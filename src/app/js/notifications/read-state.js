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
