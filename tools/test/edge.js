/* لبهٔ صفحه (پرش به بخش‌ها و برگشت به بالا)، منوی «نمایش» فهرست اسناد و دکمه‌های بالای پنل سند.
   node edge.js URL */
const {chromium, devices} = require('playwright'), M = require('./mocksrvPersist.js'), W = 'آقای کاوه رستمی';
const U = process.argv[2] || 'http://localhost:8000/index.html'; process.env.WHO = W;
let ok = 0, bad = 0;
const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? '✓ ' : '✗ ') + n + (v ? '' : '  ' + (x === undefined ? '' : JSON.stringify(x)))); };
(async () => {
  const b = await chromium.launch(), E = [];
  const start = async o => { const p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(9000); await M.install(p); p.on('pageerror', e => E.push(e.message.slice(0, 160)));
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, W);
    await p.goto(U); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 30000}); return p; };
  const until = (p, f, a) => p.waitForFunction(f, a, {timeout: 8000}).then(() => true, () => false);
  const cat = async (p, k) => { await p.evaluate(k => { switchTab('admin'); admSetCat(k); }, k); await until(p, k => [...document.querySelectorAll('#admList-' + k + ' .dqg')].filter(x => x.getClientRects().length).length > 1, k); };
  /* نوار کمی پس از فهرست ساخته می‌شود؛ جایش وقتی خوانده می‌شود که دیده شود */
  const at = async p => { await until(p, () => document.getElementById('jpr').getBoundingClientRect().width > 0); return p.evaluate(() => { const r = document.getElementById('jpr').getBoundingClientRect(); return {x: r.left + 8, y: r.top + r.height / 2, w: Math.round(r.width), l: Math.round(r.left)}; }); };
  const wide = p => until(p, () => { const B = document.getElementById('jpr'); return B.classList.contains('op') && B.getBoundingClientRect().width > 200; }), thin = p => until(p, () => { const B = document.getElementById('jpr'); return !B.classList.contains('op') && B.getBoundingClientRect().width < 40; });
  let p = await start({viewport: {width: 1440, height: 900}});
  /* لبهٔ صفحه */
  await cat(p, 'minute'); let r = await at(p); t('کنار صفحه و باریک', r.l === 0 && r.w > 0 && r.w < 40, r); t('هر جلسه با تاریخ خودش', await p.evaluate(() => { const L = [...document.querySelectorAll('#jpr [data-jpr]:not(.jpr-up) > span')].map(x => x.firstChild.textContent); return L.length > 1 && L.every(x => /[۰-۹]/.test(x)) && new Set(L).size === L.length; }));
  await p.mouse.move(700, 500); await p.mouse.move(r.x, r.y); t('با رفتن موس باز می‌شود', await wide(p));
  const want = await p.evaluate(() => { const b = document.querySelectorAll('#jpr [data-jpr]:not(.jpr-up)')[6]; return jpr.tgt(jpr.L[+b.dataset.jpr]); }); await p.locator('#jpr [data-jpr="6"]').click();
  t('کلیک به همان بخش می‌برد و خطش پررنگ می‌شود', await until(p, id => { const y = document.getElementById(id).getBoundingClientRect().top; return y > 40 && y < 200 && document.querySelector('#jpr [data-jpr="6"]').classList.contains('on'); }, want));
  await p.mouse.move(700, 500); t('با کنار رفتن موس بسته می‌شود', await thin(p));
  r = await at(p); await p.mouse.move(r.x, r.y); await wide(p); await p.locator('#jpr .jpr-up').click(); t('بالای صفحه در همان لبه', await until(p, () => scrollY < 5)); await p.mouse.move(700, 500); await thin(p);
  await p.evaluate(() => switchTab('home')); t('صفحهٔ بی‌بخش: بالا که هست پنهان', await until(p, () => document.getElementById('jpr').hidden));
  /* منوی نمایش */
  await cat(p, 'statement'); await p.click('#admViewBtn'); const heads = () => p.evaluate(() => [...document.querySelectorAll('#admList-statement .dqg')].filter(g => !g.parentElement.closest('.dqg')).map(g => g.querySelector('.g-tx b').textContent)), h0 = await heads();
  t('همهٔ انتخاب‌ها یک‌جا', await p.evaluate(() => ['view:fast', 'grp:turn', 'sub:none', 'dens:m'].every(x => (document.querySelector('.uv-pop [data-dvm="' + x + '"]') || {ariaChecked: ''}).getAttribute('aria-checked') === 'true') && document.querySelectorAll('.uv-pop [data-dvm^="col:"]').length > 4 && !document.querySelector('.uv-pop select')));
  await p.click('.uv-pop [data-dvm="grp:notify"]'); t('گروه‌بندی همان لحظه، منو باز می‌ماند', JSON.stringify(await heads()) !== JSON.stringify(h0) && await p.evaluate(() => !!document.querySelector('.uv-pop.in')));
  t('زیر «وضعیت ابلاغ»، مرحلهٔ رسیدگی مثل قبل', await p.evaluate(() => admSubOf('statement') === 'review' && !!document.querySelector('#admList-statement .dqg-s')));
  await p.click('.uv-pop [data-dvm="sub:none"]'); t('برداشتن دستهٔ دوم', await p.evaluate(() => admSubOf('statement') === 'none' && !document.querySelector('#admList-statement .dqg-s')));
  /* ستون: پنهان می‌شود و جایش به عنوان می‌رسد؛ اندازهٔ ردیف؛ هر دو برمی‌گردند */
  const col = () => p.evaluate(() => { const r = document.querySelector('#admList-statement .dql[data-afr] .dql-g'); return [r.querySelector('.c-am').offsetWidth, r.offsetHeight, r.querySelector('.dql-t').offsetWidth]; }), c0 = await col(); await p.click('.uv-pop [data-dvm="col:c-am"]'); const c1 = await col(); t('ستون پنهان شد و عنوان جا گرفت', c0[0] > 0 && c1[0] === 0 && c1[2] > c0[2], [c0, c1]); await p.click('.uv-pop [data-dvm="col:c-am"]'); t('ستون برگشت', JSON.stringify(await col()) === JSON.stringify(c0), await col());
  await p.click('.uv-pop [data-dvm="dens:s"]'); t('ردیف فشرده', (await col())[1] < c0[1]); await p.click('.uv-pop [data-dvm="dens:l"]'); t('ردیف باز', (await col())[1] > c0[1]); await p.click('.uv-pop [data-dvm="dens:m"]');
  await p.click('#adminView .uo-btn'); await p.click('.uo-pop [data-uos="amt"]'); const nums = () => p.evaluate(() => { const L = [...document.querySelectorAll('#admList-statement .dqg')][0]; return [...L.querySelectorAll('.dql[data-afr]')].slice(0, 6).map(r => dqlInfo('statement', admRowById(r.dataset.afr, 'statement')).amt); }), a = await nums(); t('ترتیب مبلغ، بزرگ اول', a.length > 1 && a.every((x, i) => !i || x <= a[i - 1]), a);
  await p.click('.uo-pop [data-uod="asc"]'); const c = await nums(); t('وارونه', c.length > 1 && c.every((x, i) => !i || x >= c[i - 1]), c);
  await p.click('#admViewBtn'); await p.click('.uv-pop [data-dvm="reset:1"]'); t('حالت اولیه', JSON.stringify(await heads()) === JSON.stringify(h0) && !(await p.$('.uv-pop [data-dvm="reset:1"]'))); await p.keyboard.press('Escape');
  /* دکمه‌های بالای پنل سند */
  const id = await p.evaluate(() => { document.querySelectorAll('#admList-statement .dqg:not(.open) > .dqg-h').forEach(h => h.click()); return document.querySelector('#admList-statement .dql[data-afr]').dataset.afr; }), X = '#admList-statement [data-afrbody="' + id + '"] '; await p.click('#admList-statement .dql[data-afr="' + id + '"] .dql-t'); await p.waitForSelector(X + '.dql-ac');
  t('آیکن و نام، بالای سند', await p.evaluate(x => { const P = document.querySelector(x + '.dql-p'), L = [...P.querySelectorAll('.dql-ac button')], top = P.getBoundingClientRect().top; return L.length >= 6 && L.every(b => b.querySelector('svg') && b.textContent.trim() && b.getBoundingClientRect().bottom < top + 90); }, X));
  await p.click(X + '.cm-open'); t('نظرات زیر همان نوار باز می‌شود', await until(p, x => { const c = document.querySelector(x + '.dql-ph > .cm-panel'); return c && !c.hidden && c.offsetHeight > 40; }, X)); await p.context().close();
  /* گوشی: لمس اول باز می‌کند، انتخاب می‌پرد و می‌بندد */
  p = await start({...devices['iPhone 13']}); await cat(p, 'minute'); t('گوشی: بالای صفحه پنهان', await until(p, () => document.getElementById('jpr').hidden)); /* عوض شدن دسته صفحه را یک بار بالا می‌آورد */ for(let i = 0; i < 8; i++){ await p.evaluate(() => scrollTo(0, 900)); await p.waitForTimeout(350); if(await p.evaluate(() => scrollY > 500)) break; } await until(p, () => scrollY > 500 && !document.getElementById('jpr').hidden && document.querySelectorAll('#jpr .on').length); await p.waitForTimeout(400); r = await at(p); await p.touchscreen.tap(r.x, r.y); t('گوشی: با لمس باز می‌شود', await wide(p));
  const y0 = await p.evaluate(() => scrollY); await p.locator('#jpr [data-jpr="9"]').tap(); t('گوشی: پرش و بسته شدن', await until(p, y => scrollY > y + 300, y0) && await thin(p));
  t('بی‌خطا', !E.length, E); console.log('edge: ' + ok + ' درست، ' + bad + ' خطا'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message.slice(0, 300)); process.exit(1); });
