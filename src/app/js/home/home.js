  /* ====== خانه: صفحهٔ اول سامانه، برای هر نقش متفاوت ======
     مدیر و ادمین: شاخص‌های پروژه، پیگیری‌ها، گزارش روز، اسناد و تدارکات.
     کارشناس: وضعیت گزارش خودش، کارهای خودش، اسناد و خریدهایش.
     سرپرست کارگری: گزارش کارگری و کارهای خودش. فقط‌مشاهده: شاخص‌ها و گزارش‌ها.
     همه‌چیز از داده‌های موجود ساخته می‌شود؛ هر بخش اگر داده‌اش نرسیده،
     اسکلت سبک نشان می‌دهد و بعد بی‌پرش پر می‌شود. */
  const HM_P = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const HM_I = {
    crew: HM_P('<path d="M12 4.2c-3.8 0-6.8 3.2-6.8 7.1v3.3h13.6v-3.3c0-3.9-3-7.1-6.8-7.1z"/><path d="M12 4.2V2.6M8.6 14.6v-4.1M15.4 14.6v-4.1"/><path d="M3 18h18a1.3 1.3 0 001.3-1.3v-.4a1.3 1.3 0 00-1.3-1.3H3a1.3 1.3 0 00-1.3 1.3v.4A1.3 1.3 0 003 18z"/>'),
    wrk: HM_P('<circle cx="9" cy="7.5" r="3"/><circle cx="17" cy="8.5" r="2.4"/><path d="M3.5 19.5c.8-3.3 3-5 5.5-5s4.7 1.7 5.5 5"/><path d="M14.8 14.9c.7-.3 1.4-.4 2.2-.4 2.2 0 3.8 1.3 4.5 4"/>'),
    prc: HM_P('<path d="M12 2.8l8 4.4v9.6L12 21.2l-8-4.4V7.2z"/><path d="M4 7.2l8 4.5 8-4.5M12 11.7v9.5M8 5l8 4.5"/>'),
    hse: HM_P('<path d="M12 2.8l7.5 3v5.6c0 4.6-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.2-7.5-9.8V5.8z"/><path d="M12 8v5M12 16.2h.01"/>'),
    prcList: HM_P('<path d="M4 6h3M4 12h3M4 18h3"/><path d="M10 6h10M10 12h10M10 18h6"/>'),
    doc: HM_P('<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7M14 3v5h5"/>'),
    st: HM_P('<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h4"/>'),
    ct: HM_P('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 17c1.2-1.6 2.2-1.6 3 0s1.8 1.6 3 0"/>'),
    lt: HM_P('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>'),
    mn: HM_P('<path d="M8 4h8M9 2.8h6v2.4H9z"/><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M8.5 10.5h7M8.5 14h7M8.5 17.5h4"/>'),
    dz: HM_P('<path d="M4 19.5L9 6l5 9 2.5-4 3.5 8.5z"/><path d="M3 20.5h18"/>'),
    task: HM_P('<path d="M4 7l2.5 2.5L11 5M4 17l2.5 2.5L11 15M14 7h6M14 17h6"/>'),
    chart: HM_P('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'),
    week: HM_P('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M7.5 14h9"/>'),
    month: HM_P('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M11 14h2M14 14h2M8 17h2M11 17h2"/>'),
    money: HM_P('<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/>'),
    people: HM_P('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3 3-4.6 5.5-4.6S13.7 16 14.5 19"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.6c2.3.2 4 1.6 4.7 4.4"/>'),
    cal: HM_P('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><circle cx="12" cy="15" r="2"/>'),
    kart: HM_P('<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 12h18"/>'),
    deck: HM_P('<rect x="3" y="6" width="12" height="14" rx="2.5"/><path d="M17.5 8.5c1 .4 1.5 1.2 1.5 2.2V18M20.5 11c.9.5 1.3 1.3 1.3 2.2v3"/>'),
    msg: HM_P('<path d="M4 5h16v12H7l-3 3z"/>'),
    show: HM_P('<rect x="3" y="4" width="18" height="13" rx="2.5"/><path d="M10 8.5v5l4-2.5z" fill="currentColor"/><path d="M8 21h8M12 17v4"/>'),
    warn: HM_P('<path d="M10.3 3.9L2.4 17.5A2 2 0 004.1 20.5h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>'),
    ok: HM_P('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/>'),
    clock: HM_P('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    flag: HM_P('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
    draft: HM_P('<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
    go: HM_P('<path d="M15 6l-6 6 6 6"/>'),
    plus: HM_P('<path d="M12 5v14M5 12h14"/>'),
    wh: HM_P('<path d="M3 9.5L12 4l9 5.5V20H3z"/><path d="M7 20v-7h10v7M7 16.5h10"/>'),
    qc: HM_P('<path d="M9 4h6v3H9z"/><path d="M15 5.5h2.5A1.5 1.5 0 0 1 19 7v12.5A1.5 1.5 0 0 1 17.5 21h-11A1.5 1.5 0 0 1 5 19.5V7a1.5 1.5 0 0 1 1.5-1.5H9"/><path d="M8.5 13.5l2.3 2.3 4.7-4.8"/>'),
    search: HM_P('<circle cx="11" cy="11" r="6.6"/><path d="M20 20l-4.1-4.1"/>'),
    compass: HM_P('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
    help: HM_P('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 014.8.9c0 1.7-2.4 2.2-2.4 3.6"/><path d="M12 17h.01"/>'),
    ib: HM_P('<path d="M3.5 13.5l2.6-7.2A2 2 0 018 5h8a2 2 0 011.9 1.3l2.6 7.2V18a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 18z"/><path d="M3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5"/>'),
    qt: HM_P('<path d="M3 17l14-14 4 4L7 21H3z"/><path d="M14 6l1.5 1.5M11 9l1.5 1.5M8 12l1.5 1.5M5 15l1.5 1.5"/>'),
    sp: HM_P('<path d="M4 21V5l8-3 8 3v16"/><path d="M4 21h16M9 21v-4h6v4M8 8h2M14 8h2M8 12h2M14 12h2"/>'),
    co: HM_P('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 14h6M13 11v6"/><path d="M4 7v14h10"/>'),
    mc: HM_P('<path d="M3 17h11V9h4l3 4v4h-2"/><circle cx="7" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/><path d="M5 9V5h6v4"/>'),
    shield: HM_P('<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/>'),
    sun: HM_P('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>'),
    moon: HM_P('<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>')
  };
  const HM_KINDS = [
    {k:'statement', t:'صورت وضعیت', ic:'st'}, {k:'contract', t:'قرارداد', ic:'ct'},
    {k:'letter', t:'نامه', ic:'lt'}, {k:'minute', t:'صورتجلسه', ic:'mn'}, {k:'design', t:'سند طراحی', ic:'dz'}
  ];
  let homeT = 0, homeBusy = null, homeAt = 0, homeWho = '', homeLastR = 0;
  const homeDays = {};          // تاریخ ← {rows, issues, machines, prev}
  let homeWorkList = [];
  const homeKeep = {adm:null, tasks:null};
  let homeWkCat = '', homeWkPick = false;
  const homeVisible = () => { const p = document.getElementById('panelHome'); return !!(p && !p.hidden); };
  /* بار اول، تا وقتی موج‌های داده می‌رسند، صفحه فقط یک بار (اسکلت) کشیده
     می‌شود و بعد یک بار کامل — نه چند بار پشت هم با جابه‌جایی کاشی‌ها
     (همان پرشِ صفحهٔ اول). سقف انتظار ۲٫۵ ثانیه. */
  let homeFirstT0 = 0;
  /* روی گوشی ضعیف (lowfx) فاصلهٔ بازسازی خانه هنگام رسیدن موج‌های داده بیشتر است — هر بازسازی آنجا ~۳۵۰ms قفل است */
  const HOME_GAP = document.documentElement.classList.contains('lowfx') ? 2600 : 1500;
  function homeSoon(){
    clearTimeout(homeT);
    homeT = setTimeout(() => {
      if(!homeVisible()) return;
      const box = document.getElementById('homeView');
      if(homeBusy && !homeAt && box && box.__h && !((tasksAll || []).length || (adminAll || []).length)){
        if(!homeFirstT0) homeFirstT0 = Date.now();
        if(Date.now() - homeFirstT0 < 2500){ homeSoon(); return; }
      }
      homeLastR = Date.now();
      try{ homeRender(); }catch(e){ console.error(e); }
    }, homeAt ? Math.max(140, HOME_GAP - (Date.now() - homeLastR)) : 140);
  }
  /* بعد از اولین نقاشی خانه، رسیدن پشت‌سرهم داده‌ها دست‌کم ۱٫۵ ثانیه فاصله می‌گیرد (گوشی ضعیف هر بار ~۴۰۰ms قفل می‌شد) */
  window.homeSoon = homeSoon;
  /* رنگ پروژه برای ستون کناری و هر جای دیگری که --pjh می‌خواند */
  uiSync(function pjhSync(){ try{ const h = pjHue(PJ.cur); if(document.documentElement.style.getPropertyValue('--pjh') !== String(h)) document.documentElement.style.setProperty('--pjh', String(h)); }catch(e){} return pjhSync; }(), 5000);
  /* عوض شدن اندازهٔ پنجره از دسکتاپ به باریک (یا برعکس): خانه با چیدمان درست دوباره ساخته می‌شود */
  try{ const mqH = window.matchMedia('(min-width:1180px)'); const onH = () => { try{ homeSoon(); }catch(e){} }; if(mqH.addEventListener) mqH.addEventListener('change', onH); else mqH.addListener(onH); }catch(e){}
  /* نقش صفحهٔ اول: مدیر (ادمین و سطح ۲ یا اجازهٔ کارت مدیر)، کارشناس،
     سرپرست کارگری، فقط‌مشاهده */
  const hmCan = k => { try{ return can(k); }catch(e){ return false; } };

  /* ---- کارهای ثبت (برای «+» و میان‌برهای خانه) ---- */
  /* بخش میز کار هر فرم «ثبت تازه»؛ دفترها «reg-کلید» دارند */
  const HM_SEC = {crew: 'crew', wrk: 'wrk', hse: 'hse', hseList: 'hse', prc: 'prc', prcList: 'prc', whIn: 'wh', whOut: 'wh', whAsk: 'wh', qcNew: 'qc', qcIr: 'qc', coNew: 'co', mcLog: 'mc'};
  const hmSecOf = k => HM_SEC[k] || ({task: 'tasks', trn: 'trn', myu: 'myu', 'doc-design': 'mdr'})[k] || (/^reg-/.test(k) ? k.slice(4) : '');
  function homeAddList(){
    const L = [];
    /* فرم‌های کارگری، HSE، تدارکات و… در میز کار هستند؛ گزارش پیمانکاری در زبانهٔ ثبت */
    const tabD = tabOk('write'), tabW = tabD || panelOk('tasks');
    if(tabD && hmCan('write.daily')) L.push({g:'گزارش روزانه', k:'crew', t:'گزارش پیمانکاری', s:'پیمانکاران، نفرات، ماشین‌آلات و موانع', ic:'crew', c:'hc-sky', run: () => homeWrite('crew')});
    if(tabW && hmCan('write.crew')) L.push({g:'گزارش روزانه', k:'wrk', t:'گزارش کارگری', s:'حضور، کارکرد و اضافه‌کاری کارگران', ic:'wrk', c:'hc-grn', run: () => homeWrite('wrk')});
    /* ۸۸۱: عکس پیشرفت (همان فرم «+ عکس تازه» گالری) */
    try{ if(window.glCanAdd && window.glCanAdd() && window.glAddOpen) L.push({g:'گزارش روزانه', k:'gal', t:'عکس پیشرفت', s:'عکس یک فضا با تاریخ، محل و شرح فعالیت', ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>', c:'hc-vio', run: () => window.glAddOpen()}); }catch(e){}
    if(tabW && hmCan('write.hse')){
      L.push({g:'ایمنی (HSE)', k:'hse', t:'گزارش HSE', s:'حادثه، عامل، تصویر و جریمه', ic:'hse', c:'hc-amb', run: () => homeWrite('hse', 'new')});
      L.push({g:'ایمنی (HSE)', k:'hseList', t:'گزارش‌های ثبت‌شده', s:'فهرست حوادث و جریمه‌ها', ic:'prcList', c:'hc-amb', run: () => homeWrite('hse', 'list')});
    }
    if(tabW && hmCan('write.prc')){
      L.push({g:'تدارکات', k:'prc', t:'درخواست خرید', s:'کالا یا خدمات تازه', ic:'prc', c:'hc-teal', run: () => homeWrite('prc', 'new')});
      L.push({g:'تدارکات', k:'prcList', t:'پیگیری خریدها', s:'وضعیت درخواست‌های ثبت‌شده', ic:'prcList', c:'hc-teal', run: () => homeWrite('prc', 'list')});
    }
    let whOk = false; try{ whOk = tabW && window.whVisible && window.whVisible(); }catch(e){}
    if(whOk){
      let mgr = false; try{ mgr = hmCan('wh.manage'); }catch(e){}
      if(mgr){
        L.push({g:'انبار', k:'whIn', t:'رسید کالا', s:'ورود کالا از خرید یا تحویل مستقیم', ic:'wh', c:'hc-amb', run: () => homeWrite('wh', 'in')});
        L.push({g:'انبار', k:'whOut', t:'حواله و امانت', s:'خروج کالا به شخص یا پیمانکار', ic:'wh', c:'hc-amb', run: () => homeWrite('wh', 'out')});
      }else L.push({g:'انبار', k:'whAsk', t:'درخواست کالا', s:'درخواست از انبار با محل مصرف', ic:'wh', c:'hc-amb', run: () => homeWrite('wh', 'ask')});
    }
    let qcOk = false; try{ qcOk = tabW && window.qcVisible && window.qcVisible(); }catch(e){}
    if(qcOk){
      L.push({g:'کنترل کیفیت', k:'qcNew', t:'درخواست بازرسی', s:'با چک‌لیست، برای پیمانکار و طبقه', ic:'qc', c:'hc-sky', run: () => homeWrite('qc', 'new')});
      L.push({g:'کنترل کیفیت', k:'qcIr', t:'بازرسی‌ها و NCR', s:'پیگیری نتیجه‌ها و عدم انطباق‌ها', ic:'qc', c:'hc-sky', run: () => homeWrite('qc', 'ir')});
    }
    try{ if(tabW && window.coVisible && window.coVisible()) L.push({g:'تغییرات و ادعاها', k:'coNew', t:'تغییر کار یا ادعا', s:'ثبت با اثر مالی و زمانی', ic:'co', c:'hc-amb', run: () => homeWrite('co', (function(){ try{ return coCanW() ? 'new' : 'list'; }catch(e){ return 'list'; } })())}); }catch(e){}
    try{ if(tabW && window.mcVisible && window.mcVisible()) L.push({g:'ماشین‌آلات', k:'mcLog', t:'کارکرد ماشین‌آلات', s:'ساعت کار، خرابی و سرویس', ic:'mc', c:'hc-ind', run: () => homeWrite('mc', 'list')}); }catch(e){}
    /* بخش خاموش پروژه (بخش‌های فعال) در «ثبت تازه» هم نمی‌آید */
    for(let i = L.length - 1; i >= 0; i--){ const m = HM_SEC[L[i].k]; if(m && window.wsCan && !window.wsCan(m)) L.splice(i, 1); }
    let ext = false; try{ ext = !!(window.ibIsExt && window.ibIsExt()); }catch(e){}
    if(ext) [['letter', 'نامه', 'نامهٔ رسمی به تیم پروژه', 'doc'], ['statement', 'صورت وضعیت', 'ارسال صورت وضعیت برای بررسی', 'doc'], ['design', 'ارسال نقشه و مدرک طراحی', 'ترانسمیتال با کدینگ پروژه، برای بررسی و تأیید', 'doc']].reverse().forEach(([k, t, sd, ic]) =>
      L.unshift({g: 'ارسال به تیم پروژه', k: 'ib-' + k, t, s: sd, ic, c: 'hc-sky', run: () => window.ibNewOf(k)}));
    if(tabOk('admin') && hmCan('write.adm')) HM_KINDS.forEach(x => !ext &&
      L.push({g:'اسناد دفتر فنی', k:'doc-' + x.k, t:x.t, s:'', ic:x.ic, c:'hc-vio', small:true, run: () => homeNewDoc(x.k)}));
    /* ترنسمیتال در «ثبت تازه» */
    try{ if(window.trOpen && (tabOk('admin') || window.ibIsExt && window.ibIsExt())) L.push({g:'اسناد دفتر فنی', k:'trn', t:'ترنسمیتال تازه', s:'ارسال رسمی مدارک برای بررسی و تأیید', ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></svg>', c:'hc-sky', run: () => { try{ window.trOpen(); }catch(e){} }}); }catch(e){}
    let addT = false; try{ addT = tabOk('tasks') && canAddTask(); }catch(e){}
    if(addT) L.push({g:'فعالیت', k:'task', t:'فعالیت اجرایی تازه', s:'ابلاغ کار به مسئول، با موعد', ic:'task', c:'hc-ind', run: () => homeNewTask()});
    /* دفترهای کارگاهی (مجوز کار، ورود مصالح، RFI، ارسال مدارک، ITP، ریسک، تأخیرات، تعمیرات، بودجه، ارزیابی) */
    if(window.wsCan && window.wsCan('myu')) L.push({g:'تحویل', k:'myu', t:'درخواست برای واحد من', s:'خرابی یا ایراد واحد خودتان', ic: REG_I.hov, c:'hc-grn', run: () => window.unMineOpen('', 1)});
    try{ const RG0 = [['dly','کارگاه','ثبت تأخیر یا وضع هوا','علت، ساعت توقف و روز تأخیر'], ['ptw','کیفیت و ایمنی','مجوز کار','درخواست مجوز کار در ارتفاع، گرم، حفاری…'], ['itp','کیفیت و ایمنی','درخواست بازرسی ITP','نقطهٔ توقف یا نظارت'], ['con','کیفیت و ایمنی','بتن‌ریزی','محل، رده، حجم و تعداد نمونه'],
        ['rfi','فنی و مهندسی','RFI تازه','سؤال فنی از مشاور یا طراح'], ['smt','فنی و مهندسی','ارسال مدرک فنی','نقشهٔ کارگاهی، نمونه، کاتالوگ'], ['mrc','تدارکات و انبار','ورود مصالح','بارنامه و بازرسی بار رسیده'],
        ['mnt','تدارکات و انبار','سرویس یا تعمیر دستگاه','کار انجام‌شده و سررسید بعدی'], ['rsk','برنامه‌ریزی','ریسک تازه','احتمال، اثر و اقدام کاهشی'], ['hov','تحویل','تحویل واحد','چک‌لیست، کنتورها و امضای مالک'], ['cc','مالی و قرارداد','کد هزینه','بودجهٔ یک سرفصل'], ['vnd','مالی و قرارداد','ارزیابی پیمانکار','امتیاز کیفیت، زمان، ایمنی و همکاری']];
      RG0.forEach(([k, g, t, sd]) => { const R = REGS[k]; if(!R) return; try{ if(window.modIsOff && window.modIsOff(k)) return; }catch(e){} let ok = false; try{ ok = !!(R.warm || R.canNew)(); }catch(e){} if(!ok) return;
        L.push({g, k: 'reg-' + k, t, s: sd, ic: REG_I[k] || '', c: 'hc-ind', run: () => { regOpen(k).then(() => { try{ RG.draft = rgBlank(k); if(k === 'dly' && window.wxGet) window.wxGet().then(c => { try{ Object.assign(RG.draft, wxDraft(c)); regPaint(); }catch(e){} }); regPaint(); const f = document.querySelector('#regM .rg-form input, #regM .rg-form select'); if(f) f.focus(); }catch(e){} }); }}); }); }catch(e){}
    return L;
  }
  /* ====== نشانهٔ ادامه در ردیف‌های لغزان ======
     ردیفی که به پهلو اسکرول می‌خورد، لبه‌ای که هنوز محتوا دارد را محو نشان می‌دهد (hs-s: سمت شروع، hs-e: سمت پایان).
     کلاس فقط وقتی عوض شود نوشته می‌شود؛ بررسی با اسکرول همان ردیف و هر ۱٫۵ ثانیه برای ردیف‌های دیده‌شده. */
  (function(){
    const SEL = '.hdb2-vs, .jump-bar, .aq-ch, .ws-hq, .tkc-chips, .kind-caps, .wk-filters, .phb-n, .phb-sub, .ctx-nav, .ac-nav, .phb-cs, .phb-fs2, .tms-tabs, .dk-track, .pf3-nav, .hsl-f, .arc-tabs, .arc-chips, .af-nav';
    const upd = e => { const sw = e.scrollWidth, cw = e.clientWidth; let s0 = false, e0 = false;
      if(sw > cw + 6){ const x = Math.abs(e.scrollLeft); s0 = x > 4; e0 = x + cw < sw - 4; }
      if(e.classList.contains('hs-s') !== s0) e.classList.toggle('hs-s', s0);
      if(e.classList.contains('hs-e') !== e0) e.classList.toggle('hs-e', e0); };
    const scan = () => { if(document.hidden) return; qsLive(SEL).forEach(e => { if(e.offsetParent || e.getClientRects().length) upd(e); }); };
    document.addEventListener('scroll', ev => { const t = ev.target; if(t && t.matches && t.matches(SEL)) upd(t); }, {capture: true, passive: true});
    window.addEventListener('resize', () => setTimeout(scan, 120));
    setInterval(scan, 1500); setTimeout(scan, 1200);
  })();
  /* ====== کارهای اخیر من ======
     هر بار که کسی گزارش یا سندی را باز می‌کند، همان کار بالای نوار کاشی‌ها
     می‌آید (روی همین دستگاه؛ تازه‌ترین اول). */
  const RACT_KEY = 'siteLogM.recentAct.v1';
  const RACT_MAP = {crew:'crew', wrk:'wrk', hse:'hse', prc:'prc', wh:'wh', qc:'qcNew', co:'coNew', mc:'mcLog', task:'task'};
  function ractGet(){ try{ return JSON.parse(localStorage.getItem(RACT_KEY) || '[]') || []; }catch(e){ return []; } }
  function ractAdd(k){
    if(!k) return; k = RACT_MAP[k] || k;
    const all = ractGet(), old = all.find(x => x.k === k);
    let L = all.filter(x => x.k !== k); L.unshift({k, t: Date.now(), n: ((old && old.n) || 1) + (old ? 1 : 0)}); L = L.slice(0, 16);
    try{ localStorage.setItem(RACT_KEY, JSON.stringify(L)); }catch(e){}
    try{ const b = document.getElementById('homeView'); if(b) b.__h = ''; }catch(e){}
  }
  window.ractAdd = ractAdd;
  document.addEventListener('click', e => {
    const w = e.target.closest && e.target.closest('[data-wmode]'); if(w && e.isTrusted) ractAdd(w.dataset.wmode);
    const q = e.target.closest && e.target.closest('[data-admquick]'); if(q && e.isTrusted) ractAdd('doc-' + q.dataset.admquick);
  }, true);
  function homeWrite(m, sub){
    try{ ractAdd(m === 'wh' ? ({in:'whIn', out:'whOut', ask:'whAsk'}[sub] || 'wh') : m === 'prc' && sub === 'list' ? 'prcList' : m === 'qc' && sub === 'ir' ? 'qcIr' : m); }catch(e){}
    if(m === 'prc'){ try{ prcState.tab = sub || 'new'; if(sub === 'list'){ prcState.q = ''; } }catch(e){} }
    if(m === 'hse'){ try{ window.hseSetTab && window.hseSetTab(sub || 'new'); }catch(e){} }
    if(m === 'wh'){ try{ window.whSetTab && window.whSetTab(sub || ''); }catch(e){} }
    if(m === 'qc'){ try{ window.qcSetTab && window.qcSetTab(sub || ''); }catch(e){} }
    if(m === 'co'){ try{ co.tab = sub || 'list'; co.f = 'open'; co.q = ''; }catch(e){} }
    if(m === 'mc'){ try{ window.mcSetTab && window.mcSetTab(sub || 'list'); }catch(e){} }
    /* یک مسیر: همان بازکردن بخش از میز کار (صفحهٔ کامل روی دسکتاپ و گوشی) */
    if(m === 'crew'){ switchTab('write'); try{ window.wpickSetMode('crew'); }catch(e){} }
    else if(window.wsCan && window.wsCan(m)){ switchTab('tasks'); try{ window.wsSet(m); }catch(e){} }
    else { switchTab('write'); try{ window.wpickSetMode && window.wpickSetMode(m); }catch(e){} }
    try{ window.scrollTo({top:0}); }catch(e){}
  }
  function homeNewDoc(k){
    try{ ractAdd('doc-' + k); }catch(e){}
    switchTab('admin');
    /* همان مسیر دکمهٔ «+» روی کاشی هر دسته؛ صبر تا فهرست دفتر فنی بار شود
       (وگرنه ساختن دوبارهٔ اسکلت، فرم بازشده را می‌بست) */
    let n = 0, okN = 0;
    const t = setInterval(() => {
      n++;
      const q = document.querySelector('[data-admquick="' + k + '"]');
      const nf = document.querySelector('#secAdm' + k + ' [data-new-kind="' + k + '"]');
      if(nf && nf.classList.contains('open')){ if(++okN >= 6) clearInterval(t); return; }
      okN = 0;
      if(q && nf) q.click();
      if(n > 100){ clearInterval(t); try{ admSetCat(k); }catch(e){} }
    }, 120);
  }
  function homeNewTask(){
    try{ ractAdd('task'); }catch(e){}
    switchTab('tasks');
    setTimeout(() => { try{ openTaskEdit(null); }catch(e){} }, 180);
  }
  function homeOpenDay(d){
    switchTab.__viewAuto = true;          // باز شدن خودکار گزارش دیروز لازم نیست؛ همین تاریخ باز می‌شود
    switchTab('view');
    try{ rangeMode = 'day'; syncRangeCaps(); }catch(e){}
    if(d) viewDate.value = d;
    const sel = document.getElementById('viewKind');
    if(sel) sel.value = '';
    const kc = document.querySelector('#viewKindCaps .kcap[data-kind="daily"]');
    if(kc) kc.click(); else try{ loadReports(); }catch(e){}
  }
  try{ window.homeOpenDay = homeOpenDay; window.homeWrite = homeWrite; }catch(e){}
  function homeOpenView(kind, range){
    switchTab.__viewAuto = true;
    switchTab('view');
    const kc = document.querySelector('#viewKindCaps .kcap[data-kind="' + kind + '"]');
    if(kc) kc.click();
    if(range) setTimeout(() => { const r = document.querySelector('#rangeCaps [data-range="' + range + '"]'); if(r) r.click(); }, 220);
  }
  /* دفتر فنی، مستقیم روی یک دسته: تا کاشی‌ها ساخته شوند صبر می‌کند (یک نسخه برای خانه و جست‌وجوی سراسری) */
  function homeToCat(k, scroll){
    switchTab('admin');
    let n = 0;
    const t = setInterval(() => {
      n++;
      if(!document.getElementById('secAdm' + k) && n < 60) return;
      clearInterval(t);
      try{ admSetCat(k); }catch(e){}
      if(scroll){ const c = document.querySelector('[data-admcat="' + k + '"]'); if(c) try{ c.scrollIntoView({behavior:'smooth', block:'center'}); }catch(e){} }
    }, 100);
  }

  /* ---- برگهٔ «+»: همهٔ کارهای ثبت در یک جا ---- */
  /* «ثبت تازه» قابل سفارشی‌سازی — قانون پروژه addCfg = {hide:[کلید], pin:{'*':[کلید], '<سمت>':[کلید]}}؛ ادمین روی خود پنجره ویرایش می‌کند */
  const hmAddCfg = () => { try{ const c = (window.__pmRules || {}).addCfg; return c && typeof c === 'object' ? c : {}; }catch(e){ return {}; } };
  const hmAddCfgSave = cfg => window.coRuleSet({addCfg: cfg});
  let hmAddEd = false, hmAddRole = '*', hmAddQ = '';
  window.homeAddCustomize = () => { hmAddEd = true; hmAddRole = '*'; homeAddOpen(); };
  function homeAddOpen(){
    const L0 = homeAddList(), cfg = hmAddCfg(), hide = new Set(cfg.hide || []), adm = isAdminUser();
    if(!adm) hmAddEd = false;
    let myRole = ''; try{ myRole = String(roleOf(activeUserName()) || ''); }catch(e){}
    const L = hmAddEd ? L0 : L0.filter(x => !hide.has(x.k));
    if(!L.length){ switchTab('write'); return; }
    if(L.length === 1 && !hmAddEd){ L[0].run(); return; }
    /* «برای شما»: سنجاق‌شده‌های سمت من، وگرنه همه؛ اگر هیچ، پرکاربردهای خودم */
    const pinFor = r => ((cfg.pin || {})[r] || []).filter(k => L.some(x => x.k === k));
    let top = hmAddEd ? pinFor(hmAddRole) : (pinFor(myRole).length ? pinFor(myRole) : pinFor('*'));
    let topT = 'برای شما' + (!hmAddEd && pinFor(myRole).length && myRole ? ' · ' + myRole : '');
    if(!top.length && !hmAddEd){ try{ top = ractGet().map(r => r.k).filter(k => L.some(x => x.k === k)).slice(0, 4); topT = 'پرکاربرد شما'; }catch(e){} }
    /* کسی که هنوز چیزی ثبت نکرده: فرم بخش‌هایی که گروه او در این مرحله اول می‌بیند */
    if(!top.length && !hmAddEd){ top = phTop(window.rxRole()).map(s => (L.find(x => hmSecOf(x.k) === s) || {}).k).filter(Boolean).slice(0, 4); topT = 'برای شما'; }
    let bg = document.getElementById('hmAddBg');
    if(bg) bg.remove();
    bg = document.createElement('div');
    bg.className = 'modal-bg hm-add-bg';
    bg.id = 'hmAddBg';
    const groups = [];
    if(top.length && !hmAddEd) groups.push({g: topT, top: true, items: top.map(k => Object.assign({}, L.find(x => x.k === k), {small: false}))});
    /* یک دسته برای تدارکات و انبار؛ فهرست‌های پیگیری (نه ثبت) جدا و ته فهرست */
    const GMAP = {'تدارکات': 'تدارکات و انبار', 'انبار': 'تدارکات و انبار'}, VIEWK = new Set(['hseList', 'prcList', 'qcIr']), VIEWG = 'مشاهده و پیگیری';
    const gOf = x => VIEWK.has(x.k) ? VIEWG : (GMAP[x.g] || x.g);
    L.filter(x => !VIEWK.has(x.k)).concat(L.filter(x => VIEWK.has(x.k))).forEach(x => { const gn = gOf(x); let g = groups.find(y => y.g === gn && !y.top); if(!g){ g = {g: gn, items: []}; groups.push(g); } g.items.push(x); });
    const roles = (function(){ try{ return Array.from(new Set((peopleRows || []).map(p => String(roleOf(p.name) || '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fa')); }catch(e){ return []; } })();
    const pinSet = new Set(pinFor(hmAddRole));
    /* طراحی تازه — هر دسته رنگ خودش، فهرست دسته‌ها کنار، جستجو بالا */
    const HUE = {'گزارش روزانه':'#2f7fa8', 'ایمنی (HSE)':'#c0702a', 'تدارکات':'#1f9a8e', 'انبار':'#9a6a1f', 'کنترل کیفیت':'#4a63b8', 'تغییرات و ادعاها':'#b5486b', 'ماشین‌آلات':'#5d6b7a', 'اسناد دفتر فنی':'#6d5bb5', 'فعالیت':'#3f7a52', 'ارسال به تیم پروژه':'#2f7fa8',
      'کارگاه':'#7a6a2f', 'کیفیت و ایمنی':'#c0702a', 'فنی و مهندسی':'#4a63b8', 'تدارکات و انبار':'#1f9a8e', 'برنامه‌ریزی':'#3b7fa8', 'مالی و قرارداد':'#8a5fd6'};
    const PAL = ['#2f7fa8', '#3f7a52', '#c0702a', '#1f9a8e', '#6d5bb5', '#4a63b8', '#b5486b'];
    const hueOf = g => HUE[g] || PAL[Array.from(String(g)).reduce((a, c) => a + c.charCodeAt(0), 0) % PAL.length];
    const icOf = x => HM_I[x.ic] || (/^</.test(x.ic || '') ? x.ic : '') || HM_I.plus;
    const SV = svgIcA2;
    const EYE = SV('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'), EYE0 = SV('<path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 4.4-1"/>'),
      STAR = SV('<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'), CHV = SV('<path d="M14.5 6l-6 6 6 6"/>');
    const card = (x, g) => {
      const off = hide.has(x.k), pin = pinSet.has(x.k), sm = !!x.small && !g.top;
      const q = (x.t + ' ' + (x.s || '') + ' ' + x.g).toLowerCase();
      return '<div class="hx3-c' + (sm ? ' sm' : '') + (g.top ? ' ft' : '') + (off ? ' off' : '') + '" data-hxq="' + esc(q) + '" style="--c:' + hueOf(x.g) + '">'
        + '<button type="button" class="hma-it hx3-it" data-hma="' + esc(x.k) + '"' + (hmAddEd ? ' tabindex="-1"' : '') + '>'
        +   '<span class="hma-ic">' + icOf(x) + '</span>'
        +   '<span class="hma-tx"><b>' + esc(x.t) + '</b>' + (x.s && !sm ? '<small>' + esc(x.s) + '</small>' : '') + (g.top ? '<em>' + esc(x.g) + '</em>' : '') + '</span>'
        +   (sm ? '' : '<i class="hx3-go">' + CHV + '</i>')
        + '</button>'
        + (hmAddEd ? '<span class="hma-eda"><button type="button" class="hma-eye' + (off ? '' : ' on') + '" data-hmahide="' + esc(x.k) + '" aria-pressed="' + (!off) + '">' + (off ? EYE0 : EYE) + '<span>' + (off ? 'پنهان' : 'نمایان') + '</span></button>'
            + '<button type="button" class="hma-pin' + (pin ? ' on' : '') + '" data-hmapin="' + esc(x.k) + '" aria-pressed="' + pin + '">' + STAR + '<span>' + (pin ? 'سنجاق‌شده' : 'سنجاق') + '</span></button></span>' : '')
        + '</div>';
    };
    const nav = groups.filter(g => !g.top);
    bg.innerHTML = '<div class="hm-add hx3' + (hmAddEd ? ' ed' : '') + '" role="dialog" aria-modal="true" aria-label="ثبت تازه">'
      + '<div class="hma-grab" aria-hidden="true"></div>'
      + '<header class="hx3-h"><span class="hma-hi">' + HM_I.plus + '</span><div class="hx3-tt"><b>ثبت تازه</b><small>' + (hmAddEd ? 'سفارشی‌سازی منو برای این پروژه' : toFa(L.length) + ' فرم در ' + toFa(nav.length) + ' دسته') + '</small></div>'
      +   '<label class="hx3-s">' + SV('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>') + '<input type="search" data-hxs="1" placeholder="جستجوی فرم… (مثلاً HSE، خرید، RFI)" autocomplete="off" value="' + esc(hmAddQ) + '"></label>'
      +   (adm ? '<button type="button" class="hma-cz' + (hmAddEd ? ' on' : '') + '" data-hmacz="1">' + (hmAddEd ? SV('<path d="M5 12.5l4.5 4.5L19 7.5"/>') + 'پایان ویرایش' : SV('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>') + 'سفارشی‌سازی') + '</button>' : '')
      +   '<button type="button" class="hma-x" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></header>'
      + (hmAddEd ? '<div class="hma-edh"><p><b>' + EYE + ' نمایان/پنهان</b> برای همهٔ اعضای پروژه · <b>' + STAR + ' سنجاق</b> = بالای منو در «برای شما» برای سمت انتخاب‌شده</p><label>سمت <select data-hmarole="1"><option value="*"' + (hmAddRole === '*' ? ' selected' : '') + '>همهٔ سمت‌ها</option>' + roles.map(r => '<option' + (r === hmAddRole ? ' selected' : '') + '>' + esc(r) + '</option>').join('') + '</select></label></div>' : '')
      + '<div class="hx3-b"><nav class="hx3-n" aria-label="دسته‌ها">' + nav.map((g, i) => '<button type="button" data-hxn="' + i + '" style="--c:' + hueOf(g.g) + '"><i>' + icOf(g.items[0]) + '</i><span>' + esc(g.g) + '</span><em>' + toFa(g.items.length) + '</em></button>').join('') + '</nav>'
      + '<div class="hx3-m">'
      + groups.map(g => '<section class="hma-g hx3-g' + (g.top ? ' top' : '') + '"' + (g.top ? '' : ' data-hxg="' + nav.indexOf(g) + '"') + ' style="--c:' + (g.top ? '#b7791f' : hueOf(g.g)) + '"><u>' + (g.top ? STAR : '') + esc(g.g) + '<em>' + toFa(g.items.length) + '</em></u>'
          + '<div class="hma-items hx3-i' + (g.items.every(x => x.small) && !g.top ? ' sm' : '') + '">' + g.items.map(x => card(x, g)).join('') + '</div></section>').join('')
      + '<div class="hx3-0" hidden>' + SV('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>') + '<b>فرمی پیدا نشد</b><small>واژهٔ دیگری بنویسید.</small></div>'
      + '</div></div>'
      + '<footer class="hx3-f"><span><kbd>Enter</kbd> بازکردن نخستین نتیجه</span><span><kbd>Esc</kbd> بستن</span></footer>'
      + '</div>';
    document.body.appendChild(bg);
    document.body.style.overflow = 'hidden';
    const close = () => { bg.classList.add('out'); document.body.style.overflow = ''; setTimeout(() => bg.remove(), 180); };
    const mainEl = bg.querySelector('.hx3-m'), navEl = bg.querySelector('.hx3-n');
    const spy = () => { const secs = Array.from(mainEl.querySelectorAll('[data-hxg]')).filter(x => !x.hidden); let cur = secs[0];
      secs.forEach(x => { if(x.offsetTop - mainEl.scrollTop <= 40) cur = x; });
      if(mainEl.scrollTop + mainEl.clientHeight >= mainEl.scrollHeight - 4 && secs.length) cur = secs[secs.length - 1];
      navEl.querySelectorAll('[data-hxn]').forEach(b => b.classList.toggle('on', !!cur && b.dataset.hxn === cur.dataset.hxg)); };
    mainEl.addEventListener('scroll', spy, {passive: true});
    const filt = () => { const q = hmAddQ.trim().toLowerCase(); let any = 0;
      mainEl.querySelectorAll('.hx3-g').forEach(sec => { let n = 0; sec.querySelectorAll('.hx3-c').forEach(c => { const ok = !q || q.split(/\s+/).every(w => c.dataset.hxq.indexOf(w) !== -1); c.hidden = !ok; if(ok) n++; });
        sec.hidden = !n || (!!q && sec.classList.contains('top')); if(!sec.hidden) any++; const hn = sec.dataset.hxg != null && navEl.querySelector('[data-hxn="' + sec.dataset.hxg + '"]'); if(hn) hn.hidden = !n; });
      bg.querySelector('.hx3-0').hidden = !!any; spy(); };
    filt();
    bg.addEventListener('input', e => { if(!e.target.matches('[data-hxs]')) return; hmAddQ = e.target.value; filt(); mainEl.scrollTop = 0; });
    bg.addEventListener('change', e => { const r = e.target.closest && e.target.closest('[data-hmarole]'); if(!r) return; hmAddRole = r.value; homeAddOpen(); });
    bg.addEventListener('click', async e => {
      if(e.target === bg || e.target.closest('.hma-x')){ hmAddEd = false; hmAddQ = ''; close(); return; }
      if(e.target.closest('[data-hmacz]')){ hmAddEd = !hmAddEd; homeAddOpen(); return; }
      const nb = e.target.closest('[data-hxn]'); if(nb){ const sec = mainEl.querySelector('[data-hxg="' + nb.dataset.hxn + '"]'); if(sec) mainEl.scrollTo({top: sec.offsetTop - 6, behavior: 'smooth'}); return; }
      const hb = e.target.closest('[data-hmahide], [data-hmapin]');
      if(hb && hmAddEd){ const c = JSON.parse(JSON.stringify(hmAddCfg())); c.hide = c.hide || []; c.pin = c.pin || {};
        if(hb.dataset.hmahide){ const k = hb.dataset.hmahide, i = c.hide.indexOf(k); if(i === -1) c.hide.push(k); else c.hide.splice(i, 1); }
        else { const k = hb.dataset.hmapin, A = c.pin[hmAddRole] = c.pin[hmAddRole] || [], i = A.indexOf(k); if(i === -1) A.push(k); else A.splice(i, 1); if(!A.length) delete c.pin[hmAddRole]; }
        hb.disabled = true; const st = mainEl.scrollTop; try{ await hmAddCfgSave(c); }catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); } homeAddOpen(); try{ document.querySelector('#hmAddBg .hx3-m').scrollTop = st; }catch(er){} return; }
      if(hmAddEd) return;
      const it = e.target.closest('[data-hma]');
      if(!it) return;
      const x = L.find(y => y.k === it.dataset.hma);
      hmAddQ = ''; close();
      if(x) setTimeout(() => { try{ x.run(); }catch(err){} }, 60);
    });
    bg.addEventListener('keydown', e => { if(e.key === 'Escape'){ hmAddQ = ''; close(); return; }
      if(e.key === 'Enter' && e.target.matches('[data-hxs]') && !hmAddEd){ const f = Array.from(bg.querySelectorAll('.hx3-g:not(.top) .hx3-c')).find(c => !c.hidden && !c.closest('[hidden]')); if(f){ e.preventDefault(); f.querySelector('[data-hma]').click(); } } });
    requestAnimationFrame(() => { const f = matchMedia('(hover: hover) and (min-width: 721px)').matches ? bg.querySelector('[data-hxs]') : null; if(f) try{ f.focus({preventScroll:true}); }catch(e){} });
  }
  window.homeAddOpen = homeAddOpen;
  /* گوشی: «+» یک منوی سریع از دل جزیره باز می‌کند — پرکاربردها (سنجاق‌شدهٔ سمت، وگرنه پراستفاده‌ترین‌ها) و «⋯» برای همهٔ فرم‌ها */
  function homeAddQuick(){
    const L0 = homeAddList(), cfg = hmAddCfg(), hide = new Set(cfg.hide || []);
    const L = L0.filter(x => !hide.has(x.k));
    if(L.length <= 1){ homeAddOpen(); return; }
    const old = document.getElementById('qaBg'); if(old){ old.remove(); }
    let myRole = ''; try{ myRole = String(roleOf(activeUserName()) || ''); }catch(e){}
    const has = k => L.some(x => x.k === k);
    const pins = (((cfg.pin || {})[myRole] || []).length ? cfg.pin[myRole] : ((cfg.pin || {})['*'] || [])).filter(has);
    let rec = []; try{ rec = ractGet().map(r => r.k).filter(has); }catch(e){}
    const keys = []; pins.concat(rec, L.filter(x => !/List$/.test(x.k)).map(x => x.k)).forEach(k => { if(keys.indexOf(k) === -1 && keys.length < 5) keys.push(k); });
    const HUE = {'گزارش روزانه':'#2f7fa8', 'ایمنی (HSE)':'#c0702a', 'تدارکات':'#1f9a8e', 'انبار':'#9a6a1f', 'کنترل کیفیت':'#4a63b8', 'تغییرات و ادعاها':'#b5486b'};
    const PAL = ['#2f7fa8', '#3f7a52', '#c0702a', '#1f9a8e', '#6d5bb5', '#4a63b8', '#b5486b'];
    const hueOf = g => HUE[g] || PAL[Array.from(String(g)).reduce((a, c) => a + c.charCodeAt(0), 0) % PAL.length];
    const icOf = x => HM_I[x.ic] || (/^</.test(x.ic || '') ? x.ic : '') || HM_I.plus;
    const DOTS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>';
    let i = 0;
    const bg = document.createElement('div'); bg.className = 'qa-bg'; bg.id = 'qaBg';
    bg.innerHTML = '<div class="qa" role="dialog" aria-modal="true" aria-label="ثبت تازه"><div class="qa-h"><b>ثبت تازه</b><small>' + (pins.length ? 'برای شما' : 'پرکاربرد شما') + '</small></div><div class="qa-g">'
      + keys.map(k => { const x = L.find(y => y.k === k); return '<button type="button" class="qa-it" data-qa="' + esc(k) + '" style="--i:' + (i++) + ';--c:' + hueOf(x.g) + '"><span class="ic">' + icOf(x) + '</span><b>' + esc(x.t) + '</b></button>'; }).join('')
      + '<button type="button" class="qa-it all" data-qaall="1" style="--i:' + (i++) + '"><span class="ic">' + DOTS + '</span><b>همهٔ فرم‌ها · ' + toFa(L.length) + '</b></button></div></div>';
    document.body.appendChild(bg);
    const R = document.documentElement;
    requestAnimationFrame(() => requestAnimationFrame(() => { bg.classList.add('in'); R.classList.add('qa-on'); }));
    const close = (then) => { bg.classList.remove('in'); R.classList.remove('qa-on'); document.removeEventListener('keydown', key); setTimeout(() => { bg.remove(); if(then) try{ then(); }catch(e){} }, then ? 160 : 420); };
    const key = e => { if(e.key === 'Escape') close(); };
    document.addEventListener('keydown', key);
    window.homeAddQuickClose = () => { if(document.getElementById('qaBg')) close(); };
    bg.addEventListener('click', e => {
      if(e.target.closest('[data-qaall]')){ close(homeAddOpen); return; }
      const it = e.target.closest('[data-qa]');
      if(it){ const x = L.find(y => y.k === it.dataset.qa); close(() => { if(x) x.run(); }); return; }
      if(!e.target.closest('.qa')) close();
    });
  }
  window.homeAddQuick = homeAddQuick;

  /* ---- داده ---- */
  async function homeLoadDays(){
    const dF = normDate(dateInput.value) || yesterdayShamsi();
    const dT = todayShamsi();
    const keep = (d, b) => {
      if(!b) return;
      const day = b.day || {};
      homeDays[d] = {rows: day.rows || [], issues: day.issues || [], machines: day.machines || [], prev: b.prevRows || null};
    };
    await Promise.all([fetchBundle(dF).then(b => keep(dF, b)).catch(() => {}),
      dT !== dF ? fetchBundle(dT).then(b => keep(dT, b)).catch(() => {}) : null]);
  }
  async function homeRefresh(force){
    homeSoon();
    if(!activeUserName()) return;
    if(homeBusy) return homeBusy;
    if(!force && homeAt && Date.now() - homeAt < 45000) return;
    homeBusy = (async () => {
      /* پشت سر هم، نه هم‌زمان: بار اول بستهٔ سنگین یک بار گرفته می‌شود و بقیه فقط دادهٔ روزند */
      /* هم‌زمان؛ بخش سنگین بسته فقط یک بار گرفته می‌شود (supaBundle) و هر تکه که رسید خانه همان لحظه به‌روز می‌شود */
      await Promise.all([
        deckPrime().catch(() => {}).then(() => homeSoon()),
        (tabOk('view') || hmCan('write.daily')) ? homeLoadDays().catch(() => {}).then(() => homeSoon()) : null,
        apvWarm().catch(() => {}),
        hmCan('write.prc') ? prcLoad().catch(() => {}) : null
      ]);
      homeAt = Date.now();
    })();
    try{ await homeBusy; }finally{ homeBusy = null; }
    homeSoon();
  }
  window.homeRefresh = homeRefresh;

  function homeDayStats(D){
    if(!D) return null;
    const men = rs => {
      let t = 0, am = 0;
      (rs || []).forEach(r => {
        const c = pick(r,F.contractor), a = pick(r,F.activity);
        if(!c && !a) return;
        const n = num(pick(r,F.ostad)) + num(pick(r,F.shagerd));
        t += n; if(isAmani(c)) am += n;
      });
      return {t, am};
    };
    const cur = men(D.rows), prv = D.prev ? men(D.prev) : null;
    const ctr = new Set();
    D.rows.forEach(r => { const c = pick(r,F.contractor); if(c && !isAmani(c)) ctr.add(nameKey(c)); });
    const sub = new Map();
    D.rows.concat(D.issues, D.machines).forEach(r => {
      const e = pick(r,F.engineer); if(!e) return;
      const k = nameKey(e), t = pick(r,F.time);
      if(!sub.has(k) || (t && t < sub.get(k))) sub.set(k, t || '');
    });
    const req = REQUIRED_REPORTERS.filter(n => { try{ return !staffGone(n); }catch(e){ return true; } }).map(n => ({n, ok: sub.has(nameKey(n)), t: sub.get(nameKey(n)) || ''}));
    return {tot: cur.t, am: cur.am, pe: cur.t - cur.am, prevTot: prv && prv.t ? prv.t : null,
      ctrN: ctr.size, issues: D.issues.length, req, sub, has: !!(D.rows.length || D.issues.length || D.machines.length)};
  }
  function homeAdmStats(){
    const o = {};
    HM_KINDS.forEach(x => { o[x.k] = {n:0, hot:0, emp:0}; });
    (adminAll || []).forEach(a => {
      const x = a && o[a.kind];
      if(!x || !a.row) return;
      let st = null; try{ st = admDoneState(a.kind, a.row); }catch(e){}
      if(st && st.cls === 'ok') return;
      x.n++;
      try{ if(admCardHot(a.kind, a.row)) x.hot++; }catch(e){}
      if(String(pick(a.row,AD.review) || '') === 'بررسی کارفرما') x.emp++;
    });
    return o;
  }
  function homeTaskStats(){
    const me = nameKey(activeUserName());
    const s = {open:0, late:0, mine:0, mineLate:0, blk:0};
    let mineL = null;
    /* همان منبع کارتابل: اگر دفتر فنی هنوز باز نشده، دادهٔ اداری از بستهٔ
       دریافت‌شده خوانده می‌شود — وگرنه اسناد شخص شمرده نمی‌شد و عدد صفر بود. */
    /* دقیقاً همان ورودی کارتابل: کارهای خام بسته + دادهٔ اداری کامل بسته؛
       آخرین دادهٔ سالم نگه داشته می‌شود تا با کهنه شدن حافظه عدد صفر نشود */
    const bd = bundleCache && bundleCache.data;
    const admSrc = (bd && bd.admin) || homeKeep.adm || (typeof lastAdminDay !== 'undefined' && lastAdminDay)
      || (heavyCache && heavyCache.data && heavyCache.data.admin) || null;
    const tkSrc = (bd && Array.isArray(bd.tasks) && bd.tasks.length) ? bd.tasks
      : (homeKeep.tasks || (tasksAll || []).filter(r => r && !r.__adm && !r.__admKind));
    if(bd && bd.admin) homeKeep.adm = bd.admin;
    if(bd && Array.isArray(bd.tasks) && bd.tasks.length) homeKeep.tasks = bd.tasks;
    try{ mineL = kartWorkOf(activeUserName(), tkSrc, admSrc).filter(r => { try{ return taskStatus(r).cls !== 'done'; }catch(e){ return true; } }); }catch(e){ mineL = null; }
    (tasksAll || []).forEach(r => {
      if(!r || r.__adm || !pick(r,T.id)) return;
      if(taskStatus(r).cls === 'done') return;
      const sd = String(pick(r,T.side) || '').trim();
      if(sd === 'فعالیت عمومی' || sd === 'کار اداری') return;
      const d = daysSince(pick(r,T.due));
      const late = d != null && d > 0;
      s.open++; if(late) s.late++;
      if(!mineL && (nameKey(pick(r,T.m1)) === me || nameKey(pick(r,T.m2)) === me)){ s.mine++; if(late) s.mineLate++; }
    });
    if(mineL){
      const now0 = new Date(); now0.setHours(0,0,0,0);
      s.mine = mineL.length;
      s.mineLate = mineL.filter(r => { const d = taskDue(r); return d && d < now0; }).length;
      const wk = new Date(now0); wk.setDate(wk.getDate() + 7);
      s.mineSoon = mineL.filter(r => { const d = taskDue(r); return d && d >= now0 && d <= wk; }).length;
      const tm = new Date(now0); tm.setDate(tm.getDate() + 1);
      s.mineTodayL = mineL.filter(r => { const d = taskDue(r); return d && d >= now0 && d < tm; });
      s.mineL = mineL;
    }
    /* اسناد خودم که در بررسی داخلی دیگران است (از کارتابل من بیرون رفته‌اند؛ «منتظر دیگران») — با همان منبع اداری، کش بر اساس همان منبع */
    try{ const W = homeTaskStats.__w; if(W && W.src === admSrc && W.me === me) s.waitL = W.L;
      else { const L = (typeof adminAsTasks === 'function' ? adminAsTasks(admSrc) : []).filter(r => { if(nameKey(pick(r,T.m1)) !== me || !r.__admRow) return false;
          const ar = r.__admRow; return String(pick(ar,AD.review) || '') === 'بررسی داخلی' && !!String(pick(ar,AD.rvWho) || '').trim(); });
        homeTaskStats.__w = {src: admSrc, me, L}; s.waitL = L; } }catch(e){ s.waitL = []; }
    /* ۸۸۶: مدیر بخش (سمت «مدیریت بخش» در تیم بخش): اسناد باز بخش خودش که مسئولشان دیگری است؛ «نزد کیست» و بحرانی بودن هنگام ساختن ستون سنجیده می‌شود */
    s.secL = [];
    try{ const MK = {fin: ['statement', 'contract'], docs: ['letter', 'minute'], design: ['design']}, kinds = new Set();
      (window.accSecMgrOf ? window.accSecMgrOf(activeUserName()) : []).forEach(sk => (MK[String(sk).split('@')[0]] || []).forEach(k => kinds.add(k)));
      if(kinds.size){ const ks = Array.from(kinds).sort().join(','), C0 = homeTaskStats.__s;
        if(C0 && C0.src === admSrc && C0.me === me && C0.ks === ks) s.secL = C0.L;
        else { const L = (typeof adminAsTasks === 'function' ? adminAsTasks(admSrc) : []).filter(r => r && r.__admRow && kinds.has(r.__admKind) && nameKey(pick(r,T.m1)) !== me);
          homeTaskStats.__s = {src: admSrc, me, ks, L}; s.secL = L; } } }catch(e){ s.secL = []; }
    /* ۸۸۸: بندهای صورتجلسهٔ عقب یا نزدیک موعد (تا ۷ روز) زیرمجموعهٔ من در چارت؛ با دید سراسری، همهٔ بندها (حتی به نام پیمانکار) */
    s.mnTeamL = [];
    try{ const C1 = homeTaskStats.__m; if(C1 && C1.src === admSrc && C1.me === me) s.mnTeamL = C1.L;
      else { const all = canAny('alert.all') || !!can('team.all'), TM = new Set(teamPeople(activeUserName()).map(nameKey)); let L = [];
        if(all || TM.size) L = ((admSrc && admSrc.minutes) || []).filter(r => { if(mnDone(r)) return false; const d = daysSince(pick(r,AD.mDate)); if(d == null || d < -7 || mnHas(r, me)) return false;
          return all || mnRoleL(r, AD.mOwner).concat(mnRoleL(r, AD.mFollow)).some(n => TM.has(nameKey(n))); }).map(minuteTaskRow);
        homeTaskStats.__m = {src: admSrc, me, L}; s.mnTeamL = L; } }catch(e){ s.mnTeamL = []; }
    try{ tbCache.items.forEach(a => a.forEach(it => { if(it.open) s.blk++; })); }catch(e){}
    return s;
  }
  function homePrcStats(){
    if(!prcState.t) return null;
    const s = {open:0, hot:0, reqs:0, by:{}, recent:[]};
    (prcState.list || []).forEach(req => {
      const op = req.items.filter(prIsOpen);
      if(op.length) s.reqs++;
      op.forEach(it => { s.open++; if(prHot(req, it)) s.hot++; s.by[it.st] = (s.by[it.st] || 0) + 1; });
    });
    s.recent = (prcState.list || []).filter(r => r.items.some(prIsOpen)).slice(0, 3);
    return s;
  }
  function homeWork(){
    let items = [];
    try{ items = deckBuild() || []; }catch(e){ items = []; }
    const meta = new Map(DECK_GROUPS.map(g => [g.g, g]));
    const rank = x => (x.level === 'hot' ? 0 : x.level === 'warm' ? 1 : 2);
    return items.filter(x => { const m = meta.get(x.grp) || {}; return x && !m.news && !m.doneGrp; })
      .map(x => Object.assign({}, x, {__p: (meta.get(x.grp) || {}).p || ''}))
      /* اول اسناد دفتر فنی، بعد بقیه؛ در هر بخش به ترتیب فوریت */
      .sort((a, b) => ((a.__p === 'b-adm' ? 0 : 1) - (b.__p === 'b-adm' ? 0 : 1)) || (rank(a) - rank(b)));
  }

  const hmSkel = n => '<div class="hm-skel">' + Array.from({length: n || 3}, () => '<i></i>').join('') + '</div>';
