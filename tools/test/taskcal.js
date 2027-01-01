/* آزمون تقویم‌ها: چهار نمای تقویم کارها، صافی، کار تازه با موعد همان روز، تمام‌صفحه و باز شدن کارت رویش،
   ماه کوچک کارت شخص و پیمانکار، تقویم فیلدها (انتخاب سریع با روز کاری، پاک کردن) و بازهٔ «از / تا».
   سرور ساختگی.  استفاده: node tools/test/taskcal.js http://localhost:PORT/index.html   (SHOT=پوشه عکس هم می‌گیرد)   خروج غیرصفر = خراب */
const { chromium, devices } = require('playwright'); const M = require('./mocksrvPersist.js'), T = M.tables;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', A = 'آقای کاوه رستمی', SHOT = process.env.SHOT, day = n => M.addDays(M.T0, n);
{ const mk = (i, o) => Object.assign({}, T.tasks[0], {id: 9000 + i, title: 'کار آزمون ' + i, start_date: day(-3), due_date: day(4), done: false, doing: true, not_done: false, owner1: A, owner2: ''}, o);
  T.tasks.splice(0, T.tasks.length, mk(1, {due_date: day(0), side: 'تأسیسات نوین'}), mk(2, {due_date: day(-5), start_date: day(-9)}), mk(3, {due_date: day(2), owner1: 'آقای بهرام نیک‌پور'}), mk(4, {due_date: ''})); T.letters.length = 3; ['statements', 'designs', 'minutes', 'contracts'].forEach(k => { T[k].length = Math.min(T[k].length, 2); }); }
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p, dev; const ok = (t, v) => { n++; if(!v){ bad++; console.log('✗ ' + dev + '، ' + t); } };
  const ev = (f, a) => p.evaluate(f, a), until = async f => { for(let i = 0; i < 80; i++){ if(await Promise.resolve(f()).catch(() => 0)) return true; await p.waitForTimeout(100); } return false; };
  const shot = async k => { if(SHOT){ await p.waitForTimeout(350); await p.screenshot({path: SHOT + '/' + dev + '-' + k + '.png'}); } }, over = () => ev(() => document.documentElement.scrollWidth - innerWidth);
  for(const mob of [false, true]){
    dev = mob ? 'گوشی' : 'دسکتاپ'; if(p) await p.context().close(); process.env.WHO = A; p = await (await b.newContext(mob ? {...devices['iPhone 13']} : {viewport: {width: 1440, height: 900}})).newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok('خطای صفحه: ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر', false); d.dismiss(); }); await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, A);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 25000});
    await ev(() => switchTab('tasks')); await p.click('#wsBar button[data-tkw="cal"]'); await p.waitForSelector('#taskCal .tkc');
    const C = '#taskCal ', view = async v => { await p.click(C + '[data-tkcv="' + v + '"]'); await until(() => ev(v => document.querySelector('#taskCal [data-tkcv="' + v + '"]').classList.contains('on'), v)); }, txt = s => ev(s => [...document.querySelectorAll(s)].map(x => x.textContent).join('|'), s);
    ok('نمای پیش‌فرض', await ev(m => document.querySelector('#taskCal [data-tkcv="' + (m ? 'list' : 'month') + '"]').classList.contains('on'), mob));
    ok('موعدهای این ماه روی دکمهٔ تقویم', await ev(() => { const a = calDay(todayShamsi()), m = calParts(a), n = tasksAll.filter(r => { const d = calDay(pick(r, T.due)), q = d != null && calParts(d); return q && q[0] === m[0] && q[1] === m[1] && taskStatus(r).cls !== 'done'; }).length; return document.querySelector('#wsBar button[data-tkw="cal"]').title === (n ? toFa(n) + ' موعد باز این ماه' : ''); }));
    for(const v of ['month', 'week', 'team', 'list']){ await view(v); ok('نمای ' + v + ' کار را نشان می‌دهد', /کار آزمون 1|کار آزمون ۱/.test(await txt(C + '.tkc'))); ok(v + ': صفحه پهن نشد', await over() <= 1); }
    ok('عقب‌افتاده در فهرست', /۵ روز گذشته/.test(await txt(C + '.tkc-ag')));
    ok('هر روز فقط یک‌بار', await ev(() => { const L = [...document.querySelectorAll('#taskCal .tkc-ag .d')].map(x => x.textContent); return new Set(L).size === L.length; }));
    /* صافی */
    await view('month'); await p.click(C + '[data-tkcf]'); await p.waitForSelector(C + '.tkc-fl'); await p.click(C + '.tkc-fl [data-tkct="task"]'); ok('خاموش کردن کارها', await until(async () => !/کار آزمون/.test(await txt(mob ? C + '.sdc' : C + '.tkc-mo')))); await p.click(C + '.tkc-fl [data-tkct="task"]'); ok('روشن کردن کارها', await until(async () => /کار آزمون/.test(await txt(C + '.tkc'))));
    await p.click(C + '[data-tkcf]');
    /* ماه بعد و برگشت به امروز */
    const h = await txt(C + '.nv h2'); await p.click(C + '[data-tkcn="1"]'); ok('ماه بعد', await until(async () => await txt(C + '.nv h2') !== h)); await p.click(C + '[data-tkcn="0"]'); ok('برگشت به امروز', await until(async () => await txt(C + '.nv h2') === h));
    /* روز دیگر، کار تازه با همان موعد */
    const d1 = await ev(() => { const t = calDay(todayShamsi()), p = calParts(t), k = p[2] > 20 ? t - 3 : t + 3; document.querySelector('#taskCal [data-tkcd="' + k + '"], #taskCal [data-tkcj="' + k + '"]').click(); return calFa(k); });
    await p.click(C + '.tkc-ad'); ok('فرم کار با موعد همان روز', await until(() => ev(d => [...document.querySelectorAll('.modal-bg:not([hidden]) input')].some(i => normDate(i.value) === normDate(d)), d1))); await shot('form'); await p.keyboard.press('Escape'); await until(() => ev(() => !document.querySelector('.modal-bg:not([hidden])')));
    if(await ev(() => !!document.querySelector('.modal-bg:not([hidden])'))) await ev(() => document.querySelectorAll('.modal-bg:not([hidden])').forEach(x => { x.hidden = true; }));
    if(!mob){ /* تمام‌صفحه؛ کارت روی تقویم باز می‌شود و Esc اول کارت را می‌بندد */
      await p.click(C + '[data-tkcfs]'); ok('تمام‌صفحه', await until(() => ev(() => { const r = document.querySelector('#taskCal .tkc').getBoundingClientRect(); return r.top < 2 && r.width > 1430 && !!document.elementFromPoint(700, 8).closest('.tkc'); })));
      await p.click(C + '.tkc-br'); ok('کارت روی تقویم', await until(() => ev(() => { const x = document.elementFromPoint(720, 450); return !!x && !!x.closest('.modal-bg'); }))); await p.waitForTimeout(450); await p.keyboard.press('Escape'); ok('Esc فقط کارت را بست', await until(() => ev(() => !document.querySelector('.modal-bg:not([hidden])') && !!document.querySelector('.tkc.fs')))); await p.waitForTimeout(300); await p.keyboard.press('Escape'); ok('Esc دوم تمام‌صفحه را بست', await until(() => ev(() => !document.querySelector('.tkc.fs') && !document.querySelector('.tkc-anc')))); }
    /* تقویم فیلد: مهلت */
    await ev(() => { const f = document.createElement('div'); f.id = 'tcT'; f.style.cssText = 'position:fixed;top:90px;right:20px;z-index:99;background:#fff;padding:8px'; f.innerHTML = '<label><span>مهلت پاسخ</span><input class="date-in" type="text" id="tcA"></label><label><span>تاریخ نامه</span><input class="date-in" type="text" id="tcB"></label>'; document.body.appendChild(f); });
    await p.click('#tcA'); await p.waitForSelector('.jcal:not([hidden])'); ok('انتخاب سریع مهلت', /فردا.*۳ روز کاری.*آخر ماه/.test(await txt('.jc-q'))); await shot('pick');
    await p.locator('.jc-q button', {hasText: '۳ روز کاری'}).click(); ok('سه روز کاری بعد نوشته شد', await ev(() => { const v = calDay(normDate(document.getElementById('tcA').value)), t = calDay(todayShamsi()); return calWork(t + 1, v) === 3 && !isOffFa(calFa(v)); })); ok('بسته شد', await ev(() => document.querySelector('.jcal').hidden));
    await p.click('#tcB'); ok('تاریخ گذشته: دیروز', /دیروز/.test(await txt('.jc-q'))); await p.click('#tcA'); ok('سطر توضیح', await until(async () => /۳ روز کاری دیگر/.test(await txt('.jc-foot')))); await p.click('.jcal [data-clear]'); ok('پاک شد', await ev(() => document.getElementById('tcA').value === ''));
    await ev(() => document.getElementById('tcT').remove());
    /* بازه: روز شروع، بعد خودش روز پایان را می‌پرسد */
    await ev(() => { const f = document.createElement('div'); f.id = 'tcT'; f.style.cssText = 'position:fixed;top:90px;right:20px;z-index:99;background:#fff;padding:8px'; f.innerHTML = '<input class="date-in" type="text" data-ccf><input class="date-in" type="text" data-cct>'; document.body.appendChild(f); });
    await p.click('[data-ccf]'); await p.waitForSelector('.jcal:not([hidden])'); await p.locator('.jcal .jc-cell').nth(4).click(); ok('سراغ روز پایان رفت', await ev(() => document.activeElement.matches('[data-cct]') && !document.querySelector('.jcal').hidden && /روز پایان/.test(document.querySelector('.jc-foot').textContent)));
    await p.locator('.jcal .jc-cell').nth(9).click(); ok('بازه نوشته شد و بسته شد', await ev(() => { const v = s => calDay(normDate(document.querySelector(s).value)); return v('[data-cct]') - v('[data-ccf]') === 5 && document.querySelector('.jcal').hidden; }));
    await p.click('[data-cct]'); await p.click('#tcT', {position: {x: 2, y: 2}}).catch(() => {}); await p.click('[data-ccf]'); ok('بازه رنگ گرفت', await until(() => ev(() => document.querySelectorAll('.jc-cell.in').length === 6 && /۶ روز/.test(document.querySelector('.jc-foot').textContent)))); await shot('range');
    await p.locator('.jc-q button', {hasText: '۲ هفته'}).click(); ok('بازهٔ سریع', await ev(() => { const v = s => calDay(normDate(document.querySelector(s).value)), t = calDay(todayShamsi()); return v('[data-cct]') === t && v('[data-ccf]') === t - 13; })); await ev(() => document.getElementById('tcT').remove());
    /* ماه کوچک کارت‌ها */
    await ev(a => openProfile(a), 'آقای بهرام نیک‌پور'); await until(() => ev(() => !!document.querySelector('.ckc [data-ckct="work"]'))); await p.click('.ckc [data-ckct="work"]'); await p.waitForSelector('.ckc [data-ckcf="v:cal"]'); await p.click('.ckc [data-ckcf="v:cal"]'); await p.waitForSelector('.ckc .tkc.bx'); ok('کارت شخص: ماه با نقطه', await ev(() => document.querySelectorAll('.ckc .tkc-mi s').length > 0));
    const s0 = await txt('.ckc .tkc.bx .r h4'); await p.locator('.ckc .tkc-mi button:not(.sel)').first().click(); ok('کارت شخص: روز دیگر', await until(async () => await txt('.ckc .tkc.bx .r h4') !== s0)); ok('کارت پهن نشد', await over() <= 1); await shot('person');
    await ev(() => ckcOpen('تأسیسات نوین', 'work')); ok('کارت پیمانکار: ماه کارها', await until(() => ev(() => [...document.querySelectorAll('.ckc .tkc.bx')].some(x => /کار آزمون/.test(x.textContent))))); await shot('ctr');
  }
  await b.close(); console.log('taskcal: ' + n + ' بررسی، ' + bad + ' ایراد'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + String(e && e.stack || e).slice(0, 700)); process.exit(1); });
