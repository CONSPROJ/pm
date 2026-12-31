  /* ====== مدیریت سامانه: نمای کلی، بررسی سرور و جست‌وجو ======
     نمای کلی از «چه کاری منتظر من است» شروع می‌شود: هر مورد یک جملهٔ ساده و یک دکمه دارد؛ بعد وضعیت کلی، کارهای پرتکرار
     و رویدادهای اخیر. جست‌وجو علاوه بر ابزارها، آدم‌ها، پروژه‌ها، قانون‌ها و بخش‌ها را هم پیدا می‌کند. چارچوب صفحه: console.js */

  /* به‌روزرسانی‌های پایگاه داده به ترتیب نصب: فایل، نام، فایده، تابعی که اگر باشد یعنی نصب شده */
  const SRV = [
    ['security_phase4.sql و audit_all.sql', 'ثبت همهٔ تغییرها روی سرور', 'هر افزودن، ویرایش و حذف با نام انجام‌دهنده می‌ماند', () => supaFetch('audit_log?select=id&limit=1', {prefer: 'return=representation'})],
    ['audit_v2.sql', 'ثبت ورود، خروج و زمان حضور', 'معلوم می‌شود هر کس کی وارد شده و چقدر در سایت بوده', 'pm_sessions', () => ({p_since: new Date().toISOString()})],
    ['security_docs.sql', 'دسترسی سند به سند', 'صورت وضعیت و قرارداد فقط برای کسی که اجازه دارد فرستاده می‌شود', 'pm_can', () => ({k: 'doc.read', def_lv: [1], def_roles: []})],
    ['access_positions.sql', 'دسترسی بر پایهٔ سمت', 'آنچه در «دسترسی‌ها» تعیین می‌کنید روی سرور هم اجرا می‌شود', 'pm_pos_admin'],
    ['party_access.sql', 'نقش کارفرما، مشاور و پیمانکار', 'هر طرف فقط همان اسنادی را می‌گیرد که برایش تعیین کرده‌اید', 'pm_party_type'],
    ['confidential_docs.sql', 'اسناد محرمانه', 'سند محرمانه برای دیگران اصلاً فرستاده نمی‌شود', 'pm_secret_ok'],
    ['membership.sql', 'درخواست دسترسی', 'هر عضو می‌تواند از داخل سایت دسترسی بخواهد و شما تأیید کنید', '_pm_ask_mine', () => ({v: ''})],
    ['system_owner.sql', 'مدیر اصلی سامانه', 'فقط مدیر اصلی می‌تواند مدیر تعیین کند', 'pm_is_root'],
    ['org_space.sql', 'تیم‌های مستقل', 'هر شرکت در چند پروژه یک تیم واحد دارد (پیش از آن: company_space.sql و co_docs.sql)', 'pm_orgs'],
    ['team_space.sql', 'فضای خصوصی تیم', 'مدارک و کارهای داخلی هر تیم را فقط خودشان می‌بینند', 'pm_team_here'],
    ['system_roles.sql', 'پشتیبان فنی و قفل مرحلهٔ پروژه', 'نقش پشتیبان فنی کار می‌کند و مرحلهٔ پروژه را هر کسی عوض نمی‌کند', 'pm_is_tech'],
    ['project_money.sql', 'پنهان کردن مبلغ پروژه', 'اگر بخواهید، مبلغ پروژه را فقط بخش مالی می‌بیند', 'pm_money_ok', () => ({w: false})]];
  const srvNo = e => /404|PGRST20[125]|does not exist|Could not find/i.test(String((e && (e.status || '')) + ' ' + (e && e.message || e)));
  /* نتیجه تا ده دقیقه نگه داشته می‌شود: {base: ردیف‌های پایه، up: وضعیت هر به‌روزرسانی، miss: نصب‌نشده‌ها} */
  const srvC = {at: 0, v: null, p: null};
  function srvCheck(force){
    if(!force && srvC.v && Date.now() - srvC.at < 600000) return Promise.resolve(srvC.v);
    if(!srvC.p) srvC.p = srvRun().then(v => { srvC.v = v; srvC.at = Date.now(); return v; }).finally(() => { srvC.p = null; });
    return srvC.p;
  }
  async function srvRun(){
    const w = await window.pmWhoami(), me = activeUserName(), same = !!(w && w.name && nameKey(w.name) === nameKey(me));
    const base = !w || !w.v ? [{ok: false, t: 'ورود امن هنوز روی سرور نصب نشده', d: 'تا نصب نشود، سرور نمی‌داند چه کسی وارد شده است.', f: 'security_phase1.sql و بعد security_phase2.sql'}]
      : [same ? {ok: true, t: 'ورود امن کار می‌کند', d: 'سرور شما را «' + w.name + '» می‌شناسد' + (w.admin ? ' (مدیر).' : '.')} : {ok: false, t: 'سرور این ورود را نمی‌شناسد', d: 'یک بار خارج و دوباره وارد شوید، بعد دوباره بررسی کنید.'},
         w.locked ? {ok: true, t: 'داده‌ها قفل است', d: 'بدون ورود چیزی خوانده یا نوشته نمی‌شود؛ پیام خصوصی را فقط فرستنده و گیرنده می‌بینند.'}
           : {ok: false, t: 'داده‌ها هنوز قفل نشده', d: same ? 'اول پشتیبان بگیرید، بعد فایل را نصب کنید.' : 'اول باید ورود امن درست شود.', f: 'security_phase2.sql'}];
    const up = await Promise.all(SRV.map(async ([f, t, d, fn, body]) => { let ok = true;
      try{ await (typeof fn === 'function' ? fn() : supaFetch('rpc/' + fn, {method: 'POST', body: body ? body() : {}})); }catch(e){ ok = srvNo(e) ? false : null; }
      return {ok, t, d, f}; }));
    return {base, up, miss: base.concat(up).filter(x => x.ok === false)};
  }
  function srvHtml(v){
    const row = x => '<div class="srv-r ' + (x.ok === false ? 'no' : x.ok ? 'ok' : '') + '"><i></i><span><b>' + esc(x.t) + '</b><small>' + esc(x.d) + (x.ok === null ? ' (بررسی نشد؛ اینترنت یا سرور پاسخ نداد)' : '') + '</small>' + (x.ok === false && x.f ? '<code dir="auto">' + esc(x.f) + '</code>' : '') + '</span></div>';
    const all = v.base.concat(v.up), ok = all.filter(x => x.ok === true);
    return (v.miss.length ? '<p class="srv-h"><b>' + toFa(v.miss.length) + ' مورد مانده</b> به همین ترتیب نصب کنید. هیچ‌کدام داده‌ای را پاک نمی‌کند.</p>' + v.miss.map(row).join('')
        + '<details class="srv-how"><summary>چطور نصب کنم؟</summary><ol><li>از همین صفحه یک پشتیبان بگیرید.</li><li>وارد Supabase شوید و «SQL Editor» را باز کنید.</li><li>متن فایل را از پوشهٔ برنامه در آن بگذارید و «Run» را بزنید.</li><li>برگردید و «بررسی دوباره» را بزنید تا این‌جا سبز شود.</li></ol></details>'
      : '<p class="srv-h"><b>همه‌چیز نصب است</b></p>')
      + all.filter(x => x.ok === null).map(row).join('')
      + (ok.length ? '<details class="srv-ok"' + (v.miss.length ? '' : ' open') + '><summary>' + toFa(ok.length) + ' مورد درست</summary>' + ok.map(row).join('') + '</details>' : '');
  }
  /* کارت «وضعیت سرور» در صفحهٔ «پشتیبان و امنیت» */
  async function srvPaint(force){ const box = document.getElementById('srvBox'); if(!box) return;
    if(!srvC.v || force) box.innerHTML = '<div class="srv-w">در حال بررسی…</div>';
    try{ const v = await srvCheck(force); const b = document.getElementById('srvBox'); if(b) b.innerHTML = srvHtml(v); }
    catch(e){ box.innerHTML = '<div class="srv-w">بررسی انجام نشد؛ اینترنت را ببینید و دوباره بزنید.</div>'; } }
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-srvre]')) srvPaint(true); });

  /* ---- کارهایی که منتظر مدیر است: [کلید ابزار، شدت، جمله، توضیح، متن دکمه] ---- */
  /* آماده‌سازی: حساب‌هایی که سمت و رمز خودشان را دارند و مشخصات اصلی پروژه */
  function acSetup(){
    const P = (peopleRows || []).filter(p => p && p.name && p.active !== false && !p.pending && !isAdminName(p.name) && !isContractorPerson(p.name)), A = P.filter(p => !String(p.role || roleOf(p.name) || '').trim()), B = P.filter(p => p.must_change);
    const p = pjCur() || {}, F = [['name', 'نام'], ['type', 'کاربری'], ['status', 'مرحله'], ['city', 'شهر'], ['start', 'تاریخ شروع']].filter(([k]) => PJ_F.some(g => g.f.some(f => f.k === k))), miss = F.filter(([k]) => !String(p[k] || '').trim()).map(x => x[1]);
    const sh = (n, all) => all ? 1 - n / all : 1; return {A, B, miss, v: (sh(A.length, P.length) + sh(B.length, P.length) + sh(miss.length, F.length)) / 3}; }
  /* سه حلقهٔ بالای صفحه؛ v از صفر تا یک */
  function acHealth(){
    const S = (window.pmSecState && window.pmSecState()) || {}, ago = S.bk && S.bk.d ? daysSince(S.bk.d) : null, v = srvC.v, all = v ? v.base.concat(v.up) : [], ok = all.filter(x => x.ok).length; let u = {v: 0, A: [], B: [], miss: []}; try{ u = acSetup(); }catch(e){}
    return [{k: 'bk', t: 'پشتیبان', v: !S.bk ? null : ago == null ? 0 : Math.max(.08, 1 - ago * .15), s: !S.bk ? '…' : ago == null ? 'ندارد' : ago ? toFa(ago) + ' روز پیش' : 'امروز', run: 'sec', d: 'هر روز که پشتیبان بگیرید این حلقه پر است'},
      {k: 'sv', t: 'سرور', v: v ? ok / all.length : null, s: v ? toFa(ok) + ' از ' + toFa(all.length) : '…', run: 'sec', at: 'srv', d: 'به‌روزرسانی‌های نصب‌شدهٔ سرور'},
      {k: 'st', t: 'آماده‌سازی', v: u.v, s: toFa(Math.round(u.v * 100)) + '٪', run: u.A.length || u.B.length ? 'users' : 'pj', d: 'سمت و رمز افراد و مشخصات پروژه'}]; }
  function acTodo(){
    const L = [], add = (k, lv, t, d, b, at) => { if(acCan(k)) L.push({k, lv, t, d, b, at: at || ''}); }, S = (window.pmSecState && window.pmSecState()) || {}, tryIt = f => { try{ f(); }catch(e){} };
    tryIt(() => { const n = window.invHubCount(); if(n) add('inv', 'hot', toFa(n) + ' درخواست منتظر شماست', 'حساب تازه، جایگاه در چارت یا فرد پیشنهادی', 'بررسی'); });
    tryIt(() => { const M = window.maintNow(); if(M) add('maint', 'hot', 'سایت برای دیگران بسته است', 'بستن موقت سایت روشن است و کسی جز شما نمی‌تواند چیزی ثبت کند', 'باز کردن سایت'); });
    if(S.bk){ const ago = S.bk.d ? daysSince(S.bk.d) : null;
      if(ago == null) add('sec', 'hot', 'هنوز پشتیبان نگرفته‌اید', 'اگر داده‌ای اشتباهی پاک شود، فقط با پشتیبان برمی‌گردد', 'گرفتن پشتیبان');
      else if(ago > 1) add('sec', ago > 6 ? 'hot' : 'due', 'آخرین پشتیبان ' + toFa(ago) + ' روز پیش است', 'بهتر است هر روز یک پشتیبان بگیرید', 'گرفتن پشتیبان'); }
    if(S.fail) add('log', S.lock || S.fail > 4 ? 'hot' : 'due', toFa(S.fail) + ' ورود ناموفق در ۲۴ ساعت', [(S.failWho || []).join('، '), S.lock ? toFa(S.lock) + ' حساب قفل شد' : 'اگر کار خودشان نبوده، رمزشان را عوض کنید'].filter(Boolean).join('؛ '), 'دیدن ورودها');
    if(srvC.v && srvC.v.miss.length) add('sec', srvC.v.base.some(x => x.ok === false) ? 'hot' : 'due', toFa(srvC.v.miss.length) + ' به‌روزرسانی سرور نصب نشده', srvC.v.miss.slice(0, 3).map(x => x.t).join('، ') + (srvC.v.miss.length > 3 ? ' و …' : ''), 'دیدن راهنما', 'srv');
    tryIt(() => { const {A, B, miss} = acSetup();
      if(A.length) add('users', 'due', toFa(A.length) + ' نفر سمت ندارند', A.slice(0, 3).map(p => p.name).join('، ') + (A.length > 3 ? ' و …' : '') + '؛ بی‌سمت، دسترسی درستی نمی‌گیرند', 'تعیین سمت');
      if(B.length) add('users', 'low', toFa(B.length) + ' نفر هنوز رمز اولیه دارند', B.slice(0, 3).map(p => p.name).join('، ') + (B.length > 3 ? ' و …' : ''), 'دیدن');
      if(miss.length) add('pj', 'low', 'اطلاعات پروژه کامل نیست', 'مانده: ' + miss.join('، '), 'تکمیل'); });
    tryIt(() => { if(phLate()) add('mods', 'due', 'بخش‌ها با مرحلهٔ «' + phT(pjPhaseSt()) + '» هماهنگ نیست', 'مرحلهٔ پروژه عوض شده ولی بخش‌های روشن همان قبلی است', 'هماهنگی'); });
    tryIt(() => { const E = window.pmErrCount(); if(E && E.n) add('errs', E.g > 5 ? 'due' : 'low', toFa(E.g) + ' خطای برنامه در ۷ روز', 'برای ' + toFa(E.u) + ' نفر پیش آمده', 'دیدن'); });
    if((function(){ try{ return localStorage.getItem('siteLogM.pinAll'); }catch(e){ return ''; } })()) add('ver', 'due', 'همه روی نسخهٔ قبلی سایت هستند', 'تا برنگردانید، کسی نسخهٔ تازه را نمی‌بیند', 'دیدن نسخه‌ها');
    tryIt(() => { const n = ctdSug().pairs.length; if(n) add('data', 'low', toFa(n) + ' نام شبیه هم', 'شاید یک نفر یا یک شرکت با دو املا ثبت شده باشد', 'تطبیق'); });
    const O = {hot: 0, due: 1, low: 2}; return L.map((x, i) => [x, i]).sort((a, b) => O[a[0].lv] - O[b[0].lv] || a[1] - b[1]).map(x => x[0]);
  }
  const acTodoRow = x => '<div class="ac-td ' + x.lv + '">' + acIc(x.k) + '<span><b>' + esc(x.t) + '</b><small>' + esc(x.d) + '</small></span><button type="button" class="ac-get" data-acrun="' + x.k + '"' + (x.at ? ' data-acat="' + x.at + '"' : '') + '>' + esc(x.b) + '</button></div>';
  /* کارهای پرتکرار، به زبان کار: [نام، آیکن، اجرا، اجازه، فقط مدیر اصلی] */
  const AC_DO = [['عضو تازه', 'inv', () => window.invHubOpen('new'), 'inv'], ['دسترسی یک نفر', 'who', () => window.accOpenAt({ppl: 1})], ['دسترسی یک سمت', 'pos', () => { axs.tab = 'pos'; window.accOpenAt({}); }], ['مرحلهٔ پروژه', 'pj', () => acRun('pj', 'status'), 'pj'],
    ['بخش‌های سایت', 'mods', () => acRun('mods'), 'mods'], ['پیام به همه', 'bc', () => acRun('bc'), 'bc'], ['پشتیبان', 'sec', () => acRun('sec'), 'sec'], ['از چشم یک نفر', 'va', () => window.viewAsPick(), '', 1]];
  function acOvHtml(ev){
    const T = acTodo(), H = acHealth(), n = T.filter(x => x.lv !== 'low').length, wait = H.some(h => h.v == null), root = (function(){ try{ return isRootUser(); }catch(e){ return false; } })();
    const act = (peopleRows || []).filter(p => p && p.active !== false && !p.pending), on = act.filter(p => (presOf(p.name) || {}).on), bld = String((document.querySelector('meta[name="pm-build"]') || {}).content || '');
    const box = (t, cls, h, more) => '<section class="ac-box ' + cls + '"><div class="ac-bh"><b>' + t + '</b>' + (more || '') + '</div>' + h + '</section>';
    return '<section class="ac-hero"><div class="ac-hx"><small>' + esc(faDateLong(todayShamsi()) || '') + '</small><h2>' + (n ? toFa(n) + ' کار منتظر شماست' : wait ? 'در حال بررسی…' : 'همه‌چیز روبه‌راه است') + '</h2><p>' + (n ? esc(T[0].t) + (n > 1 ? ' و ' + toFa(n - 1) + ' مورد دیگر' : '') : wait ? 'وضعیت پشتیبان و سرور خوانده می‌شود.' : 'پشتیبان تازه است و چیزی منتظر تأیید نیست.') + '</p></div>'
      +   '<div class="ac-hr">' + acRings(H) + '<div class="ac-hl">' + H.map(h => '<button type="button" class="rg-' + h.k + '" data-acrun="' + h.run + '"' + (h.at ? ' data-acat="' + h.at + '"' : '') + ' title="' + h.d + '"><i></i><span><u>' + h.t + '</u><b>' + h.s + '</b></span></button>').join('') + '</div></div></section>'
      + '<div class="ac-bento"><div class="ac-c1">'
      +   box('منتظر شما', 'ac-tds', T.length ? T.map(acTodoRow).join('') : '<div class="ac-allok">' + icon('check-circle') + '<b>کاری نمانده</b></div>')
      +   box('رویدادهای اخیر', 'ac-evb', '<div class="ac-evs">' + ev + '</div>', '<button type="button" class="ac-lnk" data-acrun="log">همه</button>')
      + '</div><div class="ac-c2">'
      +   box('کارهای پرتکرار', 'ac-dob', '<div class="ac-do">' + AC_DO.map((x, i) => x[4] && !root || x[3] && !acCan(x[3]) ? '' : '<button type="button" data-acdo="' + i + '">' + acIc(x[1], 'lg') + '<span>' + esc(x[0]) + '</span></button>').join('') + '</div>')
      +   '<div class="ac-wds"><button type="button" class="ac-box ac-wd" data-acrun="users"><span class="ac-avs">' + on.slice(0, 4).map(p => avatarHtml(p.name, 'xs', true)).join('') + (on.length > 4 ? '<i>+' + toFa(on.length - 4) + '</i>' : '') + '</span><b>' + toFa(on.length) + ' نفر در سایت</b><small>از ' + toFa(act.length) + ' حساب فعال</small></button>'
      +   '<button type="button" class="ac-box ac-wd" data-acrun="ver">' + acIc('ver') + '<b>' + esc(window.pmvTxt ? window.pmvTxt(bld) : toFa(bld)) + '</b><small>نسخهٔ سایت</small></button></div>'
      + '</div></div>';
  }
  /* نمای کلی وقتی اطلاعات سرور می‌رسد همان‌جا کامل می‌شود؛ از نو ساخته نمی‌شود */
  function acOvPaint(body){
    const box = document.createElement('div'); box.className = 'ac-ovw'; body.replaceChildren(box); body.scrollTop = 0; let ev = '<div class="fx-wait">در حال دریافت…</div>';
    const paint = () => { if(!box.isConnected) return; uiPaint(box, acOvHtml(ev)); acBadges(); };
    paint();
    srvCheck().then(paint, () => {}); try{ secHomeLoad().then(paint, () => {}); }catch(e){} try{ window.pmErrCount(); (window.pmErrCount.p || Promise.resolve()).then(paint); }catch(e){} try{ presTick(false).then(paint, () => {}); }catch(e){}
    acRecent().then(h => { ev = h; paint(); });
  }
  async function acRecent(){
    const OP = {INSERT:'افزود', UPDATE:'ویرایش کرد', DELETE:'حذف کرد', LOGIN:'وارد شد', LOGOUT:'خارج شد', LOGIN_FAIL:'رمز را اشتباه زد', LOCKED:'حسابش قفل شد', PASS_CHANGE:'رمزش را عوض کرد', PASS_RESET:'رمزش بازنشانی شد'};
    try{ const R = await supaFetch('audit_log?select=at,who,op,tbl,data&order=at.desc&limit=40', {prefer: 'return=representation'}) || [];
      if(!R.length) return '<div class="ac-empty">هنوز رویدادی ثبت نشده است.</div>';
      const TB = {}; try{ bkTables().forEach(([t, lb]) => { TB[t] = lb; }); }catch(e){} TB.lists = 'تنظیمات و بخش‌ها';
      /* چند تغییر پشت سر هم از یک نفر در یک جا، یک سطر می‌شود */
      const G = []; R.forEach(r => { const l = G[G.length - 1]; if(l && l.r.who === r.who && l.r.op === r.op && l.r.tbl === r.tbl && Date.parse(l.r.at) - Date.parse(r.at) < 3600000) l.n++; else G.push({r, n: 1}); });
      return G.slice(0, 8).map(({r, n}) => { let when = ''; try{ const d = new Date(r.at), dd = Math.floor((Date.now() - d) / 60000); when = dd < 60 ? toFa(Math.max(1, dd)) + ' دقیقه پیش' : dd < 1440 ? toFa(Math.floor(dd / 60)) + ' ساعت پیش' : d.toLocaleDateString('fa-IR'); }catch(e){}
        return '<div class="ac-ev"><span class="ac-evw">' + avatarHtml(r.who || '—', 'xs', true) + '</span><span class="ac-evt"><b>' + esc(r.who || 'نامشخص') + '</b> ' + (n > 1 ? toFa(n) + ' بار ' : '') + esc(OP[r.op] || r.op) + (r.tbl && r.tbl !== 'auth' ? ' · <u>' + esc(TB[r.tbl] || r.tbl) + '</u>' : '') + '</span><small>' + esc(when) + '</small></div>'; }).join('');
    }catch(e){ return '<div class="ac-empty">ثبت رویدادها روی سرور روشن نیست.</div>'; }
  }

  /* ---- جست‌وجو ----
     واژه‌های روزمره‌ای که در نام ابزار نیست ولی آدم با آن‌ها دنبالش می‌گردد */
  const AC_KEYS = {users: 'رمز پسورد حساب کاربر غیرفعال اخراج موبایل', inv: 'دعوت عضو تازه ثبت نام درخواست', acc: 'اجازه دسترسی سمت محدود', org: 'واحد سمت تیم سرپرست', chart: 'چارت نمودار', rpt: 'یادآور گزارش روزانه مسئول', bc: 'اعلان پیام همگانی خبر',
    wcal: 'تعطیل تعطیلات تعطیلی جمعه روز کاری مناسبت تقویم عید آلودگی هوا', font: 'قلم خط تایپ نوشته اندازه متن تیتر چاپ zip woff2 ایران‌سنس دانا', frame: 'ستون کناری نوار بالا سایدبار زبانه پنهان منو پیش‌فرض', pj: 'لوگو عکس نشانی مرحله فاز نام پروژه رنگ', up: 'فضای ابری آپلود فایل گوگل درایو حجم', mods: 'ماژول روشن خاموش بخش مرحله', hmadd: 'ثبت تازه منو فرم سنجاق', rx: 'نقش خانه سرپرست مشاور', pal: 'رنگ تم ظاهر', ptyc: 'رنگ پیمانکار کارفرما', rules: 'ساعت مهلت جمعه تعطیل ناهار هشدار', pct: 'وزن درصد پیشرفت',
    dc: 'شماره نامه کد سند شماره‌گذاری', crit: 'بحرانی قرمز مهلت موعد', chain: 'تأیید امضا بررسی', drv: 'نقشه تأیید', sec: 'بکاپ پشتیبان سرور امنیت خروج خودکار بازگردانی', log: 'لاگ ورود خروج سابقه چه کسی', errs: 'باگ خطا', maint: 'تعمیر بستن سایت', ver: 'نسخه برگشت آپدیت', data: 'تکراری املا نام یکی کردن ادغام', db: 'جدول دیتابیس'};
  function acFind(q0, LS){
    const q = acNorm(q0).split(' '), hit = (...a) => { const h = acNorm(a.join(' ')); return q.every(w => h.indexOf(w) !== -1); }, G = [], adm = acAdm();
    const tools = []; const T = acTools(), seen = new Set();
    LS.forEach(s => (s.ks || []).forEach(k => { if(seen.has(k) || !acCan(k)) return; seen.add(k); const x = T[k] || AC_EXTRA[k]; if(!x) return; const rn = AC_RENAME[k] || [x.t, x.sub]; if(hit(rn[0], typeof rn[1] === 'string' ? rn[1] : '', AC_KEYS[k] || '')) tools.push(k); }));
    const row = (attr, ic, t, d) => '<button type="button" class="ac-card" ' + attr + '>' + ic + '<span class="ac-cx"><b>' + esc(t) + '</b><small>' + esc(d || '') + '</small></span><span class="ac-ce"></span><span class="ac-go">' + WS_CHEV + '</span></button>';
    const grp = (t, L) => { if(L.length) G.push('<section class="ac-grp"><h3>' + t + '</h3><div class="ac-list">' + L.slice(0, 8).join('') + '</div></section>'); return L.length; };
    let n = grp('تنظیم‌ها', tools.map(acCard).filter(Boolean).concat(adm ? LS.filter(s => !s.ks && s.k !== 'ov' && hit(s.t, s.d, AC_KEYS[s.k] || '')).map(s => row('data-acsec="' + s.k + '"', acIc(s.k, '', AC_SIC), s.t, s.d)) : []));
    if(acCan('users')) n += grp('آدم‌ها', (peopleRows || []).filter(p => p && p.name && !p.pending && hit(p.name, p.role || roleOf(p.name) || '')).map(p => '<div class="ac-card ac-who">' + avatarHtml(p.name, 'sm', true) + '<span class="ac-cx"><b>' + esc(p.name) + '</b><small>' + esc((p.role || roleOf(p.name) || 'بدون سمت') + (p.active === false ? '، غیرفعال' : '')) + '</small></span><span class="ac-ce"><button type="button" class="mini" data-acusr="' + esc(p.name) + '">حساب</button>' + (adm ? '<button type="button" class="mini" data-acwho="' + esc(p.name) + '">دسترسی‌ها</button>' : '') + '</span></div>'));
    if(adm){
      n += grp('بخش‌های سایت', WS_MODS.concat(modExtra()).filter(x => hit(x.t, x.s || '')).map(x => row('data-acmod="' + esc(x.k) + '"', '<span class="ict m ac-ic tn-soft">' + (x.ic ? x.ic() : '') + '</span>', x.t, 'روشن یا خاموش کردن · ' + (x.s || ''))));
      n += grp('قانون‌ها و مهلت‌ها', [].concat(...RULE_DEFS.map(([g, R]) => R.filter(r => hit(r[1], r[3] || '', g)).map(r => row('data-acrule="' + r[0] + '|' + esc(g) + '"', acIc('rule'), r[1], g)))));
      if((function(){ try{ return isRootUser(); }catch(e){ return false; } })()) n += grp('پروژه‌ها', (window.pjAllList ? window.pjAllList() : []).filter(p => hit(p.name || '', p.city || '', p.status || '')).map(p => row('data-sysgo="' + esc(p.id) + '"' + (p.id === PJ.cur ? ' disabled' : ''), acIc('pj'), p.name || p.id, (p.id === PJ.cur ? 'همین پروژه · ' : 'ورود به پروژه · ') + [p.status, p.city].filter(Boolean).join('، '))));
    }
    return acHead('جست‌وجو', n ? toFa(n) + ' نتیجه برای «' + esc(q0) + '»' : '') + (G.join('') || '<div class="ac-empty">چیزی پیدا نشد. نام یک نفر، یک بخش یا کاری مثل «رمز»، «پشتیبان» یا «مهلت» را بنویسید.</div>');
  }
  /* رفتن به یک ردیف مشخص در صفحه‌ای که تازه باز می‌شود، با یک چشمک کوتاه */
  function acFlash(sel, t0){ const el = document.querySelector(sel), t = t0 || Date.now(); if(!el){ if(Date.now() - t < 4000) setTimeout(() => acFlash(sel, t), 120); return; }
    const r = el.closest('.rl-r, .mod-r, .um-row, .bk-card, .pj-fl, tr') || el; r.scrollIntoView({block: 'center'}); r.classList.add('ac-hit'); setTimeout(() => r.classList.remove('ac-hit'), 2200); }
  function acUser(n){ umState.q = ''; umState.f = 'all'; umState.open.add(nameKey(n)); acRun('users'); acFlash('#profileModal .um-row[data-user-row="' + CSS.escape(n) + '"]'); }
  document.addEventListener('click', e => { const m = e.target.closest && e.target.closest('#acM'); if(!m) return; const g = s => e.target.closest(s); let x;
    if((x = g('[data-acdo]'))) AC_DO[+x.dataset.acdo][2]();
    else if((x = g('[data-acusr]'))) acUser(x.dataset.acusr);
    else if((x = g('[data-acwho]'))) window.accOpenAt({who: x.dataset.acwho});
    else if((x = g('[data-acmod]'))){ acRun('mods'); acFlash('#modM [data-modk="' + CSS.escape(x.dataset.acmod) + '"]'); }
    else if((x = g('[data-acrule]'))){ const [k, gr] = x.dataset.acrule.split('|'); acRun(gr === RULE_DOCS ? 'crit' : 'rules'); acFlash('#rulesM [data-rlk="' + CSS.escape(k) + '"]'); } });
