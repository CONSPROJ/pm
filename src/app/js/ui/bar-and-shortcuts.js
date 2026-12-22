  /* دسکتاپ: نوار بالا با اسکرول به پایین جمع می‌شود و با اسکرول به بالا یا نشانگر روی آن باز می‌شود */
  (function(){
    if(!window.matchMedia) return; const mq = window.matchMedia('(min-width:1180px)'), hd = document.querySelector('.app-head'); if(!hd) return;
    /* ۸۶۵: فقط یک کلاس روی خود سربرگ و فقط وقتی جهت اسکرول عوض شود — نه نوشتن متغیر در هر رویداد اسکرول و نه کلاس روی html
       (که کل صفحه را دوباره حساب می‌کرد و روی دستگاه‌های ضعیف کند بود) */
    const START = 140; let ly = window.scrollY || 0, run = 0, mini = false, hov = false, raf = 0;
    /* ۸۸۳: جمع شدن فقط با transform و opacity (روی کامپوزیتور): چیدمان کپسول هیچ‌وقت عوض نمی‌شود؛ جای ذره‌بین، زنگ و چهره در حالت جمع
       یک بار و فقط وقتی اندازه‌ها عوض شود (ResizeObserver، بعد از چیدمان و بی‌هزینه) حساب می‌شود. پیش‌تر پهنای دکمه‌ها انیمیشن داشت
       و در صفحه‌های شلوغ که رشتهٔ اصلی گرفتار است، باز و بسته شدن تکه‌تکه می‌شد. */
    const acts = hd.querySelector(':scope > .hd-acts'), who = hd.querySelector(':scope > #whoChip');
    const sp = document.getElementById('spBtn'), bl = document.getElementById('bellBtn');
    let M = null;
    const xOf = el => { let x = 0, e = el; while(e && e !== hd){ x += e.offsetLeft; e = e.offsetParent; } return x; };
    const measure = () => { M = null; if(!mq.matches || !acts || !sp || !bl || !who || !acts.offsetWidth || !bl.offsetWidth || !who.offsetWidth) return;
      const hdL = xOf(acts), hdW = acts.offsetWidth, hdR = hdL + hdW, spR = xOf(sp) + sp.offsetWidth, blR = xOf(bl) + bl.offsetWidth, blW = bl.offsetWidth;
      const whW = who.offsetWidth, whL = xOf(who), padR = hdR - spR, gap = 2, padL = 2, spW = 40;
      const W2 = padR + spW + gap + blW + padL + whW, C = (whL + hdR) / 2, R2 = C + W2 / 2;
      const tiR = R2 - hdR, hdL2 = R2 - padR - spW - gap - blW - padL;
      M = {tiR, tiB: (R2 - padR - spW - gap) - blR, tiW: hdL2 - hdL, tiS: Math.max(.01, (R2 - 27 - hdL2) / Math.max(1, hdW - 27)), tiSp: spW / Math.max(spW, sp.offsetWidth)}; };
    const apply = () => { const st = hd.style;
      if(mini && M){ st.setProperty('--tiR', M.tiR.toFixed(1) + 'px'); st.setProperty('--tiB', M.tiB.toFixed(1) + 'px'); st.setProperty('--tiW', M.tiW.toFixed(1) + 'px'); st.setProperty('--tiS', M.tiS.toFixed(4)); st.setProperty('--tiSp', M.tiSp.toFixed(4)); }
      else ['--tiR', '--tiB', '--tiW', '--tiS', '--tiSp'].forEach(k => st.removeProperty(k)); };
    try{ const ro = new ResizeObserver(() => { measure(); if(mini) apply(); }); [acts, who, sp, bl].forEach(el => el && ro.observe(el)); }catch(e){}
    const set = m => { if(m === mini) return; mini = m;
      if(m && !M) measure();
      const bs = [...hd.querySelectorAll(':scope > .hd-acts > :is(.bell:not(#spBtn):not(#bellBtn),.theme-btn)')], n = bs.length;
      bs.forEach((el, i) => el.style.setProperty('--bd', ((m ? i : n - 1 - i) * 12) + 'ms'));
      if(m && !M){ mini = false; return; }
      apply(); hd.classList.toggle('tisl-mini', m); };
    window.addEventListener('scroll', () => { if(raf) return; raf = requestAnimationFrame(() => { raf = 0;
      const y = window.scrollY || 0, dy = y - ly; ly = y;
      if(!mq.matches || y < START){ run = 0; set(false); return; } if(hov || !dy) return;
      run = (dy > 0) === (run > 0) ? run + dy : dy;
      if(run > 40) set(true); else if(run < -24) set(false); }); }, {passive: true});
    hd.querySelectorAll(':scope > .hd-acts, :scope > #whoChip').forEach(el => { el.addEventListener('mouseenter', () => { hov = true; set(false); }); el.addEventListener('mouseleave', () => { hov = false; }); });
    hd.addEventListener('focusin', () => set(false));
  })();
  /* دسکتاپ: کپسول وسط نوار بالا روی عنوان صفحه (مسیر بخش) نرود؛ فقط وقتی واقعاً هم‌پوشانی دارد به اندازهٔ لازم کنار می‌رود */
  (function(){
    if(!window.matchMedia) return; const mq = window.matchMedia('(min-width:1180px)'), hd = document.querySelector('.app-head'), T = document.getElementById('pageTitle'); if(!hd || !T) return;
    let cur = 0, raf = 0;
    const fit = () => { raf = 0; let sh = 0;
      if(mq.matches && T.getClientRects().length && !T.classList.contains('past-head') && getComputedStyle(T).visibility !== 'hidden'){
        /* جای بی‌جابه‌جایی از offsetLeft (translate و انیمیشنش در آن اثر ندارد) */
        const tr = T.getBoundingClientRect(), x0 = hd.getBoundingClientRect().left; let l = 1e9, r = -1e9;
        hd.querySelectorAll(':scope > .hd-acts, :scope > #whoChip').forEach(el => { if(!el.getClientRects().length || el.offsetParent !== hd) return; const a = x0 + el.offsetLeft; l = Math.min(l, a); r = Math.max(r, a + el.offsetWidth); });
        if(r > l && tr.width){ const rtl = getComputedStyle(hd).direction === 'rtl';
          sh = rtl ? Math.max(Math.min(0, (tr.left - 16) - r), x0 + 8 - l) : Math.min(Math.max(0, (tr.right + 16) - l), hd.getBoundingClientRect().right - 8 - r); } }
      sh = Math.round(sh); if(sh !== cur){ cur = sh; hd.style.setProperty('--hdsh', sh + 'px'); } };
    const q = () => { if(!raf) raf = requestAnimationFrame(fit); };
    try{ new ResizeObserver(q).observe(T); }catch(e){} try{ new MutationObserver(q).observe(T, {attributes: true, attributeFilter: ['class'], childList: true, subtree: true, characterData: true}); }catch(e){}
    addEventListener('resize', q); document.addEventListener('click', () => setTimeout(q, 320)); setTimeout(q, 600);
  })();
  /* گوشی: بالای صفحه به پایین بکشید تا جست‌وجو باز شود */
  (function(){
    if(!window.matchMedia) return; const mq = window.matchMedia('(max-width:1179px)');
    const sp = () => document.getElementById('spBtn');
    const ind = document.createElement('div'); ind.className = 'pull-s'; ind.setAttribute('aria-hidden', 'true');
    ind.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><b>رها کنید برای جست‌وجو</b>';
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
  (function(){
    const bar = document.getElementById('tabBar'); if(!bar) return;
    const DEF = ['w:tasks', 'w:crew', 'w:wrk', 'a:statement', 'a:contract', 'w:prc', 'w:wh', 'v:time', 'w:qc', 'w:hse'];
    const AC = {statement:'#2f6f8f', contract:'#b0631c', minute:'#b8456b', letter:'#2a8a6a', design:'#6d5bb5', archive:'#6b7a8c'};
    let box = null, rec = null, sig = '';
    const keyOf = b => b.dataset.sbws ? 'w:' + b.dataset.sbws : b.dataset.sbadm ? 'a:' + b.dataset.sbadm : b.dataset.sbview ? 'v:' + b.dataset.sbview : '';
    function paint(){
      const items = new Map();
      bar.querySelectorAll('.sb-sub .sb-it[data-sbws], .sb-sub .sb-it[data-sbadm], .sb-sub .sb-it[data-sbview]').forEach(b => { const k = keyOf(b); if(k && !items.has(k)) items.set(k, b); });
      const use = sbJ(SB_USE, {});
      const score = k => (use[k] || 0) * 10 + Math.max(0, DEF.length - (DEF.indexOf(k) === -1 ? DEF.length : DEF.indexOf(k)));
      const top = Array.from(items.keys()).sort((a, b) => score(b) - score(a)).slice(0, 6);
      const R2 = sbJ(SB_REC, []);
      const s2 = top.map(k => k + (items.get(k).querySelector('em') || {}).textContent).join('|') + '#' + JSON.stringify(R2);
      if(s2 === sig && box && box.isConnected) return; sig = s2;
      if(!box){ box = document.createElement('div'); box.className = 'sbq'; }

      const opn = k => { try{ return localStorage.getItem('siteLogM.sbqo.' + k) === '1'; }catch(e){ return false; } };
      box.classList.toggle('open', opn('q'));
      const AR = '<svg class="sbq-ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
      box.innerHTML = top.length ? '<button type="button" class="sbq-h" data-sbqt="q">پرکاربرد' + AR + '</button><div class="sbq-g">' + top.map(k => { const b = items.get(k), sv = b.querySelector('svg'), em = b.querySelector('em');
          const lb = (b.querySelector('span') || b).textContent.replace(em ? em.textContent : '', '').trim();
          const m = k[0] === 'w' ? (WS_MODS.find(x => x.k === k.slice(2)) || {}) : {}; const c = m.c || AC[k.slice(2)] || 'var(--vz1, #3d7fb0)';
          const at = k[0] === 'w' ? 'data-sbws' : k[0] === 'a' ? 'data-sbadm' : 'data-sbview';
          return '<button type="button" class="sbq-t" ' + at + '="' + esc(k.slice(2)) + '" style="--c:' + c + '" title="' + esc(lb) + '"><i>' + (sv ? sv.outerHTML : '') + '</i><span>' + esc(lb) + '</span>'
            + (em && em.textContent.trim() ? '<em class="' + (em.classList.contains('hot') ? 'hot' : '') + '">' + esc(em.textContent.trim()) + '</em>' : '') + '</button>'; }).join('') + '</div>' : '';
      if(!rec){ rec = document.createElement('div'); rec.className = 'sbr'; }
      rec.classList.toggle('open', opn('r'));
      /* هر دو در پایین ستون، جدا از فهرست بخش‌ها: پرکاربرد، بعد اخیر */
      const ft = bar.querySelector('.sb-foot');
      if(ft){ if(rec.nextElementSibling !== ft) bar.insertBefore(rec, ft); if(box.nextElementSibling !== rec) bar.insertBefore(box, rec); }
      else{ if(!box.isConnected) bar.appendChild(box); if(!rec.isConnected) bar.appendChild(rec); }
      rec.innerHTML = R2.length ? '<button type="button" class="sbq-h" data-sbqt="r">اخیر<em>' + toFa(R2.length) + '</em>' + AR + '</button><div class="sbr-l">' + R2.map((x, i) => x.t === 'c'
          ? '<button type="button" class="sbr-i" data-sbrec="' + i + '"><span class="sbr-av">' + ctrAvaIn(x.n) + '</span><span class="sbr-tx"><b>' + esc(x.n) + '</b><small>پرونده</small></span></button>'
          : '<button type="button" class="sbr-i" data-sbrec="' + i + '"><span class="sbr-av doc" style="--c:' + (AC[x.k] || '#6b7a8c') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/></svg></span><span class="sbr-tx"><b>' + esc(x.l || '') + '</b><small>' + esc(KIND_LABEL[x.k] || 'سند') + '</small></span></button>').join('') + '</div>' : '';
    }
    window.sbQuickPaint = () => { clearTimeout(bar.__qt); bar.__qt = setTimeout(paint, 80); };
    new MutationObserver(ms => { if(ms.some(m => !(box && box.contains(m.target)) && !(rec && rec.contains(m.target)))) window.sbQuickPaint(); }).observe(bar, {childList: true, subtree: true, characterData: true});
    setTimeout(paint, 1200);
    /* شمارش استفاده: هر بار که از ستون یا کاشی بخشی باز شود */
    bar.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sbadm], [data-sbview]'); if(b) sbUse(keyOf(b)); }, true);
    bar.addEventListener('click', e => { const h = e.target.closest && e.target.closest('[data-sbqt]'); if(!h) return; e.preventDefault(); e.stopPropagation();
      const w = h.parentElement, on = !w.classList.contains('open'); w.classList.toggle('open', on); try{ localStorage.setItem('siteLogM.sbqo.' + h.dataset.sbqt, on ? '1' : '0'); }catch(er){} }, true);
    bar.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sbrec]'); if(!b) return; e.preventDefault(); e.stopPropagation();
      const x = sbJ(SB_REC, [])[+b.dataset.sbrec]; if(!x) return;
      try{ if(x.t === 'c') openContractorProfile(x.n); else if(!(window.deckOpenAt && window.deckOpenAt(x.k, x.id))) gotoAdminItem(x.k, x.id); }catch(er){} }, true);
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
        const id = ['tabHome', 'tabTasks', 'tabAdmin', 'tabView'][+e.code.slice(5) - 1]; const t = document.getElementById(id);
        if(t && !t.hidden && t.offsetParent !== null){ e.preventDefault(); t.click(); }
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
