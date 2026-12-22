  // ---------- رمز عبور ----------
  async function sha256(txt){
    try{
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(txt)));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
    }catch(e){
      // اگر رمزنگاری در دسترس نبود، مقدار ساده‌شده
      return 'plain:' + String(txt);
    }
  }

  /* ====== بررسی و تغییر رمز روی سرور ======
     همهٔ مقایسه‌ها و تغییر رمزها فقط روی سرور انجام می‌شود (bcrypt،
     قفل موقت بعد از ۵ تلاش ناموفق). هیچ هشی به مرورگر نمی‌آید و
     مسیر قدیمیِ خواندن هش از جدول کاربران حذف شده است. */
  const PW_MIN = pmRule('pwMin', 8);
  const USER_EPOCH_KEY = 'siteLogM.userEpoch.v1';
  const IDLE_LOGOUT_DAYS = pmRule('idleDays', 60);
  async function supaRpc(fn, args){
    return await supaFetch('rpc/' + fn, {
      method:'POST', prefer:'return=representation', body: args || {}
    });
  }
  async function authRpc(fn, args){
    try{
      const r = await supaRpc(fn, args);
      return (r && typeof r === 'object') ? r : null;
    }catch(e){ return null; }
  }
  const loginCheck  = (name, hash) => authRpc('login_check', {p_name: name, p_hash: hash});
  /* رمز موقتِ ساخته‌شده روی سرور فقط همین یک بار به ادمین نشان داده می‌شود */
  function pmTempDialog(name, temp, title){
    if(!temp){
      showDialog('ok', title || 'انجام شد', name + ' از همهٔ دستگاه‌ها خارج شد. (به‌روزرسانی امنیتی مرحلهٔ ۳ هنوز اجرا نشده و رمز موقت ساخته نشد.)');
      return;
    }
    try{ navigator.clipboard && navigator.clipboard.writeText(temp).catch(() => {}); }catch(e){}
    showDialog('ok', title || 'رمز موقت', 'رمز موقت ' + name + ':\n\n' + temp + '\n\nاین رمز فقط همین حالا نشان داده می‌شود. آن را حضوری یا با پیام خصوصی به خودش بدهید؛ بار اول ورود باید عوضش کند.');
  }
  async function pmShowTempPass(name, title){
    const r = await authRpc('admin_reset_pass', {p_name: name});
    if(r && r.ok === true) pmTempDialog(name, r.temp, title);
    else showDialog('warn', title || 'انجام شد', name + ' ساخته شد ولی رمز موقت گرفته نشد' + ((r && r.reason === 'denied') ? ': نشست ادمین شما روی سرور شناخته نشد؛ خارج و دوباره وارد شوید و «بازنشانی رمز» را بزنید.' : '. از «بازنشانی رمز» استفاده کنید.'));
  }
  const changePass  = (name, oldHash, newHash) => authRpc('change_pass', {p_name: name, p_old: oldHash || '', p_new: newHash});
  function pwWeakMsg(p){
    if(String(p || '').length < PW_MIN) return 'رمز باید حداقل ' + toFa(PW_MIN) + ' نویسه باشد.';
    if(/^(\d)\1+$/.test(p) || /^(0123|1234|2345|3456|4567|5678|6789)/.test(p) || p === '00000000' || p === '12345678')
      return 'این رمز خیلی ساده است؛ ترکیب دیگری انتخاب کنید.';
    return '';
  }
  function setSessionEpoch(ep){ try{ localStorage.setItem(USER_EPOCH_KEY, String(ep || 0)); }catch(e){} }

  /* فهرست اعضا (نام، سمت، سطح، عکس) روی دستگاه هم نگه داشته می‌شود تا
     از همان لحظهٔ باز شدن برنامه درست باشد.؛ برای همین افراد تازه گاهی
     در فهرست پیام‌ها بودند و گاهی نه. */
  const PEOPLE_CACHE_KEY = 'siteLogM.people.v1';
  let peopleRows = (() => {
    try{ const v = JSON.parse(localStorage.getItem(PEOPLE_CACHE_KEY) || '[]'); return Array.isArray(v) ? v : []; }
    catch(e){ return []; }
  })();
  function pjPeopleFilter(L){ try{ let o = window.__pjPeopleOk ? L.filter(p => p && window.__pjPeopleOk(p.name)) : L;
      /* فضای شرکت: فقط اعضای همان شرکت (ابلاغ، کارتابل، تیم) */
      const cs = window.coSpaceCur ? window.coSpaceCur() : ''; if(cs && window.extPartyOf) o = o.filter(p => p && window.extPartyOf(p.name) === cs);
      return o; }catch(e){ return L; } }
  window.__reFilterPeople = () => { try{ if(!window.__peopleAll) window.__peopleAll = peopleRows.slice(); peopleRows = pjPeopleFilter(window.__peopleAll); }catch(e){} };
  let peopleAt = 0, peopleLoading = null;
  async function loadPeople(force){
    if(peopleLoading) return peopleLoading;
    // بیشتر از هر ۲۰ ثانیه یک بار لازم نیست، مگر صریحاً خواسته شود
    if(force === false && peopleAt && Date.now() - peopleAt < 20000) return peopleRows;
    peopleLoading = (async () => {
      try{
        /* password_hash عمداً در این فهرست نیست. مقایسه و تغییر رمز با
           تابع سمت سرور انجام می‌شود و هیچ هشی از پایگاه‌داده بیرون نمی‌آید. */
        const got = await supaFetch('people?select=name,role,level,avatar_url,must_change,active,pending',
          {prefer:'return=representation'}).catch(() =>
            supaFetch('people?select=name,role,level,avatar_url,must_change,active', {prefer:'return=representation'}));
        if(Array.isArray(got) && got.length){
          /* در پروژه‌ای غیر از پروژهٔ اصلی فقط اعضای همان پروژه (کاربران سامانه مشترک‌اند، ولی هر پروژه افراد خودش را می‌بیند) */
          window.__peopleAll = got;
          peopleRows = pjPeopleFilter(got);
          peopleAt = Date.now();
          try{ await staffLoad(); }catch(e){}
          try{ engListSync(); }catch(e){}
          try{
            localStorage.setItem(PEOPLE_CACHE_KEY, JSON.stringify(got.map(p => ({
              name: p.name, role: p.role || '', level: p.level, avatar_url: p.avatar_url || '',
              active: p.active, pending: p.pending || false}))));
          }catch(e){}
        }
      }catch(e){ /* فهرست قبلی سر جایش می‌ماند */ }
      return peopleRows;
    })();
    try{ return await peopleLoading; }finally{ peopleLoading = null; }
  }
  // بلافاصله بعد از باز شدن برنامه، فهرست تازه از پایگاه‌داده
  setTimeout(() => { loadPeople().then(() => { try{ if(typeof refreshWhoChip === 'function') refreshWhoChip(); }catch(e){} }); }, 300);
  setTimeout(() => { try{ engListSync(); }catch(e){} }, 0);
  const personRow = n => peopleRows.find(p => nameKey(p.name) === nameKey(n));

