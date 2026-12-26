  /* ====== کارت مالک: داده ======
     واحدهای مالک از «کارت واحد» (own)، پیشرفت و تحویل از ckuData، درخواست‌ها همان SUG_KIND با k='unit' است؛ دوباره ذخیره نمی‌شود.
     سه نوع رکورد تازه، هر مورد یک ردیف کوچک در lists:
       CKO_PAY  {u, k: 'deal' قیمت و تاریخ‌ها | 'inst' قسط | 'rec' رسید, …}   مبلغ‌ها ریال؛ u خالی + n نام مالک = آوردهٔ سهم پروژه
       CKO_SEL  {u, k: 'c' انتخاب مصالح {t, due, op: [{n, ph, c}], y, yd} | 'x' خواستهٔ خارج از نقشه {t, c, dy, st}}
       CKO_LOG  {n, u, k: 'tel' | 'see' | 'mt' | 'msg' | 'rep', t, d, h, st: 'plan' قرار آینده}
     پول را فقط دارندهٔ اجازهٔ فروش و خود مالک می‌بیند. حساب‌ها: lib/owner-plan.mjs · نما: own-card.js · فرم‌ها: own-card-forms.js */
  const CKO_PAY = 'حساب واحد', CKO_SEL = 'انتخاب مالک', CKO_LOG = 'گفت‌وگوی مالک', CKO_LEAD = 10;
  const ckoRows = (k, f) => (fxC.get(k) || []).filter(x => f(x.o)).map(x => Object.assign({id: x.id}, x.o)), ckoAt = u => o => String(o.u || '') === String(u);
  const ckoSame = (a, b) => !!a && !!b && normName(a) === normName(b);   /* عنوان می‌ماند: «آقای احمدی» و «خانم احمدی» دو مالک‌اند */
  const ckoSelf = n => { const me = activeUserName(); return ckoSame(n, me) || ckoSame(n, ckT(() => window.extPartyOf(me), '')); };
  /* کاربری که خودش مالک است، با اجازهٔ فروش هم حساب مالک‌های دیگر را نمی‌بیند و چیزی را عوض نمی‌کند */
  const ckoIsOwn = () => { const me = activeUserName(); return ckT(() => ctrTypeOf(window.extPartyOf(me) || me) === 'own', false); };
  const ckoEd = () => ckT(() => spCanS(), false) && !ckoIsOwn(), ckoEdS = () => (ckoEd() || ckT(() => unCanDo(), false)) && !ckoIsOwn();
  /* حساب کاربری مالک، اگر دارد */
  const ckoAcc = n => ckUser(n) || (ckT(() => window.listNamesAll(), []) || []).find(a => nameKey(a) === nameKey(n)) || '';
  const ckoT = v => String(v).replace('.', '٫'), ckoM = v => esc(ckoT(shTmn(Math.round((+v || 0) / 10))));

  /* یک حساب: واحد، یا سهم پروژه وقتی u خالی است */
  function ckoBook(u, name, c){
    const A = ckoRows(CKO_PAY, u ? ckoAt(u) : o => !o.u && ckoSame(o.n, name)), deal = A.find(x => x.k === 'deal') || {}, R = A.filter(x => x.k === 'rec').sort((a, b) => dayKey(b.d).localeCompare(dayKey(a.d)));
    const P = payPlan(A.filter(x => x.k === 'inst'), R, todayShamsi()), price = +deal.pr || (u ? 0 : (+(c && c.sa) || 0) * 10) || P.total;
    P.L.forEach(x => { const r = A.find(y => y.id === x.id); x.t = r.t + (r.no ? ' ' + toFa(r.no) : ''); });
    return {u, t: u ? spUnitLb(u) : 'سهم پروژه', deal, R, P, price, rest: Math.max(0, price - P.paid), pct: price ? Math.min(100, P.paid / price * 100) : null, any: A.length > 0};
  }
  /* انتخاب‌های یک واحد؛ مانده‌ها به ترتیب موعد، بعد انتخاب‌شده‌ها */
  function ckoPicks(u){
    const Q = ckT(() => sugList, []).filter(q => q.k === 'unitsel' && q.st === 'open' && String(q.id) === String(u));
    /* گزینه‌ای که مالک خواسته با نامش پیدا می‌شود؛ اگر تیم آن را برداشته باشد، خواسته‌ای نمی‌ماند */
    const ask = x => { const q = Q.find(z => z.sel === x.id), y = q ? (x.op || []).findIndex(o => o.n === q.on) : -1; return y < 0 ? null : {key: q.key, y}; };
    return ckoRows(CKO_SEL, ckoAt(u)).filter(x => x.k === 'c').map(x => Object.assign(x, {op: x.op || [], n: x.due ? faDiff(todayShamsi(), x.due) : null, ask: ask(x)}))
      .sort((a, b) => (a.y != null) - (b.y != null) || dayKey(a.due || '1499/12/01').localeCompare(dayKey(b.due || '1499/12/01')) || a.t.localeCompare(b.t, 'fa'));
  }
  const CKO_XS = {ask: ['منتظر برآورد', 'a'], price: ['منتظر مالک', 'a'], ok: ['پذیرفته شد', ''], done: ['انجام شد', 'g'], no: ['انجام نمی‌شود', '']};
  const ckoX = u => ckoRows(CKO_SEL, ckoAt(u)).filter(x => x.k === 'x').sort((a, b) => dayKey(b.d).localeCompare(dayKey(a.d)));
  /* شروع کاری که این انتخاب به آن گره خورده؛ از برنامهٔ همان واحد یا طبقه */
  const CKO_USE = [['کاشی سرویس‌ها', /کاشی|سرامیک/], ['شیرآلات', /شیر|نصبیات|بهداشتی|تأسیسات/], ['کف پذیرایی', /کف|سنگ|پارکت|سرامیک/], ['رنگ دیوارها', /رنگ|نقاشی/], ['کابینت', /کابینت/], ['در و یراق', /درب?|یراق/], ['کلید و پریز', /برق|کلید/]];
  function ckoDue(d, t){ const re = (CKO_USE.find(x => normName(x[0]) === normName(t)) || [])[1], x = re && d.T.find(y => re.test(y.s)); return x ? choiceDue(x.o.b || (spwPkg(x.s, d.fk, '').o || {}).b || '', CKO_LEAD, todayShamsi()) : ''; }

  function ckoData(name){
    const D = Object.assign(ckeBase(name, 'own'), {W: [], X: ckc.X || {}}), c = D.c, ids = ckT(() => unitsOfOwner(name), []); D.see = ckoSelf(name) || ckoEd(); D.ed = ckoEd(); D.edS = ckoEdS(); D.acc = ckoAcc(name); D.rd = !!D.X.own;
    D.U = ids.map(u => { const d = ckuData(u), L = d.lag, hd = normDate(d.o.hd || ''), fin = L && L.left != null ? faAddDays(todayShamsi(), L.left) : L && L.e || ''; return Object.assign(d, {hd, slip: hd && fin && d.p < 99.5 ? faDiff(hd, fin) : null, end: hd || L && L.e || ''}); });
    D.share = !!(c.sh || c.sa); D.B = !D.see || !D.rd ? [] : ids.map(u => ckoBook(u, name, c)).concat(D.share || ckoRows(CKO_PAY, o => !o.u && ckoSame(o.n, name)).length ? [ckoBook('', name, c)] : []);
    const sum = f => D.B.reduce((t, b) => t + f(b), 0); D.M = {price: sum(b => b.price), paid: sum(b => b.P.paid), late: sum(b => b.P.late), days: Math.max(0, ...D.B.map(b => b.P.days)), any: D.B.some(b => b.any), next: D.B.filter(b => b.P.next).map(b => ({b, x: b.P.next})).sort((a, b) => dayKey(a.x.d || '1499/12/01').localeCompare(dayKey(b.x.d || '1499/12/01')))[0] || null};
    D.C = D.rd ? ids.flatMap(u => ckoPicks(u)) : []; D.CX = D.rd ? ids.flatMap(u => ckoX(u)) : []; D.wait = D.C.filter(x => x.y == null);
    D.Q = ids.flatMap(u => unReqs(u)).map(q => ({q, s: unReqSt(q), n: daysSince(q.d) || 0})); D.Qo = D.Q.filter(x => x.q.st === 'open').sort((a, b) => (b.q.hot ? 1 : 0) - (a.q.hot ? 1 : 0) || b.n - a.n);
    D.avg = replyDays(D.Q.filter(x => x.q.decAt).map(x => [x.q.d, x.q.decAt]));
    D.L = ckoRows(CKO_LOG, o => ckoSame(o.n, name)).sort((a, b) => dayKey(b.d).localeCompare(dayKey(a.d))); D.plan = D.L.filter(x => x.st === 'plan').reverse(); D.log = D.L.filter(x => x.st !== 'plan');
    D.obl = ckeObl(D); D.st = !D.U.length ? 'none' : D.U.length > 1 ? 'many' : D.U[0].st; D.tabs = ['all'].concat(D.see ? ['pay'] : [], D.U.length ? ['sel'] : [], ['req', 'docs', 'log']);
    D.ev = ckoEvents(D); return D;
  }
  const CKO_K = {tel: ['phone', 'تماس'], see: ['calendar-check', 'بازدید'], mt: ['users', 'جلسه'], msg: ['chat-circle', 'پیام'], rep: ['file-text', 'گزارش پیشرفت']};
  function ckoEvents(D){
    const E = [], many = D.U.length > 1, add = (k, d, ic, t, s) => { d = normDate(d || ''); if(d) E.push({k, d, ic, t, s: s.filter(Boolean).join('، '), at: ''}); }, w = u => many && u ? spUnitLb(u) : '';
    D.B.forEach(b => { if(b.deal.b) add('fin', b.deal.b, 'file-text', b.u ? 'خرید ' + esc(b.t) : 'قرارداد مشارکت', []); b.R.forEach(r => add('fin', r.d, 'money', 'پرداخت ' + ckoM(r.a), [r.how, r.w, w(r.u)])); });
    D.C.forEach(x => { if(x.y != null && x.op[x.y]) add('sel', x.yd, 'check', esc(x.t) + ': ' + esc(x.op[x.y].n), [w(x.u)]); }); D.CX.forEach(x => add('sel', x.d, 'paint-brush', 'خواسته: ' + esc(x.t), [CKO_XS[x.st][0], w(x.u)]));
    D.Q.forEach(({q, s}) => add('own', q.d, 'chat-circle', 'درخواست: ' + esc(q.txt), [s[0], w(q.id)])); D.log.forEach(x => add('own', x.d, CKO_K[x.k][0], CKO_K[x.k][1] + (x.t ? '، ' + esc(x.t) : ''), [x.r, x.by]));
    D.U.forEach(d => { if(d.I && d.I.st === 'done') add('own', d.I.h.date, 'file-check', 'تحویل ' + esc(d.name), [d.I.h.own]); });
    return E;
  }
  /* از سرور: حساب، انتخاب‌ها، گفت‌وگوها، تحویل و درخواست‌ها؛ بعد موانع مرتبط و عکس همان واحد */
  async function ckoFetch(me, live){
    const D = me.D, X = me.X = {iss: [], ch: [], kv: [], mt: []}, step = async f => { try{ await f(); }catch(e){ X.bad = 1; } if(live()) ckoSync(); };
    await Promise.all([step(async () => { await Promise.all([D.see ? fxList(CKO_PAY, true) : null, fxList(CKO_SEL, true), fxList(CKO_LOG, true), unLoad(true)]); X.own = X.hov = 1; }), step(async () => { X.ob = await ptbFind(D.name); }),
      step(async () => { const d = D.U[0]; if(!d || !d.fk || D.U.length > 1) return ckePhotos(me, live, 5); const end = await flrLatestDay(), C = ckfCrew(await flrLoad(end, 90), end, d.fk, d.u, 90); if(!C.ph.length) return ckePhotos(me, live, 5); if(live()){ me.C0 = {ph: C.ph}; ckPhoto(); } })]);
  }
  /* پس از هر ثبت: کارت باز، و «واحد من» اگر باز است */
  function ckoSync(){ const me = ckc; if(me && me.bg.isConnected && me.kind === CKC_KIND.own){ me.D = me.kind.data(me.bg.dataset.ctname); ckpTop(me); ckPaint(); } ckoSelPaint(); if(document.getElementById('unM')) unMinePaint(); }
