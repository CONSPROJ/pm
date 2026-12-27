/* فرم یکتا (ui/form.js): مرحله‌ها، خلاصه، خانهٔ لازم، پیش‌نمایش و ثبت؛ دسکتاپ و گوشی.  node tools/test/form.js URL */
const {chromium, devices} = require('playwright'), {install, tables} = require('./mocksrvPersist'); process.env.WHO = 'آقای کاوه رستمی';
const URL = process.argv[2] || 'http://localhost:8799/index.html', KINDS = {statement: 4, contract: 4, minute: 3, letter: 3, design: 4};
let bad = 0; const t = (n, ok, x) => { console.log((ok ? '✓ ' : '✗ ') + n + (ok ? '' : '  ' + (x === undefined ? '' : JSON.stringify(x)))); if(!ok) bad++; };
(async () => {
  const b = await chromium.launch(), run = async dev => {
    const mob = dev === 'phone', p = await (await b.newContext(mob ? {...devices['iPhone 13']} : {viewport: {width: 1440, height: 900}})).newPage(); p.setDefaultTimeout(9000); await install(p); p.on('pageerror', e => t(dev + ' خطای صفحه', 0, e.message));
    await p.addInitScript(() => { localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; });
    await p.goto(URL); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 30000});
    const n = s => dev + ' ' + s, F = '#adminView .nf.open .frm', open = async k => { await p.evaluate(k => { document.querySelectorAll('.nf.open .nf-toggle').forEach(x => x.click()); switchTab('admin'); admSetCat(k); }, k); await p.waitForFunction(() => { const x = document.getElementById('admNewBtn'); return x && !x.hidden && document.querySelector('#adminView .nf'); }); await p.waitForTimeout(700); await p.evaluate(() => document.getElementById('admNewBtn').click()); await p.waitForSelector(F); await p.waitForTimeout(400); };
    const vis = s => p.evaluate(([F, s]) => [...document.querySelectorAll(F + ' ' + s)].filter(x => x.getClientRects().length).length, [F, s]);
    for(const k of Object.keys(KINDS)){ await open(k); const N = KINDS[k];
      t(n(k + ': ' + N + ' مرحله، ' + (mob ? 'همه پشت سر هم' : 'یکی یکی')), await p.locator(F + ' .frm-p').count() === N && await vis('.frm-p') === (mob ? N : 1), await vis('.frm-p'));
      const w = await p.evaluate(F => { const f = document.querySelector(F), b = f.querySelector('.frm-b'), r = f.querySelector('.go').getBoundingClientRect(); return {x: b.scrollWidth - b.clientWidth, go: r.top > 0 && r.bottom <= innerHeight, sel: [...f.querySelectorAll('[hidden]')].filter(x => x.getClientRects().length).length, empty: [...f.querySelectorAll('.frm-p')].filter(P => !P.querySelector('.field, .mnb')).length}; }, F);
      t(n(k + ': دکمهٔ ثبت همیشه دیده می‌شود، چیزی به پهلو بیرون نمی‌زند، خانهٔ پنهان پیدا نیست'), w.x <= 1 && w.go && !w.sel && !w.empty, w);
      if(!mob) for(let i = 1; i < N; i++){ await p.click(F + ' .frm-nx'); const o = await p.evaluate(F => { const b = document.querySelector(F + ' .frm-b'); return b.scrollWidth - b.clientWidth; }, F); if(o > 1) t(n(k + ': مرحلهٔ ' + (i + 1) + ' به پهلو بیرون می‌زند'), 0, o); }
      if(!mob) t(n(k + ': مرحلهٔ آخر «بعدی» ندارد و «قبلی» دارد'), !await vis('.frm-nx') && await vis('.frm-pv') === 1); }
    await open('minute'); if(!mob) await p.click(F + ' [data-frms="1"]'); await p.fill(F + ' .a-mBand', 'تحویل نقشهٔ آزمون'); await p.click(F + ' .frm-ey'); t(n('بندهای صورتجلسه در پیش‌نمایش‌اند'), /بند ۱\s*تحویل نقشهٔ آزمون/.test(await p.textContent(F + ' .frm-pp'))); await p.click(F + ' .frm-ey');
    /* خانهٔ لازم: ثبت بدون عنوان به همان مرحله برمی‌گردد و چیزی ثبت نمی‌شود */
    await open('contract'); if(!mob) await p.click(F + ' [data-frms="3"]'); const n0 = tables.contracts.length; await p.click(F + ' .frm-f .go'); await p.waitForTimeout(300);
    t(n('ثبت بدون خانهٔ لازم: همان خانه نشان داده می‌شود'), await p.waitForFunction(F => { const f = document.querySelector(F + ' [data-afrq="a-cTitle"]'), r = f.getBoundingClientRect(); return !!f.getClientRects().length && f.classList.contains('af-bad') && r.top > 0 && r.bottom < innerHeight; }, F, {timeout: 4000}).then(() => 1, () => 0) && tables.contracts.length === n0, await p.evaluate(F => [...document.querySelectorAll('#adminView .nf.open')].map(x => x.dataset.newKind + ' ' + (x.querySelector('.frm') || {dataset: {}}).dataset.step) + ' ' + !!document.querySelector(F + ' .af-bad'), F));
    await p.fill(F + ' .a-cTitle', 'قرارداد آزمون فرم'); await p.fill(F + ' .a-cParty', 'پیمانکار حسینی'); await p.waitForTimeout(300);
    t(n('آمادهٔ ثبت'), /آمادهٔ ثبت/.test(await p.textContent(F + ' [data-afst]')));
    if(!mob){ await p.click(F + ' .frm-nx'); t(n('خلاصهٔ مرحلهٔ پرشده کنار نامش است'), /قرارداد آزمون فرم/.test(await p.textContent(F + ' [data-frms="0"] small')) && await p.locator(F + ' [data-frms="0"].ok').count() === 1); }
    /* پیش‌نمایش */
    await p.click(F + ' .frm-ey'); const v = await p.textContent(F + ' .frm-pp'); t(n('پیش‌نمایش همهٔ نوشته‌ها را دارد'), /قرارداد آزمون فرم/.test(v) && /پیمانکار حسینی/.test(v) && !await vis('.frm-b'));
    await p.locator(F + ' [data-frmf]', {hasText: 'پیمانکار حسینی'}).click(); await p.waitForTimeout(600); t(n('زدن ردیف پیش‌نمایش به همان خانه می‌رود'), await p.evaluate(() => document.activeElement.classList.contains('a-cParty')) && !await vis('.frm-w'));
    await p.click(F + ' .frm-f .go'); t(n('ثبت می‌شود'), await (async () => { for(let i = 0; i < 40; i++){ if(tables.contracts.length > n0) return 1; await p.waitForTimeout(150); } return 0; })());
    /* الحاقیه با همان فرم */
    await p.evaluate(() => { const c = (adminAll || []).find(a => a.kind === 'contract' && !cctAddV(a.row)); ctAmdOpen(String(pick(c.row, AD.id))); }); await p.waitForSelector('.amd-af'); if(!mob) await p.click('.amd-af [data-frms="3"]'); await p.click('.amd-af .go'); await p.waitForTimeout(600);
    t(n('الحاقیه بدون نوع تغییر: مرحلهٔ تغییرات باز می‌شود و پیام می‌دهد'), await p.evaluate(() => { const x = document.querySelector('.amd-af .amd-tgs'); return !!x.getClientRects().length && !!document.querySelector('.amd-af .frm-er').textContent.trim(); })); await p.close(); };
  /* گزارش روزانهٔ کارگاه: همان پوسته داخل خود صفحه، هر مرحله فهرستی از ردیف */
  const rep = async dev => {
    const mob = dev === 'phone', p = await (await b.newContext(mob ? {...devices['iPhone 13']} : {viewport: {width: 1440, height: 900}})).newPage(); p.setDefaultTimeout(9000); await install(p); p.on('pageerror', e => t(dev + ' خطای صفحه', 0, e.message));
    await p.addInitScript(() => { localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; });
    await p.goto(URL); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 30000}); await p.evaluate(() => homeWrite('crew')); await p.waitForSelector('#reportForm .frm-p.on, #reportForm .frm-p');
    const n = s => dev + ' گزارش روزانه: ' + s, F = '#reportForm', vis = s => p.evaluate(([F, s]) => [...document.querySelectorAll(F + ' ' + s)].filter(x => x.getClientRects().length).length, [F, s]), step = i => mob ? null : p.click(F + ' [data-frms="' + i + '"]');
    t(n('چهار مرحله، ' + (mob ? 'همه پشت سر هم' : 'یکی یکی')), await vis('.frm-p') === (mob ? 4 : 1), await vis('.frm-p')); t(n('خانهٔ پنهان تهیه‌کننده پیدا نیست'), !await vis('#fieldEngineer'));
    if(mob) t(n('ردیف خالی مانع و ماشین جا نمی‌گیرد'), !await vis('.rpf-iss') && !await vis('.rpf-mac') && await vis('.rpf-crew') === 1);
    await step(1); await p.fill(F + ' .c-name', 'پیمانکار حسینی'); await p.keyboard.press('Escape'); for(let i = 0; i < 3; i++) await p.locator(F + ' .rpf-crew [data-stp="1"]').first().click();
    t(n('شمارندهٔ نفرات با عدد فارسی'), await p.inputValue(F + ' .c-ostad') === '۳', await p.inputValue(F + ' .c-ostad'));
    await p.click('#addCrew'); await p.waitForTimeout(700); t(n('ردیف تازه باز است و قبلی در یک خط با نام و نفرات'), await vis('.rpf-crew.open') === 1 && /پیمانکار حسینی.*۳ نفر/s.test(await p.textContent(F + ' .rpf-crew:not(.open) .rpf-w')) && await vis('.rpf-crew:not(.open) .rpf-av') === 1);
    await p.click('#addCrew'); await p.waitForTimeout(400); t(n('با ردیف خالیِ باز، ردیف خالی دوم ساخته نمی‌شود'), await p.locator(F + ' .rpf-crew').count() === 2);
    await step(2); if(mob) await p.click('#addIssue'); await p.fill(F + ' .i-text', 'کمبود میلگرد\nقطعی برق'); await p.waitForTimeout(400);
    if(!mob) t(n('خلاصهٔ هر مرحله کنار نامش'), /۱ ردیف، ۳ نفر/.test(await p.textContent(F + ' [data-frms="1"] small')) && /۲ مورد/.test(await p.textContent(F + ' [data-frms="2"] small')));
    t(n('کپی متن فقط در پیش‌نمایش'), !await vis('#copyFormBtn')); await p.click(F + ' .frm-ey'); const v = await p.textContent(F + ' .frm-pp'); t(n('پیش‌نمایش ردیف‌ها'), /پیمانکار حسینی/.test(v) && /۳ استادکار/.test(v) && /کمبود میلگرد/.test(v) && await vis('#copyFormBtn') === 1);
    await p.locator(F + ' [data-frmf]', {hasText: '۳ استادکار'}).click(); await p.waitForTimeout(700); t(n('زدن ردیف پیش‌نمایش همان ردیف را باز می‌کند'), !await vis('.frm-w') && await p.evaluate(F => { const o = [...document.querySelectorAll(F + ' .rpf-crew.open')].filter(x => x.getClientRects().length); return o.length === 1 && o[0].querySelector('.c-name').value === 'پیمانکار حسینی'; }, F));
    t(n('چیزی به پهلو بیرون نمی‌زند'), await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await p.close(); };
  await Promise.all([run('desktop'), run('phone')]); await Promise.all([rep('desktop'), rep('phone')]); await b.close(); console.log('form: ' + (bad ? bad + ' خطا' : 'ok')); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message); process.exit(1); });
