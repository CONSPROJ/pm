  /* ====== فهرست اسناد: نوار مرحله‌ها، ردیف و پنل بازشو ======
     هر دسته یک شبکهٔ ثابت دارد (css/691-doc-list.css) که سرستون و همهٔ ردیف‌ها از آن می‌آیند؛ پس ستون‌ها همیشه زیر هم‌اند.
     قاعدهٔ مرحله و مسیر: lib/doc-row.mjs · مسیر کامل سند: doc-card-data.js · گروه‌بندی و فیلتر: list-render.js */
  const DQL_NO = {statement: 'sNo', contract: 'cNo', letter: 'lNo', design: 'dNo', minute: 'mIdx'};
  const dqlShort = n => String(n || '').trim().replace(/^(آقای|خانم|مهندس|دکتر|شرکت|پیمانکار(?=\s+\S{3}))\s+/, '');
  /* مبلغ به میلیون تومان تا در یک ستون با هم مقایسه شود؛ از صد میلیارد به بالا میلیارد */
  function dqlMoney(n){ const t = Math.round((+n || 0) / 10); if(!t) return ''; const s = v => toFa(v.toLocaleString('en-US'));
    return t >= 1e11 ? s(Math.round(t / 1e8) / 10) + ' میلیارد' : t >= 1e6 ? s(t >= 1e7 ? Math.round(t / 1e6) : Math.round(t / 1e5) / 10) + ' میلیون' : s(t); }

  /* ---- خلاصهٔ هر سند: مرحله، دست چه کسی، مهلت، مبلغ. در یک دور ساختن فهرست فقط یک بار حساب می‌شود ---- */
  let dqlMemo = null;
  function dqlInfo(k, r){
    if(!dqlMemo){ dqlMemo = new Map(); setTimeout(() => { dqlMemo = null; }, 0); }
    let I = dqlMemo.get(r); if(!I){ I = dqlInfoOf(k, r); dqlMemo.set(r, I); } return I; }
  /* own: فقط خود همین ردیف؛ وگرنه وضعیت قرارداد از آخرین الحاقیه‌اش می‌آید */
  function dqlInfoOf(k, r0, own1){
    const r = own1 ? r0 : ckT(() => admEff(k, r0), r0), cx = ckT(() => admCancelled(r), false), own = ckdOwn(k, r), me = activeUserName(), I = {k, cx, own, who: [], left: null, amt: 0, paid: 0, stage: '', done: false, ext: ''};
    if(k === 'statement' || k === 'contract'){
      I.rv = String(ckT(() => effectiveReview(r), '') || '') || RV_DRAFT; I.E = k === 'contract' ? ckT(() => ctrEndState(r0), null) : null;
      I.stage = rowStage(k, I.rv, {cancelled: cx, paid: k === 'statement' && isPaid(r), ended: !!(I.E && I.E.done) || k === 'contract' && ckT(() => admFinishedCt(r), false)});
      I.amt = k === 'statement' ? moneyNum(pick(r0, AD.sAmount)) || 0 : ckT(() => ctTotalAmt(r0).total, 0) || moneyNum(pick(r0, AD.cAmount)) || 0; I.paid = k === 'statement' ? ckT(() => paidOf(r0), 0) : moneyNum(pick(r0, AD.cPaid)) || 0;
      I.done = cx || I.stage === 'done' || I.stage === 'end' || I.stage === 'run';
      const xh = ckT(() => admExtHolder(k, r), ''); I.ext = xh; if(!I.done) I.who = xh ? aprAt(k, r, xh === 'کارفرما' ? 'c' : 'p', xh === 'کارفرما' ? ckdEmp() : xh) : ckT(() => dueHolders(k, r), []);
    }else if(k === 'design'){
      const st = ckT(() => dsStOf(r), ''), H = ckT(() => dsHolderNow(r), null), fin = ckT(() => dsDone(st), false); I.st = st; I.H = H;
      I.stage = drawingStage(st, {side: H && H.side, final: fin, bad: st === 'نیاز به اصلاح' || st === 'رد شده'}); I.done = cx || fin; if(H && H.side !== 'in') I.ext = H.at || (dsSideOf(H.side) || {}).t || '';
      if(!I.done) I.who = I.stage === 'fix' && !(H && H.at) ? [String(pick(r, AD.dParty) || own || '')] : I.ext ? H.at ? [I.ext] : aprAt(k, r, H.side, H.side === 'emp' ? ckdEmp() : I.ext) : [(H && H.at) || own];
    }else if(k === 'minute'){ I.done = ckT(() => mnDone(r), false); I.who = I.done ? [] : [String(pick(r, AD.mOwner) || own || '')]; }
    else{ I.done = cx || String(pick(r, AD.lNotify) || '') === 'برون‌سازمانی' || ckT(() => admDoneState(k, r).cls === 'ok', false); if(!I.done) I.who = [own]; }
    I.who = I.who.map(n => String(n || '').trim()).filter(Boolean);
    if(k === 'minute'){ const d = daysSince(pick(r, AD.mDate)); I.left = I.done || d == null ? null : -d; I.stage = minuteStage(I.done, I.left); }
    else if(I.E && I.stage === 'run') I.left = I.E.over ? -I.E.over : I.E.left;
    else if(!I.done) I.left = ckT(() => stageDueOf(k, r).left, null);
    /* بی‌موعد ثبت‌شده: مهلت خود مرحله، همان که مسیر سند قرمز یا سبز نشان می‌دهد */
    if(k === 'statement' || k === 'contract'){ I.R = ckT(() => ckdRtDoc(k, r), []); const w = I.done ? null : I.R.find(x => x.st === 'now'); if(I.left == null && w && w.lim != null && w.days != null) I.left = w.lim - w.days; }
    const mk = nameKey(me), co = nameKey(ckT(() => extPartyOf(me), '') || ''); I.mine = !I.done && (I.who.some(n => { const x = nameKey(n); return x === mk || (co && x === co); }) || (I.rv === 'بررسی کارفرما' && ckT(() => avaSide(me), '') === 'emp'));
    /* بحرانی: همان قاعدهٔ فیلتر «بحرانی» و کارت سند (admCardHot)؛ why علتش است */
    if(!own1){ I.hot = !cx && aqOk({kind: k, row: r0}, 'hot'); if(I.hot) I.why = ckT(() => admCardAlert(k, r), ''); }
    I.turn = rowTurn(I); return I;
  }

  /* ---- نوار مرحله‌ها و «نزد چه کسی مانده» بالای فهرست ---- */
  const dqlOk = x => AQ.sk !== x.kind || !(AQ.sg || AQ.who) || (() => { const I = dqlInfo(x.kind, x.row); return !dhOld(x) && (!AQ.sg || I.stage === AQ.sg) && (!AQ.who || I.who.some(n => nameKey(n) === nameKey(AQ.who))); })();
  const dqlOn = cat => AQ.sk === cat && !!(AQ.sg || AQ.who);
  /* رنگ و نشان هر مرحله؛ رنگ‌ها همان رنگ ستون «وضعیت» */
  const DQL_SG = {td: 'n', i: 'i', p: 'p', c: 'c', pay: 'k', rv: 'i', run: 'g', end: 'n', in: 'i', cons: 'k', emp: 'c', fix: 'r', ok: 'g', late: 'r', week: 'p', later: 'i', done: 'g'};
  const DQL_SI = {td: 'pencil-simple', i: 'users', p: 'hard-hat', c: 'user', pay: 'wallet', rv: 'clipboard-check', run: 'clock', end: 'check', in: 'pencil-simple', cons: 'compass', emp: 'user', fix: 'x', ok: 'check', late: 'warning', week: 'calendar-blank', later: 'clock', done: 'check'};
  function dqlTopHtml(cat, L){
    const S = ROW_STAGES[cat], N = L.map(x => dqlInfo(x.kind, x.row)); if(!N.length) return '';
    const money = cat === 'statement' || cat === 'contract', on = AQ.sk === cat, sub = money || N.some(I => I.left != null && I.left < 0 && !I.done);
    const strip = !S ? '' : '<div class="dql-sp" role="group" aria-label="مرحله‌ها">' + S.map(([sg, t]) => { const G = N.filter(I => I.stage === sg), late = sg === 'end' || sg === 'done' || sg === 'ok' ? 0 : G.filter(I => I.left != null && I.left < 0).length, sum = money ? G.reduce((a, I) => a + I.amt, 0) : 0, act = on && AQ.sg === sg;
      return '<button type="button" class="dqt-' + DQL_SG[sg] + (act ? ' on' : '') + (G.length ? '' : ' z') + '" data-dqlsg="' + sg + '" aria-pressed="' + act + '"><i>' + icon(DQL_SI[sg]) + '</i><b>' + t + '<em>' + toFa(G.length) + '</em></b>' + (sub ? '<small>' + [sum ? '<span>' + esc(arToman(sum)) + '</span>' : '', late ? '<span class="r">' + toFa(late) + ' گذشته</span>' : ''].filter(Boolean).join('') + '</small>' : '') + '</button>'; }).join('') + '</div>';
    /* هر نام یک بار؛ گذشته‌دارها اول */
    const W = new Map(); N.forEach(I => { const n = I.who[0]; if(!n) return; const w = W.get(nameKey(n)) || {n, c: 0, l: 0}; w.c++; if(I.left != null && I.left < 0) w.l++; W.set(nameKey(n), w); });
    const H = Array.from(W.values()).sort((a, b) => b.l - a.l || b.c - a.c), top = H.slice(0, 8), cur = on && AQ.who && H.find(w => nameKey(w.n) === nameKey(AQ.who)); if(cur && !top.includes(cur)) top.splice(-1, 1, cur);
    const hot = N.filter(I => I.hot).length, hb = cat !== 'minute' && (hot || AQ.f === 'hot') ? '<button type="button" class="cr' + (AQ.f === 'hot' ? ' on' : '') + '" data-aqf="' + (AQ.f === 'hot' ? '' : 'hot') + '" aria-pressed="' + (AQ.f === 'hot') + '" title="' + (AQ.f === 'hot' ? 'نمایش همه' : 'فقط سندهای بحرانی') + '">' + icon('warning') + 'بحرانی<em>' + toFa(hot) + '</em></button>' : '', who = H.length > 1 || cur;
    return strip + (who || hb ? '<div class="dql-ho" role="group" aria-label="نزد چه کسی مانده">' + hb + (who ? '<span>نزد چه کسی مانده</span>' : '') + (who ? top : []).map(w => { const act = on && nameKey(AQ.who || '') === nameKey(w.n); return '<button type="button" class="' + (act ? 'on' : '') + '" data-dqlwho="' + esc(w.n) + '" aria-pressed="' + act + '" title="' + esc(w.n) + '"><i class="dql-pic dql-av" data-pav="' + esc(w.n) + '">' + ctrAvaIn(w.n) + '</i>' + esc(dqlShort(w.n)) + '<em>' + toFa(w.c) + '</em>' + (w.l ? '<em class="r">' + toFa(w.l) + ' گذشته</em>' : '') + '</button>'; }).join('') + '</div>' : '');
  }
  function dqlTopPaint(cat, base){
    const q = document.getElementById('admQuick'); if(!q || !q.parentNode) return; let h = document.getElementById('dqlTop'); if(!h){ h = document.createElement('div'); h.id = 'dqlTop'; h.className = 'dql-top'; }
    if(h.nextElementSibling !== q) q.parentNode.insertBefore(h, q); uiPaint(h, cat ? dqlTopHtml(cat, admColl(base)) : ''); }

  /* ---- ردیف ---- */
  const dqlPic = (n, c) => '<i class="dql-pic dql-av' + (c ? ' ' + c : '') + '"' + (n ? ' data-pav="' + esc(n) + '" title="' + esc(n) + '">' + ctrAvaIn(n) : '>' + icon('user')) + '</i>';
  /* مسئول: کسی که سند الان دست اوست؛ اگر پیگیری‌اش با کس دیگری است، زیر نامش می‌آید */
  const dqlResp = x => { const n = x.I.who[0] || x.I.own; return dqlWho(n, x.I.who.length > 1 ? 'و ' + toFa(x.I.who.length - 1) + ' نفر دیگر' : x.I.own && nameKey(x.I.own) !== nameKey(n) ? 'پیگیری ' + esc(dqlShort(x.I.own).split(' ').pop()) : dqlRole(n)); };
  const dqlRole = n => { const t = n ? String(ckT(() => roleOf(n), '') || '').trim() : ''; return t && nameKey(t) !== nameKey(n) ? esc(t) : ''; };
  const dqlWho = (n, s) => '<span class="dql-w">' + (n ? dqlPic(n, 's') + '<span><b>' + esc(dqlShort(n)) + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' : '<span><small>' + (s || (s === '' ? '—' : 'مسئول ندارد')) + '</small></span>') + '</span>';
  /* وضعیت هر سند: [نام، رنگ]. رنگ هر طرف در همه‌جا یکی است: i داخلی، p پیمانکار، c کارفرما، k مشاور یا منتظر پرداخت، g تمام، r برگشت یا دیرکرد، n تنظیم */
  function dqlState(k, r, I){
    if(I.cx) return ['کنسل شده', 'n'];
    if(k === 'statement' || k === 'contract'){ const rv = String(I.rv).replace(/^تایید/, 'تأیید'); if(/^رد/.test(rv)) return [rv, 'r']; if(k === 'statement') return I.stage === 'done' ? ['پرداخت شده', 'g'] : I.stage === 'pay' ? ['منتظر پرداخت', 'k'] : [rv, {td: 'n', i: 'i', p: 'p', c: 'c'}[I.stage] || 'n'];
      const E = I.E; return I.stage === 'end' ? ['پایان‌یافته', 'g'] : I.stage === 'run' ? E && E.over > 0 ? ['منقضی', 'r'] : E && E.end ? ['در اجرا', 'g'] : [rv, 'g'] : [rv, /کارفرما/.test(rv) ? 'c' : /پیمانکار/.test(rv) ? 'p' : /داخلی/.test(rv) ? 'i' : 'n']; }
    if(k === 'design') return [I.st || 'بدون گردش', I.cx || !I.st ? 'n' : {ok: 'g', fix: 'r', emp: 'c', cons: 'k'}[I.stage] || 'i'];
    if(k === 'minute') return I.done ? ['انجام شد', 'g'] : I.stage === 'late' ? ['از موعد گذشته', 'r'] : ['باز', 'i'];
    const n = notifyLabel(String(pick(r, AD.lNotify) || '')); return [n || 'ثبت نشده', !n ? 'n' : I.done ? 'g' : 'i']; }
  /* زیر وضعیت: چند روز در همین مرحله است. مسیر کامل در پنل زیر ردیف است */
  function dqlStage(x){ const I = x.I, S = dqlState(x.k, x.r, I), w = I.done ? null : (I.R || []).find(y => y.st === 'now'), d = w && w.days, ad = x.k === 'contract' && !I.done ? cctAddV(ckT(() => admEff('contract', x.r), x.r)) : 0;
    return dqlSt(S[0], S[1], [ad ? 'الحاقیهٔ ' + toFa(ad) : '', d == null ? '' : d ? toFa(d) + ' روز' + (ad ? '' : ' در این مرحله') : 'از امروز'].filter(Boolean).join('، ')); }
  const dqlSpan = n => n >= 365 ? toFa(Math.floor(n / 365)) + ' سال' : n >= 60 ? toFa(Math.floor(n / 30)) + ' ماه' : toFa(n) + ' روز';
  const DQL_0 = '<small class="z0">—</small>';
  const dqlDate = (k, r) => String(ckT(() => admRowDate(k, r), '') || '').replace(/ ([۰-۹]{4})$/, (m, y) => y === toFa(toEn(todayShamsi()).slice(0, 4)) ? '' : '|' + y);
  const dqlDay = x => { const [d, y] = dqlDate(x.k, x.r).split('|'); return dqlTx(d) + (y ? '<small>' + y + '</small>' : ''); };
  const dqlLeft = l => l < 0 ? dqlSpan(-l) + ' گذشته' : l === 0 ? 'امروز' : dqlSpan(l) + ' مانده';
  const dqlDue = I => I.cx || I.left == null ? DQL_0 : '<b class="' + (I.left < 0 ? 'r' : I.left <= 2 ? 'w' : '') + '">' + dqlLeft(I.left) + '</b>';
  function dqlFiles(k, r, id){ const n = ckT(() => commentCount(k, id), 0); return '<span class="dql-fi">' + (admDlBtnHtml(k, r, 'dql-dl') || (n ? '' : '<span class="no" title="بی‌فایل">' + icon('paperclip') + '</span>')) + (n ? '<span class="cn" title="' + toFa(n) + ' نظر">' + icon('chat-circle') + toFa(n) + '</span>' : '') + '</span>'; }
  const dqlTag = (t, c, tip) => '<em' + (c ? ' class="' + c + '"' : '') + (tip ? ' title="' + esc(tip) + '"' : '') + '>' + t + '</em>';
  const dqlCode = v => { const t = String(v || '').trim(); return /[A-Za-z]/.test(t) ? '<bdi dir="ltr">' + esc(toEn(t)) + '</bdi>' : esc(noFa(t)); };

  /* رویژن جاری «از چند»، یا شمار الحاقیه. زدنش نسخه‌ها را روی خط زمان زیر همان ردیف باز می‌کند (doc-history.js) */
  function dqlVer(x){ const C = ckT(() => dhCount(x.k, x.r), null); if(!C) return DQL_0; const ct = x.k === 'contract', key = x.k + '¦' + x.id;
    if(ct && x.r && C.cur) return '<span class="dql-vn a">الحاقیهٔ ' + toFa(C.cur) + '</span>'; if(ct ? !C.n : C.cur === '' || C.n < 2 && x.k !== 'design') return DQL_0;
    const t = ct ? '<b>' + toFa(C.n) + '</b> الحاقیه' : 'Rev <b>' + esc(noFa(C.cur)) + '</b>' + (C.n > 1 ? ' از ' + toFa(C.n) : ''); return !ct && C.n < 2 ? '<span class="dql-vn">' + t + '</span>'
      : '<button type="button" class="dql-vn' + (ct ? ' a' : '') + '" data-dqv="' + esc(key) + '" aria-expanded="' + DQV_OP.has(key) + '" title="' + (ct ? toFa(C.n) + ' الحاقیه' : 'رویژن جاری ' + esc(noFa(C.cur)) + '، در مجموع ' + toFa(C.n) + ' رویژن') + '">' + t + icon('caret-down') + '</button>'; }
  const dqlTx = t => t ? '<span class="dql-tx" title="' + esc(t) + '">' + esc(t) + '</span>' : DQL_0;
  const dqlFloor = r => { const f = String(pick(r, AD.dFloor) || '').trim(); return f === 'ALL' ? 'کل ساختمان' : dqlRun(f.split(/\s*[،,]\s*/)); };
  /* طبقه‌های پشت سر هم کوتاه می‌شوند: «طبقهٔ ۶ تا ۹» */
  const dqlRun = L => { const N = L.map(Number); if(L.length > 2 && N.every((n, i) => Number.isInteger(n) && n > 0 && (!i || n === N[i - 1] + 1))) return 'طبقهٔ ' + N[0] + ' تا ' + N[N.length - 1]; return L.map(y => ckT(() => floorLabel(y), y) || y).join('، '); };
  /* ستون‌ها در همهٔ دسته‌ها یک نام، یک ترتیب و یک جا دارند: شماره، عنوان، ستون خاص همان دسته، پرداخت، نسخه، وضعیت، مسئول، تاریخ، مهلت، فایل.
     هر ستون: [نام، کلاس، محتوا(ردیف)، کلید ترتیب] ؛ سرستون هم از همین فهرست ساخته می‌شود. ستون‌های x1 در عرض کم پنهان می‌شوند */
  const DQL_WH = ['مسئول', 'c-wh', dqlResp], DQL_ST = ['وضعیت', 'c-st', x => dqlStage(x)], DQL_DT = ['تاریخ', 'c-dt x1', dqlDay, 'date'], DQL_DU = ['مهلت', 'c-du', x => dqlDue(x.I)], DQL_FI = ['فایل', 'c-fi', x => dqlFiles(x.k, x.r, x.id)];
  const dqlName = (x, a) => { const n = String(pick(x.r, a) || '').trim(); return dqlWho(n, dqlRole(n)); };
  const DQL_COLS = {
    statement: [['مبلغ (تومان)', 'c-am', x => { const q = ckT(() => stqOf(x.r), null); return dqlAmt(x.I.amt, q && q.over ? '<small class="r" title="متره ' + dqlMoney(q.meas) + ' تومان">' + toFa(q.pct) + '٪ بیش از متره</small>' : dqlShare(x.r, x.I)); }, 'amt'], ['پرداخت', 'c-py x1', x => dqlPc(x.I.stage === 'done' ? 100 : x.I.amt ? x.I.paid / x.I.amt * 100 : null, x.I.paid)], ['رویژن', 'c-vn', dqlVer], DQL_ST, DQL_WH, DQL_DT, DQL_DU, DQL_FI],
    contract: [['مبلغ (تومان)', 'c-am', x => dqlAmt(x.I.amt, ckT(() => { const T = ctTotalAmt(x.r); return T.n && T.add ? '<small>با الحاقیه‌ها</small>' : ''; }, '')), 'amt'], ['پرداخت', 'c-py x1', x => { const p = dqlPay(x.r, x.I); return dqlPc(p == null ? null : p / x.I.amt * 100, p); }], ['الحاقیه', 'c-vn', dqlVer], DQL_ST, DQL_WH, DQL_DT, ['مهلت', 'c-du', x => dqlTerm(x.r, x.I)], DQL_FI],
    letter: [['رونوشت', 'c-ex x1', x => { const cc = ckT(() => ltrCcOf(x.r), []).map(v => ckT(() => ccParse(v).label, v)); return cc.length ? '<span class="dql-tx" title="' + esc(cc.join('، ')) + '">' + esc(dqlShort(cc[0])) + (cc.length > 1 ? ' و ' + toFa(cc.length - 1) + ' نفر' : '') + '</span>' : DQL_0; }], DQL_ST, ['مسئول', 'c-wh', x => dqlWho(x.I.own, dqlRole(x.I.own))], DQL_DT, DQL_DU, DQL_FI],
    minute: [['پیگیری', 'c-ex x1', x => dqlTx(dqlShort(String(pick(x.r, AD.mFollow) || '')))], ['وضعیت', 'c-st', x => { const S = dqlState('minute', x.r, x.I); return dqlSt(S[0], S[1], x.I.done ? esc(ckDay(pick(x.r, AD.mDoneDate)) || '') : ''); }], ['مسئول', 'c-wh', x => dqlName(x, AD.mOwner)], DQL_DT, ['مهلت', 'c-du', x => x.I.done || x.I.left == null ? DQL_0 : dqlDue(x.I) + '<small>' + ckDay(pick(x.r, AD.mDate)) + '</small>'], DQL_FI],
    design: [['رشته', 'c-ex x1', x => dqlTx(String(pick(x.r, AD.dDisc) || '').trim())], ['رویژن', 'c-vn', dqlVer], DQL_ST, ['مسئول', 'c-wh', x => x.I.who.length ? dqlWho(x.I.who[0], x.I.H && x.I.H.days != null ? toFa(x.I.H.days) + ' روز نزد ایشان' : dqlRole(x.I.who[0])) : dqlWho(x.I.own, dqlRole(x.I.own) || '')], DQL_DT, DQL_DU, DQL_FI]
  };
  /* زیر هر سرستون، چکیدهٔ همان ستون در فهرستی که الان دیده می‌شود */
  function dqlSum(kind, rows){
    const L = rows.map(r => [r, dqlInfo(kind, r)]), O = L.filter(x => !x[1].done), uq = f => new Set(L.map(f).filter(Boolean).map(nameKey)).size, amt = L.reduce((a, x) => a + x[1].amt, 0), M = {no: toFa(L.length) + (kind === 'minute' ? ' بند' : kind === 'letter' ? ' نامه' : ' سند')};
    const pt = kind === 'minute' ? 0 : uq(x => String(admParty(kind, x[0]) || '').trim()), wh = uq(x => x[1].who[0] || x[1].own), late = O.filter(x => x[1].left != null && x[1].left < 0).length, nf = L.filter(x => !attachList(ckT(() => admFilesTxt(kind, x[0]), '')).length).length;
    if(pt > 1) M.nm = toFa(pt) + ' ' + {statement: 'پیمانکار', contract: 'طرف قرارداد', letter: 'طرف نامه', design: 'طراح'}[kind]; if(amt) M['c-am'] = 'جمع ' + dqlMoney(amt); if(O.length && kind !== 'letter') M['c-st'] = toFa(O.length) + ' باز'; if(wh > 1) M['c-wh'] = toFa(wh) + ' نفر'; if(late) M['c-du'] = '<i class="r">' + toFa(late) + ' گذشته</i>'; if(nf && nf < L.length) M['c-fi'] = toFa(nf) + ' بی‌فایل';
    if(kind === 'contract' || kind === 'design' || kind === 'statement'){ const n = L.filter(x => (ckT(() => dhCount(kind, x[0]), {}).n || 0) > (kind === 'contract' ? 0 : 1)).length; if(n) M['c-vn'] = toFa(n) + ' سند'; }
    return M; }
  /* درصد پرداخت با یک نوار باریک */
  const dqlPc = (p, n) => p == null || !n && p !== 100 ? DQL_0 : '<span class="dql-py' + (p > 100.5 ? ' r' : p >= 99.5 ? ' g' : '') + '"' + (n ? ' title="پرداخت‌شده ' + dqlMoney(n) + ' تومان"' : '') + '><b>' + ckPc(p < 10 ? p : Math.min(999, Math.round(p))) + '</b><i><u style="width:' + Math.min(100, p).toFixed(0) + '%"></u></i></span>';
  /* سهم این صورت وضعیت از مبلغ قرارداد خودش (با الحاقیه‌ها)؛ مبلغ قراردادها در هر دور یک بار خوانده می‌شود */
  let dqlCt = null;
  const dqlNoK = v => toEn(String(v || '')).replace(/\s+/g, '');
  function dqlShare(r, I){ const no = dqlNoK(pick(r, AD.sCno)); if(!no || !I.amt) return '';
    if(!dqlCt){ dqlCt = new Map(); setTimeout(() => { dqlCt = null; }, 0); (adminAll || []).forEach(x => { const k = x.kind === 'contract' && dqlNoK(pick(x.row, AD.cNo)); if(k && !dqlCt.has(k)) dqlCt.set(k, x.row); }); }
    const c = dqlCt.get(no), t = c ? dqlInfo('contract', c).amt : 0; return t ? '<small title="سهم این صورت وضعیت از مبلغ قرارداد">' + ckPc(Math.min(999, I.amt / t * 100)) + ' قرارداد</small>' : ''; }
  const dqlSt = (t, c, s) => '<span class="dql-st dqt-' + (c || 'n') + '"><b>' + esc(t) + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>';
  const dqlAmt = (n, s) => '<span class="dql-am"><b>' + (dqlMoney(n) || DQL_0) + '</b>' + (n && s || '') + '</span>';
  /* پایان کار: چند روز مانده یا گذشته، و تاریخ پایان */
  function dqlTerm(r, I){ const a = normDate(pick(r, AD.cStart) || '') || '', E = I.E, b = E && normDate(E.end) || normDate(pick(r, AD.cEnd) || '') || ''; if(!b) return DQL_0;
    const run = I.stage === 'run' && !I.cx, over = run && E && E.over > 0;
    return '<span class="dql-tm" title="' + esc((a ? 'از ' + ckDay(a) + ' ' : '') + 'تا ' + ckDay(b)) + '"><b class="' + (over ? 'r' : '') + '">' + (run && I.left != null ? dqlLeft(I.left) : ckDay(b)) + '</b>' + (run && I.left != null ? '<small>تا ' + ckDay(b) + '</small>' : '') + '</span>'; }
  /* از صورت وضعیت‌های همین قرارداد: چقدر از سقف پرداخت شده */
  function dqlPay(r, I){ const no = dqlNoK(pick(r, AD.cNo)); let pd = I.paid; if(no) (adminAll || []).forEach(x => { if(x.kind === 'statement' && dqlNoK(pick(x.row, AD.sCno)) === no) pd = (pd || 0) + (ckT(() => paidOf(x.row), 0) || 0); });
    return pd && I.amt ? pd : null; }
  function dqlTitle(k, r, I){
    const party = String(admParty(k, r) || '').trim(), S = [], v = a => String(pick(r, a) || '').trim(), loc = ckT(() => docLocOf(k, r), ''); let t = '';
    if(ckT(() => scdOf(k, r), false)) S.push(dqlTag('محرمانه', 'r'));
    if(k === 'statement'){ const n = v(AD.sName), rev = ckT(() => sRevRaw(r), ''), nm = n && n !== 'صورت وضعیت' ? noFa(n) : ''; t = nm || 'صورت وضعیت' + (v(AD.sNo) ? ' ' + noFa(v(AD.sNo)) : ''); if(party) S.push(esc(party)); if(v(AD.sType)) S.push(esc(v(AD.sType))); if(rev && rev !== '0') S.push(dqlTag('رویژن ' + esc(toFa(rev)), 'm')); }
    else if(k === 'contract'){ const a = v(AD.cAdd), T = ckT(() => ctTotalAmt(r), null); t = noFa(v(AD.cTitle)) || 'قرارداد'; if(party) S.push(esc(party)); if(a) S.push(dqlTag('الحاقیهٔ ' + esc(toFa(a)), 'm a')); else if(T && T.n && T.last && !T.self) S.push(dqlTag(toFa(T.n) + ' الحاقیه', 'm a')); if(ckT(() => ctIsInvoice(r), false)) S.push('فاکتور'); }
    else if(k === 'letter'){ const un = ckT(() => ltrUnread(r), false); t = noFa(v(AD.lSubject)) || 'نامه'; if(un) S.push(dqlTag('تازه', 'a')); S.push(ckT(() => ltrDirOf(r), '') === 'دریافتی' ? 'از ' + esc(party || 'فرستندهٔ نامشخص') : 'به ' + esc(party || 'گیرندهٔ نامشخص')); }
    else if(k === 'design'){ t = noFa(ckT(() => dsTitle(r), v(AD.dTitle))); if(party) S.push(esc(party)); if(v(AD.dType) && !t.includes(noFa(v(AD.dType)))) S.push(esc(v(AD.dType))); if(v(AD.dDisc)) S.push(dqlTag(esc(v(AD.dDisc)), 'm')); }
    else{ const s = v(AD.mSubject); t = noFa(ckT(() => mnTitleOf(r, 220), v(AD.mText))); if(s && s !== t && admGrpOf('minute') !== 'meet') S.push(esc(noFa(s))); }
    /* محل: طبقهٔ نقشه یا «طبقه و محل» سند؛ همیشه دیده می‌شود و نام طرف پیش از آن کوتاه می‌شود */
    const lc = [k === 'design' ? dqlFloor(r) : '', loc].filter(Boolean).join('، '); if(lc) S.splice(party && k !== 'letter' ? 1 : S.length, 0, dqlTag(icon('map-pin') + esc(toFa(lc)), 'lc', 'محل: ' + toFa(lc)));
    /* شماره، فقط برای گوشی که ستون شماره ندارد */
    const n = k === 'statement' ? v(AD.sNo) : k === 'minute' ? '' : v(AD[DQL_NO[k]]);
    return {t, party, sub: S, no: n ? (k === 'statement' ? 'شمارهٔ ' : '') + dqlCode(n) : ''}; }
  const dqlNo = (k, r) => { const n = String(pick(r, AD[DQL_NO[k]]) || '').trim(), dir = k === 'letter' ? ckT(() => ltrDirOf(r), '') : '', cn = k === 'statement' ? String(pick(r, AD.sCno) || '').trim() : '';
    return '<span class="dql-no" title="' + esc((k === 'letter' ? 'نامهٔ ' + dir + (n ? '، ' : '') : '') + (n ? 'شمارهٔ ' + noFa(n) : 'بی‌شماره')) + '">' + (k === 'letter' ? icon(dir === 'دریافتی' ? 'arrow-down-left' : 'arrow-up-right') : '') + '<span>' + (n ? '<b>' + dqlCode(n) + '</b>' : DQL_0) + (cn ? '<small title="شمارهٔ قرارداد">' + dqlCode(cn) + '</small>' : '') + '</span></span>'; };

  /* مهلت کنار شماره؛ فقط گوشی، برای دسته‌ای که جای ستون مهلتش مبلغ نشسته */
  const dqlPd = x => (x.k === 'statement' || x.k === 'contract') && !x.I.done && x.I.left != null ? '<span class="pd' + (x.I.left < 0 ? ' r' : x.I.left < 3 ? ' w' : '') + '">' + dqlLeft(x.I.left) + '</span>' : '';

  function admFastRow(kind, r){
    const id = String(pick(r, AD.id) || ''), I = dqlInfo(kind, r), T = dqlTitle(kind, r, I), x = {k: kind, id, r, I}, un = kind === 'letter' && ckT(() => ltrUnread(r), false), cr = I.hot && kind !== 'minute';   /* بند گذشته نشان «از موعد گذشته» را دارد */
    if(kind === 'statement' && !I.done) ckT(() => stqEnsure());
    return '<div class="dql k-' + kind + (kind === 'contract' && ckT(() => dhCount(kind, r).n && !cctAddV(r), 0) ? ' hv' : '') + (I.done ? ' done' : '') + (I.mine ? ' mine' : '') + (un ? ' unread' : '') + (I.hot ? ' crit' : '') + '" data-afr="' + esc(id) + '" data-id="' + esc(id) + '" data-afrkind="' + kind + '"><span class="dql-g">'
      + dqlNo(kind, r) + '<span class="dql-nm">' + (kind === 'minute' ? '' : dqlPic(T.party))
      + '<button type="button" class="dql-t" title="' + esc(T.t) + '"><b>' + esc(T.t) + '</b>' + (T.sub.length || T.no || cr ? '<small>' + (cr ? '<span class="cr">' + dqlTag(icon('warning') + 'بحرانی', '', I.why) + '</span>' : '') + dqlPd(x) + (T.no ? '<span class="pn">' + T.no + '</span>' : '') + T.sub.map(x => '<span>' + x + '</span>').join('') + '</small>' : '') + '</button></span>'
      + DQL_COLS[kind].map(c => '<span class="dql-c ' + c[1] + '" data-th="' + c[0] + '">' + ckT(() => c[2](x), '') + '</span>').join('')
      + '</span></div><div class="dql-x" data-afrbody="' + esc(id) + '"></div>' + dqvHtml(kind, r, id);
  }
  /* سرستون: همان شبکه و همان کلاس‌های ردیف؛ زدن «شماره»، «مبلغ» و «مهلت و تاریخ» ترتیب را عوض می‌کند */
  function dqlHead(kind, rows){
    const [by, dir] = String(admSortK(kind)).split('-'), M = rows && rows.length ? ckT(() => dqlSum(kind, rows), {}) : {}, sm = k => M[k] ? '<small>' + M[k] + '</small>' : '', so = (t, k) => '<button type="button" data-hsort="' + k + '"' + (by === k ? ' class="on" aria-sort="' + (dir === 'asc' ? 'ascending' : 'descending') + '"' : '') + '>' + t + (by === k ? icon(dir === 'asc' ? 'caret-up' : 'caret-down') : '') + '</button>';
    const nm = {statement: 'عنوان و پیمانکار', contract: 'عنوان و طرف قرارداد', letter: 'عنوان و طرف نامه', design: 'عنوان و طراح', minute: 'عنوان بند'}[kind];
    return '<div class="dql-hw"><div class="dql dql-hd k-' + kind + '"><span class="dql-g"><span class="dql-h1">' + (kind === 'minute' ? 'شماره' : so('شماره', 'no')) + sm('no') + '</span><span class="dql-h2">' + nm + sm('nm') + '</span>'
      + DQL_COLS[kind].map(c => '<span class="dql-c ' + c[1] + '">' + (c[3] ? so(c[0], c[3]) : c[0]) + sm(c[1].split(' ')[0]) + '</span>').join('') + '</span></div></div>'; }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.dql-hd [data-hsort]'); if(!b || !b.closest('#adminView')) return; e.preventDefault(); e.stopPropagation();
    const k = b.dataset.hsort, cat = admCat || 'statement', d0 = ADM_SORT_DEF[k] || 'desc', cur = admSortK(cat); admSortSet(cat, cur === k + '-' + d0 ? k + '-' + (d0 === 'asc' ? 'desc' : 'asc') : k + '-' + d0); ckT(() => window.__admBarPaint()); applyAdminFilters(); }, true);

  /* ---- گروه: یک سطر باریک با نام، شمار و جمع مبلغ؛ ردیف‌های زیرش فرورفتگی ندارند تا ستون‌ها نشکند ---- */
  /* سرتیتر مرحله همان رنگ نشان وضعیت ردیف‌هایش را دارد */
  const dqgTone = t => /^رد|اصلاح/.test(t) ? 'r' : /پرداخت/.test(t) ? 'k' : /پیمانکار/.test(t) ? 'p' : /کارفرما/.test(t) ? 'c' : /مشاور/.test(t) ? 'k' : /تنظیم/.test(t) ? 'n' : /داخلی/.test(t) ? 'i' : /^تایید|^تأیید|نهایی/.test(t) ? 'g' : '';
  function dqgHtml(kind, key, meta, list, inner, sub){
    const forced = !!(qAdmin || admFOn(kind)), flat = sub || forced || admView === 'fast' || admView === 'table', open = meta.shut && !forced ? admGrpOpen.get(key) === true : flat ? admGrpOpen.get(key) !== false : admGrpOpen.get(key) === true;
    const hot = list.filter(r => dqlInfo(kind, r).hot).length, sum = kind === 'statement' || kind === 'contract' ? list.reduce((a, r) => a + dqlInfo(kind, r).amt, 0) : 0;
    return '<div class="dqg' + (sub ? ' dqg-s' : '') + ' g-' + meta.c + (meta.c ? ' dqt-' + (sub && dqgTone(meta.t) || {info: 'i', off: 'n', ok: 'g', warn: 'p', bad: 'r', late: 'r'}[meta.c] || 'i') : '') + (open ? ' open' : '') + '" data-grp="' + esc(key) + '"><button type="button" class="dqg-h" aria-expanded="' + open + '">' + (meta.av ? dqlPic(meta.av, 's') : '')
      + '<span class="g-tx"><b>' + esc(meta.t) + '</b></span><span class="gn">' + toFa(list.length) + ' ' + (kind === 'minute' ? 'بند' : kind === 'letter' ? 'نامه' : 'سند') + '</span>' + (hot ? '<span class="gc">' + toFa(hot) + ' بحرانی</span>' : '') + (sum ? '<span class="gs">' + dqlMoney(sum) + ' تومان</span>' : '') + '<span class="grp-ar" aria-hidden="true">' + icon('caret-down') + '</span></button><div class="dqg-b">' + inner + '</div></div>'; }
  /* گروه‌بندی پیش‌فرض: اول کاری که دست خود کاربر است */
  function dqlTurnHtml(kind, rows, bodyHtml){
    const G = [['me', 'نوبت شما', 'info'], ['other', 'نزد دیگران', 'off'], ['run', 'در اجرا', 'ok'], ['done', kind === 'design' ? 'تأییدشده' : 'تمام‌شده', 'ok']].map(([k, t, c]) => ({k, t, c, L: rows.filter(r => dqlInfo(kind, r).turn === k)})).filter(g => g.L.length);
    return G.map(g => { const L = g.k === 'me' && !admManual(kind) ? byUrgency(g.L, r => dqlInfo(kind, r).left) : g.L;
      return dqgHtml(kind, kind + '|turn:' + g.k, {t: g.t, c: g.c, shut: g.k === 'done' && G.length > 1}, L, bodyHtml(L, kind + '|turn:' + g.k), false); }).join(''); }

  /* ---- پنل بازشوی زیر ردیف. همهٔ جزئیات سند همین‌جاست: حال و کار بعدی، نمودار گردش، رویژن‌ها یا الحاقیه‌ها، مبلغ و پرداخت، مشخصات، دسترسی، فایل، سند وابسته و نظر ---- */
  function dqlPanel(kind, row){
    const id = String(pick(row, AD.id) || ''), D = ckdData(kind + '¦' + id), money = kind === 'statement' || kind === 'contract', G = h => h ? '<div>' + h + '</div>' : '';
    const files = kind === 'design' ? ckdFiles(D) : ckT(() => fileSecHtml(pick(D.r, AD.link), {kind, id, canAdd: D.up, title: D.name}), ''), f = files ? '<div class="ckd-ft">' + files + '</div>' : '';
    const pay = kind === 'statement' ? ckdPaid(D, 4) + (D.ed && D.amt && !D.full ? '<div class="ckc-ac">' + ckBtn(D.paid ? 'پرداخت تازه' : 'ثبت پرداخت', ckdAt(D.paid ? 'paynew' : 'pay', D)) + '</div>' : '') + ckdPayNeed(D) : '';
    /* کارهای سند بالای پنل، هر کدام آیکن و نام؛ نظرات زیر همین نوار باز می‌شود */
    const tb = (ic, t, at, c) => '<button type="button" class="dql-tb' + (c || '') + '"' + at + '>' + icon(ic) + '<span>' + t + '</span></button>';
    const bar = '<div class="dql-ac">' + (D.ed ? tb('pencil-simple', 'ویرایش', ' data-dqlact="edit"') : '') + commentBarHtml(kind, id, D.name, {owner: D.own, party: D.party, noNudge: 1, noHist: 1, files: admFilesTxt(kind, D.r), shareBody: ckT(() => admShareText(kind, D.r, D.no, D.party), ''), noPanel: 1}) + tb('chats-circle', 'گفت‌وگو', ' data-umdisc="' + kind + '|' + esc(id) + '"') + tb('clock-counter-clockwise', 'تاریخچه', ' data-ckcgo="log"') + tb('identification-card', 'کارت کامل', ' data-dqlact="card"') + (D.ed ? tb('trash', 'حذف', ' data-dqlact="del"', ' x') : '') + '</div><div class="cm-panel" hidden data-cmp="' + kind + CM_SEP + esc(id) + '"></div>';
    return '<div class="dql-p k-' + kind + '" data-dqlp="' + esc(D.key) + '"><header class="dql-ph"><p class="dql-pt">' + esc(dqlTitle(kind, D.r, dqlInfo(kind, D.r)).t) + (D.no ? '<small>' + (kind === 'minute' ? 'بند ' : 'شمارهٔ ') + '<bdi>' + dqlCode(D.no) + '</bdi></small>' : '') + '</p>' + bar + '</header>' + ckT(() => { const I = dqlInfo(kind, row); return I.hot ? '<p class="dql-cy">' + icon('warning') + '<b>بحرانی</b>' + (I.why ? '<span>' + esc(I.why) + '</span>' : '') + '</p>' : ''; }, '') + ckdLead(D)
      + dhRoute(D) + dhTable(D)
      + '<div class="dql-p3">' + (money ? G(ckdMoney(D, 1) + pay) : G(ckdNote(D) + ckdLast(D) || ckdSeen(D))) + G(ckdSpec(D) + (money || ckdNote(D) || ckdLast(D) ? ckdSeen(D) : '')) + G(f + ckdRelH(D, 4) + (money ? ckdNote(D) + ckdLast(D) : '')) + '</div>'
      + '</div>'; }
  document.addEventListener('click', e => { if(!e.target.closest) return; const P = e.target.closest('.dql-p, .dqv');
    if(P){ const D = () => ckdData(P.dataset.dqlp), a = e.target.closest('[data-dqlact]'); if(a){ e.preventDefault(); const d = D(), h = a.dataset.dqlact; if(h === 'card') ckdOpen(d.k, d.id); else ckdEdit(d, h); return; }
      /* «همه»، «تاریخچه» و سند وابسته: کارت کامل روی همان زبانه، یا کارت همان سند */
      const go = e.target.closest('[data-ckcgo], [data-ckcmore], [data-ckdgo]'); if(go){ e.preventDefault(); if(go.dataset.ckdgo) CKC_KIND.doc.open(go.dataset.ckdgo); else{ const d = D(); ckdOpen(d.k, d.id, go.dataset.ckcgo || (go.dataset.ckcmore.startsWith('py') ? 'pay' : 'rel')); } return; }
      if(e.target.closest('[data-ckdst], [data-ckdmn], [data-ckdlt], [data-ckded]') && ckdDo(D(), s => e.target.closest(s))) e.preventDefault(); return; }
    const g = e.target.closest('[data-dqlsg], [data-dqlwho]'); if(!g) return; e.preventDefault(); const c = admCat || '', same = AQ.sk === c; if(!same){ AQ.sg = ''; AQ.who = ''; } AQ.sk = c;
    if(g.dataset.dqlsg != null) AQ.sg = AQ.sg === g.dataset.dqlsg ? '' : g.dataset.dqlsg; else AQ.who = AQ.who === g.dataset.dqlwho ? '' : g.dataset.dqlwho; applyAdminFilters(); });
