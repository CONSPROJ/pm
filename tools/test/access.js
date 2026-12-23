/* آزمون دسترسی سمت‌محور از روی خود صفحه: درجه ← ردیف سرور ← اثر روی فرد ← بازخوانی ← بالادست بخش ← برگشت به پیش‌فرض ← رد سرور.
   استفاده: node tools/test/access.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'); const { install, tables } = require('./mock.js');
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', POS = 'امور قراردادی', WHO = 'آقای بهرام نیک‌پور', UP = 'سرپرست کارگاه', BOSS = 'آقای یزدانی', MANY = 'مهندس اجرا';
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 1440, height: 900}})).newPage(); let n = 0, bad = 0, reject = false;
  const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } };
  p.on('pageerror', e => ok('خطای صفحه: ' + e.message, false)); await install(p);
  await p.route(/rest\/v1\/lists/, r => reject && r.request().method() === 'POST' ? r.fulfill({status: 403, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: '{"code":"42501","message":"row-level security"}'}) : r.fallback());
  await p.addInitScript(() => { localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
    const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; });
  const open = async () => { await p.goto(URL_); await p.waitForFunction(() => typeof window.accOpenAt === 'function' && window.__listsSrv && listNames().length > 3, null, {timeout: 30000}); await p.evaluate(x => window.accOpenAt({pos: x}), POS); await p.waitForSelector('[data-axs] .axs-seg'); };
  const idle = () => p.waitForFunction(() => !axs.busy, null, {timeout: 15000});
  const seg = async (pos, m, d) => { await p.click(`[data-axsd="${d}"][data-n="${pos}"][data-m="${m}"]`); await idle(); };
  const has = (who, k) => p.evaluate(([w, k]) => canUser(w, k), [who, k]), all = () => p.evaluate(() => JSON.stringify(accPeople().map(x => [roleOf(x), PERM_CAPS.map(c => canUser(x, c.k) ? 1 : 0).join('')])));
  const rows = k => tables.lists.filter(r => r.kind === k).map(r => r.value);
  await open();
  /* پیش‌فرض‌های برنامه در فایل سرور (access_positions.sql) همین‌ها باشد؛ بازسازی: WRITE=1 */
  { const F = path.join(__dirname, '../../access_positions.sql'), sql = fs.readFileSync(F, 'utf8'), D = await p.evaluate(() => { const o = {caps: {}, roles: PERM_ROLE_DEF, def: {}, lib: {}};
      PERM_CAPS.forEach(c => { const x = capSec(ACC_CAP, c.k); if(x) o.caps[c.k] = x.m + ':' + x.n; }); OG_DEF.forEach(d => { if(!(d.n in o.def)) o.def[d.n] = d.up || ''; });
      OG_LIB.forEach(([, L]) => L.forEach(([n, , , up]) => { if(!(n in o.def) && !(n in o.lib)) o.lib[n] = up || ''; })); return o; });
    const txt = "--DATA\n'" + JSON.stringify(D).replace(/'/g, "''") + "'\n--END", re = /--DATA\n[\s\S]*?\n--END/;
    if(process.env.WRITE) fs.writeFileSync(F, sql.replace(re, () => txt)); else ok('پیش‌فرض‌های access_positions.sql تازه است (WRITE=1 node tools/test/access.js URL)', re.exec(sql)[0] === txt); }
  const before = JSON.parse(await all());
  ok('در شروع QC مدیریت ندارد', !(await has(WHO, 'qc.manage')));
  await seg(POS, 'qc', 3); ok('درجهٔ مدیریت اثر کرد', await has(WHO, 'qc.manage'));
  ok('فهرست اجازه روی سرور', rows('دسترسی نقش').some(v => v.startsWith('qc.manage=') && v.split('=')[1].split('|').includes(POS)));
  ok('ردیف سمت روی سرور', rows('سمت سازمانی').some(v => v.startsWith(POS + '¦') && JSON.parse(v.split('¦')[1]).ms.includes('qc')));
  await seg(POS, 'qc', 1); ok('درجهٔ مشاهده', await has(WHO, 'rep.qc') && !(await has(WHO, 'qc.manage')) && !(await has(WHO, 'qc.request')));
  await seg(POS, 'docs', 0); ok('ندارد، حتی از الگوی پایه', !(await has(WHO, 'tab.admin')) && !(await has(WHO, 'write.adm')));
  const same = async nm => { const now = JSON.parse(await all()); return before.every((x, i) => x[0] === nm || (x[0] === 'مدیریت پروژه') || x[1] === now[i][1]); };
  ok('سمت‌های دیگر دست نخوردند', await same(POS));
  await seg(POS, 'qc', 3); await p.selectOption(`[data-axsup="qc"][data-n="${POS}"]`, UP); await idle();
  ok('بالادست بخش اجازهٔ پایین‌دست را دارد', await has(BOSS, 'qc.manage')); ok('فقط در همان بخش', await p.evaluate(([a, b]) => ogSecAbove(a, b, 'qc') && !ogSecAbove(a, b, 'docs'), [BOSS, WHO]));
  ok('حلقه در فهرست نیست', await p.evaluate(([u, x]) => { const d = document.createElement('div'); d.innerHTML = axsUpSel(u, 'qc'); return ![...d.querySelectorAll('option')].some(o => o.value === x); }, [UP, POS]));
  await open(); ok('پس از بازخوانی می‌ماند', await has(WHO, 'qc.manage') && await has(BOSS, 'qc.manage') && !(await has(WHO, 'tab.admin')));
  await p.click('[data-axstab="sec"]'); await p.click('[data-axssec="qc"]'); ok('درخت بخش', await p.evaluate(([u, x]) => { const L = [...document.querySelectorAll('.axs-r.t')].map(r => [r.querySelector('b').textContent, +r.style.getPropertyValue('--dp')]), a = L.find(r => r[0] === u), c = L.find(r => r[0] === x); return !!a && !!c && c[1] === a[1] + 1; }, [UP, POS]));
  /* رد سرور: پیام خطا می‌آید و دسترسی در صفحه هم عوض نمی‌شود */
  reject = true; const b0 = await all(); await seg(MANY, 'qc', 3); ok('رد سرور', (await all()) === b0 && await p.evaluate(() => [...document.querySelectorAll('.modal-bg:not([hidden])')].some(x => x.offsetParent !== null || x.getClientRects().length)));
  reject = false; await open(); await p.selectOption(`[data-axsup="qc"][data-n="${POS}"]`, '*'); await idle();
  for(const m of ['qc', 'docs']){ await p.click(`[data-axsopen="${m}"]`); await p.click(`[data-axsreset="${m}"]`); await idle(); }
  const end = JSON.parse(await all()); ok('برگشت به پیش‌فرض', JSON.stringify(end) === JSON.stringify(before));
  /* نقش طرف‌های پروژه: انتخاب، اثر بر همان حساب، برگشت بی‌اثر */
  const EX = await p.evaluate(() => accPeople().find(x => !isAdminName(x))), mine = k => p.evaluate(([w, k]) => { extParty.set(nameKey(w), 'شرکت آزمون'); coTeamT.set('شرکت آزمون', 'emp'); return canUser(w, k); }, [EX, k]);
  const role = async k => { await p.click(`[data-axprole="${k}"]`); await p.click('#confirmModal:not([hidden]) button:text-is("ثبت"), .modal-bg:not([hidden]) button:text-is("ثبت")'); await idle(); };
  await p.evaluate(() => window.accOpenAt({ext: 'emp'})); const s0 = [await mine('write.daily'), await mine('tab.tasks')]; await role('lead');
  ok('راهبر: ثبت و ویرایش پروژه دارد، مدیریت کاربران نه', await mine('write.daily') && await mine('pj.edit') && !(await mine('users.manage'))); ok('راهبر: کل پروژه', await p.evaluate(() => coFull('شرکت آزمون') && docVisOf('contract', 'شرکت آزمون') === 'all'));
  await role('watch'); ok('ناظر می‌بیند و ثبت نمی‌کند', await mine('rep.time') && await mine('rep.hse') && !(await mine('write.daily')) && !(await mine('write.adm')));
  await role('std'); ok('برگشت به همکار', JSON.stringify([await mine('write.daily'), await mine('tab.tasks')]) === JSON.stringify(s0) && await p.evaluate(() => !coFull('شرکت آزمون') && !Object.keys(window.__pmRules).some(k => /\.emp$/.test(k))));
  console.log('access: ' + n + ' آزمون، ' + bad + ' خطا'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n')[0]); process.exit(1); });
