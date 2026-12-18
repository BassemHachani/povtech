// Povi, the POV Tech assistant: builds _site/assets/povi-index.json, the knowledge the chat widget answers from.
// Published articles (4 languages), audio summaries, videos, the latest "Tech du jour" news and a few facts
// about POV Tech. Run after build.mjs.
import fs from 'node:fs';
import path from 'node:path';

const OUT = '_site';
const read = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.json')).map(f => ({ slug: f.replace(/\.json$/, ''), ...JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) })) : [];
const LANGS = ['fr', 'en', 'ar', 'tr'];
const pick = (o, l, k) => (l === 'fr' ? o[k] : o[l]?.[k]) || (l === 'tr' ? o.en?.[k] : '') || o[k] || '';
// plain text: no chart/stats blocks, no markdown, no "Sources" list
const plain = s => String(s || '')
  .split(/\n##\s*(?:Sources|المصادر|Kaynaklar)\b/)[0]
  .replace(/```[\s\S]*?```/g, ' ')
  .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/^\s*\|.*\|\s*$/gm, m => m.replace(/\|/g, ' ').replace(/-{3,}/g, ' '))
  .replace(/^#+\s*(.*)$/gm, '$1.')
  .replace(/[#*_>`]/g, ' ')
  .replace(/\s+/g, ' ').trim();

const exists = f => f && fs.existsSync(path.join(OUT, String(f).replace(/^\//, '')));
const articles = read('content/articles').filter(a => a.status === 'published' && exists(`articles/${a.slug}.html`))
  .sort((a, b) => String(b.date).localeCompare(String(a.date)))
  .map(a => {
    const o = { s: a.slug, d: String(a.date).slice(0, 10), v: a.vertical || 'other', g: a.green_topic || a.corridor_topic || '', k: a.kind || 'Article',
      e: a.section === 'enquete' ? 1 : 0, img: a.image ? String(a.image).replace(/^\//, '') : '', au: {}, t: {}, su: {}, x: {} };
    for (const l of LANGS) {
      o.t[l] = pick(a, l, 'title'); o.su[l] = pick(a, l, 'summary');
      // enough text for Povi to quote the sentence that answers the question
      o.x[l] = plain(pick(a, l, 'body')).slice(0, 2600);
      const f = a.audio?.[l]; if (exists(f)) o.au[l] = String(f).replace(/^\//, '');
    }
    return o;
  });
const videos = read('content/episodes').filter(e => e.status === 'published' && exists(e.video))
  .sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.slug.localeCompare(a.slug))
  .map(e => ({ s: e.slug, d: String(e.date).slice(0, 10), dur: e.duration || '', th: e.thumbnail ? String(e.thumbnail).replace(/^\//, '') : '',
    a: e.article && exists(`articles/${e.article}.html`) ? e.article : '',
    t: Object.fromEntries(LANGS.map(l => [l, pick(e, l, 'title').replace(/^\s*دقيقة\s*Tech\s*[·:|-]\s*/u, '')])),
    su: Object.fromEntries(LANGS.map(l => [l, pick(e, l, 'description')])) }));
// "Tech du jour": the news of the last three published days
const flash = read('content/flash').filter(d => d.status !== 'draft')
  .sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 3)
  .flatMap(d => (d.items || []).map(it => ({ id: `f-${d.date}-${it.id}`, d: d.date, v: it.vertical || 'other', src: it.source_name || '', url: it.source_url || '',
    t: Object.fromEntries(LANGS.map(l => [l, pick(it, l, 'title')])), su: Object.fromEntries(LANGS.map(l => [l, pick(it, l, 'summary')])) })));

fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/povi-index.json'), JSON.stringify({ built: new Date().toISOString().slice(0, 10), articles, videos, flash }));
console.log(`Povi index: ${articles.length} articles, ${videos.length} videos, ${flash.length} news items, ${articles.filter(a => Object.keys(a.au).length).length} with audio`);
