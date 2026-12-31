/* آزمون تقویم کاری: تعطیلی رسمی سال، تعطیل کردن چند روز با علت، کاری کردن یک تعطیل رسمی، رسیدن به کاربر دیگر، و اثرش در
   یادآوری گزارش، حضور پرسنل، کارکرد کارگر و تقویم انتخاب تاریخ. ساعت ساختگیِ آزمون روی T0 است.
   استفاده: node tools/test/workcal.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium, devices } = require('playwright'), M = require('./mocksrvPersist.js');
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', A = 'آقای کاوه رستمی', B = 'آقای بهرام نیک‌پور';
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p; const ok = (t, v, x) => { n++; if(!v){ bad++; console.log('✗ ' + t + (x == null ? '' : '  ' + JSON.stringify(x))); } };
  const until = async f => { for(let i = 0; i < 80; i++){ if(await Promise.resolve(f()).catch(() => 0)) return true; await p.waitForTimeout(100); } return false; }, ev = (f, a) => p.evaluate(f, a), W = '#wclModal ';
  const open = async (who, o) => { process.env.WHO = who; const c = await b.newContext(o || {viewport: {width: 1440, height: 900}}); p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => ok('خطای صفحه: ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر', false); d.dismiss(); }); await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, who);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 25000}); };
  const win = async () => { await ev(() => window.acOpen('prj')); await p.locator('#acM [data-acrun="wcal"]').click(); await p.waitForSelector(W + '.wcl-m.cur'); }, day = s => p.locator(W + '.wcl-ms [data-wcld="' + s + '"]').click(), save = async () => { await p.click(W + '[data-wcls]'); return until(() => ev(() => !document.querySelector('#wclModal .wcl-d'))); };

  await open(A); await win(); const y = await ev(() => +toEn(todayShamsi()).slice(0, 4));
  ok('دوازده ماه و جمع روزهای کاری یکی است', await ev(() => { const T = Array.from(document.querySelectorAll('#wclModal .wcl-m small')).map(x => parseInt(toEn(x.textContent))); return T.length === 12 && document.querySelector('#wclModal .wcl-hd p').textContent.startsWith(toFa(T.reduce((a, b) => a + b, 0)) + ' روز کاری'); }));
  ok('فهرست سال با تقویم یکی است', await ev(y => { let k = 0; for(let m = 1; m <= 12; m++) k += monthWork(y, m).H.length; return k >= 24 && document.querySelectorAll('#wclModal .wcl-l li').length === k; }, y));
  ok('چیزی بیرون نزد', await ev(() => document.documentElement.scrollWidth <= innerWidth + 1));
  /* چند روز تعطیلی اعلام‌شده */
  const free = await ev(y => { for(let d = 5; d < 25; d++) if([0, 1].every(i => !isOffFa(holKey(y, 2, d + i)))) return d; }, y), k = await ev(([y, d]) => [holKey(y, 2, d), holKey(y, 2, d + 1)], [y, free]);
  const w0 = await ev(y => monthWork(y, 2).work, y); await day('2/' + free); await p.click(W + '[data-wclo="1"]'); await p.fill(W + '[data-wclw]', 'آلودگی هوا');
  await p.fill(W + '[data-wclt]', k[0].replace(/\d+$/, '01')); await p.locator(W + '[data-wclw]').click(); await p.click(W + '[data-wcls]'); ok('پایان پیش از شروع پذیرفته نمی‌شود', await p.locator(W + '.fld-miss').count() > 0);
  await p.fill(W + '[data-wclt]', k[1]); await p.locator(W + '[data-wclw]').click(); ok('ذخیرهٔ تعطیلی', await save());
  ok('هر دو روز تعطیل شد و روز کاری ماه کم شد', await ev(([k, y, w0]) => k.every(x => holidayAt(x) === 'آلودگی هوا' && isOffFa(x)) && monthWork(y, 2).work === w0 - 2, [k, y, w0])); ok('در فهرست آمد', await ev(() => document.querySelectorAll('#wclModal .wcl-l li .c').length === 2));
  /* تعطیل رسمی که این‌جا روز کاری است */
  await day('11/22'); await p.click(W + '[data-wclo="0"]'); ok('ذخیرهٔ روز کاری', await save()); ok('۲۲ بهمن کاری شد', await ev(y => !holidayAt(holKey(y, 11, 22)), y));
  ok('بیش از یک ردیف برای سال ساخته نشد', await until(() => M.tables.lists.filter(r => r.kind === 'قوانین سامانه' && /^off/.test(r.value)).length === 1));
  /* اثر در حساب‌ها */
  ok('مهلت روز کاری از تعطیلی می‌گذرد', await ev(k => { const a = normDate(faAddDays(k[0], -1)); return ckmLim(a, 1) >= 3; }, k)); ok('یادآوری گزارش در تعطیلی نمی‌رود', await ev(k => pastDeadline(k[0]) === false, k)); ok('حضور پرسنل: تعطیل، نه غایب', await ev(k => axOff(k[0]), k));
  ok('کارگر بی‌ثبت: پیش‌فرض مثل قبل حاضر', await ev(k => wrkCountsAt(k[0], null), k)); await p.locator(W + '[data-wclk="wrkHolOff"]').evaluate(x => x.closest('label').click()); ok('با قاعدهٔ روشن شمرده نمی‌شود، با ثبت می‌شود', await until(() => ev(k => !wrkCountsAt(k[0], null) && wrkCountsAt(k[0], {}), k)));
  await p.locator(W + '[data-wclk="holOff"]').evaluate(x => x.closest('label').click()); ok('خاموش کردن اثر تعطیلی', await until(() => ev(k => !isOffFa(k[0]) && holidayAt(k[0]) !== '', k))); await p.locator(W + '[data-wclk="holOff"]').evaluate(x => x.closest('label').click()); await until(() => ev(k => isOffFa(k[0]), k));
  /* کاربر دیگر، گوشی */
  await open(B, {...devices['iPhone 13']}); ok('به کاربر دیگر رسید', await until(() => ev(([k, y]) => holidayAt(k[0]) === 'آلودگی هوا' && !holidayAt(holKey(y, 11, 22)), [k, y])));
  await open(A, {...devices['iPhone 13']}); await until(() => ev(k => !!holidayAt(k[0]), k)); await win(); ok('گوشی: یک ماه در هر نگاه', await ev(() => Array.from(document.querySelectorAll('#wclModal .wcl-m')).filter(x => x.offsetWidth).length === 1)); ok('گوشی: چیزی بیرون نزد', await ev(() => document.documentElement.scrollWidth <= innerWidth + 1));
  const m0 = await p.textContent(W + '.wcl-y b'); await p.click(W + '[data-wcln="1"]'); ok('گوشی: ماه بعد', await p.textContent(W + '.wcl-y b') !== m0);
  /* برگشت به تقویم رسمی */
  await p.locator(W + '.wcl-l [data-wcld="2/' + free + '"]').click(); await p.fill(W + '[data-wclt]', k[1]); await p.locator(W + '.wcl-d header b').click(); await p.click(W + '[data-wclr]'); ok('برگشت به تقویم رسمی', await until(() => ev(k => k.every(x => !holidayAt(x)), k)));
  await b.close(); console.log('workcal: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
