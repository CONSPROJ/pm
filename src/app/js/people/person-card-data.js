  /* ====== کارت شخص: داده ======
     اصل کارت «کارهای باز»ست: هر چه الان نزد این شخص مانده، از چه روزی و تا چه روزی.
     سه مرحله دارد: عضو تازه (start)، در حال کار (run)، در حال رفتن یا رفته (end).
     نما: js/people/person-card.js · کمک‌تابع‌ها: js/contractors/ctr-card-data.js و emp-card-data.js · تحویل کار و دورهٔ همکاری: employment-periods.js */
  const CKP_WK = 12, CKP_REP = 30, ckpSame = (a, b) => nameKey(a || '') === nameKey(b || '');
  /* یک کار باز؛ lim مهلت از روز شروع، note وقتی شروع یا موعد ثبت نشده و نوار معنی ندارد */
  function ckpItem(name, r){
    const k = r.__admKind || 'task', id = String(pick(r, T.id) || r.__admId || ''), t = String(pick(r, T.title) || 'کار بی‌عنوان').trim(), due = normDate(pick(r, T.due) || '') || '', d0 = normDate(pick(r, T.start) || '') || '', s0 = d0 && !(due && dayKey(d0) > dayKey(due)) ? d0 : '';
    const left = due ? -daysSince(due) : null, days = s0 ? daysSince(s0) : null, late = left != null && left < 0 ? -left : 0, on = days != null && days >= 0 && left != null, D1 = ckDay(due);
    return {k, r, id, t, due, left, late, sent: s0, days: on ? days : null, lim: on ? Math.max(0, days + left) : null, to: [name], ask: 'انجام', rv: !!r.__rv,
      s: [r.__admKind ? KIND_LABEL[k] : ckT(() => taskGroupOf(r), ''), ckT(() => taskPlaceText(r), '')].filter(Boolean).join('، '),
      note: on ? '' : due ? (days < 0 ? 'از ' + ckDay(s0) + ' تا ' + D1 : late ? 'موعد ' + D1 : 'تا ' + D1) : s0 ? 'از ' + ckDay(s0) + '، موعد ندارد' : 'موعد ندارد'};
  }
  const ckpOpenOf = (name, B, A) => ckT(() => kartWorkOf(name, B.tasks || [], B.admin, A), []).filter(r => !r.__admKind || docKindOk(r.__admKind));
  /* اسنادی که ثبت‌کننده، بررسی‌کننده، عضو تیم انجام یا مسئول بندشان است */
  function ckpDocs(name){
    const by = {}, k0 = nameKey(name), has = v => String(v || '').split(/[|،,]/).some(x => nameKey(x.trim()) === k0);
    ckT(() => (adminAll || []).forEach(a => { const r = a.row; if(!r || !docKindOk(a.kind)) return;
      if(has(pick(r, AD.eng)) || has(pick(r, AD.rvWho)) || has(pick(r, AD.mTeam)) || (a.kind === 'minute' && (has(pick(r, AD.mOwner)) || has(pick(r, AD.mFollow)) || ckT(() => window.mnAttOf(r).some(x => nameKey(x) === k0), false)))) (by[a.kind] = by[a.kind] || []).push(r); }));
    return ckT(() => ctDocsParts(name, () => [], kd => by[kd] || []).docs, []);
  }
  /* سمت شخص در تیم هر بخش، از بالاترین اختیار */
  function ckpDuty(name){
    const L = [], ord = {mgr: 0, lead: 1, exp: 2, view: 3};
    ckT(() => ACC_M.forEach(m => accSkAll(m).forEach(sk => { const o = accPosIn(name, sk); if(o) L.push({t: axModT(sk), k: o.k, p: o.t || accTierT(o.k)}); })));
    return L.sort((a, b) => ord[a.k] - ord[b.k]);
  }
  function ckpData(name){
    const B = ckc.B = ckc.B || bundleCache.data || null, row = ckT(() => personRow(name), {}) || {}, sp = ckT(() => staffOf(name)) || {}, side = ckT(() => ogPersonInfo(name).side, 'pm'), me = activeUserName();
    const all = B ? ckpOpenOf(name, B) : [], open = all.filter(r => taskStatus(r).cls !== 'done'), fin = all.filter(r => taskStatus(r).cls === 'done');
    const D = {name, ty: 'pm', tint: OG_SC[side] ? side : 'pm', c: {}, spec: {}, docs: ckpDocs(name), gen: [], V: Object.assign([], {miss: []}), W: [], S: [], K: [], R: [], pj: [], ev: [], row, sp, wait: !B, mine: false};
    D.nud = !ckT(() => window.extPartyOf(me), '') && !ckpSame(name, me); D.adm = can('users.manage'); D.give = D.adm && !!B;
    D.role = ckT(() => roleOf(name), '') || ''; D.boss = ckT(() => ogBoss(name)); D.team = ckT(() => ogTeam(name), []) || []; D.duty = ckpDuty(name); D.tel = ckT(() => sphShown(name), ''); D.dep = sp.dp && !ckpSame(sp.dp, name) ? sp.dp : '';
    D.Q = open.map(r => ckpItem(name, r)).sort((a, b) => b.late - a.late || (a.left == null ? 1e6 : a.left) - (b.left == null ? 1e6 : b.left) || (b.days || 0) - (a.days || 0)); D.late = D.Q.filter(x => x.late);
    /* تمام‌شده‌ها: روز پایان، و این که به موعد رسید یا نه */
    D.done = fin.map(r => { const x = ckpItem(name, r), d = r.__admKind ? '' : normDate(ckT(() => taskDoneDate(r), '') || '') || ''; return Object.assign(x, {d, over: d && x.due ? Math.max(0, faDiff(x.due, d)) : null}); }).sort((a, b) => dayKey(b.d || '0/0/0').localeCompare(dayKey(a.d || '0/0/0')));
    D.done.filter(x => x.d).forEach(x => D.ev.push({d: x.d, k: 'ok', ic: 'check', t: esc(toFa(x.t)) + ' تمام شد', s: x.over ? toFa(x.over) + ' روز پس از موعد' : x.s, at: ckeGo(x.k, x.id)}));
    D.lv = (leaveRows || []).filter(o => ckpSame(o.who, name)); D.lv.filter(o => o.st === 'ok').forEach(o => D.ev.push({d: o.from, k: 'lv', ic: 'calendar-blank', t: 'مرخصی', s: ckpWhen(o)}));
    (sp.h || []).forEach(h => D.ev.push({d: h.d, k: 'ok', ic: 'arrows-left-right', t: esc(toFa(h.t)) + ' تحویل شد', s: 'به ' + h.to}));
    if(sp.from) D.ev.push({d: sp.from, k: 'lv', ic: 'sign-in', t: 'شروع همکاری'}); if(sp.to) D.ev.push({d: sp.to, k: 'lv', ic: 'sign-out', t: 'آخرین روز همکاری'});
    /* ورود: must_change درست یعنی هنوز با رمز موقت مانده، نادرست یعنی رمز خودش را ساخته */
    D.inn = row.must_change === false; D.acc = !!row.name && !row.pending && row.active !== false; D.off = ckT(() => leaveOnDay(todayShamsi(), name), false);
    D.gone = ckT(() => staffGone(name), false); D.st = sp.to || (row.name && row.active === false && !row.pending) ? 'end' : !D.wait && !D.inn && !all.length ? 'start' : 'run';
    return D;
  }
  /* آنچه عضو تازه لازم دارد تا کار را شروع کند */
  function ckpFile(D){
    const a = ['حساب کاربری', ' data-ckpgo="acc"'], b = D.adm ? a : null, img = ckT(() => avatarOf(D.name), '');
    return [[D.inn, 'ورود به سامانه', D.inn ? 'وارد شده و رمز خودش را ساخته' : D.row.pending ? 'دعوت شده، هنوز نپذیرفته' : D.row.must_change ? 'رمز موقت دارد، هنوز وارد نشده' : 'هنوز رمز ورود ندارد', b],
      [!!D.role, 'سمت', D.role || 'هنوز مشخص نیست', b],
      [!!D.boss, 'جایگاه در تیم', D.boss ? 'زیر نظر ' + D.boss.n : 'مشخص نیست زیر نظر چه کسی است', ckT(() => ogCanEdit(), false) ? ['انتخاب', ' data-ckpgo="org"'] : null],
      [!!D.duty.length, 'بخش‌های کاری', D.duty.length ? D.duty.slice(0, 3).map(x => x.t).join('، ') : 'در تیم هیچ بخشی نیست', D.adm ? ['انتخاب', ' data-ckpgo="who"'] : null],
      [!!(D.tel && img), 'شماره و عکس', [D.tel ? 'شماره ثبت شده' : 'شماره ثبت نشده', img ? 'عکس دارد' : 'عکس ندارد'].join('، '), pfCanAdmin() && !img ? ['عکس', ' data-ckpgo="ava"'] : null],
      [!!D.Q.length, 'اولین کار', D.Q.length ? D.Q[0].t : 'هنوز کاری به نامش نیست', canSendGeneral() ? ['ابلاغ کار', ' data-ckpgo="give"'] : null]];
  }
  /* کارهای بازی که مسئول ندارد؛ برای سپردن به عضو تازه */
  const ckpFree = B => ((B && B.tasks) || []).filter(r => pick(r, T.id) && !String(pick(r, T.m1) || '').trim() && !String(pick(r, T.m2) || '').trim() && taskStatus(r).cls !== 'done').map(r => ckpItem('', r)).sort((a, b) => b.late - a.late || (a.left == null ? 1e6 : a.left) - (b.left == null ? 1e6 : b.left));
  /* بار کاری تیم اصلی: گذشته، این هفته، بعد از آن. کارهای اداری یک بار ساخته می‌شود */
  function ckpLoad(B){
    const A = ckT(() => adminAsTasks(B.admin), []);
    return (peopleRows || []).filter(p => p && p.name && p.active !== false && !p.pending && !ckT(() => isContractorPerson(p.name), false)).slice(0, 60).map(p => { const L = ckpOpenOf(p.name, B, A).filter(r => taskStatus(r).cls !== 'done').map(r => ckpItem(p.name, r)), r = L.filter(x => x.late).length, w = L.filter(x => x.left != null && x.left >= 0 && x.left <= 7).length;
      return {n: p.name, ro: ckT(() => roleOf(p.name), ''), r, w, o: L.length - r - w, all: L.length}; }).sort((a, b) => b.all - a.all);
  }
  /* حضور: اگر ورود و خروج پرسنل ثبت می‌شود و بیننده اجازه دارد از آن، وگرنه از گزارش روزانه؛ مرخصی همیشه */
  const ckpDayOf = (me, d) => { const n = me.D.name, k = dayKey(d), t = dayKey(todayShamsi()), H = me.H || {}, fr = isFridayFa(d);
    if(H.att){ const c = ckT(() => axCalc(n, d).st.c, 'none'); return {ok: 'y', late: 'y', in: 'y', warn: 'y', lv: 'l', ms: 'm', ab: k < t ? 'a' : '', off: 'f'}[c] || ''; }
    return ckT(() => leaveOnDay(normDate(d) || d, n), false) ? 'l' : H.rep && H.rep.has(k) ? 'y' : fr ? 'f' : H.duty && k < t ? 'a' : ''; };
  const ckpDays = (n, end) => Array.from({length: n}, (_, i) => normDate(faAddDays(end, i - n + 1)));
  const ckpSat = d => { const x = faToDate(d); return normDate(faAddDays(d, -((x.getDay() + 1) % 7))); };
  /* از سرور: کارهای امروز، مرخصی، گزارش‌ها، حضور و در مرحلهٔ رفتن کارهای قابل تحویل */
  async function ckpLate(me, live){
    const n = me.D.name, t0 = todayShamsi(), q = f => Promise.resolve().then(f).catch(() => null), from = d => encodeURIComponent(toEn(normDate(faAddDays(t0, -d)))), sel = (tb, x) => supaFetch(tb + '?engineer=eq.' + encodeURIComponent(n) + x, {prefer: 'return=representation'}), again = () => { if(live()){ me.D = ckpData(n); ckpTop(me); ckPaint(); } };
    await Promise.all([q(() => fetchBundle(t0)).then(b => { me.B = b || me.B || {}; again(); }), q(() => leaveLoad()).then(again), q(() => loadAllNudges()),
      Promise.all([q(() => sel('activities', '&select=*&date_fa=gte.' + from(CKP_REP) + '&order=date_fa.desc&limit=1000')), q(() => sel('issues', '&select=*&date_fa=gte.' + from(CKP_REP) + '&order=date_fa.desc&limit=300')), q(() => sel('activities', '&select=date_fa&date_fa=gte.' + from(CKP_WK * 7 + 7) + '&order=date_fa.desc&limit=1000'))]).then(R => {
        if(!live()) return; me.G = ckpReports((R[0] || []).map(r => fromSupa('activities', r)), (R[1] || []).map(r => fromSupa('issues', r)));
        me.H = Object.assign(me.H || {}, {rep: new Set((R[2] || []).concat(R[0] || []).map(x => dayKey(x.date_fa)).filter(Boolean)), duty: ckT(() => ktIsReporter(n), false)}); me.C0 = {ph: me.G.ph}; ckpPhoto(me); })]);
    if(attCanV()){ await q(() => attLoadCfg()); if(ckT(() => axStaff().some(x => ckpSame(x.n, n)), false)){ await Promise.all(Array.from(new Set(ckpDays(CKP_WK * 7, t0).map(attYm))).map(m => q(() => attLoadMonth(m)))); if(me.H) me.H.att = true; } }
    if(live() && me.D.st === 'end'){ me.X = {w: await q(() => staffOpenWork(n)), iss: [], ch: []}; if(ckT(() => whMgr() || whCanAppr(), false)) await q(() => whLoad()).then(w => { if(w) me.X.loan = whLoansOpen().filter(x => ckpSame(x.m.to, n)); }); }
    if(live()) ckPaint();
  }
  /* گزارش‌های روزانه: هر روز یک گروه */
  function ckpReports(A, I){
    const M = new Map(), at = d => { d = normDate(d || '') || ''; if(!M.has(d)) M.set(d, {d, rows: [], iss: [], n: 0}); return M.get(d); }, ph = [];
    A.forEach(r => { const g = at(pick(r, F.date)); g.rows.push(r); g.n += menOf(r); ckT(() => attachList(pick(r, F.photos)).forEach(a => { const k = ATT_KIND(a.ext); if(k === 'img' || k === 'vid') ph.push({a, d: g.d, z: String(pick(r, F.zone) || ''), v: k === 'vid'}); })); });
    I.forEach(r => at(pick(r, F.date) || pick(r, ['تاریخ'])).iss.push(r));
    return {L: Array.from(M.values()).filter(g => g.d).sort((a, b) => dayKey(b.d).localeCompare(dayKey(a.d))), ph};
  }
