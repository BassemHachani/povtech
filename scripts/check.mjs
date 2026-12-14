// Checks the content and the built site (run after npm run build): npm run check
// Errors (exit code 1, the site is not published): content file that is not valid JSON, article without
// title / status / date, unknown status, image or audio file that does not exist, duplicate news id in a day.
// Warnings (listed, not blocking): missing translations, broken internal links in _site/.
// `node scripts/check.mjs --strict` also turns broken internal links into errors.
import fs from 'node:fs';
import path from 'node:path';

const OUT = '_site', C = 'content', SRC = 'src';
const strict = process.argv.includes('--strict');
const errors = [], warnings = [];
const listJSON = dir => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => path.join(dir, f)) : [];
const load = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { errors.push(`${f}: not valid JSON (${e.message})`); return null; } };
// a file of src/ or of the repository, or one the build makes (e.g. covers drawn by scripts/covers.mjs into _site/)
const localFile = p => !p || /^(https?:|data:)/.test(p) || [SRC, '.', OUT].some(d => fs.existsSync(path.join(d, p.replace(/^\//, ''))));

// ---------------------------------------------------------------- content
const STATUS = new Set(['published', 'soon', 'draft']);
for (const f of listJSON(`${C}/articles`)) {
  const a = load(f); if (!a) continue;
  for (const k of ['title', 'status', 'date']) if (!a[k]) errors.push(`${f}: "${k}" is empty`);
  if (a.status && !STATUS.has(a.status)) errors.push(`${f}: unknown status "${a.status}"`);
  if (a.date && !/^\d{4}-\d{2}-\d{2}/.test(a.date)) errors.push(`${f}: date "${a.date}" is not YYYY-MM-DD`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*\.json$/.test(path.basename(f))) warnings.push(`${f}: file name is not a clean slug (lowercase, digits, hyphens)`);
  if (a.image && !localFile(a.image)) errors.push(`${f}: image not found: ${a.image}`);
  for (const [l, p] of Object.entries(a.audio || {})) if (p && !localFile(p)) errors.push(`${f}: audio (${l}) not found: ${p}`);
  if (a.status === 'published') {
    if (!a.summary) warnings.push(`${f}: no summary (French)`);
    if (a.image && !a.image_alt) warnings.push(`${f}: cover image has no alternative text`);
    for (const l of ['ar', 'en', 'tr']) if (!a[l]?.title || !a[l]?.body) warnings.push(`${f}: no ${l.toUpperCase()} translation (title or text): the ${l} page shows another language`);
  }
}
for (const f of listJSON(`${C}/episodes`)) {
  const e = load(f); if (!e) continue;
  if (!e.title) errors.push(`${f}: "title" is empty`);
  if (e.thumbnail && !localFile(e.thumbnail)) errors.push(`${f}: thumbnail not found: ${e.thumbnail}`);
}
for (const f of listJSON(`${C}/flash`)) {
  const d = load(f); if (!d) continue;
  const seen = new Set();
  for (const it of d.items || []) {
    if (!it.id || !it.title) errors.push(`${f}: a news item has no id or title`);
    if (seen.has(it.id)) errors.push(`${f}: news id "${it.id}" is used twice`);
    seen.add(it.id);
    if (!it.source_url) warnings.push(`${f}: news "${it.id}" has no source link`);
  }
}
for (const f of [...listJSON(`${C}/settings`), ...listJSON(`${C}/pages`)]) load(f);

// ---------------------------------------------------------------- built site: internal links
let pages = 0, broken = 0;
if (fs.existsSync(OUT)) {
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (['admin', 'pagefind'].includes(e.name) ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
  const seen = new Map();
  for (const file of walk(OUT)) {
    pages++;
    const raw = fs.readFileSync(file, 'utf8');
    const base = raw.match(/<base href="([^"]+)">/)?.[1];
    const s = raw.replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<base [^>]*>/g, '');
    const from = path.basename(file) === '404.html' ? OUT
      : base ? path.resolve(path.dirname(file), base) : path.dirname(file);
    for (const m of s.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      const u = m[1].replace(/&amp;/g, '&');
      if (/^(https?:|mailto:|tel:|data:|javascript:|#|\/\/)/.test(u) || u.includes('${')) continue;
      const clean = decodeURIComponent(u.split(/[?#]/)[0]);
      if (!clean) continue;
      const target = clean.startsWith('/') ? path.join(OUT, clean.replace(/^\/(povtech\/)?/, '')) : path.resolve(from, clean);
      const ok = fs.existsSync(target) && (!fs.statSync(target).isDirectory() || fs.existsSync(path.join(target, 'index.html')));
      if (!ok) { broken++; const k = `${clean}`; if (!seen.has(k)) seen.set(k, path.relative(OUT, file)); }
    }
  }
  for (const [link, page] of seen) (strict ? errors : warnings).push(`broken link "${link}" (first seen in ${page})`);
} else warnings.push('_site/ not found: run npm run build first to check the links');

// ---------------------------------------------------------------- report
const show = (title, list, max = 40) => { if (!list.length) return; console.log(`\n${title} (${list.length})`); list.slice(0, max).forEach(x => console.log('  - ' + x)); if (list.length > max) console.log(`  … and ${list.length - max} more`); };
show('Warnings', warnings);
show('Errors', errors);
console.log(`\nChecked ${listJSON(`${C}/articles`).length} articles, ${pages} pages, ${broken} broken link(s).`);
if (errors.length) { console.log('Check failed.'); process.exit(1); }
console.log('Check passed.');
