  /* ================= جست‌وجوی سراسری (Spotlight) =================
     از هر صفحه با ذره‌بین بالای صفحه یا Ctrl/⌘+K باز می‌شود و پیمانکار،
     افراد، اسناد دفتر فنی، فعالیت‌ها، بخش‌های سایت و کارهای سریع را
     یک‌جا پیدا می‌کند. بدون عبارت، آخرین موارد باز‌شده و میان‌برها را
     نشان می‌دهد. */
  (function(){
    const SP_RECENT_KEY = 'siteLogM.spRecent.v1';
    const SP_I = {
      file:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/><path d="M12 12v6M9.5 15.5L12 18l2.5-2.5"/></svg>',
      floor:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M5 9h14M5 15h14"/></svg>',
      search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.8"/><path d="M20 20l-4.2-4.2"/></svg>',
      ctr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11a8 8 0 0116 0"/><path d="M2.5 11h19v2.5h-19z"/><path d="M12 3v4"/></svg>',
      st:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/></svg>',
      ct:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h3"/><path d="M14 18l1.5 1.5L19 16"/></svg>',
      lt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/></svg>',
      mn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 2.5v3M16 2.5v3M8 10h8M8 14h8M8 18h5"/></svg>',
      dz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l3-1 11-11-2-2L4 18z"/><path d="M14 6l2-2 4 4-2 2"/></svg>',
      task:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7l2.5 2.5L11 5M4 17l2.5 2.5L11 15M14 7h6M14 17h6"/></svg>',
      nav:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>',
      act:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
      clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
      ret:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5v6a3 3 0 01-3 3H5"/><path d="M9 10l-4 4 4 4"/></svg>',
      x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
    };
    const TYPES = {
      ctr:  {t:'پرونده‌ها',      one:'پرونده',   w:9},
      person:{t:'افراد',           one:'شخص',       w:8},
      doc:  {t:'اسناد دفتر فنی',  one:'سند',        w:7},
      task: {t:'فعالیت‌ها',        one:'فعالیت',     w:5},
      nav:  {t:'بخش‌ها',           one:'بخش',        w:6},
      floor:{t:'طبقات',           one:'طبقه',       w:8},
      file: {t:'فایل‌ها و نقشه‌ها', one:'فایل',       w:6},
      form: {t:'فرم‌ها و اسناد عمومی', one:'فرم',    w:7},
      act:  {t:'کارهای سریع',     one:'کار سریع',   w:6}
    };
    const SCOPES = [['', 'همه'], ['ctr', 'پیمانکار'], ['person', 'افراد'], ['doc', 'اسناد'], ['task', 'فعالیت'], ['file', 'فایل'], ['form', 'فرم'], ['floor', 'طبقه'], ['nav', 'بخش‌ها']];

    /* ---------- یکسان‌سازی متن فارسی برای جست‌وجو ---------- */
    const DIG = {'۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9','٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9'};
    const norm = s => String(s || '')
      .replace(/[۰-۹٠-٩]/g, d => DIG[d])
      .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ةۀ]/g, 'ه').replace(/[أإآ]/g, 'ا').replace(/ؤ/g, 'و')
      .replace(/[ً-ٰٟـ‌‍‏‎]/g, '')
      .toLowerCase().replace(/[\s\-–—_/\\.,،:؛()«»"']+/g, ' ').trim();
    /* الگوی برجسته‌سازی: تفاوت ی/ي، ک/ك، ارقام و نیم‌فاصله نادیده گرفته می‌شود */
    const CH = {'ی':'[یيى]','ک':'[کك]','ه':'[هةۀ]','ا':'[اأإآ]','و':'[وؤ]',
      '0':'[0۰٠]','1':'[1۱١]','2':'[2۲٢]','3':'[3۳٣]','4':'[4۴٤]','5':'[5۵٥]','6':'[6۶٦]','7':'[7۷٧]','8':'[8۸٨]','9':'[9۹٩]'};
    function hl(text, q){
      const raw = String(text || '');
      const toks = norm(q).split(' ').filter(t => t.length > 0).sort((a, b) => b.length - a.length);
      if(!toks.length) return esc(raw);
      let rx;
      try{
        rx = new RegExp('(' + toks.map(t => Array.from(t).map(c => (CH[c] || c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('[\\u200c\\u0640]?')).join('|') + ')', 'gi');
      }catch(e){ return esc(raw); }
      let out = '', last = 0, m;
      while((m = rx.exec(raw))){
        if(!m[0]) { rx.lastIndex++; continue; }
        out += esc(raw.slice(last, m.index)) + '<mark>' + esc(m[0]) + '</mark>';
        last = m.index + m[0].length;
      }
      return out + esc(raw.slice(last));
    }

    /* ---------- نمایهٔ جست‌وجو ---------- */
    /* نمایهٔ تازه جدا ساخته و آخر کار جایگزین می‌شود؛ تا آماده شود، نمایهٔ قبلی جست‌وجو می‌شود */
    let idx = [], idxAt = 0, idxBusy = null, idxW = null, idxSrc = null;
    const add = (o) => { o.k = norm([o.title, o.sub, o.extra].filter(Boolean).join(' ')); o.kt = norm(o.title); o.kc = o.k.replace(/ /g, ''); (idxW || idx).push(o); };
    
    const KIND_IC = {statement:'st', contract:'ct', letter:'lt', minute:'mn', design:'dz'};
    const KIND_FA = {statement:'صورت وضعیت', contract:'قرارداد', letter:'نامه', minute:'صورتجلسه', design:'سند طراحی'};

    function navItems(){
      
      const tab = (t, after) => () => { switchTab(t); if(after) setTimeout(after, 260); };
      const click = sel => () => { const b = document.querySelector(sel); if(b) b.click(); };
      /* دفتر فنی، مستقیم روی یک دسته: تا کاشی‌ها ساخته شوند صبر می‌کند */
      const toCat = k => () => homeToCat(k, true);
      const L = [
        ['nav', 'ثبت گزارش روزانه', 'فرم گزارش کارگاه امروز', 'write report daily ثبت', tab('write')],
        ['nav', 'گزارش زمانی', 'گزارش روزانه، هفتگی و ماهانهٔ کارگاه', 'report روزانه هفتگی ماهانه', tab('view', click('#viewKindCaps [data-kind="daily"]'))],
        ['nav', 'گزارش هفتگی', 'هفت روز اخیر کارگاه', 'weekly', tab('view', () => { click('#viewKindCaps [data-kind="daily"]')(); setTimeout(click('[data-range="week"]'), 200); })],
        ['nav', 'گزارش ماهانه', 'سی روز اخیر کارگاه', 'monthly', tab('view', () => { click('#viewKindCaps [data-kind="daily"]')(); setTimeout(click('[data-range="month"]'), 200); })],
        ['nav', 'گزارش مالی', 'مطالبات، صورت‌وضعیت‌ها، پرداخت‌ها و قراردادها', 'مالی مطالبات بدهی پرداخت', tab('view', click('#viewKindCaps [data-kind="admin"]'))],
        ['nav', 'گزارش DCC', 'کنترل مدارک: نامه‌ها، صورتجلسه‌ها، اسناد طراحی و تأییدها', 'DCC مدارک نامه تأیید', tab('view', click('#viewKindCaps [data-kind="dcc"]'))],
        ['nav', 'نیروی انسانی', 'پیمانکاران، کارکرد و حضور', 'hr پیمانکاران حضور', tab('view', click('#viewKindCaps [data-kind="hr"]'))],
        ['nav', 'نیروی کارگری', 'گزارش کارگران و ساعت کار', 'کارگر کارگری crew', tab('view', click('#viewKindCaps [data-kind="crew"]'))],
        ['nav', 'لیست فعالیت', 'کارهای باز و تکمیل‌شده', 'tasks فعالیت', tab('tasks', click('#tkTiles [data-tkw="tasks"]'))],
        ['nav', 'تقویم موعدها و ابلاغ‌ها', 'موعدهای این ماه', 'calendar تقویم موعد', tab('tasks', click('#tkTiles [data-tkw="cal"]'))],
        ['nav', 'دفتر فنی', 'صورت‌وضعیت، قرارداد، نامه و صورتجلسه', 'admin اداری', tab('admin')],
        ['nav', 'صورت وضعیت‌ها', 'دفتر فنی — صورت وضعیت‌ها', 'statement صورت وضعیت', toCat('statement')],
        ['nav', 'قراردادها', 'دفتر فنی — قراردادها و الحاقیه‌ها', 'contract قرارداد', toCat('contract')],
        ['nav', 'صورتجلسه‌ها', 'دفتر فنی — بندهای صورتجلسه', 'minute صورتجلسه', toCat('minute')],
        ['nav', 'نامه‌ها', 'دفتر فنی — مکاتبات', 'letter نامه', toCat('letter')],
        ['nav', 'اسناد طراحی', 'دفتر فنی — نقشه‌ها و مدارک طراحی', 'design طراحی نقشه', toCat('design')],
        ['nav', 'کارتابل من', 'کارهای من، گزارش‌ها و مرخصی', 'kartable پروفایل', () => switchTab('home')],
        ['nav', 'کارت‌های فعالیت', 'مرور کارتی موارد نیازمند اقدام', 'deck کارت', click('#deckBtn')],
        ['act', 'پیام‌ها', 'گفت‌وگوها و پیام‌های خصوصی', 'چت message', click('#msgBtn')],
        ['act', 'اعلان‌ها', 'تلنگرها، نظرها و موعدها', 'notification زنگوله', click('#bellBtn')],
        ['act', 'حالت روز / شب', 'تغییر تم نمایش', 'theme dark light تم', click('#themeBtn')]
      ];
      /* اقدام‌های مدیریتی و شخصی: همان دکمه‌های خانه (data-h3k) */
      const h3 = k => () => { const hv = document.getElementById('homeView'); if(!hv) return; const x = document.createElement('button'); x.type = 'button'; x.hidden = true; x.dataset.h3k = k; hv.appendChild(x); x.click(); x.remove(); };
      try{ if(can('task.general')) L.push(['act', 'ابلاغ فعالیت', 'ابلاغ یک کار به یک یا چند نفر', 'ابلاغ فعالیت تازه assign', h3('gen')]); }catch(e){}
      try{ if(canAny('remind.use')) L.push(['act', 'یادآور', 'یادآوری به یک نفر یا پیمانکار', 'یادآور remind', h3('rem')]); }catch(e){}
      try{ if(canAny('fine.approve')) L.push(['act', 'جریمه‌ها', 'جریمه‌های منتظر تأیید', 'جریمه fine', h3('fine')]); }catch(e){}
      if(window.ogSetupOn && ogSetupOn()) L.push(['act', 'جایگاه من در چارت', 'طرف، سمت و سرپرست خود را انتخاب کنید (با تأیید مدیر)', 'جایگاه چارت سرپرست سمت', () => { try{ window.ogPlaceOpen && ogPlaceOpen(); }catch(e){} }]);
      L.push(['act', 'کارهای باز من', 'بورد کارهای من به ترتیب موعد', 'کارهای من mine', h3('mine')]);
      /* اسکن QR حضور داخل خود برنامه (آیفون: دوربین گوشی لینک را در Safari باز می‌کند نه در وب‌اپ) */
      try{ if(window.axqSelfOk && window.axqSelfOk()) L.push(['act', 'اسکن QR حضور', 'ثبت ورود و خروج با کد QR ورودی کارگاه', 'qr کیوآر حضور ورود خروج اسکن scan', () => window.axqScanGo()]); }catch(e){}
      L.push(['act', 'مرخصی', 'درخواست یا تأیید مرخصی', 'مرخصی leave', h3('leave')]);
      L.push(['act', 'تقویم من', 'موعدها و ابلاغ‌های من در تقویم', 'تقویم من calendar', h3('cal')]);
      /* همهٔ بخش‌ها و ابزارهای میز کار (مجوز کار، ورود مصالح، تحویل واحد، مرکز گزارش، KPI، برنامهٔ سه‌هفته‌ای…) */
      try{ const have = new Set(L.map(x => x[1]));
        (window.__wsMods ? window.__wsMods() : []).forEach(x => { if(have.has(x.t)) return; have.add(x.t);
          L.push([x.go ? 'act' : 'nav', x.t, 'میز کار — ' + x.s, x.k + ' میز کار ' + x.s, () => { if(x.go){ try{ x.go(); }catch(e){} } else { switchTab('tasks'); setTimeout(() => { try{ wsSet(x.k); }catch(e){} }, 0); } }]); }); }catch(e){}
      if(typeof can !== 'function' || can('rep.show'))
        L.push(['act', 'خلاصه گزارش پروژه', 'ارائهٔ تمام‌صفحه در چند اسلاید', 'slides اسلاید ارائه', () => { try{ openReportShow(); }catch(e){} }]);
      const P = d => svgIc(d, '1.9');
      const NI = {
        'ثبت گزارش روزانه': P('<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
        'گزارش زمانی': P('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'),
        'گزارش هفتگی': P('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M7.5 14h9"/>'),
        'گزارش ماهانه': P('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M11 14h2M14 14h2M8 17h2M11 17h2"/>'),
        'گزارش مالی و اداری': P('<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/>'),
        'نیروی انسانی': P('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3 3-4.6 5.5-4.6S13.7 16 14.5 19"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.6c2.3.2 4 1.6 4.7 4.4"/>'),
        'نیروی کارگری': P('<path d="M4 13a8 8 0 0116 0"/><path d="M2.5 13h19v2.5h-19z"/><path d="M12 5v4M9 6.5l1 2.5M15 6.5l-1 2.5"/>'),
        'لیست فعالیت': SP_I.task,
        'تقویم موعدها و ابلاغ‌ها': P('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><circle cx="12" cy="15" r="2"/>'),
        'دفتر فنی': P('<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>'),
        'صورت وضعیت‌ها': SP_I.st, 'قراردادها': SP_I.ct, 'صورتجلسه‌ها': SP_I.mn, 'نامه‌ها': SP_I.lt, 'اسناد طراحی': SP_I.dz,
        'کارتابل من': P('<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 12h18"/>'),
        'کارت‌های فعالیت': P('<rect x="3" y="6" width="12" height="14" rx="2.5"/><path d="M17.5 8.5c1 .4 1.5 1.2 1.5 2.2V18M20.5 11c.9.5 1.3 1.3 1.3 2.2v3"/>'),
        'پیام‌ها': P('<path d="M4 5h16v12H7l-3 3z"/>'),
        'اعلان‌ها': P('<path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 01-3.4 0"/>'),
        'حالت روز / شب': P('<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 000 16z" fill="currentColor"/>'),
        'ابلاغ فعالیت': P('<path d="M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1z"/><path d="M15.5 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12"/>'),
        'یادآور': P('<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M5 4L2.5 6.5M19 4l2.5 2.5"/>'),
        'جریمه‌ها': P('<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5v.5"/>'),
        'کارهای باز من': SP_I.task,
        'اسکن QR حضور': P('<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/><path d="M4 12h16"/>'),
        'جایگاه من در چارت': P('<rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-2h12v2"/>'),
        'مرخصی': P('<path d="M2.5 16.5l19-7-3.5-2-6 2-6-3.5-2 1 4.5 4-3.5 1.3-2.5-1.5-1.5.7z"/>'),
        'تقویم من': P('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><circle cx="12" cy="15" r="2"/>'),
        'خلاصه گزارش پروژه': P('<rect x="3" y="4" width="18" height="13" rx="2.5"/><path d="M10 8.5v5l4-2.5z" fill="currentColor"/><path d="M8 21h8M12 17v4"/>')
      };
      return L.map(([type, title, sub, extra, run]) => ({type, id: 'n:' + title, title, sub, extra, run, ic: NI[title] || SP_I[type]}));
    }

    async function buildIndex(force){
      if(idxBusy) return idxBusy;
      /* فقط وقتی داده‌ها عوض شده از نو ساخته می‌شود */
      /* فقط وقتی داده عوض شده (آرایهٔ تازهٔ اسناد/پرونده‌ها) از نو ساخته می‌شود، نه هر ۹۰ ثانیه */
      const cur = (typeof adminAll !== 'undefined' && adminAll && adminAll.length ? adminAll : null) || (typeof heavyCache !== 'undefined' && heavyCache && heavyCache.data) || null;
      if(!force && idx.length && cur && cur === idxSrc && Date.now() - idxAt < 1800000) return;
      if(!force && idx.length && !cur && Date.now() - idxAt < 300000) return;
      idxBusy = (async () => {
        /* اول پنجره باز و کشیده می‌شود، بعد نمایه ساخته می‌شود */
        await new Promise(r => setTimeout(r, 0));
        idxW = [];
        navItems().forEach(add);
        // افراد
        const ppl = (typeof listNames === 'function') ? listNames() : [];
        ppl.forEach(n => add({type:'person', id:n, title:n, sub: (typeof roleOf === 'function' ? roleOf(n) : '') || 'عضو پروژه', ava:n,
          run: () => openProfile(n)}));
        // داده‌های پروژه
        let b = null;
        /* اول همان داده‌ای که در حافظه هست (بی‌درخواست شبکه)؛ فقط اگر هیچ داده‌ای نیست از سرور */
        const memA = (function(){ try{ const L = (typeof adminAll !== 'undefined' && Array.isArray(adminAll)) ? adminAll : []; if(!L.length) return null; const o = {}; L.forEach(x => { const k = x.kind + 's'; (o[k] = o[k] || []).push(x.row); }); return o; }catch(e){ return null; } })();
        if(!memA) try{ b = (heavyCache && heavyCache.data) || await fetchBundle(normDate(dateInput.value) || todayShamsi()); }catch(e){ b = null; }
        const A = memA || (b && b.admin) || {};
        const ctr = new Map();
        /* پیمانکاری که سند یا گزارش زنده دارد همیشه پیدا می‌شود (حذفِ پرونده فقط پرونده‌های بی‌داده را از جست‌وجو برمی‌دارد)؛
           املای خام (پیش از یکی‌سازی) هم در متن جست‌وجوی همان پرونده می‌ماند تا با هر املا پیدا شود */
        const addCtr = (name, note, ent) => {
          const raw = String(name || '').trim();
          let n = raw;
          if(!n || n.length < 2) return;
          try{ n = canonicalName(n) || n; }catch(e){}
          /* نام روی کارت پرونده (حتی وقتی فقط نام شرکت است) */
          try{ n = ctrCanon(n) || n; const sp = splitParts(n); if(sp) n = sp.n; if(ent && ctrIsHidden(n)) return; }catch(e){}
          const k = norm(n);
          if(!ctr.has(k)) ctr.set(k, {name:n, docs:0, al: new Set()});
          const c = ctr.get(k); if(raw && norm(raw) !== k) c.al.add(raw);
          if(note) c.docs++;
        };
        const docs = [
          ['statements','statement', r => pick(r,AD.sName), r => pick(r,AD.sNo), r => pick(r,AD.sParty)],
          ['contracts','contract',   r => pick(r,AD.cTitle), r => pick(r,AD.cNo), r => pick(r,AD.cParty)],
          ['letters','letter',       r => pick(r,AD.lSubject), r => pick(r,AD.lNo), r => pick(r,AD.lParty)],
          ['minutes','minute',       r => pick(r,AD.mSubject) || pick(r,AD.mText), r => pick(r,AD.mIdx), r => pick(r,AD.mOwner)],
          ['designs','design',       r => pick(r,AD.dTitle), r => pick(r,AD.dNo), r => pick(r,AD.dParty)]
        ];
        docs.forEach(([key, kind, tf, nf, pf]) => (A[key] || []).forEach(r => {
          const id = pick(r,AD.id); if(!id) return;
          const no = String(nf(r) || '').trim(), party = String(pf(r) || '').trim();
          const st = kind === 'minute' ? '' : String((typeof effectiveReview === 'function' && (kind === 'statement' || kind === 'contract') ? effectiveReview(r) : '') || admNotify(kind, r) || '');
          /* سند طراحی با رشته، نوع، طبقه، محل، ویرایش و کسی که سند دستش است هم پیدا می‌شود */
          let dx = [], dsSub = '', dsSt = '';
          if(kind === 'design'){
            try{
              const fk = String(pick(r,AD.dFloor) || ''), fl = fk === 'ALL' ? 'کل ساختمان' : (fk ? (floorLabel(fk) || fk) : '');
              const revs = dsRevsOf(r), cur = revs[revs.length - 1], L = (cur.log || []).filter(x => x && x.st);
              dsSt = L.length ? L[L.length - 1].st : (pick(r,AD.dStatus) || '');
              const hn = dsHolderNow(r);
              dx = [pick(r,AD.dDisc), pick(r,AD.dType), fl, fk, pick(r,AD.dZone), pick(r,AD.dOrigin), 'Rev ' + cur.rev, 'rev' + cur.rev, hn ? hn.txt : '', pick(r, AD_OWNER.design)];
              dsSub = [pick(r,AD.dDisc), 'Rev ' + cur.rev, fl, hn ? 'نزد ' + hn.txt : dsSt].filter(Boolean).join(' · ');
            }catch(e){}
          }
          add({type:'doc', id: kind + ':' + id, kind, rid: id,
            title: (KIND_FA[kind] || '') + (no ? ' ' + window.noFa(no) : '') + ' — ' + (String(tf(r) || '').trim() || 'بی‌عنوان'),
            sub: kind === 'design' ? dsSub || party : [party, st].filter(Boolean).join(' · '),
            extra: [no, toEn(no), kind === 'statement' ? pick(r,AD.sCno) : '', kind === 'contract' ? pick(r,AD.cSubject) : ''].concat(dx).filter(Boolean).join(' '),
            ic: SP_I[KIND_IC[kind]], badge: kind === 'design' ? dsSt : st, r, party, no,
            run: () => gotoAdminItem(kind, id)});
          /* فایل‌های هر سند (برای سند طراحی: فایل‌های همهٔ ویرایش‌ها) */
          try{
            const dTitle = (KIND_FA[kind] || '') + (no ? ' ' + window.noFa(no) : '') + ' — ' + (String(tf(r) || '').trim() || 'بی‌عنوان');
            const sets = [];
            if(kind === 'design'){ const revs = dsRevsOf(r); revs.forEach((rv, ri) => { const t = dsRevFiles(r, revs, ri); if(t) sets.push(['Rev ' + rv.rev, t]); }); }
            else if(pick(r,AD.link)) sets.push(['', pick(r,AD.link)]);
            sets.forEach(([rvl, txt]) => {
              const fl = attachList(txt); const all = fl.map(x => x.full).join('\n');
              fl.forEach((a, i) => add({type:'file', id: kind + ':' + id + ':' + rvl + ':' + a.name, kind, rid: id,
                title: a.name, sub: [rvl, dTitle].filter(Boolean).join(' · '),
                extra: [a.ext, no, toEn(no), String(tf(r) || '')].concat(dx).filter(Boolean).join(' '),
                ic: SP_I.file, badge: String(a.ext || '').toUpperCase(),
                run: () => spOpenFile(all, i, dTitle)}));
            });
          }catch(e){}
          if(kind !== 'minute') addCtr(party, 1);
        }));
        // طبقات: پروندهٔ طبقه (نیرو، فعالیت‌ها، موانع و همهٔ نقشه‌ها و اسناد طراحی)
        try{
          BUILDING.concat([{key:'ALL', label:'کل ساختمان'}]).forEach(f => add({type:'floor', id: f.key, title: f.label,
            sub: 'پروندهٔ طبقه · نقشه‌ها، فعالیت‌ها و نیرو', extra: [f.key, 'طبقه ' + f.key, 'طبقه ' + toFa(f.key), (f.units || []).join(' ')].join(' '),
            ic: SP_I.floor, run: () => spOpenFloor(f.key)}));
        }catch(e){}
        /* فرم‌های خام پروژه و اسناد عمومی آرشیو */
        try{ const A = window.arcData ? window.arcData() : null;
          (A && A.forms || []).forEach(f => { let fl = []; try{ fl = attachList(f.f); }catch(e){} const fid = f.id || f.t;
            add({type:'form', id: 'form:' + fid, title: f.t, sub: ['فرم' + (f.g ? ' ' + f.g : ''), f.nt, fl.length ? toFa(fl.length) + ' فایل' : ''].filter(Boolean).join(' · '),
              extra: ['فرم', 'فرم خام', 'فرم معیار', 'نمونه', f.g, f.nt, fl.map(a => a.name + ' ' + a.ext).join(' ')].filter(Boolean).join(' '),
              ic: SP_I.file, badge: fl[0] ? String(fl[0].ext || '').toUpperCase() : 'فرم', run: () => window.arcOpenForm(fid, 'forms')}); });
          (A && A.gen || []).forEach(g => { const gid = g.id || g.t;
            add({type:'form', id: 'gen:' + gid, title: g.t, sub: ['سند عمومی', g.ty, g.p].filter(Boolean).join(' · '), extra: [g.ty, g.p, g.nt].filter(Boolean).join(' '),
              ic: SP_I.file, badge: g.ty || 'سند', run: () => window.arcOpenForm(gid, 'gen')}); });
        }catch(e){}
        /* ترنسمیتال‌ها (کنار فرم‌ها در اسناد): شماره، موضوع، کد مدارک */
        try{ (window.ibTrAll ? window.ibTrAll() : []).forEach(o => { const st = window.ibTrSt(o);
            add({type:'form', id: 'trn:' + o.id, title: 'ترنسمیتال ' + (o.no || '') + (o.ti ? ' — ' + o.ti : ''), sub: [st[0], toFa(o.docs.length) + ' مدرک', o.party, o.to ? 'به ' + o.to : ''].filter(Boolean).join(' · '),
              extra: ['ترنسمیتال', 'ترانسمیتال', 'transmittal', 'ارسال مدارک', o.no, o.poi, o.docs.map(d => [d.full, d.code, d.ti, d.disc].join(' ')).join(' ')].filter(Boolean).join(' '),
              ic: SP_I.file, badge: 'TRN', run: () => window.ibTrOpen(o.id)}); }); }catch(e){}
        // پیمانکاران از گزارش‌های کارگاه هم
        try{ (allRows || []).forEach(r => addCtr(pick(r,F.contractor))); }catch(e){}
        /* همهٔ پرونده‌های پیمانکاران، مشاوران و کارفرما — حتی بدون گزارش و سند */
        try{ ctdEntities().forEach(e => addCtr(e.canon, 0, 1)); }catch(e){}
        /* پرونده‌ای که فقط از راه گزارش/سند آمده ولی کاربر کل پرونده را حذف کرده (همهٔ املاها) و دیگر هیچ دادهٔ زنده‌ای ندارد، این‌جا نمی‌ماند */
        /* هر پرونده با نوع خودش: کارفرما، مشاور، مالک، تأمین‌کننده یا پیمانکار */
        Array.from(ctr.values()).forEach(c => { let t = 'ctr'; try{ t = ctrTypeOf(c.name) || 'ctr'; }catch(e){}
          const tl = ctrTypeLabel(t);
          add({type:'ctr', id:c.name, title:c.name, tyl: tl,
            sub: (c.docs ? toFa(c.docs) + ' سند در دفتر فنی · ' : '') + tl + ' پروژه', ava:c.name, extra: [tl, 'پیمانکار'].concat(Array.from(c.al || [])).concat((function(){ try{ return ctrNamesOf(c.name) || []; }catch(e){ return []; } })()).join(' '),
            run: () => openContractorProfile(c.name)}); });
        // فعالیت‌ها
        /* وقتی داده از حافظه آمده (b خالی)، فعالیت‌ها از tasksAll — پیش‌تر اصلاً نمایه نمی‌شدند */
        let tks = (b && b.tasks) || null;
        if(!tks) try{ tks = (typeof tasksAll !== 'undefined' && Array.isArray(tasksAll) ? tasksAll : []).filter(r => r && !r.__adm); }catch(e){ tks = []; }
        (tks || []).forEach(r => {
          const id = pick(r,T.id); if(!id) return;
          let stt = ''; try{ stt = taskStatus(r).label || ''; }catch(e){}
          add({type:'task', id, title: String(pick(r,T.title) || 'فعالیت'),
            sub: [pick(r,T.m1), pick(r,T.pos), stt].filter(Boolean).join(' · '), ic: SP_I.task, badge: stt, r,
            extra: [pick(r,T.m2), pick(r,T.side), pick(r,T.floor), pick(r,T.cat), pick(r,T.blockers)].filter(Boolean).join(' '),
            run: () => gotoAdminItem('task', id)});
        });
        idx = idxW; idxSrc = memA ? adminAll : b; idxAt = Date.now();
      })();
      try{ await idxBusy; }finally{ idxBusy = null; idxW = null; }
    }

    /* باز کردن فایل و طبقه از نتیجهٔ جست‌وجو با همان کلیک‌های سراسری سایت */
    function spOpenFile(all, i, title){
      const box = document.createElement('span'); box.hidden = true; box.dataset.fvl = all; box.dataset.fvtitle = title || '';
      const b = document.createElement('button'); b.type = 'button'; b.dataset.fv = String(i); box.appendChild(b);
      document.body.appendChild(box); b.click(); box.remove();
    }
    function spOpenFloor(k){
      const b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.dataset.flr = k;
      document.body.appendChild(b); b.click(); b.remove();
    }
    /* ---------- رتبه‌بندی ---------- */
    function search(q, scope){
      const nq = norm(q);
      const toks = nq.split(' ').filter(Boolean);
      const rec = recents();
      const recIds = new Set(rec.map(r => r.type + '|' + r.id));
      const out = [];
      idx.forEach(o => {
        if(scope && o.type !== scope && !(scope === 'nav' && o.type === 'act')) return;
        /* «ارسلانبیک» و «ارسلان بیک» (فاصله/بی‌فاصله) هم‌دیگر را پیدا می‌کنند */
        if(!toks.every(t => o.k.indexOf(t) !== -1) && !(nq.length > 2 && o.kc && o.kc.indexOf(nq.replace(/ /g, '')) !== -1)) return;
        let s = TYPES[o.type].w;
        if(o.kt === nq) s += 60;
        else if(o.kt.indexOf(nq) === 0) s += 40;
        else if((' ' + o.kt).indexOf(' ' + toks[0]) !== -1) s += 25;
        else if(o.kt.indexOf(toks[0]) !== -1) s += 15;
        if(recIds.has(o.type + '|' + o.id)) s += 12;
        s -= Math.min(o.kt.length, 80) / 40;
        out.push([s, o]);
      });
      out.sort((a, b) => b[0] - a[0]);
      /* غلط تایپی — اگر نتیجهٔ دقیق کم بود، کلمه‌های نزدیک (یک یا دو حرف اختلاف) هم پیدا می‌شوند */
      const res = out.map(x => x[1]);
      res.fz = 0;
      const ft = toks.filter(t => t.length >= 3 && !/^[0-9]+$/.test(t));
      if(res.length < 4 && ft.length){
        const seen = new Set(res), fz = [];
        idx.forEach(o => {
          if(seen.has(o)) return;
          if(scope && o.type !== scope && !(scope === 'nav' && o.type === 'act')) return;
          const W = o.k.split(' ');
          let d = 0;
          for(const t of toks){
            if(o.k.indexOf(t) !== -1) continue;
            if(t.length < 3){ d = 99; break; }
            const lim = t.length >= 6 ? 2 : 1;
            let best = 99;
            for(const w of W){ if(Math.abs(w.length - t.length) > lim) continue; const e = spLev(w, t, lim); if(e < best){ best = e; if(!e) break; } }
            if(best > lim){ d = 99; break; }
            d += best;
          }
          if(d < 99) fz.push([TYPES[o.type].w - d * 4 - Math.min(o.kt.length, 80) / 40, o]);
        });
        fz.sort((a, b) => b[0] - a[0]);
        fz.slice(0, 40).forEach(x => res.push(x[1]));
        res.fz = Math.min(fz.length, 40);
      }
      return res;
    }
    /* فاصلهٔ ویرایشی با توقف زودهنگام (بیش از lim یعنی «دور») */
    function spLev(a, b, lim){
      const m = a.length, n = b.length;
      let prev = new Array(n + 1), cur = new Array(n + 1);
      for(let j = 0; j <= n; j++) prev[j] = j;
      for(let i = 1; i <= m; i++){
        cur[0] = i; let mn = i;
        for(let j = 1; j <= n; j++){
          cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
          if(cur[j] < mn) mn = cur[j];
        }
        if(mn > lim) return lim + 1;
        const t = prev; prev = cur; cur = t;
      }
      return prev[n];
    }

    /* ---------- آخرین موارد ---------- */
    function recents(){ try{ return JSON.parse(localStorage.getItem(SP_RECENT_KEY) || '[]') || []; }catch(e){ return []; } }
    function remember(o){
      if(o.type === 'act') return;
      const r = recents().filter(x => !(x.type === o.type && x.id === o.id));
      r.unshift({type:o.type, id:o.id, title:o.title, sub:o.sub || '', kind:o.kind || '', rid:o.rid || '', t:Date.now()});
      try{ localStorage.setItem(SP_RECENT_KEY, JSON.stringify(r.slice(0, 8))); }catch(e){}
    }
    const SP_RQ_KEY = 'siteLogM.spQ.v1';
    function recentQ(){ try{ return (JSON.parse(localStorage.getItem(SP_RQ_KEY) || '[]') || []).filter(x => typeof x === 'string'); }catch(e){ return []; } }
    function rememberQ(q){ q = String(q || '').trim(); if(q.length < 2) return; const L = recentQ().filter(x => norm(x) !== norm(q)); L.unshift(q); try{ localStorage.setItem(SP_RQ_KEY, JSON.stringify(L.slice(0, 6))); }catch(e){} }
    function fromRecent(x){
      const live = idx.find(o => o.type === x.type && o.id === x.id);
      if(live) return live;
      const o = {type:x.type, id:x.id, title:x.title, sub:x.sub, kind:x.kind, rid:x.rid};
      if(x.type === 'ctr'){ o.ava = x.id; o.run = () => openContractorProfile(x.id); }
      else if(x.type === 'person'){ o.ava = x.id; o.run = () => openProfile(x.id); }
      else if(x.type === 'doc'){ o.ic = SP_I[KIND_IC[x.kind]] || SP_I.st; o.run = () => gotoAdminItem(x.kind, x.rid); }
      else if(x.type === 'task'){ o.ic = SP_I.task; o.run = () => gotoAdminItem('task', x.id); }
      else if(x.type === 'floor'){ o.ic = SP_I.floor; o.run = () => spOpenFloor(x.id); }
      else if(x.type === 'file'){ o.ic = SP_I.file; o.run = () => gotoAdminItem(x.kind, x.rid); }
      else if(x.type === 'form'){ o.ic = SP_I.file; const [t0, id0] = String(x.id).split(/:(.*)/); o.run = () => t0 === 'trn' ? (window.ibTrOpen && window.ibTrOpen(id0)) : window.arcOpenForm && window.arcOpenForm(id0, t0 === 'gen' ? 'gen' : 'forms'); }
      else return null;
      return o;
    }

    /* ---------- رابط ---------- */
    let ov = null, st = {q:'', scope:'', sel:0, list:[]};
    function mount(){
      if(ov) return ov;
      ov = document.createElement('div');
      ov.className = 'sp-ov'; ov.hidden = true;
      ov.innerHTML = '<div class="sp" role="dialog" aria-modal="true" aria-label="جست‌وجو در سامانه">'
        + '<div class="sp-top">'
        +   '<span class="sp-ic">' + SP_I.search + '</span>'
        +   '<input type="search" class="sp-in" placeholder="جست‌وجوی پیمانکار، شخص، سند، نقشه، فایل، طبقه یا بخش…" autocomplete="off" enterkeyhint="go" aria-label="جست‌وجو">'
        +   '<button type="button" class="sp-clr" aria-label="پاک کردن" hidden>' + SP_I.x + '</button>'
        +   '<button type="button" class="sp-close" aria-label="بستن"><kbd>Esc</kbd><span>بستن</span></button>'
        + '</div>'
        + '<div class="sp-scopes" role="tablist">' + SCOPES.map(([k, t]) => '<button type="button" data-spscope="' + k + '"' + (k === '' ? ' class="on"' : '') + '>' + t + '</button>').join('') + '</div>'
        + '<div class="sp-body"><div class="sp-res" role="listbox"></div><aside class="sp-pv" aria-live="polite"></aside></div>'
        + '<div class="sp-foot"><span><kbd>↑</kbd><kbd>↓</kbd> حرکت</span><span><kbd>↵</kbd> باز کردن</span><span><kbd>Tab</kbd> دسته</span><span class="sp-cnt"></span></div>'
        + '</div>';
      document.body.appendChild(ov);
      const inp = ov.querySelector('.sp-in');
      /* با هر حرف حداکثر یک بار در هر قاب کشیده می‌شود تا تایپ تند گیر نکند */
      let pr = 0;
      /* با تایپ پشت‌سرهم، نتیجه فقط بعد از مکث کوتاه دوباره ساخته می‌شود (هر حرف یک ساخت کامل نبود) */
      let pq = 0;
      inp.addEventListener('input', () => { st.q = inp.value; st.sel = 0; ov.querySelector('.sp-clr').hidden = !inp.value; clearTimeout(pq); pq = setTimeout(() => { if(!pr) pr = requestAnimationFrame(() => { pr = 0; paint(); }); }, inp.value.length < 2 ? 40 : 110); });
      inp.addEventListener('keydown', key);
      ov.addEventListener('mousedown', e => { if(e.target === ov) close(); });
      ov.addEventListener('click', e => {
        if(e.target.closest('.sp-close')) return close();
        if(e.target.closest('.sp-clr')){ inp.value = ''; st.q = ''; st.sel = 0; ov.querySelector('.sp-clr').hidden = true; paint(); inp.focus(); return; }
        const sc = e.target.closest('[data-spscope]');
        if(sc){ setScope(sc.dataset.spscope); inp.focus(); return; }
        const rq = e.target.closest('[data-sprq]');
        if(rq){ inp.value = rq.dataset.sprq; st.q = inp.value; st.sel = 0; ov.querySelector('.sp-clr').hidden = false; paint(); inp.focus(); return; }
        if(e.target.closest('[data-sprqx]')){ try{ localStorage.removeItem(SP_RQ_KEY); }catch(err){} paint(); inp.focus(); return; }
        const pa = e.target.closest('[data-sppa]');
        if(pa){ pvAct(pa.dataset.sppa, pa.dataset.v || ''); return; }
        const it = e.target.closest('[data-spi]');
        if(it) go(+it.dataset.spi);
      });
      ov.addEventListener('mousemove', e => {
        const it = e.target.closest('[data-spi]');
        if(it && +it.dataset.spi !== st.sel){ st.sel = +it.dataset.spi; mark(); }
      });
      return ov;
    }
    function setScope(k){
      st.scope = k; st.sel = 0;
      ov.querySelectorAll('[data-spscope]').forEach(b => b.classList.toggle('on', b.dataset.spscope === k));
      paint();
    }
    function key(e){
      if(e.key === 'ArrowDown'){ e.preventDefault(); st.sel = Math.min(st.list.length - 1, st.sel + 1); mark(true); }
      else if(e.key === 'ArrowUp'){ e.preventDefault(); st.sel = Math.max(0, st.sel - 1); mark(true); }
      else if(e.key === 'Enter'){ e.preventDefault(); go(st.sel); }
      else if(e.key === 'Escape'){ e.preventDefault(); if(st.q){ e.target.value = ''; st.q = ''; paint(); } else close(); }
      else if(e.key === 'Tab'){
        e.preventDefault();
        const i = SCOPES.findIndex(s => s[0] === st.scope);
        setScope(SCOPES[(i + (e.shiftKey ? SCOPES.length - 1 : 1)) % SCOPES.length][0]);
      }
    }
    function mark(scroll){
      ov.querySelectorAll('[data-spi]').forEach(x => x.classList.toggle('on', +x.dataset.spi === st.sel));
      pvPaint();
      if(scroll){ const c = ov.querySelector('[data-spi].on'); if(c) c.scrollIntoView({block:'nearest'}); }
    }
    function rowHtml(o, i, q){
      const lead = o.ava ? avatarHtml(o.ava, '', true) : '<span class="sp-gl t-' + o.type + '">' + (o.ic || SP_I.nav) + '</span>';
      return '<button type="button" class="sp-it t-' + o.type + (i === st.sel ? ' on' : '') + '" role="option" data-spi="' + i + '">'
        + lead
        + '<span class="sp-tx"><b>' + hl(o.title, q) + '</b>' + (o.sub ? '<small>' + hl(o.sub, q) + '</small>' : '') + '</span>'
        + (o.badge && o.type !== 'file' && o.type !== 'form' ? '<span class="sp-bd" data-tone="' + spTone(o.badge) + '">' + esc(String(o.badge).slice(0, 22)) + '</span>' : '')
        + '<span class="sp-ty">' + (o.tyl || TYPES[o.type].one) + '</span>'
        + '<span class="sp-go">' + SP_I.ret + '</span>'
        + '</button>';
    }
    function paint(){
      if(!ov) return;
      const box = ov.querySelector('.sp-res');
      const q = st.q.trim();
      let html = '', i = 0;
      st.list = [];
      if(!q){
        const rq = recentQ();
        if(rq.length && !st.scope){
          html += '<div class="sp-h">' + SP_I.search + '<span>جست‌وجوهای اخیر</span><button type="button" class="sp-hx" data-sprqx="1">پاک کردن</button></div>'
            + '<div class="sp-rq">' + rq.map(x => '<button type="button" data-sprq="' + esc(x) + '">' + SP_I.clock + '<span>' + esc(x) + '</span></button>').join('') + '</div>';
        }
        const rec = recents().map(fromRecent).filter(Boolean).filter(o => !st.scope || o.type === st.scope);
        if(rec.length){
          html += '<div class="sp-h">' + SP_I.clock + '<span>اخیراً باز شده</span><button type="button" class="sp-hx" data-spclr="1">پاک کردن</button></div>';
          rec.forEach(o => { st.list.push(o); html += rowHtml(o, i++, ''); });
        }
        const TILES = ['ثبت گزارش روزانه', 'ابلاغ فعالیت', 'یادآور', 'کارهای باز من', 'گزارش زمانی', 'گزارش مالی و اداری', 'لیست فعالیت',
          'صورت وضعیت‌ها', 'قراردادها', 'صورتجلسه‌ها', 'نامه‌ها',
          'اسناد طراحی', 'نیروی انسانی', 'تقویم موعدها و ابلاغ‌ها', 'کارتابل من'];
        const quick = (!st.scope || st.scope === 'nav')
          ? TILES.map(t => idx.find(o => o.title === t && (o.type === 'nav' || o.type === 'act'))).filter(Boolean) : [];
        if(quick.length && (!st.scope || st.scope === 'nav')){
          html += '<div class="sp-h">' + SP_I.nav + '<span>میان‌برها</span></div><div class="sp-grid">';
          quick.forEach(o => { st.list.push(o); html += '<button type="button" class="sp-tile' + (i === st.sel ? ' on' : '') + '" data-spi="' + (i++) + '"><span class="sp-gl t-' + o.type + '">' + o.ic + '</span><b>' + esc(o.title) + '</b></button>'; });
          html += '</div>';
        }
        if(st.scope && st.scope !== 'nav'){
          const some = idx.filter(o => o.type === st.scope).slice(0, 30);
          if(some.length){ html += '<div class="sp-h"><span>' + TYPES[st.scope].t + '</span><em>' + toFa(idx.filter(o => o.type === st.scope).length) + '</em></div>'; some.forEach(o => { st.list.push(o); html += rowHtml(o, i++, ''); }); }
        }
        if(idxBusy && !idx.some(o => o.type === 'doc')) html += '<div class="sp-load"><i></i><i></i><i></i><span>در حال آماده‌سازی داده‌های پروژه…</span></div>';
      }else{
        const res = search(q, st.scope);
        const nfz = res.fz || 0, exact = res.slice(0, res.length - nfz);
        /* شمار نتیجه روی هر دسته */
        try{ const all = st.scope ? search(q, '') : res, C = {};
          all.forEach(o => { const t = o.type === 'act' ? 'nav' : o.type; C[t] = (C[t] || 0) + 1; });
          ov.querySelectorAll('[data-spscope]').forEach(bn => { const k = bn.dataset.spscope; if(bn.closest('.sp-res')) return; let i0 = bn.querySelector('i'); const v = k ? (C[k] || 0) : all.length;
            if(!i0){ i0 = document.createElement('i'); bn.appendChild(i0); } i0.textContent = v ? toFa(v > 999 ? '999+' : v) : ''; bn.classList.toggle('z', !v); });
        }catch(e){}
        if(!res.length){
          html = '<div class="sp-empty">' + SP_I.search + '<b>نتیجه‌ای برای «' + esc(q) + '» پیدا نشد</b><span>نام را کوتاه‌تر بنویسید یا دستهٔ «همه» را انتخاب کنید.</span></div>';
          if(idxBusy) html += '<div class="sp-load"><i></i><i></i><i></i><span>هنوز همهٔ داده‌ها نیامده…</span></div>';
        }else{
          const order = st.scope ? [st.scope, 'act'] : ['floor', 'ctr', 'person', 'doc', 'file', 'task', 'nav', 'act'];
          if(!exact.length){
            html += '<div class="sp-fz">' + SP_I.search + '<span>نتیجهٔ دقیقی برای «' + esc(q) + '» نبود؛ نزدیک‌ترین موارد:</span></div>';
            res.forEach(o => { st.list.push(o); html += rowHtml(o, i++, ''); });
          }
          // گروه بهترین نتیجه اول می‌آید
          const firstType = (exact[0] || res[0]).type;
          const ord = [firstType].concat(order.filter(t => t !== firstType));
          if(exact.length) ord.forEach(t => {
            const g = exact.filter(o => o.type === t);
            if(!g.length) return;
            const lim = st.scope ? 60 : (t === firstType ? 8 : 5);
            html += '<div class="sp-h"><span>' + TYPES[t].t + '</span><em>' + toFa(g.length) + '</em>'
              + (!st.scope && g.length > lim ? '<button type="button" class="sp-hx" data-spscope="' + (t === 'act' ? 'nav' : t) + '">همه ›</button>' : '') + '</div>';
            g.slice(0, lim).forEach(o => { st.list.push(o); html += rowHtml(o, i++, q); });
          });
          if(exact.length && nfz){
            html += '<div class="sp-h"><span>شبیه همین</span><em>' + toFa(nfz) + '</em></div>';
            res.slice(exact.length, exact.length + 8).forEach(o => { st.list.push(o); html += rowHtml(o, i++, ''); });
          }
        }
      }
      if(!q) ov.querySelectorAll('.sp-scopes [data-spscope] i').forEach(x => { x.textContent = ''; x.parentNode.classList.remove('z'); });
      box.innerHTML = html;
      const c = ov.querySelector('.sp-cnt'); if(c) c.textContent = q ? toFa(st.list.length) + ' نتیجه' : '';
      if(st.sel >= st.list.length) st.sel = Math.max(0, st.list.length - 1);
      pvPaint();
    }

    /* ---------- پیش‌نمایش مورد انتخاب‌شده (دسکتاپ) ---------- */
    function spTone(b){
      b = String(b || '');
      if(/انجام شده|تأیید|تایید|پرداخت شد|تسویه|بسته|Approved|^A$|کامل/.test(b)) return 'ok';
      if(/رد|انجام نشده|دیر|معوق|متوقف|ابطال|Rejected/.test(b)) return 'bad';
      if(/بررسی|در حال|منتظر|ارسال|نزد|جاری/.test(b)) return 'warn';
      return '';
    }
    const KIND_DATE = {statement:'sDate', contract:'cDate', letter:'lDate', minute:'mMeet', design:'dDate'};
    const KIND_AMT = {statement:'sAmount', contract:'cAmount'};
    function pvFact(k, v, cls){ v = String(v == null ? '' : v).trim(); return v ? '<div class="sp-pf' + (cls ? ' ' + cls : '') + '"><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>' : ''; }
    function pvMoney(v){ try{ const n = moneyNum2(v); return n ? toFa(n.toLocaleString('en-US')) + ' ریال' : ''; }catch(e){ return ''; } }
    function pvDate(v){ v = String(v || '').trim(); return v ? toFa(v) : ''; }
    function pvOpenTasks(name){
      try{ const n0 = norm(name); if(!n0) return 0; let c = 0;
        (typeof tasksAll !== 'undefined' && Array.isArray(tasksAll) ? tasksAll : []).forEach(r => { if(r.__adm) return;
          if(norm(pick(r,T.m1)) !== n0 && norm(pick(r,T.m2)) !== n0) return; let s0 = ''; try{ s0 = taskStatus(r).cls; }catch(e){} if(s0 !== 'done') c++; });
        return c; }catch(e){ return 0; }
    }
    function pvHtml(o){
      const big = o.ava ? avatarHtml(o.ava, '', true) : '<span class="sp-gl t-' + o.type + '">' + (o.ic || SP_I.nav) + '</span>';
      let facts = '', acts = '', rel = '';
      const r = o.r;
      if(o.type === 'doc' && r){
        const k = o.kind;
        facts += pvFact('نوع', KIND_FA[k]) + pvFact('شماره', o.no ? window.noFa(o.no) : '') + pvFact(k === 'design' ? 'طراح' : 'طرف', o.party)
          + pvFact('تاریخ', pvDate(pick(r, AD[KIND_DATE[k]] || []))) ;
        if(KIND_AMT[k]) facts += pvFact('مبلغ', pvMoney(pick(r, AD[KIND_AMT[k]]))) + pvFact('پرداختی', pvMoney(pick(r, k === 'statement' ? AD.sPaid : AD.cPaid)));
        if(k === 'contract') facts += pvFact('شروع', pvDate(pick(r, AD.cStart))) + pvFact('پایان', pvDate(pick(r, AD.cEnd)));
        if(k === 'minute') facts += pvFact('مسئول', pick(r, AD.mOwner)) + pvFact('موعد', pvDate(pick(r, AD.mDate)));
        if(o.badge) facts += pvFact('وضعیت', o.badge, 't-' + spTone(o.badge));
        const nf = idx.filter(x => x.type === 'file' && x.rid === o.rid && x.kind === k).length;
        if(nf) facts += pvFact('فایل پیوست', toFa(nf));
        if(o.party && k !== 'minute') acts += '<button type="button" data-sppa="ctr" data-v="' + esc(o.party) + '">' + SP_I.ctr + '<span>پروندهٔ ' + esc(o.party.length > 18 ? o.party.slice(0, 17) + '…' : o.party) + '</span></button>';
        if(o.no) acts += '<button type="button" data-sppa="copy" data-v="' + esc(o.no) + '">' + SP_I.st + '<span>کپی شماره</span></button>';
      }else if(o.type === 'task' && r){
        let due = String(pick(r, T.due) || '').trim(), late = false;
        try{ late = !!due && (o.badge !== 'انجام شده') && normDate(due) && normDate(due) < todayShamsi(); }catch(e){}
        facts += pvFact('مسئول ۱', pick(r, T.m1)) + pvFact('مسئول ۲', pick(r, T.m2)) + pvFact('طرف', pick(r, T.side))
          + pvFact('موقعیت', [pick(r, T.pos), pick(r, T.floor)].filter(Boolean).join(' · ')) + pvFact('رشته', pick(r, T.cat))
          + pvFact('ابلاغ', pvDate(pick(r, T.start))) + pvFact('موعد', due ? pvDate(due) + (late ? ' · گذشته' : '') : '', late ? 't-bad' : '')
          + pvFact('وضعیت', o.badge, 't-' + spTone(o.badge)) + pvFact('مانع', pick(r, T.blockers), 't-bad');
        const m1 = String(pick(r, T.m1) || '').trim();
        if(m1) acts += '<button type="button" data-sppa="ctr" data-v="' + esc(m1) + '">' + SP_I.ctr + '<span>پروندهٔ مسئول</span></button>';
      }else if(o.type === 'ctr'){
        const D = idx.filter(x => x.type === 'doc' && x.party && norm(x.party) === norm(o.id));
        const cnt = kk => D.filter(x => x.kind === kk).length;
        facts += pvFact('نوع پرونده', o.tyl || 'پیمانکار') + pvFact('قرارداد', cnt('contract') ? toFa(cnt('contract')) : '') + pvFact('صورت وضعیت', cnt('statement') ? toFa(cnt('statement')) : '')
          + pvFact('نامه', cnt('letter') ? toFa(cnt('letter')) : '') + pvFact('کار باز', toFa(pvOpenTasks(o.id)) );
        const seenT = new Set(), DR = D.filter(x => x.kind !== 'minute').reverse().filter(x => !seenT.has(x.title) && seenT.add(x.title)).slice(0, 4);
        if(DR.length){ rel = '<div class="sp-pr"><h5>آخرین اسناد</h5>' + DR.map(x => '<button type="button" data-sppa="item" data-v="' + esc(x.type + '|' + x.id) + '"><span class="sp-gl t-doc">' + x.ic + '</span><span>' + esc(x.title) + '</span></button>').join('') + '</div>'; }
        try{ if(window.ptlOpen && typeof can === 'function' && can('ptl.view')) acts += '<button type="button" data-sppa="ptl" data-v="' + esc(o.id) + '">' + SP_I.nav + '<span>پورتال</span></button>'; }catch(e){}
      }else if(o.type === 'person'){
        facts += pvFact('سمت', o.sub) + pvFact('کار باز', toFa(pvOpenTasks(o.id)));
      }else if(o.type === 'file'){
        facts += pvFact('نوع فایل', o.badge) + pvFact('سند', o.sub);
      }else if(o.type === 'form'){
        facts += pvFact('دسته', o.badge) + pvFact('شرح', o.sub);
      }else{
        facts += o.sub ? '<p class="sp-pd">' + esc(o.sub) + '</p>' : '';
      }
      return '<div class="sp-ph">' + big + '<div><small>' + esc(o.tyl || TYPES[o.type].one) + '</small><b>' + esc(o.title) + '</b>'
        + (o.type !== 'nav' && o.type !== 'act' && o.sub ? '<em>' + esc(o.sub) + '</em>' : '') + '</div></div>'
        + (facts ? '<div class="sp-pfs">' + facts + '</div>' : '') + rel
        + '<div class="sp-pa"><button type="button" class="pri" data-sppa="open">' + SP_I.ret + '<span>باز کردن</span><kbd>↵</kbd></button>' + acts + '</div>';
    }
    let pvLast = null;
    function pvPaint(){
      if(!ov) return;
      const pv = ov.querySelector('.sp-pv'); if(!pv) return;
      if(!window.matchMedia || !matchMedia('(min-width: 1000px)').matches){ pv.innerHTML = ''; pvLast = null; return; }
      const o = st.list[st.sel];
      if(o === pvLast && pv.firstChild) return;
      pvLast = o || null;
      if(!o){ pv.innerHTML = '<div class="sp-p0">' + SP_I.search + '<b>جست‌وجوی جامع</b><span>پرونده، شخص، سند، فایل، فعالیت، طبقه یا بخش را بنویسید. با <kbd>↑</kbd> <kbd>↓</kbd> بین نتیجه‌ها بروید و جزئیات همین‌جا دیده می‌شود.</span><span>دسته‌ها: <kbd>Tab</kbd> · باز کردن پنجره: <kbd>Ctrl</kbd> <kbd>K</kbd> یا <kbd>/</kbd></span></div>'; return; }
      try{ pv.innerHTML = pvHtml(o); }catch(e){ pv.innerHTML = ''; }
    }
    function pvAct(a, v){
      if(a === 'open') return go(st.sel);
      if(a === 'copy'){ try{ navigator.clipboard.writeText(v); if(typeof shrToast === 'function') shrToast('کپی شد'); }catch(e){} return; }
      if(a === 'ctr'){ const o = st.list[st.sel]; if(o) remember(o); rememberQ(st.q); close(); try{ openContractorProfile(v); }catch(e){} return; }
      if(a === 'ptl'){ rememberQ(st.q); close(); try{ window.ptlOpen(v); }catch(e){} return; }
      if(a === 'item'){ const [t0, id0] = v.split(/\|(.*)/); const o = idx.find(x => x.type === t0 && x.id === id0); if(o){ remember(o); rememberQ(st.q); close(); try{ o.run(); }catch(e){} } }
    }
    async function go(i){
      const o = st.list[i];
      if(!o || !o.run) return;
      remember(o);
      rememberQ(st.q);
      close();
      try{ await o.run(); }catch(e){}
    }
    /* نمایه در وقت بیکاری بعد از بار شدن ساخته می‌شود تا اولین باز کردن جست‌وجو فوری باشد */
    setTimeout(() => { (window.requestIdleCallback || (f => setTimeout(f, 60)))(() => { try{ buildIndex(false); }catch(e){} }, {timeout: 4000}); }, 4500);
    function open(q){
      mount();
      if(!ov.hidden) return;
      try{ document.querySelectorAll('.modal-bg:not([hidden])').forEach(m => { if(m.id !== 'userModal') m.hidden = true; }); }catch(e){}
      ov.hidden = false;
      /* قفل اسکرول فقط روی خودِ پنجره (overscroll-behavior)؛ کلاس روی html کل صفحه را دوباره می‌چید و خانه را از نو می‌ساخت */
      requestAnimationFrame(() => ov.classList.add('in'));
      const inp = ov.querySelector('.sp-in');
      inp.value = q || ''; st.q = inp.value; st.sel = 0;
      ov.querySelector('.sp-clr').hidden = !inp.value;
      setScope('');
      setTimeout(() => { try{ inp.focus({preventScroll:true}); }catch(e){ inp.focus(); } }, 30);
      if(!idx.length) navItems().forEach(add);   // میان‌برها از همان لحظهٔ اول
      paint();
      const p = buildIndex(false);
      if(p && p.then) p.then(() => { if(!ov.hidden) paint(); });
    }
    window.spOpenQ = q => open(q);
    function close(){
      if(!ov || ov.hidden) return;
      ov.classList.remove('in');
      setTimeout(() => { ov.hidden = true; }, 160);
    }
    document.addEventListener('click', e => {
      if(e.target.closest('[data-spclr]')){ try{ localStorage.removeItem(SP_RECENT_KEY); }catch(err){} paint(); return; }
      if(e.target.closest('#spBtn')){ e.preventDefault(); open(''); }
    });
    document.addEventListener('keydown', e => {
      if((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K' || e.key === 'ک')){ e.preventDefault(); if(ov && !ov.hidden) close(); else open(''); }
      else if(e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') && !(document.activeElement || {}).isContentEditable){ e.preventDefault(); open(''); }
    });
    /* نمایه در زمان بیکاری از پیش آماده می‌شود تا با زدن دکمه، جست‌وجو فوری باز شود */
    const idle = f => (window.requestIdleCallback ? requestIdleCallback(f, {timeout: 4000}) : setTimeout(f, 300));
    setTimeout(() => idle(() => { try{ if(typeof currentUser === 'undefined' || currentUser) buildIndex(false); }catch(e){} }), 9000);
  })();

