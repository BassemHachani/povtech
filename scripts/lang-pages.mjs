// Run last (npm run build). Two jobs on the built site in _site/:
// 1. One address per language for every article: <slug>-ar.html, <slug>-fr.html, <slug>-en.html, <slug>-tr.html.
//    articles/<slug>.html opens in the reader's saved language, Arabic by default (decision of 11 December 2026).
//    Each copy opens in its language and carries its own preview (title, summary, cover) for Facebook, WhatsApp
//    and LinkedIn, which read the page without running its JavaScript. Share buttons and the address bar follow
//    the language the reader picks, so a reader in Arabic shares the Arabic page.
// 2. Marks the site as experimental: a « BÊTA » tag beside the logo and a note in the footer, in 4 languages.
import fs from 'node:fs';
import path from 'node:path';
import { prerender, keepLanguageBlocks } from './i18n.mjs';

const OUT = process.argv[2] || '_site';
const OTHER = ['en', 'ar', 'tr'];
const COPIES = ['fr', ...OTHER]; // French gets its own address too, since the plain address opens in Arabic
const LOCALE = { fr: 'fr_FR', en: 'en_US', ar: 'ar_AR', tr: 'tr_TR' };
const unesc = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const attr = (tag, lang) => { const m = tag.match(new RegExp(`data-${lang}="([^"]*)"`)); return m ? m[1] : null; };
const metaContent = (s, re, value) => s.replace(re, m => m.replace(/content="[^"]*"/, `content="${value}"`));

// ---------------------------------------------------------------- 1. language pages for articles
// search index (Pagefind, run at the end of npm run build): only the language pages of articles are indexed,
// one index per language, with the section and the story type as filters and the date for sorting
const VERT = {
  ai: ['AI & DeepTech', 'AI & DeepTech', 'الذكاء الاصطناعي', 'Yapay Zekâ & DeepTech'], fintech: ['Fintech', 'Fintech', 'التكنولوجيا المالية', 'Fintek'],
  green: ['GreenTech', 'GreenTech', 'التكنولوجيا الخضراء', 'Yeşil Teknoloji'], mobility: ['Mobilité intelligente', 'Smart Mobility', 'التنقل الذكي', 'Akıllı Ulaşım'],
  auto: ['Auto / New Tech', 'Auto / New Tech', 'السيارات والتقنيات الحديثة', 'Otomotiv / Yeni Teknoloji'], telecom: ['Télécoms & Connectivité', 'Telecoms & Connectivity', 'الاتصالات والربط', 'Telekom & Bağlantı'],
  devices: ['Smart Devices', 'Smart Devices', 'الأجهزة الذكية', 'Akıllı Cihazlar'], corridor: ['Türkiye ↔ Afrique', 'Türkiye ↔ Africa', 'تركيا ↔ إفريقيا', 'Türkiye ↔ Afrika'],
  other: ['Tech', 'Tech', 'تكنولوجيا', 'Teknoloji'],
};
const TYPE = { enquete: ['Enquêtes', 'Investigations', 'تحقيقات', 'Araştırmalar'], actualite: ['Actualités', 'News', 'أخبار', 'Haberler'] };
const FILTER_NAME = { fr: ['rubrique', 'type'], en: ['section', 'type'], ar: ['القسم', 'النوع'], tr: ['bölüm', 'tür'] };
const LI = { fr: 0, en: 1, ar: 2, tr: 3 };
const attrEsc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
function searchable(s, slug, l) {
  let a = {};
  try { a = JSON.parse(fs.readFileSync(path.join('content', 'articles', `${slug}.json`), 'utf8')); } catch {}
  const f = [];
  if (VERT[a.vertical]) f.push(`${FILTER_NAME[l][0]}:${VERT[a.vertical][LI[l]]}`);
  if (TYPE[a.section]) f.push(`${FILTER_NAME[l][1]}:${TYPE[a.section][LI[l]]}`);
  const date = /^\d{4}-\d{2}-\d{2}/.test(a.date || '') ? ` data-pagefind-sort="date:${String(a.date).slice(0, 10)}"` : '';
  // result picture: the page's own cover, as a full address (Pagefind would otherwise drop the /povtech/ folder)
  const img = s.match(/<meta property="og:image" content="([^"]+)">/)?.[1];
  const meta = img ? ` data-pagefind-meta="image:${attrEsc(img)}"` : '';
  return s.replace(/<main\b/, () => `<main data-pagefind-body${f.length ? ` data-pagefind-filter="${attrEsc(f.join(', '))}"` : ''}${date}${meta}`);
}

const dir = path.join(OUT, 'articles');
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.html') && !/-(fr|en|ar|tr)\.html$/.test(f)) : [];
let made = 0;
// Google News sitemap: Google reads only articles published in the last two days (48 h, plus the day the build runs)
const NEWS_WINDOW = 3 * 864e5;
const news = [];
for (const f of files) {
  const slug = f.replace(/\.html$/, '');
  let fr = fs.readFileSync(path.join(dir, f), 'utf8');
  const canon = fr.match(/<link rel="canonical" href="([^"]+)">/);
  if (!canon) continue;
  const frUrl = canon[1];
  const urlOf = l => frUrl.replace(/\.html$/, `-${l}.html`);
  const fileOf = l => `${slug}-${l}.html`;
  // hreflang: point to the language pages instead of ?lang=; the plain address stays x-default
  for (const l of OTHER) fr = fr.split(`href="${frUrl}?lang=${l}"`).join(`href="${urlOf(l)}"`);
  fr = fr.replace(`hreflang="fr" href="${frUrl}"`, `hreflang="fr" href="${urlOf('fr')}"`);
  // tell site.js where each language lives (share buttons, address bar)
  fr = fr.replace(/<html lang="fr" dir="ltr">/, `<html lang="fr" dir="ltr" data-lang-pages='${JSON.stringify(Object.fromEntries(COPIES.map(l => [l, fileOf(l)])))}'>`);
  fs.writeFileSync(path.join(dir, f), fr);

  let art = {};
  try { art = JSON.parse(fs.readFileSync(path.join('content', 'articles', `${slug}.json`), 'utf8')); } catch {}
  const h1Tag = fr.match(/<h1\b[^>]*>/)?.[0] || '';
  const titleTag = fr.match(/<title [^>]*>/)?.[0] || '';
  const descTag = fr.match(/<meta name="description"[^>]*>/)?.[0] || '';
  const ogImage = fr.match(/<meta property="og:image" content="([^"]+)">/)?.[1] || '';
  for (const l of COPIES) {
    const title = attr(titleTag, l), desc = attr(descTag, l);
    let s = fr.replace(/<html lang="fr" dir="ltr"/, `<html lang="${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}" data-page-lang="${l}"`);
    if (title != null) {
      s = s.replace(/(<title [^>]*>)[^<]*(<\/title>)/, (m, a, b) => `${a}${title}${b}`);
      s = metaContent(s, /<meta property="og:title"[^>]*>/, title);
    }
    if (desc != null) {
      s = s.replace(/(<meta name="description" content=")[^"]*"/, (m, a) => `${a}${desc}"`);
      s = metaContent(s, /<meta property="og:description"[^>]*>/, desc);
    }
    // structured data in the page's own language: headline, summary, language and address (Google reads it as is)
    s = s.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (m, j) => {
      let o;
      try { o = JSON.parse(j); } catch { return m; }
      if (o['@type'] !== 'NewsArticle') return m;
      const hl = attr(h1Tag, l);
      if (hl) o.headline = unesc(hl);
      if (desc != null) o.description = unesc(desc);
      o.inLanguage = l;
      if (VERT[art.vertical]) o.articleSection = VERT[art.vertical][LI[l]];
      o.mainEntityOfPage = urlOf(l);
      return `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
    });
    s = metaContent(s, /<meta property="og:locale"[^>]*>/, LOCALE[l]);
    s = metaContent(s, /<meta property="og:url"[^>]*>/, urlOf(l));
    s = s.replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="${urlOf(l)}">`);
    // share buttons point at this language's own address, so Facebook and the others show its title and cover
    s = s.split(`data-share-url="${frUrl}"`).join(`data-share-url="${urlOf(l)}"`).split(encodeURIComponent(frUrl)).join(encodeURIComponent(urlOf(l)));
    // cover drawn in the reader's language, when it exists (scripts/covers.mjs)
    const m = ogImage.match(/\/(assets\/uploads\/covers\/[^/]+)\.jpg$/);
    if (m && fs.existsSync(path.join(OUT, `${m[1]}-${l}.jpg`))) s = metaContent(s, /<meta property="og:image"[^>]*>/, ogImage.replace(/\.jpg$/, `-${l}.jpg`));
    // the page's text is written in its language, not only switched by JavaScript (scripts/i18n.mjs)
    s = searchable(keepLanguageBlocks(prerender(s, l), l), slug, l);
    fs.writeFileSync(path.join(dir, fileOf(l)), s);
    const day = String(art.date || '').slice(0, 10), headline = attr(h1Tag, l);
    if (/^\d{4}-\d{2}-\d{2}$/.test(day) && headline && Date.now() - Date.parse(day + 'T00:00:00Z') <= NEWS_WINDOW) news.push({ loc: urlOf(l), lang: l, day, headline });
    made++;
  }
  // the plain address opens in Arabic (site.js): write it in Arabic from the first byte, so the page does not
  // jump when the language changes after loading. Every language stays in it for a visitor who chose another one.
  let plain = fr.replace(/<html lang="fr" dir="ltr"/, '<html lang="ar" dir="rtl"');
  const arTitle = attr(titleTag, 'ar'), arDesc = attr(descTag, 'ar');
  if (arTitle != null) plain = metaContent(plain, /<meta property="og:title"[^>]*>/, arTitle);
  if (arDesc != null) {
    plain = plain.replace(/(<meta name="description" content=")[^"]*"/, (m, a) => `${a}${arDesc}"`);
    plain = metaContent(plain, /<meta property="og:description"[^>]*>/, arDesc);
  }
  plain = metaContent(plain, /<meta property="og:locale"[^>]*>/, LOCALE.ar);
  plain = plain.split(`data-share-url="${frUrl}"`).join(`data-share-url="${urlOf('ar')}"`).split(encodeURIComponent(frUrl)).join(encodeURIComponent(urlOf('ar')));
  const pm = ogImage.match(/\/(assets\/uploads\/covers\/[^/]+)\.jpg$/);
  if (pm && fs.existsSync(path.join(OUT, `${pm[1]}-ar.jpg`))) plain = metaContent(plain, /<meta property="og:image"[^>]*>/, ogImage.replace(/\.jpg$/, '-ar.jpg'));
  fs.writeFileSync(path.join(dir, f), prerender(plain, 'ar'));
}

// Google News sitemap (news-sitemap.xml, listed in robots.txt): written at every build, empty when nothing is recent
fs.writeFileSync(path.join(OUT, 'news-sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${news.map(n => `  <url><loc>${n.loc}</loc><news:news><news:publication><news:name>POV Tech</news:name><news:language>${n.lang}</news:language></news:publication><news:publication_date>${n.day}</news:publication_date><news:title>${n.headline}</news:title></news:news></url>`).join('\n')}${news.length ? '\n' : ''}</urlset>
`);

// sitemap: list the language pages too
const sm = path.join(OUT, 'sitemap.xml');
if (fs.existsSync(sm)) {
  let x = fs.readFileSync(sm, 'utf8');
  x = x.replace(/  <url><loc>([^<]*\/articles\/[^<]+)\.html<\/loc>(<lastmod>[^<]*<\/lastmod>)?<\/url>\n/g, (m, u, lm = '') => m + COPIES.map(l => `  <url><loc>${u}-${l}.html</loc>${lm}</url>\n`).join(''));
  fs.writeFileSync(sm, x);
}

// ---------------------------------------------------------------- 2. beta marker on every page
const BETA = { fr: 'BÊTA', en: 'BETA', ar: 'تجريبي', tr: 'BETA' };
const NOTE = {
  fr: 'Site en version bêta : POV Tech est en phase d’essai, des pages et des fonctions peuvent encore changer. Une erreur ? Écrivez-nous.',
  en: 'Beta site: POV Tech is still being tested, and pages and features may change. Spotted a mistake? Write to us.',
  ar: 'موقع في نسخته التجريبية: ما زال POV Tech في مرحلة الاختبار، وقد تتغيّر بعض الصفحات والوظائف. لاحظتم خطأ؟ راسلونا.',
  tr: 'Beta sürüm: POV Tech hâlâ test aşamasında; sayfalar ve özellikler değişebilir. Bir hata mı gördünüz? Bize yazın.',
};
const data = (o, suf = '') => Object.entries(o).map(([l, v]) => `data-${l}${suf}="${v}"`).join(' ');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === 'admin' ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
let marked = 0;
for (const file of walk(OUT)) {
  let s = fs.readFileSync(file, 'utf8');
  if (s.includes('class="beta-tag"') || !s.includes('class="brand"')) continue;
  const email = s.match(/href="mailto:([^"?]+)"/)?.[1] || '';
  // inside the logo link (no link in a link): the tag is visual, the footer note says it in words
  const tag = `<span class="beta-tag" aria-hidden="true" ${data(BETA)}>${BETA.fr}</span>`;
  s = s.replace(/(<a class="brand"[\s\S]*?)(<\/a>)/, `$1${tag}$2`);
  // the link's name must contain the words shown in it (accessibility): add the beta word to it
  s = s.replace(/<a class="brand"[^>]*>/, a => a
    .replace(/(aria-label|data-fr-label)="POV Tech,/g, `$1="POV Tech ${BETA.fr},`).replace(/data-en-label="POV Tech,/, `data-en-label="POV Tech ${BETA.en},`)
    .replace(/data-tr-label="POV Tech,/, `data-tr-label="POV Tech ${BETA.tr},`).replace(/data-ar-label="POV Tech،/, `data-ar-label="POV Tech ${BETA.ar}،`));
  const note = `<p class="beta-note" id="beta-note"><span class="beta-dot" aria-hidden="true"></span>${email ? `<a href="mailto:${email}?subject=${encodeURIComponent('POV Tech (bêta) : erreur à signaler')}">` : '<span>'}<span ${data(NOTE)}>${NOTE.fr}</span>${email ? '</a>' : '</span>'}</p>`;
  if (/<div class="footer-legal">/.test(s)) s = s.replace(/<div class="footer-legal">/, `${note}\n    <div class="footer-legal">`);
  else s = s.replace(/<\/footer>/, `${note}</footer>`);
  fs.writeFileSync(file, s);
  marked++;
}
console.log(`Language pages: ${made} article copies (${files.length} articles × ${COPIES.length}). Beta marker: ${marked} pages.`);
