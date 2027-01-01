/* آزمون رفتار: ثبت، ویرایش و حذف واقعی از روی خود فرم‌ها، با سرور ساختگیِ ماندگار (mocksrvPersist.js).
   برای هر نوع: فرم پر و ثبت می‌شود ← ردیف در «سرور» ← صفحه از نو باز می‌شود ← ویرایش ← ردیف عوض شده و کناری‌ها نه ← حذف ← رفته.
   استفاده: node tools/test/crud.js http://localhost:PORT/index.html [نوع‌ها با ویرگول]   خروج غیرصفر = خراب */
const { chromium } = require('playwright'); const { install, tables, T0 } = require('./mocksrvPersist.js');
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ONLY = (process.argv[3] || '').split(',').filter(Boolean);
const TBL = {contract: 'contracts', statement: 'statements', letter: 'letters', minute: 'minutes', design: 'designs', task: 'tasks', hse: 'nudges', report: 'activities'};
/* خانه‌هایی که پر می‌شوند؛ __ جای نشانهٔ یکتای همین اجراست */
const FORM = {
  contract: {'.a-cTitle': '__', '.a-cNo': 'C-9771', '.a-cParty': 'تأسیسات نوین', '.a-cAmount': '125000000'},
  statement: {'.a-sName': '__', '.a-sParty': 'تأسیسات نوین', '.a-sNo': '77', '.a-sAmount': '64000000'},
  letter: {'.a-lSubject': '__', '.a-lNo': 'آ-۹۹-۱', '.a-lParty': 'تأسیسات نوین'},
  minute: {'.a-mSubject': '__', '.a-mBand': 'بند __', '.a-mBandOwner': 'آقای آرش صدری'},
  design: {'.a-dTitle': '__'},
  task: {'.te-title': '__', '.te-m1': 'آقای آرش صدری'},
  hse: {'.hs-desc': '__', '.hs-cause': 'لغزندگی کف'},
  report: {'.rpf-crew .c-name': 'پیمانکار حسینی', '.rpf-crew .c-skill': 'بنایی', '.rpf-crew .c-ostad': '2', '.rpf-crew .c-shagerd': '3', '.rpf-crew .c-zone': 'طبقه ۵', '.rpf-crew .c-act': '__'}
};
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const kinds = Object.keys(TBL).filter(k => !ONLY.length || ONLY.includes(k));
  async function run(kind){
    const t = TBL[kind], tag = 'آزمون' + Array.from({length: 6}, () => 'بتجدرسمنکل'[Math.floor(Math.random() * 10)]).join(''), tag2 = tag + ' ویرایش', errs = [], steps = [];
    const p = await (await b.newContext({viewport: {width: 1440, height: 900}})).newPage();
    p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('dialog', d => d.accept(tag2).catch(() => {}));
    const S = await install(p);
    await p.addInitScript(() => { localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
      const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; });
    const until = async (f, a, ms) => { const e = Date.now() + (ms || 15000); for(;;){ const r = typeof f === 'function' && a === null ? f() : await p.evaluate(f, a).catch(() => false); if(r) return r; if(Date.now() > e) return false; await p.waitForTimeout(250); } };
    const srv = (f, ms) => until(f, null, ms);
    /* HSE کنار خود گزارش، اعلان همکاران را هم در همان جدول می‌سازد؛ فقط خود گزارش شمرده می‌شود */
    const rows = x => S.find(t, x).filter(r => kind !== 'hse' || r.kind === 'گزارش HSE');
    const need = (v, m) => { if(!v) throw new Error(m); return v; };
    const open = async () => { await p.goto(URL_); need(await until(() => typeof window.switchTab === 'function' && document.readyState === 'complete' && !document.querySelector('.splash:not([hidden])'), 0, 30000), 'صفحه بالا نیامد'); await p.waitForTimeout(4000); };
    const fill = (sel, v) => p.evaluate(([s, v]) => {
      /* فرم مرحله‌ای: مثل کاربر، اول مرحله‌ای که خانه در آن است زده می‌شود */
      const h = [...document.querySelectorAll('.frm')].filter(f => f.getClientRects().length).map(f => f.querySelector(s)).filter(Boolean).pop(), P = h && h.closest('.frm-p');
      if(P && !P.getClientRects().length) h.closest('.frm').querySelector('[data-frms="' + P.dataset.frmp + '"]').click();
      const i = [...document.querySelectorAll(s)].filter(x => x.getClientRects().length || x.matches('select, .c-zone')).pop(); if(!i) return false; i.focus(); i.value = v; i.dispatchEvent(new Event('input', {bubbles: true})); i.dispatchEvent(new Event('change', {bubbles: true})); return true; }, [sel, v]);
    const click = (sel, txt) => p.evaluate(([s, x]) => { const e = [...document.querySelectorAll(s)].filter(q => q.getClientRects().length && (!x || q.textContent.trim() === x)).pop(); if(e) e.click(); return !!e; }, [sel, txt || '']);
    const dialogs = () => p.evaluate(() => [...document.querySelectorAll('.modal-bg:not([hidden])')].filter(x => x.getClientRects().length).map(x => x.innerText.replace(/\s+/g, ' ').slice(0, 220)).join(' | '));
    /* پنجرهٔ پرسش را با دکمهٔ تأییدش جواب می‌دهد */
    const yes = async (re, ms) => until(r => { const m = [...document.querySelectorAll('.modal-bg:not([hidden])')].filter(x => x.getClientRects().length).pop(); const q = m && [...m.querySelectorAll('button')].find(x => new RegExp(r).test(x.textContent.trim())); if(q) q.click(); return !!q; }, re, ms || 5000);
    let day = ''; const goList = async id => { await p.evaluate(([k, day]) => { if(k === 'task'){ switchTab('tasks'); wsSet('tasks'); } else if(k === 'hse'){ switchTab('tasks'); wsSet('hse'); } else if(k === 'report'){ switchTab('write'); if(day) loadMine('', day); } else { switchTab('admin'); admSetCat(k); } }, [kind, day]); await p.waitForTimeout(2500); };
    try{
      /* ۱) ثبت */
      await open(); const n0 = tables[t].length;
      const first = Object.keys(FORM[kind])[0], seen = s => [...document.querySelectorAll(s)].some(x => x.getClientRects().length);
      const openForm = async () => { for(let i = 0; i < 4; i++){
        if(kind === 'report'){ await p.evaluate(() => switchTab('write')); await p.locator('#reportForm [data-frms="1"]:visible').click({timeout: 3000}).catch(() => {}); }   /* گزارش روزانه: مرحلهٔ پیمانکاران */
        else { await goList(); await p.evaluate(k => { const q = {hse: 'گزارش HSE'}[k]; if(k === 'task'){ const b = document.querySelector('#wsBar [data-tkadd]'); if(b) b.click(); return; }
          if(q){ const e = [...document.querySelectorAll('button')].find(x => x.offsetParent && x.textContent.trim() === q && !x.closest('#tabBar, .fr')); e && e.click(); }
          else { const x = document.createElement('button'); x.dataset.admquick = k; document.body.appendChild(x); x.click(); x.remove(); } }, kind); }
        if(await until(seen, first, 5000)){ await p.waitForTimeout(700); if(await p.evaluate(seen, first)) return; } }
        throw new Error('فرم باز نشد'); };
      await openForm();
      for(const [s, v] of Object.entries(FORM[kind])) need(await fill(s, v.replace('__', tag)), 'خانهٔ ' + s + ' در فرم نیست');
      if(process.env.SHOT) await p.screenshot({path: process.env.SHOT + '/crud-' + kind + '.png'});
      const SAVE = {task: '[data-tesave]', hse: '[data-hssave]', report: null}[kind] || '.frm-f [data-save="new"]:not([data-afnext])';
      /* سرور رد کند: چیزی ثبت نشود و فرم با نوشته‌ها بماند */
      const save = async () => { if(kind !== 'report') return need(await click(SAVE), 'دکمهٔ ثبت نیست');
        await p.evaluate(() => document.querySelector('#panelWrite form, form').requestSubmit());
        /* گزارش روزانه پیش از ثبت می‌پرسد: گزارش جدا، بازبینی، یادآوری کپی */
        const posts = () => S.log.filter(x => x.t === t && x.m === 'POST').length; for(let i = 0, n = posts(); i < 15 && posts() === n; i++) await yes('^(ثبت به‌عنوان گزارش جداگانه|ثبت بدون کپی|ثبت نهایی|ثبت گزارش|ثبت کن|ثبت|ادامه|بله.*)$', 900).then(() => p.waitForTimeout(300)); /* سایت تا ۰٫۸ ثانیه کلیک دوباره را نادیده می‌گیرد */ };
      S.fail(t); await p.evaluate(() => { window.__toasts = []; setInterval(() => { const x = document.querySelector('#shrToast.on'); const v = x && x.textContent; if(v && !window.__toasts.includes(v)) window.__toasts.push(v); }, 80); }); await save();
      need(await srv(() => S.log.some(x => x.t === t && x.m === 'POST')), 'ثبت به سرور نرسید؛ پیام: ' + (await dialogs()));
      let dl = ''; for(let i = 0; i < 40 && !/نشد|خطا|اجازه|دسترسی|ناموفق/.test(dl); i++){ await p.waitForTimeout(250); dl = await dialogs(); }
      if(rows(tag).length) errs.push('با رد سرور ردیف ساخته شد');
      if(!/نشد|خطا|اجازه|دسترسی|ناموفق/.test(dl)) errs.push('با رد سرور پیام خطا نیامد: ' + dl.slice(0, 120));
      { const ts = (await p.evaluate(() => window.__toasts)).filter(x => /ثبت شد|نشست/.test(x)); if(ts.length) errs.push('سرور رد کرد ولی کاربر دید: «' + ts[0].slice(0, 60) + '»'); }
      S.fail(null); await yes('^(باشه|بستن|متوجه شدم|بازگشت)$');
      if(await p.evaluate(([s, tg]) => ![...document.querySelectorAll(s)].some(x => x.value.includes(tg)), [Object.entries(FORM[kind]).find(x => x[1].includes('__'))[0], tag])) errs.push('با رد سرور نوشتهٔ کاربر از فرم پاک شد');
      else await save();
      steps.push('رد سرور');
      need(await srv(() => rows(tag).length), 'ثبت به سرور نرسید؛ پیام: ' + (await dialogs()));
      const made = rows(tag); if(made.length !== 1) errs.push('ثبت ' + made.length + ' ردیف ساخت (باید ۱)');
      const id = String(made[0].id); day = made[0].date_fa || ''; steps.push('ثبت'); if(process.env.V) console.log(kind, JSON.stringify(made[0]).slice(0, 700));
      await p.waitForTimeout(1500); if(tables[t].length !== n0 + 1 && kind !== 'hse') errs.push('شمار ردیف‌ها درست نیست');
      /* ۲) بازخوانی و ویرایش */
      const rest = () => JSON.stringify(tables[t].filter(r => String(r.id) !== id && (kind !== 'hse' || r.kind === 'گزارش HSE'))); const other = rest();
      await open(); await goList();
      const box = '[data-scope="' + (kind === 'report' ? 'mine' : 'admin') + '"][data-id="' + id + '"]';
      /* سند: دکمه‌های پنل زیر ردیف؛ گزارش: دکمهٔ خود کارت */
      const doc = kind !== 'report' && kind !== 'task' && kind !== 'hse', btn = w => doc ? '[data-afrbody="' + id + '"].open [data-dqlact="' + w + '"]' : box + ' [data-' + w + ']';
      const openCard = async () => { need(await until(([k, id, eb]) => { /* کارت فعالیت زیر گروه فرد پنهان است؛ همان دکمهٔ «ویرایش» کارت ساخته می‌شود. فرم با دادهٔ خوانده‌شده از سرور پر می‌شود، پس بازخوانی را هم می‌سنجد */
        if(k === 'task'){ if(!document.querySelector('[data-tkedit="' + id + '"]')){ const x = document.createElement('button'); x.dataset.tkedit = id; document.body.appendChild(x); } return true; } if(k === 'hse') return !!document.querySelector('[data-hsedit="' + id + '"]');
        const e = document.querySelector(eb); if(e && e.getClientRects().length) return true;
        /* کارت بسته: یک بار زده می‌شود و ۲ ثانیه مهلت دارد؛ زدن پشت‌هم دوباره می‌بنددش */
        const r = [...document.querySelectorAll('[data-id="' + id + '"]')].find(x => x.getClientRects().length); if(r && !(Date.now() - (window.__crudAt || 0) < 2000)){ window.__crudAt = Date.now(); r.click(); } return false; }, [kind, id, btn('edit')]), 'پس از بازخوانی در فهرست نیست'); };
      await openCard(); steps.push('بازخوانی');
      let ed = false; for(let i = 0; i < 20 && !ed; i++){ ed = await p.evaluate(([k, id, eb]) => { const e = document.querySelector(k === 'task' ? '[data-tkedit="' + id + '"]' : k === 'hse' ? '[data-hsedit="' + id + '"]' : eb); if(e) e.click(); return !!e; }, [kind, id, btn('edit')]); if(!ed){ await p.waitForTimeout(400); await openCard(); } } need(ed, 'دکمهٔ ویرایش نیست');
      const E = {task: '.te-title', hse: '.hs-desc'}[kind];
      need(await until(([k, box, E, tg]) => { const L = [...document.querySelectorAll(E || box + ' input, ' + box + ' textarea')].filter(x => x.getClientRects().length && x.value.includes(tg)); if(L[0]) L[0].setAttribute('data-crud', '1'); return !!L[0]; }, [kind, box, E, tag], 8000), 'فرم ویرایش با مقدار ثبت‌شده باز نشد');
      await fill('[data-crud]', tag2);
      need(await click({task: '[data-tesave]', hse: '[data-hssave]'}[kind] || box + ' [data-save]'), 'دکمهٔ ذخیرهٔ ویرایش نیست');
      need(await srv(() => rows(tag2).length), 'ویرایش به سرور نرسید؛ پیام: ' + (await dialogs()));
      await p.waitForTimeout(2500); if(rest() !== other) errs.push('ویرایش ردیف‌های دیگر را هم عوض کرد'); steps.push('ویرایش');
      /* ۳) حذف */
      /* فعالیت اجرایی در سایت دکمهٔ حذف ندارد */
      if(kind === 'task'){ console.log((errs.length ? '✗ ' : '✓ ') + 'task:', steps.join('، '), errs.join(' | ')); bad += errs.length; return; }
      await open(); await goList(); await openCard();
      if(kind === 'hse') await click('[data-hsdel="' + id + '"]');
      else { let hit = false; for(let i = 0; i < 20 && !hit; i++){ hit = await click(btn('del')); if(!hit){ await p.waitForTimeout(400); await openCard(); } } need(hit, 'دکمهٔ حذف نیست'); } /* فهرست ممکن است همان لحظه از نو ساخته شود */
      await yes('^(حذف|بله|تأیید)'); need(await srv(() => !rows(tag).length, 8000), 'حذف به سرور نرسید؛ پیام: ' + (await dialogs()));
      await p.waitForTimeout(1000); if(rest() !== other) errs.push('حذف ردیف‌های دیگر را هم عوض کرد'); steps.push('حذف');
    }catch(e){ errs.push(e.message.split('\n')[0]); if(process.env.SHOT) await p.screenshot({path: process.env.SHOT + '/crud-' + kind + '-bad.png'}); }
    S.log.filter(x => x.m === 'ERR').forEach(x => errs.push(x.t + ': ' + x.q));
    console.log((errs.length ? '✗ ' : '✓ ') + kind + ':', steps.join('، '), errs.slice(0, 5).join(' | ')); bad += errs.length;
    await p.context().close();
  }
  const Q = kinds.slice(); await Promise.all(Array.from({length: +process.env.JOBS || 6}, async () => { while(Q.length) await run(Q.shift()); }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
