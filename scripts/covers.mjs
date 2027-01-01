// Article covers: real photos composed with the article title, in the colour of the article's pillar.
// Run after build.mjs (npm run build); writes _site/assets/uploads/covers/<slug>.jpg.
// Photos are Freepik images (free licence) downloaded at build time, or photos already in src/assets/uploads.
// If a photo cannot be downloaded, the cover is still drawn, on a plain night-blue ground.
// `node scripts/covers.mjs src` refreshes the copies committed in src (shown if this build step ever fails).
// To add a cover for a new article, add an entry to COVERS below (key = the article's file name).
// Each cover is drawn in 4 languages (slug.jpg, slug-en.jpg, slug-ar.jpg, slug-tr.jpg): add the French texts of a new cover to COVER_I18N.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import opentype from 'opentype.js';

const OUT = process.argv[2] || '_site';
const W = 1600, H = 1000;
const C = { night: '#0b132b', night2: '#111e3c', mist: '#bfc9dc', white: '#ffffff' };
// same colours as the pillar tags of the site (src/assets/site.css)
const ACCENT = { ai: '#55e3eb', fintech: '#d8ff48', green: '#3ddc97', mobility: '#ffb547', auto: '#a78bfa', telecom: '#4c8dff', devices: '#ff7ad9', corridor: '#ff5a5f', other: '#55e3eb' };
const PILLAR = { ai: 'IA & DeepTech', fintech: 'Fintech', green: 'GreenTech', mobility: 'Smart Mobility', auto: 'Auto / New Tech', telecom: 'Télécoms', devices: 'Smart Devices', corridor: 'Türkiye ↔ Afrique', other: 'Tech' };

const here = path.dirname(new URL(import.meta.url).pathname);
const font = f => opentype.loadSync(path.join(here, 'fonts', f));
const F = { display: font('InterDisplay-ExtraBold.otf'), bold: font('Inter-Bold.otf'), semi: font('Inter-SemiBold.otf') };
// Arabic: IBM Plex Sans Arabic (shaped by opentype.js); Latin words and figures inside Arabic text stay in Inter.
const FA = { bold: font('IBMPlexSansArabic-Bold.woff'), semi: font('IBMPlexSansArabic-SemiBold.woff') };
const LOGO = (() => { const s = fs.readFileSync(path.join(here, '../src/assets/logo/pov-tech-logo-on-dark.svg'), 'utf8'); return s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>')); })();

// ---------- languages: one cover per language (slug.jpg = French, slug-en.jpg, slug-ar.jpg, slug-tr.jpg) ----------
const LANGS = ['fr', 'en', 'ar', 'tr'];
const PILLAR_I18N = {
  en: { ai: 'AI & DeepTech', fintech: 'Fintech', green: 'GreenTech', mobility: 'Smart Mobility', auto: 'Auto / New Tech', telecom: 'Telecoms', devices: 'Smart Devices', corridor: 'Türkiye ↔ Africa', other: 'Tech' },
  ar: { ai: 'الذكاء الاصطناعي', fintech: 'التكنولوجيا المالية', green: 'التكنولوجيا الخضراء', mobility: 'التنقل الذكي', auto: 'السيارات والتقنيات الحديثة', telecom: 'الاتصالات', devices: 'الأجهزة الذكية', corridor: 'تركيا ↔ إفريقيا', other: 'تكنولوجيا' },
  tr: { ai: 'Yapay Zekâ & DeepTech', fintech: 'Fintek', green: 'GreenTech', mobility: 'Akıllı Ulaşım', auto: 'Otomotiv / Yeni Teknoloji', telecom: 'Telekom', devices: 'Akıllı Cihazlar', corridor: 'Türkiye ↔ Afrika', other: 'Teknoloji' },
};
const KIND_I18N = {
  Article: ['Article', 'مقال', 'Makale'], Analyse: ['Analysis', 'تحليل', 'Analiz'], Guide: ['Guide', 'دليل', 'Rehber'],
  Portrait: ['Profile', 'بورتريه', 'Portre'], 'Enquête': ['Investigation', 'تحقيق', 'Araştırma'], 'Décryptage': ['Explainer', 'قراءة معمّقة', 'Açıklayıcı'],
  Reportage: ['Field report', 'ريبورتاج', 'Röportaj'], Interview: ['Interview', 'حوار', 'Söyleşi'], 'Vidéo courte': ['Short video', 'فيديو قصير', 'Kısa video'], Podcast: ['Podcast', 'بودكاست', 'Podcast'],
};
const TAGLINE = { fr: 'le point de vue technologique', en: 'the tech point of view', ar: 'وجهة نظر تقنية', tr: 'teknolojiye bakış açısı' };
const CREDIT = { fr: ['Photo : Freepik', 'Photos : Freepik', 'Photos : Freepik, POV Tech'], en: ['Photo: Freepik', 'Photos: Freepik', 'Photos: Freepik, POV Tech'], ar: ['صورة Freepik', 'صور Freepik', 'صور Freepik و POV Tech'], tr: ['Fotoğraf: Freepik', 'Fotoğraflar: Freepik', 'Fotoğraflar: Freepik, POV Tech'] };
// French text on covers → [English, Arabic, Turkish]. Names and figures that read the same in every language are left out.
const COVER_I18N = {
  '1,21 Md DT': ['TND 1.21bn', '1.21 مليار دينار', '1,21 milyar TND'], 'investis en 2026': ['invested in 2026', 'استثمارات 2026', '2026’da yatırım'],
  '+10,1 %': ['+10.1%', '+10.1%', '+%10,1'], 'contre +4,9 % de revenus': ['vs +4.9% revenue', 'مقابل +4.9% مداخيل', 'ciroda +%4,9’a karşı'],
  '−204 000': ['−204,000', 'خسارة 204 آلاف', '−204.000'],
  'Tunisie · télécoms 2026 · INT': ['Tunisia · telecoms 2026 · INT', 'تونس · الاتصالات 2026 · الهيئة الوطنية للاتصالات', 'Tunus · telekom 2026 · INT'],
  '418 km': ['418 km', '418 كم', '418 km'], 'de lignes à 400 kV': ['of 400 kV lines', 'خطوط 400 كيلوفولت', '400 kV hat'],
  '364 MDH': ['MAD 364M', '364 مليون درهم', '364 milyon dirhem'], 'hors taxes': ['excluding tax', 'دون الأداءات', 'vergiler hariç'],
  '10 429 MW': ['10,429 MW', '10,429 ميغاواط', '10.429 MW'], 'absorbables en 2030': ['absorbable by 2030', 'قابلة للاستيعاب في 2030', '2030’da alınabilir'],
  'Maroc · ONEE · décembre 2026': ['Morocco · ONEE · December 2026', 'المغرب · ONEE · ديسمبر 2026', 'Fas · ONEE · Aralık 2026'],
  '3 890 MDT': ['TND 3,890M', '3,890 مليون دينار', '3.890 milyon dinar'], 'de subventions pour la STEG': ['in subsidies for STEG', 'دعم للستاغ', 'STEG’e sübvansiyon'],
  '3 103 MDT': ['TND 3,103M', '3,103 مليون دينار', '3.103 milyon dinar'], 'pour les céréales': ['for cereals', 'للحبوب', 'tahıllar için'],
  'des dépenses de compensation à l’énergie': ['of compensation spending on energy', 'من نفقات الدعم للطاقة', 'sübvansiyon harcamalarının enerjiye'],
  'Tunisie · subventions 2025 · CGCDP': ['Tunisia · 2025 subsidies · CGCDP', 'تونس · الدعم 2025 · CGCDP', 'Tunus · 2025 sübvansiyonları · CGCDP'],
  'de batteries sur 7 sites': ['of batteries on 7 sites', 'بطاريات في 7 مواقع', '7 sahada batarya'], 'de stockage': ['of storage', 'سعة تخزين', 'depolama'],
  'juillet 2027': ['July 2027', 'جويلية 2027', 'Temmuz 2027'], 'mise en service prévue': ['commissioning due', 'موعد الاستغلال', 'planlanan devreye alma'],
  '640 MDT': ['TND 640M', '640 مليون دينار', '640 milyon dinar'], 'pour la turbine TG3': ['for the TG3 turbine', 'للتوربين TG3', 'TG3 türbini için'],
  'à Borj El Amri': ['at Borj El Amri', 'في برج العامري', 'Borj El Amri’de'], 'juillet 2028': ['July 2028', 'جويلية 2028', 'Temmuz 2028'],
  'mise en service au plus tard': ['latest commissioning', 'أقصى موعد للاستغلال', 'en geç devreye alma'], 'Tunisie · STEG · décembre 2026': ['Tunisia · STEG · December 2026', 'تونس · الستاغ · ديسمبر 2026', 'Tunus · STEG · Aralık 2026'],
  // weekly review (template 'week')
  'La semaine tech': ['The week in tech', 'أسبوع التكنولوجيا', 'Teknoloji haftası'],
  'en Afrique': ['in Africa', 'في إفريقيا', 'Afrika’da'],
  'N°': ['No.', 'العدد', 'Sayı'],
  '26 déc. 2026 – 1er janv. 2027': ['26 Dec 2026 – 1 Jan 2027', 'من 26 ديسمبر 2026 إلى 1 جانفي 2027', '26 Aralık 2026 – 1 Ocak 2027'],
  '541,5 M$': ['$541.5M', '541.5 مليون $', '541,5 milyon $'], 'de fréquences 4G réattribuées': ['of 4G spectrum reassigned', 'ترددات جيل رابع يُعاد توزيعها', 'yeniden dağıtılan 4G frekansı'],
  '1 028 km': ['1,028 km', '1,028 كم', '1.028 km'], 'de fibre vers la Libye': ['of fibre to Libya', 'ألياف بصرية نحو ليبيا', 'Libya’ya fiber'],
  '3 %': ['3%', '3%', '%3'], 'de taxe sur les plateformes': ['tax on platforms', 'ضريبة على المنصّات', 'platformlara vergi'],
  '19 – 25 déc. 2026': ['19 – 25 Dec 2026', 'من 19 إلى 25 ديسمبر 2026', '19 – 25 Aralık 2026'],
  '12 – 18 déc. 2026': ['12 – 18 Dec 2026', 'من 12 إلى 18 ديسمبر 2026', '12 – 18 Aralık 2026'],
  '5 – 11 déc. 2026': ['5 – 11 Dec 2026', 'من 5 إلى 11 ديسمبر 2026', '5 – 11 Aralık 2026'],
  '28 nov. – 4 déc. 2026': ['28 Nov – 4 Dec 2026', 'من 28 نوفمبر إلى 4 ديسمبر 2026', '28 Kasım – 4 Aralık 2026'],
  'Fin novembre 2026': ['Late November 2026', 'موفّى نوفمبر 2026', 'Kasım 2026 sonu'],
  'paie dans 3 pays voisins': ['pays in 3 neighbouring countries', 'يدفع في 3 بلدان مجاورة', '3 komşu ülkede ödeme'],
  '50 M€': ['€50M', '50 مليون €', '50 milyon €'],
  'pour les réseaux de Yas': ['for Yas networks', 'لشبكات Yas', 'Yas şebekeleri için'],
  '400 M$': ['$400M', '400 مليون $', '400 milyon $'],
  'pour les mini-réseaux solaires': ['for solar mini-grids', 'للشبكات الشمسية الصغرى', 'güneş mini şebekeleri için'],
  '100 M$': ['$100M', '100 مليون $', '100 milyon $'],
  'pour le solaire Energy Valley': ['for Energy Valley solar', 'لمشروع وادي الطاقة الشمسي', 'Energy Valley güneş projesi'],
  '34,5 M$': ['$34.5M', '34.5 مليون $', '34,5 milyon $'],
  'levés par la fintech Axis': ['raised by fintech Axis', 'جمعتها شركة Axis المالية', 'fintek Axis’in yatırımı'],
  'Darija': ['Darija', 'الدارجة', 'Darija'],
  'transcrite par l’IA de Mistral': ['transcribed by Mistral’s AI', 'تفرّغها نماذج Mistral', 'Mistral yapay zekâsıyla yazıya'],
  '16 MW': ['16 MW', '16 ميغاواط', '16 MW'],
  'un data center change de mains': ['a data centre changes hands', 'مركز بيانات يغيّر مالكه', 'veri merkezi el değiştirdi'],
  'levés en 11 mois en Afrique': ['raised in 11 months in Africa', 'جُمعت في إفريقيا خلال 11 شهرًا', 'Afrika’da 11 ayda yatırım'],
  'de fibre optique en chantier': ['of fibre under way', 'من الألياف البصرية قيد الإنجاز', 'fiber hattı yapımda'],
  '−85 %': ['−85%', '−85%', '−%85'],
  'sur le prix de l’interconnexion': ['off interconnection fees', 'في كلفة الربط البيني', 'ara bağlantı ücretinde'],
  '737 M ZAR': ['ZAR 737M', '737 مليون راند', '737 milyon rand'],
  'pour les VTC électriques': ['for electric ride-hailing', 'للنقل الكهربائي عبر التطبيقات', 'elektrikli araç çağırma için'],
  'loués en livres égyptiennes': ['rented in Egyptian pounds', 'تُؤجَّر بالجنيه المصري', 'Mısır lirasıyla kiralık'],
  'Satellites': ['Satellites', 'أقمار صناعية', 'Uydular'],
  'des règles claires en Zambie': ['clear rules in Zambia', 'قواعد واضحة في زامبيا', 'Zambiya’da net kurallar'],
  'Zéro chèque': ['Zero cheques', 'بلا شيكات', 'Çeksiz devlet'],
  'pour l’État au Soudan du Sud': ['for South Sudan’s government', 'لدى الدولة في جنوب السودان', 'Güney Sudan’da ödemeler'],
  'GHANA · TEST 5G': ['GHANA · 5G TEST', 'غانا · اختبار الجيل الخامس', 'GANA · 5G TESTİ'], 'KENYA · M-PESA SANS FRONTIÈRES': ['KENYA · M-PESA ACROSS BORDERS', 'كينيا · M-Pesa عابر للحدود', 'KENYA · SINIR ÖTESİ M-PESA'],
  '240 M$': ['$240M', '240 مليون $', '240 milyon $'], 'de fréquences 5G au Ghana': ['of 5G spectrum in Ghana', 'من ترددات الجيل الخامس في غانا', 'Gana’da 5G frekansı'],
  'de douane sur les panneaux': ['customs duty on panels', 'رسوم ديوانية على الألواح', 'panellerde gümrük vergisi'], '10 000 DT': ['10,000 TND', '10,000 دينار', '10.000 TND'], 'de déduction par installation': ['deduction per installation', 'طرح لكلّ تركيز', 'kurulum başına indirim'], '10 %': ['10%', '10%', '%10'],
  '910 GWh': ['910 GWh', '910 غيغاواط ساعة', '910 GWh'], 'solaire autoproduit en 10 mois': ['self-generated solar in 10 months', 'إنتاج ذاتي شمسي في 10 أشهر', '10 ayda öz üretim güneş'],
  '+46 %': ['+46%', '+46%', '+%46'], '557 MW': ['557 MW', '557 ميغاواط', '557 MW'], 'sur les toits des ménages': ['on household rooftops', 'على أسطح المساكن', 'hane çatılarında'],
  '1 200 MW': ['1,200 MW', '1,200 ميغاواط', '1.200 MW'], 'manquants à la pointe': ['short at the peak', 'ناقصة في الذروة', 'zirvede eksik'],
  '5 089 MW': ['5,089 MW', '5,089 ميغاواط', '5.089 MW'], 'pointe record 2026': ['record 2026 peak', 'ذروة قياسية في 2026', '2026 rekor zirvesi'],
  'Tunisie · STEG · ONEM': ['Tunisia · STEG · ONEM', 'تونس · الستاغ · المرصد الوطني للطاقة', 'Tunus · STEG · ONEM'],
  '75 Md$': ['$75bn', '75 مليار $', '75 milyar $'], 'sur dix ans pour les lignes': ['over ten years for power lines', 'لخطوط النقل خلال عشر سنوات', 'on yılda hatlar için'],
  '2,5 Md$': ['$2.5bn', '2.5 مليار $', '2,5 milyar $'], 'investis par an': ['invested a year', 'استثمار سنوي', 'yıllık yatırım'],
  '220 km': ['220 km', '220 كم', '220 km'], 'de lignes par million d’habitants': ['of lines per million people', 'من الخطوط لكل مليون ساكن', 'milyon kişi başına hat'],
  'Afrique · AIE · décembre 2026': ['Africa · IEA · December 2026', 'إفريقيا · الوكالة الدولية للطاقة · ديسمبر 2026', 'Afrika · IEA · Aralık 2026'],
  '−17 %': ['−17%', '−17%', '−%17'], 'redevance sur le gaz algérien': ['Algerian gas transit fee', 'إتاوة عبور الغاز الجزائري', 'Cezayir gazı transit bedeli'],
  '−7 %': ['−7%', '−7%', '−%7'], 'de ressources nationales en gaz': ['in national gas resources', 'من الموارد الوطنية للغاز', 'ulusal gaz kaynaklarında'],
  '12 978 MDT': ['TND 12,978M', '12,978 مليون دينار', '12.978 milyon TND'], 'de déficit énergétique': ['energy trade deficit', 'عجز تجاري طاقي', 'enerji ticaret açığı'],
  'Tunisie · fin octobre 2026 · ONEM': ['Tunisia · end of October 2026 · ONEM', 'تونس · موفّى أكتوبر 2026 · المرصد الوطني للطاقة', 'Tunus · Ekim 2026 sonu · ONEM'],
  'ÉGYPTE · SOLAIRE + BATTERIES': ['EGYPT · SOLAR + BATTERIES', 'مصر · شمس وبطاريات', 'MISIR · GÜNEŞ + BATARYA'], 'NIGERIA · MINI-RÉSEAUX': ['NIGERIA · MINI-GRIDS', 'نيجيريا · شبكات صغرى', 'NİJERYA · MİNİ ŞEBEKELER'],
  '500 M$': ['$500M', '500 مليون $', '500 milyon $'], 'de la BAD en 2 jours': ['from the AfDB in 2 days', 'من البنك الإفريقي للتنمية في يومين', '2 günde AfDB’den'],
  '1 818 GWh': ['1,818 GWh', '1,818 غيغاواط ساعة', '1.818 GWh'], 'par an sur les toits des PME': ['a year on SME rooftops', 'سنويًا على أسطح المؤسسات', 'KOBİ çatılarında yılda'],
  '674 MDT': ['TND 674M', '674 مليون دينار', '674 milyon TND'], 'd’économies possibles': ['in possible savings', 'وفر محتمل', 'olası tasarruf'],
  '3,45 ans': ['3.45 years', '3.45 سنوات', '3,45 yıl'], 'de retour sur investissement': ['payback', 'لاسترجاع الكلفة', 'geri ödeme süresi'],
  'Tunisie · étude Chams, ANME · BAD': ['Tunisia · Chams study, ANME · AfDB', 'تونس · دراسة مشروع شمس · الوكالة الوطنية للتحكم في الطاقة', 'Tunus · Chams çalışması, ANME · AfDB'],
  '20 DT': ['20 TND', '20 دينارًا', '20 TND'], 'par enregistrement Sajalni': ['per Sajalni registration', 'عن كلّ تسجيل على سجّلني', 'Sajalni kaydı başına'],
  '1re': ['1st', 'الأولى', '1.'], 'opération gratuite': ['operation free', 'عملية مجانية', 'işlem ücretsiz'],
  '1er janv. 2027': ['1 Jan 2027', '1 جانفي 2027', '1 Ocak 2027'], 'entrée en vigueur': ['entry into force', 'دخول حيّز التنفيذ', 'yürürlük'],
  'Tunisie · loi de finances 2027': ['Tunisia · 2027 Finance Act', 'تونس · قانون المالية 2027', 'Tunus · 2027 Bütçe Kanunu'],
  '−20,1 %': ['−20.1%', '−20.1%', '−%20,1'], 'Moyen-Orient et Afrique': ['Middle East and Africa', 'الشرق الأوسط وإفريقيا', 'Orta Doğu ve Afrika'],
  '953 M': ['953M', '953 مليون', '953 milyon'], 'smartphones dans le monde': ['smartphones worldwide', 'هاتف ذكي في العالم', 'dünyada akıllı telefon'],
  '682 $': ['$682', '682 دولارًا', '682 $'], 'prix moyen prévu': ['forecast average price', 'متوسّط السعر المتوقَّع', 'beklenen ortalama fiyat'],
  'Prévisions 2027 · IDC': ['2027 forecasts · IDC', 'توقّعات 2027 · IDC', '2027 tahminleri · IDC'],
  '20 M': ['20M', '20 مليون', '20 milyon'], 'en 2026': ['in 2026', 'في 2026', '2026’da'],
  '> 50 M': ['> 50M', 'أكثر من 50 مليون', '> 50 milyon'], 'en 2027': ['in 2027', 'في 2027', '2027’de'],
  '−40 à −60 %': ['−40 to −60%', 'من −40% إلى −60%', '−%40 ile −%60'], 'de coût': ['in cost', 'من الكلفة', 'maliyet'],
  'Mémoire recyclée · Counterpoint': ['Recycled memory · Counterpoint', 'ذاكرة مُعاد تدويرها · Counterpoint', 'Geri dönüştürülmüş bellek · Counterpoint'],
  '500 MW': ['500 MW', '500 ميغاواط', '500 MW'], 'pour la pointe 2027': ['for the 2027 peak', 'لذروة صيف 2027', '2027 zirvesi için'],
  '11 %': ['11%', '11%', '%11'], 'd’électricité importée': ['of power imported', 'من الكهرباء مستوردة', 'ithal elektrik'],
  '91,3 %': ['91.3%', '91.3%', '%91,3'], 'produite au gaz': ['generated from gas', 'منتجة بالغاز', 'gazdan üretilen'],
  'Tunisie · Algérie · ONEM': ['Tunisia · Algeria · ONEM', 'تونس · الجزائر · المرصد الوطني للطاقة', 'Tunus · Cezayir · ONEM'],
  '6,49 M': ['6.49M', '6.49 مليون', '6,49 milyon'], 'cartes bancaires': ['bank cards', 'بطاقة بنكية', 'banka kartı'],
  '45 900': ['45,900', '45,900', '45.900'], 'TPE seulement': ['POS terminals only', 'جهاز دفع فقط', 'yalnızca POS cihazı'],
  '56 %': ['56%', '56%', '%56'], 'de retraits': ['cash withdrawals', 'سحب نقدي', 'nakit çekim'],
  'Tunisie · données BCT': ['Tunisia · Central Bank data', 'تونس · بيانات البنك المركزي', 'Tunus · Merkez Bankası verileri'],
  '13,7 M': ['13.7M', '13.7 مليون', '13,7 milyon'], 'smartphones · T3 2026': ['smartphones · Q3 2026', 'هاتف ذكي · الربع الثالث 2026', 'akıllı telefon · 2026 3. çeyrek'],
  '−40 %': ['−40%', '−40%', '−%40'], 'sur un an': ['year on year', 'في سنة', 'bir yılda'],
  '222 $': ['$222', '222 دولارًا', '222 $'], 'prix moyen record': ['record average price', 'متوسّط سعر قياسي', 'rekor ortalama fiyat'],
  'Afrique · données Omdia': ['Africa · Omdia data', 'إفريقيا · بيانات Omdia', 'Afrika · Omdia verileri'],
  '8,5 M€': ['€8.5M', '8.5 مليون يورو', '8,5 M€'], 'don italien': ['Italian grant', 'هبة إيطالية', 'İtalyan hibesi'],
  '+1 000': ['1,000+', 'أكثر من 1,000', '1.000+'], 'bâtiments municipaux': ['municipal buildings', 'مبنى بلدي', 'belediye binası'],
  'début des travaux': ['work starts', 'انطلاق التنفيذ', 'uygulama başlıyor'], 'Tunisie · ANME': ['Tunisia · ANME', 'تونس · وكالة التحكم في الطاقة', 'Tunus · ANME'],
  'déficit projeté en 2030': ['projected shortfall in 2030', 'عجز متوقَّع في 2030', '2030 için öngörülen açık'],
  'solaire d’urgence': ['emergency solar', 'برنامج شمسي طارئ', 'acil güneş programı'],
  'fin 2027': ['end of 2027', 'نهاية 2027', '2027 sonu'], 'premiers MW visés': ['first MW targeted', 'أولى الميغاواطات', 'ilk MW hedefi'],
  'Cameroun · ministère de l’Eau et de l’Énergie': ['Cameroon · Ministry of Water and Energy', 'الكاميرون · وزارة المياه والطاقة', 'Kamerun · Su ve Enerji Bakanlığı'],
  '456 224': ['456,224', '456,224', '456.224'], 'box 5G · oct. 2026': ['5G home boxes · Oct 2026', 'موزّع منزلي 5G · أكتوبر 2026', '5G ev modemi · Ekim 2026'],
  '+183 %': ['+183%', '+183%', '+%183'], 'en un an': ['in one year', 'في سنة', 'bir yılda'],
  'Orange 2e': ['Orange 2nd', 'أورنج ثانية', 'Orange 2.'], 'devant Tunisie Telecom': ['ahead of Tunisie Telecom', 'أمام اتصالات تونس', 'Tunisie Telecom’un önünde'],
  '12 M$': ['$12M', '12 مليون $', '12 milyon $'], 'PRÊT': ['LOAN', 'قرض', 'KREDİ'],
  'Kenya · Ghana': ['Kenya · Ghana', 'كينيا · غانا', 'Kenya · Gana'], 'motos électriques': ['electric motorcycles', 'درّاجات نارية كهربائية', 'elektrikli motosikletler'],
  '3,02 Md$': ['$3.02bn', '3.02 مليار $', '3,02 milyar $'], 'levés en Afrique': ['raised in Africa', 'تمويل في إفريقيا', 'Afrika’da yatırım'],
  '198 M$': ['$198M', '198 مليون $', '198 milyon $'], 'Maroc': ['Morocco', 'المغرب', 'Fas'],
  '410 000 $': ['$410,000', '410,000 $', '410.000 $'], 'Tunisie': ['Tunisia', 'تونس', 'Tunus'],
  'Startups · janv.–oct. 2026 · TechCabal Insights': ['Startups · Jan–Oct 2026 · TechCabal Insights', 'الشركات الناشئة · جانفي–أكتوبر 2026 · TechCabal Insights', 'Girişimler · Ocak–Ekim 2026 · TechCabal Insights'],
  '365,3 MDT': ['TND 365.3M', '365.3 م.د', '365,3 milyon TND'], 'data fixe · T2 2026': ['fixed data · Q2 2026', 'البيانات الثابتة · الثلاثي 2 2026', 'sabit veri · 2026 2. çeyrek'],
  '−33 %': ['−33%', '−33%', '−%33'], 'abonnés ADSL en un an': ['ADSL subscribers in a year', 'مشتركو ADSL في سنة', 'bir yılda ADSL abonesi'],
  '+90 %': ['+90%', '+90%', '+%90'], 'abonnés fibre': ['fibre subscribers', 'مشتركو الألياف', 'fiber abonesi'],
  'Tunisie · données INT': ['Tunisia · INT data', 'تونس · بيانات الهيئة الوطنية للاتصالات', 'Tunus · INT verileri'],
  'NORD · ≈ 78 %': ['NORTH · ≈ 78%', 'الشمال · ≈ 78 %', 'KUZEY · ≈ %78'], 'CENTRE · ≤ 13 %': ['CENTRE · ≤ 13%', 'الوسط · ≤ 13 %', 'ORTA · ≤ %13'],
  '67 %': ['67%', '67 %', '%67'], 'remplissage national, printemps 2026': ['national fill rate, spring 2026', 'نسبة الامتلاء الوطنية · ربيع 2026', 'ulusal doluluk, 2026 baharı'],
  '714 560': ['714,560', '714 560', '714.560'], 'VE importés en 2025': ['EVs imported in 2025', 'مركبة كهربائية مستوردة 2025', '2025’te ithal EV'],
  'depuis 2023': ['since 2023', 'منذ 2023', '2023’ten beri'], '> 95 %': ['> 95%', '> 95 %', '> %95'], 'deux-roues chinois': ['Chinese two-wheelers', 'درّاجات صينية', 'Çin iki tekerlekli'],
  'Afrique · données Université du Maryland': ['Africa · University of Maryland data', 'إفريقيا · بيانات جامعة ميريلاند', 'Afrika · Maryland Üniversitesi verisi'],
  'Maurice ↔ Asie': ['Mauritius ↔ Asia', 'موريشيوس ↔ آسيا', 'Mauritius ↔ Asya'],
  '307 M m³': ['307M m³', '307 مليون م³', '307 milyon m³'], 'de biogaz captés': ['of biogas captured', 'من الغاز الحيوي الملتقط', 'biyogaz toplandı'],
  'décharges équipées': ['equipped landfills', 'مصبّات مجهّزة', 'donatılmış depolama alanı'],
  '307 millimes': ['307 millimes', '307 مليمات', '307 milim'], 'le kWh racheté': ['per kWh bought back', 'للكيلواط ساعة عند الشراء', 'kWh alım fiyatı'],
  'Tunisie · biogaz des décharges': ['Tunisia · landfill biogas', 'تونس · غاز المصبّات الحيوي', 'Tunus · depolama alanı biyogazı'],
  'İSTANBUL': ['İSTANBUL', 'إسطنبول', 'İSTANBUL'], 'NAIROBI': ['NAIROBI', 'نيروبي', 'NAİROBİ'],
  'Égypte · Golfe · MENA : la porte d’entrée africaine': ['Egypt · Gulf · MENA: the gateway to Africa', 'مصر · الخليج · الشرق الأوسط: بوابة إفريقيا', 'Mısır · Körfez · MENA: Afrika’ya açılan kapı'],
  'Données : KPMG, Turkish Startup Investments Review 2025': ['Data: KPMG, Turkish Startup Investments Review 2025', 'البيانات: KPMG، Turkish Startup Investments Review 2025', 'Veri: KPMG, Turkish Startup Investments Review 2025'],
  'IA en langues africaines · bureautique africaine · satellite': ['AI in African languages · African office software · satellite', 'ذكاء اصطناعي باللغات الإفريقية · برمجيات مكتبية إفريقية · أقمار صناعية', 'Afrika dillerinde yapay zekâ · Afrika ofis yazılımı · uydu'],
  'Enquête POV Tech · Tunisie': ['POV Tech investigation · Tunisia', 'تحقيق POV Tech · تونس', 'POV Tech araştırması · Tunus'],
  'Casablanca · Afrique francophone · Maghreb': ['Casablanca · French-speaking Africa · Maghreb', 'الدار البيضاء · إفريقيا الفرنكوفونية · المغرب العربي', 'Kazablanka · Frankofon Afrika · Mağrip'],
  'Nos règles : pas de fausses citations, pas de fausses images': ['Our rules: no fake quotes, no fake images', 'قواعدنا: لا اقتباسات مزيفة ولا صور مزيفة', 'Kurallarımız: sahte alıntı yok, sahte görsel yok'],
  'SOLAIRE · 50 MW': ['SOLAR · 50 MW', 'طاقة شمسية · 50 ميغاواط', 'GÜNEŞ · 50 MW'], 'PUITS · 43 MDT DE DETTES': ['WELLS · TND 43M IN DEBT', 'الآبار · 43 م.د ديون', 'KUYULAR · 43 MİLYON TND BORÇ'],
  '−12 %': ['−12%', '−12%', '−%12'], 'de dattes à Tozeur': ['dates in Tozeur', 'صابة التمور بتوزر', 'Tozeur’da hurma'],
  'MAROC · IA EN DARIJA': ['MOROCCO · AI IN DARIJA', 'المغرب · ذكاء اصطناعي بالدارجة', 'FAS · DARİCE YAPAY ZEKÂ'], 'JOHANNESBURG · DATA CENTER': ['JOHANNESBURG · DATA CENTRE', 'جوهانسبرغ · مركز بيانات', 'JOHANNESBURG · VERİ MERKEZİ'],
  '3,28 Md$': ['$3.28bn', '3.28 مليار $', '3,28 milyar $'], 'levés en 11 mois': ['raised in 11 months', 'تمويل في 11 شهرا', '11 ayda yatırım'],
  'FIBRE · NIGERIA': ['FIBRE · NIGERIA', 'الألياف · نيجيريا', 'FİBER · NİJERYA'], 'VTC ÉLECTRIQUES · AFRIQUE DU SUD': ['ELECTRIC RIDE-HAILING · SOUTH AFRICA', 'سيارات أجرة كهربائية · جنوب إفريقيا', 'ELEKTRİKLİ TAKSİ · GÜNEY AFRİKA'],
  'LE CAIRE · GPU': ['CAIRO · GPU', 'القاهرة · GPU', 'KAHİRE · GPU'], 'ZAMBIE · SATELLITES': ['ZAMBIA · SATELLITES', 'زامبيا · أقمار صناعية', 'ZAMBİYA · UYDULAR'],
  'Tunisie · bilan carbone · IA': ['Tunisia · carbon accounting · AI', 'تونس · البصمة الكربونية · ذكاء اصطناعي', 'Tunus · karbon muhasebesi · yapay zekâ'],
  'Tunisie · oliviers, céréales, tomates': ['Tunisia · olives, cereals, tomatoes', 'تونس · زياتين وحبوب وطماطم', 'Tunus · zeytin, tahıl, domates'],
  'Enquête data : la 5G en Tunisie': ['Data investigation: 5G in Tunisia', 'تحقيق بالبيانات: الجيل الخامس في تونس', 'Veri araştırması: Tunus’ta 5G'],
  'EN SERVICE · 200 MW': ['RUNNING · 200 MW', 'في الخدمة · 200 MW', 'ÇALIŞIYOR · 200 MW'], 'SUR LE PAPIER · 548 MW': ['ON PAPER · 548 MW', 'على الورق · 548 MW', 'KÂĞIT ÜZERİNDE · 548 MW'],
  'Tunisie : les ménages en tête de la production solaire': ['Tunisia: households lead solar production', 'تونس: الأسر في صدارة إنتاج الطاقة الشمسية', 'Tunus: güneş üretiminde haneler önde'],
  'Afrique du Sud · plus de 690 réseaux · ports 800G': ['South Africa · 690+ networks · 800G ports', 'جنوب إفريقيا · أكثر من 690 شبكة · منافذ 800G', 'Güney Afrika · 690’dan fazla ağ · 800G portlar'],
  'Banques · énergie · hôpitaux': ['Banks · energy · hospitals', 'بنوك · طاقة · مستشفيات', 'Bankalar · enerji · hastaneler'],
  'D17 · Flouci · banques · opérateurs': ['D17 · Flouci · banks · operators', 'D17 · Flouci · بنوك · مشغّلون', 'D17 · Flouci · bankalar · operatörler'],
  'Bus neufs, trottinettes, VTC : ce qui va changer': ['New buses, scooters, ride-hailing: what will change', 'حافلات جديدة ودرّاجات وسيارات أجرة: ما الذي سيتغيّر', 'Yeni otobüsler, scooterlar, taksi uygulamaları: neler değişecek'],
  'Garantie · recharge · autonomie · revente': ['Warranty · charging · range · resale', 'الضمان · الشحن · المدى · إعادة البيع', 'Garanti · şarj · menzil · ikinci el'],
  '37 Md$': ['$37bn', '37 مليار دولار', '37 milyar $'], 'd’échanges en 2024': ['in trade in 2024', 'من المبادلات في 2024', '2024’te ticaret hacmi'],
  '16–19 nov.': ['16–19 Nov.', '16–19 نوفمبر', '16–19 Kasım'], 'Cape Town': ['Cape Town', 'كيب تاون', 'Cape Town'],
  '26 M$ · First Circle': ['$26M · First Circle', '26 مليون دولار · First Circle', '26 milyon $ · First Circle'], '40 M€ · Saviu': ['€40M · Saviu', '40 مليون يورو · Saviu', '40 milyon € · Saviu'],
  '3 M$': ['$3M', '3 ملايين $', '3 milyon $'], 'LEVÉS': ['RAISED', 'تمويل', 'YATIRIM'],
  'Recherche': ['Research', 'بحث', 'Araştırma'], 'Rédaction': ['Writing', 'تحرير', 'Yazım'], 'Traduction': ['Translation', 'ترجمة', 'Çeviri'], 'Illustration': ['Illustration', 'رسوم', 'İllüstrasyon'],
  '90 000 km': ['90,000 km', '90 000 كم', '90.000 km'], 'de fibre optique': ['of fibre optic', 'من الألياف البصرية', 'fiber optik'],
  '5 pays': ['5 countries', '5 دول', '5 ülke'], 'à la une': ['in focus', 'في الواجهة', 'gündemde'],
  'Startup': ['Startup', 'شركة ناشئة', 'Yılın'], 'de l’année 2026': ['of the year 2026', 'السنة 2026', 'girişimi 2026'],
  '−35 %': ['−35%', '−35 %', '−%35'], 'd’eau': ['water', 'من الماء', 'su'],
  '7,7 %': ['7.7%', '7,7 %', '%7,7'], 'de l’électricité (sept. 2026)': ['of electricity (Sept. 2026)', 'من الكهرباء · سبتمبر 2026', 'elektriğin (Eylül 2026)'],
  'en pointe': ['peak traffic', 'في الذروة', 'zirve trafik'],
  '2 M$ levés': ['$2M raised', '2 مليون دولار', '2 milyon $ yatırım'], 'Nigeria': ['Nigeria', 'نيجيريا', 'Nijerya'],
  '719 000 wallets': ['719,000 wallets', '719 000 محفظة', '719.000 cüzdan'], '+53 % en un an': ['+53% in a year', '+53 % في سنة', 'bir yılda +%53'],
  'Grand Tunis': ['Greater Tunis', 'تونس الكبرى', 'Büyük Tunus'], 'métro léger · TGM · RFR': ['light rail · TGM · RFR', 'المترو الخفيف · TGM · RFR', 'hafif raylı · TGM · RFR'],
  '≈ 50 000 DT': ['≈ 50,000 TND', '≈ 50 000 دينار', '≈ 50.000 TND'], 'les petites électriques': ['small electric cars', 'السيارات الكهربائية الصغيرة', 'küçük elektrikliler'],
  'startups acceptées': ['startups accepted', 'شركة ناشئة مقبولة', 'kabul edilen girişim'], 'dossiers déposés': ['applications filed', 'ملف مقدَّم', 'başvuru'],
  'opérations en 2025': ['deals in 2025', 'صفقة في 2025', '2025’te işlem'], '1,4 Md$': ['$1.4bn', '1,4 مليار دولار', '1,4 milyar $'], 'volume total': ['total volume', 'الحجم الجملي', 'toplam hacim'],
  '380 M$': ['$380M', '380 مليون دولار', '380 milyon $'], 'early-stage': ['early-stage', 'المراحل الأولى', 'erken aşama'],
  'Addis-Abeba': ['Addis Ababa', 'أديس أبابا', 'Addis Ababa'], 'Éthiopie': ['Ethiopia', 'إثيوبيا', 'Etiyopya'],
  'box 5G en 17 mois': ['5G home boxes in 17 months', 'موزّع 5G في 17 شهرًا', '17 ayda 5G modem'], '−178 000': ['−178,000', '−178 000', '−178.000'], 'abonnés ADSL': ['ADSL subscriptions', 'اشتراك ADSL', 'ADSL aboneliği'],
  '9,2 %': ['9.2%', '9,2 %', '%9,2'], 'de renouvelables': ['renewables', 'طاقات متجددة', 'yenilenebilir'], '35 %': ['35%', '35 %', '%35'], 'objectif 2030': ['2030 target', 'هدف 2030', '2030 hedefi'],
};
const PHOTO_KEYS = new Set(['t', 'a', 'b', 'photo', 'bg', 'lens', 'portrait', 'logo', 'illus', 'on', 'no', 'color']);
// credit line when the photo only illustrates the subject (a stock photo, not a news photo of the place or company named)
const CREDIT_ILLUS = { fr: 'Photo d’illustration : Freepik', en: 'Illustrative photo: Freepik', ar: 'صورة توضيحية Freepik', tr: 'Temsili fotoğraf: Freepik' };
const trS = (s, lang) => (lang === 'fr' || typeof s !== 'string') ? s : (COVER_I18N[s]?.[['en', 'ar', 'tr'].indexOf(lang)] ?? s);
const trC = (v, lang, key) => PHOTO_KEYS.has(key) ? v : Array.isArray(v) ? v.map(x => trC(x, lang)) : trS(v, lang);
let CUR = 'fr';

// ---------- the covers: one entry per article ----------
// f: = Freepik photo (slug of img.magnific.com/free-photo/<slug>.jpg), l: = file in src/assets/uploads
const COVERS = {
  'telecoms-tunisie-2026-investissements-1-21-milliard-adsl-moins-204000': { t: 'diag',
    photo: 'f:red-white-tower-communications-with-lot-different-antennas-blue-sky-clouds_1127-3496', illus: true,
    stats: [['1,21 Md DT', 'investis en 2026'], ['+10,1 %', 'contre +4,9 % de revenus'], ['−204 000', 'abonnés ADSL en un an']], source: 'Tunisie · télécoms 2026 · INT' },
  'maroc-418-km-lignes-400-kv-tiznit-tan-tan-renouvelables-sud': { t: 'diag',
    photo: 'f:high-voltage-electric-transmission-tower-against-sky-sunrise_181624-22720', illus: true,
    stats: [['418 km', 'de lignes à 400 kV'], ['364 MDH', 'hors taxes'], ['10 429 MW', 'absorbables en 2030']], source: 'Maroc · ONEE · décembre 2026' },
  'steg-3890-millions-dinars-subventions-2025-plus-que-les-cereales': { t: 'diag',
    photo: 'f:wide-angle-shot-many-electric-posts-dry-landscape-cloudy-sky_181624-12178', illus: true, logo: 'l:logos/steg.png',
    stats: [['3 890 MDT', 'de subventions pour la STEG'], ['3 103 MDT', 'pour les céréales'], ['62 %', 'des dépenses de compensation à l’énergie']], source: 'Tunisie · subventions 2025 · CGCDP' },
  'steg-batteries-stockage-214-mw-421-mwh-sept-sites-juillet-2027': { t: 'diag',
    photo: 'f:shot-part-high-voltage-electric-power-station_181624-19111', illus: true, logo: 'l:logos/steg.png',
    stats: [['214 MW', 'de batteries sur 7 sites'], ['421 MWh', 'de stockage'], ['juillet 2027', 'mise en service prévue']], source: 'Tunisie · STEG · décembre 2026' },
  'steg-borj-el-amri-330-mw-640-millions-dinars-2028': { t: 'diag',
    photo: 'f:steel-pipelines-cables-plant_1359-978', illus: true, logo: 'l:logos/steg.png',
    stats: [['640 MDT', 'pour la turbine TG3'], ['330 MW', 'à Borj El Amri'], ['juillet 2028', 'mise en service au plus tard']], source: 'Tunisie · STEG · décembre 2026' },
  'la-semaine-tech-en-afrique-01-janvier-2027': { t: 'week', no: 6, color: '#ff7ad9', dates: '26 déc. 2026 – 1er janv. 2027', on: ['NG', 'TD', 'LY', 'RW', 'SN', 'TZ', 'TG', 'CM', 'CG', 'GA', 'CF', 'GQ'],
    facts: [['ng', '541,5 M$', 'de fréquences 4G réattribuées'], ['td', '1 028 km', 'de fibre vers la Libye'], ['sn', '3 %', 'de taxe sur les plateformes']] },
  'la-semaine-tech-en-afrique-25-decembre-2026': { t: 'week', no: 5, color: '#d8ff48', dates: '19 – 25 déc. 2026', on: ['GH', 'SN', 'KE', 'NG', 'ET', 'ZA'],
    facts: [['gh', '240 M$', 'de fréquences 5G au Ghana'], ['ke', 'M-Pesa', 'paie dans 3 pays voisins'], ['sn', '50 M€', 'pour les réseaux de Yas']] },
  'solaire-loi-de-finances-2027-douane-10-pourcent-deduction-10000-dinars': { t: 'diag',
    photo: 'f:solar-panels-roof-solar-cell_335224-1312', illus: true,
    stats: [['10 %', 'de douane sur les panneaux'], ['10 000 DT', 'de déduction par installation'], ['1er janv. 2027', 'entrée en vigueur']], source: 'Tunisie · loi de finances 2027' },
  'autoproduction-solaire-910-gwh-plus-46-pourcent-eolien-steg-divise-par-deux': { t: 'diag',
    photo: 'f:aerial-view-private-houses-with-solar-panels-roofs_181624-14567', illus: true,
    stats: [['910 GWh', 'solaire autoproduit en 10 mois'], ['+46 %', 'en un an'], ['557 MW', 'sur les toits des ménages']], source: 'Tunisie · fin octobre 2026 · ONEM' },
  'steg-deficit-1200-mw-pointe-ete-2027-2028': { t: 'diag',
    photo: 'f:shot-part-high-voltage-electric-power-station_181624-19111', illus: true, logo: 'l:logos/steg.png',
    stats: [['1 200 MW', 'manquants à la pointe'], ['5 089 MW', 'pointe record 2026'], ['11 %', 'd’électricité importée']], source: 'Tunisie · STEG · ONEM' },
  'afrique-reseaux-electriques-75-milliards-aie': { t: 'diag',
    photo: 'f:wide-angle-shot-many-electric-posts-dry-landscape-cloudy-sky_181624-12178',
    stats: [['75 Md$', 'sur dix ans pour les lignes'], ['2,5 Md$', 'investis par an'], ['220 km', 'de lignes par million d’habitants']], source: 'Afrique · AIE · décembre 2026' },
  'tunisie-redevance-gaz-algerien-moins-17-pourcent-deficit-energie': { t: 'diag',
    photo: 'f:yellow-gas-pipe-with-valve_169016-4330',
    stats: [['−17 %', 'redevance sur le gaz algérien'], ['−7 %', 'de ressources nationales en gaz'], ['12 978 MDT', 'de déficit énergétique']], source: 'Tunisie · fin octobre 2026 · ONEM' },
  'la-semaine-tech-en-afrique-18-decembre-2026': { t: 'week', no: 4, color: '#3ddc97', dates: '12 – 18 déc. 2026', on: ['EG', 'NG', 'ET', 'GH', 'KE'],
    facts: [['ng', '400 M$', 'pour les mini-réseaux solaires'], ['eg', '100 M$', 'pour le solaire Energy Valley'], ['eg', '34,5 M$', 'levés par la fintech Axis']] },
  'pme-tunisiennes-potentiel-solaire-1818-gwh-674-millions-dinars': { t: 'diag',
    photo: 'f:solar-panels-roof-solar-cell_335224-1324',
    stats: [['1 818 GWh', 'par an sur les toits des PME'], ['674 MDT', 'd’économies possibles'], ['3,45 ans', 'de retour sur investissement']], source: 'Tunisie · étude Chams, ANME · BAD' },
  'tunisie-sajalni-20-dinars-telephones-importes-2027': { t: 'diag',
    photo: 'f:high-angle-smartphone-tickets-baggage_23-2149340920',
    stats: [['20 DT', 'par enregistrement Sajalni'], ['1re', 'opération gratuite'], ['1er janv. 2027', 'entrée en vigueur']], source: 'Tunisie · loi de finances 2027' },
  'smartphones-2027-idc-moyen-orient-afrique-moins-20-pourcent': { t: 'diag',
    photo: 'f:bottom-view-modern-mobile-phones_23-2148309030',
    stats: [['−20,1 %', 'Moyen-Orient et Afrique'], ['953 M', 'smartphones dans le monde'], ['682 $', 'prix moyen prévu']], source: 'Prévisions 2027 · IDC' },
  'smartphones-memoire-recyclee-50-millions-2027': { t: 'diag',
    photo: 'f:top-view-broken-phone-with-electronic-components_23-2148419102',
    stats: [['20 M', 'en 2026'], ['> 50 M', 'en 2027'], ['−40 à −60 %', 'de coût']], source: 'Mémoire recyclée · Counterpoint' },
  'tunisie-algerie-500-mw-electricite-ete-2027': { t: 'diag',
    photo: 'f:sun-setting-silhouette-electricity-pylons_1127-3232',
    stats: [['500 MW', 'pour la pointe 2027'], ['11 %', 'd’électricité importée'], ['91,3 %', 'produite au gaz']], source: 'Tunisie · Algérie · ONEM' },
  'atb-tappy-smartphone-terminal-de-paiement-45-900-tpe': { t: 'diag',
    photo: 'f:cropped-photo-male-hand-stretching-smartphone-pos-terminal-concept-contactless-payment_1258-314846',
    stats: [['6,49 M', 'cartes bancaires'], ['45 900', 'TPE seulement'], ['56 %', 'de retraits']], source: 'Tunisie · données BCT' },
  'afrique-smartphones-moins-40-pourcent-prix-record': { t: 'diag',
    photo: 'f:tablet-smartphones-watches_23-2147791601',
    stats: [['13,7 M', 'smartphones · T3 2026'], ['−40 %', 'sur un an'], ['222 $', 'prix moyen record']], source: 'Afrique · données Omdia' },
  'solaire-1000-batiments-municipaux-don-italien-8-5-millions': { t: 'diag',
    photo: 'f:solar-panels-roof-solar-cell_335224-1312',
    stats: [['8,5 M€', 'don italien'], ['+1 000', 'bâtiments municipaux'], ['2027', 'début des travaux']], source: 'Tunisie · ANME' },
  'cameroun-deficit-800-mw-programme-solaire-d-urgence': { t: 'diag',
    photo: 'f:solar-power-plant-field-aerial-view-solar-panels_661209-26',
    stats: [['800 MW', 'déficit projeté en 2030'], ['480 MW', 'solaire d’urgence'], ['fin 2027', 'premiers MW visés']], source: 'Cameroun · ministère de l’Eau et de l’Énergie' },
  'jerid-43-millions-de-dettes-d-electricite-sur-les-puits-des-oasis': { t: 'split',
    a: 'f:aerial-view-solar-power-plant_661209-40', labelA: 'SOLAIRE · 50 MW',
    b: 'f:date-palms-oasis-sahara-desert_268835-1300', labelB: 'PUITS · 43 MDT DE DETTES',
    badge: ['−12 %', 'de dattes à Tozeur'] },
  'la-semaine-tech-en-afrique-11-decembre-2026': { t: 'week', no: 3, color: '#b79bff', dates: '5 – 11 déc. 2026', on: ['MA', 'ZA', 'KE', 'NG', 'GH', 'UG'],
    facts: [['ma', 'Darija', 'transcrite par l’IA de Mistral'], ['za', '16 MW', 'un data center change de mains'], ['', '3,28 Md$', 'levés en 11 mois en Afrique']] },
  'fwa-tunisie-orange-depasse-tunisie-telecom-456-000-abonnements': { t: 'diag',
    photo: 'f:5g-snap-cubes-near-wireless-router_23-2148295868',
    stats: [['456 224', 'box 5G · oct. 2026'], ['+183 %', 'en un an'], ['Orange 2e', 'devant Tunisie Telecom']], source: 'Tunisie · données INT' },
  'greenwheels-12-millions-motos-electriques-kenya-ghana': { t: 'card',
    bg: 'f:high-angle-shot-buildings-cloudy-sky-captured-kenya-nairobi-samburu_181624-8111',
    portrait: 'f:motorcyclist-scooter-driving-open-road-scooter-with-storage-box-highway_169016-72183', stamp: ['12 M$', 'PRÊT'],
    stats: [['Kenya · Ghana', 'motos électriques']] },
  'startups-tunisie-410-000-dollars-sur-3-milliards': { t: 'diag',
    photo: 'f:coins-stacked-increasing-height-with-small-plant-growing-from-top_84443-94458',
    stats: [['3,02 Md$', 'levés en Afrique'], ['198 M$', 'Maroc'], ['410 000 $', 'Tunisie']], source: 'Startups · janv.–oct. 2026 · TechCabal Insights' },
  'telecoms-tunisie-l-internet-fixe-rapporte-plus-que-la-data-mobile': { t: 'diag',
    photo: 'f:wireless-router-mockup-5g-network-device_53876-96815',
    stats: [['365,3 MDT', 'data fixe · T2 2026'], ['−33 %', 'abonnés ADSL en un an'], ['+90 %', 'abonnés fibre']], source: 'Tunisie · données INT' },
  'afrique-vehicules-electriques-importations-x5': { t: 'diag',
    photo: 'f:electric-cars-parking-lot-charging_23-2148972405',
    stats: [['714 560', 'VE importés en 2025'], ['×5', 'depuis 2023'], ['> 95 %', 'deux-roues chinois']], source: 'Afrique · données Université du Maryland' },
  'maurice-maac-cable-sous-marin-afrique-asie-google': { t: 'lens',
    bg: 'f:crystal-clear-turquoise-water-with-sun-reflections_84443-84073',
    lens: 'f:beautiful-optical-fiber-detail_23-2149182565',
    chips: ['MAAC', 'Maurice ↔ Asie'], sub: 'Mauritius Telecom · Emtel · Google' },
  'biogaz-l-energie-qui-dort-dans-les-decharges-tunisiennes': { t: 'diag',
    photo: 'f:wheel-loader-transporting-municipal-waste-waste-treatment-plant_181624-57005',
    stats: [['307 M m³', 'de biogaz captés'], ['10', 'décharges équipées'], ['307 millimes', 'le kWh racheté']], source: 'Tunisie · biogaz des décharges' },
  'turkiye-afrique-37-milliards-et-un-corridor-tech-a-construire': { t: 'split',
    a: 'f:night-view-skyline-borphorus-galata-bridge-istanbul-turkey_628469-85', labelA: 'İSTANBUL',
    b: 'f:high-angle-shot-buildings-cloudy-sky-captured-kenya-nairobi-samburu_181624-8111', labelB: 'NAIROBI',
    badge: ['37 Md$', 'd’échanges en 2024'] },
  'fimple-colendi-la-fintech-turque-regarde-l-afrique': { t: 'lens',
    bg: 'f:panoramic-istanbul-city-twilight-turkey_335224-1278',
    lens: 'f:african-american-man-paying-with-credit-card-online-while-making-orders-via-mobile-internet-making-transaction-using-mobile-bank-application_231208-743',
    chips: ['Fimple', 'Colendi'], sub: 'Égypte · Golfe · MENA : la porte d’entrée africaine' },
  'tech-visa-turquie-mode-d-emploi-pour-les-startups-africaines': { t: 'card',
    bg: 'f:beautiful-view-bosphorus-bosphorus-bridge-which-connects-asian-european-sides-istanbul-bosphorus-bridge-istanbul-turkey-connecting-asia-europe_628469-184',
    portrait: 'f:elegant-black-man-airport-with-suitcase_1157-34038', stamp: ['TECH', 'VISA'],
    stats: [['82', 'startups acceptées'], ['492', 'dossiers déposés']] },
  'l-investissement-a-impact-dans-la-tech-turque': { t: 'diag',
    photo: 'f:multi-ethnic-entrepreneurs-stand-up-analyzing-financial-graph-brainstorming-ideas-partnership-project-working-company-presentation-startup-office-executives-managers-having-business-meeting_482257-27819',
    stats: [['360', 'opérations en 2025'], ['1,4 Md$', 'volume total'], ['380 M$', 'early-stage']], source: 'Données : KPMG, Turkish Startup Investments Review 2025' },

  'africa-tech-festival-2026-ce-que-cape-town-annonce': { t: 'lens',
    bg: 'f:urban-cityscape-with-rocky-mountain-range-cape-town-south-africa_181624-37605',
    lens: 'f:happy-presenter-speaking-tech-forum-explaining-impact-ai_482257-105807',
    chips: ['Cape Town', '16–19 nov.'], sub: 'IA en langues africaines · bureautique africaine · satellite' },
  'ces-startups-tunisiennes-qui-construisent-avec-l-ia': { t: 'diag',
    photo: 'l:startup-team-collaborating-project-using-laptops.jpg',
    chips: ['InstaDeep', 'Cynoia', 'Thunders'], source: 'Enquête POV Tech · Tunisie' },
  'deux-nouveaux-fonds-pour-les-startups-africaines-fintech-et-francophonie': { t: 'lens',
    bg: 'f:aerial-view-business-district-night_107420-95719',
    lens: 'f:businesspeople-analyzing-financial-graph-working-business-presentation-startup-company-office-diverse-entrepreneurs-brainstorming-ideas-management-project-discussing-partnership_482257-36880',
    chips: ['26 M$ · First Circle', '40 M€ · Saviu'], sub: 'Casablanca · Afrique francophone · Maghreb' },
  'ethiopie-dodai-motos-electriques-batteries-echangeables': { t: 'card',
    bg: 'f:landscape-shot-simien-mountains-national-park-amhara-ethiopia_181624-30638',
    portrait: 'f:male-courier-carries-heavy-parcel-boxes-drives-slowly-motorbike-wears-protective-helmet-head_496169-2173', stamp: ['3 M$', 'LEVÉS'],
    stats: [['Addis-Abeba', 'Éthiopie']] },
  'l-ia-dans-les-medias-comment-pov-tech-l-utilise': { t: 'diag',
    photo: 'l:female-journalist-taking-interview-her-cameraman.jpg',
    chips: ['Recherche', 'Rédaction', 'Traduction', 'Illustration'], source: 'Nos règles : pas de fausses citations, pas de fausses images' },
  'la-semaine-tech-en-afrique-04-decembre-2026': { t: 'week', no: 2, color: '#ffb547', dates: '28 nov. – 4 déc. 2026', on: ['NG', 'KE', 'ZA', 'GH', 'EG', 'DZ'],
    facts: [['ng', '90 000 km', 'de fibre optique en chantier'], ['ke', '−85 %', 'sur le prix de l’interconnexion'], ['za', '737 M ZAR', 'pour les VTC électriques']] },
  'la-semaine-tech-en-afrique-28-novembre-2026': { t: 'week', no: 1, color: '#55e3eb', dates: 'Fin novembre 2026', on: ['EG', 'ZM', 'SS', 'NG', 'ZA', 'GH'],
    facts: [['eg', 'GPU', 'loués en livres égyptiennes'], ['zm', 'Satellites', 'des règles claires en Zambie'], ['ss', 'Zéro chèque', 'pour l’État au Soudan du Sud']] },
  'proverdy-mesurer-le-carbone-des-entreprises-tunisiennes': { t: 'full',
    photo: 'f:aerial-view-dense-green-coniferous-forest_84443-73794',
    badge: ['Startup', 'de l’année 2026'], sub: 'Tunisie · bilan carbone · IA' },
  'robocare-agriculture-de-precision-ia-tunisie': { t: 'full',
    photo: 'f:female-technologist-agronomist-with-tablet-computer-field-checking-quality-growth-crops-agriculture_342744-593',
    badge: ['−35 %', 'd’eau'], sub: 'Tunisie · oliviers, céréales, tomates' },
  'barrages-tunisie-le-nord-deborde-le-centre-a-soif': { t: 'split',
    a: 'f:aerial-drone-view-vidraru-dam-romania_1268-19331', labelA: 'NORD · ≈ 78 %',
    b: 'f:fishing-boat-dry-ground-top-view_1150-16041', labelB: 'CENTRE · ≤ 13 %',
    badge: ['67 %', 'remplissage national, printemps 2026'] },
  '5g-en-tunisie-la-box-avant-le-smartphone': { t: 'diag',
    photo: 'f:red-white-tower-communications-with-lot-different-antennas-blue-sky-clouds_1127-3496',
    stats: [['×39', 'box 5G en 17 mois'], ['−178 000', 'abonnés ADSL']], source: 'Enquête data : la 5G en Tunisie' },
  'solaire-en-tunisie-on-signe-vite-on-branche-lentement': { t: 'split',
    a: 'f:aerial-view-expansive-solar-farm-rural-armidale-australia_1308-191342', labelA: 'EN SERVICE · 200 MW',
    b: 'f:desert-with-cliffs-dry-filed-with-clear-blue-sky_181624-4158', labelB: 'SUR LE PAPIER · 548 MW',
    badge: ['7,7 %', 'de l’électricité (sept. 2026)'] },
  'le-solaire-du-toit-a-l-usine': { t: 'diag',
    photo: 'l:solaire.jpg',
    stats: [['9,2 %', 'de renouvelables'], ['35 %', 'objectif 2030']], source: 'Tunisie : les ménages en tête de la production solaire' },
  'napafrica-7-terabits-internet-africain-accelere': { t: 'full',
    photo: 'f:black-network-switch-with-optical-fiber-cables_23-2148242677',
    badge: ['7 Tbit/s', 'en pointe'], sub: 'Afrique du Sud · plus de 690 réseaux · ports 800G' },
  'nigeria-aeon-cybersecurite-infrastructures-critiques': { t: 'lens',
    bg: 'f:fiber-optics-abstract-black-wall_1048-14156',
    lens: 'f:cyber-intelligence-group-experts-governmental-hacking-room_482257-121545',
    chips: ['2 M$ levés', 'Nigeria'], sub: 'Banques · énergie · hôpitaux' },
  'payer-avec-son-telephone-en-tunisie': { t: 'lens',
    bg: 'f:blurred-traffic-lights-street-night_23-2147845875',
    lens: 'f:small-business-qr-code-cashless-payment-store_53876-127043',
    chips: ['719 000 wallets', '+53 % en un an'], sub: 'D17 · Flouci · banques · opérateurs' },
  'se-deplacer-a-tunis-aujourd-hui': { t: 'full',
    photo: 'l:tram-mobility.jpg',
    badge: ['Grand Tunis', 'métro léger · TGM · RFR'], sub: 'Bus neufs, trottinettes, VTC : ce qui va changer' },
  'voiture-electrique-qui-achete-et-a-quel-prix': { t: 'full',
    photo: 'l:stock-28840227.jpg',
    badge: ['≈ 50 000 DT', 'les petites électriques'], sub: 'Garantie · recharge · autonomie · revente' },
};

// ---------- text as vector paths (no font needed on the build machine) ----------
const isAr = s => /[\u0600-\u06FF]/.test(String(s));
const arFont = f => (f === F.semi ? FA.semi : FA.bold);
/** Arabic line as runs in visual order (right to left); Latin words and figures keep their own direction and font. */
const AR_CLASS = /[\u0600-\u06FF\u0640:،؛؟!«»]/;
function arRuns(f, text, size) {
  const items = [];
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const chunks = word === '·' ? ['·'] : (word.match(/[\u0600-\u06FF\u0640:،؛؟!«»]+|[^\u0600-\u06FF\u0640:،؛؟!«»]+/g) || []);
    chunks.forEach((t, i) => items.push({ t, ar: AR_CLASS.test(t[0]), n: t === '·', sp: i === 0 && items.length > 0 }));
  }
  const groups = [];
  for (const it of items) {
    const last = groups[groups.length - 1];
    if (last && last.ar === it.ar && !last.n && !it.n) last.t += (it.sp ? ' ' : '') + it.t; else groups.push({ ...it, ar: it.n ? true : it.ar });
  }
  // inside an Arabic group, characters the Arabic font lacks (':' for instance) are drawn in Inter, still right to left
  const out = [];
  for (const g of groups) {
    if (!g.ar) { out.push({ ...g, f, w: f.getAdvanceWidth(g.t, size) }); continue; }
    const af = arFont(f), pieces = [];
    for (const ch of g.t) {
      const own = ch === ' ' ? 'sp' : af.charToGlyph(ch).index > 0, last = pieces[pieces.length - 1];
      if (last && last.own === own && own !== 'sp') last.t += ch; else pieces.push({ t: ch, own });
    }
    pieces.forEach((pc, i) => { const pf = pc.own ? af : f; out.push({ t: pc.t, ar: true, sp: i === 0 ? g.sp : false, f: pf, w: pf.getAdvanceWidth(pc.t, size) }); });
  }
  return out;
}
const arGap = (f, size) => arFont(f).getAdvanceWidth(' ', size);
const advAr = (f, text, size) => { const r = arRuns(f, text, size); return r.reduce((a, x, i) => a + x.w + (i && x.sp ? arGap(f, size) : 0), 0); };
const adv = (f, text, size, track = 0) => isAr(text) ? advAr(f, text, size) : f.getAdvanceWidth(text, size) + track * size * Math.max(0, [...text].length - 1);
function txt(f, text, x, y, size, fill, { track = 0, anchor = 'start' } = {}) {
  if (isAr(text)) {
    const w = advAr(f, text, size); let cx = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x, d = '';
    const r = arRuns(f, text, size);
    for (let i = r.length - 1; i >= 0; i--) { d += r[i].f.getPath(r[i].t, cx, y, size).toPathData(2); cx += r[i].w + (i && r[i].sp ? arGap(f, size) : 0); }
    return `<path d="${d}" fill="${fill}"/>`;
  }
  const w = adv(f, text, size, track);
  let cx = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
  if (!track) return `<path d="${f.getPath(text, cx, y, size).toPathData(2)}" fill="${fill}"/>`;
  let d = '';
  for (const ch of text) { d += f.getPath(ch, cx, y, size).toPathData(2); cx += f.getAdvanceWidth(ch, size) + track * size; }
  return `<path d="${d}" fill="${fill}"/>`;
}
function wrap(f, text, size, max) {
  const lines = []; let line = '';
  for (const word of text.split(/\s+/)) {
    const t = line ? line + ' ' + word : word;
    if (line && adv(f, t, size) > max) { lines.push(line); line = word; } else line = t;
  }
  if (line) lines.push(line);
  for (let i = 1; i < lines.length; i++) if (/^[:;–—?!]/.test(lines[i])) { const [p, ...r] = lines[i].split(' '); lines[i - 1] += ' ' + p; lines[i] = r.join(' '); }
  return lines.filter(Boolean);
}
/** Title block, shrunk until it fits in maxLines. Returns { svg, bottom }. */
function title(text, x, y, max, size, maxLines = 3) {
  let lines;
  for (; size > 34; size -= 2) { lines = wrap(F.display, text, size, max); if (lines.length <= maxLines) break; }
  const lh = size * 1.08;
  const rtl = isAr(text);
  return { svg: lines.map((l, i) => txt(F.display, l, rtl ? x + max : x, y + size + i * lh, size, C.white, { anchor: rtl ? 'end' : 'start' })).join(''), bottom: y + size + (lines.length - 1) * lh + size * 0.3 };
}
function pill(text, x, y, { bg, fg = C.night, size = 20, anchor = 'start', stroke = '' } = {}) {
  const w = adv(F.bold, text, size, 0.1) + size * 1.6, h = size * 2;
  if (anchor === 'end') x -= w;
  return { svg: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}"${stroke ? ` stroke="${stroke}" stroke-width="2"` : ''}/>` + txt(F.bold, text, x + size * 0.8, y + size * 1.36, size, fg, { track: 0.1 }), w, h };
}
const brand = (x, y) => `<svg x="${x}" y="${y - 38}" width="181" height="48" viewBox="0 -6 498 132">${LOGO}</svg>`
  + txt(F.semi, TAGLINE[CUR], x + 199, y - 6, 15, C.mist);
const svg = (inner, defs = '') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${inner}</svg>`);
const lin = (id, horizontal, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">${stops.map(([o, a]) => `<stop offset="${o}" stop-color="${C.night}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const layer = buf => ({ input: buf, left: 0, top: 0 });
// brand bottom-left, photo credit bottom-right, kept inside the 16:9 crop of the home slider
const footer = (acc, credit) => brand(90, 912) + (credit ? txt(F.semi, credit, 1510, 910, 14, 'rgba(255,255,255,.6)', { anchor: 'end' }) : '');
const fit = (f, text, size, max) => Math.min(size, size * max / adv(f, text, size));

// ---------- photos ----------
const PHOTO_DIR = 'content/cover-photos';
let missing = 0;
const cache = new Map();
async function load(src) {
  if (!cache.has(src)) cache.set(src, (async () => {
    if (src.startsWith('l:')) return fs.readFileSync(path.join('src/assets/uploads', src.slice(2)));
    // Freepik photos are kept in the repository once downloaded (npm run cover-photos), so the build
    // does not depend on the Freepik server; a photo not stored yet is still downloaded at build time.
    const kept = path.join(PHOTO_DIR, src.slice(2) + '.jpg');
    if (fs.existsSync(kept)) return fs.readFileSync(kept);
    if (process.env.COVERS_OFFLINE) throw new Error('offline');
    const res = await fetch(`https://img.magnific.com/free-photo/${src.slice(2)}.jpg?w=1800`, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0 (POV Tech site build)' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return Buffer.from(await res.arrayBuffer());
  })().catch(err => { missing++; console.warn(`Cover photo not loaded (${err.message}): ${src.slice(0, 70)}`); return null; }));
  return cache.get(src);
}
/** A photo cropped to a box and cut to a shape; a plain night-blue ground if it could not be loaded. */
async function placed(src, { left = 0, top = 0, w = W, h = H, shape = null, brightness = 1 } = {}) {
  const buf = await load(src);
  let img = buf ? sharp(buf).resize(w, h, { fit: 'cover', position: sharp.strategy.attention }).modulate({ brightness })
    : sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="p" x2="1" y2="1"><stop offset="0" stop-color="#1b2d55"/><stop offset="1" stop-color="${C.night2}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#p)"/></svg>`));
  if (shape) img = sharp(await img.png().toBuffer()).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${shape}</svg>`), blend: 'dest-in' }]);
  return { input: await img.png().toBuffer(), left, top };
}
const creditOf = (...srcs) => srcs.every(s => s.startsWith('f:')) ? CREDIT[CUR][srcs.length > 1 ? 1 : 0] : srcs.some(s => s.startsWith('f:')) ? CREDIT[CUR][2] : '';
/** A company's own logo (file in src/assets/uploads, never redrawn) on a white rounded panel; nothing if the file is missing. */
async function logoPanel(src, { left, top, w, h, pad = 26 }) {
  if (!src) return [];
  const file = path.join('src/assets/uploads', src.replace(/^l:/, ''));
  if (!fs.existsSync(file)) { console.warn('Cover logo missing:', file); return []; }
  const logo = await sharp(fs.readFileSync(file)).resize(w - 2 * pad, h - 2 * pad, { fit: 'inside' }).png().toBuffer();
  const m = await sharp(logo).metadata();
  const panel = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="22" fill="#fff"/></svg>`);
  return [{ input: panel, left, top }, { input: logo, left: left + Math.round((w - m.width) / 2), top: top + Math.round((h - m.height) / 2) }];
}

// ---------- map of Africa for the weekly review (same outlines as the home page) ----------
const MAP = (() => {
  const g = fs.readFileSync(path.join(here, '../src/index.html'), 'utf8').match(/<g class="map-countries"[\s\S]*?<\/g>/)?.[0] || '';
  return Object.fromEntries([...g.matchAll(/<path[^>]*data-iso="([A-Z]+)"[^>]*>/g)].map(m => [m[1], m[0].match(/ d="([^"]+)"/)[1]]));
})();

// ---------- the compositions ----------
const T = {
  // the weekly review: no photo, a map of Africa with the countries of the week lit up, the dates and three key facts.
  // One colour and one issue number per week, so each cover is unique and the series stays recognisable.
  // `tall` draws the same cover in 9:16 (1080×1920) for the reel, the stories and the video thumbnail.
  async week(c, a, tall = false) {
    const w = tall ? 1080 : W, h = tall ? 1920 : H, acc = c.color, rtl = CUR === 'ar';
    // map box and text column: the text is on the reading side (right in Arabic), the map on the other
    const m = tall ? { x: 150, y: 470, s: 1.86 } : { x: rtl ? 40 : 800, y: 70, s: 1.86 };
    const tx = tall ? 84 : rtl ? 860 : 90, tw = tall ? 912 : 650;
    const X = tx + (rtl ? tw : 0), anchor = rtl ? 'end' : 'start', dir = rtl ? -1 : 1;
    const land = Object.entries(MAP).map(([k, d]) => `<path d="${d}" fill="${c.on.includes(k) ? acc : '#17305a'}" stroke="${c.on.includes(k) ? C.night : '#3f6c92'}" stroke-width="${c.on.includes(k) ? 1.2 : 0.6}"/>`).join('');
    const lit = c.on.map(k => MAP[k] ? `<path d="${MAP[k]}" fill="${acc}"/>` : '').join('');
    const cx = m.x + 210 * m.s, cy = m.y + 205 * m.s;
    const grid = Array.from({ length: Math.ceil(w / 60) }, (_, i) => `<path d="M${i * 60} 0V${h}"/>`).join('') + Array.from({ length: Math.ceil(h / 60) }, (_, i) => `<path d="M0 ${i * 60}H${w}"/>`).join('');
    const rings = [300, 390, 480].map((r, i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${acc}" stroke-opacity="${0.26 - i * 0.07}" stroke-width="2"${i === 1 ? ' stroke-dasharray="4 14"' : ''}/>`).join('');
    const no = `${c.issue} ${c.no}`;
    const ts = tall ? 96 : 76, t1 = fit(F.display, c.name[0], ts, tw), t2 = fit(F.display, c.name[1], ts, tw);
    const top = tall ? 300 : 118;
    const pl = pill(rtl ? no : no.toUpperCase(), X, tall ? 214 : 72, { bg: acc, size: tall ? 28 : 22, anchor });
    const y1 = top + (tall ? 80 : 88);
    let out = pl.svg + txt(F.display, c.name[0], X, y1, t1, C.white, { anchor }) + txt(F.display, c.name[1], X, y1 + ts * 1.14, t2, acc, { anchor });
    const dates = txt(F.semi, c.dates, X + dir * (pl.w + 22), (tall ? 214 : 72) + (tall ? 38 : 30), tall ? 32 : 26, C.mist, { anchor });
    // three facts: flag, figure, label
    const fy = tall ? 1278 : 408, fh = tall ? 150 : 142, gap = tall ? 14 : 14, flags = [];
    c.facts.forEach(([flag, n, l], i) => {
      const y = fy + i * (fh + gap), fw = tall ? 116 : 100, fhh = fw * 0.75, fx = rtl ? tx + tw - 26 - fw : tx + 26, x2 = rtl ? fx - 26 : fx + fw + 26, room = tw - fw - 78;
      out += `<rect x="${tx}" y="${y}" width="${tw}" height="${fh}" rx="24" fill="#0f1d3d" fill-opacity=".9" stroke="${acc}" stroke-opacity=".38" stroke-width="2"/><rect x="${rtl ? tx + tw - 8 : tx}" y="${y + 24}" width="8" height="${fh - 48}" rx="4" fill="${acc}"/>`
        + txt(F.display, n, x2, y + fh * 0.5, fit(F.display, n, tall ? 58 : 52, room), acc, { anchor }) + txt(F.semi, l, x2, y + fh * 0.8, fit(F.semi, l, tall ? 31 : 27, room), C.white, { anchor });
      if (flag) flags.push({ flag, x: Math.round(fx), y: Math.round(y + (fh - fhh) / 2), w: fw, h: Math.round(fhh) });
      else out += `<svg x="${fx}" y="${y + (fh - fw) / 2}" width="${fw}" height="${fw}" viewBox="0 0 420 410">${Object.values(MAP).map(d => `<path d="${d}" fill="${acc}"/>`).join('')}</svg>`;
    });
    const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>
      <radialGradient id="r" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${tall ? 900 : 820}"><stop offset="0" stop-color="#1b3f6e"/><stop offset=".55" stop-color="#101f42"/><stop offset="1" stop-color="${C.night}"/></radialGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#r)"/><g stroke="#fff" stroke-opacity=".035">${grid}</g>${rings}
      <g transform="translate(${m.x} ${m.y}) scale(${m.s})">${land}</g></svg>`);
    const glow = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><g transform="translate(${m.x} ${m.y}) scale(${m.s})">${lit}</g></svg>`)).blur(20).png().toBuffer();
    const front = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${out}${dates}${tall ? `<svg x="84" y="96" width="318" height="84" viewBox="0 -6 498 132">${LOGO}</svg>` : brand(rtl ? 90 : 90, 938)}</svg>`);
    const fl = await Promise.all(flags.map(async f => ({ left: f.x, top: f.y, input: await sharp(fs.readFileSync(path.join('node_modules/flag-icons/flags/4x3', f.flag + '.svg'))).resize(f.w, f.h, { fit: 'fill' }).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${f.w}" height="${f.h}"><rect width="${f.w}" height="${f.h}" rx="12"/></svg>`), blend: 'dest-in' }]).png().toBuffer() })));
    return [layer(bg), layer(glow), layer(front), ...fl];
  },
  // two places side by side, cut by a diagonal in the pillar colour, an arc between them and a key figure
  async split(c, a) {
    const t = title(a.title, 90, 610, 1220, 60, 3);
    const k = pill(a.kicker, 90, 530, { bg: a.acc });
    const lA = pill(c.labelA, 270, 372, { bg: 'rgba(11,19,43,.85)', fg: C.white, size: 17 });
    const lB = pill(c.labelB, 1290, 342, { bg: 'rgba(11,19,43,.85)', fg: C.white, size: 17, anchor: 'end' });
    return [
      await placed(c.a, { w: 905, h: H, shape: '<polygon points="0,0 905,0 735,1000 0,1000"/>', brightness: 0.9 }),
      await placed(c.b, { left: 745, w: 855, h: H, shape: '<polygon points="170,0 855,0 855,1000 0,1000"/>', brightness: 0.85 }),
      layer(svg(`<polygon points="905,0 915,0 745,1000 735,1000" fill="${a.acc}"/><rect width="${W}" height="${H}" fill="url(#g)"/>`, lin('g', false, [[0, 0], [0.34, 0.1], [0.56, 0.86], [1, 0.98]]))),
      layer(svg(`<path d="M430 330 C 620 60, 1000 40, 1230 300" fill="none" stroke="${a.acc}" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/>
        <circle cx="430" cy="330" r="15" fill="${a.acc}"/><circle cx="430" cy="330" r="30" fill="none" stroke="${a.acc}" stroke-width="3" opacity=".6"/>
        <circle cx="1230" cy="300" r="15" fill="${C.white}"/><circle cx="1230" cy="300" r="30" fill="none" stroke="${C.white}" stroke-width="3" opacity=".6"/>
        ${lA.svg}${lB.svg}
        <rect x="1215" y="72" width="300" height="150" rx="24" fill="rgba(11,19,43,.88)" stroke="${a.acc}" stroke-width="2"/>
        ${txt(F.display, c.badge[0], 1365, 152, fit(F.display, c.badge[0], 64, 260), a.acc, { anchor: 'middle' })}
        ${txt(F.semi, c.badge[1], 1365, 192, 20, C.mist, { anchor: 'middle' })}
        ${k.svg}${t.svg}${footer(a.acc, creditOf(c.a, c.b))}`)),
    ];
  },
  // a city or scene behind, the subject inside a round "lens" ringed in the pillar colour
  async lens(c, a) {
    const k = pill(a.kicker, 90, 120, { bg: a.acc });
    const t = title(a.title, 90, 190, 700, 74, 4);
    const sub = c.sub ? txt(F.semi, c.sub, 90, t.bottom + 46, fit(F.semi, c.sub, 23, 720), C.mist) : '';
    const chips = (c.chips || []).map((ch, i) => pill(ch, i ? 1480 : 830, i ? 760 : 200, { bg: C.white, size: 21, anchor: i ? 'end' : 'start' }).svg).join('');
    return [
      await placed(c.bg, { brightness: 0.55 }),
      layer(svg(`<rect width="${W}" height="${H}" fill="url(#g)"/>`, lin('g', true, [[0, 0.97], [0.45, 0.82], [0.75, 0.22], [1, 0.35]]))),
      await placed(c.lens, { left: 1155 - 313, top: 480 - 313, w: 626, h: 626, shape: '<circle cx="313" cy="313" r="313"/>' }),
      layer(svg(`<circle cx="1155" cy="480" r="318" fill="none" stroke="${a.acc}" stroke-width="10"/>
        <circle cx="1155" cy="480" r="350" fill="none" stroke="${a.acc}" stroke-width="2" stroke-dasharray="4 10" opacity=".7"/>
        ${chips}${k.svg}${t.svg}${sub}${footer(a.acc, creditOf(c.bg, c.lens))}`)),
    ];
  },
  // a landscape behind, a person framed like a passport page, with a round stamp
  async card(c, a) {
    const k = pill(a.kicker, 90, 120, { bg: a.acc });
    const t = title(a.title, 90, 190, 780, 74, 4);
    const col = 760 / c.stats.length;
    const stats = c.stats.map(([n, l], i) => txt(F.display, n, 90 + i * col, t.bottom + 100, fit(F.display, n, 64, col - 30), a.acc) + txt(F.semi, l, 90 + i * col, t.bottom + 138, fit(F.semi, l, 20, col - 30), C.mist)).join('');
    const stamp = `<g transform="rotate(-14 1070 790)"><circle cx="1070" cy="790" r="104" fill="${a.acc}"/><circle cx="1070" cy="790" r="88" fill="none" stroke="${C.night}" stroke-width="3" stroke-dasharray="6 6"/>
      ${txt(F.display, c.stamp[0], 1070, 790, fit(F.display, c.stamp[0], 40, 140), C.night, { anchor: 'middle' })}${txt(F.display, c.stamp[1], 1070, 828, fit(F.display, c.stamp[1], 34, 140), C.night, { anchor: 'middle' })}</g>`;
    return [
      await placed(c.bg, { brightness: 0.6 }),
      layer(svg(`<rect width="${W}" height="${H}" fill="url(#g)"/><rect x="1062" y="92" width="456" height="736" rx="38" fill="${C.white}"/>`, lin('g', true, [[0, 0.97], [0.5, 0.84], [0.72, 0.28], [1, 0.32]]))),
      await placed(c.portrait, { left: 1080, top: 110, w: 420, h: 700, shape: '<rect width="420" height="700" rx="28"/>' }),
      layer(svg(stamp + k.svg + t.svg + stats + footer(a.acc, creditOf(c.bg, c.portrait)))),
    ];
  },
  // the photo on the right, cut on a diagonal; key figures or names on the left
  async diag(c, a) {
    const k = pill(a.kicker, 90, 110, { bg: a.acc });
    const t = title(a.title, 90, 175, 700, 64, 4);
    let block = '';
    if (c.stats) block = c.stats.map(([n, l], i) => {
      const x = 90 + i * 235;
      return `<rect x="${x}" y="630" width="215" height="160" rx="20" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.14)"/><rect x="${x}" y="630" width="215" height="6" rx="3" fill="${a.acc}"/>`
        + txt(F.display, n, x + 22, 716, fit(F.display, n, 46, 175), C.white) + txt(F.semi, l, x + 22, 758, fit(F.semi, l, 18, 150), C.mist);
    }).join('');
    else if (c.chips) {
      let x = 90, y = 690;
      block = c.chips.map(ch => {
        let p = pill(ch, x, y, { bg: 'rgba(255,255,255,.07)', fg: C.white, size: 20, stroke: a.acc });
        if (x + p.w > 740) { x = 90; y += 58; p = pill(ch, x, y, { bg: 'rgba(255,255,255,.07)', fg: C.white, size: 20, stroke: a.acc }); }
        x += p.w + 12; return p.svg;
      }).join('');
    }
    return [
      await placed(c.photo, { left: 760, w: 840, h: H, shape: '<polygon points="200,0 840,0 840,1000 0,1000"/>', brightness: 0.95 }),
      layer(svg(`<polygon points="960,0 972,0 772,1000 760,1000" fill="${a.acc}"/>`)),
      ...await logoPanel(c.logo, { left: 1190, top: 70, w: 340, h: 190 }),
      layer(svg(k.svg + t.svg + block + (c.source ? txt(F.semi, c.source, 90, 845, fit(F.semi, c.source, 16, 640), 'rgba(255,255,255,.6)') : '') + footer(a.acc, c.illus ? CREDIT_ILLUS[CUR] : creditOf(c.photo)))),
    ];
  },
  // the photo full frame, framed by corner marks in the pillar colour, the title at the bottom
  async full(c, a) {
    const t = title(a.title, 90, 590, 1150, 66, 3);
    const k = pill(a.kicker, 90, 512, { bg: a.acc });
    const sub = c.sub ? txt(F.semi, c.sub, 90, Math.min(t.bottom + 40, 862), 23, C.mist) : '';
    const corner = (x, y, dx, dy) => `<path d="M${x} ${y + dy * 70} L${x} ${y} L${x + dx * 70} ${y}" fill="none" stroke="${a.acc}" stroke-width="8" stroke-linecap="round"/>`;
    const bw = Math.max(300, adv(F.display, c.badge[0], 60) + 60, adv(F.semi, c.badge[1], 20) + 60);
    return [
      await placed(c.photo, { brightness: 0.92 }),
      layer(svg(`<rect width="${W}" height="${H}" fill="url(#g)"/>`, lin('g', false, [[0, 0.15], [0.35, 0.05], [0.55, 0.8], [1, 0.97]]))),
      layer(svg(corner(60, 60, 1, 1) + corner(1540, 60, -1, 1)
        + `<rect x="${1510 - bw}" y="90" width="${bw}" height="150" rx="24" fill="rgba(11,19,43,.88)" stroke="${a.acc}" stroke-width="2"/>`
        + txt(F.display, c.badge[0], 1510 - bw / 2, 170, 60, a.acc, { anchor: 'middle' }) + txt(F.semi, c.badge[1], 1510 - bw / 2, 210, 20, C.mist, { anchor: 'middle' })
        + k.svg + t.svg + sub + footer(a.acc, creditOf(c.photo)))),
    ];
  },
};

// ---------- build ----------
const dir = path.join(OUT, 'assets/uploads/covers');
fs.mkdirSync(dir, { recursive: true });
let built = 0;
for (const [slug, c] of Object.entries(COVERS)) {
  const file = path.join('content/articles', slug + '.json');
  if (!fs.existsSync(file)) { console.warn('Cover skipped, no article:', slug); continue; }
  const art = JSON.parse(fs.readFileSync(file, 'utf8'));
  const v = ACCENT[art.vertical] ? art.vertical : 'other';
  for (const lang of LANGS) {
    CUR = lang;
    const kind = art.kind || 'Article', li = ['en', 'ar', 'tr'].indexOf(lang);
    const kicker = lang === 'fr' ? `${PILLAR[v]} · ${kind}` : `${PILLAR_I18N[lang][v]} · ${KIND_I18N[kind]?.[li] ?? kind}`;
    const a = { title: (lang === 'fr' ? art.title : art[lang]?.title) || art.title, acc: ACCENT[v], kicker: lang === 'tr' ? kicker.toLocaleUpperCase('tr') : kicker.toUpperCase() };
    const cl = Object.fromEntries(Object.entries(c).map(([k, x]) => [k, trC(x, lang, k)]));
    if (c.t === 'week') Object.assign(cl, { issue: trS('N°', lang), name: [trS('La semaine tech', lang), trS('en Afrique', lang)] });
    try {
      const layers = await T[c.t](cl, a);
      if (c.t === 'week') fs.writeFileSync(path.join(dir, `${slug}-reel${lang === 'fr' ? '' : '-' + lang}.jpg`), await sharp({ create: { width: 1080, height: 1920, channels: 3, background: C.night } }).composite(await T.week(cl, a, true)).jpeg({ quality: 84, mozjpeg: true }).toBuffer());
      const buf = await sharp({ create: { width: W, height: H, channels: 3, background: C.night } }).composite(layers).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
      fs.writeFileSync(path.join(dir, slug + (lang === 'fr' ? '' : '-' + lang) + '.jpg'), buf); if (lang === 'fr') built++;
    } catch (err) { console.warn(`Cover not built (${err.message}): ${slug} [${lang}]`); }
  }
}
console.log(`Covers built: ${built}/${Object.keys(COVERS).length}` + (missing ? ` (${missing} photo(s) not loaded, drawn on a plain ground)` : ''));
