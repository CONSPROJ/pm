/* سربرگ بخش‌های داخلی (js/ui/page-head.js) در رایانه و تبلت: هر بخش میز کار، هر دستهٔ اسناد و هر گزارش دقیقاً یک سربرگ دارد، درست زیر نوار بالا،
   هم‌قد بقیه و بی‌هم‌پوشانی؛ «بازگشت»، ستاره، ثبت تازه، فیلتر اسناد و خانوادهٔ بخش‌ها کار می‌کنند؛ گوشی قالب خودش را دارد.
   استفاده: node tools/test/head.js http://localhost:PORT/index.html [desk|docs|acts|wide]   خروج غیرصفر = خراب */
const { chromium } = require('playwright'); const M = require('./mocksrvPersist.js');
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ONLY = process.argv[3] || '', ADM = 'آقای کاوه رستمی';
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0; const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } };
  const open = async size => { process.env.WHO = ADM; delete process.env.NONADMIN; const p = await (await b.newContext({viewport: size || {width: 1440, height: 900}})).newPage(); p.setDefaultTimeout(12000);
    p.on('pageerror', e => ok('خطای صفحه: ' + e.message, false)); await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, ADM);
    await p.goto(URL_); await p.waitForFunction(() => window.regOpen && window.__listsSrv && listNames().length > 3 && !document.getElementById('pmBoot'), null, {timeout: 40000}); return p; };
  const until = async (p, f, a) => p.waitForFunction(f, a, {timeout: 9000}).then(() => true, () => false);
  const go = (p, k) => p.evaluate(k => { frGo(k); }, k);
  /* ایراد سربرگ باز همین لحظه؛ رشتهٔ خالی یعنی سالم */
  const look = t => { const H = [...document.querySelectorAll('.hub-in .hub-h, .pg-bh')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
    if(H.length !== 1) return 'تعداد سربرگ ' + H.length; const h = H[0], R = [], g = (h.querySelector('.hub-bg') || h).getBoundingClientRect(), tt = (h.querySelector('h2, b') || {}).textContent || '', top = document.getElementById('frTop'), fr = top && top.offsetHeight ? top.getBoundingClientRect() : null;
    if(t && tt.trim() !== t) return 'نام «' + tt.trim() + '» به‌جای «' + t + '»'; if(fr && Math.abs(g.top - fr.bottom) > 1) R.push('فاصله از نوار بالا ' + Math.round(g.top - fr.bottom)); if(g.height < 70 || g.height > 90) R.push('قد ' + Math.round(g.height));
    if(fr && g.left > 1) R.push('تا لبه نرسیده'); if(!h.querySelector('.hub-ic svg')) R.push('بی‌نشان'); if(!h.querySelector('.hub-bk, .as-back')) R.push('بی‌بازگشت');
    const K = [...h.children].filter(e => !e.matches('.hub-bg, .hub-sp') && e.offsetWidth).map(e => e.getBoundingClientRect()); K.forEach((a, i) => K.slice(i + 1).forEach(c => { if(Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1) R.push('هم‌پوشانی'); }));
    const s = document.getElementById('frSide'), lim = s && s.offsetWidth ? s.getBoundingClientRect().left : innerWidth; if(K.some(a => a.left < 0 || a.right > lim + 1)) R.push('بیرون‌زدگی'); if(document.documentElement.scrollWidth > innerWidth + 1) R.push('لغزش افقی'); return R.join('، '); };
  const good = async (p, name, t) => { const v = await until(p, '(' + look + ')(' + JSON.stringify(t || '') + ') === ""'); ok(name + (v ? '' : ': ' + await p.evaluate(look, t || '')), v); };
  const desk = async () => { const p = await open(), L = await p.evaluate(() => WS_MODS.filter(x => x.k !== 'team' && wsOk(x)).map(x => [x.k, x.t])); ok('بخش‌های میز کار آمد', L.length > 20);
    for(const [k, t] of L){ await go(p, 'w:' + k); await good(p, 'میز کار، ' + t, ['rc', 'apv', 'la', 'org', 'mnt', 'mdr', 'iss', 'tmp', 'pln', 'kpi', 'wkr', 'sp', 'ctr'].includes(k) ? '' : t); } await p.context().close(); };
  const docs = async () => { const p = await open(); await p.click('#tabAdmin'); await p.waitForFunction(() => adminLoaded);
    for(const [k, t] of await p.evaluate(() => [...document.querySelectorAll('#frTop .fr-t[data-fr^="a:"]')].map(x => [x.dataset.fr, x.textContent.trim()]))){ await go(p, k); await good(p, 'اسناد، ' + t); ok('اسناد، ' + t + ': دسته‌ها زیر سربرگ تکرار نشد', await until(p, () => { const c = document.getElementById('admCats'); return !c || !c.offsetHeight; })); }
    for(const k of await p.evaluate(() => [...document.querySelectorAll('#viewKindCaps [data-kind]')].filter(b => !b.hidden).map(b => b.dataset.kind))){ await go(p, 'v:' + k); await good(p, 'گزارش ' + k); } await p.context().close(); };
  const acts = async () => { const p = await open();
    await go(p, 'w:wrk'); await good(p, 'کارگران'); await p.click('#wsBar .hub-bk'); ok('بازگشت به میز کار', await until(p, () => document.querySelector('#wsList .hub') && !document.querySelector('#wsBar .hub-in')));
    await go(p, 'w:hse'); await good(p, 'HSE'); const s0 = await p.evaluate(() => window.starHas('w', 'hse')); await p.click('#wsBar .hub-sst'); ok('ستاره عوض شد و همان لحظه دیده شد', await until(p, s => window.starHas('w', 'hse') !== s && document.querySelector('#wsBar .hub-sst').classList.contains('on') !== s, !!s0)); await p.click('#wsBar .hub-sst');
    await p.click('#wsBar [data-xlhub]'); ok('اکسل باز شد', await until(p, () => !!document.querySelector('.xlh'))); await p.keyboard.press('Escape'); await until(p, () => !document.querySelector('.xlh'));
    await p.click('#wsBar [data-ws-add]'); ok('ثبت تازه فرم را باز کرد', await until(p, () => [...document.querySelectorAll('.frm, .nf.open, .modal-bg .frm')].some(e => e.offsetHeight > 100)));
    const q = await open(); await go(q, 'w:mc'); await good(q, 'ماشین‌آلات'); await q.click('#wsBar .hub-sg [data-wsfam="mnt"]'); await good(q, 'تعمیرات'); ok('خانواده در سربرگ پنجره', await q.evaluate(() => !!document.querySelector('.pg-bh .hub-sg .on[data-wsfam="mnt"]'))); await q.click('.pg-bh [data-wsfam="mc"]'); await good(q, 'برگشت به ماشین‌آلات', 'ماشین‌آلات');
    for(const [k, h] of [['apv', 'کارتابل تأیید'], ['leave', 'مرخصی'], ['ib', 'مکاتبات']]){ await go(q, 'w:' + k); await good(q, h); await q.click('.pg-bh .as-back'); ok(h + ': بازگشت بست', await until(q, () => !document.querySelector('.pg-band:not([hidden])') && !document.querySelector('.pg-bh'))); }
    await go(q, 'w:crew'); await good(q, 'گزارش روزانه', 'گزارش روزانه'); await q.click('#wrBar .hub-bk'); ok('گزارش روزانه: بازگشت به میز کار', await until(q, () => !!document.querySelector('#wsList .hub') && document.getElementById('panelWrite').hidden));
    await q.click('#tabAdmin'); await q.waitForFunction(() => adminLoaded); await go(q, 'a:statement'); await good(q, 'صورت وضعیت'); await q.click('#adminView .hub-sg button >> nth=0'); ok('فیلتر اسناد روشن شد', await until(q, () => !!document.querySelector('#adminView .hub-sg .on[aria-pressed="true"]'))); await q.click('#adminView .hub-sg button.on'); ok('فیلتر اسناد برداشته شد', await until(q, () => !document.querySelector('#adminView .hub-sg .on')));
    await q.click('#adminView .hub-bk'); ok('بازگشت به همهٔ اسناد', await until(q, () => !!document.querySelector('#panelAdmin .hub:not(.hub-in)'))); await go(q, 'v:hr'); await good(q, 'نیروی انسانی'); await q.click('#panelView .hub-bk'); ok('بازگشت به همهٔ گزارش‌ها', await until(q, () => !!document.querySelector('#panelView .hub:not(.hub-in)')));
    await p.context().close(); await q.context().close(); };
  const wide = async () => { const p = await open(); await p.click('#tabAdmin'); await p.waitForFunction(() => adminLoaded);
    for(const W of [1920, 1180, 1100, 800, 660]){ await p.setViewportSize({width: W, height: 900}); for(const k of ['w:wrk', 'w:mc', 'w:apv', 'w:mnt', 'w:crew', 'a:statement', 'v:hr']){ await go(p, k); await good(p, k + ' در پهنای ' + W); } }
    await p.evaluate(() => window.fxPageClose()); await p.setViewportSize({width: 390, height: 800}); await go(p, 'w:wrk'); ok('گوشی قالب خودش را دارد', await until(p, () => !!document.querySelector('#wsBar .wmh') && !document.querySelector('.hub-in, .pg-bh'))); await p.setViewportSize({width: 1440, height: 900}); await good(p, 'و دوباره قالب رایانه', 'حضور کارگران'); await p.context().close(); };
  const T = {desk, docs, acts, wide}, K = ONLY ? [ONLY] : Object.keys(T); await Promise.all([0, 1].map(async i => { for(let j = i; j < K.length; j += 2) await T[K[j]](); }));
  await b.close(); console.log('head: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
