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
      }
      buttons.forEach(button=>button.addEventListener('click',()=>setLanguage(button.dataset.setLang)));
      let initial='fr';
      try{const saved=localStorage.getItem('povtech-language');if(languages.includes(saved))initial=saved}catch{}
      setLanguage(initial);
    })();

    (()=>{
      const toggle=document.querySelector('.menu-toggle');
      const nav=document.getElementById('site-nav');
      const closeSubs=except=>document.querySelectorAll('.nav-item.open').forEach(item=>{if(item!==except){item.classList.remove('open');item.querySelector('.sub-toggle')?.setAttribute('aria-expanded','false')}});
      const closeMenu=()=>{document.body.classList.remove('nav-open');toggle?.setAttribute('aria-expanded','false')};
      toggle?.addEventListener('click',()=>{const open=document.body.classList.toggle('nav-open');toggle.setAttribute('aria-expanded',String(open))});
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
