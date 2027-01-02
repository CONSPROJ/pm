/* آزمون خانه: چهار زبانه، تختهٔ روند کار (کشیدن، شروع، علامت شخصی سند)، هفته، فیلتر، دسترسی زبانه‌ها برای کاربر عادی، چیدمان ذخیره‌شدهٔ قدیمی، گوشی
   استفاده: node tools/test/home.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium } = require('playwright'); const M = require('./mocksrvPersist.js');
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ADM = 'آقای کاوه رستمی', USR = 'آقای آرش صدری';
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0;
  const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } };
  const open = async (who, vp, pre) => { process.env.WHO = who; who === ADM ? delete process.env.NONADMIN : process.env.NONADMIN = '1';
    const p = await (await b.newContext({viewport: vp, hasTouch: vp.width < 500})).newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => ok('خطای صفحه (' + who + '): ' + e.message, false)); await M.install(p);
    await p.addInitScript(([w, pre]) => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1'); if(pre && !localStorage.getItem('t0')){ localStorage.setItem('t0', '1'); localStorage.setItem(pre[0], pre[1]); }
      const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; }, [who, pre]);
    await p.goto(URL_); await p.waitForFunction(() => document.querySelector('#homeView .hmt-c') && homeAt && !document.getElementById('pmBoot'), null, {timeout: 25000}); return p; };
  const until = async (p, f, a) => { try{ await p.waitForFunction(f, a, {timeout: 9000}); return true; }catch(e){ return false; } };
  const tabs = p => p.evaluate(() => Array.from(document.querySelectorAll('#homeView [data-hmt]')).map(x => x.dataset.hmt).join());

  /* پشت سر هم: کاربر جاری سرور آزمایشی یکی است */
  const parts = [
    (async () => { /* مدیر، دسکتاپ */
      const p = await open(ADM, {width: 1440, height: 900}); ok('هر چهار زبانه برای مدیر', await until(p, () => Array.from(document.querySelectorAll('#homeView [data-hmt]')).map(x => x.dataset.hmt).join() === 'kart,site,band,team'));
      const r = await p.evaluate(() => { tqCtx.I = null; const O = hmbLanes(true), all = O.my.length + O.go.length + O.ot.length + O.later.length; return {all, q: tqGet().length, em: document.querySelectorAll('#homeView .hmt-co').length}; });
      ok('هیچ موردی از صف در تخته گم نمی‌شود', r.all === r.q); ok('عدد سربرگ همان ستون نوبت شماست', await until(p, () => { const h = (toEn((document.querySelector('#homeView [data-hmt="kart"] em') || {textContent: ''}).textContent).match(/\d+/) || [])[0], n = hmbLanes(true).my.length; return !n || +h === n; })); ok('چهار ستون', r.em === 4);
      ok('سربرگ: هوا و عکس‌های کارگاه، هشدار بارندگی', await p.evaluate(async () => { const L = wxLoc(), t = [0, 1, 2, 3, 4].map(i => new Date(Date.now() + i * 864e5).toISOString().slice(0, 10)), v = x => t.map(() => x);
        localStorage.setItem(WX_K, JSON.stringify({key: JSON.stringify([L.pid, L.lat, L.lng, L.city]), at: Date.now(), place: 'x', cur: {temperature_2m: 9, weather_code: 1}, daily: {time: t, weather_code: v(61), temperature_2m_max: v(11), temperature_2m_min: v(8), precipitation_sum: v(3), precipitation_probability_max: v(70), wind_speed_10m_max: v(5)}}));
        const u = 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=', G = [1, 2, 3, 4, 5, 6].map(i => ({a: {url: u + '#' + i, full: u + '#' + i, ext: 'gif', name: i + '.gif'}, t: 'کار ' + i, fl: 'طبقه ' + i, d: '1405/09/0' + i, src: 'rep'})), o = window.glHeroPics; window.glHeroPics = () => G; hmtPaint();
        const H = document.querySelector('#homeView .hmt-hr'), r = H.querySelectorAll('.hmt-ph button').length === 4 && H.querySelectorAll('.hmt-wx .d > span').length === 4 && !!H.querySelector('.hmt-wx small.w') && !!H.querySelector('.bg img'); window.glHeroPics = o; hmtPaint(); return r; }));
      /* شروع کار از خود تخته: وضعیت واقعی فعالیت عوض می‌شود و ستونش هم */
      const id = await p.evaluate(() => { const x = tqGet().find(y => hmbTask(y) && hmbLane(y, hmbMarks()) === 'my'); return x && x.id; });
      if(id){ await p.evaluate(id => hmbMove(tqGet().find(y => y.id === id), 'go'), id); ok('کشیدن کار به «در دست انجام» وضعیت را عوض می‌کند', await until(p, id => taskStatus(taskById(id)).cls === 'doing' && hmbLanes(true).go.some(x => x.id === id), id)); }
      /* سند فقط علامت شخصی می‌خورد، نه تغییر وضعیت */
      const d = await p.evaluate(() => { const x = tqGet().find(y => !hmbTask(y) && y.go && hmbLane(y, hmbMarks()) === 'my'); if(!x) return null; hmbMove(x, 'go'); const a = hmbLane(x, hmbMarks()); hmbMove(x, 'my'); return a + hmbLane(x, hmbMarks()); }); ok('علامت شخصی سند می‌رود و برمی‌گردد', d === null || d === 'gomy');
      /* کلیک کارت همان مورد را باز می‌کند */
      await p.evaluate(() => { const x = Array.from(document.querySelectorAll('#homeView .hmt-co [data-hmbk^="task:"] .hmt-cm'))[0]; if(x) x.click(); }); ok('کارت فعالیت باز می‌شود', await until(p, () => { const m = document.getElementById('ctProfModal'); return m && !m.hidden && !!m.querySelector('.ckc') || !document.querySelector('#homeView [data-hmbk^="task:"]'); }));
      await p.evaluate(() => document.querySelectorAll('.modal-bg').forEach(m => { m.hidden = true; }));
      await p.click('#homeView [data-hmbf="*"]'); await p.locator('.cb-pop.in [data-hmbk1]').nth(1).click(); ok('فیلتر فقط یک نوع را نگه می‌دارد', await p.evaluate(() => !!hmb.sk && document.querySelector('.cb-pop.in .flt-o.on').dataset.hmbk1 === hmb.sk && (L => L.my.concat(L.go, L.ot).every(x => x.sk === hmb.sk))(hmbLanes()))); await p.evaluate(() => { cbShut(); hmb.sk = ''; hmtPaint(); }); await until(p, () => !document.querySelector('.cb-pop.in'));
      await p.click('#homeView [data-hmbv="week"]'); ok('هفته: دیرکرده و پنج روز، امروز اول', await p.evaluate(() => document.querySelectorAll('#homeView .hmt-wk > section').length === 6 && !!document.querySelector('#homeView .hmt-wk .td')));
      await p.click('#homeView [data-hmbn="1"]'); ok('پنج روز بعد', await p.evaluate(() => document.querySelectorAll('#homeView .hmt-wk > section').length === 5 && !document.querySelector('#homeView .hmt-wk .td')));
      for(const k of (await tabs(p)).split(',')){ await p.click('#homeView [data-hmt="' + k + '"]'); ok('زبانهٔ ' + k + ' محتوا دارد', await until(p, k => { const x = document.querySelector('#homeView .hmt-bd'); return x && x.dataset.hmtk === k && x.textContent.trim().length > 30; }, k)); }
      await p.evaluate(() => { switchTab('admin'); window.hmtOpen('team', 1); }); ok('«تیم من» از میز کار زبانهٔ تیم را باز می‌کند', await until(p, () => document.querySelector('#homeView .hmt-bd').dataset.hmtk === 'team')); await p.click('#homeView [data-hmt="kart"]');
      ok('هیچ «undefined» یا «NaN» روی خانه نیست', !/undefined|NaN|null/.test(await p.evaluate(() => document.getElementById('homeView').innerText)));
      await p.reload(); await p.waitForSelector('#homeView .hmt-wk'); ok('نمای هفته پس از باز کردن دوباره می‌ماند', true); }),
    (async () => { /* کاربر عادی: زبانهٔ بی‌اجازه نیست؛ چیدمان قدیمی به‌روز می‌شود و «کارهای من» اول می‌آید */
      const p = await open(USR, {width: 1280, height: 850}, ['siteLogM.homeLay.p1.' + 'x', '{}']); const t = await tabs(p), g = await p.evaluate(() => ({site: hmSite() && (hmG.site() || hmCan('write.daily')), band: hmG.tasks() || hmG.fin() || hmG.docs()})); ok('زبانه‌ها همان اجازه‌ها', /site/.test(t) === !!g.site && /band/.test(t) === !!g.band && /^kart/.test(t));
      const m = await p.evaluate(() => { localStorage.setItem(hlKey(), JSON.stringify({p: 'mgr', o: ['hero', 'band', 'kart', 'prj', 'quick'], h: ['prj'], v: 3, a: 0})); const a = window.homeLayOrder(); localStorage.setItem(hlKey(), JSON.stringify({p: 'min', o: ['hero', 'dq', 'kart'], h: ['band'], v: 3, a: 0})); const b = window.homeLayOrder(); return [a.slice(0, 4).join(), b.join()]; });
      ok('چیدمان قدیمی: کارهای من اول، زبانه‌های تازه اضافه', m[0] === 'hero,kart,site,band'); ok('مینیمال ساده می‌ماند', !/site|team|band/.test(m[1])); }),
    (async () => { /* گوشی */
      const p = await open(ADM, {width: 390, height: 844}); ok('گوشی: هر چهار بخش زیر هم، بی‌زبانه', await until(p, () => Array.from(document.querySelectorAll('#homeView .hmt-sc')).map(x => x.dataset.hmtk).join() === 'kart,site,band,team' && !document.querySelector('#homeView [data-hmt]')));
      ok('گوشی: چهار ستون در یک ردیف کشیدنی', await p.evaluate(() => { const k = document.querySelector('#homeView .hmt-kb'); return k.querySelectorAll('.hmt-co').length === 4 && k.scrollWidth > k.clientWidth * 2; }));
      ok('گوشی: کارت بالا کوتاه و بی‌آمار است', await p.evaluate(() => { const h = document.querySelector('#homeView .phh'); return !!h && h.offsetHeight <= 84 && !document.querySelector('#homeView .smy'); }));
      await p.evaluate(() => window.hmtOpen('team', 1)); ok('گوشی: «تیم من» تا بخش تیم می‌رود', await until(p, () => { const r = document.querySelector('#homeView .hmt-sc[data-hmtk="team"]').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }));
      await p.click('#homeView [data-hmbv="week"]'); await p.locator('#homeView [data-hmbw]').nth(2).click(); ok('گوشی: روز هفته', await p.evaluate(() => hmb.day === 2 && document.querySelectorAll('#homeView .hmt-wd .on').length === 1));
      ok('گوشی: پیمایش افقی ندارد', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); })];
  for(const f of parts) await f();
  console.log('home: ' + n + ' بررسی، ' + bad + ' ایراد'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message.split('\n')[0]); process.exit(1); });
