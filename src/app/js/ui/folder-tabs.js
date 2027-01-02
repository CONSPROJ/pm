  /* ۸۵۵: زبانه‌های پوشه‌ای — نوار زبانهٔ سربرگ بخش‌ها (data-ft) و کارت زیرش (data-ftb)؛ بدون دست زدن به رویدادهای خود زبانه‌ها */
  /* ۸۸۳: تغییرهای DOM که فقط داخل پنجرهٔ اعلان‌ها، گفت‌وگو، نوار کناری یا شمارنده‌های سربرگ است، اسکن‌های سراسری نوار فرمان را وسط انیمیشن باز شدن اجرا نکنند؛
     همان اسکن کمی بعد (پس از انیمیشن) انجام می‌شود، پس نتیجه همان است. پیش‌تر هر بار باز شدن اعلان‌ها دو فریم ۲۰۰ تا ۴۰۰ میلی‌ثانیه‌ای داشت. */
  /* ۸۸۵، ۹۵۷: رفتن از یک کار به کار دیگر در میز رسیدگی چیزی برای پویش‌های سراسری ندارد؛ پیش‌تر هر قدم ۳۰۰ تا ۵۰۰ میلی‌ثانیه روی گوشی می‌برد */
  window.moSkip = recs => { for(let i = 0; i < recs.length; i++){ const t = recs[i].target, el = t && (t.nodeType === 1 ? t : t.parentElement); if(!el || !el.closest('#deckModal')) return false; } return true; };
  window.moQuiet = recs => { for(let i = 0; i < recs.length; i++){ const t = recs[i].target, el = t && (t.nodeType === 1 ? t : t.parentElement); if(!el || !el.closest('#notifModal, #cht, #tabBar, header.app-head')) return false; } return true; };
  window.moLater = fn => { clearTimeout(fn.__mlT); fn.__mlT = setTimeout(fn, 480); };
  /* پویش‌های سراسری (نوار ⋯، برچسب‌ها، فیلترها) با هر تغییر صفحه: حداکثر هر ۲۵۰ میلی‌ثانیه یک بار و همیشه یک بار پس از آخرین تغییر.
     پیش‌تر هر فریم اجرا می‌شدند؛ فهرست بلند اسناد که هنگام اسکرول ردیف می‌افزود، هر فریم کل صفحه را دوباره می‌گشت */
  /* cost: اگر پویش روی این دستگاه یا این صفحه طول کشید، نوبت بعد دورتر می‌افتد تا همیشه بیشترِ وقت برای کاربر بماند (حداکثر ۳ ثانیه) */
  window.moThrottle = (fn, ms) => { let last = 0, t = 0, raf = 0, cost = 0; ms = ms || 250;
    const run = () => { t = 0; raf = 0; const a = performance.now(); try{ fn(); }catch(e){} cost = performance.now() - a; last = Date.now(); };
    return () => { if(t || raf) return; const w = Math.max(ms, Math.min(3000, cost * 8)) - (Date.now() - last); if(w <= 0) raf = requestAnimationFrame(run); else t = setTimeout(() => { t = 0; raf = requestAnimationFrame(run); }, w); }; };
  (function(){
    const SEL = '.block[id$="Head"] > .kind-caps.wrk-caps, #crewTabsBlk > .kind-caps.wrk-caps, #adminView.dvh-on > #admCats';
    const nextBody = blk => { let n = blk && blk.nextElementSibling; while(n && (n.hidden || getComputedStyle(n).display === 'none')) n = n.nextElementSibling; return n; };
    /* نشانهٔ «ادامه دارد»: محو شدن لبه و پیکان کوچک در هر سمتی که زبانهٔ دیگری مانده؛ لمس پیکان نوار را می‌لغزاند */
    const PK = icon('caret-left');
    function arrows(bar){
      if(bar.__mo || !bar.dataset.ft || !bar.parentElement) return;
      bar.__mo = ['l', 'r'].map(d => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ft-mo'; b.dataset.d = d; b.tabIndex = -1;
        b.setAttribute('aria-label', d === 'l' ? 'زبانه‌های بیشتر' : 'زبانه‌های قبلی'); b.innerHTML = PK;
        b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const w = Math.max(120, bar.clientWidth * .6);
          try{ bar.scrollBy({left: d === 'l' ? -w : w, behavior: 'smooth'}); }catch(x){ bar.scrollLeft += d === 'l' ? -w : w; } });
        bar.parentElement.appendChild(b); return b; });
    }
    const ends = bar => {
      const br = bar.getBoundingClientRect(); let lo = Infinity, hi = -Infinity;
      Array.from(bar.children).forEach(c => { if(c.offsetParent === null) return; const r = c.getBoundingClientRect(); if(r.width){ lo = Math.min(lo, r.left); hi = Math.max(hi, r.right); } });
      const L = lo < br.left - 3, R = hi > br.right + 3;
      if(L) bar.dataset.ftl = '1'; else delete bar.dataset.ftl; if(R) bar.dataset.ftr = '1'; else delete bar.dataset.ftr;
      if(!L) bar.dataset.ftend = '1'; else delete bar.dataset.ftend;
      if(bar.__mo){ const top = bar.offsetTop + bar.offsetHeight / 2; bar.__mo.forEach(b => { b.style.top = top + 'px'; b.classList.toggle('on', b.dataset.d === 'l' ? L : R); }); }
      if((L || R) && !bar.__pk && innerWidth < 760){ bar.__pk = 1; let k = ''; try{ k = 'ftPeek:' + (bar.parentElement && bar.parentElement.id || bar.className); if(sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); }catch(e){}
        if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; const dx = L ? -46 : 46;
        setTimeout(() => { try{ bar.scrollBy({left: dx, behavior: 'smooth'}); setTimeout(() => bar.scrollBy({left: -dx, behavior: 'smooth'}), 520); }catch(e){} }, 700); }
    };
    function center(bar, smooth){ const on = bar.querySelector('.on, [aria-selected="true"]'); if(!on || bar.scrollWidth <= bar.clientWidth + 2) { ends(bar); return; }
      const br = bar.getBoundingClientRect(), r = on.getBoundingClientRect(); const dx = (r.left + r.width / 2) - (br.left + br.width / 2);
      try{ bar.scrollBy({left: dx, behavior: smooth ? 'smooth' : 'auto'}); }catch(e){ bar.scrollLeft += dx; } setTimeout(() => ends(bar), smooth ? 380 : 0); }
    /* نشانهٔ کوچک هر زبانه از روی متنش؛ فقط یک span افزوده می‌شود و متن و رویداد زبانه دست نمی‌خورد */
    const IC = [
      [/اضافه/, 'timer'],
      [/انتقال|جابه/, 'arrows-left-right'],
      [/روزانه/, 'notebook'],
      [/مدیریت|کارگران|اعضا|افراد/, 'users'],
      [/کارکرد|آمار|گزارش ماه/, 'chart-bar'],
      [/موجودی|انبار/, 'package'],
      [/رسید|ورود/, 'download-simple'],
      [/حواله|امانت|خروج/, 'upload-simple'],
      [/گردش|سوابق|تاریخچه/, 'clock-counter-clockwise'],
      [/من$|من\b/, 'user'],
      [/بازرسی|چک/, 'clipboard-check'],
      [/انطباق|NCR|ایراد|خطر|حادثه/, 'warning'],
      [/تازه|جدید/, 'plus-circle'],
      [/درخواست/, 'tray'],
      [/گزارش/, 'notebook'],
      [/خرید|سفارش/, 'shopping-cart-simple'],
      [/ماشین|تعمیر/, 'wrench'],
      [/مرخصی|حضور/, 'calendar-blank']
    ];
    function icons(bar){
      Array.from(bar.children).forEach(t => { if(!(t.tagName === 'BUTTON' || t.tagName === 'A') || t.querySelector('svg, .ft-ic')) return;
        const tx = (t.textContent || '').trim(); const hit = IC.find(x => x[0].test(tx)); if(!hit) return;
        const s = document.createElement('span'); s.className = 'ft-ic'; s.setAttribute('aria-hidden', 'true');
        s.innerHTML = icon(hit[1]);
        t.insertBefore(s, t.firstChild); });
    }
    function mark(bar){
      /* نوار دسته‌های اسناد خودش سربرگ است (پدرش کل صفحه است) */
      const own = bar.id === 'admCats', blk = own ? bar : bar.parentElement; if(!blk) return;
      bar.dataset.ft = '1'; if(!own){ blk.dataset.fth = '1'; if(!bar.classList.contains('sec-tb')) icons(bar); } arrows(bar);
      const gw = document.querySelector(own ? '#adminView > .hub-bar' : '#wsBar > :is(.hub-in, .phh)'), gc = gw && (gw.style.getPropertyValue('--gc') || gw.style.getPropertyValue('--k')); if(gc && blk.style.getPropertyValue('--ftc') !== gc) blk.style.setProperty('--ftc', gc);
      document.querySelectorAll('[data-ftb]').forEach(x => { if(x.__ftOf === blk && x !== nextBody(blk)) delete x.dataset.ftb; });
      const b = nextBody(blk); if(b){ b.dataset.ftb = '1'; b.__ftOf = blk; }
      if(!bar.__ft){ bar.__ft = 1; bar.addEventListener('scroll', () => ends(bar), {passive: true});
        bar.addEventListener('click', e => { const t = e.target.closest('button, a'); if(!t || t.parentElement !== bar) return;
          setTimeout(() => { mark(bar); center(bar, true); const nb = nextBody(blk); if(nb){ nb.classList.remove('ft-in'); void nb.offsetWidth; nb.classList.add('ft-in'); } }, 30); }); }
      center(bar, false);
    }
    /* زبانه‌های بخش درون پنجره‌ها و صفحه‌ها: نوع «بسته» — خط زیر خود نوار، زبانهٔ فعال به سطح زیر می‌چسبد */
    const SEL2 = '.cr-tabs, .hr-tabs, .um-tabs, .pf-tabs, .org-tabs, .rla-tabs, .pc2-tabs, .arc-tabs, .lf-tabs, .tms-tabs, .dq-tabs, .rx-tabs';
    function mark2(bar){
      const n = Array.from(bar.children).filter(c => (c.tagName === 'BUTTON' || c.tagName === 'A') && !c.hidden).length;
      /* یک زبانهٔ تنها چیزی را عوض نمی‌کند: نوارش پنهان می‌شود */
      if(n < 2){ delete bar.dataset.ft2; if(n === 1){ if(bar.dataset.ft1 !== '1') bar.dataset.ft1 = '1'; } else delete bar.dataset.ft1; return; }
      if(bar.dataset.ft1) delete bar.dataset.ft1;
      if(!bar.dataset.ft2){ bar.dataset.ft2 = '1';
        let bg = '', el = bar.parentElement; while(el && el !== document.body){ const c = getComputedStyle(el).backgroundColor; if(c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent'){ bg = c; break; } el = el.parentElement; }
        if(bg) bar.style.setProperty('--ftbg', bg);
        bar.addEventListener('scroll', () => ends(bar), {passive: true});
        bar.addEventListener('click', e => { const t = e.target.closest('button, a'); if(!t || t.parentElement !== bar) return; setTimeout(() => { const b2 = Array.from(document.querySelectorAll(SEL2)).find(x => x.isConnected && x.offsetParent && x.className === bar.className) || bar; center(b2, true); }, 40); }); }
      center(bar, false);
    }
    function scan(){ const ac = document.getElementById('admCats');
      if(ac && ac.dataset.ft && !ac.matches('#adminView.dvh-on > #admCats')){ delete ac.dataset.ft; delete ac.dataset.ftl; delete ac.dataset.ftr; delete ac.dataset.ftend; document.querySelectorAll('[data-ftb]').forEach(x => { if(x.__ftOf === ac) delete x.dataset.ftb; }); }
      qsLive(SEL).forEach(bar => { if(bar.offsetParent) mark(bar); }); qsLive(SEL2).forEach(bar => { if(bar.offsetParent || (bar.dataset.ft1 && bar.parentElement && bar.parentElement.offsetParent)) mark2(bar); }); }
    const kick = window.moThrottle(scan, 16);
    const go = () => { scan(); new MutationObserver(recs => { if(window.moSkip(recs)) return; if(window.moQuiet(recs)) window.moLater(kick); else kick(); }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden']}); window.addEventListener('resize', kick); };
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();
