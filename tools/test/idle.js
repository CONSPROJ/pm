/* خروج خودکار پس از چند روز بی‌استفاده (قانون idleDays) هنگام باز شدن صفحه، و بیرون نیفتادن بعد از ورود دوباره.
   استفاده: node tools/test/idle.js http://localhost:PORT/index.html   خروج غیرصفر = خراب */
const { chromium } = require('playwright'), { install } = require('./mock.js');
const URL_ = process.argv[2] || 'http://localhost:8765/index.html', DAY = 86400000;
/* [قانون، چند روز از آخرین استفاده گذشته، باید خارج شود؟] — سقف ۶۰ روز است؛ صفر یعنی پیش‌فرض ۶۰ */
const CASES = [[undefined, 59, false], [undefined, 61, true], [7, 6, false], [7, 8, true], [0, 30, false], [90, 61, true]];
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const one = async ([rule, ago, out]) => {
    const c = await b.newContext(), p = await c.newPage(), name = 'قانون ' + rule + '، ' + ago + ' روز پیش'; await install(p);
    await p.addInitScript(([rule, seen]) => { if(sessionStorage.__set) return; sessionStorage.__set = 1; localStorage.setItem('siteLogM.user.v1', 'آقای کاوه رستمی'); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40));
      localStorage.setItem('siteLogM.a2hs.v1', '1'); localStorage.setItem('siteLogM.userSeen.v1', String(seen)); localStorage.setItem('siteLogM.rules.p1', JSON.stringify(rule == null ? {} : {idleDays: rule})); }, [rule, Date.now() - ago * DAY]);
    await p.goto(URL_);
    /* نگهبان نشست اجرا شده: یا خارج کرده، یا زمان آخرین استفاده را تازه کرده */
    await p.waitForFunction(t => !localStorage.getItem('siteLogM.user.v1') || +localStorage.getItem('siteLogM.userSeen.v1') > t, Date.now() - DAY, {timeout: 30000});
    const gone = await p.evaluate(() => !localStorage.getItem('siteLogM.user.v1')); if(gone !== out){ bad++; console.log('✗ ' + name + (gone ? ': نباید خارج می‌شد' : ': خارج نشد')); }
    if(gone && !await p.evaluate(async () => { applyUser('آقای کاوه رستمی'); window.pmTok('y'.repeat(40)); await sessionGuard(); return !!currentUser; })){ bad++; console.log('✗ ' + name + ': بعد از ورود دوباره بیرون افتاد'); }
    await c.close(); };
  for(let i = 0; i < CASES.length; i += 2) await Promise.all(CASES.slice(i, i + 2).map(one));
  console.log('idle: ' + CASES.length + ' حالت، ' + bad + ' خطا'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message.split('\n')[0]); process.exit(1); });
