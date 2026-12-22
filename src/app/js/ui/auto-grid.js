  /* ====== چیدمان خودکار دسکتاپ (autoGrid) ======
     بخش‌های تازه هم بی‌کد اضافه روی دسکتاپ چندستونه می‌شوند: در بخش‌های میز کار و گزارش‌ها،
     هر دو کارتِ کوتاهِ پشت‌سرهم (قاب‌دار، بی فرم و جدول، ۹۰ تا ۶۲۰px) کنار هم می‌نشینند؛
     جدول، فرم، نمودار پهن و کارت بلند تمام‌عرض می‌ماند. برای خاموش کردن روی یک بخش: data-ag="off". */
  (function autoGrid(){
    const mq = window.matchMedia ? window.matchMedia('(min-width:1180px)') : {matches: false};
    const HOSTS = ['wsHost', 'reportView'];
    const okBox = el => {
      if(el.__ag === 1) return true; if(el.__ag === 0) return false;
      const cs = getComputedStyle(el);
      if(cs.display !== 'block' || cs.position === 'absolute' || cs.position === 'fixed' || cs.position === 'sticky' || cs.float !== 'none') return false;
      const bg = cs.backgroundColor, hasBg = bg && bg !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(bg);
      if(!((parseFloat(cs.borderTopLeftRadius) || 0) >= 8 && (hasBg || (parseFloat(cs.borderTopWidth) || 0) > 0))) return false;
      if(el.matches('[data-ag="off"], .modal, .tcal.sumpanel') || el.querySelector('input:not([type=hidden]):not([type=search]):not([type=checkbox]):not([type=radio]), textarea, select, table, .atb-wrap, iframe, [data-ag="wide"]')) return false;
      const h = el.offsetHeight; if(h < 90 || h > 620) return false;
      if(el.scrollWidth > el.clientWidth + 4) return false;
      return true;
    };
    function scan(C, depth){
      if(depth > 4 || C.dataset.ag === 'off') return;
      const kids = Array.from(C.children).filter(k => k.offsetParent !== null || k.getClientRects().length);
      if(kids.length >= 2 && (C.classList.contains('ag') || C.id === 'reportView' || getComputedStyle(C).display === 'block')){
        const f = kids.map(k => { const v = okBox(k); if(k.__ag === undefined) k.__ag = v ? 1 : 0; return v; });
        let any = false;
        for(let i = 0; i < kids.length; i++){
          if(f[i] && f[i + 1]){ kids[i].classList.add('ag-h'); kids[i + 1].classList.add('ag-h'); any = true; i++; }
          else kids[i].classList.remove('ag-h');
        }
        if(C.id !== 'reportView') C.classList.toggle('ag', any);
      }
      kids.forEach(k => { if(!k.classList.contains('ag-h') && k.children.length) scan(k, depth + 1); });
    }
    function run(){
      if(!mq.matches){ document.querySelectorAll('.ag').forEach(c => c.classList.remove('ag')); return; }
      HOSTS.forEach(id => { const h = document.getElementById(id); if(h && h.offsetParent !== null) scan(h, 0); });
    }
    let t = 0; const soon = () => { clearTimeout(t); t = setTimeout(() => { try{ run(); }catch(e){} }, 220); };
    HOSTS.forEach(id => { const h = document.getElementById(id); if(h) new MutationObserver(soon).observe(h, {childList: true, subtree: true}); });
    window.addEventListener('resize', soon); document.addEventListener('click', () => setTimeout(soon, 50), true);
  })();

  /* ====== راه‌اندازی ظاهر تازه ====== */
  (function uiBoot(){
    const isSel = el => el.getAttribute('aria-selected') === 'true';
    const isOnCls = el => el.classList.contains('on');
    try{ segInit(document.getElementById('tabBar'), '.tab', isSel); }catch(e){}
    // wModeCaps حالا کارت‌های انتخاب است و نشانگر کشویی ندارد
    // viewKindCaps حالا کاشی است و نشانگر کشویی ندارد
    ['rangeCaps', 'wrkTabs'].forEach(id => {
      try{ segInit(document.getElementById(id), '.kcap', isOnCls); }catch(e){}
    });
    ['writeJumpBar', 'taskJumpBar'].forEach(id => {
      try{ jumpEnhance(document.getElementById(id)); }catch(e){}
    });

    /* نوع گزارشِ پیش‌فرض از همان اول نشانه بخورد؛ کاربر تازه
       نمی‌دانست کدام گزارش انتخاب شده است. */
    try{
      const vk = document.getElementById('viewKind');
      const kc = vk && document.querySelector('#viewKindCaps .kcap[data-kind="' + vk.value + '"]');
      if(kc && !document.querySelector('#viewKindCaps .kcap.on')) kc.classList.add('on');
      /* کپسول‌های روزانه/هفتگی/ماهانه هم از همان اول، اگر نوع گزارش بازه دارد. */
      const rc0 = document.getElementById('rangeCaps');
      if(rc0 && vk) rc0.style.display = (['daily','crew','hr'].indexOf(vk.value) !== -1 || !vk.value) ? 'flex' : 'none';
    }catch(e){}

    /* باز شدن پنجره‌های تاشو فقط وقتی کاربر خودش کلیک کرده، حرکت دارد */
    document.addEventListener('click', e => {
      const h = e.target.closest('.foldable > .eng-head, .subsec > .subsec-head, .tcal-toggle,'
        + ' .hr-card > .hr-head, .hr-col > .hc-head, .card-issue > .ci-head, .adm-sec-head');
      if(!h) return;
      const f = h.parentElement;
      if(!f) return;
      f.classList.add('fold-anim');
      clearTimeout(f.__foldT);
      f.__foldT = setTimeout(() => f.classList.remove('fold-anim'), 500);
    }, true);

    /* «نمایش»، نوع گزارش و بازه: گزارشِ بعدی با حرکت بیاید */
    document.addEventListener('click', e => {
      if(e.target.closest('#loadBtn, #viewKindCaps .kcap, #rangeCaps .kcap, #monthCaps [data-month]'))
        uiArm('reportView');
      if(e.target.closest('#admLoadBtn, #adminLoadBtn, [data-adm-view]')) uiArm('adminView');
    }, true);

    /* سایهٔ سربرگ فقط وقتی صفحه پایین رفته است */
    let ticking = false;
    const onScroll = () => {
      if(ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        /* ۸۶۹: صفحه هرگز افقی جابه‌جا نماند — overflow-x روی ریشه جلوی چرخ را می‌گیرد ولی scrollIntoView هنوز می‌تواند آن را چند پیکسل کنار بزند */
        if(window.scrollX) window.scrollTo(0, window.scrollY);
        /* کلاس‌ها روی خود سربرگ و عنوان، نه روی <html>: تغییر کلاس ریشه کل صفحه را دوباره محاسبه می‌کند و در فهرست‌های بلند اسکرول را کند می‌کرد */
        const sc = window.scrollY > 6, hd = document.querySelector('.app-head'), pt = document.getElementById('pageTitle');
        if(hd && hd.classList.contains('scrolled') !== sc) hd.classList.toggle('scrolled', sc);
        /* سربرگ رایانه با صفحه بالا می‌رود ولی عنوان صفحه ثابت است؛ بعد از رفتن سربرگ عنوان هم پنهان */
        { const ph = window.scrollY > 52; if(pt && pt.classList.contains('past-head') !== ph) pt.classList.toggle('past-head', ph); }
        /* نوار پرش: پایین رفتن ← کنار می‌رود؛ بالا آمدن ← برمی‌گردد */
        const y = window.scrollY; onScroll.__y = y;
        
        const L = document.getElementsByClassName('jump-bar');
        for(let i = 0; i < L.length; i++){ const jb = L[i];
          if(!jb.offsetParent){ if(jb.classList.contains('stuck')) jb.classList.remove('stuck'); continue; }
          if(jb.__top == null){ const cs0 = getComputedStyle(jb); jb.__top = parseFloat(cs0.top) || 0; jb.__stk = cs0.position === 'sticky'; }
          const st = sc && jb.__stk && jb.getBoundingClientRect().top <= jb.__top + 1;
          if(jb.classList.contains('stuck') !== st) jb.classList.toggle('stuck', st);
          /* نوار پرش همیشه دیده می‌شود (کنار رفتنش با اسکرول، روی گوشی باگ به نظر می‌رسید) */
          if(jb.classList.contains('jb-away')) jb.classList.remove('jb-away');
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, {passive:true});
    onScroll();

  })();

