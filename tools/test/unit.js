/* آزمون واحد توابع پایه (بی‌مرورگر): تاریخ، رقم، متن و جست‌وجوی سریع. هر تابع از خود فایل منبع خوانده می‌شود.
   node tools/test/unit.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), A = path.join(__dirname, '../../src/app/js/');
const read = f => fs.readFileSync(A + f, 'utf8'); let n = 0, bad = 0;
const eq = (name, got, want) => { n++; const g = JSON.stringify(got), w = JSON.stringify(want); if(g !== w){ bad++; console.log('✗ ' + name + ': ' + g + ' به‌جای ' + w); } };
/* فقط بخش تابع‌های خالص؛ از crewRows به بعد به صفحه وصل است */
const U = read('core/utils.js').split(/\n  const crewRows/)[0], ctx = {window: {}, console}; vm.createContext(ctx);
const cut = U.slice(0, U.lastIndexOf('function refreshDateLong') < 0 ? undefined : U.lastIndexOf('function refreshDateLong'));
vm.runInContext('(function(){' + cut + '\nObject.assign(window, {toFa, toEn, esc, num, g2j, normDate, faDur});})()', ctx); const {toFa, toEn, esc, num, g2j, normDate, faDur} = ctx.window;
eq('toFa', toFa('12 آذر 1405'), '۱۲ آذر ۱۴۰۵'); eq('toFa عدد', toFa(0), '۰'); eq('toEn فارسی و عربی', toEn('۱۲۳٤٥٦'), '123456'); eq('toEn خالی', toEn(null), '');
eq('num', [num('۱۲ نفر'), num(''), num('الف')], [12, 0, 0]); eq('esc', esc('<b a="1">\'&'), '&lt;b a=&quot;1&quot;&gt;&#39;&amp;'); eq('esc خالی', esc(null), '');
/* نوروزهای شناخته‌شده و روز پیش از آن‌ها (۱۳۹۹ و ۱۴۰۳ کبیسه‌اند) */
[[[2020, 3, 20], [1399, 1, 1]], [[2021, 3, 20], [1399, 12, 30]], [[2021, 3, 21], [1400, 1, 1]], [[2024, 3, 20], [1403, 1, 1]], [[2025, 3, 20], [1403, 12, 30]], [[2025, 3, 21], [1404, 1, 1]], [[2026, 12, 22], [1405, 10, 1]]].forEach(([g, j]) => eq('g2j ' + g, Array.from(g2j(...g)), j));
eq('normDate', ['1405/1/2', '۱۴۰۵-۰۱-۰۲', '14050102', '2/1/1405'].map(normDate), Array(4).fill(normDate('1405/01/02'))); eq('normDate شکل', normDate('1405/1/2'), '۱۴۰۵/۰۱/۰۲'); eq('normDate نامعتبر', [normDate(''), normDate('سلام'), normDate('1405/1')], [null, null, null]);
eq('faDur', [faDur(1), faDur(44)], ['۱ روز', '۴۴ روز']);
/* pick: دقیق، نیم‌فاصله، خالی، تقریبی، ستون تازه */
const L = read('reports/loading.js'), a = L.indexOf('  const NK_C = new Map();'), z = L.indexOf('\n', L.indexOf('const PICK_FZ = new WeakMap()')), pc = {window: {}}; vm.createContext(pc); vm.runInContext('(function(){' + L.slice(a, z) + '\nwindow.pick = pick;})()', pc); const pick = pc.window.pick, K = ['نام طرف', 'طرف'];
eq('pick دقیق', pick({'نام طرف': ' الف '}, K), 'الف'); eq('pick کلید دوم', pick({'نام طرف': '', 'طرف': 'ب'}, K), 'ب'); eq('pick فاصله', pick({'نام  طرف ': 'ج'}, K), 'ج'); eq('pick ستون خالی', pick({'نام طرف': '', 'نام طرف قرارداد': 'د'}, K), ''); eq('pick تقریبی', pick({'نام طرف قرارداد': 'د'}, K), 'د');
{ const r = {'شناسه': 1}; pick(r, K); r['طرف'] = 'ه'; eq('pick ستون تازه', pick(r, K), 'ه'); r['طرف'] = 'و'; eq('pick مقدار تازه', pick(r, K), 'و'); } eq('pick نامعتبر', [pick(null, K), pick({}, null)], ['', '']);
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
heavyRace().then(() => { console.log('unit: ' + n + ' آزمون، ' + bad + ' خطا'); process.exit(bad ? 1 : 0); }).catch(e => { console.log(e); process.exit(1); });
