  /* ====== فعالیت‌ها: فهرست یکدست ======
     یک قاب برای همهٔ کارها (اجرایی و دفتر فنی) با ستون‌های ثابت: فعالیت، مسئول و پیمانکار، پیشرفت، وضعیت، موعد. ظاهر: css/706-task-list.css
     هر ردیف کارت همان کار را باز می‌کند؛ وضعیت از روی نشان همان ردیف عوض می‌شود. ستون کناری (رایانه) فهرست را به یک مسئول، پیمانکار یا طبقه محدود می‌کند.
     taskView: دسته‌بندی ردیف‌ها (موعد، مسئول، پیمانکار، طبقه)؛ روی همین دستگاه می‌ماند و مدیر می‌تواند آن را پیش‌فرض همه کند (docs/view-default.js). */
  const AK_GRP = [['due', 'به ترتیب موعد'], ['own', 'به تفکیک مسئول'], ['ctr', 'به تفکیک پیمانکار'], ['flr', 'به تفکیک طبقه']];
  const akGrpOk = v => AK_GRP.some(x => x[0] === v);
  let taskView = 'due';
  try{ const v = localStorage.getItem(pjLs('taskView')); if(akGrpOk(v)) taskView = v; }catch(e){}
  const AK = {tab: '', side: 'own', sel: null, n: 80, all: false, open: new Set()};
  const AK_NO = 'بدون مسئول';
  const akRows = new Map();   // کلید ردیف ← دادهٔ آن
  const akSame = (a, b) => nameKey(a) === nameKey(b);
  const akTxt = (r, k) => String(pick(r, k) || '').trim();

  /* ---- دادهٔ یک ردیف ---- */
  const akOwn = r => { const L = [akTxt(r, T.m1), akTxt(r, T.m2)].filter(Boolean).filter(p => !taskOfMgr(p)); return L.length ? L : [AK_NO]; };
  const akCtr = r => ckT(() => taskCtrKeys(r).filter(c => c !== TK_NO_CTR), []);
  /* کاری که فقط به نام مدیری است که این کاربر اجازهٔ دیدن کارش را ندارد، نمی‌آید */
  const akMay = r => { const L = [akTxt(r, T.m1), akTxt(r, T.m2)].filter(Boolean); return !L.length || L.some(p => !taskOfMgr(p)) || (!r.__adm && akCtr(r).length > 0); };
  const akDone = r => taskStatus(r).cls === 'done' && !needsApproval(r);
  /* کوتاه: از یک ماه و نیم به بعد فقط ماه (تاریخ کامل زیرش هست) */
  const akDur = d => faDur(d).replace(/^(\S+ ماه) و .*$/, '$1');
  /* موعد: سندی که نزد کارفرما یا پیمانکار است شمارش معکوس ندارد؛ روزهای ماندنش نزد آن‌ها نوشته می‌شود */
  function akDue(r, st){
    if(st.cls === 'done') return {t: '', c: ''};
    if(r.__admKind === 'design' && r.__admRow){
      const h = ckT(() => dsHolderNow(r.__admRow), null);
      if(h && h.days != null){ const lim = DUE_LIM.d[h.st]; return {t: toFa(h.days) + ' روز نزد ایشان', c: !lim ? '' : h.days > lim[1] ? 'bad' : h.days > lim[0] ? 'warn' : '', out: 1}; } }
    if(r.__admRow && (r.__admKind === 'statement' || r.__admKind === 'contract')){
      const sk = MS_STAGE[ckT(() => String(effectiveReview(r.__admRow) || ''), '')] || '';
      if(sk === 'c' || sk === 'p'){ const d = rvStartOf(r.__admRow, sk === 'c' ? 'rvCS' : 'rvPS'), g = d ? daysSince(d) : null; return {t: 'نزد ' + (sk === 'c' ? 'کارفرما' : 'پیمانکار'), s: g > 0 ? toFa(g) + ' روز' : '', c: '', out: 1}; }
      if(sk === 'ok' || sk === 'pay') return {t: '', c: ''};
    }
    const due = pick(r, T.due), dl = due ? daysSince(due) : null;
    if(dl == null){ const ag = pick(r, T.start) ? daysSince(pick(r, T.start)) : null; return ag > 0 ? {t: 'بی‌موعد', s: akDur(ag) + ' از ابلاغ', c: ag > 30 ? 'warn' : ''} : {t: '', c: ''}; }
    const s = ckDay(due);
    return dl > 0 ? {t: akDur(dl) + ' گذشته', s, c: 'bad', d: dl} : !dl ? {t: 'امروز', s, c: 'warn', d: 0} : {t: akDur(-dl) + ' مانده', s, c: dl >= -3 ? 'warn' : '', d: dl};
  }
  const akBlk = r => r.__adm || isNoteSide(r) ? '' : [blockersOf(r).join('، '), taskBlockText(r)].filter(Boolean).join('، ') || ckT(() => (tbOf(pick(r, T.id)).find(x => x.open) || {}).text, '') || '';
  const akInfo = r => { const st = taskStatus(r), done = akDone(r), d = akDue(r, st); return {r, st, done, d, late: !done && d.c === 'bad', wk: !done && d.d != null && d.d <= 0 && d.d >= -7, blk: done ? '' : akBlk(r)}; };
  const akFlr = r => { const k = taskFloorKeys(r); return k.length === 1 ? k[0] : TK_ALL_FLR; };
  const AK_KEY = {own: x => akOwn(x.r), ctr: x => { const c = akCtr(x.r); return c.length ? c : [TK_NO_CTR]; }, flr: x => [akFlr(x.r)]};
  const akHas = (x, t, k) => AK_KEY[t](x).some(y => y === k || akSame(y, k));
  const akT = v => { const d = v ? faToDate(normDate(v) || v) : null; return d ? d.getTime() : Infinity; };

  /* آخرین عکس هر کار از کارت فعالیت */
  function akPhotos(){
    const m = new Map(); (fxC.get(CKA_PH) || []).forEach(x => { const i = x.id.indexOf('~'), id = x.id.slice(0, i), o = x.o || {}, a = m.get(id); if(i > 0 && o.f && (!a || String(o.d) >= String(a.d))) m.set(id, o); });
    if(!fxC.has(CKA_PH) && !akPhotos.q){ akPhotos.q = 1; fxList(CKA_PH).then(L => { akPhotos.q = 0; if(L && L.length) akPaint(); }).catch(() => { akPhotos.q = 0; }); }
    return m; }

  /* ---- یک ردیف ---- */
  const akKind = r => r.__adm ? (r.__admKind || 'tasks') : ({[GENERAL_SIDE]: 'alert', [CHORE_SIDE]: 'chore'})[akTxt(r, T.side)] || 'tasks';
  const akCard = r => r.__adm ? ckdIs(r.__admKind) : !!pick(r, T.id);
  /* مرحلهٔ سند به‌جای درصد پیشرفت */
  function akStage(r){ const w = r.__admRow, k = r.__admKind; return ckT(() => k === 'prc' ? toFa(r.__prc.items.filter(prIsOpen).length) + ' قلم باز' : !w ? '' : k === 'design' ? (dsHolderNow(w) ? 'نزد ' + dsHolderNow(w).txt : akTxt(w, AD.dStatus)) : k === 'minute' ? '' : effectiveReview(w) || '', '') || ''; }
  function akSub(x){
    const r = x.r, L = [];
    if(r.__adm){ const no = r.__admRow ? akTxt(r.__admRow, AD[ADM_NO_KEYS[r.__admKind]] || []) : ''; L.push(r.__admKind === 'prc' ? 'درخواست خرید' : KIND_LABEL[r.__admKind] || 'دفتر فنی'); if(no) L.push('<bdi>' + esc(toFa(no)) + '</bdi>'); if(r.__rv) L.push('بررسی داخلی'); }
    else{ const sd = akTxt(r, T.side); if(sd === GENERAL_SIDE || sd === CHORE_SIDE) L.push(esc(sd)); }
    [taskFloorText(r), taskPlaceText(r), r.__adm ? '' : akTxt(r, T.cat)].forEach(t => { if(t) L.push(esc(toFa(t))); });
    return L.join('، '); }
  function akRow(x, key, PH){
    const r = x.r, st = x.st, id = String(pick(r, T.id) || r.__admId || ''), ph = r.__adm ? null : PH.get(id), own = akOwn(r), ct = akCtr(r).filter(c => !own.some(o => akSame(o, c)))[0] || '', wait = needsApproval(r);
    const hot = !x.done && !!ckT(() => criticalOf(id, pick(r, T.due), false, {kind: r.__admKind || 'task', startRaw: pick(r, T.start), review: inReview(r)}), ''), dep = !r.__adm && !x.done && tkDepViolations(r).length > 0, pl = r.__adm || x.done ? null : ckT(() => TKP.m && TKP.m[id], null);
    const p = r.__adm ? null : x.done ? 100 : ckT(() => tkPctNow(r, id), null), sub = akSub(x), dl = r.__adm && r.__admRow ? admDlBtnHtml(r.__admKind, r.__admRow, 'ak-dl') : '', card = akCard(r), op = !card && AK.open.has(key);
    const fl = (hot && !x.late ? '<i class="ak-hot" title="نیازمند پیگیری"></i>' : ''), nt = (x.blk ? '<em>مانع: ' + esc(toFa(x.blk)) + '</em>' : dep ? '<em class="w">پیش‌نیاز تمام نشده</em>' : pl && pl[3] ? '<em class="w">مسیر بحرانی</em>' : '');
    const nm = own[0], o2 = own[1] && !akSame(own[1], nm) ? 'و ' + dqlShort(own[1]) : '';
    return '<div class="ak-i' + (x.late ? ' late' : '') + (x.done ? ' dn' : '') + (op ? ' open' : '') + '" data-ak="' + esc(key) + '"' + (id ? ' data-task-id="' + esc(id) + '"' : '') + '><div class="ak-r" role="button" tabindex="0"' + (card ? ' aria-haspopup="dialog"' : ' aria-expanded="' + op + '"') + '>'
      + '<span class="ak-ph' + (ph ? '' : ' ict') + '">' + (ph ? '<img data-fximg="' + esc(ph.f) + '" alt="">' : secI(r.__admKind === 'prc' ? 'prc' : akKind(r))) + '</span>'
      + '<span class="ak-tt"><b title="' + esc(toFa(akTxt(r, T.title))) + '">' + fl + esc(toFa(akTxt(r, T.title) || 'بدون عنوان')) + '</b><small>' + (sub ? '<span>' + sub + '</span>' : '') + (nm === AK_NO ? '' : '<span class="ak-mo">' + (sub ? '، ' : '') + esc(dqlShort(nm)) + '</span>') + nt + '</small></span>'
      + '<span class="ak-o">' + (nm === AK_NO ? '<i class="ak-av no">' + icon('user') + '</i><span><b class="mu">' + AK_NO + '</b>' : '<i class="ak-av">' + avatarHtml(nm, 'sm', true) + '</i><span><b title="' + esc(nm) + '">' + esc(dqlShort(nm)) + '</b>') + (ct || o2 ? '<small title="' + esc(ct || own[1]) + '">' + esc(ct ? dqlShort(ct) : o2) + '</small>' : '') + '</span></span>'
      + '<span class="ak-p">' + (r.__adm ? '<small class="sg">' + esc(toFa(akStage(r))) + '</small>' : '<i class="ak-pr"><u style="width:' + Math.max(0, Math.min(100, p || 0)) + '%"></u></i>' + (p ? '<small>' + toFa(Math.round(p)) + '٪</small>' : '<small></small>')) + '</span>'
      + '<span class="ak-s' + (wait ? ' wt' : '') + '">' + (wait ? '<span class="st wait">منتظر تأیید</span>' : '<span class="st-cell">' + statusCell(r) + '</span>') + '</span>'
      + '<span class="ak-d ' + x.d.c + '">' + (wait && canApprove() && id ? '<button type="button" class="ak-ok" data-approve="' + esc(id) + '">تأیید</button>' : x.done ? '<small>' + esc(ckDay(r['تاریخ تکمیل'] || r.__doneDate || '')) + '</small>' : (x.d.t ? '<b>' + esc(x.d.t) + '</b>' : '') + (x.d.s ? '<small>' + esc(x.d.s) + '</small>' : '')) + '</span>'
      + '<span class="ak-e">' + (dl || icon(card ? 'caret-left' : 'caret-down', 'cr')) + '</span></div>' + (op ? '<div class="ak-in">' + akBody(r) + '</div>' : '') + '</div>'; }
  /* ردیفی که کارت جدا ندارد (خرید) همان‌جا باز می‌شود */
  function akBody(r){
    const q = r.__prc; if(r.__admKind !== 'prc' || !q) return taskCardHtml(r);
    return '<div class="tk-prc">' + q.items.filter(prIsOpen).map(it => '<div class="tk-prc-it' + (prHot(q, it) ? ' hot' : '') + '"><b>' + esc(it.d) + '</b><small>' + (it.q ? esc(toFa(it.q)) + ' ' + esc(it.u || '') + '، ' : '') + esc(it.st) + '</small><em>' + toFa(prAge(q, it)) + ' روز</em></div>').join('')
      + '<button type="button" class="tk-goadm" data-prcgo="' + esc(q.code) + '">پیگیری در تدارکات ‹</button></div>'; }

  /* ---- گروه‌ها ---- */
  const AK_DUE = [['late', 'گذشته از موعد', x => x.late], ['wk', 'این هفته', x => x.wk], ['next', 'بعد از این هفته', x => x.d.d != null && x.d.d < -7], ['out', 'نزد کارفرما، پیمانکار یا مشاور', x => x.d.out], ['no', 'بدون موعد', () => true]];
  function akGroups(L){
    const G = new Map(), put = (k, t, x) => { if(!G.has(k)) G.set(k, {k, t, L: []}); G.get(k).L.push(x); };
    const op = L.filter(x => !x.done), dn = L.filter(x => x.done), dt = x => akT(x.r['تاریخ تکمیل'] || x.r.__doneDate || pick(x.r, T.due));
    op.sort((a, b) => akT(pick(a.r, T.due)) - akT(pick(b.r, T.due)) || akT(pick(a.r, T.start)) - akT(pick(b.r, T.start)) || akTxt(a.r, T.title).localeCompare(akTxt(b.r, T.title), 'fa') || 0);
    dn.sort((a, b) => { const x = dt(a), y = dt(b); return x === y ? 0 : x === Infinity ? 1 : y === Infinity ? -1 : y - x; });
    if(taskView === 'due' || !op.length){ AK_DUE.forEach(([k, t]) => G.set(k, {k, t, L: []})); op.forEach(x => G.get(AK_DUE.find(y => y[2](x))[0]).L.push(x)); dn.forEach(x => put('done', 'تمام‌شده', x)); return [...G.values()].filter(g => g.L.length); }
    op.concat(dn).forEach(x => { const k = AK_KEY[taskView](x)[0]; put(k, k, x); });
    const ord = taskFloorOrder(), no = k => k === AK_NO || k === TK_NO_CTR;
    return [...G.values()].sort((a, b) => taskView === 'flr' ? ord(a.k) - ord(b.k) : no(a.k) - no(b.k) || b.L.length - a.L.length || a.k.localeCompare(b.k, 'fa')); }

  /* ---- ستون کناری: بار کار هر مسئول، پیمانکار یا طبقه ---- */
  function akSideHtml(X){
    const t = AK.side, M = new Map(); X.forEach(x => { if(!x.done) AK_KEY[t](x).forEach(k => { const o = M.get(k) || {n: 0, l: 0}; o.n++; if(x.late) o.l++; M.set(k, o); }); });
    const ord = taskFloorOrder(), no = k => k === AK_NO || k === TK_NO_CTR, L = [...M].sort((a, b) => no(a[0]) - no(b[0]) || (t === 'flr' ? ord(a[0]) - ord(b[0]) : b[1].n - a[1].n || a[0].localeCompare(b[0], 'fa'))), mx = Math.max(1, ...L.map(x => x[1].n)), S = AK.sel && AK.sel.t === t ? AK.sel.k : '';
    return '<div class="ak-sg" role="group" aria-label="بار کار">' + [['own', 'مسئول'], ['ctr', 'پیمانکار'], ['flr', 'طبقه']].map(([k, n]) => '<button type="button" data-akside="' + k + '" class="' + (k === t ? 'on' : '') + '" aria-pressed="' + (k === t) + '">' + n + '</button>').join('') + '</div>'
      + '<div class="ak-wl">' + (L.slice(0, AK.all ? 999 : 9).map(([k, o]) => '<button type="button" class="ak-w' + (S && akSame(S, k) ? ' on' : '') + '" data-akwho="' + esc(k) + '" aria-pressed="' + !!(S && akSame(S, k)) + '"><i class="ak-av' + (t === 'flr' || no(k) ? ' no' : '') + '">' + (t === 'flr' ? icon('floors') : no(k) ? icon(t === 'ctr' ? 'hard-hat' : 'user') : avatarHtml(k, 'sm', true)) + '</i><span><b title="' + esc(toFa(k)) + '">' + esc(toFa(t === 'flr' ? k : dqlShort(k))) + '</b><small>' + toFa(o.n) + ' باز' + (o.l ? '، <em>' + toFa(o.l) + ' گذشته از موعد</em>' : '') + '</small><span class="ak-mx">' + (o.l ? '<u class="bad" style="width:' + o.l / mx * 100 + '%"></u>' : '') + (o.n > o.l ? '<u style="width:' + (o.n - o.l) / mx * 100 + '%"></u>' : '') + '</span></span></button>').join('') || '<p class="ak-nn">کار بازی نیست.</p>') + '</div>'
      + (L.length > 9 ? '<button type="button" class="ak-al" data-akall="1">' + (AK.all ? 'کوتاه‌تر' : 'همه (' + toFa(L.length) + ')') + '</button>' : ''); }
  const akSelHtml = () => { const s = AK.sel; if(!s) return ''; const w = s.t === 'own' && s.k !== AK_NO; return (s.t === 'flr' || s.k === AK_NO || s.k === TK_NO_CTR ? '' : '<i class="ak-av">' + avatarHtml(s.k, 'sm', true) + '</i>') + '<span>فقط کارهای ' + (s.t === 'flr' && flrKeyOfLabel(s.k) ? '<button type="button" class="ak-lk" data-flr="' + esc(flrKeyOfLabel(s.k)) + '">' + esc(toFa(s.k)) + '</button>' : s.k === AK_NO || s.k === TK_NO_CTR || s.t === 'flr' ? '<b>' + esc(toFa(s.k)) + '</b>' : '<button type="button" class="ak-lk" data-hrprof="' + esc(s.k) + '">' + esc(s.k) + '</button>') + '</span>' + (w ? pdChipHtml(s.k) : '') + '<button type="button" class="ak-x" data-akclr="1">' + icon('x') + 'همهٔ کارها</button>'; };

  /* ---- ساخت صفحه ---- */
  const akShell = () => '<div id="taskFocusSlot"></div><div id="akPend"></div><div class="sec-2 ak-2"><div class="sec-m"><nav class="sec-tb" id="akTabs" data-ft="1" aria-label="وضعیت"></nav><div class="sec-bx ak-bx" data-ftb="1"><div class="ak-q"><div id="taskFiltersHost"></div><div class="ak-vb" id="tkViewBar">'
    + '<select id="akGrp" aria-label="دسته‌بندی ردیف‌ها" title="دسته‌بندی ردیف‌ها">' + AK_GRP.map(([k, t]) => '<option value="' + k + '">' + t + '</option>').join('') + '</select><button type="button" class="ak-la" data-laopen="1" title="کارهای سه هفتهٔ آینده و آمادگی هرکدام">' + icon('calendar-blank') + '<span>سه هفتهٔ آینده</span></button>'
    /* کارهای فرعی در گروه پنهان؛ موتور نوار فرمان (ui/command-bar.js) همان «⋯» همه‌جا را می‌سازد */
    + '<div class="tk-tba" aria-label="ابزارهای بیشتر"><button type="button" class="ak-m1" data-akgp="1">' + icon('rows') + '<span>دسته‌بندی ردیف‌ها</span></button><button type="button" class="ak-m1" data-laopen="1">' + icon('calendar-blank') + '<span>سه هفتهٔ آینده</span></button>' + (isAdminUser() ? '<button type="button" data-vdsave="tasks" title="نمای فعلی فعالیت‌ها و برنامهٔ اجرا برای همه پیش‌فرض شود">' + VD_PIN + '<span>پیش‌فرض همه</span></button>' : '') + (can('task.export') ? '<button type="button" data-tkpdf="1" title="چاپ یا PDF همین فهرست با فیلترهای فعلی">' + TX_I.down + '<span>PDF فهرست فعلی</span></button>' : '')
      + (txCanBulk() ? '<button type="button" data-txxl="out" title="دانلود فعالیت‌های اجرایی برای اصلاح طبقه و محل">' + TX_I.down + '<span>دانلود اکسل فعالیت‌های اجرایی</span></button><button type="button" data-txxl="in" title="بارگذاری فایل اصلاح‌شده">' + TX_I.up + '<span>بارگذاری اکسل اصلاح‌شده</span></button>' : '') + '</div>'
    + '</div></div><div id="akSel" hidden></div><div class="ak-h" aria-hidden="true"><span>فعالیت</span><span>مسئول و پیمانکار</span><span>پیشرفت</span><span>وضعیت</span><span>موعد</span></div><div id="taskInner"></div></div></div><aside class="ak-sd" id="akSide" aria-label="بار کار"></aside></div>';

  /* فقط فهرست و ستون کناری؛ داده همان آخرین نتیجهٔ فیلترهاست */
  function akPaint(){
    const inner = document.getElementById('taskInner'); if(!inner || !lastTasks) return;
    const X = lastTasks.list.filter(akMay).map(akInfo), fs = elVal('fTaskStatus'); if(fs && fs !== 'done' && AK.tab === 'd') AK.tab = '';
    const S = AK.sel ? X.filter(x => akHas(x, AK.sel.t, AK.sel.k)) : X, op = S.filter(x => !x.done), n = f => op.filter(f).length, w = n(x => needsApproval(x.r)), dn = S.length - op.length;
    const cur = fs === 'done' ? 'd' : AK.tab === 'w' && !w ? '' : AK.tab, F = {late: x => x.late, wk: x => x.wk, b: x => !!x.blk, w: x => needsApproval(x.r)};
    uiPaint(document.getElementById('akTabs'), secBtns([['', 'همهٔ باز', op.length], ['late', 'گذشته از موعد', n(F.late), 'bad'], ['wk', 'این هفته', n(F.wk), 'warn'], ['b', 'مانع‌دار', n(F.b), 'bad']].concat(w ? [['w', 'منتظر تأیید', w, 'warn']] : [], [['d', 'تمام‌شده', dn]]), 'aktab', cur));
    /* هنگام جست‌وجو تمام‌شده‌ها هم ته فهرست می‌آیند تا نتیجه‌ای پنهان نماند */
    const V = cur === 'd' ? S.filter(x => x.done) : F[cur] ? op.filter(F[cur]) : qTask ? S : op, PH = akPhotos(), seen = new Map(); let left = AK.n, h = '';
    akRows.clear(); const G = akGroups(V); lastTasks.shown = G.reduce((a, g) => a.concat(g.L.map(x => x.r)), []);
    G.forEach(g => { if(left <= 0) return; const L = g.L.slice(0, left); left -= L.length;
      h += '<section class="ak-g" data-akg="' + esc(g.k) + '">' + (G.length > 1 || g.k !== 'done' ? '<h4 class="' + (g.k === 'late' ? 'bad' : '') + '">' + esc(toFa(g.t)) + ' <em>' + toFa(g.L.length) + '</em></h4>' : '')
        + L.map(x => { const r = x.r, k0 = (r.__admKind || 't') + ':' + (pick(r, T.id) || r.__admId || akTxt(r, T.title)) + (r.__rv ? ':' + (r.__rvName || '') : ''), i = seen.get(k0) || 0, key = i ? k0 + ':' + i : k0; seen.set(k0, i + 1); akRows.set(key, r); return akRow(x, key, PH); }).join('') + '</section>'; });
    if(V.length > AK.n) h += '<button type="button" class="ak-more" data-akmore="1">نمایش ' + toFa(Math.min(80, V.length - AK.n)) + ' مورد بعد</button>';
    const nar = qTask || taskFilters.any() || AK.sel || elVal('taskWho');
    if(!V.length) h = secNone('tasks') + '<b>' + (nar ? 'موردی پیدا نشد' : {late: 'هیچ کاری از موعد نگذشته', wk: 'برای این هفته موعدی نیست', b: 'کاری پشت مانع نمانده', d: 'هنوز کاری تمام نشده'}[cur] || 'کار بازی نمانده') + '</b><small>' + (nar ? 'نام دیگری بنویسید یا فیلترها را بردارید.' : cur ? 'بقیهٔ کارها در «همهٔ باز» است.' : canAddTask() ? 'با «فعالیت تازه» کار بعدی را ابلاغ کنید.' : 'کار تازه‌ای که ابلاغ شود همین‌جا می‌آید.') + '</small></div>';
    uiPaint(inner, h); fxImgFill(inner); inner.closest('.ak-bx').classList.toggle('mt', !V.length);
    const sl = document.getElementById('akSel'), sh = akSelHtml(); uiPaint(sl, sh); sl.hidden = !sh;
    uiPaint(document.getElementById('akSide'), akSideHtml(X)); const gs = document.getElementById('akGrp'); if(gs && gs.value !== taskView){ gs.value = taskView; gs.dispatchEvent(new Event('change', {bubbles: true})); }
  }
  function renderTasks(list, who){
    const box = document.getElementById('taskView'), keep = keepFocusIn(TASK_BARS); let host = document.getElementById('taskFiltersHost');
    if(!host || !box.contains(host)){ stashTaskFilters(); box.innerHTML = akShell(); host = document.getElementById('taskFiltersHost'); }
    /* جست‌وجو و فیلتر اگر برای بارگیری دوباره بیرون رفته بود، برمی‌گردد */
    TASK_BARS.forEach(id => { const f = document.getElementById(id); if(f && f.parentElement !== host) host.appendChild(f); });
    const blk = document.getElementById('taskToolsBlock'); if(blk) blk.style.display = 'none';
    const fb = taskFocusWho ? '<div class="focus-bar"><span class="fb-ico">' + UI_I.mega + '</span><span class="fb-txt">از اعلان آمده‌اید — فهرست روی <b>' + esc(taskFocusWho) + '</b> فیلتر شده است.</span><button type="button" class="mini go" id="taskFocusReset">بازگشت به حالت اول</button></div>' : '', fs = document.getElementById('taskFocusSlot');
    uiPaint(fs, fb); const fr = document.getElementById('taskFocusReset'); if(fr) fr.onclick = resetTaskView;
    const key = [qTask, who].join('|'); if(renderTasks.k !== key){ renderTasks.k = key; AK.n = 80; }
    akPaint(); refreshPendingBar(); renderTaskCalendar(list); refreshMutedBar(); restoreFocus(keep); cktSync(); }
  /* شمار کارهای باز برای صفحهٔ اصلی میز کار */
  function akOpenN(){ const c = akOpenN.c; if(c && c.L === tasksAll && Date.now() - c.at < 3000) return c.n; const n = tasksAll.filter(r => !akDone(r) && akMay(r)).length; akOpenN.c = {L: tasksAll, at: Date.now(), n}; return n; }

  /* ---- کارها ---- */
  function akGo(key){ const r = akRows.get(key); if(!r) return;
    if(!akCard(r)){ if(!AK.open.delete(key)) AK.open.add(key); akPaint(); return; }
    if(r.__adm) gotoAdminItem(r.__admKind, r.__admId); else cktOpen(pick(r, T.id)); }
  /* منوی وضعیت کنار همان نشان؛ گوشی برگهٔ پایینی (همان پنجرهٔ «⋯») */
  const akItem = (pop, cls, ic, t, on, go) => { const it = document.createElement('button'); it.type = 'button'; it.className = 'cb-it ak-it ' + cls + (on ? ' on' : ''); it.setAttribute('role', 'menuitemradio'); it.setAttribute('aria-checked', on); it.innerHTML = '<i>' + icon(ic) + '</i><span><b>' + t + '</b></span>' + (on ? icon('check', 'ok') : ''); it.addEventListener('click', e => { window.cbShut(); go(e); }); pop.appendChild(it); return it; };
  const AK_ST = {done: 'check', doing: 'arrow-clockwise', todo: 'clock', none: 'circle-dashed'};
  function akStatus(b){
    const adm = b.dataset.admpick, cur = (b.className.match(/\b(done|doing|todo|none)\b/) || [])[1];
    window.cbPop(b, 'وضعیت کار', pop => (adm ? ['done', 'doing', 'todo'] : ['done', 'doing', 'todo', 'none']).forEach(c => {
      const it = akItem(pop, c, AK_ST[c], ST[c].label, c === cur, taskActionClick); it.dataset.st = c;
      if(adm) Object.assign(it.dataset, {admset: adm, admkind: b.dataset.admkind, amount: b.dataset.amount || ''}, b.dataset.rvperson ? {rvperson: b.dataset.rvperson} : {}); else it.dataset.tset = b.dataset.tpick;
    })); }
  const akRegroup = v => { taskView = v; try{ localStorage.setItem(pjLs('taskView'), v); }catch(e){} akPaint(); };
  document.getElementById('taskView').addEventListener('click', e => {
    const q = s => e.target.closest(s); let b;
    if((b = q('.ak-i [data-tpick], .ak-i [data-admpick]'))){ e.stopImmediatePropagation(); akStatus(b); return; }
    if((b = q('[data-akgp]'))){ setTimeout(() => window.cbPop(b, 'دسته‌بندی ردیف‌ها', pop => AK_GRP.forEach(([k, t]) => akItem(pop, '', {due: 'calendar-blank', own: 'user', ctr: 'hard-hat', flr: 'floors'}[k], t, k === taskView, () => akRegroup(k)))), 30); return; }
    if((b = q('[data-aktab]'))){ AK.tab = b.dataset.aktab; AK.n = 80; const f = document.getElementById('fTaskStatus'); if(f && f.value){ f.value = ''; f.dispatchEvent(new Event('change', {bubbles: true})); } akPaint(); return; }
    if((b = q('[data-akside]'))){ AK.side = b.dataset.akside; AK.all = false; akPaint(); return; }
    if((b = q('[data-akwho]'))){ const k = b.dataset.akwho; AK.sel = AK.sel && AK.sel.t === AK.side && akSame(AK.sel.k, k) ? null : {t: AK.side, k}; AK.n = 80; akPaint(); return; }
    if(q('[data-akclr]')){ AK.sel = null; akPaint(); return; } if(q('[data-akall]')){ AK.all = !AK.all; akPaint(); return; } if(q('[data-akmore]')){ AK.n += 80; akPaint(); return; }
    if((b = q('.ak-r')) && !q('button, a, input, .ak-in')) akGo(b.parentElement.dataset.ak);
  }, true);
  document.getElementById('taskView').addEventListener('keydown', e => { if((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ak-r')){ e.preventDefault(); akGo(e.target.parentElement.dataset.ak); } });
  document.addEventListener('change', e => { if(e.target.id === 'akGrp' && e.target.value !== taskView) akRegroup(e.target.value); });
  /* فهرست از جای دیگر روی یک نفر باز می‌شود (پروفایل، اعلان ابلاغ عمومی) */
  const akReset = () => { AK.sel = null; AK.tab = ''; AK.n = 80; };

  /* ---- سه پنجرهٔ بخش: فهرست، تقویم، برنامهٔ اجرا (کلید در سربرگ: ui/page-head.js) ---- */
  const TKW = [['tasks', 'فهرست'], ['cal', 'تقویم'], ['gantt', 'برنامهٔ اجرا']];
  const tkWinNow = () => document.getElementById('panelTasks').dataset.tkw;
  const tkWinSg = () => '<nav class="hub-sg" aria-label="نمای فعالیت‌ها">' + TKW.map(([k, t]) => { const on = k === tkWinNow(); return '<button type="button" data-tkw="' + k + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + (k === 'cal' && tkcCount.t ? ' title="' + tkcCount.t + '"' : '') + '>' + t + '</button>'; }).join('') + '</nav>';
  function tkWin(w){ if(!TKW.some(x => x[0] === w)) return; document.getElementById('panelTasks').dataset.tkw = w; try{ localStorage.setItem('tkWin', w); }catch(e){}
    document.querySelectorAll('#wsBar [data-tkw]').forEach(b => { const on = b.dataset.tkw === w; b.classList.toggle('on', on); if(on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); if(w === 'gantt') ckT(() => gtOpen()); }
  window.tkWin = tkWin;
  document.addEventListener('click', e => { const b = e.target.closest('#wsBar [data-tkw]'); if(b && !b.classList.contains('on')) tkWin(b.dataset.tkw); });
  ckT(() => { const w = localStorage.getItem('tkWin'); if(TKW.some(x => x[0] === w)) document.getElementById('panelTasks').dataset.tkw = w; if(w === 'gantt') setTimeout(() => ckT(() => gtOpen()), 400); });
