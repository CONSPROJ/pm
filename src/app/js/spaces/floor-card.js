  /* ====== کارت طبقه: نما ======
     اسکلت کارت از js/contractors/ctr-card.js. قلبش نقشهٔ طبقه است: هر فضا به اندازهٔ خودش، پرشده تا درصد پیشرفت؛ همان نقشه نیرو، ایراد و فروش را هم نشان می‌دهد.
     نمای کلی با مرحله عوض می‌شود: پیش از شروع، در حال اجرا، پایان. داده: floor-card-data.js · کارت واحد: unit-view.js · ظاهر: css/683-floor-card.css */
  const ckfNarrow = () => matchMedia('(max-width:820px)').matches;
  const ckfSeg = (k, L) => '<span class="ckc-sg ckf-sg" role="group">' + L.map(x => '<button type="button" data-ckcf="' + k + ':' + x[0] + '" aria-pressed="' + (ckc.f[k] === x[0]) + '" class="' + (ckc.f[k] === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</span>';
  /* یک خانهٔ نقشه: q = {t نام، w زیر نام، p درصد پرشدن، v عدد بزرگ، s متن پایین، x هشدار، n نفر، c رنگ (k مشترک، ok تمام، no خالی)، at} */
  const ckfBox = (r, q) => '<button type="button" class="ckf-r ' + (q.c || '') + '" style="left:' + r.x.toFixed(2) + '%;top:' + r.y.toFixed(2) + '%;width:' + r.w.toFixed(2) + '%;height:' + r.h.toFixed(2) + '%"' + q.at + '><span class="b"><u style="height:' + Math.max(0, Math.min(100, q.p || 0)).toFixed(0) + '%"></u><span class="t"><span><b>' + esc(toFa(q.t)) + '</b>' + (q.w ? '<small class="w">' + esc(q.w) + '</small>' : '') + '</span>' + (q.x ? '<em class="x">' + q.x + '</em>' : '') + '</span>'
    + '<span class="e"><span>' + (q.v ? '<strong>' + q.v + '</strong>' : '') + (q.s ? '<small>' + esc(q.s) + '</small>' : '') + '</span>' + (q.n ? '<em class="n">' + icon('users') + toFa(q.n) + '</em>' : '') + '</span></span></button>';
  function ckfPlan(units, commons, box){
    const nr = ckfNarrow(), n = units.length + commons.length, H = planHeight(n, nr), W = nr ? innerWidth - 32 : 860, M = new Map(units.concat(commons).map(o => [o.v, o])), key = o => ({k: o.v, a: o.a || (units.length ? 0 : partWeight(o.v))});
    return '<div class="ckf-p" style="height:' + H + 'px">' + floorPlan(units.map(key), commons.map(key), W, H).map(r => ckfBox(r, box(M.get(r.k)))).join('') + '</div>';
  }

  /* ---- نقشهٔ طبقه ---- */
  function ckfMap(D, def){
    const X = ckc.X || {}, VW = [['p', 'پیشرفت'], ['men', 'نیرو'], ['iss', 'ایراد']].concat(ckfSale() && D.units.length ? [['sale', 'فروش']] : []).concat(X.hov && D.done ? [['hov', 'تحویل']] : []); if(!ckc.f.v) ckc.f.v = def || 'p'; const v = VW.some(x => x[0] === ckc.f.v) ? ckc.f.v : 'p', mx = Math.max(1, ...D.L1.map(o => o.men));
    if(!D.L1.length) return '<section>' + ckH('نقشهٔ طبقه') + ckNone('هنوز واحد یا فضایی برای این طبقه تعریف نشده', 'در «فضاها و واحدها» واحدها و مشترک‌ها را بنویسید تا نقشهٔ طبقه ساخته شود.', ckT(() => spCanE(), false) ? ckBtn('تعریف فضاها', ' data-ckfsp', 1) : '') + '</section>';
    const box = o => { const u = o.unit && sp.units.get(o.v) || {}, q = {t: o.t, w: ckfArea(o.a), at: o.unit ? ' data-ckfu="' + esc(o.v) + '"' : ' data-ckfz="' + esc(o.v) + '"', c: o.unit || !D.units.length ? '' : 'k'}, cls = c => { q.c = (q.c + ' ' + c).trim(); };
      if(v === 'men'){ q.p = o.men / mx * 70; q.v = o.men ? toFa(o.men) + ' نفر' : ''; q.s = o.men ? '' : 'کسی نیست'; if(!o.men) cls('no'); }
      else if(v === 'iss'){ q.v = o.iss ? toFa(o.iss) : ''; q.s = o.iss ? 'ایراد باز' : 'بی‌ایراد'; if(o.iss) cls('bad'); else cls('no'); }
      else if(v === 'sale'){ if(o.unit){ const s = spStOf(u.st); q.v = s[1]; q.s = spSplit(u.own)[0] || ''; q.p = {res: 35, pre: 65, sold: 100}[s[0]] || 0; if(s[0] === 'sold') cls('ok'); if(s[0] === 'free') cls('no'); } }
      else if(v === 'hov'){ if(o.unit){ const h = D.H.find(x => x.u === o.v) || {st: 'none'}; q.v = UN_ST[h.st][0]; q.s = h.st === 'done' ? ckDay(h.h.date) : h.open ? toFa(h.open) + ' ایراد' : ''; q.p = h.st === 'done' ? 100 : h.st === 'ready' ? 60 : 0; cls(h.st === 'done' ? 'ok' : h.st === 'none' ? 'no' : ''); } }
      else { q.p = o.p; q.v = o.p == null ? '' : ckPc(o.p); q.s = o.p >= 99.5 ? 'تمام شد' : o.now ? o.now[0] : ''; q.x = o.iss ? toFa(o.iss) + ' ایراد' : ''; q.n = o.men; if(o.p >= 99.5) cls('ok'); }
      return q; };
    return '<section>' + ckH('نقشهٔ طبقه', ckfNarrow() ? '' : 'روی هر فضا بزنید', ckfSeg('v', VW)) + ckfPlan(D.units, D.zones, box) + (v === 'p' && !D.SK.length ? '<p class="ckf-hn">این درصد از فعالیت‌های طبقه است. وقتی پیشرفت هر کار ثبت شود، درصد هر واحد هم این‌جا می‌آید.</p>' + (pgCanE() ? '<div class="ckc-ac">' + ckBtn('شروع ثبت پیشرفت', ' data-ckcsk=""') + '</div>' : '') : '') + '</section>';
  }

  /* ---- تکه‌های مشترک طبقه و واحد ---- */
  const ckfLagT = L => !L ? '' : L.soon ? toFa(L.soon) + ' روز تا شروع برنامه' : L.lag > 2 ? toFa(L.lag) + ' روز عقب‌تر از برنامه' : L.lag < -2 ? toFa(-L.lag) + ' روز جلوتر از برنامه' : 'طبق برنامه';
  const ckfFin = L => L && L.left != null ? faAddDays(todayShamsi(), L.left) : '';
  const ckfPgB = (t, main) => pgCanE() && pgSkills().length ? ckBtn(t || 'ثبت پیشرفت', ' data-ckfpg', main !== 0) : '';
  /* ردیف یک کار: نام و پیمانکار، درصد در برابر برنامه، موعد. با زدنش پنجرهٔ همان کار باز می‌شود */
  const ckfTr = x => '<button type="button" class="ckf-t" data-ckfpk="' + esc(x.s + '¦' + x.loc) + '"><span><b>' + esc(x.s) + '</b><small>' + esc(x.c.join('، ') || 'بدون پیمانکار') + '</small></span><span class="q">' + ckBar(x.p, x.sc && x.p < 100 ? x.sc.exp : null) + '<b>' + ckPc(x.p) + '</b></span><span class="' + (x.p >= 100 ? 'g' : x.late || x.bl.length ? 'r' : '') + '">' + (x.p >= 100 ? 'تمام شد' : x.bl.length ? 'مانع دارد' : x.late ? toFa(x.late) + ' روز عقب' : x.soon ? 'از ' + ckDay(x.o.b) : x.o.e || x.fe ? 'تا ' + ckDay(x.o.e || x.fe) : 'بی‌برنامه') + '</span></button>';
  const ckfIss = x => { const d = daysSince(x.date); return ckRow(ISS_I[x.k] || 'warning', x.hot ? 'r' : '', esc(x.t || '—'), esc([x.k === 'snag' ? x.fl : x.no, x.ctr, d > 0 ? toFa(d) + ' روز پیش' : ''].filter(Boolean).join('، ')), ckBtn('دیدن', ' data-ckciss="' + esc(x.k + ':' + x.id) + '"')); };
  const ckfTb = b => ckRow('prohibit', 'r', esc(b.text || b.kind || 'مانع'), esc(pick(b.r, T.title) || ''), ckBtn('دیدن', ' data-ckftk="' + esc(pick(b.r, T.id)) + '"'));
  /* مانع از فهرست یکجا؛ برای کسی که آن فهرست را ندارد، از خود فعالیت‌های طبقه */
  const ckfBlk = D => D.iss.some(x => x.k === 'tb') ? D.iss.filter(x => x.k === 'tb').map(ckfIss) : D.blk.map(ckfTb);
  const ckfWho = C => !C ? '<div class="ckc-wt"></div>' : C.now.length ? C.now.map(([c, o]) => ckpWho(c, [Array.from(o.a).slice(0, 2).join('، '), Array.from(o.l).slice(0, 2).map(l => spLocNm(l)).join('، ')].filter(Boolean).join('، '), ' data-ckfc="' + esc(c) + '"', '<em class="ckf-n">' + toFa(Math.round(o.n)) + ' نفر</em>')).join('') : '<p class="ckc-nt">گزارشی از کار در این‌جا نیست</p>';
  const spLocNm = l => sp.units.has(String(l)) ? spUnitLb(l) : l;
  const ckfDay = C => C ? C.end === todayShamsi() || normDate(C.end) === normDate(todayShamsi()) ? 'امروز' : 'آخرین گزارش، ' + ckDay(C.end) : '';
  function ckfDocL(L){
    const G = new Map(); L.forEach(d => { if(!G.has(d.g)) G.set(d.g, []); G.get(d.g).push(d); });
    return Array.from(G, ([g, A]) => '<h4>' + esc(g) + '</h4>' + ckCut('ds' + g, A, 8, d => '<div class="ckc-rw"' + (d.F.length ? ' data-fvl="' + esc(d.F.map(f => f.full).join('\n')) + '" data-fvtitle="' + esc(d.t) + '"' : '') + '><i class="' + (d.c === 'bad' ? 'r' : '') + '">' + icon('compass') + '</i><span><b>' + esc(toFa(d.t)) + '</b><small>' + (d.no ? '<bdi>' + esc(toFa(d.no)) + '</bdi>، ' : '') + 'بازنگری ' + esc(toFa(d.rev)) + (d.all ? '، کل ساختمان' : '') + '</small></span><em class="' + ({ok: 'g', bad: 'r'}[d.c] || '') + '">' + esc(d.st) + '</em>' + (d.F.length ? '<button type="button" class="ckc-bt" data-fv="0">دیدن نقشه</button>' : ckBtn('پرونده', ' data-ctpgo="design¦' + esc(d.id) + '"')) + '</div>')).join('');
  }
  const ckfPh = (P, n) => P.length ? '<div class="ckc-pg ckf-pg" data-fvl="' + esc(P.map(x => x.a.full).join('\n')) + '" data-fvtitle="' + esc(ckc.D.name) + '">' + P.slice(0, n).map((x, i) => '<button type="button" data-fv="' + i + '" title="' + esc([ckDay(x.d), x.z].filter(Boolean).join('، ')) + '">' + wsImgFull(x.a) + '<small>' + ckDay(x.d) + '</small></button>').join('') + '</div>' : ckNone('در ۶۰ روز گذشته عکسی ثبت نشده', 'عکس‌های گزارش روزانه خودکار این‌جا می‌آید.');
  const ckfM2 = a => ckfArea(a) + ' مربع';
  /* فضاها با عکس و مساحتی که در نقشه‌خوان برایشان ثبت شده. L = [{k کلید شناسنامه، t نام، a مساحت، s زیرنام، at کارِ کلیک روی نام}]؛
     زدن روی عکس آن را بزرگ باز می‌کند؛ فضای بی‌عکس پایین‌تر فقط با مساحتش می‌آید */
  function ckfRooms(D, L, whole){
    const P = L.filter(x => spPP(x.k).im), N = L.filter(x => !spPP(x.k).im), ed = ckT(() => spCanE(), false), net = whole ? L.reduce((t, x) => t + (x.k === whole ? 0 : x.a || 0), 0) : 0, g = +spPP(whole).a || 0;
    if(!P.length) return ed && L.length ? '<p class="ckf-hn">وقتی در نقشه‌خوان محدودهٔ هر فضا را به نامش وصل کنید، عکس و مساحت همان فضا این‌جا می‌آید.</p>' : '';
    const F = P.map(x => spPP(x.k).im).filter(u => /^s3b?:/.test(u)), nm = (x, c, a) => x.at ? '<button type="button" class="' + c + '"' + x.at + '>' + a + '</button>' : '<span class="' + c + '">' + a + '</span>';
    return '<section>' + ckH('فضاها از روی نقشه', net ? 'جمع ' + spwF(net) + (g ? ' از ' + spwF(g) : '') + ' متر مربع' : '') + '<div class="ckf-fs" data-fvl="' + esc(F.join('\n')) + '" data-fvtitle="' + esc(D.name) + '">'
      + ckCut('im', P, 9, x => { const q = spPP(x.k), i = F.indexOf(q.im), im = '<i>' + icon('compass') + '</i><img data-spimg="' + esc(x.k) + '" alt="نقشهٔ ' + esc(x.t) + '">';
        return '<div class="ckf-f">' + (i < 0 ? '<span class="im">' + im + '</span>' : '<button type="button" class="im" data-fv="' + i + '" title="بزرگ دیدن">' + im + '</button>') + nm(x, 'nm', '<b>' + esc(toFa(x.t)) + '</b><strong>' + (x.a ? ckfM2(x.a) : '—') + '</strong><small>' + esc([x.s, q.c ? 'سقف ' + ckfM2(+q.c) : '', q.pr ? 'محیط ' + ckfArea(+q.pr) : ''].filter(Boolean).join('، ')) + '</small>') + '</div>'; }) + '</div>'
      + (N.length ? '<div class="ckf-as">' + N.map(x => nm(x, 'a', '<b>' + esc(toFa(x.t)) + '</b><em>' + (x.a ? ckfM2(x.a) : ed ? 'ثبت مساحت' : 'ثبت نشده') + '</em>')).join('') + '</div>' : '') + '</section>';
  }
  const ckfRoomsF = D => { const ed = ckT(() => spCanE(), false), w = 'F ' + D.key; return D.all || !D.L1.length ? '' : ckfRooms(D, (spPP(w).im ? [{k: w, t: 'کل طبقه', a: +spPP(w).a || 0, at: ''}] : []).concat(D.L1.map(o => o.unit ? {k: 'U ' + o.v, t: o.t, a: o.a, s: (sp.units.get(o.v) || {}).ty || '', at: ' data-ckfu="' + esc(o.v) + '"'} : {k: w + '/' + o.v, t: o.t, a: o.a, s: spPP(w + '/' + o.v).u || '', at: ed ? ' data-ckfar="' + esc(w + '/' + o.v) + '"' : ''})), w); };
  const ckfImg = k => { const q = spPP(k); return q.im ? '<section>' + ckH('از نقشه', q.f ? 'نقشهٔ ' + esc(q.f) : '') + '<div class="spf-im"><img data-spimg="' + esc(k) + '" alt="نقشهٔ ' + esc(ckc.D.name) + '" loading="lazy"></div></section>' : ''; };

  /* ---- نمای کلی ---- */
  function ckfAll(){ const D = ckc.D; return D.st === 'start' ? ckfStart(D) : D.st === 'end' ? ckfEnd(D) : ckfRun(D); }
  const ckfMeta = D => { const L = D.lag, f = ckfFin(L), ow = ckfSale(), go = ckT(() => spCanE(), false); return '<section>' + ckH('مشخصات') + ckKv([['مساحت', D.area ? ckfArea(D.area) : '—'], ['واحدها', D.units.length ? toFa(D.units.length) + ' واحد' + (ow && D.sold ? '، ' + toFa(D.sold) + ' فروخته‌شده' : '') : '—'], ['شروع طبق برنامه', L ? ckDay(L.b) : 'ثبت نشده'], ['پایان طبق برنامه', L ? ckDay(L.e) : 'ثبت نشده'], ...(f && D.p < 99.5 ? [['پایان با این سرعت', ckDay(f), faDiff(L.e, f) > 2]] : [])]) + (go ? '<div class="ckc-ac">' + ckBtn('ویرایش مشخصات', ' data-ckfar="F ' + esc(D.key) + '"') + '</div>' : '') + '</section>'; };
  function ckfRun(D){
    const B = ckfBlk(D), L = D.T.filter(x => x.p > 0 && x.p < 100 || x.late).sort((a, b) => b.late - a.late);
    return ckpG(ckeLead(D.p == null ? 'پیشرفتی ثبت نشده' : ckPc(D.p) + ' انجام شده', ckfLagT(D.lag), ckfPgB()) + ckfMap(D) + ckfRoomsF(D) + (L.length ? '<section>' + ckH('کارهای در جریان', '', ckMore('همهٔ کارها', 'work')) + L.slice(0, 4).map(ckfTr).join('') + '</section>' : ''),
      '<section>' + ckH('نیروی طبقه', ckfDay(D.C), D.C && D.C.men ? ckMore(toFa(D.C.men) + ' نفر', 'men') : '') + ckfWho(D.C) + '</section>' + (B.length ? '<section>' + ckH('مانع‌ها') + B.slice(0, 4).join('') + '</section>' : '') + ckfMeta(D));
  }
  function ckfStart(D){
    const sp0 = ckT(() => spCanE(), false), ok = (D.ds || []).filter(d => d.c === 'ok').length, nd = (D.ds || []).length, pk = D.T[0] ? ['تعیین', ' data-ckfpk="' + esc(D.T[0].s + '¦') + '"'] : ['ثبت', ' data-ckfnew'], ed = spwCanE(), nc = D.T.filter(x => x.c.length).length;
    const K = [[D.L1.length > 0, 'واحدها و فضاها', D.L1.length ? toFa(D.L1.length) + ' فضا تعریف شده' : 'هنوز تعریف نشده', sp0 && ['تعریف', ' data-ckfsp']],
      [D.ds && nd > 0 && ok === nd, 'نقشه‌های اجرایی', !D.ds ? 'در حال خواندن' : nd ? toFa(ok) + ' از ' + toFa(nd) + ' نقشه تأیید شده' : 'نقشه‌ای برای این طبقه نیست', nd && ['دیدن', ' data-ckcgo="docs"']],
      [D.T.length > 0 && nc === D.T.length, 'پیمانکار کارها', D.T.length ? toFa(nc) + ' از ' + toFa(D.T.length) + ' کار پیمانکار دارد' : 'کاری تعریف نشده', ed && pk], [!!D.lag, 'برنامهٔ زمانی', D.lag ? 'از ' + ckDay(D.lag.b) + ' تا ' + ckDay(D.lag.e) : 'شروع و پایان کارها ثبت نشده', ed && pk], [!D.blk.length, 'مانع باز', D.blk.length ? toFa(D.blk.length) + ' مانع باز مانده' : 'ندارد', D.blk.length && ['دیدن', ' data-ckcgo="iss"']]];
    const miss = K.filter(x => !x[0]).length;
    return ckpG(ckeLead(miss ? toFa(miss) + ' مورد تا شروع طبقه' : 'آمادهٔ شروع', D.lag ? ckfLagT(D.lag) : '', ed ? ckBtn('تعریف کار', ' data-ckfnew', 1) : '') + '<section>' + ckH('پیش از شروع', toFa(K.length - miss) + ' از ' + toFa(K.length)) + K.map(ckeChk).join('') + '</section>'
      + (D.T.length ? '<section>' + ckH('اولین کارها', '', D.T.length > 5 ? ckMore('همهٔ کارها', 'work') : '') + D.T.slice(0, 5).map(ckfTr).join('') + '</section>' : '') + (D.L1.length ? ckfMap(D) + ckfRoomsF(D) : ''), ckfMeta(D) + '<section>' + ckH('نقشه‌ها', '', nd ? ckMore('همه', 'docs') : '') + (!D.ds ? '<div class="ckc-wt"></div>' : nd ? ckfDocL(D.ds.slice(0, 4)) : ckNone('نقشه‌ای برای این طبقه نیست')) + '</section>');
  }
  function ckfEnd(D){
    const N = D.units.length, S = ckfSale(), O = D.iss.filter(x => x.k !== 'tb'), rd = D.H.filter(h => h.st === 'done' || h.st === 'ready').length, open = D.H.reduce((t, h) => t + h.open, 0), any = D.H.some(h => h.st !== 'none');
    const st = [[D.p >= 98 ? 'ok' : 'now', 'کارهای داخلی', D.p == null ? '' : ckPc(D.p)]].concat(S && N ? [[any ? 'ok' : D.p >= 98 ? 'now' : '', 'بازدید', any ? 'انجام شد' : 'هنوز نه'], [any && !open ? 'ok' : any ? 'now' : '', 'رفع ایراد', open ? toFa(open) + ' مانده' : any ? 'تمام شد' : ''], [D.done === N ? 'ok' : any && !open ? 'now' : '', 'تحویل واحدها', toFa(D.done) + ' از ' + toFa(N)]] : []);
    return ckpG((S && N ? ckeLead(D.done === N ? 'همهٔ واحدها تحویل شد' : toFa(rd) + ' واحد از ' + toFa(N) + ' واحد آمادهٔ تحویل', O.length ? toFa(O.length) + ' ایراد مانده' : 'ایراد بازی نمانده', '') : ckeLead('کار طبقه تمام شد', O.length ? toFa(O.length) + ' ایراد مانده' : '', '')) + (st.length > 1 ? ckeStep(st) : '') + ckfMap(D, S && N ? 'hov' : 'p') + ckfRoomsF(D),
      '<section>' + ckH('ایرادها', O.length ? toFa(O.length) + ' باز' : '', O.length > 4 ? ckMore('همه', 'iss') : '') + (O.length ? O.slice(0, 4).map(ckfIss).join('') : ckNone('ایراد بازی نمانده')) + '</section>' + ckfMeta(D));
  }

  /* ---- کارها: جدول «کار در هر فضا» و فهرست کارها ---- */
  function ckfMatrix(D){
    const L = D.L1.length > 9 ? D.units.length && D.units.length <= 9 ? D.units : [] : D.L1; if(!L.length || !D.T.length) return '';
    const cell = (x, o) => { const v0 = pgVal(x.s, D.key, o.v), v = v0 != null ? v0 : pgVal(x.s, D.key, '') || 0, w = x.bl.length && v < 100 && v > 0, at = ' data-ckfpk="' + esc(x.s + '¦' + o.v) + '" title="' + esc(x.s + '، ' + o.t + ': ' + ckPc(v)) + '"';
      return '<button type="button" class="c ' + (v >= 100 ? 'f' : v > 0 ? 'd' : '') + '"' + (v > 0 && v < 100 ? ' style="--p:' + v + '%"' : '') + at + '>' + (v >= 100 ? 'تمام' : v > 0 ? ckPc(v) : '—') + (w ? '<i title="مانع دارد"></i>' : '') + '</button>'; };
    return '<section>' + ckH('کار در هر فضا') + '<div class="ckf-mw"><div class="ckf-mx" style="grid-template-columns:minmax(var(--lw),1.5fr) repeat(' + L.length + ',minmax(var(--cw),1fr))"><span class="h l"></span>' + L.map(o => '<span class="h">' + esc(toFa(o.unit ? o.v : o.t)) + '</span>').join('') + D.T.map(x => '<span class="l"><b>' + esc(x.s) + '</b><small>' + esc(x.c[0] || '') + '</small></span>' + L.map(o => cell(x, o)).join('')).join('') + '</div></div>'
      + '<div class="ckf-lg"><span><u class="f"></u>تمام شده</span><span><u class="d"></u>در حال انجام</span><span><u></u>شروع نشده</span>' + (D.T.some(x => x.bl.length) ? '<span><i></i>مانع دارد</span>' : '') + '</div></section>';
  }
  const ckfTask = r => { const st = taskStatus(r), late = flrLate(r); return '<button type="button" class="ckc-jb" data-ckftk="' + esc(pick(r, T.id)) + '"><span class="l"><b>' + esc(toFa(pick(r, T.title) || 'فعالیت')) + '</b><small>' + esc(pick(r, T.m1) || '') + '</small><em class="' + (st.cls === 'done' ? 'g' : late ? 'r' : '') + '">' + (st.cls === 'done' ? 'تمام شد' : late ? 'عقب' : pick(r, T.due) ? 'تا ' + ckDay(normDate(pick(r, T.due))) : esc(st.label)) + '</em></span></button>'; };
  function ckfWork(){
    const D = ckc.D, z = ckc.f.z || '', o = D.L1.find(x => x.v === z), T1 = o ? ckfTrades(D.key, z) : D.T, F1 = {all: () => 1, run: x => x.p > 0 && x.p < 100, late: x => x.late || x.bl.length, soon: x => !x.p, done: x => x.p >= 100}, n = k => T1.filter(F1[k]).length, L = T1.filter(F1[ckc.f.w] || F1.all), R = D.rows.rows.slice().sort((a, b) => (taskStatus(a).cls === 'done') - (taskStatus(b).cls === 'done') || (flrLate(b) ? 1 : 0) - (flrLate(a) ? 1 : 0));
    const act = '<span class="ckc-hb">' + ckfPgB('ثبت پیشرفت', 1) + (spwCanE() ? ckBtn(icon('plus') + 'کار تازه', ' data-ckfnew="' + esc(z) + '"') : '') + '</span>', TT = '<section>' + ckH(D.all ? 'فعالیت‌های کل ساختمان' : 'فعالیت‌های این طبقه', R.length ? toFa(R.length) + ' فعالیت' : '') + (R.length ? ckCut('tk', R, D.all ? 20 : 8, ckfTask) : ckNone('فعالیتی به این طبقه وصل نیست')) + '</section>';
    if(D.all) return ckpG(TT, '<section>' + ckH('مانع‌ها') + (ckfBlk(D).join('') || ckNone('مانع بازی نیست')) + '</section>');
    return ckpG((o ? '' : ckfMatrix(D)) + '<section>' + ckH(o ? 'کارهای ' + esc(toFa(o.t)) : 'همهٔ کارها', '', act) + (o ? '<div class="ckf-zb">' + ckBtn(icon('caret-right') + 'همهٔ طبقه', ' data-ckcf="z:"') + (o.a ? '<small>' + ckfArea(o.a) + '</small>' : '') + (ckT(() => spCanE(), false) ? ckBtn('مساحت و کاربری', ' data-ckfar="F ' + esc(D.key + '/' + z) + '"') : '') + '</div>' : '')
      + (T1.length > 3 ? ckChips('w', [['all', 'همه', T1.length], ['run', 'در حال انجام', n('run')], ['late', 'عقب یا مانع‌دار', n('late')], ['soon', 'شروع‌نشده', n('soon')], ['done', 'تمام‌شده', n('done')]].filter(x => x[2] || x[0] === 'all')) : '') + (T1.length ? L.length ? L.map(ckfTr).join('') : ckNone('کاری در این دسته نیست') : ckNone('هنوز کاری برای ' + (o ? 'این فضا' : 'این طبقه') + ' ثبت نشده', 'با «کار تازه» نام کار، پیمانکار و برنامه را بنویسید.')) + '</section>', TT);
  }

  /* ---- نیرو و گزارش ---- */
  const CKF_R = [[30, '۳۰ روز'], [90, '۳ ماه'], [180, '۶ ماه']];
  function ckfMen(){
    const D = ckc.D, C = ckc.C || D.C, N = ckc.f.r || 30, seg = '<span class="ckc-sg" role="group" aria-label="بازه">' + CKF_R.map(x => '<button type="button" data-ckfr="' + x[0] + '" class="' + (N === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</span>', mx = C && C.ctr.length ? C.ctr[0][1] : 1;
    return ckpG('<section>' + ckH('حضور روزانه', '', seg) + (!C || C.N !== N ? '<div class="ckc-wt big"></div>' : !C.days ? ckNone('در این بازه حضوری ثبت نشده') : '<p class="ckc-ln"><b>' + toFa(C.days) + '</b> روز کار، میانگین <b>' + toFa(Math.round(C.n / C.days)) + '</b> نفر، جمع <b>' + toFa(C.n) + '</b> نفر‌روز</p>' + ckBars(C, N, 1) + '<div class="ckc-cd"><span>' + ckDay(C.dates[0]) + '</span><span>' + ckDay(C.dates[C.dates.length - 1]) + '</span></div>') + '</section>'
      + (C && C.days ? '<section>' + ckH('سهم هر پیمانکار', 'نفر‌روز') + '<div class="ckc-hb2">' + ckCut('gb', C.ctr, 8, x => '<div><span>' + esc(x[0]) + '</span>' + ckBar(x[1] / mx * 100) + '<b>' + toFa(Math.round(x[1])) + '</b></div>') + '</div></section><section>' + ckH('گزارش‌های روزانه') + '<div class="ckc-dl2">' + ckCut('lg', C.log, 10, x => '<div><em>' + ckDay(x.d) + '</em><span><b>' + esc(x.a || 'کار') + '</b><small>' + esc([x.c, toFa(spLocNm(x.l || ''))].filter(Boolean).join('، ')) + '</small></span><i>' + (x.n >= 1 ? toFa(Math.round(x.n)) + ' نفر' : '') + '</i></div>') + '</div></section>' : ''),
      '<section>' + ckH('چه کسانی هستند', ckfDay(D.C)) + ckfWho(D.C) + '</section>');
  }
  const ckfDocsV = () => { const D = ckc.D, P = D.C ? D.C.ph : [], n = D.ds ? D.ds.length : 0; return ckpG('<section>' + ckH('نقشه‌ها', n ? toFa(n) + ' نقشه' : '') + (!D.ds ? '<div class="ckc-wt big"></div>' : n ? ckfDocL(D.ds) : ckNone('نقشه‌ای ثبت نشده', 'نقشه‌ای که در مرکز اسناد طبقه‌اش این باشد، خودکار این‌جا می‌آید.')) + '</section>', '<section>' + ckH('عکس‌ها', P.length ? toFa(P.length) + ' عکس' : '') + (D.C ? ckfPh(P, 12) : '<div class="ckc-wt big"></div>') + '</section>' + ckfImg((D.u ? 'U ' : 'F ') + D.key)); };
  function ckfIssV(){
    const D = ckc.D, X = ckc.X || {}, B = ckfBlk(D), O = D.iss.filter(x => x.k !== 'tb'), pin = !D.all && wsCan('pln');
    return ckpG('<section>' + ckH('ایرادها', O.length ? toFa(O.length) + ' باز' : '', pin ? '<span class="ckc-hb">' + ckBtn('ثبت روی نقشه', ' data-ckfpin', 1) + '</span>' : '') + (!X.iss ? '<div class="ckc-wt big"></div>' : O.length ? ckCut('is', O, 14, ckfIss) : ckNone('ایراد بازی ثبت نشده')) + '</section>', '<section>' + ckH('مانع‌ها', B.length ? toFa(B.length) + ' باز' : '') + (B.length ? B.join('') : ckNone('مانع بازی نیست')) + '</section>');
  }

  /* ---- پنجره‌ها ---- */
  /* یک کار در یک فضا: پیمانکار، مقدار، برنامه، پیوندها. درصد این‌جا عوض نمی‌شود؛ «ثبت پیشرفت» جای یکتای آن است */
  function ckfPack(s, fk, loc){
    const x = s ? spwPkg(s, fk, loc) : null, o = x ? x.o : {}, ed = spwCanE(), sc = x && spwSched(x), q = spwN(o.q), refs = x ? (o.r || []).concat(x.acts.filter(a => !(o.r || []).some(r => r.k === a.k && r.id === a.id))) : [], f = (k, t, v, at) => '<label class="ask-f"><u>' + t + '</u><input type="text" data-pk="' + k + '" value="' + esc(v ? toFa(v) : '') + '" autocomplete="off"' + (at || '') + '></label>';
    const m = fxModal('pkM', s ? esc(s) : 'کار تازه', esc(spwLocLb(fk, loc) + (loc ? '، ' + floorLabel(fk) : '')), '<form class="pgm ckf-pk rv-m" novalidate>' + (x ? '<div class="ckf-ps"><b>' + ckPc(x.p) + '</b><span>' + esc(sc ? sc.st : 'بدون برنامه') + (sc && sc.fin && sc.slip ? '، پایان با این سرعت ' + toFa(sc.slip) + ' روز دیرتر' : '') + '</span>' + (pgCanE() ? '<button type="button" class="mini" data-pkpg>ثبت پیشرفت</button>' : '') + '</div><p class="ckf-pw" hidden></p>' : '')
      + (ed ? (x ? '' : f('s', 'نام کار', '', ' data-list="skillList" placeholder="مثلاً گچ‌کاری"')) + '<div class="ckf-pf">' + f('c', 'پیمانکار', o.c || (x && x.c.length === 1 ? x.c[0] : ''), ' data-list="contractorList"') + f('q', 'مقدار کل', o.q, ' inputmode="decimal" placeholder="مثلاً ۱۲۰"') + f('u', 'واحد مقدار', o.u, ' data-list="spwUnitList" placeholder="متر مربع"') + f('b', 'شروع', o.b, ' inputmode="numeric" placeholder="۱۴۰۵/۰۸/۰۱"') + f('e', 'پایان', o.e, ' inputmode="numeric" placeholder="۱۴۰۵/۰۹/۱۵"') + '</div>' + f('n', 'یادداشت', o.n)
        + '<details class="mtg-s"' + (refs.length ? ' open' : '') + '><summary>اسناد و فعالیت‌های وصل <em>' + toFa(refs.length) + '</em></summary>' + (refs.length ? '<div class="ckf-rf">' + refs.map(umCardHtml).join('') + '</div>' : '') + umBoxHtml(o.r || []) + '</details><datalist id="spwUnitList">' + ['متر مربع', 'متر', 'متر مکعب', 'عدد', 'دستگاه', 'کیلوگرم', 'تن', 'سرویس'].map(v => '<option value="' + v + '">').join('') + '</datalist>'
        + '<p class="ask-e" role="alert" hidden></p><div class="ask-a">' + (s && spw.m.has(pgKey(s, fk, loc)) ? '<button type="button" class="mini ckf-dl" data-pkdel>پاک کردن جزئیات</button>' : '') + '<button type="button" class="mini" data-fxx="1">انصراف</button><button type="submit" class="mini go">ثبت</button></div>'
        : ckKv([['پیمانکار', esc(x.c.join('، ') || '—')], ['مقدار', q ? spwF(q * x.p / 100) + ' از ' + spwF(q) + ' ' + esc(o.u || '') : '—'], ['شروع', o.b ? ckDay(o.b) : '—'], ['پایان', o.e ? ckDay(o.e) : '—']].concat(o.n ? [['یادداشت', esc(o.n)]] : [])) + (refs.length ? '<div class="ckf-rf">' + refs.map(umCardHtml).join('') + '</div>' : '')) + '</form>');
    m.classList.add('ask-bg'); const F1 = m.querySelector('form'), er = F1.querySelector('.ask-e'), g = k => { const i = F1.querySelector('[data-pk="' + k + '"]'); return i ? i.value.trim() : ''; }, bad = (k, t) => { er.textContent = t; er.hidden = false; const i = F1.querySelector('[data-pk="' + k + '"]'); if(i) i.focus(); };
    /* حضور و راندمان همین پیمانکار در همین فضا، از گزارش‌های شش ماه */
    if(x && x.c.length) (async () => { const P = spwPresence(await flrLoad(await flrLatestDay(), 90), fk, loc); let d = 0, n = 0; x.c.forEach(c => { const y = P.C.get(ktCtrName(c)); if(y){ d += y.days.size; n += y.md; } }); const el = m.querySelector('.ckf-pw'); if(el && n){ el.innerHTML = toFa(d) + ' روز حضور، ' + spwF(n) + ' نفر‌روز' + (q && x.p ? '، هر نفر روزی ' + spwF(q * x.p / 100 / n) + ' ' + esc(o.u || 'واحد') : ''); el.hidden = false; } })().catch(() => null);
    m.addEventListener('click', async e => { if(e.target.closest('[data-pkpg]')){ pgCell(s, fk, sp.units.has(loc) ? loc : '', 0); m.remove(); return; } if(e.target.closest('[data-umgo]')){ m.remove(); return ckfLeave(); }
      if(e.target.closest('[data-pkdel]') && await askConfirm('پاک کردن جزئیات', 'پیمانکار، مقدار، برنامه و پیوندهای «' + s + '» در این فضا پاک می‌شود؛ درصد پیشرفت می‌ماند.', 'پاک کن')) try{ await spwSave(s, fk, loc, {}); m.remove(); ckfSync(); shrToast('جزئیات پاک شد'); }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); } });
    F1.addEventListener('submit', async e => { e.preventDefault(); if(!ed) return; const nm = s || skCanon(g('s')), b = g('b') ? normDate(g('b')) : '', en = g('e') ? normDate(g('e')) : '', qq = spwN(g('q'));
      if(!nm) return bad('s', 'نام کار را بنویسید، مثلاً گچ‌کاری.'); if(g('b') && !b) return bad('b', 'تاریخ شروع را مثل ۱۴۰۵/۰۸/۰۱ بنویسید.'); if(g('e') && !en) return bad('e', 'تاریخ پایان را مثل ۱۴۰۵/۰۸/۰۱ بنویسید.'); if(b && en && faToDate(en) <= faToDate(b)) return bad('e', 'پایان باید بعد از شروع باشد.');
      if(!s && spw.m.has(pgKey(nm, fk, loc))) return bad('s', 'این کار این‌جا هست؛ از فهرست بازش کنید.');
      const O = {c: g('c'), q: qq ? Math.round(qq * 100) / 100 : 0, u: g('u'), b, e: en, n: g('n'), r: umBoxRead(F1.querySelector('.um-box')).map(r => ({k: r.k, id: r.id, t: r.t}))}, bt = F1.querySelector('[type=submit]'); bt.disabled = true;
      try{ if(!s && !Object.values(O).some(v => Array.isArray(v) ? v.length : v) || !s && pgVal(nm, fk, loc) == null) await pgSave(nm, fk, loc, 0); await spwSave(nm, fk, loc, O); m.remove(); pgRender(); ckfSync(); shrToast(nm + ' ثبت شد'); }catch(err){ bt.disabled = false; bad('', friendlyErr(err)); } });
  }
  /* مساحت و کاربری یک طبقه، فضا یا اتاق */
  async function ckfAreaE(k){ const q = spPP(k), r = await askForm('مساحت و کاربری', {kind: 'none', sub: k.includes('/') ? k.split('/').pop() : ckc.D.name, more: [{k: 'a', t: 'مساحت (متر مربع)', kind: 'num', v: q.a || ''}, {k: 'u', t: 'کاربری', v: q.u || '', opts: Array.from(new Set(['', q.u || '', ...SP_USE]))}, {k: 'n', t: 'یادداشت', v: q.n || ''}]}); if(!r) return;
    try{ await spPPSave(k, Object.assign({}, q, {a: Math.round(spwN(r.x.a) * 100) / 100, u: r.x.u || '', n: r.x.n || ''})); ckfSync(); shrToast('ثبت شد'); }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); } }
  /* رفتن به جای دیگر سامانه: کارت بسته می‌شود و «برگشت» دوباره بازش می‌کند */
  function ckfLeave(){ if(!ckc || !ckc.bg.isConnected) return; ckcNav(ckc.bg); ckc.bg.querySelector('[data-ctx]').click(); }
  async function ckfRange(n){ const me = ckc, D = me.D, tk = me.tk = (me.tk || 0) + 1; me.f.r = n; if(n === 30){ me.C = null; return ckPaint(); } me.C = {N: 0, ctr: []}; ckPaint(); try{ const end = await flrLatestDay(), R = await flrLoad(end, n / 2); if(ckc !== me || me.tk !== tk) return; me.C = ckfCrew(R, end, D.fk || D.key, D.u || '', n); }catch(e){ if(ckc === me && me.tk === tk){ me.f.r = 30; me.C = null; showDialog('err', 'خوانده نشد', friendlyErr(e)); } } ckPaint(); }
  /* کلیک‌های مشترک طبقه و واحد */
  function ckfClick(q, me, back){
    const D = me.D, fk = D.fk || D.key, loc = D.u || ''; let b;
    if((b = q('[data-ckfgo]'))){ me.go(b.dataset.ckfgo, b.dataset.d); return 1; }
    if((b = q('[data-ckfu]'))){ ckuOpen(b.dataset.ckfu); return 1; }
    if((b = q('[data-ckfz]'))){ me.f.z = b.dataset.ckfz; ckTab('work'); return 1; }
    if(q('[data-ckfpg]')){ const S = pgFloorSkills(fk), cur = D.T.filter(x => x.p > 0 && x.p < 100).pop(); pgCell(cur ? cur.s : S[0] || pgSkills()[0], fk, loc, 1); return 1; }
    if((b = q('[data-ckfpk]'))){ const i = b.dataset.ckfpk.indexOf('¦'); ckfPack(b.dataset.ckfpk.slice(0, i), fk, b.dataset.ckfpk.slice(i + 1)); return 1; }
    if((b = q('[data-ckfnew]'))){ ckfPack('', fk, loc || b.dataset.ckfnew || ''); return 1; }
    if((b = q('[data-ckfar]'))){ ckfAreaE(b.dataset.ckfar); return 1; }
    if((b = q('[data-ckfr]'))){ ckfRange(+b.dataset.ckfr); return 1; }
    if((b = q('[data-ckftk]'))){ const id = b.dataset.ckftk; back(); if(!(window.deckOpenAt && window.deckOpenAt('task', id))) gotoAdminItem('task', id); return 1; }
    if((b = q('[data-ckfc]'))){ const n = b.dataset.ckfc; back(); openContractorProfile(n); return 1; }
    if(q('[data-ckufl]')){ window.openFloorSheet(fk); return 1; }
    if(q('[data-ckfpin]')){ back(); fxPinsOpen(fk); return 1; }
    if(q('[data-ckfsp]')){ back(); if(loc) window.spGoUnit(loc); else { sp.tab = 'fl'; sp.open = fk; sp.unit = ''; homeWrite('sp'); } return 1; }
  }
  /* قبلی و بعدی از همین نوع؛ در گوشی جا ندارد */
  const ckfNav = (a, b, ta, tb) => [[a, 'caret-right', 'prev', ta], [b, 'caret-left', 'next', tb]].map(x => '<button type="button" class="ckc-bt i ckf-nv"' + (x[0] ? ' data-ckfgo="' + esc(x[0]) + '" data-d="' + x[2] + '"' : ' disabled') + ' aria-label="' + x[3] + '" title="' + x[3] + '">' + icon(x[1]) + '</button>').join('');
  CKC_KIND.flr = {ty: 'flr', tabs: [['all', 'نمای کلی'], ['work', 'کارها'], ['men', 'نیرو و گزارش'], ['docs', 'نقشه و عکس'], ['iss', 'ایرادها']], view: {all: ckfAll, work: ckfWork, men: ckfMen, docs: ckfDocsV, iss: ckfIssV}, data: ckfData, who: 'طبقه', ph: 'آخرین عکس کار', load: ckfFetch, click: ckfClick, after: b => spImgFill(b),
    open: k => window.openFloorSheet(k), menu: D => !D.all && ckT(() => spCanE(), false) ? [['floors', 'ویرایش واحدها و فضاها', ' data-ckfsp'], ['pencil-simple', 'مساحت و کاربری', ' data-ckfar="F ' + esc(D.key) + '"']] : [],
    sub: D => D.all ? ['کارهایی که به همهٔ طبقات مربوط است'] : [D.units.length ? toFa(D.units.length) + ' واحد' : '', ckfArea(D.area), {start: 'پیش از شروع', run: 'در حال اجرا', end: 'رو به تحویل'}[D.st]],
    act: D => { if(D.all) return ''; const F = spFloors(), i = F.findIndex(f => f.key === D.key), at = n => F[n] ? F[n].key : ''; return (wsCan('pln') ? ckAct('ثبت ایراد', 'warning', ' data-ckfpin') : '') + (F.length > 1 && i > -1 ? ckfNav(at(i - 1), at(i + 1), 'طبقهٔ بالاتر', 'طبقهٔ پایین‌تر') : ''); }};
  window.openFloorSheet = (k, z) => { ckcOpen(k, z ? 'work' : 'all', 'flr'); if(z && ckc.D.L1.some(o => o.v === z)){ ckc.f.z = z; ckPaint(); } };
  window.spfOpen = (fk, loc) => loc && sp.units.has(String(loc)) ? ckuOpen(String(loc), 'work') : window.openFloorSheet(fk, loc);
  document.addEventListener('click', e => { const g = e.target.closest && e.target.closest('[data-spwgo], [data-ucdu]'); if(!g) return; e.preventDefault(); e.stopPropagation(); if(g.dataset.ucdu) return ckuOpen(g.dataset.ucdu); const [fk, loc] = g.dataset.spwgo.split('¦'); window.spfOpen(fk, loc || ''); }, true);
