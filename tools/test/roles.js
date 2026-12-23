/* آزمون نقش‌های سامانه و اطلاعات پروژه از روی خود صفحه: مدیر اصلی پشتیبان فنی می‌گذارد ← پشتیبان فنی فقط سه ابزار نگهداری را دارد ←
   حالت نگهداری برای همه ← تغییر مشخصات در تاریخچه می‌ماند ← مبلغ‌ها با انتخاب مدیر جدا و پنهان می‌شود ← مرحله با قفل فقط دست مدیر پروژه است.
   استفاده: node tools/test/roles.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium } = require('playwright'); const M = require('./mocksrvPersist.js'), L = M.tables.lists;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ADM = 'آقای کاوه رستمی', TECH = 'آقای بهرام نیک‌پور', EDT = 'آقای آرش صدری';
const rows = k => L.filter(r => r.kind === k), val = r => JSON.parse(String(r.value).slice(String(r.value).indexOf('¦') + 1)), pj = () => val(rows('پروژه').find(r => r.value.startsWith('p1¦')));
L.push({kind: 'دسترسی فرد', value: EDT + '¦pj.edit=1'});
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p;
  const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } };
  const until = async f => { for(let i = 0; i < 60; i++){ if(await f()) return true; await p.waitForTimeout(150); } return false; };
  const as = async who => { if(p) await p.context().close(); process.env.WHO = who; who === ADM ? delete process.env.NONADMIN : process.env.NONADMIN = '1';
    p = await (await b.newContext({viewport: {width: 1360, height: 900}})).newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => ok('خطای صفحه (' + who + '): ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر باز شد', false); d.dismiss(); });
    await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
      const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; }, who);
    await p.goto(URL_); await p.waitForFunction(() => typeof window.acOpen === 'function' && window.__listsSrv && !document.getElementById('pmBoot'), null, {timeout: 25000}); };
  const tools = () => p.evaluate(() => Array.from(document.querySelectorAll('#acM [data-acrun]')).map(x => x.dataset.acrun).join());
  const info = async () => { await p.evaluate(() => { const m = document.getElementById('acM'); if(m) m.remove(); document.documentElement.classList.remove('ac-open'); pjOpen('info', 'p1'); }); await p.waitForSelector('.pj-log'); };

  /* مدیر اصلی */
  await as(ADM); await p.evaluate(() => window.acOpen('all')); await p.waitForSelector('[data-sradd="tech"]');
  ok('مدیر اصلی تنها، برداشتنی نیست', await p.locator('[data-srdel^="root"]').count() === 0);
  await p.locator('.sys-rr', {has: p.locator('[data-sradd="tech"]')}).locator('input').fill(TECH); await p.click('[data-sradd="tech"]');
  ok('پشتیبان فنی ثبت شد', await until(() => rows('پشتیبان فنی سامانه').some(r => r.value === TECH)));
  await p.evaluate(() => window.acOpen('sec')); ok('مدیر همهٔ ابزارهای نگهداری را دارد', (await tools()) === 'sec,log,errs,maint,ver,data,db');

  /* مشخصات پروژه: تاریخچه و قفل مرحله */
  await info(); await p.click('.pj-log summary'); await p.click('[data-pjphby="adm"]'); ok('قفل مرحله ثبت شد', await until(() => rows('قوانین سامانه').some(r => (val(r).v || {}).pjPhaseBy === 'adm')));
  ok('مدیر مرحله را عوض می‌کند', await p.locator('#pjBody .pj-pkb.lk').count() === 0);
  await p.fill('[data-pjf="code"]', 'ZZ'); await p.click('[data-pjsave="info"]'); await until(() => pj().code === 'ZZ');
  { const h = (pj().hist || [])[0] || {}; ok('تاریخچه: چه کسی چه چیزی را', h.w === ADM && JSON.stringify(h.c) === '[["code","","ZZ"]]'); }
  ok('تاریخچه همان لحظه در فرم', await until(async () => /ZZ/.test(await p.textContent('.pj-lgl li >> nth=0').catch(() => ''))));

  /* مبلغ‌ها: پیش‌فرض برای همه؛ با «فقط مدیر و مالی» از مشخصات و تاریخچهٔ همگانی بیرون می‌آید */
  const mny = () => { const r = rows('مبلغ پروژه')[0]; return r ? val(r) : {}; };
  await p.fill('[data-pjf="amount"]', '7654321'); await p.click('[data-pjsave="info"]'); ok('پیش‌فرض: مبلغ در مشخصات پروژه', await until(() => pj().amount === '7654321') && !rows('مبلغ پروژه').length);
  await p.click('[data-pjmny="fin"]'); ok('مبلغ جدا شد', await until(() => pj().mny === 'fin') && mny().amount === '7654321' && JSON.stringify(mny().hist[0].c) === '[["amount","","7654321"]]');
  ok('در مشخصات و تاریخچهٔ همگانی نماند', !JSON.stringify(pj()).includes('7654321') && JSON.stringify(pj().hist[0].c) === '[["mny","همهٔ اعضا","فقط مدیر و مالی"]]');
  await until(async () => await p.locator('[data-pjmny="fin"].on').count() === 1); await p.fill('[data-pjf="amount"]', '8000000'); await p.click('[data-pjsave="info"]'); ok('ویرایش مبلغ در ردیف خودش', await until(() => mny().amount === '8000000') && !('amount' in pj()));

  /* کسی که مشخصات را ویرایش می‌کند ولی مدیر نیست */
  await as(EDT); ok('قاعدهٔ پروژه با اولین باز شدن سایت برقرار است', await p.evaluate(() => window.pmRule('pjPhaseBy', '') === 'adm')); await info(); ok('مرحله برای غیرمدیر قفل است', await p.locator('#pjBody .pj-pkb.lk').count() === 1);
  ok('مبلغ را نمی‌بیند', await p.locator('[data-pjf="amount"]').count() === 0 && !/۸٬۰۰۰٬۰۰۰|8,?000,?000/.test(await p.textContent('#pjBody')));
  await p.fill('[data-pjf="code"]', 'YY'); await p.click('[data-pjsave="info"]'); ok('بقیهٔ مشخصات ثبت می‌شود', await until(() => pj().code === 'YY') && pj().hist[0].w === EDT); ok('ذخیرهٔ او به مبلغ دست نمی‌زند', mny().amount === '8000000');
  ok('کنسول نگهداری برای او نیست', !(await p.evaluate(() => { window.acOpen(''); return Array.from(document.querySelectorAll('#acM [data-acrun]')).some(x => /^(errs|maint|ver|sec)$/.test(x.dataset.acrun)); })));

  /* پشتیبان فنی */
  await as(TECH); await p.evaluate(() => window.acOpen('')); await p.waitForSelector('#acM [data-acrun]'); ok('پشتیبان فنی فقط سه ابزار دارد', (await tools()) === 'errs,maint,ver');
  await p.evaluate(() => window.acOpen('sec')); await p.click('#acM [data-acrun="maint"]'); await p.click('#maintM [data-upkgo]');
  ok('نگهداری برای همهٔ پروژه‌ها', await until(() => rows('حالت نگهداری').some(r => { const o = val(r); return o.on && o.all && o.by === TECH; })));
  await as(EDT); ok('دیگران نوار نگهداری را می‌بینند، بی‌دکمهٔ پایان', await until(async () => await p.locator('#maintBar').count() === 1) && await p.locator('#maintBar button').count() === 0);
  await b.close(); console.log('roles: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
