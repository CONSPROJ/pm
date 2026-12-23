/* آزمون دسترسی سمت‌محور از روی خود صفحه: درجه ← ردیف سرور ← اثر روی فرد ← بازخوانی ← بالادست بخش ← برگشت به پیش‌فرض ← رد سرور.
   استفاده: node tools/test/access.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'); const { install, tables } = require('./mock.js');
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', POS = 'امور قراردادی', WHO = 'آقای بهرام نیک‌پور', UP = 'سرپرست کارگاه', BOSS = 'آقای یزدانی', MANY = 'مهندس اجرا';
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 1440, height: 900}})).newPage(); let n = 0, bad = 0, reject = false; p.setDefaultTimeout(12000);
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
  /* راه‌اندازی یک‌بارهٔ چارت (الگوی سمت‌ها) چند ثانیه پس از اولین ورود مدیر اجرا می‌شود؛ تا تمام نشده «پیش از تغییر» معنی ندارد */
  for(let i = 0; i < 60 && !rows('قوانین سامانه').some(v => v.includes('"tplVer"')); i++) await p.waitForTimeout(500);
  /* کار یک‌بارهٔ دوم، ردهٔ سمت‌ها: اگر مدیر همان لحظه درجه‌ای را عوض کند، نه تغییر او گم شود نه رده. بعدش سمت به حالت اول برمی‌گردد و این کار «انجام‌شده» ثبت می‌شود تا وسط آزمون نیاید */
  await p.evaluate(x => window.accOpenAt({pos: x}), MANY); const hot = `[data-axsd="3"][data-n="${MANY}"][data-m="qc"]`; await p.waitForSelector(hot); const RK = 'دسترسی نقش', role0 = tables.lists.filter(r => r.kind === RK).map(r => Object.assign({}, r));
  await p.evaluate(async q => { const t = window.ogTierFix(); document.querySelector(q).click(); await t; await coRuleSet({posTierSet: '2'}); }, hot); await idle();
  { const R = tables.lists.filter(r => r.kind === 'سمت سازمانی' && r.value.startsWith(MANY + '¦')), o = R.length === 1 ? JSON.parse(R[0].value.split('¦')[1]) : {}; ok('تغییر مدیر با مرتب‌سازی هم‌زمان رده‌ها گم نمی‌شود', (o.ms || []).includes('qc') && +o.tier > 0); if(R[0]) R[0].value = MANY + '¦' + JSON.stringify({tier: o.tier});
    for(let i = tables.lists.length - 1; i >= 0; i--) if(tables.lists[i].kind === RK) tables.lists.splice(i, 1); tables.lists.push(...role0); }
  await open();
  /* همین سمت در چارت پایین‌دست دارد (کارشناس قراردادها)؛ ارث‌بری‌اش خاموش می‌شود تا فقط درجهٔ خودش سنجیده شود */
  await p.click('.axs-d label:has-text("پایین‌دست‌هایش")'); await idle();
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
  const end = JSON.parse(await all()); ok('برگشت به پیش‌فرض: بقیه دست نخوردند', before.every((x, i) => x[0] === POS || x[1] === end[i][1]));
  ok('برگشت به پیش‌فرض: تنظیم صریح برداشته شد', !rows('سمت سازمانی').some(v => v.startsWith(POS + '¦') && (JSON.parse(v.split('¦')[1]).ms || []).length) && await has(WHO, 'tab.admin') && !(await has(WHO, 'qc.manage')));
  /* نقش طرف‌های پروژه: انتخاب، اثر بر همان حساب، برگشت بی‌اثر */
  const EX = await p.evaluate(() => accPeople().find(x => !isAdminName(x))), mine = k => p.evaluate(([w, k]) => { extParty.set(nameKey(w), 'شرکت آزمون'); coTeamT.set('شرکت آزمون', 'emp'); return canUser(w, k); }, [EX, k]);
  const role = async k => { await p.click(`[data-axprole="${k}"]`); await p.click('#confirmModal:not([hidden]) button:text-is("ثبت"), .modal-bg:not([hidden]) button:text-is("ثبت")'); await idle(); };
  await p.evaluate(() => window.accOpenAt({ext: 'emp'})); const s0 = [await mine('write.daily'), await mine('tab.tasks')]; await role('lead');
  ok('راهبر: ثبت و ویرایش پروژه دارد، مدیریت کاربران نه', await mine('write.daily') && await mine('pj.edit') && !(await mine('users.manage'))); ok('راهبر: کل پروژه', await p.evaluate(() => coFull('شرکت آزمون') && docVisOf('contract', 'شرکت آزمون') === 'all'));
  await p.click('[data-axpcap="doc.secret"]'); await idle(); ok('اسناد محرمانه جدا از نقش داده می‌شود', await mine('doc.secret') && await p.evaluate(() => axpRoleOf('emp')) === 'lead');
  await role('watch'); ok('نقش تازه اسناد محرمانه را نمی‌دهد', !(await mine('doc.secret'))); ok('ناظر می‌بیند و ثبت نمی‌کند', await mine('rep.time') && await mine('rep.hse') && !(await mine('write.daily')) && !(await mine('write.adm')));
  await role('std'); ok('برگشت به همکار', JSON.stringify([await mine('write.daily'), await mine('tab.tasks')]) === JSON.stringify(s0) && await p.evaluate(() => !coFull('شرکت آزمون') && !Object.keys(window.__pmRules).some(k => /\.emp$/.test(k))));
  /* سند محرمانه: از خود کارت سند، اثر روی دیگران، ردیف سرور و برداشتن */
  const D = await p.evaluate(() => { const x = adminAll.find(a => a.kind === 'contract'), N = accPeople().filter(n => canUser(n, 'doc.contract')), o = N.filter(n => !scdOwn(x.row).some(y => nameKey(y) === nameKey(n))); { let a = document.getElementById('acM'); while(a.parentElement !== document.body) a = a.parentElement; a.remove(); }
    const h = document.createElement('div'); h.id = 'scT'; h.className = 'adm-host'; h.style.cssText = 'position:fixed;top:200px;right:300px;width:420px;z-index:9'; h.innerHTML = window.docShareHtml('contract', x.row); document.body.append(h); return {id: String(pick(x.row, AD.id)), all: o.every(n => scdOk('contract', x.row, n)), pick: o[0], other: o[1]}; });
  const sees = n => p.evaluate(([id, n]) => scdOk('contract', rowMap.get(id, 'contract'), n), [D.id, n]);
  ok('پیش از محرمانه شدن همه می‌بینند', D.all && !!D.other); await p.click('#scT [data-scd]'); await p.click(`#scdM label:has(input[value="${D.pick}"])`); await p.click('[data-scdsave]'); await p.waitForSelector('#scdM', {state: 'detached'});
  ok('محرمانه: فقط انتخاب‌شده', await sees(D.pick) && !(await sees(D.other)) && rows('سند محرمانه').some(v => v.startsWith('contract:' + D.id + '¦') && v.includes(D.pick)));
  ok('کارت سند تازه شد', await p.evaluate(() => document.querySelector('#scT').innerText.includes('محرمانه، فقط برای')));
  await p.click('#scT [data-scd]'); await p.click('[data-scdoff]'); await p.click('button:text-is("برداشتن"):visible'); await p.waitForSelector('#scdM', {state: 'detached'}); ok('برداشتن محرمانه', await sees(D.other) && !rows('سند محرمانه').some(v => v.startsWith('contract:' + D.id + '¦')));
  await p.evaluate(([id, n]) => scdLoad({'سند محرمانه': ['contract:' + id + '¦' + JSON.stringify({see: [n]})]}), [D.id, D.pick]); ok('بستهٔ دیررسیده ثبت تازه را برنمی‌گرداند', await sees(D.other));
  /* عضویت: درخواست حساب بدون انتخاب دسترسی تأیید نمی‌شود؛ عضو تیم بیرونی فقط با تیمش؛ معرفی نماینده؛ درخواست دسترسی */
  tables.people.push({name: 'آقای پویا کریمی', role: 'مشاور معماری', level: 3, pending: true, active: false}); const CO = 'مهندسین مشاور پارس طرح', SARA = 'خانم سارا بهرامی', ASK = 'آقای آرش صدری';
  tables.lists.push({kind: 'پیشنهاد عضو', value: SARA + '¦' + JSON.stringify({by: 'آقای یزدانی', rel: 'org', org: CO, ot: 'cons', rl: 'طراح'}), project_id: 'p1'});
  const ps = n => tables.people.find(x => x.name === n) || {}, ext = n => p.evaluate(x => extPartyOf(x), n), form = () => p.waitForFunction(() => document.querySelector('#invHubM .ivx-rq')), list = () => p.waitForFunction(() => document.querySelector('#invHubM') && !document.querySelector('#invHubM .ivx-rq, #invHubM [data-ivsend]'));
  await p.evaluate(() => invHubOpen('req')); await p.click('[data-ivacc]'); await form(); ok('دسترسی از پیش انتخاب نشده', await p.inputValue('[data-ivl]') === ''); await p.click('[data-ivsend]'); ok('بی‌انتخاب تأیید نمی‌شود', ps('آقای پویا کریمی').pending === true);
  await p.selectOption('[data-ivl]', 'x:cons'); await p.click('[data-ivsend]'); ok('تیم بیرونی بی‌نام تیم نمی‌شود', ps('آقای پویا کریمی').pending === true); await p.evaluate(() => { document.getElementById('msgModal').hidden = true; });
  await p.selectOption('.acx-co', CO); await p.click('[data-ivsend]'); await list(); ok('تأیید با تیم', ps('آقای پویا کریمی').pending === false && ps('آقای پویا کریمی').active === true && await ext('آقای پویا کریمی') === CO);
  await p.click('[data-onbok]'); await form(); ok('معرفی نماینده: تیم آماده است', await p.inputValue('[data-ivl]') === 'x:cons' && await p.inputValue('.acx-co') === CO); await p.click('[data-ivsend]'); await list();
  ok('معرفی‌شده عضو شد', ps(SARA).active === true && await ext(SARA) === CO && !rows('پیشنهاد عضو').some(v => v.startsWith(SARA)));
  const was = await p.evaluate(([n]) => [canUser(n, 'doc.contract'), canUser(n, 'co.approve'), JSON.stringify(accPeople().filter(x => x !== n).map(x => PERM_CAPS.map(c => +canUser(x, c.k)).join('')))], [ASK]);
  await p.evaluate(async n => { await askPut(n, 'fin', {d: 1, w: 'پیگیری', at: ''}); document.querySelectorAll('.modal-bg.fx-bg').forEach(m => m.remove()); await invHubOpen('req'); }, ASK); await p.click('[data-askok]');
  /* پایان کار یعنی درخواست از خود سرور رفته باشد؛ شمارش روی صفحه با یک بازخوانی هم‌زمان می‌تواند زودتر صفر شود */
  for(let i = 0; i < 80 && rows('درخواست دسترسی').length; i++) await p.waitForTimeout(100); await p.waitForFunction(() => !askCount());
  const now = await p.evaluate(([n]) => [canUser(n, 'doc.contract'), canUser(n, 'co.approve'), JSON.stringify(accPeople().filter(x => x !== n).map(x => PERM_CAPS.map(c => +canUser(x, c.k)).join('')))], [ASK]);
  { const T = [['پیش از درخواست نداشت', !was[0]], ['همان درجه را گرفت', now[0]], ['بیشتر از آن نگرفت', now[1] === was[1]], ['دیگری عوض نشد', now[2] === was[2]], ['درخواست بسته شد', !rows('درخواست دسترسی').length]], F = T.filter(x => !x[1]).map(x => x[0]);
    ok('درخواست دسترسی: فقط همان درجه، فقط همان نفر' + (F.length ? ' — نادرست: ' + F.join('، ') : ''), !F.length); }
  console.log('access: ' + n + ' آزمون، ' + bad + ' خطا'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + String(e.stack || e).slice(0, 900)); process.exit(1); });
