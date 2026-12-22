  /* ====== کارهای امروز من (یک صف یکتا زیر هیروی خانه) ======
     همه از منابع واقعی و بی‌تکرار: کارت‌های امروز (گزارش روزانه و کارگری، پیام، دعوت، گزارش‌دهنده‌ها)، کارتابل تأیید،
     مکاتبات و ترانسمیتال‌های منتظر من، کارهای عقب از موعد و موعد این هفته (همان شمار کاشی‌ها)، پیگیری‌های سپرده به من،
     و ارسالی‌های خودم که در بررسی دیگران است. دو نما: فهرست (مرتب بر اساس فوریت یا موعد) و کانبان چهارستونه؛
     هر ردیف یک دکمهٔ اقدام مستقیم دارد. ابزارهای قبلی کارت کارتابل (پیگیری‌های پروژه، گزارش‌گیری، میان‌برها) زبانهٔ همین قاب‌اند. */
  let homeMineList = [];
  /* کارگاه و بخش‌های پروژه: در مرحلهٔ طراحی یا با خاموش بودن بخش، نشانه‌های اجرایی خانه نمی‌آیند */
  const hmSite = () => { try{ return window.pjSiteOn ? window.pjSiteOn() : true; }catch(e){ return true; } };
  const hmMod = k => { try{ return !(window.modIsOff && window.modIsOff(k)); }catch(e){ return true; } };
  const H3_RKP = {daily:'rep.time', admin:'rep.adm', dcc:'rep.adm', hr:'rep.hr', crew:'rep.crew', prc:'rep.prc', pc:'rep.pc', wh:'rep.wh', qc:'rep.qc', mc:'rep.mc', cf:'rep.cf', intro:'rep.intro', org:'rep.intro'};
  /* چهار ستون کانبان؛ زبانه‌های قدیمی (کاشی‌های گوشی و پیوندها) به ستون خودشان می‌رسند */
  const TQ_LANES = [['act', 'اقدام من', 'تأیید، ثبت و پاسخ'], ['due', 'موعدها', 'عقب‌افتاده و این هفته'], ['fol', 'پیگیری‌ها', 'سپرده به من'], ['wait', 'منتظر دیگران', 'ارسالی‌های من']];
  /* زبانه‌های ایمنی و تدارکات فقط با دسترسی همان بخش؛ هر کس زبانه‌های دیدنی کنار «کارهای امروز من» را خودش انتخاب می‌کند (روی همین دستگاه) */
  const tqTabOk = k => k === 'hse' ? hmSite() && (hmCan('write.hse') || hmCan('rep.hse')) : k === 'prc' ? hmCan('write.prc') : true;
  const TQ_TB_K = () => 'siteLogM.tqTabs.v1.' + nameKey(activeUserName() || '');
  const tqTabOff = () => { try{ return new Set(JSON.parse(localStorage.getItem(TQ_TB_K()) || '[]')); }catch(e){ return new Set(); } };
  const TQ_LANE_OF = {all: 'act', apv: 'act', late: 'due', soon: 'due', fol: 'fol', sent: 'wait'};
  const TQ_COL_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';
  const TQ_KB_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/></svg>';
  /* tab: «kb» (کانبان کارها) یا یکی از ابزارها؛ more: ستون‌های بازشده */
  const tqSt = {tab: 'kb', more: {}, cat: {}, cfg: false};
  /* زمینهٔ هر بار ساختن خانه (homeRender پر می‌کند): گروه‌ها، آمار کارها، و اینکه صف در چیدمان هست یا نه */
  const tqCtx = {G: null, tk: null, I: null, on: false, body: ''};
  let tqGo = [];
  const tqSentN = tk => ((tk && tk.waitL) ? tk.waitL.length : 0) + ((window.ibTqRows ? window.ibTqRows().mine : []).length);
  function tqOpenRow(r){ const k = r.__admKind || 'task', id = String(pick(r,T.id) || r.__admId || ''); if(!id) return;
    let ok = false; try{ ok = window.deckOpenAt && window.deckOpenAt(k, id); }catch(e){}
    if(!ok){ try{ pushNavBack('خانه', () => switchTab('home')); }catch(e){} gotoAdminItem(k, id); } }
  function tqOpenWork(x){
    if(x.goto && x.goto.id){ try{ pushNavBack('خانه', () => switchTab('home')); }catch(e){} gotoAdminItem(x.goto.kind, x.goto.id, x.goto.who); return; }
    openDeck(); }
  const cctAddV0 = r => { try{ return r.__admKind === 'contract' ? cctAddV(r.__admRow) : 0; }catch(e){ return 0; } };
  function tqItems(G, tk){
    const I = [], mk = nameKey(activeUserName()), now0 = new Date(); now0.setHours(0, 0, 0, 0);
    const ttl = r => { const t0 = String(pick(r,T.title) || '').trim(); return t0 || 'بدون عنوان'; };
    const kindL = r => (r.__admKind && KIND_LABEL[r.__admKind]) || (function(){ try{ return taskGroupOf(r) || ''; }catch(e){ return ''; } })() || 'فعالیت';
    const kindI = r => (r.__admKind && typeof KIND_ICON !== 'undefined' && KIND_ICON[r.__admKind]) || HM_I.task || HM_I.clock;
    /* موعد کوتاه («۲۶ آذر»)؛ سال فقط وقتی سال جاری نیست، تا در سر کارت بریده نشود */
    const durS = d => faDur(d).split(' و ')[0];   /* «۱۱ ماه» نه «۱۱ ماه و ۱۵ روز»: نشان کارت کوتاه می‌ماند */
    const dueS = d => { try{ const p = faParts(normDate(d)), t = faParts(todayShamsi()); return toFa(p[2]) + ' ' + FA_MONTHS[p[1] - 1] + (p[0] !== t[0] ? ' ' + toFa(p[0]) : ''); }catch(e){ return toFa(d); } };
    let AG = []; try{ AG = apvItems(); }catch(e){}
    const apvK = new Set(AG.map(g => g.k));
    /* ۱) کارت‌های امروز؛ موعدها و تأییدها از منبع خودشان می‌آیند و اینجا تکرار نمی‌شوند */
    try{ h3Today(); }catch(e){}
    (h3Today.items || []).forEach(c => {
      if(/data-h3k="mine"/.test(c.attr)) return;
      if(c.btn && /data-h3k="(leave|fine)"/.test(c.attr) && apvK.has(RegExp.$1)) return;
      const need = /^(due|bad|vio|grn)$/.test(c.cls), red = c.cls === 'due' || c.cls === 'bad';
      I.push({lane: 'act', ct: 'امروز', tab: '', ic: c.ic, tone: red ? 'red' : c.cls === 'vio' ? 'vio' : c.cls === 'grn' ? 'grn' : 'sky', t: c.t, sub: c.sub,
        chip: red ? {t: 'امروز', c: 'bad'} : null, btn: c.btn ? {t: c.btn === 'ثبت' && /data-hm="(crew|wrk)"/.test(c.attr) ? 'ثبت گزارش' : c.btn, p: red} : null, attr: c.attr, u: red ? 100 : need ? 70 : 40, dt: 0});
    });
    /* ۲) کارتابل تأیید (اسناد، جریمه، مرخصی، مجوز کار، ورود مصالح، چارت، انبار…) */
    AG.forEach(g => g.rows.forEach(r => I.push({lane: 'act', ct: g.t, tab: 'apv', ic: g.ic || HM_I.doc, tone: r.hot ? 'red' : 'sky', t: esc(r.t), sub: esc(g.t), who: r.w || '', pp: {l: 'از', n: r.w || ''},
      chip: r.s ? {t: esc(r.s), c: r.hot ? 'bad' : 'warn'} : null, btn: {t: 'بررسی و تأیید', p: true}, go: r.go, u: 80 + Math.min(15, r.d || 0) + (r.hot ? 5 : 0), dt: -(r.d || 0)})));
    /* ۳) مکاتبات و ترانسمیتال‌های منتظر من */
    const IB = window.ibTqRows ? window.ibTqRows() : {inn: [], mine: []};
    IB.inn.forEach(o => I.push({lane: 'act', ct: 'مکاتبات', tab: 'apv', ic: HM_I.doc, tone: o.d > 7 ? 'red' : 'sky', t: esc(o.t), sub: esc([o.k, o.party].filter(Boolean).join(' · ')), who: o.by, pp: {l: 'از', n: o.by || ''},
      chip: {t: o.d ? durS(o.d) + ' منتظر' : 'تازه', c: o.d > 7 ? 'bad' : o.d ? 'warn' : 'mut'}, btn: {t: 'بررسی', p: false}, go: () => window.ibTrOpen(o.id), u: 75 + Math.min(15, o.d), dt: -o.d}));
    /* ۴) کارهای باز من: عقب از موعد و موعد تا هفت روز (همان تعریف کاشی‌های بالا) */
    const used = new Set();
    ((tk && tk.mineL) || []).forEach(r => { const d = taskDue(r); if(!d) return; const dd = Math.round((d - now0) / 864e5); if(dd > 7) return;
      used.add(String(pick(r,T.id) || r.__admId || ''));
      const late = dd < 0, du = pick(r,T.due), m2 = String(pick(r,T.m2) || '').trim();
      I.push({lane: 'due', tab: late ? 'late' : 'soon', ic: kindI(r), tone: late ? 'red' : dd <= 1 ? 'amb' : 'ind', t: esc(ttl(r)),
        sub: esc(String(kindL(r)).replace('صورتجلسه', 'جلسه') + ' · ' + dueS(du)), who: m2 && nameKey(m2) !== mk ? m2 : '', pp: {l: 'با', n: m2 && nameKey(m2) !== mk ? m2 : ''},
        chip: {t: late ? durS(-dd) + ' عقب' : dd === 0 ? 'موعد امروز' : dd === 1 ? 'موعد فردا' : toFa(dd) + ' روز مانده', c: late ? 'bad' : dd <= 1 ? 'warn' : 'mut'},
        btn: {t: 'باز کردن', p: false}, go: () => tqOpenRow(r), row: r, u: late ? 60 + Math.min(20, -dd) : 50 - dd * 3, dt: dd}); });
    /* ۴ب) ۸۸۸: بندهای صورتجلسهٔ زیرمجموعه، عقب یا نزدیک موعد؛ بند هم‌متن و هم‌مسئول در چند جلسه یک بار (قدیمی‌ترین موعد) */
    { const S1 = new Set(I.filter(x => x.lane === 'due').map(x => String(x.t)));
      ((tk && tk.mnTeamL) || []).map(r => ({r, d: taskDue(r)})).filter(o => o.d).sort((a, b) => a.d - b.d).forEach(({r, d}) => { const ar = r.__admRow, id = String(r.__admId || ''); if(id && used.has(id)) return;
        const ow = mnRoleL(ar, AD.mOwner)[0] || mnRoleL(ar, AD.mFollow)[0] || '', tt = esc(ttl(r)), kk = tt + '|' + nameKey(ow); if(id) used.add(id); if(S1.has(tt) || S1.has(kk)) return; S1.add(kk);
        const dd = Math.round((d - now0) / 864e5), late = dd < 0, du = pick(r,T.due);
        I.push({lane: 'due', tab: late ? 'late' : 'soon', team: 1, ic: kindI(r), tone: late ? 'red' : dd <= 1 ? 'amb' : 'ind', t: tt, sub: esc(String(kindL(r)).replace('صورتجلسه', 'جلسه') + ' · ' + dueS(du)), who: ow, pp: {l: 'نزد', n: ow},
          chip: {t: late ? durS(-dd) + ' عقب' : dd === 0 ? 'موعد امروز' : dd === 1 ? 'موعد فردا' : toFa(dd) + ' روز مانده', c: late ? 'bad' : dd <= 1 ? 'warn' : 'mut'},
          btn: {t: 'پیگیری', p: false}, go: () => tqOpenRow(r), row: r, u: late ? 38 + Math.min(12, -dd / 7) : 28 - dd, dt: dd}); }); }
    /* ۵) پیگیری‌های سپرده به من (کارت‌های فعالیت)، بی‌تکرار با موعدها */
    const W = (G && G.work || []).filter(x => x && x.cat !== 'missing' && (x.forMe || (x.whos || [x.who]).some(n => n && nameKey(n) === mk)) && !(x.goto && x.goto.id && used.has(String(x.goto.id))));
    homeMineList = W;
    /* یک مورد یک بار: کارت‌های هم‌عنوان و هم‌شرح (مثلاً همان سند در چند دسته) تکرار نمی‌شوند */
    const wSeen = new Set(), dueT = new Set(I.filter(x => x.lane === 'due').map(x => String(x.t)));
    W.filter(x => { const k = String(x.title || '').replace(/\s+/g, ' ').trim() + '|' + String(h3WhoLine(x) || x.text || x.stage || ''); if(wSeen.has(k) || dueT.has(esc(x.title || ''))) return false; wSeen.add(k); return true; }).forEach(x => I.push({lane: 'fol', adm: x.__p === 'b-adm', tab: 'fol', ic: x.__p === 'b-adm' ? HM_I.doc : (HM_I.task || HM_I.clock), tone: x.level === 'hot' ? 'red' : x.level === 'warm' ? 'amb' : 'vio',
      t: esc(x.title || ''), sub: esc(h3WhoLine(x) || x.text || x.stage || (x.__p === 'b-adm' ? 'سند' : 'اجرایی')), who: x.who && nameKey(x.who) !== mk ? x.who : '', pp: {l: 'با', n: x.who && nameKey(x.who) !== mk ? x.who : ''},
      chip: x.level === 'hot' ? {t: 'فوری', c: 'bad'} : x.level === 'warm' ? {t: 'نزدیک موعد', c: 'warn'} : null, btn: {t: 'پیگیری', p: false}, go: () => tqOpenWork(x),
      row: (function(){ try{ const k = deckKindOf(x); const r = k && k !== 'task' ? deckRowOf(x, k) : null; return r ? {__admKind: k, __admRow: r} : null; }catch(e){ return null; } })(),
      u: x.level === 'hot' ? 55 : x.level === 'warm' ? 35 : 20, dt: x.level === 'hot' ? 0 : x.level === 'warm' ? 3 : 30}));
    /* ۶) ارسالی‌های من: اسنادم در بررسی داخلی دیگران، و مکاتباتی که فرستاده‌ام و هنوز در صف است */
    ((tk && tk.waitL) || []).forEach(r => { let H = null; try{ H = admHeldBy(r.__admKind, r.__admRow); }catch(e){} const dd = H && H.days > 0 ? H.days : 0;
      I.push({lane: 'wait', tab: 'sent', ic: kindI(r), tone: 'ind', t: esc(ttl(r)), sub: esc(kindL(r) + (H && H.who ? '' : ' · بررسی داخلی')), who: (H && H.who) || '', pp: {l: 'نزد', n: (H && H.who) || ''},
        chip: {t: dd ? durS(dd) + ' در بررسی' : 'تازه', c: dd > 7 ? 'warn' : 'mut'}, btn: {t: 'دیدن', p: false}, go: () => tqOpenRow(r), row: r, u: 10 + Math.min(10, dd), dt: -dd}); });
    /* یک سند یک بار: قرارداد و الحاقیه‌هایش یک پرونده‌اند (همان قاعدهٔ شمارش اسناد) */
    const secK = r => { let g = ''; if(r.__admKind === 'contract'){ try{ g = cctNoK(r.__admRow); }catch(e){} } return r.__admKind + ':' + (g ? '#' + g : String(pick(r.__admRow, AD.id) || '')); };
    const secSeen = new Set(((tk && tk.waitL) || []).map(secK));
    ((tk && tk.secL) || []).slice().sort((a, b) => (cctAddV0(b) - cctAddV0(a))).forEach(r => { const sk0 = secK(r); if(secSeen.has(sk0)) return; let H = null, hot = false; try{ H = admHeldBy(r.__admKind, r.__admRow); }catch(e){} try{ hot = !!admCardHot(r.__admKind, r.__admRow); }catch(e){}
      if(!((H && H.who && nameKey(H.who) !== mk) || hot)) return; secSeen.add(sk0); const dd = H && H.days > 0 ? H.days : 0, own = String(pick(r,T.m1) || '').trim(), who = (H && H.who) || own;
      I.push({lane: 'wait', tab: 'sent', sec: 1, ic: kindI(r), tone: hot ? 'red' : 'ind', t: esc(ttl(r)), sub: esc(kindL(r) + ' · بخش من'), who, pp: {l: 'نزد', n: who},
        chip: hot ? {t: 'بحرانی', c: 'bad'} : {t: dd ? durS(dd) + ' در بررسی' : 'تازه', c: dd > 7 ? 'warn' : 'mut'}, btn: {t: 'پیگیری', p: hot}, go: () => tqOpenRow(r), row: r, u: (hot ? 45 : 8) + Math.min(10, dd), dt: -dd}); });
    IB.mine.forEach(o => I.push({lane: 'wait', ct: 'مکاتبات', tab: 'sent', ic: HM_I.doc, tone: 'ind', t: esc(o.t), sub: esc(o.k + (o.to ? '' : ' · صف بررسی')), who: o.to, pp: {l: 'نزد', n: o.to || ''},
      chip: {t: o.d ? durS(o.d) + ' در صف' : 'تازه', c: o.d > 7 ? 'warn' : 'mut'}, btn: {t: 'دیدن', p: false}, go: () => window.ibTrOpen(o.id), u: 10 + Math.min(10, o.d), dt: -o.d}));
    /* ۸۸۷: پیگیری‌های فوری پروژه (نه فقط سپرده به من) در همان ستون «پیگیری‌ها»؛ هر سند یا کار فقط یک بار در کل کانبان */
    { const ids = new Set(used), tl = new Set(), allT = new Set(I.map(x => String(x.t)));
      I.forEach(x => { if(x.row){ try{ const ar = x.row.__admRow || x.row; const id = String(pick(ar, AD.id) || pick(ar, T.id) || x.row.__admId || ''); if(id) ids.add(id); }catch(e){} } });
      W.forEach(x => { if(x.goto && x.goto.id) ids.add(String(x.goto.id)); tl.add(String(x.title || '').replace(/\s+/g, ' ').trim()); });
      (G && G.work || []).filter(x => x && x.cat !== 'missing' && x.level === 'hot' && W.indexOf(x) === -1).forEach(x => {
        /* هم شناسه و هم عنوان: یک بند تکراری در چند جلسه هم یک بار می‌آید */
        const id = x.goto && x.goto.id ? String(x.goto.id) : '', tt = String(x.title || '').replace(/\s+/g, ' ').trim(); if((id && ids.has(id)) || tl.has(tt) || allT.has(esc(x.title || ''))) return; if(id) ids.add(id); tl.add(tt);
        const hw = (x.whos && x.whos.length ? x.whos : [x.who]).filter(Boolean)[0] || '';
        I.push({lane: 'fol', adm: x.__p === 'b-adm', tab: 'fol', prj: 1, ic: x.__p === 'b-adm' ? HM_I.doc : (HM_I.task || HM_I.clock), tone: x.level === 'hot' ? 'red' : 'amb',
          t: esc(x.title || ''), sub: esc('پروژه · ' + (x.stage || x.text || (x.__p === 'b-adm' ? 'سند' : 'اجرایی'))), who: hw, pp: {l: 'نزد', n: hw},
          chip: x.level === 'hot' ? {t: 'فوری', c: 'bad'} : {t: 'نزدیک موعد', c: 'warn'}, btn: {t: 'پیگیری', p: false}, go: () => tqOpenWork(x),
          row: (function(){ try{ const k = deckKindOf(x); const r = k && k !== 'task' ? deckRowOf(x, k) : null; return r ? {__admKind: k, __admRow: r} : null; }catch(e){ return null; } })(),
          u: x.level === 'hot' ? 40 : 18, dt: x.level === 'hot' ? 0 : 3}); }); }
    /* ۷) ایمنی: اقدام‌های اصلاحی باز (با پیمانکار و موعد اقدام) */
    if(tqTabOk('hse')){
      if(hseState.t) (hseState.list || []).filter(r => r && r.aSt === 'open').forEach(r => {
        const dd = r.aDue ? daysSince(r.aDue) : null, hi = r.sev === 'high';
        I.push({lane: 'hse', tab: '', ic: HM_I.hse || HM_I.shield, tone: (dd != null && dd > 0) || hi ? 'red' : dd != null && dd >= -2 ? 'amb' : 'grn',
          t: esc(String(r.action || r.desc || hseTypeT(r.type)).replace(/\s+/g, ' ').slice(0, 90)), sub: esc([r.code, hseTypeT(r.type), r.zone].filter(Boolean).join(' · ')), who: r.ctr || r.aOwn || '',
          chip: dd != null && dd > 0 ? {t: durS(dd) + ' عقب', c: 'bad'} : dd === 0 ? {t: 'موعد امروز', c: 'warn'} : dd != null && dd >= -7 ? {t: toFa(-dd) + ' روز مانده', c: 'mut'} : hi ? {t: 'شدید', c: 'bad'} : {t: hseSevT(r.sev) || 'باز', c: 'mut'},
          btn: {t: 'دیدن', p: false}, go: () => { try{ pushNavBack('خانه', () => switchTab('home')); }catch(e){} gotoAdminItem('hse', r.code); },
          u: (dd != null && dd > 0 ? 60 + Math.min(20, dd) : hi ? 55 : 30) - (dd != null && dd < 0 ? Math.min(10, -dd) : 0), dt: dd == null ? 99 : -dd}); });
      /* ۸۸۵: همهٔ رخدادهای دو هفتهٔ اخیر (حادثه، شبه‌حادثه، رفتار و شرایط ناایمن، جریمه)، نه فقط موارد با اقدام باز — پیش‌تر عملاً فقط جریمه‌ها دیده می‌شد */
      if(hseState.t) (hseState.list || []).filter(r => r && r.aSt !== 'open').forEach(r => {
        const ag = daysSince(normDate(r.date) || r.date); if(ag == null || ag < 0 || ag > 14) return;
        const ty = r.type || 'inc', TN = {inc: 'red', near: 'amb', act: 'amb', cond: 'amb', fine: 'vio'}, hi = r.sev === 'high';
        const fa0 = hseAmt(r), amt = fa0 ? ' · جریمه ' + (fa0 >= 1e6 ? toFa(String(Math.round(fa0 / 1e5) / 10)) + ' میلیون' : toFa(fa0.toLocaleString('en'))) + ' تومان' : '';
        I.push({lane: 'hse', tab: '', ic: HM_I.hse || HM_I.shield, tone: hi ? 'red' : (TN[ty] || 'grn'),
          t: esc(String(r.desc || hseTypeT(ty)).replace(/\s+/g, ' ').slice(0, 90)), sub: esc([r.code, ag === 0 ? 'امروز' : ag === 1 ? 'دیروز' : toFa(ag) + ' روز پیش', r.zone].filter(Boolean).join(' · ') + amt), who: r.ctr || r.by || '',
          chip: {t: hseTypeT(ty) + (hi && ty !== 'fine' ? ' · شدید' : ''), c: ty === 'inc' || hi ? 'bad' : ty === 'fine' ? 'mut' : 'warn'},
          btn: {t: 'دیدن', p: false}, go: () => { try{ pushNavBack('خانه', () => switchTab('home')); }catch(e){} gotoAdminItem('hse', r.code); },
          u: (ty === 'inc' ? 45 : ty === 'near' ? 40 : 30) - ag, dt: ag}); });
      else if(!tqTabOff().has('hse')) tqLazy('hse', () => hseLoad());
    }
    /* ۸) تدارکات: هر درخواست باز یک کارت (اقلام باز، وضعیت و مدت انتظار) */
    if(tqTabOk('prc')){
      if(prcState.t) (prcState.list || []).forEach(req => { const op = (req.items || []).filter(prIsOpen); if(!op.length) return;
        const age = Math.max.apply(null, op.map(it => prAge(req, it))), hot = op.some(it => prHot(req, it)), nm = it => String(it.n || it.name || it.t || '').trim();
        const st = op.map(it => it.st).sort((x, y) => PR_ST.indexOf(x) - PR_ST.indexOf(y))[0] || '';
        I.push({lane: 'prc', tab: '', ic: HM_I.prc || HM_I.doc, tone: hot ? 'red' : age > PR_WARN ? 'amb' : 'sky',
          t: esc((nm(op[0]) || 'درخواست خرید') + (op.length > 1 ? ' و ' + toFa(op.length - 1) + ' قلم دیگر' : '')), sub: esc([req.code, st, req.unit].filter(Boolean).join(' · ')), who: req.requester || req.by || '',
          chip: {t: age ? durS(age) + ' منتظر' : 'تازه', c: hot ? 'bad' : age > PR_WARN ? 'warn' : 'mut'},
          btn: {t: 'دیدن', p: false}, go: () => { try{ pushNavBack('خانه', () => switchTab('home')); }catch(e){} gotoAdminItem('prc', req.code); },
          u: hot ? 50 + Math.min(20, age) : 20 + Math.min(20, age), dt: -age}); });
      else if(!tqTabOff().has('prc')) tqLazy('prc', () => prcLoad());
    }
    /* صورت وضعیت و قرارداد: عکس پیمانکار (طرف سند) روی کارت، نه بررسی‌کننده */
    I.forEach(x => { if(!x.ct) x.ct = x.row ? (KIND_LABEL[x.row.__admKind] || 'فعالیت') : x.adm ? 'اسناد' : 'فعالیت'; });
    I.forEach(x => { if(!x.row) return; try{ const k = x.row.__admKind, ar = x.row.__admRow || x.row; if(k === 'statement' || k === 'contract'){ const pt = String(admParty(k, ar) || '').trim(); if(pt){ if(x.pp && x.pp.n){ x.sub += ' · ' + esc(pt); if(nameKey(pt) !== nameKey(x.pp.n)) x.pty = pt; } else x.who = pt; } } }catch(e){} delete x.row; });
    return I;
  }
  /* خواندن بی‌صدای ایمنی/تدارکات برای ستون خودشان؛ یک بار، بعد فقط همان قاب دوباره کشیده می‌شود */
  const tqLz = {};
  function tqLazy(k, load){ if(tqLz[k]) return; tqLz[k] = 1;
    setTimeout(() => { Promise.resolve().then(load).then(() => { tqCtx.I = null; try{ tqRepaint(); }catch(e){} }).catch(() => {}); }, 1200); }
  const tqGet = () => { if(!tqCtx.I){ try{ tqCtx.I = tqItems(tqCtx.G || {}, tqCtx.tk); }catch(e){ console.warn(e); tqCtx.I = []; } } return tqCtx.I; };
  /* میان‌برهای همیشگی (مرخصی، ابلاغ، تقویم، یادآور، جریمه، انبار، کیفیت، تغییرات، خرید، ابزارها) */
  function tqShortcuts(G){
    const QA = [], QL = {gen:'ابلاغ', cal:'تقویم', cal2:'تقویم', rem:'یادآور', fine:'جریمه‌ها', wsTools:'ابزارها', leave:'مرخصی', ctr:'پیمانکاران'};
    const qa = (ic, t, attr, n, bad) => QA.push('<button type="button" class="tq-sc' + (bad ? ' bad' : '') + '" ' + attr + '><span class="tq-sci">' + ic + '</span><span class="tq-sct">' + t + '</span>' + (n ? '<i>' + toFa(n) + '</i>' : '') + '</button>');
    let lvN = 0; try{ lvN = leaveWaiting().length; }catch(e){}
    qa(LV_I.plane, 'مرخصی', 'data-h3leave="1"', lvN, lvN);
    const FI = (G.folItems || []).filter(x => x.k !== 'msg'), TL = FI.filter(x => x.k === 'wsTools');
    FI.filter(x => x.k !== 'wsTools').forEach(x => qa(x.ic, QL[x.k] || x.t, x.attr, x.n, x.alert));
    const ML = {wh:'انبار', whAsk:'درخواست کالا', qc:'کیفیت', co:'تغییرات', prc:'خریدها'};
    (G.meItems || []).filter(x => ML[x.k]).forEach(x => qa(x.ic, ML[x.k], x.attr, x.n, x.alert));
    TL.forEach(x => qa(x.ic, 'ابزارها', x.attr));
    return QA;
  }
  /* زبانه‌های ابزار همین قاب: پیگیری‌های پروژه، گزارش‌گیری (همان نوع‌هایی که شخص در «گزارش‌ها» می‌بیند)، میان‌برها */
  function tqTools(G, I){
    const X = [];
    try{ const wb = h3Work(G.work || []); X.push({k: 'pr', ic: 'pr', t: 'پیگیری‌ها', s: 'پیگیری‌های من و پروژه', n: h3Work.hot || 0, body: wb}); }catch(e){}
    /* ایمنی و تدارکات: زبانهٔ جدا با همان کارت‌های کانبان */
    [['hse', 'ایمنی', 'اقدام‌های اصلاحی باز HSE', 'اقدام اصلاحی بازی نیست', 'همهٔ گزارش‌های HSE'], ['prc', 'تدارکات', 'درخواست‌های خرید باز', 'درخواست خرید بازی نیست', 'همهٔ درخواست‌های خرید']].forEach(([k, t, s, em, all]) => {
      if(!tqTabOk(k)) return;
      const L = (I || []).filter(x => x.lane === k).sort((a, b) => (b.u - a.u) || (a.dt - b.dt)), loaded = k === 'hse' ? !!hseState.t : !!prcState.t;
      /* ۸۸۵: سربرگ ایمنی — آمار این ماه به‌تفکیک نوع و روزهای بدون حادثه */
      let head = '';
      if(k === 'hse' && loaded){ try{ const ym = toEn(todayShamsi()).slice(0, 7), M = (hseState.list || []).filter(r => toEn(normDate(r.date) || '').slice(0, 7) === ym);
        const lastInc = (hseState.list || []).filter(r => r.type === 'inc').map(r => daysSince(normDate(r.date) || r.date)).filter(d => d != null && d >= 0).sort((a, b) => a - b)[0];
        const st = HSE_TYPES.map(([tk, tl]) => [tl, M.filter(r => (r.type || 'inc') === tk).length, tk]);
        head = '<div class="tq-hs"><span class="tq-hsd' + (lastInc == null || lastInc > 30 ? ' ok' : lastInc < 7 ? ' bad' : '') + '"><b>' + (lastInc == null ? '—' : toFa(lastInc)) + '</b><small>' + (lastInc == null ? 'حادثه‌ای ثبت نشده' : 'روز بدون حادثه') + '</small></span>'
          + '<span class="tq-hsm"><u>این ماه</u>' + st.map(([tl, n, tk]) => '<em class="' + (n ? 'h-' + tk : 'z') + '"><b>' + toFa(n) + '</b>' + tl + '</em>').join('') + '</span></div>'; }catch(e){} }
      X.push({k, ic: k, t, s, n: L.length, hot: L.some(x => x.chip && x.chip.c === 'bad'), L, em: k === 'hse' ? 'در دو هفتهٔ اخیر رخداد یا اقدام اصلاحی بازی نیست' : em, all, loaded, head}); });
    try{ if(tabOk('view')){
      const R0 = Array.from(document.querySelectorAll('#viewKindCaps .kcap.rk[data-kind]')).filter(b => { const k = H3_RKP[b.dataset.kind]; return k && !b.hidden && b.style.display !== 'none' && (typeof can !== 'function' || can(k)); });
      const rows = R0.map(b => { const t = (b.querySelector('.rk-tx b') || {}).textContent || '', sm = (b.querySelector('.rk-tx small') || {}).textContent || '';
        return '<button type="button" class="h3-td rk-r" data-h3rep="' + esc(b.dataset.kind) + '"><span class="h3-tdi">' + ((b.querySelector('.rk-ic') || {}).innerHTML || HM_I.chart) + '</span><span class="h3-tdx"><b>' + esc(t) + '</b><small>' + esc(sm) + '</small></span><span class="h3-tdb">باز کردن</span></button>'; });
      if(rows.length && !(window.matchMedia && matchMedia('(max-width:640px)').matches)) X.push({k: 'rp', ic: 'rp', t: 'گزارش‌گیری', s: 'گزارش‌های پروژه', n: 0, body: '<div class="h3-tds">' + rows.join('') + '</div>'});
    } }catch(e){}
    const QA = tqShortcuts(G); if(QA.length) X.push({k: 'sc', ic: 'sc', t: 'میان‌برها', s: 'مرخصی، تقویم، انبار و…', n: 0, body: '<div class="tq-scs">' + QA.join('') + '</div>'});
    return X;
  }
  function tqBody(G, tk){
    const I = tqGet(); tqGo = [];
    const XA = tqTools(G, I), OFF0 = tqTabOff(), X = XA.filter(x => !OFF0.has(x.k));
    if(tqSt.tab !== 'kb' && !X.some(t => t.k === tqSt.tab)) tqSt.tab = 'kb';
    const tool = X.find(t => t.k === tqSt.tab);
    const sortF = (a, b) => (b.u - a.u) || (a.dt - b.dt);
    const row = x => { const i = tqGo.push(x.go || null) - 1, act = x.go ? 'data-tqgo="' + i + '"' : (x.attr || '');
      const tt = (x.t + ' — ' + x.sub).replace(/<[^>]*>/g, '').replace(/"/g, '&quot;');
      const P = x.pp && x.pp.n ? x.pp : x.who ? {l: '', n: x.who} : null, pn = P ? String(P.n).trim() : '';
      const pnS = pn.replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '');
      return '<div class="tq-r tqt-' + x.tone + '"><button type="button" class="tq-rm" title="' + tt + '" ' + act + '>'
        + '<span class="tq-rh"><span class="tq-ri">' + x.ic + '</span><small class="tq-rk">' + x.sub + '</small>' + (x.chip ? '<em class="tq-c ' + x.chip.c + '">' + x.chip.t + '</em>' : '') + '</span>'
        + '<b class="tq-rt">' + x.t + '</b></button>'
        + '<span class="tq-ra">' + (P ? '<span class="tq-rp">' + avatarHtml(pn, 'sm', true) + '<span class="tq-rpn">' + (P.l ? '<i>' + P.l + '</i>' : '') + '<b title="' + esc(pn) + '">' + esc(pnS) + '</b></span></span>' : '<span class="tq-rp"></span>')
        + (x.pty ? '<span class="tq-rpt" title="' + esc('طرف قرارداد: ' + x.pty) + '">' + avatarHtml(x.pty, 'sm', true) + '</span>' : '')
        + (x.btn ? '<button type="button" class="tq-b' + (x.btn.p ? ' p' : '') + '" ' + act + '>' + x.btn.t + '</button>' : '') + '</span></div>'; };
    const loading = !tk && !I.length;
    let main;
    if(tool && tool.L) main = '<div class="tq-tool" data-tool="' + tool.k + '">' + (tool.head || '') + (!tool.loaded ? hmSkel(3) : tool.L.length ? '<div class="tq-grid">' + tool.L.slice(0, tqSt.more[tool.k] ? 60 : 12).map(row).join('') + '</div>'
        + (tool.L.length > 12 ? '<button type="button" class="tq-lm" data-tqmore="' + tool.k + '">' + (tqSt.more[tool.k] ? 'کمتر' : toFa(Math.min(48, tool.L.length - 12)) + ' مورد دیگر') + '</button>' : '')
        : '<div class="tq-le">' + HM_I.ok + '<span>' + tool.em + '</span></div>') + '<div class="tq-tf"><button type="button" class="tq-lm" data-tqall="' + tool.k + '">' + tool.all + HM_I.go + '</button></div></div>';
    else if(tool) main = '<div class="tq-tool" data-tool="' + tool.k + '">' + tool.body + '</div>';
    else if(loading) main = hmSkel(4);
    else main = '<div class="tq-kb">' + TQ_LANES.map(([k, t, s]) => { const L0 = I.filter(x => x.lane === k).sort(sortF), CT = new Map(); L0.forEach(x => { const o = CT.get(x.ct) || {n: 0, h: 0}; o.n++; if(x.chip && x.chip.c === 'bad') o.h++; CT.set(x.ct, o); });
        const cc = CT.has(tqSt.cat[k]) ? tqSt.cat[k] : '', L = cc ? L0.filter(x => x.ct === cc) : L0;
        /* ۸۸۸: دسته‌های همین ستون؛ لمس = فقط همان دسته، لمس دوباره = همه */
        const cb = (v, l, n, h) => '<button type="button" class="' + (v === cc ? 'on' : '') + (h ? ' hot' : '') + '" data-tqcat="' + esc(k + '|' + v) + '" aria-pressed="' + (v === cc) + '">' + esc(l) + '<i>' + toFa(n) + '</i></button>';
        const cats = '<div class="tq-ct" role="group" aria-label="' + esc('دسته‌های ' + t) + '">' + (CT.size ? cb('', 'همه', L0.length, 0) + Array.from(CT.entries()).sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0], 'fa')).map(([c, o]) => cb(c, c, o.n, o.h)).join('') : '') + '</div>';
        const open = !!tqSt.more[k], MX = open ? 40 : 5;
        /* نمای «همه»: در پنج کارت اول از هر دسته دست‌کم فوری‌ترین مورد دیده می‌شود (صورتجلسه زیر انبوه فعالیت‌ها گم نشود) */
        const V = (function(){ const T = L.slice(0, MX); if(cc || open || CT.size < 2 || L.length <= MX) return T; const F = [], sn = new Set(); L.forEach(x => { if(!sn.has(x.ct) && F.length < MX){ sn.add(x.ct); F.push(x); } });
          L.forEach(x => { if(F.length < MX && F.indexOf(x) === -1) F.push(x); }); return F.sort(sortF); })();
        const more = L.length > MX ? '<button type="button" class="tq-lm" data-tqmore="' + k + '">' + toFa(L.length - MX) + ' مورد دیگر</button>'
          : open && L.length > 5 ? '<button type="button" class="tq-lm" data-tqmore="' + k + '">کمتر</button>' : '';
        const pr = k === 'fol' && X.some(x => x.k === 'pr') ? '<button type="button" class="tq-lm" data-tqt="pr">همهٔ پیگیری‌های پروژه</button>' : '';
        return '<div class="tq-ln lane-' + k + '"><div class="tq-lh"><b>' + t + '</b><em>' + toFa(L0.length) + '</em><small>' + (k === 'due' && L0.some(x => x.team) ? 'من و زیرمجموعه؛ عقب‌افتاده و این هفته' : k === 'wait' && L.some(x => x.sec) ? 'ارسالی‌های من و بخش من' : k === 'fol' && L.some(x => x.prj) ? 'سپرده به من و فوری‌های پروژه' : s) + '</small></div>' + cats + '<div class="tq-lc">'
          + (L.length ? V.map(row).join('') : '<div class="tq-le">' + HM_I.ok + '<span>چیزی در این ستون نیست</span></div>') + more + pr + '</div></div>'; }).join('') + '</div>';
    const tb = (k, t, n, h, ic) => '<button type="button" role="tab" data-tqt="' + k + '" class="' + (k === tqSt.tab ? 'on' : '') + '" aria-selected="' + (k === tqSt.tab) + '">' + (ic || '') + '<span>' + t + '</span>' + (n ? '<i class="' + (h ? 'hot' : '') + '">' + toFa(n) + '</i>' : '') + '</button>';
    const tabs = '<div class="tq-tabs" role="tablist" aria-label="کارهای امروز من">' + tb('kb', 'کارهای امروز من', loading ? 0 : I.length, I.some(x => x.chip && x.chip.c === 'bad'), TQ_KB_I)
      + X.map(x => tb(x.k, x.t, x.n, !!x.hot, H3_SEG_I[x.ic] || '')).join('') + '</div>';
    const foot = tk && tk.mine ? '<button type="button" class="tq-foot" data-h3k="mine">همهٔ کارهای من<em>' + toFa(tk.mine) + '</em>' + HM_I.go + '</button>' : '';
    /* انتخاب زبانه‌های دیدنی (کارهای امروز من همیشه هست) */
    const OFF = tqTabOff();
    const cfg = XA.length ? '<span class="tq-cw"><button type="button" class="tq-cfg ic' + (tqSt.cfg ? ' on' : '') + '" data-tqcfg="1" aria-expanded="' + tqSt.cfg + '" title="زبانه‌های نمایش" aria-label="زبانه‌های نمایش">' + TQ_COL_I + '</button>'
      + (tqSt.cfg ? '<div class="tq-lp" role="group" aria-label="زبانه‌های نمایش"><b>زبانه‌های نمایش</b>' + XA.map(x => '<label class="tq-lo"><input type="checkbox" data-tqtab="' + x.k + '"' + (OFF.has(x.k) ? '' : ' checked') + '><span class="tq-loi">' + (H3_SEG_I[x.ic] || '') + '</span><span><b>' + x.t + '</b><small>' + (x.s || '') + '</small></span><i></i></label>').join('') + '</div>' : '') + '</span>' : '';
    return '<div class="tq-bd"><div class="tq-nav">' + tabs + cfg + foot + '</div><div class="tq-main">' + main + '</div></div>';
  }
  /* جای صف در چیدمان: اگر هیرو هم هست، زیر همان قاب می‌نشیند (homeRender)؛ وگرنه یک کارت تنها */
  function h3KartBox(G){
    tqCtx.body = tqBody(G, tqCtx.tk);
    return '\uE000tqs\uE000<section class="tq tq-solo h3-a" style="--i:2">' + tqCtx.body + '</section>\uE000tqe\uE000';
  }
  function tqRepaint(){
    const box = document.getElementById('homeView'), bd = box && box.querySelector('.tq-bd'); if(!bd) return;
    const h = tqBody(tqCtx.G || {}, tqCtx.tk), t = document.createElement('div'); t.innerHTML = h; const nb = t.firstElementChild;
    /* جای پیمایش ستون‌ها و دسته‌ها بعد از بازکشیدن نمی‌پرد */
    const SC = '.tq-kb, .tq-ct', sl = Array.from(bd.querySelectorAll(SC)).map(x => x.scrollLeft);
    bd.replaceWith(nb); { const N = nb.querySelectorAll(SC); if(N.length === sl.length) N.forEach((x, i) => { if(sl[i]) x.scrollLeft = sl[i]; }); } const mn = nb.querySelector('.tq-main'); if(mn) mn.classList.add('in');
    box.__h = '';
  }
  function tqClick(b){
    const d = b.dataset;
    if(d.tqt){ const bd = document.querySelector('#homeView .tq-bd');
      if(!bd){ if(d.tqt === 'sent'){ try{ window.umOpenIb('mine', ''); }catch(e){} } else if(d.tqt === 'apv'){ try{ apvOpen(); }catch(e){} } else h3Kart('mine'); return; }
      const lane = TQ_LANE_OF[d.tqt];
      tqSt.tab = lane ? 'kb' : d.tqt; tqRepaint();
      /* از بیرون قاب (کاشی گوشی): همان ستون دیده شود */
      if(lane && !b.closest('.tq-bd')){ const ln = document.querySelector('#homeView .tq-ln.lane-' + lane); if(ln) ln.scrollIntoView({behavior: 'smooth', block: 'nearest', inline: 'start'}); }
      return; }
    if(d.tqmore){ tqSt.more[d.tqmore] = !tqSt.more[d.tqmore]; tqRepaint(); }
    if(d.tqcat != null){ const i = d.tqcat.indexOf('|'), l = d.tqcat.slice(0, i), c = d.tqcat.slice(i + 1); tqSt.cat[l] = tqSt.cat[l] === c ? '' : c; tqSt.more[l] = false; tqRepaint(); return; }
    if(d.tqcfg){ tqSt.cfg = !tqSt.cfg; tqRepaint(); }
    if(d.tqall){ try{ pushNavBack('خانه', () => switchTab('home')); }catch(e){} gotoAdminItem(d.tqall, ''); }
  }
  const H3_SEG_I = {
    ap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
    td: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    pr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h10M4 12h16M4 18h7"/><circle cx="18" cy="6" r="2"/></svg>',
    rp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    hse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    prc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.3a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/></svg>',
    sc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><path d="M16.75 13.5v6.5M13.5 16.75H20"/></svg>'};
  /* خط وضعیت هر مورد، مثل اعلان‌ها: الان دست کیست و چند وقت، و موعدش */
  function h3WhoLine(x){
    try{
      const k = deckKindOf(x); if(!k) return '';
      const r = deckRowOf(x, k); if(!r) return '';
      const bits = [], cut = n => String(n || '').replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '');
      if(k === 'task'){ const w = x.who || pick(r,T.m1); if(w) bits.push('مسئول ' + cut(w)); }
      else{
        const H = admHeldBy(k, r);
        if(H) bits.push('نزد ' + cut(H.who) + ' (' + (H.days > 0 ? faDur(H.days) : 'از امروز') + ')');
        else { const st = String(pick(r,AD.review) || '').trim(); if(st) bits.push(st); }
      }
      /* بعد از رفتن به بررسی داخلی (و مراحل بعد) موعد دیگر ملاک نیست */
      let rev = false; try{ rev = k !== 'task' && k !== 'minute' && inReview(r); }catch(e){}
      const due = rev ? '' : (k === 'task' ? pick(r,T.due) : k === 'minute' ? pick(r,AD.mDate) : pick(r,AD.due));
      const d = due ? daysSince(due) : null;
      if(d != null){
        if(d > 0) bits.push('موعد ' + faDur(d) + ' گذشته');
        else if(d === 0) bits.push('موعد امروز');
        else if(d >= -7) bits.push(toFa(-d) + ' روز تا موعد');
        else bits.push('موعد ' + (taskDate(normDate(due)) || toFa(due)));
      }
      return bits.join(' · ');
    }catch(e){ return ''; }
  }
  function h3SegInk(){
    document.querySelectorAll('#homeView .h3-seg').forEach(seg => { const on = seg.querySelector('button.on'), ink = seg.querySelector('.h3-seg-ink'); if(on && ink){ ink.style.width = on.offsetWidth + 'px'; ink.style.left = on.offsetLeft + 'px'; } });
  }
  window.addEventListener('resize', () => { try{ h3SegInk(); }catch(e){} });
  /* اولویت‌ها: بالای فهرست دسته‌ها (اول دفتر فنی)؛ زدن هر دسته فقط موارد همان را نشان می‌دهد */
  const H3_WKC = [{k:'adm', t:'دفتر فنی'}, {k:'exec', t:'اجرایی'}, {k:'rep', t:'گزارش'}];
  const h3WkCat = x => x.cat === 'missing' ? 'rep' : x.__p === 'b-adm' ? 'adm' : 'exec';
  function h3Work(work){
    const loaded = !!((adminAll || []).length || (tasksAll || []).length || homeAt);
    const cnt = {}; work.forEach(x => { const c = h3WkCat(x); cnt[c] = (cnt[c] || 0) + 1; });
    const cats = H3_WKC.filter(c => cnt[c.k]);
    /* پیگیری‌های من و پروژه یک‌جا: «سپرده به من» اولین دسته (همان تعریف ستون «پیگیری‌ها» در کانبان) */
    const mk0 = nameKey(activeUserName()), mine = work.filter(x => x && x.cat !== 'missing' && (x.forMe || (x.whos || [x.who]).some(n => n && nameKey(n) === mk0)));
    /* تا کاربر خودش دسته‌ای نزده: سپرده به من، وگرنه اولین دستهٔ دارای مورد (دفتر فنی) */
    if(!homeWkPick || (homeWkCat === 'me' ? !mine.length : homeWkCat !== 'all' && !cats.some(c => c.k === homeWkCat))) homeWkCat = mine.length ? 'me' : cats.length ? cats[0].k : 'all';
    const shown = homeWkCat === 'all' ? work : homeWkCat === 'me' ? mine : work.filter(x => h3WkCat(x) === homeWkCat);
    homeWorkList = shown.slice(0, 5);
    const lv = c => { const L = work.filter(x => h3WkCat(x) === c); return L.some(x => x.level === 'hot') ? 'hot' : L.some(x => x.level === 'warm') ? 'warm' : ''; };
    const lvL = L => L.some(x => x.level === 'hot') ? 'hot' : L.some(x => x.level === 'warm') ? 'warm' : '';
    const chips = cats.length > 1 || mine.length ? '<div class="h3-wc" role="tablist">'
      + (mine.length ? '<button type="button" role="tab" class="h3-wcb' + (homeWkCat === 'me' ? ' on' : '') + '" data-h3wc="me" aria-selected="' + (homeWkCat === 'me') + '">' + (lvL(mine) ? '<i class="' + lvL(mine) + '"></i>' : '') + 'سپرده به من<em>' + toFa(mine.length) + '</em></button>' : '')
      + cats.map(c => '<button type="button" role="tab" class="h3-wcb' + (homeWkCat === c.k ? ' on' : '') + '" data-h3wc="' + c.k + '" aria-selected="' + (homeWkCat === c.k) + '">'
          + (lv(c.k) ? '<i class="' + lv(c.k) + '"></i>' : '') + c.t + '<em>' + toFa(cnt[c.k]) + '</em></button>').join('')
      + '<button type="button" role="tab" class="h3-wcb' + (homeWkCat === 'all' ? ' on' : '') + '" data-h3wc="all" aria-selected="' + (homeWkCat === 'all') + '">همه<em>' + toFa(work.length) + '</em></button>'
      + '</div>' : '';
    let body;
    if(!loaded && !work.length) body = hmSkel(3);
    else if(!work.length) body = '<div class="h3-empty">' + HM_I.ok + '<b>کاری روی میز شما نیست</b><small>هر کار تازه‌ای به شما سپرده شود، همین‌جا می‌آید.</small></div>';
    else body = '<div class="h3-list">' + homeWorkList.map((x, i) => {
        const who = x.who && nameKey(x.who) !== nameKey(activeUserName()) ? x.who : '';
        const tag = x.cat === 'missing' ? 'گزارش' : x.__p === 'b-adm' ? 'سند' : 'اجرایی';
        return '<button type="button" class="h3-r lv-' + esc(x.level || 'calm') + '" data-hmw="' + i + '">'
          + '<span class="h3-rd"></span>'
          + '<span class="h3-rx"><b>' + esc(x.title || '') + '</b><small><em>' + tag + '</em>' + esc(h3WhoLine(x) || x.text || x.stage || '') + '</small></span>'
          + (who ? '<span class="h3-ra">' + avatarHtml(who, 'sm', true) + '</span>' : '')
          + '<span class="h3-rg">' + HM_I.go + '</span></button>';
      }).join('') + '</div>';
    const more = shown.length ? '<button type="button" class="h3-wmore" data-hm="deck">' + (shown.length > homeWorkList.length ? 'همهٔ ' + toFa(shown.length) + ' مورد در کارت‌ها' : 'مرور در کارت‌ها') + HM_I.go + '</button>' : '';
    h3Work.hot = work.filter(x => x.level === 'hot').length;
    return '<div class="h3-wk">' + chips + '<div class="h3-box">' + body + '</div>' + more + '</div>';
  }
  /* شمار «بحرانی» کل پروژه فقط برای کسی که اجازهٔ دیدن هشدارهای همه را دارد */
  function hmAllAlerts(){ try{ return canAny('alert.all'); }catch(e){ return false; } }
