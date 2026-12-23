// Video strip at the top of the home page (under the "Tech du jour" ticker): the latest دقيقة Tech videos
// as vertical cards that slide on their own. A card opens the full-screen player (site.js, "Video strip").
// Built from content/episodes/*.json (published, with a video file), newest first.
// Runs after build.mjs and before lang-pages / lang-sections, which copy the home page into /ar/ /fr/ /en/ /tr/.
import fs from 'node:fs';
import path from 'node:path';

const OUT = process.argv[2] || '_site';
const MAX = 12;
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = t => String(t || '').replace(/^\s*دقيقة\s*Tech\s*[·:|-]\s*/u, '').trim();
const i18n = (v, tag, attrs = '') => `<${tag}${attrs ? ' ' + attrs : ''} data-fr="${esc(v.fr)}" data-en="${esc(v.en)}" data-ar="${esc(v.ar)}" data-tr="${esc(v.tr)}">${esc(v.fr)}</${tag}>`;

const dir = 'content/episodes';
const eps = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => ({ id: f.replace(/\.json$/, ''), ...JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }))
  .filter(e => e.status === 'published' && e.video && fs.existsSync(path.join(OUT, e.video.replace(/^\//, ''))))
  .sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.id.localeCompare(a.id))
  .slice(0, MAX);

const file = path.join(OUT, 'index.html');
let home = fs.readFileSync(file, 'utf8');
if (!eps.length || home.includes('class="vstrip"')) { console.log('Video strip: nothing to add.'); process.exit(0); }

const today = new Date();
const cards = eps.map((e, i) => {
  const title = { fr: strip(e.title), en: strip(e.en?.title) || strip(e.title), ar: strip(e.ar?.title) || strip(e.title), tr: strip(e.tr?.title) || strip(e.en?.title) || strip(e.title) };
  const desc = { fr: e.description || '', en: e.en?.description || e.description || '', ar: e.ar?.description || e.description || '', tr: e.tr?.description || e.en?.description || e.description || '' };
  const article = e.article && fs.existsSync(path.join(OUT, 'articles', `${e.article}.html`)) ? e.article : '';
  const fresh = (today - new Date(String(e.date).slice(0, 10))) / 864e5 <= 7;
  const video = e.video.replace(/^\//, ''), poster = (e.thumbnail || '').replace(/^\//, '');
  return `<li><button type="button" class="vs-card" data-i="${i}" data-video="${esc(video)}" data-poster="${esc(poster)}" data-article="${esc(article)}" data-ep="${esc(e.id)}"${e.format === '16:9' ? ' data-wide' : ''}>
        ${poster ? `<img src="${esc(poster)}" alt="" loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async" width="180" height="320">` : ''}
        <span class="vs-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>
        ${fresh ? i18n({ fr: 'Nouveau', en: 'New', ar: 'جديد', tr: 'Yeni' }, 'span', 'class="vs-new"') : ''}
        <span class="vs-dur" dir="ltr">${esc(e.duration || '')}</span>
        ${i18n(title, 'span', 'class="vs-title"')}
        ${i18n(desc, 'span', 'class="vs-desc" hidden')}
      </button></li>`;
}).join('\n      ');

const section = `<section class="vstrip" aria-labelledby="vstrip-h">
    <div class="wrap vstrip-head">
      <h2 id="vstrip-h"><span class="vs-dot" aria-hidden="true"></span><span dir="ltr">دقيقة Tech</span> ${i18n({ fr: '· les dernières vidéos', en: '· latest videos', ar: '· آخر الفيديوهات', tr: '· son videolar' }, 'span', 'class="vs-sub"')}</h2>
      <div class="vstrip-ctrl">
        <button type="button" class="vs-arrow" data-dir="-1" data-fr-label="Vidéos précédentes" data-en-label="Previous videos" data-ar-label="الفيديوهات السابقة" data-tr-label="Önceki videolar" aria-label="Vidéos précédentes"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m14.5 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button type="button" class="vs-arrow" data-dir="1" data-fr-label="Vidéos suivantes" data-en-label="Next videos" data-ar-label="الفيديوهات التالية" data-tr-label="Sonraki videolar" aria-label="Vidéos suivantes"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m9.5 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        ${i18n({ fr: 'Tout voir →', en: 'See all →', ar: 'كلّ الفيديوهات ←', tr: 'Tümü →' }, 'a', 'class="vs-all" href="episodes.html"')}
      </div>
    </div>
    <div class="vstrip-track" tabindex="-1">
      <ul class="vstrip-list" role="list">
      ${cards}
      </ul>
    </div>
  </section>`;

// right under the news ticker; if there is none, at the start of <main>
if (/<section class="ticker[\s\S]*?<\/section>/.test(home)) home = home.replace(/(<section class="ticker[\s\S]*?<\/section>)/, m => `${m}\n    ${section}`); // a function: "$" in titles must stay text
else home = home.replace(/(<main[^>]*>)/, m => `${m}\n    ${section}`);
// the strip already shows these videos: drop the second video section lower on the page (build.mjs, « Une minute pour comprendre »)
home = home.replace(/\s*<section class="section reels-section"[\s\S]*?<\/section>/, '');
fs.writeFileSync(file, home);
console.log(`Video strip: ${eps.length} videos on the home page.`);
