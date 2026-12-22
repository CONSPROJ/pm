  /* ====== راهنمای ورود اول ======
     بار اولی که هر کس وارد می‌شود، یک خوش‌آمد کوتاه می‌بیند و اگر
     بخواهد، راهنمای چندمرحله‌ای که هر بخش اصلی را روشن می‌کند و در
     یک جمله می‌گوید به چه کار می‌آید. فقط بخش‌هایی که آن شخص اجازه‌اش را
     دارد نشان داده می‌شود. از پروفایل دوباره قابل دیدن است. */
  const TOUR_KEY = 'siteLogM.tour.v1:';
  const TOUR_STEPS = [
    {sel:'#tabHome', t:'خانه',
     d:'صفحهٔ اول شما: کارهای خودتان، وضعیت گزارش امروز و خلاصهٔ پروژه — برای هر نقش متناسب با کارش.'},
    {sel:'#tabWrite', t:'ثبت تازه',
     d:'هر چیزی که ثبت می‌کنید از همین «+» شروع می‌شود: گزارش پیمانکاری و کارگری، درخواست خرید، اسناد دفتر فنی و فعالیت تازه.'},
    {sel:'#tabView', t:'گزارش‌ها',
     d:'گزارش هر روز، هفته یا ماه — زمانی، مالی و اداری، نیروی انسانی و نیروی کارگری. گزارش امروز خودش باز می‌شود.'},
    {sel:'#tabTasks', t:'میز کار',
     d:'فعالیت‌ها با موعدشان، و بالای صفحه بخش‌هایی که به آن‌ها دسترسی دارید: کارگری، HSE، انبار، تدارکات، کیفیت و…'},
    {sel:'#tabAdmin', t:'اسناد',
     d:'صورت وضعیت، قرارداد، نامه، صورتجلسه و اسناد طراحی — و گردش بررسی هر کدام، از بررسی داخلی تا کارفرما.'},
    {sel:'#deckBtn', t:'کارت‌های فعالیت',
     d:'مهم‌ترین کارهای امروز، کارت‌به‌کارت. روزتان را از همین‌جا شروع کنید.'},
    {sel:'#bellBtn', t:'اعلان‌ها',
     d:'تلنگرها، نظرها، یادآوری‌ها و نقص گزارش‌ها اینجا می‌آیند. عددِ روی زنگوله یعنی چیزی منتظر شماست.'},
    {sel:'#msgBtn', t:'پیام‌ها', d:'گفت‌وگو با همکاران؛ عکس و فایل هم می‌شود فرستاد.'},
    {sel:'#spBtn', t:'جست‌وجو', d:'هر سند، شخص، پیمانکار یا بخش را از اینجا پیدا کنید.'},
    {sel:'.h3-q .h3-qh', t:'دسترسی سریع', d:'این را باز کنید: هر کاری که می‌توانید انجام دهید، با مسیرش در سامانه. راهنمای کامل هم همین‌جاست.'},
    {sel:'.h3-tiles', t:'کارتابل من', d:'کاشی‌هایی متناسب با کار شما؛ عدد قرمز یعنی چیزی منتظر اقدام شماست.'},
    {sel:'#whoChip', t:'پروفایل شما', d:'عکس و کاور، ظاهر سایت، اندازهٔ نوشته، مرخصی و خروج از حساب.'}
  ];

  function tourSeen(){
    try{ return !!localStorage.getItem(TOUR_KEY + nameKey(activeUserName() || '')); }
    catch(e){ return true; }
  }
  function tourMark(){
    try{ localStorage.setItem(TOUR_KEY + nameKey(activeUserName() || ''), '1'); }catch(e){}
  }
  function uiMaybeTour(){
    if(!activeUserName() || tourSeen()) return;
    const um = document.getElementById('userModal');
    if(document.documentElement.classList.contains('locked') || (um && !um.hidden)){
      setTimeout(uiMaybeTour, 1200);
      return;
    }
    if(document.querySelector('.tour-welcome, .tour-card')) return;
    tourWelcome();
  }

  const TOUR_HERO = '<svg viewBox="0 0 420 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'
    + '<defs><linearGradient id="twG" x1="0" y1="0" x2="0" y2="1">'
    +   '<stop offset="0" stop-color="#fff" stop-opacity=".28"/>'
    +   '<stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient></defs>'
    + '<circle cx="330" cy="46" r="22" fill="#fff" opacity=".18"/>'
    + '<circle cx="330" cy="46" r="12" fill="#fff" opacity=".35"/>'
    + '<g>'
    +   '<rect class="bld" x="40"  y="78" width="46" height="72" rx="4" fill="url(#twG)"/>'
    +   '<rect class="bld" x="96"  y="48" width="58" height="102" rx="4" fill="url(#twG)"/>'
    +   '<rect class="bld" x="164" y="66" width="40" height="84" rx="4" fill="url(#twG)"/>'
    +   '<rect class="bld" x="214" y="30" width="64" height="120" rx="4" fill="url(#twG)"/>'
    +   '<rect class="bld" x="288" y="88" width="50" height="62" rx="4" fill="url(#twG)"/>'
    + '</g>'
    + '<g fill="#fff" opacity=".55">'
    +   '<rect x="106" y="60" width="8" height="8" rx="1.5"/><rect x="122" y="60" width="8" height="8" rx="1.5"/>'
    +   '<rect x="138" y="60" width="8" height="8" rx="1.5"/><rect x="106" y="78" width="8" height="8" rx="1.5"/>'
    +   '<rect x="138" y="78" width="8" height="8" rx="1.5"/><rect x="226" y="44" width="9" height="9" rx="1.5"/>'
    +   '<rect x="242" y="44" width="9" height="9" rx="1.5"/><rect x="258" y="44" width="9" height="9" rx="1.5"/>'
    +   '<rect x="226" y="64" width="9" height="9" rx="1.5"/><rect x="258" y="64" width="9" height="9" rx="1.5"/>'
    +   '<rect x="242" y="84" width="9" height="9" rx="1.5"/>'
    + '</g>'
    + '<g class="crane" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".85">'
    +   '<path d="M372 150V26"/><path d="M340 30h78"/><path d="M372 26l-14 8M372 26l14 8"/>'
    +   '<path d="M408 30v26" stroke-width="1.6"/><rect x="402" y="56" width="12" height="9" rx="1.5" fill="#fff" stroke="none"/>'
    + '</g>'
    + '<path d="M0 149.5h420" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>'
    + '</svg>';


  /* ================= معرفی متحرک سامانه =================
     بار اول ورود (و از پروفایل)، یک معرفی داستان‌وار: هر بخش یک صحنه
     با تصویر متحرک و سه نکتهٔ کلیدی. خودش جلو می‌رود؛ با لمس نگه داشتن
     مکث می‌کند، با کشیدن یا فلش‌ها عقب و جلو می‌شود. صحنه‌ی بخش‌هایی که
     کاربر دسترسی ندارد نشان داده نمی‌شود. */
  const IX_DUR = 6500;
  const IX_LOGO = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M11 27V7.5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 21 7.5V27" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M21 27V13h3.5A1.5 1.5 0 0 1 26 14.5V27" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M11 27V17H7.5A1.5 1.5 0 0 0 6 18.5V27" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M14 11h1.5M17 11h1.5M14 15h1.5M17 15h1.5M14 19h1.5M17 19h1.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M4 27h24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const IX_I = {
    pen:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16z"/></svg>',
    users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14.5a6 6 0 013.5 5.5"/></svg>',
    chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h9M11 12h9M11 18h9"/></svg>',
    doc:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l5 5v12a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 01-3.4 0"/></svg>',
    check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>',
    spark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/></svg>',
    arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    arrowR:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>'
  };
  const ixVis = sel => { const el = document.querySelector(sel); return !!(el && !el.hidden && el.offsetParent !== null); };
  const ixCan = k => { try{ return (typeof can !== 'function') || can(k); }catch(e){ return true; } };

  /* صحنهٔ بخش‌های تازه: آیکن بزرگ با دو حلقه و سه برچسب شناور */
  function ixModArt(x){
    return '<div class="ixa ixa-mod" style="--mc:' + (x.col || '#5cc4be') + '"><span class="ixm-ring"></span><span class="ixm-ring r2"></span><span class="ixm-orb"></span>'
      + '<span class="ixm-core">' + x.big + '</span>'
      + (x.chips || []).map((c, n) => '<span class="ixm-chip c' + n + '" style="--d:' + (0.55 + n * 0.32).toFixed(2) + 's"><i>' + IX_I.check + '</i>' + esc(c) + '</span>').join('') + '</div>';
  }
  function ixArt(k, x){
    if(x && x.big) return ixModArt(x);
    const row = (w, d) => '<i style="--w:' + w + '%;--d:' + d + 's"></i>';
    switch(k){
      case 'hello': { /* صحنهٔ خوشامد: عکس خود پروژه (اگر هست) با نام، شهر، مرحله و ساختمان‌ها؛ وگرنه نشان سامانه */
        let pj = null, cv = ''; try{ pj = window.pjCur ? window.pjCur() : null; if(pj && !ixPjOk(pj)) pj = null; if(pj && ((pj.images || []).length || pj.logo)) cv = window.pjCoverOf(pj, 'pi-cv'); }catch(e){}
        if(cv && cv.indexOf(' has') !== -1){ let B = []; try{ B = window.pjBlocks ? window.pjBlocks() : []; }catch(e){} let nf = 0; try{ nf = BUILDING.filter(f => f.kind !== 'blk').length; }catch(e){}
          const ph = window.pjPhaseLabel ? window.pjPhaseLabel() : '';
          const tags = [ph, B.length > 1 ? toFa(B.length) + ' ساختمان' : '', nf ? toFa(nf) + ' طبقه' : ''].filter(Boolean);
          return '<div class="ixa ixa-hello ixh-ph"><figure class="ixh-photo">' + cv + '<figcaption><b>' + esc(pj.name || '') + '</b>' + (pj.city ? '<small>' + esc(pj.city) + '</small>' : '') + '</figcaption></figure>'
            + (tags.length ? '<div class="ixh-tags">' + tags.map((t, n) => '<span style="--d:' + (0.6 + n * 0.12).toFixed(2) + 's">' + esc(t) + '</span>').join('') + '</div>' : '') + '</div>'; }
        return '<div class="ixa ixa-hello">'
        + '<span class="ixh-ring"></span><span class="ixh-ring r2"></span><span class="ixh-ring r3"></span>'
        + '<span class="ixh-logo">' + IX_LOGO + '</span>'
        + '<div class="ixh-city">' + [38,62,48,80,54,70,44].map((h, n) =>
            '<b style="--h:' + h + '%;--d:' + (0.5 + n * 0.08).toFixed(2) + 's"></b>').join('') + '</div>'
        + '<span class="ixh-crane"></span></div>'; }
      case 'write': return '<div class="ixa ixa-write"><div class="ixc">'
        + '<div class="ixc-h"><span class="ixc-ic">' + IX_I.pen + '</span><b>گزارش روزانه</b><u>امروز</u></div>'
        + ['پیمانکار','تخصص','نفرات','شرح فعالیت'].map((l, n) =>
            '<div class="ixf"><span>' + l + '</span><em>' + row([72,55,30,88][n], (0.5 + n * 0.45).toFixed(2)) + '<s></s></em></div>').join('')
        + '<div class="ixc-send"><span>' + IX_I.send + 'ثبت گزارش</span><i class="ok">' + IX_I.check + '</i></div>'
        + '</div><span class="ix-plane">' + IX_I.send + '</span></div>';
      case 'crew': return '<div class="ixa ixa-crew"><div class="ixc">'
        + '<div class="ixc-h"><span class="ixw-ring"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16"/><circle class="fg" cx="20" cy="20" r="16"/></svg><b data-ixn="85">۰</b></span>'
        + '<span class="ixc-tt"><b>نفرات امروز</b><u>در گزارش</u></span></div>'
        + [['حاضر','ok'],['حاضر','ok'],['غایب','bad'],['حاضر','ok']].map((x, n) =>
            '<div class="ixw" style="--d:' + (0.35 + n * 0.22).toFixed(2) + 's"><span class="av"></span>'
            + '<span class="nm"><i style="--w:' + [70,54,62,48][n] + '%"></i><i class="s"></i></span>'
            + '<span class="chip ' + x[1] + '" style="--d2:' + (1.4 + n * 0.35).toFixed(2) + 's">' + x[0] + '</span></div>').join('')
        + '</div></div>';
      case 'reports': return '<div class="ixa ixa-rep"><div class="ixc">'
        + '<div class="ixr-kpi"><span><u>نفرات</u><b data-ixn="128">۰</b></span><span><u>فعالیت</u><b data-ixn="36">۰</b></span><span><u>پیشرفت</u><b data-ixn="74" data-suf="٪">۰</b></span></div>'
        + '<div class="ixr-ch"><div class="bars">' + [40,65,52,80,58,92,70].map((h, n) =>
            '<i style="--h:' + h + '%;--d:' + (0.6 + n * 0.09).toFixed(2) + 's"></i>').join('') + '</div>'
        + '<svg viewBox="0 0 100 50" preserveAspectRatio="none"><path pathLength="100" d="M2 38 L17 26 L31 31 L46 17 L60 23 L74 9 L98 14"/></svg></div>'
        + '</div></div>';
      case 'tasks': return '<div class="ixa ixa-tasks"><div class="ixc">'
        + '<div class="ixt-top"><b>لیست فعالیت</b><span class="ixt-p"><i></i></span><u data-ixn="66" data-suf="٪">۰</u></div>'
        + [0,1,2].map(n => '<div class="ixt" style="--d:' + (0.4 + n * 0.2).toFixed(2) + 's">'
            + '<span class="ck' + (n < 2 ? ' on' : '') + '" style="--d2:' + (1.3 + n * 0.55).toFixed(2) + 's">' + IX_I.check + '</span>'
            + '<span class="tx"><i style="--w:' + [78,60,70][n] + '%"></i><i class="s"></i></span>'
            + '<span class="due ' + ['ok','warn','hot'][n] + '">' + ['۳ روز','فردا','امروز'][n] + '</span></div>').join('')
        + '</div></div>';
      case 'admin': return '<div class="ixa ixa-adm">'
        + '<div class="ixp">'
        + ['ثبت','بررسی داخلی','تأیید','کارفرما'].map((l, n) =>
            '<span class="node" style="--d:' + (0.6 + n * 0.7).toFixed(2) + 's"><i>' + (n === 3 ? IX_I.check : toFa(n + 1)) + '</i><u>' + l + '</u></span>').join('')
        + '<span class="line"><b></b></span>'
        + '<span class="doc">' + IX_I.doc + '</span>'
        + '</div>'
        + '<div class="ixa-docs">' + ['صورت وضعیت','قرارداد','نامه','صورتجلسه'].map((l, n) =>
            '<span style="--d:' + (0.3 + n * 0.12).toFixed(2) + 's">' + IX_I.doc + l + '</span>').join('') + '</div>'
        + '</div>';
      case 'notif': return '<div class="ixa ixa-nf">'
        + '<span class="ixn-bell">' + IX_I.bell + '<i>۳</i></span>'
        + [['c','موعد قرارداد نزدیک است','امروز'],['o','فعالیت تکمیل شد','۱۰ دقیقه پیش'],['w','تلنگر تازه','۲۵ دقیقه پیش']].map((x, n) =>
            '<div class="ixn ' + x[0] + '" style="--d:' + (0.7 + n * 0.45).toFixed(2) + 's"><span class="ic"></span>'
            + '<span class="tx"><b>' + x[1] + '</b><u>' + x[2] + '</u></span></div>').join('')
        + '</div>';
      default: return '<div class="ixa ixa-end">'
        + '<span class="ixe-burst">' + Array.from({length:12}, (_, n) => '<i style="--r:' + (n * 30) + 'deg;--d:' + (0.25 + (n % 4) * 0.06).toFixed(2) + 's"></i>').join('') + '</span>'
        + '<span class="ixe-ok">' + IX_I.check + '</span></div>';
    }
  }

  /* خوشامد محترمانه برای مدیریت و سرپرست کارگاه: «جناب آقای مهندس …» با
     نام کامل و سمت؛ برای بقیه همان نام کوچک */
  function welcomeName(){
    const full = String(activeUserName() || '').trim();
    if(!full) return '';
    /* همه محترمانه: «جناب آقای / سرکار خانم» + «دکتر» یا «مهندس» + نام کامل؛ بی‌عنوان: نام کامل */
    const sp = (typeof umSplitName === 'function') ? umSplitName(full) : {t:'', f:full, l:''};
    const base = [sp.f, sp.l].filter(Boolean).join(' ') || full.replace(/^(آقای|خانم|مهندس|دکتر)\s+/g, '');
    const t = String(sp.t || ''), fem = /خانم/.test(t), dr = /دکتر/.test(t), eng = /مهندس/.test(t);
    if(!t) return full;
    return (fem ? 'سرکار خانم' : 'جناب آقای') + (dr ? ' دکتر' : eng ? ' مهندس' : '') + ' ' + base;
  }
  function welcomeSub(){
    const full = String(activeUserName() || '').trim();
    const rk = (typeof roleTagOf === 'function') ? roleTagOf(full) : '';
    let rl = ''; try{ rl = roleOf(full) || ''; }catch(e){}
    return rk ? (rl || ROLE_TAG[rk].t) : '';
  }
  /* نام و عکس پروژه فقط برای عضوِ قطعیِ همان پروژه؛ تا عضویت معلوم نشده یا عضو نیست، خوشامد عمومی */
  function ixPjOk(pj){ try{ pj = pj || (window.pjCur && window.pjCur()); if(!pj) return false;
      if(!(window.pjMineList ? window.pjMineList() : []).some(x => x.id === pj.id)) return false;
      return pj.id !== 'p1' || (window.pjP1Me && window.pjP1Me() === true); }catch(e){ return false; } }
  function introSlides(){
    const first = welcomeName();
    const proj = ixPjOk() ? ((document.getElementById('brandProject') || {}).textContent || '') : '';
    const S = [
      {k:'hello', ic:IX_I.spark, kick:'سامانهٔ پروژه' + (proj ? ' · ' + proj : ''),
       t:(first ? first + '، ' : '') + 'خوش آمدید',
       d:(welcomeSub() ? welcomeSub() + ' گرامی؛ ' : '') + ((function(){ try{ return window.pjIsDesign && window.pjIsDesign(); }catch(e){ return false; } })() ? 'همهٔ کارهای طراحی و هماهنگی پروژه در یک جا: از اسناد و ترنسمیتال تا پیگیری نامه‌ها و تیم‌های طراحی.' : 'همهٔ کارهای روزانهٔ کارگاه در یک جا: از گزارش امروز تا پیگیری نامه‌ها.') + ' در چند ثانیه نشانتان می‌دهیم هر بخش به چه کار می‌آید.',
       p:[]},
      {k:'write', ic:IX_I.pen, kick:'ثبت گزارش', show:() => ixVis('#tabWrite') && ixCan('write.daily'),
       t:'گزارش روزانه، در چند دقیقه',
       d:'پیمانکاران، نفرات، ماشین‌آلات و موانع روز را بخش‌به‌بخش ثبت کنید؛ آخر هر فرم یک دکمهٔ «ثبت گزارش» هست.',
       p:['انتخاب سریع از فهرست‌ها یا تایپ آزاد','دیدن گزارش‌های سابق','کپی متن گزارش با یک لمس']},
      {k:'crew', ic:IX_I.users, kick:'ثبت گزارش · کارگری', show:() => ixVis('#tabWrite') && ixCan('write.crew'),
       t:'حضور و کار نیروها، یک نگاه',
       d:'فهرست کارگران آماده است؛ کسانی را که با شما کار کرده‌اند اضافه کنید و ساعت و شرح کار را بنویسید.',
       p:['جست‌وجو با نام، سمت یا کد پرسنلی','اضافه‌کاری و انتقال مصالح در همان بخش','خروجی اکسل و پی‌دی‌اف']},
      {k:'reports', ic:IX_I.chart, kick:'گزارش‌ها', show:() => ixVis('#tabView'),
       t:'هر روز، هفته و ماه در یک نگاه',
       d:'گزارش امروز خودش باز می‌شود؛ بازه را عوض کنید تا زمانی، مالی و اداری، نیروی انسانی و کارگری را ببینید.',
       p:['نمودار و آمار هر بازه','نیروی انسانی و کارکرد کارگران','خروجی پی‌دی‌اف برای ارسال']},
      {k:'tasks', ic:IX_I.list, kick:'لیست فعالیت', show:() => ixVis('#tabTasks'),
       t:'کارهای سپرده‌شده، با موعدشان',
       d:'وضعیت هر کار را همین‌جا عوض کنید تا بقیه هم ببینند؛ موعدهای نزدیک با رنگ هشدار می‌دهند.',
       p:['فیلتر وضعیت با یک لمس','تقویم موعدها و ابلاغ‌ها','نظر، تلنگر و اشتراک روی هر کار']},
      {k:'admin', ic:IX_I.doc, kick:'دفتر فنی', show:() => ixVis('#tabAdmin'),
       t:'اسناد دفتر فنی، از بررسی تا کارفرما',
       d:'صورت وضعیت، قرارداد، نامه، صورتجلسه و اسناد طراحی — با گردش بررسی هر کدام، از بررسی داخلی تا تأیید کارفرما.',
       p:['مسئول و موعد برای هر سند','بررسی داخلی چندنفره','دیدن مرحله‌ای که سند در آن است']},
      {k:'home2', ic:IX_I.spark, kick:'خانه', big:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 12h18"/></svg>', col:'#6aa9c9', chips:['دسترسی سریع','کارتابل من','اولویت‌ها'],
       t:'هر کس، کارتابل خودش', d:'خانه برای هر نفر بنا به کارش چیده می‌شود: انباردار انبار را می‌بیند، بازرس بازرسی‌ها را. «دسترسی سریع» را باز کنید تا هر کار را با مسیرش ببینید.',
       p:['کاشی‌ها با عدد و هشدار','دسترسی سریع با مسیر هر کار','راهنمای کامل از همان‌جا']},
      {k:'wh', ic:IX_I.list, kick:'انبار', show:() => window.whVisible && window.whVisible(), big:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 4l9 5.5V20H3z"/><path d="M7 20v-7h10v7M7 16.5h10"/></svg>', col:'#d4bf74', chips:['رسید از تدارکات','حواله و امانت','کاردکس'],
       t:'انبار و تدارکات، یکپارچه', d:'کالایی که خریده شده با یک رسید وارد انبار می‌شود؛ خروج کالا با حواله به شخص یا پیمانکار و محل مصرف، ابزار با امانت و موعد برگشت، و درخواست کالا با تأیید ثبت می‌شود.',
       p:['موجودی و هشدار حد سفارش','تأیید دریافت توسط تحویل‌گیرنده','انبارگردانی و گزارش مصرف']},
      {k:'qc', ic:IX_I.check, kick:'کنترل کیفیت', show:() => window.qcVisible && window.qcVisible(), big:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6v3H9z"/><path d="M15 5.5h2.5A1.5 1.5 0 0 1 19 7v12.5A1.5 1.5 0 0 1 17.5 21h-11A1.5 1.5 0 0 1 5 19.5V7a1.5 1.5 0 0 1 1.5-1.5H9"/><path d="M8.5 13.5l2.3 2.3 4.7-4.8"/></svg>', col:'#7fc0e0', chips:['درخواست بازرسی','چک‌لیست','NCR'],
       t:'کیفیت، بند به بند', d:'پیمانکار درخواست بازرسی می‌دهد؛ بازرس با چک‌لیست بند به بند می‌سنجد. رد شد؟ NCR خودکار ساخته می‌شود تا اقدام اصلاحی و بستن.',
       p:['۱۰ چک‌لیست آماده','عکس بازرسی','درصد پذیرش هر پیمانکار']},
      {k:'co', ic:IX_I.doc, kick:'تغییرات و ادعاها', show:() => window.coVisible && window.coVisible(), big:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 14h6M13 11v6"/><path d="M4 7v14h10"/></svg>', col:'#e3a07a', chips:['اثر مالی','اثر زمانی','اعمال در صورت وضعیت'],
       t:'هر تغییر، با اثرش', d:'دستور تغییر کار، ادعای پیمانکار و ادعا از کارفرما — با مبلغ، روز تمدید، تأیید یا تأیید جزئی، و اعمال در صورت وضعیت.',
       p:['سابقهٔ کامل تصمیم‌ها','وصل به قرارداد','در بودجه و پروندهٔ پیمانکار']},
      {k:'mc', ic:IX_I.chart, kick:'ماشین‌آلات', show:() => window.mcVisible && window.mcVisible(), big:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17h11V9h4l3 4v4h-2"/><circle cx="7" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/><path d="M5 9V5h6v4"/></svg>', col:'#aab4c3', chips:['کارکرد','خرابی','سرویس'],
       t:'ماشین‌آلات زیر نظر', d:'ساعت کار، خرابی و سرویس هر دستگاه؛ آمادگی به کار، هزینه و موعد سرویس بعدی، بدون دفترچه.',
       p:['هشدار سرویس و خرابی باز','هزینهٔ ماهانهٔ هر دستگاه','گزارش و خروجی اکسل']},
      {k:'fin', ic:IX_I.chart, kick:'کنترل پروژه و مالی', show:() => ixVis('#tabView') && (ixCan('rep.cf') || ixCan('rep.pc')), big:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 20.5h17"/><path d="M4.5 18c3.5-.4 5-2.5 7-7s3.8-6.2 8-6.5"/></svg>', col:'#6fbf8a', chips:['منحنی S','بودجه','پیش‌بینی نقدی'],
       t:'پروژه زیر ذره‌بین', d:'منحنی S برنامه و واقعی، تأخیرها و راندمان؛ بودجه، تعهد، پرداخت و نیاز نقدی ماه‌های آینده در یک نگاه.',
       p:['گزارش کنترل پروژه','بودجه و جریان نقدی','گزارش انبار، کیفیت و ماشین‌آلات']},
      {k:'gal', ic:IX_I.doc, kick:'آرشیو و گالری', show:() => ixVis('#tabAdmin'), big:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>', col:'#a898e6', chips:['همهٔ فایل‌ها','فرم‌های خام','گالری پیشرفت'],
       t:'هر فایل و هر عکس، یک جا', d:'همهٔ پیوست‌ها، فرم‌های خام و عکس‌های پیشرفت کارگاه به ترتیب ماه و طبقه — با جست‌وجو و نمایش تمام‌صفحه.',
       p:['جدول جامع همهٔ اسناد','نمای جدولی مثل DCC','عکس پیشرفت با طبقه و فعالیت']},
      {k:'safe', ic:IX_I.check, kick:'امنیت', big:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/></svg>', col:'#8ea2ec', chips:['کار آفلاین','پشتیبان رمزدار','خروج خودکار'],
       t:'امن، حتی بدون اینترنت', d:'اینترنت قطع شد؟ ثبت‌ها در صف می‌مانند و بعد خودکار فرستاده می‌شوند. پشتیبان روزانهٔ رمزدار و سابقهٔ هر ورود و تغییر.',
       p:['صف ارسال خودکار','پشتیبان رمزدار در فضای ابری','هشدار ورود ناموفق']},
      {k:'notif', ic:IX_I.bell, kick:'اعلان‌ها و کارت‌های فعالیت',
       t:'هیچ چیزی از قلم نمی‌افتد',
       d:'تلنگرها، نظرها، موعدهای نزدیک و نقص گزارش‌ها روی زنگوله می‌آیند؛ کارت‌های فعالیت هم مهم‌ترین کارهای امروز را کنار هم می‌گذارند.',
       p:['دسته‌بندی بر اساس فوریت','پاسخ و یادآوری از همان‌جا','کارت‌های فعالیتِ امروز']},
      {k:'end', ic:IX_I.check, kick:'همه‌چیز آماده است', end:true,
       t:'آماده‌اید؟',
       d:'همین حالا شروع کنید، یا با راهنمای گام‌به‌گام هر دکمه را روی صفحه ببینید. این معرفی از پروفایل شما دوباره در دسترس است.',
       p:[]}
    ];
    /* معرفی متناسب با مرحلهٔ پروژه و کوتاه: فقط بخش‌هایی که در همین مرحله به کار می‌آیند (حداکثر ۵ صحنهٔ محتوا) */
    let dz = false; try{ dz = !!(window.pjIsDesign && window.pjIsDesign()); }catch(e){}
    const ph = (function(){ try{ return window.__pjPhase || ''; }catch(e){ return ''; } })();
    const SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">';
    const DZ = [
      {k:'dsn', ic:IX_I.doc, kick:'اسناد طراحی', show:() => ixVis('#tabAdmin'), big:SV + '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/></svg>', col:'#7fb2e5', chips:['MDR','ویرایش‌ها','ترنسمیتال'],
       t:'هر نقشه، با ویرایش و کدش', d:'سندهای هر رشته با کد استاندارد (ISO 19650 یا فازهای ایران) ثبت می‌شوند؛ هر ویرایش، وضعیت بررسی و ترنسمیتالش کنار سند می‌ماند.',
       p:['فهرست اسناد (MDR) هر رشته','گردش بررسی تا تأیید کارفرما','کدگذاری خودکار از بلوک، طبقه و فاز']},
      {k:'dteam', ic:IX_I.users, kick:'تیم‌های طراحی', show:() => ixVis('#tabTasks'), big:SV + '<circle cx="12" cy="5.5" r="2.5"/><circle cx="5" cy="17" r="2.5"/><circle cx="19" cy="17" r="2.5"/><path d="M12 8v4M12 12l-6 3M12 12l6 3"/></svg>', col:'#8fd0b0', chips:['معماری','سازه','تأسیسات'],
       t:'رشته‌ها و مسئولیت‌ها، روشن', d:'چارت پروژه تیم هر رشته را نشان می‌دهد و دسترسی هر نفر از همان سمت می‌آید؛ هماهنگی بین رشته‌ها و استعلام‌ها (RFI) یک‌جاست.',
       p:['چارت سازمانی و سمت‌ها','استعلام فنی و پاسخ','هماهنگی بین رشته‌ها']}
    ];
    /* معرفی بر اساس نقش (تجربهٔ نقش‌ها): هر نقش فقط صحنه‌های کار خودش را می‌بیند */
    const RS = [
      {k:'rcons1', ic:IX_I.doc, kick:'سازمان من', big:SV + '<path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 21v-5h6v5"/></svg>', col:'#9b83e0',
       t:'کار داخلی تیم، جدا از پروژه', d:'سند را در «سازمان من» پیش‌نویس کنید؛ سرپرست تیم بازبینی و تأیید می‌کند. تا وقتی آن را نفرستید، تیم پروژه و کارفرما نمی‌بینندش.',
       p:['پیش‌نویس و بازبینی داخلی','کد خودکار از کدینگ مرکزی پروژه','تاریخچهٔ کامل هر سند']},
      {k:'rcons2', ic:IX_I.check, kick:'ارسال به پروژه', big:SV + '<path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></svg>', col:'#7fb2e5',
       t:'یک کلیک تا پروژه', d:'سند تأییدشده را انتخاب و «ارسال به پروژه» را بزنید؛ ترانسمیتال خودش پر می‌شود و نتیجهٔ بررسی و نظرها کنار همان سند برمی‌گردد.',
       p:['ترانسمیتال پیش‌پر با کد و فایل','نتیجهٔ بررسی و نظر روی همان سند','ویرایش تازه برای ارسال دوباره']},
      {k:'rctr', ic:IX_I.doc, kick:'اسناد من در پروژه', big:SV + '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/></svg>', col:'#e0a35b',
       t:'صورت وضعیت و نامه، از یک جا', d:'از «اسناد» صورت وضعیت و نامه بفرستید؛ هر چه منتظر شماست و نتیجهٔ ارسالی‌هایتان همان‌جا دیده می‌شود.',
       p:['ثبت صورت وضعیت','مکاتبات منتظر من','کارهای ابلاغ‌شده با موعد']},
      {k:'remp', ic:IX_I.check, kick:'کارتابل کارفرما', big:SV + '<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9"/></svg>', col:'#6fbf8f',
       t:'تصمیم‌ها و وضعیت پروژه', d:'هر چه منتظر تأیید شماست در «کارتابل تأیید» جمع است؛ پیشرفت، تأخیر و گزارش هفتگی پروژه از خانه و گزارش‌ها.',
       p:['کارتابل تأیید','گزارش هفتگی آماده','نامه‌ها و مکاتبات']},
      {k:'rsite', ic:IX_I.users, kick:'کارگاه', big:SV + '<path d="M4 17h16M6 17v-3a6 6 0 0112 0v3"/><path d="M3 20h18"/></svg>', col:'#6fbf8f',
       t:'کار امروز کارگاه، جلوی چشم', d:'گزارش روزانه، حضور نیروها، کیفیت و ایمنی از خانه و میز کار در دسترس است. میز کار با «نمای ساده» شروع می‌شود و «نمای کامل» بقیهٔ بخش‌ها را می‌آورد.',
       p:['ثبت سریع از گوشی','نمای ساده و کامل میز کار','هشدار موعدها و موانع']},
      {k:'rcore', ic:IX_I.list, kick:'میز کار', big:SV + '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>', col:'#7fb2e5',
       t:'فقط آنچه به کارتان می‌آید', d:'میز کار با «نمای ساده» بخش‌های پرکاربرد نقش شما را نشان می‌دهد؛ هر وقت لازم شد «نمای کامل» را بزنید.',
       p:['نمای ساده و کامل','جست‌وجو در کل سامانه','کارهای منتظر شما بالای صفحه']}];
    let rr = ''; try{ rr = window.rxRole ? window.rxRole() : ''; }catch(e){}
    const KEEP = rr === 'cons' ? ['hello', 'rcons1', 'rcons2', 'tasks', 'notif', 'end']
      : rr === 'ctr' ? ['hello', 'rctr', 'tasks', 'notif', 'end']
      : rr === 'emp' ? ['hello', 'remp', 'reports', 'notif', 'end']
      : rr === 'site' ? ['hello', 'rsite', 'write', 'crew', 'tasks', 'end']
      : dz ? ['hello'].concat(rr === 'core' ? ['rcore'] : []).concat(['dsn', 'dteam', 'tasks', 'notif', 'end'])
      : ph === 'handover' ? ['hello', 'tasks', 'admin', 'reports', 'notif', 'end']
      : ['hello'].concat(rr === 'core' ? ['rcore'] : []).concat(['write', 'crew', 'tasks', 'admin', 'fin', 'end']);
    if(dz){ const t = S.find(x => x.k === 'tasks'); if(t){ t.t = 'ابلاغ و پیگیری کارهای طراحی'; t.d = 'هر کار طراحی با مسئول و موعدش؛ وضعیت را همین‌جا عوض کنید تا مدیر طرح و بقیهٔ تیم ببینند.'; t.p = ['موعدهای ارسال هر فاز','نظر و تلنگر روی هر کار','تقویم ابلاغ‌ها']; } }
    const ALL = S.concat(DZ, RS);
    return KEEP.map(k => ALL.find(x => x.k === k)).filter(x => x && (!x.show || x.show()));
  }

  /* عکس معرفی پروژه وقتی کامل بار شد ظاهر می‌شود (بی‌پرش) */
  document.addEventListener('load', e => { const t = e.target; if(t && t.tagName === 'IMG' && t.closest && t.closest('.ixh-photo')) t.classList.add('ld'); }, true);
  const ixImgReady = root => { try{ root.querySelectorAll('.ixh-photo img').forEach(i => { if(i.complete && i.naturalWidth) i.classList.add('ld'); }); }catch(e){} };
  function introShow(){
    if(document.querySelector('.ix')) return;
    const S = introSlides();
    const reduce = uiReduced();
    const wrap = document.createElement('div');
    wrap.className = 'ix';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'معرفی سامانه');
    wrap.style.setProperty('--dur', IX_DUR + 'ms');
    wrap.innerHTML = '<div class="ix-bg" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i><span class="ix-grid"></span></div>'
      + '<div class="ix-top">'
      +   '<div class="ix-bars">' + S.map((_, n) => '<button type="button" class="ix-bar" data-ixgo="' + n + '" aria-label="صحنهٔ ' + toFa(n + 1) + '"><b></b></button>').join('') + '</div>'
      +   '<button type="button" class="ix-skip" data-ix="skip">رد کردن</button>'
      + '</div>'
      + '<div class="ix-stage">'
      + S.map((x, n) => '<section class="ix-s ix-' + x.k + '" data-n="' + n + '" aria-hidden="true">'
          + '<div class="ix-art">' + ixArt(x.k, x) + '</div>'
          + '<div class="ix-tx">'
          +   '<span class="ix-k"><i>' + x.ic + '</i>' + esc(x.kick) + '</span>'
          +   '<h2>' + esc(x.t) + '</h2>'
          +   '<p>' + esc(x.d) + '</p>'
          +   (x.p.length ? '<ul class="ix-pts">' + x.p.map((t, j) =>
                '<li style="--j:' + j + '"><i>' + IX_I.check + '</i>' + esc(t) + '</li>').join('') + '</ul>' : '')
          +   (x.end ? '<div class="ix-cta">'
                + '<button type="button" class="ix-go" data-ix="start">شروع کار' + IX_I.arrow + '</button>'
                + '<button type="button" class="ix-alt" data-ix="tour">راهنمای گام‌به‌گام</button>'
                + '<button type="button" class="ix-alt" data-ix="help">راهنمای کامل</button></div>' : '')
          + '</div></section>').join('')
      + '</div>'
      + '<div class="ix-nav">'
      +   '<button type="button" class="ix-prev" data-ix="prev" aria-label="قبلی">' + IX_I.arrowR + '</button>'
      +   '<span class="ix-count"></span>'
      +   '<button type="button" class="ix-next" data-ix="next"><span>بعدی</span>' + IX_I.arrow + '</button>'
      + '</div>';
    document.body.appendChild(wrap); ixImgReady(wrap); setTimeout(() => ixImgReady(wrap), 60);
    document.documentElement.classList.add('ix-open');

    let i = -1, paused = false;
    const secs = Array.from(wrap.querySelectorAll('.ix-s'));
    const bars = Array.from(wrap.querySelectorAll('.ix-bar'));
    const counters = sec => sec.querySelectorAll('[data-ixn]').forEach(el => {
      const to = +el.dataset.ixn, suf = el.dataset.suf || '';
      if(reduce){ el.textContent = toFa(to) + suf; return; }
      const t0 = performance.now() + 500, dur = 1300;
      const tick = now => {
        if(!document.body.contains(el)) return;
        const p = Math.max(0, Math.min(1, (now - t0) / dur));
        el.textContent = toFa(Math.round(to * (1 - Math.pow(1 - p, 3)))) + suf;
        if(p < 1) requestAnimationFrame(tick);
      };
      el.textContent = toFa(0) + suf;
      requestAnimationFrame(tick);
    });
    const show = (n, dir) => {
      if(n < 0 || n >= S.length || n === i) return;
      const old = secs[i];
      if(old){
        old.classList.remove('on'); old.classList.add(dir < 0 ? 'out-b' : 'out');
        old.setAttribute('aria-hidden', 'true');
        setTimeout(() => old.classList.remove('out', 'out-b'), 420);
      }
      i = n;
      const cur = secs[i];
      cur.classList.toggle('from-b', dir < 0);
      cur.classList.add('on'); cur.setAttribute('aria-hidden', 'false');
      bars.forEach((b, k) => {
        b.classList.toggle('done', k < i);
        b.classList.remove('on');
      });
      void bars[i].offsetWidth;
      bars[i].classList.add('on');
      wrap.classList.toggle('last', i === S.length - 1);
      wrap.classList.toggle('first', i === 0);
      wrap.querySelector('.ix-count').textContent = toFa(i + 1) + ' / ' + toFa(S.length);
      wrap.querySelector('.ix-next span').textContent = i === S.length - 1 ? 'شروع کار' : 'بعدی';
      counters(cur);
      const f = cur.querySelector('.ix-go'); if(f) setTimeout(() => f.focus(), 400);
    };
    const close = go => {
      tourMark();
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('ix-open');
      if(reduce){ wrap.remove(); }
      else{ wrap.classList.add('bye'); setTimeout(() => wrap.remove(), 450); }
      if(go) setTimeout(() => { try{ tourStart(); }catch(e){} }, reduce ? 0 : 420);
    };
    const next = () => { if(i >= S.length - 1) close(false); else show(i + 1, 1); };
    const prev = () => show(i - 1, -1);
    const setPause = p => { paused = p; wrap.classList.toggle('paused', p); };

    wrap.addEventListener('animationend', e => {
      if(e.target.parentElement && e.target.parentElement.classList.contains('ix-bar')
         && e.target.parentElement.classList.contains('on') && i < S.length - 1) next();
    });
    wrap.addEventListener('click', e => {
      const g = e.target.closest('[data-ixgo]');
      if(g){ const n = +g.dataset.ixgo; show(n, n < i ? -1 : 1); return; }
      const b = e.target.closest('[data-ix]');
      if(!b) return;
      const a = b.dataset.ix;
      if(a === 'next') next();
      else if(a === 'prev') prev();
      else if(a === 'skip' || a === 'start') close(false);
      else if(a === 'tour') close(true);
      else if(a === 'help'){ close(false); setTimeout(() => { try{ window.helpOpen && window.helpOpen(); }catch(err){} }, 460); }
    });
    /* نگه داشتن = مکث؛ کشیدن = جابه‌جایی (راست‌به‌چپ: کشیدن به راست یعنی جلو) */
    const stage = wrap.querySelector('.ix-stage');
    let sx = null, sy = 0;
    stage.addEventListener('pointerdown', e => {
      if(e.target.closest('button')) return;
      sx = e.clientX; sy = e.clientY; setPause(true);
    });
    const up = e => {
      if(sx == null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null; setPause(false);
      if(Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)){ dx > 0 ? next() : prev(); }
    };
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', () => { sx = null; setPause(false); });
    stage.addEventListener('pointerleave', e => { if(sx != null) up(e); });
    const onKey = e => {
      if(!document.body.contains(wrap)){ document.removeEventListener('keydown', onKey); return; }
      if(e.key === 'Escape') close(false);
      else if(e.key === 'ArrowLeft'){ e.preventDefault(); next(); }
      else if(e.key === 'ArrowRight'){ e.preventDefault(); prev(); }
      else if(e.key === ' ' && !e.target.closest('button')){ e.preventDefault(); setPause(!paused); }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', () => { if(document.body.contains(wrap)) setPause(document.hidden); });
    requestAnimationFrame(() => { show(0, 1); const nx = wrap.querySelector('.ix-next'); if(nx) nx.focus({preventScroll:true}); });
  }
  window.introShow = introShow;
  /* لوگوی سایت: راهنمای سامانه را باز می‌کند */
  document.addEventListener('click', e => {
    const lg = e.target.closest('.brand-logo');
    if(!lg) return;
    e.preventDefault();
    introShow();
  });
  document.querySelectorAll('.brand-logo').forEach(lg => {
    lg.setAttribute('role', 'button'); lg.setAttribute('tabindex', '0');
    lg.setAttribute('title', 'راهنمای سامانه'); lg.setAttribute('aria-label', 'راهنمای سامانه');
    lg.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); introShow(); } });
  });

  function tourWelcome(){ introShow(); }

  function tourStart(){
    const steps = TOUR_STEPS.filter(st => {
      const el = document.querySelector(st.sel);
      return el && !el.hidden && el.offsetParent !== null;
    });
    if(!steps.length){ tourMark(); return; }
    const veil = document.createElement('div'); veil.className = 'tour-veil';
    const hole = document.createElement('div'); hole.className = 'tour-hole';
    const card = document.createElement('div'); card.className = 'tour-card enter';
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-live', 'polite');
    document.body.append(veil, hole, card);
    let i = 0;

    let scrolledFor = -1;
    const place = () => {
      const st = steps[i];
      const el = document.querySelector(st.sel);
      if(!el){ return; }
      let r = el.getBoundingClientRect();
      /* هدفِ بیرون از دید: اول به وسط صفحه می‌آید، بعد سوراخ و کارت جا می‌گیرند */
      if(scrolledFor !== i && (r.top < 60 || r.bottom > innerHeight - 110)){
        scrolledFor = i;
        hole.classList.add('moving'); card.classList.add('moving');
        try{ el.scrollIntoView({block: r.height > innerHeight * .5 ? 'start' : 'center', behavior: uiReduced() ? 'auto' : 'smooth'}); }catch(e){ el.scrollIntoView(); }
        setTimeout(() => { hole.classList.remove('moving'); card.classList.remove('moving'); place(); }, uiReduced() ? 30 : 480);
        return;
      }
      scrolledFor = i;
      r = el.getBoundingClientRect();
      /* هدفِ بلندتر از صفحه فقط تا جایی که دیده می‌شود */
      if(r.height > innerHeight * .6) r = {left: r.left, top: Math.max(r.top, 70), width: r.width, height: Math.min(r.bottom, innerHeight * .55) - Math.max(r.top, 70), right: r.right, bottom: Math.min(r.bottom, innerHeight * .55)};
      const pad = 6;
      hole.style.left = (r.left - pad) + 'px';
      hole.style.top = (r.top - pad) + 'px';
      hole.style.width = (r.width + pad * 2) + 'px';
      hole.style.height = (r.height + pad * 2) + 'px';
      hole.style.borderRadius = (Math.min(r.height, 44) / 2 + pad) + 'px';

      /* محتوای کارت فقط با عوض شدن قدم ساخته می‌شود؛ با هر اسکرول فقط جایش عوض می‌شود. */
      const fresh = card.dataset.i !== String(i);
      if(fresh){ card.dataset.i = String(i);
      card.innerHTML = '<span class="tc-step">' + toFa(i + 1) + ' از ' + toFa(steps.length) + '</span>'
        + '<h3>' + esc(st.t) + '</h3>'
        + '<p>' + esc(st.d) + '</p>'
        + '<div class="tc-foot">'
        +   '<span class="tc-dots">' + steps.map((x, k) => '<i' + (k === i ? ' class="on"' : '') + '></i>').join('') + '</span>'
        +   (i < steps.length - 1 ? '<button type="button" class="tc-skip" data-tc="skip">رد کردن</button>' : '')
        +   (i > 0 ? '<button type="button" class="tc-prev" data-tc="prev">قبلی</button>' : '')
        +   '<button type="button" class="tc-next" data-tc="next">'
        +     (i < steps.length - 1 ? 'بعدی' : 'شروع کنید') + '</button>'
        + '</div>';
      }

      /* کارت زیرِ هدف، مگر جا نباشد (مثل نوار پایینِ گوشی) */
      const cw = card.offsetWidth, ch = card.offsetHeight, gap = 14;
      const below = r.bottom + pad + gap;
      /* کارت همیشه داخل صفحه می‌ماند */
      const top = Math.max(8, Math.min(innerHeight - ch - 8, (below + ch < innerHeight - 8) ? below : r.top - pad - gap - ch));
      let left = r.left + r.width / 2 - cw / 2;
      left = Math.max(12, Math.min(left, innerWidth - cw - 12));
      card.style.left = left + 'px';
      card.style.top = top + 'px';
      if(fresh){ const nx = card.querySelector('[data-tc="next"]'); if(nx){ try{ nx.focus({preventScroll: true}); }catch(e){} } }
    };
    let tRaf = 0;
    const onMove = () => { if(tRaf) return; tRaf = requestAnimationFrame(() => { tRaf = 0; place(); }); };
    const end = () => {
      tourMark();
      [veil, hole, card].forEach(x => x.remove());
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onMove);
      window.removeEventListener('scroll', onMove, true);
      if(tRaf) cancelAnimationFrame(tRaf);
    };
    const go = d => {
      const n = i + d;
      if(n < 0) return;
      if(n >= steps.length){ end(); return; }
      i = n; place();
    };
    /* زدن هر جای تاریک صفحه راهنما را می‌بندد */
    veil.addEventListener('click', () => end());
    card.addEventListener('click', e => {
      const b = e.target.closest('[data-tc]');
      if(!b) return;
      if(b.dataset.tc === 'next') go(1);
      else if(b.dataset.tc === 'prev') go(-1);
      else end();
    });
    const onKey = e => {
      if(e.key === 'Escape') end();
      /* راست‌به‌چپ: فلش چپ یعنی جلو */
      else if(e.key === 'ArrowLeft' || e.key === 'Enter') { e.preventDefault(); go(1); }
      else if(e.key === 'ArrowRight') go(-1);
    };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onMove);
    window.addEventListener('scroll', onMove, true);
    window.scrollTo({top:0});
    requestAnimationFrame(place);
  }
  window.tourStart = tourStart;

