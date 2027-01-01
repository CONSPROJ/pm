  /* ====== مرکز پرونده‌ها: همان قالب «اسناد» و «گزارش‌ها» ======
     نمای کلی یک صفحهٔ اصلی است (js/ui/hub.js) و هر بخش با سربرگ خودش باز می‌شود (js/ui/page-head.js). دسته‌ها و زبانه‌های هر دسته فقط همین‌جاست؛
     نوار بالا و پنجرهٔ کنار ستون هم از همین می‌خوانند (js/ui/frame.js). */
  const FLH = {D: null};
  /* دسته: {k، t نام، s توضیح، h رنگ، ic نشان، tabs زبانه‌ها}؛ زبانه: [کلید، نام، اجازه] */
  function flhGroups(){
    const ed = can('ctr.contact'), adm = hmtSf(() => isAdminUser(), false), mt = adm || can('db.edit') || ed;
    return [['list', 'طرف‌های پروژه', 'پیمانکاران، مشاوران، کارفرما، مالکان و تأمین‌کنندگان', 'clay', 'buildings', [['list', 'همهٔ طرف‌ها', 1]]],
      ['staff', 'پرسنل و تیم‌ها', 'سمت و تیم هر نفر', 'blue', 'users-three', [['staff', 'پرسنل', 1], ['org', 'ساختار تیم‌ها', adm]]],
      ['fin', 'قراردادها و مالی', 'مبلغ قرارداد، صورت وضعیت و ماندهٔ هر طرف', 'gold', 'wallet', [['fin', 'خلاصهٔ مالی', 1], ['ct', 'فهرست قراردادها', ed]]],
      ['sp', 'فضاها و واحدها', 'طبقات، محل‌ها و کارت واحد', 'teal', 'table', [['sp', 'فضاها و واحدها', hmtSf(() => window.spVisible(), false)]]],
      ['match', 'تطبیق و اصلاح داده‌ها', 'یکی کردن نام‌های تکراری', 'violet', 'arrows-left-right', [['match', 'نام‌ها', mt], ['loc', 'محل‌ها', adm], ['disc', 'رشته‌ها', ed], ['skill', 'تخصص‌ها', ed], ['db', 'پایگاه داده', adm]]],
      ['xl', 'اکسل', 'دانلود و ورود گروهی پرونده‌ها', 'green', 'file-xls', [['xl', 'ورود و خروج اکسل', 1]]]
    ].map(([k, t, s, h, ic, T]) => ({k, t, s, h, ic: icon(ic, '', h), tabs: T.filter(x => x[2])})).filter(g => g.tabs.length); }
  const flhOf = tab => flhGroups().find(g => g.tabs.some(x => x[0] === tab));
  /* جای فعلی برای نوار بالا: دسته و زبانهٔ باز؛ نمای کلی خالی است */
  window.flhAt = () => { const g = ctdState.tab === 'fix' ? flhOf('match') : flhOf(ctdState.tab); return g ? g.k : ''; };
  const flhCount = k => { const D = FLH.D, n = D && {match: D.nNames, loc: D.nLoc, disc: D.nDisc, skill: D.nSk}[k]; return n || 0; };
  function flhGo(tab){ Object.assign(ctdState, {tab: tab || 'ov', ty: '', f: 'all', q: '', lim: 60}); ctcRepaint(); }
  window.flhGo = flhGo;

  /* ---- صفحهٔ اصلی. D: {live پرونده‌ها، cnt شمار کمبودها، staff نام پرسنل، nNames، nLoc، nSk، nDisc تصمیم‌های مانده، ed، adm} ---- */
  function flhHub(D){
    const n = (x, u) => toFa(x) + ' ' + u, all = D.live.length, tab = (k, t, s, e) => Object.assign({at: 'data-cdxtab="' + k + '"', t, s}, e);
    const ICO = {ctr: 'hard-hat', sup: 'truck', cons: 'compass', emp: 'briefcase', own: 'house'}, ty = CTR_TYPES.map(([k, t]) => ({k, t, n: D.live.filter(e => k === 'own' ? e.own : e.ty === k).length})).filter(x => x.n);
    const see = (ok, x) => hmtSf(ok, false) ? [x] : [], tool = (k, ic, t, s, h) => ({at: 'data-phtool="' + k + '"', ic: icon(ic), t, s, h}), ac = (k, ic, t, s) => ({at: 'data-acrun="' + k + '"', ic: icon(ic), t, s, h: 'slate'});
    const due = k => { const c = flhCount(k); return k === 'loc' && D.nLoc == null ? {s: 'در حال بررسی…'} : c ? {s: n(c, 'مورد منتظر تصمیم'), c: 'h', n: c} : {s: 'موردی نمانده', c: 'ok'}; };
    const L = {
      list: () => [tab('list', 'همهٔ طرف‌ها', n(all, 'پرونده'), {ic: icon('buildings')})].concat(ty.map(x => ({at: 'data-phgo="ty:' + x.k + '"', ic: icon(ICO[x.k] || 'buildings'), t: x.t, s: n(x.n, 'پرونده')})),
        D.ed && D.cnt.part ? [{at: 'data-fdkrun="1"', ic: icon('list-checks'), t: 'تکمیل پرونده‌ها', s: n(D.cnt.part, 'پروندهٔ ناقص')}] : [], D.cnt.tel ? [{at: 'data-phgo="f:tel"', ic: icon('phone'), t: 'بی‌شمارهٔ تماس', s: n(D.cnt.tel, 'پرونده')}] : []),
      staff: () => [tab('staff', 'پرسنل پروژه', n(D.staff.length, 'نفر'), {ic: icon('users-three')})].concat(D.adm ? [tab('org', 'ساختار تیم‌ها و سمت‌ها', 'واحدها و سرپرست هر تیم', {ic: icon('tree-structure')})] : [],
        see(() => window.ogCanEdit() || window.ogTeamLead(), tool('chart', 'tree-structure', 'چارت سازمانی', 'جایگاه افراد و گروه‌ها')), D.adm ? [ac('users', 'users', 'حساب کاربران', 'سمت و دسترسی هر نفر'), ac('inv', 'envelope-simple', 'دعوت‌ها و درخواست‌ها', 'افزودن نفر تازه'), ac('rpt', 'clock', 'مسئولان ثبت روزانه', 'گزارش هر روز با کیست')] : []),
      fin: () => [tab('fin', 'خلاصهٔ مالی طرف‌ها', n(D.live.filter(e => e.inf.nc || e.inf.ns).length, 'طرف'), {ic: icon('wallet')})].concat(D.ed ? [tab('ct', 'فهرست قراردادها', n(D.live.reduce((t, e) => t + (e.inf.nc || 0), 0), 'قرارداد'), {ic: icon('file-text')})] : [],
        see(() => window.wsCan('vnd'), tool('vnd', 'star', 'ارزیابی پیمانکاران', 'کیفیت، زمان، ایمنی و همکاری')), [tool('kpi', 'chart-bar', 'عملکرد پیمانکاران', 'حضور، کیفیت و موعد')]),
      sp: () => [tab('sp', 'فضاها و واحدها', 'طبقات، محل‌ها و کارت واحد', {ic: icon('table')})],
      match: g => g.tabs.map(([k, t]) => tab(k, k === 'match' ? 'نام افراد و طرف‌ها' : k === 'loc' ? 'محل‌ها و فضاها' : t, k === 'db' ? 'همهٔ جدول‌ها و ردیف‌ها' : '', Object.assign({ic: icon({match: 'users', loc: 'map-pin', disc: 'shapes', skill: 'wrench', db: 'database'}[k])}, k === 'db' ? {h: 'slate'} : due(k)))),
      xl: () => [{at: 'data-ctdxl="out"', ic: icon('download-simple'), t: 'دانلود همهٔ پرونده‌ها', s: 'تماس، قرارداد و مالی'}].concat(D.ed ? [tab('xl', 'ورود گروهی', 'الگو و پیش‌نمایش تغییرها', {ic: icon('upload-simple')})] : [])};
    const F = hmtSf(() => spFloors(), []) || [], U = F.reduce((t, f) => t + (f.units || []).length, 0);
    const busy = D.live.slice().sort((a, b) => (b.n + b.docs + b.inf.nc * 3) - (a.n + a.docs + a.inf.nc * 3)).slice(0, 3), pc = x => all ? (all - x) / all * 100 : 0, full = (t, x) => ({t, p: pc(x), v: toFa(Math.round(pc(x))) + '٪'});
    const PV = {
      list: () => busy.length ? {t: 'پرکارترین طرف‌ها', h: hupRows(busy.map(e => ({who: e.canon, t: e.canon, s: [ctrTypeLabel(e.ty), e.inf.nc ? n(e.inf.nc, 'قرارداد') : ''].filter(Boolean).join('، '), r: 'پرونده ' + toFa(e.inf.score * 20) + '٪', at: 'data-ctdo="' + esc(e.k) + '" data-ctdn="' + esc(e.canon) + '"'})))} : null,
      staff: hupTeam, fin: hupDebt, sp: () => F.length ? {t: 'طبقه‌های پروژه', m: n(F.length, 'طبقه') + (U ? '، ' + n(U, 'واحد') : ''), h: hupFacts(F.slice(0, 6).map(f => [hubTx(f.label || f.key), (f.units || []).length ? n(f.units.length, 'واحد') : 'بی‌واحد']))} : null,
      match: () => all ? {t: 'پرونده‌ها چقدر کامل‌اند', m: n(all, 'پرونده'), h: hupBars([full('شمارهٔ تماس', D.cnt.tel), full('قرارداد', D.cnt.ct), full('پروندهٔ کامل', D.cnt.part)])} : null};
    const S = {list: [n(all, 'پرونده'), D.cnt.part ? n(D.cnt.part, 'ناقص') : ''].filter(Boolean).join('، '), staff: n(D.staff.length, 'نفر')};
    const G = flhGroups().map(g => { const Q = L[g.k](g), hot = g.k === 'match' ? D.nMatch : 0;
      return {k: g.k, t: g.t, s: hot ? n(hot, 'مورد منتظر تصمیم') : S[g.k] || g.s, hot, h: g.h, ic: g.ic, at: 'data-cdxtab="' + g.tabs[0][0] + '"', L: Q, go: D.ed ? {at: 'data-cdxnew="1"', t: 'پروندهٔ تازه'} : null, pv: () => hupAny(PV[g.k] || (() => null), () => hupIntro(g.t, Q))}; });
    return {t: 'مرکز پرونده‌ها', ph: 'جست‌وجوی نام، تلفن یا بخش', fi: 'پرونده‌ها', G, tools: hmbMob() ? (D.ed ? [['data-cdxnew="1"', 'پروندهٔ تازه', 'plus']] : []) : [['data-ctdxl="out"', 'دانلود اکسل', 'file-xls']], /* گوشی: در کارت «اکسل» هست */ tips: ['هر تغییر در این‌جا، همه‌جای سامانه اعمال می‌شود.', 'نام هر طرف را در جست‌وجو بنویسید و Enter بزنید تا پرونده‌اش پیدا شود.'],
      find: q => { flhGo('list'); ctdState.q = q; ctcRepaint(); }}; }
  /* ---- سربرگ: نمای کلی سربرگ خودش را دارد؛ بخش‌ها همان نوار بقیهٔ بخش‌های میز کار ---- */
  function flhHead(){
    const g = flhOf(ctdState.tab); if(!g) return '';
    const sg = g.tabs.length < 2 ? '' : '<nav class="hub-sg" aria-label="زبانه‌های این بخش">' + g.tabs.map(([k, t]) => { const on = k === ctdState.tab, c = flhCount(k); return '<button type="button" data-cdxtab="' + k + '" class="' + (on ? 'on' : '') + (c ? ' hot' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + t + (c ? ' <b>' + toFa(c) + '</b>' : '') + '</button>'; }).join('') + '</nav>';
    const n = pgNew('ctr');
    return pgHead({h: g.h, ic: g.ic, g: 'مرکز پرونده‌ها', t: g.t, s: g.s, back: ['data-cdxtab="ov"', 'مرکز پرونده‌ها'], star: ['w', 'ctr'], mid: sg, acts: pgIb('data-ctdxl="out"', 'دانلود اکسل', 'file-xls') + (n ? phdGo(n[0], n[1]) : '')}); }
  /* نوار بالای صفحه و قاب با همان بخش یکی شود */
  function flhSync(){ const bar = document.getElementById('wsBar'); if(ws.cur !== 'ctr' || !bar) return; const h = flhHead(); bar.hidden = !h; if(bar.__h !== h){ bar.innerHTML = h; bar.__h = h; bar.__k = 'ctr'; bar.classList.toggle('wmh-on', !!h); } try{ window.frameBuild(); }catch(e){} }
