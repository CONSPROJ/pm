/* گزارش روزانهٔ کارگاه: عددها، نمودار روزها، ردیف کارها، چهار مرتب‌سازی، پنجرهٔ یک کار، روز خالی، فیلتر و گوشی.
   node dayrep.js URL */
const {chromium, devices} = require('playwright'), M = require('./mocksrvPersist.js'), W = 'آقای کاوه رستمی';
const U = process.argv[2] || 'http://localhost:8000/index.html'; process.env.WHO = W;
let ok = 0, bad = 0;
const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? '✓ ' : '✗ ') + n + (v ? '' : '  ' + (x === undefined ? '' : JSON.stringify(x)))); };
(async () => {
  const b = await chromium.launch(), E = [];
  const start = async (o, w) => { const p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(9000); await M.install(p); p.on('pageerror', e => E.push(e.message.slice(0, 160)));
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, W);
    await p.goto(U); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 30000}); return p; };
  const until = (p, f, a) => p.waitForFunction(f, a, {timeout: 8000}).then(() => true, () => false);
  const T = M.tables, days = [...new Set(T.activities.map(a => a.date_fa))].sort(), td = days[days.length - 1], yd = days[days.length - 2];
  const A = T.activities.find(a => a.date_fa === td), W = [['شرکت آرمان سازه', 'دیوارچینی واحدها', 'طبقهٔ ۵ · ۵۰۲', 'اتاق خواب', 4, 5, 0], ['شرکت آرمان سازه', 'شمشه‌گیری راهرو', 'طبقهٔ ۶ · راهرو', '', 2, 2, 1], ['پیمانکار حسینی', 'آرماتوربندی دیوار برشی', 'طبقهٔ ۷ · لابی', 'ضلع شمالی', 5, 4, 1], ['نیروی امانی', 'جمع‌آوری نخاله', 'طبقهٔ ۱ · راه‌پله', '', 0, 5, 2]], EN = ['آقای آرش صدری', 'آقای بهرام نیک‌پور', 'آقای کاوه رستمی'];
  T.activities.splice(0, T.activities.length, ...T.activities.filter(a => a.date_fa !== td), ...W.map((k, i) => Object.assign({}, A, {id: 'dr' + i, contractor: k[0], activity: k[1], zone: k[2], subzone: k[3], ostad: k[4], shagerd: k[5], engineer: EN[k[6]]})));
  const go = async (p, d) => { await p.evaluate(d => { switchTab('view'); const x = document.getElementById('viewDate'); x.value = toFa(d); x.dispatchEvent(new Event('input', {bubbles: true})); x.dispatchEvent(new Event('change', {bubbles: true})); loadReports(); }, d); return until(p, d => drpD && normDate(drpD.date) === normDate(d) && !!document.querySelector('.drp'), d); };
  const col = (p, s) => p.evaluate(s => [...document.querySelectorAll('#drpL .drp-r ' + s)].map(x => toEn(x.textContent.trim())), s);
  let p = await start({viewport: {width: 1440, height: 900}}); t('گزارش روز باز می‌شود', await go(p, td));
  /* عددها با داده یکی است */
  t('عددهای بالای صفحه', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.drp-t dd')].slice(0, 3).map(x => +toEn(x.textContent)))) === '[27,3,4]', await p.evaluate(() => document.querySelector('.drp-t dl').textContent));
  t('هر کار یک ردیف', (await col(p, '.drp-w')).length === 4); t('جمع نفرات ردیف‌ها', (await col(p, '.drp-m > b')).reduce((a, x) => a + +x, 0) === 27);
  t('طبقه، محل و موقعیت جدا', await p.evaluate(() => { const r = [...document.querySelectorAll('.drp-r')].find(x => /دیوارچینی/.test(x.textContent)); return /۵/.test(r.querySelector('.f').textContent) && r.querySelector('.p b').textContent === 'واحد ۵۰۲' && r.querySelector('.p small').textContent === 'اتاق خواب'; }));
  t('امانی آخر فهرست', /امانی/.test((await col(p, '.drp-a')).pop()));
  t('چهارده ستون، امروز پررنگ', await until(p, () => document.querySelectorAll('#drpCh .c').length === 14 && document.querySelector('#drpCh .c:last-child').classList.contains('on')) && await p.evaluate(() => { const c = document.querySelector('#drpCh .c.on b'); return toEn(c.textContent) === '27'; }));
  t('گزارش‌دهنده‌ها، رسیده و نرسیده', await p.evaluate(() => { const s = document.querySelector('.drp-p'); return s.querySelectorAll('div > span:not(.no)').length >= 3 && s.querySelectorAll('.no [data-nudge-to]').length >= 1; }));
  /* مرتب‌سازی */
  const sort = k => p.locator('.drp-s [data-drps="' + k + '"]').click(); await sort('fl');
  t('طبقه: از بالا به پایین با سرگروه', JSON.stringify((await col(p, '.f')).map(x => +x.match(/\d+/)[0])) === '[7,6,5,1]' && await p.evaluate(() => document.querySelectorAll('.drp-g').length === 4), await col(p, '.f'));
  await sort('fl'); t('زدن دوباره برعکس می‌کند', JSON.stringify((await col(p, '.f')).map(x => +x.match(/\d+/)[0])) === '[1,5,6,7]');
  await sort('rep'); t('گزارش‌دهنده: هر نفر یک گروه، نفرستاده‌ها هم پیدا', await p.evaluate(() => document.querySelectorAll('.drp-g:not(.no)').length === 3 && document.querySelectorAll('.drp-g.no').length >= 1));
  await sort('men'); t('نفرات: بیشترین اول', JSON.stringify((await col(p, '.drp-m > b')).map(Number)) === '[9,9,5,4]', await col(p, '.drp-m > b'));
  await go(p, td); t('مرتب‌سازی یادش می‌ماند', await p.evaluate(() => drpSort().k === 'men')); await sort('ctr');
  /* پنجرهٔ یک کار */
  await p.locator('.drp-r .drp-w').first().click(); t('زدن ردیف، پنجرهٔ همان کار', await until(p, () => !!document.querySelector('#drpM .drp-u') && document.querySelectorAll('#drpM .ch .c').length === 14)); await p.locator('#drpM [data-fxx]').first().click();
  await p.locator('.drp-r .drp-a button').first().click(); t('زدن نام، کارت پیمانکار', await until(p, () => !!document.querySelector('#ctProfModal .modal, #ctProfModal.show, #ctProfModal')) && await p.evaluate(() => !document.getElementById('drpM')));
  await p.evaluate(() => document.querySelectorAll('.modal-bg').forEach(m => { const x = m.querySelector('[data-ctx], [data-fxx]'); if(x) x.click(); }));
  /* ستون روز، همان روز را باز می‌کند */
  await p.waitForTimeout(400); const v = await p.evaluate(y => drpD.tr.find(x => x.d === normDate(y)).v, yd); await p.evaluate(y => document.querySelector('#drpCh [data-drpgo="' + normDate(y) + '"]').click(), yd); t('زدن ستون، گزارش همان روز', await until(p, y => drpD && normDate(drpD.date) === normDate(y), yd)); t('عدد ستون همان عدد گزارش آن روز است (با تراز نیروی کارگری)', v > 0 && await p.evaluate(() => drpD.men) === v, v);
  t('صفحه پهن‌تر از پنجره نمی‌شود', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.close();
  /* روز بی‌گزارش */
  T.activities.splice(0, T.activities.length, ...T.activities.filter(a => a.date_fa !== td)); p = await start({viewport: {width: 1280, height: 800}}); await go(p, td); t('روز خالی: پیام کوتاه، بی دکمهٔ اضافه', await p.evaluate(() => /کاری ثبت نشده/.test(document.querySelector('.drp-k').textContent) && !document.querySelector('.drp-s'))); await p.close();
  /* گوشی */
  p = await start(Object.assign({}, devices['iPhone 13'])); await go(p, yd); t('گوشی: بی اسکرول افقی و ردیف‌ها کامل', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.drp-r')].every(r => { const b = r.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.height < 190; })));
  await p.locator('.drp-r .drp-w').first().tap(); t('گوشی: پنجرهٔ کار', await until(p, () => !!document.querySelector('#drpM .drp-u')));
  t('بی خطای مرورگر', !E.length, E.slice(0, 3)); console.log('dayrep: ' + ok + ' درست، ' + bad + ' خطا'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message.slice(0, 300)); process.exit(1); });
