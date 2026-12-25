  /* ====== کارت کارگر: داده ======
     کارکرد همهٔ روزهای یک کارگر، حساب هر ماه، مساعده و پرداخت، مدارک، وسایل و تسویه. نما: js/labor/worker-card.js
     ساعت و روز از wrkDayOf و دستمزد از wrkWage می‌آید؛ همان عددی که جدول ماهانه و گزارش نیروی کارگری نشان می‌دهند.
     ذخیره در lists با نوع «مالی کارگر» (WF_KIND)، هر چیز یک ردیف کوچک: مبلغ‌ها ریال، تاریخ‌ها شمسی
       کد|m:1405/09   {x: [{i, t: 'a' مساعده | 'p' پرداخت, d, n, h: نحوه, w: یادداشت, by}]}
       کد|f           {tel, end: {L: [[عنوان, مبلغ ±]], sg: روز امضا, why}}
       کد|d:شناسه     {t: نوع مدرک, d, e: پایان اعتبار, u: نشانی فایل, by}
       کد|g:شناسه     {t: وسیله, d: روز تحویل, b: روز برگشت, by} */
  const ckwKey = w => String(w.code || w.name || ''), ckwOf = k => (workersAll || []).find(w => ckwKey(w) === String(k));
  const ckwNewId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const ckwMon = m => { const p = m.split('/'); return FA_MONTHS[+p[1] - 1] + (+p[0] === faParts(todayShamsi())[0] ? '' : ' ' + toFa(p[0])); };
  /* مبلغ کامل به تومان */
  const ckwM = n => n ? esc(tomanOrDash(Math.abs(n))) : toFa(0), ckwR = n => ckwM(n) + ' −';
  const CKW_LEAVE = /مرخصی|بیماری|مریض|مأموریت|ماموریت|استعلاجی/;
  const CKW_DOC = ['کارت ملی', 'عکس', 'قرارداد کار', 'آموزش ایمنی', 'گواهی سلامت', 'گواهی مهارت', 'بیمه', 'گواهینامه', 'سایر'];
  const CKW_GEAR = ['کلاه ایمنی', 'کفش ایمنی', 'لباس کار', 'دستکش', 'کمربند ایمنی', 'عینک', 'ابزار'];
  const CKW_PM = {bank: 'واریز به حساب', cash: 'نقدی', mix: 'واریز و نقدی'};

  /* ---- خواندن: یک بار، همهٔ سابقهٔ همین کارگر ---- */
  async function ckwRecs(w){
    const k = wfKeyOf(w) + '|', R = new Map();
    (await supaFetch(listsQ(WF_KIND, {like: lswLike(k) + '*'}) + '&select=value&limit=60000', {prefer: 'return=representation', __net: true}) || []).forEach(r => {
      const v = String(r.value || ''), i = v.indexOf('¦'); if(i > 0 && v.indexOf(k) === 0) try{ R.set(v.slice(k.length, i), JSON.parse(v.slice(i + 1)) || {}); }catch(e){} });
    return R;
  }
  async function ckwLoad(w){
    const key = ckwKey(w), q = v => '"' + String(v || '').replace(/["\\]/g, '') + '"', me = encodeURIComponent('(worker_code.eq.' + q(w.code || w.pno) + ',worker_name.eq.' + q(w.name) + ')');
    const rows = t => supaFetch(t + '?select=*&or=' + me + '&order=id.asc&limit=60000', {prefer: 'return=representation'}).then(r => (r || []).filter(x => wrkRowKey(x) === key));
    const soft = p => p.catch(() => []);
    /* کارکرد و پول باید کامل خوانده شود؛ وگرنه غایب، حاضر و مساعده، پرداخت‌نشده دیده می‌شود */
    const [daily, ot, R, log, ch] = await Promise.all([rows('worker_daily'), rows('worker_ot'), ckwRecs(w),
      soft(supaFetch('nudges?select=' + NUDGE_COLS + '&kind=eq.' + encodeURIComponent(WRK_LOG_KIND) + '&item_id=in.' + encodeURIComponent('(' + q(wrkLogKey('daily', key)) + ',' + q(wrkLogKey('ot', key)) + ')') + '&order=created_at.asc&limit=60000', {prefer: 'return=representation'})),
      soft(supaFetch('worker_changes?select=*&worker_code=eq.' + encodeURIComponent(w.code || '') + '&order=id.asc&limit=60000', {prefer: 'return=representation'}))]);
    const by = L => { const M = new Map(); L.forEach(r => { const k = dayKey(r.date_fa); if(!k) return; r.__pre = M.get(k) || null; M.set(k, r); }); return M; };
    const L = {day: by(daily), ot: by(ot), R, ch: ch || [], ev: [], log: []};
    (log || []).map(x => fromSupa('nudges', x)).forEach(r => { const raw = String(pick(r, N.msg) || ''), i = raw.indexOf(WRK_EV_SEP), d = dayKey(pick(r, N.title)), o = {d, by: pick(r, N.from) || '', at: String(pick(r, N.time) || '')};
      if(i === -1){ const j = raw.indexOf(WRK_PREV_SEP); L.log.push(Object.assign(o, {t: j === -1 ? raw : raw.slice(0, j)})); return; }
      try{ const e = JSON.parse(raw.slice(i + WRK_EV_SEP.length)); L.ev.push(Object.assign(o, e, {n: +e.n || 0, st: ckwEvSt(e, o.at, L.ch)})); }catch(er){} });
    return L;
  }
  /* جریمه‌ای که منتظر تأیید رفته: نتیجه در worker_changes است (همان درخواست، ثبت‌شده در همان لحظه) */
  function ckwEvSt(e, at, ch){
    if(e.st !== 'pending') return 'done'; const t = Date.parse(at);
    const c = ch.filter(x => (x.payload || {}).sup).map(x => [Math.abs(Date.parse(x.created_at) - t), x]).filter(x => x[0] < 120000).sort((a, b) => a[0] - b[0])[0], s = c ? c[1].state : '';
    return s === 'approved' ? 'done' : s === 'rejected' ? 'no' : 'pending';
  }

  /* ---- حساب یک ماه ---- */
  function ckwMonth(D, m){
    if(D.mc.has(m)) return D.mc.get(m);
    const w = D.w, L = D.L, td = dayKey(todayShamsi()), o = {m, days: [], n: 0, off: 0, lv: 0, disc: 0, hrs: 0, oth: 0, on: 0, auto: 0}, by = new Map(), pay = d => wrkPayAt(w, d);
    for(let d = normDate(m + '/01'); d && dayKey(d).slice(0, 7) === m; d = normDate(faAddDays(d, 1))){
      const k = dayKey(d), rec = L.day.get(k), x = k > td ? null : wrkDayOf(w, d, rec, L.ot.get(k)), c = {d, k, x, fri: isFridayFa(d), fut: k > td, out: !wrkOnDay(w, d), lb: ''}; o.days.push(c); if(!x) continue;
      by.set(d, {st: x.st, o: x.o}); o.hrs += x.hc; o.oth += x.o; if(x.o) o.on++; if(x.auto) o.auto++;
      if(x.st === 'off'){ c.lv = CKW_LEAVE.test(String(rec.activity || '')); c.lb = c.lv ? (/مرخصی/.test(rec.activity) ? 'مرخصی' : 'موجه') : 'غایب'; o[c.lv ? 'lv' : 'off']++; } else { if(x.on) o.n++; if(x.st === 'disc') o.disc++; }
    }
    const amt = e => { const p = pay(normDate(e.d)); return Math.round(e.u === 'ساعت' ? p / 9 * e.n : p * e.n); }, X = ((L.R.get('m:' + m) || {}).x || []).slice().sort((a, b) => dayKey(a.d).localeCompare(dayKey(b.d))), sum = (A, f) => A.reduce((t, x) => t + f(x), 0);
    o.ev = L.ev.filter(e => e.d.slice(0, 7) === m).map(e => Object.assign({amt: amt(e)}, e)); o.x = X;
    const E = t => o.ev.filter(e => e.t === t && e.st === 'done');
    o.wage = wrkWage(by, pay); o.base = wrkWage(new Map(Array.from(by, ([d, x]) => [d, {st: x.st, o: 0}])), pay); o.otw = o.wage - o.base; o.p = pay(o.days.length ? o.days[o.days.length - 1].d : todayShamsi());
    o.bonus = sum(E('bonus'), e => e.amt); o.fine = sum(E('fine'), e => e.amt); o.pend = o.ev.filter(e => e.st === 'pending');
    o.adv = sum(X.filter(x => x.t === 'a'), x => +x.n || 0); o.paid = sum(X.filter(x => x.t === 'p'), x => +x.n || 0);
    /* تسویه: ردیف‌های اضافهٔ کارگر جداشده روی ماه آخرش می‌نشیند */
    o.xl = D.endM === m ? (D.end.L || []) : []; o.xs = sum(o.xl, x => +x[1] || 0);
    o.net = o.wage + o.bonus - o.fine - o.adv + o.xs; o.rest = o.net - o.paid; o.r1 = v => toFa(Math.round(v * 10) / 10);
    D.mc.set(m, o); return o;
  }

  /* ---- مرحله: تازه‌وارد (تا اولین پرداخت)، سر کار، جدا شده ---- */
  function ckwData(key){
    const w = ckwOf(key) || {name: String(key), code: ''}, ps = wrkPeriodsOf(w), L = ckc && ckc.L || null, t = todayShamsi(), from = ps.length ? ps[0].from || '' : '', to = ps.length ? ps[ps.length - 1].to || '' : '', here = wrkIsHere(w) && !w.left;
    const D = {w, key, name: w.name, seeM: true, ps, from, to, here, L, mc: new Map(), docs: [], gen: [], W: [], role: wrkRole(w) || '', st: 'run', ms: [], file: [], gear: [], f: {}, end: {}, endM: ''}; if(!L) return D;
    L.R.forEach((v, k) => { if(k.slice(0, 2) === 'd:') D.file.push(Object.assign({i: k.slice(2)}, v)); if(k.slice(0, 2) === 'g:') D.gear.push(Object.assign({i: k.slice(2)}, v)); });
    [D.file, D.gear].forEach(A => A.sort((a, b) => dayKey(b.d).localeCompare(dayKey(a.d)))); D.f = L.R.get('f') || {}; D.end = D.f.end || {}; D.tel = D.f.tel || '';
    /* ماه‌هایی که در پروژه بوده، تا همین ماه (یا ماه آخر کارش) */
    const K = Array.from(L.day.keys()).concat(Array.from(L.ot.keys())).sort(), mt = dayKey(t).slice(0, 7), past = !here && (!to || dayKey(to) < dayKey(t)), b = [from && dayKey(from), K[0]].filter(Boolean).sort()[0] || mt; let m = (b < '1380' ? mt : b).slice(0, 7); const e = (past ? dayKey(to) || K[K.length - 1] || mt : mt).slice(0, 7);
    if(m > e) m = e; for(let i = 0; i < 240 && m <= e; i++){ D.ms.push(m); const p = m.split('/').map(Number); m = p[1] === 12 ? (p[0] + 1) + '/01' : p[0] + '/' + String(p[1] + 1).padStart(2, '0'); }
    D.paid = D.ms.some(x => ((L.R.get('m:' + x) || {}).x || []).some(y => y.t === 'p')); D.past = past;
    if(!here){ D.st = 'end'; D.endM = D.ms[D.ms.length - 1]; } else if(ps.length === 1 && from && !D.paid && faDiff(from, t) <= 31) D.st = 'start';
    /* آخرین سطرهای ثبت‌شده: مسئول و محل کار */
    const lk = Array.from(L.day.keys()).sort().reverse(), r = lk.map(k => L.day.get(k)).find(x => String(x.state || 'ok') !== 'off' && x.engineer); D.last = r || null; D.now = L.day.get(dayKey(t)) || null;
    const dated = L.ev.filter(x => x.t === 'fine' && x.st === 'done').reduce((s, x) => s + x.n, 0); D.fx = Math.max(0, Math.round(((+toEn(String(w.fine || 0)) || 0) - dated) * 10) / 10);
    D.ev = ckwEvents(D); return D;
  }
  /* رویدادها برای تاریخچه (ckLog) */
  function ckwEvents(D){
    const L = D.L, w = D.w, E = [], add = (d, k, ic, t, s) => d && E.push({d: normDate(d) || d, k, ic, t, s: s || ''});
    D.ps.forEach((p, i) => { add(p.from, 'wk', 'sign-in', i ? 'برگشت به کار' : 'شروع کار', p.role || w.role || ''); add(p.to, 'wk', 'sign-out', 'جدا شدن از کار', i === D.ps.length - 1 && D.end.why || ''); });
    L.day.forEach((r, k) => { if(String(r.state || 'ok') === 'off') add(k, 'ab', 'calendar-x', CKW_LEAVE.test(String(r.activity || '')) ? 'مرخصی و غیبت موجه' : 'غیبت', r.activity || ''); else if(r.state === 'disc') add(k, 'ab', 'warning', 'حضور با تذکر انضباطی', r.note || ''); });
    L.ev.forEach(e => add(e.d, 'mn', e.t === 'fine' ? 'thumbs-down' : 'thumbs-up', (e.t === 'fine' ? 'جریمه، ' : 'تشویق، ') + toFa(e.n) + ' ' + esc(e.u || 'روز') + (e.st === 'pending' ? ' (منتظر تأیید)' : e.st === 'no' ? ' (رد شد)' : ''), [e.why, e.by].filter(Boolean).join('، ')));
    L.R.forEach((v, k) => { if(k.slice(0, 2) === 'm:') (v.x || []).forEach(x => add(x.d, 'mn', 'money', (x.t === 'a' ? 'مساعده ' : 'پرداخت ' + ckwMon(k.slice(2)) + ' ') + ckwM(+x.n) + ' تومان', toFa([x.h, x.w, x.by].filter(Boolean).join('، ')))); });
    D.file.forEach(f => add(f.d, 'fl', 'file-text', esc(f.t) + ' ثبت شد', f.by || '')); D.gear.forEach(g => { add(g.d, 'fl', 'hard-hat', esc(g.t) + ' تحویل داده شد', g.by || ''); add(g.b, 'fl', 'hard-hat', esc(g.t) + ' برگشت', ''); });
    (w.ph || []).forEach(x => add(x.m + '/01', 'mn', 'chart-line-up', 'دستمزد روزانه از ' + ckwMon(x.m) + ': ' + ckwM(+x.p) + ' تومان', '')); add(D.end.sg, 'wk', 'file-check', 'برگهٔ تسویه امضا شد', '');
    L.ch.filter(c => c.kind === 'role' && c.new_role && c.new_role !== c.old_role && c.state !== 'rejected').forEach(c => add(c.date_fa, 'wk', 'identification-card', 'سمت: ' + esc(c.old_role || 'بدون سمت') + ' ← ' + esc(c.new_role), [c.state === 'pending' && 'منتظر تأیید', c.requested_by].filter(Boolean).join('، ')));
    L.log.forEach(e => add(e.d, 'ed', 'pencil-simple', 'ویرایش گزارش روز', toFa(e.t) + (e.by ? '، ' + e.by : '')));
    return E;
  }

  /* ---- نوشتن: ردیف پیش از تغییر از سرور خوانده می‌شود تا ثبت هم‌زمان دیگری گم نشود. f(ردیف) ردیف تازه یا null (حذف) ---- */
  async function ckwPut(me, sub, f){
    const w = me.D.w, R = await ckwRecs(w), v = f(JSON.parse(JSON.stringify(R.get(sub) || {})));
    await recSave(WF_KIND, wfKeyOf(w) + '|' + sub, v);
    if(v) R.set(sub, v); else R.delete(sub); me.L.R = R; if(ckc === me) ckwSync();
  }
  const ckwAddMoney = (me, m, x) => ckwPut(me, 'm:' + m, r => ({x: (r.x || []).concat([Object.assign({i: ckwNewId(), by: wrkMe()}, x)])}));
  const ckwDelMoney = (me, m, i) => ckwPut(me, 'm:' + m, r => { const L = (r.x || []).filter(x => x.i !== i); return L.length ? {x: L} : null; });
