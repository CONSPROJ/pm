  /* ====== خلاصهٔ بازهٔ زمانی ====== */
  let lastRange = null;   // برای بازسازی خلاصه هنگام تغییر فیلتر پیمانکار

    /* گزارش بازه (هفته، ماه…): گزارش‌های روزانه با انتخاب پیمانکار — کجا، کی، چه کاری، چند نفر */
  function rangeDailyListHtml(rows){ let h = ''; if(!rows || !rows.length) return ''; try{
      const ctrs = Array.from(new Set(rows.map(r => String(pick(r,F.contractor) || '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fa'));
      const R2 = rows.slice().sort((a, b) => String(pick(b,F.date) || '').localeCompare(String(pick(a,F.date) || '')));
      h += '<div class="td-sh" id="secRangeDaily"><span class="ic">' + (TD_I.mach ? TD_I.mach : '') + '</span><h3>گزارش‌های روزانه</h3><span class="n">' + toFa(R2.length) + '</span></div>'
        + '<div class="rdl"><div class="rdl-f"><select data-rdlctr="1"><option value="">همهٔ پیمانکاران</option>' + ctrs.map(c => '<option>' + esc(c) + '</option>').join('') + '</select>'
        + '<input type="search" data-rdlq="1" placeholder="جست‌وجو: طبقه، محل، شرح کار…" autocomplete="off"></div>'
        + '<div class="rdl-l">' + R2.map(r => { const c = String(pick(r,F.contractor) || '').trim(), os = +toEn(String(pick(r,F.ostad) || 0)) || 0, sh = +toEn(String(pick(r,F.shagerd) || 0)) || 0, z = [pick(r,F.zone), pick(r,F.sub)].filter(Boolean).join(' › ');
            return '<div class="rdl-r" data-c="' + esc(c) + '" data-q="' + esc(toEn([pick(r,F.date), c, z, pick(r,F.skill), pick(r,F.activity)].join(' '))) + '"><span class="rdl-d">' + esc(toFa(normDate(pick(r,F.date)) || pick(r,F.date) || '')) + '</span><b>' + esc(c || '—') + '</b>'
              + '<span class="rdl-z">' + esc(z || '—') + '</span><span class="rdl-n">' + toFa(os + sh) + ' نفر</span>' + (pick(r,F.activity) ? '<p>' + esc(pick(r,F.activity)) + '</p>' : '') + '</div>'; }).join('') + '</div></div>';
    }catch(e){} return h; }
  /* ====== سنجش دوره‌ای در گزارش زمانی ======
     ۱) این دوره در برابر دورهٔ هم‌اندازهٔ قبلی (هفته در برابر هفتهٔ قبل، ماه در برابر ماه قبل…)؛ دورهٔ قبل جدا خوانده می‌شود
     ۲) هفته‌به‌هفته (هفتهٔ تقویمی شنبه تا جمعه) و ماه‌به‌ماه (ماه شمسی) داخل همین بازه، هر ستون با درصد تغییر نسبت به قبلی */
  const RCMP = new Map();
  function rngPrevDates(days){
    const n = days.length; if(!n) return [];
    const out = []; let d = days[0]; for(let i = 0; i < n; i++){ d = faMinusDay(d); if(!d) break; out.unshift(dayKey(d)); } return out;
  }
  function rngPrevLoad(prev, sel){
    const k = prev[0] + '|' + prev[prev.length - 1];
    const c = RCMP.get(k); if(c) return c.d;
    const S = {d: null}; RCMP.set(k, S); if(RCMP.size > 12) RCMP.delete(RCMP.keys().next().value);
    const all = window.supaAllPages; if(!all) return null;
    const rg = '&date_fa=gte.' + encodeURIComponent(toFa(prev[0])) + '&date_fa=lte.' + encodeURIComponent(toFa(prev[prev.length - 1]));
    all('activities?select=id,date_fa,contractor,ostad,shagerd' + rg).then(L => { S.d = L || []; }).catch(() => { S.d = []; })
      .finally(() => { try{ const a = window.__rngCmpArgs; if(a) document.querySelectorAll('#secCmp').forEach(el => { el.outerHTML = rngCmpHtml(a[0], a[1], a[2], a[3]); }); }catch(e){} try{ const k = window.__rpKArgs; if(k) document.querySelectorAll('#rpK').forEach(el => { el.outerHTML = rpKpiHtml(k[0], k[1], k[2], k[3]).replace('class="rpk-g"', 'class="rpk-g re"'); }); }catch(e){} });
    return null;
  }
  function rngAgg(list){   // list: [{d, men, am, c}]
    const byD = new Map(); list.forEach(x => { const o = byD.get(x.d) || {men: 0, am: 0}; o.men += x.men; o.am += x.am; byD.set(x.d, o); });
    const act = Array.from(byD.values()).filter(o => o.men > 0), tot = act.reduce((t, o) => t + o.men, 0);
    return {tot, n: act.length, avg: act.length ? Math.round(tot / act.length) : 0, am: act.reduce((t, o) => t + o.am, 0), ctr: new Set(list.filter(x => x.men > 0 && x.c).map(x => x.c)).size};
  }
  function rngCmpHtml(rows, issues, days, sel){
    window.__rngCmpArgs = [rows, issues, days, sel];
    if(!days || days.length < 2) return '';
    const cur = (rows || []).map(r => { const c = String(pick(r,F.contractor) || '').trim(), m = menOf(r); return {d: dayKey(pick(r,F.date)), men: m, am: isAmani(c) ? m : 0, c}; }).filter(x => x.d);
    const A = rngAgg(cur), nIss = dedupeIssues(issues || []).length;
    const pct = (a, b) => b ? Math.round((a - b) / b * 100) : null;
    const chip = v => v == null ? '<i class="rcp-c">—</i>' : '<i class="rcp-c ' + (v >= 0 ? 'up' : 'dn') + '">' + (v >= 0 ? '▲' : '▼') + toFa(Math.abs(v)) + '٪</i>';
    const pName = ({week:'هفتهٔ قبل', month:'سی روز قبل', quarter:'سه ماه قبل', year:'سال قبل'})[rangeMode] || 'دورهٔ هم‌اندازهٔ قبل';
    /* ۱) دورهٔ قبل */
    const prev = rngPrevDates(days), P0 = prev.length ? rngPrevLoad(prev, sel) : [];
    let cmp = '';
    if(P0 == null) cmp = '<div class="rcp-ld">در حال خواندن ' + pName + '…</div>';
    else {
      const pSet = new Set(prev); const pl = (P0 || []).filter(r => pSet.has(dayKey(r.date_fa)) && (!sel || sameEntity(String(r.contractor || ''), sel))).map(r => { const c = String(r.contractor || '').trim(), m = (+toEn(String(r.ostad || 0)) || 0) + (+toEn(String(r.shagerd || 0)) || 0); return {d: dayKey(r.date_fa), men: m, am: isAmani(c) ? m : 0, c}; });
      const B = rngAgg(pl);
      const it = (t, a, b, u) => '<div class="rcp-k"><u>' + t + '</u><b>' + toFa(a) + (u ? '<small>' + u + '</small>' : '') + '</b><span>' + chip(pct(a, b)) + '<small>' + pName + ': ' + toFa(b) + '</small></span></div>';
      cmp = '<div class="rcp-ks">' + it('میانگین نفر در روز', A.avg, B.avg, 'نفر') + it('مجموع نفر-روز', A.tot, B.tot) + it('امانی (نفر-روز)', A.am, B.am) + it('پیمانی (نفر-روز)', A.tot - A.am, B.tot - B.am) + it('روزهای کاری', A.n, B.n) + it('پیمانکاران فعال', A.ctr, B.ctr) + '</div>';
    }
    /* ۲) هفته‌به‌هفته و ماه‌به‌ماه */
    const MON = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
    const bucket = kind => { const out = [], m = new Map();
      days.forEach(d0 => { const d = dayKey(d0), pp = faParts(d); if(!pp) return; let key, lb;
        if(kind === 'm'){ key = pp[0] * 100 + pp[1]; lb = MON[pp[1] - 1] + ' ' + toFa(String(pp[0]).slice(2)); }
        else { const g = faToDate(d), dow = g ? (g.getDay() + 1) % 7 : 0; key = g ? Math.round((g.getTime() - dow * 864e5) / 864e5) : 0; lb = ''; }
        let o = m.get(key); if(!o){ o = {key, lb, a: d, b: d, ds: new Set(), full: 0}; m.set(key, o); out.push(o); } o.b = d; o.ds.add(d); o.full++; });
      out.forEach(o => { o.A = rngAgg(cur.filter(x => o.ds.has(x.d))); o.iss = (issues || []).filter(r => o.ds.has(dayKey(pick(r,F.date)))).length; });
      return out; };
    const table = (kind, title) => { const Bk = bucket(kind); if(Bk.length < 2) return '';
      const mx = Math.max(1, ...Bk.map(o => o.A.avg));
      return '<section class="rcp-sec"><h4>' + title + '</h4><div class="rcp-t"><div class="rcp-r h"><span>' + (kind === 'm' ? 'ماه' : 'هفته') + '</span><span>میانگین نفر/روز</span><span>نفر-روز</span><span>روز کاری</span><span>موانع</span><span>تغییر</span></div>'
        + Bk.map((o, i) => { const pv = i ? Bk[i - 1].A.avg : null, part = kind === 'm' ? o.full < 28 : o.full < 7;
          return '<div class="rcp-r"><span class="lb">' + (kind === 'm' ? esc(o.lb) : esc(toFa(o.a.slice(5)) + ' تا ' + toFa(o.b.slice(5)))) + (part ? '<small>ناقص</small>' : '') + '</span>'
            + '<span class="br"><i style="width:' + (o.A.avg / mx * 100).toFixed(1) + '%"></i><b>' + toFa(o.A.avg) + '</b></span>'
            + '<span>' + toFa(o.A.tot) + '</span><span>' + toFa(o.A.n) + '</span><span>' + toFa(o.iss) + '</span><span>' + (i ? chip(pct(o.A.avg, pv)) : '<i class="rcp-c">—</i>') + '</span></div>'; }).join('') + '</div></section>'; };
    const wk = table('w', 'هفته‌به‌هفته'), mo = table('m', 'ماه‌به‌ماه');
    /* شاخص‌های «این دوره در برابر قبل» حالا در ردیف «نبض» بالای گزارش‌اند؛ اینجا فقط روند هفته‌به‌هفته و ماه‌به‌ماه */
    if(document.getElementById('rpK') || window.__rpKArgs){ if(!wk && !mo) return '<div id="secCmp" hidden></div>'; cmp = ''; }
    return '<div class="rcp" id="secCmp"><div class="rcp-h"><b>سنجش دوره‌ای</b><small>این بازه در برابر ' + pName + (wk || mo ? '، و روند ' + [wk ? 'هفته‌به‌هفته' : '', mo ? 'ماه‌به‌ماه' : ''].filter(Boolean).join(' و ') : '') + (nIss ? ' · ' + toFa(nIss) + ' مانع در این بازه' : '') + '</small></div>' + cmp + mo + wk + '</div>';
  }
  /* ====== گزارش کارگاه در بازه (هفتگی/ماهانه): «نبض دوره» و «گزارش‌های دوره» ======
     نبض: پنج شاخص کلیدی با نمودار کوچک روزبه‌روز و تغییر نسبت به دورهٔ هم‌اندازهٔ قبل (همان دادهٔ «سنجش دوره‌ای»)
     گزارش‌های دوره: نوار روزهای بازه + گزارش هر روز به تفکیک گزارش‌دهنده، با فیلتر پیمانکار و جست‌وجو */
  const RP_WD = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
  const RP_WS = ['ی','د','س','چ','پ','ج','ش'];
  const RP_MN = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
  function rpSpark(vals, bars){
    const n = vals.length; if(n < 2) return '';
    const mx = Math.max(1, ...vals);
    if(bars) return '<span class="rpk-bs">' + vals.map(v => '<i style="height:' + Math.max(v ? 14 : 4, Math.round(v / mx * 100)) + '%"' + (v ? '' : ' class="z"') + '></i>').join('') + '</span>';
    const pts = vals.map((v, i) => (i / (n - 1) * 100).toFixed(1) + ',' + (28 - v / mx * 24).toFixed(1)).join(' ');
    return '<svg class="rpk-sp" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts + '" vector-effect="non-scaling-stroke"/></svg>';
  }
  function rpKpiHtml(rows, issues, days, sel){
    window.__rpKArgs = [rows, issues, days, sel];
    const D = (days || []).map(dayKey);
    const per = new Map(D.map(d => [d, {men: 0, c: new Set(), iss: 0}]));
    (rows || []).forEach(r => { const o = per.get(dayKey(pick(r,F.date))); if(!o) return; const m = menOf(r); o.men += m; const c = String(pick(r,F.contractor) || '').trim(); if(c && m) o.c.add(c); });
    const iss = dedupeIssues(issues || []);
    (issues || []).forEach(r => { const o = per.get(dayKey(pick(r,F.date))); if(o) o.iss++; });
    const cur = (rows || []).map(r => { const c = String(pick(r,F.contractor) || '').trim(), m = menOf(r); return {d: dayKey(pick(r,F.date)), men: m, am: isAmani(c) ? m : 0, c}; }).filter(x => x.d);
    const A = rngAgg(cur);
    let B = null;
    const prev = D.length >= 2 ? rngPrevDates(D) : [];
    if(prev.length){ const P0 = rngPrevLoad(prev, sel);
      if(P0){ const pSet = new Set(prev); B = rngAgg(P0.filter(r => pSet.has(dayKey(r.date_fa)) && (!sel || sameEntity(String(r.contractor || ''), sel))).map(r => { const c = String(r.contractor || '').trim(), m = (+toEn(String(r.ostad || 0)) || 0) + (+toEn(String(r.shagerd || 0)) || 0); return {d: dayKey(r.date_fa), men: m, am: isAmani(c) ? m : 0, c}; })); } }
    const pName = ({week:'هفتهٔ قبل', month:'دورهٔ قبل', quarter:'سه ماه قبل', year:'سال قبل'})[rangeMode] || 'دورهٔ قبل';
    const dl = (a, b) => { if(!B) return prev.length ? '<em class="rpk-d ld">…</em>' : ''; if(!b) return '<em class="rpk-d z">' + pName + ': ۰</em>';
      const p = Math.round((a - b) / b * 100); return '<em class="rpk-d ' + (p > 0 ? 'up' : p < 0 ? 'dn' : 'z') + '" title="' + pName + ': ' + toFa(b) + '">' + (p > 0 ? '▲ ' : p < 0 ? '▼ ' : '') + toFa(Math.abs(p)) + '٪ <small>' + pName + '</small></em>'; };
    const V = D.map(d => per.get(d));
    const k = (i, t, v, u, sub, d, sp) => '<div class="rpk" style="--i:' + i + '"><u>' + t + '</u><b>' + v + (u ? '<small>' + u + '</small>' : '') + '</b>' + (sub ? '<span class="rpk-s">' + sub + '</span>' : '') + (d || '') + (sp || '') + '</div>';
    const zN = groupByZone(iss, r => pick(r,I.zone), 'بدون محل').length;
    return '<div class="rpk-g" id="rpK">'
      + k(0, 'میانگین نفر در روز', toFa(A.avg), 'نفر', 'اوج: ' + toFa(Math.max(0, ...V.map(o => o.men))) + ' نفر', dl(A.avg, B && B.avg), rpSpark(V.map(o => o.men)))
      + k(1, 'مجموع نفر-روز', toFa(A.tot), '', 'امانی ' + toFa(A.am) + ' · پیمانی ' + toFa(A.tot - A.am), dl(A.tot, B && B.tot), rpSpark(V.map(o => o.men), true))
      + k(2, 'روزهای کاری', toFa(A.n), 'از ' + toFa(D.length), '', dl(A.n, B && B.n), '<span class="rpk-dots">' + V.map(o => '<i' + (o.men ? ' class="on"' : '') + '></i>').join('') + '</span>')
      + k(3, 'پیمانکاران فعال', toFa(A.ctr), '', '', dl(A.ctr, B && B.ctr), rpSpark(V.map(o => o.c.size)))
      + k(4, 'موانع', toFa(iss.length), '', iss.length ? 'در ' + toFa(zN) + ' محل' : 'مانعی ثبت نشده', '', rpSpark(V.map(o => o.iss), true))
      + '</div>';
  }
  /* «نبض روز»: همان کاشی‌های گزارش هفتگی/ماهانه برای یک روز؛ نمودار کوچک ۱۴ روز اخیر و تغییر نسبت به دیروز */
  const RDK = new Map();
  function rpDayKpiHtml(o){
    window.__rpDArgs = o;
    const D = []; for(let i = 13; i >= 0; i--) D.push(dayKey(faAddDays(o.date, -i)));
    const key = D[0] + '|' + D[12]; let P = RDK.get(key);
    if(!P){ P = {d: null}; RDK.set(key, P); if(RDK.size > 8) RDK.delete(RDK.keys().next().value);
      const all = window.supaAllPages;
      if(all){ const rg = '&date_fa=gte.' + encodeURIComponent(toFa(D[0])) + '&date_fa=lte.' + encodeURIComponent(toFa(D[12]));
        all('activities?select=date_fa,contractor,ostad,shagerd' + rg).then(L => { P.d = L || []; }).catch(() => { P.d = []; })
          .finally(() => { try{ const a = window.__rpDArgs; if(a) document.querySelectorAll('#rpDK').forEach(el => { el.outerHTML = rpDayKpiHtml(a).replace('class="rpk-g', 'class="rpk-g re'); }); }catch(e){} }); }
      else P.d = []; }
    const per = new Map(D.map(d => [d, {men: 0, c: new Set()}]));
    (P.d || []).forEach(r => { const x = per.get(dayKey(r.date_fa)); if(!x) return; const m = (+toEn(String(r.ostad || 0)) || 0) + (+toEn(String(r.shagerd || 0)) || 0); x.men += m; const c = String(r.contractor || '').trim(); if(c && m) x.c.add(c); });
    { const t = per.get(D[13]); t.men = o.men; o.ctrs.forEach(c => t.c.add(c)); }
    const V = D.map(d => per.get(d)), ld = !P.d;
    const act = V.slice(0, 13).filter(x => x.men), avg = act.length ? Math.round(act.reduce((t, x) => t + x.men, 0) / act.length) : 0;
    const dl = (dv, tail) => dv == null ? '' : '<em class="rpk-d ' + (dv > 0 ? 'up' : dv < 0 ? 'dn' : 'z') + '">' + (dv > 0 ? '▲ ' : dv < 0 ? '▼ ' : '') + (dv ? toFa(Math.abs(dv)) + (tail || '') : 'بدون تغییر') + ' <small>دیروز</small></em>';
    const sp = (vals, bars) => ld ? '<span class="rpk-bs">' + vals.map(() => '<i class="z"></i>').join('') + '</span>' : rpSpark(vals, bars);
    const k = (i, t, v, u, sub, d, s) => '<div class="rpk" style="--i:' + i + '"><u>' + t + '</u><b>' + v + (u ? '<small>' + u + '</small>' : '') + '</b>' + (sub ? '<span class="rpk-s">' + sub + '</span>' : '') + (d || '') + (s || '') + '</div>';
    const pAm = o.men ? Math.round(o.am / o.men * 100) : 0;
    return '<div class="rpk-g rpk-day" id="rpDK">'
      + k(0, 'نفرات امروز', toFa(o.men), 'نفر', avg ? 'میانگین ۱۴ روز: ' + toFa(avg) : '', dl(o.dTot, ' نفر'), sp(V.map(x => x.men)))
      + k(1, 'امانی / پیمانی', toFa(o.am) + '<small>/</small>' + toFa(o.men - o.am), '', o.men ? 'امانی ' + toFa(pAm) + '٪ · پیمانی ' + toFa(100 - pAm) + '٪' : '', dl(o.dAm), '<span class="rpk-sb"><i style="width:' + pAm + '%"></i></span>')
      + k(2, 'پیمانکاران فعال', toFa(o.ctrs.length), '', '', '', sp(V.map(x => x.c.size)))
      + k(3, 'محل‌های فعال', toFa(o.zones), '', o.mach ? toFa(o.mach) + ' ماشین‌آلات' : 'ماشین‌آلاتی ثبت نشده', '', '')
      + k(4, 'موانع', toFa(o.iss), '', o.iss ? 'در ' + toFa(o.issZ) + ' محل' : 'مانعی ثبت نشده', '', '')
      + '</div>';
  }
  /* گزارش‌های دوره: هر روز یک بخش، داخلش هر گزارش‌دهنده یک کارت */
  function rpFeedHtml(rows, issues, days){
    if(!rows || !rows.length) return '';
    try{
      const D = (days || []).map(dayKey), byD = new Map(D.map(d => [d, []]));
      rows.forEach(r => { const d = dayKey(pick(r,F.date)); if(!d) return; if(!byD.has(d)) byD.set(d, []); byD.get(d).push(r); });
      const issD = new Map(); dedupeIssues(issues || []).forEach(r => { const d = dayKey(pick(r,F.date)); if(!d) return; (issD.get(d) || issD.set(d, []).get(d)).push(r); });
      const ctrs = Array.from(new Set(rows.map(r => String(pick(r,F.contractor) || '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fa'));
      const keys = Array.from(byD.keys()).sort();
      const mx = Math.max(1, ...keys.map(d => byD.get(d).reduce((n, r) => n + menOf(r), 0)));
      const wd = d => { const g = faToDate(toFa(d)); return g ? g.getDay() : -1; };
      const strip = '<div class="rpd-st" role="tablist" aria-label="روزهای بازه">' + keys.map(d => { const L = byD.get(d), m = L.reduce((n, r) => n + menOf(r), 0), p = faParts(d), w = wd(d);
          return '<button type="button" class="rpd-dy' + (L.length ? '' : ' off') + (w === 5 ? ' fr' : '') + '" data-rpdgo="' + d + '"' + (L.length ? '' : ' disabled') + ' title="' + esc(faDateLong(d) || toFa(d)) + (L.length ? ' · ' + toFa(m) + ' نفر' : ' · بدون گزارش') + '">'
            + '<small>' + (w >= 0 ? RP_WS[w] : '') + '</small><b>' + toFa(p ? p[2] : '') + '</b><span class="rpd-bar"><i style="height:' + Math.round(m / mx * 100) + '%"></i></span></button>'; }).join('') + '</div>';
      const groups = keys.slice().reverse().filter(d => byD.get(d).length).map((d, gi) => {
        const L = byD.get(d), m = L.reduce((n, r) => n + menOf(r), 0), p = faParts(d), w = wd(d);
        const ce = new Set(L.map(r => String(pick(r,F.contractor) || '').trim()).filter(Boolean));
        const eg = new Map(); L.forEach(r => { const e = String(pick(r,F.engineer) || '').trim() || 'گزارش‌دهنده ثبت‌نشده'; (eg.get(e) || eg.set(e, []).get(e)).push(r); });
        const iL = issD.get(d) || [];
        const cards = Array.from(eg.entries()).sort((a, b) => a[0].localeCompare(b[0], 'fa')).map(([e, R]) => {
          const tm0 = R.map(r => String(pick(r,F.time) || '')).filter(Boolean).sort()[0] || '';
          /* زمان ثبت: فقط ساعت و دقیقه (برچسب زمانی کامل به ساعت تهران) */
          let tm = ''; try{ const m0 = toEn(tm0).match(/T?(\d{1,2}):(\d{2})/); if(/\d{4}-\d{2}-\d{2}T/.test(tm0)){ const g = new Date(tm0); if(!isNaN(g)) tm = g.toLocaleTimeString('fa-IR', {hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Tehran'}); } else if(m0) tm = toFa(m0[1].padStart(2, '0') + ':' + m0[2]); }catch(er){}
          const em = R.reduce((n, r) => n + menOf(r), 0);
          return '<div class="rpd-c"><div class="rpd-ch"><span class="rpd-av">' + esc(String(e).replace(/^(آقای|خانم|مهندس)\s+/, '').trim().split(/\s+/).map(x => x.charAt(0)).slice(0, 2).join('‌')) + '</span><b>' + esc(e) + '</b>'
            + (tm ? '<small>' + esc(tm) + '</small>' : '') + '<em>' + toFa(em) + ' نفر</em></div>'
            + R.slice().sort(byZone).map(r => { const c = String(pick(r,F.contractor) || '').trim(), z = [pick(r,F.zone), pick(r,F.sub)].filter(Boolean).join(' › '), n = menOf(r);
                return '<div class="rdl-r rpd-r" data-c="' + esc(c) + '" data-q="' + esc(toEn([d, e, c, z, pick(r,F.skill), pick(r,F.activity)].join(' '))) + '">'
                  + (z ? '<span class="rpd-z">' + esc(z) + '</span>' : '') + '<b>' + esc(c || '—') + '</b><span class="rdl-n">' + toFa(n) + ' نفر</span>'
                  + (pick(r,F.activity) ? '<p>' + esc(pick(r,F.activity)) + '</p>' : '') + '</div>'; }).join('')
            + '</div>'; }).join('');
        return '<details class="rpd-g" id="rpd-' + d.replace(/\//g, '') + '"' + (gi < (keys.length > 10 ? 1 : 3) ? ' open' : '') + '><summary><span class="rpd-dt"><b>' + (w >= 0 ? RP_WD[w] + ' ' : '') + toFa(p ? p[2] : '') + ' ' + (p ? RP_MN[p[1] - 1] : '') + '</b><small>' + esc(toFa(d)) + '</small></span>'
          + '<span class="rpd-ch2"><i>' + toFa(m) + ' نفر</i><i>' + toFa(ce.size) + ' پیمانکار</i><i>' + toFa(eg.size) + ' گزارش‌دهنده</i>' + (iL.length ? '<i class="al">' + toFa(iL.length) + ' مانع</i>' : '') + '</span>'
          + '<button type="button" class="rpd-op" data-rpdopen="' + esc(toFa(d)) + '">گزارش کامل روز</button></summary>'
          + '<div class="rpd-b">' + cards
          + (iL.length ? '<div class="rpd-iss"><b>موانع این روز</b>' + iL.map(r => '<span><i></i>' + esc(pick(r,I.text) || '') + (pick(r,I.zone) ? '<small>' + esc(pick(r,I.zone)) + '</small>' : '') + '</span>').join('') + '</div>' : '')
          + '</div></details>'; }).join('');
      const nDays = keys.filter(d => byD.get(d).length).length;
      return '<div class="td-sh" id="secRangeDaily"><span class="ic">' + (TD_I.mach ? TD_I.mach : '') + '</span><h3>گزارش‌های دوره</h3><span class="n">' + toFa(rows.length) + '</span></div>'
        + '<div class="rdl rpd"><div class="rpd-hd"><span>' + toFa(nDays) + ' روز گزارش‌شده از ' + toFa(keys.length) + ' روز · روی هر روز بزنید تا گزارشش باز شود</span>'
        + '<button type="button" class="rpd-all" data-rpdall="1">باز کردن همه</button></div>' + strip
        + '<div class="rdl-f"><select data-rdlctr="1"><option value="">همهٔ پیمانکاران</option>' + ctrs.map(c => '<option>' + esc(c) + '</option>').join('') + '</select>'
        + '<input type="search" data-rdlq="1" placeholder="جست‌وجو: طبقه، محل، شرح کار، گزارش‌دهنده…" autocomplete="off"></div>'
        + '<div class="rdl-l rpd-l">' + groups + '</div></div>';
    }catch(e){ console.warn('rpFeed', e); return rangeDailyListHtml(rows); }
  }
  function rangeSummaryHtml(rowsAll, issuesAll, machines, dates, dateLabel){
    lastRange = {rows: rowsAll, issues: issuesAll, machines, dates, dateLabel};
    const days = dates || [];
    const men = r => menOf(r);

    // فیلتر پیمانکار روی همهٔ بخش‌های خلاصه اثر می‌گذارد
    const sel0 = rangeContractor;
    const rows = sel0
      ? (rowsAll || []).filter(r => sameEntity(rowContractor(r), sel0))
      : (rowsAll || []);
    const issues = sel0
      ? (issuesAll || []).filter(r => sameEntity(pick(r,I.who), sel0))
      : (issuesAll || []);

    const total = (rows || []).reduce((n,r) => n + men(r), 0);
    const amani = (rows || []).filter(r => isAmani(pick(r,F.contractor)))
                    .reduce((n,r) => n + men(r), 0);
    const peymani = total - amani;
    const activeDays = new Set((rows || []).map(r => dayKey(pick(r,F.date))).filter(Boolean)).size;
    const cts = new Set((rows || []).map(r => rowContractor(r))
                  .filter(Boolean)).size;

    const head = '<div class="rule" id="secCharts"><h3>خلاصهٔ '
      + rangeScope(dateLabel) + '</h3><span class="n">' + toFa(days.length) + ' روز</span></div>'
      + (sel0 ? '<div class="rng-diag">فیلتر: ' + esc(sel0) + ' (' + toFa(rows.length) + ' ردیف)</div>' : '')
      + (function(){ try{ return rpKpiHtml(rows, issues, days, sel0); }catch(e){ console.warn('rpK', e); return '<div class="stats">' + [['مجموع نفر-روز', total], ['امانی', amani], ['پیمانی', peymani], ['روزهای فعال', activeDays], ['پیمانکاران', cts]].map(x => '<div class="stat"><span>' + x[0] + '</span><b>' + toFa(x[1]) + '</b></div>').join('') + '</div>'; } })()
      + (function(){ try{ return rangeExecHtml(rows, issues, days, dateLabel); }catch(e){ return ''; } })()
      + (function(){ try{ return rngCmpHtml(rows, issues, days, sel0); }catch(e){ console.warn('rngCmp', e); return ''; } })();

    // ---- خلاصهٔ پیمانکاران ----
    const byC = new Map();
    (rows || []).forEach(r => {
      const c = String(pick(r,F.contractor) || '').trim() || 'بدون نام';
      if(!byC.has(c)) byC.set(c, {men:0, days:new Set(), acts:new Set()});
      const o = byC.get(c);
      o.men += men(r);
      o.days.add(dayKey(pick(r,F.date)));
      const a2 = String(pick(r,F.activity) || '').trim();
      if(a2) o.acts.add(a2);
    });
    
    

    // ---- مشکلات بدون تکرار ----
    const iss = dedupeIssues(issues || []);
    const issZ = groupByZone(iss, r => pick(r,I.zone), 'بدون محل');
    const issuesHtml = '<div class="tcal sumpanel" id="secIssues">'
      + '<button type="button" class="tcal-toggle">'
      +   '<span class="tt-ico">' + UI_I.warn + '</span><b>موانع و مشکلات</b>'
      +   '<span class="tt-n">' + toFa(iss.length) + ' مورد · '
      +     toFa(issZ.length) + ' محل</span>'
      +   '<span class="tt-arrow">▾</span>'
      + '</button>'
      + '<div class="tcal-body">'
      +   (iss.length
          ? issZ.map(([z, arr]) =>
              '<div class="subsec"><button type="button" class="subsec-head">'
              + '<span class="ss-ico">📍</span><b' + zoneLinkAttr(z) + (zoneLinkAttr(z) ? ' class="zlnk"' : '') + '>' + esc(z) + '</b>'
              + '<span class="n">' + toFa(arr.length) + ' مورد</span>'
              + '<span class="ss-ar">▾</span></button>'
              + '<div class="subsec-body">'
              + arr.map(r =>
                  '<div class="sum-iss"><span class="si-tx">'
                  + esc(pick(r,I.text) || '') + '</span>'
                  + (pick(r,F.date) ? '<span class="si-d" title="' + (r.__issN > 1 ? esc('اولین گزارش: ' + toFa(r.__issFirst) + ' · ' + toFa(r.__issN) + ' بار گزارش شده') : '') + '">'
                      + (r.__issN > 1 && r.__issFirst && r.__issFirst !== dayKey(taskDate(pick(r,F.date))) ? '<u>از ' + esc(toFa(r.__issFirst).slice(5)) + ' تا</u> ' : '')
                      + esc(taskDate(pick(r,F.date))) + '</span>' : '')
                  + '</div>').join('')
              + '</div></div>').join('')
          : '<div class="empty">مانعی ثبت نشده است.</div>')
      + '</div></div>';

    // ---- گزارش بازه به تفکیک طبقه ----
    const zoneG = groupByZone(rows || [], r => pick(r,F.zone), 'بدون محل');
    const byFloor = '<div class="tcal sumpanel" id="secFloors">'
      + '<button type="button" class="tcal-toggle">'
      +   '<span class="tt-ico">' + BLD_ICON + '</span>'
      +   '<b>گزارش ' + rangeName() + ' به تفکیک طبقه</b>'
      +   '<span class="tt-n">' + toFa(zoneG.length) + ' محل</span>'
      +   '<span class="tt-arrow">▾</span>'
      + '</button>'
      + '<div class="tcal-body">'
      +   (zoneG.length
          ? zoneG.map(([z, arr]) => {
              const m2 = arr.reduce((n,r) => n + menOf(r), 0);
              // پیمانکاران همان طبقه، زیرتیتر بعدی
              const cm = new Map();
              arr.forEach(r => {
                const c = String(pick(r,F.contractor) || '').trim() || 'بدون نام';
                if(!cm.has(c)) cm.set(c, {men:0, days:new Set(), acts:new Set()});
                const o = cm.get(c);
                o.men += menOf(r);
                o.days.add(dayKey(pick(r,F.date)));
                const a3 = String(pick(r,F.activity) || '').trim();
                if(a3) o.acts.add(a3);
              });
              const cl = Array.from(cm.entries()).sort((x,y) => y[1].men - x[1].men);
              return '<div class="subsec"><button type="button" class="subsec-head">'
                + '<span class="ss-ico">📍</span><b>' + esc(z) + '</b>'
                + '<span class="n">' + toFa(m2) + ' نفر · ' + toFa(cl.length) + ' پیمانکار</span>'
                + '<span class="ss-ar">▾</span></button>'
                + '<div class="subsec-body">'
                + cl.map(([c, o]) =>
                    '<div class="zone-head sm"><b>' + esc(c) + '</b>'
                    + '<span class="n">' + toFa(o.men) + ' نفر · '
                    +   toFa(o.days.size) + ' روز</span></div>'
                    + (o.acts.size
                        ? Array.from(o.acts).map(a4 =>
                            '<div class="sum-iss"><span class="si-tx">'
                            + esc(a4) + '</span></div>').join('')
                        : '<div class="empty">فعالیتی ثبت نشده است.</div>')).join('')
                + '</div></div>';
            }).join('')
          : '<div class="empty">داده‌ای نیست.</div>')
      + '</div></div>';

    // بخش مالی و اداری، در یک پنجرهٔ بسته
    const admHtml = lastAdminDay
      ? '<div class="tcal sumpanel" id="secAdmSum">'
        + '<button type="button" class="tcal-toggle">'
        +   '<span class="tt-ico">' + SEC_ICON.adm + '</span><b>گزارش مالی و اداری</b>'
        +   '<span class="tt-arrow">▾</span>'
        + '</button>'
        + '<div class="tcal-body">' + rangeAdmHtml(filterAdminDay(lastAdminDay), days) + '</div></div>'
      : '';

    /* «گزارش به تفکیک طبقه» و «مالی و اداری» تکراری بودند (پراکندگی طبقات و گزارش «مالی» همین را دارند)؛
       موانع یک کارت باز و خوانا شد، بعد از نمای ساختمان */
    void byFloor; void admHtml; void issuesHtml;
    const issCard = '<section class="rx-iss" id="secIssues"><div class="rxi-h"><b>موانع و مشکلات</b>'
      + (iss.length ? '<span class="rxi-n">' + toFa(iss.length) + ' مورد</span><span class="rxi-z">در ' + toFa(issZ.length) + ' محل</span>' : '<span class="rxi-ok">مانعی ثبت نشده ✓</span>') + '</div>'
      + (iss.length ? '<div class="rxi-g">' + issZ.map(([z, arr]) => '<div class="rxi-c"><div class="rxi-ch"><b' + zoneLinkAttr(z) + (zoneLinkAttr(z) ? ' class="zlnk"' : '') + '>' + esc(z) + '</b><em>' + toFa(arr.length) + '</em></div>'
          + arr.slice(0, 4).map(r => '<div class="rxi-r"><i></i><span>' + esc(pick(r,I.text) || '') + '<small>' + esc([pick(r,F.date) ? taskDate(pick(r,F.date)) : '', r.__issN > 1 ? toFa(r.__issN) + ' بار گزارش شده' : '', pick(r,I.who)].filter(Boolean).join(' · ')) + '</small></span></div>').join('')
          + (arr.length > 4 ? '<div class="rxi-more">و ' + toFa(arr.length - 4) + ' مورد دیگر</div>' : '') + '</div>').join('') + '</div>' : '')
      + '</section>';
    return head + rangeChartsHtml(rowsAll, days) + buildingHtml(rows) + issCard + rpFeedHtml(rows, issues, days);
  }

  function buildingHtml(rows){
    const perFloor = new Map();     // کلید طبقه → {men, units:Set, rows:n}
    const outside = new Map();      // محل‌هایی که به طبقه‌ای نگاشته نشدند
    const outsideCs = new Map();    // پیمانکاران همان محل‌ها
    let unmatched = 0, totalMen = 0;
    B2_ACTS.clear();
    const b2Days = new Set();

    const src = (rows || []).filter(r => {
      if(bldMode === 'amani')   return isAmani(pick(r,F.contractor));
      if(bldMode === 'peymani') return !isAmani(pick(r,F.contractor));
      return true;
    });

    src.forEach(r => {
      const men = (+toEn(String(pick(r,F.ostad) || 0)) || 0)
                + (+toEn(String(pick(r,F.shagerd) || 0)) || 0);
      totalMen += men;
      const keys = floorKeysOf(pick(r,F.zone));
      if(!keys.length){
        unmatched += men;
        const lb = String(pick(r,F.zone) || '').trim() || 'بدون محل';
        outside.set(lb, (outside.get(lb) || 0) + men);
        const c0 = String(pick(r,F.contractor) || '').trim();
        if(c0){
          if(!outsideCs.has(lb)) outsideCs.set(lb, new Map());
          const m0 = outsideCs.get(lb); m0.set(c0, (m0.get(c0) || 0) + men);
          const ok = 'o:' + lb; if(!B2_ACTS.has(ok)) B2_ACTS.set(ok, new Map()); const a0 = B2_ACTS.get(ok); if(!a0.has(c0)) a0.set(c0, []);
          a0.get(c0).push({a: String(pick(r,F.activity) || '').trim(), z: lb, u: String(pick(r,F.sub) || '').trim(), d: String(pick(r,F.date) || ''), m: men, sk: String(pick(r,F.skill) || '').trim()});
        }
        return;
      }
      const share = men / keys.length;   // نفرات بین طبقات مربوط پخش می‌شود
      const sub = String(pick(r,F.sub) || '').trim();
      const cName = String(pick(r,F.contractor) || '').trim();
      keys.forEach(k => {
        if(!perFloor.has(k)) perFloor.set(k, {men:0, rows:0, units:new Set(), cs:new Map(), ac:new Map(), byDay:new Map()});
        const o = perFloor.get(k);
        o.men += share; o.rows++;
        { const dk0 = dayKey(pick(r,F.date) || ''); if(dk0){ o.byDay.set(dk0, (o.byDay.get(dk0) || 0) + share); b2Days.add(dk0); } }
        if(sub && keys.length === 1) o.units.add(sub);
        if(cName){ o.cs.set(cName, (o.cs.get(cName) || 0) + share);
          if(!o.ac.has(cName)) o.ac.set(cName, []);
          o.ac.get(cName).push({a: String(pick(r,F.activity) || '').trim(), z: String(pick(r,F.zone) || '').trim(), u: sub, d: String(pick(r,F.date) || ''), m: men, sk: String(pick(r,F.skill) || '').trim()}); }
      });
    });

    perFloor.forEach((o, k) => B2_ACTS.set(k, o.ac));
    const max = maxOf(Array.from(perFloor.values()).map(x => x.men), 1);
    // فقط طبقاتی که دست‌کم یک نفر کامل دارند، فعال شمرده می‌شوند
    const activeN = Array.from(perFloor.values()).filter(x => Math.round(x.men) > 0).length;

    /* چیپ پیمانکار: کلیک ← پروندهٔ پیمانکار.
       هر طبقه فقط یک ردیف چیپ دارد (موبایل ۲، وب ۴) تا با پر شدن داده
       قدِ طبقه‌ها بلند و نامرتب نشود. بقیه پنهان‌اند و با «+n» همان
       طبقه باز می‌شود. */
    const csLim = (window.matchMedia && window.matchMedia('(max-width: 640px)').matches) ? 2 : 4;
    const csHtml = (m, lim, fk, fl) => {
      const arr = Array.from(m.entries()).map(([c, n]) => [c, Math.round(n)]).filter(x => x[1] > 0)
        .sort((x, y) => y[1] - x[1]);
      const L = Math.min(lim, csLim), more = arr.length - L;
      return arr.map(([c, n], j) =>
          '<button type="button" class="b2c ' + (isAmani(c) ? 'am' : 'pe') + (j >= L ? ' ex' : '') + '" '
          + (fk ? 'data-b2f="' + esc(fk) + '" data-b2fl="' + esc(fl || '') + '" data-b2c="' + esc(c) + '"' : 'data-hrprof="' + esc(c) + '"') + ' title="فعالیت‌های ' + esc(c) + ' — ' + toFa(n) + ' نفر">'
          + '<i class="b2a">' + ctrAvaIn(c) + '</i><span>' + esc(c) + '</span><u>' + toFa(n) + '</u></button>').join('')
        + (more > 0 ? '<button type="button" class="b2c more" data-b2more="1" '
            + 'title="نمایش همهٔ پیمانکاران این طبقه">+' + toFa(more) + '</button>' : '');
    };
    let groundDone = false;
    const peakMen = Math.max(0, ...Array.from(perFloor.values()).map(x => Math.round(x.men)));
    const DL = Array.from(b2Days).sort();
    const NB = BUILDING.length;
    const floors = BUILDING.map((f, fi) => {
      const d = perFloor.get(f.key);
      const exact = d ? d.men : 0;                 // ممکن است کسری باشد
      const men = Math.round(exact);               // عددی که نشان داده می‌شود
      const active = men > 0;                      // کمتر از نیم نفر، خالی حساب می‌شود
      const heat = active ? Math.max(.18, exact / max) : 0;
      const pct = (active && totalMen) ? Math.round(exact * 100 / totalMen) : 0;
      /* طبقه‌ها از پایین به بالا ساخته می‌شوند */
      let pre = '';
      void groundDone;
      const spk = (DL.length >= 2 && d) ? (function(){ const vals = DL.map(x => d.byDay.get(x) || 0), mx = Math.max(1, ...vals), w = 60, h = 16;
          return '<svg class="b2-sp" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + vals.map((v, i) => (i / (vals.length - 1) * w).toFixed(1) + ',' + (h - 1 - v / mx * (h - 2)).toFixed(1)).join(' ') + '"/></svg>'; })() : '';
      return pre + '<div class="b2f' + (active ? ' on' : (d && d.men > 0 ? '' : ' z')) + (active && men === peakMen ? ' peak' : '') + (f.kind ? ' k-' + f.kind : '') + '" data-b2k="' + esc(f.key) + '" style="--h:' + heat.toFixed(2) + ';--d:' + (NB - fi) + '">'
        + '<span class="b2-lb" data-flr="' + esc(f.key) + '" title="کارت ' + esc(f.label) + '">' + esc(f.label) + '</span>'
        + '<span class="b2-body">'
        +   '<span class="b2-win">'
        +     (f.units.length
                ? f.units.map(u => '<em' + (d && d.units.has(u) ? ' class="hit"' : '') + '>' + toFa(u) + '</em>').join('')
                : '<em class="wide"></em>')
        +   '</span>'
        +   (active && d.cs.size ? '<span class="b2-cs">' + csHtml(d.cs, 6, f.key, f.label) + '</span>' : '')
        + '</span>'
        + '<span class="b2-n">' + (active ? '<b>' + toFa(men) + '</b><u>' + toFa(pct) + '٪</u>' : '<i>—</i>') + spk + '</span>'
        + '</div>';
    }).join('');
    /* لغزندهٔ زمان: نیروی هر طبقه در هر روزِ بازه (برای دیدن جابه‌جایی نیرو بین طبقه‌ها) */
    window.__B2T = {days: DL, per: Object.fromEntries(Array.from(perFloor.entries()).map(([k, o]) => [k, Object.fromEntries(o.byDay)]))};
    const tlHtml = DL.length >= 2 ? '<div class="b2-tl"><button type="button" class="b2-play" data-b2play aria-label="پخش روز به روز"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></button>'
      + '<span class="b2-tlw"><span class="b2-tlp" style="width:100%"></span><input type="range" min="0" max="' + DL.length + '" value="' + DL.length + '" step="any" data-b2tl dir="ltr" aria-label="روز"></span>'
      + '<span class="b2-tlv" data-b2tlv>کل بازه</span>'
      + '<button type="button" class="b2-fsb" data-b2fs title="تمام‌صفحه" aria-label="تمام‌صفحه"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>' : '';

    return '<div class="tcal bview open b2wrap" id="visualChart">'
      + '<button type="button" class="tcal-toggle">'
      +   '<span class="tt-ico">' + BLD_ICON + '</span>'
      +   '<b>پراکندگی نیرو در طبقات</b>'
      +   '<span class="tt-n">' + toFa(activeN) + ' طبقهٔ فعال · '
      +     toFa(Math.round(totalMen)) + ' نفر</span>'
      +   '<span class="tt-arrow">▴</span>'
      + '</button>'
      + '<div class="tcal-body">'
      +   '<div class="b2-top">'
      +     '<div class="bld-modes b2-modes" id="bldModes">'
      +       ['all','amani','peymani'].map(k =>
              '<button type="button" class="bmode' + (bldMode === k ? ' on' : '') + '" '
              + 'data-bmode="' + k + '">'
              + (k === 'all' ? 'همه' : (k === 'amani' ? 'امانی' : 'پیمانی'))
              + '</button>').join('')
      +     '</div>'
      +     '<span class="b2-leg"><i class="lo"></i>کم<i class="sc"></i>زیاد<span class="b2-legc"><i class="am"></i>امانی<i class="pe"></i>پیمانی</span></span>'
      +   '</div>'
      +   '<div class="b2-hint">روی نام طبقه بزنید تا کارت طبقه، و روی پیمانکار تا فعالیت‌هایش باز شود.</div>' + tlHtml
      +   (function(){
            /* سه طبقهٔ پرکار، بالای ساختمان */
            const top3 = BUILDING.map(f => ({f, m: Math.round((perFloor.get(f.key) || {}).men || 0)})).filter(x => x.m > 0)
              .sort((a2, b2) => b2.m - a2.m).slice(0, 3);
            return top3.length ? '<div class="b2-top3">' + top3.map((x, j) => '<span class="b2t r' + (j + 1) + '"><i>' + toFa(j + 1) + '</i>' + esc(x.f.label) + '<b>' + toFa(x.m) + ' نفر</b></span>').join('') + '</div>' : '';
          })()
      +   (activeN
            ? '<div class="bld2" style="--rows:' + Math.ceil(BUILDING.length / 2) + '"><div class="b2-roof"><span class="b2-crane" aria-hidden="true"></span></div>' + floors
              + (function(){ const zn = BUILDING.filter(f => !((perFloor.get(f.key) || {}).men > 0)).length; return zn ? '<div class="b2-zn">' + toFa(zn) + ' طبقهٔ دیگر در این بازه نیرویی نداشته‌اند</div>' : ''; })() + '</div>'
            : '<div class="b2-empty"><b>در این بازه نیرویی به طبقه‌ای نسبت داده نشده</b><small>محل کار در گزارش‌ها (مثل «طبقه ۵» یا «واحد ۵۰۲») که ثبت شود، پراکندگی اینجا دیده می‌شود.</small></div>')
      +   (outside.size
            ? '<div class="b2-out">'
              + '<div class="b2-oh">خارج از تفکیک طبقات<u>' + toFa(Math.round(unmatched)) + ' نفر</u></div>'
              + Array.from(outside.entries())
                  .sort((a2,b2) => b2[1] - a2[1])
                  .map(([lb, n]) =>
                    '<div class="b2-or"><span class="b2-ol">' + esc(lb) + '</span>'
                    + '<span class="b2-cs">' + (outsideCs.has(lb) ? csHtml(outsideCs.get(lb), 4, 'o:' + lb, lb) : '') + '</span>'
                    + '<span class="b2-n"><b>' + toFa(Math.round(n)) + '</b><u>نفر</u></span></div>').join('')
              + '</div>'
            : '')
      + '</div></div>';
  }

  const PDF_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
    + 'stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>'
    + '<path d="M9 12v6M9 12h1.8a1.4 1.4 0 010 2.8H9"/><path d="M13.5 18v-6h1.6"/></svg>';
  const XLS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
    + 'stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>'
    + '<path d="M9.5 12l5 6M14.5 12l-5 6"/></svg>';
  const COPY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
    + 'stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M9 9h11v11H9z"/><path d="M15 9V4H4v11h5"/></svg>';

  // خروجی PDF و Excel فقط برای ادمین؛ کپی متن برای همه
  function exportBarHtml(idPdf, idXls, idCopy){
    const adm = isAdminUser();
    return (adm && idPdf
        ? '<button type="button" class="ico-btn exp pdf" id="'+idPdf+'" '
          + 'title="خروجی PDF" aria-label="خروجی PDF">' + PDF_ICON + '</button>' : '')
      + (adm && idXls
        ? '<button type="button" class="ico-btn exp xls" id="'+idXls+'" '
          + 'title="خروجی Excel" aria-label="خروجی Excel">' + XLS_ICON + '</button>' : '')
      + (idCopy
        ? '<button type="button" class="ico-btn exp" id="'+idCopy+'" '
          + 'title="کپی متن گزارش" aria-label="کپی متن گزارش">' + COPY_ICON + '</button>' : '');
  }

  const BLD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
    + 'stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M4 21V6l8-3 8 3v15"/><path d="M4 21h16"/>'
    + '<path d="M9 21v-4h6v4"/><path d="M8 9h2M14 9h2M8 13h2M14 13h2"/></svg>';

  const TD_I = {
    cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17M8 14h3M8 17h6"/></svg>',
    warn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9L2.4 17.5A2 2 0 004.1 20.5h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/></svg>',
    chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    people:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0112 0"/><path d="M16 4.6a3.2 3.2 0 010 6.2M18 20a6 6 0 00-2.5-4.9"/></svg>',
    mach:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17" cy="17.5" r="2.5"/><path d="M4 14V8h5l3 4h5.5a2.5 2.5 0 012.5 2.5V15"/></svg>',
    ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/></svg>'
  };
