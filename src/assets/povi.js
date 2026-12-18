/* Povi — the POV Tech assistant.
   Answers from the site's own articles, videos and "Tech du jour" news (assets/povi-index.json, and the Pagefind
   search index), in the page language. It quotes the sentence of the article that answers the question, reads
   summaries and the day's news aloud (recorded summaries when they exist, the device's voice otherwise), takes
   questions by voice where the browser can, and points to the full article or video.
   No chatbot service: what is typed stays in the reader's browser (voice input uses the browser's own speech service). */
(function(){
  if (window.__povi) return; window.__povi = true;
  var base = (window.POVI_BASE || '');
  var L = function(){ var l = document.documentElement.lang || 'fr'; return ['fr','en','ar','tr'].indexOf(l) > -1 ? l : 'fr'; };
  var pageLang = function(){ return document.documentElement.dataset.pageLang || ''; };

  var TX = {
    name: {fr:'Povi',en:'Povi',ar:'بوفي',tr:'Povi'},
    role: {fr:'Assistant POV Tech',en:'POV Tech assistant',ar:'مساعد POV Tech',tr:'POV Tech asistanı'},
    open: {fr:'Parler à Povi, l’assistant de POV Tech',en:'Talk to Povi, the POV Tech assistant',ar:'تحدّث مع بوفي، مساعد POV Tech',tr:'POV Tech asistanı Povi ile konuşun'},
    close: {fr:'Fermer',en:'Close',ar:'إغلاق',tr:'Kapat'},
    hello: {fr:'Salut ! Je suis Povi. Je connais les articles, les vidéos et les infos du jour de POV Tech. Pose-moi une question (par écrit ou à voix haute), ou choisis :',en:'Hi! I’m Povi. I know POV Tech’s stories, videos and daily news. Ask me anything (type or speak), or pick one:',ar:'مرحبًا! أنا بوفي. أعرف مقالات POV Tech وفيديوهاتها وأخبار اليوم. اسألني كتابةً أو بصوتك، أو اختر:',tr:'Merhaba! Ben Povi. POV Tech’in haberlerini, videolarını ve günün haberlerini biliyorum. Yazarak ya da sesli sorun veya seçin:'},
    note: {fr:'Je cite les articles du site, sans rien inventer. Pour le détail, ouvre l’article complet.',en:'I quote the site’s stories and make nothing up. For the details, open the full story.',ar:'أقتبس من مقالات الموقع دون أن أضيف شيئًا. للتفاصيل، افتح المقال كاملًا.',tr:'Sitedeki haberlerden alıntı yaparım, hiçbir şey uydurmam. Ayrıntılar için haberin tamamını açın.'},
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
    c_sections: {fr:'🗂 Rubriques',en:'🗂 Sections',ar:'🗂 الأقسام',tr:'🗂 Bölümler'},
    todayFlash: {fr:'Voici la « Tech du jour », les infos courtes du dernier jour :',en:'Here is “Tech du jour”, the latest short news:',ar:'إليك «أخبار التكنولوجيا»، آخر الأخبار القصيرة:',tr:'İşte “Günün teknolojisi”, son kısa haberler:'},
    allFlash: {fr:'Toutes les infos du jour',en:'All of today’s news',ar:'كلّ أخبار اليوم',tr:'Günün tüm haberleri'},
    latestStories: {fr:'Et nos derniers articles :',en:'And our latest stories:',ar:'وآخر مقالاتنا:',tr:'Ve son haberlerimiz:'},
    flash: {fr:'Tech du jour',en:'Tech du jour',ar:'أخبار التكنولوجيا',tr:'Günün teknolojisi'},
    answer: {fr:'Ce que dit l’article',en:'What the story says',ar:'ما يقوله المقال',tr:'Haber ne diyor'},
    moreFound: {fr:'D’autres articles sur le sujet :',en:'More stories on this:',ar:'مقالات أخرى حول الموضوع:',tr:'Bu konuda başka haberler:'},
    showMore: {fr:'➕ Plus de résultats',en:'➕ More results',ar:'➕ نتائج أخرى',tr:'➕ Daha fazla sonuç'},
    noMore: {fr:'C’est tout ce que j’ai sur ce sujet pour l’instant.',en:'That is all I have on this for now.',ar:'هذا كلّ ما لديّ حول الموضوع حاليًا.',tr:'Şimdilik bu konuda bu kadar.'},
    inVideo: {fr:'En vidéo :',en:'On video:',ar:'بالفيديو:',tr:'Videoda:'},
    alsoFlash: {fr:'Dans les infos du jour :',en:'In the daily news:',ar:'في أخبار اليوم:',tr:'Günün haberlerinde:'},
    onlyFlash: {fr:'Pas encore d’article complet, mais c’est dans les infos du jour :',en:'No full story yet, but it is in the daily news:',ar:'لا مقال كاملًا بعد، لكنّ الموضوع في أخبار اليوم:',tr:'Henüz tam haber yok, ama günün haberlerinde var:'},
    pickSection: {fr:'Quelle rubrique ?',en:'Which section?',ar:'أيّ قسم؟',tr:'Hangi bölüm?'},
    inSection: {fr:'Les derniers articles en %s',en:'Latest in %s',ar:'آخر المقالات في %s',tr:'%s bölümünde son haberler'},
    allSection: {fr:'Toute la rubrique',en:'The whole section',ar:'كلّ القسم',tr:'Bölümün tamamı'},
    noneSection: {fr:'Pas encore d’article dans cette rubrique.',en:'No story in this section yet.',ar:'لا مقال في هذا القسم بعد.',tr:'Bu bölümde henüz haber yok.'},
    inv: {fr:'Enquête',en:'Investigation',ar:'تحقيق',tr:'Araştırma'},
    reset: {fr:'Nouvelle conversation',en:'New conversation',ar:'محادثة جديدة',tr:'Yeni sohbet'},
    mic: {fr:'Poser la question à voix haute',en:'Ask out loud',ar:'اطرح السؤال بصوتك',tr:'Sesli sorun'},
    micNote: {fr:'Utilise le service vocal de ton navigateur',en:'Uses your browser’s speech service',ar:'يستعمل خدمة الصوت في متصفّحك',tr:'Tarayıcınızın ses hizmetini kullanır'},
    listening: {fr:'Je t’écoute…',en:'Listening…',ar:'أستمع إليك…',tr:'Dinliyorum…'},
    thanks: {fr:'Avec plaisir ! Autre chose ?',en:'You’re welcome! Anything else?',ar:'بكلّ سرور! هل من سؤال آخر؟',tr:'Rica ederim! Başka bir şey?'},
    error: {fr:'Je n’arrive pas à charger mes données. Réessaie dans un instant.',en:'I can’t load my data right now. Please try again in a moment.',ar:'تعذّر تحميل بياناتي. أعد المحاولة بعد قليل.',tr:'Verilerimi şu an yükleyemiyorum. Birazdan tekrar deneyin.'},
    loading: {fr:'Je cherche…',en:'Searching…',ar:'أبحث…',tr:'Arıyorum…'}
  };
  var t = function(k){ var o = TX[k]; return o ? (o[L()] || o.fr) : k; };
  var VERT = {
    ai:{fr:'IA & DeepTech',en:'AI & DeepTech',ar:'الذكاء الاصطناعي',tr:'Yapay Zekâ'}, fintech:{fr:'Fintech',en:'Fintech',ar:'التكنولوجيا المالية',tr:'Fintek'},
    green:{fr:'GreenTech',en:'GreenTech',ar:'التكنولوجيا الخضراء',tr:'GreenTech'}, mobility:{fr:'Mobilité',en:'Mobility',ar:'التنقل',tr:'Ulaşım'},
    auto:{fr:'Auto',en:'Auto',ar:'السيارات',tr:'Otomotiv'}, telecom:{fr:'Télécoms',en:'Telecoms',ar:'الاتصالات',tr:'Telekom'},
    corridor:{fr:'Türkiye ↔ Afrique',en:'Türkiye ↔ Africa',ar:'تركيا ↔ إفريقيا',tr:'Türkiye ↔ Afrika'}, devices:{fr:'Smart Devices',en:'Smart Devices',ar:'الأجهزة الذكية',tr:'Akıllı Cihazlar'}, other:{fr:'Tech',en:'Tech',ar:'تكنولوجيا',tr:'Teknoloji'}
  };
  var VICON = { green:'🌿', telecom:'📡', ai:'🤖', fintech:'💳', devices:'📱', mobility:'🚌', auto:'🚗', corridor:'🌉' };
  // words that point to a section, in the four languages
  var TOPIC = {
    telecom:'5g 4g fibre fiber internet adsl telecom telecoms telecommunication operateur ooredoo orange cable satellite reseau network box fwa اتصالات انترنت الياف الجيل الخامس شبكة telekom fiber internet',
    green:'green greentech solaire solar energie energy eau water barrage barrages dam dams climat climate carbone carbon biogaz biogas recyclage recycling agriculture agritech irrigation environnement environment طاقة شمسية مياه سدود سد مناخ كربون فلاحة بيئة yesil gunes enerji su baraj iklim karbon tarim',
    fintech:'fintech paiement payment mobile money wallet banque bank flouci d17 credit startup startups levee دفع بنوك محفظة odeme banka',
    ai:'ia ai intelligence artificielle artificial instadeep algorithme machine learning chatgpt ذكاء اصطناعي yapay zeka',
    mobility:'mobilite mobility bus metro tgm transport vtc bolt yassir trottinette scooter uber moto تنقل حافلات مترو ulasim otobus',
    auto:'voiture voitures electrique ev vehicule vehicle recharge charging سيارة كهربائية otomobil elektrikli',
    corridor:'turquie turkiye turkey istanbul corridor turk تركيا اسطنبول turkiye istanbul',
    devices:'smartphone smartphones telephone telephones phone phones mobile ordinateur pc laptop ecran screen device tablette tablet هاتف هواتف حاسوب telefon bilgisayar'
  };
  var norm = function(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')
    .replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim(); };
  var STOP = ' le la les un une des de du d l et ou en au aux sur pour par avec que qui quoi est sont ce cet cette ces mon ma mes ton ta tes je tu il elle on nous vous ils a y combien quel quelle quels quelles pourquoi comment dis moi parle the of and or to in on for with is are what who how about me my your you it this that do does an tell much many why which في من على الى عن ما ماذا هل هو هي هذا هذه كيف مع و كم لماذا حدثني اخبرني ve bir bu ne nasil ile icin mi mu da de hakkinda kac neden ';
  var stem = function(w){
    if (/^[\u0600-\u06FF]/.test(w)) return w.length > 4 ? w.replace(/^(وال|بال|كال|فال|لل|ال|و)/, '').replace(/(ات|ون|ين|ها)$/, '') : w;
    return w.length > 5 ? w.replace(/(ements|ement|ations|ation|ings|ing|ies|es|s)$/, '') : w;
  };
  var tokens = function(s){ return norm(s).split(' ').filter(function(w){ return w.length > 1 && STOP.indexOf(' '+w+' ') < 0; }).map(stem); };
  // too common to tell two stories apart
  var GEN = ' tunisie tunisia tunus تونس afrique africa afrika افريقيا tech pov tunisien tunisienne tunisiennes tunisiens ';

  var DATA = null, loading = null;
  var load = function(){ if (DATA) return Promise.resolve(DATA); if (loading) return loading;
    loading = fetch(base + 'assets/povi-index.json').then(function(r){ return r.json(); }).then(function(d){
      d.flash = d.flash || [];
      d.articles.forEach(function(a){ a._n = {}; ['fr','en','ar','tr'].forEach(function(l){ a._n[l] = { t: norm(a.t[l]), s: norm(a.su[l]), x: norm(a.x[l]) }; }); });
      d.flash.forEach(function(f){ f._n = {}; ['fr','en','ar','tr'].forEach(function(l){ f._n[l] = { t: norm(f.t[l]), s: norm(f.su[l]) }; }); });
      DATA = d; return d; }); return loading; };

  // ---------- search: the site's Pagefind index (word forms, one index per language), then Povi's own scoring
  var pf = null;
  var pagefind = function(){
    if (pf) return pf;
    pf = import(new URL(base + 'pagefind/pagefind.js', document.baseURI).href).then(function(p){
      var root = new URL(base || './', document.baseURI).pathname;
      return Promise.resolve(p.options({ baseUrl: root })).then(function(){ return p.init && p.init(); }).then(function(){ return p; });
    }).catch(function(){ return null; });
    return pf;
  };
  var slugOf = function(u){ var m = String(u).match(/articles\/([^/?#]+?)(?:-(?:fr|en|ar|tr))?\.html/); return m ? m[1] : ''; };
  var score = function(qs, n, nf, topics, v){
    var sc = 0;
    qs.forEach(function(w){
      var gen = GEN.indexOf(' '+w+' ') > -1 ? .3 : 1;
      if (n.t.indexOf(w) > -1) sc += 6*gen; else if (nf && nf.t.indexOf(w) > -1) sc += 4*gen;
      if (n.s.indexOf(w) > -1) sc += 3*gen;
      if (n.x && n.x.indexOf(w) > -1) sc += 1*gen;
    });
    if (topics.indexOf(v) > -1) sc += 4;
    return sc;
  };
  var topicsOf = function(qs){ return Object.keys(TOPIC).filter(function(k){ var ws = ' '+norm(TOPIC[k])+' '; return qs.some(function(w){ return ws.indexOf(' '+w+' ') > -1 || ws.indexOf(' '+w) > -1 && w.length > 3; }); }); };
  var localSearch = function(q){
    var l = L(), qs = tokens(q); if (!qs.length) return [];
    var topics = topicsOf(qs);
    return DATA.articles.map(function(a){ return { a: a, sc: score(qs, a._n[l], a._n.fr, topics, a.v) }; })
      .filter(function(r){ return r.sc >= 4; }).sort(function(x, y){ return y.sc - x.sc || y.a.d.localeCompare(x.a.d); }).map(function(r){ return r.a; });
  };
  var search = function(q){
    var local = localSearch(q);
    return pagefind().then(function(p){
      if (!p) return local;
      return p.search(q).then(function(r){
        var bySlug = {}; DATA.articles.forEach(function(a){ bySlug[a.s] = a; });
        var out = [];
        r.results.slice(0, 8).forEach(function(x){ var s = slugOf(x.url); if (bySlug[s] && out.indexOf(bySlug[s]) < 0) out.push(bySlug[s]); });
        // keep Povi's own best matches too (titles in another language, section words)
        local.slice(0, 4).forEach(function(a){ if (out.indexOf(a) < 0) out.push(a); });
        return out;
      }).catch(function(){ return local; });
    });
  };
  var flashSearch = function(q){
    var l = L(), qs = tokens(q); if (!qs.length) return [];
    // a short news item is shown only when most of the question's words are in it
    var key = qs.filter(function(w){ return GEN.indexOf(' '+w+' ') < 0; }), need = Math.max(1, Math.ceil(key.length * .6));
    return DATA.flash.map(function(f){ var n = f._n[l], nf = f._n.fr, hit = key.filter(function(w){ return (n.t + ' ' + n.s + ' ' + nf.t).indexOf(w) > -1; }).length;
        return { f: f, sc: hit >= need ? score(qs, n, nf, [], f.v) : 0 }; })
      .filter(function(r){ return r.sc >= 6; }).sort(function(x, y){ return y.sc - x.sc || y.f.d.localeCompare(x.f.d); }).slice(0, 2).map(function(r){ return r.f; });
  };

  // the sentence of the article that best answers the question (quoted as it is, never rewritten)
  var bestSentence = function(a, q){
    var l = L(), qs = tokens(q), text = a.x[l] || a.x.fr || '';
    var sents = (text.match(/(?:[^.!?؟…]|[.!?؟…](?=\S))+[.!?؟…]*/g) || []) // a point inside a figure (13.7) does not end the sentence.map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 40 && s.length < 420; });
    var best = null, top = 0;
    sents.forEach(function(s, i){
      var n = ' ' + norm(s) + ' ', sc = 0;
      qs.forEach(function(w){ if (n.indexOf(w) > -1) sc += GEN.indexOf(' '+w+' ') > -1 ? .3 : 2; });
      if (/\d/.test(s)) sc += .8;          // a figure usually answers "how much / how many"
      if (i < 2) sc += .4;                 // the lead says the news
      if (sc > top) { top = sc; best = s; }
    });
    return top >= 2.5 ? best : null;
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
  var MIC = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  var root = document.createElement('div'); root.className = 'povi';
  root.innerHTML = '<button type="button" class="povi-launch" aria-haspopup="dialog" aria-expanded="false">' + AVATAR + '<span class="povi-dot"></span></button>'
    + '<section class="povi-panel" role="dialog" aria-modal="false" hidden>'
    + '<header class="povi-head"><div class="povi-ava">' + AVATAR + '</div><div><b class="povi-name"></b><small class="povi-role"></small></div>'
    + '<button type="button" class="povi-reset"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
    + '<button type="button" class="povi-x">×</button></header>'
    + '<div class="povi-log" aria-live="polite"></div>'
    + '<form class="povi-form">' + (Rec ? '<button type="button" class="povi-mic">' + MIC + '</button>' : '') + '<input class="povi-in" type="text" autocomplete="off" maxlength="200" enterkeyhint="send"><button type="submit" class="povi-send"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z" fill="currentColor"/></svg></button></form>'
    + '<p class="povi-note"></p></section>';
  document.body.appendChild(root);
  var launch = root.querySelector('.povi-launch'), panel = root.querySelector('.povi-panel'), log = root.querySelector('.povi-log'),
      form = root.querySelector('.povi-form'), input = root.querySelector('.povi-in'), mic = root.querySelector('.povi-mic');
  var setTalk = function(on){ root.classList.toggle('is-talking', !!on); };
  var labels = function(){
    launch.setAttribute('aria-label', t('open')); panel.setAttribute('aria-label', t('role'));
    root.querySelector('.povi-name').textContent = t('name'); root.querySelector('.povi-role').textContent = t('role');
    root.querySelector('.povi-x').setAttribute('aria-label', t('close')); input.placeholder = t('ph');
    var rs = root.querySelector('.povi-reset'); rs.setAttribute('aria-label', t('reset')); rs.title = t('reset');
    if (mic) { mic.setAttribute('aria-label', t('mic')); mic.title = t('micNote'); }
    root.querySelector('.povi-send').setAttribute('aria-label', t('send')); root.querySelector('.povi-note').textContent = t('note');
  };
  var el = function(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  // a new answer is shown from its first line (long answers stay readable); a question scrolls to the bottom
  var bubble = function(who){ var b = el('div', 'povi-msg ' + who); log.appendChild(b);
    requestAnimationFrame(function(){ log.scrollTop = who === 'me' ? log.scrollHeight : Math.max(0, log.scrollTop + b.getBoundingClientRect().top - log.getBoundingClientRect().top - 8); }); return b; };
  var say = function(text){ var b = bubble('bot'); b.appendChild(el('p', '', text)); return b; };
  var row = function(b){ var r = el('div', 'povi-row'); b.appendChild(r); return r; };
  var ask = function(label, fn){ bubble('me').appendChild(el('p', '', label)); fn(); };
  var chipRow = function(b, list){ var w = el('div', 'povi-chips');
    list.forEach(function(c){ var x = el('button', 'povi-chip', c[0]); x.type = 'button'; x.onclick = function(){ ask(c[0], c[1]); }; w.appendChild(x); });
    b.appendChild(w); return w; };
  var chips = function(b){ chipRow(b, [[t('c_today'), today], [t('c_sections'), sections], [t('c_listen'), listenList], [t('c_video'), videos], [t('c_partner'), partner]]); };
  // links open the page in the reader's language when the site has one for it
  var url = function(a){ var l = pageLang(); return base + 'articles/' + a.s + (l ? '-' + l : '') + '.html'; };
  var card = function(a, b){
    var l = L(), c = el('div', 'povi-card');
    if (a.img) { var im = el('img'); im.src = base + a.img.replace(/(covers\/[^/]+?)\.jpg$/, l === 'fr' ? '$1.jpg' : '$1-' + l + '.jpg'); im.alt = ''; im.loading = 'lazy'; im.onerror = function(){ this.onerror = null; this.src = base + a.img; }; c.appendChild(im); }
    var body = el('div', 'povi-card-b');
    body.appendChild(el('small', '', ((VERT[a.v] || VERT.other)[l] || '') + (a.e ? ' · ' + t('inv') : '') + ' · ' + a.d));
    body.appendChild(el('b', '', a.t[l]));
    body.appendChild(el('p', '', a.su[l]));
    var r = row(body), rd = el('a', 'povi-btn', t('read')); rd.href = url(a); r.appendChild(rd);
    var lb = el('button', 'povi-btn ghost', '🔊 ' + t('listen')); lb.type = 'button';
    var rec = a.au[l] || null;
    lb.title = rec ? t('recVoice') : t('aiVoice');
    lb.onclick = function(){ toggle(lb, function(){ rec ? playFile(rec, lb) : speak(a.t[l] + '. ' + a.su[l], lb); }); };
    r.appendChild(lb); c.appendChild(body); b.appendChild(c);
  };
  var flashCard = function(f, b){
    var l = L(), c = el('a', 'povi-card povi-flash'); c.href = base + 'flash.html#' + f.id;
    var body = el('div', 'povi-card-b');
    body.appendChild(el('small', '', '⚡ ' + t('flash') + ' · ' + f.d + (f.src ? ' · ' + f.src : '')));
    body.appendChild(el('b', '', f.t[l])); body.appendChild(el('p', '', f.su[l]));
    c.appendChild(body); b.appendChild(c);
  };
  // a video opens in the home page player when it is on the page, otherwise on the videos page
  var videoCard = function(v, b){ var l = L(), c = el('a', 'povi-card povi-vid'); c.href = base + 'episodes.html#ep-' + v.s;
    if (v.th) { var im = el('img'); im.src = base + v.th; im.alt = ''; im.loading = 'lazy'; c.appendChild(im); }
    var body = el('div', 'povi-card-b'); body.appendChild(el('small', '', '▶ ' + (v.dur || '') + ' · ' + v.d)); body.appendChild(el('b', '', v.t[l])); body.appendChild(el('span', 'povi-btn', t('watch'))); c.appendChild(body);
    c.addEventListener('click', function(e){ var home = document.querySelector('.vs-card[data-ep="' + v.s + '"]'); if (home) { e.preventDefault(); closeP(); home.click(); } });
    b.appendChild(c); };
  var relatedVideo = function(arts, b){
    if (!DATA.videos.length || !arts.length) return;
    var v = DATA.videos.filter(function(x){ return arts.slice(0, 3).some(function(a){ return x.a === a.s; }); })[0];
    if (!v) return;
    b.appendChild(el('p', 'povi-sub', t('inVideo'))); videoCard(v, b);
  };

  var today = function(){ load().then(function(d){
    var l = L(), day = d.flash.length ? d.flash[0].d : '', news = d.flash.filter(function(f){ return f.d === day; }).slice(0, 5);
    if (!news.length) { var b0 = say(t('today')); d.articles.slice(0, 3).forEach(function(a){ card(a, b0); }); return; }
    var b = say(t('todayFlash'));
    var r = el('button', 'povi-btn', t('readAll')); r.type = 'button';
    r.onclick = function(){ toggle(r, function(){ speak(news.map(function(f, i){ return (i + 1) + '. ' + f.t[l] + '. ' + f.su[l]; }).join(' '), r); }); };
    row(b).appendChild(r);
    news.forEach(function(f){ flashCard(f, b); });
    var all = el('a', 'povi-btn ghost', t('allFlash')); all.href = base + 'flash.html'; row(b).appendChild(all);
    var b2 = say(t('latestStories')); d.articles.slice(0, 2).forEach(function(a){ card(a, b2); });
  }); };
  var listenList = function(){ load().then(function(d){ var b = say(t('listenList')); d.articles.filter(function(a){ return Object.keys(a.au).length; }).slice(0, 4).forEach(function(a){ card(a, b); }); }); };
  var videos = function(){ load().then(function(d){ var b = say(t('videos')); d.videos.slice(0, 4).forEach(function(v){ videoCard(v, b); }); }); };
  var partner = function(){ var b = say(t('partner')); var a = el('a', 'povi-btn', t('partnerBtn')); a.href = base + 'partenaires.html'; row(b).appendChild(a); };
  var bySection = function(v){ load().then(function(d){ var l = L(), list = d.articles.filter(function(a){ return a.v === v; });
    if (!list.length) { say(t('noneSection')); return; }
    var b = say(t('inSection').replace('%s', (VERT[v] || VERT.other)[l]) + ' (' + list.length + ')');
    list.slice(0, 3).forEach(function(a){ card(a, b); });
    var x = el('a', 'povi-btn ghost', t('allSection')); x.href = base + 'actualites.html?v=' + v; row(b).appendChild(x); }); };
  var sections = function(){ load().then(function(d){ var l = L(), b = say(t('pickSection'));
    chipRow(b, Object.keys(VICON).filter(function(v){ return d.articles.some(function(a){ return a.v === v; }); })
      .map(function(v){ return [VICON[v] + ' ' + VERT[v][l], function(){ bySection(v); }]; })); }); };

  // follow-up: "more" shows the next results of the last question
  var last = { q: '', res: [], shown: 0 };
  var showResults = function(q, res, from){
    var b = say(from ? t('moreFound') : t('found'));
    if (!from) {
      var s = bestSentence(res[0], q);
      if (s) { var qb = el('blockquote', 'povi-quote'); qb.appendChild(el('span', 'povi-quote-k', t('answer'))); qb.appendChild(el('span', '', '« ' + s + ' »'));
        var src = el('a', 'povi-quote-src', '— ' + res[0].t[L()]); src.href = url(res[0]); qb.appendChild(src); b.appendChild(qb); }
    }
    res.slice(from, from + 3).forEach(function(a){ card(a, b); });
    last = { q: q, res: res, shown: from + 3 };
    if (!from) relatedVideo(res, b);
    if (res.length > last.shown) chipRow(b, [[t('showMore'), more]]);
  };
  var more = function(){ if (!last.res.length || last.shown >= last.res.length) { say(t('noMore')); return; } showResults(last.q, last.res, last.shown); };

  var INTENT = [
    [/^(plus|encore|autres?|suite|more|next|another|المزيد|اكثر|أكثر|غيره|daha|baska|başka)(?=$|[\s!?.,;:؟،])/i, more],
    [/(infos? du jour|actualit|quoi de neuf|aujourd|derni[eè]res? (infos|nouvelles|news)|tech du jour|today|latest|what.?s new|news of the day|أخبار اليوم|اخبار اليوم|آخر الأخبار|اخر الاخبار|جديد اليوم|g[uü]n[uü]n haber|son haber|bug[uü]n ne)/i, today],
    [/^(rubriques?|sections?|th[eè]mes?|categories|topics|الأقسام|الاقسام|المواضيع|bolumler|bölümler|konular)(?=$|[\s!?.,;:؟،])/i, sections],
    [/(ecout|écout|audio|listen|podcast|استمع|اسمع|صوت|dinle|sesli)/i, listenList],
    [/(video|vidéo|فيديو|videolar|izle)/i, videos],
    [/(partenai|sponsor|ong\b|ngo|bailleur|funder|annonc|advertis|شريك|شراك|رعاي|ortak|sponsorluk)/i, partner],
    [/(qui (etes|êtes)|c.?est quoi pov|about pov|what is pov|pov tech \?|من انتم|من أنتم|ما هي pov|hakkinda|nedir)/i, function(){ say(t('about')); }],
    [/(contact|e-?mail|whatsapp|joindre|reach|اتصل|راسل|iletisim|ulas)/i, function(){ say(t('contact')); }],
    [/^(merci|thanks|thank you|شكرا|teşekkür|tesekkur|sağol|sagol)(?=$|[\s!?.,;:؟،])/i, function(){ say(t('thanks')); }],
    [/^(salut|bonjour|bonsoir|hello|hi|hey|salam|مرحبا|السلام|اهلا|أهلا|merhaba|selam)(?=$|[\s!?.,;:؟،])/i, function(){ chips(say(t('hello'))); }]
  ];
  var answer = function(q){
    for (var i = 0; i < INTENT.length; i++) if (INTENT[i][0].test(q) && q.length < 60) { INTENT[i][1](); return; }
    var wait = say(t('loading')); wait.classList.add('is-wait');
    load().then(function(){ return search(q); }).then(function(res){ wait.remove();
      var fl = flashSearch(q);
      if (res.length) { showResults(q, res, 0); if (fl.length) { var bf = say(t('alsoFlash')); fl.forEach(function(f){ flashCard(f, bf); }); } }
      else if (fl.length) { var b1 = say(t('onlyFlash')); fl.forEach(function(f){ flashCard(f, b1); }); }
      else { var b = say(t('none')); DATA.articles.slice(0, 2).forEach(function(a){ card(a, b); });
        var s = el('a', 'povi-btn ghost', t('suggest')); s.href = base + 'index.html#contact'; row(b).appendChild(s); }
    }).catch(function(){ wait.querySelector('p').textContent = t('error'); });
  };

  // ---------- voice question (browser speech service, where available)
  if (mic) {
    var recog = null;
    mic.addEventListener('click', function(){
      if (recog) { recog.stop(); return; }
      recog = new Rec(); recog.lang = { fr:'fr-FR', en:'en-US', ar:'ar-TN', tr:'tr-TR' }[L()]; recog.interimResults = true; recog.maxAlternatives = 1;
      mic.classList.add('is-on'); input.placeholder = t('listening');
      recog.onresult = function(e){ var txt = ''; for (var i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript; input.value = txt;
        if (e.results[e.results.length - 1].isFinal) { recog.stop(); if (input.value.trim()) form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); } };
      recog.onerror = function(){ input.placeholder = t('ph'); };
      recog.onend = function(){ mic.classList.remove('is-on'); input.placeholder = t('ph'); recog = null; };
      try { recog.start(); } catch (e) { recog = null; mic.classList.remove('is-on'); }
    });
  }

  var started = false;
  var welcome = function(){ chips(say(t('hello'))); };
  var openP = function(){ panel.hidden = false; launch.setAttribute('aria-expanded', 'true'); root.classList.add('is-open');
    if (!started) { started = true; welcome(); load(); pagefind(); } setTimeout(function(){ input.focus(); }, 50); };
  var closeP = function(){ panel.hidden = true; launch.setAttribute('aria-expanded', 'false'); root.classList.remove('is-open'); stopAll(); launch.focus(); };
  launch.addEventListener('click', function(){ panel.hidden ? openP() : closeP(); });
  root.querySelector('.povi-x').addEventListener('click', closeP);
  root.querySelector('.povi-reset').addEventListener('click', function(){ stopAll(); log.innerHTML = ''; last = { q: '', res: [], shown: 0 }; welcome(); input.focus(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !panel.hidden) closeP(); });
  form.addEventListener('submit', function(e){ e.preventDefault(); var q = input.value.trim(); if (!q) return; input.value = ''; bubble('me').appendChild(el('p', '', q)); answer(q); });
  labels();
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (window.speechSynthesis) speechSynthesis.getVoices();
})();
