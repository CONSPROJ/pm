/* هر پنجره و کارت با ضربدر، زدن بیرون کادر، Escape و «برگشت» مرورگر بسته می‌شود و صفحه پس از آن زنده است.
   node close.js URL            یک صحنه برای هر پنجره (SC)
   LIST=1 node close.js URL     فهرست پنجرهٔ هر صحنه (برای تازه کردن SC)
   SHOT=پوشه  عکس هر پنجره پیش از بستن (LOOK=1 فقط عکس)
   UXS=a,b  فقط همین صحنه‌ها · DEV=desktop|phone فقط همین دستگاه */
const {chromium, devices} = require('playwright'), {install} = require('./mock.js'), SCENES = require('./scenes.js');
const URL = process.argv[2] || 'http://localhost:8825/index.html', LIST = !!process.env.LIST;
const SC = 'ctr-card machine-card task-card doc-card doc-contract row-flow flow-big flow-edit flow-send issue-new forecast ac-ov ac-wcal ac-font ac-rules ac-ptyc ac-srv settings errs maint my-access projects pj-new2 progress-cell member-add team-people ctc-names ctc-gdocs ctc-new reg-mdr issues worker-card floor-card unit-card owner-mine reg-tmp-form meeting'.split(' ');
/* پنجره‌هایی که صحنهٔ تصویری ندارند */
const DOC = k => '(() => { const x = adminAll.find(x => x.kind === "' + k + '"); return String(x.id || pick(x.row, AD.id)); })()';
[['w-person', 'openProfile(listNames().find(n => n !== activeUserName()))'], ['w-me', 'openProfile(activeUserName())'], ['w-chat', 'openMessages()'], ['w-notif', "document.getElementById('notifModal').hidden = false"],
  ['w-rej', `(x => rjAsk(x.kind, x.row, 'رد پیمانکار'))(adminAll.find(x => x.kind === 'statement'))`], ['w-hand', `(x => hoAsk(x.kind, x.row, []))(adminAll.find(x => x.kind === 'statement'))`], ['w-path', "rfOpen('statement', " + DOC('statement') + ')'],
  ['w-hist', "docHistOpen('statement', " + DOC('statement') + ", 'صورت وضعیت')"], ['w-chart', 'ogDeskOpen()'], ['w-ahead', 'laOpen()'], ['w-reports', 'rcOpen()'], ['w-excel', "xlOpen('statement')"], ['w-code', 'ltrTplOpen()'], ['w-db', 'dbxOpen()'], ['w-digest', "showDigestModal('۲ مورد نیازمند پیگیری', '<p>نمونه</p>')"],
  ['w-nudge', "openNudge('', 'statement', " + DOC('statement') + ", 'صورت وضعیت')"], ['w-file', "fvOpen([{full: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', url: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', ext: 'jpg', name: 'نمونه.jpg'}], 0, 'نمونه')"], ['w-filedoc', "(x => fvOpen(attachList(pick(x.row, AD.link)), 0, 'سند'))(adminAll.find(x => x.kind === 'statement' && attachList(pick(x.row, AD.link)).length))"], ['w-task', 'openTaskEdit(String(pick(tasksAll.find(r => !r.__adm), T.id)))'],
  ['w-confirm', "askConfirm('حذف ردیف', 'این ردیف حذف شود؟', 'حذف')"], ['w-text', "askText('یادداشت', '')"]].forEach(([n, js]) => SCENES.push([n, 'void (' + js + ')'])) ;
if(!process.env.UXS) SC.push(...SCENES.filter(s => /^w-/.test(s[0])).map(s => s[0]));
const only = process.env.UXS ? process.env.UXS.split(',') : LIST ? null : SC, ALL = SCENES.filter(s => !only || only.includes(s[0]));
let bad = 0, n = 0; const seen = new Map(), PARTS = LIST ? 2 : +(process.env.PARTS || 2);
/* پنجرهٔ رویی و دکمه‌های بستنش */
const TOP = () => { const vis = e => !e.hidden && e.getClientRects().length && e.checkVisibility({opacityProperty: true, visibilityProperty: true}), z = e => +getComputedStyle(e).zIndex || 0;
  const W = [...document.querySelectorAll('body > .modal-bg, body > .fv-bg, body > .s3s-bg, body > #acM, body > #dbxModal')].filter(vis).sort((a, b) => z(a) - z(b) || (a.compareDocumentPosition(b) & 4 ? -1 : 1)), w = W[W.length - 1]; if(!w) return null;
  const hit = b => { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return {x, y, w: Math.round(r.width), h: Math.round(r.height), ok: !!h && (b === h || b.contains(h) || h.contains(b) && h.closest('button') === b)}; };
  const B = [...w.querySelectorAll('button, [role="button"]')].filter(b => vis(b) && !b.closest('.frm-f, .chip, li, td, .fc, .cm-main:has(#cmDash:not([hidden])) .cm-ch') && (/^(بستن|بازگشت|برگشت|بخش‌ها)/.test((b.getAttribute('aria-label') || b.textContent).replace(/^[\s‹›]+/, '').trim()) || /^[✕×✖]$/.test(b.textContent.trim())));
  const isX = b => !b.matches('.as-back, .ov-back') && !/بازگشت|برگشت|بخش‌ها/.test((b.getAttribute('aria-label') || '') + b.textContent), isF = b => !!b.closest('footer, .modal-foot, [class*="foot"], [class*="-f"]') && b.textContent.trim().length > 1;
  const c = w.firstElementChild ? w.firstElementChild.getBoundingClientRect() : null, page = w.matches('.fx-page, .pg-mode, #acM, .dbx');
  let out = null; if(!page && c) for(const [x, y] of [[innerWidth / 2, c.top / 2], [c.left / 2, innerHeight / 2], [(c.right + innerWidth) / 2, innerHeight / 2], [6, 6]]) if(document.elementFromPoint(x, y) === w){ out = {x, y}; break; }
  const top = c ? Math.max(0, c.top) + 90 : 90, hd = b => b.getBoundingClientRect().top < top;
  return {id: w.id || w.className, tx: (w.innerText || '').replace(/\s+/g, ' ').slice(0, 400), n: W.length, page, x: B.filter(b => isX(b) && !isF(b) && hd(b)).map(hit), back: B.filter(b => !isX(b) && hd(b)).map(hit), foot: B.filter(b => isX(b) && isF(b)).length + [...w.querySelectorAll('.mc-acts button')].filter(b => /^(انصراف|بعداً|باشه)$/.test(b.textContent.trim())).length, out}; };
const CLEAN = () => { document.querySelectorAll('.shr-toast, .combo-pop, .jcal').forEach(x => x.remove()); ['ctProfModal', 'acM'].forEach(i => { const e = document.getElementById(i); if(e) Element.prototype.remove.call(e); }); document.documentElement.classList.remove('ac-open'); document.body.classList.remove('ctp-open', 'ctc-open', 'fv-open'); document.querySelectorAll('body > .modal-bg, body > .fv-bg, body > .s3s-bg, #dbxModal').forEach(m => { m.hidden = true; }); };
(async () => {
  const b = await chromium.launch();
  await Promise.all(['desktop', 'phone'].filter(d => !process.env.DEV || process.env.DEV === d).flatMap(d => Array.from({length: PARTS}, (_, i) => [d, i])).map(async ([dev, part]) => {
    const ctx = await b.newContext(dev === 'phone' ? devices['iPhone 13'] : {viewport: {width: 1440, height: 900}}), p = await ctx.newPage(); await install(p);
    p.on('pageerror', e => { bad++; console.log('✕ ' + dev + ' خطای برنامه: ' + e.message.slice(0, 200)); });
    await p.addInitScript(() => { if(window !== top) return; localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; });
    await p.goto(URL); await p.waitForFunction(() => typeof window.switchTab === 'function' && window.__listsSrv && !document.getElementById('pmBoot') && tasksAll.filter(r => !r.__adm).length > 6, null, {timeout: 30000}); await p.waitForTimeout(1500);
    const top = () => p.evaluate(TOP), wait = async (f, ms) => { const t0 = Date.now(); for(;;){ const r = await f(); if(r || Date.now() - t0 > ms) return r; await p.waitForTimeout(80); } };
    const open = async S => { await p.evaluate(CLEAN); await p.waitForTimeout(350); try{ await p.evaluate(S[1]); }catch(e){ return null; } if(!await wait(top, 2500)) return null; let a = '', w = null; for(let i = 0; i < (LIST ? 2 : 8); i++){ await p.waitForTimeout(260); w = await top(); const k = JSON.stringify(w); if(k === a) break; a = k; } return w; };
    for(const S of ALL.filter((_, i) => i % PARTS === part)){ const w = await open(S), nm = dev + ' ' + S[0];
      if(LIST){ const k = dev + ' ' + (w ? w.id + (w.page ? ' صفحه' : '') + ' ✕' + w.x.length + ' ‹' + w.back.length : '—'); if(!seen.has(k)) console.log(k + ': ' + S[0]); seen.set(k, 1); continue; }
      if(process.env.SHOT) await p.screenshot({path: process.env.SHOT + '/' + dev + '-' + S[0] + '.png'});
      if(process.env.LOOK) continue;
      const no = (t, x) => { bad++; console.log('✕ ' + nm + ' [' + (w && w.id) + '] ' + t + (x ? ': ' + JSON.stringify(x) : '')); };
      n++; if(!w){ no('باز نشد'); continue; }
      if(w.x.length + w.back.length + w.foot < 1) no('دکمهٔ بستن ندارد'); if(w.x.length > 1) no('بیش از یک ضربدر', w.x); if(w.back.length > 1) no('بیش از یک بازگشت', w.back); if(w.page && w.x.length && !/^(acM|dbxModal)$/.test(w.id)) no('صفحهٔ کامل ضربدر دارد', w.x);
      for(const q of w.x.concat(w.back)){ if(!q.ok) no('چیزی روی دکمهٔ بستن است', q); if(Math.min(q.w, q.h) < 30) no('دکمهٔ بستن کوچک است', q); }
      const HOW = [['ضربدر', w.x[0]], ['بازگشت', w.back[0]], ['بیرون کادر', w.out], ['Escape', !w.page && dev === 'desktop' && 'esc'], ['برگشت مرورگر', 'back']].filter(h => h[1]);
      for(const [t, h] of HOW){ let a = t === HOW[0][0] ? w : await open(S); if(!a){ no(t + ': دوباره باز نشد'); continue; } const at = a => t === 'ضربدر' ? a.x[0] : t === 'بازگشت' ? a.back[0] : t === 'بیرون کادر' ? a.out : h; if(!at(a)) a = await wait(async () => { const c = await top(); return c && at(c) && c; }, 2500) || a; const g = at(a); if(!g){ no(t + ': دکمه‌اش نیست'); continue; }
        if(h === 'esc') await p.keyboard.press('Escape'); else if(h === 'back') await p.evaluate(() => { history.back(); }); else if(dev === 'phone') await p.touchscreen.tap(g.x, g.y); else await p.mouse.click(g.x, g.y);
        const shut = await wait(async () => { const c = await top(); return !c || c.n < a.n || c.id !== a.id || /ب.*گشت/.test(t) && c.tx !== a.tx; }, 2500); if(!shut){ no(t + ' نمی‌بندد'); continue; }
        await p.waitForTimeout(300); const z = await p.evaluate(() => { const h = document.elementFromPoint(innerWidth / 2, innerHeight / 2), m = h && h.closest('.modal-bg, .fv-bg, .s3s-bg, #acM, .dbx'); /* پنجره‌ای که hidden دارد ولی هنوز روی صفحه است همهٔ کلیک‌ها را می‌گیرد و صفحه «قفل» می‌شود */ const ghost = [...document.querySelectorAll('body > .modal-bg[hidden], body > .fv-bg[hidden], body > .s3s-bg[hidden]')].filter(e => e.getClientRects().length && getComputedStyle(e).pointerEvents !== 'none').map(e => e.id || e.className); return {cover: m && m.hidden ? m.id : ghost.join(), cls: document.querySelector('body > .modal-bg:not([hidden]), body > .fv-bg:not([hidden])') ? '' : document.body.className.split(' ').filter(c => /^(ctp|ctc|fv)-open$/.test(c)).join(' '), ov: document.body.style.overflow, dead: getComputedStyle(document.body).pointerEvents === 'none', nav: !!document.querySelector('#panelHome, .panel:not([hidden])')}; });
        if(z.cover || z.cls || z.ov || z.dead || !z.nav) no(t + ': پس از بستن چیزی جا مانده', z); } }
    await ctx.close(); }));
  if(!LIST) console.log('close: ' + n + ' پنجره، ' + bad + ' خطا');
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
