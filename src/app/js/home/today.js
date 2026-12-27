  /* ====== صف کارهای من ======
     همه از منابع واقعی و بی‌تکرار: کارت‌های امروز (گزارش روزانه و کارگری، پیام، دعوت)، کارتابل تأیید، مکاتبات منتظر من،
     کارهای باز من با موعدشان، پیگیری‌های سپرده به من، و آنچه نزد دیگران است. تختهٔ چهارستونه و نمای هفتهٔ خانه (js/home/board.js)
     از همین صف کشیده می‌شوند. هر مورد: lane جای پیش‌فرض، sk کلید بخش (نشان و رنگ)، kl نام نوع، dl جزئیات کوتاه، dt چند روز تا موعد. */
  /* کارگاه و بخش‌های پروژه: در مرحلهٔ طراحی یا با خاموش بودن بخش، نشانه‌های اجرایی خانه نمی‌آیند */
  const hmSite = () => { try{ return window.pjSiteOn ? window.pjSiteOn() : true; }catch(e){ return true; } };
  const hmMod = k => { try{ return !(window.modIsOff && window.modIsOff(k)); }catch(e){ return true; } };
  /* زمینهٔ هر بار ساختن خانه (homeRender پر می‌کند): فهرست پیگیری‌ها و آمار کارها */
  const tqCtx = {G: null, tk: null, I: null};
  function tqOpenRow(r){ const k = r.__admKind || 'task', id = String(pick(r,T.id) || r.__admId || ''); if(!id) return;
    let ok = false; try{ ok = window.deckOpenAt && window.deckOpenAt(k, id); }catch(e){}
    if(!ok){ try{ pushNavBack('خانه', () => switchTab('home')); }catch(e){} gotoAdminItem(k, id); } }
  function tqOpenWork(x){
    if(x.goto && x.goto.id){ try{ pushNavBack('خانه', () => switchTab('home')); }catch(e){} gotoAdminItem(x.goto.kind, x.goto.id, x.goto.who); return; }
    openDeck(); }
  const cctAddV0 = r => { try{ return r.__admKind === 'contract' ? cctAddV(r.__admRow) : 0; }catch(e){ return 0; } };
  const tqDurS = d => faDur(d).split(' و ')[0];   /* «۱۱ ماه» نه «۱۱ ماه و ۱۵ روز»: نوشتهٔ کارت کوتاه می‌ماند */
  /* موعد: «۳ روز گذشته»، «امروز»، «فردا»، وگرنه «۲۶ آذر» (سال فقط وقتی سال جاری نیست) */
  function tqDue(dd, d){
    if(dd < 0) return {t: tqDurS(-dd) + ' گذشته', c: 'r'}; if(dd <= 1) return {t: dd ? 'فردا' : 'امروز', c: 'w'};
    try{ const p = faParts(normDate(d)), t = faParts(todayShamsi()); return {t: toFa(p[2]) + ' ' + FA_MONTHS[p[1] - 1] + (p[0] !== t[0] ? ' ' + toFa(p[0]) : ''), c: ''}; }catch(e){ return {t: toFa(dd) + ' روز دیگر', c: ''}; } }
  const tqWait = (d, tail) => ({t: d ? tqDurS(d) + (tail || '') : 'تازه', c: d > 7 ? 'r' : ''});
  /* نام، طرف و یک نکتهٔ کوتاه هر سند؛ مبلغ سند محرمانه روی خانه نمی‌آید */
  function tqDocX(k, ar){
    const o = {t: '', who: '', dl: ''}; try{ const T = dqlTitle(k, ar), I = dqlInfo(k, ar), v = a => String(pick(ar, a) || '').trim(); o.t = T.t; o.who = T.party || ''; o.pc = k === 'statement' || k === 'contract';
      if(scdOf(k, ar)) o.dl = 'محرمانه'; else if(o.pc && I.amt) o.dl = dqlMoney(I.amt) + ' تومان'; else if(k === 'letter') o.dl = v(AD.lNo) ? toFa(v(AD.lNo)) : ''; else if(k === 'design') o.dl = v(AD.dDisc); else if(k === 'minute') o.dl = v(AD.mSubject) === T.t ? '' : v(AD.mSubject); }catch(e){} return o; }
  function tqItems(G, tk){
    const I = [], me = activeUserName(), mk = nameKey(me), now0 = new Date(); now0.setHours(0, 0, 0, 0);
    const sq = t => String(t || '').replace(/\s+/g, ' ').trim(), tx = h => sq(String(h || '').replace(/<[^>]*>/g, ' ')), other = n => n && nameKey(n) !== mk ? String(n).trim() : '';
    const kl = k => ({tasks: 'فعالیت', design: 'نقشه', chore: 'کار اداری'})[k] || KIND_LABEL[k] || 'فعالیت';
    /* ردیف کارتابل ← مورد صف: سند با نام و طرف خودش، فعالیت با محل اجرا */
    const base = r => { const k = r.__admKind || 'tasks', id = String((r.__admRow && pick(r.__admRow, AD.id)) || pick(r, T.id) || r.__admId || ''), side = String(pick(r, T.side) || '').trim(), sk = k === 'tasks' && side === 'کار اداری' ? 'chore' : k;
      const X = r.__admRow ? tqDocX(k, r.__admRow) : {t: '', who: '', dl: ''}, fl = r.__admRow ? '' : String(taskFloorRaw(r) || pick(r, T.pos) || '').trim();
      return {sk, kl: kl(sk), rk: (k === 'tasks' ? 'task' : k) + ':' + id, id, t: esc(toFa(X.t || sq(pick(r, T.title)) || 'بدون عنوان')), who: X.pc && X.who ? X.who : '', pty: X.who, dl: X.dl || (fl ? (/^-?\d+$/.test(fl) ? floorLabel(fl) : toFa(fl)) : ''), go: () => tqOpenRow(r), row: r}; };
    let AG = []; try{ AG = apvItems(); }catch(e){}
    const apvK = new Set(AG.map(g => g.k));
    /* ۱) کارت‌های امروز؛ موعدها و تأییدها از منبع خودشان می‌آیند و اینجا تکرار نمی‌شوند */
    const TK = {crew: ['crew', 'گزارش روزانه'], wrk: ['wrk', 'نیروی کارگری'], leave: ['leave', 'مرخصی'], fine: ['fine', 'جریمه']};
    let TD = []; try{ TD = h3Today(); }catch(e){}
    TD.forEach(c => {
      const h = (c.attr.match(/data-(?:hm|h3k)="(\w+)"/) || [])[1] || ''; if(h === 'mine' || (c.btn && apvK.has(h) && /leave|fine/.test(h))) return;
      const K = TK[h] || (/data-h3msg/.test(c.attr) ? ['ib', 'پیام'] : /data-tmopen/.test(c.attr) ? ['team', 'تیم'] : ['alert', 'یادآوری']), red = c.cls === 'due' || c.cls === 'bad', ms = /data-tmopen/.test(c.attr) && /^(\S+) نفر[^:]*: (.*)$/.exec(tx(c.sub)), rep = h === 'crew' || h === 'wrk';
      I.push({lane: 'act', tab: '', sk: K[0], kl: K[1], rk: 'td:' + h + sq(c.t), t: rep ? c.t + ' را ثبت کنید' : ms ? 'گزارش ' + ms[1] + ' نفر هنوز نرسیده' : c.t, dl: ms ? ms[2] : tx(c.sub), who: rep ? me : '', due: red ? {t: 'امروز', c: 'w'} : null, act: c.btn === 'ثبت' ? 'ثبت گزارش' : c.btn, attr: c.attr, dr: h === 'crew' && c.btn === 'ادامه', u: red ? 100 : /^(vio|grn)$/.test(c.cls) ? 70 : 40, dt: 0});
    });
    /* ۲) کارتابل تأیید (اسناد، مکاتبات، جریمه، مرخصی، مجوز کار، ورود مصالح، چارت، انبار…) */
    AG.forEach(g => g.rows.forEach(r => { const X = r.k ? tqDocX(r.k, r.row) : null, sk = r.k || ({unit: 'hov', unitsel: 'hov'})[g.k] || g.k, F = REG_FLOW[g.k];
      I.push({lane: 'act', tab: 'apv', sk, kl: r.k ? kl(r.k) : g.k === 'fine' ? 'جریمه' : (F && F.one) || g.t, rk: r.k ? r.k + ':' + r.id : g.k + ':' + sq(r.t), t: esc(toFa(X && X.t || r.t)), who: (X && X.who) || r.w || '', dl: X ? X.dl : r.sub || '',
        due: r.s ? {t: toFa(r.s).replace(/ (منتظر|از مهلت گذشته)$/, r.hot && / از مهلت/.test(r.s) ? ' گذشته' : ''), c: r.hot ? 'r' : r.fresh || !r.d ? '' : 'w'} : null, act: g.k === 'ib' ? 'بررسی' : 'بررسی و تأیید', go: r.go, u: 80 + Math.min(15, r.d || 0) + (r.hot ? 5 : 0), dt: r.hot ? -Math.max(1, r.d || 0) : 0}); }));
    /* ۳) کارهای باز من: عقب از موعد و موعد تا هفت روز بالا می‌آیند؛ بقیه (later) فقط وقتی ستون جا دارد */
    const used = new Set();
    ((tk && tk.mineL) || []).forEach(r => { const d = taskDue(r), dd = d ? Math.round((d - now0) / 864e5) : null, B = base(r), m2 = other(pick(r, T.m2)); used.add(String(pick(r, T.id) || r.__admId || '')); used.add(B.id);
      I.push(Object.assign(B, {lane: 'due', tab: dd == null ? 'later' : dd < 0 ? 'late' : dd <= 7 ? 'soon' : 'later', later: dd == null || dd > 7, who: B.who || m2 || B.pty || me, due: dd == null ? null : tqDue(dd, pick(r, T.due)), act: 'باز کردن', u: dd == null ? 1 : dd < 0 ? 60 + Math.min(20, -dd) : dd <= 7 ? 50 - dd * 3 : 5, dt: dd})); });
    /* ۴) ۸۸۸: بندهای صورتجلسهٔ زیرمجموعه، عقب یا نزدیک موعد؛ بند هم‌متن و هم‌مسئول در چند جلسه یک بار (قدیمی‌ترین موعد) */
    { const S1 = new Set(I.filter(x => x.lane === 'due').map(x => x.t));
      ((tk && tk.mnTeamL) || []).map(r => ({r, d: taskDue(r)})).filter(o => o.d).sort((a, b) => a.d - b.d).forEach(({r, d}) => { const ar = r.__admRow, id = String(r.__admId || ''); if(id && used.has(id)) return;
        const ow = mnRoleL(ar, AD.mOwner)[0] || mnRoleL(ar, AD.mFollow)[0] || '', B = base(r), kk = B.t + '|' + nameKey(ow); if(id) used.add(id); if(S1.has(B.t) || S1.has(kk)) return; S1.add(kk); const dd = Math.round((d - now0) / 864e5);
        I.push(Object.assign(B, {lane: 'due', tab: dd < 0 ? 'late' : 'soon', team: 1, who: ow, due: tqDue(dd, pick(r, T.due)), u: dd < 0 ? 38 + Math.min(12, -dd / 7) : 28 - dd, dt: dd})); }); }
    /* ۵) پیگیری‌های سپرده به من (کارت‌های فعالیت)، بی‌تکرار با موعدها؛ کارت‌های هم‌عنوان و هم‌شرح یک بار */
    const W = (G && G.work || []).filter(x => x && x.cat !== 'missing' && (x.forMe || (x.whos || [x.who]).some(n => n && nameKey(n) === mk)) && !(x.goto && x.goto.id && used.has(String(x.goto.id))));
    const wSeen = new Set(), dueT = new Set(I.filter(x => x.lane === 'due').map(x => x.t));
    const fol = (x, o) => { let k = '', r = null; try{ k = deckKindOf(x); r = deckRowOf(x, k); }catch(e){} const doc = r && k !== 'task', X = doc ? tqDocX(k, r) : null, sk = doc ? k : x.__p === 'b-adm' ? 'statement' : 'tasks', who = other((x.whos && x.whos.length ? x.whos : [x.who]).filter(Boolean)[0]);
      I.push(Object.assign({lane: 'fol', tab: 'fol', sk, kl: doc || sk === 'tasks' ? kl(sk) : 'سند', rk: (k || 'x') + ':' + (x.goto && x.goto.id || sq(x.title)), t: esc(toFa(X && X.t || x.title || '')), who: (X && X.pc && X.who) || who || (X && X.who) || '', hold: who, dl: (X && X.dl) || sq(h3WhoLine(x) || x.stage || x.text || ''),
        due: x.level === 'hot' ? {t: 'فوری', c: 'r'} : x.level === 'warm' ? {t: 'نزدیک موعد', c: 'w'} : null, act: 'پیگیری', go: () => tqOpenWork(x), dt: x.level === 'hot' ? 0 : null}, o)); };
    W.filter(x => { const k = sq(x.title) + '|' + String(h3WhoLine(x) || x.text || x.stage || ''); if(wSeen.has(k) || dueT.has(esc(toFa(x.title || '')))) return false; wSeen.add(k); return true; })
      .forEach(x => fol(x, {u: x.level === 'hot' ? 55 : x.level === 'warm' ? 35 : 20}));
    /* ۶) نزد دیگران: اسناد من در بررسی داخلی، اسناد بخش من (مدیر بخش)، و مکاتبات فرستاده‌شده‌ای که هنوز در صف است */
    const held = r => { try{ return admHeldBy(r.__admKind, r.__admRow); }catch(e){ return null; } };
    ((tk && tk.waitL) || []).forEach(r => { const H = held(r), dd = H && H.days > 0 ? H.days : 0, h = (H && H.who) || ''; I.push(Object.assign(base(r), {lane: 'wait', tab: 'sent', who: h, hold: h, due: tqWait(dd), u: 10 + Math.min(10, dd), dt: null})); });
    /* یک سند یک بار: قرارداد و الحاقیه‌هایش یک پرونده‌اند (همان قاعدهٔ شمارش اسناد) */
    const secK = r => { let g = ''; if(r.__admKind === 'contract'){ try{ g = cctNoK(r.__admRow); }catch(e){} } return r.__admKind + ':' + (g ? '#' + g : String(pick(r.__admRow, AD.id) || '')); };
    const secSeen = new Set(((tk && tk.waitL) || []).map(secK));
    ((tk && tk.secL) || []).slice().sort((a, b) => (cctAddV0(b) - cctAddV0(a))).forEach(r => { const sk0 = secK(r); if(secSeen.has(sk0)) return; let hot = false; const H = held(r); try{ hot = !!admCardHot(r.__admKind, r.__admRow); }catch(e){}
      if(!((H && H.who && nameKey(H.who) !== mk) || hot)) return; secSeen.add(sk0); const dd = H && H.days > 0 ? H.days : 0, who = (H && H.who) || String(pick(r, T.m1) || '').trim();
      I.push(Object.assign(base(r), {lane: 'wait', tab: 'sent', sec: 1, who, hold: who, due: hot ? {t: 'بحرانی', c: 'r'} : tqWait(dd), u: (hot ? 45 : 8) + Math.min(10, dd), dt: null})); });
    (window.ibTqRows ? window.ibTqRows() : {mine: []}).mine.forEach(o => I.push({lane: 'wait', tab: 'sent', sk: 'ib', kl: o.k, rk: 'ib:' + o.id, t: esc(o.t), who: o.to || '', hold: o.to || '', dl: o.to ? o.party : 'در صف بررسی', due: tqWait(o.d), go: () => window.ibTrOpen(o.id), u: 10 + Math.min(10, o.d), dt: null}));
    /* ۷) ۸۸۷: پیگیری‌های فوری پروژه که به من سپرده نشده؛ هر سند یا کار فقط یک بار (هم شناسه و هم عنوان) */
    { const ids = new Set(used), tl = new Set(I.map(x => x.t)); I.forEach(x => { if(x.id) ids.add(x.id); });
      W.forEach(x => { if(x.goto && x.goto.id) ids.add(String(x.goto.id)); tl.add(esc(toFa(x.title || ''))); });
      (G && G.work || []).filter(x => x && x.cat !== 'missing' && x.level === 'hot' && W.indexOf(x) === -1).forEach(x => { const id = x.goto && x.goto.id ? String(x.goto.id) : '', tt = esc(toFa(sq(x.title)));
        if((id && ids.has(id)) || tl.has(tt) || tl.has(esc(toFa(x.title || '')))) return; if(id) ids.add(id); tl.add(tt); fol(x, {prj: 1, u: 40}); }); }
    return I;
  }
  const tqGet = () => { if(!tqCtx.I){ try{ tqCtx.I = tqItems(tqCtx.G || {}, tqCtx.tk); }catch(e){ console.warn(e); tqCtx.I = []; } } return tqCtx.I; };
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
  /* شمار «بحرانی» کل پروژه فقط برای کسی که اجازهٔ دیدن هشدارهای همه را دارد */
  function hmAllAlerts(){ try{ return canAny('alert.all'); }catch(e){ return false; } }
