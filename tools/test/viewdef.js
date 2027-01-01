/* نمای فهرست اسناد: (۱) هر ترکیب گروه‌بندی، دستهٔ دوم و ترتیب درست باشد؛ (۲) «ذخیره برای همه» واقعاً به نفر بعد برسد.
   node viewdef.js URL */
const {chromium} = require('playwright'), M = require('./mocksrvPersist.js'), W = 'آقای کاوه رستمی';
const U = process.argv[2] || 'http://localhost:8000/index.html'; process.env.WHO = W;
{ const T = M.tables; T.designs.forEach((r, i) => { r.floor = ['3', '4', '3,4', 'ALL', '', '1'][i % 6]; if(i % 9 === 0) r.discipline = 'معماری، سازه'; });
  /* همان پیمانکار با ی و ک عربی: نباید دستهٔ دوم بسازد */
  const s = T.statements && T.statements.find(r => /[یک]/.test(r.party || r.contractor || '')); if(s) ['party', 'contractor'].forEach(f => { if(s[f]) s[f] = s[f].replace(/ی/g, 'ي').replace(/ک/g, 'ك'); }); }
let ok = 0, bad = 0; const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? '✓ ' : '✗ ') + n + (v ? '' : '  ' + (x === undefined ? '' : JSON.stringify(x).slice(0, 700)))); };
(async () => {
  const b = await chromium.launch(), E = [], KIND = 'نمای پیش‌فرض'; let fail = false; const SRV = M.tables.lists, saved = () => SRV.filter(x => x.kind === KIND).map(x => x.value);
  const start = async (name, admin, old) => { process.env.WHO = name; process.env.NONADMIN = admin ? '' : '1'; const p = await (await b.newContext({viewport: {width: 1440, height: 900}})).newPage(); p.setDefaultTimeout(9000); await M.install(p); p.on('pageerror', e => E.push(e.message.slice(0, 160)));
    /* ذخیره روی همان فهرستِ سرور ساختگی می‌نشیند که صفحهٔ نفر بعد هم از آن خوانده می‌شود */
    await p.route(/rest\/v1\/lists/, async r => { const q = r.request(), u = decodeURIComponent(q.url()), m = q.method(), body = q.postData() || '';
      if(m === 'POST' && body.includes(KIND)){ if(fail) return r.fulfill({status: 403, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: '{"code":"42501","message":"row-level security"}'}); [].concat(JSON.parse(body)).forEach(x => { if(x.kind === KIND && !saved().includes(x.value)) SRV.push({kind: KIND, value: x.value}); }); return r.fulfill({status: 201, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: '[]'}); }
      if(m === 'DELETE' && u.includes(KIND)){ const v = /[?&]value=(eq|like)\.(.*?)(&|$)/s.exec(u), x = v ? v[2].replace(/^"|"$/g, '') : ''; saved().filter(s => v[1] === 'eq' ? s === x : s.startsWith(x.replace(/\*$/, '').replace(/\\(.)/g, '$1'))).forEach(s => SRV.splice(SRV.findIndex(r => r.kind === KIND && r.value === s), 1)); return r.fulfill({status: 200, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: '[]'}); }
      if(m === 'GET' && u.includes('kind=eq.' + KIND)) return r.fulfill({status: 200, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: JSON.stringify(saved().map(value => ({value})))});
      return r.fallback(); });
    await p.addInitScript(([w, old]) => { localStorage.setItem('siteLogM.user.v1', w); localStorage.setItem('siteLogM.tok.v1', 'x'.repeat(40)); Object.keys(old || {}).forEach(k => { if(localStorage.getItem(k) == null) localStorage.setItem(k, old[k]); }); const g = Storage.prototype.getItem; Storage.prototype.getItem = function(k){ return /^siteLogM\.(tour|a2hs|ios)/.test(String(k)) ? '1' : g.call(this, k); }; }, [name, old]);
    await p.goto(U); await p.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 30000}); return p; };
  /* فهرست‌ها همان‌طور که از سرور می‌آیند */
  const feed = p => p.evaluate(([K, L]) => vdLoad({[K]: L}), [KIND, saved()]);
  const cat = (p, k) => p.evaluate(k => { switchTab('admin'); admSetCat(k); }, k).then(() => p.waitForFunction(k => { const L = document.getElementById('admList-' + k); return L && L.querySelector('.dql[data-afr]'); }, k));
  const st = (p, k) => p.evaluate(k => vdNow(k), k);
  let a = await start(W, true);
  /* ۱) همهٔ ترکیب‌ها */
  for(const k of ['statement', 'contract', 'letter', 'minute', 'design']){ await cat(a, k);
    const r = await a.evaluate(k => { const X = [], G = ADM_GRP_OPTS[k].map(o => o[0]), B = (ADM_SUB_OPTS[k] || [['none']]).map(o => o[0]), box = document.getElementById('admList-' + k); let n = 0;
      const more = () => { for(let i = 0; i < 400; i++){ const q = box.querySelector(".dql-more"); if(!q) break; admLzMore(q, true); } }; vdPut(k, {view: "fast", grp: "none", sub: "none", sort: "new-desc"}); applyAdminFilters(); more(); const own = e => [...e.querySelectorAll('.dql[data-afr]')].map(x => x.dataset.afr), all = new Set(own(box)), say = (...m) => { if(X.length < 8) X.push(m.join(' ')); };
      const num = h => +toEn((h.querySelector('.gn') || h.querySelector('small') || h).textContent).match(/\d+/)[0], ttl = h => h.querySelector('b') && (h.querySelector('.g-tx b') || h.querySelector('.mtg-t b') || h.querySelector('b')).textContent.trim();
      const top = box => [...box.querySelectorAll('.dqg:not(.dqg-s)')], row = id => admRowById(id, k);
      G.forEach(g => B.forEach(s => { if(s !== 'none' && s === g) return; ['new-desc', 'date-asc', 'party-asc', 'amt-desc'].forEach(o => { if(o === 'amt-desc' && !/statement|contract/.test(k)) return;
        vdPut(k, {view: 'fast', grp: g, sub: s, sort: o}); applyAdminFilters(); more(); n++; const at = [k, g, s, o].join('/'), ids = own(box), S = new Set(ids);
        if(S.size !== all.size || [...all].some(x => !S.has(x))) say(at, 'سند کم یا زیاد', S.size, all.size); if(g !== 'disc' && s !== 'disc' && ids.length !== S.size) say(at, 'سند تکراری', ids.length, S.size);
        const T = top(box), P = g === 'party' ? [...box.querySelectorAll('.dqp')] : T; if(g !== 'none' && !P.length) say(at, 'سردسته نیست');
        const keys = [...box.querySelectorAll('.dqg')].map(x => x.dataset.grp); if(new Set(keys).size !== keys.length) say(at, 'کلید تکراری');
        const nm = P.map(x => (g === 'meet' ? x.dataset.grp : nameKey(ttl(x.firstElementChild) || x.querySelector('.ap-n').textContent))); if(new Set(nm).size !== nm.length) say(at, 'سردستهٔ تکراری', nm.join('|').slice(0, 200));
        T.forEach(x => { const h = x.querySelector(':scope > .dqg-h'), c = new Set(own(x)).size; if(!c) say(at, 'سردستهٔ خالی'); if(g !== 'meet' && num(h) !== c) say(at, 'شمار سردسته', ttl(h), num(h), c); });
        if(g === 'party') P.forEach(x => { const w = x.querySelector('.ap-n'); own(x).forEach(id => { const p = admPartyNm(k, row(id)); if((w ? nameKey(w.textContent) : '') !== (p ? nameKey(p) : '')) say(at, 'طرف اشتباه', p); }); });
        if(g === 'floor') T.forEach(x => own(x).forEach(id => { if(dsFloorName(dsFloorGrp(row(id))) !== ttl(x)) say(at, 'طبقهٔ اشتباه', ttl(x)); }));
        if(g === 'turn') T.forEach(x => { const q = x.dataset.grp.split('turn:')[1]; own(x).forEach(id => { if(dqlInfo(k, row(id)).turn !== q) say(at, 'نوبت اشتباه'); }); });
        if(s !== 'none'){ const L = [...box.querySelectorAll('.dqg-s')]; if(!L.length) say(at, 'دستهٔ دوم نیست'); if(own(box).length !== L.reduce((z, x) => z + own(x).length, 0)) say(at, 'سند بیرون از دستهٔ دوم');
          L.forEach(x => { const h = x.querySelector('.dqg-h'); if(num(h) !== own(x).length) say(at, 'شمار دستهٔ دوم', ttl(h)); own(x).forEach(id => { if(!admSubVals(k, s, row(id)).some(v => nameKey(v) === nameKey(ttl(h)))) say(at, 'دستهٔ دوم اشتباه', ttl(h)); }); });
          (T.length ? T : P.length ? P : [box]).forEach(x => { const q = [...x.querySelectorAll('.dqg-s')].map(y => nameKey(ttl(y))); if(new Set(q).size !== q.length) say(at, 'دستهٔ دوم تکراری', q.join('|').slice(0, 200)); }); }
      }); })); return {n, all: all.size, X}; }, k);
    t(k + ': ' + r.n + ' ترکیب روی ' + r.all + ' سند', r.all > 1 && !r.X.length, r.X); }
  t('سند چند طبقه زیر نام یک طبقه نمی‌رود', await a.evaluate(() => { const x = adminAll.find(x => x.kind === 'design' && dsFloorKeys(x.row).length > 1); return !!x && dsFloorName(dsFloorGrp(x.row)) === 'چند طبقه'; }));
  /* ۲) مدیر از منو می‌چیند و ذخیره می‌کند */
  await a.evaluate(() => { ['statement', 'contract', 'letter', 'minute', 'design'].forEach(k => vdPut(k, vdBase(k))); }); await cat(a, 'contract'); await a.evaluate(() => { vdPut('contract', vdBase('contract')); applyAdminFilters(); });
  const want = {view: 'fast', grp: 'party', sub: 'month', sort: 'amt-asc'}; await a.evaluate(() => dvmPaint()); await a.click('#admViewBtn'); t('بدون تغییر، دکمهٔ ذخیره نیست', !(await a.$('#dvmBox [data-vdsave]')));
  for(const x of ['grp:party', 'sub:month', 'sort:amt']) await a.click('#dvmBox [data-dvm="' + x + '"]'); await a.click('#dvmBox .dvm-d'); t('نمای چیده‌شده', JSON.stringify(await st(a, 'contract')) === JSON.stringify(want), await st(a, 'contract'));
  fail = true; await a.click('#dvmBox [data-vdsave]'); const say = await a.textContent('#askConfirmModal'); t('تأیید همان نما را می‌گوید', /طرف قرارداد/.test(say) && /ماه/.test(say) && /مبلغ/.test(say) && /کوچک به بزرگ/.test(say), say); await a.click('#askConfirmModal button:has-text("ذخیره برای همه")'); await a.waitForFunction(() => /ذخیره نشد/.test(document.body.innerText)); t('سرور نپذیرد: گفته می‌شود و چیزی ثبت نمی‌ماند', !saved().length && !(await a.evaluate(() => vdAll.contract)));
  fail = false; await a.evaluate(() => { document.querySelectorAll('.dlg.open, .modal-bg.open').forEach(x => x.classList.remove('open')); vdSave('contract'); }); await a.click('#askConfirmModal button:has-text("ذخیره برای همه")'); await a.waitForFunction(() => vdAll.contract).catch(() => 0); t('ذخیره شد، فقط همان بخش', saved().length === 1 && saved()[0].startsWith('p1/contract¦') && Buffer.byteLength(saved()[0]) < 2000, saved());
  /* نفر بعد: دستگاهی که قبلاً انتخاب دیگری داشت */
  let c = await start('آقای بهرام نیک‌پور', false, {'admGrp.contract@p1': 'notify', 'admGrp.letter@p1': 'party'}); await cat(c, 'contract'); t('به نفر بعد با همان باز کردن سایت می‌رسد', JSON.stringify(await st(c, 'contract')) === JSON.stringify(want), await st(c, 'contract'));
  t('همان لحظه روی صفحه', await c.evaluate(() => document.querySelectorAll('#admList-contract .dqp').length > 1 && document.querySelectorAll('#admList-contract .dqg-s').length > 1)); t('بخش‌های دیگرش دست نخورد', (await st(c, 'letter')).grp === 'party'); t('غیرمدیر دکمهٔ ذخیره ندارد', await c.evaluate(() => { admSubSet('contract', 'none'); dvmPaint(); const r = !document.querySelector('#dvmBox [data-vdsave]') || isAdminUser(); vdPut('contract', vdBase('contract')); return r; }));
  await c.reload(); await c.waitForFunction(() => window.__listsSrv && !document.getElementById('pmBoot') && (adminAll || []).length, null, {timeout: 30000}); t('بعد از بستن و باز کردن می‌ماند', JSON.stringify(await st(c, 'contract')) === JSON.stringify(want), await st(c, 'contract'));
  /* انتخاب شخصی با بازخوانی فهرست‌ها پس زده نمی‌شود؛ «حالت اولیه» به پیش‌فرض مدیر برمی‌گردد */
  await cat(c, 'contract'); await c.click('#admViewBtn'); await c.click('#dvmBox [data-dvm="grp:turn"]'); await feed(c); t('انتخاب شخصی می‌ماند', (await st(c, 'contract')).grp === 'turn'); await c.click('#dvmBox [data-dvm="reset:1"]'); t('«حالت اولیه» همان پیش‌فرض مدیر است', JSON.stringify(await st(c, 'contract')) === JSON.stringify(want));
  /* ذخیرهٔ دوم جای اولی می‌نشیند و دوباره می‌رسد */
  await a.evaluate(() => { vdPut('contract', {view: 'fast', grp: 'turn', sub: 'party', sort: 'due-asc'}); vdSave('contract'); }); await a.click('#askConfirmModal button:has-text("ذخیره برای همه")'); await a.waitForFunction(() => vdAll.contract.v.grp === 'turn'); t('یک ردیف برای هر بخش', saved().length === 1, saved()); await feed(c); t('ذخیرهٔ تازه هم می‌رسد', (await st(c, 'contract')).sort === 'due-asc' && (await st(c, 'contract')).sub === 'party', await st(c, 'contract'));
  /* دادهٔ خراب، قدیمی یا ناشناخته نما را خراب نمی‌کند */
  t('ردیف خراب و قدیمی بی‌اثر', await c.evaluate(K => { const x = JSON.stringify(vdNow('letter')); vdLoad({[K]: ['{"ts":9999999999999,"v":{"admView":"card","admGrp.letter":"none"}}', 'p1/letter¦{بد', 'p1/foo¦{"ts":5,"v":{}}']}); return JSON.stringify(vdNow('letter')) === x; }, KIND));
  t('ذخیرهٔ پروژهٔ دیگر به این پروژه نمی‌رسد', await c.evaluate(K => { const x = JSON.stringify(vdNow('letter')); vdLoad({[K]: ['p2/letter¦{"ts":' + (Date.now() + 5) + ',"v":{"view":"card","grp":"none","sub":"none","sort":"no-asc"}}']}); return JSON.stringify(vdNow('letter')) === x; }, KIND));
  t('مقدار ناشناخته به پیش‌فرض سامانه', await c.evaluate(K => { vdLoad({[K]: ['p1/letter¦{"ts":' + (Date.now() + 9) + ',"v":{"view":"x","grp":"party","sub":"party","sort":"zz"}}']}); return JSON.stringify(vdNow('letter')) === JSON.stringify({view: 'fast', grp: 'party', sub: 'none', sort: 'new-desc'}); }, KIND));
  /* فعالیت‌ها */
  await a.evaluate(() => { taskView = 'ctr'; vdSave('tasks'); }); await a.click('#askConfirmModal button:has-text("ذخیره برای همه")'); await a.waitForFunction(() => vdAll.tasks); await feed(c); t('نمای فعالیت‌ها هم می‌رسد', await c.evaluate(() => taskView === 'ctr' && localStorage.getItem(pjLs('taskView')) === 'ctr'));
  await a.evaluate(() => { akvPut({grp: 'own', sub: 'flr', sort: 'title-desc'}); vdSave('tasks'); }); await a.click('#askConfirmModal button:has-text("ذخیره برای همه")'); await a.waitForFunction(() => vdAll.tasks && vdAll.tasks.v.sub === 'flr'); await feed(c); t('دستهٔ دوم و ترتیب فعالیت‌ها هم می‌رسد', await c.evaluate(() => JSON.stringify(akvNow()) === JSON.stringify({grp: 'own', sub: 'flr', sort: 'title-desc'})), await c.evaluate(() => akvNow()));
  t('بی‌خطا', !E.length, E); console.log('viewdef: ' + ok + ' درست، ' + bad + ' خطا'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message.slice(0, 500)); process.exit(1); });
