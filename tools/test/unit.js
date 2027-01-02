/* آزمون واحد توابع پایه (بی‌مرورگر): تاریخ، رقم، متن و جست‌وجوی سریع. هر تابع از خود فایل منبع خوانده می‌شود.
   node tools/test/unit.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), A = path.join(__dirname, '../../src/app/js/');
const read = f => fs.readFileSync(A + f, 'utf8'); let n = 0, bad = 0;
const eq = (name, got, want) => { n++; const g = JSON.stringify(got), w = JSON.stringify(want); if(g !== w){ bad++; console.log('✗ ' + name + ': ' + g + ' به‌جای ' + w); } };
(async () => { const lib = f => import('file://' + A + 'lib/' + f + '.mjs');
const {toFa, toEn, esc, num, noFa, nid} = await lib('text'), D = await lib('date'), {g2j, j2g, normDate, faDur} = D, HL = await lib('holidays'), {faHoliday} = HL, Y = await lib('money'), {pick, exact, setCell, cEndRaw} = await lib('row');
eq('toFa', toFa('12 آذر 1405'), '۱۲ آذر ۱۴۰۵'); eq('toFa عدد', toFa(0), '۰'); eq('toEn فارسی و عربی', toEn('۱۲۳٤٥٦'), '123456'); eq('toEn خالی', toEn(null), '');
eq('num', [num('۱۲ نفر'), num(''), num('الف')], [12, 0, 0]); eq('esc', esc('<b a="1">\'&'), '&lt;b a=&quot;1&quot;&gt;&#39;&amp;'); eq('esc خالی', esc(null), '');
/* نوروزهای شناخته‌شده و روز پیش از آن‌ها (۱۳۹۹ و ۱۴۰۳ کبیسه‌اند) */
[[[2020, 3, 20], [1399, 1, 1]], [[2021, 3, 20], [1399, 12, 30]], [[2021, 3, 21], [1400, 1, 1]], [[2024, 3, 20], [1403, 1, 1]], [[2025, 3, 20], [1403, 12, 30]], [[2025, 3, 21], [1404, 1, 1]], [[2026, 12, 22], [1405, 10, 1]]].forEach(([g, j]) => eq('g2j ' + g, Array.from(g2j(...g)), j));
eq('normDate', ['1405/1/2', '۱۴۰۵-۰۱-۰۲', '14050102', '2/1/1405'].map(normDate), Array(4).fill(normDate('1405/01/02'))); eq('normDate شکل', normDate('1405/1/2'), '۱۴۰۵/۰۱/۰۲'); eq('normDate نامعتبر', [normDate(''), normDate('سلام'), normDate('1405/1')], [null, null, null]);
eq('faDur', [faDur(1), faDur(44)], ['۱ روز', '۴۴ روز']);
/* pick: دقیق، نیم‌فاصله، خالی، تقریبی، ستون تازه */
const K = ['نام طرف', 'طرف'];
eq('pick دقیق', pick({'نام طرف': ' الف '}, K), 'الف'); eq('pick کلید دوم', pick({'نام طرف': '', 'طرف': 'ب'}, K), 'ب'); eq('pick فاصله', pick({'نام  طرف ': 'ج'}, K), 'ج'); eq('pick ستون خالی', pick({'نام طرف': '', 'نام طرف قرارداد': 'د'}, K), ''); eq('pick تقریبی', pick({'نام طرف قرارداد': 'د'}, K), 'د');
{ const r = {'شناسه': 1}; pick(r, K); r['طرف'] = 'ه'; eq('pick ستون تازه', pick(r, K), 'ه'); r['طرف'] = 'و'; eq('pick مقدار تازه', pick(r, K), 'و'); } eq('pick نامعتبر', [pick(null, K), pick({}, null)], ['', '']);
eq('exact تقریبی نمی‌کند', [exact({'تاریخ': 'الف'}, 'تاریخ پرداخت'), exact({'تاریخ  پرداخت': 'ب'}, 'تاریخ پرداخت')], ['', 'ب']);
{ const r = {'نام\u200c طرف': 1}; setCell(r, 'نام طرف', 2); eq('setCell همان ستون', r, {'نام\u200c طرف': 2}); setCell(r, 'نو', 3); eq('setCell ستون نو', r['نو'], 3); }
eq('cEndRaw فقط ستون خودش', [cEndRaw({'موعد اتمام': '1'}), cEndRaw({'تاریخ اتمام قرارداد': ' 2 '})], ['', '2']);
eq('noFa', [noFa('AB-12'), noFa('12'), noFa(null)], ['AB-12', '۱۲', '']); eq('nid یکتا', nid('a') !== nid('a'), true);
/* رفت و برگشت هر روز از ۱۳۵۰ تا ۱۴۵۰: دو تبدیل و شمار روزهای ماه با هم می‌خوانند */
{ let bad1 = 0, days = 0, prev = 0; for(let y = 1350; y <= 1450; y++) for(let m = 1; m <= 12; m++) for(let d = 1; d <= D.jMonthDays(y, m); d++){ const g = j2g(y, m, d), t = Date.UTC(g[0], g[1] - 1, g[2]) / 864e5; if(String(g2j(...g)) !== [y, m, d] + '' || (prev && t !== prev + 1)) bad1++; prev = t; days++; } eq('تقویم ۱۰۰ ساله', [bad1, days], [0, 36890]); }
eq('faParts شکل‌ها', ['۱۴۰۵/۰۶/۰۸', '1405-06-08', '2026-08-30', '14050608', '۸/۶/۱۴۰۵'].map(x => D.faParts(x)), Array(5).fill([1405, 6, 8])); eq('faParts نامعتبر', [D.faParts(''), D.faParts('سلام')], [null, null]);
{ const p = D.faParts('1405/06/08'); p[0] = 0; eq('faParts حافظه خراب نمی‌شود', D.faParts('1405/06/08')[0], 1405); }
eq('stampParts به وقت تهران', [D.stampFa('2026-08-29T21:00:00Z'), D.stampParts('2026-08-30 17:23:04').hh], ['۱۴۰۵/۰۶/۰۸', '17']); eq('stampParts خالی', [D.stampParts(''), D.stampFa('x')], [null, '']);
eq('faDate', [D.faDate('2026-08-30'), D.faDate('نامعلوم 1')], ['۱۴۰۵/۰۶/۰۸', 'نامعلوم ۱']); eq('dayKey و faDateOf', [D.dayKey('۱۴۰۵/۶/۸'), D.faDateOf('2026-08-30T08:00'), D.dayKey('')], ['1405/06/08', '1405/06/08', '']);
eq('faDiff', [D.faDiff('1404/12/29', '1405/01/01'), D.faDiff('1405/01/02', '1405/01/01'), D.faDiff('', '1405/01/01')], [1, -1, null]); eq('faAddDays', [D.faAddDays('1403/12/30', 1), D.faAddDays('1404/01/01', -1), D.faAddDays('?', 1)], ['۱۴۰۴/۰۱/۰۱', '۱۴۰۳/۱۲/۳۰', '?']);
eq('دیروز', [D.prevDay('1404/01/01'), D.faMinusDay('1404/01/01'), D.faMinusDay('x')], ['۱۴۰۳/۱۲/۳۰', '۱۴۰۳/۱۲/۳۰', '']); eq('امروز و دیروز', D.faDiff(D.yesterdayShamsi(), D.todayShamsi()), 1); eq('daysSince', D.daysSince(D.yesterdayShamsi()), 1);
eq('روز هفته', [D.faDateLong('1405/10/01'), D.isFridayFa('1405/10/04'), D.isFridayFa('1405/10/01')], ['سه‌شنبه ۱ دی ۱۴۰۵', true, false]);
eq('تعطیلات', [faHoliday(1405, 1, 1), faHoliday(1405, 11, 22), faHoliday(1405, 2, 5)], ['نوروز و عید فطر', 'پیروزی انقلاب اسلامی', '']);
  /* تعطیلی‌ها: همهٔ مناسبت‌های قمری سه سال، دقیقاً در روز تقویم رسمی */
  { const LUN = {1404: '1/2 1/11 1/12 2/4 3/16 3/24 4/14 4/15 5/23 5/31 6/2 6/10 6/19 9/3 10/13 10/27 11/15 12/20', 1405: '1/1 1/2 1/25 3/6 3/14 4/3 4/4 5/13 5/21 5/22 5/30 6/8 8/22 10/2 10/16 11/4 12/9 12/19 12/20', 1406: '1/14 2/27 3/4 3/24 3/25 5/3 5/11 5/12 5/20 5/29 8/12 9/21 10/5 10/23 11/29 12/8 12/9'}, SOL = '1/1 1/2 1/3 1/4 1/12 1/13 3/14 3/15 11/22 12/29';
    Object.keys(LUN).forEach(y => { const got = []; for(let m = 1; m <= 12; m++) HL.monthWork(+y, m).H.forEach(h => got.push(m + '/' + h.d)); eq('تعطیلی‌های رسمی ' + y, got.join(' '), Array.from(new Set((LUN[y] + ' ' + SOL).split(' '))).sort((a, b) => { const [p, q] = a.split('/'), [r, s] = b.split('/'); return p - r || q - s; }).join(' ')); }); }
  eq('دو مناسبت در یک روز', faHoliday(1405, 3, 14), 'رحلت امام خمینی و عید غدیر'); eq('سال بیرون از جدول هم حساب می‌شود', [HL.faHolSure(1406), HL.faHolSure(1408), !!HL.faHolBase(1408, 1, 12), HL.monthWork(1408, 3).off + HL.monthWork(1408, 2).off + HL.monthWork(1408, 4).off >= 3], [true, false, true, true]);
  eq('روز کاری ماه', (x => [x.n, x.fri, x.off, x.work])(HL.monthWork(1405, 10)), [30, 4, 2, 24]);
  { let E = {'1405/10/14': 'آلودگی هوا', '1405/10/16': 0}, on = true; HL.setHolidayHooks({edits: () => E, off: () => on});
    eq('تعطیلی اعلام‌شده و روز کاری‌شده', [HL.holidayAt('۱۴۰۵/۱۰/۱۴'), HL.holidayAt('1405/10/16'), HL.isOffFa('1405/10/14'), HL.isOffFa('1405/10/16'), HL.monthWork(1405, 10).work], ['آلودگی هوا', '', true, false, 24]);
    on = false; eq('قاعدهٔ خاموش: فقط جمعه', [HL.isOffFa('1405/10/14'), HL.isOffFa('1405/10/11')], [false, true]); HL.setHolidayHooks({edits: () => null, off: () => true}); }
eq('moneyNum', ['۱,۲۵۰,۰۰۰ ریال', '-5', 0, null, 'الف', 12.5].map(Y.moneyNum), [1250000, -5, 0, 0, 0, 12.5]); eq('money', [Y.money(15000), Y.moneyFa('0'), Y.moneyFa('1200'), Y.tomanOrDash(0), Y.tomanOrDash(10000)], ['۱,۵۰۰ تومان', '', '۱,۲۰۰', '—', '۱,۰۰۰']);
eq('arToman', [Y.arToman(25e9), Y.arToman(15e6), Y.arToman(0), Y.arMoneyHtml(2e9)], ['۲.۵ میلیارد', '۱.۵ میلیون', '۰', '۲<em>میلیارد</em>']); eq('moneyShort', [Y.moneyShort(0), Y.moneyShort(25e9)], [null, {v: '۲.۵', u: 'میلیارد'}]);
/* qsLive: فقط تکه‌هایی به مرورگر می‌رسند که ممکن است چیزی پیدا کنند */
{ let asked = null, rec = []; const el = c => ({getAttribute: () => c}), doc = {getElementById: i => i === 'here' ? {} : null, querySelectorAll: s => { if(s === '[class]') return [el('a b'), el('kid')]; asked = s; return ['x']; }}, q = {document: doc, window: {}, MutationObserver: class { observe(){} takeRecords(){ const r = rec; rec = []; return r; } }}; vm.createContext(q); vm.runInContext(read('core/qs-live.js') + '\nwindow.q = qsLive;', q);
  const ask = s => { asked = null; q.window.q(s); return asked; };
  eq('qsLive حذف نبوده‌ها', ask('.a, .zz, .kid'), '.a,.kid'); eq('qsLive هیچ', ask('.zz, #nope > .a'), null); eq('qsLive id', ask('#here > .a, .zz'), '#here > .a'); eq('qsLive :is و ویژگی', ask(':is(.zz, .yy) > i, [data-q=".zz, b"], .zz'), ':is(.zz, .yy) > i,[data-q=".zz, b"]'); eq('qsLive :not', ask('.a:not(.zz), .zz:not(.a)'), '.a:not(.zz)');
  rec = [{type: 'attributes', target: el('late')}, {type: 'childList', addedNodes: [Object.assign(el('zz'), {nodeType: 1})]}]; eq('qsLive کلاس تازه همان لحظه', ask('.late, .zz, .yy'), '.late,.zz'); }
/* supaBundle0: پاک شدن حافظهٔ سنگین وسط دریافت دادهٔ روز نباید بستهٔ بی‌اسناد بسازد */
/* نام‌ها */
const N = await lib('names'), DC = await lib('doc'), PY = await lib('payment'), DS = await lib('design'), RV = await lib('review'), {AD} = DC, T0 = D.todayShamsi();
eq('nameKey عنوان و حروف عربی', ['آقای مهندس علي فلاني', 'علی\u200cفلانی', 'علی فلانی'].map(N.nameKey), Array(3).fill('علیفلانی')); eq('normName', [N.normName('شركت الف'), N.normName('الف')], ['الف', 'الف']);
N.setAliases([{a: 'رضا قدیم', b: 'رضا نو'}]); eq('نام مستعار', [N.nameKey('آقای رضا قدیم') === N.nameKey('رضا نو'), N.normName('رضا قدیم') === N.normName('رضا نو'), N.canonicalName('رضا قدیم'), N.isAlias('رضا قدیم'), N.isAlias('رضا نو'), N.nameSim('رضا قدیم', 'رضا نو')], [true, true, 'رضا نو', true, false, 1]);
N.setAliases([]); eq('برداشتن نام مستعار حافظه‌ها را هم پاک می‌کند', [N.normName('رضا قدیم') === N.normName('رضا نو'), N.nameSim('رضا قدیم', 'رضا نو') < 1, N.canonicalName('رضا قدیم')], [false, true, 'رضا قدیم']); eq('nameSim', [N.nameSim('احمدی', 'ساختمانی احمدی') >= 0.92, N.nameSim('', 'الف')], [true, 0]);
/* کدینگ: شناخت نمونه کد، کد کوتاه، تراز و بررسی */
{ const C = await lib('coding'), ks = (s, T) => C.codeGuess(s, T).L.map(x => x.k || '=' + x.v).join(' ');
eq('نمونه کد ISO', ks('RAR-TNO-ZZ-03-DR-A-0104', {DSC: ['A', 'S'], TYP: ['DR'], Z: ['ZZ']}), 'P ORG Z LVL TYP DSC SH'); eq('نمونه کد با وضعیت و ویرایش', ks('RAR-TNO-ZZ-B1-M3-S-0104-S3-P02', {DSC: ['A', 'S']}), 'P ORG Z LVL TYP DSC SH SUIT REV');
eq('نمونه کد ساده', ks('prj.fl03.arc.dwg.012.02.r01', {}), 'P LVL DSC TYP SH L REV'); eq('جداکننده', C.codeGuess('A_B_001', {}).sep, '_'); eq('متن ثابت', ks('PRJ-HELLOWORLD-001', {}), 'P =HELLOWORLD SH'); eq('خالی', C.codeGuess('', {}).L, []);
{ const T = {ORG: ['TNO'], LVL: ['01'], DSC: ['A'], TYP: ['DR'], PH: ['1'], Z: ['ZZ']}, f = p => C.patFit(C.patRead('PRJ-TNO-ZZ-01-DR-A-0101', p, '-', {tab: T}), T); eq('الگوی قدیمی هم‌طول اشتباه خوانده نمی‌شود', [f('{P}-{ORG}-{Z}-{LVL}-{TYP}-{DSC}-{SH}'), f('{P}-{PH}-{ORG}-{LVL}-{DSC}-{TYP}-{SH}')], [6, -2]); }
eq('الگو از نمونه', C.codePattern([{k: 'P', v: 'X'}, {k: '', v: 'DOC'}, {k: 'SH', v: '1'}], '-'), '{P}-DOC-{SH}');
eq('کد کوتاه', [C.codeOfName('شرکت مهندسین مشاور طرح نو'), C.codeOfName('آرمان سازه'), C.codeOfName('بتن آماده تهران'), C.codeOfName('')].map(x => /^[A-Z]{3}$/.test(x) ? 3 : x), [3, 3, 3, '']); { const a = C.codeOfName('طرح نو'), b = C.codeOfName('طرح نو', [a]); eq('کد کوتاه تکراری نمی‌شود', [b !== a, b.length], [true, 3]); }
{ const f = C.levelStyle('03'), g = C.levelStyle('FL03'); eq('تراز دورقمی', [-2, 0, 7].map(n => C.levelCode(f, {n})).concat(C.levelCode(f, {roof: 1})), ['B2', '00', '07', 'RF']); eq('تراز FL', [-2, 0, 7].map(n => C.levelCode(g, {n})), ['BS02', 'GF', 'FL07']); eq('تراز بی‌شماره', C.levelStyle('ZZ'), null); }
{ const d = (id, code, sh, x) => Object.assign({id, code, P: sh ? {SH: sh, LVL: '03'} : null}, x), R = C.codeAudit([d(1, 'P-03-0001', '0001'), d(2, 'P-03-0002', '0002', {lvl: '04'}), d(3, 'p-03-0001', '0001'), d(4, 'P-03-0005', '0005', {rev0: 'r'}), d(5, 'P-03-0005', '0005', {rev0: 'r'}), d(6, 'قدیمی'), d(7, '')], '-');
  eq('بررسی کدها', [R.dup, R.lvl, R.out, R.none].map(L => L.map(x => x.id)).concat([R.gap, R.ok]), [[3], [2], [6], [7], [['P-03', [3, 4]]], 3]); } }
/* الگوی کد: بخش‌های چسبیده، خواندن کد موجود و شمارهٔ بعدی */
{ const C = await lib('coding'), p1 = '{P}-{DSC}-{TYP}{SH}', p2 = '{P}-ZZ-{CNO}.{STY}{NO}-{REV}';
eq('بخش‌های الگو', C.patParts(p2, '-').map(x => x.g + (x.k || x.v)), ['P', '-ZZ', '-CNO', '.STY', 'NO', '-REV']); eq('الگو رفت و برگشت', [p1, p2, '', 'DOC-{NO}'].map(p => C.patText(C.patParts(p, '-'))), [p1, p2, '', 'DOC-{NO}']);
eq('خواندن کد ساده', C.patRead('RAR-XX-03-0104', '{P}-{Z}-{LVL}-{SH}', '-', {na: 'XX'}), {LVL: '03', SH: '0104'}); eq('خواندن بخش چسبیده', C.patRead('RAR-A-104', p1, '-', {tab: {TYP: ['0', '1', '10']}}), {DSC: 'A', TYP: '10', SH: '4'}); eq('بخش چسبیده با جدول یک‌رقمی', C.patRead('RAR-A-104', p1, '-', {tab: {TYP: ['0', '1']}}), {DSC: 'A', TYP: '1', SH: '04'});
eq('کد بیرون از الگو', [C.patRead('نقشه ۱۲', p1, '-'), C.patRead('RAR-A-B04', p1, '-', {tab: {TYP: ['1']}}), C.patRead('P-CO-1', '{P}-DR-{SH}', '-')], [null, null, null]); eq('ساختمان نیامده', C.patRead('P-03', '{P}-{BLD}-{LVL}', '-', {skip: ['BLD']}), {LVL: '03'});
eq('شمارهٔ بعدی', [C.codeMax(['P-A-101', 'P-A-117', 'P-S-201', 'P-A-1x'], 'P-A-1'), C.codeMax(['P-A-0101-S3'], 'P-A-'), C.codeMax([], 'P-')], [17, 101, -1]); }
/* نقشهٔ اتوکد: پیدا کردن شیت‌ها و تکهٔ چرخیدهٔ صفحه */
{ const K = await import('file://' + path.join(__dirname, '../../lib/cad-open.js')), b = Buffer.from(require('./cad-seed.js')()), out = await K.readCad(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), R = K.cadSheets(out), km = L => L.map(x => Math.round(x / 1000));
  eq('شیت‌ها، بالا به پایین و چپ به راست', R.map(km), [[-0, 34, 42, 64], [-0, -0, 42, 30], [46, -0, 88, 30]]); eq('قاب همهٔ شیت‌ها بی نقطهٔ پرت', km(K.cadView(out)), [-0, -0, 88, 64]);
  eq('نقشهٔ بی‌کادر یک صفحه است', K.cadSheets(Object.assign({}, out, {regions: []})).length, 1); eq('نقشهٔ خالی', K.cadSheets({}), [[0, 0, 1, 1]]);
  eq('تکهٔ چرخیده', [0, 90, 180, 270].map(r => K.cadTile(r, 10, 20, 30, 40, 1000, 700)), [[10, 20, 30, 40], [20, 660, 40, 30], [960, 640, 30, 40], [940, 10, 40, 30]]); }
/* اسناد و پرداخت */
eq('stageLogOf', [DC.stageLogOf({rvStageLog: '[{"to":"x"}]'}), DC.stageLogOf({stage_log: [1]}), DC.stageLogOf({rvStageLog: '{خراب'}), DC.stageLogOf(null)], [[{to: 'x'}], [1], [], []]);
{ const st = o => ({'مبلغ صورت وضعیت': '۱,۰۰۰', ...o}); eq('پرداخت', [PY.paidOf(st({'مبلغ پرداختی': '۴۰۰'})), PY.paidOf(st({'وضعیت پرداخت': 'پرداخت شده'})), PY.isPaid(st({'مبلغ پرداختی': '1000'})), PY.isPaid(st({'مبلغ پرداختی': '1000', 'تاریخ پرداخت': T0}))], [400, 1000, false, true]);
  const L = st({rvStageLog: [{type: 'pay', amount: 100, date: '1405/01/09'}, {type: 'pay', amount: '۲۰۰', date: '1405/01/10'}, {type: 'pay', amount: 0}]}); eq('قسط‌ها', [PY.payLogSum(L), PY.payLastDate(L)], [300, '1405/01/10']);
  const same = {'طرف قرارداد': 'الف', 'شماره قرارداد': '1', 'شماره صورت وضعیت': '۲'}, r0 = st({...same, 'مبلغ پرداختی': '300'}), r1 = st({...same, 'ویرایش صورت وضعیت': 'Rev 1'}), live = PY.liveStatements([r0, r1], x => x); eq('فقط آخرین نسخه می‌ماند و پرداخت به آن می‌رسد', [live.length, live[0] === r1, PY.paidOf(r1)], [1, true, 300]); eq('دو مبلغ متفاوت بی ویرایش حذف نمی‌شود', PY.liveStatements([st(same), {...same, 'مبلغ صورت وضعیت': 5}], x => x).length, 2); }
/* گردش بررسی */
eq('مسئولین تکراری', RV.reviewersOf({rvWho: 'الف|آقای الف|ب|'}), ['الف', 'ب']); eq('مرحله', [RV.effectiveReview({'وضعیت رسیدگی': 'رد داخلی', rvStageLog: [{to: 'رد داخلی', date: T0}]}), RV.effectiveReview({'وضعیت رسیدگی': 'رد داخلی', rvStageLog: [{to: 'رد داخلی', date: T0}, {type: 'rv-start', date: T0}]}), RV.effectiveReview({'نوع ابلاغ': 'در حال تنظیم'}), RV.effectiveReview({'نوع ابلاغ': '', 'وضعیت پرداخت': 'پرداخت شده'})], ['رد داخلی', 'بررسی داخلی', 'در حال تنظیم', 'پرداخت شده']);
{ const r = {'وضعیت رسیدگی': 'رد کارفرما', rvStageLog: [{to: 'رد داخلی', date: '1405/01/01', rj: {why: 'نقص'}}, {to: 'بررسی داخلی', date: '1405/01/04'}, {to: 'رد کارفرما', date: D.faAddDays(T0, -2)}]}, L = RV.rjListOf(r); eq('دفتر ردها', [L.length, L[0].fixDays, L[0].why, !!L[0].live, RV.rjOpenOf(r).days, RV.reviewStageDays(r)], [2, 3, 'نقص', false, 2, 2]); }
eq('بازهٔ بررسی', [RV.reviewSpan('statement', {rvISent: '1405/01/01', rvCOk: '1405/01/11'}), RV.reviewSpan('statement', {rvISent: T0})], [{days: 10, closed: true}, {days: 0, closed: false}]); eq('اثر پرداخت', RV.stageSideValues('statement', {'مبلغ صورت وضعیت': '50', rvWho: 'الف'}, 'پرداخت شده'), {'نوع ابلاغ': 'برون‌سازمانی', 'وضعیت پرداخت': 'پرداخت شده', 'تاریخ پرداخت': T0, 'مبلغ پرداختی': '50', rvDone: 'الف'}); eq('اثر روی نامه', RV.stageSideValues('letter', {}, 'پرداخت شده'), {});
eq('پایان کار', [RV.admDoneState('design', {'وضعیت مدرک': 'تأیید شده'}).cls, RV.admDoneState('contract', {'وضعیت رسیدگی': 'بررسی کارفرما'}).cls, RV.admDoneState('letter', {'وضعیت ابلاغ': 'برون‌سازمانی'}).label, RV.admCancelled({'وضعیت مدرک': 'کنسل شده'})], ['ok', 'warn', 'ابلاغ شده', true]); eq('بند صورتجلسه', [RV.mnDone({'شرح بند': 'کار', 'انجام شده': 'false'}), RV.mnDone({'شرح بند': 'کار', 'انجام شده': true}), RV.mnDone({'شرح بند': ''})], [false, true, true]);
/* دسترسی سمت‌محور */
{ const X = await lib('access'), M = {a1: 'docs:1', a2: 'docs:2', a3: 'docs:3', b2: 'hse:2', z: 'base'}, C = X.secCaps(M, 'docs'), h = (...L) => k => L.includes(k);
  const P = [{n: 'مدیر', up: ''}, {n: 'دفتر فنی', up: 'مدیر'}, {n: 'دفتر فنی کارفرما', up: ''}, {n: 'کارشناس', up: 'دفتر فنی', mu: {hse: 'ایمنی'}}, {n: 'ایمنی', up: 'مدیر', mu: {docs: ''}}, {n: 'یتیم', up: 'نیست', mu: {docs: 'حذف‌شده'}}], ix = X.posIndex(P);
  eq('درجهٔ بخش', [h(), h('a1'), h('a1', 'a2', 'a3'), h('a1', 'a3')].map(f => X.secDegree(C, f)).map(o => [o.d, o.on, o.x]), [[0, 0, false], [1, 1, false], [3, 3, false], [1, 2, true]]);
  eq('بخش بی‌مشاهده', [X.secDegree(X.secCaps(M, 'hse'), h()).d, X.secDegree(X.secCaps(M, 'hse'), h('b2')).d, X.capSec(M, 'z'), X.capsUpTo(C, 2)], [0, 2, null, ['a1', 'a2']]);
  eq('بالادست', [X.secUp(ix, 'کارشناس', 'docs'), X.secUp(ix, 'کارشناس', 'hse'), X.secUp(ix, 'ایمنی', 'docs'), X.secUp(ix, 'یتیم', 'docs'), X.upChain(ix, 'کارشناس', 'hse')], ['دفتر فنی', 'ایمنی', '', '', ['ایمنی', 'مدیر']]);
  eq('پایین‌دست', [X.downMap(ix, 'docs').get('مدیر'), X.downMap(ix, 'hse').get('ایمنی'), X.downMap(ix, 'hse').get('دفتر فنی')], [['دفتر فنی', 'کارشناس'], ['کارشناس'], []]);
  eq('حلقه', [X.upLoops(ix, 'مدیر', 'کارشناس', 'docs'), X.upLoops(ix, 'دفتر فنی', 'کارشناس', 'hse'), X.upLoops(ix, 'مدیر', 'مدیر', ''), X.upLoops(ix, 'مدیر', '', '')], [true, false, true, false]);
  eq('بالادست جدای بخش', [X.secAbove(ix, 'ایمنی', 'کارشناس', 'hse'), X.secAbove(ix, 'مدیر', 'کارشناس', 'hse'), X.secAbove(ix, 'دفتر فنی', 'کارشناس', 'docs'), X.secAbove(ix, 'کارشناس', 'ایمنی', 'hse')], [true, true, false, false]);
  /* حلقهٔ خراب در داده برنامه را گیر نمی‌اندازد */
  const lp = X.posIndex([{n: 'الف', up: 'ب'}, {n: 'ب', up: 'الف'}]); eq('حلقه در داده', [X.upChain(lp, 'الف', ''), X.downMap(lp, '').get('الف'), X.secAbove(lp, 'ج', 'الف', 'docs')], [['ب'], ['ب'], false]);
  /* گرفتن دسترسی «دفتر فنی» نباید از سمت هم‌نامِ کارفرما چیزی کم یا به او چیزی اضافه کند */
  const R = {a1: ['دفتر فنی'], a2: ['فنی'], a3: []}, L = k => R[k];
  eq('برداشتن بی‌اثر جانبی', X.planLists(ix, 'دفتر فنی', 'docs', C, [], L), [['a1', ['دفتر فنی کارفرما']]]);
  const ms = X.posIndex(P.map(p => p.n === 'دفتر فنی' ? Object.assign({ms: ['docs']}, p) : p));
  eq('سمت تنظیم‌شده فقط با نام کامل', [X.roleHit(ms, 'دفتر فنی', ['فنی'], 'docs'), X.roleHit(ms, 'دفتر فنی کارفرما', ['دفتر فنی'], 'docs'), X.roleHit(ms, 'دفتر فنی کارفرما', ['دفتر فنی'], 'hse'), X.roleHit(ms, 'دفتر فنی', ['دفتر فنی'], 'docs')], ['', '', 'دفتر فنی', 'دفتر فنی']);
  eq('دادن درجه', X.planLists(ix, 'کارشناس', 'docs', C, ['a1', 'a2'], L), [['a1', ['دفتر فنی', 'کارشناس']], ['a2', ['فنی', 'کارشناس']]]); }
/* فعالیت */
{ const K = await lib('task'), t = (id, st, x) => Object.assign({'شناسه': id}, st ? {[st]: '۱'} : {}, x), D = 'انجام شده', G = 'در حال اجرا';
  eq('وضعیت', [t(1, D), t(1, G), t(1, 'انجام نشده'), t(1), {'انجام شده': 'بله', 'در حال اجرا': 1}].map(r => K.taskStatus(r).cls), ['done', 'doing', 'todo', 'none', 'done']);
  eq('بله/خیر', ['1', '۱', true, 'YES', ' بله ', 0, '', null, 'خیر'].map(K.isOne), [true, true, true, true, true, false, false, false, false]);
  eq('نوع مانع', [K.blockersOf({'نوع مانع': 'طراحی | متریال|'}), K.blockersOf({})], [['طراحی', 'متریال'], []]);
  eq('پیش‌نیازها', [K.tkDepsOf({'پیش‌نیازها': '[{"id":5,"t":"XX","lag":"2"},{"t":"SS"}]'}), K.tkDepsOf({deps: 'خراب'}), K.tkDepsOf(null)], [[{id: '5', t: 'FS', lag: 2}], [], []]);
  const all = {a: t('a', D, {'تاریخ تکمیل': '1405/01/30'}), b: t('b', '', {'موعد اتمام': '۱۴۰۵/۰۲/۰۱', 'تاریخ ابلاغ': '1405/01/10'})}, f = id => all[id], S = (me, id, ty, lag) => { const x = K.tkDepState(me, {id, t: ty, lag: lag || 0}, f); return [x.ok, x.earliest, x.ready]; };
  eq('وضعیت پیش‌نیاز', [S(t('x', G), 'a', 'FS', 3), S(t('x', G), 'b', 'FS'), S(t('x', G), 'b', 'SS'), S(t('x', G), 'b', 'FF'), S(t('x', D), 'b', 'FF'), S(t('x', D), 'b', 'SF'), S(t('x'), 'b', 'FS')],
    [[true, '۱۴۰۵/۰۲/۰۲', true], [false, '۱۴۰۵/۰۲/۰۱', false], [false, '۱۴۰۵/۰۱/۱۰', false], [true, '۱۴۰۵/۰۲/۰۱', false], [false, '۱۴۰۵/۰۲/۰۱', false], [false, '۱۴۰۵/۰۱/۱۰', false], [true, '۱۴۰۵/۰۲/۰۱', false]]);
  eq('پیش‌نیاز حذف‌شده', [K.tkDepState(t('x', G), {id: 'zz', t: 'FS'}, f).ok, K.tkDepState(t('x', G), {id: 'zz', t: 'FS'}, f).p], [true, null]);
  const g = {1: {deps: [{id: '2'}]}, 2: {deps: [{id: '3'}]}, 3: {deps: [{id: '2'}]}}, h = id => g[id]; eq('حلقهٔ پیش‌نیاز', [K.tkHasCycle(3, [{id: '1'}], h), K.tkHasCycle(9, [{id: '1'}], h), K.tkHasCycle(1, [{id: '1'}], h)], [true, false, true]); }
/* طبقه و محل */
{ const F = await lib('floor'), fl = (key, label, units, x) => Object.assign({key, label, units: units || []}, x);
  F.setBuilding([fl('HELIPAD', 'هلی‌پد', [], {kind: 'roof'}), fl('MZ', 'طبقهٔ فنی', [], {kind: 'tech'}), fl('6', 'طبقهٔ ۶', ['601', '602']), fl('5', 'طبقهٔ ۵', ['501']), fl('4', 'طبقهٔ ۴'), fl('GF', 'همکف', [], {kind: 'gf'}), fl('B1', 'منفی ۱', [], {kind: 'park'}), fl('B2', 'منفی ۲', [], {kind: 'park'})]);
  eq('نما فقط طبقه‌های اصلی', F.FACADE_KEYS, ['MZ', '6', '5', '4']);
  eq('طبقه از متن محل', ['طبقه ۵', 'طبقۀ پنجم', 'ط۵', '۵ لابی', 'واحد ۵۰۱', '602', 'B2', 'منفی ۲', 'زیرزمین اول', 'لابی همکف', 'GF', 'اتاق ۲', '', 'پنت‌هاوس', 'طبقهٔ ۶ · راهرو', 'طبقهٔ ۵، طبقهٔ ۴ · راهرو'].map(F.floorKeysOf), [['5'], ['5'], ['5'], ['5'], ['5'], ['6'], ['B2'], ['B2'], ['B1'], ['GF'], ['GF'], [], [], ['6'], ['6'], ['5', '4']]);
  eq('چند طبقه', ['طبقه ۴ تا ۶', 'منفی ۲ تا منفی ۱', 'نمای شمالی', 'طبقهٔ ۴ · لابی؛ طبقهٔ ۶ · ۶۰۱'].map(F.floorKeysOf), [['4', '5', '6'], ['B1', 'B2'], ['MZ', '6', '5', '4'], ['4', '6']]);
  eq('متن خانهٔ طبقه', ['۴ تا ۶', '5، GF', 'همه', '', 'مریخ', '۴ و ۵'].map(F.taskFloorParse), [['4', '5', '6'], ['5', 'GF'], ['ALL'], [], null, ['4', '5']]);
  const r = (f, p) => ({'طبقه': f, 'موقعیت': p}); eq('طبقهٔ فعالیت', [F.taskFloorText(r('5', '')), F.taskFloorText(r('ALL', '')), F.taskFloorCell(r('ALL', '')), F.taskFloorCell(r('5,GF', '')), F.taskFloorText(r('', 'طبقه ۴'))], ['طبقهٔ ۵', 'چند طبقه', 'کل ساختمان', '5، GF', 'طبقهٔ ۴']);
  eq('محل تکراری', [F.taskPlaceText(r('5', 'طبقه ۵')), F.taskPlaceText(r('5', 'لابی'))], ['', 'لابی']);
  F.setFloorHooks({override: z => z === 'انباری' ? ['B2'] : null, canon: z => z === 'پاگرد' ? 'طبقه ۴' : z, pent: u => u === '501'}); eq('طبقهٔ دستی، نام اصلی و پنت‌هاوس', ['انباری', 'پاگرد', 'پنت‌هاوس'].map(F.floorKeysOf), [['B2'], ['4'], ['5']]);
  F.setBuilding([fl('V1:*', 'ویلا ۱ — کل', [], {blk: 'V1', kind: 'blk'}), fl('V1:2', 'ویلا ۱ · طبقهٔ ۲', [], {blk: 'V1'}), fl('V12:*', 'ویلا ۱۲ — کل', [], {blk: 'V12', kind: 'blk'}), fl('V12:2', 'ویلا ۱۲ · طبقهٔ ۲', [], {blk: 'V12'})], ['V1:*']); F.setFloorHooks({blocks: () => [{c: 'V1', n: 'ویلا ۱'}, {c: 'V12', n: 'ویلا ۱۲'}]});
  eq('چند بلوک', ['ویلا ۱۲ طبقه ۲', 'ویلا ۱', 'V12:2', 'v1:طبقه ۹'].map(F.floorKeysOf), [['V12:2'], ['V1:*'], ['V12:2'], ['V1:*']]); eq('نمای تعیین‌شده', F.FACADE_KEYS, ['V1:*']); }
/* موعد و هشدار اسناد */
{ const D = await lib('due'), dt = await lib('date'), ago = n => dt.faAddDays(dt.todayShamsi(), -n), R0 = {};
  D.setDueRules((k, d) => k in R0 ? R0[k] : d);
  const st = (rv, x, log) => Object.assign({'شناسه': '7', 'وضعیت رسیدگی': rv, 'مبلغ صورت وضعیت': '1000', rvStageLog: log || []}, x), at = (to, n) => st(to, {}, [{from: 'x', to, date: ago(n)}]);
  const lv = (k, r) => (D.admCardHot(k, r) ? 'hot' : D.admCardAlert(k, r) ? 'warm' : '');
  eq('در حال تنظیم: هشدار بعد از ۵، بحرانی بعد از ۱۵ روز', [5, 6, 15, 16].map(n => lv('statement', st('در حال تنظیم', {'تاریخ ارسال': ago(n)}))), ['', 'warm', 'warm', 'hot']);
  eq('موعد سند', [4, 3, 0, -1].map(n => lv('statement', st('', {'موعد اتمام': ago(-n)}))), ['', 'warm', 'warm', 'hot']);
  eq('مهلت مرحله', [3, 4, 7, 8].map(n => lv('statement', at('تأیید داخلی', n))), ['', 'warm', 'warm', 'hot']);
  eq('نزد کارفرما', [2, 3, 7, 8].map(n => lv('statement', at('بررسی کارفرما', n))), ['', 'warm', 'warm', 'hot']);
  eq('موعد تعیین‌شده جای مهلت مرحله را می‌گیرد', [9, 1, -1].map(n => lv('statement', st('تأیید داخلی', {}, [{to: 'تأیید داخلی', date: ago(20)}, {type: 'due', st: 'تأیید داخلی', due: ago(-n)}]))), ['', 'warm', 'hot']);
  eq('سند بسته هشدار ندارد', [lv('statement', st('پرداخت شده', {'تاریخ ارسال': ago(90)})), lv('statement', at('کنسل شده', 90)), lv('letter', {'شناسه': '1', 'وضعیت ابلاغ': 'برون‌سازمانی', 'موعد اتمام': ago(9)})], ['', '', '']);
  eq('قرارداد بی‌تاریخ پایان هم مهلت مرحله دارد', [2, 7, 8].map(n => lv('contract', at('بررسی کارفرما', n))), ['', 'warm', 'hot']);
  eq('موعد مرحله از مهلت استاندارد', (o => [o.src, o.left, o.st])(D.stageDueOf('statement', at('تأیید داخلی', 2))), ['sla', 5, 'تأیید داخلی']);
  eq('متن مانده', [-2, 0, 1, 3].map(D.dueLeftTxt), ['۲ روز گذشته', 'امروز', 'فردا', '۳ روز مانده']);
  Object.assign(R0, {bellWarnDays: 2, admHotDays: 4, 'sla.a.تأیید داخلی.q': true}); D.setDueRules((k, d) => k in R0 ? R0[k] : d);
  eq('قوانین تغییرکرده', [2, 3, 5].map(n => lv('statement', st('در حال تنظیم', {'تاریخ ارسال': ago(n)}))).concat(lv('statement', at('تأیید داخلی', 90))), ['', 'warm', 'hot', '']);
  D.setDueHooks({muted: id => id === '7'}); eq('هشدار بسته‌شده', lv('statement', st('', {'موعد اتمام': ago(9)})), ''); }
/* کارگری: این حساب‌ها مستقیم روی لیست حقوق اثر دارند */
{ const W = await lib('labor'), FR = '1405/08/01', SAT = '1405/08/02';   /* جمعه و شنبه */
  eq('ساعت نوشته‌شده', ['17', '730', '7.5', '7/30', '۸:۱۵', '24', '25', '8:70', 'الف', ''].map(W.wrkNormTime), ['17:00', '07:30', '07:30', '07:30', '08:15', '00:00', '', '', '', '']);
  eq('مدت و نوبت شب', [['08:00', '17:00'], ['20:00', '08:00'], ['08:00', '08:00'], ['', '17:00']].map(x => W.wrkHours(...x)), [9, 12, 24, null]);
  eq('کسر ناهار به اندازهٔ همپوشانی', [['08:00', '17:00'], ['08:00', '12:30'], ['13:00', '17:00'], ['20:00', '08:00']].map(x => W.wrkDayHours(...x)), [8, 4, 4, 12]);
  W.setLunch(12, 0); eq('بی‌ناهار', W.wrkDayHours('08:00', '17:00'), 9); W.setLunch(12, 1);
  eq('اضافه‌کاری دو بازه', [W.wrkOtH({t1: '17:00', t2: '19:00', t3: '21:00', t4: '23:30'}), W.wrkOtH({t3: '21:00', t4: '22:00'}), W.wrkOtH({})], [4.5, 1, null]);
  eq('ساعت پیش‌فرض', [W.wrkDefTimes(FR, {}), W.wrkDefTimes(SAT, {}), W.wrkDefTimes(SAT, {role: 'نگهبان شب'})], [['08:00', '13:00'], ['08:00', '17:00'], ['20:00', '08:00']]);
  eq('جمعه بی‌قاعده', W.wrkDayCount(FR, 4), 4); W.setLaborHooks({friFull: () => true}); eq('جمعه با قاعده', [W.wrkDayCount(FR, 4), W.wrkDayCount(FR, 0), W.wrkDayCount(SAT, 4)], [8, 0, 4]);
  eq('جمعهٔ بی‌ثبت تعطیل است', [[FR, 0], [FR, 1], [SAT, 0]].map(x => W.wrkCountsAt(...x)), [false, true, true]); W.setLaborHooks({friWork: () => true}); eq('جمعه روز کاری', W.wrkCountsAt(FR, 0), true);
  const w = {role: 'کارگر', pay: 100, ph: [{m: '1405/03', p: 200}, {m: '1405/08', p: 300}], periods: W.wrkNormPeriods([{from: '1405/06/01', to: '', role: 'بنا'}, {from: '1405/01/01', to: '1405/03/31'}])};
  eq('دورهٔ حضور', ['1404/12/29', '1405/01/01', '1405/03/31', '1405/04/01', '1405/06/01'].map(d => W.wrkOnDay(w, d)), [false, true, true, false, true]); eq('هنوز هست', W.wrkIsHere(w), true);
  eq('سمت هر دوره', ['1405/02/01', '1405/07/01'].map(d => W.wrkRole(w, d)), ['کارگر', 'بنا']);
  eq('دریافتی هر ماه', ['1405/02/31', '1405/03/01', '۱۴۰۵/۰۸/۰۱'].map(d => W.wrkPayAt(w, d)), [100, 200, 300]);
  eq('دستمزد', W.wrkWage(new Map([['1405/02/01', {st: 'ok', o: 0}], ['1405/02/02', {st: 'off', o: 0}], ['1405/03/01', {st: 'disc', o: 4.5}]]), d => W.wrkPayAt(w, d)), 400);
  const ib = '۱۲۰۱۲۰۰۰۰۰۰۰۰۰۰۰۰۰۰۰۰۰۰۰'; eq('شبا و بانک', [W.wfIbanOk(W.wfIban(ib)), W.wfBank(ib), W.wfIbanOk('IR12'), W.wfMonth('1405-8')], [true, 'ملت', false, '1405/08']); }
/* قرارداد: مبلغ، اتمام و جریمه مستقیم در کارت، هشدار و گزارش می‌آید */
{ const C = await lib('contract'), P = await lib('price'), T = await lib('statement'), D = await lib('date');
  const c = (id, no, add, amt, end) => ({'شناسه': id, id, 'شماره قرارداد': no, 'شماره الحاقیه': add, 'مبلغ قرارداد (ریال)': amt, 'مبلغ قرارداد': amt, 'تاریخ اتمام قرارداد': end}), ago = n => D.faAddDays(D.todayShamsi(), -n);
  const m = c(1, 'c - 12', '', '1,000,000,000', ago(40)), a1 = c(2, 'C-12', 'الحاقیهٔ ۱', '200,000,000', ago(10)), a2 = c(3, 'C-12', '2', '100,000,000', ''), solo = c(4, 'C-7', '', '500,000,000', D.faAddDays(D.todayShamsi(), 20)), L = [m, a1, a2, solo];
  C.setContractHooks({rows: () => L, live: () => L}); C.amdMeta.set('C-12#A2', {sign: -1});
  eq('کلید و شمارهٔ الحاقیه', [C.cctNoK(m), C.cctAddV(m), C.cctAddV(a1), C.cendKey(solo)], ['C-12', 0, 1, 'C-7']);
  eq('مبلغ با الحاقیهٔ کاهشی', C.ctTotalAmt(m), {base: 1e9, add: 1e8, total: 11e8, n: 2, last: 2, self: 0});
  eq('اتمام مؤثر', [C.cctEndOf(m).end === ago(10), C.cctEndOf(m).by], [true, 1]);
  const s = () => { const x = C.ctrEndState(m); return x && [x.over, x.rate, x.pen, x.level]; };
  eq('جریمه با نرخ پیش‌فرض', s(), [10, 11e5, 11e6, 'hot']); C.cendCfg.set('C-12', {rate: 5e6}); eq('نرخ قرارداد', s(), [10, 5e6, 5e7, 'hot']);
  C.amdMeta.set('C-12#A1', {rate: 7e6, advP: 0, adv: 3e8}); eq('نرخ الحاقیه مقدم است', s(), [10, 7e6, 7e7, 'hot']); eq('مؤثر پیش از الحاقیهٔ ۱', [C.amdEffOf('C-12', 1), C.amdEffOf('C-12').advP], [{}, 0]);
  C.cendCfg.set('C-12', {done: true}); eq('تکمیل‌شده جریمه ندارد', s().slice(2), [0, '']); eq('نزدیک اتمام', [C.ctrEndState(solo).left, C.ctrEndState(solo).level, C.ctrEndState(solo).pen], [20, 'warm', 0]);
  eq('ردیف مؤثر، آخرین الحاقیه', [C.ctEffRow(m) === a2, C.ctrEndState(a1), C.ctEffRow(solo) === solo], [true, null, true]);
  P.cbh.set('C-12', [{c: '1', n: 'دیوار', p: 100, q: 5}, {n: 'کف', p: ''}]); P.cbh.set('C-12#A2', [{c: '۱', n: 'دیوار', p: 150}, {c: '3', n: 'سقف', p: 70}]); C.amdMeta.set('C-12#A1', {adj: 10});
  eq('جدول بهای مؤثر', P.cbhEff('C-12').map(x => [x.p, x.src, x.was]), [[150, 2, 110], ['', 0, null], [70, 2, null]]); eq('پیش از الحاقیهٔ ۲', P.cbhBefore('C-12', 2).map(x => x.p), [110, '']);
  eq('تعدیل', [P.cbhAdjP('۱,۰۰۰', -5), P.cbhAdjP('', 5), P.cbhPct('۱۲٪')], [950, '', 12]);
  eq('خالص صورت وضعیت', T.sfCalc({cum: 1000, prev: 400, ret: 10, ded: [{a: 40}], adv: 300, advP: 30}), {period: 600, ret: 60, ded: 40, adv: 180, advBase: 600, used: 120, partMissing: false, advRem: 0, net: 320});
  eq('درصد استهلاک خودکار', [T.sfAdvRate(3e8, 11e8), T.sfAdvRate(3e8, 0), T.sfAdvRate(0, 5), T.sfAdvRate(3e8, {total: 11e8})], [27.27, 0, 0, 0]); eq('شمارهٔ صورت وضعیت', [T.sfNo('شماره ۷'), T.sfNo('')], [7, NaN]); }
/* اسناد طراحی */
{ const r = {revs: JSON.stringify([{rev: '0', date: '1405/01/01', log: [{st: 'دریافت', d: '1405/01/01'}, {st: 'نیاز به اصلاح', d: '1405/01/05'}]}, {rev: '1', date: '1405/01/12', log: [{st: 'دریافت', d: '1405/01/12'}, {st: 'تأیید شده', d: '1405/01/15'}]}])}, V = DS.dsRevsOf(r), t = DS.dsTimeSummary(V); eq('ویرایش‌ها', [DS.dsStOf(r), DS.dsTone(DS.dsStOf(r)), t.rv, t.gp, t.nG], ['تأیید شده', 'ok', 7, 7, 1]); eq('حذف ویرایش', DS.dsRevOpValues(r, 1, null)['وضعیت مدرک'], 'نیاز به اصلاح'); eq('آخرین ویرایش حذف نمی‌شود', DS.dsRevOp([V[0]], 0, null).length, 1); }
eq('ویرایش بعدی', ['0', '۹', 'A', 'R1', '', 'x'].map(DS.dsNextRev), ['1', '10', 'B', 'R2', '1', 'Y']);
/* زنجیرهٔ مصالح: خرید ← ورود ← رسید ← مصرف، و سررسید سرویس */
{ const M = await lib('materials'), it = {d: 'میلگرد 16', q: '۱۰', st: 'خریداری شد', log: []}, a = M.prReceive(it, 4, 'RC-0001', '1405/01/02', 'الف'), b = M.prReceive(a, 6, 'RC-0002', '1405/01/05', 'الف');
  eq('رسید ناقص قلم را باز نگه می‌دارد', [a.st, a.rq, M.prLeft(a), b.st, M.prLeft(b), it.log.length], ['خریداری شد', 4, 6, 'تحویل انبار', 0, 0]); eq('قلم بی‌مقدار با اولین رسید بسته می‌شود', [M.prLeft({q: ''}), M.prReceive({q: ''}, 3, 'RC-1', '', '').st], [null, 'تحویل انبار']);
  const mr = (id, st, o) => ({id, o: Object.assign({st, item: 'سیمان', q: '100', u: 'کیسه', no: 'MR-00' + id, date: '1405/01/0' + id}, o)}), rc = (l, o) => Object.assign({t: 'in', date: '1405/01/09', lines: l}, o), items = [{c: 'IT-1', n: 'سیمان', u: 'کیسه'}, {c: 'IT-2', n: 'کابل ۲×۱٫۵', u: 'متر'}, {c: 'IT-3', n: 'دریل', u: 'عدد', g: 'ابزار'}];
  eq('آمادهٔ رسید', [mr(1, 'acc'), mr(1, 'in'), mr(1, 'in', {insp: 1}), mr(1, 'wh')].map(x => M.mrcReady(x, [])), [true, true, false, false]);
  eq('رسید خورده: پیوند تازه و شمارهٔ قدیمی', [M.mrcReady(mr(1, 'acc'), [rc([{c: 'IT-1', q: 100, mr: 1}])]), M.mrcReady(mr(1, 'acc'), [rc([{c: 'IT-1', q: 100}], {note: 'از کنترل ورود MR-001 · بارنامه ۷'})]), M.mrcReady(mr(1, 'acc'), [rc([{c: 'IT-1', q: 100}], {note: 'از کنترل ورود MR-0011'})])], [false, false, true]);
  const use = (mrc, moves, saved, stk) => M.matUse({mrc, moves, items, saved: saved || [], stock: c => (stk || {})[c] || 0, key: (n, u) => n + '|' + (u || '')}).map(r => [r.g.it, r.g.rec, r.stk, r.use, r.w == null ? null : Math.round(r.w)]);
  eq('هر بار یک بار شمرده می‌شود', use([mr(1, 'wh'), mr(2, 'acc'), mr(3, 'rej')], [rc([{c: 'IT-1', q: 100, mr: 1}, {c: 'IT-2', q: 50}, {c: 'IT-3', q: 2}]), rc([{c: 'IT-1', q: 30}])], [{id: 'سیمان|کیسه', o: {th: '150'}}], {'IT-1': 60, 'IT-2': 20}), [['سیمان', 230, 60, 170, 13], ['کابل ۲×۱٫۵', 50, 20, 30, null]]);
  eq('دادهٔ قدیمی بی‌پیوند دو بار نمی‌آید', use([mr(1, 'wh')], [rc([{c: 'IT-1', q: 100}])]), [['سیمان', 100, 0, 100, null]]); eq('موجودی دستی مقدم است', use([mr(1, 'acc')], [], [{id: 'سیمان|کیسه', o: {stk: '0'}}], {'IT-1': 60})[0].slice(2, 4), [0, 100]);
  const td = D.todayShamsi(), sv = (tp, date, nx) => ({t: 'svc', tp, date, nx}); eq('سررسید سرویس', [M.svcNext([]), M.svcNext([sv('', '1404/01/01', '1404/02/01'), sv('سرویس دوره‌ای', '1404/02/01', '')]).due, M.svcNext([sv('بازرسی ایمنی', '1404/01/01', '1404/02/01')]).due, M.svcNext([sv('', td, D.faAddDays(td, 5))]).due, M.svcNext([sv('', td, D.faAddDays(td, 30))]).due], [{d: '', due: ''}, '', 'late', 'soon', '']); }
/* کد هزینه و نمرهٔ پیشنهادی */
eq('مبلغ منفی کوتاه می‌شود', (await lib('money')).arMoneyShort(-943e8), '-۹۴.۳ میلیارد');
{ const C = await lib('cost'), same = (a, b) => a.trim() === b.trim(), by = {com: new Map([['الف', 900], ['ب', 50]]), act: new Map([['الف', 300], ['الف ', 100]])}, r = (L, b) => C.costRows(L, b || by, same).map(x => [x.com, x.act, x.comA, x.actA]);
  eq('کد هزینه: خودکار از طرف کد', r([{ctr: 'الف', bud: '1000'}, {ctr: 'ب', bud: '۱۰'}, {ctr: '', bud: 5}, {ctr: 'ج'}]), [[900, 400, true, true], [50, 0, true, false], [0, 0, false, false], [0, 0, false, false]]);
  eq('کد هزینه: چند کد یک طرف دو بار شمرده نشود', r([{ctr: 'الف', bud: 200}, {ctr: 'الف', bud: 100}, {ctr: 'الف', bud: 50, com: '600'}]).map(x => x[0]), [200, 100, 600]); eq('کد هزینه: دستی مقدم، صفر هم عدد است', r([{ctr: 'الف', com: '0', act: '2000'}]), [[0, 2000, false, false]]); eq('کد هزینه: بی‌داده', r([{ctr: 'الف', bud: 1}], {}), [[0, 0, false, false]]);
  eq('نمرهٔ پیشنهادی', [C.scoreHint({}), C.scoreHint({insp: 4, pass: 4, ncr: 0, ont: 1, att: 1, hse: 0, sev: 0}), C.scoreHint({insp: 4, pass: 2, ncr: 2, att: .5, hse: 6, sev: 3}), C.scoreHint({ncr: 1})], [{q: null, t: null, s: null}, {q: 5, t: 5, s: 5}, {q: 2, t: 3, s: 1}, {q: 3, t: null, s: null}]); }
/* ایرادها و موانع: دیرکرد، ترتیب، شمارش و کد جریمه در کسورات */
{ const I = await lib('issues'), ago = d => d, x = (id, o) => Object.assign({id, k: 'a', st: 'open'}, o), L = [x(1, {date: 3}), x(2, {date: 9, st: 'fixed', due: 5}), x(3, {due: 2}), x(4, {hot: 1}), x(5, {date: 8, k: 'b'}), x(6, {due: -4, date: 1})];
  eq('ایراد: ترتیب', I.issSort(L, ago).map(y => y.id), [3, 4, 5, 1, 6, 2]); eq('ایراد: شمارش', I.issStats(L, ago), {n: 6, late: 1, fixed: 1, by: {a: 5, b: 1}}); eq('ایراد: علت تأخیر', ['متریال', 'پیمانکار', '', 'سایر'].map(I.issDelayCause), ['تأمین مصالح', 'پیمانکار', 'سایر', 'سایر']);
  eq('جریمهٔ کسرشده', [I.issUsed('HSE-0001', ['جریمهٔ ایمنی HSE-0001']), I.issUsed('HSE-0001', ['HSE-00011', '']), I.issUsed('', [''])], [true, false, false]); }
{ const X = await lib('text'); eq('ی و ک عربی', X.faFold('كريمي على'), 'کریمی علی'); eq('فاصلهٔ ویرایشی', [X.editDist('کریمی', 'کریمی'), X.editDist('', 'کر'), X.editDist('کریمی', 'کرمی'), X.editDist('سیمان', 'میلگرد', 2), X.editDist('سیمان', 'سیمن', 1)], [0, 2, 1, 3, 1]); }
{ const X = await lib('access'), C = [['a', 1], ['b', 2], ['c', 3], ['s', 4]], H = new Set(['a', 's']), h = k => H.has(k);
  eq('اجازهٔ جدا از درجه', [X.secDegree(C, h), X.secDegree(C, () => true).x, X.capsAt(C, 3, h), X.capsAt(C, 1, k => k === 'a'), X.capsAt(C, 0, h)], [{d: 1, on: 1, of: 3, x: false}, false, ['a', 'b', 'c', 's'], ['a'], []]); }
{ const {logChange: L} = await lib('change-log'), o = {n: 'الف', a: ['یک', 'دو'], hist: [{t: 1, w: 'x', c: []}]}, K = ['n', 'a', 's', ['f', p => (p.fl || []).length || '']];
  eq('تاریخچه: بی‌تغییر همان می‌ماند', L(o, {n: 'الف', a: 'یک، دو', s: ''}, K, 'من', 5), o.hist);
  eq('تاریخچه: خانه‌های عوض‌شده', L(o, {n: 'ب', a: ['یک'], fl: [1, 2]}, K, 'من', 5), [{t: 5, w: 'من', c: [['n', 'الف', 'ب'], ['a', 'یک، دو', 'یک'], ['f', '', '2']]}, o.hist[0]]);
  eq('تاریخچه: رکورد تازه و سقف', [L(null, {n: 'ب'}, K, 'من', 5), L({n: 'الف', hist: [1, 2, 3]}, {n: 'ب'}, K, 'من', 5, 3).length], [[{t: 5, w: 'من', c: []}], 3]);
  const z = 'ط'.repeat(80), [h] = L({n: z + '۱'}, {n: z + '۲'}, K, 'من', 5); eq('تاریخچه: متن بلند کوتاه می‌شود', [h.c.length, h.c[0][1].length], [1, 59]); }
{ const X = await lib('party'), M = {b1: 'base', d1: 'docs:1', d2: 'docs:2', d3: 'docs:3', a2: 'admin:2', a3: 'admin:3', t1: 'tasks:1', t2: 'tasks:2'}, K = Object.keys(M), MO = ['docs', 'admin', 'tasks'], R = k => X.partyRoleOf(k), caps = k => X.partyCaps(R(k), M, MO, K, ['b1']);
  eq('نقش طرف: اجازه‌ها', [caps('lead'), caps('partner'), caps('watch'), caps('min'), caps('std')], [['b1', 'd1', 'd2', 'd3', 'a2', 't1', 't2'], ['b1', 'd1', 'd2', 't1', 't2'], ['b1', 'd1', 't1'], ['b1', 'd1', 't1'], null]);
  const DEF = k => k.startsWith('coCaps') ? 'b1,d1' : k.startsWith('coScope') || k.startsWith('docVis') ? 'own' : k === 'docNew.letter.emp' ? '1' : '0', P = (k, sys) => X.partyPatch(R(k), 'emp', caps(k), ['letter', 'contract'], DEF, sys || (() => ''));
  eq('نقش پیش‌فرض همه را برمی‌دارد', Object.values(P('std')).every(v => v === null), true); eq('راهبر کل پروژه', [P('lead')['coScope.emp'], P('watch')['coScope.emp'], P('min')['coScope.emp']], ['all', 'all', null]);
  eq('پیش‌فرض صریح وقتی همهٔ پروژه‌ها چیز دیگری دارند', P('std', k => k === 'coScope.emp' ? 'all' : '')['coScope.emp'], 'own');
  const now = {}, set = o => { Object.keys(o).forEach(k => { if(o[k] == null) delete now[k]; else now[k] = o[k]; }); return X.partyMatch(k => now[k], DEF, r => P(r.k)); };
  eq('شناختن نقش', ['lead', 'partner', 'watch', 'min', 'std'].map(k => set(P(k))), ['lead', 'partner', 'watch', 'min', 'std']); eq('سفارشی', set({'docVis.contract.emp': 'none'}), ''); eq('اسناد محرمانه جدا از نقش', X.partyMatch(k => k === 'coCaps.emp' ? 'b1,d1,doc.secret' : '', DEF, r => P(r.k)), 'std'); eq('برگشت', set({'docVis.contract.emp': null}), 'std');
  eq('مقدار ذخیره', [X.ruleOrNull('own', 'own', ''), X.ruleOrNull('own', 'own', 'all'), X.ruleOrNull('all', 'own', ''), X.ruleOrNull(null, 'own', 'x')], [null, 'own', 'all', null]); }
const heavyRace = async () => { const B = read('core/bundle-sync.js'), i = B.indexOf('  async function supaBundle0('), j = B.indexOf('    const w0 = SUPA_W, phP'), head = B.slice(i, j);
  const run = async clear => { const q = {window: {}, Date, SUPA_W: 0, HEAVY_TTL: 1e6, heavyCache: {t: Date.now(), data: {admin: 'اسناد'}}, photosStart: async () => 0, photosApply(){}, fromSupa: (t, r) => r, supaFetch: async () => ({}), d3Fetch: async () => { if(clear) q.heavyCache = {t: 0, data: null}; return {rows: [], issues: [], machines: []}; }};
    vm.createContext(q); vm.runInContext(head + "return {admin: 'از نو'}; }", q); return (await q.supaBundle0('', '')).admin; };
  eq('بستهٔ روز از حافظه', await run(false), 'اسناد'); eq('پاک شدن حافظه وسط دریافت', await run(true), 'از نو');
  /* ذخیره وسط دریافت: نسخهٔ قدیمی کنار می‌رود و بسته از نو خوانده می‌شود؛ ذخیرهٔ پشت سر هم هم بی‌پایان نمی‌چرخد */
  const at = B.indexOf('    if((SUPA_W !== w0 || SUPA_P)'), re = B.slice(at, B.indexOf('\n', at)), big = async (saves, way) => { let n = 0; const q = {window: {}, Date, setTimeout, SUPA_W: 0, SUPA_P: 0, HEAVY_TTL: 1, heavyCache: {t: 0, data: null}, photosStart: async () => 0, b3Fetch: async () => { if(n++ < saves){ if(way){ q.SUPA_P = 1; setTimeout(() => { q.SUPA_P = 0; }, 20); } else q.SUPA_W++; } return q.SUPA_P && n > saves ? 'زود' : n; }};
    vm.createContext(q); vm.runInContext(head + 'const w0 = SUPA_W; const j = await b3Fetch();\n' + re + '\nreturn j; }', q); return q.supaBundle0('', ''); };
  eq('ذخیره وسط دریافت', [at > 0, await big(0), await big(1), await big(9)], [true, 1, 2, 4]); eq('ذخیرهٔ هنوز در راه: صبر، بعد از نو', await big(1, true), 2); };
/* ذخیرهٔ امن تنظیم‌ها (listsSwap) و ثبت یک‌پارچهٔ گزارش روزانه، با سروری که وسط کار خطا می‌دهد */
const safeSave = async () => { const D = read('core/database.js'), a = D.indexOf('  function listsQ('), z = D.indexOf('  async function supaFetch(path, opts){');
  const B = read('core/bundle-sync.js'), a2 = B.indexOf('  const RPT_T = '), z2 = B.indexOf('  // ثبت گزارش یا موارد اداری در Supabase');
  const st = {lists: [], activities: [], issues: [], machines: []}, log = []; let fail = () => false; const ls = {};
  const like = p => new RegExp('^' + p.split('').map(c => c === '*' ? '[^]*' : c === '_' ? '[^]' : c.replace(/[.+?^${}()|[\]\\]/, '\\$&')).join('') + '$');
  const q = {window: {}, Map, Set, Array, JSON, Promise, console, encodeURIComponent, pjHdrId: () => 'p1', localStorage: {getItem: k => k in ls ? ls[k] : null, setItem: (k, v) => { ls[k] = v; }, removeItem: k => { delete ls[k]; }},
    supaFetch: async (u, o) => { const m = (o && o.method) || 'GET', U = new URL('http://x/' + u), t = U.pathname.slice(1), P = U.searchParams; log.push(m + ' ' + t); if(u.length > 6000) throw new Error('414'); if(fail(m, t)) throw new Error('قطع');
      const ok = r => [...P].every(([k, v]) => ['select', 'order', 'limit', 'on_conflict'].includes(k) || (v.startsWith('eq.') ? r[k] === v.slice(3) : like(v.slice(5)).test(r[k])));
      if(m === 'GET') return st[t].filter(ok); if(m === 'DELETE'){ st[t] = st[t].filter(r => !ok(r)); return null; }
      o.body.forEach(b => { if(t !== 'lists' || !st.lists.some(r => r.kind === b.kind && r.value === b.value)) st[t].push(b); }); return null; }};
  q.supaFetchRaw = q.supaFetch; vm.createContext(q); vm.runInContext(D.slice(a, z) + B.slice(a2, z2) + 'Object.assign(window, {recSave, recDel, listsSwap, listsMove, rptInsert, rptHalf});', q); const W = q.window;
  const vals = k => st.lists.filter(r => r.kind === k).map(r => r.value), bad = async p => { try{ await p; return false; }catch(e){ return true; } };
  await W.recSave('ک', 'a_b', {n: 1}); await W.recSave('ک', 'aXb', {n: 2}); await W.recSave('ک', 'a_b', {n: 3}); eq('ذخیرهٔ رکورد به رکورد هم‌شکل دست نمی‌زند', vals('ک'), ['aXb¦{"n":2}', 'a_b¦{"n":3}']);
  fail = m => m === 'POST'; eq('ثبت نشد، قبلی می‌ماند', [await bad(W.recSave('ک', 'a_b', {n: 4})), vals('ک').length, vals('ک').includes('a_b¦{"n":3}')], [true, 2, true]);
  fail = m => m === 'DELETE'; eq('پاک نشد، بی‌صدا نمی‌ماند', await bad(W.recSave('ک', 'a_b', {n: 4})), true); fail = () => false; await W.recSave('ک', 'a_b', {n: 4}); eq('تکرار، نسخهٔ اضافه را جمع می‌کند', vals('ک'), ['aXb¦{"n":2}', 'a_b¦{"n":4}']);
  await Promise.all([1, 2, 3, 4].map(n => W.recSave('ک', 'هم', {n}))); eq('ذخیرهٔ پشت سر هم', vals('ک').filter(v => v.startsWith('هم')), ['هم¦{"n":4}']);
  const L = n => Array.from({length: 120}, (_, i) => ({c: String(i), n: 'ردیف بهای شمارهٔ ' + i, p: i === 60 ? n : i})); await W.recSave('ب', 'C1', L(1)); await W.recSave('ب', 'C2', L(1)); await W.recSave('ب', 'C1', L(2)); eq('رکورد خیلی بلند', vals('ب').map(v => v.slice(0, 2) + JSON.parse(v.slice(3))[60].p), ['C21', 'C12']);
  await W.recDel('ک', 'a_b'); await W.listsSwap('ک', null, ['x']); eq('جایگزینی همهٔ یک نوع', vals('ک'), ['x']); await W.listsMove('ک', 'x', 'y'); eq('جابه‌جایی یک ردیف', vals('ک'), ['y']);
  const S = id => ({activities: [{report_id: id}], issues: [{report_id: id}], machines: []}), cnt = () => [st.activities.length, st.issues.length, W.rptHalf().length];
  fail = (m, t) => m === 'POST' && t === 'issues'; eq('گزارش نیمه‌کاره برداشته می‌شود', [await bad(W.rptInsert('r1', S('r1'))), ...cnt()], [true, 0, 0, 0]);
  fail = (m, t) => t === 'issues' || m === 'DELETE'; await bad(W.rptInsert('r2', S('r2'))); eq('قطع کامل: شناسه می‌ماند', cnt(), [1, 0, 1]);
  fail = () => false; await W.rptInsert('r3', S('r3')); eq('ثبت دوباره تکراری نمی‌سازد', [...cnt(), st.activities[0].report_id], [1, 1, 0, 'r3']); };
{ const H = await lib('handover'), h = (date, war, st) => ({date, war, st});
  eq('ضمانت: ماه شمسی', [['۱۴۰۵/۰۷/۱۲', 12], ['۱۴۰۵/۰۶/۳۱', 1], ['۱۴۰۵/۱۱/۳۰', 1], ['۱۴۰۵/۱۲/۰۱', 0], ['بد', 3]].map(x => H.faAddMonths(...x)), ['۱۴۰۶/۰۷/۱۲', '۱۴۰۵/۰۷/۳۰', '۱۴۰۵/۱۲/' + toFa(D.jMonthDays(1405, 12)), '۱۴۰۵/۱۲/۰۱', '']);
  eq('ضمانت: روز مانده', [H.warrantyOf(h('۱۴۰۵/۰۷/۱۲', '۱۲'), '۱۴۰۶/۰۷/۱۰'), H.warrantyOf(h('۱۴۰۵/۰۷/۱۲', '1'), '۱۴۰۵/۰۸/۱۳').left, H.warrantyOf(h('۱۴۰۵/۰۷/۱۲', ''), '۱۴۰۵/۰۸/۱۳'), H.warrantyOf(h('', '12'), '۱۴۰۵/۰۸/۱۳'), H.warrantyOf(null, '۱۴۰۵/۰۸/۱۳')], [{to: '۱۴۰۶/۰۷/۱۲', left: 2}, -1, null, null, null]);
  eq('حال واحد', [H.unitStage({st: 'done'}, 2, 3), H.unitStage({st: 'draft'}, 1, 3), H.unitStage({st: 'draft'}, 0, 0), H.unitStage(null, 0, 2), H.unitStage(null, 0, 0)], ['done', 'snag', 'ready', 'ready', 'none']); }
{ const P = await lib('space-plan'), T = '۱۴۰۵/۰۷/۲۰', near = (a, b) => Math.abs(a - b) < .01, U = [['501', 145], ['502', 118], ['503', 132], ['504', 0]].map(([k, a]) => ({k, a})), C = [{k: 'راهرو', a: 40}, {k: 'لابی', a: 0}];
  const full = R => near(R.reduce((t, r) => t + r.w * r.h, 0) / 10000, 1), clash = R => R.some((a, i) => R.some((b, j) => j > i && a.x + a.w > b.x + .01 && b.x + b.w > a.x + .01 && a.y + a.h > b.y + .01 && b.y + b.h > a.y + .01)), out = R => R.some(r => r.x < -.01 || r.y < -.01 || r.x + r.w > 100.01 || r.y + r.h > 100.01);
  const L = [P.floorPlan(U, C, 860, 400), P.floorPlan(U, C, 358, 408), P.floorPlan([], U, 860, 400), P.floorPlan([], C, 860, 400), P.floorPlan(Array.from({length: 14}, (_, i) => ({k: 'u' + i, a: 60 + i * 9})), C, 860, 528)];
  eq('نقشهٔ طبقه: همه هستند، روی هم نیستند و جای خالی نمی‌ماند', L.map(R => [R.length, full(R), clash(R), out(R)]), [6, 6, 4, 2, 16].map(n => [n, true, false, false])); eq('نقشهٔ خالی', P.floorPlan([], [], 860, 400), []);
  const S = P.squarify([{k: 'a', a: 3}, {k: 'b', a: 1}], 0, 0, 400, 100); eq('سهم مساحت', S.map(r => [r.k, Math.round(r.w * r.h)]), [['a', 30000], ['b', 10000]]);
  eq('مساحت نامعلوم و خیلی کوچک', P.planArea([{k: 'a', a: 100}, {k: 'b', a: 0}, {k: 'c', a: 2}]).map(x => Math.round(x.a)), [100, 51, 31]);
  const lag = (b, e, p, t) => { const r = P.planLag([{b, e, p}], t || T); return r && [r.lag, r.left, r.soon]; };
  eq('عقب و جلو از برنامه', [lag('۱۴۰۵/۰۷/۱۰', '۱۴۰۵/۰۷/۳۰', 25), lag('۱۴۰۵/۰۷/۱۰', '۱۴۰۵/۰۷/۳۰', 50), lag('۱۴۰۵/۰۷/۱۰', '۱۴۰۵/۰۷/۳۰', 75), lag('۱۴۰۵/۰۶/۲۰', '۱۴۰۵/۰۷/۱۰', 90), lag('۱۴۰۵/۰۶/۲۰', '۱۴۰۵/۰۷/۱۰', 100), P.planLag([{b: '', e: '۱۴۰۵/۰۷/۱۰', p: 5}], T)], [[5, 30, 0], [0, 10, 0], [-5, 3, 0], [10, 3, 0], [0, null, 0], null]); eq('روز تا شروع', lag('۱۴۰۵/۰۷/۲۵', '۱۴۰۵/۰۸/۱۰', 0)[2], 5);
  eq('مرحلهٔ طبقه', [{p: 0}, {p: 0, men: 3}, {p: 40}, {p: 99}, {p: 60, units: 4, done: 2}, {p: null, units: 4, done: 0}].map(P.floorStage), ['start', 'run', 'run', 'end', 'end', 'start']);
  eq('مرحلهٔ واحد', [P.unitCardStage('none', 40), P.unitCardStage('snag', 40), P.unitCardStage('snag', 85), P.unitCardStage('ready', 20, {}), P.unitCardStage('done', 20), P.unitCardStage('none', null), P.unitCardStage('snag', null)], ['run', 'run', 'near', 'near', 'done', 'run', 'near']);
  const R = [{p: 60, b: 80, pt: {'حمام': null, 'پذیرایی': 100}}, {p: 20}]; eq('درصد هر فضا', [P.roomPct('پذیرایی', R), P.roomPct('حمام', R), P.roomPct('خواب', R), P.roomPct('خواب', [])], [{p: 60, own: true}, {p: 20, own: false}, {p: 50, own: false}, {p: null, own: false}]);
  eq('درصد واحد از فضاها', [P.roomsAvg(['آ', 'ب', 'پ'], {'آ': 100, 'ب': null}, 40), P.roomsAvg(['آ'], {'آ': null}, 40), P.roomsAvg([], {}, 40)], [70, 40, 40]); }
{ const F = await lib('forecast'), t = '۱۴۰۵/۰۷/۰۱', H = [['۱۴۰۵/۰۵/۰۱', 10], ['۱۴۰۵/۰۶/۱۲', 20], ['۱۴۰۵/۰۶/۲۸', 29]].map(([d, p]) => ({d, p})), r = F.forecastTime({t, s: '۱۴۰۵/۰۱/۰۱', e: '۱۴۰۶/۰۱/۰۱', p: 30, H});
  eq('پیش‌بینی: سرعت از ثبت دست‌کم دو هفته پیش', [r.days, +r.rate.toFixed(2), r.left, r.fin, r.late > 0, Math.round(r.plan)], [20, .5, 140, D.normDate(D.faAddDays(t, 140)), false, 51]);
  const f = o => F.forecastTime(Object.assign({t, s: '', e: '', p: 0, H: []}, o)); eq('پیش‌بینی: بی‌داده و پایان‌یافته', [f({}).fin, f({p: 20}).fin, f({p: 100}).left, f({p: 20, H: [{d: '۱۴۰۵/۰۶/۰۱', p: 20}]}).stuck, f({e: '۱۴۰۵/۰۶/۰۱', p: 50}).need], ['', '', 0, true, null]);
  eq('پیش‌بینی: هزینه', [F.forecastCost(50, 25, 150), F.forecastCost(50, 3, 150), F.forecastCost(0, 50, 150)], [{eac: 200, over: 50}, {eac: null, over: null}, {eac: null, over: null}]);
  const K = o => F.kpiScore(Object.assign({days: 10, n: 20, open: 0, late: 0, insp: 0, pass: 0, ncr: 0, hse: null, blk: 0}, o)); eq('امتیاز پیمانکار: بخش بی‌داده کنار می‌رود', [K({}).sc, K({days: 20}).sc, K({days: 20, open: 4, late: 4}).sc, K({days: 20, insp: 4, pass: 2}).sc, K({days: 20, hse: 2, sev: 1}).sc, K({days: 20, blk: 9}).sc], [63, 100, 57, 83, 89, 75]);
  eq('امتیاز همیشه میان ۰ و ۱۰۰', [K({days: 0, open: 2, late: 5, insp: 1, pass: 0, ncr: 9, hse: 20, sev: 9, blk: 20}).sc, K({days: 40}).sc], [0, 100]); }
{ const R = await lib('doc-route'), d = n => '۱۴۰۵/۰۹/' + String(n).padStart(2, '0').replace(/\d/g, c => '۰۱۲۳۴۵۶۷۸۹'[c]), f = L => L.map(x => [x.k, x.st, x.days]), run = o => R.docRoute(Object.assign({kind: 'statement', today: d(30), lim: {i: 4, c: 7, pay: 30}}, o));
  const P = [{k: 'n', d: d(1)}, {k: 'i', d: d(2)}, {k: 'i', rej: true, d: d(6), why: 'متره'}, {k: 'i', d: d(10)}, {k: 'c', d: d(15)}], a = run({pts: P});
  eq('مسیر سند: برگشت، اصلاح و دور دوم', f(a), [['n', 'start', null], ['i', 'rej', 4], ['td', 'ok', 4], ['i', 'ok', 5], ['c', 'now', 15], ['pay', 'next', null]]); eq('دلیل برگشت و روز دیر', [a[1].note, a.map(R.routeLate)], ['متره', [0, 0, 0, 1, 8, 0]]);
  eq('مسیر سند: تأیید و پرداخت', [f(run({pts: P.concat({k: 'ok', d: d(20)})})).pop(), f(run({pts: P.concat({k: 'ok', d: d(20)}, {k: 'pay', d: d(24)}), finished: true})).pop(), f(run({kind: 'contract', pts: P.concat({k: 'ok', d: d(20)}), finished: true})).pop()], [['pay', 'now', 10], ['pay', 'ok', 4], ['ok', 'ok', null]]);
  eq('مسیر سند: مهلت دستی و پیش رو', [run({pts: P.slice(0, 2), due: {left: 3}})[1].lim, run({pts: P.slice(0, 2), withP: true}).slice(2).map(x => x.k)], [31, ['p', 'c', 'pay']]);
  const G = {today: d(30), lim: () => 7, final: s => /اصلاح|اجرا/.test(s), bad: s => /اصلاح/.test(s), who: x => x.at || 'دفتر فنی', designer: 'طراح', gap: null}, s1 = [{st: 'دریافت', from: d(1), to: d(3), days: 2}, {st: 'نزد مشاور', at: 'مشاور', from: d(3), to: d(20), days: 17}, {st: 'نیاز به اصلاح', from: d(20), at: 'مشاور', note: 'تداخل'}];
  eq('مسیر نقشه: برگشت به طراح', f(R.drawingRoute(Object.assign({segs: s1}, G))), [['n', 'start', null], ['r', 'ok', 2], ['r', 'rej', 17], ['td', 'now', 10]]); eq('نقشهٔ بسته ردیف اصلاح ندارد', R.drawingRoute(Object.assign({segs: s1, closed: true}, G)).length, 3);
  eq('مجموع دورها: روزهای هم‌زمان یک بار شمرده می‌شود', [R.routeDays([{from: d(1), to: d(5), days: 4}, {from: d(5), to: d(9), days: 4}]), R.routeDays([{from: d(1), to: d(9), days: 8}, {from: d(3), to: d(6), days: 3}, {days: 2}]), R.routeDays([])], [8, 10, 0]);
  const rn = [{who: ['الف'], done: ['الف'], from: d(2), to: d(5)}, {who: ['ب'], done: [], from: d(5), step: 'مدیر', note: 'یادداشت'}], b = run({pts: P.slice(0, 2), rounds: rn, queue: ['پ']});
  eq('دورهای بررسی داخلی: کمانک، مجموع هر مرحله، صف تأیید و یادداشت', [R.routeBands(b), R.routeSum(b), b.filter(x => x.st === 'next').map(x => x.who), b[2].note], [[{at: 1, n: 2, k: 'i', days: 28}], [{k: 'i', n: 2, days: 28, late: 21, now: true}], ['پ', '', ''], 'یادداشت']);
  const w1 = run({pts: P.slice(0, 2), okAt: [{k: 'i', d: d(9)}], okNow: true}), w2 = run({pts: [P[0], P[1], P[4]], okAt: [{k: 'i', d: d(9)}]});
  eq('انتظار ارسال جزو بررسی حساب نمی‌شود', [w1.slice(1, 4).map(x => [x.k, x.days, x.st]), [w2[1].days, w2[1].wait, w2[2].days], R.routeSum(w2).map(x => [x.k, x.days])], [[['i', 7, 'ok'], ['w', 21, 'now'], ['c', null, 'next']], [7, 6, 15], [['i', 7], ['c', 15], ['w', 6]]]);
  eq('ارسال به بالادستی بعد از تأیید پیمانکار، برگشت حساب نمی‌شود', f(run({withP: true, pts: [{k: 'n', d: d(1)}, {k: 'i', d: d(2)}, {k: 'p', d: d(6)}, {k: 'i', d: d(10), up: true}]})).map(x => x.slice(0, 2)), [['n', 'start'], ['i', 'ok'], ['p', 'ok'], ['i', 'now'], ['c', 'next'], ['pay', 'next']]); }
{ const P = await lib('task-plan'), T = '۱۴۰۵/۰۷/۲۰', q = o => { const r = P.taskPace(o, T); return [r.fe, r.late, r.behind]; };
  eq('سرعت کار: نصف کار در ده روز، پایان ده روز دیگر', q({b: '۱۴۰۵/۰۷/۱۰', e: '۱۴۰۵/۰۷/۲۶', p: 50}), ['۱۴۰۵/۰۷/۳۰', 4, 2]);
  eq('سرعت کار: جلوتر، تازه شروع، بی‌موعد، گذشته از موعد', [q({b: '۱۴۰۵/۰۷/۱۰', e: '۱۴۰۵/۰۷/۳۰', p: 80}), q({b: '۱۴۰۵/۰۷/۱۹', e: '۱۴۰۵/۰۷/۲۹', p: 5}), q({b: '۱۴۰۵/۰۷/۱۰', e: '', p: 50}), q({b: '۱۴۰۵/۰۶/۰۱', e: '۱۴۰۵/۰۷/۱۵', p: 0})], [['۱۴۰۵/۰۷/۲۳', -7, -6], ['', null, 1], ['۱۴۰۵/۰۷/۳۰', null, null], ['', 5, 5]]);
  eq('سرعت کار: پایان واقعی', [q({b: '۱۴۰۵/۰۷/۰۱', e: '۱۴۰۵/۰۷/۱۰', p: 100, d: '۱۴۰۵/۰۷/۱۲'}), P.taskPace({b: '۱۴۰۵/۰۷/۱۰', e: '۱۴۰۵/۰۷/۳۰', p: 50}, T).need], [['۱۴۰۵/۰۷/۱۲', 2, null], 5]);
  const A = P.taskAxis(['۱۴۰۵/۰۷/۰۱', '', '۱۴۰۵/۰۷/۲۱'], 5); eq('محور زمان', [A.a, A.z, A.ticks.length, Math.round(A.x('۱۴۰۵/۰۷/۱۱')), A.x(A.a), A.x(A.z), P.taskAxis(['', ''], 5)], ['۱۴۰۵/۰۶/۳۱', '۱۴۰۵/۰۷/۲۲', 5, 50, 0, 100, null]);
  const B = P.blockSpans([{start: '۱۴۰۵/۰۷/۰۱', end: '۱۴۰۵/۰۷/۰۴'}, {start: '۱۴۰۵/۰۷/۰۳', end: '۱۴۰۵/۰۷/۰۶'}, {start: '۱۴۰۵/۰۷/۱۸', end: ''}, {start: '', end: ''}], T); eq('بازه‌های مانع', [B.L.map(x => [x.s, x.e, x.open]), B.days], [[['۱۴۰۵/۰۷/۰۱', '۱۴۰۵/۰۷/۰۶', false], ['۱۴۰۵/۰۷/۱۸', '۱۴۰۵/۰۷/۲۰', true]], 7]);
  const n = (l, t, lag, st) => P.nextShift(l, '۱۴۰۵/۰۷/۱۰', {t, lag}, {start: st, due: st}); eq('جابه‌جایی کار بعدی', [n(5, 'FS', 0, '۱۴۰۵/۰۷/۱۱'), n(5, 'FS', 0, '۱۴۰۵/۰۷/۱۴'), n(5, 'FS', 2, '۱۴۰۵/۰۷/۱۳'), n(5, 'SS', 0, '۱۴۰۵/۰۷/۱۱'), n(0, 'FS', 0, '۱۴۰۵/۰۷/۱۱'), n(5, 'FF', 0, '۱۴۰۵/۰۷/۱۰'), n(5, 'FS', 0, '')], [5, 2, 5, 0, 0, 5, 0]); }
/* دستگاه: سررسید، روزها، هزینهٔ ماه، مرحله */
{ const P = await lib('machine-plan'), T = '۱۴۰۵/۱۰/۰۵', i = {svc: 100, rate: 10, doc: [{t: 'بیمه', d: '۱۴۰۴/۱۰/۱۰', e: '۱۴۰۵/۱۰/۱۰'}, {t: 'بیمه', d: '۱۴۰۳/۱۰/۱۰', e: '۱۴۰۴/۱۰/۱۰'}]};
  const L = [{t: 'work', date: '۱۴۰۵/۰۹/۲۹', h: 5}, {t: 'svc', tp: 'بازرسی ایمنی', date: '۱۴۰۵/۰۹/۰۱', nx: '۱۴۰۵/۱۰/۰۱', cost: 70}, {t: 'down', date: '۱۴۰۵/۱۰/۰۱', fixed: '۱۴۰۵/۱۰/۰۳', cost: 30}, {t: 'work', date: '۱۴۰۵/۱۰/۰۳', h: 6, ctr: 'الف'}, {t: 'exp', tp: 'اپراتور', date: '۱۴۰۵/۱۰/۰۴', cost: 200}];
  const D = P.machineDues(i, L, 90, T); eq('سررسید دستگاه: گذشته، نزدیک، و تمدید مدرک قبلی را پنهان می‌کند', D.map(x => [x.k, x.tone, x.left]), [['s:بازرسی ایمنی', 'r', -4], ['h', 'a', 10], ['d:بیمه', 'a', 5]]);
  const X = P.machineDays(L, '۱۴۰۵/۰۹/۳۰', '۱۴۰۵/۱۰/۰۶', T); eq('روزهای خراب تا روز تعمیر، روز تعمیر با کار حساب نمی‌شود', X.map(x => [x.w, x.r, x.fut ? 1 : 0]), [[0, 0, 0], [0, 8, 0], [0, 8, 0], [6, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 1]]);
  eq('خرابی یک‌روزه با ساعت خودش', P.machineDays([{t: 'down', date: T, fixed: T, h: 3}], T, T, T)[0].r, 3); eq('خرابی باز تا امروز', P.machineDays([{t: 'down', date: '۱۴۰۵/۱۰/۰۴'}], '۱۴۰۵/۱۰/۰۳', T, T).map(x => x.r), [0, 8, 8]);
  eq('هزینهٔ ماه بی‌اجاره همان نرخ ساعتی است', P.machineCost(i, L, T).map(x => [x.m, x.rent, x.op, x.fix, x.sum]), [['1405/09', 50, 0, 70, 120], ['1405/10', 60, 200, 30, 290]]);
  eq('اجارهٔ ماهانه به نسبت روز', P.machineCost({mo: 3000, from: '۱۴۰۵/۰۹/۲۱'}, [], T).map(x => x.rent), [1000, 500]); eq('پس از تحویل اجاره نمی‌خورد', P.machineCost({mo: 3000, from: '۱۴۰۵/۰۸/۰۱', ret: '۱۴۰۵/۰۸/۱۵'}, [], T).map(x => x.rent), [1500]);
  eq('مرحلهٔ دستگاه', [P.machineStage({}, [], T), P.machineStage({ok: {}}, [], T), P.machineStage({}, L, T), P.machineStage({}, [{t: 'down'}], T), P.machineStage({to: '۱۴۰۵/۱۰/۱۲'}, L, T), P.machineStage({off: true}, L, T)], ['start', 'run', 'run', 'down', 'near', 'end']);
  eq('ساعت هر پیمانکار، نامشخص آخر', P.machineUsers(L, '', x => x).map(x => [x.n, x.h]), [['الف', 6], ['', 5]]); }
/* حساب مالک: قسط و رسید، برنامهٔ قسط، موعد انتخاب، سرعت پاسخ */
{ const P = await lib('owner-plan'), T = '۱۴۰۵/۱۰/۰۵', I = [{id: 'b', t: 'دو', d: '۱۴۰۵/۱۰/۰۱', a: 100}, {id: 'a', t: 'یک', d: '۱۴۰۵/۰۹/۰۱', a: 100}, {id: 'c', t: 'سه', d: '۱۴۰۵/۱۱/۰۱', a: 50}, {id: 'd', t: 'تحویل', d: '', a: 50}], f = r => { const x = P.payPlan(I, r, T); return [x.L.map(y => y.id + ':' + y.st + ':' + y.rest).join(' '), x.paid, x.late, x.days, x.over, x.next && x.next.id]; };
  eq('قسط: بی‌پرداخت، به ترتیب موعد و بی‌تاریخ آخر', f([]), ['a:late:100 b:late:100 c:wait:50 d:wait:50', 0, 200, 34, 0, 'c']);
  eq('قسط: رسید بی‌بابت روی زودترین قسط', f([{a: 130}]), ['a:ok:0 b:late:70 c:wait:50 d:wait:50', 130, 70, 4, 0, 'c']);
  eq('قسط: رسید بابت قسط سوم، مازادش روی قسط اول', f([{i: 'c', a: 80}]), ['a:late:70 b:late:100 c:ok:0 d:wait:50', 80, 170, 34, 0, 'd']);
  eq('قسط: بخشی از قسط آینده، تسویه و مازاد', [f([{a: 220}])[0], f([{a: 310}])], ['a:ok:0 b:ok:0 c:part:30 d:wait:50', ['a:ok:0 b:ok:0 c:ok:0 d:ok:0', 310, 0, 0, 10, null]]);
  eq('قسط: رسیدِ قسط حذف‌شده گم نمی‌شود', f([{i: 'zz', a: 100}])[0], 'a:ok:0 b:late:100 c:wait:50 d:wait:50'); eq('حساب بی‌قسط', [P.payPlan([], [{a: 5}], T).paid, P.payPlan([], [{a: 5}], T).over, P.payPlan([], [], T).next], [5, 5, null]);
  const S = P.splitPlan({price: 1e9, date: '۱۴۰۵/۰۶/۳۱', adv: 3e8, n: 3, end: 1e8, last: '۱۴۰۶/۰۲/۰۱'}); eq('برنامهٔ قسط: جمع دقیقاً قیمت', [S.map(x => x.a), S.reduce((t, x) => t + x.a, 0), S.map(x => x.t + (x.no || ''))], [[3e8, 2e8, 2e8, 2e8, 1e8], 1e9, ['پیش‌پرداخت', 'قسط1', 'قسط2', 'قسط3', 'هنگام تحویل']]);
  eq('برنامهٔ قسط: خرده، بی‌قسط، بیش از قیمت', [P.splitPlan({price: 1e8, date: T, n: 3}).map(x => x.a), P.splitPlan({price: 100, date: T, adv: 40}).map(x => x.a), P.splitPlan({price: 100, date: T, adv: 400, end: 50, n: 2}).map(x => x.a), P.splitPlan({}).length], [[3e7, 3e7, 4e7], [40, 60], [100], 0]);
  eq('موعد انتخاب پیش از شروع کار', [P.choiceDue('۱۴۰۵/۱۰/۲۰', 10, T), P.choiceDue('۱۴۰۵/۱۰/۱۲', 10, T), P.choiceDue('', 10, T)], ['۱۴۰۵/۱۰/۱۰', '', '']);
  eq('میانگین پاسخ', [P.replyDays([['۱۴۰۵/۱۰/۰۱', '۱۴۰۵/۱۰/۰۳'], ['۱۴۰۵/۱۰/۰۱', '۱۴۰۵/۱۰/۰۵'], ['', 'x']]), P.replyDays([['۱۴۰۵/۱۰/۰۱', '۱۴۰۵/۱۰/۰۱']]), P.replyDays([])], [3, 0, null]); }
{ const P = await lib('desk-list'), T = '۱۴۰۵/۱۰/۰۵', x = (id, late, o) => Object.assign({id, late, mine: false, hot: false, who: ['الف'], cat: 'k'}, o), L = [x('a', -2), x('b', 3), x('c', null), x('d', 9), x('e', -20), x('f', -1, {mine: true, who: ['من']}), x('g', null, {hot: true}), x('h', 5)], sh = g => g.map(z => [z[0], z[2].map(y => y.id).join('')]);
  eq('میز: گروه موعد و ترتیب', sh(P.deskGroups(L)), [['me', 'f'], ['late', 'gdhb'], ['week', 'a'], ['next', 'e'], ['none', 'c']]);
  eq('میز: فقط یک نفر و کنارگذاشته‌ها', sh(P.deskGroups(L, {solo: true, later: new Set(['d', 'a'])})), [['late', 'ghb'], ['week', 'f'], ['next', 'e'], ['none', 'c'], ['later', 'da']]);
  eq('میز: دفتر فنی، بعد اجرایی، کنارگذاشته آخر', P.deskGroups([x(1, 0, {br: 'b-exec'}), x(2, 0, {br: 'b-adm'}), x(3, 2, {br: 'b-adm'}), x(4, 0, {br: 'b-adm'})], {by: 'br', solo: 1, later: new Set([4])}).map(z => [z[1], z[2].map(y => y.id).join('')]), [['اسناد دفتر فنی', '32'], ['کارهای اجرایی', '1'], ['برای بعد', '4']]);
  eq('میز: گروه شخص، خودم اول و بی‌مسئول آخر', sh(P.deskGroups([x(1, 0), x(2, 0, {who: ['ب']}), x(3, 1, {who: ['ب']}), x(4, 0, {who: []}), x(5, 0, {who: ['من'], mine: true})], {by: 'who'})), [['من', '5'], ['ب', '32'], ['الف', '1'], ['', '4']]);
  eq('میز: مورد بعد', [P.deskNext(['a', 'b', 'c'], 'b'), P.deskNext(['a', 'b', 'c'], 'c'), P.deskNext(['a'], 'a'), P.deskNext(['a', 'b', 'c'], 'a', new Set(['b'])), P.deskNext(['a', 'b'], 'x')], ['c', 'b', '', 'c', 'a']);
  eq('میز: بعداً با رسیدن روزش برمی‌گردد', P.deskLater({a: '۱۴۰۵/۱۰/۰۵', b: '۱۴۰۵/۱۰/۰۶', c: '۱۴۰۵/۰۹/۰۱', d: 'x'}, T), {b: '۱۴۰۵/۱۰/۰۶'});
  eq('میز: تمام‌شده‌ها بر پایهٔ روز', sh(P.deskDone([{id: 1, date: T}, {id: 2, date: '۱۴۰۵/۰۹/۳۰'}, {id: 3, date: '۱۴۰۵/۰۸/۰۱'}, {id: 4, date: ''}], T)), [['d0', '1'], ['d7', '2'], ['d', '34']]);
  eq('میز: یادآوری هر نفر یک بار', P.deskRemind([x('a', 0, {who: ['الف', 'من']}), x('b', 0, {who: ['الف', 'ب']}), x('c', 0, {who: []})], v => v, 'من').map(r => [r.who, r.items.map(i => i.id).join('')]), [['الف', 'ab'], ['ب', 'b']]); }
{ const R = await lib('doc-row'), sg = (k, v, o) => R.rowStage(k, v, o);
  eq('فهرست اسناد: مرحلهٔ صورت وضعیت', ['', 'پیش‌نویس', 'بررسی داخلی', 'بررسی پیمانکار', 'بررسی کارفرما', 'رد شده توسط کارفرما', 'تایید شده', 'پرداخت شده'].map(v => sg('statement', v)), ['td', 'td', 'i', 'p', 'c', 'td', 'pay', 'done']);
  eq('فهرست اسناد: پرداخت‌شده و کنسل', [sg('statement', 'بررسی داخلی', {paid: true}), sg('statement', 'تایید شده', {cancelled: true})], ['done', '']);
  eq('فهرست اسناد: مرحلهٔ قرارداد', [sg('contract', ''), sg('contract', 'بررسی داخلی'), sg('contract', 'تایید شده'), sg('contract', 'تایید شده', {ended: true})], ['td', 'rv', 'run', 'end']);
  eq('فهرست اسناد: مرحلهٔ نقشه', [R.drawingStage('x', {side: 'in'}), R.drawingStage('x', {side: 'cons'}), R.drawingStage('x', {side: 'emp'}), R.drawingStage('x', {side: 'cons', bad: true}), R.drawingStage('x', {side: 'in', final: true}), R.drawingStage('کنسل شده', {})], ['in', 'cons', 'emp', 'fix', 'ok', '']);
  eq('فهرست اسناد: موعد بند', [[1, -9], [0, -1], [0, 0], [0, 7], [0, 8], [0, null]].map(a => R.minuteStage(...a)), ['done', 'late', 'week', 'week', 'later', 'later']);
  eq('فهرست اسناد: نوبت', [{mine: 1, stage: 'run'}, {stage: 'run', done: 1}, {done: 1}, {}].map(R.rowTurn), ['me', 'run', 'done', 'other']);
  eq('فهرست اسناد: فوری‌ترین اول', R.byUrgency([5, null, -3, null, 0].map((l, i) => ({l, i})), x => x.l).map(x => x.i), [2, 4, 0, 1, 3]); }
/* بستهٔ فونت: از میان همهٔ فایل‌های فروشگاه فقط همان چند فایل لازم */
{ const F = await lib('font-pack'), sh = L => F.fontPick(L).map(g => g.name + '|' + (g.v ? g.v.base : '') + '|' + g.files.map(f => f.w).join(' '));
  eq('فونت: وزن‌ها، بی نسخهٔ عدد فارسی و قالب سنگین', sh(['a/IRANSansX-Regular.woff', 'b/IRANSansXFaNum-Regular.woff2', 'b/IRANSansX-Regular.woff2', 'b/IRANSansX-Medium.woff2', 'b/IRANSansX-Bold.woff2', 'b/IRANSansX-ExtraBold.woff2', 'b/IRANSansX-Black.woff2', 'b/IRANSansX-Thin.woff2', 'b/IRANSansX-Italic.woff2']), ['IRANSansX||400 500 700 800']);
  eq('فونت: فایل همان خانوادهٔ درست', F.fontPick(['b/IRANSansXFaNum-Bold.woff2', 'b/IRANSansX-Bold.woff2'])[0].files[0].base, 'IRANSansX-Bold.woff2');
  eq('فونت: متغیر کنار ثابت', [sh(['IRANYekanXVF.woff2', 'IRANYekanX-Regular.woff2']), sh(['DanaVF.woff2', 'dana-bold.woff2'])], [['IRANYekanX|IRANYekanXVF.woff2|400'], ['Dana|DanaVF.woff2|700']]);
  eq('فونت: دو خانواده جدا، پرفایل‌تر اول', sh(['x/Farhang2-Bold.woff2', 'y/Ravi-Regular.woff2', 'y/Ravi-Bold.woff2']), ['Ravi||400 700', 'Farhang2||700']); eq('فونت: بستهٔ بی‌فونت', sh(['LICENSE.txt', '__MACOSX/._A.woff2', '.A.woff2']), []);
  const B = s => Uint8Array.from(Buffer.from(s, 'latin1')).buffer; eq('فونت: قالب از خود فایل', ['wOF2x', 'wOFFx', 'OTTOx', '\0\1\0\0', 'PK\3\4', 'Rar!', 'سلام'].map(x => F.fontKind(B(x))), ['woff2', 'woff', 'otf', 'ttf', 'zip', 'rar', '']);
  const Z = require('./zip-lite.js')({'f/A-Regular.woff2': Buffer.from('wOF2-hello-hello-hello'), 'متن.txt': Buffer.from('x')}), ab = Z.buffer.slice(Z.byteOffset, Z.byteOffset + Z.length), L = F.zipList(ab);
  eq('فونت: فهرست و خواندن zip', [L.map(x => x.path), Buffer.from(await F.zipRead(ab, L[0], async r => require('zlib').inflateRawSync(Buffer.from(r)))).toString()], [['f/A-Regular.woff2', 'متن.txt'], 'wOF2-hello-hello-hello']); eq('فونت: فایلی که zip نیست', F.zipList(B('PK not a zip at all, just some text')), null); }
{ const P = await lib('cal-grid'), d = P.calDay('1405/10/10'); eq('روز به عدد و برگشت', [P.calFa(d), P.calWd(d), P.calFa(d + 21)], ['1405/10/10', 5, '1405/11/01']); eq('اسفند ۱۴۰۵ و نوروز', P.calFa(P.calDay('1405/12/29') + 1), '1406/01/01');
  const X = [{id: 'a', s: 1, e: 3}, {id: 'b', s: 2, e: 5}, {id: 'c', s: 4, e: 4}, {id: 'd', s: 3, e: 3, r: -1}, {id: 'z', s: 9, e: 9}], G = P.calLanes(X, 2, 7, 2); eq('نوارها: مهم‌تر اول، بیرون‌مانده شمرده می‌شود', [G.bars.map(b => b.x.id + b.i + (b.cs ? '<' : '')), G.more, G.n], [['d0', 'a1<', 'c0'], {2: 1, 3: 1, 4: 1, 5: 1}, 2]);
  eq('روز کاری: جمعه شمرده نمی‌شود', [P.calWork(d, d + 1), P.calWd(P.calWorkAdd(d, 1)), P.calWork(d + 1, P.calWorkAdd(d, 3))], [1, 0, 3]); }
{ const P = await lib('chat'), K = s => String(s), t = 1767000000000;
  eq('پیام: نقل‌قول، ارسال و رویداد از متن جدا می‌شوند', (() => { const a = P.chtParse(P.chtReTok('12', 'الف', 'متن:دو') + '\nسلام'), b = P.chtParse(P.chtFwTok('ب') + '\nخبر'); return [a.re.id, a.re.f, a.s.trim(), b.fw, b.s.trim()]; })(), ['12', 'الف', 'سلام', 'ب', 'خبر']);
  eq('پیام: جملهٔ رویداد', [['add', ['ب', 'پ', 'ت']], ['pic', []], ['pic', ['x']]].map(([k, L]) => P.chtEvText(P.chtParse(P.chtEvTok(k, L)).ev, 'الف')), ['الف، ب، پ و ت را اضافه کرد', 'الف عکس گروه را عوض کرد', 'الف عکس گروه را برداشت']);
  eq('پیام: منتظر پاسخ من', [[{t, q: 1}], [{t, q: 1}, {t: t + 1, me: 1}], [{t, at: 1}, {t: t + 1}], [{t: t - 20 * 864e5, q: 1}]].map(L => P.chtWaits(L, true, t + 5, 14)), [true, false, true, false]);
  const M = {'گفت‌وگوی عمومی': t, 'گروه:g1': t + 5000, 'مورد:task:7': t - 1000}, o = P.chtMarkPack(M, 2); eq('دیده شدن: ردیف کوتاه، تازه‌ترها می‌مانند و درست برمی‌گردد', [Object.keys(o), P.chtMarkOpen(o)], [['g:g1', 'p'], {'گروه:g1': t + 5000, 'گفت‌وگوی عمومی': t}]);
  const mk = {a: 50, b: 90, c: 10}, sd = {c: 40, d: 30}, W = ['a', 'b', 'c', 'd', 'e']; eq('دیده شدن: چه کسانی، و زمان فقط وقتی معلوم است', P.chtSeenBy(30, 80, W, n => mk[n], n => sd[n]), {on: [{n: 'a', t: 50}, {n: 'b', t: 0}, {n: 'c', t: 0}], off: ['d', 'e']});
  eq('پنهان: تکه‌ها', P.chtChunks([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]); eq('گروه: نشان از نام، فرق اعضا، همان اعضا', [P.grpIcon('سازه و بتن'), P.grpIcon('بی‌نشان'), P.grpDiff(['a', 'b'], ['b', 'c'], K), P.grpSame(['a', 'b'], ['b', 'a'], K)], ['blueprint', 'users-three', {add: ['c'], del: ['a']}, true]);
  eq('گروه: انتخاب سریع، فقط دسته‌های چندنفره', P.grpQuick(['a', 'b', 'c', 'd'], n => n === 'd' ? ['ی'] : ['تیم']).map(x => [x.t, x.L.length]), [['تیم', 3]]); }
{ const P = await lib('letters'), is = c => /^RAR(-[A-Z0-9]+){6}$/.test(c);
  eq('مکاتبات: شمارهٔ بعدی ترنسمیتال، منتظرها و یادداشت‌های قدیمی هم شمرده می‌شوند', [P.ltTrMax(['RAR-TNO-ZZ-XX-IE-Z-0032', '', null], ['ترانسمیتال RAR-TRN-0035\nهدف', 'ترنسمیتال ۰۰۳۱', 'ترانسمیتال آمد']), P.ltTrMax([], [])], [35, 0]);
  eq('مکاتبات: شمارهٔ بعدی نامه به همان شکل', ['۱۴۰۵/۲۱۸', 'L-0099', 'الف', ''].map(P.ltNextNo), ['1405/219', 'L-0100', '', '']);
  eq('مکاتبات: وضعیت از نگاه هر نفر', [[{st: 'q', t: 'design'}, {act: 1}], [{st: 'q', t: 'letter'}, {who: 'رستمی'}], [{st: 'ok', t: 'design', docs: [{rv: 'A'}, {rv: 'C'}]}], [{st: 'ok', t: 'design', next: 'x', docs: [{rv: 'C'}]}], [{st: 'ok', t: 'design', docs: [{rv: 'B'}]}], [{st: 'ok', t: 'design', docs: [{rv: 'A'}]}, {emp: 1}], [{st: 'ok', t: 'letter'}], [{st: 'no'}]].map(x => P.ltState(x[0], x[1])[0]), ['منتظر بررسی شما', 'نزد رستمی', 'اصلاح شود', 'اصلاحیه ارسال شد', 'تأیید با نظر', 'منتظر کارفرما', 'ثبت شد', 'برگشت خورد']);
  eq('مکاتبات: مسیر با ارجاع', P.ltFlow({t: 'design', st: 'q', to: 'ب', log: [{at: '1'}, {at: '2', fw: ['الف', 'ب']}]}, {}).map(x => x.t + ':' + x.s), ['ارسال:ok', 'الف:ok', 'ب:on', 'نتیجه:', 'ثبت در اسناد:']);
  eq('مکاتبات: نوع فایل از نامش', ['A-101.dwg', 'RAR-TNO-ZZ-07-DR-S-0014.pdf', 'صورت وضعیت ۴.pdf', 'الحاقیه.pdf', 'پلان طبقه ۳.pdf', 'scan.pdf'].map(n => P.ltFileKind(n, is)), ['design', 'design', 'statement', 'contract', 'design', 'letter']);
  eq('مکاتبات: PDF و DWG هم‌نام یک مدرک‌اند', P.ltPair(['A 101.pdf', 'A-101.dwg', 'B.pdf']).map(g => [g.main, g.src]), [[[0], [1]], [[2], []]]);
  eq('مکاتبات: کد، ویرایش و عنوان از نام فایل', ['RAR-TNO-ZZ-07-DR-S-0014-S4-P02', 'RAR-TNO-ZZ-07-DR-S-0014 پلان سقف', 'پلان_طبقه ۳ Rev2', 'مقطع'].map(n => { const r = P.ltNameParts(n, is); return [r.code, r.rev, r.ti]; }), [['RAR-TNO-ZZ-07-DR-S-0014', '1', ''], ['RAR-TNO-ZZ-07-DR-S-0014', '', 'پلان سقف'], ['', '2', 'پلان طبقه 3'], ['', '', 'مقطع']]);
  const big = {ti: 'نقشه «۷» 😀'.repeat(300), docs: [1]}, C = P.ltCut('ib1', JSON.stringify(big), 'k2', 2200), old = P.ltCut('ib1', JSON.stringify(Object.assign({}, big, {docs: [0]})), 'k1', 2200);
  eq('مکاتبات: رکورد بلند چند تکه می‌شود و تازه‌ترین نسخهٔ کامل برمی‌گردد', [C.length > 2 && C.every(x => Buffer.byteLength(x) < 2300), P.ltJoin(old.concat(C.slice().reverse())), P.ltJoin(old.concat(C.slice(1)))[0].docs, P.ltCut('a', '{}', 'k', 2200), P.ltJoin(['a¦{"t":1}', 'b¦خراب'])], [true, [Object.assign({}, big, {id: 'ib1'})], [0], ['a¦{}'], [{t: 1, id: 'a'}]]);
  const L = [{t: 'عرض\nکم است', p: 1, x: .123456, y: .5}, {t: ' '}, {t: 'تراز نوشته شود'}]; eq('مکاتبات: نظرها و جایشان روی نقشه', [P.ltCmPut(L), P.ltCmOf(P.ltCmPut(L))], [{cm: 'عرض کم است\nتراز نوشته شود', pn: [[1, .1235, .5], 0]}, [{t: 'عرض کم است', p: 1, x: .1235, y: .5}, {t: 'تراز نوشته شود'}]]); }
{ const P = await lib('feed-tabs'), x = (cat, o) => Object.assign({cat, goto: {kind: 'task', id: 1}}, o), sh = L => L.map(P.nfTab).join(' ');
  eq('اعلان: زبانهٔ هر مورد', sh([x('due', {dcat: 'critical'}), x('due'), x('missing'), x('nudge'), x('nudge', {seen: 1}), x('nudge', {seen: 1, asg: 'rv'}), x('comment'), x('comment', {tag: 1}), x('done'), x('nudge', {hse: {}, level: 'hot'}), x('nudge', {hse: {}})]), 'pj me me me news me news me news me news');
  eq('اعلان: بخش‌های «کار من»', [x('missing', {forMe: 1}), x('missing'), x('due'), x('due', {goto: {kind: 'minute'}}), x('due', {goto: {kind: 'statement'}}), x('nudge')].map(P.nfSec), ['ask', 'rep', 'exec', 'minute', 'ask', 'ask']);
  const g = P.nfGroup([x('due', {k: 'a'}), x('comment', {k: 'a'}), x('nudge', {k: 'a', asg: 'rv'}), x('due', {k: 'b'}), x('nudge', {k: ''})], y => y.k); eq('اعلان: چند رویداد یک سند یک ردیف، کارش سر ردیف', g.map(y => (y.x.asg || y.x.cat) + y.more.length), ['rv2', 'due0', 'nudge0']);
  eq('اعلان: گزارش‌های یک روز یک ردیف، روز تازه بالا', P.nfMissing([['1', 'p'], ['2', 'q'], ['1', 'r']].map(([d, n]) => ({who: n, goto: {id: d}}))).map(y => y.d + y.L.map(z => z.who).join('')), ['2q', '1pr']); eq('اعلان: پرسش', ['رزرو کنم؟', 'انجام شد', 'ok? '].map(P.nfAsks), [true, false, true]); }
heavyRace().then(safeSave).then(() => { console.log('unit: ' + n + ' آزمون، ' + bad + ' خطا'); process.exit(bad ? 1 : 0); }).catch(e => { console.log(e); process.exit(1); }); })().catch(e => { console.log(e); process.exit(1); });
