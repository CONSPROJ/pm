  /* ====== رویژن‌ها، الحاقیه‌ها و نمودار گردش سند ======
     یک جدول و یک نمودار برای همهٔ سندها، هم در پنل فهرست (doc-list.js) و هم در کارت سند (doc-card.js).
     نسخهٔ سند: صورت وضعیت = ردیف‌های هم‌شماره با «ویرایش»، قرارداد = اصل و الحاقیه‌ها، نقشه = رویژن‌های داخل خود سند.
     ثبت و ویرایش الحاقیه: contracts/amendments.js · گردش نقشه: design-docs.js · ظاهر: css/692-doc-history.css */

  /* ---- رنگ هر طرف و هر حال؛ در فهرست، نوار مرحله‌ها، نمودار و جدول رویژن یکی است ---- */
  const DH_TONE = {n: 'n', w: 'n', i: 'i', p: 'p', c: 'c', td: 'r', pay: 'k', ok: 'g', ifc: 'g', next: 'n', dr: 'i'};
  const dhTone = x => x.k === 'r' ? {emp: 'c', cons: 'k', ctr: 'p'}[x.side] || 'i' : DH_TONE[x.k] || 'i';

  /* ---- نمودار گردش: خط زمان سند. هر مرحله یک ایستگاه با چهرهٔ مسئولش است و خط بعد از آن مدت ماندن در همان مرحله؛
     طول خط به اندازهٔ روزها، تکهٔ سرخ یعنی روزهای بعد از مهلت، خط‌چین یعنی هنوز نرسیده، ضربدر یعنی برگشت خورده ---- */
  const dhW = d => (d == null ? 1 : Math.min(7, 1 + Math.sqrt(Math.max(0, d)) * .8)).toFixed(2);
  function dhNode(x, own){
    const N = x.names && x.names.length ? x.names : x.who ? [x.who] : x.st === 'now' && (x.k === 'i' || x.k === 'dr') && own ? [own] : [], dn = new Set((x.done || []).map(nameKey)), all = x.st === 'ok', av = N.slice(0, 3).map(n => '<i class="av' + (N.length > 1 && (all || dn.has(nameKey(n))) ? ' ok' : '') + '" title="' + esc(n) + '">' + ckpAv(n) + '</i>').join('');
    return {av: '<span class="nd">' + (av || '<i class="av ic">' + icon(CKD_RI[x.k] || 'user') + '</i>') + (N.length > 3 ? '<i class="av mr">+' + toFa(N.length - 3) + '</i>' : '') + '</span>', nm: N.length ? dqlShort(N[0]) + (N.length > 1 ? ' و ' + toFa(N.length - 1) + ' نفر' : '') : '', ttl: N.join('، '), N, dn}; }
  /* نمودار همیشه افقی است و خودش به پهلو می‌لغزد؛ big = نمای بزرگ با نام همهٔ افراد. دورهای پشت سر هم یک مرحله زیر یک کمانک با مجموع روزهایشان */
  function dhFlow(R, own, big){
    if(!R || !R.length) return ''; const z = R[R.length - 1], L = R.slice(), rj = z.st === 'rej';
    /* مرحلهٔ آخر اگر مدت دارد، پایانش هم یک ایستگاه است */
    if(z.days != null && z.st !== 'start') L.push({k: rj ? 'td' : 'ok', end: 1, st: z.st === 'now' ? 'next' : z.st, work: z.st === 'now' ? 'پایان' : rj ? 'برگشت خورد' : 'تمام شد', from: z.st === 'now' ? '' : z.to || ''});
    let q = 0; const G = routeBands(R), gp = i => { const g = G.find(g => i >= g.at && i < g.at + g.n); return !g ? '' : '<span class="gp' + (i === g.at ? ' g0' : '') + (i === g.at + g.n - 1 ? ' g1' : '') + '">' + (i === g.at ? '<b>' + RT_WORK[g.k] + '</b> ' + toFa(g.n) + ' دور، مجموع ' + (g.days ? toFa(g.days) + ' روز' : 'همان روز') : '') + '</span>'; };
    return '<div class="dhf-c' + (L.length > 7 ? ' many' : '') + '"><ol class="dhf' + (G.length ? ' hb' : '') + '">' + L.map((x, i) => { const nx = L[i + 1], o = dhNode(x, own), late = routeLate(x), d = x.days, s = x.end ? ['', ''] : ckdSt(x), bad = x.st === 'rej' && !x.end; if(bad) q++;
      const up = !nx ? '' : d == null ? '' : '<b>' + (d ? toFa(d) + ' روز' : 'همان روز') + '</b>' + (d && x.st === 'now' ? ' تاکنون' : x.lim && d ? '<small> از ' + toFa(x.lim) + '</small>' : '');
      return '<li class="dqt-' + (x.end && rj ? 'r' : dhTone(x)) + ' ' + x.st + (nx ? '' : ' last') + (nx && nx.st === 'next' ? ' to-next' : '') + '" style="--w:' + (nx ? dhW(d) : 0) + (nx ? ';--m:var(--q-' + (nx.end && rj ? 'r' : dhTone(nx)) + ')' : '') + '">'
        + gp(i) + '<span class="ln">' + o.av + (nx ? '<span class="br">' + (late ? '<u style="width:' + (late / d * 100).toFixed(0) + '%"></u>' : '') + (bad ? '<i class="x" title="' + esc('رد ' + toFa(q) + (x.to ? '، ' + noFa(faDate(x.to)) : '') + (x.note ? '، ' + x.note : '')) + '">' + icon('x') + '</i>' : '') + '</span><span class="up' + (late ? ' r' : '') + '">' + up + '</span>' : '') + '</span>'
        + '<span class="lb"><b>' + esc(x.work) + '</b>' + (big && late && x.st !== 'now' ? '<small class="lt">' + toFa(late) + ' روز بعد از مهلت</small>' : '') + (!o.nm ? '' : big ? o.N.map(n => '<span>' + esc(n) + (o.N.length > 1 && o.dn.has(nameKey(n)) ? icon('check') : '') + '</span>').join('') : '<span title="' + esc(o.ttl) + '">' + esc(o.nm) + '</span>') + (x.from ? '<small>' + ckDay(x.from) + (big && x.to && x.to !== x.from ? ' تا ' + (x.st === 'now' ? 'امروز' : ckDay(x.to)) : '') + '</small>' : x.st === 'next' && !x.end ? '<small>هنوز نرسیده</small>' : '')
        + (s[0] && x.st !== 'start' && x.st !== 'next' && x.k !== 'w' ? '<em class="' + s[1] + '">' + s[0] + '</em>' : '') + (x.wait ? '<small>' + toFa(x.wait) + ' روز منتظر ارسال</small>' : '') + (x.note ? '<q title="' + esc(x.note) + '">' + esc(x.note) + '</q>' : '') + '</span></li>'; }).join('') + '</ol></div>'; }

  /* سندی که هنوز گردشش شروع نشده: «تنظیم» با روزها و موعد خودش جاری است */
  function dhR(D){ const R = D.R; if(!D.draft || !R.length || R.some(x => x.st === 'now')) return R; const at = R.findIndex(x => x.st === 'next'), f = (R[0] || {}).from || normDate(admSentDate(D.k, D.r) || pick(D.r, AD.date) || ''), n = f ? faDiff(f, todayShamsi()) : null, d = n != null && n >= 0 ? n : null, lf = D.due && D.due.left;
    return R.slice(0, at < 0 ? R.length : at).concat([{k: 'dr', who: D.own, work: 'تنظیم', from: f, to: todayShamsi(), days: d, lim: d != null && lf != null ? Math.max(0, d + lf) : null, st: 'now', note: ''}], at < 0 ? [] : R.slice(at)); }
  /* زمان هر مرحله در کل مسیر، همهٔ دورها با هم */
  function dhSum(R){ const L = routeSum(R), t = L.reduce((a, x) => a + x.days, 0); if(!t || (L.length < 2 && L[0].n < 2)) return '';
    return '<div class="dhs"><b>مجموع هر مرحله</b><span class="dhs-b" aria-hidden="true">' + L.filter(x => x.days).map(x => '<u class="dqt-' + (DH_TONE[x.k] || 'i') + '" style="flex:' + x.days + '"></u>').join('') + '</span><ul>' + L.map(x => '<li class="dqt-' + (DH_TONE[x.k] || 'i') + '"><i></i>' + RT_WORK[x.k] + ' <b>' + (x.days ? toFa(x.days) + ' روز' : 'همان روز') + '</b>' + (x.n > 1 || x.late ? '<small>' + [x.n > 1 ? toFa(x.n) + ' دور' : '', x.late ? '<em>' + toFa(x.late) + ' روز بعد از مهلت</em>' : ''].filter(Boolean).join('، ') + '</small>' : '') + '</li>').join('') + '</ul></div>'; }
  function dhPct(D){ const p = D.k === 'statement' || D.k === 'contract' ? ckT(() => admPct(D.k, D.r), null) : null; return p == null ? '' : '<div class="dhf-p' + (/^رد/.test(D.rv) ? ' r' : p >= 100 ? ' g' : '') + '"><span>پیشرفت</span><i><u style="width:' + p + '%"></u></i><b>' + toFa(p) + '٪</b></div>'; }

  /* ---- سوابق رد و اصلاح: هر رد با شماره، تاریخ، ردکننده، علت، اصلاح‌کننده و نتیجه ---- */
  function dhRej(D){ if(D.k !== 'statement' && D.k !== 'contract') return ''; const L = ckT(() => rjListOf(D.r), []); if(!L.length) return ''; const F = L.filter(x => x.res && x.fixDays != null && x.fixDays >= 0), av = F.length ? Math.round(F.reduce((a, x) => a + x.fixDays, 0) / F.length) : null;
    return '<section class="dhj">' + ckH('سوابق رد و اصلاح', toFa(L.length) + ' رد' + (av != null ? '، میانگین اصلاح ' + (av ? toFa(av) + ' روز' : 'همان روز') : '')) + '<ol>' + L.slice().reverse().map(x => { const ov = x.live && x.left != null && x.left < 0;
      const st = x.live ? ['در حال اصلاح' + (x.fix ? ' نزد ' + esc(x.fix) : ''), [x.days != null ? x.days ? toFa(x.days) + ' روز' : 'از امروز' : '', !x.due ? '' : ov ? toFa(-x.left) + ' روز از مهلت گذشته' : x.left ? toFa(x.left) + ' روز تا مهلت' : 'مهلت امروز'], ov ? 'r' : 'w'] : x.res && x.res.d ? [(x.res.to === RJ_BACK[x.st] || /^بررسی/.test(x.res.to) ? 'اصلاح و دوباره فرستاده شد' : esc(x.res.to)), [ckDay(x.res.d), x.fixDays >= 0 && x.fixDays != null ? 'اصلاح در ' + (x.fixDays ? toFa(x.fixDays) + ' روز' : 'همان روز') : '', x.lateBy > 0 ? toFa(x.lateBy) + ' روز دیرتر از مهلت' : x.due ? 'در مهلت' : '', esc(x.res.by || '')], x.lateBy > 0 ? 'w' : 'g'] : ['بسته شد', [esc((x.res && x.res.to) || '')], ''];
      return '<li><b>رد ' + toFa(x.n) + '<small>' + esc(RJ_SIDE_T[x.side] || '') + '</small></b><span>' + (x.d ? ckDay(x.d) : 'بدون تاریخ') + '<small>' + esc(x.by || '') + '</small></span><p>' + (x.why ? esc(x.why) : 'علتی نوشته نشده') + ([].concat(x.cats || [], x.ref ? 'نامهٔ ' + x.ref : '').filter(Boolean).length ? '<small>' + esc([].concat(x.cats || [], x.ref ? 'نامهٔ ' + noFa(x.ref) : '').filter(Boolean).join('، ')) + '</small>' : '') + (x.res && x.res.note ? '<small>اصلاحات: ' + esc(x.res.note) + '</small>' : '') + '</p><span class="' + st[2] + '">' + st[0] + '<small>' + st[1].filter(Boolean).join('، ') + '</small></span></li>'; }).join('') + '</ol></section>'; }

  /* نمودار گردش با سرتیتر، دکمه‌های «تعیین موعد» و «اصلاح مسیر»، تیک هر بررسی‌کننده، درصد پیشرفت و سوابق رد */
  function dhRoute(D, big){ const R = dhR(D); if(!R.length) return ''; const x = R.find(y => y.st === 'now' && y.k === 'i' && (y.names || []).length);
    return '<section class="dhf-w">' + ckdRouteH(D, 'نمودار گردش', big ? '' : '<button type="button" class="ckc-lk" data-dhbig="' + esc(D.key) + '">نمای بزرگ</button>') + dhFlow(R, D.own, big) + dhSum(R) + (x ? ckdTicks(D, x) : '') + dhPct(D) + '</section>' + dhRej(D); }
  /* نمای بزرگ: همان نمودار در پنجرهٔ تمام‌عرض، با بزرگ و کوچک کردن */
  const DHZ = [.8, 1, 1.25, 1.5, 1.8]; let dhZ = 1;
  function dhBig(key){ const D = ckdData(key), btn = (d, i, t) => '<button type="button" data-dhz="' + d + '" title="' + t + '" aria-label="' + t + '">' + icon(i) + '</button>'; dhZ = 1;
    fxModal('dhBigM', 'گردش ' + esc(D.name), D.no ? 'شمارهٔ <bdi>' + dqlCode(D.no) + '</bdi>' : '', '<div class="dql-p dhf-big" data-dqlp="' + esc(D.key) + '"><div class="dhz" role="group" aria-label="اندازهٔ نمودار">' + btn(1, 'plus', 'بزرگ‌تر') + '<b>' + toFa(100) + '٪</b>' + btn(-1, 'minus', 'کوچک‌تر') + '</div>' + dhRoute(D, 1) + '</div>', true); }
  document.addEventListener('click', e => { const g = a => e.target.closest && e.target.closest(a), b = g('[data-dhbig]'), z = g('[data-dhz]');
    if(b){ e.preventDefault(); dhBig(b.dataset.dhbig); return; } if(!z) return;
    const w = z.closest('.dhf-big'), c = w.querySelector('.dhf-c'), mid = (Math.abs(c.scrollLeft) + c.clientWidth / 2) / c.scrollWidth; dhZ = Math.max(0, Math.min(DHZ.length - 1, dhZ + +z.dataset.dhz));
    c.firstElementChild.style.zoom = DHZ[dhZ]; w.querySelector('.dhz b').textContent = toFa(Math.round(DHZ[dhZ] * 100)) + '٪'; c.scrollLeft = -(mid * c.scrollWidth - c.clientWidth / 2); });
  /* نمودار بلند از همان اول روی مرحلهٔ جاری می‌ایستد، نه روی نخستین مرحله */
  const dhIO = new IntersectionObserver(L => L.forEach(x => { if(!x.isIntersecting) return; const c = x.target, n = c.querySelector('li.now') || c.querySelector('li.last'); dhIO.unobserve(c); if(!n || c.scrollWidth <= c.clientWidth + 2 || c.scrollLeft) return;
    const a = n.getBoundingClientRect(), b = c.getBoundingClientRect(); c.scrollLeft += (a.left + a.right) / 2 - (b.left + b.right) / 2; }));
  onAdded('.dhf-c:not(.pte-w)', c => dhIO.observe(c));

  /* ---- نسخه‌ها. هر عضو: {n نام، r ردیف، id، d تاریخ، st وضعیت، tn رنگ، R گردش، amt، dif، end، endD، sm خلاصهٔ تغییر، note، ch جزئیات تغییر، F فایل‌ها، fx متن فایل‌ها} ؛ تازه‌ترین اول ---- */
  const dhRevNo = r => +(toEn(sRevRaw(r)).match(/\d+/) || [0])[0];
  function dhKey(r){ const no = dqlNoK(pick(r, AD.sNo)); return no ? ckT(() => normName(ctrCanon(String(pick(r, AD.sParty) || ''))), '') + '|' + dqlNoK(pick(r, AD.sCno)) + '|' + no : ''; }
  let dhG = null;
  /* ردیف‌های یک سند: در هر دور ساختن فهرست فقط یک بار دسته می‌شود */
  /* نام همین نسخه: «الحاقیهٔ ۲» یا «رویژن ۱»؛ برای اصل سند خالی */
  const dhName = (k, r) => { const n = k === 'contract' ? cctAddV(r) : k === 'statement' ? dhRevNo(r) : 0; return n ? (k === 'contract' ? 'الحاقیهٔ ' : 'رویژن ') + toFa(n) : ''; };
  function dhGroup(k, r){
    if(!dhG){ dhG = {statement: new Map(), contract: new Map()}; setTimeout(() => { dhG = null; }, 0); (adminAll || []).forEach(x => { const G = dhG[x.kind], q = !G ? '' : x.kind === 'statement' ? dhKey(x.row) : cctNoK(x.row); if(q){ if(!G.has(q)) G.set(q, []); G.get(q).push(x.row); } }); }
    const L = (dhG[k] && dhG[k].get(k === 'statement' ? dhKey(r) : cctNoK(r))) || [r];
    if(k === 'statement') return L.length > 1 && L.some(x => dhRevNo(x) > 0) ? L.slice().sort((a, b) => dhRevNo(b) - dhRevNo(a)) : [r];
    return L.some(x => !cctAddV(x)) ? L.slice().sort((a, b) => cctAddV(b) - cctAddV(a)) : [r]; }
  /* رویژنِ جایگزین‌شدهٔ صورت وضعیت: در شمارش و فیلترها نمی‌آید (جایش در تاریخچهٔ همان ردیف است) */
  const dhOld = x => x.kind === 'statement' && dhGroup('statement', x.row)[0] !== x.row;
  /* شمار برای ستون فهرست: رویژن جاری و تعداد */
  function dhCount(k, r){ if(k === 'design'){ const R = dsRevsOf(r); return {n: R.length, cur: String((R[R.length - 1] || {}).rev || '0')}; } const G = dhGroup(k, r); return k === 'statement' ? {n: G.length, cur: String(dhRevNo(r) || (G.length > 1 ? 0 : ''))} : {n: G.filter(x => cctAddV(x)).length, cur: String(cctAddV(r) || '')}; }
  const dhRt = L => { const f = (L[0] || {}).from, e = L.filter(x => x.st !== 'next').pop() || {}, n = f ? faDiff(f, e.st === 'now' ? todayShamsi() : e.to || e.from || f) : null; return n != null && n >= 0 ? n : null; };
  function dhVers(k, r){
    if(k === 'design'){ const R = dsRevsOf(r), D = String(pick(r, AD.dParty) || '');
      return R.map((v, i) => { const s = ckdRvSt(v), cur = i === R.length - 1, L = ckT(() => ckdRtDrawing(r, R.slice(0, i + 1)), []); if(!cur) for(let j = L.length - 1; j >= 0 && (L[j].st === 'next' || L[j].st === 'now'); j--) L.pop();
        return {n: 'رویژن ' + noFa(v.rev == null || v.rev === '' ? '0' : v.rev), i, rev: v.rev, cur, d: v.date || ((v.log || [])[0] || {}).d || '', st: s.st || 'بدون گردش', tn: cur ? dqlState(k, r, dqlInfo(k, r))[1] : {ok: 'g', bad: 'r', ext: 'k'}[s.st ? dsTone(s.st) : ''] || 'i', R: L, days: ckT(() => dsCycleDays(v, cur), null), gap: ckT(() => dsGapDays(R, i), null), note: v.note || (v.log || []).map(x => x && x.note).filter(Boolean).pop() || '', who: D, fx: dsRevFiles(r, R, i)}; }).reverse(); }
    if(k !== 'statement' && k !== 'contract') return [];
    const G = dhGroup(k, r), main = G[G.length - 1];
    return G.map((x, i) => { const I = dqlInfo(k, x), pv = G[i + 1], L = ckT(() => ckdRtDoc(k, x), []), v = {r: x, id: String(pick(x, AD.id) || ''), cur: i === 0, d: admSentDate(k, x) || pick(x, AD.date) || '', R: L, days: dhRt(L), fx: admFilesTxt(k, x)}, S = dqlState(k, x, k === 'contract' ? dqlInfoOf(k, x, 1) : I); v.st = S[0]; v.tn = S[1];
      if(k === 'statement'){ v.n = 'رویژن ' + toFa(dhRevNo(x)); v.amt = I.amt; if(pv) v.dif = I.amt - (moneyNum(pick(pv, AD.sAmount)) || 0); v.note = String((ckT(() => rjListOf(x), []).slice(-1)[0] || {}).why || pick(x, AD.sNote) || ''); return v; }
      const a = cctAddV(x); if(!a){ const T = ckT(() => ctTotalAmt(x), {}); v.n = 'اصل قرارداد'; v.main = 1; v.amt = T.base || moneyNum(pick(x, AD.cAmount)) || 0; v.end = normDate(String(cEndRaw(x) || '')) || ''; v.d = pick(x, AD.cStart) || v.d; return v; }
      const D = ckT(() => amdDetail(x, G, main), {}), M = D.money; v.n = 'الحاقیهٔ ' + toFa(a); v.a = a; v.d = D.date || v.d; v.note = D.note || ''; if(M){ v.amt = M.to; v.dif = M.sign * M.amt; } if(D.time){ v.end = D.time.to; v.endD = D.time.d; }
      v.sm = [(D.rows || []).length ? toFa(D.rows.length) + ' ردیف جدول بها' : '', D.adj ? 'تعدیل ' + toFa(Math.abs(D.adj)) + '٪' : '', D.adv ? 'پیش‌پرداخت' : '', D.pen ? 'جریمهٔ تأخیر' : ''].filter(Boolean); v.ch = ckT(() => { amdCardHtml(D, i === 0); return amdCardHtml.__ch; }, ''); return v; }); }

  /* ---- جدول رویژن‌ها / الحاقیه‌ها ---- */
  const DH_OP = new Set(), DH_NM = {statement: 'رویژن‌های صورت وضعیت', contract: 'الحاقیه‌ها', design: 'رویژن‌های نقشه'};
  const dhDif = v => v ? '<small class="' + (v < 0 ? 'dn' : 'up') + '">' + (v < 0 ? 'کاهش ' : 'افزایش ') + dqlMoney(Math.abs(v)) + '</small>' : v === 0 ? '<small>بی‌تغییر</small>' : '';
  const DH_COLS = {
    statement: [['مبلغ (تومان)', 'am', v => '<b>' + (dqlMoney(v.amt) || '—') + '</b>' + dhDif(v.dif)], ['وضعیت', 'st', v => dqlSt(v.st, v.tn)], ['توضیح یا علت برگشت', 'nt', v => esc(noFa(v.note))]],
    contract: [['پایان کار', 'en', v => '<b>' + (v.end ? ckDay(v.end) : '—') + '</b>' + (v.endD ? '<small class="' + (v.endD > 0 ? 'up' : 'dn') + '">' + (v.endD > 0 ? 'تمدید ' : 'کاهش ') + toFa(Math.abs(v.endD)) + ' روز</small>' : '')], ['مبلغ قرارداد (تومان)', 'am', v => '<b>' + (dqlMoney(v.amt) || (v.a ? 'بی‌تغییر' : '—')) + '</b>' + dhDif(v.dif)], ['وضعیت', 'st', v => dqlSt(v.st, v.tn)], ['چه چیزی عوض شد', 'nt', v => v.main ? 'مبنای قرارداد' : esc((v.sm || []).concat(noFa(v.note)).filter(Boolean).join('، '))]],
    design: [['وضعیت', 'st', v => dqlSt(v.st, v.tn)], ['نظر یا دلیل', 'nt', v => esc(noFa(v.note))]]
  };
  const dhFileBtn = (v, D) => { const F = attachList(v.fx); return F.length ? '<span data-fvl="' + esc(F.map(a => a.full).join('\n')) + '" data-fvtitle="' + esc(D.name + '، ' + v.n) + '"><button type="button" class="dhv-f" data-fv="0" title="دیدن فایل ' + esc(v.n) + '">' + icon('paperclip') + toFa(F.length) + '</button></span>' : '<small>—</small>'; };
  function dhBody(D, v){
    const F = attachList(v.fx), k = D.k, x = v.r, ed = D.ed, id = esc(v.id || D.id), B = [];
    if(k === 'design'){ if(ed && v.cur) B.push(ckBtn('اصلاح مرحله', ckdAt('dsedit', D))); if(ed) B.push(ckBtn('افزودن فایل', ckdAt('dsfiles', D) + ' data-dsri="' + v.i + '"')); }
    else{ if(id !== esc(D.id)) B.push(ckBtn('کارت کامل ' + (v.a ? 'الحاقیه' : v.main ? 'قرارداد' : 'این رویژن'), ' data-ckdgo="' + k + '¦' + id + '"')); if(v.a && ckT(() => canEditAdm('contract', x), false)) B.push(ckBtn('ویرایش الحاقیه', ' data-amded="' + id + '"'), '<button type="button" class="ckc-bt i" data-amddel="' + id + '" title="حذف الحاقیه" aria-label="حذف الحاقیه">' + icon('trash') + '</button>'); }
    return (v.note && v.note.length > 110 ? '<p class="dhv-n">' + esc(noFa(v.note)) + '</p>' : '') + (v.ch || '') + dhFlow(v.R, D.own)
      + (F.length ? '<div class="dhv-fs" data-fvl="' + esc(F.map(a => a.full).join('\n')) + '" data-fvtitle="' + esc(D.name + '، ' + v.n) + '">' + fvGridHtml(F) + '</div>' : '')
      + (k === 'design' ? '<div class="crs" data-crs="' + esc(D.id) + '" data-crsrev="' + esc(v.rev) + '"></div>' : '') + (B.length ? '<div class="dhv-a">' + B.join('') + '</div>' : ''); }
  /* نشانهٔ هر نسخه روی خط زمان: شمارهٔ الحاقیه یا رویژن؛ رنگش رنگ وضعیت همان نسخه است */
  const dhNd = v => '<span class="dhv-nd dqt-' + v.tn + '"><i>' + (v.main ? icon('file-text') : v.a ? toFa(v.a) : esc(noFa(v.r ? dhRevNo(v.r) : v.rev == null || v.rev === '' ? '0' : v.rev))) + '</i></span>';
  /* سندی که نسخهٔ زیادی دارد: پنج تای آخر، بقیه با یک دکمه */
  const DH_MAX = 5, DQV_OP = new Set(), DQV_ALL = new Set();
  const dhCut = (V, key, f) => { const all = DQV_ALL.has(key) || V.length <= DH_MAX + 1, L = all ? V : V.slice(0, DH_MAX); return L.map(f).join('') + (all ? '' : '<button type="button" class="dhv-mo" data-dqvall="' + esc(key) + '">نمایش ' + toFa(V.length - DH_MAX) + ' نسخهٔ قدیمی‌تر</button>'); };

  /* ---- نسخه‌ها زیر همان ردیف فهرست، روی یک خط عمودی و در همان ستون‌های فهرست.
     قرارداد الحاقیه‌دار همیشه یک نوار رنگی زیر ردیفش دارد؛ رویژن‌ها با زدن «Rev ۲ از ۳» باز می‌شوند ---- */
  function dqvHtml(k, r, id){
    if(!DH_COLS[k]) return ''; const C = ckT(() => dhCount(k, r), null), ct = k === 'contract'; if(!C || (ct ? !C.n || cctAddV(r) : C.n < 2)) return ''; const key = k + '¦' + id, op = DQV_OP.has(key);
    return '<div class="dqv k-' + k + (op ? ' op' : '') + '" data-dqlp="' + esc(key) + '">' + (ct ? dqvBar(r, key, C.n, op) : '') + '<div class="dqv-l">' + (op ? dqvList(k, r, key) : '') + '</div></div>'; }
  function dqvBar(r, key, n, op){ const T = ckT(() => ctTotalAmt(r), {}), E = ckT(() => cctEndOf(r), {}), ed = ckT(() => canEditAdm('contract', r), false);
    return '<div class="dqv-h"><button type="button" class="dqv-t" data-dqv="' + esc(key) + '" aria-expanded="' + op + '"><b>الحاقیه‌ها</b>' + icon('caret-down') + '</button>' + (T.total && T.add ? '<span>مبلغ با الحاقیه‌ها <b>' + dqlMoney(T.total) + ' تومان</b></span>' : '') + (E.end && E.by && E.end !== E.base ? '<span>پایان کار <b>' + ckDay(E.end) + '</b></span>' : '') + (ed ? '<button type="button" class="dqv-n" data-ctaddend="' + esc(pick(r, AD.id)) + '">' + icon('plus') + 'الحاقیهٔ تازه</button>' : '') + '</div>'; }
  function dqvList(k, r, key){
    const V = ckT(() => dhVers(k, r), []), D = ckdData(key), N = V.length, own = ckT(() => ckdOwn(k, r), '');
    const cell = {'c-am': v => v.a ? v.dif ? '<b class="' + (v.dif < 0 ? 'r' : 'g') + '">' + (v.dif < 0 ? '−' : '+') + dqlMoney(Math.abs(v.dif)) + '</b>' : DQL_0 : '<b>' + (dqlMoney(v.amt) || '—') + '</b>' + (v.main ? '' : dhDif(v.dif)), 'c-vn': v => v.main ? DQL_0 : '<small>' + toFa(k === 'contract' ? v.a : N - V.indexOf(v)) + ' از ' + toFa(k === 'contract' ? N - 1 : N) + '</small>', 'c-st': v => dqlSt(v.st, v.tn), 'c-wh': v => dqlWho(v.r ? ckT(() => ckdOwn(k, v.r), own) || own : own, ''),
      'c-dt': v => { const m = String(ckDay(v.d) || '').match(/^(.*?)(?: ([۰-۹]{4}))?$/); return m && m[1] ? '<span class="dql-tx">' + m[1] + '</span>' + (m[2] ? '<small>' + m[2] + '</small>' : '') : DQL_0; }, 'c-du': v => v.a || v.main ? v.end ? '<b>' + ckDay(v.end) + '</b>' + (v.endD ? '<small>' + (v.endD > 0 ? 'تمدید ' : 'کاهش ') + toFa(Math.abs(v.endD)) + ' روز</small>' : '') : DQL_0 : v.days ? '<small>' + toFa(v.days) + ' روز گردش</small>' : DQL_0, 'c-fi': v => dhFileBtn(v, D)};
    return dhCut(V, key, v => { const kk = key + '¦' + (v.id || v.i), op = DH_OP.has(kk), nt = (v.main ? ['مبنای قرارداد'] : (v.sm || []).concat(noFa(v.note))).filter(Boolean).join('، ');
      return '<div class="dhv-i dqt-' + v.tn + (op ? ' op' : '') + (v.cur ? ' cur' : '') + '" data-dhv="' + esc(kk) + '"><div class="dhv-r dql-g">' + dhNd(v) + '<span class="dhv-tt"><button type="button" class="dhv-t" aria-expanded="' + op + '"><b>' + esc(v.n) + '</b>' + (v.cur ? '<em>' + (v.a ? 'آخرین' : 'جاری') + '</em>' : '') + '</button>' + (nt ? '<small title="' + esc(nt) + '">' + esc(nt) + '</small>' : '') + '</span>'
        + DQL_COLS[k].map(c => { const q = c[1].split(' ')[0]; return '<span class="dql-c ' + c[1] + '">' + (cell[q] ? cell[q](v) : '') + '</span>'; }).join('') + '</div><div class="dhv-b">' + (op ? dhBody(D, v) : '') + '</div></div>'; }); }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dqv], [data-dqvall]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    if(b.dataset.dqvall){ const key = b.dataset.dqvall, p = key.split('¦'), r = ckdRow(p[0], p[1]); DQV_ALL.add(key); const s = b.closest('.dhv-w'); if(s) s.outerHTML = dhTable(ckdData(key)); else b.closest('.dqv-l').innerHTML = dqvList(p[0], r, key); return; }
    const key = b.dataset.dqv, p = key.split('¦'), on = !DQV_OP.has(key); on ? DQV_OP.add(key) : DQV_OP.delete(key);
    document.querySelectorAll('.dqv[data-dqlp="' + CSS.escape(key) + '"]').forEach(x => { if(on) x.querySelector('.dqv-l').innerHTML = dqvList(p[0], ckdRow(p[0], p[1]), key); x.classList.toggle('op', on); }); document.querySelectorAll('[data-dqv="' + CSS.escape(key) + '"]').forEach(x => x.setAttribute('aria-expanded', on)); }, true);
  function dhTable(D){
    const k = D.k; if(!DH_COLS[k]) return ''; const V = ckT(() => dhVers(k, D.r), []), ct = k === 'contract', n = ct ? V.filter(v => v.a).length : V.length, main = ct && V.find(v => v.main), mr = main ? main.r : D.r, ed = D.ed;
    const add = !ed ? '' : ct ? main || !cctAddV(D.r) ? '<button type="button" class="ckc-bt" data-ctaddend="' + esc(pick(mr, AD.id)) + '">' + icon('plus') + 'الحاقیهٔ تازه</button>' : '' : k === 'design' ? '<button type="button" class="ckc-bt"' + ckdAt('dspast', D) + '>ثبت رویژن قبلی</button><button type="button" class="ckc-bt"' + ckdAt('dsrev', D) + '>' + icon('plus') + 'رویژن تازه</button>' : '<button type="button" class="ckc-bt" data-dhnew="' + esc(D.id) + '">' + icon('plus') + 'رویژن تازه</button>';
    const T = ct && n ? ckT(() => ctTotalAmt(mr), {}) : null, E = ct ? ckT(() => cctEndOf(mr), {}) : null, pt = ct ? ckT(() => cbhEff(cendKey(mr)).length, 0) : 0;
    const sum = ct && (n || pt) ? '<p class="dhv-s">' + [n && T.total ? '<span>مبلغ با الحاقیه‌ها <b>' + dqlMoney(T.total) + ' تومان</b>' + (T.add ? ' (' + (T.add < 0 ? 'کاهش ' : 'افزایش ') + ckPc(Math.abs(T.add) / (T.base || T.total) * 100) + ')' : '') + '</span>' : '', n && E.end ? '<span>پایان کار <b>' + ckDay(E.end) + '</b>' + (E.by && E.end !== E.base ? ' با الحاقیهٔ ' + esc(toFa(E.by)) : '') + '</span>' : '', pt ? '<span>جدول بها <b>' + toFa(pt) + ' ردیف</b> <button type="button" class="ckc-lk" data-amdtbl="' + esc(pick(mr, AD.id)) + '">دیدن</button></span>' : ''].filter(Boolean).join('') + '</p>' : '';
    const hd = ckH(DH_NM[k], n ? toFa(n) + (ct ? ' الحاقیه' : ' رویژن') : '', add ? '<span class="ckc-hb">' + add + '</span>' : '');
    if(ct ? !n : V.length < 2 && k === 'statement') return '<section class="dhv-w">' + hd + sum + '<p class="ckc-nt">' + (ct ? 'برای این قرارداد الحاقیه‌ای ثبت نشده است.' : 'این صورت وضعیت هنوز رویژن دیگری ندارد.') + '</p></section>';
    return '<section class="dhv-w">' + hd + sum + '<div class="dhv k-' + k + '"><div class="dhv-r dhv-h"><span></span><span>' + (ct ? 'نسخه' : 'رویژن') + '</span><span>تاریخ</span>' + DH_COLS[k].map(c => '<span class="c-' + c[1] + '">' + c[0] + '</span>').join('') + '<span class="c-dy">مدت گردش</span><span class="c-f">فایل</span><span></span></div>'
      + dhCut(V, D.key, v => { const key = D.key + '¦' + (v.id || v.i), op = DH_OP.has(key); return '<div class="dhv-i' + (op ? ' op' : '') + (v.cur ? ' cur' : '') + '" data-dhv="' + esc(key) + '"><div class="dhv-r">' + dhNd(v) + '<button type="button" class="dhv-t" aria-expanded="' + op + '"><b>' + esc(v.n) + '</b>' + (v.cur ? '<em>جاری</em>' : '') + '</button><span class="c-d" data-th="تاریخ">' + (v.d ? ckDay(v.d) : '—') + '</span>' + DH_COLS[k].map(c => '<span class="c-' + c[1] + '" data-th="' + c[0] + '">' + c[2](v) + '</span>').join('') + '<span class="c-dy" data-th="مدت گردش">' + (v.days ? toFa(v.days) + ' روز' : v.days === 0 && v.R.length > 2 ? 'همان روز' : '—') + '</span><span class="c-f" data-th="فایل">' + dhFileBtn(v, D) + '</span><span class="c-o">' + icon('caret-down') + '</span></div><div class="dhv-b">' + (op ? dhBody(D, v) : '') + '</div></div>'; }) + '</div></section>'; }
  /* باز شدن هر نسخه در همان جا: گردش، تغییرها و فایل‌های خودش */
  document.addEventListener('click', e => { const h = e.target.closest && e.target.closest('.dhv-i > .dhv-r'); if(!h || e.target.closest('.dhv-f')) return; e.preventDefault(); const i = h.parentNode, key = i.dataset.dhv, on = !DH_OP.has(key), p = key.split('¦'), b = i.querySelector('.dhv-b');
    on ? DH_OP.add(key) : DH_OP.delete(key); if(on){ const D = ckdData(p[0] + '¦' + p[1]), v = dhVers(p[0], D.r).find(x => String(x.id || x.i) === p[2]); if(v) b.innerHTML = dhBody(D, v); ckT(() => crsPaintAll()); } i.classList.toggle('op', on); h.querySelector('.dhv-t').setAttribute('aria-expanded', on); });
  /* رویژن تازهٔ صورت وضعیت: همان مشخصات با مبلغ و فایل تازه؛ رویژن قبلی با گردش خودش می‌ماند */
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-dhnew]'); if(!b || b.disabled) return; e.preventDefault(); const r0 = ckdRow('statement', b.dataset.dhnew); if(!r0) return;
    const G = dhGroup('statement', r0), r = G[0], g = a => String(pick(r, a) || '').trim(), no = dhRevNo(r) + 1; if(!g(AD.sNo)){ showDialog('warn', 'شماره ندارد', 'اول شمارهٔ این صورت وضعیت را در «ویرایش» بنویسید تا رویژن‌ها زیر همان شماره بیایند.'); return; }
    const a = await askForm('رویژن ' + toFa(no) + ' صورت وضعیت ' + noFa(g(AD.sNo)), {kind: 'area', sub: g(AD.sParty), label: 'چه چیزی اصلاح شد', more: [{k: 'n', t: 'مبلغ تازه (ریال)', kind: 'money', need: 1, v: g(AD.sAmount)}, {k: 'd', t: 'تاریخ', kind: 'date', need: 1, v: todayShamsi()}], file: 'فایل رویژن تازه', ok: 'ثبت رویژن'}); if(!a) return; b.disabled = true;
    try{ let u = ''; if(a.file){ let f = a.file; try{ f = await upPrep(f); }catch(er){} u = await upEnqueue(() => upTry(f, null, 'statement')); }
      const c = await docCreate('statement', [{contractName: g(AD.sName), party: g(AD.sParty), contractNo: g(AD.sCno), number: g(AD.sNo), amount: String(moneyNum(a.x.n) || ''), sentDate: a.x.d, notify: '', note: a.v || '', owner: ckdOwn('statement', r), link: u || '', review: RV_DRAFT, stType: g(AD.sType), revision: String(no)}], {date: a.x.d});
      if(!c.ok){ showDialog('err', 'ثبت نشد', c.detail || 'اتصال را بررسی کنید و دوباره بزنید.'); lastServerError = ''; return; }
      const id = String((c.created[0] || {}).id || ''), lc = ckT(() => docLocOf('statement', r), ''); if(id && lc) await docSide([[1, 'محل بایگانی', () => window.docLocSave('statement', id, lc)]]);
      shrToast('رویژن ' + toFa(no) + ' ثبت شد', {sub: 'در حال تنظیم'}); clearNetCache(); await loadAdmin(); }
    catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } finally{ b.disabled = false; } });
