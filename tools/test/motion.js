/* حرکت‌ها: هر جابه‌جایی فقط یک حرکت کوتاه دارد، پنجره واقعاً بسته می‌شود، چیزی از کپسول زبانه نمی‌ماند و «کاهش حرکت» همه را خاموش می‌کند
   node tools/test/motion.js http://localhost:8799/index.html */
const { chromium, devices } = require('playwright');
const M = require('./mock.js');
const U = process.argv[2] || 'http://localhost:8799/index.html';
let bad = 0; const ok = (c, t, d) => { if(!c) bad++; console.log((c ? '✓ ' : '✗ ') + t + (c || d === undefined ? '' : ' — ' + JSON.stringify(d))); };
const open = async (b, o, init) => {
  const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => ok(false, 'خطای صفحه', e.message)); await M.install(p);
  await p.addInitScript(() => { localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
    const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).startsWith('siteLogM.tour') ? '1' : g.call(this, k); };
    /* هر حرکتی که با moIn ساخته می‌شود ثبت شود (id کمی بعد از ساخت داده می‌شود) */
    window.__mo = []; const A = Element.prototype.animate; Element.prototype.animate = function(k, t){ const a = A.call(this, k, t), el = this; queueMicrotask(() => { if(a.id === 'mo') window.__mo.push({el: el.id || String(el.className).split(' ')[0], a, d: t.duration, from: k[0].transform}); }); return a; }; });
  if(init) await p.addInitScript(init);
  await p.goto(U); await p.waitForFunction(() => window.__listsSrv && window.regOpen && !document.getElementById('pmBoot'), null, {timeout: 30000}); await p.waitForTimeout(1500); return p;
};
/* کار را انجام می‌دهد و حرکت‌هایی را که همان لحظه زنده مانده‌اند می‌دهد */
const act = (p, js) => p.evaluate(async js => { window.__mo = []; await eval('(async()=>{' + js + '})()'); const fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), t0 = performance.now(); await fr();
  while(!window.__mo.length && performance.now() - t0 < 1000) await fr(); await fr();   /* دستگاه کند: حرکت ممکن است چند قاب دیرتر ساخته شود */
  return window.__mo.filter(x => x.a.playState !== 'idle').map(x => ({el: x.el, d: x.d, x: parseFloat(x.from.split('(')[1]), y: parseFloat(x.from.split(',')[1])})); }, js);
(async () => {
  const b = await chromium.launch();
  const suite = async (nm, o) => {
    const p = await open(b, o), ph = nm === 'گوشی', T = t => nm + ': ' + t;
    let r = await act(p, "document.getElementById('tabTasks').click()"); ok(r.length === 1 && r[0].el === 'panelTasks' && r[0].d <= 300, T('تب تازه یک حرکت کوتاه دارد'), r);
    const f = r[0] || {}; ok(ph ? f.x < 0 && !f.y : f.y > 0 && !f.x, T(ph ? 'از سمت خودش در نوار پایین می‌آید' : 'هم‌جهت ستون کناری می‌آید'), f); await p.waitForTimeout(400);
    r = await act(p, "wsSet('pgp')"); ok(r.length === 1 && r[0].x < 0, T('رفتن به بخش میز کار: رو به داخل'), r); await p.waitForTimeout(400);
    r = await act(p, "wsSet('')"); ok(r.length === 1 && r[0].x > 0, T('برگشت به میز کار: رو به بیرون'), r); await p.waitForTimeout(400);
    r = await act(p, "document.getElementById('tabAdmin').click()"); ok(r.length === 1, T('اسناد یک حرکت دارد'), r); await p.waitForTimeout(600);
    /* گوشی: پیوندهای هر دسته داخل کارت همان دسته است */
    if(!await p.evaluate(() => [...document.querySelectorAll('#panelAdmin [data-lndadm]')].some(x => x.offsetParent))){ await p.evaluate(() => [...document.querySelectorAll('#panelAdmin .hph-b')].find(b => { const g = HUB.o.docs.G.find(g => g.k === b.dataset.hph); return g && g.L.some(x => /data-lndadm/.test(x.at)); }).click()); await p.waitForTimeout(900); }
    r = await act(p, "[...document.querySelectorAll('#panelAdmin [data-lndadm]')].find(x => x.offsetParent).click()"); ok(r.length === 1 && r[0].x < 0, T('رفتن به یک دستهٔ اسناد: رو به داخل'), r); await p.waitForTimeout(400);
    r = await act(p, "document.getElementById('tabHome').click()"); ok(r.length === 1 && r[0].el === 'panelHome', T('برگشت به خانه یک حرکت دارد'), r); await p.waitForTimeout(400);
    /* صفحهٔ کامل */
    r = await act(p, "switchTab('tasks'); await new Promise(r => setTimeout(r, 400)); window.__mo = []; fxPageWatch('mtg'); regOpen('mtg'); await new Promise(r => { const t = setInterval(() => { if(document.querySelector('#regM.fx-page')){ clearInterval(t); r(); } }, 20); })");
    ok(r.length === 1 && r[0].x < 0, T('صفحهٔ کامل رو به داخل باز می‌شود'), r); await p.waitForTimeout(600);
    r = await act(p, "fxPageClose()"); ok(r.length === 1 && r[0].el === 'panelTasks' && r[0].x > 0 && !(await p.$('#regM')), T('با بستنش صفحهٔ زیرین برمی‌گردد'), r); await p.waitForTimeout(300);
    /* پنجره */
    r = await p.evaluate(async () => { askConfirm('آزمون', 'متن', 'باشد'); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const m = document.getElementById('askConfirmModal'), a = Math.max(0, ...m.getAnimations({subtree: true}).map(x => x.effect.getComputedTiming().endTime)); await new Promise(r => setTimeout(r, 350)); m.querySelector('button').click(); await new Promise(r => setTimeout(r, 0));
      const now = m.hidden && getComputedStyle(m).pointerEvents === 'none'; await new Promise(r => setTimeout(r, 420)); return {a, now, gone: !document.getElementById('askConfirmModal')}; });
    ok(r.a > 0 && r.a <= 300, T('باز شدن پنجره حرکت دارد و زیر ۳۰۰ هزارم ثانیه است'), r); ok(r.now, T('پنجره همان لحظه بسته حساب می‌شود و جلوی کلیک را نمی‌گیرد')); ok(r.gone, T('پس از محو شدن از صفحه می‌رود'));
    r = await p.evaluate(async () => { askConfirm('یک', 'الف', 'باشد'); await new Promise(r => setTimeout(r, 200)); document.querySelector('#askConfirmModal button').click(); askConfirm('دو', 'ب', 'باشد'); await new Promise(r => setTimeout(r, 450)); const L = document.querySelectorAll('#askConfirmModal'); const t = L.length === 1 && !L[0].hidden && /دو/.test(L[0].innerText); L.forEach(x => Element.prototype.remove.call(x)); return t; });
    ok(r, T('پنجرهٔ تازه پشت پنجرهٔ در حال بسته شدن گم نمی‌شود'));
    /* کپسول زبانه */
    r = await p.evaluate(async () => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:80px 20px auto;z-index:9999;background:#fff'; d.innerHTML = '<div class="zz-tabs"><button class="on" style="background:#123">یک</button><button>دو</button></div><p>متن</p>'; document.body.append(d);
      const [a, c] = d.querySelectorAll('button'); [a, c].forEach(x => x.addEventListener('click', () => { a.className = c.className = ''; a.style.background = c.style.background = ''; x.className = 'on'; x.style.background = '#123'; })); window.__mo = [];
      c.click(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const on = d.querySelectorAll('.mo-pill').length, u = window.__mo.map(x => x.from); await new Promise(r => setTimeout(r, 450));
      const o = {on, u, left: document.querySelectorAll('.mo-pill, .mo-strip').length, st: c.getAttribute('style')}; d.remove(); return o; });
    ok(r.on === 1 && r.u.length === 1 && /-14px/.test(r.u[0]), T('کپسول زبانه می‌لغزد و محتوا از همان سمت می‌آید'), r); ok(!r.left && /^background: ?(#123|rgb\(17, 34, 51\));?$/.test(r.st || ''), T('پس از پایان چیزی از کپسول نمی‌ماند'), r);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), T('صفحه از پهنا بیرون نمی‌زند'));
    await p.context().close();
  };
  const still = async (nm, o, init) => {
    const p = await open(b, o, init); const r = await act(p, "document.getElementById('tabTasks').click(); await new Promise(r => setTimeout(r, 300)); wsSet('pgp')");
    ok(!r.length, 'بی‌حرکت (' + nm + '): جابه‌جایی همان لحظه است', r);
    const w = await p.evaluate(async () => { askConfirm('آزمون', 'متن', 'باشد'); await new Promise(r => setTimeout(r, 60)); const m = document.getElementById('askConfirmModal'), a = document.getAnimations().filter(x => x.playState === 'running' && x.effect.getComputedTiming().duration > 1).map(x => x.animationName || x.transitionProperty); m.querySelector('button').click(); await new Promise(r => setTimeout(r, 60)); return {a, gone: !document.getElementById('askConfirmModal')}; });
    ok(!w.a.length && w.gone, 'بی‌حرکت (' + nm + '): پنجره بی‌حرکت باز و بسته می‌شود', w); await p.context().close();
  };
  const D = {viewport: {width: 1440, height: 900}};
  await Promise.all([suite('دسکتاپ', D), suite('گوشی', {...devices['iPhone 13']})]);
  await Promise.all([still('تنظیم دستگاه', {...D, reducedMotion: 'reduce'}), still('تنظیمات سایت', D, () => localStorage.setItem('siteLogM.prefs.v1', '{"motion":false}'))]);
  await b.close(); console.log(bad ? '✕ ' + bad + ' ایراد' : 'motion: سالم'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗', e.message); process.exit(1); });
