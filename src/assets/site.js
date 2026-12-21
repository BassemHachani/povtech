    (()=>{
      const languages=['fr','en','ar','tr'];
      const buttons=[...document.querySelectorAll('[data-set-lang]')];
      const textNodes=[...document.querySelectorAll('[data-fr][data-en][data-ar]:not(meta)')];
      const htmlNodes=[...document.querySelectorAll('[data-fr-html][data-en-html][data-ar-html]')];
      const labelNodes=[...document.querySelectorAll('[data-fr-label][data-en-label][data-ar-label]')];
      const phNodes=[...document.querySelectorAll('[data-fr-ph][data-en-ph][data-ar-ph]')];
      const altNodes=[...document.querySelectorAll('[data-fr-alt][data-en-alt][data-ar-alt]')];
      const description=document.querySelector('meta[name="description"]');
      function setLanguage(lang){
        if(!languages.includes(lang))return;
        document.documentElement.lang=lang;
        document.documentElement.dir=lang==='ar'?'rtl':'ltr';
        for(const element of textNodes)element.textContent=element.dataset[lang]??element.dataset.en;
        for(const element of htmlNodes)element.innerHTML=element.dataset[lang+'Html']??element.dataset.enHtml;
        for(const element of labelNodes)element.setAttribute('aria-label',element.dataset[lang+'Label']??element.dataset.enLabel);
        for(const element of phNodes)element.setAttribute('placeholder',element.dataset[lang+'Ph']??element.dataset.enPh);
        for(const element of altNodes)element.setAttribute('alt',element.dataset[lang+'Alt']??element.dataset.enAlt);
        description.setAttribute('content',description.dataset[lang]??description.dataset.en);
        for(const button of buttons){
          const active=button.dataset.setLang===lang;
          button.classList.toggle('active',active);
          button.setAttribute('aria-pressed',String(active));
        }
        try{localStorage.setItem('povtech-language',lang)}catch{}
        // articles have one address per language (<slug>-ar.html…): the address bar and the share buttons follow the language shown
        let pages=null;try{pages=JSON.parse(document.documentElement.dataset.langPages||'null')}catch{}
        if(pages&&pages[lang]){
          const target=new URL(pages[lang],location.href);
          if(target.pathname!==location.pathname){try{history.replaceState(null,'',target.pathname+location.hash)}catch{}}
          const enc=encodeURIComponent(target.origin+target.pathname);
          document.querySelectorAll('.share a').forEach(link=>{
            const h=link.getAttribute('href')||'';
            if(h.includes('wa.me'))link.href='https://wa.me/?text='+enc;
            else if(h.includes('linkedin.com'))link.href='https://www.linkedin.com/sharing/share-offsite/?url='+enc;
            else if(h.includes('facebook.com'))link.href='https://www.facebook.com/sharer/sharer.php?u='+enc;
          });
        }
      }
      // on a language page (one address per language), another language is another page: open it
      buttons.forEach(button=>button.addEventListener('click',()=>{
        const lang=button.dataset.setLang,own=document.documentElement.dataset.pageLang;
        let pages=null;try{pages=JSON.parse(document.documentElement.dataset.langPages||'null')}catch{}
        if(own&&lang!==own&&pages&&pages[lang]){try{localStorage.setItem('povtech-language',lang)}catch{}location.href=new URL(pages[lang],location.href).href;return}
        setLanguage(lang);
      }));
      let initial='ar'; // Arabic is the site's main language (decision of 11 December 2026)
      try{const saved=localStorage.getItem('povtech-language');if(languages.includes(saved))initial=saved}catch{}
      // ?lang=en|ar|tr in the address (used by search engines and shared links) wins over the saved choice
      const asked=new URLSearchParams(location.search).get('lang');if(languages.includes(asked))initial=asked;
      // a language page (an article's -ar / -en / -tr address) always opens in its language: that is the link that was shared
      const pageLang=document.documentElement.dataset.pageLang;if(languages.includes(pageLang))initial=pageLang;
      setLanguage(initial);
    })();

    (()=>{
      const toggle=document.querySelector('.menu-toggle');
      const nav=document.getElementById('site-nav');
      const closeSubs=except=>document.querySelectorAll('.nav-item.open').forEach(item=>{if(item!==except){item.classList.remove('open');item.querySelector('.sub-toggle')?.setAttribute('aria-expanded','false')}});
      // while the phone menu is open, the page behind it does not scroll
      const lock=on=>document.documentElement.classList.toggle('scroll-lock',on);
      const closeMenu=()=>{document.body.classList.remove('nav-open');toggle?.setAttribute('aria-expanded','false');lock(false)};
      toggle?.addEventListener('click',()=>{const open=document.body.classList.toggle('nav-open');toggle.setAttribute('aria-expanded',String(open));lock(open)});
      document.addEventListener('click',e=>{if(document.body.classList.contains('nav-open')&&!e.target.closest('#site-nav,.menu-toggle'))closeMenu()});
      matchMedia('(min-width:1111px)').addEventListener?.('change',m=>{if(m.matches)closeMenu()});
      document.querySelectorAll('.sub-toggle').forEach(button=>button.addEventListener('click',()=>{
        const item=button.closest('.nav-item');const open=!item.classList.contains('open');
        closeSubs(item);item.classList.toggle('open',open);button.setAttribute('aria-expanded',String(open));
      }));
      document.addEventListener('click',event=>{if(!event.target.closest('.nav-item'))closeSubs(null)});
      document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeSubs(null);closeMenu()}});
      nav?.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu()});
      document.querySelectorAll('[data-embed]').forEach(button=>button.addEventListener('click',()=>{
        const frame=document.createElement('iframe');
        frame.src=button.dataset.embed;frame.title=button.getAttribute('aria-label')||'Vidéo';
        frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';frame.allowFullscreen=true;
        button.replaceWith(frame);
      }));
      document.querySelectorAll('form[data-whatsapp]').forEach(form=>form.addEventListener('submit',event=>{
        event.preventDefault();
        if(form.querySelector('[name=bot-field]')?.value)return;
        const v=n=>(form.elements[n]?.value||'').trim();
        const need=form.elements.need;const needText=need?need.options[need.selectedIndex].text:'';
        const text=['Bonjour POV Tech,','',v('message'),'','— '+v('name')+(v('company')?' ('+v('company')+')':''),v('email'),needText?'Sujet : '+needText:''].filter((l,i)=>l!==''||i<3).join('\n');
        window.open('https://wa.me/'+form.dataset.whatsapp+'?text='+encodeURIComponent(text),'_blank','noopener');
        setTimeout(()=>{location.href='merci.html'},400);
      }));
    })();

// Top slider (home page): autoplay every 6 s, arrows, dots, swipe, keyboard; pauses on hover/focus and in background tabs
(()=>{
  const root=document.querySelector('.top-slider');if(!root)return;
  const slides=[...root.querySelectorAll('.ts-slide')],dots=[...root.querySelectorAll('.ts-dot')];if(slides.length<2)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;let i=0,timer=null,paused=false;
  const show=n=>{i=(n+slides.length)%slides.length;slides.forEach((s,k)=>{const on=k===i;s.classList.toggle('is-active',on);s.setAttribute('aria-hidden',String(!on));const a=s.querySelector('a');if(on)a.removeAttribute('tabindex');else a.setAttribute('tabindex','-1')});dots.forEach((d,k)=>{d.classList.toggle('is-active',k===i);if(k===i)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current')})};
  const rtl=()=>document.documentElement.dir==='rtl';
  const start=()=>{clearInterval(timer);if(!reduce&&!paused)timer=setInterval(()=>show(i+1),6000)};
  root.querySelector('.ts-prev').addEventListener('click',()=>{show(i-1);start()});
  root.querySelector('.ts-next').addEventListener('click',()=>{show(i+1);start()});
  dots.forEach((d,k)=>d.addEventListener('click',()=>{show(k);start()}));
  root.addEventListener('mouseenter',()=>{paused=true;clearInterval(timer)});root.addEventListener('mouseleave',()=>{paused=false;start()});
  root.addEventListener('focusin',()=>{paused=true;clearInterval(timer)});root.addEventListener('focusout',()=>{paused=false;start()});
  root.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){show(rtl()?i-1:i+1);start()}else if(e.key==='ArrowLeft'){show(rtl()?i+1:i-1);start()}});
  let x0=null;const vp=root.querySelector('.ts-viewport');
  vp.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
  vp.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>45){const fwd=(dx<0)!==rtl();show(fwd?i+1:i-1);start()}},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInterval(timer);else start()});
  start();
})();

// v4: motion and engagement. Everything here is optional: without JavaScript the page shows in full.
(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData=navigator.connection&&navigator.connection.saveData;

  // reveal blocks as they scroll into view
  if(!reduce&&'IntersectionObserver' in window){
    const sel='.section-head,.project-card,.pillar,.news-card,.journey,.about-grid>*,.format,.reel,.show,.episode,.service,.nl-box,.contact-grid>*,.next-card,.gallery-item,.content-card';
    const els=[...document.querySelectorAll(sel)].filter(el=>el.getBoundingClientRect().top>innerHeight*.9);
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){const t=e.target;t.classList.add('is-in');io.unobserve(t);setTimeout(()=>{t.classList.remove('reveal','is-in');t.style.transitionDelay=''},1300)}}),{rootMargin:'0px 0px -8% 0px'});
    els.forEach(el=>{const sib=[...el.parentElement.children].indexOf(el);el.style.transitionDelay=Math.min(sib,5)*70+'ms';el.classList.add('reveal');io.observe(el)});
  }

  // count up the key figures (04, 06, 15+)
  const nums=[...document.querySelectorAll('.proof-num')];
  if(nums.length&&!reduce&&'IntersectionObserver' in window){
    const run=el=>{const m=el.textContent.match(/^(\d+)(.*)$/);if(!m)return;const end=+m[1],pad=m[1].length,suf=m[2],t0=performance.now(),d=1200;
      const step=t=>{const k=Math.min(1,(t-t0)/d),v=Math.round(end*(1-Math.pow(1-k,3)));el.textContent=String(v).padStart(pad,'0')+suf;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){run(e.target);io.unobserve(e.target)}}),{threshold:.6});
    nums.forEach(n=>io.observe(n));
  }

  // دقيقة Tech reels: silent preview on hover (mouse) or while on screen (touch); never with data saver or reduced motion
  const reels=[...document.querySelectorAll('.reel video[data-src]')];
  if(reels.length&&!reduce&&!saveData){
    const play=v=>{if(!v.src)v.src=v.dataset.src;const p=v.play();if(p)p.then(()=>v.closest('.reel').classList.add('is-playing')).catch(()=>{})};
    const stop=v=>{v.pause();v.closest('.reel').classList.remove('is-playing')};
    if(matchMedia('(hover: hover)').matches){
      reels.forEach(v=>{const r=v.closest('.reel');r.addEventListener('mouseenter',()=>play(v));r.addEventListener('mouseleave',()=>stop(v));r.addEventListener('focus',()=>play(v));r.addEventListener('blur',()=>stop(v))});
    }else if('IntersectionObserver' in window){
      const io=new IntersectionObserver(es=>es.forEach(e=>{e.intersectionRatio>.75?play(e.target):stop(e.target)}),{threshold:[0,.75]});
      reels.forEach(v=>io.observe(v));
    }
  }

  // article reading progress
  const bar=document.querySelector('.read-progress span'),art=document.querySelector('.article');
  if(bar&&art){let raf=0;const upd=()=>{raf=0;const r=art.getBoundingClientRect(),total=r.height-innerHeight;bar.style.transform='scaleX('+Math.max(0,Math.min(1,total>0?-r.top/total:1))+')'};
    addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(upd)},{passive:true});upd()}

  // WhatsApp button on phones: shows after the first screen
  const wa=document.querySelector('.whatsapp');
  if(wa){let raf=0;const upd=()=>{raf=0;wa.classList.toggle('is-visible',scrollY>innerHeight*.6)};addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(upd)},{passive:true});upd()}

  // newsletter with Brevo: the address is sent to the Brevo form, which e-mails a confirmation (double opt-in).
  // The answer of another site cannot be read from here, so a sent request counts as done; a network failure shows the error.
  document.querySelectorAll('form[data-brevo]').forEach(f=>f.addEventListener('submit',e=>{
    e.preventDefault();const inp=f.elements.EMAIL,em=(inp.value||'').trim();
    const ok=f.querySelector('[data-nl-ok]'),err=f.querySelector('[data-nl-err]'),note=f.querySelector('[data-nl-note]'),btn=f.querySelector('button');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){if(err)err.hidden=false;inp.focus();return}
    if(f.elements.email_address_check&&f.elements.email_address_check.value)return;
    const lang=(document.documentElement.lang||'fr').slice(0,2);if(f.elements.locale)f.elements.locale.value=lang;
    if(err)err.hidden=true;if(btn)btn.disabled=true;
    fetch(f.action,{method:'POST',mode:'no-cors',body:new FormData(f)}).then(()=>{
      if(ok)ok.hidden=false;if(note)note.hidden=true;f.querySelector('.nl-row').hidden=true;
      if(window.goatcounter&&goatcounter.count)goatcounter.count({path:'newsletter-signup-'+lang,title:'Newsletter',event:true});
    }).catch(()=>{if(err)err.hidden=false;if(btn)btn.disabled=false});
  }));
  // newsletter without a sign-up service: opens a ready-to-send e-mail
  document.querySelectorAll('form[data-newsletter]').forEach(f=>f.addEventListener('submit',e=>{
    e.preventDefault();const em=(f.elements.email.value||'').trim();if(!em)return;
    const lang=document.documentElement.lang||'fr';
    location.href='mailto:'+f.dataset.newsletter+'?subject='+encodeURIComponent('Newsletter POV Tech')+'&body='+encodeURIComponent('Inscription à la newsletter POV Tech / Newsletter sign-up\n\nE-mail : '+em+'\nLangue / Language : '+lang);
  }));
})();

// v7: listen to the article, in the language the page is shown in
(()=>{
  document.querySelectorAll('.listen').forEach(box=>{
    const audio=box.querySelector('audio'),btn=box.querySelector('.listen-btn'),bar=box.querySelector('.listen-bar span'),time=box.querySelector('.listen-time');
    const pick=()=>{const l=document.documentElement.lang||'fr';return box.dataset['src'+l.charAt(0).toUpperCase()+l.slice(1)]||box.dataset.srcFr||box.dataset.srcEn||box.dataset.srcAr||box.dataset.srcTr};
    const fmt=s=>{s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
    let dur={};try{dur=JSON.parse(time.dataset.dur||'{}')}catch(e){}
    const durOf=()=>{const l=document.documentElement.lang||'fr';const has=box.dataset['src'+l.charAt(0).toUpperCase()+l.slice(1)];const d=dur[has?l:'fr'];return d?fmt(d):'0:00'};
    const load=()=>{const src=pick();if(src&&audio.getAttribute('src')!==src){audio.pause();audio.setAttribute('src',src);box.classList.remove('is-playing');bar.style.width='0';time.textContent=durOf()}};
    time.textContent=durOf();
    btn.addEventListener('click',()=>{load();if(audio.paused){audio.play().catch(()=>{})}else audio.pause()});
    audio.addEventListener('play',()=>box.classList.add('is-playing'));
    audio.addEventListener('pause',()=>box.classList.remove('is-playing'));
    audio.addEventListener('ended',()=>{box.classList.remove('is-playing')});
    audio.addEventListener('timeupdate',()=>{if(audio.duration){bar.style.width=(audio.currentTime/audio.duration*100)+'%';time.textContent=fmt(audio.currentTime)+' / '+fmt(audio.duration)}});
    box.querySelector('.listen-bar').addEventListener('click',e=>{if(!audio.duration)return;const r=e.currentTarget.getBoundingClientRect();let k=(e.clientX-r.left)/r.width;if(document.documentElement.dir==='rtl')k=1-k;audio.currentTime=k*audio.duration});
    new MutationObserver(()=>{if(audio.getAttribute('src'))load();else time.textContent=durOf()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  });
})();

/* v11 — article covers in the reader's language: <slug>.jpg (fr), <slug>-en.jpg, -ar.jpg, -tr.jpg */
(function(){
  var RE=/(\/assets\/uploads\/covers\/[^\/?#"')]+?)(?:-(?:en|ar|tr))?\.jpg/g;
  var SS=/(assets\/uploads\/covers\/[^\/?#"'),\s]+?)(?:-(?:en|ar|tr))?(\.w\d+\.webp|\.jpg)/g;
  function swap(lang){
    var suf=(lang==='en'||lang==='ar'||lang==='tr')?'-'+lang:'';
    document.querySelectorAll('img[src*="/uploads/covers/"],img[src^="assets/uploads/covers/"],img[src*="uploads/covers/"]').forEach(function(img){
      var n=img.getAttribute('src').replace(RE,'$1'+suf+'.jpg');
      if(n!==img.getAttribute('src')){img.onerror=function(){this.onerror=null;this.removeAttribute('srcset');this.src=this.src.replace(/-(en|ar|tr)\.jpg/,'.jpg');};img.setAttribute('src',n);}
      // the WebP sizes (srcset) win over src: they change language too
      var ss=img.getAttribute('srcset');if(ss){var m=ss.replace(SS,'$1'+suf+'$2');if(m!==ss)img.setAttribute('srcset',m);}
    });
    document.querySelectorAll('[style*="uploads/covers/"]').forEach(function(el){
      var st=el.getAttribute('style'),n=st.replace(RE,'$1'+suf+'.jpg');if(n!==st)el.setAttribute('style',n);
    });
  }
  RE=/((?:\/|^|["'(])(?:[^"'()]*?)assets\/uploads\/covers\/[^\/?#"')]+?)(?:-(?:en|ar|tr))?\.jpg/g;
  new MutationObserver(function(){swap(document.documentElement.lang);}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  swap(document.documentElement.lang);
})();

/* v15 — marketing window: share links in the reader's language, copy link, native share,
   and the "Join POV Tech" panel (once a week, after the reader has really read) */
(function(){
  var html=document.documentElement;
  var SITE=(document.querySelector('link[rel="canonical"]')||{}).href||location.href;
  var INVITE={fr:'Je lis POV Tech, la tech de Tunis vers l’Afrique, en 4 langues :',en:'I read POV Tech, tech news from Tunis to Africa, in 4 languages:',ar:'أتابع POV Tech، أخبار التكنولوجيا من تونس نحو إفريقيا بأربع لغات:',tr:'POV Tech’i okuyorum: Tunus’tan Afrika’ya teknoloji haberleri, 4 dilde:'};
  function home(){try{return new URL('./',SITE).href.replace(/articles\/$/,'')}catch(e){return SITE}}
  function tag(u,src){try{var x=new URL(u);var l=html.lang||'fr';if(l!=='fr')x.searchParams.set('lang',l);x.searchParams.set('utm_source',src);x.searchParams.set('utm_medium','share');return x.href}catch(e){return u}}
  function title(){return (document.querySelector('.article-hero h1')||{}).textContent||document.title.replace(/\s*\|\s*POV Tech\s*$/,'')}
  function href(net,u,t){var e=encodeURIComponent;switch(net){
    case 'whatsapp':return 'https://wa.me/?text='+e(t+' — '+u);
    case 'facebook':return 'https://www.facebook.com/sharer/sharer.php?u='+e(u);
    case 'linkedin':return 'https://www.linkedin.com/sharing/share-offsite/?url='+e(u);
    case 'x':return 'https://twitter.com/intent/tweet?url='+e(u)+'&text='+e(t);
    case 'telegram':return 'https://t.me/share/url?url='+e(u)+'&text='+e(t);}}
  function refresh(){
    document.querySelectorAll('.share[data-share-url]').forEach(function(box){
      box.querySelectorAll('a[data-net]').forEach(function(a){a.href=href(a.dataset.net,tag(box.dataset.shareUrl,a.dataset.net),title())});
    });
    document.querySelectorAll('a[data-net="invite"]').forEach(function(a){a.href='https://wa.me/?text='+encodeURIComponent((INVITE[html.lang]||INVITE.fr)+' '+tag(home(),'whatsapp_invite'))});
  }
  refresh();new MutationObserver(refresh).observe(html,{attributes:true,attributeFilter:['lang']});
  var canNative=!!navigator.share;
  document.querySelectorAll('.share').forEach(function(box){
    var done=box.querySelector('.share-done'),copy=box.querySelector('[data-net="copy"]'),nat=box.querySelector('[data-net="native"]');
    if(nat&&canNative)nat.hidden=false;
    if(copy)copy.addEventListener('click',function(){var u=tag(box.dataset.shareUrl,'copy');
      var ok=function(){if(done){done.hidden=false;clearTimeout(done._t);done._t=setTimeout(function(){done.hidden=true},2200)}};
      if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,function(){prompt('',u)});else prompt('',u)});
    if(nat)nat.addEventListener('click',function(){navigator.share({title:title(),url:tag(box.dataset.shareUrl,'native')}).catch(function(){})});
  });

  // the panel
  var p=document.getElementById('promo');if(!p)return;
  var KEY='povtech-promo',WEEK=7*864e5,shown=false;
  try{if(Date.now()-(+localStorage.getItem(KEY)||0)<WEEK)return}catch(e){}
  if(/\/(merci|mentions-legales|partenaires|media-kit)/.test(location.pathname)||/\/admin\//.test(location.pathname))return;
  var sub=p.querySelector('[data-promo="subscribe"]');if(sub&&document.getElementById('newsletter'))sub.setAttribute('href','#newsletter');
  function remember(){try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}}
  function close(){p.classList.remove('is-in');remember();setTimeout(function(){p.hidden=true},350);removeEventListener('keydown',esc)}
  function esc(e){if(e.key==='Escape')close()}
  function show(){if(shown)return;shown=true;
    var nl=document.getElementById('newsletter');if(nl){var r=nl.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){shown=false;return}}
    p.hidden=false;requestAnimationFrame(function(){p.classList.add('is-in')});addEventListener('keydown',esc)}
  p.querySelector('.promo-close').addEventListener('click',close);
  p.querySelectorAll('[data-promo]').forEach(function(a){a.addEventListener('click',function(){remember();setTimeout(close,50)})});
  var art=document.querySelector('.article'),t0=Date.now(),raf=0;
  function check(){raf=0;if(shown)return;
    if(art){var r=art.getBoundingClientRect(),tot=r.height-innerHeight;if(tot>0&&-r.top/tot>.55)show()}
    else if(Date.now()-t0>20000&&scrollY>innerHeight*.8)show()}
  addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(check)},{passive:true});
  if(!art)setTimeout(check,20500);
})();

/* v17 — interactive Africa map (home and country page): hover or tap a country, see its name and the POV Tech
   stories about it. v18: flags, a link to the country page, red badges (iOS style) counting what is new about each
   country in the last 7 days (stories, Tech du jour, videos), notification cards over the map. A badge goes once
   the reader has opened the country or the item (remembered in this browser only). */
var POVMAP=(function(){
  var me=document.querySelector('script[src*="assets/site.js"]'),BASE=me?me.getAttribute('src').replace(/assets\/site\.js(\?.*)?$/,''):'';
  var data=null,loading=null,KEY='povtech-seen',subs=[];
  function seenList(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
  var seen={};seenList().forEach(function(id){seen[id]=1});
  function markSeen(ids){var ch=false;ids.forEach(function(id){if(!seen[id]){seen[id]=1;ch=true}});if(!ch)return;
    try{var l=Object.keys(seen);localStorage.setItem(KEY,JSON.stringify(l.slice(-400)))}catch(e){}subs.forEach(function(f){f()})}
  function unseen(iso){return ((data&&data.nw&&data.nw[iso])||[]).filter(function(x){return !seen[x.id]})}
  function load(){if(data)return Promise.resolve(data);if(!loading)loading=fetch(BASE+'assets/map-index.json').then(function(r){return r.json()}).then(function(d){data=d;d.nw=d.nw||{};subs.forEach(function(f){f()});return d}).catch(function(){data={names:{},cov:{},nw:{}};return data});return loading}
  // badges outside the map (country cards and chips): <span class="ios-badge" data-badge-iso="GH">
  function cards(){[].forEach.call(document.querySelectorAll('[data-badge-iso]'),function(b){var n=unseen(b.dataset.badgeIso).length;b.hidden=!n;b.textContent=n>9?'9+':n})}
  subs.push(cards);if(document.querySelector('[data-badge-iso]'))load();
  return {load:load,unseen:unseen,markSeen:markSeen,on:function(f){subs.push(f)},base:BASE,data:function(){return data}};
})();
(function(){
  var svg=document.querySelector('.map-svg');if(!svg||!svg.querySelector('[data-iso]'))return;
  var art=svg.closest('.hero-art')||svg.parentNode,html=document.documentElement,data=null,pinned=null,BASE=POVMAP.base;
  var TX={fr:{n0:'Pas encore d’article',n1:'1 article',nn:' articles',more:'Toutes les actualités →',page:'La page du pays →',hint:'Touchez un pays',close:'Fermer',nw:'Nouveau cette semaine',k:{a:'Article',f:'Tech du jour',v:'Vidéo'},now:'cette semaine'},
          en:{n0:'No story yet',n1:'1 story',nn:' stories',more:'All news →',page:'Country page →',hint:'Tap a country',close:'Close',nw:'New this week',k:{a:'Story',f:'Tech today',v:'Video'},now:'this week'},
          ar:{n0:'لا مقالات بعد',n1:'مقال واحد',nn:' مقالات',more:'← كل الأخبار',page:'← صفحة البلد',hint:'المس أي بلد',close:'إغلاق',nw:'جديد هذا الأسبوع',k:{a:'مقال',f:'تكنولوجيا اليوم',v:'فيديو'},now:'هذا الأسبوع'},
          tr:{n0:'Henüz haber yok',n1:'1 haber',nn:' haber',more:'Tüm haberler →',page:'Ülke sayfası →',hint:'Bir ülkeye dokunun',close:'Kapat',nw:'Bu hafta yeni',k:{a:'Haber',f:'Günün teknolojisi',v:'Video'},now:'bu hafta'}};
  var L=function(){return TX[html.lang]?html.lang:'fr'};
  function load(){return POVMAP.load().then(function(d){data=d;return d})}
  var tip=document.createElement('div');tip.className='map-tip';tip.hidden=true;tip.setAttribute('role','dialog');tip.setAttribute('aria-live','polite');document.body.appendChild(tip);
  var hint=document.createElement('span');hint.className='map-hint';hint.setAttribute('aria-hidden','true');art.appendChild(hint);
  function setHint(){hint.textContent=TX[L()].hint}setHint();
  var countries=[].slice.call(svg.querySelectorAll('[data-iso]')).filter(function(p){return p.dataset.iso!=='EH'});
  svg.setAttribute('role','group');
  function name(iso){var n=data&&data.names[iso];return n?(n[L()]||n.fr):iso}
  function flag(iso,cls){return '<img class="'+(cls||'mt-flag')+'" src="'+BASE+'assets/flags/'+iso.toLowerCase()+'.svg" width="20" height="15" alt="">'}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function count(n){var t=TX[L()];return !n?t.n0:n===1?t.n1:n+t.nn}
  // red badges over the map
  var NS='http://www.w3.org/2000/svg',layer=document.createElementNS(NS,'g');layer.setAttribute('class','map-badges');layer.setAttribute('aria-hidden','true');svg.appendChild(layer);
  var centre={};
  function centreOf(p){if(!centre[p.dataset.iso]){try{var b=p.getBBox();centre[p.dataset.iso]=[b.x+b.width*.62,b.y+b.height*.32]}catch(e){centre[p.dataset.iso]=null}}return centre[p.dataset.iso]}
  function badges(){if(!data)return;while(layer.firstChild)layer.removeChild(layer.firstChild);
    countries.forEach(function(p){var n=POVMAP.unseen(p.dataset.iso).length,c=n&&centreOf(p);if(!c)return;
      var g=document.createElementNS(NS,'g');g.setAttribute('class','map-badge');g.setAttribute('transform','translate('+c[0].toFixed(1)+' '+c[1].toFixed(1)+')');
      var r=document.createElementNS(NS,'circle');r.setAttribute('r',n>9?'8.5':'7');g.appendChild(r);
      var t=document.createElementNS(NS,'text');t.setAttribute('y','.5');t.textContent=n>9?'9+':n;g.appendChild(t);layer.appendChild(g)})}
  function mark(){countries.forEach(function(p){var iso=p.dataset.iso,c=data.cov[iso],nw=(data.nw[iso]||[]).length,live=!!(c||nw);p.classList.toggle('has-cov',live);
    if(live){p.setAttribute('tabindex','0');p.setAttribute('role','button')}p.setAttribute('aria-label',name(iso)+(c?' — '+count(c.n):'')+(POVMAP.unseen(iso).length?' — '+TX[L()].nw+': '+POVMAP.unseen(iso).length:''))});badges();cards()}
  function place(p,ev){
    var vw=innerWidth,vh=innerHeight,w=tip.offsetWidth,h=tip.offsetHeight,b=p.getBoundingClientRect(),x,y,left,top;
    if(ev&&ev.clientX!=null&&ev.pointerType!=='touch'){x=ev.clientX;y=ev.clientY}else{x=b.left+b.width/2;y=b.top+b.height/2}
    if(tip.classList.contains('is-full')){
      if(vw<=680){tip.style.left='';tip.style.top='';return}
      left=x+18+w<vw-8?x+18:x-18-w;top=Math.min(Math.max(8,y-h/2),vh-h-8)}
    else{left=Math.min(Math.max(8,x-w/2),vw-w-8);top=y-h-16;if(top<8)top=y+20}
    tip.style.left=Math.max(8,left)+'px';tip.style.top=top+'px'}
  function render(p,full){var iso=p.dataset.iso,c=data.cov[iso],nw=data.nw[iso]||[],l=L(),t=TX[l],u=POVMAP.unseen(iso).length;
    var h='<b class="mt-name">'+flag(iso)+esc(name(iso))+(u?'<span class="ios-badge">'+(u>9?'9+':u)+'</span>':'')+'</b><span class="mt-count">'+count(c?c.n:0)+'</span>';
    if(full&&nw.length){h+='<span class="mt-sub">'+t.nw+'</span><ul class="mt-new">'+nw.slice(0,4).map(function(x){return '<li><a href="'+BASE+x.h+'"><span class="mt-k mt-k-'+x.k+'">'+t.k[x.k]+'</span>'+esc(x.t[l]||x.t.fr)+'</a></li>'}).join('')+'</ul>'}
    if(full&&c){var ids={};nw.forEach(function(x){ids[x.h]=1});var rest=c.a.filter(function(a){return !ids['articles/'+a.s+'.html']});
      if(rest.length)h+='<ul>'+rest.map(function(a){return '<li><a href="'+BASE+'articles/'+encodeURIComponent(a.s)+'.html">'+esc(a.t[l]||a.t.fr)+'</a></li>'}).join('')+'</ul>';
      if(c.p)h+='<a class="mt-more" href="'+BASE+'pays-'+iso.toLowerCase()+'.html">'+t.page+'</a>';else if(c.n>3)h+='<a class="mt-more" href="'+BASE+'actualites.html">'+t.more+'</a>'}
    if(full)h+='<button type="button" class="mt-close" aria-label="'+t.close+'">×</button>';
    tip.innerHTML=h;tip.classList.toggle('is-full',!!full)}
  function show(p,ev,full){load().then(function(){countries.forEach(function(q){q.classList.toggle('is-on',q===p)});render(p,full);tip.hidden=false;place(p,ev);art.classList.add('map-used');
    // opening a country clears its badge, as on a phone
    if(full)setTimeout(function(){POVMAP.markSeen((data.nw[p.dataset.iso]||[]).map(function(x){return x.id}))},1200)})}
  function hide(){if(pinned)return;tip.hidden=true;countries.forEach(function(q){q.classList.remove('is-on')})}
  function unpin(){pinned=null;hide()}
  function cards(){}
  countries.forEach(function(p){
    p.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&!pinned)show(p,e,false)});
    p.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'&&!pinned&&!tip.hidden)place(p,e)});
    p.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')hide()});
    p.addEventListener('click',function(e){e.stopPropagation();if(pinned===p){unpin();return}pinned=p;show(p,e,true)});
    p.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pinned=p;show(p,null,true);setTimeout(function(){var a=tip.querySelector('a');if(a)a.focus()},60)}});
    p.addEventListener('focus',function(){if(!pinned)show(p,null,false)});
    p.addEventListener('blur',function(){setTimeout(function(){if(!tip.contains(document.activeElement))hide()},0)});
  });
  tip.addEventListener('click',function(e){if(e.target.closest('.mt-close')){unpin();e.stopPropagation();return}var a=e.target.closest('a');if(a&&pinned)POVMAP.markSeen((data.nw[pinned.dataset.iso]||[]).map(function(x){return x.id}))});
  document.addEventListener('click',function(e){if(pinned&&!tip.contains(e.target))unpin()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&pinned){var p=pinned;unpin();p.focus()}});
  addEventListener('scroll',function(){if(innerWidth>680&&!tip.hidden){if(pinned)unpin();else hide()}},{passive:true});

  // notification cards over the map (iOS style): the newest unseen items, one after the other
  var note=document.createElement('a');note.className='map-note';note.hidden=true;art.appendChild(note);
  var queue=[],qi=0,timer=null,closed=false;
  try{closed=sessionStorage.getItem('povtech-notes-off')==='1'}catch(e){}
  function buildQueue(){var all=[],ids={};Object.keys(data.nw).forEach(function(iso){POVMAP.unseen(iso).forEach(function(x){if(ids[x.id])return;ids[x.id]=1;all.push({iso:iso,x:x})})});
    all.sort(function(a,b){return b.x.d.localeCompare(a.x.d)});queue=all.slice(0,6)}
  function ago(d){var days=Math.round((Date.now()-new Date(d+'T12:00:00').getTime())/864e5);
    var l=L();if(days<=0)return {fr:'aujourd’hui',en:'today',ar:'اليوم',tr:'bugün'}[l];if(days===1)return {fr:'hier',en:'yesterday',ar:'أمس',tr:'dün'}[l];
    return {fr:'il y a '+days+' j',en:days+'d ago',ar:'منذ '+days+' أيام',tr:days+' gün önce'}[l]}
  function showNote(){if(closed||!queue.length){note.hidden=true;return}var q=queue[qi%queue.length],l=L(),t=TX[l];
    note.href=BASE+q.x.h;note.dataset.id=q.x.id;
    note.innerHTML='<span class="mn-head"><img class="mn-app" src="'+BASE+'assets/favicon.svg" width="16" height="16" alt="">POV Tech<span class="mn-time">'+ago(q.x.d)+'</span></span>'
      +'<span class="mn-title">'+flag(q.iso,'mn-flag')+esc(name(q.iso))+' · '+t.k[q.x.k]+'</span><span class="mn-body">'+esc(q.x.t[l]||q.x.t.fr)+'</span>'
      +'<button type="button" class="mn-close" aria-label="'+t.close+'">×</button>';
    note.dir=html.dir||'ltr';note.hidden=false;note.classList.remove('is-in');void note.offsetWidth;note.classList.add('is-in')}
  function cycle(){clearInterval(timer);buildQueue();qi=0;showNote();if(queue.length>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(function(){qi++;showNote()},6000)}
  note.addEventListener('click',function(e){if(e.target.closest('.mn-close')){e.preventDefault();closed=true;note.hidden=true;clearInterval(timer);try{sessionStorage.setItem('povtech-notes-off','1')}catch(x){}return}
    POVMAP.markSeen([note.dataset.id])});
  note.addEventListener('pointerenter',function(){clearInterval(timer)});
  note.addEventListener('pointerleave',function(){if(queue.length>1&&!closed)timer=setInterval(function(){qi++;showNote()},6000)});

  POVMAP.on(function(){if(data){mark()}});
  ['pointerenter','touchstart','focusin'].forEach(function(t){svg.addEventListener(t,load,{once:true,passive:true})});
  var started=false;function start(){if(started)return;started=true;load().then(function(){mark();setTimeout(cycle,900)})}
  if('IntersectionObserver' in window)new IntersectionObserver(function(es,o){if(es[0].isIntersecting){start();o.disconnect()}}).observe(svg);else start();
  new MutationObserver(function(){setHint();if(data){mark();if(!note.hidden)showNote()}if(!tip.hidden){var p=pinned||svg.querySelector('.is-on');if(p){render(p,!!pinned);place(p,null)}}}).observe(html,{attributes:true,attributeFilter:['lang']});
})();

/* v14 — Povi, the assistant (loaded after the page, from the same folder as this file) */
(function(){
  if (/\/admin\//.test(location.pathname)) return;
  var me=document.querySelector('script[src*="assets/site.js"]');if(!me)return;
  window.POVI_BASE=me.getAttribute('src').replace(/assets\/site\.js(\?.*)?$/,'');
  var go=function(){var s=document.createElement('script');s.src=window.POVI_BASE+'assets/povi.js';s.defer=true;document.body.appendChild(s);};
  if('requestIdleCallback' in window)requestIdleCallback(go,{timeout:2500});else setTimeout(go,1200);
})();

/* v15 — Tech du jour: a ticker headline opens its short story in a dialog (flash.html#id when dialogs are not supported) */
(function(){
  var dlg=document.getElementById('flash-dialog');
  if(!dlg||typeof dlg.showModal!=='function')return;
  var items=[].slice.call(dlg.querySelectorAll('[data-flash-item]'));
  var open=function(id){
    var found=false;
    items.forEach(function(el){var on=el.getAttribute('data-flash-item')===id;el.hidden=!on;if(on)found=true;});
    if(!found)return false;
    dlg.setAttribute('dir',document.documentElement.dir||'ltr');
    dlg.showModal();
    var t=dlg.querySelector('[data-flash-item="'+id+'"] .fd-title');
    if(t){t.setAttribute('tabindex','-1');t.focus({preventScroll:true});}
    return true;
  };
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[data-flash]');
    if(a&&open(a.getAttribute('data-flash')))e.preventDefault();
  });
  dlg.addEventListener('click',function(e){
    if(e.target===dlg||(e.target.closest&&e.target.closest('[data-flash-close]')))dlg.close();
  });
})();

/* ===== Search in the header: an icon; pressed, a search bar opens under the menu with live results (Pagefind) ===== */
(function(){
  var header=document.querySelector('.topbar .nav'),langBox=header&&header.querySelector('.lang');
  if(!header||!langBox)return;
  var me=document.querySelector('script[src*="assets/site.js"]');
  var root=me?new URL('../',new URL(me.getAttribute('src'),document.baseURI)):new URL('./',document.baseURI);
  var T={
    fr:{open:'Rechercher',ph:'Rechercher un article, un pays, un sujet…',close:'Fermer la recherche',all:'Voir tous les résultats',none:'Aucun résultat pour',wait:'Recherche…'},
    en:{open:'Search',ph:'Search a story, a country, a topic…',close:'Close search',all:'See all results',none:'No results for',wait:'Searching…'},
    ar:{open:'بحث',ph:'ابحث عن مقال أو بلد أو موضوع…',close:'إغلاق البحث',all:'كل النتائج',none:'لا نتائج لـ',wait:'جارٍ البحث…'},
    tr:{open:'Ara',ph:'Haber, ülke ya da konu ara…',close:'Aramayı kapat',all:'Tüm sonuçlar',none:'Sonuç yok:',wait:'Aranıyor…'}
  };
  var t=function(){return T[document.documentElement.lang]||T.fr};
  var icon='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var btn=document.createElement('button');
  btn.type='button';btn.className='search-toggle';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','site-search');btn.innerHTML=icon;
  langBox.parentNode.insertBefore(btn,langBox);
  var bar=document.createElement('div');
  bar.className='search-bar';bar.id='site-search';bar.hidden=true;
  bar.innerHTML='<div class="wrap"><form class="search-form" role="search" action="'+root.pathname+'recherche.html" method="get">'+icon+
    '<input type="search" name="q" autocomplete="off" spellcheck="false" enterkeyhint="search">'+
    '<button type="button" class="search-close"><span aria-hidden="true">×</span></button></form>'+
    '<div class="search-live" aria-live="polite"></div></div>';
  document.querySelector('.topbar').appendChild(bar);
  var form=bar.querySelector('form'),input=bar.querySelector('input'),live=bar.querySelector('.search-live'),closeBtn=bar.querySelector('.search-close');
  var label=function(){var x=t();btn.setAttribute('aria-label',x.open);btn.title=x.open;input.placeholder=x.ph;input.setAttribute('aria-label',x.ph);closeBtn.setAttribute('aria-label',x.close)};
  label();
  new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  // full results: the search page of this page's language
  form.addEventListener('submit',function(){
    var l=document.documentElement.dataset.pageLang;
    form.action=root.pathname+(l?l+'/':'')+'recherche.html';
  });
  var pf=null,pfLang=null;
  function load(){
    var l=document.documentElement.lang;
    if(pf&&pfLang===l)return pf;
    pfLang=l;
    pf=import(new URL('pagefind/pagefind.js',root).href).then(function(p){
      return Promise.resolve(p.options({baseUrl:root.pathname})).then(function(){return p.init&&p.init()}).then(function(){return p});
    }).catch(function(){pf=null;return null});
    return pf;
  }
  var esc=function(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var seq=0;
  input.addEventListener('input',function(){
    var q=input.value.trim(),n=++seq;
    if(q.length<2){live.innerHTML='';return}
    live.innerHTML='<p class="search-note">'+t().wait+'</p>';
    load().then(function(p){
      if(!p||n!==seq)return null;
      return p.debouncedSearch(q,{},220);
    }).then(function(r){
      if(!r||n!==seq)return null;
      return Promise.all(r.results.slice(0,5).map(function(x){return x.data()})).then(function(d){return{d:d,total:r.results.length}});
    }).then(function(res){
      if(!res||n!==seq)return;
      if(!res.total){live.innerHTML='<p class="search-note">'+t().none+' « '+esc(q)+' »</p>';return}
      live.innerHTML='<ul class="search-results">'+res.d.map(function(d){
        var img=d.meta&&d.meta.image?'<img src="'+esc(d.meta.image)+'" alt="" loading="lazy">':'<span class="sr-noimg"></span>';
        return '<li><a href="'+esc(d.url)+'">'+img+'<span><strong>'+esc(d.meta&&d.meta.title)+'</strong><small>'+(d.excerpt||'')+'</small></span></a></li>';
      }).join('')+'</ul><a class="search-all" href="'+form.action.split('?')[0]+'?q='+encodeURIComponent(q)+'">'+t().all+' ('+res.total+') →</a>';
      var l=document.documentElement.dataset.pageLang;
      live.querySelector('.search-all').href=root.pathname+(l?l+'/':'')+'recherche.html?q='+encodeURIComponent(q);
    });
  });
  function openBar(){bar.hidden=false;btn.setAttribute('aria-expanded','true');document.body.classList.add('search-open');input.focus();load()}
  function closeBar(){bar.hidden=true;btn.setAttribute('aria-expanded','false');document.body.classList.remove('search-open')}
  btn.addEventListener('click',function(){bar.hidden?openBar():closeBar()});
  closeBtn.addEventListener('click',function(){closeBar();btn.focus()});
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&!bar.hidden){closeBar();btn.focus()}
    if(e.key==='/'&&bar.hidden&&!/input|textarea|select/i.test(document.activeElement.tagName)){e.preventDefault();openBar()}
  });
  document.addEventListener('click',function(e){if(!bar.hidden&&!e.target.closest('#site-search,.search-toggle'))closeBar()});
})();

/* ===== Video strip (home page): cards slide on their own; a card opens the full-screen player ===== */
(function(){
  var strip=document.querySelector('.vstrip');if(!strip)return;
  var track=strip.querySelector('.vstrip-track'),cards=[].slice.call(strip.querySelectorAll('.vs-card'));
  if(!track||!cards.length)return;
  var rtl=function(){return getComputedStyle(track).direction==='rtl'};
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var step=function(){var li=cards[0].parentNode;return li.getBoundingClientRect().width+(parseFloat(getComputedStyle(li.parentNode).columnGap)||12)};
  function move(d){
    var max=track.scrollWidth-track.clientWidth,pos=Math.abs(track.scrollLeft),s=rtl()?-1:1;
    if(d>0&&pos>=max-4){track.scrollTo({left:0,behavior:'smooth'});return}
    if(d<0&&pos<=4){track.scrollTo({left:s*max,behavior:'smooth'});return}
    track.scrollBy({left:s*d*step(),behavior:'smooth'});
  }
  strip.querySelectorAll('.vs-arrow').forEach(function(b){b.addEventListener('click',function(){move(+b.dataset.dir);hold(8000)})});
  // slides on its own, one card every 3.5 s; stops while the reader touches, points at or reads the strip
  var paused=false,until=0;
  function hold(ms){until=Date.now()+ms}
  ['pointerenter','focusin','touchstart'].forEach(function(e){strip.addEventListener(e,function(){paused=true},{passive:true})});
  ['pointerleave','focusout'].forEach(function(e){strip.addEventListener(e,function(){paused=false;hold(2500)})});
  strip.addEventListener('touchend',function(){paused=false;hold(6000)},{passive:true});
  var visible=true;
  if('IntersectionObserver' in window)new IntersectionObserver(function(en){visible=en[0].isIntersecting}).observe(strip);
  if(!reduce)setInterval(function(){if(!paused&&visible&&!document.hidden&&Date.now()>until&&!document.body.classList.contains('vp-open'))move(1)},3500);

  // ---------- full-screen player ----------
  var L={
    fr:{close:'Fermer',prev:'Vidéo précédente',next:'Vidéo suivante',read:'Lire l’article',all:'Toutes les vidéos'},
    en:{close:'Close',prev:'Previous video',next:'Next video',read:'Read the story',all:'All videos'},
    ar:{close:'إغلاق',prev:'الفيديو السابق',next:'الفيديو التالي',read:'اقرأ المقال',all:'كلّ الفيديوهات'},
    tr:{close:'Kapat',prev:'Önceki video',next:'Sonraki video',read:'Haberi oku',all:'Tüm videolar'}
  };
  var t=function(){return L[document.documentElement.lang]||L.fr};
  var ico=function(d){return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
  var vp=document.createElement('div');
  vp.className='vplayer';vp.hidden=true;vp.setAttribute('role','dialog');vp.setAttribute('aria-modal','true');
  vp.innerHTML='<div class="vp-stage"><video class="vp-video" playsinline controls preload="metadata"></video>'+
    '<div class="vp-progress" aria-hidden="true"><i></i></div></div>'+
    '<div class="vp-info"><div class="vp-top"><div class="vp-count" dir="ltr"></div><button type="button" class="vp-x">'+ico('M6 6l12 12M18 6 6 18')+'</button></div><h3 class="vp-title"></h3><p class="vp-desc"></p>'+
    '<div class="vp-links"><a class="vp-read btn btn-primary" href="episodes.html"></a><a class="vp-all" href="episodes.html"></a></div></div>'+
    '<button type="button" class="vp-btn vp-close">'+ico('M6 6l12 12M18 6 6 18')+'</button>'+
    '<button type="button" class="vp-btn vp-prev">'+ico('m6 15 6-6 6 6')+'</button>'+
    '<button type="button" class="vp-btn vp-next">'+ico('m6 9 6 6 6-6')+'</button>';
  document.body.appendChild(vp);
  var video=vp.querySelector('video'),bar=vp.querySelector('.vp-progress i'),cur=0,lastFocus=null;
  var page=document.documentElement.dataset.pageLang;
  function show(i){
    cur=(i+cards.length)%cards.length;
    var c=cards[cur],x=t();
    video.src=c.dataset.video;video.poster=c.dataset.poster||'';
    vp.classList.toggle('is-wide',c.hasAttribute('data-wide'));
    vp.querySelector('.vp-title').textContent=c.querySelector('.vs-title').textContent;
    vp.querySelector('.vp-desc').textContent=c.querySelector('.vs-desc').textContent;
    vp.querySelector('.vp-count').textContent=(cur+1)+' / '+cards.length;
    var read=vp.querySelector('.vp-read');
    if(c.dataset.article){read.hidden=false;read.href='articles/'+c.dataset.article+(page?'-'+page:'')+'.html';read.textContent=x.read+(document.documentElement.dir==='rtl'?' ←':' →')}else read.hidden=true;
    var all=vp.querySelector('.vp-all');all.textContent=x.all;all.href='episodes.html#ep-'+c.dataset.ep;
    vp.setAttribute('aria-label',c.querySelector('.vs-title').textContent);
    vp.querySelector('.vp-close').setAttribute('aria-label',x.close);vp.querySelector('.vp-x').setAttribute('aria-label',x.close);
    vp.querySelector('.vp-prev').setAttribute('aria-label',x.prev);
    vp.querySelector('.vp-next').setAttribute('aria-label',x.next);
    bar.style.width='0';
    video.muted=false;
    var p=video.play();
    if(p&&p.catch)p.catch(function(){video.muted=true;video.play().catch(function(){})});
    var li=c.parentNode;track.scrollTo({left:rtl()?-(track.scrollWidth-li.offsetLeft-li.offsetWidth-8):li.offsetLeft-8,behavior:'smooth'});
  }
  function open(i){lastFocus=document.activeElement;vp.hidden=false;document.body.classList.add('vp-open');show(i);var c=vp.querySelector('.vp-close');(c.offsetParent?c:vp.querySelector('.vp-x')).focus()}
  function close(){video.pause();video.removeAttribute('src');video.load();vp.hidden=true;document.body.classList.remove('vp-open');hold(4000);if(lastFocus)lastFocus.focus()}
  cards.forEach(function(c,i){c.addEventListener('click',function(){open(i)})});
  vp.querySelector('.vp-close').addEventListener('click',close);
  vp.querySelector('.vp-x').addEventListener('click',close); // phones: the close button sits under the video, away from the browser's own video buttons
  vp.querySelector('.vp-prev').addEventListener('click',function(){show(cur-1)});
  vp.querySelector('.vp-next').addEventListener('click',function(){show(cur+1)});
  video.addEventListener('timeupdate',function(){if(video.duration)bar.style.width=(video.currentTime/video.duration*100)+'%'});
  video.addEventListener('ended',function(){show(cur+1)}); // like a reels feed: the next video starts
  vp.addEventListener('click',function(e){if(e.target===vp)close()});
  document.addEventListener('keydown',function(e){
    if(vp.hidden)return;
    var r=rtl();
    if(e.key==='Escape')close();
    else if(e.key==='ArrowDown'||(e.key==='ArrowRight'&&!r)||(e.key==='ArrowLeft'&&r)){e.preventDefault();show(cur+1)}
    else if(e.key==='ArrowUp'||(e.key==='ArrowLeft'&&!r)||(e.key==='ArrowRight'&&r)){e.preventDefault();show(cur-1)}
    else if(e.key==='Tab'){var f=[].slice.call(vp.querySelectorAll('button,a[href],video')).filter(function(n){return n.offsetParent!==null&&!n.hidden});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
  });
  // swipe up / down on phones, as in a reels feed
  var y0=null;
  vp.addEventListener('touchstart',function(e){y0=e.touches[0].clientY},{passive:true});
  vp.addEventListener('touchend',function(e){if(y0===null)return;var dy=e.changedTouches[0].clientY-y0;y0=null;if(Math.abs(dy)>60)show(cur+(dy<0?1:-1))},{passive:true});
})();
