/* آزمون پیش از انتشار: برنامه با دادهٔ ساختگی (mock.js، بی سرور واقعی) روی دسکتاپ و گوشی باز می‌شود،
   همهٔ بخش‌های اصلی را می‌گردد و هر خطای اجرایی (pageerror) یا اسکلتِ بارگذاری که نرفته باشد را گزارش می‌کند.
   خروج غیرصفر = انتشار متوقف. استفاده: node tools/test/smoke.js http://localhost:PORT/index.html */
const { chromium, devices } = require('playwright'); const { install } = require('./mock.js');
const URL = process.argv[2] || 'http://localhost:8765/index.html';
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for(const dev of ['desktop', 'phone']){
    const ctx = await b.newContext(dev === 'phone' ? devices['iPhone 13'] : {viewport:{width:1440, height:900}});
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await install(p);
    await p.addInitScript(() => { localStorage.setItem('siteLogM.user.v1','آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1','x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1','1');
      const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ if(String(k).indexOf('siteLogM.tour.v1:') === 0) return '1'; return g.call(this, k); }; });
    await p.goto(URL); await p.waitForTimeout(7000);
    const S = [['home', () => switchTab('home')], ['docs', () => { switchTab('admin'); admSetCat('statement'); }], ['contract', () => admSetCat('contract')], ['design', () => admSetCat('design')],
      ['reports', () => { switchTab('view'); const x = document.getElementById('loadBtn'); x && x.click(); }], ['desk', () => { switchTab('tasks'); wsSet(''); }],
      ['tasks', () => wsSet('tasks')], ['wrk', () => wsSet('wrk')], ['hse', () => wsSet('hse')], ['qc', () => wsSet('qc')], ['wh', () => wsSet('wh')], ['sp', () => wsSet('sp')], ['qt', () => wsSet('qt')], ['ctr', () => wsSet('ctr')],
      ['newdoc', () => { switchTab('admin'); admSetCat('contract'); const x = document.createElement('button'); x.dataset.admquick = 'contract'; document.body.appendChild(x); x.click(); x.remove(); }],
      ['rc', () => { document.documentElement.classList.remove('nf-dr'); rcOpen(); }], ['la', () => { document.getElementById('rcModal').hidden = true; laOpen(); }]];
    for(const [n, f] of S){ try{ await p.evaluate(f); }catch(e){ errs.push(n + ': ' + e.message); } await p.waitForTimeout(1200);
      let skl = 1; for(let k = 0; k < 12 && skl; k++){ if(k) await p.waitForTimeout(500); skl = await p.evaluate(() => [...document.querySelectorAll('.skl')].filter(x => x.offsetParent).length); } /* تا ۶ ثانیه؛ بیشتر = گیر کرده */ if(skl) errs.push(n + ': loading skeleton still visible'); }
    /* هسته‌های تشخیص نام نباید خطا بدهند، و کارت پیمانکار باید گزارش‌های همان پیمانکار را نشان دهد (نه «گزارشی ثبت نشده») */
    { const cf = await p.evaluate(() => { const o = []; for(const fn of ['isContractorName', 'ctrTypeOf', 'canonicalName', 'avaOrg']){ try{ if(typeof window[fn] === 'function') window[fn]('پیمانکار حسینی'); }catch(e){ o.push(fn + ': ' + e.message); } } return o; }); cf.forEach(x => errs.push('core ' + x));
      await p.evaluate(() => { const x = document.createElement('button'); x.dataset.hrprof = 'پیمانکار حسینی'; document.body.appendChild(x); x.click(); x.remove(); }); await p.waitForTimeout(4500);
      /* نمای کلی باید پر باشد؛ زبانهٔ «نیروی انسانی» روزهای حضور همین پیمانکار و زبانهٔ «مالی» صورت وضعیت‌هایش را نشان دهد */
      const ct = await p.evaluate(async () => { const m = document.querySelector('#ctProfModal'), b = m && m.querySelector('.ct-body'), w = t => new Promise(r => setTimeout(r, t)); if(!b) return 'کارت پیمانکار باز نشد';
        if(!b.querySelector('.ckc-cl') || !b.querySelector('.ckc-mb')) return 'کارت پیمانکار بی‌خلاصه'; const tab = async k => { m.querySelector('[data-ckct="' + k + '"]').click(); await w(500); };
        await tab('men'); if(/حضوری ثبت نشده/.test(b.textContent) || !b.querySelector('.ckc-bs.big i:not(.z)') || !b.querySelector('.ckc-dl2 > div')) return 'کارت پیمانکار گزارش‌هایش را نشان نمی‌دهد';
        await tab('fin'); if(!b.querySelector('.ckc-tr1')) return 'کارت پیمانکار صورت وضعیت‌هایش را نشان نمی‌دهد'; await tab('docs'); if(!b.querySelector('.ckc-dc:not(.no)')) return 'کارت پیمانکار اسنادش را نشان نمی‌دهد'; return ''; });
      if(ct) errs.push('ctr-card: ' + ct); 
      /* کارت کارفرما: صف تصمیم‌ها، یادآوری واقعی و زبانه‌ها */
      const em = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), E = 'شرکت توسعهٔ آریا'; empHolderNames = () => [listNames().find(n => nameKey(n) !== nameKey(activeUserName()))];
        adminAll.filter(x => x.kind === 'statement' && pick(x.row, AD.review) === 'بررسی کارفرما').forEach((x, i) => { x.row.rvCSent = faAddDays(todayShamsi(), i ? -2 : -40); }); openContractorProfile(E); await w(900);
        const m = document.getElementById('ctProfModal'), b = m && m.querySelector('.ckc-b'); if(!b || !b.querySelector('.cke-q .ag i') || !b.querySelector('.ckc-mb')) return 'صف تصمیم‌ها یا پول نیست';
        const R = b.querySelector('[data-ckerm]'); if(R) R.click(); else if(!nudgeCache.rows.some(x => /^یادآوری: /.test(pick(x, N.msg)))) return 'دکمهٔ یادآوری نیست'; await w(1200);   /* گوشی پس از دسکتاپ: یادآوری امروز پیش‌تر رفته */ if(b.querySelector('[data-ckerm]') || !b.querySelector('.cke-q .ckc-bt:disabled')) return 'یادآوری فرستاده نشد';
        for(const k of ['ok', 'fin', 'docs', 'men', 'log']){ m.querySelector('[data-ckct="' + k + '"]').click(); await w(400); if(b.textContent.trim().length < 40) return 'زبانهٔ ' + k + ' خالی است'; } return ''; });
      if(em) errs.push('emp-card: ' + em); 
      /* کارت مشاور: صف پاسخ‌ها، یادآوری واقعی و زبانه‌ها */
      const cn = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), M = 'مهندسین مشاور پارس طرح', D = n => normDate(faAddDays(todayShamsi(), n));
        ckmHolders = () => [listNames().find(n => nameKey(n) !== nameKey(activeUserName()))]; adminAll.filter(x => x.kind === 'design').slice(0, 4).forEach((x, i) => { Object.assign(x.row, {[AD.dParty[0]]: M, [AD.dStatus[0]]: 'نزد مشاور/کارفرما'}); x.row['ویرایش‌ها'] = JSON.stringify([{rev: '0', log: [{st: 'دریافت', d: D(-50)}, {st: 'نزد مشاور/کارفرما', d: D(i ? -2 : -45), side: 'cons', at: M}]}]); delete x.row.revs; });
        openContractorProfile(M); await w(1500);
        const m = document.getElementById('ctProfModal'), b = m && m.querySelector('.ckc-b'); if(!b || !b.querySelector('.cke-q .ag i')) return 'صف پاسخ‌ها نیست';
        const R = b.querySelector('[data-ckerm]'); if(R) R.click(); else if(!nudgeCache.rows.some(x => /^یادآوری: /.test(pick(x, N.msg)))) return 'دکمهٔ یادآوری نیست'; await w(1200); if(!b.querySelector('.cke-q .ckc-bt:disabled')) return 'یادآوری فرستاده نشد';
        for(const k of ['dwg', 'rfi', 'fin', 'men', 'docs', 'log']){ const t = m.querySelector('[data-ckct="' + k + '"]'); if(!t) return 'زبانهٔ ' + k + ' نیست'; t.click(); await w(400); if(b.textContent.trim().length < 40) return 'زبانهٔ ' + k + ' خالی است'; } return ''; });
      if(cn) errs.push('cons-card: ' + cn);
      /* کارت شخص: صف کارها، یادآوری واقعی، زبانه‌ها، سپردن کار و خبر گیرنده */
      const pc = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), P = listNames().filter(n => nameKey(n) !== nameKey(activeUserName())), M = P[0], D = n => normDate(faAddDays(todayShamsi(), n)), f0 = fetchBundle, b0 = bundleCache.data, s0 = staffOf(M);
        const B = {tasks: ['یکم', 'دوم'].map((t, i) => fromSupa('tasks', {id: 'pc' + i, title: 'کار ' + t, owner1: M, owner2: '', side: 'اجرایی', doing: true, start_date: D(-14), due_date: D(i ? 4 : -5), approved: true})), admin: {}}; fetchBundle = async () => B; bundleCache.data = B; const old = document.getElementById('ctProfModal'); if(old) old.remove();
        const go = async () => { staffSpan[nameKey(M)] = {from: D(-90), to: ''};   /* گوشی پس از دسکتاپ: پایان همکاری آن دور مانده */ openProfile(M); await w(1500);
          const m = document.getElementById('ctProfModal'), b = m && m.querySelector('.ckc-b'); if(!b || !b.querySelector('.cke-q .ag i')) return 'صف کارها نیست';
          const R = b.querySelector('[data-ckerm]'); if(R) R.click(); await w(1200); if(!b.querySelector('.cke-q .ckc-bt:disabled') && !nudgeCache.rows.some(x => /^یادآوری: /.test(pick(x, N.msg)))) return 'یادآوری فرستاده نشد';
          for(const k of ['work', 'att', 'rep', 'docs', 'log']){ m.querySelector('[data-ckct="' + k + '"]').click(); await w(300); if(b.textContent.trim().length < 20) return 'زبانهٔ ' + k + ' خالی است'; }
          staffSpan[nameKey(M)] = {from: D(-90), to: D(5), dp: P[1]}; ckTab('all'); await ckpSync(); await w(1200); const h = b.querySelector('[data-ckphand]:not([data-ckphand="*"])'); if(!h) return can('users.manage') ? 'تحویل کارها نیست' : '';
          h.click(); await w(400); const a = Array.from(document.querySelectorAll('.modal-bg')).pop(), ok = Array.from(a.querySelectorAll('button')).filter(x => x.textContent.trim() === 'سپردن').pop(); if(!ok) return 'پرسش سپردن باز نشد'; ok.click(); await w(1500);
          const L = (staffOf(M) || {}).h || []; return L.length === 1 && nameKey(L[0].to) === nameKey(P[1]) ? '' : 'تحویل کار در سابقه نماند'; };
        const r = await go(); fetchBundle = f0; bundleCache.data = b0; if(s0) staffSpan[nameKey(M)] = s0; else delete staffSpan[nameKey(M)]; return r; });
      if(pc) errs.push('person-card: ' + pc);
      /* کارت کارگر: تقویم ماه، ثبت واقعی دستمزد، مساعده و پرداخت، و جمع درست فیش */
      const wk = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), till = async f => { for(let i = 0; i < 30; i++){ const x = f(); if(x) return x; await w(200); } return null; }; await wrkLoadWorkers(); const x0 = workersAll.find(x => wrkIsHere(x) && ckwKey(x)); if(!x0) return 'کارگری نیست'; await ckwOpen(ckwKey(x0));
        const m = document.getElementById('ctProfModal'), b = m && m.querySelector('.ckc-b'); if(!b || !await till(() => b.querySelector('.ckw-m .c.t'))) return 'تقویم ماه نیست';
        const go = async (k, F) => { ckc.bg.querySelector('[data-ckwgo="' + k + '"]').click(); const a = await till(() => Array.from(document.querySelectorAll('.ask-bg')).pop()); if(!a) return 'فرم ' + k + ' باز نشد'; Object.keys(F).forEach(q => { a.querySelector('[data-askx="' + q + '"]').value = F[q]; }); a.querySelector('[type=submit]').click(); return await till(() => !a.isConnected) ? (await w(900), '') : 'فرم ' + k + ' ثبت نشد'; };
        const D = () => ckwMonth(ckc.D, ckc.D.ms[ckc.D.ms.length - 1]), step = async (k, F) => { ckTab(k === 'pay' ? 'all' : 'fin'); await w(200); if(!ckc.bg.querySelector('[data-ckwgo="' + k + '"]')){ const t = document.createElement('button'); t.dataset.ckwgo = k; b.appendChild(t); } return go(k, F); };
        let r = await step('pay', {p: '12000000'}); if(r) return r; if(D().p !== 12000000) return 'دستمزد در حساب نیامد'; const n0 = D().rest;
        r = await step('adv', {n: '1000000'}); if(r) return r; if(D().rest !== n0 - 1000000) return 'مساعده کم نشد'; r = await step('payout', {n: '500000'}); if(r) return r; if(D().rest !== n0 - 1500000 || D().x.length < 2) return 'پرداخت کم نشد';
        for(const k of ['work', 'fin', 'docs', 'log']){ m.querySelector('[data-ckct="' + k + '"]').click(); await w(300); if(b.textContent.trim().length < 20) return 'زبانهٔ ' + k + ' خالی است'; } return ''; });
      if(wk) errs.push('worker-card: ' + wk);
      /* کارت طبقه و واحد: نقشه، ثبت واقعی درصد یک فضا، پنجرهٔ کار، ایراد تازه، رفتن از طبقه به واحد و برگشت */
      const fu = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), till = async f => { for(let i = 0; i < 40; i++){ const x = f(); if(x) return x; await w(150); } return null; }, old = document.getElementById('ctProfModal'); if(old) old.remove();
        const f = spFloors().find(x => (x.units || []).length), u = String(f.units[0]), M = () => document.getElementById('ctProfModal'), q = s => M() && M().querySelector('.ckc-b ' + s); if(!sp.parts.get(u)) sp.parts.set(u, ['پذیرایی', 'آشپزخانه']);
        openFloorSheet(f.key); if(!await till(() => q('.ckf-r[data-ckfu]'))) return 'نقشهٔ طبقه نیست'; for(const k of ['work', 'men', 'docs', 'iss', 'all']){ M().querySelector('[data-ckct="' + k + '"]').click(); await w(300); if(q('*') == null || M().querySelector('.ckc-b').textContent.trim().length < 15) return 'زبانهٔ ' + k + ' خالی است'; }
        q('.ckf-r[data-ckfu="' + u + '"]').click(); if(!await till(() => ckc.D.u === u && q('.ckf-p'))) return 'از طبقه به واحد نرفت'; if(document.querySelectorAll('#ctProfModal').length !== 1) return 'دو کارت روی هم ماند';
        const s = pgSkills()[0] || 'گچ‌کاری', G = ms => Array.from(document.querySelectorAll('.modal-bg')).find(x => x.id === ms); pgCell(s, f.key, u, 1); const pm = await till(() => G('pgM')); if(!pm) return 'پنجرهٔ ثبت پیشرفت باز نشد'; if(+getComputedStyle(pm).zIndex <= +getComputedStyle(M()).zIndex && !(pm.compareDocumentPosition(M()) & 2)) return 'پنجره زیر کارت ماند';
        const R = pm.querySelector('[data-pgl]'); if(!R) return 'خانهٔ فضاها نیست'; const D0 = pm.querySelector('details'); if(D0) D0.open = true; R.value = '۷۰'; R.dispatchEvent(new Event('input', {bubbles: true})); pm.querySelector('[type=submit]').click(); if(!await till(() => !pm.isConnected)) return 'درصد ثبت نشد';
        const rec = pg.v.get(pgKey(s, f.key, u)); if(!rec || !rec.pt || !Object.values(rec.pt).includes(70)) return 'درصد فضا نماند';
        ckTab('work'); await w(300); const t = q('[data-ckfpk]'); if(!t) return 'ردیف کار نیست'; t.click(); const k = await till(() => G('pkM')); if(!k) return 'پنجرهٔ کار باز نشد'; k.querySelector('[data-pk="e"]') && (k.querySelector('[data-pk="b"]').value = todayShamsi(), k.querySelector('[data-pk="e"]').value = faAddDays(todayShamsi(), 9)); k.querySelector('[type=submit]').click(); if(!await till(() => !k.isConnected)) return 'برنامهٔ کار ثبت نشد'; if(!await till(() => ckc.D.lag)) return 'برنامه در کارت نیامد';
        ckTab('snag'); const i = await till(() => q('[data-fxsn="t"]')); if(!i) return 'فرم ایراد نیست'; const n = ckc.D.sn.length; i.value = 'ایراد آزمون کارت'; q('[data-fxsn="pt"]').selectedIndex = 1; q('[data-fxsadd]').click(); if(!await till(() => ckc.D.sn.length === n + 1 && /ایراد آزمون کارت/.test((q('.fxs-l') || {}).textContent))) return 'ایراد ثبت نشد'; if(!ckc.D.rooms.some(r => r.iss)) return 'ایراد روی اتاقش نیست';
        ckTab('log'); await w(300); if(!/ایراد آزمون کارت/.test(M().querySelector('.ckc-b').textContent)) return 'تاریخچه ایراد را ندارد'; return ''; }).catch(e => e.message.split('\n')[0]);
      if(fu) errs.push('floor-unit-card: ' + fu);
      await p.evaluate(() => { const m = document.getElementById('ctProfModal'); if(m) m.remove(); document.body.style.overflow = ''; document.body.classList.remove('ctp-open'); }); }
    /* ویرایش پرداخت‌های صورت وضعیت — ذخیرهٔ واقعی (بدنهٔ PATCH) و بازتاب در کارت؛ پرداخت قدیمی بی‌تاریخ نباید گم شود */
    if(dev === 'desktop'){ const PB = []; const onR = r => { if(r.method() === 'PATCH' && /statements\?id=eq\.1\b/.test(r.url())) try{ PB.push(JSON.parse(r.postData() || '{}')); }catch(e){} }; p.on('request', onR);
      const H = '[data-scope="admin"][data-id="1"]';
      const setv = (sel, v) => p.evaluate(([sel, v]) => { const i = document.querySelector(sel); i.value = v; i.dispatchEvent(new Event('input', {bubbles: true})); }, [sel, v]);
      for(let k = 0; k < 3; k++){ try{ await p.goto(URL); break; }catch(e){ await p.waitForTimeout(1500); } } await p.waitForTimeout(7000); /* حالت تمیز، مثل کاربری که تازه وارد شده */
      const until = async (fn, arg) => { for(let k = 0; k < 24; k++){ if(await p.evaluate(fn, arg)) return true; await p.waitForTimeout(400); } return false; };
      /* از کارت سند: کارت ← «⋯ ویرایش» ← فرم روی همان کارت */
      const CARD = '#ctProfModal[data-ctk="doc"]', openCard = async () => { await p.evaluate(() => { switchTab('admin'); admSetCat('statement'); });
        await until(C => { if(document.querySelector(C)) return true; if(document.querySelector('.dql[data-id="1"]')) window.deckOpenAt('statement', '1'); return false; }, CARD); };
      const openEd = async () => { if(!await p.$(CARD)) await openCard(); await p.evaluate(C => { document.querySelector(C + ' [data-ckcmenu]').click(); document.querySelector(C + ' [data-ckded]').click(); }, CARD); await until(H => !!document.querySelector('#ckdEd ' + H + ' .pye'), H); };
      const card = async () => { for(let i = 0; i < 20; i++){ await p.waitForTimeout(500); if(!await p.$('#ckdEd')) break; } await p.waitForTimeout(1500); await openCard(); await p.evaluate(() => ckTab('pay')); await p.waitForTimeout(500);
        return p.evaluate(C => (document.querySelector(C + ' .ckc-b') || {}).textContent || '', CARD); };
      try{
        await openEd(); if(!await p.$(H + ' .pye-r')) throw new Error('فهرست پرداخت‌ها در فرم ویرایش نیامد');
        await setv(H + ' .pye-r:nth-child(1) .pye-a', '1000000000'); await p.evaluate(H => document.querySelector(H + ' [data-pyeadd]').click(), H);
        await setv(H + ' .pye-r:nth-child(2) .pye-a', '700000000'); await setv(H + ' .pye-r:nth-child(2) .pye-d', '1405/09/01');
        /* پرداخت بی‌تاریخ ثبت نمی‌شود: ردیف اول (قدیمی) تاریخ ندارد → پیام و بدون ذخیره */
        await setv(H + ' .pye-r:nth-child(1) .pye-d', '');
        { const n0 = PB.length; await p.evaluate(H => document.querySelector(H + ' [data-save]').click(), H); await p.waitForTimeout(900);
          const warn = await p.evaluate(() => [...document.querySelectorAll('.modal-bg:not([hidden])')].map(x => x.innerText).join(' '));
          if(PB.length !== n0 || !/تاریخ پرداخت لازم است/.test(warn)) errs.push('pay-edit: پرداخت بی‌تاریخ جلوگیری نشد');
          await p.evaluate(() => document.querySelectorAll('.modal-bg:not([hidden]) button').forEach(b => { if(/باشه/.test(b.textContent)) b.click(); })); await p.waitForTimeout(300); }
        await setv(H + ' .pye-r:nth-child(1) .pye-d', '1405/08/01');
        await p.evaluate(H => document.querySelector(H + ' [data-save]').click(), H);
        const c1 = await card(), b1 = PB[PB.length - 1] || {};
        if(+b1.paid !== 1700000000 || (b1.stage_log || []).filter(e => e.type === 'pay').length !== 2 || b1.pay_status !== 'پرداخت جزئی') errs.push('pay-edit: ذخیره نادرست ' + JSON.stringify({paid: b1.paid, n: (b1.stage_log || []).length, st: b1.pay_status}));
        if(!/پرداخت جزئی/.test(c1) || !/۲ پرداخت/.test(c1)) errs.push('pay-edit: کارت پس از ذخیره «پرداخت جزئی / ۲ پرداخت» را نشان نمی‌دهد: ' + c1.slice(0, 80));
        await openEd(); await p.evaluate(H => { const f = document.querySelector(H + ' .pye-r:nth-child(2) .pye-f'); f.checked = true; f.dispatchEvent(new Event('change', {bubbles: true})); document.querySelector(H + ' [data-save]').click(); }, H);
        const c2 = await card(), b2 = PB[PB.length - 1] || {};
        if(b2.pay_status !== 'پرداخت شده' || +b2.paid !== 1700000000) errs.push('pay-edit: تسویه ذخیره نشد ' + JSON.stringify({n: PB.length, paid: b2.paid, st: b2.pay_status, rows: (b2.stage_log || []).map(e => e.final)}));
        if(!/تسویه شد/.test(c2)) errs.push('pay-edit: کارت «تسویه شد» نشان نمی‌دهد: ' + c2.slice(0, 80));
      }catch(e){ errs.push('pay-edit: ' + e.message.split('\n')[0]); }
      /* کارت سند: پنجرهٔ گردش روی کارت می‌آید و Escape فقط همان بالا را هدف دارد؛ رفتن به سند وابسته و برگشت؛ هیچ زبانه‌ای خالی نیست */
      const dc = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), till = async f => { for(let i = 0; i < 40; i++){ const x = f(); if(x) return x; await w(150); } return null; }, M = () => document.getElementById('ctProfModal'), q = s => M() && M().querySelector(s), z = x => +getComputedStyle(x).zIndex; document.querySelectorAll('#ctProfModal').forEach(x => x.remove());
        const r = adminAll.find(x => x.kind === 'statement' && String(pick(x.row, AD.id)) === '1').row, cNo = pick(r, AD.sCno); if(!ckdOpen('statement', '1')) return 'باز نشد'; for(const t of ckc.D.tabs || ['all', 'files', 'pay', 'cm', 'log']){ ckTab(t); await w(250); if(q('.ckc-b').textContent.trim().length < 5) return 'زبانهٔ ' + t + ' خالی است'; } ckTab('all');
        q('[data-ckcmenu]').click(); q('.ckc-mu [data-rfopen]').click(); const rf = await till(() => { const x = document.getElementById('rfModal'); return x && !x.hidden && x; }); if(!rf) return 'گردش باز نشد'; if(z(rf) <= z(M())) return 'گردش زیر کارت ماند'; document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true})); await w(200); if(!M()) return 'Escape کارت زیر پنجره را بست'; rf.hidden = true;
        const g = await till(() => q('[data-ckdgo]')); if(!g) return cNo ? 'سند وابسته نیست' : ''; const k = g.dataset.ckdgo; g.click(); if(!await till(() => ckc.D.key === k)) return 'به سند وابسته نرفت'; const b = await till(() => q('.ckc-h .ov-back')); if(!b) return 'بازگشت نیست'; b.click(); if(!await till(() => ckc.D.key === 'statement¦1' && M() && M().isConnected)) return 'به سند قبلی برنگشت'; M().querySelector('[data-ctx]').click(); await w(300); return M() ? 'بسته نشد' : ''; }).catch(e => e.message.split('\n')[0]);
      if(dc) errs.push('doc-card: ' + dc);
      p.off('request', onR); }
    /* «منتظر من» یک منبع دارد: کارتابل، میز کار و خانه یک عدد؛ مرحلهٔ پروژه از «وضعیت فعلی»؛ فرم مرخصی نوار دکمه نیست */
    { const r = await p.evaluate(async () => { document.querySelectorAll('.modal-bg').forEach(m => { m.hidden = true; });
        const wait = f => new Promise(z => { let n = 0; const t = setInterval(() => { const v = f(); if(v || ++n > 25){ clearInterval(t); z(v); } }, 200); });
        const o = {}, n = apvCount(); switchTab('home'); await wait(() => document.querySelector('#homeView .hmt-kb'));
        o.home = await wait(() => { tqCtx.I = null; return tqGet().filter(x => x.lane === 'act' && x.tab === 'apv').length === apvCount(); });
        switchTab('tasks'); wsSet(''); o.desk = await wait(() => { const N = apvCount(), ph = innerWidth <= 640; if(!ph) hubPick('desk', WS_GOF.apv); const t = document.querySelector(ph ? '#wsList .ws-mt[data-ws="apv"] > em' : '#wsList .hub-sc .hub-l.hot[data-ws="apv"] small'), d = t && (t.textContent.match(/[۰-۹]+/) || [])[0]; return N ? !!d && +toEn(d) === N : !t; });   /* گوشی: عدد روی کاشی؛ رایانه: کنار نام همان بخش */ o.n = n;
        /* ابلاغِ داخل کارتابل دوباره در عدد دستهٔ خودش شمرده نشود */
        { const C = window.apvCovers(), ib = apvItems().some(g => g.k === 'ib'), g = HUB.o.desk && HUB.o.desk.G.find(g => g.L.some(x => x.k === 'ib')); o.nib = !ib || C.has('ib') && (!g || g.hot === g.L.reduce((n, x) => n + (x.k === 'ib' || C.has(x.k) ? 0 : x.n || 0), 0)); }
        const P = pjCur(), st = P.status, ph = window.__pjPhase; window.__pjPhase = ''; P.status = 'اسکلت'; o.ph1 = window.pjPhaseLabel(); P.status = 'طراحی تفصیلی و اجرایی (فاز ۲)'; o.ph2 = window.pjPhaseLabel(); P.status = st; window.__pjPhase = ph;
        h3Open('kart', 'leave', 'مرخصی'); await wait(() => document.querySelector('.lv-send[data-sb]')); const f = document.querySelector('.lv-form'); o.lv = !!f && getComputedStyle(f).display === 'block'; return o; });
      if(!r.home || !r.desk || !r.nib) errs.push('منتظر من: عدد خانه، میز کار و کارتابل یکی نیست ' + JSON.stringify(r));
      if(r.ph1 !== 'اجرا' || r.ph2 !== 'طراحی فاز ۲') errs.push('مرحلهٔ پروژه از وضعیت فعلی خوانده نشد ' + JSON.stringify(r));
      if(!r.lv) errs.push('فرم مرخصی به هم ریخته است'); }
    /* بخش‌ها: پروژه‌ای که در طراحی ساخته شده با رسیدن به اجرا بخش‌های کارگاهش روشن شود، و بخش خاموش در همان صفحه برای روشن کردن دیده شود */
    if(dev === 'desktop'){ const r = await p.evaluate(async () => { const o = {}, W = t => new Promise(z => setTimeout(z, t));
        await pjSaveReg(Object.assign({}, PJ.all.get(PJ.cur) || pjCur(), {mods: {daily: false, wh: false}})); const go = async k => phApply(k, await phPlan(k, phNow())); await go('design1'); o.dz = modIsOff('crew') && PJ_OFF.has('rep.time');
        await go('build'); o.on = !modIsOff('crew') && !modIsOff('wh') && !PJ_OFF.has('rep.time');
        const flip = async () => { await modOpen(); await W(500); const c = document.querySelector('#modM [data-modk="wh"]'); if(!c) return 0; c.click(); await W(100); document.querySelector('#modM [data-modsave]').click(); await W(900); return 1; };
        o.off = await flip() && modIsOff('wh') && PJ_OFF.has('wh.manage'); o.back = await flip() && !modIsOff('wh') && !PJ_OFF.has('wh.manage'); return o; }).catch(e => ({err: e.message}));
      if(!r.dz || !r.on || !r.off || !r.back) errs.push('بخش‌های پروژه: ' + JSON.stringify(r)); }
    /* زنجیرهٔ مصالح و ماشین‌آلات: خرید ← ورود ← رسید ناقص (قلم خرید باز می‌ماند، واحد گم نمی‌شود، دوباره رسید نمی‌خورد) و یک سابقه برای سرویس دستگاه */
    if(dev === 'desktop'){ const r = await p.evaluate(async () => { const o = {}, W = t => new Promise(z => setTimeout(z, t)), q = s => document.querySelector(s), set = (s, v) => { const i = q(s); i.value = v; i.dispatchEvent(new Event('change', {bubbles: true})); };
        await prSaveReq({date: todayShamsi(), unit: 'اجرا', requester: activeUserName(), note: '', sig: {}, items: [{d: 'سیمان آزمون ۲', q: '۱۰۰', u: 'کیسه', st: 'خریداری شد', log: []}]});
        await regOpen('mrc'); await W(300); q('#regM [data-rgnew]').click(); await W(150); set('#regM [data-rgf="item"]', 'سیمان آزمون 2'); o.fill = q('#regM [data-rgf="u"]').value === 'کیسه' && /^PR-/.test(q('#regM [data-rgf="pr"]').value);
        set('#regM [data-rgf="q"]', '۴۰'); q('#regM [data-rgsave]').click(); await W(500); q('#regM [data-rgwh]').click(); await W(900); q('#whArea [data-whsave="in"]').click(); await W(1500);
        const it = () => prcState.list.flatMap(x => x.items).find(x => x.d === 'سیمان آزمون ۲'), w = whItemByName('سیمان آزمون ۲'); o.stock = !!w && w.u === 'کیسه' && whStock(w.c) === 40; o.part = it().st === 'خریداری شد' && it().rq === 40; o.once = !whMrOpen().length && regList('mrc').some(x => x.o.st === 'wh' && x.o.whNo);
        const m = rcnRows().find(x => x.g.it === 'سیمان آزمون ۲'); o.use = !!m && m.g.rec === 40 && m.use === 0;
        await fxPut(REGS.mnt.kind, 'z1', {item: 'بالابر آزمون', tp: 'سرویس دوره‌ای', date: '1404/01/01', nx: '1404/02/01', cost: '500', st: 'done'}); await ndPost(ndRow(MC_KIND, 'MC-9001', {c: 'MC-9001', n: 'بالابر آزمون'})); await mcLoad(true); const st = () => mcStat(mcItem('MC-9001')); o.old = st().due === 'late' && st().svcCost === 5000;
        await mcMntPut('n', {item: 'بالابر آزمون', tp: 'سرویس دوره‌ای', date: todayShamsi(), cost: '20'}, true); o.svc = st().due === '' && st().svcCost === 5200 && mntLast(rgL('mnt')).filter(x => x.code === 'MC-9001').length === 1; return o; }).catch(e => ({err: e.message}));
      if(['fill', 'stock', 'part', 'once', 'use', 'old', 'svc'].some(k => !r[k])) errs.push('زنجیرهٔ مصالح: ' + JSON.stringify(r)); }
    /* کیفیت: نقطهٔ ITP با همان درخواست بازرسی جلو می‌رود · بودجه: خط قدیمی یک بار کد هزینه می‌شود، تعهد از قرارداد می‌آید · نمرهٔ پیشنهادی ارزیابی */
    if(dev === 'desktop'){ const r = await p.evaluate(async () => { const o = {}, W = t => new Promise(z => setTimeout(z, t)), row = () => regList('itp').find(x => x.id === 'zi').o;
        await fxPut(REGS.itp.kind, 'zi', {item: 'بتن‌ریزی آزمون', ctr: 'پیمانکار آزمون', pt: 'H', st: 'plan', no: 'ITP-900'}); await regOpen('itp'); await regMove('zi', 'req');
        const ir = () => qc.irs.filter(x => x.itp === 'zi'); o.req = row().st === 'req' && ir().length === 1 && ir()[0].no === row().ir; o.one = !apvItems().some(g => g.k === 'itp' && g.rows.some(x => /بتن‌ریزی آزمون/.test(x.t)));
        ir()[0].st = QC_ST.rej; ir()[0].insp = {note: 'کرمو', res: []}; await qcItpResult(ir()[0]); o.fail = row().st === 'fail' && /کرمو/.test(row().cm || '');
        const pr = window.prompt; window.prompt = () => ''; await regMove('zi', 'req'); await regMove('zi', 'pass'); window.prompt = pr; o.pass = row().st === 'pass' && ir().length === 2 && !row().cm && ir().find(x => x.no === row().ir).st === QC_ST.ok; document.getElementById('regM').remove();
        await ccLoad(); const c = adminAll.find(x => x.kind === 'contract' && moneyNum(pick(x.row, AD.cAmount))), who = pick(c.row, AD.cParty); await budLoad(true); bud.doc.lines = [{n: 'خط آزمون', ctr: who, amt: 5000}]; bud.doc.moved = ''; await budSave(); await budMove(); await budMove();
        const L = rgL('cc').filter(x => x.item === 'خط آزمون'); o.cc = L.length === 1 && +L[0].bud === 500 && L[0].com > 0 && !String((fxC.get(REGS.cc.kind).find(x => x.o.item === 'خط آزمون')).o.com || ''); o.keep = bud.doc.lines.length === 1 && !/data-budmove/.test(await cfReportHtml());
        await kpiLoad(); o.kpi = kpiC.L.length > 0 && kpiHint(kpiC.L[0].c).t >= 1; return o; }).catch(e => ({err: e.message}));
      if(['req', 'one', 'fail', 'pass', 'cc', 'keep', 'kpi'].some(k => !r[k])) errs.push('کیفیت و بودجه: ' + JSON.stringify(r)); }
    /* ایرادها و موانع: همهٔ منبع‌ها در یک فهرست، سنجاق واحد در شرط تحویل، تأخیر از روی مانع فقط یک بار، جریمهٔ ایمنی یک بار در کسورات و یک بار روی کارگر */
    if(dev === 'desktop'){ const r = await p.evaluate(async () => { const o = {}, W = t => new Promise(z => setTimeout(z, t)), q = s => document.querySelector(s), F = spFloors().find(f => (f.units || []).length), u = F.units[0], d = todayShamsi(), late = faAddDays(d, -3); await modPut(new Set());
        await tbAdd(String(pick(tasksAll[0], T.id)), 'متریال', 'مانع آزمون', {date: late, ctr: 'پیمانکار آزمون'}); await fxSnagLoad(true); const n0 = fxSnagCount(u);
        await fxPut(FX_SNAG, 'zs', {u, t: 'ایراد آزمون', st: 'open', d}); await fxPut(FX_PIN, 'zp', {f: F.key, t: 'snag', x: .5, y: .5, n: 'سنجاق آزمون', st: 'open', u, due: late, d, log: []}); o.gate = fxSnagCount(u) === n0 + 2 && /ایراد/.test(String(REGS.hov.gate({u})));
        await issOpen(''); const row = t => regList('iss').find(x => x.o.item === t), dlyB = id => [...document.querySelectorAll('#regM [data-issdly]')].find(b => b.dataset.issdly === id), has = (k, t) => (row(t) || {o: {}}).o.st === k && /\S/.test(q('#regM .rg-it[data-id="' + row(t).id + '"]').textContent); o.all = has('tb', 'مانع آزمون') && has('snag', 'ایراد آزمون') && has('pin', 'سنجاق آزمون') && regEval('iss', row('سنجاق آزمون')).g === 'run';
        const id = row('مانع آزمون').id; dlyB(id).click(); await W(1200); o.cause = q('#regM [data-rgf="cause"]').value === 'تأمین مصالح'; q('#regM [data-rgsave]').click(); await W(900); q('#regM').remove();
        await issOpen('tb'); o.once = regList('dly').filter(x => x.o.src === id).length === 1 && !!q('#regM .rg-it[data-id="' + id + '"]') && !dlyB(id); q('#regM').remove();
        await wrkLoadWorkers(); const wk = workersLive[0].name, ndH = (c, fine) => ({date_fa: d, from_name: activeUserName(), to_name: activeUserName(), kind: HSE_KIND, item_id: '', title: c, message: hsePack({date: d, type: 'fine', sev: 'low', desc: c, fine: Object.assign({on: true}, fine)}), seen: true});
        await supaFetch('nudges', {method: 'POST', body: [ndH('HSE-9101', {target: 'کارگر', name: wk, amount: '1000'}), ndH('HSE-9102', {target: 'پیمانکار', name: 'پیمانکار آزمون', amount: '۲٬۰۰۰'})]}); await hseLoad(true); const h = c => hseState.list.find(x => x.code === c);
        await hseFineWrk(h('HSE-9101')); o.sheet = !!wsh && wsh.tab === 'fine' && /HSE-9101/.test(wsh.ewhy); /* mock جدول workers را نمی‌نویسد */ const wf = wrkFineRequest; wrkFineRequest = async () => 'pending'; await wshSaveEv(); wrkFineRequest = wf; o.wrk = !!h('HSE-9101').fine.wrk; wshClose(q('#wshOv'));
        o.ded = hseFinesOf('پیمانکار آزمون', []).length === 1 && !hseFinesOf('پیمانکار آزمون', ['جریمهٔ ایمنی HSE-9102']).length; return o; }).catch(e => ({err: e.message}));
      if(['gate', 'all', 'cause', 'once', 'sheet', 'wrk', 'ded'].some(k => !r[k])) errs.push('ایرادها و موانع: ' + JSON.stringify(r)); }
    /* چاپ: برگه سفید نباشد، چیز دیگری از صفحه (نوار و سربرگ) روی کاغذ نیفتد و از پهنای کاغذ بیرون نزند */
    if(dev === 'desktop'){ await p.evaluate(() => { window.__pr = 0; window.print = () => { window.__pr++; }; document.querySelectorAll('.modal-bg').forEach(m => { m.hidden = true; }); });
      const PR = [['چارت', () => window.ogDeskOpen(), '[data-ogprint]'], ['گزارش روزانه', () => { switchTab('view'); document.querySelector('#viewKindCaps [data-kind="daily"]').click(); document.getElementById('loadBtn').click(); }, '#pdfViewBtn'],
        ['حضور', () => { const b = document.querySelector('#viewKindCaps [data-kind="atn"]'); b.hidden = false; b.click(); }, '[data-axprint]']];
      for(const [n, f, btn] of PR){ await p.evaluate(f); await p.waitForTimeout(1800); const c0 = await p.evaluate(b => { const e = document.querySelector(b), c = window.__pr; if(e) e.click(); return e ? c : -1; }, btn);
        if(c0 < 0){ errs.push('چاپ ' + n + ': دکمه نیست'); continue; } await p.waitForFunction(c => window.__pr > c, c0, {timeout: 6000}).catch(() => {});
        await p.setViewportSize({width: n === 'چارت' ? 1060 : 703, height: 990}); await p.emulateMedia({media: 'print'});
        const r = await p.evaluate(() => ({t: document.body.innerText.trim().length, w: document.documentElement.scrollWidth - innerWidth, bar: ['tabBar', 'brandProject'].filter(i => { const e = document.getElementById(i); return e && e.getClientRects().length; })}));
        if(r.t < 100 || r.w > 2 || r.bar.length) errs.push('چاپ ' + n + ': ' + JSON.stringify(r));
        await p.emulateMedia({media: null}); await p.setViewportSize({width: 1440, height: 900}); await p.evaluate(() => { window.dispatchEvent(new Event('afterprint')); const m = document.getElementById('ogDeskModal'); if(m) m.remove(); }); } }
    /* ۹۳۳: نوار پیشرفت سند با نام مشترک کلاس از بین نرود؛ رنگ دکمهٔ پنجرهٔ پرسش پس از باز شدن عوض نشود و فقط کار حذفی قرمز باشد */
    { const r = await p.evaluate(async () => { const o = {}, d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;right:0;width:360px'; d.innerHTML = pgxHtml({p: 40, steps: []}); document.body.appendChild(d);
        const bar = d.querySelector('.pgx-bar').getBoundingClientRect(), fill = d.querySelector('.pgx-f').getBoundingClientRect(); o.bar = bar.width > 100 && bar.height >= 2 && fill.width > 20; d.remove();
        const ask = async (t, l) => { askConfirm(t, 'x', l); const c = () => { const e = document.querySelector('#askConfirmModal .add'); return e ? getComputedStyle(e).backgroundColor : ''; }; await new Promise(z => setTimeout(z, 60)); const a = c(); await new Promise(z => setTimeout(z, 900)); const b = c(), red = document.querySelector('#askConfirmModal .add').classList.contains('danger-btn'); document.querySelector('#askConfirmModal .mini').click(); await new Promise(z => setTimeout(z, 400)); return {same: !!a && a === b, red}; };
        const u = await ask('آپلود فایل؟', 'آپلود'), x = await ask('حذف سند', 'حذف'); o.up = u.same && !u.red; o.del = x.same && x.red; return o; }).catch(e => ({err: e.message}));
      if(['bar', 'up', 'del'].some(k => !r[k])) errs.push('نوار پیشرفت و پنجرهٔ پرسش: ' + JSON.stringify(r)); }
    console.log(dev + ':', errs.length ? 'FAIL\n  ' + errs.slice(0, 8).join('\n  ') : 'ok'); bad += errs.length;
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
