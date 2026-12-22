  /* ====== حضور و غیبت پیمانکاران در بازه ======
     برای هر پیمانکار: چند روز از بازه حاضر بوده، چند روز نبوده،
     جمع نفر-روز و میانگین روزانه. */
  function attendanceStats(rows){
    const by = new Map();
    (rows || []).forEach(r => {
      const c = String(pick(r,F.contractor) || '').trim();
      if(!c || !isContractorName(c)) return;
      const d = String(pick(r,F.date) || '');
      const men = num(pick(r,F.ostad)) + num(pick(r,F.shagerd));
      if(!by.has(c)) by.set(c, {days:new Set(), men:0});
      const o = by.get(c);
      if(d) o.days.add(d);
      o.men += men;
    });
    return by;
  }
  /* بازهٔ قبلی: همان تعداد روز، درست پیش از روز اولِ بازهٔ فعلی */
  function prevRangeEnd(dates){
    if(!dates || !dates.length) return '';
    return faAddDays(toFa(dates[0]), -1);
  }
  let attPrev = null;              // {key, by}
  async function loadAttendancePrev(dates, mode){
    const end = prevRangeEnd(dates);
    if(!end) return;
    const key = mode + '|' + end;
    if(attPrev && attPrev.key === key) return;
    let rc = null;
    try{ rc = await fetchRange(end, mode); }catch(e){ return; }
    if(!rc) return;
    attPrev = {key: key, by: attendanceStats(rc.rows || [])};
    const box = document.getElementById('attBox');
    if(box && lastRangeRows)
      box.innerHTML = attendanceHtml(lastRangeRows, lastRangeDates, true, lastRangeOnly);
  }
  let lastRangeRows = null, lastRangeDates = null, lastRangeOnly = '';

  function attendanceHtml(rows, dates, withPrev, only){
    const days = (dates || []).length;
    if(!days) return '<div class="empty">بازه‌ای انتخاب نشده است.</div>';
    lastRangeRows = rows; lastRangeDates = dates; lastRangeOnly = only || '';
    const by = new Map();
    (rows || []).forEach(r => {
      const c = String(pick(r,F.contractor) || '').trim();
      if(!c || !isContractorName(c)) return;
      const d = String(pick(r,F.date) || '');
      const men = num(pick(r,F.ostad)) + num(pick(r,F.shagerd));
      if(!by.has(c)) by.set(c, {days:new Set(), men:0, skills:new Map()});
      const o = by.get(c);
      if(d) o.days.add(d);
      o.men += men;
      const sk = String(pick(r,F.skill) || '').trim();
      if(sk) o.skills.set(sk, (o.skills.get(sk) || 0) + 1);
    });
    if(!by.size) return '<div class="empty">حضوری ثبت نشده است.</div>';
    /* اگر پیمانکاری انتخاب شده، فقط کارت خودش */
    const list0 = Array.from(by.entries())
      .filter(([c]) => !only || sameEntity(c, only));
    /* مقیاس نوارها باید بین دو بازه مشترک باشد؛ وگرنه هر بازه با
       بیشینهٔ خودش سنجیده می‌شد و بازهٔ کمتر هم نوار پر می‌گرفت. */
    const prev0 = (attPrev && attPrev.by) ? attPrev.by : null;   // برای مقیاس مشترک
    const maxNow = Math.max.apply(null, [1].concat(list0.map(([, o]) => o.men)));
    const maxOld = prev0
      ? Math.max.apply(null, [1].concat(list0.map(([c]) => {
          const p2 = prev0.get(c); return p2 ? p2.men : 0;
        })))
      : 1;
    const maxMen = Math.max(maxNow, maxOld);
    const prev = (attPrev && attPrev.by) ? attPrev.by : null;
    const list = list0
      .map(([c, o]) => {
        const avg = o.days.size ? (o.men / o.days.size) : 0;
        const p = prev ? prev.get(c) : null;
        const pAvg = (p && p.days.size) ? (p.men / p.days.size) : 0;
        const sk = Array.from((o.skills || new Map()).entries())
          .sort((m, n2) => n2[1] - m[1]).slice(0, 2).map(m => m[0]);
        return {c: c, p: o.days.size, a: Math.max(0, days - o.days.size), men: o.men,
                avg: avg, pDays: p ? p.days.size : null, pAvg: pAvg, pMen: p ? p.men : null,
                dAvg: (p ? (avg - pAvg) : null), sk: sk};
      })
      .sort((x, y) => y.p - x.p || y.men - x.men);
    const label = ({week:'هفتهٔ قبل', month:'ماه قبل', quarter:'سه ماه قبل', year:'سال قبل'})[rangeMode] || 'بازهٔ قبل';
    
    return '<div class="att-list">'
      + list.map(x => {
          /* نوار، «نسبت نفرات» را می‌سنجد (نفر-روز این پیمانکار به
             بیشترین نفر-روز بازه)، نه تعداد روز حضور. تعداد روز فقط
             به‌شکل کپسول می‌آید. */
          const pct = Math.round(x.men / maxMen * 100);
          const pPct = (x.pMen != null && x.pMen > 0)
            ? Math.round(Math.min(100, x.pMen / maxMen * 100)) : null;
          return '<div class="att-card">'
            + '<div class="att-top">'
            +   '<button type="button" class="att-name" data-hrprof="' + esc(x.c) + '">'
            +     esc(x.c) + '</button>'
            +   (x.sk.length
                  ? '<span class="att-sk" title="' + esc(x.sk.join('، ')) + '">'
                    + esc(x.sk.join(' · ')) + '</span>' : '')
            +   '<span class="att-avg"><u>میانگین</u>' + toFa(Math.round(x.avg * 10) / 10) + '</span>'
            +   (x.dAvg == null ? ''
                : (Math.abs(x.dAvg) < 0.05
                    ? '<span class="att-chip dim">بدون تغییر</span>'
                    : '<span class="att-chip ' + (x.dAvg > 0 ? 'up' : 'down') + '">'
                      + (x.dAvg > 0 ? '▲ ' : '▼ ') + toFa(Math.abs(Math.round(x.dAvg * 10) / 10))
                      + '</span>'))
            + '</div>'
            + '<div class="att-bars">'
            +   '<div class="att-row"><u>نفرات</u>'
            +     '<div class="att-bar"><i style="width:' + pct + '%"></i></div>'
            +     '<b>' + toFa(x.men) + '</b></div>'
            +   (pPct == null ? ''
                : '<div class="att-row prev"><u>' + label + '</u>'
                  + '<div class="att-bar"><i style="width:' + pPct + '%"></i></div>'
                  + '<b>' + toFa(x.pMen) + '</b></div>')
            + '</div>'
            + '<div class="att-meta">'
            +   '<span class="att-chip ok">' + toFa(x.p) + ' روز حاضر</span>'
            +   '<span class="att-chip no">' + toFa(x.a) + ' روز غایب</span>'
            +   '<span class="att-chip">' + toFa(x.men) + ' نفر-روز</span>'
            +   (x.pDays == null
                  ? '<span class="att-chip dim">' + label + ': …</span>'
                  : '<span class="att-chip dim">' + label + ': میانگین '
                    + toFa(Math.round(x.pAvg * 10) / 10) + '</span>')
            + '</div>'
            + '</div>';
        }).join('')
      + '</div>'
      + '<div class="att-note">از ' + toFa(days) + ' روز این بازه · میانگین = نفر در هر روزِ حضور</div>';
  }

  /* بعد از رسم نمودار بازه، آمار بازهٔ قبل در پس‌زمینه می‌آید */
  function kickAttendancePrev(dates){
    if(rangeMode === 'day') return;
    setTimeout(() => { try{ loadAttendancePrev(dates, rangeMode); }catch(e){} }, 300);
  }

  let rcQuery = '';
  document.addEventListener('click', e => {
    const t = e.target.closest ? e.target.closest('#rcToggle') : null;
    if(!t) return;
    const box = document.getElementById('rcBox');
    if(box){
      box.hidden = !box.hidden;
      const ar = t.querySelector('i');
      if(ar) ar.textContent = box.hidden ? '▾' : '▴';
    }
  });
  document.addEventListener('input', e => {
    const f = e.target.closest ? e.target.closest('#rcFind') : null;
    if(!f) return;
    rcQuery = f.value.trim();
    /* پنهان‌کردن با صفت hidden کار نمی‌کرد، چون قاعدهٔ display برای این
       سطرها !important بود؛ حالا با کلاس انجام می‌شود. جست‌وجو هم
       نرمال‌شده است تا «ی/ک» و نیم‌فاصله مانع پیدا شدن نشوند. */
    const box = f.closest('.rc-box') || f.closest('.tcal-body');
    if(!box) return;
    const norm = v => String(v || '')
      .replace(/[\u200c\u200f\u200e]/g, ' ')
      .replace(/ي/g, 'ی').replace(/ك/g, 'ک')
      .replace(/\s+/g, ' ').trim();
    const q = norm(rcQuery);
    box.querySelectorAll('.rc-item:not(.all)').forEach(b => {
      const n = norm((b.querySelector('.rci-n') || {}).textContent || b.textContent);
      const hit = !q || n.indexOf(q) !== -1;
      b.classList.toggle('rc-hide', !hit);
      b.hidden = false;
    });
  });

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
          a2 += amtNum(pick(r,AD.sAmount));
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
          amt  += amtNum(pick(r,AD.sAmount));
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
          const a2 = amtNum(pick(r,AD.sAmount));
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
                        + '<small>' + esc(toFa(admDate(faDateOf(it.date)) || '')) + (it.skill ? ' · ' + esc(it.skill) : '')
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
                    const lbl = k => { const f = (typeof BUILDING !== 'undefined' ? BUILDING : []).find(x => x.key === k); return f ? f.label : k; };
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
                          + '<small>' + [g.n > 1 ? issSpan(g) : toFa(admDate(g.last) || g.last || ''), z, w].filter(Boolean).map(esc).join(' · ') + '</small></span></div>'; }).join('')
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
              const cAmt = ctAll.reduce((t, r) => t + amtNum(pick(r,AD.cAmount)), 0);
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
                        : (payDate ? '<span class="cf-chip">آخرین پرداخت ' + esc(admDate(payDate)) + '</span>' : ''))
                  + '</span></div>'
                  + '<div class="cf-kpis">'
                  +   '<span><u>کل صورت‌وضعیت‌ها</u><b>' + esc(arToman(amt)) + '</b><small>' + toFa(stAll.length) + ' سند</small></span>'
                  +   '<span class="ok"><u>پرداخت‌شده</u><b>' + esc(arToman(paid)) + '</b><small>' + (payDate ? 'آخرین: ' + esc(admDate(payDate)) : '—') + '</small></span>'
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
                  const rest = amtNum(pick(r,AD.sAmount)) - paidOf(r);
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
                  const a3 = amtNum(pick(r,AD.sAmount)), p3 = paidOf(r), rest = a3 - p3, ago = daysSince(dt);
                  const cls = !a3 ? '' : (rest <= 0 ? 'ok' : (p3 > 0 ? 'half' : 'bad'));
                  const pp = a3 ? Math.min(100, Math.round(p3 / a3 * 100)) : 0;
                  const rv = isPaid(r) ? 'پرداخت شده' : String(effectiveReview(r) || '');
                  /* کارت صورت وضعیت نو: شماره و وضعیت پرداخت بالا، مبلغ درشت، نوار باریک، پرداخت/باقی و مرحله و تاریخ پایین */
                  const chip = !a3 ? '' : rest <= 0 ? 'پرداخت شد' : (p3 > 0 ? 'پرداخت ناقص' : 'پرداخت نشده');
                  return '<button type="button" class="cf-st cfs2 ' + cls + '" data-goto-kind="statement" data-goto-id="' + esc(String(pick(r,AD.id) || '')) + '">'
                    + '<span class="cfs-h"><span class="cfs-no">ص.و ' + (no ? esc(window.noFa(no)) : '—') + '</span>' + (chip ? '<span class="cfs-chip">' + chip + '</span>' : '') + '</span>'
                    + (a3 ? '<span class="cfs-amt"><b>' + esc(arToman(a3)) + '</b> <u>تومان</u></span>' : '<span class="cfs-amt none">مبلغ ثبت نشده</span>')
                    + '<span class="cfs-bar"><i style="width:' + pp + '%"></i></span>'
                    + '<span class="cfs-f"><span>' + (!a3 ? '—' : toFa(pp) + '٪ پرداخت' + (rest > 0 ? ' · باقی ' + esc(arToman(rest)) : '')) + '</span>'
                    +   '<small>' + (rv ? esc(rv) + ' · ' : '') + (dt ? esc(admDate(dt)) : '—') + (ago != null ? ' · ' + toFa(ago) + ' روز' : '') + '</small></span>'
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

  /* در گزارش نیروی انسانی، فیلتر و جست‌وجو فقط کارت‌ها را غربال می‌کند */
  function hrFocus(){
    const q = String(hrQuery || '').trim();
    let shown = 0, only = null;
    document.querySelectorAll('#reportView .hr-card').forEach(card => {
      const nm = card.dataset.hr || '', d = card.dataset;
      let ok = true;
      if(hrState === 'active')  ok = +d.present > 0;
      if(hrState === 'absent')  ok = +d.present === 0;
      if(hrState === 'due')     ok = d.due === '1';
      if(hrState === 'clear')   ok = d.amt === '1' && d.due === '0';
      if(hrState === 'crit')    ok = d.crit === '1';
      if(ok && hrDoc === 'contract')   ok = d.ct === '1';
      if(ok && hrDoc === 'nocontract') ok = d.ct === '0';
      if(ok && hrDoc === 'statement')  ok = d.st === '1';
      const show = ok && (!q || rowMatches([nm, card.textContent], q));
      card.style.display = show ? '' : 'none';
      if(show){ shown++; only = card; }
      else{
        card.classList.remove('open');
        const a0 = card.querySelector('.hr-ar');
        if(a0) a0.textContent = '▾';
      }
    });
    if((q || hrState || hrDoc) && shown === 1 && only){
      only.classList.add('open');
      const ar = only.querySelector('.hr-ar');
      if(ar) ar.textContent = '▴';
    }
  }

  /* پروفایل پیمانکار: همان کارت، در یک پنجرهٔ مستقل و کاملاً باز */
  /* کارت پیمانکار را در هر تبی پیدا می‌کند؛ اگر داده در دست نباشد، خودش می‌گیرد.
     نام‌های تطبیق‌داده‌شده («حسینی» ↔ «غیور حسینی») هم به هم وصل می‌شوند. */
  async function findHrCard(name){
    // ۱) همین صفحه
    const inPage = Array.from(document.querySelectorAll('.hr-card'))
      .find(c => sameEntity(c.dataset.hr || '', name));
    if(inPage) return inPage;

    // ۲) از دادهٔ موجود یا دادهٔ تازه
    const d = lastDate || normDate(dateInput.value) || todayShamsi();
    let dates = rangeCache.dates || null;
    let adm = lastAdminDay;

    /* پروندهٔ اداری همیشه لازم است: وقتی کارت از نمودار ماهانه باز
       می‌شد، این هنوز خالی بود و کارت بی‌محتوا درمی‌آمد. */
    if(!adm){
      try{ const b = await fetchBundle(d); adm = b.admin; }catch(e){}
    }
    if(!dates) dates = rangeDates(d, 'month');

    const build = (rws, dts) => {
      const tmp = document.createElement('div');
      const keepOnly = hrOnly; hrOnly = name;
      try{ tmp.innerHTML = hrReportHtml(rws || [], adm, dts || [], d); }catch(e){ return null; }
      finally{ hrOnly = keepOnly; }
      return Array.from(tmp.querySelectorAll('.hr-card'))
        .find(c => sameEntity(c.dataset.hr || '', name)) || null;
    };

    /* اول با آنچه در دست است، و اگر پیدا نشد با بازهٔ بازتر. یک
       پیمانکار ممکن است در همین چند روز کار نکرده باشد ولی پرونده
       داشته باشد. */
    let hit = build((lastRows && lastRows.length) ? lastRows : [], dates);
    if(hit) return hit;

    /* و اگر نبود، یک ماه کامل را می‌خوانیم. پیمانکاری که فقط پروندهٔ
       اداری دارد هم در همین ساخت کارت می‌گیرد. */
    try{
      const rc = await fetchRangeFor(name, d, 'month');
      hit = build(rc.rows || [], rc.dates || dates);
      if(hit) return hit;
    }catch(e){}
    return null;
  }

  /* کارت یک پیمانکار برای یک بازهٔ دلخواه (امروز، ۷ یا ۳۰ روز) */
  document.addEventListener('click', e => {
    const t = e.target;
    const box = t.closest && t.closest('.hr-iss[data-hri]');
    if(!box) return;
    const all = t.closest('[data-hriall]');
    if(all){ e.stopPropagation(); const on = box.classList.toggle('all'); all.textContent = on ? 'بستن' : 'نمایش همهٔ ' + toFa(box.querySelectorAll('.hri-r').length) + ' مانع'; return; }
    const z = t.closest('[data-hriz]');
    if(!z) return;
    e.stopPropagation();
    const v = z.dataset.hriz;
    box.querySelectorAll('[data-hriz]').forEach(b2 => b2.classList.toggle('on', b2 === z));
    box.querySelectorAll('.hri-r').forEach(r => r.classList.toggle('zx', !!v && r.dataset.z !== v));
    if(v) box.classList.add('all');
    const ab = box.querySelector('[data-hriall]'); if(ab) ab.hidden = !!v;
  }, true);
  let hrIssuesCtx = null;       // موانع بازهٔ جاری برای کارت‌های پیمانکار
  /* یک درخواست در جریان برای هر کارت: پیش‌بارگیری با لمس و خودِ باز شدن کار را دوبار نمی‌کنند */
  const hrCardPending = new Map();
  /* سرعت کارت پیمانکار: دریافت داده از لحظهٔ لمس شروع می‌شود، نه بعد از رها کردن انگشت */
  document.addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest('[data-hrprof]'); const n = el && el.dataset.hrprof; if(!n) return;
    try{ const t = ctrTypeOf(n); if(t === 'cons' || t === 'emp' || t === 'own') return; hrCardFor(n, 'month', todayShamsi()).catch(() => {}); }catch(err){} }, {capture: true, passive: true});
  function hrCardFor(name, mode, ref){
    const d0 = ref || lastDate || normDate(dateInput.value) || todayShamsi();
    const mk = name + '|' + mode + '|' + d0;
    const hm = hrCardMemo.get(mk);
    const fresh = () => { const h = hrCardMemo.get(mk); if(!h) return null; const t2 = document.createElement('div'); t2.innerHTML = h.html; return t2.firstElementChild; };
    if(hm && Date.now() - hm.t < NET_TTL) return Promise.resolve(fresh());
    if(hrCardPending.has(mk)) return hrCardPending.get(mk).then(c => fresh() || c);
    const pr = hrCardBuild(name, mode, d0).finally(() => hrCardPending.delete(mk));
    hrCardPending.set(mk, pr);
    return pr;
  }
  /* گزارش‌های یک پیمانکار در یک بازه: فقط ردیف‌های همان پیمانکار (با همهٔ املاهایش) خوانده می‌شود،
     نه کل گزارش‌های پروژه؛ اگر گزارش همان بازه قبلاً خوانده شده باشد، از همان استفاده می‌شود */
  const rangeForMemo = new Map();
  async function fetchRangeFor(name, d, mode){
    const dates = rangeDates(d, mode), key = mode + '|' + dates[0] + '|' + d;
    if(rangeCache && rangeCache.key === key) return rangeCache;
    const mem = rangeMemo.get(key); if(mem && Date.now() - mem.t < NET_TTL) return mem.data;
    const mk = normName(name) + '|' + key, m2 = rangeForMemo.get(mk); if(m2 && Date.now() - m2.t < NET_TTL) return m2.data;
    const names = new Set([name]);
    try{ aliasesOf(name).forEach(a => names.add(a)); }catch(e){}
    try{ const c = ctrCanon(name); names.add(c); (ctrBuild().members.get(normName(c)) || []).forEach(n => names.add(n)); }catch(e){}
    if(BACKEND !== 'supabase' || names.size > 40) return fetchRange(d, mode);
    const inl = '(' + Array.from(names).filter(Boolean).map(n => '"' + String(n).replace(/["\\]/g, '') + '"').join(',') + ')';
    const q = 'date_fa=gte.' + encodeURIComponent(dates[0]) + '&date_fa=lte.' + encodeURIComponent(dates[dates.length - 1]) + '&select=*&order=id.asc&limit=5000';
    let rw, is;
    try{ [rw, is] = await Promise.all([supaFetch('activities?' + q + '&contractor=in.' + encodeURIComponent(inl)), supaFetch('issues?' + q + '&party=in.' + encodeURIComponent(inl)).catch(() => [])]); }
    catch(e){ return fetchRange(d, mode); }
    const data = {key, dates, rows: (rw || []).map(x => fromSupa('activities', x)), issues: (is || []).map(x => fromSupa('issues', x)), machines: []};
    try{ const memo = new Map(); ctrCanonRows(data.rows, memo); ctrCanonRows(data.issues, memo); }catch(e){}
    rangeForMemo.set(mk, {t: Date.now(), data}); if(rangeForMemo.size > 20) rangeForMemo.delete(rangeForMemo.keys().next().value);
    return data;
  }
  async function hrCardBuild(name, mode, ref){
    /* ref: تاریخ پایان بازه. کارت پیمانکار (پنجره) مستقل از روزِ انتخاب‌شده
       در گزارش، همیشه تا امروز حساب می‌شود. */
    const d = ref || lastDate || normDate(dateInput.value) || todayShamsi();
    let adm = lastAdminDay;
    if(!adm){ try{ adm = (await fetchBundle(d)).admin; }catch(e){} }
    let rows = [], dates = rangeDates(d, mode), iss = [];
    try{
      if(mode === 'day'){ const b = await fetchBundle(d); rows = (b.day && b.day.rows) || []; iss = (b.day && b.day.issues) || []; dates = [d]; }
      else { const rc = await fetchRangeFor(name, d, mode); rows = rc.rows || []; iss = rc.issues || []; dates = rc.dates || dates; }
    }catch(e){}
    const mk = name + '|' + mode + '|' + d;
    const tmp = document.createElement('div');
    const keepIss = hrIssuesCtx, keepOnly = hrOnly;
    hrIssuesCtx = iss; hrOnly = name;
    try{ tmp.innerHTML = hrReportHtml(rows, adm, dates, d); }catch(e){ return null; }
    finally{ hrIssuesCtx = keepIss; hrOnly = keepOnly; }
    const hit = Array.from(tmp.querySelectorAll('.hr-card')).find(c => sameEntity(c.dataset.hr || '', name)) || null;
    if(hit){ hrCardMemo.set(mk, {t: Date.now(), html: hit.outerHTML}); if(hrCardMemo.size > 12) hrCardMemo.delete(hrCardMemo.keys().next().value); }
    return hit;
  }
  const hrCardMemo = new Map();
  /* پیش‌بارگیری: با لمس یا نگه داشتن موس روی نام پیمانکار، کارتش از همان لحظه آماده می‌شود */
  (function(){
    const SEL = '[data-hrprof], [data-ktctr], [data-cdxprof], [data-flrctr]';
    const nameOf = el => el.dataset.hrprof || el.dataset.ktctr || el.dataset.cdxprof || el.dataset.flrctr || '';
    let last = '', lastAt = 0;
    const warm = e => {
      const el = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if(!el) return;
      const n = String(nameOf(el) || '').trim();
      if(!n || (n === last && Date.now() - lastAt < 5000)) return;
      last = n; lastAt = Date.now();
      try{ const t = ctrTypeOf(n); if(t === 'cons' || t === 'emp' || t === 'own') return; }catch(err){}
      hrCardFor(n, 'month', todayShamsi()).catch(() => {});
    };
    document.addEventListener('pointerdown', warm, {passive:true, capture:true});
    document.addEventListener('mouseover', e => { clearTimeout(warm.t); warm.t = setTimeout(() => warm(e), 160); }, {passive:true});
  })();
  /* انتخاب بازه به شکل یک دکمهٔ جمع‌وجور («۳۰ روز اخیر · ۲۹/۷–۲۸/۸ ▾») با فهرست کوچک، به‌جای پنج دکمهٔ کنار هم
     که روی گوشی بریده می‌شد. همان data-ctrange و .ctr می‌ماند تا رسیدگی‌ها دست نخورند. */
  const CT_RANGES = [['day', 'امروز', 'گزارش امروز'], ['week', '۷ روز اخیر', 'یک هفته'], ['month', '۳۰ روز اخیر', 'یک ماه'], ['quarter', '۳ ماه اخیر', 'یک فصل'], ['year', 'یک سال اخیر', 'دوازده ماه']];
  /* بازهٔ زمانی = اسلایدر کشیدنی: ریل با پنج ایستگاه، دستگیره که با انگشت/موس کشیده می‌شود و روی نزدیک‌ترین ایستگاه می‌نشیند، برچسب هر ایستگاه زیرش (کلیک‌خور)،
     بالای ریل نام بازهٔ جاری و تاریخش. ایستگاه‌ها همان `.ctr[data-ctrange]` اند و رهاکردن دستگیره همان دکمه را می‌زند تا منطق قبلی دست نخورد. */
  const CT_RSHORT = {day:'امروز', week:'۷ روز', month:'۳۰ روز', quarter:'۳ ماه', year:'۱ سال'};
  window.ctRangeHtml = function(mode, span){
    const cur = CT_RANGES.find(x => x[0] === mode) || CT_RANGES[2], ix = CT_RANGES.indexOf(cur), n = CT_RANGES.length;
    const dt = span && span[1] && mode !== 'year' ? (span[0] === span[1] || mode === 'day' ? span[1] : span[0] + ' تا ' + span[1]) : '';
    return '<div class="ct-sld" style="--n:' + n + ';--i:' + ix + '" data-i="' + ix + '">'
      + '<div class="ct-sld-hd"><b>' + cur[1] + '</b>' + (dt ? '<small>' + esc(dt) + '</small>' : '') + '</div>'
      + '<div class="ct-sld-tr"><i class="ct-sld-fl"></i>' + CT_RANGES.map((x, k) => '<i class="ct-sld-tk' + (k <= ix ? ' in' : '') + '" style="--k:' + k + '"></i>').join('')
      + '<b class="ct-sld-th" role="slider" tabindex="0" aria-label="بازهٔ زمانی" aria-valuemin="0" aria-valuemax="' + (n - 1) + '" aria-valuenow="' + ix + '" aria-valuetext="' + esc(cur[1]) + '"></b></div>'
      + '<div class="ct-sld-lb">' + CT_RANGES.map(([m, lb, h], k) => '<button type="button" class="ctr' + (m === cur[0] ? ' on' : '') + '" data-ctrange="' + m + '" style="--k:' + k + '" title="' + esc(lb) + ' — ' + esc(h) + '">' + (CT_RSHORT[m] || lb) + '</button>').join('')
      /* بازهٔ دلخواه (از … تا …) کنار بازه‌های آماده */
      +   '<button type="button" class="ctr ctr-cus" data-ctcus title="بازهٔ دلخواه — از تاریخ … تا تاریخ …"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg><span>دلخواه</span></button>'
      + '</div></div>';
  };
  (function(){
    const N = () => CT_RANGES.length;
    const setI = (g, v, live) => { g.style.setProperty('--i', v); g.classList.toggle('drag', !!live); const r = Math.round(v);
      g.querySelectorAll('.ct-sld-tk').forEach((t, k) => t.classList.toggle('in', k <= r)); g.querySelectorAll('.ct-sld-lb > .ctr').forEach((b, k) => b.classList.toggle('near', k === r));
      const hb = g.querySelector('.ct-sld-hd > b'); if(hb && CT_RANGES[r]) hb.textContent = CT_RANGES[r][1]; };
    const commit = g => { const r = Math.round(parseFloat(g.style.getPropertyValue('--i')) || 0); setI(g, r, false);
      const b = g.querySelectorAll('.ct-sld-lb > .ctr')[r]; if(b && !b.classList.contains('on')){ const d = g.querySelector('.ct-sld-hd > small'); if(d) d.style.opacity = '.3'; b.click(); } };
    const at = (g, x) => { const r = g.querySelector('.ct-sld-tr').getBoundingClientRect(); const rtl = getComputedStyle(g).direction === 'rtl';
      let f = (rtl ? r.right - x : x - r.left) / r.width; f = Math.max(0, Math.min(1, f)); return f * (N() - 1); };
    let D = null;
    document.addEventListener('pointerdown', e => { const tr = e.target.closest && e.target.closest('.ct-sld-tr'); if(!tr) return; const g = tr.parentNode;
      e.preventDefault(); D = {g, id: e.pointerId}; try{ tr.setPointerCapture(e.pointerId); }catch(er){} setI(g, at(g, e.clientX), true); const th = g.querySelector('.ct-sld-th'); if(th) th.focus({preventScroll:true}); });
    document.addEventListener('pointermove', e => { if(!D || e.pointerId !== D.id) return; e.preventDefault(); setI(D.g, at(D.g, e.clientX), true); }, {passive:false});
    const up = e => { if(!D || e.pointerId !== D.id) return; const g = D.g; D = null; commit(g); };
    document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    document.addEventListener('keydown', e => { const th = e.target.closest && e.target.closest('.ct-sld-th'); if(!th) return; const g = th.closest('.ct-sld'); const i0 = Math.round(parseFloat(g.style.getPropertyValue('--i')) || 0);
      const rtl = getComputedStyle(g).direction === 'rtl'; let i = i0;
      if(e.key === 'ArrowLeft') i += rtl ? 1 : -1; else if(e.key === 'ArrowRight') i += rtl ? -1 : 1; else if(e.key === 'Home') i = 0; else if(e.key === 'End') i = N() - 1; else return;
      e.preventDefault(); i = Math.max(0, Math.min(N() - 1, i)); if(i !== i0){ setI(g, i, false); commit(g); } });
    /* زدن برچسب: دستگیره همان لحظه می‌لغزد */
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.ct-sld-lb > [data-ctrange]'); if(!b) return; const g = b.closest('.ct-sld');
      const k = Array.from(g.querySelectorAll('.ct-sld-lb > .ctr')).indexOf(b); if(!b.classList.contains('on')){ setI(g, k, false); const d = g.querySelector('.ct-sld-hd > small'); if(d) d.style.opacity = '.3'; } }, true);
  })();
  /* بازهٔ دلخواه کارت پیمانکار — پنجرهٔ کوچک «از … تا …» زیر نوار بازه */
  document.addEventListener('click', e => {
    const cb = e.target.closest && e.target.closest('#ctProfModal [data-ctcus]');
    const pop0 = document.querySelector('#ctProfModal .ct-cusp');
    if(!cb){ if(pop0 && !e.target.closest('.ct-cusp') && !(e.target.closest && e.target.closest('.jdp, .dp-pop, [class*="datepick"], [class*="dpk"]'))) pop0.remove(); return; }
    if(cb.dataset.ctrange && !e.isTrusted) return;          /* اعمال: همان کلیک برنامه‌ای به رسیدگی کارت می‌رسد */
    e.preventDefault(); e.stopPropagation();
    if(pop0){ pop0.remove(); return; }
    /* به خود پنجره وصل می‌شود با جای ثابت زیر دکمه (نوار بازه overflow:hidden دارد و پنجرهٔ کوچک بریده و نامرئی می‌شد) */
    const host = document.getElementById('ctProfModal') || document.body;
    const cur = /^c:/.test(cb.dataset.ctrange || '') ? cb.dataset.ctrange.slice(2).split('|') : null;
    const t0 = todayShamsi(), f0 = (function(){ try{ return rangeDates(t0, 'month')[0]; }catch(er){ return t0; } })();
    const pop = document.createElement('div'); pop.className = 'ct-cusp';
    pop.innerHTML = '<div class="ct-cusp-r"><label><span>از</span><input type="text" class="date-in" data-ccf inputmode="numeric" value="' + esc(toFa(cur ? cur[0] : f0)) + '"></label>'
      + '<label><span>تا</span><input type="text" class="date-in" data-cct inputmode="numeric" value="' + esc(toFa(cur ? (cur[1] || t0) : t0)) + '"></label>'
      + '<button type="button" class="ct-cusp-go" data-ccgo>نمایش</button></div><small class="ct-cusp-m">بیشترین بازه دو سال</small>';
    host.appendChild(pop);
    const place = () => { const r = cb.getBoundingClientRect(), w = pop.offsetWidth || 300, vw = window.innerWidth;
      pop.style.position = 'fixed'; pop.style.top = Math.round(r.bottom + 8) + 'px'; pop.style.left = Math.round(Math.max(8, Math.min(r.left, vw - w - 8))) + 'px'; pop.style.right = 'auto'; };
    place();
    pop.addEventListener('click', ev => {
      ev.stopPropagation();
      if(!ev.target.closest('[data-ccgo]')) return;
      const f = normDate(toEn(pop.querySelector('[data-ccf]').value || '')), t = normDate(toEn(pop.querySelector('[data-cct]').value || ''));
      const m = pop.querySelector('.ct-cusp-m');
      const a = f && faToDate(f), b = t && faToDate(t);
      if(!a || !b){ m.textContent = 'تاریخ‌ها را به شکل ۱۴۰۵/۰۸/۰۱ بنویسید.'; m.classList.add('bad'); return; }
      if(a > b){ m.textContent = 'تاریخ «از» باید پیش از «تا» باشد.'; m.classList.add('bad'); return; }
      if((b - a) / 86400000 > 731){ m.textContent = 'بازه بیش از دو سال است.'; m.classList.add('bad'); return; }
      pop.remove();
      cb.classList.remove('on'); cb.dataset.ctrange = 'c:' + f + '|' + t;
      cb.click();
    });
  }, true);
  /* کارت «پیشرفت کار» زیر نمودار نیروی کارگاه (خلاصهٔ کارت پیمانکار؛ دسکتاپ و گوشی) */
  const PRG_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M5 16l4-5 4 3 6-8"/><path d="M15 6h4v4"/></svg>';
  function ctPrgChart(S){
    /* محور افقی: زمان واقعی صورت‌وضعیت‌ها (نه فاصلهٔ برابر)؛ محور عمودی ۰ تا ۱۰۰٪؛ خط پله‌ای تجمعی با سطح زیرش */
    const W = 600, H = 150;
    const grid = [0, 25, 50, 75, 100].map(v => '<span class="prg-gl" style="bottom:' + v + '%"><u>' + toFa(v) + '٪</u></span>').join('');
    if(!S || !S.length) return '<div class="prg-ch empty" dir="ltr"><div class="prg-pl">' + grid + '<div class="prg-emp" dir="rtl">' + PRG_I + '<b>هنوز داده‌ای نیست</b></div></div></div>';
    const T = S.map(x => { const d = faToDate(x.dt); return d ? d.getTime() : NaN; });
    const ok = T.every(isFinite);
    const t0 = ok ? Math.min.apply(null, T) : 0, t1 = ok ? Math.max.apply(null, T) : S.length - 1;
    const X = i => { const f = ok ? (t1 > t0 ? (T[i] - t0) / (t1 - t0) : 1) : (S.length > 1 ? i / (S.length - 1) : 1); return 18 + f * (W - 36); };
    const Y = v => H - v / 100 * H;
    let d = 'M' + X(0).toFixed(1) + ' ' + H;
    S.forEach((x, i) => { d += ' L' + X(i).toFixed(1) + ' ' + (i ? Y(S[i - 1].pct) : H).toFixed(1) + ' L' + X(i).toFixed(1) + ' ' + Y(x.pct).toFixed(1); });
    d += ' L' + (W - 6) + ' ' + Y(S[S.length - 1].pct).toFixed(1);
    const area = d + ' L' + (W - 6) + ' ' + H + ' Z';
    const dots = S.map((x, i) => '<i class="prg-dot' + (i === S.length - 1 ? ' last' : '') + '" style="left:' + (X(i) / W * 100).toFixed(2) + '%;bottom:' + x.pct.toFixed(2) + '%" title="' + esc(toFa(x.dt || '')) + ' · ' + toFa(Math.round(x.pct)) + '٪"></i>').join('');
    const lb = [0, S.length - 1].filter((v, i, a) => a.indexOf(v) === i).map(i => '<span style="left:' + (X(i) / W * 100).toFixed(2) + '%">' + esc(toFa(S[i].dt || ('#' + (i + 1)))) + '</span>').join('');
    return '<div class="prg-ch" dir="ltr"><div class="prg-pl">' + grid
      + '<div class="prg-in"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="' + area + '"/><path class="ln" d="' + d + '" vector-effect="non-scaling-stroke"/></svg>' + dots + '</div></div>'
      + '<div class="prg-xl" dir="ltr">' + lb + '</div></div>';
  }
  window.ctPrgMount = function(body, name){
    const pane = body && body.querySelector('.hr-pane[data-pane="sum"]');
    const host = pane || body; if(!host || host.querySelector('.ct-prg')) return;
    const box = document.createElement('div'); box.className = 'ct-prg';
    box.innerHTML = '<div class="rc-title">' + PRG_I + '<span>پیشرفت کار</span><small>بر پایهٔ متره و برآورد و صورت‌وضعیت‌ها</small></div><div class="prg-b"><div class="prg-ld">در حال محاسبه…</div></div>';
    const aw = pane && pane.querySelector(':scope > .att-wrap');
    /* «مالی» و «پیشرفت» زبانه‌های همان کارت نمودار (نه کارت‌های جدا و تکراری) */
    if(aw){
      const sw = aw.querySelector('.att-sw');
      if(sw && !sw.querySelector('[data-attv="fn"]')) sw.insertAdjacentHTML('beforeend', '<i class="att-sep" aria-hidden="true"></i><button type="button" data-attv="fn">مالی</button><button type="button" data-attv="pg">پیشرفت</button>');
      const fn = document.createElement('div'); fn.className = 'att-v-fn';
      const src = body.querySelector('.hr-pane[data-pane="fin"] .cf-box .cf-tr2'); const fb = src && src.closest('.cf-box');
      /* ستون هر صورت‌وضعیت (مبلغ) با بخش پرداخت‌شده — با یک صورت‌وضعیت هم؛ روند تجمعی (اگر هست) کنارش */
      const stBars = (function(){
        const L = Array.from(body.querySelectorAll('.hr-pane[data-pane="fin"] .cf-sts > .cf-st')).map(st => {
          const a = (st.querySelector('.cfs-amt b') || {}).textContent || '', m = /([\d۰-۹.,٫]+)\s*(میلیارد|میلیون|هزار)?/.exec(a);
          const v = m ? parseFloat(toEn(m[1]).replace(/[,٬]/g, '').replace('٫', '.')) * (m[2] === 'میلیارد' ? 1e3 : m[2] === 'هزار' ? 1e-3 : 1) : 0;
          const bi = st.querySelector('.cfs-bar i'), pc = bi ? parseFloat(bi.style.width) || 0 : 0;
          return {no: (st.querySelector('.cfs-no') || {}).textContent || '', a: a.trim(), v, pc, st: (st.querySelector('.cfs-chip') || {}).textContent || '', cls: st.classList.contains('ok') ? 'ok' : st.classList.contains('bad') ? 'bad' : 'warn'}; }).filter(x => x.v > 0);
        if(!L.length) return '';
        const S = L.slice(0, 14).reverse(), mxv = Math.max.apply(null, S.map(x => x.v));
        return '<div class="fn-sb"><div class="fn-sbh"><b>صورت‌وضعیت‌ها</b><span class="fn-lg"><i class="p"></i>پرداخت‌شده<i class="r"></i>مانده</span></div><div class="fn-cols">'
          + S.map(x => '<div class="fn-c ' + x.cls + '" title="' + esc(x.no + ' · ' + x.a + ' · ' + x.st) + '"><em>' + esc(x.a) + '</em><span class="fn-b" style="height:' + Math.max(6, x.v / mxv * 100).toFixed(1) + '%"><i style="height:' + Math.min(100, x.pc).toFixed(1) + '%"></i></span><u>' + esc(x.no) + '</u></div>').join('')
          + '</div></div>';
      })();
      fn.innerHTML = (stBars || fb) ? stBars + (fb ? fb.outerHTML : '') : '<div class="prg-ch empty"><div class="prg-pl"><div class="prg-emp">' + PRG_I + '<b>صورت‌وضعیت یا پرداختی ثبت نشده</b></div></div></div>';
      const pg2 = document.createElement('div'); pg2.className = 'att-v-pg'; pg2.appendChild(box);
      aw.appendChild(fn); aw.appendChild(pg2);
      let sv = ''; try{ sv = localStorage.getItem('siteLogM.attv') || ''; }catch(e){}
      if(sv === 'fn' || sv === 'pg') aw.dataset.v = sv;
      /* عنوان کارت با زبانه عوض می‌شود */
      const rt = aw.querySelector(':scope > .rc-title'), tn = rt && Array.from(rt.childNodes).find(x => x.nodeType === 3 && x.nodeValue.trim());
      if(tn){ const sp = document.createElement('span'); sp.className = 'att-ttl'; tn.replaceWith(sp);
        const TT = {fn: 'صورت‌وضعیت و پرداخت', pg: 'پیشرفت کار'}; const setT = () => { sp.textContent = TT[aw.dataset.v] || 'نیروی کارگاه'; aw.classList.toggle('att-nw', !!TT[aw.dataset.v]); };
        setT(); new MutationObserver(setT).observe(aw, {attributes: true, attributeFilter: ['data-v']}); }
    } else host.appendChild(box);
    const fill = D => {
      const b = box.querySelector('.prg-b'); if(!b) return;
      if(!D || D.none){
        const why = !D ? '' : D.none === 'ct' ? 'قراردادی به نام این پیمانکار ثبت نشده است.' : D.none === 'w' ? 'برای قراردادهای او هنوز صورت‌وضعیتی در «متره و برآورد» ثبت نشده است.' : 'برای تخصص‌های قراردادهای او هنوز متره و برآوردی ثبت نشده است.';
        b.innerHTML = '<div class="prg-g"><div class="prg-k none"><span class="prg-ring" style="--p:0"><b>—</b></span><span><b>بدون داده</b><small>' + esc(why) + '</small></span></div>' + ctPrgChart(null) + '</div>';
        return;
      }
      const pc = Math.round(D.pct * 10) / 10;
      b.innerHTML = '<div class="prg-g"><div class="prg-k"><span class="prg-ring" style="--p:' + Math.round(D.pct) + '"><b>' + toFa(pc) + '<small>٪</small></b></span>'
        + '<span><b>' + toFa(pc) + '٪ انجام شده</b><small>' + (D.money ? toFa(Math.round(D.C).toLocaleString('en-US')) + ' از ' + toFa(Math.round(D.E).toLocaleString('en-US')) + ' ریال برآورد' : 'نسبت مقدار اجراشده به مقدار برآورد') + ' · ' + toFa(D.series.length) + ' صورت‌وضعیت</small></span></div>'
        + ctPrgChart(D.series) + '</div>'
        + (D.parts.length > 1 || (D.parts[0] && D.parts[0].sub) ? '<div class="prg-ps">' + D.parts.slice(0, 6).map(x => '<div class="prg-p"><span class="prg-pn"><b>' + esc(x.lb) + '</b><small>' + esc(x.sub) + '</small></span><span class="prg-pb"><i style="width:' + x.pct.toFixed(1) + '%"></i></span><em>' + toFa(Math.round(x.pct)) + '٪</em></div>').join('') + '</div>' : '');
    };
    (window.ctrPrgData ? window.ctrPrgData(name) : Promise.resolve(null)).then(fill, () => fill(null));
  };
  /* بستن فهرست بازه: با انتخاب، کلیک بیرون یا Escape */
  document.addEventListener('click', e => { const pk = e.target.closest && e.target.closest('.ct-rmenu [data-ctrange]');
    document.querySelectorAll('details.ct-rdd[open]').forEach(d => { if(pk ? d.contains(pk) : !d.contains(e.target)) d.removeAttribute('open'); });
    if(pk){ const d = pk.closest('details.ct-rdd'), b = d && d.querySelector('summary > b'); const it = CT_RANGES.find(x => x[0] === pk.dataset.ctrange); if(b && it){ b.textContent = it[1]; const sm = d.querySelector('summary > small'); if(sm) sm.remove(); } } });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') document.querySelectorAll('details.ct-rdd[open]').forEach(d => d.removeAttribute('open')); });
  document.addEventListener('click', e => { const g = e.target.closest && e.target.closest('[data-hrtabgo]'); if(!g) return; e.stopPropagation();
    const sp = g.closest('.hr-split'), t = sp && sp.querySelector('[data-hrtab="' + g.dataset.hrtabgo + '"]'); if(t) t.click(); }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hrzall]'); if(!b) return; e.stopPropagation(); const z = b.closest('.hr-zones'); const on = !z.classList.contains('all'); z.classList.toggle('all', on); b.textContent = on ? 'نمایش کمتر' : 'همهٔ محل‌ها'; }, true);
  /* بازهٔ هر کارت در گزارش نیروی انسانی: فقط همان کارت عوض می‌شود و
     زبانهٔ باز سر جایش می‌ماند */
  document.addEventListener('click', async e => {
    const rb = e.target.closest('.hr-card [data-ctrange]');
    if(!rb || rb.closest('#ctProfModal') || rb.classList.contains('on')) return;
    e.stopPropagation();
    const card = rb.closest('.hr-card');
    const sp = card.querySelector(':scope > .hr-split');
    if(!sp) return;
    const onTab = sp.querySelector('[data-hrtab].on');
    const keep = onTab ? onTab.dataset.hrtab : 'work';
    sp.querySelectorAll('.ctr').forEach(b => b.classList.toggle('on', b === rb));
    sp.classList.add('ct-loading');
    const cd = await hrCardFor(card.dataset.hr || '', rb.dataset.ctrange);
    sp.classList.remove('ct-loading');
    if(!cd){ showDialog && showDialog('err', 'دریافت نشد', 'گزارش این بازه در دسترس نیست.'); return; }
    const nsp = cd.querySelector(':scope > .hr-split'), nhv = cd.querySelector('.hv-stats'), hv = card.querySelector('.hv-stats');
    if(nsp) sp.innerHTML = nsp.innerHTML;
    if(nhv && hv) hv.innerHTML = nhv.innerHTML;
    const tb = sp.querySelector('[data-hrtab="' + keep + '"]');
    if(tb) tb.click();
  }, true);

  /* پروندهٔ طرفی که گزارش کارگاهی ندارد (مشاور، کارفرما یا پیمانکار تازه):
     نقش و دیسیپلین، و اسناد دفتر فنیِ مربوط به او */
  function ctPartyDocs(name){
    const hit = n => { try{ return !!n && sameEntity(n, name); }catch(e){ return false; } };
    const out = [];
    (adminAll || []).forEach(x => {
      const r = x.row; let rel = '';
      if(x.kind === 'design'){
        if(hit(pick(r,AD.dParty))) rel = 'طراح';
        else{ try{ const L = dsRevsOf(r).flatMap(rv => rv.log || []); if(L.some(y => y && y.at && hit(y.at))) rel = (dsHolderNow(r) && hit(dsHolderNow(r).at)) ? 'الان نزد اوست' : 'در گردش'; }catch(e){} }
      }else if(x.kind === 'statement' || x.kind === 'contract'){ if(hit(pick(r, x.kind === 'statement' ? AD.sParty : AD.cParty))) rel = 'طرف قرارداد'; }
      else if(x.kind === 'letter'){ if(hit(pick(r,AD.lParty))) rel = 'طرف نامه'; }
      else if(x.kind === 'minute'){ if(hit(pick(r,AD.mOwner))) rel = 'مسئول انجام'; else if(hit(pick(r,AD.mFollow))) rel = 'مسئول پیگیری'; else if(window.mnPartyList && window.mnPartyList(r).some(hit)) rel = 'حاضر جلسه'; }
      if(!rel) return;
      const t = x.kind === 'design' ? dsTitle(r) : x.kind === 'minute' ? (pick(r,AD.mText) || pick(r,AD.mSubject) || '')
              : x.kind === 'letter' ? (pick(r,AD.lSubject) || 'نامه') : x.kind === 'contract' ? (pick(r,AD.cTitle) || pick(r,AD.cSubject) || 'قرارداد') : (pick(r,AD.sName) || 'صورت وضعیت');
      const st = x.kind === 'design' ? (pick(r,AD.dStatus) || '') : '';
      out.push({kind: x.kind, id: pick(r,AD.id), t, rel, st, now: rel === 'الان نزد اوست', row: r, d: (function(){ try{ return admSentDate(x.kind, r) || ''; }catch(e){ return ''; } })()});
    });
    return out.sort((a, b) => (b.now - a.now));
  }
  /* کارنامهٔ بررسی یک طرف در اسناد طراحی: هر بار که سند نزدش بوده، چند روز ماند و نتیجه چه شد */
  function ctPartyStints(name){
    const hit = n => { try{ return !!n && sameEntity(n, name); }catch(e){ return false; } };
    const out = [];
    (adminAll || []).filter(x => x.kind === 'design').forEach(x => {
      let revs = []; try{ revs = dsRevsOf(x.row); }catch(e){}
      revs.forEach((rv, ri) => {
        const L = (rv.log || []).filter(y => y && y.st), isCur = ri === revs.length - 1 && !rv.sup;
        L.forEach((y, i) => {
          if(!y.at || !hit(y.at)) return;
          const nx = L[i + 1], open = !nx && isCur && !dsDone(y.st);
          const end = nx ? nx.d : (open ? todayShamsi() : '');
          const dd = (y.d && end) ? faDiff(y.d, end) : null;
          out.push({row: x.row, id: pick(x.row,AD.id), t: pick(x.row,AD.dTitle) || 'سند طراحی', no: pick(x.row,AD.dNo) || '', rev: rv.rev, st: y.st,
            days: dd != null && dd >= 0 ? dd : null, open, res: nx && DS_CODE[nx.st] ? DS_CODE[nx.st] : '', lim: DS_STAGE_LIM[y.st]});
        });
      });
    });
    return out;
  }
  /* پروندهٔ اسناد یک طرف (پیمانکار، مشاور، کارفرما): کاشی هر نوع سند با فهرست بازشوی همان‌جا،
     و «آخرین اسناد». هم در کارت پیمانکار و هم در صفحهٔ مشاور/کارفرما همین یکی ساخته می‌شود.
     list(key): ردیف‌های هر بخش؛ extra(kd): ردیف‌های اضافه (مثلاً سند طراحی که نزد مشاور است). */
  function ctDocsParts(name, list, extra){
    const partyOf = (key, kd) => {
      const a = list(key).filter(r => (kd === 'minute' && window.mnPartyList ? window.mnPartyList(r) : ctrPartySplit(admParty(kd, r))).some(p1 => sameEntity(p1, name)));
      if(extra){ const seen = new Set(a.map(r => String(pick(r,AD.id) || ''))); (extra(kd) || []).forEach(r => { const i = String(pick(r,AD.id) || ''); if(!seen.has(i)){ seen.add(i); a.push(r); } }); }
      return a;
    };
    const byDate = kd => (x, y) => {
      const dx = faToDate(admSentDate(kd, x)), dy = faToDate(admSentDate(kd, y));
      return (dy ? dy.getTime() : 0) - (dx ? dx.getTime() : 0);
    };
    /* نامه‌ها دو کاشی جدا دارند: دریافتی (از او) و ارسالی (به او) */
    const DK = [['contract','contracts','قرارداد'],['statement','statements','صورت وضعیت'],
                ['letter','letters','نامهٔ دریافتی', r => ltrDirOf(r) === 'دریافتی', 'letter-in'],
                ['letter','letters','نامهٔ ارسالی', r => ltrDirOf(r) !== 'دریافتی', 'letter-out'],
                ['minute','minutes','صورتجلسه'],['design','designs','سند طراحی']];
    const docs = DK.map(([kd, key, lb, flt, tk]) => {
      const all = partyOf(key, kd).filter(flt || (() => true)).sort(byDate(kd));
      const last = all[0] || null;
      const al = all.filter(r => { try{ return !!admCardAlert(kd, r); }catch(e){ return false; } }).length;
      const no = !last ? '' : (kd === 'statement' ? pick(last,AD.sNo) : kd === 'contract' ? pick(last,AD.cNo)
                : kd === 'letter' ? pick(last,AD.lNo) : kd === 'design' ? pick(last,AD.dNo) : pick(last,AD.mIdx));
      return {kd, tk: tk || kd, lb, all, cnt: all.length, al, no, d0: last ? admSentDate(kd, last) : '',
              id: last ? String(pick(last,AD.id) || '') : ''};
    });
    /* کاشی هر نوع سند: با زدنش فهرست همان اسناد همین‌جا باز می‌شود (با دانلود)، نه رفتن به دفتر فنی */
    const docTiles = '<div class="rc-tw cf-dtw"><div class="cf-docs">' + docs.map(x =>
        '<' + (x.cnt ? 'button type="button" data-rctile="d-' + x.tk + '"' : 'span')
        + ' class="cfd k-' + x.kd + (x.cnt ? '' : ' zero') + '">'
        + '<span class="cfd-ic">' + (CF_I[x.kd] || '') + '</span>'
        + '<span class="cfd-tx"><b>' + toFa(x.cnt) + '<u>' + x.lb + '</u></b>'
        + '<small>' + (x.cnt ? ((x.no ? 'آخرین ' + esc(toFa(x.no)) + ' · ' : '') + (x.d0 ? esc(admDate(x.d0)) : '')) : 'ثبت نشده') + '</small></span>'
        + (x.al ? '<em class="cfd-al" title="نیازمند پیگیری">' + toFa(x.al) + '</em>' : '')
        + '</' + (x.cnt ? 'button' : 'span') + '>').join('') + '</div>'
      + docs.filter(x => x.cnt).map(x => {
          const rows = x.all.slice().sort((p1, p2) => { const a1 = faToDate(admSentDate(x.kd, p1)), b1 = faToDate(admSentDate(x.kd, p2)); return (b1 ? +b1 : 0) - (a1 ? +a1 : 0); });
          return '<div class="rc-pane cfd-pane" data-rcp="d-' + x.tk + '" hidden>' + rows.map(r => {
              const id = String(pick(r,AD.id) || ''), d = admSentDate(x.kd, r);
              let t = ''; try{ t = arTitleOf(x.kd, r); }catch(e){ t = x.lb; }
              /* کل سطر می‌برد به همان سند (با همان کارت کامل دفتر فنی)؛ دکمهٔ دانلود جدا عمل می‌کند */
              return '<div class="cfdl-r"' + (id ? ' role="button" tabindex="0" data-goto-kind="' + x.kd + '" data-goto-id="' + esc(id) + '" title="باز کردن در دفتر فنی"' : '') + '>'
                + '<span class="cfdl-ic k-' + x.kd + '">' + (CF_I[x.kd] || '') + '</span>'
                + '<span class="cfdl-t"><b>' + esc(t) + '</b><small>' + esc(d ? toFa(admDate(d)) : '') + '</small></span>'
                + '<span class="cfdl-dls">' + admDlBtnHtml(x.kd, r, 'cfdl-dl') + '</span>'
                + (id ? '<span class="cfdl-go" aria-hidden="true">‹</span>' : '')
                + '</div>';
            }).join('') + '</div>';
        }).join('') + '</div>';
    const feedRows = [];
    docs.forEach(x => x.all.forEach(r => feedRows.push({kd: x.kd, tk: x.tk, r, d: admSentDate(x.kd, r)})));
    feedRows.sort((a, b) => { const x = faToDate(a.d), y = faToDate(b.d); return (y ? y.getTime() : 0) - (x ? x.getTime() : 0); });
    /* الحاقیه‌ها زیر قرارداد خودشان (تازه‌ترین اول)؛ ترتیب گروه = تازه‌ترین سند گروه */
    { const aN = r => window.ctAddNo ? window.ctAddNo(r) : 0, kN = r => window.ctNoKey ? window.ctNoKey(r) : '';
      const mains = new Map(); feedRows.forEach(f => { if(f.kd === 'contract' && !aN(f.r) && kN(f.r)) mains.set(kN(f.r), f); });
      const subs = new Map(), out = [];
      feedRows.forEach(f => { if(f.kd === 'contract' && aN(f.r) && mains.has(kN(f.r))){ const k = kN(f.r); if(!subs.has(k)) subs.set(k, []); subs.get(k).push(f); } });
      const done = new Set();
      feedRows.forEach(f => { if(f.kd !== 'contract'){ out.push(f); return; }
        const k = kN(f.r), isSub = aN(f.r) && mains.has(k);
        if(!isSub && !(k && mains.get(k) === f)){ out.push(f); return; }
        if(done.has(k)) return; done.add(k);
        const m = mains.get(k); out.push(m);
        (subs.get(k) || []).sort((a, b) => aN(b.r) - aN(a.r)).forEach(s => { s.sub = true; out.push(s); }); });
      feedRows.length = 0; out.forEach(f => feedRows.push(f)); }
    const stateOf = (kd, r) => {
      if(kd === 'statement' && isPaid(r)) return ['تسویه شده', 'ok'];
      if(kd === 'statement' || kd === 'contract'){
        const v = String(effectiveReview(r) || '');
        return [v || notifyLabel(admNotify(kd, r)) || '—', /^رد/.test(v) ? 'bad' : (v === 'تایید شده' ? 'ok' : '')];
      }
      if(kd === 'minute' && mnDone(r)) return [mnIsRecord(r) ? 'ثبت شد' : 'انجام شده', 'ok'];
      if(kd === 'design'){ const v = String(pick(r,AD.dStatus) || ''); return [v || '—', /تأیید|اجرا/.test(v) ? 'ok' : (/رد|اصلاح/.test(v) ? 'bad' : '')]; }
      return [notifyLabel(admNotify(kd, r)) || '—', ''];
    };
    /* عنوان دوسطری — موضوع سند درشت، شماره در نشان جدا، تاریخ؛ الحاقیه: «الحاقیهٔ N» */
    const ttlOf = (kd, r) => { try{
        if(kd === 'contract'){ const an = window.ctAddNo ? window.ctAddNo(r) : 0, no = String(pick(r, AD.cNo) || '').trim(), t = String(pick(r, AD.cTitle) || '').trim();
          return {t: an ? 'الحاقیهٔ ' + toFa(an) : (t || 'قرارداد'), no, an}; }
        const full = String(arTitleOf(kd, r) || ''), lab = KIND_LABEL[kd] || '', no = String(pick(r, AD[ADM_NO_KEYS[kd]] || []) || '').trim();
        let t = full; if(lab && t.indexOf(lab) === 0) t = t.slice(lab.length).trim(); if(no){ t = t.replace(no, '').replace(toFa(no), ''); } t = t.replace(/^[\s—\-–·:]+|[\s—\-–·:]+$/g, '');
        return {t: t || full || lab, no, an: 0};
      }catch(e){ return {t: arTitleOf(kd, r), no: '', an: 0}; } };
    let vis = 0;
    const H = feedRows.map(({kd, tk, r, d, sub}, fi) => {
        const [stx, scl] = stateOf(kd, r);
        let al = false; try{ al = !!admCardAlert(kd, r); }catch(e){}
        const ago = d ? daysSince(d) : null, T = ttlOf(kd, r);
        if(!sub) vis++;
        return '<button type="button" class="cff k-' + kd + (tk && tk !== kd ? ' k-' + tk : '') + (sub ? ' cff-sub' : '') + (vis > 6 ? ' cff-x' : '') + '" data-goto-kind="' + kd + '" data-goto-id="' + esc(String(pick(r,AD.id) || '')) + '" title="' + esc(arTitleOf(kd, r)) + '">'
          + '<span class="cff-ic">' + (sub ? '<i class="cff-an">' + toFa(T.an) + '</i>' : (CF_I[kd] || '')) + '</span>'
          + '<span class="cff-tx"><b>' + esc(T.t) + '</b>'
          +   '<small>' + (T.no && !sub ? '<em class="cff-no" dir="ltr">' + esc(toFa(T.no)) + '</em>' : '') + (d ? esc(admDate(d)) : 'بدون تاریخ') + (ago != null ? ' · ' + faDur(ago) + ' پیش' : '') + '</small></span>'
          + '<span class="cff-st' + (scl ? ' ' + scl : '') + '">' + esc(stx) + '</span>'
          + admDlBtnHtml(kd, r, 'cff-dl')
          + (al ? '<i class="cff-al" title="نیازمند پیگیری"></i>' : '')
          + '</button>';
      });
    /* قرارداد و الحاقیه‌هایش در یک جعبه (یک خانهٔ شبکه) */
    let fh = '';
    for(let i = 0; i < H.length; i++){
      if(feedRows[i + 1] && feedRows[i + 1].sub && !feedRows[i].sub){
        let j = i + 1, g = H[i]; while(feedRows[j] && feedRows[j].sub){ g += H[j]; j++; }
        fh += '<div class="cff-grp k-contract' + (/\bcff-x\b/.test(H[i].slice(0, 200)) ? ' cff-x' : '') + '"><span class="cff-gh">' + toFa(j - i - 1) + ' الحاقیه</span>' + g + '</div>'; i = j - 1;
      } else fh += H[i]; }
    const feed = feedRows.length ? '<div class="cf-feed">' + fh
      + (vis > 6 ? '<button type="button" class="cff-more" data-cffall="1">نمایش ' + toFa(feedRows.filter(f => !f.sub).length - 6) + ' سند دیگر</button>' : '')
      + '</div>' : '';
    return {docs, docTiles, feedRows, feed};
  }
  /* صفحهٔ مشاور و کارفرما با همان طراحی کارت پیمانکار: کپسول‌های بالا، زبانه‌های «خلاصه» و
     «اسناد»، کاشی‌های پروندهٔ اسناد با فهرست بازشو و «آخرین اسناد». */
