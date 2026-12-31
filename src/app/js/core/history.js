  /* ====== دکمهٔ برگشت گوشی و مرورگر ======
     هر پنجره‌ای که باز می‌شود (نمایش فایل، دانلود، پرونده، کارت‌ها، فرم‌ها) یک قدم در تاریخچه
     می‌گیرد؛ دکمهٔ «برگشت» گوشی همان پنجره را می‌بندد و آدم را به جای قبلی برمی‌گرداند،
     نه این‌که از سایت بیرون ببرد. */
  (function(){
    const SEL = '.modal-bg, .fv-bg, .s3s-bg';
    const CLOSE = '[data-ckqx], [data-fvx], [data-s3sx], [data-ctcx], [data-ctcclose], [data-cclx], [data-flrclose], [data-lttx], [data-ctx], [data-ctch="-1"], #shareX, .sx-x, .tx-x, .ccl-x, .modal-x, .mx-x, .hma-x, [aria-label="بستن"]';
    /* دکمهٔ بستن هر پنجره: از فهرست بالا، وگرنه هر دکمه‌ای که فقط «✕» دارد */
    const findClose = el => el.querySelector(CLOSE) || Array.from(el.querySelectorAll('button')).find(b => /^[✕×✖]$/.test(String(b.textContent || '').trim()) || !!b.querySelector(':scope > svg.xi:only-child'));
    /* پنجره‌های تمام‌صفحه‌ای که modal-bg نیستند (پایگاه داده، ایستگاه QR، نشانه‌گذاری، شمارهٔ تماس، پیش‌نمایش چاپ، ارائه): آن‌ها هم یک قدم تاریخچه‌اند */
    const FULL = '#dbxModal, #axqM, #mkM, #sphModal, #iosPr, .rs';
    const OV = []; let busy = 0;
    /* هر قدم تاریخچه می‌داند چندمین پنجره است (state.ov). شمار پنجره‌های باز (OV) با همان یکی می‌شود: کم بود قدم تازه،
       زیاد بود یک «برگشت» به اندازهٔ لازم؛ و تا آن برگشت نرسیده هیچ قدمی نوشته نمی‌شود. پیش‌تر برگشت‌ها جدا شمرده
       می‌شدند و باز و بسته شدنِ هم‌زمان دو پنجره شمارش را جابه‌جا می‌کرد و آدم از سایت بیرون می‌افتاد. */
    const depth = () => (history.state && history.state.ov) || 0;
    const setDepth = n => { const st = Object.assign({}, history.state || {}); if(n) st.ov = n; else delete st.ov; history.replaceState(st, ''); };
    function settle(){
      if(busy) return; const d = depth(), n = OV.length;
      try{
        /* پیش از اولین پنجره، جای فعلی نوشته می‌شود؛ وگرنه «برگشت» در ثانیه‌های اول باز شدن سایت به خانه می‌رفت */
        if(d < n){ if(window.navStamp) window.navStamp(); for(let i = d + 1; i <= n; i++) history.pushState({ov: i}, ''); }
        else if(d > n){ const at = busy = Date.now(); history.go(n - d); setTimeout(() => { if(busy === at){ busy = 0; if(depth() > OV.length) setDepth(OV.length); settle(); } }, 1500); }
      }catch(e){ busy = 0; }
    }
    /* پس از تازه کردن صفحه پنجره‌ای باز نیست */
    try{ if(depth()) setDepth(0); }catch(e){}
    const visible = el => el.isConnected && !el.hidden && getComputedStyle(el).display !== 'none';
    function closeEl(el){
      if(el.id === 'fvModal' && typeof fvClose === 'function'){ fvClose(); return; }
      const x = findClose(el);
      if(x){ x.click(); }
      else{ const no = Array.from(el.querySelectorAll('button')).find(b => /^(انصراف|بستن|باشه)$/.test(b.textContent.trim())); if(no) no.click(); else el.hidden = true; }
      if(el.classList.contains('s3s-bg') && el.isConnected) el.remove();
    }
    /* پنجره‌ای که از دل پنجرهٔ دیگری باز شده، کنار ✕ یک «بازگشت» می‌گیرد:
       روی پنجرهٔ قبلی باز مانده باشد، همین را می‌بندد؛ اگر قبلی بسته شده بود
       (مثلاً از پروفایل به پروندهٔ پیمانکار)، آن را دوباره باز می‌کند. */
    const NO_BACK = '#msgModal, #confirmModal, #askConfirmModal, #userModal, #ctChooseModal, .hm-add-bg, .s3s-bg';
    /* آخرین پنجره‌ای که کاربر داخلش چیزی را زد (برای بازگشت به آن) */
    let lastIn = null;
    document.addEventListener('click', e => {
      const ov = e.target.closest && e.target.closest(SEL);
      if(!ov || ov.parentElement !== document.body || ov.matches(NO_BACK) || e.target.closest('.ov-back')) return;
      /* بستن پنجره (✕، «بستن» یا زدن پس‌زمینه) رفتن از آن پنجره به جای دیگر نیست؛ بازگشتی هم نمی‌سازد */
      if(e.target === ov || e.target.closest('.x, [data-cmclose], [data-dk-close], [aria-label="بستن"], [aria-label^="بستن"], .pg-x, #profileX')){ lastIn = null; return; }
      try{ const cx = findClose(ov); if(cx && (cx === e.target || cx.contains(e.target))){ lastIn = null; return; } }catch(err){}
      const h = ov.querySelector('h1, h2, h3, .mc-title, [class*="-title"], b');
      lastIn = {el: ov, t: Date.now(), label: h ? String(h.textContent || '').trim().slice(0, 40) : ''};
    }, true);
    const BK_I = icon('caret-right');
    function addBack(o){
      const el = o.el;
      if(el.matches(NO_BACK)) return;
      let target = null, label = '';
      const under = OV.filter(x => x !== o && x.el && visible(x.el) && !x.el.matches(NO_BACK));
      if(under.length) target = 'stack';
      else{
        let top = null; try{ top = navBackStack[navBackStack.length - 1]; }catch(e){}
        if(top && top.t && Date.now() - top.t < 2500){ target = navBackStack.pop(); label = top.label; try{ paintNavBack(); }catch(e){} }
        /* از داخل پنجرهٔ دیگری آمده‌ایم که بسته شد (و هنوز در صفحه هست): همان دوباره باز می‌شود */
        else if(lastIn && lastIn.el !== el && Date.now() - lastIn.t < 2500 && lastIn.el.isConnected && !visible(lastIn.el)){
          const prev = lastIn.el;
          label = lastIn.label;
          target = {label, fn: () => { prev.hidden = false; prev.style.display = ''; }};
        }
      }
      if(!target) return;
      o.back = target;
      const put = () => {
        /* صفحهٔ کامل خودش «بازگشت» دارد؛ دکمهٔ دوم همان کار را می‌کرد */
        const old = el.querySelector('.ov-back'), pg = el.matches('.fx-page, .pg-mode') && el.querySelector('.as-back');
        if(pg){ if(old) old.remove(); if(target !== 'stack' && !pg.__to){ pg.__to = 1; pg.addEventListener('click', () => setTimeout(() => { try{ target.fn(); }catch(err){} }, 30), {once: true}); } return; }
        if(old) return;
        const x = findClose(el);
        if(!x || !x.parentNode) return;
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'ov-back';
        b.setAttribute('aria-label', 'بازگشت' + (label ? ' به ' + label : ''));
        b.title = 'بازگشت' + (label ? ' به ' + label : ' به پنجرهٔ قبلی');
        b.innerHTML = BK_I;
        b.addEventListener('click', e => {
          e.preventDefault(); e.stopPropagation();
          closeEl(el);
          if(target !== 'stack') setTimeout(() => { try{ target.fn(); }catch(err){} }, 30);
        });
        /* بازگشت سر سربرگ (راست)، ضربدر ته آن؛ در سربرگ کارت‌ها کنار بقیهٔ دکمه‌ها */
        const hd = x.parentNode, H = hd.matches('.fx-hd, .modal-head') && !/reverse/.test(getComputedStyle(hd).flexDirection); hd.insertBefore(b, H ? hd.firstChild : x);
      };
      put();
      /* محتوای پنجره ممکن است بعد از باز شدن از نو ساخته شود؛ دکمه دوباره می‌نشیند */
      let rq = 0;
      try{ o.mo = new MutationObserver(() => { if(!rq) rq = requestAnimationFrame(() => { rq = 0; if(visible(el)) put(); }); });
        o.mo.observe(el, {childList:true, subtree:true}); }catch(e){}
    }
    function dropBack(o){
      try{ if(o.mo) o.mo.disconnect(); }catch(e){}
      o.el.querySelectorAll('.ov-back').forEach(b => b.remove());
    }
    /* زدن روی پس‌زمینهٔ تیرهٔ پنجره، پنجره را نمی‌بندد وقتی:
       فهرست کشویی یا صفحه‌کلید گوشی باز است (آن لمس فقط همان را می‌بندد)، یا کاربر در فرمِ
       پنجره چیزی نوشته که ذخیره نشده (بستن فقط با ✕، و همین هم گفته می‌شود).
       فقط فیلدی که دست خورده حساب است: مقداری که خود برنامه گذاشته، جست‌وجو و فیلترِ کارت‌ها «ذخیره‌نشده» نیستند. */
    ['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const f = e.target; if(f && f.matches && f.matches('input, textarea, select')) f.__tch = 1; }, true));
    const NO_DIRTY = '[type="search"], [role="searchbox"], [placeholder*="جست"], #ctProfModal :is(input, select):not(.frm *)';
    const dirtyIn = ov => Array.from(ov.querySelectorAll('input, textarea, select')).some(f => {
      if(!f.__tch || f.type === 'hidden' || f.disabled || f.readOnly || f.matches(NO_DIRTY)) return false;
      if(f.tagName === 'SELECT') return Array.from(f.options).some(o => o.selected !== o.defaultSelected);
      if(f.type === 'checkbox' || f.type === 'radio') return f.checked !== f.defaultChecked;
      if(f.type === 'file') return !!(f.files && f.files.length);
      return f.value !== f.defaultValue;
    });
    let guardAt = 0, guardOv = null, touch = false, saidAt = 0;
    const sayDirty = t => { const card = t.firstElementChild; if(card){ card.classList.remove('ov-nudge'); void card.offsetWidth; card.classList.add('ov-nudge'); }
      if(Date.now() - saidAt > 4000){ saidAt = Date.now(); shrToast('نوشته‌های این پنجره ذخیره نشده است. برای بستن بدون ذخیره، ضربدر را بزنید.', {kind: 'info'}); } };
    const onBackdropDown = e => {
      const t = e.target;
      guardOv = null; if(e.pointerType) touch = e.pointerType === 'touch';
      if(!t || !t.matches || !t.matches(SEL) || t.parentElement !== document.body || t.matches('#msgModal, #confirmModal, #askConfirmModal')) return;
      const popOpen = Array.from(document.querySelectorAll('.combo-pop, .pk-pop, .jcal')).some(x => !x.hidden && x.offsetParent !== null);
      const ae = document.activeElement;
      const typing = !!(touch && ae && ae !== document.body && t.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName));
      if(popOpen || typing || dirtyIn(t)){
        guardOv = t; guardAt = Date.now();
        /* لمس برای اسکرول آزاد می‌ماند؛ فقط «کلیک» بستن بعدی گرفته می‌شود */
        if(e.type === 'mousedown') e.stopImmediatePropagation();
        try{ if(typing) ae.blur(); }catch(err){}
        try{ document.querySelectorAll('.combo-pop').forEach(x => { x.hidden = true; }); }catch(err){}
        if(!popOpen && !typing && e.type === 'pointerdown') sayDirty(t);
      }
    };
    ['pointerdown', 'mousedown'].forEach(ev => document.addEventListener(ev, onBackdropDown, true));
    ['click', 'mouseup', 'pointerup'].forEach(ev => document.addEventListener(ev, e => {
      if(guardOv && e.target === guardOv && Date.now() - guardAt < 900){ e.stopImmediatePropagation(); if(e.cancelable) e.preventDefault(); }
    }, true));
    /* Escape رویی‌ترین پنجره را می‌بندد؛ همان ضربدر. اگر خود پنجره یا منوی داخلش Escape را گرفته باشد اینجا کاری نمی‌ماند؛ صفحهٔ کامل پنجره نیست و با Escape بسته نمی‌شود */
    let escOn = null; const POP = '.combo-pop, .pk-pop, .jcal, .ns-pop, [role="listbox"], [role="menu"]';
    const topOv = () => { for(let i = OV.length - 1; i >= 0; i--) { if(OV[i].full) return null; if(OV[i].el && visible(OV[i].el)) return OV[i].el; } return null; };
    window.addEventListener('keydown', e => { if(e.key === 'Escape') sync(); /* پنجره‌ای که همین لحظه باز شده هم شمرده شود، نه کارت زیرش */ escOn = e.key === 'Escape' && !e.isComposing && !Array.from(document.querySelectorAll(POP)).some(x => !x.hidden && x.getClientRects().length) ? topOv() : null; }, true);
    window.addEventListener('keydown', e => { const t = escOn; escOn = null; if(!t || e.key !== 'Escape' || e.defaultPrevented || topOv() !== t || t.matches('.fx-page, .pg-mode, .auth-bg, #msgModal')) return;
      if(dirtyIn(t)) sayDirty(t); else closeEl(t); });
    const ovzRestore = el => { const v = el.dataset.ovz; delete el.dataset.ovz; if(v) el.style.zIndex = v; else el.style.removeProperty('z-index'); };
    function sync(){
      Array.prototype.forEach.call(document.body.children, el => {
        if(el.matches(FULL)){ const on = () => visible(el) && !el.classList.contains('bye'); if(on() && !OV.some(o => o.full === el)) OV.push({full: el, on, off: () => closeEl(el)}); return; }
        if(!el.matches(SEL)) return;
        if(!el.hidden && !OV.some(o => o.el === el) && visible(el)){
          const o = {el}; OV.push(o);
          try{ addBack(o); }catch(e){}
        }
      });
      for(let i = OV.length - 1; i >= 0; i--){
        const o = OV[i];
        if(o.on){ if(!o.on()) OV.splice(i, 1); continue; }
        if(!visible(o.el)){ OV.splice(i, 1); dropBack(o); o.el.classList.remove('ov-under', 'ov-stacked'); if(o.el.dataset.ovz != null) ovzRestore(o.el); }
      }
      settle();
      /* پنجره‌های پشت‌سرهم: پنجرهٔ زیرین کمی عقب می‌رود و تیره می‌شود و پنجرهٔ تازه
         قاب مشخص می‌گیرد تا چشم بفهمد پنجرهٔ جدید از کجا شروع شده */
      const vis = OV.filter(o => o.el && visible(o.el) && !o.el.matches('#msgModal, #confirmModal, #askConfirmModal'));
      /* پنجرهٔ رویی همیشه واقعاً رو باشد: اگر پنجرهٔ زیرین z-index بزرگ‌تری دارد (مثلاً فرم خوش‌آمد ۱۲۰۰ زیر یک صفحهٔ ۴۶)،
         رویی موقتاً بالاتر می‌رود؛ وگرنه زیرینِ نادیده همهٔ کلیک‌ها را می‌گرفت و صفحه «یخ» می‌زد */
      let zMax = 0;
      vis.forEach((o, i) => {
        const top = i === vis.length - 1;
        o.el.classList.toggle('ov-under', !top);
        o.el.classList.toggle('ov-stacked', top && vis.length > 1);
        if(o.el.dataset.ovz != null && (!top || vis.length < 2)) ovzRestore(o.el);
        const z = parseInt(getComputedStyle(o.el).zIndex, 10) || 0;
        if(top && vis.length > 1 && z <= zMax){ if(o.el.dataset.ovz == null) o.el.dataset.ovz = o.el.style.getPropertyValue('z-index') || ''; o.el.style.setProperty('z-index', String(zMax + 1), 'important'); }
        if(!top) zMax = Math.max(zMax, z);
      });
    }
    let t = 0; const kick = () => { if(!t) t = requestAnimationFrame(() => { t = 0; sync(); }); };
    /* فقط پنجره‌هایی که مستقیم زیر body هستند (همهٔ پنجره‌ها همین‌جا ساخته می‌شوند) */
    new MutationObserver(ms => {
      if(!ms.some(m => m.type === 'childList' ? m.target === document.body : (m.target.parentElement === document.body))) return;
      kick();
    }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden']});
    window.addEventListener('popstate', () => {
      /* این «برگشت» را خود بستن پنجره ساخته؛ ناوبری بخش‌ها نباید آن را برگشت کاربر حساب کند */
      if(busy){ busy = 0; window.__ovSelfPop = Date.now(); settle(); return; }
      /* برگشت کاربر: رویی‌ترین پنجره بسته می‌شود؛ اگر بسته نشد (فرم ذخیره‌نشده)، sync دوباره برایش قدم می‌گذارد */
      while(OV.length > depth()){ const o = OV.pop(); if(o.on){ if(o.on()) o.off(); } else if(o.el.isConnected) closeEl(o.el); }
      kick();
    });
    window.navDepth = () => busy ? -1 : OV.length;
    /* صفحه‌ای که پنجره نیست ولی قدم‌های خودش را دارد (کنسول مدیریت): on = این قدم هنوز باز است، off = بستنش */
    window.navStep = (k, on, off) => { sync(); if(on() && !OV.some(o => o.k === k)){ OV.push({k, on, off}); settle(); } };
  })();


  /* ====== تاریخچهٔ ناوبری (دکمهٔ برگشت گوشی و مرورگر) ======
     پنجره‌ها از قبل با «برگشت» بسته می‌شدند؛ ولی جابه‌جایی بین بخش‌ها (خانه ← میز کار ← HSE، اسناد ← قرارداد) در تاریخچه نبود
     و «برگشت» یک‌باره از سایت بیرون می‌رفت. حالا هر جابه‌جایی بخش یک قدم تاریخچه است و «برگشت» به بخش قبلی برمی‌گردد. */
  (function(){
    const key = () => { try{
      const tab = (document.getElementById('tabBar') || {dataset: {}}).dataset.cur || 'home';
      let sub = '';
      if(tab === 'tasks') sub = (window.wsCur && window.wsCur()) || '';
      else if(tab === 'admin'){ const av = document.getElementById('adminView'); sub = !av ? '' : av.classList.contains('adm-home') ? 'home' : (av.dataset.cat || ''); }
      return tab + '|' + sub; }catch(e){ return ''; } };
    let last = '', restoring = false, ready = false;
    const ovOpen = () => window.navDepth() > 0 || !!document.querySelector('body > .modal-bg:not([hidden])');
    function tick(){
      if(!ready || restoring || window.navDepth() < 0) return; const k = key(); if(!k || k === last) return;
      try{ if(!last || ovOpen()) history.replaceState(Object.assign({}, history.state || {}, {nav: k}), ''); else history.pushState({nav: k}, ''); }catch(e){}
      last = k;
    }
    /* پیش از قدم پنجره: جای فعلی ثبت می‌شود. اگر پنجره بلافاصله پس از عوض شدن بخش باز شود (پیش از tick)، بستنش با «برگشت» نباید کاربر را به بخش قبلی ببرد */
    window.navStamp = () => { const st = history.state || {}, k = key(); if(restoring || st.ov != null || !k || st.nav === k) return; if(ready && st.nav) history.pushState({nav: k}, ''); else history.replaceState(Object.assign({}, st, {nav: k}), ''); last = k; };
    function apply(k){
      const [tab, sub] = String(k).split('|'); restoring = true;
      try{
        if(tab === 'tasks'){ switchTab('tasks'); try{ window.wsSet(sub || ''); }catch(e){} }
        else if(tab === 'admin'){ switchTab('admin'); try{ if(sub === 'home') window.admHomeSet(true); else if(sub) window.admSetCat(sub); }catch(e){} }
        else switchTab(tab || 'home');
      }catch(e){}
      setTimeout(() => { last = key(); restoring = false; }, 120);
    }
    window.addEventListener('popstate', e => {
      const st = e.state || {};
      /* بستن پنجره (مثلاً انتخاب از «ثبت تازه») یک history.back() می‌زند؛ آن برگشتِ کاربر نیست و نباید بخش تازه را به بخش قبلی برگرداند */
      if(window.__ovSelfPop && Date.now() - window.__ovSelfPop < 1500){ window.__ovSelfPop = 0; last = st.nav || ''; setTimeout(tick, 80); return; }
      if(st.ov != null) return;
      setTimeout(() => { if(ovOpen()) return; const k = st.nav || 'home|'; if(k !== key()) apply(k); else last = k; }, 0);
    });
    document.addEventListener('click', () => setTimeout(tick, 60), true);
    uiSync(tick, 700, {lazy: true});
    setTimeout(() => { ready = true; tick(); }, 2500);
  })();

