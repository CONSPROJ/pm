  /* ====== کارت طبقه و کارت واحد: داده ======
     هر دو از یک جا حساب می‌شوند: درصدها از «پیشرفت تخصص»، برنامه و پیمانکار از «بستهٔ کار فضا»، نیرو و عکس از گزارش روزانه،
     ایراد و مانع از فهرست یکجای ایرادها (ISS_SRC) و تحویل از unInfo. این‌جا چیزی نمایش داده نمی‌شود. نقشه: js/lib/space-plan.mjs */
  const ckfArea = a => a ? spwF(a) + ' متر' : '';
  const ckfSale = () => ckT(() => !!window.spVisible(), false);
  /* ترتیب اجرا: اول شروع برنامه، بعد ترتیب معمول ساختمان */
  const ckfStep = s => { const k = normName(s), i = PG_TRADES.findIndex(t => { const q = normName(t); return q.includes(k) || k.includes(q); }); return i < 0 ? /کابینت|یراق|نصبیات/.test(s) ? 98 : 60 : i; };
  function ckfTrades(fk, loc){
    const today = todayShamsi();
    return ckT(() => spwList(fk, loc), []).map(x => { const sc = ckT(() => spwSched(x)), lag = x.o.b && x.o.e ? planLag([{b: x.o.b, e: x.o.e, p: x.p}], today) : null;
      /* محلی که برنامهٔ جدا ندارد، مهلتش پایان همان کار در طبقه است؛ تا آن روز نرسد «عقب» نیست */
      const fe = !lag && loc ? (spwPkg(x.s, fk, '').o || {}).e || '' : '', over = fe ? daysSince(fe) : 0;
      return Object.assign(x, {sc, fe, late: x.p >= 100 ? 0 : lag ? lag.lag > 2 ? lag.lag : 0 : over > 2 ? over : 0, soon: lag && lag.soon, bl: x.acts.flatMap(a => { const r = taskById(a.id); return r ? flrOpenBlk(r) : []; }), i: ckfStep(x.s)}); })
      .sort((a, b) => a.i - b.i || String(toEn(a.o.b || '9')).localeCompare(String(toEn(b.o.b || '9'))) || b.p - a.p);
  }
  /* برنامهٔ طبقه از بسته‌های کل طبقه؛ اگر نبود، از بسته‌های محل‌هایش */
  function ckfLag(fk, T, loc){
    const L = T.filter(x => x.o.b && x.o.e).map(x => ({b: x.o.b, e: x.o.e, p: x.p}));
    if(!loc && !L.length) spw.m.forEach((o, k) => { const q = k.split('¦'); if(q[1] === fk && o.b && o.e) L.push({b: o.b, e: o.e, p: spwPkg(q[0], fk, q[2]).p}); });
    return L.length ? planLag(L, todayShamsi()) : null;
  }
  /* درصد یک محل: میانگین همهٔ کارهای طبقه در آن */
  const ckfLocP = (fk, loc, SK) => SK.length ? SK.reduce((t, s) => { const v = pgVal(s, fk, loc); return t + (v != null ? v : pgVal(s, fk, '') || 0); }, 0) / SK.length : null;
  const ckfIsFloor = (x, fk) => ckT(() => x.k === 'snag' ? (spFloorOf(x.u) || {}).key === fk : x.k === 'pin' || x.p ? x.p.o.f === fk : x.k === 'tb' ? taskFloorKeysOf(taskById(x.b.task)).includes(fk) : String(x.fl) === fk || floorKeysOf(x.fl).includes(fk), false);
  /* نقشه‌های یک طبقه؛ نقشهٔ کل ساختمان هم مال هر طبقه است */
  function ckfDocs(rows, fk){
    const tx = {ok: 'تأییدشده', ext: 'نزد مشاور', info: 'در بررسی', bad: 'اصلاح لازم دارد'};
    return rows.filter(r => ckT(() => dsFloorKeys(r), []).some(q => q === fk || q === 'ALL')).map(r => { const R = ckT(() => dsRevsOf(r), []), c = dsCls(r), H = dsHolderNow(r); let F = []; ckT(() => { for(let i = R.length - 1; i >= 0 && !F.length; i--) F = attachList(dsRevFiles(r, R, i)); });
      return {id: String(pick(r, AD.id) || ''), t: String(pick(r, AD.dTitle) || 'نقشه'), no: String(pick(r, AD.dNo) || ''), g: String(pick(r, AD.dDisc) || 'سایر'), rev: R.length ? R[R.length - 1].rev : pick(r, AD.dRev) || '0', c, st: H && H.days != null && c !== 'ok' ? 'نزد ' + H.txt + '، ' + toFa(H.days) + ' روز' : tx[c], all: ckT(() => dsFloorKeys(r).includes('ALL'), false), F}; })
      .sort((a, b) => a.all - b.all || a.g.localeCompare(b.g, 'fa') || a.no.localeCompare(b.no, 'en', {numeric: true}));
  }

  /* نیروی یک طبقه یا یک محل در روزهای خوانده‌شده؛ now آخرین روزی است که گزارش دارد */
  function ckfCrew(R, end, fk, loc, N){
    const dates = R.dates.map(d => normDate(d)).slice(-(N || 30)), from = dayKey(dates[0] || end), S = {}, now = new Map(), at = new Map(), ph = [], log = [], last = dayKey(end), by = {};
    (R.rows || []).forEach(r => { const z = String(pick(r, F.zone) || '').trim(), dk = flrDayOf(r); let l = '', m = ktMen(r);
      if(fk === 'ALL'){ if(!flrRowKeys(z).includes('ALL')) return; } else { l = spwRowLoc(r, fk); if(l == null || (loc && !spwLocEq(l, loc))) return; m /= Math.max(1, ckT(() => slParse(z).fs.length, 1)); }
      const c = ktCtrName(String(pick(r, F.contractor) || '').trim() || 'نامشخص'), a = String(pick(r, F.activity) || '').trim(); if(!dk) return;
      by[dk] = (by[dk] || 0) + m; if(dk >= from){ log.push({d: dk, c, a, l, z, n: m}); S[c] = (S[c] || 0) + m; }
      ckT(() => attachList(pick(r, F.photos)).filter(x => ATT_KIND(x.ext) === 'img').forEach(x => ph.push({a: x, d: dk, z: a || z})));
      if(dk !== last || !m) return; const o = now.get(c) || {n: 0, a: new Set(), l: new Set()}; o.n += m; if(a) o.a.add(a); if(l) o.l.add(l); now.set(c, o); if(l) at.set(l, (at.get(l) || 0) + m); });
    Object.keys(by).forEach(d => { by[d] = Math.round(by[d]); }); const days = dates.map(d => by[dayKey(d)] || 0);
    return {end, by: Object.fromEntries(dates.map((d, i) => [d, days[i]])), dates, N: N || 30, n: days.reduce((a, b) => a + b, 0), days: days.filter(Boolean).length, now: Array.from(now).sort((a, b) => b[1].n - a[1].n), men: Math.round(Array.from(now.values()).reduce((t, o) => t + o.n, 0)), at,
      ctr: Object.entries(S).sort((a, b) => b[1] - a[1]), ph: ph.sort((a, b) => String(b.d).localeCompare(String(a.d))), log: log.sort((a, b) => String(b.d).localeCompare(String(a.d)))};
  }
  const ckfMenAt = (C, loc) => C ? Math.round(Array.from(C.at).reduce((t, [l, n]) => t + (spwLocEq(l, loc) ? n : 0), 0)) : 0;

  /* ---- طبقه ---- */
  function ckfData(k){
    const X = ckc.X || {}, all = k === 'ALL', f = spFloors().find(x => x.key === k), rows = flrStats(tasksAll || []).get(k) || {rows: [], done: 0, doing: 0, late: 0, blk: 0}, C = X.crew;
    const L1 = all || !f ? [] : spL1(k).map(o => Object.assign({a: ckT(() => spwArea(k, o), 0)}, o)), SK = all ? [] : pgFloorSkills(k), T = all ? [] : ckfTrades(k, ''), units = L1.filter(o => o.unit), area = +spPP('F ' + k).a || L1.reduce((t, o) => t + o.a, 0);
    L1.forEach(o => { o.p = ckfLocP(k, o.v, SK); o.men = ckfMenAt(C, o.v); o.iss = (X.iss || []).filter(x => x.k === 'snag' ? x.u === o.v : x.p ? x.p.o.u === o.v || (!x.p.o.u && spwLocEq(x.p.o.z || '', o.v)) : false).length; o.now = SK.map(s => [s, pgVal(s, k, o.v) != null ? pgVal(s, k, o.v) : pgVal(s, k, '') || 0]).filter(x => x[1] > 0 && x[1] < 100).sort((a, b) => ckfStep(b[0]) - ckfStep(a[0]))[0]; });
    const p = SK.length ? SK.reduce((t, s) => t + pgFloor(s, k), 0) / SK.length : rows.rows.length ? rows.done / rows.rows.length * 100 : null, H = X.hov ? units.map(o => Object.assign({u: o.v}, unInfo(o.v))) : [], done = H.filter(h => h.st === 'done').length;
    const D = {key: k, name: all ? 'کل ساختمان' : floorLabel(k), tint: 'flr', av: all || String(k).length > 3 ? icon('floors') : '<bdi>' + esc(toFa(k)) + '</bdi>', all, tabs: all ? ['work', 'men', 'docs', 'iss'] : ['all', 'work', 'men', 'docs', 'iss'], f, L1, units, zones: L1.filter(o => !o.unit), SK, T, rows, area, p, by: SK.length ? 'pg' : 'tk', lag: all ? null : ckfLag(k, T), H, done, C};
    D.st = all ? 'run' : floorStage({p, men: C ? C.n : 0, act: rows.doing + rows.done, units: units.length, done}); D.sold = units.filter(o => /^(pre|sold)$/.test((sp.units.get(o.v) || {}).st)).length;
    D.ds = X.ds ? all ? ckfDocs(X.ds, 'ALL') : ckfDocs(X.ds, k) : null; D.iss = X.iss || []; D.blk = rows.rows.flatMap(flrOpenBlk);
    return D;
  }
  /* هر منبع که رسید همان لحظه نشان داده می‌شود؛ منبعی که نیاید بقیه را نگه نمی‌دارد */
  async function ckfFetch(me, live){
    const k = me.D.key, X = me.X = {}, step = async f => { try{ await f(); }catch(e){ X.bad = 1; } if(live()) ckfSync(); };
    if(!k) return;
    await Promise.all([step(async () => { const end = await flrLatestDay(), R = await flrLoad(end, 30); X.crew = ckfCrew(R, end, k); if(live()){ me.C0 = {ph: X.crew.ph}; ckPhoto(); } }),
      step(async () => { await issLoad(); X.iss = issRows().filter(x => ckfIsFloor(x, k)); }), step(async () => { X.ds = await dsRowsAll(); }), step(async () => { if(ckfSale()){ await unLoad(); X.hov = 1; } })]);
  }
  /* پس از هر ثبت، کارتی که باز است از نو حساب می‌شود؛ جای صفحه و زبانه می‌ماند */
  function ckfSync(){ const me = ckc; if(!me || !me.bg.isConnected || (me.kind !== CKC_KIND.flr && me.kind !== CKC_KIND.unt)) return; me.D = me.kind.data(me.bg.dataset.ctname); ckpTop(me); ckPaint(); }

  /* ---- واحد ---- */
  function ckuData(u){
    const X = ckc.X || {}, o = sp.units.get(u) || {}, f = spFloorOf(u), fk = f ? f.key : '', T = fk ? ckfTrades(fk, u) : [], SK = fk ? pgFloorSkills(fk) : [], sale = ckfSale(), see = sale || unCanDo() || UW.see === u;
    const REC = SK.map(s => { const r = pg.v.get(pgKey(s, fk, u)); return r && r.p != null ? r : {p: pgVal(s, fk, '') || 0}; }), rooms = spPartsOf(u).map(t => { const q = spPP(u + '/' + t), r = roomPct(t, REC); return {v: t, a: +q.a || 0, use: q.u || '', n: q.n || '', p: r.p, own: r.own}; });
    const p = fk ? ckfLocP(fk, u, SK) : null, I = X.hov && see ? unInfo(u) : null, sn = I ? fxSnagOf(u) : [], pins = I ? fxSnagPins(u) : [], own = spSplit(o.own), aP = rooms.reduce((t, r) => t + r.a, 0);
    const D = {key: u, name: spUnitLb(u), tint: 'unt', av: '<bdi>' + esc(toFa(u)) + '</bdi>', u, o, f, fk, T, SK, rooms, p, REC, I, sn, pins, own, sale, see, area: spwUArea(u), doc: +o.area && Math.abs(o.area - spwUArea(u)) >= .1 ? +o.area : 0, aP, C: X.crew, tabs: ['all', 'work'].concat(see ? ['snag'] : [], ['docs', 'log']), nb: f ? f.units || [] : []};
    /* جای ایراد: خانهٔ «فضا»ی خودش، وگرنه نام فضایی که در شرحش آمده */
    D.at = x => x.o.pt || (rooms.find(r => String(x.o.t || x.o.n || '').includes(r.v)) || {v: ''}).v; const open = sn.filter(x => x.o.st !== 'ok').concat(pins.filter(x => fxqSt(x) !== 'ok'));
    rooms.forEach(r => { r.iss = open.filter(x => D.at(x) === r.v).length; r.men = 0; }); D.open = open; D.lag = fk ? ckfLag(fk, T, u) : null; D.st = unitCardStage(I ? I.st : 'none', p, I && I.h); D.ds = X.ds && fk ? ckfDocs(X.ds, fk) : null;
    return D;
  }
  async function ckuFetch(me, live){
    const u = me.D.u, fk = me.D.fk, X = me.X = {}, step = async f => { try{ await f(); }catch(e){ X.bad = 1; } if(live()) ckfSync(); };
    await Promise.all([step(async () => { if(!fk) return; const end = await flrLatestDay(), R = await flrLoad(end, 30); X.crew = ckfCrew(R, end, fk, u); if(live()){ me.C0 = {ph: X.crew.ph}; ckPhoto(); } }),
      step(async () => { if(me.D.see){ await unLoad(true); X.hov = 1; } }), step(async () => { X.ds = await dsRowsAll(); })]);
  }
  /* همهٔ اتفاق‌های واحد در یک خط زمان */
  function ckuEvents(D, X){
    const E = [], add = (k, d, ic, t, s, at) => { d = normDate(d); if(d) E.push({k, d, ic, t, s, at}); };
    D.SK.forEach(s => { const r = pg.v.get(pgKey(s, D.fk, D.u)); if(r && r.d) add('work', r.d, 'chart-line-up', esc(s) + '، ' + ckPc(r.p), r.by || ''); });
    const G = new Map(); ((X.crew || {}).log || []).forEach(x => { const k = x.d + '¦' + x.c + '¦' + x.a, g = G.get(k); if(g) g.n += x.n; else G.set(k, Object.assign({}, x)); }); G.forEach(x => add('rep', x.d, 'hard-hat', esc(x.a || 'کار در واحد'), x.c + (x.n >= 1 ? '، ' + toFa(Math.round(x.n)) + ' نفر' : '')));
    D.sn.forEach(x => { add('snag', x.o.d, 'warning', 'ایراد: ' + esc(x.o.t), x.o.by || ''); if(x.o.st === 'ok') add('snag', x.o.okd, 'check', 'بسته شد: ' + esc(x.o.t), x.o.okBy || ''); });
    if(D.I){ unReqs(D.u).forEach(q => add('own', q.d, 'chat-circle', 'درخواست مالک: ' + esc(q.txt), q.by || '')); if(D.I.st === 'done') add('own', D.I.h.date, 'file-check', 'تحویل به مالک', D.I.h.own || ''); }
    return E.sort((a, b) => String(toEn(b.d)).localeCompare(String(toEn(a.d))));
  }
