// Interactive Africa map on the home page: builds _site/assets/map-index.json.
// For each African country: its name in 4 languages, and the published POV Tech stories that mention it.
// Run after build.mjs.
import fs from 'node:fs';
import path from 'node:path';

const OUT = '_site';
const LANGS = ['fr', 'en', 'ar', 'tr'];

// ISO code: [fr, en, ar, tr, extra words that point to the country (cities, adjectives)]
const C = {
  DZ: ['Algérie', 'Algeria', 'الجزائر', 'Cezayir', ['algerien', 'algerian', 'alger', 'algiers']],
  AO: ['Angola', 'Angola', 'أنغولا', 'Angola', ['luanda']],
  BJ: ['Bénin', 'Benin', 'بنين', 'Benin', ['cotonou']],
  BW: ['Botswana', 'Botswana', 'بوتسوانا', 'Botsvana', ['gaborone']],
  BF: ['Burkina Faso', 'Burkina Faso', 'بوركينا فاسو', 'Burkina Faso', ['ouagadougou']],
  BI: ['Burundi', 'Burundi', 'بوروندي', 'Burundi', []],
  CV: ['Cap-Vert', 'Cabo Verde', 'الرأس الأخضر', 'Yeşil Burun Adaları', ['cap vert', 'cape verde']],
  CM: ['Cameroun', 'Cameroon', 'الكاميرون', 'Kamerun', ['douala', 'yaounde', 'camerounais']],
  CF: ['Centrafrique', 'Central African Republic', 'أفريقيا الوسطى', 'Orta Afrika Cumhuriyeti', ['centrafricain', 'bangui']],
  TD: ['Tchad', 'Chad', 'تشاد', 'Çad', ['ndjamena', 'n djamena']],
  KM: ['Comores', 'Comoros', 'جزر القمر', 'Komorlar', []],
  CG: ['Congo', 'Republic of the Congo', 'الكونغو', 'Kongo Cumhuriyeti', ['brazzaville', 'congo-brazzaville']],
  CD: ['RD Congo', 'DR Congo', 'الكونغو الديمقراطية', 'Kongo Demokratik Cumhuriyeti', ['rdc', 'drc', 'kinshasa', 'republique democratique du congo', 'democratic republic of the congo']],
  CI: ['Côte d’Ivoire', 'Côte d’Ivoire', 'ساحل العاج', 'Fildişi Sahili', ['ivoirien', 'ivory coast', 'abidjan', 'كوت ديفوار']],
  DJ: ['Djibouti', 'Djibouti', 'جيبوتي', 'Cibuti', []],
  EG: ['Égypte', 'Egypt', 'مصر', 'Mısır', ['egyptien', 'egyptian', 'le caire', 'cairo', 'القاهرة']],
  GQ: ['Guinée équatoriale', 'Equatorial Guinea', 'غينيا الاستوائية', 'Ekvator Ginesi', []],
  ER: ['Érythrée', 'Eritrea', 'إريتريا', 'Eritre', []],
  SZ: ['Eswatini', 'Eswatini', 'إسواتيني', 'Esvatini', []],
  ET: ['Éthiopie', 'Ethiopia', 'إثيوبيا', 'Etiyopya', ['ethiopien', 'ethiopian', 'addis', 'اثيوبيا']],
  GA: ['Gabon', 'Gabon', 'الغابون', 'Gabon', ['libreville']],
  GM: ['Gambie', 'Gambia', 'غامبيا', 'Gambiya', []],
  GH: ['Ghana', 'Ghana', 'غانا', 'Gana', ['accra', 'ghaneen', 'ghanaian']],
  GN: ['Guinée', 'Guinea', 'غينيا', 'Gine', ['conakry']],
  GW: ['Guinée-Bissau', 'Guinea-Bissau', 'غينيا بيساو', 'Gine-Bissau', []],
  KE: ['Kenya', 'Kenya', 'كينيا', 'Kenya', ['nairobi', 'kenyan', 'kenyan']],
  LS: ['Lesotho', 'Lesotho', 'ليسوتو', 'Lesotho', []],
  LR: ['Libéria', 'Liberia', 'ليبيريا', 'Liberya', ['monrovia']],
  LY: ['Libye', 'Libya', 'ليبيا', 'Libya', ['libyen', 'libyan', 'tripoli', 'طرابلس']],
  MG: ['Madagascar', 'Madagascar', 'مدغشقر', 'Madagaskar', ['malgache', 'antananarivo']],
  MW: ['Malawi', 'Malawi', 'مالاوي', 'Malavi', []],
  ML: ['Mali', 'Mali', 'مالي', 'Mali', ['malien', 'bamako']],
  MR: ['Mauritanie', 'Mauritania', 'موريتانيا', 'Moritanya', ['nouakchott']],
  MU: ['Maurice', 'Mauritius', 'موريشيوس', 'Mauritius', ['ile maurice']],
  MA: ['Maroc', 'Morocco', 'المغرب', 'Fas', ['marocain', 'moroccan', 'casablanca', 'rabat']],
  MZ: ['Mozambique', 'Mozambique', 'موزمبيق', 'Mozambik', ['maputo']],
  NA: ['Namibie', 'Namibia', 'ناميبيا', 'Namibya', ['windhoek']],
  NE: ['Niger', 'Niger', 'النيجر', 'Nijer', ['niamey', 'nigerien']],
  NG: ['Nigeria', 'Nigeria', 'نيجيريا', 'Nijerya', ['nigerian', 'nigerian', 'lagos', 'abuja']],
  RW: ['Rwanda', 'Rwanda', 'رواندا', 'Ruanda', ['kigali', 'rwandais', 'rwandan']],
  ST: ['Sao Tomé-et-Principe', 'São Tomé and Príncipe', 'ساو تومي وبرينسيب', 'São Tomé ve Príncipe', ['sao tome']],
  SN: ['Sénégal', 'Senegal', 'السنغال', 'Senegal', ['dakar', 'senegalais', 'senegalese']],
  SC: ['Seychelles', 'Seychelles', 'سيشل', 'Seyşeller', []],
  SL: ['Sierra Leone', 'Sierra Leone', 'سيراليون', 'Sierra Leone', ['freetown']],
  SO: ['Somalie', 'Somalia', 'الصومال', 'Somali', ['mogadiscio', 'mogadishu']],
  ZA: ['Afrique du Sud', 'South Africa', 'جنوب أفريقيا', 'Güney Afrika', ['sud-africain', 'south african', 'johannesburg', 'cape town', 'le cap', 'jo burg', 'جنوب إفريقيا']],
  SS: ['Soudan du Sud', 'South Sudan', 'جنوب السودان', 'Güney Sudan', ['juba']],
  SD: ['Soudan', 'Sudan', 'السودان', 'Sudan', ['khartoum']],
  TZ: ['Tanzanie', 'Tanzania', 'تنزانيا', 'Tanzanya', ['dar es salaam', 'tanzanien']],
  TG: ['Togo', 'Togo', 'توغو', 'Togo', ['lome', 'togolais']],
  TN: ['Tunisie', 'Tunisia', 'تونس', 'Tunus', ['tunisien', 'tunisian', 'tunis', 'sfax', 'sousse', 'jerid', 'djerba']],
  UG: ['Ouganda', 'Uganda', 'أوغندا', 'Uganda', ['kampala', 'ougandais', 'ugandan']],
  ZM: ['Zambie', 'Zambia', 'زامبيا', 'Zambiya', ['lusaka']],
  ZW: ['Zimbabwe', 'Zimbabwe', 'زيمبابوي', 'Zimbabve', ['harare']],
};
// words that would match by mistake: Arabic "مالي" also means "financial", "المغرب" also the Maghreb region
const AR_SKIP = new Set(['ML']);
const NOT_BEFORE = { SD: /(?:du|south|guney|جنوب)\s*$/, GN: null };
const NOT_AFTER = { GN: /^[\s-]*(?:bissau|equatoriale|equatorial|بيساو|الاستوائية)/, NE: /^ia/ };

const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[’'`]/g, ' ').replace(/[إأآ]/g, 'ا').replace(/\s+/g, ' ');
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const terms = {};
for (const [iso, [fr, en, ar, tr, extra]] of Object.entries(C)) {
  const latin = [fr, en, tr, ...extra.filter(w => !/[؀-ۿ]/.test(w))].map(norm);
  const arabic = [ar, ...extra.filter(w => /[؀-ۿ]/.test(w))].map(norm).filter(() => !AR_SKIP.has(iso));
  terms[iso] = { latin: [...new Set(latin)], arabic: [...new Set(arabic)] };
}
function mentions(text, iso) {
  const t = terms[iso];
  for (const w of t.latin) {
    const re = new RegExp(`(?<![a-z0-9])${esc(w)}(?![a-z0-9])`, 'g');
    for (const m of text.matchAll(re)) {
      const before = text.slice(Math.max(0, m.index - 12), m.index), after = text.slice(m.index + w.length, m.index + w.length + 14);
      if (NOT_BEFORE[iso]?.test(before) || NOT_AFTER[iso]?.test(after)) continue;
      return true;
    }
  }
  for (const w of t.arabic) {
    let k = text.indexOf(w);
    while (k >= 0) {
      const before = text.slice(Math.max(0, k - 8), k), after = text.slice(k + w.length, k + w.length + 12);
      if (!(NOT_BEFORE[iso]?.test(before) || NOT_AFTER[iso]?.test(after))) return true;
      k = text.indexOf(w, k + 1);
    }
  }
  return false;
}

const read = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.json')).map(f => ({ slug: f.replace(/\.json$/, ''), ...JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) })) : [];
const pick = (o, l, k) => (l === 'fr' ? o[k] : o[l]?.[k]) || (l === 'tr' ? o.en?.[k] : '') || o[k] || '';
const articles = read('content/articles').filter(a => a.status === 'published')
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));

const cov = {};
for (const a of articles) {
  const text = norm(LANGS.flatMap(l => [pick(a, l, 'title'), pick(a, l, 'summary'), String(pick(a, l, 'body')).replace(/```[\s\S]*?```/g, ' ')]).join(' \n '));
  for (const iso of Object.keys(C)) if (mentions(text, iso)) {
    (cov[iso] ||= []).push({ s: a.slug, d: String(a.date).slice(0, 10), v: a.vertical || 'other', t: Object.fromEntries(LANGS.map(l => [l, pick(a, l, 'title')])) });
  }
}
const names = Object.fromEntries(Object.entries(C).map(([iso, v]) => [iso, { fr: v[0], en: v[1], ar: v[2], tr: v[3] }]));
const out = { built: new Date().toISOString().slice(0, 10), names, cov: Object.fromEntries(Object.entries(cov).map(([k, v]) => [k, { n: v.length, a: v.slice(0, 3) }])) };
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/map-index.json'), JSON.stringify(out));
console.log(`Map index: ${Object.keys(cov).length} countries covered — ` + Object.entries(cov).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => `${k} ${v.length}`).join(', '));
