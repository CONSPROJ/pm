  /* ================= گزارش مالی و اداری v2 =================
     بالای صفحه یک داشبورد: شاخص‌های کلیدی، نمودار پرداخت، مطالبات
     هر پیمانکار، گلوگاه رسیدگی و موعدها. پایین‌تر هر نوع سند یک
     فهرست فشرده دارد که با لمس هر سطر، کارت کاملش باز می‌شود. */
  function arMoneyHtml(n){
    const t = arMoneyShort(n); const i = t.lastIndexOf(' ');
    return i > 0 ? t.slice(0, i) + '<em>' + t.slice(i + 1) + '</em>' : t;
  }
  // مبلغ ریالی، کوتاه‌شده به تومان (برای گزارش مالی)
  const arToman = n => arMoneyShort((n || 0) / 10);
  const CF_I = {
    design:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M6 20V8l6-4 6 4v12"/><path d="M10 20v-5h4v5"/><path d="M9 10h6"/></svg>',
    contract:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 16c1.2-1.6 2.2-1.6 3 0s1.8 1.6 3 0"/></svg>',
    statement:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h4"/></svg>',
    letter:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>',
    minute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8M9 2.5h6v3H9z"/><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 11l2 2 4-4M9 17h6"/></svg>'
  };
  /* روند تجمعی صورت‌وضعیت‌شده و پرداخت‌شدهٔ یک پیمانکار، زمان از چپ به راست.
     خط آبی: جمع صورت‌وضعیت‌ها؛ خط سبز: جمع پرداخت‌ها؛ نوار قرمز کم‌رنگ میان دو خط:
     مانده (پرداخت‌نشده) در هر زمان. محور عمودی مبلغ دارد و زیر هر رویداد تاریخش. */
  function cfTrendHtml(stAll){
    stAll = stLive(stAll);
    const ev = [];
    /* هر قسط پرداخت با تاریخ خودش (تاریخچهٔ پرداخت)، نه کل مبلغ روی آخرین تاریخ؛ پرداخت بی‌تاریخ جدا شمرده می‌شود (نه روی تاریخ ارسال) */
    let noDate = 0;
    stAll.forEach(r => {
      const sd = admSentDate('statement', r), d0 = faToDate(sd);
      const a = amtNum(pick(r,AD.sAmount)), p = paidOf(r), no = pick(r,AD.sNo), pty = pick(r,AD.sParty) || pick(r,AD.sName) || '';
      const lbl0 = 'ص.و ' + (no ? toFa(no) : '') + (pty ? ' — ' + pty : '');
      if(d0 && a) ev.push({t: d0.getTime(), a, p: 0, s: sd, n: lbl0});
      let L = []; try{ L = (payLogLive(r) || []).filter(e => amtNum(e.amount) > 0); }catch(e){}
      let acc = 0;
      L.forEach(e => { const dd = faToDate(normDate(e.date) || e.date); const v = amtNum(e.amount); if(dd){ ev.push({t: dd.getTime(), a: 0, p: v, s: e.date, n: lbl0}); acc += v; } });
      const rest = Math.max(0, p - acc);
      if(rest > 0){ const pdS = pick(r,AD.sPayDate); let pd = faToDate(pdS), est = false, ds = pdS;
        /* بی تاریخ پرداخت: تاریخ ورود به مرحلهٔ «پرداخت شده» در تاریخچهٔ گردش، وگرنه تاریخ ارسال (تقریبی) */
        if(!pd){ try{ const lg = stageLogOf(r) || []; for(let q = lg.length - 1; q >= 0; q--){ const x = lg[q]; if(x && x.date && /پرداخت/.test(String(x.to || x.stage || x.st || ''))){ pd = faToDate(normDate(x.date) || x.date); ds = x.date; break; } } }catch(e){} }
        if(!pd && d0){ pd = d0; ds = sd; est = true; }
        if(pd){ ev.push({t: pd.getTime(), a: 0, p: rest, s: ds, n: lbl0}); if(est) noDate += rest; } }
    });
    if(ev.length < 2) return '';
    ev.sort((x, y) => x.t - y.t);
    /* بازهٔ انتخاب‌شده (هفته، ماه، …): رویدادهای پیش از آن جمع آغازین‌اند و نمودار از آغاز بازه شروع می‌شود */
    let A0 = 0, P0 = 0, fromT = null;
    try{ if(window.__cfFrom){ const f = faToDate(window.__cfFrom); if(f){ fromT = f.getTime(); ev.filter(e => e.t < fromT).forEach(e => { A0 += e.a; P0 += e.p; }); } } }catch(e){}
    if(fromT != null){ const ev2 = ev.filter(e => e.t >= fromT); ev.length = 0; ev2.forEach(e => ev.push(e)); ev.unshift({t: fromT, a: A0, p: P0, s: window.__cfFrom}); }
    /* پایان: تاریخ گزارش (اگر انتخاب شده)، وگرنه امروز؛ آغاز: کمی پیش از نخستین رویداد */
    const DAY = 864e5;
    let tEnd = Date.now(); try{ const rd = (typeof lastDate !== 'undefined' && lastDate) ? faToDate(lastDate) : null; if(rd) tEnd = rd.getTime(); }catch(e){}
    const tFirst = ev[0].t, tLast = Math.max(tEnd, ev[ev.length - 1].t);
    const t0 = tFirst, t1 = tLast;
    let A = 0, P = 0;
    const pts = ev.map(e => { A += e.a; P += e.p; return {t: e.t, A, P, s: e.s, k: e.a ? 'a' : 'p'}; });
    const max = Math.max(1, A) * 1.08;
    const W = 1000, H = 300, PAD = 8;
    const X = t => PAD + ((t - t0) / Math.max(1, t1 - t0)) * (W - 2 * PAD);
    const Y = v => H - (v / max) * H;
    const stepPts = key => {
      const o = [[X(t0), Y(0)]]; let last = 0;
      pts.forEach(q => { o.push([X(q.t), Y(last)]); o.push([X(q.t), Y(q[key])]); last = q[key]; });
      o.push([X(t1), Y(last)]);
      return o;
    };
    const dOf = L => 'M' + L.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L');
    const pA = stepPts('A'), pP = stepPts('P');
    const gap = dOf(pA.concat(pP.slice().reverse())) + ' Z';
    const paidArea = dOf(pP) + ' L' + X(t1).toFixed(1) + ' ' + H + ' L' + X(t0).toFixed(1) + ' ' + H + ' Z';
    const pct = v => (v / W * 100).toFixed(2) + '%', pctY = v => (v / H * 100).toFixed(2) + '%';
    const MN = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
    const jOf = t => { const d = new Date(t); return g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
    const yrs = jOf(t0)[0] !== jOf(t1)[0];
    const lbl = (t, full) => { const j = jOf(t); return toFa(j[2]) + ' ' + MN[j[1] - 1] + (yrs || full ? ' ' + toFa(String(j[0]).slice(full ? 0 : 2)) : ''); };
    /* خطوط راهنمای مبلغ: صفر، نیمه و بیشینه */
    const grid = [0, A / 2, A].map(v => '<span class="cf-gy" style="top:' + pctY(Y(v)) + '"><u>' + (v ? esc(arToman(v)) : '۰') + '</u></span>').join('');
    /* نقطهٔ هر رویداد (روی خط خودش) */
    const dots = pts.map(q => '<i class="cf-dot ' + q.k + '" style="left:' + pct(X(q.t)) + ';top:' + pctY(Y(q.k === 'a' ? q.A : q.P)) + '" title="' + esc((q.k === 'a' ? 'صورت وضعیت ' : 'پرداخت ') + lbl(q.t, true) + ' — جمع ' + arToman(q.k === 'a' ? q.A : q.P) + ' تومان') + '"></i>').join('');
    /* محور تاریخ: برچسب‌های هم‌فاصله با روز و نام ماه («۸ خرداد»)، سال وقتی بازه از یک سال بگذرد؛
       آغاز و پایان بازه همیشه نوشته می‌شود. */
    /* محور زمان با آغاز ماه‌های شمسی (حداکثر ۸ برچسب، با گام ۱، ۲، ۳ یا ۶ ماه) */
    const MS = []; { const j0 = jOf(t0); let y = j0[0], m = j0[1] + 1; if(m > 12){ m = 1; y++; }
      for(let g = 0; g < 400; g++){ const gd = j2g(y, m, 1), t = new Date(gd[0], gd[1] - 1, gd[2]).getTime(); if(t >= t1) break; MS.push({t, y, m}); m++; if(m > 12){ m = 1; y++; } } }
    const stepM = MS.length <= 8 ? 1 : MS.length <= 16 ? 2 : MS.length <= 24 ? 3 : 6;
    const MSs = MS.filter((x, i) => i % stepM === 0 && X(x.t) > X(t0) + 130 && X(x.t) < X(t1) - 90);
    const ticks = ['<span class="st" style="left:' + pct(X(t0)) + '">' + lbl(t0, true) + '</span>']
      .concat(MSs.map(x => '<span style="left:' + pct(X(x.t)) + '">' + MN[x.m - 1] + (x.m === 1 || yrs ? ' ' + toFa(String(x.y).slice(2)) : '') + '</span>'))
      .concat(['<span class="now" style="left:' + pct(X(t1)) + '">' + (Math.abs(t1 - Date.now()) < DAY ? 'امروز' : lbl(t1, true)) + '</span>']);
    const gridX = MSs.map(x => '<span class="cf-gx" style="left:' + pct(X(x.t)) + '"></span>').join('');
    /* داده برای راهنمای شناور: جمع‌ها بعد از هر رویداد */
    const tipData = esc(JSON.stringify({t0, t1, P: pts.map(q => [q.t, q.A, q.P])}));
    const rangeTx = 'از ' + lbl(tFirst, true) + ' تا ' + lbl(t1, true);
    const due = A - P;
    return '<div class="cf-box"><div class="cf-bh"><b>روند صورت‌وضعیت و پرداخت</b><small class="cf-rng">' + esc(rangeTx) + '</small></div>'
      + '<div class="cf-leg2">'
      +   '<span class="b"><i></i>صورت‌وضعیت‌شده<b>' + esc(arToman(A)) + '</b></span>'
      +   '<span class="p"><i></i>پرداخت‌شده<b>' + esc(arToman(P)) + '</b></span>'
      +   (due > 0 ? '<span class="g"><i></i>مانده<b>' + esc(arToman(due)) + '</b></span>' : '')
      +   (noDate > 0 ? '<span class="nd" title="این پرداخت‌ها تاریخ پرداخت ندارند؛ روی تاریخ ارسال صورت وضعیت نشسته‌اند">تاریخ تقریبی<b>' + esc(arToman(noDate)) + '</b></span>' : '')
      + '</div>'
      + '<div class="cf-tr2"><div class="cf-plot" data-cftip="' + tipData + '"><i class="cf-xh" hidden></i><div class="cf-tip" hidden></div>' + grid + gridX
      +   '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">'
      +     '<path class="pa" d="' + paidArea + '"/>'
      +     (due > 0 ? '<path class="ga" d="' + gap + '"/>' : '')
      +     '<path class="lb" d="' + dOf(pA) + '"/><path class="lp" d="' + dOf(pP) + '"/>'
      +     '<path class="tn" d="M' + X(t1).toFixed(1) + ' 0 L' + X(t1).toFixed(1) + ' ' + H + '"/>'
      +   '</svg>' + dots + '</div>'
      +   '<div class="cf-tx2">' + ticks.join('') + '</div>'
      + '</div></div>';
  }
  /* راهنمای شناور نمودار روند: خط عمودی، تاریخ و جمع صورت‌وضعیت‌شده/پرداخت‌شده/مانده تا همان روز */
  document.addEventListener('mousemove', e => {
    const pl = e.target.closest && e.target.closest('.cf-plot[data-cftip]'); if(!pl) return;
    let D; try{ D = pl.__cf || (pl.__cf = JSON.parse(pl.dataset.cftip)); }catch(er){ return; }
    const r = pl.getBoundingClientRect(), PADp = 8 / 1000 * r.width, fx = Math.max(0, Math.min(1, (e.clientX - r.left - PADp) / (r.width - 2 * PADp)));
    const t = D.t0 + fx * (D.t1 - D.t0); let A = 0, P = 0; for(const q of D.P){ if(q[0] <= t){ A = q[1]; P = q[2]; } else break; }
    const xh = pl.querySelector('.cf-xh'), tp = pl.querySelector('.cf-tip'); xh.hidden = false; tp.hidden = false;
    const x = e.clientX - r.left; xh.style.left = x + 'px';
    const j = (function(){ const d = new Date(t); return g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()); })();
    tp.innerHTML = '<b>' + toFa(j[0] + '/' + String(j[1]).padStart(2, '0') + '/' + String(j[2]).padStart(2, '0')) + '</b><span><i class="b"></i>صورت‌وضعیت‌شده<em>' + esc(arToman(A)) + '</em></span><span><i class="p"></i>پرداخت‌شده<em>' + esc(arToman(P)) + '</em></span>' + (A - P > 0 ? '<span><i class="g"></i>مانده<em>' + esc(arToman(A - P)) + '</em></span>' : '');
    const w = tp.offsetWidth; tp.style.left = (x + 12 + w > r.width ? x - w - 12 : x + 12) + 'px'; tp.style.top = '8px';
  });
  document.addEventListener('mouseout', e => { const pl = e.target.closest && e.target.closest('.cf-plot[data-cftip]'); if(!pl || (e.relatedTarget && pl.contains(e.relatedTarget))) return;
    const xh = pl.querySelector('.cf-xh'), tp = pl.querySelector('.cf-tip'); if(xh) xh.hidden = true; if(tp) tp.hidden = true; });
  function arMoneyShort(n){
    n = Math.round(n || 0);
    const cut = (v, u) => { let t = v.toFixed(v >= 100 ? 0 : 1).replace(/\.0$/, ''); return toFa(t) + ' ' + u; };
    if(n >= 1e9) return cut(n / 1e9, 'میلیارد');
    if(n >= 1e6) return cut(n / 1e6, 'میلیون');
    return toFa(n.toLocaleString('en-US'));
  }
  const AR_I = {
    money:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/></svg>',
    paid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/></svg>',
    due:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v2M12 19v2M5 12H3M21 12h-2"/><circle cx="12" cy="12" r="6.5"/><path d="M12 9v3l2 1.5"/></svg>',
    doc:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>',
    flow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="12" r="2.5"/><circle cx="12" cy="12" r="2.5"/><path d="M7.5 12h2M14.5 12h2"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9L2.4 17.5A2 2 0 004.1 20.5h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>'
  };
  const AR_STAGES = ['در حال تنظیم','بررسی داخلی','تأیید داخلی','بررسی پیمانکار','تأیید پیمانکار','بررسی کارفرما','تایید شده','پرداخت شده'];
  const arReview = r => String((typeof effectiveReview === 'function' ? effectiveReview(r) : pick(r,AD.review)) || '');
  const arIsDone = (k, r) => (k === 'minute')
    ? (mnDone(r))
    : (admDoneState(k, r).cls === 'ok');
  const arDueOf = (k, r) => (k === 'minute') ? pick(r,AD.mDate) : (dueTracked(r) ? pick(r,AD.due) : '');
  function arTitleOf(k, r){
    /* صورتجلسه شمارهٔ جلسه ندارد؛ «ردیف بند» (همه ۱) به‌جای شماره می‌آمد */
    const no = (k === 'statement') ? pick(r,AD.sNo) : (k === 'contract') ? pick(r,AD.cNo) : (k === 'letter') ? pick(r,AD.lNo) : (k === 'design') ? pick(r,AD.dNo) : '';
    const t = (k === 'design') ? dsTitle(r)
            : (k === 'statement') ? (pick(r,AD.sName) || 'صورت وضعیت')
            : (k === 'contract') ? (pick(r,AD.cTitle) || 'قرارداد')
            : (k === 'letter') ? (pick(r,AD.lSubject) || 'نامه')
            : mnTitleOf(r);
    return (k === 'design' ? 'سند' : KIND_LABEL[k]) + (no ? ' ' + window.noFa(no) : '') + ' — ' + t;
  }

  const arCards = new Map();
  function arFill(fr){
    const body = fr && fr.nextElementSibling;
    if(!body || !body.classList.contains('afr-body') || body.firstChild) return;
    const r = arCards.get(fr.dataset.afrkind + '|' + fr.dataset.afr);
    if(r) body.innerHTML = '<div class="adm-host tk-admhost">' + admCard(fr.dataset.afrkind, r)
      + '<button type="button" class="tk-goadm" data-tkgoadm="' + esc(fr.dataset.afrkind) + '|' + esc(String(pick(r,AD.id) || '')) + '">باز کردن در دفتر فنی ‹</button></div>';
  }
  function adminSectionHtml(a, dateLabel){
    if(!a) return '';
    arCards.clear();
    /* دو گزارش جدا: «مالی» فقط پول (صورت وضعیت، قرارداد، پرداخت، مطالبات) و «DCC» کنترل مدارک
       (نامه، صورتجلسه، اسناد طراحی، تأییدها و گردش) */
    const dcc = (document.getElementById('viewKind') || {}).value === 'dcc';
    const groups = dcc
      ? [['letter', a.letters], ['minute', a.minutes], ['design', a.designs || []]]
      : [['statement', a.statements], ['contract', a.contracts]];
    
    const row = (k, r) => { arCards.set(k + '|' + String(pick(r,AD.id) || ''), r); return admFastRow(k, r); };
    const kpi = (l, v, sub, cls) => '<div class="arx-k' + (cls ? ' ' + cls : '') + '"><u>' + l + '</u><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
    const head = (ic, t, sub) => '<div class="ar-hero arx" id="secAdmSum"><div class="arh-top"><span class="arh-ic">' + ic + '</span>'
      + '<div class="arh-tx"><h2>' + t + '</h2><small>' + (dateLabel ? 'تا ' + esc(toFa(dateLabel)) + ' · ' : '') + sub + '</small></div>'
      + '<span class="exp-bar">' + exportBarHtml('pdfViewBtn','xlsViewBtn', null) + '</span></div>';
    const blk = (id, t, body, more) => body ? '<section class="arx-b" id="' + id + '"><div class="arx-bh"><b>' + t + '</b>' + (more || '') + '</div>' + body + '</section>' : '';
    let h = '';
    if(!dcc){
      /* ---- شاخص‌ها: از آخرین نسخهٔ هر صورت وضعیت (نسخه‌های اصلاحی دو بار حساب نمی‌شوند) ---- */
      const st = stLive(a.statements || []);
      let amt = 0, paid = 0, rest = 0, atCl = 0, atClN = 0, open = 0;
      st.forEach(r => { const x = moneyNum(pick(r,AD.sAmount)), p = Math.min(paidOf(r), x || paidOf(r)), done = isPaid(r), rr = done ? 0 : Math.max(x - p, 0);
        amt += x; paid += p; rest += rr; if(rr) open++;
        let cl = false; try{ cl = AT_CLIENT.indexOf(String(effectiveReview(r) || pick(r,AD.review) || '')) !== -1 || atClientNow(r); }catch(e){}
        if(rr && cl){ atCl += rr; atClN++; } });
      const pct = amt ? Math.round(paid / amt * 100) : 0;
      /* بازهٔ گزارش: مانده و طلب تجمعی‌اند؛ «در این بازه» فقط اسناد و پرداخت‌های همین بازه */
      let rFrom = '', rIn = null;
      try{ if(rangeMode && rangeMode !== 'day'){ const DS = rangeDates(dateLabel, rangeMode); if(DS && DS.length){ rFrom = DS[0]; const ks = new Set(DS.map(dayKey)); rIn = d => ks.has(dayKey(d || '')); } } }catch(e){}
      window.__cfFrom = rFrom || '';
      let rAmt = 0, rPaid = 0, rN = 0;
      if(rIn) st.forEach(r => { if(rIn(admSentDate('statement', r))){ rAmt += moneyNum(pick(r,AD.sAmount)); rN++; } const L = payLogOf(r); if(L.length) L.forEach(e2 => { if(rIn(e2.date)) rPaid += amtNum(e2.amount); }); else if(isPaid(r) && rIn(payLastDate(r))) rPaid += paidOf(r); });
      h += head(AR_I.money, 'گزارش مالی', (rFrom ? 'بازهٔ ' + rangeName() + ' از ' + esc(toFa(rFrom)) + ' · ' : '') + toFa(st.length) + ' صورت وضعیت · ' + toFa((a.contracts || []).length) + ' قرارداد')
        + '<div class="arx-ks">' + kpi('مبلغ صورت وضعیت‌ها', esc(arToman(amt)), 'تومان')
        + kpi('پرداخت‌شده', esc(arToman(paid)), toFa(pct) + '٪ از کل', 'ok')
        + kpi('مانده (طلب)', esc(arToman(rest)), toFa(open) + ' صورت وضعیت باز', rest ? 'bad' : '')
        + kpi('نزد کارفرما', esc(arToman(atCl)), toFa(atClN) + ' سند منتظر پرداخت', atCl ? 'warn' : '')
        + (rIn ? kpi('در این بازه', esc(arToman(rAmt)), toFa(rN) + ' صورت وضعیت · پرداخت ' + esc(arToman(rPaid)), 'rng') : '') + '</div>'
        + '<div class="arx-bar" title="' + toFa(pct) + '٪ پرداخت شده"><i style="width:' + pct + '%"></i></div></div>';
      /* ---- آخرین پرداخت‌ها ---- */
      const pays = [];
      st.forEach(r => { const L = payLogOf(r); if(L.length) L.forEach(e => pays.push({r, d: e.date, a: amtNum(e.amount)}));
        else if(isPaid(r)){ const d = payLastDate(r); if(d) pays.push({r, d, a: paidOf(r)}); } });
      pays.sort((x, y) => String(dayKey(y.d)).localeCompare(String(dayKey(x.d))));
      if(rIn){ const p2 = pays.filter(x => rIn(x.d)); pays.length = 0; p2.forEach(x => pays.push(x)); }
      const payH = pays.slice(0, 9).map(x => '<button type="button" class="arx-r" data-goto-kind="statement" data-goto-id="' + esc(String(pick(x.r,AD.id) || '')) + '">'
        + '<span class="arx-rt"><b>' + esc(pick(x.r,AD.sParty) || pick(x.r,AD.sName) || 'صورت وضعیت') + '</b><small>صورت وضعیت ' + esc(toFa(pick(x.r,AD.sNo) || '')) + ' · ' + esc(toFa(admDate(x.d) || x.d)) + '</small></span>'
        + '<span class="arx-rv ok">' + esc(arToman(x.a)) + ' <u>تومان</u></span></button>').join('');
      let ptd = ''; try{ const t0 = paidTodayHtml(a.statements, dateLabel); if(t0.indexOf('class="ptd"') !== -1) ptd = t0; }catch(e){}
      try{ h += adminChartsHtml(Object.assign({}, a, {statements: st}), 'fin'); }catch(e){}
      h += ptd
        + blk('secPays', 'آخرین پرداخت‌ها', payH ? '<div class="arx-rs">' + payH + '</div>' : '')
        + '<div class="ar-sec-h" id="secReceivable"><span class="ic">' + AR_I.money + '</span><h3>مطالبات هر طرف قرارداد</h3></div>'
        + receivablesHtml(a.statements, true);
    }else{
      /* ---- DCC: کنترل مدارک ---- */
      const K = [['statement', a.statements], ['contract', a.contracts], ['letter', a.letters], ['minute', a.minutes], ['design', a.designs || []]];
      let open = 0, late = 0, atEmp = 0, n = 0;
      K.forEach(([k, L]) => (L || []).forEach(r => { n++; if(arIsDone(k, r)) return; open++;
        const dd = daysSince(arDueOf(k, r)); if(dd != null && dd > 0) late++;
        if(String(pick(r,AD.review) || '') === 'بررسی کارفرما') atEmp++; }));
      /* ثبت‌کنندگان */
      const by = new Map(); K.forEach(([k, L]) => (L || []).forEach(r => { const w = pick(r,AD.eng); if(!w) return; by.set(w, (by.get(w) || 0) + 1); }));
      const who = Array.from(by).sort((x, y) => y[1] - x[1]).slice(0, 8);
      h += head(AR_I.doc, 'گزارش DCC', 'کنترل مدارک · ' + toFa(n) + ' سند')
        + '<div class="arx-ks">' + kpi('همهٔ اسناد', toFa(n)) + kpi('در گردش', toFa(open), 'هنوز بسته نشده') + kpi('نزد کارفرما', toFa(atEmp), '', atEmp ? 'warn' : '') + kpi('موعد گذشته', toFa(late), '', late ? 'bad' : 'ok') + '</div>'
        + (who.length ? '<div class="arh-who"><u>ثبت‌کنندگان</u>' + who.map(([w, c]) => '<span class="arw" title="' + esc(w) + '">' + avatarHtml(w, 'xs', true) + '<b>' + esc(String(w).replace(/^(آقای|خانم|مهندس)\s+/, '')) + '</b><i>' + toFa(c) + '</i></span>').join('') + '</div>' : '')
        + '</div>';
      /* آخرین تأییدها: تأیید کارفرما، پیمانکار یا داخلی، تازه‌ترین بالا */
      const ap = [];
      [['statement', a.statements], ['contract', a.contracts], ['design', a.designs || []]].forEach(([k, L]) => (L || []).forEach(r => {
        const c = pick(r,AD.rvCO), q = pick(r,AD.rvPO), i = pick(r,AD.rvIO);
        const d = c || q || i; if(!d) return; ap.push({k, r, d, t: c ? 'تأیید کارفرما' : q ? 'تأیید پیمانکار' : 'تأیید داخلی'}); }));
      ap.sort((x, y) => String(dayKey(y.d)).localeCompare(String(dayKey(x.d))));
      const apH = ap.slice(0, 8).map(x => '<button type="button" class="arx-r" data-goto-kind="' + x.k + '" data-goto-id="' + esc(String(pick(x.r,AD.id) || '')) + '">'
        + '<span class="arx-rt"><b>' + esc(arTitleOf(x.k, x.r)) + '</b><small>' + esc(KIND_LABEL[x.k] || '') + ' · ' + esc(toFa(admDate(x.d) || x.d)) + '</small></span>'
        + '<span class="arx-rv ok">' + x.t + '</span></button>').join('');
      const lastOf = (k, L) => sortAdmin(k, L || []).slice().sort((x, y) => String(dayKey(admSentDate(k, y) || pick(y,AD.date) || '')).localeCompare(String(dayKey(admSentDate(k, x) || pick(x,AD.date) || '')))).slice(0, 6).map(r => row(k, r)).join('');
      try{ h += adminChartsHtml(a, 'dcc'); }catch(e){}
      h += blk('secAppr', 'آخرین تأییدها', apH ? '<div class="arx-rs">' + apH + '</div>' : '')
        + blk('secLastL', 'آخرین نامه‌ها', (a.letters || []).length ? '<div class="adm-fast ar-fast">' + lastOf('letter', a.letters) + '</div>' : '')
        + blk('secLastD', 'آخرین اسناد طراحی', (a.designs || []).length ? '<div class="adm-fast ar-fast">' + lastOf('design', a.designs) + '</div>' : '');
      /* مقایسهٔ مدت گردش صورت وضعیت و قرارداد (بی‌مبلغ) */
      [['statement', a.statements], ['contract', a.contracts]].forEach(([k, L]) => { const c = (L || []).length ? admCompareHtml(k, L) : '';
        if(c) h += '<details class="ar-cmp" open><summary>' + AR_I.flow + '<b>مدت گردش ' + KIND_LABEL[k] + '</b><span>' + AR_I.chev + '</span></summary>' + c + '</details>'; });
    }

    groups.forEach(([k, listRaw]) => {
      const list = sortAdmin(k, listRaw || []);
      if(!list.length) return;
      const byStatus = new Map();
      list.forEach(r => {
        const st = admNotify(k, r) || 'بدون وضعیت';
        if(!byStatus.has(st)) byStatus.set(st, []);
        byStatus.get(st).push(r);
      });
      let openN = 0, lateN = 0;
      list.forEach(r => {
        if(arIsDone(k, r)) return;
        openN++;
        const dd = daysSince(arDueOf(k, r));
        if(dd != null && dd > 0) lateN++;
      });
      rvAvg = computeRvAvg(k, list);
      h += '<section class="ar-kind k-' + k + '" id="sec' + k.charAt(0).toUpperCase() + k.slice(1) + '">'
        + '<div class="ar-kh"><span class="ic">' + (KIND_ICON[k] || AR_I.doc) + '</span>'
        +   '<h3>' + KIND_LABEL[k] + '</h3><span class="n">' + toFa(list.length) + '</span>'
        +   '<span class="ar-kstat">'
        +     (openN ? '<i class="op">' + toFa(openN) + ' باز</i>' : '<i class="ok">همه بسته</i>')
        +     (lateN ? '<i class="late">' + toFa(lateN) + ' موعد گذشته</i>' : '')
        +   '</span></div>';
      const cmp = admCompareHtml(k, list);
      // مقایسهٔ گردش از اول باز است
      if(cmp) h += '<details class="ar-cmp" open><summary>' + AR_I.flow + '<b>مقایسهٔ مدت گردش اسناد</b><span>' + AR_I.chev + '</span></summary>' + cmp + '</details>';
      /* فقط آخرین‌ها: هشت سند تازه‌تر (فهرست کامل در خود دفتر فنی است) */
      const last = list.slice().sort((x, y) => String(dayKey(admSentDate(k, y) || pick(y,AD.date) || '')).localeCompare(String(dayKey(admSentDate(k, x) || pick(x,AD.date) || '')))).slice(0, 8);
      h += '<div class="ar-sg"><div class="ar-sgh"><b>آخرین ' + esc(KIND_LABEL[k] || '') + '‌ها</b><span>' + toFa(last.length) + ' از ' + toFa(list.length) + '</span>'
        + '<button type="button" class="ar-allk" data-hzgo="adm:' + k + '">همه در دفتر فنی ‹</button></div>'
        + '<div class="adm-fast ar-fast">' + last.map(r => { arCards.set(k + '|' + String(pick(r,AD.id) || ''), r); return admFastRow(k, r); }).join('') + '</div></div>';
      void byStatus;
      h += '</section>';
    });
    return h;
  }

  /* پایانِ بازه: هفتگی و ماهانه به تاریخ گزارش روزانه کاری ندارند.
     اگر ماهی انتخاب شده باشد، آخرین روز همان ماه؛ وگرنه امروز. */
  let rangeMonth = '';          // مثل «۱۴۰۵/۰۶»
  let rangeWeek = '';           // پایان (جمعهٔ) هفتهٔ انتخابی، مثل «۱۴۰۵/۰۹/۱۴»؛ خالی = هفت روز اخیر
  /* بازه‌های بلند و بازهٔ دلخواه */
  const RANGE_N = {week:7, month:30, quarter:90, year:365};
  const rangeCustom = {from:'', to:''};
  function rangeName(m){ m = m || rangeMode; return ({week:'هفتگی', month:'ماهانه', quarter:'سه‌ماهه', year:'سالانه', custom:'بازهٔ دلخواه'})[m] || 'روزانه'; }
  function rangeScope(d){
    if(rangeMode === 'custom') return 'از ' + esc(toFa(rangeCustom.from || '')) + ' تا ' + esc(toFa(d));
    if(rangeMode === 'week' && rangeWeek) return 'هفتهٔ ' + esc(weekLabel(rangeWeek));
    if(rangeMode === 'month' && rangeMonth){ const p = String(rangeMonth).split('/'); return 'ماه ' + (RP_MN[(+toEn(p[1]) || 1) - 1] || '') + ' ' + esc(toFa(p[0])); }
    return ({week:'هفتهٔ منتهی به ', month:'سی روز منتهی به ', quarter:'سه ماه منتهی به ', year:'یک سال منتهی به '})[rangeMode] + esc(d);
  }
  function rangeEndDate(){
    if(rangeMode === 'day') return normDate(viewDate.value);
    if(rangeMode === 'custom') return normDate(rangeCustom.to) || todayShamsi();
    if(rangeMode === 'quarter' || rangeMode === 'year') return todayShamsi();
    if(rangeMode === 'week') return rangeWeek ? toFa(rangeWeek) : todayShamsi();
    if(rangeMonth){
      const p = String(rangeMonth).split('/');
      const y = +toEn(p[0]), m = +toEn(p[1]);
      const last = (m <= 6) ? 31 : (m <= 11 ? 30 : (((y + 1) % 4 === 0) ? 30 : 29));
      const tp = faParts(todayShamsi());      // [سال، ماه، روز]
      const inNow = tp && tp[0] === y && tp[1] === m;
      const dd = inNow ? tp[2] : last;
      return toFa(y + '/' + String(m).padStart(2,'0') + '/' + String(dd).padStart(2,'0'));
    }
    return todayShamsi();
  }
  function rangeLen(){
    if(rangeMode === 'week') return 7;
    if(rangeMode === 'quarter' || rangeMode === 'year') return RANGE_N[rangeMode];
    if(rangeMode === 'custom') return rangeDates(rangeEndDate(), 'custom').length;
    if(rangeMode === 'month'){
      if(!rangeMonth) return 30;
      const p = String(rangeEndDate()).split('/');
      return +toEn(p[2]) || 30;      // از اول همان ماه تا امروز/پایان ماه
    }
    return 1;
  }
