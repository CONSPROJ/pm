/* آزمون گردش سند: نمودار همیشه افقی با مجموع دورها و نمای بزرگ؛ اصلاح مسیر روی خود نمودار (افزودن، حذف، برگرداندن، خطا، ذخیره)؛
   ارسال به افراد دیگر (هم‌زمان و به ترتیب) با تأیید و برگشت از دست گیرنده، و باز ماندن بازهٔ «دلخواه» کارت پیمانکار. سرور ساختگیِ ماندگار.
   استفاده: node tools/test/flow.js http://localhost:PORT/index.html [chart|path|send|range]   خروج غیرصفر = خراب */
const { chromium, devices } = require('playwright'); const M = require('./mocksrvPersist.js'), T = M.tables;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ONLY = process.argv[3], A = 'آقای کاوه رستمی', B = 'آقای بهرام نیک‌پور', C = 'آقای نیما توکلی', EN = v => String(v || '').replace(/[۰-۹]/g, x => '۰۱۲۳۴۵۶۷۸۹'.indexOf(x)), day = n => M.addDays(M.T0, n);
const keep = (k, L) => { const a = T[k], base = a[0]; a.length = 0; L.forEach(o => a.push(Object.assign({}, base, o))); return a; }, J = v => typeof v === 'string' ? JSON.parse(v || '[]') : v || [];
const LOG = [{to: 'بررسی داخلی', date: day(-60), by: A}, {type: 'rv-start', n: 1, date: day(-60), who: [B, C], by: A}, {type: 'rv-round', n: 1, who: [B, C], done: [B, C], from: day(-60), to: day(-50), days: 10, by: C}, {type: 'rv-start', n: 2, date: day(-50), who: [A], by: C, lvl: 1, step: 'مدیر پروژه'}, {from: 'بررسی داخلی', to: 'تأیید داخلی', date: day(-46), by: A}];
const base = {review: 'تأیید داخلی', sent_date: day(-61), date_fa: day(-61), due_date: '', reviewers: A, reviewers_done: A, internal_sent_date: day(-60), internal_ok_date: day(-46), party_sent_date: '', party_ok_date: '', client_sent_date: '', client_ok_date: '', addendum_no: '', owner: A};
const ST = keep('statements', [1, 2, 3].map(n => Object.assign({}, base, {id: 's' + n, number: String(n), party: 'گروه برق پارس', stage_log: JSON.stringify(LOG)}, n === 3 ? {review: 'تأیید پیمانکار', party_sent_date: day(-40), party_ok_date: day(-30), stage_log: JSON.stringify(LOG.concat([{from: 'تأیید داخلی', to: 'بررسی پیمانکار', date: day(-40), by: A}, {from: 'بررسی پیمانکار', to: 'تأیید پیمانکار', date: day(-30), by: A}]))} : {})));
['letters', 'designs', 'minutes'].forEach(k => { T[k].length = 0; });
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p; const ok = (t, v) => { n++; if(!v){ bad++; console.log('✗ ' + t); } };
  const until = async f => { for(let i = 0; i < 80; i++){ if(await Promise.resolve(f()).catch(() => 0)) return true; await p.waitForTimeout(100); } return false; }, ev = (f, a) => p.evaluate(f, a);
  const start = async (who, o) => { if(p) await p.context().close(); process.env.WHO = who; p = await (await b.newContext(o || {viewport: {width: 1440, height: 900}})).newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok('خطای صفحه: ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر', false); d.dismiss(); }); await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, who);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 25000}); };
  const card = async id => { await ev(i => ckdOpen('statement', i), id); await p.waitForSelector('.ckc .dhf'); await p.waitForTimeout(350); }, row = s => ({x0: Math.min(...s.map(r => r.y)), x1: Math.max(...s.map(r => r.y))});
  /* همهٔ ایستگاه‌ها در یک خط: بالای همه یکی و از راست به چپ */
  const flat = q => ev(q => { const L = [...document.querySelectorAll(q + ' .dhf > li')].map(x => x.getBoundingClientRect()); return L.length > 3 && L.every(r => Math.abs(r.top - L[0].top) < 2) && L.every((r, i) => !i || r.right <= L[i - 1].right - 40); }, q);
  const over = () => ev(() => document.documentElement.scrollWidth - innerWidth);

  if(!ONLY || ONLY === 'chart') for(const o of [null, {...devices['iPhone 13']}]){
    const t = o ? 'گوشی: ' : ''; await start(A, o); await card('s1');
    ok(t + 'نمودار افقی', await flat('.ckc')); ok(t + 'صفحه پهن نشد', await over() <= 1);
    ok(t + 'کمانک دو دور با مجموع ۱۴ روز', /بررسی داخلی ۲ دور، مجموع ۱۴ روز/.test(await ev(() => (document.querySelector('.ckc .dhf .gp.g0') || {}).textContent)));
    ok(t + 'مجموع هر مرحله', /بررسی داخلی ۱۴ روز۲ دور/.test(await ev(() => (document.querySelector('.ckc .dhs') || {}).textContent)));
    await p.locator('.ckc [data-dhbig]').click(); await p.waitForSelector('#dhBigM .dhf'); await p.waitForTimeout(350); ok(t + 'نمای بزرگ افقی', await flat('#dhBigM')); ok(t + 'نام کامل هر دو نفر', await ev(L => L.every(n => document.querySelector('#dhBigM .dhf').textContent.includes(n)), [B, C]));
    const w = () => ev(() => document.querySelector('#dhBigM .dhf > li').getBoundingClientRect().height), a = await w(); await p.click('#dhBigM [data-dhz="1"]'); ok(t + 'بزرگ‌تر شد', await w() > a * 1.15 && /۱۲۵/.test(await p.textContent('#dhBigM .dhz'))); await p.click('#dhBigM [data-dhz="-1"]'); await p.click('#dhBigM [data-dhz="-1"]'); ok(t + 'کوچک‌تر شد', await w() < a); ok(t + 'پنجره پهن نشد', await over() <= 1);
  }
  if(!ONLY || ONLY === 'path'){
    await start(A); await card('s2'); const E = '#pathEditModal ', open = async () => { await p.locator('.ckc [data-pathedit]').first().click(); await p.waitForSelector(E + '.dhf'); await p.waitForTimeout(300); }, li = () => ev(() => document.querySelectorAll('#pathEditModal .dhf > li:not(.gap)').length), st = () => p.textContent(E + '.pte-t');
    await open(); ok('ویرایش: سه ایستگاه افقی', await li() === 3 || await flat('#pathEditModal')); const n0 = await li(); ok('ذخیره تا تغییری نباشد بسته است', await p.isDisabled(E + '[data-pte="save"]'));
    /* افزودن مرحله در پایان */
    await p.locator(E + '[data-pteadd]').last().click(); ok('مرحله اضافه شد و باز است', await li() === n0 + 1 && /بررسی کارفرما/.test(await p.textContent(E + '.dhf .sel'))); ok('وضعیت تازه پیش از ذخیره', /بررسی کارفرما/.test(await st()));
    await p.click(E + '[data-pte="undo"]'); ok('برگرداندن', await li() === n0 && /تأیید داخلی/.test(await st())); await p.locator(E + '[data-pteadd]').last().click();
    /* تاریخ نادرست: خطا نوشته می‌شود و ذخیره نمی‌شود */
    const f = E + '[data-pted="from"]'; await p.fill(f, day(9)); await p.press(f, 'Enter'); await p.keyboard.press('Escape'); await p.waitForTimeout(150); if(!await p.locator(E).count()) ok('Escape پنجره را بست', false); await p.click(E + '[data-pte="save"]'); ok('تاریخ آینده ذخیره نشد', (await p.textContent(E + '.pte-e')).trim().length > 5 && ST[1].review === 'تأیید داخلی');
    await p.fill(f, day(-20)); await p.press(f, 'Enter'); await p.keyboard.press('Escape'); ok('خطا رفت', await until(async () => !(await p.textContent(E + '.pte-e')).trim()));
    /* حذف دور دوم بررسی و افزودن یک نفر به دور اول */
    await p.locator(E + '[data-ptesel="1"]').first().click(); await p.locator(E + '.pte-p [data-ptedel]').click(); ok('حذف مرحله', await li() === n0); await p.locator(E + '[data-ptesel="0"]').first().click(); await p.locator(E + '[data-pterm]').last().click(); ok('یک نفر برداشته شد', await ev(() => document.querySelectorAll('#pathEditModal .pte-pn').length === 1));
    await p.click(E + '[data-pte="save"]'); ok('ذخیره شد', await until(() => ST[1].review === 'بررسی کارفرما')); const L = J(ST[1].stage_log); ok('ستون‌ها با مسیر یکی است', EN(ST[1].client_sent_date) === EN(day(-20)) && EN(ST[1].internal_sent_date) === EN(day(-60)) && ST[1].reviewers === B); ok('تاریخچه: یک دور، بدون دور حذف‌شده', L.filter(x => !x.type && x.to === 'بررسی داخلی').length === 1 && !L.some(x => x.step === 'مدیر پروژه'));
    ok('پنجره بسته شد و پنجرهٔ علت نیامد', await until(() => ev(() => !document.getElementById('pathEditModal') && ![...document.querySelectorAll('#rjModal, #msgModal')].some(m => !m.hidden))));
    ok('نمودار کارت تازه شد', await until(() => ev(() => /بررسی کارفرما/.test(document.querySelector('.ckc .dhf').textContent) && !/مدیر پروژه/.test(document.querySelector('.ckc .dhf').textContent))));
    /* بستن با تغییر ذخیره‌نشده می‌پرسد */
    await open(); await p.locator(E + '[data-pteadd]').last().click(); await p.click(E + '[data-pte="x"]'); ok('پیش از بستن می‌پرسد', await until(() => p.locator('#askConfirmModal').isVisible())); await p.locator('#askConfirmModal button', {hasText: 'بدون ذخیره'}).click(); ok('بسته شد و چیزی عوض نشد', await until(async () => !await p.locator(E).count()) && ST[1].review === 'بررسی کارفرما');
  }
  if(!ONLY || ONLY === 'send'){
    const N = () => (T.nudges || []).map(x => JSON.stringify(x)), did = async id => { await card(id); await p.locator('.ckc [data-rvdid]').first().click(); }, box = '#stoModal ';
    /* به ترتیب: اول بهرام، بعد سارا */
    await start(A); await card('s1'); await p.locator('.ckc [data-sto]').click(); await p.waitForSelector(box + '.rf-pp'); ok('تا کسی انتخاب نشود بسته است', await p.isDisabled(box + '[data-stogo]')); ok('خودم در فهرست نیستم', await ev(a => ![...document.querySelectorAll('#stoModal [data-stop]')].some(x => x.dataset.stop === a), A));
    await p.locator(box + '[data-stop="' + B + '"]').click(); await p.fill('#stoQ', 'توکلی'); await p.locator(box + '[data-stop="' + C + '"]').click(); await p.locator(box + '[data-stoseq="1"]').click(); await p.fill('#stoNote', 'مبلغ ردیف ۴ را ببینید'); await p.click(box + '[data-stogo]');
    ok('سند نزد نفر اول رفت', await until(() => ST[0].review === 'بررسی داخلی' && ST[0].reviewers === B && !ST[0].reviewers_done)); ok('اعلان با یادداشت، فقط برای نفر اول', await until(() => N().some(x => x.includes(B) && x.includes('ردیف ۴'))) && !N().some(x => x.includes('"to_name":"' + C) && x.includes('ردیف ۴')));
    ok('نمودار: نفر دوم در راه است', await until(() => ev(() => [...document.querySelectorAll('.ckc .dhf li.next')].some(x => /توکلی/.test(x.textContent))))); ok('یادداشت روی نمودار', await ev(() => /ردیف ۴/.test(document.querySelector('.ckc .dhf').textContent)));
    await start(B); await did('s1'); ok('بعد از تأیید نفر اول، خودش به نفر دوم رسید', await until(() => ST[0].reviewers === C && ST[0].review === 'بررسی داخلی')); ok('از نفر اول چیزی پرسیده نشد', await ev(() => { const m = document.getElementById('hoModal'); return !m || m.hidden; }));
    await start(C); await did('s1'); await p.waitForSelector('#hoModal:not([hidden])'); ok('پایان گردش از پیش انتخاب است', await p.locator('#hoModal .ho-fin.on').count() === 1); await p.click('#hoModal [data-hogo]'); ok('دوباره تأیید داخلی شد', await until(() => ST[0].review === 'تأیید داخلی')); ok('دورها ماندند', J(ST[0].stage_log).filter(x => x.type === 'rv-round').length >= 3);
    /* هم‌زمان، بعد از تأیید پیمانکار: تأیید پیمانکار نمی‌پرد و برگشت با علت است */
    await start(A); await card('s3'); await p.locator('.ckc [data-sto]').click(); await p.waitForSelector(box + '.rf-pp'); for(const x of [B, C]) await p.locator(box + '[data-stop="' + x + '"]').click(); await p.click(box + '[data-stogo]'); ok('نزد هر دو رفت', await until(() => ST[2].review === 'بررسی داخلی' && ST[2].reviewers === B + '|' + C)); ok('تأیید پیمانکار سر جایش است', ST[2].party_ok_date === day(-30));
    ok('پیمانکار دوباره در راه نیست', await until(() => ev(() => { const L = [...document.querySelectorAll('.ckc .dhf li.next')].map(x => x.textContent).join(); return /کارفرما/.test(L) && !/پیمانکار/.test(L); })));
    await start(C); await card('s3'); await p.locator('.ckc button', {hasText: 'برگرداندن'}).first().click(); await p.waitForSelector('#rjModal:not([hidden])'); await p.fill('#rjWhy', 'مبلغ ردیف ۴ درست نیست'); await p.click('#rjModal [data-rjgo]'); ok('برگشت با علت', await until(() => ST[2].review === 'رد داخلی' && ST[2].stage_log && JSON.stringify(ST[2].stage_log).includes('ردیف ۴ درست نیست')));
    /* گوشی: پنجره جا می‌شود */
    await start(A, {...devices['iPhone 13']}); await card('s1'); await p.locator('.ckc [data-sto]').click(); await p.waitForSelector(box + '.rf-pp'); ok('گوشی: دکمه دیده می‌شود و صفحه پهن نشد', await p.locator(box + '[data-stogo]').isVisible() && await over() <= 1);
  }
  if(!ONLY || ONLY === 'range'){
    await start(A); await ev(() => openContractorProfile('تأسیسات نوین')); await p.waitForSelector('#ctProfModal'); await p.waitForTimeout(500); await p.click('#ctProfModal [data-ckct="men"]');  await p.locator('#ctProfModal [data-ctcus]').first().click(); await p.waitForSelector('.ct-cusp');
    await p.click('.ct-cusp [data-ccf]'); await p.waitForSelector('.jcal'); await p.locator('.jcal [data-d], .jcal .jc-d, .jcal td button, .jcal button').filter({hasText: /^[۰-۹]{1,2}$/}).nth(5).click(); await p.waitForTimeout(400); ok('بعد از انتخاب تاریخ باز می‌ماند', await p.locator('.ct-cusp').isVisible());
    const v = await p.inputValue('.ct-cusp [data-ccf]'); await p.keyboard.press('Escape'); if(await p.locator('.ct-cusp').count()){ await p.fill('.ct-cusp [data-ccf]', v); await p.click('.ct-cusp [data-ccgo]'); ok('نمایش بازه را اعمال می‌کند', await until(async () => !await p.locator('.ct-cusp').count())); } ok('کارت پیمانکار باز مانده', await p.locator('#ctProfModal').isVisible());
  }
  console.log('flow: ' + n + ' بررسی، ' + bad + ' خراب'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message.slice(0, 500)); process.exit(1); });
