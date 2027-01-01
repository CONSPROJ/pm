  /* ====== خانه v3 ======
     مهم‌ترین صفحهٔ برنامه: یک قاب خوش‌آمد با سه عدد کلیدی، کار امروز (گزارش)،
     کاشی‌های کارتابل (هر کاشی مستقیم همان بخش کارتابل را باز می‌کند)، اولویت‌ها،
     وضعیت پروژه و میان‌برهای گزارش. همه با ورود نرم و شمارش اعداد. */
  /* هر بخش کارتابل یا مدیریت، به شکل یک صفحهٔ کامل روی خانه با «بازگشت» */
  function h3Open(tab, k, t){
    try{ window.__pf3Keep = true; pf3Sub[tab] = k || ''; }catch(e){}
    if(k === 'leave'){ try{ lvState.view = leaveApprover() ? 'wait' : 'mine'; }catch(e){} }
    window.__pfTab = tab; window.__pfPage = {t: t || ''};
    openProfile(activeUserName());
  }
  const h3Kart = k => h3Open('kart', k, (H3_T[k] || 'کارتابل'));
  const H3_T = {mine:'کارهای من', rep:'ثبت‌های روزانهٔ من', leave:'مرخصی', crit:'نیازمند توجه', news:'اخبار و تغییرات', reps:'گزارش‌های پروژه',
    gen:'ابلاغ', cal:'تقویم موعدها', rem:'یادآورها', fine:'جریمه‌ها', ctr:'پیمانکاران'};
  /* وقتی صفحه بسته شد، حالت صفحه هم برداشته می‌شود */
  (function(){
    const pm = document.getElementById('profileModal');
    if(pm) new MutationObserver(() => { if(pm.hidden && pm.classList.contains('pg-mode')){ pm.classList.remove('pg-mode'); pgBandOff(pm); moCut(pm); } }).observe(pm, {attributes:true, attributeFilter:['hidden']});
    /* صفحهٔ پروفایل: دکمهٔ «‹ بازگشت» (بررسی سبک دوره‌ای؛ ناظر روی class با کدهای قدیمی حلقه می‌ساخت) */
    if(pm) uiSync(() => { try{ const on = !pm.hidden && pm.classList.contains('pg-mode'); if(on && !pm.querySelector('.as-back')) window.pgBackOn(pm); else if(!on && pm.querySelector('.as-back')) window.pgBackOff(pm); }catch(e){} }, 600);
  })();

  /* ====== تیم من: زیرمجموعهٔ چارت، یا همه با اجازهٔ team.all ====== */
  function teamPeople(me){
    const P = ogPeople(); let all = false; try{ all = !!can('team.all'); }catch(e){}
    if(all) return P.filter(n => nameKey(n) !== nameKey(me));
    const sub = new Set([nameKey(me)]); let grow = true, g = 0;
    while(grow && g++ < 8){ grow = false; P.forEach(n => { const k = nameKey(n); if(sub.has(k)) return; const up = ogParentOf(n, P); if(up && sub.has(nameKey(up))){ sub.add(k); grow = true; } }); }
    return P.filter(n => sub.has(nameKey(n)) && nameKey(n) !== nameKey(me));
  }
  function teamRows(me){ return teamStatsOf(teamPeople(me)); }
  /* وضعیت گزارش و کار هر نفر (برای «تیم من» و پنل «تیم پروژه»)؛ ۲ ثانیه کش */
  function teamStatsOf(L){
    const today = todayShamsi(), now0 = new Date(); now0.setHours(0, 0, 0, 0);
    const days = Object.keys(homeDays || {}).sort((a, b) => dayKey(b) > dayKey(a) ? 1 : -1).slice(0, 14);
    const subs = days.map(d => { try{ const st = homeDayStats(homeDays[d]); return {d, sub: st ? st.sub : new Set()}; }catch(e){ return {d, sub: new Set()}; } });
    const tasks = (tasksAll || []).filter(r => r && (pick(r,T.id) || r.__admId));
    const req = new Set((REQUIRED_REPORTERS || []).map(nameKey));
    return L.map(n => {
      const k = nameKey(n), I = (function(){ try{ return ogPersonInfo(n); }catch(e){ return {}; } })();
      const mine = tasks.filter(r => nameKey(pick(r,T.m1)) === k || nameKey(pick(r,T.m2)) === k);
      const done = mine.filter(r => { try{ return taskStatus(r).cls === 'done'; }catch(e){ return false; } });
      const open = mine.filter(r => done.indexOf(r) === -1);
      const late = open.filter(r => { try{ const d = taskDue(r); return d && d < now0; }catch(e){ return false; } }).length;
      const last = subs.find(x => x.sub.has(k));
      let leave = false; try{ leave = leaveOnDay(today, n); }catch(e){}
      let excused = false; try{ excused = rptExcused(today, n); }catch(e){}
      const isReq = req.has(k), sentToday = !!(subs[0] && dayKey(subs[0].d) === dayKey(today) && subs[0].sub.has(k));
      const rep = leave ? 'lv' : !isReq ? 'na' : sentToday ? 'ok' : excused ? 'ex' : 'no';
      return {n, rl: I.rl || '', side: I.side || '', open: open.length, late, done: done.length, all: mine.length, last: last ? last.d : '', rep};
    }).sort((a, b) => (b.rep === 'no') - (a.rep === 'no') || b.late - a.late || b.open - a.open || String(a.n).localeCompare(String(b.n), 'fa'));
  }
  /* گزارشی که این شخص «باید» ثبت می‌کرد و نکرده (فقط گزارش‌دهندگان الزامی، بی مرخصی/معافیت) */
  const h3IsReq = me => { try{ return REQUIRED_REPORTERS.some(x => nameKey(x) === nameKey(me)); }catch(e){ return false; } };
  function h3RepDue(me){
    try{
      if(!hmCan('write.daily') || !h3IsReq(me) || !rptDuty(me).d) return '';
      const dF = normDate(dateInput.value) || yesterdayShamsi(), D = homeDays[dF];
      if(!D || rptExcused(dF, me)) return '';
      if(dayKey(dF) === dayKey(todayShamsi()) && rptBefore(dF, rptDuty(me).dt)) return '';
      return homeDayStats(D).sub.has(nameKey(me)) ? '' : dF;
    }catch(e){ return ''; }
  }
  /* کاشی «گزارش امروز من»: فقط برای کسی که گزارش روزانه بر عهده‌اش است */
  const h3RepOk = me => { try{ return hmCan('write.daily') && h3IsReq(me) && !!rptDuty(me).d; }catch(e){ return false; } };
  function h3RepState(me){
    const due = h3RepDue(me); if(due) return {st: 'due', d: due};
    const t = todayShamsi(); try{ const D = homeDays[t]; if(D && homeDayStats(D).sub.has(nameKey(me))) return {st: 'ok', d: t}; }catch(e){}
    return {st: 'wait', d: t};
  }
  /* گزارش کارگری امروزِ خودِ شخص: یک بار پرسیده می‌شود */
  function h3WrkDue(me){
    try{
      if(!hmCan('write.crew') || !panelOk('tasks') || !h3IsReq(me) || !rptDuty(me).c) return false;
      const t = todayShamsi(); if(rptExcused(t, me) || rptBefore(t, rptDuty(me).ct)) return false;
      const k = dayKey(t) + '|' + nameKey(me), c = h3WrkDue.c || (h3WrkDue.c = {});
      if(c[k] == null){ c[k] = 'ld';
        supaFetch('worker_daily?select=id&date_fa=eq.' + encodeURIComponent(t) + '&engineer=eq.' + encodeURIComponent(me) + '&limit=1')
          .then(L => { c[k] = (L || []).length ? 'ok' : 'due'; homeSoon(); }).catch(() => { c[k] = 'ok'; }); }
      return c[k] === 'due';
    }catch(e){ return false; }
  }
  /* یادآوری‌های امروز همین شخص (گزارش ثبت‌نشده، مرخصی، جریمه، پیام…) برای صف خانه؛ هر مورد یک بار، بر اساس عنوان و مقصد */
  function h3Today(){
    const C = [], seen = new Set();
    const me = activeUserName();
    const card = (cls, ic, t, sub, btn, attr) => ({cls, ic, t, sub, btn, attr});
    const push0 = C.push.bind(C);
    C.push = (...a) => { a.forEach(c => { const k = [c.cls, c.t, c.btn, c.attr].join('|'); if(seen.has(k)) return; seen.add(k); push0(c); }); return C.length; };
    { const dF = h3RepDue(me);
      if(dF){ let draft = false;
        try{ const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); draft = !!(d && (d.contractors || []).some(c => c.name || c.activity || c.ostad || c.shagerd)); }catch(e){}
        C.push(card('due', HM_I.crew, 'گزارش روزانه', (draft ? 'پیش‌نویس دارید' : 'ثبت نشده') + ' · ' + esc(faDateLong(dF) || dF), draft ? 'ادامه' : 'ثبت', 'data-hm="crew"')); } }
    if(h3WrkDue(me)) C.push(card('grn', HM_I.wrk, 'گزارش کارگری', 'امروز هنوز ثبت نشده', 'ثبت', 'data-hm="wrk"'));
    try{ const lw = leaveWaiting().length; if(lw) C.push(card('vio', LV_I.plane, 'مرخصی‌ها', toFa(lw) + ' منتظر تأیید شما', 'دیدن', 'data-h3k="leave"')); }catch(e){}
    try{ if(leaveOnDay(todayShamsi(), me)) C.push(card('vio', LV_I.sun, 'مرخصی', 'امروز در مرخصی هستید', '', 'data-h3k="leave"')); }catch(e){}
    try{ const nf = wrkFineApprover() ? (wrkPending || []).filter(isFineAny).length : 0; if(nf) C.push(card('bad', TD_I.warn, 'جریمه‌ها', toFa(nf) + ' منتظر تأیید شما', 'دیدن', 'data-h3k="fine"')); }catch(e){}
    try{ (window.secHomeCards ? window.secHomeCards(card) : []).forEach(c => C.push(c)); }catch(e){}
    try{ (window.ogHomeCards ? window.ogHomeCards(card) : []).forEach(c => C.push(c)); }catch(e){}
    try{ (window.pjTodayCards ? window.pjTodayCards(card) : []).forEach(c => C.unshift(c)); }catch(e){}
    const X = h3Today.ctx || {};
    /* کارهای من، هر گروه فقط یک ردیف با شرح: گذشته از موعد، موعد امروز، اجرایی‌های در جریان */
    try{
      const ttl = r => { const t0 = String(pick(r,T.title) || pick(r.__admRow || r,AD.title) || pick(r.__admRow || r,AD.sName) || '').trim(); return t0.length > 38 ? t0.slice(0, 38) + '…' : t0; };
      const sub = L => esc(ttl(L[0])) + (L.length > 1 ? ' +' + toFa(L.length - 1) : '');
      const mineL = (X.tk && X.tk.mineL) || [], now0 = new Date(); now0.setHours(0,0,0,0);
      const tm = new Date(now0); tm.setDate(tm.getDate() + 1);
      const late = mineL.filter(r => { const d = taskDue(r); return d && d < now0; }).sort((a, b) => taskDue(a) - taskDue(b));
      const tod = mineL.filter(r => { const d = taskDue(r); return d && d >= now0 && d < tm; });
      const used = new Set(late.concat(tod));
      const ex = mineL.filter(r => !used.has(r) && !r.__adm && !r.__admKind && !/فعالیت عمومی|کار اداری/.test(String(pick(r,T.side) || '')));

      if(tod.length) C.push(card('due', HM_I.clock, 'موعد امروز', sub(tod), 'دیدن', 'data-h3k="mine"'));
      if(ex.length) C.push(card('ind', HM_I.task || HM_I.clock, toFa(ex.length) + ' فعالیت اجرایی در جریان', sub(ex), 'دیدن', 'data-h3k="mine"'));
    }catch(e){}
    /* پیام‌های خوانده‌نشده */
    try{ const mk = chatKey(me), U = (allMessages || []).filter(r => pick(r,N.kind) === MSG_KIND && pick(r,N.to) !== PUBLIC_ROOM && chatKey(pick(r,N.to)) === mk && chatKey(pick(r,N.from)) !== mk && pick(r,N.state) !== 'خوانده‌شده');
      if(U.length){ const W = [...new Set(U.map(r => pick(r,N.from)))];
        C.push(card('sky', HM_I.msg, 'پیام‌ها', toFa(U.length) + ' خوانده‌نشده از ' + esc(W.slice(0, 2).join('، ')) + (W.length > 2 ? ' و ' + toFa(W.length - 2) + ' نفر دیگر' : ''), 'خواندن', 'data-h3msg="' + esc(W.length === 1 ? W[0] : '') + '"')); } }catch(e){}
    /* نبض کارگاه برای مدیران: نفرات امروز و گزارش‌دهنده‌هایی که هنوز نفرستاده‌اند */
    try{ 
      if((function(){ try{ return can('home.dash') && can('home.site') && (isAdminUser() || !coScopeMe()); }catch(e){ return false; } })() && X.day && X.day.has){
        const miss = (X.day.req || []).filter(x => !x.ok);
        const dlt = X.day.prevTot ? X.day.tot - X.day.prevTot : 0;
        if(!tabOk('view')) C.push(card('grn', HM_I.people, 'نفرات کارگاه', toFa(X.day.tot) + ' نفر' + (X.dDate && X.dDate !== todayShamsi() ? ' (دیروز)' : '') + ' · ' + toFa(X.day.ctrN) + ' پیمانکار' + (dlt ? ' · ' + (dlt > 0 ? '+' : '−') + toFa(Math.abs(dlt)) : '') + (X.day.issues ? ' · ' + toFa(X.day.issues) + ' مانع' : ''), 'گزارش', 'data-h3rep="daily"'));
        if(miss.length) C.push(card('bad', TD_I.warn, 'گزارش‌دهنده‌ها', toFa(miss.length) + ' نفر نفرستاده: ' + esc(miss.slice(0, 3).map(x => x.n).join('، ')) + (miss.length > 3 ? '…' : ''), 'دیدن', 'data-tmopen="miss"'));
      } }catch(e){}
    return C.slice();
  }
