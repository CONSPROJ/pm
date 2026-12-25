  /* ====== لمس ردیف‌ها و کارت‌ها ======
     آیفون پس از لمس، اول «رفتن نشانگر روی عنصر» را می‌سازد و اگر در همان لحظه چیزی در صفحه عوض شود کلیک را نمی‌فرستد:
     کارت حالت hover می‌گیرد و باز نمی‌شود. دکمهٔ واقعی (<button>) کمتر گیر می‌کند، ولی ردیف‌ها role="button" اند.
     اینجا اگر لمس کوتاه و بی‌حرکت تمام شد و کلیکش نرسید، همان کلیک ساخته می‌شود؛ کلیکِ دیررسیده دوباره اجرا نمی‌شود.
     اگر ردیف میان لمس از نو کشیده شده باشد، ردیف تازهٔ همان گزارش یا سند زده می‌شود. */
  (function(){
    const HIT = 'button, a, input, select, textarea, label, summary, [role="button"], [data-lndview], [data-lndadm]', OURS = '[role="button"], [data-lndview], [data-lndadm]';
    const WAIT = 320, now = () => performance.now(); let T = null, timer = 0, ghost = null, scrolled = 0;
    const stop = () => { T = null; clearTimeout(timer); timer = 0; };
    const live = o => o.el.isConnected ? o.el : ['lndview', 'lndadm'].map(k => o.el.dataset[k] && document.querySelector('.lnd [data-' + k + '="' + CSS.escape(o.el.dataset[k]) + '"]')).find(Boolean);
    window.addEventListener('scroll', () => { scrolled = now(); stop(); }, {capture: true, passive: true});
    window.addEventListener('pointerdown', e => { stop(); if(e.pointerType !== 'touch' || !e.isPrimary || now() - scrolled < 150) return;
      const el = e.target.closest && e.target.closest(HIT); if(el && el.matches(OURS)) T = {el, x: e.clientX, y: e.clientY, t: now()}; }, {capture: true, passive: true});
    window.addEventListener('pointercancel', stop, {capture: true, passive: true});
    window.addEventListener('pointerup', e => { const o = T; T = null; if(!o || now() - o.t > 500 || Math.hypot(e.clientX - o.x, e.clientY - o.y) > 10) return;
      timer = setTimeout(() => { timer = 0; const el = live(o); if(!el) return; ghost = {el, till: now() + 700}; el.click(); }, WAIT); }, {capture: true, passive: true});
    /* لمسی که خود صفحه کارش را تمام کرده (کشیدن، نقشه) کلیک نمی‌خواهد */
    window.addEventListener('touchend', e => { if(e.defaultPrevented) stop(); }, {passive: true});
    window.addEventListener('click', e => { if(!e.isTrusted) return; clearTimeout(timer); timer = 0;
      const g = ghost; ghost = null; if(g && now() < g.till && (g.el === e.target || g.el.contains(e.target))){ e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  })();

