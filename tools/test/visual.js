/* مقایسهٔ تصویری: هر صحنه در نسخهٔ منتشرشدهٔ فعلی (آخرین کامیت، از v/) و نسخهٔ تازه (index.html) هم‌زمان عکس گرفته و پیکسل‌به‌پیکسل سنجیده می‌شود.
   عکس مبنا در مخزن نگه داشته نمی‌شود؛ مبنا همان چیزی است که کاربران الان می‌بینند.
   node tools/test/visual.js [پوشهٔ خروجی] [desktop-light,desktop-dark,phone-light,phone-dark] [صحنه‌ها]
   TRY=1 وقتی تغییر ظاهر عمدی است و فقط عکس‌ها لازم است (سریع‌تر) · REF=فایل.html مبنای دیگر · NEW=فایل.html نسخهٔ دیگر. خروج ۱ = تفاوت دیده شد (عکس قبل/بعد/تفاوت در پوشهٔ خروجی). */
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const { chromium, devices } = require('playwright'), { install } = require('./mock.js'), SCENES = require('./scenes.js');
const ROOT = path.join(__dirname, '../..'), [, , OUT = '/tmp/pm-visual', MODES = 'desktop-light,desktop-dark,phone-light,phone-dark', ONLY = ''] = process.argv, TOL = +(process.env.TOL || 8);
const git = f => execSync('git show HEAD:' + f, {cwd: ROOT, maxBuffer: 1 << 26});
const PAGES = {'ref.html': process.env.REF ? fs.readFileSync(process.env.REF) : git('index.html'), 'new.html': fs.readFileSync(process.env.NEW || path.join(ROOT, 'index.html'))};
const T = {html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', woff2: 'font/woff2', png: 'image/png', svg: 'image/svg+xml'};
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]).slice(1); let b = PAGES[u];
  if(!b){ const f = path.join(ROOT, u); if(f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile()) b = fs.readFileSync(f); else if(/^assets\/[\w.-]+$/.test(u)) try{ b = git(u); }catch(e){} }
  if(!b){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': T[u.split('.').pop()] || 'application/octet-stream'}); r.end(b); });
/* پیکسل‌هایی که یک کانالشان بیش از TOL (پیش‌فرض ۸) فرق دارد؛ خروجی: شمار، قاب تفاوت و عکس نشان‌دار */
const DIFF = async ([a, b, tol]) => { const im = s => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = 'data:image/png;base64,' + s; }); const [A, B] = await Promise.all([im(a), im(b)]);
  const w = Math.max(A.width, B.width), h = Math.max(A.height, B.height), px = i => { const c = new OffscreenCanvas(w, h), x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(i, 0, 0); return x.getImageData(0, 0, w, h); };
  const p = px(A), q = px(B); let n = 0, x0 = w, y0 = h, x1 = 0, y1 = 0; const o = new ImageData(w, h);
  for(let i = 0; i < p.data.length; i += 4){ const d = Math.max(Math.abs(p.data[i] - q.data[i]), Math.abs(p.data[i + 1] - q.data[i + 1]), Math.abs(p.data[i + 2] - q.data[i + 2]));
    const g = 200 + (q.data[i] >> 3); o.data[i] = o.data[i + 1] = o.data[i + 2] = g; o.data[i + 3] = 255;
    if(d > tol){ n++; const k = i >> 2, x = k % w, y = (k / w) | 0; if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; o.data[i] = 230; o.data[i + 1] = o.data[i + 2] = 0; } }
  if(!n) return {n}; const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(o, 0, 0); return {n, box: [x0, y0, x1 - x0 + 1, y1 - y0 + 1], png: c.toDataURL('image/png').split(',')[1]}; };
(async () => {
  await new Promise(z => srv.listen(0, z)); const U = 'http://localhost:' + srv.address().port + '/'; fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); let bad = 0, seen = 0; const L = SCENES.filter(x => !ONLY || ONLY.split(',').includes(x[0]));
  const lab = await (await b.newContext()).newPage();
  async function mode(M){ const [dev, th] = M.split('-');
    const pages = await Promise.all(['ref', 'new'].map(async v => { const c = await b.newContext(Object.assign({}, dev === 'phone' ? devices['iPhone 13'] : {viewport: {width: 1440, height: 900}}, {colorScheme: th, deviceScaleFactor: 1, reducedMotion: 'reduce'}));
      const p = await c.newPage(); await install(p);
      await p.addInitScript(() => { localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
        const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); };
        let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
      await p.goto(U + v + '.html'); return p; }));
    await pages[0].waitForTimeout(6500); await Promise.all(pages.map(p => p.evaluate(t => { document.documentElement.dataset.theme = t; }, th)));
    const shot = p => p.screenshot({animations: 'disabled', caret: 'hide'});
    /* چیزهای گذرا که زمانشان به رسیدن داده بند است: پیام کوتاه و شمارنده‌های سربرگ */
    const clean = p => p.evaluate(() => { document.querySelectorAll('.shr-toast, .toast, .pm-toast, #toast, [class*="toast"], #a2hsModal').forEach(x => { x.style.setProperty('display', 'none', 'important'); }); ['bellCount', 'deckCount'].forEach(i => { const n = document.getElementById(i); if(n) n.style.setProperty('display', 'none', 'important'); }); });
    for(const [name, go] of L){ /* دکمهٔ «بازگشت» پنجره فقط تا ۲٫۵ ثانیه پس از آخرین کلیک در پنجرهٔ قبلی می‌آید (core/history.js)؛ بی این مکث به سرعت اجرا بند می‌شد */
      if(name === 'deck') await pages[0].waitForTimeout(2600);
      await Promise.all(pages.map(p => p.evaluate(go).catch(() => {}))); await pages[0].waitForTimeout(1600);
      await Promise.all(pages.map(clean));
      let r, A, B; for(let i = 0; i < +(process.env.TRY || 4); i++){ [A, B] = await Promise.all(pages.map(shot)); if(A.equals(B)){ r = {n: 0}; break; }
        r = await lab.evaluate(DIFF, [A.toString('base64'), B.toString('base64'), TOL]); if(r.n <= 3){ r.n = 0; break; } /* تا ۳ پیکسل: لرزش لبهٔ حروف */ await pages[0].waitForTimeout(900); await Promise.all(pages.map(clean)); }
      seen++; if(r.n){ bad++; const f = path.join(OUT, M + '-' + name); fs.writeFileSync(f + '-1.png', A); fs.writeFileSync(f + '-2.png', B); fs.writeFileSync(f + '-diff.png', Buffer.from(r.png, 'base64')); console.log('≠ ' + M + ' ' + name + ': ' + r.n + ' پیکسل، قاب ' + r.box.join('،')); }
      await Promise.all(pages.map(p => p.evaluate(() => { document.querySelectorAll('.modal-bg:not([hidden])').forEach(m => { m.hidden = true; }); window.scrollTo(0, 0); }))); }
    await Promise.all(pages.map(p => p.context().close())); }
  const Q = MODES.split(','); await Promise.all([0, 1].map(async () => { while(Q.length) await mode(Q.shift()); }));
  console.log('visual: ' + seen + ' صحنه، ' + bad + ' متفاوت' + (bad ? ' ← ' + OUT : '')); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
