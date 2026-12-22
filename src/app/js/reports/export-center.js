  /* ====== مرکز گزارش و خروجی ======
     یک جا برای همهٔ خروجی‌ها: بدهکاری‌ها (مانده مطالبات پیمانکاران)، صورت وضعیت‌ها، قراردادها، فعالیت‌ها،
     HSE، کیفیت، تدارکات، انبار، تغییرات و ماشین‌آلات، و یک گزارش جامع. هر کدام PDF (چاپ از پیش‌نمایش)
     و اکسل (چند برگه با راهنما). اکسل با دسترسی «ورود و خروج اکسل» (xl.io). */
  /* ====== برنامهٔ سه‌هفته‌ای (Look-ahead) ======
     فعالیت‌های باز با موعد تا ۲۱ روز آینده (و عقب‌افتاده‌ها) در چهار ستون. کنار هر کار آمادگی‌اش:
     نقشهٔ طبقه (اسناد طراحی همان طبقه که هنوز «تأیید شده/برای اجرا» نیستند)، مانع ثبت‌شده،
     و حضور نیروی طرف عملیات در گزارش‌های ۷ روز اخیر. قابل چاپ برای جلسهٔ هفتگی و اکسل. */
  const LA = {side: '', fl: '', q: '', only: ''};
  const dsCurSt = r => { try{ const rv = dsRevsOf(r), c = rv[rv.length - 1] || {}, L = (c.log || []).filter(x => x && x.st); return L.length ? L[L.length - 1].st : String(pick(r,AD.dStatus) || ''); }catch(e){ return String(pick(r,AD.dStatus) || ''); } };
  const DS_READY = ['تأیید شده', 'برای اجرا', 'تأیید مشروط'];
  function laDesignByFloor(){
    const M = new Map();
    (adminAll || []).filter(x => x.kind === 'design').forEach(x => { const st = dsCurSt(x.row); if(/لغو|ابطال|باطل/.test(st)) return;
      dsFloorKeys(x.row).forEach(k => { const o = M.get(k) || {n: 0, bad: 0, t: []}; o.n++; if(DS_READY.indexOf(st) === -1){ o.bad++; if(o.t.length < 3) o.t.push(String(pick(x.row,AD.dTitle) || '')); } M.set(k, o); }); });
    return M;
  }
  function laCrewSeen(){
    const S = new Set(); 
    Object.keys(homeDays || {}).forEach(d => { const dd = daysSince(d); if(dd == null || dd > 7 || dd < 0) return; (homeDays[d].rows || []).forEach(r => { const c = String(pick(r,F.contractor) || '').trim(); if(c){ S.add(nameKey(c)); try{ S.add(nameKey(ctrCanon(c))); }catch(e){} } }); });
    return S;
  }
  function laItems(){
    const now0 = new Date(); now0.setHours(0, 0, 0, 0);
    const DM = laDesignByFloor(), crew = laCrewSeen(), haveCrew = crew.size > 0;
    return (tasksAll || []).filter(r => !r.__adm && taskStatus(r).cls !== 'done').map(r => {
      const d = taskDue(r); if(!d) return null; const dl = Math.round((d - now0) / 86400000); if(dl > 20) return null;
      const fks = (function(){ try{ return taskFloorKeysOf(r); }catch(e){ return []; } })();
      let dBad = 0, dN = 0, dT = []; fks.concat(['ALL']).forEach(k => { const o = DM.get(k); if(o){ dN += o.n; dBad += o.bad; dT = dT.concat(o.t); } });
      const bl = blockersOf(r).concat(String(pick(r,T.blockers) || '').trim() ? [String(pick(r,T.blockers)).trim()] : []);
      const side = String(pick(r,T.side) || '').trim();
      /* نیرو فقط برای مسئولی که خودش پیمانکار است سنجیده می‌شود (طرف عملیات یک دسته است، نه نام پیمانکار) */
      const ctrW = [pick(r,T.m1), pick(r,T.m2)].map(x => String(x || '').trim()).filter(x => { try{ return x && isContractorPerson(x); }catch(e){ return false; } });
      const seen = !ctrW.length || !haveCrew ? null : ctrW.some(w => crew.has(nameKey(w)) || (function(){ try{ return crew.has(nameKey(ctrCanon(w))); }catch(e){ return false; } })());
      const chk = [];
      if(dN) chk.push(dBad ? {k: 'ds', c: 'bad', t: toFa(dBad) + ' نقشهٔ تأییدنشده', h: dT.slice(0, 3).join('، ')} : {k: 'ds', c: 'ok', t: 'نقشه‌ها تأییدشده'});
      chk.push(bl.length ? {k: 'bl', c: 'bad', t: 'مانع: ' + bl.slice(0, 2).join('، ')} : {k: 'bl', c: 'ok', t: 'بی‌مانع'});
      if(seen != null) chk.push(seen ? {k: 'cr', c: 'ok', t: 'نیرو در کارگاه'} : {k: 'cr', c: 'warn', t: 'نیروی ' + ctrW[0] + ' در ۷ روز اخیر نبوده'});
      const lvl = chk.some(c => c.c === 'bad') ? 'bad' : chk.some(c => c.c === 'warn') ? 'warn' : 'ok';
      const wk = dl < 0 ? 0 : dl < 7 ? 1 : dl < 14 ? 2 : 3;
      return {r, id: String(pick(r,T.id) || ''), t: String(pick(r,T.title) || ''), who: [pick(r,T.m1), pick(r,T.m2)].filter(Boolean).join('، '), side, fl: (function(){ try{ return taskFloorText(r); }catch(e){ return ''; } })(), fks, d, dl, wk, chk, lvl, st: taskStatus(r).label || ''};
    }).filter(Boolean).filter(x => (!LA.side || nameKey(x.side) === nameKey(LA.side)) && (!LA.fl || x.fks.indexOf(LA.fl) !== -1) && (!LA.only || x.lvl !== 'ok')
      && (!LA.q || (x.t + ' ' + x.who + ' ' + x.side + ' ' + x.fl).toLowerCase().indexOf(LA.q.toLowerCase()) !== -1))
      .sort((a, b) => a.dl - b.dl);
  }
  const LA_COLS = [['عقب از موعد', 'late'], ['هفتهٔ اول', 'w1'], ['هفتهٔ دوم', 'w2'], ['هفتهٔ سوم', 'w3']];
  function laWeekRange(i){ if(!i) return ''; const a = new Date(); a.setHours(0, 0, 0, 0); a.setDate(a.getDate() + (i - 1) * 7); const b = new Date(a); b.setDate(b.getDate() + 6);
    try{ const f = x => { const j = g2j(x.getFullYear(), x.getMonth() + 1, x.getDate()); return toFa(j[2]) + ' ' + (FA_MONTHS[j[1] - 1] || ''); }; return f(a) + ' تا ' + f(b); }catch(e){ return ''; } }
  function laCard(x){
    return '<button type="button" class="la-it lv-' + x.lvl + '" data-latk="' + esc(x.id) + '"><span class="la-t">' + esc(x.t) + '</span>'
      + '<span class="la-mt">' + [x.fl, x.side, x.who].filter(Boolean).map(esc).join(' · ') + '</span>'
      + '<span class="la-d">' + (x.dl < 0 ? toFa(-x.dl) + ' روز گذشته' : x.dl === 0 ? 'امروز' : toFa(x.dl) + ' روز مانده') + '</span>'
      + '<span class="la-ck">' + x.chk.map(c => '<i class="' + c.c + '" title="' + esc(c.h || c.t) + '">' + esc(c.t) + '</i>').join('') + '</span></button>';
  }
  function laPaint(){
    const m = document.getElementById('laModal'); if(!m) return;
    const L = laItems();
    const sides = Array.from(new Set((tasksAll || []).filter(r => taskStatus(r).cls !== 'done').map(r => String(pick(r,T.side) || '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fa'));
    const fls = (typeof BUILDING !== 'undefined' ? BUILDING : []).map(f => f.key);
    m.querySelector('.la-tools').innerHTML = '<label class="la-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="search" data-laq placeholder="جست‌وجو در فعالیت، مسئول، طبقه…" value="' + esc(LA.q) + '"></label>'
      + '<select data-laside><option value="">همهٔ انواع کار</option>' + sides.map(s => '<option' + (LA.side === s ? ' selected' : '') + '>' + esc(s) + '</option>').join('') + '</select>'
      + '<select data-lafl><option value="">همهٔ طبقات</option>' + fls.map(k => '<option value="' + esc(k) + '"' + (LA.fl === k ? ' selected' : '') + '>' + esc(floorLabel(k)) + '</option>').join('') + '</select>'
      + '<button type="button" class="la-only' + (LA.only ? ' on' : '') + '" data-laonly>فقط نیازمند پیگیری</button>';
    const by = [[], [], [], []]; L.forEach(x => by[x.wk].push(x));
    const nb = L.filter(x => x.lvl === 'bad').length, nw = L.filter(x => x.lvl === 'warn').length;
    m.querySelector('.la-sum').innerHTML = '<span><b>' + toFa(L.length) + '</b> فعالیت</span><span class="bad"><b>' + toFa(nb) + '</b> با مانع یا نقشهٔ تأییدنشده</span><span class="warn"><b>' + toFa(nw) + '</b> نیرو نامعلوم</span><span class="ok"><b>' + toFa(L.length - nb - nw) + '</b> آماده</span>';
    m.querySelector('.la-board').innerHTML = LA_COLS.map(([t, k], i) => '<section class="la-col c-' + k + '"><header><b>' + t + '</b><small>' + (laWeekRange(i) || 'موعد گذشته و هنوز باز') + '</small><em>' + toFa(by[i].length) + '</em></header><div class="la-list">'
      + (by[i].length ? by[i].map(laCard).join('') : '<div class="la-e">موردی نیست</div>') + '</div></section>').join('');
  }
  function laOpen(){
    let m = document.getElementById('laModal');
    if(!m){ m = document.createElement('div'); m.id = 'laModal'; m.className = 'modal-bg la-bg'; m.hidden = true;
      m.innerHTML = '<div class="modal la-m" role="dialog" aria-modal="true" aria-label="برنامهٔ سه‌هفته‌ای"><div class="modal-head la-h"><span class="la-hic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 3v3M16 3v3M9.5 14h5M7 17.5h3"/></svg></span>'
        + '<span class="la-ht"><b>برنامهٔ سه‌هفتهٔ آینده</b><small>کارهای پیش رو و آمادگی هرکدام: نقشه، مانع و نیرو</small></span>'
        + '<button type="button" class="xlh-b" data-lapdf>چاپ / PDF</button><button type="button" class="xlh-b" data-laxls data-rpxl="1">اکسل</button><button type="button" class="x" data-lax aria-label="بستن">×</button></div>'
        + '<div class="modal-body la-body"><div class="la-tools"></div><div class="la-sum"></div><div class="la-board"></div></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click', e => {
        if(e.target === m || e.target.closest('[data-lax]')){ m.hidden = true; return; }
        if(e.target.closest('[data-laonly]')){ LA.only = LA.only ? '' : '1'; laPaint(); return; }
        if(e.target.closest('[data-lapdf]')){ laPrint(); return; }
        if(e.target.closest('[data-laxls]')){ laXls(); return; }
        const t = e.target.closest('[data-latk]'); if(t && t.dataset.latk){ try{ m.hidden = true; if(!(window.deckOpenAt && window.deckOpenAt('task', t.dataset.latk))) gotoAdminItem('task', t.dataset.latk); }catch(er){} }
      });
      m.addEventListener('change', e => { const s = e.target; if(s.matches('[data-laside]')){ LA.side = s.value; laPaint(); } else if(s.matches('[data-lafl]')){ LA.fl = s.value; laPaint(); } });
      let qt = 0; m.addEventListener('input', e => { if(!e.target.matches('[data-laq]')) return; clearTimeout(qt); qt = setTimeout(() => { LA.q = e.target.value.trim(); const pos = e.target.selectionStart; laPaint(); const i = m.querySelector('[data-laq]'); if(i){ i.focus(); try{ i.setSelectionRange(pos, pos); }catch(er){} } }, 220); });
    }
    const go = () => { laPaint(); m.hidden = false; };
    if(!(adminAll || []).length && typeof loadAdmin === 'function'){ m.hidden = false; m.querySelector('.la-board').innerHTML = '<div class="empty">در حال دریافت…</div>'; loadAdmin().catch(() => null).then(go); } else go();
  }
  window.laOpen = laOpen;
  function laModel(){
    const L = laItems();
    return {title: 'برنامهٔ سه‌هفتهٔ آینده', sub: 'فعالیت‌های باز با موعد تا ۲۱ روز آینده و عقب‌افتاده‌ها', kpi: [['فعالیت', toFa(L.length)], ['عقب از موعد', toFa(L.filter(x => x.wk === 0).length)], ['نیازمند پیگیری', toFa(L.filter(x => x.lvl !== 'ok').length)]],
      tables: LA_COLS.map(([t], i) => ({t: t + (i ? ' (' + laWeekRange(i) + ')' : ''), head: ['فعالیت', 'طبقه', 'طرف', 'مسئول', 'موعد', 'آمادگی'], rows: L.filter(x => x.wk === i).map(x => [x.t, x.fl, x.side, x.who, x.dl < 0 ? toFa(-x.dl) + ' روز گذشته' : toFa(x.dl) + ' روز مانده', x.chk.map(c => (c.c === 'ok' ? '✓ ' : c.c === 'off' ? '— ' : '✗ ') + c.t).join(' | ')])}))};
  }
  function laPrint(){ rcPdf(laModel()); }
  async function laXls(){ try{ await rcXls(laModel()); }catch(e){ showDialog('err', 'اکسل ساخته نشد', friendlyErr(e)); } }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-laopen]'); if(!b) return; e.preventDefault(); e.stopPropagation(); laOpen(); }, true);

  /* ====== کنترل صورت وضعیت با متره ======
     برای صورت وضعیتی که قراردادش در «متره و برآورد» صورت وضعیت متره دارد: مبلغ درخواستی با
     مبلغ متره‌شدهٔ «تا کنون» (همان شماره، وگرنه آخرین) مقایسه می‌شود؛ بیش از ۳٪ بالاتر = هشدار. */
  const STQ = {t: 0};
  function stqEnsure(){ if(STQ.t && Date.now() - STQ.t < 300000) return; STQ.t = Date.now(); try{ mqEnsure().then(() => { try{ if(typeof applyAdminFilters !== 'function' || !document.querySelector('#admList-statement .afr')) return;
      /* بازسازی کامل فهرست مدارک (روی اندروید ~۷۰۰ms) فقط وقتی برچسب «بیش از مقادیر» واقعاً روی صورت‌وضعیتی می‌نشیند */
      let need = true; try{ need = (adminAll || []).some(x => x && x.kind === 'statement' && x.row && !isPaid(x.row) && (stqOf(x.row) || {}).over); }catch(e){ need = true; }
      if(need) applyAdminFilters(); }catch(e){} }); }catch(e){} }
  function stqOf(r){
    try{
      if(!mq.ld || !mq.w.size) return null;
      const cno = toEn(String(pick(r,AD.sCno) || '')).replace(/\s+/g, ''); if(!cno) return null;
      const ct = (adminAll || []).find(x => x.kind === 'contract' && toEn(String(pick(x.row,AD.cNo) || '')).replace(/\s+/g, '') === cno); if(!ct) return null;
      const cid = String(pick(ct.row,AD.id));
      const W = Array.from(mq.w.values()).filter(w => String(w.ct || '') === cid); if(!W.length) return null;
      const no = toEn(String(pick(r,AD.sNo) || '')).replace(/\D/g, '');
      const w = W.find(x => toEn(String(x.no || '')).replace(/\D/g, '') === no) || W.slice().sort((a, b) => String(b.dt || '').localeCompare(String(a.dt || '')))[0];
      const t = mqWTot(w); const claim = moneyNum(pick(r,AD.sAmount)); if(!claim || !(t.c || t.a)) return null;
      /* مبلغ صورت وضعیت معمولاً تجمعی است؛ با «تا کنون» مقایسه می‌شود، و اگر به «این دوره» نزدیک‌تر بود با آن */
      const ref = Math.abs(claim - t.c) <= Math.abs(claim - t.a) ? t.c : t.a;
      return {claim, meas: ref, over: ref > 0 && claim > ref * 1.03, pct: ref ? Math.round((claim - ref) / ref * 100) : 0, wno: w.no || ''};
    }catch(e){ return null; }
  }
  window.stqOf = stqOf;

  const RC = {per: 'all', busy: false};
  const RC_PER = [['all', 'همه'], ['y', 'امسال'], ['q', 'سه ماه اخیر'], ['m', 'این ماه']];
  const rcIc = d => svgIc(d, '1.9');
  const RC_I = {
    debt: rcIc('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>'),
    st: rcIc('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>'),
    ct: rcIc('<path d="M6 3h9l4 4v14H6z"/><path d="M9 12l2 2 4-4M9 17h6"/>'),
    task: rcIc('<path d="M4 7l2.5 2.5L11 5M4 17l2.5 2.5L11 15M14 7h6M14 17h6"/>'),
    hse: rcIc('<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M12 9v4M12 16h.01"/>'),
    qc: rcIc('<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>'),
    prc: rcIc('<path d="M4 5h2l2 11h10l2-8H7"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="16.5" cy="19.5" r="1.3"/>'),
    wh: rcIc('<path d="M3 9l9-5 9 5v11H3z"/><path d="M8 20v-6h8v6"/>'),
    co: rcIc('<path d="M4 12a8 8 0 0114-5.3M20 12a8 8 0 01-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>'),
    mc: rcIc('<rect x="2.5" y="11" width="13" height="6" rx="1.5"/><path d="M15.5 13h3l3 3v1h-6M6 20a2 2 0 100-4 2 2 0 000 4zM17 20a2 2 0 100-4 2 2 0 000 4zM5 11V7h6l2 4"/>'),
    all: rcIc('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    pdf: rcIc('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M9.5 16.5v-4h1.2a1.2 1.2 0 010 2.4H9.5"/>'),
    xls: rcIc('<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8.5 8l7 8M15.5 8l-7 8"/>')
  };
  const rcMoney = n => toFa(Math.round((+n || 0) / 10).toLocaleString('en-US'));     // تومان، کامل با جداکننده
  const rcToman = n => Math.round((+n || 0) / 10);
  const rcDk = v => { const d = normDate(v || ''); return d ? toEn(d) : ''; };
  function rcPerOk(v){
    if(RC.per === 'all') return true;
    const d = rcDk(v); if(!d) return false;
    const t = toEn(todayShamsi());
    if(RC.per === 'y') return d.slice(0, 4) === t.slice(0, 4);
    if(RC.per === 'm') return d.slice(0, 7) === t.slice(0, 7);
    const dd = daysSince(d); return dd != null && dd <= 92;
  }
  const rcPerT = () => (RC_PER.find(x => x[0] === RC.per) || RC_PER[0])[1];
  /* داده‌ها: اگر اسناد هنوز خوانده نشده، یک بار خوانده می‌شوند */
  async function rcEnsure(need){
    const J = [];
    if(need.adm && !(adminAll || []).length && typeof loadAdmin === 'function') J.push(loadAdmin());
    if(need.hse && !hseState.t) J.push(hseLoad());
    if(need.qc && !qc.t) J.push(qcLoad());
    if(need.prc && !prcState.t) J.push(prcLoad());
    if(need.wh && !wh.t) J.push(whLoad());
    if(need.co && !co.t) J.push(coLoad());
    if(need.mc && !mc.t) J.push(mcLoad());
    if(need.mq && !mq.ld) J.push(mqEnsure());
    if(need.bud) J.push(budLoad(true));
    await Promise.all(J.map(p => Promise.resolve(p).catch(() => null)));
  }
  const rcRows = k => (adminAll || []).filter(x => x.kind === k).map(x => x.row);
  const rcOkRev = r => { const v = String(effectiveReview(r) || ''); return v === 'تایید شده' || v === 'پرداخت شده'; };
  /* ---------- مدل هر گزارش: {title, sub, kpi:[[label,value]], tables:[{t, head, rows, money:[i.], sum}]} ---------- */
  function rcDebt(){
    const st = stLive(rcRows('statement')).filter(r => rcPerOk(pick(r,AD.sDate) || pick(r,AD.date)));
    const by = new Map(); let A = 0, P = 0, R = 0, RA = 0;
    const det = [];
    st.forEach(r => {
      const a = moneyNum(pick(r,AD.sAmount)), p = paidOf(r), rest = isPaid(r) ? 0 : Math.max(a - p, 0);
      const who = String(pick(r,AD.sParty) || '').trim() || 'بدون طرف قرارداد';
      const ok = rcOkRev(r), d = rcDk(pick(r,AD.sDate) || pick(r,AD.date)), age = d ? daysSince(d) : null;
      A += a; P += p; R += rest; if(ok) RA += rest;
      const o = by.get(who) || {n: 0, a: 0, p: 0, r: 0, ra: 0, rb: 0, old: 0, un: 0}; by.set(who, o);
      o.n++; o.a += a; o.p += p; o.r += rest; if(ok) o.ra += rest; else o.rb += rest; if(rest > 0){ o.un++; if(age != null && age > o.old) o.old = age; }
      if(rest > 0) det.push([who, String(pick(r,AD.sName) || ''), toFa(String(pick(r,AD.sNo) || '')), String(pick(r,AD.sType) || ''), d ? toFa(d) : '', String(effectiveReview(r) || 'ثبت اولیه'), a, p, rest, age == null ? '' : toFa(age)]);
    });
    const sum = Array.from(by.entries()).filter(([, o]) => o.r > 0).sort((x, y) => y[1].r - x[1].r)
      .map(([w, o], i) => [toFa(i + 1), w, toFa(o.un), o.a, o.p, o.r, o.ra, o.rb, o.old ? toFa(o.old) : '']);
    det.sort((x, y) => String(x[0]).localeCompare(String(y[0]), 'fa') || y[8] - x[8]);
    return {title: 'بدهکاری‌ها — مانده مطالبات پیمانکاران', sub: 'صورت وضعیت‌های پرداخت‌نشده · مبالغ به تومان · ' + rcPerT(),
      kpi: [['جمع صورت وضعیت‌ها', rcMoney(A)], ['پرداخت‌شده', rcMoney(P)], ['مانده کل', rcMoney(R)], ['مانده تأییدشده (بدهی قطعی)', rcMoney(RA)], ['پیمانکار بستانکار', toFa(sum.length)]],
      tables: [{t: 'خلاصه به تفکیک پیمانکار', head: ['ردیف', 'پیمانکار', 'صورت وضعیت باز', 'جمع مبلغ', 'پرداخت‌شده', 'مانده', 'مانده تأییدشده', 'مانده در بررسی', 'قدیمی‌ترین (روز)'], rows: sum, money: [3, 4, 5, 6, 7], sum: true},
        {t: 'جزئیات صورت وضعیت‌های باز', head: ['پیمانکار', 'قرارداد', 'شماره', 'نوع', 'تاریخ ارسال', 'وضعیت رسیدگی', 'مبلغ', 'پرداختی', 'مانده', 'روز از ارسال'], rows: det, money: [6, 7, 8], sum: true}]};
  }
  function rcSt(){
    const L = stLive(rcRows('statement')).filter(r => rcPerOk(pick(r,AD.sDate) || pick(r,AD.date)));
    const rows = L.map(r => { const a = moneyNum(pick(r,AD.sAmount)), p = paidOf(r); return [String(pick(r,AD.sParty) || ''), String(pick(r,AD.sName) || ''), toFa(String(pick(r,AD.sNo) || '')), String(pick(r,AD.sType) || ''), toFa(rcDk(pick(r,AD.sDate) || pick(r,AD.date))), String(effectiveReview(r) || ''), isPaid(r) ? 'تسویه' : 'باز', a, p, isPaid(r) ? 0 : Math.max(a - p, 0)]; })
      .sort((x, y) => String(y[4]).localeCompare(String(x[4])));
    const S = (i) => rows.reduce((t, r) => t + (+r[i] || 0), 0);
    return {title: 'صورت وضعیت‌ها', sub: toFa(rows.length) + ' صورت وضعیت · مبالغ به تومان · ' + rcPerT(), kpi: [['تعداد', toFa(rows.length)], ['جمع مبلغ', rcMoney(S(7))], ['پرداخت‌شده', rcMoney(S(8))], ['مانده', rcMoney(S(9))]],
      tables: [{t: 'فهرست صورت وضعیت‌ها', head: ['پیمانکار', 'قرارداد', 'شماره', 'نوع', 'تاریخ ارسال', 'رسیدگی', 'پرداخت', 'مبلغ', 'پرداختی', 'مانده'], rows, money: [7, 8, 9], sum: true}]};
  }
  function rcCt(){
    const cts = rcRows('contract').filter(r => !ctIsInvoice(r) && !String(pick(r,AD.cAdd) || '').trim() && rcPerOk(pick(r,AD.cDate) || pick(r,AD.cStart) || pick(r,AD.date)));
    const st = stLive(rcRows('statement'));
    const key = v => toEn(String(v || '')).replace(/\s+/g, '');
    const byNo = new Map(); st.forEach(r => { const k = key(pick(r,AD.sCno)); if(!k) return; const o = byNo.get(k) || {a: 0, p: 0}; o.a += moneyNum(pick(r,AD.sAmount)); o.p += paidOf(r); byNo.set(k, o); });
    const rows = cts.map(r => { let c = moneyNum(pick(r,AD.cAmount)); try{ c = window.ctTotalAmt(r).total || c; }catch(e){} const s = byNo.get(key(pick(r,AD.cNo))) || {a: 0, p: 0}; let end = rcDk(pick(r,AD.cEnd)); try{ const E = window.cctEndOf(r); if(E && E.end) end = rcDk(E.end); }catch(e){}
      const left = end ? -daysSince(end) : null;
      return [String(pick(r,AD.cParty) || ''), String(pick(r,AD.cTitle) || ''), toFa(String(pick(r,AD.cNo) || '')), String(pick(r,AD.cType) || ''), toFa(rcDk(pick(r,AD.cStart))), end ? toFa(end) : '', left == null ? '' : (left < 0 ? 'منقضی ' + toFa(-left) + ' روز' : toFa(left) + ' روز مانده'), c, s.a, s.p, c ? toFa(Math.round(s.a / c * 100)) + '٪' : '']; });
    const S = i => rows.reduce((t, r) => t + (+r[i] || 0), 0);
    return {title: 'قراردادها', sub: toFa(rows.length) + ' قرارداد · مبالغ به تومان · ' + rcPerT(), kpi: [['تعداد', toFa(rows.length)], ['جمع مبلغ قراردادها', rcMoney(S(7))], ['صورت وضعیت‌شده', rcMoney(S(8))], ['پرداخت‌شده', rcMoney(S(9))]],
      tables: [{t: 'فهرست قراردادها', head: ['طرف قرارداد', 'عنوان', 'شماره', 'نوع', 'شروع', 'پایان', 'مهلت', 'مبلغ قرارداد', 'جمع صورت وضعیت', 'پرداخت‌شده', 'مصرف'], rows, money: [7, 8, 9], sum: true}]};
  }
  function rcStq(){
    const rows = [];
    stLive(rcRows('statement')).filter(r => rcPerOk(pick(r,AD.sDate) || pick(r,AD.date))).forEach(r => { const q = stqOf(r); if(!q) return;
      rows.push([String(pick(r,AD.sParty) || ''), String(pick(r,AD.sName) || ''), toFa(String(pick(r,AD.sNo) || '')), toFa(String(q.wno || '')), q.claim, q.meas, q.claim - q.meas, (q.pct > 0 ? '+' : '') + toFa(q.pct) + '٪', q.over ? 'بیش از متره' : 'همخوان']); });
    rows.sort((a, b) => b[6] - a[6]);
    return {title: 'کنترل صورت وضعیت با متره', sub: 'مبلغ درخواستی در برابر مبلغ متره‌شدهٔ همان قرارداد · مبالغ به تومان · ' + rcPerT(), kpi: [['صورت وضعیت قابل مقایسه', toFa(rows.length)], ['بیش از متره (>۳٪)', toFa(rows.filter(r => r[8] !== 'همخوان').length)]],
      tables: [{t: 'مقایسه', head: ['پیمانکار', 'قرارداد', 'شمارهٔ صورت وضعیت', 'صورت وضعیت متره', 'مبلغ درخواستی', 'مبلغ متره‌شده', 'اختلاف', 'درصد', 'نتیجه'], rows, money: [4, 5, 6], sum: true}]};
  }
  function rcCf(){
    const D = cfData(), B = (bud && bud.doc) || {lines: [], fc: {}};
    const now = toEn(todayShamsi()).slice(0, 7), restCommit = Math.max(0, D.committed - D.paid - D.unpaid);
    const claim = new Map(); stLive(rcRows('statement')).forEach(r => { const k = rcDk(pick(r,AD.sDate) || pick(r,AD.date)).slice(0, 7); if(k) claim.set(k, (claim.get(k) || 0) + moneyNum(pick(r,AD.sAmount))); });
    const rows = []; let cum = 0;
    for(let i = -11; i <= 6; i++){ const k = faMonAdd(now, i), fut = i >= 1; const auto = !fut ? 0 : (i === 1 ? D.unpaid : 0) + restCommit / 6;
      const a = fut ? 0 : (D.pays.get(k) || 0), f = fut ? (B.fc && B.fc[k] != null && B.fc[k] !== '' ? +B.fc[k] : Math.round(auto)) : 0; cum += a + f;
      rows.push([faMonName(k), i === 0 ? 'ماه جاری' : fut ? 'پیش‌بینی' : 'واقعی', claim.get(k) || 0, a, f, cum]); }
    const first = rows.findIndex(r => r[2] || r[3] || r[4]); const R2 = first > 0 ? rows.slice(Math.min(first, 6)) : rows;
    const n3 = rows.slice(12, 15).reduce((t, r) => t + r[4], 0);
    return {title: 'جریان نقدی ماهانه', sub: '۱۲ ماه گذشته و ۶ ماه آینده · مبالغ به تومان · پیش‌بینی: عدد ثبت‌شده در بودجه، وگرنه بدهی صورت وضعیت‌ها و باقی تعهد', kpi: [['تعهد (قرارداد + تغییرات)', rcMoney(D.committed)], ['پرداخت‌شده', rcMoney(D.paid)], ['بدهی صورت وضعیت‌ها', rcMoney(D.unpaid)], ['نیاز نقدی ۳ ماه آینده', rcMoney(n3)]],
      tables: [{t: 'ماه به ماه', head: ['ماه', 'نوع', 'صورت وضعیت ارسالی', 'پرداخت واقعی', 'پیش‌بینی پرداخت', 'تجمعی'], rows: R2, money: [2, 3, 4, 5], sum: true}]};
  }
  function rcTasks(){
    const now0 = new Date(); now0.setHours(0, 0, 0, 0);
    const L = (tasksAll || []).filter(r => taskStatus(r).cls !== 'done');
    const rows = L.map(r => { const d = taskDue(r), dl = d ? Math.round((d - now0) / 86400000) : null;
      return [String(pick(r,T.title) || ''), [pick(r,T.m1), pick(r,T.m2)].filter(Boolean).join('، '), String(pick(r,T.side) || ''), String(pick(r,T.pos) || ''), taskStatus(r).label || '', d ? toFa(taskDate(normDate(pick(r,['موعد اتمام','موعد'])) || '') || '') : '', dl == null ? '' : dl < 0 ? toFa(-dl) + ' روز گذشته' : toFa(dl) + ' روز مانده', dl]; })
      .sort((a, b) => (a[7] == null ? 1e9 : a[7]) - (b[7] == null ? 1e9 : b[7])).map(r => r.slice(0, 7));
    const late = L.filter(r => { const d = taskDue(r); return d && d < now0; }).length;
    return {title: 'فعالیت‌های باز', sub: toFa(rows.length) + ' فعالیت', kpi: [['فعالیت باز', toFa(rows.length)], ['عقب از موعد', toFa(late)]],
      tables: [{t: 'فهرست فعالیت‌های باز', head: ['فعالیت', 'مسئول', 'طرف', 'محل', 'وضعیت', 'موعد', 'فاصله تا موعد'], rows}]};
  }
  /* بخش‌های میز کار: ستون‌ها از خود رکوردها؛ برچسب‌های آشنا فارسی می‌شوند */
  const RC_LBL = {code: 'کد', no: 'شماره', date: 'تاریخ', by: 'ثبت‌کننده', at: 'زمان ثبت', type: 'نوع', sev: 'شدت', ctr: 'پیمانکار', contract: 'قرارداد', title: 'عنوان', t: 'عنوان', desc: 'شرح', why: 'علت', amt: 'مبلغ', days: 'روز', st: 'وضعیت', appr: 'تصمیم', zone: 'محل', fl: 'طبقه', floor: 'طبقه', note: 'توضیح', unit: 'واحد', requester: 'درخواست‌کننده', n: 'نام', name: 'نام', c: 'کد', q: 'مقدار', qty: 'مقدار', u: 'واحد', min: 'حداقل', who: 'شخص', place: 'محل', act: 'اقدام', res: 'نتیجه', insp: 'بازرس', item: 'قلم', sup: 'تأمین‌کننده', rate: 'نرخ', hrs: 'ساعت'};
  const RC_SKIP = /^(__|id$|files$|log$|sig$|fine$|items$|proj$|photos?$|img|pics?$|draft)/;
  function rcFlat(list, dateKey){
    const L = (list || []).filter(o => dateKey === false || rcPerOk(o[dateKey || 'date'] || o.at));
    const keys = []; L.slice(0, 400).forEach(o => Object.keys(o).forEach(k => { if(RC_SKIP.test(k) || keys.indexOf(k) !== -1) return; const v = o[k]; if(v == null || typeof v === 'object') return; keys.push(k); }));
    const head = keys.map(k => RC_LBL[k] || k);
    const rows = L.map(o => keys.map(k => { const v = o[k]; if(v == null) return ''; if(/date|^at$/.test(k)) return toFa(rcDk(v) || String(v)); return typeof v === 'number' ? v : String(v); }));
    return {head, rows};
  }
  function rcMod(k){
    if(k === 'hse'){ const f = rcFlat(hseState.list); const hi = hseState.list.filter(x => x.sev === 'high' && rcPerOk(x.date)).length; return {title: 'ایمنی و بهداشت (HSE)', sub: toFa(f.rows.length) + ' رخداد · ' + rcPerT(), kpi: [['رخداد', toFa(f.rows.length)], ['شدید', toFa(hi)]], tables: [Object.assign({t: 'رخدادها'}, f)]}; }
    if(k === 'qc'){ const a = rcFlat(qc.irs), b = rcFlat(qc.ncrs); return {title: 'کنترل کیفیت', sub: rcPerT(), kpi: [['درخواست بازرسی', toFa(a.rows.length)], ['عدم انطباق (NCR)', toFa(b.rows.length)], ['NCR باز', toFa(qc.ncrs.filter(n => n.st !== 'بسته').length)]], tables: [Object.assign({t: 'درخواست‌های بازرسی'}, a), Object.assign({t: 'عدم انطباق‌ها'}, b)]}; }
    if(k === 'prc'){ const rows = []; (prcState.list || []).filter(r => rcPerOk(r.date || r.at)).forEach(r => (r.items || []).forEach(it => rows.push([r.code, toFa(rcDk(r.date) || ''), r.requester || r.by || '', r.unit || '', it.n || it.name || it.t || '', it.q != null ? String(it.q) : (it.qty != null ? String(it.qty) : ''), it.u || '', it.st || '', it.sup || '', it.note || ''])));
      return {title: 'تدارکات', sub: toFa(rows.length) + ' قلم · ' + rcPerT(), kpi: [['درخواست', toFa((prcState.list || []).length)], ['قلم', toFa(rows.length)], ['قلم باز', toFa(rows.filter(r => !/تحویل|بسته|لغو/.test(r[7])).length)]],
        tables: [{t: 'اقلام درخواست خرید', head: ['کد', 'تاریخ', 'درخواست‌کننده', 'واحد', 'قلم', 'مقدار', 'واحد اندازه', 'وضعیت', 'تأمین‌کننده', 'توضیح'], rows}]}; }
    if(k === 'wh'){ const rows = (wh.items || []).filter(i => !i.off).map(i => [i.c || '', i.n || i.name || '', i.u || '', (() => { try{ return whStock(i.c); }catch(e){ return ''; } })(), i.min || '']);
      return {title: 'انبار', sub: toFa(rows.length) + ' کالا', kpi: [['کالا', toFa(rows.length)], ['زیر حد', toFa(rows.filter(r => r[4] && +r[3] <= +r[4]).length)]], tables: [{t: 'موجودی کالا', head: ['کد', 'کالا', 'واحد', 'موجودی', 'حداقل'], rows}, Object.assign({t: 'ورود و خروج'}, rcFlat(wh.moves))]}; }
    if(k === 'co'){ const f = rcFlat(co.list); return {title: 'تغییرات و ادعا', sub: toFa(f.rows.length) + ' مورد · ' + rcPerT(), kpi: [['مورد', toFa(f.rows.length)], ['منتظر تصمیم', toFa(co.list.filter(coOpen).length)]], tables: [Object.assign({t: 'تغییرات و ادعاها'}, f)]}; }
    if(k === 'mc'){ return {title: 'ماشین‌آلات', sub: rcPerT(), kpi: [['دستگاه', toFa(mc.items.filter(i => !i.off).length)], ['کارکرد ثبت‌شده', toFa(mc.logs.filter(l => rcPerOk(l.date)).length)]], tables: [Object.assign({t: 'دستگاه‌ها'}, rcFlat(mc.items, false)), Object.assign({t: 'کارکرد و خرابی'}, rcFlat(mc.logs))]}; }
    return null;
  }
  function rcAll(){
    const parts = [];
    const push = m => { if(m && m.tables.some(t => t.rows.length)) parts.push(m); };
    if(rcCan('debt')) push(rcDebt());
    if(rcCan('ct')) push(rcCt());
    if(rcCan('task')) push(rcTasks());
    ['hse', 'qc', 'prc', 'wh', 'co', 'mc'].forEach(k => { if(rcCan(k)) push(rcMod(k)); });
    const pj = (function(){ try{ return pjCur() || {}; }catch(e){ return {}; } })();
    return {title: 'گزارش جامع پروژه' + (pj.name ? ' — ' + pj.name : ''), sub: rcPerT() + ' · مبالغ به تومان', kpi: parts.flatMap(p => p.kpi.slice(0, 2).map(x => [p.title.split(' — ')[0] + ': ' + x[0], x[1]])), tables: parts.flatMap(p => p.tables.map(t => Object.assign({}, t, {t: p.title.split(' — ')[0] + ' · ' + t.t}))), parts};
  }
  /* ---------- دسترسی هر گزارش ---------- */
  function rcCan(k){
    try{
      if(isAdminUser()) return true;
      if(k === 'bud' || k === 'vnd') return can('rep.cf') || can('rep.adm');
      if(k === 'ctm') return can('tab.view') || can('tab.write') || can('rep.adm');
      if(['rsk', 'rfi', 'smt', 'itp', 'dly', 'mnt'].indexOf(k) !== -1){ const R = REGS[{rsk: 'rsk', rfi: 'rfi', smt: 'smt', itp: 'itp', dly: 'dly', mnt: 'mnt'}[k]]; try{ return !!(R && (R.canNew() || regCanQc() || can('rep.adm'))); }catch(e){ return false; } }
      if(k === 'debt' || k === 'st' || k === 'ct') return can('rep.cf') || can('rep.adm') || can('tab.admin');
      if(k === 'cf') return can('rep.cf');
      if(k === 'task' || k === 'la') return can('tab.tasks');
      if(k === 'stq') return (can('rep.cf') || can('rep.adm') || can('tab.admin')) && !!(window.qtVisible && qtVisible());
      if(k === 'hse') return can('write.hse') || can('rep.hse');
      if(k === 'qc') return !!(window.qcVisible && qcVisible());
      if(k === 'prc') return can('rep.prc') || can('write.prc');
      if(k === 'wh') return !!(window.whVisible && whVisible());
      if(k === 'co') return !!(window.coVisible && coVisible());
      if(k === 'mc') return can('rep.mc') || !!(window.mcVisible && mcVisible());
      if(k === 'all') return can('rep.cf') || can('rep.pc') || can('mgr.critical');
    }catch(e){}
    return false;
  }
  /* ====== گزارش‌های دفترهای کارگاهی (ریسک، RFI، مدارک، ITP، تأخیر و هوا، بودجه، تعمیرات، ارزیابی) ====== */
  const rgL = k => (fxC.get(REGS[k].kind) || []).map(x => x.o);
  const rgSt = (k, s) => { const S0 = REGS[k].st.find(x => x[0] === s); return S0 ? S0[1] : s || ''; };
  const rgN = v => +toEn(v || 0) || 0;
  const rgDays = (a, b) => { try{ return faDiff(a, b); }catch(e){ return null; } };
  function rcRisk(){ const L = rgL('rsk'); if(!L.length) return null;
    const act = L.filter(o => o.st === 'open' || o.st === 'mit'), sc = o => regScore(o), lvl = s => s >= 15 ? 'بالا' : s >= 8 ? 'متوسط' : 'پایین';
    const hm = []; for(let p = 5; p >= 1; p--){ const r = ['احتمال ' + toFa(p)]; for(let i = 1; i <= 5; i++) r.push(toFa(act.filter(o => rgN(o.p) === p && rgN(o.i) === i).length || '') || '·'); hm.push(r); }
    const cats = {}; act.forEach(o => { const c = o.cat || 'سایر'; cats[c] = cats[c] || [0, 0, 0]; cats[c][0]++; if(sc(o) >= 15) cats[c][1]++; cats[c][2] += sc(o); });
    const over = act.filter(o => o.due && daysSince(o.due) > 0);
    return {title: 'گزارش ریسک پروژه', sub: toFa(act.length) + ' ریسک فعال از ' + toFa(L.length),
      kpi: [['ریسک فعال', toFa(act.length)], ['ریسک بالا (۱۵ به بالا)', toFa(act.filter(o => sc(o) >= 15).length)], ['بدون اقدام کاهشی', toFa(act.filter(o => !String(o.resp || '').trim()).length)], ['بازبینی گذشته', toFa(over.length)], ['رخ‌داده', toFa(L.filter(o => o.st === 'hit').length)], ['میانگین امتیاز', toFa((act.reduce((t, o) => t + sc(o), 0) / Math.max(1, act.length)).toFixed(1))]],
      tables: [{t: 'نقشهٔ حرارتی (احتمال × اثر) ریسک‌های فعال', heat: 1, head: ['', 'اثر ۱', 'اثر ۲', 'اثر ۳', 'اثر ۴', 'اثر ۵'], rows: hm},
        {t: '۱۰ ریسک اول', head: ['شماره', 'شرح', 'دسته', 'احتمال', 'اثر', 'امتیاز', 'سطح', 'مسئول', 'اقدام کاهشی', 'وضعیت'], rows: act.slice().sort((a, b) => sc(b) - sc(a)).slice(0, 10).map(o => [o.no || '', o.item || '', o.cat || '', toFa(o.p || ''), toFa(o.i || ''), sc(o), lvl(sc(o)), o.own || '', o.resp || '—', rgSt('rsk', o.st)])},
        {t: 'ریسک بر اساس دسته', head: ['دسته', 'تعداد فعال', 'ریسک بالا', 'میانگین امتیاز'], rows: Object.entries(cats).sort((a, b) => b[1][2] - a[1][2]).map(([c, v]) => [c, v[0], v[1], toFa((v[2] / v[0]).toFixed(1))])},
        {t: 'همهٔ ریسک‌ها', head: ['شماره', 'شرح', 'دسته', 'امتیاز', 'مسئول', 'تاریخ بازبینی', 'وضعیت'], rows: L.slice().sort((a, b) => sc(b) - sc(a)).map(o => [o.no || '', o.item || '', o.cat || '', sc(o), o.own || '', o.due ? toFa(o.due) : '', rgSt('rsk', o.st)])}]}; }
  function rcRfi(){ const L = rgL('rfi'); if(!L.length) return null; const open = L.filter(o => o.st === 'open'), late = open.filter(o => o.due && daysSince(o.due) > 0);
    const resp = L.map(o => { const a = (o.log || []).find(l => l.st === 'ans'); return a && o.log[0] ? rgDays(o.log[0].d, a.d) : null; }).filter(x => x != null);
    const by = {}; L.forEach(o => { const k = o.to || '—'; by[k] = by[k] || [0, 0, 0]; by[k][0]++; if(o.st === 'open') by[k][1]++; if(o.st === 'open' && o.due && daysSince(o.due) > 0) by[k][2]++; });
    return {title: 'گزارش RFI', sub: toFa(L.length) + ' درخواست اطلاعات فنی',
      kpi: [['کل', toFa(L.length)], ['منتظر پاسخ', toFa(open.length)], ['گذشته از مهلت', toFa(late.length)], ['میانگین زمان پاسخ', resp.length ? toFa((resp.reduce((a, b) => a + b, 0) / resp.length).toFixed(1)) + ' روز' : '—'], ['اثر بر زمان یا هزینه', toFa(L.filter(o => o.imp && o.imp !== 'ندارد').length)]],
      tables: [{t: 'RFIهای منتظر پاسخ', head: ['شماره', 'موضوع', 'رشته', 'ارجاع به', 'مهلت', 'روز تأخیر'], rows: open.sort((a, b) => String(a.due).localeCompare(String(b.due))).map(o => [o.no || '', o.item || '', o.disc || '', o.to || '', o.due ? toFa(o.due) : '', o.due && daysSince(o.due) > 0 ? daysSince(o.due) : ''])},
        {t: 'بر اساس پاسخ‌دهنده', head: ['مشاور / طراح', 'کل', 'باز', 'گذشته از مهلت'], rows: Object.entries(by).map(([k, v]) => [k, v[0], v[1], v[2]])},
        {t: 'همهٔ RFIها', head: ['شماره', 'موضوع', 'رشته', 'وضعیت', 'اثر', 'پاسخ'], rows: L.map(o => [o.no || '', o.item || '', o.disc || '', rgSt('rfi', o.st), o.imp || '', o.ans || ''])}]}; }
  function rcSmt(){ const L = rgL('smt'); if(!L.length) return null; const c = s => L.filter(o => o.st === s).length, by = {};
    L.forEach(o => { const k = o.ctr || '—'; by[k] = by[k] || {n: 0, A: 0, B: 0, C: 0, sub: 0}; by[k].n++; by[k][o.st] = (by[k][o.st] || 0) + 1; });
    return {title: 'گزارش ارسال مدارک فنی', sub: toFa(L.length) + ' مدرک',
      kpi: [['کل', toFa(L.length)], ['منتظر بررسی', toFa(c('sub'))], ['A تأیید', toFa(c('A'))], ['B با اصلاحات', toFa(c('B'))], ['C رد', toFa(c('C'))], ['نرخ تأیید اولیه', L.length ? toFa(Math.round(c('A') / L.length * 100)) + '٪' : '—']],
      tables: [{t: 'بر اساس پیمانکار', head: ['پیمانکار', 'کل', 'A', 'B', 'C', 'منتظر'], rows: Object.entries(by).map(([k, v]) => [k, v.n, v.A, v.B, v.C, v.sub])},
        {t: 'همهٔ مدارک', head: ['شماره', 'عنوان', 'نوع', 'پیمانکار', 'ویرایش', 'وضعیت', 'نظر'], rows: L.map(o => [o.no || '', o.item || '', o.tp || '', o.ctr || '', o.rev ? toFa(o.rev) : '', rgSt('smt', o.st), o.cm || ''])}]}; }
  function rcItp(){ const L = rgL('itp'); if(!L.length) return null; const done = L.filter(o => o.st === 'pass' || o.st === 'fail'), by = {};
    L.forEach(o => { const k = o.ctr || '—'; by[k] = by[k] || [0, 0, 0]; by[k][0]++; if(o.st === 'pass') by[k][1]++; if(o.st === 'fail') by[k][2]++; });
    return {title: 'گزارش بازرسی و آزمون (ITP)', sub: toFa(L.length) + ' نقطهٔ بازرسی',
      kpi: [['کل', toFa(L.length)], ['منتظر بازرسی', toFa(L.filter(o => o.st === 'req').length)], ['نقطهٔ توقف منتظر', toFa(L.filter(o => o.st === 'req' && /^H/.test(o.pt || '')).length)], ['قبول', toFa(L.filter(o => o.st === 'pass').length)], ['رد', toFa(L.filter(o => o.st === 'fail').length)], ['نرخ قبول', done.length ? toFa(Math.round(L.filter(o => o.st === 'pass').length / done.length * 100)) + '٪' : '—']],
      tables: [{t: 'بر اساس پیمانکار', head: ['پیمانکار', 'کل', 'قبول', 'رد', 'نرخ قبول'], rows: Object.entries(by).map(([k, v]) => [k, v[0], v[1], v[2], v[1] + v[2] ? toFa(Math.round(v[1] / (v[1] + v[2]) * 100)) + '٪' : '—'])},
        {t: 'همهٔ نقطه‌ها', head: ['شماره', 'فعالیت', 'طبقه', 'پیمانکار', 'نوع نقطه', 'تاریخ', 'وضعیت', 'نظر'], rows: L.map(o => [o.no || '', o.item || '', o.fl ? floorLabel(o.fl) : '', o.ctr || '', (o.pt || '').split(' — ')[0], o.date ? toFa(o.date) : '', rgSt('itp', o.st), o.cm || ''])}]}; }
  function rcDly(){ const L = rgL('dly'), W = (fxC.get(WXD_K) || []).map(x => Object.assign({d: x.id}, x.o)); if(!L.length && !W.length) return null;
    const cause = {}; L.forEach(o => { const k = o.cause || 'سایر'; cause[k] = cause[k] || [0, 0, 0]; cause[k][0]++; cause[k][1] += rgN(o.days); if(o.st === 'ok') cause[k][2] += rgN(o.days); });
    const mon = {}; W.forEach(x => { const m = x.d.slice(0, 7); mon[m] = mon[m] || [0, 0, 0, -99, 99]; mon[m][0]++; if(x.pr >= 1) mon[m][1]++; if(x.tn <= 0) mon[m][2]++; mon[m][3] = Math.max(mon[m][3], x.tx); mon[m][4] = Math.min(mon[m][4], x.tn); });
    const tot = L.filter(o => o.st !== 'no').reduce((t, o) => t + rgN(o.days), 0), ok = L.filter(o => o.st === 'ok').reduce((t, o) => t + rgN(o.days), 0);
    return {title: 'گزارش تأخیرات و وضع هوا', sub: toFa(L.length) + ' رویداد تأخیر · ' + toFa(W.length) + ' روز هوای ثبت‌شده',
      kpi: [['روز تأخیر ثبت‌شده', toFa(tot)], ['تمدید پذیرفته', toFa(ok) + ' روز'], ['درخواست تمدید باز', toFa(L.filter(o => o.st === 'claim').length)], ['ساعت توقف', toFa(L.reduce((t, o) => t + rgN(o.hrs), 0))], ['روز بارانی', toFa(W.filter(x => x.pr >= 1).length)], ['روز یخبندان', toFa(W.filter(x => x.tn <= 0).length)]],
      tables: [{t: 'تأخیر بر اساس علت', head: ['علت', 'رویداد', 'روز تأخیر', 'روز تمدید پذیرفته'], rows: Object.entries(cause).sort((a, b) => b[1][1] - a[1][1]).map(([k, v]) => [k, v[0], v[1], v[2]])},
        {t: 'هوای ماهانه (از پایگاه داده)', head: ['ماه', 'روز ثبت‌شده', 'روز بارانی', 'روز یخبندان', 'بیشینه', 'کمینه'], rows: Object.entries(mon).sort((a, b) => b[0].localeCompare(a[0])).map(([m, v]) => [toFa(m), v[0], v[1], v[2], toFa(Math.round(v[3])) + '°', toFa(Math.round(v[4])) + '°'])},
        {t: 'رویدادهای تأخیر', head: ['تاریخ', 'شرح', 'علت', 'هوا', 'ساعت توقف', 'روز تأخیر', 'وضعیت'], rows: L.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(o => [o.date ? toFa(o.date) : '', o.item || '', o.cause || '', o.wx || '', rgN(o.hrs), rgN(o.days), rgSt('dly', o.st)])}]}; }
  function rcBud(){ const L = rgL('cc'); if(!L.length) return null; const t = k => L.reduce((s, o) => s + rgN(o[k]), 0), b = t('bud');
    const grp = {}; L.forEach(o => { const g = o.grp || 'سایر'; grp[g] = grp[g] || [0, 0, 0]; grp[g][0] += rgN(o.bud); grp[g][1] += rgN(o.com); grp[g][2] += rgN(o.act); });
    return {title: 'بودجه و هزینه', sub: toFa(L.length) + ' کد هزینه',
      kpi: [['بودجه', rcMoney(b * 10)], ['تعهد شده', rcMoney(t('com') * 10)], ['هزینهٔ واقعی', rcMoney(t('act') * 10)], ['مصرف بودجه', b ? toFa(Math.round(t('act') / b * 100)) + '٪' : '—'], ['کدهای بیش از بودجه', toFa(L.filter(o => rgN(o.act) > rgN(o.bud) && rgN(o.bud)).length)]],
      tables: [{t: 'بر اساس سرفصل', head: ['سرفصل', 'بودجه', 'تعهد', 'واقعی', 'درصد مصرف'], money: [1, 2, 3], sum: true, rows: Object.entries(grp).map(([g, v]) => [g, v[0] * 10, v[1] * 10, v[2] * 10, v[0] ? toFa(Math.round(v[2] / v[0] * 100)) + '٪' : '—'])},
        {t: 'کدهای هزینه', head: ['کد', 'شرح', 'سرفصل', 'بودجه', 'تعهد', 'واقعی', 'مانده'], money: [3, 4, 5, 6], sum: true, rows: L.slice().sort((a, b) => String(a.code).localeCompare(String(b.code), 'fa', {numeric: true})).map(o => [o.code || '', o.item || '', o.grp || '', rgN(o.bud) * 10, rgN(o.com) * 10, rgN(o.act) * 10, (rgN(o.bud) - Math.max(rgN(o.com), rgN(o.act))) * 10])}]}; }
  function rcMnt(){ const L = rgL('mnt'); if(!L.length) return null; const last = {}; L.forEach(o => { const k = o.item + '|' + (o.code || ''); if(!last[k] || String(o.date) > String(last[k].date)) last[k] = o; });
    const D = Object.values(last);
    return {title: 'تعمیر و نگهداری ماشین‌آلات', sub: toFa(D.length) + ' دستگاه · ' + toFa(L.length) + ' سابقه',
      kpi: [['دستگاه', toFa(D.length)], ['از کار افتاده', toFa(D.filter(o => o.st === 'down' || o.st === 'wait').length)], ['سررسید گذشته', toFa(D.filter(o => o.nx && daysSince(o.nx) > 0).length)], ['هزینهٔ کل', rcMoney(L.reduce((t, o) => t + rgN(o.cost), 0) * 10)]],
      tables: [{t: 'وضعیت هر دستگاه', head: ['دستگاه', 'کد', 'آخرین کار', 'تاریخ', 'سررسید بعدی', 'وضعیت'], rows: D.sort((a, b) => String(a.nx || '9').localeCompare(String(b.nx || '9'))).map(o => [o.item || '', o.code || '', o.tp || '', o.date ? toFa(o.date) : '', o.nx ? toFa(o.nx) + (daysSince(o.nx) > 0 ? ' (گذشته)' : '') : '', rgSt('mnt', o.st)])},
        {t: 'سوابق', head: ['تاریخ', 'دستگاه', 'نوع کار', 'کارکرد', 'هزینه', 'شرح'], money: [4], sum: true, rows: L.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(o => [o.date ? toFa(o.date) : '', o.item || '', o.tp || '', o.hrs ? toFa(o.hrs) : '', rgN(o.cost) * 10, o.note || ''])}]}; }
  function rcVnd(){ const L = rgL('vnd'); if(!L.length) return null; const M = {}; L.forEach(o => { const k = o.item || '—'; M[k] = M[k] || []; M[k].push(o); });
    const av = (A, f) => A.reduce((t, o) => t + rgN(o[f]), 0) / A.length, R = Object.entries(M).map(([k, A]) => [k, A[0].tp || '', A.length, av(A, 'q'), av(A, 't'), av(A, 's'), av(A, 'c'), A.reduce((t, o) => t + regAvg(o), 0) / A.length]).sort((a, b) => b[7] - a[7]);
    return {title: 'ارزیابی پیمانکاران و تأمین‌کنندگان', sub: toFa(R.length) + ' طرف · ' + toFa(L.length) + ' ارزیابی',
      kpi: [['طرف ارزیابی‌شده', toFa(R.length)], ['میانگین کل', toFa((R.reduce((t, r) => t + r[7], 0) / Math.max(1, R.length)).toFixed(1)) + ' از ۵'], ['عملکرد ضعیف (زیر ۲٫۵)', toFa(R.filter(r => r[7] < 2.5).length)]],
      tables: [{t: 'رتبه‌بندی', head: ['رتبه', 'نام', 'نقش', 'دفعات', 'کیفیت', 'زمان', 'ایمنی', 'همکاری', 'میانگین'], rows: R.map((r, i) => [i + 1, r[0], r[1], r[2]].concat(r.slice(3).map(v => toFa(v.toFixed(1)))))}]}; }
  /* ====== گزارش‌های بخش «گزارش‌ها» برای دفترهای تازه: ریسک، فنی و مهندسی، تأخیرات و هوا، برنامهٔ زمان‌بندی ====== */
  const RR_KINDS = ['rsk', 'eng', 'dly', 'sch', 'cst', 'mnt', 'vnd', 'rcn', 'site', 'pf'];
  function rrKpi(lb, v, sub, cls){ return '<div class="pc-k ' + (cls || '') + '"><u>' + lb + '</u><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; }
  function rrHead(t, sub, k){ if(!RC_LIST.some(x => x.k === k)) return '<div class="pc-head"><div><b>' + t + '</b><small>' + sub + '</small></div></div>'; return '<div class="pc-head"><div><b>' + t + '</b><small>' + sub + '</small></div><span class="rr-acts"><button type="button" class="mini" data-rcrun="' + k + '|pdf">PDF</button><button type="button" class="mini" data-rcrun="' + k + '|xls">اکسل</button></span></div>'; }
  const rrTbl = (head, rows) => rows.length ? '<div class="pc-tw"><table class="pc-t"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' : '<div class="pc-none">موردی نیست.</div>';
  const rrEmpty = (t, k, how) => '<div class="pc rr"><div class="pc-head"><div><b>' + t + '</b></div></div><div class="empty">' + how + '<br><button type="button" class="mini go" data-rropen="' + k + '" style="margin-top:10px">باز کردن بخش</button></div></div>';
  async function regRepHtml(kind){
    const ld = ks => Promise.all(ks.map(k => fxList(REGS[k].kind, true).catch(() => [])));
    if(kind === 'rsk'){ await ld(['rsk']); const L = rgL('rsk'); if(!L.length) return rrEmpty('گزارش ریسک', 'rsk', 'هنوز ریسکی ثبت نشده است.');
      const act = L.filter(o => o.st === 'open' || o.st === 'mit'), sc = o => regScore(o), hi = act.filter(o => sc(o) >= 15), noR = act.filter(o => !String(o.resp || '').trim()), over = act.filter(o => o.due && daysSince(o.due) > 0);
      let hm = '<div class="rr-hm"><span class="rr-ax">ردیف: احتمال · ستون: اثر</span><span></span>' + [1, 2, 3, 4, 5].map(i => '<span class="rr-hh">' + toFa(i) + '</span>').join('');
      for(let p = 5; p >= 1; p--){ hm += '<span class="rr-hh">' + toFa(p) + '</span>'; for(let i = 1; i <= 5; i++){ const n = act.filter(o => rgN(o.p) === p && rgN(o.i) === i).length, s = p * i; hm += '<span class="rr-c ' + (s >= 15 ? 'h' : s >= 8 ? 'm' : 'l') + '" title="احتمال ' + toFa(p) + ' × اثر ' + toFa(i) + ' = ' + toFa(s) + '">' + (n ? toFa(n) : '') + '</span>'; } }
      hm += '</div>';
      const cats = {}; act.forEach(o => { const c = o.cat || 'سایر'; cats[c] = cats[c] || {v: 0, n: 0}; cats[c].v += sc(o); cats[c].n++; });
      const st = s => (REGS.rsk.st.find(x => x[0] === s) || [0, s])[1];
      return '<div class="pc rr">' + rrHead('گزارش ریسک پروژه', toFa(act.length) + ' ریسک فعال از ' + toFa(L.length), 'rsk')
        + '<div class="pc-kpis">' + rrKpi('ریسک فعال', toFa(act.length)) + rrKpi('ریسک بالا', toFa(hi.length), 'امتیاز ۱۵ به بالا', hi.length ? 'bad' : 'ok') + rrKpi('بدون اقدام کاهشی', toFa(noR.length), '', noR.length ? 'warn' : 'ok')
          + rrKpi('بازبینی گذشته', toFa(over.length), '', over.length ? 'warn' : 'ok') + rrKpi('رخ‌داده', toFa(L.filter(o => o.st === 'hit').length)) + rrKpi('میانگین امتیاز', toFa((act.reduce((t, o) => t + sc(o), 0) / Math.max(1, act.length)).toFixed(1)), 'از ۲۵') + '</div>'
        + '<div class="rr-2"><section class="pc-sec"><h4>نقشهٔ حرارتی ریسک‌های فعال</h4>' + hm + '</section>'
        + '<section class="pc-sec"><h4>امتیاز ریسک بر اساس دسته</h4>' + pcBars(Object.entries(cats).map(([k, v]) => ({k, v: v.v, n: v.n})).sort((a, b) => b.v - a.v), 'امتیاز', 'ریسک فعالی نیست.') + '</section></div>'
        + '<section class="pc-sec"><h4>ریسک‌های بالا و مهم</h4>' + rrTbl(['شماره', 'شرح', 'دسته', 'امتیاز', 'مسئول', 'اقدام کاهشی', 'بازبینی', 'وضعیت'], act.slice().sort((a, b) => sc(b) - sc(a)).slice(0, 15).map(o => [esc(toFa(o.no || '')), '<b>' + esc(o.item || '') + '</b>', esc(o.cat || ''), '<b class="' + (sc(o) >= 15 ? 'bad' : sc(o) >= 8 ? 'warn' : '') + '">' + toFa(sc(o)) + '</b>', esc(o.own || ''), o.resp ? esc(o.resp) : '<span class="bad">ندارد</span>', o.due ? '<span class="' + (daysSince(o.due) > 0 ? 'bad' : '') + '">' + toFa(o.due) + '</span>' : '—', esc(st(o.st))])) + '</section></div>'; }
    if(kind === 'eng'){ await ld(['rfi', 'smt', 'itp']); const R = rgL('rfi'), S = rgL('smt'), I = rgL('itp'); if(!R.length && !S.length && !I.length) return rrEmpty('گزارش فنی و مهندسی', 'rfi', 'هنوز RFI، مدرک یا ITP ثبتی ندارد.');
      const ro = R.filter(o => o.st === 'open'), rl = ro.filter(o => o.due && daysSince(o.due) > 0);
      const resp = R.map(o => { const a = (o.log || []).find(l => l.st === 'ans'); return a && o.log[0] ? rgDays(o.log[0].d, a.d) : null; }).filter(x => x != null);
      const sc = s => S.filter(o => o.st === s).length, idone = I.filter(o => o.st === 'pass' || o.st === 'fail');
      const byC = {}; S.forEach(o => { const k = o.ctr || '—'; byC[k] = byC[k] || {v: 0, n: 0}; byC[k].n++; if(o.st === 'C' || o.st === 'B') byC[k].v++; });
      const itpC = {}; I.forEach(o => { if(o.st !== 'fail') return; const k = o.ctr || '—'; itpC[k] = (itpC[k] || 0) + 1; });
      return '<div class="pc rr">' + rrHead('گزارش فنی و مهندسی', 'RFI · ارسال مدارک · ITP', 'rfi')
        + '<div class="pc-kpis">' + rrKpi('RFI منتظر پاسخ', toFa(ro.length), rl.length ? toFa(rl.length) + ' گذشته از مهلت' : 'همه در مهلت', rl.length ? 'bad' : 'ok') + rrKpi('میانگین زمان پاسخ RFI', resp.length ? toFa((resp.reduce((a, b) => a + b, 0) / resp.length).toFixed(1)) : '—', 'روز')
          + rrKpi('مدارک منتظر بررسی', toFa(sc('sub')), toFa(sc('A')) + ' A · ' + toFa(sc('B')) + ' B · ' + toFa(sc('C')) + ' C', sc('sub') ? 'warn' : 'ok') + rrKpi('نرخ تأیید اولیهٔ مدارک', S.length ? toFa(Math.round(sc('A') / S.length * 100)) + '٪' : '—')
          + rrKpi('ITP منتظر بازرسی', toFa(I.filter(o => o.st === 'req').length), toFa(I.filter(o => o.st === 'req' && /^H/.test(o.pt || '')).length) + ' نقطهٔ توقف', I.some(o => o.st === 'req' && /^H/.test(o.pt || '')) ? 'warn' : 'ok')
          + rrKpi('نرخ قبول ITP', idone.length ? toFa(Math.round(I.filter(o => o.st === 'pass').length / idone.length * 100)) + '٪' : '—') + '</div>'
        + '<div class="rr-2"><section class="pc-sec"><h4>مدارک با اصلاحات یا ردشده، هر پیمانکار</h4>' + pcBars(Object.entries(byC).map(([k, v]) => ({k, v: v.v, n: v.n})).filter(x => x.v).sort((a, b) => b.v - a.v), 'مدرک', 'مدرک ردشده‌ای نیست.') + '</section>'
        + '<section class="pc-sec"><h4>بازرسی‌های ردشدهٔ ITP، هر پیمانکار</h4>' + pcBars(Object.entries(itpC).map(([k, v]) => ({k, v, n: 0})).sort((a, b) => b.v - a.v), 'مورد', 'بازرسی ردشده‌ای نیست.') + '</section></div>'
        + '<section class="pc-sec"><h4>RFIهای منتظر پاسخ</h4>' + rrTbl(['شماره', 'موضوع', 'رشته', 'ارجاع به', 'مهلت', 'تأخیر'], ro.sort((a, b) => String(a.due).localeCompare(String(b.due))).map(o => [esc(toFa(o.no || '')), '<b>' + esc(o.item || '') + '</b>', esc(o.disc || ''), esc(o.to || ''), o.due ? toFa(o.due) : '—', o.due && daysSince(o.due) > 0 ? '<b class="bad">' + toFa(daysSince(o.due)) + ' روز</b>' : '—'])) + '</section></div>'; }
    if(kind === 'dly'){ await ld(['dly']); const W = (await (window.wxRecord ? Promise.resolve(window.wxRecord()).catch(() => null) : null), (fxC.get(WXD_K) || await fxList(WXD_K, true).catch(() => []) || [])); const L = rgL('dly');
      const H = W.map(x => Object.assign({d: x.id}, x.o)).sort((a, b) => b.d.localeCompare(a.d));
      if(!L.length && !H.length) return rrEmpty('گزارش تأخیرات و وضع هوا', 'dly', 'هنوز تأخیر یا هوای ثبت‌شده‌ای نیست.');
      const tot = L.filter(o => o.st !== 'no').reduce((t, o) => t + rgN(o.days), 0), ok = L.filter(o => o.st === 'ok').reduce((t, o) => t + rgN(o.days), 0);
      const cause = {}; L.forEach(o => { const k = o.cause || 'سایر'; cause[k] = cause[k] || {v: 0, n: 0}; cause[k].v += rgN(o.days); cause[k].n++; });
      const mon = toEn(todayShamsi()).slice(0, 7), M = H.filter(x => x.d.slice(0, 7) === mon).sort((a, b) => a.d.localeCompare(b.d));
      const cal = M.length ? '<div class="rr-cal">' + M.map(x => { const kk = WX_CODE(x.c); return '<div class="rr-cd ' + (x.tn <= 0 ? 'fr' : x.pr >= 1 ? 'rn' : x.tx >= 38 ? 'ht' : '') + '" title="' + esc(toFa(x.d) + ' · ' + kk[0] + ' · ' + Math.round(x.tx) + '/' + Math.round(x.tn) + '°' + (x.pr ? ' · ' + x.pr + ' mm' : '')) + '"><u>' + toFa(+x.d.slice(8)) + '</u><i>' + (WX_I[kk[1]] || '') + '</i><b>' + toFa(Math.round(x.tx)) + '°</b><small>' + toFa(Math.round(x.tn)) + '°</small></div>'; }).join('') + '</div>' : '<div class="pc-none">هوای این ماه هنوز ثبت نشده.</div>';
      return '<div class="pc rr">' + rrHead('گزارش تأخیرات و وضع هوا', toFa(L.length) + ' رویداد تأخیر · ' + toFa(H.length) + ' روز هوای ثبت‌شده', 'dly')
        + '<div class="pc-kpis">' + rrKpi('روز تأخیر ثبت‌شده', toFa(tot), '', tot ? 'warn' : 'ok') + rrKpi('تمدید پذیرفته', toFa(ok), 'روز') + rrKpi('درخواست تمدید باز', toFa(L.filter(o => o.st === 'claim').length))
          + rrKpi('ساعت توقف کار', toFa(L.reduce((t, o) => t + rgN(o.hrs), 0))) + rrKpi('روز بارانی (ثبت‌شده)', toFa(H.filter(x => x.pr >= 1).length)) + rrKpi('روز یخبندان (ثبت‌شده)', toFa(H.filter(x => x.tn <= 0).length), '', H.some(x => x.tn <= 0) ? 'warn' : 'ok') + '</div>'
        + '<div class="rr-2"><section class="pc-sec"><h4>روز تأخیر بر اساس علت</h4>' + pcBars(Object.entries(cause).map(([k, v]) => ({k, v: v.v, n: v.n})).sort((a, b) => b.v - a.v), 'روز', 'تأخیری ثبت نشده.') + '</section>'
        + '<section class="pc-sec"><h4>هوای این ماه <button type="button" class="mini" data-wxopen="1" style="float:left">تاریخچه و پیش‌بینی</button></h4>' + cal + '</section></div>'
        + '<section class="pc-sec"><h4>رویدادهای تأخیر</h4>' + rrTbl(['تاریخ', 'شرح', 'علت', 'هوا', 'ساعت توقف', 'روز تأخیر', 'وضعیت'], L.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 30).map(o => [o.date ? toFa(o.date) : '', '<b>' + esc(o.item || '') + '</b>', esc(o.cause || ''), esc(o.wx || ''), toFa(rgN(o.hrs)), toFa(rgN(o.days)), esc((REGS.dly.st.find(x => x[0] === o.st) || [0, ''])[1])])) + '</section></div>'; }
    if(kind === 'cst'){ await ld(['cc']); const L = rgL('cc'); if(!L.length) return rrEmpty('گزارش بودجه و هزینه', 'cc', 'هنوز کد هزینه‌ای ثبت نشده است.');
      const t = k => L.reduce((s0, o) => s0 + rgN(o[k]), 0), b = t('bud'), c = t('com'), a = t('act'), over = L.filter(o => rgN(o.bud) && rgN(o.act) > rgN(o.bud));
      const grp = {}; L.forEach(o => { const g = o.grp || 'سایر'; grp[g] = grp[g] || {b: 0, a: 0, c: 0}; grp[g].b += rgN(o.bud); grp[g].a += rgN(o.act); grp[g].c += rgN(o.com); });
      const pct = (x, y) => y ? toFa(Math.round(x / y * 100)) + '٪' : '—', m = v => fmtMoney(v);
      return '<div class="pc rr">' + rrHead('گزارش بودجه و هزینه', toFa(L.length) + ' کد هزینه', 'bud')
        + '<div class="pc-kpis">' + rrKpi('بودجه', m(b), 'تومان') + rrKpi('تعهد شده', m(c), pct(c, b) + ' بودجه', c > b ? 'bad' : '') + rrKpi('هزینهٔ واقعی', m(a), pct(a, b) + ' بودجه', a > b ? 'bad' : '')
          + rrKpi('مانده', m(b - Math.max(a, c)), 'تومان', b - Math.max(a, c) < 0 ? 'bad' : 'ok') + rrKpi('کد بیش از بودجه', toFa(over.length), '', over.length ? 'bad' : 'ok') + rrKpi('سرفصل‌ها', toFa(Object.keys(grp).length)) + '</div>'
        + '<section class="pc-sec"><h4>مصرف بودجهٔ هر سرفصل (٪ واقعی از بودجه)</h4>' + pcBars(Object.entries(grp).map(([k, v]) => ({k, v: v.b ? Math.round(v.a / v.b * 100) : 0, n: 0})).sort((x, y) => y.v - x.v), '٪', 'سرفصلی نیست.') + '</section>'
        + '<section class="pc-sec"><h4>کدهای هزینه</h4>' + rrTbl(['کد', 'شرح', 'سرفصل', 'بودجه', 'تعهد', 'واقعی', 'مصرف'], L.slice().sort((x, y) => String(x.code).localeCompare(String(y.code), 'fa', {numeric: true})).map(o => [esc(toFa(o.code || '')), '<b>' + esc(o.item || '') + '</b>', esc(o.grp || ''), m(rgN(o.bud)), m(rgN(o.com)), m(rgN(o.act)), '<b class="' + (rgN(o.bud) && rgN(o.act) > rgN(o.bud) ? 'bad' : '') + '">' + pct(rgN(o.act), rgN(o.bud)) + '</b>'])) + '</section></div>'; }
    if(kind === 'mnt'){ await ld(['mnt']); const L = rgL('mnt'); if(!L.length) return rrEmpty('گزارش تعمیر و نگهداری', 'mnt', 'هنوز سرویس یا تعمیری ثبت نشده است.');
      const last = {}; L.forEach(o => { const k = (o.item || '') + '|' + (o.code || ''); if(!last[k] || String(o.date) > String(last[k].date)) last[k] = o; }); const D = Object.values(last);
      const down = D.filter(o => o.st === 'down' || o.st === 'wait'), due = D.filter(o => o.nx && daysSince(o.nx) > 0), soon = D.filter(o => o.nx && daysSince(o.nx) <= 0 && daysSince(o.nx) > -8);
      const byT = {}; L.forEach(o => { const k = o.tp || 'سایر'; byT[k] = byT[k] || {v: 0, n: 0}; byT[k].v += rgN(o.cost); byT[k].n++; });
      return '<div class="pc rr">' + rrHead('گزارش تعمیر و نگهداری ماشین‌آلات', toFa(D.length) + ' دستگاه · ' + toFa(L.length) + ' سابقه', 'mnt')
        + '<div class="pc-kpis">' + rrKpi('دستگاه', toFa(D.length)) + rrKpi('از کار افتاده', toFa(down.length), '', down.length ? 'bad' : 'ok') + rrKpi('سررسید گذشته', toFa(due.length), '', due.length ? 'bad' : 'ok')
          + rrKpi('سررسید این هفته', toFa(soon.length), '', soon.length ? 'warn' : 'ok') + rrKpi('هزینهٔ کل', fmtMoney(L.reduce((s0, o) => s0 + rgN(o.cost), 0)), 'تومان') + rrKpi('سوابق', toFa(L.length)) + '</div>'
        + '<section class="pc-sec"><h4>هزینه بر اساس نوع کار (میلیون تومان)</h4>' + pcBars(Object.entries(byT).map(([k, v]) => ({k, v: Math.round(v.v / 1e5) / 10, n: v.n})).sort((x, y) => y.v - x.v), 'تومان', 'هزینه‌ای ثبت نشده.') + '</section>'
        + '<section class="pc-sec"><h4>وضعیت هر دستگاه</h4>' + rrTbl(['دستگاه', 'کد', 'آخرین کار', 'تاریخ', 'سررسید بعدی', 'وضعیت'], D.sort((x, y) => String(x.nx || '9').localeCompare(String(y.nx || '9'))).map(o => ['<b>' + esc(o.item || '') + '</b>', esc(o.code || ''), esc(o.tp || ''), o.date ? toFa(o.date) : '', o.nx ? '<span class="' + (daysSince(o.nx) > 0 ? 'bad' : '') + '">' + toFa(o.nx) + '</span>' : '—', '<span class="' + (o.st === 'down' ? 'bad' : o.st === 'wait' ? 'warn' : '') + '">' + esc((REGS.mnt.st.find(x => x[0] === o.st) || [0, ''])[1]) + '</span>'])) + '</section></div>'; }
    if(kind === 'vnd'){ await ld(['vnd']); const L = rgL('vnd'); if(!L.length) return rrEmpty('گزارش ارزیابی پیمانکاران', 'vnd', 'هنوز ارزیابی‌ای ثبت نشده است.');
      const M = {}; L.forEach(o => { const k = o.item || '—'; (M[k] = M[k] || []).push(o); }); const av = (A, f) => A.reduce((s0, o) => s0 + rgN(o[f]), 0) / A.length;
      const R = Object.entries(M).map(([k, A]) => ({k, tp: A[0].tp || '', n: A.length, q: av(A, 'q'), t: av(A, 't'), s: av(A, 's'), c: av(A, 'c'), all: A.reduce((s0, o) => s0 + regAvg(o), 0) / A.length})).sort((x, y) => y.all - x.all);
      const f1 = v => toFa(v.toFixed(1));
      return '<div class="pc rr">' + rrHead('گزارش ارزیابی پیمانکاران و تأمین‌کنندگان', toFa(R.length) + ' طرف · ' + toFa(L.length) + ' ارزیابی', 'vnd')
        + '<div class="pc-kpis">' + rrKpi('میانگین کل', f1(R.reduce((s0, r) => s0 + r.all, 0) / R.length), 'از ۵') + rrKpi('بهترین', esc(R[0].k), f1(R[0].all) + ' از ۵', 'ok') + rrKpi('عملکرد ضعیف (زیر ۲٫۵)', toFa(R.filter(r => r.all < 2.5).length), '', R.some(r => r.all < 2.5) ? 'bad' : 'ok')
          + rrKpi('میانگین کیفیت', f1(R.reduce((s0, r) => s0 + r.q, 0) / R.length)) + rrKpi('میانگین زمان‌بندی', f1(R.reduce((s0, r) => s0 + r.t, 0) / R.length)) + rrKpi('میانگین ایمنی', f1(R.reduce((s0, r) => s0 + r.s, 0) / R.length)) + '</div>'
        + '<section class="pc-sec"><h4>رتبه‌بندی (میانگین از ۵ × ۲۰)</h4>' + pcBars(R.map(r => ({k: r.k, v: Math.round(r.all * 20), n: r.n})), 'امتیاز', '') + '</section>'
        + '<section class="pc-sec"><h4>جزئیات امتیازها</h4>' + rrTbl(['رتبه', 'نام', 'نقش', 'کیفیت', 'زمان', 'ایمنی', 'همکاری', 'میانگین'], R.map((r, i) => [toFa(i + 1), '<b>' + esc(r.k) + '</b>', esc(r.tp), f1(r.q), f1(r.t), f1(r.s), f1(r.c), '<b class="' + (r.all < 2.5 ? 'bad' : '') + '">' + f1(r.all) + '</b>'])) + '</section></div>'; }
    if(kind === 'rcn'){ await Promise.all([fxList(REGS.mrc.kind, true).catch(() => []), fxList(RCN_K, true).catch(() => [])]);
      const G = new Map(); (fxC.get(REGS.mrc.kind) || []).forEach(x => { const o = x.o; if(['acc', 'cond', 'wh'].indexOf(o.st) === -1 || !o.item) return; const k = rcnKey(o.item, o.u); if(!G.has(k)) G.set(k, {it: String(o.item).trim(), u: o.u || '', rec: 0}); G.get(k).rec += +toEn(o.q || 0) || 0; });
      if(!G.size) return rrEmpty('گزارش مصرف مصالح', 'mrc', 'هنوز محمولهٔ پذیرفته‌ای در «ورود مصالح» نیست.');
      const R = Array.from(G, ([k, g]) => { const c = ((fxC.get(RCN_K) || []).find(x => x.id === k) || {}).o || {}; const th = +c.th || 0, use = g.rec - (+c.stk || 0), al = c.al == null || c.al === '' ? 5 : +c.al; const w = th ? (use - th) / th * 100 : null; return {g, th, use, al, w, bad: w != null && w > al}; });
      const nf = v => toFa((Math.round(v * 10) / 10).toLocaleString('en-US'));
      return '<div class="pc rr">' + '<div class="pc-head"><div><b>گزارش مصرف مصالح</b><small>رسیده − موجودی = مصرف، در برابر متره</small></div><span class="rr-acts"><button type="button" class="mini go" data-rropen="rcn">ویرایش متره و موجودی</button></span></div>'
        + '<div class="pc-kpis">' + rrKpi('اقلام', toFa(R.length)) + rrKpi('بیش از پرت مجاز', toFa(R.filter(r => r.bad).length), '', R.some(r => r.bad) ? 'bad' : 'ok') + rrKpi('بدون متره', toFa(R.filter(r => r.w == null).length), 'برای سنجش پرت متره وارد کنید', R.some(r => r.w == null) ? 'warn' : 'ok') + '</div>'
        + '<section class="pc-sec"><h4>درصد پرت هر قلم</h4>' + pcBars(R.filter(r => r.w != null).map(r => ({k: r.g.it, v: Math.round(r.w), n: 0})).sort((x, y) => y.v - x.v), '٪', 'هنوز متره‌ای وارد نشده.') + '</section>'
        + '<section class="pc-sec"><h4>اقلام</h4>' + rrTbl(['قلم', 'واحد', 'رسیده', 'مصرف واقعی', 'طبق متره', 'پرت', 'مجاز'], R.sort((x, y) => (y.bad - x.bad) || ((y.w || -1e9) - (x.w || -1e9))).map(r => ['<b>' + esc(r.g.it) + '</b>', esc(r.g.u), nf(r.g.rec), nf(r.use), r.th ? nf(r.th) : '—', r.w == null ? '—' : '<b class="' + (r.bad ? 'bad' : '') + '">' + (r.w > 0 ? '+' : '') + toFa(r.w.toFixed(1)) + '٪</b>', toFa(r.al) + '٪'])) + '</section></div>'; }
    if(kind === 'site'){ await ld(['ptw', 'mrc']); const P = rgL('ptw'), M = rgL('mrc'); if(!P.length && !M.length) return rrEmpty('گزارش مجوز کار و ورود مصالح', 'ptw', 'هنوز مجوز کار یا ورود مصالحی ثبت نشده است.');
      const pAct = P.filter(o => o.st === 'ok'), pExp = pAct.filter(o => o.to && daysSince(o.to) > 0), byType = {}; P.forEach(o => { const k = o.type || 'سایر'; byType[k] = byType[k] || {v: 0, n: 0}; byType[k].v++; });
      const mIn = M.filter(o => o.st === 'in' || o.st === 'cond'), mRej = M.filter(o => o.st === 'rej'), bySup = {}; M.forEach(o => { const k = o.sup || '—'; bySup[k] = bySup[k] || {v: 0, n: 0}; bySup[k].n++; if(o.st === 'rej') bySup[k].v++; });
      return '<div class="pc rr">' + rrHead('گزارش مجوز کار و ورود مصالح', toFa(P.length) + ' مجوز · ' + toFa(M.length) + ' محموله', 'ptwm')
        + '<div class="pc-kpis">' + rrKpi('مجوز فعال', toFa(pAct.length)) + rrKpi('مجوز منتظر تأیید', toFa(P.filter(o => o.st === 'req').length), '', P.some(o => o.st === 'req') ? 'warn' : 'ok') + rrKpi('مجوز گذشته از مهلت', toFa(pExp.length), 'هنوز بسته نشده', pExp.length ? 'bad' : 'ok')
          + rrKpi('محمولهٔ منتظر بازرسی', toFa(mIn.length), '', mIn.length ? 'warn' : 'ok') + rrKpi('محمولهٔ مرجوع', toFa(mRej.length), M.length ? toFa(Math.round(mRej.length / M.length * 100)) + '٪ کل' : '', mRej.length ? 'bad' : 'ok') + rrKpi('ثبت در انبار', toFa(M.filter(o => o.st === 'wh').length)) + '</div>'
        + '<div class="rr-2"><section class="pc-sec"><h4>مجوزها بر اساس نوع کار</h4>' + pcBars(Object.entries(byType).map(([k, v]) => ({k, v: v.v, n: 0})).sort((x, y) => y.v - x.v), 'مجوز', 'مجوزی نیست.') + '</section>'
        + '<section class="pc-sec"><h4>محموله‌های مرجوعی هر تأمین‌کننده</h4>' + pcBars(Object.entries(bySup).map(([k, v]) => ({k, v: v.v, n: v.n})).filter(x => x.v).sort((x, y) => y.v - x.v), 'مرجوع', 'محمولهٔ مرجوعی نیست.') + '</section></div>'
        + '<section class="pc-sec"><h4>مجوزهای فعال</h4>' + rrTbl(['شماره', 'نوع کار', 'طبقه', 'پیمانکار', 'تا تاریخ'], pAct.map(o => [esc(toFa(o.no || '')), '<b>' + esc(o.type || '') + '</b>', o.fl ? esc(floorLabel(o.fl)) : '', esc(o.ctr || ''), o.to ? '<span class="' + (daysSince(o.to) > 0 ? 'bad' : '') + '">' + toFa(o.to) + '</span>' : ''])) + '</section></div>'; }
    if(kind === 'sch'){ let A = [], C = null;
      try{ A = await fxList('زمان‌بندی', true); }catch(e){}
      try{ const R = await supaFetch('lists?select=value&kind=eq.' + encodeURIComponent('زمان‌بندی: محاسبه') + '&limit=500', {prefer: 'return=representation'}) || []; const P = []; let n = 0; R.forEach(r => { const v = String(r.value || ''), i = v.indexOf('¦'), m = v.slice(0, i).match(/^cpm~(\d+)\/(\d+)$/); if(!m) return; n = +m[2]; try{ P[+m[1]] = JSON.parse(v.slice(i + 1)); }catch(e){} }); if(n && P.filter(x => typeof x === 'string').length === n) C = JSON.parse(P.join('')); }catch(e){}
      const acts = (A || []).map(x => Object.assign({id: x.id}, x.o)); if(!acts.length) return rrEmpty('گزارش برنامهٔ زمان‌بندی', 'sch', 'هنوز برنامهٔ زمان‌بندی ساخته نشده است.');
      const par = new Set(acts.map(a => a.p).filter(Boolean)), leaves = acts.filter(a => !par.has(a.id)), w = a => Math.max(1, +a.d || 1);
      const pc = leaves.reduce((t, a) => t + w(a) * (+a.pc || 0), 0) / Math.max(1, leaves.reduce((t, a) => t + w(a), 0));
      const M = (C && C.m) || {}, today = toEn(todayShamsi()), late = Object.entries(M).filter(([, x]) => x[4] < 100 && String(x[1]) < today), crit = Object.values(M).filter(x => x[3]).length;
      const tkT = id => { try{ const r = (tasksAll || []).find(t => String(pick(t,T.id)) === String(id)); return r ? pick(r,T.title) : ''; }catch(e){ return ''; } };
      const grp = acts.filter(a => !a.p).sort((x, y) => x.o - y.o).map(g => { const kids = []; const walk = id => acts.filter(a => a.p === id).forEach(a => { if(par.has(a.id)) walk(a.id); else kids.push(a); }); if(par.has(g.id)) walk(g.id); else kids.push(g);
        return {k: g.n, v: Math.round(kids.reduce((t, a) => t + w(a) * (+a.pc || 0), 0) / Math.max(1, kids.reduce((t, a) => t + w(a), 0))), n: kids.length}; });
      return '<div class="pc rr">' + '<div class="pc-head"><div><b>گزارش برنامهٔ زمان‌بندی</b><small>' + toFa(leaves.length) + ' فعالیت' + (C && C.end ? ' · پایان برنامه ' + toFa(C.end) : '') + '</small></div><span class="rr-acts"><button type="button" class="mini go" data-tkplango="">باز کردن برنامه</button></span></div>'
        + '<div class="pc-kpis">' + rrKpi('پیشرفت واقعی', toFa(pc.toFixed(1)) + '٪', 'وزنی بر مدت') + rrKpi('پایان برنامه', C && C.end ? toFa(C.end) : '—') + rrKpi('فعالیت انجام‌شده', toFa(leaves.filter(a => +a.pc >= 100).length), 'از ' + toFa(leaves.length))
          + rrKpi('در جریان', toFa(leaves.filter(a => +a.pc > 0 && +a.pc < 100).length)) + rrKpi('مسیر بحرانی', toFa(crit), 'فعالیت پیوندخورده') + rrKpi('عقب از برنامه', toFa(late.length), 'پایان گذشته و ناتمام', late.length ? 'bad' : 'ok') + '</div>'
        + '<section class="pc-sec"><h4>پیشرفت هر بخش برنامه</h4>' + pcBars(grp, '٪', 'گروهی نیست.') + '</section>'
        + '<section class="pc-sec"><h4>فعالیت‌های عقب از برنامه</h4>' + rrTbl(['فعالیت', 'پایان برنامه', 'پیشرفت', 'بحرانی'], late.sort((a, b) => String(a[1][1]).localeCompare(String(b[1][1]))).slice(0, 30).map(([id, x]) => ['<b>' + esc(tkT(id) || (acts.find(a => a.id === x[5]) || {}).n || '') + '</b>', '<span class="bad">' + toFa(x[1]) + '</span>', toFa(x[4]) + '٪', x[3] ? '<b class="bad">بله</b>' : '—'])) + '</section></div>'; }
    return '';
  }
  window.regRepHtml = regRepHtml;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-rcrun]'); if(b){ e.preventDefault(); const [k, how] = b.dataset.rcrun.split('|'); rcRun(k, how, b); return; }
    const o = e.target.closest && e.target.closest('[data-rropen]'); if(o){ e.preventDefault(); if(o.dataset.rropen === 'sch'){  try{ window.open('plan.html?r=' + Date.now().toString(36) + '&theme=' + (document.documentElement.dataset.theme || '') + '&ed=1', '_blank', 'noopener'); }catch(er){} return; } if(o.dataset.rropen === 'rcn'){ rcnOpen(); return; } regOpen(o.dataset.rropen); } });
  /* کارت‌های گزارش تازه فقط برای کسی که اجازه دارد */
  uiSync(() => { try{ RR_KINDS.forEach(k => { const b = document.querySelector('#viewKindCaps [data-kind="' + k + '"]'); if(!b) return; const ok = k === 'pf' ? regCan('reg.pf') : k === 'rcn' ? regCan('reg.rcn') : k === 'site' ? (regCanW() || regCanQc()) : rcCan(k === 'eng' ? 'rfi' : k === 'sch' ? 'task' : k === 'cst' ? 'bud' : k); const mk = {site:'mrc', mnt:'mc', eng:'rfi', cst:'cc'}[k] || k; let mOff = false; try{ mOff = !!(window.modHardOff && (window.modHardOff(mk) || (k === 'site' && window.modHardOff('ptw') && window.modHardOff('mrc')))); if(k === 'site' && !window.modHardOff('ptw')) mOff = false; }catch(e){} const ok2 = ok && !mOff; if(b.hidden === ok2) b.hidden = !ok2; }); }catch(e){} }, 3000);
  const RC_LIST = [
    {k: 'debt', t: 'بدهکاری‌ها', d: 'مانده مطالبات هر پیمانکار، تأییدشده و در بررسی', ic: 'debt', c: '#c0392b', need: {adm: 1}, f: rcDebt},
    {k: 'all', t: 'گزارش جامع پروژه', d: 'همهٔ بخش‌ها در یک فایل: مالی، فعالیت، ایمنی، کیفیت، تدارکات…', ic: 'all', c: '#2f6f9f', need: {adm: 1, hse: 1, qc: 1, prc: 1, wh: 1, co: 1, mc: 1}, f: rcAll},
    {k: 'cf', t: 'جریان نقدی ماهانه', d: 'پرداخت واقعی، پیش‌بینی و نیاز نقدی ماه‌های آینده', ic: 'debt', c: '#2a8a6a', need: {adm: 1, co: 1, bud: 1}, f: rcCf},
    {k: 'st', t: 'صورت وضعیت‌ها', d: 'همه با وضعیت رسیدگی و پرداخت', ic: 'st', c: '#2f6f8f', need: {adm: 1}, f: rcSt},
    {k: 'ct', t: 'قراردادها', d: 'مبلغ، مهلت، صورت وضعیت‌شده و درصد مصرف', ic: 'ct', c: '#b0631c', need: {adm: 1}, f: rcCt},
    {k: 'task', t: 'فعالیت‌های باز', d: 'به ترتیب نزدیکی موعد', ic: 'task', c: '#3d7fb0', need: {}, f: rcTasks},
    {k: 'la', t: 'برنامهٔ سه‌هفته‌ای', d: 'کارهای ۲۱ روز آینده با آمادگی نقشه، مانع و نیرو', ic: 'task', c: '#1f7a6a', need: {adm: 1}, f: laModel},
    {k: 'stq', t: 'کنترل صورت وضعیت با متره', d: 'مبلغ درخواستی در برابر کارکرد متره‌شده', ic: 'st', c: '#8a5a2f', need: {adm: 1, mq: 1}, f: rcStq},
    {k: 'hse', t: 'ایمنی و بهداشت', d: 'رخدادها و شدت', ic: 'hse', c: '#c4553f', need: {hse: 1}, f: () => rcMod('hse')},
    {k: 'qc', t: 'کنترل کیفیت', d: 'بازرسی‌ها و عدم انطباق‌ها', ic: 'qc', c: '#2a8f86', need: {qc: 1}, f: () => rcMod('qc')},
    {k: 'prc', t: 'تدارکات', d: 'اقلام درخواست خرید و وضعیت', ic: 'prc', c: '#6d5bb5', need: {prc: 1}, f: () => rcMod('prc')},
    {k: 'wh', t: 'انبار', d: 'موجودی و ورود و خروج', ic: 'wh', c: '#b07f12', need: {wh: 1}, f: () => rcMod('wh')},
    {k: 'co', t: 'تغییرات و ادعا', d: 'دستور تغییر و ادعاها', ic: 'co', c: '#b5527e', need: {co: 1}, f: () => rcMod('co')},
    {k: 'mc', t: 'ماشین‌آلات', d: 'دستگاه‌ها و کارکرد', ic: 'mc', c: '#5b6b7d', need: {mc: 1}, f: () => rcMod('mc')},
    {k: 'rsk', t: 'ریسک پروژه', d: 'نقشهٔ حرارتی احتمال × اثر، ریسک‌های بالا، دسته‌ها و اقدام‌ها', ic: 'hse', c: '#b5523b', reg: ['rsk'], f: rcRisk, big: 1},
    {k: 'rfi', t: 'RFI', d: 'منتظر پاسخ، گذشته از مهلت، زمان پاسخ هر مشاور', ic: 'task', c: '#3b6ea5', reg: ['rfi'], f: rcRfi},
    {k: 'smt', t: 'ارسال مدارک', d: 'A/B/C، نرخ تأیید اولیه و وضعیت هر پیمانکار', ic: 'st', c: '#5a6fb0', reg: ['smt'], f: rcSmt},
    {k: 'itp', t: 'ITP', d: 'نقطه‌های منتظر، نرخ قبول بازرسی هر پیمانکار', ic: 'qc', c: '#2f7d6b', reg: ['itp'], f: rcItp},
    {k: 'dly', t: 'تأخیرات و وضع هوا', d: 'روز تأخیر بر اساس علت، تمدید، و هوای ماهانه از تاریخچه', ic: 'task', c: '#4f7fa3', reg: ['dly'], wx: 1, f: rcDly},
    {k: 'bud', t: 'بودجه و هزینه', d: 'بودجه، تعهد و واقعی هر سرفصل و کد هزینه', ic: 'debt', c: '#8a6a1f', reg: ['cc'], f: rcBud},
    {k: 'mnt', t: 'تعمیر و نگهداری', d: 'وضعیت هر دستگاه، سررسیدها و هزینهٔ تعمیرات', ic: 'mc', c: '#6b5b3e', reg: ['mnt'], f: rcMnt},
    {k: 'vnd', t: 'ارزیابی پیمانکاران', d: 'رتبه‌بندی بر اساس کیفیت، زمان، ایمنی و همکاری', ic: 'all', c: '#7a5bc4', reg: ['vnd'], f: rcVnd},
    {k: 'ctm', t: 'پیمانکاران حاضر', d: 'روزهای حضور، نفر-روز و بیشترین نفرات هر پیمانکار در بازه (پیش‌فرض این ماه) + جدول روزبه‌روز', ic: 'all', c: '#2f7d6b', pre: rcCtmLoad, f: rcCtm}
  ];
  window.rcCanAny = () => RC_LIST.some(x => rcCan(x.k));
  /* فیلتر گزارش‌های روزانهٔ بازه با پیمانکار و جست‌وجو */
  /* ردیف‌ها display:grid داشتند و hidden اثر نمی‌کرد (جست‌وجو هیچ ردیفی را پنهان نمی‌کرد)؛ حالا با CSS درست شد.
     جست‌وجو: ی/ي، ک/ك، نیم‌فاصله و رقم‌ها یکسان؛ چند کلمه = همه باید باشند؛ شمار نتیجه و پیام «چیزی پیدا نشد» */
  const rdlNorm = v => toEn(String(v || '')).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ۀة]/g, 'ه').replace(/[\u200c\u200f\u200e\u0640]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const rdlFilter = el => { const box = el.closest('.rdl'); if(!box) return; const c = (box.querySelector('[data-rdlctr]') || {}).value || '', W = rdlNorm((box.querySelector('[data-rdlq]') || {}).value).split(' ').filter(Boolean);
    let n = 0, all = 0;
    box.querySelectorAll('.rdl-r').forEach(r => { all++; if(r.__q == null) r.__q = rdlNorm(r.dataset.q + ' ' + r.textContent);
      const hide = !!((c && r.dataset.c !== c) || (W.length && !W.every(w => r.__q.indexOf(w) !== -1))); if(r.hidden !== hide) r.hidden = hide; if(!hide) n++; });
    const L = box.querySelector('.rdl-l'); let none = box.querySelector('.rdl-none');
    if(!none && L){ none = document.createElement('div'); none.className = 'rdl-none'; none.textContent = 'گزارشی با این جست‌وجو پیدا نشد.'; L.appendChild(none); }
    if(none) none.hidden = n > 0;
    box.querySelectorAll('.rpd-g').forEach(g => { const has = !!g.querySelector('.rdl-r:not([hidden])'); g.hidden = !has; if(has && (c || W.length)) g.open = true; });
    const sh = box.previousElementSibling, cnt = sh && sh.querySelector('.n'); if(cnt) cnt.textContent = (c || W.length) ? toFa(n) + ' از ' + toFa(all) : toFa(all); };
  document.addEventListener('input', e => { if(e.target && e.target.matches && e.target.matches('[data-rdlq]')) rdlFilter(e.target); });
  document.addEventListener('change', e => { if(e.target && e.target.matches && e.target.matches('[data-rdlctr]')) rdlFilter(e.target); });
  /* جست‌وجو در گزارش‌های روزانهٔ کارت پیمانکار */
  document.addEventListener('input', e => { const i = e.target; if(!i || !i.matches || !i.matches('[data-cwkq]')) return; const q = toEn(String(i.value || '').trim()).toLowerCase(), L = i.closest('.cwk-p');
    /* با جست‌وجو (مثلاً «راه‌پله مرکزی») داخل هر روز فقط ردیف‌های همان محل/تخصص می‌ماند و شمار نفرات همان ردیف‌هاست؛ جمع کل هم می‌آید */
    if(!L) return; let n = 0, menT = 0; const nz = t => String(t || '').replace(/[\u200c\u0654ـ]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' '), qz = nz(q), has = t => { const tz = nz(t); if(tz.indexOf(qz) === -1) return false; const i = tz.indexOf(qz), nx = tz.charAt(i + qz.length); return !(/\d$/.test(qz) && /\d/.test(nx)); };
    L.querySelectorAll('details.cdl-d').forEach(d => { const R = Array.from(d.querySelectorAll('.cdl-r')); let men = 0, hitR = 0;
      R.forEach(r => { const ok = !q || has(String(r.dataset.rq || '')); r.hidden = !ok; if(ok){ hitR++; men += +r.dataset.men || 0; } });
      const hit = !q || hitR > 0 || has(String(d.dataset.q || '').toLowerCase()); if(q && !hitR && hit) R.forEach(r => { r.hidden = false; men += +r.dataset.men || 0; hitR++; });
      d.hidden = !hit; const cn = d.querySelector('.cdl-n'); if(cn){ const b = cn.querySelector('b'); if(b) b.textContent = toFa(q ? men : (+cn.dataset.men0 || 0)); }
      let tg = d.querySelector('.cdl-qm'); if(q && hit && hitR < R.length){ if(!tg){ tg = document.createElement('em'); tg.className = 'cdl-qm'; const sm = d.querySelector('summary .cdl-dt'); if(sm) sm.appendChild(tg); } tg.textContent = toFa(hitR) + ' از ' + toFa(R.length) + ' ردیف'; } else if(tg) tg.remove();
      if(q){ d.classList.remove('more'); if(hit && n < 3) d.open = true; } if(hit){ n++; menT += men; } });
    const all = L.querySelector('[data-cdlall]'); if(all) all.hidden = !!q; const qn = L.querySelector('.cwk-qn'); if(qn) qn.textContent = q ? toFa(n) + ' روز · ' + toFa(menT) + ' نفر-روز' : toFa(L.querySelectorAll('details.cdl-d').length) + ' روز'; L.classList.toggle('cwk-none', !!q && !n); });
  /* پیمانکاران حاضر: از گزارش روزانه (activities). بازهٔ «همه» = همین ماه؛ امسال/سه ماه اخیر همان بازه */
  const RC_CTM = {rows: null, from: '', to: ''};
  function rcCtmRange(){ const t = toEn(todayShamsi()), y = t.slice(0, 4), m = t.slice(5, 7);
    if(RC.per === 'y') return [y + '/01/01', t]; if(RC.per === 'q'){ let d = t; for(let i = 0; i < 92; i++) d = faMinusDay(d) || d; return [toEn(d), t]; }
    return [y + '/' + m + '/01', t]; }
  async function rcCtmLoad(){ const [a, b] = rcCtmRange(); RC_CTM.from = a; RC_CTM.to = b;
    const rg = '&date_fa=gte.' + encodeURIComponent(toFa(a)) + '&date_fa=lte.' + encodeURIComponent(toFa(b));
    let R = []; try{ R = await window.supaAllPages('activities?select=id,date_fa,contractor,skill,ostad,shagerd' + rg) || []; }catch(e){ R = []; }
    if(!R.length){ try{ const rg2 = '&date_fa=gte.' + encodeURIComponent(a) + '&date_fa=lte.' + encodeURIComponent(b); R = await supaFetch('activities?select=date_fa,contractor,skill,ostad,shagerd' + rg2 + '&limit=20000', {prefer: 'return=representation'}) || []; }catch(e){} }
    RC_CTM.rows = R; }
  function rcCtm(){ const R = RC_CTM.rows || []; if(!R.length) return null;
    const M = new Map(), days = new Set();
    R.forEach(r => { const c = String(r.contractor || '').trim(); if(!c) return; const d = toEn(normDate(r.date_fa) || r.date_fa || ''); if(!d || d < RC_CTM.from || d > RC_CTM.to) return; days.add(d);
      const n = (num(r.ostad) || 0) + (num(r.shagerd) || 0); const o = M.get(c) || {c, d: new Map(), sk: new Map()}; o.d.set(d, (o.d.get(d) || 0) + n);
      String(r.skill || '').split(/[،,]/).map(x => x.trim()).filter(Boolean).forEach(k => o.sk.set(k, (o.sk.get(k) || 0) + 1)); M.set(c, o); });
    /* تخصص هر پیمانکار: از ردیف‌های گزارش در بازه، وگرنه از تخصص‌های دیده‌شدهٔ همان پیمانکار */
    const skOf = o => { let L = Array.from(o.sk.entries()).sort((a, b) => b[1] - a[1]).map(x => x[0]); if(!L.length){ try{ L = Array.from(ctrSkillsSeen(o.c) || []).map(x => typeof x === 'string' ? x : '').filter(Boolean); }catch(e){} } return L.slice(0, 3).join('، ') || '—'; };
    const D = Array.from(days).sort();
    const rows = Array.from(M.values()).map(o => { const v = Array.from(o.d.values()), ks = Array.from(o.d.keys()).sort(); return [o.c, skOf(o), toFa(o.d.size), toFa(v.reduce((t, x) => t + x, 0)), toFa(Math.max(...v)), toFa((v.reduce((t, x) => t + x, 0) / o.d.size).toFixed(1)), toFa(ks[0]), toFa(ks[ks.length - 1])]; })
      .sort((a, b) => +toEn(b[3]) - +toEn(a[3]));
    const matrix = Array.from(M.values()).sort((a, b) => b.d.size - a.d.size).map(o => [o.c, skOf(o)].concat(D.map(d => o.d.get(d) ? toFa(o.d.get(d)) : '')));
    return {title: 'پیمانکاران حاضر', sub: toFa(RC_CTM.from) + ' تا ' + toFa(RC_CTM.to) + ' · ' + toFa(rows.length) + ' پیمانکار · ' + toFa(D.length) + ' روز کاری',
      kpi: [['پیمانکار حاضر', toFa(rows.length)], ['روز کاری ثبت‌شده', toFa(D.length)], ['جمع نفر-روز', toFa(rows.reduce((t, r) => t + +toEn(r[3]), 0))]],
      tables: [{t: 'خلاصهٔ هر پیمانکار', head: ['پیمانکار', 'تخصص', 'روز حضور', 'نفر-روز', 'بیشترین نفرات', 'میانگین نفر در روز', 'اولین روز', 'آخرین روز'], rows},
               {t: 'حضور روزبه‌روز (نفر)', head: ['پیمانکار', 'تخصص'].concat(D.map(d => toFa(d.slice(5)))), rows: matrix}]}; }
  /* ---------- خروجی ---------- */
  window.dcXlsxReady = () => rcXlsxReady();
  function rcXlsxReady(){
    if(window.XLSX) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/xlsx-0.18.5.full.min.js'; s.onload = () => res(); s.onerror = () => rej(new Error('کتابخانهٔ اکسل بارگذاری نشد')); document.head.appendChild(s); });
  }
  function rcSheet(t){
    const money = new Set(t.money || []);
    const head = t.head.map((h, i) => money.has(i) ? h + ' (تومان)' : h);
    const body = t.rows.map(r => r.map((v, i) => money.has(i) ? rcToman(v) : (typeof v === 'string' ? toEn(v).match(/^-?\d+(\.\d+)?$/) && !/^0\d/.test(toEn(v)) ? +toEn(v) : v : v)));
    const aoa = [[t.t], [], head].concat(body);
    if(t.sum && body.length){ const s = head.map((h, i) => money.has(i) ? body.reduce((a, r) => a + (+r[i] || 0), 0) : ''); s[0] = 'جمع'; aoa.push(s); }
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = head.map((h, i) => ({wch: Math.min(48, Math.max(10, String(h).length + 2, ...t.rows.slice(0, 200).map(r => String(r[i] == null ? '' : r[i]).length + 2)))}));
    ws['!merges'] = [{s: {r: 0, c: 0}, e: {r: 0, c: Math.max(0, head.length - 1)}}];
    return ws;
  }
  async function rcXls(m){
    if(!xlOk()){ xlNo(); return; }
    await rcXlsxReady();
    const wb = XLSX.utils.book_new(); wb.Workbook = {Views: [{RTL: true}]};
    const pj = (function(){ try{ return pjCur() || {}; }catch(e){ return {}; } })();
    const sumA = [[m.title], [pj.name ? 'پروژه: ' + pj.name : ''], ['تاریخ تهیه: ' + toFa(todayShamsi()) + ' · تهیه: ' + (activeUserName() || '')], [m.sub || ''], [], ['شاخص', 'مقدار']].concat(m.kpi.map(k => [k[0], k[1]]));
    const s0 = XLSX.utils.aoa_to_sheet(sumA); s0['!cols'] = [{wch: 44}, {wch: 26}]; XLSX.utils.book_append_sheet(wb, s0, 'خلاصه');
    const used = new Set(['خلاصه']);
    m.tables.forEach(t => { let n = String(t.t).replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 28).trim() || 'برگه'; let k = 2; while(used.has(n)) n = n.slice(0, 25) + ' ' + toFa(k++); used.add(n); XLSX.utils.book_append_sheet(wb, rcSheet(t), n); });
    const g = XLSX.utils.aoa_to_sheet([['راهنما'], ['این فایل از «مرکز گزارش» سامانهٔ پروژه ساخته شده است.'], ['مبالغ به تومان و به صورت عدد هستند تا بشود جمع و فیلتر کرد.'], ['برگهٔ «خلاصه» شاخص‌های اصلی را دارد؛ هر برگهٔ دیگر یک جدول است و ردیف آخرش جمع مبالغ است.'], ['بازهٔ زمانی: ' + rcPerT()]]); g['!cols'] = [{wch: 90}];
    XLSX.utils.book_append_sheet(wb, g, 'راهنما');
    XLSX.writeFile(wb, m.title.replace(/[\\\/:*?"<>|]/g, ' ') + ' - ' + toEn(todayShamsi()).replace(/\//g, '-') + '.xlsx');
  }
  function rcTableHtml(t){
    const money = new Set(t.money || []);
    if(!t.rows.length) return '<h3>' + esc(t.t) + '</h3><p class="rcp-e">موردی نیست.</p>';
    const sum = t.sum ? '<tr class="sum">' + t.head.map((h, i) => '<td>' + (i === 0 ? 'جمع' : money.has(i) ? rcMoney(t.rows.reduce((a, r) => a + (+r[i] || 0), 0)) : '') + '</td>').join('') + '</tr>' : '';
    return '<h3>' + esc(t.t) + ' <small>' + toFa(t.rows.length) + ' ردیف</small></h3><table class="rcp-t"><thead><tr>' + t.head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>'
      + t.rows.map((r, ri) => '<tr>' + r.map((v, i) => '<td' + (money.has(i) ? ' class="m"' : '') + (t.heat && i ? (function(){ const sc = (5 - ri) * i; return ' style="text-align:center;font-weight:800;background:' + (sc >= 15 ? '#f3c4bd' : sc >= 8 ? '#f8e2b8' : '#d9eedf') + '"'; })() : '') + '>' + (money.has(i) ? rcMoney(v) : esc(typeof v === 'number' ? toFa(v) : String(v == null ? '' : v))) + '</td>').join('') + '</tr>').join('') + sum + '</tbody></table>';
  }
  function rcPdfHtml(m){
    const pj = (function(){ try{ return pjCur() || {}; }catch(e){ return {}; } })();
    return '<section class="rcp"><header class="rcp-h"><div><small>' + esc(pj.name || 'سامانهٔ پروژه') + '</small><h1>' + esc(m.title) + '</h1><p>' + esc(m.sub || '') + '</p></div>'
      + '<div class="rcp-by"><span>تاریخ: ' + esc(toFa(todayShamsi())) + '</span><span>تهیه: ' + esc(activeUserName() || '') + '</span></div></header>'
      + '<div class="rcp-ks">' + m.kpi.map(k => '<div class="rcp-k"><b>' + esc(String(k[1])) + '</b><span>' + esc(k[0]) + '</span></div>').join('') + '</div>'
      + m.tables.map(rcTableHtml).join('') + '<footer class="rcp-f">این گزارش خودکار از سامانهٔ پروژه تهیه شده است.</footer></section>';
  }
  function rcPdf(m){
    const html = rcPdfHtml(m);
    let w = document.getElementById('rcPv'); if(w) w.remove();
    w = document.createElement('div'); w.id = 'rcPv'; w.className = 'modal-bg rc-pv';
    w.innerHTML = '<div class="modal rc-pvm"><div class="rc-pvb"><b>' + esc(m.title) + '</b><span>پیش‌نمایش؛ «چاپ / PDF» را بزنید و در پنجرهٔ چاپ «ذخیره به PDF» را انتخاب کنید</span>'
      + '<button type="button" class="xlh-b pri" data-rcprint>' + RC_I.pdf + 'چاپ / PDF</button><button type="button" class="x" data-rcpvx aria-label="بستن">×</button></div><div class="rc-pvbody">' + html + '</div></div>';
    document.body.appendChild(w);
    w.addEventListener('click', e => {
      if(e.target === w || e.target.closest('[data-rcpvx]')){ w.remove(); return; }
      if(e.target.closest('[data-rcprint]')){ const area = document.getElementById('printArea'); if(!area) return; area.innerHTML = html; const old = document.title; document.title = m.title + ' - ' + toFa(todayShamsi());
        window.addEventListener('afterprint', () => { document.title = old; area.innerHTML = ''; }, {once: true}); window.print(); }
    });
  }
  async function rcRun(k, how, btn){
    const R = RC_LIST.find(x => x.k === k); if(!R || RC.busy) return;
    RC.busy = true; const lab = btn ? btn.innerHTML : ''; if(btn){ btn.disabled = true; btn.innerHTML = '<i class="rc-sp"></i>در حال آماده‌سازی'; }
    try{ await rcEnsure(R.need || {}); if(R.pre) await R.pre(); if(R.reg) await Promise.all(R.reg.map(k => fxList(REGS[k].kind, true))); if(R.wx) await fxList(WXD_K, true).catch(() => null); const m = R.f(); if(!m) throw new Error('هنوز موردی در این بخش ثبت نشده است');
      if(how === 'xls') await rcXls(m); else rcPdf(m); }
    catch(e){ showDialog('err', 'گزارش ساخته نشد', friendlyErr ? friendlyErr(e) : String(e && e.message || e)); }
    finally{ RC.busy = false; if(btn){ btn.disabled = false; btn.innerHTML = lab; } }
  }
  function rcPaint(){
    const m = document.getElementById('rcModal'); if(!m) return;
    const L = RC_LIST.filter(x => rcCan(x.k)), xo = xlOk();
    m.querySelector('.rc-per').innerHTML = RC_PER.map(([v, t]) => '<button type="button" data-rcper="' + v + '" class="' + (RC.per === v ? 'on' : '') + '">' + t + '</button>').join('');
    m.querySelector('.rc-grid').innerHTML = L.length ? L.map(x => '<div class="rc-c' + (x.k === 'debt' || x.k === 'all' ? ' big' : '') + '" style="--c:' + x.c + '"><span class="rc-ic">' + RC_I[x.ic] + '</span><span class="rc-tx"><b>' + x.t + '</b><small>' + x.d + '</small></span>'
      + '<span class="rc-bt"><button type="button" class="rc-b pdf" data-rcgo="' + x.k + '|pdf">' + RC_I.pdf + 'PDF</button>'
      + '<button type="button" class="rc-b xls' + (xo ? '' : ' off') + '" data-rcgo="' + x.k + '|xls" title="' + (xo ? 'اکسل با چند برگه و راهنما' : 'اکسل فقط با اجازهٔ مدیر') + '">' + RC_I.xls + 'اکسل</button></span></div>').join('')
      : '<div class="empty">گزارشی برای دسترسی شما تعریف نشده است.</div>';
    m.querySelector('.rc-note').innerHTML = (function(){ try{ return can('tab.view') ? '<button type="button" class="rc-wk" data-wkrep="1">' + RC_I.pdf + 'گزارش هفتگی آمادهٔ کارفرما (هفتهٔ گذشته)</button>' : ''; }catch(e){ return ''; } })() + (xo ? '' : '<span>خروجی اکسل فعلاً فقط با اجازهٔ مدیر سامانه است؛ PDF برای همه آزاد است.</span>');
  }
  function rcOpen(){
    let m = document.getElementById('rcModal');
    if(!m){ m = document.createElement('div'); m.id = 'rcModal'; m.className = 'modal-bg rc-bg'; m.hidden = true;
      m.innerHTML = '<div class="modal rc-m" role="dialog" aria-modal="true" aria-label="مرکز گزارش"><div class="modal-head rc-h"><span class="rc-hic">' + RC_I.all + '</span><span class="rc-ht"><b>مرکز گزارش و خروجی</b><small>هر گزارش را PDF یا اکسل بگیرید</small></span><button type="button" class="x" data-rcx aria-label="بستن">×</button></div>'
        + '<div class="modal-body rc-body"><div class="rc-bar"><span class="rc-pl">بازهٔ زمانی</span><span class="rc-per" role="radiogroup"></span></div><div class="rc-grid"></div><p class="rc-note"></p></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click', e => {
        if(e.target === m || e.target.closest('[data-rcx]')){ m.hidden = true; return; }
        const p = e.target.closest('[data-rcper]'); if(p){ RC.per = p.dataset.rcper; rcPaint(); return; }
        const g = e.target.closest('[data-rcgo]'); if(g){ const [k, how] = g.dataset.rcgo.split('|'); rcRun(k, how, g); }
      });
    }
    rcPaint(); m.hidden = false;
  }
  window.rcOpen = rcOpen;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-rcopen]'); if(!b) return; e.preventDefault(); e.stopPropagation(); rcOpen(); }, true);
  /* کاشی «مرکز گزارش» فقط برای کسی که دست‌کم یک گزارش برایش باز است */
  uiSync(() => { try{ const ok = rcCanAny(); document.querySelectorAll('.kcap[data-rcopen]').forEach(b => { if(b.hidden === ok) b.hidden = !ok; }); }catch(e){} }, 4000);
  /* ستون کناری دسکتاپ: دکمهٔ تعویض پروژه کنار نام پروژه، و پای ستون (پروفایل، حالت روز/شب، میان‌برها) */
  (function(){
    const bar = document.getElementById('tabBar'), nb = document.getElementById('navBrand'); if(!bar || !nb) return;
    if(!nb.querySelector('.nb-sw')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'nb-sw'; b.dataset.pjsw = '1'; b.title = 'انتخاب پروژه'; b.setAttribute('aria-label', 'انتخاب پروژه');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5M7 9l5-5 5 5"/></svg>'; nb.appendChild(b); }
    let ft = bar.querySelector('.sb-foot');
    if(!ft){ ft = document.createElement('div'); ft.className = 'sb-foot';
      ft.innerHTML = '<button type="button" class="sbf-me" title="پروفایل و تنظیمات"><span class="sbf-av"></span><span class="sbf-tx"><b></b><small></small></span></button>'
        + '<div class="sbf-keys"><span><kbd>Ctrl</kbd><kbd>K</kbd> جست‌وجو</span><span><kbd>Ctrl</kbd><kbd>↵</kbd> ثبت</span><span><kbd>Alt</kbd><kbd>۱–۴</kbd> بخش‌ها</span></div>';
      bar.appendChild(ft);
      /* انتخاب تم (خودکار / روز / شب) و برای مدیر، پالت رنگ */
      try{ const th = document.createElement('div'); th.className = 'sbf-th'; th.innerHTML = window.thPickHtml ? window.thPickHtml() : ''; ft.insertBefore(th, ft.firstChild); }catch(e){}
      ft.querySelector('.sbf-me').addEventListener('click', e => { e.stopPropagation(); const w = document.getElementById('whoChip'); if(w) w.click(); });
    }
    /* پای ستون: کارت کاربر + تنظیمات + جمع کردن ستون، همه در یک نوار */
    if(!ft.querySelector('.sbf-set')){ const g = document.createElement('button'); g.type = 'button'; g.className = 'sbf-set'; g.title = 'تنظیمات و پروفایل'; g.setAttribute('aria-label', 'تنظیمات');
      g.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>';
      g.addEventListener('click', e => { e.stopPropagation(); try{ if(window.openSettingsPage) return window.openSettingsPage(); }catch(er){} const w = document.getElementById('whoChip'); if(w) w.click(); });
      ft.appendChild(g); }
    const sync = () => { try{ const me = activeUserName(); const av = ft.querySelector('.sbf-av'); const h = avatarHtml(me, 'sm', true);
        if(av.__h !== h){ av.__h = h; av.innerHTML = h; }
        ft.querySelector('.sbf-tx b').textContent = me;
        /* عکس پروژه به‌جای نشان سامانه در کارت بالای ستون */
        try{ const p = pjCur(), lg = nb.querySelector('.nb-logo'); if(p && lg){ const h2 = pjCoverHtml(p, 'nb-pjc');
          if(/ has"/.test(h2)){ if(lg.__h !== h2){ lg.__h = h2; if(!lg.__orig) lg.__orig = lg.innerHTML; lg.innerHTML = h2; lg.classList.add('has-pj'); } }
          else if(lg.__orig && lg.classList.contains('has-pj')){ lg.innerHTML = lg.__orig; lg.__h = ''; lg.classList.remove('has-pj'); } } }catch(e){}
        let rl = ''; try{ rl = roleOf(me) || ''; }catch(e){} ft.querySelector('.sbf-tx small').textContent = rl || 'پروفایل و تنظیمات'; }catch(e){} };
    sync(); setTimeout(sync, 1500); uiSync(sync, 30000, {lazy: true});
  })();

  /* ستون کناری: «برو به…» (جست‌وجوی بخش‌ها)، جمع کردن به نوار آیکون (Ctrl+B)، شمارهٔ موارد فوری روی بخش اصلی */
  (function(){
    const bar = document.getElementById('tabBar'); if(!bar) return;
    const mq = window.matchMedia ? window.matchMedia('(min-width:1180px)') : {matches: false};
    const add = document.getElementById('tabWrite');
    if(add && !bar.querySelector('.sb-find')){
      const f = document.createElement('label'); f.className = 'sb-find';
      f.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="text" placeholder="برو به بخش…" autocomplete="off" aria-label="برو به بخش">';
      add.after(f);
      const inp = f.querySelector('input');
      const items = () => Array.from(bar.querySelectorAll('.sb-it'));
      const run = () => { const q = inp.value.trim(); bar.classList.toggle('sb-q', !!q);
        let first = null;
        items().forEach(b => { const hit = !q || b.textContent.indexOf(q) !== -1; b.classList.toggle('sb-hit', !!q && hit); b.hidden = !!q && !hit; if(q && hit && !first) first = b; });
        bar.querySelectorAll('.sb-gh').forEach(g => { g.hidden = !!q; }); bar.classList.toggle('sb-qing', !!q);
        bar.querySelectorAll('.sb-sub').forEach(d => { d.classList.toggle('sb-qopen', !!q && !!d.querySelector('.sb-it:not([hidden])')); });
        bar.__first = first;
        /* بخشی پیدا نشد: همان متن در جست‌وجوی کل سامانه (اسناد، اشخاص، پیمانکاران، فایل‌ها) */
        let all = bar.querySelector('.sb-all');
        if(q && !first && window.spOpenQ){ if(!all){ all = document.createElement('button'); all.type = 'button'; all.className = 'sb-all'; f.after(all);
            all.addEventListener('click', () => { const v = inp.value.trim(); inp.value = ''; run(); inp.blur(); window.spOpenQ(v); }); }
          all.hidden = false; all.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><span>جست‌وجوی «' + esc(q) + '» در همهٔ سامانه</span><kbd>Enter</kbd>'; }
        else if(all) all.hidden = true; };
      inp.addEventListener('input', run);
      inp.addEventListener('keydown', e => {
        if(e.key === 'Escape'){ inp.value = ''; run(); inp.blur(); }
        if(e.key === 'Enter' && bar.__first){ e.preventDefault(); const b = bar.__first; inp.value = ''; run(); inp.blur(); b.click(); }
        else if(e.key === 'Enter' && inp.value.trim() && window.spOpenQ){ e.preventDefault(); const v = inp.value.trim(); inp.value = ''; run(); inp.blur(); window.spOpenQ(v); }
        if(e.key === 'ArrowDown'){ e.preventDefault(); const L = items().filter(b => !b.hidden); if(L[0]) L[0].focus(); } });
    }
    /* جمع کردن */
    const KEY = 'siteLogM.sbMini';
    const setMini = on => { document.documentElement.classList.toggle('sb-mini', on); try{ localStorage.setItem(KEY, on ? '1' : '0'); }catch(e){} };
    try{ if(localStorage.getItem(KEY) === '1') document.documentElement.classList.add('sb-mini'); }catch(e){}
    const ft = bar.querySelector('.sb-foot');
    if(ft && !ft.querySelector('.sbf-min')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'sbf-min'; b.title = 'جمع/باز کردن ستون (Ctrl+B)'; b.setAttribute('aria-label', 'جمع یا باز کردن ستون کناری');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M15 4v16"/></svg>';
      b.addEventListener('click', e => { e.stopPropagation(); setMini(!document.documentElement.classList.contains('sb-mini')); }); ft.insertBefore(b, ft.firstChild); }
    document.addEventListener('keydown', e => { if((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B' || e.key === 'ذ') && mq.matches){ e.preventDefault(); setMini(!document.documentElement.classList.contains('sb-mini')); } });
    /* شمارهٔ فوری روی بخش اصلی: جمع شماره‌های قرمز زیرمنو */
    const badge = () => { ['tabTasks', 'tabAdmin', 'tabView'].forEach(id => { const t = document.getElementById(id), d = bar.querySelector('.sb-sub[data-for="' + id + '"]'); if(!t) return;
      let n = 0; if(d) d.querySelectorAll('.sb-it > em.hot').forEach(x => { n += +toEn(x.textContent) || 0; });
      let e = t.querySelector('.sb-bdg'); if(!n){ if(e) e.remove(); return; } if(!e){ e = document.createElement('em'); e.className = 'sb-bdg'; t.appendChild(e); } const tx = toFa(n); if(e.textContent !== tx) e.textContent = tx; }); };
    new MutationObserver(() => { clearTimeout(bar.__bt); bar.__bt = setTimeout(badge, 120); }).observe(bar, {childList: true, subtree: true, characterData: true});
    setTimeout(badge, 1500);
  })();

  /* ستون کناری دسکتاپ: «پرکاربرد» (کاشی‌های بخش‌هایی که هر کس بیشتر باز می‌کند) و «اخیر» (آخرین پرونده‌ها و اسناد) */
  const SB_USE = 'siteLogM.sbUse', SB_REC = 'siteLogM.sbRec';
  const sbJ = (k, d) => { try{ return JSON.parse(localStorage.getItem(k) || '') || d; }catch(e){ return d; } };
  function sbUse(key){ if(!key) return; const u = sbJ(SB_USE, {}); u[key] = (u[key] || 0) + 1; try{ localStorage.setItem(SB_USE, JSON.stringify(u)); }catch(e){} try{ window.sbQuickPaint && sbQuickPaint(); }catch(e){} }
  function sbRecent(o){ let L = sbJ(SB_REC, []); const id = o.t + ':' + (o.n || (o.k + '/' + o.id)); L = L.filter(x => (x.t + ':' + (x.n || (x.k + '/' + x.id))) !== id); L.unshift(o); L = L.slice(0, 5);
    try{ localStorage.setItem(SB_REC, JSON.stringify(L)); }catch(e){} try{ window.sbQuickPaint && sbQuickPaint(); }catch(e){} }
  window.sbUse = sbUse; window.sbRecent = sbRecent;
  /* گوشی: کشوی کناری با دکمهٔ ☰ — همهٔ بخش‌ها (فقط آن‌هایی که زبانه‌شان برای این نفر پیداست)، پیام‌ها، کارت‌ها، تم و زبان */
  (function(){
    const head = document.querySelector('.app-head'), page = document.querySelector('.page'); if(!head || !page) return;
    const MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h11M4 17h16"/></svg>';
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'drw-btn'; btn.title = 'همهٔ بخش‌ها'; btn.setAttribute('aria-label', 'همهٔ بخش‌ها'); btn.innerHTML = MENU + '<i></i>';
    head.insertBefore(btn, head.firstChild);
    page.classList.add('drw-pg');
    const dw = document.createElement('aside'); dw.className = 'drw'; dw.setAttribute('aria-label', 'بخش‌های سامانه'); document.body.appendChild(dw);
    const catcher = document.createElement('div'); catcher.className = 'drw-catch'; document.body.appendChild(catcher);
    const vis = el => !!el && !el.hidden && el.style.display !== 'none';
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
    const cnt = id => { const e = document.getElementById(id); return e && !e.hidden && e.textContent.trim() ? e.textContent.trim() : ''; };
    const dotSync = () => { btn.classList.toggle('dot', !!(cnt('msgCount') || (vis(document.getElementById('ibBtn')) && cnt('ibCount')))); };
    setInterval(dotSync, 4000); setTimeout(dotSync, 1500);
    function build(){
      let pj = {}, pjN = 0; try{ pj = window.pjCur() || {}; pjN = window.pjMineList().length; }catch(e){}
      const logo = (document.querySelector('.app-head .brand-logo svg') || {}).outerHTML || '';
      let cv = ''; try{ cv = window.pjCoverOf ? window.pjCoverOf(pj, 'dw-cv') : ''; }catch(e){}
      let i = 0; const st = () => ' style="--i:' + (i++) + '"';
      let h = '<div class="dw-pj"' + st() + '>' + (cv && cv.indexOf('<img') !== -1 ? '<span class="lg dw-ph">' + cv + '</span>' : '<span class="lg">' + logo + '</span>') + '<div><b>' + esc(pj.name || 'سامانه پروژه') + '</b>' + (pjN > 1 ? '<button type="button" data-dwpj="1">تغییر پروژه ▾</button>' : '<small>' + esc(pj.status || 'سامانه پروژه') + '</small>') + '</div></div>';
      h += '<div class="dw-h"' + st() + '>بخش‌ها</div>';
      ['tabHome', 'tabTasks', 'tabAdmin', 'tabFiles', 'tabView', 'tabQr', 'tabAc'].forEach(id => {
        const t = document.getElementById(id); if(!t || t.hidden) return;
        const lb = (t.querySelector('.lb') || {}).textContent || t.dataset.title || ''; if(!lb.trim()) return;
        const ic = (t.querySelector('.ic') || {}).innerHTML || '';
        h += '<button type="button" class="dw-it' + (t.getAttribute('aria-selected') === 'true' ? ' on' : '') + '" data-dwtab="' + id + '"' + st() + '><span class="ic">' + ic + '</span>' + esc(lb.trim()) + '</button>';
      });
      h += '<hr' + st() + '>';
      const ex = [['msgBtn', 'پیام‌ها', 'msgCount'], ['ibBtn', 'دریافتی‌ها', 'ibCount']];
      ex.forEach(([id, t, c]) => { const b = document.getElementById(id); if(!b || b.hidden) return; const n = cnt(c);
        h += '<button type="button" class="dw-it" data-dwbtn="' + id + '"' + st() + '><span class="ic">' + ((b.querySelector('svg') || {}).outerHTML || '') + '</span>' + t + (n ? '<em>' + esc(n) + '</em>' : '') + '</button>'; });
      if(window.thPickHtml) h += '<div class="dw-th"' + st() + '><div class="dw-h">تم</div>' + window.thPickHtml() + '</div>';
      if(document.getElementById('langBtn')) h += '<button type="button" class="dw-it" data-dwbtn="langBtn"' + st() + '><span class="ic"><b style="font-size:11px">EN</b></span>English</button>';
      dw.innerHTML = h;
    }
    let mvT = 0; const R = document.documentElement;
    const open = () => { build(); clearTimeout(mvT); if(!R.classList.contains('drw-mv')) page.style.background = getComputedStyle(document.body).backgroundColor; R.classList.add('drw-mv'); page.style.clipPath = 'inset(' + window.scrollY + 'px 0 ' + Math.max(0, page.offsetHeight - window.scrollY - window.innerHeight) + 'px round 30px)'; void page.offsetWidth; R.classList.add('drw-on'); page.style.transformOrigin = '50% ' + (window.scrollY + window.innerHeight / 2) + 'px'; btn.setAttribute('aria-expanded', 'true'); };
    const close = () => { if(!R.classList.contains('drw-on')) return; R.classList.remove('drw-on'); btn.setAttribute('aria-expanded', 'false'); clearTimeout(mvT); mvT = setTimeout(() => { R.classList.remove('drw-mv'); page.style.clipPath = ''; page.style.transformOrigin = ''; page.style.background = ''; }, 640); };
    window.drwClose = close;
    btn.addEventListener('click', e => { e.stopPropagation(); document.documentElement.classList.contains('drw-on') ? close() : open(); });
    catcher.addEventListener('click', close);
    document.addEventListener('keydown', e => { if(e.key === 'Escape') close(); });
    window.addEventListener('resize', () => { if(window.innerWidth > 640) close(); });
    dw.addEventListener('click', e => {
      const t = e.target.closest('[data-dwtab]'), b = e.target.closest('[data-dwbtn]'), pj = e.target.closest('[data-dwpj]');
      if(!t && !b && !pj) return;
      close();
      setTimeout(() => { try{
        if(t) document.getElementById(t.dataset.dwtab).click();
        else if(b) document.getElementById(b.dataset.dwbtn).click();
        else { document.getElementById('tabHome').click(); setTimeout(() => { const s = document.querySelector('#homeView [data-pjsw]'); if(s) s.click(); }, 450); }
      }catch(er){} }, 260);
    });
  })();
  /* دسکتاپ: نوار بالا با اسکرول به پایین جمع می‌شود و با اسکرول به بالا یا نشانگر روی آن باز می‌شود */
  (function(){
    if(!window.matchMedia) return; const mq = window.matchMedia('(min-width:1180px)'), hd = document.querySelector('.app-head'); if(!hd) return;
    /* ۸۶۵: فقط یک کلاس روی خود سربرگ و فقط وقتی جهت اسکرول عوض شود — نه نوشتن متغیر در هر رویداد اسکرول و نه کلاس روی html
       (که کل صفحه را دوباره حساب می‌کرد و روی دستگاه‌های ضعیف کند بود) */
    const START = 140; let ly = window.scrollY || 0, run = 0, mini = false, hov = false, raf = 0;
    /* ۸۸۳: جمع شدن فقط با transform و opacity (روی کامپوزیتور): چیدمان کپسول هیچ‌وقت عوض نمی‌شود؛ جای ذره‌بین، زنگ و چهره در حالت جمع
       یک بار و فقط وقتی اندازه‌ها عوض شود (ResizeObserver، بعد از چیدمان و بی‌هزینه) حساب می‌شود. پیش‌تر پهنای دکمه‌ها انیمیشن داشت
       و در صفحه‌های شلوغ که رشتهٔ اصلی گرفتار است، باز و بسته شدن تکه‌تکه می‌شد. */
    const acts = hd.querySelector(':scope > .hd-acts'), who = hd.querySelector(':scope > #whoChip');
    const sp = document.getElementById('spBtn'), bl = document.getElementById('bellBtn');
    let M = null;
    const xOf = el => { let x = 0, e = el; while(e && e !== hd){ x += e.offsetLeft; e = e.offsetParent; } return x; };
    const measure = () => { M = null; if(!mq.matches || !acts || !sp || !bl || !who || !acts.offsetWidth || !bl.offsetWidth || !who.offsetWidth) return;
      const hdL = xOf(acts), hdW = acts.offsetWidth, hdR = hdL + hdW, spR = xOf(sp) + sp.offsetWidth, blR = xOf(bl) + bl.offsetWidth, blW = bl.offsetWidth;
      const whW = who.offsetWidth, whL = xOf(who), padR = hdR - spR, gap = 2, padL = 2, spW = 40;
      const W2 = padR + spW + gap + blW + padL + whW, C = (whL + hdR) / 2, R2 = C + W2 / 2;
      const tiR = R2 - hdR, hdL2 = R2 - padR - spW - gap - blW - padL;
      M = {tiR, tiB: (R2 - padR - spW - gap) - blR, tiW: hdL2 - hdL, tiS: Math.max(.01, (R2 - 27 - hdL2) / Math.max(1, hdW - 27)), tiSp: spW / Math.max(spW, sp.offsetWidth)}; };
    const apply = () => { const st = hd.style;
      if(mini && M){ st.setProperty('--tiR', M.tiR.toFixed(1) + 'px'); st.setProperty('--tiB', M.tiB.toFixed(1) + 'px'); st.setProperty('--tiW', M.tiW.toFixed(1) + 'px'); st.setProperty('--tiS', M.tiS.toFixed(4)); st.setProperty('--tiSp', M.tiSp.toFixed(4)); }
      else ['--tiR', '--tiB', '--tiW', '--tiS', '--tiSp'].forEach(k => st.removeProperty(k)); };
    try{ const ro = new ResizeObserver(() => { measure(); if(mini) apply(); }); [acts, who, sp, bl].forEach(el => el && ro.observe(el)); }catch(e){}
    const set = m => { if(m === mini) return; mini = m;
      if(m && !M) measure();
      const bs = [...hd.querySelectorAll(':scope > .hd-acts > :is(.bell:not(#spBtn):not(#bellBtn),.theme-btn)')], n = bs.length;
      bs.forEach((el, i) => el.style.setProperty('--bd', ((m ? i : n - 1 - i) * 12) + 'ms'));
      if(m && !M){ mini = false; return; }
      apply(); hd.classList.toggle('tisl-mini', m); };
    window.addEventListener('scroll', () => { if(raf) return; raf = requestAnimationFrame(() => { raf = 0;
      const y = window.scrollY || 0, dy = y - ly; ly = y;
      if(!mq.matches || y < START){ run = 0; set(false); return; } if(hov || !dy) return;
      run = (dy > 0) === (run > 0) ? run + dy : dy;
      if(run > 40) set(true); else if(run < -24) set(false); }); }, {passive: true});
    hd.querySelectorAll(':scope > .hd-acts, :scope > #whoChip').forEach(el => { el.addEventListener('mouseenter', () => { hov = true; set(false); }); el.addEventListener('mouseleave', () => { hov = false; }); });
    hd.addEventListener('focusin', () => set(false));
  })();
  /* دسکتاپ: کپسول وسط نوار بالا روی عنوان صفحه (مسیر بخش) نرود؛ فقط وقتی واقعاً هم‌پوشانی دارد به اندازهٔ لازم کنار می‌رود */
  (function(){
    if(!window.matchMedia) return; const mq = window.matchMedia('(min-width:1180px)'), hd = document.querySelector('.app-head'), T = document.getElementById('pageTitle'); if(!hd || !T) return;
    let cur = 0, raf = 0;
    const fit = () => { raf = 0; let sh = 0;
      if(mq.matches && T.getClientRects().length && !T.classList.contains('past-head') && getComputedStyle(T).visibility !== 'hidden'){
        /* جای بی‌جابه‌جایی از offsetLeft (translate و انیمیشنش در آن اثر ندارد) */
        const tr = T.getBoundingClientRect(), x0 = hd.getBoundingClientRect().left; let l = 1e9, r = -1e9;
        hd.querySelectorAll(':scope > .hd-acts, :scope > #whoChip').forEach(el => { if(!el.getClientRects().length || el.offsetParent !== hd) return; const a = x0 + el.offsetLeft; l = Math.min(l, a); r = Math.max(r, a + el.offsetWidth); });
        if(r > l && tr.width){ const rtl = getComputedStyle(hd).direction === 'rtl';
          sh = rtl ? Math.max(Math.min(0, (tr.left - 16) - r), x0 + 8 - l) : Math.min(Math.max(0, (tr.right + 16) - l), hd.getBoundingClientRect().right - 8 - r); } }
      sh = Math.round(sh); if(sh !== cur){ cur = sh; hd.style.setProperty('--hdsh', sh + 'px'); } };
    const q = () => { if(!raf) raf = requestAnimationFrame(fit); };
    try{ new ResizeObserver(q).observe(T); }catch(e){} try{ new MutationObserver(q).observe(T, {attributes: true, attributeFilter: ['class'], childList: true, subtree: true, characterData: true}); }catch(e){}
    addEventListener('resize', q); document.addEventListener('click', () => setTimeout(q, 320)); setTimeout(q, 600);
  })();
  /* گوشی: بالای صفحه به پایین بکشید تا جست‌وجو باز شود */
  (function(){
    if(!window.matchMedia) return; const mq = window.matchMedia('(max-width:1179px)');
    const sp = () => document.getElementById('spBtn');
    const ind = document.createElement('div'); ind.className = 'pull-s'; ind.setAttribute('aria-hidden', 'true');
    ind.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><b>رها کنید برای جست‌وجو</b>';
    document.body.appendChild(ind);
    const TH = 92; let y0 = null, x0 = 0, k = 0, rd = false, on = false;
    const paint = () => { const v = Math.min(1, k); ind.style.opacity = v ? Math.min(1, v * 1.4) : 0; ind.style.transform = 'translateY(' + (-40 + v * 52) + 'px) scale(' + (.5 + v * .5) + ') rotate(' + (v * 90 - 90) + 'deg)'; };
    const reset = () => { y0 = null; on = false; k = 0; rd = false; ind.classList.remove('rd'); ind.style.transition = 'transform .35s cubic-bezier(.5,1.4,.4,1),opacity .25s'; paint(); };
    document.addEventListener('touchstart', e => {
      if(!mq.matches || e.touches.length !== 1 || window.scrollY > 0 || document.documentElement.classList.contains('drw-on')) return;
      const t = e.target; if(!t.closest || !t.closest('.page') || t.closest('#tabBar, .app-head, input, textarea, select, [contenteditable], .fx-m, [role="dialog"]')) return;
      y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; ind.style.transition = 'none';
      /* اگر صفحه زیر انگشت دوباره ساخته شود، پایان لمس به document نمی‌رسد؛ روی خود هدف هم گوش می‌دهیم */
      t.addEventListener('touchend', end, {passive: true, once: true}); t.addEventListener('touchcancel', reset, {passive: true, once: true});
    }, {passive: true});
    document.addEventListener('touchmove', e => {
      if(y0 == null) return; const dy = e.touches[0].clientY - y0, dx = e.touches[0].clientX - x0;
      if(!on){ if(Math.abs(dx) > Math.abs(dy) || dy < 6 || window.scrollY > 0){ if(dy < 0 || Math.abs(dx) > 10) y0 = null; return; } on = true; }
      k = Math.max(0, (dy - 6) / TH) * .9; paint();
      const r = k >= .9; if(r !== rd){ rd = r; ind.classList.toggle('rd', r); if(r && navigator.vibrate) try{ navigator.vibrate(8); }catch(er){} }
    }, {passive: true});
    function end(){ if(y0 == null) return; const go = on && rd; reset(); if(go){ const b = sp(); if(b) b.click(); } }
    document.addEventListener('touchend', end, {passive: true});
    document.addEventListener('touchcancel', reset, {passive: true});
  })();
  /* نوار پایین گوشی («جزیره»): هنگام اسکرول جمع می‌شود و پس از ایستادن اسکرول دوباره باز می‌شود */
  (function(){
    const bar = document.getElementById('tabBar'); if(!bar || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width:1179px)'); let ly = window.scrollY || 0, tm = 0;
    const open = () => bar.classList.remove('isl-mini');
    /* فقط اسکرولِ خود کاربر (لمس یا چرخ موس) نوار را جمع می‌کند؛ پرش صفحه هنگام عوض کردن زبانه یا بخش نه */
    let ut = 0; const mark = e => { if(e && e.target && e.target.closest && e.target.closest('#tabBar, .modal-bg, [role=dialog]')) return; ut = Date.now(); };
    ['touchstart', 'touchmove', 'wheel'].forEach(ev => window.addEventListener(ev, mark, {passive: true}));
    window.addEventListener('keydown', e => { if(/^(Arrow|Page|Home|End| )/.test(e.key)) mark(); });
    window.addEventListener('scroll', () => {
      if(!mq.matches) return; const y = window.scrollY || 0;
      if(y <= 24) open(); else if(Math.abs(y - ly) > 3 && Date.now() - ut < 900) bar.classList.add('isl-mini');
      ly = y; clearTimeout(tm); tm = setTimeout(open, 750);
    }, {passive: true});
    bar.addEventListener('click', () => { ut = 0; open(); });
  })();
  (function(){
    const bar = document.getElementById('tabBar'); if(!bar) return;
    const DEF = ['w:tasks', 'w:crew', 'w:wrk', 'a:statement', 'a:contract', 'w:prc', 'w:wh', 'v:time', 'w:qc', 'w:hse'];
    const AC = {statement:'#2f6f8f', contract:'#b0631c', minute:'#b8456b', letter:'#2a8a6a', design:'#6d5bb5', archive:'#6b7a8c'};
    let box = null, rec = null, sig = '';
    const keyOf = b => b.dataset.sbws ? 'w:' + b.dataset.sbws : b.dataset.sbadm ? 'a:' + b.dataset.sbadm : b.dataset.sbview ? 'v:' + b.dataset.sbview : '';
    function paint(){
      const items = new Map();
      bar.querySelectorAll('.sb-sub .sb-it[data-sbws], .sb-sub .sb-it[data-sbadm], .sb-sub .sb-it[data-sbview]').forEach(b => { const k = keyOf(b); if(k && !items.has(k)) items.set(k, b); });
      const use = sbJ(SB_USE, {});
      const score = k => (use[k] || 0) * 10 + Math.max(0, DEF.length - (DEF.indexOf(k) === -1 ? DEF.length : DEF.indexOf(k)));
      const top = Array.from(items.keys()).sort((a, b) => score(b) - score(a)).slice(0, 6);
      const R2 = sbJ(SB_REC, []);
      const s2 = top.map(k => k + (items.get(k).querySelector('em') || {}).textContent).join('|') + '#' + JSON.stringify(R2);
      if(s2 === sig && box && box.isConnected) return; sig = s2;
      if(!box){ box = document.createElement('div'); box.className = 'sbq'; }

      const opn = k => { try{ return localStorage.getItem('siteLogM.sbqo.' + k) === '1'; }catch(e){ return false; } };
      box.classList.toggle('open', opn('q'));
      const AR = '<svg class="sbq-ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
      box.innerHTML = top.length ? '<button type="button" class="sbq-h" data-sbqt="q">پرکاربرد' + AR + '</button><div class="sbq-g">' + top.map(k => { const b = items.get(k), sv = b.querySelector('svg'), em = b.querySelector('em');
          const lb = (b.querySelector('span') || b).textContent.replace(em ? em.textContent : '', '').trim();
          const m = k[0] === 'w' ? (WS_MODS.find(x => x.k === k.slice(2)) || {}) : {}; const c = m.c || AC[k.slice(2)] || 'var(--vz1, #3d7fb0)';
          const at = k[0] === 'w' ? 'data-sbws' : k[0] === 'a' ? 'data-sbadm' : 'data-sbview';
          return '<button type="button" class="sbq-t" ' + at + '="' + esc(k.slice(2)) + '" style="--c:' + c + '" title="' + esc(lb) + '"><i>' + (sv ? sv.outerHTML : '') + '</i><span>' + esc(lb) + '</span>'
            + (em && em.textContent.trim() ? '<em class="' + (em.classList.contains('hot') ? 'hot' : '') + '">' + esc(em.textContent.trim()) + '</em>' : '') + '</button>'; }).join('') + '</div>' : '';
      if(!rec){ rec = document.createElement('div'); rec.className = 'sbr'; }
      rec.classList.toggle('open', opn('r'));
      /* هر دو در پایین ستون، جدا از فهرست بخش‌ها: پرکاربرد، بعد اخیر */
      const ft = bar.querySelector('.sb-foot');
      if(ft){ if(rec.nextElementSibling !== ft) bar.insertBefore(rec, ft); if(box.nextElementSibling !== rec) bar.insertBefore(box, rec); }
      else{ if(!box.isConnected) bar.appendChild(box); if(!rec.isConnected) bar.appendChild(rec); }
      rec.innerHTML = R2.length ? '<button type="button" class="sbq-h" data-sbqt="r">اخیر<em>' + toFa(R2.length) + '</em>' + AR + '</button><div class="sbr-l">' + R2.map((x, i) => x.t === 'c'
          ? '<button type="button" class="sbr-i" data-sbrec="' + i + '"><span class="sbr-av">' + ctrAvaIn(x.n) + '</span><span class="sbr-tx"><b>' + esc(x.n) + '</b><small>پرونده</small></span></button>'
          : '<button type="button" class="sbr-i" data-sbrec="' + i + '"><span class="sbr-av doc" style="--c:' + (AC[x.k] || '#6b7a8c') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/></svg></span><span class="sbr-tx"><b>' + esc(x.l || '') + '</b><small>' + esc(KIND_LABEL[x.k] || 'سند') + '</small></span></button>').join('') + '</div>' : '';
    }
    window.sbQuickPaint = () => { clearTimeout(bar.__qt); bar.__qt = setTimeout(paint, 80); };
    new MutationObserver(ms => { if(ms.some(m => !(box && box.contains(m.target)) && !(rec && rec.contains(m.target)))) window.sbQuickPaint(); }).observe(bar, {childList: true, subtree: true, characterData: true});
    setTimeout(paint, 1200);
    /* شمارش استفاده: هر بار که از ستون یا کاشی بخشی باز شود */
    bar.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sbadm], [data-sbview]'); if(b) sbUse(keyOf(b)); }, true);
    bar.addEventListener('click', e => { const h = e.target.closest && e.target.closest('[data-sbqt]'); if(!h) return; e.preventDefault(); e.stopPropagation();
      const w = h.parentElement, on = !w.classList.contains('open'); w.classList.toggle('open', on); try{ localStorage.setItem('siteLogM.sbqo.' + h.dataset.sbqt, on ? '1' : '0'); }catch(er){} }, true);
    bar.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sbrec]'); if(!b) return; e.preventDefault(); e.stopPropagation();
      const x = sbJ(SB_REC, [])[+b.dataset.sbrec]; if(!x) return;
      try{ if(x.t === 'c') openContractorProfile(x.n); else if(!(window.deckOpenAt && window.deckOpenAt(x.k, x.id))) gotoAdminItem(x.k, x.id); }catch(er){} }, true);
  })();

  /* میان‌برهای صفحه‌کلید دسکتاپ: Ctrl+Enter ثبت فرمی که در آن هستید؛ Alt+1.4 خانه، میز کار، اسناد، گزارش‌ها */
  (function(){
    const vis = el => !!el && el.offsetParent !== null && !el.disabled;
    function formBtn(){
      const a = document.activeElement || document.body;
      const md = a.closest && a.closest('.modal-bg:not([hidden]) .modal');
      const scopes = [a.closest && a.closest('.modal.rf'), a.closest && a.closest('.af'), a.closest && a.closest('.prf'), a.closest && a.closest('#reportForm'), md].filter(Boolean);
      for(const sc of scopes){
        if(sc.id === 'reportForm'){ const b = document.getElementById('submitBtn'); if(vis(b)) return b; continue; }
        const b = sc.querySelector('.af-foot .go, [data-tesave], .prf-foot .send, .rf-foot .send, .rf-go');
        if(vis(b)) return b;
      }
      return null;
    }
    document.addEventListener('keydown', e => {
      if((e.ctrlKey || e.metaKey) && e.key === 'Enter'){ const b = formBtn(); if(b){ e.preventDefault(); b.click(); } return; }
      if(e.altKey && !e.ctrlKey && !e.metaKey && /^Digit[1-4]$/.test(e.code || '')){
        const id = ['tabHome', 'tabTasks', 'tabAdmin', 'tabView'][+e.code.slice(5) - 1]; const t = document.getElementById(id);
        if(t && !t.hidden && t.offsetParent !== null){ e.preventDefault(); t.click(); }
      }
    });
    /* راهنمای میان‌بر روی دکمه‌های ثبت */
    /* سرعت: راهنما فقط وقتی نشانگر روی دکمه می‌رود */
    document.addEventListener('pointerover', e => { const b = e.target.closest && e.target.closest('#submitBtn, .af-foot .go, [data-tesave], .prf-foot .send'); if(b && !b.title) b.title = 'Ctrl+Enter'; }, {passive: true});
    [['tabHome', 1], ['tabTasks', 2], ['tabAdmin', 3], ['tabView', 4]].forEach(([id, n]) => { const t = document.getElementById(id); if(t && !t.title) t.title = 'Alt+' + n; });
  })();

  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-attv]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const v = b.dataset.attv; try{ localStorage.setItem('siteLogM.attv', v); }catch(er){} document.querySelectorAll('.att-wrap').forEach(w => { if(w.querySelector('[data-attv="' + v + '"]')) w.dataset.v = v; }); }, true);

  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-b2all]'); if(!b) return; e.preventDefault();
    const w = b.parentElement && b.parentElement.querySelector('.bld2'); if(!w) return; const all = w.classList.toggle('only-on');
    b.firstChild.textContent = all ? 'همهٔ طبقات ' : 'فقط طبقه‌های فعال '; });

  /* منوی اکسل مدیریت کارگران: با انتخاب یا کلیک بیرون بسته می‌شود */
  document.addEventListener('click', e => { document.querySelectorAll('#wrkBody .wm3-xl[open]').forEach(d => { if(!d.contains(e.target) || e.target.closest('.wm3-xm button')) setTimeout(() => d.removeAttribute('open'), 0); }); });
  document.addEventListener('input', e => { const t = e.target; if(!t || !t.matches || !t.matches('#wrkBody .wm-pay')) return; const f = t.closest('.wm3-f'), h = f && f.querySelector('[data-wmtm]'); if(!h) return;
    const v = Number(toEn(t.value).replace(/[^\d]/g, '')) || 0; h.textContent = v ? '≈ ' + arToman(v) + ' تومان' : ''; });
  document.addEventListener('input', e => { const t = e.target; if(!t || !t.classList || !t.classList.contains('wm-iban')) return; const lb = t.closest('label'), em = lb && lb.querySelector('.wm-bank');
    if(em){ const b = window.wfBank ? window.wfBank(t.value) : ''; em.textContent = b ? 'بانک ' + b : ''; } });

  /* فرم‌های ثبت روی دسکتاپ: فیلدها در .fx-main و شرح/پیوست/دکمه‌ها در .fx-side (بی تغییر منطق؛ فقط جابه‌جایی گره‌ها) */
  (function(){
    const mq = window.matchMedia ? window.matchMedia('(min-width:1180px)') : {matches: false};
    const isSide = el => el.matches('.prf-foot, .wh-foot, .prf-ph, .qc-ph, .hsf-ph') || (el.matches('label.te-f') && !!el.querySelector(':scope > textarea')) || (el.matches('.te-f') && !!el.querySelector(':scope > .up-field'));
    function wrap(f){
      if(f.__fx || f.classList.contains('hsf')) return;
      const kids = Array.from(f.children); if(!kids.some(isSide)) return;
      /* ستون کناری فقط وقتی پیوست دارد؛ فرم کوچک بی پیوست یک ستون می‌ماند. دکمه‌ها همیشه نوار پایینِ تمام‌عرض */
      const hasUp = !!f.querySelector('.up-field');
      f.__fx = 1; f.classList.add('fx2'); if(!hasUp) f.classList.add('fx-one');
      const m = document.createElement('div'); m.className = 'fx-main'; const sd = document.createElement('div'); sd.className = 'fx-side';
      let foot = null;
      kids.forEach(k => { if(k.matches('.wh-fh, .prf-edh')) return; if(k.matches('.prf-foot, .wh-foot')){ foot = k; return; } (hasUp && isSide(k) ? sd : m).appendChild(k); });
      f.appendChild(m); if(hasUp) f.appendChild(sd); if(foot){ foot.classList.add('fx-foot'); f.appendChild(foot); }
    }
    const scan = () => { if(!mq.matches) return; document.querySelectorAll('.prf:not(.hsf), .wh-form').forEach(wrap); };
    /* فرم تازه، یا بخشی تازه داخل فرمی که هنوز چیده نشده */
    const FSEL = '.prf:not(.hsf), .wh-form';
    onAddedRaw(L => { if(!mq.matches) return; L.forEach(n => { const f = n.closest(FSEL); if(f) wrap(f); if(n.firstElementChild) n.querySelectorAll(FSEL).forEach(wrap); }); });
    try{ mq.addEventListener && mq.addEventListener('change', scan); }catch(e){}
    scan();
  })();

  /* فیلدِ پرشده نشان «has-val» می‌گیرد (نوار رنگی کنارش)؛ هنگام تایپ، تغییر و ساخته‌شدن فرم */
  (function(){
    const SEL = ':is(.field, .te-f, .prf, .w-f, .qy-add, .qy-loc, .te-catnew, .sp-zadd, .sf-g, .sf-dl) :is(input, textarea)';
    const mark = el => { if(!el || !el.matches || !el.matches(SEL)) return; const t = el.type; if(t === 'checkbox' || t === 'radio' || t === 'file' || t === 'hidden') return;
      el.classList.toggle('has-val', String(el.value || '').trim() !== ''); };
    ['input', 'change', 'focusout'].forEach(ev => document.addEventListener(ev, e => mark(e.target), true));
    onAdded(SEL, mark);
    document.querySelectorAll(SEL).forEach(mark);
  })();
