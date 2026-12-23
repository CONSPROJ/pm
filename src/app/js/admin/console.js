  /* ====== کنسول مدیریت سامانه ======
     همهٔ اختیارات ادمین در یک صفحهٔ جدا با منوی کناری: نمای کلی و جست‌وجو (admin/overview.js)، افراد، دسترسی‌ها، پروژه، اسناد و نگهداری.
     هر ابزار یک بار و در یک بخش می‌آید، با وضعیت زنده‌اش؛ زدن آن همان‌جا جای محتوا باز می‌شود و با «بازگشت» به فهرست برمی‌گردد. */
  const AC_SECS = [
    {k:'all', root: 1, t:'مدیریت کل سامانه', d:'همهٔ پروژه‌ها و واگذاری مدیریت هر کدام'},
    {k:'ov',   t:'نمای کلی',          d:'کارهای منتظر شما و وضعیت سایت'},
    {k:'ppl',  t:'افراد و تیم‌ها',      d:'حساب‌ها، دعوت، تیم‌ها و چارت', ks:['inv','users','org','chart','rpt','bc']},
    {k:'acc',  t:'دسترسی‌ها',          d:'هر سمت، هر نفر و هر شرکت چه ببیند'},
    {k:'prj',  t:'پروژه',              d:'مشخصات، مرحله، بخش‌های روشن، قوانین و رنگ', ks:['pj','mods','hmadd','rx','pal','ptyc','rules','pct','up']},
    {k:'docs', t:'اسناد و گردش کار',   d:'شماره‌گذاری، مهلت‌ها و ترتیب تأیید', ks:['dc','crit','chain','drv']},
    {k:'sec',  t:'نگهداری',            d:'پشتیبان، ورودها، خطاها، نسخهٔ سایت و اصلاح داده', ks:['sec','log','errs','maint','ver','data','db']}];
  const AC_EXTRA = {
    pal: {t:'رنگ سایت', sub:'رنگ سربرگ‌ها، پس‌زمینه و نمودارها'},
    org: {t:'ساختار تیم‌ها و سمت‌ها', sub:'واحدهای هر تیم، سرپرست، کارشناس و اجرایی؛ انتقال واحد بین تیم‌ها'},
    chart: {t:'چارت سازمانی', sub:'جایگاه افراد و گروه‌ها، ویرایش چارت', run: () => window.ogDeskOpen()},
    hmadd: {t:'منوی «ثبت تازه»', sub:'برای هر سمت: کدام فرم‌ها سنجاق یا پنهان باشند'},
    rx: {t:'خانه و میز کار هر نقش', sub:'سرپرست، کارشناس، مشاور، پیمانکار و کارفرما با چه بخش‌هایی شروع کنند', run: () => window.rxOpen()},
    va: {t:'دیدن سایت از چشم یک نفر', sub:'سایت را درست مثل او ببینید؛ چیزی ثبت نمی‌شود', run: () => window.viewAsPick()},
    ptyc: {t:'رنگ طرف‌ها', sub:'رنگ پیمانکار، کارفرما، مشاور، مالک و پرسنل در همهٔ سایت', run: () => window.ptyOpen()},
    inv: {t:'دعوت‌ها و درخواست‌ها', sub:'افزودن عضو و تأیید درخواست‌ها', run: () => { try{ window.invHubOpen(); }catch(e){} }, get n(){ try{ return window.invHubCount ? window.invHubCount() : 0; }catch(e){ return 0; } }, alert: true},
    pj: {t:'اطلاعات پروژه', sub:'نام، کاربری، مرحله، تصاویر و مشخصات', attr:'data-pjopen="1"'},
    db: {t:'ویرایشگر پایگاه داده', sub:'دیدن و اصلاح مستقیم جدول‌ها، با بازبینی پیش از ثبت'}};
  let acSec = (function(){ try{ return sessionStorage.getItem('siteLogM.acSec') || 'ov'; }catch(e){ return 'ov'; } })();
  /* گروه‌بندی ابزارهای هر بخش و منوی کناری */
  const AC_GS = {ppl: [['حساب‌ها', ['inv', 'users']], ['تیم‌ها و چارت', ['org', 'chart']], ['ارتباط با تیم', ['rpt', 'bc']]],
    prj: [['مشخصات پروژه', ['pj', 'up']], ['بخش‌ها و منوها', ['mods', 'rx', 'hmadd']], ['ظاهر', ['pal', 'ptyc']], ['قوانین و محاسبه', ['rules', 'pct']]],
    docs: [['شماره‌گذاری و مهلت', ['dc', 'crit']], ['ترتیب تأیید', ['chain', 'drv']]],
    sec: [['پشتیبان و ورودها', ['sec', 'log']], ['سایت', ['errs', 'maint', 'ver']], ['اصلاح داده', ['data', 'db']]]};
  const AC_NAVG = [['', ['ov']], ['این پروژه', ['ppl', 'acc', 'prj', 'docs']], ['همهٔ سایت', ['sec', 'all']]];
  const acHead = (t, d, k) => '<header class="ac-h' + (k ? ' ic' : '') + '">' + (k ? acIc(k, 'xl', AC_SIC) : '') + '<div><h2>' + t + '</h2>' + (d ? '<small>' + d + '</small>' : '') + '</div></header>';
  const acList = ks => { const r = ks.map(acCard).filter(Boolean); return r.length ? '<div class="ac-list">' + r.join('') + '</div>' : ''; };
  function acGroups(S){
    const G = (AC_GS[S.k] || [['', S.ks]]).map(g => [g[0], g[1].slice()]), used = new Set(); G.forEach(g => g[1].forEach(k => used.add(k)));
    const rest = (S.ks || []).filter(k => !used.has(k)); if(rest.length) G.push([G.length > 1 ? 'سایر' : '', rest]);
    const out = G.map(([t, ks]) => { const L = acList(ks); return L ? '<section class="ac-grp">' + (t ? '<h3>' + t + '</h3>' : '') + L + '</section>' : ''; }).join('');
    return out ? '<div class="ac-gs">' + out + '</div>' : '<div class="ac-empty">ابزاری در این بخش برای شما فعال نیست.</div>';
  }
  function acTools(){ const m = {}; h3AdmTools().forEach(x => { m[x.k] = x; }); return m; }
  /* کنسول برای همه یکی است و هر کس فقط ابزارهای خودش را می‌بیند: مدیر همه را، پشتیبان فنی و دارندگان اجازهٔ تکی (کاربران، سابقه) فقط همان‌ها را */
  const acAdm = () => { try{ return isAdminUser(); }catch(e){ return false; } }, acCan = k => acAdm() || !!acTools()[k];
  const acSecs = () => { let r = false; try{ r = isRootUser(); }catch(e){} return acAdm() ? AC_SECS.filter(x => !x.root || r) : AC_SECS.filter(x => (x.ks || []).some(acCan)); };
  window.acInfo = () => { if(acAdm()) return {t: 'مدیریت سامانه', d: 'افراد، دسترسی، داده و امنیت'}; const L = acSecs(), T = acTools(), K = [].concat(...L.map(x => x.ks.filter(acCan)));
    return K.length ? {t: K.every(k => /^(errs|maint|ver)$/.test(k)) ? 'نگهداری سایت' : 'ابزارهای مدیریت', d: K.map(k => (AC_RENAME[k] || [])[0] || T[k].t).join('، ')} : null; };
  /* دکمهٔ «برگشت» گوشی: ابزار ← فهرست همان بخش ← فهرست بخش‌ها ← بیرون از کنسول (core/history.js) */
  const acSmall = () => window.matchMedia('(max-width:900px)').matches;
  function acSteps(){ const on = () => !!document.getElementById('acM'); window.navStep('ac', on, acCloseMe); window.navStep('ac-in', () => on() && acIn && acSmall(), () => { acIn = false; acPaint(); }); }
  /* میان‌برهای کنسول به بخش‌های بیرون از کنسول */
  function acCloseMe(){ const m = document.getElementById('acM'); if(m) m.remove(); document.documentElement.classList.remove('ac-open'); }
  function acGoHub(sec, from){ acCloseMe(); try{ window.pushNavBack('مدیریت سامانه', () => window.acOpen(from)); }catch(e){} try{ ctdState.tab = sec || 'ov'; ctdState.ty = ''; ctdState.f = 'all'; ctdState.q = ''; }catch(e){} try{ switchTab('tasks'); window.wsSet('ctr'); }catch(e){} setTimeout(() => { try{ ctcRepaint(); }catch(e){} }, 200); }
  /* نام و توضیح هر ابزار در کنسول: کوتاه و به زبان کار */
  const AC_RENAME = {users: ['حساب کاربران', 'ساخت حساب، سمت، رمز و غیرفعال کردن'], org: ['تیم‌ها و سمت‌ها', 'واحدهای هر تیم و سمت‌های هر واحد'], chart: ['چارت سازمانی', 'چه کسی زیر نظر چه کسی است'], rpt: ['مسئولان ثبت روزانه', 'چه کسانی هر روز باید گزارش بدهند'], bc: ['پیام به همه', 'یک پیام برای همهٔ کاربران'],
    up: ['محل نگهداری فایل‌ها', 'فضای ابری یا گوگل درایو برای پیوست‌ها'], mods: ['بخش‌های روشن سایت', 'بخش‌هایی که این پروژه لازم ندارد را خاموش کنید'], rules: ['قوانین و مهلت‌ها', 'ساعت گزارش، جمعه، روزهای هشدار، خرید و پیام'], pct: ['وزن مراحل در پیشرفت', 'هر مرحلهٔ سند چند درصد پیشرفت حساب شود'],
    dc: ['شماره‌گذاری اسناد', 'کد یکتای سند و نام فایل‌ها'], crit: ['مهلت مراحل اسناد', 'هر مرحله چند روز فرصت دارد و کی قرمز می‌شود'], chain: ['ترتیب تأیید اسناد', 'صورت وضعیت، قرارداد و نامه از نظر چه کسانی بگذرد'], drv: ['تأیید نقشه‌ها', 'تأییدکنندهٔ نقشه‌های هر رشته و تأیید نهایی'],
    sec: ['پشتیبان و امنیت', 'گرفتن و برگرداندن پشتیبان، وضعیت سرور، خروج خودکار'], log: ['سابقهٔ ورود و کارها', 'چه کسی، کی، چه کاری کرد'], errs: ['خطاهای برنامه', 'خطایی که برای کاربران پیش آمده'], maint: ['بستن موقت سایت', 'همه می‌بینند ولی چیزی ثبت نمی‌شود؛ برای روز تعمیر یا انتقال'], ver: ['نسخهٔ سایت', 'برگشت به نسخهٔ قبل، برای خودتان یا همه'],
    data: ['یکی کردن نام‌های تکراری', 'افراد، شرکت‌ها، محل‌ها و تخصص‌ها'], db: ['جدول‌های داده', 'اصلاح مستقیم؛ فقط اگر راه دیگری نبود']};
  function acStatus(k){
    try{
      if(k === 'users'){ const P = (peopleRows || []).filter(p => p && p.active !== false); const pend = P.filter(p => p.pending).length; return toFa(P.length - pend) + ' نفر'; }
      if(k === 'pal'){ let p = ''; try{ p = String(window.pmRule('pal', '') || ''); }catch(e){} const P = (window.PAL_NAMES || {}); return P[p] || 'Classic'; }
      if(k === 'mods') return window.modCount();
      if(k === 'rules'){ const n = Object.keys(window.__pmRules || {}).length; return n ? toFa(n) + ' مورد تغییر کرده' : 'پیش‌فرض'; }
      if(k === 'maint') return window.maintNow() ? '<i class="ac-on">بسته است</i>' : 'باز است';
      if(k === 'errs'){ const E = window.pmErrCount(); return !E ? '' : E.n ? '<i class="' + (E.g > 5 ? 'ac-bad' : 'ac-warn') + '">' + toFa(E.g) + ' خطا در ۷ روز</i>' : 'بدون خطا'; }
      if(k === 'ver'){ let pin = ''; try{ pin = localStorage.getItem('siteLogM.pinAll') || ''; }catch(e){} return pin ? '<i class="ac-warn">همه روی نسخهٔ قبلی</i>' : 'آخرین نسخه'; }
      if(k === 'sec'){ const S = (window.pmSecState && window.pmSecState()) || {}; const ago = S.bk && S.bk.d ? daysSince(S.bk.d) : null; return ago == null ? '<i class="ac-bad">پشتیبان ندارید</i>' : ago > 1 ? '<i class="ac-warn">آخرین پشتیبان ' + toFa(ago) + ' روز پیش</i>' : 'پشتیبان ' + (ago ? 'دیروز' : 'امروز'); }
      if(k === 'pj'){ const p = pjCur() || {}; return esc([p.name, p.status].filter(Boolean).join(' · ') || ''); }
    }catch(e){}
    return '';
  }
  /* زدن بخش‌های کنسول: هر پنجره‌ای که از کنسول باز شده (کاربران، قوانین، …) بسته می‌شود تا صفحهٔ تازه پشت آن نماند */
  function acCloseOver(){
    const ac = document.getElementById('acM'); if(!ac) return; const zA = +getComputedStyle(ac).zIndex || 0;
    Array.from(document.body.children).forEach(el => { if(el === ac || el.hidden || !el.offsetParent && getComputedStyle(el).position !== 'fixed') return;
      const cs = getComputedStyle(el); if(cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return; if((+cs.zIndex || 0) < zA) return;
      if(/^(toast|shr|sbar|tabBar)/i.test(el.id || '') || el.classList.contains('toast')) return;
      const x = el.querySelector('[data-fxclose], [data-close], .fx-x, .mc-head .ico-btn, button[aria-label="بستن"], .ico-btn[data-x]');
      if(x){ try{ x.click(); }catch(e){} if(!el.isConnected || el.hidden || getComputedStyle(el).display === 'none') return; }
      if(el.classList.contains('fx-bg') || el.id === 'ogDeskModal' || /M$/.test(el.id || '')) el.remove(); else el.hidden = true; });
  }
  window.acCloseOver = acCloseOver;
  /* دکمه‌های «data-acrun» بیرون از کنسول (مثل دعوت‌ها و درخواست‌ها) هم کار کنند */
  document.addEventListener('click', e => { const r = e.target.closest && e.target.closest('[data-acrun]'); if(!r || r.closest('#acM')) return; e.preventDefault(); const fx = r.closest('.fx-bg'); if(fx) fx.remove(); acRun(r.dataset.acrun, r.dataset.acat); });
  /* صفحهٔ یک ابزار: نشان رنگی همان ابزار در سربرگ، و در ستون کناری بخشی روشن است که ابزار از آن است */
  let acTool = '';
  function acMark(){
    const m = document.getElementById('acM'); if(!m) return;
    const pg = acTool && (document.querySelector('.modal-bg.fx-page[data-wsk="ac-' + acTool + '"]:not([hidden])') || document.querySelector('#profileModal.pg-mode:not([hidden])')), S = pg && AC_SECS.find(x => (x.ks || []).includes(acTool));
    document.querySelectorAll('.ac-hi').forEach(x => { if(!pg || !pg.contains(x) || x.dataset.k !== acTool) x.remove(); });
    const hd = pg && pg.querySelector('.fx-hd, .modal-head'), t = hd && AC_IC[acTool] && !hd.querySelector('.ac-hi') && hd.querySelector(':scope > div, #profileTitle'); if(t){ t.insertAdjacentHTML('beforebegin', acIc(acTool, 'ac-hi')); t.previousElementSibling.dataset.k = acTool; }
    m.querySelectorAll('[data-acsec]').forEach(b => b.classList.toggle('on', S ? b.dataset.acsec === S.k : !acQ.trim() && b.dataset.acsec === acSec));
  }
  uiSync(acMark, 500);
  function acRun(k, at){
    acTool = k; setTimeout(acMark, 0);
    /* هر ابزار کنسول در خود کنسول، جای محتوا و با «‹ بازگشت» باز می‌شود؛ نه پنجرهٔ شناور با اندازه و ظاهر جدا */
    if(!/^(hmadd|data|db|org|maint|va|pj)$/.test(k)) try{ window.fxPageWatch('ac-' + k); }catch(e){}
    if(k === 'ver'){ try{ window.pmVerOpen(); }catch(e){} return; }
    if(k === 'mods'){ try{ window.modOpen(); }catch(e){} return; }
    if(k === 'rules'){ try{ window.rulesOpen(); }catch(e){} return; }
    if(k === 'pal'){ try{ window.palOpen('all'); }catch(e){} return; }
    if(k === 'data' || k === 'db' || k === 'org'){ acGoHub({data: 'match', db: 'db', org: 'org'}[k], k === 'org' ? 'ppl' : 'sec'); return; }
    if(k === 'sec' && at === 'srv') setTimeout(() => acFlash('#bkStatus'), 0);
    if(k === 'hmadd'){ try{ window.homeAddCustomize(); }catch(e){} return; }
    if(k === 'dc'){ try{ window.dcgLoad(true).then(() => window.dcgOpen()); }catch(e){} return; }
    if(k === 'maint'){ window.maintOpen(); return; }
    if(k === 'pj'){ pjOpen('info', PJ.cur); if(at) acFlash('#pjModal [data-pjf="' + at + '"]'); return; }
    if(k === 'errs'){ window.errLogOpen(); return; }
    const ex = AC_EXTRA[k]; if(ex && ex.run){ ex.run(); return; }
    const x = ex || acTools()[k]; if(!x || !x.attr) return;
    /* کارتی که ویژگی خودش را دارد (data-drvopen، data-pctopen، …) کلیک واقعی می‌گیرد تا شنونده‌های سند آن را ببینند؛ فقط data-h3k و data-h3s از مسیر h3Dispatch */
    const real = ex || !/data-(h3[a-z]*|hm)=/.test(x.attr);
    const t = document.createElement('div'); t.hidden = true; t.innerHTML = '<span ' + x.attr + '></span>';
    if(real) document.body.appendChild(t);
    try{ real ? t.firstChild.click() : window.h3Dispatch(t.firstChild); }catch(e){}
    if(real) setTimeout(() => t.remove(), 0);
  }
  function acCard(k){
    if(!acCan(k)) return ''; const T = acTools(), x = T[k] || AC_EXTRA[k]; if(!x) return '';
    const st = acStatus(k);
    const rn = AC_RENAME[k];
    return '<button type="button" class="ac-card" data-acrun="' + k + '">' + acIc(k) + '<span class="ac-cx"><b>' + esc(rn ? rn[0] : x.t) + '</b><small>' + (rn ? esc(rn[1]) : typeof x.sub === 'string' ? x.sub : '') + '</small></span>'
      + '<span class="ac-ce">' + (st ? '<em>' + st + '</em>' : '') + (x.n ? '<i class="ac-n' + (x.alert ? ' hot' : '') + '">' + toFa(x.n) + '</i>' : '') + '</span><span class="ac-go">' + WS_CHEV + '</span></button>';
  }
  /* ====== مدیریت کل سامانه ====== */
  const SYS_RI = [['root', 'مدیر اصلی سامانه', 'همهٔ پروژه‌ها، حساب‌ها و تنظیمات. دست‌کم یک نفر.'],
    ['pj', 'مدیر پروژه', 'همهٔ بخش‌ها و تنظیمات پروژهٔ خودش، بی‌راه به پروژه‌های دیگر. با «واگذاری مدیریت» در فهرست بالا تعیین می‌شود.'],
    ['tech', 'پشتیبان فنی', 'فقط خطاهای برنامه، نسخهٔ سایت و بستن موقت سایت. با این نقش هیچ سند، مبلغ یا اطلاعات پروژه‌ای برایش باز نمی‌شود.']];
  function sysRolesHtml(P){
    const chip = (n, sub, del) => '<span class="sys-root">' + avatarHtml(n, 'xs', true) + '<b>' + esc(n) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + (del ? '<button type="button" class="mini bad" data-srdel="' + del + '|' + esc(n) + '">برداشتن</button>' : '') + '</span>';
    const pj = [].concat(...P.filter(p => p.id !== 'p1').map(p => (window.pjMembersOf ? window.pjMembersOf(p.id) : []).filter(m => m.level === 1 && m.state === 'فعال').map(m => chip(m.name, p.name || p.id))));
    return '<section class="ac-box"><div class="ac-bh"><b>چه کسی چه اختیاری دارد</b></div><div class="sys-rl">' + SYS_RI.map(([r, t, d]) => { const L = r === 'pj' ? pj : window.sysRoleList(r).map((n, i, A) => chip(n, '', r !== 'root' || A.length > 1 ? r : ''));
        return '<div class="sys-rr"><div class="sys-rt"><b>' + t + '</b><small>' + d + '</small></div><div class="sys-roots">' + (L.join('') || '<span class="sys-no">' + (r === 'pj' ? 'هنوز پروژه‌ای سپرده نشده' : 'کسی تعیین نشده') + '</span>')
          + (r === 'pj' ? '' : '<span class="sys-root add"><input list="sysRootL" placeholder="نام از حساب‌ها…" aria-label="افزودن ' + t + '" autocomplete="off"><button type="button" class="mini go" data-sradd="' + r + '">افزودن</button></span>') + '</div></div>'; }).join('')
      + '</div><datalist id="sysRootL">' + (window.listNamesAll ? window.listNamesAll() : []).map(a => '<option value="' + esc(a) + '">').join('') + '</datalist></section>';
  }
  async function sysPaint(body){
    const P = (window.pjAllList ? window.pjAllList() : []).slice().sort((a, b) => (a.id === 'p1' ? -1 : b.id === 'p1' ? 1 : String(b.created || '').localeCompare(String(a.created || ''))));
    const A = (window.__peopleAll || []); const act = A.filter(p => !p.pending && p.active !== false).length, pend = A.filter(p => p.pending).length;
    const k = (t, v, sub, cls) => '<div class="sys-k1' + (cls ? ' ' + cls : '') + '"><u>' + t + '</u><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
    body.innerHTML = acHead('مدیریت کل سامانه', 'همهٔ پروژه‌ها و واگذاری مدیریت هر کدام؛ فقط برای مدیر اصلی', 'all')
      + '<div class="sys-k">' + k('پروژه‌ها', toFa(P.length)) + k('حساب‌های فعال', toFa(act), 'یک حساب برای همهٔ پروژه‌ها') + k('درخواست حساب', toFa(pend), pend ? 'منتظر تأیید' : 'چیزی منتظر نیست', pend ? 'hot' : '')
      + '<button type="button" class="sys-k1 btn" data-idrev="1"><u>تطبیق افراد</u><b>بررسی</b><small>حساب‌های تکراری و نام‌های ثبت‌شده</small></button>'
      + '<button type="button" class="sys-k1 btn" data-acrun="sec"><u>پشتیبان کل سامانه</u><b>دانلود</b><small>' + (function(){ try{ const b = JSON.parse(localStorage.getItem('siteLogM.bkLast') || 'null'); return b ? 'آخرین: ' + esc(b.fa || '') + (b.all ? ' (کل)' : ' (یک پروژه)') : 'هنوز گرفته نشده'; }catch(e){ return ''; } })() + '</small></button></div>'
      + '<section class="ac-box"><div class="ac-bh"><b>پروژه‌ها</b><small>آمار از سرور (همهٔ پروژه‌ها)</small></div><div class="sys-pl">' + P.map(p => {
          const M = (window.pjMembersOf ? window.pjMembersOf(p.id) : []), on = M.filter(m => m.state === 'فعال'), inv = M.filter(m => m.state === 'دعوت'), adm = on.filter(m => m.level === 1);
          return '<div class="sys-p" data-sysp="' + esc(p.id) + '" style="--h:' + (function(){ try{ return pjHue(p.id); }catch(e){ return 205; } })() + '">' + pjCoverHtml(p, 'sys-cv')
            + '<span class="sys-pm"><b>' + esc(p.name || p.id) + (p.id === PJ.cur ? '<i class="sys-cur">پروژهٔ فعلی</i>' : '') + '</b><small>' + esc([p.status, p.type, p.city].filter(Boolean).join(' · ') || '—') + '</small>'
            + '<small class="sys-ow">' + (p.owner ? 'مسئول: <b>' + esc(p.owner) + '</b>' : 'مسئول: مدیر اصلی') + (p.id !== 'p1' ? ' · ' + toFa(on.length) + ' عضو فعال' + (inv.length ? ' · ' + toFa(inv.length) + ' دعوت' : '') + (adm.length ? ' · مدیر: ' + esc(adm.map(m => m.name).join('، ')) : '') : ' · همهٔ کاربران') + '</small>'
            + '<span class="sys-st" data-sysst="' + esc(p.id) + '"><em>…</em></span></span>'
            + '<span class="sys-pa"><button type="button" class="mini" data-sysgo="' + esc(p.id) + '"' + (p.id === PJ.cur ? ' disabled' : '') + '>ورود</button>'
            + (p.id !== 'p1' ? '<button type="button" class="mini" data-sysmem="' + esc(p.id) + '">اعضا</button>' : '')
            + '<button type="button" class="mini go" data-sysho="' + esc(p.id) + '">واگذاری مدیریت</button></span></div>'; }).join('') + '</div></section>'
      + (function(){ const O = window.orgAll ? window.orgAll() : []; const T = {cons: 'طراحی و مشاوره', emp: 'کارفرما', ctr: 'پیمانکاری', own: 'سرمایه‌گذار'};
          return '<section class="ac-box"><div class="ac-bh"><b>تیم‌های مستقل</b><small>شرکت‌های طراحی، مشاور و پیمانکار که در چند پروژه یک فضای خصوصی دارند؛ مدارک و کارهایشان را فقط خودشان می‌بینند</small></div>'
            + (O.length ? '<div class="sys-orgs">' + O.map(o => { const A = o.m.filter(x => x.a).map(x => x.u); return '<div class="sys-org">' + avatarHtml(o.n, 'sm', true) + '<span><b>' + esc(o.n) + '</b><small>' + esc((T[o.t] || 'تیم') + '، ' + toFa(o.m.length) + ' عضو' + (A.length ? '، ادمین: ' + A.join('، ') : '')) + '</small></span><button type="button" class="mini" data-orgopen="' + esc(o.id) + '">اعضا</button></div>'; }).join('') + '</div>' : '<p class="sys-adm">هنوز تیم مستقلی نیست. از «دسترسی‌ها ← طرف‌های پروژه» جلوی هر تیم «مستقل کردن تیم» را بزنید؛ سرپرست تیم هم خودش از «فضای تیم ← اعضا» می‌تواند.</p>')
            + '</section>'; })()
      + sysRolesHtml(P);
    try{ const r = await supaRpc('pm_portfolio', {}); const L = (r && r.projects) || [];
      L.forEach(x => { const el = body.querySelector('[data-sysst="' + CSS.escape(x.id) + '"]'); if(!el) return; const docs = (+x.statements || 0) + (+x.contracts || 0) + (+x.letters || 0) + (+x.minutes || 0);
        el.innerHTML = [['گزارش', x.activities], ['فعالیت', x.tasks], ['سند', docs], ['RFI باز', x.rfi_open], ['ریسک بالا', x.risk_hi]].filter(([, v]) => +v).map(([t, v]) => '<i>' + toFa(v) + ' ' + t + '</i>').join('') || '<em>هنوز داده‌ای ندارد</em>'; });
      body.querySelectorAll('.sys-st em').forEach(e => { if(e.textContent === '…') e.textContent = ''; });
    }catch(e){ body.querySelectorAll('.sys-st').forEach(el => { el.innerHTML = ''; }); }
  }
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('#acM')) return;
    const sr = t.closest('[data-srdel], [data-sradd]'); if(sr){ e.preventDefault(); const add = sr.dataset.sradd, [r, n0] = add ? [add] : sr.dataset.srdel.split('|'), T = SYS_RI.find(x => x[0] === r)[1]; let n = n0;
      if(add){ const v = String((sr.parentElement.querySelector('input') || {}).value || '').trim(); n = (window.listNamesAll ? window.listNamesAll() : []).find(a => nameKey(a) === nameKey(v)) || ''; if(!n){ showDialog('warn', 'حساب پیدا نشد', 'نام را از فهرست حساب‌ها انتخاب کنید.'); return; } }
      else if(!(await askConfirm('برداشتن ' + T, n + ' دیگر ' + T + ' نیست. حساب و سوابقش می‌ماند.', 'برداشتن'))) return;
      try{ await window.sysRoleSet(r, n, !!add); shrToast(!add ? 'ثبت شد' : r === 'tech' ? n + ' پشتیبان فنی شد؛ در میز کارش «نگهداری سایت» باز می‌شود' : n + ' مدیر اصلی سامانه شد'); acPaint(); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const go = t.closest('[data-sysgo]'); if(go){ e.preventDefault(); try{ window.pjSwitchTo(go.dataset.sysgo); }catch(er){} return; }
    const ho = t.closest('[data-sysho]'); if(ho){ e.preventDefault(); const pid = ho.dataset.sysho, p = (window.pjAllList() || []).find(x => x.id === pid) || {};
      const m = fxModal('sysHoM', 'واگذاری مدیریت «' + (p.name || pid) + '»', 'شخص انتخاب‌شده در همین پروژه مدیر کامل می‌شود: همهٔ بخش‌ها، تنظیمات، افراد و چارت همین پروژه. به پروژه‌های دیگر دسترسی پیدا نمی‌کند و شما (مدیر اصلی) همیشه دسترسی دارید.', '', false);
      const B = m.querySelector('.fx-bd'), A = window.listNamesAll ? window.listNamesAll() : [];
      B.innerHTML = '<div class="sys-ho"><label>شخص<input data-shn="1" list="sysHoL" placeholder="نام حساب…" value="' + esc(p.owner || '') + '" autocomplete="off"><datalist id="sysHoL">' + A.map(a => '<option value="' + esc(a) + '">').join('') + '</datalist></label>'
        + '<label>سمت در پروژه<input data-shr="1" value="مدیر پروژه"></label>'
        + '<label class="chk"><input type="checkbox" data-shl="1" checked> مدیر کامل همین پروژه (همهٔ دسترسی‌ها در همین پروژه)</label></div>'
        + '<div class="mod-f"><small>اگر هنوز حساب ندارد، اول از «حساب کاربران» حساب بسازید.</small><button type="button" class="mini go" data-shgo="1">واگذاری</button></div>';
      B.onclick = async e2 => { const g = e2.target.closest('[data-shgo]'); if(!g) return; const n0 = B.querySelector('[data-shn]').value.trim(), n = A.find(a => nameKey(a) === nameKey(n0));
        if(!n){ showDialog('warn', 'حساب پیدا نشد', 'نام را از فهرست حساب‌ها انتخاب کنید.'); return; }
        g.disabled = true; try{ await window.pjHandover(pid, n, B.querySelector('[data-shr]').value.trim(), B.querySelector('[data-shl]').checked ? 1 : 2); m.remove(); try{ shrToast('مدیریت «' + (p.name || pid) + '» به ' + n + ' سپرده شد'); }catch(er){} acPaint(); }
        catch(er){ g.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } };
      return; }
    const mb = t.closest('[data-sysmem]'); if(mb){ e.preventDefault(); const pid = mb.dataset.sysmem, p = (window.pjAllList() || []).find(x => x.id === pid) || {};
      const m = fxModal('sysMemM', 'اعضای «' + (p.name || pid) + '»', 'نوع دسترسی و وضعیت هر عضو در همین پروژه؛ حساب‌ها برای همهٔ پروژه‌ها یکی است.', '', true);
      const B = m.querySelector('.fx-bd');
      const paint = () => { const M = window.pjMembersOf(pid); B.innerHTML = M.length ? '<div class="sys-ml">' + M.map(x => '<div class="sys-mr">' + avatarHtml(x.name, 'sm', true) + '<span><b>' + esc(x.name) + '</b><small>' + esc([x.role, x.state].filter(Boolean).join(' · ')) + '</small></span>'
          + '<span class="lv-selw"><select data-sml="' + esc(x.name) + '">' + window.lvOptGroups(x.level) + '</select><button type="button" class="lv-help" data-lvguide="1" title="دسترسی‌ها چطور تعیین می‌شوند">؟</button></span>'
          + '<button type="button" class="mini bad" data-smd="' + esc(x.name) + '">برداشتن</button></div>').join('') + '</div>' : '<div class="fx-wait">هنوز عضوی ندارد.</div>'; };
      paint();
      B.onchange = async e2 => { const s0 = e2.target.closest('[data-sml]'); if(!s0) return; try{ await window.pjMemSet(pid, s0.dataset.sml, {level: +s0.value}); try{ shrToast('ثبت شد'); }catch(er){} }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } };
      B.onclick = async e2 => { const d = e2.target.closest('[data-smd]'); if(!d) return; if(!(await askConfirm('برداشتن عضو', d.dataset.smd + ' از این پروژه برداشته شود؟ حسابش و سوابقش می‌ماند.', 'برداشتن'))) return; try{ await window.pjMemDel(pid, d.dataset.smd); paint(); }catch(er){ showDialog('err', 'انجام نشد', friendlyErr(er)); } };
      return; }
  }, true);
  let acQ = '', acIn = false;
  const acNorm = v => faFold(toEn(String(v || '')).toLowerCase()).replace(/[\s\u200c]+/g, ' ').trim();
  /* محتوای یک بخش: بار اول از نو و از بالا، بعد از آن درجا (جای اسکرول می‌ماند) */
  function acView(body, key, html){ let b = body.firstElementChild; if(!b || b.dataset.acv !== key){ b = document.createElement('div'); b.dataset.acv = key; body.replaceChildren(b); body.scrollTop = 0; } uiPaint(b, html); }
  /* شمارهٔ کنار بخش‌ها: کارهای منتظر در «نمای کلی» و درخواست‌ها در «افراد» */
  function acBadges(){ const m = document.getElementById('acM'); if(!m || !acAdm()) return; const bd = {};
    try{ const T = acTodo().filter(x => x.lv !== 'low').length; if(T) bd.ov = toFa(T); const s = m.querySelector('[data-acsec="ov"] small'), r = m.querySelector('.ac-nr'); if(s) s.textContent = T ? toFa(T) + ' کار منتظر شماست' : AC_SECS.find(x => x.k === 'ov').d; if(r) uiPaint(r, acRings(acHealth())); }catch(e){}
    try{ const n = window.invHubCount(); if(n) bd.ppl = toFa(n); }catch(e){}
    m.querySelectorAll('[data-acsec]').forEach(b => { let i = b.querySelector('.ac-nb'); const v = bd[b.dataset.acsec]; if(!v){ if(i) i.remove(); return; } if(!i){ i = document.createElement('i'); i.className = 'ac-nb hot'; b.insertBefore(i, b.querySelector('.ac-nc')); } i.textContent = v; }); }
  function acPaint(){
    const m = document.getElementById('acM'); if(!m) return;
    const LS = acSecs(), S = LS.find(x => x.k === acSec) || LS[acAdm() && LS[0].root ? 1 : 0], q = acQ.trim();
    acSec = S.k; acMark(); m.classList.toggle('ac-in', acIn); m.classList.toggle('ac-qon', !!q);
    const mt = m.querySelector('.ac-mt'); if(mt) mt.textContent = q ? 'جست‌وجو' : S.t;
    const body = m.querySelector('.ac-body'); acBadges();
    if(q){ acView(body, 'q', acFind(q, LS)); return; }
    try{ sessionStorage.setItem('siteLogM.acSec', S.k); }catch(e){}
    if(S.k === 'all'){ sysPaint(body); return; }
    if(S.k === 'acc'){ try{ body.innerHTML = window.accHubHtml(); body.scrollTop = 0; }catch(e){ body.innerHTML = '<div class="ac-empty">بارگذاری نشد: ' + esc(e.message || '') + '</div>'; } return; }
    if(S.k === 'ov'){ acOvPaint(body); return; }
    acView(body, S.k, (acAdm() ? acHead(S.t, S.d, S.k) : LS.length > 1 ? acHead(S.t, '', S.k) : acHead(window.acInfo().t, window.acInfo().d, S.k)) + acGroups(S));
  }
  window.acRepaint = () => { if(document.getElementById('acM')) acPaint(); };
  /* با برگشت از یک ابزار، وضعیت کنار ابزارها تازه می‌شود */
  window.addEventListener('pm:navsync', () => { if(document.getElementById('acM') && acIn && acSec !== 'acc' && acSec !== 'all' && !document.querySelector('.modal-bg.fx-page:not([hidden])')) acPaint(); });
  window.acOpen = function(sec){
    const LS = acSecs(), nm = LS.length ? window.acInfo().t : ''; if(!LS.length) return;
    if(!sec && LS.length === 1) sec = LS[0].k;
    if(sec) acSec = sec === 'data' ? 'sec' : sec;
    if(sec) acIn = true; else if(!document.getElementById('acM')) acIn = false;
    if(sec && acQ){ acQ = ''; const qi = document.getElementById('acQ'); if(qi) qi.value = ''; }
    let m = document.getElementById('acM');
    if(!m){ m = document.createElement('div'); m.id = 'acM'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'کنسول مدیریت');
      const XI = AC_SVG('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>');
      m.innerHTML = '<aside class="ac-nav"><div class="ac-brand"><span class="ac-bi">' + avatarHtml(activeUserName(), 'sm', true) + '</span><span class="ac-bt"><b>' + nm + '</b><small>' + esc((pjCur() || {}).name || '') + '</small></span>'
        + '<button type="button" class="ac-x" data-acclose="1" title="بستن کنسول" aria-label="بستن">' + XI + '</button></div>'
        + (LS.length > 1 || acAdm() ? '<label class="ac-q" data-us="pill">' + AC_SVG('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>') + '<input type="search" id="acQ" placeholder="جست‌وجو: آدم، بخش، تنظیم…" autocomplete="off"></label>' : '')
        + AC_NAVG.map(([gt, ks]) => { const L = ks.map(k => LS.find(x => x.k === k)).filter(Boolean); if(!L.length) return '';
            return '<div class="ac-ng">' + (gt ? '<u>' + gt + '</u>' : '') + L.map(x => '<button type="button" data-acsec="' + x.k + '">' + acIc(x.k, '', AC_SIC) + (x.k === 'ov' ? '<span class="ac-nr"></span>' : '') + '<span class="ac-nt"><b>' + (acAdm() || LS.length > 1 ? x.t : nm) + '</b>' + (acAdm() ? '<small>' + x.d + '</small>' : '') + '</span><span class="ac-nc">' + WS_CHEV + '</span></button>').join('') + '</div>'; }).join('')
        + '<button type="button" class="ac-back2" data-acclose="1">' + AC_SVG('<path d="M15 5l7 7-7 7M22 12H9"/>') + '<span>بازگشت به سایت</span></button></aside>'
        + '<main class="ac-main"><div class="ac-mbar"><button type="button" class="ac-mb" data-acback="1" aria-label="همهٔ بخش‌ها">' + AC_SVG('<path d="M9 6l6 6-6 6"/>') + '<span>همهٔ بخش‌ها</span></button><b class="ac-mt"></b><button type="button" class="ac-mb" data-acclose="1" aria-label="بستن">' + XI + '</button></div><div class="ac-body"></div></main>';
      document.body.appendChild(m);
      m.addEventListener('input', e => { if(e.target.id !== 'acQ') return; acQ = e.target.value; if(document.querySelector('.modal-bg.fx-page:not([hidden]), #profileModal.pg-mode:not([hidden])')){ acCloseOver(); e.target.focus(); } acPaint(); });
      m.addEventListener('click', e => { const s2 = e.target.closest('[data-acsec]'); if(s2){ acCloseOver(); acQ = ''; const qi = m.querySelector('#acQ'); if(qi) qi.value = ''; acSec = s2.dataset.acsec; acIn = true; acPaint(); acSteps(); return; }
        if(e.target.closest('[data-acback]')){ acQ = ''; const qi = m.querySelector('#acQ'); if(qi) qi.value = ''; acIn = false; acPaint(); return; }
        if(e.target.closest('[data-acclose]')){ acCloseMe(); return; }
        const r = e.target.closest('[data-acrun]'); if(r) acRun(r.dataset.acrun, r.dataset.acat); });
    }
    document.documentElement.classList.add('ac-open');
    acPaint(); acSteps();
  };
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && document.getElementById('acM') && !document.querySelector('.modal-bg:not([hidden]), .fx-bg'))acCloseMe(); });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-acopen]'); if(!b) return; e.preventDefault(); e.stopPropagation(); window.acOpen(b.dataset.acopen !== '1' ? b.dataset.acopen : ''); }, true);
  /* ستون کناری: ورودی «مدیریت سامانه» فقط برای ادمین */
  /* همان لحظهٔ اول هم اجرا می‌شود */
  const acTabSync = () => { try{ const bar = document.getElementById('tabBar'), v = document.getElementById('tabView'); if(!bar || !v) return; let a = false; try{ a = isAdminUser(); }catch(e){}
    let b = document.getElementById('tabAc'); if(!a){ if(b) b.remove(); return; } if(b) return;
    b = document.createElement('button'); b.type = 'button'; b.className = 'tab tab-ac'; b.id = 'tabAc'; b.dataset.acopen = '1'; b.title = 'کنسول مدیریت سامانه';
    b.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg></span><span class="lb">مدیریت سامانه</span>';
    v.after(b); sbTabPlace(); }catch(e){} };
  /* جای‌گذاری یکجا: «گزارش‌ها» (و زیرفهرستش) ← «حضور با QR» ← «مدیریت سامانه». */
  function sbTabPlace(){ try{ const v = document.getElementById('tabView'); if(!v) return;
    let at = v.parentElement.querySelector('.sb-sub[data-for="tabView"]') || v;
    ['tabQr', 'tabAc'].forEach(id => { const b = document.getElementById(id); if(!b) return; if(at.nextElementSibling !== b) at.after(b); at = b; });
  }catch(e){} }
  acTabSync(); setTimeout(acTabSync, 0); uiSync(() => { acTabSync(); sbTabPlace(); }, 3000);
  /* «مدیریت کل سامانه» جدا در ستون کناری نیست؛ اولین بخش همان «مدیریت سامانه» (کنسول) است — برای مدیر اصلی */
  const WS_TC = {'hc-sky':'#3d7fb0', 'hc-grn':'#3f7a52', 'hc-amb':'#b07512', 'hc-ind':'#5560c0', 'hc-vio':'#6d5bb5', 'hc-teal':'#2a8f86', 'hc-red':'#c4553f'};
  const wsToolC = c => WS_TC[c] || '#5b6b7d';
  function wsSet(k){
    /* «فضاها و واحدها» بخشی از مرکز پرونده‌ها و اطلاعات است */
    if(k === 'sp'){ try{ if(wsOk(wsMod('ctr'))){ ctdState.tab = 'sp'; k = 'ctr'; } }catch(e){} }
    setTimeout(() => { try{ window.filesSync && window.filesSync(); }catch(e){} }, 0);
    try{ closePgPages(); }catch(e){} try{ window.fxPageClose(); }catch(e){}
    if(k && k !== ws.cur){ try{ window.sbUse && window.sbUse('w:' + k); }catch(e){} }
    if(k){ const x = wsMod(k);
      /* دسترسی‌ها هنوز از سرور نرسیده: به‌جای رفتن بی‌صدا به «فعالیت‌ها»، تا چند ثانیه دوباره امتحان می‌شود */
      if(x && !wsOk(x) && k !== 'tasks'){ const n = (wsSet.__rt && wsSet.__rt.k === k) ? wsSet.__rt.n + 1 : 1; wsSet.__rt = {k, n};
        if(n <= 8){ clearTimeout(wsSet.__rtT); wsSet.__rtT = setTimeout(() => { if(wsSet.__rt && wsSet.__rt.k === k) wsSet(k); }, 600); if(n === 1) try{ shrToast('در حال آماده شدن «' + x.t + '»…'); }catch(e){} return; } }
      wsSet.__rt = null;
      if(!x || !wsOk(x)){ if(x) shrToast('«' + x.t + '» برای این پروژه یا سمت شما روشن نیست'); k = 'tasks'; } else if(x.go){ try{ window.fxPageWatch(k); }catch(e){} x.go();
        /* صفحه‌هایی که در قاب پروفایل باز می‌شوند (مثل مرخصی) هم نوار خانواده می‌گیرند */
        if(wsFam(k).length) [350, 1200].forEach(t => setTimeout(() => { const pm = document.getElementById('profileModal'); if(pm && !pm.hidden && pm.classList.contains('pg-mode') && !pm.querySelector('.modal > .ws-fam')) window.wsFamPut(pm, k); }, t));
        return; } }
    ws.cur = k;
    const panel = document.getElementById('panelTasks'), host = document.getElementById('wsHost'), ctd = document.getElementById('wsCtd');
    wsRestore();
    const mod = !!k && k !== 'tasks';
    panel.classList.toggle('ws-mod', mod);
    /* حالت «خانهٔ میز کار» همین‌جا برداشته می‌شود، پیش از ساختن ماژول؛ وگرنه ماژول زیر ws-home پنهان ساخته می‌شد (نیروی انسانی یک قاب خالی، بعد پرش) و فهرست زیرش یک لحظه دیده می‌شد */
    if(k){ panel.classList.remove('ws-home'); const wl = document.getElementById('wsList'); if(wl) wl.hidden = true; }
    if(!mod && applyTaskFilters.dirty) setTimeout(() => { try{ if(applyTaskFilters.dirty) applyTaskFilters(); }catch(e){} }, 0);
    if(host) host.hidden = !mod;
    if(ctd) ctd.hidden = k !== 'ctr';
    if(!mod || k === 'ctr'){ try{ if(document.querySelector('[data-wmode].on')) window.wpickSetMode(''); }catch(e){} }
    if(k === 'ctr'){ try{ ctcRepaint(); ctrEnsureDocs().then(ok => { if(ok) ctcRepaint(); }); }catch(e){}
      /* تا وقتی واقعاً ساخته نشده، چند بار دیگر (هر ۱۵۰ms، حداکثر ۳ ثانیه) */
      let n = 0; const again = () => { if(ws.cur !== 'ctr') return; const b = document.querySelector('#wsCtd #ctDir, #wsCtd .ctd-host') || document.getElementById('wsCtd'); if(b && b.offsetParent && b.firstElementChild && !b.__stale) return;
        try{ ctcRepaint(); }catch(e){ console.error(e); if(b && b.offsetParent && !b.firstElementChild){ b.innerHTML = '<div class="empty">نمایش نیروی انسانی با خطا روبه‌رو شد (' + esc(String(e && e.message || e).slice(0, 120)) + '). <button type="button" class="mini" data-ctrretry="1">تلاش دوباره</button></div>'; return; } }
        if(++n < 20) setTimeout(again, 150); }; setTimeout(again, 120); }
    else if(mod){ try{ window.wpickSetMode(k); }catch(e){} }
    wsPaint();
    const anim = !k ? document.getElementById('wsList') : mod ? host : null;
    if(anim){ anim.classList.remove('wp-in'); void anim.offsetWidth; anim.classList.add('wp-in'); }
  }
  window.wsSet = wsSet; window.wsCur = () => ws.cur;
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-ctrretry]')){ const b = document.getElementById('wsCtd'); if(b) b.innerHTML = ''; try{ ctcRepaint(); }catch(er){ showDialog('err', 'نیروی انسانی', friendlyErr(er)); } } });
  /* بعد از هر wpickSetMode: اگر میز کار باز است، ماژول همین‌جا بماند */
  window.wsAfterMode = m => {
    const cur = (document.getElementById('tabBar') || {dataset:{}}).dataset.cur;
    if(cur !== 'tasks' || !m) return;
    const x = wsMod(m); if(!x || !x.area) return;
    ws.cur = m; wsRestore(); wsAdopt(x.area);
    const panel = document.getElementById('panelTasks'); panel.classList.add('ws-mod');
    const host = document.getElementById('wsHost'); if(host) host.hidden = false;
    const ctd = document.getElementById('wsCtd'); if(ctd) ctd.hidden = true;
    wsPaint();
  };
  /* زدن زبانهٔ میز کار: آخرین بخش (یا فهرست)؛ زدن دوباره روی همان زبانه: فهرست.
     باز شدن از جای دیگر (اعلان، خانه، رفتن به یک فعالیت): خودِ فعالیت‌ها */
  function wsOnTab(name, changed){
    if(name === 'write'){ /* زبانهٔ «ثبت» فقط گزارش روزانهٔ پیمانکاری است؛ بقیهٔ فرم‌ها در میز کار */ setTimeout(() => { try{ const on = document.querySelector('#wModeCaps [data-wmode].on'); if(!on || on.dataset.wmode !== 'crew'){ const m = on && on.dataset.wmode; if(m && window.wsCan && window.wsCan(m)){ switchTab('tasks'); window.wsSet(m); } else window.wpickSetMode('crew'); } }catch(e){} }, 0); if(ws.home.size){ const had = ws.cur && ws.cur !== 'tasks'; wsRestore(); if(had){ try{ window.wpickSetMode(''); }catch(e){} } } return; }
    if(name !== 'tasks') return;
    const tap = ws.tap; ws.tap = false;
    let tk = true; try{ tk = can('tab.tasks'); }catch(e){}
    if(tap) wsSet(changed ? ws.cur : '');
    else wsSet(tk ? 'tasks' : (ws.cur && ws.cur !== 'tasks' ? ws.cur : ''));
  }
  window.wsTap = () => { ws.tap = true; };
  window.wsRefresh = () => { ws.primed = false; const l = document.getElementById('wsList'); if(!ws.cur && l && !l.hidden && l.offsetParent) wsPaint(); };
  document.addEventListener('click', e => {
    if(!e.target.closest) return;
    const bk = e.target.closest('#wsBar [data-ws-back]');
    if(bk){ wsSet(''); try{ window.scrollTo({top:0, behavior:'smooth'}); }catch(e2){} return; }
    const ad = e.target.closest('#wsList [data-ws-add], #wsBar [data-ws-add]');
    if(ad){ e.stopPropagation(); const a = wsAddOf(ad.dataset.wsAdd); if(a && a.run){ try{ a.run(); }catch(e2){} try{ window.scrollTo({top:0, behavior:'smooth'}); }catch(e2){} } return; }
    const tl = e.target.closest('#wsList [data-wst]');
    if(tl){ const [g, i] = tl.dataset.wst.split(':'); const x = ws.tools && ws.tools[g] && ws.tools[g][+i];
      if(x){ const t = document.createElement('div'); t.innerHTML = '<span ' + x.attr + '></span>'; try{ window.h3Dispatch(t.firstChild); }catch(e2){} } return; }
    const b = e.target.closest('#wsList .ws-mt[data-ws], #wsList .wp2-t[data-ws], #wsList .wh2-n[data-ws]'); if(!b) return;
    wsSet(b.dataset.ws);
    try{ window.scrollTo({top:0, behavior:'smooth'}); }catch(e2){}
  });
  document.addEventListener('keydown', e => {
    const pt = e.target.closest && e.target.closest('#wsList :is(.wp2-t, .ws-mt)[data-ws]');
    if(pt && (e.key === 'Enter' || e.key === ' ') && e.target === pt){ e.preventDefault(); pt.click(); }
    const tr = e.target.closest && e.target.closest('#wsList [data-wst]');
    if(tr && (e.key === 'Enter' || e.key === ' ') && e.target === tr){ e.preventDefault(); tr.click(); }
  });
  /* برگشت با کشیدن انگشت از لبهٔ صفحه، داخل یک بخش */
  (function(){
    let x0 = 0, y0 = 0, on = false;
    document.addEventListener('touchstart', e => {
      const host = e.target.closest && e.target.closest('#panelTasks.ws-mod, #panelTasks:not(.ws-home)');
      if(!host || !ws.cur || wsAll().length < 2 || e.touches.length !== 1){ on = false; return; }
      const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY;
      on = x0 > innerWidth - 28 || x0 < 28;
    }, {passive:true});
    document.addEventListener('touchend', e => {
      if(!on) return; on = false;
      const t = e.changedTouches[0], dx = t.clientX - x0, dy = Math.abs(t.clientY - y0);
      if(Math.abs(dx) > 80 && dy < 50){ wsSet(''); try{ window.scrollTo({top:0, behavior:'smooth'}); }catch(e2){} }
    }, {passive:true});
  })();

  function paintPageTitle(name, animate){
    const host = document.getElementById('pageTitle');
    if(!host) return;
    const t = TABS[name];
    const btn = t && document.getElementById(t.btn);
    if(!btn) return;
    const ic = btn.querySelector('.ic');
    const lb = btn.querySelector('.lb');
    const paint = () => {
      const wic = name === 'write' && document.querySelector('#wModeCaps .c-crew .wp-ic');
      host.querySelector('.pt-ic').innerHTML = wic ? wic.innerHTML : ic ? ic.innerHTML : (function(){ const n = document.querySelector('[data-sbtab="' + name + '"] svg, .sb-nav [data-tab="' + name + '"] svg'); return n ? n.outerHTML : (name === 'home' ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>' : ''); })();
      host.querySelector('.pt-tx').textContent = btn.dataset.title || (lb ? lb.textContent.trim() : '');
    };
    if(!animate || uiReduced()){ paint(); return; }
    host.classList.add('swap');
    setTimeout(() => { paint(); host.classList.remove('swap'); }, 160);
  }

  /* کپسول‌های «ثبت گزارش»: پیمانکاران و کارگری */
  function syncWriteCaps(){
    const map = {crew:'write.daily', wrk:'write.crew', prc:'write.prc', hse:'write.hse', wh:'wh.request', qc:'qc.request', co:'co.view', mc:'mc.log', sp:'sp.view', qt:'qt.view'};
    let first = '', nOk = 0;
    document.querySelectorAll('[data-wmode]').forEach(b3 => {
      const k = map[b3.dataset.wmode];
      if(!k) return;
      const ok = k === 'wh.request' ? !!(window.whVisible && window.whVisible()) : k === 'qc.request' ? !!(window.qcVisible && window.qcVisible()) : k === 'co.view' ? !!(window.coVisible && window.coVisible()) : k === 'mc.log' ? !!(window.mcVisible && window.mcVisible()) : k === 'sp.view' ? !!(window.spVisible && window.spVisible()) : k === 'qt.view' ? !!(window.qtVisible && window.qtVisible()) : (typeof can === 'function') ? can(k) : true;
      b3.hidden = !ok;
      if(ok){ nOk++; if(!first) first = b3.dataset.wmode; }
      if(!ok && b3.classList.contains('on') && first){
        const alt = document.querySelector('[data-wmode="' + first + '"]');
        if(alt) alt.click();
      }
    });
    // فقط یک نوع مجاز است: انتخاب لازم نیست، همان باز می‌شود
    const capsEl = document.getElementById('wModeCaps');
    if(capsEl) capsEl.classList.toggle('single', nOk === 1);
    if(nOk === 1 && typeof window.wpickSetMode === 'function'
       && !document.querySelector('[data-wmode].on')) window.wpickSetMode(first);
  }
  /* «خانه» اجازه نمی‌خواهد؛ همیشه هست و صفحهٔ اول است */
  const TAB_PERM = {write:'tab.write', view:'tab.view', tasks:'tab.tasks', admin:'tab.admin'};
  /* دفتر فنی: با اجازهٔ بخش، یا هر کس اجازهٔ دیدن اسناد طراحی دارد (تیم‌های طراحی و مشاور فقط همان را می‌بینند) */
  const tabOk = k => !TAB_PERM[k] || typeof can !== 'function' || can(TAB_PERM[k]) || (k === 'admin' && (function(){ try{ return can('doc.design'); }catch(e){ return false; } })());
  /* زبانهٔ «میز کار» فقط فهرست فعالیت نیست: فرم‌های کارگری، HSE، تدارکات، انبار و…
     هم آنجاست. هر کس یکی از این بخش‌ها را دارد، میز کار را هم دارد. */
  const panelOk = k => k === 'tasks' ? (tabOk('tasks') || WS_MODS.some(x => x.k !== 'tasks' && wsOk(x))) : tabOk(k);
  window.panelOk = panelOk;
  /* زبانه‌هایی که این سطح اجازه ندارد، اصلاً دیده نمی‌شوند */
  function syncTabs(){
    document.documentElement.classList.remove('tabs-pending');
    let first = '';
    Object.keys(TABS).forEach(k => {
      const btn = document.getElementById(TABS[k].btn);
      if(!btn) return;
      const ok = panelOk(k);
      btn.hidden = !ok;
      if(ok && !first) first = k;
      if(!ok && btn.getAttribute('aria-selected') === 'true' && first) switchTab(first);
    });
    /* «+» برای هر کسی که دست‌کم یک چیز می‌تواند ثبت کند (حتی بدون زبانهٔ ثبت گزارش) */
    setTimeout(() => {
      try{ document.getElementById('tabWrite').hidden = !homeAddList().length; }catch(e){}
      try{ homeSoon(); }catch(e){}
    }, 0);
  }
  /* صفحه‌های تمام‌قد (کارهای من، مرخصی، …) با رفتن به زبانه یا بخش دیگر بسته می‌شوند — پیش‌تر فقط با «خانه» می‌رفتند */
  function closePgPages(){
    const pm = document.getElementById('profileModal');
    if(pm && !pm.hidden && pm.classList.contains('pg-mode') && Date.now() - (+pm.dataset.pgAt || 0) > 400){ const x = document.getElementById('profileX'); if(x) x.click(); else pm.hidden = true; }
  }
  window.closePgPages = closePgPages;
  function switchTab(name){
    setTimeout(() => { try{ window.filesSync && window.filesSync(); }catch(e){} try{ uiKick(); }catch(e){} }, 0);
    try{ closePgPages(); }catch(e){}
    if(name === 'admin') try{ window.admSkelEnsure && admSkelEnsure(); }catch(e){}
    if(!TABS[name]) name = 'home';
    if(!panelOk(name)) name = 'home';
    /* جهت حرکت برای انیمیشن: رفتن به تبِ بعدی (چپ‌تر در راست‌به‌چپ)
       محتوا را از چپ می‌آورد، برگشتن از راست. */
    const order = Object.keys(TABS);
    const prev = order.find(k => document.getElementById(TABS[k].btn)
      .getAttribute('aria-selected') === 'true') || '';
    const changed = prev && prev !== name;
    /* جست‌وجوی صفحه‌ای که از آن بیرون می‌رویم پاک می‌شود؛ وگرنه با برگشتن، فهرست هنوز فیلترشده (و گاهی خالی) بود */
    if(changed){ try{ const pp = document.getElementById(TABS[prev].panel); if(pp) pp.querySelectorAll('.sd2').forEach(x => { if(x.sdClear) x.sdClear(); }); }catch(e){} }
    /* دسکتاپ: عنوان همان لحظه با محتوا عوض شود (محو ۱۶۰ms عنوانِ جاافتاده از محتوا، خودش یک پرش دیده می‌شد) */
    paintPageTitle(name, changed && innerWidth < 701);
    try{ document.getElementById('tabBar').dataset.cur = name; }catch(e){}
    document.body.classList.toggle('on-home', name === 'home');
    Object.keys(TABS).forEach(k => {
      const t = TABS[k];
      document.getElementById(t.btn).setAttribute('aria-selected', String(k === name));
      document.getElementById(t.panel).hidden = (k !== name);
    });
    try{
      const bx = {view:'reportView', tasks:'taskView', admin:'adminView'}[name];
      if(bx) uiArm(bx);
    }catch(e){}
    try{ window.bentoNow && window.bentoNow(document.getElementById(TABS[name].panel)); }catch(e){}
    /* دسکتاپ — جابه‌جایی نرم صفحه‌های اصلی: صفحهٔ تازه با محو و کمی بالا آمدن (فقط opacity و transform؛ بی محاسبهٔ دوبارهٔ استایل/چیدمان، سبک برای کارت گرافیک ضعیف).
       همان لحظهٔ پیدا شدن شروع می‌شود (Web Animations) تا فریمی بی‌انیمیشن دیده نشود؛ fill ندارد تا transform بعد از پایان نماند */
    if(changed && innerWidth >= 701){ try{ const P = document.getElementById(TABS[name].panel), rm = document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
        if(P && !rm && P.animate){ (P.getAnimations ? P.getAnimations() : []).forEach(a => { if(a.id === 'pgx') a.cancel(); });
          const up = order.indexOf(name) > order.indexOf(prev) ? 1 : -1;
          const a = P.animate([{opacity: 0, transform: 'translate3d(0,' + (14 * up) + 'px,0)'}, {opacity: 1, transform: 'none'}], {duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)'}); a.id = 'pgx'; } }catch(e){} }
    if(changed){
      try{
        const dir = order.indexOf(name) > order.indexOf(prev) ? -1 : 1;
        uiPaneIn(document.getElementById(TABS[name].panel), dir);
        const tb = document.getElementById(TABS[name].btn);
        tb.classList.remove('pop');
        requestAnimationFrame(() => tb.classList.add('pop'));
      }catch(e){}
    }
    if(name === 'tasks' && applyTaskFilters.dirty) try{ applyTaskFilters(); }catch(e){}
    dock.style.display = (name === 'write') ? 'block' : 'none';
    document.body.classList.toggle('has-dock', name === 'write');
    if(name === 'write' && typeof rebuildWriteJump === 'function') rebuildWriteJump();
    if(window.updateJumpActive) setTimeout(window.updateJumpActive, 60);
    if(typeof refreshWhoChip === 'function') refreshWhoChip();
    if(name === 'view'){
      /* تاریخ گزارش کهنه نماند: اگر کاربر خودش در همین چند ساعت تاریخی انتخاب نکرده، امروز است */
      if(!viewDate.value || !viewDate.__user || Date.now() - viewDate.__user > 6 * 3600e3)viewDate.value = todayShamsi();
      try{ syncKindCaps(); }catch(e){}
      /* گزارش خودکار باز نمی‌شود؛ کاربر نوع و تاریخ را انتخاب می‌کند */
    }
    if(name === 'write'){ try{ syncWriteCaps(); }catch(e){} }
    if(name === 'view' && window.__ctrStale){ window.__ctrStale = false; try{ const lb = document.getElementById('loadBtn'); if(lb && !lb.disabled && lastDate) lb.click(); }catch(e){} }
    if(name === 'tasks' && !tasksLoaded) loadTasks();
    if(name === 'admin'){
      if(!adminLoaded) loadAdmin();
      else if(window.__admDirty){ window.__admDirty = 0; try{ applyAdminFilters(); }catch(e){} }
    }
    if(name === 'home'){ try{ homeRefresh(); }catch(e){} }
    if(changed){ try{ liveOnTab(name); }catch(e){} }
    try{ wsOnTab(name, !!changed); }catch(e){}
    if(name === 'admin'){ try{ window.admOnTab(!!changed); }catch(e){} }
  }
  // پرش دقیق: ارتفاع واقعی نوارهای چسبان کم می‌شود
  function stickyOffset(){
    let h = 0;
    document.querySelectorAll('.app-head, .tabs, .jump-bar').forEach(el => {
      if(!el.offsetParent) return;
      if(getComputedStyle(el).position !== 'sticky') return;
      h += el.getBoundingClientRect().height;
    });
    return h + 10;
  }
  function scrollToSection(el){
    if(!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - stickyOffset();
    window.scrollTo({
      top: Math.max(0, y),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
    /* وقتی اسکرول به مقصد رسید، مقصد یک حلقهٔ نور می‌گیرد */
    clearTimeout(scrollToSection.__t);
    scrollToSection.__t = setTimeout(() => {
      el.classList.remove('jb-hit'); void el.offsetWidth; el.classList.add('jb-hit');
      setTimeout(() => el.classList.remove('jb-hit'), 950);
    }, 420);
  }
  window.scrollToSection = scrollToSection;

  // بخش فعال در نوار پرش با اسکرول مشخص می‌شود
  let jumpPin = null;
  document.addEventListener('click', e => {
    const b = e.target.closest('.jump-bar button');
    if(!b) return;
    const id = b.dataset.jump || b.dataset.jumpadm || b.dataset.jumpw || b.dataset.jumpt;
    if(id){ jumpPin = {bar: b.closest('.jump-bar'), id, t: Date.now(), y: null};
      /* همان لحظه روشن شود */
      b.closest('.jump-bar').querySelectorAll('button').forEach(x => { if(x.classList.contains('on') !== (x === b)) x.classList.toggle('on', x === b); }); }
  }, true);
  (function(){
    let ticking = false;
    function activeBar(){
      const panels = ['panelWrite','panelView','panelAdmin','panelTasks'];
      for(const id of panels){
        const p = document.getElementById(id);
        if(p && !p.hidden){
          const bar = p.querySelector('.jump-bar');
          if(bar && bar.children.length) return bar;
        }
      }
      return null;
    }
    function update(){
      ticking = false;
      const bar = activeBar();
      if(!bar) return;
      try{ jumpEnhance(bar); }catch(e){}
      const btns = Array.from(bar.querySelectorAll('button'));
      const idOf = b => b.dataset.jump || b.dataset.jumpadm || b.dataset.jumpw || b.dataset.jumpt;
      /* خط مرجع: زیر نوار پرش. نزدیک انتهای صفحه، خط به‌تدریج پایین
         می‌رود تا بخش‌های کوتاه و بستهٔ آخر هم نوبت بگیرند. قبلاً رسیدن
         به ته صفحه یک‌باره آخرین بخش را فعال می‌کرد؛ وقتی پنجره‌ها بسته‌اند
         و صفحه کوتاه است، این یعنی تقریباً همیشه «آخرین» روشن بود. */
      const top0 = (bar.getBoundingClientRect().bottom || 0) + 24;
      let line = top0;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if(maxScroll > 0){
        const zone = Math.min(window.innerHeight * 0.6, maxScroll);
        const left = maxScroll - window.scrollY;
        if(left < zone) line = top0 + (1 - left / zone) * Math.max(0, window.innerHeight - 60 - top0);
      }
      let activeIdx = -1, firstIdx = -1;
      btns.forEach((b, i) => {
        const id = idOf(b);
        const t = id ? document.getElementById(id) : null;
        if(!t || !t.getClientRects().length) return;
        if(firstIdx === -1) firstIdx = i;
        if(t.getBoundingClientRect().top <= line) activeIdx = i;
      });
      if(activeIdx === -1) activeIdx = firstIdx;
      /* بعد از کلیک روی نوار، همان دکمه روشن می‌ماند تا کاربر خودش اسکرول کند */
      const pin = jumpPin;
      if(pin && pin.bar === bar){
        if(pin.y === null && Date.now() - pin.t > 900) pin.y = window.scrollY;
        if(pin.y !== null && Math.abs(window.scrollY - pin.y) > 60) jumpPin = null;
        else{
          const k = btns.findIndex(b => idOf(b) === pin.id);
          if(k !== -1) activeIdx = k;
        }
      }
      btns.forEach((b, i) => b.classList.toggle('on', i === activeIdx));
      const on = btns[activeIdx];
      if(on && bar.scrollWidth > bar.clientWidth){
        const r = on.getBoundingClientRect(), br = bar.getBoundingClientRect();
        if(r.left < br.left + 24 || r.right > br.right - 24){ const dx = (r.left + r.width / 2) - (br.left + br.width / 2); bar.scrollBy({left: dx, behavior: uiReduced() ? 'auto' : 'smooth'}); }
      }
    }
    /* سرعت/گرما: اندازه‌گیری همهٔ بخش‌ها در هر فریم اسکرول، گوشی را داغ می‌کرد؛ حالا حداکثر هر ۱۴۰ms */
    let jLast = 0;
    window.addEventListener('scroll', () => {
      if(ticking) return;
      ticking = true;
      const w = Math.max(0, 140 - (performance.now() - jLast));
      setTimeout(() => requestAnimationFrame(() => { jLast = performance.now(); update(); }), w);
    }, {passive:true});
    window.addEventListener('resize', update);
    document.addEventListener('click', () => setTimeout(update, 400));
    /* پشتیبان برای تغییرهای بی‌اسکرول.۵ ثانیه کل صفحه اندازه‌گیری می‌شد (گرمای گوشی) */
    uiSync(update, 8000, {lazy: true});
    window.updateJumpActive = update;
  })();

  // ارتفاع سربرگ، تب‌ها و نوار پرش برای چسبندگی لایه‌ای
  (function(){
    const head = document.querySelector('.app-head');
    const set = () => {
      const root = document.documentElement.style;
      if(head) root.setProperty('--headH', head.offsetHeight + 'px');
      const tabs = document.querySelector('.tabs');
      let barH = 0;
      if(tabs){
        const pos = getComputedStyle(tabs).position;
        root.setProperty('--tabsH', pos === 'sticky' ? (tabs.offsetHeight + 10) + 'px' : '0px');
        /* فقط نوار پایینِ گوشی؛ نواری که پایین صفحه نیست (بالا یا کنار) حساب نمی‌شود */
        barH = (pos === 'fixed' && tabs.getBoundingClientRect().top > innerHeight / 2) ? tabs.offsetHeight + 4 : 0;
        root.setProperty('--tabsBarH', barH + 'px');
      }
      // نوار ثبت همیشه بالای نوار تب‌ها بنشیند
      const dockEl = document.getElementById('dock');
      if(dockEl){
        dockEl.style.bottom = barH ? barH + 'px' : '';
        dockEl.style.zIndex = barH ? '41' : '';
      }
      const pg = document.querySelector('.page');
      if(pg && barH) pg.style.paddingBottom = (barH + (dockEl ? dockEl.offsetHeight : 0) + 40) + 'px';
      const bars = Array.from(document.querySelectorAll('.jump-bar'))
        .filter(b => b.offsetParent && b.children.length);
      root.setProperty('--jumpH', (bars.length ? bars[0].offsetHeight : 0) + 'px');
    };
    requestAnimationFrame(set);
    window.addEventListener('orientationchange', () => setTimeout(set, 250));
    setTimeout(set, 400);
    setTimeout(set, 1200);
    window.addEventListener('resize', set);
    if('ResizeObserver' in window && head) new ResizeObserver(set).observe(head);
  })();

  // فهرست پرش تب ثبت گزارش از روی بخش‌های موجود ساخته می‌شود
  const W_LABELS = {secW1:'مشخصات', secW2:'پیمانکاران', secW3:'موانع و مشکلات',
                    secW4:'ماشین‌آلات', reviewBlock:'بازبینی', mineBlock:'ثبت‌شده‌ها'};
  function rebuildWriteJump(){
    const bar = document.getElementById('writeJumpBar');
    if(!bar) return;
    bar.innerHTML = Object.keys(W_LABELS).map(id => {
      const el = document.getElementById(id);
      if(!el || el.hidden) return '';
      return '<button type="button" class="mini" data-jumpw="'+id+'"><span class="jlbl">'+W_LABELS[id]+'</span></button>';
    }).join('');
  }
  rebuildWriteJump();

  document.getElementById('writeJumpBar').addEventListener('click', e => {
    const b = e.target.closest('button[data-jumpw]');
    if(!b) return;
    const t = document.getElementById(b.dataset.jumpw);
    if(t) scrollToSection(t);
  });
  paintPageTitle('home');   // عنوان اولیه
  document.body.classList.add('on-home');
  document.getElementById('tabHome').addEventListener('click', () => switchTab('home'));
  document.getElementById('tabWrite').addEventListener('click', e => { e.preventDefault();
    if(document.getElementById('qaBg')){ try{ window.homeAddQuickClose(); }catch(er){} return; }
    if(window.homeAddQuick) window.homeAddQuick(); else homeAddOpen(); });
  document.getElementById('tabView').addEventListener('click', () => switchTab('view'));
  document.getElementById('tabAdmin').addEventListener('click', () => { try{ window.admTap(); }catch(e){} switchTab('admin'); });
  document.getElementById('tabTasks').addEventListener('click', () => { try{ window.wsTap(); }catch(e){} switchTab('tasks'); });

