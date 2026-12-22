  /* ====== روند ۱۴ روزهٔ نیرو در گزارش روزانه ======
     یک پرس‌وجوی سبک (فقط تاریخ و نفرات) برای ۱۴ روز تا روز گزارش؛ ستون هر روز
     استادکار و شاگرد را روی هم نشان می‌دهد، امروز پررنگ و میانگین خط‌چین است. */
  const tdTrendCache = new Map();
  function tdTrendSlot(d){
    d = normDate(d || ''); if(!d) return '';
    setTimeout(() => { tdTrendFill(d).catch(() => {}); }, 0);
    return '<div class="tdc wide tdt" data-tdtrend="' + esc(d) + '"><div class="tdc-h"><b>روند نیرو در ۱۴ روز</b><span>نفرات ثبت‌شده در گزارش‌ها</span></div><div class="tdt-b"><div class="tdt-sk"></div></div></div>';
  }
  async function tdTrendFill(d){
    const days = []; for(let i = 13; i >= 0; i--) days.push(normDate(faAddDays(toFa(d), -i)));
    let M = tdTrendCache.get(d);
    if(!M){
      M = new Map(days.map(x => [x, {o: 0, s: 0, n: 0}]));
      let rows = null;
      if(BACKEND === 'supabase'){
        try{ rows = await supaFetch('activities?select=date_fa,contractor,ostad,shagerd&date_fa=gte.' + encodeURIComponent(days[0]) + '&date_fa=lte.' + encodeURIComponent(d) + '&limit=20000', {prefer:'return=representation'}); }catch(e){ rows = null; }
      }
      /* هر روز: نیروی پیمانکاری (o) و امانی (s) — نه استادکار و شاگرد */
      const addM = (k, c, n) => { const o = M.get(k); if(!o || !n) return; if(isAmani(c)) o.s += n; else o.o += n; o.n++; };
      if(Array.isArray(rows)) rows.forEach(x => addM(normDate(x.date_fa || ''), x.contractor, (+x.ostad || 0) + (+x.shagerd || 0)));
      else (allRows || []).forEach(x => addM(normDate(pick(x,F.date) || ''), pick(x,F.contractor), num(pick(x,F.ostad)) + num(pick(x,F.shagerd))));
      tdTrendCache.set(d, M);
    }
    const box = document.querySelector('[data-tdtrend="' + CSS.escape(d) + '"] .tdt-b'); if(!box) return;
    /* پهنا باید بعد از چیدمان خوانده شود؛ وگرنه نمودار بزرگ‌تر از کارت کشیده می‌شد */
    if(!box.clientWidth){ if((tdTrendFill.__n = (tdTrendFill.__n || 0) + 1) < 20) setTimeout(() => tdTrendFill(d).catch(() => {}), 120); return; }
    const L = days.map(k => Object.assign({k}, M.get(k))), act = L.filter(x => x.o + x.s > 0);
    if(act.length < 2){ box.innerHTML = '<div class="tdt-e">برای روند، گزارش چند روز لازم است.</div>'; return; }
    const mx = Math.max(...L.map(x => x.o + x.s)), avg = act.reduce((t, x) => t + x.o + x.s, 0) / act.length;
    const W = Math.max(300, Math.round(box.clientWidth || 700)), H = 150, P = 22, bw = (W - 8) / L.length, sc = v => (v / mx) * (H - P - 14);
    /* امروزِ هنوز گزارش‌نشده با آخرین روز گزارش‌شده مقایسه می‌شود، نه با صفر */
    const cur0 = L[L.length - 1], cur = (cur0.o + cur0.s) ? cur0 : (act[act.length - 1] || cur0), ct = cur.o + cur.s, dv = avg ? Math.round((ct - avg) / avg * 100) : 0;
    const curLb = cur === cur0 ? (d === todayShamsi() ? 'امروز' : 'این روز') : 'آخرین روز گزارش‌شده · ' + toFa(String(cur.k).slice(5));
    let g = '';
    L.forEach((x, i) => { const t = x.o + x.s, x0 = 4 + i * bw + bw * .18, w = bw * .64, today = i === L.length - 1;
      const hs = sc(x.s), ho = sc(x.o), y0 = H - P;
      g += '<g class="' + (today ? 'td' : '') + (t ? '' : ' z') + '"><title>' + toFa(x.k) + ' — ' + toFa(t) + ' نفر (پیمانکاری ' + toFa(x.o) + '، امانی ' + toFa(x.s) + ')' + (today ? ' — روز گزارش' : '') + '</title>'
        + (t ? '<rect class="s" x="' + x0.toFixed(1) + '" y="' + (y0 - hs).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0, hs).toFixed(1) + '" rx="3"/>'
             + '<rect class="o" x="' + x0.toFixed(1) + '" y="' + (y0 - hs - ho).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0, ho).toFixed(1) + '" rx="3"/>'
             : '<rect class="e" x="' + x0.toFixed(1) + '" y="' + (y0 - 3) + '" width="' + w.toFixed(1) + '" height="3" rx="1.5"/>')
        + ((today || t === mx) && t ? '<text x="' + (x0 + w / 2).toFixed(1) + '" y="' + (y0 - hs - ho - 5).toFixed(1) + '" text-anchor="middle">' + toFa(t) + '</text>' : '')
        + ((i % 2 === (L.length - 1) % 2) ? '<text class="dl' + (today ? ' rd' : '') + '" x="' + (x0 + w / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + (today ? 'روز گزارش' : toFa(x.k.slice(5))) + '</text>' : '')
        + '</g>'; });
    const ya = (H - P - sc(avg)).toFixed(1);
    g += '<line class="avg" x1="4" x2="' + (W - 4) + '" y1="' + ya + '" y2="' + ya + '"/>';
    box.innerHTML = '<div class="tdt-k"><span><u>' + curLb + '</u><b>' + toFa(ct) + '</b></span><span><u>میانگین روزهای کاری</u><b>' + toFa(Math.round(avg)) + '</b></span>'
      + '<span><u>نسبت به میانگین</u><b dir="ltr" class="' + (dv >= 0 ? 'up' : 'dn') + '">' + (dv > 0 ? '+' : '') + toFa(dv) + '٪</b></span><span><u>بیشترین</u><b>' + toFa(mx) + '</b></span>'
      + '<span class="tdt-lg"><i class="o"></i>پیمانکاری<i class="s"></i>امانی<i class="a"></i>میانگین</span></div>'
      + '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" class="tdt-svg" dir="ltr" preserveAspectRatio="none" style="width:100%;height:' + H + 'px">' + g + '</svg>';
  }
  /* محل‌ها به طبقه: هر محل به طبقهٔ خودش؛ محلی که چند طبقه را می‌گیرد، نفراتش مساوی بین آن‌ها */
  function tdFloorItems(zItems){
    let F = []; try{ F = spFloors() || []; }catch(e){}
    const M = new Map(), ord = new Map(F.map((f, i) => [f.key, i]));
    zItems.forEach(x => { let ks = []; try{ ks = floorKeysOf(x.label) || []; }catch(e){}
      ks = ks.filter(k => ord.has(k));
      if(!ks.length){ M.set('', (M.get('') || 0) + x.value); return; }
      ks.forEach(k => M.set(k, (M.get(k) || 0) + x.value / ks.length)); });
    return Array.from(M, ([k, v]) => ({k, label: k ? ((F.find(f => f.key === k) || {}).label || k) : 'بدون طبقه', value: Math.round(v)}))
      .filter(x => x.value > 0).sort((a, b) => (a.k ? ord.get(a.k) : 1e9) - (b.k ? ord.get(b.k) : 1e9)).slice(0, 16);
  }
  function render(rows, dateLabel, dayIssues, dayMachines, opts){
    const filtered = !!(opts && opts.filtered);
    const box = document.getElementById('reportView');
    const groups = new Map(), byC = new Map(), byZ = new Map();
    let tO = 0, tS = 0, amaniWorkers = 0, peymaniWorkers = 0;

    rows.forEach(r => {
      const eng = pick(r,F.engineer) || 'گزارش‌دهنده ثبت‌نشده';
      const c = pick(r,F.contractor), o = num(pick(r,F.ostad)), s = num(pick(r,F.shagerd));
      const z = pick(r,F.zone), a = pick(r,F.activity), k = pick(r,F.skill);
      const z2 = pick(r,F.sub);
      const rowId = pick(r,F.id);
      if(rowId) rowMap.setK('day', rowId, r);
      if(!groups.has(eng)) groups.set(eng, {rows:[], o:0, s:0, project:'', time:''});
      const g = groups.get(eng);
      g.project = g.project || pick(r,F.project);
      const st = pick(r,F.time);
      if(st && (!g.time || st < g.time)) g.time = st;
      if(c || a){
        const rid = rowId;
        g.rows.push({c,k,o,s,z,z2,a,id:rid,ph:pick(r,F.photos)}); g.o += o; g.s += s; tO += o; tS += s;
        if(isAmani(c)) amaniWorkers += o + s; else peymaniWorkers += o + s;
        if(c) { const cl = contractorLabel(c, k); byC.set(cl, (byC.get(cl)||0) + o + s); }
        if(z) byZ.set(z, (byZ.get(z)||0) + o + s);
      }

    });

    groups.forEach(g => g.rows.sort(byZone));
    const dIssues = dayIssues || [];
    const dMachines = dayMachines || [];
    dIssues.forEach(r => { const id = pick(r,I.id); if(id) rowMap.setK('day', id, r); });
    dMachines.forEach(r => { const id = pick(r,M.id); if(id) rowMap.setK('day', id, r); });
    const engs = Array.from(groups.keys()).sort((a,b) => a.localeCompare(b,'fa'));
    const cItems = Array.from(byC, ([label,value]) => ({label,value})).sort((a,b) => b.value - a.value);
    const zItems = Array.from(byZ, ([label,value]) => ({label,value})).sort((a,b) => b.value - a.value);

    // در بازهٔ هفتگی و ماهانه، به‌جای جزئیات روزانه خلاصه نشان داده می‌شود
    if(rangeMode !== 'day'){
      box.innerHTML = rangeSummaryHtml(rows, dayIssues, dayMachines,
        rangeCache.dates || rangeDates(lastDate, rangeMode), dateLabel);
      return;
    }

    // ---- چک‌لیست وضعیت ارسال ----
    const submitted = new Map();
    rows.concat(dayIssues || [], dayMachines || []).forEach(r => {
      const e = pick(r,F.engineer);
      if(!e) return;
      const k = nameKey(e), t = pick(r,F.time);
      if(!submitted.has(k)) submitted.set(k, {name:e, time:t});
      else{
        const cur = submitted.get(k);
        if(t && (!cur.time || t < cur.time)) cur.time = t;
      }
    });
    const checkList = REQUIRED_REPORTERS.map(n => {
      const hit = submitted.get(nameKey(n));
      return {name:n, ok:!!hit, time: hit ? hit.time : ''};
    });
    submitted.forEach((v,k) => {
      if(!REQUIRED_REPORTERS.some(n => nameKey(n) === k)) checkList.push({name:v.name, ok:true, time:v.time});
    });

    let h = '<div class="jump-bar" id="jumpBar"></div>';

    /* ================= گزارش زمانی v2 =================
       بالا: خلاصهٔ روز (نفرات، تغییر نسبت به دیروز، ترکیب امانی/پیمانی
       و وضعیت ارسال هر نفر). بعد موانع، بعد نمودارها و در آخر جزئیات. */
    /* مقایسه با دیروز: کل، امانی و پیمانی — هر سه با یک قاعده شمرده می‌شوند */
    const hasPrev = !!(prevStats && prevStats.date && !filtered);
    const tAll = tO + tS;
    const dTot = hasPrev ? tAll - (prevStats.workers || 0) : null;
    const dAm = hasPrev ? amaniWorkers - (prevStats.amani || 0) : null;
    const dPe = hasPrev ? peymaniWorkers - (prevStats.peymani || 0) : null;
    const deltaI = (dv, tail) => dv == null ? '' : '<i class="' + (dv > 0 ? 'up' : (dv < 0 ? 'dn' : 'eq')) + '">'
      + (dv > 0 ? '▲ ' : (dv < 0 ? '▼ ' : '')) + (dv ? toFa(Math.abs(dv)) + (tail || '') : 'بدون تغییر') + '</i>';
    const bySkill = new Map(), byCos = new Map();
    rows.forEach(r => {
      const c = pick(r,F.contractor), k2 = rowSkillLbl(r);
      const o = num(pick(r,F.ostad)), s2 = num(pick(r,F.shagerd));
      if(!c && !pick(r,F.activity)) return;
      bySkill.set(k2, (bySkill.get(k2) || 0) + o + s2);
      if(c){ const x = byCos.get(c) || {o:0, s:0}; x.o += o; x.s += s2; byCos.set(c, x); }
    });
    const okN = checkList.filter(x => x.ok).length;
    const pctAm = tAll ? Math.round(amaniWorkers / tAll * 100) : 0;

    if(!filtered){
      h += '<div class="td-hero" id="secStatus">'
        + '<div class="tdh-top">'
        +   '<span class="tdh-ic">' + TD_I.cal + '</span>'
        +   '<div class="tdh-tx"><h2>گزارش روزانه</h2><small>' + esc(stampFa(dateLabel) || dateLabel) + '</small></div>'
        +   '<span class="exp-bar">' + exportBarHtml('pdfViewBtn','xlsViewBtn','copyViewBtn') + '</span>'
        + '</div>'
        + (function(){ try{ const iz = new Set(dIssues.map(r => String(pick(r,I.zone) || '').trim()).filter(Boolean)).size;
            return rpDayKpiHtml({date: dateLabel, men: tAll, am: amaniWorkers, dTot, dAm, ctrs: cItems.map(x => String(x.label || '')), zones: zItems.length, mach: dMachines.length, iss: dIssues.length, issZ: iz}); }
          catch(e){ console.warn('rpDK', e); return '<div class="tdh-kpis"><div class="tdk big"><u>کل نفرات</u><b>' + toFa(tAll) + '</b></div><div class="tdk"><u>موانع</u><b>' + toFa(dIssues.length) + '</b></div></div>'; } })()
        + '<div class="tdh-who"><u>ارسال گزارش · ' + toFa(okN) + ' از ' + toFa(checkList.length) + '</u>'
        +   checkList.map(x => '<span class="tdw ' + (x.ok ? 'ok' : 'no') + '" title="' + esc(x.name) + (x.ok
              ? (clockOf(x.time) ? ' — ثبت ساعت ' + clockOf(x.time) : ' — ثبت شده') : ' — هنوز ثبت نشده') + '">'
              + avatarHtml(x.name, 'xs', true)
              + '<b>' + esc(String(x.name).replace(/^(آقای|خانم|مهندس)\s+/, '')) + '</b>'
              + '<i>' + (x.ok ? (clockOf(x.time) || '✓') : 'ثبت نشده') + '</i></span>').join('')
        + '</div>'
        + '</div>';
    }else{
      h = '<div class="td-fbar"><b>گزارش ' + esc(dateLabel) + '</b>'
        + '<span class="exp-bar">' + exportBarHtml('pdfViewBtn','xlsViewBtn','copyViewBtn') + '</span></div>';
    }

    // ---- موانع: یک فهرست، نه پنجره‌های تاشو ----
    /* مثل قبل، پنجرهٔ بسته؛ با پرش از نوار بالا خودش باز می‌شود */
    const issZn = new Set(dIssues.map(r => String(pick(r,I.zone) || '').trim()).filter(Boolean)).size;
    if(dIssues.length) h += '<div class="tcal sumpanel td-isp has" id="secIssues">'
      + '<button type="button" class="tcal-toggle">'
      +   '<span class="tt-ico">' + TD_I.warn + '</span>'
      +   '<b>مشکلات و موانع</b>'
      +   '<span class="tt-n">' + (dIssues.length ? toFa(dIssues.length) + ' مورد' + (issZn ? ' · ' + toFa(issZn) + ' محل' : '') : 'موردی نیست') + '</span>'
      +   '<span class="tt-arrow">▾</span>'
      + '</button><div class="tcal-body">';
    if(dIssues.length) h += dIssues.length
      ? '<div class="td-iss">' + groupByZone(dIssues, r => pick(r,I.zone)).map(([z, items]) =>
          '<div class="tdi-z"><span class="tdi-zn">' + esc(z) + '</span>'
          + items.map(r => {
              const id = pick(r,I.id), eng = pick(r,F.engineer) || '';
              const own = eng === meNow();
              return '<div class="iss-line tdi" data-id="' + esc(id) + '" data-scope="view" data-target="issue">'
                + '<span class="tdi-dot"></span>'
                + '<span class="tdi-t">' + esc(pick(r,I.text)) + (pick(r,I.photos) ? phStripHtml(pick(r,I.photos), 'مانع' + (pick(r,I.zone) ? ' · ' + pick(r,I.zone) : '')) : '') + '</span>'
                + (pick(r,I.who) ? '<span class="pill sk">' + esc(pick(r,I.who)) + '</span>' : '')
                + (eng ? '<span class="tdi-by" title="' + esc(eng) + '">' + avatarHtml(eng, 'xs', true) + '</span>' : '')
                + ((id && ((own && can('write.editOwn')) || can('rep.editAny'))) ? '<span class="row-act">' + editIcons(id) + '</span>' : '')
                + '</div>';
            }).join('') + '</div>').join('') + '</div>'
      : '';
    if(dIssues.length) h += '</div></div>';

    // ---- نمودارها ----
    const hbars = (arr, unit, cls) => {
      const mx = Math.max(1, ...arr.map(x => x.value));
      return arr.length ? '<div class="tdb ' + (cls || '') + '">' + arr.map((x, i) =>
          '<div class="tdb-r" style="--k:' + Math.min(i, 10) + '"><span class="tdb-n" title="' + esc(x.label) + '">' + esc(x.label) + '</span>'
          + '<span class="tdb-t"><i style="width:' + (x.value / mx * 100).toFixed(1) + '%"></i></span>'
          + '<b>' + toFa(x.value) + '</b></div>').join('') + '</div>'
        : '<div class="empty">داده‌ای نیست.</div>';
    };
    const skArr = Array.from(bySkill, ([label, value]) => ({label, value})).sort((x, y) => y.value - x.value).slice(0, 10);
    
    h += '<div class="td-sh" id="secCharts"><span class="ic">' + TD_I.chart + '</span><h3>نمای کلی</h3></div>'
      + '<div class="td-charts">'
      + (filtered ? '' : tdTrendSlot(dateLabel))
      + (((opts && (opts.zone || opts.engineer))) ? '' :
          '<div class="tdc wide"><div class="tdc-h"><b>نفرات هر پیمانکار</b><span>امروز در برابر دیروز</span></div>'
          + barsContractors(byC, (prevStats && prevStats.byContractor) ? prevStats.byContractor : new Map(), (opts && opts.contractor) || '')
          + '</div>')
      + '<div class="tdc"><div class="tdc-h"><b>نفرات به تفکیک تخصص</b></div>' + hbars(skArr, 'نفر', 'sk') + '</div>'
      + '<div class="tdc"><div class="tdc-h"><b>نفرات به تفکیک طبقه</b><span>ریز محل‌ها در «پراکندگی نیرو در طبقات» پایین صفحه است</span></div>' + hbars(tdFloorItems(zItems), 'نفر', 'zn') + '</div>'
      + '</div>';

    h += '<div class="td-sh" id="secReports"><span class="ic">' + TD_I.people + '</span><h3>گزارش‌ها به تفکیک گزارش‌دهنده</h3><span class="n">'+toFa(engs.length)+'</span></div>';
    /* موانع هر گزارش‌دهنده، داخل کارت خودش و در پنجرهٔ بسته */
    const engIssHtml = eng => {
      const list = dIssues.filter(r => (pick(r,F.engineer) || 'گزارش‌دهنده ثبت‌نشده') === eng);
      if(!list.length) return '';
      return '<div class="tcal sumpanel rp2-iss">'
        + '<button type="button" class="tcal-toggle"><span class="tt-ico">' + TD_I.warn + '</span>'
        +   '<b>مشکلات و موانع</b><span class="tt-n">' + toFa(list.length) + ' مورد</span><span class="tt-arrow">▾</span></button>'
        + '<div class="tcal-body">' + list.map(r => {
            const id = pick(r,I.id), own = (pick(r,F.engineer) || '') === meNow();
            return '<div class="iss-line tdi" data-id="' + esc(id) + '" data-scope="view" data-target="issue">'
              + '<span class="tdi-dot"></span>'
              + '<span class="tdi-t">' + esc(pick(r,I.text)) + (pick(r,I.photos) ? phStripHtml(pick(r,I.photos), 'مانع' + (pick(r,I.zone) ? ' · ' + pick(r,I.zone) : '')) : '') + '</span>'
              + (pick(r,I.zone) ? '<span class="rp2-sub">' + esc(pick(r,I.zone)) + '</span>' : '')
              + (pick(r,I.who) ? '<button type="button" class="rp2-t pe rp2-iw" data-hrprof="' + esc(pick(r,I.who)) + '">' + esc(pick(r,I.who)) + '</button>' : '')
              + ((id && ((own && can('write.editOwn')) || can('rep.editAny'))) ? '<span class="row-act">' + editIcons(id) + '</span>' : '')
              + '</div>';
          }).join('') + '</div></div>';
    };
    const RP_PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>';
    const RP_CLK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
    h += engs.map((eng, ei) => {
      const g = groups.get(eng);
      /* یک ردیف گزارش: پیمانکار (قابل کلیک ← پروندهٔ پیمانکار)، شرح
         فعالیت به‌عنوان متن اصلی، و نفرات در ستون جدا. کلاس line و
         data-* همان قبلی است تا پرش، ویرایش و حذف دست نخورند. */
      const lineHtml = r => {
        const am = isAmani(r.c), men = r.o + r.s;
        const mine = r.id && ((eng === meNow() && can('write.editOwn')) || can('rep.editAny'));
        return '<div class="line rp2-r ' + (am ? 'am' : 'pe') + '" data-id="' + esc(r.id || '') + '" data-scope="view" data-target="activity">'
          + '<div class="rp2-c">'
          +   (r.c ? '<button type="button" class="rp2-cn" data-hrprof="' + esc(r.c) + '" title="پروندهٔ ' + esc(r.c) + '">' + esc(r.c) + '</button>'
                   : '<b class="rp2-cn none">بدون نام</b>')
          +   '<span class="rp2-tags">' + (am ? '<span class="rp2-t am">امانی</span>' : '')
          +   (r.k ? '<span class="rp2-t sk">' + esc(r.k) + '</span>' : '') + '</span>'
          + '</div>'
          + '<div class="rp2-a' + (r.a ? '' : ' none') + '">' + (r.a ? esc(r.a) : 'شرح فعالیت نوشته نشده')
          +   (r.z2 ? '<span class="rp2-loc">' + RP_PIN + '<em>' + esc(r.z2) + '</em></span>' : '')
          +   (r.ph ? phStripHtml(r.ph, (r.c || '') + (r.z ? ' · ' + r.z : ''), 0, {ctr: r.c || '', loc: [r.z, r.z2].filter(Boolean).join(' › '), act: r.a || '', by: eng || '', src: 'گزارش روزانه'}) : '') + '</div>'
          + '<div class="rp2-m" title="استادکار ' + toFa(r.o) + ' · شاگرد ' + toFa(r.s) + '">'
          +   '<b>' + toFa(men) + '</b><u>نفر</u>'
          +   (String(r.id || '').indexOf('balance:') === 0 ? '' : '<span class="rp2-os">' + toFa(r.o) + ' استاد · ' + toFa(r.s) + ' شاگرد</span>')
          + '</div>'
          + ((mine && String(r.id || '').indexOf('balance:') !== 0) ? '<span class="row-act rp2-x">' + editIcons(r.id) + '</span>' : '')
          + '</div>';
      };

      let lines;
      if(g.rows.length){
        const zMap = new Map();   // g.rows از قبل با byZone مرتب شده است
        /* «17» و «۱۷» و «طبقه 17» یک محل‌اند: کلید از متن یک‌شکل و نام اصلی (مستعار) ساخته می‌شود */
        const zDisp = new Map();
        g.rows.forEach(r => {
          let z0 = r.z || 'محل کارکرد ثبت‌نشده', zk = z0;
          if(r.z){ try{ z0 = zmRight(r.z); if(/^\d+$/.test(z0)) z0 = toFa(z0); zk = zmKey(z0); }catch(e){} }
          if(!zDisp.has(zk)) zDisp.set(zk, z0);
          const z = zDisp.get(zk);
          if(!zMap.has(z)) zMap.set(z, []);
          zMap.get(z).push(r);
        });
        lines = Array.from(zMap, ([z, list]) => {
          const men = list.reduce((n,r) => n + r.o + r.s, 0);
          return '<div class="rp2-z">'
            + '<div class="zone-head rp2-zh"><span class="rp2-zi">' + RP_PIN + '</span><b' + zoneLinkAttr(z) + (zoneLinkAttr(z) ? ' class="zlnk"' : '') + '>' + esc(z) + '</b>'
            + '<span class="n">' + toFa(list.length) + ' پیمانکار · ' + toFa(men) + ' نفر</span></div>'
            + list.map(lineHtml).join('') + '</div>';
        }).join('');
      }else{
        lines = '<div class="rp2-none">فعالیتی ثبت نشده است.</div>';
      }
      const gAm = g.rows.filter(r => isAmani(r.c)).reduce((n,r) => n + r.o + r.s, 0);
      const gT = g.o + g.s, gPe = gT - gAm;
      const cN = new Set(g.rows.map(r => r.c).filter(Boolean)).size;
      const zN = new Set(g.rows.map(r => r.z).filter(Boolean)).size;
      return '<div class="eng rp2" data-ag="off" style="--k:' + Math.min(ei, 8) + '">'
        + '<div class="eng-head rp2-h">'
        +   avatarHtml(eng)
        +   '<span class="rp2-who">' + personName(eng)
        +     '<small>' + (roleOf(eng) ? esc(roleOf(eng)) : 'گزارش‌دهنده')
        +       (clockOf(g.time) ? '<i class="rp2-dot"></i>' + RP_CLK + 'ثبت ' + clockOf(g.time) : '')
        +       (g.project ? '<i class="rp2-dot"></i>' + esc(g.project) : '') + '</small></span>'
        +   '<span class="rp2-ks">'
        +     '<span class="rp2-k"><b>' + toFa(gT) + '</b><u>نفر</u></span>'
        +     '<span class="rp2-k"><b>' + toFa(cN) + '</b><u>پیمانکار</u></span>'
        +     '<span class="rp2-k"><b>' + toFa(zN) + '</b><u>محل</u></span>'
        +   '</span>'
        +   (gT ? '<span class="rp2-sp" title="امانی ' + toFa(gAm) + ' · پیمانی ' + toFa(gPe) + '">'
              + '<span class="rp2-spb"><i class="am" style="flex:' + gAm + '"></i><i class="pe" style="flex:' + gPe + '"></i></span>'
              + '<span class="rp2-spl"><em class="am">امانی ' + toFa(gAm) + '</em><em class="pe">پیمانی ' + toFa(gPe) + '</em></span></span>' : '')
        + '</div>'
        + '<div class="eng-body">' + lines + engIssHtml(eng) + '</div></div>';
    }).join('');

    // ---- ماشین‌آلات ----
    if(dMachines.length){
      const macByEng = new Map();
      dMachines.forEach(r => {
        const eng = pick(r,F.engineer) || 'گزارش‌دهنده ثبت‌نشده';
        if(!macByEng.has(eng)) macByEng.set(eng, []);
        macByEng.get(eng).push(r);
      });
      h += '<div class="td-sh" id="secMachines"><span class="ic">' + TD_I.mach + '</span><h3>ماشین‌آلات</h3><span class="n">'+toFa(dMachines.length)+'</span></div>';
      h += '<div class="td-mach">' + Array.from(macByEng, ([eng, list]) =>
        list.map(r => machineCardHtml(r, 'view').replace('<div class="top">', '<div class="top"><span class="tdm-by" title="' + esc(eng) + '">' + avatarHtml(eng, 'xs', true) + '</span>')).join('')).join('') + '</div>';
    }

    h += rangeChartsHtml(rows, (rangeMode !== 'day' && rangeCache.dates) ? rangeCache.dates : null);
    h += buildingHtml(rows);   // نمودار پراکندگی نیرو در طبقات، انتهای گزارش

    // بخش مالی و اداری، بستهٔ انتهای گزارش روزانه
    if(lastAdminDay){
      h += '<div class="tcal sumpanel" id="secAdmSum">'
        + '<button type="button" class="tcal-toggle">'
        +   '<span class="tt-ico">' + SEC_ICON.adm + '</span><b>گزارش مالی و اداری</b>'
        +   '<span class="tt-arrow">▾</span>'
        + '</button>'
        + '<div class="tcal-body">' + adminSectionHtml(lastAdminDay, dateLabel) + '</div></div>';
    }

    box.innerHTML = h;
  }

  /**
   * فیلترهای زنجیره‌ای: گزینه‌های هر کشویی بر اساس انتخاب بقیه محدود می‌شود.
   * defs: [{id, val:(row)=>string, fixed?:true}]  — fixed برای فهرست‌های ثابت مثل وضعیت */
  function filterGroup(defs, getRows, onApply){
    // عنصرها ممکن است موقتاً در صفحه نباشند؛ همه‌جا محافظت می‌شود
    const el = id => document.getElementById(id);
    const vals = () => defs.map(d => { const e0 = el(d.id); return {d, v: e0 ? e0.value : ''}; });

    /* بعضی فیلترها مقدار چندتایی دارند (مثل نوع مانع). آرایه یعنی
       «هر کدام از این‌ها»، نه یک مقدار واحد. */
    const hit = (d, r, v) => {
      const x = d.val(r);
      return Array.isArray(x) ? x.indexOf(v) !== -1 : x === v;
    };
    function matches(r, skipId){
      return vals().every(({d,v}) => !v || d.id === skipId || hit(d, r, v));
    }
    function refresh(){
      const rows = getRows() || [];
      defs.forEach(d => {
        const sel = el(d.id);
        if(!sel) return;
        const cur = sel.value;
        const pool = rows.filter(r => matches(r, d.id));
        if(d.fixed){
          Array.from(sel.options).forEach(o => {
            if(!o.value) return;
            o.disabled = !pool.some(r => d.val(r) === o.value);
          });
          return;
        }
        const flat = [];
        pool.forEach(r => {
          const x = d.val(r);
          if(Array.isArray(x)) x.forEach(y => { if(y) flat.push(y); });
          else if(x) flat.push(x);
        });
        const list = Array.from(new Set(flat))
          .sort((a,b) => a.localeCompare(b,'fa'));
        if(cur && list.indexOf(cur) === -1) list.push(cur);
        sel.innerHTML = '<option value="">همه</option>'
          + list.map(v => '<option value="'+esc(v)+'"'+(v === cur ? ' selected' : '')+'>'+esc(v)+'</option>').join('');
      });
    }
    defs.forEach(d => {
      const e0 = el(d.id);
      if(e0) e0.addEventListener('change', () => { refresh(); onApply(); });
    });
    return {
      refresh,
      apply: rows => rows.filter(r => matches(r)),
      value: id => { const e1 = el(id); return e1 ? e1.value : ''; },
      any: () => vals().some(x => x.v),
      reset(){
        defs.forEach(d => { const e2 = el(d.id); if(e2) e2.value = ''; });
        refresh(); onApply();
      }
    };
  }

  // ---- فیلترهای محلی روی همان داده‌ای که خوانده شده ----
  // گزینه‌های فیلتر پیمانکار از ردیف‌های کاری و از پیمانکارِ موانع ساخته می‌شود
  const contractorPool = () => allRows.concat(
    allIssues.map(r => ({__issue:true, __who: pick(r,I.who)})));

  const reportFilters = filterGroup([
    {id:'fContractor', val: r => r.__issue ? (r.__who || '') : pick(r,F.contractor)},
    {id:'fEngineer',   val: r => pick(r,F.engineer)},
    {id:'fZone',       val: r => pick(r,F.zone)}
  ], contractorPool, () => applyFilters());

  /* همهٔ کشوهای فیلتر و جست‌وجوی نمای مشاهده، زیر کادر اصلی می‌نشینند */
  function placeViewDrawers(){
    const rv = document.getElementById('reportView');
    if(!rv || !rv.parentNode) return;
    /* جست‌وجو و فیلترها در یک نوار ابزار: کادر جست‌وجو و کنارش دکمهٔ فیلتر */
    let tb = document.getElementById('viewTb');
    if(!tb){ tb = document.createElement('div'); tb.id = 'viewTb'; tb.className = 'ftb'; }
    /* در همان سطرِ بازه و تاریخ و «نمایش گزارش» (نه سطر جدا زیر کادر) */
    const vb = document.querySelector('#panelView .viewbar');
    if(vb){ if(tb.parentNode !== vb) vb.appendChild(tb); } else rv.parentNode.insertBefore(tb, rv);
    dropHrDrawers();
    ['reportSearch','filterBarDrawer','admFilterDrawer'].forEach(id => {
      const el = document.getElementById(id);
      if(el) tb.appendChild(el);
    });
  }
  /* کدام کشوها در این نما دیده شوند */
  /* جست‌وجو و فیلتر نیروی انسانی فقط مال همان گزارش است؛ با هر نمای دیگر (یا ساخت دوبارهٔ خودش) برداشته می‌شود */
  const dropHrDrawers = () => document.querySelectorAll('#viewTb > :is(#hrSearchDrawer, #hrFilterDrawer)').forEach(x => x.remove());
  function showViewDrawers(ids){
    dropHrDrawers();
    const all = ['filterBarDrawer','reportSearch','admFilterDrawer'];
    all.forEach(id => {
      const el = document.getElementById(id);
      if(el) el.style.display = (ids.indexOf(id) === -1) ? 'none' : '';
    });
  }

  function buildFilters(){
    reportFilters.refresh();
    const d = wrapFilterDrawer('filterBar', 'filterBarDrawer', 'فیلتر گزارش');
    if(d){
      d.style.display = '';
      makeSearchDrawer(d, 'reportSearch', 'پیمانکار، فعالیت، محل، مهندس…',
        q => { qReport = q; applyFilters(); });
    }
    buildPersonComboForSelect('comboEngineer', 'fEngineer');
    markDrawer('filterBarDrawer', reportFilters.any() ? 1 : 0);
    placeViewDrawers();
  }
  // باز کردن همهٔ پنجره‌های تاشو در یک بخش
  function openAllFoldables(scope){
    (scope || document).querySelectorAll('.foldable').forEach(card => {
      card.classList.add('open');
      const ar = card.querySelector('.eng-ar');
      if(ar) ar.textContent = '▴';
    });
  }

  function applyFilters(){
    const vkNow = document.getElementById('viewKind').value;
    if(vkNow === 'hr'){
      // در گزارش نیروی انسانی، فیلتر فقط کارت‌ها را باز و بسته می‌کند
      hrFocus();
      return;
    }
    if(vkNow === 'admin' || vkNow === 'dcc'){
      const box = document.getElementById('reportView');
      box.innerHTML = '<div class="jump-bar" id="jumpBar"></div>'
        + adminSectionHtml(filterAdminDay(lastAdminDay), lastDate);
      rebuildJumpBar();
      return;
    }
    if(!allRows.length && !allIssues.length && !allMachines.length) return;
    const c = reportFilters.value('fContractor');
    const e = reportFilters.value('fEngineer');
    const z = reportFilters.value('fZone');
    const rows = reportFilters.apply(allRows).filter(r => rowMatches([
      pick(r,F.contractor), pick(r,F.activity), pick(r,F.zone), pick(r,F.sub),
      pick(r,F.engineer), pick(r,F.skill)], qReport));
    const issues = allIssues.filter(r =>
      (!e || pick(r,F.engineer) === e) &&
      (!c || pick(r,I.who) === c) &&
      (!z || pick(r,I.zone) === z) &&
      rowMatches([pick(r,I.text), pick(r,I.zone), pick(r,I.who)], qReport));
    const machines = allMachines.filter(r =>
      (!e || pick(r,F.engineer) === e) &&
      (!z || pick(r,M.zone) === z) &&
      rowMatches([pick(r,M.name), pick(r,M.zone)], qReport));
    lastRows = rows; lastIssues = issues; lastMachines = machines;
    const box = document.getElementById('reportView');
    if(!rows.length && !issues.length && !machines.length){
      box.innerHTML = '<div class="empty">با این فیلترها ردیفی پیدا نشد.</div>'; return;
    }
    const anyFilter = !!(c || e || z);
    try{
      render(rows, lastDate, issues, machines, {filtered: anyFilter, contractor: c, engineer: e, zone: z});
      const vk = document.getElementById('viewKind').value;
      if(vk !== 'daily' && lastAdminDay) box.innerHTML += adminSectionHtml(filterAdminDay(lastAdminDay), lastDate);
      rebuildJumpBar();
      // با انتخاب یک نفر در فیلتر، کارت موانع او هم باز می‌شود
      if(e) openAllFoldables(box);
    }
    catch(err){ box.innerHTML = '<div class="empty">نمایش گزارش با خطا مواجه شد: '+esc(friendlyErr(err))+'</div>'; }
  }
  document.getElementById('fReset').addEventListener('click', () => reportFilters.reset());

  let allRows = [], allIssues = [], allMachines = [], lastIssues = [], lastMachines = [], lastAdminDay = null;
  let prevStats = null;   // آمار روز قبل برای نمودار مقایسه‌ای

  // بخش اداری داخل مشاهدهٔ گزارش‌ها
  function filterAdminDay(a){
    if(!a) return a;
    const g = id => { const el = document.getElementById(id); return el ? el.value : ''; };
    const e = g('fEngineer'), party = g('fVParty'), notify = g('fVNotify'), pay = g('fVPay');
    const ok = (r, kind) =>
      (!e || pick(r,AD.eng) === e) &&
      (!party || admParty(kind, r) === party) &&
      (!notify || admNotify(kind, r) === notify) &&
      (!pay || kind !== 'statement' || (pay === 'paid' ? isPaid(r) : !isPaid(r)));
    return {
      statements: a.statements.filter(r => ok(r,'statement')),
      contracts:  a.contracts.filter(r => ok(r,'contract')),
      minutes:    a.minutes.filter(r => ok(r,'minute')),
      letters:    a.letters.filter(r => ok(r,'letter')),
      designs:    (a.designs || []).filter(r => ok(r,'design'))
    };
  }

  // پر کردن فیلترهای اداری از روی داده‌های همان روز
  function buildAdminViewFilters(a){
    const bar = document.getElementById('admFilterBar');
    const dw = wrapFilterDrawer('admFilterBar', 'admFilterDrawer', 'فیلتر مالی و اداری');
    if(!a){ if(dw) dw.style.display = 'none'; return; }
    if(dw) dw.style.display = '';
    const all = [].concat(
      a.statements.map(r => ({k:'statement', r})), a.contracts.map(r => ({k:'contract', r})),
      a.minutes.map(r => ({k:'minute', r})), a.letters.map(r => ({k:'letter', r})));
    const fill = (id, vals) => {
      const el = document.getElementById(id), cur = el.value;
      const list = Array.from(new Set(vals.filter(Boolean))).sort((x,y) => x.localeCompare(y,'fa'));
      if(cur && list.indexOf(cur) === -1) list.push(cur);
      el.innerHTML = '<option value="">همه</option>'
        + list.map(v => '<option value="'+esc(v)+'"'+(v === cur ? ' selected' : '')+'>'+esc(v)+'</option>').join('');
    };
    fill('fVParty', all.map(x => admParty(x.k, x.r)));
    fill('fVNotify', all.map(x => admNotify(x.k, x.r)));
    bar.style.display = all.length ? 'flex' : 'none';
    placeViewDrawers();
  }

  ['fVParty','fVNotify','fVPay'].forEach(id =>
    document.getElementById(id).addEventListener('change', () => applyFilters()));

