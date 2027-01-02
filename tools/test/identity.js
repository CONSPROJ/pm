/* آزمون «هویت و نام» در میز تکمیل پرونده: فیلدهای هر نوع، شخص و شرکت، پیشوند، نام شبیه، نام در قرارداد، عکس، پروندهٔ تازه، کارگر.
   استفاده: node tools/test/identity.js http://localhost:PORT/index.html [desk|phone]   خروج غیرصفر = خراب */
const { chromium, devices } = require('playwright'); const M = require('./mocksrvPersist.js'), T = M.tables;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', DEV = process.argv[3] || '', ADM = 'آقای کاوه رستمی', KIND = 'پیمانکار — تماس';
const A = 'ابراهیم علی یاری', PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNk+M9Qz0AEYBxVSF+FAAhKDveksOjmAAAAAElFTkSuQmCC', 'base64');
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p; const ok = (t, v) => { n++; if(!v){ bad++; console.log('✗ ' + t); } };
  const until = async f => { for(let i = 0; i < 60; i++){ if(await f()) return true; await p.waitForTimeout(120); } return false; }, ev = (f, a) => p.evaluate(f, a);
  const open = async o => { process.env.WHO = ADM; p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => ok('خطای صفحه: ' + e.message, 0)); await M.install(p);
    await p.addInitScript(w => { if(window !== top) return; localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, ADM);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 25000}); };
  const C = q => p.locator('#ctcModal ' + q), vis = q => ev(q => [...document.querySelectorAll('#ctcModal ' + q)].filter(x => x.getClientRects().length).length, q);
  const rec = nm => { const r = T.lists.filter(x => x.kind === KIND && String(x.value).split('¦')[0] === nm); return r.length === 1 ? JSON.parse(r[0].value.slice(nm.length + 1)) : null; };
  const lab = () => ev(() => [...document.querySelectorAll('#ctcModal .idn-x [data-idt]')].filter(x => x.getClientRects().length).map(x => x.querySelector('span').textContent).join('|'));
  const desk = async nm => { await ev(x => ctcOpen(x), nm); await C('.fdk-e').waitFor(); if(DEV === 'phone') await ev(() => fdkGo(fdkCur(), 'names', true)); await C('.idn-ty').waitFor(); };
  const toast = () => C('.fdk-dt').textContent(), raw = s => !/undefined|NaN|\[object|¦/.test(s);

  if(DEV !== 'phone'){
    await open({viewport: {width: 1440, height: 900}}); await desk(A);
    /* هر نوع فقط فیلدهای خودش */
    ok('پیمانکار', await lab() === 'رشتهٔ کار|مالک واحد هم هست'); const F = {sup: 'کالا یا خدمات|مالک واحد هم هست', cons: 'رشتهٔ کار|تخصص|زیر نظر|مالک واحد هم هست', emp: 'جایگاه|سمت|مالک واحد هم هست', own: 'نسبت با پروژه'};
    for(const k in F){ await C('[data-ctyp=' + k + ']').click(); const l = await lab(); ok('فیلدهای ' + k + ': ' + l, l === F[k]); ok('نام در قرارداد ' + k, await vis('.ctcn') === (k === 'own' ? 0 : 1)); }
    ok('ستون بخش‌ها با نوع عوض می‌شود', await vis('.fdk-n [data-ctxjump=cr]') === 0);
    /* مشاور با پیشوند و زیر نظر کارفرما */
    await C('[data-ctyp=cons]').click(); await C('[data-ctk=px]').fill('دکتر'); ok('نام روی کارت زنده', await C('.idn-n').innerText() === 'دکتر ' + A && await C('.idn-was').isHidden());
    await C('.idn-x [data-idv=emp]').click(); await C('.idn-x [data-ctk=ro]').fill('مشاور سازه'); await C('.idn-x [data-ctk=d2]').fill('سازه'); await C('.fdk-dt').waitFor(); ok('تغییر ذخیره‌نشده', /ذخیره‌نشده/.test(await toast())); await C('[data-ctcsave]').click();
    ok('ذخیره در سرور', await until(() => { const r = rec(A); return r && r.t === 'cons' && r.px === 'دکتر' && r.un === 'emp' && r.ro === 'مشاور سازه' && r.d === 'سازه' && !r.em; }));
    ok('ستون کناری با پیشوند', await until(async () => await C('.fdk-id b').innerText() === 'دکتر ' + A)); ok('پیشوند جزو نام نیست', await ev(a => ctrCanon(a) === a && ctrPxN(a) === 'دکتر ' + a && !FDK.L.some(x => /^دکتر/.test(x.n)), A));
    ok('نامه با پیشوند', await ev(a => mdkSheet({t: 'letter', to: a, ti: 'x', by: 'y'}).includes('دکتر ' + a), A));
    /* نام شبیه: همین طرف است */
    const S = C('.idn-s .idn-r').first(); await until(() => S.count()); const sn = await S.locator('b').innerText(); ok('نام شبیه پیشنهاد شد', !!sn); await S.locator('[data-ctmlink]').click();
    ok('یکی شد', await until(async () => await C('.ctm .idn-m').count() === 1 && await ev(([s, a]) => ctrCanon(s) === a, [sn, A])));
    await C('.ctm .idn-m').click(); await p.locator('.idn-pop [data-idgo=ctmunlink], .cb-pop [data-idgo=ctmunlink]').first().click(); const y = p.locator('button:visible', {hasText: /^(جدا شود|جدا کن|بله.*)$/}); await p.waitForTimeout(250); if(await y.count()) await y.last().click();
    ok('دوباره جدا شد', await until(() => ev(([s, a]) => ctrCanon(s) !== a, [sn, A])));
    /* شرکت: نام شخص خوانده نمی‌شود */
    await C('[data-idk=c]').click(); ok('شرکت فقط یک خانه دارد', await vis('.idn-nm input') === 1); await C('.idn-nm [data-ctk=co]').fill('شرکت نمونه'); ok('نام تازه پیش از ذخیره گفته می‌شود', await C('.idn-n').innerText() === 'شرکت نمونه' && await C('.idn-was').isVisible());
    ok('خواندن فرم', await ev(() => { const o = ctcRead(fdkCur()); return o.co === 'شرکت نمونه' && !o.fn && !o.ln && !o.px; })); await C('[data-idk=p]').click(); await C('.idn-nm [data-ctk=co]').fill('');
    /* عکس */
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), C('.idn-av').click()]); await fc.setFiles({name: 'a.png', mimeType: 'image/png', buffer: PNG}); await p.locator('[data-icp=ok]').click();
    ok('عکس نشست', await until(() => vis('.idn-av img'))); ok('«برداشتن عکس» آمد', await until(() => vis('[data-idpx]'))); const okb = p.locator('#dialogModal button:visible, .dlg button:visible').first(); if(await okb.count()) await okb.click();
    /* فیلتر نوع و کارگر */
    const sel = C('[data-fdkty]'); ok('نوع‌ها در صف', await until(() => ev(() => [...document.querySelector('[data-fdkty]').options].some(o => o.value === 'wrk')))); await sel.evaluate(s => { s.value = 'wrk'; s.dispatchEvent(new Event('change', {bubbles: true})); });
    const wk = C('.fdk-r[data-fdko^="w¦"]'); await C('[data-fdkf=all]').click(); ok('کارگرها در همان صف', await until(async () => await wk.count() > 5)); ok('متن سالم', raw(await C('.fdk-q').innerText())); await wk.nth(1).click(); const dn = p.locator('#confirmModal button:visible, .ask button:visible', {hasText: /ذخیره نکن|بدون ذخیره|نه/}); await p.waitForTimeout(300); if(await dn.count()) await dn.first().click();
    await C('.fdk-we').waitFor(); const nm = await C('.wm-name').inputValue(), W = () => T.workers.find(w => w.name === nm); ok('بخش‌های کارگر', await C('.fdk-n button').count() === 4 && await vis('.idn-ty') === 0);
    await C('.wm-code').fill('۷۷۱'); await C('[data-fdwsave]').click(); ok('کد پرسنلی ذخیره شد', await until(() => { const w = W(); return w && /771|۷۷۱/.test(JSON.stringify(w)); })); ok('ستون کناری به‌روز شد', await until(async () => !/کد پرسنلی ندارد/.test(await C('.fdk-n').innerText())));
    await C('.fdk-n [data-ctxjump=wacc]').click(); await C('[data-wmpm=cash]').click(); ok('نقدی: خانهٔ شبا نیست', await vis('.wm-iban') === 0); await C('[data-wmpm=bank]').click(); ok('واریز: خانهٔ شبا هست', await vis('.wm-iban') === 1);
    await C('.fdk-n [data-ctxjump=wper]').click(); const np = await C('.wm-per').count(); await C('[data-peradd]').click(); ok('دور تازهٔ حضور', await C('.wm-per').count() === np + 1); await C('.wm-per [data-perdel]').last().click(); ok('حذف دور', await C('.wm-per').count() === np);
    await ev(() => fdkClean(fdkCur())); await C('[data-ctcx]:visible').first().click();
    /* پروندهٔ تازه */
    await ev(() => ctcNewOpen('')); await C('.cnw').waitFor(); await C('[data-ctyp=emp]').click(); ok('کارفرمای تازه', await lab() === 'جایگاه|سمت|مالک واحد هم هست'); await C('.cnw [data-idv="1"]').click(); await C('.cnw-px').fill('مهندس'); await C('.cnw-fn').fill('سهراب'); await C('.cnw-ln').fill('نیک‌پندار'); await C('.cnw [data-ctk=ro]').fill('مدیرعامل'); await C('[data-cnwsave]').click();
    ok('پروندهٔ تازه با همهٔ فیلدهایش', await until(() => { const r = rec('سهراب نیک‌پندار'); return r && r.t === 'emp' && r.em === 1 && r.px === 'مهندس' && r.ro === 'مدیرعامل'; })); await p.waitForTimeout(400); await ev(() => { const m = document.getElementById('ctcModal'); m.hidden = true; ctcUnlock(); });
    await ev(() => ctcNewOpen('')); await C('.cnw [data-ctyp=wrk]').click(); await C('.wm-name').fill('جواد آزمونی'); await C('.wm-role').fill('بنا'); await C('[data-fdwsave]').click(); ok('کارگر تازه', await until(() => T.workers.some(w => w.name === 'جواد آزمونی'))); ok('و میزش باز شد', await until(async () => await C('.fdk-we').count() === 1 && await C('.wm-name').inputValue() === 'جواد آزمونی'));
    await p.context().close(); }

  if(DEV !== 'desk'){
    await open(Object.assign({}, devices['iPhone 13'])); await desk(A);
    for(const k of ['cons', 'emp', 'own', 'sup', 'ctr']){ await C('[data-ctyp=' + k + ']').click(); ok('گوشی: ' + k + ' بیرون نمی‌زند', await ev(() => { const s = document.querySelector('#ctcModal .fdk-sc'); return s.scrollWidth <= s.clientWidth + 1 && [...s.querySelectorAll('.idn-ty button')].every(x => x.scrollWidth <= x.clientWidth + 1); })); }
    await ev(async () => { fdkClean(fdkCur()); await wrkLoadWorkers(); await fdwOpen(ckwKey(workersAll[0])); });
    await C('.fdk-we').waitFor(); ok('گوشی: اول فهرست بخش‌ها', await vis('.fdk-n button') === 4 && await vis('.fdk-fm') === 0 && await vis('.fdk-q') === 0);
    for(const k of ['wid', 'wper', 'wpay', 'wacc']){ await C('.fdk-n [data-ctxjump=' + k + ']').click(); ok('گوشی: ' + k, await vis('.fdk-s') === 0 && await ev(() => { const s = document.querySelector('#ctcModal .fdk-sc'); return s.scrollWidth <= s.clientWidth + 1; })); await C('[data-fdksecs]').click(); }
    await p.context().close(); }
  await b.close(); console.log('identity: ' + n + ' آزمون، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + String(e.message).slice(0, 700)); process.exit(1); });
