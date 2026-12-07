// Article covers: real photos composed with the article title, in the colour of the article's pillar.
// Run after build.mjs (npm run build); writes _site/assets/uploads/covers/<slug>.jpg.
// Photos are Freepik images (free licence) downloaded at build time, or photos already in src/assets/uploads.
// If a photo cannot be downloaded, the cover is still drawn, on a plain night-blue ground.
// `node scripts/covers.mjs src` refreshes the copies committed in src (shown if this build step ever fails).
// To add a cover for a new article, add an entry to COVERS below (key = the article's file name).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import opentype from 'opentype.js';

const OUT = process.argv[2] || '_site';
const W = 1600, H = 1000;
const C = { night: '#0b132b', night2: '#111e3c', mist: '#bfc9dc', white: '#ffffff' };
// same colours as the pillar tags of the site (src/assets/site.css)
const ACCENT = { ai: '#55e3eb', fintech: '#d8ff48', green: '#3ddc97', mobility: '#ffb547', auto: '#a78bfa', telecom: '#4c8dff', corridor: '#ff5a5f', other: '#55e3eb' };
const PILLAR = { ai: 'IA & DeepTech', fintech: 'Fintech', green: 'GreenTech', mobility: 'Smart Mobility', auto: 'Auto / New Tech', telecom: 'Télécoms', corridor: 'Türkiye ↔ Afrique', other: 'Tech' };

const here = path.dirname(new URL(import.meta.url).pathname);
const font = f => opentype.loadSync(path.join(here, 'fonts', f));
const F = { display: font('InterDisplay-ExtraBold.otf'), bold: font('Inter-Bold.otf'), semi: font('Inter-SemiBold.otf') };

// ---------- the covers: one entry per article ----------
// f: = Freepik photo (slug of img.magnific.com/free-photo/<slug>.jpg), l: = file in src/assets/uploads
const COVERS = {
  'turkiye-afrique-37-milliards-et-un-corridor-tech-a-construire': { t: 'split',
    a: 'f:night-view-skyline-borphorus-galata-bridge-istanbul-turkey_628469-85', labelA: 'İSTANBUL',
    b: 'f:high-angle-shot-buildings-cloudy-sky-captured-kenya-nairobi-samburu_181624-8111', labelB: 'NAIROBI',
    badge: ['37 Md$', 'd’échanges en 2024'] },
  'fimple-colendi-la-fintech-turque-regarde-l-afrique': { t: 'lens',
    bg: 'f:panoramic-istanbul-city-twilight-turkey_335224-1278',
    lens: 'f:african-american-man-paying-with-credit-card-online-while-making-orders-via-mobile-internet-making-transaction-using-mobile-bank-application_231208-743',
    chips: ['Fimple', 'Colendi'], sub: 'Égypte · Golfe · MENA : la porte d’entrée africaine' },
  'tech-visa-turquie-mode-d-emploi-pour-les-startups-africaines': { t: 'card',
    bg: 'f:beautiful-view-bosphorus-bosphorus-bridge-which-connects-asian-european-sides-istanbul-bosphorus-bridge-istanbul-turkey-connecting-asia-europe_628469-184',
    portrait: 'f:elegant-black-man-airport-with-suitcase_1157-34038', stamp: ['TECH', 'VISA'],
    stats: [['82', 'startups acceptées'], ['492', 'dossiers déposés']] },
  'l-investissement-a-impact-dans-la-tech-turque': { t: 'diag',
    photo: 'f:multi-ethnic-entrepreneurs-stand-up-analyzing-financial-graph-brainstorming-ideas-partnership-project-working-company-presentation-startup-office-executives-managers-having-business-meeting_482257-27819',
    stats: [['360', 'opérations en 2025'], ['1,4 Md$', 'volume total'], ['380 M$', 'early-stage']], source: 'Données : KPMG, Turkish Startup Investments Review 2025' },

  'africa-tech-festival-2026-ce-que-cape-town-annonce': { t: 'lens',
    bg: 'f:urban-cityscape-with-rocky-mountain-range-cape-town-south-africa_181624-37605',
    lens: 'f:happy-presenter-speaking-tech-forum-explaining-impact-ai_482257-105807',
    chips: ['Cape Town', '16–19 nov.'], sub: 'IA en langues africaines · bureautique africaine · satellite' },
  'ces-startups-tunisiennes-qui-construisent-avec-l-ia': { t: 'diag',
    photo: 'l:startup-team-collaborating-project-using-laptops.jpg',
    chips: ['InstaDeep', 'Cynoia', 'Thunders'], source: 'Enquête POV Tech · Tunisie' },
  'deux-nouveaux-fonds-pour-les-startups-africaines-fintech-et-francophonie': { t: 'lens',
    bg: 'f:aerial-view-business-district-night_107420-95719',
    lens: 'f:businesspeople-analyzing-financial-graph-working-business-presentation-startup-company-office-diverse-entrepreneurs-brainstorming-ideas-management-project-discussing-partnership_482257-36880',
    chips: ['26 M$ · First Circle', '40 M€ · Saviu'], sub: 'Casablanca · Afrique francophone · Maghreb' },
  'ethiopie-dodai-motos-electriques-batteries-echangeables': { t: 'card',
    bg: 'f:landscape-shot-simien-mountains-national-park-amhara-ethiopia_181624-30638',
    portrait: 'f:male-courier-carries-heavy-parcel-boxes-drives-slowly-motorbike-wears-protective-helmet-head_496169-2173', stamp: ['3 M$', 'LEVÉS'],
    stats: [['Addis-Abeba', 'Éthiopie']] },
  'l-ia-dans-les-medias-comment-pov-tech-l-utilise': { t: 'diag',
    photo: 'l:female-journalist-taking-interview-her-cameraman.jpg',
    chips: ['Recherche', 'Rédaction', 'Traduction', 'Illustration'], source: 'Nos règles : pas de fausses citations, pas de fausses images' },
  'la-semaine-tech-en-afrique-04-decembre-2026': { t: 'split',
    a: 'f:beautiful-optical-fiber-detail_23-2149182565', labelA: 'FIBRE · NIGERIA',
    b: 'f:two-charging-electric-cars-charge-station-city_1268-17712', labelB: 'VTC ÉLECTRIQUES · AFRIQUE DU SUD',
    badge: ['90 000 km', 'de fibre optique'] },
  'la-semaine-tech-en-afrique-28-novembre-2026': { t: 'split',
    a: 'f:pyramids-giza-oldest-funerary-monument-world-cairo-egypt_181624-35688', labelA: 'LE CAIRE · GPU',
    b: 'f:wide-angle-shot-white-satellite-dishes-roof-building_181624-11451', labelB: 'ZAMBIE · SATELLITES',
    badge: ['5 pays', 'à la une'] },
  'proverdy-mesurer-le-carbone-des-entreprises-tunisiennes': { t: 'full',
    photo: 'f:aerial-view-dense-green-coniferous-forest_84443-73794',
    badge: ['Startup', 'de l’année 2026'], sub: 'Tunisie · bilan carbone · IA' },
  'robocare-agriculture-de-precision-ia-tunisie': { t: 'full',
    photo: 'f:female-technologist-agronomist-with-tablet-computer-field-checking-quality-growth-crops-agriculture_342744-593',
    badge: ['−35 %', 'd’eau'], sub: 'Tunisie · oliviers, céréales, tomates' },
  '5g-en-tunisie-la-box-avant-le-smartphone': { t: 'diag',
    photo: 'f:red-white-tower-communications-with-lot-different-antennas-blue-sky-clouds_1127-3496',
    stats: [['×39', 'box 5G en 17 mois'], ['−178 000', 'abonnés ADSL']], source: 'Enquête data : la 5G en Tunisie' },
  'solaire-en-tunisie-on-signe-vite-on-branche-lentement': { t: 'split',
    a: 'f:aerial-view-expansive-solar-farm-rural-armidale-australia_1308-191342', labelA: 'EN SERVICE · 200 MW',
    b: 'f:desert-with-cliffs-dry-filed-with-clear-blue-sky_181624-4158', labelB: 'SUR LE PAPIER · 548 MW',
    badge: ['7,7 %', 'de l’électricité (sept. 2026)'] },
  'le-solaire-du-toit-a-l-usine': { t: 'diag',
    photo: 'l:solaire.jpg',
    stats: [['9,2 %', 'de renouvelables'], ['35 %', 'objectif 2030']], source: 'Tunisie : les ménages en tête de la production solaire' },
  'napafrica-7-terabits-internet-africain-accelere': { t: 'full',
    photo: 'f:black-network-switch-with-optical-fiber-cables_23-2148242677',
    badge: ['7 Tbit/s', 'en pointe'], sub: 'Afrique du Sud · plus de 690 réseaux · ports 800G' },
  'nigeria-aeon-cybersecurite-infrastructures-critiques': { t: 'lens',
    bg: 'f:fiber-optics-abstract-black-wall_1048-14156',
    lens: 'f:cyber-intelligence-group-experts-governmental-hacking-room_482257-121545',
    chips: ['2 M$ levés', 'Nigeria'], sub: 'Banques · énergie · hôpitaux' },
  'payer-avec-son-telephone-en-tunisie': { t: 'lens',
    bg: 'f:blurred-traffic-lights-street-night_23-2147845875',
    lens: 'f:small-business-qr-code-cashless-payment-store_53876-127043',
    chips: ['719 000 wallets', '+53 % en un an'], sub: 'D17 · Flouci · banques · opérateurs' },
  'se-deplacer-a-tunis-aujourd-hui': { t: 'full',
    photo: 'l:tram-mobility.jpg',
    badge: ['Grand Tunis', 'métro léger · TGM · RFR'], sub: 'Bus neufs, trottinettes, VTC : ce qui va changer' },
  'voiture-electrique-qui-achete-et-a-quel-prix': { t: 'full',
    photo: 'l:stock-28840227.jpg',
    badge: ['≈ 50 000 DT', 'les petites électriques'], sub: 'Garantie · recharge · autonomie · revente' },
};

// ---------- text as vector paths (no font needed on the build machine) ----------
const adv = (f, text, size, track = 0) => f.getAdvanceWidth(text, size) + track * size * Math.max(0, [...text].length - 1);
function txt(f, text, x, y, size, fill, { track = 0, anchor = 'start' } = {}) {
  const w = adv(f, text, size, track);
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
    if (line && adv(f, t, size) > max) { lines.push(line); line = word; } else line = t;
  }
  if (line) lines.push(line);
  for (let i = 1; i < lines.length; i++) if (/^[:;–—?!]/.test(lines[i])) { const [p, ...r] = lines[i].split(' '); lines[i - 1] += ' ' + p; lines[i] = r.join(' '); }
  return lines.filter(Boolean);
}
/** Title block, shrunk until it fits in maxLines. Returns { svg, bottom }. */
function title(text, x, y, max, size, maxLines = 3) {
  let lines;
  for (; size > 34; size -= 2) { lines = wrap(F.display, text, size, max); if (lines.length <= maxLines) break; }
  const lh = size * 1.08;
  return { svg: lines.map((l, i) => txt(F.display, l, x, y + size + i * lh, size, C.white)).join(''), bottom: y + size + (lines.length - 1) * lh + size * 0.3 };
}
function pill(text, x, y, { bg, fg = C.night, size = 20, anchor = 'start', stroke = '' } = {}) {
  const w = adv(F.bold, text, size, 0.1) + size * 1.6, h = size * 2;
  if (anchor === 'end') x -= w;
  return { svg: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}"${stroke ? ` stroke="${stroke}" stroke-width="2"` : ''}/>` + txt(F.bold, text, x + size * 0.8, y + size * 1.36, size, fg, { track: 0.1 }), w, h };
}
const brand = (x, y, acc) => txt(F.display, 'POV', x, y, 30, C.white) + txt(F.display, 'Tech', x + adv(F.display, 'POV ', 30), y, 30, acc)
  + txt(F.semi, 'le point de vue technologique', x + adv(F.display, 'POV Tech', 30) + 16, y - 2, 15, C.mist);
const svg = (inner, defs = '') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${inner}</svg>`);
const lin = (id, horizontal, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">${stops.map(([o, a]) => `<stop offset="${o}" stop-color="${C.night}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const layer = buf => ({ input: buf, left: 0, top: 0 });
// brand bottom-left, photo credit bottom-right, kept inside the 16:9 crop of the home slider
const footer = (acc, credit) => brand(90, 912, acc) + (credit ? txt(F.semi, credit, 1510, 910, 14, 'rgba(255,255,255,.6)', { anchor: 'end' }) : '');
const fit = (f, text, size, max) => Math.min(size, size * max / adv(f, text, size));

// ---------- photos ----------
let missing = 0;
const cache = new Map();
async function load(src) {
  if (!cache.has(src)) cache.set(src, (async () => {
    if (src.startsWith('l:')) return fs.readFileSync(path.join('src/assets/uploads', src.slice(2)));
    if (process.env.COVERS_OFFLINE) throw new Error('offline');
    const res = await fetch(`https://img.magnific.com/free-photo/${src.slice(2)}.jpg?w=1800`, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0 (POV Tech site build)' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return Buffer.from(await res.arrayBuffer());
  })().catch(err => { missing++; console.warn(`Cover photo not loaded (${err.message}): ${src.slice(0, 70)}`); return null; }));
  return cache.get(src);
}
/** A photo cropped to a box and cut to a shape; a plain night-blue ground if it could not be loaded. */
async function placed(src, { left = 0, top = 0, w = W, h = H, shape = null, brightness = 1 } = {}) {
  const buf = await load(src);
  let img = buf ? sharp(buf).resize(w, h, { fit: 'cover', position: sharp.strategy.attention }).modulate({ brightness })
    : sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="p" x2="1" y2="1"><stop offset="0" stop-color="#1b2d55"/><stop offset="1" stop-color="${C.night2}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#p)"/></svg>`));
  if (shape) img = sharp(await img.png().toBuffer()).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${shape}</svg>`), blend: 'dest-in' }]);
  return { input: await img.png().toBuffer(), left, top };
}
const creditOf = (...srcs) => srcs.every(s => s.startsWith('f:')) ? `Photo${srcs.length > 1 ? 's' : ''} : Freepik` : srcs.some(s => s.startsWith('f:')) ? 'Photos : Freepik, POV Tech' : '';

// ---------- the five compositions ----------
const T = {
  // two places side by side, cut by a diagonal in the pillar colour, an arc between them and a key figure
  async split(c, a) {
    const t = title(a.title, 90, 610, 1220, 60, 3);
    const k = pill(a.kicker, 90, 530, { bg: a.acc });
    const lA = pill(c.labelA, 270, 372, { bg: 'rgba(11,19,43,.85)', fg: C.white, size: 17 });
    const lB = pill(c.labelB, 1290, 342, { bg: 'rgba(11,19,43,.85)', fg: C.white, size: 17, anchor: 'end' });
    return [
      await placed(c.a, { w: 905, h: H, shape: '<polygon points="0,0 905,0 735,1000 0,1000"/>', brightness: 0.9 }),
      await placed(c.b, { left: 745, w: 855, h: H, shape: '<polygon points="170,0 855,0 855,1000 0,1000"/>', brightness: 0.85 }),
      layer(svg(`<polygon points="905,0 915,0 745,1000 735,1000" fill="${a.acc}"/><rect width="${W}" height="${H}" fill="url(#g)"/>`, lin('g', false, [[0, 0], [0.34, 0.1], [0.56, 0.86], [1, 0.98]]))),
      layer(svg(`<path d="M430 330 C 620 60, 1000 40, 1230 300" fill="none" stroke="${a.acc}" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/>
        <circle cx="430" cy="330" r="15" fill="${a.acc}"/><circle cx="430" cy="330" r="30" fill="none" stroke="${a.acc}" stroke-width="3" opacity=".6"/>
        <circle cx="1230" cy="300" r="15" fill="${C.white}"/><circle cx="1230" cy="300" r="30" fill="none" stroke="${C.white}" stroke-width="3" opacity=".6"/>
        ${lA.svg}${lB.svg}
        <rect x="1215" y="72" width="300" height="150" rx="24" fill="rgba(11,19,43,.88)" stroke="${a.acc}" stroke-width="2"/>
        ${txt(F.display, c.badge[0], 1365, 152, fit(F.display, c.badge[0], 64, 260), a.acc, { anchor: 'middle' })}
        ${txt(F.semi, c.badge[1], 1365, 192, 20, C.mist, { anchor: 'middle' })}
        ${k.svg}${t.svg}${footer(a.acc, creditOf(c.a, c.b))}`)),
    ];
  },
  // a city or scene behind, the subject inside a round "lens" ringed in the pillar colour
  async lens(c, a) {
    const k = pill(a.kicker, 90, 120, { bg: a.acc });
    const t = title(a.title, 90, 190, 700, 74, 4);
    const sub = c.sub ? txt(F.semi, c.sub, 90, t.bottom + 46, fit(F.semi, c.sub, 23, 720), C.mist) : '';
    const chips = (c.chips || []).map((ch, i) => pill(ch, i ? 1480 : 830, i ? 760 : 200, { bg: C.white, size: 21, anchor: i ? 'end' : 'start' }).svg).join('');
    return [
      await placed(c.bg, { brightness: 0.55 }),
      layer(svg(`<rect width="${W}" height="${H}" fill="url(#g)"/>`, lin('g', true, [[0, 0.97], [0.45, 0.82], [0.75, 0.22], [1, 0.35]]))),
      await placed(c.lens, { left: 1155 - 313, top: 480 - 313, w: 626, h: 626, shape: '<circle cx="313" cy="313" r="313"/>' }),
      layer(svg(`<circle cx="1155" cy="480" r="318" fill="none" stroke="${a.acc}" stroke-width="10"/>
        <circle cx="1155" cy="480" r="350" fill="none" stroke="${a.acc}" stroke-width="2" stroke-dasharray="4 10" opacity=".7"/>
        ${chips}${k.svg}${t.svg}${sub}${footer(a.acc, creditOf(c.bg, c.lens))}`)),
    ];
  },
  // a landscape behind, a person framed like a passport page, with a round stamp
  async card(c, a) {
    const k = pill(a.kicker, 90, 120, { bg: a.acc });
    const t = title(a.title, 90, 190, 780, 74, 4);
    const col = 760 / c.stats.length;
    const stats = c.stats.map(([n, l], i) => txt(F.display, n, 90 + i * col, t.bottom + 100, fit(F.display, n, 64, col - 30), a.acc) + txt(F.semi, l, 90 + i * col, t.bottom + 138, 20, C.mist)).join('');
    const stamp = `<g transform="rotate(-14 1070 790)"><circle cx="1070" cy="790" r="104" fill="${a.acc}"/><circle cx="1070" cy="790" r="88" fill="none" stroke="${C.night}" stroke-width="3" stroke-dasharray="6 6"/>
      ${txt(F.display, c.stamp[0], 1070, 790, fit(F.display, c.stamp[0], 40, 140), C.night, { anchor: 'middle' })}${txt(F.display, c.stamp[1], 1070, 828, fit(F.display, c.stamp[1], 34, 140), C.night, { anchor: 'middle' })}</g>`;
    return [
      await placed(c.bg, { brightness: 0.6 }),
      layer(svg(`<rect width="${W}" height="${H}" fill="url(#g)"/><rect x="1062" y="92" width="456" height="736" rx="38" fill="${C.white}"/>`, lin('g', true, [[0, 0.97], [0.5, 0.84], [0.72, 0.28], [1, 0.32]]))),
      await placed(c.portrait, { left: 1080, top: 110, w: 420, h: 700, shape: '<rect width="420" height="700" rx="28"/>' }),
      layer(svg(stamp + k.svg + t.svg + stats + footer(a.acc, creditOf(c.bg, c.portrait)))),
    ];
  },
  // the photo on the right, cut on a diagonal; key figures or names on the left
  async diag(c, a) {
    const k = pill(a.kicker, 90, 110, { bg: a.acc });
    const t = title(a.title, 90, 175, 700, 64, 4);
    let block = '';
    if (c.stats) block = c.stats.map(([n, l], i) => {
      const x = 90 + i * 235;
      return `<rect x="${x}" y="630" width="215" height="160" rx="20" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.14)"/><rect x="${x}" y="630" width="215" height="6" rx="3" fill="${a.acc}"/>`
        + txt(F.display, n, x + 22, 716, fit(F.display, n, 46, 175), C.white) + txt(F.semi, l, x + 22, 758, 18, C.mist);
    }).join('');
    else if (c.chips) {
      let x = 90, y = 690;
      block = c.chips.map(ch => {
        let p = pill(ch, x, y, { bg: 'rgba(255,255,255,.07)', fg: C.white, size: 20, stroke: a.acc });
        if (x + p.w > 740) { x = 90; y += 58; p = pill(ch, x, y, { bg: 'rgba(255,255,255,.07)', fg: C.white, size: 20, stroke: a.acc }); }
        x += p.w + 12; return p.svg;
      }).join('');
    }
    return [
      await placed(c.photo, { left: 760, w: 840, h: H, shape: '<polygon points="200,0 840,0 840,1000 0,1000"/>', brightness: 0.95 }),
      layer(svg(`<polygon points="960,0 972,0 772,1000 760,1000" fill="${a.acc}"/>`)),
      layer(svg(k.svg + t.svg + block + (c.source ? txt(F.semi, c.source, 90, 845, fit(F.semi, c.source, 16, 640), 'rgba(255,255,255,.6)') : '') + footer(a.acc, creditOf(c.photo)))),
    ];
  },
  // the photo full frame, framed by corner marks in the pillar colour, the title at the bottom
  async full(c, a) {
    const t = title(a.title, 90, 590, 1150, 66, 3);
    const k = pill(a.kicker, 90, 512, { bg: a.acc });
    const sub = c.sub ? txt(F.semi, c.sub, 90, Math.min(t.bottom + 40, 862), 23, C.mist) : '';
    const corner = (x, y, dx, dy) => `<path d="M${x} ${y + dy * 70} L${x} ${y} L${x + dx * 70} ${y}" fill="none" stroke="${a.acc}" stroke-width="8" stroke-linecap="round"/>`;
    const bw = Math.max(300, adv(F.display, c.badge[0], 60) + 60, adv(F.semi, c.badge[1], 20) + 60);
    return [
      await placed(c.photo, { brightness: 0.92 }),
      layer(svg(`<rect width="${W}" height="${H}" fill="url(#g)"/>`, lin('g', false, [[0, 0.15], [0.35, 0.05], [0.55, 0.8], [1, 0.97]]))),
      layer(svg(corner(60, 60, 1, 1) + corner(1540, 60, -1, 1)
        + `<rect x="${1510 - bw}" y="90" width="${bw}" height="150" rx="24" fill="rgba(11,19,43,.88)" stroke="${a.acc}" stroke-width="2"/>`
        + txt(F.display, c.badge[0], 1510 - bw / 2, 170, 60, a.acc, { anchor: 'middle' }) + txt(F.semi, c.badge[1], 1510 - bw / 2, 210, 20, C.mist, { anchor: 'middle' })
        + k.svg + t.svg + sub + footer(a.acc, creditOf(c.photo)))),
    ];
  },
};

// ---------- build ----------
const dir = path.join(OUT, 'assets/uploads/covers');
fs.mkdirSync(dir, { recursive: true });
let built = 0;
for (const [slug, c] of Object.entries(COVERS)) {
  const file = path.join('content/articles', slug + '.json');
  if (!fs.existsSync(file)) { console.warn('Cover skipped, no article:', slug); continue; }
  const art = JSON.parse(fs.readFileSync(file, 'utf8'));
  const v = ACCENT[art.vertical] ? art.vertical : 'other';
  const a = { title: art.title, acc: ACCENT[v], kicker: `${PILLAR[v]} · ${art.kind || 'Article'}`.toUpperCase() };
  try {
    const layers = await T[c.t](c, a);
    const buf = await sharp({ create: { width: W, height: H, channels: 3, background: C.night } }).composite(layers).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
    fs.writeFileSync(path.join(dir, slug + '.jpg'), buf); built++;
  } catch (err) { console.warn(`Cover not built (${err.message}): ${slug}`); }
}
console.log(`Covers built: ${built}/${Object.keys(COVERS).length}` + (missing ? ` (${missing} photo(s) not loaded, drawn on a plain ground)` : ''));
