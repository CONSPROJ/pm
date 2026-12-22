  /* ===== سربرگ v2: لکهٔ لغزان و تکان زنگوله ===== */
  (function(){
    const acts = document.querySelector('.hd-acts');
    if(!acts) return;
    const glow = acts.querySelector('.hd-glow');
    acts.addEventListener('pointerover', e => {
      const b = e.target.closest('.bell, .theme-btn');
      if(!b || !glow || e.pointerType === 'touch') return;
      const ar = acts.getBoundingClientRect(), br = b.getBoundingClientRect();
      glow.style.setProperty('--gx', (br.left - ar.left) + 'px');
      glow.style.top = (br.top - ar.top) + 'px';
      glow.style.width = br.width + 'px'; glow.style.height = br.height + 'px';
      acts.classList.add('hov');
    });
    acts.addEventListener('pointerleave', () => acts.classList.remove('hov'));
    const watch = (cntId, btnId) => {
      const c = document.getElementById(cntId), btn = document.getElementById(btnId);
      if(!c || !btn) return;
      let last = 0, inited = false;
      const num = () => {
        if(c.hidden) return 0;
        const t = String(c.textContent || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
        return parseInt(t, 10) || 0;
      };
      const check = () => {
        const n = num();
        btn.classList.toggle('has-new', n > 0 && btnId === 'bellBtn');
        if(n > last){
          btn.classList.remove('ring'); void btn.offsetWidth; btn.classList.add('ring');
          setTimeout(() => btn.classList.remove('ring'), 1000);
        }
        try{ upOnCount(btnId === 'msgBtn' ? 'msg' : 'bell', n, inited && n > last); }catch(e){}
        last = n; inited = true;
      };
      new MutationObserver(check).observe(c, {attributes:true, childList:true, characterData:true, subtree:true});
      check();
    };
    watch('bellCount', 'bellBtn');
    watch('msgCount', 'msgBtn');
  })();
  /* ====== تنظیمات شخصی (روی همین دستگاه) ====== */
  const UPREF_KEY = 'siteLogM.prefs.v1';
  const UPREF_DEF = {zoom:'m', motion:true, sound:false, sysn:false, badge:true, start:'home', deck:false};
  function upref(k){
    let o = {}; try{ o = JSON.parse(localStorage.getItem(UPREF_KEY) || '{}') || {}; }catch(e){}
    return (k in o) ? o[k] : UPREF_DEF[k];
  }
  function uprefSet(k, v){
    let o = {}; try{ o = JSON.parse(localStorage.getItem(UPREF_KEY) || '{}') || {}; }catch(e){}
    o[k] = v;
    try{ localStorage.setItem(UPREF_KEY, JSON.stringify(o)); }catch(e){}
    uprefApply();
  }
  function uprefApply(){
    const z = {s:.92, l:1.08, xl:1.16}[upref('zoom')];
    document.documentElement.style.zoom = z ? String(z) : '';
    document.documentElement.classList.toggle('rm', upref('motion') === false);
    try{ if(window.layoutApply) window.layoutApply(); }catch(e){}
    if(!upref('badge')){ try{ navigator.clearAppBadge && navigator.clearAppBadge(); }catch(e){} }
  }
  window.upref = upref; window.uprefSet = uprefSet;
  /* ====== نمای میز کار و اسناد: فهرستی یا کاشی ======
     انتخاب هر کس روی دستگاه خودش؛ اگر انتخاب نکرده، پیش‌فرضی که ادمین برای همه گذاشته؛
     «خودکار» یعنی روی گوشی فهرستی و روی رایانه کاشی. */
  const LAY_KIND = 'نمای فهرست';
  function layDef(){ try{ return localStorage.getItem('siteLogM.layDef') || 'auto'; }catch(e){ return 'auto'; } }
  function layEff(){
    let p = upref('layout') || layDef();
    /* matchMedia به‌جای innerWidth — خواندن innerWidth با تغییرِ در انتظار، محاسبهٔ دوبارهٔ سبک کل صفحه را اجبار می‌کرد */
    if(p !== 'list' && p !== 'tiles') p = (layEff.mq || (layEff.mq = matchMedia('(min-width:900px)'))).matches ? 'tiles' : 'list';
    return p;
  }
  function layoutApply(){
    const t = layEff() === 'tiles', h = document.documentElement;
    if(h.classList.contains('lay-tiles') === t && h.classList.contains('lay-list') === !t) return;
    h.classList.toggle('lay-tiles', t); h.classList.toggle('lay-list', !t);
    try{ if(t && window.admHomeSet) window.admHomeSet(false); }catch(e){}
  }
  window.layoutApply = layoutApply; window.layEff = layEff;
  let layRT = 0; window.addEventListener('resize', () => { clearTimeout(layRT); layRT = setTimeout(layoutApply, 200); });
  try{ layoutApply(); }catch(e){}
  async function layDefSave(v){
    try{
      await listsDel(LAY_KIND).catch(() => {});
      await supaFetch('lists', {method:'POST', body:[{kind: LAY_KIND, value: v}]});
      try{ localStorage.setItem('siteLogM.layDef', v); }catch(e){}
      layoutApply();
      try{ shrToast('نمای پیش‌فرض برای همه ذخیره شد'); }catch(e){}
    }catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
  }
  /* صدای کوتاه برای پیام یا اعلان تازه */
  let upAudio = null;
  function upChime(){
    try{
      upAudio = upAudio || new (window.AudioContext || window.webkitAudioContext)();
      const t = upAudio.currentTime;
      [[880, 0], [1320, .11]].forEach(([f, d]) => {
        const o = upAudio.createOscillator(), g = upAudio.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.12, t + d + .02);
        g.gain.exponentialRampToValueAtTime(.0001, t + d + .28);
        o.connect(g); g.connect(upAudio.destination); o.start(t + d); o.stop(t + d + .3);
      });
    }catch(e){}
  }
  window.upChime = upChime;
  /* شمارنده‌ها بالا رفت: صدا، اعلان سیستم (وقتی برنامه پشت صفحه است) و
     عدد روی آیکون برنامه — هر کدام فقط اگر کاربر روشنش کرده باشد. */
  function upOnCount(kind, n, up){
    if(up){
      if(upref('sound')) upChime();
      if(upref('sysn') && document.hidden && 'Notification' in window && Notification.permission === 'granted'){
        try{ new Notification('سامانه پروژه', {body: kind === 'msg' ? 'پیام تازه دارید' : 'اعلان تازه دارید', icon: (document.querySelector('link[rel="apple-touch-icon"]') || {}).href, tag: 'pm-' + kind, lang: 'fa', dir: 'rtl'}); }catch(e){}
      }
    }
    if(upref('badge') && navigator.setAppBadge){
      const tot = ['bellCount', 'msgCount'].reduce((a, id) => {
        const c = document.getElementById(id);
        if(!c || c.hidden) return a;
        return a + (parseInt(String(c.textContent || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)), 10) || 0);
      }, 0);
      try{ tot ? navigator.setAppBadge(tot) : navigator.clearAppBadge(); }catch(e){}
    }
  }
  /* ====== حالت روز و شب ====== */
  const THEME_KEY = 'siteLogM.theme.v1';
  const THEME_ICONS = {
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 000 16z" fill="currentColor" stroke="none"/></svg>',
    light:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M19.1 4.9l-1.5 1.5M6.4 17.6l-1.5 1.5" stroke-linecap="round"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" stroke-linejoin="round"/></svg>'
  };
  const THEME_LABELS = {auto:'خودکار (طبق تنظیم گوشی)', light:'حالت روز', dark:'حالت شب'};
  const mqDark = window.matchMedia('(prefers-color-scheme: dark)');

  window.__setTheme = v => { try{ localStorage.setItem(THEME_KEY, v); }catch(e){} applyTheme(); };
  /* انتخاب‌گر تم برای ستون کناری دسکتاپ و کشوی گوشی */
  const TH_I = {auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M12 4v16" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'};
  const thPref = () => { try{ return localStorage.getItem(THEME_KEY) || 'auto'; }catch(e){ return 'auto'; } };
  window.thPickHtml = () => {
    const cur = thPref(); let pal = '';
    try{ if(window.palOpen){ const k = window.palEff ? window.palEff() : ''; pal = '<button type="button" class="th-pal" data-palopen="1" title="پالت رنگ"><i></i><span>پالت</span><b dir="ltr" data-palnm="1">' + String((window.PAL_NAMES || {})[k] || 'Classic').replace(/[<>&"]/g, '') + '</b></button>'; } }catch(e){}
    return '<div class="th-pk" role="radiogroup" aria-label="تم">' + [['auto', 'خودکار'], ['light', 'روز'], ['dark', 'شب']].map(([k, t]) => '<button type="button" role="radio" data-thset="' + k + '" aria-checked="' + (cur === k) + '" class="' + (cur === k ? 'on' : '') + '" title="' + THEME_LABELS[k] + '">' + TH_I[k] + '<span>' + t + '</span></button>').join('') + '</div>' + pal;
  };
  document.addEventListener('click', e => {
    const pb = e.target.closest && e.target.closest('[data-palopen]'); if(pb){ e.preventDefault(); e.stopPropagation(); try{ if(window.drwClose) window.drwClose(); window.palOpen(); }catch(er){} return; }
    const b = e.target.closest && e.target.closest('[data-thset]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const v = b.dataset.thset, was = document.documentElement.dataset.theme; if(v === thPref()) return;
    document.querySelectorAll('.th-pk [data-thset]').forEach(x => { const on = x.dataset.thset === v; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
    const set = () => window.__setTheme(v);
    const willDark = v === 'dark' || (v === 'auto' && mqDark.matches); let reduce = false; try{ reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(er){}
    if((willDark ? 'dark' : 'light') === was || reduce || !document.startViewTransition){ set(); return; }
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(set);
    vt.ready.then(() => { document.documentElement.animate({clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)']}, {duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)'}); }).catch(() => {});
  }, true);
  /* اگر تم از جای دیگری (دکمهٔ نوار بالا) عوض شد، انتخاب‌گرها همگام شوند */
  try{ uiSync(() => { document.querySelectorAll('.sbf-th').forEach(el => { const h = window.thPickHtml(); if(el.__h !== h){ el.__h = h; el.innerHTML = h; } }); }, 3000); }catch(e){}
  try{ uiSync(() => { const v = thPref(); document.querySelectorAll('.th-pk [data-thset]').forEach(x => { const on = x.dataset.thset === v; if(x.classList.contains('on') !== on){ x.classList.toggle('on', on); x.setAttribute('aria-checked', on); } }); }, 1500); }catch(e){}

  function applyTheme(){
    let pref = 'auto';
    try{ pref = localStorage.getItem(THEME_KEY) || 'auto'; }catch(e){}
    const dark = pref === 'dark' || (pref === 'auto' && mqDark.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const btn = document.getElementById('themeBtn');
    if(btn){
      btn.innerHTML = THEME_ICONS[pref];   // فقط آیکن؛ نام حالت روی دکمه نوشته نمی‌شود
      btn.title = THEME_LABELS[pref];
      btn.setAttribute('aria-label', THEME_LABELS[pref]);
    }
  }
  document.getElementById('themeBtn').addEventListener('click', e => {
    const order = ['auto','light','dark'];
    let cur = 'auto';
    try{ cur = localStorage.getItem(THEME_KEY) || 'auto'; }catch(err){}
    const next = order[(order.indexOf(cur) + 1) % order.length];
    try{ localStorage.setItem(THEME_KEY, next); }catch(err){}
    const was = document.documentElement.dataset.theme;
    let reduce = false;
    try{ reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(err){}
    /* اگر رنگ واقعاً عوض می‌شود، یک موج دایره‌ای از خودِ دکمه روی صفحه
       پخش می‌شود. مرورگری که این امکان را ندارد، رنگ‌ها را نرم عوض می‌کند. */
    const willDark = next === 'dark' || (next === 'auto' && mqDark.matches);
    const flips = (willDark ? 'dark' : 'light') !== was;
    if(!flips || reduce){ applyTheme(); return; }
    if(document.startViewTransition){
      const r = e.currentTarget.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const vt = document.startViewTransition(() => applyTheme());
      vt.ready.then(() => {
        document.documentElement.animate(
          {clipPath:['circle(0px at ' + x + 'px ' + y + 'px)',
                     'circle(' + end + 'px at ' + x + 'px ' + y + 'px)']},
          {duration:560, easing:'cubic-bezier(.2,.8,.2,1)',
           pseudoElement:'::view-transition-new(root)'});
      }).catch(() => {});
      return;
    }
    document.documentElement.classList.add('theme-fade');
    applyTheme();
    setTimeout(() => document.documentElement.classList.remove('theme-fade'), 420);
  });
  if(mqDark.addEventListener) mqDark.addEventListener('change', applyTheme);
  else if(mqDark.addListener) mqDark.addListener(applyTheme);
  applyTheme();

