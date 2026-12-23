/* مقایسهٔ دقیق استایل: در هر صحنه، روی «همان صفحهٔ زنده» CSS کهنه و تازه جابه‌جا می‌شود و مقدار نهایی همهٔ ویژگی‌ها برای هر
   عنصری که قاعده‌ای از آن عوض شده (و ::before و ::after آن) سنجیده می‌شود. چون DOM یکی است، زمان و داده نویز نمی‌سازد.
   برای بازآرایی CSS که نباید ظاهر را عوض کند:
   node tools/test/cssdiff.js کهنه.html تازه.html [desktop-light,desktop-dark,phone-light,phone-dark] [صحنه‌ها]   (هر دو src/index.html یک‌تکه) */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright'), { install } = require('./mock.js'), SCENES = require('./scenes.js');
const [, , A, B, MODES = 'desktop-light,desktop-dark,phone-light,phone-dark', ONLY = ''] = process.argv, ROOT = path.join(__dirname, '../..');
const styles = h => [...h.replace(/<script[\s>][\s\S]*?<\/script>/g, m => ' '.repeat(m.length)).matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/g)].map(m => m[1]);
const a = fs.readFileSync(A, 'utf8'), sa = styles(a), sb = styles(fs.readFileSync(B, 'utf8')); if(sa.length !== sb.length){ console.log('شمار بلوک‌های style یکی نیست'); process.exit(1); }
const T = {html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', woff2: 'font/woff2', png: 'image/png', svg: 'image/svg+xml'};
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]).slice(1), f = path.join(ROOT, u); if(u === 'a.html'){ r.writeHead(200, {'content-type': T.html}); return r.end(a); }
  if(f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile()){ r.writeHead(200, {'content-type': T[u.split('.').pop()] || 'application/octet-stream'}); return r.end(fs.readFileSync(f)); } r.writeHead(404); r.end(); });
const SETUP = ([sa, sb]) => { const els = [...document.querySelectorAll('style')], pick = sa.map(t => els.find(e => e.textContent === t || e.textContent.trim() === t.trim())); if(pick.some(x => !x)) throw new Error('بلوک style در صفحه پیدا نشد');
  const mk = L => L.map((t, i) => { const e = document.createElement('style'); e.textContent = t; e.media = 'not all'; pick[i].after(e); return e; }), OA = mk(sa), OB = mk(sb); pick.forEach(e => e.remove());
  const stop = document.createElement('style'); stop.textContent = '*,*::before,*::after{transition:none!important;animation-play-state:paused!important}'; document.head.appendChild(stop);
  const use = k => { OA.forEach(e => { e.media = k ? 'not all' : 'all'; }); OB.forEach(e => { e.media = k ? 'all' : 'not all'; }); }; use(0);
  /* سلکتورهایی که متن قاعده‌شان فرق کرده */
  const list = L => { const m = new Map(); const go = (R, c) => { for(const r of R){ if(r.selectorText !== undefined){ const k = c + '|' + r.selectorText; m.set(k, (m.get(k) || '') + '\n' + r.style.cssText); if(r.cssRules && r.cssRules.length) go(r.cssRules, k); } else if(r.cssRules && !/keyframes/i.test(r.constructor.name)) go(r.cssRules, c + '|' + r.cssText.split('{')[0]); } }; L.forEach(e => go(e.sheet.cssRules, '')); return m; };
  const raw = L => { const m = new Map(); const go = R => { for(const r of R){ if(r.selectorText !== undefined){ const k = r.selectorText + '{' + r.style.cssText; m.set(k, (m.get(k) || 0) + 1); } if(r.cssRules && !/keyframes/i.test(r.constructor.name)) go(r.cssRules); } }; L.forEach(e => go(e.sheet.cssRules)); return m; };
  const x = raw(OA), y = raw(OB), S = new Set(); [[x, y], [y, x]].forEach(([p, q]) => p.forEach((n, k) => { if(q.get(k) !== n) S.add(k.slice(0, k.indexOf('{'))); }));
  const clean = s => s.replace(/::?(before|after|first-line|first-letter|placeholder|marker|selection|backdrop|-webkit-[\w-]+|view-transition[\w-]*(\([^)]*\))?)/g, '').replace(/:(hover|active|focus-visible|focus-within|focus)(?![\w-])/g, '').replace(/([ >+~,(]|^)(?=[,)]|$)/g, '$1*');
  const SEL = [...S].map(clean).filter(s => { try{ document.querySelector(s); return true; }catch(e){ return false; } });
  const PROPS = [...getComputedStyle(document.body)].filter(p => !/^(transition|animation)/.test(p));
  const cover = new Set(); window.__cover = cover;
  window.__cmp = () => { const E = new Set(); SEL.forEach(s => { const L = document.querySelectorAll(s); if(L.length) cover.add(s); let n = 0; for(const e of L){ if(++n > 25) break; E.add(e); } }); const LS = [...E].slice(0, 1500);
    const snap = () => LS.map(e => [null, '::before', '::after'].map(q => { const c = getComputedStyle(e, q); if(q && c.content === 'none') return null; return PROPS.map(p => c.getPropertyValue(p)); }));
    use(0); const p = snap(); use(1); const q = snap(); use(0); const r = snap(), bad = [];
    LS.forEach((e, i) => p[i].forEach((v, k) => { const w = q[i][k], z = r[i][k]; if(!v && !w) return; if(!v || !w){ if(!!v === !!z) bad.push(e.className + ' شبه‌عنصر'); return; } PROPS.forEach((n, j) => { if(v[j] !== w[j] && z && v[j] === z[j]) bad.push(e.tagName + '#' + e.id + '.' + (e.getAttribute('class') || '') + ['', '::before', '::after'][k] + ' ' + n + ': ' + v[j].slice(0, 80) + ' → ' + w[j].slice(0, 80)); }); }));
    return {n: LS.length, bad}; }; return {sel: SEL.length, all: S.size}; };
(async () => { await new Promise(z => srv.listen(0, z)); const U = 'http://localhost:' + srv.address().port + '/a.html', b = await chromium.launch(), L = SCENES.filter(x => !ONLY || ONLY.split(',').includes(x[0])); let bad = 0, n = 0; const cov = new Set(); let tot = 0;
  await Promise.all(MODES.split(',').map(async M => { const [dev, th] = M.split('-'), c = await b.newContext(dev === 'phone' ? devices['iPhone 13'] : {viewport: {width: 1440, height: 900}}), p = await c.newPage(); await install(p);
    await p.addInitScript(() => { localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1'); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; });
    await p.goto(U); await p.waitForTimeout(6000); await p.evaluate(t => { document.documentElement.dataset.theme = t; }, th); const s = await p.evaluate(SETUP, [sa, sb]); tot = s.sel;
    for(const [name, go] of L){ await p.evaluate(go).catch(() => {}); await p.waitForTimeout(700); const r = await p.evaluate(() => window.__cmp()); n += r.n; if(r.bad.length){ bad += r.bad.length; console.log('≠ ' + M + ' ' + name + ': ' + r.bad.length); [...new Set(r.bad)].slice(0, 4).forEach(x => console.log('    ' + x)); }
      await p.keyboard.press('Escape').catch(() => {}); }
    (await p.evaluate(() => [...window.__cover])).forEach(x => cov.add(x)); }));
  console.log('cssdiff: ' + n + ' عنصر، ' + cov.size + ' از ' + tot + ' سلکتورِ عوض‌شده در صحنه‌ها دیده شد، ' + bad + ' تفاوت'); await b.close(); srv.close(); process.exit(bad || !tot ? 1 : 0); })();
