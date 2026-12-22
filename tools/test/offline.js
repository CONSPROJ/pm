/* آزمون فایل‌های جدا (assets/) و سرویس‌ورکر با سرور محلی خودش: آفلاین، رسیدن نسخهٔ تازه، نسخهٔ بایگانی، و دانلود ناقص.
   استفاده: node tools/test/offline.js   (index.html ساخته‌شده لازم است؛ هیچ فایلی در مخزن نوشته نمی‌شود) */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), T = {html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', woff2: 'font/woff2', png: 'image/png', txt: 'text/plain'};
const H1 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), B1 = /name="pm-build" content="(\d+)"/.exec(H1)[1], B2 = String(+B1 + 1);
const JS1 = (/<script src="(assets\/app-[^"]+)"/.exec(H1) || [])[1]; if(!JS1){ console.error('index.html فایل جدا ندارد'); process.exit(1); }
const JS2 = JS1.replace(/[0-9a-f]{12}\.js$/, 'aaaaaaaaaaaa.js'), H2 = H1.split(JS1).join(JS2).replace(B1, B2);
let ver = 1, down = false, brk = null; const hits = {};
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]).replace(/^\//, '') || 'index.html'; hits[u] = (hits[u] || 0) + 1;
  if(down){ q.socket.destroy(); return; } if(brk === u){ r.writeHead(503); r.end(); return; }
  const send = (b, e) => { r.writeHead(200, {'content-type': T[e] || 'application/octet-stream', 'cache-control': 'no-store'}); r.end(b); };
  if(u === 'index.html') return send(ver === 1 ? H1 : H2, 'html'); if(u === 'build.txt') return send(ver === 1 ? B1 : B2, 'txt');
  if(u === 'v/' + B1 + '.html') return send(H1, 'html');
  const f = path.join(ROOT, u === JS2 ? JS1 : u); if(!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); r.end(); return; }
  send(fs.readFileSync(f), path.extname(f).slice(1)); });
(async () => {
  await new Promise(z => srv.listen(0, z)); const U = 'http://localhost:' + srv.address().port + '/'; let bad = 0;
  const ok = (v, m) => { console.log((v ? '✓ ' : '✗ ') + m); if(!v) bad++; };
  const b = await chromium.launch();
  const ctx = async () => { const c = await b.newContext({viewport: {width: 1280, height: 800}}); await c.route(/supabase\.co|open-meteo|googleapis|gstatic/, r => r.abort()); return c; };
  const go = async (p, u) => { try{ await p.goto(u || U, {waitUntil: 'domcontentloaded', timeout: 40000}); }catch(e){ return 'باز نشد'; }
    return p.evaluate(() => ({app: typeof window.switchTab === 'function', build: (document.querySelector('meta[name="pm-build"]') || {}).content, css: getComputedStyle(document.documentElement).getPropertyValue('--card').trim() !== '' || document.styleSheets.length > 5, fail: !!document.getElementById('pmAF'), arch: window.__pmArch, err: /سامانه باز نشد/.test(document.body.innerText)})).catch(e => 'خطا ' + e.message); };
  const cached = p => p.evaluate(async () => { const o = {}; for(const k of await caches.keys()) o[k] = (await (await caches.open(k)).keys()).map(r => r.url.replace(location.origin + '/', '')); return o; });
  const till = async (f, ms) => { const e = Date.now() + (ms || 20000); while(Date.now() < e){ if(await f()) return true; await new Promise(z => setTimeout(z, 200)); } return false; };
  const A = o => o['pm-asset-v1'] || [];
  async function sw(){ const c = await ctx(), p = await c.newPage(); await go(p);
    await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js', {scope: './'}); await navigator.serviceWorker.ready; });
    await p.waitForFunction(() => navigator.serviceWorker.controller); await go(p);
    ok(await till(async () => { const o = await cached(p); return A(o).length === 3 && (o['pm-page-v3'] || []).length === 2; }), 'صفحه با هر سه فایلش در حافظهٔ دستگاه نشست');
    const n = hits[JS1]; let r = await go(p); ok(r.app && hits[JS1] === n, 'باز شدن بعدی: برنامه از حافظه، بی دانلود دوباره');
    down = true; r = await go(p); ok(r.app && r.css && r.build === B1, 'بی‌اینترنت: برنامه کامل باز شد'); down = false;
    /* نسخهٔ تازه‌ای که یک فایلش نمی‌رسد نباید جای نسخهٔ سالم را بگیرد */
    ver = 2; brk = JS2; await go(p); await p.waitForTimeout(2500); down = true; r = await go(p); ok(r.app && r.build === B1, 'نسخهٔ تازهٔ ناقص جای نسخهٔ سالم حافظه را نگرفت'); down = false; brk = null;
    r = await go(p); ok(r.app && r.build === B2, 'نسخهٔ تازه همان بار اول باز شد');
    ok(await till(async () => { const L = A(await cached(p)); return L.includes(JS2); }), 'فایل نسخهٔ تازه در حافظه نشست');
    down = true; r = await go(p); ok(r.app && r.build === B2, 'بی‌اینترنت: نسخهٔ تازه باز شد'); down = false;
    await go(p, U + '?v=' + B2); ok(await till(async () => !A(await cached(p)).includes(JS1)), 'فایل نسخهٔ کهنه از حافظه پاک شد'); await c.close(); }
  async function plain(){ const c = await ctx(), p = await c.newPage(); await p.addInitScript(b => localStorage.setItem('siteLogM.pin', b), B1);
    const r = await go(p, U + 'v/' + B1 + '.html'); ok(r.app && r.css && r.arch === B1, 'نسخهٔ بایگانی‌شده (v/) با فایل‌هایش باز شد'); await c.close(); }
  await plain();
  { const c = await ctx(), p = await c.newPage(); brk = JS1; await go(p); ok(await till(() => p.evaluate(() => !!document.getElementById('pmAF')).catch(() => false)), 'فایل برنامه نرسید: پیام روشن با دکمه، نه صفحهٔ خراب');
    brk = null; await p.click('#pmAF button'); ok(await till(() => p.evaluate(() => typeof window.switchTab === 'function').catch(() => false)), '«تلاش دوباره» سایت را باز کرد'); await c.close(); }
  await sw();
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
