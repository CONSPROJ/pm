
  // رفتن به آیتمی که تلنگر روی آن زده شده
  /* بعد از رفتن به یک مورد، همهٔ پنجره‌های بستهٔ بالای آن باز می‌شوند */
  function openAncestors(el){
    if(!el) return;
    let n = el;
    while(n && n !== document.body){
      if(n.classList){
        if(n.classList.contains('adm-sec') && n.id && n.id.indexOf('secAdm') === 0){
          try{ admSetCat(n.id.slice(6), true); admHomeSet(false); }catch(e){}
        }
        if(n.classList.contains('adm-sec') && !n.classList.contains('open')){
          n.classList.add('open');
          const a1 = n.querySelector('.sec-ar'); if(a1) a1.textContent = '▴';
        }
        if(n.classList.contains('own-sec') && !n.classList.contains('open')){
          n.classList.add('open');
          const a2 = n.querySelector('.own-ar'); if(a2) a2.textContent = '▴';
        }
        if(n.classList.contains('subsec') && !n.classList.contains('open')){
          n.classList.add('open');
          const a3 = n.querySelector('.ss-ar'); if(a3) a3.textContent = '▴';
        }
        if(n.classList.contains('foldable') && !n.classList.contains('open')){
          n.classList.add('open');
          const a4 = n.querySelector('.eng-ar'); if(a4) a4.textContent = '▴';
        }
        if(n.classList.contains('tcal') && !n.classList.contains('open')){
          n.classList.add('open');
          const a5 = n.querySelector('.tt-arrow'); if(a5) a5.textContent = '▴';
        }
        if(n.classList.contains('rv') && n.classList.contains('adm-k')
           && !n.classList.contains('open')){
          n.classList.add('open');
        }
        if(n.classList.contains('band-line') && n.classList.contains('mb')
           && !n.classList.contains('mb-open')){
          try{ mbToggle(n, true); }catch(e){}
        }
        /* سطر سند باز می‌شود تا کارت زیرش دیده شود */
        if(n.classList.contains('dql')) wrkOpenFastRow(n, true);
        if(n.classList.contains('dql-l')){
          const holder = n.parentElement;
          if(holder && holder.classList.contains('dqg')) holder.classList.add('open');
        }
        if(n.classList.contains('dqg') && !n.classList.contains('open')){
          n.classList.add('open');
          const hg = n.querySelector('.dqg-h');
          if(hg) hg.setAttribute('aria-expanded', 'true');
          try{ admGrpOpen.set(n.dataset.grp, true); }catch(e){}
        }
      }
      n = n.parentElement;
    }
  }

  const sleepMs = ms => new Promise(r => setTimeout(r, ms));
  function findItemEl(id, rootSel){
    const q = String(id).replace(/["\\]/g, '\\$&');
    const els = Array.from(document.querySelectorAll(
      rootSel + ' [data-id="' + q + '"], ' + rootSel + ' [data-task-id="' + q + '"]'));
    /* بند صورتجلسه: خودِ بند، نه کل کارت جلسه — تا گردش و نظراتش باز شود */
    const band = els.find(e => e.classList.contains('band-line') && e.classList.contains('mb'));
    if(band) return band;
    return els.find(e => e.classList.contains('rv') || e.classList.contains('line')
                      || e.classList.contains('band-line')) || els[0] || null;
  }
  /* تا ۴ ثانیه صبر می‌کند تا مورد رندر شود، همهٔ پنجره‌های بالایش را
     باز می‌کند و فقط وقتی واقعاً روی صفحه دیده می‌شود برمی‌گردد. */
  async function revealItem(id, rootSel, beforeTry){
    try{ kpCancelAt = Date.now(); }catch(e){}
    const t0 = Date.now();
    let last = null;
    while(Date.now() - t0 < 4000){
      if(beforeTry) beforeTry();
      const el = findItemEl(id, rootSel);
      if(el){
        openAncestors(el);
        if(el.getClientRects().length){
          last = el;
          // اگر در همین لحظه رندر دوباره‌ای در راه است، کمی بعد دوباره بسنج
          await sleepMs(120);
          const again = findItemEl(id, rootSel);
          if(again === el && el.getClientRects().length) return el;
          continue;
        }
      }
      await sleepMs(150);
    }
    return last && document.body.contains(last) ? last : null;
  }
  /* مورد را وسطِ صفحه می‌آورد. چون باز شدن پنجره‌های بالادست و
     بارگذاری فونت ارتفاع صفحه را جابه‌جا می‌کند، چند بار دیگر هم
     (پس از آرام شدن چیدمان) دوباره وسط‌چین می‌شود. */
  function centerOn(el){
    if(!el || !document.body.contains(el)) return;
    const box = el.closest('.modal, .mg-changes');
    if(box && box.scrollHeight > box.clientHeight){
      try{ el.scrollIntoView({block:'center', behavior:'smooth'}); }catch(e){ el.scrollIntoView(); }
      return;
    }
    const r = el.getBoundingClientRect();
    const tall = r.height > window.innerHeight * 0.7;
    const y = r.top + window.scrollY
      - (tall ? stickyOffset() + 12 : (window.innerHeight / 2 - r.height / 2));
    window.scrollTo({top: Math.max(0, y),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }
  function flashItem(el){
    centerOn(el);
    [320, 800, 1400].forEach(ms => setTimeout(() => centerOn(el), ms));
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 2400);
  }

  async function gotoAdminItem(kind, id, gotoWho, noDeck){
    try{ window.admLzAll && window.admLzAll(document.getElementById('adminView')); }catch(e){}
    // اعلان جریمه: پنل خودِ شخص، بخش «جریمه‌ها»
    // اعلان مرخصی: کارتابل خودِ شخص، بخش «مرخصی»
    /* اعلان ایمنی (HSE) ← میز کار، زبانهٔ HSE و همان گزارش */
    if(kind === 'ایمنی' || kind === 'hse' || kind === 'HSE'){ try{ window.hseOpenCode && window.hseOpenCode(String(id || '')); }catch(e){} return null; }
    if(kind === 'صندوق ورودی'){ try{ window.ibOpenAny ? window.ibOpenAny(String(id || '')) : window.umOpenIb('in', ''); }catch(e){} return null; }
    /* گزارش روزانه (اعلان نقص گزارش و تلنگرش): پیش‌تر هیچ‌جا باز نمی‌شد */
    if(kind === 'daily' || kind === 'missing' || kind === 'گزارش روزانه'){
      const d = normDate(id || '') || todayShamsi(), who = gotoWho || '';
      const mine = !who || nameKey(who) === nameKey(activeUserName());
      try{ if(mine && tabOk('write')){ if(typeof dateInput !== 'undefined' && dateInput){ dateInput.value = toFa(d); try{ dateInput.dispatchEvent(new Event('change', {bubbles: true})); }catch(e){} } window.homeWrite('crew'); }
        else window.homeOpenDay(d); }catch(e){ try{ window.homeOpenDay(d); }catch(e2){} }
      return null; }
    if(kind === LEAVE_KIND){
      h3Open('kart', 'leave', 'مرخصی');
      return null;
    }
    if(kind === REG_NOTE){ const [k, x] = String(id || '').split('|'); if(REGS[k]) window.regGo(k, x); return null; }
    if(kind === 'تغییرات' || kind === 'co'){ try{ switchTab('tasks'); window.coGo && window.coGo(String(id || '')); }catch(e){} return null; }
    if(kind === 'ماشین‌آلات' || kind === 'mc'){ try{ switchTab('tasks'); window.wpickSetMode && window.wpickSetMode('mc'); window.mcGo && window.mcGo(String(id || '')); }catch(e){} return null; }
    if(kind === 'کنترل کیفیت' || kind === 'qc'){
      try{ switchTab('tasks'); window.qcGo && window.qcGo(String(id || '')); }catch(e){}
      return null;
    }
    if(kind === 'انبار' || kind === 'wh'){
      try{ switchTab('tasks'); const no = String(id || ''); window.whGo && window.whGo(no); }catch(e){}
      return null;
    }
    if(kind === PRC_NOTE_KIND || kind === 'prc'){
      try{ switchTab('tasks'); window.wpickSetMode && window.wpickSetMode('prc'); prcState.tab = 'list'; prcState.q = String(id || ''); prcState.f = 'all'; await prcRender(); }catch(e){}
      return null;
    }
    if(kind === 'جریمه'){
      h3Open('kart', 'fine', 'جریمه‌ها');
      return null;
    }
    /* ابلاغ فعالیت عمومیِ مشخص: همان کارت فعلیِ فعالیت باز می‌شود، نه جدول قدیمی افراد */
    if(kind === 'general' && id && String(id) !== 'general'){
      try{ if(window.deckOpenAt && window.deckOpenAt('task', id)) return null; }catch(e){}
      kind = 'task';
    }
    // ابلاغ فعالیت عمومی بی‌شناسه → لیست فعالیت همان شخص
    if(kind === 'general'){
      const who = gotoWho || activeUserName();
      // فیلتر پیش از تعویض تب ست می‌شود، وگرنه switchTab خودش لیست همه را می‌آورد
      const inp = document.getElementById('taskWho');
      if(inp) inp.value = who || '';
      if(personCombos['comboTaskWho']) personCombos['comboTaskWho'].set(who || '');
      taskFocusWho = who || '';
      akReset(); tkWin('tasks');
      tasksLoaded = true;    // جلوی بارگذاری دوبارهٔ switchTab را می‌گیرد
      switchTab('tasks');
      tasksLoaded = false;
      await loadTasks();
      setTimeout(() => scrollToSection(document.getElementById('taskView')), 350);
      return;
    }
    if(!id) return;

    // فعالیت‌ها در تب «فعالیت» هستند، نه در بخش اداری
    const TASK_KINDS = ['task','tasks','activity','فعالیت'];
    /* سندِ دفتر فنی که از لیست فعالیت، کارت‌ها یا اعلان با نوع «فعالیت»
       آمده، در خودِ دفتر فنی و با کارت فعلی‌اش باز می‌شود، نه در لیست
       فعالیت با نمای قدیمی */
    const KIND_FA = {'صورت وضعیت':'statement','قرارداد':'contract','نامه':'letter','صورتجلسه':'minute','اسناد طراحی':'design'};
    if(KIND_FA[kind]) kind = KIND_FA[kind];
    if(TASK_KINDS.indexOf(String(kind)) !== -1){
      try{
        const sid = String(id);
        const tr = (tasksAll || []).find(t => t && t.__adm && (String(t.__admId || '') === sid || String(pick(t,T.id) || '') === sid));
        if(tr && tr.__admKind && tr.__admId){ kind = tr.__admKind; id = tr.__admId; }
        else{
          const h = (adminAll || []).find(x => String(pick(x.row,AD.id)) === sid);
          if(h) kind = h.kind;
          else{
            const dk = (typeof deckIndex !== 'undefined') ? deckIndex.get(sid) : null;
            if(dk && dk.kind && dk.kind !== 'task') kind = dk.kind;
            else{
              const A = (await fetchBundle(normDate(dateInput.value) || todayShamsi())).admin || {};
              const K = {statements:'statement', contracts:'contract', minutes:'minute', letters:'letter', designs:'design'};
              for(const k of Object.keys(K)){
                if((A[k] || []).some(r => String(pick(r,AD.id)) === sid)){ kind = K[k]; break; }
              }
            }
          }
        }
      }catch(e){}
    }
    /* هر جا که باشیم: خودِ کارت همان‌جا باز می‌شود؛ رفتن به صفحهٔ فهرست فقط اگر در کارت‌ها نبود */
    /* سند دفتر فنی کارت خودش را دارد. noDeck: 'cm' کارت را روی نظرها باز می‌کند، 'list' سطرش را در فهرست نشان می‌دهد */
    if(ckdIs(kind) && noDeck !== 'list'){
      if(!adminLoaded) await loadAdmin();
      if(!window.deckOpenAt(kind, id)) showDialog('warn', 'یافت نشد', 'این مورد دیگر در فهرست نیست.');
      else if(noDeck === 'cm') ckTab('cm');
      return null;
    }
    const skipDeck = !!noDeck && noDeck !== 'cm' || kind === 'transmittal';
    try{ if(!skipDeck && window.deckOpenAt && window.deckOpenAt(TASK_KINDS.indexOf(String(kind)) !== -1 ? 'task' : kind, id)){ if(noDeck === 'cm' && ckc && ckc.bg.isConnected && ckc.kind === CKC_KIND.tsk) ckTab('cm'); return null; } }catch(e){}
    if(TASK_KINDS.indexOf(String(kind)) !== -1){
      /* فیلتر شخص یا جست‌وجو ممکن است مورد را پنهان کرده باشد */
      try{
        const tw = document.getElementById('taskWho'); if(tw) tw.value = '';
        if(personCombos && personCombos['comboTaskWho']) personCombos['comboTaskWho'].set('');
        qTask = '';
        const si = document.querySelector('#taskSearch .sd-in'); if(si){ si.value = ''; const sx = si.closest('.sd2'); if(sx && sx.sdSync) sx.sdSync(); }
      }catch(e){}
      resetTaskFilters(); tkWin('tasks');
      switchTab('tasks');
      await loadTasks();
      /* کار تمام‌شده در زبانهٔ «تمام‌شده» است؛ ردیف پایین‌تر از صفحهٔ اول هم آورده می‌شود */
      { const r0 = taskById(id); AK.tab = r0 && akDone(r0) ? 'd' : ''; AK.n = 9999; akPaint(); }
      const el2 = await revealItem(id, '#panelTasks');
      if(el2) flashItem(el2);
      else showDialog('warn','پیدا نشد','این فعالیت در فهرست نیست؛ شاید حذف شده یا فیلتر فهرست آن را پنهان کرده است.');
      return el2;
    }

    /* سند از قبل بار شده: بی‌بارگذاری و رندر دوبارهٔ کل دفتر فنی، مستقیم به همان دسته و مورد */
    const had = adminLoaded && document.getElementById('admList-statement')
      && (adminAll || []).find(x => String(pick(x.row,AD.id)) === String(id));
    switchTab('admin');
    if(had){ try{ admSetCat(had.kind, true); admHomeSet(false); }catch(e){} }
    else{ await loadAdmin(); try{ admSetCat(KIND_LABEL[kind] ? kind : 'statement', true); admHomeSet(false); }catch(e){} }
    /* نامه: فهرست فقط یک جهت (ارسالی یا دریافتی) را نشان می‌دهد؛ جهت همان نامه انتخاب می‌شود */
    try{ const h0 = (adminAll || []).find(x => x.kind === 'letter' && String(pick(x.row,AD.id)) === String(id)); if(h0){ const d0 = ltrDirOf(h0.row); if(d0 && d0 !== admLtrDir){ admLtrDir = d0; try{ localStorage.setItem('siteLogM.ltrDir', d0); }catch(e){} applyAdminFilters(); try{ window.__admBarPaint && window.__admBarPaint(); }catch(e){} } } }catch(e){}
    /* رویژن قبلی و الحاقیه ردیف جدا ندارند؛ ردیف خود سند نشان داده می‌شود */
    try{ const h1 = (adminAll || []).find(x => String(pick(x.row,AD.id)) === String(id)); if(h1 && (h1.kind === 'statement' || h1.kind === 'contract')){ const G = dhGroup(h1.kind, h1.row); id = String(pick(h1.kind === 'statement' ? G[0] : G[G.length - 1], AD.id)); } }catch(e){}
    // اگر فیلتر یا جست‌وجویی مورد را پنهان کرده، اول پاکش کن
    let el = await revealItem(id, '#adminView');
    if(!el && (qAdmin || elVal('fAdmOwner') || elVal('fAdmParty') || elVal('fAdmNotify'))){
      try{
        qAdmin = '';
        const si = document.querySelector('#admSearch .sd-in'); if(si){ si.value = ''; const sx = si.closest('.sd2'); if(sx && sx.sdSync) sx.sdSync(); }
        ['fAdmOwner','fAdmParty','fAdmNotify'].forEach(k => { const f = document.getElementById(k); if(f) f.value = ''; });
        if(personCombos && personCombos['comboAdmResp']) personCombos['comboAdmResp'].set('');
        applyAdminFilters();
      }catch(e){}
      el = await revealItem(id, '#adminView');
    }
    if(el){
      flashItem(el);
      /* زیر سربرگ چسبان پنهان نماند (گوشی) */
      setTimeout(() => { try{ const r = el.getBoundingClientRect(); if(r.top < 80 || r.top > innerHeight - 80) window.scrollBy({top: r.top - 96, behavior: 'smooth'}); }catch(e){} }, 120);
    }
    else showDialog('warn','یافت نشد','این مورد دیگر در فهرست نیست.');
    return el;
  }

  // پنجرهٔ ارسال تلنگر
  let nudgeCtx = null;
  let nudgeExtra = new Set();
  function nudgePicksHtml(main){
    const me = activeUserName();
    return listNames()
      .filter(n => nameKey(n) !== nameKey(me) && nameKey(n) !== nameKey(main))
      .map(n => '<button type="button" class="nd-p' + (nudgeExtra.has(n) ? ' on' : '') + '" '
        + 'data-nd-pick="' + esc(n) + '">' + avatarHtml(n, '', true)
        + '<span>' + esc(n) + '</span></button>').join('');
  }
  /* متن‌های آمادهٔ تلنگر — فقط برای سطح ۱ و ۲. لحن‌ها از یادآوری
     ساده تا پیگیری جدی مرتب شده‌اند تا انتخاب درست راحت باشد. */
  const NUDGE_PRESETS = [
    'یادآوری: این مورد در انتظار اقدام شماست.',
    'موعد این مورد گذشته است؛ لطفاً وضعیتش را به‌روز کنید.',
    'چند روز است بی‌حرکت مانده؛ اگر مانعی هست اطلاع بدهید.',
    'پیگیری نشده است. لطفاً امروز رسیدگی کنید.',
    'بابت تأخیر در این مورد، علت را در نظرات بنویسید.',
    'وضعیت این مورد در سامانه ثبت نشده؛ لطفاً تکمیل کنید.',
    'در انتظار پاسخ شما هستیم تا کار به مرحلهٔ بعد برود.',
    'این مورد بحرانی شده است؛ نیاز به اقدام فوری دارد.',
    'لطفاً مدارک یا پیوست این مورد را تکمیل کنید.',
    'اگر این مورد تمام شده، وضعیتش را انجام‌شده کنید.'
  ];


  /* موضوع‌های آماده، برای همه: برچسب کوتاه ← متن کامل */
  const ND_QUICK = [
    ['پیگیری وضعیت', 'لطفاً وضعیت این مورد را به‌روز کنید.'],
    ['موعد گذشته', 'موعد این مورد گذشته است؛ لطفاً رسیدگی کنید.'],
    ['پاسخ لازم', 'در انتظار پاسخ شما هستیم تا کار به مرحلهٔ بعد برود.'],
    ['مدارک ناقص', 'مدارک یا پیوست این مورد را تکمیل کنید.'],
    ['مانع دارد؟', 'اگر مانعی هست، در نظرات همین مورد بنویسید.'],
    ['تمام شده؟', 'اگر این مورد تمام شده، وضعیتش را انجام‌شده کنید.']
  ];
  /* کتابخانهٔ متن‌های آماده، دسته‌بندی‌شده برای فهرست کشویی */
  const ND_LIB = [
    ['پیگیری و وضعیت', [
      'لطفاً وضعیت این مورد را به‌روز کنید.',
      'یادآوری: این مورد در انتظار اقدام شماست.',
      'آخرین وضعیت این مورد را در نظرات بنویسید.',
      'چند روز است بی‌حرکت مانده؛ لطفاً پیگیری کنید.',
      'لطفاً امروز رسیدگی و نتیجه را اعلام کنید.',
      'وضعیت این مورد در سامانه ثبت نشده؛ لطفاً تکمیل کنید.',
      'اگر این مورد تمام شده، وضعیتش را انجام‌شده کنید.'
    ]],
    ['موعد و زمان‌بندی', [
      'موعد این مورد گذشته است؛ لطفاً رسیدگی کنید.',
      'موعد این مورد نزدیک است؛ لطفاً برنامه‌ریزی کنید.',
      'لطفاً زمان دقیق اتمام این مورد را اعلام کنید.',
      'تأخیر این مورد روی کارهای بعدی اثر گذاشته است.',
      'بابت تأخیر، علت را در نظرات بنویسید.'
    ]],
    ['بررسی و تأیید', [
      'بررسی داخلی این مورد منتظر شماست.',
      'لطفاً نظر کارشناسی خود را ثبت کنید.',
      'در انتظار تأیید شما هستیم تا کار به مرحلهٔ بعد برود.',
      'مبالغ و مقادیر این صورت‌وضعیت را کنترل کنید.',
      'اصلاحات خواسته‌شده را اعمال و دوباره ارسال کنید.',
      'لطفاً امضا و ابلاغ این مورد را نهایی کنید.'
    ]],
    ['مدارک و پیوست', [
      'مدارک یا پیوست این مورد را تکمیل کنید.',
      'نسخهٔ امضاشده را بارگذاری کنید.',
      'نقشه یا مدرک مرجع این مورد پیوست نشده است.',
      'صورتجلسه یا مستندات تحویل را ضمیمه کنید.'
    ]],
    ['پیمانکار و کارفرما', [
      'لطفاً با پیمانکار هماهنگ و نتیجه را اعلام کنید.',
      'پاسخ کارفرما را پیگیری کنید.',
      'نامهٔ لازم را برای طرف قرارداد ارسال کنید.',
      'پیمانکار منتظر پاسخ ماست؛ لطفاً اقدام کنید.'
    ]],
    ['موانع و هشدار', [
      'اگر مانعی هست، در نظرات همین مورد بنویسید.',
      'این مورد بحرانی شده است؛ نیاز به اقدام فوری دارد.',
      'لطفاً برای رفع مانع این مورد جلسه هماهنگ کنید.',
      'مدیریت پروژه پیگیر این مورد است.'
    ]]
  ];
  /* فوریت و مهلت در خود متن ذخیره می‌شود: «⟦فوری⟧ متن — مهلت پاسخ: فردا» */
  function ndParse(msg){
    let t = String(msg || ''), urg = '', dl = '';
    const m = t.match(/^⟦(مهم|فوری)⟧\s*/); if(m){ urg = m[1]; t = t.slice(m[0].length); }
    const d = t.match(/\s*—\s*مهلت پاسخ:\s*(.+)$/); if(d){ dl = d[1]; t = t.slice(0, d.index); }
    return {urg, dl, text: t};
  }
  /* پیامِ خودکارِ ابلاغ (فعالیت عمومی یا اجرایی) تلنگر نیست */
  function isAnnounceRow(r){ return /^فعالیت (عمومی|اجرایی) از سوی .* به شما ابلاغ شد/.test(String(pick(r,N.msg) || '')); }
  window.isAnnounceRow = isAnnounceRow;
  function openNudge(to, kind, itemId, title){
    /* مورد بی‌مسئول: تلنگر همچنان هست؛ گیرنده از فهرست انتخاب می‌شود */
    const pickTo = !to; to = to || '';
    nudgeCtx = {to, kind, itemId, title, urg:'', dl:''};
    nudgeExtra = new Set();
    document.getElementById('nudgeTitle').textContent = to || 'گیرنده را انتخاب کنید';
    document.getElementById('nudgeTo').textContent = title || '';
    document.getElementById('nudgeMsg').value = '';
    const av = document.getElementById('nudgeAva'); if(av) av.innerHTML = avatarHtml(to, '', true);
    const qk = document.getElementById('nudgeQuick');
    if(qk) qk.innerHTML = '<option value="">یک متن آماده انتخاب کنید…</option>'
      + ND_LIB.map(([g, list], gi) => '<optgroup label="' + esc(g) + '">'
          + list.map((t, ti) => '<option value="' + gi + '.' + ti + '">' + esc(t) + '</option>').join('') + '</optgroup>').join('');
    document.querySelectorAll('#nudgeUrg button, #nudgeDl button').forEach(b => b.classList.toggle('on', !b.dataset.urg && !b.dataset.dl));
    /* تلنگرهای قبلیِ همین مورد، تا تکراری فرستاده نشود */
    const hs = document.getElementById('nudgeHist');
    if(hs){
      const rows = itemId ? ((nudgeCache && nudgeCache.rows) || []).filter(r => String(pick(r,N.itemId) || '') === String(itemId)
        && pick(r,N.kind) !== COMMENT_KIND && pick(r,N.kind) !== MSG_KIND && !isMentionRow(r) && !isReactRow(r) && !isTbRow(r) && !isRemindRow(r) && !isAnnounceRow(r))
        .sort((x, y) => String(pick(y,N.time)).localeCompare(String(pick(x,N.time)))).slice(0, 3) : [];
      hs.innerHTML = rows.length ? '<span class="nd2-lb">تلنگرهای قبلی این مورد</span>' + rows.map(r => {
          const p = ndParse(pick(r,N.msg));
          return '<div class="nd2-h' + (p.urg === 'فوری' ? ' f' : '') + '">' + avatarHtml(pick(r,N.from), 'xs', true)
            + '<span><b>' + esc(String(pick(r,N.from) || '').replace(/^(آقای|خانم|مهندس)\s+/, '')) + ' ← ' + esc(String(pick(r,N.to) || '').replace(/^(آقای|خانم|مهندس)\s+/, '')) + '</b>' + esc(p.text) + '</span>'
            + '<i>' + esc(stampFa(pick(r,N.time)) || '') + '</i></div>';
        }).join('') : '';
    }
    const pk = document.getElementById('nudgePicks');
    if(pk){ pk.hidden = !pickTo; pk.innerHTML = nudgePicksHtml(to); }
    const mb = document.getElementById('nudgeMoreBtn');
    if(mb) mb.classList.remove('on');
    const pm = document.getElementById('profileModal');
    if(pm && !pm.hidden) pm.hidden = true;
    const nm = document.getElementById('nudgeModal');
    nm.style.zIndex = '95';
    nm.hidden = false;
  }
  (function(){
    const bg = document.getElementById('nudgeModal');
    document.getElementById('nudgeX').addEventListener('click', () => { bg.hidden = true; });

    /* انتخاب متن آماده آن را به پیام اضافه می‌کند، جایش را نمی‌گیرد —
       تا بشود چند مورد را پشت هم گذاشت یا چیزی به آن افزود. */
    bg.addEventListener('change', e => {
      const q2 = e.target.closest('#nudgeQuick');
      if(q2){
        if(!q2.value) return;
        const [gi, ti] = q2.value.split('.').map(Number);
        const t = (ND_LIB[gi] || [,[]])[1][ti];
        const box = document.getElementById('nudgeMsg');
        if(t && box && box.value.indexOf(t) === -1){
          const cur = box.value.trim();
          box.value = cur ? cur + ' ' + t : t;
          box.dispatchEvent(new Event('input', {bubbles:true}));
        }
        q2.value = '';
        return;
      }
      const sel = e.target.closest('#nudgePreset');
      if(!sel || sel.value === '') return;
      const t = NUDGE_PRESETS[+sel.value];
      const box = document.getElementById('nudgeMsg');
      if(t && box){
        const cur = box.value.trim();
        box.value = cur ? (cur + ' ' + t) : t;
        box.focus();
      }
      sel.value = '';
    });
    bg.addEventListener('click', e => { if(e.target === bg) bg.hidden = true; });
    bg.addEventListener('click', e => {
      const u = e.target.closest('#nudgeUrg [data-urg]');
      if(u && nudgeCtx){ nudgeCtx.urg = u.dataset.urg; bg.querySelectorAll('#nudgeUrg button').forEach(b => b.classList.toggle('on', b === u));
        const sb = document.getElementById('nudgeSend'); if(sb) sb.classList.toggle('f', u.dataset.urg === 'فوری'); return; }
      const d = e.target.closest('#nudgeDl [data-dl]');
      if(d && nudgeCtx){ nudgeCtx.dl = d.dataset.dl; bg.querySelectorAll('#nudgeDl button').forEach(b => b.classList.toggle('on', b === d)); return; }
      const q = e.target.closest('[data-ndq]');
      if(q){ const t = ND_QUICK[+q.dataset.ndq][1]; const box = document.getElementById('nudgeMsg');
        if(box){ box.value = box.value.indexOf(t) !== -1 ? box.value : (box.value.trim() ? box.value.trim() + ' ' + t : t); }
        q.classList.add('on'); }
    });
    document.getElementById('nudgeSend').addEventListener('click', async e => {
      const btn = e.currentTarget;          // بعد از await مقدارش خالی می‌شود
      if(!nudgeCtx) return;
      let msg = document.getElementById('nudgeMsg').value.trim();
      if(!msg){ showDialog('warn','پیام خالی است','یک موضوع انتخاب کنید یا پیام کوتاهی بنویسید.'); return; }
      msg = (nudgeCtx.urg ? '⟦' + nudgeCtx.urg + '⟧ ' : '') + msg + (nudgeCtx.dl ? ' — مهلت پاسخ: ' + nudgeCtx.dl : '');
      btn.disabled = true;
      if(!nudgeCtx.to){ const f = Array.from(nudgeExtra)[0]; if(!f){ btn.disabled = false; showDialog('warn','گیرنده انتخاب نشده','از فهرست، دست‌کم یک نفر را انتخاب کنید.'); return; } nudgeCtx.to = f; nudgeExtra.delete(f); }
      const targets = [nudgeCtx.to].concat(Array.from(nudgeExtra).filter(n => nameKey(n) !== nameKey(nudgeCtx.to)));
      let done = 0;
      for(const who of targets){
        const ok = await nudgeTo(who, nudgeCtx.kind, nudgeCtx.title, msg, nudgeCtx.itemId, {date: normDate(dateInput.value) || todayShamsi()});
        if(ok) done++;
      }
      btn.disabled = false;
      bg.hidden = true;
      if(done) showDialog('ok','تلنگر فرستاده شد',
        done === 1 ? ('پیام شما برای ' + nudgeCtx.to + ' ثبت شد.')
                   : ('پیام شما برای ' + toFa(done) + ' نفر ثبت شد.'));
      else showDialog('err','ارسال نشد', lastServerError || 'دوباره تلاش کنید.');
      lastServerError = '';
      if(typeof refreshBadges === 'function') refreshBadges(true);
    });
    // انتخاب گیرندگان بیشتر
    document.getElementById('nudgeMoreBtn').addEventListener('click', e => {
      const pk = document.getElementById('nudgePicks');
      pk.hidden = !pk.hidden;
      e.currentTarget.classList.toggle('on', !pk.hidden);
    });
    bg.addEventListener('click', e => {
      const b2 = e.target.closest('[data-nd-pick]');
      if(!b2) return;
      const n = b2.dataset.ndPick;
      if(nudgeExtra.has(n)) nudgeExtra.delete(n); else nudgeExtra.add(n);
      b2.classList.toggle('on', nudgeExtra.has(n));
      const sb = document.getElementById('nudgeSend');
      if(sb) sb.textContent = nudgeExtra.size ? 'ارسال تلنگر به ' + toFa(nudgeExtra.size + 1) + ' نفر' : 'ارسال تلنگر';
    });
  })();


