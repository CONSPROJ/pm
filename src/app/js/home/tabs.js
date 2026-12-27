  /* ====== خانه: سربرگ یک‌خطی و چهار زبانه ======
     کارهای من (تخته و هفته، js/home/board.js)، کارگاه امروز، پروژه، تیم. هر زبانه و هر قاب فقط با اجازهٔ همان بخش دیده می‌شود؛
     قاب‌های «پروژه» و «کارگاه» را هر کس در «الگوی خانه ← نمودارها» روشن یا خاموش می‌کند (dashOffSet) و ادمین پیش‌فرض همه را می‌گذارد. */
  const HMT_T = {kart: ['کارهای من', 'kanban'], site: ['کارگاه امروز', 'hard-hat'], band: ['پروژه', 'chart-line-up'], team: ['تیم', 'users-three']};
  /* tab: زبانهٔ باز · frc: زبانه‌ای که از بیرون خانه باز شده، حتی اگر در چیدمان این فرد نیست · miss: فقط کسانی که امروز گزارش نداده‌اند · ctx: آمار همین دور ساختن خانه */
  const hmt = {tab: '', miss: false, frc: '', ctx: {}};
  const hmtSf = (f, z) => { try{ const v = f(); return v == null ? z : v; }catch(e){ return z; } };
  const HMT_OK = {kart: () => true, site: () => hmSite() && (hmG.site() || hmCan('write.daily')), band: () => hmG.tasks() || hmG.fin() || hmG.docs(), team: () => hmtTeam().length > 0};
  const hmtTabs = LO => { const T = LO.filter(k => HMT_T[k] && hmtSf(HMT_OK[k], false)); if(hmt.frc && hmt.frc === hmt.tab && T.indexOf(hmt.frc) === -1) T.push(hmt.frc); return T.length ? T : ['kart']; };
  let hmtTeamM = null;
  function hmtTeam(){ const me = activeUserName(); if(hmtTeamM && hmtTeamM.me === me && Date.now() - hmtTeamM.t < 4000) return hmtTeamM.L; hmtTeamM = {me, t: Date.now(), L: hmtSf(() => teamRows(me), [])};
    /* کسی که در چارت زیرمجموعه ندارد ولی آمار کل پروژه را می‌بیند (مدیر سامانه، دفتر) همهٔ افراد فعال را می‌بیند */
    if(!hmtTeamM.L.length && hmDashOk() && hmWide()) hmtTeamM.L = hmtSf(() => teamStatsOf((peopleRows || []).filter(p => p && p.name && p.active !== false && !p.pending && !sameEntity(p.name, me)).map(p => p.name)), []);
    return hmtTeamM.L; }

  /* ---- سربرگ ---- */
  function hmtHead(k){
    const X = hmt.ctx, n = v => toFa(v), ld = !!X.tk;
    if(k === 'kart'){ if(!ld && !tqGet().length) return 'در حال آماده کردن کارها'; const O = hmbLanes(true), a = O.my.length, l = O.my.filter(x => x.due && x.due.c === 'r' && x.dt < 0).length;
      return a ? n(a) + ' کار نوبت شماست' + (l ? '، ' + (l === a ? 'همه' : n(l) + ' تا') + ' از موعد گذشته' : '') : O.go.length ? n(O.go.length) + ' کار در دست انجام دارید' : O.later.length ? 'کار فوری ندارید، ' + n(O.later.length) + ' کار برای بعد' : 'امروز کاری منتظر شما نیست'; }
    if(k === 'site'){ const d = X.day, r = hmtRun().length; return [d && d.has ? n(d.tot) + (X.dDate === todayShamsi() ? ' نفر سر کارند' : ' نفر دیروز سر کار بودند') : 'گزارش امروز هنوز نرسیده', r ? n(r) + ' کار در جریان است' : ''].filter(Boolean).join('، '); }
    if(k === 'band'){ const C = hmtCurve(), d = C ? Math.round(C.plT - C.acT) : null; return d == null ? ((hmtSf(() => pjCur(), {}) || {}).name || 'پروژه') : d > 0 ? 'پروژه ' + n(d) + ' درصد از برنامه عقب است' : d < 0 ? 'پروژه ' + n(-d) + ' درصد جلوتر از برنامه است' : 'پروژه طبق برنامه پیش می‌رود'; }
    const T = hmtTeam(); if(!T.length) return 'تیم شما'; const o = T.reduce((a, x) => a + x.open, 0), l = T.reduce((a, x) => a + x.late, 0); return n(o) + ' کار باز میان ' + n(T.length) + ' نفر' + (l ? '، ' + n(l) + ' تا دیر شده' : ''); }
  function hmtTop(k, T){
    const t0 = todayShamsi(), p = faParts(t0), pjN = hmtSf(() => pjMine().length, 0), dl = FA_DAYS[(faToDate(t0) || new Date()).getDay()] + (p ? ' ' + toFa(p[2]) + ' ' + FA_MONTHS[p[1] - 1] + ' ' + toFa(p[0]) : ''), add = hmtSf(() => homeAddList().length, 0);
    const n = tqCtx.tk ? hmbLanes(true).my.length : 0;
    return '<header class="hmt-h"><div><div class="hmt-sm"><span>' + dl + '</span>' + wxChipHtml() + (pjN > 1 ? '<button type="button" class="hmt-pj" data-pjsw="1" aria-haspopup="true" title="عوض کردن پروژه">' + icon('arrows-left-right') + '<span>' + esc((hmtSf(() => pjCur(), {}) || {}).name || 'پروژه') + '</span></button>' : '') + '</div><h1>' + hmtHead(k) + '</h1></div>'
      + '<div class="hmt-ac">' + (k === 'kart' && hmbMob() ? hmbTools() : '') + '<button type="button" class="hmt-ib s" data-hmtgo="find" aria-label="جست‌وجو" title="جست‌وجو">' + icon('magnifying-glass') + '</button><button type="button" class="hmt-ib" data-hlcust="1" aria-label="چیدمان خانه" title="چیدمان خانه">' + icon('sliders-horizontal') + '</button>'
      + (add ? '<button type="button" class="hmt-nw" data-hmtgo="add">' + icon('plus') + 'کار تازه</button>' : '') + '</div></header>'
      + '<nav class="hmt-tb"><div role="tablist" aria-label="بخش‌های خانه">' + T.map(x => '<button type="button" role="tab" class="' + (x === k ? 'on' : '') + '" aria-selected="' + (x === k) + '" data-hmt="' + x + '">' + icon(HMT_T[x][1]) + '<span>' + HMT_T[x][0] + '</span>' + (x === 'kart' && n ? '<em>' + toFa(n) + '</em>' : '') + '</button>').join('') + '</div><div class="hmt-tl">' + (hmbMob() ? '' : hmtSf(HMT_X[k], '')) + '</div></nav>'; }
  /* دکمهٔ ته نوار زبانه‌ها */
  const HMT_X = {
    kart: () => hmbTools(),
    site: () => { const me = activeUserName(), R = h3RepOk(me) ? h3RepState(me) : null; return !hmCan('write.daily') ? '' : '<button type="button" class="hmt-nw" data-hm="crew">' + icon('clipboard-check') + (R && R.st === 'ok' ? 'گزارش امروز' : hmtSf(() => !!localStorage.getItem(DRAFT_KEY), false) ? 'ادامهٔ گزارش امروز' : 'ثبت گزارش امروز') + '</button>'; },
    band: () => tabOk('view') ? '<button type="button" class="hmt-lb" data-hmtgo="view">' + icon('chart-bar') + 'همهٔ گزارش‌ها</button>' : '',
    team: () => canSendGeneral() ? '<button type="button" class="hmt-lb" data-h3k="gen">' + icon('user-plus') + 'سپردن کار</button>' : ''};

  /* ---- قاب و ردیف ---- */
  const hmtPn = (t, sub, body, o) => body ? '<section class="hmt-pn' + (o && o.c ? ' ' + o.c : '') + '"><h3>' + t + (sub ? '<small>' + sub + '</small>' : '') + (o && o.go ? '<button type="button" class="hmt-al" ' + o.go + '>همه' + icon('caret-left') + '</button>' : '') + '</h3>' + body + '</section>' : '';
  const hmtBar = (x) => '<button type="button" class="hmt-br" ' + (x.at || 'disabled') + (x.tip ? ' data-tip="' + x.tip + '"' : '') + '>' + dqlPic(x.who) + '<span><b>' + esc(x.t) + '</b>' + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</span><u style="--p:' + Math.max(x.p > 0 ? 2 : 0, Math.min(100, x.p)).toFixed(1) + '%"></u><em>' + x.v + '</em></button>';

  /* ====== کارگاه امروز ====== */
  const hmtDay = d => { if(!d) return ''; const j = gtFaS(d); return normDate(j[0] + '/' + j[1] + '/' + j[2]); };
  let hmtRunM = null;
  /* فعالیت‌های اجرایی که شروع شده و تمام نشده‌اند؛ عقب‌ترها نسبت به برنامه اول */
  function hmtExec(){ const sig = (tasksAll || []).length + '|' + homeAt; if(hmtRunM && hmtRunM.sig === sig && Date.now() - hmtRunM.t < 15000) return hmtRunM.L; hmtRunM = {sig, t: Date.now(), L: hmtSf(() => gtExecList(), [])}; return hmtRunM.L; }
  function hmtRun(){ const t = gtD0(new Date()); return hmtExec().filter(x => !x.done && x.p > 0 && x.p < 100 || !x.done && hmtDoing(x.id)).map(x => Object.assign({b: hmtSf(() => pcMetrics(x, t).plan - x.p, 0)}, x)).sort((a, b) => (b.p > 0) - (a.p > 0) || b.b - a.b || b.p - a.p); }
  const hmtDoing = id => hmtSf(() => taskStatus(taskById(id)).cls === 'doing', false);
  /* دفترهای کارگاه (بتن، بازرسی، ورود بار، مجوز، جلسه) یک بار در هر پنج دقیقه، فقط وقتی این زبانه باز است */
  const HMT_REG = ['con', 'itp', 'mrc', 'ptw', 'mtg']; let hmtRegAt = 0;
  const hmtRegs = () => HMT_REG.filter(k => REGS[k] && hmMod(k) && hmtSf(() => wsOk(wsMod(k)), false));
  function hmtLoad(){
    if(Date.now() - hmtRegAt < 300000) return; hmtRegAt = Date.now(); const P = hmtRegs().map(k => fxList(REGS[k].kind));
    if(hmCan('write.hse') || hmCan('rep.hse')) P.push(hseLoad()); if(hmCan('write.prc') && !prcState.t) P.push(prcLoad()); if(window.glHeroLoad) P.push(window.glHeroLoad());
    Promise.all(P.map(x => Promise.resolve(x).catch(() => {}))).then(() => homeSoon()); }
  /* برنامهٔ امروز: هر چه تاریخش امروز است، ساعت‌دارها به ترتیب ساعت و بعد بقیه */
  function hmtPlan(){
    const t = todayShamsi(), L = [], add = (k, x) => L.push(Object.assign({k}, x)), nr = d => normDate(d || '') === normDate(t), reg = k => hmtRegs().includes(k) && fxC.has(REGS[k].kind) ? hmtSf(() => regList(k), []) : [], fl = o => o.fl ? hmtSf(() => floorLabel(o.fl), o.fl) : '', at = (k, x) => 'data-hmtreg="' + k + '|' + esc(x.id) + '"', st = (k, o) => { const s = hmtSf(() => rgSt1(k, o.st), null); return s ? {t: s[1], c: {ok: 'g', bad: 'r', warn: 'w'}[s[2]] || ''} : null; };
    reg('con').forEach(x => nr(x.o.date) && add('con', {t: 'بتن‌ریزی ' + [x.o.item, fl(x.o)].filter(Boolean).join('، '), who: x.o.sup, s: [x.o.g, x.o.v ? toFa(x.o.v) + ' متر مکعب' : ''].filter(Boolean).join('، '), at: at('con', x)}));
    reg('itp').forEach(x => nr(x.o.date) && add('itp', {t: 'بازرسی ' + [x.o.item, fl(x.o)].filter(Boolean).join('، '), who: x.o.ctr, s: x.o.ctr, st: st('itp', x.o), ok: x.o.st === 'pass', at: at('itp', x)}));
    reg('mrc').forEach(x => nr(x.o.date) && add('mrc', {t: 'ورود ' + [x.o.q ? toFa(x.o.q) : '', x.o.u, x.o.item].filter(Boolean).join(' '), who: x.o.sup, s: x.o.sup, st: st('mrc', x.o), ok: /^(acc|wh)$/.test(x.o.st), at: at('mrc', x)}));
    if(hmtRegs().includes('mtg')) (fxC.get('جلسه') || []).forEach(x => nr(x.o.date) && (mtgCan() || mtgIn(x.o)) && add('mtg', {t: x.o.item || 'جلسه', who: x.o.by, s: x.o.pl || 'جلسه', tm: toEn(x.o.tm || ''), at: at('mtg', x)}));
    hmtExec().forEach(x => { const a = nr(hmtDay(x.s)), z = nr(hmtDay(x.e)); if((a || z) && !x.done) add('tasks', {t: x.t, who: x.who, s: [x.who ? hmbSn(x.who) : '', x.floor === 'بدون طبقه' ? '' : hmtSf(() => floorLabel(x.floor), x.floor)].filter(Boolean).join('، '), st: z ? {t: 'موعد امروز', c: 'w'} : {t: 'شروع امروز', c: ''}, at: 'data-ckago="' + esc(x.id) + '"'}); });
    const now = new Date(), m = now.getHours() * 60 + now.getMinutes(), mn = x => { const h = /^(\d{1,2}):?(\d{2})?/.exec(x.tm || ''); return h ? h[1] * 60 + +(h[2] || 0) : null; };
    L.forEach(x => { x.m = mn(x); if(x.m != null && !x.st){ const d = x.m - m; x.st = d < -90 ? {t: 'گذشت', c: ''} : d <= 0 ? {t: 'الان', c: 'g'} : d < 60 ? {t: toFa(d) + ' دقیقهٔ دیگر', c: 'w'} : {t: toFa(Math.round(d / 60)) + ' ساعت دیگر', c: d < 180 ? 'w' : ''}; x.ok = d < -90; } });
    return L.sort((a, b) => (a.m == null) - (b.m == null) || a.m - b.m); }
  function hmtSite(){
    hmtLoad(); const X = hmt.ctx, D = X.day, OFF = dashOffSet(), P = hmtPlan(), R = OFF.has('tk') ? [] : hmtRun(), tm = P.some(x => x.m != null), wide = hmG.site(), I = icon;
    const plan = P.length ? '<div class="hmt-dy' + (tm ? '' : ' nt') + '">' + P.slice(0, 7).map(x => '<button type="button" class="' + (x.ok ? 'g' : x.st && x.st.c === 'w' ? 'w' : '') + '" ' + x.at + '>' + (tm ? '<time>' + toFa(x.tm || '') + '</time>' : '') + '<i></i>' + (x.who ? dqlPic(x.who) : '<i class="hmt-si ' + hcOf(x.k) + '">' + secI(x.k) + '</i>') + '<span><b>' + esc(toFa(x.t)) + '</b><small>' + esc(x.s || '') + '</small></span>' + (x.st ? '<em class="hmt-du ' + x.st.c + '">' + x.st.t + '</em>' : '') + '</button>').join('') + '</div>' + (P.length > 7 ? '<button type="button" class="hmt-mo" data-hm="cal">' + toFa(P.length - 7) + ' مورد دیگر</button>' : '') : '<p class="hmt-em">برای امروز چیزی در برنامه ثبت نشده</p>';
    const run = R.slice(0, 6).map(x => hmtBar({t: toFa(x.t), who: x.who, s: [x.who ? hmbSn(x.who) : '', x.b >= 10 ? toFa(Math.round(x.b)) + '٪ عقب از برنامه' : ''].filter(Boolean).join('، '), p: x.p, v: toFa(Math.round(x.p)) + '٪', at: 'data-ckago="' + esc(x.id) + '"'})).join('');
    /* نفرات هر پیمانکار و جایی که کار می‌کند */
    const C = new Map(); (hmtSf(() => homeDays[X.dDate].rows, []) || []).forEach(r => { const c = String(pick(r, F.contractor) || '').trim(), n = num(pick(r, F.ostad)) + num(pick(r, F.shagerd)); if(!c || !n) return; const o = C.get(nameKey(c)) || {c, n: 0, a: new Set()}; o.n += n; const a = String(pick(r, F.activity) || '').trim(); if(a) o.a.add(a); C.set(nameKey(c), o); });
    const W = Array.from(C.values()).sort((a, b) => b.n - a.n), mx = W.length ? W[0].n : 1, dv = D && D.prevTot ? D.tot - D.prevTot : null, miss = D ? D.req.filter(x => !x.ok) : [];
    const men = wide ? (W.slice(0, 7).map(x => hmtBar({t: hmbSn(x.c), who: x.c, s: Array.from(x.a).slice(0, 2).map(toFa).join('، '), p: x.n / mx * 100, v: toFa(x.n), at: 'data-hmday="' + esc(X.dDate) + '"'})).join('') || '<p class="hmt-em">گزارش نیروی امروز هنوز نرسیده</p>') + (miss.length ? '<button type="button" class="hmt-ms" data-hmtgo="miss">' + I('warning') + '<span><b>' + toFa(miss.length) + ' نفر هنوز گزارش نداده‌اند</b><small>' + esc(miss.slice(0, 3).map(x => hmbSn(x.n)).join('، ') + (miss.length > 3 ? ' و دیگران' : '')) + '</small></span></button>' : '') : '';
    const G = (hmtSf(() => window.glHeroPics(), []) || []).filter(x => x.src !== 'pj').slice(0, hmbMob() ? 4 : 6), ph = G.length ? '<div class="hmt-ph" data-fvtitle="عکس‌های کارگاه" data-fvl="' + esc(G.map(x => x.a.full || x.a.url || '').join('\n')) + '">' + G.map((x, i) => '<button type="button" data-fv="' + i + '" title="' + esc(toFa([x.t, x.fl].filter(Boolean).join('، '))) + '">' + wsImgFull(x.a) + '<span>' + esc(toFa(x.fl || x.t || '')) + '</span></button>').join('') + '</div>' : '';
    const chart = wide && hmDashOk() && !OFF.has('hr') ? hmtSf(() => { const d = hdbData(); return d && d.days.length ? hdbArea(d) : ''; }, '') : '';
    return hmtGrid(hmtPn('برنامهٔ امروز', P.length ? toFa(P.length) + ' مورد' : '', plan) + hmtPn('کارهای در جریان', toFa(R.length) + ' کار', run, {go: R.length > 6 && tabOk('tasks') ? 'data-hm="tasks"' : ''}) + (chart ? '<section class="hmt-pn ch">' + chart + '</section>' : ''),
      hmtPn('نفرات', D && D.has ? [toFa(D.tot) + ' نفر', dv ? toFa(Math.abs(dv)) + ' نفر ' + (dv > 0 ? 'بیشتر' : 'کمتر') + ' از روز قبل' : ''].filter(Boolean).join('، ') : '', men, {go: wide && D && D.has ? 'data-hmday="' + esc(X.dDate) + '"' : ''}) + hmtPn('آخرین عکس‌ها', '', ph) + hmtHse() + (OFF.has('pr') ? '' : hmtBuy())); }
  /* ایمنی: روزهای بی‌حادثه، رخدادهای این ماه، و اقدام و مجوزهای باز */
  function hmtHse(){
    if(!hmSite() || !(hmCan('write.hse') || hmCan('rep.hse')) || !hseState.t) return ''; const L = hseState.list || [], ag = r => daysSince(normDate(r.date) || r.date), li = L.filter(r => r.type === 'inc').map(ag).filter(d => d != null && d >= 0).sort((a, b) => a - b)[0], ym = toEn(todayShamsi()).slice(0, 7), M = L.filter(r => toEn(normDate(r.date) || '').slice(0, 7) === ym);
    const op = L.filter(r => r.aSt === 'open').map(r => ({r, d: r.aDue ? daysSince(r.aDue) : null})).sort((a, b) => (b.d == null ? -99 : b.d) - (a.d == null ? -99 : a.d)), pw = fxC.has(REGS.ptw.kind) ? regList('ptw').filter(x => x.o.st === 'req').length : 0, mo = HSE_TYPES.map(([k, t]) => { const n = M.filter(r => (r.type || 'inc') === k).length; return n ? toFa(n) + ' ' + t : ''; }).filter(Boolean).join('، ');
    return hmtPn('ایمنی', li == null ? 'حادثه‌ای ثبت نشده' : li ? toFa(li) + ' روز بی‌حادثه' : 'امروز حادثه ثبت شده', op.slice(0, 4).map(({r, d}) => '<button type="button" class="hmt-rw" data-hmtadm="hse|' + esc(r.code) + '">' + dqlPic(r.ctr || r.aOwn) + '<span><b>' + esc(toFa(String(r.action || r.desc || hseTypeT(r.type)).replace(/\s+/g, ' ').slice(0, 90))) + '</b><small><i>' + esc([hseTypeT(r.type), toFa(r.zone || '')].filter(Boolean).join('، ')) + '</i></small></span>' + (d == null ? '' : '<em class="hmt-du ' + (d > 0 ? 'r' : d > -3 ? 'w' : '') + '">' + dqlLeft(-d) + '</em>') + '</button>').join('')
      + '<p class="hmt-nt">' + [mo ? 'این ماه: ' + mo : 'این ماه رخدادی ثبت نشده', op.length > 4 ? toFa(op.length) + ' اقدام باز' : op.length ? '' : 'اقدام بازی نمانده', pw ? '<button type="button" data-regopen="ptw">' + toFa(pw) + ' مجوز کار منتظر</button>' : ''].filter(Boolean).join('<i></i>') + '</p>', {go: 'data-hmtadm="hse|"'}); }
  function hmtBuy(){
    if(!hmCan('write.prc') || !hmMod('prc') || !prcState.t) return ''; const L = (prcState.list || []).map(q => ({q, op: (q.items || []).filter(prIsOpen)})).filter(x => x.op.length).map(x => Object.assign(x, {d: Math.max(...x.op.map(i => prAge(x.q, i))), hot: x.op.some(i => prHot(x.q, i))})).sort((a, b) => b.hot - a.hot || b.d - a.d);
    return hmtPn('خریدهای باز', L.length ? toFa(L.length) + ' درخواست' : '', L.slice(0, 4).map(({q, op, d, hot}) => { const i = op[0], nm = String(i.d || i.n || i.name || 'درخواست خرید').trim(); return '<button type="button" class="hmt-rw" data-hmtadm="prc|' + esc(q.code) + '">' + dqlPic(q.requester || q.by) + '<span><b>' + esc(toFa(nm + (op.length > 1 ? ' و ' + (op.length - 1) + ' قلم دیگر' : ''))) + '</b><small><i>' + esc(i.st || '') + '</i></small></span><em class="hmt-du ' + (hot ? 'r' : d > PR_WARN() ? 'w' : '') + '">' + (d ? tqDurS(d) : 'تازه') + '</em></button>'; }).join(''), {go: 'data-hm="prcList"'}); }

  /* ====== پروژه ====== */
  let hmtCurveM = null;
  function hmtCurve(){ if(!hmG.tasks()) return null; const L = hmtExec(); if(hmtCurveM && hmtCurveM.L === L) return hmtCurveM.C; hmtCurveM = {L, C: L.length > 1 ? hmtSf(() => pcCurve(L, gtD0(new Date())), null) : null}; return hmtCurveM.C; }
  /* نقطه‌های مهم: از برنامهٔ زمان‌بندی (مسیر بحرانی)، وگرنه پایان هر دسته کار؛ و پایان خود پروژه */
  function hmtKeys(){
    const t = todayShamsi(), pj = hmtSf(() => pjCur(), {}) || {}, L = []; hmtSf(() => tkPlanLoad().then(() => { if(!hmtKeys.at && (TKP.A || []).length){ hmtKeys.at = 1; homeSoon(); } }));
    const A = (TKP.A || []).filter(a => a[7] && a[4] < 100 && a[3]); if(A.length) A.forEach(a => L.push({t: a[1], d: normDate(a[3]), p: a[4], at: 'data-schact="' + esc(a[0]) + '"'}));
    else{ const M = new Map(); hmtExec().forEach(x => { if(!x.cat) return; const o = M.get(x.cat) || {c: x.cat, e: x.e, p: 0, n: 0}; if(x.e > o.e) o.e = x.e; o.p += x.p; o.n++; M.set(x.cat, o); }); M.forEach(o => { const p = o.p / o.n; if(p < 100) L.push({t: 'پایان ' + o.c, d: hmtDay(o.e), p, at: 'data-hm="tasks"'}); }); }
    L.forEach(x => { x.n = faDiff(t, x.d); }); const K = L.filter(x => x.n != null).sort((a, b) => a.n - b.n), late = K.filter(x => x.n < 0).slice(-2), nx = K.filter(x => x.n >= 0).slice(0, 5 - late.length), O = late.concat(nx);
    const e = normDate(pj.end || ''); if(e) O.push({t: 'پایان پروژه', d: e, n: faDiff(t, e), end: 1, at: 'data-pjopen="1"'}); return O; }
  function hmtProj(){
    const OFF = dashOffSet(), pj = hmtSf(() => pjCur(), {}) || {}, C = OFF.has('pg') ? null : hmtCurve(), mgr = hmDashOk();
    const s = pj.start && faToDate(normDate(pj.start)), e = pj.end && faToDate(normDate(pj.end)), el = s ? Math.max(0, Math.round((Date.now() - s) / 864e5)) : null, tot = s && e && e > s ? Math.round((e - s) / 864e5) : null;
    const time = tot ? '<button type="button" class="hmt-tm" data-pjopen="1" title="معرفی پروژه"><span><b>' + faDur(Math.min(el, tot)) + '</b> از ' + faDur(tot) + '</span><u style="--p:' + Math.min(100, el / tot * 100).toFixed(1) + '%"></u><span>' + (tot >= el ? '<b>' + faDur(tot - el) + '</b> مانده' : '<b>' + faDur(el - tot) + '</b> پس از موعد') + '</span></button>' : '';
    const cv = C ? pcSvg(C, gtD0(new Date()), hmbMob() ? 360 : 0) : '', lg = C ? '<small><i class="l1"></i>انجام‌شده ' + toFa(Math.round(C.acT)) + '٪</small><small><i class="l2"></i>برنامه ' + toFa(Math.round(C.plT)) + '٪</small>' : '';
    const sk = hmG.tasks() && !OFF.has('pg') ? hmtSf(() => pgSkills().map(x => ({x, p: pgSkillPct(x)})).sort((a, b) => b.p - a.p), []) : [], skN = x => typeof x === 'string' ? x : x.s || x.t || x.name || '';
    const skH = sk.slice(0, 8).map(o => '<div class="hmt-sk"><span>' + esc(skN(o.x)) + '</span><u style="--p:' + Math.min(100, o.p).toFixed(1) + '%"></u><em>' + toFa(Math.round(o.p)) + '٪</em></div>').join('');
    const cr = hmG.docs() && !OFF.has('dc') ? hmtSf(() => (adminAll || []).filter(a => a && a.row && a.kind !== 'minute' && !admCancelled(a.row) && admCardHot(a.kind, a.row)).map(a => ({a, I: dqlInfo(a.kind, a.row)})).filter(x => !x.I.done).sort((x, y) => (x.I.left == null ? 0 : x.I.left) - (y.I.left == null ? 0 : y.I.left)), []) : [];
    const crH = cr.slice(0, 5).map(({a, I}) => { const T = dqlTitle(a.kind, a.row), w = I.who[0] || T.party; return '<button type="button" class="hmt-rw" data-hmtadm="' + a.kind + '|' + esc(pick(a.row, AD.id) || '') + '">' + dqlPic(T.party || w) + '<span><b>' + esc(toFa(T.t)) + '</b><small><span class="hmt-kd ' + hcOf(a.kind) + '">' + secI(a.kind) + (a.kind === 'design' ? 'نقشه' : KIND_LABEL[a.kind]) + '</span><i>' + esc(I.who[0] ? 'نزد ' + hmbSn(I.who[0]) : hmbSn(T.party)) + '</i></small></span><em class="hmt-du r">' + (I.left != null && I.left < 0 ? dqlLeft(I.left) : 'بحرانی') + '</em></button>'; }).join('');
    const K = hmG.tasks() && !OFF.has('pg') ? hmtSf(hmtKeys, []) : [], ms = K.map(x => { const p = faParts(x.d); return '<button type="button" class="' + (x.n < 0 ? 'r' : x.n < 14 ? 'w' : '') + '" ' + x.at + '><i></i><span><b>' + esc(toFa(x.t)) + '</b><small>' + (p ? toFa(p[2]) + ' ' + FA_MONTHS[p[1] - 1] + ' ' + toFa(p[0]) : '') + (x.p > 0 ? '، ' + toFa(Math.round(x.p)) + '٪ انجام شده' : '') + '</small></span><em class="hmt-du ' + (x.n < 0 ? 'r' : x.n < 14 ? 'w' : '') + '">' + (x.n < 0 ? tqDurS(-x.n) + ' گذشته' : x.n ? tqDurS(x.n) + ' مانده' : 'امروز') + '</em></button>'; }).join('');
    const D = hmG.fin() && mgr && !OFF.has('fn') ? hdbDebt() : null, F1 = hmG.docs() && mgr && !OFF.has('fl') ? hdbFunnel() : null;
    const h = hmtGrid(hmtPn('پیشرفت', lg, cv ? cv + time : time, {c: 'pg'}) + (D ? hmtPn('طلب پیمانکاران', esc(arToman(D.left)) + ' تومان مانده', D.h, {go: 'data-rcopen="1"'}) : '') + (F1 ? hmtPn('گردش صورت وضعیت‌ها', toFa(F1.n) + ' صورت وضعیت', F1.h, {go: 'data-hzgo="adm:statement"'}) : ''),
      hmtPn('نقطه‌های مهم برنامه', '', ms ? '<div class="hmt-ks">' + ms + '</div>' : '') + hmtPn('سندهای بحرانی', cr.length ? toFa(cr.length) + ' سند' : '', crH, {go: cr.length > 5 ? 'data-hm="admin"' : ''}) + hmtPn('پیشرفت رشته‌ها', '', skH), 'w');
    return h || (hmt.ctx.tk ? '<p class="hmt-em big">هنوز برنامه یا سندی برای نشان دادن ثبت نشده است.</p>' : hmSkel(3)); }

  /* ====== تیم ====== */
  /* آخرین کار ثبت‌شدهٔ هر نفر: درصد پیشرفت، گردش سند، یا گزارش روزانه */
  let hmtLastM = null;
  function hmtLast(){
    if(hmtLastM && hmtLastM.at === homeAt && Date.now() - hmtLastM.t < 60000) return hmtLastM.M; const M = new Map(), put = (n, d, t, ms) => { const k = nameKey(n || ''), y = normDate(d || ''); if(!k || !y) return; const w = dayKey(y), o = M.get(k); if(!o || w > o.w || (w === o.w && (ms || 0) > (o.ms || 0))) M.set(k, {w, d: y, t, ms}); };
    hmtSf(() => tpCache.forEach((L, id) => { const x = L[L.length - 1]; if(!x) return; const r = taskById(id); put(x.by, faDateOf(x.date), 'پیشرفت «' + (r ? pick(r, T.title) : 'فعالیت') + '» را ' + toFa(x.p) + '٪ ثبت کرد', +x.at || Date.parse(x.at) || 0); }));
    (adminAll || []).forEach(a => hmtSf(() => { if(HMB_DOC.indexOf(a.kind) === -1) return; const L = stageLogOf(a.row).filter(e => e && e.by), e = L[L.length - 1]; if(e) put(e.by, e.date || e.d, (a.kind === 'design' ? 'نقشهٔ ' : KIND_LABEL[a.kind] + ' ') + (scdOf(a.kind, a.row) ? 'محرمانه' : '«' + dqlTitle(a.kind, a.row).t + '»') + (e.to ? '، ' + e.to : ' را به‌روز کرد')); }));
    hmtLastM = {at: homeAt, t: Date.now(), M}; return M; }
  function hmtTeamHtml(){
    const A = hmtTeam(); if(!A.length) return '<p class="hmt-em big">در چارت پروژه کسی زیرمجموعهٔ شما نیست.</p>'; const S = A.some(x => x.rep === 'ok' || x.rep === 'no'), L = hmt.miss ? A.filter(x => x.rep === 'no') : A.slice().sort((a, b) => b.late - a.late || b.open - a.open), mx = Math.max(1, ...A.map(x => x.open)), M = hmtLast(), no = A.filter(x => x.rep === 'no').length;
    const REP = {ok: ['g', 'گزارش امروز را داد'], no: ['r', 'گزارش امروز نرسیده'], lv: ['', 'در مرخصی'], ex: ['', 'امروز معاف از گزارش']}, sg = (v, t, n) => '<button type="button" class="' + (hmt.miss === v ? 'on' : '') + '" data-hmtms="' + (v ? 1 : '') + '" aria-pressed="' + (hmt.miss === v) + '">' + t + (n ? '<em>' + toFa(n) + '</em>' : '') + '</button>';
    const row = x => { const l = M.get(nameKey(x.n)), d = l ? daysSince(l.d) : null, w = d == null ? '' : d <= 0 ? 'امروز' : d === 1 ? 'دیروز' : faDur(d).split(' و ')[0] + ' پیش', r = REP[x.rep];
      return '<div class="hmt-tr"><button type="button" class="hmt-nm" data-hrprof="' + esc(x.n) + '">' + dqlPic(x.n) + '<span><b>' + esc(hmbSn(x.n)) + '</b><small>' + esc(x.rl || 'بی‌سمت') + '</small></span></button>'
        + '<span class="hmt-la' + (l ? '' : ' no') + '">' + (l ? '<b title="' + esc(toFa(l.t)) + '">' + esc(toFa(l.t)) + '</b>' : '<b class="z">کاری ثبت نکرده</b>') + '<small>' + [w, r ? '<i class="' + r[0] + '">' + r[1] + '</i>' : ''].filter(Boolean).join('، ') + '</small></span>'
        + '<span class="hmt-bo"><u style="--p:' + (x.open ? Math.max(3, x.open / mx * 100) : 0).toFixed(1) + '%;--q:' + (x.open ? x.late / x.open * 100 : 0).toFixed(1) + '%"></u><em>' + (x.open ? toFa(x.open) + ' باز' : 'کار بازی ندارد') + (x.late ? '<i>، ' + toFa(x.late) + ' دیر</i>' : '') + '</em></span>'
        + (x.late || x.rep === 'no' ? '<button type="button" class="hmt-b" data-nudge-to="' + esc(x.n) + '" data-nudge-kind="general" data-nudge-id="" data-nudge-title="' + (x.rep === 'no' ? 'گزارش امروز' : 'کارهای عقب از موعد') + '">یادآوری</button>' : '<button type="button" class="hmt-b" data-hrprof="' + esc(x.n) + '">دیدن کارها</button>') + '</div>'; };
    return (S && no ? '<div class="hmt-tf"><span class="hmt-sg">' + sg(false, 'همه', A.length) + sg(true, 'گزارش نداده', no) + '</span></div>' : '') + '<section class="hmt-pn te"><div class="hmt-tr hd"><span>نفر</span><span>آخرین کار</span><span>کارهای باز</span><span></span></div>' + (L.map(row).join('') || '<p class="hmt-em">همه گزارش داده‌اند</p>') + '</section>'; }

  /* ---- ساختن و کلیک ---- */
  const hmtGrid = (a, b, c) => a && b ? '<div class="hmt-g' + (c ? ' ' + c : '') + '"><div>' + a + '</div><div>' + b + '</div><div class="hdb-tt" hidden></div></div>' : a || b ? '<div class="hmt-g one"><div>' + a + b + '</div><div class="hdb-tt" hidden></div></div>' : '';
  const HMT_B = {kart: () => hmbHtml(), site: hmtSite, band: hmtProj, team: hmtTeamHtml};
  /* X: بلوک‌های دیگر چیدمان (شرکت من، فضای تیم، میز طراحی…) به ترتیب انتخابی؛ همراه «کارهای من»، پیش یا پس از تخته */
  function hmtHtml(LO, X){
    const T = hmtTabs(LO); if(T.indexOf(hmt.tab) === -1) hmt.tab = T[0]; const k = hmt.tab, home = T.indexOf('kart') === -1 ? T[0] : 'kart', at = LO.indexOf(home), ex = (f) => k !== home ? '' : LO.filter((b, i) => !HMT_T[b] && f(i)).map(b => X[b] ? hmtSf(X[b], '') : '').join('');
    return '<div class="hmt">' + hmtTop(k, T) + '<div class="hmt-bd" data-hmtk="' + k + '">' + ex(i => i < at) + (hmtSf(HMT_B[k], '') || '') + ex(i => i > at) + '</div></div>'; }
  /* فقط همین صفحه با همان آمار؛ mo: حرکت ورود زبانهٔ تازه */
  function hmtPaint(mo){ const box = document.getElementById('homeView'); if(!box || !hmt.html) return; uiPaint(box, hmt.html()); if(mo) moIn(box.querySelector('.hmt-bd'), mo); }
  window.hmtOpen = (k, miss) => { hmt.miss = !!miss; hmt.tab = hmt.frc = k; switchTab('home'); if(hmt.html){ hmtPaint('up'); scrollTo({top: 0}); } };
  function hmtClick(e){
    if(hmbClick(e)) return true; let b; const q = s => e.target.closest(s), back = () => pushNavBack('خانه', () => switchTab('home'));
    if((b = q('[data-hmt]'))){ if(hmt.tab !== b.dataset.hmt){ hmt.tab = b.dataset.hmt; hmt.miss = false; hmtPaint('up'); const t = document.querySelector('#homeView [data-hmt="' + hmt.tab + '"]'); if(t) t.scrollIntoView({block: 'nearest', inline: 'nearest'}); } return true; }
    if((b = q('[data-hmtms]'))){ hmt.miss = !!b.dataset.hmtms; hmtPaint(); return true; }
    if((b = q('[data-hmtreg]'))){ const [k, id] = b.dataset.hmtreg.split('|'); back(); window.regGo(k, id); return true; }
    if((b = q('[data-hmtadm]'))){ const [k, id] = b.dataset.hmtadm.split('|'); if(HMB_DOC.indexOf(k) !== -1 && id && hmtSf(() => ckdOpen(k, id), false)) return true; back(); gotoAdminItem(k, id); return true; }
    if((b = q('[data-hmtgo]'))){ const g = b.dataset.hmtgo; if(g === 'find') document.getElementById('spBtn').click(); else if(g === 'add') homeAddQuick(); else if(g === 'view') switchTab('view'); else if(g === 'miss') window.hmtOpen('team', 1); return true; }
    return false; }
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-tmopen]'); if(!t) return; e.preventDefault(); e.stopPropagation(); window.hmtOpen('team', t.dataset.tmopen === 'miss'); }, true);
