/* رها کردن فایل در اسناد: ردیف، پنل باز، کارت، نسخه، پنجرهٔ فایل، میز رسیدگی و جای خالی فهرست.
   node drop.js URL */
const {chromium} = require('playwright'), M = require('./mocksrvPersist.js'), W = 'آقای کاوه رستمی';
const U = process.argv[2] || 'http://localhost:8000/index.html'; process.env.WHO = W;
{ const T = M.tables, c0 = Object.assign({}, T.contracts[0]); T.contracts.push(Object.assign({}, c0, {id: 'cv0', review: 'تایید شده'}), Object.assign({}, c0, {id: 'cv1', addendum_no: '1', amount: '200000000', review: 'تایید شده'})); }
let ok = 0, bad = 0;
const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? '✓ ' : '✗ ') + n + (v ? '' : '  ' + (x === undefined ? '' : JSON.stringify(x)))); };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 1440, height: 900}})).newPage(), E = []; p.setDefaultTimeout(9000); await M.install(p);
  p.on('pageerror', e => E.push(e.message.slice(0, 160)));
  await p.addInitScript(w => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, W);
  await p.goto(U); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 30000});
  /* یک رها کردن واقعی: dragover و drop روی همان نقطه؛ خط دور هدف هم سنجیده می‌شود */
  const drop = (sel, name, type) => p.evaluate(([sel, name, type]) => { const e = [...document.querySelectorAll(sel)].find(x => x.offsetParent || x.getClientRects().length); if(!e) return {no: 1}; e.scrollIntoView({block: 'center'});
    const d = new DataTransfer(); d.items.add(new File(['%PDF-1.4 x'], name, {type: type || 'application/pdf'})); const f = k => e.dispatchEvent(new DragEvent(k, {bubbles: true, cancelable: true, dataTransfer: d})); f('dragenter'); f('dragover');
    const m = !!document.querySelector('.drop-over, .fsec.over, .drop-in, .dz-new, .xl-drop'); f('drop'); return {m, left: !!document.querySelector('.drop-over, .fsec.over, .dz-new, .xl-drop')}; }, [sel, name, type]);
  const has = (k, id, name) => p.waitForFunction(([k, id, name]) => attachList(pick(ckdRow(k, id), AD.link)).some(a => a.name === name), [k, id, name], {timeout: 8000}).then(() => 1, () => 0);
  const yes = () => p.click('#askConfirmModal button:has-text("آپلود")').then(() => 1, () => 0);
  const list = async k => { await p.evaluate(k => { switchTab('admin'); admSetCat(k); }, k); await p.waitForFunction(k => [...document.querySelectorAll('#adminView .dql[data-afrkind="' + k + '"]')].some(x => x.offsetParent), k); };
  const first = k => p.evaluate(k => [...document.querySelectorAll('#adminView .dql[data-afrkind="' + k + '"]')].find(x => x.offsetParent).dataset.afr, k);
  const put = async (n, k, id, sel, f) => { const r = await drop(sel, f); t(n + '، هدف مشخص می‌شود', r.m && !r.left, r); await yes(); t(n + '، فایل روی سند می‌نشیند', await has(k, id, f)); };
  for(const k of ['statement', 'contract', 'letter', 'minute']){
    await list(k); const id = await first(k), R = '#adminView .dql[data-afr="' + id + '"]';
    await put(k + ' ردیف', k, id, R + ' .dql-t', k + '-row.pdf');
    if(k === 'letter' || k === 'contract'){ await p.click(R + ' .dql-t'); /* کلیک واقعی: keepPlace فقط کاری را که کاربر خودش کرده وسط بارگذاری نگه می‌دارد */ await p.waitForSelector('[data-afrbody="' + id + '"] .dql-p'); await put(k + ' پنل ردیف', k, id, '[data-afrbody="' + id + '"] .dql-p3', k + '-pan.pdf'); }
    await p.evaluate(([k, id]) => ckdOpen(k, id), [k, id]); await p.waitForSelector('#ctProfModal .ckc-m, #ctProfModal section'); await put(k + ' کارت', k, id, '#ctProfModal section', k + '-card.pdf');
    await p.evaluate(() => document.getElementById('ctProfModal').querySelector('[data-ctx]').click()); }
  t('پنجرهٔ آپلود نام سند را می‌گوید', await p.waitForFunction(() => /به «.+» اضافه شد/.test((document.getElementById('upHud') || {}).textContent || '')).then(() => 1, () => 0));
  /* نسخهٔ قرارداد: فایل روی همان الحاقیه */
  await list('contract'); const V = await p.evaluate(() => { const b = [...document.querySelectorAll('#adminView .dqv .dqv-t[data-dqv]')].find(x => /cv0/.test(x.dataset.dqv)); if(!b) return ''; document.querySelectorAll('#adminView .dqg:not(.open) > .dqg-h').forEach(h => h.click()); b.click(); const v = document.querySelector('#adminView .dqv[data-dqlp="contract¦cv0"] .dhv-i[data-dhv$="cv1"]'); return v ? v.dataset.dhv : ''; });
  if(V){ const a = V.split('¦'); await put('الحاقیه', 'contract', a[2], '.dhv-i[data-dhv="' + V + '"] .dhv-tt', 'add.pdf'); } else t('الحاقیه‌ای برای آزمون هست', 0);
  await list('design'); await drop('#adminView .dql[data-afrkind="design"] .dql-t', 'plan.pdf'); t('نقشه: پنجرهٔ فایل‌های رویژن با همان فایل', await p.waitForFunction(() => [...document.querySelectorAll('#dsModal .up-it')].some(x => /plan/.test(x.textContent))).then(() => 1, () => 0)); await p.evaluate(() => { document.getElementById('dsModal').hidden = true; });
  /* جای خالی: سند تازه؛ اکسل: ورود سوابق */
  await list('letter'); const n = await drop('#adminView .dql-hd', 'new-letter.pdf'); t('جای خالی: راهنما', n.m && !n.left, n); t('جای خالی: فرم تازه با همان فایل', await p.waitForFunction(() => [...document.querySelectorAll('#adminView .nf.open .up-it')].some(x => /new-letter/.test(x.textContent))).then(() => 1, () => 0));
  await list('statement'); const sid = await first('statement'); await put('اکسل روی ردیف پیوست می‌شود', 'statement', sid, '#adminView .dql[data-afr="' + sid + '"] .dql-t', 'metre.xlsx');
  /* میز رسیدگی */
  await p.evaluate(() => openDeck({all: 1})); const q = await p.waitForSelector('.ckq-i[data-ckq^="go:minute"], .ckq-i[data-ckq^="go:letter"]').then(h => h.getAttribute('data-ckq'), () => ''); if(q){ const a = q.slice(3).split(':'); await put('میز رسیدگی', a[0], a[1], '.ckq-i[data-ckq="' + q + '"]', 'desk.pdf'); } else t('میز رسیدگی: سندی در فهرست هست', 0);
  t('بی‌خطا', !E.length, E); console.log('drop: ' + ok + ' درست، ' + bad + ' خطا'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message.slice(0, 300)); process.exit(1); });
