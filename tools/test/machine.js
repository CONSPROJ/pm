/* آزمون ماشین‌آلات و کارت دستگاه: دستگاه تازه، چک‌لیست شروع، کارکرد، اصلاح و حذف، خرابی و تعمیر، هزینه، اپراتور، مدرک و تحویل واقعاً ثبت شود؛
   ویرایش مشخصات چیزی از دستگاه را گم نکند و نوشتهٔ کاربر کد نشود. سرور ساختگیِ ماندگار (mocksrvPersist.js).
   استفاده: node tools/test/machine.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium, devices } = require('playwright'); const M = require('./mocksrvPersist.js'); const N = M.tables.nudges;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ADM = 'آقای کاوه رستمی', C = '#ctProfModal';
const recs = k => N.filter(r => r.kind === k && /^\{/.test(r.message)).map(r => JSON.parse(r.message))   /* خبر خرابی هم با همین نوع می‌آید، ولی متن ساده است */,
  item = () => recs('ماشین‌آلات').find(o => /آزمون/.test(o.n)), logs = t => recs('کارکرد ماشین').filter(o => o.t === t && item() && o.m === item().c);
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p; const ok = (t, v) => { n++; if(!v){ bad++; console.log('✗ ' + t); } };
  const until = async f => { for(let i = 0; i < 60; i++){ if(await Promise.resolve().then(f).catch(() => 0)) return true; await p.waitForTimeout(120); } return false; }, has = r => until(async () => r.test(await p.innerText(C)));
  const start = async o => { if(p) await p.context().close(); process.env.WHO = ADM; p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok('خطای صفحه: ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر: ' + d.message(), false); d.dismiss(); }); await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, ADM);
    await p.goto(URL_); await p.waitForFunction(() => window.mcOpen && window.__listsSrv && !document.getElementById('pmBoot'), null, {timeout: 25000}); };
  /* فرم: v خانهٔ اصلی، x خانه‌های دیگر */
  const form = async (v, x) => { await p.waitForSelector('#askM'); if(v != null) await p.fill('#askM [data-askv]', v); for(const k in x || {}){ const s = '#askM [data-askx="' + k + '"]'; if(await p.$eval(s, e => e.tagName) === 'SELECT') await p.selectOption(s, x[k]); else await p.fill(s, x[k]); } await p.click('#askM [type=submit]'); };
  const tap = s => p.locator(C + ' ' + s + ':visible').first().click(), go = k => tap('[data-ckvgo="' + k + '"]'), tab = k => tap('[data-ckct="' + k + '"]'), shut = () => until(async () => !(await p.$('#askM'))), day = d => p.evaluate(x => normDate(faAddDays(todayShamsi(), x)), d);

  await start({viewport: {width: 1360, height: 900}}); await p.evaluate(() => { switchTab('tasks'); wsSet('mc'); }); await p.click('#mcArea [data-mcnew]');
  await form('تاورکرین آزمون <img src=x onerror=window.__x=1>', {type: 'تاورکرین', owner: 'شرکت بالابر', plate: 'TC-1', rate: '1000000', svc: '100'}); ok('دستگاه ثبت شد و کارتش باز شد', await until(() => !!item()) && await has(/مورد تا شروع کار/));
  ok('عنوان کد نمی‌شود', !(await p.evaluate(() => window.__x)) && !(await p.$('img[src="x"]')));
  await go('chk:load'); ok('آزمایش بار تیک خورد', await until(() => item().chk && item().chk.load)); await go('op:'); await form('رضا نوری', {ce: await day(12), tel: '09121112233'}); ok('اپراتور ثبت شد', await until(() => (item().ops || []).length === 1) && await has(/گواهی ۱۲ روز دیگر/)); await shut();
  await tap('[data-ckvgo^="ok:"]'); await p.locator('#askConfirmModal button', {hasText: 'شروع شود'}).click(); ok('اجازهٔ شروع ثبت شد', await until(() => !!item().ok) && await has(/آمادهٔ کار/));
  /* کارکرد: ساعت نادرست پذیرفته نمی‌شود، ثبت، اصلاح، حذف */
  const lg = t => tap('[data-mclog^="' + t + '|"]'); await lg('work'); await form('30'); ok('بیش از ۲۴ ساعت پذیرفته نشد', await p.isVisible('#askM .ask-e')); await form('8', {act: 'بالا بردن میلگرد', ctr: 'تأسیسات نوین', date: await day(-1)}); ok('کارکرد ثبت شد', await until(() => logs('work').length === 1 && logs('work')[0].h === 8) && await has(/بالا بردن میلگرد/)); ok('اپراتور خودکار پر شد', logs('work')[0].op === 'رضا نوری'); await shut();
  await tap('[data-mcled]'); await form('90'.slice(0, 1)); ok('کارکرد اصلاح شد', await until(() => logs('work')[0].h === 9)); await shut(); ok('سرویس ساعتی شمرده شد', await has(/۹۱ ساعت مانده/));
  await lg('work'); await form('2'); await until(() => logs('work').length === 2); await shut(); await tap('[data-mcldel]'); await p.locator('#askConfirmModal button', {hasText: 'حذف'}).first().click(); ok('کارکرد حذف شد', await until(() => logs('work').length === 1));
  /* ویرایش مشخصات چیزی را گم نمی‌کند */
  await go('item:'); await form(null, {loc: 'محور ۳'}); ok('محل ثبت شد و اپراتور و نرخ ماند', await until(() => item().loc === 'محور ۳' && item().ops.length === 1 && item().rate === 1000000 && item().svc === 100 && !!item().ok)); await shut();
  /* خرابی، قدم تعمیر، تعمیر */
  await lg('down'); await form('موتور نمی‌چرخد', {rp: 'خدمات بالابر', rd: await day(2)}); ok('خرابی ثبت شد', await until(() => logs('down').length === 1) && await has(/خراب، از امروز/)); ok('به مسئول ماشین‌آلات خبر رفت', await until(() => N.some(r => String(r.title).includes('خرابی تاورکرین آزمون')))); await shut();
  await go('sg:see'); ok('بازدید ثبت شد', await until(() => logs('down')[0].sg && logs('down')[0].sg.see) && await has(/قطعه رسید/)); await tap('[data-mcfix]'); await form('5', {cost: '5000000'}); ok('تعمیر ثبت شد', await until(() => !!logs('down')[0].fixed && logs('down')[0].h === 5 && logs('down')[0].cost === 5000000) && await has(/آمادهٔ کار/)); await shut();
  /* هزینه، سرویس، مدرک */
  await tab('fin'); await lg('exp'); await form('گازوئیل', {cost: '2000000'}); ok('هزینهٔ جاری ثبت شد', await until(() => logs('exp').length === 1)); ok('جمع هزینه درست است', await until(() => p.evaluate(() => ckc.D.sum === 9 * 1000000 + 5000000 + 2000000))); await shut();
  await tab('svc'); await lg('svc'); await form('روغن', {nx: await day(5)}); ok('سرویس و سررسید بعدی ثبت شد', await until(() => logs('svc').length === 1) && await has(/۵ روز مانده/)); await shut();
  await tab('docs'); await go('doc:گواهی سلامت'); await form(null, {e: await day(-3)}); ok('مدرک تمام‌شده دیده می‌شود', await until(() => (item().doc || []).length === 1) && await has(/۳ روز پیش تمام شده/)); await shut();
  /* تحویل و برگشت، فهرست صفحه */
  await tap('[data-ckcmenu]'); await go('ret:'); await form(null); ok('تحویل ثبت شد', await until(() => item().off === true && !!item().ret)); await shut(); await tab('all'); await go('back:'); await p.locator('#askConfirmModal button', {hasText: 'برگشت'}).first().click(); ok('به کار برگشت', await until(() => !item().off && !item().ret));
  await tap('[data-ctx]'); await p.fill('#mcArea [data-mcq]', 'آزمون'); ok('جست‌وجو', await until(async () => (await p.locator('#mcArea .ckv-l').count()) === 1) && await p.evaluate(() => document.activeElement.matches('[data-mcq]'))); await p.click('#mcArea [data-mctab="hist"]'); ok('همهٔ سوابق', await until(async () => (await p.locator('#mcArea .ckv-g').count()) >= 4));
  await p.click('#mcArea [data-mcopen]'); ok('از سوابق کارت باز می‌شود', await has(/مشخصات/));
  /* از «ثبت تازه»: دستگاه پرسیده می‌شود و از پیش انتخاب نشده */
  await p.evaluate(() => { document.querySelector('#ctProfModal').remove(); mc.items.push({id: 'zz', c: 'MC-0099', n: 'لودر', type: 'لودر'}); mc.t = Date.now(); mcSetTab('log'); }); await form('3'); ok('بی‌انتخاب دستگاه ثبت نمی‌شود', await p.isVisible('#askM .ask-e') && await p.$eval('#askM [data-askx="m"]', e => !e.value));
  /* گوشی */
  await start(devices['iPhone 13']); const c = item().c; for(const t of ['all', 'work', 'svc', 'fin', 'docs', 'log']){ await p.evaluate(([c, t]) => mcOpen(c, t), [c, t]); await p.waitForSelector(C + ' .ckc'); await p.waitForTimeout(250); ok('گوشی: به پهلو نمی‌لغزد (' + t + ')', await p.evaluate(() => { const c = document.querySelector('#ctProfModal .ckc-b'); return c.scrollWidth <= c.clientWidth + 1; })); }
  console.log('ماشین‌آلات: ' + n + ' آزمون، ' + bad + ' خطا'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message); process.exit(1); });
