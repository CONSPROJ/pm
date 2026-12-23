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
    if(pm) new MutationObserver(() => { if(pm.hidden && pm.classList.contains('pg-mode')){ pm.classList.remove('pg-mode'); moCut(pm); } }).observe(pm, {attributes:true, attributeFilter:['hidden']});
    /* صفحهٔ پروفایل: دکمهٔ «‹ بازگشت» (بررسی سبک دوره‌ای؛ ناظر روی class با کدهای قدیمی حلقه می‌ساخت) */
    if(pm) uiSync(() => { try{ const on = !pm.hidden && pm.classList.contains('pg-mode'); if(on && !pm.querySelector('.as-back')) window.pgBackOn(pm); else if(!on && pm.querySelector('.as-back')) window.pgBackOff(pm); }catch(e){} }, 600);
  })();

  /* ====== کاشی‌های بالای خانه — قابل انتخاب، بر پایهٔ اجازه‌ها، جدا برای هر پروژه ======
     هر کاشی شرط دیدن خودش را دارد (can)؛ پیش‌فرض بر پایهٔ نقش (مسئول HSE کاشی ایمنی را می‌بیند). */
  const HT_ALL = [['rep', 'گزارش امروز من'], ['mine', 'کار باز من'], ['sent', 'ارسالی‌های من'], ['trn', 'ترانسمیتال منتظر تأیید'], ['late', 'عقب از موعد'], ['soon', 'موعد این هفته'], ['appr', 'منتظر تأیید من'], ['ppl', 'نفرات کارگاه'], ['act', 'فعالیت باز'], ['docs', 'سند در جریان'], ['prc', 'خرید باز'], ['hse', 'ایمنی (HSE)'], ['fine', 'جریمه‌های ایمنی']];
  const htPk = () => { let id = ''; try{ id = pjHdrId(); }catch(e){} return 'siteLogM.heroT.v1:' + (id || 'x') + ':' + nameKey(activeUserName() || ''); };
  function htOk(k){
    const G = window.hmG || {};
    if(k === 'ppl') return !!(G.site && G.site());
    if(k === 'act') return !!(G.tasks && G.tasks());
    if(k === 'docs') return !!(G.docs && G.docs());
    if(k === 'prc') return hmCan('write.prc');
    if(k === 'trn') return !!window.ibTrPending;
    if(k === 'rep') return h3RepOk(activeUserName());
    if(k === 'hse' || k === 'fine') return !!window.hseHomeStat && (function(){ try{ return canAny('write.hse', 'hse.notify', 'rep.hse'); }catch(e){ return false; } })();
    return true;
  }
  function htDef(mobile){
    const hseMe = (function(){ try{ return can('write.hse'); }catch(e){ return false; } })() && htOk('hse');
    /* دسکتاپ: «عقب از موعد» داخل «کار باز من»؛ ترانسمیتال به‌جای نوار جدا ته خانه */
    /* دسکتاپ (طرح «کارهای امروز من»): گزارش امروز، منتظر تأیید، عقب از موعد، موعد هفته، ارسالی‌ها — هر کاشی همان زبانهٔ صف پایینش را باز می‌کند */
    const D = mobile ? ['mine', 'late', htOk('ppl') ? 'ppl' : 'soon', 'appr'] : [htOk('rep') ? 'rep' : 'mine', 'appr', 'late', 'soon', 'sent'];
    if(hseMe) D.splice(mobile ? 2 : 3, 1, 'hse');
    return D;
  }
  function htSel(mobile){
    let L = null; try{ L = JSON.parse(localStorage.getItem(htPk()) || 'null'); }catch(e){}
    const A = (Array.isArray(L) && L.length ? L : htDef(mobile)).filter(htOk);
    return A.slice(0, mobile ? 4 : 5);
  }
  /* داده و برچسب هر کاشی: {v, l, sub, hot, attr, ic} */
  function htData(k, c){
    const {tk, day, dDate, adm, prc, AP} = c, dots = '<i class="hm-dots"></i>', t0 = todayShamsi();
    if(k === 'mine'){ const lt = tk && tk.mineLate && c.sel && c.sel.indexOf('late') === -1 ? tk.mineLate : 0;
      const pb = tk && tk.mine ? '<span class="hz-pb" aria-hidden="true"><i style="width:' + Math.min(100, (tk.mine - (tk.mineLate || 0)) / tk.mine * 100).toFixed(1) + '%"></i><i class="l" style="width:' + Math.min(100, (tk.mineLate || 0) / tk.mine * 100).toFixed(1) + '%"></i></span>' : '';
      return {v: tk ? tk.mine : dots, l: 'کار باز من', sub: tk ? pb + (lt ? '<i class="dn">' + toFa(lt) + ' عقب از موعد</i><i class="ok">&nbsp;· ' + toFa(Math.max(0, tk.mine - lt)) + ' در موعد</i>' : tk.mine ? 'در کارتابل' : 'کاری باز نیست') : '', attr: 'data-h3k="mine"', hot: lt, ic: 'task'}; }
    if(k === 'trn'){ const T = window.ibTrPending ? window.ibTrPending() : [], nd = T.reduce((a, o) => a + ((o.docs || []).length || 1), 0);
      return {v: T.length, l: 'ترانسمیتال منتظر تأیید', sub: T.length ? toFa(nd) + ' مدرک طراحی' : 'چیزی در صف نیست', attr: 'data-ibtrq="1"', warn: T.length, ic: 'doc'}; }
    if(k === 'rep'){ const me = activeUserName(), R = h3RepState(me);
      return {v: R.st === 'ok' ? 'ثبت شد' : R.st === 'due' ? 'ثبت نشده' : 'هنوز نه', l: 'گزارش امروز من', sub: R.st === 'ok' ? 'برای ' + esc(faDateLong(R.d) || toFa(R.d)) : R.st === 'due' ? esc(faDateLong(R.d) || toFa(R.d)) : 'تا ساعت ثبت گزارش', attr: R.st === 'ok' ? 'data-h3k="rep"' : 'data-hm="crew"', hot: R.st === 'due', due: R.st === 'due', ok: R.st === 'ok', ic: 'crew'}; }
    if(k === 'sent'){ const n = tqSentN(tk); return {v: tk ? n : dots, l: 'ارسالی‌های من', sub: n ? 'در بررسی دیگران' : 'چیزی در صف دیگران نیست', attr: 'data-tqt="sent"', ic: 'doc'}; }
    if(k === 'late') return {v: tk ? tk.mineLate : dots, l: 'عقب از موعد', sub: tk ? (tk.mineLate ? 'نیاز به اقدام' : 'همه در موعد') : '', attr: 'data-h3k="mine"', hot: tk && tk.mineLate, ic: 'clock'};
    if(k === 'soon') return {v: tk ? (tk.mineSoon || 0) : dots, l: 'موعد این هفته', sub: 'تا هفت روز آینده', attr: 'data-h3k="mine"', ic: 'cal'};
    if(k === 'appr') return {v: AP.n, l: c.mobile ? 'منتظر تأیید' : 'منتظر تأیید من', sub: AP.n ? AP.sub : 'چیزی منتظر نیست', attr: 'data-apvopen="1"', hot: AP.n, warn: AP.n, ic: 'ok'};
    if(k === 'ppl') return {v: day && day.has ? day.tot : (day ? '—' : dots), l: 'نفر ' + (dDate && dDate !== t0 ? 'دیروز' : 'امروز'), sub: day && day.ctrN ? toFa(day.ctrN) + ' پیمانکار' : (day ? 'گزارشی نیست' : ''), attr: 'data-hmday="' + esc(dDate || '') + '"', ic: 'people'};
    if(k === 'act') return {v: tk ? tk.open : dots, l: 'فعالیت باز', sub: tk ? (tk.late ? '<i class="dn">' + toFa(tk.late) + ' عقب از موعد</i>' : 'همه در موعد') : '', attr: 'data-hm="tasks"', hot: tk && tk.late, ic: 'task'};
    if(k === 'docs'){ let n = 0, hot = 0; if(adm) Object.keys(adm).forEach(x => { n += adm[x].n; hot += adm[x].hot; }); const ld = (adminAll || []).length;
      return {v: ld ? n : dots, l: 'سند در جریان', sub: ld ? (hot ? '<i class="dn">' + toFa(hot) + ' بحرانی</i>' : 'بدون مورد بحرانی') : '', attr: 'data-hm="admin"', hot, ic: 'doc'}; }
    if(k === 'prc') return {v: prc ? prc.open : dots, l: 'خرید باز', sub: prc && prc.hot ? '<i class="dn">' + toFa(prc.hot) + ' بحرانی</i>' : (prc && !prc.open ? 'خرید بازی نیست' : 'درخواست‌های جاری'), attr: 'data-hm="prcList"', hot: prc && prc.hot, ic: 'prc'};
    if(k === 'hse' || k === 'fine'){ const H = window.hseHomeStat ? window.hseHomeStat() : null, ok = H && H.ld;
      /* همهٔ رخدادهای ایمنی این ماه (حادثه، شبه‌حادثه، رفتار و شرایط ناایمن)، نه فقط حادثه — پیش‌تر رفتار ناایمن صفر نشان داده می‌شد */
      if(k === 'hse') return {v: ok ? (H.ev || 0) : dots, l: 'رخداد ایمنی این ماه', sub: ok ? ([H.inc ? toFa(H.inc) + ' حادثه' : '', H.uns ? toFa(H.uns) + ' ناایمن' : '', H.near ? toFa(H.near) + ' شبه‌حادثه' : ''].filter(Boolean).join(' · ') || (H.open ? '' : 'بدون رخداد')) + (H.open ? ((H.inc || H.uns || H.near) ? ' · ' : '') + (H.late ? '<i class="dn">' + toFa(H.open) + ' اقدام باز · ' + toFa(H.late) + ' دیرکرد</i>' : toFa(H.open) + ' اقدام باز') : '') : '', attr: 'data-hsego="1"', hot: ok && (H.inc || H.late), ic: 'shield'};
      return {v: ok ? H.fineN : dots, l: 'جریمهٔ این ماه', sub: ok ? (H.amt ? toFa(H.amt.toLocaleString('en-US')) + ' تومان' : 'بدون مبلغ') : '', attr: 'data-hsego="1"', ic: 'shield'}; }
    return null;
  }
  window.heroPick = function(){
    const mobile = !(window.matchMedia && matchMedia('(min-width:1180px)').matches), mx = mobile ? 4 : 5;
    let sel = htSel(mobile);
    const m = fxModal('heroPickM', 'کاشی‌های بالای خانه', 'تا ' + toFa(mx) + ' کاشی برای ' + (mobile ? 'گوشی' : 'رایانه') + ' انتخاب کنید؛ فقط کاشی‌هایی که اجازه‌اش را دارید دیده می‌شوند. برای همین پروژه ذخیره می‌شود.');
    const B = m.querySelector('.fx-bd');
    const paint = () => { uiView(B, '<section class="dsh-g">' + HT_ALL.filter(([k]) => htOk(k)).map(([k, t]) => { const i = sel.indexOf(k);
        return '<label class="dsh-r' + (i !== -1 ? ' on' : '') + '"><span>' + (i !== -1 ? '<em class="ht-n">' + toFa(i + 1) + '</em>' : '') + t + '</span><input type="checkbox" data-htk="' + k + '"' + (i !== -1 ? ' checked' : '') + (i === -1 && sel.length >= mx ? ' disabled' : '') + '><i class="dsh-sw" aria-hidden="true"></i></label>'; }).join('') + '</section>'
      + '<div class="dsh-f"><button type="button" class="mini" data-htreset="1">پیش‌فرض نقش من</button><span><button type="button" class="mini go" data-htsave="1">ذخیره</button></span></div>'); };
    paint();
    B.onchange = e => { const c = e.target.closest('[data-htk]'); if(!c) return; const k = c.dataset.htk; sel = c.checked ? sel.concat([k]).slice(0, mx) : sel.filter(x => x !== k); paint(); };
    B.onclick = e => {
      if(e.target.closest('[data-htreset]')){ try{ localStorage.removeItem(htPk()); }catch(er){} m.remove(); try{ homeSoon(); }catch(er){} return; }
      if(e.target.closest('[data-htsave]')){ if(!sel.length){ try{ shrToast('دست‌کم یک کاشی انتخاب کنید'); }catch(er){} return; } try{ localStorage.setItem(htPk(), JSON.stringify(sel)); }catch(er){} m.remove(); try{ homeSoon(); }catch(er){} try{ shrToast('کاشی‌های خانه ذخیره شد'); }catch(er){} }
    };
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-heropick]'); if(b){ e.preventDefault(); e.stopPropagation(); window.heroPick(); return; }
    const h = e.target.closest && e.target.closest('[data-hsego]'); if(h){ e.preventDefault(); e.stopPropagation(); window.hseGoRep && window.hseGoRep(); } }, true);
  const HT_CFG_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>';
  /* ====== خانهٔ گوشی v5: یک قاب آرام — سلام و تاریخ، پروژه، چهار عدد کلیدی، و فقط فوری‌ترین کار ====== */
  function h5Hero(work, tk, day, dDate, adm){
    const AP = (function(){ try{ return window.apvHome ? window.apvHome(3) : {n: 0, html: ''}; }catch(e){ return {n: 0, html: ''}; } })();
    const me = activeUserName(); let nm = ''; try{ nm = welcomeName() || me; }catch(e){ nm = me; }
    const h = new Date().getHours(), dayT = h >= 5 && h < 18;
    let lw = 0, nf = 0; try{ lw = leaveWaiting().length; }catch(e){} try{ nf = wrkFineApprover() ? (wrkPending || []).filter(isFineAny).length : 0; }catch(e){}
    const go = '<i class="h5-fgo">' + HM_I.go + '</i>';
    let fx = '';
    if(lw + nf) fx = '<button type="button" class="h5-f warn" data-h3k="' + (nf ? 'fine' : 'leave') + '"><b>' + [nf ? toFa(nf) + ' جریمه' : '', lw ? toFa(lw) + ' مرخصی' : ''].filter(Boolean).join(' و ') + ' منتظر تأیید شماست</b>' + go + '</button>';
    else if(h3RepDue(me)) fx = '<button type="button" class="h5-f warn" data-hm="crew"><b>گزارش روزانهٔ شما هنوز ثبت نشده</b>' + go + '</button>';
    const t = todayShamsi(), pp = faParts(t); let wd = ''; try{ wd = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'][new Date().getDay()]; }catch(e){}
    let pj = {}, pjN = 0, pgA = null; try{ pj = pjCur() || {}; pjN = pjMine().length; }catch(e){}
    try{ const S0 = pgSkills(); if(S0.length) pgA = Math.round(S0.reduce((a, x) => a + pgSkillPct(x), 0) / S0.length); }catch(e){}
    const K = [];
    const k = (v, l, cls, attr) => K.push('<button type="button" class="h5-k' + (cls ? ' ' + cls : '') + '" ' + attr + '>' + (typeof v === 'number' ? '<b data-cnt="' + v + '">' + toFa(v) + '</b>' : '<b>' + v + '</b>') + '<span>' + l + '</span></button>');
    /* کاشی‌ها از چیدمان خود نفر (یا پیش‌فرض نقشش) */
    { const sel = htSel(true), ctx = {tk, day, dDate, adm, prc: hmCan('write.prc') ? (function(){ try{ return homePrcStats(); }catch(e){ return null; } })() : null, AP, mobile: true};
      /* پیش‌فرض قدیمی: اگر چیزی منتظر تأیید نیست، به‌جایش فعالیت باز */
      sel.forEach(key => { let kk = key; if(kk === 'appr' && !AP.n && !(function(){ try{ return localStorage.getItem(htPk()); }catch(e){ return null; } })() && window.hmG.tasks()) kk = 'act';
        const d = htData(kk, ctx); if(!d) return; k(d.v, d.l, d.warn ? 'warn' : d.hot ? 'bad' : '', d.attr); }); }
    let h5ph = '', h5c = ''; try{ const HP = h3HeroPick(pj); h5ph = HP ? HP.h : ''; h5c = h3HeroCap(HP, 'h5-cap'); }catch(e){}
    return '<section class="h5 h3-a' + (h5ph ? ' h5-photo' : '') + '" style="--i:0;--h:' + pjHue(PJ.cur) + '">' + (h5ph ? '<div class="h5-ph" aria-hidden="true">' + h5ph + '</div>' : '')
      + '<div class="h5-top"><button type="button" class="h5-cfg" data-heropick="1" title="چیدمان کاشی‌های بالا" aria-label="چیدمان کاشی‌های بالا">' + HT_CFG_I + '</button><div class="h5-hi"><small>' + (dayT ? HM_I.sun : HM_I.moon) + (pp ? wd + ' ' + toFa(pp[2]) + ' ' + FA_MONTHS[pp[1] - 1] : '') + '</small><h2><button type="button" class="h5-pjt" data-pjopen="1" title="معرفی پروژه">' + esc(((function(){ try{ return pjCur(); }catch(e){ return null; } })() || {}).name || 'خانه') + '</button></h2></div>' + (window.wxHeroHtml ? window.wxHeroHtml() : wxChipHtml()) + '</div>'
      + '<button type="button" class="h5-pj" data-pjopen="1"><span class="h5-pc">' + pjCoverHtml(pj, 'h5-pcv') + '</span><span class="h5-pt"><b>' + esc(pj.name || 'پروژه') + '</b><small>' + esc([pj.status || '', pjN > 1 ? toFa(pjN) + ' پروژه' : ''].filter(Boolean).join(' · ') || 'پروژهٔ فعال') + '</small></span>'
      +   (pgA != null ? '<span class="h5-pg"><i style="width:' + pgA + '%"></i></span><em>' + toFa(pgA) + '٪</em>' : '') + '<span class="h5-pch">' + PJ_I.go.replace('M15 6l-6 6 6 6', 'M6 9l6 6 6-6') + '</span></button>'
      + h5c + '<div class="h5-ks n' + K.length + '">' + K.join('') + '</div>'
      /* با صف «کارهای امروز من» در چیدمان، هشدار و کارتابل تأیید همان‌جا با دکمهٔ اقدام می‌آیند و اینجا تکرار نمی‌شوند */
      + (tqCtx.on ? '' : fx + AP.html) + '</section>';
  }
  /* کار امروز: گزارش روزانه / کارگری، مرخصی و جریمهٔ منتظر — فقط آنچه واقعاً کار دارد */
  /* ====== تیم من ======
     هر مدیر یک نگاه کلی به زیرمجموعه‌اش در چارت (یا کل پروژه با team.all): گزارش امروز، مرخصی، کارهای باز و عقب‌افتاده،
     درصد انجام و آخرین گزارش هر نفر. با لمس هر ردیف پروندهٔ همان شخص باز می‌شود. */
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
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.hdb-team [data-tmp]'); if(!t) return; e.preventDefault(); try{ openProfile(t.dataset.tmp); }catch(er){} });
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-tmopen]'); if(!t) return; e.preventDefault(); e.stopPropagation(); window.teamOpen(t.dataset.tmopen || ''); }, true);
  window.teamOpen = function(f){
    const me = activeUserName(), R = teamRows(me);
    const REP = {ok: ['ok', 'گزارش امروز ثبت شد'], no: ['bad', 'گزارش امروز ثبت نشده'], lv: ['vio', 'در مرخصی'], ex: ['mut', 'امروز معاف'], na: ['mut', 'گزارش روزانه ندارد']};
    const sent = R.filter(x => x.rep === 'ok').length, need = R.filter(x => x.rep === 'ok' || x.rep === 'no').length, lateT = R.reduce((a, x) => a + x.late, 0);
    let all = false; try{ all = !!can('team.all'); }catch(e){}
    const row = x => { const pct = x.all ? Math.round(x.done / x.all * 100) : null, r = REP[x.rep];
      return '<button type="button" class="tm-r" data-tmp="' + esc(x.n) + '">' + avatarHtml(x.n, 'tm-av', true)
        + '<span class="tm-n"><b>' + esc(x.n) + '</b><small>' + esc(x.rl || '—') + '</small></span>'
        + '<span class="tm-st ' + r[0] + '">' + r[1] + '</span>'
        + '<span class="tm-k"><i><b>' + toFa(x.open) + '</b>باز</i><i class="' + (x.late ? 'bad' : '') + '"><b>' + toFa(x.late) + '</b>دیرکرد</i><i><b>' + (pct == null ? '—' : toFa(pct) + '٪') + '</b>انجام</i></span>'
        + '<span class="tm-l">' + (x.last ? 'آخرین گزارش ' + esc(faDateLong(x.last) || x.last) : x.rep === 'na' ? '' : 'گزارشی در دو هفتهٔ اخیر نیست') + '</span></button>'; };
    const list = f === 'miss' ? R.filter(x => x.rep === 'no') : R;
    const body = '<div class="tm-sum"><span><b>' + toFa(R.length) + '</b>نفر</span><span class="' + (need - sent ? 'bad' : 'ok') + '"><b>' + toFa(sent) + ' از ' + toFa(need) + '</b>گزارش امروز</span><span class="' + (lateT ? 'bad' : '') + '"><b>' + toFa(lateT) + '</b>کار عقب از موعد</span></div>'
      + (f === 'miss' ? '<div class="tm-f"><span>فقط کسانی که امروز گزارش نداده‌اند</span><button type="button" class="mini" data-tmall>همه</button></div>' : '')
      + (list.length ? '<div class="tm-l2">' + list.map(row).join('') + '</div>' : '<div class="arc-none"><b>' + (R.length ? 'همه گزارش داده‌اند' : 'زیرمجموعه‌ای در چارت ندارید') + '</b><small>' + (R.length ? '' : 'افراد زیرمجموعه از «چارت سازمانی» تعیین می‌شوند.') + '</small></div>');
    const m = fxModal('tmM', all ? 'تیم پروژه' : 'تیم من', all ? 'همهٔ افراد پروژه' : 'افراد زیرمجموعهٔ شما در چارت سازمانی', body, true);
    m.addEventListener('click', e => { const p = e.target.closest('[data-tmp]'); if(p){ try{ openProfile(p.dataset.tmp); }catch(err){} return; }
      if(e.target.closest('[data-tmall]')) window.teamOpen(); });
  };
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
  function h3Today(){
    const C = [], seen = new Set();
    const me = activeUserName();
    /* هر کارت ساختارش را هم نگه می‌دارد تا صف «کارهای امروز من» همان موارد را بی‌تکرار بخواند */
    const CM = new Map();
    const card = (cls, ic, t, sub, btn, attr) => { const h = '<button type="button" class="h3-td ' + cls + '" ' + attr + '><span class="h3-tdi">' + ic + '</span>'
      + '<span class="h3-tdx"><b>' + t + '</b><small>' + sub + '</small></span>' + (btn ? '<span class="h3-tdb">' + btn + '</span>' : '') + '</button>'; CM.set(h, {cls, ic, t, sub, btn, attr}); return h; };
    /* بدون تکرار: هر کارت یک بار (بر اساس عنوان و مقصد) */
    const push0 = C.push.bind(C);
    C.push = (...a) => { a.forEach(h => { const k = String(h).replace(/<small>.*?<\/small>/, ''); if(seen.has(k)) return; seen.add(k); push0(h); }); return C.length; };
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
      const sub = L => esc(ttl(L[0])) + (L.length > 1 ? ' <i class="h3-tdn">+' + toFa(L.length - 1) + '</i>' : '');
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
    h3Today.rows = C;
    h3Today.items = C.map(h => CM.get(h)).filter(Boolean);
    return C.length ? '<section class="h3-sec h3-a" style="--i:1"><div class="h3-tds">' + C.join('') + '</div></section>' : '';
  }
  /* دسترسی سریع: کارهایی که هر کس بیشتر انجام می‌دهد، با توضیح کوتاه؛
     از همان فهرست «+» ساخته می‌شود تا با دسترسی هر نفر یکی باشد */
  let homeQuickList = [];
  function h3Quick(){
    let L = []; try{ L = homeAddList().filter(x => !x.small && !/List$/.test(x.k || '') && x.k !== 'whOut' && x.k !== 'qcIr'); }catch(e){}
    const W = {crew:['ثبت تازه +','گزارش پیمانکاری'], wrk:['ثبت تازه +','گزارش کارگری'], hse:['ثبت تازه +','گزارش HSE'], prc:['ثبت تازه +','گزارش تدارکات','درخواست تازه'],
      whIn:['ثبت تازه +','انبار','رسید کالا'], whAsk:['ثبت تازه +','انبار','درخواست کالا'], qcNew:['ثبت تازه +','کنترل کیفیت','درخواست تازه'],
      coNew:['ثبت تازه +','تغییرات و ادعاها','ثبت تازه'], mcLog:['ثبت تازه +','ماشین‌آلات','کارکرد'], task:['میز کار','افزودن فعالیت']};
    L.forEach(x => { x.w = W[x.k] || ['ثبت تازه +', x.g]; });
    const nav = [];
    if(tabOk('tasks')) nav.push({k:'nTasks', t:'لیست فعالیت‌ها', s:'کارهای ابلاغ‌شده، موانع و پیشرفت', ic:'task', c:'hc-ind', w:['نوار پایین','میز کار'], run: () => switchTab('tasks')});
    if(tabOk('admin')) nav.push({k:'nDocs', t:'اسناد و دفتر فنی', s:'صورت وضعیت، قرارداد، نامه، آرشیو و گالری', ic:'doc', c:'hc-vio', w:['نوار پایین','اسناد'], run: () => switchTab('admin')});
    if(tabOk('view')) nav.push({k:'nRep', t:'گزارش‌ها', s:'روزانه، مالی، کنترل پروژه، بودجه و انبار', ic:'chart', c:'hc-grn', w:['نوار پایین','گزارش‌ها'], run: () => switchTab('view')});
    nav.push({k:'nFind', t:'جست‌وجو', s:'هر سند، شخص یا پیمانکار را پیدا کنید', ic:'search', c:'hc-teal', w:['بالای صفحه','ذره‌بین'], run: () => { const b = document.getElementById('spBtn'); if(b) b.click(); }});
    nav.push({k:'nHelp', t:'راهنمای کامل سامانه', s:'هر بخش چه کاری می‌کند و قدم‌به‌قدم چطور', ic:'help', c:'hc-amb', w:['دسترسی سریع','راهنما'], run: () => helpOpen()});
    homeQuickList = L.slice(0, 10).concat(nav);
    if(!homeQuickList.length) return '';
    let open = false; try{ open = localStorage.getItem('siteLogM.hq.open') === '1'; }catch(e){}
    /* فقط چند کار اصلی پیدا؛ بقیه و موضوع‌های راهنما با جست‌وجو */
    const top = new Set(L.slice(0, 4).map(x => x.k).concat(['nHelp']));
    let H = []; try{ H = HELP(); }catch(e){}
    const row = (x, i) => '<button type="button" class="h3-qr ' + (x.c || 'hc-sky') + (top.has(x.k) ? '' : ' x') + '" data-h3q="' + i + '" data-qs="' + esc([x.t, x.s, (x.w || []).join(' ')].join(' ')) + '">'
      + '<span class="h3-qi">' + (HM_I[x.ic] || HM_I.plus) + '</span><span class="h3-qx"><b>' + esc(x.t) + '</b><span class="h3-qp">' + (x.w || []).map(p => '<i>' + esc(p) + '</i>').join('<u>' + HM_I.go + '</u>') + '</span></span>'
      + '<span class="h3-qg">' + HM_I.go + '</span></button>';
    return '<section class="h3-sec h3-q h3-a' + (open ? ' open' : '') + '" style="--i:1.5">'
      + '<button type="button" class="h3-qh" data-h3qt="1" aria-expanded="' + open + '"><span class="h3-qhi">' + HM_I.compass + '</span>'
      +   '<span class="h3-qht"><b>دسترسی سریع</b><small>کجا چه کاری؟ جست‌وجو کنید یا یکی را بزنید</small></span>'
      +   '<span class="h3-qhc">' + HM_I.go + '</span></button>'
      + '<div class="h3-qw"><div class="h3-qin">'
      +   '<label class="h3-qsrch">' + HM_I.search + '<input type="search" data-h3qs placeholder="دنبال چه کاری هستید؟ مثلاً حواله، مرخصی، NCR…" autocomplete="off"></label>'
      +   '<div class="h3-qrs">' + homeQuickList.map(row).join('')
      +     H.map(x => '<button type="button" class="h3-qr hlp x ' + x.c + '" data-h3help="' + x.k + '" data-qs="' + esc([x.t, x.s, x.steps.join(' ')].join(' ')) + '"><span class="h3-qi">' + HM_I.help + '</span><span class="h3-qx"><b>راهنما: ' + esc(x.t) + '</b><span class="h3-qp"><i>' + esc(x.s) + '</i></span></span><span class="h3-qg">' + HM_I.go + '</span></button>').join('')
      +     '<div class="h3-qnone" hidden>چیزی پیدا نشد؛ «راهنمای کامل» را ببینید.</div>'
      +   '</div>'
      +   '<button type="button" class="h3-qmore" data-h3qmore="1">همهٔ کارها <em>' + toFa(homeQuickList.length) + '</em></button>'
      + '</div></div></section>';
  }
