// Run after scripts/lang-pages.mjs (npm run build). Works on the built site in _site/.
// 1. One address per language for the home page and the section pages: /fr/, /ar/, /en/, /tr/
//    (e.g. /ar/actualites.html), written in that language (Arabic right-to-left) without waiting for JavaScript.
//    The plain addresses (/, /actualites.html…) stay as they are and become the x-default of each page.
// 2. Search page (recherche.html, one per language) on the Pagefind index built at the end of `npm run build`.
// 3. 404 page for addresses that do not exist.
// 4. RSS feeds, one per language: /ar/feed.xml, /fr/feed.xml, /en/feed.xml, /tr/feed.xml (/feed.xml = Arabic).
// 5. Sitemap: adds the language addresses.
import fs from 'node:fs';
import path from 'node:path';
import { prerender } from './i18n.mjs';

const OUT = process.argv[2] || '_site';
const LANGS = ['ar', 'fr', 'en', 'tr'];
const LOCALE = { fr: 'fr_FR', en: 'en_US', ar: 'ar_AR', tr: 'tr_TR' };
const read = f => fs.readFileSync(path.join(OUT, f), 'utf8');
const write = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = (tag, t, attrs = '') => `<${tag}${attrs ? ' ' + attrs : ''} data-fr="${esc(t.fr)}" data-en="${esc(t.en)}" data-ar="${esc(t.ar)}" data-tr="${esc(t.tr)}">${esc(t.fr)}</${tag}>`;
const t4 = (fr, en, ar, tr) => ({ fr, en, ar, tr });

const home = read('index.html');
const SITE = home.match(/<link rel="canonical" href="([^"]+)">/)[1].replace(/\/$/, '');
const BASE_PATH = new URL(SITE + '/').pathname; // "/povtech/" on GitHub Pages, "/" on a custom domain
const pageUrl = (l, f) => `${SITE}/${l}/${f === 'index.html' ? '' : f}`;
const pagePath = (l, f) => `${BASE_PATH}${l}/${f === 'index.html' ? '' : f}`;
const feedUrl = l => `${SITE}/${l}/feed.xml`;

// ---------------------------------------------------------------- helpers
const setMeta = (s, re, value) => s.replace(re, m => m.replace(/content="[^"]*"/, () => `content="${value}"`));
const attrOf = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? null;
const hreflangBlock = (f, plain) => [
  ...LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${pageUrl(l, f)}">`),
  `<link rel="alternate" hreflang="x-default" href="${plain}">`,
].join('\n  ');
const withHreflang = (s, f, plain) => {
  s = s.replace(/\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">/g, '');
  return s.replace(/(<link rel="canonical" href="[^"]+">)/, m => `${m}\n  ${hreflangBlock(f, plain)}`);
};
const withFeed = (s, l) => s.includes('application/rss+xml') ? s
  : s.replace(/(<link rel="canonical" href="[^"]+">)/, m => `${m}\n  <link rel="alternate" type="application/rss+xml" title="POV Tech (${l.toUpperCase()})" href="${feedUrl(l)}">`);

/** The page `s` (built for the site root) as its copy in folder /<l>/ */
function languageCopy(s, f, l) {
  const own = Object.fromEntries(LANGS.map(x => [x, pagePath(x, f)]));
  s = s.replace(/<html lang="[a-z]+" dir="(ltr|rtl)"/, `<html lang="${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}" data-page-lang="${l}" data-lang-pages='${JSON.stringify(own)}'`);
  // relative links keep pointing at the site root
  s = s.replace(/(<meta charset="[^"]*">)/i, m => `${m}\n  <base href="../">`);
  if (!s.includes('<base ')) s = s.replace(/<head>/, '<head>\n  <base href="../">');
  // links to a part of this same page, and ?query links, stay on this language page
  const self = `${l}/${f === 'index.html' ? '' : f}`;
  s = s.replace(/href="#/g, `href="${self}#`).replace(/href="\?/g, `href="${self}?`);
  s = s.replace(/<link rel="canonical" href="[^"]+">/, () => `<link rel="canonical" href="${pageUrl(l, f)}">`);
  s = setMeta(s, /<meta property="og:url"[^>]*>/, pageUrl(l, f));
  s = setMeta(s, /<meta property="og:locale"[^>]*>/, LOCALE[l]);
  const titleTag = s.match(/<title [^>]*>/)?.[0], descTag = s.match(/<meta name="description"[^>]*>/)?.[0];
  const title = titleTag && (attrOf(titleTag, `data-${l}`) ?? attrOf(titleTag, 'data-en'));
  const desc = descTag && (attrOf(descTag, `data-${l}`) ?? attrOf(descTag, 'data-en'));
  if (title) s = setMeta(s, /<meta property="og:title"[^>]*>/, title);
  if (desc) {
    s = s.replace(/(<meta name="description" content=")[^"]*"/, (m, a) => `${a}${desc}"`);
    s = setMeta(s, /<meta property="og:description"[^>]*>/, desc);
  }
  s = withFeed(s, l);
  return prerender(s, l);
}

/** The plain address of a page (/, /actualites.html…) written in Arabic, the site's main language, from the first byte.
 *  site.js used to switch the French HTML to Arabic after loading, which made the whole page jump (layout shift).
 *  The page keeps every language's text, so a visitor who chose another language still gets it from site.js. */
function plainArabic(s) {
  s = s.replace(/<html lang="[a-z]+" dir="(ltr|rtl)"/, '<html lang="ar" dir="rtl"');
  s = setMeta(s, /<meta property="og:locale"[^>]*>/, LOCALE.ar);
  const titleTag = s.match(/<title [^>]*>/)?.[0], descTag = s.match(/<meta name="description"[^>]*>/)?.[0];
  const title = titleTag && (attrOf(titleTag, 'data-ar') ?? attrOf(titleTag, 'data-en'));
  const desc = descTag && (attrOf(descTag, 'data-ar') ?? attrOf(descTag, 'data-en'));
  if (title) s = setMeta(s, /<meta property="og:title"[^>]*>/, title);
  if (desc) {
    s = s.replace(/(<meta name="description" content=")[^"]*"/, (m, a) => `${a}${desc}"`);
    s = setMeta(s, /<meta property="og:description"[^>]*>/, desc);
  }
  return prerender(s, 'ar');
}

/** A new page built on the frame (header, menu, footer) of an existing one */
function framePage(frame, mainHtml, { title, desc, noindex = true, base = null }) {
  let s = frame.replace(/<main\b[^>]*>[\s\S]*<\/main>/, () => `<main id="main">\n${mainHtml}\n  </main>`);
  s = s.replace(/<title [^>]*>[^<]*<\/title>/, () => T('title', title));
  s = s.replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(desc.fr)}" data-fr="${esc(desc.fr)}" data-en="${esc(desc.en)}" data-ar="${esc(desc.ar)}" data-tr="${esc(desc.tr)}">`);
  s = s.replace(/\s*<meta property="og:[^>]*>|\s*<meta name="twitter:[^>]*>|\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  s = s.replace(/\s*<meta name="robots"[^>]*>/g, '');
  if (noindex) s = s.replace(/(<link rel="canonical"[^>]*>)/, '<meta name="robots" content="noindex">\n  $1');
  if (base) {
    s = s.replace(/\s*<link rel="(canonical|alternate)"[^>]*>/g, '');
    s = s.replace(/(<meta charset="[^"]*">)/i, m => `${m}\n  <base href="${base}">`);
  }
  return s;
}

// ---------------------------------------------------------------- 1. section pages in 4 languages
const SKIP = new Set(['merci.html', 'media-kit.html', 'media-kit-en.html', 'modele-article.html', '404.html', 'recherche.html']);
const sections = fs.readdirSync(OUT).filter(f => f.endsWith('.html') && !SKIP.has(f)).filter(f => {
  const s = read(f);
  return /<link rel="canonical"/.test(s) && !/<meta name="robots" content="noindex/.test(s);
});
let copies = 0;
for (const f of sections) {
  let s = read(f);
  const plain = s.match(/<link rel="canonical" href="([^"]+)">/)[1];
  s = withFeed(withHreflang(s, f, plain), 'ar');
  write(f, s);
  for (const l of LANGS) { write(`${l}/${f}`, languageCopy(s, f, l)); copies++; }
  write(f, plainArabic(s));
}

// ---------------------------------------------------------------- 2. search page
const frame = read('mentions-legales.html');
const searchMain = `    <section class="page-hero search-hero"><div class="wrap">
      ${T('div', t4('Recherche', 'Search', 'بحث', 'Arama'), 'class="eyebrow"')}
      ${T('h1', t4('Chercher dans POV Tech', 'Search POV Tech', 'ابحث في POV Tech', 'POV Tech’te ara'))}
      ${T('p', t4('Articles et enquêtes, dans la langue de cette page.', 'Stories and investigations, in the language of this page.', 'المقالات والتحقيقات، بلغة هذه الصفحة.', 'Bu sayfanın dilindeki haberler ve araştırmalar.'), 'class="hero-copy"')}
      <div id="search" class="pov-search"></div>
      <noscript>${T('p', t4('La recherche a besoin de JavaScript.', 'Search needs JavaScript.', 'يحتاج البحث إلى جافاسكريبت.', 'Arama için JavaScript gerekir.'))}</noscript>
    </div></section>
    <link rel="stylesheet" href="pagefind/pagefind-ui.css">
    <style>
      .pov-search{margin-top:28px;--pagefind-ui-scale:.9;--pagefind-ui-primary:var(--lime);--pagefind-ui-text:var(--white);--pagefind-ui-background:var(--night2);--pagefind-ui-border:rgba(255,255,255,.22);--pagefind-ui-tag:var(--night);--pagefind-ui-border-radius:14px;--pagefind-ui-font:inherit}
      .pov-search .pagefind-ui__search-input{color:var(--ink);background:var(--white)}
      .pov-search .pagefind-ui__result-link{color:var(--white)}
      .pov-search .pagefind-ui__result-excerpt,.pov-search .pagefind-ui__message,.pov-search .pagefind-ui__filter-name,.pov-search .pagefind-ui__filter-label{color:var(--mist)}
      .pov-search mark{background:var(--lime);color:var(--night)}
      .pov-search .pagefind-ui__result-thumb{border-radius:10px;overflow:hidden}
    </style>
    <script src="pagefind/pagefind-ui.js"></script>
    <script>
      // Pagefind keeps one index per language: it searches the language of the page (<html lang>), set by site.js
      document.addEventListener('DOMContentLoaded', function () {
        if (!window.PagefindUI) return;
        var ui = new PagefindUI({ element: '#search', bundlePath: new URL('pagefind/', document.baseURI).pathname, showSubResults: true, showImages: true, resetStyles: false, autofocus: true });
        var q = new URLSearchParams(location.search).get('q');
        if (q) ui.triggerSearch(q);
      });
    </script>`;
const searchPage = framePage(frame, searchMain, {
  title: t4('Recherche — POV Tech', 'Search — POV Tech', 'بحث — POV Tech', 'Arama — POV Tech'),
  desc: t4('Chercher dans les articles et enquêtes de POV Tech.', 'Search POV Tech stories and investigations.', 'ابحث في مقالات وتحقيقات POV Tech.', 'POV Tech haber ve araştırmalarında ara.'),
});
write('recherche.html', searchPage.replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="${SITE}/recherche.html">`));
for (const l of LANGS) write(`${l}/recherche.html`, languageCopy(withHreflang(searchPage.replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="${SITE}/recherche.html">`), 'recherche.html', `${SITE}/recherche.html`), 'recherche.html', l));

// ---------------------------------------------------------------- 3. 404
const notFound = framePage(frame, `    <section class="page-hero"><div class="wrap">
      <div class="eyebrow" dir="ltr">404</div>
      ${T('h1', t4('Cette page n’existe pas (ou plus).', 'This page does not exist (any more).', 'هذه الصفحة غير موجودة (أو لم تعد موجودة).', 'Bu sayfa yok (ya da artık yok).'))}
      ${T('p', t4('Le lien est peut-être ancien ou mal copié. Cherchez l’article, ou repartez de l’accueil.', 'The link may be old or mistyped. Search for the story, or start again from the home page.', 'ربما الرابط قديم أو نُسخ بشكل خاطئ. ابحث عن المقال أو عُد إلى الصفحة الرئيسية.', 'Bağlantı eski ya da hatalı kopyalanmış olabilir. Haberi arayın ya da ana sayfadan başlayın.'), 'class="hero-copy"')}
      <div class="actions">${T('a', t4('Accueil', 'Home', 'الرئيسية', 'Ana sayfa'), 'class="btn btn-primary" href="index.html"')} ${T('a', t4('Rechercher', 'Search', 'بحث', 'Ara'), 'class="btn" href="recherche.html"')} ${T('a', t4('Actualités', 'News', 'الأخبار', 'Haberler'), 'class="btn" href="actualites.html"')}</div>
    </div></section>`, {
  title: t4('Page introuvable — POV Tech', 'Page not found — POV Tech', 'الصفحة غير موجودة — POV Tech', 'Sayfa bulunamadı — POV Tech'),
  desc: t4('Page introuvable.', 'Page not found.', 'الصفحة غير موجودة.', 'Sayfa bulunamadı.'),
  base: BASE_PATH, // GitHub Pages serves it at any missing address: links start from the site root
});
write('404.html', notFound);

// ---------------------------------------------------------------- 4. RSS
const C = 'content/articles';
const articles = fs.readdirSync(C).filter(f => f.endsWith('.json')).map(f => ({ slug: f.replace(/\.json$/, ''), ...JSON.parse(fs.readFileSync(path.join(C, f), 'utf8')) }))
  .filter(a => a.status === 'published' && fs.existsSync(path.join(OUT, 'articles', `${a.slug}.html`)))
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));
const field = (a, l, k) => (l === 'fr' ? a[k] : a[l]?.[k]) || '';
const CH = {
  title: { fr: 'POV Tech (français)', en: 'POV Tech (English)', ar: 'POV Tech (العربية)', tr: 'POV Tech (Türkçe)' },
  desc: { fr: 'Actualité et enquêtes tech, de Tunis vers l’Afrique.', en: 'Tech news and investigations, from Tunis to Africa.', ar: 'أخبار وتحقيقات تكنولوجية، من تونس إلى إفريقيا.', tr: 'Tunus’tan Afrika’ya teknoloji haberleri ve araştırmaları.' },
};
let feeds = 0;
for (const l of LANGS) {
  // only stories that exist in this language: no translated copy is made up for the feed
  const items = articles.filter(a => field(a, l, 'title')).slice(0, 30).map(a => {
    const link = `${SITE}/articles/${a.slug}-${l}.html`;
    const d = new Date(String(a.date).slice(0, 10) + 'T08:00:00Z');
    return `    <item>
      <title>${esc(field(a, l, 'title'))}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      ${isNaN(d) ? '' : `<pubDate>${d.toUTCString()}</pubDate>`}
      <description>${esc(field(a, l, 'summary'))}</description>
      ${a.vertical ? `<category>${esc(a.vertical)}</category>` : ''}
      <dc:creator>${esc(a.author || 'Rédaction POV Tech')}</dc:creator>
    </item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(CH.title[l])}</title>
    <link>${pageUrl(l, 'index.html')}</link>
    <description>${esc(CH.desc[l])}</description>
    <language>${l}</language>
    <atom:link href="${feedUrl(l)}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
  </channel>
</rss>
`;
  write(`${l}/feed.xml`, xml);
  if (l === 'ar') write('feed.xml', xml.replace(feedUrl('ar'), `${SITE}/feed.xml`));
  feeds++;
}

// every article page announces the feed of its language
const adir = path.join(OUT, 'articles');
for (const f of fs.readdirSync(adir).filter(f => f.endsWith('.html'))) {
  const l = f.match(/-(fr|en|ar|tr)\.html$/)?.[1] || 'ar';
  const p = path.join(adir, f), s = fs.readFileSync(p, 'utf8');
  fs.writeFileSync(p, withFeed(s, l));
}

// ---------------------------------------------------------------- 5. sitemap
const sm = path.join(OUT, 'sitemap.xml');
if (fs.existsSync(sm)) {
  let x = fs.readFileSync(sm, 'utf8');
  const extra = sections.flatMap(f => LANGS.map(l => `  <url><loc>${pageUrl(l, f)}</loc></url>`)).filter(u => !x.includes(u));
  x = x.replace('</urlset>', extra.join('\n') + '\n</urlset>');
  fs.writeFileSync(sm, x);
}

console.log(`Language sections: ${sections.length} pages × ${LANGS.length} = ${copies} copies; search page; 404; ${feeds} RSS feeds.`);
