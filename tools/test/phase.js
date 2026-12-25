/* آزمون سناریوی مرحله‌ها از روی خود صفحه: عوض شدن وضعیت پروژه پیش از ذخیره نشان می‌دهد چه روشن و چه کنار گذاشته می‌شود ← انصراف چیزی ذخیره نمی‌کند ←
   فقط بخش‌های لازم مرحله روشن می‌شوند، بخش داده‌دار خاموش نمی‌شود، «فقط مرحله» به بخش‌ها دست نمی‌زند ← خانه و میز کار کسی که دستش نزده دنبال مرحله می‌آید ←
   کسی که مدیر نیست فقط وضعیت را عوض می‌کند و هماهنگی به مدیر گفته می‌شود.
   استفاده: node tools/test/phase.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium } = require('playwright'); const M = require('./mocksrvPersist.js'), L = M.tables.lists;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ADM = 'آقای کاوه رستمی', TEAM = 'آقای بهرام نیک‌پور', EDT = 'آقای آرش صدری', D2 = 'طراحی تفصیلی و اجرایی (فاز ۲)';
const rows = k => L.filter(r => r.kind === k), js = r => JSON.parse(String(r.value).slice(String(r.value).indexOf('¦') + 1)), pr = () => rows('پروژه').find(r => r.value.startsWith('p1¦')), st = () => js(pr()).status, cfg = () => rows('ماژول‌های پروژه').map(js)[0];
pr().value = 'p1¦' + JSON.stringify(Object.assign(js(pr()), {status: D2}));
L.push({kind: 'دسترسی فرد', value: EDT + '¦pj.edit=1'}, {kind: 'مجوز کار', value: 'w1¦{"item":"حفاری","st":"open"}'});
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p;
  const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } };
  const until = async f => { for(let i = 0; i < 60; i++){ try{ if(await f()) return true; }catch(e){ /* هنوز نرسیده */ } await p.waitForTimeout(150); } return false; };
  const as = async who => { if(p) await p.context().close(); process.env.WHO = who; who === ADM ? delete process.env.NONADMIN : process.env.NONADMIN = '1';
    p = await (await b.newContext({viewport: {width: 1360, height: 900}})).newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => ok('خطای صفحه (' + who + '): ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر باز نشود', false); d.dismiss(); });
    await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
      const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; }, who);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && listNames().length > 3 && !document.getElementById('pmBoot'), null, {timeout: 25000}); await p.waitForFunction(() => window.__modCfgSaved !== undefined); };
  const offs = () => p.evaluate(() => Array.from(modOffAll())), chips = a => p.evaluate(a => Array.from(document.querySelectorAll('#phM [data-ph^="' + a + '|"]')).map(x => x.dataset.ph.split('|')[1]), a);
  const info = async () => { await p.evaluate(() => pjOpen('info', 'p1')); await p.waitForSelector('.pj-log'); }, save = () => p.click('[data-pjsave="info"]');
  const pick = async v => { await p.click('.pj-pk-status .pj-pkb'); await p.click('.pj-pk-status [data-v="' + v + '"]'); };

  /* طراحی ← اجرا */
  await as(ADM); { const o = await offs(); ok('در طراحی کارگاه و مجوز کار خاموش است', ['crew', 'wh', 'ptw'].every(k => o.includes(k))); }
  await info(); await pick('اسکلت'); await save(); await p.waitForSelector('#phM');
  ok('پیش از ذخیره پرسیده می‌شود', st() === D2 && !cfg());
  { const on = await chips('on'); ok('بخش‌های کارگاه و مجوز کارِ داده‌دار روشن می‌شود، بخش تخصصی بی‌کاربرد نه', ['crew', 'wrk', 'wh', 'mc', 'ptw', 'rfi'].every(k => on.includes(k)) && !on.some(k => ['itp', 'rcn', 'cut', 'hov', 'vnd'].includes(k))); }
  await p.click('#phM .phz-g summary'); ok('پیش‌نمایش گروه‌ها', /سرپرست کارگاه.*گزارش روزانه/s.test(await p.textContent('#phM .phz-g')));
  await p.click('#phM label:has([data-ph="on|crew"])'); ok('با برداشتن تیک، پیش‌نمایش هم عوض می‌شود', !/گزارش روزانه/.test(await p.textContent('#phM .phz-g'))); await p.click('#phM label:has([data-ph="on|crew"])');
  await p.click('#phM [data-phgo=""]'); await p.waitForTimeout(500); ok('انصراف چیزی ذخیره نمی‌کند و فرم می‌ماند', st() === D2 && !cfg() && await p.inputValue('[data-pjf="status"]') === 'اسکلت');
  await save(); await p.waitForSelector('#phM'); await p.click('#phM label:has([data-ph="on|mc"])'); await p.click('#phM [data-phgo="all"]');
  ok('وضعیت و مرحله با هم ذخیره شد', await until(() => st() === 'اسکلت' && cfg().phase === 'build'));
  ok('بخش‌ها همان شد که پذیرفته شد', await until(async () => { const o = await offs(); return ['crew', 'wrk', 'wh', 'ptw', 'rfi', 'smt'].every(k => !o.includes(k)) && ['mc', 'itp', 'hov', 'vnd'].every(k => o.includes(k)); }));

  /* همان مرحله، مرحلهٔ بی‌تغییر، فقط مرحله */
  await until(() => p.evaluate(() => !document.querySelector('[data-pjsave="info"]').disabled)); await pick('سفت‌کاری'); await save(); ok('در همان مرحله چیزی پرسیده نمی‌شود', await until(() => st() === 'سفت‌کاری') && await p.locator('#phM').count() === 0);
  const o1 = (await offs()).sort().join(); await until(() => p.evaluate(() => !document.querySelector('[data-pjsave="info"]').disabled)); await pick('تحویل موقت'); await save(); await p.waitForSelector('#phM');
  ok('تحویل: تحویل واحد روشن، بخش داده‌دار روشن می‌ماند', (await chips('on')).join() === 'hov' && !(await chips('off')).includes('ptw') && /مجوز کار/.test(await p.textContent('#phM .phz-n')));
  await p.click('#phM [data-phgo="ph"]'); ok('«فقط مرحله» به بخش‌ها دست نمی‌زند', await until(() => st() === 'تحویل موقت' && cfg().phase === 'handover') && (await offs()).sort().join() === o1);
  /* هماهنگی از صفحهٔ بخش‌ها */
  await p.evaluate(() => { document.getElementById('pjModal').hidden = true; window.modOpen(); }); await p.click('#modM [data-modph="handover"]'); ok('هماهنگی از «بخش‌های فعال»', await until(() => p.evaluate(() => document.querySelector('#modM [data-modk="hov"]').checked && !document.querySelector('#modM [data-modk="la"]').checked && !document.querySelector('#modM [data-modk="mc"]').checked)));
  await p.click('#modM [data-modsave]'); ok('و ذخیره', await until(() => p.evaluate(() => !modIsOff('hov') && modIsOff('la'))));

  /* خانه و میز کار دنبال مرحله */
  await as(TEAM); { const r = await p.evaluate(() => { const o = {}, lay = () => [hlGet() && hlGet().p, wslGet() && wslGet().p].join(), P = HL_P0.find(x => x.k === 'des');
      window.__pjPhase = 'design2'; localStorage.setItem(hlKey(), JSON.stringify({v: 3, p: 'des', o: P.o, h: P.h})); localStorage.setItem(wslKey(), JSON.stringify({p: 'des', o: WSL_P.des.o, h: WSL_P.des.h, ih: []}));
      homeFollow(); o.old = lay() === 'des,des'; window.__pjPhase = 'build'; homeFollow(); o.auto = lay() === 'site,site'; o.first = wsGrpList().filter(g => g.k !== 'fol')[0].k; window.__pjPhase = 'handover'; o.lead = wsGrpList().filter(g => g.k !== 'fol')[0].k;
      window.__pjPhase = 'build'; hlSet({p: 'min', o: P.o, h: [], a: 0}); wslSet({p: 'site', o: ['eng', 'fld'], h: [], ih: []}); window.__pjPhase = 'design1'; homeFollow(); o.mine = lay() === 'min,site' && wsGrpList().filter(g => g.k !== 'fol')[0].k === 'eng' && wslGet().o[0] === 'eng'; return o; });
    ok('چیدمان دست‌نخورده دنبال مرحله می‌آید', r.old && r.auto && r.first === 'fld' && r.lead === 'prj'); ok('چیدمان شخصی می‌ماند', r.mine); }

  /* ویراستارِ غیرمدیر */
  await as(EDT); await info(); await pick('نازک‌کاری و تأسیسات'); await save(); ok('غیرمدیر: وضعیت بی‌پرسش ذخیره می‌شود و بخش‌ها دست نمی‌خورد', await until(() => st() === 'نازک‌کاری و تأسیسات') && await p.locator('#phM').count() === 0 && cfg().phase === 'handover');
  await as(ADM); ok('به مدیر گفته می‌شود', await until(() => p.evaluate(() => /منتظر هماهنگی.*نازک‌کاری/.test(window.modCount()))));
  await b.close(); console.log('phase: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
