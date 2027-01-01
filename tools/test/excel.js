/* آزمون خروجی اکسل: فایل بیرون از صفحه ساخته می‌شود (پس صفحه یخ نمی‌زند)، از «⋯» گوشی هم می‌آید، کامل است (بیش از ۱۰۰۰ ردیف)،
   بی Worker هم همان فایل درمی‌آید، اجازهٔ اکسل رعایت می‌شود و همهٔ خروجی‌های دیگر سایت هم از همان یک راه ساخته می‌شوند.
   استفاده: node tools/test/excel.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium } = require('playwright'), path = require('path'); const X = require(path.join(__dirname, '../../lib/xlsx-0.18.5.full.min.js')), M = require('./mocksrvPersist.js');
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', ADM = 'آقای کاوه رستمی', ENG = 'آقای بهرام نیک‌پور', en = s => String(s).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
/* ۶۰ کارگر؛ هر روز همه حاضر جز نفر آخر که همیشه غایب است. هر سه نفر یک اضافه‌کار سه‌ساعته */
const W = M.tables.workers; W.length = 0; for(let i = 0; i < 60; i++) W.push({id: i + 1, code: String(1000 + i), sort: i + 1, name: 'کارگر ' + (i + 1), role: i % 2 ? 'بنا' : 'جوشکار', active: true, join_date: '1404/01/01', shift: 'day'});
const recs = u => { const D = [...new Set((u.match(/1[34]\d\d\/\d\d\/\d\d|[۰-۹]{4}\/[۰-۹]{2}\/[۰-۹]{2}/g) || []).map(en))].sort(), ot = /worker_ot/.test(u), L = []; let id = 0;
  D.forEach(d => W.forEach((w, i) => { if(ot && i % 3) return; L.push({id: ++id, date_fa: d, worker_code: w.code, worker_name: w.name, engineer: ADM, activity: 'بتن‌ریزی', zone: 'B1', state: i === 59 ? 'off' : 'ok', t_in: i === 59 ? '' : '08:00', t_out: i === 59 ? '' : '17:00', t_start: '17:00', t_end: '20:00'}); })); return L; };
const read = async d => X.read(require('fs').readFileSync(await d.path()), {type: 'buffer', cellNF: true}), aoa = (wb, n) => X.utils.sheet_to_json(wb.Sheets[n], {header: 1, defval: ''});
(async () => {
  const b = await chromium.launch({env: Object.assign({}, process.env, {LC_ALL: 'C.UTF-8', LANG: 'C.UTF-8'})}); let n = 0, bad = 0;
  const ok = (name, v) => { n++; if(!v){ bad++; console.log('✗ ' + name); } };
  const as = async (who, o) => { const p = await (await b.newContext(Object.assign({acceptDownloads: true}, o.phone ? {viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true} : {viewport: {width: 1360, height: 900}}))).newPage(); p.setDefaultTimeout(15000);
    p.on('pageerror', e => ok('خطای صفحه (' + who + '): ' + e.message, false)); process.env.WHO = who; who === ADM ? delete process.env.NONADMIN : process.env.NONADMIN = '1'; await M.install(p);
    /* مثل سرور واقعی: هر پاسخ حداکثر ۱۰۰۰ ردیف */
    await p.route(/rest\/v1\/worker_(daily|ot)\?/, r => { const u = decodeURIComponent(r.request().url()); if(r.request().method() !== 'GET') return r.fallback(); const off = +(u.match(/offset=(\d+)/) || [])[1] || 0, lim = Math.min(1000, +(u.match(/limit=(\d+)/) || [])[1] || 1000);
      return r.fulfill({status: 200, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: JSON.stringify(recs(u).slice(off, off + lim))}); });
    await p.addInitScript(([w, nw]) => { if(nw) window.Worker = function(){ throw new Error('ندارد'); }; localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); localStorage.setItem('siteLogM.a2hs.v1', '1');
      const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return String(k).indexOf('siteLogM.tour.v1:') === 0 ? '1' : g.call(this, k); }; }, [who, !!o.noWorker]);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot'), null, {timeout: 25000}); return p; };
  const hrs = async p => { await p.evaluate(() => { switchTab('tasks'); wsSet('wrk'); }); await p.waitForFunction(() => document.querySelector('[data-wrk="hrs"]') && workersAll.length === 60); await p.evaluate(() => document.querySelector('[data-wrk="hrs"]').click());
    await p.waitForSelector('#wrkHrsXls', {state: 'attached'}); await p.evaluate(() => document.querySelector('[data-hmode="month"]').click()); await p.waitForSelector('#wrkHrsMonth table.hrs'); };
  const take = async (p, f, a) => { const d = p.waitForEvent('download'); await (typeof f === 'string' ? p.evaluate(s => document.querySelector(s).click(), f) : f(a)); const x = await d; return [await read(x), x.suggestedFilename()]; };
  const range = (wb, who) => { const S = wb.SheetNames, day = S.find(s => /^۱۴/.test(s)), c = wb.Sheets[day].F4, head = aoa(wb, day);
    ok(who + ': یک برگه برای هر روز، راست‌به‌چپ', S.length > 20 && S.includes('بازه‌ها') && wb.Workbook.Views[0].RTL === true && head[2][1] === 'کد پرسنلی' && head.length === 63);
    ok(who + ': ساعت و کد عددی‌اند', c.t === 'n' && c.z === 'hh:mm' && Math.abs(c.v - 8 / 24) < 1e-9 && wb.Sheets[day].B4.v === 1000); };

  const A = async () => {
    const p = await as(ADM, {phone: 1}); await hrs(p);
    /* از «⋯» همان صفحه، با انگشت */
    const more = p.locator('.cb-more:visible'); let hit = false; for(let k = 0; k < 20 && !hit; k++){ for(let i = 0; i < await more.count() && !hit; i++){ await more.nth(i).tap(); hit = await p.locator('.cb-pop:visible', {hasText: 'دانلود اکسل این بازه'}).count() > 0; if(!hit) await p.keyboard.press('Escape'); } if(!hit) await p.waitForTimeout(200); }
    ok('گزینهٔ اکسل در «⋯» گوشی هست', hit); if(!hit) return;
    await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(400); ok('منوی باز با resizeِ بی‌تغییر (نوار آدرس گوشی) بسته نمی‌شود', await p.locator('.cb-pop:visible').count() === 1);
    const [wb, nm] = await take(p, () => p.locator('.cb-pop:visible').getByText('دانلود اکسل این بازه').tap());
    range(wb, 'گوشی'); ok('نام فایل فارسی است', /^کارکرد کارگران - ۱۴.* تا ۱۴.*\.xlsx$/.test(nm));
    const pay = aoa(wb, 'لیست حقوق'), days = wb.SheetNames.length - 2, last = pay.find(r => r[2] === 'کارگر 60'), first = pay.find(r => r[2] === 'کارگر 1');
    ok('بیش از ۱۰۰۰ ردیف کامل می‌آید (غایبِ همیشگی همهٔ روزها غایب است)', last && last[4] === 0 && last[5] === days); ok('اضافه‌کار دو بار شمرده نمی‌شود', first && first[8] === days * 3);
    ok('ساختن فایل بیرون از صفحه است', await p.evaluate(() => !window.XLSX));
    const [w2] = await take(p, '#wrkPayXls'); ok('لیست حقوق', w2.SheetNames.join() === 'لیست حقوق' && w2.Sheets['لیست حقوق']['!autofilter'].ref === 'A3:R63');
    await p.evaluate(() => document.querySelector('[data-hmode="day"]').click()); await p.waitForTimeout(300); const [w3] = await take(p, '#wrkHrsXls'); ok('یک روز', w3.SheetNames.length === 2 && aoa(w3, 'بازه‌ها').length > 40);
    await p.context().close(); };
  const B = async () => { const p = await as(ADM, {noWorker: 1}); await hrs(p); const [wb] = await take(p, '#wrkHrsXlsM'); range(wb, 'بی Worker'); ok('بی Worker از خود صفحه', await p.evaluate(() => !!window.xlsBook)); await p.context().close(); };
  const C = async () => { const p = await as(ENG, {}); ok('مهندس اجازهٔ اکسل ندارد', await p.evaluate(() => !xlOk())); await hrs(p);
    const [wb] = await take(p, '#wrkHrsXlsM'); range(wb, 'بی‌اجازه'); ok('اطلاعات واریز در فایل بی‌اجازه نیست', !wb.SheetNames.includes('لیست حقوق'));
    let got = 0; p.on('download', () => got++); const R = await p.evaluate(async () => [await xlsSave('الف', [{name: 'الف', aoa: [['۱']]}]), await wrkHrsExcelMonth(true), await wfXlsDownload(), await ctdTemplate()]); await p.waitForTimeout(400);
    ok('بقیهٔ خروجی‌ها بی‌اجازه بسته‌اند', R.every(x => x === false) && !got); await p.context().close(); };
  /* همهٔ خروجی‌های دیگر: [نام، کار در صفحه، برگه‌ها، خانهٔ نمونه] */
  const D = async () => { const p = await as(ADM, {}); await p.waitForFunction(() => adminLoaded, null, {timeout: 20000}).catch(() => p.evaluate(() => { switchTab('admin'); })); await p.waitForFunction(() => adminLoaded); await p.evaluate(() => wrkLoadWorkers());
    const L = [['پرونده‌ها', () => ctdExport(), ['تماس پیمانکاران'], 'نام پیمانکار'], ['الگوی پرونده‌ها', () => ctdTemplate(), ['پرونده‌ها', 'راهنما']], ['فعالیت‌ها', () => txExport(), ['فعالیت‌های اجرایی', 'راهنما']],
      ['دفتر فنی', () => admExportXls('all'), ['قرارداد']], ['فرم گزارش', () => xlsTemplate(), ['راهنما', 'فعالیت‌ها', 'موانع', 'ماشین‌آلات']], ['کارگران', () => wrkXlsDownload('man'), ['کارگران']], ['مالی', () => wfXlsDownload(), ['مالی']],
      ['انتقال مصالح', () => wrkXlsDownload('mat'), ['انتقال مصالح']], ['روزانه', () => wrkXlsDownload('daily'), ['روزانه']], ['متره', () => mqXls('base'), ['داده پایه']], ['نمونهٔ ورود', () => xlWrite(XL_SPECS['doc:letter'], [], true), null],
      ['دادهٔ یک بخش', () => xlWrite(XL_SPECS['doc:letter'], XL_SPECS['doc:letter'].rows, false), null], ['گزارش روزانه', () => exportExcel({date: '1405/01/01', groups: [{engineer: 'الف', rows: [{c: 'ب', o: 2, s: 3}]}], tO: 2, tS: 3, issues: [], machines: []}), ['فعالیت‌ها', 'موانع']], ['مرکز گزارش', () => rcRun(RC_LIST[0].k, 'xls'), null]];
    /* مرورگر بیش از ۱۰ دانلود در یک ثانیه از یک صفحه را بی‌صدا رد می‌کند؛ میان دو دانلود کمی صبر، مثل کاربر واقعی */
    for(const [t, f, S] of L){ await p.waitForTimeout(150); try{ const [wb] = await take(p, g => p.evaluate(g), f); ok(t + ': برگه‌ها ' + wb.SheetNames.join('، '), S ? S.every(s => wb.SheetNames.some(x => x.indexOf(s) === 0)) : wb.SheetNames.length > 1 && wb.SheetNames.includes('راهنما')); ok(t + ': سرستون دارد', aoa(wb, wb.SheetNames[0]).some(r => r.some(Boolean))); }
      catch(e){ ok(t + ': ' + e.message.split('\n')[0] + ' · ' + await p.evaluate(() => [...document.querySelectorAll('#dlg, .dlg, .modal')].filter(x => x.offsetParent).map(x => x.innerText.slice(0, 120)).join('|')), false); } }
    ok('هیچ خروجی‌ای کتابخانه را در صفحه بار نکرد', await p.evaluate(() => !window.XLSX));
    /* خواندن فایل: کتابخانه همان لحظه می‌آید */
    ok('برای خواندن فایل بار می‌شود', await p.evaluate(async () => await xlEnsure() && !!window.XLSX.read)); await p.context().close(); };
  /* ظاهر و رفت‌وبرگشت: هر فایلی که سایت می‌دهد، همان را هم بی‌دست‌کاری می‌خواند؛ با همهٔ سطرهای عنوان و جمعِ بالای سرستون */
  const F = async () => { const p = await as(ADM, {}); await p.waitForFunction(() => adminLoaded, null, {timeout: 20000}).catch(() => p.evaluate(() => { switchTab('admin'); })); await p.waitForFunction(() => adminLoaded);
    await p.evaluate(async () => { await xlEnsure(); const real = window.URL.createObjectURL; window.__bl = null; URL.createObjectURL = b => { if(b.type.indexOf('spreadsheetml') > 0) window.__bl = b; return real.call(URL, b); };
      HTMLAnchorElement.prototype.click = function(){}; window.__mk = async f => { window.__bl = null; await f(); if(!window.__bl) throw new Error('فایلی ساخته نشد'); return new File([window.__bl], 'x.xlsx'); }; });
    const raw = async f => X.read(Buffer.from(await p.evaluate(f), 'base64'), {type: 'buffer', bookFiles: true}), b64 = "const f = async g => { const u = new Uint8Array(await (await __mk(g)).arrayBuffer()); let s = ''; u.forEach(c => { s += String.fromCharCode(c); }); return btoa(s); };";
    const tx = (wb, re) => wb.keys.filter(k => re.test(k)).map(k => Buffer.from(wb.files[k].content || '').toString('utf8')).join('');
    const w1 = await raw(b64 + "f(() => xlWrite(XL_SPECS['doc:statement'], [], true))"), st = tx(w1, /styles\.xml$/), sh = tx(w1, /sheet1\.xml$/);
    ok('همه‌جا فونت نازنین، و در کل فایل فقط یک رنگ زمینه برای سرستون', (st.match(/<name val="([^"]+)"/g) || []).every(x => x.includes('B Nazanin')) && (st.match(/<fgColor /g) || []).length === 1);
    ok('فرم خام: راست‌به‌چپ، سرستون ثابت، فهرست کشویی، چاپ A4', /rightToLeft="1"/.test(sh) && /state="frozen"/.test(sh) && /type="list"/.test(sh) && /paperSize="9"/.test(sh) && w1.SheetNames[0] === 'صورت وضعیت' && w1.Workbook.Sheets.find(x => x.name === 'فهرست‌ها').Hidden === 1);
    const sp = await p.evaluate(async () => { const out = []; for(const k of Object.keys(XL_SPECS)){ const S = XL_SPECS[k]; if(!S.cols) continue; for(const t of [true, false]){ if(!t && S.custom && S.custom.exp) continue;
        try{ const R = t ? [] : typeof S.rows === 'function' ? await S.rows() : S.rows || [], src = xlFit(S, await xlLoadFile(await __mk(() => xlWrite(S, R, t)))), s = src.sheets[src.si], got = s.aoa.slice(src.hi + 1).filter(r => r.some(Boolean)).length;
          if(src.map.some(x => x < 0) || new Set(src.map).size !== src.map.length || got !== R.filter(o => S.cols.some(c => { const v = c.out ? c.out(o) : o[c.k]; return v != null && v !== ''; })).length) out.push(k + (t ? ' فرم ' : ' داده ') + JSON.stringify(src.map) + ' ' + got + '/' + R.length); }catch(e){ out.push(k + ': ' + e.message); } } } return {n: Object.keys(XL_SPECS).length, out}; });
    ok('همهٔ فرم‌ها و داده‌های «ورود از اکسل» دوباره خوانده می‌شوند (' + sp.n + ') ' + sp.out.slice(0, 4).join(' | '), sp.n > 10 && !sp.out.length);
    const o = await p.evaluate(async () => { const rd = async (f, x) => XLSX.read(await f.arrayBuffer(), Object.assign({type: 'array'}, x)), A = (wb, i) => xlsPlain(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[i || 0]], {header: 1, raw: false, defval: ''})), R = {};
      const t = txParse(A(await rd(await __mk(txExport)))); R.tx = !t.err && t.rows.length === (await txRows()).length && Object.keys(t.cols).length >= 11;
      const e = ctdEntities(), c = ctdParseRows(A(await rd(await __mk(ctdExport)))); R.ctd = !c.err && c.rows.length === e.length && c.rows.every(r => e.some(y => y.canon === r.name)); R.ctl = c.rows[0].line > 2;
      R.ctt = ctdParseRows(A(await rd(await __mk(ctdTemplate)))).rows.length === 0;
      const w = await rd(await __mk(xlsTemplate), {cellDates: true}), q = xlsRows(w, 'فعالیت‌ها'); R.rep = q.length === 1 && !!xlsStr(q[0], 'تاریخ') && xlsRows(w, 'موانع').length === 1;
      const L = [{t: 'i', c: '0101', n: 'آرماتوربندی', u: 'kg', p: '1250000'}, {t: 's', c: '0102', n: 'بتن', u: 'm³', p: '9800000'}], z = await cbhXlRead(await __mk(() => cbhXlForm('نبود', L))); R.cbh = z.length === 2 && ['0101', '0102'].every(k => z.some(x => String(x.c) === k)) && z.some(x => +toEn(String(x.p)).replace(/[^\d]/g, '') === 9800000); R.cbhv = JSON.stringify(z);
      return R; });
    ok('فعالیت‌ها رفت و برگشت', o.tx); ok('پرونده‌ها رفت و برگشت', o.ctd && o.ctl); ok('فرم خالی پرونده‌ها ردیف ساختگی ندارد', o.ctt); ok('فرم گزارش روزانه خوانده می‌شود', o.rep); ok('جدول بها رفت و برگشت ' + o.cbhv, o.cbh);
    await p.context().close(); };
  /* نقش از محیط خوانده می‌شود؛ پس مدیرها با هم و مهندس جدا */
  await Promise.all([A(), B(), D()]); await C(); delete process.env.NONADMIN; await F();
  await b.close(); console.log('excel: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
