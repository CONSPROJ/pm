/* صحنه‌های مشترک آزمون‌های ظاهر (overlap.js، ux.js): [نام، کاری که صفحه را به آن حالت می‌برد، ریشهٔ سنجش (اختیاری)]. کارت یا پنجرهٔ تازه این‌جا اضافه شود. */
/* کارت کارفرما با صف واقعی: موردهای در مهلت و گذشته، نماینده، تعهد جلسه. تابع با متن خودش به مرورگر می‌رود، پس زبانه و مرحله در متنش نوشته می‌شود */
const empScene = (tab, st) => new Function(`const E = 'شرکت توسعهٔ آریا', c = ctrContactOf(E);
  Object.assign(c, {em: 1, sh: 60, c: 'آرش کاظمی', p: ['02188776655'], r: [{n: 'آرش کاظمی', r: 'نمایندهٔ تام‌الاختیار کارفرما در پروژه', p: '09121112233'}, {n: 'مینا نادری', r: 'مدیر مالی', p: '09124445566'}]});
  empHolderNames = () => [listNames()[2]];
  adminAll.filter(x => x.kind === 'statement' && pick(x.row, AD.review) === 'بررسی کارفرما').forEach((x, i) => { x.row.rvCSent = faAddDays(todayShamsi(), -[22, 17, 11, 5, 4, 2, 60][i % 7]); });
  adminAll.filter(x => x.kind === 'minute').slice(0, 3).forEach((x, i) => { x.row['مسئول'] = E; x.row['تاریخ اقدام'] = faAddDays(todayShamsi(), [-6, 8, 16][i]); x.row['انجام شده'] = ''; });
  ${st ? `pjCur().status = '${st}'; pjCur().start = faAddDays(todayShamsi(), 20);` : ''}
  openContractorProfile(E); ${tab ? `setTimeout(() => ckTab('${tab}'), 900);` : ''}`);
/* کارت مشاور با صف واقعی: نقشهٔ در مهلت، گذشته و برگشتی، سؤال فنی، کارشناس و قرارداد. */
/* کارت شخص: در حال کار، عضو تازه (start) و در حال رفتن (end) */
const persScene = (tab, st) => new Function(`const M = 'آقای بهرام نیک‌پور', D = n => normDate(faAddDays(todayShamsi(), n)), W = listNames().find(n => n !== M && n !== activeUserName()), st = '${st || ''}';
  personRow(M).must_change = st === 'start'; const B = {tasks: (st === 'start' ? [['چیدمان انبار موقت', '', -8, -1], ['کنترل تراز طبقه ۶', '', -2, 5]] : [['پیگیری تأمین میلگرد طبقه ۷', M, -14, -5], ['تهیهٔ برنامهٔ سه‌هفته‌ای نازک‌کاری و هماهنگی با تأمین‌کنندهٔ سنگ نما', M, -9, 3], ['بازدید نمونهٔ سنگ', M, 2, 9], ['پیگیری نشتی سرویس', M, -3, null], ['کنترل ابعادی چاهک', M, -20, -6, 1], ['برنامهٔ ماهانه', W, -20, 4]]).map((x, i) => fromSupa('tasks', {id: 'pt' + i, title: x[0], owner1: x[1], owner2: '', side: 'اجرایی', position: 'طبقه ۵', done: !!x[4], doing: !x[4], start_date: D(x[2]), due_date: x[3] == null ? '' : D(x[3]), approved: true, category: 'سفت‌کاری'})), admin: {}};
  window.__fb = window.__fb || fetchBundle; fetchBundle = async () => B;
  /* بستهٔ ساختگی کارت شخص فقط برای همین صحنه است؛ وگرنه صحنه‌های بعدی به‌جای کل کارها همین دو کار را می‌بینند */
  window.__fbBack = () => { window.__fbBack = null; fetchBundle = window.__fb; bundleCache = {key: '', data: null, t: 0}; tasksAll = []; deckPrime(); }; bundleCache.data = B;
  leaveRows.splice(0, leaveRows.length, ...(st === 'start' ? [] : [{id: 'sv1', who: M, t: 'day', from: D(6), to: D(7), why: 'کار شخصی', st: 'pending'}, {id: 'sv2', who: M, t: 'day', from: D(-18), to: D(-17), why: 'سفر', st: 'ok'}])); leaveLoad = async () => leaveRows;
  staffSpan[nameKey(M)] = st === 'end' ? {from: D(-300), to: D(6), an: D(-4), by: W, dp: W, h: [{t: 'پیگیری مجوز جرثقیل', k: 'task', id: 'z1', to: W, d: D(-2)}]} : {from: D(st === 'start' ? -2 : -300), to: ''};
  switchTab('home'); setTimeout(() => { openProfile(M); setTimeout(() => { if('${tab}') ckTab('${tab}'); if(st === 'cal'){ ckc.f.v = 'cal'; ckPaint(); } }, 900); }, 300);`);
/* کارت طبقه و واحد: طبقهٔ ۵ با چهار واحد، سه مشترک، هفت کار، نیرو، ایراد و مانع. st: start پیش از شروع · end رو به تحویل · near و done برای واحد · u واحدی که باز می‌شود */
const flrScene = (tab, st, u, then) => new Function(`const T = todayShamsi(), D = n => normDate(faAddDays(T, n)), st = '${st || ''}', Z = isFridayFa(T) ? D(-1) : T, F = spFloors().find(f => f.key === '5') || spFloors().find(f => (f.units || []).length) || spFloors()[3], K = F.key, U = ['501', '502', '503', '504'], C = ['شرکت نوین سازه', 'تأسیسات آبان', 'گروه گچ‌کاری رضوانی', 'برق پایا'];
  F.units.splice(0, F.units.length, ...U); sp.zones.set(K, ['راهرو', 'لابی آسانسور', 'راه‌پله']); sp.zones.set('*', []); window.spLists && spLists();
  [[145, 'sold', 'آقای بهرام نیک‌پور', 'A'], [118, 'sold', 'خانم مریم احمدی', 'B'], [132, 'pre', 'آقای نادر صالحی', 'A'], [96, 'free', '', 'C']].forEach((x, i) => sp.units.set(U[i], {area: x[0], st: x[1], own: x[2], tp: x[3], ty: x[0] > 120 ? 'سه خوابه' : 'دو خوابه'}));
  if(!sp.pp) sp.pp = new Map(); sp.pp.set('F ' + K, {a: 620}); [['راهرو', 46], ['لابی آسانسور', 34], ['راه‌پله', 28]].forEach(x => sp.pp.set('F ' + K + '/' + x[0], {a: x[1]})); U.forEach(x => { sp.parts.set(x, ['پذیرایی', 'آشپزخانه', 'اتاق خواب ۱', 'اتاق خواب ۲', 'سرویس بهداشتی', 'حمام', 'بالکن']); [['پذیرایی', 42], ['آشپزخانه', 16], ['اتاق خواب ۱', 17], ['اتاق خواب ۲', 13], ['سرویس بهداشتی', 4], ['حمام', 5], ['بالکن', 9]].forEach(q => sp.pp.set(x + '/' + q[0], {a: q[1]})); });
  /* عکس و مساحت فضاها، همان‌طور که نقشه‌خوان ثبت می‌کند */
  if(!st){ const R = {'پذیرایی': [0, 0, 60, 45], 'آشپزخانه': [60, 0, 40, 30], 'اتاق خواب ۱': [0, 45, 38, 55], 'اتاق خواب ۲': [38, 45, 32, 55], 'سرویس بهداشتی': [60, 30, 18, 15], 'حمام': [78, 30, 22, 15], 'بالکن': [70, 45, 30, 55]}, G = [], cell = (x, y, w, h) => Object.values(R).map(r => '<rect x="' + (x + r[0] * w / 100) + '" y="' + (y + r[1] * h / 100) + '" width="' + r[2] * w / 100 + '" height="' + r[3] * h / 100 + '"/>').join(''); U.forEach((x, i) => G.push([i % 2 * 180, i < 2 ? 0 : 130, 140, 100])); const base = '<g fill="none" stroke="#5b6472" stroke-width="1.6">' + G.map(g => cell(...g)).join('') + '<rect x="140" y="0" width="40" height="100"/><rect x="0" y="100" width="320" height="30"/><rect x="140" y="130" width="40" height="100"/></g>';
    const put = (k, r, a) => { const w = Math.max(r[2] * 1.7, r[3] * 1.7 * 1.5), h = w / 1.5, u = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="' + [r[0] + r[2] / 2 - w / 2, r[1] + r[3] / 2 - h / 2, w, h].join(' ') + '"><rect x="-999" y="-999" width="2999" height="2999" fill="#fff"/>' + base + '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" fill="#2f6f9f" fill-opacity=".3" stroke="#2f6f9f" stroke-width="2"/></svg>'); spImgC.set(k, Promise.resolve(u)); sp.pp.set(k, Object.assign({}, sp.pp.get(k), {im: 's3:space/' + encodeURIComponent(k) + '.jpg#p.jpg', f: 'A-105.dwg', pr: Math.round(2 * (r[2] + r[3]) / 6)}, a ? {a} : {})); };
    put('F ' + K, [0, 0, 320, 230]); U.slice(0, 3).forEach((x, i) => put('U ' + x, G[i], [142.6, 118.2, 131.4][i])); put('F ' + K + '/راهرو', [0, 100, 320, 30]); put('F ' + K + '/لابی آسانسور', [140, 0, 40, 100]); Object.keys(R).slice(0, 6).forEach(n => { const r = R[n], g = G[0]; put('501/' + n, [g[0] + r[0] * 1.4, g[1] + r[1], r[2] * 1.4, r[3]]); }); }
  const W = [['دیوارچینی', 0, [100, 100, 100, 100], -70, -40], ['لوله‌کشی', 1, [100, 100, 80, 60], -50, -20], ['برق‌کشی', 3, [100, 90, 60, 40], -45, -12], ['گچ‌کاری', 2, [80, 60, 30, 0], -30, 8], ['کاشی‌کاری', 0, [55, 20, 0, 0], -14, 26], ['کابینت', 0, [0, 0, 0, 0], 20, 45], ['نقاشی', 2, [0, 0, 0, 0], 30, 60]], S = W.map(x => x[0]);
  pg.v.clear(); pg.a = []; spw.m.clear(); pg.sk = S; window.pgSkills = pgSkills; W.forEach(w => { if(st !== 'start') pg.a.push({c: C[w[1]], s: w[0], f: []}); const v = st === 'start' ? 0 : st === 'end' || st === 'near' || st === 'done' ? 100 : null; U.forEach((x, i) => pg.v.set(pgKey(w[0], K, x), {p: v != null ? v : w[2][i], d: D(-i - 1), by: 'آقای کاوه رستمی'})); ['راهرو', 'لابی آسانسور', 'راه‌پله'].forEach((z, i) => pg.v.set(pgKey(w[0], K, z), {p: v != null ? v : Math.max(0, w[2][3] - i * 10), d: D(-3), by: ''}));
    if(st !== 'start') spw.m.set(pgKey(w[0], K, ''), {c: C[w[1]], b: D(w[3]), e: D(w[4]), q: 320, u: 'متر مربع'}); });
  if(!st){ const k = pgKey('گچ‌کاری', K, '501'), o = pg.v.get(k); Object.assign(o, {b: 80, pt: {'پذیرایی': 100, 'آشپزخانه': 60, 'اتاق خواب ۱': 90, 'سرویس بهداشتی': null, 'حمام': null, 'بالکن': 40}}); }
  const dates = Array.from({length: 60}, (_, i) => D(i - 59)), rows = []; if(st !== 'start') dates.forEach((d, i) => { if(isFridayFa(d)) return; [[2, 'گچ‌کاری دیوارها', '501', 4, 2], [0, 'کاشی‌کاری سرویس‌ها', '502', 2, 2], [3, 'سیم‌کشی و قوطی‌گذاری', '503', 1, 1], [1, 'لوله‌کشی آب گرم', 'راهرو', 1, 1]].forEach((x, j) => { if((i + j) % 5 !== 4 || d === Z) rows.push({'تاریخ': d, 'پیمانکار': C[x[0]], 'فعالیت': x[1], 'محل کارکرد': F.label + ' · ' + (/^\\d/.test(x[2]) ? spL1(K).find(o => o.v === x[2]).t : x[2]), 'استادکار': x[3] + (i % 2), 'شاگرد': x[4], 'عکس': ''}); }); });
  flrLatest = {t: Date.now() + 1e7, d: Z}; const v0 = {dates, rows, issues: []}; [30, 90, 180].forEach(n => flrCache.set(Z + '|' + n, v0));
  const J = JSON.stringify, L = [], sn = (i, x, t, pt, c, o) => L.push(['ایراد تحویل', 'fs' + i + '¦' + J(Object.assign({u: x, t, pt, cat: 'سایر', ctr: C[c], st: 'open', d: D(-6 + i), by: 'آقای کاوه رستمی', due: D(i - 1)}, o))]);
  if(st !== 'start'){ sn(1, '501', 'ترک کاشی کف کنار پنجره', 'آشپزخانه', 0, {hot: 1}); sn(2, '501', 'رنگ دیوار پشت در لکه دارد', 'پذیرایی', 2); sn(3, '501', 'کلید برق شل است', 'اتاق خواب ۱', 3, {st: 'fixed'}); sn(4, '502', 'درز گچ سقف باز شده', 'پذیرایی', 2); if(st === 'done') L.length = 0; }
  if(st === 'end' || st === 'done') L.push(['تحویل واحد', 'fh1¦' + J({no: 'HO-501', u: st === 'done' ? '501' : '503', own: 'آقای بهرام نیک‌پور', date: D(-40), war: '12', st: 'done', by: 'آقای کاوه رستمی', mtr: 'برق ۴۴۲۱۸، آب ۹۰۳۳', chk: Object.fromEntries(HOV_CHK.map(k => [k, 1])), log: []})]);
  if(st === 'done') [['شیر آشپزخانه چکه می‌کند', 'open', 1], ['پنجرهٔ اتاق خواب کامل بسته نمی‌شود', 'open', 0]].forEach((q, i) => L.push(['پیشنهاد اصلاح', 'fq' + i + '¦' + J({k: 'unit', id: '501', t: 'واحد ۵۰۱', txt: q[0], by: 'آقای بهرام نیک‌پور', at: '2026-12-2' + i + 'T08:00:00Z', d: D(-i - 1), st: q[1], tel: '09121234567', cat: 'سایر', hot: q[2]})]));
  return Promise.all(L.map(x => kxListAdd(x[0], x[1]))).then(() => ${then ? then : u ? `spUnitOpen('${u}', '${tab || 'all'}')` : `{ openFloorSheet(K); ${tab ? `ckTab('${tab}');` : ''} }`});`);
/* کارت مالک واحد ۵۰۱ روی همان طبقه؛ st: خالی در حال ساخت، near، done، many دو واحد و سهم، new بی‌واحد، bare بی‌حساب و انتخاب */
const ownScene = (tab, st, open) => flrScene('', /near|done/.test(st || '') ? st : '', '', `(async () => { const N = 'آقای بهرام نیک‌پور', st = '${st || ''}', a = async (k, id, o) => kxListAdd(k, id + '¦' + J(Object.assign({by: 'آقای کاوه رستمی', at: D(0)}, o)));
  const sw = (c, d) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" fill="' + c + '"/><path d="M0 80H240M0 160H240M80 0V240M160 0V240" stroke="' + d + '" stroke-width="3"/><path d="M0 60C60 20 120 110 240 50M0 190C80 150 160 230 240 170" stroke="' + d + '" stroke-width="2" fill="none" opacity=".6"/></svg>'), im = (k, c, d) => { fxUrlC.set('s3:owner/' + k + '.jpg#p.jpg', Promise.resolve(sw(c, d))); return 's3:owner/' + k + '.jpg#p.jpg'; };
  await ctrContactSave(N, {t: 'own', ro: 'مالک واحد', p: ['09121234567'], r: [{n: 'خانم سارا نیک‌پور', r: 'وکیل', p: '09127776655'}], ...(st === 'many' || st === 'share' ? {sh: '12.5', sa: '18000000000', sn: 'آوردهٔ نقدی'} : {})});
  if(st === 'new' || st === 'share'){ sp.units.get('501').own = ''; return ckcOpen(N, '${tab || 'all'}', 'own'); }
  Object.assign(sp.units.get('501'), {pk: 'طبقهٔ -۲، شمارهٔ ۱۴', sg: '۶ متر، شمارهٔ ۲۲', hd: D(st === 'near' ? 9 : st === 'done' ? -44 : 62)}); if(st === 'many') sp.units.get('503').own = N;
  if(st !== 'bare'){ const Y = 'حساب واحد', M = 1e10, I = [['پیش‌پرداخت', -300, 3], ['پایان اسکلت', -190, 1.5], ['پایان سفت‌کاری', -95, 1.5], ['پایان نما', -9, 1], ['پایان نازک‌کاری', 40, 1], ['هنگام تحویل', 62, 1]]; await a(Y, 'p0', {u: '501', k: 'deal', pr: 9 * M, b: D(-300), dt: 'پس از تحویل'}); for(let i = 0; i < I.length; i++) await a(Y, 'i' + i, {u: '501', k: 'inst', t: I[i][0], d: D(I[i][1]), a: I[i][2] * M});
    const R = [[-300, 3, 'چک', '۸۸۱۲۰'], [-188, 1.5, 'حواله', '۴۴۰۹۱۲'], [-95, 1.5, 'حواله', '۴۴۷۷۰۱'], [-5, .5, 'حواله', '۴۵۱۲۲۰']].concat(st === 'done' ? [[-44, 2.5, 'حواله', '۴۶۰۰۰۱']] : []); for(let i = 0; i < R.length; i++) await a(Y, 'r' + i, {u: '501', k: 'rec', a: R[i][1] * M, d: D(R[i][0]), how: R[i][2], w: R[i][3], f: i ? '' : 's3:owner/r.jpg#resid.jpg'}); if(st === 'many') for(let i = 0; i < 14; i++) await a(Y, 'q' + i, {u: '503', k: 'inst', t: 'قسط', no: i + 1, d: D(-200 + i * 30), a: .4 * M});
    const Z = 'انتخاب مالک', C = [['کف پذیرایی', 6, null, [['سنگ کرم', '#d9ccb4', '#b9a988'], ['پارکت بلوط', '#a9794b', '#7d5530'], ['سرامیک طوسی', '#9aa3aa', '#6f7980']]], ['رنگ دیوارها', 19, null, [['سفید گرم', '#f1ece2', '#ded6c6'], ['کرم روشن', '#e6d9bf', '#cdbd9c']]], ['کابینت', -2, null, []], ['کاشی سرویس‌ها', -20, 1, [['سفید مات', '#e9eaea', '#c4c8ca'], ['طوسی سنگی', '#7f878c', '#5b6368'], ['آبی خاکستری', '#5f7d92', '#44606f']]], ['شیرآلات', -30, 0, [['کروم', '#c8ced3', '#98a1a8'], ['مشکی مات', '#2b2e31', '#4a4f54']]]];
    for(let i = 0; i < C.length; i++) await a(Z, 'c' + i, Object.assign({u: '501', k: 'c', t: C[i][0], due: D(C[i][1]), op: C[i][3].map((o, j) => ({n: o[0], ph: im('c' + i + j, o[1], o[2]), c: j ? j * 9e8 : 0}))}, i < 2 ? {sent: D(-3)} : {}, C[i][2] != null ? {y: C[i][2], yd: D(-25)} : {}));
    await a(Z, 'x0', {u: '501', k: 'x', t: 'دیوار شیشه‌ای خواب ۱', c: 7.5e8, dy: 6, st: 'price', d: D(-4)}); await a(Z, 'x1', {u: '501', k: 'x', t: 'پریز اضافه در آشپزخانه', c: 6e7, dy: 0, st: 'ok', d: D(-15)});
    const G = 'گفت‌وگوی مالک'; await a(G, 'g0', {n: N, k: 'see', t: 'بازدید از کاشی‌کاری', d: D(5), h: '10:30', u: '501', st: 'plan'}); await a(G, 'g1', {n: N, k: 'tel', t: 'دربارهٔ زمان نصب کابینت پرسید', d: D(-4)}); await a(G, 'g2', {n: N, k: 'rep', t: 'واحد ۵۰۱', d: D(-12)}); await a(G, 'g3', {n: N, k: 'see', t: 'بازدید از دیوارچینی', r: 'جای کلید راهرو جابه‌جا شد', d: D(-40)});
    if(st !== 'done') for(const [i, q] of [['پریز آشپزخانه جابه‌جا شود', 4, 'open', ''], ['نمونهٔ سنگ را ببینم', 1, 'open', ''], ['بازدید با معمار داخلی', 30, 'done', D(-28)]].entries()) await a('پیشنهاد اصلاح', 'uq' + i, {k: 'unit', id: '501', t: 'واحد ۵۰۱', txt: q[0], by: N, at: '2026-12-2' + i + 'T08:00:00Z', d: D(-q[1]), st: q[2], tel: '09121234567', cat: 'سایر', ...(q[3] ? {dec: 'x', decAt: q[3]} : {})});
    if(st === '') await a('پیشنهاد اصلاح', 'uz1', {k: 'unitsel', id: '501', sel: 'c0', on: 'پارکت بلوط', t: 'واحد ۵۰۱', txt: 'کف پذیرایی: پارکت بلوط', by: N, at: '2026-12-25T08:00:00Z', d: D(-1), st: 'open'}); }
  ${open || `return ckcOpen(N, '${tab || 'all'}', 'own');`} })()`);
/* کارت کارگر: پنج ماه کارکرد با اضافه‌کاری، غیبت، مرخصی، تشویق، مساعده و پرداخت؛ تازه‌وارد (start) و جداشده (end) */
const wrkScene = (tab, st) => new Function(`const T = todayShamsi(), D = n => normDate(faAddDays(T, n)), st = '${st || ''}', from = D(st === 'start' ? -4 : -150), to = st === 'end' ? D(-3) : '', mk = (code, name, role, pno) => ({id: 'id' + code, code, sort: 1, name, role, pno, left: false, joinDate: from, leftDate: '', periods: [{from, to: ''}], pay: 13500000, fine: 0, fineNote: '', shift: 'day', iban: '', holder: '', payMode: '', cash: 0, ph: []});
  const w = Object.assign(mk('WC1', 'رضا کریمی', 'بنا', '142'), {left: !!to, leftDate: to, periods: [{from, to}]}, st === 'start' ? {} : {iban: 'IR120120000000004567894509', payMode: 'bank'}); workersAll = [w, mk('WC2', 'علی موسوی', 'شاگرد رضا کریمی', '143')].concat(workersAll.filter(x => !/^WC/.test(x.code))); workersLive = workersAll.slice();
  const day = new Map(), ot = new Map(), R = new Map(), P = [['بلوک‌چینی', 'طبقهٔ ۵'], ['بلوک‌چینی دیوارهای داخلی و راهرو', 'طبقهٔ ۴، محور ۲ تا ۴'], ['گچ‌کاری', 'راه‌پله'], ['حمل مصالح', 'همکف']], E = listNames().slice(0, 2);
  for(let i = st === 'start' ? 4 : 150; i >= (to ? 3 : 0); i--){ const d = D(-i), k = dayKey(d); if(isFridayFa(d) && i !== 6) continue; if(i % 11 === 5) continue; const off = i % 37 === 8 ? 'مرخصی' : i % 41 === 12 ? 'غیبت بی‌اطلاع' : '', p = P[Math.floor(i / 5) % 4];
    day.set(k, {date_fa: d, state: off ? 'off' : 'ok', activity: off || p[0], zone: off ? '' : p[1], engineer: E[Math.floor(i / 20) % 2], t_in: off ? '' : '08:00', t_out: off ? '' : '17:00', __pre: null}); if(!off && i % 4 === 1) ot.set(k, {date_fa: d, t_start: '17:00', t_end: i % 8 === 1 ? '20:00' : '19:00', __pre: null}); }
  const M = Array.from(new Set(Array.from(day.keys()).map(k => k.slice(0, 7)))), last = M[M.length - 1], ld = Array.from(day.keys()).filter(k => k.startsWith(last)); if(st !== 'start') M.slice(0, -1).forEach((m, i) => R.set('m:' + m, {x: [{i: 'p' + i, t: 'p', d: m + '/29', n: i ? 340000000 : 300000000, h: 'واریز', w: 'پیگیری ۸۸۱۲۰' + i}]})); R.set('m:' + last, {x: st === 'start' ? [] : [{i: 'a1', t: 'a', d: ld[0], n: 20000000, h: 'نقدی', w: ''}]});
  if(st !== 'start'){ R.set('f', {tel: '09121112233', end: to ? {why: 'پایان نازک‌کاری', L: [['مرخصی استفاده‌نشده', 81000000], ['وسیلهٔ برنگشته', -9000000]]} : {}}); [['کارت ملی', '', 's3:worker/1405/09/a.jpg#card.jpg'], ['آموزش ایمنی', D(40), ''], ['گواهی مهارت', D(-6), 's3:worker/1405/09/b.pdf#mah.pdf']].forEach((x, i) => R.set('d:' + i, {t: x[0], d: D(-140 + i), e: x[1], u: x[2]})); [['کلاه ایمنی', ''], ['کفش ایمنی', ''], ['کمربند ایمنی', D(-20)]].forEach((x, i) => R.set('g:' + i, {t: x[0], d: D(-139), b: x[1]})); }
  const ev = st === 'start' ? [] : [{t: 'bonus', n: 1, u: 'روز', why: 'سرعت و کیفیت', st: 'done', d: ld[0], by: E[0], at: ''}, {t: 'fine', n: .5, u: 'روز', why: 'تأخیر', st: 'done', d: ld[ld.length - 1], by: E[0], at: ''}, {t: 'fine', n: 1, u: 'روز', why: 'ایمنی', st: 'pending', d: ld[ld.length - 1], by: E[1], at: ''}];
  ckwLoad = async () => ({day, ot, R, ch: [], ev, log: [{d: ld[0], t: 'خروج: ۱۶:۰۰ ← ۱۷:۰۰', by: E[0], at: ''}]}); ckwRecs = async () => new Map(R); ckwOpen('WC1', '${tab || ''}');`);
const consScene = (tab, st) => new Function(`const M = 'مهندسین مشاور پارس طرح', T0 = todayShamsi(), D = n => normDate(faAddDays(T0, n)), S0 = 'نزد مشاور/کارفرما';
  Object.assign(ctrContactOf(M), {t: 'cons', c: 'سارا امینی', p: ['02188990011'], r: [{n: 'سارا امینی', r: 'سازه، مدیر پروژه و نمایندهٔ مشاور در کارگاه', p: '09121112233'}, {n: 'نیما راد', r: 'تأسیسات مکانیکی و برق', p: '09127778899'}]});
  adminAll.filter(x => x.kind === 'design').slice(0, 6).forEach((x, i) => { const r = x.row, lg = [[{st: 'دریافت', d: D(-40)}, {st: 'نیاز به اصلاح', d: D(-16), side: 'cons', at: M}], [{st: 'دریافت', d: D(-9)}, {st: S0, d: D(-4), side: 'cons', at: M}], [{st: 'دریافت', d: D(-90)}, {st: 'تأیید شده', d: D(-80)}]][i % 3];
    Object.assign(r, {[AD.dParty[0]]: M, [AD.dTitle[0]]: ['نقشهٔ کارگاهی کانال هوای طبقات زیرزمین', 'دیتیل درز انبساط', 'پلان فونداسیون'][i % 3], [AD.dStatus[0]]: lg[1].st}); r['ویرایش‌ها'] = JSON.stringify([{rev: String(i), log: lg}]); delete r.revs; });
  const K = adminAll.find(x => x.kind === 'contract'); K && Object.assign(K.row, {[AD.cParty[0]]: M, [AD.cTitle[0]]: 'طراحی و نظارت'}); adminAll.filter(x => x.kind === 'statement').slice(0, 3).forEach(x => { x.row[AD.sParty[0]] = M; });
  ${st ? `pjCur().status = '${st}'; pjCur().start = faAddDays(todayShamsi(), 20);` : ''}
  openContractorProfile(M); ${tab ? `setTimeout(() => { try{ (fxC.get(REGS.rfi.kind) || []).forEach(x => { x.o.to = M; }); }catch(e){} ckTab('${tab}'); }, 1100);` : ''}`);
/* کارت دستگاه: تاورکرینی با پنج ماه سابقه؛ st: start پیش از شروع، down خراب، near نزدیک پایان اجاره */
const mchScene = (tab, st, page) => new Function(`const T = normDate(todayShamsi()), D = n => normDate(faAddDays(T, n)), st = '${st || ''}', by = 'آقای کاوه رستمی', J = [['آرماتورگذاری سقف طبقهٔ ۱۲', 'آرماتوربندی فولادین', 'طبقهٔ ۱۲'], ['بالا بردن قالب و میلگرد', 'قالب‌بندی پارس', 'طبقهٔ ۱۱'], ['بتن‌ریزی ستون‌ها', 'بتن آریا', 'طبقهٔ ۱۲'], ['نصب دیوار پیش‌ساخته', 'دیوار نوین', 'نمای شمالی']], op = ['رضا نوری', 'حمید صالحی'];
  const L = [], add = o => L.push(Object.assign({id: 'g' + L.length, no: 'ML-' + (1000 + L.length), m: 'MC-0003', by, at: ''}, o)), from = D(st === 'near' ? -350 : -140);
  if(st !== 'start') for(let i = 140; i >= (st === 'down' ? 2 : 0); i--){ const d = D(-i); if(isFridayFa(d) || i % 13 === 5 || (i > 11 && i < 16)) continue; const j = J[Math.floor(i / 2) % 4]; add({t: 'work', date: d, h: [9, 8, 10, 7, 9, 8][i % 6], op: op[i % 5 === 3 ? 1 : 0], act: j[0], ctr: j[1], fl: j[2]}); }
  if(st !== 'start'){ add({t: 'down', date: D(-15), fixed: D(-12), h: 28, note: 'ترمز بوم نمی‌گیرد', cost: 220000000}); add({t: 'down', date: D(-76), fixed: D(-75), h: 9, note: 'تابلو برق اتصالی دارد', cost: 60000000}); add({t: 'svc', tp: 'سرویس دوره‌ای', date: D(-28), cost: 90000000, note: 'روغن، فیلتر و گریس‌کاری'}); add({t: 'svc', tp: 'بازرسی ایمنی', date: D(-12), nx: D(18), note: 'بدون ایراد', ph: 's3:machine/1405/09/b.pdf#bazresi.pdf'}); add({t: 'svc', tp: 'تعویض قطعه', date: D(-60), cost: 140000000, note: 'سیم بکسل قلاب'}); [120, 90, 60, 30, 5].forEach(n => { add({t: 'exp', tp: 'اپراتور', date: D(-n), cost: 170000000}); add({t: 'exp', tp: 'سوخت و برق', date: D(-n), cost: 90000000}); }); }
  if(st === 'down') add({t: 'down', date: D(-1), note: 'موتور گردش صدا می‌دهد و می‌ایستد', rp: 'خدمات آسمان بالابر', rt: '02188001122', rd: D(1), sg: {see: D(-1)}});
  const svg = (a, b) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"><rect width="480" height="360" fill="' + a + '"/><path d="M120 360V60M120 80H430M120 80L60 130M150 360V80M120 140l30 40M120 220l30 40M330 80v90" stroke="' + b + '" stroke-width="7" fill="none"/></svg>');
  const doc = [['گواهی سلامت', -170, 190], ['بیمهٔ مسئولیت', -300, 65], ['قرارداد اجاره', -140, st === 'near' ? 6 : 112]].slice(0, st === 'start' ? 2 : 3).map((x, i) => ({i: 'k' + i, t: x[0], d: D(x[1]), e: D(x[2]), by, u: 's3:machine/1405/09/' + i + '.pdf#d.pdf'}));
  if(st !== 'start') [['#9db4c4', '#33424e', -3], ['#c9b48e', '#54431f', -20], ['#a9bfae', '#2f4a37', -44]].forEach((x, i) => { const k = 's3:machine/p' + i + '.jpg'; ckT(() => s3Local.set('machine/p' + i + '.jpg', svg(x[0], x[1]))); doc.push({i: 'f' + i, t: 'عکس', d: D(x[2]), by, u: k + '#p' + i + '.jpg'}); });
  const mk = (c, n, type, o) => Object.assign({id: 'i' + c, c, n, type, owner: '', plate: '', rate: 0, svc: 0, off: false}, o);
  mc.items = [mk('MC-0003', 'تاورکرین شمالی', 'تاورکرین', {owner: 'شرکت آسمان بالابر', plate: 'TC-6013-228', loc: 'محور ۳، جبههٔ شمالی', svc: 250, mo: 580000000, from, to: D(st === 'near' ? 6 : 112), doc, ops: st === 'start' ? [] : [{n: op[0], sh: 'روز', ce: D(290), tel: '09121112233'}, {n: op[1], sh: 'شب', ce: D(12), tel: '09123334455'}], chk: st === 'start' ? {fix: {d: D(-2), by}} : {last: {d: D(-1), by}}, ok: st === 'start' ? undefined : {d: from, by}}),
    mk('MC-0007', 'تاورکرین جنوبی', 'تاورکرین', {owner: 'شرکت آسمان بالابر', svc: 250}), mk('MC-0001', 'بالابر نفری ضلع شرقی', 'بالابر', {svc: 200, rate: 900000}), mk('MC-0002', 'پمپ بتن زمینی', 'پمپ بتن', {owner: 'بتن آریا'}), mk('MC-0005', 'دیزل ژنراتور ۲۰۰ کاوا', 'دیزل ژنراتور', {svc: 300, rate: 400000}), mk('MC-0004', 'لودر قدیمی', 'لودر', {off: true, ret: D(-50)})];
  for(let i = 40; i >= 0; i--) if(i % 3) add({t: 'work', m: 'MC-0001', date: D(-i), h: 9, act: 'جابه‌جایی نفر و مصالح'}); add({t: 'down', m: 'MC-0002', date: D(-4), note: 'لولهٔ خروجی ترک خورده'}); add({t: 'work', m: 'MC-0007', date: D(-2), h: 6, act: 'تخلیهٔ بار'}); add({t: 'work', m: 'MC-0005', date: D(-6), h: 5});
  mc.logs = L; mc.t = Date.now() + 9e8; mcLoad = async () => mc; ${page ? "mc.tab = '" + page + "'; switchTab('tasks'); wsSet('mc');" : "mcOpen('MC-0003', '" + (tab || '') + "');"}`);
/* کارت فعالیت در هر مرحله: start پیش از شروع، run در حال کار، end تمام‌شده، wait فعالیت عمومی منتظر تأیید */
const tskScene = (st, tab) => new Function(`const st = '${st}', T0 = todayShamsi(), D = n => normDate(faAddDays(T0, n)), me = activeUserName(), A = tasksAll.filter(r => !r.__adm).slice(0, 7), CO = 'تأسیسات نوین', P = listNames(), idOf = i => String(pick(A[i], T.id)), W = {start: [4, 40], run: [-24, 9], end: [-40, -6], wait: [-9, -2]}[st];
  const put = (i, o) => Object.assign(A[i], {'مسئول 2': '', 'موانع فعلی': '', 'نوع مانع': '', 'پیش‌نیازها': [], 'طرف عملیات': 'اجرایی', 'انجام شده': '', 'انجام نشده': '', 'در حال اجرا': '', 'تاریخ تکمیل': ''}, o), ok = d => ({'انجام شده': '1', 'تاریخ تکمیل': D(d)});
  put(0, Object.assign({'عنوان فعالیت': 'لوله‌کشی آب سرد و گرم', 'طرف عملیات': CO, 'مسئول 1': P[1], 'موقعیت': 'طبقه 5', 'طبقه': '5', 'رشته': 'تأسیسات', 'ابلاغ‌کننده': P[2], 'تاریخ ابلاغ': D(W[0]), 'موعد اتمام': D(W[1]), 'پیش‌نیازها': [{id: idOf(1), t: 'FS', lag: 0}, {id: idOf(2), t: 'FS', lag: 0}, {id: idOf(3), t: 'SS', lag: 0}]}, st === 'end' ? ok(0) : st === 'run' ? {'در حال اجرا': '1'} : {'انجام نشده': '1'}));
  put(1, Object.assign({'عنوان فعالیت': 'دیوارچینی طبقهٔ ۵', 'مسئول 1': 'شرکت آرمان سازه', 'موعد اتمام': D(W[0] - 2)}, ok(W[0] - 3))); put(2, Object.assign({'عنوان فعالیت': 'شیارزنی و جای لوله', 'مسئول 1': 'شرکت آرمان سازه', 'موعد اتمام': D(W[0] - 1)}, st === 'start' ? {'در حال اجرا': '1'} : ok(W[0] - 1))); put(3, Object.assign({'عنوان فعالیت': 'تأیید نقشهٔ مکانیکال', 'مسئول 1': P[0], 'موعد اتمام': D(W[0] - 4)}, st === 'start' ? {'انجام نشده': '1'} : ok(W[0] - 4)));
  put(4, {'عنوان فعالیت': 'گچ‌کاری دیوار و سقف', 'مسئول 1': 'پیمانکار حسینی', 'انجام نشده': '1', 'تاریخ ابلاغ': D(W[1] + 1), 'موعد اتمام': D(W[1] + 20), 'پیش‌نیازها': [{id: idOf(0), t: 'FS', lag: 0}]}); put(5, {'عنوان فعالیت': 'کاشی‌کاری سرویس‌ها و آشپزخانه', 'مسئول 1': 'شرکت آرمان سازه', 'انجام نشده': '1', 'تاریخ ابلاغ': D(W[1] + 6), 'موعد اتمام': D(W[1] + 30), 'پیش‌نیازها': [{id: idOf(0), t: 'FS', lag: 2}]});
  const id = idOf(0), Z = 'طبقه 5', rows = st === 'start' ? [] : Array.from({length: st === 'end' ? 38 : 22}, (_, i) => i).filter(i => i % 6 !== 5).map(i => ({[F.contractor[0]]: CO, [F.zone[0]]: Z, [F.sub[0]]: ['واحد ۵۰۱', 'واحد ۵۰۲', 'رایزر'][i % 3], [F.skill[0]]: 'لوله‌کش', [F.activity[0]]: ['لوله‌کشی آب گرم سرویس‌ها', 'نصب کلکتور و شیر قطع‌کن', 'تست فشار خط رایزر'][i % 3], [F.date[0]]: D(-i), [F.ostad[0]]: String(2 + i % 3), [F.shagerd[0]]: String(1 + i % 2), [F.photos[0]]: ''}));
  const B = (n, k, t, a, b) => ({id: 'b' + n, task: id, kind: k, text: t, ctr: '', skill: '', by: P[1], at: '', date: D(a), open: b == null, events: b == null ? [] : [{id: 'e' + n, type: 'رفع', by: P[1], date: D(b), note: 'با انبار هماهنگ شد'}]});
  const bl = st === 'start' ? [] : st === 'run' ? [B(1, 'متریال', 'لولهٔ سایز ۲۵ در انبار نیست', -3), B(2, 'طراحی', 'مسیر رایزر در نقشه مشخص نیست', -16, -12)] : [B(1, 'متریال', 'لولهٔ سایز ۲۵ در انبار نبود', -30, -26), B(2, 'پیمانکار', 'گروه دوم لوله‌کش نیامد', -16, -13)], pc = st === 'run' ? [[-20, 10], [-13, 25], [-2, 42]] : st === 'end' ? [[-30, 20], [-15, 60], [0, 100]] : [];
  window.loadTaskBlockers = loadTaskBlockers = async () => {}; tbCache.items.set(id, bl); tpCache.set(id, pc.map(x => ({p: x[1], by: P[1], date: D(x[0]), at: ''}))); const f0 = fetchRangeFor; window.fetchRangeFor = fetchRangeFor = async (n, d, m) => n === CO && rows.length ? {dates: Array.from({length: st === 'end' ? 41 : 25}, (_, i) => D(i - (st === 'end' ? 40 : 24))), rows} : f0(n, d, m);
  const svg = c => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="' + c + '"/><path d="M0 220h400M80 0v300M250 0v300" stroke="#fff" stroke-opacity=".35" stroke-width="16"/></svg>'); window.cktPhotos = cktPhotos = async () => st === 'start' ? [] : ['#7f9aa6', '#a58f74', '#7c8f7a', '#9a8b9c'].map((c, i) => ({a: {full: svg(c), url: svg(c), ext: 'jpg', name: 'عکس ' + i + '.jpg'}, d: D(-i * 3), z: P[1], key: id + '~p' + i, by: P[1]}));
  if(st === 'wait'){ ['آقای کاوه رستمی', P[1], P[2]].forEach((n, i) => put([0, 1, 2][i], Object.assign({'عنوان فعالیت': 'ارسال برنامهٔ هفتگی کارگاه', 'طرف عملیات': 'فعالیت عمومی', 'مسئول 1': n, 'مسئول 2': '', 'موقعیت': '', 'طبقه': '', 'رشته': '', 'تاریخ ابلاغ': D(-9), 'موعد اتمام': D(-2), 'تأیید شده': false, 'موانع فعلی': 'برنامهٔ شش روز آینده با نفرات و مصالح لازم تا پایان هر چهارشنبه فرستاده شود.'}, i === 2 ? {'انجام نشده': '1'} : ok(-3)))); }
  cktOpen(id, '${tab || 'all'}');`);
const docScene = (kind, st, tab) => new Function(`const k = '${kind}', st = '${st}', T0 = todayShamsi(), D = n => normDate(faAddDays(T0, n)), P = listNames(), me = activeUserName(), x = adminAll.find(y => y.kind === k); if(!x) return; const r = x.row, id = String(pick(r, AD.id)), put = o => Object.assign(r, o), CO = 'شرکت نمای پارس';
  const s3 = L => L.map(n => 's3:doc/1405/09/f.' + n.split('.').pop() + '#' + encodeURIComponent(n)).join('\\n'), lg = L => L.map(([a, b, d, o]) => Object.assign({from: a, to: b, date: D(d), by: P[0]}, o || {})), rs = (n, d) => ({type: 'rv-start', date: D(d), who: P.slice(0, n), by: me});
  if(k === 'statement'){ put({'نام قرارداد': 'نماکاری ضلع شمالی و شرقی', 'طرف قرارداد': CO, 'شماره صورت وضعیت': '7', 'شماره قرارداد': st === 'start' ? '' : 'C-104', 'مبلغ صورت وضعیت': st === 'start' ? '' : '48600000000', 'تاریخ ارسال': D(-31), 'مسئول': P[0], 'توضیحات': 'کارکرد مهر و آبان، طبق متره و صورتجلسهٔ تحویل موقت طبقات ۴ تا ۹.', 'لینک': st === 'start' ? '' : s3(['صورت وضعیت ۷.pdf', 'متره نما.xlsx', 'عکس نما.jpg'])});
    const c = adminAll.find(y => y.kind === 'contract'); if(c) Object.assign(c.row, {'شماره قرارداد': 'C-104', 'عنوان قرارداد': 'نماکاری', 'طرف قرارداد': CO, 'وضعیت رسیدگی': 'تایید شده'});
    const L = lg([['در حال تنظیم', 'بررسی داخلی', -30], ['بررسی داخلی', 'رد داخلی', -26, {rj: {why: 'متره طبقهٔ ۶ با کارکرد نمی‌خواند', fix: P[1], cats: []}}], ['رد داخلی', 'بررسی داخلی', -22], ['بررسی داخلی', 'بررسی کارفرما', -15]]); if(st !== 'start') [[1, 2, -30, -26], [2, 2, -22, -15]].forEach(([n, c, a, b]) => L.push({type: 'rv-round', n, who: P.slice(0, c), done: P.slice(0, c), from: D(a), to: D(b), days: b - a}));
    const R = st === 'start' ? 'در حال تنظیم' : st === 'run' ? 'بررسی کارفرما' : 'تایید شده'; if(st === 'pay' || st === 'end') L.push(...lg([['بررسی کارفرما', 'تایید شده', -6]]), {type: 'pay', amount: 20000000000, date: D(-3), by: me}); if(st === 'end') L.push({type: 'pay', amount: 28600000000, date: D(-1), by: me, final: true});
    put({'وضعیت رسیدگی': R, 'تاریخ وضعیت رسیدگی': D(st === 'run' ? -15 : -6), rvStageLog: st === 'start' ? [] : L, 'مبلغ پرداختی': st === 'end' ? '48600000000' : st === 'pay' ? '20000000000' : '', 'وضعیت پرداخت': st === 'end' ? 'پرداخت شده' : ''}); }
  if(k === 'contract'){ put({'عنوان قرارداد': 'نماکاری ضلع شمالی و شرقی', 'شماره قرارداد': 'C-104', 'طرف قرارداد': CO, 'مبلغ قرارداد': '186000000000', 'تاریخ ارسال': D(-162), 'تاریخ شروع قرارداد': D(-140), 'تاریخ اتمام قرارداد': D(38), 'مسئول': P[0], 'وضعیت رسیدگی': 'تایید شده', 'لینک': s3(['قرارداد C-104.pdf']), rvStageLog: lg([['در حال تنظیم', 'بررسی داخلی', -160], ['بررسی داخلی', 'بررسی کارفرما', -154], ['بررسی کارفرما', 'تایید شده', -141]])});
    adminAll.filter(y => y.kind === 'statement').slice(0, 5).forEach((y, i) => Object.assign(y.row, {'شماره قرارداد': 'C-104', 'شماره صورت وضعیت': String(5 - i), 'مبلغ صورت وضعیت': String(9e9 + i * 3e9), 'مبلغ پرداختی': i > 1 ? String(9e9 + i * 3e9) : '', 'وضعیت رسیدگی': i > 1 ? 'پرداخت شده' : 'بررسی کارفرما'})); }
  if(k === 'design'){ const S0 = 'نزد مشاور/کارفرما'; put({[AD.dTitle[0]]: 'نقشهٔ کارگاهی کانال هوای زیرزمین', [AD.dNo[0]]: 'SHD-MEC-018', [AD.dDisc[0]]: 'تأسیسات مکانیکی', [AD.dParty[0]]: 'مهندسین مشاور پارس طرح', [AD.dStatus[0]]: S0, [AD.dRev[0]]: '2', 'مسئول': P[0], 'لینک': s3(['SHD-018 R2.jpg', 'SHD-018 R2.pdf']), 'توضیحات': 'عبور کانال از تیر محور ۴ با ارتفاع ۴۲ سانتی‌متر.',
    'ویرایش‌ها': JSON.stringify([{rev: '0', date: D(-58), note: 'صدور اولیه', log: [{st: 'دریافت', d: D(-58), by: P[0]}, {st: S0, d: D(-56), side: 'cons', at: 'مهندس امینی', by: P[0]}, {st: 'نیاز به اصلاح', d: D(-46), side: 'cons', at: 'مهندس امینی', note: 'تداخل با لولهٔ اسپرینکلر', by: P[0]}], link: s3(['SHD-018 R0.pdf'])}, {rev: '1', date: D(-34), note: 'جابه‌جایی مسیر در محور ۴', log: [{st: 'دریافت', d: D(-34), by: P[0]}, {st: S0, d: D(-32), side: 'cons', at: 'مهندس امینی', by: P[0]}, {st: 'نیاز به اصلاح', d: D(-20), side: 'cons', at: 'مهندس امینی', note: 'اندازهٔ دریچه‌ها', by: P[0]}], link: s3(['SHD-018 R1.jpg'])}, {rev: '2', date: D(-6), note: 'اصلاح دریچه‌ها', log: [{st: 'دریافت', d: D(-6), by: P[0]}, {st: S0, d: D(-3), side: 'cons', at: 'مهندس امینی', by: P[0]}]}])}); }
  if(k === 'letter') put({'موضوع نامه': 'اعلام تأخیر در تحویل سنگ نما و درخواست تمدید', 'شماره نامه': 'CON-205-L-0143', 'طرف مقابل': CO, 'وضعیت ابلاغ': 'درون‌سازمانی', 'مسئول': P[0], 'تاریخ ارسال': D(-6), 'لینک': s3(['نامه ۱۴۳.pdf'])});
  if(k === 'minute') put({'شرح بند': 'تحویل نقشهٔ کارگاهی نمای شرقی و برنامهٔ نصب زیرسازی به دفتر فنی', 'موضوع صورتجلسه': 'جلسهٔ هماهنگی نما', 'ردیف بند': '3', 'تاریخ صورتجلسه': D(-12), 'تاریخ اقدام': D(-3), 'مسئول': P[0], 'مسئول پیگیری': P[1], 'انجام شده': false});
  commentCache.t = Date.now(); commentCache.rows = [['نرخ آیتم ۴ با قرارداد فرق دارد؛ لطفاً متره طبقهٔ ۶ دوباره نگاه شود.', 1, -4], ['اصلاح شد، فایل تازه پیوست است.', 0, -3]].map(([m, i, d], n) => ({[N.id[0]]: 'cq' + n, [N.kind[0]]: COMMENT_KIND, [N.title[0]]: k + CM_SEP, [N.itemId[0]]: id, [N.msg[0]]: m, [N.from[0]]: P[i], [N.date[0]]: D(d), [N.time[0]]: ''}));
  cmIndex = null; loadComments = async () => commentCache.rows; ckdOpen(k, id, '${tab || ''}');`);
const SCENES = [
  ['home', () => switchTab('home')],
  ['docs', () => { switchTab('admin'); admSetCat('statement'); }],
  /* کارت فعالیت: هر مرحله و هر زبانه */
  ['machine-card', mchScene('', ''), '#ctProfModal'],
  ['machine-work', mchScene('work', ''), '#ctProfModal'],
  ['machine-svc', mchScene('svc', ''), '#ctProfModal'],
  ['machine-fin', mchScene('fin', ''), '#ctProfModal'],
  ['machine-docs', mchScene('docs', ''), '#ctProfModal'],
  ['machine-log', mchScene('log', ''), '#ctProfModal'],
  ['machine-start', mchScene('', 'start'), '#ctProfModal'],
  ['machine-down', mchScene('', 'down'), '#ctProfModal'],
  ['machine-near', mchScene('', 'near'), '#ctProfModal'],
  ['machine-list', mchScene('', '', 'list')],
  ['machine-hist', mchScene('', '', 'hist')],
  ['task-card', tskScene('run'), '#ctProfModal'],
  ['task-start', tskScene('start'), '#ctProfModal'],
  ['task-end', tskScene('end'), '#ctProfModal'],
  ['task-wait', tskScene('wait'), '#ctProfModal'],
  ['task-plan', tskScene('run', 'plan'), '#ctProfModal'],
  ['task-days', tskScene('run', 'days'), '#ctProfModal'],
  ['task-blk', tskScene('run', 'blk'), '#ctProfModal'],
  ['task-docs', tskScene('run', 'docs'), '#ctProfModal'],
  ['task-log', tskScene('end', 'log'), '#ctProfModal'],
  /* اسناد: سطر باز، پنل همان سند زیرش */
  ['row-statement', new Function(`switchTab('admin'); admSetCat('statement'); setTimeout(() => { const r = document.querySelector('#adminView .dql[data-afr]'); if(r) r.click(); }, 700);`)],
  ['row-flow', new Function(`switchTab('admin'); admSetCat('statement'); setTimeout(() => { const x = adminAll.filter(x => x.kind === 'statement').sort((a, b) => rjListOf(b.row).length - rjListOf(a.row).length)[0]; const b = document.createElement('button'); b.dataset.dhbig = 'statement¦' + pick(x.row, AD.id); b.hidden = true; document.body.append(b); b.click(); b.remove(); }, 700);`)],
  ['row-contract', new Function(`switchTab('admin'); admSetCat('contract'); setTimeout(() => { const r = document.querySelector('#adminView .dql[data-afr]'); if(r) r.click(); }, 700);`)],
  ['row-letter', new Function(`switchTab('admin'); admSetCat('letter'); setTimeout(() => { const r = document.querySelector('#adminView .dql[data-afr]'); if(r) r.click(); }, 700);`)],
  ['row-minute', new Function(`switchTab('admin'); admSetCat('minute'); setTimeout(() => { const r = document.querySelector('#adminView .dql[data-afr]'); if(r) r.click(); }, 700);`)],
  ['row-design', new Function(`switchTab('admin'); admSetCat('design'); setTimeout(() => { const r = document.querySelector('#adminView .dql[data-afr]'); if(r) r.click(); }, 700);`)],
  /* کارت سند: هر نوع در هر مرحله */
  ['doc-card', docScene('statement', 'run'), '#ctProfModal'],
  ['doc-start', docScene('statement', 'start'), '#ctProfModal'],
  ['doc-pay', docScene('statement', 'pay', 'pay'), '#ctProfModal'],
  ['doc-end', docScene('statement', 'end'), '#ctProfModal'],
  ['doc-files', docScene('statement', 'run', 'files'), '#ctProfModal'],
  ['doc-cm', docScene('statement', 'run', 'cm'), '#ctProfModal'],
  ['doc-log', docScene('statement', 'end', 'log'), '#ctProfModal'],
  /* نمودار گردش: نمای بزرگ، اصلاح مسیر، ارسال به افراد دیگر */
  ['flow-big', new Function('(' + docScene('statement', 'run') + ')(); setTimeout(() => { const b = document.querySelector("#ctProfModal [data-dhbig]"); if(b) b.click(); }, 500);'), '#dhBigM'],
  ['flow-edit', new Function('(' + docScene('statement', 'run') + ')(); setTimeout(() => { const b = document.querySelector("#ctProfModal [data-pathedit]"); if(b) b.click(); setTimeout(() => { const a = document.querySelectorAll("#pathEditModal [data-pteadd]"); if(a.length) a[1].click(); }, 300); }, 500);'), '#pathEditModal'],
  ['flow-send', new Function('(' + docScene('statement', 'run') + ')(); const id = String(pick(adminAll.find(y => y.kind === "statement").row, AD.id)); setTimeout(() => { ckdRow("statement", id)["وضعیت رسیدگی"] = "تأیید داخلی"; stoOpen("statement¦" + id); setTimeout(() => document.querySelectorAll("#stoModal [data-stop]").forEach((b, i) => { if(i < 2) document.querySelectorAll("#stoModal [data-stop]")[i].click(); }), 200); }, 500);'), '#stoModal'],
  ['doc-contract', docScene('contract', 'run'), '#ctProfModal'],
  ['doc-contract-pay', docScene('contract', 'run', 'pay'), '#ctProfModal'],
  ['doc-drawing', docScene('design', 'run'), '#ctProfModal'],
  ['doc-drawing-rev', docScene('design', 'run', 'rev'), '#ctProfModal'],
  ['doc-letter', docScene('letter', 'run'), '#ctProfModal'],
  ['doc-minute', docScene('minute', 'run'), '#ctProfModal'],
  ['contract', () => { switchTab('admin'); admSetCat('contract'); }],
  ['design', () => { switchTab('admin'); admSetCat('design'); }],
  ['minute', () => { switchTab('admin'); admSetCat('minute'); }],
  ['reports', () => { switchTab('view'); const x = document.getElementById('loadBtn'); x && x.click(); }],
  ['rep-week', async () => { switchTab('view'); if(rangeMode !== 'week') document.querySelector('#rangeCaps [data-range="week"]').click(); else loadReports(); for(let i = 0; i < 60 && !document.querySelector('.rrp #rrpK'); i++) await new Promise(r => setTimeout(r, 100)); }, '.rrp'],
  ['rep-month', async () => { switchTab('view'); if(rangeMode !== 'month') document.querySelector('#rangeCaps [data-range="month"]').click(); else loadReports(); for(let i = 0; i < 60 && !document.querySelector('.rrp #rrpK'); i++) await new Promise(r => setTimeout(r, 100)); }, '.rrp'],
  ['desk', () => { switchTab('tasks'); wsSet(''); }],
  ['desk-hot', () => { switchTab('tasks'); wsSet(''); window.hubPick && hubPick('desk', 'fld'); }],
  ['docs-start', () => { document.getElementById('tabAdmin').click(); }],
  ['rep-start', () => { document.getElementById('tabView').click(); window.hubPick && setTimeout(() => hubPick('rep', 'rfn'), 300); }],
  ['tasks', () => { switchTab('tasks'); wsSet('tasks'); }],
  ['wrk', () => { switchTab('tasks'); wsSet('wrk'); }],
  ['people', () => { switchTab('tasks'); wsSet('ctr'); }],
  /* تطبیق و اصلاح داده‌ها (یک‌جا)، افزودن عضو و تنظیمات پروژه */
  ['issues', () => { window.issOpen(''); }, '#regM .rv-g'],
  ['issue-new', () => { window.issOpen('').then(() => document.querySelector('[data-issadd]').click()); }, '#issN .iss-new'],
  ['progress-start', () => { switchTab('tasks'); wsSet('pgp'); }, '#pgArea .pgk-c'],
  ['progress', () => { [['بتن‌ریزی', 100], ['کاشی‌کاری سرویس‌ها و مشاعات', 35], ['لوله‌کشی', 0]].forEach(([s, p]) => spFloors().slice(0, 6).forEach((f, i) => pg.v.set(pgKey(s, f.key, ''), {p: Math.max(0, p - i * 9), d: '1405/08/12', by: 'مهندس علی‌رضا محمدی‌نژاد'}))); switchTab('tasks'); wsSet('pgp'); }, '#pgArea .pgw'],
  ['progress-one', () => pgGo('بتن‌ریزی'), '#pgArea .pgw'],
  ['progress-cell', () => pgCell('بتن‌ریزی', spFloors()[0].key), '#pgM .pgm'],
  ['projects', () => { document.getElementById('pgM') && document.getElementById('pgM').remove(); pfOpen(); }, '#pfM .pfw'],
  ['meetings', () => { regOpen('mtg'); }, '#regM .rv-g'],
  ['meeting', () => { regOpen('mtg').then(() => { document.querySelector('#regM [data-rgnew]').click(); document.querySelector('#regM .a-mAtt').value = 'مهندس علی‌رضا محمدی‌نژاد، شرکت ساختمانی پارس'; document.querySelector('#regM [data-rgsave]').click(); }); }, '#regM .rv-pg'],
  ['hub-match', () => { window.dcOpen('names'); }, '.phb-m'],
  ['hub-loc', () => { window.dcOpen('loc'); }, '.phb-m'],
  ['hub-disc', () => { window.dcOpen('disc'); }, '.phb-m'],
  /* دفترها: فهرست با نمودار، برگهٔ یک مورد، فرم و پرسش کوتاه (داده: registers-seed.js) */
  ['reg-rsk', () => { switchTab('tasks'); wsSet('rsk'); }, '#regM .rv-v'],
  ['reg-cc', () => { switchTab('tasks'); wsSet('cc'); }, '#regM .rv-v'],
  ['reg-smt', () => { switchTab('tasks'); wsSet('smt'); }, '#regM .rv-g'],
  ['reg-con', () => { switchTab('tasks'); wsSet('con'); }, '#regM .rv-g'],
  ['reg-tmp', () => { regOpen('tmp').then(() => { document.querySelector('#regM .rv-v').open = true; }); }, '#regM .rv-v'],
  ['reg-tmp-one', () => { regOpen('tmp').then(() => document.querySelector('#regM .rg-row').click()); }, '#regM .rv-pg'],
  ['reg-tmp-form', () => { regOpen('tmp').then(() => document.querySelector('#regM [data-rgnew]').click()); }, '#regM .rg-form'],
  ['reg-kpi', () => { regOpen('kpi').then(() => document.querySelector('#regM .rg-row').click()); }, '#regM .rv-pg'],
  ['reg-mdr', () => { switchTab('tasks'); wsSet('mdr'); }, '#regM .rv-g'],
  ['reg-rcn', () => { regOpen('rcn'); }, '#regM .rv-g'],
  ['forecast', () => { fxPageWatch('fc'); fcOpen(); }, '#fcM .fc'],
  ['reg-one', () => { regOpen('ptw').then(() => document.querySelector('#regM .rg-row').click()); }, '#regM .rv-pg'],
  ['reg-form', () => { regOpen('rsk').then(() => document.querySelector('#regM [data-rgnew]').click()); }, '#regM .rg-form'],
  ['ask', () => { regOpen('ptw').then(() => { RG.open = regList('ptw').find(x => x.o.st === 'req').id; regPaint(); document.querySelector('#regM .rg-acts .go').click(); }); }, '#askM .ask'],
  ['member-add', () => { window.invHubOpen('new'); }, '#invHubM'],
  ['my-access', () => { window.myAccOpen('fin'); }, '#myaM'],
  ['ac-prj', () => { window.acOpen('prj'); }, '#acM'],
  /* نمای کلی، جست‌وجو و ابزارهای کنسول در جای محتوا */
  ['ac-ov', () => { window.acOpen('ov'); }, '#acM .ac-tds'],
  ['ac-find', () => { window.acOpen('ov'); const i = document.querySelector('#acM .ac-q input'); i.value = 'مهلت'; i.dispatchEvent(new Event('input', {bubbles: true})); }, '#acM.ac-qon'],
  ['ac-srv', () => { window.acOpen('sec'); acRun('sec', 'srv'); }, '#srvBox'],
  ['ac-users', () => { window.acOpen('ppl'); acRun('users'); }, '#profileModal .um2'],
  ...['month', 'week', 'team', 'list'].map(v => ['cal-' + v, new Function(`h3Open('kart', 'cal', 'تقویم من'); const go = n => { const b = document.querySelector('#genCal [data-tkcv="${v}"]'); if(b) b.click(); else if(n) setTimeout(() => go(n - 1), 100); }; go(100);`), '#genCal:has([data-tkcv="' + v + '"].on)']),
  ['settings', () => window.stgOpen('look'), '#stgModal [data-stgs="look"].on'],
  ['settings-me', () => window.stgOpen('me'), '#stgModal [data-stgs="me"].on'],
  ['ac-wcal', () => { window.acOpen('prj'); acRun('wcal'); setTimeout(() => document.querySelector('#wclModal [data-wcld="11/22"]').click(), 300); }, '#wclModal .wcl-d'],
  ['ac-font', () => { window.acOpen('prj'); acRun('font'); }, '#fntModal .fnt-r'],
  ['ac-rules', () => { window.acOpen('prj'); acRun('rules'); }, '#rulesM'],
  ['ac-ptyc', () => { window.acOpen('prj'); acRun('ptyc'); }, '#ptyM'],
  /* نقش‌های سامانه، نگهداری سایت، و تاریخچهٔ اطلاعات پروژه */
  ['ac-all', () => { window.acOpen('all'); setTimeout(() => { const b = document.querySelector('.sys-rl'); b && b.scrollIntoView({block: 'center'}); }, 300); }, '#acM'],
  ['maint', () => { window.maintOpen(); }, '#maintM'],
  ['errs', () => { window.errLogOpen(); }, '#errM'],
  ['pj-new1', () => { pjOpen('new'); setTimeout(() => { const d = pjSt.draft; d.name = 'برج باغ مینو'; d.op = {fl: true, mod: true}; pjPaint(); }, 300); }, '#pjBody .pjn-f[open]'],
  ['pj-new2', () => { pjOpen('new'); setTimeout(() => { const d = pjSt.draft; d.lead = 'watch'; d.pty = [{t: 'emp', n: 'شرکت سرمایه‌گذاری آفتاب', d: '', r: 'خانم مینا کاظمی'}, {t: 'cons', n: 'مهندسین مشاور طرح نو', d: 'نظارت عالیه', r: ''}, {t: 'sup', n: '', d: '', r: ''}]; pjSt.step = 2; pjPaint(); }, 300); }, '#pjBody .pjn-lead'],
  ['pj-new3', () => { pjOpen('new'); setTimeout(() => { const d = pjSt.draft; Object.assign(d, {name: 'برج باغ مینو', type: 'ساختمانی مسکونی', status: 'تجهیز کارگاه', city: 'تهران', lead: 'watch', pty: [{t: 'emp', n: 'شرکت سرمایه‌گذاری آفتاب', d: '', r: 'خانم مینا کاظمی'}, {t: 'cons', n: 'مهندسین مشاور طرح نو', d: 'نظارت عالیه', r: ''}]}); pjSt.step = 3; pjPaint(); }, 300); }, '#pjBody .pjn-rv'],
  ['pj-mem', () => { PJ.mem.push({pid: 'p1', name: 'خانم مینا کاظمی', role: 'نمایندهٔ کارفرما', level: 3, state: 'دعوت'}); pjOpen('mem', 'p1'); setTimeout(() => { pjSt.made = 'p1'; pjPaint(); }, 300); }, '#pjBody .pjn-ok'],
  ['pj-info', () => { pjOpen('info', PJ.cur); setTimeout(() => { const d = document.querySelector('.pj-log'); if(d) d.open = true; }, 400); }, '#pjBody'],
  /* فرم پرونده (مشخصات، تماس و بانکی، اسناد عمومی) و پروندهٔ تازه */
  ['ctc-names', () => { ctcOpen('تأسیسات نوین'); }, '#ctcModal'],
  ['ctc-contact', () => { ctcOpen('تأسیسات نوین'); setTimeout(() => { const b = document.querySelector('#ctcModal .ctx-nav [data-ctxjump="contact"]'); b && b.click(); }, 400); }, '#ctcModal'],
  ['ctc-gdocs', () => { ctcOpen('تأسیسات نوین'); setTimeout(() => { const b = document.querySelector('#ctcModal .ctx-nav [data-ctxjump="gdocs"]'); b && b.click(); }, 400); }, '#ctcModal'],
  ['ctc-skill', () => { ctcOpen('تأسیسات نوین'); setTimeout(() => fdkGo(document.querySelector('#ctcModal .fdk-e'), 'skill', true), 400); }, '#ctcModal'],
  ['ctc-cr', () => { ctcOpen('تأسیسات نوین'); setTimeout(() => fdkGo(document.querySelector('#ctcModal .fdk-e'), 'cr', true), 400); }, '#ctcModal'],
  ['ctc-docs', () => { ctcOpen('تأسیسات نوین'); setTimeout(() => fdkGo(document.querySelector('#ctcModal .fdk-e'), 'docs', true), 400); }, '#ctcModal'],
  ['ctc-pack', () => { ctcOpen('ابراهیم علی یاری'); setTimeout(() => { const b = document.querySelector('#ctcModal .fdk-e'); fdkGo(b, 'skill', true); const k = b.querySelector('[data-fdkpk="lf"]'); k && k.click(); }, 400); }, '#ctcModal'],
  ['ctc-new', () => { switchTab('tasks'); wsSet('ctr'); setTimeout(() => { const b = document.querySelector('[data-cdxnew="1"]'); b && b.click(); }, 700); }, '#ctcModal'],
  /* کنسول مدیریت و قابلیت‌های هر نفر */
  ['ac-docs', () => { window.acOpen('docs'); }, '#acM'],
  ['ac-acc', () => { window.accOpenAt({pos: 'سرپرست کارگاه'}); setTimeout(() => { const b = document.querySelector('[data-axsopen="tasks"]'); b && b.click(); }, 400); }, '#acM'],
  ['ac-sec', () => { window.accOpenAt({}); setTimeout(() => { const b = document.querySelector('[data-axstab="sec"]'); b && b.click(); }, 300); }, '#acM'],
  ['ac-ext', () => { window.accOpenAt({ext: 'emp'}); setTimeout(() => { const b = document.querySelector('[data-axpdt]'); b && b.click(); }, 300); }, '#acM'],
  ['ac-ppl', () => { window.accOpenAt({ppl: 1}); }, '#acM'],
  /* فضای خصوصی تیم: مدارک و اعضا (دادهٔ ساختگی) */
  ['team-docs', () => { const o = 'مهندسین مشاور طرح نو', me = activeUserName(), D = (id, t, st, n, pj) => ({id, co_space: o, project_id: pj || 'p1', title: t, number: n || '', discipline: 'معماری', doc_type: 'نقشه', revision: '0', status: st, engineer: me, link: '', date_fa: '1405/09/12', co_log: '{"L":[],"src":""}'});
    window.orgLoad({'سازمان': [o + '¦{"n":"' + o + '","t":"cons"}'], 'عضو سازمان': [o + '¦' + me + '¦سرپرست طراحی¦1', o + '¦آقای بهرام نیک‌پور¦طراح ارشد معماری¦0']});
    window.orgOpen(o, 'docs', '').then(() => { TM.D = [D('t1', 'پلان معماری طبقهٔ سوم', 'پیش‌نویس داخلی', 'RAR-AR-L03-DR-A-301'), D('t2', 'دیتیل تیپ دیوار خشک و اتصال به سقف کاذب', 'تأیید داخلی', 'DT-014', '*'), D('t3', 'نمای جنوبی', 'ارسال‌شده به پروژه')]; CD.f = 'all'; CD.open = 't2'; tmPaint(); }); }, '#orgM .org'],
  ['team-people', () => { const o = 'مهندسین مشاور طرح نو'; document.getElementById('orgM')?.remove(); window.orgLoad({'سازمان': [o + '¦{"n":"' + o + '","t":"cons"}'], 'عضو سازمان': [o + '¦' + activeUserName() + '¦سرپرست طراحی¦1', o + '¦آقای بهرام نیک‌پور¦طراح ارشد معماری¦0']}); window.orgOpen(o, 'team'); }, '#orgM .org'],
  /* ۶۴۳–بخش‌های مرکز پرونده‌ها */
  ['hub-list', () => { switchTab('tasks'); wsSet('ctr'); setTimeout(() => flhGo('list'), 700); }, '.phb-tbl'],
  ['hub-fin', () => { switchTab('tasks'); wsSet('ctr'); setTimeout(() => flhGo('fin'), 700); }, '.phb-tbl.fin'],
  ['hub-org', () => { switchTab('tasks'); wsSet('ctr'); setTimeout(() => { flhGo('org'); setTimeout(() => { const c = document.querySelector('.tms [data-tmpos]'); c && c.click(); }, 300); }, 700); }, '.tms-ed'],
  /* کارت پیمانکار: هر شش زبانه؛ کار و پیشرفت و عکس هم گذاشته می‌شود تا نوارها، جدول کارها و عکس سرصفحه سنجیده شوند */
  ['ctr-card', () => { [['بتن‌ریزی', 62, '1405/08/01', '1405/11/20'], ['کاشی‌کاری سرویس‌ها و مشاعات', 35, '1405/07/01', '1405/09/20'], ['لوله‌کشی', 100, '1405/05/01', '1405/07/20']].forEach(([s, v, b, e], i) => { const f = spFloors()[i].key; spw.m.set(pgKey(s, f, ''), {c: 'پیمانکار حسینی', b, e, q: '120', u: 'متر'}); pg.v.set(pgKey(s, f, ''), {p: v}); }); openContractorProfile('پیمانکار حسینی'); }, '#ctProfModal'],
  ['ctr-card-work', () => { [['بتن‌ریزی', 62, '1405/08/01', '1405/11/20'], ['کاشی‌کاری سرویس‌ها و مشاعات', 35, '1405/07/01', '1405/09/20'], ['لوله‌کشی', 100, '1405/05/01', '1405/07/20']].forEach(([s, v, b, e], i) => { const f = spFloors()[i].key; spw.m.set(pgKey(s, f, ''), {c: 'پیمانکار حسینی', b, e, q: '120', u: 'متر'}); pg.v.set(pgKey(s, f, ''), {p: v}); }); openContractorProfile('پیمانکار حسینی'); setTimeout(() => ckTab('work'), 900); }, '#ctProfModal'],
  ['ctr-card-fin', () => { openContractorProfile('پیمانکار حسینی'); setTimeout(() => ckTab('fin'), 900); }, '#ctProfModal'],
  ['ctr-card-docs', () => { openContractorProfile('پیمانکار حسینی'); setTimeout(() => ckTab('docs'), 900); }, '#ctProfModal'],
  ['ctr-card-men', () => { openContractorProfile('پیمانکار حسینی'); setTimeout(() => ckTab('men'), 900); }, '#ctProfModal'],
  ['ctr-card-log', () => { openContractorProfile('پیمانکار حسینی'); setTimeout(() => ckTab('log'), 900); }, '#ctProfModal'],
  /* کارت کارفرما در هر زبانه و هر مرحلهٔ پروژه، و کارت مشاور (نوع ثبت‌شده در پرونده؛ دادهٔ mock) */
  ...[['emp-card', ''], ['emp-card-ok', 'ok'], ['emp-card-fin', 'fin'], ['emp-card-docs', 'docs'], ['emp-card-men', 'men'], ['emp-card-log', 'log'], ['emp-card-start', '', 'طراحی تفصیلی و اجرایی (فاز ۲)'], ['emp-card-end', '', 'تحویل موقت']].map(([n, tab, st]) => [n, empScene(tab, st), '#ctProfModal']),
  ...[['cons-card', ''], ['cons-card-dwg', 'dwg'], ['cons-card-rfi', 'rfi'], ['cons-card-fin', 'fin'], ['cons-card-men', 'men'], ['cons-card-docs', 'docs'], ['cons-card-log', 'log'], ['cons-card-start', '', 'طراحی تفصیلی و اجرایی (فاز ۲)'], ['cons-card-end', '', 'تحویل موقت']].map(([n, tab, st]) => [n, consScene(tab, st), '#ctProfModal']),
  ...[['owner-card', ''], ['owner-pay', 'pay'], ['owner-sel', 'sel'], ['owner-req', 'req'], ['owner-docs', 'docs'], ['owner-log', 'log'], ['owner-near', '', 'near'], ['owner-done', '', 'done'], ['owner-many', '', 'many'], ['owner-many-pay', 'pay', 'many'], ['owner-new', '', 'new'], ['owner-share', '', 'share'], ['owner-bare-pay', 'pay', 'bare'], ['owner-bare-sel', 'sel', 'bare']].map(([n, tab, st]) => [n, ownScene(tab, st), '#ctProfModal']),
  ['owner-pick', ownScene('sel', '', `await ckcOpen(N, 'sel', 'own'); await new Promise(r => setTimeout(r, 900)); ckoSelOpen('c0');`), '#ckoS'],
  ['owner-mine', ownScene('', '', `sp.units.get('501').own = activeUserName(); return unMineOpen('501');`), '#unM'],
  /* کارت فعالیت (دک)، کارت پرسنل، کنسول مدیریت و چند بخش میز کار */
...[['deck', ''], ['deck-sel', 'const b = (k, i) => document.querySelectorAll(`#deckModal [data-ckq^="${k}"]`)[i || 0]; b("menu:f").click(); b("sel").click(); [0, 1, 2].forEach(i => b("go:", i).click())'], ['deck-item', 'document.querySelector(`#deckModal [data-ckq^="go:"]`).click()'], ['deck-filter', 'document.querySelector(`#deckModal [data-ckq="tab:oth"]`).click(); document.querySelector(`#deckModal [data-ckq="menu:f"]`).click()', '#deckModal [data-ckqm="f"]'], ['deck-done', 'document.querySelector(`#deckModal [data-ckq="tab:done"]`).click()'], ['deck-news', 'document.querySelector(`#deckModal [data-ckq="tab:b-mgr"]`).click()'], ['deck-people', 'document.querySelector(`#deckModal [data-ckq="tab:oth"]`).click()'], ['deck-full', 'document.querySelector(`#deckModal [data-ckq^="full"]`).click(); uprefSet("deskFull", 0)']]
    .map(([n, js, rt]) => [n, new Function('switchTab("tasks"); wsSet("tasks"); setTimeout(() => { openDeck(); }, 500); ' + (js ? 'setTimeout(() => { ' + js + ' }, 1100);' : '')), rt || '#deckModal']),
  ...[['person-card', ''], ['person-card-work', 'work'], ['person-card-cal', 'work', 'cal'], ['person-card-att', 'att'], ['person-card-rep', 'rep'], ['person-card-docs', 'docs'], ['person-card-log', 'log'], ['person-card-start', '', 'start'], ['person-card-end', '', 'end']].map(([n, tab, st]) => [n, persScene(tab, st), '#ctProfModal']),
  ...[['worker-card', ''], ['worker-card-work', 'work'], ['worker-card-fin', 'fin'], ['worker-card-docs', 'docs'], ['worker-card-log', 'log'], ['worker-card-start', '', 'start'], ['worker-card-end', '', 'end']].map(([n, tab, st]) => [n, wrkScene(tab, st), '#ctProfModal']),
  ['admin-console', () => { window.acOpen && acOpen(); }, '#acM'],
  ['hse', () => { switchTab('tasks'); wsSet('hse'); }],
  ['wh', () => { switchTab('tasks'); wsSet('wh'); }],
  ['qc', () => { switchTab('tasks'); wsSet('qc'); }],
  /* آرشیو (فهرست و کاشی) */
  ['archive', () => { try{ localStorage.setItem('siteLogM.arcView', 'list'); }catch(e){} switchTab('admin'); admSetCat('archive'); }, '#arcBody'],
  ['archive-grid', () => { switchTab('admin'); admSetCat('archive'); setTimeout(() => { const b = document.querySelector('#arcBody [data-arcv="grid"]'); b && b.click(); }, 500); }, '#arcBody'],
  ['forms', () => { window.arcOpenForm('fm1', 'forms'); }, '#arcBody'],
  ['transmittals', () => { window.arcOpenTab('trn'); }, '#arcBody'],
  ['trn-sec', () => { window.trnOpenSec(); }, '#trnBody'],
  ['new-doc', () => { switchTab('admin'); admSetCat('contract'); const x = document.createElement('button'); x.dataset.admquick = 'contract'; document.body.appendChild(x); x.click(); x.remove(); }, '.af'],
  ['leave', () => { h3Open('kart', 'leave', 'مرخصی'); }, '#lvHost'],
  ['approvals', () => { window.apvOpen(); }, '#apvM'],
  ['modules', () => { window.modOpen(); }, '#modM'],
  ['phase', () => { phAsk('design2'); }, '#phM'],
  ...[['floor-card', ''], ['floor-card-work', 'work'], ['floor-card-men', 'men'], ['floor-card-docs', 'docs'], ['floor-card-iss', 'iss'], ['floor-card-start', '', 'start'], ['floor-card-end', '', 'end'], ['unit-card', '', '', '501'], ['unit-card-work', 'work', '', '501'], ['unit-card-snag', 'snag', '', '501'], ['unit-card-log', 'log', '', '501'], ['unit-card-near', '', 'near', '501'], ['unit-card-done', '', 'done', '501']].map(([n, tab, st, u]) => [n, flrScene(tab, st, u), '#ctProfModal']),
  /* تحویل واحد: همهٔ واحدها، کارت یک واحد با درخواست مالک، و «واحد من» از چشم مالک */
  ['handover', () => regOpen('hov'), '#regM'],
  ['handover-unit', () => { const J = JSON.stringify; return Promise.all([['تحویل واحد', 'ho1¦' + J({no: 'HO-001', u: '1601', own: 'آقای رضایی (مالک)', date: '۱۴۰۵/۰۷/۱۲', war: '12', st: 'done', by: 'آقای کاوه رستمی', chk: {}, log: []})],
    ['ایراد تحویل', 'hs1¦' + J({u: '1601', t: 'رنگ دیوار پذیرایی کنار پنجره لکه دارد و باید از نو زده شود', cat: 'تأسیسات مکانیکی', ctr: 'شرکت نوین', st: 'open', d: '۱۴۰۵/۰۹/۲۰', due: '۱۴۰۵/۱۰/۰۵', af: 1, hot: 1, by: 'آقای کاوه رستمی'})],
    ['پیشنهاد اصلاح', 'hq1¦' + J({k: 'unit', id: '1601', t: 'واحد 1601', txt: 'شیر آشپزخانه چکه می‌کند و زیر کابینت خیس شده', by: 'آقای بهرام نیک‌پور', at: '2026-12-20T08:00:00Z', d: '۱۴۰۵/۰۹/۲۹', st: 'open', tel: '09121234567', cat: 'تأسیسات مکانیکی', hot: 1})]].map(x => kxListAdd(x[0], x[1]))).then(() => fxSnagOpen('1601')); }, '#ctProfModal'],
  ['my-unit', () => { ['1601', '1402'].forEach(u => sp.units.set(u, Object.assign({}, sp.units.get(u), {own: activeUserName(), area: '128.5', ty: 'دو خوابه', tp: 'A'}))); return unMineOpen('1601', 1); }, '#unM'],
  /* اعلان‌ها: سه زبانه، تنظیمات، و ردیفی که نوشتن پاسخ در آن باز است */
  ...[['notif', ''], ['notif-news', 'tab:news'], ['notif-pj', 'tab:pj'], ['notif-set', 'set:1'], ['notif-re', 're']].map(([n, k]) => [n, new Function('const K = ' + JSON.stringify(k) + ', t = tasksAll.find(r => !r.__adm), ti = pick(t, T.title), id = String(pick(t, T.id)), me = activeUserName(), mk = o => Object.assign({date_fa: todayShamsi(), created_at: new Date().toISOString(), to_name: me, item_id: id, title: ti, seen: false}, o);'
    + ' return supaFetch("nudges", {method: "POST", body: [mk({from_name: "آقای یزدانی", kind: "task", message: "بتن سقف ۷ را برای فردا صبح ساعت هفت رزرو کنم؟"}), mk({from_name: "آقای فرهادی", kind: "تکمیل", message: "این فعالیت تمام شد"}), mk({from_name: "آقای آرش صدری", kind: "ایمنی", item_id: "HSE-0042", title: "گزارش ایمنی", message: "شبه‌حادثه · شدید · طبقه ۷ · داربست البرز\\nتختهٔ جایگاه رها بود"})]})'
    + '.then(() => { invalidateNudges(); return loadNotif(true); }).then(() => { document.getElementById("bellBtn").click(); return new Promise(r => setTimeout(r, 700)); }).then(() => { const b = K === "re" ? [...document.querySelectorAll("#notifModal .nfx-bs button")].find(x => /نوشتن پاسخ/.test(x.textContent)) : K && document.querySelector(`#notifModal [data-nfx="${K}"]`); if(b) b.click(); });'), '#notifModal']),
  /* مدارک و مکاتبات: کنار صفحه، فهرست، یک ترنسمیتال، بررسی، انتخاب نوع، فرم نامه و ترنسمیتال */
  ...[['let-dock', "umOpenIb('in', '', {dock: 1})"], ['let-list', "umOpenIb('in', '')"], ['let-item', "umOpenIb('in', 'ibt1')"], ['let-rv', "umOpenIb('in', 'ibt1'), W(300).then(() => mdkRvOpen('ibt1'))"], ['let-kinds', "umOpenIb('new', '')"],
    ['let-form', "mdkOpenNew('letter', {to: 'آقای آرش صدری', cc: ['آقای فرهادی'], ti: 'درخواست نقشه‌های اجرایی لابی و راهرو طبقهٔ همکف', desc: MDK_TPL.letter[0][1]})"], ['let-trn', "mdkOpenNew('design', {ti: 'نقشه‌های معماری طبقهٔ سوم', docs: [{ti: 'پلان معماری طبقهٔ سوم', rev: '1'}]})"]
  ].map(([n, k]) => [n, new Function('const W = ms => new Promise(r => setTimeout(r, ms)); return Promise.resolve(ib.list.length ? 0 : window.ibFresh && ibFresh()).then(() => W(500)).then(() => { if(CHT.on) chtShut(); ' + k + '; return W(900); })'), '#cht']),
  /* پیام‌ها: کنار صفحه، صفحهٔ کامل، چه کسانی دیدند، حذف، انتخاب چند پیام، پس‌زمینه و فرم گروه */
  ...[['chat', ''], ['chat-list', 'list'], ['chat-page', 'page'], ['chat-who', 'who'], ['chat-del', 'del'], ['chat-sel', 'sel'], ['chat-bg', 'bg'], ['chat-info', 'inf'], ['chat-group', 'grp']].map(([n, k]) => [n, new Function('const K = ' + JSON.stringify(k) + ', me = activeUserName(), A = "آقای بهرام نیک‌پور", B = "آقای یزدانی", now = Date.now(), W = ms => new Promise(r => setTimeout(r, ms)), G = "گروه:gs1", mk = (f, h, m, to) => ({date_fa: todayShamsi(), created_at: new Date(now - h * 36e5).toISOString(), from_name: f, to_name: to || G, kind: "پیام", item_id: "", title: "", message: m, seen: false});'
    + ' return Promise.all([supaFetch("lists", {method: "POST", body: [{kind: "گروه گفت‌وگو", value: "gs1¦" + JSON.stringify({n: "هماهنگی نازک‌کاری طبقات سه تا هفت", m: [me, A, B], by: me, at: new Date().toISOString(), d: "کاشی، گچ و رنگ"})}]}), supaFetch("nudges", {method: "POST", body: [mk(A, 30, "کاشی سرویس‌های طبقهٔ ۳ فردا ساعت ۷ می‌رسد؛ لطفاً تا آن موقع کف تحویل شده باشد."), mk(B, 29, "تحویل شد."), mk(me, 3, "ممنون، رنگ راه‌پله را هم امروز شروع کنید."), mk(B, 1, "رنگ سفید مات یا نیم‌مات؟"), mk(A, 2, "صورت وضعیت را امروز تأیید می‌کنید؟", me)]})])'
    + '.then(() => { invalidateNudges(); return Promise.all([chatGroupsFetch(), fxPut("خواندهٔ گفت‌وگو", chatKey(A), {"g:gs1": Math.ceil(now / 1000).toString(36)})]); }).then(() => { if(CHT.on){ chtPickX(); chtSelSet(null); } return openMessages(K === "list" ? "" : G); }).then(() => W(300)).then(() => { if(K === "page" || K === "bg" || K === "inf") chtSize("page"); return W(700); })'
    + '.then(() => { const R = cmConvMsgs(G).filter(r => chtMine(r)), id = R.length && pick(R[R.length - 1], N.id); if(K === "who") chtWhoSaw(id); if(K === "del") chtDelAsk(R); if(K === "sel") chtSelSet(new Set(R.map(r => String(pick(r, N.id))))); if(K === "bg" || K === "inf"){ const Q = "#chtI [data-chtwpo]", o = document.querySelector(Q); if(!o) document.querySelector("[data-chtinf]").click(); if(K === "bg") return W(o ? 0 : 500).then(() => document.querySelector(Q).click()); } if(K === "grp") return grpOpen("gs1"); });'), k === 'grp' ? '#grpM' : k === 'who' || k === 'del' ? '#chtPk .bx' : k === 'bg' ? '.cht-p.wp' : k === 'inf' ? '#chtI' : '#cht']),
  /* پنجره‌های فیلتر، ترتیب و نمایش؛ یکی برای همهٔ فهرست‌ها (گوشی: ترتیب داخل برگهٔ فیلتر) */
  ...[['flt-doc', 'a:statement', 'uf'], ['flt-act', 'w:tasks', 'uf'], ['flt-hse', 'w:hse', 'uf'], ['flt-sort', 'a:contract', 'uo'], ['flt-view', 'a:statement', 'uv'], ['flt-view-qc', 'w:qc', 'uv']].map(([n, at, k]) => [n, new Function('const W = ms => new Promise(r => setTimeout(r, ms)), V = s => [...document.querySelectorAll(s)].find(x => x.getClientRects().length); cbShut(); frGo(' + JSON.stringify(at)
    + '); const go = i => W(300).then(() => i < 30 && !V(".uf-btn") ? go(i + 1) : W(600)); return go(0).then(() => { const b = V(".' + k + '-btn") || V(".uf-btn"); if(b) b.click(); return W(400); })'), '.cb-pop.in']),
  ['xl', () => { switchTab('admin'); admSetCat('statement'); window.xlOpen && xlOpen('doc:statement'); }, '#xlHubM'],
];
/* کنسول مدیریت تمام‌صفحه است و با عوض شدن بخش بسته نمی‌شود؛ پیش از هر صحنه بسته می‌شود تا صحنه‌های بعدی را نپوشاند */
const CLOSE = "{ if(window.__fbBack) window.__fbBack(); const m = document.getElementById('acM'); if(m) m.remove(); document.documentElement.classList.remove('ac-open'); }";
module.exports = SCENES.map(([n, f, ...r]) => [n, new Function(CLOSE + ' return (' + f + ')();'), ...r]);
