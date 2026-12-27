  /* ====== لبهٔ صفحه: پرش به بخش‌ها و برگشت به بالا ======
     هر بخش صفحه یک خط باریک کنار صفحه است و خط بخش فعلی پررنگ. با رفتن موس روی لبه (گوشی: با لمس) همان خط‌ها
     باز می‌شوند و نام می‌گیرند. فهرست بخش‌ها را خود صفحه‌ها در یک .jpr-src پنهان می‌سازند؛ اینجا فقط نشان داده می‌شود */
  const jpr = {box: null, bar: null, tgt: b => b.dataset.jump || b.dataset.jumpadm || b.dataset.jumpw || b.dataset.jumpt};
  function jprSync(bar, btns){
    const B = jpr.box; if(!B) return; const seen = b => { const t = document.getElementById(jpr.tgt(b) || ''); return t && t.getClientRects().length; };
    const L = btns.filter(seen), list = L.length > 1 ? L : [], far = scrollY > 400; jpr.bar = bar; jpr.L = list;
    const h = '<button type="button" class="jpr-r jpr-up" data-jpr="up" aria-label="بازگشت به بالا"><span>بالای صفحه</span>' + icon('arrow-up') + '</button>' + list.map((b, i) => { const n = b.querySelector('u'), c = b.cloneNode(true); c.querySelectorAll('u, small').forEach(x => x.remove()); const s = b.querySelector('small');
      return '<button type="button" class="jpr-r" data-jpr="' + i + '"><span>' + esc(c.textContent.trim()) + (s ? '<small>' + esc(s.textContent) + '</small>' : '') + '</span>' + (n ? '<em>' + esc(n.textContent.replace(/[()]/g, '')) + '</em>' : '') + '<i></i></button>'; }).join('');
    if(B.__h !== h){ B.__h = h; B.firstElementChild.innerHTML = h; B.classList.toggle('many', list.length > 16); }
    B.classList.toggle('far', far); B.classList.toggle('few', !list.length); const off = !far && (!list.length || (isTouchMobile() && scrollY < 120)); if(B.hidden !== off){ B.hidden = off; if(off) jprOpen(false); }
    B.querySelectorAll('[data-jpr]:not(.jpr-up)').forEach((r, i) => { const on = list[i].classList.contains('on'); if(r.classList.contains('on') !== on){ r.classList.toggle('on', on); if(on) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); if(on) jprSee(); } }); }
  /* خط بخش فعلی همیشه وسط فهرست، بسته یا باز. تا صفحه در حرکت است صبر می‌کند: جابه‌جا کردن این فهرست حرکت نرم صفحه را نیمه‌کاره نگه می‌دارد */
  function jprSee(){ const w = 160 - (performance.now() - (jpr.mv || -999)); clearTimeout(jpr.see); if(w > 0){ jpr.see = setTimeout(jprSee, w); return; } const l = jpr.box.firstElementChild, on = l.querySelector('.on'); if(on) l.scrollTop = on.offsetTop - (l.clientHeight - on.offsetHeight) / 2; }
  function jprOpen(v){ const B = jpr.box; clearTimeout(jpr.t); if(B.classList.contains('op') === v) return; B.classList.toggle('op', v); jprSee(); setTimeout(jprSee, 300); }
  (function jprInit(){ const B = jpr.box = document.getElementById('jpr'); if(!B) return; B.innerHTML = '<div class="jpr-l"></div>'; let y0 = 0, raf = 0;
    /* موس: باز شدن با رفتن روی لبه و بسته شدن با کمی مکث؛ لمس: بار اول باز می‌کند، بار دوم می‌پرد */
    B.addEventListener('pointerenter', e => { if(e.pointerType === 'mouse'){ clearTimeout(jpr.t); jpr.t = setTimeout(() => jprOpen(true), 70); } });
    B.addEventListener('pointerleave', e => { if(e.pointerType === 'mouse'){ clearTimeout(jpr.t); jpr.t = setTimeout(() => jprOpen(false), 220); } });
    B.addEventListener('focusin', () => { if(B.matches(':focus-within:has(:focus-visible)')) jprOpen(true); }); B.addEventListener('focusout', e => { if(!B.contains(e.relatedTarget)) jprOpen(false); });
    B.addEventListener('click', e => { const r = e.target.closest('[data-jpr]'), few = B.classList.contains('few'); if(!B.classList.contains('op') && !few && !(r && r.dataset.jpr === 'up' && !isTouchMobile())){ jprOpen(true); return; } if(!r) return;
      if(r.dataset.jpr === 'up') scrollTo({top: 0, behavior: uiReduced() ? 'auto' : 'smooth'}); else{ const b = jpr.L[+r.dataset.jpr]; if(b) b.click(); } if(isTouchMobile()) jprOpen(false); });
    document.addEventListener('pointerdown', e => { if(B.classList.contains('op') && !B.contains(e.target)) jprOpen(false); }); document.addEventListener('keydown', e => { if(e.key === 'Escape') jprOpen(false); });
    /* دور شدن از بالای صفحه: فقط همین دو آستانه، بی اندازه‌گیری صفحه */
    addEventListener('scroll', () => { jpr.mv = performance.now(); if(raf) return; raf = requestAnimationFrame(() => { raf = 0; const f = (scrollY > 400) + (scrollY > 120); if(f !== y0){ y0 = f; if(window.updateJumpActive) window.updateJumpActive(); } }); }, {passive: true}); })();

  /* هر «در حال دریافت…» یک اسکلتِ درخشان با چرخنده می‌شود */
  function uiMarkLoading(root){
    (root.querySelectorAll ? root.querySelectorAll('.empty') : []).forEach(el => {
      const t = (el.textContent || '').trim();
      el.classList.toggle('loading', /^در حال|^لطفاً صبر|…$|\.\.\.$/.test(t));
    });
    if(root.classList && root.classList.contains('empty')){
      const t = (root.textContent || '').trim();
      root.classList.toggle('loading', /^در حال|^لطفاً صبر|…$|\.\.\.$/.test(t));
    }
  }
  (function uiWatch(){
    ['reportView', 'taskView', 'adminView', 'wrkBody'].forEach(id => {
      const box = document.getElementById(id);
      if(!box) return;
      try{
        new MutationObserver(() => {
          uiMarkLoading(box);
        }).observe(box, {childList:true});
      }catch(e){}
      uiMarkLoading(box);
    });
    /* اسکلت در بقیهٔ جاها هم (پنجره‌ها، کارت‌ها) */
    try{
      /* همه‌چیز در یک فریم جمع می‌شود. */
      const pend = new Set(); let raf = 0;
      new MutationObserver(ms => {
        ms.forEach(m => m.addedNodes && m.addedNodes.forEach(n => {
          if(n.nodeType === 1 && (n.classList.contains('empty') || n.getElementsByClassName('empty').length)) pend.add(n);
        }));
        if(pend.size && !raf) raf = requestAnimationFrame(() => {
          raf = 0; pend.forEach(n => { if(n.isConnected) uiMarkLoading(n); }); pend.clear();
        });
      }).observe(document.body, {childList:true, subtree:true});
    }catch(e){}
  })();

  /* سرعت: «display:none» درون‌خطیِ چند عنصر به ویژگی data-dn آینه می‌شود تا قانون‌های :has()
     دیگر [style*=…] نخوانند؛ آن قانون‌ها با هر تغییر style در کل صفحه سبک‌دهی دوباره راه می‌انداختند. */
  (function dnMirror(){
    const SEL = '#taskFilterDrawer, #sheetLink, .ftb > *';
    const fix = el => { const dn = el.style && el.style.display === 'none'; if(dn !== el.hasAttribute('data-dn')) el.toggleAttribute('data-dn', dn); };
    const scan = n => { if(n.nodeType !== 1) return; if(n.matches(SEL)) fix(n); if(n.firstElementChild) n.querySelectorAll(SEL).forEach(fix); };
    try{
      new MutationObserver(ms => ms.forEach(m => {
        if(m.type === 'attributes'){ if(m.target.matches && m.target.matches(SEL)) fix(m.target); }
        else m.addedNodes.forEach(n => { if(n.nodeType === 1 && (n.matches(SEL) || (n.classList.contains('ftb') || n.querySelector('.ftb, #taskFilterDrawer, #sheetLink')))) scan(n); });
      })).observe(document.documentElement, {attributes: true, attributeFilter: ['style'], childList: true, subtree: true});
    }catch(e){}
    document.querySelectorAll(SEL).forEach(fix);
  })();

