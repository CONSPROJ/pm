  /* ====== ماشین‌آلات ======
     «ماشین‌آلات»: فهرست دستگاه‌ها (کد، نام، نوع، مالک، پلاک، محل، نرخ ساعتی، دورهٔ سرویس، اجاره، مدارک، اپراتورها)
     «کارکرد ماشین»: سوابق کارکرد (work)، خرابی (down)، سرویس و تعمیر (svc) و هزینهٔ جاری (exp)
     این‌جا داده، فرم‌ها و صفحهٔ فهرست است؛ کارت هر دستگاه: registers/machine-card.js · حساب‌ها: lib/machine-plan.mjs */
  const MC_KIND = 'ماشین‌آلات', MCL_KIND = 'کارکرد ماشین';
  const MC_TYPES = ['تاورکرین','بالابر','لودر','بیل مکانیکی','بابکت','پمپ بتن','میکسر','جرثقیل','کمپرسی','دیزل ژنراتور','کمپرسور باد','ویبراتور','پیکور','سایر'];
  const MC_LT = {work:{t:'کارکرد', c:'ok'}, down:{t:'خرابی', c:'out'}, svc:{t:'سرویس و تعمیر', c:'adj'}, exp:{t:'هزینهٔ جاری', c:'mut'}};
  const MCL_KEYS = ['no','t','m','date','h','op','fl','act','cost','note','proj','fixed','tp','nx','hrs','ph','ctr','rp','rt','rd','sg'], MCI_KEYS = ['c','n','type','owner','plate','loc','rate','svc','mo','from','to','off','ret','doc','ops','chk','ok'], MC_SVC = () => REGS.mnt.f.find(F => F.k === 'tp').opts();
  const mc = {t: 0, busy: null, items: [], logs: [], old: [], tab: 'list', q: '', off: false};
  const mcCanM = () => { try{ return canAny('mc.manage'); }catch(e){ return false; } };
  const mcCanL = () => { try{ return mcCanM() || can('mc.log'); }catch(e){ return false; } };
  async function mcLoad(force){
    if(!force && mc.t && Date.now() - mc.t < 30000) return mc;
    if(mc.busy) return mc.busy;
    mc.busy = (async () => { try{ const [A] = await Promise.all([ndLoadKinds([MC_KIND, MCL_KIND]), fxList(REGS.mnt.kind, true).catch(() => [])]);
      mc.items = A.filter(o => o.__k === MC_KIND).map(o => Object.assign(o, {c: String(o.c || o.__t)}));
      mc.logs = A.filter(o => o.__k === MCL_KIND).map(o => Object.assign(o, {no: String(o.no || o.__t)})); mc.t = Date.now(); }catch(e){} mc.busy = null; return mc; })();
    return mc.busy;
  }
  /* یک سابقه برای هر دستگاه. ثبت تازه (از کارت دستگاه یا دفتر «تعمیرات») همیشه «کارکرد ماشین» است؛ ردیف‌های قدیمی دفتر
     «نگهداری ماشین‌آلات» سر جایشان می‌مانند و این‌جا کنار بقیه خوانده می‌شوند. هزینه در آن دفتر تومان است و در کارکرد ریال. */
  const mcFind = (n, code) => { const k = matKey(n), c = matKey(code), A = mc.items; return A.find(i => c && (matKey(i.c) === c || (i.plate && matKey(i.plate) === c))) || A.find(i => k === matKey(i.n + ' — ' + i.c)) || A.find(i => k && matKey(i.n) === k) || null; };
  const mcOld = () => (fxC.get(REGS.mnt.kind) || []).map(x => { const o = x.o, i = mcFind(o.item, o.code), dn = o.st === 'down' || o.st === 'wait';
    return {id: 'L:' + x.id, no: o.no || '', t: dn ? 'down' : 'svc', m: i ? i.c : '', mn: o.item, date: o.date, cost: moneyNum(o.cost) * 10, note: o.note || '', tp: o.tp || '', nx: o.nx || '', by: o.by || ''}; });
  const mcAll = () => mcOld().concat(mc.logs).sort((a, b) => dayKey(a.date) < dayKey(b.date) ? -1 : dayKey(a.date) > dayKey(b.date) ? 1 : 0);
  const mcMntRows = norm => (fxC.get(REGS.mnt.kind) || []).map(x => { const i = norm && mcFind(x.o.item, x.o.code); return i ? {id: x.id, o: Object.assign({}, x.o, {item: i.n, code: i.c})} : x; })
    .concat(mc.logs.filter(l => l.t === 'down' || l.t === 'svc').map(l => { const i = mcItem(l.m) || {}, st = l.t === 'down' && !l.fixed ? 'down' : 'done';
      return {id: 'M:' + l.id, o: {item: i.n || l.m, code: l.m, tp: l.tp || (l.t === 'down' ? 'تعمیر' : MC_SVC()[0]), ctr: i.owner || '', date: l.date, nx: l.nx || '', hrs: l.hrs || '', cost: l.cost ? String(l.cost / 10) : '', note: l.note || '', ph: l.ph || '', no: l.no, by: l.by, at: l.at, st,
        log: [{st: l.t === 'down' ? 'down' : 'done', d: l.date, by: l.by}].concat(l.fixed ? [{st: 'done', d: l.fixed, by: ''}] : [])}}; }));
  /* وضعیت هر دستگاه از سوابق دفتر: آخرین سابقه، با نزدیک‌ترین سررسیدی که هنوز انجام نشده */
  const mntKey = o => { const i = mcFind(o.item, o.code); return i ? i.c : matKey(o.item) + '|' + matKey(o.code); };
  const mntLast = L => { const G = new Map(); L.forEach(o => { const k = mntKey(o); G.set(k, (G.get(k) || []).concat(o)); });
    return Array.from(G.values()).map(A => { const o = A.reduce((a, b) => dayKey(b.date) >= dayKey(a.date) ? b : a); return Object.assign({}, o, {nx: svcNext(A.map(x => ({t: 'svc', tp: x.tp, date: x.date, nx: x.nx}))).d}); }); };
  /* همین کار برای همین دستگاه بعداً دوباره انجام شده، پس سررسیدش گذشته نیست */
  const mntDone = o => { const k = mntKey(o); return mcMntRows().some(x => x.o !== o && x.o.tp === o.tp && dayKey(x.o.date) > dayKey(o.date) && mntKey(x.o) === k); };
  /* ذخیرهٔ فرم دفتر «تعمیرات»؛ دستگاهی که در فهرست نیست مثل قبل در خود دفتر می‌ماند (false) */
  async function mcMntPut(id, o, isNew){
    const old = /^M:/.test(id) ? mc.logs.find(l => 'M:' + l.id === id) : null, i = mcFind(o.item, o.code); if(!old && (!isNew || !i)) return false;
    const v = {tp: o.tp, date: o.date, nx: o.nx || '', hrs: o.hrs || '', cost: rialIn(o.cost) * 10, note: o.note || '', ph: o.ph || ''}; if(i) v.m = i.c;
    if(old){ const n = Object.assign({}, old, v); await whPatch(old.id, whPack(n, MCL_KEYS)); Object.assign(old, n); return id; }
    await mcLoad(true); const no = whNextNo('ML', mc.logs), nid = await ndPost(ndRow(MCL_KIND, no, whPack(Object.assign({no, t: 'svc', proj: whProj()}, v), MCL_KEYS))); await mcLoad(true); return 'M:' + nid;
  }
  /* خرابی رفع شد؛ ردیف قدیمی در دفتر خودش بسته می‌شود. x: ساعت توقف، هزینه و شرح، اگر پرسیده شده */
  async function mcFix(id, x){
    if(/^L:/.test(id)){ const y = (fxC.get(REGS.mnt.kind) || []).find(z => 'L:' + z.id === id); if(y) await fxPut(REGS.mnt.kind, y.id, Object.assign({}, y.o, {st: 'done', log: (y.o.log || []).concat([{st: 'done', d: todayShamsi(), by: fxMe()}])})); return; }
    const l = mc.logs.find(y => y.id === id); if(!l) return; const n = Object.assign({}, l, {fixed: todayShamsi()}, x); await whPatch(l.id, whPack(n, MCL_KEYS)); Object.assign(l, n);
  }
  const mcItem = c => mc.items.find(i => i.c === c) || null;
  function mcStat(i, mon){
    const L = mcAll().filter(l => l.m === i.c), inM = l => !mon || toEn(l.date || '').slice(0, 7) === mon;
    const work = L.filter(l => l.t === 'work' && inM(l)).reduce((a, l) => a + moneyNum(l.h), 0), down = L.filter(l => l.t === 'down' && inM(l)).reduce((a, l) => a + moneyNum(l.h), 0);
    const svcCost = L.filter(l => l.t === 'svc' && inM(l)).reduce((a, l) => a + moneyNum(l.cost), 0) + L.filter(l => l.t === 'down' && inM(l)).reduce((a, l) => a + moneyNum(l.cost), 0);
    const lastSvc = L.filter(l => l.t === 'svc' && (!l.tp || l.tp === MC_SVC()[0])).slice(-1)[0], nx = svcNext(L);   /* تعمیر و بازرسی شمارش سرویس ساعتی را صفر نمی‌کند */
    const sinceSvc = L.filter(l => l.t === 'work' && (!lastSvc || dayKey(l.date) >= dayKey(lastSvc.date))).reduce((a, l) => a + moneyNum(l.h), 0);
    const avail = work + down ? Math.round(100 * work / (work + down)) : null;
    const hd = i.svc > 0 ? sinceSvc >= i.svc ? 'late' : sinceSvc >= i.svc * .85 ? 'soon' : '' : '', due = hd === 'late' || nx.due === 'late' ? 'late' : hd || nx.due;
    const openDown = L.filter(l => l.t === 'down' && !l.fixed).length;
    const cost = machineCost(i, L, normDate(todayShamsi())).reduce((a, x) => a + (!mon || x.m === mon ? x.sum : 0), 0);
    return {work, down, avail, cost, svcCost, sinceSvc, due, nx: nx.d, lastSvc, openDown, last: L.slice(-1)[0]};
  }
  const mcMon = () => toEn(todayShamsi()).slice(0, 7), mcToday = () => normDate(todayShamsi()), mcNid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  /* سررسیدهای یک دستگاه؛ s اگر mcStat از پیش حساب شده باشد */
  const mcDues = (i, s) => machineDues(i, mcAll().filter(l => l.m === i.c), (s || mcStat(i)).sinceSvc, mcToday());
  const mcErr = e => showDialog('err', 'ثبت نشد', friendlyErr(e));

  /* ---- ثبت و ویرایش ----
     پیش از نوشتن، آخرین نسخه از سرور خوانده می‌شود تا تغییر نفر دیگر پاک نشود */
  async function mcFresh(){ if(mc.busy) await mc.busy; const t = Date.now(); await mcLoad(true); if(mc.t < t) throw new Error('اتصال اینترنت را بررسی کنید و دوباره بزنید.'); }
  const mcDone = t => { ckvSync(); mcRender(); if(t) shrToast(t); };
  async function mcPutItem(c, f){ await mcFresh(); const i = mcItem(c); if(!i) throw new Error('این دستگاه دیگر در فهرست نیست.'); const o = whPack(i, MCI_KEYS); f(o); await whPatch(i.id, o); MCI_KEYS.forEach(k => { delete i[k]; }); Object.assign(i, o); }
  async function mcAddLog(o){
    await mcFresh(); const no = whNextNo('ML', mc.logs), x = whPack(Object.assign({no, proj: whProj()}, o), MCL_KEYS); await ndPost(ndRow(MCL_KIND, no, x)); await mcLoad(true); return no; }
  async function mcSetLog(id, f){ await mcFresh(); const l = mc.logs.find(x => x.id === id); if(!l) throw new Error('این سابقه دیگر نیست.'); const n = Object.assign({}, l); f(n); await whPatch(id, whPack(n, MCL_KEYS)); Object.assign(l, n); }
  const mcOps = () => Array.from(new Set(mc.items.reduce((a, i) => a.concat((i.ops || []).map(o => o.n)), []).concat(mc.logs.map(l => l.op)).filter(Boolean)));
  const mcUp = async f => { if(!f) return ''; try{ f = await upPrep(f); }catch(e){} return upEnqueue(() => upTry(f, null, 'machine')); };
  const MC_EXP = ['سوخت و برق', 'اپراتور', 'حمل و نصب', 'سایر'];

  /* یک فرم برای هر نوع سابقه؛ l یعنی اصلاح همان سابقه. c خالی باشد دستگاه هم پرسیده می‌شود */
  async function mcAskLog(t, c, l){
    await mcLoad(); const A = mc.items.filter(i => !i.off), lb = i => i.n + ' — ' + i.c, i0 = c ? mcItem(c) : null, v = l || {}; if(!i0 && !A.length) return showDialog('warn', 'دستگاهی نیست', mcCanM() ? 'اول با «دستگاه تازه» دستگاه را تعریف کنید.' : 'هنوز دستگاهی تعریف نشده.');
    ckT(() => qcLists()); dlFill('mcOpList', mcOps());
    const M = i0 ? [] : [{k: 'm', t: 'دستگاه', need: 1, opts: (A.length > 1 ? [''] : []).concat(A.map(lb)), v: A.length > 1 ? '' : lb(A[0])}], d = {k: 'date', t: 'تاریخ', kind: 'date', need: 1, v: l ? l.date : todayShamsi()}, cost = q => Object.assign({k: 'cost', t: 'هزینه (ریال)', kind: 'money', v: l && l.cost ? String(l.cost) : ''}, q), hr = x => (+x > 24 ? 'ساعت یک روز بیش از ۲۴ نمی‌شود.' : +x > 0 ? '' : 'ساعت را بنویسید.');
    const F1 = {
      work: {kind: 'num', top: 1, label: 'ساعت کار', v: v.h || '', need: 1, test: hr, more: [d, {k: 'act', t: 'چه کاری', v: v.act || ''}, {k: 'fl', t: 'طبقه یا محل', v: v.fl || '', list: 'qcFloorList'}, {k: 'ctr', t: 'برای کدام پیمانکار', v: v.ctr || '', list: 'contractorList'}, {k: 'op', t: 'اپراتور', v: v.op || (l || !i0 ? '' : ((i0.ops || [])[0] || {}).n || ''), list: 'mcOpList'}]},
      down: {kind: 'area', top: 1, label: 'چه شد؟', v: v.note || '', need: 1, needT: 'شرح خرابی را بنویسید.', more: [d, {k: 'rp', t: 'تعمیرکار (اختیاری)', v: v.rp || ''}, {k: 'rt', t: 'شمارهٔ تعمیرکار (اختیاری)', v: v.rt || ''}, {k: 'rd', t: 'قرار آماده شدن (اختیاری)', kind: 'date', v: v.rd || ''}].concat(l && l.fixed ? [{k: 'fixed', t: 'روز تعمیر', kind: 'date', need: 1, v: l.fixed}, {k: 'h', t: 'ساعت توقف', kind: 'num', v: l.h || ''}, cost()] : [])},
      svc: {kind: 'area', label: 'کارهای انجام‌شده', v: v.note || '', more: [{k: 'tp', t: 'نوع کار', opts: MC_SVC(), v: v.tp || MC_SVC()[0]}, d, {k: 'nx', t: 'سررسید بعدی (اختیاری)', kind: 'date', v: v.nx || ''}, {k: 'hrs', t: 'عدد ساعت‌شمار (اختیاری)', kind: 'num', v: v.hrs || ''}, cost()], file: 'عکس یا گواهی'},
      exp: {kind: 'line', label: 'توضیح', v: v.note || '', more: [{k: 'tp', t: 'بابت', opts: MC_EXP, v: v.tp || MC_EXP[0]}, cost({need: 1}), d]}}[t];
    const r = await askForm({work: 'ثبت کارکرد', down: 'ثبت خرابی', svc: 'ثبت سرویس یا تعمیر', exp: 'ثبت هزینه'}[t], Object.assign(F1, {sub: i0 ? i0.n : '', more: M.concat(F1.more), ok: l ? 'ذخیره' : 'ثبت'})); if(!r) return;
    const x = r.x, i = i0 || A.find(y => lb(y) === x.m), o = {t, m: i.c, date: x.date, note: t === 'work' ? v.note : r.v, h: t === 'work' ? +r.v : +x.h || v.h || 0, cost: x.cost == null ? v.cost || 0 : rialIn(x.cost)}; ['act', 'fl', 'ctr', 'op', 'rp', 'rt', 'rd', 'fixed', 'tp', 'nx', 'hrs'].forEach(k => { if(x[k] != null) o[k] = x[k]; });
    if(o.fixed && faDiff(o.date, o.fixed) < 0) return showDialog('warn', 'تاریخ نادرست', 'روز تعمیر پیش از روز خرابی است.'); if(faDiff(mcToday(), o.date) > 0) return showDialog('warn', 'تاریخ نادرست', 'این روز هنوز نرسیده است.');
    try{ if(r.file) o.ph = await mcUp(r.file); if(l) await mcSetLog(l.id, n => Object.assign(n, o)); else { const no = await mcAddLog(o); if(t === 'down') ndNotify('ماشین‌آلات', ndWho('mc.manage'), 'خرابی ' + i.n, [o.note, o.rd ? 'قرار آماده شدن: ' + toFa(o.rd) : ''].filter(Boolean).join('\n'), no).catch(() => {}); } mcDone(l ? 'ذخیره شد' : 'ثبت شد'); }catch(e){ mcErr(e); }
  }
  async function mcAskFix(id){
    const l = mcAll().find(x => x.id === id); if(!l) return; const old = /^L:/.test(id), n = Math.max(0, faDiff(l.date, mcToday())), i = mcItem(l.m) || {};
    const r = old ? await askConfirm('خرابی رفع شد؟', l.note || i.n || l.mn || '', 'رفع شد') : await askForm('تعمیر شد', {sub: i.n || l.m, kind: 'num', label: 'کل ساعت توقف', v: l.h || Math.max(8, n * 8), test: x => +x > 0 || !x ? '' : 'ساعت را درست بنویسید.', more: [{k: 'd', t: 'روز تعمیر', kind: 'date', need: 1, v: todayShamsi()}, {k: 'cost', t: 'هزینهٔ قطعه و تعمیر (ریال)', kind: 'money', v: l.cost ? String(l.cost) : ''}], ok: 'تعمیر شد'}); if(!r) return;
    if(!old && faDiff(l.date, r.x.d) < 0) return showDialog('warn', 'تاریخ نادرست', 'روز تعمیر پیش از روز خرابی است.');
    try{ if(!old) await mcFresh(); await mcFix(id, old ? null : {fixed: r.x.d, h: +r.v || 0, cost: rialIn(r.x.cost)}); mcDone('دستگاه آماده شد'); }catch(e){ mcErr(e); }
  }
  async function mcDelLog(id){ const l = mc.logs.find(x => x.id === id); if(!l || !await askConfirm('حذف سابقه', MC_LT[l.t].t + '، ' + toFa(l.date) + ' حذف شود؟', 'حذف')) return; try{ await supaFetch('nudges?id=eq.' + encodeURIComponent(id), {method: 'DELETE'}); mc.logs = mc.logs.filter(x => x !== l); mcDone('حذف شد'); }catch(e){ mcErr(e); } }

  async function mcAskItem(c){
    await mcLoad(); const i = c ? mcItem(c) : {}; if(!i) return; dlFill('mcTypeList', MC_TYPES.concat(mc.items.map(x => x.type)));
    const r = await askForm(c ? 'مشخصات دستگاه' : 'دستگاه تازه', {kind: 'line', top: 1, label: 'نام دستگاه', v: i.n || '', ph: 'مثلاً تاورکرین شمالی', need: 1, needT: 'نام دستگاه را بنویسید.', more: [{k: 'type', t: 'نوع', v: i.type || '', list: 'mcTypeList'}, {k: 'owner', t: 'مالک (خودی یا نام شرکت)', v: i.owner || '', list: 'contractorList'}, {k: 'plate', t: 'پلاک یا شمارهٔ سریال', v: i.plate || ''}, {k: 'loc', t: 'محل', v: i.loc || ''}].concat(c ? [] : [{k: 'rate', t: 'نرخ ساعتی (ریال)', kind: 'money', v: ''}, {k: 'svc', t: 'سرویس هر چند ساعت', kind: 'num', v: ''}]), ok: c ? 'ذخیره' : 'ثبت دستگاه'}); if(!r) return;
    const o = {n: r.v, type: r.x.type, owner: r.x.owner, plate: r.x.plate, loc: r.x.loc}; if(!c) Object.assign(o, {rate: rialIn(r.x.rate), svc: +r.x.svc || 0, off: false});
    try{ if(c){ await mcPutItem(c, x => Object.assign(x, o)); mcDone('ذخیره شد'); return; }
      await mcFresh(); o.c = whNextNo('MC', mc.items.map(x => ({no: x.c}))); const id = await ndPost(ndRow(MC_KIND, o.c, o)); mc.items.push(Object.assign({id}, o)); mcDone('ثبت شد'); mcOpen(o.c); }catch(e){ mcErr(e); }
  }
  async function mcAskRent(c){
    const i = mcItem(c); if(!i) return; const r = await askForm('اجاره، نرخ و سرویس', {sub: i.n, kind: 'none', more: [{k: 'mo', t: 'اجارهٔ ماهانه (ریال)', kind: 'money', v: i.mo ? String(i.mo) : ''}, {k: 'rate', t: 'نرخ ساعتی (ریال)', kind: 'money', v: i.rate ? String(i.rate) : ''}, {k: 'from', t: 'آمدن به کارگاه', kind: 'date', v: i.from || ''}, {k: 'to', t: 'پایان اجاره', kind: 'date', v: i.to || ''}, {k: 'svc', t: 'سرویس هر چند ساعت', kind: 'num', v: i.svc || ''}], ok: 'ذخیره'}); if(!r) return; const x = r.x;
    if(x.from && x.to && faDiff(x.from, x.to) < 0) return showDialog('warn', 'تاریخ نادرست', 'پایان اجاره پیش از آمدن دستگاه است.');
    try{ await mcPutItem(c, o => Object.assign(o, {mo: rialIn(x.mo), rate: rialIn(x.rate), svc: +x.svc || 0, from: x.from, to: x.to})); mcDone('ذخیره شد'); }catch(e){ mcErr(e); }
  }

  /* ---- صفحهٔ فهرست: هر دستگاه یک سطر؛ کلیک کارتش را باز می‌کند ---- */
  const mcOpen = (c, tab) => ckT(() => { ckcOpen(c, tab, 'mch'); return true; }, false);
  window.mcOpen = mcOpen;
  const mcDueT = x => x.u === 'h' ? (x.left > 0 ? toFa(Math.round(x.left)) + ' ساعت مانده' : x.left < 0 ? toFa(Math.round(-x.left)) + ' ساعت گذشته' : 'همین حالا') : x.left < 0 ? toFa(-x.left) + ' روز گذشته' : !x.left ? 'امروز' : x.left > 60 ? toFa(Math.round(x.left / 30)) + ' ماه مانده' : toFa(x.left) + ' روز مانده';
  function mcRow(i){
    const s = mcStat(i, mcMon()), st = machineStage(i, mcAll().filter(l => l.m === i.c), mcToday()), D = i.off ? [] : mcDues(i, s), d = D[0], dn = st === 'down', w = dn ? mcAll().filter(l => l.m === i.c && l.t === 'down' && !l.fixed)[0] : null, tn = dn ? 'r' : d ? d.tone : '';
    return {w: dn ? 0 : tn === 'r' ? 1 : tn === 'a' ? 2 : 3, h: '<div class="ckv-l"><button type="button" class="o" data-mcopen="' + esc(i.c) + '"><i>' + HM_I.mc + '</i><span class="ln"><b>' + esc(i.n) + '</b><small>' + [esc(toFa(i.c)), esc(i.type || ''), esc(i.owner || '')].filter(Boolean).join('، ') + '</small></span>'
      + '<span class="ls"><b class="' + tn + '">' + (i.off ? 'کنار گذاشته شده' : dn ? 'خراب، ' + (faDiff(w.date, mcToday()) > 0 ? toFa(faDiff(w.date, mcToday())) + ' روز' : 'از امروز') : st === 'start' ? 'پیش از شروع کار' : tn === 'r' ? 'سررسید گذشته' : tn === 'a' ? 'نزدیک سررسید' : 'آمادهٔ کار') + '</b><small>' + (dn ? esc(w.note || w.tp || '') : d ? esc(d.t) + '، ' + mcDueT(d) : s.last ? 'آخرین ثبت ' + ckDay(s.last.date) : 'سابقه‌ای ندارد') + '</small></span>'
      + '<span class="lh"><b>' + toFa(Math.round(s.work)) + ' ساعت</b><small>این ماه</small></span></button>'
      + (i.off || !mcCanL() ? '' : '<span class="la">' + (dn ? ckBtn('تعمیر شد', ' data-mcfix="' + esc(w.id) + '"') : ckBtn('ثبت کارکرد', ' data-mclog="work|' + esc(i.c) + '"')) + '</span>') + '</div>'};
  }
  function mcListHtml(){
    const q = arcNorm(mc.q), hit = i => !q || arcNorm([i.c, i.n, i.type, i.owner, i.plate, i.loc].join(' ')).indexOf(q) !== -1, RW = new Map(mc.items.filter(i => !i.off && hit(i)).map(i => [i, mcRow(i)])), X = fltMore('mc', mc.x || (mc.x = {}), [...RW.keys()].sort((a, b) => RW.get(a).w - RW.get(b).w), [['st', 'وضعیت', i => machineStage(i, mcAll().filter(l => l.m === i.c), mcToday()) === 'down' ? 'خراب' : 'آمادهٔ کار'], ['owner', 'مالک دستگاه', i => i.owner], ['type', 'نوع دستگاه', i => i.type], ['loc', 'محل', i => i.loc]], () => mcRender(),
      {u: 'دستگاه', sort: [['w', 'فوریت', null, 'desc', 'w'], ['n', 'نام', i => i.n, 'asc', 't'], ['h', 'کارکرد این ماه', i => mcStat(i, mcMon()).work, 'desc', 'n'], ['c', 'کد', i => toEn(i.c || ''), 'asc', 'n']]}), off = mc.items.filter(i => i.off && hit(i) && X.hit(i)), L = X.rows;
    return '<div class="wh-bar"><label class="arc-q">' + CTX_I.search + '<input type="search" data-mcq placeholder="نام، کد، نوع، پلاک…" value="' + esc(mc.q) + '"></label>' + X.html + (mcCanM() ? '<button type="button" class="wh-pb" data-mcnew="1">' + WH_I.plus + 'دستگاه تازه</button>' : '') + '</div>'
      + (L.length ? X.wrap(L, R => '<div class="ckv-ls">' + R.map(i => RW.get(i).h).join('') + '</div>') : secNone('mc') + '<b>' + (mc.items.length ? 'دستگاهی با این جست‌وجو یا فیلتر نیست' : 'هنوز دستگاهی تعریف نشده') + '</b><small>' + (mcCanM() && !mc.items.length ? 'با «دستگاه تازه» ماشین‌آلات کارگاه را تعریف کنید.' : '') + '</small></div>')
      + (off.length ? '<button type="button" class="ckv-of" data-mcoffs aria-expanded="' + mc.off + '">کنار گذاشته‌شده، ' + toFa(off.length) + ' دستگاه</button>' + (mc.off ? '<div class="ckv-ls">' + off.map(i => mcRow(i).h).join('') + '</div>' : '') : '');
  }
  /* همهٔ سوابق: هر روز و هر دستگاه یک سطر */
  function mcHistHtml(){
    const L = mcAll().slice().reverse(); return L.length ? '<div class="ckv-ls">' + L.slice(0, mc.n || 60).map(l => ckvLogR(l, 1)).join('') + '</div>' + (L.length > (mc.n || 60) ? '<button type="button" class="ckc-mr" data-mcmore>' + toFa(L.length - (mc.n || 60)) + ' مورد دیگر</button>' : '') : '<div class="pc-none">هنوز سابقه‌ای ثبت نشده.</div>';
  }
  async function mcRender(){
    const body = document.getElementById('mcBody'); if(!body) return;
    if(!mc.t) body.innerHTML = '<div class="empty">در حال دریافت…</div>';
    await mcLoad();
    const side = document.getElementById('mcSide'), I = mc.items.filter(i => !i.off); if(side){ const bad = I.map(i => mcStat(i)).filter(s => s.openDown || s.due === 'late').length; side.innerHTML = toFa(I.length) + ' دستگاه' + (bad ? ' · <b class="prc-hotlbl">' + toFa(bad) + ' نیاز به توجه</b>' : ''); }
    const tabs = document.getElementById('mcTabs'), tb = (k, t) => '<button type="button" class="kcap sm' + (mc.tab === k ? ' on' : '') + '" data-mctab="' + k + '">' + t + '</button>';
    if(tabs) uiPaint(tabs, tb('list', 'دستگاه‌ها') + tb('hist', 'همهٔ سوابق') + (ckT(() => regCan('reg.mnt') && !(window.wsCan && window.wsCan('mnt')), false) ? '<button type="button" class="kcap sm" data-mcmnt="1">سرویس و تعمیرات</button>' : ''));
    uiView(body, '<div class="wh-in">' + (mc.tab === 'hist' ? mcHistHtml() : mcListHtml()) + '</div>');
  }
  window.mcRender = mcRender;
  window.mcVisible = () => mcCanL() || ckT(() => can('rep.mc'), false);
  window.mcSetTab = t => { mc.tab = t === 'hist' ? 'hist' : 'list'; if(t === 'log' && mcCanL()) setTimeout(() => mcAskLog('work', ''), 0); };
  /* از اعلان: شمارهٔ سابقه یا کد دستگاه، کارت همان دستگاه را باز می‌کند */
  window.mcGo = async id => { await mcLoad(); const l = mc.logs.find(x => x.no === id), c = l ? l.m : id; if(mcItem(c)) mcOpen(c); };
  document.addEventListener('click', e => {
    const q = s => e.target.closest && e.target.closest('#mcArea ' + s); let b;
    if((b = q('[data-mcopen]'))) return mcOpen(b.dataset.mcopen);
    if((b = q('[data-mctab]'))){ mc.tab = b.dataset.mctab; return mcRender(); }
    if(q('[data-mcnew]')) return mcAskItem('');
    if(q('[data-mcoffs]')){ mc.off = !mc.off; return mcRender(); }
    if(q('[data-mcmore]')){ mc.n = (mc.n || 60) + 100; return mcRender(); }
    /* سابقه‌ها هم در صفحه‌اند و هم در کارت دستگاه */
    const o = s => e.target.closest && e.target.closest(':is(#mcArea, .ckc) ' + s);
    if((b = o('[data-mclog]'))){ const [t, c] = b.dataset.mclog.split('|'); return mcAskLog(t, c); }
    if((b = o('[data-mcfix]'))) return mcAskFix(b.dataset.mcfix);
    if((b = o('[data-mcled]'))){ const l = mc.logs.find(x => x.id === b.dataset.mcled); return l && mcAskLog(l.t, l.m, l); }
    if((b = o('[data-mcldel]'))) return mcDelLog(b.dataset.mcldel);
  });
  let mcQT = 0;
  document.addEventListener('input', e => {
    if(!e.target.matches || !e.target.matches('#mcArea [data-mcq]')) return;
    clearTimeout(mcQT); const v = e.target.value; mcQT = setTimeout(() => { mc.q = v; mcRender(); }, 220);
  });
  async function mcReportHtml(){
    await mcLoad(true);
    if(!mc.items.length) return '<div class="pc"><div class="empty">هنوز دستگاهی تعریف نشده.</div></div>';
    const mon = mcMon(), I = mc.items.filter(i => !i.off), S = I.map(i => ({i, m: mcStat(i, mon), a: mcStat(i)}));
    const tw = S.reduce((a, s) => a + s.m.work, 0), td = S.reduce((a, s) => a + s.m.down, 0), cost = S.reduce((a, s) => a + s.m.cost, 0);
    return '<div class="pc"><div class="pc-head"><div><b>گزارش ماشین‌آلات</b><small>' + toFa(I.length) + ' دستگاه · ماه ' + esc(toFa(mon)) + '</small></div><button type="button" class="mini" data-mccsv="1">' + GT_I.dn + 'خروجی اکسل</button></div>'
      + sumBar([[toFa(Math.round(tw)), 'ساعت کارکرد ماه'], [toFa(Math.round(td)), 'ساعت خرابی ماه', '', td ? 'warn' : 'ok'], [tw + td ? toFa(Math.round(100 * tw / (tw + td))) + '٪' : '—', 'آمادگی به کار'], [arToman(cost), 'هزینهٔ ماه', 'تومان'], [toFa(S.filter(s => s.a.due === 'late').length), 'سرویس عقب‌افتاده', '', S.some(s => s.a.due === 'late') ? 'bad' : 'ok'], [toFa(S.filter(s => s.a.openDown).length), 'خرابی باز', '', S.some(s => s.a.openDown) ? 'bad' : 'ok']], {fig: 1})
      + '<section class="pc-sec"><h4>به تفکیک دستگاه (این ماه)</h4><div class="pc-tw"><table class="pc-t"><thead><tr><th>دستگاه</th><th>کار</th><th>خرابی</th><th>آمادگی</th><th>هزینه (تومان)</th><th>سرویس</th></tr></thead><tbody>'
      + S.map(({i, m, a}) => '<tr><td><b>' + esc(i.n) + '</b><small>' + esc(i.type || '') + '</small></td><td>' + toFa(Math.round(m.work)) + '</td><td class="' + (m.down ? 'warn' : '') + '">' + toFa(Math.round(m.down)) + '</td><td>' + (m.avail == null ? '—' : toFa(m.avail) + '٪') + '</td><td>' + esc(arToman(m.cost)) + '</td><td class="' + (a.due === 'late' ? 'bad' : a.due === 'soon' ? 'warn' : '') + '">' + (i.svc ? toFa(Math.round(a.sinceSvc)) + '/' + toFa(i.svc) : '—') + '</td></tr>').join('')
      + '</tbody></table></div></section>'
      + '<section class="pc-sec"><h4>ساعت کارکرد ماه</h4>' + pcBars(S.map(s => ({k: s.i.n, v: Math.round(s.m.work), n: 0})).sort((a, b) => b.v - a.v), 'ساعت', 'کارکردی ثبت نشده.') + '</section></div>';
  }
  document.addEventListener('click', e => {
    if(!(e.target.closest && e.target.closest('[data-mccsv]'))) return;
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const A = [['شماره','نوع','تاریخ','کد دستگاه','دستگاه','ساعت','هزینه (ریال)','اپراتور','محل','فعالیت','توضیح','رفع خرابی'].map(q).join(',')]
      .concat(mcAll().map(l => [l.no, (MC_LT[l.t] || {}).t, toEn(l.date || ''), l.m, (mcItem(l.m) || {}).n || l.mn || '', l.h || '', l.cost || '', l.op, l.fl, l.act, l.note, toEn(l.fixed || '')].map(q).join(',')));
    gtDownload('ماشین‌آلات-' + toEn(todayShamsi()).replace(/\//g, '-') + '.csv', '﻿' + A.join('\r\n'), 'text/csv;charset=utf-8');
  });

