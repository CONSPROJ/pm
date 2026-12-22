  /* ۸۵۵: زبانه‌های پوشه‌ای — نوار زبانهٔ سربرگ بخش‌ها (data-ft) و کارت زیرش (data-ftb)؛ بدون دست زدن به رویدادهای خود زبانه‌ها */
  /* ۸۸۳: تغییرهای DOM که فقط داخل پنجرهٔ اعلان‌ها، گفت‌وگو، نوار کناری یا شمارنده‌های سربرگ است، اسکن‌های سراسری نوار فرمان را وسط انیمیشن باز شدن اجرا نکنند؛
     همان اسکن کمی بعد (پس از انیمیشن) انجام می‌شود، پس نتیجه همان است. پیش‌تر هر بار باز شدن اعلان‌ها دو فریم ۲۰۰ تا ۴۰۰ میلی‌ثانیه‌ای داشت. */
  /* ۸۸۵: ورق زدن کارت‌های فعالیت: هر قدم یک اسکن سراسری کل صفحه (۳۰۰ تا ۵۰۰ میلی‌ثانیه روی گوشی) راه می‌انداخت که در خود کارت‌ها چیزی را عوض نمی‌کرد؛
     تغییرهای فقط داخل نوار کارت‌ها دیگر اسکنی راه نمی‌اندازند */
  window.moSkip = recs => { for(let i = 0; i < recs.length; i++){ const t = recs[i].target, el = t && (t.nodeType === 1 ? t : t.parentElement); if(!el || !el.closest('#deckTrack, #deckPos, #deckDots')) return false; } return true; };
  window.moQuiet = recs => { for(let i = 0; i < recs.length; i++){ const t = recs[i].target, el = t && (t.nodeType === 1 ? t : t.parentElement); if(!el || !el.closest('#notifModal, #chatModal, #tabBar, header.app-head')) return false; } return true; };
  window.moLater = fn => { clearTimeout(fn.__mlT); fn.__mlT = setTimeout(fn, 480); };
  /* پویش‌های سراسری (نوار ⋯، برچسب‌ها، فیلترها) با هر تغییر صفحه: حداکثر هر ۲۵۰ میلی‌ثانیه یک بار و همیشه یک بار پس از آخرین تغییر.
     پیش‌تر هر فریم اجرا می‌شدند؛ فهرست بلند اسناد که هنگام اسکرول ردیف می‌افزود، هر فریم کل صفحه را دوباره می‌گشت */
  window.moThrottle = (fn, ms) => { let last = 0, t = 0, raf = 0; ms = ms || 250;
    const run = () => { t = 0; raf = 0; last = Date.now(); try{ fn(); }catch(e){} };
    return () => { if(t || raf) return; const w = ms - (Date.now() - last); if(w <= 0) raf = requestAnimationFrame(run); else t = setTimeout(() => { t = 0; raf = requestAnimationFrame(run); }, w); }; };
  (function(){
    const SEL = '.block[id$="Head"] > .kind-caps.wrk-caps, #crewTabsBlk > .kind-caps.wrk-caps, #adminView.dvh-on > #admCats';
    const nextBody = blk => { let n = blk && blk.nextElementSibling; while(n && (n.hidden || getComputedStyle(n).display === 'none')) n = n.nextElementSibling; return n; };
    /* نشانهٔ «ادامه دارد»: محو شدن لبه و پیکان کوچک در هر سمتی که زبانهٔ دیگری مانده؛ لمس پیکان نوار را می‌لغزاند */
    const PK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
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
      [/اضافه/, '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/>'],
      [/انتقال|جابه/, '<path d="M4 8h13l-3-3M20 16H7l3 3"/>'],
      [/روزانه/, '<rect x="4" y="4" width="16" height="17" rx="3"/><path d="M8 2v4M16 2v4M8 11h8M8 15h5"/>'],
      [/مدیریت|کارگران|اعضا|افراد/, '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 4.5a3 3 0 0 1 0 6M18 14.5c2 .6 3 2.6 3 5.5"/>'],
      [/کارکرد|آمار|گزارش ماه/, '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'],
      [/موجودی|انبار/, '<path d="M3 8l9-5 9 5-9 5-9-5zM3 8v8l9 5 9-5V8M12 13v8"/>'],
      [/رسید|ورود/, '<path d="M12 3v12m-4-4 4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'],
      [/حواله|امانت|خروج/, '<path d="M12 21V9m-4 4 4-4 4 4M4 7V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2"/>'],
      [/گردش|سوابق|تاریخچه/, '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/>'],
      [/من$|من\b/, '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>'],
      [/بازرسی|چک/, '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 3h6v3H9zM9 13l2 2 4-4"/>'],
      [/انطباق|NCR|ایراد|خطر|حادثه/, '<path d="M12 3 2 20h20L12 3zM12 10v4M12 17v.5"/>'],
      [/تازه|جدید/, '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'],
      [/درخواست/, '<path d="M4 13h4l2 3h4l2-3h4M5 5h14l1 8v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6l1-8z"/>'],
      [/گزارش/, '<rect x="4" y="4" width="16" height="17" rx="3"/><path d="M8 2v4M16 2v4M8 11h8M8 15h5"/>'],
      [/خرید|سفارش/, '<path d="M3 4h2l2.4 11h11L21 7H6.2M9 20h.01M18 20h.01"/>'],
      [/ماشین|تعمیر/, '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5z"/>'],
      [/مرخصی|حضور/, '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>']
    ];
    function icons(bar){
      Array.from(bar.children).forEach(t => { if(!(t.tagName === 'BUTTON' || t.tagName === 'A') || t.querySelector('svg, .ft-ic')) return;
        const tx = (t.textContent || '').trim(); const hit = IC.find(x => x[0].test(tx)); if(!hit) return;
        const s = document.createElement('span'); s.className = 'ft-ic'; s.setAttribute('aria-hidden', 'true');
        s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + hit[1] + '</svg>';
        t.insertBefore(s, t.firstChild); });
    }
    function mark(bar){
      /* نوار دسته‌های اسناد خودش سربرگ است (پدرش کل صفحه است) */
      const own = bar.id === 'admCats', blk = own ? bar : bar.parentElement; if(!blk) return;
      bar.dataset.ft = '1'; if(!own){ blk.dataset.fth = '1'; icons(bar); } arrows(bar);
      const gw = document.querySelector(own ? '#adminView > .rvh' : '#wsBar .wmh'), gc = gw && gw.style.getPropertyValue('--gc'); if(gc && blk.style.getPropertyValue('--ftc') !== gc) blk.style.setProperty('--ftc', gc);
      document.querySelectorAll('[data-ftb]').forEach(x => { if(x.__ftOf === blk && x !== nextBody(blk)) delete x.dataset.ftb; });
      const b = nextBody(blk); if(b){ b.dataset.ftb = '1'; b.__ftOf = blk; }
      if(!bar.__ft){ bar.__ft = 1; bar.addEventListener('scroll', () => ends(bar), {passive: true});
        bar.addEventListener('click', e => { const t = e.target.closest('button, a'); if(!t || t.parentElement !== bar) return;
          setTimeout(() => { mark(bar); center(bar, true); const nb = nextBody(blk); if(nb){ nb.classList.remove('ft-in'); void nb.offsetWidth; nb.classList.add('ft-in'); } }, 30); }); }
      center(bar, false);
    }
    /* زبانه‌های بخش درون پنجره‌ها و صفحه‌ها: نوع «بسته» — خط زیر خود نوار، زبانهٔ فعال به سطح زیر می‌چسبد */
    const SEL2 = '#panelTasks > #tkTiles, .cr-tabs, .hr-tabs, .um-tabs, .pf-tabs, .org-tabs, .rla-tabs, .pc2-tabs, .arc-tabs, .lf-tabs, .tms-tabs, .dq-tabs, .rx-tabs, .nr-tabs';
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
    let raf = 0; const kick = () => { if(!raf) raf = requestAnimationFrame(() => { raf = 0; try{ scan(); }catch(e){} }); };
    const go = () => { scan(); new MutationObserver(recs => { if(window.moSkip(recs)) return; if(window.moQuiet(recs)) window.moLater(kick); else kick(); }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden']}); window.addEventListener('resize', kick); };
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();
