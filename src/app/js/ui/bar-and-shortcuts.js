  /* گوشی: بالای صفحه به پایین بکشید تا جست‌وجو باز شود */
  (function(){
    if(!window.matchMedia) return; const mq = window.matchMedia('(max-width:1179px)');
    const sp = () => document.getElementById('spBtn');
    const ind = document.createElement('div'); ind.className = 'pull-s'; ind.setAttribute('aria-hidden', 'true');
    ind.innerHTML = icon('magnifying-glass') + '<b>رها کنید برای جست‌وجو</b>';
    document.body.appendChild(ind);
    const TH = 92; let y0 = null, x0 = 0, k = 0, rd = false, on = false;
    const paint = () => { const v = Math.min(1, k); ind.style.opacity = v ? Math.min(1, v * 1.4) : 0; ind.style.transform = 'translateY(' + (-40 + v * 52) + 'px) scale(' + (.5 + v * .5) + ') rotate(' + (v * 90 - 90) + 'deg)'; };
    const reset = () => { y0 = null; on = false; k = 0; rd = false; ind.classList.remove('rd'); ind.style.transition = 'transform .35s cubic-bezier(.5,1.4,.4,1),opacity .25s'; paint(); };
    document.addEventListener('touchstart', e => {
      if(!mq.matches || e.touches.length !== 1 || window.scrollY > 0 || document.documentElement.classList.contains('drw-on')) return;
      const t = e.target; if(!t.closest || !t.closest('.page') || t.closest('#tabBar, .app-head, input, textarea, select, [contenteditable], .fx-m, [role="dialog"]')) return;
      y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; ind.style.transition = 'none';
      /* اگر صفحه زیر انگشت دوباره ساخته شود، پایان لمس به document نمی‌رسد؛ روی خود هدف هم گوش می‌دهیم */
      t.addEventListener('touchend', end, {passive: true, once: true}); t.addEventListener('touchcancel', reset, {passive: true, once: true});
    }, {passive: true});
    document.addEventListener('touchmove', e => {
      if(y0 == null) return; const dy = e.touches[0].clientY - y0, dx = e.touches[0].clientX - x0;
      if(!on){ if(Math.abs(dx) > Math.abs(dy) || dy < 6 || window.scrollY > 0){ if(dy < 0 || Math.abs(dx) > 10) y0 = null; return; } on = true; }
      k = Math.max(0, (dy - 6) / TH) * .9; paint();
      const r = k >= .9; if(r !== rd){ rd = r; ind.classList.toggle('rd', r); if(r && navigator.vibrate) try{ navigator.vibrate(8); }catch(er){} }
    }, {passive: true});
    function end(){ if(y0 == null) return; const go = on && rd; reset(); if(go){ const b = sp(); if(b) b.click(); } }
    document.addEventListener('touchend', end, {passive: true});
    document.addEventListener('touchcancel', reset, {passive: true});
  })();
  /* نوار پایین گوشی («جزیره»): هنگام اسکرول جمع می‌شود و پس از ایستادن اسکرول دوباره باز می‌شود */
  (function(){
    const bar = document.getElementById('tabBar'); if(!bar || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width:1179px)'); let ly = window.scrollY || 0, tm = 0;
    const open = () => bar.classList.remove('isl-mini');
    /* فقط اسکرولِ خود کاربر (لمس یا چرخ موس) نوار را جمع می‌کند؛ پرش صفحه هنگام عوض کردن زبانه یا بخش نه */
    let ut = 0; const mark = e => { if(e && e.target && e.target.closest && e.target.closest('#tabBar, .modal-bg, [role=dialog]')) return; ut = Date.now(); };
    ['touchstart', 'touchmove', 'wheel'].forEach(ev => window.addEventListener(ev, mark, {passive: true}));
    window.addEventListener('keydown', e => { if(/^(Arrow|Page|Home|End| )/.test(e.key)) mark(); });
    window.addEventListener('scroll', () => {
      if(!mq.matches) return; const y = window.scrollY || 0;
      if(y <= 24) open(); else if(Math.abs(y - ly) > 3 && Date.now() - ut < 900) bar.classList.add('isl-mini');
      ly = y; clearTimeout(tm); tm = setTimeout(open, 750);
    }, {passive: true});
    bar.addEventListener('click', () => { ut = 0; open(); });
  })();
  /* میان‌برهای صفحه‌کلید دسکتاپ: Ctrl+Enter ثبت فرمی که در آن هستید؛ Alt+1.4 خانه، میز کار، اسناد، گزارش‌ها */
  (function(){
    const vis = el => !!el && el.offsetParent !== null && !el.disabled;
    function formBtn(){
      const a = document.activeElement || document.body;
      const md = a.closest && a.closest('.modal-bg:not([hidden]) .modal');
      const scopes = [a.closest && a.closest('.modal.rf'), a.closest && a.closest('.af'), a.closest && a.closest('.prf'), a.closest && a.closest('#reportForm'), md].filter(Boolean);
      for(const sc of scopes){
        if(sc.id === 'reportForm'){ const b = document.getElementById('submitBtn'); if(vis(b)) return b; continue; }
        const b = sc.querySelector('.af-foot .go, [data-tesave], .prf-foot .send, .rf-foot .send, .rf-go');
        if(vis(b)) return b;
      }
      return null;
    }
    document.addEventListener('keydown', e => {
      if((e.ctrlKey || e.metaKey) && e.key === 'Enter'){ const b = formBtn(); if(b){ e.preventDefault(); b.click(); } return; }
      if(e.altKey && !e.ctrlKey && !e.metaKey && /^Digit[1-4]$/.test(e.code || '')){
        const k = ['home', 'tasks', 'docs', 'view'][+e.code.slice(5) - 1]; if(frSec(k)){ e.preventDefault(); frGo(k); }
      }
    });
    /* راهنمای میان‌بر روی دکمه‌های ثبت */
    /* سرعت: راهنما فقط وقتی نشانگر روی دکمه می‌رود */
    document.addEventListener('pointerover', e => { const b = e.target.closest && e.target.closest('#submitBtn, .af-foot .go, [data-tesave], .prf-foot .send'); if(b && !b.title) b.title = 'Ctrl+Enter'; }, {passive: true});
    [['tabHome', 1], ['tabTasks', 2], ['tabAdmin', 3], ['tabView', 4]].forEach(([id, n]) => { const t = document.getElementById(id); if(t && !t.title) t.title = 'Alt+' + n; });
  })();

  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-attv]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const v = b.dataset.attv; try{ localStorage.setItem('siteLogM.attv', v); }catch(er){} document.querySelectorAll('.att-wrap').forEach(w => { if(w.querySelector('[data-attv="' + v + '"]')) w.dataset.v = v; }); }, true);


  /* منوی اکسل مدیریت کارگران: با انتخاب یا کلیک بیرون بسته می‌شود */
  document.addEventListener('click', e => { document.querySelectorAll('#wrkBody .wm3-xl[open]').forEach(d => { if(!d.contains(e.target) || e.target.closest('.wm3-xm button')) setTimeout(() => d.removeAttribute('open'), 0); }); });
  document.addEventListener('input', e => { const t = e.target; if(!t || !t.matches || !t.matches('#wrkBody .wm-pay')) return; const f = t.closest('.wm3-f'), h = f && f.querySelector('[data-wmtm]'); if(!h) return;
    const v = Number(toEn(t.value).replace(/[^\d]/g, '')) || 0; h.textContent = v ? '≈ ' + arToman(v) + ' تومان' : ''; });
  document.addEventListener('input', e => { const t = e.target; if(!t || !t.classList || !t.classList.contains('wm-iban')) return; const lb = t.closest('label'), em = lb && lb.querySelector('.wm-bank');
    if(em){ const b = wfBank(t.value); em.textContent = b ? 'بانک ' + b : ''; } });

  /* فرم‌های ثبت روی دسکتاپ: فیلدها در .fx-main و شرح/پیوست/دکمه‌ها در .fx-side (بی تغییر منطق؛ فقط جابه‌جایی گره‌ها) */
  (function(){
    const mq = window.matchMedia ? window.matchMedia('(min-width:1180px)') : {matches: false};
    const isSide = el => el.matches('.prf-foot, .wh-foot, .prf-ph, .qc-ph, .hsf-ph') || (el.matches('label.te-f') && !!el.querySelector(':scope > textarea')) || (el.matches('.te-f') && !!el.querySelector(':scope > .up-field'));
    function wrap(f){
      if(f.__fx || f.classList.contains('hsf')) return;
      const kids = Array.from(f.children); if(!kids.some(isSide)) return;
      /* ستون کناری فقط وقتی پیوست دارد؛ فرم کوچک بی پیوست یک ستون می‌ماند. دکمه‌ها همیشه نوار پایینِ تمام‌عرض */
      const hasUp = !!f.querySelector('.up-field');
      f.__fx = 1; f.classList.add('fx2'); if(!hasUp) f.classList.add('fx-one');
      const m = document.createElement('div'); m.className = 'fx-main'; const sd = document.createElement('div'); sd.className = 'fx-side';
      let foot = null;
      kids.forEach(k => { if(k.matches('.wh-fh, .prf-edh')) return; if(k.matches('.prf-foot, .wh-foot')){ foot = k; return; } (hasUp && isSide(k) ? sd : m).appendChild(k); });
      f.appendChild(m); if(hasUp) f.appendChild(sd); if(foot){ foot.classList.add('fx-foot'); f.appendChild(foot); }
    }
    const scan = () => { if(!mq.matches) return; document.querySelectorAll('.prf:not(.hsf), .wh-form').forEach(wrap); };
    /* فرم تازه، یا بخشی تازه داخل فرمی که هنوز چیده نشده */
    const FSEL = '.prf:not(.hsf), .wh-form';
    onAddedRaw(L => { if(!mq.matches) return; L.forEach(n => { const f = n.closest(FSEL); if(f) wrap(f); if(n.firstElementChild) n.querySelectorAll(FSEL).forEach(wrap); }); });
    try{ mq.addEventListener && mq.addEventListener('change', scan); }catch(e){}
    scan();
  })();

  /* فیلدِ پرشده نشان «has-val» می‌گیرد (نوار رنگی کنارش)؛ هنگام تایپ، تغییر و ساخته‌شدن فرم */
  (function(){
    const SEL = ':is(.field, .te-f, .prf, .w-f, .qy-add, .qy-loc, .te-catnew, .sp-zadd, .sf-g, .sf-dl) :is(input, textarea)';
    const mark = el => { if(!el || !el.matches || !el.matches(SEL)) return; const t = el.type; if(t === 'checkbox' || t === 'radio' || t === 'file' || t === 'hidden') return;
      el.classList.toggle('has-val', String(el.value || '').trim() !== ''); };
    ['input', 'change', 'focusout'].forEach(ev => document.addEventListener(ev, e => mark(e.target), true));
    onAdded(SEL, mark);
    document.querySelectorAll(SEL).forEach(mark);
  })();
