  /* ====== شروع ====== */
  dateInput.value = yesterdayShamsi();
  addCrew(); addIssue(); addMachine();
  restore();   // پیش‌نویس بی‌صدا برمی‌گردد
  /* شروع سریع: اگر دسترسی‌ها از دفعهٔ قبل در دستگاه مانده (یا کاربر ادمین
     است)، زبانه‌ها همین حالا چیده می‌شوند و صفحهٔ «ثبت گزارش» بی‌انتظار
     دیده می‌شود؛ نسخهٔ تازه که از سرور رسید، دوباره اعمال می‌شود. */
  try{
    const pc = JSON.parse(localStorage.getItem(PERM_CACHE_KEY) || 'null');
    const me0 = activeUserName();
    if(me0 && (pc || isAdminUser())){
      if(pc){ const L = {__acc: 1}; L[PERM_KIND] = pc.p || []; L[PERM_ROLE_KIND] = pc.r || []; L[PERM_USER_KIND] = pc.u || []; L[ACC_K_ROLE] = pc.ar || []; L[ACC_K_POS] = pc.ap || []; L[ACC_K_USR] = pc.au || []; L[ACC_K_SEC] = pc.as || []; permLoad(L); }
      syncTabs(); syncKindCaps(); syncWriteCaps();
    }
  }catch(e){}
  setTimeout(() => document.documentElement.classList.remove('tabs-pending'), 3500);
  viewDate.value = todayShamsi();
  ['input', 'change'].forEach(ev => viewDate.addEventListener(ev, () => { viewDate.__user = Date.now(); }));
  /* برنامه از دیروز باز مانده؟ با برگشتن به صفحه، روز تازه و دادهٔ تازه */
  { let day0 = todayShamsi();
    document.addEventListener('visibilitychange', () => { if(document.hidden) return; const d = todayShamsi(); if(d === day0) return; day0 = d;
      try{ clearNetCache(); }catch(e){} if(!viewDate.__user) viewDate.value = d; }); }

  // ورود کاربر: نام ثبت‌شده اعمال می‌شود، وگرنه پنجرهٔ انتخاب باز می‌شود
  applyUser(currentUser, true);
  if(!currentUser) setTimeout(openUserModal, 300);
  if(SHEET_URL){ const a = document.getElementById('sheetLink'); a.href = SHEET_URL; a.style.display = 'inline-flex'; }

  dateInput.addEventListener('blur', () => {
    const n = normDate(dateInput.value);
    if(n){ dateInput.value = n; dateInput.classList.remove('invalid'); dateNote.classList.remove('show'); }
    else if(dateInput.value.trim()){ dateInput.classList.add('invalid'); dateNote.classList.add('show'); }
    refreshDateLong();
  });
  dateInput.addEventListener('input', refreshDateLong);
  viewDate.addEventListener('input', refreshDateLong);
  viewDate.addEventListener('change', refreshDateLong);
  refreshDateLong();
  setTimeout(() => { try{ scheduleDupCheck(); }catch(e){} }, 1500);



  /* ================= بهبودهای سراسری تجربهٔ کاربری ================= */
  (function(){
    // تلاش دوباره
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-retry]');
      if(!b) return;
      b.disabled = true; b.textContent = 'در حال تلاش…';
      if(b.dataset.retry === 'tasks'){ tasksLoaded = false; loadTasks(); }
      else if(b.dataset.retry === 'reports'){ loadReports(); }
    });

    // نوار وضعیت اینترنت
    const net = document.createElement('div');
    net.className = 'net-bar';
    net.setAttribute('role', 'status');
    net.hidden = true;
    document.body.appendChild(net);
    let netT = null;
    const showNet = (on) => {
      clearTimeout(netT);
      net.classList.toggle('ok', on);
      net.textContent = on ? 'اتصال برقرار شد' : 'اینترنت قطع است — تغییرات فرم در همین گوشی نگه داشته می‌شود';
      net.hidden = false;
      if(on) netT = setTimeout(() => { net.hidden = true; }, 2500);
    };
    window.addEventListener('offline', () => showNet(false));
    window.addEventListener('online',  () => showNet(true));
    if(!navigator.onLine) showNet(false);

    // کادرهای متنی چندخطی با متن بزرگ می‌شوند
    const grow = ta => {
      if(!ta || ta.tagName !== 'TEXTAREA' || ta.classList.contains('no-grow')) return;
      const max = ta.classList.contains('cm-input') ? 120 : 320;
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight + 3, max) + 'px';
      ta.style.overflowY = ta.scrollHeight > max ? 'auto' : 'hidden';
    };
    document.addEventListener('input', e => grow(e.target));
    document.addEventListener('focusin', e => { if(e.target.tagName === 'TEXTAREA' && e.target.value) grow(e.target); });

    // هر برگه جای اسکرول خودش را به خاطر می‌آورد
    const tabScroll = {};
    let curTab = null;
    Object.keys(TABS).forEach(k => {
      const b = document.getElementById(TABS[k].btn);
      if(b && b.getAttribute('aria-selected') === 'true') curTab = k;
    });
    const _switch = switchTab;
    switchTab = function(name){
      if(curTab) tabScroll[curTab] = window.scrollY;
      const same = (curTab === name);
      _switch.apply(this, arguments);
      curTab = name;
      if(!same) window.scrollTo({top: tabScroll[name] || 0, behavior: 'instant'});
    };
  })();

  /* در برگهٔ فعالیت، «·» کنار ارقام فارسی شبیه «۰» دیده می‌شد
     (مثلاً «۳ فعالیت · ۰ انجام‌شده»). با ویرگول فارسی جایگزین می‌شود. */
  (function(){
    const roots = ['panelTasks','panelAdmin','panelView'].map(id => document.getElementById(id)).filter(Boolean);
    if(!roots.length || !window.MutationObserver) return;
    roots.forEach(root => {
    const fix = () => {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: n => (n.nodeValue.indexOf(' · ') !== -1
          && !(n.parentElement && n.parentElement.closest('input,textarea,[contenteditable]')))
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
      });
      const list = [];
      while(w.nextNode()) list.push(w.currentNode);
      list.forEach(n => { n.nodeValue = n.nodeValue.split(' · ').join('، '); });
    };
    let t = null;
    new MutationObserver(() => { clearTimeout(t); t = setTimeout(fix, 30); })
      .observe(root, {childList:true, subtree:true, characterData:true});
    fix();
    });
  })();

