/* قاعده‌های کاربرپذیری (docs/UX-PLAN.md) روی صفحه‌های اصلی؛ دسکتاپ و گوشی؛ مدیر و کاربر عادی.
   استفاده: node tools/test/uxrules.js URL [--base] [--gate] [--json out.json]
     --base: نتیجه در tools/test/uxrules-base.json نوشته می‌شود (خط پایه)
     --gate: اگر شمار هر قاعده در هر صحنه از خط پایه بیشتر شود، خروج با خطا (پسرفت) */
const { chromium, devices } = require('playwright'); const { install } = require('./mock.js');
const fs = require('fs'), path = require('path');
const URL = process.argv[2] || 'http://localhost:8799/index.html';
const BASE = path.join(__dirname, 'uxrules-base.json');
const A = process.argv.slice(3);

const SCENES0 = [
  ['home', () => switchTab('home')],
  ['docs0', () => { document.getElementById('tabAdmin').click(); }],
  ['rep0', () => { document.getElementById('tabView').click(); }],
  ['docs', () => { switchTab('admin'); admSetCat('statement'); }],
  ['contract', () => { switchTab('admin'); admSetCat('contract'); }],
  ['letter', () => { switchTab('admin'); admSetCat('letter'); }],
  ['mnt', () => { switchTab('tasks'); wsSet('mnt'); }],
  ['gl', () => { switchTab('tasks'); wsSet('gl'); }],
  ['reports', () => { switchTab('view'); const x = document.getElementById('loadBtn'); x && x.click(); }],
  ['desk', () => { switchTab('tasks'); wsSet(''); }],
  ['tasks', () => { switchTab('tasks'); wsSet('tasks'); }],
  ['wrk', () => { switchTab('tasks'); wsSet('wrk'); }],
  ['att', () => { switchTab('tasks'); wsSet('att'); }],
  ['hse', () => { switchTab('tasks'); wsSet('hse'); }],
  ['wh', () => { switchTab('tasks'); wsSet('wh'); }],
  ['qc', () => { switchTab('tasks'); wsSet('qc'); }],
  ['ctr', () => { switchTab('tasks'); wsSet('ctr'); }],
  ['prc', () => { switchTab('tasks'); wsSet('prc'); }],
  ['mc', () => { switchTab('tasks'); wsSet('mc'); }],
  ['co', () => { switchTab('tasks'); wsSet('co'); }],
  ['cod', () => frGo('w:cod')],
];
const SCENES = process.env.UXS ? SCENES0.filter(x => process.env.UXS.split(',').includes(x[0])) : SCENES0;
const USERS = [['admin', 'آقای کاوه رستمی', false], ['user', 'آقای بهرام نیک‌پور', true]];

function audit(){
  const vis = el => { if(!el.getClientRects().length) return false; for(let e = el; e && e !== document.documentElement; e = e.parentElement){ const c = getComputedStyle(e); if(c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .05) return false; } const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const norm = t => String(t || '').replace(/[\s‌]+/g, ' ').replace(/[+＋]/g, '').trim();
  /* ریشهٔ صفحه: پنجرهٔ باز بالایی، وگرنه محتوای اصلی (بی ستون کناری و سربرگ سراسری) */
  const modal = Array.from(document.querySelectorAll('.modal-bg:not([hidden]), .fx-bg')).filter(vis).pop();
  const root = modal || document.querySelector('main') || document.body;
  const out = {}, ex = {}; const add = (k, s) => { out[k] = (out[k] || 0) + 1; (ex[k] = ex[k] || []).length < 4 && ex[k].push(String(s).slice(0, 70)); };
  const inChrome = el => !modal && el.closest('#tabBar, .fr, .sb-nav, #nbSide, .app-header, header.top, #topBar, .hdr, .bnav, #bottomNav');
  const btns = Array.from(root.querySelectorAll('button, a[role="button"], [role="tab"]')).filter(b => vis(b) && !inChrome(b));
  /* R1: «اکسل» یا یک دکمهٔ ثبت با همان برچسب دو بار در یک صفحه (بیرون از ردیف‌های فهرست) */
  const solo = btns.filter(b => !b.closest('tr, li, .dql, .dql-x, [data-id], .ws-li, .h3-r, .hl-it, .tk-r, .kt-card, .ws-bl, .rv, .ws-fam, .wrow'));
  const seen = {}; solo.forEach(b => { const t = norm(b.innerText); if(t.length < 3 || t.length > 40) return; if(/^(اکسل|ثبت|گزارش|درخواست|رسید|افزودن|ثبت گزارش)/.test(t)) (seen[t] = seen[t] || []).push(b); });
  Object.keys(seen).forEach(t => { if(seen[t].length > 1) add('R1', t + ' ×' + seen[t].length); });
  /* R2: زبانهٔ «… تازه» */
  btns.forEach(b => { const t = norm(b.innerText); const tabby = b.getAttribute('role') === 'tab' || Array.from(b.attributes).some(a => /^data-[a-z0-9]*tab$/.test(a.name)) || /(^|\s|-)(tab|tabs|seg|kcap)(\s|-|$)|tab-|-tab/.test((b.className || '') + ' ' + ((b.parentElement && b.parentElement.className) || ''));
    if(tabby && /تازه$/.test(t)) add('R2', t); });
  /* R4: چیپ فیلتر صفر و پررنگ */
  btns.forEach(b => { const t = norm(b.innerText); if(/^همه/.test(t) || t.length > 30 || b.classList.contains('on') || b.getAttribute('aria-selected') === 'true') return; /* چیپ انتخاب‌شده کم‌رنگ نمی‌شود */ const m = /(^|\s)[۰0](\s|$)/.test(t) && /[آ-ی]/.test(t);
    if(!m || !/chip|pill|cap|fl|flt|tag|seg|qf|kcap/.test(String(b.className) + ' ' + String(b.parentElement && b.parentElement.className))) return;
    if(+getComputedStyle(b).opacity >= .7) add('R4', t); });
  /* R5: تناقض «همه‌چیز مرتب است» با «عقب از موعد» > ۰ */
  const txt = root.innerText || '';
  if(/همه‌چیز مرتب است/.test(txt)){ const lates = Array.from(root.querySelectorAll('*')).filter(e => e.children.length < 6 && /عقب از موعد/.test(e.textContent) && /[۱-۹1-9]/.test(e.textContent) && vis(e)); if(lates.length) add('R5', 'مرتب + عقب از موعد'); }
  /* R6: پیام خالی بی راهنما و بی دکمه */
  Array.from(root.querySelectorAll('.empty, [class*="empty"], [class$="-emp"], [class*="-emp "], [class$="-none"], [class*="-none "], .td4-ok')).filter(e => vis(e) && !/(rv|tn|pt|ty|lv|st|k)-(emp|none)/.test(e.className)).forEach(e => { if(e.closest('.empty') && e.closest('.empty') !== e) return;
    const t = norm(e.innerText); if(!t || t.length > 200) return; if(e.querySelector('button, a')) return; if(t.split(/[.؛،]/).filter(s => s.trim().length > 6).length >= 2 || t.length >= 28) return; add('R6', t + ' [' + String(e.className).slice(0, 30) + ']'); });
  /* R7: متن بریده بی title */
  Array.from(root.querySelectorAll('b, span, small, a, button, div, td')).forEach(e => { if(e.children.length > 2) return; const c = getComputedStyle(e); if(c.textOverflow !== 'ellipsis' || e.scrollWidth <= e.clientWidth + 1) return; if(!vis(e)) return;
    if(e.closest('[title]') || e.getAttribute('aria-label')) return; add('R7', e.textContent.trim()); });
  /* R8: «٪» پیش از عدد */
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while((n = tw.nextNode())){ if(/٪\s*[۰-۹0-9]/.test(n.nodeValue) && n.parentElement && vis(n.parentElement)) add('R8', n.nodeValue.trim()); }
  /* R9 (۸۶۱، docs/WORKBENCH_UNIFY.md): قالب واحد بخش‌های میز کار — قطعه‌های قدیمیِ جدا نباشند و ترتیب «شاخص ← نوار فرمان ← فیلتر» به‌هم نخورد */
  Array.from(document.querySelectorAll('#panelTasks [id$="Area"]:not([hidden])')).filter(vis).forEach(ar => {
    Array.from(ar.querySelectorAll('.hs2-k, .hs2-tb, .hsl-f, .hs2-none, .prl-bar, .prl-f, .ax-tabs')).filter(vis).forEach(e => add('R9', ar.id + ' قطعهٔ قدیمی ' + String(e.className).split(' ')[0]));
    const rank = e => e.classList.contains('smy') ? 0 : e.classList.contains('wh-bar') ? 1 : 2;
    const parents = new Set(Array.from(ar.querySelectorAll('.smy, .wh-bar, .arc-chips')).filter(vis).map(e => e.parentElement));
    parents.forEach(pa => { const L = Array.from(pa.children).filter(e => vis(e) && e.matches('.smy, .wh-bar, .arc-chips')).map(rank);
      for(let i = 1; i < L.length; i++) if(L[i] < L[i - 1]){ add('R9', ar.id + ' ترتیب شاخص/نوار فرمان/فیلتر'); break; } });
  });
  /* R10 (۸۶۲، docs/WORKBENCH_UNIFY.md — قواعد یونیورسال): سربرگ رنگی همیشه بالای زبانه‌ها/دسته‌ها؛ سوییچ هم‌خانواده داخل سربرگ؛
     روی گوشی نوار شاخص‌ها یک خط کوتاه است */
  const av = document.getElementById('adminView');
  if(av && av.classList.contains('dvh-on') && vis(av)){ const h = av.querySelector(':scope > .hub-bar'), c = av.querySelector(':scope > #admCats');
    if(h && c && vis(c) && (h.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_PRECEDING)) add('R10', 'دستهٔ اسناد بالای سربرگ'); }
  Array.from(document.querySelectorAll('.jpr-src')).filter(vis).forEach(e => add('R10', 'فهرست بخش‌ها بیرون از لبهٔ صفحه: ' + e.id));
  Array.from(document.querySelectorAll('#wsBar > .ws-fam')).filter(vis).forEach(() => add('R10', 'سوییچ هم‌خانواده بیرون از سربرگ'));
  if(innerWidth < 700) Array.from(document.querySelectorAll('.smy[data-ui="stats"]:not(.mix)')).filter(vis).forEach(e => { const hh = e.getBoundingClientRect().height; if(hh > 66) add('R10', 'نوار شاخص گوشی بلند ' + Math.round(hh) + 'px'); });
  /* R11 (۸۶۳، docs/FILTERS_UNIFY.md): کپسول فیلتر و «⋯» یکتا */
  const REG = '.fxq-seg, .wk-filters, .arc-chips, .aq-ch, .hsl-f, .prl-f, .rg-chips, .ltr-scs, .hr-chips, .mr-ff, .ulx-chips, .org-fl, .lf-flt, .gt-vw, .sp-scopes, .cr-sort';
  Array.from(document.querySelectorAll(REG)).filter(vis).forEach(r => { if(r.dataset.ui !== 'chips') add('R11', 'ردیف فیلتر بی‌برچسب ' + String(r.className).split(' ')[0]); });
  const H0 = []; Array.from(document.querySelectorAll('[data-ui="chips"] > button')).filter(vis).forEach(b => { const r = b.getBoundingClientRect(), c = getComputedStyle(b);
    H0.push(Math.round(r.height)); if(parseFloat(c.borderTopLeftRadius) < r.height / 2 - 1) add('R11', 'کپسول نیمه‌گرد ' + norm(b.innerText).slice(0, 20));
    const n = b.querySelector(':scope > [data-cn]'); if(n && getComputedStyle(n).order !== '9') add('R11', 'شمار پیش از نام ' + norm(b.innerText).slice(0, 20)); });
  if(new Set(H0).size > 1) add('R11', 'ارتفاع کپسول‌ها یکسان نیست ' + Array.from(new Set(H0)).join('/'));
  Array.from(document.querySelectorAll('details.tk-more')).filter(vis).forEach(() => add('R11', '«⋯» قدیمی فعالیت‌ها'));
  Array.from(document.querySelectorAll('.cb-more')).filter(vis).forEach(m => { if(m.parentElement && m.parentElement.querySelectorAll(':scope > .cb-more').length > 1) add('R11', 'دو «⋯» در یک نوار'); });
  /* R12 (۸۶۴): همهٔ فیلترهای فهرست داخل دکمهٔ یکتای «فیلتر»؛ یک دکمه در هر نوار؛ دکمهٔ پنل قدیمی کنارش دیده نشود */
  const UF = '.fxq-seg, .wk-filters, .arc-chips, .aq-ch, .hsl-f, .prl-f, .rg-chips, .ltr-scs, .hr-chips, .mr-ff, .ulx-chips, .org-fl, .lf-flt, .gt-vw';
  Array.from(document.querySelectorAll(UF)).filter(vis).forEach(r => { if(!r.closest('form, .fd-body, .lv-grid, .ib-form, .nf, .cb-pop')) add('R12', 'ردیف فیلتر بیرون از دکمهٔ فیلتر ' + String(r.className).split(' ')[0]); });
  Array.from(document.querySelectorAll('.uf-btn')).filter(vis).forEach(u => { const p = u.parentElement; if(p.querySelectorAll(':scope > .uf-btn').length > 1) add('R12', 'دو دکمهٔ فیلتر در یک نوار');
    });
  /* R16 (۱۰۰۰): هیچ کشوی خامی کنار فهرست نباشد؛ همه از پنجرهٔ یکتای فیلتر می‌آیند */
  Array.from(document.querySelectorAll('select[data-ui="flt"], .fdrawer:not(.sdrawer) select')).filter(vis).forEach(s => { if(!s.closest('.cb-pop, form')) add('R16', 'کشوی فیلتر بیرون از دکمهٔ فیلتر ' + (s.dataset.t || s.id)); });
  /* R14 (۸۶۶): فیلتر، نما و ⋯ هر نوار در یک گروه ابزار (.ut)؛ کاری که به ⋯ رفته (data-mx) دیده نشود؛ دو گروه هم‌ردیف کنار هم نباشد */
  Array.from(document.querySelectorAll('.uf-btn, .uo-btn, .uv-btn, .cb-more')).filter(vis).forEach(b => { if(!b.closest('.ut, .phh-a, .hub-a, .cb-pop')) add('R14', 'دکمهٔ ابزار بیرون از گروه ' + String(b.className).split(' ')[0]); });
  Array.from(document.querySelectorAll('[data-mx="1"]')).filter(vis).forEach(b => add('R14', 'کارِ ⋯ بیرون از ⋯ ' + norm(b.innerText || b.title).slice(0, 20)));
  /* R15 (۹۳۱): در صفحهٔ آغاز اسناد، گزارش‌ها و میز کار لوگوی هر ردیف کنار نامش است، نه بالای آن (هم‌نام شدن دو کلاس یک بار این را شکست) */
  Array.from(document.querySelectorAll('.hub-ro, .hph-b, .hub-sc .hub-l')).filter(vis).forEach(r => { const i = r.querySelector('svg, .ki'), b = r.querySelector('b'); if(!i || !b || !vis(b)) return; const x = i.getBoundingClientRect(), y = b.getBoundingClientRect();
    if(x.bottom < y.top - 6 || x.right > y.left && x.left < y.right) add('R15', norm(b.innerText)); });
  /* R16 (۹۳۳): کاشی آمار ممنوع؛ سه قاب یا بیشتر کنار هم که در هر کدام فقط یک عدد درشت و یک برچسب کوتاه است. جایش sumBar است */
  Array.from(root.querySelectorAll('div, section, ul')).forEach(pa => { if(pa.children.length < 3 || pa.closest('.smy, table') || !vis(pa)) return;
    const K = Array.from(pa.children).filter(vis), T = K.filter(k => { const t = norm(k.innerText); if(!t || t.length > 60) return false;
      const b = Array.from(k.querySelectorAll('b, strong')).find(x => /^[۰-۹0-9.,٫٬٪/\s]+$/.test(x.textContent) && parseFloat(getComputedStyle(x).fontSize) >= 16); if(!b || norm(b.innerText) === t) return false;
      const c = getComputedStyle(k); return parseFloat(c.borderTopLeftRadius) >= 6 && (!/^rgba\(.*, 0\)$|^transparent$/.test(c.backgroundColor) || c.backgroundImage !== 'none' || parseFloat(c.borderTopWidth) > 0 || c.boxShadow !== 'none'); });
    if(T.length >= 3 && T.length >= K.length - 1) add('R16', String(pa.className).split(' ')[0] + ': ' + norm(T[0].innerText)); });
  Array.from(document.querySelectorAll('.ut')).filter(vis).forEach(g => { const n = g.nextElementSibling; if(n && n.classList.contains('ut') && vis(n)) add('R14', 'دو گروه ابزار کنار هم'); });
  return {c: out, ex};
}

(async () => {
  const b = await chromium.launch(); const res = {}; const errs = [];
  let lim0 = {}; try{ lim0 = JSON.parse(fs.readFileSync(BASE, 'utf8')); }catch(e){}
  const over = (key, r) => Object.keys(r.c).some(k => r.c[k] > ((lim0[key] || {})[k] || 0));
  for(const [uk, who, non] of USERS){
    process.env.WHO = who; if(non) process.env.NONADMIN = '1'; else delete process.env.NONADMIN;
    await Promise.all(['desktop', 'phone'].map(async dev => {
      const ctx = await b.newContext(dev === 'phone' ? devices['iPhone 13'] : {viewport: {width: 1440, height: 900}});
      const p = await ctx.newPage(); p.on('pageerror', e => errs.push(uk + '/' + dev + ': ' + e.message)); await install(p);
      await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
        const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ if(String(k).indexOf('siteLogM.tour.v1:') === 0) return '1'; return g.call(this, k); }; }, who);
      await p.goto(URL); await p.waitForTimeout(6500);
      for(const [n, f] of SCENES){
        try{ await p.evaluate(f); }catch(e){ continue; }
        await p.waitForTimeout(1400);
        let r = await p.evaluate(audit); const key = uk + '/' + dev + '/' + n;
        /* صفحهٔ در حال بار شدن (متن «در حال…»، نوارهایی که هنوز یکی نشده‌اند) تخلف نیست؛ تا ۸ ثانیه فرصت آرام گرفتن دارد. تخلف ماندگار می‌ماند */
        for(let i = 0; i < 16 && over(key, r); i++){ await p.waitForTimeout(500); r = await p.evaluate(audit); }
        res[key] = r;
        await p.evaluate(() => { document.querySelectorAll('.modal-bg:not([hidden])').forEach(m => { if(m.id) m.hidden = true; }); document.querySelectorAll('.fx-bg').forEach(x => x.remove()); });
      }
      await ctx.close();
    }));
  }
  await b.close();
  const tot = {}; Object.values(res).forEach(r => Object.keys(r.c).forEach(k => tot[k] = (tot[k] || 0) + r.c[k]));
  console.log('uxrules total', JSON.stringify(tot), errs.length ? 'errors ' + errs.length : '');
  Object.keys(res).forEach(k => { const r = res[k]; if(Object.keys(r.c).length) console.log('  ' + k, JSON.stringify(r.c), JSON.stringify(r.ex)); });
  const ji = A.indexOf('--json'); if(ji !== -1) fs.writeFileSync(A[ji + 1], JSON.stringify(res, null, 1));
  if(A.includes('--base')){ const o = {}; Object.keys(res).forEach(k => { if(Object.keys(res[k].c).length) o[k] = res[k].c; }); fs.writeFileSync(BASE, JSON.stringify(o, null, 1) + '\n'); console.log('base written'); }
  if(A.includes('--gate')){ let base = {}; try{ base = JSON.parse(fs.readFileSync(BASE, 'utf8')); }catch(e){}
    const bad = []; Object.keys(res).forEach(k => Object.keys(res[k].c).forEach(r => { const lim = (base[k] || {})[r] || 0; if(res[k].c[r] > lim) bad.push(k + ' ' + r + ': ' + res[k].c[r] + ' > ' + lim + ' ' + JSON.stringify(res[k].ex[r])); }));
    if(bad.length){ console.log('uxrules: FAIL (پسرفت)'); bad.forEach(x => console.log('  ✗ ' + x)); process.exit(1); } else console.log('uxrules: ok'); }
})();
