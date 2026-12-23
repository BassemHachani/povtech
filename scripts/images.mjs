// Lighter images: for each photo of the site (assets/uploads/…, JPEG or PNG) shown in a page, writes WebP copies
// 480, 960 and 1600 px wide (only the widths smaller than the original) and adds them to the <img> as srcset,
// so that phones download a small file instead of the full-size cover. The original stays as src (fallback).
// Also gives the first image of each list page a high priority (it is usually the largest element on screen).
// Run after the language pages, before cache-bust.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT = process.argv[2] || '_site';
const WIDTHS = [320, 480, 720, 960, 1600]; // 320: video thumbnails, 720: article cards on phones
const variants = new Map(); // "assets/uploads/x.jpg" -> [[width, "assets/uploads/x.w480.webp"], …] or null

async function variantsOf(rel) {
  if (variants.has(rel)) return variants.get(rel);
  const file = path.join(OUT, rel);
  let out = null;
  try {
    const img = sharp(file);
    const { width } = await img.metadata();
    const ws = WIDTHS.filter(w => w < width);
    if (width && ws.length) {
      out = [];
      for (const w of ws) {
        const v = rel.replace(/\.(jpe?g|png)$/i, `.w${w}.webp`);
        const vf = path.join(OUT, v);
        if (!fs.existsSync(vf)) await sharp(file).resize({ width: w }).webp({ quality: 78 }).toFile(vf);
        out.push([w, v]);
      }
      out.push([width, rel]);
    }
  } catch { out = null; }
  variants.set(rel, out);
  return out;
}

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (['admin', 'pagefind'].includes(e.name) ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
const sizesFor = tag => {
  const w = +(tag.match(/\swidth="(\d+)"/)?.[1] || 0);
  if (!w || w >= 1000) return '100vw';
  if (w >= 700) return '(max-width:680px) 92vw, 400px'; // article cards: about a third of the page on desktop
  return `${w}px`;
};
let pages = 0, tags = 0;
for (const file of walk(OUT)) {
  let s = fs.readFileSync(file, 'utf8');
  // language of the page: /ar/… copies and article pages -ar.html are written in it; plain pages are French HTML
  const lang = s.match(/<html[^>]*\slang="([a-z]{2})"/)?.[1] || 'fr';
  const found = [...s.matchAll(/<img\b[^>]*>/g)].filter(m => !/\ssrcset=/.test(m[0]) && /\ssrc="[^"]*assets\/uploads\/[^"]+\.(?:jpe?g|png)(?:\?[^"]*)?"/i.test(m[0]));
  if (!found.length && !/<video\b[^>]*\sposter=/.test(s)) continue;
  const repl = new Map();
  for (const [tag] of found) {
    if (repl.has(tag)) continue;
    let src = tag.match(/\ssrc="([^"]+)"/)[1];
    const k = src.indexOf('assets/uploads/');
    let rel = decodeURIComponent(src.slice(k).replace(/\?.*$/, ''));
    // article covers exist in each language (<slug>-ar.jpg…): a language page shows its own
    const lc = rel.match(/^(assets\/uploads\/covers\/.+?)(?:-(?:en|ar|tr))?\.jpg$/);
    if (lc) {
      const want = `${lc[1]}${lang && lang !== 'fr' ? '-' + lang : ''}.jpg`;
      if (want !== rel && fs.existsSync(path.join(OUT, want))) { src = src.slice(0, k) + want; rel = want; }
    }
    const vs = await variantsOf(rel);
    if (!vs) continue;
    const prefix = src.slice(0, k);
    const srcset = vs.map(([w, v]) => `${prefix}${v.split('/').map(encodeURIComponent).join('/')} ${w}w`).join(', ');
    // an image that already says how wide it is shown (sizes=…, set in build.mjs) keeps it
    const sizes = /\ssizes="/.test(tag) ? '' : ` sizes="${sizesFor(tag)}"`;
    repl.set(tag, tag.replace(/\ssrc="[^"]+"/, ` src="${src}"`).replace(/<img\b/, `<img srcset="${srcset}"${sizes}`));
  }
  // video posters (the Daqiqa Tech strip): the 480 px WebP is enough for a 180 px thumbnail
  for (const m of s.matchAll(/<video\b[^>]*\sposter="([^"]*assets\/uploads\/[^"]+\.(?:jpe?g|png))"/gi)) {
    const k = m[1].indexOf('assets/uploads/'), vs = await variantsOf(decodeURIComponent(m[1].slice(k)));
    if (vs && vs.length > 1) s = s.split(`poster="${m[1]}"`).join(`poster="${m[1].slice(0, k)}${vs[0][1]}"`);
  }
  // a page whose main image already has high priority (the home slider, an article cover) keeps it the only one
  let first = !/\sfetchpriority="high"/.test(s);
  s = s.replace(/<img\b[^>]*>/g, t => {
    let r = repl.get(t) || t;
    if (repl.has(t)) tags++;
    // the first card image of a list page: load it now, with high priority
    if (first && /\sloading="lazy"/.test(r) && /\swidth="800"/.test(r)) { r = r.replace(' loading="lazy"', ' fetchpriority="high"'); }
    if (repl.has(t) || /\swidth="800"/.test(r)) first = false;
    return r;
  });
  fs.writeFileSync(file, s); pages++;
}
console.log(`Images: ${[...variants.values()].filter(Boolean).length} photos with WebP sizes, ${tags} images in ${pages} pages.`);
