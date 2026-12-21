// Interactive Africa map on the home page: builds _site/assets/map-index.json.
// For each African country: its name in 4 languages, and the published POV Tech stories that mention it.
// Run after build.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { C, coverage, recentByCountry, COUNTRY_MIN } from './countries.mjs';

const OUT = '_site';
const LANGS = ['fr', 'en', 'ar', 'tr'];

const read = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.json')).map(f => ({ slug: f.replace(/\.json$/, ''), ...JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) })) : [];
const pick = (o, l, k) => (l === 'fr' ? o[k] : o[l]?.[k]) || (l === 'tr' ? o.en?.[k] : '') || o[k] || '';
const articles = read('content/articles').filter(a => a.status === 'published')
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));

const byIso = coverage(articles);
const cov = Object.fromEntries(Object.entries(byIso).map(([iso, list]) => [iso, list.map(a => ({ s: a.slug, d: String(a.date).slice(0, 10), v: a.vertical || 'other', t: Object.fromEntries(LANGS.map(l => [l, pick(a, l, 'title')])) }))]));
const names = Object.fromEntries(Object.entries(C).map(([iso, v]) => [iso, { fr: v[0], en: v[1], ar: v[2], tr: v[3] }]));
// what is new about each country in the last 7 days (stories, Tech du jour, videos): badges on the map
const flashDays = read('content/flash').filter(d => d.status !== 'draft').map(d => ({ ...d, date: d.date || d.slug }));
const episodes = read('content/episodes').filter(e => e.status !== 'draft');
const recent = recentByCountry({ articles, flashDays, episodes, days: 7 });
const out = { built: new Date().toISOString().slice(0, 10), names,
  cov: Object.fromEntries(Object.entries(cov).map(([k, v]) => [k, { n: v.length, a: v.slice(0, 3), ...(v.length >= COUNTRY_MIN ? { p: 1 } : {}) }])),
  nw: Object.fromEntries(Object.entries(recent).map(([k, v]) => [k, v.slice(0, 6)])) };
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/map-index.json'), JSON.stringify(out));
console.log(`Map index: ${Object.keys(recent).length} countries with news this week; ${Object.keys(cov).length} countries covered — ` + Object.entries(cov).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => `${k} ${v.length}`).join(', '));
