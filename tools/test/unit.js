/* آزمون واحد توابع پایه (بی‌مرورگر): تاریخ، رقم، متن و جست‌وجوی سریع. هر تابع از خود فایل منبع خوانده می‌شود.
   node tools/test/unit.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), A = path.join(__dirname, '../../src/app/js/');
const read = f => fs.readFileSync(A + f, 'utf8'); let n = 0, bad = 0;
const eq = (name, got, want) => { n++; const g = JSON.stringify(got), w = JSON.stringify(want); if(g !== w){ bad++; console.log('✗ ' + name + ': ' + g + ' به‌جای ' + w); } };
(async () => { const lib = f => import('file://' + A + 'lib/' + f + '.mjs');
const {toFa, toEn, esc, num, noFa, nid} = await lib('text'), D = await lib('date'), {g2j, j2g, normDate, faDur} = D, {faHoliday} = await lib('holidays'), Y = await lib('money'), {pick, exact, setCell, cEndRaw} = await lib('row');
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
eq('تعطیلات', [faHoliday(1405, 1, 1), faHoliday(1405, 11, 22), faHoliday(1405, 2, 5)], ['نوروز', 'پیروزی انقلاب اسلامی', '']); eq('تعطیل قمری', !!faHoliday(1405, 4, 4) || !!faHoliday(1405, 4, 5), true);
eq('moneyNum', ['۱,۲۵۰,۰۰۰ ریال', '-5', 0, null, 'الف', 12.5].map(Y.moneyNum), [1250000, -5, 0, 0, 0, 12.5]); eq('money', [Y.money(15000), Y.moneyFa('0'), Y.moneyFa('1200'), Y.tomanOrDash(0), Y.tomanOrDash(10000)], ['۱,۵۰۰ تومان', '', '۱,۲۰۰', '—', '۱,۰۰۰']);
eq('arToman', [Y.arToman(25e9), Y.arToman(15e6), Y.arToman(0), Y.arMoneyHtml(2e9)], ['۲.۵ میلیارد', '۱.۵ میلیون', '۰', '۲<em>میلیارد</em>']); eq('moneyShort', [Y.moneyShort(0), Y.moneyShort(25e9)], [null, {v: '۲.۵', u: 'میلیارد'}]);
/* qsLive: فقط تکه‌هایی به مرورگر می‌رسند که ممکن است چیزی پیدا کنند */
{ let asked = null, rec = []; const el = c => ({getAttribute: () => c}), doc = {getElementById: i => i === 'here' ? {} : null, querySelectorAll: s => { if(s === '[class]') return [el('a b'), el('kid')]; asked = s; return ['x']; }}, q = {document: doc, window: {}, MutationObserver: class { observe(){} takeRecords(){ const r = rec; rec = []; return r; } }}; vm.createContext(q); vm.runInContext(read('core/qs-live.js') + '\nwindow.q = qsLive;', q);
  const ask = s => { asked = null; q.window.q(s); return asked; };
  eq('qsLive حذف نبوده‌ها', ask('.a, .zz, .kid'), '.a,.kid'); eq('qsLive هیچ', ask('.zz, #nope > .a'), null); eq('qsLive id', ask('#here > .a, .zz'), '#here > .a'); eq('qsLive :is و ویژگی', ask(':is(.zz, .yy) > i, [data-q=".zz, b"], .zz'), ':is(.zz, .yy) > i,[data-q=".zz, b"]'); eq('qsLive :not', ask('.a:not(.zz), .zz:not(.a)'), '.a:not(.zz)');
  rec = [{type: 'attributes', target: el('late')}, {type: 'childList', addedNodes: [Object.assign(el('zz'), {nodeType: 1})]}]; eq('qsLive کلاس تازه همان لحظه', ask('.late, .zz, .yy'), '.late,.zz'); }
/* supaBundle0: پاک شدن حافظهٔ سنگین وسط دریافت دادهٔ روز نباید بستهٔ بی‌اسناد بسازد */
const heavyRace = async () => { const B = read('core/bundle-sync.js'), i = B.indexOf('  async function supaBundle0('), j = B.indexOf('    const phP = photosStart([dateFa, prevFa]);\n    let j = null;'), head = B.slice(i, j);
  const run = async clear => { const q = {window: {}, Date, HEAVY_TTL: 1e6, heavyCache: {t: Date.now(), data: {admin: 'اسناد'}}, photosStart: async () => 0, photosApply(){}, fromSupa: (t, r) => r, supaFetch: async () => ({}), d3Fetch: async () => { if(clear) q.heavyCache = {t: 0, data: null}; return {rows: [], issues: [], machines: []}; }};
    vm.createContext(q); vm.runInContext(head + "return {admin: 'از نو'}; }", q); return (await q.supaBundle0('', '')).admin; };
  eq('بستهٔ روز از حافظه', await run(false), 'اسناد'); eq('پاک شدن حافظه وسط دریافت', await run(true), 'از نو'); };
heavyRace().then(() => { console.log('unit: ' + n + ' آزمون، ' + bad + ' خطا'); process.exit(bad ? 1 : 0); }).catch(e => { console.log(e); process.exit(1); }); })().catch(e => { console.log(e); process.exit(1); });
