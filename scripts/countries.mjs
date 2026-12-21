// African countries: names in 4 languages and detection of the stories that mention them.
// Shared by scripts/map-index.mjs (Africa map) and build.mjs (one page per country).

// ISO code: [fr, en, ar, tr, extra words that point to the country (cities, adjectives)]
export const C = {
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


const LANGS = ['fr', 'en', 'ar', 'tr'];
const pick = (o, l, k) => (l === 'fr' ? o[k] : o[l]?.[k]) || (l === 'tr' ? o.en?.[k] : '') || o[k] || '';

/** { ISO: [articles that mention the country] }, in the order of `articles` */
export function coverage(articles) {
  const cov = {};
  for (const a of articles) {
    const parts = l => [pick(a, l, 'title'), pick(a, l, 'summary'), String(pick(a, l, 'body')).replace(/```[\s\S]*?```/g, ' ')];
    for (const iso of countriesIn(LANGS.flatMap(parts), LANGS.filter(l => l !== 'tr').flatMap(parts))) (cov[iso] ||= []).push(a);
  }
  return cov;
}

/** A country gets its own page (pays-<iso>.html) from this many published stories. */
export const COUNTRY_MIN = 5;

/** Mentions of each country in one piece of text (all languages joined). */
// "mali" is also the Turkish word for "financial": Mali is looked for in the other languages only
const NOT_IN_TURKISH = new Set(['ML']);
export function countriesIn(textParts, partsWithoutTurkish = textParts) {
  const text = norm(textParts.filter(Boolean).join(' \n ')), noTr = norm(partsWithoutTurkish.filter(Boolean).join(' \n '));
  return Object.keys(C).filter(iso => mentions(NOT_IN_TURKISH.has(iso) ? noTr : text, iso));
}

/**
 * What is new about each country: published stories, "Tech du jour" items and videos dated within the
 * last `days` days. { ISO: [{ id, k: 'a'|'f'|'v', d: 'YYYY-MM-DD', t: {fr,en,ar,tr}, h: 'relative link' }] }, newest first.
 */
export function recentByCountry({ articles = [], flashDays = [], episodes = [], days = 7, today = new Date() }) {
  const from = new Date(today.getTime() - days * 864e5).toISOString().slice(0, 10);
  const tri = (o, k) => ({ fr: o[k] || '', en: o.en?.[k] || o[k] || '', ar: o.ar?.[k] || o[k] || '', tr: o.tr?.[k] || o.en?.[k] || o[k] || '' });
  const items = [];
  for (const a of articles) if (String(a.date).slice(0, 10) >= from)
    items.push({ id: 'a:' + a.slug, k: 'a', d: String(a.date).slice(0, 10), t: tri(a, 'title'), h: `articles/${a.slug}.html`,
      text: l => [pick(a, l, 'title'), pick(a, l, 'summary'), String(pick(a, l, 'body')).replace(/```[\s\S]*?```/g, ' ')] });
  for (const day of flashDays) if (String(day.date) >= from) for (const it of day.items || [])
    items.push({ id: `f:${day.date}-${it.id}`, k: 'f', d: String(day.date), t: tri(it, 'title'), h: `flash.html#f-${day.date}-${it.id}`,
      text: l => [pick(it, l, 'title'), pick(it, l, 'summary')] });
  for (const e of episodes) if (String(e.date).slice(0, 10) >= from)
    items.push({ id: 'v:' + e.slug, k: 'v', d: String(e.date).slice(0, 10), t: tri(e, 'title'), h: `episodes.html#ep-${e.slug}`,
      text: l => [pick(e, l, 'title'), pick(e, l, 'description')] });
  const out = {};
  for (const it of items.sort((a, b) => b.d.localeCompare(a.d))) {
    const { text, ...rest } = it;
    for (const iso of countriesIn(LANGS.flatMap(text), LANGS.filter(l => l !== 'tr').flatMap(text))) (out[iso] ||= []).push(rest);
  }
  return out;
}
