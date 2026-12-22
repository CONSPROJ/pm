  /* ====== گزارش نیروی انسانی ======
     برای هر پیمانکار: حضور، میانگین نفر-روز، تجمیع نیرو،
     و پروندهٔ اداری‌اش (قرارداد، صورت‌وضعیت، نامه، صورتجلسه، مطالبات). */
  /* نام‌هایی که پیمانکار نیستند: کاربران سامانه و واحدهای داخلی */
  const NOT_CONTRACTOR = /مدیریت|کارفرما|دفتر فنی|کنترل پروژه|امانی|ناظر|پیمان و رسیدگی|مالی/;
  /* isContractorName تابع سراسری است و خودش window.isContractorName است؛ نسخهٔ ۷۱۹ با «window.isContractorName = n => isContractorName(n)» آن را با تابعی جایگزین کرد که خودش را بی‌پایان صدا می‌زد (کارت پیمانکار بی‌گزارش، نوع کارت اشتباه). هرگز دوباره روی window ننویسید. */
  function isContractorName(n){
    const v = String(n || '').trim();
    if(!v) return false;
    if(NOT_CONTRACTOR.test(v)) return false;
    /* در پروندهٔ پیمانکاران «مشاور» یا «تیم کارفرما» علامت خورده */
    try{ const t = ctrTypeOf(v); if(t === 'cons' || t === 'emp' || t === 'own') return false; }catch(e){}
    // کاربران سامانه پیمانکار نیستند
    if(allPeopleNames().some(u => nameKey(u) === nameKey(v))) return false;
    return true;
  }

  let hrQuery = '', hrSort = 'men', hrState = '', hrDoc = '';

  /* نوار فیلتر گزارش نیروی انسانی — هم‌فرم فیلتر بقیهٔ تب‌ها */
  function hrFilterBarHtml(){
    const opt = (v, lb, cur) =>
      '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + lb + '</option>';
    return '<div class="toolbar filterbox hr-filter" id="hrFilter">'
      + '<span class="filter-title">فیلتر نیروی انسانی</span>'
      + '<div class="field"><label for="hrSort">مرتب‌سازی</label>'
      +   '<select id="hrSort">'
      +     opt('men','بیشترین نیرو', hrSort) + opt('days','بیشترین حضور', hrSort)
      +     opt('avg','بیشترین میانگین', hrSort) + opt('due','بیشترین مطالبات', hrSort)
      +     opt('name','نام', hrSort)
      +   '</select></div>'
      + '<div class="field"><label for="hrState">وضعیت</label>'
      +   '<select id="hrState">'
      +     opt('','همه', hrState) + opt('active','دارای حضور', hrState)
      +     opt('absent','بدون حضور', hrState) + opt('due','دارای مطالبات', hrState)
      +     opt('clear','تسویه‌شده', hrState) + opt('crit','نیازمند پیگیری', hrState)
      +   '</select></div>'
      + '<div class="field"><label for="hrDoc">سند</label>'
      +   '<select id="hrDoc">'
      +     opt('','همه', hrDoc) + opt('contract','دارای قرارداد', hrDoc)
      +     opt('nocontract','بدون قرارداد', hrDoc)
      +     opt('statement','دارای صورت وضعیت', hrDoc)
      +   '</select></div>'
      + '<button type="button" class="mini" id="hrReset">حذف فیلترها</button>'
      + '</div>';
  }

  /* وقتی فقط کارت یک پیمانکار لازم است (پنجرهٔ پیمانکار)، بقیهٔ کارت‌ها ساخته نمی‌شوند */
  let hrOnly = '';
  function hrReportHtml(rows, admin, dates, endFa){
    if(hrIssuesCtx == null){
      try{ hrIssuesCtx = ((dates && dates.length > 1) ? (rangeCache.issues || []) : (lastIssues || allIssues || [])); }catch(e){ hrIssuesCtx = []; }
      try{ return hrReportHtmlIn(rows, admin, dates, endFa); }finally{ hrIssuesCtx = null; }
    }
    return hrReportHtmlIn(rows, admin, dates, endFa);
  }
  function hrReportHtmlIn(rows, admin, dates, endFa){
    const days = dates || [];
    const A = admin || {};
    const list = k => Array.isArray(A[k]) ? A[k] : [];

    // تجمیع کار هر پیمانکار
    const byC = new Map();
    const blank = () => ({men:0, days:new Set(), acts:new Set(), zones:new Set(),
                          last:'', perDay:{}, byZone:new Map(), skills:new Set(),
                          onlyAdm:true, rows:[]});

    (rows || []).forEach(r => {
      // «نام — تخصص» اگر ادمین این ترکیب را جدا اعلام کرده باشد
      const c = rowContractor(r);
      if(!c || !isContractorName(c)) return;
      if(!byC.has(c)) byC.set(c, blank());
      const o = byC.get(c);
      o.onlyAdm = false;
      o.rows.push(r);
      o.men += menOf(r);
      const sk = String(pick(r,F.skill) || '').trim();
      if(sk) o.skills.add(sk);
      const dk = dayKey(pick(r,F.date));
      if(dk){
        o.days.add(dk);
        o.perDay[dk] = (o.perDay[dk] || 0) + menOf(r);
        if(!o.last || dk > o.last) o.last = dk;
      }
      const a2 = String(pick(r,F.activity) || '').trim();
      if(a2) o.acts.add(a2);
      const z = String(pick(r,F.zone) || '').trim();
      if(z){
        o.zones.add(z);
        if(!o.byZone.has(z)) o.byZone.set(z, {men:0, acts:new Set()});
        const zo = o.byZone.get(z);
        zo.men += menOf(r);
        if(a2) zo.acts.add(a2);
      }
    });

    // پیمانکارانی که فقط در بخش اداری هستند هم فهرست می‌شوند
    ['statements','contracts','minutes','letters'].forEach(k => {
      const kind = k === 'statements' ? 'statement'
                 : k === 'contracts'  ? 'contract'
                 : k === 'minutes'    ? 'minute' : 'letter';
      list(k).forEach(r => {
        const pn = String(admParty(kind, r) || '').trim();
        if(!pn || !isContractorName(pn)) return;
        if(hrOnly && !sameEntity(pn, hrOnly)) return;
        const hit = Array.from(byC.keys()).find(c => sameEntity(c, pn));
        if(!hit) byC.set(pn, blank());
      });
    });

    if(!byC.size)
      return '<div class="empty">در این بازه پیمانکاری کار نکرده است.</div>';

    // آخرین مورد اداری از هر نوع، برای یک پیمانکار
    const lastOf = (arr, kind, name) => {
      const hit = arr.filter(r => sameEntity(admParty(kind, r), name));
      if(!hit.length) return null;
      hit.sort((x,y) => {
        const dx = faToDate(admSentDate(kind, x)), dy = faToDate(admSentDate(kind, y));
        return (dy ? dy.getTime() : 0) - (dx ? dx.getTime() : 0);
      });
      return hit[0];
    };

    const avgOf = o => o.days.size ? (o.men / o.days.size) : 0;
    const dueOf = nm => {
      let a2 = 0, p2 = 0;
      stLive(list('statements').filter(r => sameEntity(admParty('statement', r), nm)))
        .forEach(r => {
          a2 += moneyNum(pick(r,AD.sAmount));
          p2 += paidOf(r);
        });
      return a2 - p2;
    };
    const cArr = Array.from(byC.entries()).sort((a,b) => {
      if(hrSort === 'days') return b[1].days.size - a[1].days.size;
      if(hrSort === 'avg')  return avgOf(b[1]) - avgOf(a[1]);
      if(hrSort === 'due')  return dueOf(b[0]) - dueOf(a[0]);
      if(hrSort === 'name') return String(a[0]).localeCompare(String(b[0]),'fa');
      return b[1].men - a[1].men;
    });
    const totalMen = cArr.reduce((n,x) => n + x[1].men, 0);

    let dueAll = 0, dueN = 0, activeN = 0;
    const dueMap = new Map();
    if(!hrOnly) cArr.forEach(([nm, o]) => { const d0 = dueOf(nm); dueMap.set(nm, d0); if(d0 > 0){ dueAll += d0; dueN++; } if(o.days.size) activeN++; });
    /* ====== داشبورد نیروی انسانی ======
       یک نگاه: نیروی امروز نسبت به روز قبل، روند کل نیرو، سهم هر پیمانکار
       و فهرست کوتاهِ آنچه پیگیری می‌خواهد (غیبت اخیر، کار بی‌قرارداد، مطالبات). */
    const head = hrOnly ? '' : (() => {
      const dk = days.map(d => dayKey(d));
      const totOf = k => cArr.reduce((n, x) => n + (x[1].perDay[k] || 0), 0);
      const series = days.map((d, i) => ({d, am: 0, pe: totOf(dk[i])}));
      const lastK = dk[dk.length - 1], prevK = dk[dk.length - 2];
      const nowMen = lastK ? totOf(lastK) : 0, prevMen = prevK ? totOf(prevK) : 0;
      const nowCtr = lastK ? cArr.filter(x => x[1].perDay[lastK]).length : 0;
      const dl = nowMen - prevMen;
      const lbl = d => { const p0 = faParts(d); return p0 ? toFa(p0[2]) + '/' + toFa(p0[1]) : toFa(d); };
      const tile = (lb, v, sub, cls) => '<div class="hrd-k' + (cls ? ' ' + cls : '') + '"><u>' + lb + '</u><b>' + v + '</b>' + (sub ? '<i>' + sub + '</i>' : '') + '</div>';
      const kpis = '<div class="hrd-ks">'
        + tile(days.length > 1 ? 'نیروی آخرین روز' : 'نیروی امروز', toFa(nowMen) + ' <small>نفر</small>',
            prevK ? '<em class="' + (dl > 0 ? 'up' : dl < 0 ? 'dn' : '') + '">' + (dl > 0 ? '▲ ' : dl < 0 ? '▼ ' : '') + toFa(Math.abs(dl)) + '</em> نسبت به روز قبل' : toFa(nowCtr) + ' پیمانکار')
        + tile('نفر-روز بازه', toFa(totalMen), 'میانگین ' + toFa(days.length ? Math.round(totalMen / days.length) : 0) + ' در روز')
        + tile('پیمانکاران فعال', toFa(activeN) + ' <small>از ' + toFa(cArr.length) + '</small>', cArr.length - activeN ? toFa(cArr.length - activeN) + ' بی‌حضور' : 'همه حاضر بوده‌اند')
        + tile('مطالبات', dueAll ? esc(arToman(dueAll)) : '۰', dueN ? toFa(dueN) + ' پیمانکار · تومان' : 'تسویه', dueAll ? 'bad' : '')
        + '</div>';
      const trend = days.length > 1
        ? '<div class="hrd-box"><div class="hrd-h"><b>روند نیروی کل</b><small>نفر در هر روز</small></div>'
          + lineChart2Html(series, lbl, {single: true, zeros: true, cls: 'lc2-mini', ltr: true}) + '</div>' : '';
      const top = cArr.filter(x => x[1].men > 0).slice().sort((a, b) => b[1].men - a[1].men).slice(0, 6);
      const mx = top.length ? top[0][1].men : 1;
      const share = top.length
        ? '<div class="hrd-box"><div class="hrd-h"><b>سهم نیرو</b><small>نفر-روز هر پیمانکار</small></div><div class="hrd-sh">'
          + top.map(([nm, o]) => '<button type="button" class="hrd-sr" data-hrprof="' + esc(nm) + '"><span class="hrd-av">' + avatarHtml(nm, 'sm', true) + '</span>'
            + '<span class="hrd-sn">' + esc(nm) + '</span><i class="hrd-sb"><i style="width:' + Math.max(4, Math.round(o.men / mx * 100)) + '%"></i></i>'
            + '<b>' + toFa(o.men) + '</b><small>' + toFa(totalMen ? Math.round(o.men * 100 / totalMen) : 0) + '٪</small></button>').join('')
          + '</div></div>' : '';
      /* پیگیری‌ها */
      const fu = [];
      if(days.length >= 5){
        const cut = dk[dk.length - 3];
        cArr.forEach(([nm, o]) => { if(o.days.size && o.last && o.last < cut) fu.push({nm, t: 'غیبت اخیر', s: 'آخرین حضور ' + lbl(days[dk.indexOf(o.last)] || o.last), c: 'warn'}); });
      }
      cArr.forEach(([nm, o]) => { if(o.men > 0 && !lastOf(list('contracts'), 'contract', nm)) fu.push({nm, t: 'کار بدون قرارداد', s: toFa(o.men) + ' نفر-روز', c: 'warn'}); });
      cArr.map(([nm]) => [nm, dueMap.get(nm) || 0]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4)
        .forEach(([nm, d0]) => fu.push({nm, t: 'مطالبات', s: arToman(d0) + ' تومان', c: 'bad'}));
      /* هر پیمانکار یک ردیف، با همهٔ برچسب‌هایش؛ مطالبات اول */
      const fg = new Map();
      fu.forEach(f => { const g = fg.get(f.nm) || {nm: f.nm, t: [], s: [], bad: false}; g.t.push(f.t); g.s.push(f.s); if(f.c === 'bad') g.bad = true; fg.set(f.nm, g); });
      const fl = Array.from(fg.values()).sort((a, b) => (b.bad - a.bad) || (b.t.length - a.t.length));
      const follow = fl.length
        ? '<div class="hrd-box"><div class="hrd-h"><b>نیاز به پیگیری</b><small>' + toFa(fl.length) + ' پیمانکار</small></div><div class="hrd-fu">'
          + fl.slice(0, 6).map(f => '<button type="button" class="hrd-f' + (f.bad ? ' bad' : '') + '" data-hrprof="' + esc(f.nm) + '"><span class="hrd-av">' + avatarHtml(f.nm, 'sm', true) + '</span>'
            + '<span class="hrd-fn"><b>' + esc(f.nm) + '</b><small>' + f.s.map(x => '<bdi>' + esc(x) + '</bdi>').join(' · ') + '</small></span><span class="hrd-ft">' + f.t.map(t => '<em' + (t === 'مطالبات' ? ' class="b"' : '') + '>' + t + '</em>').join('') + '</span></button>').join('')
          + (fl.length > 6 ? '<button type="button" class="hrd-more" data-hrchip="crit">' + toFa(fl.length - 6) + ' پیمانکار دیگر</button>' : '')
          + '</div></div>' : '';
      const cnt = {'': cArr.length, active: activeN, absent: cArr.length - activeN, due: dueN};
      const chips = '<div class="hrd-chips" role="group" aria-label="نمایش">'
        + [['', 'همه'], ['active', 'دارای حضور'], ['absent', 'بدون حضور'], ['due', 'مطالبات'], ['crit', 'پیگیری']].map(([k, lb]) =>
            '<button type="button" class="hrd-c' + (hrState === k ? ' on' : '') + '" data-hrchip="' + k + '">' + lb + (cnt[k] != null ? '<i>' + toFa(cnt[k]) + '</i>' : '') + '</button>').join('')
        + '</div>';
      return '<div class="td-hero hr-hero hrdb" id="secHr">'
        + '<div class="tdh-top"><span class="tdh-ic">' + TD_I.people + '</span>'
        +   '<div class="tdh-tx"><h2>نیروی انسانی</h2><small>' + toFa(days.length) + ' روز منتهی به '
        +     esc(stampFa(endFa) || endFa || '') + ' · ' + toFa(cArr.length) + ' پیمانکار</small></div></div>'
        + kpis + '<div class="hrd-grid">' + trend + share + '</div>' + follow + chips
        + '</div>';
    })();

    const dayLabel2 = d => {
      const p = faParts(d);
      return p ? (toFa(p[2]) + '/' + toFa(p[1])) : toFa(d);
    };

    const cards = (hrOnly ? cArr.filter(([nm]) => sameEntity(nm, hrOnly)) : cArr).map(([name, o]) => {
      const present = o.days.size;
      const avg = present ? Math.round(o.men / present) : 0;
      const absent = Math.max(0, days.length - present);

      // نفرات هر روز بازه برای این پیمانکار
      const series = days.map(d => ({d, men: o.perDay[dayKey(d)] || 0}));
      const nz = series.filter(x => x.men > 0);
      const hiD = nz.length ? nz.reduce((a,b) => b.men > a.men ? b : a) : {men:0, d:''};
      const loD = nz.length ? nz.reduce((a,b) => b.men < a.men ? b : a) : {men:0, d:''};

      // تقویم حضور و غیاب
      const cal = '<div class="att-grid">' + series.map(x =>
          '<span class="att' + (x.men ? ' on' : ' off') + '" '
          + 'title="' + esc(dayLabel2(x.d)) + ' — '
          + (x.men ? toFa(x.men) + ' نفر' : 'غیبت') + '">'
          + '<u>' + esc(dayLabel2(x.d)) + '</u>'
          + '<b>' + (x.men ? toFa(x.men) : '—') + '</b></span>').join('')
        + '</div>'
        + '<div class="att-legend">'
        +   '<span class="al on">حضور ' + toFa(present) + ' روز</span>'
        +   '<span class="al off">غیبت ' + toFa(absent) + ' روز</span>'
        + '</div>';

      /* ستون‌های سادهٔ نفرات هر روز؛ نمودار خطیِ قبلی با راهنمای امانی/پیمانی
         برای یک پیمانکار معنایی نداشت. */
      /* روند نیروی یک پیمانکار: خط و سطح نرم با برچسب روزها؛ روزهای
         غیبت روی خط صفر با نقطهٔ قرمز دیده می‌شوند. ستون‌های قبلی در
         نمای ماهانه روی وب باریک و شلوغ می‌شدند. */
      

      const st = lastOf(list('statements'), 'statement', name);
      const ct = lastOf(list('contracts'),  'contract',  name);

      // مطالبات از همهٔ صورت‌وضعیت‌های همان پیمانکار
      let amt = 0, paid = 0, payDate = '';
      stLive(list('statements').filter(r => sameEntity(admParty('statement', r), name)))
        .forEach(r => {
          amt  += moneyNum(pick(r,AD.sAmount));
          const pv = paidOf(r);
          paid += pv;
          const pd = pick(r,AD.sPayDate);
          if(pv && pd){
            const d1 = faToDate(pd), d2 = faToDate(payDate);
            if(!payDate || (d1 && d2 && d1 > d2)){ payDate = pd; }
          }
        });
      const due = amt - paid;

      /* مدت عدم پرداخت از تاریخ ارسال به بررسی کارفرما شمرده می‌شود،
         چون از آن لحظه سند دست کارفرماست و تأخیر به او منتسب است.
         برای اسنادی که هنوز به کارفرما نرفته‌اند عددی ساخته نمی‌شود. */
      let oldestOpen = '', openCount = 0;
      stLive(list('statements').filter(r => sameEntity(admParty('statement', r), name)))
        .forEach(r => {
          const a2 = moneyNum(pick(r,AD.sAmount));
          const p2 = paidOf(r);
          if(a2 - p2 <= 0) return;
          openCount++;
          const d0 = (typeof clientStart === 'function') ? clientStart(r) : '';
          if(!d0) return;
          const x = faToDate(d0), y = faToDate(oldestOpen);
          if(!oldestOpen || (x && y && x < y)) oldestOpen = d0;
        });
      const dueDays = oldestOpen ? daysSince(oldestOpen) : null;

      const kv2 = (lb, v, cls) => v
        ? '<span class="kv' + (cls ? ' ' + cls : '') + '"><i>' + esc(lb) + '</i>'
          + '<b>' + esc(v) + '</b></span>' : '';

      

      // هشدار: مطالبات مانده یا نبود قرارداد با وجود کارکرد
      // هشدارهای اداری همان پیمانکار، با همان قواعد بخش اداری
      let admCrit = 0;
      [['statements','statement'],['contracts','contract'],
       ['minutes','minute'],['letters','letter']].forEach(([key, kd]) => {
        list(key).filter(r => sameEntity(admParty(kd, r), name)).forEach(r => {
          if(admCardAlert(kd, r)) admCrit++;
        });
      });
      const crit = (due > 0 && amt > 0) || admCrit > 0;
      const critWhy = admCrit
        ? (toFa(admCrit) + ' مورد اداری نیازمند پیگیری')
        : ('مطالبات ' + arToman(due) + ' تومان');
      /* همهٔ قراردادهای این پیمانکار (اصل، بی الحاقیه‌ها)؛ قبلاً فقط آخرینش نمایش داده می‌شد */
      const cNos = [];
      list('contracts').filter(r => sameEntity(admParty('contract', r), name) && !String(pick(r,AD.cAdd) || '').trim())
        .forEach(r => { const n = String(pick(r,AD.cNo) || '').trim(); if(n && !cNos.some(x => toEn(x).replace(/\s+/g, '').toUpperCase() === toEn(n).replace(/\s+/g, '').toUpperCase())) cNos.push(n); });
      const cNo = cNos.length ? cNos.slice(0, 3).map(toFa).join(' · ') + (cNos.length > 3 ? ' و ' + toFa(cNos.length - 3) + ' دیگر' : '') : (ct ? pick(ct,AD.cNo) : (st ? pick(st,AD.sCno) : ''));
      const cTitle = ct ? String(pick(ct,AD.cTitle) || '').trim() : '';
      const skillTxt = Array.from(o.skills || []).slice(0,2).join('، ');
      const stName = st ? String(pick(st,AD.sName) || '').trim() : '';
      const subLine = cTitle || skillTxt || stName || 'بدون قرارداد';

      /* سرِ کارت مثل بقیهٔ کارت‌های برنامه: عکس/حرف، نام، یک برچسب
         کوتاه، و بعد کپسول‌های عددی که همه یک شکل‌اند. */
      const hs = (lb, v, cls) => '<span class="hv-s' + (cls ? ' ' + cls : '') + '">'
        + '<u>' + esc(lb) + '</u><b>' + esc(v) + '</b></span>';

      return '<div class="rv adm-k hr-card' + (crit ? ' crit' : '') + '" '
        + 'data-hr="' + esc(name) + '" '
        + 'data-present="' + present + '" data-due="' + (due > 0 ? 1 : 0) + '" '
        + 'data-amt="' + (amt > 0 ? 1 : 0) + '" data-crit="' + (crit ? 1 : 0) + '" '
        + 'data-ct="' + (ct ? 1 : 0) + '" data-st="' + (st ? 1 : 0) + '">'
        + '<div class="hr-head hv2">'
        +   '<span class="hv-ava">' + avatarHtml(name, '', true) + '</span>'
        +   '<span class="hv-id">'
        +     '<b class="hv-name" data-hrprof="' + esc(name) + '" '
        +       'title="پروندهٔ ' + esc(name) + '">' + esc(name) + '</b>'
        +     '<span class="hv-tag' + (subLine === 'بدون قرارداد' ? ' none' : '') + '">'
        +       esc(subLine) + '</span>'
        +   '</span>'
        +   (o.onlyAdm || days.length < 2 ? '' : (() => {
              const L = series.slice(-14), m2 = Math.max(1, ...L.map(x => x.men));
              return '<span class="hv-spk" title="نفرات ' + toFa(L.length) + ' روز آخر">' + L.map(x => '<i class="' + (x.men ? 'on' : 'off') + '" style="height:' + (x.men ? Math.max(18, Math.round(x.men / m2 * 100)) : 10) + '%"></i>').join('') + '</span>';
            })())
        +   '<span class="hv-stats">'
        +     (o.onlyAdm ? ''
              : hs('حضور', toFa(present) + '/' + toFa(days.length), present ? '' : 'zero')
                + hs('نفر-روز', toFa(o.men)))
        +     (due > 0 ? hs('مطالبات', arToman(due) + ' تومان', 'bad')
              : (amt ? hs('مالی', 'تسویه', 'ok') : ''))
        +     (cNo ? hs(cNos.length > 1 ? toFa(cNos.length) + ' قرارداد' : 'قرارداد', toFa(cNo), cNos.length > 1 ? 'multi' : '').replace('<span class="hv-s', '<span title="' + esc(cNos.map(toFa).join('، ')) + '" class="hv-s') : '')
        +   '</span>'
        +   (crit
              ? '<span class="sec-alert-wrap" title="' + esc(critWhy) + '">'
                + '<span class="sec-alert"><svg viewBox="0 0 24 24" fill="none" '
                + 'stroke="currentColor" stroke-width="2.2" stroke-linecap="round">'
                + '<path d="M12 7.5v6"/><path d="M12 17h.01"/></svg></span>'
                + '<span class="sec-count">' + toFa(admCrit || 1) + '</span></span>'
              : '')
        +   '<span class="hr-ar">▾</span>'
        + '</div>'
        + (() => {
            /* ====== بدنهٔ کارت v2: سه زبانه ======
               «خلاصه» برای یک نگاه، «کارکرد» برای جزئیات حضور و محل‌ها،
               «مالی و اسناد» برای مطالبات و پرونده. همین بدنه در پنجرهٔ
               پروندهٔ پیمانکار (از هر جای برنامه) هم عیناً نشان داده می‌شود. */
            /* ====== مالی و اسناد پیمانکار v3 (مبالغ به تومان) ======
               بالا: مطالبات و درصد پرداخت؛ بعد مصرف قرارداد، سن
               بدهی، روند تجمعی صورت وضعیت و پرداخت، فهرست صورت‌وضعیت‌ها
               و در آخر پروندهٔ اسناد با آخرین موارد. همه قابل کلیک‌اند. */
            const {docs, docTiles, feedRows, feed} = ctDocsParts(name, list);

            const pct = amt ? Math.min(100, Math.round(paid / amt * 100)) : 0;
            const tile = (lb, v, sub, cls) => '<div class="hrk' + (cls ? ' ' + cls : '') + '"><u>' + lb + '</u><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
            const C2 = 2 * Math.PI * 16;
            const attPct = days.length ? present / days.length : 0;
            /* خط وضعیت بالای خلاصه — امروز در کارگاه یا غیبت پیاپی، مطالبات، اسناد بحرانی؛ هر مورد به زبانهٔ خودش می‌رود */
            const vWork = series.filter(x => !isFridayFa(x.d)), vAvg = a2 => a2.length ? a2.reduce((t, x) => t + x.men, 0) / a2.length : 0;
            const vdW = vWork.length >= 12 ? Math.round(vAvg(vWork.slice(-6)) - vAvg(vWork.slice(-12, -6))) : null;
            let vAbs = 0; for(let k = vWork.length - 1; k >= 0 && !vWork[k].men; k--) vAbs++;
            const vLast = series.length ? series[series.length - 1] : null;
            /* خط وضعیت — کاشی‌های هشدار: آیکون در مربع رنگی، عدد درشت و توضیح کوتاه زیرش، کل کاشی کلیک‌خور به زبانهٔ خودش */
            const VI = {work:'<path d="M8 7V3M16 7V3M4 11h16"/><rect x="4" y="5" width="16" height="16" rx="2.5"/>', fin:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>', docs:'<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M12 12v3M12 18h.01"/>', '':'<circle cx="12" cy="12" r="8.5"/><path d="M12 8v4M12 16h.01"/>'};
            const vp = (tone, big, sm, go) => '<button type="button" class="ctv ctv2 t-' + tone + '"' + (go ? ' data-hrtabgo="' + go + '"' : '') + '><span class="ctv-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (VI[go] || VI['']) + '</svg></span><span class="ctv-tx"><b>' + big + '</b><small>' + sm + '</small></span></button>';
            const verdict = '<div class="ctv-row">'
              + (o.onlyAdm ? vp('mute', 'بدون گزارش', 'گزارش کارگاهی در این بازه نیست', '')
                 : vAbs >= 2 ? vp('bad', toFa(vAbs) + ' روز', 'غیبت پیاپی در روزهای کاری', 'work')
                 : vLast && vLast.men ? vp('ok', toFa(vLast.men) + ' نفر', 'حاضر در کارگاه · ' + esc(dayLabel2(vLast.d)), 'work')
                 : vp('warn', 'غایب', 'آخرین روز کاری حاضر نبود', 'work'))
              + (amt ? (due > 0 ? vp(dueDays != null && dueDays > 60 ? 'bad' : 'warn', esc(arToman(due)) + ' تومان', 'مطالبات باز', 'fin') : vp('ok', 'تسویه', 'همهٔ صورت‌وضعیت‌ها پرداخت شده', 'fin')) : '')
              + (admCrit ? vp('bad', toFa(admCrit) + ' سند', 'اسناد بحرانی', 'docs') : '')
              + '</div>';
            const sumPane = verdict + (o.onlyAdm ? '<div hidden>' : '<div class="hrk-row">')
              + (o.onlyAdm ? '' :
                  '<div class="hrk ring"><svg viewBox="0 0 40 40"><circle class="bg" cx="20" cy="20" r="16"/>'
                  + '<circle class="fg" cx="20" cy="20" r="16" style="--c:' + C2.toFixed(1) + ';--o:' + (C2 * (1 - attPct)).toFixed(1) + '"/></svg>'
                  + '<span><b>' + toFa(present) + '<i>/' + toFa(days.length) + '</i></b><u>روز حضور</u></span></div>'
                  + tile('میانگین روزانه', toFa(avg) + ' نفر', vdW ? '<span class="' + (vdW > 0 ? 'up' : 'dn') + '">' + (vdW > 0 ? '▲ ' : '▼ ') + toFa(Math.abs(vdW)) + ' نفر نسبت به هفتهٔ قبل</span>' : 'در روزهای حضور')
                  + tile('بیشترین نیرو', hiD.men ? toFa(hiD.men) + ' نفر' : '—', hiD.men ? 'در روز ' + dayLabel2(hiD.d) : ''))
              /* مطالبات دیگر اینجا تکرار نمی‌شود (کاشی وضعیت بالا و زبانهٔ مالی دارندش)؛ جایش کارکرد کل بازه به نفر-روز */
              + (o.onlyAdm ? '' : tile('کارکرد بازه', toFa(series.reduce((t, x) => t + (x.men || 0), 0)) + ' نفر-روز', toFa(present) + ' روز کاری'))
              + '</div>'
              /* نفرات هر روز، بالای افزایش و کاهش نیرو */
              + (o.onlyAdm ? '<div class="hr-note">در این بازه گزارش کارگاهی برای این پیمانکار ثبت نشده؛ فقط پروندهٔ اداری دارد.</div>'
                  : (() => {
                    /* نمودار ستونی نفرات هر روز (پیش‌فرض) یا تقویم روزها؛ انتخاب روی همین دستگاه می‌ماند */
                    let vw = 'ch'; try{ vw = localStorage.getItem('siteLogM.attv') || 'ch'; }catch(e){}
                    /* بازهٔ بلند (فصل، سال): هر ستون یک هفته (میانگین روزهای حضور) تا ستون‌ها دیده شوند */
                    const series0 = series, wk = series0.length > 62;
                    const serC = wk ? (function(){ const out = []; for(let i = series0.length; i > 0; i -= 7){ const g = series0.slice(Math.max(0, i - 7), i), on = g.filter(x => x.men);
                        out.unshift({d: g[g.length - 1].d, men: on.length ? Math.round(on.reduce((t, x) => t + x.men, 0) / on.length) : 0, wk: 1}); } return out; })() : series0;
                    const mx = Math.max(1, ...serC.map(x => x.men)), n = serC.length || 1;
                    const step = Math.max(1, Math.ceil(n / 8));
                    /* متن برچسب‌ها بیرون از svg (svg کشیده می‌شود و متنِ داخلش هم کج و کشیده می‌شد) */
                    const xl = '<div class="att-xl" dir="ltr">' + serC.map((x, i) => (i % step === 0 && (i === n - 1 || n - 1 - i >= step * .6)) || i === n - 1 ? '<span style="left:' + ((i + .5) / n * 100).toFixed(2) + '%"' + (i === n - 1 ? ' class="last"' : '') + '>' + esc(dayLabel2(x.d)) + '</span>' : '').join('') + '</div>';
                    /* نمودار نو با HTML (svg کشیده گوشه‌ها و فاصله‌ها را کج می‌کرد): میلهٔ گرد با گرادیان، غیبت نقطه روی خط پایه،
                       خط‌چین میانگین، عدد روی بیشترین و آخرین روز، راهنمای شناور تاریخ و نفر، محور عمودی کم‌رنگ */
                    const onD = series0.filter(x => x.men), av = onD.length ? onD.reduce((t, x) => t + x.men, 0) / onD.length : 0;
                    const hiI = serC.reduce((b, x, i) => x.men > (serC[b] || {men: -1}).men ? i : b, 0);
                    const pc = v => (v / mx * 100).toFixed(2) + '%';
                    const cols = serC.map((x, i) => { const last = i === n - 1, lab = x.men && (i === hiI || last);
                      return '<span class="a2c' + (x.men ? '' : ' off') + (last ? ' last' : '') + (i === hiI && x.men ? ' hi' : '') + '" data-t="' + (x.wk ? 'هفتهٔ منتهی به ' : '') + esc(dayLabel2(x.d)) + ' · ' + (x.men ? (x.wk ? 'میانگین ' : '') + toFa(x.men) + ' نفر' : 'غیبت') + '">'
                        + (x.men ? '<i style="height:' + pc(x.men) + '">' + (lab ? '<b>' + toFa(x.men) + '</b>' : '') + '</i>' : '<i class="z"></i>') + '</span>'; }).join('');
                    /* نمودار سطحی (به‌جای ستون‌های پهن و کشیده): خط نفرات هر روز با سطح گرادیانی زیرش، خط‌چین میانگین،
                       غیبت = نقطهٔ قرمز روی خط پایه، نقطهٔ بیشترین و آخرین روز؛ ستون‌های نامرئی فقط برای راهنمای شناور */
                    const gid = 'a2g' + Math.random().toString(36).slice(2, 8);
                    const PXn = i => (i + .5) / n * 600, PYn = v => 150 - v / mx * 150;
                    /* منحنی نرم (Catmull-Rom → Bézier) که از ۰ و بیشینه بیرون نمی‌زند */
                    const smooth = P => { if(P.length < 3) return P.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
                      let d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1);
                      for(let i = 0; i < P.length - 1; i++){ const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
                        const cl = y => Math.max(0, Math.min(150, y));
                        const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = cl(p1[1] + (p2[1] - p0[1]) / 6), c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = cl(p2[1] - (p3[1] - p1[1]) / 6);
                        d += ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1); }
                      return d; };
                    const PTS = serC.map((x, i) => [PXn(i), PYn(x.men || 0)]);
                    const lnD = smooth(PTS);
                    const arD = lnD + ' L' + PXn(n - 1).toFixed(1) + ' 150 L' + PXn(0).toFixed(1) + ' 150 Z';
                    /* میانگین متحرک ۷ روزه (روزهای حضور) */
                    const MW = wk ? 3 : 7, MA = serC.map((x, i) => { const g = serC.slice(Math.max(0, i - MW + 1), i + 1).filter(y => y.men); return g.length ? g.reduce((t, y) => t + y.men, 0) / g.length : 0; });
                    const maD = n >= MW + 2 ? smooth(MA.map((v, i) => [PXn(i), PYn(v)])) : '';
                    const svgA = '<svg class="a2svg" viewBox="0 0 600 150" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".42"/><stop offset=".65" stop-color="currentColor" stop-opacity=".1"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>'
                      + '<path class="ar" fill="url(#' + gid + ')" d="' + arD + '"/>'
                      + (maD ? '<path class="ma" d="' + maD + '" vector-effect="non-scaling-stroke"/>' : '')
                      + '<path class="glw" d="' + lnD + '" vector-effect="non-scaling-stroke"/><path class="ln" d="' + lnD + '" vector-effect="non-scaling-stroke"/></svg>';
                    const chart = '<div class="att-ch att-ch2 atx-ar">'
                      + '<div class="a2y" aria-hidden="true"><span style="bottom:100%">' + toFa(mx) + '</span><span style="bottom:50%">' + toFa(Math.round(mx / 2)) + '</span><span style="bottom:0">۰</span></div>'
                      + '<div class="a2p" dir="ltr"><i class="a2g" style="bottom:50%"></i><i class="a2g" style="bottom:100%"></i>'
                      +   (av ? '<i class="a2avg" style="bottom:' + pc(av) + '"></i>' : '')
                      +   (n > 1 ? svgA : '')
                      /* نقطه‌های روی منحنی: هم‌مختصات خود خط (نه بالای ستون نامرئی) */
                      +   '<div class="a2pts">' + serC.map((x, i) => x.men ? '<i class="a2pt' + (i === hiI ? ' hi' : '') + (i === n - 1 ? ' last' : '') + '" style="left:' + ((i + .5) / n * 100).toFixed(2) + '%;bottom:' + (x.men / mx * 100).toFixed(2) + '%">' + ((i === hiI || i === n - 1) ? '<b>' + toFa(x.men) + '</b>' : '') + '</i>' : '').join('') + '</div>'
                      +   '<div class="a2b">' + cols + '</div></div>' + xl + '</div>'
                      + '<div class="att-legend"><span class="al on">حضور ' + toFa(present) + ' روز</span><span class="al off">غیبت ' + toFa(absent) + ' روز</span>' + (n >= MW + 2 ? '<span class="al ma">میانگین ' + toFa(MW) + (wk ? ' هفته‌ای' : ' روزه') + '</span>' : '') + (wk ? '<span class="al wk">هر نقطه یک هفته</span>' : '') + '</div>';
                    /* نماهای دیگر همین بازه — روند (میانگین ۷ روزه)، ترکیب استادکار/شاگرد، تخصص‌ها، محل‌ها؛ انتخاب روی همین دستگاه می‌ماند */
                    const RW = o.rows || [], fa1 = v => toFa(Math.round(v * 10) / 10);
                    const xy = (i, v, mxv) => [((i + .5) / n * 600).toFixed(1), (150 - v / (mxv || 1) * 140).toFixed(1)];
                    const trend = (function(){ if(n < 2) return '<div class="hr-note">برای روند دست‌کم دو روز لازم است.</div>';
                      const win = wk ? 3 : 7, ma = serC.map((x, i) => { const g = serC.slice(Math.max(0, i - win + 1), i + 1).filter(y => y.men); return g.length ? g.reduce((t, y) => t + y.men, 0) / g.length : 0; });
                      const pts = serC.map((x, i) => xy(i, x.men, mx)), mp = ma.map((v, i) => xy(i, v, mx));
                      const area = 'M' + pts[0][0] + ',150 L' + pts.map(q => q.join(',')).join(' L') + ' L' + pts[pts.length - 1][0] + ',150 Z';
                      const line = 'M' + mp.map(q => q.join(',')).join(' L');
                      const half = Math.floor(n / 2), a1 = ma[half - 1] || 0, a2 = ma[n - 1] || 0, dlt = a1 ? Math.round((a2 - a1) / a1 * 100) : 0;
                      return '<div class="att-ch att-ch2 atx-tr"><div class="a2y" aria-hidden="true"><span style="bottom:100%">' + toFa(mx) + '</span><span style="bottom:50%">' + toFa(Math.round(mx / 2)) + '</span><span style="bottom:0">۰</span></div>'
                        + '<div class="a2p" dir="ltr"><i class="a2g" style="bottom:50%"></i><i class="a2g" style="bottom:100%"></i>'
                        + '<svg viewBox="0 0 600 150" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="' + area + '"/><path class="ln" d="' + line + '" vector-effect="non-scaling-stroke"/></svg></div>' + xl + '</div>'
                        + '<div class="att-legend"><span class="al tr-a">' + (wk ? 'میانگین هفتگی' : 'نفرات روزانه') + '</span><span class="al tr-l">میانگین ' + toFa(win) + (wk ? ' هفته‌ای' : ' روزه') + '</span>'
                        + (a1 ? '<span class="al tr-d ' + (dlt >= 0 ? 'up' : 'dn') + '">' + (dlt >= 0 ? '▲ ' : '▼ ') + toFa(Math.abs(dlt)) + '٪ نیمهٔ دوم بازه نسبت به نیمهٔ اول</span>' : '') + '</div>'; })();
                    const mixV = (function(){ const D = new Map(); RW.forEach(r => { const dk = dayKey(pick(r,F.date)); if(!dk) return; const a = D.get(dk) || {os: 0, sh: 0};
                        a.os += +toEn(String(pick(r,F.ostad) || 0)) || 0; a.sh += +toEn(String(pick(r,F.shagerd) || 0)) || 0; D.set(dk, a); });
                      const S = serC.map(x => { if(!x.wk) return D.get(x.d) || {os: 0, sh: 0}; const i0 = series0.findIndex(y => y.d === x.d), g = series0.slice(Math.max(0, i0 - 6), i0 + 1).map(y => D.get(y.d)).filter(y => y && (y.os + y.sh));
                        return g.length ? {os: Math.round(g.reduce((t, y) => t + y.os, 0) / g.length), sh: Math.round(g.reduce((t, y) => t + y.sh, 0) / g.length)} : {os: 0, sh: 0}; });
                      const tOs = Array.from(D.values()).reduce((t, y) => t + y.os, 0), tSh = Array.from(D.values()).reduce((t, y) => t + y.sh, 0); if(!(tOs + tSh)) return '<div class="hr-note">استادکار و شاگرد جدا ثبت نشده است.</div>';
                      const m2 = Math.max(1, ...S.map(y => y.os + y.sh));
                      const cs = S.map((y, i) => { const tt = y.os + y.sh, os = tt ? Math.round(y.os / tt * 100) : 0; return '<span class="a2c' + (tt ? '' : ' off') + '" data-t="' + esc(dayLabel2(serC[i].d)) + ' · استادکار ' + toFa(y.os) + ' · شاگرد ' + toFa(y.sh) + '">'
                        + (tt ? '<i class="mx" style="height:' + (tt / m2 * 100).toFixed(2) + '%;--os:' + os + '%"></i>' : '<i class="z"></i>') + '</span>'; }).join('');
                      return '<div class="att-ch att-ch2 atx-mx"><div class="a2y" aria-hidden="true"><span style="bottom:100%">' + toFa(m2) + '</span><span style="bottom:50%">' + toFa(Math.round(m2 / 2)) + '</span><span style="bottom:0">۰</span></div>'
                        + '<div class="a2p" dir="ltr"><i class="a2g" style="bottom:50%"></i><i class="a2g" style="bottom:100%"></i><div class="a2b">' + cs + '</div></div>' + xl + '</div>'
                        + '<div class="att-legend"><span class="al mx-o">استادکار ' + toFa(tOs) + ' نفر-روز</span><span class="al mx-s">شاگرد ' + toFa(tSh) + ' نفر-روز</span><span class="al">هر استادکار ' + fa1(tOs ? tSh / tOs : 0) + ' شاگرد</span></div>'; })();
                    const hbars = (L, unit, empty) => { if(!L.length) return '<div class="hr-note">' + empty + '</div>'; const tot = L.reduce((t, x) => t + x.v, 0) || 1, m3 = L[0].v || 1;
                      return '<div class="atx-hb">' + L.slice(0, 8).map((x, i) => '<div class="hb-r' + (i ? '' : ' top') + '"><span class="hb-l" title="' + esc(x.k) + '">' + esc(x.k) + '</span><span class="hb-b"><i style="width:' + (x.v / m3 * 100).toFixed(1) + '%"></i></span><span class="hb-v"><b>' + toFa(x.v) + '</b> ' + unit + '<u>' + toFa(Math.round(x.v / tot * 100)) + '٪' + (x.d ? ' · ' + toFa(x.d) + ' روز' : '') + '</u></span></div>').join('')
                        + (L.length > 8 ? '<div class="hb-more">و ' + toFa(L.length - 8) + ' مورد دیگر</div>' : '') + '</div>'; };
                    const skV = (function(){ const M = new Map(); RW.forEach(r => { const k = String(pick(r,F.skill) || '').trim() || 'بدون تخصص', dk = dayKey(pick(r,F.date)); const a = M.get(k) || {k, v: 0, ds: new Set()}; a.v += menOf(r); if(dk) a.ds.add(dk); M.set(k, a); });
                      return hbars(Array.from(M.values()).map(x => ({k: x.k, v: x.v, d: x.ds.size})).filter(x => x.v).sort((a, b) => b.v - a.v), 'نفر-روز', 'تخصصی ثبت نشده است.'); })();
                    const znV = hbars(Array.from(o.byZone || new Map()).map(([k, x]) => ({k, v: x.men})).filter(x => x.v).sort((a, b) => b.v - a.v), 'نفر-روز', 'محلی ثبت نشده است.');
                    /* روزهای هفته — میانگین نفرات هر روز هفته (روزهای حضور) */
                    const wdV = (function(){ const WD = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'], M = new Map();
                      series0.forEach(x => { if(!x.men) return; const dt = faToDate(x.d); if(!dt) return; const k = WD[dt.getDay()]; const a = M.get(k) || {k, s: 0, d: 0}; a.s += x.men; a.d++; M.set(k, a); });
                      return hbars(Array.from(M.values()).map(a => ({k: a.k, v: Math.round(a.s / a.d * 10) / 10, d: a.d})).sort((a, b) => b.v - a.v), 'نفر', 'روز حضوری در این بازه نیست.'); })();
                    /* «روند» حذف شد — نمودار «نفرات» خودش منحنی و میانگین ۷ روزه را دارد */
                    const VS = [['ch', 'نفرات'], ['mx', 'ترکیب'], ['sk', 'تخصص'], ['zn', 'محل'], ['wd', 'روز هفته'], ['cal', 'تقویم']];
                    o.__mixV = mixV; o.__chart = chart;
                    if(!VS.some(x => x[0] === vw)) vw = 'ch';
                    return '<div class="att-wrap" data-v="' + vw + '"><div class="rc-title">نیروی کارگاه' + (av ? '<span class="a2avgc"><i></i>میانگین ' + toFa(Math.round(av * 10) / 10) + ' نفر</span>' : '') + '<span class="att-sw">' + VS.map(x => '<button type="button" data-attv="' + x[0] + '">' + x[1] + '</button>').join('') + '</span></div>'
                      + '<div class="att-v-ch">' + chart + '</div><div class="att-v-tr">' + trend + '</div><div class="att-v-mx">' + mixV + '</div><div class="att-v-sk">' + skV + '</div><div class="att-v-zn">' + znV + '</div><div class="att-v-wd">' + wdV + '</div><div class="att-v-cal">' + cal + '</div></div>';
                  })())
              + (() => {
                  /* موانع مربوط به همین پیمانکار در بازه (از گزارش‌های روزانه) */
                  const nn = normName(name);
                  const rel = (hrIssuesCtx || []).filter(r => {
                    const w = String(pick(r,I.who) || '').trim();
                    const t = String(pick(r,I.text) || '');
                    return (w && sameEntity(w, name)) || (nn && nn.length > 2 && normName(t).indexOf(nn) !== -1);
                  });
                  /* موانعِ لیست فعالیت که این پیمانکار گیرِ آن‌ها ثبت شده */
                  const act = [];
                  try{ tbCache.items.forEach(list => list.forEach(it => { if(it.ctr && sameEntity(it.ctr, name)) act.push(it); })); }catch(e){}
                  act.sort((x, y) => (y.open - x.open) || String(dayKey(faDateOf(y.date) || '')).localeCompare(String(dayKey(faDateOf(x.date) || ''))));
                  const actHtml = act.length ? '<div class="rc-sub">از لیست فعالیت</div>' + act.map(it => {
                      const tr = taskById(it.task);
                      return '<div class="hri-r act' + (it.open ? ' open' : ' done') + '"><i></i><span>' + esc(it.text || '—') + '</span>'
                        + '<small>' + esc(toFa(faDate(faDateOf(it.date)) || '')) + (it.skill ? ' · ' + esc(it.skill) : '')
                        + (tr ? ' · ' + esc(pick(tr,T.title) || '') : '') + ' · ' + (it.open ? 'باز' : 'رفع شده') + '</small></div>';
                    }).join('') : '';
                  /* بدنهٔ موانع (همان قبلی، بدون پنجرهٔ تاشو) */
                  let blkBody = '';
                  if(!rel.length && !act.length) blkBody = '<div class="hr-note">در این بازه مانعی برای این پیمانکار ثبت نشده است. ✓</div>';
                  else if(!rel.length) blkBody = '<div class="hr-iss">' + actHtml + '</div>';
                  else{
                    const byZ = new Map();

                    /* همهٔ موانع، تازه‌ترین بالا؛ چهار تای اول باز و بقیه با «نمایش همه».
                       با زدن روی هر طبقه/محل فقط موانع همان‌جا دیده می‌شود. */
                    const all = issGroup(rel.slice().sort((x, y) => String(pick(y,F.date) || '').localeCompare(String(pick(x,F.date) || ''))),
                      r => pick(r,I.text), r => pick(r,F.date), r => pick(r,I.zone));
                    all.forEach(g => { const z = String(pick(g.r,I.zone) || 'بدون محل').trim() || 'بدون محل'; byZ.set(z, (byZ.get(z) || 0) + 1); });
                    blkBody = '<div class="hr-iss" data-hri="1"><div class="hri-z">'
                      + '<button type="button" class="on" data-hriz="">همه<b>' + toFa(all.length) + '</b></button>'
                      + Array.from(byZ).sort((a2, b2) => b2[1] - a2[1]).map(([z, c]) =>
                          '<button type="button" data-hriz="' + esc(z) + '">' + esc(z) + '<b>' + toFa(c) + '</b></button>').join('') + '</div>'
                      + all.map((g, i) => { const r = g.r; return '<div class="hri-r' + (i >= 4 ? ' more' : '') + (g.n > 1 ? ' rep' : '') + '" data-z="' + esc(String(pick(r,I.zone) || 'بدون محل').trim() || 'بدون محل') + '"><i></i><span>' + esc(String(pick(r,I.text) || '—')) + '</span>'
                          + '<small>' + esc(toFa(stampFa(pick(r,F.date)) || pick(r,F.date) || '')) + (pick(r,I.zone) ? ' · ' + esc(pick(r,I.zone)) : '')
                          + (pick(r,I.who) ? ' · ' + esc(pick(r,I.who)) : '') + issRepHtml(g) + '</small></div>'; }).join('')
                      + (all.length > 4 ? '<button type="button" class="hri-all" data-hriall="1">نمایش همهٔ ' + toFa(all.length) + ' مانع</button>' : '')
                      + actHtml
                      + '</div>';
                  }
                  const blkN = rel.length + act.filter(x => x.open).length;
                  /* فعالیت‌های اجرایی همین پیمانکار، همان ردیف‌های لیست فعالیت */
                  let tks = [];
                  try{ tks = (tasksAll || []).filter(t => !t.__adm && taskGroupOf(t) === 'اجرایی' && taskCtrKeys(t).some(c => c !== TK_NO_CTR && sameEntity(c, name))); }catch(e){}
                  const stOrd = {todo:0, doing:1, none:1, done:2};
                  tks.sort((x, y) => ((stOrd[taskStatus(x).cls] || 0) - (stOrd[taskStatus(y).cls] || 0)) || ((flrLate(y) ? 1 : 0) - (flrLate(x) ? 1 : 0)));
                  const tOpen = tks.filter(t => taskStatus(t).cls !== 'done').length, tLate = tks.filter(t => { try{ return flrLate(t); }catch(e){ return false; } }).length;
                  const actList = tks.length ? '<div class="rct-l">' + tks.map(t => {
                      const st = taskStatus(t), due = pick(t,T.due), pl = (function(){ try{ return taskPlaceText(t); }catch(e){ return ''; } })();
                      let late = false; try{ late = flrLate(t); }catch(e){}
                      return '<button type="button" class="rct-it" data-ctpgo="task¦' + esc(pick(t,T.id) || '') + '"><span class="st ' + st.cls + '"><span class="st-dot"></span></span>'
                        + '<span class="rct-tx"><b>' + esc(pick(t,T.title) || 'بدون عنوان') + '</b><small>' + [st.label, pick(t,T.m1), pl, due ? 'موعد ' + taskDate(due) : ''].filter(Boolean).map(esc).join(' · ')
                        + (late ? ' <em>دیرکرد</em>' : '') + '</small></span><i>‹</i></button>';
                    }).join('') + '</div>'
                    : '<div class="hr-note">فعالیت اجرایی‌ای در لیست فعالیت به این پیمانکار ابلاغ نشده است.</div>';
                  const I2 = p => svgIc(p, 2);
                  const tile2 = (key, ic, n, lb, sub, al) => '<button type="button" class="cfd rct-t' + (n ? '' : ' zero') + '" data-rctile="' + key + '">'
                    + '<span class="cfd-ic">' + ic + '</span><span class="cfd-tx"><b>' + toFa(n) + '<u>' + lb + '</u></b><small>' + sub + '</small></span>'
                    + (al ? '<em class="cfd-al">' + toFa(al) + '</em>' : '') + '</button>';
                  return '<div class="rc-tw"><div class="rc-title">موانع و فعالیت‌ها</div><div class="cf-docs rct-row">'
                    + tile2('act', I2('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>'), tOpen, 'فعالیت اجرایی باز', tks.length ? 'از ' + toFa(tks.length) + ' فعالیت' + (tLate ? ' · ' + toFa(tLate) + ' دیرکرد' : '') : 'ابلاغ نشده', tLate)
                    + tile2('blk', I2('<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17h.01"/>'), blkN, 'مانع', blkN ? 'در این بازه و لیست فعالیت' : 'مانعی نیست ✓', act.filter(x => x.open).length)
                    + '</div><div class="rc-pane" data-rcp="act" hidden>' + actList + '</div><div class="rc-pane" data-rcp="blk" hidden>' + blkBody + '</div></div>';
                })()
              /* اسناد دوباره در خلاصه (به خواست کاربر)، فشرده زیر نمودار */
              + '<div class="rc-docs"><div class="rc-title">اسناد</div>' + docTiles + '</div>';
            const workPane = o.onlyAdm
              ? '<div class="hr-note">در این بازه گزارش کارگاهی برای این پیمانکار ثبت نشده است.</div>'
              /* نمودار کارکرد — نیروی روزانه به تفکیک استادکار و شاگرد (اطلاعاتی غیر از نمودار خلاصه)؛ بی تفکیک، همان منحنی نفرات */
              : ((o.__mixV && o.__mixV.indexOf('hr-note') === -1) ? '<div class="cwk-ch"><div class="rc-title">نیروی روزانه — استادکار و شاگرد</div>' + o.__mixV + '</div>'
                  : o.__chart ? '<div class="cwk-ch"><div class="rc-title">نیروی روزانه</div>' + o.__chart + '</div>' : '')
                + '<div class="kv-grid">'
                +   kv2('روزهای غیبت', toFa(absent) + ' روز', absent ? 'warn' : '')
                +   kv2('تجمیع نیرو', toFa(o.men) + ' نفر-روز', 'num')
                +   kv2('کمترین نیرو', loD.men ? (toFa(loD.men) + ' نفر · ' + dayLabel2(loD.d)) : '')
                +   kv2('آخرین حضور', o.last ? taskDate(o.last) : '')
                +   kv2('تخصص‌ها', Array.from(o.skills || []).slice(0,4).join('، '))
                + '</div>'
                /* خلاصهٔ طبقه — چند نفر-روز و چند روز در هر طبقه، پرکارترین اول */
                + (function(){ try{ const M = new Map(); (o.rows || []).forEach(r => { const z = String(pick(r,F.zone) || '') + ' ' + String((F.floor ? pick(r,F.floor) : '') || ''); let K = []; try{ K = floorKeysOf(z) || []; }catch(e){} if(!K.length) return;
                      const mn = menOf(r) || 0, dk = dayKey(pick(r,F.date)); K.forEach(k => { if(!M.has(k)) M.set(k, {men: 0, days: new Set()}); const x = M.get(k); x.men += mn; if(dk) x.days.add(dk); }); });
                    if(!M.size) return '';
                    const L = Array.from(M.entries()).sort((a, b) => b[1].men - a[1].men), mx = L[0][1].men || 1;
                    const lbl = k => { const f = BUILDING.find(x => x.key === k); return f ? f.label : k; };
                    return '<div class="rc-title">به تفکیک طبقه <small>' + toFa(L.length) + ' طبقه</small></div><div class="hr-fls">' + L.slice(0, 12).map(([k, x]) => '<div class="hrf" style="--p:' + Math.max(6, Math.round(x.men / mx * 100)) + '%"><b>' + esc(lbl(k)) + '</b><span>' + toFa(x.men) + ' نفر-روز · ' + toFa(x.days.size) + ' روز</span><i></i></div>').join('') + '</div>'; }catch(e){ return ''; } })()
                + (o.byZone.size
                    ? '<div class="rc-title">فعالیت‌ها به تفکیک محل</div><div class="hr-zones">'
                      + (function(){
                          /* هر گروه چند املای خام دارد؛ نفر-روز و فعالیت‌ها از همهٔ آن‌ها جمع می‌شود. پرکارترین محل اول، با نوار سهم از کل نفر-روز */
                          const Z = groupByZone(Array.from(o.byZone.keys()), z => hrZoneLbl(z), 'بدون محل').map(([z, keys]) => {
                            const zo = {z, men: 0, acts: new Set()}; keys.forEach(k => { const x = o.byZone.get(k); if(x){ zo.men += x.men; x.acts.forEach(a => zo.acts.add(a)); } }); return zo; })
                            .sort((a, b) => b.men - a.men);
                          
                          return Z; })().map((zo, zi, Z) => { const z = zo.z, tot = Z.reduce((t, x) => t + x.men, 0) || 1, pc = Math.round(zo.men / tot * 100), rel = Math.round(zo.men / (Z[0].men || 1) * 100);
                          return '<div class="hrz' + (zi === 0 && Z.length > 1 ? ' top' : '') + '" style="--p:' + rel + '%"><div class="hrz-h"><b>' + esc(z) + '</b><span>' + toFa(zo.men) + ' نفر-روز</span></div>'
                            + '<div class="hrz-bar"><i></i><small>' + (zi === 0 && Z.length > 1 ? 'بیشترین کار · ' : '') + toFa(pc) + '٪ از کل</small></div>'
                            + (zo.acts.size ? '<ul>' + Array.from(zo.acts).slice(0, 6).map(a3 => '<li>' + esc(a3) + '</li>').join('')
                                + (zo.acts.size > 6 ? '<li class="more">و ' + toFa(zo.acts.size - 6) + ' فعالیت دیگر</li>' : '') + '</ul>' : '')
                            + '</div>';
                        }).join('') + (o.byZone.size > 4 ? '<button type="button" class="hri-all hrz-all" data-hrzall="1">همهٔ محل‌ها</button>' : '') + '</div>' : '')
                + (function(){
                    /* گزارش روزانه و موانع، دو فهرست جدا با یک کلید جابه‌جایی:
                       «گزارش روزانه»: هر روز یک ردیف (تاریخ، نفرات، تخصص‌ها) که باز می‌شود و ردیف‌های همان روز را نشان می‌دهد.
                       «موانع»: موانع بازه، تکراری‌ها یک ردیف با «چند بار · از کی تا کی». */
                    const byD = new Map(); (o.rows || []).forEach(r => { const dk = dayKey(pick(r,F.date)); if(!dk) return; if(!byD.has(dk)) byD.set(dk, []); byD.get(dk).push(r); });
                    const nn = normName(name);
                    let rel = []; try{ rel = (hrIssuesCtx || []).filter(r => { const w = String(pick(r,I.who) || '').trim(), t = String(pick(r,I.text) || '');
                      return (w && sameEntity(w, name)) || (nn && nn.length > 2 && normName(t).indexOf(nn) !== -1); }); }catch(e){}
                    if(!byD.size && !rel.length) return '';
                    const issN = new Map(); rel.forEach(r => { const dk = dayKey(pick(r,F.date)); if(dk) issN.set(dk, (issN.get(dk) || 0) + 1); });
                    const D = Array.from(byD.keys()).sort().reverse();
                    /* فهرست گزارش روزانه — خط زمانی در یک قاب؛ هر روز: برگهٔ تقویم، تخصص‌ها و محل‌ها، نفرات؛ جست‌وجو با شمار نتیجه */
                    const daily = D.length ? '<label class="cwk-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>' + '<input type="search" data-cwkq="1" placeholder="جست‌وجو: طبقه، محل، تخصص، شرح کار یا تاریخ…" autocomplete="off"><span class="cwk-qn">' + toFa(D.length) + ' روز</span></label><div class="ctd-log cwk-l">' + D.map((dk, i) => {
                        const L = byD.get(dk), men = L.reduce((t, r) => t + menOf(r), 0), ni = issN.get(dk) || 0;
                        const sk = Array.from(new Set(L.map(r => String(pick(r,F.skill) || '').trim()).filter(Boolean)));
                        const qq = [dk, dayLabel2(dk)].concat(L.map(r => [pick(r,F.skill), pick(r,F.zone), pick(r,F.sub), pick(r,F.activity), (F.floor ? pick(r,F.floor) : '')].join(' '))).join(' ');
                        return '<details class="cdl-d' + (i >= 7 ? ' more' : '') + '"' + ' data-q="' + esc(toEn(qq)) + '"><summary>'
                          + (function(){ const fp = faParts(dk); return '<span class="cdl-cal">' + (fp ? '<b>' + toFa(fp[2]) + '</b><small>' + FA_MONTHS[fp[1] - 1] + '</small>' : '<b>' + esc(dayLabel2(dk)) + '</b>') + '</span>'; })()
                          + '<span class="cdl-dt"><b>' + esc(sk.slice(0, 3).join('، ') + (sk.length > 3 ? ' +' + toFa(sk.length - 3) : '') || 'بدون تخصص') + '</b><small>'
                          +   esc((function(){ const Z = Array.from(new Set(L.map(r => String(pick(r,F.zone) || '').trim()).filter(Boolean))); return Z.length ? Z.slice(0, 2).join('، ') + (Z.length > 2 ? ' +' + toFa(Z.length - 2) : '') : 'محل ثبت نشده'; })()) + ' · ' + toFa(L.length) + ' ردیف</small></span>'
                          + '<span class="cdl-n" data-men0="' + men + '"><b>' + toFa(men) + '</b><u>نفر</u></span>'
                          + (ni ? '<em class="cdl-ni" title="مانع ثبت‌شده در این روز">' + toFa(ni) + ' مانع</em>' : '')
                          + '<i class="cdl-ar" aria-hidden="true"></i></summary>'
                          + L.map(r => { const os = +toEn(String(pick(r,F.ostad) || 0)) || 0, sh = +toEn(String(pick(r,F.shagerd) || 0)) || 0, sb = String(pick(r,F.sub) || '').trim();
                              return '<div class="cdl-r" data-rq="' + esc(toEn([pick(r,F.skill), pick(r,F.zone), sb, pick(r,F.activity), (F.floor ? pick(r,F.floor) : '')].join(' ')).toLowerCase()) + '" data-men="' + (menOf(r) || 0) + '"><div class="cdl-h"><b>' + esc(pick(r,F.skill) || 'بدون تخصص') + '</b><span>' + (os ? 'استادکار ' + toFa(os) : '') + (os && sh ? ' · ' : '') + (sh ? 'شاگرد ' + toFa(sh) : '') + '</span></div>'
                                + ((pick(r,F.zone) || sb) ? '<small class="cdl-z">' + esc([pick(r,F.zone), sb].filter(Boolean).join(' › ')) + '</small>' : '')
                                + (pick(r,F.activity) ? '<p>' + esc(pick(r,F.activity)) + '</p>' : '') + '</div>'; }).join('')
                          + '</details>'; }).join('')
                      + (D.length > 7 ? '<button type="button" class="hri-all" data-cdlall="1">نمایش همهٔ ' + toFa(D.length) + ' روز</button>' : '') + '</div>'
                      : '<div class="hr-note">در این بازه گزارش روزانه‌ای برای این پیمانکار نیست.</div>';
                    const G = issGroup(rel.slice().sort((x, y) => String(pick(y,F.date) || '').localeCompare(String(pick(x,F.date) || ''))),
                      r => pick(r,I.text), r => pick(r,F.date), r => pick(r,I.zone));
                    const iss = G.length ? '<div class="cwk-iss">' + G.map((g, i) => { const r = g.r, z = String(pick(r,I.zone) || '').trim(), w = String(pick(r,I.who) || '').trim();
                        return '<div class="cwi' + (g.n > 1 ? ' rep' : '') + (i >= 10 ? ' more' : '') + '">'
                          + '<span class="cwi-d">' + (g.n > 1 ? '<b>' + toFa(g.n) + '</b><u>بار</u>' : '<i></i>') + '</span>'
                          + '<span class="cwi-t"><b>' + esc(String(pick(r,I.text) || '—')) + '</b>'
                          + '<small>' + [g.n > 1 ? issSpan(g) : toFa(faDate(g.last) || g.last || ''), z, w].filter(Boolean).map(esc).join(' · ') + '</small></span></div>'; }).join('')
                      + (G.length > 10 ? '<button type="button" class="hri-all" data-cwiall="1">نمایش همهٔ ' + toFa(G.length) + ' مانع</button>' : '') + '</div>'
                      : '<div class="hr-note">در این بازه مانعی برای این پیمانکار ثبت نشده است. ✓</div>';
                    return '<div class="cwk" data-cwk="d"><div class="cwk-sw" role="tablist">'
                      + '<button type="button" class="on" data-cwksw="d">گزارش روزانه<i>' + toFa(D.length) + ' روز</i></button>'
                      + '<button type="button" data-cwksw="i">موانع<i' + (G.length ? ' class="bad"' : '') + '>' + toFa(G.length) + '</i></button></div>'
                      + '<div class="cwk-p" data-cwkp="d">' + daily + '</div><div class="cwk-p" data-cwkp="i" hidden>' + iss + '</div></div>';
                  })();
            let docsPane = '';   /* پروندهٔ اسناد در زبانهٔ جدای «اسناد» */
            const finPane = (() => {
              const stAll = docs[1].all, ctAll = docs[0].all;
              const cAmt = ctAll.reduce((t, r) => t + moneyNum(pick(r,AD.cAmount)), 0);
              let h = '';
              if(amt){
                const tone = due <= 0 ? 'ok' : (dueDays != null && dueDays > 60 ? 'bad' : (dueDays != null && dueDays > 30 ? 'warn' : 'open'));
                const R = 30, C = 2 * Math.PI * R;
                h += '<div class="cf-hero t-' + tone + '">'
                  + '<span class="cf-ring"><svg viewBox="0 0 72 72"><circle class="bg" cx="36" cy="36" r="' + R + '"/>'
                  +   '<circle class="fg" cx="36" cy="36" r="' + R + '" style="--c:' + C.toFixed(1) + ';--o:' + (C * (1 - pct / 100)).toFixed(1) + '"/></svg>'
                  +   '<span><b>' + toFa(pct) + '<i>٪</i></b><u>پرداخت</u></span></span>'
                  + '<span class="cf-main"><u>' + (due > 0 ? 'مطالبات پیمانکار' : 'همهٔ صورت‌وضعیت‌ها تسویه شده') + '</u>'
                  +   '<b>' + esc(arToman(due > 0 ? due : amt)) + ' <em>تومان</em></b>'
                  +   (due > 0
                        ? '<span class="cf-chip">' + (dueDays != null ? toFa(dueDays) + ' روز از ارسال قدیمی‌ترین سند باز به کارفرما' : toFa(openCount) + ' سند در انتظار پرداخت') + '</span>'
                        : (payDate ? '<span class="cf-chip">آخرین پرداخت ' + esc(faDate(payDate)) + '</span>' : ''))
                  + '</span></div>'
                  + '<div class="cf-kpis">'
                  +   '<span><u>کل صورت‌وضعیت‌ها</u><b>' + esc(arToman(amt)) + '</b><small>' + toFa(stAll.length) + ' سند</small></span>'
                  +   '<span class="ok"><u>پرداخت‌شده</u><b>' + esc(arToman(paid)) + '</b><small>' + (payDate ? 'آخرین: ' + esc(faDate(payDate)) : '—') + '</small></span>'
                  /* «مانده» همان عدد بزرگ بالاست؛ به‌جایش شمار صورت‌وضعیت‌های باز */
                  +   '<span class="' + (openCount ? 'bad' : 'ok') + '"><u>صورت‌وضعیت باز</u><b>' + (openCount ? toFa(openCount) + ' سند' : '—') + '</b><small>' + (openCount ? 'منتظر پرداخت' : 'همه تسویه') + '</small></span>'
                  + '</div>';
              }
              if(cAmt){
                const use = Math.round(amt / cAmt * 100), payU = Math.round(paid / cAmt * 100);
                h += '<div class="cf-box"><div class="cf-bh"><b>مصرف قرارداد</b><span>' + toFa(ctAll.length) + ' قرارداد · ' + esc(arToman(cAmt)) + ' تومان</span></div>'
                  + '<div class="cf-use' + (use > 100 ? ' over' : '') + '"><i class="b" style="width:' + Math.min(100, use) + '%"></i><i class="p" style="width:' + Math.min(100, payU) + '%"></i></div>'
                  + '<div class="cf-leg"><span><i class="p"></i>پرداخت‌شده ' + toFa(payU) + '٪</span><span><i class="b"></i>صورت‌وضعیت‌شده ' + toFa(use) + '٪</span>'
                  +   '<span class="r">' + (use > 100 ? 'بیش از مبلغ قرارداد: ' + esc(arToman(amt - cAmt)) : 'باقی قرارداد: ' + esc(arToman(cAmt - amt))) + ' تومان</span></div></div>';
              }
              if(openCount){
                const B = [{t:'تا ۳۰ روز', v:0, n:0, c:'a'}, {t:'۳۱ تا ۶۰ روز', v:0, n:0, c:'b'}, {t:'بیش از ۶۰ روز', v:0, n:0, c:'c'}, {t:'هنوز نزد کارفرما نرفته', v:0, n:0, c:'n'}];
                stAll.forEach(r => {
                  const rest = moneyNum(pick(r,AD.sAmount)) - paidOf(r);
                  if(rest <= 0) return;
                  const d0 = (typeof clientStart === 'function') ? clientStart(r) : '';
                  const g = d0 ? daysSince(d0) : null;
                  const b = g == null ? B[3] : (g <= 30 ? B[0] : (g <= 60 ? B[1] : B[2]));
                  b.v += rest; b.n++;
                });
                const tot = B.reduce((t, b) => t + b.v, 0) || 1;
                h += '<div class="cf-box"><div class="cf-bh"><b>سن مطالبات</b><span>از ارسال سند به کارفرما</span></div>'
                  + '<div class="cf-age">' + B.filter(b => b.v).map(b => '<i class="' + b.c + '" style="flex:' + b.v + '" title="' + b.t + ': ' + esc(arToman(b.v)) + ' تومان"></i>').join('') + '</div>'
                  + '<div class="cf-agel">' + B.filter(b => b.v).map(b =>
                      '<span class="' + b.c + '"><i></i><u>' + b.t + '</u><b>' + esc(arToman(b.v)) + '</b><small>' + toFa(b.n) + ' سند · ' + toFa(Math.round(b.v / tot * 100)) + '٪</small></span>').join('')
                  + '</div></div>';
              }
              if(stAll.length >= 2) h += cfTrendHtml(stAll);
              if(stAll.length){
                const row = r => {
                  const no = pick(r,AD.sNo), dt = admSentDate('statement', r);
                  const a3 = moneyNum(pick(r,AD.sAmount)), p3 = paidOf(r), rest = a3 - p3, ago = daysSince(dt);
                  const cls = !a3 ? '' : (rest <= 0 ? 'ok' : (p3 > 0 ? 'half' : 'bad'));
                  const pp = a3 ? Math.min(100, Math.round(p3 / a3 * 100)) : 0;
                  const rv = isPaid(r) ? 'پرداخت شده' : String(effectiveReview(r) || '');
                  /* کارت صورت وضعیت نو: شماره و وضعیت پرداخت بالا، مبلغ درشت، نوار باریک، پرداخت/باقی و مرحله و تاریخ پایین */
                  const chip = !a3 ? '' : rest <= 0 ? 'پرداخت شد' : (p3 > 0 ? 'پرداخت ناقص' : 'پرداخت نشده');
                  return '<button type="button" class="cf-st cfs2 ' + cls + '" data-goto-kind="statement" data-goto-id="' + esc(String(pick(r,AD.id) || '')) + '">'
                    + '<span class="cfs-h"><span class="cfs-no">ص.و ' + (no ? esc(noFa(no)) : '—') + '</span>' + (chip ? '<span class="cfs-chip">' + chip + '</span>' : '') + '</span>'
                    + (a3 ? '<span class="cfs-amt"><b>' + esc(arToman(a3)) + '</b> <u>تومان</u></span>' : '<span class="cfs-amt none">مبلغ ثبت نشده</span>')
                    + '<span class="cfs-bar"><i style="width:' + pp + '%"></i></span>'
                    + '<span class="cfs-f"><span>' + (!a3 ? '—' : toFa(pp) + '٪ پرداخت' + (rest > 0 ? ' · باقی ' + esc(arToman(rest)) : '')) + '</span>'
                    +   '<small>' + (rv ? esc(rv) + ' · ' : '') + (dt ? esc(faDate(dt)) : '—') + (ago != null ? ' · ' + toFa(ago) + ' روز' : '') + '</small></span>'
                    + '</button>';
                };
                h += '<div class="rc-title">صورت وضعیت‌ها<span class="n">' + toFa(stAll.length) + '</span></div>'
                  + '<div class="cf-sts">' + stAll.slice(0, 4).map(row).join('')
                  + (stAll.length > 4 ? '<details class="cf-more"><summary>' + toFa(stAll.length - 4) + ' صورت وضعیت قدیمی‌تر</summary>'
                      + stAll.slice(4).map(row).join('') + '</details>' : '')
                  + '</div>';
              }
              if(!amt) h += '<div class="hr-note">صورت وضعیتی برای این پیمانکار ثبت نشده است.</div>';
              docsPane = '<div class="cf cf-dpane"><div class="rc-title">پروندهٔ اسناد</div>' + docTiles
                + (feed ? '<div class="rc-title">آخرین اسناد<span class="n">' + toFa(feedRows.length) + '</span></div>' + feed : '') + '</div>';
              return '<div class="cf">' + h + '</div>';
            })();
            /* بازهٔ هر پیمانکار جدا: کارت با دادهٔ همان بازه از نو ساخته می‌شود */
            const rMode = days.length <= 1 ? 'day' : (days.length <= 7 ? 'week' : days.length <= 31 ? 'month' : days.length <= 92 ? 'quarter' : 'year');
            return '<div class="hr-split hr2">'
              + '<div class="hr-tabs" role="tablist">'
              +   '<button type="button" class="on" data-hrtab="sum">خلاصه</button>'
              +   '<button type="button" data-hrtab="work">کارکرد' + (o.onlyAdm ? '' : '<i>' + toFa(present) + '</i>') + '</button>'
              +   '<button type="button" data-hrtab="fin">مالی' + (admCrit ? '<i class="bad">' + toFa(admCrit) + '</i>' : '') + '</button>'
              +   (docsPane ? '<button type="button" data-hrtab="docs">اسناد</button>' : '')
              + '</div>'
              + '<div class="hr-rng2">' + window.ctRangeHtml(rMode, days.length ? [dayLabel2(days[0]), dayLabel2(days[days.length - 1])] : null) + ctcMiniHtml(name) + '</div>'
              + '<div class="hr-pane on" data-pane="sum">' + sumPane + '</div>'
              + '<div class="hr-pane" data-pane="work">' + workPane + '</div>'
              + '<div class="hr-pane" data-pane="fin">' + finPane + '</div>'
              + (docsPane ? '<div class="hr-pane" data-pane="docs">' + docsPane + '</div>' : '')
              + '</div>';
          })()
        + '</div>';
    }).join('');

    return head + '<div class="hr-list">' + cards + '</div>';
  }

