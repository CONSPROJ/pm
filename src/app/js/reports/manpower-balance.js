  /* ====== تراز نیرو ======
     گزارش کارگری می‌گوید هر روز چه کسی، کجا و چه کاری کرده است. این
     گزارش، مثل یک گزارش روزانه، به سطرهای «نیروی امانی» تبدیل می‌شود:
     هر محل کارکرد و هر شرح فعالیت یک سطر، با تعداد استادکار و شاگرد —
     بدون نام کارگرها. اگر مهندسی در گزارش روزانه‌اش برای همان محل
     نیروی امانی نوشته باشد، همان تعداد از سطرهای این محل کم می‌شود تا
     کسی دو بار شمرده نشود. این سطرها ساختگی‌اند و در پایگاه‌داده نوشته
     نمی‌شوند؛ پس در هر بازه‌ای (روزانه، هفتگی، ماهانه) از نو ساخته
     می‌شوند. */
  const BALANCE_NAME = 'نیروی امانی';
  function menPill(r){
    const o = num(pick(r,F.ostad)), sh = num(pick(r,F.shagerd));
    if(r && r.__balance) return toFa(o + sh) + ' نفر';
    return toFa(o) + ' + ' + toFa(sh) + ' نفر';
  }
  /* سمت کارگر: کارگر ساده، شاگرد و خدمات «شاگرد» حساب می‌شوند،
     بقیه (بنا، جوشکار، کارگر فنی…) «استادکار». */
  const wrkIsHelperRole = role => /ساده|شاگرد|کمک|خدمات|نظافت|نگهبان/.test(String(role || ''));
  const balanceCache = new Map();   // تاریخ → [{zone, act, o, s, roles: Map}]
  const zoneKey = z => normName(toEn(String(z || '')).replace(/\s+/g, ' ').trim());

  /* نیروی هر روز = هر کارگری که آن روز در پروژه بوده و غایب نخورده.
     ملاک فهرست کارگران و بازهٔ حضور هر نفر است؛ کسی که ردیفی برایش
     ثبت نشده هم حاضر حساب می‌شود، با «محل ثبت نشده». */
  const balKey = d => normDate(d) || String(d || '');
  async function workerDayBreakdown(dates){
    const need = Array.from(new Set((dates || []).filter(Boolean).map(balKey))).filter(d => !balanceCache.has(d));
    if(!need.length) return;
    await wrkLoadWorkers();
    const byDay = new Map();
    try{
      /* تاریخ ممکن است با رقم فارسی یا لاتین ذخیره شده باشد؛ هر دو پرسیده می‌شوند */
      const forms = [];
      need.forEach(d => { forms.push(d); const en = toEn(d); if(en !== d) forms.push(en); });
      const inList = '(' + forms.map(d => '"' + d + '"').join(',') + ')';
      const rs = await supaFetch('worker_daily?select=worker_code,worker_name,state,zone,activity,date_fa&date_fa=in.'
        + encodeURIComponent(inList) + '&limit=20000', {prefer:'return=representation'});
      (rs || []).forEach(x => {
        const d = normDate(x.date_fa) || x.date_fa;
        if(!byDay.has(d)) byDay.set(d, new Map());
        byDay.get(d).set(wrkRowKey(x), x);
      });
    }catch(e){ return; }        // خوانده نشد: چیزی در کش نمی‌ماند تا دفعهٔ بعد دوباره تلاش شود
    need.forEach(d => {
      const recs = byDay.get(d) || new Map();
      const groups = new Map();
      (workersAll || []).filter(w => wrkOnDay(w, d)).forEach(w => {
        const x = recs.get(String(w.code || '')) || recs.get(String(w.name || ''));
        if(!wrkCountsAt(d, x) || (x && String(x.state || 'ok') === 'off')) return;
        const zone = String((x && x.zone) || '').trim() || 'محل ثبت نشده';
        const act = String((x && x.activity) || '').trim();
        const wr = wrkRole(w, d), disc = wrkDiscOf(wr);
        const k = zoneKey(zone) + '|' + normName(act) + '|' + disc;
        if(!groups.has(k)) groups.set(k, {zone, act, disc, o:0, s:0, roles:new Map()});
        const g = groups.get(k);
        if(wrkIsHelperRole(wr)) g.s++; else g.o++;
        const rl = String(wr || 'کارگر').trim();
        g.roles.set(rl, (g.roles.get(rl) || 0) + 1);
      });
      balanceCache.set(d, Array.from(groups.values()));
    });
  }
  /* رشتهٔ کار هر کارگر از سمتش: جابجایی (تاور، آسانسور، ریگر، انبار)، خدمات (نگهبان، نظافت، آبدارچی)،
     تأسیسات؛ بقیه (بنا، کارگر فنی، جوشکار، سرکارگر و شاگردها) ابنیه. */
  function wrkDiscOf(role){
    const t = String(role || '');
    if(/جابجایی|جابه‌جایی|تاور|ریگر|اپراتور|آسانسور|اسانسور|انبار|باربر|حمل/.test(t)) return 'جابجایی';
    if(/نگهبان|نظافت|آبدارچی|آشپز|خدمات|راننده|سرایدار/.test(t)) return 'خدمات';
    if(/تأسیسات|تاسیسات|برق|لوله|مکانیک/.test(t)) return 'تأسیسات';
    return 'ابنیه';
  }
  window.wrkDiscOf = wrkDiscOf;
  /* برچسب تخصص در نمودارها: هرگز «بدون تخصص»؛ سطر کارگری رشتهٔ کارگر را دارد، امانیِ بی‌تخصص «امانی» */
  function rowSkillLbl(r){
    const k = String(pick(r,F.skill) || '').trim(); if(k) return k;
    try{ if(isAmani(pick(r,F.contractor))) return 'امانی'; }catch(e){}
    return 'سایر';
  }

  /* ====== کِی تراز بسته می‌شود؟ ======
     مهندس‌ها تا پایان روز بعد فرصت دارند گزارششان را کامل کنند. پس
     تراز نیروی هر روز، ساعت ۱۴:۰۰ روزِ بعد قطعی می‌شود و از همان
     لحظه به گزارش همان روز اضافه می‌گردد — نه زودتر. */
  const BALANCE_HOUR = () => pmRule('balanceHour', 14);
  function balanceDue(dateFa){
    try{
      const today = todayShamsi();
      if(!dateFa || !today) return false;
      if(faCmp(dateFa, today) >= 0) return false;          // امروز یا آینده: هنوز زود است
      const yest = faMinusDay(today);
      if(yest && faCmp(dateFa, yest) < 0) return true;     // دیروز هم گذشته: قطعی است
      return (new Date()).getHours() >= BALANCE_HOUR();      // دیروز: از ساعت ۱۴ به بعد
    }catch(e){ return true; }
  }
  const isBalRow = r => !!(r && (r.__balance || String(pick(r,F.id) || '').indexOf('balance:') === 0));

  /* سطرهای گزارش کارگری را به سطرهای هر روز اضافه می‌کند — برای یک
     روز یا یک بازهٔ چندروزه. */
  async function withBalanceRows(rows, dates){
    const real = (rows || []).filter(r => !isBalRow(r));
    /* به‌محض اینکه همهٔ گزارش‌دهندگان موظف (جز رفع‌ایرادشده‌ها) گزارش آن
       روز را گذاشتند، تراز نیرو اضافه می‌شود؛ وگرنه همان قاعدهٔ ساعت ۱۴ */
    const allFiled = d => {
      if(!REQUIRED_REPORTERS.length) return false;
      const dk = dayKey(d);
      const by = new Set(real.filter(r => dayKey(pick(r,F.date) || d) === dk).map(r => nameKey(pick(r,F.engineer))));
      return REQUIRED_REPORTERS.every(w => by.has(nameKey(w)) || rptExcused(d, w));
    };
    const due = (dates || []).filter(d => balanceDue(d) || allFiled(d));
    if(!due.length) return real;
    await workerDayBreakdown(due);
    const proj = real.length ? (pick(real[0],F.project) || '') : '';
    const out = real.slice();
    due.forEach(d => {
      const groups = balanceCache.get(balKey(d)) || [];
      if(!groups.length) return;
      /* نیروی امانی‌ای که مهندس‌ها خودشان برای هر محل نوشته‌اند */
      const dk = dayKey(d);
      const taken = new Map();
      real.forEach(r => {
        if(!isAmani(pick(r,F.contractor))) return;
        if(dayKey(pick(r,F.date) || d) !== dk) return;
        const k = zoneKey(pick(r,F.zone));
        taken.set(k, (taken.get(k) || 0) + num(pick(r,F.ostad)) + num(pick(r,F.shagerd)));
      });
      /* گذر اول: نیروی امانیِ مهندس‌ها از همان محل کم می‌شود */
      const gs = groups.map((g, i) => {
        let o = g.o, s = g.s;
        const k = zoneKey(g.zone);
        let t = taken.get(k) || 0;
        const t0 = t;
        if(t){                                   // اول از شاگرد، بعد از استادکار کم می‌شود
          const cs = Math.min(s, t); s -= cs; t -= cs;
          const co = Math.min(o, t); o -= co; t -= co;
          taken.set(k, t);
        }
        return {g, i, o, s, cut: t0 - t};
      });
      /* گذر دوم: امانی‌ای که مهندس با نام محل دیگری نوشته (و در گذر اول
         جفت نشد) هم از جمع همان روز کم می‌شود؛ وگرنه در گزارش هفتگی و
         ماهانه همان نفرات دو بار شمرده می‌شدند. اول از «محل ثبت نشده»،
         بعد از بزرگ‌ترین گروه‌ها. جمع امانی روز = بیشینهٔ گزارش کارگری و
         گزارش مهندس‌ها. */
      let left = Array.from(taken.values()).reduce((a, b) => a + b, 0);
      if(left > 0){
        const order = gs.slice().sort((x, y) => ((y.g.zone === 'محل ثبت نشده') - (x.g.zone === 'محل ثبت نشده')) || ((y.o + y.s) - (x.o + x.s)));
        for(const x of order){
          if(left <= 0) break;
          const cs = Math.min(x.s, left); x.s -= cs; left -= cs;
          const co = Math.min(x.o, left); x.o -= co; left -= co;
          x.cut += cs + co;
        }
      }
      /* درست مثل سطر گزارش مهندس‌ها: نیروی امانی، محل کارکرد، شرح
         فعالیت و تعداد نفر — بی‌تخصص و بی‌تفکیک استادکار و شاگرد. */
      gs.forEach(({g, i, o, s}) => {
        if(!(o + s)) return;
        out.push({
          'شناسه': 'balance:' + d + ':' + i,
          'تاریخ': d, 'پروژه': proj,
          'مهندس': 'مدیریت کارگری',
          'پیمانکار': BALANCE_NAME, 'تخصص': g.disc || 'ابنیه',
          'استادکار': 0, 'شاگرد': o + s,
          'محل کارکرد': g.zone === 'محل ثبت نشده' ? '' : g.zone, 'موقعیت جزء': '',
          'شرح فعالیت': g.act || '',
          '__balance': true
        });
      });
    });
    return out;
  }

  async function loadReports0(){
    const box = document.getElementById('reportView');
    if(document.getElementById('viewKind').value === 'intro'){ try{ showViewDrawers([]); }catch(e){} box.innerHTML = pjIntroHtml(); return; }
    if(document.getElementById('viewKind').value === 'org'){ try{ showViewDrawers([]); }catch(e){} box.innerHTML = ogChartHtml(); ogCenter(); return; }
    const d = (rangeMode === 'day') ? normDate(viewDate.value) : rangeEndDate();
    if(!d){ box.innerHTML = '<div class="empty">تاریخ را به شکل ۱۴۰۳/۰۵/۱۵ وارد کنید.</div>'; return; }
    viewDate.value = d;
    loadBtn.disabled = true;
    /* تازه‌سازیِ همان گزارش صفحه را خالی نمی‌کند (صفحه بالا می‌پرید)؛ پیام فقط برای گزارش یا روز دیگر */
    const k0 = document.getElementById('viewKind').value + '|' + d + '|' + rangeMode;
    if(box.__k !== k0 || box.childElementCount < 2) box.innerHTML = '<div class="empty">در حال دریافت گزارش‌های '+esc(d)+' ...</div>';
    box.__k = k0;
    try{
      let kind = document.getElementById('viewKind').value;
      if(kind === 'prc'){
        showViewDrawers([]);
        box.innerHTML = await prcReportHtml();
        return;
      }
      if(kind === 'pc'){
        showViewDrawers([]);
        box.innerHTML = await pcReportHtml();
        return;
      }
      if(kind === 'wh'){
        showViewDrawers([]);
        box.innerHTML = await whReportHtml();
        return;
      }
      if(kind === 'qc'){
        showViewDrawers([]);
        box.innerHTML = await qcReportHtml();
        return;
      }
      if(kind === 'mc'){ showViewDrawers([]); box.innerHTML = await mcReportHtml(); return; }
      if(kind === 'pf' && window.pfOpen){ showViewDrawers([]); box.innerHTML = '<div class="pc"><div class="pc-head"><div><b>همهٔ پروژه‌ها</b><small>پیشرفت، ریسک، تأخیر، کارهای منتظر و بودجهٔ هر پروژه</small></div></div><div class="pf-host"><div class="fx-wait">در حال دریافت…</div></div></div>'; window.pfOpen(box.querySelector('.pf-host')); return; }
      if(kind === 'wx') kind = 'dly';
      
      if(['rsk', 'eng', 'dly', 'sch', 'cst', 'mnt', 'vnd', 'rcn', 'site'].indexOf(kind) !== -1 && window.regRepHtml){ showViewDrawers([]); box.innerHTML = await window.regRepHtml(kind);
        if(kind === 'dly' && window.wxOpen){ const pc = document.createElement('div'); pc.className = 'pc'; pc.innerHTML = '<div class="pc-head"><div><b>وضع هوای کارگاه</b><small>گذشته از پایگاه دادهٔ پروژه · آینده از پیش‌بینی</small></div></div><div class="wx-host"><div class="fx-wait">در حال دریافت…</div></div>'; box.insertBefore(pc, box.firstChild); window.wxOpen('pw', pc.querySelector('.wx-host')); }
        return; }
      if(kind === 'cf'){ showViewDrawers([]); box.innerHTML = await cfReportHtml(); return; }
      const pdDate = prevDay(d);
      // همهٔ درخواست‌ها هم‌زمان فرستاده می‌شوند تا انتظار کوتاه‌تر شود
      const bundle = await fetchBundle(d);
      let prevDayData = null;
      if(kind !== 'admin' && pdDate){
        prevDayData = bundle.prevRows
          ? {rows: bundle.prevRows, issues: [], machines: []}
          : await fetchDay(pdDate).catch(() => null);
      }
      let day = (kind === 'admin' || kind === 'dcc') ? {rows:[], issues:[], machines:[]} : bundle.day;
      // در بازهٔ هفتگی و ماهانه، همهٔ روزها با هم خوانده می‌شوند
      if(kind !== 'admin' && rangeMode !== 'day'){
        try{
          const rg = await fetchRange(d, rangeMode);
          if(rg.rows.length || rg.issues.length || rg.machines.length){
            day = {rows: rg.rows, issues: dedupeIssues(rg.issues), machines: rg.machines};
            prevDayData = null;
          }else{
            rangeCache.dates = rangeDates(d, rangeMode);
            day = {rows: [], issues: [], machines: []};
          }
        }catch(e2){
          showDialog('warn','بازه خوانده نشد',
            'داده‌های بازه دریافت نشد؛ فقط همین روز نمایش داده می‌شود. '
            + String(e2 && e2.message ? e2.message : e2));
        }
      }
      const adminData = bundle.admin;
      lastAdminDay = adminData;
      let proj = document.getElementById('viewProject').value.trim();
      try{ if(proj === pjCur().name) proj = ''; }catch(e){}
      const byProj = arr => proj ? arr.filter(r => pick(r,F.project) === proj) : arr;
      let rows = byProj(day.rows);
      const issues = byProj(day.issues), machines = byProj(day.machines);
      /* تراز نیرو: نفرات گزارش کارگری سقفِ نیروی روزند. اگر گزارش
         مهندس‌ها کمتر از آن باشد، مابه‌التفاوت به‌عنوان «نیروی امانی»
         به همین گزارش اضافه می‌شود. */
      /* در بازهٔ هفتگی و ماهانه هم، برای تک‌تک روزها */
      if(kind !== 'admin' && kind !== 'crew'){
        try{
          rows = await withBalanceRows(rows, rangeMode === 'day' ? [d]
            : (rangeCache.dates || rangeDates(d, rangeMode)));
        }catch(e3){}
        /* دیروز هم با همان قاعده، وگرنه «نسبت به دیروز» اختلافِ تراز را تغییر نشان می‌دهد */
        if(prevDayData && prevDayData.rows && pdDate){
          try{ prevDayData = Object.assign({}, prevDayData, {rows: await withBalanceRows(byProj(prevDayData.rows), [pdDate])}); }catch(e5){}
        }
      }
      const admCount = lastAdminDay
        ? (lastAdminDay.statements.length + lastAdminDay.contracts.length
           + lastAdminDay.minutes.length + lastAdminDay.letters.length) : 0;
      if(kind !== 'crew' && !rows.length && !issues.length && !machines.length && !admCount){
        lastRows = null; allRows = []; allIssues = []; allMachines = [];
        const fb = document.getElementById('filterBarDrawer') || document.getElementById('filterBar');
        if(fb) fb.style.display = 'none';
        const scope = rangeMode === 'day' ? esc(d) : rangeScope(d);
        box.innerHTML = '<div class="empty">برای ' + scope
          + (proj ? ' در پروژهٔ '+esc(proj) : '') + ' گزارشی ثبت نشده است.</div>';
        return;
      }
      if(kind === 'admin' || kind === 'dcc'){
        lastRows = []; lastIssues = []; lastMachines = []; lastDate = d;
        buildAdminViewFilters(lastAdminDay);
        showViewDrawers(['admFilterDrawer']);   // جست‌وجو و فیلترِ گزارش اینجا لازم نیست
        box.innerHTML = '<div class="jump-bar" id="jumpBar"></div>'
          + adminSectionHtml(filterAdminDay(lastAdminDay), d);
        rebuildJumpBar();
        return;
      }
      if(kind === 'crew'){
        lastRows = []; lastIssues = []; lastMachines = []; lastDate = d;
        showViewDrawers([]);
        box.innerHTML = '<div class="empty">در حال دریافت گزارش کارگری…</div>';
        try{
          box.innerHTML = await crewReportHtml(d, rangeMode);
        }catch(e4){
          box.innerHTML = '<div class="empty">دریافت گزارش کارگری انجام نشد. '
            + esc(String(e4 && e4.message || e4)) + '</div>';
        }
        return;
      }
      if(kind === 'hr'){
        lastRows = rows; lastIssues = issues; lastMachines = machines; lastDate = d;
        allRows = rows;
        // کشوهای بالای صفحه به این نما مربوط نیستند؛ فقط فیلتر و جست‌وجوی
        // نیروی انسانی می‌ماند تا جست‌وجو دوتایی نشود
        showViewDrawers([]);
        box.innerHTML = '<div class="jump-bar" id="jumpBar"></div>'
          + hrFilterBarHtml()
          + hrReportHtml(rows, lastAdminDay,
              rangeMode === 'day' ? [d] : (rangeCache.dates || rangeDates(d, rangeMode)), d);
        // فیلتر و جست‌وجو، هرکدام در کشوی بستهٔ خودشان
        const hd = wrapFilterDrawer('hrFilter', 'hrFilterDrawer', 'فیلتر نیروی انسانی');
        makeSearchDrawer(hd, 'hrSearchDrawer', 'نام پیمانکار، تخصص، قرارداد…',
          q => { hrQuery = q; hrFocus(); });
        /* مثل بقیهٔ گزارش‌ها: جست‌وجو و فیلتر در همان سطر بازه و تاریخ (نوار ابزار گزارش‌ها) */
        { placeViewDrawers(); const tb = document.getElementById('viewTb'); if(tb) ['hrSearchDrawer', 'hrFilterDrawer'].forEach(id => { const el = document.getElementById(id); if(el) tb.appendChild(el); }); }
        markDrawer('hrFilterDrawer', (hrState ? 1 : 0) + (hrDoc ? 1 : 0));
        rebuildJumpBar();
        return;
      }
      allRows = rows; allIssues = issues; allMachines = machines;
      lastRows = rows; lastIssues = issues; lastMachines = machines; lastDate = d;
      buildAdminViewFilters(kind === 'daily' ? null : lastAdminDay);

      // آمار روز قبل برای نمودار مقایسه‌ای
      prevStats = null;
      if(prevDayData && prevDayData.rows){
        const pc = new Set(prevDayData.rows.map(r => pick(r,F.contractor)).filter(Boolean));
        let po = 0;
        const pByC = new Map();
        let pAm = 0, pPe = 0;
        prevDayData.rows.forEach(r => {
          const n = num(pick(r,F.ostad)) + num(pick(r,F.shagerd));
          const c = pick(r,F.contractor);
          /* همان قاعدهٔ امروز: فقط سطرهایی که پیمانکار یا شرح دارند */
          if(!c && !pick(r,F.activity)) return;
          po += n;
          if(isAmani(c)) pAm += n; else pPe += n;
          if(c) pByC.set(c, (pByC.get(c) || 0) + n);
        });
        prevStats = {contractors: pc.size, workers: po, amani: pAm, peymani: pPe, date: pdDate, byContractor: pByC};
      }
      buildFilters();
      showViewDrawers(kind === 'daily'
        ? ['filterBarDrawer','reportSearch']
        : ['filterBarDrawer','reportSearch','admFilterDrawer']);
      try{
        render(rows, d, issues, machines);
        try{ if(rangeMode === 'day' && (kind === 'daily' || kind === 'all' || kind === 'crew') && window.wxDayHtml) box.insertAdjacentHTML('afterbegin', window.wxDayHtml(d)); }catch(e){}
        if(kind === 'all' && admCount) box.innerHTML += rangeMode === 'day' ? adminSectionHtml(filterAdminDay(lastAdminDay), d)
          : rangeAdmHtml(filterAdminDay(lastAdminDay), rangeCache.dates || rangeDates(d, rangeMode));
        rebuildJumpBar();
      }catch(err){
        box.innerHTML = '<div class="empty">اطلاعات دریافت شد ولی نمایش گزارش با خطا مواجه شد: '
          + esc(friendlyErr(err)) + '</div>';
      }
    }catch(e){
      box.innerHTML = '<div class="empty load-fail"><b>دریافت اطلاعات انجام نشد</b>'
        + '<span>' + esc(friendlyErr(e)) + '</span>'
        + '<button type="button" class="mini go" data-retry="reports">تلاش دوباره</button></div>';
    }finally{ loadBtn.disabled = false; }
  }
  /* گزارش تازه (نوع، بازه یا تاریخ دیگر) با همان ورود یکدست می‌آید؛ تازه‌سازیِ همان گزارش بی‌حرکت */
  async function loadReports(){ const r = await loadReports0.apply(this, arguments);
    try{ const key = document.getElementById('viewKind').value + '|' + (viewDate.value || '') + '|' + (typeof rangeMode !== 'undefined' ? rangeMode : '');
      if(key !== loadReports.__k){ loadReports.__k = key; moIn(document.getElementById('reportView'), 'up'); } }catch(e){}
    return r; }
  loadBtn.addEventListener('click', loadReports);
  document.getElementById('viewKind').addEventListener('change', () => { if(lastDate) loadReports(); });

  // نشانهٔ هر کپسول نوع گزارش
  (function(){
    const HD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
             + 'stroke-linecap="round" stroke-linejoin="round">';
    const KI = {
      daily: HD + '<path d="M4 5h16v15H4z"/><path d="M4 9h16"/>'
           + '<path d="M8 3v3M16 3v3"/><path d="M8 13h8M8 16.5h5"/></svg>',
      admin: HD + '<path d="M3 8h18v11a1 1 0 01-1 1H4a1 1 0 01-1-1z"/>'
           + '<path d="M3 8l2-4h6l1.5 2H19l2 2"/></svg>',
      crew:  HD + '<path d="M12 4.2c-3.8 0-6.8 3.2-6.8 7.1v3.3h13.6v-3.3c0-3.9-3-7.1-6.8-7.1z"/>'
           + '<path d="M8.6 14.6v-4.1M15.4 14.6v-4.1"/><path d="M3 18.2h18"/></svg>',
      all:   HD + '<path d="M9 11a3.2 3.2 0 100-6.4A3.2 3.2 0 009 11z"/>'
           + '<path d="M2.5 20v-1.2A4.3 4.3 0 016.8 14.5h4.4a4.3 4.3 0 014.3 4.3V20"/>'
           + '<path d="M16.5 11.2a2.6 2.6 0 100-5.2"/>'
           + '<path d="M18 14.7a4 4 0 013.5 4V20"/></svg>'
    };
    document.querySelectorAll('#viewKindCaps .ki').forEach(el => {
      el.innerHTML = KI[el.dataset.ki] || '';
    });
  })();

  // برجسته کردن کپسول بازهٔ فعال
  function syncRangeCaps(){
    document.querySelectorAll('#rangeCaps .kcap').forEach(x =>
      x.classList.toggle('on', x.dataset.range === rangeMode));
  }

  /* فهرست ماه‌های اخیر برای گزارش ماهانه */
  function monthPickHtml(){
    if(rangeMode !== 'month') return '';
    const t = faParts(todayShamsi());
    if(!t) return '';
    const items = [];
    let y = t[0], m = t[1];
    const MN = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور',
                'مهر','آبان','آذر','دی','بهمن','اسفند'];
    for(let k = 0; k < 6; k++){
      const key = y + '/' + String(m).padStart(2,'0');
      items.push('<button type="button" class="kcap mcap' + (rangeMonth === key ? ' on' : '')
        + '" data-month="' + key + '">' + MN[m - 1] + '</button>');
      m--; if(m < 1){ m = 12; y--; }
    }
    return '<div class="month-caps" id="monthCaps">'
      + '<button type="button" class="kcap mcap' + (rangeMonth ? '' : ' on')
      + '" data-month="">۳۰ روز اخیر</button>' + items.join('') + '</div>';
  }
  /* هفته‌های اخیر برای گزارش هفتگی (هفتهٔ تقویمی شنبه تا جمعه) */
  const faOf = g => { const j = g2j(g.getFullYear(), g.getMonth() + 1, g.getDate()); return j[0] + '/' + String(j[1]).padStart(2,'0') + '/' + String(j[2]).padStart(2,'0'); };
  function weekLabel(endKey){
    const e = faToDate(toFa(endKey)); if(!e) return toFa(endKey);
    const a = faParts(faOf(new Date(e.getTime() - 6 * 864e5))), b = faParts(endKey);
    if(!a || !b) return toFa(endKey);
    return a[1] === b[1] ? toFa(a[2]) + ' تا ' + toFa(b[2]) + ' ' + RP_MN[b[1] - 1] : toFa(a[2]) + ' ' + RP_MN[a[1] - 1] + ' تا ' + toFa(b[2]) + ' ' + RP_MN[b[1] - 1];
  }
  function weekPickHtml(){
    if(rangeMode !== 'week') return '';
    const t = faToDate(todayShamsi()); if(!t) return '';
    const dow = (t.getDay() + 1) % 7;               // شنبه = ۰
    let fri = new Date(t.getTime() - (dow === 6 ? 0 : dow + 1) * 864e5);
    const items = [];
    for(let k = 0; k < 8; k++){
      const key = faOf(fri);
      items.push('<button type="button" class="kcap mcap' + (rangeWeek === key ? ' on' : '') + '" data-week="' + key + '">' + (k === 0 && dow === 6 ? 'این هفته' : weekLabel(key)) + '</button>');
      fri = new Date(fri.getTime() - 7 * 864e5);
    }
    return '<div class="month-caps week-caps" id="weekCaps"><button type="button" class="kcap mcap' + (rangeWeek ? '' : ' on') + '" data-week="">۷ روز اخیر</button>' + items.join('') + '</div>';
  }
  function syncMonthCaps(){
    const box = document.getElementById('rangeCaps');
    if(!box) return;
    /* بازهٔ دلخواه: از / تا */
    let cu = document.getElementById('rangeCustomRow');
    if(rangeMode === 'custom'){
      if(!rangeCustom.to) rangeCustom.to = todayShamsi();
      if(!rangeCustom.from){ try{ const t = faToDate(todayShamsi()); const a = new Date(t.getTime() - 29 * 86400000); const j = g2j(a.getFullYear(), a.getMonth() + 1, a.getDate()); rangeCustom.from = toFa(j[0] + '/' + String(j[1]).padStart(2,'0') + '/' + String(j[2]).padStart(2,'0')); }catch(e){} }
      if(!cu){ box.insertAdjacentHTML('afterend', '<div class="rng-cu" id="rangeCustomRow"><label><span>از</span><input type="text" class="date-in" id="rngFrom" inputmode="numeric"></label><label><span>تا</span><input type="text" class="date-in" id="rngTo" inputmode="numeric"></label><button type="button" id="rngGo">نمایش</button></div>'); cu = document.getElementById('rangeCustomRow'); }
      document.getElementById('rngFrom').value = rangeCustom.from; document.getElementById('rngTo').value = rangeCustom.to;
    }else if(cu) cu.remove();
    /* در بازهٔ دلخواه، سه‌ماهه و سالانه تاریخِ تک‌روزه لازم نیست */
    try{ const dw = document.getElementById('viewDate').closest('.vb-in'); if(dw) dw.hidden = /^(custom|quarter|year)$/.test(rangeMode); }catch(e){}
    /* بازهٔ دلخواه دکمهٔ «نمایش» خودش را دارد؛ ردیف تاریخ/پروژه و دکمهٔ عمومی پنهان می‌شوند */
    try{ const cu2 = rangeMode === 'custom'; const vr = document.getElementById('viewDate').closest('.vb-row'); if(vr) vr.hidden = cu2; const lb = document.getElementById('loadBtn'); if(lb) lb.hidden = cu2; }catch(e){}
    let wh = document.getElementById('weekCaps');
    if(rangeMode === 'week'){ const h2 = weekPickHtml(); if(wh) wh.outerHTML = h2; else box.insertAdjacentHTML('afterend', h2); }
    else if(wh) wh.remove();
    let host = document.getElementById('monthCaps');
    if(rangeMode !== 'month'){ if(host) host.remove(); return; }
    const html = monthPickHtml();
    if(host) host.outerHTML = html;
    else box.insertAdjacentHTML('afterend', html);
  }
  document.addEventListener('click', e => {
    if(!e.target.closest || !e.target.closest('#rngGo')) return;
    const f = normDate(document.getElementById('rngFrom').value), t = normDate(document.getElementById('rngTo').value);
    if(!f || !t){ showDialog('warn', 'بازهٔ دلخواه', 'تاریخ «از» و «تا» را از تقویم انتخاب کنید.'); return; }
    if(faToDate(f) > faToDate(t)){ showDialog('warn', 'بازهٔ دلخواه', 'تاریخ «از» باید پیش از «تا» باشد.'); return; }
    rangeCustom.from = f; rangeCustom.to = t; loadReports();
  });
  document.addEventListener('click', e => {
    const mb = e.target.closest('#monthCaps [data-month]');
    if(!mb) return;
    rangeMonth = mb.dataset.month || '';
    syncMonthCaps();
    loadReports();
  });

  document.addEventListener('click', e => {
    const wb = e.target.closest && e.target.closest('#weekCaps [data-week]');
    if(!wb) return;
    rangeWeek = wb.dataset.week || '';
    syncMonthCaps();
    loadReports();
  });
  /* گزارش‌های دوره: نوار روزها، «باز کردن همه» و «گزارش کامل روز» */
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-rpdgo],[data-rpdopen],[data-rpdall]'); if(!t) return;
    if(t.dataset.rpdall){ const L = t.closest('.rpd').querySelectorAll('.rpd-g'), all = Array.from(L).every(g => g.open); L.forEach(g => { g.open = !all; }); t.textContent = all ? 'باز کردن همه' : 'بستن همه'; return; }
    if(t.dataset.rpdgo){ const g = document.getElementById('rpd-' + t.dataset.rpdgo.replace(/\//g, '')); if(!g) return; g.open = true; g.hidden = false;
      t.parentElement.querySelectorAll('.on').forEach(x => x.classList.remove('on')); t.classList.add('on');
      g.scrollIntoView({behavior: 'smooth', block: 'start'}); g.classList.remove('flash'); void g.offsetWidth; g.classList.add('flash'); return; }
    e.preventDefault(); e.stopPropagation();
    rangeMode = 'day'; rangeWeek = ''; rangeMonth = ''; rangeContractor = '';
    viewDate.value = t.dataset.rpdopen;
    try{ viewDate.dispatchEvent(new Event('change', {bubbles: true})); }catch(er){}
    syncRangeCaps(); syncMonthCaps(); loadReports();
    try{ document.getElementById('reportView').scrollIntoView({behavior: 'smooth', block: 'start'}); }catch(er){}
  });
  // کپسول‌های بازهٔ زمانی: روزانه / هفتگی / ماهانه
  document.getElementById('rangeCaps').addEventListener('click', e => {
    const b = e.target.closest('[data-range]');
    if(!b) return;
    /* لمس بازهٔ انتخاب‌شده هم گزارش را باز می‌کند */
    if(rangeMode === b.dataset.range){ document.getElementById('loadBtn').click(); return; }
    rangeMode = b.dataset.range;
    rangeMonth = '';
    rangeWeek = '';
    setTimeout(syncMonthCaps, 0);
    rangeContractor = '';
    document.querySelectorAll('#rangeCaps .kcap').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    if(lastDate) loadReports(); else document.getElementById('loadBtn').click();
  });

  // کپسول‌های نوع گزارش
  /* کپسول‌های گزارش، بر اساس دسترسیِ سطح کاربر */
  function syncKindCaps(){
    /* کاشی خلاصه گزارش: هر کس اجازهٔ «خلاصه گزارش» دارد */
    document.querySelectorAll('#viewKindCaps .rk-show').forEach(b3 => { b3.hidden = !((typeof can === 'function') ? can('rep.show') : false); });
    const map = {intro:'rep.intro', org:'rep.intro', daily:'rep.time', admin:'rep.adm', dcc:'rep.adm', hr:'rep.hr', crew:'rep.crew', prc:'rep.prc', pc:'rep.pc', wh:'rep.wh', qc:'rep.qc', mc:'rep.mc', cf:'rep.cf'};
    const rmap = {week:'rep.week', month:'rep.month', quarter:'rep.month', year:'rep.month', custom:'rep.month'};
    document.querySelectorAll('#rangeCaps .kcap[data-range]').forEach(b3 => {
      const k = rmap[b3.dataset.range];
      if(!k) return;
      const ok = (typeof can === 'function') ? can(k) : true;
      b3.hidden = !ok;
      if(!ok && b3.classList.contains('on')){
        const d0 = document.querySelector('#rangeCaps .kcap[data-range="day"]');
        if(d0) d0.click();
      }
    });
    /* گزارش‌هایی که به بخشی از پروژه بسته‌اند: با خاموش بودن آن بخش (مثلاً در مرحلهٔ طراحی) دیده نمی‌شوند */
    const modOf = {site:'crew', daily:'crew', hr:'wrk', crew:'wrk', rcn:'rcn', vnd:'vnd', dly:'dly', mnt:'mc', mc:'mc', wh:'wh', qc:'qc', prc:'prc'};
    const mOff = k => { try{ return !!(k && window.modHardOff && window.modHardOff(k)); }catch(e){ return false; } };
    let lost = false;
    document.querySelectorAll('#viewKindCaps .kcap').forEach(b3 => {
      const kd = b3.dataset.kind, k = map[kd];
      if(!k && !modOf[kd]) return;
      if(b3.dataset.pjhid === '1' && !mOff(modOf[kd])){ b3.hidden = false; delete b3.dataset.pjhid; }
      if(b3.hidden && b3.dataset.pjhid !== '1' && !k) return;
      const ok = (k ? ((typeof can === 'function') ? can(k) : true) : true) && !mOff(modOf[kd]);
      if(!ok && !b3.hidden) b3.dataset.pjhid = '1';
      if(k || !ok) b3.hidden = !ok;
      if(!ok && b3.classList.contains('on')) lost = true;
    });
    if(lost){
      const d0 = Array.from(document.querySelectorAll('#viewKindCaps .kcap[data-kind]')).find(b => !b.hidden && b.style.display !== 'none');
      if(d0) d0.click();
    }
  }
  window.syncKindCaps = syncKindCaps;
  /* انتخاب نوع گزارش: به‌جای شبکهٔ کاشی‌ها یک ردیفِ «گزارش فعلی»؛ با لمسش
     فهرست باریکِ همهٔ گزارش‌ها باز می‌شود و با انتخاب، دوباره جمع می‌شود.
     کلیک‌های برنامه‌ای (از خانه و دسترسی سریع) دست نمی‌خورند. */
  (function(){
    const box = document.getElementById('viewKindCaps'); if(!box) return;
    box.classList.add('rk-pick');
    box.addEventListener('click', e => {
      const b = e.target.closest('.kcap'); if(!b || !e.isTrusted) return;
      if(b.classList.contains('on')){ e.stopImmediatePropagation(); box.classList.toggle('open'); return; }
      setTimeout(() => box.classList.remove('open'), 0);
    }, true);
    document.addEventListener('click', e => { if(box.classList.contains('open') && !box.contains(e.target) && box.querySelector('.kcap.on')) box.classList.remove('open'); });
  })();
  document.getElementById('viewKindCaps').addEventListener('click', e => {
    const b = e.target.closest('.kcap');
    if(!b) return;
    const sel = document.getElementById('viewKind');
    // نمایش کپسول‌های بازه پیش از هر بازگشت زودهنگام
    document.querySelectorAll('#viewKindCaps .kcap').forEach(x => {
      x.classList.remove('on'); x.setAttribute('aria-selected', 'false');
    });
    b.classList.add('on'); b.setAttribute('aria-selected', 'true');
    const rc = document.getElementById('rangeCaps');
    /* گزارش کارگری هم بازه دارد: تایم‌شیت یک‌روزه معنی ندارد. */
    /* نیروی انسانی هم بازه دارد (روزانه، هفتگی، ماهانه)؛ ورودِ تازه
       به آن هفتگی شروع می‌شود و بعد با کپسول‌ها عوض می‌شود. */
    if(rc) rc.style.display =
      (b.dataset.kind === 'daily' || b.dataset.kind === 'crew' || b.dataset.kind === 'hr') ? 'flex' : 'none';
    if(b.dataset.kind === 'crew' && rangeMode === 'day') rangeMode = 'week';
    if(b.dataset.kind === 'hr' && sel.value !== 'hr') rangeMode = 'week';
    if(b.dataset.kind === 'admin' || b.dataset.kind === 'dcc') rangeMode = 'day';
    syncRangeCaps();
    syncMonthCaps();
    if(sel.value === b.dataset.kind && lastDate) return;
    sel.value = b.dataset.kind;
    if(lastDate) loadReports(); else document.getElementById('loadBtn').click();
  });

  const SEC_LABELS = {
    secStatus:'خلاصه', secIssues:'موانع', secReports:'گزارش‌ها',
    secMachines:'ماشین‌آلات', secCharts:'نمای کلی',
    secStatement:'صورت وضعیت', secContract:'قراردادها', secMinute:'صورتجلسات', secLetter:'نامه‌ها',
    secReceivable:'مطالبات', secAdmFilter:'فیلتر اداری', secAdmWho:'ثبت‌کنندگان',
    secRange:'روند', secContractors:'پیمانکاران', secFloors:'طبقات',
    secHr:'نیروی انسانی', secAdmSum:'مالی و اداری',
    visualChart:'طبقات'
  };
  // نوار پرش بر اساس بخش‌هایی که واقعاً در گزارش هستند و به همان ترتیب
  function rebuildJumpBar(){
    if(window.updateJumpActive) setTimeout(window.updateJumpActive, 60);
    const bar = document.getElementById('jumpBar');
    if(!bar) return;
    const found = Array.from(
        document.querySelectorAll('#reportView [id^="sec"], #reportView #visualChart'))
      .filter(el => !!SEC_LABELS[el.id])   // فقط بخش‌های نام‌گذاری‌شده
      .filter((el, i, A) => A.findIndex(x => SEC_LABELS[x.id] === SEC_LABELS[el.id]) === i);   // یک دکمه برای هر نام
    bar.innerHTML = found.map(el =>
      '<button type="button" class="mini" data-jump="'+el.id+'">'
      + '<span class="jlbl">' + esc(SEC_LABELS[el.id] || el.id) + '</span></button>').join('');
    spySections(found, bar);
  }

  // نشانگر بخش فعال + باز شدن ریل هنگام اسکرول
  let spyObserver = null, railTimer = null;
  const railBars = new Set();
  let railScrollBound = false;
  function spySections(sections, bar){
    railBars.add(bar);
    if(!railScrollBound){
      railScrollBound = true;
      window.addEventListener('scroll', () => {
        /* کلاس جدا (نه «open»): «open» در قانون‌های :has() زیادی هست و افزودنش با هر اسکرول کل صفحه را دوباره سبک‌دهی می‌کرد */
        railBars.forEach(b => { if(b.isConnected && b.offsetParent && !b.classList.contains('rail-open')) b.classList.add('rail-open'); });
        clearTimeout(railTimer);
        railTimer = setTimeout(() => railBars.forEach(b => { if(b.classList.contains('rail-open')) b.classList.remove('rail-open'); }), 1200);
      }, {passive:true});
    }
    if(spyObserver) spyObserver.disconnect();
    if(!sections.length || !('IntersectionObserver' in window)) return;
    /* نشانگر فعال فقط از updateJumpActive می‌آید؛ دو نشانگر هم‌زمان
       (active و on) با پنجره‌های بسته دو دکمهٔ متفاوت را روشن می‌کردند. */
    bar.querySelectorAll('.mini.active').forEach(b => b.classList.remove('active'));
    if(window.updateJumpActive) setTimeout(window.updateJumpActive, 30);
  }

  // پرش سریع به هر بخش گزارش
  document.getElementById('reportView').addEventListener('click', e => {
    const b = e.target.closest('button[data-jump]');
    if(!b) return;
    const t = document.getElementById(b.dataset.jump);
    if(t && (t.classList.contains('sumpanel') || t.classList.contains('rchart'))
       && !t.classList.contains('open')){
      t.classList.add('open');
      const a4 = t.querySelector('.tt-arrow');
      if(a4) a4.textContent = '▴';
    }
    if(t && t.classList.contains('bview') && !t.classList.contains('open')){
      t.classList.add('open');
      const ar = t.querySelector('.tt-arrow');
      if(ar) ar.textContent = '▴';
    }
    if(t) scrollToSection(t);
    else showDialog('warn','یافت نشد','این بخش در گزارش امروز وجود ندارد.');
  });

