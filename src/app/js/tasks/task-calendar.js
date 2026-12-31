  /* ====== تقویم کارها ======
     یک تقویم با چهار نما: ماه (نوار هر کار از ابلاغ تا موعد)، هفته (کارت‌های هر روز)، تیم (ردیف هر نفر) و فهرست (روزبه‌روز).
     کارها و فعالیت‌ها، موعد اسناد، برنامهٔ زمان‌بندی، جلسه‌ها، مرخصی و پایان قراردادها؛ هر کدام خاموش و روشن می‌شود.
     سه جا: تقویم فعالیت‌ها (#taskCal)، تقویم مدیریت (#genCal) و «تقویم من» (#pfCal). حالت هر کدام در شیء خودش می‌ماند:
     v نما، a روز لنگر، sel روز انتخاب‌شده، who و kind صافی، x بازشده‌ها. */
  const TKC_W = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'], TKC_V = [['month', 'ماه'], ['week', 'هفته'], ['team', 'تیم'], ['list', 'فهرست']], TKC_K = [['a', 'همه'], ['p', 'پرسنل'], ['c', 'پیمانکار'], ['e', 'کارفرما']];
  const TKC_T = {task: ['کارها و فعالیت‌ها', 'o'], doc: ['موعد اسناد', 'c'], sch: ['برنامهٔ زمان‌بندی', 'p'], mtg: ['جلسه‌ها', 'm'], lv: ['مرخصی', 'v'], end: ['پایان قراردادها', 'l']};
  const tkcMain = {showWho: true, main: 1}, tkcGet = (k, d) => { try{ return localStorage.getItem('tkc.' + k) || d; }catch(e){ return d; } }, tkcPut = (k, v) => { try{ localStorage.setItem('tkc.' + k, v); }catch(e){} };
  const tkcOff = () => new Set(tkcGet('off', 'end').split(',').filter(Boolean)), tkcTry = (f, d) => { try{ return f(); }catch(e){ return d; } };
  const tkcMd = n => { const p = calParts(n); return toFa(p[2]) + ' ' + FA_MONTHS[p[1] - 1]; }, tkcM1 = n => { const p = calParts(n); return n - p[2] + 1; };
  const tkcMove = (n, by) => { const p = calParts(tkcM1(n)); let m = p[1] - 1 + by, y = p[0] + Math.floor(m / 12); m = ((m % 12) + 12) % 12; return calDay(holKey(y, m + 1, 1)); };
  const tkcMLen = n => { const p = calParts(n); return jMonthDays(p[0], p[1]); }, tkcRng = (a, b) => { const p = calParts(a), q = calParts(b); return toFa(p[2]) + (p[1] === q[1] ? '' : ' ' + FA_MONTHS[p[1] - 1]) + ' تا ' + tkcMd(b); };
  const tkcWd = n => AX_WD[calWd(n)], tkcHol = n => { const p = calParts(n); return faHoliday(p[0], p[1], p[2]); }, tkcOffDay = n => calWd(n) === 6 || !!tkcHol(n);

  /* همهٔ موردها، یک شکل: s و e شمارهٔ روز، c رنگ (l عقب، c نزدیک موعد، o در کار، d انجام، m جلسه، v مرخصی، p برنامه)، r نوبت جا گرفتن */
  function tkcItems(list, st){
    const T0 = calDay(todayShamsi()), H = tkcOff(), who = String(st.who || '').trim(), kd = st.showWho ? st.kind || 'a' : 'x', out = [], EMP = nameKey('کارفرما'), same = n => !who || nameKey(n) === nameKey(who);
    const put = x => { if(x.s == null) x.s = x.e; if(x.e == null) x.e = x.s; if(x.s == null) return; if(x.e < x.s) x.s = x.e; out.push(x); }, on = k => !H.has(k);
    (list || []).forEach((r, i) => {
      const adm = !!r.__adm; if(!on(adm ? 'doc' : 'task')) return; const m1 = String(pick(r, T.m1) || '').trim(), m2 = String(pick(r, T.m2) || '').trim(), emp = nameKey(m1) === EMP;
      const C = calCtrsOf(r); if(r.__offsite && m1 && !emp && !C.some(c => nameKey(c) === nameKey(m1))) C.unshift(m1);
      if(kd === 'e' ? !emp : kd === 'c' ? emp || !r.__offsite : kd === 'p' && r.__offsite) return;
      if(who && !(kd === 'c' ? C.some(same) : same(m1) || (m2 && same(m2)) || (kd === 'a' && r.__offsite && C.some(same)))) return;
      const due = calDay(pick(r, T.due)), s = calDay(pick(r, T.start)), done = taskStatus(r).cls === 'done', id = String(pick(r, T.id) || ''), late = !done && due != null && due < T0;
      const near = !done && !late && (due != null && due - T0 <= DUE_LIM.near || (adm && r.__admRow && tkcTry(() => admCardHot(r.__admKind, r.__admRow), false)));
      const loc = adm ? '' : [tkcTry(() => taskFloorText(r), ''), pick(r, T.pos)].filter(Boolean)[0] || '', ctr = !adm && C[0] && C[0] !== EXEC_SIDE && nameKey(C[0]) !== nameKey(m1) ? C[0] : '';
      put({k: adm ? 'doc' : 'task', id: adm ? r.__admKind + '|' + r.__admId : id || 'n' + i, u: i, t: String(pick(r, T.title) || 'بدون عنوان'), s, e: due, due, s0: s, own: m1, own2: m2, done, late, c: done ? 'd' : late ? 'l' : near ? 'c' : 'o', r: done ? 6 : late ? 0 : near ? 1 : 3, sub: [ctr, loc || (adm ? pick(r, T.side) || KIND_LABEL[r.__admKind] || '' : '')].filter(Boolean).join('، ')}); });
    const me = tkcTry(() => activeUserName(), '') || '', pw = who || (st.main && tkcTry(() => taskFocusWho, '')) || '', mine = !st.showWho, ppl = kd === 'a' || kd === 'p' || kd === 'x', hit = L => pw ? L.some(n => nameKey(n) === nameKey(pw)) : !mine || L.some(n => nameKey(n) === nameKey(me));
    if(ppl && on('sch')) tkcTry(() => schMine(pw || me).forEach(a => { const e = calDay(a.e), dn = a.pc >= 100; put({k: 'sch', id: a.id, t: a.n, s: calDay(a.s), e, due: e, own: a.team ? '' : pw || me, done: dn, late: !dn && e != null && e < T0, c: dn ? 'd' : e != null && e < T0 ? 'l' : 'p', r: dn ? 7 : 4, sub: [a.g, toFa(a.pc) + '٪', a.crit ? 'مسیر بحرانی' : ''].filter(Boolean).join('، ')}); }));
    if(ppl && on('mtg') && tkcMtg()) (fxC.get('جلسه') || []).forEach(x => { const o = x.o || {}, d = calDay(o.date); if(d == null || !(mtgCan() || mtgIn(o)) || !hit([o.by || ''].concat(mtgAtt(o)))) return; put({k: 'mtg', id: x.id, t: o.item || 'جلسه', s: d, e: d, due: d, ev: 1, own: o.by || '', c: 'm', r: 2, sub: o.pl || 'جلسه', w: o.tm ? 'ساعت ' + toFa(o.tm) : 'جلسه'}); });
    if(ppl && on('lv')) tkcTry(() => leaveRows.forEach(o => { if(o.st !== 'ok' || !(leaveApprover() || nameKey(o.who) === nameKey(me)) || !hit([o.who])) return; const s = calDay(o.from); put({k: 'lv', id: o.id, t: 'مرخصی ' + o.who, s, e: o.t === 'hour' ? s : calDay(o.to || o.from), ev: 1, own: o.who, c: 'v', r: 5, sub: o.t === 'hour' && o.h1 ? toFa(o.h1) + ' تا ' + toFa(o.h2 || '') : 'مرخصی', w: 'مرخصی'}); }));
    if((kd === 'a' || kd === 'c') && on('end') && tabOk('admin')) tkcTry(() => (adminAll || []).forEach(a => { if(!a || a.kind !== 'contract' || admCancelled(a.row) || scdOf('contract', a.row)) return; const e = calDay(faDate(cEndRaw(a.row))), p = String(pick(a.row, AD.cParty) || ''); if(e == null || (who && nameKey(tkcTry(() => ctrCanon(canonicalName(p)), p)) !== nameKey(who))) return;
      put({k: 'end', id: 'contract|' + pick(a.row, AD.id), t: 'پایان قرارداد ' + (pick(a.row, AD.cTitle) || pick(a.row, AD.cNo) || ''), s: e, e, due: e, ev: 1, own: p, c: e < T0 ? 'v' : e - T0 <= 30 ? 'c' : 'o', r: 2, sub: p, w: 'پایان قرارداد'}); }));
    return out;
  }
  const tkcMtg = () => tkcTry(() => hmtRegs().includes('mtg'), false);
  let tkcAsk = 0;
  /* جلسه‌ها و برنامهٔ زمان‌بندی یک بار خوانده و بعد همهٔ تقویم‌های باز تازه می‌شوند */
  function tkcLoad(){ if(tkcAsk) return; tkcAsk = 1; const P = [tkcTry(() => tkPlanLoad(), null)]; if(tkcMtg() && !fxC.has('جلسه')) P.push(fxList('جلسه')); Promise.all(P.map(p => Promise.resolve(p).catch(() => {}))).then(() => tkcSync()); }
  const tkcSync = () => document.querySelectorAll('.tkc-host').forEach(b => { if(b.__tkc) tkcPaint(b); });

  /* ---- تکه‌های مشترک ---- */
  const tkcPic = n => n ? dqlPic(n) : '<i class="dql-pic dql-av">' + icon('calendar-blank') + '</i>';
  const tkcLeft = (x, T0) => { if(x.ev) return x.w; if(x.done) return 'انجام شد'; if(x.due == null) return 'بی‌موعد'; const d = x.due - T0; return d < 0 ? faDur(-d).split(' و ')[0] + ' گذشته' : d === 0 ? 'امروز' : d === 1 ? 'فردا' : (d > 60 ? faDur(d).split(' و ')[0] : toFa(d) + ' روز') + ' مانده'; };
  const tkcSpan = x => { const s = x.s1 == null ? x.s : x.s1; return s === x.e ? tkcMd(x.e) : tkcRng(s, x.e); };
  const tkcTip = x => esc(toFa(x.t) + (x.own ? '\n' + x.own : '') + '\n' + tkcSpan(x) + (x.due == null ? '، بدون موعد' : ''));
  const tkcGoA = x => x.k === 'sch' ? ' data-schact="' + esc(x.id) + '"' : ' data-tkci="' + esc(x.k + '|' + x.id) + '"';
  const tkcRow = (x, w, rg) => '<button type="button" class="tkc-it ' + x.c + '"' + tkcGoA(x) + ' title="' + tkcTip(x) + '">' + tkcPic(x.own) + '<span><b>' + esc(toFa(x.t)) + '</b><small>' + esc(toFa([x.own ? tkcTry(() => hmbSn(x.own), x.own) : '', x.sub].filter(Boolean).join('، '))) + '</small></span>' + (rg ? '<u>' + tkcSpan(x) + '</u>' : '') + '<em>' + w + '</em></button>';
  const tkcMore = (S, k, n, t) => n > 0 ? '<button type="button" class="tkc-mr" data-tkcx="' + k + '">' + toFa(n) + ' ' + (t || 'کار دیگر') + '</button>' : '';
  const tkcCut = (S, k, L, n, f) => { const all = S.x && S.x[k], A = all ? L : L.slice(0, n); return A.map(f).join('') + (all ? '' : tkcMore(S, k, L.length - A.length)); };
  const tkcDots = L => L.length ? '<s>' + L.slice(0, 3).map(x => '<i class="' + x.c + '"></i>').join('') + '</s>' : '';
  /* ماه کوچک، برای فهرست و کارت‌ها: dots(روز) موردهای همان روز */
  function tkcMini(a, o){ const m = tkcM1(a), n = tkcMLen(m), T0 = calDay(todayShamsi()); let h = TKC_W.map(w => '<u>' + w + '</u>').join('') + '<i></i>'.repeat(calWd(m));
    for(let d = m; d < m + n; d++) h += '<button type="button" class="' + (tkcOffDay(d) ? 'of ' : '') + (d === T0 ? 't ' : '') + (d === o.sel ? 'sel' : '') + '" data-' + (o.at || 'tkcd') + '="' + d + '"' + (tkcHol(d) ? ' title="' + esc(tkcHol(d)) + '"' : '') + '>' + toFa(d - m + 1) + tkcDots(o.dots(d)) + '</button>';
    return '<div class="tkc-mi">' + h + '</div>'; }
  /* ماه کوچک با کارهای روز، برای کارت شخص و پیمانکار. L: {t، s، d تاریخ، c رنگ، at مشخصهٔ دکمه، w متن کنار}؛ st: {a ماه، sel روز}. کلیک‌ها: data-mcd و data-mcn */
  function calBox(st, L){ const T0 = calDay(todayShamsi()), by = {}; L.forEach(x => { const n = calDay(x.d); if(n != null) (by[n] = by[n] || []).push(x); });
    if(st.a == null) st.a = tkcM1(T0); if(st.sel == null) st.sel = T0; const m = st.a, len = tkcMLen(m), now = Object.keys(by).filter(n => n >= m && n < m + len).length, D = by[st.sel] || [], nx = D.length ? [] : Object.keys(by).map(Number).filter(n => n > st.sel).sort((a, b) => a - b).slice(0, 3).reduce((A, n) => A.concat(by[n]), []).slice(0, 4), p = calParts(m);
    const row = x => '<button type="button" class="tkc-it ' + x.c + '"' + x.at + '><span><b>' + esc(toFa(x.t)) + '</b>' + (x.s ? '<small>' + esc(toFa(x.s)) + '</small>' : '') + '</span><em>' + x.w + '</em></button>';
    return '<div class="tkc bx"><div class="m"><div class="nv"><button type="button" data-mcn="-1" aria-label="ماه قبل">' + icon('caret-right') + '</button><h4>' + FA_MONTHS[p[1] - 1] + ' ' + toFa(p[0]) + '</h4><button type="button" data-mcn="1" aria-label="ماه بعد">' + icon('caret-left') + '</button></div>' + tkcMini(m, {sel: st.sel, at: 'mcd', dots: d => by[d] || []}) + '</div>'
      + '<div class="r"><h4>' + (st.sel === T0 ? 'امروز، ' : '') + tkcWd(st.sel) + ' ' + tkcMd(st.sel) + '<small>' + (D.length ? toFa(D.length) + ' کار' : '') + '</small></h4>' + (D.length ? D.slice(0, 8).map(row).join('') + (D.length > 8 ? '<div class="tkc-em">' + toFa(D.length - 8) + ' کار دیگر</div>' : '') : '<div class="tkc-em">' + (tkcHol(st.sel) || (now ? 'موعدی در این روز نیست' : 'در این ماه موعدی نیست')) + '</div>' + (nx.length ? '<h4>موعدهای بعدی</h4>' + nx.map(row).join('') : '')) + '</div></div>'; }
  function calBoxGo(st, e){ const b = e.target.closest('[data-mcd]'), n = e.target.closest('[data-mcn]'); if(b){ st.sel = +b.dataset.mcd; return true; }
    if(n){ st.a = +n.dataset.mcn > 0 ? st.a + tkcMLen(st.a) : tkcM1(st.a - 1); const T0 = calDay(todayShamsi()); st.sel = T0 >= st.a && T0 < st.a + tkcMLen(st.a) ? T0 : st.a; return true; } return false; }
  const tkcOn = (L, d) => L.filter(x => x.s <= d && x.e >= d && !(x.done && x.e !== d)).sort((a, b) => (b.due === d) - (a.due === d) || a.r - b.r || (a.e - b.e));
  const tkcLate = L => L.filter(x => x.late).sort((a, b) => b.e - a.e);

  /* ---- نماها ---- */
  /* هفتهٔ خیلی شلوغ: به‌جای نوارهای سراسری که همدیگر را می‌پوشانند، هر کار فقط روی روز موعدش (بی‌موعد: روز ابلاغ) می‌نشیند */
  function tkcThin(L, a, b, cap){ const A = L.filter(x => x.s <= b && x.e >= a); let mx = 0; for(let d = a; d <= b; d++) mx = Math.max(mx, A.filter(x => x.s <= d && x.e >= d).length);
    return mx <= cap * 3 ? A : A.map(x => x.ev || x.s === x.e ? x : Object.assign({}, x, {s: x.due == null ? x.s : x.due, e: x.due == null ? x.s : x.due, s1: x.s})); }
  function tkcMonth(S, L, mob, W){
    const T0 = calDay(todayShamsi()), m = tkcM1(S.a), n = tkcMLen(m), lead = calWd(m), due = {}; L.forEach(x => { if(x.due != null) (due[x.due] = due[x.due] || []).push(x); });
    if(mob) return '<div class="tkc-cd pad">' + tkcMini(m, {sel: S.sel, dots: d => due[d] || []}) + '</div><div class="tkc-cd sdc">' + tkcSide(S, L) + '</div>';
    const cap = S.fs ? 6 : W < 900 ? 3 : 4; let h = '<div class="tkc-mo"><div class="wh">' + [0, 1, 2, 3, 4, 5, 6].map(i => '<b class="' + (i === 6 ? 'f' : '') + '">' + AX_WD[i] + '</b>').join('') + '</div>';
    for(let a = m - lead; a < m + n; a += 7){ const G = calLanes(tkcThin(L, Math.max(a, m), Math.min(a + 6, m + n - 1), cap), Math.max(a, m), Math.min(a + 6, m + n - 1), cap), k = Math.max(3, G.n);
      h += '<div class="wk" style="--k:' + k + '">' + [0, 1, 2, 3, 4, 5, 6].map(i => a + i).map((d, i) => d < m || d >= m + n ? '<div class="dy x" style="grid-column:' + (i + 1) + '"></div>' : '<button type="button" class="dy' + (tkcOffDay(d) ? ' of' : '') + (d === T0 ? ' t' : '') + (d === S.sel ? ' sel' : '') + '" style="grid-column:' + (i + 1) + '" data-tkcd="' + d + '" aria-label="' + tkcWd(d) + ' ' + tkcMd(d) + '"><b>' + toFa(d - m + 1) + '</b>' + (tkcHol(d) ? '<small title="' + esc(tkcHol(d)) + '">' + esc(tkcHol(d)) + '</small>' : '') + '</button>').join('')
        + G.bars.map(b => '<button type="button" class="tkc-br ' + b.x.c + (b.cs ? ' cs' : '') + (b.ce ? ' ce' : '') + (b.x.due == null ? ' nd' : '') + '"' + tkcGoA(b.x) + ' style="grid-column:' + (b.s - a + 1) + '/' + (b.e - a + 2) + ';grid-row:' + (b.i + 2) + '" title="' + tkcTip(b.x) + '">' + (b.x.own && !b.cs ? tkcPic(b.x.own) : '') + '<span>' + esc(toFa(b.x.t)) + '</span></button>').join('')
        + Object.keys(G.more).map(d => '<button type="button" class="mr" data-tkcd="' + d + '" style="grid-column:' + (d - a + 1) + ';grid-row:' + (k + 2) + '">' + toFa(G.more[d]) + ' کار دیگر</button>').join('') + '</div>'; }
    return '<div class="tkc-g1"><div class="tkc-cd">' + h + '</div></div>' + tkcSide(S, L) + '</div>'; }
  function tkcSide(S, L){ const T0 = calDay(todayShamsi()), A = tkcOn(L, S.sel), Z = tkcLate(L).filter(x => A.indexOf(x) === -1), hol = tkcHol(S.sel);
    return '<div class="tkc-sd"><header><h3>' + tkcWd(S.sel) + ' ' + tkcMd(S.sel) + '</h3><small>' + (A.length ? toFa(A.length) + ' کار' : '') + '</small></header>' + (hol ? '<p class="tkc-hl">تعطیل رسمی: ' + esc(hol) + '</p>' : '')
      + (A.length ? tkcCut(S, 'd' + S.sel, A, 7, x => tkcRow(x, tkcLeft(x, T0))) : '<p class="tkc-em">کاری برای این روز ثبت نشده</p>') + tkcAdd(S.sel, 'کار تازه برای این روز')
      + (Z.length ? '<h4>عقب‌افتاده<small>' + toFa(Z.length) + ' کار</small></h4>' + tkcCut(S, 'late', Z, 4, x => tkcRow(x, tkcLeft(x, T0))) : '') + '</div>'; }
  const tkcAdd = (d, t) => canAddTask() ? '<button type="button" class="tkc-ad" data-tkcadd="' + d + '">' + icon('plus') + t + '</button>' : '';
  function tkcWeek(S, L, mob){
    const T0 = calDay(todayShamsi()), a = S.a - calWd(S.a), D = [0, 1, 2, 3, 4, 5, 6].map(i => a + i), due = d => L.filter(x => x.due === d);
    if(mob) return '<div class="tkc-cd">' + tkcStrip(S, a, due) + '</div><div class="tkc-cd agn">' + (tkcAgenda(S, L, D) || '<p class="tkc-em">کاری در این هفته نیست</p>') + '</div>';
    const card = (x, d) => '<button type="button" class="tkc-wc ' + x.c + '"' + tkcGoA(x) + ' title="' + tkcTip(x) + '"><u>' + (x.ev ? x.w : x.done && x.due === d ? 'انجام شد' : x.due === d ? 'موعد' : x.s0 === d || x.s === d ? 'شروع' + (x.due != null ? '، تا ' + tkcMd(x.due) : '') : x.due == null ? 'در جریان' : 'تا ' + tkcMd(x.due)) + '</u><b>' + esc(toFa(x.t)) + '</b><span>' + tkcPic(x.own) + '<small>' + esc(x.own ? tkcTry(() => hmbSn(x.own), x.own) : x.sub) + '</small></span></button>';
    const Z = D.includes(T0) ? tkcLate(L).filter(x => x.e < a) : [];
    return '<div class="tkc-wk">' + D.map(d => { const E = L.filter(x => x.due === d || x.s === d || (x.ev && x.s <= d && x.e >= d)).sort((p, q) => (q.due === d) - (p.due === d) || p.r - q.r), O = L.filter(x => !x.ev && !x.done && x.s < d && x.e > d).sort((p, q) => p.e - q.e), k = 'o' + d;
      return '<section class="' + (tkcOffDay(d) ? 'of ' : '') + (d === T0 ? 't' : '') + '"><header><b>' + toFa(calParts(d)[2]) + '</b><span>' + (d === T0 ? 'امروز' : tkcWd(d)) + '</span></header>' + (tkcHol(d) ? '<p class="tkc-hl">' + esc(tkcHol(d)) + '</p>' : '') + tkcCut(S, 'w' + d, E, 5, x => card(x, d))
        + (O.length ? S.x && S.x[k] ? O.map(x => card(x, d)).join('') : tkcMore(S, k, O.length, 'کار در جریان') : '') + (canAddTask() ? '<button type="button" class="ad" data-tkcadd="' + d + '" aria-label="کار تازه برای ' + tkcMd(d) + '">' + icon('plus') + '</button>' : '') + '</section>'; }).join('') + '</div>'
      + (Z.length ? '<div class="tkc-cd lt"><h4>عقب‌افتاده از هفته‌های قبل<small>' + toFa(Z.length) + ' کار</small></h4><div>' + tkcCut(S, 'late', Z, 6, x => tkcRow(x, tkcLeft(x, T0))) + '</div></div>' : ''); }
  const tkcStrip = (S, a, due) => '<div class="tkc-st">' + [0, 1, 2, 3, 4, 5, 6].map(i => a + i).map(d => '<button type="button" class="' + (tkcOffDay(d) ? 'of ' : '') + (d === calDay(todayShamsi()) ? 't ' : '') + (d === S.sel ? 'sel' : '') + '" data-tkcj="' + d + '"><small>' + TKC_W[calWd(d)] + '</small>' + toFa(calParts(d)[2]) + tkcDots(due(d)) + '</button>').join('') + '</div>';
  function tkcAgenda(S, L, D, rg){ const T0 = calDay(todayShamsi());
    return D.map(d => { const A = L.filter(x => x.due === d || x.s === d || (x.ev && x.s <= d && x.e >= d)).filter(x => !x.done || x.due === d).sort((p, q) => (q.due === d) - (p.due === d) || p.r - q.r), h = tkcHol(d); if(!A.length && !h && d !== T0) return '';
      return '<div class="tkc-ag' + (d === T0 ? ' t' : '') + (tkcOffDay(d) ? ' of' : '') + '" data-tkcg="' + d + '"><div class="d"><b>' + toFa(calParts(d)[2]) + '</b><small>' + (d === T0 ? 'امروز' : tkcWd(d)) + '</small></div><div>' + (h ? '<p class="tkc-hl">تعطیل رسمی: ' + esc(h) + '</p>' : '') + tkcCut(S, 'a' + d, A, 6, x => tkcRow(x, x.ev ? x.w : x.done ? 'انجام شد' : x.due === d ? 'موعد' : 'شروع', rg)) + (A.length || h ? '' : '<p class="tkc-em">کاری برای امروز نیست</p>') + '</div></div>'; }).join(''); }
  function tkcList(S, L, mob){
    const T0 = calDay(todayShamsi()), m = tkcM1(S.a), n = tkcMLen(m), cur = T0 >= m && T0 < m + n, from = cur && !(S.x && S.x.past) ? T0 : m, D = []; for(let d = from; d < m + n; d++) D.push(d); const due = d => L.filter(x => x.due === d), Z = cur ? tkcLate(L) : [];
    const past = from > m && L.some(x => (x.due >= m && x.due < from) || (x.s >= m && x.s < from)) ? '<button type="button" class="tkc-mr" data-tkcx="past">روزهای گذشتهٔ ' + FA_MONTHS[calParts(m)[1] - 1] + '</button>' : '', nx = tkcMove(m, 1);
    const body = past + (Z.length ? '<div class="tkc-ag l"><div class="d"><b>' + toFa(Z.length) + '</b><small>عقب‌افتاده</small></div><div>' + tkcCut(S, 'late', Z, 4, x => tkcRow(x, tkcLeft(x, T0), !mob)) + '</div></div>' : '') + (tkcAgenda(S, L, D, !mob) || '<p class="tkc-em">کاری در این ماه نیست</p>') + '<button type="button" class="tkc-mr" data-tkcn="1">' + FA_MONTHS[calParts(nx)[1] - 1] + '</button>';
    if(mob) return '<div class="tkc-cd">' + tkcStrip(S, S.sel - calWd(S.sel), due) + '</div><div class="tkc-cd agn">' + body + '</div>';
    return '<div class="tkc-g4"><div class="tkc-cd pad">' + tkcMini(m, {at: 'tkcj', sel: S.sel, dots: due}) + '</div><div class="tkc-cd agn">' + body + '</div></div>'; }
  function tkcTeam(S, L, mob){
    const T0 = calDay(todayShamsi()), n = mob ? 7 : 21, a = S.a - calWd(S.a), D = Array.from({length: n}, (_, i) => a + i), P = new Map(), add = (w, x) => { const k = nameKey(w); if(!k) return; const o = P.get(k) || {w, L: [], l: 0, o: 0}; if(o.L.indexOf(x) !== -1) return; o.L.push(x); if(x.late) o.l++; if(!x.done && !x.ev) o.o++; P.set(k, o); };
    L.forEach(x => { add(x.own, x); if(x.own2) add(x.own2, x); }); const R = Array.from(P.values()).filter(o => o.o || o.L.some(x => x.s < a + n && x.e >= a)).sort((x, y) => y.l - x.l || y.o - x.o); if(!R.length) return '<div class="tkc-cd"><p class="tkc-em big">کاری با مسئول مشخص در این بازه نیست</p></div>';
    return '<div class="tkc-cd"><div class="tkc-tm" style="--n:' + n + '"><div class="th"><span></span>' + D.map(d => '<b class="' + (tkcOffDay(d) ? 'of ' : '') + (d === T0 ? 't' : '') + '"' + (tkcHol(d) ? ' title="' + esc(tkcHol(d)) + '"' : '') + '><small>' + TKC_W[calWd(d)] + '</small>' + toFa(calParts(d)[2]) + '</b>').join('') + '</div>'
      + tkcCut(S, 'team', R, 20, o => { const G = calLanes(o.L.filter(x => !(x.done && x.e < T0 - 30)).map(x => Object.assign({}, x, {r: x.done ? 9 : x.e < T0 ? 6 : x.e < a + n ? 1 : 3})), a, a + n - 1, S.x && S.x['t' + o.w] ? 40 : 3), hid = o.L.filter(x => x.s < a + n && x.e >= a).length - G.bars.length, k = Math.max(1, G.n) + (hid > 0 ? 1 : 0);
        return '<div class="tr" style="--k:' + k + '"><button type="button" class="who" data-noava="1" data-hrprof="' + esc(o.w) + '">' + dqlPic(o.w) + '<span><b>' + esc(tkcTry(() => hmbSn(o.w), o.w)) + '</b><small class="' + (o.l ? 'l' : '') + '">' + (o.l ? toFa(o.l) + ' عقب‌افتاده' : toFa(o.o) + ' کار باز') + '</small></span></button>' + D.map((d, i) => '<i class="cl' + (tkcOffDay(d) ? ' of' : '') + (d === T0 ? ' t' : '') + '" style="grid-column:' + (i + 2) + '"></i>').join('')
          + G.bars.map(b => '<button type="button" class="tkc-br ' + b.x.c + (b.cs ? ' cs' : '') + (b.ce ? ' ce' : '') + '"' + tkcGoA(b.x) + ' style="grid-column:' + (b.s - a + 2) + '/' + (b.e - a + 3) + ';grid-row:' + (b.i + 2) + '" title="' + tkcTip(b.x) + '"><span>' + esc(toFa(b.x.t)) + '</span></button>').join('') + (hid > 0 ? '<button type="button" class="mr" data-tkcx="' + esc('t' + o.w) + '" style="grid-row:' + (k + 1) + '">' + toFa(hid) + ' کار دیگر</button>' : '') + '</div>'; }) + '</div></div>'; }

  /* ---- نوار بالا، صافی و کشیدن ---- */
  const tkcViews = S => TKC_V.filter(v => v[0] !== 'team' || S.showWho), tkcMob = b => (b.clientWidth || innerWidth) < 720;
  function tkcTop(S, mob){ const v = S.v, a = S.a - calWd(S.a), p = calParts(S.a), T0 = calDay(todayShamsi()), at = v === 'week' ? (mob ? '' : 'هفتهٔ ') + tkcRng(a, a + 6) : v === 'team' ? tkcRng(a, a + (mob ? 6 : 20)) : FA_MONTHS[p[1] - 1] + ' ' + toFa(p[0]), un = v === 'week' || v === 'team' ? 'هفته' : 'ماه', here = un === 'ماه' ? tkcM1(S.a) === tkcM1(T0) && S.sel === T0 : a === T0 - calWd(T0), f = (S.who ? 1 : 0) + (mob && (S.kind || 'a') !== 'a' && S.showWho ? 1 : 0);
    const seg = (L, cur, at2, c) => '<div class="tkc-sg ' + c + '" role="tablist">' + L.map(x => '<button type="button" role="tab" data-' + at2 + '="' + x[0] + '" aria-selected="' + (cur === x[0]) + '" class="' + (cur === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>', ib = (at2, ic, t, on) => '<button type="button" class="ib' + (on ? ' on' : '') + '" ' + at2 + ' aria-label="' + t + '" title="' + t + '">' + icon(ic) + (at2 === 'data-tkcf' && f ? '<em>' + toFa(f) + '</em>' : '') + '</button>';
    return '<div class="nv"><button type="button" data-tkcn="-1" aria-label="' + un + ' قبل">' + icon('caret-right') + '</button><h2>' + at + '</h2><button type="button" data-tkcn="1" aria-label="' + un + ' بعد">' + icon('caret-left') + '</button>' + (here ? '' : '<button type="button" class="td" data-tkcn="0">امروز</button>') + '</div>'
      + seg(tkcViews(S), v, 'tkcv', 'vw') + '<div class="ac">' + (S.showWho && !mob ? seg(TKC_K, S.kind || 'a', 'tkck', '') : '') + ib('data-tkcf', 'funnel', 'صافی و چیزهایی که دیده شود', S.f) + (mob ? '' : ib('data-tkcfs', S.fs ? 'corners-in' : 'corners-out', S.fs ? 'خروج از تمام‌صفحه' : 'تمام‌صفحه', S.fs)) + (canAddTask() ? '<button type="button" class="go" data-tkcadd="' + Math.max(S.sel, T0) + '" aria-label="کار تازه">' + icon('plus') + '<span>کار تازه</span></button>' : '') + '</div>'; }
  function tkcFl(b, S, mob){ const box = b.querySelector('.tkc-fl'); box.hidden = !S.f; if(!S.f) return; const H = tkcOff(), ks = Object.keys(TKC_T).filter(k => k === 'end' ? S.showWho && tabOk('admin') : k === 'mtg' ? tkcMtg() : true);
    uiPaint(box.querySelector('.tg'), (mob && S.showWho ? '<div class="tkc-sg">' + TKC_K.map(x => '<button type="button" data-tkck="' + x[0] + '" class="' + ((S.kind || 'a') === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>' : '') + '<div class="ck">' + ks.map(k => '<button type="button" role="switch" aria-checked="' + !H.has(k) + '" class="' + TKC_T[k][1] + (H.has(k) ? '' : ' on') + '" data-tkct="' + k + '"><i>' + icon('check') + '</i>' + TKC_T[k][0] + '</button>').join('') + '</div>');
    const w = box.querySelector('.wh'), sig = (S.kind || 'a') + '|' + (S.who || ''); w.hidden = !S.showWho || S.kind === 'e'; if(w.hidden || w.dataset.sig === sig) return; w.dataset.sig = sig; const ctr = S.kind === 'c', nx = document.createElement('div'); w.replaceChildren(nx);
    const cn = () => { const s = new Set(); (b.__tkc.list || []).forEach(r => { if(!r.__offsite || nameKey(pick(r, T.m1)) === nameKey('کارفرما')) return; const m = String(pick(r, T.m1) || '').trim(); (calCtrsOf(r).concat(m ? [m] : [])).forEach(c => s.add(c)); }); return Array.from(s).sort((x, y) => x.localeCompare(y, 'fa')); };
    mountPersonCombo(nx, {ent: ctr, names: ctr ? cn : S.names || allPeopleNames, value: S.who || '', allLabel: ctr ? 'همهٔ پیمانکاران' : 'همهٔ افراد', onPick(v){ S.who = v; S.x = {}; tkcPaint(b); }}); }
  function tkcPaint(b, mo){
    const K = b.__tkc, S = K.st, T0 = calDay(todayShamsi()); if(S.main) tkcCount(K.list); if(!b.clientWidth){ K.dirty = 1; return; } K.dirty = 0; K.w = b.clientWidth; const mob = K.mob = tkcMob(b);
    if(S.a == null) S.a = T0; if(S.sel == null) S.sel = S.a; if(!S.v){ S.v = tkcGet(mob ? 'vm' : 'vd', mob ? 'list' : 'month'); if(!tkcViews(S).some(v => v[0] === S.v)) S.v = 'month'; }
    if(!b.querySelector(':scope > .tkc')){ b.classList.add('tkc-host'); b.innerHTML = '<div class="tkc"><div class="tkc-tp"></div><div class="tkc-fl" hidden><div class="wh"></div><div class="tg"></div></div><div class="tkc-bd"></div></div>'; }
    const R = b.firstElementChild, L = K.L = tkcItems(K.list, S); R.classList.toggle('mb', mob); R.classList.toggle('fs', !!S.fs); uiPaint(R.querySelector('.tkc-tp'), tkcTop(S, mob)); tkcFl(b, S, mob);
    const bd = R.querySelector('.tkc-bd'); uiPaint(bd, {month: tkcMonth, week: tkcWeek, team: tkcTeam, list: tkcList}[S.v](S, L, mob, K.w)); if(mo) moIn(bd, mo); }
  /* زیرنویس زبانهٔ «تقویم»: موعدهای باز همین ماه */
  function tkcCount(list){ const el = document.getElementById('tkwCalSub'); if(!el) return; const m = tkcM1(calDay(todayShamsi())), e = m + tkcMLen(m); let n = 0; (list || []).forEach(r => { const d = calDay(pick(r, T.due)); if(d != null && d >= m && d < e && taskStatus(r).cls !== 'done') n++; }); const t = n ? toFa(n) + ' موعد این ماه' : 'موعدها'; if(el.textContent !== t) el.textContent = t; }
  function tkcFs(b, on){ const S = b.__tkc.st; S.fs = on; document.querySelectorAll('.tkc-anc').forEach(x => x.classList.remove('tkc-anc')); document.documentElement.classList.toggle('tkc-full', on); if(on) for(let n = b; n && n !== document.body; n = n.parentElement) n.classList.add('tkc-anc'); tkcPaint(b); }
  document.addEventListener('keydown', e => { if(e.key !== 'Escape' || !document.documentElement.classList.contains('tkc-full')) return; const b = document.querySelector('.tkc.fs'); if(!b || document.querySelector('.modal-bg:not([hidden]):not(.tkc-anc)')) return; e.stopPropagation(); e.preventDefault(); tkcFs(b.parentElement, false); }, true);
  function tkcOpen(k, id){ const i = id.indexOf('|');
    if(k === 'task'){ if(!cktOpen(id)) gotoAdminItem('task', id); } else if(k === 'doc' || k === 'end'){ const kd = id.slice(0, i), x = id.slice(i + 1); if(!(HMB_DOC.indexOf(kd) !== -1 && ckdOpen(kd, x))) gotoAdminItem(kd, x); }
    else if(k === 'mtg') window.regGo('mtg', id); else if(k === 'lv') h3Open('kart', 'leave', 'مرخصی'); }
  function tkcClick(b, e){ const S = b.__tkc.st, mob = b.__tkc.mob; let t; const q = s => { t = e.target.closest(s); return t && b.contains(t) ? t : (t = null); }, go = mo => tkcPaint(b, mo);
    if(q('[data-tkci]')){ const v = t.dataset.tkci, i = v.indexOf('|'); tkcOpen(v.slice(0, i), v.slice(i + 1)); }
    else if(q('[data-tkcadd]')){ if(S.fs) tkcFs(b, false); openTaskEdit(null, calFa(+t.dataset.tkcadd)); }
    else if(q('[data-tkcd]')){ S.sel = S.a = +t.dataset.tkcd; go(); }
    else if(q('[data-tkcj]')){ const d = S.sel = +t.dataset.tkcj; if(S.v === 'list' && d < calDay(todayShamsi()) && tkcM1(d) === tkcM1(calDay(todayShamsi()))) S.x = Object.assign({}, S.x, {past: 1}); S.a = d; go(); const G = Array.from(b.querySelectorAll('[data-tkcg]')), g = G.find(x => +x.dataset.tkcg >= d) || G[G.length - 1]; if(g){ g.scrollIntoView({block: 'center', behavior: uiReduced() ? 'auto' : 'smooth'}); } }
    else if(q('[data-tkcx]')){ S.x = Object.assign({}, S.x, {[t.dataset.tkcx]: 1}); go(); }
    else if(q('[data-tkcn]')){ const v = +t.dataset.tkcn, T0 = calDay(todayShamsi()), o = S.a; S.a = !v ? T0 : S.v === 'week' || S.v === 'team' ? S.a + 7 * v : tkcMove(S.a, v); if(S.v !== 'team' && S.v !== 'week' && tkcM1(S.a) === tkcM1(T0)) S.a = T0; S.sel = S.a; S.x = {}; go(S.a >= o ? 'next' : 'prev'); }
    else if(q('[data-tkcv]')){ if(S.v === t.dataset.tkcv) return; S.v = t.dataset.tkcv; tkcPut(mob ? 'vm' : 'vd', S.v); S.x = {}; go('up'); }
    else if(q('[data-tkck]')){ S.kind = t.dataset.tkck; S.who = ''; S.x = {}; go(); }
    else if(q('[data-tkct]')){ const H = tkcOff(), k = t.dataset.tkct; if(H.has(k)) H.delete(k); else H.add(k); tkcPut('off', Array.from(H).join(',') || '-'); tkcSync(); }
    else if(q('[data-tkcf]')){ S.f = !S.f; go(); } else if(q('[data-tkcfs]')) tkcFs(b, !S.fs); else return;
    e.preventDefault(); }
  /* بخشی که دیده نمی‌شود کشیده نمی‌شود؛ همین که به چشم آمد یا پهنایش از گوشی به دسکتاپ رفت، کشیده می‌شود */
  const tkcRO = window.ResizeObserver ? new ResizeObserver(E => E.forEach(x => { const b = x.target, K = b.__tkc; if(K && b.clientWidth && (K.dirty || K.mob !== tkcMob(b))) requestAnimationFrame(() => tkcPaint(b)); })) : null;
  function renderTaskCalendar(list, boxEl, st){
    const b = boxEl || document.getElementById('taskCal'); if(!b) return; const S = st || tkcMain, K = b.__tkc; tkcLoad();
    if(!K){ b.__tkc = {list, st: S}; b.addEventListener('click', e => tkcClick(b, e)); if(tkcRO) tkcRO.observe(b); } else { K.list = list; K.st = S; }
    tkcPaint(b); }
