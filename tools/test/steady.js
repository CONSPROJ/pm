/* آزمون آرام ماندن صفحه: پس از یک تغییر کوچک، صفحه از نو ساخته نمی‌شود — سطرهای دیگر همان گره‌اند، جای صفحه تکان نمی‌خورد،
   کارت و پنل باز باز می‌ماند و متن ثبت‌نشده پاک نمی‌شود؛ و خود تغییر همان لحظه دیده می‌شود. سرور ساختگیِ ماندگار (mocksrvPersist.js).
   استفاده: node tools/test/steady.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium } = require('playwright'); const { install } = require('./mocksrvPersist.js');
const URL_ = process.argv[2] || 'http://localhost:8765/index.html';
/* کمک‌های داخل صفحه */
const HELP = () => { window.HP = {
  wait: ms => new Promise(r => setTimeout(r, ms)),
  until: async (f, ms) => { const e = Date.now() + (ms || 12000); for(;;){ let r = null; try{ r = f(); }catch(x){} if(r) return r; if(Date.now() > e) return null; await HP.wait(80); } },
  /* تا وقتی گره یا جای صفحه عوض می‌شود صبر می‌کند (دستگاه کند، پویانمایی باز شدن) */
  calm: async (root, ms) => { const e = Date.now() + 9000; let last = '', at = Date.now(); while(Date.now() < e){ const b = document.querySelector(root), k = b.getElementsByTagName('*').length + '|' + document.documentElement.scrollHeight + '|' + scrollY; if(k !== last){ last = k; at = Date.now(); } else if(Date.now() - at > (ms || 500)) return; await HP.wait(60); } },
  vis: s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length),
  type: (i, v) => { i.focus(); i.value = v; i.dispatchEvent(new Event('input', {bubbles: true})); },
  /* نسبت گره‌های مانده و جابه‌جایی صفحه در طول کار */
  hold: async (root, act, ms) => { const box = HP.vis(root)[0], L = [...box.querySelectorAll('*')].filter(e => e.getClientRects().length), y0 = scrollY; let jump = 0, low = 1; const end = Date.now() + (ms || 2500);
    await act(); while(Date.now() < end){ await new Promise(r => requestAnimationFrame(r)); jump = Math.max(jump, Math.abs(scrollY - y0)); low = Math.min(low, HP.vis(root).length ? 1 : 0); }
    return {n: L.length, kept: Math.round(L.filter(e => e.isConnected).length / L.length * 100), jump, low}; } }; };
const CASES = {
  'کارگران: گزارش روزانه': async () => { switchTab('tasks'); wsSet('wrk'); const bs = await HP.until(() => { const L = HP.vis('#wrkBody [data-wassign]'); return L.length > 1 && L; }); if(!bs) return ['فهرست باز نشد']; const bad = [];
    const k = bs[1].dataset.wassign, r = await HP.hold('#wrkBody', () => bs[1].click()); if(r.kept < 85 || r.jump > 2) bad.push('افزودن به گزارش: ' + JSON.stringify(r));
    const act = HP.vis('#wrkBody [data-wact="' + k + '"]')[0]; if(!act) return bad.concat('شرح فعالیت نیامد'); HP.type(act, 'دیوارچینی طبقهٔ دوم');
    const o = await HP.hold('#wrkBody', () => wrkListPaint()); if(!act.isConnected || document.activeElement !== act || act.value !== 'دیوارچینی طبقهٔ دوم' || o.kept < 85) bad.push('هنگام نوشتن شرح: ' + JSON.stringify(o)); return bad; },
  'کارگران: مدیریت': async () => { switchTab('tasks'); wsSet('wrk'); await HP.until(() => HP.vis('#wrkBody .wrow').length); document.getElementById('wrkManCap').click(); const ed = await HP.until(() => HP.vis('#wrkBody [data-wmedit]')[0]); if(!ed) return ['فهرست باز نشد']; await HP.wait(900); const bad = [];
    const r = await HP.hold('#wrkBody', () => HP.vis('#wrkBody [data-wmsel]')[0].click()); if(r.kept < 90 || r.jump > 2) bad.push('تیک زدن: ' + JSON.stringify(r)); if(!HP.vis('#wrkBody [data-wmsel]')[0].checked) bad.push('تیک ننشست');
    HP.vis('#wrkBody [data-wmedit]')[0].click(); const role = await HP.until(() => HP.vis('.wman-row.open .wm-role')[0]); HP.type(role, 'آرماتوربند ویژه');
    const o = await HP.hold('#wrkBody', () => wrkRender(), 1500); if(!role.isConnected || role.value !== 'آرماتوربند ویژه' || !HP.vis('.wman-row.open').length || o.kept < 90) bad.push('پنل نیمه‌نوشته با تازه‌سازی: ' + JSON.stringify(o));
    const s = await HP.hold('#wrkBody', () => role.closest('.wman-row').querySelector('[data-wmsave]').click(), 3000); if(s.kept < 40 || s.jump > 2) bad.push('ثبت: ' + JSON.stringify(s));
    if(!await HP.until(() => [...document.querySelectorAll('#wmRows .wm3-role')].some(x => x.textContent.includes('آرماتوربند ویژه')) || wrkPending.length, 4000)) bad.push('نقش تازه در فهرست نیامد'); if(document.querySelector('.wman-row.open')) bad.push('پنل پس از ثبت بسته نشد');
    scrollTo(0, 700); await HP.wait(300); const far = HP.vis('#wrkBody [data-wmsel]')[14], g = await HP.hold('#wrkBody', () => far.click()); if(g.kept < 95 || g.jump > 2) bad.push('تیک زدن پایین فهرست: ' + JSON.stringify(g)); const g2 = await HP.hold('#wrkBody', () => wrkRender()); if(g2.kept < 95 || g2.jump > 2) bad.push('تازه‌سازی پایین فهرست: ' + JSON.stringify(g2));
    const q = document.getElementById('wmSearch'); [...document.querySelectorAll('.modal-bg:not([hidden])')].forEach(m => { m.hidden = true; }); HP.type(q, 'آ'); await HP.wait(300); if(!q.isConnected || document.activeElement !== q || q.value !== 'آ') bad.push('کادر جست‌وجو از نو ساخته شد'); return bad; },
  'اسناد': async () => { switchTab('admin'); admSetCat('letter'); const f = await HP.until(() => { const L = HP.vis('#adminView button.afr'); return L.length > 6 && L; }); if(!f) return ['فهرست باز نشد']; await HP.wait(1500); await HP.calm('#adminView'); const bad = [];
    /* کارت باز: نظر نیمه‌نوشته با تازه شدن فهرست و خود کارت از دست نمی‌رود و کارت همان گره می‌ماند */
    const a = HP.vis('#adminView button.afr')[2], id = a.dataset.afr, C = '#ctProfModal .ckc-b'; a.click(); const card = await HP.until(() => document.querySelector('#ctProfModal .ckc')); if(!card) return ['کارت باز نشد']; await HP.wait(900);
    ckTab('cm'); const ta = await HP.until(() => HP.vis(C + ' .cm-panel textarea')[0], 5000); if(ta) HP.type(ta, 'نظر نیمه‌تمام'); else bad.push('کادر نظر نیامد');
    const other = adminAll.filter(x => x.kind === 'letter' && String(pick(x.row, AD.id)) !== id)[0];
    const r = await HP.hold('#adminView', () => sendAction({action: 'update', target: 'letter', id: pick(other.row, AD.id), values: {'موضوع نامه': 'موضوع آزمون آرام'}}), 4500);
    if(r.kept < 90 || r.jump > 4) bad.push('ویرایش سند دیگر: ' + JSON.stringify(r)); if(!card.isConnected || !a.isConnected) bad.push('کارت یا سطر از نو ساخته شد'); if(ta && (!ta.isConnected || ta.value !== 'نظر نیمه‌تمام')) bad.push('نظر نیمه‌تمام پاک شد');
    if(!document.querySelector('#adminView').textContent.includes('موضوع آزمون آرام')) bad.push('تغییر در فهرست دیده نشد');
    ckTab('all'); await HP.wait(700); await HP.calm(C); const s = await HP.hold(C, () => sendAction({action: 'update', target: 'letter', id, values: {'موضوع نامه': 'موضوع تازهٔ کارت باز'}}), 3000); if(s.kept < 60) bad.push('کارت از نو ساخته شد: ' + JSON.stringify(s));
    if(!await HP.until(() => /موضوع تازهٔ کارت باز/.test(card.querySelector('h2').textContent) && card.isConnected, 6000)) bad.push('کارت باز دادهٔ کهنه نشان می‌دهد'); return bad; },
  'اسناد: فهرست بلند': async () => { switchTab('admin'); admSetCat('letter'); await HP.until(() => HP.vis('#adminView button.afr').length > 6); await HP.wait(1200); for(let i = 0; i < 8; i++){ const b = HP.vis('.afr-lzmore')[0]; if(b) b.click(); scrollTo(0, 1e6); await HP.wait(250); }
    const n = HP.vis('#adminView button.afr').length, x = adminAll.filter(v => v.kind === 'letter')[0]; await HP.wait(500); const r = await HP.hold('#adminView', () => sendAction({action: 'update', target: 'letter', id: pick(x.row, AD.id), values: {'موضوع نامه': 'موضوع ۲'}}), 3500); const m = HP.vis('#adminView button.afr').length;
    return r.jump > 40 || m < n || r.kept < 90 ? ['پس از اسکرول تا پایین: ' + n + ' سطر ← ' + m + ' ' + JSON.stringify(r)] : []; },
  'فعالیت‌ها': async () => { switchTab('tasks'); wsSet('tasks'); if(!await HP.until(() => HP.vis('.eng.foldable > .eng-head')[0], 15000)) return ['فهرست باز نشد']; await HP.wait(1200); const real = x => { const c = tfrCards.get(x.parentElement.dataset.tfr); return c && !c.__adm; };
    for(const x of HP.vis('.eng.foldable:not(.open) > .eng-head')){ if(HP.vis('.tfr').some(real)) break; x.click(); await HP.wait(400); await HP.calm('#panelTasks', 300); }
    const t = HP.vis('.tfr').find(real); if(!t) return ['ردیفی نیست']; const e = t.closest('.eng'); const it = t.parentElement, bad = []; t.click(); await HP.wait(700); const cd = document.querySelector('#ctProfModal'), cid = String(it.dataset.taskId); if(!cd || cd.dataset.ctk !== 'tsk' || cd.dataset.ctname !== cid) return ['کارت فعالیت باز نشد'];
    /* کارت باز با خواندن دوبارهٔ فهرست از نو ساخته نمی‌شود */
    await HP.calm('#ctProfModal .ckc-b'); const hc = await HP.hold('#ctProfModal .ckc-b', () => loadTasks(), 2500); if(hc.kept < 90 || hc.jump > 4 || !cd.isConnected) bad.push('کارت از نو ساخته شد: ' + JSON.stringify(hc)); cd.querySelector('[data-ctx]').click(); const y = Math.min(300, document.documentElement.scrollHeight - innerHeight); scrollTo(0, y); await HP.wait(600); await HP.calm('#panelTasks');
    const r = await HP.hold('#panelTasks', async () => { applyTaskFilters(); await loadTasks(); }, 3500); if(r.kept < 90 || r.jump > 4) bad.push('خواندن دوباره: ' + JSON.stringify(r)); if(!it.isConnected || !e.classList.contains('open')) bad.push('گروه باز بسته شد');
    const id = it.dataset.taskId, row = tasksAll.find(x => String(pick(x, T.id)) === String(id)); if(row){ setCell(row, Object.keys(row).find(k => T.title.includes(k)) || T.title[0], 'عنوان آزمون آرام'); applyTaskFilters(); await HP.wait(300); if(!it.isConnected || !it.textContent.includes('عنوان آزمون آرام')) bad.push('عنوان تازه در ردیف نیامد'); } return bad; },
  /* اینترنت کند: وسط بارگذاری گروهی باز می‌شود و صفحه کشیده می‌شود؛ پس از رسیدن داده نه گروه بسته شود، نه صفحه به جای قبل برگردد، نه نوار فیلتر از جایش بپرد */
  'هنگام بارگذاری': async () => { switchTab('tasks'); wsSet('tasks'); if(!await HP.until(() => HP.vis('.eng.foldable:not(.open) > .eng-head').length > 1, 15000)) return ['فهرست باز نشد']; await HP.wait(1500); const bad = [], fd = document.getElementById('taskFilterDrawer'), home = fd.parentElement;
    const f0 = fetchBundle; fetchBundle = async (...a) => { await HP.wait(2500); return f0(...a); }; const L = loadTasks(); await HP.wait(250); if(fd.parentElement !== home) bad.push('نوار فیلتر هنگام بارگذاری از پنجره بیرون رفت');
    const h = HP.vis('.eng.foldable:not(.open) > .eng-head')[1], g = h.parentElement, key = h.textContent; h.click(); await HP.wait(500); window.dispatchEvent(new WheelEvent('wheel', {deltaY: 260})); scrollTo(0, scrollY + 260); await HP.wait(300); await HP.calm('#panelTasks', 300); const top = h.getBoundingClientRect().top, y = scrollY;
    await L; fetchBundle = f0; await HP.wait(900); const n = g.isConnected ? g : HP.vis('.eng.foldable').find(x => x.querySelector('.eng-head').textContent === key); if(!n || !n.classList.contains('open')) bad.push('گروهی که وسط بارگذاری باز شد بسته شد');
    const d = n ? Math.abs(n.querySelector('.eng-head').getBoundingClientRect().top - top) : 0; if(d > 6) bad.push('صفحه پس از بارگذاری ' + Math.round(d) + ' پیکسل جابه‌جا شد (' + y + ' ← ' + scrollY + ')'); return bad; }
};
(async () => { const b = await chromium.launch(), Q = Object.entries(CASES), bad = []; let ok = 0;
  await Promise.all([0, 1, 2].map(async () => { while(Q.length){ const [name, fn] = Q.shift(), p = await (await b.newContext({viewport: {width: 1440, height: 900}})).newPage(), errs = [];
    p.on('pageerror', e => errs.push('pageerror: ' + e.message)); await install(p); await p.addInitScript(() => { localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1'); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; });
    let r; try{ await p.goto(URL_); await p.waitForFunction(() => typeof window.switchTab === 'function' && document.readyState === 'complete' && !document.querySelector('.splash:not([hidden])'), null, {timeout: 30000}); await p.waitForTimeout(2500); await p.evaluate(HELP); r = await p.evaluate(fn); }catch(e){ r = [String(e.message).slice(0, 300)]; }
    r = r.concat(errs); if(r.length) r.forEach(x => bad.push(name + ' — ' + x)); else ok++; await p.context().close(); } }));
  bad.forEach(x => console.log('  ✗ ' + x)); console.log('steady: ' + ok + ' بخش آرام، ' + bad.length + ' خطا'); await b.close(); process.exit(bad.length ? 1 : 0); })();
