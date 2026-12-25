  /* ====== کارت مشاور: نما ======
     همان اسکلت کارت پیمانکار و سطر صف کارت کارفرما، با محتوای مشاور. نمای کلی به مرحله نگاه می‌کند:
     پیش از رسیدن اولین نقشه «تکمیل پرونده»، در کار «منتظر پاسخ مشاور»، در تحویل «پیش از پایان کار مشاور». */
  const CKM_ST = {rev: ['نزد مشاور', ''], fix: ['در اصلاح', 'a'], in: ['در بررسی ما', ''], oth: ['نزد طرف دیگر', ''], A: ['تأیید شد', 'g'], B: ['تأیید با نظر', 'g'], plan: ['هنوز نرسیده', '']};
  const ckmWait = () => '<div class="ckc-g"><div class="ckc-m"><div class="ckc-wt"></div><div class="ckc-wt big ckm-w2"></div></div><div class="ckc-s"><div class="ckc-wt"></div></div></div>';
  const ckmLeft = x => x.late ? toFa(x.late) + ' روز گذشته' : x.left == null ? '' : x.left ? toFa(x.left) + ' روز مهلت' : 'امروز';
  const ckmOb = x => (x.at ? '<button type="button" class="cke-ob"' + x.at + '>' : '<div class="cke-ob">') + '<span><b>' + esc(toFa(x.t)) + '</b><small>' + x.s + '</small></span>' + (x.e ? '<em class="' + (x.late ? 'r' : '') + '">' + x.e + '</em>' : '') + (x.at ? '</button>' : '</div>');
  /* ---- ستون کناری ---- */
  function ckmRes(D){
    const [a, b, c] = D.res, n = a + b + c; if(!n) return '';
    return '<section>' + ckH(D.des ? 'نتیجهٔ بررسی نقشه‌ها' : 'نظر مشاور روی نقشه‌ها', toFa(n) + (D.des ? ' نقشه' : ' بررسی'), ckc.tab === 'all' ? ckMore('همه', 'dwg') : '') + '<div class="ckc-mb">' + [['c1', a], ['c2', b], ['c4', c]].filter(x => x[1]).map(x => '<i class="' + x[0] + '" style="flex:' + x[1] + '"></i>').join('') + '</div><div class="ckc-lg">' + [['c1', 'تأیید', a], ['c2', 'تأیید با نظر', b], ['c4', 'برگشت برای اصلاح', c]].filter(x => x[2]).map(x => '<span><u class="' + x[0] + '"></u>' + x[1] + '<b>' + toFa(x[2]) + '</b></span>').join('') + '</div></section>';
  }
  const ckmOwe = (D, n) => D.owe.length ? '<section>' + ckH(D.mine ? 'منتظر پاسخ تیم پروژه' : 'منتظر پاسخ ما', toFa(D.owe.length) + ' مورد') + ckCut('ow', D.owe, n, ckmOb) + '</section>' : '';
  const ckmSpeed = D => ckSec('سرعت پاسخ‌گویی', [['بررسی نقشه', ckeDur(D.sp.rev)], ['اصلاح نقشه', ckeDur(D.sp.fix)], ['پاسخ سؤال فنی', ckeDur(D.sp.rfi)], ['بررسی مدارک پیمانکار', ckeDur(D.sp.smt)]]);
  const ckmFee = D => D.seeM && (D.M.amt || D.M.bill) ? '<section>' + ckH('حق‌الزحمه', ckAmt(D), ckMore('جزئیات', 'fin')) + ckMon(D) + '</section>' : '';
  const ckmKv = D => { const k = D.K[0], v = x => esc([].concat(tfVal(D.spec, 'cn', x) || []).join('، ')); return ckSec('قرارداد و خدمات', [['خدمات', v('sv')], ['قرارداد', k && (k.no ? ckB(k.no) : esc(k.t))], ['مبلغ', k && k.amt && ckTm(k.amt) + ' تومان'], ['شروع', k && ckDay(k.b)], ['پایان', k && ckDay(k.e)], ['بازدید از کارگاه', v('vs')], ['فرمت نقشه', v('fm')]]); };

  /* ---- نمای کلی ---- */
  function ckmAll(){
    const D = ckc.D; if(D.wt) return ckmWait();
    const F1 = ckmFile(D), miss = F1.filter(x => !x[0]), mine = miss.filter(x => x[3]), two = L => { L = L.filter(Boolean); return !L.length ? '' : L.length === 1 ? L[0] : '<div class="ckc-2">' + L.map(x => '<div>' + x + '</div>').join('') + '</div>'; };
    const q = n => '<section>' + ckH(D.mine ? 'منتظر پاسخ شما' : 'منتظر پاسخ مشاور', 'قدیمی‌ترین اول', D.Q.length > n ? '<span class="ckc-hb">' + (D.Q.some(x => x.k === 'design') ? ckMore('نقشه‌ها', 'dwg') : '') + (D.Q.some(x => x.k !== 'design') ? ckMore('سؤال‌ها', 'rfi') : '') + '</span>' : '') + ckeList('qa', D.Q, n) + '</section>';
    const next = D.P.length ? '<section>' + ckH('نقشه‌های پیش رو', toFa(D.P.length) + ' نقشه', ckMore('همه', 'dwg')) + D.P.slice(0, 4).map(x => ckmOb({t: x.t, s: esc([toFa(x.no), x.disc].filter(Boolean).join('، ')), e: x.late ? toFa(x.late) + ' روز دیرکرد' : x.due ? ckDay(x.due) : '', late: x.late})).join('') + '</section>' : '';
    let m = '', s = '';
    if(D.st === 'start'){
      const p = D.p, k = D.K[0], sd = normDate(p.start || '') || '', T1 = [[!!k, 'قرارداد', k && k.b ? ckDay(k.b) : ''], [D.ph === 'design2' || /^(build|finish)$/.test(D.ph), 'طراحی مقدماتی', ''], [/^(build|finish)$/.test(D.ph), 'طراحی اجرایی', D.P.length && D.P[D.P.length - 1].due ? 'تا ' + ckDay(D.P[D.P.length - 1].due) : ''], [!!(sd && daysSince(sd) >= 0), 'شروع اجرا', ckDay(sd)]].slice(D.seeK ? 0 : 1), nx = T1.findIndex(x => !x[0]);
      m = ckeLead(miss.length ? 'پرونده ' + toFa(miss.length) + ' مورد کم دارد' : 'پرونده کامل است', esc(p.status || '')) + ckeStep(T1.map((x, i) => [x[0] ? 'ok' : i === nx ? 'now' : '', x[1], x[2]])) + two(['<section>' + ckH('تکمیل پرونده', toFa(F1.length - miss.length) + ' از ' + toFa(F1.length)) + F1.map(ckeChk).join('') + '</section>', next || ckeNews(D)]) + (D.Q.length ? q(4) : '');
      s = ckmKv(D) + ckmOwe(D, 3) + ckeOwe(D, 3) + ckeMen3(D);
    }else if(D.st === 'end'){
      const U = ckc.X && ckc.X.un, fin = /قطعی/.test(D.p.status || ''), e = normDate(D.p.end || '') || '', L = [], n1 = D.L.length, o1 = D.L.filter(x => x.k !== 'A' && x.k !== 'B').length + D.P.length, o2 = D.F.filter(x => x.o.st !== 'closed').length, due = D.M.due + D.M.wait;
      if(D.seeD && (n1 || D.P.length)) L.push([!o1, 'نقشه‌ها و مدارک', o1 ? toFa(o1) + ' نقشه هنوز تأیید نشده' : toFa(n1) + ' نقشه تأیید شده', ['دیدن', ' data-ckcgo="dwg"']]);
      if(ckmSee.rfi() && D.F.length) L.push([!o2, 'سؤال‌های فنی', o2 ? toFa(o2) + ' سؤال باز مانده' : toFa(D.F.length) + ' سؤال بسته شده', ['دیدن', ' data-ckcgo="rfi"']]);
      if(D.T.length) L.push([!D.T.some(x => x.open), 'مدارک پیمانکاران', D.T.some(x => x.open) ? toFa(D.T.filter(x => x.open).length) + ' مدرک منتظر نظر مشاور' : 'همه بررسی شده', ['دیدن', ' data-ckcgo="rfi"']]);
      if(U) L.push([!U.open, 'رفع ایرادهای تحویل', U.open ? toFa(U.open) + ' مورد باز است' : 'موردی باز نیست', ckT(() => regCan('reg.hov'), false) ? ['دیدن', ' data-ckcreg="hov"'] : null]);
      if(docKindOk('minute')) L.push([!D.obl.length, 'تعهدات مشاور', D.obl.length ? toFa(D.obl.length) + ' مورد باز در صورتجلسه‌ها' : 'مورد بازی نیست', null]);
      if(D.seeM && (D.M.amt || D.M.bill)) L.push([!due, 'تسویهٔ حق‌الزحمه', due ? arToman(due) + ' تومان مانده' : 'صورت وضعیت پرداخت‌نشده‌ای نیست', ['دیدن', ' data-ckcgo="fin"']]);
      const n = L.filter(x => !x[0]).length, od = L.filter(x => /^(نقشه|سؤال|مدارک)/.test(x[1])).every(x => x[0]);
      m = ckeLead(n ? toFa(n) + ' مورد تا پایان کار مشاور' : 'کار بازی نزد مشاور نمانده', fin ? 'تحویل قطعی' : 'تحویل موقت') + ckeStep([['ok', 'پایان اجرا', ckDay(e)], [od ? 'ok' : 'now', 'تحویل مدارک', ''], [fin ? 'ok' : od ? 'now' : '', 'تحویل موقت', U ? toFa(U.done) + ' از ' + toFa(U.n) + ' واحد' : ''], [fin && !due ? 'ok' : fin ? 'now' : '', 'تسویه', '']])
        + (L.length ? '<section>' + ckH('پیش از پایان کار مشاور', toFa(L.length - n) + ' از ' + toFa(L.length)) + L.map(ckeChk).join('') + '</section>' : '') + (D.Q.length ? q(4) : '');
      s = ckmFee(D) + ckmRes(D) + ckmOwe(D, 3) + ckeMen3(D);
    }else{
      m = ckeHead() + (D.Q.length ? q(6) : '') + (D.Q.length < 4 ? two([next, ckeNews(D)]) : '') + (mine.length ? '<section>' + ckH('تکمیل پرونده') + mine.map(ckeChk).join('') + '</section>' : '');
      s = ckmRes(D) + ckmOwe(D, 4) + ckeOwe(D, 3) + ckeMen3(D);
    }
    return '<div class="ckc-g"><div class="ckc-m">' + m + '</div><div class="ckc-s">' + s + '</div></div>';
  }
  /* ---- نقشه‌ها ---- */
  function ckmDwg(){
    const D = ckc.D; if(D.wt) return ckmWait();
    const A = D.L.concat(D.P), FN = {all: () => 1, late: x => x.late, here: x => x.k === 'rev' || x.k === 'fix', in: x => x.k === 'in', ok: x => x.k === 'A' || x.k === 'B', plan: x => x.k === 'plan'}, f = FN[ckc.f.w] ? ckc.f.w : 'all', n = k => A.filter(FN[k]).length, RK = {rev: 2, fix: 2, in: 3, oth: 4, plan: 5, B: 6, A: 7}, rk = x => x.late ? (x.k === 'plan' ? 1 : 0) : RK[x.k];
    const L = A.filter(FN[f]).sort((a, b) => rk(a) - rk(b) || b.late - a.late || dayKey(b.d || '0/0/0').localeCompare(dayKey(a.d || '0/0/0')));
    const row = x => { const s = CKM_ST[x.k], rd = x.k === 'plan' ? (mdrCan() ? ' data-ckcreg="mdr¦' + esc(x.id) + '"' : '') : ckeGo('design', x.id), tg = rd ? 'button type="button"' : 'div'; return '<' + tg + ' class="ckc-tr1"' + rd + '><span><b>' + esc(toFa(x.t)) + '</b>' + (x.no ? '<small>' + ckB(x.no) + '</small>' : '') + '</span><span>' + (esc(x.disc) || '—') + '</span><span class="v">' + (x.rev !== '' ? toFa(x.rev) : '—') + '</span><span class="' + s[1] + '">' + (x.k === 'oth' && x.at ? 'نزد ' + esc(x.at) : x.k === 'oth' && CKM_BACK.test(x.st) ? 'برگشت برای اصلاح' : s[0]) + (x.k !== 'plan' && x.d ? '<small>' + ckDay(x.d) + '</small>' : '') + '</span><span class="' + (x.late ? 'r' : '') + '">' + (x.k === 'plan' ? (x.late ? toFa(x.late) + ' روز دیرکرد' : x.due ? 'تا ' + ckDay(x.due) : '—') : ckmLeft(x) || '—') + '</span></' + (rd ? 'button' : 'div') + '>'; };
    const mb = ckT(() => mdrCan(), false) ? '<span class="ckc-hb">' + ckBtn('فهرست برنامه‌ریزی', ' data-ckcreg="mdr"') + '</span>' : '';
    return '<div class="ckc-g"><div class="ckc-m">' + (!D.seeD ? ckNone('نقشه‌ها برای شما باز نیست') : (A.length ? ckChips('w', [['all', 'همه', A.length], ['late', 'گذشته از مهلت', n('late')], ['here', D.mine ? 'نزد شما' : 'نزد مشاور', n('here')], ['in', 'در بررسی ما', n('in')], ['ok', 'تأییدشده', n('ok')], ['plan', 'نرسیده', n('plan')]].filter(x => x[2] || x[0] === 'all'))
        + '<div class="ckc-tb ckm-td"><div class="ckc-thd"><span>نقشه</span><span>رشته</span><span>ویرایش</span><span>وضعیت</span><span>مهلت</span></div>' + (L.length ? ckCut('dw', L, 14, row) : ckNone('نقشه‌ای در این دسته نیست')) + '</div>' : ckNone('نقشه‌ای ثبت نشده', 'نقشه‌ای که طراحش این مشاور باشد یا نزد او برود، این‌جا دنبال می‌شود.', mb))) + '</div>'
      + '<div class="ckc-s">' + ckmRes(D) + ckmSpeed(D) + (D.mdr ? ckSec('برنامهٔ تحویل نقشه', [['در فهرست', toFa(D.mdr) + ' نقشه'], ['رسیده', toFa(D.mdr - D.P.length) + ' نقشه'], ['دیرکرد', D.P.some(x => x.late) && toFa(D.P.filter(x => x.late).length) + ' نقشه', 1], ['نزدیک‌ترین تحویل', (x => x && ckDay(x.due))(D.P.find(x => x.due && !x.late))]]) + (mb ? '<div class="ckc-ac">' + ckBtn('فهرست برنامه‌ریزی', ' data-ckcreg="mdr"') + '</div>' : '') : '') + ckeObs() + '</div></div>';
  }
  /* ---- سؤال فنی ---- */
  function ckmRfi(){
    const D = ckc.D; if(D.wt) return ckmWait();
    const FN = {all: () => 1, late: x => x.late, open: x => x.open, ans: x => x.o.st === 'ans', closed: x => x.o.st === 'closed'}, f = FN[ckc.f.o] ? ckc.f.o : 'all', n = k => D.F.filter(FN[k]).length, L = D.F.filter(FN[f]), see = ckmSee.rfi(), fl = v => v ? ckT(() => floorLabel(v), v) || v : '';
    const row = (x, e, c) => '<button type="button" class="ckc-tr1"' + ckeGo(x.k, x.id) + '><span><b>' + esc(toFa(x.t)) + '</b><small>' + (x.no ? ckB(x.no) : '') + '</small></span><span>' + (esc([x.disc, x.k === 'smt' ? x.o.ctr : fl(x.o.fl)].filter(Boolean).join('، ')) || '—') + '</span><span>' + (ckDay(x.sent) || '—') + '</span><span class="' + (x.late ? 'r' : x.open ? '' : c) + '">' + (x.open ? ckmLeft(x) || 'منتظر پاسخ' : e) + (x.took != null && !x.open ? '<small>' + (x.took ? 'پس از ' + toFa(x.took) + ' روز' : 'همان روز') + '</small>' : '') + '</span></button>';
    const im = D.F.filter(x => /زمان|هزینه/.test(x.o.imp || '')), dc = {}; D.F.forEach(x => { if(x.disc) dc[x.disc] = (dc[x.disc] || 0) + 1; }); const dl = Object.keys(dc).sort((a, b) => dc[b] - dc[a]);
    const nw = ckT(() => REGS.rfi.canNew(), false) ? ckBtn(icon('plus') + 'سؤال تازه', ' data-ckcreg="rfi¦+"') : '';
    return '<div class="ckc-g"><div class="ckc-m">' + (!see ? '' : '<section>' + ckH('سؤال‌های فنی', D.F.length ? toFa(n('open')) + ' منتظر پاسخ' : '', nw && '<span class="ckc-hb">' + nw + '</span>') + (D.F.length ? ckChips('o', [['all', 'همه', D.F.length], ['late', 'گذشته از مهلت', n('late')], ['open', 'منتظر پاسخ', n('open')], ['ans', 'پاسخ‌داده', n('ans')], ['closed', 'بسته', n('closed')]].filter(x => x[2] || x[0] === 'all'))
        + '<div class="ckc-tb ckm-tq"><div class="ckc-thd"><span>سؤال</span><span>رشته و محل</span><span>ارسال</span><span>وضعیت</span></div>' + (L.length ? ckCut('rf', L, 10, x => row(x, x.o.st === 'ans' ? 'پاسخ داد' : 'بسته شد', 'g')) : ckNone('سؤالی در این دسته نیست')) + '</div>' : ckNone('سؤال فنی ثبت نشده', 'سؤالی که به این مشاور ارجاع شود، با مهلت و پاسخش این‌جا می‌آید.')) + '</section>')
      + (D.T.length ? '<section>' + ckH('مدارک پیمانکاران برای تأیید', toFa(D.T.length) + ' مدرک') + '<div class="ckc-tb ckm-tq"><div class="ckc-thd"><span>مدرک</span><span>رشته و پیمانکار</span><span>ارسال</span><span>وضعیت</span></div>' + ckCut('sm', D.T, 6, x => row(x, x.o.st === 'A' ? 'تأیید شد' : x.o.st === 'B' ? 'تأیید با نظر' : 'رد شد', x.o.st === 'C' ? 'r' : 'g')) + '</div></section>' : '') + (!see && !D.T.length ? ckNone('سؤال‌های فنی برای شما باز نیست') : '') + '</div>'
      + '<div class="ckc-s">' + ckmSpeed(D) + (im.length ? '<section>' + ckH('پاسخ‌های اثرگذار', 'بر زمان یا هزینه') + ckCut('im', im, 5, x => ckmOb({at: ckeGo('rfi', x.id), t: x.t, s: ckDay(x.ad), e: esc(x.o.imp)})) + '</section>' : '') + (dl.length > 1 && dc[dl[0]] > 1 ? '<section>' + ckH('سؤال‌ها به تفکیک رشته') + '<div class="ckc-hb2">' + dl.slice(0, 6).map(k => '<div><span>' + esc(k) + '</span>' + ckBar(dc[k] / dc[dl[0]] * 100) + '<b>' + toFa(dc[k]) + '</b></div>').join('') + '</div></section>' : '') + '</div></div>';
  }
  /* ---- کارشناسان ---- */
  function ckmMen(){
    const D = ckc.D, L = ckePpl(D), v = x => esc(toFa([].concat(tfVal(D.spec, 'cn', x) || []).join('، ')));
    return '<div class="ckc-g"><div class="ckc-m"><section>' + ckH('کارشناسان مشاور', L.length ? toFa(L.length) + ' نفر' : '', ckCan.ed() ? '<span class="ckc-hb">' + ckBtn('ویرایش', ' data-ctcedit="' + esc(D.name) + '"') + '</span>' : '') + (L.length ? '<div class="cke-pg">' + L.join('') + '</div>' : ckNone('کارشناسی ثبت نشده', 'نام، رشته و شمارهٔ کسی که از طرف مشاور پاسخ می‌دهد.')) + '</section>'
      + (D.V.length ? '<section>' + ckH('اعتبار بیمه و گواهی‌ها') + ckVal(D, 12, 1) + '</section>' : '') + ckeOwe(D, 8) + '</div>'
      + '<div class="ckc-s">' + ckSec('خدمات و پروانه', [['خدمات', v('sv')], ['پایهٔ پروانه', v('gr')], ['شمارهٔ پروانه', v('ln')], ['مهلت پاسخ', v('rd') && v('rd') + ' روز کاری'], ['بازدید از کارگاه', v('vs')], ['امضاکنندهٔ نقشه‌ها', v('sg')], ['فرمت نقشه', v('fm')]]) + ckIdent(D, 'مشخصات مشاور', [['رشته', esc(D.c.d || '')]]) + ckProjects(D) + '</div></div>';
  }
  CKC_KIND.cons = {ty: 'cons', okT: 'نتیجه‌ها', q: {w: 'مشاور', at: 'مشاور است', one: 'مورد', ppl: 'کارشناسان مشاور', nop: 'کارشناسی ثبت نشده'}, tabs: [['all', 'نمای کلی'], ['dwg', 'نقشه‌ها'], ['rfi', 'سؤال فنی'], ['fin', 'مالی'], ['men', 'کارشناسان'], ['docs', 'اسناد'], ['log', 'تاریخچه']], view: {all: ckmAll, dwg: ckmDwg, rfi: ckmRfi, fin: ckFin, men: ckmMen, docs: ckDocs, log: ckLog}, data: ckmData, who: 'مشاور', ph: 'آخرین عکس پروژه', phs: 'تصاویر پروژه',
    sub: D => { const s = [].concat(tfVal(D.spec, 'cn', 'sv') || []).join(' '), a = /طراحی/.test(s), b = /نظارت/.test(s), R = D.R[0]; return [a && b ? 'مشاور طراحی و نظارت' : a ? 'مشاور طراح' : b ? 'مشاور ناظر' : 'مشاور', R && R.n, R && R.n && R.r]; },
    act: D => ckActTel(D) + (ckCan.doc('letter') ? ckAct('نامه', 'envelope-simple', ' data-ckcnew="letter"') : D.H.length && !D.mine ? ckAct('پیام', 'chat-circle', ' data-ckcmsg="' + esc(D.H[0]) + '"') : ''),
    menu: D => ckMnBase(D).concat(ckMnAva(D), ckT(() => REGS.rfi.canNew(), false) ? [['chat-circle', 'سؤال فنی تازه', ' data-ckcreg="rfi¦+"']] : [], ckCan.doc('design') ? [['compass', 'نقشهٔ تازه', ' data-ckcnew="design"']] : [], ckCan.doc('contract') ? [['file-plus', 'قرارداد تازه', ' data-ckcnew="contract"']] : []),
    load(me, live){ ckmLoad().then(() => { if(!live()) return; me.D = Object.assign(ckmData(me.D.name), {wt: false}); ckPaint(); return ckeLate(me.D); }).then(X => { if(X && live()){ me.X = X; ckPaint(); } }); ckePhotos(me, live, 5); },
    click: ckeClick};
