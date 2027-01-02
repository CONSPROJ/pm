  /* ====== منابع و راندمان فعالیت‌های اجرایی ======
     برای هر فعالیت اجرایی: نفرات، ماشین‌آلات، مقدار کار و واحد، وزن (برای منحنی
     S) و راندمان دستی. همه در یک رکورد nudges (آخرین ثبت) که فقط با باز شدن
     برنامهٔ اجرا یا گزارش کنترل پروژه خوانده می‌شود؛ هر ذخیره یک نسخهٔ تازه است. */
  const GR_KIND = 'منابع برنامه';
  const gr = {map: {}, at: 0, busy: null};
  async function grLoad(force){
    if(!force && gr.at && Date.now() - gr.at < 60000) return gr.map;
    if(gr.busy) return gr.busy;
    gr.busy = (async () => {
      try{
        const raw = await supaFetch('nudges?select=message&kind=eq.' + encodeURIComponent(GR_KIND) + '&order=created_at.desc&limit=1') || [];
        const o = raw[0] ? JSON.parse(raw[0].message || '{}') : {};
        gr.map = (o && o.map && typeof o.map === 'object') ? o.map : {};
        gr.at = Date.now();
      }catch(e){}
      gr.busy = null;
      return gr.map;
    })();
    return gr.busy;
  }
  const grOf = id => gr.map[String(id)] || null;
  async function grSave(id, v){
    await grLoad(true);
    const m = Object.assign({}, gr.map);
    const clean = {};
    if(+v.n > 0) clean.n = Math.round(+v.n);
    if(String(v.eq || '').trim()) clean.eq = String(v.eq).trim().slice(0, 120);
    if(+v.q > 0) clean.q = +v.q;
    if(String(v.u || '').trim()) clean.u = String(v.u).trim().slice(0, 20);
    if(+v.w > 0) clean.w = +v.w;
    if(v.ef !== '' && v.ef != null && !isNaN(+v.ef) && +v.ef >= 0) clean.ef = Math.round(+v.ef);
    if(Object.keys(clean).length) m[String(id)] = clean; else delete m[String(id)];
    await supaFetch('nudges', {method:'POST', body:[{date_fa: todayShamsi(), from_name: activeUserName(), to_name: activeUserName(), kind: GR_KIND,
      item_id: String(id), title: 'منابع فعالیت', message: JSON.stringify({v: 1, map: m}), seen: true}]});
    gr.map = m; gr.at = Date.now();
  }
  /* سنجه‌های یک فعالیت تا امروز: درصد برنامه، درصد واقعی، راندمان و دیرکرد */
  function pcMetrics(x, today){
    const dur = Math.max(1, Math.round((x.e - x.s) / GT_DAY) + 1);
    const el = Math.max(0, Math.min(dur, Math.round((today - x.s) / GT_DAY) + 1));
    const plan = Math.round(el / dur * 100);
    const res = grOf(x.id) || {};
    let eff = null;
    if(res.ef != null) eff = res.ef;
    else if(plan > 0 && (x.p > 0 || plan >= 10)) eff = Math.round(x.p / plan * 100);
    const late = !x.done && today > x.e ? Math.round((today - x.e) / GT_DAY) : 0;
    const w = +res.w > 0 ? +res.w : (+res.n > 0 ? res.n * dur : dur);
    return {dur, el, plan, eff, late, res, w};
  }
  function pcEffCls(e){ return e == null ? '' : e >= 100 ? 'ok' : e >= 80 ? 'warn' : 'bad'; }
  function pcEffTxt(e){ return e == null ? '—' : toFa(e) + '٪'; }

  /* ویرایش منابع در کارت گانت */
  function grTipHtml(id){
    const res = grOf(id) || {};
    const L = gtExecList(), x = L.find(y => String(y.id) === String(id));
    const M = x ? pcMetrics(x, gtD0(new Date())) : null;
    const sum = [res.n ? toFa(res.n) + ' نفر' : '', res.eq ? esc(res.eq) : '', res.q ? toFa(res.q) + ' ' + esc(res.u || '') : ''].filter(Boolean).join(' · ');
    let h = '<div class="gr-sum"><span>منابع<b>' + (sum || 'تعیین نشده') + '</b></span>'
      + '<span>راندمان<b class="' + pcEffCls(M && M.eff) + '">' + pcEffTxt(M && M.eff) + (res.ef != null ? ' <i>دستی</i>' : '') + '</b></span></div>';
    if(canEditTask()){
      h += '<details class="gr-ed"><summary>ویرایش منابع و راندمان</summary><div class="gr-g">'
        + '<label><span>نفرات</span><input type="text" inputmode="numeric" data-grf="n" value="' + esc(res.n ? toFa(res.n) : '') + '" placeholder="۰"></label>'
        + '<label><span>ماشین‌آلات</span><input type="text" data-grf="eq" value="' + esc(res.eq || '') + '" placeholder="مثلاً تاور، بیل"></label>'
        + '<label><span>مقدار کار</span><input type="text" inputmode="decimal" data-grf="q" value="' + esc(res.q ? toFa(res.q) : '') + '" placeholder="۰"></label>'
        + '<label><span>واحد</span><input type="text" data-grf="u" value="' + esc(res.u || '') + '" placeholder="m² / تن / عدد"></label>'
        + '<label><span>وزن در منحنی S</span><input type="text" inputmode="decimal" data-grf="w" value="' + esc(res.w ? toFa(res.w) : '') + '" placeholder="خودکار"></label>'
        + '<label><span>راندمان دستی ٪</span><input type="text" inputmode="numeric" data-grf="ef" value="' + esc(res.ef != null ? toFa(res.ef) : '') + '" placeholder="خودکار"></label>'
        + '</div><small class="gr-hint">راندمان خودکار = درصد پیشرفت واقعی ÷ درصد برنامه‌ریزی‌شده تا امروز. وزن خالی باشد، نفر×روز (یا مدت) حساب می‌شود.</small>'
        + '<button type="button" class="mini go" data-grsave="' + esc(id) + '">ذخیرهٔ منابع</button></details>';
    }
    return h;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-grsave]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const box = b.closest('.gr-ed'), v = {};
    box.querySelectorAll('[data-grf]').forEach(i => { v[i.dataset.grf] = i.dataset.grf === 'eq' || i.dataset.grf === 'u' ? i.value : toEn(String(i.value || '')).replace(/[^\d.]/g, ''); });
    b.disabled = true;
    grSave(b.dataset.grsave, v).then(() => {
      b.disabled = false; try{ shrToast('منابع ذخیره شد'); }catch(err){}
      const tip = b.closest('.gt-tip'); const host = tip && tip.querySelector('.gr-box'); if(host) host.innerHTML = grTipHtml(b.dataset.grsave);
    }).catch(err => { b.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(err)); });
  }, true);

  /* ====== گزارش کنترل پروژه ======
     منحنی S (برنامه در برابر واقعی)، شاخص‌های زمان‌بندی، تأخیرها به تفکیک
     طبقه، رشته و پیمانکار، هیستوگرام نیرو، راندمان فعالیت‌ها، موانع و تأخیر
     اسناد دفتر فنی. همه از داده‌های موجود؛ چیز تازه‌ای سنگین بار نمی‌شود. */
  const pcS = {grp: 'floor'};
  /* درصد واقعی یک فعالیت در هر روز گذشته: پله‌های ثبت‌شده یک بار مرتب خوانده می‌شود، نه برای هر نقطهٔ منحنی */
  function pcActualOf(x, today){
    const H = tpOf(x.id).map(y => { const d = gtParse(faDateOf(y.date) || y.date); return d ? [+gtD0(d), +y.p || 0] : null; }).filter(Boolean);
    if(!H.length && x.done){ const r = taskById(x.id), dd = r && !r.__adm ? gtParse(taskDoneDate(r)) : null; if(dd) H.push([+gtD0(dd), 100]); }
    return t => { if(+t >= +today) return x.p; let p = 0; for(const h of H) if(h[0] <= +t) p = h[1]; return p; };
  }
  function pcCurve(L, today){
    if(!L.length) return null;
    const s0 = new Date(Math.min(...L.map(x => +x.s))), e0 = new Date(Math.max(...L.map(x => +x.e), +today));
    const span = Math.round((e0 - s0) / GT_DAY);
    const step = span > 400 ? 14 : span > 120 ? 7 : span > 40 ? 3 : 1;
    const W = L.map(x => pcMetrics(x, today)), A = L.map(x => pcActualOf(x, today)), tot = W.reduce((a, m) => a + m.w, 0) || 1;
    const pts = [];
    for(let d = new Date(s0); +d <= +e0 + (step - 1) * GT_DAY; d = new Date(+d + step * GT_DAY)){
      const t = +d > +e0 ? new Date(e0) : d;
      let pl = 0, ac = null;
      L.forEach((x, i) => { const dur = W[i].dur; const el = Math.max(0, Math.min(dur, Math.round((t - x.s) / GT_DAY) + 1)); pl += W[i].w * el / dur; });
      if(+t <= +today){ ac = 0; L.forEach((x, i) => { ac += W[i].w * A[i](t) / 100; }); ac = ac / tot * 100; }
      pts.push({t: gtD0(t), pl: pl / tot * 100, ac});
      if(+t >= +e0) break;
    }
    /* نقطهٔ امروز دقیق */
    let plT = 0, acT = 0; L.forEach((x, i) => { const dur = W[i].dur; const el = Math.max(0, Math.min(dur, Math.round((today - x.s) / GT_DAY) + 1)); plT += W[i].w * el / dur; acT += W[i].w * x.p / 100; });
    plT = plT / tot * 100; acT = acT / tot * 100;
    if(!pts.some(p => +p.t === +today)){ pts.push({t: today, pl: plT, ac: acT}); pts.sort((a, b) => a.t - b.t); }
    else pts.forEach(p => { if(+p.t === +today){ p.pl = plT; p.ac = acT; } });
    pts.forEach(p => { if(p.ac != null && +p.t > +today) p.ac = null; });
    /* چند روز عقب: امروز واقعی به کدام روزِ برنامه می‌رسید */
    let behind = 0;
    if(acT < plT - 0.5){ const hit = pts.filter(p => p.pl <= acT + 0.01).pop(); if(hit) behind = Math.max(0, Math.round((today - hit.t) / GT_DAY)); }
    return {pts, plT, acT, behind, s0, e0, W, tot};
  }
  function pcSvg(C, today, w0, h0){
    const P = C.pts, w = w0 || 640, h = h0 || 230, l = 34, r = 12, t = 14, b = 26;
    const X = d => l + (w - l - r) * ((d - C.pts[0].t) / Math.max(1, (C.pts[P.length - 1].t - C.pts[0].t)));
    const Y = v => t + (h - t - b) * (1 - v / 100);
    /* محور زمان چپ‌به‌راست (مثل بقیهٔ نمودارهای زمانی سایت) */
    const pl = P.map((p, i) => (i ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(p.pl).toFixed(1)).join(' ');
    const A = P.filter(p => p.ac != null);
    const ac = A.map((p, i) => (i ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(p.ac).toFixed(1)).join(' ');
    const acArea = A.length ? ac + ' L' + X(A[A.length - 1].t).toFixed(1) + ' ' + Y(0) + ' L' + X(A[0].t).toFixed(1) + ' ' + Y(0) + ' Z' : '';
    let grid = '';
    [0, 25, 50, 75, 100].forEach(v => { grid += '<line x1="' + l + '" x2="' + (w - r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" class="pcs-gl"/><text x="' + (l - 6) + '" y="' + (Y(v) + 3.5) + '" class="pcs-ax" text-anchor="end">' + toFa(v) + '٪</text>'; });
    /* برچسب ماه‌ها */
    let lastM = '', months = '';
    P.forEach(p => { const j = gtFaS(p.t), k = j[0] + '-' + j[1]; if(k !== lastM){ lastM = k; months += '<text x="' + X(p.t).toFixed(1) + '" y="' + (h - 8) + '" class="pcs-ax" text-anchor="middle">' + FA_MONTHS[j[1] - 1] + '</text>'; } });
    const tx = X(today);
    const last = A[A.length - 1];
    const data = JSON.stringify(P.map(p => [gtFa(p.t), Math.round(p.pl * 10) / 10, p.ac == null ? null : Math.round(p.ac * 10) / 10, Math.round(X(p.t))]));
    return '<div class="pcs-wrap"><svg class="pcs-svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" role="img" aria-label="منحنی S برنامه و واقعی" data-pcs=\'' + esc(data) + '\'>'
      + grid + months
      + '<line x1="' + tx + '" x2="' + tx + '" y1="' + t + '" y2="' + (h - b) + '" class="pcs-today"/>'
      + (acArea ? '<path d="' + acArea + '" class="pcs-area"/>' : '')
      + '<path d="' + pl + '" class="pcs-pl"/>'
      + (ac ? '<path d="' + ac + '" class="pcs-ac"/>' : '')
      + (last ? '<circle cx="' + X(last.t) + '" cy="' + Y(last.ac) + '" r="4.5" class="pcs-dot"/>' : '')
      + '<line class="pcs-x" x1="0" x2="0" y1="' + t + '" y2="' + (h - b) + '" visibility="hidden"/>'
      + '</svg><div class="pcs-tip" hidden></div></div>';
  }
  /* راهنمای منحنی: crosshair با نزدیک‌ترین نقطه */
  document.addEventListener('pointermove', e => {
    const svg = e.target.closest && e.target.closest('.pcs-svg'); if(!svg) return;
    let D = svg.__d; if(!D){ try{ D = svg.__d = JSON.parse(svg.dataset.pcs); }catch(err){ return; } }
    const rc = svg.getBoundingClientRect(), vx = (e.clientX - rc.left) / rc.width * svg.viewBox.baseVal.width;
    let best = D[0]; D.forEach(p => { if(Math.abs(p[3] - vx) < Math.abs(best[3] - vx)) best = p; });
    const xl = svg.querySelector('.pcs-x'); xl.setAttribute('x1', best[3]); xl.setAttribute('x2', best[3]); xl.setAttribute('visibility', 'visible');
    const tip = svg.parentNode.querySelector('.pcs-tip');
    tip.innerHTML = '<b>' + esc(best[0]) + '</b><span><i class="pl"></i>برنامه ' + toFa(best[1]) + '٪</span>' + (best[2] != null ? '<span><i class="ac"></i>واقعی ' + toFa(best[2]) + '٪</span>' : '');
    tip.hidden = false;
    const px = best[3] / svg.viewBox.baseVal.width * rc.width;
    tip.style.left = Math.max(4, Math.min(rc.width - tip.offsetWidth - 4, px - tip.offsetWidth / 2)) + 'px';
  });
  document.addEventListener('pointerleave', e => {
    const svg = e.target && e.target.classList && e.target.classList.contains('pcs-svg') ? e.target : null; if(!svg) return;
    const xl = svg.querySelector('.pcs-x'); if(xl) xl.setAttribute('visibility', 'hidden');
    const tip = svg.parentNode.querySelector('.pcs-tip'); if(tip) tip.hidden = true;
  }, true);
  /* نوار افقی ساده: برچسب، مقدار، شمار */
  function pcBars(rows, unit, none){
    if(!rows.length) return '<div class="pc-none">' + (none || 'تأخیری نیست.') + '</div>';
    const mx = Math.max(...rows.map(r => r.v), 1);
    return '<div class="pc-bars">' + rows.map(r => '<div class="pc-br" title="' + esc(r.k) + ': ' + toFa(r.v) + ' ' + unit + '"><span class="pc-bl">' + esc(r.k) + '</span>'
      + '<span class="pc-bt"><i style="width:' + Math.max(3, r.v / mx * 100) + '%"></i></span><b>' + toFa(r.v) + '</b><small>' + (r.n ? toFa(r.n) + ' مورد' : '') + '</small></div>').join('') + '</div>';
  }
  async function pcReportHtml(){
    try{ if(!(tasksAll || []).length || !(adminAll || []).length) await deckPrime(); }catch(e){}
    try{ await loadTaskBlockers(); }catch(e){}
    try{ await grLoad(); }catch(e){}
    const today = gtD0(new Date());
    const L = gtExecList();
    if(!L.length) return '<div class="pc"><div class="empty">فعالیت اجرایی با تاریخ شروع و پایان ثبت نشده؛ از «برنامهٔ اجرا» تاریخ‌ها را بدهید.</div></div>';
    const C = pcCurve(L, today);
    const M = L.map(x => Object.assign({x}, pcMetrics(x, today)));
    const lateL = M.filter(m => m.late > 0).sort((a, b) => b.late - a.late);
    const behindL = M.filter(m => !m.x.done && m.late === 0 && m.plan - m.x.p >= 20).sort((a, b) => (b.plan - b.x.p) - (a.plan - a.x.p));
    const effs = M.filter(m => m.eff != null && !m.x.done && m.el > 0);
    const avgEff = effs.length ? Math.round(effs.reduce((a, m) => a + Math.min(200, m.eff), 0) / effs.length) : null;
    const spi = C.plT > 0 ? Math.round(C.acT / C.plT * 100) / 100 : null;
    const avgLate = lateL.length ? Math.round(lateL.reduce((a, m) => a + m.late, 0) / lateL.length) : 0;
    let openBlk = 0, blkAge = 0; const blkKinds = new Map();
    try{ tbCache.items.forEach(arr => arr.forEach(b => { if(!b.open) return; openBlk++; const d = gtParse(b.date) || (b.at ? new Date(b.at) : null); if(d) blkAge += Math.max(0, Math.round((today - gtD0(d)) / GT_DAY)); const k = b.kind || 'سایر'; blkKinds.set(k, (blkKinds.get(k) || 0) + 1); })); }catch(e){}
    /* تأخیر به تفکیک */
    const by = fn => { const m = new Map(); lateL.forEach(z => { const k = fn(z.x) || '—'; const o = m.get(k) || {k, v: 0, n: 0}; o.v += z.late; o.n++; m.set(k, o); }); return Array.from(m.values()).map(o => ({k: o.k, v: Math.round(o.v / o.n), n: o.n})).sort((a, b) => b.n - a.n || b.v - a.v).slice(0, 10); };
    const taskRow = id => { const r = taskById(id); return r && !r.__adm ? r : null; };
    const G = {
      floor: by(x => x.floor),
      cat: by(x => x.cat || 'بدون رشته'),
      ctr: by(x => { const r = taskRow(x.id); const c = r ? calCtrsOf(r) : []; return c[0] || 'بدون پیمانکار'; }),
      who: by(x => x.who || 'بی‌مسئول')
    };
    /* تأخیر اسناد دفتر فنی */
    const admLate = new Map(); let admLateN = 0;
    try{ gt.view = gt.view || 'all'; const v0 = gt.view; gt.view = 'adm'; const AR = gtSiteRows(); gt.view = v0;
      AR.forEach(a => { if(!a.late) return; admLateN++; const k = (GT_K[a.k] || {}).t || a.k; const d = Math.round((today - a.e) / GT_DAY); const o = admLate.get(k) || {k, v: 0, n: 0}; o.v += d; o.n++; admLate.set(k, o); }); }catch(e){}
    const admRows = Array.from(admLate.values()).map(o => ({k: o.k, v: Math.round(o.v / o.n), n: o.n})).sort((a, b) => b.n - a.n);
    /* هیستوگرام نیرو (برنامه) هفتگی */
    const hasMen = M.some(m => +m.res.n > 0);
    let hist = '';
    if(hasMen){
      const wk = []; for(let d = new Date(C.s0); +d <= +C.e0; d = new Date(+d + 7 * GT_DAY)) wk.push(gtD0(d));
      const vals = wk.map(d => { const e = new Date(+d + 6 * GT_DAY); return M.reduce((a, m) => a + ((+m.res.n > 0 && m.x.s <= e && m.x.e >= d) ? +m.res.n : 0), 0); });
      const mx = Math.max(...vals, 1), tw = wk.findIndex(d => +d <= +today && +today < +d + 7 * GT_DAY);
      hist = '<div class="pc-hist" role="img" aria-label="نیروی برنامه‌ریزی‌شده در هر هفته">' + vals.map((v, i) => '<span class="' + (i === tw ? 'now' : '') + '" title="هفتهٔ ' + esc(gtFa(wk[i])) + ': ' + toFa(v) + ' نفر"><i style="height:' + Math.max(2, v / mx * 100) + '%"></i></span>').join('') + '</div>'
        + '<div class="pc-hist-ax"><span>' + esc(gtFa(wk[0])) + '</span><b>بیشینه ' + toFa(mx) + ' نفر</b><span>' + esc(gtFa(wk[wk.length - 1])) + '</span></div>';
    }
    const dv = Math.round((C.acT - C.plT) * 10) / 10;
    const tr = (m, extra) => '<tr data-pcgo="' + esc(m.x.id) + '"><td><b>' + esc(m.x.t) + '</b><small>' + esc([m.x.floor, m.x.who].filter(Boolean).join(' · ')) + '</small></td>'
      + '<td>' + toFa(m.plan) + '٪</td><td>' + toFa(Math.round(m.x.p)) + '٪</td><td class="' + pcEffCls(m.eff) + '">' + pcEffTxt(m.eff) + '</td>' + extra + '</tr>';
    const grpTabs = [['floor','طبقه'],['cat','رشته'],['ctr','پیمانکار'],['who','مسئول']];
    return '<div class="pc">'
      + '<div class="pc-head"><div><b>کنترل پروژه</b><small>' + toFa(L.length) + ' فعالیت اجرایی · از ' + esc(gtFa(C.s0)) + ' تا ' + esc(gtFa(C.e0)) + '</small></div>'
      +   '<button type="button" class="mini" data-pccsv="1">' + GT_I.dn + 'خروجی اکسل</button></div>'
      + sumBar([[toFa(Math.round(C.plT)) + '٪', 'پیشرفت برنامه', 'تا امروز'], [toFa(Math.round(C.acT)) + '٪', 'پیشرفت واقعی', (dv >= 0 ? '+' : '−') + toFa(Math.abs(dv)) + ' واحد', dv < -5 ? 'bad' : dv < 0 ? 'warn' : 'ok'], [spi == null ? '—' : toFa(spi.toFixed(2)), 'شاخص زمان‌بندی SPI', C.behind ? toFa(C.behind) + ' روز عقب' : 'طبق برنامه', spi != null && spi < 0.9 ? 'bad' : spi != null && spi < 1 ? 'warn' : 'ok'], [toFa(lateL.length), 'فعالیت دیرکرد', lateL.length ? 'میانگین ' + toFa(avgLate) + ' روز' : 'بدون دیرکرد', lateL.length ? 'bad' : 'ok'], [avgEff == null ? '—' : toFa(avgEff) + '٪', 'راندمان میانگین', toFa(effs.length) + ' فعالیت در جریان', pcEffCls(avgEff)], [toFa(openBlk), 'موانع باز', openBlk ? 'میانگین ' + toFa(Math.round(blkAge / openBlk)) + ' روز باز' : '', openBlk ? 'warn' : 'ok']], {fig: 1})
      + '<section class="pc-sec"><h4>منحنی S <span class="pc-lg"><i class="pl"></i>برنامه <i class="ac"></i>واقعی <i class="td"></i>امروز</span></h4>' + pcSvg(C, today)
      +   '<small class="pc-note">وزن هر فعالیت: «وزن» تعیین‌شده در برنامهٔ اجرا، وگرنه نفر×روز، وگرنه مدت. پیشرفت واقعی گذشته از تاریخچهٔ درصدها ساخته می‌شود.</small></section>'
      + '<section class="pc-sec"><h4>تأخیرها <span class="pc-seg">' + grpTabs.map(([k, t]) => '<button type="button" data-pcgrp="' + k + '" class="' + (pcS.grp === k ? 'on' : '') + '">' + t + '</button>').join('') + '</span></h4>'
      +   grpTabs.map(([k]) => '<div class="pc-gp" data-pcg="' + k + '"' + (pcS.grp === k ? '' : ' hidden') + '>' + pcBars(G[k], 'روز میانگین') + '</div>').join('')
      +   '<small class="pc-note">طول نوار: میانگین روزهای دیرکرد · شمار: تعداد فعالیت دیرکرد</small></section>'
      + (lateL.length ? '<section class="pc-sec"><h4>فعالیت‌های دیرکرد <span class="pc-n">' + toFa(lateL.length) + '</span></h4><div class="pc-tw"><table class="pc-t"><thead><tr><th>فعالیت</th><th>برنامه</th><th>واقعی</th><th>راندمان</th><th>دیرکرد</th></tr></thead><tbody>'
          + lateL.slice(0, 40).map(m => tr(m, '<td class="bad"><b>' + toFa(m.late) + '</b> روز</td>')).join('') + '</tbody></table></div></section>' : '')
      + (behindL.length ? '<section class="pc-sec"><h4>عقب از برنامه (هنوز در موعد) <span class="pc-n">' + toFa(behindL.length) + '</span></h4><div class="pc-tw"><table class="pc-t"><thead><tr><th>فعالیت</th><th>برنامه</th><th>واقعی</th><th>راندمان</th><th>فاصله</th></tr></thead><tbody>'
          + behindL.slice(0, 30).map(m => tr(m, '<td class="warn">' + toFa(m.plan - Math.round(m.x.p)) + ' واحد</td>')).join('') + '</tbody></table></div></section>' : '')
      + '<section class="pc-sec"><h4>نیرو و راندمان</h4>'
      +   (hasMen ? hist : '<div class="pc-none">برای هیستوگرام نیرو، در «برنامهٔ اجرا» روی هر فعالیت نفرات را وارد کنید.</div>')
      +   (M.some(m => Object.keys(m.res).length) ? '<div class="pc-tw"><table class="pc-t"><thead><tr><th>فعالیت</th><th>برنامه</th><th>واقعی</th><th>راندمان</th><th>منابع</th></tr></thead><tbody>'
            + M.filter(m => Object.keys(m.res).length).map(m => tr(m, '<td><small>' + esc([m.res.n ? toFa(m.res.n) + ' نفر' : '', m.res.eq || '', m.res.q ? toFa(m.res.q) + ' ' + (m.res.u || '') : ''].filter(Boolean).join(' · ')) + '</small></td>')).join('') + '</tbody></table></div>' : '')
      + '</section>'
      + '<section class="pc-sec pc-two"><div><h4>موانع باز به تفکیک نوع</h4>' + pcBars(Array.from(blkKinds.entries()).map(([k, n]) => ({k, v: n, n: 0})).sort((a, b) => b.v - a.v), 'مورد', 'مانع بازی نیست.') + '</div>'
      +   '<div><h4>تأخیر اسناد دفتر فنی <span class="pc-n">' + toFa(admLateN) + '</span></h4>' + pcBars(admRows, 'روز میانگین') + '</div></section>'
      + '</div>';
  }
