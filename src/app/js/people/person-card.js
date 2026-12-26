  /* ====== کارت شخص: نما ======
     همان اسکلت کارت پیمانکار (js/contractors/ctr-card.js) و همان سطر صف، مرحله‌ها و چک‌لیست کارت کارفرما (emp-card.js).
     نمای کلی به مرحلهٔ خود شخص نگاه می‌کند: عضو تازه «تا شروع کار»، در حال کار «کارهای باز»، در حال رفتن «تحویل کارها».
     کارت خود کاربر نیست؛ پروفایل خودش همان صفحهٔ تنظیمات است (js/profile). ظاهر ویژه: css/681-person-card.css */
  const CKP_WD = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'], ckpG = (m, s) => '<div class="ckc-g"><div class="ckc-m">' + m + '</div><div class="ckc-s">' + s + '</div></div>', ckpTwo = L => (L = L.filter(Boolean)).length > 1 ? '<div class="ckc-2">' + L.map(x => '<div>' + x + '</div>').join('') + '</div>' : L.join('');
  const ckpBtn = (t, k, main) => ckBtn(t, ' data-ckpgo="' + k + '"', main), ckpAv = n => { const u = ckT(() => avatarOf(n), ''); return u ? '<img src="' + esc(u) + '" alt="">' : esc(initialsOf(n)); };
  const ckpNo = '<div class="ckc-wt big"></div>';
  const ckpNews = (D, n) => { const E = ckEvents(D, null); return E.length ? '<section>' + ckH('آخرین رویدادها', '', ckMore('همه', 'log')) + '<div class="ckc-nz">' + E.slice(0, n).map(ckNews).join('') + '</div></section>' : ''; };
  /* کارهای باز و گذشته‌ها در یک جمله، با یادآوری همهٔ گذشته‌ها */
  function ckpHead(D){
    const n = D.Q.length, l = D.late.length, rm = D.late.filter(x => ckeCanRm(x) && !ckeSent.has(ckeKey(x)) && ckeReminded(x) !== 0);
    if(!n) return ckeLead('کار بازی ندارد', D.done.length ? toFa(D.done.length) + ' کار تمام‌شده' : 'هنوز کاری به نامش ثبت نشده', canSendGeneral() ? ckpBtn('ابلاغ کار', 'give', 1) : '');
    return ckeLead(l ? toFa(l) + ' کار از مهلت گذشته' : toFa(n) + ' کار باز دارد', l ? toFa(n) + ' کار باز دارد' : D.Q.some(x => x.left != null) ? 'همه در مهلت' : 'برای هیچ‌کدام موعد ثبت نشده',
      rm.length ? '<button type="button" class="ckc-bt pr" data-ckermall>' + (rm.length === 1 ? 'یادآوری' : rm.length === l ? 'یادآوری هر ' + toFa(l) + ' کار' : 'یادآوری ' + toFa(rm.length) + ' کار') + '</button>' : '');
  }
  /* ---- ستون کناری ---- */
  function ckpWeek(D){
    const H = ckc.H, t = normDate(todayShamsi()), A = ckpDays(7, normDate(faAddDays(ckpSat(t), 6))); if(!H) return '<section>' + ckH('حضور این هفته') + '<div class="ckc-wt"></div></section>';
    const V = A.map(d => ckpDayOf(ckc, d)), n = V.filter(v => v === 'y').length, L = A.map((d, i) => [d, V[i], i]).filter(x => x[2] < 6 || (x[1] && x[1] !== 'f')); if(!H.att && !H.duty && !V.some(v => v && v !== 'f')) return '';
    return '<section>' + ckH('حضور این هفته', n ? toFa(n) + ' روز' : '', ckMore('جزئیات', 'att')) + '<div class="ckp-wk">' + L.map(x => '<div class="' + (x[1] || 'n') + (x[0] === t ? ' t' : '') + '" title="' + esc(ckDay(x[0]) + CKP_DT[x[1]]) + '"><i>' + (x[1] === 'y' ? icon('check') : x[1] === 'l' ? 'مرخصی' : x[1] === 'm' ? 'مأموریت' : x[1] === 'a' ? icon('x') : '') + '</i>' + CKP_WD[x[2]] + '</div>').join('') + '</div></section>';
  }
  const CKP_DT = {y: '، حاضر', l: '، مرخصی', m: '، مأموریت', a: '، ثبت نشده', f: '، تعطیل', '': ''};
  const ckpWho = (n, s, go, e) => (go ? '<button type="button" class="ckc-pp ckp-go"' + go + '>' : '<div class="ckc-pp">') + '<span class="av">' + ckpAv(n) + '</span><span><b>' + esc(n) + '</b><small>' + esc(s) + '</small></span>' + (e || '') + (go ? '</button>' : '</div>');
  function ckpPlace(D){
    const B = D.boss, T = D.team, chart = ckT(() => ogCanEdit(), false) ? '<button type="button" class="ckc-lk" data-ckpgo="org">چارت</button>' : '', G = B && B.t !== 'p' && B.t !== 'e';
    const L = [B && ckpWho(B.n, (G ? '' : ckT(() => roleOf(B.n), '') ? roleOf(B.n) + '، ' : '') + 'بالادست', G ? '' : ' data-ckpwho="' + esc(B.t + ':' + B.n) + '"'),
      D.dep ? ckpWho(D.dep, 'جانشین', ' data-ckpwho="' + esc('p:' + D.dep) + '"') : D.adm && D.st === 'run' ? ckRow('arrows-left-right', 'no', 'جانشین', 'ثبت نشده', ckpBtn('انتخاب', 'dep')) : '',
      T.length ? '<div class="ckc-pp"><span class="av">' + toFa(T.length) + '</span><span><b>' + toFa(T.length) + ' نفر زیر نظر</b><small>' + esc(T.slice(0, 3).map(x => x.n).join('، ') + (T.length > 3 ? ' و ' + toFa(T.length - 3) + ' نفر دیگر' : '')) + '</small></span></div>' : ''].filter(Boolean);
    return '<section>' + ckH('جایگاه در تیم', '', chart) + (L.join('') || ckNone('جایگاهی ثبت نشده')) + '</section>';
  }
  const ckpDutyH = D => ckSec('مسئولیت‌ها', D.duty.slice(0, 8).map(x => [x.t, esc(x.p)]));
  /* ---- مرخصی ---- */
  const ckpWhen = o => { const a = ckDay(o.from), b = o.t !== 'hour' && o.to && o.to !== o.from ? ckDay(o.to) : ''; return (b ? (a.split(' ')[1] === b.split(' ')[1] ? a.split(' ')[0] : a) + ' تا ' + b : a) + '، ' + (o.t === 'hour' ? 'ساعت ' + toFa(o.h1 || '؟') + ' تا ' + toFa(o.h2 || '؟') : toFa(leaveDays(o)) + ' روز'); };
  const ckpLv = o => { const st = {pending: ['منتظر تأیید', 'a'], ok: ['تأیید شد', 'g'], no: ['رد شد', 'r'], cancel: ['لغو شد', '']}[o.st] || ['', ''], can1 = o.st === 'pending' && leaveApprover();
    return '<div class="ckc-rw ckp-lv"><i>' + icon(o.t === 'hour' ? 'clock' : 'calendar-blank') + '</i><span><b>' + esc(ckpWhen(o)) + '</b><small>' + esc([o.why, can1 && ckT(() => leaveCtx(o), '').replace(/ · /g, '، '), o.st === 'no' && o.rn].filter(Boolean).join('، ')) + '</small></span>' + (can1 ? '<span class="ckp-2b">' + ckBtn('رد', ' data-lvno="' + esc(o.id) + '"') + ckBtn('تأیید', ' data-lvok="' + esc(o.id) + '"', 1) + '</span>' : '<em class="' + st[1] + '">' + st[0] + '</em>') + '</div>'; };

  /* ---- نمای کلی ---- */
  function ckpAll(){
    const D = ckc.D; if(D.wait) return ckpG(ckpNo, ckpPlace(D) + ckpDutyH(D));
    if(D.st === 'start') return ckpStart(D); if(D.st === 'end') return ckpEnd(D);
    const pn = D.lv.filter(o => o.st === 'pending' && leaveApprover()), nt = D.adm && D.acc && !D.inn ? ckRow('key', '', 'هنوز وارد سامانه نشده', D.row.must_change ? 'رمز موقت دارد' : 'رمز ورود ندارد', ckpBtn('حساب کاربری', 'acc')) : '';
    return ckpG(ckpHead(D) + (pn.length ? '<section>' + ckH('درخواست مرخصی') + pn.map(ckpLv).join('') + '</section>' : '')
      + (D.Q.length ? '<section>' + ckH('کارهای باز', D.late.length ? 'گذشته از مهلت اول' : 'نزدیک‌ترین موعد اول', D.Q.length > 6 ? ckMore('همه', 'work') : '') + D.Q.slice(0, 6).map(x => ckeRow(x, ckeMax(D.Q))).join('') + '</section>' : '') + (nt ? '<section>' + nt + '</section>' : '')
      + (D.Q.length < 4 ? ckpNews(D, 6) : ''), ckpWeek(D) + ckpPlace(D) + ckpDutyH(D));
  }
  function ckpStart(D){
    const F1 = ckpFile(D), miss = F1.filter(x => !x[0]).length, from = D.sp.from, free = canSendGeneral() || D.give ? ckpFree(ckc.B) : [], on = [D.acc || !!D.row.pending, D.inn, !!(D.role && (D.boss || D.duty.length)), !!D.Q.length], nx = on.indexOf(false);
    return ckpG(ckeLead(miss ? toFa(miss) + ' مورد تا شروع کار' : 'آمادهٔ شروع کار', from ? 'عضو تازه، از ' + ckDay(from) : 'عضو تازه') + ckeStep([['دعوت', on[0] ? (D.row.pending ? 'فرستاده شد' : 'انجام شد') : ''], ['اولین ورود', D.inn ? 'انجام شد' : ''], ['سمت و جایگاه', D.role], ['شروع کار', '']].map((x, i) => [on[i] ? 'ok' : i === nx ? 'now' : '', x[0], esc(x[1])]))
      + ckpTwo(['<section>' + ckH('تکمیل عضویت', toFa(F1.length - miss) + ' از ' + toFa(F1.length)) + F1.map(ckeChk).join('') + '</section>',
        D.give && free.length ? '<section>' + ckH('کارهای بی‌مسئول', toFa(free.length) + ' مورد') + ckCut('fr', free, 5, x => ckRow('list-checks', x.late ? 'r' : '', esc(x.t), esc([x.s, x.due ? (x.late ? toFa(x.late) + ' روز گذشته' : 'تا ' + ckDay(x.due)) : ''].filter(Boolean).join('، ')), ckBtn('سپردن', ' data-ckptake="' + esc(x.id) + '"'))) + '</section>' : '']), ckpPlace(D) + ckpDutyH(D));
  }
  /* تحویل: کارهای باز یکی‌یکی یا همه با هم سپرده می‌شود و گیرنده خبر می‌گیرد */
  const ckpSeen = h => ckT(() => nudgeCache.rows.some(r => String(pick(r, N.itemId) || '') === String(h.id) && ckpSame(pick(r, N.to), h.to) && dayKey(pick(r, N.date)) >= dayKey(h.d) && pick(r, N.state) === 'خوانده‌شده'), false);
  const ckpWork = D => { const w = ckc.X && ckc.X.w; if(!w) return null; const q = new Map(D.Q.map(x => [ckeKey(x), x])); return w.tasks.map(x => ({k: 'task', x})).concat(w.docs.map(x => ({k: x.kind, x}))).filter(o => o.k === 'task' || docKindOk(o.k)).map(o => { const i = q.get(ckeKey({k: o.k, id: o.x.id})) || {}; return {key: ckeKey({k: o.k, id: o.x.id}), k: o.k, id: o.x.id, x: o.x, t: i.t || o.x.t, late: i.late || 0, due: i.due || '', s: i.s || (o.k === 'task' ? 'فعالیت' : KIND_LABEL[o.k])}; }).sort((a, b) => b.late - a.late || String(a.due || '9').localeCompare(String(b.due || '9'))); };
  function ckpEnd(D){
    const s = D.sp, W = ckpWork(D), n = W ? W.length : D.Q.length, H = (s.h || []).slice().reverse(), all = n + H.length, off = D.row.active === false, past = D.gone || off, T = D.team, pn = D.lv.filter(o => o.st === 'pending'), loan = ckc.X && ckc.X.loan;
    const row = (t, sub, to, st, b) => '<div class="ckp-m"><span><b>' + esc(toFa(t)) + '</b><small>' + sub + '</small></span><span class="w">' + (to ? '<i>' + ckpAv(to) + '</i><b>' + esc(to) + '</b>' : '<i class="n">؟</i><b class="n">انتخاب نشده</b>') + '</span><span><small>' + st + '</small></span><span>' + b + '</span></div>';
    const chk = [[!n, 'کارهای باز', n ? toFa(n) + ' کار هنوز تحویل نشده' : 'همه تحویل شد', null], [!T.length, 'نفرات زیر نظر', T.length ? T.slice(0, 3).map(x => x.n).join('، ') + (T.length > 3 ? ' و ' + toFa(T.length - 3) + ' نفر دیگر' : '') : 'کسی زیر نظرش نیست', ckT(() => ogCanEdit(), false) ? ['چارت', ' data-ckpgo="org"'] : null]]
      .concat(pn.length ? [[false, 'درخواست مرخصی', toFa(pn.length) + ' مورد منتظر تأیید', ['دیدن', ' data-ckcgo="att"']]] : [], loan ? [[!loan.length, 'وسایل امانتی انبار', loan.length ? toFa(loan.length) + ' امانت برنگشته' : 'چیزی نزدش نیست', null]] : [], [[off, 'بستن حساب کاربری', off ? 'بسته شده' : 'خودکار، روز بعد از پایان', null]]), y = chk.filter(x => x[0]).length;
    return ckpG(ckeLead(n ? toFa(n) + ' کار هنوز تحویل نشده' : 'همهٔ کارها تحویل شد', s.to ? (past ? 'از ' : 'آخرین روز ') + ckDay(s.to) + (past ? ' در پروژه نیست' : '') : 'حسابش بسته است', D.adm && W && n > 1 ? '<button type="button" class="ckc-bt pr" data-ckphand="*">سپردن هر ' + toFa(n) + ' کار</button>' : '')
      + (s.to ? ckeStep([['ok', 'اعلام رفتن', s.an ? ckDay(s.an) : ''], [n ? 'now' : 'ok', 'تحویل کارها', all ? toFa(H.length) + ' از ' + toFa(all) : ''], [past ? 'ok' : n ? '' : 'now', 'آخرین روز', ckDay(s.to)], [off ? 'ok' : past ? 'now' : '', 'بستن حساب', '']]) : '')
      + (W == null ? '<section>' + ckH('تحویل کارها') + '<div class="ckc-wt big"></div></section>' : all ? '<section>' + ckH('تحویل کارها', toFa(H.length) + ' از ' + toFa(all)) + '<div class="ckp-m h"><span>کار</span><span>تحویل به</span><span>وضعیت</span><span></span></div>'
        + ckCut('hn', W.map(x => ({w: x})).concat(H.map(h => ({h}))), 10, o => o.w ? row(o.w.t, o.w.late ? '<em class="r">' + toFa(o.w.late) + ' روز گذشته از مهلت</em>' : esc([o.w.s, o.w.due && 'تا ' + ckDay(o.w.due)].filter(Boolean).join('، ')), '', D.dep ? 'جانشین: ' + esc(D.dep) : 'منتظر تحویل', D.adm ? ckBtn('سپردن', ' data-ckphand="' + esc(o.w.key) + '"') : ckBtn('دیدن', ckeGo(o.w.k, o.w.id)))
          : row(o.h.t, o.h.k === 'task' ? 'فعالیت' : KIND_LABEL[o.h.k] || '', o.h.to, (ckpSeen(o.h) ? 'دیده شد' : 'خبر رفت') + '، ' + ckDay(o.h.d), '')) + '</section>' : ckNone('کاری برای تحویل نمانده')),
      ckSec('رفتن از پروژه', [['شروع همکاری', s.from && ckDay(s.from)], ['آخرین روز', s.to && ckDay(s.to)], ['ثبت‌کننده', s.by && esc(s.by)], ['یادداشت', s.note && esc(s.note)], ['سابقه و امضاها', 'در پروژه می‌ماند']]) + (D.adm ? '<div class="ckc-ac ckp-2b">' + (s.to && !past ? ckpBtn('تغییر تاریخ', 'leave') : '') + ckpBtn(past ? 'برگشت به پروژه' : 'لغو رفتن', 'stay') + '</div>' : '')
      + '<section>' + ckH('پیش از رفتن', toFa(y) + ' از ' + toFa(chk.length)) + chk.map(ckeChk).join('') + '</section>' + ckpPlace(D));
  }
  /* ---- کارها: فهرست یا تقویم دو هفته، بار کاری تیم برای مدیر ---- */
  function ckpWorkTab(){
    const D = ckc.D; if(D.wait) return ckpG(ckpNo, ''); const f = ckc.f.o, v = ckc.f.v || 'list', FN = {all: () => 1, late: x => x.late, week: x => x.left != null && x.left >= 0 && x.left <= 7, none: x => x.left == null, doc: x => x.k !== 'task', exec: x => x.k === 'task'}, L = D.Q.filter(FN[f] || FN.all), n = k => D.Q.filter(FN[k]).length;
    const seg = '<span class="ckc-sg" role="group">' + [['list', 'فهرست'], ['cal', 'تقویم دو هفته']].map(x => '<button type="button" data-ckcf="v:' + x[0] + '" class="' + (v === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</span>', dn = D.done.filter(x => x.due), ok = dn.filter(x => x.over === 0).length, ov = dn.filter(x => x.over > 0);
    return ckpG('<section>' + ckH('کارهای باز', toFa(D.Q.length) + ' کار', seg) + (v === 'cal' ? ckpCal(D) : D.Q.length ? ckChips('o', [['all', 'همه', D.Q.length], ['late', 'گذشته از مهلت', n('late')], ['week', 'تا یک هفته', n('week')], ['none', 'بی‌موعد', n('none')], ['doc', 'اسناد', n('doc')], ['exec', 'فعالیت‌ها', n('exec')]].filter(x => x[2] || x[0] === 'all')) + '<div>' + (L.length ? ckeList('q1', L, 12) : ckNone('کاری در این دسته نیست')) + '</div>' : ckNone('کار بازی ندارد', '', canSendGeneral() ? ckpBtn('ابلاغ کار', 'give') : '')) + '</section>'
      + ckpTeam(D) + '<div class="ckp-sch" data-pfsch="' + esc(D.name) + '"></div>',
      ckSec('سر موعد بودن', [['سر موعد تمام شد', ok && toFa(ok) + ' کار'], ['با تأخیر تمام شد', ov.length && toFa(ov.length) + ' کار، میانگین ' + toFa(ckeAvg(ov.map(x => x.over))) + ' روز'], ['باز و گذشته از مهلت', D.late.length && toFa(D.late.length) + ' کار', 1]])
      + '<section>' + ckH('تمام‌شده‌ها', D.done.length ? toFa(D.done.length) + ' کار' : '') + (D.done.length ? '<div class="ckc-nz">' + ckCut('dn', D.done, 6, x => ckNews({t: esc(toFa(x.t)), d: x.d, at: ckeGo(x.k, x.id)})) + '</div>' : ckNone('هنوز کاری تمام نشده')) + '</section>');
  }
  function ckpCal(D){
    const t = normDate(todayShamsi()), s = normDate(faAddDays(ckpSat(t), (ckc.cal || 0) * 7)), A = ckpDays(14, normDate(faAddDays(s, 13))), k0 = dayKey(t), B = D.Q.filter(x => x.late && dayKey(x.due) < dayKey(s)).length;
    const ev = (x, c) => '<button type="button" class="e ' + c + '"' + ckeGo(x.k, x.id) + ' title="' + esc(toFa(x.t)) + '"><span>' + esc(toFa(x.t)) + '</span></button>';
    return '<div class="ckp-cn"><button type="button" class="ckc-bt i" data-ckpcal="-2" aria-label="دو هفتهٔ قبل">' + icon('caret-right') + '</button><b>' + ckDay(A[0]) + ' تا ' + ckDay(A[13]) + '</b><button type="button" class="ckc-bt i" data-ckpcal="2" aria-label="دو هفتهٔ بعد">' + icon('caret-left') + '</button>' + (ckc.cal ? ckBtn('امروز', ' data-ckpcal="0"') : '') + (B ? '<small class="r">' + toFa(B) + ' کار از پیش گذشته</small>' : '') + '</div><div class="ckp-cal">'
      + AX_WD.map(x => '<span class="h">' + x + '</span>').join('') + A.map((d, i) => { const k = dayKey(d), E = D.Q.filter(x => x.due && dayKey(x.due) === k).map(x => ev(x, x.late ? 'r' : '')).concat(D.done.filter(x => x.d && dayKey(x.d) === k).map(x => ev(x, 'd'))), lv = ckT(() => leaveOnDay(d, D.name), false);
        return '<div class="c' + (d === t ? ' t' : k < k0 ? ' p' : '') + (i % 7 === 6 ? ' f' : '') + (lv ? ' l' : '') + (E.length || lv || d === t ? '' : ' o') + '"><small>' + ckDay(d) + '</small>' + E.slice(0, 4).join('') + (E.length > 4 ? '<em>' + toFa(E.length - 4) + ' کار دیگر</em>' : '') + (lv ? '<em>مرخصی</em>' : '') + '</div>'; }).join('') + '</div>';
  }
  /* بار کاری نسبت به تیم؛ فقط برای کسی که کار همه را می‌بیند */
  function ckpTeam(D){
    if(!(ckT(() => canAny('task.watchAll', 'mgr.critical', 'users.manage'), false)) || !ckc.B) return ''; const all = ckc.ld && ckc.ld.B === ckc.B ? ckc.ld.L : (ckc.ld = {B: ckc.B, L: ckpLoad(ckc.B)}).L, A = all.filter(x => x.all || ckpSame(x.n, D.name)), on = A.filter(x => x.all); if(on.length < 2) return '';
    const av = on.reduce((t, x) => t + x.all, 0) / on.length, T = A.slice(0, 6), me = A.find(x => ckpSame(x.n, D.name)); if(me && T.indexOf(me) === -1) T.splice(5, 1, me); const mx = Math.max(...T.map(x => x.all), av) * 1.04;
    return '<section>' + ckH('بار کاری در تیم', 'میانگین ' + toFa(Math.round(av)) + ' کار باز') + '<div class="ckp-lg"><span><u class="r"></u>گذشته از مهلت</span><span><u class="w"></u>تا یک هفته</span><span><u class="o"></u>بعد از آن یا بی‌موعد</span><span><u class="s"></u>میانگین</span></div>'
      + T.map(x => '<div class="ckp-l' + (x === me ? ' me' : '') + '"><span><b>' + esc(x.n) + '</b><small>' + esc(x.ro) + '</small></span><span class="t">' + ['r', 'w', 'o'].filter(k => x[k]).map(k => '<i class="' + k + '" style="width:' + (x[k] / mx * 100).toFixed(1) + '%"></i>').join('') + '<s style="inset-inline-start:' + (av / mx * 100).toFixed(1) + '%"></s></span><em><b>' + toFa(x.all) + '</b> کار باز' + (x.r ? '، <i class="r">' + toFa(x.r) + ' گذشته</i>' : '') + '</em></div>').join('') + '</section>';
  }
  /* ---- حضور و مرخصی ---- */
  function ckpAtt(){
    const D = ckc.D, H = ckc.H, t = normDate(todayShamsi()), y = faParts(t)[0]; let g = ckpNo, kv = [];
    if(H){ const e = normDate(faAddDays(ckpSat(t), 6)), A = ckpDays(CKP_WK * 7, e), V = A.map(d => dayKey(d) > dayKey(t) ? 'z' : ckpDayOf(ckc, d)), L = A.map((d, i) => [d, V[i]]).filter(x => x[1] !== 'z').slice(-30), n = c => L.filter(x => x[1] === c).length, last = A.filter((d, i) => V[i] === 'y').pop(), wk = L.filter(x => x[1] !== 'f' && x[1] !== 'l').length; let mo = '';
      const any = V.some(v => v === 'y' || v === 'l' || v === 'm');
      g = !any ? ckNone('در ۱۲ هفتهٔ گذشته حضوری ثبت نشده') : '<div class="ckp-hm"><div class="h"><small></small>' + CKP_WD.map(x => '<small>' + x + '</small>').join('') + '</div>' + Array.from({length: CKP_WK}, (_, w) => { const W = A.slice(w * 7, w * 7 + 7), m = FA_MONTHS[faParts(W[0])[1] - 1], s = m === mo ? '' : m; mo = m; return '<div><small>' + s + '</small>' + W.map((d, i) => '<i class="' + (V[w * 7 + i] || 'n') + (d === t ? ' t' : '') + '" title="' + esc(ckDay(d) + (CKP_DT[V[w * 7 + i]] || '')) + '"></i>').join('') + '</div>'; }).join('') + '</div>'
        + '<div class="ckp-lg"><span><u class="y"></u>' + (H.att ? 'حاضر' : 'گزارش داده') + '</span><span><u class="l"></u>مرخصی</span>' + (V.includes('m') ? '<span><u class="m"></u>مأموریت</span>' : '') + (V.includes('a') ? '<span><u class="a"></u>' + (H.att ? 'غایب' : 'بی‌گزارش') + '</span>' : '') + '</div>';
      if(any) kv = [[H.att ? 'روز حاضر' : 'روز با گزارش', toFa(n('y')) + (H.att || H.duty ? ' از ' + toFa(wk) : '')], [H.att ? 'غیبت' : 'بی‌گزارش', n('a') && toFa(n('a')) + ' روز', 1], ['مرخصی', n('l') && toFa(n('l')) + ' روز'], ['مأموریت', n('m') && toFa(n('m')) + ' روز'], ['تأخیر', H.att && (k => k && toFa(k) + ' بار')(L.filter(x => ckT(() => axCalc(D.name, x[0]).late, 0)).length)], [H.att ? 'آخرین حضور' : 'آخرین گزارش', last && ckDay(last)]]; }
    const yr = D.lv.filter(o => o.st === 'ok' && o.t !== 'hour' && faParts(o.from)[0] === y).reduce((s, o) => s + (ckT(() => leaveDays(o), 0) || 0), 0);
    return ckpG('<section>' + ckH('۱۲ هفتهٔ گذشته', H ? (H.att ? 'از ورود و خروج' : 'از گزارش روزانه') : '') + g + '</section><section>' + ckH('مرخصی‌ها', D.lv.length ? toFa(D.lv.length) + ' درخواست' : '') + (D.lv.length ? ckCut('lv', D.lv, 8, ckpLv) : ckNone('مرخصی ثبت نشده')) + '</section>',
      ckSec('۳۰ روز گذشته', kv) + ckSec('مرخصی امسال', [['استفاده‌شده', yr ? toFa(yr) + ' روز' : D.lv.length ? 'هیچ' : ''], ['منتظر تأیید', (k => k && toFa(k) + ' درخواست')(D.lv.filter(o => o.st === 'pending').length)]]) + ckpPlace(D));
  }
  /* ---- گزارش‌ها ---- */
  function ckpRep(){
    const D = ckc.D, G = ckc.G, H = ckc.H; if(!G) return ckpG(ckpNo, ''); const L = G.L, men = L.reduce((t, g) => t + g.n, 0), iss = L.reduce((t, g) => t + g.iss.length, 0), t = todayShamsi(), P = L.filter(g => g.rows.length);
    const no = H && H.duty ? ckpDays(14, normDate(faAddDays(t, -1))).filter(d => !isFridayFa(d) && !H.rep.has(dayKey(d)) && !ckT(() => leaveOnDay(d, D.name), false)) : [], Z = {}; L.forEach(g => g.rows.forEach(r => { const z = String(pick(r, F.zone) || '').trim(); if(z) Z[z] = (Z[z] || 0) + 1; }));
    return ckpG('<section>' + ckH('گزارش‌های ۳۰ روز گذشته', L.length ? toFa(P.length) + ' روز' : '') + (L.length ? ckCut('rp', L, 8, g => { const i = L.indexOf(g);
      return '<div class="ckp-dy"><div class="l"><b>' + ckDay(g.d) + '</b><small>' + AX_WD[axWd(g.d)] + '</small><small>' + (g.n ? toFa(g.n) + ' نفر' : '') + '</small></div><div class="m">' + ckCut('d' + i, g.rows, 3, r => '<p><b>' + esc(toFa(String(pick(r, F.activity) || pick(r, F.skill) || 'حضور در کارگاه').trim())) + '</b><small>' + esc(toFa([pick(r, F.zone), pick(r, F.contractor), menOf(r) ? menOf(r) + ' نفر' : ''].filter(Boolean).join('، '))) + '</small></p>') + g.iss.map(r => '<p class="x">' + icon('warning') + '<span>' + esc(toFa(String(pick(r, ['شرح مانع']) || 'مانع'))) + '</span></p>').join('') + '</div><span class="ckp-2b"><button type="button" class="ckc-bt i" data-ckpcopy="' + i + '" aria-label="کپی متن گزارش" title="کپی متن گزارش">' + icon('copy') + '</button>' + ckBtn('دیدن', ' data-ckpday="' + esc(g.d) + '"') + '</span></div>'; }) : ckNone('در ۳۰ روز گذشته گزارشی ثبت نکرده')) + '</section>',
      ckSec('گزارش روزانه', [['آخرین گزارش', P[0] && ckDay(P[0].d)], ['روزهای گزارش', P.length && toFa(P.length) + ' روز'], ['میانگین نیرو', men && P.length && toFa(Math.round(men / P.length)) + ' نفر در روز'], ['مانع ثبت‌شده', iss && toFa(iss) + ' مورد'], ['بی‌گزارش در دو هفته', no.length && no.slice(0, 4).map(d => ckDay(d)).join('، ') + (no.length > 4 ? ' و ' + toFa(no.length - 4) + ' روز دیگر' : ''), 1]])
      + ckSec('بیشترین محل کار', Object.keys(Z).sort((a, b) => Z[b] - Z[a]).slice(0, 5).map(z => [toFa(z), toFa(Z[z]) + ' بار'])));
  }

  /* ---- سرصفحه و کارها ---- */
  /* داده که رسید فقط نوشته‌های سرصفحه نو می‌شود؛ عکس، زبانه و منوی باز دست نمی‌خورد */
  function ckpTop(me){ const x = document.createElement('div'); x.innerHTML = ckHead(me.D); ['.ckc-n', '.ckc-act', '.ckc-mu'].forEach(s => { const a = me.bg.querySelector('[data-ckh] ' + s), b = x.querySelector(s); if(a && b && a.innerHTML !== b.innerHTML) a.innerHTML = b.innerHTML; }); }
  /* کاور خودش، وگرنه آخرین عکس گزارشش */
  function ckpPhoto(me){ const u = pfCoverSplit(pfCoverOf(me.D.name)), bx = me.bg.querySelector('.ckc-ph'); if(!bx) return; if(!u.url){ bx.classList.remove('on'); bx.innerHTML = ''; return ckPhoto(); }
    bx.innerHTML = '<img src="' + esc(u.url) + '" alt="" style="object-position:50% ' + u.y + '%">'; delete bx.dataset.fvl; bx.classList.add('on'); }
  /* چیزی از همین کارت عوض شد (تحویل، مرخصی، جانشین): داده از نو ساخته می‌شود */
  async function ckpSync(net){ const me = ckc; if(!me || !me.bg.isConnected || me.kind !== CKC_KIND.pm) return; if(net){ clearNetCache(); me.B = await fetchBundle(todayShamsi()).catch(() => me.B); if(me.X) me.X.w = await staffOpenWork(me.D.name).catch(() => null); if(ckc !== me || !me.bg.isConnected) return; } me.D = ckpData(me.D.name); if(me.D.st === 'end' && !me.X) return ckpLate(me, () => ckc === me && me.bg.isConnected); ckpTop(me); ckPaint(); }
  /* انتخاب یک نفر از تیم */
  const ckpAsk = async (D, title, sub, ok, v) => { const L = listNames().filter(n => !ckpSame(n, D.name) && !ckT(() => staffGone(n), false)), r = await askForm(title, {kind: 'none', sub, ok, more: [{k: 'to', t: 'نام', need: 1, opts: [''].concat(L), v: L.find(n => ckpSame(n, v)) || ''}]}); return r && r.x.to; };
  async function ckpHand(me, key, btn){
    const D = me.D, W = ckpWork(D).filter(x => key === '*' || x.key === key), to = W.length && await ckpAsk(D, W.length > 1 ? 'سپردن ' + toFa(W.length) + ' کار' : 'سپردن کار', W.length > 1 ? 'همهٔ کارهای باز ' + D.name : toFa(W[0].t), 'سپردن', D.dep); if(!to) return;
    btn.disabled = true; const ok = []; for(const x of W){ const r = await staffTransfer(D.name, to, x.k === 'task' ? {tasks: [x.x], docs: []} : {tasks: [], docs: [x.x]}); if(r.n) ok.push(x); }
    if(!ok.length){ btn.disabled = false; return showDialog('err', 'سپرده نشد', friendlyErr(lastServerError || '')); }
    const s = D.sp; await staffSave(D.name, s.from || '', s.to || '', s.note || '', {h: (s.h || []).concat(ok.map(x => Object.assign(staffHand(x.k === 'task' ? {tasks: [x.x], docs: []} : {tasks: [], docs: [x.x]}, to)[0], {t: x.t.slice(0, 90)})))}).catch(() => {});
    if(ok.length === 1) await nudgeMany([to], ok[0].k, ok[0].t, 'این کار از ' + D.name + ' به شما سپرده شد.', ok[0].id); else await nudgeMany([to], ok[0].k, toFa(ok.length) + ' کار', toFa(ok.length) + ' کار باز ' + D.name + ' به شما سپرده شد. در کارتابل می‌بینید.', ok[0].id);
    shrToast((ok.length > 1 ? toFa(ok.length) + ' کار' : 'کار') + ' به ' + to + ' سپرده شد' + (ok.length < W.length ? '؛ ' + toFa(W.length - ok.length) + ' مورد نشد' : '')); await loadAllNudges(true).catch(() => {}); ckpSync(1);
  }
  const CKP_GO = {
    acc: (D, back) => { back(); acUser(D.name); }, who: (D, back) => { back(); window.accOpenAt({who: D.name}); }, org: (D, back) => { back(); window.ogDeskOpen(); },
    list: (D, back) => { back(); pfGoWork('tasks', D.name); }, deck: (D, back) => { back(); pfGoWork('deck', D.name); }, give: (D, back) => { back(); abState.picked = [D.name]; h3Kart('gen'); },
    nudge: D => openNudge(D.name, 'task', '', 'پیگیری کارهای باز'), msg: D => openMessages(D.name), leave: D => staffLeaveOpen(D.name, () => ckpSync(1)),
    ava: D => pickAvatarFor(D.name),
    cover: async D => { const f = await fxPick('image/*'); if(!f) return; try{ const u = await imgCrop(f, 2.6, 1500, 'برش عکس سرصفحه', 520000); if(!u) return; await pfCoverSave(D.name, u); shrToast('عکس سرصفحه ثبت شد'); if(ckc && ckc.D === D) ckpPhoto(ckc); }catch(e){ showDialog('err', 'عکس ثبت نشد', friendlyErr(e)); } },
    uncover: async D => { if(!(await askConfirm('برداشتن عکس سرصفحه', 'عکس سرصفحهٔ ' + D.name + ' برداشته شود؟', 'برداشتن'))) return; try{ await pfCoverSave(D.name, ''); ckpTop(ckc); ckpPhoto(ckc); }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); } },
    dep: async D => { const to = await ckpAsk(D, 'جانشین ' + D.name, 'کسی که در نبودش کارها را می‌بیند', 'ثبت', D.dep); if(!to) return; const s = D.sp; try{ await staffSave(D.name, s.from || '', s.to || '', s.note || '', {dp: to}); shrToast('جانشین ثبت شد'); nudgeMany([to], MSG_KIND, '', 'جانشین ' + D.name + ' شدید؛ در نبودش کارهایش با شماست.', ''); ckpSync(); }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); } },
    stay: async D => { const off = D.row.active === false; if(!(await askConfirm(off || D.gone ? 'برگشت به پروژه' : 'لغو رفتن', 'تاریخ پایان ' + D.name + ' برداشته می‌شود' + (off ? ' و حسابش باز می‌شود' : '') + '. کارهایی که تحویل شده نزد گیرنده می‌ماند.', 'ثبت'))) return;
      try{ if(D.sp.to) await staffSave(D.name, D.sp.from || '', '', '', {h: []}); if(off) await savePerson(D.name, {active: true}); shrToast('ثبت شد'); ckpSync(1); }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); } }
  };
  CKC_KIND.pm = {ty: 'pm', okT: 'کارها و تحویل', lg: [['lv', 'مرخصی و همکاری']], q: {w: 'شخص', sn: 'ابلاغ'}, tabs: [['all', 'نمای کلی'], ['work', 'کارها'], ['att', 'حضور و مرخصی'], ['rep', 'گزارش‌ها'], ['docs', 'اسناد'], ['log', 'تاریخچه']], view: {all: ckpAll, work: ckpWorkTab, att: ckpAtt, rep: ckpRep, docs: ckDocs, log: ckLog}, data: ckpData, who: 'شخص', ph: 'آخرین عکس گزارش', phs: 'عکس‌های گزارش',
    open: n => openProfile(n),
    sub: D => [D.role || 'سمت تعیین نشده', ckT(() => window.extPartyOf(D.name), ''), D.boss && 'زیر نظر ' + D.boss.n, D.off && 'امروز در مرخصی'],
    act: D => (D.tel ? '<a class="ckc-bt pr" href="tel:' + esc(telOf(D.tel)) + '" title="' + esc(toFa(D.tel)) + '">' + icon('phone') + 'تماس</a>' : '') + (D.row.active === false ? '' : ckAct('پیام', 'chat-circle', ' data-ckpgo="msg"', !D.tel)),
    menu: D => { const g = (ic, t, k) => [ic, t, ' data-ckpgo="' + k + '"'], act = D.st !== 'end' && D.row.active !== false; return [act && g('bell', 'تلنگر', 'nudge'), act && canSendGeneral() && g('megaphone', 'ابلاغ کار', 'give'), g('list-checks', 'فهرست فعالیت‌هایش', 'list'), g('cards', 'مرور کارت به کارت', 'deck'), D.adm && g('key', 'حساب کاربری', 'acc'), D.adm && g('shield-check', 'دسترسی‌ها', 'who'), D.adm && D.st !== 'start' && g('arrows-left-right', D.dep ? 'تغییر جانشین' : 'جانشین', 'dep'), pfCanAdmin() && g('camera', 'تغییر عکس', 'ava'), pfCanAdmin() && g('image', 'عکس سرصفحه', 'cover'), pfCanAdmin() && pfCoverOf(D.name) && g('trash', 'برداشتن عکس سرصفحه', 'uncover'), D.adm && act && g('sign-out', 'پایان همکاری', 'leave')].filter(Boolean); },
    load(me, live){ ckpPhoto(me); pfCoverLoad(me.D.name).then(() => { if(live()) ckpPhoto(me); }).catch(() => {}); ckpLate(me, live).catch(() => {}); },
    click(q, me, back){ let b; if(ckeClick(q, me)) return true;
      if((b = q('[data-ckpgo]'))){ CKP_GO[b.dataset.ckpgo](me.D, back); return true; }
      if((b = q('[data-ckpcal]'))){ const v = +b.dataset.ckpcal; me.cal = v ? (me.cal || 0) + v : 0; ckPaint(); moIn(me.bg.querySelector('.ckp-cal'), v < 0 ? 'prev' : 'next'); return true; }
      if((b = q('[data-ckpwho]'))){ const n = b.dataset.ckpwho.slice(2); back(); if(b.dataset.ckpwho[0] === 'p') openProfile(n); else openContractorProfile(n); return true; }
      if((b = q('[data-ckphand]'))){ ckpHand(me, b.dataset.ckphand, b); return true; }
      if((b = q('[data-ckptake]'))){ const x = ckpFree(me.B).find(y => y.id === b.dataset.ckptake); if(x) askConfirm('سپردن کار', '«' + toFa(x.t) + '» به ' + me.D.name + ' سپرده شود؟', 'سپردن').then(async y => { if(!y) return; b.disabled = true; try{ await supaFetch('tasks?id=eq.' + encodeURIComponent(x.id), {method: 'PATCH', body: {owner1: me.D.name}}); await nudgeMany([me.D.name], 'task', x.t, 'این کار به شما سپرده شد.', x.id); shrToast('کار به ' + me.D.name + ' سپرده شد'); ckpSync(1); }catch(e){ b.disabled = false; showDialog('err', 'سپرده نشد', friendlyErr(e)); } }); return true; }
      if((b = q('[data-ckpday]'))){ back(); window.homeOpenDay(b.dataset.ckpday); return true; }
      if((b = q('[data-ckpcopy]'))){ const g = me.G.L[+b.dataset.ckpcopy], m = groupRows(g.rows, g.iss, []); m.date = g.d; copyText(reportText(m)).then(ok => { if(ok) shrToast('متن گزارش کپی شد'); }); return true; }
      return false; }};
