  /* ====== گزارش روزانهٔ کارگاه ======
     بالا: روز، هوا، نفرات و ستون چهارده روز آخر (هر ستون آن روز را باز می‌کند). بعد کارهای روز، هر کار یک ردیف: پیمانکار،
     عکس، شرح، طبقه، محل و موقعیت، گزارش‌دهنده و نفرات؛ مرتب بر اساس هر کدام. زدن ردیف پنجرهٔ همان کار را باز می‌کند.
     پیشوند همه: drp */
  let drpD = null;   // دادهٔ گزارشی که روی صفحه است
  const DRP_BY = [['ctr', 'پیمانکار'], ['fl', 'طبقه'], ['rep', 'گزارش‌دهنده'], ['men', 'نفرات']];
  const drpSort = () => { const [k, d] = String(ckT(() => upref('drpSort'), '') || 'ctr').split(':'); return {k: DRP_BY.some(x => x[0] === k) ? k : 'ctr', rev: d === 'r'}; };
  const drpNm = n => String(n || '').replace(/^(آقای|خانم|مهندس)\s+/, '');
  const drpTh = a => attThumb(a) || wsImgFull(a);
  const drpSum = (L, f) => L.reduce((n, x) => n + f(x), 0);

  /* محل ثبت‌شده به سه بخش: طبقه، محل و موقعیت. «طبقه» از نام محل پاک می‌شود تا دو بار نوشته نشود */
  function drpLoc(z, sub){
    z = String(z || '').trim(); sub = String(sub || '').trim(); let P = {fs: [], l1: z};
    if(z){ const z1 = ckT(() => zmRight(z), z) || z; P = ckT(() => slParse(z1), null) || {fs: [], l1: z1}; }
    let fs = P.fs || []; /* نوشته‌های قدیمی: «طبقه ۵ - واحد ۵۰۲» یک طبقه است، نه دو تا */
    if(P.raw && fs[0] === 'ALL'){ const m = [...new Set((toEn(z).match(/طبقه\D{0,3}\d{1,2}(?!\d)/g) || []).map(x => x.match(/\d+/)[0]))]; if(m.length === 1) fs = m; }
    const all = fs.length > 3 || fs[0] === 'ALL', F = ckT(() => spFloors(), null) || [];
    let pl = P.per ? [...new Set(fs.map(k => P.per[k]).filter(Boolean))].join('، ') : String(P.l1 || '');
    if(P.raw && fs.length === 1) pl = pl.replace(/^\s*طبقه[\u0654\u200c\s]*[\d۰-۹]+\s*[-·،]?\s*/, '');
    if(/^\d{3,4}$/.test(toEn(pl))) pl = 'واحد ' + pl;
    if(!pl){ pl = sub; sub = ''; } if(pl === sub) sub = '';
    /* بالاترین طبقه اول؛ spFloors از بام شروع می‌شود */ const o = fs.length && !all ? Math.max(...fs.map(k => { const i = F.findIndex(f => f.key === k); return i < 0 ? 0 : F.length - i; })) : 0;
    return {fs: all ? [] : fs, fl: !fs.length ? '' : all ? 'چند طبقه' : fs.map(floorLabel).join('، '), pl, sub, ord: o || (all ? 0 : -1)};
  }

  /* همهٔ آنچه صفحه لازم دارد؛ یک بار از ردیف‌های خام ساخته می‌شود */
  function drpData(rows, date, iss, mac, opts){
    const D = {date, iss, mac, opts: opts || {}, W: [], prev: null, tr: null}, me = meNow();
    rows.forEach(r => {
      const c = pick(r,F.contractor), a = pick(r,F.activity), id = String(pick(r,F.id) || ''), eng = pick(r,F.engineer) || 'گزارش‌دهنده ثبت‌نشده', bal = id.indexOf('balance:') === 0;
      if(id) rowMap.setK('day', id, r); if(!c && !a) return;
      const o = num(pick(r,F.ostad)), s = num(pick(r,F.shagerd));
      D.W.push({i: D.W.length, id, c, k: pick(r,F.skill), a, o, s, men: o + s, z: pick(r,F.zone), sub: pick(r,F.sub), L: drpLoc(pick(r,F.zone), pick(r,F.sub)), ph: pick(r,F.photos), eng, tm: clockOf(pick(r,F.time)), bal,
        ed: !!id && !bal && ((eng === me && can('write.editOwn')) || can('rep.editAny'))});
    });
    [[iss, I], [mac, M]].forEach(([L, K]) => L.forEach(r => { const id = pick(r,K.id); if(id) rowMap.setK('day', id, r); }));
    D.men = drpSum(D.W, w => w.men); D.am = drpSum(D.W.filter(w => isAmani(w.c)), w => w.men);
    D.C = new Map(); D.W.forEach(w => { if(!w.c) return; const x = D.C.get(w.c) || {men: 0, n: 0}; x.men += w.men; x.n++; D.C.set(w.c, x); });
    if(prevStats && prevStats.date && !D.opts.filtered) D.prev = prevStats;
    /* گزارش‌دهندگان: موظف‌ها و هر کس دیگری که فرستاده؛ مرخصی و روز معاف، نفرستاده حساب نمی‌شود */
    const got = new Map(); rows.concat(iss, mac).forEach(r => { const e = pick(r,F.engineer); if(!e || String(pick(r,F.id) || '').indexOf('balance:') === 0) return; const k = nameKey(e), t = pick(r,F.time), x = got.get(k); if(!x) got.set(k, {n: e, t}); else if(t && (!x.t || t < x.t)) x.t = t; });
    D.R = REQUIRED_REPORTERS.map(n => { const x = got.get(nameKey(n)); return {n, ok: !!x, t: x ? clockOf(x.t) : '', off: !x && ckT(() => rptExcused(date, n), false)}; });
    got.forEach((x, k) => { if(!REQUIRED_REPORTERS.some(n => nameKey(n) === k)) D.R.push({n: x.n, ok: true, t: clockOf(x.t)}); }); D.R.sort((a, b) => b.ok - a.ok || (a.off ? 1 : 0) - (b.off ? 1 : 0));
    return D;
  }

  /* ---- ستون‌های روزها: چپ به راست، روز گزارش پررنگ ---- */
  function drpBars(V, o){
    const mx = Math.max(1, ...V.map(x => x.v)), act = V.filter(x => x.v && !x.on), avg = act.length > 1 ? Math.round(drpSum(act, x => x.v) / act.length) : 0, top = V.reduce((a, x, i) => x.v > V[a].v ? i : a, 0);
    return '<div class="drp-b' + (o && o.sm ? ' sm' : '') + '" dir="ltr">' + (avg ? '<u style="--h:' + (avg / mx).toFixed(3) + '"></u><span class="av">میانگین ' + toFa(avg) + '</span>' : '') + V.map((x, i) => { const tg = o && o.go && !x.on ? 'button type="button" data-drpgo="' + esc(x.d) + '"' : 'span';
      return '<' + tg + ' class="c' + (x.on ? ' on' : '') + (x.v ? '' : ' z') + '" title="' + esc(x.t || '') + '"><b>' + (x.v && (x.on || i === top) ? toFa(x.v) : '') + '</b><i style="--h:' + (x.v / mx).toFixed(3) + '"></i>' + (x.m ? '<em></em>' : '') + '<small>' + toFa(String(+toEn(String(x.d)).split(/[\/-]/)[2] || '')) + '</small></' + tg.split(' ')[0] + '>'; }).join('') + '</div>';
  }
  /* چهارده روز آخر: فقط تاریخ، پیمانکار و نفرات خوانده می‌شود، با همان قاعدهٔ تراز نیرو که خود گزارش دارد */
  const drpTr = new Map();   // دو دقیقه
  async function drpTrend(date){
    const D = []; for(let i = 13; i >= 0; i--) D.push(normDate(faAddDays(toFa(date), -i)));
    const c0 = drpTr.get(date); if(c0 && Date.now() - c0.at < 120000) return c0.V;
    const rg = '&date_fa=gte.' + encodeURIComponent(D[0]) + '&date_fa=lte.' + encodeURIComponent(D[13]) + '&limit=20000';
    const [a, b] = await Promise.all([supaFetch('activities?select=id,date_fa,project,engineer,contractor,skill,zone,ostad,shagerd' + rg), supaFetch('issues?select=date_fa' + rg).catch(() => [])]);
    let L = (a || []).map(x => fromSupa('activities', x)); try{ L = await withBalanceRows(L, D); }catch(e){}
    const M0 = new Map(D.map(k => [k, {d: k, v: 0, am: 0, m: 0}]));
    L.forEach(r => { const x = M0.get(normDate(pick(r,F.date) || '')); if(!x) return; const n = menOf(r); x.v += n; if(isAmani(pick(r,F.contractor))) x.am += n; });
    (b || []).forEach(r => { const x = M0.get(normDate(r.date_fa || '')); if(x) x.m++; });
    const out = [...M0.values()]; drpTr.set(date, {at: Date.now(), V: out}); if(drpTr.size > 12) drpTr.delete(drpTr.keys().next().value); return out;
  }
  const drpWd = d => { const g = faToDate(d); return g ? FA_DAYS[g.getDay()] + ' ' : ''; };
  function drpChart(D){
    if(!D.tr) return '<div class="drp-b wait" aria-hidden="true">' + '<span class="c z"><i></i></span>'.repeat(14) + '</div>';
    if(D.tr === 'x' || D.tr.filter(x => x.v).length < 2) return '<p class="drp-no">نمودار نفرات بعد از ثبت چند روز گزارش کشیده می‌شود.</p>';
    const V = D.tr.map((x, i) => { const on = i === 13, v = on ? D.men : x.v, am = on ? D.am : x.am, m = on ? D.iss.length : x.m; return {d: x.d, v, m, on, t: drpWd(x.d) + toFa(x.d) + (v ? '، ' + toFa(v) + ' نفر (پیمانی ' + toFa(v - am) + '، امانی ' + toFa(am) + ')' : '، بدون گزارش') + (m ? '، ' + toFa(m) + ' مانع' : '')}; });
    return drpBars(V, {go: 1});
  }
  function drpFillTrend(){
    const D = drpD; if(!D || D.opts.filtered || D.tr) return;
    drpTrend(D.date).then(t => { D.tr = t; }, () => { D.tr = 'x'; }).then(() => { const b = document.getElementById('drpCh'); if(b && drpD === D) uiPaint(b, drpChart(D)); });
  }

  /* ---- بالای صفحه ---- */
  function drpTop(D){
    const p = D.prev, d = p ? D.men - (p.workers || 0) : 0, fl = new Set(); D.W.forEach(w => w.L.fs.forEach(k => fl.add(k)));
    const pl = fl.size || new Set(D.W.map(w => w.L.pl).filter(Boolean)).size;
    const st = [[D.men, 'نفر'], [D.C.size, 'پیمانکار'], [pl, fl.size ? 'طبقه' : 'محل']].concat(D.mac.length ? [[D.mac.length, 'ماشین']] : [], [[D.iss.length, 'مانع', D.iss.length ? 'r' : '']]);
    return '<section class="drp-c drp-t" id="secStatus"><div class="l"><h2>' + esc(faDateLong(D.date) || toFa(D.date)) + '</h2>' + (window.wxDayHtml ? window.wxDayHtml(D.date, 1) : '')
      + '<dl>' + st.map(x => '<div' + (x[2] ? ' class="' + x[2] + '"' : '') + '><dd>' + toFa(x[0]) + '</dd><dt>' + x[1] + '</dt></div>').join('') + '</dl>'
      + (D.men ? '<p>پیمانی ' + toFa(D.men - D.am) + '، امانی ' + toFa(D.am) + (p ? '<em class="' + (d > 0 ? 'up' : d < 0 ? 'dn' : '') + '">' + (d ? toFa(Math.abs(d)) + ' نفر ' + (d > 0 ? 'بیشتر' : 'کمتر') + ' از دیروز' : 'برابر دیروز') + '</em>' : '') + '</p>' : '') + '</div>'
      + '<div class="g"><h3>نفرات هر روز<small>برای دیدن هر روز، ستونش را بزنید</small></h3><div id="drpCh">' + drpChart(D) + '</div></div></section>';
  }

  /* ---- کارهای روز ---- */
  const drpMeta = w => ({ctr: w.c || '', loc: [w.L.fl, w.L.pl, w.L.sub].filter(Boolean).join('، '), act: w.a || '', by: w.eng || '', d: drpD && drpD.date, src: 'گزارش روزانه'});
  const drpPics = w => attachList(w.ph).filter(a => ATT_KIND(a.ext) === 'img' || ATT_KIND(a.ext) === 'vid');
  function drpPhs(w){ const L = drpPics(w); if(!L.length) return '';
    return '<span class="drp-ph" data-fvl="' + esc(L.map(a => a.full).join('\n')) + '" data-fvtitle="' + esc([w.c, w.L.fl].filter(Boolean).join('، ')) + '" data-fvmeta="' + window.fvMetaReg(drpMeta(w)) + '">' + L.slice(0, 2).map((a, i, A) => '<button type="button" data-fv="' + i + '" class="' + (ATT_KIND(a.ext) === 'vid' ? 'vid' : '') + '" title="' + esc(a.name) + '">' + (ATT_KIND(a.ext) === 'vid' ? icon('play') : drpTh(a))
      + (L.length > i + 1 ? '<b class="n' + i + (i === A.length - 1 ? ' on' : '') + '"><bdi dir="ltr">+' + toFa(L.length - i - 1) + '</bdi></b>' : '') + '</button>').join('') + '</span>'; }
  const drpDv = (a, b) => a === b ? '<em class="drp-d">مثل دیروز</em>' : '<em class="drp-d ' + (a > b ? 'up' : 'dn') + '">' + (b ? toFa(Math.abs(a - b)) + (a > b ? ' بیشتر' : ' کمتر') : 'تازه') + '</em>';
  const drpMen = (w, mx, pv) => '<span class="drp-m"' + (w.bal ? '' : ' title="استادکار ' + toFa(w.o) + '، شاگرد ' + toFa(w.s) + (pv != null ? '، دیروز ' + toFa(pv) : '') + '"') + '><span>' + (w.o ? '<i style="width:' + (w.o / mx * 100).toFixed(1) + '%"></i>' : '') + (w.s ? '<i class="b" style="width:' + (w.s / mx * 100).toFixed(1) + '%"></i>' : '') + (pv && pv <= mx ? '<u style="inset-inline-start:' + (pv / mx * 100).toFixed(1) + '%"></u>' : '') + '</span><b>' + toFa(w.men) + '</b></span>';
  function drpGroups(D){
    const S = drpSort(), T = (a, b) => String(a || '').localeCompare(String(b || ''), 'fa'), byF = (a, b) => b.L.ord - a.L.ord || T(a.L.fl, b.L.fl) || T(a.L.pl, b.L.pl);
    const byC = (a, b) => (isAmani(a.c) - isAmani(b.c)) || T(a.c, b.c), W = D.W.slice();
    const cmp = {ctr: (a, b) => byC(a, b) || byF(a, b), fl: (a, b) => byF(a, b) || byC(a, b), rep: (a, b) => T(a.eng, b.eng) || byF(a, b) || byC(a, b), men: (a, b) => b.men - a.men || byC(a, b)}[S.k];
    W.sort(cmp); const key = {fl: w => w.L.fl || 'بدون طبقه', rep: w => w.eng}[S.k]; if(!key){ if(S.rev) W.reverse(); return [['', W]]; }
    const G = new Map(); W.forEach(w => { const k = key(w); G.has(k) ? G.get(k).push(w) : G.set(k, [w]); }); const L = [...G]; return S.rev ? L.reverse() : L;
  }
  function drpList(D){
    const S = drpSort(), G = drpGroups(D), mx = Math.max(1, ...D.W.map(w => w.men)), seen = new Set(), P = D.prev && D.prev.byContractor;
    const row = w => { const first = !!w.c && !seen.has(w.c); seen.add(w.c); const C = D.C.get(w.c), pv = P && C && C.n === 1 ? P.get(w.c) || 0 : null, X = first ? D.iss.filter(r => pick(r,I.who) && sameEntity(pick(r,I.who), w.c)) : [];
      return '<div class="drp-r' + (isAmani(w.c) ? ' am' : '') + '" data-id="' + esc(w.id) + '" data-scope="view" data-target="activity" data-drp="' + w.i + '"><span class="drp-a">' + dqlPic(w.c || w.eng) + '<span>' + (w.c ? '<button type="button" data-hrprof="' + esc(w.c) + '" title="کارت ' + esc(w.c) + '">' + esc(w.c) + '</button>' : '<b>بدون نام</b>') + (w.k ? '<small>' + esc(w.k) + '</small>' : '') + '</span></span>' + (drpPhs(w) || '<span class="drp-ph no"></span>')
        + '<button type="button" class="drp-w" data-drpo="' + w.i + '">' + (w.a ? esc(toFa(w.a)) : 'بدون شرح') + '</button><span class="drp-l"><b class="f"' + zoneLinkAttr(w.z) + '>' + (esc(w.L.fl) || '<i>بدون طبقه</i>') + '</b><span class="p"><b>' + esc(toFa(w.L.pl)) + '</b>' + (w.L.sub ? '<small>' + esc(toFa(w.L.sub)) + '</small>' : '') + '</span></span>'
        + '<span class="drp-e">' + dqlPic(w.eng) + '<span><b>' + esc(drpNm(w.eng)) + '</b><small>' + (w.bal ? 'از گزارش کارگری' : w.tm) + '</small></span></span>' + drpMen(w, mx, pv) + (P ? '<span class="drp-v">' + (first ? drpDv(C.men, P.get(w.c) || 0) + (C.n > 1 ? '<small>جمع ' + toFa(C.men) + ' نفر</small>' : '') : '') + '</span>' : '')
        + X.slice(0, 2).map(r => '<span class="drp-x">' + icon('warning-circle') + esc(toFa(pick(r,I.text))) + '</span>').join('') + (w.ed ? '<span class="row-act drp-ed">' + editIcons(w.id) + '</span>' : '') + '</div>'; };
    const head = (k, L) => { const x = '<em>' + toFa(drpSum(L, w => w.men)) + ' نفر، ' + toFa(new Set(L.map(w => w.c)).size) + ' پیمانکار</em>';
      return S.k === 'rep' ? '<div class="drp-g">' + dqlPic(k) + '<b>' + esc(drpNm(k)) + '</b><small>' + (L.find(w => w.tm) || {tm: ''}).tm + '</small>' + x + '</div>' : '<div class="drp-g f"><b' + zoneLinkAttr(L[0].z) + '>' + esc(k) + '</b>' + x + '</div>'; };
    const ar = icon('caret-down'), hb = k => '<button type="button" data-drps="' + k + '" class="' + (S.k === k ? 'on' + (S.rev ? ' rev' : '') : '') + '">' + DRP_BY.find(x => x[0] === k)[1] + ar + '</button>';
    const gone = P ? [...P].filter(x => x[1] && !D.C.has(x[0])) : [], miss = S.k === 'rep' ? D.R.filter(x => !x.ok) : [];
    return '<div class="drp-in' + (D.W.some(w => drpPics(w).length) ? '' : ' nop') + (P ? '' : ' nov') + ' by-' + S.k + '"><div class="drp-h">' + hb('ctr') + '<span class="ph">عکس</span><span>شرح کار</span>' + hb('fl') + '<span>محل و موقعیت</span>' + hb('rep') + hb('men') + (P ? '<span>نسبت به دیروز</span>' : '') + '</div>'
      + G.map(([k, L]) => (k ? head(k, L) : '') + L.map(row).join('')).join('') + miss.map(x => '<div class="drp-g no">' + dqlPic(x.n) + '<b>' + esc(drpNm(x.n)) + '</b>' + (x.off ? '<small>مرخصی یا معاف</small>' : '<small class="w">هنوز نفرستاده</small>' + drpNg(x.n, 'گزارش ' + toFa(D.date))) + '</div>').join('')
      + (gone.length ? '<p class="drp-go">دیروز بودند و امروز نه: ' + gone.map(x => '<button type="button" data-hrprof="' + esc(x[0]) + '">' + esc(x[0]) + '</button> ' + toFa(x[1]) + ' نفر').join('، ') + '</p>' : '') + '</div>';
  }
  const drpNg = (to, t, lb) => to && nameKey(to) !== nameKey(meNow()) ? '<button type="button" class="drp-n" data-nudge-to="' + esc(to) + '" data-nudge-kind="general" data-nudge-id="" data-nudge-title="' + esc(t) + '">' + (lb || 'یادآوری') + '</button>' : '';
  function drpWorks(D){
    const S = drpSort();
    return '<section class="drp-c drp-k" id="secReports"><header><h3>کارهای ' + (dayKey(D.date) === dayKey(todayShamsi()) ? 'امروز' : 'این روز') + '' + (D.W.length ? '<small>' + toFa(D.C.size) + ' پیمانکار، ' + toFa(D.men) + ' نفر</small>' : '') + '</h3>'
      + (!D.W.length ? '' : '<div class="drp-s" role="group" aria-label="مرتب بر اساس"><span>مرتب بر اساس</span><div>' + DRP_BY.map(x => '<button type="button" data-drps="' + x[0] + '" aria-pressed="' + (S.k === x[0]) + '">' + x[1] + '</button>').join('') + '</div></div><span class="exp-bar">' + exportBarHtml('pdfViewBtn','xlsViewBtn','copyViewBtn') + '</span>') + '</header>'
      + (D.W.length ? '<div id="drpL">' + drpList(D) + '</div>' : '<p class="drp-no">برای این روز کاری ثبت نشده است.</p>') + '</section>';
  }

  /* ---- موانع، گزارش‌دهندگان، تخصص و طبقه، ماشین‌آلات ---- */
  function drpIss(D){
    if(!D.iss.length) return D.opts.filtered ? '' : '<section class="drp-c drp-i" id="secIssues"><h3>موانع</h3><p class="drp-no">برای این روز مانعی ثبت نشده است.</p></section>';
    const me = meNow(), can1 = r => pick(r,I.id) && ((pick(r,F.engineer) === me && can('write.editOwn')) || can('rep.editAny'));
    return '<section class="drp-c drp-i" id="secIssues"><h3>موانع<small>' + toFa(D.iss.length) + ' مورد</small></h3>' + D.iss.map(r => { const L = drpLoc(pick(r,I.zone), ''), who = pick(r,I.who), e = pick(r,F.engineer);
      return '<div class="iss-line drp-q" data-id="' + esc(pick(r,I.id)) + '" data-scope="view" data-target="issue">' + icon('warning-circle') + '<span class="q"><b>' + esc(toFa(pick(r,I.text))) + '</b><small>' + [L.fl && '<span' + zoneLinkAttr(pick(r,I.zone)) + '>' + esc(L.fl) + '</span>', esc(toFa(L.pl)), who && '<button type="button" data-hrprof="' + esc(who) + '">' + esc(who) + '</button>', e && 'ثبت ' + esc(drpNm(e))].filter(Boolean).join('، ') + '</small>'
        + (pick(r,I.photos) ? phStripHtml(pick(r,I.photos), 'مانع' + (pick(r,I.zone) ? '، ' + pick(r,I.zone) : '')) : '') + '</span>' + drpNg(e, 'مانع: ' + pick(r,I.text), 'پیگیری') + (can1(r) ? '<span class="row-act">' + editIcons(pick(r,I.id)) + '</span>' : '') + '</div>'; }).join('') + '</section>';
  }
  function drpReps(D){
    if(!D.R.length || D.opts.filtered) return ''; const n = D.R.filter(x => x.ok).length;
    return '<section class="drp-c drp-p"><h3>گزارش‌دهندگان<small>' + toFa(n) + ' از ' + toFa(D.R.filter(x => !x.off).length) + ' رسیده</small></h3><div>' + D.R.map(x => '<span class="' + (x.ok ? '' : 'no') + '">' + dqlPic(x.n) + '<b title="' + esc(x.n) + '">' + esc(drpNm(x.n)) + '</b><small' + (x.ok || x.off ? '' : ' class="w"') + '>' + (x.ok ? x.t || 'رسیده' : x.off ? 'معاف' : 'نفرستاده') + '</small>' + (x.ok || x.off ? '' : drpNg(x.n, 'گزارش ' + toFa(D.date))) + '</span>').join('') + '</div></section>';
  }
  /* نفرات هر تخصص و هر طبقه؛ در هر نوار اول پیمانی و بعد امانی. طبقه‌ها از بالا به پایین ساختمان */
  function drpMix(D){
    const A = w => isAmani(w.c) ? 1 : 0, add = (m, k, i, n) => { const x = m.get(k) || [0, 0]; x[i] += n; m.set(k, x); }, K = new Map(), Z = new Map(), F = ckT(() => spFloors(), null) || [], at = l => { const i = F.findIndex(f => f.label === l); return i < 0 ? -1 : F.length - i; };
    D.W.forEach(w => add(K, w.k || (A(w) ? 'امانی' : 'سایر'), A(w), w.men)); [0, 1].forEach(i => tdFloorItems(D.W.filter(w => w.z && A(w) === i).map(w => ({label: w.z, value: w.men}))).forEach(x => add(Z, x.label, i, x.value)));
    const sum = x => x[1][0] + x[1][1], two = D.am && D.am < D.men ? '<small class="lg"><i></i>پیمانی<i class="b"></i>امانی</small>' : '';
    const box = (t, L) => { L = L.filter(sum).slice(0, 14); const m = Math.max(1, ...L.map(sum)), bar = (n, c) => n ? '<i' + c + ' style="width:' + (n / m * 100).toFixed(1) + '%"></i>' : ''; return L.length < 2 ? '' : '<section class="drp-c drp-y"><h3>' + t + two + '</h3>' + L.map(x => '<div><span title="' + esc(x[0]) + '">' + esc(x[0]) + '</span><u>' + bar(x[1][0], '') + bar(x[1][1], ' class="b"') + '</u><b>' + toFa(Math.round(sum(x))) + '</b></div>').join('') + '</section>'; };
    const h = box('نفرات هر تخصص', [...K].sort((a, b) => sum(b) - sum(a))) + box('نفرات هر طبقه', [...Z].sort((a, b) => at(b[0]) - at(a[0]))); return h ? '<div class="drp-2" id="secCharts">' + h + '</div>' : '';
  }
  const drpMac = D => D.mac.length ? '<section class="drp-c drp-o" id="secMachines"><h3>ماشین‌آلات<small>' + toFa(D.mac.length) + ' دستگاه</small></h3><div class="td-mach">' + D.mac.map(r => machineCardHtml(r, 'view').replace('<div class="top">', '<div class="top"><span class="tdm-by" title="' + esc(pick(r,F.engineer)) + '">' + avatarHtml(pick(r,F.engineer) || '', 'xs', true) + '</span>')).join('') + '</div></section>' : '';

  function drpHtml(rows, date, iss, mac, opts){
    const D = drpD = drpData(rows, date, iss, mac, opts); setTimeout(drpFillTrend, 0);
    const a = drpIss(D), b = drpReps(D);
    return '<div class="drp" data-noava>' + (D.opts.filtered ? '' : drpTop(D)) + drpWorks(D) + (a && b ? '<div class="drp-2">' + a + b + '</div>' : a + b) + drpMix(D) + drpMac(D) + '</div>';
  }

  /* ---- پنجرهٔ یک کار: عکس بزرگ، نفرات چهارده روز همین پیمانکار و کارهای روزهای قبلش ---- */
  function drpOpen(i){
    const D = drpD, w = D && D.W[i]; if(!w) return; const L = drpPics(w), C = D.C.get(w.c), P = D.prev && D.prev.byContractor;
    const m = fxModal('drpM', esc(toFa(w.a || w.c || 'کار')), esc([w.c, w.k].filter(Boolean).join('، ')), '', true); m.classList.add('drp-mb'); m.dataset.noava = '1';
    const big = L.length ? '<div class="drp-f" data-fvl="' + esc(L.map(a => a.full).join('\n')) + '" data-fvtitle="' + esc(w.c || '') + '" data-fvmeta="' + window.fvMetaReg(drpMeta(w)) + '">' + L.slice(0, 5).map((a, j) => '<button type="button" data-fv="' + j + '" title="بزرگ‌تر">' + (ATT_KIND(a.ext) === 'vid' ? icon('play') : drpTh(a)) + (j === 4 && L.length > 5 ? '<b><bdi dir="ltr">+' + toFa(L.length - 5) + '</bdi></b>' : '') + '</button>').join('') + '</div>' : '';
    const kv = [['طبقه', w.L.fl], ['محل', w.L.pl], ['موقعیت', w.L.sub], ['تاریخ', faDateLong(D.date)]].filter(x => x[1]);
    m.querySelector('.fx-bd').innerHTML = big + '<div class="drp-u"><div class="who"><button type="button" class="pr" data-hrprof="' + esc(w.c) + '">' + dqlPic(w.c || w.eng) + '<span><b>' + esc(w.c || 'بدون نام') + '</b><small>کارت پیمانکار</small></span></button><span class="pr">' + dqlPic(w.eng) + '<span><b>' + esc(drpNm(w.eng)) + '</b><small>گزارش‌دهنده' + (w.tm ? '، ساعت ' + w.tm : '') + '</small></span></span></div>'
      + '<dl class="dk">' + kv.map(x => '<div><dt>' + x[0] + '</dt><dd>' + esc(toFa(x[1])) + '</dd></div>').join('') + '</dl><dl class="fg"><div><dd>' + toFa(w.men) + '</dd><dt>نفر</dt></div>' + (w.bal ? '' : '<div><dd>' + toFa(w.o) + '</dd><dt>استادکار</dt></div><div><dd>' + toFa(w.s) + '</dd><dt>شاگرد</dt></div>') + (P && C ? '<div class="v">' + drpDv(C.men, P.get(w.c) || 0) + '<dt>نسبت به دیروز' + (C.n > 1 ? '، همهٔ کارهایش' : '') + '</dt></div>' : '') + '</dl>'
      + (w.ed ? '<div class="ac"><button type="button" data-drpe="edit">' + icon('pencil-simple') + 'ویرایش</button><button type="button" class="rd" data-drpe="del">' + icon('trash') + 'حذف</button></div>' : '') + '</div>'
      + (w.c ? '<div class="drp-j"><section><h3>نفرات این پیمانکار<small>چهارده روز</small></h3><div class="ch"></div></section><section><h3>روزهای قبل</h3><div class="pv"></div></section></div>' : '');
    m.addEventListener('click', e => { const b = e.target.closest('[data-drpe]'); if(b){ m.remove(); const r = document.querySelector('#drpL .drp-r[data-drp="' + i + '"]'), x = r && r.querySelector(b.dataset.drpe === 'edit' ? '[data-edit]' : '[data-del]'); if(r) r.scrollIntoView({block: 'center'}); if(x) x.click(); return; } if(e.target.closest('[data-hrprof]')) m.remove(); });
    if(w.c) drpHist(m, D, w);
  }
  async function drpHist(m, D, w){
    const ch = m.querySelector('.ch'), pv = m.querySelector('.pv'); ch.innerHTML = pv.innerHTML = '<div class="fx-wait">در حال دریافت…</div>'; let R = [];
    try{ const g = await fetchRangeFor(w.c, D.date, 'month'); R = (g.rows || []).filter(r => sameEntity(pick(r,F.contractor), w.c)); }catch(e){ if(m.isConnected) ch.innerHTML = pv.innerHTML = '<p class="drp-no">خوانده نشد: ' + esc(friendlyErr(e)) + '</p>'; return; }
    if(!m.isConnected) return; const V = []; for(let i = 13; i >= 0; i--){ const d = normDate(faAddDays(toFa(D.date), -i)), v = i ? drpSum(R.filter(r => normDate(pick(r,F.date) || '') === d), menOf) : D.C.get(w.c).men; V.push({d, v, on: !i, t: drpWd(d) + toFa(d) + '، ' + (v ? toFa(v) + ' نفر' : 'بدون گزارش')}); }
    ch.innerHTML = drpBars(V, {sm: 1});
    const B = R.filter(r => normDate(pick(r,F.date) || '') < normDate(D.date)).sort((a, b) => normDate(pick(b,F.date) || '') < normDate(pick(a,F.date) || '') ? -1 : 1).slice(0, 6);
    pv.innerHTML = B.length ? B.map(r => { const l = drpLoc(pick(r,F.zone), pick(r,F.sub)), d = normDate(pick(r,F.date) || ''), p = faParts(d); return '<button type="button" data-drpgo="' + esc(d) + '"><span class="d"><b>' + toFa(p[2]) + '</b><small>' + FA_MONTHS[p[1] - 1] + '</small></span><span><b>' + esc(toFa(pick(r,F.activity) || 'بدون شرح')) + '</b><small>' + esc([l.fl, toFa(l.pl)].filter(Boolean).join('، ')) + '</small></span><em>' + toFa(menOf(r)) + ' نفر</em></button>'; }).join('') : '<p class="drp-no">در سی روز آخر کار دیگری ثبت نشده است.</p>';
  }

  document.addEventListener('click', e => {
    const q = s => e.target.closest(s); let b;
    if((b = q('[data-drps]'))){ const S = drpSort(), k = b.dataset.drps; ckT(() => uprefSet('drpSort', k + (S.k === k && !S.rev ? ':r' : ''))); const L = document.getElementById('drpL'); if(!L || !drpD) return; uiPaint(L, drpList(drpD)); document.querySelectorAll('.drp-s [data-drps]').forEach(x => x.setAttribute('aria-pressed', x.dataset.drps === k)); return; }
    if((b = q('[data-drpgo]'))){ const d = document.getElementById('viewDate'), m = b.closest('.modal-bg'); if(m) m.remove(); if(d){ d.value = toFa(b.dataset.drpgo); d.dispatchEvent(new Event('input', {bubbles: true})); d.dispatchEvent(new Event('change', {bubbles: true})); loadReports(); } return; }
    if((b = q('[data-drpo]'))){ drpOpen(+b.dataset.drpo); return; }
    if((b = q('.drp-r')) && !b.classList.contains('row-ed') && !q('button, a, input, select, textarea, label, [data-flr], [data-fv]')) drpOpen(+b.dataset.drp);
  });
