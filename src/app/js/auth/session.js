  /* ====== کاربر جاری ====== */
  const USER_KEY = 'siteLogM.user.v1';
  /* توکن نشست سرور: با ورود موفق ساخته می‌شود و با هر درخواست فرستاده
     می‌شود؛ سرور از روی آن (نه از نامی که مرورگر ادعا می‌کند) می‌فهمد
     درخواست از طرف کیست. */
  const TOK_KEY = 'siteLogM.tok.v1';
  window.pmTok = function(v){
    /* همیشه از حافظهٔ مرورگر خوانده می‌شود تا چند زبانه (یا برنامهٔ نصب‌شده کنار کروم)
       یک نشست مشترک داشته باشند. */
    if(v === undefined){ try{ const ls = localStorage.getItem(TOK_KEY); if(ls != null || window.__pmTok == null) window.__pmTok = ls || ''; }catch(e){ if(window.__pmTok == null) window.__pmTok = ''; } return window.__pmTok; }
    window.__pmTok = v || '';
    try{ v ? localStorage.setItem(TOK_KEY, v) : localStorage.removeItem(TOK_KEY); }catch(e){}
    if(!v){ try{ window.ofcClear && window.ofcClear(); }catch(e){} }
    return window.__pmTok;
  };
  let currentUser = '';
  try{ currentUser = localStorage.getItem(USER_KEY) || ''; }catch(e){ currentUser = ''; }
  /* ====== «مشاهده به‌جای کاربر» (آزمون ادمین، ۳۶۰) ======
     مدیر اصلی سامانه سایت را دقیقاً با سمت، دسترسی، شرکت و پروژهٔ یک کاربر دیگر می‌بیند تا باگ‌ها را پیدا کند.
     ورود و نشست همان ادمین می‌ماند؛ فقط نام فعال عوض می‌شود. در این حالت هیچ ثبت، ویرایش یا حذفی به سرور نمی‌رود.
     فقط در همین زبانه (sessionStorage)؛ با بستن زبانه یا «خروج از مشاهده» تمام می‌شود. */
  const VIEW_AS_K = 'siteLogM.viewAs';
  window.__realUser = '';
  /* مدیر بودنِ حساب واقعی بعداً با isRootName (همان یکسان‌سازی نام‌ها: ی/ي، ک/ك، فاصله‌ها) بررسی می‌شود */
  try{ const va = sessionStorage.getItem(VIEW_AS_K) || '';
    if(va && currentUser && va !== currentUser){ window.__realUser = currentUser; currentUser = va; }
    else if(va) sessionStorage.removeItem(VIEW_AS_K); }catch(e){}
  window.viewAsOn = () => !!window.__realUser;
  /* پروژه‌ای که مشاهده از آن شروع شد نگه داشته می‌شود تا با پایان مشاهده، مدیر به همان پروژه برگردد */
  window.viewAsStart = name => { try{ sessionStorage.setItem(VIEW_AS_K, name); sessionStorage.setItem(VIEW_AS_K + 'Pj', localStorage.getItem('siteLogM.project.v1') || 'p1'); }catch(e){} location.reload(); };
  window.viewAsStop = () => { let pj = ''; try{ pj = sessionStorage.getItem(VIEW_AS_K + 'Pj') || ''; sessionStorage.removeItem(VIEW_AS_K); sessionStorage.removeItem(VIEW_AS_K + 'Pj'); }catch(e){}
    try{ const cur = localStorage.getItem('siteLogM.project.v1') || 'p1'; if(pj && pj !== cur && window.pjSwitchTo){ window.pjSwitchTo(pj); return; } }catch(e){}
    location.reload(); };
  /* ورود یا خروج در زبانهٔ دیگر: این زبانه هم همان وضعیت را می‌گیرد */
  window.addEventListener('storage', e => {
    if(e.key === TOK_KEY){ window.__pmTok = e.newValue || ''; return; }
    if(e.key === USER_KEY && (e.newValue || '') !== currentUser){ setTimeout(() => { try{ location.reload(); }catch(err){} }, 200); }
  });

  /* همهٔ حساب‌های سامانه (نه فقط اعضای پروژهٔ فعلی): حساب برای آدم است، نه برای پروژه.
     فهرست ورود و بررسی تکراری بودن حساب از همین ساخته می‌شود. */
  function listNamesAll(){
    const L = (window.__peopleAll && window.__peopleAll.length) ? window.__peopleAll : peopleRows;
    if(!L || !L.length) return listNames();
    return L.filter(p => p && p.name && !p.pending && p.active !== false && !(typeof staffGone === 'function' && staffGone(p.name))).map(p => p.name).sort((a, b) => a.localeCompare(b, 'fa'));
  }
  window.listNamesAll = listNamesAll;
  /* فهرست کشویی «پرسنل» (engineerList) از جدول افراد پر می‌شود. کسی که دوره‌اش تمام شده یا غیرفعال است نمی‌آید. */
  function engListSync(){
    const dl = document.getElementById('engineerList'); if(!dl) return;
    let L = []; try{ L = listNames(); }catch(e){} if(!L.length) return;
    const want = new Set(L.map(n => nameKey(n)));
    const sig = L.join('|'); if(dl.__sig === sig && dl.options.length) return; dl.__sig = sig;
    const have = new Set();
    Array.from(dl.options).forEach(o => { const k = nameKey(o.value); if(!k || have.has(k) || ((peopleRows || []).some(p => nameKey(p.name) === k) && !want.has(k))) o.remove(); else have.add(k); });
    L.forEach(n => { const k = nameKey(n); if(have.has(k)) return; have.add(k); const o = document.createElement('option'); o.value = n; dl.appendChild(o); });
    try{ window.popCacheClear && window.popCacheClear(); }catch(e){}
  }
  window.engListSync = engListSync;
  const FA_CMP = new Intl.Collator('fa').compare; /* همان ترتیب localeCompare(b, 'fa')، بی‌ساختن دوبارهٔ جدول ترتیب */
  function listNames(){
    // فهرست ورود فقط از کاربران تأییدشدهٔ پایگاه‌داده ساخته می‌شود
    if(peopleRows && peopleRows.length){
      return peopleRows
        .filter(p => p.name && !p.pending && p.active !== false && !(typeof staffGone === 'function' && staffGone(p.name)))
        .map(p => p.name)
        .sort(FA_CMP);
    }
    const dl = document.getElementById('engineerList');
    return dl ? Array.from(dl.options).map(o => o.value).filter(Boolean) : [];
  }

  /* ====== قفل ورود ======
     تا وقتی کاربری وارد نشده، بدنهٔ برنامه نه دیده می‌شود و نه کلیک
     می‌گیرد؛ فقط پنجرهٔ ورود باز است و بسته هم نمی‌شود. */
  function applyLoginGate(){
    const on = !currentUser;
    document.documentElement.classList.toggle('locked', on);
    const x = document.getElementById('userModalX');
    if(x) x.hidden = on;
    const bg = document.getElementById('userModal');
    if(bg && on) bg.hidden = false;
  }
  /* ====== نگهبان نشست ======
     ۱) اگر رمز عوض شده یا «خروج از همهٔ دستگاه‌ها» زده شده باشد،
        شمارهٔ نشست روی سرور بالا رفته و این دستگاه خارج می‌شود.
     ۲) بعد از چند روز بی‌استفاده بودن، دوباره رمز خواسته می‌شود. */
  function forceLogout(msg){
    try{ localStorage.removeItem('siteLogM.userEpoch.v1'); localStorage.removeItem('siteLogM.userSeen.v1'); }catch(e){}
    try{ if(window.pushDrop) window.pushDrop(); }catch(e){}
    window.pmTok('');
    applyUser('');
    try{ openUserModal(); }catch(e){}
    if(msg) setTimeout(() => { try{ showDialog('warn','دوباره وارد شوید', msg); }catch(e){} }, 300);
  }
  const idleDaysOf = v => v >= 1 ? Math.min(60, v) : 60;
  async function sessionGuard(){
    if(!currentUser || typeof BACKEND === 'undefined' || BACKEND !== 'supabase') return;
    try{
      const last = +(localStorage.getItem('siteLogM.userSeen.v1') || 0);
      /* دستگاهی که رمز ذخیره کرده هم هر روز باز می‌شود؛ فقط بعد از چند روز بی‌استفادگی دوباره رمز خواسته می‌شود (قانون idleDays: ۱ تا ۶۰؛ خالی یا نامعتبر یعنی ۶۰)
         (نشست سرور هم با هر استفاده تمدید می‌شود: session_sliding.sql) */
      if(last && Date.now() - last > idleDaysOf(pmRule('idleDays', 60)) * 86400000){
        forceLogout('مدتی از سامانه استفاده نشده بود؛ برای امنیت، دوباره وارد شوید.');
        return;
      }
      localStorage.setItem('siteLogM.userSeen.v1', String(Date.now()));
    }catch(e){}
    /* نشست امن (مرحلهٔ ۱ امنیت): اگر سرور این دستگاه را به نام همین
       کاربر نمی‌شناسد (نشست قدیمی بی‌توکن، یا نامی که در مرورگر دستکاری
       شده)، یک بار دوباره ورود خواسته می‌شود. */
    try{
      const tk0 = window.pmTok();
      const w = await pmWhoami();
      if(w && w.v){
        /* در همین فاصله زبانهٔ دیگری دوباره وارد شده: با توکن تازه بررسی نمی‌شود */
        if(window.pmTok() !== tk0) return;
        if(!w.name){
          forceLogout('برای امنیت بیشتر، یک بار دوباره وارد شوید.');
          return;
        }
        /* نامی که سرور می‌شناسد ملاک است (مثلاً بعد از ویرایش نام در مدیریت) */
        if(nameKey(w.name) !== nameKey(window.__realUser || currentUser)){ if(!window.__realUser) applyUser(w.name); return; }
      }
    }catch(e){}
    try{
      /* شمارهٔ نشست در جدول بسته‌ی people_auth است؛ فقط از راه تابع سرور */
      const r = await supaFetch('rpc/session_epoch', {method:'POST', prefer:'return=representation', body:{p_name: window.__realUser || currentUser}});
      const ep = (r && typeof r === 'object' && r.epoch != null) ? +r.epoch : null;
      if(ep == null) return;
      const mine = localStorage.getItem('siteLogM.userEpoch.v1');
      if(mine === null){ localStorage.setItem('siteLogM.userEpoch.v1', String(ep)); return; }   // نشست قدیمی: یک بار ثبت می‌شود
      if(ep > +mine) forceLogout('رمز این حساب عوض شده یا از همهٔ دستگاه‌ها خارج شده است؛ لطفاً دوباره وارد شوید.');
    }catch(e){ /* ستون هنوز ساخته نشده یا شبکه قطع است */ }
  }
  /* وضعیت امنیت سرور: v یعنی مرحلهٔ ۱ اجرا شده؛ locked یعنی جدول‌ها بسته‌اند */
  let pmSec = null;
  async function pmWhoami(){
    try{
      const r = await fetch(SUPA_URL + '/rest/v1/rpc/pm_whoami', {method:'POST',
        headers: Object.assign({'apikey': SUPA_KEY, 'Authorization':'Bearer ' + SUPA_KEY, 'Content-Type':'application/json'},
          window.pmTok() ? {'x-pm-token': window.pmTok()} : {}), body:'{}'});
      if(!r.ok){ pmSec = {v: 0}; return null; }      // مرحلهٔ ۱ هنوز اجرا نشده
      const j = await r.json();
      pmSec = j || {v: 0};
      return j;
    }catch(e){ return null; }
  }
  window.pmWhoami = pmWhoami;

  /* ۸۵۲ — نشست کار با سایت: باز شدن، هنوز اینجاست (هر ۲ دقیقه)، بخش دیده‌شده، رفتن و بستن.
     نام از نشست سرور خوانده می‌شود؛ هر زبانه شناسهٔ جدا دارد. اگر audit_v2.sql اجرا نشده باشد، بی‌صدا هیچ کاری نمی‌کند. */
  (function(){
    let sid = '', off = false, lastSec = '', timer = 0, opened = false, lastPing = 0;
    try{ sid = sessionStorage.getItem('siteLogM.sid.v1') || ''; }catch(e){}
    if(!/^[a-z0-9]{24}$/.test(sid)){ const a = new Uint8Array(12); try{ crypto.getRandomValues(a); }catch(e){ for(let i = 0; i < 12; i++) a[i] = Math.random() * 256; }
      sid = Array.from(a, b => ('0' + b.toString(16)).slice(-2)).join(''); try{ sessionStorage.setItem('siteLogM.sid.v1', sid); }catch(e){} }
    const ok = () => !off && currentUser && window.pmTok && window.pmTok() && !window.__realUser;
    function secNow(){
      try{
        const pg = document.querySelector('#profileModal.pg-mode:not([hidden])');
        if(pg){ const h = pg.querySelector('.pg-title, h2, h3, .pf-name'); if(h && h.textContent.trim()) return h.textContent.trim().slice(0, 40); }
        const t = document.querySelector('#pageTitle .pt-tx'); return t ? t.textContent.trim().slice(0, 40) : '';
      }catch(e){ return ''; }
    }
    function send(op, sec, keep){
      if(!ok()) return;
      let pj = 'p1'; try{ pj = localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){}
      try{
        fetch(SUPA_URL + '/rest/v1/rpc/pm_app_session', {method: 'POST', keepalive: !!keep,
          headers: {'apikey': SUPA_KEY, 'Authorization': 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json', 'x-pm-project': pj, 'x-pm-token': window.pmTok()},
          body: JSON.stringify({p_sid: sid, p_op: op, p_sec: sec || null})})
          .then(r => { if(r.status === 404) off = true; }, () => {});
      }catch(e){}
      lastPing = Date.now();
    }
    function open(){ if(!ok()) return; lastSec = secNow(); send('open', lastSec); opened = true; }
    function tick(){
      if(!ok() || document.hidden) return;
      if(!opened){ open(); return; }
      const s = secNow();
      if(s && s !== lastSec){ lastSec = s; send('view', s); }
      else if(Date.now() - lastPing > 115000) send('ping', '');
    }
    function arm(){ clearInterval(timer); timer = setInterval(tick, 20000); }
    document.addEventListener('visibilitychange', () => {
      if(document.hidden){ if(opened) send('hide', '', true); }
      else { if(opened) send('ping', ''); else open(); }
    });
    addEventListener('pagehide', () => { if(opened) send('close', '', true); });
    document.addEventListener('click', () => { clearTimeout(tick.__t); tick.__t = setTimeout(tick, 1500); }, true);
    setTimeout(() => { tick(); arm(); }, 4000);
    window.pmPresenceEnd = () => { if(opened) send('close', '', true); opened = false; lastSec = '';
      /* کاربر بعدی روی همین زبانه نشست تازه می‌گیرد */
      const a = new Uint8Array(12); try{ crypto.getRandomValues(a); }catch(e){ for(let i = 0; i < 12; i++) a[i] = Math.random() * 256; }
      sid = Array.from(a, b => ('0' + b.toString(16)).slice(-2)).join(''); try{ sessionStorage.setItem('siteLogM.sid.v1', sid); }catch(e){} };
  })();
  setTimeout(() => { if(!currentUser) pmWhoami(); }, 1500);
  setTimeout(sessionGuard, 2500);
  setInterval(sessionGuard, 5 * 60000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) sessionGuard(); });

  function applyUser(name, back){
    setTimeout(() => { try{ xlSync(); }catch(e){} }, 0);
    const vaPrev = window.__realUser ? currentUser : '';
    if(currentUser && String(name || '').trim() !== currentUser) try{ window.pmPresenceEnd && window.pmPresenceEnd(); }catch(e){}
    currentUser = String(name || '').trim();
    /* مشاهده به‌جای کاربر: فقط با خروج یا ورود کاربر دیگر تمام می‌شود؛ بازگردانی همان نام در شروع صفحه آن را نمی‌بندد */
    if(window.__realUser && currentUser !== vaPrev){ window.__realUser = ''; try{ sessionStorage.removeItem(VIEW_AS_K); }catch(e){} }
    if(!currentUser && window.pmTok()){
      /* خروج: نشست روی سرور هم پاک می‌شود؛ اعلان‌های این دستگاه هم قطع می‌شود */
      try{ if(window.pushDrop) window.pushDrop(); }catch(e){}
      const t0 = window.pmTok();
      try{ fetch(SUPA_URL + '/rest/v1/rpc/pm_logout', {method:'POST', headers:{'apikey': SUPA_KEY, 'Authorization':'Bearer ' + SUPA_KEY, 'Content-Type':'application/json', 'x-pm-token': t0}, body:'{}'}).catch(() => {}); }catch(e){}
      window.pmTok('');
    }
    try{ currentUser ? localStorage.setItem(USER_KEY, window.__realUser || currentUser) : localStorage.removeItem(USER_KEY); }catch(e){}
    /* زمان آخرین استفاده از همین ورود شروع می‌شود؛ back یعنی برگشتِ کاربرِ ذخیره‌شده در شروع صفحه، نه ورود،
       وگرنه sessionGuard همیشه زمان تازه می‌دید و خروج خودکار هیچ‌وقت عمل نمی‌کرد */
    try{ if(currentUser && !back) localStorage.setItem('siteLogM.userSeen.v1', String(Date.now())); }catch(e){}
    if(currentUser){ clearTimeout(applyUser.__ps); applyUser.__ps = setTimeout(() => { try{ if(window.pushSync) window.pushSync(); }catch(e){} }, 5000); }

    const eng = document.getElementById('engineerName');
    const adm = document.getElementById('admOwner');
    if(eng) eng.value = currentUser;
    if(adm) adm.value = currentUser;

    // فیلد تهیه‌کننده وقتی کاربر مشخص است لازم نیست
    const f1 = document.getElementById('fieldEngineer');
    const f2 = document.getElementById('fieldAdmOwner');
    if(f1) f1.style.display = currentUser ? 'none' : '';
    if(f2) f2.style.display = currentUser ? 'none' : '';
    // قابِ دور فیلد هم پنهان شود، وگرنه یک مستطیل خالی می‌ماند
    const f2b = document.getElementById('admOwnerBar');
    if(f2b) f2b.style.display = currentUser ? 'none' : '';

    if(typeof refreshWhoChip === 'function') refreshWhoChip();
    if(typeof saveDraft === 'function') saveDraft();
    applyLoginGate();
    if(currentUser) setTimeout(() => { try{ uiMaybeTour(); }catch(e){} }, 900);
    if(currentUser) setTimeout(() => { try{ maybeA2hs(); }catch(e){} }, 2500);
  }

