/* آیا تغییر CSS چیزی را روی صفحه عوض می‌کند؟ روی همان DOM، بلوک‌های <style> نسخهٔ قبل و بعد جابه‌جا می‌شوند و جا، اندازه و
   استایل محاسبه‌شدهٔ همهٔ عنصرهای دیده‌شده (با ::before و ::after) در هر صحنه مقایسه می‌شود.
   node tools/test/cssdiff.js http://localhost:PORT/src/index.html قبل.html [desktop|phone] [light|dark] [نام صحنه] */
const fs = require('fs'), { chromium, devices } = require('playwright'), { install } = require('./mock.js'), SCENES = require('./scenes.js');
const [, , URL, BEFORE, DEV = 'desktop', THEME = 'light', ONLY] = process.argv;
const styles = h => [...h.replace(/<script[^>]*>[\s\S]*?<\/script>/g, '').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]);
(async () => {
  const b = await chromium.launch(), o = DEV === 'phone' ? {...devices['iPhone 13']} : {viewport: {width: 1440, height: 900}};
  const p = await (await b.newContext({...o, colorScheme: THEME})).newPage(); await install(p);
  await p.addInitScript(() => { localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
    const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; });
  await p.goto(URL); await p.waitForTimeout(6000);
  const after = styles(await (await p.request.get(URL)).text()), before = styles(fs.readFileSync(BEFORE, 'utf8'));
  if(after.length !== before.length) throw new Error('شمار بلوک‌های style یکی نیست');
  let bad = 0, seen = 0;
  for(const [name, go] of SCENES.filter(x => !ONLY || x[0] === ONLY)){
    try{ await p.evaluate(go); }catch(e){ console.log(name, 'باز نشد', e.message.slice(0, 80)); }
    await p.waitForTimeout(1300);
    const r = await p.evaluate(([A, B]) => {
      const own = [...document.querySelectorAll('style')].filter(s => A.includes(s.textContent) || B.includes(s.textContent) || s.__i !== undefined);
      own.forEach((s, i) => { if(s.__i === undefined) s.__i = i; });
      const els = [...document.querySelectorAll('body, body *')].filter(e => e.getClientRects().length).slice(0, 2500);
      const set = X => { own.forEach(s => { if(s.textContent !== X[s.__i]) s.textContent = X[s.__i]; }); document.body.offsetWidth;
        document.getAnimations().forEach(a => { try{ a.effect.getComputedTiming().iterations === Infinity ? (a.pause(), a.currentTime = 0) : a.finish(); }catch(e){} }); };
      const snap = () => els.map(e => { const q = e.getBoundingClientRect(); return ['', '::before', '::after'].map(ps => { const c = getComputedStyle(e, ps || null); if(ps && c.content === 'none') return '';
        return ['display','position','color','backgroundColor','backgroundImage','borderTopColor','borderTopWidth','borderBottomWidth','borderLeftWidth','borderRightWidth','borderTopLeftRadius','boxShadow','fontSize','fontWeight','lineHeight','letterSpacing','textAlign','textOverflow','whiteSpace','padding','margin','gap','flex','gridTemplateColumns','width','height','minHeight','maxWidth','overflowX','overflowY','opacity','visibility','zIndex','transform','filter','fill','stroke','cursor','outlineStyle','transitionProperty','transitionDuration','animationName','pointerEvents','content'].map(k => c[k]).join('|'); }).join('§') + [q.x, q.y, q.width, q.height].map(v => v.toFixed(1)); });
      set(A); const a1 = snap(); set(B); const b1 = snap(); set(A); const a2 = snap(); set(B);
      const d = []; let noisy = 0; els.forEach((e, i) => { if(a1[i] !== a2[i]) noisy++; else if(a1[i] !== b1[i]) d.push((e.id ? '#' + e.id : '') + '.' + String(e.className.baseVal ?? e.className).slice(0, 60)); });
      return {own: own.length, n: els.length, noisy, d: d.slice(0, 5), dn: d.length};
    }, [before, after]);
    seen += r.n; bad += r.dn; if(r.own !== after.length) console.log(name, 'هشدار: بلوک‌ها', r.own); if(r.dn || r.noisy) console.log(name, r.n, 'عنصر، تفاوت', r.dn, 'ناپایدار', r.noisy, r.d.join(' '));
  }
  console.log(DEV, THEME, 'صحنه', ONLY || SCENES.length, 'عنصر', seen, 'تفاوت', bad); await b.close(); process.exit(bad ? 1 : 0);
})();
