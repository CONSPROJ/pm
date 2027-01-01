  /* ====== اعلان‌ها: پنجره ======
     زیر زنگ باز می‌شود، با سه زبانه: «کار من» (تا انجام نشود می‌ماند)، «خبرها» (روز به روز) و «پروژه» (عقب‌مانده‌های دیگران، برای مدیر).
     کاری که زده می‌شود چند ثانیه صبر می‌کند تا بشود برگرداند؛ بستن پنجره یا رفتن از صفحه همان لحظه ثبتش می‌کند.
     ردیف‌ها و دکمه‌هایشان: feed-rows.js */
  const NF_SECS = {ask: 'منتظر شما', exec: 'کارهای اجرایی', minute: 'بندهای صورتجلسه', rep: 'گزارش‌های نرسیده'}, NF_LIM = {ask: 8, exec: 4, minute: 4, rep: 3, news: 25, pj: 4}, NF_UNDO = 6000;
  const nfBox = () => document.getElementById('notifModal'), nfOn = () => { const m = nfBox(); return !!m && !m.hidden; };
  /* کارهای اجرایی دیگران در «پروژه»: هر کس می‌تواند پنهانشان کند */
  const feedExecOn = () => { try{ return localStorage.getItem('siteLogM.feedExec.v2') !== '0'; }catch(e){ return true; } };
  const isMgrView = () => canAny('deck.manager');
  window.feedCritOk = x => feedExecOn() || !nfExec(x);

  function nfSplit(feed){
    const S = {me: {ask: [], exec: [], minute: [], rep: []}, news: [], pj: [], off: 0, mute: 0}, by = nfOrder(nfOd, nfAt), mgr = canAny('alert.all');
    feed.forEach(x => { if(!x.seen && feedGrpOff(x)) S.off++; if(feedIsMuted(x)) S.mute++; });
    const L = feedShown(feed).filter(x => !NF.gone.has(String(x.fid))), me = [], dn = new Set();
    L.forEach(x => { const t = nfTab(x); if(t === 'me' || NF.wait.has(String(x.fid))) me.push(x); else if(t === 'news') S.news.push(x);
      /* برای مدیر، دیرشده‌های خودش هم در تصویر پروژه هست */
      if(t === 'pj' || (mgr && x.cat === 'due' && x.mine && x.level === 'hot')) S.pj.push(x); });
    const M = {}; me.forEach(x => { const k = nfSec(x); (M[k] = M[k] || []).push(x); });
    /* رویداد و موعد یک سند یک ردیف است، هر جا که باشند */
    S.me.ask = nfGroup((M.ask || []).sort(by), x => x.hse ? '' : feedDocKey(x)); S.me.ask.forEach(g => dn.add(feedDocKey(g.x)));
    ['exec', 'minute'].forEach(k => { S.me[k] = nfGroup((M[k] || []).filter(x => !dn.has(feedDocKey(x))).sort((a, b) => nfOd(b) - nfOd(a)), feedDocKey); });
    S.me.rep = nfMissing(M.rep || []).map(r => ({x: Object.assign({}, r.L[0], {fid: 'rep:' + r.d + ':' + r.L.length, __rep: r.L, seen: r.L.every(y => y.seen)}), more: []})).filter(g => !NF.gone.has(g.x.fid) && !feedClearedSet().has(g.x.fid));
    S.nMe = Object.keys(S.me).reduce((n, k) => n + S.me[k].filter(g => !NF.wait.has(String(g.x.fid))).length, 0);
    S.news = nfGroup(S.news.concat(nfPhotos(feedSeenSet())).sort((a, b) => { const d = nfAgo(a) - nfAgo(b); return d || nfAt(b) - nfAt(a); }), x => x.photo ? '' : feedDocKey(x) && feedDocKey(x) + nfDay(x));
    S.nNews = S.news.filter(g => !g.x.seen).length; const ex = S.pj.filter(nfExec).length; S.hid = feedExecOn() ? 0 : ex; S.pj = S.pj.filter(window.feedCritOk); return S; }
  const nfAgo = x => { const a = x.evDate ? daysSince(x.evDate) : x.time ? (Date.now() - nfAt(x)) / 864e5 - new Date().getHours() / 24 : 99; return a == null ? 99 : Math.max(0, Math.ceil(a)); };

  /* ---- نماها ---- */
  const nfBtn = (k, v, t, cls) => '<button type="button"' + (cls ? ' class="' + cls + '"' : '') + ' data-nfx="' + k + (v == null ? '' : ':' + esc(v)) + '">' + t + '</button>', nfMore = (k, n, lim) => n > lim ? nfBtn('more', k, toFa(n - lim) + ' مورد دیگر' + icon('caret-down'), 'nfx-m') : '';
  const nfNone = (t, s, b) => '<div class="nfx-0">' + icon('check-circle') + '<b>' + t + '</b><span>' + s + '</span>' + (b || '') + '</div>', nfSkel = () => '<div class="nfx-sk" aria-busy="true">' + '<div><i></i><span><i></i><i></i></span></div>'.repeat(4) + '</div>';
  /* سربرگ هر دسته: نشان و رنگ خود آن بخش، شمار، دیرشده‌ها؛ با زدنش دسته باز و بسته می‌شود.
     k کلید دسته، n شمار، late دیرشده، on0 باز بودنِ آغازین، foot دکمه‌های پایین دسته */
  function nfSect(k, t, ic, n, late, on0, rows, foot){
    const on = NF.sec.has(k) ? NF.sec.get(k) : on0, h = SEC_H[ic] || 'slate';
    return '<section class="nfx-k' + (on ? '' : ' cl') + '" data-nfs="' + k + '" style="--h:var(--hs-' + h + ');--m:var(--hm-' + h + ')"><h4 class="k"><button type="button" class="nfx-hd" aria-expanded="' + on + '" data-nfx="sec:' + k + '"><i>' + icon(SEC_I[ic]) + '</i><b>' + t + '</b>' + (late ? '<small>' + toFa(late) + ' گذشته از موعد</small>' : '') + '<em>' + toFa(n) + '</em>' + icon('caret-down') + '</button></h4>' + (on ? rows() + (foot ? '<div class="nfx-ft">' + foot + '</div>' : '') : '') + '</section>'; }
  const NF_SIC = {ask: 'apv', exec: 'tasks', minute: 'minute', rep: 'v:daily'};
  function nfMeHtml(S){
    const h = Object.keys(NF_SECS).map(k => { const L = S.me[k], lim = NF.lim[k] || NF_LIM[k]; if(!L.length) return ''; const late = k === 'exec' || k === 'minute' ? L.filter(g => nfOd(g.x) > 0).length : 0;
      return nfSect(k, NF_SECS[k], NF_SIC[k], L.length, late, true, () => L.slice(0, lim).map(g => nfRow(g, 'me')).join(''), nfMore(k, L.length, lim)); }).join('');
    return h || nfNone('کاری منتظر شما نیست', S.nNews ? toFa(S.nNews) + ' خبر تازه دارید.' : 'کار، پرسش یا سند تازه که برسد، همین‌جا می‌آید.', S.nNews ? nfBtn('tab', 'news', 'دیدن خبرها', 'nfx-lk') : ''); }
  function nfNewsHtml(S){
    if(!S.news.length) return nfNone('خبر تازه‌ای نیست', 'نظرها، کارهای تمام‌شده و عکس‌های کارگاه این‌جا می‌آید.'); const lim = NF.lim.news || NF_LIM.news, G = []; 
    S.news.slice(0, lim).forEach(g => { const d = nfDay(g.x), l = G[G.length - 1]; if(l && l[0] === d) l[1].push(g); else G.push([d, [g]]); });
    return G.map(([d, L]) => '<section data-nfs="d' + esc(d) + '"><h4>' + esc(d) + '</h4><div class="nfx-k">' + L.map(g => nfRow(g, 'news')).join('') + '</div></section>').join('') + nfMore('news', S.news.length, lim); }
  function nfPjHtml(S){
    const M = new Map(); S.pj.forEach(x => { const k = nfExec(x) ? 'exec' : nfKind(x); if(!M.has(k)) M.set(k, []); M.get(k).push(x); });
    const O = ['statement', 'contract', 'letter', 'design', 'minute', 'exec'], h = O.filter(k => M.has(k)).map((k, i) => { const L = M.get(k).sort((a, b) => nfOd(b) - nfOd(a)), lim = NF.lim['p' + k] || NF_LIM.pj, late = L.filter(x => nfOd(x) > 0).length;
      return nfSect('p' + k, NF_KP[k], k === 'exec' ? 'tasks' : k, L.length, late, i === 0, () => L.slice(0, lim).map(x => nfRow({x: x, more: []}, 'pj')).join(''), nfMore('p' + k, L.length, lim) + (L.some(x => x.canRemind) ? nfBtn('all', k, icon('bell') + 'یادآوری به همه', 'nfx-m') : '')); }).join('');
    return (h || nfNone('چیزی از موعد عقب نمانده', S.hid ? 'کارهای اجرایی پنهان‌اند.' : 'سند یا کاری که دیر شود این‌جا می‌آید.')) + (S.hid ? nfBtn('exec', 1, toFa(S.hid) + ' کار اجرایی پنهان است، نمایش', 'nfx-m') : ''); }
  /* تنظیمات، داخل همان پنجره */
  function nfSetHtml(S){
    const P = feedPrefs(), mgr = canAny('alert.all'), on = g => P.off.indexOf(g) === -1, sw = (k, v, on1, t, s, dis) => '<label class="nfx-s"><span><b>' + t + '</b><small>' + s + '</small></span><input type="checkbox" role="switch" data-nfx="' + k + ':' + v + '"' + (on1 ? ' checked' : '') + (dis ? ' disabled' : '') + '></label>';
    const M = new Map(); (feedCache || []).forEach(x => { const k = feedDocKey(x); if(k && feedMutes().has(k) && !M.has(k)) M.set(k, x); });
    return '<section><h4>چه چیزی خبر بدهد</h4><div class="nfx-g">' + sw('pref', 'act', true, 'کارهای من', 'سندها، پرسش‌ها و موعدهای شما؛ همیشه روشن', true) + sw('pref', 'talk', on('talk'), 'گفت‌وگو', 'نظرها و نام بردن از شما') + sw('pref', 'site', on('site'), 'کارگاه', 'گزارش نرسیده، کار تمام‌شده و رخداد ایمنی')
      + (mgr ? sw('pref', 'crit', on('crit'), 'عقب‌مانده‌های پروژه', 'سندهایی که از موعد یا مرحله عقب‌اند') + (on('crit') ? sw('exec', '', feedExecOn(), 'کارهای اجرایی دیگران', 'در زبانهٔ «پروژه» دیده شوند') : '') : '') + '</div></section>'
      + '<section><h4>عدد روی زنگ</h4><div class="nfx-sg" role="radiogroup">' + [['all', 'همهٔ تازه‌ها'], ['act', 'فقط کارهای من']].map(o => '<button type="button" role="radio" aria-checked="' + (P.bell === o[0]) + '" data-nfx="bell:' + o[0] + '">' + o[1] + '</button>').join('') + '</div></section>'
      + '<section><h4>بی‌صداها' + (M.size ? '<small>' + toFa(M.size) + '</small>' : '') + '</h4>' + (M.size ? '<div class="nfx-g">' + Array.from(M).slice(0, 60).map(([k, x]) => '<div class="nfx-s"><span><b>' + esc(nfTx(x.itT || x.title)) + '</b><small>' + (NF_KL[nfKind(x)] || 'کار') + '</small></span>' + nfBtn('unmute', k, 'صدادار کردن', 'nfx-lk') + '</div>').join('') + '</div>' : '<p class="nfx-n">از «⋯» هر اعلان می‌شود آن سند یا کار را بی‌صدا کرد.</p>') + '</section>'
      + '<section><p class="nfx-n">این تنظیمات فقط برای شما و روی همین دستگاه است.</p>' + nfBtn('clear', null, icon('trash') + 'پاک کردن اعلان‌های امروز', 'nfx-m') + '</section>'; }

  function renderNotif(){
    const m = nfBox(), body = document.getElementById('notifBody'); if(!m || !body) return;
    const feed = feedCache = buildFeed(), S = nfSplit(feed), T = [['me', 'کار من', S.nMe, 'check-square'], ['news', 'خبرها', S.nNews, 'newspaper']]; if(S.pj.length || S.hid) T.push(['pj', 'پروژه', S.pj.length, 'buildings']);
    if(!T.some(t => t[0] === NF.tab)) NF.tab = S.nMe || !S.nNews ? 'me' : 'news'; if(NF.set) NF.ed = null; const at = T.findIndex(t => t[0] === NF.tab);
    uiPaint(document.getElementById('notifHead'), '<div class="nfx-tp">' + (NF.set ? nfBtn('set', 0, icon('caret-right'), 'nfx-i') : '') + '<div><h3 id="notifTtl">' + (NF.set ? 'تنظیمات اعلان‌ها' : 'اعلان‌ها') + '</h3>' + (NF.set ? '' : '<small>' + (S.nMe ? toFa(S.nMe) + ' کار منتظر شما' : 'کاری منتظر شما نیست') + '</small>') + '</div>'
      + (NF.set ? '' : (NF.tab !== 'pj' && feed.some(x => !x.seen && nfTab(x) === NF.tab && (NF.tab === 'news' || x.nid)) ? '<button type="button" class="nfx-i" data-nfx="readall" title="همه خوانده شد" aria-label="همه خوانده شد">' + icon('checks') + '</button>' : '') + '<button type="button" class="nfx-i" data-nfx="set:1" title="تنظیمات اعلان‌ها" aria-label="تنظیمات اعلان‌ها">' + icon('sliders-horizontal') + '</button>') + '<button type="button" class="nfx-i" id="notifX" data-nfx="x" aria-label="بستن">' + icon('x') + '</button></div>'
      + (NF.set ? '' : '<div class="nfx-tb" role="tablist" style="--n:' + T.length + ';--i:' + at + '">' + T.map(t => '<button type="button" role="tab" aria-selected="' + (t[0] === NF.tab) + '" data-nfx="tab:' + t[0] + '">' + icon(t[3]) + '<span>' + t[1] + '</span>' + (t[2] ? '<em>' + (t[2] > 99 ? '+۹۹' : toFa(t[2])) + '</em>' : '') + '</button>').join('') + '<i></i></div>'));
    NF.rows.clear(); uiPaint(body, NF.set ? nfSetHtml(S) : NF.tab === 'news' ? nfNewsHtml(S) : NF.tab === 'pj' ? nfPjHtml(S) : nfMeHtml(S));
    const f = document.getElementById('notifFoot'), desk = !NF.set && NF.tab !== 'news' && (S.nMe || S.pj.length); f.hidden = !desk; uiPaint(f, desk ? nfBtn('desk', null, 'همهٔ کارها در میز رسیدگی' + icon('caret-left')) : '');
    nfFit(); }
  /* خانهٔ نوشتن پاسخ با متن قد می‌کشد */
  function nfFit(){ const t = nfBox().querySelector('textarea[data-nfxv]'); if(t){ t.style.height = 'auto'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; } }

  (function(){
    const bg = nfBox(), body = document.getElementById('notifBody'), calm = () => typeof uiReduced === 'function' && uiReduced();
    /* جای پنجره از روی زنگ: دسکتاپ زیر زنگ، گوشی تمام‌عرض زیر سربرگ */
    function place(){
      const fb = document.querySelector('#frTop [data-frb="bellBtn"]'), bb = fb && fb.getClientRects().length ? fb : document.getElementById('bellBtn'), R = bb && bb.getBoundingClientRect();
      if(!R || !R.width || R.bottom > innerHeight * .5){ bg.classList.remove('nfpop'); return; }
      const vw = document.documentElement.clientWidth, vh = innerHeight, cx = R.left + R.width / 2, phone = vw <= 640, w = phone ? vw - 16 : Math.min(460, vw - 24), l = phone ? 8 : Math.max(12, Math.min(vw - w - 12, cx - w / 2)), t = R.bottom + 10;
      Object.entries({t, l, w, h: Math.max(320, Math.min(phone ? vh * .84 : 760, vh - t - 12)), o: Math.round(cx - l)}).forEach(([k, v]) => bg.style.setProperty('--nf' + k, v + 'px'));
      bg.classList.add('nfpop'); bg.classList.remove('ds-sheet'); const c0 = bg.firstElementChild; c0.classList.remove('ds-card'); c0.style.transform = ''; }
    window.addEventListener('resize', () => { if(!bg.hidden) place(); });

    document.getElementById('bellBtn').addEventListener('click', async ev => {
      if(ev){ ev.preventDefault(); ev.stopPropagation(); } try{ place(); }catch(e){ bg.classList.remove('nfpop'); } bg.hidden = false;
      /* برگشت از موردی که از همین فهرست باز شده بود: همان زبانه و همان جا */
      const ret = window.__notifRetNow, at = performance.now(); window.__notifRetNow = null; Object.assign(NF, {set: false, ed: null, menu: ''});
      if(!ret){ NF.tab = ''; NF.lim = {}; NF.fold.clear(); NF.sec.clear(); window.__notifRet = null; } else NF.tab = ret.tab || '';
      /* فهرست دفعهٔ قبل همان لحظه دیده می‌شود؛ فهرست تازه پس از پایان باز شدن جایش می‌آید تا حرکت پنجره تکه‌تکه نشود */
      if(window.__notifAt) renderNotif(); else{ uiPaint(document.getElementById('notifHead'), '<div class="nfx-tp"><div><h3 id="notifTtl">اعلان‌ها</h3><small>در حال خواندن</small></div><button type="button" class="nfx-i" id="notifX" data-nfx="x" aria-label="بستن">' + icon('x') + '</button></div>'); uiPaint(body, nfSkel()); }
      if(!ret) body.scrollTop = 0; ckT(() => fxList(CKA_PH).catch(() => 0)); ckT(() => window.glHeroLoad().then(() => { if(!bg.hidden && NF.tab === 'news') renderNotif(); }).catch(() => 0));
      await loadNotif(); const wait = 300 - (performance.now() - at); if(wait > 0 && !calm()) await new Promise(r => setTimeout(r, wait));
      if(!bg.hidden){ renderNotif(); if(ret) requestAnimationFrame(() => { if(!row(ret.fid)){ Object.keys(NF_LIM).forEach(k => { NF.lim[k] = Math.max(NF.lim[k] || 0, 60); }); renderNotif(); } body.scrollTop = ret.y || 0; const c = row(ret.fid); if(c){ c.classList.add('bk'); setTimeout(() => c.classList.remove('bk'), 1600); } }); } bellAck(); refreshBell(); });
    const row = id => id && body.querySelector('[data-nfr="' + CSS.escape(String(id)) + '"]');

    /* ---- مهلت برگرداندن ---- */
    async function commit(id){
      const W = NF.wait.get(id); if(!W) return; clearTimeout(W.tm); let ok = false; W.busy = 1; try{ ok = await W.run(); }catch(e){ showDialog('err', 'ثبت نشد', ckT(() => friendlyErr(e), '') || 'اتصال را بررسی کنید و دوباره بزنید.'); }
      NF.wait.delete(id); if(ok === false){ if(nfOn()) renderNotif(); return; }
      NF.gone.add(id); if(W.day) feedMarkCleared(W.ids); read(W.g, true); const el = nfOn() && row(id);
      if(el && !calm()){ const h = el.offsetHeight; el.style.overflow = 'hidden'; await el.animate([{height: h + 'px', opacity: 1}, {height: 0, paddingBlock: 0, opacity: 0}], {duration: 240, easing: MO.ez}).finished.catch(() => 0); }
      if(nfOn()) renderNotif(); refreshBell(); setTimeout(() => loadNotif(true).then(() => { if(nfOn()) renderNotif(); }).catch(() => 0), 1500); }
    const flush = () => Array.from(NF.wait.keys()).forEach(id => { if(!NF.wait.get(id).busy) commit(id); });
    function later(g, a){ const id = String(g.x.fid); NF.ed = null; NF.menu = ''; NF.wait.set(id, {g, run: a.run, ok: a.ok, day: a.day, ids: [id].concat(a.day ? (g.x.__rep || []).map(y => y.fid) : []), tm: setTimeout(() => commit(id), NF_UNDO)}); renderNotif(); }
    document.addEventListener('visibilitychange', () => { if(document.hidden) flush(); }); window.addEventListener('pagehide', flush);

    function read(g, quiet){ const L = [g.x].concat(g.x.__rep || [], g.more).filter(x => !x.seen), ids = L.map(x => String(x.fid)); if(!ids.length) return Promise.resolve(); const ok = feedMarkSeen(ids); L.forEach(x => { x.seen = true; });
      if(!ok && feedSrvOff && !quiet) showDialog('warn', 'ثبت نشد', 'حافظهٔ مرورگر پر است و ذخیره روی سرور هم در دسترس نیست. صفحه را ببندید و دوباره باز کنید.');
      const N = L.filter(x => x.nid); return Promise.all(N.map(x => sendAction({action: 'nudgeRead', id: x.nid}).catch(() => 0))).then(() => { if(N.length){ ckT(() => invalidateNudges()); return loadNotif(true); } }); }
    function shut(){ if(bg.hidden) return; bg.hidden = true; NF.ed = null; NF.menu = ''; flush(); refreshBell(); }
    window.__closeNotif = shut;
    /* رفتن به خود مورد؛ با «برگشت» همین فهرست و همین ردیف می‌آید */
    async function go(g){
      const x = g.x, k = nfKind(x), id = String(x.goto.id), cm = !!x.openCm; window.__notifRet = {y: body.scrollTop, tab: NF.tab, fid: String(x.fid), until: Date.now() + 20 * 60000}; read(g, true); ckT(() => pushNavBack('اعلان‌ها', () => document.getElementById('bellBtn').click())); shut();
      const el = await gotoAdminItem(k, id, x.goto.who, cm ? 'cm' : ''); if(!cm) return;
      for(let t = 0; t < 20; t++){ const C = Array.from(document.querySelectorAll('.cm-open[data-cm-id="' + CSS.escape(id) + '"]')).filter(b => b.getClientRects().length), b = (el && C.find(y => el.contains(y))) || C[0];
        if(b){ if(!b.classList.contains('on')) b.click(); setTimeout(() => { const p = b.closest('.cm-bar') && b.closest('.cm-bar').parentElement.querySelector('.cm-panel:not([hidden])'); (p || b).scrollIntoView({behavior: 'smooth', block: 'center'}); }, 200); break; } await sleepMs(150); } }
    function remind(x){ const W = String(x.remindWho || (x.goto && x.goto.who) || x.who || '').split('|').filter(Boolean); shut(); openNudge(W[0], nfKind(x) || 'task', (x.goto && x.goto.id) || '', x.title || '');
      if(W.length > 1){ nudgeExtra = new Set(W.slice(1)); const p = document.getElementById('nudgePicks'), b = document.getElementById('nudgeMoreBtn'); if(p){ p.innerHTML = nudgePicksHtml(W[0]); p.hidden = false; } if(b) b.classList.add('on'); }
      const t = document.getElementById('nudgeMsg'); if(t) t.value = 'یادآوری: لطفاً وضعیت این مورد را مشخص کنید.'; }
    async function clearDay(){
      if(!await askConfirm('پاک کردن اعلان‌ها', 'اعلان‌های این فهرست حذف شوند؟ موارد باز و موعددارها تا پایان امروز پنهان می‌شوند.', 'پاک کن')) return; const F = feedCache || [], ids = F.filter(x => x.cat !== 'due').map(x => x.nid || (x.cat === 'missing' && x.rowId)).filter(Boolean); let bad = 0;
      uiPaint(body, nfSkel()); for(const id of ids) if(!await sendAction({action: 'delete', target: 'nudge', id})) bad++;
      F.forEach(x => { if(x.cat === 'missing'){ const r = (nudgeCache.rows || []).find(y => String(pick(y, N.id)) === String(x.rowId)); if(r) missResolved.add(String(pick(r, N.title) || '')); } else if(x.cat === 'due' && x.goto && x.goto.id) muteAlert(x.goto.id); });
      feedMarkSeen(F.map(x => x.fid)); feedMarkCleared(F.map(x => x.fid)); markNotifSeen(); ckT(() => invalidateNudges()); await loadNotif(true); NF.set = false; renderNotif(); refreshBell(); if(bad) showDialog('warn', 'بخشی پاک نشد', toFa(bad) + ' مورد را سرور اجازهٔ حذف نداد؛ ولی از فهرست شما کنار رفتند.'); }

    /* کلیک یک جاست: data-nfx="کار:مقدار" و data-nfid ردیف */
    bg.addEventListener('click', e => {
      if(e.target === bg) return shut(); const b = e.target.closest('[data-nfx]'), i = b ? b.dataset.nfx.indexOf(':') : -1, k = b ? (i < 0 ? b.dataset.nfx : b.dataset.nfx.slice(0, i)) : '', v = i < 0 ? '' : b.dataset.nfx.slice(i + 1), g = b && NF.rows.get(b.dataset.nfid), x = g && g.x;
      if(NF.menu && k !== 'menu'){ NF.menu = ''; if(!b || k === 'go') return renderNotif(); } if(!b || b.disabled) return;
      if(k === 'x') return shut(); if(k === 'tab'){ if(NF.tab === v) return; const was = Array.from(b.parentElement.children).findIndex(t => t.getAttribute('aria-selected') === 'true'), to = Array.from(b.parentElement.children).indexOf(b); NF.tab = v; NF.ed = null; renderNotif(); body.scrollTop = 0; moIn(body, to > was ? 'next' : 'prev'); return; }
      if(k === 'set'){ NF.set = v === '1'; renderNotif(); body.scrollTop = 0; moIn(body, NF.set ? 'next' : 'prev'); return; } if(k === 'more'){ NF.lim[v] = (NF.lim[v] || NF_LIM[v] || NF_LIM.pj) + 20; return renderNotif(); } if(k === 'desk'){ const all = NF.tab === 'pj'; shut(); return openDeck(all ? {all: 1} : undefined); }
      if(k === 'sec'){ const o = b.getAttribute('aria-expanded') !== 'true', s = b.closest('section'); NF.sec.set(v, o); renderNotif(); if(o && !calm()) s.querySelectorAll('.nfx-r, .nfx-ft').forEach((r, i) => r.animate([{opacity: 0, transform: 'translateY(-6px)'}, {opacity: 1, transform: 'none'}], {duration: 240, delay: Math.min(i, 6) * 22, easing: MO.ez, fill: 'backwards'})); return; }
      if(k === 'all'){ const L = (feedCache || []).filter(y => nfTab(y) === 'pj' && (nfExec(y) ? 'exec' : nfKind(y)) === v && y.canRemind); ckqRemind(L.map(ckqNorm)); return; }
      if(k === 'readall'){ const t = NF.tab, L = (feedCache || []).filter(y => !y.seen && nfTab(y) === t && (t === 'news' || y.nid)).concat(t === 'news' ? nfPhotos(feedSeenSet()).filter(y => !y.seen) : []); if(L.length) read({x: L[0], more: L.slice(1)}).then(() => { renderNotif(); refreshBell(); }); return renderNotif(); }
      if(k === 'bell'){ feedPrefSave({off: feedPrefs().off, bell: v}); renderNotif(); return refreshBell(); } if(k === 'unmute'){ feedMuteToggle(v); renderNotif(); return refreshBell(); } if(k === 'clear') return clearDay();
      if(k === 'pref' || k === 'exec'){ if(k === 'exec'){ try{ localStorage.setItem('siteLogM.feedExec.v2', b.type === 'checkbox' && !b.checked ? '0' : '1'); }catch(er){} } else{ const P = feedPrefs(), off = P.off.filter(y => y !== v); if(!b.checked) off.push(v); feedPrefSave({off, bell: P.bell}); } renderNotif(); return refreshBell(); }
      if(!g) return; const id = String(x.fid);
      if(k === 'go'){ if(e.target.closest('.nfx-e, .nfx-c, .nfx-p')) return; return go(g); } e.stopPropagation();
      if(k === 'undo'){ const W = NF.wait.get(id); if(W && !W.busy){ clearTimeout(W.tm); NF.wait.delete(id); renderNotif(); } return; }
      if(k === 'menu'){ NF.menu = NF.menu === id ? '' : id; return renderNotif(); } if(k === 'fold'){ NF.fold[NF.fold.has(id) ? 'delete' : 'add'](id); return renderNotif(); } if(k === 'shut'){ NF.ed = null; return renderNotif(); }
      if(k === 'read'){ read(g).then(() => { if(nfOn()) renderNotif(); refreshBell(); }); return renderNotif(); } if(k === 'hide'){ feedMarkCleared([id].concat((x.__rep || []).map(y => y.fid))); feedMarkSeen([id]); renderNotif(); refreshBell(); return shrToast('فردا دوباره می‌آید'); }
      if(k === 'mute'){ feedMuteToggle(feedDocKey(x)); shrToast(feedMutes().has(feedDocKey(x)) ? 'بی‌صدا شد' : 'دوباره خبر می‌دهد', feedMutes().has(feedDocKey(x)) ? {kind: 'off'} : null); renderNotif(); return refreshBell(); } if(k === 'remind') return remind(x);
      const edit = (kind, val) => { NF.ed = {id, k: kind, v: val}; renderNotif(); const t = body.querySelector('[data-nfxv]'); if(t) t.focus({preventScroll: true}); const r = row(id); if(r) r.scrollIntoView({block: 'nearest', behavior: calm() ? 'auto' : 'smooth'}); };
      if(k === 're') return edit('re', ''); if(k === 'send'){ const s = String((NF.ed || {}).v || '').trim(); if(!s) return body.querySelector('[data-nfxv]').focus(); return later(g, {ok: 'پاسخ فرستاده شد', run: () => nfReply(x, s)}); }
      if(k === 'save'){ const D = nfData(x), p = +NF.ed.v, was = D ? taskStatus(D.r).cls : ''; return later(g, {ok: p >= 100 ? 'پایان کار ثبت شد' : 'پیشرفت ' + ckPc(p) + ' ثبت شد', day: 1, run: async () => { await tpSet(D.id, p); if(p >= 100) await cktSet(nfData(x), 'done'); else if(p > 0 && was !== 'doing') await cktSet(nfData(x), 'doing'); return true; }}); }
      const a = k === 'a' && g.A && g.A[+v]; if(!a) return; if(a.k === 'go') return go(g); if(a.k === 're') return edit('re', ''); if(a.k === 'pg') return edit('pg', String(a.p)); if(a.k === 'due') return openDueSet('task', String(x.goto.id)); if(a.k === 'later') return later(g, a);
      b.disabled = true; Promise.resolve(a.run()).then(() => loadNotif(true)).catch(() => 0).then(() => { if(nfOn()) renderNotif(); refreshBell(); }); });
    bg.addEventListener('input', e => { if(!e.target.matches('[data-nfxv]') || !NF.ed) return; NF.ed.v = e.target.value; if(e.target.type === 'range'){ e.target.style.setProperty('--v', e.target.value + '%'); e.target.nextElementSibling.textContent = ckPc(+e.target.value); } else nfFit(); });
    bg.addEventListener('keydown', e => { const t = e.target;
      if(t.matches('textarea[data-nfxv]') && e.key === 'Enter' && !e.shiftKey && !e.isComposing && !matchMedia('(pointer:coarse)').matches){ e.preventDefault(); t.parentElement.querySelector('button').click(); return; }
      if(t.matches('.nfx-r[data-nfx]') && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); t.click(); } });
    document.addEventListener('keydown', e => { if(e.key !== 'Escape' || bg.hidden) return; if(NF.ed || NF.menu){ NF.ed = null; NF.menu = ''; renderNotif(); e.stopImmediatePropagation(); } else shut(); }, true);
  })();

  document.addEventListener('click', e => { const b = e.target.closest('button[data-nudge-to]'); if(b) openNudge(b.dataset.nudgeTo, b.dataset.nudgeKind, b.dataset.nudgeId, b.dataset.nudgeTitle); });
