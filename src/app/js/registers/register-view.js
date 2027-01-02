  /* ====== نمایش دفترهای کارگاهی: فهرست گروه‌بندی‌شده ← برگهٔ هر مورد ← فرم ======
     یک نما برای همهٔ دفترها؛ تفاوت‌ها در REG_FLOW (register-flow.js) است. پنجره: #regM، حالت: RG
     RG.g: دستهٔ انتخاب‌شده (act | late | run | end) · RG.vf: فیلتر کارت آمار «نام:مقدار» · RG.open: برگهٔ باز · RG.draft: فرم باز */
  const RG = {k: '', q: '', st: '', x: {}, g: '', vf: '', vt: '', open: '', draft: null, all: false, sc: 0, vz: null};
  const RV_G = {act: 'نیاز به اقدام', late: 'مهلت گذشته', run: 'در جریان', end: 'تمام‌شده'};
  /* نام دسته‌ها و کاشی‌های بالای هر دفتر؛ دفتر می‌تواند نام‌ها و دسته‌های خودش را بدهد (REG_FLOW.g) */
  const rgG = k => REG_FLOW[k].g || RV_G;
  const RV_I = {q: icon('magnifying-glass'), ch: icon('caret-left'), bk: icon('caret-right'), pl: icon('plus'), ok: icon('check'), x: icon('x'), up: icon('warning-circle')};
  const regWhOn = () => !window.modIsOff('wh');
  /* قدم‌هایی که همین کاربر الان می‌تواند بردارد */
  function regNext(k, x){ const R = REGS[k], F = REG_FLOW[k], only = F.nx && F.nx(x.o); return (R.next[x.o.st] || []).filter(s => (!only || only.indexOf(s) !== -1) && R.may(s) && !(k === 'mrc' && regWhOn() && s === 'wh') && !(/^M:/.test(x.id) && !(x.o.st === 'down' && s === 'done'))); }
  const regIr = (k, x) => k === 'itp' && qcCanInsp() && !window.modIsOff('qc') ? qcItpIr(x) : null;
  const regWh = (k, x) => k === 'mrc' && regWhOn() && whMgr() && mrcReady(x, wh.moves);
  /* هر ردیف یک بار سنجیده می‌شود: دسته، روز گذشته از مهلت و کارهای ممکن */
  function regEval(k, x){ const F = REG_FLOW[k], o = x.o, nx = regNext(k, x), ir = regIr(k, x), wb = regWh(k, x), due = F.due(o), late = due ? rgLate(due) : null;
    const end = F.end.indexOf(o.st) !== -1 || (F.end2 && F.end2(o)) || (k === 'mrc' && o.st === 'acc' && !regWhOn()), can = nx.length || ir || wb;
    return {x, o, nx, ir, wb, due, late, g: end ? 'end' : F.flat ? 'run' : (F.act.indexOf(o.st) !== -1 && can) || (F.need && F.need(o)) || (late > 0 && can) ? 'act' : 'run'}; }
  /* برچسب فاصله تا مهلت */
  function rgDue(d, t){ const n = rgLate(d); if(n == null) return ''; const c = n > 0 ? 'bad' : n > -4 ? 'warn' : ''; return '<span class="rv-due ' + c + '" title="' + esc((t || 'مهلت') + ': ' + toFa(d)) + '">' + (n > 0 ? toFa(n) + ' روز گذشته' : n === 0 ? 'امروز' : n === -1 ? 'فردا' : n > -15 ? toFa(-n) + ' روز مانده' : esc(toFa(d))) + '</span>'; }
  const rgSt1 = (k, s) => REGS[k].st.find(y => y[0] === s) || REGS[k].st[0];
  const rgPill = (k, s) => { const S = rgSt1(k, s); return '<span class="rg-st ' + S[2] + '">' + S[1] + '</span>'; };
  const rgHold = (F, o) => { const h = F.hold[o.st]; return typeof h === 'function' ? h(o) : h; };
  const rgTitle = (k, o) => { const F = REG_FLOW[k]; return String((F.ti && F.ti(o)) || o.item || o.desc || REGS[k].t); };
  const rgNo = o => !(o.code || o.no) ? '' : '<span class="rg-no"' + (o.code ? ' dir="ltr"' : '') + '>' + esc(o.code || toFa(o.no || '')) + '</span>';
  function rgTile(k, o, lg){ const t = REG_FLOW[k].tile && REG_FLOW[k].tile(o); return t ? '<span class="' + (/^<svg/.test(t.t) ? 'ict ' : 'rv-tl ') + t.c + (lg ? ' lg xl' : '') + '" title="' + esc(t.a || '') + '">' + (/^<svg/.test(t.t) ? t.t : '<b>' + t.t + '</b>') + '</span>'
    : o.ph && !lg ? '<span class="rv-tl img"><img data-fximg="' + esc(o.ph) + '" alt=""></span>' : '<span class="ict ' + rgSt1(k, o.st)[2] + (lg ? ' xl' : '') + '">' + secI(k) + '</span>'; }
  /* دکمهٔ کار: مهم‌ترین اول و پررنگ؛ رد و خراب‌شدن کم‌رنگ */
  function rgActs(k, E, max){ const F = REG_FLOW[k], L = [], id = esc(E.x.id);
    if(E.ir) L.push('<button type="button" class="mini go" data-rgir="' + esc(E.ir.no) + '">انجام بازرسی</button>');
    else { const rk = s => ({ok: 0, bad: 2})[rgSt1(k, s)[2]] == null ? 1 : ({ok: 0, bad: 2})[rgSt1(k, s)[2]], svc = k === 'mnt' && E.due && !/^M:/.test(E.x.id) && REGS[k].canNew();
      /* سرویسِ سررسیدشده: کار بعدی ثبت سرویس تازهٔ همان دستگاه است */
      if(svc) L.push('<button type="button" class="mini go" data-rgcopy="' + id + '">ثبت سرویس</button>');
      E.nx.slice().sort((a, b) => rk(a) - rk(b)).forEach((s, i) => L.push('<button type="button" class="mini' + (rk(s) === 2 ? ' bad' : i || svc || F.qa === 0 ? '' : ' go') + '" data-rgmv="' + id + '|' + s + '">' + esc(F.go[s] || rgSt1(k, s)[1]) + '</button>')); }
    if(E.wb) L.unshift('<button type="button" class="mini go" data-rgwh="' + id + '">رسید انبار</button>');
    return max == null ? L : L.slice(0, max); }
  function rgRow(k, E){ const {x, o} = E, F = REG_FLOW[k], w0 = E.g === 'end' ? '' : REGS[k].warn(o), w = E.late > 0 && /مهلت|گذشته/.test(w0) ? '' : w0, A = (E.g === 'act' ? rgActs(k, E, F.qa == null ? 2 : F.qa) : []).concat(F.qx ? F.qx(E) : []), h = E.g === 'run' && rgHold(F, o);
    return '<div class="rg-it ' + E.g + (E.late > 0 ? ' late' : '') + '" data-id="' + esc(x.id) + '"><button type="button" class="rg-row" data-rgop="' + esc(x.id) + '">' + rgTile(k, o) + '<span class="rg-tx"><b>' + esc(rgTitle(k, o)) + '</b><small>' + F.meta(o).filter(Boolean).map(esc).join(' · ') + '</small>'
      + (w ? '<em class="rg-w">' + esc(w) + '</em>' : h ? '<em class="rg-w q">منتظر: ' + esc(h) + '</em>' : '') + '</span><span class="rv-sd">' + (E.due && E.g !== 'end' ? rgDue(E.due, F.dueT) : '') + (F.flat ? rgNo(o) : rgPill(k, o.st)) + '</span></button>' + (A.length ? '<div class="rv-qa">' + A.join('') + '</div>' : '') + '</div>'; }
  /* فیلترهای کشویی هر دفتر از روی فیلدهای خودش: پیمانکار، طبقه، رشته، دسته و ثبت‌کننده */
  const rgDt = k => REGS[k].f.find(f => f.type === 'date' && !f.late);
  const rgX = (k, all) => fltMore('reg-' + k, RG.x, all, REGS[k].f.filter(f => /^(floor|ctr|disc|person)$/.test(f.type) || (f.type === 'sel' && /^(cat|tp|grp|cause|stg)$/.test(f.k))).map(f => [f.k, f.t.replace(/\s*[(（/].*$/, ''), E => E.o[f.k], f.type === 'floor' ? rgF : null]).concat([['by', 'ثبت‌کننده', E => E.o.by]], rgDt(k) ? [['d', rgDt(k).t, E => E.o[rgDt(k).k], null, 't']] : []), regPaint,
    {sort: [['w', 'فوریت', E => E.g === 'act' ? 1e4 + (REGS[k].sort ? 0 : E.late || -999) : E.g === 'run' ? 5e3 + Math.max(0, E.late || 0) : 0, 'desc', 'w']].concat(rgDt(k) ? [['d', rgDt(k).t, E => normDate(E.o[rgDt(k).k])]] : [], [['due', 'مهلت', E => E.due, 'asc', 'u'], ['no', 'شماره', E => +toEn(E.o.no || '') || '', 'desc', 'n']])});
  const rgHit = E => { const F = REG_FLOW[RG.k], i = RG.vf.indexOf(':'), vk = RG.vf.slice(0, i), vv = RG.vf.slice(i + 1), q = RG.q.toLowerCase();
    return (!RG.st || E.o.st === RG.st) && (!RG.g || (RG.g === 'late' ? E.late > 0 && E.g !== 'end' : E.g === RG.g)) && (!RG.vf || (vk === 'st' ? E.o.st : F.vf[vk](E.o)) === vv) && (!q || (JSON.stringify(E.o) + ' ' + toFa(E.o.no || '')).toLowerCase().indexOf(q) !== -1); };
  function rgListHtml(k){
    const R = REGS[k], F = REG_FLOW[k], all = regList(k).map(x => regEval(k, x)), X = rgX(k, all.filter(rgHit)), L = X.rows, n = g => g === 'late' ? all.filter(E => E.late > 0 && E.g !== 'end').length : all.filter(E => E.g === g).length;
    const V = F.viz && all.length ? F.viz(all.map(E => E.o)) : null, fil = RG.st || X.any || RG.g || RG.vf || RG.q;
    const chip = (a, on, t, c, cl) => '<button type="button" class="' + (on ? 'on ' : '') + (cl || '') + '" ' + a + '>' + t + (c == null ? '' : ' <em>' + toFa(c) + '</em>') + '</button>';
    const TB = F.flat || !all.length ? [] : [['', 'همه', all.length]].concat(Object.keys(rgG(k)).map(g => [g, rgG(k)[g], n(g), g === 'late' ? 'bad' : g === 'act' ? 'warn' : '']).filter(t => t[2] || RG.g === t[0]));
    const viz = V ? '<details class="rv-v"' + (RG.vz == null ? (window.matchMedia('(min-width:900px)').matches ? ' open' : '') : RG.vz ? ' open' : '') + '><summary><b>' + esc(V.t) + '</b><small>' + V.s + '</small></summary><div class="rv-vb">' + V.h + '</div></details>' : '';
    const bar = '<div class="rg-tools"><label class="la-q"><input type="search" data-rgq placeholder="جست‌وجو در عنوان، شماره، پیمانکار…" value="' + esc(RG.q) + '"></label>' + X.html
      + (all.length ? '<button type="button" class="mini" data-rgxl>اکسل</button>' : '') + (R.tools ? R.tools() : '') + (R.canNew() ? '<button type="button" class="mini go rv-nw" data-rgnew>+ ثبت</button>' : '') + '</div>'
      + (F.flat ? '' : '<div class="rg-chips">' + chip('data-rgst=""', !RG.st, 'همه', all.length) + R.st.map(([s, t, c]) => chip('data-rgst="' + s + '"', RG.st === s, t, all.filter(E => E.o.st === s && X.hit(E)).length, c)).join('')  + '</div>')
      + (RG.vf ? '<div class="rv-on"><button type="button" data-rgclr="1">' + esc(RG.vt) + RV_I.x + '</button></div>' : '');
    const grp = (g, A) => { if(!A.length) return ''; const cut = g === 'end' && !fil && !RG.all && A.length > 5 ? A.slice(0, 4) : A; return '<section class="rv-g ' + g + '">' + (F.flat || RG.g === g ? '' : '<h4>' + (rgG(k)[g] || RV_G[g]) + ' <em>' + toFa(A.length) + '</em></h4>') + '<div class="rg-list">' + cut.map(E => rgRow(k, E)).join('') + '</div>' + (cut.length < A.length ? '<button type="button" class="rv-more" data-rgall="1">' + toFa(A.length - cut.length) + ' مورد دیگر</button>' : '') + '</section>'; };
    const bad = (R.bad ? R.bad() : fxBad.has(R.kind)) ? '<div class="rv-al nt">' + RV_I.up + '<span>' + (all.length ? 'همهٔ اطلاعات از سرور نرسید.' : 'اطلاعات این بخش از سرور نرسید؛ اینترنت را بررسی کنید.') + '</span><button type="button" class="mini" data-rgretry="1">تلاش دوباره</button></div>' : ''; if(bad && !all.length) return bad;
    return bad + '<div class="sec-2' + (viz ? '' : ' one') + '">' + (viz ? '<aside>' + viz + '</aside>' : '') + '<div class="sec-m">' + secTabs(TB, 'rgg', RG.g) + '<div class="sec-bx"' + (TB.length > 1 ? ' data-ftb="1"' : '') + '>' + (R.top ? R.top() : '') + (all.length ? bar : '')
      + (L.length ? X.st.g !== 'none' ? X.wrap(L, A => '<div class="rg-list">' + A.map(E => rgRow(k, E)).join('') + '</div>') : ['act', 'run', 'end'].map(g => grp(g, L.filter(E => E.g === g))).join('')
        : '<div class="rv-e"><span class="ict xl">' + secI(k) + '</span><b>' + (all.length ? 'با این فیلتر چیزی پیدا نشد' : R.emptyT || 'هنوز چیزی ثبت نشده') + '</b><p>' + esc(all.length ? 'فیلتر یا جست‌وجو را بردارید تا همهٔ ' + toFa(all.length) + ' مورد را ببینید.' : R.empty || R.sub) + '</p>' + (all.length ? '<button type="button" class="mini" data-rgclr="1">نمایش همه</button>' : '<div class="rv-ea">' + (R.canNew() ? '<button type="button" class="mini go" data-rgnew>+ ثبت اولین مورد</button>' : '') + (R.tools ? R.tools() : '') + '</div>') + '</div>') + '</div></div></div>'; }

  /* ====== برگهٔ یک مورد: قدم‌ها، کار بعدی، مشخصات خواندنی و سابقه ====== */
  function regVal(k, F, o){ const v = o[F.k], M = REG_FLOW[k].money || [], five = (REG_FLOW[k].five || {})[F.k]; if(F.type === 'floor') return rgF(v); if(F.type === 'unit') return v ? spUnitLb(v) : ''; if(F.type === 'bool') return v ? 'بله' : ''; if(F.type === 'date' || F.type === 'time') return toFa(v || ''); if(F.fmt) return v === '' || v == null ? '' : F.fmt(v);
    if(five && v) return toFa(v) + ' از ۵ (' + (RG_5[five][rgNum(v) - 1] || '') + ')'; if(M.indexOf(F.k) !== -1) return moneyNum(v) ? fmtMoney(moneyNum(v)) + ' تومان' : ''; return F.type === 'num' ? toFa(v == null ? '' : v) : String(v == null ? '' : v); }
  function rgSteps(k, o){ const P = REG_FLOW[k].path, T = REG_FLOW[k].pathT || {}; if(!P) return ''; const at = P.indexOf(o.st), done = (o.log || []).map(l => l.st), off = at === -1, last = off ? Math.max(0, ...P.map((s, i) => done.indexOf(s) !== -1 ? i : 0)) : at, L = off ? P.slice(0, last + 1).concat(o.st) : P;
    return '<ol class="rv-ps">' + L.map((s, i) => { const S = rgSt1(k, s), l = (o.log || []).slice().reverse().find(y => y.st === s), cur = s === o.st, fin = i < L.indexOf(o.st) || (cur && REG_FLOW[k].end.indexOf(s) !== -1); return '<li class="' + (cur ? 'cur ' + S[2] : '') + (fin ? ' done' : '') + '"><i>' + (cur && S[2] === 'bad' ? RV_I.x : fin ? RV_I.ok : toFa(i + 1)) + '</i><b>' + (T[s] ? T[s][0] : S[1]) + '</b><small>' + (T[s] ? esc(toFa(o[T[s][1]] || '')) : l && (fin || cur) ? esc(toFa(l.d || '')) : '') + '</small></li>'; }).join('') + '</ol>'; }
  function regDetail(k, x){
    const R = REGS[k], F = REG_FLOW[k], o = x.o, E = regEval(k, x), A = rgActs(k, E), w = R.warn(o), hold = E.g !== 'end' && rgHold(F, o), mine = o.by === fxMe() || isAdminUser() || !!(R.edBy && R.edBy()), ids = regList(k).filter(y => rgHit(regEval(k, y))).map(y => y.id), at = ids.indexOf(x.id);
    const rows = R.f.filter(f => ['checks', 'photo', 'sign', 'docs'].indexOf(f.type) === -1 && !f.x).map(f => [f, k === 'cc' && (f.k === 'com' || f.k === 'act') ? (ccVal(o)[f.k] ? fmtMoney(ccVal(o)[f.k]) + ' تومان' : '') : regVal(k, f, o)]).filter(([f, v]) => v && v !== rgTitle(k, o)), big = rows.filter(([f]) => f.type === 'area'), sm = rows.filter(([f]) => f.type !== 'area');
    const card = (t, h, c) => h ? '<section class="rv-c ' + (c || '') + '">' + (t ? '<h5>' + t + '</h5>' : '') + h + '</section>' : '';
    const chk = R.f.filter(f => f.type === 'checks').map(f => { const L = f.opts(o), C = o[f.k] || {}, n = L.filter(c => C[c]).length; return card(esc(f.t) + ' <em class="' + (n === L.length ? 'ok' : '') + '">' + toFa(n) + ' از ' + toFa(L.length) + '</em>', L.length ? '<ul class="rv-ck">' + L.map(c => '<li class="' + (C[c] ? 'on' : '') + '"><i>' + (C[c] ? RV_I.ok : '') + '</i>' + esc(c) + '</li>').join('') + '</ul>' : ''); }).join('');
    const pic = R.f.filter(f => (f.type === 'photo' || f.type === 'sign') && o[f.k]).map(f => '<button type="button" class="rv-pic ' + f.type + '" data-rgpic="' + esc(f.k) + '"><img data-fximg="' + esc(o[f.k]) + '" alt=""><span>' + esc(f.t) + '</span></button>').join('') + (o.old || []).map((v, i) => v.ph ? '<button type="button" class="rv-pic" data-rgold="' + i + '"><img data-fximg="' + esc(v.ph) + '" alt=""><span>ویرایش ' + esc(toFa(v.rev || 0)) + '</span></button>' : '').join('');
    const ed = !R.ro && mine && (R.edAny || o.st === R.st[0][0]), ext = k === 'ptw' && o.st === 'ok' && regCanHse(), lk = F.links ? F.links(x) : '';
    return '<div class="rv-pg"><div class="rv-nv"><button type="button" class="rv-bk" data-rgback="1">' + RV_I.bk + '<span>همهٔ موارد</span></button>' + (ids.length > 1 && at !== -1 ? '<span class="rv-pn"><small>' + toFa(at + 1) + ' از ' + toFa(ids.length) + '</small><button type="button" data-rgop="' + esc(ids[at - 1] || '') + '"' + (at ? '' : ' disabled') + ' aria-label="مورد قبلی">' + RV_I.bk + '</button><button type="button" data-rgop="' + esc(ids[at + 1] || '') + '"' + (at < ids.length - 1 ? '' : ' disabled') + ' aria-label="مورد بعدی">' + RV_I.ch + '</button></span>' : '') + '</div>'
      + '<div class="rv-2"><div class="rv-l"><section class="rv-c hd"><div class="rv-h">' + rgTile(k, o, 1) + '<div><h3>' + esc(rgTitle(k, o)) + '</h3><small>' + rgNo(o) + F.meta(o).filter(Boolean).map(esc).join(' · ') + '</small></div><div class="rv-hs">' + (F.flat ? '' : rgPill(k, o.st)) + (E.due && E.g !== 'end' ? rgDue(E.due, F.dueT) : '') + '</div></div>' + rgSteps(k, o)
        + (w && E.g !== 'end' ? '<p class="rv-al">' + RV_I.up + esc(w) + '</p>' : '') + (A.length || ext || lk ? '<div class="rg-acts">' + A.join('') + lk + (ext ? '<button type="button" class="mini" data-rgext="' + esc(x.id) + '">تمدید</button>' : '') + '</div>' : hold ? '<p class="rv-hd">منتظر: ' + esc(hold) + '</p>' : '') + '</section>'
      + (!F.body ? '' : F.bodyT ? card(esc(F.bodyT), F.body(o)) : F.body(o, x)) + big.map(([f, v]) => card(esc(f.t), '<p class="rv-tx">' + esc(v) + '</p>', f.k === 'ans' ? 'ans' : '')).join('') + chk
      + card('مشخصات', sm.length ? '<dl class="rv-dl">' + sm.map(([f, v]) => '<div><dt>' + esc(f.t) + '</dt><dd>' + (f.type === 'ctr' ? '<bdi>' + esc(v) + '</bdi>' : esc(v)) + '</dd></div>').join('') + '</dl>' : '') + R.f.filter(f => f.type === 'docs').map(f => card(esc(f.t), trnDocsHtml(o[f.k] || [], true), 'rg-docs')).join('') + '</div>'
      + '<aside class="rv-r">' + card('پیوست‌ها', pic ? '<div class="rv-pics">' + pic + '</div>' : '')
      + card('سابقه', !(o.log || []).length ? '' : '<ol class="rv-log">' + o.log.slice().reverse().map(l => '<li>' + avatarHtml(l.by || '', 'sm', true) + '<div><b>' + esc(l.t || rgSt1(k, l.st)[1]) + '</b><small>' + esc([l.by, toFa(l.d || '')].filter(Boolean).join(' · ')) + '</small>' + (l.n ? '<p>' + esc(l.n) + '</p>' : '') + '</div></li>').join('') + '</ol>')
      + '<div class="rv-fx">' + (ed ? '<button type="button" class="mini" data-rged="' + esc(x.id) + '">' + (F.edit || 'ویرایش') + '</button>' : '') + (R.canNew() && F.copy !== false && !R.ro ? '<button type="button" class="mini" data-rgcopy="' + esc(x.id) + '">' + (F.copyT || 'ثبت مشابه') + '</button>' : '') + '<button type="button" class="mini" data-rgpdf="' + esc(x.id) + '">چاپ / PDF</button>' + (mine && !F.flat && (R.delAny || (o.st === R.st[0][0] && (o.log || []).length < 2)) && !/^M:/.test(x.id) ? '<button type="button" class="mini bad" data-rgdel="' + esc(x.id) + '">حذف</button>' : '') + '</div></aside></div></div>'; }

  /* ====== فرم یکتا (frm): مرحلهٔ یک خانه‌های اصلی، بعد جزئیات، چک‌لیست، نتیجه (فقط ویرایش) و پیوست ====== */
  function regForm(k, o){ const R = REGS[k], F = REG_FLOW[k], fil = f => f.type === 'photo' || f.type === 'sign', L = R.f.filter(f => !f.ro && (!f.late || o.__id)), G = (t, l) => ({t, l});
    const M = F.main.map(x => L.find(y => y.k === x)).filter(f => f && (f.top || !fil(f)) && f.type !== 'checks'), X = L.filter(f => M.indexOf(f) === -1 && !fil(f) && f.type !== 'checks'), nt = X.filter(f => f.k === 'note' && !f.late), A = G('اطلاعات اصلی', M), B = G('جزئیات', X.filter(f => !f.late && nt.indexOf(f) === -1)), C = L.filter(f => f.type === 'checks').map(f => G(f.t, [f]));
    const D = G('نتیجه', L.filter(f => f.late && f.type !== 'checks')), P = L.filter(f => fil(f) && !f.late && !f.top), E = G(P.some(f => f.type === 'sign') ? 'توضیح و امضا' : 'توضیح و پیوست', nt.concat(P));
    /* مرحلهٔ یک‌خانه‌ای جدا نمی‌ماند */
    if(E.l.length === 1 && !P.length){ (B.l.length ? B : A).l.push(E.l.pop()); } if(B.l.length && B.l.length < 3) A.l.push(...B.l.splice(0)); else if(A.l.length < 3 && B.l.length) A.l.push(...B.l.splice(0));
    const S = [A, B, ...C, D, E].filter(g => g.l.length), no = o.__id ? o.code || toFa(o.no || '') : '';
    return frmHtml({cls: 'rg-form', key: 'reg-' + k, of: o, no, title: (o.__id ? 'ویرایش ' : 'ثبت ') + F.one, steps: S.map(g => ({t: esc(g.t), h: '<div class="frm-g">' + g.l.map(f => regFieldHtml(f, o)).join('') + '</div>'})),
      foot: '<button type="button" class="frm-cx" data-rgcancel="1">انصراف</button><button type="button" class="go" data-rgsave>' + (o.__id ? 'ذخیرهٔ تغییرات' : 'ثبت') + '</button>'}); }

  function regPaint(){
    const m = document.getElementById('regM'); if(!m) return; const k = RG.k, B = m.querySelector('.fx-bd'), x = RG.open && !RG.draft ? regList(k).find(y => y.id === RG.open) : null, inn = !!(x || RG.draft), was = m.classList.contains('rg-in');
    if(inn && !was) RG.sc = B.scrollTop; m.classList.toggle('rg-in', inn);
    uiView(B, RG.draft ? regForm(k, RG.draft) : x ? regDetail(k, x) : rgListHtml(k));
    if(k === 'dly') rgWeather(m, B, inn);
    if(inn !== was) B.scrollTop = inn ? 0 : RG.sc;
    /* فهرست ← برگه ← فرم؛ هر قدم رو به داخل یا بیرون */
    { const d = RG.draft ? 2 : x ? 1 : 0, w = m.__dp || 0, id = d === 1 ? RG.open : ''; if(d !== w) moIn(B, d > w ? 'to' : 'back'); else if(id !== (m.__id || '')) moIn(B, 'up'); m.__dp = d; m.__id = id; }
    fxImgFill(B); regPads(B);
    if(inn) window.navStep('reg', () => { const n = document.getElementById('regM'); return !!n && n.classList.contains('rg-in'); }, rgUp);
  }
  /* یک قدم بیرون: فرم ← برگه ← فهرست */
  const RG_CP = new WeakSet();   // فرم‌هایی که از روی ثبت دیگری پر شده‌اند: پیش‌نویس قدیمی رویشان نمی‌نشیند
  function rgUp(){ if(RG.draft){ RG.draft = null; } else RG.open = ''; regPaint(); }
  /* هوا در دفتر تأخیرها، زیر فهرست؛ یک بار ساخته می‌شود و با تازه شدن فهرست از نو بار نمی‌شود */
  function rgWeather(m, B, inn){ if(!RG.wxEl || RG.wxEl.__m !== m){ const d = RG.wxEl = document.createElement('div'); d.className = 'rg-wx'; d.dataset.uikeep = '1'; d.__m = m; d.innerHTML = '<div class="fx-wait">در حال دریافت هوا…</div>'; if(window.wxOpen) window.wxOpen('wk', d); }
    RG.wxEl.hidden = inn; if(B.lastChild !== RG.wxEl) B.appendChild(RG.wxEl); }

  async function regOpen(k){
    const R = REGS[k]; if(!R) return; Object.assign(RG, {k, q: '', st: '', x: {}, g: '', vf: '', open: '', draft: null, all: false, sc: 0, vz: null, wxEl: null});
    const m = fxModal('regM', R.t, esc(R.sub), '<div class="fx-wait">در حال دریافت…</div>', true); m.classList.add('rv-m', 'rg-' + k);
    if(R.f.some(f => f.type === 'prc')) try{ await prcLoad(); dlFill('rgPrList', []); document.getElementById('rgPrList').innerHTML = (prcState.list || []).filter(r => r.items.some(prIsOpen)).map(r => '<option value="' + esc(r.code) + '">' + esc((r.items || []).map(i => i.d || '').filter(Boolean).slice(0, 3).join('، ')) + '</option>').join(''); }catch(e){}
    await regLoad(k, true); if(R.open) try{ await R.open(); }catch(e){}
    m.addEventListener('click', regClick); m.addEventListener('toggle', e => { if(e.target.matches('.rv-v')) RG.vz = e.target.open; }, true);
    /* فقط چیزی که خود کاربر نوشته یا انتخاب کرده «ثبت‌نشده» است، نه آنچه فرم از پیش پر کرده */
    ['input', 'change'].forEach(ev => m.addEventListener(ev, e => { if(RG.draft && e.target.closest('.rg-form')) RG.dt = RG.draft; }));
    m.addEventListener('change', e => { const s = e.target; if(s.matches('[data-rgck]')){ s.closest('label').classList.toggle('on', s.checked); return; }
      /* پر کردن خانه‌های خالی از روی انتخاب (کالا ← خرید، دستگاه ← کد)؛ آنچه کاربر نوشته عوض نمی‌شود */
      if(RG.draft && R.fill && s.dataset.rgf){ const o = regRead(m, Object.assign({}, RG.draft)), v = R.fill(s.dataset.rgf, o); if(v) Object.keys(v).forEach(f => { const i = m.querySelector('[data-rgf="' + f + '"]'); if(i && v[f] && (!i.value.trim() || i === s || f === 'code')){ i.value = f === 'q' ? toFa(v[f]) : v[f]; rgFive(i); } }); }
      if(RG.draft && s.matches('[data-rgf="type"]')){ regRead(m, RG.draft); regPaint(); } });
    let qt = 0; m.addEventListener('input', e => { if(!e.target.matches('[data-rgq]')) return; clearTimeout(qt); qt = setTimeout(() => { RG.q = e.target.value.trim(); regPaint(); }, 200); });
    regPaint();
  }
  window.regOpen = regOpen;
  /* مستقیم به برگهٔ یک مورد (کارتابل، اعلان، گزارش) */
  window.regGo = async (k, id) => { switchTab('tasks'); try{ window.fxPageWatch(k); }catch(e){} await regOpen(k); RG.open = String(id || ''); regPaint(); };
  /* فرم تازه: تاریخ امروز، فقط اگر آن دفتر چنین خانه‌ای دارد */
  const rgBlank = k => { const o = {}; REGS[k].f.forEach(f => { if(f.k === 'date' || f.k === 'from') o[f.k] = todayShamsi(); }); return REGS[k].blank ? Object.assign(o, REGS[k].blank()) : o; };
  const rgFive = i => { const f = i.closest('.rg-five'); if(f) f.querySelectorAll('[data-rg5]').forEach(b => b.classList.toggle('on', b.dataset.rg5 === i.value)); };

  async function regClick(e){
    const t = e.target, m = document.getElementById('regM'), k = RG.k, on = a => t.closest('[data-' + a + ']'), item = id => regList(k).find(y => y.id === id); if(!m) return;
    if(REGS[k].click && REGS[k].click(t)) return;
    const rt = on('rgretry'); if(rt){ rt.disabled = true; await regLoad(k, true); regPaint(); return; }
    const g = on('rgg'); if(g){ RG.g = g.dataset.rgg; RG.vf = ''; regPaint(); return; }
    const vf = on('rgvf'); if(vf){ const same = RG.vf === vf.dataset.rgvf; RG.vf = same ? '' : vf.dataset.rgvf; RG.vt = vf.dataset.rgvt || ''; RG.g = ''; regPaint(); return; }
    if(on('rgclr')){ Object.assign(RG, {g: '', vf: '', st: '', x: {}, q: ''}); const q = m.querySelector('[data-rgq]'); if(q) q.value = ''; regPaint(); return; }
    if(on('rgall')){ RG.all = true; regPaint(); return; }
    const st = on('rgst'); if(st){ RG.st = st.dataset.rgst; regPaint(); return; }
    if(on('rgback')){ rgUp(); return; } if(on('rgxl')){ regXls(k); return; }
    if(on('rgnew')){ RG.draft = rgBlank(k); if(k === 'dly'){ try{ Object.assign(RG.draft, wxDraft(await wxGet())); }catch(e2){} } regPaint(); return; }
    if(on('rgcancel')){ if(RG.dt === RG.draft && !(await askConfirm('ثبت نشده است', 'آنچه نوشته‌اید ذخیره نشده. از فرم بیرون می‌روید؟', 'بیرون رفتن'))) return; rgUp(); return; }
    const sv = on('rgsave'); if(sv){ sv.disabled = true; try{ await regSave(m); }finally{ sv.disabled = false; } return; }
    const f5 = on('rg5'); if(f5){ const i = f5.closest('.rg-five').querySelector('input[type=hidden]'); i.value = f5.dataset.rg5; rgFive(i); i.dispatchEvent(new Event('change', {bubbles: true})); const sc = m.querySelector('.rv-sc'); if(sc && k === 'rsk') sc.outerHTML = rgScoreHtml(regRead(m, Object.assign({}, RG.draft))); return; }
    const dq = on('rgdq'); if(dq){ const i = dq.closest('.rg-f').querySelector('input'); i.value = toFa(faAddDays(todayShamsi(), +dq.dataset.rgdq)); i.dispatchEvent(new Event('change', {bubbles: true})); return; }
    const ph = on('rgph'); if(ph){ regRead(m, RG.draft); const f = await fxPick('image/*'); if(!f) return; ph.textContent = 'در حال بارگذاری…'; try{ RG.draft[ph.dataset.rgph] = await uploadS3Any(f, null, 'reg'); RG.dt = RG.draft; }catch(er){ showDialog('err', 'عکس بارگذاری نشد', friendlyErr(er)); } regPaint(); return; }
    const sc = on('rgsgc'); if(sc){ const cv = m.querySelector('canvas[data-rgsg="' + sc.dataset.rgsgc + '"]'); if(cv){ cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); cv.__ink = 0; } return; }
    const nn = on('rgnoo'); if(nn){ const x = regList(k).find(y => y.o.no === nn.dataset.rgnoo); if(x){ RG.open = x.id; regPaint(); } return; }
    const op = on('rgop'); if(op){ if(op.dataset.rgop){ RG.open = op.dataset.rgop; regPaint(); m.querySelector('.fx-bd').scrollTop = 0; } return; }
    const mv = on('rgmv'); if(mv){ const i = mv.dataset.rgmv.lastIndexOf('|'); mv.disabled = true; try{ await regMove(mv.dataset.rgmv.slice(0, i), mv.dataset.rgmv.slice(i + 1)); }finally{ mv.disabled = false; } return; }
    const ex = on('rgext'); if(ex){ await regExtend(ex.dataset.rgext); return; }
    const ed = on('rged'); if(ed){ const x = item(ed.dataset.rged); if(x){ RG.draft = Object.assign({__id: x.id}, x.o); regPaint(); m.querySelector('.fx-bd').scrollTop = 0; } return; }
    const cp = on('rgcopy'); if(cp){ const x = item(cp.dataset.rgcopy); if(x){ const o = {}, no = REG_FLOW[k].noCopy || []; REGS[k].f.forEach(f => { if(no.indexOf(f.k) === -1 && f.type !== 'sign' && x.o[f.k] != null) o[f.k] = f.type === 'date' ? '' : x.o[f.k]; }); RG.draft = Object.assign(rgBlank(k), o); RG_CP.add(RG.draft); REGS[k].f.forEach(f => { if((f.k === 'date' || f.k === 'from') && !o[f.k]) RG.draft[f.k] = todayShamsi(); }); RG.open = ''; regPaint(); m.querySelector('.fx-bd').scrollTop = 0; } return; }
    const dl = on('rgdel'); if(dl){ const x = item(dl.dataset.rgdel); if(!x || !(await askConfirm('حذف ' + REG_FLOW[k].one, '«' + rgTitle(k, x.o) + '» برای همیشه حذف شود؟', 'حذف'))) return; try{ await fxPut(REGS[k].kind, x.id, null); RG.open = ''; regPaint(); shrToast('حذف شد'); }catch(er){ showDialog('err', 'حذف نشد', friendlyErr(er)); } return; }
    const pd = on('rgpdf'); if(pd){ regPdf(pd.dataset.rgpdf); return; }
    const pc = on('rgpic') || on('rgold'); if(pc){ const x = item(RG.open), l = x && (pc.dataset.rgpic ? x.o[pc.dataset.rgpic] : (x.o.old[+pc.dataset.rgold] || {}).ph); if(l) fvOpen(attachList(l), 0, rgTitle(k, x.o)); return; }
    const qi = on('rgir'); if(qi){ m.remove(); window.qcGo(qi.dataset.rgir); return; }
    const wb = on('rgwh'); if(wb){ const x = item(wb.dataset.rgwh); if(!x) return; m.remove();
      try{ await whReceive('mr|' + x.id, moneyNum(x.o.q), {date: x.o.date || todayShamsi(), from: x.o.sup || '', note: x.o.bill ? 'بارنامه ' + x.o.bill : ''}); }catch(er){ showDialog('err', 'انبار باز نشد', friendlyErr(er)); } return; }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-regopen]'); if(!b) return; e.preventDefault(); e.stopPropagation(); regOpen(b.dataset.regopen); }, true);
