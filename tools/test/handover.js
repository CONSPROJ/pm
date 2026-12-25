/* آزمون تحویل واحد از روی خود صفحه: مالک از «واحد من» فقط واحد خودش را می‌بیند و درخواست می‌دهد ← تیم از کارتابل یا
   «تحویل واحد» می‌پذیرد و به پیمانکار می‌سپارد (یک ایراد، نه دو تا) ← مالک وضعیت را می‌بیند و اگر درست نشده دوباره می‌گوید ←
   نپذیرفتن با دلیل. رد سرور متن مالک را پاک نمی‌کند، متن مالک هرگز کد نمی‌شود، و کسی که مالک نیست این صفحه را ندارد.
   استفاده: node tools/test/handover.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium } = require('playwright'); const M = require('./mocksrvPersist.js'), L = M.tables.lists;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ADM = 'آقای کاوه رستمی', OWN = 'آقای بهرام نیک‌پور', CO = 'آقای رضایی (مالک)';
const js = r => JSON.parse(r.value.slice(r.value.indexOf('¦') + 1)), of = k => L.filter(r => r.kind === k).map(r => Object.assign({key: r.value.split('¦')[0]}, js(r)));
const snags = () => of('ایراد تحویل'), reqs = () => of('پیشنهاد اصلاح').filter(x => x.k === 'unit'), add = (k, v) => L.push({kind: k, value: v}), told = (who, t) => M.tables.nudges.some(x => { const s = JSON.stringify(x); return s.includes(who) && s.includes(t); });
{ const pr = L.find(r => r.kind === 'پروژه' && r.value.startsWith('p1¦')); pr.value = 'p1¦' + JSON.stringify(Object.assign(js(pr), {status: 'تحویل موقت'})); }
const J = JSON.stringify, U = ['1601', '1602', '1402'];
add('حساب طرف', OWN + '¦' + CO + '¦own'); [U[0], U[2]].forEach(u => add('کارت واحد', u + '¦' + J({own: CO, area: '128.5', ty: 'دو خوابه', st: 'sold'}))); add('کارت واحد', U[1] + '¦' + J({own: 'خانم مریم احمدی', st: 'sold'}));
add('تحویل واحد', 'h1¦' + J({no: 'HO-001', u: U[0], own: CO, date: '۱۴۰۵/۰۷/۱۲', war: '12', st: 'done', by: ADM, chk: {}, log: []}));
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p;
  const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } };
  const until = async f => { for(let i = 0; i < 60; i++){ try{ if(await f()) return true; }catch(e){ /* هنوز نرسیده */ } await p.waitForTimeout(150); } return false; };
  const as = async (who, phone) => { if(p) await p.context().close(); process.env.WHO = who; who === ADM ? delete process.env.NONADMIN : process.env.NONADMIN = '1';
    p = await (await b.newContext({viewport: phone ? {width: 390, height: 800} : {width: 1360, height: 900}})).newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => ok('خطای صفحه (' + who + '): ' + e.message, false));
    await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
      const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; }, who);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && listNames().length > 3 && !document.getElementById('pmBoot') && window.__modCfgSaved !== undefined, null, {timeout: 25000}); };
  const mine = async () => { await p.evaluate(() => { const m = document.getElementById('unM'); if(m) m.remove(); return unMineOpen(); }); await p.waitForSelector('#unM .uc-hero'); }, txt = s => p.evaluate(s => (document.querySelector(s) || {}).textContent || '', s);
  const unit = async u => { await p.evaluate(u => { const m = document.getElementById('ctProfModal'); if(m) m.remove(); return fxSnagOpen(u); }, u); await p.waitForSelector('#ctProfModal .fxs-sum'); };
  const send = async (t, hot) => { await p.click('#unM [data-muadd="1"]'); await p.fill('#unM [data-muf="txt"]', t); if(hot) await p.check('#unM [data-muf="hot"]'); await p.click('#unM [data-musend]'); };

  /* مالک، روی گوشی */
  await as(OWN, true); ok('مالک «واحد من» را در میز کار دارد', await until(() => p.evaluate(() => wsAll().some(x => x.k === 'myu'))));
  await p.evaluate(() => { switchTab('tasks'); wsSet('myu'); }); ok('از میز کار باز می‌شود', await until(() => p.$('#unM .uc-hero'))); await mine();
  ok('فقط واحدهای خودش', (await p.evaluate(() => Array.from(document.querySelectorAll('#unM [data-muu]')).map(x => x.dataset.muu))).sort().join() === [U[2], U[0]].sort().join());
  ok('تاریخ تحویل و ضمانت', /۱۴۰۶\/۰۷\/۱۲/.test(await txt('#unM .uc-hero')) && /۱۴۰۵\/۰۷\/۱۲/.test(await txt('#unM .smy')));
  await p.click('#unM [data-muu="' + U[2] + '"]'); ok('جابه‌جایی بین واحدها', /هنوز تحویل نشده/.test(await txt('#unM .uc-hero'))); await p.click('#unM [data-muu="' + U[0] + '"]');
  await p.click('#unM [data-muadd="1"]'); await p.click('#unM [data-musend]'); ok('بی‌متن فرستاده نمی‌شود', !reqs().length && await p.$('#unM [data-musend]'));
  await p.click('#unM [data-muadd="0"]'); await p.route(/rest\/v1\/lists/, r => r.request().method() === 'POST' ? r.fulfill({status: 403, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: '{"code":"42501","message":"new row violates row-level security policy"}'}) : r.fallback());
  await send('شیر چکه می‌کند <img src=x onerror="window.__x=1">', true); ok('رد سرور: پیام می‌آید و متن می‌ماند', await until(() => p.evaluate(() => /چکه/.test((document.querySelector('#unM [data-muf="txt"]') || {}).value) && !document.querySelector('#unM [data-musend]').disabled)) && !reqs().length);
  await p.unroute(/rest\/v1\/lists/); await p.evaluate(() => document.querySelectorAll('.modal-bg:not(#unM)').forEach(x => { x.hidden = true; })); await p.evaluate(() => document.querySelector('#unM [data-musend]').click());
  ok('درخواست ثبت شد، فوری و به نام خودش', await until(() => reqs().length === 1 && reqs()[0].hot === 1 && reqs()[0].by === OWN && reqs()[0].id === U[0] && reqs()[0].st === 'open'));
  ok('وضعیت: در انتظار بررسی', await until(async () => /در انتظار بررسی/.test(await txt('#unM .un-s')))); ok('متن مالک کد نمی‌شود', !(await p.evaluate(() => window.__x)) && !(await p.$('#unM .un-q img')));
  ok('به مدیر پروژه خبر رسید', await until(() => told(ADM, 'درخواست تازهٔ مالک')));

  /* تیم: کارتابل ← پذیرش ← ایراد */
  await as(ADM); await p.evaluate(() => { apvOpen(); }); ok('در کارتابل تأیید هست', await until(async () => /درخواست مالک/.test(await txt('#apvM')) && /واحد ۱۶۰۱/.test(await txt('#apvM')))); await p.evaluate(() => document.getElementById('apvM').remove());
  await p.evaluate(() => regOpen('hov')); await p.waitForSelector('#regM .un-map'); ok('نمای همهٔ واحدها', await p.evaluate(u => { const e = u => document.querySelector('#regM .ub-u[data-fxgo="snag:' + u + '"]'); return e(u[0]).classList.contains('st-sold') && !!e(u[0]).querySelector('em') && !e(u[1]).querySelector('em'); }, U));
  await p.click('#regM .ub-u[data-fxgo="snag:' + U[0] + '"]'); await p.waitForSelector('#ctProfModal .un-q'); ok('متن مالک نزد تیم هم کد نمی‌شود', !(await p.$('#ctProfModal .un-q img')) && !(await p.evaluate(() => window.__x)));
  await p.click('#ctProfModal [data-unacc]:not([data-unacc=""])'); ok('مهلت پیشنهادی پر است', !!(await p.inputValue('#ctProfModal [data-unf="due"]'))); await p.fill('#ctProfModal [data-unf="due"]', 'فردا'); await p.click('#ctProfModal [data-unok]'); await p.waitForTimeout(400); ok('مهلت نامفهوم ثبت نمی‌شود', !snags().length);
  await p.evaluate(() => { document.querySelectorAll('.modal-bg:not(#ctProfModal):not(#regM)').forEach(x => { x.hidden = true; }); const m = document.getElementById('ctProfModal'); m.querySelector('[data-unf="due"]').value = '۱۴۰۵/۱۱/۰۱'; m.querySelector('[data-unf="ctr"]').value = 'شرکت نوین'; const k = m.querySelector('[data-unok]'); k.click(); k.click(); });
  ok('یک ایراد پس از تحویل، با پیمانکار و مهلت', await until(() => { const S = snags(); return S.length === 1 && S[0].af === 1 && S[0].ctr === 'شرکت نوین' && S[0].due === '۱۴۰۵/۱۱/۰۱' && S[0].by === OWN && S[0].hot === 1; }));
  ok('درخواست بسته شد و مالک خبر گرفت', await until(() => reqs().length === 1 && reqs()[0].st === 'done' && told(OWN, 'پذیرفته شد'))); const key = snags()[0].key;
  await unit(U[0]); await p.click('#ctProfModal [data-fxsst="' + key + '|fixed"]'); ok('رفع شد', await until(() => snags().length === 1 && snags()[0].st === 'fixed' && told(OWN, 'کار انجام شد')));

  /* مالک: هنوز درست نشده */
  await as(OWN, true); await mine(); ok('مالک «انجام شد» را می‌بیند', /انجام شد/.test(await txt('#unM .un-s'))); await p.click('#unM [data-mure]'); await p.fill('#unM [data-muf="txt"]', 'باز هم چکه می‌کند'); await p.click('#unM [data-musend]'); ok('پیگیری ثبت شد', await until(() => reqs().some(x => x.re === key && x.st === 'open')));
  ok('تا بررسی، دوباره نمی‌شود پرسید', await until(() => p.evaluate(() => !document.querySelector('#unM [data-mure]')))); await send('پنجرهٔ اتاق خواب بسته نمی‌شود');  ok('درخواست دوم', await until(() => reqs().length === 3));
  await as(ADM); await unit(U[0]); { const re = reqs().find(x => x.re), o2 = reqs().find(x => !x.re && x.st === 'open');
    await p.click('#ctProfModal [data-unacc="' + re.key + '"]'); await p.click('#ctProfModal [data-unok]'); ok('همان ایراد دوباره باز شد', await until(() => snags().length === 1 && snags()[0].st === 'open' && /باز هم/.test(snags()[0].n)));
    await p.click('#ctProfModal [data-unno="' + o2.key + '"]'); await p.waitForSelector('textarea:visible'); await p.fill('textarea:visible', 'خارج از ضمانت است'); await p.evaluate(() => { const t = Array.from(document.querySelectorAll('textarea')).find(x => x.offsetParent && /ضمانت/.test(x.value)); const m = t.closest('.modal-bg, [role="dialog"]') || t.parentElement.parentElement; Array.from(m.querySelectorAll('button')).find(x => x.textContent.trim() === 'ثبت').click(); });
    ok('نپذیرفتن با دلیل', await until(() => { const x = reqs().find(y => y.key === o2.key); return x && x.st === 'rejected' && /ضمانت/.test(x.note); })); }
  await p.evaluate(u => { document.querySelectorAll('.modal-bg').forEach(x => { if(x.id === 'ctProfModal') x.remove(); }); return fxSnagOpen(u); }, U[1]); await p.click('#ctProfModal [data-unhov]'); await p.waitForSelector('#regM .rg-form'); ok('برگهٔ تازه از کارت واحد پر می‌شود', await p.evaluate(() => { const v = k => (document.querySelector('#regM .rg-form [data-rgf="' + k + '"]') || {}).value; return v('own') === 'خانم مریم احمدی' && v('war') === '۱۲' && v('u') === '1602'; }) && await until(() => p.evaluate(() => { const a = document.querySelector('#regM .rg-form').getBoundingClientRect(), b = document.querySelector('#regM .fx-bd').getBoundingClientRect(); return a.top >= b.top - 2 && a.top < b.top + b.height / 2; })));
  await p.click('#regM [data-rgcancel]'); await p.waitForSelector('#regM .un-map'); await unit(U[0]); await p.click('#ctProfModal [data-unhov]'); ok('برگهٔ واحد تحویل‌شده همان‌جا باز و جلوی چشم است', await until(() => p.evaluate(() => { const e = document.querySelector('#regM .rv-pg .rv-c.hd'), b = document.querySelector('#regM .fx-bd').getBoundingClientRect(); if(!e) return false; const a = e.getBoundingClientRect(); return a.top >= b.top - 2 && a.top < b.bottom - 60; })));
  await as(OWN, true); await mine(); ok('مالک دلیل را می‌بیند', /پذیرفته نشد/.test(await txt('#unM .un-s')) && /خارج از ضمانت/.test(await txt('#unM .un-s')) && /در دست رسیدگی/.test(await txt('#unM .un-s')));

  /* کسی که مالک نیست */
  await as('آقای آرش صدری'); ok('غیرمالک «واحد من» ندارد', await p.evaluate(async () => { await unMineOpen(); return !wsAll().some(x => x.k === 'myu') && !document.getElementById('unM'); }));
  await b.close(); console.log('handover: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
