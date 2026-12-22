  /* ====== تعطیلات رسمی ایران ======
     مناسبت‌های خورشیدی ثابت‌اند؛ مناسبت‌های قمری از تقویم هجری مرورگر
     (ام‌القری) حساب می‌شوند و ممکن است با اعلام رسمی یک روز فرق کنند. */
  const FA_HOL_SOLAR = {'1/1':'نوروز','1/2':'نوروز','1/3':'نوروز','1/4':'نوروز','1/12':'روز جمهوری اسلامی','1/13':'روز طبیعت',
    '3/14':'رحلت امام خمینی','3/15':'قیام ۱۵ خرداد','11/22':'پیروزی انقلاب اسلامی','12/29':'ملی شدن صنعت نفت'};
  const FA_HOL_LUNAR = {'1/9':'تاسوعا','1/10':'عاشورا','2/20':'اربعین','2/28':'رحلت پیامبر و شهادت امام حسن','3/8':'شهادت امام حسن عسکری',
    '3/17':'میلاد پیامبر و امام صادق','6/3':'شهادت حضرت فاطمه','7/13':'ولادت امام علی','7/27':'مبعث','8/15':'ولادت امام زمان',
    '9/21':'شهادت امام علی','10/1':'عید فطر','10/2':'تعطیل عید فطر','10/25':'شهادت امام صادق','12/10':'عید قربان','12/18':'عید غدیر'};
  const faHolMemo = new Map();
  let faHijriFmt = null;
  function faHijri(g){
    try{
      if(faHijriFmt === null) faHijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {day:'numeric', month:'numeric'});
      const P = faHijriFmt.formatToParts(g); const v = k => +((P.find(x => x.type === k) || {}).value || 0);
      return {m: v('month'), d: v('day')};
    }catch(e){ faHijriFmt = false; return null; }
  }
  function faHoliday(y, m, d){
    const k = y + '/' + m + '/' + d;
    if(faHolMemo.has(k)) return faHolMemo.get(k);
    let n = FA_HOL_SOLAR[m + '/' + d] || '';
    if(!n && faHijriFmt !== false){
      try{
        const g = j2g(y, m, d), dt = new Date(g[0], g[1] - 1, g[2], 12);
        const h = faHijri(dt);
        if(h){
          n = FA_HOL_LUNAR[h.m + '/' + h.d] || '';
          /* شهادت امام رضا: آخرین روز صفر (۲۹ یا ۳۰) */
          if(!n && h.m === 2 && h.d >= 29){ const nx = faHijri(new Date(+dt + 86400000)); if(nx && nx.m === 3) n = 'شهادت امام رضا'; }
        }
      }catch(e){}
    }
    faHolMemo.set(k, n);
    return n;
  }
  window.faHoliday = faHoliday;

  /* ====== تقویم شمسی ====== */
  (function(){
    const cal = document.createElement('div');
    cal.className = 'jcal';
    cal.hidden = true;
    document.body.appendChild(cal);
    let target = null, curY = 0, curM = 0, openAt = 0;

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
    function jDaysInMonth(y, m){
      if(m <= 6) return 31;
      if(m <= 11) return 30;
      // اسفند: کبیسه با تبدیل ۳۰ اسفند
      const g = j2g(y, 12, 30);
      const back = g2j(g[0], g[1], g[2]);   // [سال، ماه، روز]
      return (back[0] === y && back[1] === 12 && back[2] === 30) ? 30 : 29;
    }
    function firstWeekday(y, m){
      const g = j2g(y, m, 1);
      const d = new Date(g[0], g[1]-1, g[2]).getDay();   // 0=یکشنبه
      return (d + 1) % 7;                                 // 0=شنبه
    }

    let view = 'd', yPage = 0;     // d روزها · m ماه‌ها · y سال‌ها
    const I_PREV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
    const I_NEXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
    
    function draw(){
      if(!curY || !curM || curM < 1 || curM > 12){
        const t0 = jToday(); curY = t0.y; curM = t0.m;
      }
      const t = jToday();
      const sel = parseVal(target ? target.value : '');
      let body = '', title = '';
      if(view === 'm'){
        title = '<button type="button" class="jc-pill" data-jv="y">' + toFa(curY) + '</button>';
        body = '<div class="jc-mgrid">' + FA_MONTHS.map((n, k) => '<button type="button" class="jc-mo' + (k + 1 === curM ? ' sel' : '') + (t.y === curY && t.m === k + 1 ? ' today' : '') + '" data-jm="' + (k + 1) + '"><b>' + n + '</b><small>' + toFa(k + 1) + '</small></button>').join('') + '</div>';
      }else if(view === 'y'){
        const y0 = yPage || (curY - 5);
        title = '<b class="jc-rng">' + toFa(y0) + ' – ' + toFa(y0 + 11) + '</b>';
        let ys = ''; for(let y = y0; y < y0 + 12; y++) ys += '<button type="button" class="jc-yr' + (y === curY ? ' sel' : '') + (y === t.y ? ' today' : '') + '" data-jy="' + y + '">' + toFa(y) + '</button>';
        body = '<div class="jc-mgrid">' + ys + '</div>';
      }else{
        title = '<button type="button" class="jc-pill" data-jv="m">' + FA_MONTHS[curM - 1] + '</button><button type="button" class="jc-pill" data-jv="y">' + toFa(curY) + '</button>';
        const total = jDaysInMonth(curY, curM), lead = firstWeekday(curY, curM);
        let cells = '';
        for(let i = 0; i < lead; i++) cells += '<span class="jc-cell jc-e"></span>';
        const hols = [];
        for(let d = 1; d <= total; d++){
          const isToday = (t.y === curY && t.m === curM && t.d === d);
          const isSel = sel && sel.y === curY && sel.m === curM && sel.d === d;
          const fri = ((lead + d - 1) % 7) === 6;
          const hn = faHoliday(curY, curM, d);
          if(hn) hols.push([d, hn]);
          cells += '<button type="button" class="jc-cell' + (isToday ? ' today' : '') + (isSel ? ' sel' : '') + (fri ? ' fri' : '') + (hn ? ' hol' : '') + '" data-d="' + d + '"' + (hn ? ' title="' + esc(hn) + '"' : '') + '>' + toFa(d) + '</button>';
        }
        body = '<div class="jc-week">' + DAYS.map((d, k) => '<span' + (k === 6 ? ' class="fri"' : '') + '>' + d + '</span>').join('') + '</div>'
          + '<div class="jc-grid">' + cells + '</div>'
          + (hols.length ? '<div class="jc-hols">' + hols.map(([d, n]) => '<span><b>' + toFa(d) + '</b>' + esc(n) + '</span>').join('') + '</div>' : '');
      }
      cal.dataset.view = view;
      cal.innerHTML = '<div class="jc-head">'
        + '<button type="button" class="jc-nav" data-nav="-1" aria-label="قبلی">' + I_PREV + '</button>'
        + '<div class="jc-ttl">' + title + '</div>'
        + '<button type="button" class="jc-nav" data-nav="1" aria-label="بعدی">' + I_NEXT + '</button></div>'
        + body
        + '<div class="jc-foot">'
        + '<button type="button" class="jc-fb pri" data-today="1">امروز · ' + toFa(t.d) + ' ' + FA_MONTHS[t.m - 1] + '</button>'
        + (view !== 'd' ? '<button type="button" class="jc-fb" data-jv="d">روزها</button>' : '')
        + '<button type="button" class="jc-fb" data-clear="1">پاک کردن</button></div>';
    }

    function place(){
      if(!target) return;
      const r = target.getBoundingClientRect();
      /* اگر زیر فیلد جا نیست، بالای آن باز می‌شود */
      const ch = cal.offsetHeight || 340, below = window.innerHeight - r.bottom, up = below < ch + 12 && r.top > below;
      const top = up ? Math.max(8, r.top - ch - 6) + window.scrollY : r.bottom + window.scrollY + 6;
      cal.style.top = top + 'px';
      const w = Math.min(300, window.innerWidth - 16);
      cal.style.width = w + 'px';
      let left = r.right + window.scrollX - w;
      left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
      cal.style.left = left + 'px';
    }

    function open(inp){
      target = inp;
      const v = parseVal(inp.value) || jToday();
      curY = v.y; curM = v.m; view = 'd'; yPage = 0;
      draw(); cal.hidden = false; place(); openAt = Date.now();
    }
    function close(){ cal.hidden = true; target = null; }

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
      if(/^\d{4}\/\d{1,2}\/\d{2}$/.test(toEn(String(target.value)).trim()) && v.d >= 1 && v.d <= jDaysInMonth(v.y, v.m)){ close(); return; }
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
      if(e.target.closest('[data-today]')){
        const t = jToday();
        if(target){ target.value = toFa(t.y + '/' + String(t.m).padStart(2,'0') + '/' + String(t.d).padStart(2,'0')); }
        fire(); close(); return;
      }
      if(e.target.closest('[data-clear]')){
        if(target) target.value = '';
        fire(); close(); return;
      }
      const cell = e.target.closest('.jc-cell[data-d]');
      if(cell && target){
        const d = +cell.dataset.d;
        target.value = toFa(curY + '/' + String(curM).padStart(2,'0') + '/' + String(d).padStart(2,'0'));
        fire(); close();
      }
    });

    /* مرجع کادر نگه داشته می‌شود؛ شنوندهٔ input ممکن است تقویم را همان وسط ببندد (target = null) */
    function fire(){
      const t = target; if(!t) return;
      t.dispatchEvent(new Event('input', {bubbles:true}));
      t.dispatchEvent(new Event('change', {bubbles:true}));
    }
  })();

