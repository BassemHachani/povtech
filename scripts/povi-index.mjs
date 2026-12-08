// Povi, the POV Tech assistant: builds _site/assets/povi-index.json, the knowledge the chat widget answers from.
// Published articles (4 languages), audio summaries, videos and a few facts about POV Tech. Run after build.mjs.
import fs from 'node:fs';
import path from 'node:path';

const OUT = '_site';
const read = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.json')).map(f => ({ slug: f.replace(/\.json$/, ''), ...JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) })) : [];
const LANGS = ['fr', 'en', 'ar', 'tr'];
const pick = (o, l, k) => (l === 'fr' ? o[k] : o[l]?.[k]) || (l === 'tr' ? o.en?.[k] : '') || o[k] || '';
// plain text: no chart/stats blocks, no markdown
const plain = s => String(s || '')
  .replace(/```[\s\S]*?```/g, ' ')
  .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/^\s*\|.*\|\s*$/gm, m => m.replace(/\|/g, ' ').replace(/-{3,}/g, ' '))
  .replace(/[#*_>`]/g, ' ')
  .replace(/\s+/g, ' ').trim();

const exists = f => f && fs.existsSync(path.join(OUT, String(f).replace(/^\//, '')));
const articles = read('content/articles').filter(a => a.status === 'published')
  .sort((a, b) => String(b.date).localeCompare(String(a.date)))
  .map(a => {
    const o = { s: a.slug, d: String(a.date).slice(0, 10), v: a.vertical || 'other', g: a.green_topic || a.corridor_topic || '', k: a.kind || 'Article',
      img: a.image ? String(a.image).replace(/^\//, '') : '', au: {}, t: {}, su: {}, x: {} };
    for (const l of LANGS) {
      o.t[l] = pick(a, l, 'title'); o.su[l] = pick(a, l, 'summary');
      o.x[l] = plain(pick(a, l, 'body')).slice(0, 1600);
      const f = a.audio?.[l]; if (exists(f)) o.au[l] = String(f).replace(/^\//, '');
    }
    return o;
  });
const videos = read('content/episodes').filter(e => e.status !== 'draft')
  .sort((a, b) => String(b.date).localeCompare(String(a.date)))
  .map(e => ({ s: e.slug, d: String(e.date).slice(0, 10), dur: e.duration || '', th: e.thumbnail ? String(e.thumbnail).replace(/^\//, '') : '',
    t: Object.fromEntries(LANGS.map(l => [l, pick(e, l, 'title')])), su: Object.fromEntries(LANGS.map(l => [l, pick(e, l, 'description')])) }));

fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/povi-index.json'), JSON.stringify({ built: new Date().toISOString().slice(0, 10), articles, videos }));
console.log(`Povi index: ${articles.length} articles, ${videos.length} videos, ${articles.filter(a => Object.keys(a.au).length).length} with audio`);
