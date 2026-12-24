  /* ====== خلاصهٔ مدیریتی بازه (هفتگی، ماهانه…) ======
     نیروی روزانه (میانگین، اوج، روند)، پیشرفت فیزیکی، کارهای تمام‌شده،
     موانع تازه و رفع‌شده، و «پیش رو»: کارهایی که موعدشان در دورهٔ بعد است. */
  function rangeExecHtml(rows, issues, days, endLabel){
    const D = days || []; if(D.length < 2) return '';
    const dk = new Set(D.map(x => dayKey(x)));
    const perDay = new Map(D.map(x => [dayKey(x), 0]));
    (rows || []).forEach(r => { const k = dayKey(pick(r,F.date)); if(perDay.has(k)) perDay.set(k, perDay.get(k) + menOf(r)); });
    const vals = Array.from(perDay.values()), work = vals.filter(v => v > 0);
    const avg = work.length ? Math.round(work.reduce((a, b) => a + b, 0) / work.length) : 0;
    let pk = 0, pkD = ''; perDay.forEach((v, k) => { if(v > pk){ pk = v; pkD = k; } });
    const half = Math.floor(vals.length / 2), a1 = vals.slice(0, half).filter(v => v > 0), a2 = vals.slice(half).filter(v => v > 0);
    const m1 = a1.length ? a1.reduce((a, b) => a + b, 0) / a1.length : 0, m2 = a2.length ? a2.reduce((a, b) => a + b, 0) / a2.length : 0;
    const trend = m1 ? Math.round((m2 - m1) / m1 * 100) : null;
    /* سهم پیمانکاران */
    const byC = new Map(); (rows || []).forEach(r => { const c = rowContractor(r); if(c) byC.set(c, (byC.get(c) || 0) + menOf(r)); });
    const tot = Array.from(byC.values()).reduce((a, b) => a + b, 0);
    const topC = Array.from(byC.entries()).sort((a, b) => b[1] - a[1])[0];
    /* کارها */
    const T0 = (typeof tasksAll !== 'undefined' && tasksAll.length) ? tasksAll : [];
    const end = faToDate(normDate(endLabel) || todayShamsi()) || new Date(); end.setHours(0,0,0,0);
    const ahead = D.length <= 8 ? 7 : 30;
    const lim = new Date(end.getTime() + ahead * 86400000);
    const isDone = r => { try{ return taskStatus(r).cls === 'done'; }catch(e){ return false; } };
    const done = T0.filter(r => { const x = taskDoneDate(r); return x && dk.has(dayKey(x)); });
    const open = T0.filter(r => !isDone(r) && !r.__adm);
    const late = open.filter(r => { const du = taskDue(r); return du && du < end; });
    const next = open.filter(r => { const du = taskDue(r); return du && du >= end && du <= lim; }).sort((a, b) => taskDue(a) - taskDue(b));
    /* موانع لیست فعالیت: تازه و رفع‌شده در همین دوره */
    let bNew = 0, bFix = 0, bOpen = 0;
    try{ tbCache.items.forEach(list => list.forEach(it => {
      if(it.open) bOpen++;
      if(it.date && dk.has(dayKey(faDateOf(it.date) || ''))) bNew++;
      (it.events || []).forEach(ev => { if(ev.type === 'رفع' && ev.date && dk.has(dayKey(faDateOf(ev.date) || ''))) bFix++; }); })); }catch(e){}
    let pgA = null; try{ const S0 = pgSkills(); if(S0.length) pgA = Math.round(S0.reduce((t, x) => t + pgSkillPct(x), 0) / S0.length); }catch(e){}
    const k = rxKpi;
    /* نشانه‌های کوتاه به‌جای جمله‌های بلند */
    const sig = [];
    if(trend != null && Math.abs(trend) >= 5) sig.push(['نیرو ' + (trend > 0 ? '▲ ' : '▼ ') + toFa(Math.abs(trend)) + '٪', trend > 0 ? 'ok' : 'warn', 'نیمهٔ دوم دوره نسبت به نیمهٔ اول']);
    if(topC && tot) sig.push(['بیشترین: ' + esc(topC[0]) + ' ' + toFa(Math.round(topC[1] / tot * 100)) + '٪', '', toFa(topC[1]) + ' نفر-روز']);
    const ins = [];
    if(trend != null && Math.abs(trend) >= 5) ins.push((trend > 0 ? '▲ ' : '▼ ') + 'نیروی کارگاه در نیمهٔ دوم دوره ' + toFa(Math.abs(trend)) + '٪ ' + (trend > 0 ? 'بیشتر' : 'کمتر') + ' از نیمهٔ اول بوده است.');
    if(topC && tot) ins.push('بیشترین نیرو: ' + esc(topC[0]) + ' با ' + toFa(topC[1]) + ' نفر-روز (' + toFa(Math.round(topC[1] / tot * 100)) + '٪ کل).');
    if(late.length) ins.push(toFa(late.length) + ' فعالیت از موعدش گذشته و هنوز باز است.');
    if(bNew || bFix) ins.push('در این دوره ' + toFa(bNew) + ' مانع تازه ثبت و ' + toFa(bFix) + ' مانع رفع شد' + (bOpen ? '؛ ' + toFa(bOpen) + ' مانع هنوز باز است.' : '.'));
    const iss = dedupeIssues(issues || []).length;
    if(iss) ins.push(toFa(iss) + ' مورد مشکل در گزارش‌های روزانهٔ این دوره ثبت شده است.');
    const tRow = r => { const du = taskDue(r); const dd = du ? Math.round((du - end) / 86400000) : null;
      return '<button type="button" class="rx-t" data-rxtask="' + esc(pick(r,T.id) || '') + '"><b>' + esc(pick(r,T.title) || 'فعالیت') + '</b>'
        + '<small>' + esc([pick(r,T.m1) || '', pick(r,T.floor) || ''].filter(Boolean).join(' · ')) + '</small>'
        + (dd != null ? '<em class="' + (dd < 0 ? 'bad' : dd <= 2 ? 'warn' : '') + '">' + (dd < 0 ? faDur(dd) + ' گذشته' : dd === 0 ? 'امروز' : faDur(dd) + ' دیگر') + '</em>' : '') + '</button>'; };
    return '<section class="rx" id="secExec">'
      + '<div class="rx-h"><b>خلاصهٔ مدیریتی</b><small>' + rangeName() + ' · ' + toFa(D.length) + ' روز</small></div>'
      + '<div class="rx-ks">'
      /* ۸۵۸: میانگین و اوج نیرو در شاخص‌های بالای گزارش آمده‌اند؛ اینجا فقط کار و مانع */
      +   (pgA != null ? k('پیشرفت فیزیکی', toFa(pgA) + '٪', 'میانگین تخصص‌ها', 'pg') : '')
      +   k('فعالیت تمام‌شده', toFa(done.length), 'در همین دوره', done.length ? 'ok' : '')
      +   k('از موعد گذشته', toFa(late.length), 'فعالیت باز', late.length ? 'bad' : 'ok')
      +   k('موانع', toFa(bNew) + ' تازه · ' + toFa(bFix) + ' رفع', bOpen ? toFa(bOpen) + ' باز' : 'مانع بازی نیست', bOpen ? 'warn' : '')
      + '</div>'
      + (sig.length ? '<div class="rx-sig">' + sig.map(x => '<span class="' + x[1] + '" title="' + esc(x[2]) + '">' + x[0] + '</span>').join('') + '</div>' : '')
      + '<div class="rx-cols' + (done.length ? '' : ' one') + '">'
      +   '<div class="rx-c"><div class="rx-ch">پیش رو<small>موعد تا ' + (ahead === 7 ? 'هفتهٔ آینده' : 'سی روز آینده') + '</small><i>' + toFa(next.length) + '</i></div>'
      +     (next.length ? next.slice(0, 5).map(tRow).join('') : '<div class="hr-note">کاری با موعد نزدیک نیست.</div>') + '</div>'
      +   (done.length ? '<div class="rx-c"><div class="rx-ch">تمام‌شده در دوره<i>' + toFa(done.length) + '</i></div>'
      +     done.slice(0, 5).map(r => '<button type="button" class="rx-t ok" data-rxtask="' + esc(pick(r,T.id) || '') + '"><b>' + esc(pick(r,T.title) || 'فعالیت') + '</b><small>' + esc(toFa(faDate(taskDoneDate(r)) || '')) + (pick(r,T.m1) ? ' · ' + esc(pick(r,T.m1)) : '') + '</small></button>').join('') + '</div>' : '')
      + '</div></section>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-rxtask]'); if(!b || !b.dataset.rxtask) return;
    try{ if(window.deckOpenAt && window.deckOpenAt('task', b.dataset.rxtask)) return; }catch(err){}
    try{ gotoAdminItem('task', b.dataset.rxtask); }catch(err){}
  });
  /* مالی و اداری در گزارش بازه: خلاصهٔ همان دوره، نه فهرست کامل همهٔ اسناد */
  function rangeAdmHtml(a, dates){
    if(!a) return '';
    const dk = new Set((dates || []).map(x => dayKey(x)));
    const inR = (kd, r) => { try{ const x = admSentDate(kd, r); return x && dk.has(dayKey(x)); }catch(e){ return false; } };
    const cnt = (kd, L) => (L || []).filter(r => inR(kd, r)).length;
    const payAmt = r => { const pl = payLogOf(r);
      if(pl.length) return pl.filter(e => dk.has(dayKey(e.date || ''))).reduce((t, e) => t + moneyNum(e.amount), 0);
      const x = payLastDate(r); return (x && dk.has(dayKey(x)) && isPaid(r)) ? (paidOf(r) || moneyNum(pick(r,AD.sAmount)) || 0) : 0; };
    const paidL = (a.statements || []).filter(r => payAmt(r) > 0), paid = paidL.reduce((t, r) => t + payAmt(r), 0);
    const k = rxKpi;
    return '<section class="rx rx-adm" id="secAdmSum">'
      + '<div class="rx-h"><b>مالی و اداری دوره</b><button type="button" class="rx-open" data-rxadm="1">گزارش کامل مالی و اداری ›</button></div>'
      + '<div class="rx-ks">'
      +   k('صورت وضعیت تازه', toFa(cnt('statement', a.statements)))
      +   k('قرارداد تازه', toFa(cnt('contract', a.contracts)))
      +   k('نامه', toFa(cnt('letter', a.letters)))
      +   k('صورتجلسه', toFa(cnt('minute', a.minutes)))
      +   k('پرداخت در دوره', paid ? esc(arToman(paid)) + ' <small>تومان</small>' : '—', paidL.length ? toFa(paidL.length) + ' سند' : 'پرداختی ثبت نشده', paid ? 'ok' : '')
      + '</div></section>'
      + '<div class="ar-sec-h" id="secReceivable"><span class="ict m ic">' + AR_I.money + '</span><h3>مطالبات و تطویل پرداخت</h3></div>'
      + receivablesHtml(a.statements);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-rxadm]'); if(!b) return;
    const c = document.querySelector('#viewKindCaps .kcap[data-kind="admin"]'); if(c) c.click();
  });
  function paidTodayHtml(statements, dateLabel){
    const day = (dateLabel && normDate(dateLabel)) || todayShamsi();
    const isToday = dayKey(day) === dayKey(todayShamsi());
    /* مبلغِ همان روز: جمع قسط‌های آن روز؛ برای سند قدیمی بدون قسط، کل پرداختی */
    const dayAmt = r => {
      const pl = payLogOf(r);
      if(pl.length) return pl.filter(e => dayKey(e.date || '') === dayKey(day)).reduce((t, e) => t + moneyNum(e.amount), 0);
      const d = payLastDate(r);
      return (d && dayKey(d) === dayKey(day) && isPaid(r)) ? (paidOf(r) || moneyNum(pick(r,AD.sAmount)) || 0) : 0;
    };
    const list = (statements || []).filter(r => dayAmt(r) > 0);
    const total = list.reduce((t, r) => t + dayAmt(r), 0);
    return '<div class="ar-sec-h" id="secPaidToday"><span class="ict m ic">' + AR_I.money + '</span><h3>' + (isToday ? 'پرداخت‌های امروز' : 'پرداخت‌های ' + esc(toFa(day))) + '</h3>'
      + (list.length ? '<span class="ptd-sum">' + toFa(list.length) + ' سند · ' + esc(arToman(total)) + ' تومان</span>' : '') + '</div>'
      + (list.length
          ? '<div class="ptd">' + list.map(r => {
              const amt = dayAmt(r);
              return '<button type="button" class="ptd-r rcs-d" data-goto-kind="statement" data-goto-id="' + esc(String(pick(r,AD.id) || '')) + '">'
                + '<span class="ptd-ic">' + icon('check') + '</span><span><b>' + esc(pick(r,AD.sParty) || pick(r,AD.sName) || 'نامشخص') + '</b>'
                + '<small>' + (pick(r,AD.sNo) ? 'صورت وضعیت ' + esc(toFa(pick(r,AD.sNo))) : 'صورت وضعیت') + (isPaid(r) ? ' · تسویه' : ' · پرداخت جزئی') + '</small></span>'
                + '<i>' + esc(arToman(amt)) + ' <small>تومان</small></i></button>';
            }).join('') + '</div>'
          : '<div class="hr-note">' + (isToday ? 'امروز' : 'در این روز') + ' پرداختی ثبت نشده است.</div>');
  }
  function receivablesHtml(statements, noHead){
    const all = stLive(statements || []);
    if(!all.length) return '<div class="empty">صورت وضعیتی ثبت نشده است.</div>';

    /* گروه‌بندی بر اساس مرحلهٔ فعلی هر سند (نه تاریخ‌های گذشته):
       نزد کارفرما، درون‌سازمانی، تسویه‌شده. */
    const G = {cl: new Map(), in: new Map(), ok: new Map()};
    let tAmount = 0, tPaid = 0, tRest = 0;
    const stageOf = r => String((typeof effectiveReview === 'function' ? effectiveReview(r) : '') || pick(r,AD.review) || '');

    all.forEach(r => {
      const party = pick(r,AD.sParty) || pick(r,AD.sName) || 'نامشخص';
      const amount = moneyNum(pick(r,AD.sAmount));
      const paid = paidOf(r);
      const done = isPaid(r);
      const rest = done ? 0 : Math.max(amount - paid, 0);
      const st = stageOf(r);
      const atCl = !done && (AT_CLIENT.indexOf(st) !== -1 || atClientNow(r));
      const grp = (done || !rest) ? 'ok' : (atCl ? 'cl' : 'in');
      // تطویل فقط برای سندی که الان نزد کارفرماست
      const cs = atCl ? clientStart(r) : '';
      const dl = cs ? daysSince(cs) : null;

      tAmount += amount; tPaid += paid; tRest += rest;
      const M = G[grp];
      if(!M.has(party))
        M.set(party, {party, amount:0, paid:0, rest:0, count:0,
                      open:0, maxDelay:0, atClient:0, oldest:'', docs:[]});
      const o = M.get(party);
      if(rest > 0) o.docs.push({id: pick(r,AD.id), no: pick(r,AD.sNo), rest, dl, client: atCl, stage: st || 'ثبت اولیه'});
      o.amount += amount; o.paid += paid; o.rest += rest; o.count++;
      if(!done) o.open++;
      if(atCl) o.atClient++;
      if(dl != null && dl > o.maxDelay){ o.maxDelay = dl; o.oldest = cs; }
    });

    const tone = x => !x.rest ? 'settled'
      : (x.maxDelay > 10 ? 'hot' : (x.maxDelay > 5 ? 'warm' : 'open'));
    const docsHtml = x => !x.docs.length ? '' : '<div class="rcs-one">' + x.docs
      .sort((a, b) => (b.dl || 0) - (a.dl || 0) || b.rest - a.rest)
      .map(d => '<button type="button" class="rcs-d" data-goto-kind="statement" data-goto-id="' + esc(String(d.id || '')) + '">'
        + '<span><b>' + (d.no ? 'شمارهٔ ' + esc(toFa(d.no)) : 'بی‌شماره') + '</b><small>'
        + (d.client ? (d.dl != null ? toFa(d.dl) + ' روز نزد کارفرما' : 'تاریخ ارسال ثبت نشده') : esc(d.stage)) + '</small></span>'
        + '<i>' + esc(arToman(d.rest)) + '</i></button>').join('') + '</div>';

    const card = (x, grp) => {
      const pct = x.amount ? Math.min(100, Math.round(x.paid / x.amount * 100)) : 0;
      return '<div class="rc2 ' + tone(x) + '" data-rcparty="' + esc(x.party) + '">'
        + '<button type="button" class="rc2-h" aria-expanded="false">'
        +   '<span class="rc2-n"><span class="rc2-av">' + ctrAva(x.party, 'rc2-ava') + '</span><span class="rc2-nt">' + esc(x.party) + '<small>' + toFa(x.count) + ' سند'
        +     (x.open ? ' · ' + toFa(x.open) + ' باز' : '') + '</small></span></span>'
        +   '<span class="rc2-bar" title="' + toFa(pct) + '٪ پرداخت شده"><i style="width:' + pct + '%"></i></span>'
        +   '<span class="rc2-v"><b>' + (x.rest ? arToman(x.rest) : 'تسویه شده') + '</b>'
        +     '<u>' + (x.rest ? 'تومان مانده' : arToman(x.amount) + ' تومان') + '</u></span>'
        +   '<span class="rc2-d">' + ((grp === 'cl' && x.maxDelay) ? toFa(x.maxDelay) + ' روز' : '—') + '</span>'
        +   '<span class="rc2-ar">' + AR_I.chev + '</span>'
        + '</button>'
        + '<div class="rc2-b"><div class="rc2-in"><div class="recv-card ' + tone(x) + '">'
        + '<div class="recv-head">'
        +   '<span class="rh-cap">' + esc(x.party) + '</span>'
        +   '<span class="rh-amt">' + esc(money(x.rest || x.amount))
        +     '<u>' + (x.rest ? 'مطالبات' : 'تسویه شده') + '</u></span>'
        + '</div>'
        + ((grp === 'cl' && x.maxDelay)
            ? '<div class="recv-age">'
              + '<span class="ra-n">' + toFa(x.maxDelay) + '</span>'
              + '<span class="ra-t">روز تطویل، از ارسال به بررسی کارفرما</span>'
              + '</div>'
              + (x.oldest ? delayCalHtml(x.oldest) : '')
            : (grp === 'cl'
                ? '<div class="recv-age quiet"><span class="ra-t">نزد کارفرماست، ولی تاریخ ارسالش ثبت نشده</span></div>'
                : (grp === 'in' ? '<div class="recv-age quiet"><span class="ra-t">هنوز درون‌سازمانی است و به کارفرما نرفته</span></div>' : '')))
        + '<div class="recv-bar" title="' + toFa(pct) + '٪ پرداخت شده">'
        +   '<i style="width:' + pct + '%"></i>'
        + '</div>'
        + '<div class="recv-legend">'
        +   '<span><u>مبلغ کل</u><b>' + esc(money(x.amount)) + '</b></span>'
        +   '<span><u>پرداخت‌شده</u><b>' + esc(money(x.paid))
        +     ' <em>' + toFa(pct) + '٪</em></b></span>'
        + '</div>'
        + docsHtml(x)
        + '<div class="recv-foot">'
        +   '<span><u>تعداد اسناد</u><b>' + toFa(x.count)
        +     (x.open ? ' <em>' + toFa(x.open) + ' باز</em>' : '') + '</b></span>'
        + '</div>'
        + '</div></div></div></div>';
    };
    const sorted = (M, grp) => Array.from(M.values()).sort((a, b) =>
      grp === 'cl' ? ((b.maxDelay || 0) - (a.maxDelay || 0) || b.rest - a.rest)
      : grp === 'in' ? (b.rest - a.rest) : (b.amount - a.amount));
    const sumRest = M => Array.from(M.values()).reduce((t, x) => t + x.rest, 0);
    const sec = (grp, title, sub) => {
      const L = sorted(G[grp], grp);
      if(!L.length) return '';
      const tot = grp === 'ok' ? Array.from(G.ok.values()).reduce((t, x) => t + x.amount, 0) : sumRest(G[grp]);
      return '<div class="rc2-sec ' + grp + '"><div class="rc2-sh"><i></i><b>' + title + '</b>'
        + '<small>' + sub + '</small>'
        + '<span>' + toFa(L.length) + ' پیمانکار · ' + esc(arToman(tot)) + ' تومان</span></div>'
        + L.map(x => card(x, grp)).join('') + '</div>';
    };
    const cards = sec('cl', 'نزد کارفرما', 'به ترتیب بیشترین تطویل')
      + sec('in', 'درون‌سازمانی', 'هنوز به کارفرما نرفته')
      + sec('ok', 'تسویه‌شده', '');

    const pctAll = tAmount ? Math.min(100, Math.round(tPaid / tAmount * 100)) : 0;
    const head = '<div class="recv-sum">'
      + '<span><u>مبلغ کل</u><b>' + esc(money(tAmount)) + '</b></span>'
      + '<span><u>پرداخت‌شده</u><b>' + esc(money(tPaid))
      +   ' <em>' + toFa(pctAll) + '٪</em></b></span>'
      + '<span class="bad"><u>مانده</u><b>' + esc(money(tRest)) + '</b></span>'
      + '<span><u>تعداد اسناد</u><b>' + toFa(all.length) + '</b></span>'
      + '</div>';

    return (noHead ? '' : head) + '<div class="recv-list rc2-list">'
      + '<div class="rc2-cols"><span>پیمانکار</span><span>پرداخت</span><span>مانده</span><span>تطویل</span><span></span></div>'
      + cards + '</div>'
      + '<div class="recv-note">رنگ از مدت تطویل می‌آید: تا ۵ روز خنثی، '
      + '۶ تا ۱۰ روز نارنجی، بیش از ۱۰ روز قرمز. تسویه‌شده سبز.</div>';
  }

  // ماه شمسی هر تاریخ (برای نمای زمانی)
  function faMonthOf(v){
    const p = toEn(String(v || '')).replace(/[^0-9]+/g,'/').split('/').filter(Boolean);
    if(p.length < 2) return '';
    return +p[0] + '/' + String(+p[1]).padStart(2,'0');
  }
  function faMonthLabel(key){
    const p = key.split('/');
    return (FA_MONTHS[+p[1] - 1] || p[1]) + ' ' + toFa(p[0]);
  }

  // داشبورد بخش اداری — نمای زمانی، بدون تجمیع مبالغ در نمودار
  function adminChartsHtmlOld(A){
    const stmts = A.statements || [], conts = A.contracts || [];
    const mins = A.minutes || [], lets = A.letters || [];

    let openN = 0, delaySum = 0, delayN = 0;
    const aging = {a:0, b:0, c:0, d:0};
    stmts.forEach(r => {
      if(isPaid(r)) return;
      openN++;
      const dl = daysSince(pick(r,AD.sDate));
      if(dl == null) return;
      delaySum += dl; delayN++;
      aging[dl <= 30 ? 'a' : (dl <= 60 ? 'b' : (dl <= 90 ? 'c' : 'd'))]++;
    });
    const avgDelay = delayN ? Math.round(delaySum / delayN) : 0;
    const paidN = stmts.length - openN;

    // ---- کارت‌های کلیدی (شمارشی) ----
    let h = '<div class="kpi">'
      + '<div class="kpi-c"><span>قراردادها</span><b>'+toFa(conts.length)+'</b><i>فقره</i></div>'
      + '<div class="kpi-c"><span>صورت وضعیت‌ها</span><b>'+toFa(stmts.length)+'</b><i>فقره</i></div>'
      + '<div class="kpi-c ok"><span>تسویه‌شده</span><b>'+toFa(paidN)+'</b><i>صورت وضعیت</i></div>'
      + '<div class="kpi-c bad"><span>در انتظار پرداخت</span><b>'+toFa(openN)+'</b><i>صورت وضعیت</i></div>'
      + '<div class="kpi-c'+(avgDelay > 60 ? ' bad' : '')+'"><span>میانگین تطویل</span><b>'
        + toFa(avgDelay)+'</b><i>روز از ارسال</i></div>'
      + '<div class="kpi-c"><span>مکاتبات</span><b>'+toFa(lets.length + mins.length)+'</b>'
        + '<i>'+toFa(lets.length)+' نامه · '+toFa(mins.length)+' بند</i></div>'
      + '</div>';

    // ---- روند ماهانه ----
    const months = new Map();
    const touch = key => {
      if(!months.has(key)) months.set(key, {sent:0, paid:0, cont:0, let:0});
      return months.get(key);
    };
    stmts.forEach(r => {
      const mk = faMonthOf(pick(r,AD.sDate) || pick(r,AD.date));
      if(mk) touch(mk).sent++;
      const pd = pick(r,AD.sPayDate);
      if(isPaid(r)){
        const pk = faMonthOf(pd || pick(r,AD.sDate) || pick(r,AD.date));
        if(pk) touch(pk).paid++;
      }
    });
    conts.forEach(r => { const k = faMonthOf(pick(r,AD.cDate) || pick(r,AD.date)); if(k) touch(k).cont++; });
    lets.forEach(r => { const k = faMonthOf(pick(r,AD.lDate) || pick(r,AD.date)); if(k) touch(k).let++; });

    const keys = Array.from(months.keys()).sort().slice(-6);
    const maxM = maxOf(keys.map(k => {
      const m = months.get(k); return Math.max(m.sent, m.paid, m.cont, m.let);
    }), 1);

    h += '<div class="charts" style="margin-bottom:12px;">'
      + '<div class="chart"><h4>روند ماهانه</h4>'
      + (keys.length
          ? '<div class="tl-legend">'
            + '<span><i style="background:#2f6f8f"></i>صورت وضعیت ارسالی</span>'
            + '<span><i style="background:#3f7a52"></i>تسویه‌شده</span>'
            + '<span><i style="background:#a9822f"></i>قرارداد</span>'
            + '<span><i style="background:#2a8a86"></i>نامه</span></div>'
            + '<div class="tl-wrap">'
            + keys.map(k => {
                const m = months.get(k);
                const bar = (v, c) => '<i style="height:'+Math.round(v / maxM * 100)+'%;background:'+c+'" '
                  + 'title="'+toFa(v)+'"></i>';
                return '<div class="tl-col"><div class="tl-bars">'
                  + bar(m.sent,'#2f6f8f') + bar(m.paid,'#3f7a52')
                  + bar(m.cont,'#a9822f') + bar(m.let,'#2a8a86')
                  + '</div><span>'+esc(faMonthLabel(k))+'</span></div>';
              }).join('')
            + '</div>'
          : '<div class="empty">داده‌ای برای نمایش زمانی نیست.</div>')
      + '</div>';

    // ---- عمر مطالبات باز: بازه‌ها بر اساس داده‌های واقعی ----
    const openDelays = [];
    stmts.forEach(r => {
      if(isPaid(r)) return;
      const dl = daysSince(pick(r,AD.sDate));
      if(dl != null) openDelays.push(dl);
    });
    const maxD = openDelays.length ? maxOf(openDelays, 0) : 0;
    const step = Math.max(7, Math.ceil((maxD || 1) / 4 / 5) * 5);   // چهار بازهٔ مساوی، رُند
    const dynBuckets = [0,1,2,3].map(i => {
      const lo = i * step + (i ? 1 : 0), hi = (i + 1) * step;
      return {
        lo, hi: i === 3 ? Infinity : hi,
        label: i === 3 ? ('بیش از ' + toFa(3 * step) + ' روز') : (toFa(lo) + ' تا ' + toFa(hi) + ' روز'),
        color: ['#3f7a52','#a9822f','#a9622f','#9c3d3d'][i],
        n: 0
      };
    });
    openDelays.forEach(d => {
      const b = dynBuckets.find(x => d >= x.lo && d <= x.hi) || dynBuckets[3];
      b.n++;
    });
    const maxBucket = maxOf(dynBuckets.map(b => b.n), 1);
    const worst = dynBuckets.reduce((a,b) => (b.n > a.n ? b : a), dynBuckets[0]);

    h += '<div class="chart"><h4>عمر مطالبات باز</h4>'
      + (openN
          ? dynBuckets.map(b =>
              '<div class="cbar'+(b === worst && b.n ? ' peak' : '')+'">'
              + '<span class="nm">'+b.label+'</span>'
              + '<span class="tr"><i class="t" style="width:'
              + Math.round(b.n / maxBucket * 100) + '%;background:'+b.color+'"></i></span>'
              + '<b>'+toFa(b.n)+'</b></div>').join('')
            + '<div class="recv-note">بیشترین تمرکز: <b>'+worst.label+'</b> با '+toFa(worst.n)+' صورت وضعیت</div>'
          : '<div class="empty">مطالبات بازی وجود ندارد.</div>')
      + '</div></div>';

    // ---- وضعیت ابلاغ ----
    const statuses = ['برون‌سازمانی','درون‌سازمانی','در حال تنظیم','Hold'];
    const colors = {'برون‌سازمانی':'#2f6f8f','درون‌سازمانی':'#3f7a52','در حال تنظیم':'#a9822f','Hold':'#8a8f98'};
    function stack(list, keys2, label){
      const total = list.length || 1;
      const counts = statuses.map(st => ({st, n: list.filter(r => (pick(r,keys2) || '') === st).length}));
      const none = list.length - counts.reduce((a,c) => a + c.n, 0);
      return '<div class="stack-row">'
        + '<div class="sr-head"><b>'+label+'</b><span>'+toFa(list.length)+' مورد</span></div>'
        + '<div class="sr-bar">'
        + counts.filter(c => c.n).map(c =>
            '<i style="width:'+(c.n * 100 / total)+'%;background:'+colors[c.st]+'"></i>').join('')
        + (none > 0 ? '<i style="width:'+(none * 100 / total)+'%;background:var(--line)"></i>' : '')
        + '</div><div class="sr-legend">'
        + counts.filter(c => c.n).map(c =>
            '<span><i style="background:'+colors[c.st]+'"></i>'+esc(notifyText(c.st))+' '+toFa(c.n)+'</span>').join('')
        + (none > 0 ? '<span><i style="background:var(--line)"></i>بدون وضعیت '+toFa(none)+'</span>' : '')
        + '</div></div>';
    }
    h += '<div class="chart" style="margin-bottom:12px;"><h4>وضعیت ابلاغ</h4>'
      + stack(stmts, AD.sNotify, 'صورت وضعیت‌ها')
      + stack(conts, AD.cNotify, 'قراردادها')
      + stack(lets, AD.lNotify, 'نامه‌ها')
      + '</div>';

    // ---- وضعیت رسیدگی ----
    const revColors = {
      'بررسی داخلی':'#2f6f8f', 'بررسی کارفرما':'#a9822f',
      'رد داخلی':'#9c3d3d', 'رد کارفرما':'#7a2f2f', 'تایید شده':'#3f7a52'
    };
    function stackReview(list, label){
      const total = list.length || 1;
      const counts = REVIEW_STATES.map(x => ({
        st:x.v, n: list.filter(r => (pick(r,AD.review) || '') === x.v).length
      }));
      const none = list.length - counts.reduce((a,c) => a + c.n, 0);
      return '<div class="stack-row">'
        + '<div class="sr-head"><b>'+label+'</b><span>'+toFa(list.length)+' مورد</span></div>'
        + '<div class="sr-bar">'
        + counts.filter(c => c.n).map(c =>
            '<i style="width:'+(c.n * 100 / total)+'%;background:'+revColors[c.st]+'"></i>').join('')
        + (none > 0 ? '<i style="width:'+(none * 100 / total)+'%;background:var(--line)"></i>' : '')
        + '</div><div class="sr-legend">'
        + counts.filter(c => c.n).map(c =>
            '<span><i style="background:'+revColors[c.st]+'"></i>'+c.e+' '+esc(c.st)+' '+toFa(c.n)+'</span>').join('')
        + (none > 0 ? '<span><i style="background:var(--line)"></i>بدون وضعیت '+toFa(none)+'</span>' : '')
        + '</div></div>';
    }

    // میانگین مدت رسیدگی
    let rvSum = 0, rvN = 0, rvOpenMax = 0;
    [['statement', stmts], ['contract', conts]].forEach(([k, list]) => {
      list.forEach(r => {
        const rs = reviewSpan(k, r);
        if(!rs) return;
        rvSum += rs.days; rvN++;
        if(!rs.closed && rs.days > rvOpenMax) rvOpenMax = rs.days;
      });
    });
    const rvAvg = rvN ? Math.round(rvSum / rvN) : 0;

    h += '<div class="chart" style="margin-bottom:12px;"><h4>وضعیت رسیدگی</h4>'
      + '<div class="stats" style="margin-bottom:10px;">'
      + '<div class="stat"><span>میانگین مدت رسیدگی</span><b>'+toFa(rvAvg)+' روز</b></div>'
      + '<div class="stat"><span>طولانی‌ترین رسیدگی باز</span><b>'+toFa(rvOpenMax)+' روز</b></div>'
      + '</div>'
      + stackReview(stmts, 'صورت وضعیت‌ها')
      + stackReview(conts, 'قراردادها')
      + '</div>';

    return h;
  }

  /* ====== نمودارهای رسیدگی گزارش مالی و اداری ======
     هم‌زبان با خط زمانی کارت‌ها: هر مرحله رنگ خودش را دارد و مدت‌ها با
     همان سقف‌های MS_LIMIT سنجیده می‌شوند. «در حال تنظیم» اولین مرحلهٔ
     رسیدگی است، نه یکی از وضعیت‌های ابلاغ. */
  const AR_STAGE_K = {'در حال تنظیم':'td', 'بررسی داخلی':'i', 'تأیید داخلی':'i2',
    'بررسی پیمانکار':'p', 'تأیید پیمانکار':'p2', 'بررسی کارفرما':'c', 'تایید شده':'ok', 'پرداخت شده':'pay'};
  const AR_REJ_OF = {'رد داخلی':'بررسی داخلی', 'رد پیمانکار':'بررسی پیمانکار', 'رد کارفرما':'بررسی کارفرما'};


  /* ۲) زمان هر مرحله: میانگین روزهای ماندن در هر مرحله (فقط مرحله‌های
     تمام‌شده) در برابر سقف زرد و قرمز همان مرحله، و طولانی‌ترین مورد
     بازی که الان در آن مرحله است. */
  function arStageTimeHtml(docs){
    const ST = [
      {k:'td', t:'تنظیم تا گردش داخلی', from:'n', to:'i'},
      {k:'i',  t:'گردش داخلی',          from:'i', to:'p'},
      {k:'p',  t:'گردش پیمانکار',       from:'p', to:'c'},
      {k:'c',  t:'گردش کارفرما',        from:'c', to:'ok'}
    ];
    const acc = ST.map(() => ({sum:0, n:0, open:0, nOpen:0, sumOpen:0}));
    /* از همان بازه‌های نمودار گردش کارت (با بازگشت‌ها و دورها): هر سند در هر مرحله جمع بازه‌های بسته‌اش،
       و اگر الان در همان مرحله است، مدت بازِ تا امروز */
    const KS = {n: 0, i: 1, p: 2, c: 3};
    docs.forEach(([r, kind]) => {
      let segs = []; try{ segs = msSegsOf(kind, r); }catch(e){}
      const closed = [0, 0, 0, 0], has = [0, 0, 0, 0];
      segs.forEach(sg => { const j = KS[sg.k]; if(j == null || sg.est) return;
        if(sg.open){ acc[j].nOpen++; acc[j].sumOpen += sg.days; if(sg.days > acc[j].open) acc[j].open = sg.days; }
        else { closed[j] += sg.days; has[j] = 1; } });
      has.forEach((h, j) => { if(h){ acc[j].sum += closed[j]; acc[j].n++; } });
    });
    /* طرح تازه: هر مرحله یک ردیف — نوار سه‌منطقه‌ای (در سقف / نزدیک / بیش از سقف) با میانگین تمام‌شده‌ها
       و نشانهٔ طولانی‌ترین مورد باز؛ کنار آن تعداد اسنادی که الان در همین مرحله‌اند و وضعیت مرحله. */
    const rows = ST.map((s, j) => { const L = MS_LIMIT[s.k] || [7, 14]; const a = acc[j];
      return {s, L, avg: a.n ? Math.round(a.sum / a.n) : null, open: a.open, n: a.n, nOpen: a.nOpen, avgOpen: a.nOpen ? Math.round(a.sumOpen / a.nOpen) : null}; });
    /* مقیاس هر ردیف جدا: تا ۱.۶ برابر سقف قرمز؛ مورد خیلی دیرتر لب نوار با «+» */
    let scale = 10;
    const pct = v => (Math.min(v, scale) / scale * 100).toFixed(1);
    const tone = (k, v) => v == null ? '' : (v > (MS_LIMIT[k] || [7, 14])[1] ? 'bad' : v > (MS_LIMIT[k] || [7, 14])[0] ? 'warn' : 'ok');
    const TT = {ok: 'در سقف', warn: 'نزدیک سقف', bad: 'بیش از سقف'};
    const worst = rows.map(x => x.avgOpen != null ? x : null).filter(Boolean).sort((a, b) => (b.avgOpen / b.L[1]) - (a.avgOpen / a.L[1]))[0];
    return '<div class="arc arc-stime st2"><div class="arc-h"><b>زمان هر مرحله</b>'
      + (worst && tone(worst.s.k, worst.avgOpen) === 'bad' ? '<span class="st2-al">گلوگاه: ' + esc(worst.s.t) + '</span>' : '') + '</div>'
      + '<div class="st2-lg"><span><i class="z1"></i>در سقف</span><span><i class="z2"></i>نزدیک سقف</span><span><i class="z3"></i>بیش از سقف</span><span><i class="av"></i>میانگین تمام‌شده</span><span><i class="op"></i>طولانی‌ترین باز</span></div>'
      + rows.map(x => { scale = Math.max(x.L[1] * 1.6, x.avg || 0); if(x.avg == null && x.avgOpen != null){ x.avg = x.avgOpen; x.isOpen = 1; } const t = tone(x.s.k, x.avg), to = tone(x.s.k, x.open);
          return '<div class="st2-r">'
            + '<span class="st2-n"><b>' + esc(x.s.t) + '</b><small>' + (x.nOpen ? toFa(x.nOpen) + ' سند الان در این مرحله' : 'سندی در این مرحله نیست') + '</small></span>'
            + '<span class="st2-tr" dir="ltr">'
            +   '<i class="z z1" style="width:' + pct(x.L[0]) + '%"></i><i class="z z2" style="left:' + pct(x.L[0]) + '%;width:' + (pct(x.L[1]) - pct(x.L[0])).toFixed(1) + '%"></i><i class="z z3" style="left:' + pct(x.L[1]) + '%;right:0"></i>'
            +   (x.avg != null ? '<i class="av t-' + t + '" style="width:' + pct(x.avg) + '%" title="میانگین تمام‌شده‌ها: ' + toFa(x.avg) + ' روز"></i>' : '')
            +   (x.open ? '<i class="op t-' + to + '" style="left:' + pct(x.open) + '%" title="طولانی‌ترین مورد باز: ' + toFa(x.open) + ' روز"><u>' + toFa(x.open) + (x.open > scale ? '+' : '') + '</u></i>' : '')
            + '</span>'
            + '<span class="st2-v"><b>' + (x.avg != null ? toFa(x.avg) : '—') + '<u>روز' + (x.isOpen ? ' (باز)' : '') + '</u></b>' + (t ? '<em class="t-' + t + '">' + TT[t] + '</em>' : '<em>بی‌داده</em>') + '</span>'
            + '</div>'; }).join('')
      + '<div class="st2-ft">سقف‌ها: ' + rows.map(x => esc(x.s.t) + ' ' + toFa(x.L[0]) + '/' + toFa(x.L[1])).join(' · ') + ' روز</div>'
      + '</div>';
  }

  /* ۳) رسیدگی و ابلاغ: صورت وضعیت و قرارداد به تفکیک مرحلهٔ رسیدگی
     (با «در حال تنظیم» و ردها)، نامه و اسناد طراحی به تفکیک ابلاغ. */
  function arStatusHtml(A){
    const stmts = A.statements || [], conts = A.contracts || [];
    const lets = A.letters || [], des = A.designs || [];
    const RV_SEG = AR_STAGES.map(st => ({v:st, c:'var(--ar-' + (AR_STAGE_K[st] || 'td') + ')', lb:st}))
      .concat([{v:'__rej', c:'var(--ar-bad)', lb:'رد شده'}]);
    const NT_SEG = [
      {v:'برون‌سازمانی', c:'#2f6f8f', lb:'برون‌سازمانی'}, {v:'درون‌سازمانی', c:'#3f7a52', lb:'درون‌سازمانی'},
      {v:'در حال تنظیم', c:'#a9822f', lb:'در حال تنظیم'}, {v:'Hold', c:'#8a8f98', lb:'بن‌بست'}
    ];
    const row = (label, list, segs, valOf) => {
      const total = list.length;
      const cnt = segs.map(s => ({s, n: list.filter(r => valOf(r) === s.v).length}));
      const none = total - cnt.reduce((a, c) => a + c.n, 0);
      return '<div class="ars-row">'
        + '<div class="ars-h"><b>' + label + '</b><span>' + toFa(total) + ' مورد</span></div>'
        + '<div class="ars-bar">'
        +   (total ? cnt.filter(c => c.n).map((c, j) =>
              '<i style="flex:' + c.n + ';--c:' + c.s.c + ';--k:' + j + '" title="' + esc(c.s.lb) + ': ' + toFa(c.n) + '">'
              + (c.n / total > .12 ? '<b>' + toFa(c.n) + '</b>' : '') + '</i>').join('')
              + (none > 0 ? '<i class="none" style="flex:' + none + '" title="بدون وضعیت: ' + toFa(none) + '"></i>' : '')
            : '<i class="none" style="flex:1"></i>')
        + '</div>'
        + '<div class="ars-leg">'
        +   cnt.filter(c => c.n).map(c => '<span><i style="--c:' + c.s.c + '"></i>' + esc(c.s.lb) + ' <b>' + toFa(c.n) + '</b></span>').join('')
        +   (none > 0 ? '<span><i class="none"></i>بدون وضعیت <b>' + toFa(none) + '</b></span>' : '')
        + '</div></div>';
    };
    const rvOf = r => { const v = arReview(r); return AR_REJ_OF[v] ? '__rej' : v; };
    return '<div class="arc arc-wide arc-status"><div class="arc-h"><b>رسیدگی و ابلاغ</b>'
      + '<span>صورت وضعیت و قرارداد بر اساس مرحلهٔ رسیدگی؛ نامه و اسناد طراحی بر اساس ابلاغ</span></div>'
      + row('صورت وضعیت‌ها', stmts, RV_SEG, rvOf)
      + row('قراردادها', conts, RV_SEG, rvOf)
      + row('نامه‌ها', lets, NT_SEG, r => admNotify('letter', r) || '')
      + (des.length ? row('اسناد طراحی', des, NT_SEG, r => admNotify('design', r) || '') : '')
      + '</div>';
  }

  function adminChartsHtml(A, part){
    const stmts = stLive(A.statements || []), conts = A.contracts || [];
    const mins = A.minutes || [], lets = A.letters || [];
    const C = 2 * Math.PI * 42;

    // ---- مبالغ ----
    let tAmount = 0, tPaid = 0, tRest = 0, openSt = 0;
    const byParty = new Map();
    stmts.forEach(r => {
      const party = pick(r,AD.sParty) || pick(r,AD.sName) || 'نامشخص';
      const amount = moneyNum(pick(r,AD.sAmount));
      const paid = Math.min(paidOf(r), amount || paidOf(r));
      const done = isPaid(r);
      const rest = done ? 0 : Math.max(amount - paid, 0);
      tAmount += amount; tPaid += paid; tRest += rest;
      if(!done) openSt++;
      const cs = clientStart(r);
      const dl = (done || !cs) ? null : daysSince(cs);
      if(!byParty.has(party)) byParty.set(party, {party, amount:0, paid:0, rest:0, delay:0});
      const o = byParty.get(party);
      o.amount += amount; o.paid += paid; o.rest += rest;
      if(dl != null && dl > o.delay) o.delay = dl;
    });
    let cAmount = 0;
    conts.forEach(r => { cAmount += moneyNum(pick(r,AD.cAmount)); });
    const pctPaid = tAmount ? Math.round(tPaid / tAmount * 100) : 0;

    // ---- رسیدگی ----
    const stageN = AR_STAGES.map(() => 0), stageDays = AR_STAGES.map(() => []);
    let rejN = 0;
    stmts.concat(conts).forEach(r => {
      const rv = arReview(r);
      if(/^رد/.test(rv)){ rejN++; return; }
      const i = AR_STAGES.indexOf(rv);
      if(i === -1) return;
      stageN[i]++;
      const d = reviewStageDays(r);
      if(d != null) stageDays[i].push(d);
    });
    const inFlow = stageN.slice(0, AR_STAGES.length - 1).reduce((x, y) => x + y, 0);

    // ---- موعدها ----
    const dueB = {late:[], week:[], later:[], none:0};
    [['statement', stmts], ['contract', conts], ['minute', mins], ['letter', lets]].forEach(([k, list]) => {
      list.forEach(r => {
        if(arIsDone(k, r)) return;
        const due = arDueOf(k, r);
        const dd = due ? daysSince(due) : null;
        const it = {k, r, dd, id: String(pick(r,AD.id) || '')};
        if(dd == null) dueB.none++;
        else if(dd > 0) dueB.late.push(it);
        else if(dd >= -7) dueB.week.push(it);
        else dueB.later.push(it);
      });
    });
    dueB.late.sort((x, y) => y.dd - x.dd);
    dueB.week.sort((x, y) => y.dd - x.dd);
    const dueTot = dueB.late.length + dueB.week.length + dueB.later.length + dueB.none;

    // ---- کاشی‌های کلیدی ----
    const tile = (cls, ic, lbl, big, sub) => '<div class="ark ' + cls + '"><span class="ark-ic">' + ic + '</span>'
      + '<span class="ark-l">' + lbl + '</span><b>' + big + '</b><small>' + sub + '</small></div>';
    /* part: «fin» فقط نمودارهای پولی، «dcc» نمودارهای گردش و موعد اسناد؛ بدون part همه (مثل قبل) */
    const P = k => !part || part === k;
    let h = part ? '' : '<div class="ar-kpis">'
      + tile('', AR_I.money, 'مبلغ صورت وضعیت‌ها', arMoneyHtml(tAmount / 10), toFa(stmts.length) + ' صورت وضعیت · تومان')
      + tile('ok', AR_I.paid, 'پرداخت‌شده', toFa(pctPaid) + '٪', arToman(tPaid) + ' تومان')
      + tile(tRest ? 'bad' : 'ok', AR_I.money, 'مطالبات', arMoneyHtml(tRest / 10), toFa(openSt) + ' سند در انتظار پرداخت')
      + tile('', AR_I.doc, 'قراردادها', toFa(conts.length), cAmount ? arToman(cAmount) + ' تومان' : 'بدون مبلغ')
      + tile(inFlow ? 'warm' : '', AR_I.flow, 'در جریان رسیدگی', toFa(inFlow), rejN ? toFa(rejN) + ' رد شده' : 'صورت وضعیت و قرارداد')
      + tile(dueB.late.length ? 'bad' : 'ok', AR_I.due, 'موعد گذشته', toFa(dueB.late.length), toFa(dueB.week.length) + ' مورد تا یک هفته')
      + '</div>';
    if(part === 'fin'){ try{ h += cfTrendHtml(stmts); }catch(e){} }

    h += '<div class="ar-charts" id="secCharts">';
    // ---- ۱) دونات پرداخت ----
    if(P('fin')) h += '<div class="arc arc-pay"><div class="arc-h"><b>وضعیت پرداخت</b><span>صورت وضعیت‌ها</span></div>'
      + (tAmount
          ? '<div class="pay-wrap"><div class="pay-donut"><svg viewBox="0 0 100 100">'
            + '<circle class="bg" cx="50" cy="50" r="42"/>'
            + '<circle class="fg" cx="50" cy="50" r="42" style="--c:' + C.toFixed(1) + ';--o:' + (C * (1 - tPaid / tAmount)).toFixed(1) + '"/>'
            + '</svg><span><b>' + toFa(pctPaid) + '٪</b><u>پرداخت شده</u></span></div>'
            + '<div class="pay-leg">'
            +   '<div><i class="p"></i><u>پرداخت‌شده</u><b>' + esc(money(tPaid)) + '</b></div>'
            +   '<div><i class="r"></i><u>مانده</u><b>' + esc(money(tRest)) + '</b></div>'
            +   '<div><i class="t"></i><u>مبلغ کل</u><b>' + esc(money(tAmount)) + '</b></div>'
            + '</div></div>'
          : '<div class="empty">مبلغی ثبت نشده است.</div>')
      + '</div>';

    // ---- ۲) مطالبات هر پیمانکار ----
    const parties = Array.from(byParty.values()).filter(x => x.amount > 0)
      .sort((x, y) => (y.rest - x.rest) || (y.amount - x.amount)).slice(0, 8);
    const maxA = Math.max(1, ...parties.map(x => x.amount));
    if(P('fin')) h += '<div class="arc arc-party"><div class="arc-h"><b>مطالبات هر پیمانکار</b>'
      + '<span class="leg"><i class="p"></i>پرداخت‌شده<i class="r"></i>مانده</span></div>'
      + (parties.length
          ? parties.map((x, i) =>
              '<button type="button" class="pty" data-rcjump="' + esc(x.party) + '" style="--k:' + i + '">'
              + '<span class="pty-n">' + esc(x.party) + '</span>'
              + '<span class="pty-bar" style="--w:' + (x.amount / maxA * 100).toFixed(1) + '%">'
              +   '<i class="p" style="flex:' + (x.paid || 0) + '"></i><i class="r" style="flex:' + (x.rest || 0) + '"></i></span>'
              + '<span class="pty-v' + (x.rest ? '' : ' ok') + '">' + (x.rest ? arToman(x.rest) + ' تومان' : 'تسویه') + '</span>'
              + (x.delay ? '<span class="pty-d' + (x.delay > 10 ? ' hot' : (x.delay > 5 ? ' warm' : '')) + '">' + toFa(x.delay) + ' روز</span>'
                         : '<span class="pty-d none"></span>')
              + '</button>').join('')
          : '<div class="empty">صورت وضعیتی با مبلغ ثبت نشده است.</div>')
      + '</div>';

    // ---- ۳) زمان هر مرحله ----
    if(P('dcc')) h += arStageTimeHtml(stmts.map(r => [r, 'statement']).concat(conts.map(r => [r, 'contract'])));

    // ---- ۴) موعدها ----
    const seg = (n, cls) => n ? '<i class="' + cls + '" style="flex:' + n + '"></i>' : '';
    const dueRow = it => '<button type="button" class="due-it" data-arjump="' + esc(it.id) + '">'
      + '<span class="di-t">' + esc(arTitleOf(it.k, it.r)) + '</span>'
      + '<span class="di-d ' + (it.dd > 0 ? 'late' : 'soon') + '">'
      + (it.dd > 0 ? faDur(it.dd) + ' گذشته' : (it.dd === 0 ? 'امروز' : faDur(-it.dd) + ' مانده')) + '</span></button>';
    if(P('dcc')) h += '<div class="arc arc-due"><div class="arc-h"><b>موعدهای اسناد باز</b><span>' + toFa(dueTot) + ' سند باز</span></div>'
      + (dueTot
          ? '<div class="due-bar">' + seg(dueB.late.length, 'late') + seg(dueB.week.length, 'week') + seg(dueB.later.length, 'later') + seg(dueB.none, 'none') + '</div>'
            + '<div class="due-leg">'
            +   '<span><i class="late"></i>گذشته <b>' + toFa(dueB.late.length) + '</b></span>'
            +   '<span><i class="week"></i>تا یک هفته <b>' + toFa(dueB.week.length) + '</b></span>'
            +   '<span><i class="later"></i>بعدتر <b>' + toFa(dueB.later.length) + '</b></span>'
            +   '<span><i class="none"></i>بی‌موعد <b>' + toFa(dueB.none) + '</b></span>'
            + '</div>'
            + ((dueB.late.length || dueB.week.length)
                ? '<div class="due-list">' + dueB.late.concat(dueB.week).slice(0, 5).map(dueRow).join('') + '</div>'
                : '<div class="due-ok">' + AR_I.paid + 'موعد نزدیک یا گذشته‌ای نیست.</div>')
          : '<div class="empty">سند بازی نیست.</div>')
      + '</div>';
    h += '</div>';

    // ---- روند ماهانه، عمر مطالبات و وضعیت ابلاغ از نسخهٔ قبل، در قاب تازه ----
    const legacy = adminChartsHtmlOld(A);
    const tmp = document.createElement('div');
    tmp.innerHTML = legacy;
    const charts = tmp.querySelector('.charts');
    const MONEY_CH = /روند ماهانه|عمر مطالبات/;
    h += '<div class="ar-charts ar-more">'
      + (charts ? Array.from(charts.children).filter(c => { const t = (c.querySelector('h4') || {}).textContent || ''; return !part || (part === 'fin' ? MONEY_CH.test(t) : !MONEY_CH.test(t)); })
          .map(c => '<div class="arc arc-old">' + c.innerHTML + '</div>').join('') : '')
      + (P('dcc') ? arStatusHtml(A) : '')
      + '</div>';
    return h;
  }

