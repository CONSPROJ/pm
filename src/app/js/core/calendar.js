  /* ====== تقویم شمسی فیلدها ======
     هر فیلد تاریخ همین تقویم را دارد. زیر ماه، انتخاب‌های سریع با روز کاری (جمعه و تعطیل رسمی شمرده نمی‌شود) و یک سطر که می‌گوید روز انتخاب‌شده چیست.
     دو فیلد «از / تا» (JC_PAIR) یک بازه‌اند: روز شروع را که بزنید همان تقویم روز پایان را می‌پرسد و بازه رنگ می‌گیرد. ظاهر: css/703-task-calendar.css */
  (function(){
    const cal = document.createElement('div');
    cal.className = 'jcal';
    cal.hidden = true;
    document.body.appendChild(cal);
    let target = null, curY = 0, curM = 0, openAt = 0, rg = null, fwd = false;

    const DAYS = ['ش','ی','د','س','چ','پ','ج'];

    function jToday(){
      const t = todayShamsi().split('/').map(x => +toEn(x));
      return {y:t[0], m:t[1], d:t[2]};
    }
    function parseVal(v){
      const p = toEn(String(v || '')).replace(/[^0-9]+/g,'/').split('/').filter(Boolean);
      if(p.length >= 3) return {y:+p[0], m:+p[1], d:+p[2]};
      return null;
    }
    const dayOf = v => { const p = parseVal(v); return p && p.y > 1200 && p.y < 1600 ? calDay(p.y + '/' + p.m + '/' + p.d) : null; };
    const NOW = () => calDay(todayShamsi()), M1 = n => n - calParts(n)[2] + 1;
    const Y0 = (n, k) => { const p = calParts(n), m = p[1] - 1 - k, y = p[0] + Math.floor(m / 12), mm = (m % 12 + 12) % 12 + 1; return calDay(y + '/' + mm + '/' + Math.min(p[2], jMonthDays(y, mm))); };
    /* جفت‌های «از / تا»؛ سومی: بازه رو به جلو است (مرخصی) یا رو به عقب (گزارش و فهرست) */
    const JC_PAIR = [['[data-ccf]', '[data-cct]'], ['#rngFrom', '#rngTo'], ['[data-aqd="from"]', '[data-aqd="to"]'], ['[data-fld="0"]', '[data-fld="1"]'], ['[data-hrsfrom]', '[data-hrsto]'], ['#lvFrom', '#lvTo', 1]];
    function pairOf(inp){ for(const P of JC_PAIR){ const i = inp.matches(P[0]) ? 0 : inp.matches(P[1]) ? 1 : -1; if(i < 0) continue; const o = document.querySelector(P[1 - i]); return o && o.offsetParent ? {P, end: i === 1} : null; } return null; }
    /* فیلد ممکن است وسط کار از نو کشیده شود (کارکرد کارگر با هر تغییر)؛ همیشه نسخهٔ روی صفحه */
    const live = () => { if(target && !target.isConnected && rg) target = document.querySelector(rg.P[rg.end ? 1 : 0]); return target; };
    const RV = () => rg ? rg.P.slice(0, 2).map(q => dayOf((document.querySelector(q) || {}).value)) : [null, null];
    const DUE = /مهلت|موعد|پایان|اتمام|سررسید|انقضا|اعتبار|بعدی|تا تاریخ|تحویل|due/i;
    const labelOf = i => { const l = i.closest('label') || i.closest('.field, .frm-f, .frm-c') || i.parentElement; return (l ? l.textContent : '').slice(0, 60) + ' ' + (i.placeholder || '') + ' ' + (i.getAttribute('aria-label') || ''); };
    /* انتخاب‌های سریع: [نام، روز] یا در بازه [نام، از، تا] */
    function quick(){
      const t = NOW(), wd = calWd(t);
      if(rg) return rg.P[2] ? [['فقط امروز', t, t], ['فردا', t + 1, t + 1], ['۲ روز', t, t + 1], ['یک هفته', t, t + 6]]
        : [['۷ روز', t - 6, t], ['۲ هفته', t - 13, t], ['این ماه', M1(t), t], ['ماه پیش', M1(M1(t) - 1), M1(t) - 1], ['سه ماه', Y0(t, 3) + 1, t]];
      if(!fwd) return [['امروز', t], ['دیروز', t - 1], ['پریروز', t - 2], ['اول هفته', t - wd], ['اول ماه', M1(t)]];
      const p = calParts(t); let w = t - wd + 5; if(w <= t) w += 7;
      return [['امروز', t], ['فردا', t + 1], ['۳ روز کاری', calWorkAdd(t, 3)], [wd >= 5 ? 'آخر هفتهٔ بعد' : 'آخر هفته', w], ['آخر ماه', M1(t) + jMonthDays(p[0], p[1]) - 1]];
    }
    const dm = n => { const p = calParts(n); return toFa(p[2]) + ' ' + FA_MONTHS[p[1] - 1]; };
    /* سطر پایین: روز انتخاب‌شده چندشنبه است و چند روز کاری تا آن مانده */
    function say(){
      const t = NOW(), v = dayOf(live() ? target.value : '');
      if(rg){ const [a, b] = RV(); if(a != null && b != null && b >= a) return '<b>' + (a === b ? dm(a) : dm(a) + ' تا ' + dm(b)) + '</b><small>' + toFa(b - a + 1) + ' روز، ' + toFa(calWork(a, b)) + ' روز کاری</small>';
        return '<b>' + (rg.end ? 'روز پایان را بزنید' : 'روز شروع را بزنید') + '</b>'; }
      if(v == null) return '<b>' + AX_WD[calWd(t)] + ' ' + dm(t) + '</b><small>امروز</small>';
      const h = holidayAt(calFa(v)), n = v > t ? calWork(t + 1, v) : 0;
      return '<b>' + AX_WD[calWd(v)] + ' ' + dm(v) + '</b><small class="' + (h ? 'h' : '') + '">' + (h ? esc(h) : v === t ? 'امروز' : v < t ? toFa(t - v) + ' روز پیش' : n ? toFa(n) + ' روز کاری دیگر' : toFa(v - t) + ' روز دیگر') + '</small>';
    }

    let view = 'd', yPage = 0;     // d روزها · m ماه‌ها · y سال‌ها

    function draw(){
      if(!curY || !curM || curM < 1 || curM > 12){
        const t0 = jToday(); curY = t0.y; curM = t0.m;
      }
      live(); const t = jToday(), sv = dayOf(target ? target.value : ''), [ra, rb] = RV();
      let body = '', title = '';
      if(view === 'm'){
        title = '<button type="button" class="jc-pill" data-jv="y">' + toFa(curY) + '</button>';
        body = '<div class="jc-mgrid">' + FA_MONTHS.map((n, k) => '<button type="button" class="' + (k + 1 === curM ? 'sel' : '') + (t.y === curY && t.m === k + 1 ? ' today' : '') + '" data-jm="' + (k + 1) + '">' + n + '</button>').join('') + '</div>';
      }else if(view === 'y'){
        const y0 = yPage || (curY - 5);
        title = '<b class="jc-rng">' + toFa(y0) + ' تا ' + toFa(y0 + 11) + '</b>';
        let ys = ''; for(let y = y0; y < y0 + 12; y++) ys += '<button type="button" class="' + (y === curY ? 'sel' : '') + (y === t.y ? ' today' : '') + '" data-jy="' + y + '">' + toFa(y) + '</button>';
        body = '<div class="jc-mgrid">' + ys + '</div>';
      }else{
        title = '<button type="button" class="jc-pill" data-jv="m">' + FA_MONTHS[curM - 1] + '</button><button type="button" class="jc-pill" data-jv="y">' + toFa(curY) + '</button>';
        const total = jMonthDays(curY, curM), n1 = calDay(curY + '/' + curM + '/1'), lead = calWd(n1), T0 = NOW();
        let cells = '<i></i>'.repeat(lead);
        for(let d = 1; d <= total; d++){
          const n = n1 + d - 1, fa = calFa(n), hn = holidayAt(fa), in1 = ra != null && rb != null && ra < rb && n >= ra && n <= rb, sel = rg ? n === ra || n === rb : n === sv;
          cells += '<button type="button" class="jc-cell' + (n === T0 ? ' today' : '') + (isOffFa(fa) || hn ? ' off' : '') + (hn ? ' hol' : '') + (in1 ? ' in' + (n === ra ? ' a' : '') + (n === rb ? ' b' : '') : '') + (sel ? ' sel' : '') + '" data-d="' + d + '"' + (hn ? ' title="' + esc(hn) + '"' : '') + '><b>' + toFa(d) + '</b></button>';
        }
        body = '<div class="jc-week">' + DAYS.map(d => '<span>' + d + '</span>').join('') + '</div>'
          + '<div class="jc-grid">' + cells + '</div>'
          + '<div class="jc-q">' + quick().map((q, i) => '<button type="button" class="' + (rg ? (q[1] === ra && q[2] === rb ? 'on' : '') : q[1] === sv ? 'on' : '') + '" data-jq="' + i + '">' + q[0] + '</button>').join('') + '</div>';
      }
      const has = rg ? ra != null || rb != null : !!(target && target.value);
      cal.dataset.view = view;
      cal.innerHTML = '<div class="jc-head">'
        + '<button type="button" class="jc-nav" data-nav="-1" aria-label="قبلی">' + icon('caret-right') + '</button>'
        + '<div class="jc-ttl">' + title + '</div>'
        + '<button type="button" class="jc-nav" data-nav="1" aria-label="بعدی">' + icon('caret-left') + '</button></div>'
        + body
        + '<div class="jc-foot"><span>' + say() + '</span>'
        + (view !== 'd' ? '<button type="button" class="jc-fb" data-jv="d">روزها</button>' : has ? '<button type="button" class="jc-fb" data-clear="1">پاک کردن</button>' : '') + '</div>';
    }

    function place(){
      if(!live()) return;
      const r = target.getBoundingClientRect();
      /* اگر زیر فیلد جا نیست، بالای آن باز می‌شود */
      const ch = cal.offsetHeight || 340, below = window.innerHeight - r.bottom, up = below < ch + 12 && r.top > below;
      const top = up ? Math.max(8, r.top - ch - 6) + window.scrollY : r.bottom + window.scrollY + 6;
      cal.style.top = top + 'px';
      const w = Math.min(330, window.innerWidth - 16);
      cal.style.width = w + 'px';
      let left = r.right + window.scrollX - w;
      left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
      cal.style.left = left + 'px';
    }

    function open(inp){
      target = inp;
      rg = pairOf(inp); fwd = !rg && DUE.test(labelOf(inp));
      const v = parseVal(inp.value) || rg && parseVal((document.querySelector(rg.P[rg.end ? 0 : 1]) || {}).value) || jToday();
      curY = v.y; curM = v.m; view = 'd'; yPage = 0;
      draw(); cal.hidden = false; place(); openAt = Date.now();
    }
    function close(){ cal.hidden = true; target = null; rg = null; }

    /* هر فیلد تاریخ در سایت تقویم دارد: کلاس date-in، یا نام کلاسش «date/Date» دارد، یا نمونه‌اش «۱۴۰۵/۰۷/۰۱» است */
    const DATE_PH = /^[۰-۹0-9]{4}\/[۰-۹0-9]{1,2}\/[۰-۹0-9]{1,2}$/;
    const isDateInp = el => !!(el && el.tagName === 'INPUT' && (el.type === 'text' || el.type === 'search' || !el.type) && !el.readOnly && !el.disabled
      && (el.classList.contains('date-in') || /(^|[\s-])(date|ds-date|ds-rdate)($|\s)|[a-z]Date\b|-date\b/.test(el.className || '') || DATE_PH.test(String(el.placeholder || '').trim()) || el.dataset.date === '1'));
    const dateInp = t => { const i = t && t.closest ? t.closest('input') : null; return isDateInp(i) ? i : null; };
    document.addEventListener('focusin', e => {
      const inp = dateInp(e.target);
      if(inp) open(inp); else if(!e.target.closest('.jcal')) close();
    });
    document.addEventListener('click', e => {
      if(dateInp(e.target) || e.target.closest('.jcal')) return;
      /* گوشی: با فوکوس، برگهٔ فرم جابه‌جا می‌شود و همان ضربه روی body می‌نشیند؛ تقویم تازه‌باز نباید بسته شود */
      if(Date.now() - openAt < 500 || e.target === document.body || e.target === document.documentElement) return;
      close();
    });
    /* اسکرول داخل پنجره‌ها هم (نه فقط صفحه) تقویم را کنار فیلد نگه می‌دارد */
    window.addEventListener('scroll', () => { if(!cal.hidden) place(); }, {passive:true, capture:true});
    /* تایپ تاریخ: تقویم به همان ماه می‌رود و روز تایپ‌شده را نشان می‌دهد */
    document.addEventListener('input', e => {
      if(cal.hidden || !target || e.target !== target) return;
      const v = parseVal(target.value); if(!v || v.y < 1300 || v.y > 1500 || v.m < 1 || v.m > 12) return;
      /* تاریخ کامل تایپ شد (روز دورقمی): تقویم بسته می‌شود تا روی دکمه‌های زیرش نماند */
      if(/^\d{4}\/\d{1,2}\/\d{2}$/.test(toEn(String(target.value)).trim()) && v.d >= 1 && v.d <= jMonthDays(v.y, v.m)){ close(); return; }
      if(v.y !== curY || v.m !== curM || view !== 'd'){ curY = v.y; curM = v.m; view = 'd'; }
      draw(); place();
    });
    /* Enter، Tab و Esc تقویم را می‌بندند؛ Esc فقط تقویم را، نه پنجرهٔ زیرش را (وگرنه نوشته‌های فرم از دست می‌رفت) */
    document.addEventListener('keydown', e => {
      if(cal.hidden || !target || e.target !== target) return;
      if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); close(); return; }
      if(e.key === 'Enter' || e.key === 'Tab') close();
    }, true);

    // فوکوس روی فیلد بماند تا تقویم بسته نشود
    cal.addEventListener('pointerdown', e => { e.preventDefault(); });
    cal.addEventListener('mousedown', e => { e.preventDefault(); });

    cal.addEventListener('click', e => {
      e.stopPropagation();
      const jv = e.target.closest('[data-jv]');
      if(jv){ view = jv.dataset.jv; yPage = 0; draw(); place(); return; }
      const jm = e.target.closest('[data-jm]');
      if(jm){ curM = +jm.dataset.jm; view = 'd'; draw(); place(); return; }
      const jy = e.target.closest('[data-jy]');
      if(jy){ curY = +jy.dataset.jy; view = 'm'; yPage = 0; draw(); place(); return; }
      const nav = e.target.closest('[data-nav]');
      if(nav && view === 'm'){ curY += Number(nav.dataset.nav); draw(); place(); return; }
      if(nav && view === 'y'){ yPage = (yPage || (curY - 5)) + 12 * Number(nav.dataset.nav); draw(); place(); return; }
      if(nav){
        curM = curM + Number(nav.dataset.nav);
        if(curM < 1){ curM = 12; curY = curY - 1; }
        if(curM > 12){ curM = 1; curY = curY + 1; }
        draw();
        place();
        return;
      }
      if(e.target.closest('[data-clear]')){
        if(rg){ const E = rg.P; [0, 1].forEach(k => put(document.querySelector(E[k]), null)); }else put(live(), null);
        close(); return;
      }
      const jq = e.target.closest('[data-jq]');
      if(jq){ const q = quick()[+jq.dataset.jq]; if(rg) putR(q[1], q[2]); else put(live(), q[1]); close(); return; }
      const cell = e.target.closest('.jc-cell[data-d]');
      if(!cell || !live()) return;
      const n = calDay(curY + '/' + curM + '/' + cell.dataset.d);
      if(!rg){ put(target, n); close(); return; }
      const [a, b] = RV();
      if(rg.end && a != null && n >= a){ putR(null, n); close(); return; }
      /* روز شروع: پایانِ جامانده از بازهٔ قبلی با آن جابه‌جا می‌شود، بعد تقویم سراغ «تا» می‌رود */
      const P = rg.P; putR(n, b != null && b < n ? n : null);
      const go = () => { const t = document.querySelector(P[1]); if(t && t.offsetParent){ target = t; rg = {P, end: true}; if(document.activeElement !== t) t.focus({preventScroll: true}); draw(); place(); } else close(); };
      go();
    });

    /* نوشتن یک روز (null = خالی) و خبر دادن به همان فیلد */
    function put(t, n){
      if(!t) return; t.value = n == null ? '' : toFa(calFa(n));
      t.dispatchEvent(new Event('input', {bubbles:true}));
      t.dispatchEvent(new Event('change', {bubbles:true}));
    }
    /* هر دو سر بازه؛ آنکه null است دست نمی‌خورد */
    function putR(a, b){ const P = rg.P; if(a != null) put(document.querySelector(P[0]), a); if(b != null) put(document.querySelector(P[1]), b); }
  })();

