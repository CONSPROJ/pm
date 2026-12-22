  /* ====== نمایش گزارش (ارائهٔ تمام‌صفحه) ======
     مثل صفحهٔ معرفی: چند اسلاید با انیمیشن، هرکدام یک تصویر کلیدی از
     پروژه: نیروی کارگاه، پیمانکاران، کارها، دفتر فنی و مالی، موانع و در
     آخر نکته‌های کلیدی که خودکار از داده‌ها درمی‌آید. با کشیدن، کلیدهای
     جهت یا دکمه‌ها جابه‌جا می‌شود؛ خودکار هم جلو می‌رود. */
  const RS_I = {
    play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
    pause:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    nx:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    pv:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>'
  };
  const rsState = {i:0, n:0, timer:null, play:true, dur:9000, day:'', per:'day'};
  async function rsData(day){
    const today = normDate(day) || todayShamsi();
    const b = await fetchBundle(today);
    const rowsT = await withBalanceRows((b.day && b.day.rows) || [], [today]);
    let prevT = []; try{ prevT = await withBalanceRows(b.prevRows || [], [prevDay(today)]); }catch(e){}
    let W = {dates: [], rows: [], issues: []}, PW = {rows: []};
    try{ const R = await fetchRange(today, 'week'); W = {dates: R.dates, rows: await withBalanceRows(R.rows, R.dates), issues: R.issues}; }catch(e){}
    try{ const P = await fetchRange(normDate(faAddDays(toFa(today), -7)), 'week'); PW = {rows: await withBalanceRows(P.rows, P.dates)}; }catch(e){}
    let M = {dates: [], rows: []};
    try{ const R = await fetchRange(today, 'month'); M = {dates: R.dates, rows: await withBalanceRows(R.rows, R.dates)}; }catch(e){}
    const tasks = (b.tasks || []).concat(typeof adminAsTasks === 'function' ? (adminAsTasks(b.admin) || []) : []);
    return {today, b, rowsT, prevT, W, PW, M, tasks, admin: b.admin || {}};
  }
  function rsBars(list, max, cls){
    const mx = Math.max(1, ...list.map(x => x[1]));
    return '<div class="rs-bars ' + (cls || '') + '">' + list.slice(0, max).map((x, j) =>
      '<div class="rs-bar" style="--j:' + j + '"><span class="rs-bn">' + esc(x[0]) + '</span><span class="rs-bt"><i style="--w:' + Math.max(4, Math.round(x[1] / mx * 100)) + '%"></i></span><b>' + toFa(x[1]) + '</b></div>').join('') + '</div>';
  }
  function rsRing(pct, label, color){
    return '<div class="rs-ring" style="--p:' + Math.max(0, Math.min(100, pct)) + ';--rc:' + (color || '#5fc08a') + '"><span><b>' + toFa(Math.round(pct)) + '٪</b><u>' + label + '</u></span></div>';
  }
  /* عددی که از مقدار قبلی تا مقدار فعلی می‌شمارد (وقتی اسلاید باز می‌شود) */
  const rsCU = (v, from) => '<span class="rs-cu" data-cu="' + (+v || 0) + '" data-c0="' + (+from || 0) + '">' + toFa(+v || 0) + '</span>';
  /* جابه‌جایی نفرات پیمانکاران: میله از مقدار روز قبل تا امروز کش می‌آید،
     سایهٔ روز قبل می‌ماند، عدد می‌شمارد و نشان تغییر با جهش ظاهر می‌شود */
  function rsMoveSlide(A, P, ctrW){
    const names = new Set([...A.ctr.keys(), ...P.ctr.keys()]);
    const L = Array.from(names).map(n => ({n, a: (A.ctr.get(n) || {}).v || 0, b: (P.ctr.get(n) || {}).v || 0}))
      .sort((x, y) => Math.max(y.a, y.b) - Math.max(x.a, x.b)).slice(0, 8);
    const mx = Math.max(1, ...L.map(x => Math.max(x.a, x.b)));
    const up = L.filter(x => x.a > x.b && x.b).length, dn = L.filter(x => x.a < x.b && x.a).length;
    const nw = L.filter(x => x.a && !x.b).length, gone = L.filter(x => !x.a && x.b).length;
    const pa = Array.from(A.ctr.values()).reduce((t, x) => t + x.v, 0), pb = Array.from(P.ctr.values()).reduce((t, x) => t + x.v, 0);
    const d0 = pa - pb;
    const row = (x, j) => {
      const d = x.a - x.b;
      const cls = !x.b && x.a ? 'new' : (!x.a && x.b ? 'gone' : (d > 0 ? 'up' : (d < 0 ? 'dn' : 'eq')));
      const chip = cls === 'new' ? '<em>تازه</em>' : cls === 'gone' ? '<em>نیامد</em>' : d ? '<em>' + (d > 0 ? '▲ ' : '▼ ') + toFa(Math.abs(d)) + '</em>' : '<em>=</em>';
      return '<div class="rs-mv ' + cls + '" style="--j:' + j + ';--w0:' + Math.round(x.b / mx * 100) + '%;--w:' + Math.max(x.a ? 3 : 0, Math.round(x.a / mx * 100)) + '%">'
        + '<span class="rs-bn">' + esc(x.n) + '</span>'
        + '<span class="rs-bt"><s></s><i></i></span>'
        + '<b>' + rsCU(x.a, x.b) + '</b>' + chip + '</div>';
    };
    return {key:'move', h: '<div class="rs-h"><span class="rs-tag">جابه‌جایی نیروی پیمانکاران</span><h2>' + rsCU(pa, pb) + ' <small>نفر پیمانی'
        + (pb ? ' · <i class="rs-d ' + (d0 > 0 ? 'up' : d0 < 0 ? 'dn' : '') + '">' + (d0 ? (d0 > 0 ? '▲ ' : '▼ ') + toFa(Math.abs(d0)) : 'بی‌تغییر') + '</i> نسبت به روز قبل' : '') + '</small></h2>'
        + '<div class="rs-mvs">' + (up ? '<span class="up">' + toFa(up) + ' افزایش</span>' : '') + (dn ? '<span class="dn">' + toFa(dn) + ' کاهش</span>' : '')
        + (nw ? '<span class="new">' + toFa(nw) + ' تازه</span>' : '') + (gone ? '<span class="gone">' + toFa(gone) + ' نیامده</span>' : '') + '</div></div>'
      + (L.length ? '<div class="rs-mvl">' + L.map(row).join('') + '</div>'
          + '<p class="rs-note">میله‌ی کم‌رنگ، نفرات روز قبل است. ' + (ctrW.length ? toFa(ctrW.length) + ' پیمانکار در هفتهٔ اخیر فعال بوده‌اند.' : '') + '</p>'
        : '<p class="rs-p">برای این روز گزارشی از پیمانکاران نیست.</p>')};
  }
  /* روند سی‌روزه: نمودار سطحی که با باز شدن اسلاید کشیده می‌شود */
  function rsTrendSlide(D){
    const MA = ktAgg(D.M.rows || []);
    const pts = (D.M.dates || []).map(d => ({d, v: MA.byDay.get(dayKey(d)) || 0})).filter(x => x.v > 0);
    if(pts.length < 3) return null;
    const W = 600, H = 200, pad = 14;
    const vs = pts.map(p => p.v), mx = Math.max(...vs), mn = Math.min(...vs);
    const lo = Math.max(0, mn - (mx - mn) * 0.35), hi = mx + (mx - mn) * 0.12 + 1;
    const X = i => pad + i * (W - pad * 2) / (pts.length - 1), Y = v => H - pad - (v - lo) / (hi - lo) * (H - pad * 2);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
    const area = line + ' L' + X(pts.length - 1).toFixed(1) + ' ' + (H - 2) + ' L' + X(0).toFixed(1) + ' ' + (H - 2) + ' Z';
    const iMax = vs.indexOf(mx), iMin = vs.indexOf(mn), last = pts.length - 1;
    const avg = Math.round(vs.reduce((a, b) => a + b, 0) / vs.length);
    const half = Math.floor(vs.length / 2), a1 = vs.slice(0, half), a2 = vs.slice(half);
    const m1 = a1.reduce((a, b) => a + b, 0) / Math.max(1, a1.length), m2 = a2.reduce((a, b) => a + b, 0) / Math.max(1, a2.length);
    const tr = m1 ? Math.round((m2 - m1) / m1 * 100) : 0;
    /* نشانه‌ها بیرون از SVG کشیده می‌شوند تا با کش آمدن نمودار، دایره بیضی و
       نوشته کج نشود؛ اگر نقطه بالای نمودار است، برچسب زیرش می‌نشیند */
    const marks = [];
    const dot = (i, cls, t) => {
      const x = Math.max(4, Math.min(96, X(i) / W * 100)), y = Y(vs[i]) / H * 100;
      marks.push('<span class="rs-mk ' + cls + (y < 26 ? ' dn' : '') + '" style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%"><i></i><b>' + t + '</b></span>');
      return '';
    };
    return {key:'trend', h: '<div class="rs-h"><span class="rs-tag">روند ۳۰ روز</span><h2>' + rsCU(avg) + ' <small>میانگین نفرات روزانه</small></h2>'
        + '<div class="rs-mvs"><span class="' + (tr >= 0 ? 'up' : 'dn') + '">' + (tr >= 0 ? '▲ ' : '▼ ') + toFa(Math.abs(tr)) + '٪ نیمهٔ دوم نسبت به نیمهٔ اول</span></div></div>'
      + '<div class="rs-trend"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" dir="ltr">'
      + '<defs><linearGradient id="rsTg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fa8d3" stop-opacity=".55"/><stop offset="1" stop-color="#5fa8d3" stop-opacity="0"/></linearGradient></defs>'
      + '<line x1="0" x2="' + W + '" y1="' + Y(avg).toFixed(1) + '" y2="' + Y(avg).toFixed(1) + '" class="rs-avg"/>'
      + '<path d="' + area + '" class="rs-ar" fill="url(#rsTg)"/><path d="' + line + '" class="rs-ln" pathLength="1"/>'
      + dot(iMax, 'mx', 'بیشینه ' + toFa(mx)) + (iMin !== iMax ? dot(iMin, 'mn', 'کمینه ' + toFa(mn)) : '') + (last !== iMax && last !== iMin ? dot(last, 'ls', toFa(vs[last])) : '')
      + '</svg><div class="rs-mks" dir="ltr">' + marks.join('') + '</div><div class="rs-tx" dir="ltr"><span>' + esc(taskDate(pts[0].d) || toFa(pts[0].d)) + '</span><span>' + esc(taskDate(pts[last].d) || toFa(pts[last].d)) + '</span></div></div>'
      + '<p class="rs-note">خط‌چین، میانگین سی روز است؛ روزهای بدون گزارش حذف شده‌اند.</p>'};
  }
  /* پراکندگی نیرو در کارگاه: هر محل یک کاشی، اندازه و رنگ به نسبت نفرات */
  function rsZoneSlide(rows){
    const m = new Map();
    (rows || []).forEach(r => { const v = ktMen(r); if(!v) return; const z = String(pick(r,F.zone) || '').trim() || 'محل ثبت نشده'; m.set(z, (m.get(z) || 0) + v); });
    const L = Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
    if(L.length < 2) return null;
    const top = L.slice(0, 11), rest = L.slice(11).reduce((t, x) => t + x[1], 0);
    if(rest) top.push(['سایر محل‌ها', rest]);
    const tot = L.reduce((t, x) => t + x[1], 0), mx = top[0][1];
    return {key:'zones', h: '<div class="rs-h"><span class="rs-tag">پراکندگی نیرو در کارگاه</span><h2>' + rsCU(L.length) + ' <small>جبههٔ کاری فعال</small></h2></div>'
      + '<div class="rs-zn">' + top.map((x, j) => '<div class="rs-z" style="--g:' + x[1] + ';--t:' + (0.25 + 0.75 * x[1] / mx).toFixed(2) + ';--j:' + j + '">'
          + '<b>' + rsCU(x[1]) + '</b><span>' + esc(x[0]) + '</span><u>' + toFa(Math.round(x[1] / tot * 100)) + '٪</u></div>').join('') + '</div>'
      + '<p class="rs-note">پرنیروترین محل: ' + esc(L[0][0]) + ' با ' + toFa(L[0][1]) + ' نفر.</p>'};
  }
  /* پراکندگی نیرو در طبقات در نمایش: طبقه‌ها از زیرزمین تا بام، هر طبقه نواری به نسبت
     نفرات که از پایین به بالا یکی‌یکی روشن می‌شود؛ پرکارترین طبقه می‌درخشد */
  function rsBldSlide(rows){
    if(typeof BUILDING === 'undefined' || typeof floorKeysOf !== 'function') return null;
    const per = new Map(); let tot = 0, mapped = 0;
    (rows || []).forEach(r => {
      const m = ktMen(r); if(!m) return; tot += m;
      const ks = floorKeysOf(pick(r,F.zone)); if(!ks.length) return; mapped += m;
      ks.forEach(k => per.set(k, (per.get(k) || 0) + m / ks.length));
    });
    const act = BUILDING.filter(f => Math.round(per.get(f.key) || 0) > 0);
    if(act.length < 2) return null;
    const mx = Math.max(...BUILDING.map(f => per.get(f.key) || 0));
    const peak = BUILDING.reduce((a, f) => (per.get(f.key) || 0) > (per.get(a.key) || 0) ? f : a, BUILDING[0]);
    const N = BUILDING.length;
    const fl = BUILDING.map((f, i) => {
      const v = Math.round(per.get(f.key) || 0);
      const w = v ? Math.max(4, Math.round((per.get(f.key) / mx) * 100)) : 0;
      return '<div class="rs-fl' + (v ? ' on' : '') + (f === peak ? ' peak' : '') + (f.kind === 'base' ? ' base' : '') + '" style="--d:' + (N - i) + ';--w:' + w + '%">'
        + '<span class="rs-fn">' + esc(f.label.replace('طبقهٔ ', '')) + '</span><span class="rs-fb"><i></i></span><b>' + (v ? toFa(v) : '') + '</b></div>';
    }).join('');
    return {key:'bld', h: '<div class="rs-h"><span class="rs-tag">پراکندگی نیرو در طبقات</span><h2>' + rsCU(act.length) + ' <small>طبقهٔ فعال · پرکارترین ' + esc(peak.label) + '</small></h2></div>'
      + '<div class="rs-bld"><div class="rs-roof"></div>' + fl + '</div>'
      + (tot > mapped ? '<p class="rs-note">' + toFa(Math.round(tot - mapped)) + ' نفر در محل‌هایی بیرون از تفکیک طبقات کار کرده‌اند.</p>' : '')};
  }
  /* قراردادها: تعداد، جمع مبلغ، پرداخت‌شده، مانده؛ و بزرگ‌ترین قراردادها با درصد پرداخت و مرحله */
  /* قراردادها، هم‌شکل اسلاید مطالبات ولی بر پایهٔ وضعیت (بی‌پرداخت):
     دونات چندرنگ سهم هر وضعیت، کادرهای شمارش، نمودار میله‌ای وضعیت‌ها و
     فهرست قراردادها با وضعیت فعلی */
  function rsContractSlide(cs){
    if(!cs.length) return null;
    const amtOf = r => moneyNum(pick(r,AD.cAmount));
    const stOf = r => String(effectiveReview(r) || pick(r,AD.review) || '') || 'در حال تنظیم';
    const grp = v => /رد/.test(v) ? 'rj' : (/تای?ی?ید شده|تأیید شده/.test(v) ? 'ok' : (/کارفرما/.test(v) ? 'cl' : (/پیمانکار/.test(v) ? 'pe' : (/داخلی/.test(v) ? 'in' : 'dr'))));
    const G = {dr:['در حال تنظیم','#8fa3b8'], in:['بررسی داخلی','#5fa8d3'], pe:['نزد پیمانکار','#f0b35a'], cl:['نزد کارفرما','#b39ddb'], ok:['تأیید شده','#5fc08a'], rj:['رد شده','#ec7b7b']};
    const cnt = {}; cs.forEach(r => { const g = grp(stOf(r)); cnt[g] = (cnt[g] || 0) + 1; });
    const order = ['dr','in','pe','cl','ok','rj'].filter(g => cnt[g]);
    let acc = 0;
    const cone = order.map(g => { const a0 = acc; acc += cnt[g] / cs.length * 100; return G[g][1] + ' ' + a0.toFixed(2) + '% ' + acc.toFixed(2) + '%'; }).join(', ');
    const ok = cnt.ok || 0;
    const k = (v, l, c) => '<div class="rs-k"><b style="color:' + c + '">' + v + '</b><u>' + l + '</u></div>';
    const tot = cs.reduce((t, r) => t + amtOf(r), 0);
    const L = cs.slice().sort((a, b) => amtOf(b) - amtOf(a)).slice(0, 4);
    const bars = order.map((g, j) => '<div class="rs-bar" style="--j:' + j + '"><span class="rs-bn">' + G[g][0] + '</span><span class="rs-bt"><i style="--w:' + Math.max(4, Math.round(cnt[g] / cs.length * 100)) + '%;background:' + G[g][1] + '"></i></span><b>' + toFa(cnt[g]) + '</b></div>').join('');
    return {key:'ctr2', h: '<div class="rs-h"><span class="rs-tag">قراردادها</span><h2>' + rsCU(cs.length) + ' <small>قرارداد' + (tot ? ' · ' + esc(arToman(tot)) + ' تومان' : '') + '</small></h2></div>'
      + '<div class="rs-two"><div class="rs-ring rs-mix" style="background:conic-gradient(' + cone + ')"><span><b>' + toFa(Math.round(ok / cs.length * 100)) + '٪</b><u>تأیید شده</u></span></div>'
      + '<div class="rs-ks v">' + k(rsCU(cs.length - ok - (cnt.rj || 0)), 'در جریان', '#5fa8d3') + k(rsCU(cnt.cl || 0), 'نزد کارفرما', '#b39ddb') + k(rsCU(ok), 'تأیید شده', '#5fc08a') + '</div></div>'
      + '<div class="rs-bars">' + bars + '</div>'
      + '<div class="rs-sts"><span class="rs-stc">بزرگ‌ترین قراردادها و وضعیتشان</span>' + L.map((r, j) => {
          const v = stOf(r), g = grp(v);
          return '<div class="rs-st ct" style="--j:' + j + ';--sc:' + G[g][1] + '"><span class="rs-stn"><b>' + esc(admParty('contract', r) || pick(r,AD.cTitle) || '—') + '</b>'
            + '<small>' + (pick(r,AD.cNo) ? esc(toFa(pick(r,AD.cNo))) + ' · ' : '') + esc(String(pick(r,AD.cTitle) || '').slice(0, 40)) + '</small></span>'
            + '<span class="rs-sta">' + (amtOf(r) ? '<b>' + esc(arToman(amtOf(r))) + '</b>' : '') + '<i>' + esc(v) + '</i></span></div>';
        }).join('') + '</div>'};
  }
  function rsCount(sec){
    if(!sec) return;
    const red = matchMedia('(prefers-reduced-motion: reduce)').matches;
    sec.querySelectorAll('[data-cu]').forEach(el => {
      const to = +el.dataset.cu, from = +el.dataset.c0 || 0;
      if(red || to === from){ el.textContent = toFa(to); return; }
      const t0 = performance.now(), dur = 1100 + Math.min(600, Math.abs(to - from) * 8);
      const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = toFa(Math.round(from + (to - from) * e)); if(k < 1 && document.body.contains(el)) requestAnimationFrame(step); };
      el.textContent = toFa(from); requestAnimationFrame(step);
    });
  }
  /* ====== خلاصهٔ ماهانه و سالانه ======
     همان اسلایدها برای یک بازه: نفر-روز، میانگین روزانه، روند (روزهای ماه یا ماه‌های سال)،
     پیمانکاران، تخصص‌ها و محل‌ها، موانع بازه؛ کارها و مالی همان وضعیت امروزند. */
  const RS_MON = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
  async function rsPeriodData(day, per){
    const D = await rsData(day);
    let R = {dates: [], rows: [], issues: []}, PR = null;
    try{ const x = await fetchRange(D.today, per); R = {dates: x.dates, rows: per === 'month' ? await withBalanceRows(x.rows, x.dates) : x.rows, issues: x.issues || []}; }catch(e){}
    if(per === 'month'){ try{ const x = await fetchRange(normDate(faAddDays(toFa(D.today), -30)), 'month'); PR = {rows: await withBalanceRows(x.rows, x.dates)}; }catch(e){} }
    return Object.assign(D, {per, R, PR});
  }
  function rsPeriodSlides(D){
    const per = D.per, A = ktAgg(D.R.rows), PA = D.PR ? ktAgg(D.PR.rows) : null;
    const lbl = per === 'year' ? 'سالانه' : 'ماهانه', span = per === 'year' ? '۱۲ ماه اخیر' : '۳۰ روز اخیر';
    const proj = (document.getElementById('projectName') || {}).value || 'پروژه';
    const k = (v, l, extra) => '<div class="rs-k"><b>' + v + '</b><u>' + l + '</u>' + (extra || '') + '</div>';
    const avg = A.avg(A.men), pavg = PA ? PA.avg(PA.men) : 0;
    const dd = pavg ? Math.round((avg - pavg) / pavg * 100) : null;
    const dEm = dd == null ? '' : '<em class="' + (dd >= 0 ? 'up' : 'dn') + '">' + (dd >= 0 ? '▲ ' : '▼ ') + toFa(Math.abs(dd)) + '٪ نسبت به ماه قبل</em>';
    const ds = D.R.dates || [], d0 = ds[0] ? toFa(ds[0]) : '', d1 = toFa(D.today);
    /* روند: ماه = هر روز یک ستون؛ سال = هر ماه یک ستون (میانگین روزانهٔ آن ماه) */
    let bars = [];
    if(per === 'year'){
      const mm = new Map();
      ds.forEach(d => { const p = toEn(String(d)).split('/'); const key = p[0] + '/' + p[1]; const v = A.byDay.get(dayKey(d)) || 0; const o = mm.get(key) || {t: 0, n: 0, m: +p[1]}; o.t += v; if(v) o.n++; mm.set(key, o); });
      bars = Array.from(mm.values()).map(o => ({v: o.n ? Math.round(o.t / o.n) : 0, l: RS_MON[o.m - 1] || ''}));
    } else bars = ds.map(d => ({v: A.byDay.get(dayKey(d)) || 0, l: toFa(String(toEn(String(d))).slice(8))}));
    const mxv = Math.max(1, ...bars.map(b => b.v));
    const ctr = Array.from(A.ctr.values()).sort((a, b) => b.v - a.v).map(x => [x.n, x.v]);
    const sk = new Map(), zn = new Map();
    D.R.rows.forEach(r0 => { const m = ktMen(r0); if(!m) return; const s0 = rowSkillLbl(r0); sk.set(s0, (sk.get(s0) || 0) + m);
      let z = String(pick(r0,F.zone) || '').trim(); try{ const ks = floorKeysOf(z) || []; if(ks.length === 1){ const fl = (spFloors() || []).find(f => f.key === ks[0]); if(fl) z = fl.label; } }catch(e){} if(z) zn.set(z, (zn.get(z) || 0) + m); });
    const iss = (typeof dedupeIssues === 'function' ? dedupeIssues(D.R.issues || []) : (D.R.issues || []));
    const byW = new Map(); iss.forEach(r0 => { const w = String(pick(r0,I.who) || '').trim() || 'بدون پیمانکار'; byW.set(w, (byW.get(w) || 0) + 1); });
    const peak = bars.reduce((b, x) => x.v > b.v ? x : b, {v: 0, l: ''});
    const S = [];
    S.push({key:'cover', h: '<div class="rs-cover"><span class="rs-tag">خلاصه گزارش ' + lbl + '</span><h1>' + esc(proj) + '</h1><p>' + esc(d0 ? d0 + ' تا ' + d1 : span) + '</p>'
      + '<div class="rs-ks">' + k(rsCU(A.men), 'نفر-روز کار') + k(rsCU(avg), 'میانگین نفرات روزانه', dEm) + k(rsCU(A.days), 'روز گزارش‌شده') + k(rsCU(A.ctr.size), 'پیمانکار فعال') + '</div></div>'});
    S.push({key:'men', h: '<div class="rs-h"><span class="rs-tag">روند نیرو (' + span + ')</span><h2>' + rsCU(avg) + ' <small>نفر میانگین روزانه</small></h2></div>'
      + '<div class="rs-ks v">' + k(toFa(peak.v), 'بیشترین' + (peak.l ? ' · ' + esc(peak.l) : '')) + k(toFa(A.am), 'نفر-روز امانی') + k(toFa(A.pe), 'نفر-روز پیمانی') + '</div>'
      + (bars.length ? '<div class="rs-spark rs-spk2' + (per === 'year' ? ' yr' : '') + '" dir="ltr">' + bars.map((b, j) => '<i style="--h:' + Math.max(3, Math.round(b.v / mxv * 100)) + '%;--j:' + Math.min(j, 30) + '"' + (b.v ? '' : ' class="z"') + '>' + (per === 'year' || b.v === peak.v ? '<u>' + toFa(b.v) + '</u>' : '') + '<s>' + esc(b.l) + '</s></i>').join('') + '</div>' : '')});
    if(ctr.length) S.push({key:'ctr', h: '<div class="rs-h"><span class="rs-tag">پیمانکاران</span><h2>' + toFa(A.ctr.size) + ' <small>پیمانکار · نفر-روز</small></h2></div>' + rsBars(ctr, 8)});
    S.push({key:'skz', h: '<div class="rs-h"><span class="rs-tag">تخصص‌ها و محل‌ها</span><h2>کجا و چه کاری <small>نفر-روز</small></h2></div>'
      + '<div class="rs-cols"><div>' + rsBars(Array.from(sk.entries()).sort((a, b) => b[1] - a[1]), 6, 'sm') + '</div><div>' + rsBars(Array.from(zn.entries()).sort((a, b) => b[1] - a[1]), 6, 'sm') + '</div></div>'});
    /* کارها، مالی و قراردادها: همان اسلایدهای وضعیت امروز */
    try{ rsSlides(D).filter(x => ['tasks', 'fin', 'contract', 'ct'].indexOf(x.key) !== -1 || /^ct/.test(x.key)).forEach(x => S.push(x)); }catch(e){}
    S.push({key:'iss', h: '<div class="rs-h"><span class="rs-tag">موانع (' + span + ')</span><h2>' + toFa(iss.length) + ' <small>مانع</small></h2></div>'
      + (iss.length ? rsBars(Array.from(byW.entries()).sort((a, b) => b[1] - a[1]), 6, 'bad') : '<p class="rs-p">در این بازه مانعی ثبت نشده است.</p>')});
    const tips = [];
    if(dd != null) tips.push(['نیروی کارگاه', 'میانگین روزانه ' + toFa(avg) + ' نفر؛ ' + (dd >= 0 ? toFa(dd) + '٪ بیشتر' : toFa(-dd) + '٪ کمتر') + ' از ماه قبل.', dd >= 0 ? 'ok' : 'warn']);
    if(ctr.length) tips.push(['پیمانکار اصلی', esc(ctr[0][0]) + ' با ' + toFa(ctr[0][1]) + ' نفر-روز بیشترین سهم را داشته (' + toFa(A.men ? Math.round(ctr[0][1] / A.men * 100) : 0) + '٪).', 'ok']);
    if(ds.length && A.days < ds.length * .6) tips.push(['گزارش‌دهی', 'فقط برای ' + toFa(A.days) + ' روز از ' + toFa(ds.length) + ' روز گزارش ثبت شده است.', 'warn']);
    if(iss.length) tips.push(['موانع', toFa(iss.length) + ' مانع در این بازه' + (byW.size ? '؛ بیشترین مربوط به ' + esc(Array.from(byW.entries()).sort((a, b) => b[1] - a[1])[0][0]) : '') + '.', 'warn']);
    if(!tips.length) tips.push(['وضعیت', 'نکتهٔ نگران‌کننده‌ای در این بازه دیده نشد.', 'ok']);
    S.push({key:'tips', h: '<div class="rs-h"><span class="rs-tag">نکته‌های کلیدی</span><h2>جمع‌بندی ' + lbl + '</h2></div>'
      + '<div class="rs-tips">' + tips.map((t, j) => '<div class="rs-tip ' + t[2] + '" style="--j:' + j + '"><i></i><span><b>' + esc(t[0]) + '</b>' + t[1] + '</span></div>').join('') + '</div>'
      + '<div class="rs-cta"><button type="button" class="rs-go" data-rsgo="daily|' + (per === 'year' ? 'year' : 'month') + '">گزارش کامل ' + lbl + '</button></div>'});
    return S;
  }
  function rsSlides(D){
    const A = ktAgg(D.rowsT), P = ktAgg(D.prevT), WA = ktAgg(D.W.rows), PWA = ktAgg(D.PW.rows);
    const dlt = (a, b) => { const d = a - b; return d ? '<em class="' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '▲ ' : '▼ ') + toFa(Math.abs(d)) + '</em>' : '<em>بی‌تغییر</em>'; };
    const proj = (document.getElementById('projectName') || {}).value || 'پروژه';
    const openT = D.tasks.filter(r => taskStatus(r).cls !== 'done');
    const doneT = D.tasks.length - openT.length;
    let crit = []; try{ crit = criticalList(D.tasks, {includeExec:true, ignoreMuted:true, noNudge:true}); }catch(e){}
    const now0 = new Date(); now0.setHours(0,0,0,0);
    const late = openT.filter(r => { const d = taskDue(r); return d && d < now0; }).length;
    const soon = openT.filter(r => { const d = taskDue(r); return d && d >= now0 && (d - now0) <= 7 * 86400000; }).length;
    const groups = new Map(); openT.forEach(r => { let g = ''; try{ g = taskGroupOf(r); }catch(e){} groups.set(g || 'سایر', (groups.get(g || 'سایر') || 0) + 1); });
    /* مالی */
    const st = stLive(D.admin.statements || []);
    let amt = 0, paid = 0, rest = 0, atCl = 0, maxDl = 0, maxWho = '';
    st.forEach(r => { const a = moneyNum(pick(r,AD.sAmount)), p = paidOf(r), done = isPaid(r); amt += a; paid += p; if(!done){ const rr = Math.max(a - p, 0); rest += rr; const cs = clientStart(r); if(rr && (cs || atClientNow(r))){ atCl++; const dl = cs ? daysSince(cs) : 0; if(dl > maxDl){ maxDl = dl; maxWho = pick(r,AD.sParty) || ''; } } } });
    const inRev = D.tasks.filter(r => r.__adm && taskStatus(r).cls !== 'done' && /بررسی/.test(String(pick(r.__admRow || r, AD.review) || ''))).length;
    /* موانع هفته */
    const iss = (typeof dedupeIssues === 'function' ? dedupeIssues(D.W.issues || []) : (D.W.issues || []));
    const byW = new Map(); iss.forEach(r => { const w = String(pick(r,I.who) || '').trim() || 'بدون پیمانکار'; byW.set(w, (byW.get(w) || 0) + 1); });
    const ctrW = Array.from(WA.ctr.values()).sort((a, b) => b.v - a.v).map(x => [x.n, WA.avg(x.v)]);
    const vals = (D.W.dates || []).map(d => WA.byDay.get(dayKey(d)) || 0), mxv = Math.max(1, ...vals);
    /* نکته‌های کلیدی */
    const tips = [];
    const wAvg = WA.avg(WA.men), pwAvg = PWA.avg(PWA.men);
    if(pwAvg) tips.push(['نیروی کارگاه', 'میانگین نفرات این هفته ' + toFa(wAvg) + ' نفر بوده؛ ' + (wAvg >= pwAvg ? toFa(Math.round((wAvg - pwAvg) / pwAvg * 100)) + '٪ بیشتر' : toFa(Math.round((pwAvg - wAvg) / pwAvg * 100)) + '٪ کمتر') + ' از هفتهٔ قبل.', wAvg >= pwAvg ? 'ok' : 'bad']);
    if(late) tips.push(['موعدها', toFa(late) + ' کار از موعدش گذشته و ' + toFa(soon) + ' کار تا یک هفته دیگر موعد دارد.', 'bad']);
    if(atCl) tips.push(['کارفرما', toFa(atCl) + ' صورت وضعیت نزد کارفرماست' + (maxDl ? '؛ قدیمی‌ترین ' + toFa(maxDl) + ' روز' + (maxWho ? ' (' + maxWho + ')' : '') : '') + '.', maxDl > 10 ? 'bad' : 'warn']);
    if(rest) tips.push(['مطالبات', esc(arToman(rest)) + ' تومان از صورت وضعیت‌ها هنوز پرداخت نشده.', 'warn']);
    if(iss.length) tips.push(['موانع', toFa(iss.length) + ' مانع در هفتهٔ اخیر ثبت شده' + (byW.size ? '؛ بیشترین مربوط به ' + Array.from(byW.entries()).sort((a, b) => b[1] - a[1])[0][0] : '') + '.', 'warn']);
    if(crit.length) tips.push(['بحرانی‌ها', toFa(crit.length) + ' مورد بحرانی نیاز به پیگیری دارد.', 'bad']);
    if(!tips.length) tips.push(['وضعیت', 'نکتهٔ نگران‌کننده‌ای در داده‌های اخیر دیده نشد.', 'ok']);
    const k = (v, l, extra) => '<div class="rs-k"><b>' + v + '</b><u>' + l + '</u>' + (extra || '') + '</div>';
    const S = [];
    S.push({key:'cover', h: '<div class="rs-cover"><span class="rs-tag">خلاصه گزارش پروژه</span><h1>' + esc(proj) + '</h1><p>' + esc(taskDate(D.today) || toFa(D.today)) + '</p>'
      + '<div class="rs-ks">' + k(rsCU(A.men, P.men), 'نفر ' + (D.today === todayShamsi() ? 'امروز' : 'در این روز') + ' در کارگاه', P.men ? dlt(A.men, P.men) : '') + k(rsCU(openT.length), 'کار باز') + k(rsCU(crit.length), 'مورد بحرانی') + '</div></div>'});
    S.push({key:'men', h: '<div class="rs-h"><span class="rs-tag">نیروی کارگاه</span><h2>' + rsCU(A.men || wAvg, P.men) + ' <small>نفر ' + (A.men ? (D.today === todayShamsi() ? 'امروز' : 'در این روز') : 'میانگین هفته') + '</small></h2></div>'
      /* دونات سهم دو نیرو: وسطش کل نفرات، دور آن سهم امانی و پیمانی با درصد */
      + '<div class="rs-two"><div class="rs-dwrap"><div class="rs-donut" style="--a:' + (A.men ? Math.round(A.am / A.men * 100) : 0) + '"><span><b>' + toFa(A.men) + '</b><u>نفر کل</u></span></div>'
      +   '<div class="rs-leg"><span class="am"><i></i>امانی ' + toFa(A.men ? Math.round(A.am / A.men * 100) : 0) + '٪</span><span class="pe"><i></i>پیمانی ' + toFa(A.men ? 100 - Math.round(A.am / A.men * 100) : 0) + '٪</span></div></div>'
      + '<div class="rs-ks v">' + k(toFa(A.am), '<i class="rs-dot am"></i>نیروی امانی', P.men ? dlt(A.am, P.am) : '') + k(toFa(A.pe), '<i class="rs-dot pe"></i>نیروی پیمانی', P.men ? dlt(A.pe, P.pe) : '') + k(toFa(wAvg), 'میانگین هفته', pwAvg ? dlt(wAvg, pwAvg) : '') + '</div></div>'
      + (vals.length ? '<div class="rs-spark" dir="ltr">' + vals.map((v, j) => '<i style="--h:' + Math.max(4, Math.round(v / mxv * 100)) + '%;--j:' + j + '"><u>' + toFa(v) + '</u></i>').join('') + '</div>' : '')});
    S.push(rsMoveSlide(A, P, ctrW));
    const tr = rsTrendSlide(D); if(tr) S.push(tr);
    /* پراکندگی نیرو در طبقات؛ اگر محل‌ها به طبقه نگاشته نشدند، کاشی‌های محل */
    const bl = rsBldSlide(D.rowsT); if(bl) S.push(bl);
    else { const zn = rsZoneSlide(D.rowsT); if(zn) S.push(zn); }
    S.push({key:'tasks', h: '<div class="rs-h"><span class="rs-tag">کارهای پروژه</span><h2>' + toFa(openT.length) + ' <small>کار باز</small></h2></div>'
      + '<div class="rs-two">' + rsRing(D.tasks.length ? doneT / D.tasks.length * 100 : 0, 'انجام‌شده', '#5fc08a')
      + '<div class="rs-ks v">' + k(toFa(late), 'گذشته از موعد') + k(toFa(soon), 'موعد تا ۷ روز') + k(toFa(crit.length), 'بحرانی') + '</div></div>'
      + (groups.size ? rsBars(Array.from(groups.entries()).sort((a, b) => b[1] - a[1]), 5, 'sm') : '')
      + (crit.length ? '<div class="rs-list">' + crit.slice(0, 3).map((x, j) => '<div class="rs-li" style="--j:' + j + '"><b>' + esc(x.title) + '</b><small>' + esc(x.who || '') + ' · ' + esc(x.why || '') + '</small></div>').join('') + '</div>' : '')});
    S.push({key:'fin', h: '<div class="rs-h"><span class="rs-tag">مطالبات و دفتر فنی</span><h2>' + esc(arToman(rest)) + ' <small>تومان مطالبات</small></h2></div>'
      + '<div class="rs-two">' + rsRing(amt ? paid / amt * 100 : 0, 'پرداخت‌شده', '#5fa8d3')
      + '<div class="rs-ks v">' + k(toFa(st.length), 'صورت وضعیت') + k(toFa(atCl), 'نزد کارفرما', maxDl ? '<em class="dn">قدیمی‌ترین ' + toFa(maxDl) + ' روز</em>' : '') + k(toFa(inRev), 'در بررسی') + '</div></div>'
      + '<div class="rs-mny three"><span><u>جمع صورت وضعیت‌ها</u><b>' + esc(arToman(amt)) + '</b></span><span><u>پرداخت‌شده</u><b>' + esc(arToman(paid)) + '</b></span><span class="due"><u>مطالبات</u><b>' + esc(arToman(rest)) + '</b></span></div>'
      + (function(){
          /* بیشترین مطالبهٔ پرداخت‌نشده: پیمانکار، شماره، مانده و جایی که الان هست */
          const L = st.filter(r => !isPaid(r)).map(r => ({r, rest: Math.max(moneyNum(pick(r,AD.sAmount)) - paidOf(r), 0)}))
            .filter(x => x.rest > 0).sort((a, b) => b.rest - a.rest).slice(0, 4);
          if(!L.length) return '';
          return '<div class="rs-sts"><span class="rs-stc">بیشترین مطالبات پرداخت‌نشده</span>' + L.map(({r, rest: rr}, j) => {
            const done = isPaid(r), rv = String(effectiveReview(r) || '') || 'ثبت اولیه';
            const cls = done ? 'ok' : (atClientNow(r) ? 'cl' : 'in');
            return '<div class="rs-st ' + cls + '" style="--j:' + j + '"><span class="rs-stn"><b>' + esc(pick(r,AD.sParty) || pick(r,AD.sName) || '—') + '</b>'
              + '<small>' + (pick(r,AD.sNo) ? 'شمارهٔ ' + esc(toFa(pick(r,AD.sNo))) + ' · ' : '') + esc(admDate(admSentDate('statement', r) || pick(r,AD.date) || '') || '') + '</small></span>'
              + '<span class="rs-sta"><b>' + esc(arToman(rr)) + '</b><i>' + esc(done ? 'پرداخت شده' : rv) + '</i></span></div>';
          }).join('') + '</div>';
        })()});
    { const cs = rsContractSlide(D.admin.contracts || []); if(cs) S.push(cs); }
    S.push({key:'iss', h: '<div class="rs-h"><span class="rs-tag">موانع هفته</span><h2>' + toFa(iss.length) + ' <small>مانع</small></h2></div>'
      + (iss.length ? rsBars(Array.from(byW.entries()).sort((a, b) => b[1] - a[1]), 5, 'bad')
        + '<div class="rs-list">' + iss.slice(0, 3).map((r, j) => '<div class="rs-li bad" style="--j:' + j + '"><b>' + esc(pick(r,I.text) || '—') + '</b><small>' + [pick(r,I.zone), pick(r,I.who)].filter(Boolean).map(esc).join(' · ') + '</small></div>').join('') + '</div>'
        : '<p class="rs-p">در هفتهٔ اخیر مانعی ثبت نشده است.</p>')});
    S.push({key:'tips', h: '<div class="rs-h"><span class="rs-tag">نکته‌های کلیدی</span><h2>جمع‌بندی</h2></div>'
      + '<div class="rs-tips">' + tips.map((t, j) => '<div class="rs-tip ' + t[2] + '" style="--j:' + j + '"><i></i><span><b>' + esc(t[0]) + '</b>' + t[1] + '</span></div>').join('') + '</div>'
      + '<div class="rs-cta"><button type="button" class="rs-go" data-rsgo="daily|week">گزارش کامل هفتگی</button><button type="button" class="rs-alt" data-rsgo="hr|day">نیروی انسانی</button></div>'});
    return S;
  }
  const RS_CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>';
  function rsDateLabel(d){
    const t = todayShamsi();
    return (d === t ? 'امروز · ' : d === prevDay(t) ? 'دیروز · ' : '') + (taskDate(d) || toFa(d));
  }
  async function openReportShow(day){
    if(!can('rep.show')) return;
    document.querySelectorAll('.rs').forEach(x => x.remove());
    rsState.day = normDate(day) || todayShamsi();
    const w = document.createElement('div');
    w.className = 'rs';
    w.innerHTML = '<div class="ix-bg"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>'
      + '<div class="rs-top"><div class="rs-prog"></div>'
      + '<div class="rs-per">' + [['day','روز'],['month','ماه'],['year','سال']].map(x => '<button type="button" data-rsper="' + x[0] + '"' + (rsState.per === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>').join('') + '</div>'
      + '<button type="button" class="rs-date" data-rsdate="1">' + RS_CAL + '<span></span></button>'
      + '<button type="button" class="rs-ic" data-rsplay="1" aria-label="توقف">' + RS_I.pause + '</button><button type="button" class="rs-ic" data-rsx="1" aria-label="بستن">' + RS_I.x + '</button>'
      + '<div class="rs-dpop" hidden><div class="rs-dnav"><button type="button" data-rsday="-1" aria-label="روز قبل">' + RS_I.pv + '</button><b></b><button type="button" data-rsday="1" aria-label="روز بعد">' + RS_I.nx + '</button></div>'
      +   '<div class="rs-dq"><button type="button" data-rsq="0">امروز</button><button type="button" data-rsq="1">دیروز</button><button type="button" data-rsq="7">هفتهٔ پیش</button><button type="button" data-rsq="30">ماه پیش</button></div>'
      +   '<label class="rs-din"><span>یا تاریخ دلخواه</span><input type="text" class="date-in" id="rsDateIn" inputmode="numeric" placeholder="۱۴۰۵/۰۷/۰۱"></label></div>'
      + '</div>'
      + '<div class="rs-stage"></div>'
      + '<div class="rs-nav"><button type="button" class="rs-arr" data-rsd="-1" aria-label="قبلی">' + RS_I.pv + '</button><span class="rs-count"></span><button type="button" class="rs-arr nx" data-rsd="1" aria-label="بعدی">' + RS_I.nx + '</button></div>';
    document.body.appendChild(w);
    document.body.style.overflow = 'hidden';
    await rsLoad(rsState.day, true);
  }
  async function rsLoad(day, first){
    const w = document.querySelector('.rs'); if(!w) return;
    const t = todayShamsi();
    day = normDate(day) || t;
    if(faToDate(day) && faToDate(t) && faToDate(day) > faToDate(t)) day = t;
    rsState.day = day;
    const keep = first ? 0 : rsState.i;
    clearTimeout(rsState.timer);
    w.querySelector('.rs-date span').textContent = (rsState.per === 'month' ? 'ماهانه تا ' : rsState.per === 'year' ? 'سالانه تا ' : '') + rsDateLabel(day);
    w.querySelectorAll('[data-rsper]').forEach(b => b.classList.toggle('on', b.dataset.rsper === rsState.per));
    const pb = w.querySelector('.rs-dnav b'); if(pb) pb.textContent = taskDate(day) || toFa(day);
    const nx = w.querySelector('[data-rsday="1"]'); if(nx) nx.disabled = day === t;
    w.querySelector('.rs-stage').innerHTML = '<div class="rs-load"><i></i><i></i><i></i><span>در حال آماده‌سازی گزارش ' + esc(rsDateLabel(day)) + '…</span></div>';
    const tk = (rsState.tk = (rsState.tk || 0) + 1);
    let S = [];
    try{ S = rsState.per === 'day' ? rsSlides(await rsData(day)) : rsPeriodSlides(await rsPeriodData(day, rsState.per)); }catch(e){ S = [{key:'err', h:'<div class="rs-h"><h2>گزارش آماده نشد</h2><p class="rs-p">اتصال را بررسی کنید و دوباره امتحان کنید.</p></div>'}]; }
    if(!document.body.contains(w) || tk !== rsState.tk) return;
    w.querySelector('.rs-stage').innerHTML = S.map((s, i) => '<section class="rs-s rsk-' + s.key + '" data-rsi="' + i + '">' + s.h + '</section>').join('');
    w.querySelector('.rs-prog').innerHTML = S.map((s, i) => '<button type="button" data-rsj="' + i + '"><b></b></button>').join('');
    rsState.n = S.length;
    if(first) rsState.play = true;
    rsState.i = -1;
    rsGo(Math.min(keep, S.length - 1));
  }
  function rsGo(i, back){
    const w = document.querySelector('.rs'); if(!w) return;
    i = Math.max(0, Math.min(rsState.n - 1, i));
    const prev = rsState.i;
    rsState.i = i;
    w.querySelectorAll('.rs-s').forEach(s => { const k = +s.dataset.rsi; s.classList.remove('on', 'back'); if(k === i){ s.classList.add('on'); if(back || i < prev) s.classList.add('back'); } });
    w.querySelectorAll('.rs-prog button').forEach((b, k) => { b.classList.toggle('done', k < i); b.classList.toggle('on', k === i); b.style.setProperty('--dur', rsState.dur + 'ms'); b.classList.toggle('paused', !rsState.play); });
    w.querySelector('.rs-count').textContent = toFa(i + 1) + ' / ' + toFa(rsState.n);
    w.classList.toggle('first', i === 0); w.classList.toggle('last', i === rsState.n - 1);
    rsCount(w.querySelector('.rs-s.on'));
    clearTimeout(rsState.timer);
    if(rsState.play && i < rsState.n - 1) rsState.timer = setTimeout(() => rsGo(rsState.i + 1), rsState.dur);
  }
  function rsClose(){
    clearTimeout(rsState.timer);
    const w = document.querySelector('.rs'); if(!w) return;
    w.classList.add('bye'); document.body.style.overflow = '';
    setTimeout(() => w.remove(), 350);
  }
  document.addEventListener('click', e => {
    const t = e.target; if(!t.closest) return;
    const op = t.closest('[data-rsopen]'); if(op){ e.preventDefault(); openReportShow(); return; }
    if(!t.closest('.rs')) return;
    if(t.closest('[data-rsx]')){ rsClose(); return; }
    const dp = t.closest('.rs').querySelector('.rs-dpop');
    if(t.closest('[data-rsdate]')){
      dp.hidden = !dp.hidden;
      /* هنگام انتخاب تاریخ، نمایش خودکار متوقف می‌شود */
      if(!dp.hidden){ rsState.play = false; const pl0 = t.closest('.rs').querySelector('[data-rsplay]'); if(pl0) pl0.innerHTML = RS_I.play; rsGo(rsState.i); }
      return;
    }
    const sp = t.closest('[data-rsper]');
    if(sp){ if(rsState.per !== sp.dataset.rsper){ rsState.per = sp.dataset.rsper; rsLoad(rsState.day, true); } return; }
    const sd = t.closest('[data-rsday]');
    if(sd){ rsLoad(normDate(faAddDays(toFa(rsState.day), +sd.dataset.rsday))); return; }
    const sq = t.closest('[data-rsq]');
    if(sq){ dp.hidden = true; rsLoad(+sq.dataset.rsq ? normDate(faAddDays(toFa(todayShamsi()), -sq.dataset.rsq)) : todayShamsi()); return; }
    if(dp && !dp.hidden && !t.closest('.rs-dpop')) dp.hidden = true;
    const d = t.closest('[data-rsd]'); if(d){ rsGo(rsState.i + parseInt(d.dataset.rsd, 10), +d.dataset.rsd < 0); return; }
    const j = t.closest('[data-rsj]'); if(j){ rsGo(+j.dataset.rsj); return; }
    const pl = t.closest('[data-rsplay]');
    if(pl){ rsState.play = !rsState.play; pl.innerHTML = rsState.play ? RS_I.pause : RS_I.play; rsGo(rsState.i); return; }
    const g = t.closest('[data-rsgo]');
    if(g){ rsClose(); const pm = document.getElementById('profileModal'); if(pm) pm.hidden = true;
      const [kind, rng] = g.dataset.rsgo.split('|'); switchTab('view');
      const kc = document.querySelector('#viewKindCaps .kcap[data-kind="' + kind + '"]'); if(kc) kc.click();
      if(rng && rng !== 'day') setTimeout(() => { const rc = document.querySelector('#rangeCaps .kcap[data-range="' + rng + '"]'); if(rc) rc.click(); }, 300); }
  });
  document.addEventListener('change', e => {
    if(e.target && e.target.id === 'rsDateIn' && normDate(e.target.value)){
      const dp = document.querySelector('.rs .rs-dpop'); if(dp) dp.hidden = true;
      rsLoad(normDate(e.target.value)); e.target.value = '';
    }
  });
  document.addEventListener('keydown', e => {
    if(!document.querySelector('.rs')) return;
    if(e.target && e.target.id === 'rsDateIn') return;
    if(e.key === 'Escape') rsClose();
    else if(e.key === 'ArrowLeft') rsGo(rsState.i + 1);
    else if(e.key === 'ArrowRight') rsGo(rsState.i - 1, true);
  });
  (function(){
    let x0 = null;
    document.addEventListener('touchstart', e => { if(e.target.closest && e.target.closest('.rs-stage')) x0 = e.touches[0].clientX; }, {passive:true});
    document.addEventListener('touchend', e => {
      if(x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if(Math.abs(dx) > 50) rsGo(rsState.i + (dx > 0 ? 1 : -1), dx < 0);
    }, {passive:true});
  })();
  /* سرعت: به‌جای ده‌ها قانون «.modal-body:has(> .pc2.pv)» (که با هر تغییر صفحه، حتی وقتی کارت بسته است،
     هزینهٔ سبک‌دهی داشت) یک کلاس روی بدنه و پنجره گذاشته می‌شود */
  function pbMark(body){
    if(!body) return;
    const pc = !!body.querySelector(':scope > .pc2'), pv = pc && !!body.querySelector(':scope > .pc2.pv');
    if(body.classList.contains('mb-pc2') !== pc) body.classList.toggle('mb-pc2', pc);
    if(body.classList.contains('mb-pv') !== pv) body.classList.toggle('mb-pv', pv);
    const m = body.closest('.modal-bg'); if(m && m.classList.contains('mb-pv') !== pv) m.classList.toggle('mb-pv', pv);
  }
  (function(){ const b = document.getElementById('profileBody'); if(b) try{ new MutationObserver(() => pbMark(b)).observe(b, {childList:true}); }catch(e){} })();
