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
  const desk = async nm => { await ev(x => ctcOpen(x), nm); await C('.fdk-e').waitFor(); if(p.viewportSize().width < 760) await ev(() => fdkGo(fdkCur(), 'names', true)); await C('.idn-ty').waitFor(); };
  const toast = () => C('.fdk-dt').textContent(), raw = s => !/undefined|NaN|\[object|¦/.test(s);

  if(DEV !== 'phone'){
    await open({viewport: {width: 1440, height: 900}}); await desk(A);
    /* هر نوع فقط فیلدهای خودش */
    ok('پیمانکار', await lab() === 'رشتهٔ کار|مالک واحد هم هست'); const F = {sup: 'کالا یا خدمات|مالک واحد هم هست', cons: 'رشتهٔ کار|تخصص|زیر نظر|مالک واحد هم هست', emp: 'جایگاه|سمت|مالک واحد هم هست', own: 'نسبت با پروژه'};
    for(const k in F){ await C('[data-ctyp=' + k + ']').click(); const l = await lab(); ok('فیلدهای ' + k + ': ' + l, l === F[k]); ok('نام در قرارداد ' + k, await vis('.ctcn') === (k === 'own' ? 0 : 1)); }
    ok('ستون بخش‌ها با نوع عوض می‌شود', await until(async () => await vis('.fdk-n [data-ctxjump=cr]') === 0)); await C('[data-ctyp=emp]').click(); ok('تأیید خود شخص', await vis('.pps-me [data-ppsk]') === 3); await C('[data-ctyp=ctr]').click(); ok('پیمانکار خودش تأییدکنندهٔ کارفرما نیست', await vis('.pps-me') === 0);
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
    /* افراد و سمت‌ها: افزودن نفر، سمت، تأییدکننده؛ همان در گردش سند، چارت و اعلان */
    await ev(() => { document.getElementById('ctcModal').hidden = true; ctcUnlock(); }); const E = 'شرکت توسعهٔ آریا', R1 = 'لیلا کیان‌پور'; await desk(E); const row = () => C('.pps-r').last(); ok('شرکت خودش تأیید نمی‌کند، افرادش می‌کنند', await vis('.pps-me') === 0);
    await C('[data-ctcrep]').click(); ok('ردیف تازه باز است', await row().getAttribute('data-on') === '1'); await row().locator('[data-ctr=n]').fill(R1); await row().locator('[data-ctr=r]').fill('کنترلر کارفرما'); await p.keyboard.press('Escape').catch(() => {});
    ok('سمت‌های پیشنهادی', await ev(() => { const L = [...document.getElementById('ppsRoleList').options].map(o => o.value); return L.includes('کنترلر کارفرما') && !L.includes('کنترل پروژه') && !L.some(x => /پیمانکار/.test(x)); }));
    await row().locator('[data-ppsk=statement]').click(); await row().locator('[data-ppsk=contract]').click(); ok('خلاصهٔ ردیف زنده', /لیلا[^]*کنترلر کارفرما[^]*تأیید صورت وضعیت، قرارداد/.test(await row().locator('.pps-h').innerText()));
    await C('[data-ctcsave]').click(); ok('سمت و تأیید ذخیره شد', await until(() => { const r = rec(E), x = r && (r.r || []).find(x => x.n === R1); return x && x.r === 'کنترلر کارفرما' && x.ap === 'statement,contract'; }));
    const AP = () => ev(R1 => { const S = adminAll.filter(x => x.kind === 'statement' && pick(x.row, AD.review) === 'بررسی کارفرما').map(x => x.row), r = S[0]; if(!r) return null; const D = ckdData('statement¦' + pick(r, AD.id)), now = D.route ? D.route.find(x => x.st === 'now') : null;
      return {h: admHolders('statement', r), w: dqlInfo('statement', r).who, n: now && now.who, d: aprOf('design', r, 'c'), m: aprMine('statement', r, 'بررسی کارفرما', R1), t: aprTag(R1)}; }, R1);
    const a1 = await AP(); ok('سند نزد کارفرما به نام تأییدکننده: ' + JSON.stringify(a1), a1 && a1.h[0] === R1 && a1.w[0] === R1 && (a1.n == null || a1.n === R1) && !a1.d.length && a1.m === null && a1.t === 'تأیید صورت وضعیت، قرارداد');
    /* با حساب کاربری: فقط همان تأییدکننده نتیجه می‌دهد و خبر به او می‌رود */
    const U = 'آقای نیما توکلی'; await row().locator('[data-ppst]').click().catch(() => {}); await ev(([e, u]) => { const c = ctrContactOf(e); c.r.push({n: u, r: 'نمایندهٔ کارفرما', ap: 'statement'}); return new Promise(r => setTimeout(r)); }, [E, U]);
    ok('تأییدکنندهٔ دارای حساب', await ev(([u, me]) => { const r = adminAll.find(x => x.kind === 'statement' && pick(x.row, AD.review) === 'بررسی کارفرما').row; return aprMine('statement', r, 'بررسی کارفرما', u) === true && aprMine('statement', r, 'بررسی کارفرما', me) === false && aprMine('contract', r, 'بررسی کارفرما', me) === null; }, [U, ADM]));
    const n0 = T.nudges ? T.nudges.length : 0; await ev(() => { const r = adminAll.find(x => x.kind === 'statement' && pick(x.row, AD.review) === 'بررسی داخلی').row; window.__nt = []; const o = nudgeTo; nudgeTo = function(to){ window.__nt.push(to); return o.apply(this, arguments); }; return notifyAdmMilestone('statement', pick(r, AD.id), r, {'وضعیت رسیدگی': 'بررسی کارفرما'}); }); ok('خبر اول به تأییدکننده', await ev(u => window.__nt[0] === u && new Set(window.__nt).size === window.__nt.length, U));
    await ev(() => { fdkClean(fdkCur()); document.getElementById('ctcModal').hidden = true; ctcUnlock(); switchTab('tasks'); wsSet('org'); }); await p.locator('.og2').waitFor(); const cc = p.locator('.og2 .ogc-n:visible, .og2 .ogl-n:visible', {hasText: R1}); ok('در چارت با سمت و تأیید', await until(async () => await cc.count() === 1 && /کنترلر کارفرما[^]*تأیید صورت وضعیت، قرارداد/.test(await cc.innerText())));
    /* پروندهٔ تازه */
    await ev(() => ctcNewOpen('')); await C('.cnw').waitFor(); await C('[data-ctyp=emp]').click(); ok('کارفرمای تازه', await lab() === 'جایگاه|سمت|مالک واحد هم هست'); await C('.cnw [data-idv="1"]').click(); await C('.cnw-px').fill('مهندس'); await C('.cnw-fn').fill('سهراب'); await C('.cnw-ln').fill('نیک‌پندار'); await C('.cnw [data-ctk=ro]').fill('مدیرعامل'); await C('[data-cnwsave]').click();
    ok('پروندهٔ تازه با همهٔ فیلدهایش', await until(() => { const r = rec('سهراب نیک‌پندار'); return r && r.t === 'emp' && r.em === 1 && r.px === 'مهندس' && r.ro === 'مدیرعامل'; })); await p.waitForTimeout(400); await ev(() => { const m = document.getElementById('ctcModal'); m.hidden = true; ctcUnlock(); });
    await ev(() => ctcNewOpen('')); await C('.cnw [data-ctyp=wrk]').click(); await C('.wm-name').fill('جواد آزمونی'); await C('.wm-role').fill('بنا'); await C('[data-fdwsave]').click(); ok('کارگر تازه', await until(() => T.workers.some(w => w.name === 'جواد آزمونی'))); ok('و میزش باز شد', await until(async () => await C('.fdk-we').count() === 1 && await C('.wm-name').inputValue() === 'جواد آزمونی'));
    await p.context().close(); }

  if(DEV !== 'desk'){
    await open(Object.assign({}, devices['iPhone 13'])); await desk(A);
    for(const k of ['cons', 'emp', 'own', 'sup', 'ctr']){ await C('[data-ctyp=' + k + ']').click(); ok('گوشی: ' + k + ' بیرون نمی‌زند', await ev(() => { const s = document.querySelector('#ctcModal .fdk-sc'); return s.scrollWidth <= s.clientWidth + 1 && [...s.querySelectorAll('.idn-ty button')].every(x => x.scrollWidth <= x.clientWidth + 1); })); }
    await C('[data-ctcrep]').click(); await C('.pps-r [data-ctr=n]').last().fill('نمایندهٔ آزمونی با نام خیلی خیلی بلند'); await C('.pps-r [data-ppsk]').first().click(); ok('گوشی: ردیف نفر بیرون نمی‌زند', await ev(() => { const s = document.querySelector('#ctcModal .fdk-sc'); return s.scrollWidth <= s.clientWidth + 1; }));
    await ev(async () => { fdkClean(fdkCur()); await wrkLoadWorkers(); await fdwOpen(ckwKey(workersAll[0])); });
    await C('.fdk-we').waitFor(); ok('گوشی: اول فهرست بخش‌ها', await vis('.fdk-n button') === 4 && await vis('.fdk-fm') === 0 && await vis('.fdk-q') === 0);
    for(const k of ['wid', 'wper', 'wpay', 'wacc']){ await C('.fdk-n [data-ctxjump=' + k + ']').click(); ok('گوشی: ' + k, await vis('.fdk-s') === 0 && await ev(() => { const s = document.querySelector('#ctcModal .fdk-sc'); return s.scrollWidth <= s.clientWidth + 1; })); await C('[data-fdksecs]').click(); }
    await p.context().close(); }
  await b.close(); console.log('identity: ' + n + ' آزمون، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + String(e.message).slice(0, 700)); process.exit(1); });
