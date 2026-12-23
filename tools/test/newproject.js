/* آزمون ساختن پروژه از روی خود صفحه: سه قدم فرم ← نقش کارفرما، پروندهٔ طرف‌ها و نماینده‌ها در همان پروژهٔ تازه می‌نشیند (نه پروژهٔ فعلی) ←
   ساخت حساب برای نمایندهٔ بی‌حساب ← ورود به پروژه و باز شدن چارت ← نماینده فقط به اندازهٔ نقش طرفش می‌بیند.
   استفاده: node tools/test/newproject.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium } = require('playwright'); const M = require('./mocksrvPersist.js'), L = M.tables.lists;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ADM = 'آقای کاوه رستمی', CONS = 'آقای آرش صدری', TEAM = 'آقای بهرام نیک‌پور', EMP = 'خانم مینا کاظمی', CO = 'شرکت آفتاب', TN = 'مهندسین مشاور طرح نو';
const rows = (k, pid) => L.filter(r => r.kind === k && (!pid || r.project_id === pid)), js = v => JSON.parse(v.slice(v.indexOf('¦') + 1));
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p;
  const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } };
  const until = async f => { for(let i = 0; i < 70; i++){ if(await Promise.resolve(f()).catch(() => false)) return true; await p.waitForTimeout(150); } return false; };
  const as = async (who, pj) => { if(p) await p.context().close(); process.env.WHO = who; who === ADM ? delete process.env.NONADMIN : process.env.NONADMIN = '1';
    p = await (await b.newContext({viewport: {width: 1360, height: 900}})).newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => ok('خطای صفحه (' + who + '): ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر باز نشود', false); d.dismiss(); });
    await M.install(p);
    await p.addInitScript(([w, j]) => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1'); if(j && !localStorage.getItem('siteLogM.project.v1')) localStorage.setItem('siteLogM.project.v1', j);
      const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; }, [who, pj || '']);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && listNames().length > 3 && !document.getElementById('pmBoot'), null, {timeout: 25000}); };
  const fill = async (k, v) => { await p.fill('[data-pjw="' + k + '"]', v); await p.keyboard.press('Escape'); };

  await as(ADM); await p.evaluate(() => pjOpen('new')); await p.waitForSelector('.pj-steps');
  /* قدم ۱: نام و مرحله لازم است؛ بخش‌ها از مرحله می‌آیند */
  await p.click('[data-pjstep="2"]'); ok('بی‌نام جلو نمی‌رود', await p.locator('.fld-miss [data-pjf="name"], [data-pjf="name"].fld-miss').count() > 0);
  await p.fill('[data-pjf="name"]', 'برج باغ مینو'); await p.click('[data-pjstep="2"]'); ok('بی‌مرحله جلو نمی‌رود', await p.locator('.pjn-lead').count() === 0);
  await p.click('.pj-pk-status .pj-pkb'); await p.click('.pj-pk-status [data-v="طراحی مفهومی و مقدماتی (فاز ۱)"]'); await p.click('[data-pjnf="mod"] summary');
  ok('در طراحی بخش‌های کارگاه خاموش است', await until(() => p.evaluate(() => !document.querySelector('[data-pjnmod="wh"]').checked && document.querySelector('[data-pjnmod="tasks"]').checked)));
  await p.click('.pj-md:has([data-pjnmod="hse"])'); await until(() => p.evaluate(() => document.querySelector('[data-pjnmod="hse"]').checked));
  await p.click('[data-pjstep="2"]'); await p.waitForSelector('.pjn-lead');
  /* قدم ۲: راهبر و طرف‌ها */
  await p.click('[data-pjnlead="watch"]'); await fill('pty|0|r', EMP); await p.click('[data-pjstep="3"]'); ok('نماینده بی‌نام شرکت پذیرفته نمی‌شود', await p.locator('.pjn-rv').count() === 0);
  await fill('pty|0|n', CO); await p.click('[data-pjwadd="cons"]'); await fill('pty|1|n', TN); await p.selectOption('[data-pjw="pty|1|d"]', 'نظارت عالیه'); await fill('pty|1|r', CONS);
  await p.click('[data-pjwadd="ctr"]'); await fill('pty|2|n', 'سازه‌گستر'); await p.click('[data-pjstep="3"]'); await p.waitForSelector('.pjn-rv');
  ok('مرور: نمایندهٔ بی‌حساب گفته می‌شود', new RegExp(EMP + '.*حساب ندارد').test(await p.textContent('.pjn-rv')));
  await fill('ppl|0|n', TEAM); await fill('ppl|0|r', 'مدیر پروژه'); await p.click('[data-pjcreate]'); await p.waitForSelector('.pjn-ok');

  const P = rows('پروژه').find(r => r.value.includes('برج باغ مینو')), id = P.value.split('¦')[0], reg = () => js(rows('پروژه').find(r => r.value.startsWith(id + '¦')).value), mem = w => (rows('عضو پروژه').find(r => r.value.startsWith(id + '¦' + w + '¦')) || {value: ''}).value.split('¦');
  ok('عوامل پروژه از همان طرف‌ها', JSON.stringify([reg().employer, reg().consultant, reg().contractor]) === JSON.stringify([[CO], [TN], ['سازه‌گستر']]));
  ok('فقط بخشی که عوض شده ذخیره می‌شود', JSON.stringify(reg().mods) === '{"hse":true}');
  { const r = rows('ماژول‌های پروژه', id), c = r[0] ? js(r[0].value) : {off: []}; ok('بخش‌های مرحله در همان پروژه: ایمنیِ روشن‌شده می‌ماند، کارگاه و بخش تخصصی بی‌کاربرد خاموش، جلسات روشن', r.length === 1 && c.phase === 'design1' && ['wh', 'crew', 'itp', 'qt'].every(k => c.off.includes(k)) && !c.off.includes('hse') && !c.off.includes('mtg')); }
  ok('نقش کارفرما در همان پروژه', rows('قوانین سامانه', id).some(r => (js(r.value).v || {})['coScope.emp'] === 'all') && !L.some(r => r.kind === 'قوانین سامانه' && r.project_id !== id && /coScope\.emp/.test(r.value)));
  ok('نماینده‌ها به تیمشان وصل و سرپرست‌اند', [[EMP, CO, 'emp'], [CONS, TN, 'cons']].every(([w, c, t]) => rows('حساب طرف', id).some(r => r.value === [w, c, t].join('¦')) && rows('مدیر شرکت', id).some(r => r.value === w + '¦' + c)));
  ok('پروندهٔ مشاور با رشته‌اش', rows('پیمانکار — تماس', id).some(r => r.value.startsWith(TN + '¦') && js(r.value).d === 'نظارت عالیه' && js(r.value).t === 'cons'));
  ok('عضویت‌ها', mem(ADM)[3] === '1' && mem(ADM)[4] === 'فعال' && mem(TEAM)[2] === 'مدیر پروژه' && mem(TEAM)[4] === 'دعوت' && mem(CONS)[4] === 'دعوت');

  /* نمایندهٔ بی‌حساب: با همان سمت و دسترسی حساب می‌گیرد */
  await p.click('[data-pjacct]'); await p.waitForSelector('#invHubM .ivx-rq'); await p.click('#invHubM [data-ivsend]');
  ok('حساب نماینده ساخته و عضو شد', await until(() => mem(EMP)[4] === 'فعال' && mem(EMP)[2] === 'نمایندهٔ کارفرما' && M.tables.people.some(x => x.name === EMP)));

  /* ورود به پروژهٔ تازه */
  await as(ADM, id); ok('اولین ورود چارت باز می‌شود', await until(async () => await p.locator('#ogDeskModal').count() === 1)); ok('ماندهٔ ساختن پاک شد', await until(() => !reg().seed));
  await p.evaluate(() => { document.getElementById('ogDeskModal').remove(); window.accOpenAt({ext: 'emp'}); }); ok('صفحهٔ دسترسی همان نقش را نشان می‌دهد', await until(async () => (await p.getAttribute('[data-axprole].on', 'data-axprole')) === 'watch'));

  /* نمایندهٔ مشاور فقط سهم خودش */
  { const m = rows('عضو پروژه').find(r => r.value.startsWith(id + '¦' + CONS + '¦')); m.value = m.value.replace('¦دعوت¦', '¦فعال¦'); }
  await as(CONS, id); ok('نمایندهٔ مشاور به تیم خودش محدود است', await until(() => p.evaluate(c => window.coScopeMe() === c && window.coIsMgr(), TN)));
  ok('و ابزار مدیریت پروژه ندارد', await p.evaluate(() => !window.canUser(activeUserName(), 'pj.edit') && !isAdminUser()));
  await b.close(); console.log('newproject: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
