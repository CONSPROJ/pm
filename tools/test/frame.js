/* قاب دسکتاپ: دو شکل نوار بالا، پنهان و پیدا کردن بخش‌ها، ترتیب، پیش‌فرض مدیر برای بقیه، و اینکه بخش پنهان هنوز پیدا می‌شود */
const { chromium } = require('playwright'); const M = require('./mocksrvPersist.js');
const URL = process.argv[2] || 'http://localhost:8799/index.html', bad = []; const ok = (c, t) => { if(!c) bad.push(t); };
async function open(b, who, size){ const c = await b.newContext({viewport: size || {width: 1440, height: 900}}), p = await c.newPage(); p.on('pageerror', e => bad.push('خطا: ' + e.message)); await M.install(p);
  await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(k) ? '1' : g.call(this, k); }; }, who);
  await p.goto(URL); await p.waitForFunction(() => window.__listsSrv && listNames().length > 3 && !document.getElementById('pmBoot') && (innerWidth < 1180 || document.querySelector('#frSide .fr-r')), null, {timeout: 40000}); await p.waitForTimeout(800); return p; }
const names = p => p.evaluate(() => Array.from(document.querySelectorAll('.fr-n')).map(n => n.dataset.frn));
(async () => { const b = await chromium.launch(), WHO = process.env.WHO || 'آقای کاوه رستمی'; process.env.WHO = WHO;
  const p = await open(b, WHO), vis = s => p.locator(s).first().isVisible(), at = () => p.evaluate(() => frAt());
  ok(!await vis('#tabBar') && !await vis('.app-head') && await vis('#frTop'), 'نوار قدیمی هنوز روی دسکتاپ دیده می‌شود');
  { const m = await p.evaluate(() => ({oy: getComputedStyle(document.documentElement).overflowY, col: getComputedStyle(document.documentElement).scrollbarColor.includes('rgba(255, 255, 255'), sh: getComputedStyle(document.getElementById('frSide')).boxShadow !== 'none'}));
    ok(m.oy === 'scroll' && m.col, 'جای نوار اسکرول ثابت نیست؛ ستون میان صفحهٔ کوتاه و بلند می‌پرد'); ok(m.sh, 'سایهٔ نرم ستون نیست'); }
  /* رفتن با کلیک واقعی: بخش، زیربخش، زبانهٔ بالا */
  await p.click('.fr-n[data-frn="tasks"] > .fr-r'); await p.waitForTimeout(700); ok((await at()).sec === 'tasks' && !(await at()).it, 'میز کار باز نشد');
  ok(await p.evaluate(() => document.querySelector('.fr-t.on').textContent.includes('همهٔ بخش‌ها')), 'زبانهٔ «همهٔ بخش‌ها» باز نشد');
  await p.mouse.move(600, 500); await p.hover('.fr-n[data-frn="tasks"] > .fr-r'); await p.waitForSelector('#frFly .fr-i[data-fr="w:crew"]', {timeout: 3000}).catch(() => bad.push('زیربخش‌ها با ماوس باز نشد')); await p.waitForTimeout(400);
  ok(await p.evaluate(() => { const f = document.getElementById('frFly').getBoundingClientRect(), s = document.getElementById('frSide').getBoundingClientRect(); return f.right <= s.left + 1 && f.top >= 0 && f.bottom <= innerHeight && f.left >= 0; }), 'پنجرهٔ زیربخش‌ها از صفحه یا ستون بیرون زده');
  await p.click('#frFly .fr-i[data-fr="w:crew"]'); await p.waitForTimeout(700); ok((await at()).it === 'w:crew' && !await p.$('#frFly'), 'زیربخش از ستون باز نشد');
  /* صفحه‌کلید: جهت باز می‌کند، Escape می‌بندد و برمی‌گردد؛ ماوس که رفت پنجره بسته شود */
  await p.focus('.fr-n[data-frn="docs"] > .fr-r'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(200); ok(await p.evaluate(() => !!document.activeElement.closest('#frFly')), 'کلید جهت زیربخش‌ها را باز نکرد'); await p.keyboard.press('Escape'); ok(await p.evaluate(() => !document.getElementById('frFly') && document.activeElement.dataset.fr === 'docs'), 'Escape به ستون برنگشت');
  await p.mouse.move(600, 500); await p.hover('.fr-n[data-frn="view"] > .fr-r'); await p.waitForSelector('#frFly', {timeout: 3000}).catch(() => {}); await p.mouse.move(120, 850); await p.waitForTimeout(600); ok(!await p.$('#frFly'), 'پنجرهٔ زیربخش‌ها پس از رفتن ماوس باز ماند');
  /* «ثبت» در ستون و علامتش درست وسط دکمه */
  ok(await p.evaluate(() => { const b = document.querySelector('#frSide .fr-add'), s = b && b.querySelector('svg').getBoundingClientRect(), r = b && b.getBoundingClientRect(); return !!b && !document.querySelector('#frTop [data-frb="tabWrite"]') && Math.abs((s.left + s.right) - (r.left + r.right)) < 1.1 && Math.abs((s.top + s.bottom) - (r.top + r.bottom)) < 1.1; }), 'دکمهٔ «ثبت» در ستون نیست یا علامتش وسط نیست');
  await p.click('.fr-t[data-fr="w:tasks"]'); await p.waitForTimeout(700); ok((await at()).it === 'w:tasks' && await p.evaluate(() => document.querySelector('.fr-t.on').dataset.fr === 'w:tasks'), 'زبانهٔ بالا بخش را عوض نکرد');
  /* زبانهٔ روشن درست روی ردیف باز نشسته باشد */
  ok(await p.evaluate(() => { const m = document.querySelector('.fr-mk').getBoundingClientRect(), r = document.querySelector('.fr-n > .fr-r.on > i').getBoundingClientRect(), t = document.querySelector('.fr-tmk').getBoundingClientRect(), a = document.querySelector('.fr-t.on').getBoundingClientRect(); return Math.abs(m.top - r.top) < 2 && Math.abs(m.left - r.left) < 2 && Math.abs(t.left - a.left) < 2 && Math.abs(t.width - a.width) < 2; }), 'زبانهٔ روشن روی بخش باز نیست');
  /* شب: ستون از صفحه جدا دیده شود و نوشتهٔ بخش باز روی زمینه‌اش خوانا باشد؛ «کپسول جدا» از لبهٔ صفحه فاصله دارد */
  ok(await p.evaluate(async () => { const H = document.documentElement, was = H.dataset.theme, q = s => document.querySelector(s), W = () => new Promise(z => setTimeout(z, 400)), cv = document.createElement('canvas').getContext('2d', {willReadFrequently: true});
    const lum = c => { cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const [r, g, b] = Array.from(cv.getImageData(0, 0, 1, 1).data).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }, st = s => getComputedStyle(q(s));
    H.dataset.theme = 'dark'; await W(); const night = cr(st('.fr-side').backgroundColor, st('.fr-mk').backgroundColor) > 1.35 && cr(st('.fr-n > .fr-r.on > i').color, st('.fr-mk').backgroundColor) > 7; H.dataset.theme = was;
    const m = q('.fr-mk').getBoundingClientRect(), sd = q('.fr-side').getBoundingClientRect(), t = q('.fr-tmk').getBoundingClientRect(), tp = q('.fr-top').getBoundingClientRect();
    return night && m.left - sd.left > 8 && sd.right - m.right > 8 && t.top - tp.top > 2 && tp.bottom - t.bottom > 2 && [...document.querySelectorAll('.fr-t[data-fr]')].every(x => x.querySelector('svg')); }), 'حالت شب، کپسول بخش باز یا نشان زبانه‌ها درست نیست');
  await p.click('.fr-t.lead'); await p.waitForTimeout(600); await p.click('.fr-t[data-fr="hub:fld"]'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.querySelector('#wsList .hub-ro.on').dataset.hubro === 'fld' && [...document.querySelectorAll('#wsList .hub-sc .hub-l')].length > 1 && [...document.querySelectorAll('#wsList .hub-sc [data-ws].hub-l')].every(x => WS_GOF[x.dataset.ws] === 'fld') && document.querySelector('.fr-t.on').dataset.fr === 'hub:fld' && !document.querySelector('#wsBar').getClientRects().length), 'میز کار فقط همان دسته را نشان نداد');
  await p.click('.fr-n[data-frn="view"] > .fr-r'); await p.waitForTimeout(700); const vh = await p.locator('.fr-t[data-fr^="vhub:"]').nth(1).getAttribute('data-fr'); await p.click('.fr-t[data-fr="' + vh + '"]'); await p.waitForTimeout(400); ok(await p.evaluate(k => document.querySelector('#panelView .hub-ro.on').dataset.hubro === k && document.querySelectorAll('#panelView .hub-sc .hub-l').length > 0, vh.slice(5)), 'گزارش‌ها فقط همان دسته را نشان نداد');
  await p.click('.fr-n[data-frn="docs"] > .fr-r'); await p.waitForTimeout(700); await p.click('.fr-t[data-fr="a:letter"]'); await p.waitForTimeout(600); ok((await at()).it === 'a:letter', 'نامه‌ها از زبانهٔ بالا باز نشد');
  /* چیدمان: نوار «امروز پروژه»، پنهان کردن، ترتیب */
  await p.click('[data-frmenu]'); await p.click('[data-frcfg]'); await p.click('[data-frctop="day"]'); await p.waitForTimeout(200); ok(await vis('.fr-day .fr-c'), 'نوار «امروز پروژه» نیامد');
  await p.click('.frc-sw:has([data-frcsw="view"])'); await p.click('[data-frcup="files"]'); await p.waitForTimeout(200);
  let N = await names(p); ok(!N.includes('view'), 'بخش پنهان هنوز در ستون است'); ok(N.indexOf('files') === N.indexOf('docs') + 1, 'ترتیب عوض نشد: ' + N);
  await p.click('[data-frcx="docs"]'); await p.waitForTimeout(150); await p.click('.frc-sw:has([data-frcsw="a:minute"])'); await p.waitForTimeout(150); ok(await p.evaluate(() => { const h = frFlyHtml('docs'); return !h.includes('a:minute') && h.includes('a:letter'); }), 'زیربخش پنهان نشد');
  await p.click('[data-frcok]'); await p.waitForTimeout(400);
  await p.click('[data-frmenu]'); ok(await vis('#frPop [data-fr="view"]'), 'بخش پنهان در چرخ‌دنده نیست'); await p.click('#frPop [data-fr="view"]'); await p.waitForTimeout(700); ok((await at()).sec === 'view' && (await names(p)).includes('view'), 'بخش پنهان از چرخ‌دنده باز نشد');
  await p.reload(); await p.waitForFunction(() => document.querySelector('#frSide .fr-r') && !document.getElementById('pmBoot'), null, {timeout: 40000}); await p.waitForTimeout(600); N = await names(p); ok(!N.includes('view') && await vis('.fr-day'), 'چیدمان شخصی پس از باز شدن دوباره نماند');
  /* پیش‌فرض مدیر: تا ذخیره نشده جایی نوشته نمی‌شود؛ بعد به کسی می‌رسد که خودش چیزی عوض نکرده */
  await p.evaluate(() => window.frameCfgOpen('all')); await p.waitForTimeout(300); ok((await names(p)).includes('view'), 'پیش‌نمایش «برای همه» چیدمان خود مدیر را نشان داد');
  await p.click('.frc-sw:has([data-frcsw="files"])'); await p.waitForTimeout(150); ok(!await p.evaluate(() => window.pmRule('frame', '')), 'پیش از ذخیره نوشته شد');
  await p.click('[data-frcok]'); await p.waitForFunction(() => /files/.test(window.pmRule('frame', '')), null, {timeout: 8000}).catch(() => bad.push('پیش‌فرض مدیر ذخیره نشد'));
  await p.evaluate(() => document.getElementById('frcM').remove()); const D = await p.evaluate(() => JSON.stringify(window.pmRule('frame', '')));
  ok(!(await names(p)).includes('view') && (await names(p)).includes('files'), 'پیش‌فرض مدیر روی انتخاب خود شخص نشست');
  await p.evaluate(() => { localStorage.removeItem(frMeKey()); frBuild(); }); N = await names(p); ok(N.includes('view') && !N.includes('files'), 'پیش‌فرض مدیر به کسی که خودش چیزی عوض نکرده نرسید: ' + N);
  await p.keyboard.press('Control+b'); await p.waitForTimeout(500); ok(await p.evaluate(() => document.getElementById('frSide').offsetWidth < 70), 'ستون بدون نام نشد'); await p.keyboard.press('Alt+2'); await p.waitForTimeout(500); ok((await at()).sec === 'tasks', 'Alt+2 میز کار را باز نکرد');
  await p.context().close();
  /* گوشی: قاب دیده نشود، نوار خودش بماند */
  { const q = await open(b, WHO, {width: 390, height: 800}); ok(!await q.locator('#frSide').isVisible() && !await q.locator('#frTop').isVisible() && await q.locator('#tabBar').isVisible(), 'قاب دسکتاپ روی گوشی آمد'); await q.context().close(); }
  await b.close(); if(bad.length){ console.log('✗ قاب دسکتاپ\n  ' + bad.join('\n  ')); process.exit(1); } console.log('قاب دسکتاپ: دو نوار بالا، پنهان و ترتیب، پیش‌فرض مدیر و جابه‌جایی درست است'); })().catch(e => { console.log('✗', e.message.split('\n').slice(0, 4).join(' '), bad.join(' | ')); process.exit(1); });
