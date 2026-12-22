  /* ====== کنترل صورت وضعیت با متره ======
     برای صورت وضعیتی که قراردادش در «متره و برآورد» صورت وضعیت متره دارد: مبلغ درخواستی با
     مبلغ متره‌شدهٔ «تا کنون» (همان شماره، وگرنه آخرین) مقایسه می‌شود؛ بیش از ۳٪ بالاتر = هشدار. */
  const STQ = {t: 0};
  function stqEnsure(){ if(STQ.t && Date.now() - STQ.t < 300000) return; STQ.t = Date.now(); try{ mqEnsure().then(() => { try{ if(typeof applyAdminFilters !== 'function' || !document.querySelector('#admList-statement .afr')) return;
      /* بازسازی کامل فهرست مدارک (روی اندروید ~۷۰۰ms) فقط وقتی برچسب «بیش از مقادیر» واقعاً روی صورت‌وضعیتی می‌نشیند */
      let need = true; try{ need = (adminAll || []).some(x => x && x.kind === 'statement' && x.row && !isPaid(x.row) && (stqOf(x.row) || {}).over); }catch(e){ need = true; }
      if(need) applyAdminFilters(); }catch(e){} }); }catch(e){} }
  function stqOf(r){
    try{
      if(!mq.ld || !mq.w.size) return null;
      const cno = toEn(String(pick(r,AD.sCno) || '')).replace(/\s+/g, ''); if(!cno) return null;
      const ct = (adminAll || []).find(x => x.kind === 'contract' && toEn(String(pick(x.row,AD.cNo) || '')).replace(/\s+/g, '') === cno); if(!ct) return null;
      const cid = String(pick(ct.row,AD.id));
      const W = Array.from(mq.w.values()).filter(w => String(w.ct || '') === cid); if(!W.length) return null;
      const no = toEn(String(pick(r,AD.sNo) || '')).replace(/\D/g, '');
      const w = W.find(x => toEn(String(x.no || '')).replace(/\D/g, '') === no) || W.slice().sort((a, b) => String(b.dt || '').localeCompare(String(a.dt || '')))[0];
      const t = mqWTot(w); const claim = moneyNum(pick(r,AD.sAmount)); if(!claim || !(t.c || t.a)) return null;
      /* مبلغ صورت وضعیت معمولاً تجمعی است؛ با «تا کنون» مقایسه می‌شود، و اگر به «این دوره» نزدیک‌تر بود با آن */
      const ref = Math.abs(claim - t.c) <= Math.abs(claim - t.a) ? t.c : t.a;
      return {claim, meas: ref, over: ref > 0 && claim > ref * 1.03, pct: ref ? Math.round((claim - ref) / ref * 100) : 0, wno: w.no || ''};
    }catch(e){ return null; }
  }
  window.stqOf = stqOf;

  const RC = {per: 'all', busy: false};
  const RC_PER = [['all', 'همه'], ['y', 'امسال'], ['q', 'سه ماه اخیر'], ['m', 'این ماه']];
  const rcIc = d => svgIc(d, '1.9');
  const RC_I = {
    debt: rcIc('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>'),
    st: rcIc('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>'),
    ct: rcIc('<path d="M6 3h9l4 4v14H6z"/><path d="M9 12l2 2 4-4M9 17h6"/>'),
    task: rcIc('<path d="M4 7l2.5 2.5L11 5M4 17l2.5 2.5L11 15M14 7h6M14 17h6"/>'),
    hse: rcIc('<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M12 9v4M12 16h.01"/>'),
    qc: rcIc('<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>'),
    prc: rcIc('<path d="M4 5h2l2 11h10l2-8H7"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="16.5" cy="19.5" r="1.3"/>'),
    wh: rcIc('<path d="M3 9l9-5 9 5v11H3z"/><path d="M8 20v-6h8v6"/>'),
    co: rcIc('<path d="M4 12a8 8 0 0114-5.3M20 12a8 8 0 01-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>'),
    mc: rcIc('<rect x="2.5" y="11" width="13" height="6" rx="1.5"/><path d="M15.5 13h3l3 3v1h-6M6 20a2 2 0 100-4 2 2 0 000 4zM17 20a2 2 0 100-4 2 2 0 000 4zM5 11V7h6l2 4"/>'),
    all: rcIc('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    pdf: rcIc('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M9.5 16.5v-4h1.2a1.2 1.2 0 010 2.4H9.5"/>'),
    xls: rcIc('<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8.5 8l7 8M15.5 8l-7 8"/>')
  };
  const rcMoney = n => toFa(Math.round((+n || 0) / 10).toLocaleString('en-US'));     // تومان، کامل با جداکننده
  const rcToman = n => Math.round((+n || 0) / 10);
  const rcDk = v => { const d = normDate(v || ''); return d ? toEn(d) : ''; };
  function rcPerOk(v){
    if(RC.per === 'all') return true;
    const d = rcDk(v); if(!d) return false;
    const t = toEn(todayShamsi());
    if(RC.per === 'y') return d.slice(0, 4) === t.slice(0, 4);
    if(RC.per === 'm') return d.slice(0, 7) === t.slice(0, 7);
    const dd = daysSince(d); return dd != null && dd <= 92;
  }
  const rcPerT = () => (RC_PER.find(x => x[0] === RC.per) || RC_PER[0])[1];
  /* داده‌ها: اگر اسناد هنوز خوانده نشده، یک بار خوانده می‌شوند */
  async function rcEnsure(need){
    const J = [];
    if(need.adm && !(adminAll || []).length && typeof loadAdmin === 'function') J.push(loadAdmin());
    if(need.hse && !hseState.t) J.push(hseLoad());
    if(need.qc && !qc.t) J.push(qcLoad());
    if(need.prc && !prcState.t) J.push(prcLoad());
    if(need.wh && !wh.t) J.push(whLoad());
    if(need.co && !co.t) J.push(coLoad());
    if(need.mc && !mc.t) J.push(mcLoad());
    if(need.mq && !mq.ld) J.push(mqEnsure());
    if(need.bud) J.push(budLoad(true));
    await Promise.all(J.map(p => Promise.resolve(p).catch(() => null)));
  }
  const rcRows = k => (adminAll || []).filter(x => x.kind === k).map(x => x.row);
  const rcOkRev = r => { const v = String(effectiveReview(r) || ''); return v === 'تایید شده' || v === 'پرداخت شده'; };
  /* ---------- مدل هر گزارش: {title, sub, kpi:[[label,value]], tables:[{t, head, rows, money:[i.], sum}]} ---------- */
  function rcDebt(){
    const st = stLive(rcRows('statement')).filter(r => rcPerOk(pick(r,AD.sDate) || pick(r,AD.date)));
    const by = new Map(); let A = 0, P = 0, R = 0, RA = 0;
    const det = [];
    st.forEach(r => {
      const a = moneyNum(pick(r,AD.sAmount)), p = paidOf(r), rest = isPaid(r) ? 0 : Math.max(a - p, 0);
      const who = String(pick(r,AD.sParty) || '').trim() || 'بدون طرف قرارداد';
      const ok = rcOkRev(r), d = rcDk(pick(r,AD.sDate) || pick(r,AD.date)), age = d ? daysSince(d) : null;
      A += a; P += p; R += rest; if(ok) RA += rest;
      const o = by.get(who) || {n: 0, a: 0, p: 0, r: 0, ra: 0, rb: 0, old: 0, un: 0}; by.set(who, o);
      o.n++; o.a += a; o.p += p; o.r += rest; if(ok) o.ra += rest; else o.rb += rest; if(rest > 0){ o.un++; if(age != null && age > o.old) o.old = age; }
      if(rest > 0) det.push([who, String(pick(r,AD.sName) || ''), toFa(String(pick(r,AD.sNo) || '')), String(pick(r,AD.sType) || ''), d ? toFa(d) : '', String(effectiveReview(r) || 'ثبت اولیه'), a, p, rest, age == null ? '' : toFa(age)]);
    });
    const sum = Array.from(by.entries()).filter(([, o]) => o.r > 0).sort((x, y) => y[1].r - x[1].r)
      .map(([w, o], i) => [toFa(i + 1), w, toFa(o.un), o.a, o.p, o.r, o.ra, o.rb, o.old ? toFa(o.old) : '']);
    det.sort((x, y) => String(x[0]).localeCompare(String(y[0]), 'fa') || y[8] - x[8]);
    return {title: 'بدهکاری‌ها — مانده مطالبات پیمانکاران', sub: 'صورت وضعیت‌های پرداخت‌نشده · مبالغ به تومان · ' + rcPerT(),
      kpi: [['جمع صورت وضعیت‌ها', rcMoney(A)], ['پرداخت‌شده', rcMoney(P)], ['مانده کل', rcMoney(R)], ['مانده تأییدشده (بدهی قطعی)', rcMoney(RA)], ['پیمانکار بستانکار', toFa(sum.length)]],
      tables: [{t: 'خلاصه به تفکیک پیمانکار', head: ['ردیف', 'پیمانکار', 'صورت وضعیت باز', 'جمع مبلغ', 'پرداخت‌شده', 'مانده', 'مانده تأییدشده', 'مانده در بررسی', 'قدیمی‌ترین (روز)'], rows: sum, money: [3, 4, 5, 6, 7], sum: true},
        {t: 'جزئیات صورت وضعیت‌های باز', head: ['پیمانکار', 'قرارداد', 'شماره', 'نوع', 'تاریخ ارسال', 'وضعیت رسیدگی', 'مبلغ', 'پرداختی', 'مانده', 'روز از ارسال'], rows: det, money: [6, 7, 8], sum: true}]};
  }
  function rcSt(){
    const L = stLive(rcRows('statement')).filter(r => rcPerOk(pick(r,AD.sDate) || pick(r,AD.date)));
    const rows = L.map(r => { const a = moneyNum(pick(r,AD.sAmount)), p = paidOf(r); return [String(pick(r,AD.sParty) || ''), String(pick(r,AD.sName) || ''), toFa(String(pick(r,AD.sNo) || '')), String(pick(r,AD.sType) || ''), toFa(rcDk(pick(r,AD.sDate) || pick(r,AD.date))), String(effectiveReview(r) || ''), isPaid(r) ? 'تسویه' : 'باز', a, p, isPaid(r) ? 0 : Math.max(a - p, 0)]; })
      .sort((x, y) => String(y[4]).localeCompare(String(x[4])));
    const S = (i) => rows.reduce((t, r) => t + (+r[i] || 0), 0);
    return {title: 'صورت وضعیت‌ها', sub: toFa(rows.length) + ' صورت وضعیت · مبالغ به تومان · ' + rcPerT(), kpi: [['تعداد', toFa(rows.length)], ['جمع مبلغ', rcMoney(S(7))], ['پرداخت‌شده', rcMoney(S(8))], ['مانده', rcMoney(S(9))]],
      tables: [{t: 'فهرست صورت وضعیت‌ها', head: ['پیمانکار', 'قرارداد', 'شماره', 'نوع', 'تاریخ ارسال', 'رسیدگی', 'پرداخت', 'مبلغ', 'پرداختی', 'مانده'], rows, money: [7, 8, 9], sum: true}]};
  }
  function rcCt(){
    const cts = rcRows('contract').filter(r => !ctIsInvoice(r) && !String(pick(r,AD.cAdd) || '').trim() && rcPerOk(pick(r,AD.cDate) || pick(r,AD.cStart) || pick(r,AD.date)));
    const st = stLive(rcRows('statement'));
    const key = v => toEn(String(v || '')).replace(/\s+/g, '');
    const byNo = new Map(); st.forEach(r => { const k = key(pick(r,AD.sCno)); if(!k) return; const o = byNo.get(k) || {a: 0, p: 0}; o.a += moneyNum(pick(r,AD.sAmount)); o.p += paidOf(r); byNo.set(k, o); });
    const rows = cts.map(r => { let c = moneyNum(pick(r,AD.cAmount)); try{ c = ctTotalAmt(r).total || c; }catch(e){} const s = byNo.get(key(pick(r,AD.cNo))) || {a: 0, p: 0}; let end = rcDk(pick(r,AD.cEnd)); try{ const E = cctEndOf(r); if(E && E.end) end = rcDk(E.end); }catch(e){}
      const left = end ? -daysSince(end) : null;
      return [String(pick(r,AD.cParty) || ''), String(pick(r,AD.cTitle) || ''), toFa(String(pick(r,AD.cNo) || '')), String(pick(r,AD.cType) || ''), toFa(rcDk(pick(r,AD.cStart))), end ? toFa(end) : '', left == null ? '' : (left < 0 ? 'منقضی ' + toFa(-left) + ' روز' : toFa(left) + ' روز مانده'), c, s.a, s.p, c ? toFa(Math.round(s.a / c * 100)) + '٪' : '']; });
    const S = i => rows.reduce((t, r) => t + (+r[i] || 0), 0);
    return {title: 'قراردادها', sub: toFa(rows.length) + ' قرارداد · مبالغ به تومان · ' + rcPerT(), kpi: [['تعداد', toFa(rows.length)], ['جمع مبلغ قراردادها', rcMoney(S(7))], ['صورت وضعیت‌شده', rcMoney(S(8))], ['پرداخت‌شده', rcMoney(S(9))]],
      tables: [{t: 'فهرست قراردادها', head: ['طرف قرارداد', 'عنوان', 'شماره', 'نوع', 'شروع', 'پایان', 'مهلت', 'مبلغ قرارداد', 'جمع صورت وضعیت', 'پرداخت‌شده', 'مصرف'], rows, money: [7, 8, 9], sum: true}]};
  }
  function rcStq(){
    const rows = [];
    stLive(rcRows('statement')).filter(r => rcPerOk(pick(r,AD.sDate) || pick(r,AD.date))).forEach(r => { const q = stqOf(r); if(!q) return;
      rows.push([String(pick(r,AD.sParty) || ''), String(pick(r,AD.sName) || ''), toFa(String(pick(r,AD.sNo) || '')), toFa(String(q.wno || '')), q.claim, q.meas, q.claim - q.meas, (q.pct > 0 ? '+' : '') + toFa(q.pct) + '٪', q.over ? 'بیش از متره' : 'همخوان']); });
    rows.sort((a, b) => b[6] - a[6]);
    return {title: 'کنترل صورت وضعیت با متره', sub: 'مبلغ درخواستی در برابر مبلغ متره‌شدهٔ همان قرارداد · مبالغ به تومان · ' + rcPerT(), kpi: [['صورت وضعیت قابل مقایسه', toFa(rows.length)], ['بیش از متره (>۳٪)', toFa(rows.filter(r => r[8] !== 'همخوان').length)]],
      tables: [{t: 'مقایسه', head: ['پیمانکار', 'قرارداد', 'شمارهٔ صورت وضعیت', 'صورت وضعیت متره', 'مبلغ درخواستی', 'مبلغ متره‌شده', 'اختلاف', 'درصد', 'نتیجه'], rows, money: [4, 5, 6], sum: true}]};
  }
  function rcCf(){
    const D = cfData(), B = (bud && bud.doc) || {lines: [], fc: {}};
    const now = toEn(todayShamsi()).slice(0, 7), restCommit = Math.max(0, D.committed - D.paid - D.unpaid);
    const claim = new Map(); stLive(rcRows('statement')).forEach(r => { const k = rcDk(pick(r,AD.sDate) || pick(r,AD.date)).slice(0, 7); if(k) claim.set(k, (claim.get(k) || 0) + moneyNum(pick(r,AD.sAmount))); });
    const rows = []; let cum = 0;
    for(let i = -11; i <= 6; i++){ const k = faMonAdd(now, i), fut = i >= 1; const auto = !fut ? 0 : (i === 1 ? D.unpaid : 0) + restCommit / 6;
      const a = fut ? 0 : (D.pays.get(k) || 0), f = fut ? (B.fc && B.fc[k] != null && B.fc[k] !== '' ? +B.fc[k] : Math.round(auto)) : 0; cum += a + f;
      rows.push([faMonName(k), i === 0 ? 'ماه جاری' : fut ? 'پیش‌بینی' : 'واقعی', claim.get(k) || 0, a, f, cum]); }
    const first = rows.findIndex(r => r[2] || r[3] || r[4]); const R2 = first > 0 ? rows.slice(Math.min(first, 6)) : rows;
    const n3 = rows.slice(12, 15).reduce((t, r) => t + r[4], 0);
    return {title: 'جریان نقدی ماهانه', sub: '۱۲ ماه گذشته و ۶ ماه آینده · مبالغ به تومان · پیش‌بینی: عدد ثبت‌شده در بودجه، وگرنه بدهی صورت وضعیت‌ها و باقی تعهد', kpi: [['تعهد (قرارداد + تغییرات)', rcMoney(D.committed)], ['پرداخت‌شده', rcMoney(D.paid)], ['بدهی صورت وضعیت‌ها', rcMoney(D.unpaid)], ['نیاز نقدی ۳ ماه آینده', rcMoney(n3)]],
      tables: [{t: 'ماه به ماه', head: ['ماه', 'نوع', 'صورت وضعیت ارسالی', 'پرداخت واقعی', 'پیش‌بینی پرداخت', 'تجمعی'], rows: R2, money: [2, 3, 4, 5], sum: true}]};
  }
  function rcTasks(){
    const now0 = new Date(); now0.setHours(0, 0, 0, 0);
    const L = (tasksAll || []).filter(r => taskStatus(r).cls !== 'done');
    const rows = L.map(r => { const d = taskDue(r), dl = d ? Math.round((d - now0) / 86400000) : null;
      return [String(pick(r,T.title) || ''), [pick(r,T.m1), pick(r,T.m2)].filter(Boolean).join('، '), String(pick(r,T.side) || ''), String(pick(r,T.pos) || ''), taskStatus(r).label || '', d ? toFa(taskDate(normDate(pick(r,['موعد اتمام','موعد'])) || '') || '') : '', dl == null ? '' : dl < 0 ? toFa(-dl) + ' روز گذشته' : toFa(dl) + ' روز مانده', dl]; })
      .sort((a, b) => (a[7] == null ? 1e9 : a[7]) - (b[7] == null ? 1e9 : b[7])).map(r => r.slice(0, 7));
    const late = L.filter(r => { const d = taskDue(r); return d && d < now0; }).length;
    return {title: 'فعالیت‌های باز', sub: toFa(rows.length) + ' فعالیت', kpi: [['فعالیت باز', toFa(rows.length)], ['عقب از موعد', toFa(late)]],
      tables: [{t: 'فهرست فعالیت‌های باز', head: ['فعالیت', 'مسئول', 'طرف', 'محل', 'وضعیت', 'موعد', 'فاصله تا موعد'], rows}]};
  }
  /* بخش‌های میز کار: ستون‌ها از خود رکوردها؛ برچسب‌های آشنا فارسی می‌شوند */
  const RC_LBL = {code: 'کد', no: 'شماره', date: 'تاریخ', by: 'ثبت‌کننده', at: 'زمان ثبت', type: 'نوع', sev: 'شدت', ctr: 'پیمانکار', contract: 'قرارداد', title: 'عنوان', t: 'عنوان', desc: 'شرح', why: 'علت', amt: 'مبلغ', days: 'روز', st: 'وضعیت', appr: 'تصمیم', zone: 'محل', fl: 'طبقه', floor: 'طبقه', note: 'توضیح', unit: 'واحد', requester: 'درخواست‌کننده', n: 'نام', name: 'نام', c: 'کد', q: 'مقدار', qty: 'مقدار', u: 'واحد', min: 'حداقل', who: 'شخص', place: 'محل', act: 'اقدام', res: 'نتیجه', insp: 'بازرس', item: 'قلم', sup: 'تأمین‌کننده', rate: 'نرخ', hrs: 'ساعت'};
  const RC_SKIP = /^(__|id$|files$|log$|sig$|fine$|items$|proj$|photos?$|img|pics?$|draft)/;
  function rcFlat(list, dateKey){
    const L = (list || []).filter(o => dateKey === false || rcPerOk(o[dateKey || 'date'] || o.at));
    const keys = []; L.slice(0, 400).forEach(o => Object.keys(o).forEach(k => { if(RC_SKIP.test(k) || keys.indexOf(k) !== -1) return; const v = o[k]; if(v == null || typeof v === 'object') return; keys.push(k); }));
    const head = keys.map(k => RC_LBL[k] || k);
    const rows = L.map(o => keys.map(k => { const v = o[k]; if(v == null) return ''; if(/date|^at$/.test(k)) return toFa(rcDk(v) || String(v)); return typeof v === 'number' ? v : String(v); }));
    return {head, rows};
  }
  function rcMod(k){
    if(k === 'hse'){ const f = rcFlat(hseState.list); const hi = hseState.list.filter(x => x.sev === 'high' && rcPerOk(x.date)).length; return {title: 'ایمنی و بهداشت (HSE)', sub: toFa(f.rows.length) + ' رخداد · ' + rcPerT(), kpi: [['رخداد', toFa(f.rows.length)], ['شدید', toFa(hi)]], tables: [Object.assign({t: 'رخدادها'}, f)]}; }
    if(k === 'qc'){ const a = rcFlat(qc.irs), b = rcFlat(qc.ncrs); return {title: 'کنترل کیفیت', sub: rcPerT(), kpi: [['درخواست بازرسی', toFa(a.rows.length)], ['عدم انطباق (NCR)', toFa(b.rows.length)], ['NCR باز', toFa(qc.ncrs.filter(n => n.st !== 'بسته').length)]], tables: [Object.assign({t: 'درخواست‌های بازرسی'}, a), Object.assign({t: 'عدم انطباق‌ها'}, b)]}; }
    if(k === 'prc'){ const rows = []; (prcState.list || []).filter(r => rcPerOk(r.date || r.at)).forEach(r => (r.items || []).forEach(it => rows.push([r.code, toFa(rcDk(r.date) || ''), r.requester || r.by || '', r.unit || '', it.n || it.name || it.t || '', it.q != null ? String(it.q) : (it.qty != null ? String(it.qty) : ''), it.u || '', it.st || '', it.sup || '', it.note || ''])));
      return {title: 'تدارکات', sub: toFa(rows.length) + ' قلم · ' + rcPerT(), kpi: [['درخواست', toFa((prcState.list || []).length)], ['قلم', toFa(rows.length)], ['قلم باز', toFa(rows.filter(r => !/تحویل|بسته|لغو/.test(r[7])).length)]],
        tables: [{t: 'اقلام درخواست خرید', head: ['کد', 'تاریخ', 'درخواست‌کننده', 'واحد', 'قلم', 'مقدار', 'واحد اندازه', 'وضعیت', 'تأمین‌کننده', 'توضیح'], rows}]}; }
    if(k === 'wh'){ const rows = (wh.items || []).filter(i => !i.off).map(i => [i.c || '', i.n || i.name || '', i.u || '', (() => { try{ return whStock(i.c); }catch(e){ return ''; } })(), i.min || '']);
      return {title: 'انبار', sub: toFa(rows.length) + ' کالا', kpi: [['کالا', toFa(rows.length)], ['زیر حد', toFa(rows.filter(r => r[4] && +r[3] <= +r[4]).length)]], tables: [{t: 'موجودی کالا', head: ['کد', 'کالا', 'واحد', 'موجودی', 'حداقل'], rows}, Object.assign({t: 'ورود و خروج'}, rcFlat(wh.moves))]}; }
    if(k === 'co'){ const f = rcFlat(co.list); return {title: 'تغییرات و ادعا', sub: toFa(f.rows.length) + ' مورد · ' + rcPerT(), kpi: [['مورد', toFa(f.rows.length)], ['منتظر تصمیم', toFa(co.list.filter(coOpen).length)]], tables: [Object.assign({t: 'تغییرات و ادعاها'}, f)]}; }
    if(k === 'mc'){ return {title: 'ماشین‌آلات', sub: rcPerT(), kpi: [['دستگاه', toFa(mc.items.filter(i => !i.off).length)], ['کارکرد ثبت‌شده', toFa(mc.logs.filter(l => rcPerOk(l.date)).length)]], tables: [Object.assign({t: 'دستگاه‌ها'}, rcFlat(mc.items, false)), Object.assign({t: 'کارکرد و خرابی'}, rcFlat(mc.logs))]}; }
    return null;
  }
  function rcAll(){
    const parts = [];
    const push = m => { if(m && m.tables.some(t => t.rows.length)) parts.push(m); };
    if(rcCan('debt')) push(rcDebt());
    if(rcCan('ct')) push(rcCt());
    if(rcCan('task')) push(rcTasks());
    ['hse', 'qc', 'prc', 'wh', 'co', 'mc'].forEach(k => { if(rcCan(k)) push(rcMod(k)); });
    const pj = (function(){ try{ return pjCur() || {}; }catch(e){ return {}; } })();
    return {title: 'گزارش جامع پروژه' + (pj.name ? ' — ' + pj.name : ''), sub: rcPerT() + ' · مبالغ به تومان', kpi: parts.flatMap(p => p.kpi.slice(0, 2).map(x => [p.title.split(' — ')[0] + ': ' + x[0], x[1]])), tables: parts.flatMap(p => p.tables.map(t => Object.assign({}, t, {t: p.title.split(' — ')[0] + ' · ' + t.t}))), parts};
  }
  /* ---------- دسترسی هر گزارش ---------- */
  function rcCan(k){
    try{
      if(isAdminUser()) return true;
      if(k === 'bud' || k === 'vnd') return can('rep.cf') || can('rep.adm');
      if(k === 'ctm') return can('tab.view') || can('tab.write') || can('rep.adm');
      if(['rsk', 'rfi', 'smt', 'itp', 'dly', 'mnt'].indexOf(k) !== -1){ const R = REGS[{rsk: 'rsk', rfi: 'rfi', smt: 'smt', itp: 'itp', dly: 'dly', mnt: 'mnt'}[k]]; try{ return !!(R && (R.canNew() || regCanQc() || can('rep.adm'))); }catch(e){ return false; } }
      if(k === 'debt' || k === 'st' || k === 'ct') return can('rep.cf') || can('rep.adm') || can('tab.admin');
      if(k === 'cf') return can('rep.cf');
      if(k === 'task' || k === 'la') return can('tab.tasks');
      if(k === 'stq') return (can('rep.cf') || can('rep.adm') || can('tab.admin')) && !!(window.qtVisible && qtVisible());
      if(k === 'hse') return can('write.hse') || can('rep.hse');
      if(k === 'qc') return !!(window.qcVisible && qcVisible());
      if(k === 'prc') return can('rep.prc') || can('write.prc');
      if(k === 'wh') return !!(window.whVisible && whVisible());
      if(k === 'co') return !!(window.coVisible && coVisible());
      if(k === 'mc') return can('rep.mc') || !!(window.mcVisible && mcVisible());
      if(k === 'all') return can('rep.cf') || can('rep.pc') || can('mgr.critical');
    }catch(e){}
    return false;
  }
