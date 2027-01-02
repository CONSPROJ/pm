/* آزمون «فضای تیم» از روی خود صفحه: بایگانی ← بازبینی ← تأیید ← ارسال رسمی ← رونوشت برای پروژهٔ دیگر ← کار تیم، و اینکه بیرون از تیم چیزی دیده نشود.
   استفاده: node tools/test/team.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium } = require('playwright'); const M = require('./mocksrvPersist.js'), L = M.tables.lists, T = M.tables;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', O = 'مهندسین مشاور طرح نو', LEAD = 'آقای آرش صدری', MEM = 'آقای بهرام نیک‌پور', ADM = 'آقای کاوه رستمی', F = 'https://example.com/f/plan.pdf#plan.pdf';
const add = (kind, value) => L.push({kind, value});
add('پروژه', 'p2¦' + JSON.stringify({id: 'p2', name: 'برج نگین غرب', status: 'طراحی', city: 'تهران'}));
[LEAD, MEM].forEach(n => { add('حساب طرف', n + '¦' + O + '¦cons'); add('عضو پروژه', 'p2¦' + n + '¦طراح¦4¦فعال¦'); }); add('مدیر شرکت', LEAD + '¦' + O);
add('سازمان', O + '¦' + JSON.stringify({n: O, t: 'cons', by: LEAD, at: '1405/06/01'})); add('عضو سازمان', [O, LEAD, 'سرپرست طراحی', '1'].join('¦')); add('عضو سازمان', [O, MEM, 'معمار', '0'].join('¦'));
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p, srv; const reqs = [];
  const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } }, doc = t => T.team_docs.find(r => r.title === t && r.project_id !== 'p2');
  /* هر نفر با حساب خودش؛ دادهٔ سرور ساختگی بین نفرها می‌ماند */
  const as = async who => { if(p) await p.context().close(); process.env.WHO = who; who === ADM ? delete process.env.NONADMIN : process.env.NONADMIN = '1';
    p = await (await b.newContext({viewport: {width: 1360, height: 900}})).newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => ok('خطای صفحه (' + who + '): ' + e.message, false)); reqs.length = 0; p.on('request', r => { if(/team_(docs|tasks)/.test(r.url())) reqs.push(r.method()); });
    srv = await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
      const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; }, who);
    await p.goto(URL_); await ready(); };
  const ready = () => p.waitForFunction(() => typeof window.orgOpen === 'function' && window.__listsSrv, null, {timeout: 25000});
  const org = async tab => { await p.evaluate(t => window.orgOpen('', t), tab); await p.waitForSelector('#orgM [data-orgtab="' + tab + '"].on'); };
  const row = t => p.locator('#orgM .cdz-r', {hasText: t}).first(), wait = f => p.waitForFunction(f, null, {timeout: 12000}), sel = (s, v) => p.selectOption(s, v, {force: true});
  const until = async f => { for(let i = 0; i < 60 && !f(); i++) await p.waitForTimeout(150); return f(); };
  const compose = async (pj, ti) => { await p.click('#orgM [data-cdnew]'); await p.waitForSelector('#cdEd .trx-int'); await sel('#cdEd [data-cdpl]', pj); await p.waitForTimeout(250); await p.fill('#cdEd .a-dTitle', ti); if(pj === '*') await sel('#cdEd [data-dcp="DSC"]', {index: 1}); };

  /* سرپرست: مدرک بایگانی، بیرون از همهٔ پروژه‌ها */
  await as(LEAD); await org('docs'); ok('فضای خالی', await p.locator('#orgM .org-empty').count() === 1);
  await compose('*', 'دیتیل تیپ'); await p.click('#cdEd [data-cdsave="ok"]'); await p.waitForTimeout(400); ok('تأیید بی‌فایل نمی‌شود', !doc('دیتیل تیپ'));
  ok('می‌گوید چرا', /فایل مدرک/.test(await p.textContent('#msgModal'))); await p.keyboard.press('Escape'); await p.evaluate(() => { document.getElementById('msgModal').hidden = true; });
  await p.locator('#cdEd .up-man summary').first().click(); await p.locator('#cdEd .up-url').first().fill(F); await p.locator('#cdEd [data-upurl]').first().click();
  await p.click('#cdEd [data-cdsave="ok"]'); await until(() => doc('دیتیل تیپ'));
  { const r = doc('دیتیل تیپ') || {}; ok('در جدول خصوصی تیم، بی‌پروژه', r.project_id === '*' && r.co_space === O && r.status === 'تأیید داخلی' && /plan\.pdf/.test(r.link || '')); ok('در اسناد پروژه نیست', !T.designs.some(x => x.title === 'دیتیل تیپ')); }

  /* عضو: مدرک پروژه را برای بازبینی می‌فرستد؛ خودش حق ارسال رسمی ندارد */
  T.team_docs.push({id: 'td1', created_at: '2026-12-01T08:00:00Z', co_space: O, project_id: 'p1', title: 'پلان طبقهٔ سوم', number: 'RAR-AR-L03-DR-A-309', discipline: 'معماری', doc_type: 'نقشه', revision: '0', party: O, status: 'پیش‌نویس', engineer: MEM, link: F, date_fa: '1405/09/01', co_log: JSON.stringify({L: [], src: ''})});
  await as(MEM); await org('docs'); await p.click('#orgM [data-cdf="all"]'); await row('دیتیل تیپ').click(); await p.waitForSelector('#orgM .cdz-rd');
  ok('عضو بایگانی تیم را می‌بیند ولی نمی‌فرستد', await p.locator('#orgM [data-cdact="sendto"], #orgM [data-cdact="send"]').count() === 0);
  await row('پلان طبقهٔ سوم').click(); await p.click('#orgM [data-cdact="review"]'); await p.waitForSelector('#askM'); await p.fill('#askM [data-askv]', 'اندازه‌ها کنترل شود'); await p.click('#askM [type=submit]');
  ok('برای بازبینی رفت', await until(() => doc('پلان طبقهٔ سوم').status === 'بازبینی داخلی') && doc('پلان طبقهٔ سوم').owner === LEAD);

  /* بازخوانی خودکاری که پیش از ثبت شروع و پس از آن تمام شود، نتیجهٔ ثبت را پس نزند (۹۳۳) */
  await as(LEAD); await org('docs'); { const old = JSON.stringify(T.team_docs); let hold = true; const go = []; const h = async route => { if(route.request().method() !== 'GET' || !hold) return route.fallback(); hold = false; await new Promise(z => go.push(z)); return route.fulfill({status: 200, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: old}); };
    await p.evaluate(async () => { await window.tmLoad(true); }); await p.waitForTimeout(6500); /* بازخوانی خودکار ثانیهٔ سوم بگذرد و حافظهٔ ۳ثانیه‌ای خواندن‌ها خالی شود تا بازخوانی واقعاً به سرور برود */ await p.route(/rest\/v1\/team_docs\?select=\*/, h); await p.evaluate(() => { window.__tl = window.tmLoad(true); }); ok('بازخوانی پیش از ثبت در راه است', await until(() => go.length > 0));
    await row('پلان طبقهٔ سوم').click(); await p.click('#orgM [data-cdact="approve"]'); await p.click('#askM [type=submit]'); ok('تأیید روی سرور نشست', await until(() => doc('پلان طبقهٔ سوم').status === 'تأیید داخلی')); await p.waitForTimeout(300); go.forEach(z => z());
    await p.evaluate(() => window.__tl); await p.evaluate(() => window.orgOpen('', 'docs')); await p.click('#orgM [data-cdf="all"]'); await p.waitForTimeout(300);
    const st = await row('پلان طبقهٔ سوم').locator('.cdz-st').textContent(); ok('بازخوانی هم‌زمان نتیجهٔ تأیید را پس نمی‌زند: ' + st, /تأیید/.test(st));
    await p.unroute(/rest\/v1\/team_docs\?select=\*/, h); T.team_docs.splice(0, T.team_docs.length, ...JSON.parse(old)); }

  /* سرپرست: اعلان، تأیید، ارسال رسمی */
  await as(LEAD); await org('docs'); ok('منتظر من', await p.locator('#orgM [data-cdf="me"].on').count() === 1 && await row('پلان طبقهٔ سوم').count() === 1);
  await row('پلان طبقهٔ سوم').click(); await p.click('#orgM [data-cdact="approve"]'); await p.waitForSelector('#askM');
  /* فهرست وقتی پنجره باز است تازه می‌شود و یک بار هم وسط ثبت؛ پاسخ کهنه نباید روی تغییر تازه بنشیند */
  await p.evaluate(async () => { await tmLoad(true); const f = window.fetch; window.fetch = async (...a) => { const r = await f(...a); if(/team_docs\?select=\*/.test(String(a[0].url || a[0]))){ window.fetch = f; await new Promise(z => setTimeout(z, 1500)); } return r; }; window.__ld = tmLoad(true); });
  await p.waitForTimeout(500); await p.click('#askM [type=submit]'); ok('تأیید تیم', await until(() => doc('پلان طبقهٔ سوم').status === 'تأیید داخلی'));
  /* پاسخ ثبت شاید کمی پس از پاسخ کهنه برسد؛ پس از آن که دکمهٔ مرحلهٔ بعد آمد، بازکشیدن هم نباید آن را بردارد */
  const sent = async () => await p.locator('#orgM [data-cdact="send"]').count() === 1; await p.evaluate(() => window.__ld); for(let i = 0; i < 12 && !await sent(); i++) await p.waitForTimeout(100);
  await p.evaluate(() => tmPaint()); await p.waitForTimeout(200); ok('تازه شدن فهرست تأیید را برنمی‌گرداند', await sent());
  await p.click('#orgM [data-cdact="send"]'); await p.waitForSelector('#ibArea .a-dTitle', {state: 'attached'}); await p.waitForTimeout(500);
  ok('فرم ارسال پیش‌پر', await p.inputValue('#ibArea .a-dTitle') === 'پلان طبقهٔ سوم'); ok('پیش از دکمهٔ ارسال چیزی نرفته', !L.some(r => r.kind === 'صندوق ورودی' && r.value.includes('پلان طبقهٔ سوم')) && doc('پلان طبقهٔ سوم').status === 'تأیید داخلی');

  ok('فایل هم آمد', await p.evaluate(() => /plan\.pdf/.test(trRead(document.querySelector('#ibArea .trx')).docs[0].files || '')));
  await p.click('#ibArea [data-trsend]'); ok('ارسال رسمی: در پروژه و با نشان «ارسال‌شده» در تیم', await until(() => doc('پلان طبقهٔ سوم').status === 'ارسال‌شده به پروژه') && L.some(r => r.kind === 'صندوق ورودی' && r.value.includes('پلان طبقهٔ سوم'))); await p.waitForSelector('#orgM .cdz');

  /* رونوشت برای پروژهٔ دیگر: اصل در تیم می‌ماند و فرم ارسال در همان پروژه باز می‌شود */
  await p.click('#orgM [data-tmpj=""]'); await p.click('#orgM [data-cdf="ok"]'); await row('دیتیل تیپ').click(); await p.click('#orgM [data-cdact="sendto"]'); await p.waitForSelector('#cdToM');
  ok('هر دو پروژه', await p.locator('#cdToM [data-cdto]').count() === 2); await Promise.all([p.waitForNavigation({timeout: 20000}).catch(() => 0), p.click('#cdToM [data-cdto="p2"]')]);
  { const c = await until(() => T.team_docs.find(r => r.title === 'دیتیل تیپ' && r.project_id === 'p2')); ok('رونوشت در پروژهٔ مقصد، اصل در بایگانی', !!c && !c.number && !!doc('دیتیل تیپ') && doc('دیتیل تیپ').project_id === '*'); }
  await ready(); await p.waitForSelector('#ibArea .a-dTitle', {state: 'attached', timeout: 12000}).catch(() => 0); if(process.env.SHOT) await p.screenshot({path: process.env.SHOT}); ok('فرم ارسال در پروژهٔ مقصد', await p.evaluate(() => localStorage.getItem('siteLogM.project.v1')) === 'p2' && await p.inputValue('#ibArea .a-dTitle', {timeout: 500}).catch(() => '') === 'دیتیل تیپ');
  ok('رشته دوباره پرسیده نمی‌شود', await p.evaluate(() => !!trRead(document.querySelector('#ibArea .trx')).docs[0].disc));

  /* کار تیم: ابلاغ به عضو، انجام توسط خودش */
  await p.evaluate(() => { localStorage.setItem('siteLogM.project.v1', 'p1'); }); await as(LEAD); await org('tasks'); await p.click('#orgM [data-orgnew]'); await p.fill('#orgM [data-orgt="title"]', 'کنترل دیتیل نما'); await sel('#orgM [data-orgt="owner1"]', MEM); await p.click('#orgM [data-orgsave]');
  await until(() => T.team_tasks.length); { const t = T.team_tasks[0] || {}; ok('کار خصوصی تیم', t.owner1 === MEM && t.project_id === '*' && t.created_by === LEAD && !T.tasks.some(x => x.title === 'کنترل دیتیل نما')); }
  await as(MEM); await org('tasks'); await p.click('#orgM [data-orgdone]'); ok('انجام شد', await until(() => T.team_tasks[0].done === true));

  /* نقش و عضویت فقط با سرپرست */
  await org('team'); ok('عضو نمی‌تواند عضو بیاورد', await p.locator('#orgM [data-orgadd], #orgM [data-orgadm]').count() === 0);
  /* مدیر سامانه: فقط نام اعضا؛ حتی درخواست خواندن مدارک هم فرستاده نمی‌شود */
  await as(ADM); await p.evaluate(o => window.orgOpen(o), O); await p.waitForSelector('#orgM .org-ml'); await p.waitForTimeout(3500);
  ok('مدیر سامانه مدارک و کارها را نمی‌بیند', await p.locator('#orgM [data-orgtab], #orgM .cdz').count() === 0 && !(await p.textContent('#orgM')).includes('دیتیل')); ok('خواندن مدارک تیم درخواست نمی‌شود', !reqs.length);
  ok('سوئیچ فضای تیم برای غیرعضو نیست', await p.locator('#coSpSw').count() === 0);
  await b.close(); console.log('team: ' + n + ' آزمون، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + (e.stack || e).toString().split('\n').slice(0, 6).join('\n')); process.exit(1); });
