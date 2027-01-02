  /* ====== کارت سند: داده ======
     صورت وضعیت، قرارداد، نامه، نقشه و بند صورتجلسه. مسیر سند (نزد چه کسی، چند روز، از چند روز) از تاریخچهٔ واقعی همان سند ساخته می‌شود:
     lib/doc-route.mjs؛ نقطه‌های گردش از msPtsOf (flow-timeline.js) و بازنگری‌های نقشه از lib/design.mjs. نما: js/docs/doc-card.js */
  const CKD_IC = {statement: 'money', contract: 'file-contract', letter: 'envelope-simple', design: 'compass', minute: 'meeting'}, CKD_TY = {statement: 'dst', contract: 'dst', letter: 'dlt', design: 'ddr', minute: 'dlt'};
  const CKD_TABS = {statement: ['all', 'files', 'pay', 'cm', 'log'], contract: ['all', 'files', 'pay', 'cm', 'log'], letter: ['all', 'files', 'rel', 'cm', 'log'], design: ['all', 'rev', 'rel', 'cm', 'log'], minute: ['all', 'rel', 'cm', 'log']};
  const CKD_IDEA = {statement: 'صورت وضعیت', contract: 'قرارداد', letter: 'نامه', design: 'نقشه', minute: 'بند صورتجلسه'};
  const ckdTm = v => (dqlMoney(v) || '۰') + ' تومان', ckdOwn = (k, r) => String(pick(r, AD_OWNER[k] || AD_OWNER.statement) || '').trim(), ckdNo = (k, r) => String(pick(r, {statement: AD.sNo, contract: AD.cNo, letter: AD.lNo, design: AD.dNo, minute: AD.mIdx}[k]) || '').trim();
  const ckdRow = (k, id) => { const h = (adminAll || []).find(x => x.kind === k && String(pick(x.row, AD.id)) === String(id)); return (h && h.row) || rowMap.get(String(id), k) || null; };
  const ckdEmp = () => ckT(() => String((pjCur() || {}).employer || '').split(/[،,|]/)[0].trim(), '') || 'کارفرما';
  /* نام کارت: «صورت وضعیت ۷، قرارداد نماکاری» */
  function ckdTitle(k, r){ const no = ckdNo(k, r), t = String(k === 'design' ? dsTitle(r) : k === 'minute' ? mnTitleOf(r, 140) : pick(r, {statement: AD.sName, contract: AD.cTitle, letter: AD.lSubject}[k]) || '').trim();
    return k === 'statement' ? 'صورت وضعیت' + (no ? ' ' + noFa(no) : '') + (t && t !== 'صورت وضعیت' ? '، ' + noFa(t) : '') : k === 'design' || k === 'minute' ? noFa(t) || CKD_IDEA[k] : t ? (t.indexOf(CKD_IDEA[k]) === 0 ? '' : CKD_IDEA[k] + ' ') + noFa(t) : CKD_IDEA[k] + (no ? ' ' + noFa(no) : ''); }

  /* ---- مسیر ---- */
  function ckdDue(k, r){ const S = ckT(() => stageDueOf(k, r)); return S && S.left != null ? S : null; }
  function ckdRtDoc(k, r){
    const M = msPtsOf(k, r), own = ckdOwn(k, r), party = String(admParty(k, r) || ''), A = DUE_LIM.a, ro = /^رد/.test(M.rv) ? ckT(() => rjOpenOf(r)) : null, rj = ckT(() => rjListOf(r), []);
    /* تاریخ ارسال گاهی دیرتر از شروع بررسی نوشته شده؛ آغاز مسیر هیچ‌وقت بعد از مرحلهٔ بعدش نیست */
    const n0 = M.pts[0], e0 = [M.pts[1] && normDate(M.pts[1].d)].concat(stageLogOf(r).filter(e => e && !e.type).map(e => normDate(e.date))).filter(Boolean).sort()[0]; if(n0 && n0.k === 'n' && e0 && faDiff(e0, normDate(n0.d)) > 0) n0.d = e0;
    ckdRjIn(r, M.pts); { const U = new Set(stageLogOf(r).filter(e => e && !e.type && e.up === 'p').map(e => normDate(e.date))); if(U.size) M.pts.forEach(x => { if(x.k === 'i' && U.has(normDate(x.d))) x.up = true; }); }
    M.pts.forEach(x => { if(x.rej){ const j = rj.find(y => y.d && normDate(y.d) === normDate(x.d)); if(j && j.fix) x.fix = j.fix; if(j && j.why && !x.why) x.why = j.why; } });
    const OK = {'تأیید داخلی': 'i', 'تأیید پیمانکار': 'p'}, okAt = stageLogOf(r).filter(e => e && !e.type && OK[e.to] && normDate(e.date)).map(e => ({k: OK[e.to], d: normDate(e.date)}));
    [['i', 'rvIOk'], ['p', 'rvPOk']].forEach(([q, c]) => { const d = normDate(pick(r, [c]) || ''); if(d && !okAt.some(x => x.k === q)) okAt.push({k: q, d}); });
    const R = docRoute({kind: k, okAt, okNow: !!OK[M.rv], pts: M.pts, rounds: ckT(() => reviewRoundsOf(r), []), finished: M.finished, queue: rvQueueOf(r), today: todayShamsi(), withP: ckT(() => rvCtrOn(k, r), true), due: ckdDue(k, r), rejNow: M.rv === 'رد داخلی' && !(ro && ro.d) ? {d: '', why: '', fix: ''} : null,
      lim: {i: DUE_LIM.rv, p: (A['بررسی پیمانکار'] || [])[1], c: DUE_LIM.emp, pay: (A['تایید شده'] || [])[1], td: (A['رد کارفرما'] || [])[1]},
      who: {n: own || String(pick(r, AD.eng) || ''), i: ckT(() => reviewersOf(r).join('، '), ''), p: party, c: ckdEmp(), td: own, pay: ''}});
    /* مرحلهٔ جاری و بعدی به نام تأییدکنندهٔ همان طرف؛ دورهای گذشته دست نمی‌خورد */
    R.forEach(x => { if((x.k === 'c' || x.k === 'p') && (x.st === 'now' || x.st === 'next')) ckdApr(x, aprOf(k, r, x.k)); });
    /* پایان پرداخت روز آخرین واریز است، نه روز عوض شدن وضعیت */
    const pd = k === 'statement' && M.finished ? normDate(payLastDate(r)) : '', y = pd && R.find(x => x.k === 'pay'); if(y && y.from && faDiff(y.from, pd) >= 0){ y.to = pd; y.days = faDiff(y.from, pd); }
    return R;
  }
  /* «رد داخلی» در نقطه‌های گردش (msPtsOf) نیست، چون دو بررسی داخلی پشت هم یکی می‌شوند؛ این‌جا جای خودش می‌نشیند */
  function ckdRjIn(r, P){
    const L = stageLogOf(r).filter(e => e && normDate(e.date));
    L.forEach((e, i) => { if(e.type || e.to !== 'رد داخلی') return; const d = normDate(e.date), a = L.slice(i + 1).find(y => y.type === 'rv-start' || (!y.type && y.to)), n = P.findIndex(x => x.d && faDiff(d, normDate(x.d)) > 0), at = n < 0 ? P.length : n;
      if(P[at - 1] && P[at - 1].k === 'c' && String(effectiveReview(r)) !== 'رد داخلی') return;
      const add = [{k: 'i', rej: true, d, by: e.by || '', why: (e.rj && e.rj.why) || ''}], d2 = a ? normDate(a.date) : ''; if(d2 && (a.type === 'rv-start' || a.to === 'بررسی داخلی') && !(P[at] && P[at].k === 'i')) add.push({k: 'i', d: d2}); P.splice(at, 0, ...add); });
  }
  const ckdApr = (x, L) => { if(x && L.length){ x.who = L.join('، '); x.names = L; } return x; };
  function ckdRtDrawing(r, revs){
    const i = revs.length - 1, cur = revs[i], segs = dsSegs(cur, true), L = (cur.log || []).filter(x => x && x.st), des = String(pick(r, AD.dParty) || pick(r, AD.eng) || ''), st = L.length ? L[L.length - 1].st : dsStOf(r), H = dsHolderNow(r);
    segs.forEach((s, j) => { const x = L[j] || {}; s.at = x.at || ''; s.side = dsSideAt(x, r); });
    const who = s => s.at || (s.side === 'emp' ? ckdEmp() : s.side === 'in' ? ckdOwn('design', r) || s.by || 'داخل پروژه' : s.side === 'cons' ? 'مشاور' : 'پیمانکار'), nx = st === 'کنسل شده' || st === 'برای اجرا' ? [] : [].concat(/^(دریافت|در حال بررسی|)$/.test(st) ? [{work: 'بررسی مشاور یا کارفرما'}] : [], [{work: 'ابلاغ برای اجرا'}]);
    const R = drawingRoute({segs, gap: dsGapDays(revs, i), designer: des, today: todayShamsi(), who, final: dsIsFinal, bad: s => s === 'نیاز به اصلاح' || s === 'رد شده', closed: st === 'کنسل شده', lim: s => (DUE_LIM.d[s] || [])[1] || null, due: H ? ckdDue('design', r) : null, next: nx}); if(H && !H.at) ckdApr(R.find(x => x.st === 'now' && (x.side === 'emp' || x.side === 'cons')), aprOf('design', r, H.side)); return R;
  }
  /* نامه و بند صورتجلسه گردش مرحله‌ای ندارند: ثبت، کار، پایان */
  function ckdRtLetter(r){
    const inn = ltrDirOf(r) === 'دریافتی', p = String(admParty('letter', r) || '') || 'طرف نامه', own = ckdOwn('letter', r), by = String(pick(r, AD.eng) || ''), nt = String(pick(r, AD.lNotify) || ''), end = nt === 'برون‌سازمانی', from = normDate(admSentDate('letter', r) || pick(r, AD.date) || '') || '', S = ckdDue('letter', r), n = from ? daysSince(from) : null, days = n != null && n >= 0 ? n : null, x = {who: '', work: '', from: '', to: '', days: null, lim: null, note: ''};
    const R = [Object.assign({}, x, {k: 'n', who: inn ? p : by || own, work: inn ? 'نامه رسید' : 'نامه نوشته شد', from, st: 'start'})];
    if(end) R.push(Object.assign({}, x, inn ? {k: 'ok', who: own, work: 'رسیدگی', st: 'ok', ok: 'بسته شد'} : {k: 'ok', who: p, work: 'ارسال برای گیرنده', st: 'ok', ok: 'ارسال شد'}));
    else { R.push(Object.assign({}, x, {k: 'r', who: own || by, work: inn ? 'رسیدگی و پاسخ' : 'آماده‌سازی و تأیید', from, to: todayShamsi(), days, lim: S && days != null ? Math.max(0, days + S.left) : null, st: 'now'})); R.push(Object.assign({}, x, {k: 'next', work: inn ? 'پاسخ به ' + p : 'ارسال برای ' + p, st: 'next'})); }
    return R;
  }
  function ckdRtMinute(r){
    const from = normDate(pick(r, AD.mMeet) || pick(r, AD.date) || '') || '', due = normDate(pick(r, AD.mDate) || '') || '', dn = mnDone(r), at = normDate(pick(r, AD.mDoneDate) || '') || '', to = dn ? at : todayShamsi(), n = from && to ? faDiff(from, to) : null, fl = String(pick(r, AD.mFollow) || ''), x = {who: '', work: '', from: '', to: '', days: null, lim: null, note: ''};
    return [Object.assign({}, x, {k: 'n', who: String(pick(r, AD.eng) || ''), work: 'در جلسه تصویب شد', from, st: 'start'}), Object.assign({}, x, {k: 'r', who: String(pick(r, AD.mOwner) || ''), work: 'انجام', from, to, days: n != null && n >= 0 ? n : null, lim: from && due ? Math.max(0, faDiff(from, due)) : null, st: dn ? 'ok' : 'now', ok: 'انجام شد'})]
      .concat(fl ? [Object.assign({}, x, {k: dn ? 'ok' : 'next', who: fl, work: 'پیگیری', st: dn ? 'ok' : 'next', ok: 'بسته شد'})] : []);
  }

  /* ---- وابسته‌ها: قرارداد و صورت وضعیت‌های هم‌شماره، ارجاع‌هایی که در فرم سند انتخاب شده و سندهایی که به این یکی ارجاع داده‌اند ---- */
  function ckdRel(k, r, id){
    const sq = v => toEn(String(v || '')).replace(/\s+/g, ''), out = [], seen = new Set([k + ':' + id]), put = (kd, row, g) => { const key = kd + ':' + ckId(row); if(!row || seen.has(key) || !docKindOk(kd)) return; seen.add(key); out.push({k: kd, id: ckId(row), r: row, g}); }, o = DT.get(dtKey(k, id)) || {};
    (o.r || []).map(dtRow).filter(Boolean).forEach(x => put(x.k, x.r, 'ref')); dtBack(dtKey(k, id)).map(dtRow).filter(Boolean).forEach(x => put(x.k, x.r, 'back'));
    const cno = sq(pick(r, k === 'statement' ? AD.sCno : AD.cNo));
    if(cno && (k === 'statement' || k === 'contract')) (adminAll || []).forEach(x => { if(x.kind === 'contract' && sq(pick(x.row, AD.cNo)) === cno) put('contract', x.row, 'ct'); else if(x.kind === 'statement' && sq(pick(x.row, AD.sCno)) === cno) put('statement', x.row, 'st'); });
    const G = {ref: 0, back: 1, ct: 2, st: 3}, num = x => +toEn(ckdNo(x.k, x.r)) || 0; out.sort((a, b) => G[a.g] - G[b.g] || num(b) - num(a));
    return {L: out, tags: (o.t || []).map(t => KIND_ONE(t))};
  }
  const ckdState = (k, r) => ckT(() => { const S = admDoneState(k, r); return S.cls === 'ok' ? 'g' : ''; }, ''), ckdStT = (k, r) => k === 'design' ? dsStOf(r) : k === 'minute' ? (mnDone(r) ? 'انجام شد' : 'باز') : k === 'letter' ? notifyLabel(String(pick(r, AD.lNotify) || '')) : k === 'statement' && isPaid(r) ? 'پرداخت شد' : (String(effectiveReview(r) || '') || RV_DRAFT).replace(/^تایید/, 'تأیید');

  /* ---- پیش از ارسال: چیزهایی که خود سند باید داشته باشد ---- */
  function ckdNeed(k, r, F){
    const v = x => String(pick(r, x) || '').trim(), m = x => moneyNum(pick(r, x)), f = [F.length > 0, 'فایل', F.length ? toFa(F.length) + ' فایل' : 'پیوست نشده', 'file'], own = ckdOwn(k, r);
    return k === 'statement' ? [[v(AD.sParty), 'پیمانکار', v(AD.sParty)], [v(AD.sCno) || v(AD.sName), 'قرارداد', v(AD.sName) || v(AD.sCno)], [v(AD.sNo), 'شماره', v(AD.sNo)], [m(AD.sAmount) > 0, 'مبلغ', m(AD.sAmount) > 0 ? ckdTm(m(AD.sAmount)) : ''], f, [own, 'مسئول پیگیری', own]]
      : [[v(AD.cParty), 'طرف قرارداد', v(AD.cParty)], [v(AD.cNo), 'شماره', v(AD.cNo)], [m(AD.cAmount) > 0, 'مبلغ', m(AD.cAmount) > 0 ? ckdTm(m(AD.cAmount)) : ''], [v(AD.cStart), 'تاریخ شروع', v(AD.cStart) && ckDay(v(AD.cStart))], [v(AD.cEnd), 'تاریخ پایان', v(AD.cEnd) && ckDay(v(AD.cEnd))], f, [own, 'مسئول پیگیری', own]];
  }

  function ckdData(key){
    const i = key.indexOf('¦'), k = key.slice(0, i), id = key.slice(i + 1), r = ckdRow(k, id) || {}, revs = k === 'design' ? dsRevsOf(r) : null, F = attachList(admFilesTxt(k, r)), cx = ckT(() => admCancelled(r), false), rv = k === 'statement' || k === 'contract' ? String(effectiveReview(r) || '') || RV_DRAFT : '';
    const D = {key, k, id, r, revs, F, cx, rv, name: ckdTitle(k, r), av: icon(CKD_IC[k]), ty: 'doc', tint: CKD_TY[k], tabs: CKD_TABS[k], party: String(admParty(k, r) || ''), own: ckdOwn(k, r), by: String(pick(r, AD.eng) || ''), no: ckdNo(k, r), ed: !!id && ckT(() => canEditAdm(k, r), false), up: !!id && ckT(() => canUploadAdm(k, r), false), me: activeUserName()};
    D.R = ckT(() => k === 'design' ? ckdRtDrawing(r, revs) : k === 'letter' ? ckdRtLetter(r) : k === 'minute' ? ckdRtMinute(r) : ckdRtDoc(k, r), []);
    D.now = D.R.find(x => x.st === 'now') || null; D.draft = rv === RV_DRAFT; D.done = !D.now && !D.draft; D.due = ckdDue(k, r);
    D.amt = k === 'statement' ? moneyNum(pick(r, AD.sAmount)) : k === 'contract' ? ckT(() => ctTotalAmt(r).total, 0) || moneyNum(pick(r, AD.cAmount)) : 0; D.paid = k === 'statement' ? paidOf(r) : k === 'contract' ? moneyNum(pick(r, AD.cPaid)) : 0; D.full = k === 'statement' && isPaid(r);
    D.E = k === 'contract' ? ckT(() => ctrEndState(r)) : null; D.rel = ckdRel(k, r, id);
    /* رویژن‌ها و الحاقیه‌های خود سند جدول خودشان را دارند */
    if(k === 'contract' || k === 'statement') ckT(() => { const own = new Set(dhGroup(k, r).map(x => k + '¦' + pick(x, AD.id))); D.rel.L = D.rel.L.filter(x => !own.has(x.k + '¦' + x.id)); }); D.need = D.draft ? ckdNeed(k, r, F) : [];
    D.cm = ckT(() => commentsOf(k, id).filter(c => !cmIsSys(c)), []);
    return D;
  }
