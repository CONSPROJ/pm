/* آزمون فونت سایت: بستهٔ zip → جدا شدن فایل متغیر، سنجش، نمونه، آزمایش روی همین دستگاه؛ فعال کردن برای همه (فرستادن و بازخوانی فایل)،
   نشستن در بار بعد پیش از ورود داده، رسیدن به کاربر دیگر، چاپ، برداشتن. فایل‌ها قلم‌های آزاد خود سایت‌اند. سرور ساختگیِ ماندگار.
   استفاده: node tools/test/font.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium, devices } = require('playwright'), fs = require('fs'), path = require('path'), zip = require('./zip-lite.js'), M = require('./mocksrvPersist.js');
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', A = 'آقای کاوه رستمی', B = 'آقای بهرام نیک‌پور', F = n => fs.readFileSync(path.join(__dirname, '../../lib/fonts/' + n)), VZ = F('vazirmatn-33.0.3-wght.woff2'), DM = F('dm-mono-5.2.5-400.woff2');
const PACK = zip({'Webfonts/woff2/NemunehVF.woff2': VZ, 'Webfonts/woff2/Nemuneh-Regular.woff2': VZ, 'Webfonts/woff2/NemunehFaNum-Regular.woff2': VZ, 'license.txt': Buffer.from('x')});
const FILES = new Map(); let block = false;
(async () => {
  const b = await chromium.launch(); let n = 0, bad = 0, p; const ok = (t, v) => { n++; if(!v){ bad++; console.log('✗ ' + t); } };
  const until = async f => { for(let i = 0; i < 100; i++){ if(await Promise.resolve(f()).catch(() => 0)) return true; await p.waitForTimeout(100); } return false; }, ev = (f, a) => p.evaluate(f, a), E = '#fntModal ';
  const open = async (who, ctx) => { process.env.WHO = who; const o = !ctx; if(o) ctx = await b.newContext(); if(p) await p.close(); p = await ctx.newPage(); p.setDefaultTimeout(9000); if(process.env.DARK) await p.emulateMedia({colorScheme: 'dark'});
    p.on('pageerror', e => ok('خطای صفحه: ' + e.message, false)); p.on('dialog', d => { ok('پنجرهٔ خام مرورگر', false); d.dismiss(); }); await M.install(p);
    await p.route(/supabase\.co\/storage\/v1\/object\//, async r => { const q = r.request(), k = q.url().replace(/^.*\/object\/(public\/)?/, '').split(/[?#]/)[0], H = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*'};
      if(q.method() === 'OPTIONS') return r.fulfill({status: 204, headers: H}); if(q.method() === 'POST'){ FILES.set(k, q.postDataBuffer()); return r.fulfill({status: 200, headers: H, body: '{}'}); }
      return FILES.has(k) && !block ? r.fulfill({status: 200, headers: H, contentType: 'font/woff2', body: FILES.get(k)}) : r.fulfill({status: 404, headers: H, body: ''}); });
    await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, who);
    await p.goto(URL_); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 25000}); return ctx; };
  const win = async () => { await ev(() => { window.acOpen('prj'); }); await p.locator('#acM [data-acrun="font"]').click(); await p.waitForSelector(E + '.fnt-r'); await until(() => ev(() => !document.querySelector('.fnt.busy'))); };
  const pick = async (s, files) => { const [c] = await Promise.all([p.waitForEvent('filechooser'), p.locator(E + '[data-fntpick="' + s + '"]').click()]); await c.setFiles(files); await until(() => ev(() => !document.querySelector('.fnt.busy'))); };
  const row = i => p.locator(E + '.fnt-r').nth(i).textContent(), shown = () => ev(() => getComputedStyle(document.body).fontFamily), over = () => ev(() => document.documentElement.scrollWidth - innerWidth);

  /* ۱) انتخاب بسته و نمونه */
  let ctx = await open(A); ok('پیش از انتخاب: وزیرمتن', /^"?Vazirmatn/.test(await shown())); await win(); ok('بی‌تغییر، ذخیره بسته است', await p.isDisabled(E + '[data-fntgo]'));
  await pick('t', [{name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('سلام')}]); ok('فایل نامربوط پیام روشن می‌دهد', /فونت نیست/.test(await p.textContent('#msgModal'))); await p.keyboard.press('Escape'); await until(() => ev(() => { const m = document.getElementById('msgModal'); return !m || m.hidden || !m.offsetWidth; }));
  await pick('t', [{name: 'Nemuneh.zip', mimeType: 'application/zip', buffer: PACK}]); let t = await row(0); ok('نام و سنجش بسته', /Nemuneh/.test(t) && /همهٔ حروف/.test(t) && /همهٔ وزن‌ها در یک فایل/.test(t) && /هم‌عرض/.test(t));
  const fit = await ev(() => fnt.S.t.m); ok('هم‌اندازه با فونت سایت (همان قلم: ۱۰۰٪)', Math.abs(fit[0] - 100) < 1.5);
  await pick('h', [{name: 'Latin-Regular.woff2', mimeType: 'font/woff2', buffer: DM}]); t = await row(1); ok('حروف نداشتهٔ فونت گفته می‌شود', /در فونت نیست/.test(t) && /فقط یک وزن/.test(t));
  for(const v of ['card', 'print', 'list']){ await p.click(E + '[data-fntv="' + v + '"]'); ok('نمونهٔ ' + v, await p.locator(E + '.fnt-v > div').count() === 1); }
  ok('نمونه با فونت تازه و فونت فعلی', /PmTryT/.test(await ev(() => document.querySelector('.fnt-v').style.fontFamily)) && (await p.click(E + '[data-fntcmp="old"]'), !/PmTry/.test(await ev(() => document.querySelector('.fnt-v').style.fontFamily)))); ok('پنجره بیرون نزد', await over() <= 1);
  /* ۲) آزمایش: فقط همین صفحه؛ برگشت همان انتخاب‌ها را دارد */
  await p.click(E + '[data-fnttry]'); await p.waitForSelector('#fntBar'); ok('آزمایش روی کل سایت', await until(async () => /PmText/.test(await shown())) && !FILES.size); await p.click('#fntBar [data-fntback]'); await p.waitForSelector(E + '.fnt-r'); ok('برگشت با همان انتخاب', /Nemuneh/.test(await row(0)) && /^"?Vazirmatn/.test(await shown()));
  /* ۳) فضای فایلی که اجازهٔ خواندن نمی‌دهد: چیزی عوض نمی‌شود */
  await p.click(E + '[data-fntrm="h"]'); await p.click(E + '[data-fntz="l"]'); block = true; await p.click(E + '[data-fntgo]'); ok('خطای خواندن فایل گفته می‌شود', await until(async () => /خوانده نمی‌شود/.test(await p.textContent('#msgModal')))); ok('فونت سایت دست نخورد', /^"?Vazirmatn/.test(await shown())); block = false; await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  /* ۴) فعال کردن برای همه */
  await p.click(E + '[data-fntgo]'); ok('فونت نشست', await until(async () => /^"?PmText/.test(await shown()))); ok('فایل فرستاده شد', FILES.size >= 1); ok('اندازهٔ پیش‌فرض نشست', await until(() => ev(() => document.documentElement.style.zoom === '1.08'))); ok('دکمه پس از ذخیره بسته', await until(() => p.isDisabled(E + '[data-fntgo]')));
  /* بار بعد در همین مرورگر، بی‌آنکه فضای فایل‌ها جواب بدهد: از حافظه و پیش از نمایش صفحه */
  block = true; await open(A, ctx); ok('بار بعد از حافظهٔ مرورگر', /^"?PmText/.test(await shown()) && await ev(() => document.fonts.check('700 16px PmText'))); block = false;
  ok('برگهٔ چاپی هم همان فونت', await ev(() => getComputedStyle(document.documentElement).getPropertyValue('--ffp').includes('PmText')));
  /* کاربر دیگر، دستگاه تازه، گوشی: اندازهٔ شخصی مقدم است */
  const c2 = await b.newContext({...devices['iPhone 13']}); await c2.addInitScript(() => localStorage.setItem('siteLogM.prefs.v1', '{"zoom":"s"}')); await open(B, c2); ok('کاربر دیگر هم می‌بیند', await until(async () => /^"?PmText/.test(await shown()))); ok('اندازهٔ شخصی می‌ماند', await ev(() => document.documentElement.style.zoom === '0.92')); ok('گوشی پهن نشد', await over() <= 1);
  /* ۵) برداشتن */
  await open(A, await b.newContext({...devices['iPhone 13']})); await until(async () => /PmText/.test(await shown())); await win(); ok('فونت فعلی در پنجره', /Nemuneh/.test(await row(0))); ok('گوشی: پنجره بیرون نزد', await over() <= 1);
  await p.click(E + '[data-fntrst]'); await p.click(E + '[data-fntz="m"]'); await p.click(E + '[data-fntgo]'); ok('برگشت به وزیرمتن', await until(async () => /^"?Vazirmatn/.test(await shown()) && await ev(() => !document.documentElement.style.zoom)));
  await b.close(); console.log('font: ' + n + ' بررسی، ' + bad + ' خطا'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
