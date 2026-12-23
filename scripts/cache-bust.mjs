// Adds a version to the site's own CSS and JS links (assets/site.css?v=…), so that browsers which kept an
// old copy (Chrome on iPhone did, after the video strip was added) load the new one as soon as it changes.
// The version is a short fingerprint of the file: it changes only when the file changes. Runs last, on all pages.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const OUT = process.argv[2] || '_site';
const FILES = ['assets/site.css', 'assets/site.js', 'assets/povi.js'];
const ver = {};
// povi.js is loaded by site.js: give site.js the address with povi's version first, then fingerprint site.js
const fp = f => crypto.createHash('sha1').update(fs.readFileSync(path.join(OUT, f))).digest('hex').slice(0, 10);
if (fs.existsSync(path.join(OUT, 'assets/povi.js')) && fs.existsSync(path.join(OUT, 'assets/site.js'))) {
  const sj = path.join(OUT, 'assets/site.js'), v = fp('assets/povi.js');
  fs.writeFileSync(sj, fs.readFileSync(sj, 'utf8').replace(/'assets\/povi\.js(\?v=[0-9a-f]+)?'/g, `'assets/povi.js?v=${v}'`));
}
for (const f of FILES) {
  const p = path.join(OUT, f);
  if (fs.existsSync(p)) ver[f] = crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 10);
}
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (['admin', 'pagefind'].includes(e.name) ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
// the fonts of the first screen start loading with the CSS instead of after it: the text is drawn once,
// in its own font, instead of jumping when the font arrives (Arabic pages: IBM Plex Sans Arabic; others: Inter)
const FONTS = {
  ar: ['ibm-plex-sans-arabic-arabic-400-normal', 'ibm-plex-sans-arabic-arabic-700-normal'],
  other: ['inter-latin-wght-normal'],
};
const hasFont = n => fs.existsSync(path.join(OUT, 'assets/fonts', n + '.woff2'));
let pages = 0;
for (const file of walk(OUT)) {
  let s = fs.readFileSync(file, 'utf8'), t = s;
  if (!/<link rel="preload"[^>]*as="font"/.test(t)) {
    const lang = t.match(/<html[^>]*\slang="([a-z]{2})"/)?.[1];
    const fonts = (lang === 'ar' ? FONTS.ar : FONTS.other).filter(hasFont);
    t = t.replace(/(\n\s*)<link rel="stylesheet" href="([^"]*?)assets\/site\.css[^"]*">/, (m, sp, pre) =>
      m + fonts.map(n => `${sp}<link rel="preload" href="${pre}assets/fonts/${n}.woff2" as="font" type="font/woff2" crossorigin>`).join(''));
  }
  for (const [f, v] of Object.entries(ver)) {
    const name = f.replace(/[.]/g, '\\.');
    t = t.replace(new RegExp(`((?:href|src)="[^"]*${name})(?:\\?v=[0-9a-f]+)?"`, 'g'), (m, a) => `${a}?v=${v}"`);
  }
  if (t !== s) { fs.writeFileSync(file, t); pages++; }
}
console.log(`Cache versions: ${Object.keys(ver).length} files, ${pages} pages.`);
