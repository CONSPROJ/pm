  /* ====== حرکت ======
     همهٔ ورودها و جابه‌جایی‌های سایت از همین فایل و css/680-motion.css می‌آید: یک منحنی، یک مدت، و جهتی که معنا دارد.
       to    رفتن به داخل (فهرست ← مورد، میز کار ← بخش): از چپ
       back  برگشتن: از راست
       next / prev   زبانهٔ بعدی / قبلی: همان جهت‌ها، کوتاه‌تر
       up / down     صفحهٔ پایین‌تر / بالاتر در ستون کناری، و محتوای تازه در همان‌جا
     فقط opacity و transform، با Web Animations روی خود همان عنصر: استایل بقیهٔ صفحه از نو حساب نمی‌شود و چیزی پس از پایان نمی‌ماند
     (تبدیلِ ماندگار، پدر را قاب عنصرهای fixed می‌کند). «کاهش حرکت» دستگاه یا تنظیمات همه را خاموش می‌کند. */
  const MO = {d: 280, ez: 'cubic-bezier(.22,.8,.2,1)', pop: 'cubic-bezier(.34,1.32,.5,1)', by: {to: [-26, 0], back: [26, 0], next: [-14, 0], prev: [14, 0], up: [0, 10], down: [0, -10]}};
  function uiReduced(){
    if(document.documentElement.classList.contains('rm')) return true;
    try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; }
  }
  let moLast = null;
  function moIn(el, how){
    if(!el || !el.animate || document.hidden || uiReduced() || !el.getClientRects().length) return null;
    const now = performance.now(), L = moLast;
    /* یک کلیک گاهی هم صفحه را عوض می‌کند هم بخش داخلش را؛ فقط بیرونی‌ترین حرکت می‌کند، وگرنه دو حرکت روی هم می‌افتد */
    if(L && L.el.isConnected){ if(L.el.contains(el) && (now - L.t < 90 || L.a.playState === 'running')) return null; if(now - L.t < 90 && el.contains(L.el)) L.a.cancel(); }
    el.getAnimations().forEach(a => { if(a.id === 'mo') a.cancel(); });
    const v = MO.by[how] || MO.by.up;
    const a = el.animate([{opacity: .15, transform: 'translate3d(' + v[0] + 'px,' + v[1] + 'px,0)'}, {opacity: 1, transform: 'none'}], {duration: MO.d, easing: MO.ez}); a.id = 'mo';
    moLast = {el, a, t: now};
    return a;
  }
  window.moIn = moIn;

  /* ====== پنجره‌ها ======
     باز شدن و بسته شدن در css/680-motion.css است و با hidden کار می‌کند. پنجره‌ای که با remove برداشته می‌شود
     اول همان hidden را می‌گیرد (پس برای بقیهٔ برنامه همان لحظه بسته است) و پس از محو شدن از صفحه می‌رود. */
  function moGone(m){
    m.remove = function(){
      if(m.isConnected && !m.hidden && m.classList.contains('fx-page')){ Element.prototype.remove.call(m); moBack(); return; }
      if(!m.isConnected || m.hidden || uiReduced()){ Element.prototype.remove.call(m); return; }
      m.hidden = true; m.dataset.moOut = '1'; setTimeout(() => Element.prototype.remove.call(m), 200);
    };
    return m;
  }
  /* صفحهٔ کاملی که بسته می‌شود (بخش‌های میز کار، مرخصی) محو نمی‌شود: خود صفحهٔ زیرش «برمی‌گردد» */
  function moBack(){ if(!document.querySelector('.modal-bg.fx-page:not([hidden])')) moIn(document.querySelector('.panel:not([hidden])'), 'back'); }
  function moCut(m){ m.classList.add('mo-cut'); setTimeout(() => m.classList.remove('mo-cut'), 60); moBack(); }
  /* پنجره‌ای با همین شناسه که هنوز در حال محو شدن است جای پنجرهٔ تازه را نمی‌گیرد */
  function moDrop(id){ const m = document.getElementById(id); if(m) Element.prototype.remove.call(m); }

  /* ====== زبانه‌ها ======
     کپسولِ زبانهٔ روشن از جای قبلی به جای تازه می‌لغزد و محتوای زیر نوار از همان سمت می‌آید.
     از روی شکل خود نوار فهمیده می‌شود (چند دکمهٔ کنار هم، یکی روشن)، پس هیچ بخشی لازم نیست خبر داشته باشد.
     نوارهای .seg نشانگر خودشان را دارند (segInit)؛ زبانه‌های پوشه‌ای (.rk-cards) به بدنه چسبیده‌اند و کپسول نمی‌خواهند. */
  const MO_ON = ':scope > :is(.on, [aria-selected="true"]):not([hidden])', MO_NAV = /(^|[\s-])(tabs|pf-tabs|kind-caps|subs)(\s|$)|-tabs(\s|$)/;
  const moClear = c => !c || c === 'transparent' || /,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
  function moPill(S, r0){
    if(S.matches('.rk-cards')) return;
    const b1 = S.querySelector(MO_ON); if(!b1 || !b1.offsetParent) return;
    const r1 = b1.getBoundingClientRect(); if(!r1.width || Math.abs(r1.left - r0.left) + Math.abs(r1.top - r0.top) < 2) return;
    const c1 = getComputedStyle(b1); if(moClear(c1.backgroundColor) && c1.backgroundImage === 'none') return;
    const g = document.createElement('i'); g.className = 'mo-pill'; g.dataset.uikeep = '1'; g.setAttribute('aria-hidden', 'true');
    g.style.cssText = 'left:' + b1.offsetLeft + 'px;top:' + b1.offsetTop + 'px;width:' + b1.offsetWidth + 'px;height:' + b1.offsetHeight + 'px;border-radius:' + c1.borderRadius + ';background:' + c1.background + ';box-shadow:' + c1.boxShadow + ';border:' + c1.borderTopWidth + ' ' + c1.borderTopStyle + ' ' + c1.borderTopColor;
    /* زبانهٔ روشن تا رسیدن کپسول بی‌زمینه است؛ inline تا از همهٔ قانون‌های !important بگذرد */
    const P = ['background', 'box-shadow', 'border-color', 'transition'], old = P.map(k => [k, b1.style.getPropertyValue(k), b1.style.getPropertyPriority(k)]);
    P.forEach((k, i) => b1.style.setProperty(k, i < 3 ? (i === 1 ? 'none' : 'transparent') : 'none', 'important')); S.classList.add('mo-strip'); S.append(g);
    const a = g.animate([{transform: 'translate(' + (r0.left - r1.left) + 'px,' + (r0.top - r1.top) + 'px)', width: r0.width + 'px', height: r0.height + 'px'}, {transform: 'none', width: r1.width + 'px', height: r1.height + 'px'}], {duration: MO.d, easing: MO.ez});
    const end = () => { old.slice(0, 3).forEach(([k, v, p]) => v ? b1.style.setProperty(k, v, p) : b1.style.removeProperty(k)); g.remove(); S.classList.remove('mo-strip');
      requestAnimationFrame(() => { const [k, v, p] = old[3]; v ? b1.style.setProperty(k, v, p) : b1.style.removeProperty(k); if(!b1.getAttribute('style')) b1.removeAttribute('style'); }); }; a.onfinish = end; a.oncancel = end;
  }
  /* آنچه زیر نوار است: هم‌ردیف‌های بعدی نوار، یا هم‌ردیف‌های بعدیِ پدرش اگر نوار در سربرگ جداست */
  function moUnder(S, how){
    const y = S.getBoundingClientRect().bottom - 6;
    let x = S; for(let i = 0; i < 4 && x && !x.matches('.panel, .modal, .fx-bd, body'); i++, x = x.parentElement){
      const L = []; for(let n = x.nextElementSibling; n; n = n.nextElementSibling) if(!n.hidden && n.offsetHeight && !n.matches('.ft-mo, [aria-hidden="true"]') && getComputedStyle(n).position !== 'fixed' && n.getBoundingClientRect().top >= y) L.push(n);
      if(L.length){ const H = innerHeight; L.slice(0, 8).forEach(n => { const r = n.getBoundingClientRect(); if(r.top < H && r.bottom > 0) moIn(n, how); }); return; } }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button, a, [role="tab"]'), S = b && b.parentElement;
    if(!S || S.matches('.seg, .tabs, .no-mo') || uiReduced()) return;
    const on = S.querySelectorAll(MO_ON); if(on.length !== 1 || on[0] === b || on[0].nodeName !== b.nodeName) return;
    const all = Array.from(S.children), i0 = all.indexOf(on[0]), i1 = all.indexOf(b), r0 = on[0].getBoundingClientRect(), page = moLast && moLast.t;
    /* بعضی صفحه‌ها با هر انتخاب نوار را هم از نو می‌سازند؛ همان نوارِ تازه از روی نام و جایش پیدا می‌شود */
    const cls = S.classList[0], up = []; for(let x = S.parentElement; x && x !== document.body; x = x.parentElement) up.push(x);
    const strip = () => { if(S.isConnected) return S; const h = up.find(x => x.isConnected); return cls && h ? h.querySelector('.' + CSS.escape(cls)) : null; };
    requestAnimationFrame(() => {
      const T = strip(); if(!T || !T.offsetParent || T.children.length !== all.length) return;
      const o1 = T.querySelector(MO_ON); if(!o1 || Array.from(T.children).indexOf(o1) !== i1) return;
      try{ moPill(T, r0); }catch(er){}
      if((MO_NAV.test(T.className) || T.getAttribute('role') === 'tablist') && !/-seg\b/.test(T.className) && (moLast && moLast.t) === page) moUnder(T, i1 > i0 ? 'next' : 'prev');
    });
  }, true);
