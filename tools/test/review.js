/* آزمون میز رسیدگی (کارت‌های فعالیت): رفتن میان کارها، تأیید و برگرداندن با رفتن به مورد بعدی، «بعداً»، پایان و برگرداندن، انتخاب چندتایی، یادآوری گروهی،
   بازشدن کارت دیگر روی میز و برگشت، رفتن به بخش دیگر، و «برگشت» گوشی. سرور ساختگیِ ماندگار (mocksrvPersist.js).
   استفاده: node tools/test/review.js http://localhost:PORT/index.html [desk|act|phone]   خروج غیرصفر = خراب */
const { chromium, devices } = require('playwright'); const M = require('./mocksrvPersist.js'), T = M.tables;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ONLY = process.argv[3], ADM = 'آقای کاوه رستمی', ENG = 'آقای بهرام نیک‌پور', C = '#deckModal', day = n => M.addDays(M.T0, n);
/* داده‌ها کم و معلوم: سه صورت وضعیت، دو بند جلسه، چهار فعالیت */
const keep = (k, L) => { const a = T[k], base = a[0]; a.length = 0; L.forEach(o => a.push(Object.assign({}, base, o))); return a; };
const ST = keep('statements', [{id: 1, number: '1', party: 'گروه برق پارس', review: 'بررسی کارفرما', date_fa: day(-30), sent_date: day(-20), due_date: day(-6)}, {id: 2, number: '2', party: 'تأسیسات نوین', review: 'بررسی کارفرما', date_fa: day(-28), sent_date: day(-18), due_date: day(-3)}, {id: 3, number: '3', party: 'بتن آماده تهران', review: 'بررسی کارفرما', date_fa: day(-26), sent_date: day(-3), due_date: day(12)}]);
const MN = keep('minutes', [{id: 'm1', text: 'بند آزمون یک <img src=x onerror=window.__x=1>', owner: ADM, action_date: day(-2), date_fa: day(-9), meet_date: day(-9)}, {id: 'm2', text: 'بند آزمون دو', owner: 'تأسیسات نوین', action_date: day(4), date_fa: day(-9), meet_date: day(-9)}]);
const tk = o => Object.assign({title: '', created_by: ADM, approved: true, owner1: ENG, owner2: '', side: 'تأسیسات نوین', position: 'طبقه 5', done: false, doing: true, not_done: false, start_date: day(-9), due_date: day(3), blockers: '', category: 'تأسیسات', floor: '5'}, o);
const TK = keep('tasks', [tk({id: 9001, title: 'لوله‌کشی آزمون', due_date: day(-5)}), tk({id: 9002, title: 'کاشی‌کاری آزمون'}), tk({id: 9003, title: 'بتن‌ریزی آزمون', owner1: ADM}), tk({id: 9004, title: 'نصب پنجرهٔ آزمون', due_date: day(20)})]);
['contracts', 'letters', 'designs'].forEach(k => { T[k].length = 0; });
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p; const ok = (t, v) => { n++; if(!v){ bad++; console.log('✗ ' + t); } };
  const until = async f => { for(let i = 0; i < 60; i++){ if(await Promise.resolve(f()).catch(() => 0)) return true; await p.waitForTimeout(100); } return false; }, ev = (f, a) => p.evaluate(f, a);
  const start = async o => { if(p) await p.context().close(); process.env.WHO = ADM; p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok('خطای صفحه: ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر: ' + d.message(), false); d.dismiss(); }); await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, ADM);
    await p.goto(URL_); await p.waitForFunction(() => window.deckOpenAt && window.__listsSrv && !document.getElementById('pmBoot') && taskById('9001') && (adminAll || []).length, null, {timeout: 25000}); };
  const Q = s => C + ' ' + s, go = async t => { await p.locator(Q('.ckq-i:not(.fin)'), {hasText: t}).first().click(); return until(() => ev(x => (document.querySelector('#deckModal .ckq-h h2') || {}).textContent.includes(x), t)); }, foot = t => p.locator(Q('.ckq-bs > button'), {hasText: t}).first().click(), txt = s => p.innerText(Q(s)), head = r => until(async () => r.test(await txt('.ckq-h h2'))), list = r => until(async () => r.test(await txt('.ckq-r'))), act = k => p.locator(Q('[data-ckq="' + k + '"]:visible')).first().click();
  const open = async () => { await ev(() => document.getElementById('deckBtn').click()); await p.waitForSelector(Q('.ckq-i')); await p.waitForTimeout(350); };

  if(!ONLY || ONLY === 'desk'){
    await start({viewport: {width: 1440, height: 900}}); await open();
    ok('نخستین کار خودش باز است', await ev(() => !!document.querySelector('#deckModal .ckq-i.on') && !!document.querySelector('#deckModal .ckq-h h2')));
    ok('نوبت شما بالاست', /^نوبت شما/.test((await txt('.ckq-r')).trim())); ok('متن کاربر کد نشد', !(await ev(() => window.__x)) && !(await p.$(Q('img[src="x"]'))));
    ok('همهٔ کارها هست', await list(/لوله‌کشی آزمون/) && /بند آزمون دو/.test(await txt('.ckq-r')) && /صورت وضعیت/.test(await txt('.ckq-r')));
    const a = await txt('.ckq-h h2'); await p.keyboard.press('ArrowDown'); ok('پیکان پایین مورد بعدی را باز می‌کند', await until(async () => (await txt('.ckq-h h2')) !== a)); await p.keyboard.press('ArrowUp'); ok('پیکان بالا برمی‌گردد', await until(async () => (await txt('.ckq-h h2')) === a));
    await p.fill(Q('[data-ckqq]'), 'کاشی'); ok('جست‌وجو', await until(() => ev(() => document.querySelectorAll('#deckModal .ckq-i').length === 1))); await p.keyboard.press('Escape'); ok('Esc اول جست‌وجو را پاک می‌کند', await until(() => ev(() => document.querySelectorAll('#deckModal .ckq-i').length > 5 && !document.getElementById('deckModal').hidden)));
    await act('menu:by'); await act('by:who'); ok('گروه بر اساس مسئول', await list(new RegExp(ENG))); await act('menu:by'); await act('by:due');
    await act('menu:who'); await p.locator(Q('[data-ckqm="who"] button'), {hasText: ENG}).click(); ok('کارهای یک نفر', await until(() => ev(() => !/بتن‌ریزی آزمون/.test(document.querySelector('#deckModal .ckq-r').textContent)))); await act('who:');
    ok('برگشت به همه', await list(/بتن‌ریزی آزمون/));
    /* «بعداً»: ته فهرست می‌رود و مورد بعدی باز می‌شود؛ با باز کردن دوباره هم می‌ماند */
    await go('کاشی‌کاری آزمون'); await foot('بعداً'); await ev(() => { ckqRefill(); cktSync(); }); ok('منوی باز با تازه شدن بسته نمی‌شود', await p.locator(Q('[data-ckq="lt:3"]')).isVisible()); await act('lt:3'); ok('بعداً: مورد دیگری باز شد', await until(async () => !/کاشی‌کاری/.test(await txt('.ckq-h h2')))); ok('بعداً: گروه «برای بعد» آمد', await list(/برای بعد/) && !/کاشی‌کاری/.test(await txt('.ckq-r')));
    await p.click(Q('[data-ckqx]')); ok('بسته شد', await until(() => ev(() => document.getElementById('deckModal').hidden && !document.body.classList.contains('ctp-open') && document.body.style.overflow === ''))); await open(); ok('بعداً ماند', !/کاشی‌کاری/.test(await txt('.ckq-r'))); await act('fold'); await go('کاشی‌کاری آزمون'); await foot('برگشت به فهرست'); ok('به فهرست برگشت', await until(async () => !/برای بعد/.test(await txt('.ckq-r'))));
    /* کارت دیگری روی میز: با بستنش میز و همان مورد سر جایش است */
    await go('لوله‌کشی آزمون'); await p.locator(Q('.ckq-c [data-hrprof], .ckq-c [data-ckaown]')).first().click().catch(() => {}); await ev(() => { if(!document.getElementById('ctProfModal')) openContractorProfile('تأسیسات نوین'); });
    ok('کارت دوم روی میز', await until(() => ev(() => !!document.querySelector('#ctProfModal .ckc')))); await p.waitForTimeout(400); await ev(() => document.querySelector('#ctProfModal [data-ctx]').click());
    ok('میز سر جایش است', await until(() => ev(() => !document.getElementById('ctProfModal') && !document.getElementById('deckModal').hidden && ckc && ckc.host && document.body.style.overflow === 'hidden' && /لوله‌کشی/.test(document.querySelector('#deckModal .ckq-h h2').textContent)))); await p.locator(Q('.ckq-c [data-ckct="cm"]')).click(); ok('زبانه‌های کارت پس از آن کار می‌کند', await p.waitForSelector(Q('.ckq-c .cm-input')).then(() => true, () => false));
    /* رفتن به بخش دیگر، میز را می‌بندد و «برگشت» دارد */
    await ev(() => { ckcNav(ckc.bg); switchTab('tasks'); }); ok('با رفتن، میز بسته می‌شود', await until(() => ev(() => document.getElementById('deckModal').hidden)));
    await ev(() => navBackStack[navBackStack.length - 1].fn()); ok('برگشت به همان مورد', await head(/لوله‌کشی آزمون/)); await p.keyboard.press('Escape'); ok('Esc می‌بندد', await until(() => ev(() => document.getElementById('deckModal').hidden)));
    ok('مورد ناموجود', await ev(() => deckOpenAt('statement', 'nope') === false));
  }
  if(!ONLY || ONLY === 'act'){
    await start({viewport: {width: 1440, height: 900}}); await open();
    /* تأیید سند: یک لمس، ثبت با تاریخ، و مورد بعدی */
    await go('صورت وضعیت ۱'); ok('دکمهٔ تأیید و مورد بعدی', /تأیید\s+و مورد بعدی/.test(await txt('.ckq-bs'))); await foot('تأیید'); ok('تأیید ثبت شد', await until(() => ST[0].review === 'تایید شده')); ok('مورد بعدی باز شد', await until(async () => !/صورت وضعیت ۱\b/.test(await txt('.ckq-h h2')) && !/صورت وضعیت ۱،/.test(await txt('.ckq-h h2'))));
    ok('در «همین حالا انجام شد» آمد', await list(/همین حالا انجام شد/));
    /* برگرداندن: علت می‌پرسد؛ انصراف چیزی را عوض نمی‌کند */
    await go('صورت وضعیت ۲'); await foot('برگرداندن'); await p.waitForSelector('#rjModal:not([hidden])'); await p.keyboard.press('Escape'); await ev(() => { const m = document.getElementById('rjModal'); if(m && !m.hidden) [...m.querySelectorAll('button')].find(b => /انصراف|بستن/.test(b.textContent + b.getAttribute('aria-label'))).click(); }); await p.waitForTimeout(500);
    ok('انصراف: ثبت نشد و میز سر جایش است', ST[1].review === 'بررسی کارفرما' && await ev(() => !document.getElementById('deckModal').hidden) && await head(/صورت وضعیت ۲/)); ok("انصراف خطا نشان نمی‌دهد", !await ev(() => { const m = document.getElementById("msgModal"); return !!m && !m.hidden; }));
    /* پایان بند جلسه و برگرداندنش */
    await go('بند آزمون یک'); await foot('انجام شد'); ok('بند انجام شد', await until(() => MN[0].done === true)); await p.locator(Q('.fin [data-ckq^="undo"]')).first().click(); ok('بند برگشت', await until(() => MN[0].done === false)); ok('دوباره در فهرست و باز است', await head(/بند آزمون یک/));
    await go('بتن‌ریزی آزمون'); const f0 = await txt('.ckq-bs'); if(/انجام شد|پایان کار/.test(f0)) await foot(/انجام شد|پایان کار/); else await p.locator(Q('.ckc-mu [data-cka="done"]')).evaluate(x => x.click()); await p.waitForTimeout(200); const cf = p.locator('#askConfirmModal button', {hasText: 'تمام شد'}); if(await cf.count()) await cf.first().click(); ok('فعالیت تمام شد', await until(() => TK[2].done === true)); ok('فعالیت بعدی باز شد', await until(async () => !/بتن‌ریزی/.test(await txt('.ckq-h h2'))));
    await p.locator(Q('.fin'), {hasText: 'بتن‌ریزی'}).locator('button').click(); ok('فعالیت برگشت', await until(() => TK[2].done === false && TK[2].doing === true)); await head(/بتن‌ریزی/);
    /* چندتایی: یادآوری برای هر نفر یک پیام؛ انجام شد فقط برای فعالیت و بند */
    await act('sel'); for(const t of ['لوله‌کشی آزمون', 'کاشی‌کاری آزمون', 'صورت وضعیت ۳']) await p.locator(Q('.ckq-i'), {hasText: t}).click(); ok('سه مورد', /۳ مورد/.test(await txt('.ckq-sb'))); await act('srem'); await p.waitForSelector('#askM'); await p.click('#askM [type=submit]'); ok('پیام‌ها رفت', await until(() => T.nudges.some(x => /لوله‌کشی آزمون/.test(JSON.stringify(x))))); await p.waitForTimeout(500);
    const N = T.nudges.filter(x => x.kind === 'تلنگر'); ok('یک نفر یک پیام با هر دو کار', N.filter(x => JSON.stringify(x).includes('لوله‌کشی آزمون') && JSON.stringify(x).includes('کاشی‌کاری آزمون')).length === 1);
    await act('sel'); for(const t of ['لوله‌کشی آزمون', 'کاشی‌کاری آزمون', 'صورت وضعیت ۳']) await p.locator(Q('.ckq-i'), {hasText: t}).click(); await act('sdone'); await p.waitForSelector('#askConfirmModal'); ok('سند را جدا می‌گوید', /۱ مورد دیگر سند است/.test(await p.innerText('#askConfirmModal'))); await p.locator('#askConfirmModal button', {hasText: 'انجام شد'}).last().click(); ok('هر دو فعالیت تمام شد', await until(() => TK[0].done && TK[1].done)); ok('سند دست نخورد', ST[2].review === 'بررسی کارفرما');
    /* تغییر از جای دیگر */
    await go('صورت وضعیت ۳'); await ev(() => { deckItems = []; window.deckRefill(); }); await p.waitForTimeout(400); ok('تازه شدن جای کاربر را نگه می‌دارد', await head(/صورت وضعیت ۳/));
    await act('tab:done'); ok('انجام‌شده‌ها', await list(/لوله‌کشی آزمون/));
  }
  if(!ONLY || ONLY === 'phone'){
    await start(devices['iPhone 13']); await open(); ok('گوشی: اول فهرست', await ev(() => !document.querySelector('#deckModal .ckq.open'))); ok('گوشی: به پهلو نمی‌لغزد', await ev(() => { const c = document.querySelector('#deckModal .ckq-l'), q = document.querySelector('#deckModal .ckq'); q.scrollLeft = -50; return document.documentElement.scrollWidth <= innerWidth + 1 && c.scrollWidth <= c.clientWidth + 1 && q.scrollLeft === 0; }));
    await p.locator(Q('.ckq-i'), {hasText: 'نصب پنجره'}).click(); ok('گوشی: خود کار باز شد', await until(() => ev(() => !!document.querySelector('#deckModal .ckq.open') && /نصب پنجره/.test(document.querySelector('#deckModal .ckq-h h2').textContent)))); await p.waitForTimeout(600);
    await p.goBack(); ok('گوشی: برگشت به فهرست', await until(() => ev(() => !document.getElementById('deckModal').hidden && !document.querySelector('#deckModal .ckq.open')))); await p.waitForTimeout(500); await p.goBack(); ok('گوشی: برگشت دوم میز را می‌بندد', await until(() => ev(() => document.getElementById('deckModal').hidden)));
  }
  await b.close(); console.log('review: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n').slice(0, 5).join(' | ')); process.exit(1); });
