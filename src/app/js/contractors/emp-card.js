  /* ====== کارت کارفرما: نما ======
     همان اسکلت کارت پیمانکار (سرصفحه، زبانه‌ها، ستون کناری در js/contractors/ctr-card.js) با محتوای کارفرما.
     سطر صف، مرحله‌ها، چک‌لیست، افراد و یادآوری را کارت مشاور هم به کار می‌برد؛ واژه‌های هر نوع در CKC_KIND.x.q است.
     نمای کلی به مرحلهٔ پروژه نگاه می‌کند: پیش از اجرا «تکمیل پرونده»، در اجرا «صف تصمیم‌ها»، در تحویل «آنچه پیش از تحویل مانده». ظاهر ویژه: css/679-emp-card.css */
  const ckeLead = (b, s, x) => '<div class="cke-h"><b>' + b + '</b>' + (s ? '<span>' + s + '</span>' : '') + (x || '') + '</div>';
  const ckeStep = L => '<ol class="cke-st">' + L.map(x => '<li class="' + x[0] + '"><b>' + x[1] + '</b><small>' + (x[2] || '') + '</small></li>').join('') + '</ol>';
  const ckeChk = x => '<div class="cke-ck"><i class="' + (x[0] ? 'y' : '') + '">' + (x[0] ? icon('check') : '') + '</i><span><b>' + x[1] + '</b><small>' + esc(x[2]) + '</small></span>' + (!x[0] && x[3] ? ckBtn(x[3][0], x[3][1]) : '') + '</div>';
  const ckeGo = (k, id) => (REGS[k] ? ' data-ckcreg="' : ' data-ctpgo="') + k + '¦' + esc(id) + '"';
  /* یادآوری‌های همین نشست، تا با باز کردن دوبارهٔ کارت پیام تکراری نرود */
  const ckeSent = new Set(), ckeKey = x => x.k + ':' + x.id;   /* شمارهٔ سند در هر نوع از یک شروع می‌شود */
  const ckeCanRm = x => ckc.D.nud && x.to.length > 0;
  /* یک تصمیم: چه چیزی، نزد چه کسی، از کی، و نوار گذشت زمان که خط مهلت رویش است */
  function ckeRow(x, mx){
    const D = ckc.D, w = v => Math.max(0, Math.min(100, v / mx * 100)).toFixed(1), rm = ckeSent.has(ckeKey(x)) ? 0 : ckeReminded(x), go = ckeGo(x.k, x.id);
    const b = D.mine ? ckBtn('بررسی', go) : x.late && ckeCanRm(x) ? (rm === 0 ? '<button type="button" class="ckc-bt" disabled>فرستاده شد</button>' : ckBtn('یادآوری', ' data-ckerm="' + esc(ckeKey(x)) + '"')) : ckBtn('دیدن', go);
    return '<div class="cke-q"><button type="button" class="t"' + go + '><b>' + esc(toFa(x.t)) + '</b><small>' + esc([toFa(x.s || ''), x.who && 'نزد ' + x.who].filter(Boolean).join('، ')) + '</small></button>'
      + '<span class="g">' + (x.days == null ? '<span class="d"><span>' + esc(x.note || 'تاریخ ارسال ثبت نشده') + '</span>' + (x.late ? '<em class="r">' + toFa(x.late) + ' روز گذشته از مهلت</em>' : '') + '</span>' : '<span class="d"><span>' + (ckc.kind.q.sn || 'ارسال') + ' ' + ckDay(x.sent) + (rm > 0 ? '، یادآوری ' + toFa(rm) + ' روز پیش' : '') + '</span><em class="' + (x.late ? 'r' : '') + '">' + (x.late ? toFa(x.late) + ' روز گذشته از مهلت' : x.left ? toFa(x.left) + ' روز مهلت دارد' : 'امروز روز آخر') + '</em></span>'
        + '<span class="ag"><u style="width:' + w(Math.min(x.days, x.lim)) + '%"></u>' + (x.late ? '<i style="inset-inline-start:' + w(x.lim) + '%;width:' + w(Math.min(x.late, mx - x.lim)) + '%"></i>' : '') + '<s style="inset-inline-start:' + w(x.lim) + '%"></s></span>') + '</span>' + b + '</div>';
  }
  /* مقیاس نوارها یکی است تا طول‌ها با هم سنجیده شوند؛ یک مورد خیلی کهنه بقیه را ریز نمی‌کند */
  const ckeMax = Q => { const L = Q.filter(x => x.days != null).map(x => Math.max(x.days, x.lim)).sort((a, b) => a - b); return L.length ? Math.max(8, Math.min(L[L.length - 1], L[Math.floor((L.length - 1) / 2)] * 2.5) * 1.06) : 10; };
  const ckeList = (k, L, n) => { const mx = ckeMax(ckc.D.Q); return ckCut(k, L, n, x => ckeRow(x, mx)); };
  function ckeHead(){
    const D = ckc.D, V = ckc.kind.q, n = D.Q.length, l = D.late.length, un = D.Q.filter(x => x.days == null).length, me = D.mine ? 'شما' : V.w, rm = D.late.filter(x => ckeCanRm(x) && !ckeSent.has(ckeKey(x)) && ckeReminded(x) !== 0);
    /* کسی که اسنادش را نمی‌بیند نباید «چیزی نمانده» بخواند */
    if(!n && !D.seeQ) return '';
    if(!n) return ckeLead(V.one + 'ی نزد ' + me + ' نمانده', D.pay.length ? toFa(D.pay.length) + ' صورت وضعیت منتظر پرداخت' : '');
    return ckeLead(toFa(n) + ' ' + V.one + ' نزد ' + (D.mine ? 'شماست' : V.at), l ? toFa(l) + ' مورد از مهلت گذشته' + (D.nud && !D.H.length ? '، ' + V.w + ' هنوز حساب کاربری ندارد' : '') : un ? 'تاریخ ارسال ' + (un === n ? '' : toFa(un) + ' مورد ') + 'ثبت نشده' : 'همه در مهلت',
      rm.length ? '<button type="button" class="ckc-bt pr" data-ckermall>' + (rm.length === 1 ? 'یادآوری' : rm.length === l ? 'یادآوری هر ' + toFa(l) + ' مورد' : 'یادآوری ' + toFa(rm.length) + ' مورد') + '</button>' : '');
  }
  /* ---- بخش‌های مشترک ---- */
  const ckeMoney = D => D.seeM && D.S.length ? '<section>' + ckH('وضعیت پرداخت', ckAmt(D), ckMore('جزئیات', 'fin')) + ckMon(D) + '</section>' : '';
  const ckeOwe = (D, n) => D.obl.length ? '<section>' + ckH('تعهدات ' + ckc.kind.q.w, 'از صورتجلسه‌ها') + ckCut('ob', D.obl, n, x => '<button type="button" class="cke-ob"' + ckeGo('minute', x.id) + '><span><b>' + esc(toFa(x.t)) + '</b><small>' + (x.md ? 'جلسهٔ ' + ckDay(x.md) : '') + '</small></span><em class="' + (x.late ? 'r' : '') + '">' + (x.late ? toFa(x.late) + ' روز تأخیر' : x.due ? 'تا ' + ckDay(x.due) : '') + '</em></button>') + '</section>' : '';
  const ckePay = (D, n, all) => D.pay.length ? '<section>' + ckH('منتظر پرداخت', ckTm(D.M.due) + ' تومان', all ? '' : ckMore('همه', 'fin')) + ckCut('py', D.pay, n, x => '<button type="button" class="cke-ob"' + ckeGo('statement', x.id) + '><span><b>' + esc(x.t) + '</b><small>' + ckTm(x.rest) + ' تومان' + (x.at ? '، تأیید ' + ckDay(x.at) : '') + '</small></span><em class="' + (x.late || x.n > 30 ? 'r' : '') + '">' + (x.late ? toFa(x.late) + ' روز گذشته' : x.n != null ? toFa(x.n) + ' روز' : '') + '</em></button>') + '</section>' : '';
  /* افراد: تماس اگر شماره هست، وگرنه پیام اگر حساب دارد */
  function ckePpl(D){
    const tel = can('ctr.contact') || can('ctr.callmgmt'), P = [], has = n => P.some(x => nameKey(x.n) === nameKey(n));
    /* یک نفر با دو سمت یا دو شماره یک ردیف است؛ همهٔ شماره‌ها در دکمهٔ «تماس» سرصفحه هست */
    ctcPeople(D.c).sort((a, b) => (b.rep ? 1 : 0) - (a.rep ? 1 : 0)).forEach(x => { const n = x.n || D.name; if(!has(n)) P.push({n, r: x.role, p: x.p}); });
    D.R.forEach(x => { if(x.n && !has(x.n)) P.push({n: x.n, r: x.r}); }); if(D.ap && !has(D.ap)) P.push({n: D.ap, r: 'تأییدکنندهٔ صورت وضعیت'}); D.H.forEach(h => { if(!has(h)) P.push({n: h, r: ckT(() => ogPersonInfo(h).rl, '') || 'تیم ' + ckc.kind.q.w}); });
    return P.map(x => { const u = D.H.find(h => nameKey(h) === nameKey(x.n)); return ckPp(esc(initialsOf(x.n)), esc(x.n), esc(x.r || ''), x.p && tel ? ckTel(x.p, x.n) : u && nameKey(u) !== nameKey(activeUserName()) ? '<button type="button" class="ckc-bt i" data-ckcmsg="' + esc(u) + '" aria-label="پیام به ' + esc(x.n) + '">' + icon('chat-circle') + '</button>' : ''); });
  }
  const ckeMen3 = D => { const L = ckePpl(D); return '<section>' + ckH(ckc.kind.q.ppl, '', L.length ? ckMore('همه', 'men') : '') + (L.length ? L.slice(0, 3).join('') : ckNone(ckc.kind.q.nop, '', ckCan.ed() ? ckBtn('ثبت', ' data-ctcedit="' + esc(D.name) + '"') : '')) + '</section>'; };
  const ckeKv = D => { const k = D.K[0], v = x => tfVal(D.spec, 'em', x); return ckSec('قرارداد', [['عنوان', k && esc(k.t)], ['شماره', k && k.no && ckB(k.no)], ['نوع', k && esc(k.cost)], ['مبلغ', k && k.amt && ckTm(k.amt) + ' تومان'], ['شروع', k && ckDay(k.b)], ['پایان', k && ckDay(k.e)], ['امضاکننده', esc(v('sg'))]]); };
  const ckeTerm = D => { const v = x => tfVal(D.spec, 'em', x), rp = v('rp'); return ckSec('شرایط تأیید و پرداخت', [['تأییدکننده', esc(D.ap)], ['مهلت بررسی', v('rd') && toFa(v('rd')) + ' روز'], ['پرداخت پس از تأیید', v('pd') && toFa(v('pd')) + ' روز'], ['روز پرداخت', esc(v('wt'))], ['گزارش لازم', esc([].concat(rp || []).join('، '))]]); };
  const ckeNews = D => { const E = ckEvents(D, ckc.X); return E.length ? '<section>' + ckH('آخرین رویدادها', '', ckMore('همه', 'log')) + '<div class="ckc-nz">' + E.slice(0, 5).map(ckNews).join('') + '</div></section>' : ''; };

  /* ---- نمای کلی، بر پایهٔ مرحلهٔ پروژه ---- */
  function ckeAll(){
    const D = ckc.D, F1 = ckeFile(D), miss = F1.filter(x => !x[0]), mine = miss.filter(x => x[3]), q = n => '<section>' + ckH('منتظر تأیید کارفرما', 'قدیمی‌ترین اول', D.Q.length > n ? ckMore('همه', 'ok') : '') + (D.Q.length ? D.Q.slice(0, n).map(x => ckeRow(x, ckeMax(D.Q))).join('') : ckNone('موردی منتظر تأیید نیست')) + '</section>', two = L => { L = L.filter(Boolean); return !L.length ? '' : L.length === 1 ? L[0] : '<div class="ckc-2">' + L.map(x => '<div>' + x + '</div>').join('') + '</div>'; };
    const file = t => '<section>' + ckH(t, toFa(F1.length - miss.length) + ' از ' + toFa(F1.length)) + F1.map(ckeChk).join('') + '</section>';
    let m = '', s = '';
    if(D.st === 'start'){
      const p = D.p, k = D.K[0], adv = k ? moneyNum(pick(k.r, AD.cPaid)) : 0, st = p.start && normDate(p.start), on = [!!k, adv > 0, !!p.permit, !!(st && daysSince(st) >= 0)].slice(D.seeK ? 0 : 2), T1 = [['قرارداد', k && k.b ? ckDay(k.b) : ''], ['پیش‌پرداخت', adv ? ckTm(adv) + ' تومان' : ''], ['پروانهٔ ساخت', p.permitDate ? ckDay(p.permitDate) : ''], ['شروع اجرا', st ? ckDay(st) : '']].slice(D.seeK ? 0 : 2), nx = on.indexOf(false);
      m = ckeLead(miss.length ? 'پرونده ' + toFa(miss.length) + ' مورد کم دارد' : 'پرونده کامل است', st ? 'شروع اجرا ' + ckDay(st) : esc(p.status || '')) + ckeStep(T1.map((x, i) => [on[i] ? 'ok' : i === nx ? 'now' : '', x[0], x[1]])) + two([file('تکمیل پرونده'), D.Q.length ? '<section>' + ckH('منتظر تأیید کارفرما', toFa(D.Q.length) + ' مورد', ckMore('همه', 'ok')) + D.Q.slice(0, 5).map(x => '<button type="button" class="cke-ob"' + ckeGo(x.k, x.id) + '><span><b>' + esc(x.t) + '</b><small>' + (x.who ? 'نزد ' + esc(x.who) : '') + (x.sent ? (x.who ? '، ' : '') + 'ارسال ' + ckDay(x.sent) : '') + '</small></span><em class="' + (x.late ? 'r' : '') + '">' + (x.late ? toFa(x.late) + ' روز گذشته' : x.left != null ? toFa(x.left) + ' روز مهلت' : '') + '</em></button>').join('') + '</section>' : ckeNews(D)]);
      s = ckeKv(D) + ckeOwe(D, 3) + ckeMen3(D);
    }else if(D.st === 'end'){
      const U = ckc.X && ckc.X.un, fin = /قطعی/.test(D.p.status || ''), e = normDate(D.p.end || '') || '', hov = ckT(() => regCan('reg.hov'), false) ? ['دیدن', ' data-ckcreg="hov"'] : null, L = [];
      if(U){ L.push([U.done === U.n, 'تحویل واحدها', toFa(U.done) + ' از ' + toFa(U.n) + ' واحد', hov], [!U.open, 'رفع ایرادهای تحویل', U.open ? toFa(U.open) + ' مورد باز است' : 'موردی باز نیست', hov]); }
      if(docKindOk('statement')) L.push([!D.Q.length, 'تأییدهای مانده', D.Q.length ? toFa(D.Q.length) + ' مورد نزد کارفرما' : 'چیزی منتظر تأیید نیست', ['دیدن', ' data-ckcgo="ok"']], [!D.pay.length, 'پرداخت صورت وضعیت‌ها', D.pay.length ? arToman(D.M.due) + ' تومان مانده' : 'همه پرداخت شده', ['دیدن', ' data-ckcgo="fin"']]);
      if(docKindOk('minute')) L.push([!D.obl.length, 'تعهدات کارفرما', D.obl.length ? toFa(D.obl.length) + ' مورد باز در صورتجلسه‌ها' : 'مورد بازی نیست', null]);
      const n = L.filter(x => !x[0]).length;
      m = ckeLead(fin ? 'تحویل قطعی' : 'تحویل موقت', n ? toFa(n) + ' مورد مانده' : 'چیزی باز نمانده') + ckeStep([['ok', 'پایان اجرا', ckDay(e)], [fin ? 'ok' : 'now', 'تحویل موقت', U ? toFa(U.done) + ' از ' + toFa(U.n) + ' واحد' : ''], [fin ? 'ok' : '', 'دورهٔ ضمانت', U && U.war ? 'تا ' + ckDay(U.war) : ''], [fin ? 'now' : '', 'تحویل قطعی', D.p.opDate ? ckDay(D.p.opDate) : '']])
        + (L.length ? '<section>' + ckH('پیش از ' + (fin ? 'تحویل قطعی' : 'تحویل موقت'), toFa(L.length - n) + ' از ' + toFa(L.length)) + L.map(ckeChk).join('') + '</section>' : '') + (D.Q.length ? q(4) : '');
      s = ckeMoney(D) + ckeOwe(D, 3) + ckeMen3(D);
    }else{
      m = ckeHead() + (D.Q.length ? q(6) : '') + (D.Q.length < 4 ? two([ckePay(D, 4), ckeNews(D)]) : '') + (mine.length ? '<section>' + ckH('تکمیل پرونده') + mine.map(ckeChk).join('') + '</section>' : '');
      s = ckeMoney(D) + ckeOwe(D, 4) + ckeMen3(D);
    }
    return '<div class="ckc-g"><div class="ckc-m">' + m + '</div><div class="ckc-s">' + s + '</div></div>';
  }
  const ckeDur = v => v == null ? '' : 'میانگین ' + (v ? toFa(v) + ' روز' : 'همان روز');
  /* موانع گزارش‌ها و فعالیت‌ها که گیر این طرف است */
  function ckeObs(){
    const O = ckc.X && ckc.X.ob, ob = O ? O.act.filter(x => x.open).map(x => ({t: x.text, s: [ckDay(faDateOf(x.date)), pick(taskById(x.task) || {}, T.title)], at: ' data-ctpgo="task¦' + esc(x.task) + '"'})).concat(O.issG.map(g => ({t: g.r.text, s: [ckDay(g.last), g.r.zone, g.n > 1 && toFa(g.n) + ' بار'], at: ''}))) : [];
    return '<section>' + ckH('موانع مربوط به ' + ckc.kind.q.w, ob.length ? 'شش ماه گذشته' : '') + (!ckc.X ? '<div class="ckc-wt"></div>' : ob.length ? '<div class="ckc-nz">' + ckCut('bl', ob, 5, x => (x.at ? '<button type="button"' + x.at + '>' : '<div>') + '<span>' + esc(toFa(x.t || '—')) + '<small>' + esc(x.s.filter(Boolean).join('، ')) + '</small></span>' + (x.at ? '</button>' : '</div>')) + '</div>' : ckNone('مانعی ثبت نشده')) + '</section>';
  }
  /* عکس سرصفحهٔ طرفی که کار اجرایی ندارد: آخرین عکس‌های خود پروژه */
  async function ckePhotos(me, live, n){
    const L = await window.glHeroLoad().catch(() => null); if(!live()) return; if(!L && n) return setTimeout(() => ckePhotos(me, live, n - 1), 900);
    me.C0 = {ph: (L || []).filter(p => p.d).map(p => ({a: p.a, d: p.d, z: p.fl || '', v: false}))}; ckPhoto(); if(me.tab === 'log') ckPaint();
  }
  /* یادآوری از روی کارت: یکی، یا همهٔ گذشته‌ها با هم */
  function ckeClick(q, me){
    const D = me.D; let b;
    const send = async (L, btn) => { btn.disabled = true; const n = await ckeRemind(L); if(!n){ btn.disabled = false; showDialog('warn', 'یادآوری فرستاده نشد', friendlyErr(lastServerError || '')); return; } L.forEach(x => ckeSent.add(ckeKey(x))); if(ckc === me) ckPaint(); const W = Array.from(new Set(L.flatMap(x => x.to))); shrToast('یادآوری برای ' + (W.length === 1 ? W[0] : toFa(W.length) + ' نفر') + ' فرستاده شد'); };
    if((b = q('[data-ckerm]'))){ const x = D.Q.find(y => ckeKey(y) === b.dataset.ckerm); if(x) send([x], b); return true; }
    if((b = q('[data-ckermall]'))){ const L = D.late.filter(x => ckeCanRm(x) && !ckeSent.has(ckeKey(x)) && ckeReminded(x) !== 0), W = Array.from(new Set(L.flatMap(x => x.to))); if(L.length === 1) send(L, b); else askConfirm('یادآوری ' + toFa(L.length) + ' مورد', 'برای ' + W.slice(0, 3).join('، ') + (W.length > 3 ? ' و ' + toFa(W.length - 3) + ' نفر دیگر' : '') + ' یک پیام با فهرست این موارد فرستاده می‌شود.', 'فرستادن').then(ok => { if(ok) send(L, b); }); return true; }
    return false;
  }
  /* ---- تأییدها ---- */
  function ckeOk(){
    const D = ckc.D, f = ckc.f.o, FN = {all: () => 1, late: x => x.late, statement: x => x.k === 'statement', contract: x => x.k === 'contract', design: x => x.k === 'design'}, L = D.Q.filter(FN[f] || FN.all), n = k => D.Q.filter(FN[k]).length;
    const by = k => ckeAvg(D.done.filter(x => x.k === k).map(x => x.days)), d = ckeDur;
    return '<div class="ckc-g"><div class="ckc-m">' + ckeHead() + (D.Q.length ? ckChips('o', [['all', 'همه', D.Q.length], ['late', 'گذشته از مهلت', n('late')], ['statement', 'صورت وضعیت', n('statement')], ['contract', 'قرارداد', n('contract')], ['design', 'نقشه و نمونه', n('design')]].filter(x => x[2] || x[0] === 'all')) + '<section>' + (L.length ? ckeList('q1', L, 12) : ckNone('موردی در این دسته نیست')) + '</section>' : D.seeM || docKindOk('contract') ? '' : ckNone('صورت وضعیت و قرارداد برای شما باز نیست'))
      + (D.done.length ? '<section>' + ckH('تصمیم‌های گرفته‌شده', toFa(D.done.length) + ' مورد') + '<div class="ckc-nz">' + ckCut('dn', D.done, 6, x => '<button type="button"' + ckeGo(x.k, x.id) + '><span>' + esc(x.t) + '</span><small class="' + (x.no ? 'r' : '') + '">' + (x.no ? 'برگشت' : 'تأیید شد') + (x.days != null ? '، ' + toFa(x.days) + ' روز' : '') + '</small></button>') + '</div></section>' : '') + '</div>'
      + '<div class="ckc-s">' + ckSec('سرعت پاسخ‌گویی', [['تأیید صورت وضعیت', d(by('statement'))], ['تأیید قرارداد', d(by('contract'))], ['تأیید نقشه و نمونه', d(by('design'))], ['پرداخت پس از تأیید', D.seeM && d(D.paidIn)]]) + ckeTerm(D)
      + ckeObs() + '</div></div>';
  }
  /* ---- مالی ---- */
  function ckeFin(){
    const D = ckc.D, k = D.K[0];
    return '<div class="ckc-g"><div class="ckc-m">' + (D.S.length ? '<section>' + ckH('صورت وضعیت‌های پروژه', ckAmt(D)) + ckMon(D) + '</section>' : ckNone('صورت وضعیتی ثبت نشده', 'صورت وضعیت پیمانکاران که تأیید شود، پرداخت آن این‌جا دنبال می‌شود.')) + ckTrend(D.S) + ckePay(D, 8, 1) + '</div>'
      + '<div class="ckc-s">' + ckeKv(D) + (k ? '<div class="ckc-ac">' + ckBtn('باز کردن قرارداد', ckeGo('contract', k.id)) + '</div>' : '') + ckeTerm(D) + ckeShare(D) + '</div></div>';
  }
  /* سهم کارفرمایان (صاحب‌کارها) از پروژه */
  function ckeShare(D){
    const L = D.team.own.filter(x => x.sh || x.sa).sort((a, b) => b.sh - a.sh), t = Math.round(L.reduce((s, x) => s + x.sh, 0) * 100) / 100; if(!L.length) return '';
    return '<section>' + ckH('سهم کارفرمایان', 'جمع ' + toFa(t) + '٪') + L.map(x => '<div class="cke-sh"><span><b>' + esc(x.n) + '</b><small>' + esc([x.sn, x.sa && shTmn(x.sa)].filter(Boolean).join('، ')) + '</small></span><b>' + (x.sh ? toFa(x.sh) + '٪' : '') + '</b>' + ckBar(x.sh) + '</div>').join('') + (t > 100 ? '<p class="ckc-nt r">جمع سهم‌ها از ۱۰۰٪ بیشتر است</p>' : '') + '</section>';
  }
  /* ---- نمایندگان ---- */
  function ckeMen(){
    const D = ckc.D, L = ckePpl(D), own = D.team.own, me = nameKey(D.name), row = x => ckPp(esc(initialsOf(x.n)), esc(x.n), esc([x.ro, x.sh && toFa(x.sh) + '٪'].filter(Boolean).join('، ')), x.file && nameKey(x.n) !== me ? ckBtn('پرونده', ' data-hrprof="' + esc(x.n) + '"') : '');
    /* هر عضو زیر کارفرمایی که در چارت سرپرست اوست؛ بقیه «تیم کارفرما» */
    const by = new Map(), rest = [], shown = new Set((D.R.map(x => x.n)).concat(D.H, D.ap, D.c.c).filter(Boolean).map(nameKey)); D.team.team.forEach(x => { if(shown.has(nameKey(x.n))) return; const B = ckT(() => ogBoss(x.n)), o = B && own.find(z => normName(z.n) === normName(B.n)); if(o) by.set(o.n, (by.get(o.n) || []).concat(x)); else rest.push(x); });
    const U = ckT(() => unitsOfOwner(D.name), []) || [];
    return '<div class="ckc-g"><div class="ckc-m"><section>' + ckH('نمایندگان کارفرما', L.length ? toFa(L.length) + ' نفر' : '', ckCan.ed() ? '<span class="ckc-hb">' + ckBtn('ویرایش', ' data-ctcedit="' + esc(D.name) + '"') + '</span>' : '') + (L.length ? '<div class="cke-pg">' + L.join('') + '</div>' : ckNone('نماینده‌ای ثبت نشده', 'نام، سمت و شمارهٔ کسی که از طرف کارفرما پاسخ می‌دهد.')) + '</section>'
      + (own.length > 1 || (own.length && by.size) ? '<section>' + ckH('کارفرمایان', toFa(own.length) + ' نفر') + own.map(o => row(o) + (by.has(o.n) ? '<div class="cke-un">' + by.get(o.n).map(row).join('') + '</div>' : '')).join('') + '</section>' : '')
      + (rest.length ? '<section>' + ckH('تیم کارفرما', toFa(rest.length) + ' نفر') + '<div class="cke-pg">' + rest.map(row).join('') + '</div></section>' : '')
      + (U.length ? '<section>' + ckH('واحدهای در مالکیت', toFa(U.length) + ' واحد') + '<div class="sp-us">' + U.map(u => spChip(u).replace('data-spu=', 'data-spgou=')).join('') + '</div></section>' : '') + '</div>'
      + '<div class="ckc-s">' + ckIdent(D, 'مشخصات کارفرما', [['جایگاه', D.c.em ? 'صاحب‌کار' : 'تیم کارفرما'], ['سهم در پروژه', D.c.sh && toFa(D.c.sh) + '٪' + (D.c.sa ? '، ' + esc(shTmn(D.c.sa)) : '')]]) + ckProjects(D) + '</div></div>';
  }

  CKC_KIND.emp = {ty: 'emp', okT: 'تصمیم‌ها', q: {w: 'کارفرما', at: 'کارفرماست', one: 'تصمیم', ppl: 'نمایندگان کارفرما', nop: 'نماینده‌ای ثبت نشده'}, tabs: [['all', 'نمای کلی'], ['ok', 'تأییدها'], ['fin', 'مالی'], ['docs', 'اسناد'], ['men', 'نمایندگان'], ['log', 'تاریخچه']], view: {all: ckeAll, ok: ckeOk, fin: ckeFin, docs: ckDocs, men: ckeMen, log: ckLog}, data: ckeData, who: 'کارفرما', ph: 'آخرین عکس پروژه', phs: 'تصاویر پروژه',
    sub: D => { const R = D.R[0]; return ['کارفرما', R && R.n, R && R.n && R.r, D.c.ow || ckT(() => unitsOfOwner(D.name).length, 0) ? 'مالک هم هست' : '']; },
    act: D => ckActTel(D) + (ckCan.doc('letter') ? ckAct('نامه', 'envelope-simple', ' data-ckcnew="letter"') : D.H.length && !D.mine ? ckAct('پیام', 'chat-circle', ' data-ckcmsg="' + esc(D.H[0]) + '"') : ''),
    menu: D => ckMnBase(D).concat(ckMnAva(D), D.H.length && !D.mine && ckCan.doc('letter') ? [['chat-circle', 'پیام', ' data-ckcmsg="' + esc(D.H[0]) + '"']] : [], ckCan.doc('contract') ? [['file-plus', 'قرارداد تازه', ' data-ckcnew="contract"']] : []),
    load(me, live){ ckeLate(me.D).then(X => { if(live()){ me.X = X; ckPaint(); } });
      ckePhotos(me, live, 5); },
    click(q, me, back){ if(ckeClick(q, me)) return true;
      if(q('[data-ckepj]')){ back(); pjOpen('info', PJ.cur); return true; }
      return false; }};
