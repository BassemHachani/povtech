// Covers of the "Türkiye ↔ Afrique" articles: real photos (Freepik, free licence) composed with the
// article title, built at every publication by GitHub Actions (run after build.mjs, writes into _site).
// The photos are downloaded at build time. If one cannot be fetched, that cover is skipped and the
// previous image committed in src/assets/uploads stays on the site.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import opentype from 'opentype.js';

const OUT = process.argv[2] || '_site';
const W = 1600, H = 1000;
const C = { night: '#0b132b', night2: '#111e3c', lime: '#d8ff48', cyan: '#55e3eb', mist: '#bfc9dc', white: '#ffffff' };

const here = path.dirname(new URL(import.meta.url).pathname);
const font = f => opentype.loadSync(path.join(here, 'fonts', f));
const F = { display: font('InterDisplay-ExtraBold.otf'), bold: font('Inter-Bold.otf'), semi: font('Inter-SemiBold.otf') };

const PHOTO = slug => `https://img.magnific.com/free-photo/${slug}.jpg?w=1800`;

// ---------- text as vector paths (no system font needed on the build machine) ----------
function width(f, text, size, track = 0) { return f.getAdvanceWidth(text, size) + track * size * Math.max(0, [...text].length - 1); }
function textPath(f, text, x, y, size, fill, { track = 0, anchor = 'start' } = {}) {
  const w = width(f, text, size, track);
  let cx = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
  if (!track) return `<path d="${f.getPath(text, cx, y, size).toPathData(2)}" fill="${fill}"/>`;
  let d = '';
  for (const ch of text) { d += f.getPath(ch, cx, y, size).toPathData(2); cx += f.getAdvanceWidth(ch, size) + track * size; }
  return `<path d="${d}" fill="${fill}"/>`;
}
function wrap(f, text, size, max) {
  const lines = []; let line = '';
  for (const word of text.split(/\s+/)) {
    const t = line ? line + ' ' + word : word;
    if (line && width(f, t, size) > max) { lines.push(line); line = word; } else line = t;
  }
  if (line) lines.push(line);
  // never leave ":" or a lone short word at the start of a line
  for (let i = 1; i < lines.length; i++) if (/^[:;–—]/.test(lines[i])) { const [p, ...r] = lines[i].split(' '); lines[i - 1] += ' ' + p; lines[i] = r.join(' '); }
  return lines.filter(Boolean);
}
/** Title block: returns { svg, bottom }. Shrinks the font until it fits in maxLines. */
function title(text, x, y, max, size, maxLines = 3) {
  let lines;
  for (; size > 34; size -= 2) { lines = wrap(F.display, text, size, max); if (lines.length <= maxLines) break; }
  const lh = size * 1.08;
  const svg = lines.map((l, i) => textPath(F.display, l, x, y + size + i * lh, size, C.white)).join('');
  return { svg, bottom: y + size + (lines.length - 1) * lh + size * 0.3 };
}
function pill(text, x, y, { bg = C.lime, fg = C.night, size = 20, f = F.bold } = {}) {
  const w = width(f, text, size, 0.12) + size * 1.6, h = size * 2;
  return { svg: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}"/>` + textPath(f, text, x + size * 0.8, y + size * 1.36, size, fg, { track: 0.12 }), w, h };
}
function brand(x, y) {
  return textPath(F.display, 'POV', x, y, 30, C.white) + textPath(F.display, 'Tech', x + width(F.display, 'POV ', 30), y, 30, C.lime)
    + textPath(F.semi, 'le point de vue technologique', x + width(F.display, 'POV Tech', 30) + 16, y - 2, 15, C.mist);
}
const credit = (x, y, anchor = 'end') => textPath(F.semi, 'Photos : Freepik', x, y, 14, 'rgba(255,255,255,.55)', { anchor });
const svgBuf = (inner, defs = '') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${inner}</svg>`);

// ---------- photo helpers ----------
const cache = new Map();
async function photo(slug) {
  if (process.env.COVERS_FAKE) return sharp({ create: { width: 1800, height: 1200, channels: 3, background: '#5a6e8a' } }).composite([{ input: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1200"><rect width="1800" height="1200" fill="#7a8fa8"/><circle cx="900" cy="500" r="300" fill="#c7925f"/><rect y="800" width="1800" height="400" fill="#3b4a5e"/></svg>'), left: 0, top: 0 }]).jpeg().toBuffer();
  if (!cache.has(slug)) cache.set(slug, (async () => {
    const res = await fetch(PHOTO(slug), { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0 (POV Tech site build)' } });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${slug}`);
    return Buffer.from(await res.arrayBuffer());
  })());
  return cache.get(slug);
}
/** Photo cropped to a box, optionally darkened, then cut to a shape (an SVG path or element drawn in the box's coordinates). */
async function placed(slug, { left = 0, top = 0, w = W, h = H, shape = null, position = sharp.strategy.attention, brightness = 1, saturation = 1 } = {}) {
  let img = sharp(await photo(slug)).resize(w, h, { fit: 'cover', position }).modulate({ brightness, saturation });
  if (shape) img = sharp(await img.png().toBuffer()).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${shape}</svg>`), blend: 'dest-in' }]);
  return { input: await img.png().toBuffer(), left, top };
}
async function render(layers, file) {
  const buf = await sharp({ create: { width: W, height: H, channels: 3, background: C.night } })
    .composite(layers).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  fs.writeFileSync(path.join(OUT, 'assets/uploads', file), buf);
}
const grad = (id, x1, y1, x2, y2, stops) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;

// ---------- the four covers ----------
const covers = {
  // 1. Istanbul by night | Nairobi, split by a lime diagonal, a trade arc between the two cities
  'corridor-turkiye-afrique.jpg': async () => {
    const t = title('Türkiye–Afrique : 37 milliards de dollars d’échanges, et un corridor tech encore à construire', 90, 640, 1180, 60, 3);
    const k = pill('TÜRKİYE ↔ AFRIQUE · DÉCRYPTAGE', 90, 560);
    const overlay = svgBuf(
      `<rect width="${W}" height="${H}" fill="url(#g)"/>
      <path d="M430 330 C 620 60, 1000 40, 1230 300" fill="none" stroke="${C.lime}" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/>
      <circle cx="430" cy="330" r="15" fill="${C.lime}"/><circle cx="430" cy="330" r="30" fill="none" stroke="${C.lime}" stroke-width="3" opacity=".6"/>
      <circle cx="1230" cy="300" r="15" fill="${C.cyan}"/><circle cx="1230" cy="300" r="30" fill="none" stroke="${C.cyan}" stroke-width="3" opacity=".6"/>
      ${pill('İSTANBUL', 340, 372, { bg: 'rgba(11,19,43,.82)', fg: C.white, size: 18 }).svg}
      ${pill('NAIROBI', 1160, 342, { bg: 'rgba(11,19,43,.82)', fg: C.white, size: 18 }).svg}
      <rect x="1215" y="72" width="300" height="150" rx="24" fill="rgba(11,19,43,.86)" stroke="${C.lime}" stroke-width="2"/>
      ${textPath(F.display, '37 Md$', 1365, 152, 64, C.lime, { anchor: 'middle' })}
      ${textPath(F.semi, 'd’échanges en 2024', 1365, 192, 20, C.mist, { anchor: 'middle' })}
      ${k.svg}${t.svg}${brand(90, 940)}${credit(1510, 938)}`,
      grad('g', 0, 0, 0, 1, [[0, C.night, 0], [0.36, C.night, 0.08], [0.6, C.night, 0.86], [1, C.night, 0.98]]).replace('x1="0" y1="0" x2="0" y2="1"', 'x1="0" y1="0" x2="0" y2="1"'));
    await render([
      await placed('night-view-skyline-borphorus-galata-bridge-istanbul-turkey_628469-85', { w: 905, h: H, shape: '<polygon points="0,0 905,0 735,1000 0,1000"/>', brightness: 0.9 }),
      await placed('high-angle-shot-buildings-cloudy-sky-captured-kenya-nairobi-samburu_181624-8111', { left: 745, w: 855, h: H, shape: '<polygon points="170,0 855,0 855,1000 0,1000"/>', brightness: 0.85 }),
      { input: svgBuf(`<polygon points="905,0 915,0 745,1000 735,1000" fill="${C.lime}"/>`), left: 0, top: 0 },
      { input: overlay, left: 0, top: 0 },
    ], 'corridor-turkiye-afrique.jpg');
  },

  // 2. Istanbul skyline at twilight, a mobile payment inside a "lens" ringed in lime
  'corridor-fintech-turque.jpg': async () => {
    const k = pill('FINTECH · ANALYSE', 90, 120);
    const t = title('Fimple, Colendi : la fintech turque regarde vers l’Afrique', 90, 190, 700, 78, 4);
    const sub = textPath(F.semi, 'Égypte · Golfe · MENA : la porte d’entrée africaine', 90, t.bottom + 46, 24, C.mist);
    const ring = `<circle cx="1155" cy="480" r="318" fill="none" stroke="${C.lime}" stroke-width="10"/>
      <circle cx="1155" cy="480" r="350" fill="none" stroke="${C.cyan}" stroke-width="2" stroke-dasharray="4 10" opacity=".8"/>`;
    const chips = pill('Fimple', 830, 230, { bg: C.white, fg: C.night, size: 22 }).svg + pill('Colendi', 1330, 760, { bg: C.white, fg: C.night, size: 22 }).svg;
    await render([
      await placed('panoramic-istanbul-city-twilight-turkey_335224-1278', { brightness: 0.55 }),
      { input: svgBuf(`<rect width="${W}" height="${H}" fill="url(#g)"/>`, grad('g', 0, 0, 1, 0, [[0, C.night, 0.97], [0.45, C.night, 0.8], [0.75, C.night, 0.2], [1, C.night, 0.35]])), left: 0, top: 0 },
      await placed('african-american-man-paying-with-credit-card-online-while-making-orders-via-mobile-internet-making-transaction-using-mobile-bank-application_231208-743', { left: 1155 - 313, top: 480 - 313, w: 626, h: 626, shape: '<circle cx="313" cy="313" r="313"/>' }),
      { input: svgBuf(ring + chips + k.svg + t.svg + sub + brand(90, 940) + credit(1510, 938)), left: 0, top: 0 },
    ], 'corridor-fintech-turque.jpg');
  },

  // 3. The Bosphorus bridge behind, a traveller framed like a visa page with a stamp
  'corridor-tech-visa.jpg': async () => {
    const k = pill('GUIDE · TÜRKİYE TECH VISA', 90, 120);
    const t = title('Türkiye Tech Visa : le mode d’emploi pour les startups africaines', 90, 190, 760, 76, 4);
    const stats = [['82', 'startups acceptées'], ['492', 'dossiers déposés']].map(([n, l], i) =>
      textPath(F.display, n, 90 + i * 260, t.bottom + 110, 64, C.lime) + textPath(F.semi, l, 90 + i * 260, t.bottom + 146, 20, C.mist)).join('');
    const stamp = `<g transform="rotate(-14 1070 790)"><circle cx="1070" cy="790" r="104" fill="${C.lime}"/><circle cx="1070" cy="790" r="88" fill="none" stroke="${C.night}" stroke-width="3" stroke-dasharray="6 6"/>
      ${textPath(F.display, 'TECH', 1070, 780, 40, C.night, { anchor: 'middle' })}${textPath(F.display, 'VISA', 1070, 822, 40, C.night, { anchor: 'middle' })}</g>`;
    await render([
      await placed('beautiful-view-bosphorus-bosphorus-bridge-which-connects-asian-european-sides-istanbul-bosphorus-bridge-istanbul-turkey-connecting-asia-europe_628469-184', { brightness: 0.6 }),
      { input: svgBuf(`<rect width="${W}" height="${H}" fill="url(#g)"/>`, grad('g', 0, 0, 1, 0, [[0, C.night, 0.97], [0.5, C.night, 0.82], [0.72, C.night, 0.25], [1, C.night, 0.3]])), left: 0, top: 0 },
      { input: svgBuf(`<rect x="1062" y="92" width="456" height="736" rx="38" fill="${C.white}"/>`), left: 0, top: 0 },
      await placed('elegant-black-man-airport-with-suitcase_1157-34038', { left: 1080, top: 110, w: 420, h: 700, shape: '<rect width="420" height="700" rx="28"/>' }),
      { input: svgBuf(stamp + k.svg + t.svg + stats + brand(90, 940) + credit(1510, 938)), left: 0, top: 0 },
    ], 'corridor-tech-visa.jpg');
  },

  // 4. A startup team on the right, cut on a diagonal; the key figures of the article on the left
  'impact-cover-v2-fr.jpg': async () => {
    const k = pill('INVESTISSEMENT · ANALYSE', 90, 110);
    const t = title('L’investissement à impact dans la tech turque : la rentabilité avec une mission', 90, 175, 700, 62, 4);
    const stats = [['360', 'opérations en 2025'], ['1,4 Md$', 'volume total'], ['380 M$', 'early-stage']].map(([n, l], i) => {
      const x = 90 + i * 235;
      return `<rect x="${x}" y="640" width="215" height="170" rx="20" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.14)"/><rect x="${x}" y="640" width="215" height="6" rx="3" fill="${[C.lime, C.cyan, C.lime][i]}"/>`
        + textPath(F.display, n, x + 22, 730, 46, C.white) + textPath(F.semi, l, x + 22, 772, 18, C.mist);
    }).join('');
    await render([
      await placed('multi-ethnic-entrepreneurs-stand-up-analyzing-financial-graph-brainstorming-ideas-partnership-project-working-company-presentation-startup-office-executives-managers-having-business-meeting_482257-27819', { left: 760, w: 840, h: H, shape: '<polygon points="200,0 840,0 840,1000 0,1000"/>', brightness: 0.95 }),
      { input: svgBuf(`<polygon points="960,0 972,0 772,1000 760,1000" fill="${C.lime}"/>
        <rect x="0" y="0" width="${W}" height="${H}" fill="url(#g)"/>`, grad('g', 0, 0, 1, 0, [[0.55, C.night, 0], [1, C.night, 0.15]])), left: 0, top: 0 },
      { input: svgBuf(k.svg + t.svg + stats + textPath(F.semi, 'Données : KPMG, Turkish Startup Investments Review 2025', 90, 850, 16, 'rgba(255,255,255,.6)') + brand(90, 940) + credit(1510, 938)), left: 0, top: 0 },
    ], 'impact-cover-v2-fr.jpg');
  },
};

fs.mkdirSync(path.join(OUT, 'assets/uploads'), { recursive: true });
for (const [file, make] of Object.entries(covers)) {
  try { await make(); console.log('Cover built:', file); }
  catch (err) { console.warn(`Cover not built (${err.message}), previous image kept: ${file}`); }
}
