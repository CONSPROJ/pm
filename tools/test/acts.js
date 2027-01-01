/* ====== فعالیت‌ها: فهرست یکدست، با کلیک واقعی ======
   node acts.js URL — رایانه و گوشی، روی سرور ساختگی (mocksrvPersist.js).
   زبانه‌ها و شمارشان، محدود کردن به یک مسئول/پیمانکار/طبقه، دسته‌بندی، جست‌وجو (با کارهای تمام‌شده)، فیلتر وضعیت، کارت، عوض کردن وضعیت تا رسیدن به سرور،
   کلید فهرست/تقویم/برنامه، دکمهٔ «فعالیت تازه»، دسترسی «کار مدیر»، بازشدن ردیف خرید، نمایش ادامه. */
const {chromium, devices} = require('playwright'), M = require('./mocksrvPersist.js'), A = 'آقای کاوه رستمی', URL_ = process.argv[2] || 'http://localhost:8765/index.html';
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0;
  const AKvOk = s => s === 'title-desc';
  await Promise.all([false, true].map(async mob => {
    const dev = mob ? 'گوشی' : 'رایانه', ok = (t, v, x) => { n++; if(!v){ bad++; console.log('✗ ' + dev + '، ' + t + (x === undefined ? '' : ' ' + JSON.stringify(x).slice(0, 200))); } };
    const c = await b.newContext(mob ? {...devices['iPhone 13']} : {viewport: {width: 1440, height: 900}}), p = await c.newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => ok('خطای صفحه: ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر', false); d.dismiss(); }); await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, A);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 25000});
    const ev = (f, a) => p.evaluate(f, a), until = async (f, a) => { for(let i = 0; i < 80; i++){ if(await p.evaluate(f, a).catch(() => 0)) return true; await p.waitForTimeout(100); } return false; }, V = '#taskView ';
    await ev(() => { switchTab('tasks'); wsSet('tasks'); }); ok('فهرست آمد', await until(() => document.querySelectorAll('.ak-i').length > 20)); await p.waitForTimeout(600);
    const count = () => ev(() => akRows.size), tab = async k => { await p.click(V + '[data-aktab="' + k + '"]'); await p.waitForTimeout(120); };
    /* زبانه‌ها: شمار هر زبانه با ردیف‌هایش یکی است و هیچ کاری دوبار نمی‌آید */
    ok('همهٔ کارهای باز شمرده شد', await ev(() => { const t = +toEn(document.querySelector('[data-aktab=""] em').textContent); return t === tasksAll.filter(r => !akDone(r)).length && t === akOpenN(); }));
    ok('هر ردیف یک کلید یکتا', await ev(() => { const L = [...document.querySelectorAll('.ak-i')].map(x => x.dataset.ak); return new Set(L).size === L.length && L.length === 80; }));
    await p.click('.ak-more'); ok('نمایش ادامه', await until(() => document.querySelectorAll('.ak-i').length === 160));
    await tab('late'); ok('گذشته از موعد', await ev(() => [...akRows.values()].length > 0 && [...akRows.values()].every(r => akInfo(r).late) && +toEn(document.querySelector('[data-aktab="late"] em').textContent) === tasksAll.filter(r => akInfo(r).late).length));
    await tab('wk'); ok('این هفته', await ev(() => [...akRows.values()].every(r => { const d = -daysSince(pick(r, T.due)); return d >= 0 && d <= 7; })));
    await tab('d'); ok('تمام‌شده', await ev(() => akRows.size > 0 && [...akRows.values()].every(r => taskStatus(r).cls === 'done')));
    await tab('b'); ok('مانع‌دار', await ev(() => [...akRows.values()].every(r => akBlk(r)) && (akRows.size > 0 || !!document.querySelector('#taskInner .rv-e')))); await tab('');
    /* ستون کناری */
    if(!mob){ for(const s of ['own', 'ctr', 'flr']){ await p.click('[data-akside="' + s + '"]'); const w = p.locator('#akSide .ak-w').nth(1), k = await w.getAttribute('data-akwho'); await w.click(); ok('محدود به یک ' + s, await until(([s, k]) => AK.sel && akRows.size > 0 && [...akRows.values()].every(r => akHas({r}, s, k)) && document.getElementById('akSel').textContent.includes(toFa(k)), [s, k]), k); await p.click('[data-akclr]'); ok('برداشتن محدودیت ' + s, await until(() => !AK.sel && document.getElementById('akSel').hidden)); }
    } else ok('ستون کناری در گوشی نیست', !(await p.isVisible('#akSide')));
    /* دسته‌بندی */
    const dvm = async k => { if(!(await p.$('#akvBox.pop'))) await p.click('#akViewBtn'); await p.click('#akvBox [data-dvm="' + k + '"]'); await p.waitForTimeout(150); }, dvx = async () => { if(await p.$('#akvBox.pop')) await p.click('#akViewBtn'); await until(() => !document.querySelector('#akvBox.pop')); };
    for(const g of ['own', 'ctr', 'flr', 'cat', 'kind', 'st', 'due']){
      await dvm('grp:' + g); ok('دسته‌بندی ' + g, await until(g => taskView === g && localStorage.getItem(pjLs('taskView')) === g && [...document.querySelectorAll('.ak-g[data-akg]')].every(s => [...s.querySelectorAll('.ak-i')].every(i => akSame(AK_KEY[g](akInfo(akRows.get(i.dataset.ak)))[0], s.dataset.akg) || AK_KEY[g](akInfo(akRows.get(i.dataset.ak)))[0] === s.dataset.akg)), g));
      ok('شمار گروه‌های ' + g + ' = همهٔ کارها', await ev(() => [...document.querySelectorAll('.ak-g[data-akg] > .dqg-h .gn')].reduce((a, x) => a + (+toEn(x.textContent).replace(/\D/g, '')), 0) === lastTasks.shown.length || !!document.querySelector('.ak-more'))); }
    /* دستهٔ دوم زیر دستهٔ اول، ترتیب و وارونه کردن */
    await dvm('grp:own'); await dvm('sub:flr'); ok('دستهٔ دوم', await until(() => document.querySelectorAll('.ak-g[data-akg] .ak-g[data-aks]').length > 1 && [...document.querySelectorAll('.ak-g[data-aks]')].every(s => [...s.querySelectorAll('.ak-i')].every(i => akFlr(akRows.get(i.dataset.ak)) === s.dataset.aks))));
    ok('هیچ کاری دوبار نیامد', await ev(() => { const L = [...document.querySelectorAll('.ak-i')].map(x => x.dataset.ak); return L.length > 0 && new Set(L).size === L.length; }));
    await dvm('sort:title'); const fst = () => ev(() => { const g = document.querySelector('.ak-g[data-aks]'); return [...g.querySelectorAll('.ak-i')].map(i => akTxt(akRows.get(i.dataset.ak), T.title)); }), srt = L => L.every((x, i) => !i || L[i - 1].localeCompare(x, 'fa') <= 0);
    ok('ترتیب نام', srt(await fst())); await dvm('dir:desc'); ok('وارونه', AKvOk(await ev(() => AKV.sort)) && srt((await fst()).reverse()));
    await dvx(); ok('منو بسته شد', !(await p.$('#akvBox.pop')));
    /* بستن یک گروه */
    const g0 = await ev(() => document.querySelector('.ak-g[data-akg]').dataset.akg); await p.click('.ak-g[data-akg="' + g0 + '"] > .dqg-h'); ok('گروه بسته شد', await until(k => { const g = [...document.querySelectorAll('.ak-g[data-akg]')].find(x => x.dataset.akg === k); return g && !g.querySelector('.ak-i') && g.querySelector('.dqg-h').getAttribute('aria-expanded') === 'false'; }, g0)); await p.waitForTimeout(200); await p.click('.ak-g[data-akg="' + g0 + '"] > .dqg-h'); ok('و باز شد', await until(k => [...document.querySelectorAll('.ak-g[data-akg]')].find(x => x.dataset.akg === k).querySelectorAll('.ak-i').length > 0, g0));
    await dvm('grp:none'); ok('بدون دسته', await until(() => document.querySelectorAll('.ak-g .dqg-h').length === 0 && document.querySelectorAll('.ak-i').length > 20));
    await dvm('reset:1'); await dvx(); ok('حالت اولیه', await until(() => taskView === 'due' && AKV.sub === 'none' && AKV.sort === 'due-asc'));
    /* جست‌وجو: کار تمام‌شده هم پیدا می‌شود */
    const dn = await ev(() => { const r = tasksAll.find(x => !x.__adm && akDone(x)); setCell(r, T.title[0], 'کار پیدا شدنی'); return String(pick(r, T.id)); });
    await p.fill('#taskSearch .sd-in', 'کار پیدا شدنی'); ok('جست‌وجوی کار تمام‌شده', await until(id => akRows.size === 1 && [...akRows.values()].some(r => String(pick(r, T.id)) === id), dn), await count()); await p.fill('#taskSearch .sd-in', 'هیچ‌وقت‌نیست'); ok('پیام خالی', await until(() => /موردی پیدا نشد/.test(document.getElementById('taskInner').textContent))); await p.fill('#taskSearch .sd-in', ''); ok('پاک شدن جست‌وجو', await until(() => akRows.size >= 80));
    /* فیلتر وضعیت و زبانه با هم نمی‌جنگند */
    await ev(() => { const s = document.getElementById('fTaskStatus'); s.value = 'done'; s.dispatchEvent(new Event('change', {bubbles: true})); }); ok('فیلتر انجام‌شده، زبانهٔ تمام‌شده', await until(() => document.querySelector('[data-aktab="d"]').classList.contains('on') && akRows.size > 0)); await tab(''); ok('زبانهٔ باز، فیلتر برداشته شد', await until(() => !document.getElementById('fTaskStatus').value && [...akRows.values()].every(r => !akDone(r))));
    /* کارت (فقط کارهای کارگاه، نه سندها) */
    await ev(() => { const s = document.getElementById('fTaskSrc'); s.value = 'کار کارگاه'; s.dispatchEvent(new Event('change', {bubbles: true})); }); ok('فیلتر منبع', await until(() => akRows.size > 0 && [...akRows.values()].every(r => !r.__adm)));
    /* سرور ساختگی بین رایانه و گوشی مشترک است؛ هر کدام کار خودش را عوض می‌کند */
    const row = await ev(i => [...document.querySelectorAll('.ak-i')].filter(x => { const r = akRows.get(x.dataset.ak); return !r.__adm && taskStatus(r).cls === 'doing'; })[i].dataset.ak, mob ? 2 : 0); const R = '.ak-i[data-ak="' + row + '"] ';
    await p.click(R + '.ak-tt'); ok('کارت همان کار', await until(k => { const m = document.getElementById('ctProfModal'); return m && 't:' + m.dataset.ctname === k; }, row)); await p.click('#ctProfModal [data-ctx]'); await until(() => !document.getElementById('ctProfModal'));
    /* وضعیت: منو، نوار ثبت، رسیدن به سرور */
    await p.click(R + '.st-btn'); await p.waitForSelector('.cb-pop.in .ak-it.todo'); ok('وضعیت فعلی در منو', await ev(() => document.querySelector('.cb-pop.in .ak-it.on').dataset.st === 'doing')); await p.click('.cb-pop.in .ak-it.todo'); ok('نشان همان ردیف عوض شد', await until(k => /انجام نشده/.test(document.querySelector('.ak-i[data-ak="' + k + '"] .st').textContent), row)); ok('ردیف سر جایش ماند و کارت باز نشد', await p.isVisible(R) && !(await p.$('#ctProfModal')));
    await p.click('#akPend #cancelTasks'); ok('انصراف', await until(k => !document.querySelector('#akPend .pending-bar') && /در حال اجرا/.test((document.querySelector('.ak-i[data-ak="' + k + '"] .st') || {}).textContent), row)); await p.waitForTimeout(500);
    await p.click(R + '.st-btn'); await p.click('.cb-pop.in .ak-it.done'); await p.click('#akPend #saveTasks'); ok('ثبت شد و از فهرست باز رفت', await until(k => !document.querySelector('.ak-i[data-ak="' + k + '"]') && taskStatus(tasksAll.find(r => 't:' + pick(r, T.id) === k)).cls === 'done', row)); await ev(() => document.querySelectorAll('.dlg.open, #dlgBg, .modal-bg:not([hidden])').forEach(m => { const x = m.querySelector('button'); if(x) x.click(); })); await p.waitForTimeout(300);
    await ev(() => { const s = document.getElementById('fTaskSrc'); s.value = ''; s.dispatchEvent(new Event('change', {bubbles: true})); });
    /* منتظر تأیید و خرید */
    await ev(() => { const r = tasksAll.find(x => !x.__adm && !akDone(x)); window.__g = r; setCell(r, 'طرف عملیات', GENERAL_SIDE); Object.assign(r, tkStVals(r, 'done')); r['تأیید شده'] = false; AK.tab = ''; applyTaskFilters(); });
    ok('زبانهٔ منتظر تأیید با دکمهٔ تأیید', await until(() => document.querySelector('[data-aktab="w"]'))); await tab('w'); ok('دکمهٔ تأیید در ردیف', await ev(() => canApprove() === !!document.querySelector('.ak-ok'))); await tab('');
    await ev(() => { const it = {d: 'میلگرد ۱۶', q: 12, u: 'تن', st: 'درخواست', h: []}; tasksAll = tasksAll.concat([{'عنوان فعالیت': 'خرید میلگرد', 'مسئول 1': 'کارفرما', 'طرف عملیات': 'تدارکات', 'در حال اجرا': 1, 'موعد اتمام': normDate(faAddDays(todayShamsi(), -400)), __adm: true, __admKind: 'prc', __admId: 'PR-1', __prc: {code: 'PR-1', items: [it]}}]); applyTaskFilters(); });
    await p.click('.ak-i[data-ak="prc:PR-1"] .ak-tt'); ok('ردیف خرید همان‌جا باز شد', await until(() => /میلگرد ۱۶/.test((document.querySelector('.ak-i[data-ak="prc:PR-1"] .ak-in') || {}).textContent))); await p.click('.ak-i[data-ak="prc:PR-1"] .ak-tt'); ok('و بسته شد', await until(() => !document.querySelector('.ak-i[data-ak="prc:PR-1"] .ak-in')));
    /* کار مدیری که این کاربر اجازهٔ دیدنش را ندارد */
    ok('کار پنهان مدیر', await ev(() => { const ca = can, cu = canUser, ad = activeUserName, me = nameKey(ad()), r = tasksAll.find(x => x.__adm && akTxt(x, T.m1) && nameKey(akTxt(x, T.m1)) !== me && !akTxt(x, T.m2) && !isAdminName(akTxt(x, T.m1))), w = r && akTxt(r, T.m1); if(!r) return false; activeUserName = () => 'کاربر دیگر'; can = (k, l) => k === 'task.seeMgr' ? false : ca(k, l); canUser = (n, k) => k === 'home.mgr' ? n === w : cu(n, k); const hid = !akMay(r); can = ca; canUser = cu; activeUserName = ad; return hid && akMay(r); }));
    /* کلید سه نما و دکمهٔ اصلی */
    const W = '#wsBar button[data-tkw="'; for(const [k, s] of [['cal', '#taskCal'], ['gantt', '#taskGantt'], ['tasks', '#taskView']]){ await p.click(W + k + '"]'); ok('نمای ' + k, await until(([k, s]) => getComputedStyle(document.querySelector(s)).display !== 'none' && ['#taskCal', '#taskGantt', '#taskView'].filter(x => getComputedStyle(document.querySelector(x)).display !== 'none').length === 1 && document.querySelector('#wsBar button[data-tkw="' + k + '"]').classList.contains('on') && localStorage.getItem('tkWin') === k, [k, s])); }
    await p.click('#wsBar [data-tkadd]'); ok('فعالیت تازه', await until(() => { const m = [...document.querySelectorAll('.modal-bg, .frm')].some(x => x.getClientRects().length && /فعالیت/.test(x.textContent)); return m; }));
    ok('صفحه پهن نشد', await ev(() => document.documentElement.scrollWidth - innerWidth) <= 1); await c.close(); }));
  console.log('acts: ' + (n - bad) + ' قبول، ' + bad + ' خطا'); await b.close(); process.exit(bad ? 1 : 0); })().catch(e => { console.log('✗ ' + e.message.slice(0, 600)); process.exit(1); });
