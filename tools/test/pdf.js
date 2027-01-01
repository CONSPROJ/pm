/* آزمون PDF گوشی: «چاپ / PDF» گزارش، برگهٔ پیش‌نمایش را باز کند، فایل واقعاً ساخته شود، دکمهٔ ذخیره پیدا باشد و نشان‌ها رنگ خودشان را داشته باشند.
   استفاده: node tools/test/pdf.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium, devices } = require('playwright'), M = require('./mocksrvPersist.js'), fs = require('fs');
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ADM = 'آقای کاوه رستمی'; process.env.WHO = ADM;
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0; const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } };
  const one = async kind => { const c = await b.newContext({...devices['iPhone 13'], acceptDownloads: true}), p = await c.newPage(); p.on('pageerror', e => ok(kind + ': خطای صفحه: ' + e.message, false)); await M.install(p);
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1'); Object.defineProperty(navigator, 'canShare', {value: undefined});
      const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; }, ADM);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot'), null, {timeout: 25000});
    await p.evaluate(k => { switchTab('view'); document.querySelector('#viewKindCaps [data-kind="' + k + '"]').click(); document.getElementById('loadBtn').click(); }, kind); await p.waitForTimeout(1800);
    await p.evaluate(() => document.getElementById('vbPrint').click());
    const done = await p.waitForFunction(() => { const s = document.querySelector('#iosPr .ipr-st'), t = s ? s.textContent : ''; return /آماده است|نشد/.test(t) && t; }, null, {timeout: 60000}).then(h => h.jsonValue(), () => 'بی‌پاسخ');
    ok(kind + ': فایل ساخته شد (' + String(done).slice(0, 80) + ')', /آماده است/.test(done)); if(!/آماده است/.test(done)) return c.close();
    ok(kind + ': دکمهٔ ذخیره دیده می‌شود', await p.locator('[data-iprs]').isVisible());
    ok(kind + ': نشان‌ها با شکل و رنگ خود به فایل رسیده‌اند', await p.evaluate(() => { const d = document.querySelector('#iosPr iframe').contentDocument, L = Array.from(d.querySelectorAll('svg.i2')); return L.length > 2 && !L.some(s => s.querySelector('use')) && L.filter(s => s.checkVisibility()).every(s => s.innerHTML && [s.getAttribute('fill'), s.getAttribute('stroke')].some(x => /^rgba?\(/.test(x)) && !/currentColor/.test(s.getAttribute('fill') + s.getAttribute('stroke'))); }));
    const [f] = await Promise.all([p.waitForEvent('download'), p.locator('[data-iprs]').tap()]); const B = fs.readFileSync(await f.path());
    ok(kind + ': فایل PDF سالم است', B.slice(0, 5).toString() === '%PDF-' && B.length > 60000); await c.close(); };
  /* اینترنت کند گوشی: گزارش اول هنوز در راه است و گزارش دیگری لمس می‌شود؛ همان دومی باز شود و رسیدنِ دیرِ اولی عوضش نکند */
  const slow = async () => { const c = await b.newContext(devices['iPhone 13']), p = await c.newPage(); p.on('pageerror', e => ok('کند: خطای صفحه: ' + e.message, false)); await M.install(p);
    let free, hold = null, got = 0; await p.route(/rest\/v1\/(rpc\/(bundle|day)|reports)/, async r => { if(hold){ got++; await hold; } await r.fallback(); });
    /* آیفون گاهی کلیکِ پس از لمس را نمی‌فرستد: __eat همان را می‌سازد؛ __n شمار بازشدن هر کارت است */
    await p.addInitScript(() => { window.__n = 0; window.addEventListener('click', e => { if(e.isTrusted && window.__eat){ e.stopImmediatePropagation(); e.preventDefault(); } }, true); document.addEventListener('click', e => { if(e.target.closest && e.target.closest('.lnd [data-lndview]')) window.__n++; }, true); });
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
      const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, ADM);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot'), null, {timeout: 25000}); await p.waitForTimeout(1500);
    const tab = () => p.evaluate(() => document.getElementById('tabView').click()), show = async k => { await p.waitForSelector('#panelView .lnd .hph-b'); await p.evaluate(k => hubPick('rep', HUB.o.rep.G.find(g => g.k !== 'pin' && g.L.some(x => x.at.includes('"' + k + '"'))).k), k); }, open = async k => { await show(k); await p.waitForSelector('#panelView .lnd [data-lndview="' + k + '"]'); await p.waitForTimeout(300); await p.evaluate(k => document.querySelector('#panelView .lnd [data-lndview="' + k + '"]').click(), k); };
    const pc = () => p.evaluate(() => /^\s*کنترل پروژه/.test(document.getElementById('reportView').innerText));
    /* دادهٔ همان روز نباید از قبل در حافظه مانده باشد؛ وگرنه گزارش اول بی‌درخواست باز می‌شود و «در راه» بودنش سنجیده نمی‌شود */
    hold = new Promise(r => { free = r; }); await tab(); await p.evaluate(() => clearNetCache()); await open('daily'); for(let i = 0; i < 50 && !(got > 0 && await p.evaluate(() => loadBtn.disabled)); i++) await p.waitForTimeout(100); ok('کند: گزارش اول در راه است', got > 0 && await p.evaluate(() => loadBtn.disabled));
    await tab(); await open('pc'); ok('کند: گزارش دوم همان لحظه باز شد', await p.waitForFunction(() => /^\s*کنترل پروژه/.test(document.getElementById('reportView').innerText), null, {timeout: 8000}).then(() => true, () => false));
    free(); hold = null; await p.waitForTimeout(2500); ok('کند: گزارش اول دیر رسید و جای دومی ننشست', await pc()); ok('کند: دکمهٔ گزارش روشن است', await p.evaluate(() => !loadBtn.disabled));
    for(const eat of [false, true]){ await p.evaluate(() => { window.__eat = false; }); await tab(); await p.waitForTimeout(500); await p.evaluate(e => { window.__eat = e; window.__n = 0; }, eat); await show('daily'); await p.waitForTimeout(600); /* لمس بلافاصله پس از اسکرول، لمسِ ردیف حساب نمی‌شود (tap.js)؛ مثل آدم، اول می‌ایستد */ const L = p.locator('#panelView .lnd .hph-c.on .hub-l').nth(eat ? 1 : 0); await L.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await L.tap();
      await p.waitForTimeout(1300); ok('لمس کارت گزارش' + (eat ? '، وقتی مرورگر کلیک را نفرستد' : '') + ': یک بار و درست باز شد', await p.evaluate(() => !document.getElementById('panelView').classList.contains('lnd-on') && window.__n === 1)); }
    await c.close(); };
  await Promise.all([one('daily'), one('hr'), slow()]);
  await b.close(); console.log('pdf: ' + n + ' بررسی، ' + bad + ' ایراد'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message.split('\n')[0]); process.exit(1); });
