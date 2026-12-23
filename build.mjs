// POV Tech site build: content/*.json + src/ -> _site/
// Run: npm run build   (GitHub Actions runs it on every change saved in the control panel)
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import { renderDataBlocks } from './scripts/charts.mjs';
import { C as COUNTRIES, coverage, COUNTRY_MIN } from './scripts/countries.mjs';

const SRC = 'src', OUT = '_site', C = 'content';
// Public address of the site: the povtech.org domain, served by GitHub Pages (before December 2026:
// bassemhachani.github.io/povtech, which GitHub now sends to povtech.org). Override with the SITE_URL env variable.
const SITE_URL = (process.env.SITE_URL || 'https://povtech.org').replace(/\/$/, '');
const OLD_URL = 'https://povtech.netlify.app';
const LANGS = ['fr', 'en', 'ar', 'tr'];

// ---------------------------------------------------------------- helpers
const readJSON = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// image description in four languages: the French one, and en / ar / tr from the CMS when filled (French, or English for Turkish, otherwise)
const altOf = a => { const fr = a.image_alt || '', en = a.en?.image_alt || fr; return { fr, en, ar: a.ar?.image_alt || fr, tr: a.tr?.image_alt || en }; };
const altAttrs = a => { const t = altOf(a); return `alt="${esc(t.fr)}"` + (t.fr ? ` data-fr-alt="${esc(t.fr)}" data-en-alt="${esc(t.en)}" data-ar-alt="${esc(t.ar)}" data-tr-alt="${esc(t.tr)}"` : ''); };
const listJSON = dir => fs.existsSync(dir)
  ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => ({ slug: f.replace(/\.json$/, ''), ...readJSON(path.join(dir, f)) }))
  : [];
const write = (rel, html) => { const p = path.join(OUT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, html); };

/** Turkish UI dictionary, keyed by the (HTML-escaped) English string. */
const TRD = fs.existsSync(`${C}/settings/i18n-tr.json`) ? readJSON(`${C}/settings/i18n-tr.json`) : {};
const unesc = s => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const trOf = en => (TRD[esc(en)] !== undefined ? unesc(TRD[esc(en)]) : en);
/** Multilingual value: FR is the main field, EN/AR/TR live in obj.en / obj.ar / obj.tr. EN/AR fall back to FR, TR falls back to EN. */
const tri = (o, key) => { const fr = o?.[key] ?? ''; const en = o?.en?.[key] || fr; return { fr, en, ar: o?.ar?.[key] || fr, tr: o?.tr?.[key] || en }; };
const triLabel = it => { const en = it.label_en || it.label_fr || ''; return { fr: it.label_fr || '', en, ar: it.label_ar || it.label_fr || '', tr: it.label_tr || trOf(en) }; };
const t3 = (fr, en, ar, tr) => ({ fr, en, ar, tr: tr ?? trOf(en) });
/** Element whose text is switched by site.js */
const T = (tag, t, attrs = '') => `<${tag}${attrs ? ' ' + attrs : ''} data-fr="${esc(t.fr)}" data-en="${esc(t.en)}" data-ar="${esc(t.ar)}" data-tr="${esc(t.tr ?? t.en)}">${esc(t.fr)}</${tag}>`;
/** Long rich content: one block per language, shown by CSS from <html lang> */
const blocks = (t, cls = '') => LANGS.map(l => `<div class="l10n ${cls}" data-l="${l}"${l === 'ar' ? ' dir="rtl"' : ''}>${t[l]}</div>`).join('');
// Markdown -> HTML; images inside the text load only when the reader scrolls to them
const md = (s, lang = 'fr') => (s ? marked.parse(renderDataBlocks(String(s), lang)).replace(/<img (?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async" ') : '');
const fmtDate = d => {
  if (!d) return t3('', '', '');
  const dt = new Date(String(d).slice(0, 10) + 'T12:00:00Z');
  if (isNaN(dt)) return t3('', '', '');
  const f = loc => new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dt);
  return t3(f('fr-FR'), f('en-GB'), f('ar-TN'), f('tr-TR'));
};
const isExternal = l => /^(https?:|mailto:|tel:|\/)/.test(l);
const imgSrc = (p, base) => (!p ? '' : isExternal(p) && !p.startsWith('/') ? p : base + p.replace(/^\//, ''));

const site = readJSON(`${C}/settings/site.json`);
const menu = readJSON(`${C}/settings/menu.json`).items || [];
const articles = listJSON(`${C}/articles`).sort((a, b) => String(b.date).localeCompare(String(a.date)));
const episodes = listJSON(`${C}/episodes`).filter(e => e.status !== 'draft').sort((a, b) => String(b.date).localeCompare(String(a.date)));
// Daily tech news for the home ticker and flash.html: content/flash/<YYYY-MM-DD>.json, newest first
const flashDays = listJSON(`${C}/flash`).filter(d => d.status !== 'draft' && Array.isArray(d.items) && d.items.length)
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));
const FLASH_REGIONS = {
  world: t3('Monde', 'World', 'العالم', 'Dünya'), africa: t3('Afrique', 'Africa', 'إفريقيا', 'Afrika'),
  mena: t3('MENA', 'MENA', 'الشرق الأوسط وشمال إفريقيا', 'MENA'), tunisia: t3('Tunisie', 'Tunisia', 'تونس', 'Tunus'),
  turkiye: t3('Türkiye', 'Türkiye', 'تركيا', 'Türkiye'), europe: t3('Europe', 'Europe', 'أوروبا', 'Avrupa'),
  americas: t3('Amériques', 'Americas', 'الأمريكتان', 'Amerika'), asia: t3('Asie', 'Asia', 'آسيا', 'Asya'),
};
const flashId = (d, it) => `f-${d.date}-${it.id}`;
const RESERVED = new Set(['index', 'flash', 'greentech', 'corridor', 'media', 'studio', 'gallery', 'actualites', 'episodes', 'mentions-legales', 'merci', 'admin', 'articles', 'assets']);
const pages = listJSON(`${C}/pages`).filter(p => p.status !== 'draft').map(p => ({ ...p, file: (RESERVED.has(p.slug) ? p.slug + '-page' : p.slug) + '.html' }));
const pageFileBySlug = Object.fromEntries(pages.map(p => [p.slug, p.file]));

const VERTICALS = {
  ai: t3('AI & DeepTech', 'AI & DeepTech', 'الذكاء الاصطناعي'),
  fintech: t3('Fintech', 'Fintech', 'التكنولوجيا المالية'),
  green: t3('GreenTech', 'GreenTech', 'التكنولوجيا الخضراء'),
  mobility: t3('Mobilité intelligente', 'Smart Mobility', 'التنقل الذكي'),
  auto: t3('Auto / New Tech', 'Auto / New Tech', 'السيارات والتقنيات الحديثة'),
  telecom: t3('Télécoms & Connectivité', 'Telecoms & Connectivity', 'الاتصالات والربط'),
  devices: t3('Smart Devices', 'Smart Devices', 'الأجهزة الذكية', 'Akıllı Cihazlar'),
  corridor: t3('Türkiye ↔ Afrique', 'Türkiye ↔ Africa', 'تركيا ↔ إفريقيا'),
  other: t3('Tech', 'Tech', 'تكنولوجيا'),
};
const VERTICAL_ART = { ai: 'articles', fintech: 'shorts', green: 'reportages', mobility: 'shorts', auto: 'articles', telecom: 'articles', devices: 'articles', corridor: 'reportages', other: 'articles' };
const KINDS = {
  'Article': t3('Article', 'Article', 'مقال'), 'Analyse': t3('Analyse', 'Analysis', 'تحليل', 'Analiz'), 'Guide': t3('Guide', 'Guide', 'دليل', 'Rehber'), 'Portrait': t3('Portrait', 'Profile', 'بورتريه'),
  'Enquête': t3('Enquête', 'Feature', 'تحقيق'), 'Décryptage': t3('Décryptage', 'Explainer', 'شرح'),
  'Reportage': t3('Reportage', 'Field report', 'ريبورتاج'), 'Vidéo courte': t3('Vidéo courte', 'Short video', 'فيديو قصير'),
  'Interview': t3('Interview', 'Interview', 'مقابلة'), 'Podcast': t3('Podcast', 'Podcast', 'بودكاست'),
};
const SHOWS = {
  'pov-talks': { name: t3('POV Talks', 'POV Talks', 'POV Talks'), art: 'podcast',
    desc: t3('Conversations de 20 à 30 minutes avec des fondateurs, experts et créateurs.', '20–30 minute conversations with founders, experts and creators.', 'حوارات من 20 إلى 30 دقيقة مع مؤسسين وخبراء ومبدعين.'),
    freq: t3('Mensuel', 'Monthly', 'شهري') },
  '60-secondes': { name: t3('En 60 secondes', 'In 60 seconds', 'في 60 ثانية'), art: 'shorts',
    desc: t3('Une notion tech expliquée simplement, en format vertical sous-titré.', 'One tech idea explained simply, in captioned vertical video.', 'فكرة تقنية واحدة بشرح مبسط، بفيديو عمودي مترجم.'),
    freq: t3('Hebdomadaire', 'Weekly', 'أسبوعي') },
  'terrain': { name: t3('Terrain', 'On the ground', 'من الميدان'), art: 'reportages',
    desc: t3('Reportages courts au cœur des projets et des entreprises.', 'Short reports from inside projects and companies.', 'ريبورتاجات قصيرة من قلب المشاريع والشركات.'),
    freq: t3('Mensuel', 'Monthly', 'شهري') },
  'autre': { name: t3('Autre', 'Other', 'أخرى'), art: 'events', desc: t3('', '', ''), freq: t3('', '', '') },
};
const kindT = k => KINDS[k] || t3(k || '', k || '', k || '');
// The news page has two sections: quick daily tech news, and long-form tech investigations.
// An article's "section" field decides; without it, Enquête and Reportage go to investigations.
const SECTIONS = {
  actualite: { name: t3('Actualités tech', 'Tech news', 'أخبار تكنولوجية', 'Teknoloji haberleri'),
    desc: t3('L’essentiel de la tech, chaque jour, en quelques minutes de lecture.', 'The tech news that matters, every day, in a few minutes’ read.', 'أهمّ أخبار التكنولوجيا يوميًّا، في دقائق قراءة.', 'Her gün, birkaç dakikada okunan önemli teknoloji haberleri.') },
  enquete: { name: t3('Enquêtes tech', 'Tech investigations', 'تحقيقات تكنولوجية', 'Teknoloji araştırmaları'),
    desc: t3('Des enquêtes au long cours, chiffres et sources à l’appui.', 'In-depth investigations, backed by figures and sources.', 'تحقيقات معمّقة، بالأرقام والمصادر.', 'Rakamlar ve kaynaklarla desteklenen derinlemesine araştırmalar.') },
};
const sectionOf = a => (SECTIONS[a.section] ? a.section : (['Enquête', 'Reportage'].includes(a.kind) ? 'enquete' : 'actualite'));
const sectionHref = (s, base = '') => `${base}actualites.html${s === 'enquete' ? '?s=enquete' : ''}`;

// ---------------------------------------------------------------- video
function parseVideo(url) {
  if (!url) return null;
  let m;
  if ((m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/)))
    return { kind: 'embed', embed: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&playsinline=1`, thumb: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` };
  if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([0-9a-f]+))?/)))
    return { kind: 'embed', embed: `https://player.vimeo.com/video/${m[1]}?autoplay=1${m[2] ? '&h=' + m[2] : ''}`, thumb: '' };
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) return { kind: 'file', src: url };
  return { kind: 'link', href: url };
}
const PLAY = '<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>';
function player(url, format, thumb, label, base) {
  const v = parseVideo(url);
  if (!v) return '';
  const ratio = format === '9:16' ? 'vertical' : 'wide';
  const poster = thumb ? imgSrc(thumb, base) : (v.thumb || '');
  const img = poster ? `<img src="${esc(poster)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : '';
  if (v.kind === 'file') return `<div class="player ${ratio}"><video controls preload="none" playsinline${poster ? ` poster="${esc(poster)}"` : ''} src="${esc(v.src)}"></video></div>`;
  if (v.kind === 'link') return `<a class="player ${ratio} facade" href="${esc(v.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(label)}">${img}${PLAY}</a>`;
  return `<div class="player ${ratio}"><button type="button" class="facade" data-embed="${esc(v.embed)}" aria-label="${esc(label)}">${img}${PLAY}</button></div>`;
}

// ---------------------------------------------------------------- shared chrome
const resolveLink = (it, base, onIndex) => {
  if (it.page) return base + (pageFileBySlug[it.page] || it.page + '.html');
  const l = (it.link || '').trim();
  if (!l) return '';
  if (isExternal(l)) return l;
  if (l.startsWith('#')) return onIndex ? l : base + 'index.html' + l;
  return base + l;
};
const CHEVRON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function navHTML(current, base, onIndex) {
  const linkAttrs = (href, curFile) => {
    const ext = /^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : '';
    const cur = curFile && current && href.replace(base, '') === current ? ' aria-current="page"' : '';
    return `href="${esc(href)}"${ext}${cur}`;
  };
  const items = menu.map((it, i) => {
    const kids = (it.children || []).filter(k => k.label_fr);
    const href = resolveLink(it, base, onIndex);
    if (!kids.length) return href ? T('a', triLabel(it), linkAttrs(href, true)) : '';
    const sub = (href ? [it] : []).concat(kids).map(k => {
      const h = resolveLink(k, base, onIndex);
      return h ? T('a', triLabel(k), linkAttrs(h, true)) : '';
    }).join('');
    const active = kids.some(k => resolveLink(k, base, onIndex).replace(base, '') === current) ? ' is-current' : '';
    const lab = triLabel(it);
    return `<div class="nav-item has-sub${active}"><button type="button" class="sub-toggle" aria-expanded="false" aria-controls="sub-${i}">${T('span', lab)}${CHEVRON}</button><div class="sub" id="sub-${i}">${sub}</div></div>`;
  }).join('');
  return `<button type="button" class="menu-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="Menu" data-fr-label="Ouvrir le menu" data-en-label="Open menu" data-ar-label="فتح القائمة"><span></span><span></span><span></span></button>`
    + `<nav class="nav-links" id="site-nav" aria-label="Navigation" data-fr-label="Navigation" data-en-label="Navigation" data-ar-label="التنقل">${items}</nav>`;
}

function footerHTML(base, onIndex) {
  const flat = [];
  for (const it of menu) {
    if (it.children?.length) for (const k of it.children) flat.push(k); else flat.push(it);
  }
  const pageLinks = [T('a', t3('Accueil', 'Home', 'الرئيسية'), `href="${base}index.html"`)].concat(
    flat.filter(it => (it.page || (it.link && it.link !== 'index.html' && !it.link.startsWith('#') && !it.link.includes('?v=') && !/^(rubrique-|pays)/.test(it.link) && !/^https?:/.test(it.link))))
      .map(it => T('a', triLabel(it), `href="${esc(resolveLink(it, base, onIndex))}"`))).join('');
  const socials = (site.socials || []).filter(s => s.url && s.name);
  const social = socials.length ? `<div class="footer-social">${socials.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.name)}">${socialIcon(s.name)}<span>${esc(s.name)}</span></a>`).join('')}</div>` : '';
  const line = t3(site.footer_line_fr || '', site.footer_line_en || site.footer_line_fr || '', site.footer_line_ar || site.footer_line_fr || '');
  return `<footer><div class="wrap">
    <div class="footer-inner">
      <div>
        <div class="footer-brand">POV <span>Tech</span></div>
        <nav class="footer-pages" aria-label="Pages">${pageLinks}</nav>
        ${line.fr ? T('div', line, 'class="footer-meta" style="text-align:start;margin-top:5px"') : ''}
        ${social}
      </div>
      <div class="footer-meta">${[
        site.email ? `<a href="mailto:${esc(site.email)}" dir="ltr">${esc(site.email)}</a>` : '',
        site.phone ? `<a href="tel:${esc(site.phone)}" dir="ltr">${esc(site.phone_display || site.phone)}</a>` : '', // empty phone = not shown
        site.whatsapp ? `<a href="https://wa.me/${esc(site.whatsapp)}" target="_blank" rel="noopener noreferrer">${T('span', t3('WhatsApp Tunisie', 'WhatsApp Tunisia', 'واتساب تونس', 'WhatsApp Tunus'))}</a>` : '',
        site.whatsapp_tr ? `<a href="https://wa.me/${esc(site.whatsapp_tr)}" target="_blank" rel="noopener noreferrer">${T('span', t3('WhatsApp Türkiye', 'WhatsApp Türkiye', 'واتساب تركيا', 'WhatsApp Türkiye'))}</a>` : '',
      ].filter(Boolean).join('<br>')}</div>
    </div>
    <div class="footer-legal">
      <span dir="ltr">© ${new Date().getFullYear()} POV Tech</span>
      ${T('span', t3('Tous droits réservés', 'All rights reserved', 'جميع الحقوق محفوظة'))}
      ${T('a', t3('Une marque média de Chillout Prod, Istanbul', 'A media brand of Chillout Prod, Istanbul', 'علامة إعلامية تابعة لـ Chillout Prod، إسطنبول'), 'href="https://bassemhachani.github.io/chilloutprod/" target="_blank" rel="noopener"')}
      ${T('a', t3('Mentions légales & confidentialité', 'Legal notice & privacy', 'الإشعار القانوني والخصوصية'), `href="${base}mentions-legales.html"`)}
      ${pageFileBySlug['charte-editoriale'] ? T('a', t3('Charte éditoriale', 'Editorial charter', 'الميثاق التحريري', 'Yayın ilkeleri'), `href="${base}${pageFileBySlug['charte-editoriale']}"`) : ''}
    </div>
  </div></footer>`;
}

const SOCIAL_ICONS = {
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10v6.5M7.5 7.3v.2M11 16.5V10m0 3c0-2 1.2-3 2.6-3S16.5 11 16.5 13v3.5"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>',
  facebook: '<path d="M14 21v-8h3l.5-3.5H14V7.8c0-1 .3-1.7 1.8-1.7h1.8V3.1A24 24 0 0 0 15 3c-2.6 0-4.4 1.6-4.4 4.5v2H7.7V13h2.9v8"/>',
  tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2 4.2 4.5 4.5"/>',
  x: '<path d="m4 4 16 16M20 4 4 20"/>',
  spotify: '<circle cx="12" cy="12" r="9"/><path d="M7.5 9.5c3-1 6.5-.7 9 .8M8 12.6c2.5-.7 5.2-.4 7.3.8M8.6 15.4c2-.5 3.9-.3 5.5.6"/>',
};
const socialIcon = name => { const k = String(name).toLowerCase().replace(/[^a-z]/g, '').replace('twitter', 'x'); const d = SOCIAL_ICONS[k]; return d ? `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>` : ''; };

const whatsappHTML = () => `<a class="whatsapp" href="https://wa.me/${esc(site.whatsapp)}" target="_blank" rel="noopener noreferrer" aria-label="Contacter POV Tech sur WhatsApp (nouvel onglet)" data-fr-label="Contacter POV Tech sur WhatsApp (nouvel onglet)" data-en-label="Contact POV Tech on WhatsApp (new tab)" data-ar-label="تواصل مع POV Tech عبر واتساب (علامة تبويب جديدة)"><svg viewBox="0 0 32 32" width="24" height="24" fill="none" aria-hidden="true"><path d="M27 15.5a11 11 0 0 1-16.5 9.6L5 27l1.8-5.4A11 11 0 1 1 27 15.5Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 10.5c.4-.5 1.2-.4 1.4.2l.8 2c.1.4 0 .8-.3 1.1l-.7.7c.9 1.8 2.3 3.2 4.1 4.1l.7-.7c.3-.3.7-.4 1.1-.3l2 .8c.6.2.7 1 .2 1.4l-1.1 1c-.7.6-1.7.8-2.6.4-3.3-1.3-5.9-3.9-7.2-7.2-.4-.9-.2-1.9.4-2.6Z" fill="currentColor"/></svg><span>WhatsApp</span></a>`;

// ---------------------------------------------------------------- marketing window
// Share buttons: the script rewrites each link in the reader's language (title + ?lang=), with utm tags.
const SHARE_ICONS = {
  whatsapp: '<path d="M20 11.6a8 8 0 0 1-12 6.9L4 20l1.4-3.9A8 8 0 1 1 20 11.6Z"/><path d="M9.2 8.6c.3-.4.9-.3 1 .1l.6 1.5c.1.3 0 .6-.2.8l-.5.5a6.6 6.6 0 0 0 3 3l.5-.5c.2-.2.5-.3.8-.2l1.5.6c.4.1.5.7.1 1l-.8.8c-.5.4-1.2.6-1.9.3a9.4 9.4 0 0 1-5.2-5.2c-.3-.7-.1-1.4.3-1.9Z" fill="currentColor" stroke="none"/>',
  facebook: SOCIAL_ICONS.facebook,
  linkedin: SOCIAL_ICONS.linkedin,
  x: '<path d="M4 4l6.6 8.6L4.3 20h1.6l5.4-6.3 4.6 6.3H20l-7-9.2L18.9 4h-1.6l-5 5.8L8.1 4z"/>',
  telegram: '<path d="M21 4 3 11l6 2.2M21 4l-3 16-6.2-5M21 4 9 13.2m0 0V19l2.8-4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>',
  native: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12"/>',
};
const shareIcon = k => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SHARE_ICONS[k]}</svg>`;
const SHARE_NETS = [['whatsapp', 'WhatsApp'], ['facebook', 'Facebook'], ['linkedin', 'LinkedIn'], ['x', 'X'], ['telegram', 'Telegram']];
const shareHTML = (url, title, compact = false) => {
  const enc = encodeURIComponent(url), txt = encodeURIComponent(title + ' — ' + url);
  const href = { whatsapp: `https://wa.me/?text=${txt}`, facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc}`, linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${enc}`, x: `https://twitter.com/intent/tweet?url=${enc}&text=${encodeURIComponent(title)}`, telegram: `https://t.me/share/url?url=${enc}&text=${encodeURIComponent(title)}` };
  const via = t3('Partager sur', 'Share on', 'شارك على', 'Şurada paylaş:');
  return `<div class="share${compact ? ' share-compact' : ''}" data-share-url="${esc(url)}">
          ${compact ? '' : T('span', t3('Partager', 'Share', 'شارك', 'Paylaş'), 'class="share-label"')}
          ${SHARE_NETS.map(([k, n]) => `<a class="sh-${k}" data-net="${k}" href="${esc(href[k])}" target="_blank" rel="noopener noreferrer" aria-label="${esc(via.fr + ' ' + n)}" data-fr-label="${esc(via.fr + ' ' + n)}" data-en-label="${esc(via.en + ' ' + n)}" data-ar-label="${esc(via.ar + ' ' + n)}" data-tr-label="${esc(n + ' ' + 'üzerinde paylaş')}">${shareIcon(k)}${compact ? '' : `<span>${n}</span>`}</a>`).join('')}
          <button type="button" class="sh-copy" data-net="copy" aria-label="Copier le lien" data-fr-label="Copier le lien" data-en-label="Copy link" data-ar-label="نسخ الرابط" data-tr-label="Bağlantıyı kopyala">${shareIcon('copy')}${compact ? '' : T('span', t3('Copier le lien', 'Copy link', 'نسخ الرابط', 'Bağlantıyı kopyala'))}</button>
          <button type="button" class="sh-native" data-net="native" hidden aria-label="Partager" data-fr-label="Partager" data-en-label="Share" data-ar-label="شارك" data-tr-label="Paylaş">${shareIcon('native')}${compact ? '' : T('span', t3('Plus…', 'More…', 'المزيد…', 'Diğer…'))}</button>
          ${T('span', t3('Lien copié ✓', 'Link copied ✓', 'تم نسخ الرابط ✓', 'Bağlantı kopyalandı ✓'), 'class="share-done" role="status" hidden')}
        </div>`;
};
const fbURL = () => (site.socials || []).find(s => /facebook/i.test(s.name || ''))?.url || '';

/** The marketing window: a small panel that slides in once per week (subscribe, follow, invite a friend). */
const promoHTML = (base = '') => `<aside class="promo" id="promo" hidden aria-labelledby="promo-title">
    <button type="button" class="promo-close" aria-label="Fermer" data-fr-label="Fermer" data-en-label="Close" data-ar-label="إغلاق" data-tr-label="Kapat">×</button>
    ${T('div', t3('Rejoignez POV Tech', 'Join POV Tech', 'انضمّ إلى POV Tech', 'POV Tech’e katılın'), 'class="kicker"')}
    ${T('p', t3('La tech de Tunis vers l’Afrique, chaque semaine. Gratuit.', 'Tech from Tunis to Africa, every week. Free.', 'التكنولوجيا من تونس نحو إفريقيا، كل أسبوع. مجانًا.', 'Tunus’tan Afrika’ya teknoloji, her hafta. Ücretsiz.'), 'class="promo-title" id="promo-title"')}
    <div class="promo-actions">
      <a class="btn btn-primary" data-promo="subscribe" href="${base}index.html#newsletter">${T('span', t3('Recevoir la newsletter', 'Get the newsletter', 'اشترك في النشرة', 'Bültene abone ol'))}</a>
      ${fbURL() ? `<a class="promo-link" data-promo="follow" href="${esc(fbURL())}" target="_blank" rel="noopener noreferrer">${socialIcon('facebook')}${T('span', t3('Suivre sur Facebook', 'Follow on Facebook', 'تابعنا على فيسبوك', 'Facebook’ta takip et'))}</a>` : ''}
      <a class="promo-link" data-promo="invite" data-net="invite" href="https://wa.me/?text=${encodeURIComponent('POV Tech — ' + SITE_URL + '/')}" target="_blank" rel="noopener noreferrer">${shareIcon('whatsapp')}${T('span', t3('Inviter un ami', 'Invite a friend', 'ادعُ صديقًا', 'Bir arkadaşını davet et'))}</a>
    </div>
  </aside>`;

/** "Your brand here": the sponsor slot at the end of each article, linked to the partners page. */
const adSlotHTML = base => `<aside class="ad-slot" aria-label="Espace partenaire" data-fr-label="Espace partenaire" data-en-label="Partner space" data-ar-label="فضاء الشركاء" data-tr-label="İş ortağı alanı">
          ${T('span', t3('Espace partenaire', 'Partner space', 'فضاء الشركاء', 'İş ortağı alanı'), 'class="ad-kicker"')}
          <div>${T('b', t3('Votre marque ici, devant les lecteurs tech de Tunis à l’Afrique.', 'Your brand here, in front of tech readers from Tunis to Africa.', 'علامتك التجارية هنا، أمام قرّاء التكنولوجيا من تونس إلى إفريقيا.', 'Markanız burada, Tunus’tan Afrika’ya teknoloji okurlarının önünde.'))}
          ${T('p', t3('Série sponsorisée, rubrique en partenariat, data story ou vidéo : 4 langues, une charte claire.', 'Sponsored series, partner section, data story or video: 4 languages, clear editorial rules.', 'سلسلة برعاية، قسم بالشراكة، قصة بيانات أو فيديو: 4 لغات وميثاق واضح.', 'Sponsorlu seri, ortak bölüm, veri hikâyesi ya da video: 4 dil, net kurallar.'))}</div>
          <a class="btn btn-dark" href="${base}partenaires.html">${T('span', t3('Devenir partenaire', 'Become a partner', 'كن شريكًا', 'İş ortağı olun'))}<span aria-hidden="true">→</span></a>
        </aside>`;

const IDENTITY = '';

const LANG_SWITCH = `<div class="lang" role="group" aria-label="Choisir la langue" data-fr-label="Choisir la langue" data-en-label="Choose language" data-ar-label="اختر اللغة" dir="ltr"><button type="button" class="active" data-set-lang="fr" lang="fr" aria-label="FR, Français" aria-pressed="true">FR</button><button type="button" data-set-lang="en" lang="en" aria-label="EN, English" aria-pressed="false">EN</button><button type="button" data-set-lang="ar" lang="ar" aria-label="العربية" aria-pressed="false">العربية</button></div>`;

/** One flash news item: region, title, short text, source link. */
function flashStory(d, it, tag = 'article', attrs = '', inDialog = false) {
  const region = FLASH_REGIONS[it.region] || FLASH_REGIONS.world;
  const v = VERTICALS[it.vertical];
  let host = '';
  try { host = new URL(it.source_url).hostname.replace(/^www\./, ''); } catch { host = ''; }
  return `<${tag} class="flash-item"${inDialog ? '' : ` id="${flashId(d, it)}"`}${attrs}>
          <div class="news-meta">${T('span', region, 'class="pill flash-region"')}${v && it.vertical !== 'other' ? T('span', v, `class="pill" data-v="${esc(it.vertical)}"`) : ''}${T('span', fmtDate(d.date))}</div>
          ${T(inDialog ? 'h2' : 'h3', tri(it, 'title'), inDialog ? 'class="fd-title"' : '')}
          ${T('p', tri(it, 'summary'), 'class="flash-text"')}
          ${it.source_url ? `<p class="flash-source">${T('span', t3('Source :', 'Source:', 'المصدر:', 'Kaynak:'))} <a href="${esc(it.source_url)}" target="_blank" rel="noopener">${esc(it.source_name || host)} ↗</a></p>` : ''}
        </${tag}>`;
}

function layout({ file, base = '', title, desc, body, image, noindex = false, script = '', head = '' }) {
  const url = `${SITE_URL}/${file === 'index.html' ? '' : file}`;
  const og = image ? (isExternal(image) && !image.startsWith('/') ? image : SITE_URL + (image.startsWith('/') ? image : '/' + image)) : `${SITE_URL}/assets/og-image.jpg`;
  return `<!doctype html>
<html lang="fr" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b132b">
  <meta name="description" content="${esc(desc.fr)}" data-fr="${esc(desc.fr)}" data-en="${esc(desc.en)}" data-ar="${esc(desc.ar)}" data-tr="${esc(desc.tr ?? desc.en)}">
  <title data-fr="${esc(title.fr)}" data-en="${esc(title.en)}" data-ar="${esc(title.ar)}" data-tr="${esc(title.tr ?? title.en)}">${esc(title.fr)}</title>
  <link rel="stylesheet" href="${base}assets/site.css">
  <link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${base}assets/apple-touch-icon.png">
  <link rel="canonical" href="${url}">${noindex ? '\n  <meta name="robots" content="noindex">' : ''}
  <meta property="og:type" content="${file.startsWith('articles/') ? 'article' : 'website'}">
  <meta property="og:site_name" content="POV Tech">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:title" content="${esc(title.fr)}">
  <meta property="og:description" content="${esc(desc.fr)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${esc(og)}">
  <meta name="twitter:card" content="summary_large_image">${head}
</head>
<body>
  <header class="topbar"><div class="wrap nav">
    <a class="brand" href="${base}index.html" aria-label="POV Tech, accueil" data-fr-label="POV Tech, accueil" data-en-label="POV Tech, home" data-ar-label="POV Tech، الصفحة الرئيسية"><img class="brand-logo" src="${base}assets/logo/pov-tech-logo-on-dark.svg" alt="" width="498" height="132"></a>
    <div class="nav-right">${navHTML(file, base, false)}${LANG_SWITCH}</div>
  </div></header>
  <main id="home">
${body}
  </main>
  ${footerHTML(base, false)}
  ${whatsappHTML()}
  ${promoHTML(base)}
  <script src="${base}assets/site.js" defer></script>${script}
</body>
</html>
`;
}

const pageHero = (eyebrow, h1, copy, marker) => `    <section class="page-hero"><div class="wrap">
      ${T('div', eyebrow, 'class="eyebrow"')}
      ${T('h1', h1)}
      <div class="hero-bottom">
        ${copy && copy.fr ? T('p', copy, 'class="hero-copy"') : ''}
        ${marker ? T('span', marker, 'class="page-marker"') : ''}
      </div>
    </div></section>`;

const FILTER_JS = `
  <script>
  {const chips=[...document.querySelectorAll('.chip')];const cards=[...document.querySelectorAll('[data-filter-key]')];
   chips.forEach(c=>c.addEventListener('click',()=>{const f=c.dataset.filter;
     chips.forEach(x=>{const on=x===c;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on))});
     cards.forEach(k=>{k.hidden=!(f==='all'||k.dataset.filterKey===f)});
     try{const u=new URL(location.href);if(f==='all')u.searchParams.delete('v');else u.searchParams.set('v',f);history.replaceState(null,'',u)}catch{}}));
   const want=new URLSearchParams(location.search).get('v');const pre=want&&chips.find(c=>c.dataset.filter===want);if(pre)pre.click()}
  </script>`;
const chipsHTML = (entries, label) => `<div class="chips" role="group" aria-label="${esc(label.fr)}" data-fr-label="${esc(label.fr)}" data-en-label="${esc(label.en)}" data-ar-label="${esc(label.ar)}">`
  + T('button', t3('Tout', 'All', 'الكل'), 'type="button" class="chip active" data-filter="all" aria-pressed="true"')
  + entries.map(([k, t]) => T('button', t, `type="button" class="chip" data-filter="${esc(k)}" data-v="${esc(k)}" aria-pressed="false"`)).join('') + '</div>';
const ctaHTML = (h, p, btn, href) => `<div class="page-cta"><div>${T('h2', h)}${T('p', p)}</div><a class="btn btn-primary" href="${href}">${T('span', btn)}<span aria-hidden="true">↗</span></a></div>`;

// ================================================================ build
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(SRC, OUT, { recursive: true });
fs.cpSync('admin', path.join(OUT, 'admin'), { recursive: true });
// country flags (flag-icons, MIT licence), for the African countries the site knows
{
  const FLAGS = 'node_modules/flag-icons/flags/4x3';
  fs.mkdirSync(path.join(OUT, 'assets/flags'), { recursive: true });
  for (const iso of Object.keys(COUNTRIES)) {
    const f = path.join(FLAGS, iso.toLowerCase() + '.svg');
    if (fs.existsSync(f)) fs.copyFileSync(f, path.join(OUT, 'assets/flags', iso.toLowerCase() + '.svg'));
  }
}
// the interactive Africa map of the home page, reused on the country page (pays.html)
const MAP_SVG = (() => { const h = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8'), i = h.indexOf('<svg class="map-svg"'); return i < 0 ? '' : h.slice(i, h.indexOf('</svg>', i) + 6); })();
const flagImg = (iso, cls = 'flag') => `<img class="${cls}" src="assets/flags/${iso.toLowerCase()}.svg" width="20" height="15" alt="" loading="lazy" decoding="async">`;

// 1. static pages: inject menu, footer, WhatsApp button
for (const f of fs.readdirSync(OUT).filter(f => f.endsWith('.html'))) {
  const onIndex = f === 'index.html';
  let s = fs.readFileSync(path.join(OUT, f), 'utf8');
  s = s.replace('<!--NAV-->', navHTML(onIndex ? '' : f, '', onIndex))
       .replace('<!--FOOTER-->', footerHTML('', onIndex))
       .replace('<!--WHATSAPP-->', whatsappHTML() + (f === 'merci.html' ? '' : '\n  ' + promoHTML('')))
       .replace('<!--IDENTITY-->', IDENTITY)
       .split(OLD_URL).join(SITE_URL);
  fs.writeFileSync(path.join(OUT, f), s);
}
fs.writeFileSync(path.join(OUT, 'robots.txt'), fs.readFileSync(path.join(OUT, 'robots.txt'), 'utf8').split(OLD_URL).join(SITE_URL));
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

// 1b. remote media: copy pictures (and temporary AI-video links) hosted elsewhere into the site,
// so a deleted or expired link on another server never leaves a hole on POV Tech.
// If a download fails, pictures keep their original link (with a fallback image), and an episode whose
// temporary video can no longer be fetched is left out of the site, with a warning in the build log.
const TEMP_VIDEO_HOSTS = /(^|\.)klingai\.com$/i;
const REMOTE_DIR = 'assets/uploads/remote';
const remoteCache = new Map();
async function localize(url, kind = 'image') {
  if (!url || !/^https?:\/\//i.test(url)) return url;
  if (remoteCache.has(url)) return remoteCache.get(url);
  let out = url;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0 (POV Tech site build)' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const type = res.headers.get('content-type') || '';
    if (kind === 'image' && !type.startsWith('image/')) throw new Error('not an image: ' + type);
    const ext = kind === 'video' ? 'mp4' : (type.match(/image\/(jpeg|png|webp|gif|avif)/)?.[1] || 'jpg').replace('jpeg', 'jpg');
    const name = (await import('node:crypto')).createHash('sha1').update(url).digest('hex').slice(0, 16) + '.' + ext;
    fs.mkdirSync(path.join(OUT, REMOTE_DIR), { recursive: true });
    fs.writeFileSync(path.join(OUT, REMOTE_DIR, name), Buffer.from(await res.arrayBuffer()));
    out = '/' + REMOTE_DIR + '/' + name;
  } catch (err) {
    console.warn(`Remote ${kind} not copied (${err.message}): ${url.slice(0, 90)}`);
  }
  remoteCache.set(url, out);
  return out;
}
const isTempVideo = u => { try { return TEMP_VIDEO_HOSTS.test(new URL(u).hostname); } catch { return false; } };
for (const a of articles) {
  a.image = await localize(a.image);
  for (const l of ['', 'en', 'ar', 'tr']) {
    const o = l ? a[l] : a;
    if (o?.body) for (const m of [...String(o.body).matchAll(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)/g)]) o.body = o.body.split(m[1]).join(await localize(m[1]));
  }
}
for (const e of [...episodes]) {
  e.thumbnail = await localize(e.thumbnail);
  if (e.video && isTempVideo(e.video)) {
    e.video = await localize(e.video, 'video');
    if (isTempVideo(e.video)) { console.warn(`Episode hidden (temporary video link expired, upload the MP4 in the panel): ${e.slug}`); episodes.splice(episodes.indexOf(e), 1); }
  }
}
/** Pictures still hosted elsewhere: show the vertical's illustration if the link breaks. */
const fallback = (src, vertical, base = '') => /^https?:/i.test(src) ? ` onerror="this.onerror=null;this.src='${base}assets/media-${VERTICAL_ART[vertical] || 'articles'}.svg'"` : '';

// 2. articles
const published = articles.filter(a => a.status === 'published');
const pillarFile = v => `rubrique-${v}.html`;
const pillars = Object.keys(VERTICALS).filter(v => published.some(a => (a.vertical || 'other') === v));
const upcoming = articles.filter(a => a.status === 'upcoming').reverse();
const readMin = a => Math.max(1, Math.round(String(a.body || '').replace(/```(chart|stats)[\s\S]*?```/g, '').split(/\s+/).filter(Boolean).length / 200));

function articleCard(a, base = '') {
  const v = VERTICALS[a.vertical] || VERTICALS.other;
  const live = a.status === 'published';
  const href = `${base}articles/${a.slug}.html`;
  const img = a.image ? `<img src="${esc(imgSrc(a.image, base))}" width="800" height="500" ${altAttrs(a)} loading="lazy" decoding="async"${fallback(a.image, a.vertical, base)}>`
    : `<img src="${base}assets/media-${VERTICAL_ART[a.vertical] || 'articles'}.svg" width="800" height="500" alt="" loading="lazy" decoding="async">`;
  const hasAudio = live && Object.values(a.audio || {}).some(f => f && fs.existsSync(path.join(OUT, String(f).replace(/^\//, ''))));
  const badge = (live ? '' : T('span', t3('Bientôt', 'Coming soon', 'قريبًا'), 'class="soon"'))
    + (hasAudio ? `<span class="audio-badge"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>${T('span', t3('Audio', 'Audio', 'صوت', 'Sesli'))}</span>` : '');
  const title = tri(a, 'title');
  return `<article class="news-card${live ? ' is-live' : ''}" data-filter-key="${esc(a.vertical || 'other')}">
          <div class="news-media">${img}${badge}</div>
          <div class="news-copy">
            <div class="news-meta">${T('span', v, `class="pill" data-v="${esc(a.vertical || 'other')}"`)}${T('span', kindT(a.kind))}${live ? T('span', fmtDate(a.date)) : ''}${live ? `<span class="read-time" dir="ltr">${readMin(a)} min</span>` : ''}</div>
            ${live ? `<h2><a href="${href}">${T('span', title)}</a></h2>` : T('h2', title)}
            ${T('p', tri(a, 'summary'))}
          </div>
        </article>`;
}

/** Newsletter sign-up, in this order of preference (Réglages → Contact et réseaux sociaux):
 *  1. newsletter_form_action (Brevo form address): readers subscribe on the page, Brevo sends the confirmation e-mail;
 *     a Brevo "v2/serve" address (iframe embed code) is shown as Brevo's own form in a frame;
 *  2. newsletter_url (another service): the button opens it;
 *  3. nothing set: the form opens a ready-to-send e-mail to POV Tech. */
const newsletterHTML = (base = '') => `<section class="section newsletter" id="newsletter"><div class="wrap"><div class="nl-box">
      <div>${T('div', t3('Newsletter', 'Newsletter', 'النشرة البريدية', 'Bülten'), 'class="kicker"')}
        ${T('h2', t3('La semaine tech en Afrique, dans votre boîte mail.', 'This week in African tech, in your inbox.', 'أسبوع التكنولوجيا في إفريقيا، في بريدك الإلكتروني.', 'Afrika’da teknoloji haftası, e-posta kutunuzda.'))}
        ${T('p', t3('Chaque semaine : les levées de fonds, les lancements et les idées qui comptent, de Tunis au reste du continent. Gratuit, sans spam.', 'Every week: the funding rounds, launches and ideas that matter, from Tunis to the rest of the continent. Free, no spam.', 'كل أسبوع: جولات التمويل والإطلاقات والأفكار المهمة، من تونس إلى بقية القارة. مجانًا ودون رسائل مزعجة.', 'Her hafta: Tunus’tan kıtanın geri kalanına önemli yatırım turları, lansmanlar ve fikirler. Ücretsiz, spam yok.'))}
        <div class="nl-follow">${T('span', t3('Ou suivez-nous :', 'Or follow us:', 'أو تابعنا:', 'Ya da bizi takip edin:'))}
          ${fbURL() ? `<a href="${esc(fbURL())}" target="_blank" rel="noopener noreferrer">${socialIcon('facebook')}<span>Facebook</span></a>` : ''}
          ${site.whatsapp_channel_url ? `<a href="${esc(site.whatsapp_channel_url)}" target="_blank" rel="noopener noreferrer">${shareIcon('whatsapp')}${T('span', t3('Chaîne WhatsApp', 'WhatsApp channel', 'قناة واتساب', 'WhatsApp kanalı'))}</a>` : ''}
          <a data-net="invite" href="https://wa.me/?text=${encodeURIComponent('POV Tech — ' + SITE_URL + '/')}" target="_blank" rel="noopener noreferrer">${shareIcon('whatsapp')}${T('span', t3('Inviter un ami', 'Invite a friend', 'ادعُ صديقًا', 'Arkadaşını davet et'))}</a></div></div>
      ${site.newsletter_form_action && /\/v2\/serve\//.test(site.newsletter_form_action)
        ? `<div class="nl-form nl-embed"><iframe src="${esc(site.newsletter_form_action)}" title="${esc('Newsletter POV Tech')}" loading="lazy" scrolling="auto" style="display:block;width:100%;max-width:540px;height:305px;border:0;border-radius:14px;background:#fff"></iframe></div>`
        : site.newsletter_form_action
        ? `<form class="nl-form" data-brevo action="${esc(site.newsletter_form_action)}" method="post" novalidate>
        <label class="nl-label" for="nl-email-${base ? 'a' : 'h'}">${T('span', t3('Votre e-mail', 'Your email', 'بريدك الإلكتروني', 'E-posta adresiniz'))}</label>
        <div class="nl-row"><input id="nl-email-${base ? 'a' : 'h'}" name="EMAIL" type="email" autocomplete="email" required placeholder="nom@exemple.com" data-fr-ph="nom@exemple.com" data-en-ph="name@example.com" data-ar-ph="name@example.com" data-tr-ph="ad@ornek.com" dir="ltr"><button class="btn btn-primary" type="submit">${T('span', t3('Je m’abonne', 'Subscribe', 'اشترك', 'Abone ol'))}</button></div>
        <input type="text" name="email_address_check" value="" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
        <input type="hidden" name="locale" value="fr"><input type="hidden" name="html_type" value="simple">
        ${T('p', t3('Gratuit. Un e-mail de confirmation vous est envoyé ; désinscription en un clic.', 'Free. We send you a confirmation email; unsubscribe in one click.', 'مجانًا. تصلك رسالة تأكيد عبر البريد، ويمكنك إلغاء الاشتراك بنقرة واحدة.', 'Ücretsiz. Size bir onay e-postası gönderilir; tek tıkla abonelikten çıkabilirsiniz.'), 'class="form-note" data-nl-note')}
        ${T('p', t3('Merci ! Ouvrez l’e-mail de confirmation que nous venons de vous envoyer.', 'Thank you! Open the confirmation email we have just sent you.', 'شكرًا! افتح رسالة التأكيد التي أرسلناها إليك للتو.', 'Teşekkürler! Size az önce gönderdiğimiz onay e-postasını açın.'), 'class="form-note nl-ok" data-nl-ok hidden role="status"')}
        ${T('p', t3('L’inscription n’a pas abouti. Vérifiez l’adresse ou réessayez plus tard.', 'Sign-up did not go through. Check the address or try again later.', 'لم يكتمل الاشتراك. تحقّق من العنوان أو أعد المحاولة لاحقًا.', 'Kayıt tamamlanamadı. Adresi kontrol edin veya daha sonra tekrar deneyin.'), 'class="form-note nl-err" data-nl-err hidden role="alert"')}
      </form>`
        : site.newsletter_url
        ? `<div class="nl-form"><a class="btn btn-primary" href="${esc(site.newsletter_url)}" target="_blank" rel="noopener noreferrer">${T('span', t3('Je m’abonne', 'Subscribe', 'اشترك', 'Abone ol'))}<span aria-hidden="true">↗</span></a></div>`
        : `<form class="nl-form" data-newsletter="${esc(site.email)}">
        <label class="nl-label" for="nl-email-${base ? 'a' : 'h'}">${T('span', t3('Votre e-mail', 'Your email', 'بريدك الإلكتروني', 'E-posta adresiniz'))}</label>
        <div class="nl-row"><input id="nl-email-${base ? 'a' : 'h'}" name="email" type="email" autocomplete="email" required placeholder="nom@exemple.com" data-fr-ph="nom@exemple.com" data-en-ph="name@example.com" data-ar-ph="name@example.com" data-tr-ph="ad@ornek.com" dir="ltr"><button class="btn btn-primary" type="submit">${T('span', t3('Je m’abonne', 'Subscribe', 'اشترك', 'Abone ol'))}</button></div>
        ${T('p', t3('Votre demande s’ouvre dans votre messagerie, prête à envoyer.', 'Your request opens in your email app, ready to send.', 'يُفتح طلبك في تطبيق البريد، جاهزًا للإرسال.', 'Talebiniz e-posta uygulamanızda gönderilmeye hazır açılır.'), 'class="form-note"')}
      </form>`}
    </div></div></section>`;
const ld = obj => `\n  <script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const absUrl = p => (!p ? '' : /^https?:/i.test(p) ? p : SITE_URL + '/' + String(p).replace(/^\//, ''));

for (const [idx, a] of published.entries()) {
  const base = '../';
  const v = VERTICALS[a.vertical] || VERTICALS.other;
  const title = tri(a, 'title');
  const bodies = { fr: md(a.body, 'fr'), en: md(a.en?.body || a.body, 'en'), ar: md(a.ar?.body || a.body, 'ar'), tr: md(a.tr?.body || a.en?.body || a.body, 'tr') };
  const url = `${SITE_URL}/articles/${a.slug}.html`;
  const enc = encodeURIComponent(url);
  const cover = a.image ? `<figure><img src="${esc(imgSrc(a.image, base))}" ${altAttrs(a)}${/\/covers\//.test(a.image) ? ' width="1600" height="1000"' : ''} sizes="(max-width:804px) calc(100vw - 44px), 760px" fetchpriority="high"${fallback(a.image, a.vertical, base)}>${a.image_alt ? T('figcaption', altOf(a)) : ''}</figure>` : '';
  const vid = a.video ? `<div class="article-player">${player(a.video, a.video_format, '', 'Lire la vidéo', base)}</div>` : '';
  // what to read next: the next older story (or the newest one), then up to 3 more, same vertical first
  const next = published[idx + 1] || (published[0] !== a ? published[0] : null);
  const others = published.filter(o => o !== a && o !== next);
  const related = others.filter(o => o.vertical === a.vertical).concat(others.filter(o => o.vertical !== a.vertical)).slice(0, 3);
  const nextHTML = next ? `<a class="next-card" href="${next.slug}.html">
          ${next.image ? `<img src="${esc(imgSrc(next.image, base))}" alt="" loading="lazy" decoding="async"${fallback(next.image, next.vertical, base)}>` : `<img src="${base}assets/media-${VERTICAL_ART[next.vertical] || 'articles'}.svg" alt="" loading="lazy">`}
          <span class="nc-copy">${T('span', t3('À lire ensuite', 'Read next', 'اقرأ أيضًا', 'Sıradaki yazı'), 'class="nc-kicker"')}${T('b', tri(next, 'title'))}<span class="nc-meta">${T('span', VERTICALS[next.vertical] || VERTICALS.other)} · <span dir="ltr">${readMin(next)} min</span></span></span>
        </a>` : '';
  const relatedHTML = related.length ? `${T('h2', t3('À lire aussi', 'You may also like', 'قد يهمّك أيضًا', 'Bunlar da ilginizi çekebilir'), 'class="section-title"')}
        <div class="news-grid">${related.map(o => articleCard(o, base)).join('')}</div>` : '';
  const head = ld({ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: title.fr, description: tri(a, 'summary').fr,
    image: a.image ? [absUrl(a.image)] : undefined, datePublished: String(a.date).slice(0, 10), dateModified: String(a.updated || a.date).slice(0, 10),
    inLanguage: ['fr', 'en', 'ar', 'tr'], author: (a.author || 'Rédaction POV Tech').startsWith('Rédaction') ? { '@type': 'Organization', name: a.author || 'Rédaction POV Tech', url: SITE_URL } : { '@type': 'Person', name: a.author },
    publisher: { '@type': 'Organization', name: 'POV Tech', logo: { '@type': 'ImageObject', url: SITE_URL + '/assets/logo/pov-icon-512.png' } },
    mainEntityOfPage: url, articleSection: (VERTICALS[a.vertical] || VERTICALS.other).fr });
  // listen: one narrated file per language (audio.fr / en / ar / tr); shown only for files that exist
  const audioFiles = Object.fromEntries(Object.entries(a.audio || {}).filter(([l, f]) => f && ['fr', 'en', 'ar', 'tr'].includes(l)
    && (/^https?:/i.test(f) || fs.existsSync(path.join(OUT, String(f).replace(/^\//, ''))))));
  const listenHTML = Object.keys(audioFiles).length ? `<div class="listen" ${Object.entries(audioFiles).map(([l, f]) => `data-src-${l}="${esc(imgSrc(f, base))}"`).join(' ')}>
          <button type="button" class="listen-btn" aria-label="Écouter" data-fr-label="Écouter" data-en-label="Listen" data-ar-label="استمع" data-tr-label="Dinle"><svg class="i-play" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg><svg class="i-pause" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg></button>
          <div class="listen-body">${T('b', a.audio_kind === 'resume' ? t3('Écouter le résumé', 'Listen to the summary', 'استمع إلى الملخّص', 'Özeti dinleyin') : t3('Écouter l’introduction', 'Listen to the intro', 'استمع إلى المقدّمة', 'Girişi dinleyin'))}${(() => {
              // readers whose language has no recording hear the French one: say so
              const fb = audioFiles.fr ? 'fr' : Object.keys(audioFiles)[0];
              const name = { fr: ['en français', 'in French', 'بالفرنسية', 'Fransızca'], en: ['en anglais', 'in English', 'بالإنجليزية', 'İngilizce'], ar: ['en arabe', 'in Arabic', 'بالعربية', 'Arapça'], tr: ['en turc', 'in Turkish', 'بالتركية', 'Türkçe'] }[fb];
              const note = ['fr', 'en', 'ar', 'tr'].map((l, i) => (audioFiles[l] || l === fb) ? '' : `(${name[i]})`);
              return note.some(Boolean) ? ' ' + T('span', { fr: note[0], en: note[1], ar: note[2], tr: note[3] }, 'class="listen-lang"') : '';
            })()}
            <div class="listen-bar"><span></span></div>
            <div class="listen-meta"><span class="listen-time" dir="ltr" data-dur="${esc(JSON.stringify(a.audio_duration || {}))}">${a.audio_duration?.fr ? `0:${String(a.audio_duration.fr).padStart(2, '0')}` : '0:00'}</span>${T('span', t3('Voix générée par IA · ElevenLabs', 'AI-generated voice · ElevenLabs', 'صوت مولّد بالذكاء الاصطناعي · ElevenLabs', 'Yapay zekâ sesi · ElevenLabs'))}</div></div>
          <audio preload="none"></audio>
        </div>` : '';
  const body = `    <div class="read-progress" aria-hidden="true"><span></span></div>
    <article class="article">
      <header class="article-hero"><div class="wrap article-wrap">
        <div class="news-meta">${pillars.includes(a.vertical || 'other') ? T('a', v, `class="pill" data-v="${esc(a.vertical || 'other')}" href="${base}${pillarFile(a.vertical || 'other')}"`) : T('span', v, `class="pill" data-v="${esc(a.vertical || 'other')}"`)}${T('span', kindT(a.kind))}<span dir="ltr">${readMin(a)} min</span></div>
        ${T('h1', title)}
        ${T('p', tri(a, 'summary'), 'class="article-standfirst"')}
        <div class="byline"><span class="about-avatar small" aria-hidden="true">${esc((a.author || 'POV').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase())}</span><span>${(a.author || '') === 'Rédaction POV Tech' ? T('span', t3('Rédaction POV Tech', 'POV Tech newsroom', 'هيئة تحرير POV Tech', 'POV Tech yazı ekibi')) : esc(a.author || 'POV Tech')} · ${T('time', fmtDate(a.date), `datetime="${esc(String(a.date).slice(0, 10))}"`)}</span></div>
        ${listenHTML}
        ${shareHTML(url, title.fr, true)}
      </div></header>
      <div class="wrap article-wrap article-body">
        ${cover}${vid}
        ${blocks(bodies, 'prose')}
        ${shareHTML(url, title.fr)}
        ${adSlotHTML(base)}
        <p class="back">${sectionOf(a) === 'enquete'
          ? T('a', t3('← Toutes les enquêtes tech', '← All tech investigations', 'كل التحقيقات التكنولوجية →', '← Tüm teknoloji araştırmaları'), `href="${sectionHref('enquete', base)}"`)
          : T('a', t3('← Toutes les actualités tech', '← All tech news', 'كل الأخبار التكنولوجية →', '← Tüm teknoloji haberleri'), `href="${sectionHref('actualite', base)}"`)}</p>
      </div>
    </article>
    <section class="read-next"><div class="wrap">
        ${nextHTML}
        ${relatedHTML}
    </div></section>
${newsletterHTML(base)}`;
  write(`articles/${a.slug}.html`, layout({ file: `articles/${a.slug}.html`, base, title: { fr: title.fr + ' | POV Tech', en: title.en + ' | POV Tech', ar: title.ar + ' | POV Tech', tr: title.tr + ' | POV Tech' }, desc: tri(a, 'summary'), body, image: a.image, head }));
}

const shownArticles = published.concat(upcoming);
// home: latest articles
{
  const latest = published.slice(0, 3);
  const latestHTML = latest.length ? `<section class="section news-section" id="derniers" style="padding-top:0"><div class="wrap"><div class="section-head"><div>${T('div', t3('À la une', 'Latest', 'الأحدث'), 'class="kicker"')}${T('h2', t3('Les dernières histoires.', 'The latest stories.', 'آخر القصص.'))}</div>${T('a', t3('Toutes les actualités →', 'All news →', 'كل الأخبار ←'), 'class="btn btn-primary" style="margin-top:14px" href="actualites.html"')}</div>
      <div class="news-grid">
        ${latest.map(a => articleCard(a)).join('\n        ')}
      </div></div></section>` : '';
  // top slider: the 5 latest published articles that have a cover image
  const slides = published.filter(a => a.image).slice(0, 5);
  const ARROW = d => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const sliderHTML = slides.length ? `<section class="top-slider" aria-roledescription="carrousel" aria-label="À la une" data-fr-label="À la une" data-en-label="Top stories" data-ar-label="أبرز المقالات">
      <div class="wrap"><div class="ts-viewport">
        ${slides.map((a, i) => {
          const v = VERTICALS[a.vertical] || VERTICALS.other;
          return `<div class="ts-slide${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="diapositive" aria-label="${i + 1} / ${slides.length}"${i ? ' aria-hidden="true"' : ''}>
          <a class="ts-link" href="articles/${a.slug}.html"${i ? ' tabindex="-1"' : ''}>
            <img src="${esc(imgSrc(a.image, ''))}" ${altAttrs(a)} width="1280" height="720" sizes="(max-width:900px) calc(100vw - 44px), 650px"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${fallback(a.image, a.vertical)}>
            <span class="ts-copy">
              <span class="news-meta">${T('span', v, `class="pill" data-v="${esc(a.vertical || 'other')}"`)}${T('span', kindT(a.kind))}${T('span', fmtDate(a.date))}</span>
              ${T('span', tri(a, 'title'), 'class="ts-title"')}
              ${T('span', tri(a, 'summary'), 'class="ts-summary"')}
              <span class="ts-cta">${T('span', t3('Lire l’article', 'Read the story', 'اقرأ المقال', 'Haberi oku'))}<span aria-hidden="true">→</span></span>
            </span>
          </a>
        </div>`;
        }).join('\n        ')}
        ${slides.length > 1 ? `<button type="button" class="ts-arrow ts-prev" aria-label="Article précédent" data-fr-label="Article précédent" data-en-label="Previous story" data-ar-label="المقال السابق">${ARROW('m15 18-6-6 6-6')}</button>
        <button type="button" class="ts-arrow ts-next" aria-label="Article suivant" data-fr-label="Article suivant" data-en-label="Next story" data-ar-label="المقال التالي">${ARROW('m9 18 6-6-6-6')}</button>` : ''}
      </div>
      ${slides.length > 1 ? `<div class="ts-dots">${slides.map((a, i) => `<button type="button" class="ts-dot${i === 0 ? ' is-active' : ''}" aria-label="${i + 1} / ${slides.length}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('')}</div>` : ''}
    </div></section>` : '';
  // headline ticker, scrolling (the list is doubled for a seamless loop).
  // With daily flash news: each headline opens its short story in a dialog (flash.html#id without JavaScript).
  // Without any: the latest article titles, as before.
  const fDay = flashDays[0];
  const fItems = fDay ? fDay.items.slice(0, 12) : [];
  const tick = fItems.length ? [] : published.slice(0, 8);
  const tickItems = hidden => fItems.length
    ? fItems.map(it => `<a href="flash.html#${flashId(fDay, it)}" data-flash="${flashId(fDay, it)}"${hidden ? ' tabindex="-1"' : ''}>${T('span', tri(it, 'title'))}</a>`).join('')
    : tick.map(a => `<a href="articles/${a.slug}.html"${hidden ? ' tabindex="-1"' : ''}>${T('span', tri(a, 'title'))}</a>`).join('');
  const flashDialog = fItems.length ? `<dialog class="flash-dialog" id="flash-dialog">
      <div class="fd-inner">
        <button type="button" class="fd-close" data-flash-close aria-label="Fermer" data-fr-label="Fermer" data-en-label="Close" data-ar-label="إغلاق" data-tr-label="Kapat">×</button>
        ${fItems.map(it => flashStory(fDay, it, 'div', ` hidden data-flash-item="${flashId(fDay, it)}"`, true)).join('\n        ')}
        ${T('a', t3('Toutes les infos du jour →', 'All of today’s news →', 'كل أخبار اليوم ←', 'Günün tüm haberleri →'), 'class="fd-all" href="flash.html"')}
      </div>
    </dialog>` : '';
  const tickerHTML = (fItems.length || tick.length) ? `<section class="ticker${fItems.length ? ' is-flash' : ''}" aria-label="Dernières infos" data-fr-label="Dernières infos" data-en-label="Latest headlines" data-ar-label="آخر الأخبار" data-tr-label="Son haberler"><div class="wrap">
      ${fItems.length ? T('a', t3('Tech du jour', 'Tech today', 'أخبار التكنولوجيا', 'Bugün teknoloji'), 'class="ticker-label" href="flash.html"') : T('span', t3('Dernières infos', 'Latest', 'آخر الأخبار', 'Son haberler'), 'class="ticker-label"')}
      <div class="ticker-track"><div class="ticker-run"><div class="ticker-set">${tickItems(false)}</div><div class="ticker-set" aria-hidden="true">${tickItems(true)}</div></div></div>
    </div></section>${flashDialog}` : '';
  // دقيقة Tech: vertical videos, silent preview on hover / when on screen
  const reels = episodes.filter(e => e.video).slice(0, 8);
  const reelsHTML = reels.length ? `<section class="section reels-section" id="videos"><div class="wrap">
      <div class="section-head"><div>${T('div', t3('دقيقة Tech · Vidéos', 'دقيقة Tech · Videos', 'دقيقة Tech · فيديو', 'دقيقة Tech · Videolar'), 'class="kicker"')}${T('h2', t3('Une minute pour comprendre.', 'One minute to get it.', 'دقيقة واحدة لتفهم.', 'Anlamak için bir dakika.'))}</div>
      ${T('a', t3('Toutes les vidéos →', 'All videos →', 'كل الفيديوهات ←', 'Tüm videolar →'), 'class="btn btn-primary" href="episodes.html"')}</div>
      <div class="reels">${reels.map(e => {
        const v = parseVideo(e.video);
        const poster = e.thumbnail ? imgSrc(e.thumbnail, '') : (v?.thumb || '');
        const media = v?.kind === 'file'
          ? `<video muted loop playsinline preload="none"${poster ? ` poster="${esc(poster)}"` : ''} data-src="${esc(imgSrc(v.src, ''))}"></video>`
          : (poster ? `<img src="${esc(poster)}" alt="" loading="lazy" decoding="async">` : '');
        return `<a class="reel" href="episodes.html#ep-${esc(e.slug)}">${media}${PLAY}<span class="reel-copy">${e.duration ? `<span class="reel-dur" dir="ltr">${esc(e.duration)}</span>` : ''}${T('b', tri(e, 'title'))}</span></a>`;
      }).join('')}</div>
    </div></section>` : '';
  // article count on each vertical card
  const countFor = k => { const n = published.filter(a => (a.vertical || 'other') === k).length;
    return n ? T('span', t3(`${n} article${n > 1 ? 's' : ''} →`, `${n} article${n > 1 ? 's' : ''} →`, (n === 2 ? 'مقالان ←' : `${n} ${n > 2 && n < 11 ? 'مقالات' : 'مقال'} ←`), `${n} makale →`), 'class="pillar-count"')
      : T('span', t3('Bientôt', 'Coming soon', 'قريبًا', 'Yakında'), 'class="pillar-count is-soon"'); };
  const homeLD = ld({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': SITE_URL + '/#org', name: 'POV Tech', url: SITE_URL + '/', logo: SITE_URL + '/assets/logo/pov-icon-512.png', email: site.email,
      sameAs: (site.socials || []).map(x => x.url).filter(Boolean), parentOrganization: { '@type': 'Organization', name: 'Chillout Prod' } },
    { '@type': 'WebSite', name: 'POV Tech', url: SITE_URL + '/', inLanguage: ['fr', 'en', 'ar', 'tr'], publisher: { '@id': SITE_URL + '/#org' } }] });
  const ip = path.join(OUT, 'index.html');
  fs.writeFileSync(ip, fs.readFileSync(ip, 'utf8').replace('<!--LATEST-->', latestHTML).replace('<!--SLIDER-->', sliderHTML)
    .replace('<!--TICKER-->', tickerHTML).replace('<!--REELS-->', reelsHTML).replace('<!--NEWSLETTER-->', newsletterHTML(''))
    .replace(/<!--COUNT:(\w+)-->/g, (m, k) => countFor(k)).replace(/href="actualites\.html\?v=(\w+)"/g, (m, k) => pillars.includes(k) ? `href="${pillarFile(k)}"` : m).replace('<div class="africa-shape">', `${T('a', t3('Explorer par pays →', 'Explore by country →', 'تصفّح حسب البلد ←', 'Ülkeye göre keşfet →'), 'class="map-link" href="pays.html#carte"')}<div class="africa-shape">`).replace('</head>', homeLD + '\n</head>'));
}
// Topic pages: one page per pillar (rubrique-<vertical>.html) and per African country with at least
// COUNTRY_MIN stories (pays-<iso>.html), plus a country index (pays.html). Real pages with their own title,
// description and address, so search engines and link previews can find them (the ?v= filter stays for the news page).
const VERTICAL_DESC = {
  ai: t3('Intelligence artificielle, données et recherche : ce que les startups, les États et les chercheurs construisent en Tunisie, en Afrique et ailleurs.', 'Artificial intelligence, data and research: what startups, governments and researchers are building in Tunisia, Africa and beyond.', 'الذكاء الاصطناعي والبيانات والبحث: ما تبنيه الشركات الناشئة والحكومات والباحثون في تونس وإفريقيا وخارجها.', 'Yapay zekâ, veri ve araştırma: Tunus’ta, Afrika’da ve ötesinde girişimlerin, devletlerin ve araştırmacıların geliştirdikleri.'),
  fintech: t3('Paiement mobile, banques, financement des startups : l’argent et la technologie, chiffres à l’appui.', 'Mobile payments, banks and startup funding: money and technology, backed by figures.', 'الدفع عبر الهاتف والبنوك وتمويل الشركات الناشئة: المال والتكنولوجيا بالأرقام.', 'Mobil ödeme, bankalar ve girişim finansmanı: rakamlarla para ve teknoloji.'),
  green: t3('Énergies nouvelles, eau, agriculture, climat et économie circulaire : la transition en données.', 'New energy, water, agriculture, climate and the circular economy: the transition in data.', 'الطاقات الجديدة والماء والفلاحة والمناخ والاقتصاد الدائري: التحوّل بالبيانات.', 'Yeni enerji, su, tarım, iklim ve döngüsel ekonomi: verilerle dönüşüm.'),
  mobility: t3('Transports, villes et déplacements : comment on se déplace et ce qui change.', 'Transport, cities and getting around: how people move and what is changing.', 'النقل والمدن والتنقّل: كيف نتنقّل وما الذي يتغيّر.', 'Ulaşım, şehirler ve hareketlilik: insanlar nasıl yer değiştiriyor ve neler değişiyor.'),
  auto: t3('Voitures électriques, marché automobile et nouvelles technologies embarquées.', 'Electric cars, the car market and new in-vehicle technology.', 'السيارات الكهربائية وسوق السيارات والتقنيات الحديثة المدمجة.', 'Elektrikli otomobiller, otomobil pazarı ve yeni araç içi teknolojiler.'),
  telecom: t3('Fibre, 4G et 5G, opérateurs et régulateurs : la connectivité, région par région.', 'Fibre, 4G and 5G, operators and regulators: connectivity, region by region.', 'الألياف البصرية والجيلان الرابع والخامس والمشغّلون والهيئات التعديلية: الربط، جهة بجهة.', 'Fiber, 4G ve 5G, operatörler ve düzenleyiciler: bölge bölge bağlantı.'),
  devices: t3('Smartphones, écrans, ordinateurs : le marché, les prix, les lancements et l’assemblage local.', 'Smartphones, screens and computers: the market, prices, launches and local assembly.', 'الهواتف الذكية والشاشات والحواسيب: السوق والأسعار والإطلاقات والتجميع المحلي.', 'Akıllı telefonlar, ekranlar ve bilgisayarlar: pazar, fiyatlar, lansmanlar ve yerel montaj.'),
  corridor: t3('Commerce, investissements, startups et programmes entre la Türkiye et l’Afrique.', 'Trade, investment, startups and programmes between Türkiye and Africa.', 'التجارة والاستثمار والشركات الناشئة والبرامج بين تركيا وإفريقيا.', 'Türkiye ile Afrika arasında ticaret, yatırım, girişimler ve programlar.'),
  other: t3('Revues de la semaine et sujets tech qui ne rentrent dans aucune case.', 'Weekly reviews and tech stories that fit no single box.', 'مراجعات الأسبوع ومواضيع تقنية لا تندرج في خانة واحدة.', 'Haftalık değerlendirmeler ve tek bir kutuya sığmayan teknoloji konuları.'),
};
const countN = n => t3(`${n} article${n > 1 ? 's' : ''}`, `${n} article${n > 1 ? 's' : ''}`, n === 1 ? 'مقال واحد' : n === 2 ? 'مقالان' : `${n} ${n < 11 ? 'مقالات' : 'مقالًا'}`, `${n} makale`);
const countryName = iso => { const [fr, en, ar, tr] = COUNTRIES[iso]; return { fr, en, ar, tr }; };
const byCountry = Object.fromEntries(Object.entries(coverage(published)).filter(([, l]) => l.length >= COUNTRY_MIN).sort((a, b) => b[1].length - a[1].length));
const countryFile = iso => `pays-${iso.toLowerCase()}.html`;
const topicNav = (current) => `<nav class="topic-nav" aria-label="Rubriques">
        ${T('h2', t3('Rubriques', 'Pillars', 'المجالات', 'Bölümler'), 'class="topic-nav-title"')}
        <div class="chips">${pillars.map(v => `<a class="chip${v === current ? ' active' : ''}" data-v="${v}" href="${pillarFile(v)}"${v === current ? ' aria-current="page"' : ''}>${T('span', VERTICALS[v])}</a>`).join('')}</div>
        ${Object.keys(byCountry).length ? `<div class="topic-nav-head">${T('h2', t3('Par pays', 'By country', 'حسب البلد', 'Ülkeye göre'), 'class="topic-nav-title"')}${T('a', t3('Voir la carte de l’Afrique →', 'See the map of Africa →', 'شاهد خريطة إفريقيا ←', 'Afrika haritasını gör →'), 'class="topic-map-link" href="pays.html#carte"')}</div>` + `
        <div class="chips">${Object.keys(byCountry).map(iso => `<a class="chip${iso === current ? ' active' : ''}" href="${countryFile(iso)}"${iso === current ? ' aria-current="page"' : ''}>${flagImg(iso)}${T('span', countryName(iso))} <span class="chip-n" dir="ltr">${byCountry[iso].length}</span><span class="ios-badge" data-badge-iso="${iso}" hidden></span></a>`).join('')}</div>` : ''}
      </nav>`;
const topicPage = ({ file, eyebrow, h1, desc, list, current, title, flag = '' }) => {
  const hero = pageHero(eyebrow, h1, desc, countN(list.length));
  const body = (flag ? hero.replace('<h1 ', `<div class="hero-flag-row">${flag}<a class="hero-map-link" href="pays.html#carte">${T('span', t3('Carte de l’Afrique', 'Map of Africa', 'خريطة إفريقيا', 'Afrika haritası'))}</a></div>\n      <h1 `) : hero) + `
    <section class="section news-section"><div class="wrap">
      <div class="news-grid">
        ${list.map(a => articleCard(a)).join('\n        ')}
      </div>
      ${topicNav(current)}
    </div></section>
${newsletterHTML('')}`;
  const ldList = ld({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title.fr, url: `${SITE_URL}/${file}`, isPartOf: { '@id': SITE_URL + '/#org' },
    mainEntity: { '@type': 'ItemList', itemListElement: list.slice(0, 30).map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/articles/${a.slug}.html` })) } });
  write(file, layout({ file, title, desc, body, head: ldList }));
};
const suffix = t => ({ fr: t.fr + ' — POV Tech', en: t.en + ' — POV Tech', ar: t.ar + ' — POV Tech', tr: t.tr + ' — POV Tech' });
for (const v of pillars) {
  topicPage({ file: pillarFile(v), current: v, eyebrow: t3('POV Tech / Rubrique', 'POV Tech / Pillar', 'POV Tech / المجال', 'POV Tech / Bölüm'),
    h1: VERTICALS[v], desc: VERTICAL_DESC[v], title: suffix(VERTICALS[v]), list: published.filter(a => (a.vertical || 'other') === v) });
}
for (const [iso, list] of Object.entries(byCountry)) {
  const n = countryName(iso);
  topicPage({ file: countryFile(iso), current: iso, eyebrow: t3('POV Tech / Pays', 'POV Tech / Country', 'POV Tech / البلد', 'POV Tech / Ülke'),
    h1: t3(`La tech en ${n.fr}`, `Tech in ${n.en}`, `التكنولوجيا في ${n.ar}`, `${n.tr}’da teknoloji`),
    desc: t3(`Les articles et enquêtes de POV Tech qui parlent de ${n.fr} : télécoms, énergie, startups, numérique.`, `POV Tech stories and investigations about ${n.en}: telecoms, energy, startups, digital.`, `مقالات POV Tech وتحقيقاته عن ${n.ar}: الاتصالات والطاقة والشركات الناشئة والرقمنة.`, `POV Tech’in ${n.tr} hakkındaki haberleri ve araştırmaları: telekom, enerji, girişimler, dijital.`),
    title: suffix(t3(`Tech — ${n.fr}`, `Tech — ${n.en}`, `التكنولوجيا — ${n.ar}`, `Teknoloji — ${n.tr}`)), list, flag: flagImg(iso, 'hero-flag') });
}
if (Object.keys(byCountry).length) {
  // every African country, in a list the reader can search: a country with its own page opens it,
  // the others open on the map (what POV Tech has said about them, or nothing yet)
  const allCov = coverage(published);
  const isoList = Object.keys(COUNTRIES).filter(iso => iso !== 'EH').sort((x, y) => COUNTRIES[x][0].localeCompare(COUNTRIES[y][0], 'fr'));
  const rows = isoList.map(iso => {
    const n = (allCov[iso] || []).length, nm = countryName(iso), page = byCountry[iso];
    const names = [nm.fr, nm.en, nm.ar, nm.tr, iso].join(' ').toLowerCase();
    const inner = `${flagImg(iso, 'cl-flag')}${T('span', nm, 'class="cl-name"')}${T('span', n ? countN(n) : t3('Pas encore d’article', 'No story yet', 'لا مقالات بعد', 'Henüz haber yok'), `class="cl-count${n ? '' : ' is-zero'}"`)}<span class="ios-badge" data-badge-iso="${iso}" hidden></span><span class="cl-go" aria-hidden="true">${page ? '→' : '◎'}</span>`;
    return page
      ? `<li data-names="${esc(names)}" data-sort-fr="${esc(nm.fr)}" data-sort-en="${esc(nm.en)}" data-sort-ar="${esc(nm.ar)}" data-sort-tr="${esc(nm.tr)}"><a class="cl-row has-page" href="${countryFile(iso)}">${inner}</a></li>`
      : `<li data-names="${esc(names)}" data-sort-fr="${esc(nm.fr)}" data-sort-en="${esc(nm.en)}" data-sort-ar="${esc(nm.ar)}" data-sort-tr="${esc(nm.tr)}"><button type="button" class="cl-row" data-open-iso="${iso}">${inner}</button></li>`;
  }).join('\n          ');
  const cards = '';
  const body = pageHero(t3('POV Tech / Pays', 'POV Tech / Countries', 'POV Tech / البلدان', 'POV Tech / Ülkeler'),
    t3('La tech africaine, pays par pays.', 'African tech, country by country.', 'التكنولوجيا الإفريقية، بلدًا بلدًا.', 'Ülke ülke Afrika teknolojisi.'),
    t3(`Les pays dont POV Tech parle dans au moins ${COUNTRY_MIN} articles.`, `Countries POV Tech covers in at least ${COUNTRY_MIN} stories.`, `البلدان التي تناولتها POV Tech في ${COUNTRY_MIN} مقالات على الأقل.`, `POV Tech’in en az ${COUNTRY_MIN} haberde ele aldığı ülkeler.`),
    t3(`${Object.keys(byCountry).length} pays`, `${Object.keys(byCountry).length} countries`, (k => k === 1 ? 'بلد واحد' : k === 2 ? 'بلدان' : k < 11 ? `${k} بلدان` : `${k} بلدًا`)(Object.keys(byCountry).length), `${Object.keys(byCountry).length} ülke`)) + `
    <section class="country-map-sec" id="carte"><div class="wrap country-map-wrap">
      <div class="hero-art country-map"><div class="africa-shape">${MAP_SVG}</div></div>
      <div class="country-map-copy">
        ${T('h2', t3('La carte des nouvelles', 'The news map', 'خريطة الأخبار', 'Haber haritası'))}
        ${T('p', t3('Touchez un pays pour voir ce que POV Tech en a dit. Les pastilles rouges comptent les nouveautés des 7 derniers jours : articles, brèves « Tech du jour » et vidéos.', 'Tap a country to see what POV Tech has said about it. Red badges count what is new in the last 7 days: stories, “Tech today” briefs and videos.', 'المس أيّ بلد لترى ما نشرته POV Tech عنه. تحصي الشارات الحمراء الجديد خلال الأيام السبعة الأخيرة: مقالات وأخبار “تكنولوجيا اليوم” وفيديوهات.', 'Bir ülkeye dokunun, POV Tech’in o ülke hakkında ne yazdığını görün. Kırmızı rozetler son 7 gündeki yenilikleri sayar: haberler, “Günün teknolojisi” notları ve videolar.'))}
      </div>
    </div></section>
    <section class="section news-section" id="liste"><div class="wrap country-list-wrap">
      <div class="country-list-head">
        ${T('h2', t3('Tous les pays d’Afrique', 'Every African country', 'كل بلدان إفريقيا', 'Tüm Afrika ülkeleri'))}
        ${T('p', t3('Cherchez un pays. Ceux qui ont leur page s’ouvrent directement (→) ; les autres s’ouvrent sur la carte (◎).', 'Search for a country. Those with their own page open it (→); the others open on the map (◎).', 'ابحث عن بلد. البلدان التي لها صفحة تُفتح مباشرة (←)، والبقية تُفتح على الخريطة (◎).', 'Bir ülke arayın. Kendi sayfası olanlar doğrudan açılır (→); diğerleri haritada açılır (◎).'), 'class="country-list-note"')}
        <label class="cl-search"><span class="sr-only" data-fr="Rechercher un pays" data-en="Search for a country" data-ar="ابحث عن بلد" data-tr="Ülke ara">Rechercher un pays</span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input type="search" id="country-q" autocomplete="off" placeholder="Rechercher un pays…" data-fr-placeholder="Rechercher un pays…" data-en-placeholder="Search for a country…" data-ar-placeholder="ابحث عن بلد…" data-tr-placeholder="Ülke ara…"></label>
        <div class="cl-filters" role="group">
          <button type="button" class="chip active" data-cl-filter="all" aria-pressed="true">${T('span', t3('Tous', 'All', 'الكل', 'Tümü'))} <span class="chip-n" dir="ltr">${isoList.length}</span></button>
          <button type="button" class="chip" data-cl-filter="cov" aria-pressed="false">${T('span', t3('Avec des articles', 'With stories', 'لها مقالات', 'Haberi olanlar'))} <span class="chip-n" dir="ltr">${isoList.filter(i => allCov[i]).length}</span></button>
          <button type="button" class="chip" data-cl-filter="new" aria-pressed="false">${T('span', t3('Nouveau cette semaine', 'New this week', 'جديد هذا الأسبوع', 'Bu hafta yeni'))}</button>
        </div>
      </div>
      <ul class="country-list" id="country-list">
          ${rows}
      </ul>
      ${T('p', t3('Aucun pays ne correspond.', 'No country matches.', 'لا يوجد بلد مطابق.', 'Eşleşen ülke yok.'), 'class="empty" id="country-none" hidden')}
    </div></section>`;
  const listJS = `
  <script>
  {const q=document.getElementById('country-q'),ul=document.getElementById('country-list'),none=document.getElementById('country-none');
   const rows=[...ul.children],chips=[...document.querySelectorAll('[data-cl-filter]')];let mode='all';
   const fold=s=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[إأآ]/g,'ا').toLowerCase();
   rows.forEach(r=>r._n=fold(r.dataset.names));
   const apply=()=>{const v=fold(q.value.trim());let k=0;rows.forEach(r=>{const b=r.querySelector('.ios-badge');
     const ok=(!v||r._n.includes(v))&&(mode==='all'||(mode==='cov'&&!r.querySelector('.cl-count.is-zero'))||(mode==='new'&&b&&!b.hidden));r.hidden=!ok;if(ok)k++});none.hidden=k>0};
   const sort=()=>{const l=document.documentElement.lang||'fr';rows.slice().sort((a,b)=>(a.dataset['sort'+l[0].toUpperCase()+l.slice(1)]||'').localeCompare(b.dataset['sort'+l[0].toUpperCase()+l.slice(1)]||'',l)).forEach(r=>ul.appendChild(r))};
   q.addEventListener('input',apply);
   chips.forEach(c=>c.addEventListener('click',()=>{mode=c.dataset.clFilter;chips.forEach(x=>{x.classList.toggle('active',x===c);x.setAttribute('aria-pressed',String(x===c))});apply()}));
   q.addEventListener('keydown',e=>{if(e.key==='Enter'){const r=rows.find(r=>!r.hidden);if(r){e.preventDefault();r.firstElementChild.click()}}});
   const ph=()=>{const l=document.documentElement.lang||'fr';q.placeholder=q.getAttribute('data-'+l+'-placeholder')||q.placeholder};
   sort();ph();new MutationObserver(()=>{sort();ph()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
   new MutationObserver(ms=>{if(ms.some(m=>m.target.classList&&m.target.classList.contains('ios-badge')))apply()}).observe(ul,{subtree:true,attributes:true,attributeFilter:['hidden']})}
  </script>`;
  write('pays.html', layout({ file: 'pays.html', script: listJS, title: t3('Pays — POV Tech', 'Countries — POV Tech', 'البلدان — POV Tech', 'Ülkeler — POV Tech'),
    desc: t3('La tech en Tunisie et en Afrique, pays par pays : les articles de POV Tech classés par pays.', 'Tech in Tunisia and Africa, country by country: POV Tech stories sorted by country.', 'التكنولوجيا في تونس وإفريقيا، بلدًا بلدًا: مقالات POV Tech مصنّفة حسب البلد.', 'Ülke ülke Tunus ve Afrika’da teknoloji: ülkelere göre POV Tech haberleri.'), body }));
}

const usedVerticals = Object.entries(VERTICALS).filter(([k]) => shownArticles.some(a => (a.vertical || 'other') === k));
// two sections, shown as tabs; ?s=enquete opens the investigations, ?v=… still filters by vertical in both
const secPanels = Object.keys(SECTIONS).map(s => {
  const list = shownArticles.filter(a => sectionOf(a) === s);
  return `<div class="sec-panel" id="sec-${s}" role="tabpanel" aria-labelledby="tab-${s}" data-sec-panel="${s}"${s === 'actualite' ? '' : ' hidden'}>
        ${T('p', SECTIONS[s].desc, 'class="sec-desc"')}
        <div class="news-grid">
        ${list.map(a => articleCard(a)).join('\n        ')}
        </div>
        ${T('p', list.length ? t3('Rien dans cette rubrique pour le moment.', 'Nothing in this pillar yet.', 'لا شيء في هذا المجال حاليًا.', 'Bu bölümde henüz içerik yok.') : t3('Aucun article pour le moment.', 'No articles yet.', 'لا توجد مقالات حاليًا.', 'Henüz makale yok.'), `class="empty"${list.length ? ' hidden' : ''}`)}
      </div>`;
}).join('\n      ');
const secTabs = `<div class="sec-tabs" role="tablist" aria-label="${esc(t3('Sections', 'Sections', 'الأقسام').fr)}" data-fr-label="Sections" data-en-label="Sections" data-ar-label="الأقسام">${Object.keys(SECTIONS).map(s => {
  const n = shownArticles.filter(a => sectionOf(a) === s).length;
  return `<a class="sec-tab" role="tab" id="tab-${s}" href="${sectionHref(s)}" aria-controls="sec-${s}" aria-selected="${s === 'actualite'}" data-sec="${s}">${T('span', SECTIONS[s].name)}<span class="sec-count" dir="ltr">${n}</span></a>`;
}).join('')}</div>`;
const SECTIONS_JS = `
  <script>
  {const tabs=[...document.querySelectorAll('.sec-tab')],panels=[...document.querySelectorAll('[data-sec-panel]')];
   const empty=()=>panels.forEach(p=>{const e=p.querySelector('.empty'),cards=[...p.querySelectorAll('.news-card')];if(e&&cards.length)e.hidden=cards.some(c=>!c.hidden)});
   const show=(s,push)=>{tabs.forEach(t=>t.setAttribute('aria-selected',String(t.dataset.sec===s)));panels.forEach(p=>{p.hidden=p.dataset.secPanel!==s});
     if(push){try{const u=new URL(location.href);if(s==='enquete')u.searchParams.set('s',s);else u.searchParams.delete('s');history.replaceState(null,'',u)}catch{}}};
   tabs.forEach(t=>t.addEventListener('click',e=>{e.preventDefault();show(t.dataset.sec,true)}));
   document.querySelectorAll('.chip').forEach(c=>c.addEventListener('click',()=>setTimeout(empty)));
   const want=new URLSearchParams(location.search).get('s');if(want==='enquete')show('enquete');empty()}
  </script>`;
const newsBody = pageHero(t3('POV Tech / Actualités', 'POV Tech / News', 'POV Tech / الأخبار'),
  published.length ? t3('L’actualité tech, de Tunis vers l’Afrique.', 'Tech news, from Tunis to Africa.', 'أخبار التكنولوجيا، من تونس إلى أفريقيا.') : t3('Les premières histoires arrivent.', 'The first stories are on their way.', 'القصص الأولى في الطريق.'),
  t3('Des brèves chaque jour, des enquêtes au long cours : la tech en Tunisie et en Afrique.', 'Daily news and in-depth investigations on tech in Tunisia and Africa.', 'أخبار يومية سريعة وتحقيقات معمّقة عن التكنولوجيا في تونس وإفريقيا.', 'Tunus ve Afrika’da teknoloji üzerine günlük haberler ve derinlemesine araştırmalar.'),
  published.length ? t3(`${published.length} article${published.length > 1 ? 's' : ''}`, `${published.length} article${published.length > 1 ? 's' : ''}`, `${published.length} مقال`, `${published.length} makale`) : t3('Lancement · Décembre 2026', 'Launch · December 2026', 'الانطلاقة · ديسمبر 2026'))
  + `
    <section class="section news-section"><div class="wrap">
      ${secTabs}
      ${usedVerticals.length > 1 ? chipsHTML(usedVerticals, t3('Filtrer par verticale', 'Filter by vertical', 'تصفية حسب المجال')) : ''}
      ${secPanels}
      ${topicNav(null)}
      ${ctaHTML(t3('Vous avez une histoire tech à raconter ?', 'Got a tech story to tell?', 'لديك قصة تقنية ترويها؟'), t3('Startup, chercheur, initiative locale : proposez votre sujet à la rédaction.', 'Startup, researcher or local initiative: suggest your story to the newsroom.', 'شركة ناشئة أو باحث أو مبادرة محلية: اقترح موضوعك على فريق التحرير.'), t3('Proposer un sujet', 'Suggest a story', 'اقترح موضوعًا'), 'index.html#contact')}
    </div></section>`;
write('actualites.html', layout({ file: 'actualites.html', title: t3('Actualités — POV Tech', 'News — POV Tech', 'الأخبار — POV Tech'), desc: t3('Actualités tech quotidiennes et enquêtes tech sur la Tunisie et l’Afrique.', 'Daily tech news and tech investigations on Tunisia and Africa.', 'أخبار تكنولوجية يومية وتحقيقات تكنولوجية عن تونس وإفريقيا.', 'Tunus ve Afrika üzerine günlük teknoloji haberleri ve teknoloji araştırmaları.'), body: newsBody, script: FILTER_JS + SECTIONS_JS }));

// flash.html: daily world tech news in brief, the last 7 days (each item opens from the home ticker)
{
  const days = flashDays.slice(0, 7);
  const n = days.reduce((k, d) => k + d.items.length, 0);
  const flashBody = pageHero(t3('POV Tech / Tech du jour', 'POV Tech / Tech today', 'POV Tech / أخبار التكنولوجيا'),
    t3('L’essentiel de la tech, chaque jour.', 'The tech essentials, every day.', 'أهم أخبار التكنولوجيا، كل يوم.', 'Her gün teknolojinin özü.'),
    t3('Des nouvelles courtes, du monde entier, chacune avec sa source.', 'Short news from around the world, each with its source.', 'أخبار قصيرة من كل أنحاء العالم، مع مصدر كل خبر.', 'Dünyanın dört bir yanından, her biri kaynağıyla kısa haberler.'),
    n ? t3(`${n} nouvelles · 7 derniers jours`, `${n} news items · last 7 days`, `${n} خبرًا · آخر 7 أيام`, `${n} haber · son 7 gün`) : t3('Bientôt', 'Coming soon', 'قريبًا', 'Yakında'))
    + `
    <section class="section flash-section"><div class="wrap">
      ${days.length ? days.map(d => `<div class="flash-day">${T('h2', fmtDate(d.date), 'class="flash-date"')}
        <div class="flash-list">
        ${d.items.map(it => flashStory(d, it)).join('\n        ')}
        </div></div>`).join('\n      ') : T('p', t3('Les premières nouvelles arrivent bientôt.', 'The first news items are coming soon.', 'الأخبار الأولى قريبًا.', 'İlk haberler yakında.'))}
    </div></section>`;
  write('flash.html', layout({ file: 'flash.html', title: t3('Tech du jour — POV Tech', 'Tech today — POV Tech', 'أخبار التكنولوجيا اليوم — POV Tech', 'Bugün teknoloji — POV Tech'),
    desc: t3('Les nouvelles tech du jour, du monde entier, en bref et avec leur source.', 'Today’s tech news from around the world, in brief and with sources.', 'أخبار التكنولوجيا اليوم من كل أنحاء العالم، باختصار ومع المصادر.', 'Dünyadan günün teknoloji haberleri, kısaca ve kaynaklarıyla.'), body: flashBody }));
}

// 3. episodes
function episodeCard(e) {
  const show = SHOWS[e.show] || SHOWS.autre;
  const title = tri(e, 'title');
  const fmt = e.format === '9:16' ? '9:16' : '16:9';
  const art = e.article ? published.find(a => a.slug === e.article) : null;
  return `<article class="episode ${fmt === '9:16' ? 'is-vertical' : 'is-wide'}" id="ep-${esc(e.slug)}" data-filter-key="${esc(e.show || 'autre')}">
          ${player(e.video, fmt, e.thumbnail, 'Lire : ' + title.fr, '')}
          <div class="episode-copy">
            <div class="news-meta">${T('span', show.name, 'class="pill"')}<span class="fmt" dir="ltr">${fmt}</span>${e.duration ? `<span dir="ltr">${esc(e.duration)}</span>` : ''}${e.date ? T('span', fmtDate(e.date)) : ''}</div>
            ${T('h3', title)}
            ${tri(e, 'description').fr ? T('p', tri(e, 'description')) : ''}
            <div class="episode-actions">
              ${art ? `<a class="btn btn-primary episode-read" href="articles/${esc(art.slug)}.html">${T('span', t3('Lire l’article', 'Read the article', 'اقرأ المقال', 'Makaleyi oku'))}</a>` : ''}
              ${shareHTML(`${SITE_URL}/episodes.html#ep-${e.slug}`, title.fr, true)}
            </div>
          </div>
        </article>`;
}
const showCards = ['pov-talks', '60-secondes', 'terrain'].map(k => {
  const s = SHOWS[k];
  const n = episodes.filter(e => e.show === k).length;
  const count = n ? T('span', t3(`${n} épisode${n > 1 ? 's' : ''}`, `${n} episode${n > 1 ? 's' : ''}`, `${n} حلقة`), 'class="soon-inline"') : T('span', t3('Premier épisode bientôt', 'First episode coming soon', 'الحلقة الأولى قريبًا'), 'class="soon-inline"');
  return `<article class="show">
          <img src="assets/media-${s.art}.svg" width="800" height="500" alt="" loading="lazy" decoding="async">
          <div class="show-copy">${T('span', s.freq, 'class="pill"')}${T('h3', s.name)}${T('p', s.desc)}${count}</div>
        </article>`;
}).join('');
const usedShows = Object.entries(SHOWS).filter(([k]) => episodes.some(e => (e.show || 'autre') === k)).map(([k, s]) => [k, s.name]);
const epBody = pageHero(t3('POV Tech / Vidéos & podcasts', 'POV Tech / Videos & podcasts', 'POV Tech / فيديو وبودكاست'), t3('À écouter. À regarder.', 'Listen. Watch.', 'استمع. شاهد.'),
  t3('Podcasts vidéo, formats courts et reportages : nos programmes, en arabe, en français et en anglais.', 'Video podcasts, short formats and field reports: our shows, in Arabic, French and English.', 'بودكاست فيديو وصيغ قصيرة وريبورتاجات: برامجنا بالعربية والفرنسية والإنجليزية.'),
  episodes.length ? t3(`${episodes.length} épisode${episodes.length > 1 ? 's' : ''}`, `${episodes.length} episode${episodes.length > 1 ? 's' : ''}`, `${episodes.length} حلقة`, `${episodes.length} bölüm`) : t3('03 programmes', '03 shows', '03 برامج'))
  + `
    <section class="section"><div class="wrap">
      ${episodes.length ? `${T('h2', t3('Derniers épisodes', 'Latest episodes', 'أحدث الحلقات'), 'class="section-title"')}
      ${usedShows.length > 1 ? chipsHTML(usedShows, t3('Filtrer par programme', 'Filter by show', 'تصفية حسب البرنامج')) : ''}
      <div class="episode-grid">
        ${episodes.map(episodeCard).join('\n        ')}
      </div>
      ${T('h2', t3('Nos programmes', 'Our shows', 'برامجنا'), 'class="section-title"')}` : ''}
      <div class="show-grid">${showCards}</div>
      ${ctaHTML(t3('Invité ou partenaire d’un épisode ?', 'Guest or episode partner?', 'ضيف أو شريك في حلقة؟'), t3('Nous cherchons des voix de l’écosystème tech et des marques pour accompagner nos programmes.', 'We’re looking for voices from the tech ecosystem and brands to support our shows.', 'نبحث عن أصوات من منظومة التكنولوجيا وعن علامات تجارية لمرافقة برامجنا.'), t3('Nous contacter', 'Contact us', 'اتصل بنا'), 'index.html#contact')}
    </div></section>`;
write('episodes.html', layout({ file: 'episodes.html', title: t3('Vidéos & podcasts | POV Tech', 'Videos & podcasts | POV Tech', 'فيديو وبودكاست | POV Tech'), desc: t3('Les programmes de POV Tech : podcast vidéo, formats courts et reportages.', 'POV Tech shows: video podcast, short formats and field reports.', 'برامج POV Tech: بودكاست فيديو وصيغ قصيرة وريبورتاجات.'), body: epBody, script: FILTER_JS }));

// 4. custom pages
for (const p of pages) {
  const title = tri(p, 'title');
  const intro = tri(p, 'intro');
  const bodies = { fr: md(p.body), en: md(p.en?.body || p.body), ar: md(p.ar?.body || p.body), tr: md(p.tr?.body || p.en?.body || p.body) };
  const cover = p.image ? `<figure class="page-cover"><img src="${esc(imgSrc(p.image, ''))}" alt="${esc(p.image_alt || '')}"></figure>` : '';
  const vid = p.video ? `<div class="article-player">${player(p.video, p.video_format, '', 'Lire la vidéo', '')}</div>` : '';
  const body = pageHero(t3('POV Tech', 'POV Tech', 'POV Tech'), title, intro, null)
    + `\n    <section class="section"><div class="wrap article-wrap article-body page-body">${cover}${vid}${blocks(bodies, 'prose')}</div></section>`;
  write(p.file, layout({ file: p.file, title: { fr: title.fr + ' | POV Tech', en: title.en + ' | POV Tech', ar: title.ar + ' | POV Tech', tr: title.tr + ' | POV Tech' }, desc: intro.fr ? intro : title, body, image: p.image }));
}

// 5. sitemap
const urls = ['', 'partenaires.html', 'media.html', 'studio.html', 'actualites.html', 'flash.html', 'episodes.html', 'gallery.html', 'mentions-legales.html']
  .concat(published.map(a => `articles/${a.slug}.html`), pages.map(p => p.file), pillars.map(pillarFile), Object.keys(byCountry).map(countryFile), Object.keys(byCountry).length ? ['pays.html'] : []);
// articles carry their last change date (updated, or else the publication date)
const lastmod = Object.fromEntries(published.map(a => [`articles/${a.slug}.html`, String(a.updated || a.date || '').slice(0, 10)]).filter(([, d]) => /^\d{4}-\d{2}-\d{2}$/.test(d)));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE_URL}/${u}</loc>${lastmod[u] ? `<lastmod>${lastmod[u]}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);

console.log(`Built: ${published.length} published + ${upcoming.length} upcoming articles, ${episodes.length} episodes, ${pages.length} pages, ${menu.length} menu items.`);

// 7. root-relative links (/assets/…) -> site sub-path, so the site works under github.io/povtech/
const BASE_PATH = new URL(SITE_URL + '/').pathname.replace(/\/$/, '');
if (BASE_PATH) {
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  for (const f of walk(OUT).filter(f => f.endsWith('.html') && !f.includes(`${path.sep}admin${path.sep}`))) {
    const s = fs.readFileSync(f, 'utf8');
    const t = s.replace(/(\s(?:src|href|poster|action)=")\/(?!\/)/g, `$1${BASE_PATH}/`);
    if (t !== s) fs.writeFileSync(f, t);
  }
}

// ---------------------------------------------------------------- GreenTech hub
// greentech.html: the four green sub-sections (article field green_topic), forest look, partner call.
{
  const FP = s => `https://img.magnific.com/free-photo/${s}.jpg`;
  const TOPICS = [
    { key: 'energy', icon: '<path d="M12 3v3M12 18v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M3 12h3M18 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/><circle cx="12" cy="12" r="4"/>',
      photo: 'solar-panels-field-wind-turbines-horizon-renewable-green-energy_169016-67978',
      alt: 'Panneaux solaires et éoliennes dans un champ',
      title: t3('Énergies nouvelles', 'New energy', 'الطاقات الجديدة', 'Yeni enerjiler'),
      desc: t3('Solaire, éolien, hydrogène vert, efficacité énergétique : ceux qui produisent et économisent l’énergie de demain en Tunisie et en Afrique.', 'Solar, wind, green hydrogen and energy efficiency: the people producing and saving tomorrow’s energy in Tunisia and across Africa.', 'الطاقة الشمسية والرياح والهيدروجين الأخضر والنجاعة الطاقية: من ينتجون طاقة الغد ويقتصدونها في تونس وإفريقيا.', 'Güneş, rüzgâr, yeşil hidrojen ve enerji verimliliği: Tunus’ta ve Afrika’da yarının enerjisini üretenler ve tasarruf edenler.') },
    { key: 'agri', icon: '<path d="M12 21V10"/><path d="M12 10c0-4 3-7 7-7 0 4-3 7-7 7z"/><path d="M12 14c0-3-2.5-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5z"/><path d="M7 21h10"/>',
      photo: 'drone-spraying-fertilizer-vegetable-green-plants-agriculture-technology-farm-automation_35913-2569',
      alt: 'Drone agricole au-dessus de cultures',
      title: t3('AgriTech & eau', 'AgriTech & water', 'التكنولوجيا الزراعية والمياه', 'Tarım teknolojisi ve su'),
      desc: t3('Irrigation intelligente, capteurs, drones et données au service des agriculteurs face à la sécheresse.', 'Smart irrigation, sensors, drones and data helping farmers cope with drought.', 'الري الذكي وأجهزة الاستشعار والطائرات المسيّرة والبيانات في خدمة الفلاحين في مواجهة الجفاف.', 'Akıllı sulama, sensörler, dronlar ve veriler, kuraklıkla mücadele eden çiftçilerin hizmetinde.') },
    { key: 'climate', icon: '<path d="M12 3l6 9h-3l4 6H5l4-6H6z"/><path d="M12 18v3"/>',
      photo: 'aerial-view-green-forest-with-dense-trees-small-river-foggy-day_181624-57035',
      alt: 'Forêt dense traversée par une rivière, vue du ciel',
      title: t3('Climat & environnement', 'Climate & environment', 'المناخ والبيئة', 'İklim ve çevre'),
      desc: t3('Politiques climatiques, carbone, biodiversité et financements verts : ce qui se décide, et ce qui change sur le terrain.', 'Climate policy, carbon, biodiversity and green finance: what is being decided, and what changes on the ground.', 'السياسات المناخية والكربون والتنوع البيولوجي والتمويل الأخضر: ما يُقرَّر وما يتغيّر على أرض الواقع.', 'İklim politikaları, karbon, biyoçeşitlilik ve yeşil finansman: neyin karar altına alındığı ve sahada neyin değiştiği.') },
    { key: 'circular', icon: '<path d="M7 7h8l-2-2M17 17H9l2 2"/><path d="M17 7a6 6 0 0 1 1.5 7M7 17a6 6 0 0 1-1.5-7"/>',
      photo: 'person-doing-selective-recycle-garbage_23-2149121354',
      alt: 'Tri sélectif des déchets',
      title: t3('Économie circulaire & mobilité verte', 'Circular economy & green mobility', 'الاقتصاد الدائري والتنقّل الأخضر', 'Döngüsel ekonomi ve yeşil ulaşım'),
      desc: t3('Recyclage, éco-construction, véhicules électriques : les entreprises qui transforment les déchets et nos trajets.', 'Recycling, eco-construction and electric vehicles: the companies transforming waste and the way we travel.', 'إعادة التدوير والبناء البيئي والسيارات الكهربائية: الشركات التي تحوّل النفايات وطرق تنقّلنا.', 'Geri dönüşüm, ekolojik yapı ve elektrikli araçlar: atıkları ve ulaşımımızı dönüştüren şirketler.') },
  ];
  const hero = await localize(FP('aerial-shot-forest-with-lot-tall-green-trees_181624-13389'));
  for (const tp of TOPICS) tp.src = await localize(FP(tp.photo));
  const leaf = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const listFor = k => published.filter(a => a.green_topic === k);
  const greenCount = published.filter(a => a.green_topic || a.vertical === 'green').length;
  const cards = TOPICS.map(tp => { const n = listFor(tp.key).length; return `<a class="gt-card" href="#gt-${tp.key}">
          <span class="gt-photo"><img src="${esc(imgSrc(tp.src, ''))}" alt="${esc(tp.alt)}" width="800" height="500" loading="lazy" decoding="async" onerror="this.onerror=null;this.style.visibility='hidden'"></span>
          <span class="gt-card-body"><span class="gt-icon">${leaf}${tp.icon}</svg></span>${T('h2', tp.title)}${T('p', tp.desc)}
          ${T('span', n ? t3(`${n} article${n > 1 ? 's' : ''} →`, `${n} article${n > 1 ? 's' : ''} →`, (n === 2 ? 'مقالان ←' : `${n} ${n > 2 && n < 11 ? 'مقالات' : 'مقال'} ←`), `${n} makale →`) : t3('Premiers sujets en préparation', 'First stories in preparation', 'المواضيع الأولى قيد الإعداد', 'İlk haberler hazırlanıyor'), 'class="gt-count"')}</span>
        </a>`; }).join('');
  const sections = TOPICS.map(tp => { const list = listFor(tp.key); return `<section class="gt-section" id="gt-${tp.key}"><div class="wrap">
        <div class="section-head"><div><span class="gt-icon small">${leaf}${tp.icon}</svg></span>${T('h2', tp.title)}</div></div>
        ${list.length ? `<div class="news-grid">${list.map(a => articleCard(a)).join('')}</div>`
          : `<div class="gt-empty">${T('p', t3('Premiers sujets en préparation. Vous portez un projet dans ce domaine ? Écrivez-nous.', 'First stories in preparation. Working on a project in this field? Write to us.', 'المواضيع الأولى قيد الإعداد. هل لديك مشروع في هذا المجال؟ راسلنا.', 'İlk haberler hazırlanıyor. Bu alanda bir projeniz mi var? Bize yazın.'))}${T('a', t3('Proposer un sujet →', 'Suggest a story →', 'اقترح موضوعًا ←', 'Konu önerin →'), 'class="btn btn-ghost" href="index.html#contact"')}</div>`}
      </div></section>`; }).join('');
  const body = `    <section class="gt-hero" style="--gt-photo:url('${esc(imgSrc(hero, ''))}')"><div class="wrap">
      ${T('div', t3('GreenTech · Tunisie → Afrique', 'GreenTech · Tunisia → Africa', 'التكنولوجيا الخضراء · من تونس إلى إفريقيا', 'GreenTech · Tunus → Afrika'), 'class="eyebrow"')}
      ${T('h1', t3('La tech qui fait pousser demain.', 'Tech that grows tomorrow.', 'تكنولوجيا تزرع الغد.', 'Yarını yeşerten teknoloji.'))}
      ${T('p', t3('Énergie, agriculture, climat, recyclage : POV tech suit les innovations vertes de la Tunisie et de l’Afrique, et les personnes qui les portent.', 'Energy, farming, climate, recycling: POV tech follows the green innovations of Tunisia and Africa, and the people behind them.', 'الطاقة والفلاحة والمناخ وإعادة التدوير: تتابع POV tech الابتكارات الخضراء في تونس وإفريقيا والأشخاص الذين يقفون وراءها.', 'Enerji, tarım, iklim, geri dönüşüm: POV tech, Tunus’un ve Afrika’nın yeşil yeniliklerini ve onları hayata geçiren insanları takip ediyor.'), 'class="hero-copy"')}
      <div class="gt-stats"><span><b dir="ltr">4</b>${T('span', t3('rubriques', 'sections', 'أقسام', 'bölüm'))}</span><span><b dir="ltr">${greenCount}</b>${T('span', t3('articles verts', 'green stories', 'مقالات خضراء', 'yeşil haber'))}</span><span><b dir="ltr">4</b>${T('span', t3('langues', 'languages', 'لغات', 'dil'))}</span></div>
    </div></section>
    <section class="gt-grid-wrap"><div class="wrap"><div class="gt-grid">${cards}</div></div></section>
${sections}
    <section class="section gt-partner-wrap"><div class="wrap"><div class="gt-partner">
      <div>${T('div', t3('Partenaires', 'Partners', 'الشركاء', 'Ortaklar'), 'class="kicker"')}
        ${T('h2', t3('ONG, bailleurs, entreprises engagées : racontons ensemble la transition verte.', 'NGOs, funders, committed companies: let’s tell the green transition together.', 'منظمات غير حكومية وجهات مانحة وشركات ملتزمة: لنروِ معًا قصة التحوّل الأخضر.', 'STK’lar, fon sağlayıcılar, sorumlu şirketler: yeşil dönüşümü birlikte anlatalım.'))}
        ${T('p', t3('Séries vidéo, reportages et articles en quatre langues pour faire connaître vos programmes et leurs résultats.', 'Video series, field reports and articles in four languages to make your programmes and their results known.', 'سلاسل فيديو وريبورتاجات ومقالات بأربع لغات للتعريف ببرامجكم ونتائجها.', 'Programlarınızı ve sonuçlarını tanıtmak için dört dilde video serileri, röportajlar ve makaleler.'))}</div>
      ${T('a', t3('Devenir partenaire →', 'Become a partner →', 'كن شريكًا ←', 'Ortak olun →'), 'class="btn btn-primary" href="index.html#contact"')}
    </div>
    ${T('p', t3('Photos : Freepik', 'Photos: Freepik', 'الصور: Freepik', 'Fotoğraflar: Freepik'), 'class="gt-credit"')}
    </div></section>
${newsletterHTML('')}`;
  write('greentech.html', layout({ file: 'greentech.html', title: t3('GreenTech — POV Tech', 'GreenTech — POV Tech', 'التكنولوجيا الخضراء — POV Tech', 'GreenTech — POV Tech'),
    desc: t3('Énergies nouvelles, agritech, climat et économie circulaire : la tech verte en Tunisie et en Afrique.', 'New energy, agritech, climate and the circular economy: green tech in Tunisia and Africa.', 'الطاقات الجديدة والتكنولوجيا الزراعية والمناخ والاقتصاد الدائري: التكنولوجيا الخضراء في تونس وإفريقيا.', 'Yeni enerjiler, tarım teknolojisi, iklim ve döngüsel ekonomi: Tunus’ta ve Afrika’da yeşil teknoloji.'),
    body, image: hero }));
}

// ---------------------------------------------------------------- Türkiye ↔ Afrique hub
// corridor.html: the three corridor sub-sections (article field corridor_topic), same build as the GreenTech hub, red accent.
{
  const TOPICS = [
    { key: 'invest', icon: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
      title: t3('Investissement & commerce', 'Investment & trade', 'الاستثمار والتجارة', 'Yatırım ve ticaret'),
      desc: t3('Fonds, levées, échanges commerciaux : l’argent qui circule entre la Türkiye et l’Afrique, et ce qu’il finance dans la tech.', 'Funds, raises and trade flows: the money moving between Türkiye and Africa, and what it funds in tech.', 'الصناديق وجولات التمويل والمبادلات التجارية: الأموال المتداولة بين تركيا وإفريقيا وما تموّله في قطاع التكنولوجيا.', 'Fonlar, yatırım turları ve ticaret akışları: Türkiye ile Afrika arasında dolaşan para ve teknolojide neyi finanse ettiği.') },
    { key: 'startups', icon: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 12l3 3"/><path d="M14.5 4.5c2-2 5.5-1.5 5.5-1.5s.5 3.5-1.5 5.5L12 15l-3-3z"/>',
      title: t3('Startups & entreprises', 'Startups & companies', 'الشركات الناشئة والمؤسسات', 'Girişimler ve şirketler'),
      desc: t3('Les entreprises turques qui s’installent en Afrique, et les startups africaines qui regardent vers Istanbul.', 'Turkish companies setting up in Africa, and African startups looking towards Istanbul.', 'الشركات التركية التي تستقر في إفريقيا، والشركات الناشئة الإفريقية التي تتطلّع إلى إسطنبول.', 'Afrika’ya yerleşen Türk şirketleri ve İstanbul’a yönelen Afrikalı girişimler.') },
    { key: 'programs', icon: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
      title: t3('Programmes & événements', 'Programmes & events', 'البرامج والفعاليات', 'Programlar ve etkinlikler'),
      desc: t3('Visas, accords, incubateurs, salons : les dispositifs qui ouvrent le corridor, et comment en profiter.', 'Visas, agreements, incubators and trade shows: the schemes opening the corridor, and how to use them.', 'التأشيرات والاتفاقيات وحاضنات الأعمال والمعارض: الآليات التي تفتح الممر وكيفية الاستفادة منها.', 'Vizeler, anlaşmalar, kuluçka merkezleri ve fuarlar: koridoru açan imkânlar ve bunlardan nasıl yararlanılacağı.') },
  ];
  const ic = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const icBig = '<svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const listFor = k => published.filter(a => a.vertical === 'corridor' && a.corridor_topic === k);
  const other = published.filter(a => a.vertical === 'corridor' && !TOPICS.some(tp => tp.key === a.corridor_topic));
  const total = published.filter(a => a.vertical === 'corridor').length;
  const countLabel = n => n ? t3(`${n} article${n > 1 ? 's' : ''} →`, `${n} article${n > 1 ? 's' : ''} →`, (n === 2 ? 'مقالان ←' : `${n} ${n > 2 && n < 11 ? 'مقالات' : 'مقال'} ←`), `${n} makale →`) : t3('Premiers sujets en préparation', 'First stories in preparation', 'المواضيع الأولى قيد الإعداد', 'İlk haberler hazırlanıyor');
  const cards = TOPICS.map(tp => `<a class="gt-card" href="#cr-${tp.key}">
          <span class="gt-photo cr-art">${icBig}${tp.icon}</svg></span>
          <span class="gt-card-body"><span class="gt-icon">${ic}${tp.icon}</svg></span>${T('h2', tp.title)}${T('p', tp.desc)}
          ${T('span', countLabel(listFor(tp.key).length), 'class="gt-count"')}</span>
        </a>`).join('');
  const section = (id, title, icon, list) => `<section class="gt-section" id="cr-${id}"><div class="wrap">
        <div class="section-head"><div>${icon ? `<span class="gt-icon small">${ic}${icon}</svg></span>` : ''}${T('h2', title)}</div></div>
        ${list.length ? `<div class="news-grid">${list.map(a => articleCard(a)).join('')}</div>`
          : `<div class="gt-empty">${T('p', t3('Premiers sujets en préparation. Vous portez un projet entre la Türkiye et l’Afrique ? Écrivez-nous.', 'First stories in preparation. Working on a project between Türkiye and Africa? Write to us.', 'المواضيع الأولى قيد الإعداد. هل لديك مشروع بين تركيا وإفريقيا؟ راسلنا.', 'İlk haberler hazırlanıyor. Türkiye ile Afrika arasında bir projeniz mi var? Bize yazın.'))}${T('a', t3('Proposer un sujet →', 'Suggest a story →', 'اقترح موضوعًا ←', 'Konu önerin →'), 'class="btn btn-ghost" href="index.html#contact"')}</div>`}
      </div></section>`;
  const sections = TOPICS.map(tp => section(tp.key, tp.title, tp.icon, listFor(tp.key))).join('')
    + (other.length ? section('autres', t3('Aussi dans le corridor', 'Also in the corridor', 'أيضًا في الممر', 'Koridordan diğer haberler'), '', other) : '');
  const body = `    <div class="cr-page">
    <section class="gt-hero cr-hero"><div class="wrap">
      ${T('div', t3('Türkiye ↔ Afrique · Corridor tech', 'Türkiye ↔ Africa · Tech corridor', 'تركيا ↔ إفريقيا · الممر التقني', 'Türkiye ↔ Afrika · Teknoloji koridoru'), 'class="eyebrow"')}
      ${T('h1', t3('Istanbul, Tunis, Lagos : le corridor tech qui se construit.', 'Istanbul, Tunis, Lagos: the tech corridor in the making.', 'إسطنبول، تونس، لاغوس: ممرّ تقني قيد البناء.', 'İstanbul, Tunus, Lagos: inşa edilen teknoloji koridoru.'))}
      ${T('p', t3('Investissements, entreprises, programmes : POV tech suit ce qui relie la Türkiye et l’Afrique dans la tech, depuis son bureau de Tunis et sa société de production à Istanbul.', 'Investment, companies, programmes: POV tech follows what links Türkiye and Africa in tech, from its Tunis newsroom and its production company in Istanbul.', 'الاستثمارات والشركات والبرامج: تتابع POV tech ما يربط تركيا بإفريقيا في مجال التكنولوجيا، من مكتبها في تونس وشركة إنتاجها في إسطنبول.', 'Yatırımlar, şirketler, programlar: POV tech, Tunus’taki haber merkezinden ve İstanbul’daki yapım şirketinden Türkiye ile Afrika’yı teknolojide birbirine bağlayanları takip ediyor.'), 'class="hero-copy"')}
      <div class="gt-stats"><span><b dir="ltr">${TOPICS.length}</b>${T('span', t3('rubriques', 'sections', 'أقسام', 'bölüm'))}</span><span><b dir="ltr">${total}</b>${T('span', t3('articles du corridor', 'corridor stories', 'مقالات عن الممر', 'koridor haberi'))}</span><span><b dir="ltr">4</b>${T('span', t3('langues', 'languages', 'لغات', 'dil'))}</span></div>
    </div></section>
    <section class="gt-grid-wrap"><div class="wrap"><div class="gt-grid cr-grid">${cards}</div></div></section>
${sections}
    <section class="section gt-partner-wrap"><div class="wrap"><div class="gt-partner">
      <div>${T('div', t3('Partenaires', 'Partners', 'الشركاء', 'Ortaklar'), 'class="kicker"')}
        ${T('h2', t3('Entreprises, agences, investisseurs : racontons ensemble le corridor Türkiye ↔ Afrique.', 'Companies, agencies, investors: let’s tell the Türkiye ↔ Africa corridor together.', 'شركات ووكالات ومستثمرون: لنروِ معًا قصة ممرّ تركيا ↔ إفريقيا.', 'Şirketler, ajanslar, yatırımcılar: Türkiye ↔ Afrika koridorunu birlikte anlatalım.'))}
        ${T('p', t3('Séries vidéo, reportages et articles en quatre langues, produits entre Tunis et Istanbul.', 'Video series, field reports and articles in four languages, produced between Tunis and Istanbul.', 'سلاسل فيديو وريبورتاجات ومقالات بأربع لغات، تُنتَج بين تونس وإسطنبول.', 'Tunus ile İstanbul arasında üretilen, dört dilde video serileri, röportajlar ve makaleler.'))}</div>
      ${T('a', t3('Devenir partenaire →', 'Become a partner →', 'كن شريكًا ←', 'Ortak olun →'), 'class="btn btn-primary" href="index.html#contact"')}
    </div></div></section>
    </div>
${newsletterHTML('')}`;
  write('corridor.html', layout({ file: 'corridor.html', title: t3('Türkiye ↔ Afrique — POV Tech', 'Türkiye ↔ Africa — POV Tech', 'تركيا ↔ إفريقيا — POV Tech', 'Türkiye ↔ Afrika — POV Tech'),
    desc: t3('Investissement, startups et programmes : le corridor tech entre la Türkiye et l’Afrique.', 'Investment, startups and programmes: the tech corridor between Türkiye and Africa.', 'الاستثمار والشركات الناشئة والبرامج: الممر التقني بين تركيا وإفريقيا.', 'Yatırım, girişimler ve programlar: Türkiye ile Afrika arasındaki teknoloji koridoru.'),
    body }));
}

// ---------------------------------------------------------------- Partners page + media kit
// partenaires.html: what a sponsor, NGO or company can do with POV Tech. media-kit.html: the same, printable (print to PDF from the browser).
{
  const nArt = published.length, nVid = (typeof episodes !== 'undefined' ? episodes.length : 0);
  const ic = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const OFFERS = [
    { key: 'serie', icon: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M10 9l4 2-4 2z"/><path d="M8 21h8"/>',
      title: t3('Série sponsorisée', 'Sponsored series', 'سلسلة برعاية', 'Sponsorlu seri'),
      desc: t3('4 à 6 épisodes vidéo et articles sur un thème qui vous tient à cœur : eau, énergie, inclusion numérique, entrepreneuriat.', '4 to 6 video episodes and articles on a theme you care about: water, energy, digital inclusion, entrepreneurship.', 'من 4 إلى 6 حلقات فيديو ومقالات حول موضوع يهمّكم: الماء، الطاقة، الإدماج الرقمي، ريادة الأعمال.', 'Önem verdiğiniz bir konuda 4–6 video bölüm ve makale: su, enerji, dijital kapsayıcılık, girişimcilik.'),
      inc: [t3('Tournage et montage', 'Filming and editing', 'تصوير ومونتاج', 'Çekim ve kurgu'), t3('4 langues', '4 languages', '4 لغات', '4 dil'), t3('Diffusion site + réseaux', 'Site + social distribution', 'نشر على الموقع والشبكات', 'Site + sosyal medya yayını'), t3('Bilan d’audience', 'Audience report', 'تقرير الجمهور', 'İzleyici raporu')],
      who: t3('ONG, bailleurs, fondations', 'NGOs, funders, foundations', 'منظمات، مانحون، مؤسسات', 'STK’lar, fon sağlayıcılar, vakıflar') },
    { key: 'rubrique', icon: '<path d="M4 4h16v16H4z"/><path d="M4 9h16M9 9v11"/>',
      title: t3('Parrainage de rubrique', 'Section sponsorship', 'رعاية قسم', 'Bölüm sponsorluğu'),
      desc: t3('Votre nom associé à une rubrique (GreenTech, Télécoms, Fintech…) pendant 3 à 6 mois, sans intervention sur les contenus.', 'Your name attached to a section (GreenTech, Telecoms, Fintech…) for 3 to 6 months, with no say over the content.', 'اسمكم مرتبط بقسم (التكنولوجيا الخضراء، الاتصالات، التكنولوجيا المالية…) لمدة 3 إلى 6 أشهر، دون تدخّل في المحتوى.', 'Adınız 3–6 ay boyunca bir bölümle (GreenTech, Telekom, Fintek…) anılır; içeriğe müdahale olmadan.'),
      inc: [t3('« En partenariat avec » + logo', '“In partnership with” + logo', '«بالشراكة مع» + الشعار', '“İş birliğiyle” + logo'), t3('Page et newsletter de la rubrique', 'Section page and newsletter', 'صفحة القسم والنشرة', 'Bölüm sayfası ve bülten'), t3('Bilan mensuel', 'Monthly report', 'تقرير شهري', 'Aylık rapor')],
      who: t3('Opérateurs, banques, énergéticiens', 'Operators, banks, energy firms', 'مشغّلون، بنوك، شركات طاقة', 'Operatörler, bankalar, enerji şirketleri') },
    { key: 'marque', icon: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>',
      title: t3('Contenu de marque', 'Branded content', 'محتوى العلامة', 'Marka içeriği'),
      desc: t3('Portrait, reportage ou interview réalisé avec vous, toujours signalé « Partenariat » pour garder la confiance des lecteurs.', 'A profile, field report or interview made with you, always labelled “Partnership” to keep readers’ trust.', 'بورتريه أو ريبورتاج أو حوار يُنجز معكم، مع إشارة «شراكة» دائمًا للحفاظ على ثقة القرّاء.', 'Sizinle hazırlanan portre, röportaj veya söyleşi; okur güvenini korumak için her zaman “İş birliği” etiketiyle.'),
      inc: [t3('Article + vidéo courte', 'Article + short video', 'مقال + فيديو قصير', 'Makale + kısa video'), t3('Version audio', 'Audio version', 'نسخة صوتية', 'Sesli sürüm'), t3('Relais Facebook et LinkedIn', 'Facebook and LinkedIn push', 'نشر على فيسبوك ولينكدإن', 'Facebook ve LinkedIn paylaşımı')],
      who: t3('Startups, entreprises, institutions', 'Startups, companies, institutions', 'شركات ناشئة، مؤسسات، هياكل عمومية', 'Girişimler, şirketler, kurumlar') },
    { key: 'data', icon: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
      title: t3('Dossier data', 'Data report', 'ملف بيانات', 'Veri dosyası'),
      desc: t3('Une enquête chiffrée et ses graphiques sur un enjeu de votre secteur, à partir de données publiques vérifiées. La rédaction garde la main sur les conclusions.', 'A data investigation with charts on an issue in your sector, built on verified public data. The newsroom keeps control of the conclusions.', 'تحقيق بالأرقام والرسوم البيانية حول رهان في قطاعكم، انطلاقًا من بيانات عمومية موثّقة. وتحتفظ هيئة التحرير باستنتاجاتها.', 'Sektörünüzdeki bir konu hakkında, doğrulanmış kamu verilerine dayalı grafikli bir veri araştırması. Sonuçlar yazı ekibine aittir.'),
      inc: [t3('Graphiques', 'Charts', 'رسوم بيانية', 'Grafikler'), t3('Version PDF à partager', 'Shareable PDF', 'نسخة PDF', 'Paylaşılabilir PDF'), t3('Présentation possible', 'Presentation on request', 'عرض عند الطلب', 'İsteğe bağlı sunum')],
      who: t3('Bailleurs, associations professionnelles', 'Funders, trade associations', 'مانحون، جمعيات مهنية', 'Fon sağlayıcılar, meslek birlikleri') },
    { key: 'studio', icon: '<circle cx="12" cy="12" r="3"/><path d="M3 7h4l2-3h6l2 3h4v12H3z"/>',
      title: t3('Production vidéo', 'Video production', 'إنتاج فيديو', 'Video prodüksiyon'),
      desc: t3('Films institutionnels, motion design, podcasts et capsules pour vos propres canaux, par une équipe de plus de 15 ans d’expérience télé et documentaire.', 'Corporate films, motion design, podcasts and clips for your own channels, by a team with 15+ years in TV and documentary.', 'أفلام مؤسساتية وموشن ديزاين وبودكاست وكبسولات لقنواتكم، بفريق له أكثر من 15 سنة خبرة في التلفزيون والوثائقي.', 'Kendi kanallarınız için kurumsal film, motion design, podcast ve kısa videolar; 15 yılı aşkın TV ve belgesel deneyimli bir ekiple.'),
      inc: [t3('Tunis et Istanbul', 'Tunis and Istanbul', 'تونس وإسطنبول', 'Tunus ve İstanbul'), t3('Arabe, français, anglais, turc', 'Arabic, French, English, Turkish', 'عربية، فرنسية، إنجليزية، تركية', 'Arapça, Fransızca, İngilizce, Türkçe')],
      who: t3('Entreprises, agences', 'Companies, agencies', 'شركات، وكالات', 'Şirketler, ajanslar') },
    { key: 'event', icon: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
      title: t3('Événements', 'Events', 'فعاليات', 'Etkinlikler'),
      desc: t3('Couverture, interviews sur place, modération de panels et récapitulatif vidéo de vos salons, conférences et compétitions.', 'Coverage, on-site interviews, panel moderation and a video recap of your trade shows, conferences and competitions.', 'تغطية وحوارات في عين المكان وتنشيط الجلسات وملخّص فيديو لمعارضكم ومؤتمراتكم ومسابقاتكم.', 'Fuar, konferans ve yarışmalarınız için haber, yerinde söyleşi, panel moderasyonu ve video özet.'),
      inc: [t3('Article + vidéo récap', 'Article + video recap', 'مقال + ملخّص فيديو', 'Makale + video özet'), t3('Interviews d’intervenants', 'Speaker interviews', 'حوارات مع المتدخّلين', 'Konuşmacı söyleşileri')],
      who: t3('Organisateurs, incubateurs', 'Organisers, incubators', 'منظّمون، حاضنات', 'Organizatörler, kuluçka merkezleri') },
  ];
  const RULES = [
    t3('Tout contenu financé est signalé « Partenariat ».', 'All paid content is labelled “Partnership”.', 'كل محتوى ممول يحمل إشارة «شراكة».', 'Ücretli tüm içerikler “İş birliği” olarak etiketlenir.'),
    t3('La rédaction décide seule de ses articles d’information.', 'The newsroom alone decides its news stories.', 'هيئة التحرير وحدها تقرّر مقالاتها الإخبارية.', 'Haber içeriklerine yalnızca yazı ekibi karar verir.'),
    t3('Chaque chiffre est sourcé ; aucune fausse citation, aucune fausse image.', 'Every figure is sourced; no fake quotes, no fake images.', 'كل رقم موثّق المصدر؛ لا اقتباسات مزيفة ولا صور مزيفة.', 'Her rakamın kaynağı var; sahte alıntı yok, sahte görsel yok.'),
    t3('L’usage de l’IA est encadré et relu par un humain.', 'AI use is supervised and checked by a human.', 'استعمال الذكاء الاصطناعي مؤطّر ويراجعه إنسان.', 'Yapay zekâ kullanımı denetlenir ve bir insan tarafından kontrol edilir.'),
  ];
  const FACTS = [
    [String(nArt), t3('articles publiés', 'stories published', 'مقالًا منشورًا', 'yayımlanmış haber')],
    ['4', t3('langues : FR · AR · EN · TR', 'languages: FR · AR · EN · TR', 'لغات: FR · AR · EN · TR', 'dil: FR · AR · EN · TR')],
    ['8', t3('rubriques', 'sections', 'أقسام', 'bölüm')],
    ['3', t3('formats : texte, vidéo, audio', 'formats: text, video, audio', 'صيغ: نص، فيديو، صوت', 'format: metin, video, ses')],
  ];
  const mail = `mailto:${site.email || 'contact@povtech.org'}?subject=POV%20Tech%20-%20Partenariat`;
  const offerCard = o => `<article class="pt-offer" id="offre-${o.key}"><span class="pt-ic">${ic}${o.icon}</svg></span>${T('h3', o.title)}${T('p', o.desc)}
        <ul>${o.inc.map(x => T('li', x)).join('')}</ul>
        <div class="pt-who">${T('span', t3('Pour', 'For', 'لـ', 'Kimler için'), 'class="pt-who-k"')} ${T('span', o.who)}</div>
        ${T('div', t3('Tarif sur devis', 'Price on request', 'السعر حسب الطلب', 'Fiyat teklif üzerine'), 'class="pt-price"')}</article>`;
  const facts = `<div class="pt-facts">${FACTS.map(([n, l]) => `<div><b dir="ltr">${n}</b>${T('span', l)}</div>`).join('')}</div>`;
  const body = `    <section class="gt-hero pt-hero"><div class="wrap">
      ${T('div', t3('Partenaires · ONG · Entreprises', 'Partners · NGOs · Companies', 'الشركاء · المنظمات · الشركات', 'Ortaklar · STK’lar · Şirketler'), 'class="eyebrow"')}
      ${T('h1', t3('Racontons ensemble la tech qui change l’Afrique.', 'Let’s tell the story of the tech changing Africa, together.', 'لنروِ معًا قصة التكنولوجيا التي تغيّر إفريقيا.', 'Afrika’yı değiştiren teknolojiyi birlikte anlatalım.'))}
      ${T('p', t3('POV Tech est un média tech né à Tunis, publié en quatre langues et tourné vers l’Afrique et la Türkiye. Nous proposons aux ONG, bailleurs et entreprises des formats éditoriaux clairs, signalés et mesurés.', 'POV Tech is a tech media outlet born in Tunis, published in four languages and focused on Africa and Türkiye. We offer NGOs, funders and companies clear, labelled and measured editorial formats.', 'POV Tech وسيلة إعلام تقنية وُلدت في تونس، تصدر بأربع لغات وتتّجه نحو إفريقيا وتركيا. نقترح على المنظمات والمانحين والشركات صيغًا تحريرية واضحة ومُعلَنة وقابلة للقياس.', 'POV Tech, Tunus’ta doğmuş, dört dilde yayımlanan ve Afrika ile Türkiye’ye odaklanan bir teknoloji medyası. STK’lara, fon sağlayıcılara ve şirketlere net, etiketli ve ölçülebilir editoryal formatlar sunuyoruz.'), 'class="hero-copy"')}
      <div class="pt-hero-cta">${T('a', t3('Parler d’un partenariat →', 'Discuss a partnership →', 'لنتحدث عن شراكة ←', 'Ortaklık için görüşelim →'), `class="btn btn-primary" href="${mail}"`)}${T('a', t3('Voir le media kit (à imprimer en PDF)', 'View the media kit (print to PDF)', 'الملف الإعلامي (للطباعة بصيغة PDF)', 'Medya kitini görüntüle (PDF olarak yazdır)'), 'class="btn pt-ghost" href="media-kit.html" target="_blank" rel="noopener"')}${T('a', t3('English version', 'English version', 'النسخة الإنجليزية', 'İngilizce sürüm'), 'class="pt-alt" href="media-kit-en.html" target="_blank" rel="noopener"')}</div>
      ${facts}
    </div></section>
    <section class="section pt-offers-wrap"><div class="wrap">
      <div class="section-head"><div>${T('div', t3('Nos offres', 'What we offer', 'عروضنا', 'Tekliflerimiz'), 'class="kicker"')}${T('h2', t3('Six façons de travailler avec nous', 'Six ways to work with us', 'ست طرق للعمل معنا', 'Bizimle çalışmanın altı yolu'))}</div></div>
      <div class="pt-offers">${OFFERS.map(offerCard).join('')}</div>
    </div></section>
    <section class="section pt-rules-wrap"><div class="wrap pt-rules">
      <div>${T('div', t3('Notre charte', 'Our charter', 'ميثاقنا', 'İlkelerimiz'), 'class="kicker"')}${T('h2', t3('Un partenaire, pas un annonceur déguisé.', 'A partner, not a disguised advertiser.', 'شريك، لا معلن متخفٍّ.', 'Gizli bir reklamveren değil, bir ortak.'))}
        ${T('p', t3('Notre crédibilité est ce que vous achetez. Elle repose sur quatre règles que nous appliquons à chaque partenariat.', 'Our credibility is what you are buying. It rests on four rules we apply to every partnership.', 'مصداقيتنا هي ما تستثمرون فيه، وهي تقوم على أربع قواعد نطبّقها في كل شراكة.', 'Satın aldığınız şey güvenilirliğimiz. Her ortaklıkta uyguladığımız dört kurala dayanır.'))}</div>
      <ol>${RULES.map(r => T('li', r)).join('')}</ol>
    </div></section>
    <section class="section pt-steps-wrap"><div class="wrap">
      <div class="section-head"><div>${T('div', t3('Comment ça se passe', 'How it works', 'كيف نعمل', 'Nasıl işliyor'), 'class="kicker"')}${T('h2', t3('De l’idée à la publication en 4 étapes', 'From idea to publication in 4 steps', 'من الفكرة إلى النشر في 4 مراحل', 'Fikirden yayına 4 adım'))}</div></div>
      <div class="pt-steps">${[
        [t3('Échange', 'Call', 'نقاش', 'Görüşme'), t3('Vos objectifs, vos publics, votre calendrier.', 'Your goals, audiences and timeline.', 'أهدافكم وجمهوركم وجدولكم الزمني.', 'Hedefleriniz, kitleniz, takviminiz.')],
        [t3('Proposition', 'Proposal', 'مقترح', 'Teklif'), t3('Format, sujets, budget et indicateurs, sous 5 jours.', 'Format, topics, budget and metrics, within 5 days.', 'الصيغة والمواضيع والميزانية والمؤشرات، خلال 5 أيام.', '5 gün içinde format, konular, bütçe ve göstergeler.')],
        [t3('Production', 'Production', 'إنتاج', 'Prodüksiyon'), t3('Tournage, écriture et traduction en 4 langues.', 'Filming, writing and translation into 4 languages.', 'تصوير وكتابة وترجمة إلى 4 لغات.', 'Çekim, yazım ve 4 dile çeviri.')],
        [t3('Bilan', 'Report', 'حصيلة', 'Rapor'), t3('Diffusion, puis rapport d’audience et de résultats.', 'Publication, then an audience and results report.', 'النشر ثم تقرير عن الجمهور والنتائج.', 'Yayın, ardından izleyici ve sonuç raporu.')],
      ].map(([h, p], i) => `<div class="pt-step"><b dir="ltr">0${i + 1}</b>${T('h3', h)}${T('p', p)}</div>`).join('')}</div>
    </div></section>
    <section class="section gt-partner-wrap"><div class="wrap"><div class="gt-partner pt-final">
      <div>${T('div', t3('Contact', 'Contact', 'اتصل بنا', 'İletişim'), 'class="kicker"')}
        ${T('h2', t3('Un projet, une idée de série, un événement ?', 'A project, a series idea, an event?', 'مشروع، فكرة سلسلة، فعالية؟', 'Bir proje, bir seri fikri, bir etkinlik?'))}
        <p dir="ltr" class="pt-contact">contact@povtech.org</p></div>
      ${T('a', t3('Écrire à la rédaction →', 'Email the newsroom →', 'راسل هيئة التحرير ←', 'Yazı ekibine yazın →'), `class="btn btn-primary" href="${mail}"`)}
    </div></div></section>`;
  write('partenaires.html', layout({ file: 'partenaires.html', title: t3('Partenaires — POV Tech', 'Partners — POV Tech', 'الشركاء — POV Tech', 'Ortaklar — POV Tech'),
    desc: t3('Séries sponsorisées, parrainage de rubrique, contenu de marque, dossiers data, production vidéo et événements : travailler avec POV Tech.', 'Sponsored series, section sponsorship, branded content, data reports, video production and events: working with POV Tech.', 'سلاسل برعاية ورعاية الأقسام ومحتوى العلامات وملفات البيانات وإنتاج الفيديو والفعاليات: العمل مع POV Tech.', 'Sponsorlu seriler, bölüm sponsorluğu, marka içeriği, veri dosyaları, video prodüksiyon ve etkinlikler: POV Tech ile çalışmak.'),
    body }));

  // printable media kit (2 A4 pages), one file per language: media-kit.html (FR) and media-kit-en.html
  const plain = (x, l) => (typeof x === 'string' ? x : x[l] || x.fr);
  for (const l of ['fr', 'en']) {
    const P = x => esc(plain(x, l));
    const kit = `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><title>POV Tech — Media kit</title><meta name="robots" content="noindex">
<link rel="stylesheet" href="assets/site.css"><style>
@page{size:A4;margin:0}body{margin:0;background:#fff;color:#0B132B;font-family:Inter,sans-serif}.mk{width:210mm;height:297mm;box-sizing:border-box;padding:16mm 16mm 12mm;position:relative;overflow:hidden;page-break-after:always}
.mk-dark{background:#0B132B;color:#fff}.mk h1{font-size:34pt;line-height:1.05;margin:14mm 0 6mm;letter-spacing:-.02em}.mk h2{font-size:15pt;margin:0 0 4mm}.mk p{font-size:10.5pt;line-height:1.5;margin:0 0 3mm}
.mk-logo{height:13mm}.mk-k{font-size:8.5pt;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#D8FF48}.mk-lead{font-size:12pt;color:#cfd8ea;max-width:150mm}
.mk-facts{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin:10mm 0}.mk-facts div{border:1px solid rgba(255,255,255,.18);border-radius:4mm;padding:5mm}.mk-facts b{display:block;font-size:24pt;color:#55E3EB}.mk-facts span{font-size:9pt;color:#cfd8ea}
.mk-cols{display:grid;grid-template-columns:1fr 1fr;gap:8mm}.mk-tags{display:flex;flex-wrap:wrap;gap:2mm}.mk-tags span{font-size:8.5pt;padding:1.5mm 3mm;border-radius:10mm;background:rgba(255,255,255,.1)}
.mk-off{display:grid;grid-template-columns:1fr 1fr;gap:5mm}.mk-off div{border:1px solid #dfe5ef;border-radius:4mm;padding:5mm}.mk-off h3{font-size:11.5pt;margin:0 0 2mm}.mk-off p{font-size:9pt;margin:0 0 2mm;color:#3c4a5c}.mk-off small{font-size:8pt;color:#07899D;font-weight:700}
.mk-rules{margin:7mm 0 0;padding:5mm 6mm;background:#F5F7FB;border-radius:4mm}.mk-rules li{font-size:9.5pt;margin:1mm 0}.mk-foot{position:absolute;left:16mm;right:16mm;bottom:10mm;display:flex;justify-content:space-between;font-size:9pt;color:#6b7a8c}
.mk-dark .mk-foot{color:#9fb0c8}</style></head><body>
<section class="mk mk-dark"><img class="mk-logo" src="assets/logo/pov-tech-logo-on-dark.svg" alt="POV Tech">
<h1>${P(t3('Le média tech multilingue de Tunis vers l’Afrique.', 'The multilingual tech media from Tunis to Africa.', '', ''))}</h1>
<p class="mk-lead">${P(t3('Actualités, enquêtes data, vidéos courtes et audio en français, arabe, anglais et turc. Priorités : GreenTech, télécoms, fintech et le corridor Türkiye ↔ Afrique.', 'News, data investigations, short videos and audio in French, Arabic, English and Turkish. Priorities: GreenTech, telecoms, fintech and the Türkiye ↔ Africa corridor.', '', ''))}</p>
<div class="mk-facts">${FACTS.map(([n, lab]) => `<div><b>${n}</b><span>${P(lab)}</span></div>`).join('')}</div>
<div class="mk-cols"><div><div class="mk-k">${P(t3('Rubriques', 'Sections', '', ''))}</div><div class="mk-tags" style="margin-top:3mm">${['GreenTech', 'AI & DeepTech', 'Fintech', P(t3('Télécoms', 'Telecoms', '', '')), 'Smart Mobility', 'Auto / New Tech', 'Smart Devices', 'Türkiye ↔ Afrique'].map(x => `<span>${x}</span>`).join('')}</div></div>
<div><div class="mk-k">${P(t3('Formats', 'Formats', '', ''))}</div><div class="mk-tags" style="margin-top:3mm">${[t3('Articles', 'Articles', '', ''), t3('Enquêtes data', 'Data investigations', '', ''), t3('Vidéos « دقيقة Tech »', '“دقيقة Tech” videos', '', ''), t3('Audio', 'Audio', '', ''), t3('Reportages', 'Field reports', '', ''), t3('Podcasts', 'Podcasts', '', '')].map(x => `<span>${P(x)}</span>`).join('')}</div></div></div>
<div style="margin-top:9mm" class="mk-cols"><div><div class="mk-k">${P(t3('Publics', 'Audiences', '', ''))}</div><p style="margin-top:3mm;color:#cfd8ea">${P(t3('Décideurs, entrepreneurs, étudiants et professionnels de la tech en Tunisie, au Maghreb, en Afrique francophone et dans la diaspora ; partenaires turcs intéressés par l’Afrique.', 'Decision-makers, entrepreneurs, students and tech professionals in Tunisia, the Maghreb, French-speaking Africa and the diaspora; Turkish partners interested in Africa.', '', ''))}</p></div>
<div><div class="mk-k">${P(t3('Diffusion', 'Distribution', '', ''))}</div><p style="margin-top:3mm;color:#cfd8ea">${P(t3('Site web, page Facebook POV, LinkedIn, newsletter. Statistiques d’audience détaillées fournies sur demande et dans chaque bilan de partenariat.', 'Website, POV Facebook page, LinkedIn, newsletter. Detailed audience statistics on request and in every partnership report.', '', ''))}</p></div></div>
<div class="mk-foot"><span>${esc(SITE_URL.replace(/^https?:\/\//, ''))}</span><span>1/2</span></div></section>
<section class="mk"><img class="mk-logo" src="assets/logo/pov-tech-logo-on-light.svg" alt="POV Tech">
<h2 style="margin-top:9mm;font-size:19pt">${P(t3('Six façons de travailler avec nous', 'Six ways to work with us', '', ''))}</h2>
<div class="mk-off">${OFFERS.map(o => `<div><h3>${P(o.title)}</h3><p>${P(o.desc)}</p><small>${P(t3('Pour', 'For', '', ''))} : ${P(o.who)} · ${P(t3('sur devis', 'price on request', '', ''))}</small></div>`).join('')}</div>
<div class="mk-rules"><b style="font-size:10.5pt">${P(t3('Notre charte', 'Our charter', '', ''))}</b><ul style="margin:2mm 0 0;padding-left:5mm">${RULES.map(r => `<li>${P(r)}</li>`).join('')}</ul></div>
<div style="margin-top:7mm"><b style="font-size:12pt">${P(t3('Contact', 'Contact', '', ''))}</b><p style="margin-top:2mm">${P(t3('Rédaction POV Tech', 'POV Tech newsroom', '', ''))} · contact@povtech.org</p></div>
<div class="mk-foot"><span>POV Tech · Tunis — Istanbul</span><span>2/2</span></div></section></body></html>`;
    fs.writeFileSync(path.join(OUT, l === 'fr' ? 'media-kit.html' : 'media-kit-en.html'), kit);
  }
}

// ---------------------------------------------------------------- hreflang
// One address per page, four languages: ?lang=en|ar|tr opens the page in that language (site.js).
{
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === 'admin' ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
  for (const f of walk(OUT)) {
    let s = fs.readFileSync(f, 'utf8');
    const m = s.match(/<link rel="canonical" href="([^"]+)">/);
    if (!m || s.includes('hreflang=')) continue;
    const u = m[1];
    const alt = [`<link rel="alternate" hreflang="fr" href="${u}">`, ...['en', 'ar', 'tr'].map(l => `<link rel="alternate" hreflang="${l}" href="${u}?lang=${l}">`), `<link rel="alternate" hreflang="x-default" href="${u}">`].join('\n  ');
    fs.writeFileSync(f, s.replace(m[0], m[0] + '\n  ' + alt));
  }
}

// ---------------------------------------------------------------- Turkish pass
// Adds data-tr* next to every data-ar* that has none (static pages and hard-coded strings),
// using the Turkish dictionary, and adds the TR button to the language switch.
{
  const TR_BTN = '<button type="button" data-set-lang="tr" lang="tr" aria-label="TR, Türkçe" aria-pressed="false">TR</button>';
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === 'admin' ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
  let missing = new Set();
  for (const f of walk(OUT)) {
    let s = fs.readFileSync(f, 'utf8');
    s = s.replace(/data-en(-html|-label|-ph|-alt)?="([^"]*)"(\s+data-ar\1="[^"]*")(?!\s+data-tr)/g, (m, suf = '', en, ar) => {
      const tr = TRD[en];
      if (tr === undefined && /[A-Za-z]/.test(en)) missing.add(en);
      return `data-en${suf}="${en}"${ar} data-tr${suf}="${tr ?? en}"`;
    });
    if (!s.includes('data-set-lang="tr"')) s = s.replace(/(<button type="button" data-set-lang="ar"[^>]*>[^<]*<\/button>)/g, TR_BTN + '$1');
    // language switch in the site's order: Arabic, French, English, Turkish (decision of 11 December 2026)
    s = s.replace(/(<div class="lang"[^>]*>)((?:<button type="button"[^>]*data-set-lang="[a-z]+"[^>]*>[^<]*<\/button>)+)(<\/div>)/g, (m, open, btns, close) => {
      const by = Object.fromEntries([...btns.matchAll(/<button type="button"[^>]*data-set-lang="([a-z]+)"[^>]*>[^<]*<\/button>/g)].map(b => [b[1], b[0]]));
      // Arabic is shown active until site.js applies the reader's saved choice
      const mark = (b, on) => b.replace(/ class="active"/, '').replace(/aria-pressed="(true|false)"/, `aria-pressed="${on}"`).replace('<button type="button"', on ? '<button type="button" class="active"' : '<button type="button"');
      return open + ['ar', 'fr', 'en', 'tr'].filter(l => by[l]).map(l => mark(by[l], l === 'ar')).join('') + close;
    });
    fs.writeFileSync(f, s);
  }
  if (missing.size) console.log(`Turkish: ${missing.size} strings fall back to English:`, [...missing].slice(0, 8).join(' | '));
}
