  /* ====== گزارش کارگاه در یک بازه: هفتگی، ماهانه، سه‌ماهه، سالانه و دلخواه ======
     بالا: بازه، عددها و ستون نفرات (تا ۴۵ روز هر روز، بعد هر هفته، بعد هر ماه؛ هر ستون همان روز یا بازه را باز می‌کند).
     بعد هر پیمانکار یک ردیف: عکس اول و آخر بازه، کارها، طبقه‌ها، نفرات روزها و تفاوت با بازهٔ قبل؛ زدن ردیف پنجرهٔ همان
     پیمانکار است. زیر آن فعالیت‌ها، موانع، گزارش‌دهندگان، تخصص، طبقات ساختمان و «روزبه‌روز». پیشوند: rrp؛ پایهٔ مشترک: drp */
  let rrpD = null;   // دادهٔ بازه‌ای که روی صفحه است
  const RRP_BY = [['men', 'نفر-روز'], ['ctr', 'پیمانکار'], ['fl', 'طبقه'], ['rep', 'گزارش‌دهنده']], RRP_WS = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'];
  const rrpSort = () => { const [k, d] = String(ckT(() => upref('rrpSort'), '') || 'men').split(':'); return {k: RRP_BY.some(x => x[0] === k) ? k : 'men', rev: d === 'r'}; };
  const rrpDm = d => { const p = faParts(d); return p ? toFa(p[2]) + ' ' + FA_MONTHS[p[1] - 1] : ''; };
  const rrpDow = d => { const g = faToDate(toFa(d)); return g ? g.getDay() : 0; };
  const rrpT = (a, b) => String(a || '').localeCompare(String(b || ''), 'fa');

  function rrpData(rows, iss, mac, dates, opts){
    const K = (dates || []).map(dayKey), at = new Map(K.map((d, i) => [d, i])), LC = new Map(), D = {K, dates, at, iss, mac, opts: opts || {}, W: [], open: new Set(), q: '', all: false};
    D.V = K.map(d => ({d, men: 0, am: 0, m: 0, W: []}));
    rows.forEach(r => {
      const c = String(pick(r,F.contractor) || '').trim(), a = String(pick(r,F.activity) || '').trim(), i = at.get(dayKey(pick(r,F.date))); if(i == null || (!c && !a)) return;
      const z = pick(r,F.zone), sub = pick(r,F.sub), k = z + '¦' + sub; if(!LC.has(k)) LC.set(k, drpLoc(z, sub));
      const w = {i, c, a, k: String(pick(r,F.skill) || '').trim(), men: menOf(r), am: isAmani(c), z, L: LC.get(k), ph: pick(r,F.photos), eng: pick(r,F.engineer) || '', bal: String(pick(r,F.id) || '').indexOf('balance:') === 0};
      D.W.push(w); const v = D.V[i]; v.W.push(w); v.men += w.men; if(w.am) v.am += w.men;
    });
    iss.forEach(r => { const i = at.get(dayKey(pick(r,F.date))); if(i != null) D.V[i].m++; });
    D.men = drpSum(D.V, v => v.men); D.am = drpSum(D.V, v => v.am); D.n = D.V.filter(v => v.men).length;
    D.C = rrpAgg(D, D.W); D.B = rrpBuckets(D); D.pv = null; return D;
  }
  /* ردیف‌ها به تفکیک پیمانکار */
  function rrpAgg(D, W){
    const M = new Map(); W.forEach(w => { const c = w.c || 'بدون نام'; let o = M.get(c); if(!o) M.set(c, o = {c, am: w.am, men: 0, W: [], V: new Map(), n: 0}); o.men += w.men; o.W.push(w); o.V.set(w.i, (o.V.get(w.i) || 0) + w.men); });
    M.forEach(o => { o.n = [...o.V.values()].filter(Boolean).length; }); return M;
  }
  /* ستون‌ها: هر روز، هر هفته (شنبه تا جمعه) یا هر ماه. ستون هفته و ماه میانگین روزهای کاری است تا هفتهٔ ناقص کوتاه دیده نشود */
  function rrpBuckets(D, kind){
    const n = D.K.length, k = kind || (n <= 45 ? 'd' : n <= 130 ? 'w' : 'm'), B = []; let key = null;
    D.K.forEach((d, i) => { const p = faParts(d), w = (rrpDow(d) + 1) % 7, x = k === 'd' ? i : k === 'm' ? p[0] * 100 + p[1] : i - w; let b = B[B.length - 1];
      if(!b || x !== key){ key = x; B.push(b = {a: i, b: i, k, l: k === 'd' ? toFa(p[2]) : k === 'm' ? FA_MONTHS[p[1] - 1] : rrpDm(d)}); } b.b = i; });
    B.forEach(b => { const V = D.V.slice(b.a, b.b + 1), A = V.filter(v => v.men), q = k === 'd' ? 1 : A.length || 1; b.n = A.length; b.v = Math.round(drpSum(V, v => v.men) / q); b.am = Math.round(drpSum(V, v => v.am) / q); b.m = drpSum(V, v => v.m); b.sum = drpSum(V, v => v.men);
      const full = k === 'w' ? 7 : k === 'm' ? 29 : 1; b.part = b.b - b.a + 1 < full; b.t = k === 'd' ? drpWd(D.K[b.a]) + rrpDm(D.K[b.a]) : k === 'm' ? b.l : rrpDm(D.K[b.a]) + ' تا ' + rrpDm(D.K[b.b]); }); return B;
  }
  /* بازهٔ هم‌اندازهٔ قبل، با همان قاعدهٔ تراز نیرو که خود گزارش دارد */
  const rrpPM = new Map();
  /* ماه تقویمی با ماه پیش از خودش (اگر هنوز تمام نشده، با همان تعداد روز از اول ماه قبل)؛ بقیه با همان تعداد روز پیش از شروع بازه */
  function rrpPd(D){
    let n = D.K.length, a = faAddDays(toFa(D.K[0]), -n); if(rangeMode === 'month' && rangeMonth){ const l = faParts(faAddDays(toFa(D.K[0]), -1)); a = l[0] + '/' + l[1] + '/1'; n = rrpPart(D) ? Math.min(n, l[2]) : l[2]; }
    const L = []; for(let i = 0; i < n; i++) L.push(normDate(faAddDays(toFa(normDate(a)), i))); return L;
  }
  const rrpPart = D => rangeMode === 'month' && !!rangeMonth && dayKey(D.K[D.K.length - 1]) === dayKey(todayShamsi()) && D.K.length < 29;
  async function rrpPrev(D){
    const days = rrpPd(D), a = days[0], b = days[days.length - 1], pj = viewProjNow(), key = a + '|' + b + '|' + pj, c0 = rrpPM.get(key); if(c0 && Date.now() - c0.at < 120000) return c0.d;
    let L = (await window.supaAllPages('activities?select=id,date_fa,project,engineer,contractor,skill,zone,ostad,shagerd&date_fa=gte.' + encodeURIComponent(a) + '&date_fa=lte.' + encodeURIComponent(b)) || []).map(x => fromSupa('activities', x)); if(pj) L = L.filter(r => pick(r,F.project) === pj);
    try{ ctrCanonRows(L, new Map()); }catch(e){} try{ L = await withBalanceRows(L, days); }catch(e){}
    const at = new Map(days.map((d, i) => [dayKey(d), i])), P = {men: 0, V: days.map(() => 0), C: new Map(), n: 0};
    L.forEach(r => { const i = at.get(dayKey(pick(r,F.date))), m = menOf(r), c = String(pick(r,F.contractor) || '').trim(); if(i == null) return; P.men += m; P.V[i] += m; if(c) P.C.set(c, (P.C.get(c) || 0) + m); });
    P.n = P.V.filter(Boolean).length; rrpPM.set(key, {at: Date.now(), d: P}); if(rrpPM.size > 8) rrpPM.delete(rrpPM.keys().next().value); return P;
  }
  function rrpFill(){
    const D = rrpD; if(!D || D.opts.filtered || D.pv || D.K.length < 2) return;
    rrpPrev(D).then(P => { D.pv = P; }, () => { D.pv = 'x'; }).then(() => { if(rrpD !== D) return; const t = document.getElementById('rrpT'), l = document.getElementById('rrpL'); if(t) uiPaint(t, rrpTop(D)); if(l) uiPaint(l, rrpList(D)); });
  }
  const rrpP = D => D.pv && D.pv !== 'x' && D.pv.n ? D.pv : null;
  const rrpPn = () => ({week: 'هفتهٔ قبل', month: rangeMonth ? (rrpD && rrpPart(rrpD) ? 'همین روزها در ماه قبل' : 'ماه قبل') : 'سی روز قبل', quarter: 'سه ماه قبل', year: 'سال قبل'})[rangeMode] || 'بازهٔ قبل';
  const rrpIn = () => ({week: 'این هفته', month: 'این ماه', quarter: 'این سه ماه', year: 'این سال'})[rangeMode] || 'این بازه';
  const rrpDv = (a, b) => a === b ? '<em class="drp-d">بی‌تغییر</em>' : '<em class="drp-d ' + (a > b ? 'up' : 'dn') + '">' + (b ? toFa(Math.abs(a - b)) + (a > b ? ' بیشتر' : ' کمتر') : 'تازه') + '</em>';
  /* تا وقتی بازهٔ قبل کمتر گزارش دارد (اول کار سامانه)، مقایسه با میانگین روز است نه جمع */
  function rrpVs(D){ const P = rrpP(D); if(!P || !D.n) return ''; const a = D.men / D.n, b = P.men / P.n, x = b ? Math.round((a - b) / b * 100) : 0;
    return '<em class="' + (x > 0 ? 'up' : x < 0 ? 'dn' : '') + '" title="میانگین هر روز در ' + rrpPn() + ': ' + toFa(Math.round(b)) + ' نفر">' + (x ? toFa(Math.abs(x)) + '٪ ' + (x > 0 ? 'بیشتر' : 'کمتر') + ' از ' + rrpPn() : 'برابر ' + rrpPn()) + '</em>'; }

  /* ---- بالا: عددها و ستون‌ها ---- */
  function rrpBars(B, o){
    const n = B.length, pv = o.pv, mx = Math.max(1, ...B.map(b => b.v), ...(pv || [0])), act = B.filter(b => b.v), avg = !pv && act.length > 3 ? Math.round(drpSum(act, b => b.v) / act.length) : 0, top = B.reduce((a, b, i) => b.v > B[a].v ? i : a, 0);
    return '<div class="drp-b rrp-b' + (o.sm ? ' sm' : '') + (n > 20 ? ' many' : '') + '" dir="ltr">' + (avg ? '<u style="--h:' + (avg / mx).toFixed(3) + '"></u><span class="av">میانگین ' + toFa(avg) + '</span>' : '')
      + B.map((b, i) => '<button type="button" class="c' + (b.v ? '' : ' z') + (n <= 20 || i % 5 === 0 ? ' k' : '') + '" data-rrgo="' + o.K[b.a] + '|' + o.K[b.b] + '" title="' + esc(b.t + (b.v ? '، ' + toFa(b.v) + ' نفر' + (b.k === 'd' ? '' : ' در هر روز کاری') + (b.am && b.am < b.v ? ' (پیمانی ' + toFa(b.v - b.am) + '، امانی ' + toFa(b.am) + ')' : '') : '، بدون گزارش') + (b.m ? '، ' + toFa(b.m) + ' مانع' : '') + (pv && pv[i] ? '، ' + rrpPn() + ' ' + toFa(pv[i]) : '')) + '"><b style="--h:' + ((pv && pv[i] > b.v && (pv[i] - b.v) / mx < .24 ? pv[i] : b.v) / mx).toFixed(3) + '">' + (b.v && (n <= 20 || i === top) ? toFa(b.v) : '') + '</b><i style="--h:' + (b.v / mx).toFixed(3) + '">' + (b.am ? '<s style="height:' + (b.am / b.v * 100).toFixed(1) + '%"></s>' : '') + '</i>' + (pv && pv[i] ? '<var style="--h:' + (pv[i] / mx).toFixed(3) + '"></var>' : '') + (b.m && !o.sm ? '<em></em>' : '') + '<small>' + (b.k === 'd' && n <= 10 ? (o.sm ? RRP_WS[rrpDow(o.K[b.a])] : FA_DAYS[rrpDow(o.K[b.a])]) + ' ' : '') + '<bdi>' + b.l + '</bdi></small></button>').join('') + '</div>';
  }
  function rrpTop(D){
    const n = D.K.length, last = D.K[n - 1], P = rrpP(D), y = faParts(last), kd = D.B[0].k, week = n <= 10;
    const nm = rangeMode === 'week' && rangeWeek ? 'هفتهٔ ' + weekLabel(rangeWeek) : rangeMode === 'month' && rangeMonth ? FA_MONTHS[y[1] - 1] + ' ' + toFa(y[0]) : rrpDm(D.K[0]) + ' تا ' + rrpDm(last);
    const sb = {week: rangeWeek ? '' : 'هفت روز آخر', month: rangeMonth ? '' : 'سی روز آخر', quarter: 'سه ماه آخر', year: 'یک سال آخر'}[rangeMode];
    const st = [[D.men, 'نفر-روز'], [D.n ? Math.round(D.men / D.n) : 0, 'نفر در روز'], [[...D.C.values()].filter(o => o.men && !o.am).length, 'پیمانکار'], [D.n, n === D.n ? 'روز کاری' : 'روز از ' + toFa(n)], [D.iss.length, 'مانع', D.iss.length ? 'r' : '']];
    return '<div class="l"><div><h2>' + esc(nm) + '</h2><small>' + (sb === undefined ? toFa(n) + ' روز' : sb) + (kd !== 'd' ? '، ' + toFa(faParts(D.K[0])[0]) + (faParts(D.K[0])[0] !== y[0] ? ' و ' + toFa(y[0]) : '') : '') + '</small></div><dl>' + st.map(x => '<div' + (x[2] ? ' class="' + x[2] + '"' : '') + '><dd>' + toFa(x[0]) + '</dd><dt>' + x[1] + '</dt></div>').join('') + '</dl>' + (D.men ? '<p>پیمانی ' + toFa(D.men - D.am) + '، امانی ' + toFa(D.am) + rrpVs(D) + '</p>' : '') + '</div>'
      + '<div class="g"><h3>' + (kd === 'd' ? 'نفرات هر روز' : 'میانگین نفرات هر روز در هر ' + (kd === 'w' ? 'هفته' : 'ماه')) + '<small class="lg">' + (D.am && D.am < D.men ? '<i></i>پیمانی<i class="b"></i>امانی' : '') + (week && P ? '<u></u>' + rrpPn() : '') + '</small></h3>' + (D.n ? rrpBars(D.B, {K: D.K, pv: week && P ? P.V : null}) : '<p class="drp-no">در این بازه گزارشی ثبت نشده است.</p>') + '</div>';
  }

  /* ---- پیمانکارها ---- */
  const rrpPics = W => { const L = []; W.forEach(w => { if(w.ph) drpPics(w).forEach(a => L.push({a, i: w.i})); }); return L.sort((x, y) => x.i - y.i); };
  /* عکس اول و آخر بازه، هر کدام با تاریخش؛ همهٔ عکس‌ها پشت همان‌ها ورق می‌خورند */
  function rrpPhs(D, o){ const L = rrpPics(o.W); if(!L.length) return ''; const n = L.length, X = n > 1 ? [0, n - 1] : [0];
    return '<span class="drp-ph rrp-ph" data-fvl="' + esc(L.map(x => x.a.full).join('\n')) + '" data-fvtitle="' + esc(o.c) + '" data-fvmeta="' + window.fvMetaReg({ctr: o.c, src: 'گزارش روزانه'}) + '">' + X.map(i => '<button type="button" data-fv="' + i + '" title="' + toFa(n) + ' عکس">' + (ATT_KIND(L[i].a.ext) === 'vid' ? icon('play') : drpTh(L[i].a)) + '<b class="on">' + rrpDm(D.K[L[i].i]) + '</b></button>').join('') + '</span>'; }
  function rrpActs(W){ const M = new Map(); W.forEach(w => { if(!w.a) return; const k = nameKey(w.a), x = M.get(k) || {a: w.a, men: 0, W: []}; x.men += w.men; x.W.push(w); M.set(k, x); }); return [...M.values()].sort((a, b) => b.men - a.men); }
  /* «طبقهٔ ۵ تا ۸»؛ طبقه‌های پراکنده با تعداد */
  function rrpFls(W){
    const M = new Map(); W.forEach(w => w.L.fs.forEach(k => { if(!M.has(k)) M.set(k, w.L.ord); })); const F = ckT(() => spFloors(), null) || [], ix = k => F.findIndex(f => f.key === k), K = [...M.keys()].filter(k => ix(k) >= 0).sort((a, b) => ix(b) - ix(a));
    if(!K.length) return {t: (W.find(w => w.L.fl) || {L: {fl: ''}}).L.fl, h: ''}; const L = K.map(floorLabel), num = K.every(k => /^\d+$/.test(toEn(k))), run = K.length > 2 && ix(K[0]) - ix(K[K.length - 1]) === K.length - 1;
    return {t: K.length <= 2 ? L[0] + (L[1] ? ' و ' + (num ? toFa(K[1]) : L[1]) : '') : run ? L[0] + ' تا ' + (num ? toFa(K[K.length - 1]) : L[L.length - 1]) : toFa(K.length) + ' طبقه', h: L.join('، ')};
  }
  const rrpPls = W => { const L = [...new Set(W.flatMap(w => [toFa(w.L.pl), toFa(w.L.sub)]).filter(Boolean))]; return {t: L.slice(0, 2).join('، ') + (L.length > 2 ? ' و ' + toFa(L.length - 2) + ' جای دیگر' : ''), h: L.join('، ')}; };
  function rrpCells(D, o, mx){
    if(D.K.length <= 10) return '<span class="rrp-c" dir="ltr">' + D.K.map((d, i) => { const v = o.V.get(i) || 0; return '<i' + (v ? ' style="--p:' + Math.round(12 + Math.min(1, v / (o.am ? Math.max(mx, ...o.V.values()) : mx)) * 58) + '%"' : ' class="z"') + ' title="' + esc(drpWd(d) + rrpDm(d) + '، ' + (v ? toFa(v) + ' نفر' : 'نبوده')) + '">' + (v ? toFa(v) : '') + '</i>'; }).join('') + '</span>';
    const V = D.B.map(b => { let s = 0; for(let i = b.a; i <= b.b; i++) s += o.V.get(i) || 0; return b.k === 'd' ? s : s / Math.max(1, b.n); }), m = Math.max(1, ...V);
    return '<span class="rrp-s" dir="ltr">' + V.map((v, i) => '<i class="' + (v ? '' : 'z') + '" style="--h:' + (v / m).toFixed(3) + '" title="' + esc(D.B[i].t + '، ' + (v ? toFa(Math.round(v)) + ' نفر' : 'نبوده')) + '"></i>').join('') + '</span>';
  }
  function rrpGroups(D){
    const S = rrpSort(), sort = M => [...M.values()].sort((a, b) => (a.am - b.am) || (S.k === 'ctr' ? rrpT(a.c, b.c) : b.men - a.men || rrpT(a.c, b.c))); let G;
    if(S.k !== 'fl' && S.k !== 'rep'){ const L = sort(D.C); if(S.rev) L.reverse(); return [['', L]]; }
    const M = new Map(), O = new Map(); D.W.forEach(w => { const k = S.k === 'fl' ? w.L.fl || 'بدون طبقه' : w.bal ? 'گزارش کارگری' : w.eng || 'گزارش‌دهنده ثبت‌نشده'; if(!M.has(k)) M.set(k, []); M.get(k).push(w); O.set(k, w.L.ord); });
    G = [...M].sort((a, b) => S.k === 'fl' ? O.get(b[0]) - O.get(a[0]) || rrpT(a[0], b[0]) : rrpT(a[0], b[0])).map(([k, W]) => [k, sort(rrpAgg(D, W)), W]); return S.rev ? G.reverse() : G;
  }
  function rrpList(D){
    const S = rrpSort(), G = rrpGroups(D), P = rrpP(D), flat = G.length === 1 && !G[0][0], vs = flat && !!P, mx = Math.max(1, ...[...D.C.values()].filter(o => !o.am).flatMap(o => [...o.V.values()])), pic = D.W.some(w => w.ph && drpPics(w).length);
    const row = o => { const A = rrpActs(o.W), f = S.k === 'fl' ? rrpPls(o.W) : rrpFls(o.W), sk = [...new Set(o.W.map(w => w.k).filter(Boolean))], nm = A.slice(0, 2).map(x => toFa(x.a)).join('، ');
      return '<div class="rrp-r' + (o.am ? ' am' : '') + '" data-rro="' + esc(o.c) + '"><span class="drp-a">' + dqlPic(o.c) + '<span><button type="button" data-hrprof="' + esc(o.c) + '" title="کارت ' + esc(o.c) + '">' + esc(o.c) + '</button>' + (sk.length ? '<small>' + esc(sk.slice(0, 2).join('، ')) + '</small>' : '') + '</span></span>' + (pic ? rrpPhs(D, o) || '<span class="drp-ph no"></span>' : '')
        + '<button type="button" class="rrp-w" data-rro="' + esc(o.c) + '"><span>' + (nm ? esc(nm) : 'بدون شرح') + '</span>' + (A.length > 2 ? '<small>و ' + toFa(A.length - 2) + ' کار دیگر</small>' : '') + '</button><span class="rrp-f" title="' + esc(f.h) + '">' + esc(f.t || '') + '</span>' + rrpCells(D, o, mx)
        + '<span class="rrp-n"><b>' + toFa(o.men) + '</b><small>' + toFa(o.n) + ' روز</small></span>' + (vs ? '<span class="drp-v">' + rrpDv(o.men, P.C.get(o.c) || 0) + '</span>' : '') + '</div>'; };
    const head = (k, L, W) => '<div class="drp-g' + (S.k === 'fl' ? ' f' : '') + '">' + (S.k === 'rep' ? dqlPic(k) : '') + '<b' + (S.k === 'fl' ? zoneLinkAttr(W[0].z) : '') + '>' + esc(S.k === 'rep' ? drpNm(k) : k) + '</b><em>' + toFa(drpSum(L, o => o.men)) + ' نفر-روز، ' + toFa(L.length) + ' پیمانکار</em></div>';
    const hb = k => '<button type="button" data-rrs="' + k + '" class="' + (S.k === k ? 'on' + (S.rev ? ' rev' : '') : '') + '">' + (k === 'fl' && S.k === k ? 'محل' : RRP_BY.find(x => x[0] === k)[1]) + icon('caret-down') + '</button>', gone = flat && P ? [...P.C].filter(x => x[1] && !D.C.has(x[0]) && !isAmani(x[0])).sort((a, b) => b[1] - a[1]) : [];
    return '<div class="rrp-in' + (pic ? '' : ' nop') + (vs ? '' : ' nov') + '"><div class="rrp-h">' + hb('ctr') + (pic ? '<span>' + (D.K.length <= 10 ? 'عکس' : 'اول و آخر بازه') + '</span>' : '') + '<span>کارها</span>' + hb('fl') + (D.K.length <= 10 ? '<span class="rrp-c" dir="ltr">' + D.K.map(d => '<u>' + RRP_WS[rrpDow(d)] + '</u>').join('') + '</span>' : '<span>' + ({d: 'روزها', w: 'هفته‌ها', m: 'ماه‌ها'})[D.B[0].k] + '</span>') + hb('men') + (vs ? '<span title="' + rrpPn() + '">' + rrpPn().replace('همین روزها در ', '') + '</span>' : '') + '</div>'
      + G.map(([k, L, W]) => (k ? head(k, L, W) : '') + L.map(row).join('')).join('') + (gone.length ? '<p class="drp-go">' + rrpPn() + ' بودند و ' + rrpIn() + ' نه: ' + gone.slice(0, 12).map(x => '<button type="button" data-hrprof="' + esc(x[0]) + '">' + esc(x[0]) + '</button> ' + toFa(x[1]) + ' نفر-روز').join('، ') + '</p>' : '') + '</div>';
  }

  /* ---- فعالیت‌ها: تمام‌شده در بازه، پیش رو و عقب‌افتاده ---- */
  function rrpTasks(D){
    const T0 = ((typeof tasksAll !== 'undefined' && tasksAll) || []).filter(r => r && !r.__adm); if(!T0.length) return '';
    const fin = r => ckT(() => taskStatus(r).cls === 'done', false), end = faToDate(toFa(D.K[D.K.length - 1])), ah = D.K.length <= 10 ? 7 : 30, lim = +end + ah * 864e5;
    const done = T0.filter(r => { const x = taskDoneDate(r); return x && D.at.has(dayKey(x)); }), open = T0.filter(r => !fin(r)).map(r => ({r, d: taskDue(r)})).filter(x => x.d), late = open.filter(x => x.d < end), next = open.filter(x => x.d >= end && +x.d <= lim).sort((a, b) => a.d - b.d);
    const row = (r, x, c) => '<button type="button" class="rrp-e" data-rxtask="' + esc(pick(r,T.id) || '') + '">' + dqlPic(pick(r,T.m1)) + '<span><b>' + esc(toFa(pick(r,T.title) || 'فعالیت')) + '</b><small>' + esc([pick(r,T.m1), toFa(pick(r,T.floor) || '')].filter(Boolean).join('، ')) + '</small></span><em' + (c ? ' class="' + c + '"' : '') + '>' + x + '</em></button>';
    const box = (t, sm, L, no) => '<section class="drp-c rrp-g"><h3>' + t + sm + '</h3>' + (L.length ? L.slice(0, 6).join('') + (L.length > 6 ? '<details class="rrp-m"><summary>' + toFa(L.length - 6) + ' مورد دیگر</summary>' + L.slice(6, 60).join('') + '</details>' : '') : '<p class="drp-no">' + no + '</p>') + '</section>';
    const pg = ckT(() => { const s = pgSkills(); return s.length ? Math.round(drpSum(s, pgSkillPct) / s.length) : null; }, null);
    return '<div class="drp-2" id="secRngTasks">' + (!done.length ? '' : box('تمام‌شده در ' + rrpIn(), '<small>' + toFa(done.length) + ' فعالیت' + (pg != null ? '، پیشرفت فیزیکی ' + toFa(pg) + '٪' : '') + '</small>', done.map(r => row(r, rrpDm(taskDoneDate(r)), 'up')), ''))
      + box('پیش رو', '<small>' + toFa(next.length) + ' فعالیت تا ' + (ah === 7 ? 'هفت' : 'سی') + ' روز بعد' + (done.length ? '' : '، ' + rrpIn() + ' فعالیتی تمام نشده') + (late.length ? '، <span class="dn">' + toFa(late.length) + ' عقب از موعد</span>' : '') + '</small>', next.map(x => { const n = Math.round((x.d - end) / 864e5); return row(x.r, n ? toFa(n) + ' روز دیگر' : 'همان روز', n <= 2 ? 'w' : ''); }), 'کاری با موعد نزدیک نیست.') + '</div>';
  }

  /* ---- موانع، گزارش‌دهندگان، تخصص، روند ---- */
  function rrpIss(D){
    let nw = 0, fx = 0; ckT(() => tbCache.items.forEach(l => l.forEach(it => { if(it.date && D.at.has(dayKey(faDateOf(it.date) || ''))) nw++; (it.events || []).forEach(v => { if(v.type === 'رفع' && v.date && D.at.has(dayKey(faDateOf(v.date) || ''))) fx++; }); })));
    const L = D.iss.map(r => { const l = drpLoc(pick(r,I.zone), ''), who = pick(r,I.who), e = pick(r,F.engineer), n = r.__issN || 1, d = dayKey(pick(r,F.date));
      return '<div class="drp-q">' + icon('warning-circle') + '<span class="q"><b>' + esc(toFa(pick(r,I.text))) + '</b><small>' + [l.fl && '<span' + zoneLinkAttr(pick(r,I.zone)) + '>' + esc(l.fl) + '</span>', esc(toFa(l.pl)), who && '<button type="button" data-hrprof="' + esc(who) + '">' + esc(who) + '</button>', n > 1 && r.__issFirst !== d ? toFa(n) + ' بار، از ' + rrpDm(r.__issFirst) + ' تا ' + rrpDm(d) : rrpDm(d)].filter(Boolean).join('، ') + '</small></span>' + drpNg(e, 'مانع: ' + pick(r,I.text), 'پیگیری') + '</div>'; });
    return '<section class="drp-c drp-i" id="secIssues"><h3>موانع<small>' + (L.length ? toFa(L.length) + ' مورد' : '') + (nw || fx ? (L.length ? '، ' : '') + 'در فعالیت‌ها ' + toFa(nw) + ' تازه و ' + toFa(fx) + ' رفع‌شده' : '') + '</small></h3>' + (L.length ? L.slice(0, 6).join('') + (L.length > 6 ? '<details class="rrp-m"><summary>' + toFa(L.length - 6) + ' مانع دیگر</summary>' + L.slice(6).join('') + '</details>' : '') : '<p class="drp-no">در این بازه مانعی ثبت نشده است.</p>') + '</section>';
  }
  function rrpReps(D){
    if(D.opts.filtered) return ''; const M = new Map(); D.W.forEach(w => { if(w.bal || !w.eng) return; const k = nameKey(w.eng), x = M.get(k) || {n: w.eng, d: new Set(), c: 0}; x.d.add(w.i); x.c++; M.set(k, x); });
    REQUIRED_REPORTERS.forEach(n => { if(!M.has(nameKey(n))) M.set(nameKey(n), {n, d: new Set(), c: 0}); }); const L = [...M.values()].sort((a, b) => b.d.size - a.d.size || rrpT(a.n, b.n)), t = Math.max(1, D.n);
    return L.length ? '<section class="drp-c drp-y rrp-y"><h3>گزارش‌دهندگان<small>روزهایی که گزارش داده‌اند</small></h3>' + L.slice(0, 14).map(x => '<div><span>' + dqlPic(x.n) + '<b title="' + esc(x.n) + '">' + esc(drpNm(x.n)) + '</b></span><u><i style="width:' + Math.min(100, x.d.size / t * 100).toFixed(1) + '%"></i></u><em>' + (x.d.size ? toFa(x.d.size) + ' از ' + toFa(t) : '<small class="w">نفرستاده</small>') + '</em></div>').join('') + '</section>' : '';
  }
  function rrpSk(D){
    const M = new Map(); D.W.forEach(w => { const k = w.k || (w.am ? 'امانی' : 'سایر'), x = M.get(k) || [0, 0]; x[+w.am] += w.men; M.set(k, x); }); const L = [...M].map(([k, x]) => [k, x, x[0] + x[1]]).filter(x => x[2]).sort((a, b) => b[2] - a[2]).slice(0, 12), m = Math.max(1, ...L.map(x => x[2])), bar = (n, c) => n ? '<i' + c + ' style="width:' + (n / m * 100).toFixed(1) + '%"></i>' : '';
    return L.length < 2 ? '' : '<section class="drp-c drp-y" id="secCharts"><h3>نفر-روز هر تخصص' + (D.am && D.am < D.men ? '<small class="lg"><i></i>پیمانی<i class="b"></i>امانی</small>' : '') + '</h3>' + L.map(x => '<div><span title="' + esc(x[0]) + '">' + esc(x[0]) + '</span><u>' + bar(x[1][0], '') + bar(x[1][1], ' class="b"') + '</u><b>' + toFa(x[2]) + '</b></div>').join('') + '</section>';
  }
  /* هفته‌ها (بازهٔ ماهانه) یا ماه‌ها (بازهٔ بلند) کنار هم؛ سال خودش نمودار ماه دارد */
  function rrpTrend(D){
    const n = D.K.length, k = n < 14 || n > 130 ? '' : n <= 45 ? 'w' : 'm', B = k ? rrpBuckets(D, k).filter(b => b.v) : []; if(B.length < 2) return ''; const m = Math.max(...B.map(b => b.v));
    return '<section class="drp-c drp-y rrp-z"><h3>' + (k === 'w' ? 'هفته‌به‌هفته' : 'ماه‌به‌ماه') + '<small>میانگین نفر در روز کاری</small></h3>' + B.map((b, i) => { const p = i ? B[i - 1].v : 0, x = p ? Math.round((b.v - p) / p * 100) : 0; return '<div role="button" tabindex="0" data-rrgo="' + D.K[b.a] + '|' + D.K[b.b] + '" title="' + esc(b.t + '، ' + toFa(b.sum) + ' نفر-روز در ' + toFa(b.n) + ' روز کاری' + (b.m ? '، ' + toFa(b.m) + ' مانع' : '')) + '"><span>' + esc(b.t) + (b.part ? '<small>ناقص</small>' : '') + '</span><u><i style="width:' + (b.v / m * 100).toFixed(1) + '%"></i></u><b>' + toFa(b.v) + '</b><em class="' + (x > 0 ? 'up' : x < 0 ? 'dn' : '') + '">' + (x ? toFa(Math.abs(x)) + '٪ ' + (x > 0 ? 'بیشتر' : 'کمتر') : '') + '</em></div>'; }).join('') + '</section>';
  }
  function rrpMac(D){
    const G = new Map(); D.mac.forEach(r => { const n = String(pick(r,M.name) || '').trim() || 'بدون نام', d = dayKey(pick(r,F.date)); if(!G.has(n)) G.set(n, new Set()); G.get(n).add(d); }); const L = [...G].map(([n, s]) => [n, s.size]).sort((a, b) => b[1] - a[1]).slice(0, 12), m = Math.max(1, ...L.map(x => x[1]));
    return L.length ? '<section class="drp-c drp-y" id="secMachines"><h3>ماشین‌آلات<small>روزهایی که کار کرده‌اند</small></h3>' + L.map(x => '<div><span title="' + esc(x[0]) + '">' + esc(x[0]) + '</span><u><i style="width:' + (x[1] / m * 100).toFixed(1) + '%"></i></u><b>' + toFa(x[1]) + '</b></div>').join('') + '</section>' : '';
  }

  /* ---- روزبه‌روز: هر روز یک خط؛ باز که شود کارهای همان روز ---- */
  const rrpNorm = v => faFold(toEn(String(v || ''))).replace(/[ۀة]/g, 'ه').replace(/[\u200c\u200f\u200e\u0640]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  function rrpDays(D){
    const Q = rrpNorm(D.q).split(' ').filter(Boolean), hit = w => { if(w.q == null) w.q = rrpNorm([w.c, w.a, w.k, w.L.fl, w.L.pl, w.L.sub, w.z, w.eng, D.K[w.i]].join(' ')); return Q.every(x => w.q.includes(x)); }, mx = Math.max(1, ...D.V.map(v => v.men));
    const L = D.V.map((v, i) => ({v, i, W: Q.length ? v.W.filter(hit) : v.W})).filter(x => x.W.length || (!Q.length && x.v.m)).reverse(); if(!L.length) return '<p class="drp-no">کاری با این جست‌وجو پیدا نشد.</p>';
    const S = Q.length ? L.slice(0, 20) : D.all ? L : L.slice(0, 7), pics = (N, c) => { N = [...new Set(N.filter(Boolean))]; return '<span class="' + c + '">' + N.slice(0, 6).map(n => dqlPic(n)).join('') + (N.length > 6 ? '<small><bdi dir="ltr">+' + toFa(N.length - 6) + '</bdi></small>' : '') + '</span>'; };
    return S.map(({v, i, W}) => { const op = Q.length || D.open.has(i), d = D.K[i], n = drpSum(W, w => w.men), am = drpSum(W.filter(w => w.am), w => w.men);
      return '<section class="rrp-d' + (op ? ' on' : '') + '"><button type="button" class="hd" data-rrd="' + i + '" aria-expanded="' + !!op + '"><span class="dt"><b>' + FA_DAYS[rrpDow(d)] + '</b><small>' + rrpDm(d) + '</small></span><span class="mb"><i style="width:' + ((n - am) / mx * 100).toFixed(1) + '%"></i><i class="b" style="width:' + (am / mx * 100).toFixed(1) + '%"></i></span><b class="n">' + toFa(n) + '</b>' + pics(W.map(w => w.c), 'cs') + pics(W.filter(w => !w.bal).map(w => w.eng), 'es') + '<span class="m">' + (v.m ? toFa(v.m) + ' مانع' : '') + '</span>' + icon('caret-down') + '</button>'
        + (op ? '<div class="bd">' + W.slice().sort((a, b) => (a.am - b.am) || rrpT(a.c, b.c)).map(w => '<div class="ln"><span class="c">' + dqlPic(w.c || w.eng) + '<b>' + esc(w.c || 'بدون نام') + '</b></span><span class="a">' + esc(toFa(w.a || w.k || 'بدون شرح')) + '</span><span class="p">' + esc([w.L.fl, toFa(w.L.pl), toFa(w.L.sub)].filter(Boolean).join('، ')) + '</span><span class="e">' + (w.bal ? 'از گزارش کارگری' : esc(drpNm(w.eng))) + '</span><b class="n">' + toFa(w.men) + ' نفر</b></div>').join('') + '<button type="button" class="go" data-rrgo="' + d + '|' + d + '">گزارش کامل این روز</button></div>' : '') + '</section>'; }).join('')
      + (L.length > S.length ? '<button type="button" class="rrp-all" data-rrall="1">' + (Q.length ? 'همهٔ نتیجه‌ها' : toFa(L.length - S.length) + ' روز دیگر') + '</button>' : '');
  }

  function rrpHtml(rows, iss, mac, dates, opts){
    /* تازه شدن همان بازه (رسیدن دادهٔ نو) روز باز و جست‌وجوی کاربر را نمی‌بندد */
    const was = rrpD, D = rrpD = rrpData(rows || [], iss || [], mac || [], dates || [], opts), S = rrpSort(); if(was && String(was.K) === String(D.K)) Object.assign(D, {open: was.open, q: was.q, all: was.all});
    setTimeout(rrpFill, 0); const pair = L => { L = L.filter(Boolean); return L.length ? '<div class="drp-2">' + L.join('') + '</div>' : ''; };
    return '<div class="jpr-src" hidden id="jumpBar"></div><div class="drp rrp" data-noava><section class="drp-c drp-t rrp-t' + (D.B.length > 20 ? ' wide' : '') + '" id="secStatus"><div id="rrpT">' + rrpTop(D) + '</div></section>'
      + (D.W.length ? '<section class="drp-c drp-k" id="secContractors"><header><h3>کار ' + rrpIn() + '<small>' + toFa([...D.C.values()].filter(o => !o.am).length) + ' پیمانکار، ' + toFa(D.men) + ' نفر-روز</small></h3><div class="drp-s" role="group" aria-label="مرتب بر اساس"><span>مرتب بر اساس</span><div>' + RRP_BY.map(x => '<button type="button" data-rrs="' + x[0] + '" aria-pressed="' + (S.k === x[0]) + '">' + x[1] + '</button>').join('') + '</div></div></header><div id="rrpL">' + rrpList(D) + '</div></section>' : '')
      + (D.opts.filtered ? '' : rrpTasks(D)) + pair([rrpIss(D), rrpReps(D)]) + pair([rrpSk(D), rrpTrend(D), rrpMac(D)]) + (D.W.length ? buildingHtml(rows) : '')
      + (D.W.length ? '<section class="drp-c rrp-k" id="secRangeDaily"><header><h3>روزبه‌روز<small>' + toFa(D.n) + ' روز کاری</small></h3><label>' + icon('magnifying-glass') + '<input type="search" data-rrq="1" value="' + esc(D.q) + '" placeholder="پیمانکار، کار، طبقه یا گزارش‌دهنده" autocomplete="off"></label></header><div id="rrpK">' + rrpDays(D) + '</div></section>' : '') + '</div>';
  }

  /* ---- پنجرهٔ یک پیمانکار در همین بازه ---- */
  function rrpOpen(c){
    const D = rrpD, o = D && D.C.get(c); if(!o) return; const P = rrpP(D), L = rrpPics(o.W), f = rrpFls(o.W), A = rrpActs(o.W), sk = [...new Set(o.W.map(w => w.k).filter(Boolean))], X = D.iss.filter(r => pick(r,I.who) && sameEntity(pick(r,I.who), c));
    const m = fxModal('drpM', esc(c), esc(rrpDm(D.K[0]) + ' تا ' + rrpDm(D.K[D.K.length - 1])), '', true); m.classList.add('drp-mb'); m.dataset.noava = '1';
    const B = D.B.map(b => { let s = 0; for(let i = b.a; i <= b.b; i++) s += o.V.get(i) || 0; return Object.assign({}, b, {v: b.k === 'd' ? s : Math.round(s / Math.max(1, b.n)), am: 0, m: 0}); }), show = L.slice(-5).reverse();
    m.querySelector('.fx-bd').innerHTML = (L.length ? '<div class="drp-f" data-fvl="' + esc(L.map(x => x.a.full).join('\n')) + '" data-fvtitle="' + esc(c) + '" data-fvmeta="' + window.fvMetaReg({ctr: c, src: 'گزارش روزانه'}) + '">' + show.map((x, j) => '<button type="button" data-fv="' + (L.length - 1 - j) + '" title="بزرگ‌تر">' + (ATT_KIND(x.a.ext) === 'vid' ? icon('play') : drpTh(x.a)) + '<b>' + (j === 4 && L.length > 5 ? '<bdi dir="ltr">+' + toFa(L.length - 5) + '</bdi>' : rrpDm(D.K[x.i])) + '</b></button>').join('') + '</div>' : '')
      + '<div class="drp-u"><div class="who"><button type="button" class="pr" data-hrprof="' + esc(c) + '">' + dqlPic(c) + '<span><b>' + esc(c) + '</b><small>کارت پیمانکار</small></span></button></div><dl class="dk">' + [['تخصص', sk.slice(0, 2).join('، ')], ['طبقه', f.t]].filter(x => x[1]).map(x => '<div><dt>' + x[0] + '</dt><dd>' + esc(toFa(x[1])) + '</dd></div>').join('') + '</dl><dl class="fg"><div><dd>' + toFa(o.men) + '</dd><dt>نفر-روز</dt></div><div><dd>' + toFa(o.n ? Math.round(o.men / o.n * 10) / 10 : 0) + '</dd><dt>نفر در روز</dt></div><div><dd>' + toFa(o.n) + '</dd><dt>روز حضور</dt></div><div><dd>' + toFa(Math.max(0, D.n - o.n)) + '</dd><dt>روز نبوده</dt></div>' + (P ? '<div class="v">' + rrpDv(o.men, P.C.get(c) || 0) + '<dt>نسبت به ' + rrpPn() + '</dt></div>' : '') + '</dl></div>'
      + '<div class="drp-j rrp-j"><section><h3>نفرات</h3>' + rrpBars(B, {K: D.K, sm: 1}) + (X.length ? '<h3>موانع</h3>' + X.map(r => '<p class="x">' + icon('warning-circle') + '<span>' + esc(toFa(pick(r,I.text))) + '<small>' + rrpDm(pick(r,F.date)) + '</small></span></p>').join('') : '') + '</section><section><h3>کارها<small>' + toFa(A.length) + ' کار</small></h3><div class="pv">' + A.slice(0, 40).map(x => { const l = x.W[x.W.length - 1], q = rrpFls(x.W), I2 = x.W.map(w => w.i), a = Math.min(...I2), b = Math.max(...I2); return '<div class="ln"><span><b>' + esc(toFa(x.a)) + '</b><small>' + esc([q.t || toFa(l.L.pl), a === b ? rrpDm(D.K[a]) : rrpDm(D.K[a]) + ' تا ' + rrpDm(D.K[b])].filter(Boolean).join('، ')) + '</small></span><em>' + toFa(x.men) + ' نفر-روز</em></div>'; }).join('') + '</div></section></div>';
    m.addEventListener('click', e => { if(e.target.closest('[data-hrprof]')) m.remove(); });
  }

  /* یک روز: گزارش همان روز؛ چند روز: همین صفحه با بازهٔ دلخواه */
  function rrpGo(a, b){
    document.querySelectorAll('#drpM').forEach(m => m.remove()); rangeWeek = ''; rangeMonth = '';
    if(a === b){ rangeMode = 'day'; viewDate.value = toFa(a); viewDate.dispatchEvent(new Event('input', {bubbles: true})); viewDate.dispatchEvent(new Event('change', {bubbles: true})); } else { rangeMode = 'custom'; rangeCustom.from = toFa(a); rangeCustom.to = toFa(b); }
    syncRangeCaps(); syncMonthCaps(); loadReports(); scrollToSection(document.getElementById('reportView'));
  }
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s), D = rrpD; let b;
    if((b = q('[data-rxtask]')) && b.dataset.rxtask){ if(window.deckOpenAt && ckT(() => window.deckOpenAt('task', b.dataset.rxtask), false)) return; gotoAdminItem('task', b.dataset.rxtask); return; }
    if(!D) return;
    if((b = q('[data-rrs]'))){ const S = rrpSort(), k = b.dataset.rrs; ckT(() => uprefSet('rrpSort', k + (S.k === k && !S.rev ? ':r' : ''))); uiPaint(document.getElementById('rrpL'), rrpList(D)); document.querySelectorAll('.rrp .drp-s [data-rrs]').forEach(x => x.setAttribute('aria-pressed', x.dataset.rrs === k)); return; }
    if((b = q('[data-rrgo]'))){ rrpGo(...b.dataset.rrgo.split('|')); return; }
    if((b = q('[data-rrd]'))){ if(D.q) return; const i = +b.dataset.rrd; D.open.has(i) ? D.open.delete(i) : D.open.add(i); uiPaint(document.getElementById('rrpK'), rrpDays(D)); return; }
    if(q('[data-rrall]')){ D.all = true; uiPaint(document.getElementById('rrpK'), rrpDays(D)); return; }
    if((b = q('[data-rro]')) && !q('[data-hrprof], [data-fv], [data-flr]') && !(q('button') && !q('.rrp-w'))) rrpOpen(b.dataset.rro);
  });
  document.addEventListener('input', e => { if(!rrpD || !e.target.matches || !e.target.matches('[data-rrq]')) return; rrpD.q = e.target.value; uiPaint(document.getElementById('rrpK'), rrpDays(rrpD)); });
