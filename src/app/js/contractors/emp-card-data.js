  /* ====== کارت کارفرما: داده ======
     اصل کارت «صف تصمیم‌ها»ست: هر چه الان منتظر تأیید کارفرماست، با تاریخ ارسال، مهلت و کسی که باید جواب بدهد.
     تکه‌های همگانی (نام دارندگان حساب، اسناد طرف، تعهدها، یادآوری) را کارت مشاور هم به کار می‌برد.
     نما: js/contractors/emp-card.js · کمک‌تابع‌ها و اسناد طرف: js/contractors/ctr-card-data.js */
  const CKE_ST = 'بررسی کارفرما';
  const ckeTitle = (k, r) => k === 'design' ? dsTitle(r) : k === 'statement' ? 'صورت وضعیت ' + toFa(pick(r, AD.sNo) || '') + (pick(r, AD.sParty) ? '، ' + pick(r, AD.sParty) : '') : (pick(r, AD.cTitle) || 'قرارداد') + (pick(r, AD.cParty) ? '، ' + pick(r, AD.cParty) : '');
  /* کاربرانی که تأیید کارفرما با آن‌هاست (سمت‌های کارفرما و حساب‌های همین طرف)؛ یادآوری فقط به کسی می‌رود که حساب دارد */
  function ckeHolders(name){
    const acc = ckT(() => window.listNamesAll(), []) || [], has = n => acc.find(a => nameKey(a) === nameKey(n)), out = [];
    [ckUser(name)].concat(ckT(() => empHolderNames(), [])).forEach(n => { const a = n && has(n); if(a && out.indexOf(a) === -1) out.push(a); });
    return out;
  }
  /* مهلت: موعد ثبت‌شدهٔ خود سند، بعد مهلتی که در پروندهٔ کارفرما نوشته شده، بعد قاعدهٔ سامانه */
  function ckeQueue(D){
    const out = [], own = +toEn(String(tfVal(D.spec, 'em', 'rd') || '')) || 0;
    const put = (k, r, days, x) => { const S = ckT(() => stageDueOf(k, r)), left = days == null ? null : S && S.src === 'set' ? S.left : k === 'statement' && own ? own - days : S ? S.left : DUE_LIM.emp - days, id = ckId(r);
      const ap = k === 'statement' && D.ap ? D.ap : '', to = ap && D.H.some(h => nameKey(h) === nameKey(ap)) ? [ap] : D.H;
      out.push(Object.assign({k, r, id, t: ckeTitle(k, r), days, left, lim: left == null ? null : Math.max(0, days + left), late: left != null && left < 0 ? -left : 0, sent: days == null ? '' : normDate(faAddDays(todayShamsi(), -days)) || '', who: ap || to[0] || (D.R[0] && D.R[0].n) || '', to}, x)); };
    if(docKindOk('design')) ckT(() => ctPartyStints(D.name).filter(x => x.open).forEach(x => put('design', x.row, x.days, {s: x.no, res: 0})));
    ckT(() => (adminAll || []).forEach(a => { if((a.kind !== 'statement' && a.kind !== 'contract') || !a.row || !docKindOk(a.kind) || String(pick(a.row, AD.review) || '') !== CKE_ST || ckT(() => admCancelled(a.row), false)) return;
      const m = moneyNum(pick(a.row, a.kind === 'statement' ? AD.sAmount : AD.cAmount)); put(a.kind, a.row, ckT(() => rvEmployerDays(a.row), null), {s: m ? arToman(m) + ' تومان' : ''}); }));
    return out.sort((a, b) => b.late - a.late || (b.days || 0) - (a.days || 0));
  }
  /* تصمیم‌های گرفته‌شده: هر بار که سندی به کارفرما رفت و برگشت */
  function ckeDone(D){
    const out = [];
    ckT(() => (adminAll || []).forEach(a => { if((a.kind !== 'statement' && a.kind !== 'contract') || !a.row || !docKindOk(a.kind)) return; let at = '', n = 0; const add = (to, d) => { d = normDate(d || '') || ''; if(!d) return; n++; out.push({k: a.kind, id: ckId(a.row), t: ckeTitle(a.kind, a.row), no: /^رد/.test(to), d, days: at ? faDiff(at, d) : null}); };
      stageLogOf(a.row).forEach(e => { if(!e || e.type) return; if(e.to === CKE_ST) at = e.date || ''; else if(e.from === CKE_ST && e.to){ if(!at) at = pick(a.row, AD.rvCS) || ''; add(e.to, e.date); at = ''; } });
      if(!n && pick(a.row, AD.rvCO)){ at = pick(a.row, AD.rvCS) || ''; add('', pick(a.row, AD.rvCO)); } }));
    if(docKindOk('design')) ckT(() => ctPartyStints(D.name).filter(x => !x.open && x.days != null).forEach(x => { const L = dsRevsOf(x.row).flatMap(v => v.log || []), i = L.findIndex(y => y && y.at && y.st === x.st && sameEntity(y.at, D.name)); out.push({k: 'design', id: String(x.id || ''), t: ckeTitle('design', x.row), no: /^[CD]$/.test(x.res), d: normDate((L[i + 1] || {}).d || '') || '', days: x.days}); }));
    return out.filter(x => x.days == null || x.days >= 0).sort((a, b) => dayKey(b.d || '0/0/0').localeCompare(dayKey(a.d || '0/0/0')));
  }
  const ckeAvg = L => { L = L.filter(v => v != null && v >= 0); return L.length ? Math.round(L.reduce((t, v) => t + v, 0) / L.length) : null; };
  /* روزی که صورت وضعیت تأیید شد */
  const ckeOkAt = r => { const e = stageLogOf(r).filter(x => x && !x.type && /^(تایید|تأیید)/.test(x.to || '')).pop(); return normDate((e && e.date) || pick(r, AD.rvCO) || '') || ''; };
  /* پایهٔ پروندهٔ طرفی که کار اجرایی ندارد (کارفرما، مشاور) */
  function ckeBase(name, ty){
    const c = ckT(() => ctrContactOf(name), {}) || {}, spec = ckT(() => tfOf(name), {}), KEY = {contracts: 'contract', statements: 'statement', letters: 'letter', minutes: 'minute', designs: 'design'};
    const Dc = ckT(() => ctPartyDocs(name), []), P = ckT(() => ctDocsParts(name, key => (adminAll || []).filter(x => x.kind === KEY[key]).map(x => x.row), kd => Dc.filter(x => x.kind === kd).map(x => x.row)), {docs: []}), of = k => P.docs.filter(x => x.kd === k).reduce((a, x) => a.concat(x.all), []);
    return {name, c, spec, ty, docs: P.docs, of, W: [], ev: [], V: Object.assign([], {miss: []}), R: ctrRepsOf(c), p: ckT(() => pjCur(), {}) || {}, K: ckContracts(of('contract')), pj: ckT(() => window.pjOfParty(name).filter(x => !x.cur), []),
      gen: ckT(() => { const k = normName(ctrCanon(name)); return (window.arcData().gen || []).filter(f => f.p && normName(ctrCanon(f.p)) === k); }, [])};
  }
  /* بندهای صورتجلسه که انجامش با این طرف یا نماینده‌های همین پرونده است */
  function ckeObl(D){
    const nm = [D.name].concat(D.R.map(x => x.n).filter(Boolean)), seen = new Set();
    return !docKindOk('minute') ? [] : ckT(() => (adminAll || []).filter(x => x.kind === 'minute' && x.row && !mnDone(x.row)).filter(x => [AD.mOwner, AD.mFollow].some(k => ctrPartySplit(pick(x.row, k)).some(o => nm.some(n => sameEntity(o, n))))).map(x => { const due = normDate(pick(x.row, AD.mDate) || '') || '', n = due ? daysSince(due) : null;
      return {id: ckId(x.row), t: String(pick(x.row, AD.mText) || pick(x.row, AD.mSubject) || 'بند صورتجلسه'), m: String(pick(x.row, AD.mSubject) || ''), md: normDate(pick(x.row, AD.mMeet) || '') || '', due, late: n > 0 ? n : 0}; }).filter(x => !seen.has(x.id) && seen.add(x.id)).sort((a, b) => b.late - a.late || String(a.due || '9').localeCompare(String(b.due || '9'))), []);
  }
  function ckeData(name){
    const D = Object.assign(ckeBase(name, 'emp'), {H: ckeHolders(name)}), spec = D.spec, me = nameKey(activeUserName()); D.ap = String(tfVal(spec, 'em', 'ap') || '').trim(); D.seeK = docKindOk('contract') || !!D.K.length; D.seeM = docKindOk('statement'); D.seeQ = D.seeM || docKindOk('contract');
    /* پول: همهٔ صورت وضعیت‌های پروژه، چون پرداختشان با کارفرماست */
    D.S = D.seeM ? ckStatements(ctrDocRows().filter(x => x.kind === 'statement').map(x => x.row)) : []; D.M = ckMoney([], D.S);
    const pd = +toEn(String(tfVal(spec, 'em', 'pd') || '')) || 0;
    D.pay = D.S.filter(s => s.ok && !s.done && s.amt > s.paid).map(s => { const at = ckeOkAt(s.r), n = at ? daysSince(at) : null; return {s, id: s.id, t: ckeTitle('statement', s.r), rest: s.amt - s.paid, at, n, late: pd && n > pd ? n - pd : 0}; }).sort((a, b) => (b.n || 0) - (a.n || 0));
    D.paidIn = ckeAvg(D.S.filter(s => s.paid).map(s => { const a = ckeOkAt(s.r), b = normDate(payLastDate(s.r) || ''); return a && b ? faDiff(a, b) : null; }));
    D.Q = ckeQueue(D); D.done = ckeDone(D); D.late = D.Q.filter(x => x.late);
    D.mine = D.H.some(h => nameKey(h) === me); D.nud = !D.mine && !ckT(() => window.extPartyOf(activeUserName()), '');
    D.obl = ckeObl(D); D.team = ckT(() => ctEmpParts(), {own: [], team: []});
    const ph = pjPhaseSt(); D.st = /^design/.test(ph) ? 'start' : ph === 'handover' ? 'end' : 'run';
    /* رویدادهایی که در اسناد خودش نیست: تصمیم‌ها و پرداخت‌ها */
    const go = (k, id) => ' data-ctpgo="' + k + '¦' + esc(id) + '"'; D.ev = D.done.filter(x => x.d).map(x => ({d: x.d, k: 'ok', ic: x.no ? 'x' : 'check', t: (x.no ? 'برگشت: ' : 'تأیید: ') + esc(x.t), s: x.days != null ? 'پس از ' + toFa(x.days) + ' روز' : '', at: go(x.k, x.id)}));
    D.S.forEach(s => ckT(() => payLogLive(s.r).forEach(e => { const d = normDate(e.date || ''), a = moneyNum(e.amount); if(d && a) D.ev.push({d, k: 'fin', ic: 'money', t: 'پرداخت ' + ckTm(a) + ' تومان', s: ckeTitle('statement', s.r), at: go('statement', s.id)}); })));
    return D;
  }
  /* آنچه پروندهٔ کارفرما باید داشته باشد تا تأیید و پرداخت معطل نماند */
  function ckeFile(D){
    const ed = ckCan.ed() ? ['ثبت', ' data-ctcedit="' + esc(D.name) + '"'] : null, v = k => tfVal(D.spec, 'em', k), R = D.R.find(x => x.p) || ((D.c.p || []).length ? {n: D.c.c || D.name} : null), k = D.K[0], L = [];
    if(D.seeK) L.push([!!k, 'قرارداد', k ? [k.t, k.b && ckDay(k.b)].filter(Boolean).join('، ') : 'مبلغ، شروع و پایان', ckCan.doc('contract') ? ['ثبت', ' data-ckcnew="contract"'] : null]);
    L.push([!!R, 'نمایندهٔ کارفرما', R ? R.n || 'شماره ثبت شده' : 'نام و شمارهٔ تماس', ed], [!!D.ap, 'تأییدکنندهٔ صورت وضعیت', D.ap || 'مشخص نیست تأیید با چه کسی است', ed],
      [!!(v('rd') && v('pd')), 'مهلت بررسی و پرداخت', v('rd') && v('pd') ? toFa(v('rd')) + ' روز بررسی، ' + toFa(v('pd')) + ' روز پرداخت' : 'یادآوری‌ها با این مهلت حساب می‌شود', ed],
      [!!D.p.permit, 'پروانهٔ ساخت', D.p.permit ? 'شمارهٔ ' + toFa(D.p.permit) : 'شماره و تاریخ اعتبار', ckT(() => pjCanEdit(), false) ? ['ثبت', ' data-ckepj'] : null]);
    return L;
  }
  /* یادآوری‌های قبلی همین مورد؛ چند روز پیش (null یعنی نفرستاده‌ایم) */
  const CKE_RM = 'یادآوری: ';
  const ckeReminded = x => ckT(() => { const L = ((nudgeCache && nudgeCache.rows) || []).filter(r => { const m = String(pick(r, N.msg) || ''); return m.indexOf(CKE_RM) === 0 && ((String(pick(r, N.itemId) || '') === String(x.ni || x.id) && (pick(r, N.kind) || '') === (x.nk || x.k)) || m.indexOf('«' + x.t + '»') !== -1); }).map(r => daysSince(pick(r, N.date))).filter(n => n != null); return L.length ? Math.max(0, Math.min(...L)) : null; }, null);
  /* یک نفر، یک پیام: چند مورد دیرکرد در یک یادآوری جمع می‌شود */
  async function ckeRemind(L){
    const by = new Map(); let n = 0; L.forEach(x => x.to.forEach(w => { if(!by.has(w)) by.set(w, []); by.get(w).push(x); }));
    /* ask: از او چه می‌خواهیم (تأیید، پاسخ، اصلاح)؛ nk و ni: نوع و شناسهٔ اعلان برای مورد دفترها */
    for(const [w, A] of by){ const x = A[0], one = A.length === 1, k = x.ask || 'تأیید', ask = ' منتظر ' + (A.every(y => (y.ask || 'تأیید') === k) ? k : 'پاسخ') + ' شما'; n += await nudgeMany([w], x.nk || x.k, one ? x.t : toFa(A.length) + ' مورد' + ask, CKE_RM + (one ? 'این مورد' + (x.sent ? ' از ' + ckDay(x.sent) : '') + ask + 'ست' + (x.late ? ' و ' + toFa(x.late) + ' روز از مهلتش گذشته' : '') : A.map(y => '«' + y.t + '»').join('، ') + ask + 'ست') + '. لطفاً نتیجه را ثبت کنید.', x.ni || x.id); }
    return n;
  }
  /* از سرور: موانع مرتبط، و در مرحلهٔ تحویل حال واحدها */
  async function ckeLate(D){
    const X = {iss: [], ch: [], kv: [], mt: [], ob: null, un: null};
    await Promise.all([ckT(() => loadAllNudges(), null), ptbFind(D.name).then(o => { X.ob = o; }).catch(() => {}), D.st === 'end' && ckT(() => window.spVisible(), false) ? unLoad().then(() => { const L = Array.from(sp.units.keys()), I = L.map(u => unInfo(u)), w = I.map(i => i.war && i.war.to).filter(Boolean).sort();
      if(L.length) X.un = {n: L.length, done: I.filter(i => i.st === 'done').length, open: I.reduce((t, i) => t + i.open, 0), war: w[w.length - 1] || ''}; }).catch(() => {}) : null]);
    return X;
  }
