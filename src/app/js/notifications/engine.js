  /* ===================== موتور یکپارچهٔ اعلان‌ها =====================
     چهار منبع، یک جریان: موعدها، تلنگرها، نظر و تگ، گزارش نفرستاده.
     همهٔ کارت‌ها یک ساختار و یک رفتار دارند. */

  const FEED_ICON = {
    due:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    nudge:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 01-3.4 0"/></svg>',
    mention: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 006 0v-1a10 10 0 10-4 8"/></svg>',
    comment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 15a2 2 0 01-2 2H8l-4 4V5a2 2 0 012-2h12a2 2 0 012 2z"/></svg>',
    missing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l5 5v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M12 10v4M12 17h.01"/></svg>',
    done:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>',
    critical:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9L2.4 17.5A2 2 0 004.1 20.5h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/></svg>',
    readAll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12.5l4.5 4.5L15 8.5"/><path d="M11.5 16l1 1L21 8.5"/></svg>',
    eye:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    trash:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3"/></svg>',
    check:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    arrow:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>'
  };
  /* «بحرانی» دستهٔ مستقل خودش است، نه یک نوار جدا بالای فهرست. اینطوری
     شمارندهٔ هر کپسول با همان چیزی که نشان داده می‌شود یکی است. */

  /* خوانده‌شده‌های محلی برای مواردی که ردیف دیتابیس ندارند (موعدها) */
  /* یک بار باز و بسته کردن = خوانده‌شده. این نشان ماندگار است و
     به روز وابسته نیست، وگرنه فردا همه‌چیز دوباره تازه می‌شد. */
  /* نسخهٔ کلید عوض شد تا فهرستِ «همه خوانده شد»ی که نسخهٔ قبل
     یکجا ساخته بود دور ریخته شود و شمارنده از نو درست بشمارد. */
  function feedSeenKey(){ return 'siteLogM.feedSeen.v3'; }
  /* ====== وضعیت «خوانده شد» روی سرور ======
     حافظهٔ مرورگر فقط حافظهٔ پنهان است، نه مرجع. مرجع جدول feed_reads
     است که به خودِ شخص وصل می‌شود، پس با مرورگر تازه یا پاک شدن
     داده‌ها از بین نمی‌رود. اگر جدول هنوز ساخته نشده باشد، همه‌چیز
     مثل قبل فقط محلی کار می‌کند و چیزی نمی‌شکند. */
  let feedSrvSeen = new Set();
  let feedSrvOff  = false;

  async function loadFeedReads(){
    if(feedSrvOff || typeof BACKEND === 'undefined' || BACKEND !== 'supabase') return;
    const me = activeUserName();
    if(!me) return;
    /* تا ۴۰۰۰ ردیف است؛ خوانده‌های خودِ کاربر همان لحظه در حافظه می‌نشیند، پس هر ۵ دقیقه کافی است */
    if(loadFeedReads.who === me && Date.now() - (loadFeedReads.at || 0) < 300000) return;
    loadFeedReads.who = me; loadFeedReads.at = Date.now();
    try{
      const rows = await supaFetch('feed_reads?select=fid&person=eq.'
        + encodeURIComponent(me) + '&limit=4000', {prefer:'return=representation'});
      feedSrvSeen = new Set((rows || []).map(x => String(x.fid)));
    }catch(e){ feedSrvOff = true; }
  }

  function pushFeedReads(ids){
    if(feedSrvOff || typeof BACKEND === 'undefined' || BACKEND !== 'supabase') return;
    const me = activeUserName();
    if(!me) return;
    const fresh = (Array.isArray(ids) ? ids : [ids])
      .map(String).filter(x => x && !feedSrvSeen.has(x));
    if(!fresh.length) return;
    fresh.forEach(x => feedSrvSeen.add(x));       // خوش‌بینانه، تا فهرست فوری درست شود
    (async () => {
      try{
        await supaFetch('feed_reads?on_conflict=person,fid', {
          method:'POST',
          prefer:'resolution=ignore-duplicates,return=minimal',
          body: fresh.map(f => ({person: me, fid: f}))
        });
      }catch(e){ feedSrvOff = true; }             // آفلاین یا بی‌جدول؛ نسخهٔ محلی سر جایش است
    })();
  }

  function feedSeenSet(){
    let local = [];
    try{ local = JSON.parse(localStorage.getItem(feedSeenKey()) || '[]'); }catch(e){ local = []; }
    /* شناسه‌های روزانهٔ روزهای گذشته دور ریخته می‌شوند، وگرنه این
       فهرست هر روز بزرگ‌تر می‌شود و بی‌خود در حافظه می‌ماند. */
    const today = 'due:' + todayShamsi() + ':';
    local = local.filter(x => String(x).indexOf('due:') !== 0
                           || String(x).indexOf(today) === 0);
    const st = new Set(local);
    const keepDay = x => String(x).indexOf('due:') !== 0
                      || String(x).indexOf(today) === 0;
    feedSrvSeen.forEach(x => { if(keepDay(x)) st.add(x); });
    feedJustSeen.forEach(x => { if(keepDay(x)) st.add(x); });
    return st;
  }
  /* نوشتن در حافظهٔ مرورگر می‌تواند به‌خاطر پر بودن فضا شکست بخورد.
     تا حالا خطا بی‌سروصدا بلعیده می‌شد و نتیجه‌اش این بود که «خواندم»
     زده می‌شد ولی مورد خوانده‌نشده می‌ماند. حالا اگر جا کم بیاید،
     نصفِ قدیمیِ فهرست دور ریخته می‌شود و دوباره تلاش می‌کند؛ و اگر
     باز هم نشد، false برمی‌گرداند تا صدازننده بتواند خبر بدهد. */
  /* هرچه در همین جلسه «خواندم» خورده، تا پایان جلسه خوانده می‌ماند —
     حتی اگر نوشتن در حافظهٔ مرورگر یا سرور شکست بخورد، یا بارگذاری
     دوبارهٔ فهرست از سرور مقدار تازه را پس بزند. */
  const feedJustSeen = new Set();

  function feedMarkSeen(ids){
    (Array.isArray(ids) ? ids : [ids]).forEach(x => feedJustSeen.add(String(x)));
    pushFeedReads(ids);                 // مرجع، سرور است
    const st = feedSeenSet();
    (Array.isArray(ids) ? ids : [ids]).forEach(x => st.add(String(x)));
    let arr = Array.from(st);
    if(arr.length > 1200) arr = arr.slice(-800);
    for(let i = 0; i < 4 && arr.length; i++){
      try{
        localStorage.setItem(feedSeenKey(), JSON.stringify(arr));
        return true;
      }catch(e){
        arr = arr.slice(Math.ceil(arr.length / 2));   // جا کم است، قدیمی‌ها بروند
      }
    }
    return false;
  }

  /* ====== پاک‌شده‌های امروز ======
     «خوانده شد» با «پاک شد» فرق دارد: خوانده‌شده زیر دکمهٔ مربوطه‌اش
     می‌ماند، ولی پاک‌شده باید کاملاً از فهرست بیرون برود. این فهرست
     روزانه است و بامداد هر روز خودش خالی می‌شود، پس موردی که هنوز
     باز است فردا دوباره یادآوری می‌کند و برای همیشه گم نمی‌شود. */
  const FEED_CLEAR_KEY = 'siteLogM.feedCleared.v1';
  function feedClearedSet(){
    try{
      const j = JSON.parse(localStorage.getItem(FEED_CLEAR_KEY) || '{}');
      if(!j || j.day !== todayShamsi()) return new Set();
      return new Set(j.ids || []);
    }catch(e){ return new Set(); }
  }
  function feedMarkCleared(ids){
    const st = feedClearedSet();
    (Array.isArray(ids) ? ids : [ids]).forEach(x => st.add(String(x)));
    let arr = Array.from(st).slice(-800);
    for(let i = 0; i < 4 && arr.length; i++){
      try{
        localStorage.setItem(FEED_CLEAR_KEY, JSON.stringify({day: todayShamsi(), ids: arr}));
        return true;
      }catch(e){ arr = arr.slice(Math.ceil(arr.length / 2)); }
    }
    return false;
  }

  /* تلنگرها و نظرهای کهنه در فهرست نمی‌آیند. موارد بحرانی و نیاز به
     اقدام از این قاعده مستثنا هستند چون هر بار از روی دادهٔ امروز
     ساخته می‌شوند و همیشه تازه‌اند. */
  /* یک روز: امروز و دیروز دیده می‌شوند و قدیمی‌ترها نه. اینطوری فهرست
     هر روز از نو شروع می‌شود و روی هم تلنبار نمی‌شود، ولی تلنگری که
     دیشب آمده از دست نمی‌رود. */
  const FEED_MAX_AGE_DAYS = 1;

  /* «امروز»، «دیروز»، «۳ روز پیش» از زمان ثبت */
  function feedAgo(stamp){
    if(!stamp) return '';
    const p = (typeof stampParts === 'function') ? stampParts(stamp) : null;
    if(!p) return '';
    const d = new Date(p.y, (p.m || 1) - 1, p.d || 1), t = new Date(); t.setHours(0, 0, 0, 0);
    if(isNaN(d)) return '';
    const n = Math.round((t - d) / 86400000);
    if(n > 3650) return '';
    return n <= 0 ? 'امروز' : n === 1 ? 'دیروز' : toFa(n) + ' روز پیش';
  }
  function feedTooOld(stamp, maxDays){
    if(!stamp) return false;                 // تاریخ ندارد، قضاوت نمی‌کنیم
    const p = (typeof stampParts === 'function') ? stampParts(stamp) : null;
    if(!p) return false;
    const d = new Date(p.y, (p.m || 1) - 1, p.d || 1);
    if(isNaN(d)) return false;
    return ((Date.now() - d.getTime()) / 86400000) > (maxDays || FEED_MAX_AGE_DAYS);
  }

  /* کسانی که سند الان نزدشان است؛ null یعنی همان مسئول خودِ سند */
  /* دارندگان سمت کارفرما (نمایندهٔ کارفرما و زیرمجموعه‌اش) در سامانه؛ اسناد «بررسی کارفرما» نزد این‌هاست
     و اعلان ارسال به کارفرما به خودشان می‌رسد (نه به ثبت‌کننده) */
  function empHolderNames(){
    try{ const P = (typeof ogPeople === 'function') ? ogPeople() : [];
      const L = P.filter(n => { try{ return ogPersonInfo(n).side === 'emp'; }catch(e){ return false; } });
      /* اول سرِ تیم کارفرما (سمتی که بالادست ندارد) */
      return L.sort((a, b) => { const pa = ogPos(ogRoleOf(a)), pb = ogPos(ogRoleOf(b)); return ((pa && pa.up) ? 1 : 0) - ((pb && pb.up) ? 1 : 0); });
    }catch(e){ return []; }
  }
  window.empHolderNames = empHolderNames;
  function admHolders(kind, r){
    if(!r || kind === 'minute' || kind === 'letter') return null;
    const st = String(pick(r,AD.review) || '');
    /* نزد کارفرما یعنی نزد طرف کارفرما، نه شخصی که در چارت اول آمده و در مسیر سند نیست */
    if(st === 'بررسی کارفرما') return ['کارفرما'];
    /* ردِ داخلی دست اصلاح‌کننده است (مسئول سند)، نه بررسی‌کننده‌ها */
    if(st === 'رد داخلی'){ let f = ''; try{ const ro = rjOpenOf(r); f = (ro && ro.fix) || pick(r, AD_OWNER[kind] || AD_OWNER.statement) || ''; }catch(e){} return f ? [f] : null; }
    if(st === 'بررسی داخلی'){
      let w = []; try{ const D = reviewersDoneOf(r); w = (reviewersOf(r) || []).filter(n => !D.has(nameKey(n))); }catch(e){}
      return w.length ? w : null;
    }
    if(/پیمانکار/.test(st) && !/تأیید پیمانکار/.test(st)){ let p = ''; try{ p = admParty(kind, r); }catch(e){} return p ? [p] : null; }
    return null;
  }
  /* سندی که نزد طرف بیرونی است (کارفرما یا پیمانکار): نام آن طرف؛ در فهرست و سربرگ به‌جای مسئول داخلی می‌آید */
  function admExtHolder(kind, r){
    if(!r || (kind !== 'statement' && kind !== 'contract')) return '';
    const st = String(pick(r,AD.review) || '');
    if(st === 'بررسی کارفرما') return 'کارفرما';
    if(/پیمانکار/.test(st) && !/تأیید پیمانکار/.test(st)){ let p = ''; try{ p = admParty(kind, r); }catch(e){} return String(p || '').trim() || 'پیمانکار'; }
    return '';
  }
  window.admExtHolder = admExtHolder;
  /* سند الان دست کیست و چند روز است آنجا مانده؛ برای «موعد گذشته» در اعلان‌ها */
  function admHeldBy(kind, r){
    if(!r) return null;
    const st = String(pick(r,AD.review) || '');
    const ok = (who, d) => (who && d != null && d >= 0) ? {who, days: d} : null;
    try{
      if(kind === 'design'){
        const sn = dsStageNow(r); if(!sn) return null;
        return ok(sn.st === 'نزد مشاور/کارفرما' ? (String(pick(r,AD.dParty) || '').trim() || 'مشاور/کارفرما') : 'دفتر فنی', sn.days);
      }
      if(kind === 'minute' || kind === 'letter') return null;
      if(st === 'بررسی کارفرما') return ok('کارفرما', rvEmployerDays(r));
      if(st === 'رد داخلی'){
        let f = '', d = null; try{ const ro = rjOpenOf(r); f = (ro && ro.fix) || pick(r, AD_OWNER[kind] || AD_OWNER.statement) || ''; d = ro && ro.days != null ? ro.days : admStageDays(r); }catch(e){}
        return ok(String(f || 'مسئول سند').replace(/^(آقای|خانم|مهندس|دکتر)\s+/, ''), d);
      }
      if(st === 'بررسی داخلی'){
        let w = []; try{ const D = reviewersDoneOf(r); w = (reviewersOf(r) || []).filter(n => !D.has(nameKey(n))); if(!w.length) w = reviewersOf(r) || []; }catch(e){}
        return ok(w.length ? w.map(n => String(n).replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '')).slice(0, 2).join('، ') : 'بررسی داخلی', rvInternalDays(r));
      }
      if(/پیمانکار/.test(st)){ let p = ''; try{ p = admParty(kind, r); }catch(e){} return ok(String(p || '').trim() || 'پیمانکار', admStageDays(r)); }
      if(st === 'تأیید داخلی' || st === 'تایید شده') return ok('دفتر فنی', admStageDays(r));
    }catch(e){}
    return null;
  }
  const ADM_FEED_K = ['statement','contract','design'];
  /* جریان کامل اعلان‌ها */
  function buildFeed(){
    const me = activeUserName();
    const mgr = canAny('alert.all');
    const lseen = feedSeenSet();
    let out = [];

    // ---- ۱) موعد نزدیک یا گذشته و هنوز باز ----
    /* هشدار دقیقِ سند (مرحله، کارفرما، پرداخت) اول؛ فهرست بحرانی فقط چیزی را اضافه می‌کند که آنجا نیست */
    const dueSrc = (notifCache.items || []).concat(notifCritical || []);
    const dueIds = new Set();
    /* ۸۸۵: سندی که هشدار دقیق خودش را دارد (مثلاً «منتظر تأیید داخلی» با کلید id|rv) از فهرست بحرانی دوباره نمی‌آید؛
       پیش‌تر یک صورت وضعیت دو اعلان با دو عنوان می‌گرفت */
    const admHas = new Set(), critSet = new Set(notifCritical || []);
    dueSrc.forEach(x => {
      if(x && critSet.has(x) && x.kind && x.kind !== 'task' && admHas.has(x.kind + ':' + String(x.id))) return;
      // یک مورد می‌تواند بیش از یک هشدار داشته باشد (مثلاً هم تسویه‌نشده
      // هم منتظر بررسی)، پس کلید یکتا از tag می‌آید نه از شناسهٔ خام
      const key = String((x && (x.tag || x.id)) || '');
      /* یکتایی با نوع سند: شمارهٔ هر نوع سند از ۱ شروع می‌شود و بند صورتجلسه با صورت وضعیتِ هم‌شماره یکی گرفته می‌شد و از اعلان‌ها می‌افتاد */
      const dk = String((x && x.kind) || '') + ':' + key;
      if(!x || !x.id || !key || dueIds.has(dk)) return;
      /* «مالِ من» یعنی مسئولش باشم، یا در بررسی داخلی‌اش، یا فعالیت
         به نامم. موارد بقیه فقط برای سطح ۱ و ۲ ساخته می‌شوند و در
         بخش «نیاز به اقدام» نمی‌آیند — فقط در نوار بحرانی. */
      /* سندی که نزد کارفرما یا پیمانکار است کارِ مسئول داخلی نیست (توپ در زمین طرف بیرونی است)؛ فقط برای مدیران بحرانی است */
      let extHeld = x.side === 'employer';
      if(!extHeld && (x.kind === 'statement' || x.kind === 'contract')){ try{ const a0 = (adminAll || []).find(a => a.kind === x.kind && String(pick(a.row,AD.id)) === String((x.row && x.row.__admId) || x.id)); extHeld = !!(a0 && admExtHolder(x.kind, a0.row)); }catch(e){} }
      const mineItem = !extHeld && ((x.who && nameKey(x.who) === nameKey(me))
        || (x.avatars || []).some(n => nameKey(n) === nameKey(me)));
      /* موارد بقیه فقط وقتی وارد فهرست می‌شوند که بحرانی باشند و
         بیننده سطح ۱ یا ۲ باشد. غیر از این ساخته نمی‌شوند، وگرنه
         شمرده می‌شدند ولی هیچ‌جا دیده نمی‌شدند. */
      /* بند صورتجلسهٔ نزدیک موعد هم برای مدیر تصویر پروژه است (زبانهٔ «پروژه»)، نه فقط گذشته از موعد */
      if(!mineItem && !(mgr && (x.level === 'hot' || x.kind === 'minute'))) return;
      /* شناسهٔ اعلان (fid) همان قبلی می‌ماند تا خوانده‌شده‌ها دوباره تازه نشوند؛ فقط در برخورد دو نوع، نوع هم در آن می‌آید */
      const fkey = dueIds.has('@' + key) ? dk : key; dueIds.add(dk); dueIds.add('@' + key);
      if(!critSet.has(x) && x.kind && x.kind !== 'task') admHas.add(x.kind + ':' + String(x.id));
      /* موعد گذشته و سند دست کسی است: «دست کارفرما · N روز» */
      let held = null;
      if(ADM_FEED_K.indexOf(x.kind) !== -1){
        try{ const aid = String((x.row && x.row.__admId) || x.id); const a0 = (adminAll || []).find(a => a.kind === x.kind && String(pick(a.row,AD.id)) === aid); held = a0 && admHeldBy(x.kind, a0.row); }catch(e){}
        try{ if(held && nameKey(held.who) === nameKey(String(me || '').replace(/^(آقای|خانم|مهندس|دکتر)\s+/, ''))) held = Object.assign({}, held, {who: 'شما'}); }catch(e){}
      }
      /* کارِ خودم: هر بامداد دوباره تازه (تا حل نشده یادم بماند).
         بحرانیِ دیگران (نظارتی): یک بار خوانده = خوانده؛ فقط وقتی مرحله‌اش عوض شود دوباره تازه می‌شود. */
      const fid0 = mineItem ? ('due:' + todayShamsi() + ':' + fkey) : ('crit:' + fkey + ':' + normName(String((held ? 'نزد ' + held.who : x.stage) || '')) + (x.kind === 'minute' ? ':' + (x.level === 'hot' ? 'late' : 'near') : ''));
      out.push({
        cat:'due', fid: fid0,
        level: x.level === 'hot' ? 'hot' : 'warm',
        side: x.side || '',                    // 'employer' = بحرانی به حساب کارفرما
        who: x.who || '', avatars: x.avatars || null, title: x.title || 'مورد باز',
        stageDays: held ? held.days : (x.stageDays == null ? null : x.stageDays), stage: held ? 'نزد ' + held.who : (x.stage || ''),
        od: (function(){ const v = [x.od, held && held.days, x.stageDays].find(v => typeof v === 'number' && isFinite(v)); return v == null ? null : v; })(),
        text: x.note || '', time:'', tFa:'',
        // باید همان کلیدی باشد که در fid رفته؛ برای هشدارهایی که tag
        // دارند (مثل بررسی داخلی) این دو یکی نبودند و «خواندم» هیچ‌وقت
        // اثر نمی‌کرد
        seen: lseen.has(fid0),
        goto:{kind: x.kind || '', id: x.id, who: x.who || ''},
        canRemind: mgr && !!x.who && !mineItem,
        mine: mineItem
      });
    });

    /* ابلاغ مشترک: برای هر گیرنده یک فعالیت جدا ساخته می‌شود، پس موعدِ
       گذشته برای هر نفر یک اعلان می‌ساخت. موارد هم‌عنوان و هم‌دلیل از
       نوع فعالیت یک کارت می‌شوند، با عکس و نام همهٔ مسئول‌ها. */
    (function(){
      const TK = ['task','tasks','activity','فعالیت','general',''];
      const groups = new Map(), keep = [];
      out.forEach(x => {
        if(x.cat !== 'due' || TK.indexOf(String((x.goto && x.goto.kind) || '')) === -1){ keep.push(x); return; }
        const k = [normName(x.title || ''), String(x.text || ''), x.level, x.side || ''].join('|');
        if(!groups.has(k)){ groups.set(k, x); keep.push(x); return; }
        const g = groups.get(k);
        if(!g.__members) g.__members = [g];
        g.__members.push(x);
      });
      keep.forEach(g => {
        if(!g.__members) return;
        const ms = g.__members;
        const names = [];
        ms.forEach(m => (m.avatars && m.avatars.length ? m.avatars : [m.who]).forEach(n => { if(n && !names.some(y => nameKey(y) === nameKey(n))) names.push(n); }));
        /* «من» اگر بین مسئول‌ها باشم، کارت به مورد خودم می‌رود */
        const mineM = ms.find(m => m.mine);
        const base = mineM || g;
        g.avatars = names; g.who = names[0] || g.who;
        g.goto = base.goto; g.mine = ms.some(m => m.mine);
        g.fid = (ms.some(m => m.mine) ? 'due:' + todayShamsi() : 'crit') + ':grp:' + ms.map(m => String(m.goto && m.goto.id)).sort().join(',');
        g.seen = ms.every(m => m.seen) || lseen.has(g.fid);
        const others = names.filter(n => nameKey(n) !== nameKey(me));
        g.canRemind = mgr && others.length > 0;
        g.remindWho = others.join('|');
        delete g.__members;
      });
      out = keep;
    })();

    // ---- ۲) تلنگرهایی که به من زده‌اند ----
    const hseDup = new Set();
    (notifCache.nudges || []).forEach(r => {
      if(pick(r,N.kind) === MISS_KIND) return;
      if(isRemindRow(r)){
        if(!remindDue(r)) return;
        const rp = remindParts(r) || {};
        out.push({
          cat:'nudge', fid:'nd:' + pick(r,N.id), nid: pick(r,N.id), level:'warm',
          who: pick(r,N.from) || '', title: 'یادآور' + (rp.time ? ' — ساعت ' + toFa(rp.time) : ''),
          text: pick(r,N.msg) || '', time: pick(r,N.time),
          seen: pick(r,N.state) === 'خوانده‌شده' || lseen.has('nd:' + pick(r,N.id)),
          reply: nameKey(pick(r,N.from)) === nameKey(me) ? '' : (pick(r,N.from) || ''), forMe: true
        });
        return;
      }
      if(isMentionRow(r)){
        const t0 = String(pick(r,N.title) || '').replace(CM_SEP + 'TAG', '');
        const parts = t0.split(CM_SEP);
        const legacy = pick(r,N.kind) !== MENTION_KIND;
        const target = legacy ? pick(r,N.kind) : parts[0];
        const itTitle = legacy ? parts[0] : (parts[1] || '');
        out.push({
          cat:'mention', fid:'nd:' + pick(r,N.id), nid: pick(r,N.id), level:'info', openCm: true,
          who: pick(r,N.from) || '', title: 'شما را در نظرات نام برد' + (itTitle ? ' — ' + itTitle : ''),
          text: String(pick(r,N.msg) || '').replace(/^در نظرات شما را تگ کرد:\s*/, ''), time: pick(r,N.time),
          seen: pick(r,N.state) === 'خوانده‌شده' || lseen.has('nd:' + pick(r,N.id)),
          goto:{kind: target || '', id: pick(r,N.itemId) || '', who: ''},
          reply: pick(r,N.from) || '', forMe: true
        });
        return;
      }
      /* اعلان HSE — عنوان روشن (نوع رخداد، محل)، شدت، پیمانکار؛ هر گزارش یک بار */
      if(pick(r,N.kind) === 'ایمنی'){
        const code = String(pick(r,N.itemId) || ''), dk = code + '|' + nameKey(pick(r,N.from));
        if(code && hseDup.has(dk)) return; hseDup.add(dk);
        const L = String(pick(r,N.msg) || '').split('\n'), H = (L[0] || '').split(' · ').map(t => t.trim()).filter(Boolean);
        const SV = {'جزئی':'low', 'متوسط':'mid', 'شدید':'high'}, svT = H.slice(1).find(t => SV[t]) || '';
        let zone = '', ctr = '';
        if(H.length === 4){ zone = H[2] === '—' ? '' : H[2]; ctr = H[3] === '—' ? '' : H[3]; }
        else { const rest = H.slice(1).filter(t => t !== svT && t !== '—');
          try{ ctr = rest.find(t => window.isContractorName && window.isContractorName(t)) || ''; }catch(e){}
          if(!ctr && rest.length > 1) ctr = rest[rest.length - 1];
          zone = rest.find(t => t !== ctr) || ''; }
        out.push({cat:'nudge', fid:'nd:' + pick(r,N.id), nid: pick(r,N.id),
          hse: {typ: H[0] || 'رخداد ایمنی', sev: SV[svT] || '', svT, zone, ctr, code},
          level: SV[svT] === 'high' ? 'hot' : 'warm',
          who: pick(r,N.from) || '', title: (H[0] || 'رخداد ایمنی') + (zone ? ' در ' + zone : ''),
          text: L.slice(1).map(t => t.trim()).filter(Boolean).join(' · '), time: pick(r,N.time),
          seen: pick(r,N.state) === 'خوانده‌شده' || lseen.has('nd:' + pick(r,N.id)),
          goto:{kind:'ایمنی', id: code, who: pick(r,N.to) || ''},
          reply: pick(r,N.from) || '', forMe: true});
        return;
      }
      const pr = cmParts(r);
      const isDone = pick(r,N.kind) === DONE_KIND;
      out.push({
        cat: isDone ? 'done' : 'nudge',
        fid: 'nd:' + pick(r,N.id), nid: pick(r,N.id),
        level: isDone ? 'info' : (ndParse(pick(r,N.msg)).urg === 'فوری' ? 'hot' : 'warm'),
        /* در تلنگرِ تگ، عنوان به‌شکل «عنوان⟂TAG» ذخیره می‌شود. */
        who: pick(r,N.from) || '',
        title: pr.itemTitle || pr.target
               || String(pick(r,N.title) || '').replace(CM_SEP + 'TAG', '').split(CM_SEP)[0]
               || 'تلنگر',
        text: (function(){ const p = ndParse(pick(r,N.msg)); return (p.urg ? p.urg + ' · ' : '') + p.text + (p.dl ? ' · مهلت: ' + p.dl : ''); })(),
        urg: ndParse(pick(r,N.msg)).urg,
        /* واگذاری خودکار بررسی/اصلاح سند: جملهٔ خودش را دارد، نه «یادآوری فرستاد» */
        asg: (function(){ const m = String(pick(r,N.msg) || ''); return /بررسی داخلی این مورد را به شما سپرد/.test(m) ? 'rv' : /برای اصلاح به شما سپرد/.test(m) ? 'fix' : /مسئولیت این مورد را به شما سپرد/.test(m) ? 'own' : /این مورد را برای بررسی داخلی ابلاغ کرد/.test(m) ? 'ntf' : ''; })(),
        time: pick(r,N.time),
        /* پرداخت و … — تاریخ خودِ رویداد (نه روز ثبتش) از متن پیام: «… در ۱۴۰۵/۰۷/۱۱ واریز شد» */
        evDate: isDone ? feedEvDate(pick(r,N.msg)) : '', evLbl: isDone && /پرداخت|واریز|تسویه/.test(String(pick(r,N.title) || '') + String(pick(r,N.msg) || '')) ? 'تاریخ پرداخت' : 'تاریخ رویداد',
        seen: pick(r,N.state) === 'خوانده‌شده' || lseen.has('nd:' + pick(r,N.id)),
        goto:{kind: isDone ? (/^(statement|contract)$/.test(pr.target) ? pr.target : 'task') : (pick(r,N.kind) || ''),
              id: pick(r,N.itemId) || '', who: pick(r,N.to) || ''},
        reply: pick(r,N.from) || '', forMe: true   // تلنگر همیشه به خودِ من زده شده
      });
    });

    /* ---- ۳) نظر، پاسخ و تگ ----
       وقتی کسی در یک نظر شما را تگ می‌کند، دو ردیف در پایگاه‌داده ساخته می‌شود:
       خودِ نظر و یک تلنگر با همان متن. تا حالا هر دو در اعلان‌ها می‌آمدند.
       اینجا اگر تلنگری با همان فرستنده، همان مورد و همان متن آمده باشد،
       ردیفِ نظر حذف می‌شود و فقط تلنگر می‌ماند. */
    const nudgeKeys = new Set();
    out.forEach(x => {
      if(x.cat !== 'nudge' && x.cat !== 'mention') return;
      nudgeKeys.add(nameKey(x.who) + '|' + String(x.goto && x.goto.id || '') + '|' + String(x.text || '').trim());
    });
    (notifCache.comments || []).forEach(r => {
      if(cmIsAuto(r)) return;
      const dupKey = nameKey(pick(r,N.from)) + '|' + String(pick(r,N.itemId) || '')
                   + '|' + String(pick(r,N.msg) || '').trim();
      if(nudgeKeys.has(dupKey)) return;
      const pr = cmParts(r);
      const isTag = String(pick(r,N.title) || '').indexOf(CM_SEP + 'TAG') !== -1;
      out.push({
        cat:'comment', fid: 'cm:' + pick(r,N.id),
        nid: (nameKey(pick(r,N.to)) === nameKey(me)) ? pick(r,N.id) : null,
        level:'info', openCm: true,
        who: pick(r,N.from) || '',
        title: (isTag ? 'شما را تگ کرد' : (pr.parent ? 'به نظر شما پاسخ داد' : 'نظر تازه'))
               + (pr.itemTitle ? ' — ' + pr.itemTitle : ''),
        text: pick(r,N.msg) || '', time: pick(r,N.time),
        /* ردیف نظر در پایگاه‌داده مشترک است و ستون «خوانده‌شده»اش یکی
           بیشتر نیست. اگر به آن تکیه می‌کردیم، خواندنِ یک نفر برای
           همه خوانده حساب می‌شد. پس ستون سرور فقط وقتی معتبر است که
           نظر مستقیماً به خودِ من مربوط باشد؛ در بقیهٔ موارد نشانِ
           محلی همین دستگاه ملاک است. */
        seen: ((nameKey(pick(r,N.to)) === nameKey(me)
                && pick(r,N.state) === 'خوانده‌شده')
               || lseen.has('cm:' + pick(r,N.id))),
        goto:{kind: pr.target || '', id: pick(r,N.itemId) || '', who: pick(r,N.to) || ''},
        reply: pick(r,N.from) || '', forMe: !!r.__forMe
      });
    });

    // ---- ۴) نقص گزارش ----
    const siteOn = (() => { try{ return !window.pjSiteOn || window.pjSiteOn(); }catch(e){ return true; } })();
    const isRequired = n => siteOn && REQUIRED_REPORTERS.some(x => nameKey(x) === nameKey(n)) && (() => { try{ return !window.__pjPeopleOk || window.__pjPeopleOk(n); }catch(e){ return true; } })();
    let missRows = ((typeof nudgeCache !== 'undefined' ? nudgeCache.rows : []) || [])
      .filter(r => pick(r,N.kind) === MISS_KIND
        && !(typeof missResolved !== 'undefined'
             && missResolved.has(String(pick(r,N.title) || ''))));
    /* فقط گزارش‌های سه روز اخیر. نقص گزارشِ قدیمی‌تر دیگر قابل اقدام
       نیست و نه در زنگوله می‌آید نه در کارت‌های فعالیت. */
    missRows = missRows.filter(r => {
      const d0 = String(pick(r,N.title) || '').split(' — ')[1] || '';
      const ago = daysSince(d0);
      return ago != null && ago >= 0 && ago <= MISS_BACK_DAYS;
    });
    /* چه کسی نقص گزارش دیگران را می‌بیند: سطح‌های مجاز (پیش‌فرض ۱ و ۲)
       و هر کسی با سمت مدیریت پروژه یا سرپرست کارگاه — حتی اگر سطحش در
       پنل چیز دیگری ثبت شده باشد. */
    const missMgr = (() => {
      /* اجازهٔ «دیدن نقص گزارش دیگران» (با سطح، سمت یا استثنای فردی) */
      try{ return can('notif.missing'); }catch(e){ return mgr; }
    })();

    /* یک اعلانِ «گزارش نفرستاده» برای خودِ شخص و برای هر مدیر یک ردیف جدا
       دارد. اینجا بر اساس عنوان (تاریخ + نام) یکتا می‌شود تا تکرار نشود. */
    const missSeenTitles = new Set();
    missRows.forEach(r => {
      const title0 = String(pick(r,N.title) || '');
      const parts = title0.split(' — ');
      const subject = (parts[2] || '').trim();        // نامِ کسی که گزارش نداده
      // فقط سه نفرِ موظف؛ ردیف‌های قدیمیِ بقیه نادیده گرفته می‌شوند
      if(!subject || !isRequired(subject)) return;
      const to = pick(r,N.to) || '';
      const mineMiss = nameKey(subject) === nameKey(me);
      if(!mineMiss && !missMgr) return;
      // کلید یکتا: روز + نام. دو ردیف با نگارش متفاوتِ عنوان هم یکی می‌شوند.
      const uk = dayKey(parts[1] || '') + '|' + nameKey(subject);
      // اگر بعداً گزارش داده، اعلان اصلاً نمایش داده نمی‌شود
      if(typeof reportedSet !== 'undefined' && reportedSet.has(uk)) return;
      if(missSeenTitles.has(uk)) return;
      missSeenTitles.add(uk);
      out.push({
        cat:'missing', fid: 'ms:' + uk, nid: mineMiss ? pick(r,N.id) : null,
        rowId: pick(r,N.id), forMe: mineMiss,
        level:'hot', who: subject || to,
        title: mineMiss ? 'گزارش شما ثبت نشده'
                        : ('نقص گزارش — ' + (subject || to)),
        text: (parts[1] ? 'تاریخ ' + parts[1] : '') + (pick(r,N.msg) ? ' — ' + pick(r,N.msg) : ''),
        time: pick(r,N.time),
        seen: lseen.has('ms:' + uk)
              || (mineMiss && pick(r,N.state) === 'خوانده‌شده'),
        /* زدن اعلان «گزارش ثبت نشده»: خود شخص به فرم گزارش همان روز، مدیر به گزارش روزانهٔ همان روز */
        goto:{kind: 'daily', id: parts[1] || '', who: subject || to},
        canRemind: missMgr && !mineMiss,
        remindWho: subject || to, remindDate: parts[1] || '',
        mine: mineMiss
      });
    });

    // تازه‌ها بالا، بعد بر اساس زمان
    const gone = feedClearedSet();
    /* سپردن بررسی یا اصلاح یک سند تا وقتی کار سر جایش است می‌ماند (ndStale خودش بعد از انجام برش می‌دارد)؛
       تلنگر نخوانده تا یک هفته؛ بقیه همان امروز و دیروز */
    const ndKeep = x => x.cat === 'nudge' && !!x.asg;
    out = out.filter(x =>
      (x.cat !== 'nudge' && x.cat !== 'comment' && x.cat !== 'mention') || ndKeep(x)
      || (!x.seen && x.cat !== 'comment' ? !feedTooOld(x.time, 7) : !feedTooOld(x.time)));
    /* ترتیب: نخوانده‌ها بالا، بعد شدت (بحرانی پیش از هشدار پیش از خبر)،
       و در آخر تازه‌ترین. مورد بحرانیِ خوانده‌شده نباید بالای یک تلنگر
       نخوانده بنشیند، برای همین «خوانده‌نشده» اول می‌آید. */
    const rank = l => (l === 'hot' ? 0 : (l === 'warm' ? 1 : 2));
    /* کارهای سازمان من (کارهایی که ادمین سازمان سپرده؛ از همهٔ پروژه‌ها) */
    try{ (window.orgFeedItems ? window.orgFeedItems(lseen) : []).forEach(x => out.push(x)); }catch(e){}
    // دستهٔ نمایشی: هر مورد بحرانیِ غیرِ «نقص گزارش» به دستهٔ بحرانی می‌رود
    out.forEach(x => {
      /* بحرانیِ خودم در «نیاز به اقدام من» می‌ماند (با نشان بحرانی)؛ فقط موارد دیگران «بحرانی‌های پروژه» است */
      x.dcat = (((x.level === 'hot') || (x.cat === 'due' && !x.mine && x.goto && x.goto.kind === 'minute')) && x.cat !== 'missing' && x.cat !== 'done' && !(x.cat === 'due' && x.mine) && x.cat !== 'nudge' && x.cat !== 'mention' && x.cat !== 'comment')
        ? 'critical' : x.cat;
    });
    return out.filter(x => !gone.has(String(x.fid))).sort((a,b) => {
      if(a.seen !== b.seen) return a.seen ? 1 : -1;
      if(rank(a.level) !== rank(b.level)) return rank(a.level) - rank(b.level);
      return String(b.time || '').localeCompare(String(a.time || ''));
    });
  }

  /* برچسب دکمهٔ دوم بر اساس نوعِ واقعیِ مورد، نه حدس */
  function feedGoLabel(g){
    const k = String((g && g.kind) || '').trim(), id = String((g && g.id) || '');
    const ADMK = ['statement','contract','letter','minute','design'];
    if(ADMK.indexOf(k) !== -1) return 'در دفتر فنی';
    if(/^(prc|proc|procurement|تدارکات)$/.test(k)) return 'در تدارکات';
    try{ if(id && (adminAll || []).some(a => String(pick(a.row,AD.id)) === id)) return 'در دفتر فنی'; }catch(e){}
    try{
      const t = (tasksAll || []).find(r => String(pick(r,T.id) || r.__admId || '') === id);
      if(t && t.__adm) return 'در دفتر فنی';
      if(t && String(pick(t,T.side) || '').trim() === 'تدارکات') return 'در تدارکات';
    }catch(e){}
    return 'در فعالیت‌ها';
  }
  function feedEmptyHtml(title, sub){
    return '<div class="fz-empty fz2e">'
      + '<div class="fze-art" aria-hidden="true">'
      +   '<span class="fze-ring"></span><span class="fze-ring r2"></span>'
      +   '<span class="fze-bell">' + FEED_ICON.nudge + '</span>'
      +   '<span class="fze-ok">' + FEED_ICON.check + '</span>'
      + '</div>'
      + '<b>' + title + '</b><span class="s">' + sub + '</span></div>';
  }
  function feedSkelHtml(){
    let h = '<div class="fz-skels" aria-busy="true">';
    for(let i = 0; i < 4; i++){
      h += '<div class="fz-skel" style="--i:' + i + '"><span class="sk-ic"></span>'
        + '<span class="sk-lines"><i></i><i></i><i class="s"></i></span></div>';
    }
    return h + '</div>';
  }
  const FEED_COLOR = {critical:'var(--alert)', done:'var(--ok)', due:'#c0703a',
    nudge:'var(--warn)', mention:'#6d5bb5', comment:'#2f6f8f', missing:'#a3485a', mine:'#3f7a52'};

  /* فهرست اعلان‌ها تکه‌تکه: هر بخش ۲۵ کارت اول، بقیه با «نمایش بیشتر» */
  const feedLim = {};
  let feedCat = '';        // دستهٔ انتخاب‌شده در فیلتر؛ خالی یعنی همه
  const isMgrView = () => canAny('deck.manager');
  /* اعلان‌ها بی‌پرش: فقط وقتی چیزی واقعاً عوض شده دوباره کشیده می‌شود،
     محل اسکرول می‌ماند، و انیمیشن ورود فقط بار اولِ هر بار باز شدن
     است. */
  function notifPaint(body, html){
    if(body.__h === html) return;
    const sc = [body, body.parentElement].filter(Boolean).map(el => [el, el.scrollTop]);
    const first = !body.__h;
    if(first) body.innerHTML = html; else uiView(body, html);
    body.__h = html;
    body.classList.toggle('fz-calm', !first);
    sc.forEach(([el, t]) => { if(t) el.scrollTop = t; });
  }
  function renderNotif(){
    const body = document.getElementById('notifBody');
    if(!body) return;
    const feed = buildFeed();
    feedCache = feed;
    feed.forEach(x => { x.__grp = null; });
    { const sb = document.getElementById('notifSet'); if(sb){ sb.classList.toggle('on', feedView === 'set'); sb.setAttribute('aria-pressed', feedView === 'set'); } }
    if(feedView === 'set'){
      const sub0 = document.getElementById('notifSub'); if(sub0) sub0.textContent = 'تنظیمات اعلان‌ها';
      notifPaint(body, feedSetHtml());
      return;
    }
    const fresh = feedShown(feed).filter(x => !x.seen).length;
    const sub = document.getElementById('notifSub');
    if(sub) sub.textContent = !feed.length ? 'فهرست خالی است'
      : (fresh ? toFa(fresh) + ' مورد تازه از ' + toFa(feed.length) : 'همه خوانده شده‌اند');
    const bgm = document.getElementById('notifModal');
    if(bgm) bgm.classList.toggle('has-fresh', !!fresh);

    if(!feed.length){
      notifPaint(body, feedEmptyHtml('چیزی برای رسیدگی نیست',
        'هر تلنگر، نظر یا موعدِ نزدیک اینجا می‌آید.'));
      return;
    }

    /* ۸۴۶: دو زبانه — «برای من» (سندها و پیام‌ها ردیفی، کارها در بسته‌های جمع‌شونده) و «پروژه» (بحرانی‌های دیگران در بسته‌های نوع سند) */
    const visible = x => feedShowSeen || !x.seen || feedKeep.has(String(x.fid));
    const shownAll = feedShown(feed);
    /* ۸۴۹: «پروژه» تصویر کامل بحرانی‌های پروژه است؛ برای مدیران موارد بحرانیِ خودشان (بندی که پیگیرش هستند، کار اجرایی به نامشان) هم اینجا می‌آید، بی‌آنکه از «برای من» کم شود */
    const mgrV = canAny('alert.all');
    const critAll = shownAll.filter(x => x.dcat === 'critical' || (mgrV && x.cat === 'due' && x.mine && (x.level === 'hot' || (x.goto && x.goto.kind === 'minute'))));
    const crit = critAll.filter(x => window.feedCritOk(x)), execN = critAll.length - crit.length;
    const meAll = shownAll.filter(x => x.dcat !== 'critical');
    const meNew = meAll.filter(x => !x.seen && x.cat !== 'done').length;
    if(sub) sub.textContent = meNew ? toFa(meNew) + ' اعلان تازه' : (meAll.length ? 'همه خوانده شده‌اند' : 'اعلان تازه‌ای نیست');
    if(feedTab !== 'crit') feedTab = 'me';
    if(feedTab === 'crit' && !critAll.length) feedTab = 'me';
    let h = '';
    if(critAll.length) h += '<div class="nr-tabs" role="tablist">'
      + '<button type="button" role="tab" class="nr-tab' + (feedTab === 'me' ? ' on' : '') + '" data-ftab="me">برای من' + (meNew ? '<i>' + toFa(meNew) + '</i>' : '') + '</button>'
      + '<button type="button" role="tab" class="nr-tab crit' + (feedTab === 'crit' ? ' on' : '') + '" data-ftab="crit">پروژه<i>' + toFa(crit.length) + '</i></button>'
      + '</div>';
    const tsOf = x => { const t = x.time ? Date.parse(String(x.time)) : NaN; return isFinite(t) ? t : 0; };
    const odOf = x => fpkOd(x);
    let idx = 0;
    if(feedTab === 'crit'){
      const on = feedExecOn();
      const byK = new Map(); crit.forEach(x => { const k = (x.goto && x.goto.kind) || 'other'; const kk = FEED_DOC_K.indexOf(k) !== -1 ? k : 'exec'; if(!byK.has(kk)) byK.set(kk, []); byK.get(kk).push(x); });
      h += '<div class="nr-bar"><label class="nr-sw"><input type="checkbox" data-fexec="1"' + (on ? ' checked' : '') + '><i></i>نمایش موارد اجرایی' + (!on && execN ? ' <small>(' + toFa(execN) + ' پنهان)</small>' : '') + '</label>'
        + '<button type="button" class="nr-lk" data-fzdeck="x-hot">مرور در کارت‌ها ›</button></div>';
      if(!crit.length) h += feedEmptyHtml('مورد بحرانی نیست', execN ? 'موارد اجرایی پنهان‌اند؛ با کلید بالا نمایش داده می‌شوند.' : 'سندی از موعد یا مرحله‌اش عقب نمانده است.');
      byK.forEach(L => L.sort((a, b) => odOf(b) - odOf(a) || String(a.title).localeCompare(String(b.title), 'fa')));
      Array.from(byK.entries()).sort((a, b) => (a[0] === 'design') - (b[0] === 'design') || (a[0] === 'minute') - (b[0] === 'minute') || odOf(b[1][0]) - odOf(a[1][0]) || b[1].length - a[1].length).forEach(([k, L]) => {
        const grpBy = k === 'exec' ? (x => { const w = String(x.who || (x.goto && x.goto.who) || '').trim(); return [w || 'بدون مسئول', w, 'ctr']; })
          : k === 'minute' ? (x => { const w = String(x.who || (x.goto && x.goto.who) || '').trim(); return [w || 'بدون مسئول', w, 'ctr']; })
          : (x => { const s = String(x.stage || '').trim(); const hd = /^نزد /.test(s) ? s : s ? 'در مرحلهٔ «' + s + '»' : 'سایر'; const w = /^نزد /.test(s) ? s.replace(/^نزد\s+/, '') : ''; return [hd, w, 'p']; });
        const late = L.filter(x => odOf(x) > 0).length, mx = odOf(L[0]);
        const lbl = k === 'exec' ? 'کارهای اجرایی عقب‌افتاده' : k === 'minute' ? 'بندهای صورتجلسه' : (FEED_KIND_LBL_PL[k] || FEED_KIND_LBL[k] || 'سایر');
        const subT = [late ? '<em>' + toFa(late) + ' عقب</em>' : '', k === 'minute' && L.length - late ? toFa(L.length - late) + ' نزدیک موعد' : '', mx > 0 ? 'بیشترین ' + (mx >= 60 ? faDur(mx) : toFa(mx) + ' روز') : '', toFa(new Set(L.map(x => grpBy(x)[0])).size) + (k === 'exec' || k === 'minute' ? ' مسئول' : ' مرحله')].filter(Boolean).join(' · ');
        h += fpkHtml({key: 'c:' + k, kind: k === 'exec' ? 'exec' : k, title: lbl, sub: subT, L, groupBy: grpBy, n: L.length, bar: [late, L.length - late], next: () => idx++});
      });
    } else {
      /* ردیف‌های سند و پیام (هر سند یک ردیف) جدا از کارها؛ کارها در چهار بسته */
      const pkOf = x => feedPackOf(x);
      const thr = meAll.filter(x => !pkOf(x));
      const grpN = {}, grpK = new Set();
      thr.forEach(x => { const g = feedGrpOf(x); if(x.seen) return; const k = feedDocKey(x); if(k){ if(grpK.has(g + '|' + k)) return; grpK.add(g + '|' + k); } grpN[g] = (grpN[g] || 0) + 1; });
      /* ۸۷۰: کاشی‌های فیلتر بالای اعلان‌ها برداشته شد — فقط خود اعلان‌ها */
      if(feedCat) feedCat = '';
      const P = {exec: [], minute: [], site: [], news: []};
      meAll.filter(visible).forEach(x => { const k = pkOf(x); if(k && P[k]) P[k].push(x); });
      const execLate = P.exec.filter(x => fpkOd(x) > 0).length;
      const mineSeen = meAll.filter(x => x.seen && x.cat !== 'done').length;
      h += '<div class="nr-bar">'
        + (meNew ? '<button type="button" class="nr-lk" id="fReadAll">' + FEED_ICON.readAll + 'خواندن همه</button>' : '')
        + (mineSeen ? '<button type="button" class="nr-lk' + (feedShowSeen ? ' on' : '') + '" id="fToggleSeen">' + (feedShowSeen ? 'پنهان کردن خوانده‌شده‌ها' : 'خوانده‌شده‌ها (' + toFa(mineSeen) + ')') + '</button>' : '')
        + '</div>';
      const actRk = x => (x.asg ? 0 : x.dcat === 'nudge' ? 1 : x.level === 'hot' ? 2 : 3);
      const rows = feedGroupRows(thr.filter(visible).filter(x => !feedCat || feedGrpOf(x) === feedCat).sort((a, b) => (a.seen ? 1 : 0) - (b.seen ? 1 : 0) || (feedGrpOf(a) === 'act' ? 0 : 1) - (feedGrpOf(b) === 'act' ? 0 : 1) || actRk(a) - actRk(b) || tsOf(b) - tsOf(a)));
      const anyPk = !feedCat && (P.exec.length + P.minute.length + P.site.length + P.news.length);
      if(!rows.length && !anyPk){
        h += feedEmptyHtml(meAll.length ? 'همه‌چیز خوانده شده' : 'اعلانی برای شما نیست', meAll.length ? 'خوانده‌شده‌ها را با دکمهٔ بالا ببینید.' : 'تلنگر، نظر، نام‌بردن و کارهایی که به شما سپرده می‌شود اینجا می‌آید.');
      }
      if(rows.length){
        const lim = feedLim.me || 30;
        h += '<div class="nr-day nr-act">' + (feedCat === 'talk' ? 'گفتگو' : 'سندها و پیام‌ها') + ' <span>' + toFa(rows.length) + '</span></div><div class="nr-list">' + rows.slice(0, lim).map(x => feedRowHtml(x, idx++)).join('') + '</div>';
        if(rows.length > lim) h += '<button type="button" class="nr-more" data-fzmore="me">' + toFa(Math.min(50, rows.length - lim)) + ' مورد دیگر</button>';
      }
      if(anyPk){
        const nPk = ['exec', 'minute', 'site', 'news'].filter(k => P[k].length).length;
        h += '<div class="nr-day">کارها <span>' + toFa(nPk) + ' بسته</span></div>';
        if(P.exec.length){
          const seg = feedPkSeg.exec === 'open' && P.exec.some(x => !(fpkOd(x) > 0)) ? 'open' : (execLate ? 'late' : 'open');
          const L = P.exec.filter(x => seg === 'late' ? fpkOd(x) > 0 : !(fpkOd(x) > 0)).sort((a, b) => fpkOd(b) - fpkOd(a) || tsOf(b) - tsOf(a));
          const fl = new Set(P.exec.map(x => fpkFloorOf(x)[0]));
          h += fpkHtml({key: 'm:exec', kind: 'exec', title: 'کارهای اجرایی شما', n: P.exec.length, L, all: P.exec,
            sub: [execLate ? '<em>' + toFa(execLate) + ' عقب از موعد</em>' : '', P.exec.length - execLate ? toFa(P.exec.length - execLate) + ' در جریان' : '', fl.size > 1 ? toFa(fl.size) + ' طبقه' : ''].filter(Boolean).join(' · '),
            bar: [execLate, P.exec.length - execLate],
            seg: execLate && P.exec.length - execLate ? [['late', 'عقب از موعد', execLate], ['open', 'در جریان', P.exec.length - execLate]].map(s => s.concat(s[0] === seg)) : null,
            groupBy: fpkFloorOf, next: () => idx++});
        }
        if(P.minute.length){
          const L = P.minute.slice().sort((a, b) => odOf(b) - odOf(a)), late = L.filter(x => odOf(x) > 0).length, mt = new Set(L.map(x => fpkMeetOf(x)[0])).size;
          h += fpkHtml({key: 'm:minute', kind: 'minute', title: 'بندهای صورتجلسه', n: L.length, L,
            sub: [late ? '<em>' + toFa(late) + ' عقب</em>' : '', L.length - late ? toFa(L.length - late) + ' باز' : '', 'از ' + toFa(mt) + ' جلسه'].filter(Boolean).join(' · '),
            bar: [late, L.length - late], groupBy: fpkMeetOf, next: () => idx++});
        }
        if(P.site.length){
          const L = P.site.slice().sort((a, b) => String(b.goto && b.goto.id || '').localeCompare(String(a.goto && a.goto.id || '')) || tsOf(b) - tsOf(a));
          const nm = L.filter(x => x.cat === 'missing').length, nh = L.length - nm;
          h += fpkHtml({key: 'm:site', kind: 'site', title: 'کارگاه', n: L.length, L,
            sub: [nm ? toFa(nm) + ' گزارش ثبت‌نشده' : '', nh ? toFa(nh) + ' رخداد ایمنی' : ''].filter(Boolean).join(' · '),
            groupBy: x => x.hse ? ['رخدادهای ایمنی', '', 'hse'] : ['گزارش روز ' + toFa(String((x.goto && x.goto.id) || '').trim() || '—'), '', 'day'], next: () => idx++});
        }
        if(P.news.length){
          const L = P.news.slice().sort((a, b) => tsOf(b) - tsOf(a));
          h += fpkHtml({key: 'm:news', kind: 'news', title: 'برای اطلاع', n: L.length, quiet: true, L,
            sub: toFa(L.length) + ' کار تکمیل‌شده اعلام شد', groupBy: null, next: () => idx++});
        }
      }
    }
    { const nOff = feed.filter(x => !feedIsMuted(x) && feedGrpOff(x) && !x.seen).length;
      if(nOff) h += '<button type="button" class="nr-offn" data-fset="1">' + toFa(nOff) + ' اعلان در دسته‌های خاموش · تنظیمات</button>'; }
    { const nMu = feed.filter(x => feedIsMuted(x)).length;
      if(nMu) h += '<div class="nr-foot"><button type="button" class="nr-lk" data-fmuted="1">' + (feedShowMuted ? 'پنهان کردن بی‌صداها' : toFa(nMu) + ' اعلان بی‌صدا') + '</button>'
        + '<button type="button" class="nr-lk dim" id="fClearDay">پاک کردن امروز</button></div>';
      else h += '<div class="nr-foot"><button type="button" class="nr-lk dim" id="fClearDay">پاک کردن امروز</button></div>';
      if(feedShowMuted && nMu) h += '<div class="nr-day">بی‌صداها</div><div class="nr-list">' + feed.filter(x => feedIsMuted(x)).slice(0, 40).map((x, i) => feedRowHtml(x, i)).join('') + '</div>'; }
    notifPaint(body, h);
  }
  /* یک ردیف اعلان: آیکن رنگی، عنوان پررنگ، یک خط توضیح (نوع · کی · متن)، زمان؛ کلیک کل ردیف = رفتن به مورد */
  const FEED_KIND_LBL = {statement: 'صورت وضعیت', contract: 'قرارداد', design: 'سند طراحی', letter: 'نامه', minute: 'صورتجلسه', task: 'کار', daily: 'گزارش روزانه'};
  const FEED_SHORT = {nudge: 'تلنگر', mention: 'نام شما', comment: 'نظر', due: 'کار شما', missing: 'نقص گزارش', done: 'تکمیل', critical: 'بحرانی'};
  const HSE_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/><path d="M12 8v4.5"/><path d="M12 15.8h.01"/></svg>';
  function feedPartyOf(x){
    try{
      const g = x.goto || {}, k = String(g.kind || ''), id = String(g.id || '');
      if(!id) return '';
      /* کار اجرایی: مسئول دیگرش (معمولاً پیمانکار) */
      if(/^(task|tasks|activity|فعالیت)$/.test(k)){ let t = null; try{ t = taskById(id); }catch(e){} if(!t) return '';
        const me = nameKey(activeUserName()); return [pick(t,T.m1), pick(t,T.m2), pick(t,T.side)].map(n => String(n || '').trim()).find(n => n && nameKey(n) !== me) || ''; }
      if(['statement', 'contract', 'letter', 'design'].indexOf(k) === -1) return '';
      const r = admRowById(id, k); if(!r) return '';
      const p = String((typeof admParty === 'function' ? admParty(k, r) : '') || '').split(/[|،,]/)[0].trim();
      return p && nameKey(p) !== nameKey(activeUserName()) ? p : '';
    }catch(e){ return ''; }
  }
  function feedRowHtml(x, i){
    const goto = x.goto && (x.goto.id || x.goto.kind === 'general');
    const shortNm = n => String(n || '').replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '');
    const w = x.time ? (feedWhen(x.time) || '') : '';
    const evD = x.evDate ? feedDayFa(x.evDate) : '';
    const tm = evD ? evD : /^(امروز|دیروز)/.test(w) ? (clockOf(x.time) || w.replace(/ · .*/, '')) : w.replace(/ · .*/, '');
    const clean = t => String(t || '').replace(/⟦ref:[a-z]+:[^:⟧]+:([^⟧]*)⟧/g, (m0, t2) => t2 || 'پیوست').replace(/\s+/g, ' ').trim();
    const tx = clean(x.text);
    const whoF = x.who && nameKey(x.who) !== nameKey(activeUserName()) ? x.who : '';
    /* موردی که به چند نفر سپرده شده: همه نام برده می‌شوند (خودم = «شما»)، نه فقط اولی */
    const meK = nameKey(activeUserName()), ppl = (x.avatars && x.avatars.length > 1 && !(x.dcat in {nudge:1, comment:1, mention:1})) ? x.avatars.filter((n, i, a) => n && a.findIndex(y => nameKey(y) === nameKey(n)) === i) : null;
    const pplTx = ppl ? ppl.map(n => nameKey(n) === meK ? 'شما' : shortNm(n)).join('، ') : '';
    const who = pplTx || shortNm(whoF);
    /* جملهٔ کامل و رسمی: «فلانی برای «سند» یادآوری فرستاد» و پیام در خط دوم داخل گیومه */
    const T = '<b class="nr-o">' + esc(x.title) + '</b>', W = '<b class="nr-w">' + esc(who) + '</b>';
    const ASG = {rv: W + ' بررسی داخلی ' + T + ' را به شما سپرد', fix: W + ' ' + T + ' را برای اصلاح به شما سپرد', own: W + ' مسئولیت ' + T + ' را به شما سپرد', ntf: W + ' ' + T + ' را برای بررسی داخلی ابلاغ کرد'};
    const VERB = {nudge: W + ' برای ' + T + ' یادآوری فرستاد', comment: W + ' روی ' + T + ' نظر گذاشت', mention: W + ' در ' + T + ' از شما نام برد', done: W + ' ' + T + ' را تکمیل‌شده اعلام کرد'};
    const hz = x.hse || null;
    const line1 = hz ? '<b class="nr-o">' + esc(hz.typ) + (hz.zone ? ' در ' + esc(hz.zone) : '') + '</b>' + (hz.svT ? ' <em class="nr-hsv">' + esc(hz.svT) + '</em>' : '')
      : (who && x.asg && ASG[x.asg]) ? ASG[x.asg] : (who && VERB[x.dcat]) ? VERB[x.dcat] : T;
    /* واگذاری: به‌جای نقل پیام، چقدر از سپردن گذشته و وضعیت فعلی سند (از هشدار همان سند) */
    const asgDue = x.asg && x.__grp ? x.__grp.find(y => y.cat === 'due') : null;
    const quote = !hz && !x.asg && !!(who && VERB[x.dcat] && tx);
    const stg = x.stage ? (/^نزد /.test(x.stage) ? x.stage : 'در «' + x.stage + '»') + (x.stageDays ? ' · ' + toFa(x.stageDays) + ' روز' : '') : '';
    const meta = x.asg ? [feedAgo(x.time), asgDue ? clean(asgDue.text).replace(/\s*·\s*[۰-۹\d]+\s*روز$/, '') : (x.asg === 'fix' ? 'منتظر اصلاح شما' : x.asg === 'own' ? 'مسئول این مورد شما هستید' : 'منتظر بررسی شما')].filter(Boolean).join(' · ') : quote ? '«' + tx + '»' : [x.dcat === 'critical' ? '' : FEED_SHORT[x.dcat] || '', x.dcat === 'critical' ? shortNm(x.who || '') : who, x.__place || '', tx, stg].filter(Boolean).join(' · ');
    const grp = x.__grp && x.__grp.length ? x.__grp.filter(y => y !== asgDue) : [];
    const unseenG = grp.filter(y => !y.seen);
    /* با زدن ردیف باز می‌شود: متن کامل، جزئیات، پیام‌های دیگر همان مورد و دکمه‌های اقدام */
    const avs = (x.avatars && x.avatars.length ? x.avatars : []).filter(n => nameKey(n) !== nameKey(activeUserName()));
    const info = [['نوع', x.dcat === 'critical' ? 'بحرانی' + (x.goto && FEED_KIND_LBL[x.goto.kind] ? ' · ' + FEED_KIND_LBL[x.goto.kind] : '') : (FEED_SHORT[x.dcat] || '')], x.evDate ? [x.evLbl || 'تاریخ رویداد', toFa(x.evDate)] : ['', ''], [x.evDate ? 'زمان ثبت' : 'زمان', w], ['وضعیت', stg], [ppl || x.dcat === 'critical' || x.dcat === 'due' ? 'مسئول' : 'فرستنده', pplTx || (avs.length ? avs.map(shortNm).join('، ') : shortNm(whoF))]].filter(r => r[1]);
    const btn = (cls, attrs, label) => '<button type="button" class="nr-xb' + (cls ? ' ' + cls : '') + '" ' + attrs + '>' + label + '</button>';
    const acts = (goto ? btn('pri', 'data-fgo="1"', x.openCm ? 'خواندن نظرها' : 'مشاهده') : '')
      + (goto && !x.openCm && x.goto.id && x.goto.id !== 'general' ? btn('', 'data-fgo="doc"', feedGoLabel(x.goto)) : '')
      + (x.reply ? btn('', 'data-nreply="' + esc(x.reply) + '" data-nreply-title="' + esc(x.title) + '"', 'پاسخ') : '')
      + (x.canRemind ? btn('', 'data-fremind="' + esc(x.remindWho || (x.goto && x.goto.who) || x.who) + '" data-fkind="' + esc((x.goto && x.goto.kind) || 'task') + '" data-fid2="' + esc((x.goto && x.goto.id) || '') + '" data-ftitle="' + esc(x.title) + '"', 'یادآوری') : '')
      + (!x.seen ? btn('', 'data-fread="' + esc(x.fid) + '" data-fnid="' + esc(x.nid || '') + '"' + (unseenG.length ? ' data-fgrp="' + esc(unseenG.map(y => y.fid + '|' + (y.nid || '')).join(',')) + '"' : ''), 'خواندم') : '')
      + (feedDocKey(x) ? btn('dim', 'data-fmute="' + esc(feedDocKey(x)) + '"', feedIsMuted(x) ? 'صدادار کردن' : 'بی‌صدا') : '');
    const more = grp.length ? '<div class="nr-xg">' + grp.slice(0, 6).map(y => '<div><b>' + esc(shortNm(y.who) || '') + '</b><span>' + esc(clean(y.text) || y.title || '') + '</span><time>' + esc(y.time ? (feedWhen(y.time) || '') : '') + '</time></div>').join('') + '</div>' : '';
    const metaH = hz ? [hz.ctr, 'گزارش ' + (hz.code ? toFa(hz.code) : 'HSE'), who ? 'از ' + who : ''].filter(Boolean).join(' · ') : '';
    /* بحرانی صورت وضعیت و قرارداد: عکس طرف قرارداد (پیمانکار)؛ بقیه: مسئول فعلی */
    const isCr = x.dcat === 'critical', crWho = isCr ? ((x.goto && /^(statement|contract)$/.test(String(x.goto.kind || '')) && feedPartyOf(x)) || x.who || (x.goto && x.goto.who) || '') : '';
    const crSev = isCr && typeof x.od === 'number' && x.od > 0 ? (x.od > 30 ? 's3' : x.od > 7 ? 's2' : 's1') : '';
    return '<div class="nr' + (x.seen ? '' : ' new') + (isCr ? ' crit' + (crSev ? ' ' + crSev : '') : '') + (hz ? ' hse hs-' + (hz.sev || 'low') : '') + (feedOpen.has(String(x.fid)) ? ' open' : '') + '" style="--c:' + (FEED_COLOR[x.dcat] || 'var(--sky)') + ';--i:' + Math.min(i || 0, 12) + '" data-fid="' + esc(x.fid) + '" role="button" tabindex="0" aria-expanded="' + feedOpen.has(String(x.fid)) + '"'
      + (goto ? ' data-goto-kind="' + esc(x.goto.kind) + '" data-goto-id="' + esc(x.goto.id || 'general') + '" data-goto-who="' + esc(x.goto.who || '') + '"' + (x.openCm ? ' data-goto-cm="1"' : '') : '') + '>'
      + '<div class="nr-h">'
      + (hz ? '<span class="nr-ic nr-hic">' + HSE_ICO + '</span>'
        : isCr && crWho ? '<span class="nr-av nr-cav" title="' + esc(crWho) + '">' + (function(){ try{ const ic = (typeof window.isContractorName === 'function' ? window.isContractorName(crWho) : !!(window.avaOrg && window.avaOrg(crWho))); if(ic && window.ctrAva) return window.ctrAva(crWho); }catch(e){} return avatarHtml(crWho, '', true); })() + '</span>'
        : ppl && x.dcat !== 'critical' ? '<span class="nr-av nr-av2">' + ppl.slice(0, 2).map(n => avatarHtml(n, '', true)).join('') + '<i>' + (FEED_ICON[x.dcat] || '') + '</i></span>'
        : whoF && x.dcat !== 'critical' ? '<span class="nr-av">' + avatarHtml(whoF, '', true) + '<i>' + (FEED_ICON[x.dcat] || '') + '</i></span>'
        /* کار خودم روی یک سند (صورت وضعیت، قرارداد…): عکس طرف همان سند (پیمانکار) با نشان نوع اعلان، به‌جای آیکن خالی */
        : (function(){ const pty = feedPartyOf(x); return pty ? '<span class="nr-av nr-pav" title="' + esc(pty) + '">' + (window.ctrAva ? window.ctrAva(pty) : avatarHtml(pty, '', true)) + '<i>' + (FEED_ICON[x.dcat] || FEED_ICON[x.cat] || '') + '</i></span>' : ''; })()
          || '<span class="nr-ic">' + (FEED_ICON[x.dcat] || FEED_ICON[x.cat] || '') + '</span>')
      + '<span class="nr-b"><span class="nr-l1">' + line1 + (grp.length ? ' <em>' + toFa(grp.length + 1) + ' پیام</em>' : '') + '</span>' + (hz ? '<small>' + esc(metaH) + '</small>' : meta ? '<small' + (quote ? ' class="q"' : '') + '>' + esc(crSev ? meta.split(faDur(x.od)).join('').split(toFa(x.od) + ' روز').join('').replace(/ · \s*·/g, ' ·').replace(/\s{2,}/g, ' ').trim() : meta) + '</small>' : '') + '</span>'
      + '<span class="nr-r">' + (crSev ? '<em class="nr-sev">' + esc(x.od >= 60 ? faDur(x.od) : toFa(x.od) + ' روز') + '</em>' : '<time>' + esc(tm) + '</time>') + '<i class="nr-chev" aria-hidden="true"></i></span></div>'
      + '<div class="nr-x">' + (tx ? '<p class="nr-msg">' + esc(quote ? '«' + tx + '»' : tx) + '</p>' : '')
      +   (info.length ? '<dl class="nr-inf">' + info.map(r => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl>' : '')
      +   more + (acts ? '<div class="nr-xa">' + acts + '</div>' : '') + '</div></div>';
  }
  /* کدام ردیف‌ها باز است (بین دوباره کشیدن فهرست می‌ماند) و نمایش «اجرایی» در بحرانی‌ها */
  const feedOpen = new Set();
  let feedTab = 'me', feedView = '';
  /* تنظیمات اعلان‌ها (داخل همان پنجره) */
  function feedSetHtml(){
    const P = feedPrefs(), mgr = canAny('alert.all');
    const sw = (attr, on, t, s, dis) => '<label class="nr-srow' + (dis ? ' dis' : '') + '"><span class="nr-st"><b>' + t + '</b><small>' + s + '</small></span><span class="nr-sw"><input type="checkbox" ' + attr + (on ? ' checked' : '') + (dis ? ' disabled' : '') + '><i></i></span></label>';
    const on = g => P.off.indexOf(g) === -1;
    let h = '<div class="nr-set">'
      + '<button type="button" class="nr-lk nr-back" data-fset="0"><span aria-hidden="true">›</span> بازگشت به اعلان‌ها</button>'
      + '<div class="nr-day">دسته‌ها</div><div class="nr-card">'
      + sw('data-fpg="act"', true, 'نیاز به اقدام', 'کارهای شما، تلنگرها و موعدها · همیشه روشن', true)
      + sw('data-fpg="talk"', on('talk'), 'گفتگو', 'نظرها و نام‌بردن از شما')
      + sw('data-fpg="site"', on('site'), 'کارگاه', 'نقص گزارش روزانه، اعلام تکمیل و رخدادهای ایمنی')
      + (mgr ? sw('data-fpg="crit"', on('crit'), 'بحرانی‌های پروژه', 'اسنادی که از موعد یا مرحله عقب مانده‌اند') : '')
      + (mgr && on('crit') ? sw('data-fexec="1"', feedExecOn(), 'موارد اجرایی در بحرانی‌ها', 'کارهای اجرایی عقب‌مانده هم در فهرست بحرانی بیایند') : '')
      + '</div>'
      + '<div class="nr-day">عدد روی زنگوله</div><div class="nr-seg2" role="radiogroup">'
      + [['all', 'همهٔ اعلان‌های تازه'], ['act', 'فقط نیاز به اقدام']].map(o => '<button type="button" role="radio" aria-checked="' + (P.bell === o[0]) + '" class="' + (P.bell === o[0] ? 'on' : '') + '" data-fpb="' + o[0] + '">' + o[1] + '</button>').join('')
      + '</div>';
    const M = Array.from(feedMutes()), byK = new Map();
    (feedCache || []).forEach(x => { const k = feedDocKey(x); if(k && !byK.has(k)) byK.set(k, x); });
    const ml = M.filter(k => byK.has(k));
    h += '<div class="nr-day">موارد بی‌صدا' + (ml.length ? ' <span>' + toFa(ml.length) + '</span>' : '') + '</div>';
    h += ml.length ? '<div class="nr-card">' + ml.slice(0, 60).map(k => { const x = byK.get(k), kd = FEED_KIND_LBL[(x.goto && x.goto.kind) || ''] || '';
        return '<div class="nr-mrow"><span class="nr-st"><b>' + esc(x.title || 'مورد') + '</b>' + (kd ? '<small>' + kd + '</small>' : '') + '</span><button type="button" class="nr-xb" data-fmute="' + esc(k) + '">صدادار کردن</button></div>'; }).join('') + '</div>'
      : '<p class="nr-note">موردی بی‌صدا نشده است. برای بی‌صدا کردن یک سند، اعلانش را باز کنید و «بی‌صدا» را بزنید.</p>';
    return h + '<p class="nr-note">این تنظیمات فقط برای شما و روی همین دستگاه ذخیره می‌شود.</p></div>';
  }
  const FEED_DOC_K = ['statement', 'contract', 'design', 'letter', 'minute'];
  const feedExecOn = () => { try{ return localStorage.getItem('siteLogM.feedExec.v2') !== '0'; }catch(e){ return true; } };
  const feedIsExec = x => !(x.goto && FEED_DOC_K.indexOf(x.goto.kind) !== -1);
  window.feedCritOk = x => feedExecOn() || !feedIsExec(x);
  /* ردیف اجرایی برای زبانهٔ «اجرایی»: موعد یا تکمیل یک فعالیت برنامه (نه سند، ایمنی، گزارش روزانه یا کار سازمان) */
  const feedIsExecRow = x => !!x && !x.hse && (x.cat === 'due' || x.cat === 'done') && !(x.goto && /^(statement|contract|design|letter|minute|org|daily|ایمنی)$/.test(String(x.goto.kind || '')));
  /* چند رویدادِ یک سند در یک ردیف: اولی می‌ماند و بقیه در __grp («+N رویداد»؛ «خواندم» همه را خوانده می‌کند) */
  function feedGroupRows(L){ const out = [], by = new Map();
    L.forEach(x => { const k = feedDocKey(x); if(k && by.has(k)){ const g = by.get(k); (g.__grp = g.__grp || []).push(x); return; } x.__grp = null; if(k) by.set(k, x); out.push(x); });
    return out; }
  /* ۸۴۶ — بسته‌های جمع‌شونده در اعلان‌ها: کارهای اجرایی (بر اساس طبقه)، بندهای صورتجلسه (بر اساس جلسه)، کارگاه (بر اساس روز) و برای اطلاع */
  const feedPackOpen = new Set(), feedPkSeg = {};
  const FEED_KIND_LBL_PL = {statement: 'صورت وضعیت‌ها', contract: 'قراردادها', design: 'اسناد طراحی', letter: 'نامه‌ها', minute: 'بندهای صورتجلسه'};
  /* ردیف شخصی به کدام بسته می‌رود؛ خالی یعنی ردیف سند/پیام در بالای فهرست */
  const feedPackOf = x => { if(!x || x.dcat === 'critical') return '';
    if(x.cat === 'done') return 'news';
    if(x.hse || (x.cat === 'missing' && !x.forMe)) return 'site';
    if(x.cat === 'due' && !x.asg && x.goto && x.goto.kind === 'minute') return 'minute';
    if(x.cat === 'due' && feedIsExecRow(x)) return 'exec';
    return ''; };
  const fpkTask = x => { try{ return x && x.goto && x.goto.id ? taskById(String(x.goto.id)) : null; }catch(e){ return null; } };
  /* روزهای گذشته از موعد یک کار اجرایی */
  const fpkOd = x => { if(typeof x.od === 'number') return x.od; if(x.__odv != null) return x.__odv;
    let d = null; const t = fpkTask(x); try{ d = t ? daysSince(pick(t,T.due)) : null; }catch(e){}
    if(d == null && /گذشته/.test(String(x.text || ''))) d = 1;
    return (x.__odv = d == null ? -1 : d); };
  const fpkFloorOf = x => { const t = fpkTask(x); let ks = [];
    try{ ks = t ? taskFloorKeysOf(t) || [] : []; }catch(e){}
    if(!ks.length) return ['بدون طبقه', '', 'floor'];
    let lb = ''; try{ lb = ks.length === 1 ? (ks[0] === 'ALL' ? 'کل ساختمان' : floorLabel(ks[0])) : taskFloorCell(t); }catch(e){ lb = ks.join('، '); }
    return [lb || 'بدون طبقه', '', 'floor']; };
  const fpkMeetOf = x => { let r = null; try{ r = admRowById(String((x.goto && x.goto.id) || ''), 'minute'); }catch(e){}
    const sj = r ? String(pick(r,AD.mSubject) || '').trim() : '', dt = r ? String(pick(r,AD.mMeet) || '').trim() : '';
    return [(sj || 'صورتجلسه') + (dt ? ' · ' + toFa(dt) : ''), '', 'meet']; };
  /* محل کار اجرایی برای خط دوم ردیف (طبقه و موقعیت)؛ در گروه طبقه فقط موقعیت */
  const fpkPlace = (x, noFloor) => { const t = fpkTask(x); if(!t) return '';
    let f = '', p = ''; try{ f = noFloor ? '' : taskFloorCell(t); }catch(e){} try{ p = taskPlaceText(t); }catch(e){ p = String(pick(t,T.pos) || ''); }
    return [f ? (/^طبقه|^کل|زیرزمین|همکف|بام/.test(f) ? f : 'طبقه ' + toFa(f)) : '', p].filter(Boolean).join(' · '); };
  const fpkIsCtr = n => { try{ return typeof window.isContractorName === 'function' ? window.isContractorName(n) : !!(window.avaOrg && window.avaOrg(n)); }catch(e){ return false; } };
  const fpkFace = n => (fpkIsCtr(n) && window.ctrAva) ? window.ctrAva(n) : avatarHtml(n, '', true);
  const FPK_ICO = {
    exec: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M6 20V10l6-5 6 5v10"/><path d="M10 20v-5h4v5"/></svg>',
    minute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6M9 13h6M9 17h3"/></svg>',
    site: HSE_ICO,
    news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>'};
  const FPK_TONE = {exec: 'alert', minute: 'vi', site: 'warn', news: 'ok', statement: 'sky', contract: 'warn', letter: 'sky', design: 'vi'};
  const fpkDays = d => d >= 60 ? faDur(d) : toFa(d) + ' روز';
  function fpkHtml(o){
    const open = feedPackOpen.has(o.key), L = o.L || [], base = o.all || L;
    const tone = FPK_TONE[o.kind] || 'sky';
    /* چهرهٔ کسانی که این بسته به آنها مربوط است: پیمانکار کار اجرایی، مسئول بند، نفری که گزارش نداده */
    const faces = []; const seenF = new Set(), meK = nameKey(activeUserName());
    base.some(x => { const n = o.kind === 'exec' ? (feedPartyOf(x) || (function(){ const t = fpkTask(x); return t ? String(pick(t,T.side) || '').trim() : ''; })()) : ((o.kind === 'statement' || o.kind === 'contract') && feedPartyOf(x)) || x.who || (x.goto && x.goto.who) || ''; const k = nameKey(n || '');
      if(n && k && k !== meK && !seenF.has(k)){ seenF.add(k); faces.push(n); } return faces.length >= 3; });
    const unseen = base.filter(x => !x.seen).length;
    const bar = o.bar && (o.bar[0] + o.bar[1]) ? '<span class="nr-sbar"><i style="width:' + Math.round(o.bar[0] * 100 / (o.bar[0] + o.bar[1])) + '%"></i></span>' : '';
    let h = '<section class="nr-pk t-' + tone + (open ? ' open' : '') + (o.quiet ? ' quiet' : '') + '" data-pk="' + esc(o.key) + '">'
      + '<button type="button" class="nr-pkh" data-fpk="' + esc(o.key) + '" aria-expanded="' + open + '">'
      + '<span class="nr-pki">' + (FPK_ICO[o.kind] || FPK_ICO.doc) + '</span>'
      + '<span class="nr-pkt"><b>' + esc(o.title) + '</b><small>' + (o.sub || '') + '</small>' + bar + '</span>'
      + (faces.length ? '<span class="nr-pkf" aria-hidden="true">' + faces.map(fpkFace).join('') + '</span>' : '')
      + (o.quiet ? '' : '<span class="nr-pkn' + (unseen ? '' : ' dim') + '">' + toFa(o.n) + '</span>')
      + '<i class="nr-chev" aria-hidden="true"></i></button>';
    if(!open){
      const top = L[0];
      if(top && !o.quiet){ const d = o.kind === 'exec' ? fpkOd(top) : (typeof top.od === 'number' ? top.od : -1), pl = o.kind === 'exec' ? fpkPlace(top) : '';
        h += '<button type="button" class="nr-peek" data-fpk="' + esc(o.key) + '"><span>' + (d > 0 ? 'بیشترین تأخیر' : o.kind === 'exec' || o.kind === 'minute' ? 'نزدیک‌ترین موعد' : 'تازه‌ترین') + ':</span><b>' + esc(String(top.title || '')) + (pl ? ' · ' + esc(pl) : '') + '</b>' + (d > 0 ? '<em class="nr-pill h">' + fpkDays(d) + '</em>' : '') + '</button>'; }
      return h + '</section>';
    }
    if(o.seg) h += '<div class="nr-pseg" role="tablist">' + o.seg.map(s => '<button type="button" role="tab" aria-selected="' + !!s[3] + '" class="' + (s[3] ? 'on' : '') + '" data-fpkseg="' + o.kind + ':' + s[0] + '">' + s[1] + ' <i>' + toFa(s[2]) + '</i></button>').join('') + '</div>';
    const rowOf = (x, noFloor) => { if(o.kind === 'exec' || (x.goto && feedIsExecRow(x))) x.__place = fpkPlace(x, noFloor); return feedRowHtml(x, o.next()); };
    if(!o.groupBy){
      const lim = feedLim['g:' + o.key] || 6;
      h += '<div class="nr-list nr-in">' + L.slice(0, lim).map(x => rowOf(x)).join('') + '</div>';
      if(L.length > lim) h += '<button type="button" class="nr-more2" data-fzmore="g:' + esc(o.key) + '">' + toFa(Math.min(50, L.length - lim)) + ' مورد دیگر ›</button>';
      return h + '</section>';
    }
    const G = new Map(); L.forEach(x => { const g = o.groupBy(x); if(!G.has(g[0])) G.set(g[0], {g, L: []}); G.get(g[0]).L.push(x); });
    const odX = x => (o.kind === 'exec' ? fpkOd(x) : (typeof x.od === 'number' ? x.od : -1));
    const GL = Array.from(G.values()).sort((a, b) => Math.max(...b.L.map(odX)) - Math.max(...a.L.map(odX)) || b.L.length - a.L.length);
    const gLim = feedLim['gg:' + o.key] || 4;
    GL.slice(0, gLim).forEach(({g, L: GLi}) => { const lk = 'g:' + o.key + ':' + g[0], lim = feedLim[lk] || 3, mx = Math.max(...GLi.map(odX));
      const av = g[1] ? (g[2] === 'ctr' ? fpkFace(g[1]) : avatarHtml(g[1], '', true)) : '';
      h += '<div class="nr-pkg"><div class="nr-pgh">' + (av ? '<span class="nr-pga">' + av + '</span>' : '') + '<b>' + esc(g[0]) + '</b><small>' + toFa(GLi.length) + (o.kind === 'exec' ? ' کار' : o.kind === 'site' ? ' مورد' : o.kind === 'minute' ? ' بند' : ' سند') + '</small>'
        + (mx > 0 ? '<em class="nr-pill h">تا ' + fpkDays(mx) + '</em>' : '') + '</div>'
        + '<div class="nr-list nr-in">' + GLi.slice(0, lim).map(x => rowOf(x, g[2] === 'floor')).join('') + '</div>'
        + (GLi.length > lim ? '<button type="button" class="nr-more2" data-fzmore="' + esc(lk) + '">' + toFa(Math.min(50, GLi.length - lim)) + ' مورد دیگر در «' + esc(g[0]) + '» ›</button>' : '') + '</div>'; });
    if(GL.length > gLim){ const rest = GL.slice(gLim), n = rest.reduce((s, r) => s + r.L.length, 0);
      h += '<button type="button" class="nr-more2" data-fzmore="gg:' + esc(o.key) + '">' + toFa(n) + ' مورد دیگر در ' + esc(rest.slice(0, 2).map(r => r.g[0]).join(' و ')) + (rest.length > 2 ? ' و…' : '') + ' ›</button>'; }
    return h + '</section>';
  }


  (function(){
    const bg = document.getElementById('notifModal');
    /* جای پاپ‌اوور از روی زنگ: دسکتاپ کارت ۴۲۰ پیکسلی زیر زنگ، گوشی کارت تمام‌عرض (۸ پیکسل حاشیه) زیر سربرگ */
    function nfPlace(){
      const bb = document.getElementById('bellBtn'), R = bb && bb.getBoundingClientRect();
      if(!R || !R.width || R.bottom > innerHeight * .5){ bg.classList.remove('nfpop'); return; }
      const vw = document.documentElement.clientWidth, vh = innerHeight, cx = R.left + R.width / 2, phone = vw <= 640;
      const w = phone ? vw - 16 : Math.min(420, vw - 24), l = phone ? 8 : Math.max(12, Math.min(vw - w - 12, cx - w / 2)), t = R.bottom + 10;
      bg.style.setProperty('--nft', t + 'px'); bg.style.setProperty('--nfl', l + 'px'); bg.style.setProperty('--nfw', w + 'px');
      bg.style.setProperty('--nfh', Math.max(320, Math.min(phone ? vh * .8 : 700, vh - t - 12)) + 'px');
      bg.style.setProperty('--nfo', Math.round(cx - l) + 'px'); bg.style.setProperty('--nfc', Math.round(cx) + 'px');
      bg.classList.add('nfpop');
      bg.classList.remove('ds-sheet'); const c0 = bg.firstElementChild; if(c0){ c0.classList.remove('ds-card'); c0.style.transform = ''; }
    }
    window.addEventListener('resize', () => { if(!bg.hidden) nfPlace(); });
    document.getElementById('bellBtn').addEventListener('click', async (ev) => {
      if(ev){ ev.preventDefault(); ev.stopPropagation(); }
      clearTimeout(bg.__closeT); bg.classList.remove('closing');
      try{ nfPlace(); }catch(e){ bg.classList.remove('nfpop'); }
      bg.hidden = false;
      feedShowSeen = false; feedView = '';
      /* برگشت از کارت فعالیتی که از همین فهرست باز شده بود: همان دسته و همان جای فهرست */
      const ret = window.__notifRetNow; window.__notifRetNow = null;
      if(!ret){ feedKeep.clear(); window.__notifRet = null; for(const k in feedLim) delete feedLim[k]; feedPackOpen.clear(); }
      const sub0 = document.getElementById('notifSub'); if(sub0) sub0.textContent = 'در حال بررسی…';
      /* فهرستِ دفعهٔ قبل همان لحظه دیده می‌شود؛ تازه‌سازی پشت آن */
      { const nb = document.getElementById('notifBody'); if(!ret && !window.__notifAt){ nb.innerHTML = feedSkelHtml(); nb.__h = ''; } nb.classList.remove('fz-calm'); }
      if(window.__notifAt && !ret){ try{ renderNotif(); }catch(e){} }

      feedCat = ret ? (ret.cat == null ? null : ret.cat) : null;        // null ← زبانهٔ پیش‌فرض («برای من» اگر چیزی هست)

      /* باز شدن هنوز چیزی را خوانده نمی‌کند تا فهرست جلوی چشمتان
         جابه‌جا نشود و ببینید کدام‌ها تازه‌اند؛ علامت خوردن هنگام
         بستن پنجره انجام می‌شود. */
      /* ۸۸۳: ساخت دوبارهٔ فهرست وسط انیمیشن باز شدن (۳۴۰ میلی‌ثانیه) اندازهٔ پنجره را عوض می‌کرد و انیمیشن تکه‌تکه می‌شد؛
         فهرست تازه بعد از پایان باز شدن جایگزین می‌شود (تا آن لحظه فهرست دفعهٔ قبل پیداست) */
      const openAt = performance.now();
      await loadNotif();
      { const wait = 360 - (performance.now() - openAt); if(wait > 0 && !(typeof uiReduced === 'function' && uiReduced())) await new Promise(r => setTimeout(r, wait)); }
      if(bg.hidden || bg.classList.contains('closing')){ bellAck(); refreshBell(); return; }
      renderNotif();
      bellAck();
      refreshBell();
      if(ret){ const nb = document.getElementById('notifBody'); if(nb) requestAnimationFrame(() => { nb.scrollTop = ret.y || 0;
        const c = ret.fid && nb.querySelector('[data-fid="' + ret.fid + '"]'); if(c){ c.classList.add('fz-back'); setTimeout(() => c.classList.remove('fz-back'), 1600); } }); }
    });

    /* بستن پنجره دیگر همه را «خوانده» نمی‌کند: هر اعلان فقط وقتی خوانده می‌شود که
       رویش زده شود (رفتن به مورد)، «خواندم» یا «خواندن همه» زده شود. فهرست همچنان
       روزانه است (امروز و دیروز) و پاک‌شده‌ها بامداد هر روز از نو شروع می‌شوند،
       پس اعلان‌ها روی هم تلنبار نمی‌شوند. */
    function closeNotif(){
      if(bg.hidden || bg.classList.contains('closing')){ /* بسته یا در حال بسته شدن */ }
      const reduce = (typeof uiReduced === 'function') && uiReduced();
      if(reduce){ bg.hidden = true; }
      else{
        bg.classList.add('closing');
        clearTimeout(bg.__closeT);
        bg.__closeT = setTimeout(() => { bg.hidden = true; bg.classList.remove('closing'); }, 230);
      }
      refreshBell();
    }
    window.__closeNotif = closeNotif;
    document.getElementById('notifX').addEventListener('click', closeNotif);
    document.getElementById('notifSet').addEventListener('click', () => { feedView = feedView === 'set' ? '' : 'set'; renderNotif(); const nb = document.getElementById('notifBody'); if(nb) nb.scrollTop = 0; });
    bg.addEventListener('click', e => { if(e.target === bg) closeNotif(); });
    document.addEventListener('keydown', e => {
      if(e.key === 'Escape' && !bg.hidden && !bg.classList.contains('closing')) closeNotif();
    });

    document.getElementById('notifBody').addEventListener('click', e => {
      const dg = e.target.closest('[data-fzdeck]');
      if(dg){ e.stopImmediatePropagation(); try{ window.__closeNotif && window.__closeNotif(); openDeck(false); deckBranch = deckBranchOf(dg.dataset.fzdeck); deckShowCards(0, dg.dataset.fzdeck); }catch(err){ try{ openDeck(); }catch(e2){} } return; }
      const mo = e.target.closest('[data-fzmore]');
      if(mo){ e.stopImmediatePropagation(); const c = mo.dataset.fzmore; feedLim[c] = (feedLim[c] || (c === 'me' ? 30 : /^gg:/.test(c) ? 4 : /^g:[^:]+:[^:]+:/.test(c) ? 3 : /^g:/.test(c) ? 6 : /^c:/.test(c) ? 5 : 25)) + 50; renderNotif(); return; }
      /* بسته‌ها: باز/بسته شدن، زبانهٔ داخل بسته */
      const pkb = e.target.closest('[data-fpk]');
      if(pkb){ e.stopImmediatePropagation(); const k = pkb.dataset.fpk, tile = !pkb.closest('.nr-pk');
        if(tile) feedPackOpen.add(k); else if(feedPackOpen.has(k)) feedPackOpen.delete(k); else feedPackOpen.add(k);
        if(tile) feedCat = '';
        renderNotif();
        const nb = document.getElementById('notifBody'), sc = nb && nb.querySelector('.nr-pk[data-pk="' + k + '"]');
        if(sc && (tile || feedPackOpen.has(k))) requestAnimationFrame(() => { try{ const r = sc.getBoundingClientRect(), rb = nb.getBoundingClientRect(); if(tile || r.top < rb.top || r.top > rb.bottom - 80) nb.scrollTo({top: nb.scrollTop + r.top - rb.top - 8, behavior: (typeof uiReduced === 'function' && uiReduced()) ? 'auto' : 'smooth'}); }catch(er){} });
        return; }
      const pks = e.target.closest('[data-fpkseg]');
      if(pks){ e.stopImmediatePropagation(); const [k, v] = String(pks.dataset.fpkseg).split(':'); feedPkSeg[k] = v; renderNotif(); return; }
      const mu = e.target.closest('[data-fmute]');
      if(mu){ e.stopImmediatePropagation(); feedMuteToggle(mu.dataset.fmute); try{ shrToast(feedMutes().has(mu.dataset.fmute) ? 'بی‌صدا شد؛ اعلان‌های این مورد دیگر نمی‌آید' : 'دوباره اعلان می‌دهد'); }catch(er){} renderNotif(); refreshBell(); return; }
      if(e.target.closest('[data-fmuted]')){ e.stopImmediatePropagation(); feedShowMuted = !feedShowMuted; renderNotif(); return; }
      /* تنظیمات: رفت‌وبرگشت، کلید دسته‌ها، نوع عدد زنگوله */
      const fs = e.target.closest('[data-fset]');
      if(fs){ e.stopImmediatePropagation(); feedView = fs.dataset.fset === '1' ? 'set' : ''; renderNotif(); const nb = document.getElementById('notifBody'); if(nb) nb.scrollTop = 0; return; }
      const fpg = e.target.closest('[data-fpg]');
      if(fpg){ e.stopImmediatePropagation(); setTimeout(() => { const P = feedPrefs(), g = fpg.dataset.fpg; if(g === 'act') return;
          const off = P.off.filter(y => y !== g); if(!fpg.checked) off.push(g); feedPrefSave({off, bell: P.bell}); renderNotif(); refreshBell(); }, 0); return; }
      const fpb = e.target.closest('[data-fpb]');
      if(fpb){ e.stopImmediatePropagation(); const P = feedPrefs(); feedPrefSave({off: P.off, bell: fpb.dataset.fpb === 'act' ? 'act' : 'all'}); renderNotif(); refreshBell(); return; }
      /* زبانه‌ها، کلید «موارد اجرایی» و باز/بسته شدن ردیف */
      const tb = e.target.closest('[data-ftab]');
      if(tb){ e.stopImmediatePropagation(); feedTab = tb.dataset.ftab; const nb = document.getElementById('notifBody'); renderNotif(); if(nb) nb.scrollTop = 0; return; }
      const ex = e.target.closest('[data-fexec]');
      if(ex){ e.stopImmediatePropagation(); setTimeout(() => { try{ localStorage.setItem('siteLogM.feedExec.v2', ex.checked ? '1' : '0'); }catch(er){} renderNotif(); refreshBell(); }, 0); return; }
      const rw = e.target.closest('#notifBody .nr');
      if(rw && !e.target.closest('button, a, input, label, .nr-x')){ e.stopImmediatePropagation(); const k = String(rw.dataset.fid), on = !rw.classList.contains('open');
        if(on) feedOpen.add(k); else feedOpen.delete(k); rw.classList.toggle('open', on); rw.setAttribute('aria-expanded', on); return; }
      const fr0 = e.target.closest('[data-fread]');
      if(!fr0 || fr0.__go) return;
      const card0 = fr0.closest('.fz');
      if(!card0 || ((typeof uiReduced === 'function') && uiReduced())) return;
      e.stopImmediatePropagation(); e.preventDefault();
      card0.style.height = card0.offsetHeight + 'px';
      card0.classList.add('bye');
      setTimeout(() => { fr0.__go = true; fr0.click(); }, 280);
    }, true);
    document.getElementById('notifBody').addEventListener('click', async e => {
      // ---- خواندن یک مورد ----
      const fr = e.target.closest('[data-fread]');
      if(fr){
        e.stopPropagation();
        const nid = fr.dataset.fnid;
        if(nid) await sendAction({action:'nudgeRead', id: nid});
        /* ردیفِ گروهی ← رویدادهای دیگرِ همان سند هم خوانده می‌شوند */
        if(fr.dataset.fgrp){ for(const pr of fr.dataset.fgrp.split(',')){ const [f2, n2] = pr.split('|'); if(n2) try{ await sendAction({action:'nudgeRead', id: n2}); }catch(er){} if(f2) feedMarkSeen(f2); } }
        if(!feedMarkSeen(fr.dataset.fread) && feedSrvOff){
          showDialog('warn','ثبت نشد',
            'حافظهٔ مرورگر پر است و ذخیرهٔ روی سرور هم در دسترس نیست. '
            + 'یک بار صفحه را ببندید و دوباره باز کنید.');
        }
        if(nid){ if(typeof invalidateNudges === 'function') invalidateNudges();
                 await loadNotif(true); }
        renderNotif(); refreshBell();
        return;
      }
      // ---- خواندن همه ----
      if(e.target.closest('#fReadAll')){
        const btn0 = e.target.closest('#fReadAll');
        btn0.disabled = true; btn0.textContent = '…';
        /* فقط همان زبانه: «خواندن همه» در «برای من» بحرانی‌های پروژه را خوانده نمی‌کند و برعکس */
        const ids = feedCache.filter(x => !x.seen && ((x.dcat === 'critical') === (feedTab === 'crit')));
        for(const x of ids){ if(x.nid) await sendAction({action:'nudgeRead', id: x.nid}); }
        feedMarkSeen(ids.map(x => x.fid));
        if(typeof invalidateNudges === 'function') invalidateNudges();
        await loadNotif(true);
        renderNotif(); refreshBell();
        return;
      }
      // ---- نمایش یا پنهان کردن خوانده‌شده‌ها ----
      if(e.target.closest('#fToggleSeen')){
        feedShowSeen = !feedShowSeen;
        renderNotif();
        return;
      }
      // ---- پاک کردن اعلان‌های امروز ----
      if(e.target.closest('#fClearDay')){
        if(!await askConfirm('پاک کردن اعلان‌ها',
             'اعلان‌های این فهرست حذف شوند؟ موارد باز و موعددارها تا پایان امروز پنهان می‌شوند.',
             'پاک کن')) return;
        const body0 = document.getElementById('notifBody');
        if(body0) body0.innerHTML = '<div class="empty">در حال پاک کردن…</div>';

        // حذف واقعی ردیف‌های تلنگر، نظر و گزارش‌نفرستاده
        const delIds = [];
        feedCache.forEach(x => {
          if(x.cat === 'due') return;                 // اینها ردیف دیتابیس ندارند
          if(x.nid) delIds.push(x.nid);
          // برای مدیر، ردیف گزارش‌نفرستاده به نام دیگری ثبت شده
          if(x.cat === 'missing' && !x.nid && x.rowId) delIds.push(x.rowId);
        });
        let bad = 0;
        for(const id of delIds){
          const ok = await sendAction({action:'delete', target:'nudge', id});
          if(!ok) bad++;
        }
        // اعلان‌های گزارش‌نفرستاده‌ای که پاک شدند، دوباره ساخته نشوند
        feedCache.forEach(x => {
          if(x.cat !== 'missing') return;
          const row = ((nudgeCache.rows) || []).find(r => String(pick(r,N.id)) === String(x.rowId));
          if(row) missResolved.add(String(pick(row,N.title) || ''));
        });
        // موارد موعددار تا پایان امروز پنهان می‌شوند
        feedCache.forEach(x => { if(x.cat === 'due' && x.goto && x.goto.id) muteAlert(x.goto.id); });
        feedMarkSeen(feedCache.map(x => x.fid));
        feedMarkCleared(feedCache.map(x => x.fid));   // واقعاً از فهرست بیرون بروند
        markNotifSeen();
        if(typeof invalidateNudges === 'function') invalidateNudges();
        await loadNotif(true);
        renderNotif(); refreshBell();
        if(bad) showDialog('warn','بخشی پاک نشد',
          toFa(bad) + ' مورد را سرور اجازهٔ حذف نداد؛ ولی از فهرست شما کنار رفتند.');
        return;
      }
      // ---- یادآوری (ادمین و مدیریت) ----
      const frm = e.target.closest('[data-fremind]');
      if(frm){
        e.stopPropagation();
        if(window.__closeNotif) window.__closeNotif();
        else document.getElementById('notifModal').hidden = true;   // پشتیبان
        /* کارت گروهی: تلنگر به نفر اول، بقیه از پیش انتخاب‌شده */
        const rw = String(frm.dataset.fremind || '').split('|').filter(Boolean);
        openNudge(rw[0], frm.dataset.fkind || 'task',
                  frm.dataset.fid2 || '', frm.dataset.ftitle || '');
        if(rw.length > 1){
          nudgeExtra = new Set(rw.slice(1));
          const pk = document.getElementById('nudgePicks');
          if(pk){ pk.innerHTML = nudgePicksHtml(rw[0]); pk.hidden = false; }
          const mb = document.getElementById('nudgeMoreBtn'); if(mb) mb.classList.add('on');
        }
        const box = document.getElementById('nudgeMsg');
        if(box) box.value = 'یادآوری: لطفاً وضعیت این مورد را مشخص کنید.';
        return;
      }
      // ---- رفتن به مورد ----
      const fg = e.target.closest('[data-fgo]');
      if(fg){
        e.stopPropagation();
        const card = fg.closest('[data-goto-id]');
        if(card){
          // رفتن به یک مورد یعنی خواندنش — ولی فقط همان یکی
          const fid = card.dataset.fid;
          if(fid){
            feedMarkSeen(fid);
            feedKeep.add(String(fid));
            try{ const nb0 = document.getElementById('notifBody'); window.__notifRet = {y: nb0 ? nb0.scrollTop : 0, cat: feedCat, fid: String(fid), until: Date.now() + 20 * 60000}; }catch(e){}
            const row = (feedCache || []).find(x => String(x.fid) === String(fid));
            if(row && row.nid){ try{ sendAction({action:'nudgeRead', id: row.nid}); }catch(e){} }
          }
          try{ pushNavBack('اعلان‌ها', () => { const bb = document.getElementById('bellBtn'); if(bb) bb.click(); }); }catch(e){}
          if(window.__closeNotif) window.__closeNotif();
          else document.getElementById('notifModal').hidden = true;   // پشتیبان
          const wantCm = card.dataset.gotoCm === '1';
          const cmId = card.dataset.gotoId;
          /* اعلانِ فعالیت، کارت فعالیت همان مورد را باز می‌کند؛ اعلانِ سند دفتر فنی (صورت وضعیت، قرارداد، نامه…) خود سند را در دفتر فنی */
          const itemEl = await gotoAdminItem(card.dataset.gotoKind, cmId, card.dataset.gotoWho, fg.dataset.fgo === 'doc' ? true : 'doc');
          /* برای نظرها پنجرهٔ نظرهای همان کارت هم باز می‌شود؛
             دکمه‌ای انتخاب می‌شود که واقعاً روی صفحه دیده می‌شود. */
          if(wantCm && cmId){
            for(let t = 0; t < 20; t++){
              const cands = Array.from(document.querySelectorAll('.cm-open[data-cm-id="' + cmId + '"]'));
              const b = (itemEl && cands.find(x => itemEl.contains(x) && x.getClientRects().length))
                     || cands.find(x => x.getClientRects().length);
              if(b){
                if(!b.classList.contains('on')) b.click();
                setTimeout(() => {
                  const pnl = b.closest('.cm-bar') && b.closest('.cm-bar').parentElement.querySelector('.cm-panel:not([hidden])');
                  (pnl || b).scrollIntoView({behavior:'smooth', block:'center'});
                }, 200);
                break;
              }
              await sleepMs(150);
            }
          }
        }
        return;
      }

      const rp = e.target.closest('[data-nreply]');
      if(rp){
        if(window.__closeNotif) window.__closeNotif();
        else document.getElementById('notifModal').hidden = true;   // پشتیبان
        await openMessages(rp.dataset.nreply);
        const box2 = document.getElementById('msgText');
        if(box2){
          box2.value = rp.dataset.nreplyTitle ? 'دربارهٔ ' + rp.dataset.nreplyTitle + ': ' : '';
          box2.focus();
        }
        return;
      }
      // پنهان کردن یک مورد بحرانی تا پایان امروز

      // کلیک روی یک مورد بحرانی: رفتن به فهرست همان شخص
      const gz = e.target.closest('.nz-go');
      if(gz && !e.target.closest('button')){
        if(window.__closeNotif) window.__closeNotif();
        else document.getElementById('notifModal').hidden = true;   // پشتیبان
        gotoAdminItem('general', 'general', gz.dataset.goWho || '');
        return;
      }

      const gt = e.target.closest('[data-goto-id]');
      if(gt && !(gt.classList.contains('nz') && e.target.closest('button'))){
        if(window.__closeNotif) window.__closeNotif();
        else document.getElementById('notifModal').hidden = true;   // پشتیبان
        const go = gt.querySelector('[data-fgo="1"]');
        if(go){ go.click(); return; }
        gotoAdminItem(gt.dataset.gotoKind, gt.dataset.gotoId, gt.dataset.gotoWho, 'doc');
        return;
      }
      // یادآوری مستقیم به کسی که گزارش نداده

      const nb = e.target.closest('button[data-nudge-to]');
      if(nb) openNudge(nb.dataset.nudgeTo, nb.dataset.nudgeKind, nb.dataset.nudgeId, nb.dataset.nudgeTitle);
    });
  })();

  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-nudge-to]');
    if(!b || e.target.closest('#notifBody')) return;
    openNudge(b.dataset.nudgeTo, b.dataset.nudgeKind, b.dataset.nudgeId, b.dataset.nudgeTitle);
  });

  /* ---------- پیام‌ها ---------- */
  const MSG_KIND = 'پیام';
  const PUBLIC_ROOM = 'گفت‌وگوی عمومی';
  let allMessages = [];

  /* همهٔ تلنگرها، پیام‌ها و نظرها با یک درخواست سبک و تازه */
  let nudgeCache = {t:0, rows:[]};
  const NUDGE_TTL = 8 * 1000;
  const NUDGE_COLS = 'id,created_at,date_fa,from_name,to_name,kind,item_id,title,message,seen';

  /* فقط «تازه بخوان» */
  function invalidateNudges(){ nudgeCache.t = 0;
    commentCache.t = 0; cmIndex = null; }

  const NUDGE_DATA_KINDS = ['برنامه زمانبندی','منابع برنامه','کالای انبار','گردش انبار','درخواست انبار','درخواست بازرسی','عدم انطباق','چک‌لیست کیفیت',
    'کاور پروفایل','تغییر و ادعا','ماشین‌آلات','کارکرد ماشین','بودجه پروژه','عکس پیشرفت','پشتیبان سامانه'];
  /* مصرف شبکه: پیش‌تر هر ۴۰ ثانیه (و با پنجرهٔ گفت‌وگوی باز هر ۵ ثانیه) کل ۶۰۰ + ۱۵۰۰ ردیف دوباره
     دانلود می‌شد. حالا فقط ردیف‌های تازه (و اگر nudges_sync.sql اجرا شده، ردیف‌های تغییرکرده) گرفته
     می‌شود؛ کل فهرست هر چند دقیقه یک بار و بعد از هر ثبت خودِ کاربر از نو خوانده می‌شود. */
  let NUDGE_UPD = null;            // ستون updated_at هست؟ (null: هنوز معلوم نیست)
  const nudgeMx = (raw, mx) => { (raw || []).forEach(x => { [x.created_at, x.updated_at].forEach(t => { if(t && (!mx || t > mx)) mx = t; }); }); return mx; };
  /* درخواست هم‌زمان یکی می‌شود — هنگام باز شدن برنامه پیام‌ها، نظرها و نشان‌ها هم‌زمان همین فهرست را می‌خواستند و چند بار دریافت می‌شد */
  let nudgeBusy = null;
  function loadAllNudges(force){
    if(nudgeBusy && !force) return nudgeBusy;
    const p = loadAllNudges0(force); nudgeBusy = p;
    p.then(() => { if(nudgeBusy === p) nudgeBusy = null; }, () => { if(nudgeBusy === p) nudgeBusy = null; });
    return p;
  }
  async function loadAllNudges0(force){
    if(!force && nudgeCache.t && (Date.now() - nudgeCache.t) < NUDGE_TTL) return nudgeCache.rows;
    let rows = nudgeCache.rows, mx = nudgeCache.mx || '', full = nudgeCache.full || 0;
    /* کلید حافظه = کاربر + پروژه */
    const me = activeUserName(), ck = me + '|' + (function(){ try{ return pjHdrId() || ''; }catch(e){ return ''; } })();
    if(nudgeCache.who && nudgeCache.who !== ck){ rows = []; mx = ''; full = 0; }
    try{
      if(BACKEND === 'supabase'){
        const notData = '&kind=not.in.(' + encodeURIComponent(NUDGE_DATA_KINDS.map(k => '"' + k + '"').join(',')) + ')';
        const cols = NUDGE_COLS + (NUDGE_UPD ? ',updated_at' : '');
        const fullDue = !mx || !rows || !rows.length || nudgeCache.who !== ck || Date.now() - full > (NUDGE_UPD ? 10 : 3) * 60000;
        if(!fullDue){
          /* فقط آنچه بعد از آخرین دریافت آمده یا عوض شده */
          const since = encodeURIComponent(mx);
          const dq = NUDGE_UPD ? '&or=' + encodeURIComponent('(created_at.gt."' + mx + '",updated_at.gt."' + mx + '")') : '&created_at=gt.' + since;
          const raw = await supaFetch('nudges?select=' + cols + notData + dq + '&order=created_at.desc&limit=500');
          if(raw && raw.length){
            const fresh = raw.map(x => fromSupa('nudges', x)), ids = new Set(fresh.map(r => String(pick(r,N.id))));
            rows = fresh.concat((rows || []).filter(r => !ids.has(String(pick(r,N.id)))));
            mx = nudgeMx(raw, mx);
          }
        }else{
          /* ردیف‌های داده‌ای (انبار، کیفیت، بودجه، کاور پروفایل…) لودر خودشان را دارند؛
             کاور پروفایل عکس base64 است و هر ۲۵ ثانیه دانلود و پردازشش گوشی را هنگ می‌کرد */
          let raw;
          try{ raw = await supaFetch('nudges?select=' + NUDGE_COLS + (NUDGE_UPD !== false ? ',updated_at' : '') + notData + '&order=created_at.desc&limit=600'); if(NUDGE_UPD == null) NUDGE_UPD = true; }
          catch(er){ if(NUDGE_UPD == null && er && (er.status === 400 || /42703|updated_at/.test(String(er.message)))){ NUDGE_UPD = false; raw = await supaFetch('nudges?select=' + NUDGE_COLS + notData + '&order=created_at.desc&limit=600'); } else throw er; }
          rows = (raw || []).map(x => fromSupa('nudges', x));
          let mx2 = nudgeMx(raw, '');
          /* پیام‌های خودِ کاربر جدا گرفته می‌شوند: پیش‌تر ردیف‌های سیستمی (آپلود، نقص
             گزارش، نظر…) جای پیام‌ها را در ۶۰۰ ردیف آخر می‌گرفتند و پیام‌ها گم می‌شدند */
          try{
            if(me){
              const qv = v => '"' + String(v).replace(/"/g, '') + '"';
              const orq = '(to_name.eq.' + qv(me) + ',from_name.eq.' + qv(me) + ',to_name.eq.' + qv(PUBLIC_ROOM) + ',to_name.like.' + qv('گروه:*') + ')';
              const rawM = await supaFetch('nudges?select=' + NUDGE_COLS + (NUDGE_UPD ? ',updated_at' : '') + '&kind=eq.' + encodeURIComponent(MSG_KIND)
                + '&or=' + encodeURIComponent(orq) + '&order=created_at.desc&limit=1500');
              const seen = new Set(rows.map(r => String(pick(r,N.id))));
              (rawM || []).forEach(x => { const r = fromSupa('nudges', x); if(!seen.has(String(pick(r,N.id)))){ seen.add(String(pick(r,N.id))); rows.push(r); } });
              mx2 = nudgeMx(rawM, mx2);
            }
          }catch(e){}
          mx = mx2; full = Date.now();
        }
      }else{
        const b = await fetchBundle(normDate(dateInput.value) || todayShamsi());
        rows = b.nudges || [];
      }
    }catch(e){}
    nudgeCache = {t: Date.now(), rows: rows, mx, full, who: ck};
    return rows;
  }

  /* هر جا پیام یا تلنگر تازه‌ای رد و بدل شد، این را صدا بزن */
  async function syncInbox(){
    try{
      await loadMessages(true);
      if(typeof loadNotif === 'function') await loadNotif(false);
      if(typeof refreshBell === 'function') refreshBell();
    }catch(e){}
  }
  window.syncInbox = syncInbox;

  async function loadMessages(force){
    try{
      allMessages = await loadAllNudges(force);
      try{ buildReactCache(allMessages); }catch(e){}
      refreshUnreadMap();
      const me = activeUserName();
      const seenM = new Set();
      const unread = allMessages.reduce((n, r) => {
        if(pick(r,N.kind) !== MSG_KIND) return n;   // تلنگر و نظر در زنگوله شمرده می‌شوند
        if(pick(r,N.state) === 'خوانده‌شده') return n;
        const toMe = nameKey(pick(r,N.to)) === nameKey(me);
        if(!toMe) return n;   // اتاق‌ها (عمومی و گروه) جدا و برای هر کاربر شمرده می‌شوند
        const id = String(pick(r,N.id) || '');
        if(id && seenM.has(id)) return n;
        if(id) seenM.add(id);
        return n + 1;
      }, 0) + (function(){ try{ return roomsUnreadAll(); }catch(e){ return 0; } })();
      const el = document.getElementById('msgCount');
      if(el){
        el.hidden = !unread;
        el.textContent = unread ? (unread > 99 ? '+۹۹' : toFa(unread)) : '';
        el.title = unread ? (toFa(unread) + ' پیام خوانده‌نشده') : '';
      }
      if(typeof refreshBell === 'function') refreshBell();
    }catch(e){}
  }

