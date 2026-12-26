  /* ====== کارت پیمانکار و تأمین‌کننده: داده ======
     همهٔ عددهای کارت این‌جا یک بار حساب می‌شود و js/contractors/ctr-card.js فقط نشان می‌دهد.
     ckcData همزمان است (اسناد، کارها، مدارک)؛ ckcLate چیزهایی را می‌آورد که از سرور می‌رسند (نیرو، عکس، ایراد، کیفیت). */
  const ckT = (f, d) => { try{ const v = f(); return v == null ? d : v; }catch(e){ return d; } };
  /* تاریخ کوتاه: «۴ دی»؛ سال فقط وقتی سال جاری نیست */
  const ckDay = v => { const p = ckT(() => faParts(v)); if(!p || !p[1]) return ''; const y = faParts(todayShamsi())[0]; return toFa(p[2]) + ' ' + FA_MONTHS[p[1] - 1] + (p[0] === y ? '' : ' ' + toFa(p[0])); };
  const ckIn = (v, t) => { const n = tfLeft(v); return n == null ? '' : n < 0 ? toFa(-n) + ' روز گذشته' : n === 0 ? 'امروز' : n > 60 ? 'تا ' + ckDay(v) : toFa(n) + (t || ' روز'); };
  const ckIsOld = t => t === 'own';
  const ckId = r => String(pick(r, AD.id) || '');

  /* قراردادها: هر قرارداد با الحاقیه‌هایش یک ردیف */
  function ckContracts(rows){
    return rows.filter(r => !cctAddV(r) || !rows.some(x => x !== r && !cctAddV(x) && cctNoK(x) && cctNoK(x) === cctNoK(r))).filter(r => !ckT(() => admCancelled(r), false)).map(r => {
      const E = ckT(() => ctrEndState(r)), T = ckT(() => ctTotalAmt(r), {total: moneyNum(pick(r, AD.cAmount)), n: 0});
      return {r, id: ckId(r), no: String(pick(r, AD.cNo) || '').trim(), t: String(pick(r, AD.cTitle) || '').trim(), amt: T.total || 0, add: T.n || 0,
        b: normDate(pick(r, AD.cStart) || '') || '', e: (E && E.end) || normDate(pick(r, AD.cEnd) || '') || '', left: E ? (E.over ? -E.over : E.left) : null, done: !!(E && E.done), pen: E ? E.pen : 0, cost: String(pick(r, AD.cType) || '')}; })
      .sort((a, b) => (a.done - b.done) || String(b.b).localeCompare(String(a.b)));
  }
  /* صورت وضعیت‌های زنده: مبلغ، پرداخت و این‌که الان دست کیست */
  function ckStatements(rows){
    return stLive(rows).filter(r => !ckT(() => admCancelled(r), false)).map(r => {
      const st = String(effectiveReview(r) || '') || RV_DRAFT, done = !!isPaid(r), amt = moneyNum(pick(r, AD.sAmount)), H = ckT(() => admHeldBy('statement', r));
      return {r, id: ckId(r), no: String(pick(r, AD.sNo) || '').trim(), cno: ctrNoKey(pick(r, AD.sCno)), cn: String(pick(r, AD.sName) || '').trim(), amt, paid: done ? Math.max(amt, paidOf(r)) : paidOf(r), done, st, ok: done || /^(تایید|تأیید) شده|^پرداخت شده/.test(st), rej: /^رد/.test(st), H,
        d: normDate(pick(r, AD.sDate) || pick(r, AD.date) || '') || ''}; })
      .sort((a, b) => (parseFloat(toEn(b.no)) || 0) - (parseFloat(toEn(a.no)) || 0) || String(b.d).localeCompare(String(a.d)));
  }
  function ckMoney(K, S){
    const sum = (L, f) => L.reduce((t, x) => t + (f(x) || 0), 0);
    const amt = sum(K, k => k.amt), bill = sum(S, s => s.amt), paid = sum(S, s => Math.min(s.paid, s.amt || s.paid)), due = sum(S.filter(s => s.ok), s => Math.max(0, s.amt - s.paid));
    return {amt, bill, paid, due, wait: Math.max(0, bill - paid - due), rest: Math.max(0, amt - bill), over: amt && bill > amt ? bill - amt : 0};
  }
  /* کارها از سه جا: کار در فضاها، محدودهٔ رشته‌ها و فعالیت‌های اجرایی. p درصد، g درصدی که طبق برنامه باید باشد */
  function ckWorks(name){
    const W = [], T0 = faToDate(todayShamsi()), nk = normName(name), day = 864e5;
    const plan = (b, e, p) => { const B = b && faToDate(b), E = e && faToDate(e); if(!E || p >= 100) return {}; const over = Math.round((T0 - E) / day); if(!B || E <= B) return {g: over > 0 ? 100 : null, late: over > 0 ? over : 0};
      const g = Math.max(0, Math.min(100, (T0 - B) / (E - B) * 100)); const lag = Math.round((g - (p || 0)) / 100 * (E - B) / day); return {g, late: over > 0 ? over : lag > 2 && g - (p || 0) > 5 ? lag : 0, soon: B > T0}; };
    ckT(() => spw.m.forEach((o, k) => { if(!o.c || normName(o.c) !== nk) return; const q = k.split('¦'), x = spwPkg(q[0], q[1], q[2]);
      W.push(Object.assign({k: 'sp', t: x.s, pl: spwLocLb(x.fk, x.loc) + (x.loc ? '، ' + floorLabel(x.fk) : ''), p: Math.round(x.p), b: o.b || '', e: o.e || '', q: o.q && o.u ? toFa(o.q) + ' ' + o.u : '', at: ' data-spwgo="' + esc(x.fk + '¦' + x.loc) + '"'}, plan(o.b, o.e, x.p))); }));
    ckT(() => pg.a.forEach(a => { if(normName(a.c) !== nk || W.some(w => w.k === 'sp' && w.t === a.s)) return; const p = pgCtrPct(a.c, a.s);
      W.push({k: 'pg', t: a.s, pl: a.f.length ? a.f.slice(0, 3).map(f => floorLabel(f)).join('، ') + (a.f.length > 3 ? ' و ' + toFa(a.f.length - 3) + ' طبقهٔ دیگر' : '') : 'همهٔ طبقه‌ها', p: p == null ? null : Math.round(p), at: ' data-ckcsk="' + esc(a.s) + '"'}); }));
    ckT(() => (tasksAll || []).forEach(r => { if(r.__adm || taskGroupOf(r) !== 'اجرایی' || !taskCtrKeys(r).some(c => c !== TK_NO_CTR && sameEntity(c, name))) return;
      const id = String(pick(r, T.id) || ''), S = taskStatus(r).cls, dn = S === 'done', e = normDate(taskDue(r) || '') || '', b = normDate(pick(r, T.start) || '') || ''; let p = dn ? 100 : ckT(() => tkPctNow(r, id));
      W.push(Object.assign({k: 'tk', t: String(pick(r, T.title) || 'فعالیت'), pl: ckT(() => taskPlaceText(r), ''), p: p == null ? null : Math.round(p), b, e, at: ' data-ctpgo="task¦' + esc(id) + '"'}, dn ? {} : plan(b, e, p))); }));
    const rk = w => w.p >= 100 ? 3 : w.late ? 0 : w.soon || !w.p ? 2 : 1;
    return W.sort((a, b) => rk(a) - rk(b) || (b.late || 0) - (a.late || 0) || String(a.e || '9').localeCompare(String(b.e || '9')));
  }
  /* تاریخ‌های اعتبار ثبت‌شده در پرونده (بیمه، گواهی، مجوز…)؛ چهار مدرک اصلی اگر نباشند جای خالی‌شان دیده می‌شود */
  function ckValid(c, spec, name){
    const L = Array.from(new Set(tfFor(name, c, spec).L.concat(['cr', 'of']))), out = [];
    L.forEach(p => { const P = tfPack(p); if(P) P.f.forEach(x => { if(x[2] !== 'e') return; const v = tfVal(spec, p, x[0]); if(!v) return;
      const t = x[1].replace(/^پایان (اعتبار )?/, ''); out.push({t, v, n: tfLeft(v), s: p !== 'cr' ? P.t : x[0] === 'ie' ? [tfVal(spec, p, 'ic'), tfVal(spec, p, 'ip') && toFa(tfVal(spec, p, 'ip')) + ' نفر'].filter(Boolean).join('، ') : x[0] === 'ge' ? [tfVal(spec, p, 'gr') && 'پایهٔ ' + tfVal(spec, p, 'gr'), tfVal(spec, p, 'fi')].filter(Boolean).join('، ') : x[0] === 'he' ? tfVal(spec, p, 'hn') : '', ic: x[0] === 'ie' ? 'shield-check' : x[0] === 'he' ? 'hard-hat' : p === 'of' ? 'briefcase' : 'medal'}); }); });
    out.sort((a, b) => a.n - b.n);
    out.miss = tfVal(spec, 'cr', 'ie') ? [] : ['بیمه‌نامه']; if(!tfVal(spec, 'cr', 'ge') && !/ندارد/.test(tfVal(spec, 'cr', 'gr'))) out.miss.push('گواهی صلاحیت');
    return out;
  }
  function ckcData(name){
    const c = ckT(() => ctrContactOf(name), {}) || {}, spec = ckT(() => tfOf(name), {}), ty = ckT(() => ctrTypeOf(name), '') || c.t || 'ctr';
    const KEY = {contracts: 'contract', statements: 'statement', letters: 'letter', minutes: 'minute', designs: 'design'};
    const P = ckT(() => ctDocsParts(name, key => (adminAll || []).filter(x => x.kind === KEY[key]).map(x => x.row)), {docs: []}), of = k => P.docs.filter(x => x.kd === k).reduce((a, x) => a.concat(x.all), []);
    const D = {name, c, spec, ty, docs: P.docs, K: ckContracts(of('contract')), S: ckStatements(of('statement')), W: ckWorks(name), V: ckT(() => ckValid(c, spec, name), Object.assign([], {miss: []})),
      gen: ckT(() => { const k = normName(ctrCanon(name)); return (window.arcData().gen || []).filter(f => f.p && normName(ctrCanon(f.p)) === k); }, [])};
    D.M = ckMoney(D.K, D.S);
    /* کسی که قرارداد و صورت وضعیت را نمی‌بیند: نه «قرارداد ندارد» نادرست، نه زبانهٔ مالی خالی */
    D.seeK = docKindOk('contract') || !!D.K.length; D.seeM = D.seeK || docKindOk('statement') || !!D.S.length;
    D.pj = ckT(() => window.pjOfParty(name).filter(x => !x.cur), []);
    /* درصد کل: اول پیشرفت واقعی کارها؛ اگر نبود، سهم صورت وضعیت‌ها از مبلغ قرارداد */
    const A = D.W.filter(w => w.k !== 'tk' && w.p != null), B = A.length ? A : D.W.filter(w => w.p != null), av = L => Math.round(L.reduce((t, w) => t + w.p, 0) / L.length);
    D.by = B.some(w => w.p > 0) ? 'w' : D.M.amt && D.M.bill ? 'm' : B.length ? 'w' : ''; D.p = D.by === 'w' ? av(B) : D.by === 'm' ? Math.min(100, Math.round(D.M.bill / D.M.amt * 100)) : 0;
    /* بازهٔ قرارداد: قراردادهای باز؛ اگر همه تمام شده‌اند، همه */
    const R0 = D.K.filter(k => !k.done && (k.left == null || k.left >= 0)), R1 = R0.length ? R0 : D.K; D.run = R1;
    D.b = R1.map(k => k.b).filter(Boolean).sort()[0] || ''; D.e = R1.map(k => k.e).filter(Boolean).sort().pop() || '';
    const b = D.b && faToDate(D.b), e = D.e && faToDate(D.e), t = faToDate(todayShamsi()); D.g = b && e && e > b ? Math.max(0, Math.min(100, Math.round((t - b) / (e - b) * 100))) : null;
    D.lag = D.by === 'w' && D.g != null && D.g > 0 ? Math.round((D.g - D.p) / 100 * (e - b) / 864e5) : null;
    D.st = D.seeK && !D.K.length && !D.S.length && !D.W.length ? 'new' : D.K.length && !D.W.some(w => w.p < 100 || w.p == null) && (D.K.every(k => k.done) || (D.by === 'w' && D.p >= 100)) ? 'end' : 'run';
    return D;
  }
  /* نیروی یک بازه: نفر هر روز، جمع به تفکیک محل و تخصص و فعالیت، دفتر روزانه و عکس‌ها. name نام طرف است یا تابعی که ردیف‌های لازم را جدا کند */
  function ckCrew(R, name){
    const o = {dates: (R.dates || []).map(d => normDate(d) || d), by: {}, zone: {}, skill: {}, act: {}, log: [], ph: [], n: 0, days: 0, os: 0, max: 0, last: ''}, put = (m, k, v) => { k = String(k || '').trim(); if(k) m[k] = (m[k] || 0) + v; };
    (R.rows || []).forEach(r => { if(typeof name === 'function' ? !name(r) : !sameEntity(String(pick(r, F.contractor) || ''), name)) return; const d = normDate(pick(r, F.date) || '') || '', n = menOf(r), z = String(pick(r, F.zone) || '').trim();
      put(o.by, d, n); put(o.zone, z, n); put(o.skill, pick(r, F.skill), n); put(o.act, pick(r, F.activity), n); o.n += n; o.os += +toEn(String(pick(r, F.ostad) || 0)) || 0;
      o.log.push({d, n, z: [z, String(pick(r, F.sub) || '').trim()].filter(Boolean).join('، '), a: String(pick(r, F.activity) || '').trim() || String(pick(r, F.skill) || '').trim() || 'حضور در کارگاه'});
      ckT(() => attachList(pick(r, F.photos)).forEach(a => { const k = ATT_KIND(a.ext); if(k === 'img' || k === 'vid') o.ph.push({a, d, z, v: k === 'vid'}); })); });
    const dk = Object.keys(o.by).filter(d => o.by[d] > 0).sort(); o.days = dk.length; o.last = dk[dk.length - 1] || ''; o.max = Math.max(0, ...dk.map(d => o.by[d]));
    o.log.sort((a, b) => b.d.localeCompare(a.d)); o.ph.sort((a, b) => b.d.localeCompare(a.d)); return o;
  }
  async function ckCrewLoad(name, mode){ const t = todayShamsi(); let R = {dates: [], rows: []};
    if(mode === 'day'){ const b = await fetchBundle(t); R = {dates: [t], rows: (b.day && b.day.rows) || []}; }
    else if(/^c:/.test(mode)){ const pr = mode.slice(2).split('|'); R = await fetchRangeFor(name, pr[1] || t, 'c:' + pr[0]); }
    else R = await fetchRangeFor(name, t, mode);
    return ckCrew(R, name); }
  /* چیزهای باز کارگاه که گردن این طرف است، و کارنامهٔ کیفیت، ایمنی، تغییرات و مصالح */
  async function ckSite(name){
    const q = f => Promise.resolve().then(f).catch(() => 0), same = v => ctrSame(v, name), o = {iss: [], kv: [], ch: [], mt: []};
    await Promise.all([q(() => issLoad()), q(() => qcLoad()), q(() => hseLoad()), q(() => coLoad()), q(() => whLoad())]);
    o.iss = ckT(() => issRows().filter(x => x.ctr && same(x.ctr) && x.st !== 'fixed'), []);
    ckT(() => { const I = qc.irs.filter(r => same(r.ctr) && r.insp && r.st !== QC_ST.cancel), N = qc.ncrs.filter(n => same(n.ctr) && n.st !== 'بسته');
      if(I.length) o.kv.push(['پذیرش در بازرسی', toFa(Math.round(100 * I.filter(r => r.st === QC_ST.ok).length / I.length)) + '٪ از ' + toFa(I.length)]); if(N.length) o.kv.push(['عدم انطباق باز', toFa(N.length) + ' مورد', 1]); });
    ckT(() => { const L = hseState.list.filter(r => same(r.ctr) || (r.fine && r.fine.on && r.fine.target === 'پیمانکار' && same(r.fine.name))), inc = L.filter(r => r.type === 'inc'), F1 = L.filter(r => r.fine && r.fine.on), amt = F1.reduce((t, r) => t + hseAmt(r), 0);
      if(!L.length) return; o.hse = hseRepCan(); o.kv.push(['حادثه', inc.length ? toFa(inc.length) + ' مورد' : 'ندارد', inc.length]); if(F1.length) o.kv.push(['جریمهٔ ایمنی', toFa(F1.length) + ' مورد' + (hseRepCan() && amt ? '، ' + toFa(amt.toLocaleString('en-US')) + ' تومان' : '')]); });
    ckT(() => { o.ch = co.list.filter(x => same(x.ctr)); });
    ckT(() => { const m = new Map(); wh.moves.forEach(x => { if(!/^(out|loan|ret)$/.test(x.t) || !(same(x.to) || same(x.from))) return; x.lines.forEach(l => m.set(l.c, (m.get(l.c) || 0) + (x.t === 'ret' ? -1 : 1) * moneyNum(l.q))); });
      m.forEach((q1, c) => { const it = whItem(c); if(q1) o.mt.push([it ? it.n : c, whFmt(q1) + ' ' + ((it && it.u) || '')]); }); });
    return o;
  }
  /* سابقه: هر اتفاق تاریخ‌دار این پرونده، تازه‌ترین اول */
  function ckEvents(D, X){
    const E = [], t0 = dayKey(todayShamsi()), add = (d, k, ic, t, s, at) => { d = normDate(d || '') || ''; if(d && dayKey(d) <= t0) E.push({d, k, ic, t, s: s || '', at: at || ''}); };
    const row = {contract: 'قرارداد', statement: 'صورت وضعیت'};
    D.docs.forEach(g => g.all.forEach(r => { const id = ckId(r), at = ' data-ctpgo="' + g.kd + '¦' + esc(id) + '"', dt = admSentDate(g.kd, r) || pick(r, AD.date);
      if(row[g.kd]){ const no = String(pick(r, g.kd === 'contract' ? AD.cNo : AD.sNo) || ''), nm = (g.kd === 'contract' && cctAddV(r) ? 'الحاقیهٔ ' : row[g.kd] + ' ') + '<bdi>' + esc(toFa(no)) + '</bdi>';
        if(g.kd === 'contract') add(pick(r, AD.cStart) || dt, 'fin', 'file-text', nm + ' شروع شد', pick(r, AD.cTitle), at); else add(dt, 'fin', 'file-text', nm + ' ثبت شد', arToman(moneyNum(pick(r, AD.sAmount))) + ' تومان', at);
        stageLogOf(r).forEach(e => { if(!e) return; if(e.type === 'pay') add(e.date, 'fin', 'money', 'پرداخت ' + esc(arToman(moneyNum(e.amount))) + ' تومان', 'برای ' + row[g.kd] + ' ' + toFa(no), at); else if(!e.type && e.to && /^(تایید|تأیید|رد)/.test(e.to)) add(e.date, 'fin', /^رد/.test(e.to) ? 'x' : 'check', nm + ': ' + esc(e.to), e.by || '', at); }); }
      else add(dt, 'doc', g.kd === 'letter' ? 'envelope-simple' : g.kd === 'minute' ? 'users' : 'compass', esc(toFa(g.kd === 'letter' ? (g.tk === 'letter-in' ? 'نامه رسید: ' : 'نامه فرستاده شد: ') + (pick(r, AD.lSubject) || '') : g.kd === 'minute' ? 'جلسه: ' + mnTitleOf(r, 70) : 'نقشه: ' + dsTitle(r))), '', at); }));
    D.W.forEach(w => { if(w.p >= 100 && w.e) add(w.e, 'work', 'check', esc(w.t) + ' تمام شد', w.pl, w.at); });
    if(X){ X.iss.forEach(x => add(x.date, 'work', 'warning', esc(x.t || 'ایراد'), x.no || '', '')); X.ch.forEach(x => add(x.d || x.date, 'fin', 'path', esc(x.title || 'تغییر'), x.st, '')); }
    (D.ev || []).forEach(e => add(e.d, e.k, e.ic, e.t, e.s, e.at));
    D.gen.forEach(f => add(f.d, 'doc', 'file', esc(f.t), f.ty || '', ''));
    return E.sort((a, b) => dayKey(b.d).localeCompare(dayKey(a.d)));
  }
