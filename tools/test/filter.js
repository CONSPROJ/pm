/* ====== پنجرهٔ فیلتر: یکی برای کل سایت ======
   node filter.js URL [desk|phone] — با کلیک واقعی، روی سرور ساختگی.
   در هر بخش: یک دکمه کنار جست‌وجو، ترتیب یکسان فیلترها، شمار هر گزینه = ردیف‌هایی که با زدنش می‌ماند، نشانهٔ فیلتر فعال و برداشتنش، دو فیلتر با هم، «پاک کردن همه». */
const {chromium, devices} = require('playwright'), M = require('./mocksrvPersist.js'), URL_ = process.argv[2] || 'http://localhost:8765/index.html', A = 'آقای کاوه رستمی'; require('./filter-seed.js')(M);
/* [بخش، باز کردن، ردیف‌های فهرست، فیلترهایی که باید باشند] */
const S = [
  ['acts', () => { switchTab('tasks'); wsSet('tasks'); }, () => lastTasks.shown.length, ['وضعیت', 'پیمانکار', 'مسئول', 'طبقه', 'نوع کار', 'موعد', 'تاریخ ابلاغ']],
  ['stm', () => frGo('a:statement'), () => FLT_X.get('docs').n, ['پیمانکار', 'مرحله', 'نزد', 'مسئول', 'مبلغ (تومان)', 'تاریخ']],
  ['day', () => frGo('v:daily'), null, ['پیمانکار', 'گزارش‌دهنده', 'طبقه یا محل']],
  ['hr', () => frGo('v:hr'), null, ['وضعیت', 'سند']],
  ['hse', () => frGo('w:hse'), '#hseBody .hs2-r', ['پیمانکار', 'ثبت‌کننده', 'محل', 'نوع گزارش', 'شدت', 'تاریخ']],
  ['qc', () => { frGo('w:qc'); qcSetTab('ir'); }, '#qcBody .wh-mv', ['پیمانکار', 'ثبت‌کننده', 'طبقه', 'رشته', 'تاریخ']],
  ['co', () => frGo('w:co'), '#coBody .wh-mv', ['پیمانکار', 'ثبت‌کننده', 'قرارداد', 'نوع', 'تاریخ']],
  ['mc', () => frGo('w:mc'), '#mcBody .ckv-l', ['وضعیت', 'مالک دستگاه', 'محل', 'نوع دستگاه']],
  ['wh', () => { wh.tab = 'moves'; frGo('w:wh'); }, '#whBody .wh-mv', ['تحویل‌گیرنده', 'ثبت‌کننده', 'طبقه', 'تاریخ']],
  ['prc', () => { prcState.f = 'all'; frGo('w:prc'); }, '.prc-card', ['مرحله', 'درخواست‌کننده', 'واحد', 'مرکز هزینه', 'تاریخ']],
  ['gl', () => frGo('w:gl'), '.gx-t', ['منبع', 'پیمانکار', 'ثبت‌کننده', 'طبقه', 'نوع عکس']],
  ['la', () => frGo('w:la'), null, ['پیمانکار', 'طبقه']],
  ['files', () => frGo('files:list'), null, ['وضعیت پرونده', 'نوع طرف']],
  ['ptw', () => regOpen('ptw'), '#regM .rg-it', ['پیمانکار', 'طبقه']],
  ['rfi', () => regOpen('rfi'), '#regM .rg-it', ['طبقه']]];
const R = 'csfpdtkm';
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0; const only = (process.env.ONLY || '').split(',').filter(Boolean);
  /* هر دستگاه دو صفحهٔ هم‌زمان؛ بخش‌ها از یک صف برداشته می‌شوند (آزمون چیزی ثبت نمی‌کند، پس دادهٔ مشترک مشکلی نیست) */
  const Q = {desk: S.slice(), phone: S.slice()};
  await Promise.all(['desk', 'phone', 'desk', 'phone'].filter(d => !process.argv[3] || d === process.argv[3]).map(async dev => {
    const mob = dev === 'phone', ok = (t, v, x) => { n++; if(!v){ bad++; console.log('✗ ' + dev + ' ' + t + (x === undefined ? '' : ' ' + JSON.stringify(x).slice(0, 420))); } };
    const p = await (await b.newContext(mob ? {...devices['iPhone 13'], reducedMotion: 'reduce'} : {viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'})).newPage(); p.setDefaultTimeout(9000); await M.install(p);
    p.on('pageerror', e => ok('خطای صفحه: ' + e.message, false)); await p.route('https://example.com/**', r => r.abort());
    await p.addInitScript(w => { if(window !== top) return; localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, A);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 30000});
    const ev = (f, a) => p.evaluate(f, a), until = async (f, a) => { for(let i = 0; i < 60; i++){ if(await p.evaluate(f, a).catch(() => 0)) return true; await p.waitForTimeout(80); } return false; };
    /* دکمه‌ای که واقعاً روی صفحه است */
    const mark = () => ev(() => { document.querySelectorAll('[data-t-fb]').forEach(x => x.removeAttribute('data-t-fb')); const L = [...document.querySelectorAll('.uf-btn')].filter(x => { const r = x.getBoundingClientRect(); if(!r.width) return false; x.scrollIntoView({block: 'center'}); const q = x.getBoundingClientRect(); return x.contains(document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2)); }); if(L[0]) L[0].setAttribute('data-t-fb', '1'); return L.length; });
    /* پردهٔ پنجرهٔ قبلی چند لحظه بعد می‌رود */
    const mk = async () => { for(let i = 0; i < 25 && !(await mark()); i++) await p.waitForTimeout(80); };
    const open = async () => { for(let i = 0; i < 20 && !(await p.$('[data-t-fb]')) || !i; i++){ await mark(); await p.waitForTimeout(150); } await p.click('[data-t-fb]'); await p.waitForSelector('.flt-pop.in .flt'); await p.waitForTimeout(mob ? 200 : 90); };
    const shut = async () => { if(await p.$('.flt-pop.in')){ await p.evaluate(() => cbShut()); await until(() => !document.querySelector('.flt-pop.in')); } };
    const fields = () => ev(R => { const b = document.querySelector('.flt-pop').__fb; return fltFields(b.__uf).filter(f => f.in || f.cur || f.opts().length).map(f => ({t: f.t, k: R.indexOf(f.k), id: f.id, in: !!f.in, o: f.in ? [] : f.opts()})); }, R);
    const rows = s => s.call ? ev(s) : ev(s => [...document.querySelectorAll(s)].filter(x => x.getClientRects().length).length, s), toks = () => ev(() => [...document.querySelectorAll('.uf-chip[data-uft]')].filter(x => x.getClientRects().length).length);
    const choose = async (f, o) => { const B = '.flt [data-fl="' + f.id + '"] [data-fv="' + o.v + '"]'; if(!(await p.$(B))) await p.click('.flt [data-flo="' + f.id + '"]'); await p.click(B); await p.waitForTimeout(90); };
    const same = async (sel, n) => { for(let i = 0; i < 40; i++){ if(await rows(sel) === n) return true; await p.waitForTimeout(70); } return false; };
    for(let t; (t = Q[dev].shift());){ const [k, go, sel, want] = t; if(process.env.TIME) console.log(dev + ' ' + k + ' ' + Math.round(process.uptime())); if(only.length && !only.includes(k)) continue; try{
      await shut(); await ev(go);
      let c = 0; for(let i = 0; i < 40 && !c; i++){ await p.waitForTimeout(150); c = await mark(); if(k === 'ptw' || k === 'rfi') if(i === 12 && !c) await ev(go); } for(let i = 0, z = 0; i < 40 && z < 2; i++){ await p.waitForTimeout(150); c = await mark(); z = c === 1 ? z + 1 : 0; }
      ok(k + ': یک دکمهٔ فیلتر', c === 1, c); if(!c) continue; ok(k + ': دکمهٔ قدیمی نیست', !(await ev(() => [...document.querySelectorAll('.fdrawer:not(.sdrawer) .fd-toggle, .fd-chips')].some(x => x.getClientRects().length))));
      await open(); const F = await fields(), T = F.map(f => f.t); ok(k + ': فیلترهای لازم', want.every(t => T.includes(t)), T); ok(k + ': ترتیب یکسان', F.every((f, i) => !i || F[i - 1].k <= f.k), T);
      ok(k + ': پنجره داخل صفحه', await ev(() => { const r = document.querySelector('.flt-pop').getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }));
      /* بعضی بخش‌ها با «باز» شروع می‌شوند؛ اول همه برداشته شود */
      if(await p.$('.flt [data-fl0="*"]')){ await p.click('.flt [data-fl0="*"]'); await p.waitForTimeout(300); await until(() => ![...document.querySelectorAll('.uf-chip[data-uft]')].some(x => x.getClientRects().length)); F.splice(0, 99, ...await fields()); }
      const t0 = await toks(), pick = F.filter(f => !f.in && !f.o.some(o => 0)).map(f => [f, f.o.find(o => o.n == null || o.n > 0)]).filter(x => x[1]);
      for(const [f, o] of pick.slice(0, 5)){ if(!(await p.$('.flt-pop.in'))) await open(); await choose(f, o); ok(k + ': نشانهٔ «' + f.t + '»', await until(t => [...document.querySelectorAll('.uf-chip[data-uft]')].filter(x => x.getClientRects().length).length === t, t0 + 1), [t0, await ev(() => [...document.querySelectorAll('.uf-chip[data-uft]')].filter(x => x.getClientRects().length).map(x => x.innerText + ' @' + ((x.closest('.modal-bg, .page, [id]') || {}).id || '')))]);
        if(sel && o.n) ok(k + ': شمار «' + f.t + '» = ردیف‌ها', await same(sel, k === 'gl' ? Math.min(o.n, 48) : o.n), [o.t, o.n, await rows(sel)]);
        /* برداشتن از روی خود نشانه */
        await shut(); await p.evaluate(t => { const c = [...document.querySelectorAll('.uf-chip[data-uft]')].filter(x => x.getClientRects().length); c[c.length - 1].scrollIntoView({block: 'center'}); }); await p.waitForTimeout(mob ? 170 : 30); const L = p.locator('.uf-chip[data-uft]:visible'); let hit = -1; for(let i = 0; i < await L.count(); i++) if((await L.nth(i).innerText()).includes(f.t) || await L.count() === 1) hit = i; await L.nth(hit < 0 ? 0 : hit).click();
        ok(k + ': برداشتن «' + f.t + '»', await until(t => [...document.querySelectorAll('.uf-chip[data-uft]')].filter(x => x.getClientRects().length).length === t, t0), await toks()); }
      /* دو فیلتر با هم و پاک کردن همه */
      if(pick.length > 1 && !t0){ if(!(await p.$('.flt-pop.in'))) await open(); await choose(...pick[0]); await until(() => [...document.querySelectorAll('.uf-chip[data-uft]')].some(x => x.getClientRects().length)); if(sel && pick[0][1].n) await same(sel, pick[0][1].n); await p.waitForTimeout(120); if(!(await p.$('.flt-pop.in'))) await open(); const G = (await fields()).find(f => f.id === pick[1][0].id), o = G && G.o.find(o => o.n == null || o.n > 0); if(o){ await choose(G, o); ok(k + ': دو فیلتر با هم', await until(() => [...document.querySelectorAll('.uf-chip[data-uft]')].filter(x => x.getClientRects().length).length === 2) && (!sel || !o.n || await same(sel, k === 'gl' ? Math.min(o.n, 48) : o.n)), [await toks(), o.n, sel && await rows(sel)]); }
        if(!(await p.$('.flt-pop.in'))) await open(); ok(k + ': پنجره باز ماند', !!(await p.$('.flt-pop.in'))); await p.click('.flt [data-fl0="*"]'); ok(k + ': پاک کردن همه', await until(() => ![...document.querySelectorAll('.uf-chip[data-uft]')].some(x => x.getClientRects().length))); }
      await shut();
      /* چند انتخاب در یک فیلتر: جمعشان می‌ماند؛ زدن دوباره یکی را برمی‌دارد */
      if(sel && !sel.call && k !== 'gl'){ await open(); const f = (await fields()).find(f => f.k === 0 && f.o.length > 1); if(f){ const [o1, o2] = f.o; await choose(f, o1); await same(sel, o1.n); await choose(f, o2); ok(k + ': دو انتخاب با هم', await same(sel, o1.n + o2.n), [o1.n, o2.n, await rows(sel)]); ok(k + ': یک نشانه برای هر فیلتر', await until(t => [...document.querySelectorAll('.uf-chip[data-uft]')].filter(x => x.getClientRects().length).length === t, 1), await toks()); await choose(f, o1); ok(k + ': برداشتن یکی', await same(sel, o2.n)); await p.click('.flt [data-fl0="*"]'); await until(() => ![...document.querySelectorAll('.uf-chip[data-uft]')].some(x => x.getClientRects().length)); } await shut(); }
      /* ترتیب و «نمایش»: هر معیار و هر دسته‌بندی همان ردیف‌ها را نگه می‌دارد؛ وارونه یعنی برعکس */
      if(k !== 'la' && k !== 'day' && k !== 'hr' && k !== 'files'){ const m = async () => { if(!(await p.$('.flt-pop.in'))) await mk(); return ev(() => { const b = (document.querySelector('.flt-pop.in') || {}).__fb || document.querySelector('[data-t-fb]'), x = ulSortOf(b.__uf); return x && {k: x.k, d: x.d, L: x.L.map(y => y[0])}; }); }, M0 = await m(); ok(k + ': ترتیب دارد', !!M0 && M0.L.length > 1, M0);
        if(mob) ok(k + ': گوشی، ترتیب داخل فیلتر', await ev(() => ![...document.querySelectorAll('.uo-btn')].some(x => x.getClientRects().length)));
        if(M0){ const n0 = sel && await rows(sel), k1 = M0.L.find(x => x !== M0.k);
          if(mob){ await open(); await p.click('.flt [data-uos="' + k1 + '"]'); } else { await p.evaluate(() => { const b = document.querySelector('[data-t-fb]').parentElement.querySelector('.uo-btn'); document.querySelectorAll('[data-t-so]').forEach(x => x.removeAttribute('data-t-so')); b.scrollIntoView({block: 'center'}); b.setAttribute('data-t-so', '1'); }); await p.click('[data-t-so]'); await p.click('.uo-pop [data-uos="' + k1 + '"]'); }
          await p.waitForTimeout(150); const M1 = await m(); ok(k + ': ترتیب عوض شد', M1.k === k1, M1); await p.click(mob ? '.flt [data-uos="' + k1 + '"]' : '.uo-pop [data-uod="' + (M1.d === 'asc' ? 'desc' : 'asc') + '"]'); await p.waitForTimeout(150); ok(k + ': وارونه', (await m()).d !== M1.d, await m()); if(sel) ok(k + ': همان ردیف‌ها', await same(sel, n0), [n0, await rows(sel)]); await shut(); await mk(); await ev(M0 => ulSortOf(document.querySelector('.uf-btn[data-t-fb]').__uf).set(M0.k, M0.d), M0); } }
      if(sel && !sel.call) await mk(); const G = sel && !sel.call && await ev(() => { const b = document.querySelector('[data-t-fb]'), v = ulViewOf(b.__uf), y = b.parentElement.querySelector('.uv-btn'); if(y){ document.querySelectorAll('[data-t-vw]').forEach(x => x.removeAttribute('data-t-vw')); y.scrollIntoView({block: 'center'}); y.setAttribute('data-t-vw', '1'); } return y && v && v.G ? v.G.map(x => x[0]) : null; });
      if(G){ const n0 = await rows(sel), g0 = G.find(x => x !== 'none'); await p.waitForTimeout(mob ? 170 : 30); await p.click('[data-t-vw]'); await p.waitForSelector('.uv-pop.in .flt'); await p.click('.uv-pop [data-dvm="grp:' + g0 + '"]'); ok(k + ': دسته‌بندی', await until(() => document.querySelectorAll('.dqg[data-ulg]').length > 0) && await same(sel, n0) && await ev(() => { const L = [...document.querySelectorAll('.dqg[data-ulg]')].map(x => x.dataset.ulg); return new Set(L).size === L.length; }), [g0, n0, await rows(sel)]);
        await p.click('.uv-pop [data-dvm="reset:1"]'); ok(k + ': حالت اولیه', await until(() => !document.querySelector('.dqg[data-ulg]')) && await same(sel, n0)); await shut(); } }catch(e){ if(process.env.SHOT) await p.screenshot({path: process.env.SHOT + k + '.png'}); ok(k + ': ' + e.message.replace(/\x1b\[\d+m/g, '').split('\n').slice(0, 14).map(x => x.trim()).join(' | ').slice(0, 420), false); } }
    await p.close(); }));
  console.log('filter: ' + (n - bad) + ' قبول، ' + bad + ' خطا'); await b.close(); process.exit(bad ? 1 : 0); })().catch(e => { console.log('✗ ' + e.message.slice(0, 500)); process.exit(1); });
