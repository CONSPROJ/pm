  /* ====================================================================
     گزارش نیروی کارگری
     برای یک روز یا یک بازه: حضور و غیاب، ساعت کارکرد و اضافه کاری،
     دستمزد بر پایهٔ دریافتی روزانهٔ هر نفر، و تایم‌شیت روزبه‌روز.
     ==================================================================== */
  /* یک درخواست برای کل بازه. پیش از این برای هر روز دو درخواست جدا
     می‌رفت — برای یک ماه ۶۰ رفت‌وبرگشت، و گزارش دیر باز می‌شد. */
  const crewCache = new Map();          // کلید بازه → دادهٔ خوانده‌شده
  async function crewFetchRange(dates){
    const key = (dates || []).join('|');
    const hit = crewCache.get(key);
    if(hit && (Date.now() - hit.t) < 90 * 1000) return hit.d;

    const inList = '(' + (dates || []).map(d => '"' + String(d).replace(/"/g,'') + '"').join(',') + ')';
    const q = '&date_fa=in.' + encodeURIComponent(inList);
    const grab = async tbl => {
      /* بازهٔ بلند: با «از تا» و صفحه‌به‌صفحه، نه فهرست چندصدتایی تاریخ‌ها */
      if((dates || []).length > 35){
        const out = [], qq = '&date_fa=gte.' + encodeURIComponent(dates[0]) + '&date_fa=lte.' + encodeURIComponent(dates[dates.length - 1]);
        for(let o = 0; o < 60000; o += 1000){ const a = await supaFetch(tbl + '?select=*' + qq + '&order=id.asc&limit=1000&offset=' + o, {prefer:'return=representation'}) || []; out.push(...a); if(a.length < 1000) break; }
        return out;
      }
      try{
        return await supaFetch(tbl + '?select=*' + q, {prefer:'return=representation'}) || [];
      }catch(e){
        /* اگر in. پشتیبانی نشد، همان مسیر قدیمی، ولی موازی */
        try{
          const all = await Promise.all((dates || []).map(d =>
            supaFetch(tbl + '?select=*&date_fa=eq.' + encodeURIComponent(d),
              {prefer:'return=representation'}).catch(() => [])));
          return all.reduce((a, x) => a.concat(x || []), []);
        }catch(e2){ return []; }
      }
    };
    const [daily, ot] = await Promise.all([grab('worker_daily'), grab('worker_ot')]);
    const d0 = {daily, ot};
    crewCache.set(key, {t: Date.now(), d: d0});
    if(crewCache.size > 12) crewCache.delete(crewCache.keys().next().value);
    return d0;
  }

  function crewDates(endFa, mode){
    if(mode === 'day') return [endFa];
    if(mode === 'custom' || mode === 'quarter' || mode === 'year') return rangeDates(endFa, mode);
    const n = (mode === 'week') ? 7 : 30;
    const out = [];
    let cur = endFa;
    for(let i = 0; i < n && cur; i++){ out.push(cur); cur = faMinusDay(cur); }
    return out.reverse();
  }

  async function crewReportHtml(endFa, mode){
    const dates = crewDates(endFa, mode || 'day');
    await wrkLoadWorkers();
    const {daily, ot} = await crewFetchRange(dates);
    if(!(workersAll || []).length)
      return '<div class="empty">هنوز فهرست کارگران ثبت نشده است.'
        + ' از «ثبت گزارش ← کارگری ← مدیریت کارگران» شروع کنید.</div>';

    const payOf = code => {
      const w = workersAll.find(x => String(x.code) === String(code)
        || String(x.pno || '') === String(code));
      return w ? (Number(w.pay) || 0) : 0;
    };
    const workerOf = code => (workersAll || []).find(x => String(x.code) === String(code)
        || String(x.pno || '') === String(code));
    

    /* یک ردیف برای هر کارگر، با جمع روزها */
    const by = new Map();
    /* هرچه در «مدیریت کارگران» ثبت شده مبناست: کد پرسنلی، نام و سمتِ
       تازه باید همین‌جا دیده شود، نه آنچه موقع ثبتِ آن روز نوشته شده. */
    const grab = r => {
      const k = wrkRowKey(r);
      if(!by.has(k)){
        const w = wrkResolve(r) || workerOf(k);
        by.set(k, {code: k,
          pno: (w && String(w.pno || '').trim()) || '',
          name: (w && w.name) || r.worker_name || '',
          role: (w && wrkRole(w, r.date_fa || endFa)) || r.worker_role || '',
          days:0, off:0, disc:0, hrs:0, otHrs:0, byDay: new Map()});
      }
      const g = by.get(k);
      if(!g.name) g.name = r.worker_name || '';
      if(!g.role) g.role = r.worker_role || '';
      return g;
    };
    /* پایهٔ گزارش، خودِ فهرست کارگران است: هر کس که آن روز در پروژه
       بوده حاضر شمرده می‌شود، چه مهندسی برایش ردیف ثبت کرده باشد چه
       نه. ردیف‌های ثبت‌شده فقط غیبت، انضباطی و ساعت واقعی را روی این
       پایه می‌نشانند. */
    const seen = new Set();          // (تاریخ¦کد) هایی که ردیف دارند
    daily.forEach(r => {
      const g = grab(r);
      const st = String(r.state || 'ok');
      const h = (st === 'off') ? 0 : (wrkDayHours(r.t_in, r.t_out) || 0);
      if(st === 'off') g.off++; else g.days++;
      if(st === 'disc') g.disc++;
      g.hrs += h;
      const d0 = g.byDay.get(r.date_fa) || {h:0, o:0, st:''};
      d0.h += h; d0.st = st;
      if(st !== 'off'){ d0.tin = r.t_in || d0.tin || ''; d0.tout = r.t_out || d0.tout || ''; }
      d0.zone = r.zone || d0.zone || ''; d0.act = r.activity || d0.act || '';
      g.byDay.set(r.date_fa, d0);
      seen.add(r.date_fa + '¦' + wrkRowKey(r));
    });
    dates.forEach(d => {
      (workersAll || []).forEach(w => {
        if(!wrkOnDay(w, d)) return;
        const k = String(w.code || w.name || '');
        if(seen.has(d + '¦' + k)) return;             // ردیف ثبت‌شده دارد
        const g = grab({worker_code: k, worker_name: w.name, worker_role: wrkRole(w, d)});
        const t = wrkDefTimes(d, w) || [];
        const h = wrkDayHours(t[0] || '', t[1] || '') || 0;
        g.days++; g.hrs += h;
        const d0 = g.byDay.get(d) || {h:0, o:0, st:''};
        d0.h += h; d0.st = 'ok'; d0.auto = true; d0.tin = t[0] || ''; d0.tout = t[1] || '';
        g.byDay.set(d, d0);
      });
    });
    ot.forEach(r => {
      const g = grab(r);
      const h = (wrkHours(r.t_start, r.t_end) || 0) + (window.wrkOtX ? window.wrkOtX(r) : 0);
      g.otHrs += h;
      const d0 = g.byDay.get(r.date_fa) || {h:0, o:0, st:''};
      d0.o += h;
      d0.ots = (d0.ots || []).concat([(r.t_start || '') + '–' + (r.t_end || '')]);
      g.byDay.set(r.date_fa, d0);
    });

    const rows = Array.from(by.values()).sort((a, b) => {
      const wa = workersAll.find(x => String(x.code) === a.code);
      const wb = workersAll.find(x => String(x.code) === b.code);
      return ((wa && wa.sort) || 9999) - ((wb && wb.sort) || 9999);
    });
    rows.forEach(g => {
      const w = workerOf(g.code);
      const p2 = w ? wrkPayAt(w, endFa) : payOf(g.code);
      g.pay = p2;
      /* دستمزد: هر روز حضور × دریافتی همان روز (با تغییرهای «از ماهِ … به بعد»)، به‌علاوهٔ
         اضافه کاری به نسبت ساعت (پایهٔ ۹ ساعت کار روزانه). */
      let wg = 0;
      g.byDay.forEach((d0, day) => { const pd = w ? wrkPayAt(w, day) : p2; if(!pd) return; if(d0.st !== 'off') wg += pd; wg += (pd / 9) * (d0.o || 0); });
      g.wage = Math.round(wg);
    });

    const tDays = rows.reduce((t, x) => t + x.days, 0);
    const tOff  = rows.reduce((t, x) => t + x.off, 0);
    const tHrs  = rows.reduce((t, x) => t + x.hrs, 0);
    const tOt   = rows.reduce((t, x) => t + x.otHrs, 0);
    const tWage = rows.reduce((t, x) => t + x.wage, 0);
    

    /* نیروی هر روز = هرکس که آن روز غایب نبوده، چه ردیف ثبت‌شده داشته
       باشد چه نه. بیشینه‌اش سقف نیروی بازه است و پایهٔ «تراز نیرو». */
    const perDay = new Map();
    rows.forEach(g => g.byDay.forEach((x, d) => {
      if(x.st === 'off') return;
      perDay.set(d, (perDay.get(d) || 0) + 1);
    }));
    const maxHead = Array.from(perDay.values()).reduce((m, v) => v > m ? v : m, 0);

    const scope = (mode === 'week') ? ('هفتهٔ منتهی به ' + endFa)
                : (mode === 'month') ? ('سی روز منتهی به ' + endFa) : endFa;
    const offDay = new Map();
    rows.forEach(g => g.byDay.forEach((x, d) => { if(x.st === 'off') offDay.set(d, (offDay.get(d) || 0) + 1); }));
    window.__crew = {rows, dates, scope, perDay, offDay, maxHead, mode: mode || 'day',
      tot: {days: tDays, off: tOff, hrs: tHrs, ot: tOt, wage: tWage, disc: rows.reduce((t, x) => t + x.disc, 0)}};
    return '<div class="crew-rep" id="crewRep">' + crewBodyHtml() + '</div>'
      + '<div class="cr-print" hidden>' + crewPrintHtml() + '</div>';
  }

  /* ====== نمای گزارش کارگری ======
     سه زبانه: «خلاصه» (شاخص‌ها، نمودار روزانه و موارد قابل توجه)،
     «کارگران» (کارت هر نفر با نوار حضور و جزئیات روزبه‌روز) و
     «تایم‌شیت» (جدول با ستون نام ثابت). زبانه، جست‌وجو و مرتب‌سازی
     بی‌درخواست تازه از سرور عوض می‌شوند و زبانه در حافظه می‌ماند. */
  const CREW_KEY = 'siteLogM.crewView.v1';
  const crewState = (() => { let t = 'sum'; try{ t = localStorage.getItem(CREW_KEY) || 'sum'; }catch(e){} return {tab: t, q:'', sort:'order', open:''}; })();
  const CR_WD = ['ی','د','س','چ','پ','ج','ش'];
  function crWeekday(fa){
    try{ const p = faParts(fa); const g = j2g(p[0], p[1], p[2]); return new Date(g[0], g[1] - 1, g[2]).getDay(); }catch(e){ return -1; }
  }
  const CR_WDN = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
  const crR1 = n => Math.round(n * 10) / 10;
  const CR_I = {
    xls:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M9 8l6 8M15 8l-6 8"/></svg>',
    pdf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>',
    q:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>'
  };
  function crCellCls(x){
    if(!x) return 'x';
    if(x.st === 'off') return 'off';
    if(x.st === 'disc') return 'dsc';
    if(x.auto) return 'au';
    return x.o ? 'ot' : 'on';
  }
  function crShown(){
    const C = window.__crew; if(!C) return [];
    const q = String(crewState.q || '').trim();
    let list = C.rows.filter(g => !q || String(g.name).indexOf(q) !== -1 || String(toFa(g.pno || g.code)).indexOf(toFa(q)) !== -1 || String(g.role || '').indexOf(q) !== -1);
    const by = {off: g => g.off * 100 + g.disc, ot: g => g.otHrs, wage: g => g.wage, hrs: g => g.hrs + g.otHrs};
    if(by[crewState.sort]) list = list.slice().sort((a, b) => by[crewState.sort](b) - by[crewState.sort](a));
    return list;
  }
  function crewBodyHtml(){
    const C = window.__crew; if(!C) return '';
    const T = C.tot, nW = C.rows.length;
    const rate = (T.days + T.off) ? Math.round(T.days * 100 / (T.days + T.off)) : 0;
    const avgHead = C.dates.length ? crR1(T.days / C.dates.length) : 0;
    const tab = (k, t, n) => '<button type="button" class="cr-tab' + (crewState.tab === k ? ' on' : '') + '" data-crtab="' + k + '">' + t + (n != null ? '<i>' + toFa(n) + '</i>' : '') + '</button>';
    let h = '<div class="cr-head"><div class="cr-ttl"><b>گزارش نیروی کارگری</b><small>' + esc(C.scope) + ' · ' + toFa(nW) + ' کارگر</small></div>'
      + '<div class="cr-exp"><button type="button" class="cr-ib" id="crewXls" title="دانلود اکسل">' + CR_I.xls + '<span>اکسل</span></button>'
      + '<button type="button" class="cr-ib" id="crewPdf" title="دانلود پی‌دی‌اف">' + CR_I.pdf + '<span>PDF</span></button></div></div>'
      + '<div class="cr-tabs">' + tab('sum', 'خلاصه') + tab('list', 'کارگران', nW) + tab('ts', 'تایم‌شیت') + '</div>';
    if(crewState.tab !== 'sum'){
      h += '<div class="cr-tools"><label class="cr-q">' + CR_I.q + '<input type="search" id="crQ" placeholder="نام، کد پرسنلی یا سمت…" value="' + esc(crewState.q) + '" autocomplete="off"></label>'
        + (crewState.tab === 'list' ? '<div class="cr-sort">' + [['order','ترتیب'],['hrs','کارکرد'],['off','غیبت'],['ot','اضافه‌کاری'],['wage','دستمزد']]
            .map(x => '<button type="button" class="' + (crewState.sort === x[0] ? 'on' : '') + '" data-crs="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' : '')
        + '</div>';
    }
    if(crewState.tab === 'sum'){
      const maxBar = Math.max(1, ...C.dates.map(d => (C.perDay.get(d) || 0) + (C.offDay.get(d) || 0)));
      const attn = [];
      C.rows.filter(g => g.off).sort((a, b) => b.off - a.off).slice(0, 4).forEach(g => attn.push({g, t: toFa(g.off) + ' غیبت', c:'bad'}));
      C.rows.filter(g => g.disc).sort((a, b) => b.disc - a.disc).slice(0, 3).forEach(g => attn.push({g, t: toFa(g.disc) + ' انضباطی', c:'warn'}));
      C.rows.filter(g => g.otHrs).sort((a, b) => b.otHrs - a.otHrs).slice(0, 3).forEach(g => attn.push({g, t: toFa(crR1(g.otHrs)) + ' ساعت اضافه‌کاری', c:'ot'}));
      h += '<div class="cr-kpis">'
        + '<div class="cr-k"><u>نرخ حضور</u><b>' + toFa(rate) + '٪</b><span class="cr-bar"><i style="width:' + rate + '%"></i></span><small>' + toFa(T.days) + ' نفر-روز حضور · ' + toFa(T.off) + ' غیبت</small></div>'
        + '<div class="cr-k"><u>نیرو در روز</u><b>' + toFa(avgHead) + '</b><small>میانگین · بیشینه ' + toFa(C.maxHead) + ' نفر</small></div>'
        + '<div class="cr-k"><u>ساعت کارکرد</u><b>' + toFa(crR1(T.hrs)) + '</b><small>+ ' + toFa(crR1(T.ot)) + ' ساعت اضافه‌کاری</small></div>'
        + '<div class="cr-k"><u>جمع دستمزد</u><b class="mn">' + (T.wage ? moneyFa(T.wage) : '—') + '</b><small>' + (T.wage ? 'ریال' : 'دریافتی روزانه ثبت نشده') + '</small></div>'
        + '</div>'
        + (C.dates.length > 1 ? '<div class="cr-card"><div class="cr-ch"><b>حضور روزانه</b><span><i class="cr-lg on"></i>حاضر<i class="cr-lg off"></i>غایب</span></div>'
          + '<div class="cr-chart" dir="ltr">' + C.dates.map(d => {
              const on = C.perDay.get(d) || 0, off = C.offDay.get(d) || 0, wd = crWeekday(d);
              return '<div class="cr-col' + (wd === 5 ? ' fri' : '') + '" title="' + esc(toFa(d)) + ' — ' + toFa(on) + ' حاضر' + (off ? '، ' + toFa(off) + ' غایب' : '') + '">'
                + '<em>' + (on ? toFa(on) : '') + '</em>'
                + '<span class="cr-stk"><i class="off" style="height:' + (off * 100 / maxBar) + '%"></i><i class="on" style="height:' + (on * 100 / maxBar) + '%"></i></span>'
                + '<u>' + (C.dates.length <= 10 ? (CR_WD[wd] || '') + '<br>' : '') + toFa(+toEn(String(d).slice(-2))) + '</u></div>';
            }).join('') + '</div></div>' : '')
        + '<div class="cr-card"><div class="cr-ch"><b>قابل توجه</b></div>'
        + (attn.length ? '<div class="cr-attn">' + attn.map(x => '<button type="button" class="cr-at ' + x.c + '" data-crgo="' + esc(x.g.code) + '"><b>' + esc(x.g.name) + '</b><span>' + x.t + '</span></button>').join('') + '</div>'
            : '<div class="cr-empty">غیبت، انضباطی یا اضافه‌کاری در این بازه ثبت نشده است.</div>')
        + '</div>';
    }else if(crewState.tab === 'list'){
      const list = crShown();
      h += '<div class="cr-list">' + (list.length ? list.map(g => {
          const op = crewState.open === g.code;
          return '<div class="cr-w' + (op ? ' open' : '') + '" data-crw-box="' + esc(g.code) + '">'
            + '<button type="button" class="cr-wh" data-crw="' + esc(g.code) + '">'
            +   '<span class="cr-av">' + esc(initialsOf(g.name)) + '</span>'
            +   '<span class="cr-wn"><b>' + esc(g.name) + '</b><small>' + esc(toFa(g.pno || g.code)) + (g.role ? ' · ' + esc(g.role) : '') + '</small></span>'
            +   '<span class="cr-wt"><b>' + toFa(crR1(g.hrs + g.otHrs)) + '<u>ساعت</u></b><small>' + (g.wage ? moneyFa(g.wage) + ' ریال' : '') + '</small></span>'
            + '</button>'
            + (C.dates.length > 1 ? '<div class="cr-strip" dir="ltr">' + C.dates.map(d => '<i class="' + crCellCls(g.byDay.get(d)) + (crWeekday(d) === 5 ? ' fri' : '') + '" title="' + esc(toFa(d)) + '"></i>').join('') + '</div>' : '')
            + '<div class="cr-chips"><span>حضور <b>' + toFa(g.days) + '</b></span>'
            +   (g.off ? '<span class="bad">غیبت <b>' + toFa(g.off) + '</b></span>' : '')
            +   (g.disc ? '<span class="warn">انضباطی <b>' + toFa(g.disc) + '</b></span>' : '')
            +   '<span>کارکرد <b>' + toFa(crR1(g.hrs)) + '</b> س</span>'
            +   (g.otHrs ? '<span class="ot">اضافه‌کاری <b>' + toFa(crR1(g.otHrs)) + '</b> س</span>' : '') + '</div>'
            + (op ? '<div class="cr-days">' + C.dates.slice().reverse().map(d => {
                const x = g.byDay.get(d), wd = crWeekday(d);
                const st = !x ? 'ثبت نشده' : x.st === 'off' ? 'غایب' : x.st === 'disc' ? 'انضباطی' : x.auto ? 'حاضر (بدون ثبت)' : 'حاضر';
                return '<div class="cr-d ' + crCellCls(x) + '"><span class="cr-dd"><b>' + (CR_WDN[wd] || '') + '</b><small>' + esc(toFa(d)) + '</small></span>'
                  + '<span class="cr-dt">' + (x && x.st !== 'off' && (x.tin || x.tout) ? esc(toFa(x.tin || '')) + ' تا ' + esc(toFa(x.tout || '')) : esc(st)) + (x && (x.zone || x.act) ? '<small>' + esc([x.zone, x.act].filter(Boolean).join(' · ')) + '</small>' : '') + '</span>'
                  + '<span class="cr-dh">' + (x && x.st !== 'off' ? toFa(crR1(x.h)) + (x.o ? '<em dir="ltr">+' + toFa(crR1(x.o)) + '</em>' : '') : '—') + '</span></div>';
              }).join('') + '</div>' : '')
            + '</div>';
        }).join('') : '<div class="cr-empty">کارگری با این جست‌وجو پیدا نشد.</div>') + '</div>';
    }else{
      const list = crShown();
      h += '<div class="cr-legend"><span><i class="on"></i>کارکرد</span><span><i class="ot"></i>با اضافه‌کاری</span><span><i class="off"></i>غایب</span>'
        + '<span><i class="dsc"></i>انضباطی</span><span><i class="au"></i>بدون ثبت</span></div>'
        + '<div class="cr-tsw"><table class="cts"><thead><tr><th class="nm">نام</th>'
        + C.dates.map(d => { const wd = crWeekday(d); return '<th class="' + (wd === 5 ? 'fri' : '') + '"><u>' + (CR_WD[wd] || '') + '</u>' + toFa(String(d).slice(-5)) + '</th>'; }).join('')
        + '<th class="sm">جمع</th></tr></thead><tbody>'
        + list.map(g => '<tr><th class="nm"><b>' + esc(g.name) + '</b><small>' + esc(toFa(g.pno || g.code)) + '</small></th>'
            + C.dates.map(d => { const x = g.byDay.get(d), c = crCellCls(x), wd = crWeekday(d);
                const v = !x ? '' : x.st === 'off' ? 'غ' : (x.st === 'disc' && !x.h && !x.o) ? 'ا' : toFa(crR1(x.h)) + (x.o ? '<em dir="ltr">+' + toFa(crR1(x.o)) + '</em>' : '');
                return '<td class="' + c + (wd === 5 ? ' fri' : '') + '">' + v + '</td>'; }).join('')
            + '<td class="sm"><b>' + toFa(crR1(g.hrs + g.otHrs)) + '</b></td></tr>').join('')
        + '</tbody><tfoot><tr><th class="nm">حاضر</th>' + C.dates.map(d => '<td>' + toFa(C.perDay.get(d) || 0) + '</td>').join('') + '<td class="sm">' + toFa(T.days) + '</td></tr></tfoot></table></div>';
    }
    h += '<div class="cr-note">دستمزد بازه = روزهای حضور × دریافتی روزانه، به‌علاوهٔ اضافه‌کاری به نسبت ساعت (پایهٔ ۹ ساعت). دریافتی روزانهٔ هر نفر در «مدیریت کارگران» ثبت می‌شود.</div>';
    return h;
  }
  /* جدول‌های کامل برای اکسل و پی‌دی‌اف (روی صفحه پنهان) */
  function crewPrintHtml(){
    const C = window.__crew; if(!C) return '';
    const T = C.tot, rows = C.rows;
    const cellOf = (g, d) => {
      const x = g.byDay.get(d);
      if(!x) return '<td class="ts-x"></td>';
      if(x.st === 'off') return '<td class="ts-off">غ</td>';
      const tot = crR1(x.h + x.o);
      if(x.st === 'disc') return '<td class="ts-disc">' + (tot ? toFa(tot) : 'ا') + '</td>';
      return '<td class="ts-on' + (x.o ? ' ts-ot' : '') + (x.auto ? ' ts-auto' : '') + '">' + toFa(tot) + '</td>';
    };
    return '<div class="rc-title">گزارش نیروی کارگری — ' + esc(C.scope) + '</div>'
      + '<div class="pr-meta crew-kpi">'
      +   '<div>کارگران<b>' + toFa(rows.length) + ' نفر</b></div>'
      +   '<div>بیشینهٔ نیرو در روز<b>' + toFa(C.maxHead) + ' نفر</b></div>'
      +   '<div>نفر-روز حضور<b>' + toFa(T.days) + '</b></div>'
      +   '<div>غیبت<b>' + toFa(T.off) + ' نفر-روز</b></div>'
      +   '<div>ساعت کارکرد<b>' + toFa(crR1(T.hrs)) + '</b></div>'
      +   '<div>اضافه کاری<b>' + toFa(crR1(T.ot)) + ' ساعت</b></div>'
      +   '<div>جمع دستمزد<b>' + (T.wage ? moneyFa(T.wage) + ' ریال' : '—') + '</b></div>'
      + '</div>'
      + '<div class="rc-title">حضور، کارکرد و دستمزد</div>'
      + '<table class="hrs crew-t"><thead><tr>'
      +   ['#','کد','نام و نام خانوادگی','سمت','حضور','غیبت','انضباطی','ساعت کارکرد','اضافه کاری','دریافتی روزانه','دستمزد بازه']
            .map((c, i) => '<th' + (i >= 4 ? ' class="c"' : '') + '>' + c + '</th>').join('')
      + '</tr></thead><tbody>'
      + rows.map((g, i) => '<tr><td class="c">' + toFa(i + 1) + '</td><td class="c">' + esc(toFa(g.pno || g.code)) + '</td>'
          + '<td>' + esc(g.name) + '</td><td>' + esc(g.role) + '</td><td class="c">' + toFa(g.days) + '</td>'
          + '<td class="c">' + (g.off ? toFa(g.off) : '') + '</td><td class="c">' + (g.disc ? toFa(g.disc) : '') + '</td>'
          + '<td class="c">' + toFa(crR1(g.hrs)) + '</td><td class="c">' + (g.otHrs ? toFa(crR1(g.otHrs)) : '') + '</td>'
          + '<td class="c">' + (g.pay ? moneyFa(g.pay) : '—') + '</td><td class="c">' + (g.wage ? moneyFa(g.wage) : '—') + '</td></tr>').join('')
      + '</tbody><tfoot><tr><td colspan="4">جمع</td><td class="c">' + toFa(T.days) + '</td><td class="c">' + toFa(T.off) + '</td><td></td>'
      +   '<td class="c">' + toFa(crR1(T.hrs)) + '</td><td class="c">' + toFa(crR1(T.ot)) + '</td><td></td>'
      +   '<td class="c">' + (T.wage ? moneyFa(T.wage) : '—') + '</td></tr></tfoot></table>'
      + '<div class="rc-title">تایم‌شیت — عدد هر خانه جمع ساعت آن روز است</div>'
      + '<table class="hrs ts"><thead><tr><th class="ts-name">نام</th>'
      +   C.dates.map(d => '<th class="c">' + esc(toFa(String(d).slice(-5))) + '</th>').join('') + '<th class="c">جمع</th></tr></thead><tbody>'
      + rows.map(g => '<tr><td class="ts-name">' + esc(g.name) + '</td>' + C.dates.map(d => cellOf(g, d)).join('')
          + '<td class="c"><b>' + toFa(crR1(g.hrs + g.otHrs)) + '</b></td></tr>').join('')
      + '</tbody></table>';
  }
  function crewRepaint(focusId){
    const box = document.getElementById('crewRep');
    if(!box) return;
    box.innerHTML = crewBodyHtml();
    if(focusId) window.refocusQ(focusId);
  }
  document.addEventListener('click', e => {
    const t = e.target;
    if(!t.closest || !t.closest('#crewRep')) return;
    const tb = t.closest('[data-crtab]');
    if(tb){ crewState.tab = tb.dataset.crtab; crewState.open = ''; try{ localStorage.setItem(CREW_KEY, crewState.tab); }catch(e2){} crewRepaint(); return; }
    const so = t.closest('[data-crs]');
    if(so){ crewState.sort = so.dataset.crs; crewRepaint(); return; }
    const w = t.closest('[data-crw]');
    if(w){ crewState.open = crewState.open === w.dataset.crw ? '' : w.dataset.crw; crewRepaint(); return; }
    const go = t.closest('[data-crgo]');
    if(go){
      crewState.tab = 'list'; crewState.open = go.dataset.crgo; crewState.q = '';
      try{ localStorage.setItem(CREW_KEY, 'list'); }catch(e2){}
      crewRepaint();
      const el = document.querySelector('[data-crw-box="' + CSS.escape(go.dataset.crgo) + '"]');
      if(el) el.scrollIntoView({block:'center', behavior:'smooth'});
    }
  });
  document.addEventListener('input', e => {
    if(!e.target || e.target.id !== 'crQ') return;
    crewState.q = e.target.value;
    clearTimeout(crewRepaint.__t);
    crewRepaint.__t = setTimeout(() => crewRepaint('crQ'), 200);
  });

  /* خروجی اکسل و پی‌دی‌اف گزارش کارگری، از همان جدول‌های روی صفحه */
  function crewTables(){
    const box = document.querySelector('.cr-print');
    if(!box) return null;
    return {main: box.querySelector('table.crew-t'), ts: box.querySelector('table.ts'),
            title: (box.querySelector('.rc-title') || {}).textContent || 'گزارش نیروی کارگری'};
  }
  function tableToAoa(tb){
    if(!tb) return [];
    return Array.from(tb.querySelectorAll('tr')).map(tr =>
      Array.from(tr.children).map(td => {
        const t = td.textContent.trim();
        const n = Number(toEn(t).replace(/[^\d.-]/g,''));
        return (t && !isNaN(n) && /^[\d۰-۹.,\-]+$/.test(t)) ? n : t;
      }));
  }
  (function crewExportInit(){
    document.addEventListener('click', e => {
      if(e.target.closest('#crewXls')){
        if(!window.XLSX){ showDialog('err','اکسل در دسترس نیست','کتابخانهٔ اکسل بارگذاری نشده.'); return; }
        const t = crewTables();
        if(!t) return;
        const wb = XLSX.utils.book_new();
        const s1 = XLSX.utils.aoa_to_sheet([[t.title], []].concat(tableToAoa(t.main)));
        s1['!cols'] = [{wch:5},{wch:10},{wch:22},{wch:16}].concat(
          Array.from({length:7}).map(() => ({wch:13})));
        XLSX.utils.book_append_sheet(wb, s1, 'کارکرد و دستمزد');
        const s2 = XLSX.utils.aoa_to_sheet([['تایم‌شیت'], []].concat(tableToAoa(t.ts)));
        XLSX.utils.book_append_sheet(wb, s2, 'تایم‌شیت');
        XLSX.writeFile(wb, 'گزارش نیروی کارگری - '
          + toFa(normDate(viewDate.value) || todayShamsi()).replace(/\//g,'-') + '.xlsx');
        return;
      }
      if(e.target.closest('#crewPdf')){
        const box = document.querySelector('.cr-print');
        if(!box) return;
        const area = document.getElementById('printArea');
        if(!area) return;
        area.innerHTML = '<section class="crew-print">' + box.innerHTML + '</section>';
        area.querySelectorAll('.wrk-bar, .xls-note').forEach(x => x.remove());
        const old = document.title;
        document.title = 'گزارش نیروی کارگری - '
          + toFa(normDate(viewDate.value) || todayShamsi()).replace(/\//g,'-');
        window.addEventListener('afterprint', () => { document.title = old; }, {once:true});
        window.print();
        return;
      }
    });
  })();

