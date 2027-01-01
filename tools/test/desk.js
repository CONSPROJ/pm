/* آزمون بخش‌های میز کار که دفتر نیستند: پیشرفت فیزیکی (شروع از روی فعالیت‌ها، ثبت درصد، چند طبقه، پیمانکار، برگشت گوشی)،
   همهٔ پروژه‌ها (با سرور و بی‌سرور) و مرخصی (آنچه منتظر شماست اول).
   استفاده: node tools/test/desk.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium, devices } = require('playwright'); const M = require('./mocksrvPersist.js'); const L = M.tables.lists;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ADM = 'آقای کاوه رستمی', ENG = 'آقای بهرام نیک‌پور', DESK = {viewport: {width: 1360, height: 900}}, PG = 'پیشرفت تخصص';
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p;
  const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } };
  const until = async f => { for(let i = 0; i < 50; i++){ if(await f()) return true; await p.waitForTimeout(120); } return false; };
  const as = async (who, o) => { if(p) await p.context().close(); process.env.WHO = who; who === ADM ? delete process.env.NONADMIN : process.env.NONADMIN = '1'; p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok('خطای صفحه (' + who + '): ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر: ' + d.message(), false); d.dismiss(); }); await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, who);
    await p.goto(URL_); await p.waitForFunction(() => window.regOpen && window.__listsSrv && !document.getElementById('pmBoot'), null, {timeout: 25000}); };
  const rows = () => L.filter(r => r.kind === PG).map(r => { const a = r.value.split('¦'); return {s: a[0], f: a[1], l: a[2], o: JSON.parse(a.slice(3).join('¦'))}; }), at = (s, f, l) => (rows().find(r => r.s === s && r.f === f && r.l === (l || '')) || {o: {}}).o.p;
  const open = async () => { await p.evaluate(() => { switchTab('tasks'); wsSet('pgp'); }); await p.waitForSelector('#pgBody .pgw'); }, cell = (s, f) => p.locator('#pgArea .pgt [data-pgs="' + s + '"][data-pgc="' + f + '"]');

  /* شروع: تخصص‌ها از فعالیت‌ها پیشنهاد می‌شود و درصد شروع همان درصد فعالیت‌هاست */
  await as(ADM, DESK); await open(); await p.waitForSelector('#pgArea .pgk-i'); const sug = await p.evaluate(() => pgFromTasks().map(x => [x.s, x.f.filter(y => y[1] > 0).length])); ok('تخصص‌ها از فعالیت‌ها پیدا شد', sug.length > 2 && sug.some(x => x[1] > 0));
  await p.fill('#pgArea [data-pgkn]', 'گچ‌کاری، <img src=x onerror=window.__x=1>'); await p.click('#pgArea .pgk [type=submit]'); await p.waitForSelector('#pgArea .pgt');
  const full = sug.find(x => x[1] > 0)[0]; ok('درصد شروع نشست', rows().filter(r => r.s === full && r.o.p > 0).length === sug.find(x => x[0] === full)[1]); ok('تخصص نوشته‌شده هم آمد', rows().some(r => r.s === 'گچ‌کاری')); ok('نام تخصص کد نمی‌شود', !(await p.evaluate(() => window.__x)) && !(await p.$('#pgArea img[src="x"]')));
  ok('درصد کل با حساب سامانه یکی است', await p.evaluate(() => document.querySelector('.pgh-n b').textContent === toFa(pgAllPct()) + '٪'));
  /* یک خانه: لغزنده، محل جدا و عدد نادرست */
  const F = await p.evaluate(() => { const f = spFloors().find(x => spL1(x.key).length > 1); return {k: f.key, l: spL1(f.key).map(o => o.v), all: spFloors().map(x => x.key)}; }); await cell('گچ‌کاری', F.k).click(); await p.click('#pgM [data-pgq="50"]'); ok('عدد بزرگ همان لحظه عوض می‌شود', /۵۰/.test(await p.innerText('#pgM [data-pgo]'))); await p.click('#pgM [type=submit]');
  ok('درصد طبقه ثبت شد', await until(() => at('گچ‌کاری', F.k) === 50)); ok('خانهٔ جدول عوض شد', await until(async () => (await cell('گچ‌کاری', F.k).innerText()).trim() === '۵۰'));
  await cell('گچ‌کاری', F.k).click(); await p.locator('#pgM details summary').click(); await p.locator('#pgM [data-pgl]').first().fill('۱۲۰'); await p.click('#pgM [type=submit]'); ok('بیش از ۱۰۰ پذیرفته نشد', await p.isVisible('#pgM .ask-e')); await p.locator('#pgM [data-pgl]').first().fill('۱۰۰'); await p.click('#pgM [type=submit]');
  ok('درصد یک محل جدا ثبت شد', await until(() => at('گچ‌کاری', F.k, F.l[0]) === 100)); const mean = Math.round((100 + 50 * (F.l.length - 1)) / F.l.length); ok('میانگین طبقه', await until(async () => (await cell('گچ‌کاری', F.k).innerText()).trim() === String(mean).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])) && mean !== 50);
  /* تخصص: پیمانکار و یک درصد برای چند طبقه */
  await p.locator('#pgArea .rv-b', {hasText: 'گچ‌کاری'}).click(); await p.waitForSelector('#pgArea .rv-bk'); await p.click('#pgArea [data-pgctr]'); await p.click('#askM [type=submit]'); ok('پیمانکار بی‌نام پذیرفته نشد', await p.isVisible('#askM .ask-e')); await p.fill('#askM [data-askx="c"]', 'شرکت آرمان سازه'); await p.locator('#askM [data-askck]').first().evaluate(c => c.click()); await p.click('#askM [type=submit]');
  ok('محدودهٔ پیمانکار ثبت شد', await until(() => L.some(r => r.kind === 'محدودهٔ پیمانکار' && r.value.startsWith('شرکت آرمان سازه¦گچ‌کاری¦') && r.value.includes(F.all[0]))));
  await p.click('#pgArea [data-pgmany]'); await p.waitForSelector('#askM'); await p.fill('#askM [data-askv]', '۸۰'); await p.evaluate(() => document.querySelectorAll('#askM [data-askck]').forEach(c => c.click())); await p.click('#askM [type=submit]'); await p.waitForSelector('#askConfirmModal'); await p.locator('#askConfirmModal button', {hasText: 'همه یک عدد'}).click();
  ok('همهٔ طبقه‌ها یک عدد گرفتند و عدد جدای محل برداشته شد', await until(() => F.all.every(k => at('گچ‌کاری', k) === 80) && at('گچ‌کاری', F.k, F.l[0]) == null)); ok('درصد تخصص', await until(async () => /۸۰/.test(await p.innerText('.pgh-n b'))));
  /* گوشی: «برگشت» از یک تخصص به نمای کل */
  await as(ADM, devices['iPhone 13']); await open(); await p.waitForSelector('#pgArea .rv-b'); await p.waitForTimeout(500); await p.locator('#pgArea .rv-b').first().click(); await p.waitForSelector('#pgArea .rv-bk'); await p.waitForTimeout(500); await p.goBack(); ok('برگشت گوشی: تخصص ← نمای کل', await until(async () => !!(await p.$('#pgArea .pgt'))));
  ok('صفحه به پهلو نمی‌لغزد', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));

  /* چیدمان میز کار: «پیگیری و هماهنگی» هم مثل بقیه جابه‌جا و پنهان می‌شود، و هر فلش واقعاً یک ردیف جابه‌جا می‌کند */
  await as(ADM, DESK); await p.evaluate(() => { switchTab('tasks'); wsSet(''); }); await p.waitForSelector('#wsList .hub-ro[data-hubro="fol"]');
  const cards = () => p.evaluate(() => Array.from(document.querySelectorAll('#wsList .hub-ro[data-hubro]'), x => x.dataset.hubro).filter(k => k !== 'pin')), lis = () => p.evaluate(() => Array.from(document.querySelectorAll('#wsLayM .ws-li'), x => x.dataset.wsk));
  ok('پیش از تغییر، پیگیری اول است', (await cards())[0] === 'fol'); await p.evaluate(() => wsLayEdit()); await p.waitForSelector('#wsLayM .ws-li'); const L0 = await lis(); ok('پیگیری در فهرست چیدمان هست', L0[0] === 'fol');
  for(let i = 1; i < L0.length; i++){ await p.click('#wsLayM [data-wsdn="fol"]'); ok('فلش پایین، ردیف ' + (i + 1), (await lis()).indexOf('fol') === i); }
  ok('ته فهرست فلش پایین خاموش است', await p.isDisabled('#wsLayM [data-wsdn="fol"]')); await p.click('#wsLayM [data-wsup="fol"]'); await p.click('#wsLayM [data-wslsave]');
  const want = L0.slice(1); want.splice(want.length - 1, 0, 'fol'); ok('میز کار همان ترتیب را گرفت', await until(async () => (await cards()).filter(k => L0.includes(k)).join() === want.join()));
  await p.evaluate(() => wsLayEdit()); await p.locator('#wsLayM [data-wson="fol"]').evaluate(c => c.click()); await p.click('#wsLayM [data-wslsave]'); ok('پیگیری پنهان شد', await until(async () => !(await cards()).includes('fol')));

  /* همهٔ پروژه‌ها: بی‌سرور واژهٔ فنی دیده نشود؛ با سرور آن‌که مشکل دارد اول باشد */
  await as(ADM, DESK); await p.evaluate(() => pfOpen()); await p.waitForSelector('#pfM .pfc'); ok('بی‌سرور: کارت پروژه هست و نام فایل فنی نیست', !/sql|undefined|NaN/i.test(await p.innerText('#pfM')));
  await p.evaluate(() => { document.getElementById('pfM').remove(); const f = supaFetch; supaFetch = (u, o) => /pm_portfolio/.test(u) ? Promise.resolve({ok: true, projects: [{id: 'p1', name: 'الف', sch_pct: 40, budget: 0}, {id: 'p2', name: 'ب', risk_hi: 4, delay_days: 12, budget: 10, actual: 13}]}) : f(u, o); return pfOpen(); });
  ok('پروژهٔ پرمشکل اول است', await until(async () => /ب/.test(await p.locator('#pfM .pfc header b').first().innerText().catch(() => '')) && /۱۳۰٪/.test(await p.locator('#pfM .pfc').first().innerText()))); ok('پروژهٔ دیگر دکمهٔ باز کردن دارد', await p.locator('#pfM [data-pfgo="p2"]').count() === 1 && await p.locator('#pfM [data-pfgo="p1"]').count() === 0);

  /* مرخصی: درخواست منتظر، پیش از فرم خود مدیر */
  await p.evaluate(() => { document.getElementById('pfM').remove(); wsSet('leave'); }); await p.waitForSelector('#lvHost'); await p.evaluate(([e, a]) => { const d = todayShamsi(); leaveRows = [{id: 'q1', who: e, t: 'day', from: d, to: d, st: 'pending', at: new Date().toISOString()}, {id: 'q2', who: 'آقای فرهادی', t: 'day', from: d, to: d, st: 'ok', by: a}]; lvState.view = 'wait'; leaveRepaint(); }, [ENG, ADM]);
  ok('درخواست منتظر بالای فرم است', await p.evaluate(() => { const h = document.getElementById('lvHost'), a = h.querySelector('[data-lvok]'), f = h.querySelector('.lv-form'); return !!a && !!(a.compareDocumentPosition(f) & 4); })); ok('کسی که همان روز نیست گفته می‌شود', /هم‌زمان نیست: آقای فرهادی/.test(await p.innerText('#lvHost')));
  await b.close(); console.log('desk: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n').slice(0, 5).join(' | ')); process.exit(1); });
