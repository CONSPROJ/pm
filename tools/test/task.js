/* آزمون کارت فعالیت: شروع، درصد، مانع، نظر، پایان، برگشت و تأیید واقعاً ثبت شود، کارت همان لحظه عوض شود و جای خود را نگه دارد؛
   زنجیرهٔ پیش‌نیاز میان کارت‌ها جابه‌جا شود و نوشتهٔ کاربر کد نشود. سرور ساختگیِ ماندگار (mocksrvPersist.js).
   استفاده: node tools/test/task.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium, devices } = require('playwright'); const M = require('./mocksrvPersist.js'); const TK = M.tables.tasks, L = M.tables.lists;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ADM = 'آقای کاوه رستمی', ENG = 'آقای بهرام نیک‌پور', C = '#ctProfModal';
const add = o => { const r = Object.assign({title: '', created_by: ADM, approved: true, owner1: ENG, owner2: '', side: 'تأسیسات نوین', position: 'طبقه 5', done: false, doing: false, not_done: true, start_date: M.addDays(M.T0, 2), due_date: M.addDays(M.T0, 20), blockers: '', category: 'تأسیسات', floor: '5'}, o); TK.unshift(r); return r; };
const A = add({id: 9001, title: 'لوله‌کشی آزمون <img src=x onerror=window.__x=1>'}), B = add({id: 9002, title: 'کاشی‌کاری آزمون', start_date: M.addDays(M.T0, 21), due_date: M.addDays(M.T0, 40), deps: [{id: '9001', t: 'FS', lag: 0}]}), G = add({id: 9003, title: 'ارسال برنامه', side: 'فعالیت عمومی', owner1: ADM, position: '', floor: '', category: '', done: true, not_done: false, approved: false, done_date: M.T0});
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p; const ok = (t, v) => { n++; if(!v){ bad++; console.log('✗ ' + t); } };
  const until = async f => { for(let i = 0; i < 60; i++){ if(await Promise.resolve(f()).catch(() => 0)) return true; await p.waitForTimeout(120); } return false; }, txt = () => p.innerText(C), has = r => until(async () => r.test(await txt()));
  const start = async o => { if(p) await p.context().close(); process.env.WHO = ADM; p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok('خطای صفحه: ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر: ' + d.message(), false); d.dismiss(); }); await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, ADM);
    await p.goto(URL_); await p.waitForFunction(() => window.cktOpen && window.__listsSrv && !document.getElementById('pmBoot') && taskById('9001'), null, {timeout: 25000}); };
  const open = (id, tab) => p.evaluate(([i, t]) => cktOpen(i, t), [String(id), tab]).then(() => p.waitForSelector(C + ' .ckc')), act = k => p.locator(C + ' [data-cka="' + k + '"]:visible').first().click(), kind = k => L.filter(r => r.kind === k).map(r => r.value), tab = k => p.locator(C + ' [data-ckct="' + k + '"]').first().click();
  const pct = async v => { await act('pct'); await p.click('#ckaP [data-v="' + v + '"]'); await p.click('#ckaP [type=submit]'); };

  await start({viewport: {width: 1360, height: 900}}); await open(9001);
  ok('عنوان کد نمی‌شود', !(await p.evaluate(() => window.__x)) && !(await p.$(C + ' img[src="x"]'))); ok('پیمانکار دیده می‌شود', await has(/تأسیسات نوین/)); ok('کار بعدی دیده می‌شود', await has(/کاشی‌کاری آزمون/));
  await act('go'); ok('شروع کار ثبت شد', await until(() => A.doing === true && A.not_done === false)); ok('کارت همان لحظه «در حال انجام» شد', await has(/در حال انجام/));
  /* درصد: ثبت، نشان دادن همان لحظه، و ماندن جای صفحه و زبانه */
  await pct(50); ok('درصد ثبت شد', await until(() => p.evaluate(() => tpNow('9001').p === 50))); ok('درصد روی کارت آمد', await has(/۵۰٪ انجام شده/));
  await tab('blk'); await p.locator(C + ' [data-ckabl="add:"]:visible').first().click(); await p.waitForSelector('#askM'); await p.click('#askM [type=submit]'); ok('مانع بی‌شرح پذیرفته نشد', await p.isVisible('#askM .ask-e')); await p.fill('#askM [data-askv]', 'لوله در انبار نیست'); await p.click('#askM [type=submit]');
  ok('مانع ثبت شد', await until(() => p.evaluate(() => tbOf('9001').some(x => x.open && /انبار/.test(x.text))))); ok('مانع روی کارت آمد و زبانه ماند', await has(/لوله در انبار نیست/) && await p.evaluate(() => ckc.tab === 'blk'));
  await p.locator(C + ' [data-ckabl^="res:"]').first().click(); await p.waitForSelector('#askM'); await p.fill('#askM [data-askv]', 'خریده شد'); await p.click('#askM [type=submit]'); ok('مانع رفع شد', await until(() => p.evaluate(() => tbOf('9001').length === 1 && !tbOf('9001')[0].open)) && await has(/خریده شد/));
  /* نوشتهٔ نیمه‌کارهٔ نظر با تازه شدن کارت نمی‌پرد */
  await tab('cm'); await p.waitForSelector(C + ' .cm-input'); await p.fill(C + ' .cm-input', 'نظر نیمه‌کاره'); await p.evaluate(async () => { await loadTasks(); cktSync(); }); await p.waitForTimeout(700); ok('نظر نیمه‌کاره می‌ماند', await p.inputValue(C + ' .cm-input') === 'نظر نیمه‌کاره');
  await p.click(C + ' .cm-send'); ok('نظر ثبت شد', await until(() => M.tables.nudges.some(x => JSON.stringify(x).includes('نظر نیمه‌کاره')))); ok('شمار نظر روی کارت آمد', await has(/نظر ۱/));
  /* ۱۰۰٪ می‌پرسد؛ پایان، بعد باز کردن دوباره با درصد واقعی */
  await tab('all'); await pct(100); await p.waitForSelector('#askConfirmModal'); ok('۱۰۰٪ بی‌پرسش کار را نبست', A.done === false); await p.locator('#askConfirmModal button', {hasText: 'تمام شد'}).click(); ok('پایان کار با تاریخ ثبت شد', await until(() => A.done === true && A.doing === false && !!A.done_date)); ok('کارت به «تمام شد» رفت', await has(/تمام شد/) && await has(/حالا می‌تواند شروع شود/));
  await p.evaluate(() => { const m = [...document.querySelectorAll('#ctProfModal [data-cka="back"]')][0]; m.click(); }); await p.waitForSelector('#askM'); await p.fill('#askM [data-askv]', 'تست فشار مانده'); await p.fill('#askM [data-askx="p"]', '۸۰'); await p.click('#askM [type=submit]');
  ok('کار دوباره باز شد', await until(() => A.doing === true && A.done === false)); ok('درصد واقعی نشست', await until(() => p.evaluate(() => tpNow('9001').p === 80)));
  /* زنجیره: کار بعدی و برگشت */
  await tab('plan'); await p.locator(C + ' [data-ckago="9002"]').first().click(); ok('کارت کار بعدی باز شد', await has(/کاشی‌کاری آزمون/) && await until(() => p.evaluate(() => ckc.D.id === '9002'))); ok('پیش‌نیاز در کار بعدی دیده می‌شود', await has(/لوله‌کشی آزمون/));
  await p.evaluate(() => document.querySelector('#ctProfModal [data-ctx]').click()); ok('بسته شد', await until(() => p.evaluate(() => !document.querySelector('#ctProfModal'))));
  /* فعالیت عمومی: منتظر تأیید، تأیید */
  await open(9003); ok('منتظر تأیید است', await has(/منتظر تأیید/)); await act('ok'); ok('تأیید ثبت شد', await until(() => G.approved === true && G.done === true)); ok('دیگر منتظر تأیید نیست', await until(async () => !/منتظر تأیید/.test(await txt()))); ok('درصد برای فعالیت عمومی ساخته نشد', !L.some(r => r.value.startsWith('9003')));
  ok('شناسهٔ ناموجود کارت باز نمی‌کند', await p.evaluate(() => cktOpen('nope') === false));
  /* گوشی */
  await start(devices['iPhone 13']); await open(9001); ok('گوشی: به پهلو نمی‌لغزد', await p.evaluate(() => { const c = document.querySelector('#ctProfModal .ckc'); return document.documentElement.scrollWidth <= innerWidth + 1 && c.scrollWidth <= c.clientWidth + 1; }));
  await p.waitForTimeout(500); await p.goBack(); ok('گوشی: برگشت، کارت را می‌بندد', await until(() => p.evaluate(() => !document.querySelector('#ctProfModal'))));
  await b.close(); console.log('task: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n').slice(0, 5).join(' | ')); process.exit(1); });
