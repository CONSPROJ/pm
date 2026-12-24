  /* ===================== موتور یکپارچهٔ اعلان‌ها =====================
     چهار منبع، یک جریان: موعدها، تلنگرها، نظر و تگ، گزارش نفرستاده.
     همهٔ کارت‌ها یک ساختار و یک رفتار دارند. */

  const FEED_ICON = {
    due:     icon('clock'),
    nudge:   icon('bell'),
    mention: icon('at'),
    comment: icon('chat-circle'),
    missing: icon('file-dashed'),
    done:    icon('check-circle'),
    critical:icon('warning'),
    readAll: icon('checks'),
    eye:     icon('eye'),
    trash:   icon('trash'),
    check:   icon('check'),
    arrow:   icon('caret-left')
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
    if(feedSrvOff) return;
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
    if(feedSrvOff) return;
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
