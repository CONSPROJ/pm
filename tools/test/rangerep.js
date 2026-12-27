/* گزارش هفتگی، ماهانه و بلندتر: عددها با خود داده یکی، ستون‌ها، ردیف پیمانکارها، مرتب‌سازی، پنجره، روزبه‌روز، جست‌وجو، فیلتر و گوشی.
   node rangerep.js URL */
const {chromium, devices} = require('playwright'), M = require('./mocksrvPersist.js'), W = 'آقای کاوه رستمی';
const U = process.argv[2] || 'http://localhost:8000/index.html'; process.env.WHO = W;
let ok = 0, bad = 0;
const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? '✓ ' : '✗ ') + n + (v ? '' : '  ' + (x === undefined ? '' : JSON.stringify(x)))); };
(async () => {
  const b = await chromium.launch(), E = [];
  const start = async o => { const p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(9000); await M.install(p); p.on('pageerror', e => E.push(e.message.slice(0, 160)));
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, W);
    await p.goto(U); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 30000}); await p.evaluate(() => switchTab('view')); return p; };
  const until = (p, f, a) => p.waitForFunction(f, a, {timeout: 9000}).then(() => true, () => false);
  const go = async (p, m, n) => { await p.evaluate(m => document.querySelector('[data-range="' + m + '"]').click(), m); return until(p, n => typeof rrpD !== 'undefined' && rrpD && rrpD.K.length >= n[0] && rrpD.K.length <= n[1] && !!document.querySelector('.rrp #rrpK'), n); };
  const nums = (p, s) => p.evaluate(s => [...document.querySelectorAll(s)].map(x => +toEn(x.textContent.trim())), s), sum = a => a.reduce((x, y) => x + y, 0);
  let p = await start({viewport: {width: 1440, height: 900}});
  t('هفتگی باز می‌شود', await go(p, 'week', [7, 7]));
  const own = await p.evaluate(async () => { const g = await fetchRange(document.getElementById('viewDate').value, 'week'), R = await withBalanceRows(g.rows, g.dates); return {men: R.reduce((a, r) => a + menOf(r), 0), am: R.filter(r => isAmani(pick(r,F.contractor))).reduce((a, r) => a + menOf(r), 0)}; }), top = await nums(p, '.rrp-t dd');
  t('عددهای بالا با داده یکی است', top[0] === own.men && top[1] === Math.round(own.men / 7) && own.men > 0, {top, own}); t('هفت ستون و جمعشان همان نفر-روز', await p.evaluate(() => document.querySelectorAll('.rrp-t .c').length === 7) && sum(await nums(p, '.rrp-t .c > b')) === own.men);
  t('جمع ردیف پیمانکارها همان نفر-روز', sum(await nums(p, '#rrpL .rrp-n b')) === own.men); t('عدد روزهای هر ردیف با جمع همان ردیف یکی است', await p.evaluate(() => [...document.querySelectorAll('.rrp-r')].every(r => [...r.querySelectorAll('.rrp-c i')].reduce((a, x) => a + (+toEn(x.textContent) || 0), 0) === +toEn(r.querySelector('.rrp-n b').textContent))));
  t('امانی آخر فهرست', await p.evaluate(() => { const c = [...document.querySelectorAll('.rrp-r')].map(x => +x.classList.contains('am')); return c.every((x, i) => !i || x >= c[i - 1]); }));
  t('هفتهٔ قبل می‌رسد: نشانهٔ روی ستون‌ها و ستون تفاوت', await until(p, () => document.querySelectorAll('.rrp-t var').length >= 5 && document.querySelectorAll('.rrp-r .drp-v').length === document.querySelectorAll('.rrp-r').length));
  const pm = await p.evaluate(() => [rrpD.pv.men, rrpD.K[0]]); await p.evaluate(() => document.querySelector('[data-rvstep="-1"]').click());
  t('عدد «هفتهٔ قبل» همان عدد گزارش خود آن هفته است', await until(p, k => rrpD.K[0] !== k, pm[1]) && await p.evaluate(() => rrpD.men) === pm[0], [pm, await p.evaluate(() => [rrpD.K[0], rrpD.men, document.getElementById('viewDate').value])]); await p.evaluate(() => document.querySelector('[data-rvstep="1"]').click()); await until(p, k => rrpD.K[0] === k, pm[1]);
  /* مرتب‌سازی */
  const sort = k => p.locator('.rrp .drp-s [data-rrs="' + k + '"]').click(); await sort('fl');
  t('طبقه: گروه‌ها از بالا به پایین و جمعشان کامل', await p.evaluate(() => { const g = [...document.querySelectorAll('#rrpL .drp-g')], n = g.map(x => +(toEn(x.querySelector('b').textContent).match(/طبقهٔ (\d+)/) || [])[1]).filter(Boolean); return n.length > 2 && n.every((x, i) => !i || x < n[i - 1]); }) && sum(await nums(p, '#rrpL .rrp-n b')) === own.men);
  await sort('rep'); t('گزارش‌دهنده: هر نفر یک گروه', await p.evaluate(() => document.querySelectorAll('#rrpL .drp-g .dql-pic').length >= 2) && sum(await nums(p, '#rrpL .rrp-n b')) === own.men);
  await sort('ctr'); t('پیمانکار: به ترتیب الفبا', await p.evaluate(() => { const n = [...document.querySelectorAll('.rrp-r:not(.am)')].map(x => x.dataset.rro); return n.length > 2 && n.every((x, i) => !i || n[i - 1].localeCompare(x, 'fa') <= 0); }));
  await go(p, 'week', [7, 7]); t('مرتب‌سازی یادش می‌ماند', await p.evaluate(() => rrpSort().k === 'ctr')); await sort('men');
  /* پنجرهٔ پیمانکار */
  const c1 = await p.evaluate(() => { const r = document.querySelector('.rrp-r'); return [r.dataset.rro, +toEn(r.querySelector('.rrp-n b').textContent)]; }); await p.locator('.rrp-r .rrp-w').first().click();
  t('زدن ردیف، پنجرهٔ همان پیمانکار با همان عدد', await until(p, () => !!document.querySelector('#drpM .rrp-j .ln')) && await p.evaluate(c => document.querySelector('#drpM h3, #drpM .fx-hd, #drpM').textContent.includes(c[0]) && +toEn(document.querySelector('#drpM .fg dd').textContent) === c[1], c1), c1); await p.locator('#drpM [data-fxx]').first().click(); await until(p, () => !document.getElementById('drpM'));
  await p.locator('.rrp-r .drp-a button').first().click(); t('زدن نام، کارت پیمانکار', await until(p, () => !!document.getElementById('ctProfModal'))); await p.evaluate(() => document.querySelectorAll('.modal-bg').forEach(m => { const x = m.querySelector('[data-ctx], [data-fxx]'); if(x) x.click(); })); await p.waitForTimeout(400);
  /* روزبه‌روز */
  t('روزبه‌روز: هر روز یک خط و جمعشان کامل', sum(await nums(p, '#rrpK .hd > .n')) === own.men && await p.evaluate(() => document.querySelectorAll('#rrpK .rrp-d').length === 7)); await p.locator('#rrpK [data-rrd]').first().click();
  t('باز کردن روز، کارهای همان روز', await p.evaluate(() => { const d = document.querySelector('.rrp-d.on'), n = [...d.querySelectorAll('.ln .n')].reduce((a, x) => a + parseInt(toEn(x.textContent)), 0); return n === +toEn(d.querySelector('.hd > .n').textContent); }));
  await p.evaluate(() => loadReports()); t('تازه شدن داده روز باز را نمی‌بندد', await p.evaluate(() => document.querySelectorAll('.rrp-d.on').length === 1));
  const w = await p.evaluate(() => rrpD.C.keys().next().value); await p.locator('[data-rrq]').fill(w); t('جست‌وجو فقط ردیف‌های همان را نگه می‌دارد', await until(p, w => { const L = [...document.querySelectorAll('#rrpK .ln')]; return L.length > 0 && L.every(x => x.textContent.includes(w)); }, w));
  await p.evaluate(() => loadReports()); t('تازه شدن داده جست‌وجو را پاک نمی‌کند', await p.evaluate(w => document.querySelector('[data-rrq]').value === w && [...document.querySelectorAll('#rrpK .rrp-d')].every(d => d.classList.contains('on')), w));
  await p.locator('[data-rrq]').fill('چیزی که نیست'); t('جست‌وجوی بی‌نتیجه پیام دارد', await until(p, () => /پیدا نشد/.test(document.getElementById('rrpK').textContent))); await p.locator('[data-rrq]').fill('');
  /* فیلتر بالای صفحه: مقایسه و گزارش‌دهندگان نمی‌آیند (عدد ناقص نشان داده نشود) */
  await p.evaluate(w => { const q = document.querySelector('#reportSearch input'); q.value = w; q.dispatchEvent(new Event('input', {bubbles: true})); }, w); t('فیلتر: فقط همان، بی مقایسهٔ ناقص', await until(p, () => rrpD.opts.filtered && !document.querySelector('.rrp-t var') && !document.querySelector('.rrp-r .drp-v')) && await p.evaluate(() => rrpD.K.length === 7)); await p.evaluate(() => { const q = document.querySelector('#reportSearch input'); q.value = ''; q.dispatchEvent(new Event('input', {bubbles: true})); }); await until(p, () => !rrpD.opts.filtered);
  /* ماهانه */
  t('ماهانه: هر روز یک ستون', await go(p, 'month', [28, 31]) && await p.evaluate(() => document.querySelectorAll('.rrp-t .c').length === rrpD.K.length)); t('هفته‌به‌هفته هست و جمع هفته‌ها کامل', await p.evaluate(() => rrpBuckets(rrpD, 'w').reduce((a, x) => a + x.sum, 0) === rrpD.men && document.querySelectorAll('.rrp-z > div').length >= 4));
  t('روزهای قدیمی‌تر با یک دکمه', await p.evaluate(() => document.querySelectorAll('.rrp-d').length === 7)); await p.locator('[data-rrall]').click(); t('همهٔ روزها باز شد', await p.evaluate(() => document.querySelectorAll('.rrp-d').length >= rrpD.n)); t('صفحه پهن‌تر از پنجره نمی‌شود', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const step = d => p.evaluate(d => document.querySelector('[data-rvstep="' + d + '"]').click(), d), m0 = await p.evaluate(() => faParts(todayShamsi()).slice(0, 2)); await step(-1);
  t('فلش ماه: ماه تقویمی قبل، کامل', await until(p, m => { const a = faParts(rrpD.K[0]), n = m[1] === 1 ? 12 : m[1] - 1; return rangeMonth && a[1] === n && a[2] === 1 && rrpD.K.length >= 29; }, m0)); await step(1); t('فلش جلو: همین ماه تا امروز، بعدش سی روز آخر', await until(p, m => faParts(rrpD.K[0])[1] === m[1] && faParts(rrpD.K[0])[2] === 1, m0)); await step(1); await until(p, () => !rangeMonth && rrpD.K.length === 30);
  await until(p, () => !!document.querySelector('.rrp-z > div')); await p.locator('.rrp-z > div').nth(1).click(); t('زدن هفته، گزارش همان هفته', await until(p, () => rangeMode === 'custom' && rrpD.K.length === 7 && !!document.querySelector('.rrp')));
  const d = await p.evaluate(() => { const c = document.querySelectorAll('.rrp-t .c')[2]; return [c.dataset.rrgo.split('|')[0], +toEn(c.querySelector('b').textContent)]; }); await p.locator('.rrp-t .c').nth(2).click(); t('زدن ستون روز، گزارش همان روز با همان عدد', await until(p, d => rangeMode === 'day' && drpD && dayKey(drpD.date) === dayKey(d[0]) && drpD.men === d[1], d), d);
  /* سه‌ماهه و سالانه: ستون هفته و ماه، عدد کل دست نمی‌خورد */
  t('سه‌ماهه: ستون هفته', await go(p, 'quarter', [85, 95]) && await p.evaluate(() => rrpD.B[0].k === 'w' && rrpD.B.reduce((a, x) => a + x.sum, 0) === rrpD.men)); t('سالانه: ستون ماه', await go(p, 'year', [360, 367]) && await p.evaluate(() => rrpD.B[0].k === 'm' && rrpD.B.reduce((a, x) => a + x.sum, 0) === rrpD.men));
  /* نوار تاریخ فقط در گزارش‌هایی که به تاریخ وابسته‌اند */
  const bar = k => p.evaluate(async k => { document.querySelector('#viewKindCaps [data-kind="' + k + '"]').click(); await new Promise(r => setTimeout(r, 900)); return !!document.getElementById('viewDate').offsetParent; }, k), B = {}; for(const k of ['mnt', 'cf', 'hse', 'intro', 'hr', 'daily']) B[k] = await bar(k);
  t('نوار تاریخ فقط برای گزارش‌های تاریخ‌دار', !B.mnt && !B.cf && !B.hse && !B.intro && B.hr && B.daily, B); await p.context().close();
  /* گوشی */
  p = await start(Object.assign({}, devices['iPhone 13'])); await go(p, 'week', [7, 7]); const fit = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.rrp-r, .rrp-d, .rrp-t, .rrp-y > div')].every(r => { const b = r.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.height > 0; }));
  t('گوشی هفتگی: بی اسکرول افقی', await fit()); await p.locator('.rrp-r .rrp-w').first().tap(); t('گوشی: پنجرهٔ پیمانکار', await until(p, () => !!document.querySelector('#drpM .rrp-j'))); await p.locator('#drpM [data-fxx]').first().tap(); await go(p, 'month', [28, 31]); t('گوشی ماهانه: بی اسکرول افقی', await fit());
  t('بی خطای مرورگر', !E.length, E.slice(0, 3)); console.log('rangerep: ' + ok + ' درست، ' + bad + ' خطا'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message.slice(0, 300)); process.exit(1); });
