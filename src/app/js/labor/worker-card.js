  /* ====== کارت کارگر: نما ======
     همان اسکلت کارت پیمانکار (js/contractors/ctr-card.js). نمای کلی تقویم کارکرد ماه و حساب همان ماه است؛ تازه‌وارد «تا اولین پرداخت»
     و جداشده «مانده تا تسویه» می‌بیند. فقط برای کسی که مدیریت کارگران دارد (crew.manage). داده: worker-card-data.js · ظاهر: css/682-worker-card.css */
  const ckwBtn = (t, k, main) => ckBtn(t, ' data-ckwgo="' + k + '"', main), ckwLk = (t, k) => '<button type="button" class="ckc-lk" data-ckwgo="' + k + '">' + t + '</button>';
  const ckwSel = D => D.ms.indexOf(ckc.f.m) !== -1 ? ckc.f.m : D.ms[D.ms.length - 1], ckwNowM = (D, m) => D.here && m === D.ms[D.ms.length - 1];

  /* ---- انتخاب ماه: چهار ماه آخر، و رفتن به ماه‌های قبل ---- */
  function ckwSeg(D){
    const n = 4, e = Math.max(Math.min(n, D.ms.length), D.ms.length - (ckc.mw || 0) * 3), s = Math.max(0, e - n), sel = ckwSel(D); if(D.ms.length < 2) return '';
    return '<span class="ckc-sg ckw-sg" role="group" aria-label="ماه">' + (s > 0 ? '<button type="button" data-ckwmw="1" aria-label="ماه‌های قبل">' + icon('caret-right') + '</button>' : '') + D.ms.slice(s, e).map(m => '<button type="button" data-ckcf="m:' + m + '" class="' + (m === sel ? 'on' : '') + '">' + ckwMon(m) + '</button>').join('') + (e < D.ms.length ? '<button type="button" data-ckwmw="-1" aria-label="ماه‌های بعد">' + icon('caret-left') + '</button>' : '') + '</span>';
  }
  /* ---- تقویم ماه: هر روز یک خانه با ساعت کار و اضافه‌کاری ---- */
  function ckwCal(D, o){
    const wd = (faToDate(o.days[0].d).getDay() + 1) % 7, t = dayKey(todayShamsi()), has = {o: 0, l: 0, a: 0, u: 0};
    const cell = c => { const x = c.x, p = c.k.slice(8).replace(/^0/, ''); let k = 'f', b = '', e = '', tt = '';
      if(x){ tt = c.lb || toFa(o.r1(x.hc)) + ' ساعت'; if(x.st === 'off'){ k = c.lv ? 'l' : 'a'; b = c.lb; } else { k = x.o ? 'o' : x.auto ? 'u' : 'w'; b = x.h || !x.o ? o.r1(x.hc) : ''; }
        if(x.o){ e = '<em><bdi dir="ltr">+' + o.r1(x.o) + '</bdi></em>'; tt += '، ' + o.r1(x.o) + ' ساعت اضافه'; } if(x.auto && x.st !== 'off') tt += '، ثبت نشده'; if(has[k] != null) has[k] = 1; if(x.o) has.o = 1; if(x.auto && x.st !== 'off') has.u = 1; }
      return '<div class="c ' + k + (x && x.auto && k === 'o' ? ' u' : '') + (c.out || c.fut ? ' z' : '') + (c.k === t ? ' t' : '') + '" title="' + esc(ckDay(c.d) + (tt ? '، ' + tt : '')) + '"><small>' + toFa(p) + '</small><b>' + b + '</b>' + e + '</div>'; };
    const G = o.days.map(cell).join('');
    return '<div class="ckw-m">' + CKP_WD.map(x => '<span class="h">' + x + '</span>').join('') + '<i style="grid-column:span ' + wd + '"' + (wd ? '' : ' hidden') + '></i>' + G + '</div>'
      + '<div class="ckp-lg ckw-lg">' + [['w', 'ساعت کار'], has.o && ['o', 'با اضافه‌کاری'], has.l && ['l', 'مرخصی'], has.a && ['a', 'غیبت'], has.u && ['u', 'ثبت نشده، حاضر حساب شده']].filter(Boolean).map(x => '<span><u class="' + x[0] + '"></u>' + x[1] + '</span>').join('') + '</div>';
  }
  const ckwSum = o => [o.n && toFa(o.n) + ' روز', o.oth && o.r1(o.oth) + ' ساعت اضافه', o.off && toFa(o.off) + ' غیبت', o.lv && toFa(o.lv) + ' مرخصی'].filter(Boolean).join('، ');
  const ckwMonthH = (D, o) => '<section>' + ckH('کارکرد ' + ckwMon(o.m), ckwSum(o), ckwSeg(D)) + ckwCal(D, o) + '</section>';

  /* ---- ستون کناری ---- */
  function ckwAcc(D, o){
    if(!o.p && !o.adv && !o.paid) return '<section>' + ckH('حساب ' + ckwMon(o.m)) + ckNone('دستمزد روزانه ثبت نشده', 'مبلغ ماه از روی آن حساب می‌شود') + '</section>';
    const F = o.ev.filter(e => e.st === 'done'), n = t => F.filter(e => e.t === t).reduce((s, e) => s + e.n, 0), un = t => (F.find(e => e.t === t) || {}).u || 'روز', R = (t, v) => v && [t, ckwR(v), 1];
    return '<section class="ckw-ac">' + ckH('حساب ' + ckwMon(o.m), '', ckMore('فیش', 'fin')) + ckKv([['کارکرد، ' + toFa(o.n) + ' روز', ckwM(o.base)], o.otw && ['اضافه‌کاری، ' + o.r1(o.oth) + ' ساعت', ckwM(o.otw)], o.bonus && ['تشویق، ' + toFa(n('bonus')) + ' ' + un('bonus'), ckwM(o.bonus)], R('جریمه، ' + toFa(n('fine')) + ' ' + un('fine'), o.fine), R('مساعده', o.adv)]
      .concat(o.xl.map(x => [x[0], +x[1] < 0 ? ckwR(+x[1]) : ckwM(+x[1]), +x[1] < 0]), [o.paid && ['پرداخت‌شده', ckwR(o.paid)], ['مانده', '<b>' + ckwM(o.rest) + (o.rest < 0 ? ' −' : '') + ' تومان</b>', o.rest < 0]]).filter(Boolean)) + '</section>';
  }
  function ckwBank(D){
    const w = D.w, ib = w.iban || '', cash = w.payMode === 'cash';
    return '<section>' + ckH('دستمزد و حساب', '', ckwLk(ib || w.payMode ? 'ویرایش' : 'ثبت حساب', 'bank')) + ckKv([['دستمزد روزانه', wrkPayAt(w) ? ckwM(wrkPayAt(w)) + ' تومان' : 'ثبت نشده', !wrkPayAt(w)], ['نحوهٔ پرداخت', CKW_PM[w.payMode] || 'ثبت نشده'], !cash && ['بانک', ib ? esc(wfBank(ib) || '—') + '، ' + (w.holder && nameKey(w.holder) !== nameKey(w.name) ? 'به نام ' + esc(w.holder) : 'به نام خودش') : ''], !cash && ['شبا', ib ? '<button type="button" class="ckw-ib" data-ckwgo="iban" title="کپی شماره شبا"><bdi dir="ltr">' + esc(toFa(ib.slice(0, 4) + ' … ' + ib.slice(-4))) + '</bdi></button>' : 'ثبت نشده', !ib], +w.cash && ['نقدی آخر ماه', ckwM(+w.cash) + ' تومان']].filter(x => x && x[1])) + '</section>';
  }
  /* استاد، شاگرد، هم‌گروه و مسئول این روزها */
  function ckwCrew(D){
    const w = D.w, km = String(w.role || '').match(WRK_KID_RE), ms = km && (workersAll || []).find(x => nameKey(x.name) === nameKey(km[1])), P = [], go = (x, s) => P.push('<button type="button" class="ckc-pp ckp-go" data-ckww="' + esc(ckwKey(x)) + '"><span class="av">' + esc(initialsOf(x.name)) + '</span><span><b>' + esc(x.name) + '</b><small>' + esc(s) + '</small></span></button>');
    if(ms) go(ms, (wrkRole(ms) || 'استادکار') + '، استادکار'); wrkKidsAll(w).forEach(x => go(x, 'شاگرد')); const pe = wrkPeersOf(w); pe.slice(0, 3).forEach(x => go(x, (wrkRole(x) || '') + '، گروه مشترک'));
    const e = D.last && D.last.engineer, d = e && ckDay(D.last.date_fa); if(e) P.push(ckpWho(e, D.now && D.now.engineer ? 'مسئول امروز' : 'آخرین مسئول، ' + d, ckT(() => personRow(e), null) ? ' data-ckwp="' + esc(e) + '"' : ''));
    return P.length ? '<section>' + ckH('گروه کار', pe.length > 3 ? 'و ' + toFa(pe.length - 3) + ' نفر دیگر' : '') + P.join('') + '</section>' : '';
  }

  /* ---- نمای کلی ---- */
  function ckwLead(D, o){
    const mn = ckwMon(o.m), now = ckwNowM(D, o.m); if(!o.p && !o.net) return ckeLead('دستمزد روزانه ثبت نشده', 'بدون آن مبلغ ماه حساب نمی‌شود', ckwBtn('ثبت دستمزد', 'pay', 1));
    if(o.rest <= 0) return ckeLead(o.paid ? 'حساب ' + mn + ' پرداخت شد' : o.rest < 0 ? ckwM(o.rest) + ' تومان بدهکار' : 'مبلغی برای ' + mn + ' نیست', o.paid ? ckwM(o.paid) + ' تومان' + (o.rest < 0 ? '، ' + ckwM(o.rest) + ' تومان بیشتر از حساب' : '') : o.adv ? 'مساعده بیشتر از کارکرد این ماه است' : '');
    return ckeLead(ckwM(o.rest) + ' تومان', 'قابل پرداخت ' + mn + (o.paid ? '، ' + ckwM(o.paid) + ' تومان پرداخت شده' : now ? '، تا امروز' : ''), ckwBtn('ثبت پرداخت', 'payout', 1));
  }
  const ckwPend = o => o.pend.length ? '<p class="ckc-nt ckw-nt">' + toFa(o.pend.length) + ' جریمه منتظر تأیید است و هنوز در حساب نیامده</p>' : '';
  /* پروندهٔ کارگر: چه هست و چه مانده */
  function ckwFile(D){
    const w = D.w, f = t => D.file.find(x => x.t === t), dl = x => x.e ? (dayKey(x.e) < dayKey(todayShamsi()) ? 'تمام شده، ' : 'تا ') + ckDay(x.e) : 'ثبت شد، ' + ckDay(x.d), ok = x => !!x && !(x.e && dayKey(x.e) < dayKey(todayShamsi()));
    const d = (t, s) => { const x = f(t); return [ok(x), t, x ? dl(x) : s, [x ? 'تمدید' : 'افزودن', ' data-ckwdoc="' + esc(t) + '"']]; }, G = D.gear.filter(x => !x.b), cash = w.payMode === 'cash';
    return [[!!D.role, 'سمت', D.role || 'ثبت نشده', ['ثبت', ' data-ckwgo="edit"']], [!!w.pno, 'کد پرسنلی', w.pno ? toFa(w.pno) : 'ثبت نشده', ['ثبت', ' data-ckwgo="edit"']], [!!wrkPayAt(w), 'دستمزد روزانه', wrkPayAt(w) ? tomanOrDash(wrkPayAt(w)) + ' تومان' : 'مبلغ ماه از روی آن حساب می‌شود', ['ثبت', ' data-ckwgo="pay"']],
      [cash || !!w.iban, 'شماره شبا', cash ? 'پرداخت نقدی' : w.iban ? 'بانک ' + (wfBank(w.iban) || '—') : 'بدون آن واریز ممکن نیست', ['ثبت', ' data-ckwgo="bank"']], [!!D.tel, 'شماره تماس', D.tel ? toFa(D.tel) : 'برای خبر دادن', ['ثبت', ' data-ckwgo="tel"']], d('کارت ملی', 'عکس یا فایل'), d('آموزش ایمنی', 'پیش از شروع کار لازم است'),
      [!!G.length, 'وسایل ایمنی', G.length ? G.slice(0, 4).map(x => x.t).join('، ') : 'تحویل داده نشده', ['تحویل', ' data-ckwgo="gear"']]];
  }
  function ckwAll(){
    const D = ckc.D; if(!D.L) return ckwWait(); if(D.st === 'start') return ckwStart(D); if(D.st === 'end') return ckwEnd(D);
    const o = ckwMonth(D, ckwSel(D)), i = D.ms.indexOf(o.m), pv = D.paid && i > 0 && ckwNowM(D, o.m) ? ckwMonth(D, D.ms[i - 1]) : null;
    return ckpG(ckwLead(D, o) + ckwPend(o) + (pv && pv.rest > 0 ? '<section class="ckw-pv">' + ckRow('wallet', 'a', 'حساب ' + ckwMon(pv.m) + ' باز است', ckwM(pv.rest) + ' تومان مانده', ckBtn('دیدن', ' data-ckcf="m:' + pv.m + '"')) + '</section>' : '') + ckwMonthH(D, o), ckwAcc(D, o) + ckwBank(D) + ckwCrew(D));
  }
  const ckwWait = () => ckpG(ckc.bad ? ckNone('سابقهٔ کارگر خوانده نشد', 'اینترنت را بررسی کنید', ckwBtn('تلاش دوباره', 'again', 1)) : '<div class="ckc-wt big"></div><div class="ckc-wt big ckw-w2"></div>', '');
  function ckwStart(D){
    const F1 = ckwFile(D), miss = F1.filter(x => !x[0]), o = ckwMonth(D, D.ms[D.ms.length - 1]), fut = dayKey(D.from) > dayKey(todayShamsi()), day = o.days.find(c => c.x && c.x.st !== 'off'), full = !miss.length, nx = miss[0], act = nx && nx[3] ? '<button type="button" class="ckc-bt pr"' + nx[3][1] + '>' + ({افزودن: 'افزودن ', تحویل: 'تحویل '}[nx[3][0]] || 'ثبت ') + nx[1] + '</button>' : '';
    const pr = [full ? 'ok' : 'now', 'تکمیل پرونده', full ? 'کامل شد' : toFa(miss.length) + ' مورد مانده'], fd = [fut ? (full ? 'now' : '') : 'ok', 'اولین روز کار', ckDay(D.from)], S = [['ok', 'ثبت نام', '']].concat(fut ? [pr, fd] : [fd, pr], [[!fut && full ? 'now' : '', 'اولین پرداخت', '']]);
    return ckpG((full && !fut ? ckwLead(D, o) : ckeLead(full ? 'آمادهٔ شروع کار' : toFa(miss.length) + ' مورد تا کامل شدن پرونده', 'کارگر تازه، از ' + ckDay(D.from), act)) + ckeStep(S) + ckwPend(o)
      + '<section>' + ckH('پرونده', toFa(F1.length - miss.length) + ' از ' + toFa(F1.length)) + '<div class="ckw-2">' + F1.map(ckeChk).join('') + '</div></section>' + (fut ? '' : ckwMonthH(D, ckwMonth(D, ckwSel(D)))), (fut ? '' : ckwAcc(D, ckwMonth(D, ckwSel(D)))) + ckwBank(D) + ckwCrew(D));
  }
  function ckwEnd(D){
    const o = ckwMonth(D, D.endM), E = D.end, G = D.gear.filter(x => !x.b), done = E.sg && o.rest <= 0, w = D.w, pl = D.ms.slice(-4, -1).map(m => ckwMonth(D, m)).filter(x => D.paid && x.rest > 0);
    const old = pl.reduce((s, x) => s + x.rest, 0), S = [[D.past ? 'ok' : 'now', 'آخرین روز', D.to ? ckDay(D.to) : 'ثبت نشده'], [E.sg || o.paid ? 'ok' : D.past ? 'now' : '', 'حساب نهایی', ckwM(o.net) + ' تومان'], [E.sg ? 'ok' : o.paid ? 'now' : '', 'امضای برگه', E.sg ? ckDay(E.sg) : ''], [done ? 'ok' : E.sg ? 'now' : '', 'پرداخت', done ? 'انجام شد' : '']];
    const chk = [[!o.auto, 'کارکرد روزهای آخر', o.auto ? toFa(o.auto) + ' روز ' + ckwMon(o.m) + ' ثبت نشده و حاضر حساب شده' : 'همهٔ روزها ثبت شده', ['دیدن', ' data-ckcgo="work"']], [!G.length, 'وسایل تحویلی', G.length ? G.map(x => x.t).join('، ') + ' برنگشته' : D.gear.length ? 'همه برگشته' : 'چیزی تحویل نگرفته', ['دیدن', ' data-ckcgo="docs"']]]
      .concat(pl.map(x => [false, 'حساب ' + ckwMon(x.m), tomanOrDash(x.rest) + ' تومان مانده', ['دیدن', ' data-ckcgo="fin" data-ckcset="m:' + x.m + '"']]), [[!!E.sg, 'امضای کارگر', E.sg ? ckDay(E.sg) : 'روی برگهٔ تسویه', ['ثبت امضا', ' data-ckwgo="sign"']]]);
    return ckpG((done ? ckeLead('تسویه شد', ckwM(o.paid) + ' تومان پرداخت شد', ckwBtn('برگهٔ تسویه', 'pend')) : ckeLead(ckwM(o.rest) + ' تومان' + (o.rest < 0 ? ' بدهکار' : ''), 'مانده تا تسویه' + (old ? '، و ' + ckwM(old) + ' تومان از ماه‌های قبل' : ''), o.rest > 0 && E.sg ? ckwBtn('ثبت پرداخت', 'payout', 1) : ckwBtn('برگهٔ تسویه', 'pend', 1))) + ckeStep(S) + ckwPend(o)
      + '<section>' + ckH('حساب نهایی', '', done ? '' : ckwLk('افزودن ردیف', 'endadd')) + ckwSlip(D, o, 1) + '</section>',
      ckSec('جدا شدن از کار', [['شروع', D.from && ckDay(D.from)], ['آخرین روز', D.to && ckDay(D.to)], ['دلیل', E.why && esc(E.why)], ['شماره تماس', D.tel && '<bdi>' + esc(toFa(D.tel)) + '</bdi>']]) + '<div class="ckc-ac ckp-2b">' + ckwBtn('برگشت به کار', 'back') + ckwBtn(E.why ? 'تغییر دلیل' : 'ثبت دلیل', 'why') + '</div>'
      + '<section>' + ckH('پیش از تسویه', toFa(chk.filter(x => x[0]).length) + ' از ' + toFa(chk.length)) + chk.map(ckeChk).join('') + '</section>' + ckwBank(D));
  }

  /* ---- فیش ماه: هر سطر مقدار، نرخ و مبلغ ---- */
  function ckwRows(D, o){
    const p = o.p, a = o.days.find(c => c.x), b = o.days.filter(c => c.x).pop(), rg = a ? ckDay(a.d) + (a === b ? '' : ' تا ' + ckDay(b.d)) : 'روز کاری ندارد', W = new Set(o.days.filter(c => c.x && c.x.st !== 'off').map(c => wrkPayAt(D.w, c.d))), rt = W.size > 1 ? 'دستمزد این ماه عوض شده' : ckwM(p);
    const L = [{t: 'کارکرد روزانه', s: rg, q: toFa(o.n) + ' روز', r: rt, n: o.base}]; if(o.oth) L.push({t: 'اضافه‌کاری', s: toFa(o.on) + ' نوبت', q: o.r1(o.oth) + ' ساعت', r: W.size > 1 ? '' : ckwM(p / 9), n: o.otw});
    o.ev.filter(e => e.st === 'done').forEach(e => L.push({t: e.t === 'fine' ? 'جریمه' : 'تشویق', s: esc(toFa([e.why, ckDay(e.d)].filter(Boolean).join('، '))), q: toFa(e.n) + ' ' + esc(e.u || 'روز'), r: '', n: e.t === 'fine' ? -e.amt : e.amt}));
    o.x.filter(x => x.t === 'a').forEach(x => L.push({t: 'مساعده', s: esc(toFa([x.h, ckDay(x.d), x.w].filter(Boolean).join('، '))), q: '', r: '', n: -x.n, i: x.i}));
    o.xl.forEach((x, i) => L.push({t: esc(toFa(x[0])), s: '', q: '', r: '', n: +x[1] || 0, e: i})); return L;
  }
  const ckwDel = (at, t) => '<button type="button" class="ckc-bt i ckw-x"' + at + ' aria-label="حذف ' + t + '" title="حذف">' + icon('trash') + '</button>';
  function ckwSlip(D, o, end){
    const row = x => '<div class="ckw-t"><span><b>' + x.t + '</b><small>' + x.s + '</small></span><span>' + x.q + '</span><span>' + x.r + '</span><span class="' + (x.n < 0 ? 'r' : '') + '">' + (x.n < 0 ? ckwR(x.n) : ckwM(x.n)) + '</span>' + (x.i ? ckwDel(' data-ckwdel="' + esc(o.m + '¦' + x.i) + '"', 'مساعده') : x.e != null ? ckwDel(' data-ckwend="' + x.e + '"', 'ردیف') : '<i></i>') + '</div>';
    return '<div class="ckw-t h"><span>شرح</span><span>مقدار</span><span>نرخ</span><span>مبلغ (تومان)</span><i></i></div>' + ckwRows(D, o).map(row).join('') + '<div class="ckw-t s"><span><b>' + (end ? 'جمع' : 'خالص ' + ckwMon(o.m)) + '</b></span><span></span><span></span><span class="' + (o.net < 0 ? 'r' : '') + '">' + ckwM(o.net) + (o.net < 0 ? ' −' : '') + '</span><i></i></div>'
      + (D.fx && end !== 2 ? '<p class="ckc-nt ckw-nt">' + toFa(D.fx) + ' روز جریمهٔ بی‌تاریخ در مشخصاتش هست و خودکار کم نشده</p>' : '');
  }
  function ckwFin(){
    const D = ckc.D; if(!D.L) return ckwWait(); const o = ckwMonth(D, ckwSel(D)), P = o.x.filter(x => x.t === 'p'), OLD = D.ms.filter(m => m !== o.m).reverse().map(m => ckwMonth(D, m)).filter(x => x.n || x.oth || x.x.length);
    const st = x => { const L = x.x.filter(y => y.t === 'p'); return !L.length ? (x.net > 0 ? 'پرداخت ثبت نشده' : '') : (x.rest > 0 ? '<em class="a">' + ckwM(x.rest) + ' تومان مانده</em>' : 'پرداخت شد، ' + ckDay(L[L.length - 1].d)); };
    return ckpG('<section>' + ckH('فیش ' + ckwMon(o.m), ckwNowM(D, o.m) ? 'تا امروز' : '', ckwSeg(D)) + ckwSlip(D, o) + '<div class="ckw-ab">' + (o.rest > 0 ? ckwBtn('ثبت پرداخت', 'payout', 1) : '') + (D.past ? '' : ckwBtn('مساعده', 'adv')) + '<button type="button" class="ckc-bt" data-ckwgo="pslip">' + icon('printer') + 'فیش کاغذی</button></div></section>'
      + (OLD.length ? '<section>' + ckH('ماه‌های دیگر') + ckCut('om', OLD, 6, x => '<button type="button" class="ckw-t ckw-o" data-ckcf="m:' + x.m + '"><span><b>' + ckwMon(x.m) + '</b></span><span>' + (ckwSum(x) || '—') + '</span><span><small>' + st(x) + '</small></span><span>' + (x.net || x.p ? ckwM(x.net) + (x.net < 0 ? ' −' : '') : '<small>دستمزد ثبت نشده</small>') + '</span><i></i></button>') + '</section>' : ''),
      '<section>' + ckH('پرداخت ' + ckwMon(o.m), P.length ? ckwM(o.paid) + ' تومان' : '') + (P.length ? P.map(x => '<div class="ckc-rw"><i>' + icon('money') + '</i><span><b>' + ckwM(+x.n) + ' تومان</b><small>' + esc(toFa([ckDay(x.d), x.h, x.w].filter(Boolean).join('، '))) + '</small></span>' + ckwDel(' data-ckwdel="' + esc(o.m + '¦' + x.i) + '"', 'پرداخت') + '</div>').join('') + (o.rest > 0 ? '<p class="ckc-nt">' + ckwM(o.rest) + ' تومان مانده</p>' : '') : ckNone('پرداختی ثبت نشده')) + '</section>' + ckwBank(D)
      + (D.w.ph && D.w.ph.length ? ckSec('تغییر دستمزد', D.w.ph.slice().reverse().map(x => ['از ' + ckwMon(x.m), ckwM(+x.p) + ' تومان'])) : ''));
  }
  /* ---- کارکرد: روزهای همان ماه، جدیدترین اول ---- */
  function ckwWork(){
    const D = ckc.D; if(!D.L) return ckwWait(); const o = ckwMonth(D, ckwSel(D)), A = o.days.filter(c => c.x).reverse(), cnt = f => { const M = {}; A.forEach(c => { const v = c.x.st !== 'off' && c.x.rec && String(c.x.rec[f] || '').trim(); if(v) M[v] = (M[v] || 0) + 1; }); return Object.keys(M).sort((a, b) => M[b] - M[a]).slice(0, 5).map(k => [k, M[k]]); };
    const row = c => { const x = c.x, r = x.rec || {}, off = x.st === 'off', T = x.rec && (r.t_in || r.t_out) ? [r.t_in, r.t_out] : null;
      return '<div class="ckw-d"><span><b>' + ckDay(c.d) + '</b><small>' + AX_WD[axWd(c.d)] + '</small></span><span><b>' + esc(toFa(off ? (c.lv ? r.activity : 'غایب') : r.activity || (x.auto ? 'ثبت نشده' : 'حاضر'))) + '</b><small>' + esc(toFa([!off && r.zone, off && !c.lv && r.activity, x.auto && 'حاضر حساب شده', x.st === 'disc' && 'با تذکر انضباطی'].filter(Boolean).join('، '))) + '</small></span><span><b>' + esc(r.engineer || '') + '</b><small>' + (T && !off ? esc(toFa(T[0] || '؟')) + ' تا ' + esc(toFa(T[1] || '؟')) : '') + '</small></span><em class="' + (off && !c.lv ? 'r' : '') + '">' + (off ? c.lb : o.r1(x.hc) + ' ساعت' + (x.o ? '<small>' + o.r1(x.o) + ' اضافه</small>' : '')) + '</em></div>'; };
    const bar = (t, L) => { const mx = L.length ? L[0][1] : 1; return L.length ? '<section>' + ckH(t) + L.map(x => '<div class="ckw-b"><span>' + esc(toFa(x[0])) + '</span><em>' + toFa(x[1]) + ' روز</em><i><u style="width:' + Math.round(x[1] / mx * 100) + '%"></u></i></div>').join('') + '</section>' : ''; };
    return ckpG(ckeLead(o.r1(o.hrs + o.oth) + ' ساعت در ' + ckwMon(o.m), ckwSum(o)) + '<section>' + ckH('روزهای کار', o.auto ? toFa(o.auto) + ' روز ثبت نشده' : '', ckwSeg(D)) + (A.length ? ckCut('wd', A, 12, row) : ckNone('در این ماه کارکردی ندارد')) + '</section>',
      bar('چه کار کرده', cnt('activity')) + bar('کجا بوده', cnt('zone')) + bar('با چه کسی', cnt('engineer')) + (D.ms.length > 1 ? ckSec('ماه به ماه', D.ms.slice(-6).reverse().map(m => { const x = ckwMonth(D, m); return [ckwMon(m), ckwSum(x) || 'بی‌کارکرد']; })) : ''));
  }
  /* ---- مدارک و وسایل ---- */
  function ckwDocs(){
    const D = ckc.D; if(!D.L) return ckwWait(); const t = dayKey(todayShamsi()), F1 = ckwFile(D), miss = F1.filter(x => !x[0]), out = D.gear.filter(x => !x.b), bk = D.gear.filter(x => x.b);
    const card = f => { const A = f.u ? attachList(f.u) : [], ex = f.e && dayKey(f.e) < t; return '<div class="ckc-dc"' + (A.length ? ' data-fvl="' + esc(f.u) + '" data-fvtitle="' + esc(f.t + '، ' + D.name) + '"' : '') + '><button type="button" class="o"' + (A.length ? ' data-fv="0"' : ' disabled') + '><span class="tp">' + icon(f.t === 'آموزش ایمنی' ? 'shield-check' : f.t === 'عکس' ? 'image' : /گواهی/.test(f.t) ? 'medal' : 'identification-card') + '<em>' + (A.length ? 'فایل دارد' : 'بی‌فایل') + '</em></span><b>' + esc(toFa(f.w || f.t)) + '</b><small' + (ex ? ' class="r"' : '') + '>' + (f.e ? (ex ? 'تمام شده، ' : 'اعتبار تا ') + ckDay(f.e) : ckDay(f.d)) + '</small></button><span class="ckc-dl">' + ckwDel(' data-ckwfd="' + esc(f.i) + '"', f.t) + '</span></div>'; };
    const g = x => '<div class="ckc-rw"><i class="' + (x.b ? 'no' : '') + '">' + icon('hard-hat') + '</i><span><b>' + esc(toFa(x.t)) + '</b><small>' + (x.b ? 'برگشت، ' + ckDay(x.b) : 'تحویل ' + ckDay(x.d)) + '</small></span>' + (x.b ? '' : ckBtn('برگشت', ' data-ckwgb="' + esc(x.i) + '"')) + '</div>';
    return ckpG('<section>' + ckH('مدارک', D.file.length ? toFa(D.file.length) + ' مورد' : '', '<span class="ckc-hb">' + ckwBtn('افزودن مدرک', 'doc') + '</span>') + (D.file.length ? '<div class="ckc-dg">' + D.file.map(card).join('') + '</div>' : ckNone('مدرکی ثبت نشده', 'کارت ملی، عکس، آموزش ایمنی و گواهی مهارت')) + '</section>',
      '<section>' + ckH('وسایل تحویلی', out.length ? toFa(out.length) + ' مورد نزدش' : '', D.past ? '' : ckwLk('تحویل', 'gear')) + (D.gear.length ? out.map(g).join('') + ckCut('gb', bk, 3, g) : ckNone('چیزی تحویل نگرفته')) + '</section>' + (miss.length ? '<section>' + ckH('در پرونده نیست', toFa(miss.length) + ' مورد') + miss.map(ckeChk).join('') + '</section>' : ''));
  }

  /* ---- نوسازی پس از ثبت: فقط همین کارت ---- */
  function ckwSync(){ const me = ckc; if(!me || me.kind !== CKC_KIND.wrk || !me.bg.isConnected) return; me.D = ckwData(me.D.key); ckpTop(me); ckPaint(); ckwPhoto(me); }
  async function ckwFetch(me, live){
    me.bad = 0; try{ await wrkLoadWorkers(); const w = ckwOf(me.D.key); if(!w){ me.bad = 1; if(live()) ckPaint(); return; } const L = await ckwLoad(w); if(!live()) return; me.L = L; ckwSync(); }
    catch(e){ me.bad = 1; if(live()) ckPaint(); }
  }
  /* عکس پرونده جای حروف نام */
  function ckwPhoto(me){ const f = me.D.file.find(x => x.t === 'عکس' && x.u), a = f && attachList(f.u)[0], bx = me.bg.querySelector('.ckc-av'), h = a && wsImgFull(a); if(h && bx && bx.dataset.f !== f.i){ bx.dataset.f = f.i; bx.innerHTML = h; } }

  /* ---- ثبت‌ها ---- */
  const ckwErr = e => showDialog('err', 'ثبت نشد', friendlyErr(e)), ckwToday = () => normDate(todayShamsi());
  async function ckwMoney(me, t){
    const D = me.D, m = ckwSel(D), o = ckwMonth(D, m), pay = t === 'p', hw = D.w.payMode === 'cash' ? 'نقدی' : 'واریز';
    const r = await askForm(pay ? 'ثبت پرداخت ' + ckwMon(m) : 'مساعده', {kind: 'none', sub: D.name, more: [{k: 'n', t: 'مبلغ (ریال)', kind: 'money', need: 1, v: pay && o.rest > 0 ? o.rest : ''}, {k: 'd', t: 'تاریخ', kind: 'date', need: 1, v: ckwToday()}, {k: 'w', t: 'توضیح یا شمارهٔ پیگیری (اختیاری)'}], pick: {t: 'نحوه', opts: ['واریز', 'نقدی'], v: pay ? hw : 'نقدی'}, ok: 'ثبت'});
    if(!r || !+r.x.n) return; const mm = pay ? m : dayKey(r.x.d).slice(0, 7);
    if(!pay && D.ms.indexOf(mm) === -1) return showDialog('warn', 'تاریخ درست نیست', 'مساعده باید در ماهی باشد که کارگر در پروژه بوده است.');
    await ckwAddMoney(me, mm, {t, d: r.x.d, n: +r.x.n, h: r.pick, w: r.x.w}); if(!pay && mm !== m){ me.f.m = mm; ckPaint(); } shrToast(pay ? 'پرداخت ثبت شد' : 'مساعده ثبت شد');
  }
  async function ckwEvAsk(me, t){
    const D = me.D, r = await askForm(t === 'fine' ? 'جریمه' : 'تشویق', {kind: 'line', sub: D.name, label: 'دلیل', need: 1, needT: 'دلیل را انتخاب کنید یا بنویسید.', why: WSH_WHY[t], more: [{k: 'n', t: 'چند روز', kind: 'num', need: 1, v: '1'}, {k: 'd', t: 'تاریخ', kind: 'date', need: 1, v: ckwToday()}], ok: 'ثبت', test: () => ''});
    if(!r || !+r.x.n) return; await wrkEvSave(D.w, 'daily', r.x.d, {t, n: +r.x.n, u: 'روز', why: r.v}); await wrkLoadWorkers(true); ckwFetch(me, () => ckc === me && me.bg.isConnected);
  }
  async function ckwDocAsk(me, ty){
    const D = me.D, r = await askForm(ty ? 'ثبت ' + ty : 'مدرک تازه', {kind: 'none', sub: D.name, more: (ty ? [] : [{k: 't', t: 'نوع', opts: CKW_DOC, v: CKW_DOC[0]}, {k: 'w', t: 'عنوان (اختیاری)'}]).concat([{k: 'd', t: 'تاریخ', kind: 'date', need: 1, v: ckwToday()}, {k: 'e', t: 'پایان اعتبار (اگر دارد)', kind: 'date'}]), file: 'انتخاب عکس یا فایل', ok: 'ثبت'});
    if(!r) return; let u = ''; if(r.file){ let f = r.file; try{ f = await upPrep(f); }catch(e){} u = await upEnqueue(() => upTry(f, null, 'worker')); }
    const old = ty && D.file.find(x => x.t === ty); await ckwPut(me, 'd:' + (old ? old.i : ckwNewId()), v => Object.assign(v, {t: ty || r.x.t, w: r.x.w || v.w || '', d: r.x.d, e: r.x.e || '', u: u || v.u || '', by: wrkMe()})); shrToast('مدرک ثبت شد');
  }
  const ckwF = (me, f) => ckwPut(me, 'f', v => { f(v); return v; }), ckwEndF = (me, f) => ckwF(me, v => { v.end = v.end || {}; f(v.end); });
  const CKW_GO = {
    again: me => { ckPaint(); return ckwFetch(me, () => ckc === me && me.bg.isConnected); }, payout: me => ckwMoney(me, 'p'), adv: me => ckwMoney(me, 'a'), fine: me => ckwEvAsk(me, 'fine'), bonus: me => ckwEvAsk(me, 'bonus'), doc: me => ckwDocAsk(me, ''),
    tel: async me => { const v = await askText('شماره تماس', {sub: me.D.name, label: 'موبایل یا تلفن', v: me.D.tel, ph: '۰۹۱۲…', test: x => x && !/^0?\d{8,11}$/.test(toEn(x).replace(/[\s-]/g, '')) ? 'شماره را کامل بنویسید.' : ''}); if(v == null) return; await ckwF(me, f => { f.tel = toEn(v).replace(/[\s-]/g, ''); }); shrToast('شماره ثبت شد'); },
    bank: async me => { const w = me.D.w, K = Object.keys(CKW_PM), r = await askForm('حساب و نحوهٔ پرداخت', {kind: 'line', top: 1, sub: w.name, label: 'شماره شبا', v: '', ph: w.iban ? toFa(w.iban) : 'IR و ۲۴ رقم', test: v => wfIbanOk(wfIban(v)) ? '' : 'شبا با IR شروع می‌شود و ۲۴ رقم دارد.', more: [{k: 'h', t: 'صاحب حساب (خالی یعنی خود کارگر)', v: w.holder || ''}, {k: 'c', t: 'نقدی آخر ماه (ریال)', kind: 'money', v: w.cash || ''}], pick: {t: 'نحوهٔ پرداخت', opts: K.map(k => CKW_PM[k]), v: CKW_PM[w.payMode || 'bank']}});
      if(!r) return; await wfSave(w, {iban: wfIban(r.v) || w.iban || '', ph: w.ph || [], holder: r.x.h, pm: K.find(k => CKW_PM[k] === r.pick) || '', cash: +r.x.c || 0}); shrToast('حساب ثبت شد'); ckwSync(); },
    iban: async me => { if(await copyText(me.D.w.iban)) shrToast('شماره شبا کپی شد'); },
    pay: async me => { const D = me.D, w = D.w, now = wrkPayAt(w), r = await askForm('دستمزد روزانه', {kind: 'none', sub: w.name, more: [{k: 'p', t: 'مبلغ هر روز (ریال)', kind: 'money', need: 1, v: now || ''}, {k: 'm', t: 'از ماه', opts: D.ms.slice(-6).reverse().map(ckwMon), v: ckwMon(D.ms[D.ms.length - 1])}], text: now ? 'ماه‌های قبل با دستمزد قبلی حساب می‌مانند.' : ''}); if(!r || !+r.x.p) return;
      const m = D.ms.find(x => ckwMon(x) === r.x.m); await wfSave(w, {iban: w.iban || '', ph: (w.ph || []).filter(x => x.m !== m).concat([{m, p: +r.x.p}])}); shrToast('دستمزد ثبت شد'); ckwSync(); },
    gear: async me => { const r = await askForm('تحویل وسیله', {kind: 'line', sub: me.D.name, label: 'وسیله', need: 1, why: CKW_GEAR, more: [{k: 'd', t: 'تاریخ تحویل', kind: 'date', need: 1, v: ckwToday()}]}); if(!r) return; for(const t of r.v.split('، ').map(x => x.trim()).filter(Boolean)) await ckwPut(me, 'g:' + ckwNewId(), () => ({t, d: r.x.d, by: wrkMe()})); shrToast('تحویل ثبت شد'); },
    sign: async me => { const r = await askForm('امضای برگهٔ تسویه', {kind: 'none', sub: me.D.name, more: [{k: 'd', t: 'تاریخ امضا', kind: 'date', need: 1, v: ckwToday()}], file: 'عکس برگهٔ امضاشده'}); if(!r) return; if(r.file){ const u = await upEnqueue(() => upTry(r.file, null, 'worker')); await ckwPut(me, 'd:' + ckwNewId(), () => ({t: 'سایر', w: 'برگهٔ تسویه', d: r.x.d, u, by: wrkMe()})); } await ckwEndF(me, e => { e.sg = r.x.d; }); shrToast('امضا ثبت شد'); },
    endadd: async me => { const r = await askForm('ردیف حساب نهایی', {kind: 'line', sub: me.D.name, label: 'عنوان', need: 1, why: ['مرخصی استفاده‌نشده', 'عیدی', 'سنوات', 'وسیلهٔ برنگشته'], more: [{k: 'n', t: 'مبلغ (ریال)', kind: 'money', need: 1}], pick: {t: 'نوع', opts: ['به سود کارگر', 'کم شود'], v: 'به سود کارگر'}}); if(!r || !+r.x.n) return; await ckwEndF(me, e => { e.L = (e.L || []).concat([[r.v.slice(0, 80), r.pick === 'کم شود' ? -r.x.n : +r.x.n]]); }); shrToast('ردیف اضافه شد'); },
    why: async me => { const v = await askText('دلیل جدا شدن', {sub: me.D.name, label: 'دلیل', v: me.D.end.why || '', why: ['پایان کار', 'انصراف خودش', 'غیبت زیاد', 'کیفیت کار', 'پایان قرارداد']}); if(v == null) return; await ckwEndF(me, e => { e.why = v; }); shrToast('ثبت شد'); },
    leave: async me => { if(await wrkMove(me.D.w, false, ckwToday())) ckwSync(); }, back: async me => { if(await wrkMove(me.D.w, true, ckwToday())) ckwSync(); },
    edit: (me, back) => { const w = me.D.w; back(); ckwEditGo(w); }, pslip: me => ckwPrint(me.D, ckwMonth(me.D, ckwSel(me.D)), 0), pend: me => ckwPrint(me.D, ckwMonth(me.D, me.D.endM), 1)
  };
  /* فرم کامل مشخصات در «مدیریت کارگران»، پنل همین کارگر باز */
  function ckwEditGo(w){ const id = String(w.id || w.code || ''); wrkTab = 'man'; wrkManQ = ''; wrkManRole = ''; wrkManOpen.clear(); wrkManOpen.add(id); homeWrite('labor');
    let n = 0; const t = setInterval(() => { const c = document.querySelector('[data-wrk="man"]'), r = document.querySelector('#wmRows .wman-row.open'); if(r || ++n > 25) return clearInterval(t); if(c && !c.classList.contains('on')) c.click(); }, 160); }

  /* ---- برگهٔ کاغذی: فیش ماه یا تسویه ---- */
  const CKW_CSS = '.ckw-pr{font-family:var(--ffp),Tahoma,sans-serif;direction:rtl;color:#15171b;font-size:12px;line-height:1.9;} .ckw-pr h1{font-size:18px;margin:0;} .ckw-pr .hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1.5px solid #15171b;padding-bottom:10px;margin-bottom:16px;} .ckw-pr .hd div:last-child{text-align:left;color:#555;}'
    + '.ckw-pr .kv{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 24px;margin-bottom:18px;} .ckw-pr .kv span{color:#666;} .ckw-pr table{width:100%;border-collapse:collapse;} .ckw-pr :is(th,td){padding:8px 6px;text-align:right;border-bottom:1px solid #dcdfe4;} .ckw-pr th{font-weight:600;color:#666;} .ckw-pr :is(th,td):last-child{text-align:left;white-space:nowrap;} .ckw-pr td small{display:block;color:#666;font-size:10.5px;} .ckw-pr .s td{border-bottom:0;border-top:1.5px solid #15171b;font-size:15px;font-weight:700;}'
    + '.ckw-pr .sg{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:64px;} .ckw-pr .sg div{border-top:1px solid #999;padding-top:6px;text-align:center;color:#555;} .ckw-pr .nt{margin-top:16px;color:#444;}';
  function ckwPrint(D, o, end){
    const w = D.w, pj = ckT(() => pjCur().name, ''), kv = [['نام', esc(D.name)], ['سمت', esc(D.role || '—')], ['کد پرسنلی', esc(toFa(w.pno || '—'))], end && ['آخرین روز', D.to ? ckDay(D.to) : '—'], ['نحوهٔ پرداخت', CKW_PM[w.payMode] || '—'], w.iban && ['شبا', '<bdi dir="ltr">' + esc(toFa(w.iban)) + '</bdi>']].filter(Boolean), t = end ? 'برگهٔ تسویه' : 'فیش ' + ckwMon(o.m);
    const row = x => '<tr><td>' + x.t + (x.s ? '<small>' + x.s + '</small>' : '') + '</td><td>' + x.q + '</td><td>' + x.r + '</td><td>' + (x.n < 0 ? ckwR(x.n) : ckwM(x.n)) + '</td></tr>', S = (a, v) => '<tr class="s"><td>' + a + '</td><td></td><td></td><td>' + ckwM(v) + (v < 0 ? ' −' : '') + ' تومان</td></tr>';
    prPrint('<section class="ckw-pr"><style>' + CKW_CSS + '</style><div class="hd"><div><h1>' + t + '</h1>' + esc(pj) + '</div><div>' + esc(toFa(todayShamsi())) + '</div></div><div class="kv">' + kv.map(x => '<div><span>' + x[0] + ':</span> ' + x[1] + '</div>').join('') + '</div><table><thead><tr><th>شرح</th><th>مقدار</th><th>نرخ</th><th>مبلغ (تومان)</th></tr></thead><tbody>' + ckwRows(D, o).map(row).join('') + S('جمع', o.net) + (o.paid ? row({t: 'پرداخت‌شده', s: '', q: '', r: '', n: -o.paid}) + S('مانده', o.rest) : '') + '</tbody></table>'
      + (end ? '<p class="nt">با امضای این برگه، حساب کارکرد کارگر تا آخرین روز کار با مبلغ بالا بسته می‌شود.</p>' : '') + '<div class="sg"><div>کارگر</div><div>سرپرست کارگاه</div><div>حسابداری</div></div></section>', t + '، ' + D.name);
  }

  CKC_KIND.wrk = {ty: 'wrk', okT: '', lg: [['mn', 'پول، تشویق و جریمه'], ['ab', 'غیبت و مرخصی'], ['wk', 'همکاری'], ['fl', 'مدارک و وسایل'], ['ed', 'ویرایش گزارش']], tabs: [['all', 'نمای کلی'], ['work', 'کارکرد'], ['fin', 'حساب و پرداخت'], ['docs', 'مدارک'], ['log', 'تاریخچه']], view: {all: ckwAll, work: ckwWork, fin: ckwFin, docs: ckwDocs, log: () => ckc.D.L ? ckLog() : ckwWait()}, data: ckwData, who: 'کارگر', open: k => ckwOpen(k),
    sub: D => { const n = D.now, off = n && String(n.state || 'ok') === 'off'; return [D.role || 'سمت تعیین نشده', D.w.pno && 'کد ' + toFa(D.w.pno), !D.L ? '' : D.st === 'end' ? (D.to ? (D.past ? 'جدا شده از ' : 'آخرین روز ') + ckDay(D.to) : 'جدا شده') : D.st === 'start' && dayKey(D.from) > dayKey(todayShamsi()) ? 'از ' + ckDay(D.from) : n ? (off ? (CKW_LEAVE.test(String(n.activity || '')) ? 'امروز مرخصی' : 'امروز غایب') : 'امروز سر کار') : '']; },
    act: D => (D.tel ? '<a class="ckc-bt pr" href="tel:' + esc(D.tel) + '" title="' + esc(toFa(D.tel)) + '">' + icon('phone') + 'تماس</a>' : ckAct('ثبت شماره', 'phone', ' data-ckwgo="tel"', 1)) + (D.past ? ckAct('برگهٔ تسویه', 'printer', ' data-ckwgo="pend"') : ckAct('مساعده', 'money', ' data-ckwgo="adv"')),
    menu: D => { const g = (ic, t, k) => [ic, t, ' data-ckwgo="' + k + '"']; return [g('pencil-simple', 'ویرایش مشخصات', 'edit'), !D.past && g('thumbs-up', 'تشویق', 'bonus'), !D.past && g('thumbs-down', 'جریمه', 'fine'), !D.past && g('chart-line-up', 'تغییر دستمزد', 'pay'), D.tel && g('phone', 'تغییر شماره تماس', 'tel'), g('file-plus', 'افزودن مدرک', 'doc'), !D.past && g('hard-hat', 'تحویل وسیله', 'gear'), D.here ? g('sign-out', 'جدا شدن از کار', 'leave') : g('sign-in', 'برگشت به کار', 'back')].filter(Boolean); },
    load(me, live){ ckwFetch(me, live); },
    click(q, me, back){ let b; const D = me.D, run = (el, p) => { el.disabled = true; Promise.resolve(p).catch(ckwErr).finally(() => { el.disabled = false; }); return true; }, ask = (t, s, ok) => askConfirm(t, s, ok || 'حذف');
      if((b = q('[data-ckwgo]'))){ if(!me.L && ['again', 'edit'].indexOf(b.dataset.ckwgo) === -1) return true; return run(b, CKW_GO[b.dataset.ckwgo](me, back)); }
      if((b = q('[data-ckwmw]'))){ me.mw = Math.max(0, (me.mw || 0) + +b.dataset.ckwmw); ckPaint(); return true; }
      if((b = q('[data-ckww]'))){ const k = b.dataset.ckww; back(); ckwOpen(k); return true; }
      if((b = q('[data-ckwp]'))){ back(); openProfile(b.dataset.ckwp); return true; }
      if((b = q('[data-ckwdoc]'))) return run(b, ckwDocAsk(me, b.dataset.ckwdoc));
      if((b = q('[data-ckwdel]'))){ const [m, i] = b.dataset.ckwdel.split('¦'), x = ckwMonth(D, m).x.find(y => y.i === i); return run(b, x && ask(x.t === 'a' ? 'حذف مساعده' : 'حذف پرداخت', tomanOrDash(+x.n) + ' تومان، ' + ckDay(x.d) + ' حذف شود؟').then(async y => { if(y){ await ckwDelMoney(me, m, i); shrToast('حذف شد'); } })); }
      if((b = q('[data-ckwend]'))){ const x = (D.end.L || [])[+b.dataset.ckwend]; return run(b, x && ask('حذف ردیف', '«' + x[0] + '» از حساب نهایی حذف شود؟').then(async y => { if(y) await ckwEndF(me, e => { const i = (e.L || []).findIndex(z => z[0] === x[0] && +z[1] === +x[1]); if(i !== -1) e.L.splice(i, 1); }); })); }
      if((b = q('[data-ckwfd]'))){ const f = D.file.find(x => x.i === b.dataset.ckwfd); return run(b, f && ask('حذف مدرک', '«' + (f.w || f.t) + '» حذف شود؟').then(async y => { if(y){ await ckwPut(me, 'd:' + f.i, () => null); shrToast('حذف شد'); } })); }
      if((b = q('[data-ckwgb]'))){ const i = b.dataset.ckwgb; return run(b, askForm('برگشت وسیله', {kind: 'date', label: 'تاریخ برگشت', need: 1, v: ckwToday(), sub: D.name}).then(async r => { if(r){ await ckwPut(me, 'g:' + i, v => Object.assign(v, {b: r.v})); shrToast('برگشت ثبت شد'); } })); }
      return false; }};
  /* کارت با کلید کارگر (کد، وگرنه نام) باز می‌شود. اطلاعات مالی دارد؛ بی مدیریت کارگران باز نمی‌شود */
  async function ckwOpen(key, tab){ if(!wrkCanManage()) return; await wrkLoadWorkers(); if(ckwOf(key)) ckcOpen(String(key), tab || '', 'wrk'); }
  /* نام کارگر در فهرست‌ها: برای مدیر کارگران، درِ کارت */
  const ckwNm = (k, n, plain) => wrkCanManage() ? '<button type="button" class="ckw-nm" data-ckwopen="' + esc(k) + '" title="کارت کارگر">' + esc(n) + '</button>' : plain ? esc(n) : '<b>' + esc(n) + '</b>';
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ckwopen]'); if(!b) return; e.stopPropagation(); e.preventDefault(); ckwOpen(b.dataset.ckwopen); }, true);
