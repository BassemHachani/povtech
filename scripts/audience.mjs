// Audience measurement and newsletter notice, from Réglages → Contact et réseaux sociaux (content/settings/site.json).
// - analytics_cloudflare_token: adds the Cloudflare Web Analytics beacon to every page (no cookies).
// - analytics_goatcounter: adds the GoatCounter counter to every page (no cookies).
// - On the legal pages, adds a paragraph that says which counter is used and, when Brevo is set, how
//   newsletter addresses are handled, in the language of each page.
// Nothing is added while the settings are empty. Runs after the language pages, before cache-bust.
import fs from 'node:fs';
import path from 'node:path';

const OUT = process.argv[2] || '_site';
const site = JSON.parse(fs.readFileSync('content/settings/site.json', 'utf8'));
const cf = String(site.analytics_cloudflare_token || '').trim();
const gc = String(site.analytics_goatcounter || '').trim().toLowerCase();
const brevo = String(site.newsletter_form_action || '').trim();

if (cf && !/^[0-9a-f]{32}$/i.test(cf)) throw new Error('analytics_cloudflare_token: expected 32 hexadecimal characters');
if (gc && !/^[a-z0-9-]{2,50}$/.test(gc)) throw new Error('analytics_goatcounter: expected the code only, e.g. povtech');
if (brevo && !/^https:\/\/[^\s"<>]+$/.test(brevo)) throw new Error('newsletter_form_action: expected an https:// address');

let tags = '';
if (cf) tags += `\n  <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${cf}"}'></script>`;
if (gc) tags += `\n  <script data-goatcounter="https://${gc}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`;

const tool = cf ? 'Cloudflare Web Analytics' : gc ? 'GoatCounter' : '';
const T = {
  audience: {
    fr: `Mesure d’audience : nous comptons les visites avec ${tool}, sans cookies et sans suivi d’une personne d’un site à l’autre. Seuls des chiffres globaux sont conservés (pages vues, pays, type d’appareil, site d’origine).`,
    en: `Audience measurement: we count visits with ${tool}, without cookies and without tracking anyone across sites. Only aggregate figures are kept (page views, country, device type, referring site).`,
    ar: `قياس الجمهور: نحتسب الزيارات بواسطة ${tool}، دون ملفات تعريف ارتباط ودون تتبّع أيّ شخص من موقع إلى آخر. لا نحتفظ إلا بأرقام إجمالية (الصفحات المشاهدة، البلد، نوع الجهاز، الموقع المُحيل).`,
    tr: `Ziyaretçi ölçümü: ziyaretleri ${tool} ile, çerez kullanmadan ve kimseyi siteler arasında izlemeden sayıyoruz. Yalnızca toplu rakamlar tutulur (sayfa görüntüleme, ülke, cihaz türü, yönlendiren site).`,
  },
  newsletter: {
    fr: 'Newsletter : votre adresse e-mail est enregistrée chez Brevo, notre prestataire d’envoi, après votre confirmation. Elle sert uniquement à vous envoyer la newsletter ; chaque envoi contient un lien de désinscription.',
    en: 'Newsletter: your email address is stored with Brevo, our sending provider, after you confirm it. It is used only to send you the newsletter; every issue includes an unsubscribe link.',
    ar: 'النشرة البريدية: يُحفظ بريدك الإلكتروني لدى Brevo، مزوّد الإرسال الذي نتعامل معه، بعد تأكيدك. ولا يُستخدم إلا لإرسال النشرة إليك، وتتضمّن كل رسالة رابطًا لإلغاء الاشتراك.',
    tr: 'Bülten: e-posta adresiniz, onayınızdan sonra gönderim hizmeti sağlayıcımız Brevo’da saklanır. Yalnızca size bülteni göndermek için kullanılır; her gönderide abonelikten çıkma bağlantısı bulunur.',
  },
};
const para = (k, lang) => {
  const attrs = ['fr', 'en', 'ar', 'tr'].map(l => `data-${l}="${T[k][l].replace(/"/g, '&quot;')}"`).join(' ');
  return `<p ${attrs}>${T[k][lang] || T[k].fr}</p>`;
};

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (['admin', 'pagefind'].includes(e.name) ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
let pages = 0, legal = 0;
for (const file of walk(OUT)) {
  let s = fs.readFileSync(file, 'utf8');
  const t0 = s;
  if (tags && !s.includes('cloudflareinsights.com/beacon') && !s.includes('data-goatcounter')) s = s.replace(/<\/head>/i, `${tags}\n</head>`);
  if (path.basename(file) === 'mentions-legales.html' && (tool || brevo)) {
    const lang = (s.match(/<html[^>]*\blang="([a-z]{2})/i) || [])[1] || 'fr';
    const extra = (tool ? para('audience', lang) : '') + (brevo ? para('newsletter', lang) : '');
    // after the "Cookies" paragraph (the last </p> following the Cookies heading)
    const m = s.match(/<h2[^>]*data-fr="Cookies"[^>]*>[\s\S]*?<\/p>/);
    if (m) { s = s.replace(m[0], m[0] + extra); legal++; }
  }
  if (s !== t0) { fs.writeFileSync(file, s); pages++; }
}
console.log(`Audience: ${tool || 'no counter'}${brevo ? ' + Brevo newsletter' : ''}; ${pages} pages updated, ${legal} legal pages.`);
