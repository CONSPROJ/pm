/* آزمون کنسول مدیریت از روی خود صفحه: نمای کلی کارهای منتظر را نشان می‌دهد ← هر ابزار فقط یک جا هست ← دکمهٔ «برگشت» گوشی قدم‌به‌قدم برمی‌گردد ←
   جست‌وجو آدم و قانون را هم پیدا می‌کند و به همان ردیف می‌برد ← قانون بی‌بارگذاری دوبارهٔ سایت اعمال می‌شود ← از ابزار بیرونی راه برگشت هست.
   استفاده: node tools/test/console.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium, devices } = require('playwright'); const M = require('./mocksrvPersist.js'), L = M.tables.lists;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ADM = 'آقای کاوه رستمی', ANY = 'آقای آرش صدری'; process.env.WHO = ADM;
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p;
  const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } };
  const until = async f => { for(let i = 0; i < 50; i++){ if(await f()) return true; await p.waitForTimeout(120); } return false; };
  const open = async o => { if(p) await p.context().close(); p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => ok('خطای صفحه: ' + e.message, false)); await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, ADM);
    await p.goto(URL_); await p.waitForFunction(() => typeof window.acOpen === 'function' && window.__listsSrv && !document.getElementById('pmBoot'), null, {timeout: 25000}); };
  const st = () => p.evaluate(() => { const m = document.getElementById('acM'); return [m ? (m.classList.contains('ac-in') ? 'in' : 'list') : 'out', !!document.querySelector('.modal-bg.fx-page')].join(); });
  const find = async q => { await p.fill('#acM .ac-q input', q); await p.waitForSelector('#acM.ac-qon .ac-h'); };

  /* گوشی */
  await open(devices['iPhone 13']); await p.evaluate(() => switchTab('tasks')); await p.waitForTimeout(500); await p.evaluate(() => { try{ sessionStorage.removeItem('siteLogM.acSec'); }catch(e){} window.acOpen(''); });
  await p.click('#acM [data-acsec="prj"]'); await p.click('#acM [data-acrun="mods"]'); ok('ابزار جای محتوا باز می‌شود', await until(async () => await st() === 'in,true'));
  for(const [t, w] of [['برگشت از ابزار به فهرست بخش', 'in,false'], ['برگشت به همهٔ بخش‌ها', 'list,false'], ['برگشت از کنسول به همان صفحه', 'out,false']]){ await p.goBack(); ok(t, await until(async () => await st() === w)); }
  ok('زبانهٔ زیر کنسول عوض نشده', await p.evaluate(() => document.getElementById('tabBar').dataset.cur) === 'tasks');
  /* بازِ فوری پس از عوض شدن بخش، وقتی تاریخچه آماده است: «برگشت» به همان بخش */
  await p.waitForTimeout(2600); await p.evaluate(() => { switchTab('admin'); window.acOpen(''); }); await until(async () => (await st())[0] !== 'o'); await p.waitForTimeout(250); await p.goBack(); ok('برگشت پس از باز کردن فوری', await until(async () => await st() === 'out,false')); await p.waitForTimeout(400); ok('همان بخش می‌ماند', await p.evaluate(() => document.getElementById('tabBar').dataset.cur) === 'admin'); await p.evaluate(() => switchTab('tasks')); await p.waitForTimeout(900);
  ok('منوی گوشی بریده نیست', await p.evaluate(() => { window.acOpen(''); const m = document.getElementById('acM'); if(m.classList.contains('ac-in')) m.querySelector('[data-acback]').click(); return Array.from(m.querySelectorAll('.ac-ng')).every(g => g.scrollHeight <= g.clientHeight + 2); }));

  /* بستن یک پنجره هم‌زمان با باز شدن پنجرهٔ بعدی شمارش «برگشت» را به هم نزند (پیش‌تر آدم از سایت بیرون می‌افتاد) */
  const at = () => p.evaluate(() => [navigation.currentEntry.index, (history.state && history.state.ov) || 0, window.navDepth()].join()).catch(() => 'بیرون از سایت');
  await p.evaluate(() => { acCloseMe(); switchTab('tasks'); }); await p.waitForTimeout(900); const base = await at();
  for(const f of [() => { window.acOpen('prj'); acRun('rules'); }, () => { window.acOpen('sec'); acRun('sec', 'srv'); }, () => window.myAccOpen('fin'), () => { window.acOpen('ov'); acRun('users'); }, () => window.issOpen(''), () => window.acOpen('all'), () => { window.acOpen('prj'); acRun('mods'); }, () => window.invHubOpen('new')]){
    await p.evaluate(f).catch(() => {}); await p.waitForTimeout(330);
    ok('قدم‌های تاریخچه با پنجره‌های باز یکی است', await until(async () => { const [, a, d] = (await at()).split(','); return a === d && +d > 0; }));
    await p.evaluate(() => { document.getElementById('acM')?.remove(); document.querySelectorAll('.modal-bg:not([hidden])').forEach(m => { m.hidden = true; }); }).catch(() => {}); }
  ok('پس از بستن همه همان‌جای اول است: ' + base + ' / ' + await at(), await until(async () => await at() === base));
  await p.evaluate(() => { window.acOpen('prj'); acRun('rules'); }); await until(async () => /,[1-9]$/.test(await at())); await p.reload(); await p.waitForFunction(() => typeof window.acOpen === 'function' && window.__listsSrv && !document.getElementById('pmBoot'), null, {timeout: 25000});
  ok('پس از تازه کردن صفحه قدم مانده‌ای نیست', await until(async () => /,0,0$/.test(await at())));

  /* دسکتاپ */
  await open({viewport: {width: 1360, height: 900}}); await p.evaluate(() => window.acOpen('ov'));
  ok('کارهای منتظر با دکمه', await until(async () => await p.locator('#acM .ac-td [data-acrun="sec"]').count() > 0));
  ok('نمای کلی واژهٔ فنی ندارد', !/sql|supabase|rpc|مرحلهٔ ۲/i.test(await p.textContent('#acM .ac-body')));
  const D = await p.evaluate(() => { const k = [].concat(...AC_SECS.map(s => s.ks || [])); return k.filter((x, i) => k.indexOf(x) !== i).join(); }); ok('هر ابزار فقط در یک بخش: ' + D, !D);
  ok('هر ابزار نام روشن و آیکن خودش را دارد', await p.evaluate(() => AC_SECS.every(s => AC_SIC[s.k] && (s.ks || []).every(k => (AC_RENAME[k] || AC_EXTRA[k]) && AC_IC[k]))));
  ok('سه حلقهٔ سلامت', await until(async () => await p.locator('#acM .ac-hero .ac-rg .a').count() === 3 && await p.locator('#acM .ac-hl button').count() === 3));

  await find('صدری'); ok('جست‌وجو آدم‌ها را می‌آورد', await p.locator('#acM [data-acusr="' + ANY + '"]').count() === 1);
  await p.click('#acM [data-acusr="' + ANY + '"]'); ok('مستقیم به حساب همان نفر', await until(async () => await p.locator('.um-row.is-open[data-user-row="' + ANY + '"]').count() === 1));
  ok('بخش همان ابزار در ستون روشن است', await until(async () => await p.locator('#acM [data-acsec="ppl"].on').count() === 1));
  await find('چیزی‌که‌نیست'); ok('جست‌وجو ابزار باز را می‌بندد', await p.locator('#profileModal').isHidden()); ok('جست‌وجوی بی‌نتیجه راهنما دارد', /پیدا نشد/.test(await p.textContent('#acM .ac-body')));

  /* قانون: همان لحظه و بی‌بار شدن دوبارهٔ سایت */
  await p.evaluate(() => { window.__same = 1; }); await find('خرید «هشدار»'); await p.locator('#acM [data-acrule^="prWarn"]').click();
  await p.waitForSelector('#rulesM [data-rlk="prWarn"]'); ok('مهلت اسناد در صفحهٔ قوانین تکرار نشده', await p.locator('#rulesM [data-rlk="nearDueDays"]').count() === 0);
  await p.fill('#rulesM [data-rlk="prWarn"]', '2'); await p.click('#rulesM [data-rlsave]');
  ok('قانون ثبت شد', await until(() => L.some(r => r.kind === 'قوانین سامانه' && /"prWarn":"?2/.test(r.value))));
  ok('همان لحظه اعمال می‌شود و کنسول باز می‌ماند', await until(() => p.evaluate(() => window.__same === 1 && PR_WARN() === 2 && !!document.getElementById('acM'))));

  /* ابزاری که بیرون از کنسول است، راه برگشت دارد */
  await p.evaluate(() => window.acOpen('sec')); await p.click('#acM [data-acrun="data"]'); ok('از کنسول بیرون رفت', await until(async () => (await st()).startsWith('out')));
  await p.locator('text=مدیریت سامانه').locator('visible=true').first().waitFor(); ok('دکمهٔ بازگشت به کنسول', await p.evaluate(() => { const x = document.getElementById('navBack') || document.querySelector('[class*="nav-back"],[id*="navBack"],[data-navback]'); if(!x) return false; (x.querySelector('button') || x).click(); return true; }) && await until(async () => (await st()).startsWith('in')));
  await b.close(); console.log('console: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
