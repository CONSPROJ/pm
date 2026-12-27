  /* ====== خانه ← کارهای من: تختهٔ روند کار و نمای هفته ======
     هر دو از صف یکتای tqItems (js/home/today.js) کشیده می‌شوند. ستون‌های تخته: نوبت شما، در دست انجام، نزد دیگران، انجام‌شده.
     کشیدن فعالیت روی ستون، وضعیت واقعی‌اش را عوض می‌کند؛ سند و درخواست فقط برای خود شما «در دست انجام» علامت می‌خورد (روی همین دستگاه). */
  const HMB_C = [['my', 'نوبت شما'], ['go', 'در دست انجام'], ['ot', 'نزد دیگران'], ['ok', 'انجام‌شده']], HMB_DOC = ['statement', 'contract', 'letter', 'minute', 'design'], HMB_OK_D = 7;
  /* view: board یا week · sk: فقط یک نوع · col و day: ستون و روز بازِ گوشی · wk: چند پنج‌روز جلوتر · more: ستون و روزهای باز */
  const hmb = {sk: '', col: 'my', wk: 0, day: 0, more: new Set(), menu: false, drag: null};
  const hmbView = () => upref('homeView') === 'week' ? 'week' : 'board';
  const hmbMob = () => { try{ return matchMedia('(max-width:640px)').matches; }catch(e){ return false; } };
  const hmbLK = () => pjLs('siteLogM.homeGo.v1') + '.' + nameKey(activeUserName() || '');
  const hmbMarks = () => { try{ return new Set(JSON.parse(localStorage.getItem(hmbLK()) || '[]')); }catch(e){ return new Set(); } };
  const hmbTask = x => !!(x.row && !x.row.__admKind && !x.row.__adm);
  const hmbPct = x => { if(!hmbTask(x)) return null; try{ return tkPctNow(x.row, x.id); }catch(e){ return null; } };
  function hmbLane(x, M){
    if(x.ln) return x.ln; if(x.lane === 'wait' || x.prj || x.team) return 'ot'; if(x.dr) return 'go';
    /* ردیف زنده: پس از بارگذاری دوبارهٔ فعالیت‌ها ردیفِ داخل صف کهنه می‌ماند */
    if(hmbTask(x)){ const p = hmbPct(x); return taskStatus(taskById(x.id) || x.row).cls === 'doing' || (p > 0 && p < 100) ? 'go' : 'my'; }
    return M.has(x.rk) ? 'go' : 'my'; }

  /* انجام‌شده‌های یک هفتهٔ اخیر من: فعالیت‌های تمام‌شده، و سندهایی که بررسی‌شان را خودم جلو برده‌ام */
  let hmbOkMemo = null;
  function hmbOk(){
    const sig = [(tasksAll || []).length, (adminAll || []).length, homeAt, activeUserName(), PJ.cur].join(); if(hmbOkMemo && hmbOkMemo.sig === sig && Date.now() - hmbOkMemo.t < 60000) return hmbOkMemo.L;
    const mk = nameKey(activeUserName()), L = [], ago = d => { const n = d ? daysSince(d) : null; return n != null && n >= 0 && n <= HMB_OK_D ? n : null; }, day = n => ({t: n === 0 ? 'امروز' : n === 1 ? 'دیروز' : toFa(n) + ' روز پیش', c: ''});
    (tasksAll || []).forEach(r => { try{ if(!r || r.__adm || r.__admKind || (nameKey(pick(r, T.m1)) !== mk && nameKey(pick(r, T.m2)) !== mk) || taskStatus(r).cls !== 'done') return; const n = ago(taskDoneDate(r)); if(n == null) return;
      const id = String(pick(r, T.id) || ''), fl = String(taskFloorRaw(r) || pick(r, T.pos) || '').trim(); L.push({sk: 'tasks', kl: 'فعالیت', rk: 'task:' + id, id, row: r, t: esc(toFa(pick(r, T.title) || 'فعالیت')), who: activeUserName(), dl: needsApproval(r) ? 'منتظر تأیید پایان' : fl ? (/^-?\d+$/.test(fl) ? floorLabel(fl) : toFa(fl)) : 'تمام شد', due: day(n), n, go: () => tqOpenRow(r)}); }catch(e){} });
    (adminAll || []).forEach(a => { try{ if(!a || !a.row || HMB_DOC.indexOf(a.kind) === -1) return; const lg = stageLogOf(a.row).filter(e => e && nameKey(e.by || '') === mk && (e.to || e.final)), e = lg[lg.length - 1], n = e && ago(normDate(e.date || e.d) || ''); if(n == null) return;
      const id = String(pick(a.row, AD.id) || ''), X = tqDocX(a.kind, a.row); L.push({sk: a.kind, kl: a.kind === 'design' ? 'نقشه' : KIND_LABEL[a.kind], rk: a.kind + ':' + id, id, t: esc(toFa(X.t)), who: X.who, dl: toFa(String(e.to || e.final)), due: day(n), n, go: () => gotoAdminItem(a.kind, id)}); }catch(e){} });
    L.sort((a, b) => a.n - b.n); hmbOkMemo = {sig, t: Date.now(), L}; return L; }

  /* چهار ستون، با فیلتر نوع. my.n فقط آنچه همین هفته نوبت شماست؛ بقیهٔ کارهای باز در later */
  function hmbLanes(all){
    const M = hmbMarks(), O = {my: [], go: [], ot: [], ok: []}, F = x => all || !hmb.sk || x.sk === hmb.sk;
    tqGet().forEach(x => { if(F(x)) O[hmbLane(x, M)].push(x); });
    const by = (a, b) => (b.u - a.u) || ((a.dt == null ? 99 : a.dt) - (b.dt == null ? 99 : b.dt)); ['my', 'go', 'ot'].forEach(k => O[k].sort(by));
    const here = new Set(O.my.concat(O.go).map(x => x.rk)); O.ok = hmbOk().filter(x => F(x) && !here.has(x.rk)).concat(O.ok);
    O.later = O.my.filter(x => x.later); O.my = O.my.filter(x => !x.later); return O; }
  /* در چند کارت اول از هر نوع دست‌کم فوری‌ترین دیده می‌شود (صورتجلسه زیر انبوه فعالیت‌ها گم نشود) */
  function hmbTop(L, n){
    if(L.length <= n) return L; const S = new Set(), T = L.filter(x => !S.has(x.sk) && S.add(x.sk)).slice(0, n), P = new Set(T); for(const x of L){ if(P.size >= n) break; P.add(x); } return L.filter(x => P.has(x)); }

  /* ---- کارت و ردیف ---- */
  let hmbGo = [];
  const hmbReg = x => hmbGo.push(x) - 1;
  const hmbAt = (x, i) => x.go ? ' data-hmbo="' + i + '"' : ' ' + (x.attr || '');
  const hmbSn = n => String(n || '').replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '').replace(/^شرکت\s+/, '');
  const hmbKd = x => '<span class="hmt-kd ' + hcOf(x.sk) + '">' + secI(x.sk) + esc(x.kl) + '</span>';
  const hmbDu = x => x.due ? '<em class="hmt-du ' + x.due.c + '">' + x.due.t + '</em>' : '';
  const hmbNudge = x => { const p = x.rk.split(':'), k = p.shift(); return x.hold && !/^(کارفرما|دفتر فنی|مشاور)/.test(x.hold) ? '<button type="button" class="hmt-b h" data-nudge-to="' + esc(x.hold) + '" data-nudge-kind="' + esc(k) + '" data-nudge-id="' + esc(p.join(':')) + '" data-nudge-title="' + x.t + '">یادآوری</button>' : ''; };
  /* کار اصلی هر کارت: اولین کارت «نوبت شما» همیشه پیدا، بقیه با رفتن موس روی کارت (گوشی: همیشه) */
  function hmbAct(x, ln, i, first){
    const B = (t, a, c) => '<button type="button" class="hmt-b' + (c ? ' ' + c : '') + '"' + a + '>' + t + '</button>', p = first ? 'p' : 'h';
    if(ln === 'ok') return ''; if(ln === 'ot') return hmbNudge(x);
    if(hmbTask(x)) return ln === 'go' ? B('ثبت پیشرفت', ' data-hmbp="' + i + '"', 'h') : B('شروع', ' data-hmbs="' + i + '"', p);
    return x.act ? B(x.act, hmbAt(x, i), p) : ''; }
  function hmbCard(x, ln, o){
    o = o || {}; const i = hmbReg(x), p = ln === 'go' ? hmbPct(x) : null, dl = x.dl || (x.tab === 'apv' && !x.who ? 'منتظر تصمیم شما' : ''), dr = !hmbMob() && (ln === 'my' || ln === 'go') && !x.attr, who = x.who || '';
    return '<article class="hmt-c' + (ln === 'ok' ? ' dn' : '') + (o.sm ? ' sm' : '') + (dr ? ' dg' : '') + '" data-hmbk="' + esc(x.rk) + '"' + (dr ? ' draggable="true" data-hmbd="' + i + '"' : '') + '>'
      + '<button type="button" class="hmt-cm"' + hmbAt(x, i) + '><span class="hmt-ca">' + hmbKd(x) + hmbDu(x) + '</span><b>' + x.t + '</b></button>'
      + (o.sm && !who ? '' : '<div class="hmt-cz">' + (who ? dqlPic(who) : '') + '<span>' + (who ? '<b title="' + esc(who) + '">' + esc(hmbSn(who)) + '</b>' : '') + (dl && !o.sm ? '<small title="' + esc(dl) + '">' + esc(dl) + '</small>' : '') + '</span>'
        + (p > 0 && p < 100 ? '<i class="hmt-rg" style="--p:' + p + '" title="' + toFa(p) + '٪ انجام شده"></i>' : '') + (o.sm ? '' : hmbAct(x, ln, i, o.first)) + '</div>') + '</article>'; }

  /* ---- تخته ---- */
  const HMB_N = 5;
  function hmbCol(k, O){
    const L0 = O[k], fill = k === 'my' && L0.length < 4 ? O.later.slice(0, HMB_N - L0.length) : [], L = L0.concat(fill), open = hmb.more.has(k), V = open ? L.slice(0, 40) : hmbTop(L, HMB_N), rest = L.length - V.length;
    const lt = O.later.length - fill.length, more = rest ? '<button type="button" class="hmt-mo" data-hmbm="' + k + '">' + toFa(rest) + ' مورد دیگر</button>' : open && L.length > HMB_N ? '<button type="button" class="hmt-mo" data-hmbm="' + k + '">کمتر</button>' : '';
    const foot = k === 'my' && lt ? '<button type="button" class="hmt-mo" data-h3k="mine">' + toFa(lt) + ' کار با موعد دورتر یا بی‌موعد</button>' : k === 'ot' && (tqCtx.G && tqCtx.G.work || []).length ? '<button type="button" class="hmt-mo" data-hm="deck">همهٔ پیگیری‌های پروژه</button>' : '';
    const none = {my: 'کاری منتظر شما نیست', go: '', ot: 'چیزی نزد دیگران نمانده', ok: 'این هفته هنوز کاری بسته نشده'}[k];
    return V.map((x, i) => hmbCard(x, k, {first: k === 'my' && !i && !x.later})).join('') + (!V.length && none ? '<p class="hmt-em">' + none + '</p>' : '') + more
      + (k === 'go' && !hmbMob() ? '<div class="hmt-dp">کار را اینجا بکشید</div>' : k === 'go' && !V.length ? '<p class="hmt-em">کاری را شروع نکرده‌اید</p>' : '') + foot; }
  function hmbBoard(O){
    if(hmbMob()) return '<div class="hmt-ls" data-hmbl="' + hmb.col + '">' + hmbCol(hmb.col, O) + '</div>';
    return '<div class="hmt-kb">' + HMB_C.map(([k, t]) => '<section class="hmt-co ' + k + '" data-hmbl="' + k + '"><h3>' + t + '<em>' + toFa(O[k].length) + '</em></h3>' + hmbCol(k, O) + '</section>').join('') + '</div>'; }

  /* ---- هفته ---- */
  const hmbRow = x => { const i = hmbReg(x), who = x.who || ''; return '<button type="button" class="hmt-rw"' + hmbAt(x, i) + '>' + (who ? dqlPic(who) : '<i class="hmt-si ' + hcOf(x.sk) + '">' + secI(x.sk) + '</i>') + '<span><b>' + x.t + '</b><small>' + hmbKd(x) + (who ? '<i>' + esc(hmbSn(who)) + '</i>' : '') + '</small></span>' + hmbDu(x) + '</button>'; };
  const hmbDay = n => { let d = todayShamsi(); for(let i = 0; i < n; i++) d = faAddDays(d, 1); const p = faParts(d); return {d, n: p ? toFa(p[2]) : '', w: FA_DAYS[(faToDate(d) || new Date()).getDay()]}; };
  const hmbNv = d => '<button type="button" class="nv" data-hmbn="' + d + '"' + (d < 0 && !hmb.wk || d > 0 && hmb.wk > 7 ? ' disabled' : '') + ' aria-label="پنج روز ' + (d < 0 ? 'قبل' : 'بعد') + '">' + icon(d < 0 ? 'caret-right' : 'caret-left') + '</button>';
  function hmbWeek(O){
    const L = O.my.concat(O.go, O.later, O.ot.filter(x => x.dt != null && x.team)).filter(x => x.dt != null), late = L.filter(x => x.dt < 0).sort((a, b) => b.u - a.u), D = [0, 1, 2, 3, 4].map(i => i + hmb.wk * 5), at = n => L.filter(x => x.dt === n), non = O.my.concat(O.go, O.later).filter(x => x.dt == null).length;
    const foot = '<p class="hmt-wf">' + (non ? '<button type="button" data-h3k="mine">' + toFa(non) + ' کار بی‌موعد</button>' : '') + '<button type="button" data-h3k="cal">تقویم ماه</button></p>';
    if(hmbMob()){ const n = D[hmb.day] != null ? D[hmb.day] : D[0], T = at(n);
      return '<div class="hmt-wd">' + hmbNv(-1) + D.map((x, i) => { const y = hmbDay(x), c = at(x).length; return '<button type="button" class="' + (x === n ? 'on' : '') + '" data-hmbw="' + i + '" aria-pressed="' + (x === n) + '"><small>' + y.w + '</small><b>' + y.n + '</b><i>' + '<u></u>'.repeat(Math.min(3, c)) + '</i></button>'; }).join('') + hmbNv(1) + '</div>'
        + '<section class="hmt-gr"><h3>' + (n ? hmbDay(n).w : 'امروز') + (T.length ? '<em>' + toFa(T.length) + ' کار</em>' : '') + '</h3>' + (T.slice(0, 20).map(hmbRow).join('') || '<p class="hmt-em">کاری برای این روز نیست</p>') + '</section>'
        + (late.length && !hmb.wk ? '<section class="hmt-gr r"><h3>دیرکرده<em>' + toFa(late.length) + ' کار</em></h3>' + late.slice(0, hmb.more.has('late') ? 60 : 6).map(hmbRow).join('') + (late.length > 6 ? '<button type="button" class="hmt-mo" data-hmbm="late">' + (hmb.more.has('late') ? 'کمتر' : toFa(late.length - 6) + ' مورد دیگر') + '</button>' : '') + '</section>' : '') + foot; }
    const col = (k, X, none) => { const op = hmb.more.has('d' + k), V = X.slice(0, op ? 60 : 4); return V.map(x => hmbCard(x, 'my', {sm: 1})).join('') + (X.length > 4 ? '<button type="button" class="hmt-mo" data-hmbm="d' + k + '">' + (op ? 'کمتر' : toFa(X.length - 4) + ' مورد دیگر') + '</button>' : '') || '<p class="hmt-em">' + none + '</p>'; };
    return '<div class="hmt-wk' + (hmb.wk ? ' nl' : '') + '">' + (hmb.wk ? '' : '<section class="lt"><h3><b>دیرکرده</b><em>' + toFa(late.length) + '</em></h3>' + col('late', late, 'چیزی دیر نشده') + '</section>')
      + D.map(n => { const y = hmbDay(n); return '<section class="' + (n ? '' : 'td') + '"><h3><b>' + y.n + '</b><small>' + y.w + '</small></h3>' + col(n, at(n), 'کاری نیست') + '</section>'; }).join('') + '</div>' + foot; }

  /* ---- کل زبانه؛ tl: دکمه‌های ته نوار زبانه‌ها ---- */
  function hmbKinds(){ const C = new Map(); const O = hmbLanes(true); O.my.concat(O.go, O.ot).forEach(x => { const c = C.get(x.sk) || {k: x.sk, t: x.kl, n: 0}; c.n++; C.set(x.sk, c); }); return Array.from(C.values()).sort((a, b) => b.n - a.n); }
  function hmbTools(){
    const v = hmbView(), K = hmbKinds(), cur = K.find(c => c.k === hmb.sk); if(!cur) hmb.sk = '';
    const it = (k, t, n) => '<button type="button" role="menuitemradio" aria-checked="' + (hmb.sk === k) + '" class="' + (hmb.sk === k ? 'on' : '') + '" data-hmbf="' + esc(k) + '">' + (k ? '<span class="hmt-kd ' + hcOf(k) + '">' + secI(k) + '</span>' : '') + '<span>' + esc(t) + '</span><em>' + toFa(n) + '</em></button>';
    const fl = K.length > 1 ? '<span class="hmt-fw"><button type="button" class="hmt-fb' + (cur ? ' on' : '') + '" data-hmbf="*" aria-expanded="' + hmb.menu + '" aria-label="فیلتر نوع کار" title="فقط یک نوع کار">' + icon('funnel') + '<span>' + esc(cur ? cur.t : 'همهٔ نوع‌ها') + '</span></button>' + (hmb.menu ? '<div class="hmt-pm" role="menu">' + it('', 'همهٔ نوع‌ها', K.reduce((a, c) => a + c.n, 0)) + K.map(c => it(c.k, c.t, c.n)).join('') + '</div>' : '') + '</span>' : '';
    const nav = v === 'week' && !hmbMob() ? '<span class="hmt-wn">' + hmbNv(-1) + hmbNv(1) + '</span>' : '';
    const sg = (k, t, ic) => '<button type="button" class="' + (v === k ? 'on' : '') + '" data-hmbv="' + k + '" aria-pressed="' + (v === k) + '" aria-label="' + t + '">' + icon(ic) + '<span>' + t + '</span></button>';
    return fl + nav + '<span class="hmt-sg" role="group" aria-label="نما">' + sg('board', 'تخته', 'kanban') + sg('week', 'هفته', 'calendar-blank') + '</span>'; }
  function hmbHtml(){
    hmbGo = []; const O = hmbLanes(), mob = hmbMob(), v = hmbView(); if(!tqCtx.tk && !tqGet().length) return hmSkel(4);
    const pills = v === 'board' ? '<div class="hmt-pt" role="group" aria-label="ستون‌ها">' + HMB_C.map(([k, t]) => '<button type="button" class="' + (hmb.col === k ? 'on' : '') + '" data-hmbc="' + k + '" aria-pressed="' + (hmb.col === k) + '">' + t + '<em>' + toFa(O[k].length) + '</em></button>').join('') + '</div>' : '';
    return (mob ? pills : '') + (v === 'week' ? hmbWeek(O) : hmbBoard(O)); }

  /* ---- کارها ---- */
  async function hmbMove(x, to){
    const M = hmbMarks(), from = hmbLane(x, M); if(!x || to === from || to === 'ot') return;
    if(!hmbTask(x)){
      if(to === 'ok'){ shrToast('این مورد با بررسی و تأیید بسته می‌شود'); if(x.go) x.go(); return; }
      to === 'go' ? M.add(x.rk) : M.delete(x.rk); try{ localStorage.setItem(hmbLK(), JSON.stringify(Array.from(M).slice(-200))); }catch(e){} hmtPaint(); return; }
    if(to === 'ok' && !await askConfirm('کار تمام شد؟', 'با «تمام شد» روز پایان ثبت می‌شود و به مسئولان خبر می‌رود.', 'تمام شد')) return;
    x.ln = to; hmtPaint(); try{ await cktSet(cktData(x.id), {go: 'doing', my: 'todo', ok: 'done'}[to], null, {go: 'کار شروع شد', my: 'کار به «نوبت شما» برگشت', ok: 'پایان کار ثبت شد'}[to]); }finally{ delete x.ln; hmbOkMemo = null; tqCtx.I = null; hmtPaint(); homeSoon(); } }
  /* true یعنی کلیک مال تخته بود */
  function hmbClick(e){
    const q = s => e.target.closest(s); let b; const X = k => hmbGo[+b.dataset[k]];
    if(!q('.hmt-fw') && hmb.menu){ hmb.menu = false; hmtPaint(); }
    if((b = q('[data-hmbs]'))){ hmbMove(X('hmbs'), 'go'); return true; }
    if((b = q('[data-hmbp]'))){ const x = X('hmbp'); if(x) cktPct(cktData(x.id)); return true; }
    if((b = q('[data-hmbo]'))){ const x = X('hmbo'); try{ if(x && x.go) x.go(); }catch(err){ console.warn(err); } return true; }
    if((b = q('[data-hmbm]'))){ const k = b.dataset.hmbm; hmb.more.has(k) ? hmb.more.delete(k) : hmb.more.add(k); hmtPaint(); return true; }
    if((b = q('[data-hmbv]'))){ uprefSet('homeView', b.dataset.hmbv); hmb.more.clear(); hmtPaint('up'); return true; }
    if((b = q('[data-hmbf]'))){ const k = b.dataset.hmbf; if(k === '*') hmb.menu = !hmb.menu; else{ hmb.sk = k; hmb.menu = false; } hmtPaint(); return true; }
    if((b = q('[data-hmbc]'))){ hmb.col = b.dataset.hmbc; hmtPaint('up'); return true; }
    if((b = q('[data-hmbn]'))){ hmb.wk = Math.max(0, hmb.wk + +b.dataset.hmbn); hmb.day = 0; hmtPaint('up'); return true; }
    if((b = q('[data-hmbw]'))){ hmb.day = +b.dataset.hmbw; hmtPaint(); return true; }
    if((b = q('.hmt-cz')) && !q('button, a, [data-pav]')){ const m = b.parentElement.querySelector('.hmt-cm'); if(m) m.click(); return true; }
    return false; }
  (function(){
    const H = document.getElementById('homeView'), on = z => H.querySelectorAll('.hmt-co.ov').forEach(x => { if(x !== z) x.classList.remove('ov'); });
    H.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('[data-hmbd]'); if(!c) return; hmb.drag = hmbGo[+c.dataset.hmbd]; c.classList.add('mv'); H.classList.add('hmt-dg'); try{ e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', hmb.drag.rk); }catch(er){} });
    H.addEventListener('dragover', e => { if(!hmb.drag) return; const z = e.target.closest('.hmt-co[data-hmbl]'), ok = z && z.dataset.hmbl !== 'ot'; on(ok ? z : null); if(ok){ e.preventDefault(); z.classList.add('ov'); } });
    H.addEventListener('drop', e => { const z = hmb.drag && e.target.closest('.hmt-co[data-hmbl]'), x = hmb.drag; if(!z) return; e.preventDefault(); on(null); hmb.drag = null; hmbMove(x, z.dataset.hmbl); });
    H.addEventListener('dragend', () => { hmb.drag = null; on(null); H.classList.remove('hmt-dg'); H.querySelectorAll('.hmt-c.mv').forEach(x => x.classList.remove('mv')); });
  })();
