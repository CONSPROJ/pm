/* آزمون دفترهای کارگاهی از روی خود صفحه: ثبت ← ویرایش ← رد با دلیل ← ارسال دوباره ← تأیید، با سابقه و خبر به ثبت‌کننده؛
   دسته‌ها و مهلت‌ها درست شمرده شوند، کسی که اجازه ندارد دکمه نبیند، «برگشت» گوشی قدم‌به‌قدم باشد و متن کاربر کد نشود.
   استفاده: node tools/test/registers.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium, devices } = require('playwright'); const M = require('./mocksrvPersist.js'); require('./registers-seed.js')(M); const T = M.tables, L = T.lists;
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ADM = 'آقای کاوه رستمی', ENG = 'آقای بهرام نیک‌پور', DESK = {viewport: {width: 1360, height: 900}};
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p;
  const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } };
  const until = async f => { for(let i = 0; i < 50; i++){ if(await f()) return true; await p.waitForTimeout(120); } return false; };
  const as = async (who, o) => { if(p) await p.context().close(); process.env.WHO = who; who === ADM ? delete process.env.NONADMIN : process.env.NONADMIN = '1'; p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok('خطای صفحه (' + who + '): ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر: ' + d.message(), false); d.dismiss(); }); await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, who);
    await p.goto(URL_); await p.waitForFunction(() => window.regOpen && window.__listsSrv && !document.getElementById('pmBoot'), null, {timeout: 25000}); };
  const row = t => { const r = L.find(r => r.value.includes(t)); return r && JSON.parse(r.value.slice(r.value.indexOf('¦') + 1)); };
  const reg = async k => { await p.evaluate(async k => { switchTab('tasks'); wsSet(k); }, k); await p.waitForSelector('#regM .rv-g, #regM .rv-e'); }, item = t => p.locator('#regM .rg-row', {hasText: t}), told = (to, s) => T.nudges.some(x => x.to_name === to && String(x.title).includes(s));
  const say = async t => { await p.waitForSelector('#askM'); if(t != null) await p.fill('#askM [data-askv]', t); await p.click('#askM [type=submit]'); };

  /* همهٔ دفترها: باز شود، دسته‌ها جمع بخورند و هیچ مقدار خامی دیده نشود */
  await as(ADM, DESK);
  for(const k of ['ptw', 'mrc', 'rfi', 'smt', 'itp', 'rsk', 'dly', 'cc', 'mnt', 'vnd', 'trn', 'hov', 'con', 'rcn', 'kpi', 'mdr']){ await p.evaluate(k => regOpen(k), k); await p.waitForSelector('#regM .rv-g, #regM .rv-e');
    const r = await p.evaluate(k => { const m = document.getElementById('regM'), E = regList(k).map(x => regEval(k, x)); return {raw: /undefined|NaN|\[object|null/.test(m.innerText), tiles: [...m.querySelectorAll('.rv-t:not(.late) b')].reduce((s, x) => s + +toEn(x.textContent), 0), n: E.length, flat: !!REG_FLOW[k].flat,
      late: E.filter(e => e.g === 'act' && e.late > 0).every(e => m.querySelector('.rv-g.act [data-id="' + e.x.id + '"]'))}; }, k); ok(k + ': مقدار خام دیده نمی‌شود', !r.raw); ok(k + ': جمع دسته‌ها همهٔ موردهاست', r.flat || !r.n || r.tiles === r.n); ok(k + ': عقب‌افتاده‌ها بالا هستند', r.late);
    if(r.n){ await p.locator('#regM .rg-row').first().click(); await p.waitForSelector('#regM .rv-pg'); ok(k + ': برگه مقدار خام ندارد', !/undefined|NaN|\[object|null/.test(await p.innerText('#regM .rv-pg'))); } await p.evaluate(() => document.getElementById('regM').remove()); }
  /* نمودارها فیلتر هم هستند */
  await reg('rsk'); const all = await p.locator('#regM .rg-it').count(); await p.locator('#regM .rv-hm .has').first().click(); ok('خانهٔ نقشهٔ ریسک فهرست را کوتاه می‌کند', await until(async () => { const c = await p.locator('#regM .rg-it').count(); return c > 0 && c < all; })); await p.click('#regM [data-rgclr]'); ok('برداشتن فیلتر', await until(async () => await p.locator('#regM .rg-it').count() === all));
  await p.fill('#regM [data-rgq]', 'شیشه'); ok('جست‌وجو', await until(async () => await p.locator('#regM .rg-it').count() === 1)); ok('جای نوشتن از دست نمی‌رود', await p.evaluate(() => document.activeElement.matches('[data-rgq]')));

  /* مهندس: مدرک تازه */
  await as(ENG, DESK); await reg('smt'); await p.click('#regM .rg-tools [data-rgnew]'); await p.click('#regM [data-rgsave]'); ok('خانه‌های لازم نشان داده شد', await p.locator('#regM .rg-miss').count() > 1);
  const X = '<img src=x onerror=window.__x=1>نمونهٔ سنگ'; await p.fill('#regM [data-rgf="item"]', X); await p.evaluate(() => { const R = REGS.smt.f; document.querySelectorAll('#regM [data-rgf]').forEach(i => { const f = R.find(y => y.k === i.dataset.rgf); if(f.req && !i.value){ i.value = i.tagName === 'SELECT' ? i.options[1].value : f.type === 'date' ? '۱۴۰۴/۱۲/۰۱' : 'شرکت آرمان سازه'; i.dispatchEvent(new Event('change', {bubbles: true})); } }); });
  await p.evaluate(() => { const s = document.querySelector('#regM .rg-miss [data-dsp], #regM .rg-miss button'); if(s) s.click(); });
  await p.click('#regM [data-rgsave]'); await p.waitForSelector('#regM .rv-pg .rv-h'); ok('ثبت شد و برگه‌اش باز است', !!row('نمونهٔ سنگ')); ok('متن کاربر کد نمی‌شود', !(await p.evaluate(() => window.__x)) && !(await p.$('#regM .rv-h h3 img')));
  const S = () => row('نمونهٔ سنگ'); ok('مهندس دکمهٔ تأیید ندارد مگر اجازه داشته باشد', await p.evaluate(() => !!document.querySelector('#regM [data-rgmv$="|A"]') === REGS.smt.may('A')));
  await p.click('#regM [data-rged]'); await p.fill('#regM [data-rgf="item"]', X + ' ۲'); await p.click('#regM [data-rgcancel]'); await p.waitForSelector('#askConfirmModal'); ok('خروج از فرم ناتمام پرسیده می‌شود', true); await p.evaluate(() => { const m = document.getElementById('askConfirmModal'); [...m.querySelectorAll('button')].find(x => /بیرون رفتن/.test(x.textContent)).click(); }); ok('به برگه برگشت و چیزی عوض نشد', await until(async () => !!(await p.$('#regM .rv-h')) && !/۲$/.test(S().item)));

  /* مدیر: رد فقط با دلیل، خبر به مهندس، ویرایش تازه، تأیید */
  await as(ADM, DESK); await p.evaluate(() => apvOpen()); ok('در کارتابل تأیید هست', await until(async () => /نمونهٔ سنگ/.test(await p.innerText('#apvM').catch(() => '')))); await p.evaluate(() => document.getElementById('apvM').remove());
  await reg('smt'); await item('نمونهٔ سنگ').click(); await p.click('#regM [data-rgmv$="|C"]'); await say(''); ok('رد بی‌دلیل پذیرفته نشد', await p.isVisible('#askM .ask-e') && S().st === 'sub'); await p.locator('#askM [data-askw]').first().click(); await say(null);
  ok('رد شد و دلیل ماند', await until(() => S().st === 'C' && !!S().cm && S().log.length === 2)); ok('مهندس خبردار شد', await until(() => told(ENG, 'رد')));
  await p.click('#regM [data-rgmv$="|sub"]'); await say('رنگ عوض شد'); ok('ویرایش یک شد و نسخهٔ قبل ماند', await until(() => S().st === 'sub' && S().rev === '1' && (S().old || []).length === 1 && !S().cm));
  await p.click('#regM [data-rgmv$="|A"]'); ok('تأیید شد', await until(() => S().st === 'A' && S().log.length === 4)); ok('سابقه با نام و زمان', await p.locator('#regM .rv-log li').count() === 4);
  /* مجوز: پیش‌نیاز ناقص بی‌تأیید دوباره رد نمی‌شود، و تمدید */
  await reg('ptw'); await item('نصب زیرسازی نما').click(); await p.click('#regM [data-rgmv$="|ok"]'); await p.waitForSelector('#askM [data-askck]'); await p.evaluate(() => document.querySelectorAll('#askM [data-askck]:not(:checked)').forEach(x => x.click())); await say(null); const W = () => row('نصب زیرسازی');
  ok('مجوز تأیید شد و تیک‌ها ماند', await until(() => W().st === 'ok' && Object.keys(W().chk).length === 4)); await p.click('#regM [data-rgext]'); await say('کار تمام نشد'); ok('تمدید در سابقه', await until(() => W().log.length === 3 && /تمدید/.test(W().log[2].t) && W().st === 'ok'));
  /* مورد مشابه: مشخصات می‌آید، تیک و عکس نه */
  await p.click('#regM [data-rgcopy]'); await p.waitForSelector('#regM .rg-form'); ok('ثبت مشابه', await p.evaluate(() => /نصب زیرسازی/.test(document.querySelector('#regM [data-rgf="desc"]').value) && !document.querySelector('#regM .rg-cl .on')));

  /* «منتظر شما» بی‌آن‌که دفتری باز شده باشد: پاسخ آمده برای ثبت‌کننده، ریسک با مسئولیت خودش، و نه کار دیگران */
  await as(ENG, DESK); await p.evaluate(() => switchTab('home')); const mine = () => p.evaluate(() => { const me = nameKey(activeUserName()), G = apvItems().filter(g => REGS[g.k]); return {n: G.reduce((s, g) => s + g.rows.length, 0), k: G.map(g => g.k).join(), cold: !fxC.has(REGS.rfi.kind)}; });
  ok('کارهای دفتر از همان ورود شمرده می‌شود: ' + JSON.stringify(await mine()), await until(async () => { const r = await mine(); return r.cold && r.n > 0 && /rfi|smt|rsk/.test(r.k); }));

  /* بتن: عدد بد رد می‌شود، میانگین چند نمونه حساب می‌شود، زیر رده تکلیف می‌خواهد، و ردیف قدیمی هنگام اولین تغییر شکل تازه می‌گیرد */
  await as(ADM, DESK); await reg('con'); const cq = f => p.evaluate(f => { const x = regList('con').find(new Function('x', 'return ' + f)); if(x){ RG.open = x.id; regPaint(); } return x && x.id; }, f), C = id => JSON.parse((v => v.slice(v.indexOf('¦') + 1))(L.find(r => r.kind === 'بتن‌ریزی' && r.value.startsWith(id + '¦')).value));
  { const id = await cq("x.o.st === 't7' && x.o.g === 'C30'"); ok('بتن منتظر ۲۸ روزه هست', !!id); await p.click('#regM [data-rgmv$="|ok"]'); await say('زیاد'); ok('نتیجهٔ بی‌عدد پذیرفته نشد', await p.isVisible('#askM .ask-e')); await say('۲۴، ۲۶، ۲۵'); ok('میانگین نمونه‌ها و نتیجهٔ زیر رده', await until(() => { const o = C(id); return o.st === 'low' && +o.r28 === 25; }));
    await p.click('#regM [data-rgmv$="|fix"]'); await p.waitForSelector('#askM'); await p.locator('#askM [data-askp]').first().click(); await say(null); ok('تکلیف بتن زیر رده ماند', await until(() => { const o = C(id); return o.st === 'fix' && !!o.fix; })); }
  { const old = L.filter(r => r.kind === 'بتن‌ریزی' && /"el":/.test(r.value)).length; ok('ردیف‌های قدیمی دیده می‌شوند', old > 0 && await p.evaluate(() => regList('con').filter(x => /^CP-/.test(x.o.no)).length === regList('con').length)); }
  /* مصرف مصالح: ورود متره وضعیت را عوض می‌کند و خانه‌های حساب‌شده در فرم نیستند */
  await reg('rcn'); await item('شن و ماسه').click(); await p.click('#regM [data-rged]'); ok('فقط سه خانهٔ دستی در فرم است', await p.locator('#regM .rg-form [data-rgf]').count() === 3); await p.fill('#regM [data-rgf="th"]', '۲۰'); await p.click('#regM [data-rgsave]');
  ok('متره نشست و قلم بیش از مجاز شد', await until(async () => L.some(r => r.kind === 'تطبیق مصرف' && r.value.startsWith('شن و ماسه|') && /"th":"20"/.test(r.value)) && /بیش از مجاز/.test(await p.innerText('#regM .rv-h'))));
  /* MDR: کد تکراری نه، عوض شدن کد بی‌ردیف اضافه، ورود چندتایی از اکسل */
  { const M_ = () => L.filter(r => r.kind === 'MDR').map(r => r.value.split('¦')[0]).sort(), n0 = M_().length; await reg('mdr'); await p.click('#regM .rg-tools [data-rgnew]'); await p.fill('#regM [data-rgf="code"]', 'a-210'); await p.click('#regM [data-rgsave]'); await p.waitForFunction(() => /همین کد/.test(document.body.innerText)); ok('کد تکراری ثبت نشد', M_().length === n0); await p.evaluate(() => { document.querySelectorAll('.modal-bg').forEach(m => { if(!m.hidden && m.id !== 'regM') m.remove(); }); RG.draft = null; regPaint(); });
    await item('جزئیات پله').click(); await p.click('#regM [data-rged]'); await p.fill('#regM [data-rgf="code"]', 'A-211'); await p.click('#regM [data-rgsave]'); ok('کد عوض شد و ردیف قبلی نماند', await until(() => M_().includes('A-211') && !M_().includes('A-210') && M_().length === n0)); await p.click('#regM [data-rgback]');
    await p.evaluate(() => document.querySelector('#regM [data-mdrimp]').click()); await say('عنوان بی‌کد'); ok('متن بی‌کد پذیرفته نشد', await p.isVisible('#askM .ask-e')); await say('کد\tعنوان\nK-1\tپلان یک\tمعماری\tآوند\t1405/08/01\t1405/09/01\t2\nA-211\tپلهٔ تازه'); ok('از اکسل آمد و تکراری به‌روز شد', await until(() => M_().length === n0 + 1 && L.some(r => r.kind === 'MDR' && /پلهٔ تازه/.test(r.value)) && L.some(r => r.kind === 'MDR' && /K-1¦.*"w":2/.test(r.value)))); }
  /* پیش‌بینی: تاریخ پایان، نمودار و ذخیرهٔ مبنا */
  await p.evaluate(() => { document.getElementById('regM').remove(); fcOpen(); }); await p.waitForSelector('#fcM .fc-h h3'); ok('تاریخ پایان و نمودار', await p.evaluate(() => /۱۴۰\d\/\d\d|[۰-۹]{4}\//.test(document.querySelector('#fcM h3').textContent) && !!document.querySelector('#fcM .pl-p path.est') && !/undefined|NaN/.test(document.getElementById('fcM').innerText)));
  await p.click('#fcM [data-fccfg]'); await p.waitForSelector('#askM'); await p.fill('#askM [data-askx="b"]', '۲۰۰۰۰۰۰۰۰۰۰۰'); await p.click('#askM [type=submit]'); ok('بودجهٔ مبنا ذخیره شد', await until(async () => L.some(r => r.kind === 'پیش‌بینی پروژه' && /^cfg¦.*"b":200000000000/.test(r.value)) && /بودجهٔ مصوب/.test(await p.innerText('#fcM'))));
  /* نرسیدن اطلاعات با خالی بودن یکی نیست */
  await p.evaluate(() => { document.getElementById('fcM').remove(); fxC.delete(REGS.rfi.kind); window.__sf = supaFetch; supaFetch = (u, o) => /lists\?kind=eq/.test(u) ? Promise.reject(new Error('x')) : window.__sf(u, o); }); await p.evaluate(() => regOpen('rfi')); await p.waitForSelector('#regM [data-rgretry]'); ok('قطع بودن گفته می‌شود، نه «خالی است»', await p.evaluate(() => !document.querySelector('#regM .rv-e, #regM [data-rgnew]')));
  await p.evaluate(() => { supaFetch = window.__sf; }); await p.click('#regM [data-rgretry]'); ok('تلاش دوباره فهرست را می‌آورد', await until(async () => await p.locator('#regM .rg-it').count() > 0));

  /* گوشی: فرم ← برگه ← فهرست ← میز کار */
  await as(ENG, devices['iPhone 13']); await reg('rfi'); await p.waitForTimeout(700); await p.locator('#regM .rg-row').first().click(); await p.waitForSelector('#regM.rg-in .rv-h'); const at = () => p.evaluate(() => { const m = document.getElementById('regM'); return !m ? 'desk' : m.querySelector('.rg-form') ? 'form' : m.classList.contains('rg-in') ? 'item' : 'list'; }).catch(() => 'بیرون از سایت');
  await p.waitForTimeout(500); await p.goBack(); ok('برگشت: برگه ← فهرست', await until(async () => await at() === 'list')); await p.waitForTimeout(500); await p.goBack(); ok('برگشت: فهرست ← میز کار', await until(async () => await at() === 'desk')); ok('هنوز در سایت است', await p.evaluate(() => typeof switchTab === 'function').catch(() => false));
  await b.close(); console.log('registers: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n').slice(0, 5).join(' | ')); process.exit(1); });
