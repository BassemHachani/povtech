/* Povi — the POV Tech assistant.
   Answers from the site's own articles and videos (assets/povi-index.json), in the page language,
   reads summaries and the day's news aloud (recorded summaries when they exist, the browser's voice otherwise),
   and points to the full article or video. No external service: nothing typed leaves the reader's browser. */
(function(){
  if (window.__povi) return; window.__povi = true;
  var base = (window.POVI_BASE || '');
  var L = function(){ var l = document.documentElement.lang || 'fr'; return ['fr','en','ar','tr'].indexOf(l) > -1 ? l : 'fr'; };

  var TX = {
    name: {fr:'Povi',en:'Povi',ar:'بوفي',tr:'Povi'},
    role: {fr:'Assistant POV Tech',en:'POV Tech assistant',ar:'مساعد POV Tech',tr:'POV Tech asistanı'},
    open: {fr:'Parler à Povi, l’assistant de POV Tech',en:'Talk to Povi, the POV Tech assistant',ar:'تحدّث مع بوفي، مساعد POV Tech',tr:'POV Tech asistanı Povi ile konuşun'},
    close: {fr:'Fermer',en:'Close',ar:'إغلاق',tr:'Kapat'},
    hello: {fr:'Salut ! Je suis Povi. Je connais tous les articles et vidéos de POV Tech. Pose-moi une question, ou choisis :',en:'Hi! I’m Povi. I know every POV Tech story and video. Ask me anything, or pick one:',ar:'مرحبًا! أنا بوفي. أعرف كل مقالات وفيديوهات POV Tech. اسألني أي سؤال أو اختر:',tr:'Merhaba! Ben Povi. POV Tech’in tüm haberlerini ve videolarını biliyorum. Bir soru sorun ya da seçin:'},
    note: {fr:'Je réponds à partir des articles du site. Pour le détail, ouvre toujours l’article complet.',en:'I answer from the site’s articles. For the details, always open the full story.',ar:'أجيب انطلاقًا من مقالات الموقع. للتفاصيل، افتح المقال كاملًا.',tr:'Sitedeki haberlerden yanıt veriyorum. Ayrıntılar için haberin tamamını açın.'},
    ph: {fr:'Ta question… (ex. 5G, solaire, startups)',en:'Your question… (e.g. 5G, solar, startups)',ar:'سؤالك… (مثلًا: الجيل الخامس، الطاقة الشمسية)',tr:'Sorunuz… (ör. 5G, güneş, girişimler)'},
    send: {fr:'Envoyer',en:'Send',ar:'إرسال',tr:'Gönder'},
    c_today: {fr:'📰 Les infos du jour',en:'📰 Today’s news',ar:'📰 أخبار اليوم',tr:'📰 Günün haberleri'},
    c_listen: {fr:'🎧 Écouter un résumé',en:'🎧 Listen to a summary',ar:'🎧 استمع إلى ملخّص',tr:'🎧 Özet dinle'},
    c_green: {fr:'🌿 GreenTech',en:'🌿 GreenTech',ar:'🌿 التكنولوجيا الخضراء',tr:'🌿 GreenTech'},
    c_video: {fr:'▶️ Vidéos',en:'▶️ Videos',ar:'▶️ فيديوهات',tr:'▶️ Videolar'},
    c_partner: {fr:'🤝 Devenir partenaire',en:'🤝 Become a partner',ar:'🤝 كن شريكًا',tr:'🤝 Ortak olun'},
    today: {fr:'Voici les dernières infos de POV Tech. Je te les lis ?',en:'Here is the latest from POV Tech. Shall I read it to you?',ar:'إليك آخر أخبار POV Tech. هل أقرأها لك؟',tr:'POV Tech’ten son haberler. Sizin için okuyayım mı?'},
    readAll: {fr:'🔊 Lire les titres',en:'🔊 Read the headlines',ar:'🔊 اقرأ العناوين',tr:'🔊 Başlıkları oku'},
    stop: {fr:'⏹ Arrêter',en:'⏹ Stop',ar:'⏹ إيقاف',tr:'⏹ Durdur'},
    listenList: {fr:'Ces articles ont un résumé audio enregistré :',en:'These stories have a recorded audio summary:',ar:'لهذه المقالات ملخّص صوتي مسجّل:',tr:'Bu haberlerin kayıtlı sesli özeti var:'},
    found: {fr:'Voici ce que j’ai trouvé sur POV Tech :',en:'Here is what I found on POV Tech:',ar:'هذا ما وجدته في POV Tech:',tr:'POV Tech’te bulduklarım:'},
    none: {fr:'Je n’ai pas encore d’article sur ce sujet. Voici les plus récents. Tu peux aussi proposer le sujet à la rédaction.',en:'We have no story on this yet. Here are the latest ones. You can also suggest the topic to the newsroom.',ar:'لا يوجد لدينا مقال حول هذا الموضوع بعد. إليك الأحدث. يمكنك أيضًا اقتراح الموضوع على هيئة التحرير.',tr:'Bu konuda henüz haberimiz yok. İşte en yenileri. Konuyu yazı ekibine de önerebilirsiniz.'},
    suggest: {fr:'Proposer un sujet',en:'Suggest a story',ar:'اقترح موضوعًا',tr:'Konu önerin'},
    read: {fr:'Lire l’article',en:'Read the story',ar:'اقرأ المقال',tr:'Haberi oku'},
    listen: {fr:'Écouter',en:'Listen',ar:'استمع',tr:'Dinle'},
    watch: {fr:'Voir la vidéo',en:'Watch the video',ar:'شاهد الفيديو',tr:'Videoyu izle'},
    more: {fr:'Pour aller plus loin :',en:'To go further:',ar:'للمزيد:',tr:'Daha fazlası için:'},
    videos: {fr:'Nos dernières vidéos « دقيقة Tech » :',en:'Our latest “دقيقة Tech” videos:',ar:'آخر فيديوهات «دقيقة Tech»:',tr:'Son “دقيقة Tech” videolarımız:'},
    partner: {fr:'POV Tech propose aux ONG, bailleurs et entreprises des séries sponsorisées, du parrainage de rubrique, des dossiers data, de la production vidéo et la couverture d’événements. Tout contenu financé est signalé « Partenariat ».',en:'POV Tech offers NGOs, funders and companies sponsored series, section sponsorship, data reports, video production and event coverage. All paid content is labelled “Partnership”.',ar:'تقترح POV Tech على المنظمات والمانحين والشركات سلاسل برعاية، ورعاية الأقسام، وملفات بيانات، وإنتاج فيديو، وتغطية الفعاليات. كل محتوى ممول يحمل إشارة «شراكة».',tr:'POV Tech, STK’lara, fon sağlayıcılara ve şirketlere sponsorlu seriler, bölüm sponsorluğu, veri dosyaları, video prodüksiyon ve etkinlik haberciliği sunar. Ücretli tüm içerikler “İş birliği” olarak etiketlenir.'},
    partnerBtn: {fr:'Voir les offres',en:'See the offers',ar:'اطّلع على العروض',tr:'Teklifleri görün'},
    about: {fr:'POV Tech est un média tech né à Tunis, publié en français, arabe, anglais et turc. Il couvre la GreenTech, l’IA, la fintech, les télécoms, la mobilité et le corridor Türkiye ↔ Afrique, avec des articles, des enquêtes data, des vidéos courtes et de l’audio.',en:'POV Tech is a tech media outlet born in Tunis, published in French, Arabic, English and Turkish. It covers GreenTech, AI, fintech, telecoms, mobility and the Türkiye ↔ Africa corridor, with stories, data investigations, short videos and audio.',ar:'POV Tech وسيلة إعلام تقنية وُلدت في تونس، تصدر بالفرنسية والعربية والإنجليزية والتركية. تغطي التكنولوجيا الخضراء والذكاء الاصطناعي والتكنولوجيا المالية والاتصالات والتنقل وممر تركيا ↔ إفريقيا، عبر مقالات وتحقيقات بالبيانات وفيديوهات قصيرة ومحتوى صوتي.',tr:'POV Tech, Tunus’ta doğmuş; Fransızca, Arapça, İngilizce ve Türkçe yayımlanan bir teknoloji medyası. GreenTech, yapay zekâ, fintek, telekom, ulaşım ve Türkiye ↔ Afrika koridorunu haber, veri araştırması, kısa video ve sesli içerikle ele alır.'},
    contact: {fr:'Tu peux écrire à la rédaction par e-mail ou WhatsApp depuis le bas de chaque page.',en:'You can reach the newsroom by email or WhatsApp from the bottom of every page.',ar:'يمكنك مراسلة هيئة التحرير بالبريد الإلكتروني أو واتساب من أسفل كل صفحة.',tr:'Yazı ekibine her sayfanın altındaki e-posta veya WhatsApp ile ulaşabilirsiniz.'},
    noVoice: {fr:'Ton navigateur n’a pas de voix pour cette langue. Je l’affiche en texte.',en:'Your browser has no voice for this language, so here is the text.',ar:'لا يتوفّر متصفّحك على صوت لهذه اللغة، لذلك أعرض النص.',tr:'Tarayıcınızda bu dil için ses yok, metin olarak gösteriyorum.'},
    aiVoice: {fr:'Voix de synthèse de ton appareil',en:'Your device’s synthetic voice',ar:'الصوت الاصطناعي لجهازك',tr:'Cihazınızın sentetik sesi'},
    recVoice: {fr:'Résumé enregistré',en:'Recorded summary',ar:'ملخّص مسجّل',tr:'Kayıtlı özet'},
    loading: {fr:'Je cherche…',en:'Searching…',ar:'أبحث…',tr:'Arıyorum…'}
  };
  var t = function(k){ var o = TX[k]; return o ? (o[L()] || o.fr) : k; };
  var VERT = {
    ai:{fr:'IA & DeepTech',en:'AI & DeepTech',ar:'الذكاء الاصطناعي',tr:'Yapay Zekâ'}, fintech:{fr:'Fintech',en:'Fintech',ar:'التكنولوجيا المالية',tr:'Fintek'},
    green:{fr:'GreenTech',en:'GreenTech',ar:'التكنولوجيا الخضراء',tr:'GreenTech'}, mobility:{fr:'Mobilité',en:'Mobility',ar:'التنقل',tr:'Ulaşım'},
    auto:{fr:'Auto',en:'Auto',ar:'السيارات',tr:'Otomotiv'}, telecom:{fr:'Télécoms',en:'Telecoms',ar:'الاتصالات',tr:'Telekom'},
    corridor:{fr:'Türkiye ↔ Afrique',en:'Türkiye ↔ Africa',ar:'تركيا ↔ إفريقيا',tr:'Türkiye ↔ Afrika'}, devices:{fr:'Smart Devices',en:'Smart Devices',ar:'الأجهزة الذكية',tr:'Akıllı Cihazlar'}, other:{fr:'Tech',en:'Tech',ar:'تكنولوجيا',tr:'Teknoloji'}
  };
  // words that point to a section, in the four languages
  var TOPIC = {
    telecom:'5g 4g fibre fiber internet adsl telecom telecoms telecommunication operateur ooredoo orange cable satellite reseau network اتصالات انترنت الياف الجيل الخامس شبكة telekom fiber internet',
    green:'green greentech solaire solar energie energy eau water barrage barrages dam dams climat climate carbone carbon biogaz biogas recyclage recycling agriculture agritech irrigation environnement environment طاقة شمسية مياه سدود سد مناخ كربون فلاحة بيئة yesil gunes enerji su baraj iklim karbon tarim',
    fintech:'fintech paiement payment mobile money wallet banque bank flouci d17 credit دفع بنوك محفظة odeme banka',
    ai:'ia ai intelligence artificielle artificial instadeep algorithme machine learning chatgpt ذكاء اصطناعي yapay zeka',
    mobility:'mobilite mobility bus metro tgm transport vtc bolt yassir trottinette scooter تنقل حافلات مترو ulasim otobus',
    auto:'voiture voitures electrique ev vehicule vehicle recharge charging سيارة كهربائية otomobil elektrikli',
    corridor:'turquie turkiye turkey istanbul corridor turk تركيا اسطنبول turkiye istanbul',
    devices:'smartphone telephone phone ordinateur pc laptop ecran screen device هاتف حاسوب telefon bilgisayar'
  };
  var norm = function(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')
    .replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim(); };
  var STOP = ' le la les un une des de du d l et ou en au aux sur pour par avec que qui quoi est sont ce cet cette ces mon ma mes ton ta tes je tu il elle on nous vous ils a y the of and or to in on for with is are what who how about me my your you it this that do does an في من على الى عن ما ماذا هل هو هي هذا هذه كيف مع و ve bir bu ne nasil ile icin mi mu da de hakkinda ';
  var tokens = function(s){ return norm(s).split(' ').filter(function(w){ return w.length > 1 && STOP.indexOf(' '+w+' ') < 0; })
    .map(function(w){ return /^[\u0600-\u06FF]/.test(w) && w.length > 4 ? w.replace(/^(وال|بال|كال|فال|لل|ال|و)/, '') : w; }); };
  // too common to tell two stories apart
  var GEN = ' tunisie tunisia tunus تونس afrique africa afrika افريقيا tech pov tunisien tunisienne tunisiennes tunisiens 2025 2026 ';

  var DATA = null, loading = null;
  var load = function(){ if (DATA) return Promise.resolve(DATA); if (loading) return loading;
    loading = fetch(base + 'assets/povi-index.json').then(function(r){ return r.json(); }).then(function(d){
      d.articles.forEach(function(a){ a._n = {}; ['fr','en','ar','tr'].forEach(function(l){ a._n[l] = { t: norm(a.t[l]), s: norm(a.su[l]), x: norm(a.x[l]) }; }); });
      DATA = d; return d; }); return loading; };

  var search = function(q){
    var l = L(), qs = tokens(q); if (!qs.length) return [];
    var topics = Object.keys(TOPIC).filter(function(k){ var ws = ' '+norm(TOPIC[k])+' '; return qs.some(function(w){ return ws.indexOf(' '+w+' ') > -1; }); });
    return DATA.articles.map(function(a){
      var sc = 0, n = a._n[l], nf = a._n.fr;
      qs.forEach(function(w){
        if (n.t.indexOf(w) > -1) sc += 6; else if (nf.t.indexOf(w) > -1) sc += 4;
        if (n.s.indexOf(w) > -1) sc += 3;
        if (n.x.indexOf(w) > -1) sc += 1;
      });
      if (topics.indexOf(a.v) > -1) sc += 4;
      return { a: a, sc: sc };
    }).filter(function(r){ return r.sc >= 4; }).sort(function(x, y){ return y.sc - x.sc || y.a.d.localeCompare(x.a.d); }).slice(0, 3).map(function(r){ return r.a; });
  };

  // ---------- speech: recorded file first, else the device voice
  var player = new Audio(), speaking = null;
  var stopAll = function(){ try{ player.pause(); }catch(e){} if (window.speechSynthesis) speechSynthesis.cancel(); setTalk(false); if (speaking) { speaking.textContent = speaking._label; speaking = null; } };
  var voiceFor = function(l){ if (!window.speechSynthesis) return null; var vs = speechSynthesis.getVoices(); var want = {fr:'fr',en:'en',ar:'ar',tr:'tr'}[l];
    return vs.filter(function(v){ return v.lang && v.lang.toLowerCase().indexOf(want) === 0; }).sort(function(a, b){ return (b.localService?0:1) - (a.localService?0:1); })[0] || null; };
  var speak = function(text, btn){
    stopAll(); var l = L(), v = voiceFor(l);
    if (!v) { say(t('noVoice')); return; }
    var u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 1;
    u.onend = u.onerror = function(){ setTalk(false); if (btn) { btn.textContent = btn._label; speaking = null; } };
    if (btn) { btn._label = btn._label || btn.textContent; btn.textContent = t('stop'); speaking = btn; }
    setTalk(true); speechSynthesis.speak(u);
  };
  var playFile = function(src, btn){
    stopAll(); player.src = base + src; btn._label = btn._label || btn.textContent; btn.textContent = t('stop'); speaking = btn;
    setTalk(true); player.onended = player.onerror = function(){ setTalk(false); btn.textContent = btn._label; speaking = null; }; player.play().catch(function(){ setTalk(false); });
  };
  var toggle = function(btn, fn){ if (speaking === btn) { stopAll(); return; } fn(); };

  // ---------- avatar (original character: a small round robot with headphones)
  var AVATAR = '<svg class="povi-face" viewBox="0 0 120 120" aria-hidden="true">'
    + '<defs><linearGradient id="pvg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c2a55"/><stop offset="1" stop-color="#0B132B"/></linearGradient></defs>'
    + '<line x1="60" y1="14" x2="60" y2="28" stroke="#bfc9dc" stroke-width="4" stroke-linecap="round"/><circle class="povi-ant" cx="60" cy="11" r="7" fill="#D8FF48"/>'
    + '<path d="M14 64a46 46 0 0 1 92 0" fill="none" stroke="#D8FF48" stroke-width="7" stroke-linecap="round"/>'
    + '<rect x="22" y="28" width="76" height="70" rx="30" fill="url(#pvg)" stroke="#55E3EB" stroke-width="3"/>'
    + '<rect x="32" y="42" width="56" height="38" rx="18" fill="#0a1a33"/>'
    + '<g class="povi-eyes"><ellipse cx="47" cy="58" rx="6" ry="7.5" fill="#55E3EB"/><ellipse cx="73" cy="58" rx="6" ry="7.5" fill="#55E3EB"/>'
    + '<circle cx="49" cy="55" r="2" fill="#fff"/><circle cx="75" cy="55" r="2" fill="#fff"/></g>'
    + '<rect class="povi-mouth" x="52" y="70" width="16" height="4" rx="2" fill="#D8FF48"/>'
    + '<circle cx="36" cy="72" r="4" fill="#ff8fa3" opacity=".55"/><circle cx="84" cy="72" r="4" fill="#ff8fa3" opacity=".55"/>'
    + '<rect x="8" y="56" width="16" height="26" rx="7" fill="#D8FF48"/><rect x="96" y="56" width="16" height="26" rx="7" fill="#D8FF48"/>'
    + '<text x="60" y="94" text-anchor="middle" font-family="Inter,sans-serif" font-size="9" font-weight="800" fill="#55E3EB">POV</text></svg>';

  // ---------- UI
  var root = document.createElement('div'); root.className = 'povi';
  root.innerHTML = '<button type="button" class="povi-launch" aria-haspopup="dialog" aria-expanded="false">' + AVATAR + '<span class="povi-dot"></span></button>'
    + '<section class="povi-panel" role="dialog" aria-modal="false" hidden>'
    + '<header class="povi-head"><div class="povi-ava">' + AVATAR + '</div><div><b class="povi-name"></b><small class="povi-role"></small></div><button type="button" class="povi-x">×</button></header>'
    + '<div class="povi-log" aria-live="polite"></div>'
    + '<form class="povi-form"><input class="povi-in" type="text" autocomplete="off" maxlength="200"><button type="submit" class="povi-send"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z" fill="currentColor"/></svg></button></form>'
    + '<p class="povi-note"></p></section>';
  document.body.appendChild(root);
  var launch = root.querySelector('.povi-launch'), panel = root.querySelector('.povi-panel'), log = root.querySelector('.povi-log'),
      form = root.querySelector('.povi-form'), input = root.querySelector('.povi-in');
  var setTalk = function(on){ root.classList.toggle('is-talking', !!on); };
  var labels = function(){
    launch.setAttribute('aria-label', t('open')); panel.setAttribute('aria-label', t('role'));
    root.querySelector('.povi-name').textContent = t('name'); root.querySelector('.povi-role').textContent = t('role');
    root.querySelector('.povi-x').setAttribute('aria-label', t('close')); input.placeholder = t('ph');
    root.querySelector('.povi-send').setAttribute('aria-label', t('send')); root.querySelector('.povi-note').textContent = t('note');
  };
  var el = function(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  var bubble = function(who){ var b = el('div', 'povi-msg ' + who); log.appendChild(b); requestAnimationFrame(function(){ log.scrollTop = log.scrollHeight; }); return b; };
  var say = function(text){ var b = bubble('bot'); b.appendChild(el('p', '', text)); return b; };
  var chips = function(b){ var w = el('div', 'povi-chips');
    [['c_today', today], ['c_listen', listenList], ['c_green', function(){ answer('GreenTech solaire eau climat'); }], ['c_video', videos], ['c_partner', partner]].forEach(function(c){
      var x = el('button', 'povi-chip', t(c[0])); x.type = 'button'; x.onclick = function(){ bubble('me').appendChild(el('p', '', t(c[0]))); c[1](); }; w.appendChild(x); });
    b.appendChild(w); };
  var url = function(a){ return base + 'articles/' + a.s + '.html'; };
  var card = function(a, b){
    var l = L(), c = el('div', 'povi-card');
    if (a.img) { var im = el('img'); im.src = base + a.img.replace(/(covers\/[^/]+?)\.jpg$/, l === 'fr' ? '$1.jpg' : '$1-' + l + '.jpg'); im.alt = ''; im.loading = 'lazy'; im.onerror = function(){ this.onerror = null; this.src = base + a.img; }; c.appendChild(im); }
    var body = el('div', 'povi-card-b');
    body.appendChild(el('small', '', ((VERT[a.v] || VERT.other)[l] || '') + ' · ' + a.d));
    body.appendChild(el('b', '', a.t[l]));
    body.appendChild(el('p', '', a.su[l]));
    var row = el('div', 'povi-row'), rd = el('a', 'povi-btn', t('read')); rd.href = url(a); row.appendChild(rd);
    var lb = el('button', 'povi-btn ghost', '🔊 ' + t('listen')); lb.type = 'button';
    var rec = a.au[l] || null;
    lb.title = rec ? t('recVoice') : t('aiVoice');
    lb.onclick = function(){ toggle(lb, function(){ rec ? playFile(rec, lb) : speak(a.t[l] + '. ' + a.su[l], lb); }); };
    row.appendChild(lb); body.appendChild(row); c.appendChild(body); b.appendChild(c);
  };
  // a video is suggested when it belongs to the same section as the best answer
  var topicOf = function(text){ var n = ' ' + norm(text) + ' ', best = '', top = 0;
    Object.keys(TOPIC).forEach(function(k){ var c = norm(TOPIC[k]).split(' ').filter(function(w){ return w.length > 1 && n.indexOf(' ' + w + ' ') > -1; }).length; if (c > top) { top = c; best = k; } });
    return best; };
  var relatedVideo = function(arts, b){
    if (!DATA.videos.length || !arts.length) return;
    var v = DATA.videos.filter(function(x){ return topicOf(x.t.fr + ' ' + x.su.fr) === arts[0].v; })[0];
    if (!v) return;
    b.appendChild(el('p', 'povi-sub', t('more'))); videoCard(v, b);
  };
  var videoCard = function(v, b){ var l = L(), c = el('a', 'povi-card povi-vid'); c.href = base + 'episodes.html#ep-' + v.s;
    if (v.th) { var im = el('img'); im.src = base + v.th; im.alt = ''; im.loading = 'lazy'; c.appendChild(im); }
    var body = el('div', 'povi-card-b'); body.appendChild(el('small', '', '▶ ' + (v.dur || '') + ' · ' + v.d)); body.appendChild(el('b', '', v.t[l])); body.appendChild(el('span', 'povi-btn', t('watch'))); c.appendChild(body); b.appendChild(c); };

  var today = function(){ load().then(function(d){
    var l = L(), latest = d.articles.slice(0, 4), b = say(t('today'));
    var r = el('button', 'povi-btn', t('readAll')); r.type = 'button';
    r.onclick = function(){ toggle(r, function(){ speak(latest.map(function(a, i){ return (i + 1) + '. ' + a.t[l] + '. ' + a.su[l]; }).join(' '), r); }); };
    var row = el('div', 'povi-row'); row.appendChild(r); b.appendChild(row);
    latest.forEach(function(a){ card(a, b); }); }); };
  var listenList = function(){ load().then(function(d){ var b = say(t('listenList')); d.articles.filter(function(a){ return Object.keys(a.au).length; }).slice(0, 4).forEach(function(a){ card(a, b); }); }); };
  var videos = function(){ load().then(function(d){ var b = say(t('videos')); d.videos.slice(0, 3).forEach(function(v){ videoCard(v, b); }); }); };
  var partner = function(){ var b = say(t('partner')); var a = el('a', 'povi-btn', t('partnerBtn')); a.href = base + 'partenaires.html'; var row = el('div', 'povi-row'); row.appendChild(a); b.appendChild(row); };

  var INTENT = [
    [/(infos? du jour|actualit|quoi de neuf|aujourd|derni[eè]res? (infos|nouvelles|news)|today|latest|what.?s new|أخبار اليوم|اخبار اليوم|آخر الأخبار|اخر الاخبار|جديد اليوم|g[uü]n[uü]n haber|son haber|bug[uü]n ne)/i, today],
    [/(ecout|écout|audio|listen|podcast|استمع|اسمع|صوت|dinle|sesli)/i, listenList],
    [/(video|vidéo|فيديو|videolar|izle)/i, videos],
    [/(partenai|sponsor|ong\b|ngo|bailleur|funder|annonc|advertis|شريك|شراك|رعاي|ortak|sponsorluk)/i, partner],
    [/(qui (etes|êtes)|c.?est quoi pov|about pov|what is pov|pov tech \?|من انتم|من أنتم|ما هي pov|hakkinda|nedir)/i, function(){ say(t('about')); }],
    [/(contact|e-?mail|whatsapp|joindre|reach|اتصل|راسل|iletisim|ulas)/i, function(){ say(t('contact')); }],
    [/^(salut|bonjour|hello|hi|hey|salam|مرحبا|السلام|merhaba|selam)\b/i, function(){ chips(say(t('hello'))); }]
  ];
  var answer = function(q){
    for (var i = 0; i < INTENT.length; i++) if (INTENT[i][0].test(q) && q.length < 60) { INTENT[i][1](); return; }
    var wait = say(t('loading'));
    load().then(function(){ wait.remove();
      var res = search(q), b;
      if (res.length) { b = say(t('found')); res.forEach(function(a){ card(a, b); }); relatedVideo(res, b); }
      else { b = say(t('none')); DATA.articles.slice(0, 2).forEach(function(a){ card(a, b); });
        var s = el('a', 'povi-btn ghost', t('suggest')); s.href = base + 'index.html#contact'; var row = el('div', 'povi-row'); row.appendChild(s); b.appendChild(row); }
    }).catch(function(){ wait.querySelector('p').textContent = '…'; });
  };

  var started = false;
  var openP = function(){ panel.hidden = false; launch.setAttribute('aria-expanded', 'true'); root.classList.add('is-open');
    if (!started) { started = true; chips(say(t('hello'))); load(); } setTimeout(function(){ input.focus(); }, 50); };
  var closeP = function(){ panel.hidden = true; launch.setAttribute('aria-expanded', 'false'); root.classList.remove('is-open'); stopAll(); launch.focus(); };
  launch.addEventListener('click', function(){ panel.hidden ? openP() : closeP(); });
  root.querySelector('.povi-x').addEventListener('click', closeP);
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !panel.hidden) closeP(); });
  form.addEventListener('submit', function(e){ e.preventDefault(); var q = input.value.trim(); if (!q) return; input.value = ''; bubble('me').appendChild(el('p', '', q)); answer(q); });
  labels();
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (window.speechSynthesis) speechSynthesis.getVoices();
})();
