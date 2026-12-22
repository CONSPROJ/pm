  /* ====== حفظ حالت بخش اداری هنگام بارگذاری دوباره ======
     هر کاری در این بخش، فهرست را از نو می‌کشد. نتیجه‌اش این بود که
     همهٔ پنجره‌های باز بسته می‌شدند و صفحه به بالا می‌پرید — و پیدا
     کردن دوبارهٔ همان مورد سخت می‌شد. اینجا پیش از رندر عکسی از
     پنجره‌های باز و محل اسکرول گرفته و بعدش برگردانده می‌شود.
     تطبیق با شناسه انجام می‌شود، نه ترتیب، تا اگر فهرست عوض شد هم
     پنجرهٔ درست باز شود. */
  const ADM_OPEN_SEL = '#adminView .rv[data-id], #adminView .tcal, #adminView .nf';

  function admKeyOf(el){
    return el.id || el.dataset.id || el.dataset.newKind || '';
  }

  function admSnapshot(){
    const out = {open:[], top: window.scrollY};
    document.querySelectorAll(ADM_OPEN_SEL).forEach(el => {
      if(el.classList.contains('open')){
        const k = admKeyOf(el);
        if(k) out.open.push(k);
      }
    });
    return out;
  }

  function admRestore(snap){
    if(!snap) return;
    const set = new Set(snap.open);
    document.querySelectorAll(ADM_OPEN_SEL).forEach(el => {
      const k = admKeyOf(el);
      if(!k || !set.has(k)) return;
      el.classList.add('open');
      const ar = el.querySelector(':scope > button .tt-arrow, :scope > button .tg-ar, '
        + ':scope > button .nf-ar');
      if(ar) ar.textContent = '▴';
    });
    if(snap.top) window.scrollTo(0, snap.top);
  }


  /* ====== حفظ جای کاربر بعد از هر ثبت ======
     هر ثبتی در دفتر فنی یا لیست فعالیت، فهرست را از داده‌های تازه از نو
     می‌سازد. اینجا پیش از بارگذاری:
       ۱) وضعیت باز/بسته‌ی همهٔ پنجره‌ها، کارت‌ها و گروه‌ها با کلیدی پایدار
          (شناسه، یا عنوانِ بدون عدد، یا ترتیب) برداشته می‌شود؛
       ۲) آخرین موردی که کاربر لمس کرده (یا بالاترین مورد دیده‌شده) با
          فاصله‌اش از بالای صفحه نگه داشته می‌شود؛
     و بعد از ساخت دوباره، همه برمی‌گردد و همان مورد دقیقاً سر جای قبلی‌اش
     می‌نشیند و لحظه‌ای برجسته می‌شود. */
  const KP_TOGGLE = '.tcal, .foldable, .subsec, .adm-grp, .adm-sec, .nf, .tk-cat, .rv[data-id], [data-afr], .tfr-item';
  const KP_ARROWS = ':scope > button .tt-arrow, :scope > button .tg-ar, :scope > button .nf-ar, '
    + ':scope > button .eng-ar, :scope > button .ss-ar, :scope > .eng-head .eng-ar, :scope > .subsec-head .ss-ar';
  const KP_VOLATILE = /^(open|on|flash|kp-.+|hot|warm|late|done|has-alert|st-.+|cat-in|open-cat|show|busy|fold-anim)$/;
  const KP_ITEM = '[data-id], [data-task-id]';
  const kpIdOf = el => (el && el.dataset) ? (el.dataset.id || el.dataset.taskId || '') : '';
  let kpLastEl = null, kpLastAt = 0, kpCancelAt = 0;
  document.addEventListener('pointerdown', e => {
    const it = e.target.closest && e.target.closest('#adminView [data-id], #adminView [data-task-id], #panelTasks [data-id], #panelTasks [data-task-id]');
    if(it){ kpLastEl = it; kpLastAt = Date.now(); }
  }, true);

  function kpSig(el){
    return el.tagName + '.' + Array.from(el.classList).filter(c => !KP_VOLATILE.test(c)).sort().join('.');
  }
  function kpLabel(el){
    /* بی querySelector با :scope (در فهرست‌های بزرگ کند بود): فقط فرزندان مستقیم */
    let h = null; for(const c of el.children){ if(c.tagName === 'BUTTON' || c.classList.contains('eng-head') || c.classList.contains('subsec-head') || c.classList.contains('tcal-toggle')){ h = c; break; } }
    return h ? String(h.textContent || '').replace(/[0-9۰-۹٫,،\s▴▾]+/g, '').slice(0, 40) : '';
  }
  /* در هر دور ذخیره/بازگردانی، کلید هر عنصر و جایگاهش میان هم‌شکل‌ها یک بار حساب می‌شود */
  let kpMemo = null, kpSibMemo = null;
  function kpSibIdx(cur, sig){
    const par = cur.parentElement; if(!par) return 0;
    if(!kpSibMemo) return Array.from(par.children).filter(x => kpSig(x) === sig).indexOf(cur);
    let m = kpSibMemo.get(par);
    if(!m){ m = new Map(); const cnt = {}; for(const x of par.children){ const g = kpSig(x); cnt[g] = (cnt[g] || 0); m.set(x, cnt[g]); cnt[g]++; } kpSibMemo.set(par, m); }
    const v = m.get(cur); return v == null ? -1 : v;
  }
  function kpPass(fn){ kpMemo = new Map(); kpSibMemo = new Map(); try{ return fn(); } finally { kpMemo = null; kpSibMemo = null; } }
  function kpOwn(el){
    if(el.id) return '#' + el.id;
    const d = el.dataset || {};
    const v = d.id || d.taskId || d.afr || d.afrbody || d.admcat || d.who || d.person || d.k || d.key || d.grp || d.sec || d.newKind;
    if(v) return kpSig(el) + '=' + v;
    const lb = kpLabel(el);
    if(lb) return kpSig(el) + '~' + lb;
    return '';
  }
  function kpPart(cur){
    if(kpMemo && kpMemo.has(cur)) return kpMemo.get(cur);
    let k = kpOwn(cur);
    if(!k){ const sig = kpSig(cur); k = sig + ':' + kpSibIdx(cur, sig); }
    if(kpMemo) kpMemo.set(cur, k);
    return k;
  }
  function kpKey(el, root){
    const parts = [];
    let cur = el;
    while(cur && cur !== root){
      const k = kpPart(cur);
      parts.unshift(k);
      if(k[0] === '#') break;
      cur = cur.parentElement;
    }
    return parts.join('>');
  }
  const kpVisible = el => !!(el && el.isConnected && el.offsetParent !== null && el.getClientRects().length);

  function kpSnap(rootSel){ return kpPass(() => kpSnap0(rootSel)); }
  function kpSnap0(rootSel){
    const root = document.querySelector(rootSel);
    if(!root || root.closest('[hidden]') || !root.querySelector(KP_ITEM + ', .open')) return null;
    const state = new Map();
    root.querySelectorAll(KP_TOGGLE).forEach(el => state.set(kpKey(el, root), el.classList.contains('open')));
    root.querySelectorAll('.open').forEach(el => state.set(kpKey(el, root), true));
    // نقطهٔ اتکا: موردی که همین حالا لمس شده، وگرنه بالاترین مورد دیده‌شده
    let a = (kpVisible(kpLastEl) && root.contains(kpLastEl) && Date.now() - kpLastAt < 10 * 60 * 1000) ? kpLastEl : null;
    const touched = !!a;
    if(!a){
      a = Array.from(root.querySelectorAll(KP_ITEM)).find(el => {
        if(!kpVisible(el)) return false;
        const r = el.getBoundingClientRect();
        return r.bottom > 70 && r.top < innerHeight;
      }) || null;
    }
    return {at: Date.now(), state, touched, y: window.scrollY,
      aId: kpIdOf(a), aSig: a ? kpSig(a) : '',
      aTop: a ? a.getBoundingClientRect().top : 0};
  }
  function kpApplyState(rootSel, snap){ return kpPass(() => kpApplyState0(rootSel, snap)); }
  function kpApplyState0(rootSel, snap){
    const root = document.querySelector(rootSel);
    if(!root || !snap) return;
    root.querySelectorAll(KP_TOGGLE + ', .open').forEach(el => {
      const want = snap.state.get(kpKey(el, root));
      if(want == null || el.classList.contains('open') === want) return;
      // سطر فهرستی و کارت فعالیت، محتوای بازشان را خودشان می‌سازند
      if(el.dataset.afr != null){ try{ if(want) wrkOpenFastRow(el, true); else wrkOpenFastRow(el); }catch(e){} return; }
      if(el.dataset.afrbody != null) return;
      if(el.classList.contains('tfr-item')){ try{ tfrToggle(el, want); }catch(e){} return; }
      el.classList.toggle('open', want);
      el.querySelectorAll(KP_ARROWS).forEach(ar => { ar.textContent = want ? '▴' : '▾'; });
    });
  }
  function kpFind(rootSel, snap){
    const root = document.querySelector(rootSel);
    if(!root || !snap || !snap.aId) return null;
    const all = Array.from(root.querySelectorAll(KP_ITEM)).filter(el => kpIdOf(el) === snap.aId && kpVisible(el));
    return all.find(el => kpSig(el) === snap.aSig) || all[0] || null;
  }
  function kpAnchor(rootSel, snap){
    if(!snap || kpCancelAt > snap.at) return;       // «رفتن به مورد» خودش جای صفحه را تعیین می‌کند
    const el = kpFind(rootSel, snap);
    if(!el){
      if(Math.abs(window.scrollY - snap.y) > 2) window.scrollTo(0, snap.y);
      return;
    }
    const d = el.getBoundingClientRect().top - snap.aTop;
    if(Math.abs(d) > 2) window.scrollBy(0, d);
  }
  function keepPlace(rootSel, fn){
    return async function(){
      const snap = kpSnap(rootSel);
      const root = document.querySelector(rootSel);
      if(snap && root) root.classList.add('kp-busy');
      let r;
      try{ r = await fn.apply(this, arguments); }
      finally{ if(root) root.classList.remove('kp-busy'); }
      if(snap){
        kpApplyState(rootSel, snap);
        kpAnchor(rootSel, snap);
        // بعضی بخش‌ها با کمی تأخیر کشیده می‌شوند؛ دوباره هم بررسی می‌شود
        /* دورهای بعدی فقط اگر صفحه واقعاً عوض شده باشد (وگرنه کار تکراری و جابه‌جایی بی‌دلیل) */
        const all0 = root ? root.getElementsByTagName('*') : null; let n0 = all0 ? all0.length : 0;
        [60, 220, 520].forEach(ms => setTimeout(() => {
          if(kpCancelAt > snap.at) return;
          if(all0 && all0.length === n0) return;
          n0 = all0 ? all0.length : 0;
          kpApplyState(rootSel, snap); kpAnchor(rootSel, snap);
        }, ms));
        if(snap.touched) setTimeout(() => {
          const el = kpFind(rootSel, snap);
          if(el && kpCancelAt <= snap.at){ el.classList.add('kp-flash'); setTimeout(() => el.classList.remove('kp-flash'), 1600); }
        }, 80);
      }
      return r;
    };
  }

  async function loadAdmin(){
    const snap = admSnapshot();
    const btn = document.getElementById('loadAdmin');
    if(btn) btn.disabled = true;
    if(!document.getElementById('admList-statement')) renderAdminSkeleton();
    ADM_ORDER.forEach(k => {
      const el = document.getElementById('admList-' + k);
      // فهرستی که محتوا دارد پاک نمی‌شود تا صفحه نپرد؛ فقط بار اول پیام می‌آید
      /* سطرهای فهرست سریع data-id ندارند؛ بار دوم به بعد (adminLoaded) هیچ فهرستی خالی نمی‌شود — پیش‌تر هر بار برگشتن به اسناد کل صفحه پیام «در حال دریافت» می‌شد و دوباره ساخته می‌شد (پرش) */
      if(el && !adminLoaded && !el.querySelector('[data-id], .afr, .adm-fast, .adm-grp, .adm-list-grid'))
        el.innerHTML = '<div class="empty" style="margin:10px 0 14px;">در حال دریافت موارد ثبت‌شده...</div>';
    });
    try{
      const a = (await fetchBundle(normDate(dateInput.value) || todayShamsi())).admin;
      await mergeReviewCols(a, true);
      adminAll = []
        .concat(a.statements.map(r => ({kind:'statement', row:r})))
        .concat(a.contracts.map(r => ({kind:'contract', row:r})))
        .concat(a.minutes.map(r => ({kind:'minute', row:r})))
        .concat(a.letters.map(r => ({kind:'letter', row:r})))
        .concat((a.designs || []).map(r => ({kind:'design', row:r}))).filter(docRowOk);
      adminAll.forEach(x => { const id = pick(x.row,AD.id); if(id) rowMap.setK(x.kind, id, x.row); });
      /* رشتهٔ قدیمی «تأسیسات برقی» در حافظه «تأسیسات الکتریکال» خوانده می‌شود */
      try{ adminAll.forEach(x => { if(x.kind !== 'design') return; const v = String(pick(x.row,AD.dDisc) || ''); if(/برق/.test(v)) setCell(x.row, AD.dDisc[0], window.elecNorm(v)); }); }catch(e){}
      // حالت پنجره‌ها و محل اسکرول بعد از رندر برمی‌گردد
      setTimeout(() => { try{ admRestore(snap); }catch(e){} }, 0);
      adminLoaded = true;
      adminFilters.refresh();
      applyAdminFilters();
    }catch(e){
      ADM_ORDER.forEach(k => {
        const el = document.getElementById('admList-' + k);
        if(el) el.innerHTML = '<div class="empty" style="margin:10px 0 14px;">دریافت اطلاعات انجام نشد.</div>';
      });
    }finally{ if(btn) btn.disabled = false; }
  }
  (function(){
    const d = wrapFilterDrawer('admTabFilters', 'admTabDrawer', 'فیلتر');
    makeSearchDrawer(d, 'admSearch', 'عنوان، طرف مقابل، شماره، مسئول…',
      q => { qAdmin = q; applyAdminFilters(); });
  })();
  buildPersonCombo('comboAdmOwner', 'admOwner', () => loadAdmin());
  buildPersonCombo('comboAdmResp', 'fAdmOwner', () => applyAdminFilters());
  const loadAdminBtn = document.getElementById('loadAdmin');
  if(loadAdminBtn) loadAdminBtn.addEventListener('click', loadAdmin);
  /* اسکلت دفتر فنی (فرم‌ها) در زمان بیکاری ساخته می‌شود تا بارگذاری خانه را نگه ندارد؛
     هر جا زودتر لازم شود (بارگذاری دفتر فنی) همان‌جا ساخته می‌شود */
  window.admSkelEnsure = () => { if(!document.getElementById('admList-statement')) renderAdminSkeleton(); };
  (window.requestIdleCallback || (f => setTimeout(f, 600)))(() => { try{ admSkelEnsure(); }catch(e){} }, {timeout: 1800});
  // کارت‌های فعالیت عمومی: وضعیت، ویرایش، حذف
  document.getElementById('adminView').addEventListener('click', async e => {
    const pk = e.target.closest('[data-chpick]');
    if(pk){
      const id = pk.dataset.chpick;
      const opt = (cls, lbl) =>
        '<button type="button" class="stat-chip pick ' + stCls(cls) + '" '
        + 'data-chset="' + esc(id) + '" data-st="' + cls + '">'
        + '<i class="dt"></i><b>' + lbl + '</b></button>';
      pk.parentElement.innerHTML =
        opt('done','انجام شده') + opt('doing','در حال اجرا') + opt('todo','انجام نشده');
      return;
    }
    const setb = e.target.closest('[data-chset]');
    if(setb){
      const w = setb.dataset.st;
      try{
        await supaFetch('tasks?id=eq.' + encodeURIComponent(setb.dataset.chset), {
          method:'PATCH',
          body:{done: w === 'done', doing: w === 'doing', not_done: w === 'todo'}
        });
        clearNetCache(); tasksLoaded = false; loadChoreList();
      }catch(err){ showDialog('err','ثبت نشد', friendlyErr(err)); }
      return;
    }
    const dl = e.target.closest('[data-chdel]');
    if(dl){
      if(!await askConfirm('حذف فعالیت','این فعالیت عمومی حذف شود؟','حذف کن')) return;
      try{
        await supaFetch('tasks?id=eq.' + encodeURIComponent(dl.dataset.chdel), {method:'DELETE'});
        clearNetCache(); tasksLoaded = false; loadChoreList();
        showDialog('ok','حذف شد','فعالیت حذف شد.');
      }catch(err){ showDialog('err','حذف نشد', friendlyErr(err)); }
      return;
    }
    const ed = e.target.closest('[data-chedit]');
    if(ed){
      const card = ed.closest('[data-chore]');
      const cur = card ? card.querySelector('.adm-title').textContent : '';
      const nv = prompt('عنوان تازه:', cur);
      if(nv == null || !nv.trim()) return;
      try{
        await supaFetch('tasks?id=eq.' + encodeURIComponent(ed.dataset.chedit),
          {method:'PATCH', body:{title: nv.trim()}});
        clearNetCache(); tasksLoaded = false; loadChoreList();
      }catch(err){ showDialog('err','ثبت نشد', friendlyErr(err)); }
      return;
    }
  });

  /* ====== نمای پیش‌فرض ادمین (بخش دوم) ======
     ادمین نمای فعلی‌اش (نوع نما، ترتیب، گروه‌بندی در اسناد، فعالیت‌ها و برنامهٔ
     اجرا) را برای همه ذخیره می‌کند: یک ردیف کوچک در lists. هر دستگاه یک بار
     اعمالش می‌کند؛ بعد از آن هر کس می‌تواند برای خودش عوض کند. */
  function vdSnap(){
    const v = {};
    const put = (k, x) => { if(x != null && x !== '') v[k] = String(x); };
    const ls = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } };
    try{ put('admView', admView); }catch(e){}
    try{ put('admSort', admSort); }catch(e){}
    try{ put('admGroupMode', admGroupMode); }catch(e){}
    try{ Object.keys(ADM_GRP_OPTS).forEach(k => put('admGrp.' + k, admGrpOf(k))); }catch(e){}
    try{ put('siteLogM.dsGrpP', dsGrpPerson ? '1' : '0'); }catch(e){}
    try{ put('siteLogM.ltrDir', admLtrDir); }catch(e){}
    try{ put('taskView', taskView); }catch(e){}
    try{ put('taskGroup', taskGroup); }catch(e){}
    try{ put('gtPrefs2', JSON.stringify({src: gt.src, zoom: gt.zoom, grp: gt.grp, view: gt.view})); }catch(e){ put('gtPrefs2', ls('gtPrefs2')); }
    put('tkWin', ls('tkWin')); put('trView', ls('trView'));
    return v;
  }
  /* بعد از نوشتن در حافظه، همین حالا هم روی صفحه */
  function vdLive(v){
    const has = k => Object.prototype.hasOwnProperty.call(v, k);
    try{ if(has('admView')) admView = v.admView; }catch(e){}
    try{ if(has('admSort')){ admSort = v.admSort; ADM_SORT_K = {}; try{ localStorage.setItem(pjLs('admSort3'), '{}'); }catch(e2){} ['statement','contract','letter','minute','design'].forEach(k => { ADM_SORT_K[k] = v.admSort; }); } }catch(e){}
    try{ if(has('admGroupMode')) admGroupMode = v.admGroupMode; }catch(e){}
    try{ if(has('siteLogM.dsGrpP')) dsGrpPerson = v['siteLogM.dsGrpP'] === '1'; }catch(e){}
    try{ if(has('siteLogM.ltrDir') && /^(ارسالی|دریافتی)$/.test(v['siteLogM.ltrDir'])) admLtrDir = v['siteLogM.ltrDir']; }catch(e){}
    try{ if(has('taskView')) taskView = v.taskView; }catch(e){}
    try{ if(has('taskGroup')) taskGroup = v.taskGroup; }catch(e){}
    try{ if(has('gtPrefs2')){ const o = JSON.parse(v.gtPrefs2) || {}; ['src','zoom','grp','view'].forEach(k => { if(o[k] != null) gt[k] = o[k]; }); } }catch(e){}
    try{ document.querySelectorAll('[data-admview]').forEach(x => x.classList.toggle('on', x.dataset.admview === admView)); }catch(e){}
    try{ document.querySelectorAll('[data-tkview]').forEach(x => x.classList.toggle('on', x.dataset.tkview === taskView)); }catch(e){}
    try{ document.querySelectorAll('[data-tkgrp]').forEach(x => x.classList.toggle('on', x.dataset.tkgrp === taskGroup)); }catch(e){}
    try{ if(window.__admBarPaint) window.__admBarPaint(); }catch(e){}
    try{ applyAdminFilters(); }catch(e){}
    try{ applyTaskFilters(); }catch(e){}
    try{ if(typeof gtRender === 'function' && document.getElementById('taskGantt')) gtRender(); }catch(e){}
  }
  function vdLoad(lists){
    const raw = (lists && lists[VD_KIND]) || [];
    if(!raw.length) return;
    let d = null; try{ d = JSON.parse(raw[0]); }catch(e){ return; }
    try{ localStorage.setItem(VD_LS, JSON.stringify(d)); }catch(e){}
    if(vdWrite(d)) vdLive(d.v);
  }
  async function vdSave(){
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    if(!adm) return;
    if(!(await askConfirm('پیش‌فرض برای همه', 'نمای فعلی شما — نوع نما، ترتیب و گروه‌بندی در اسناد، فعالیت‌ها و برنامهٔ اجرا — برای همه پیش‌فرض شود؟ هر کس بعداً می‌تواند برای خودش عوضش کند.', 'ذخیره برای همه'))) return;
    const d = {ts: Date.now(), by: activeUserName() || '', v: vdSnap()};
    try{
      await listsDel(VD_KIND).catch(() => {});
      await listsPut([{kind: VD_KIND, value: JSON.stringify(d)}], 'merge');
      try{ localStorage.setItem(VD_LS, JSON.stringify(d)); localStorage.setItem(VD_AP, String(d.ts)); }catch(e){}
      try{ clearNetCache(); }catch(e){}
      try{ shrToast('نمای پیش‌فرض برای همه ذخیره شد'); }catch(e){}
    }catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-vdsave]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const dt = b.closest('details'); if(dt) dt.open = false;
    vdSave();
  }, true);
  const VD_PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v4M8.5 3.5h7l-1 6 3 3.5h-11l3-3.5z"/></svg>';
  /* دکمهٔ ادمین در نوار نمای اسناد */
  setTimeout(function vdBtn(){
    const bar = document.getElementById('admViewBar'); if(!bar) return;
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    let b = bar.querySelector('[data-vdsave]');
    if(adm && !b){ bar.insertAdjacentHTML('beforeend', '<button type="button" class="avb-vd" data-vdsave="1" title="این نما (نوع نما، ترتیب، گروه‌بندی) برای همه پیش‌فرض شود">' + VD_PIN + '<span>پیش‌فرض همه</span></button>'); }
    if(!adm && b) b.remove();
    setTimeout(vdBtn, 4000);
  }, 1500);

  /* کلید تعویض نما: کارتی ⇄ فهرست سریع. انتخاب هر کاربر روی همین
     دستگاه ذخیره می‌شود تا هر بار از نو انتخاب نکند. */
  (function admViewBarInit(){
    const bar = document.getElementById('admViewBar');
    if(!bar) return;
    const gs = document.getElementById('admGrpSel'), so = document.getElementById('admSortSel');
    const sw = bar.querySelector('[data-admgroupsw]');
    const curCat = () => { let c = ''; try{ c = admCat; }catch(e2){} return c && ADM_GRP_OPTS[c] ? c : 'statement'; };
    /* نوار همیشه درست بالای فهرست دستهٔ فعال می‌نشیند (زیر فرم ثبت تازه) */
    const place = () => {
      const k = curCat();
      const list = document.getElementById('admList-' + k);
      if(!list || !list.parentNode) return;
      if(bar.nextElementSibling !== list){ list.parentNode.insertBefore(bar, list); try{ if(typeof aqPaint === "function") aqPaint(); }catch(e){} }
      /* زبانه‌های ارسالی/دریافتی نامه بالای نوار می‌مانند */
      const host = document.getElementById('ltrSegHost');
      if(host && host.parentNode === list.parentNode && host.nextElementSibling !== bar) list.parentNode.insertBefore(host, bar);
    };
    const paint = () => {
      const k = curCat(), g = admGrpOf(k);
      bar.querySelectorAll('[data-admview]').forEach(b => b.classList.toggle('on', b.dataset.admview === admView));
      if(gs){
        const opts = ADM_GRP_OPTS[k] || [];
        const html = opts.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('');
        if(gs.__h !== html){ gs.innerHTML = html; gs.__h = html; }
        gs.value = g;
      }
      bar.classList.toggle('grouped', g !== (ADM_GRP_DEF[k] || 'none'));
      { const ss = document.getElementById('admSubSel'), lab = ss && ss.closest('label');
        const opts = (ADM_SUB_OPTS[k] || []).filter(o => o[0] !== g);
        if(lab) lab.hidden = !opts.length;
        if(ss && opts.length){ const html = opts.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join(''); if(ss.__h !== html){ ss.innerHTML = html; ss.__h = html; } ss.value = admSubOf(k); }
        bar.classList.toggle('subbed', opts.length > 0 && admSubOf(k) !== 'none'); }
      /* زیرگروه: صورت وضعیت، قرارداد و نامه زیر وضعیت ابلاغ ← رسیدگی؛ اسناد طراحی ← طراح */
      let swOn = null, swT = '';
      if(g === 'notify' && ADM_BY_REVIEW.indexOf(k) !== -1){ swOn = admGroupMode === 'nested'; swT = 'تفکیک رسیدگی'; }
      else if(k === 'design' && (g === 'floor' || g === 'hold' || g === 'disc') && admSubOf('design') === 'none'){ swOn = !!dsGrpPerson; swT = 'تفکیک طراح'; }
      if(sw){
        sw.hidden = swOn == null;
        if(swOn != null){
          sw.classList.toggle('on', swOn); sw.setAttribute('aria-checked', swOn ? 'true' : 'false');
          sw.querySelector('.avb-swl').textContent = swT;
          sw.title = swT === 'تفکیک طراح' ? 'داخل هر دسته، اسناد به تفکیک طراح (کسی که نقشه را کشیده)' : 'داخل هر گروه ابلاغ، موارد به تفکیک مرحلهٔ رسیدگی';
        }
      }
      if(so){
        const noNum = k === 'minute', money = k === 'statement' || k === 'contract';
        so.querySelectorAll('option[value="no"]').forEach(o => { o.hidden = noNum; o.disabled = noNum; });
        so.querySelectorAll('option[data-money]').forEach(o => { o.hidden = !money; o.disabled = !money; });
        /* برچسب‌ها به زبان همان دسته */
        const pt = {statement:'طرف قرارداد', contract:'طرف قرارداد', letter:'طرف مکاتبه', minute:'پیگیری‌کننده', design:'مشاور / طراح'}[k] || 'طرف';
        so.querySelectorAll('option[data-party]').forEach(o => { o.textContent = pt; });
        const dt = so.querySelector('option[value="date"]'); if(dt) dt.textContent = k === 'design' ? 'تاریخ گردش' : k === 'minute' ? 'تاریخ جلسه' : 'تاریخ سند';
        const ac = so.querySelector('option[value="act"]'); if(ac){ ac.hidden = k === 'design'; ac.disabled = k === 'design'; }
        let [f, dir] = String(admSort || 'new-desc').split('-');
        if((noNum && f === 'no') || (!money && f === 'amt') || (k === 'design' && f === 'act')){ f = 'new'; dir = 'desc'; }
        if(dir !== 'asc' && dir !== 'desc') dir = ADM_SORT_DEF[f] || 'desc';
        so.value = f;
        const db = document.getElementById('admSortDir');
        if(db){ const t = admSortDirTxt(f, dir); db.querySelector('b').textContent = t; db.title = 'جهت: ' + t + ' (برای وارونه کردن بزنید)'; db.classList.toggle('up', dir === 'asc'); }
        bar.classList.toggle('sorted', f + '-' + dir !== 'new-desc');
      }
      place();
    };
    window.__admBarPaint = paint;
    paint();
    const redraw = () => { const y = window.scrollY; paint(); try{ applyAdminFilters(); }catch(e2){} requestAnimationFrame(() => { if(Math.abs(window.scrollY - y) > 2) window.scrollTo({top: y}); }); };
    /* مرتب‌سازی کل فهرست: با گروه‌بندی، ترتیب فقط داخل هر گروه کوچک اعمال می‌شد و به نظر کار نمی‌کرد؛
       پس با انتخاب مرتب‌سازی، گروه‌بندی همین دسته برداشته می‌شود (از «گروه‌بندی» برمی‌گردد) */
    const setSort = v => { admSortSet(curCat(), v);
      /* گروه‌بندی دست نمی‌خورد؛ ترتیب داخل هر گروه اعمال می‌شود */
      redraw(); };
    if(so) so.addEventListener('change', () => setSort(so.value + '-' + (ADM_SORT_DEF[so.value] || 'desc')));
    { const db = document.getElementById('admSortDir');
      if(db) db.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const [f, dir] = String(admSort || 'new-desc').split('-'); setSort((so ? so.value : f) + '-' + (dir === 'asc' ? 'desc' : 'asc')); }); }
    if(gs) gs.addEventListener('change', () => { admGrpSet(curCat(), gs.value); redraw(); });
    { const ss = document.getElementById('admSubSel'); if(ss) ss.addEventListener('change', () => { admSubSet(curCat(), ss.value); redraw(); }); }
    bar.addEventListener('click', e => {
      if(e.target.closest('[data-admgroupsw]')){
        const k = curCat();
        if(k === 'design'){ dsGrpPerson = !dsGrpPerson; try{ localStorage.setItem(pjLs('siteLogM.dsGrpP'), dsGrpPerson ? '1' : ''); }catch(e2){} }
        else{ admGroupMode = admGroupMode === 'nested' ? 'flat' : 'nested'; try{ localStorage.setItem(pjLs('admGroupMode'), admGroupMode); }catch(e2){} }
        redraw();
        return;
      }
      const b = e.target.closest('[data-admview]');
      if(!b || b.dataset.admview === admView) return;
      admView = b.dataset.admview;
      try{ localStorage.setItem(pjLs('admView'), admView); }catch(e2){}
      redraw();
    });
  })();

  /* سطرِ فهرست سریع را باز می‌کند و کارت کاملش را می‌سازد.
     هم با کلیک صدا زده می‌شود، هم از «رفتن به مورد». */
  /* ====== نمای جدولی اسناد (رجیستر DCC) ======
     هر دسته یک جدول واحد با ستون‌های کاربردی همان دسته: شمارهٔ سند ثابت در
     کنار، سرستون چسبان، چیپ وضعیت، مبلغ، موعد و روزهای گردش؛ با زدن هر سطر
     کارت کامل همان سند زیرش باز می‌شود. گروه‌بندی و ترتیب نوار نما رعایت می‌شود. */
  const ATB_I = {clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5l-8.6 8.6a5 5 0 01-7.1-7.1l8.6-8.6a3.3 3.3 0 014.7 4.7l-8.6 8.6a1.7 1.7 0 01-2.4-2.4l7.9-7.9"/></svg>'};
  function atbChip(v, tone){ return v ? '<span class="atb-chip ' + (tone || '') + '">' + esc(v) + '</span>' : '<span class="atb-mute">—</span>'; }
  function atbNotifyTone(v){ v = String(v || ''); return /برون/.test(v) ? 'out' : /درون/.test(v) ? 'in' : /تنظیم/.test(v) ? 'draft' : /hold|بن‌بست/i.test(v) ? 'hold' : ''; }
  function atbReviewTone(v){ v = String(v || ''); return /تایید|تأیید|پرداخت/.test(v) ? 'ok' : /رد|اصلاح/.test(v) ? 'bad' : v ? 'run' : ''; }
  const atbTx = v => v ? esc(toFa(String(v))) : '<span class="atb-mute">—</span>';
  const atbDate = v => { const d = faDateOf(v); return d ? '<span class="atb-d">' + esc(toFa(d)) + '</span>' : '<span class="atb-mute">—</span>'; };
  function atbMoney(v){ const n = moneyNum(v); return n ? '<span class="atb-m">' + esc(arToman(n)) + '</span>' : '<span class="atb-mute">—</span>'; }
  function atbWho(n){ n = String(n || '').trim(); return n ? '<span class="atb-who">' + avatarHtml(n, 'tiny', true) + '<span>' + esc(n) + '</span></span>' : '<span class="atb-mute">—</span>'; }
  function atbDue(k, r){
    const d = faDateOf(exact(r, 'موعد اتمام') || pick(r, AD.mDate) || '');
    if(!d) return '<span class="atb-mute">—</span>';
    let done = false; try{ done = admDoneState(k, r).cls === 'ok'; }catch(e){}
    const ds = daysSince(d);
    const cls = done ? 'ok' : ds != null && ds > 0 ? 'bad' : ds != null && ds >= -3 ? 'warn' : '';
    return '<span class="atb-due ' + cls + '">' + esc(toFa(d)) + (!done && ds != null && ds > 0 ? '<i>' + faDur(ds) + ' گذشته</i>' : '') + '</span>';
  }
  function atbAge(r){ const d = daysSince(exact(r, 'تاریخ ارسال')); return d == null ? '<span class="atb-mute">—</span>' : '<span class="atb-age' + (d > 30 ? ' hot' : '') + '">' + toFa(d) + '<small>روز</small></span>'; }
  function atbFiles(r){ let n = 0; try{ n = attachList(pick(r, AD.link)).length; }catch(e){} return n ? '<span class="atb-f">' + ATB_I.clip + toFa(n) + '</span>' : '<span class="atb-mute">—</span>'; }
  function atbNo(v, sub){ return '<b class="atb-no"' + (/[A-Za-z]/.test(String(v || '')) ? ' dir="ltr"' : '') + '>' + (v ? esc(noFa(v)) : '<span class="atb-mute">بدون شماره</span>') + '</b>' + (sub ? '<small class="atb-sub">' + sub + '</small>' : ''); }
  function atbTitle(t, sub){ return '<span class="atb-t"><b>' + (t ? esc(String(t)) : '<span class="atb-mute">—</span>') + '</b>' + (sub ? '<small>' + esc(String(sub)) + '</small>' : '') + '</span>'; }
  const atbRv = r => { try{ return String(effectiveReview(r) || ''); }catch(e){ return String(exact(r, 'وضعیت رسیدگی') || ''); } };
  const ATB_COLS = {
    statement: [
      ['شماره', r => atbNo(pick(r,AD.sNo), (function(){ const v = +(toEn(String(sRevRaw ? sRevRaw(r) : '')).match(/\d+/) || [0])[0]; return v ? 'Rev ' + toFa(v) : ''; })()), 'no'],
      ['قرارداد / طرف', r => atbTitle(pick(r,AD.sName), pick(r,AD.sParty)), 'wide'],
      ['نوع', r => atbTx(exact(r, 'نوع صورت وضعیت'))],
      ['مبلغ', r => atbMoney(exact(r, 'مبلغ صورت وضعیت')), 'num'],
      ['پرداختی', r => atbMoney(exact(r, 'مبلغ پرداختی')), 'num'],
      ['ابلاغ', r => { const v = notifyLabel(admNotify('statement', r)); return atbChip(v, atbNotifyTone(v)); }],
      ['رسیدگی', r => { const v = atbRv(r); return atbChip(v, atbReviewTone(v)); }],
      ['مسئول', r => atbWho(exact(r, 'مسئول'))],
      ['تاریخ ابلاغ', r => atbDate(exact(r, 'تاریخ ارسال'))],
      ['گردش', r => atbAge(r)],
      ['پیوست', r => atbFiles(r)]
    ],
    contract: [
      ['شماره', r => atbNo(pick(r,AD.cNo), (function(){ const a = cctAddV(r); return a ? 'الحاقیه ' + toFa(a) : ''; })()), 'no'],
      ['عنوان / موضوع', r => atbTitle(pick(r,AD.cTitle), pick(r,AD.cSubject)), 'wide'],
      ['طرف قرارداد', r => atbTx(pick(r,AD.cParty))],
      ['نوع', r => atbTx(exact(r, 'نوع سند'))],
      ['مبلغ', r => atbMoney(pick(r,AD.cAmount)), 'num'],
      ['شروع', r => atbDate(exact(r, 'تاریخ شروع قرارداد'))],
      ['اتمام', r => { let E = null; try{ E = cctEndOf(r); }catch(e){} return atbDate(E && E.end); }],
      ['ابلاغ', r => { const v = notifyLabel(admNotify('contract', r)); return atbChip(v, atbNotifyTone(v)); }],
      ['رسیدگی', r => { const v = atbRv(r); return atbChip(v, atbReviewTone(v)); }],
      ['مسئول', r => atbWho(exact(r, 'مسئول'))],
      ['پیوست', r => atbFiles(r)]
    ],
    letter: [
      ['شماره', r => atbNo(pick(r,AD.lNo)), 'no'],
      ['موضوع', r => atbTitle(pick(r,AD.lSubject)), 'wide'],
      ['طرف مقابل', r => atbTx(pick(r,AD.lParty))],
      ['جهت', r => { const v = ltrDirOf(r); return atbChip(v, v === 'دریافتی' ? 'in' : 'out'); }],
      ['تاریخ', r => atbDate(exact(r, 'تاریخ ارسال') || pick(r,AD.date))],
      ['ابلاغ', r => { const v = notifyLabel(admNotify('letter', r)); return atbChip(v, atbNotifyTone(v)); }],
      ['موعد پاسخ', r => atbDue('letter', r)],
      ['مسئول', r => atbWho(exact(r, 'مسئول'))],
      ['پیوست', r => atbFiles(r)]
    ],
    minute: [
      ['جلسه', r => atbNo(pick(r,AD.mId) || '', esc(toFa(faDateOf(exact(r, 'تاریخ صورتجلسه')) || ''))), 'no'],
      ['موضوع / بند', r => atbTitle(pick(r,AD.mText), pick(r,AD.mSubject)), 'wide'],
      ['ردیف', r => atbTx(pick(r,AD.mIdx))],
      ['نوع بند', r => atbTx(pick(r,AD.mCat))],
      ['مسئول پیگیری', r => atbWho(pick(r,AD.mFollow) || pick(r,AD.mOwner))],
      ['تاریخ اقدام', r => atbDue('minute', r)],
      ['ابلاغ', r => { const v = notifyLabel(admNotify('minute', r)); return atbChip(v, atbNotifyTone(v)); }],
      ['انجام', r => isOne(exact(r, 'انجام شده')) ? atbChip('انجام شد', 'ok') : atbChip('باز', 'run')],
      ['پیوست', r => atbFiles(r)]
    ],
    design: [
      ['شماره مدرک', r => atbNo(pick(r,AD.dNo)), 'no'],
      ['ویرایش', r => { const R = dsRevsOf(r), c = R[R.length - 1]; const v = String((c && c.rev) || pick(r,AD.dRev) || ''); return v ? '<b class="atb-rev">Rev ' + esc(toFa(v)) + (R.length > 1 ? '<small>/' + toFa(R.length) + '</small>' : '') + '</b>' : '<span class="atb-mute">—</span>'; }],
      ['عنوان مدرک', r => atbTitle(pick(r,AD.dTitle), (function(){ const fk = String(pick(r,AD.dFloor) || ''); return fk === 'ALL' ? 'کل ساختمان' : fk ? String(fk).split(/\s*[،,]\s*/).map(f => { try{ return floorLabel(f) || f; }catch(e){ return f; } }).join('، ') : ''; })()), 'wide'],
      ['رشته', r => { const D = dsDiscs(pick(r,AD.dDisc)); return D.length ? D.map(d => '<span class="atb-chip">' + esc(d) + '</span>').join(' ') : '<span class="atb-mute">—</span>'; }],
      ['نوع', r => atbTx(pick(r,AD.dType))],
      ['طراح', r => atbTx(pick(r,AD.dParty))],
      ['وضعیت مدرک', r => { const v = dsStOf(r) || exact(r, 'وضعیت مدرک'); return atbChip(v, atbReviewTone(v)); }],
      ['نزد', r => { let h = null; try{ h = dsHolderNow(r); }catch(e){} return h ? '<span class="atb-chip' + (h.days != null && h.days > 14 ? ' bad' : '') + '">' + esc(h.txt || '') + (h.days != null ? ' · ' + toFa(h.days) + ' روز' : '') + '</span>' : '<span class="atb-mute">—</span>'; }],
      ['پیشرفت', r => { const p = dsPct(r); return '<span class="atb-pct"><i style="width:' + p + '%"></i></span><b class="atb-pv">' + toFa(p) + '٪</b>'; }, 'num'],
      ['تاریخ دریافت', r => atbDate(exact(r, 'تاریخ ارسال'))],
      ['موعد', r => atbDue('design', r)],
      ['مسئول', r => atbWho(exact(r, 'مسئول'))],
      ['پیوست', r => atbFiles(r)]
    ]
  };
  function admTableHtml(k, rows){
    const C = ATB_COLS[k]; if(!C || !rows.length) return '';
    let hot = new Set(); try{ rows.forEach(r => { if(admCardHot(k, r)) hot.add(r); }); }catch(e){}
    const head = '<tr><th class="atb-i">#</th>' + C.map(c => '<th class="' + (c[2] || '') + '">' + c[0] + '</th>').join('') + '</tr>';
    const body = rows.map((r, i) => {
      const id = String(pick(r,AD.id) || '');
      const E = ATB_EDIT[k] || {};
      return '<tr class="atb-r' + (hot.has(r) ? ' hot' : '') + '" data-atr="' + esc(id) + '" data-atrk="' + k + '" tabindex="0"><td class="atb-i"><button type="button" class="atb-op" title="باز کردن کارت سند" aria-label="باز کردن کارت"><span>' + toFa(i + 1) + '</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-8 8M10 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-4"/></svg></button></td>'
        + C.map((c, j) => { let v = ''; try{ v = c[1](r); }catch(e){ v = '<span class="atb-mute">—</span>'; } return '<td class="' + (c[2] || '') + (E[c[0]] ? ' atb-ce' : '') + '"' + (E[c[0]] ? ' data-atc="' + j + '"' : '') + '>' + v + '</td>'; }).join('') + '</tr>';
    }).join('');
    /* جمع مبلغ‌ها برای صورت وضعیت و قرارداد */
    let foot = '';
    if(k === 'statement' || k === 'contract'){
      const sum = key => rows.reduce((a, r) => a + moneyNum(exact(r, key)), 0);
      const A = k === 'statement' ? sum('مبلغ صورت وضعیت') : sum('مبلغ قرارداد'), P = sum('مبلغ پرداختی');
      foot = '<tfoot><tr><td class="atb-i"></td>' + C.map((c, j) => '<td class="' + (c[2] || '') + '">' + (j === 0 ? '<b>جمع ' + toFa(rows.length) + ' مورد</b>'
        : c[0] === 'مبلغ' ? (A ? '<b class="atb-m">' + esc(arToman(A)) + '</b>' : '') : c[0] === 'پرداختی' ? (P ? '<b class="atb-m">' + esc(arToman(P)) + '</b>' : '') : '') + '</td>').join('') + '</tr></tfoot>';
    }
    /* سطر ورود سریع (مثل نوشن): همان ستون‌های قابل ویرایش، با Enter ثبت و سطر بعدی آماده */
    const E0 = ATB_EDIT[k] || {};
    const add = '<tr class="atb-add" data-atbadd="' + k + '"><td class="atb-i"><button type="button" class="atb-addb" data-atbaddgo title="ثبت سطر (Enter)">+</button></td>'
      + C.map(c => { const sp = E0[c[0]]; if(!sp) return '<td class="' + (c[2] || '') + '"></td>';
          const [key, type, extra] = sp;
          if(type === 'sel') return '<td class="' + (c[2] || '') + '"><select class="atb-qi" data-qk="' + esc(key) + '" data-nons="1"><option value="">' + esc(c[0]) + '</option>' + extra().map(o => '<option value="' + esc(o) + '">' + esc(notifyLabel(o)) + '</option>').join('') + '</select></td>';
          return '<td class="' + (c[2] || '') + '"><input type="text" size="6" class="atb-qi' + (type === 'date' ? ' date-in' : '') + '" data-qk="' + esc(key) + '" data-qt="' + type + '"' + (type === 'money' ? ' inputmode="decimal"' : '')
            + (type === 'who' ? ' data-list="engineerList"' : extra ? ' data-list="' + extra + '"' : '') + ' placeholder="' + esc(c[0]) + '" autocomplete="off"></td>'; }).join('') + '</tr>';
    return '<div class="atb-wrap">' + '<button type="button" class="ft-btn" data-ftfull aria-label="نمای جدول کامل" title="نمای جدول کامل">' + FT_I + '</button><table class="atb atb-' + k + '"><thead>' + head + '</thead><tbody>' + body + '</tbody>' + (foot ? foot.replace('<tfoot>', '<tfoot>' + add) : '<tfoot>' + add + '</tfoot>') + '</table></div>';
  }
  /* ثبت سطر سریع: نگاشت ستون فارسی ← فیلد ثبت هر نوع (همان saveNewAdmin) */
  function atbQuickItem(kind, v){
    if(kind === 'statement') return {contractName:v['نام قرارداد'], party:v['طرف قرارداد'], number:v['شماره صورت وضعیت'], amount:v['مبلغ صورت وضعیت'], paid:v['مبلغ پرداختی'], sentDate:v['تاریخ ارسال'], notify:v['نوع ابلاغ'], owner:v['مسئول'], stType:v['نوع صورت وضعیت']};
    if(kind === 'contract') return {title:v['عنوان قرارداد'], number:v['شماره قرارداد'], party:v['طرف قرارداد'], amount:v['مبلغ قرارداد'], startDate:v['تاریخ شروع قرارداد'], endDate:v['تاریخ اتمام قرارداد'], notify:v['وضعیت ابلاغ'], owner:v['مسئول'], docType:v['نوع سند']};
    if(kind === 'letter') return {direction:v['جهت نامه'] || '', subject:v['موضوع نامه'], number:v['شماره نامه'], party:v['طرف مقابل'], sentDate:v['تاریخ ارسال'], dueDate:v['موعد اتمام'], notify:v['وضعیت ابلاغ'], owner:v['مسئول']};
    if(kind === 'design') return {title:v['عنوان مدرک'], number:v['شماره مدرک'], party:v['طراح'], sentDate:v['تاریخ ارسال'], status:v['وضعیت مدرک'], notify:v['وضعیت ابلاغ'], dueDate:v['موعد اتمام'], owner:v['مسئول']};
    if(kind === 'minute') return {subject:v['شرح بند'] || '', category:v['نوع بند'] || 'اداری', owner:v['مسئول پیگیری'], actionDate:v['تاریخ اقدام'],
      items:[{text:v['شرح بند'] || '', owner:v['مسئول پیگیری'], follower:v['مسئول پیگیری'], actionDate:v['تاریخ اقدام']}]};
    return null;
  }
  async function atbQuickSave(tr){
    if(tr.dataset.busy) return;
    const kind = tr.dataset.atbadd, v = {};
    tr.querySelectorAll('[data-qk]').forEach(i => { let x = String(i.value || '').trim(); if(!x) return;
      if(i.dataset.qt === 'money') x = String(moneyNum(toEn(x).replace(/[,٬\s]/g, '')));
      if(i.dataset.qt === 'date') x = normDate(x) || toEn(x);
      v[i.dataset.qk] = x; });
    if(!Object.keys(v).length){ const f = tr.querySelector('[data-qk]'); if(f) f.focus(); return; }
    const item = atbQuickItem(kind, v); if(!item) return;
    const key = {statement:'statements', contract:'contracts', minute:'minutes', letter:'letters', design:'designs'}[kind];
    const me = (document.getElementById('admOwner') || {}).value || currentUser || '';
    if(!item.owner) item.owner = me;
    const payload = {type:'admin', date: todayShamsi(), project: (document.getElementById('projectName') || {}).value || '', engineer: me};
    payload[key] = [item];
    tr.dataset.busy = '1'; tr.classList.add('saving');
    const r = await post(payload);
    delete tr.dataset.busy; tr.classList.remove('saving');
    if(r && r.state !== 'failed'){
      tr.querySelectorAll('[data-qk]').forEach(i => { i.value = ''; });
      try{ shrToast('سطر ثبت شد'); }catch(e){}
      try{ clearNetCache(); }catch(e){}
      setTimeout(async () => { try{ await loadAdmin(); }catch(e){} const t2 = document.querySelector('tr[data-atbadd="' + kind + '"] [data-qk]'); if(t2) t2.focus(); }, 300);
    }else showDialog('warn', 'ثبت نشد', lastServerError || 'اتصال برقرار نشد؛ دوباره تلاش کنید.');
  }
  document.addEventListener('keydown', e => {
    const i = e.target.closest && e.target.closest('tr.atb-add [data-qk]'); if(!i) return;
    if(e.key === 'Enter'){ e.preventDefault(); atbQuickSave(i.closest('tr')); }
    else if(e.key === 'Escape'){ i.closest('tr').querySelectorAll('[data-qk]').forEach(x => { x.value = ''; }); i.blur(); }
  });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-atbaddgo]'); if(b){ e.preventDefault(); e.stopPropagation(); atbQuickSave(b.closest('tr')); } }, true);
  /* ====== جدول مثل نوشن: هر خانهٔ ساده همان‌جا ویرایش می‌شود ======
     [کلید فارسی، نوع، گزینه‌ها]؛ خانهٔ «#» کارت کامل را جدا باز می‌کند و دیگر زیر سطر فرمی باز نمی‌شود */
  const ATB_EDIT = {
    statement: {'شماره': ['شماره صورت وضعیت', 'text'], 'قرارداد / طرف': ['نام قرارداد', 'text'], 'نوع': ['نوع صورت وضعیت', 'sel', () => ST_TYPES], 'مبلغ': ['مبلغ صورت وضعیت', 'money'], 'پرداختی': ['مبلغ پرداختی', 'money'], 'مسئول': ['مسئول', 'who'], 'تاریخ ابلاغ': ['تاریخ ارسال', 'date'], 'ابلاغ': ['نوع ابلاغ', 'sel', () => Object.keys(NOTIFY_CLS)]},
    contract: {'شماره': ['شماره قرارداد', 'text'], 'عنوان / موضوع': ['عنوان قرارداد', 'text'], 'طرف قرارداد': ['طرف قرارداد', 'text', 'contractPartyList'], 'نوع': ['نوع سند', 'text'], 'مبلغ': ['مبلغ قرارداد', 'money'], 'شروع': ['تاریخ شروع قرارداد', 'date'], 'اتمام': ['تاریخ اتمام قرارداد', 'date'], 'مسئول': ['مسئول', 'who'], 'ابلاغ': ['وضعیت ابلاغ', 'sel', () => Object.keys(NOTIFY_CLS)]},
    letter: {'شماره': ['شماره نامه', 'text'], 'موضوع': ['موضوع نامه', 'text'], 'طرف مقابل': ['طرف مقابل', 'text', 'letterPartyList'], 'تاریخ': ['تاریخ ارسال', 'date'], 'موعد پاسخ': ['موعد اتمام', 'date'], 'مسئول': ['مسئول', 'who'], 'جهت': ['جهت نامه', 'sel', () => ['دریافتی', 'ارسالی']], 'ابلاغ': ['وضعیت ابلاغ', 'sel', () => Object.keys(NOTIFY_CLS)]},
    minute: {'موضوع / بند': ['شرح بند', 'text'], 'ردیف': ['ردیف بند', 'text'], 'نوع بند': ['نوع بند', 'text'], 'مسئول پیگیری': ['مسئول پیگیری', 'who'], 'تاریخ اقدام': ['تاریخ اقدام', 'date']},
    design: {'شماره مدرک': ['شماره مدرک', 'text'], 'عنوان مدرک': ['عنوان مدرک', 'text'], 'طراح': ['طراح', 'text', 'contractPartyList'], 'رشته': ['رشته', 'sel', () => DESIGN_DISC], 'نوع': ['نوع سند', 'sel', () => DOC_TYPES], 'ویرایش': ['ویرایش', 'text'], 'تاریخ دریافت': ['تاریخ ارسال', 'date'], 'موعد': ['موعد اتمام', 'date'], 'مسئول': ['مسئول', 'who'], 'وضعیت مدرک': ['وضعیت مدرک', 'sel', () => ['دریافت'].concat(DESIGN_STATES)], 'ابلاغ': ['وضعیت ابلاغ', 'sel', () => Object.keys(NOTIFY_CLS)]}
  };
  /* جدول «همهٔ اسناد»: ستون مشترک ← نام ستون هر نوع */
  const ALL_EDIT = {
    title: {statement: ['نام قرارداد', 'text'], contract: ['عنوان قرارداد', 'text'], letter: ['موضوع نامه', 'text'], minute: ['شرح بند', 'text'], design: ['عنوان مدرک', 'text']},
    no: {statement: ['شماره صورت وضعیت', 'text'], contract: ['شماره قرارداد', 'text'], letter: ['شماره نامه', 'text'], design: ['شماره مدرک', 'text']},
    party: {statement: ['طرف قرارداد', 'text', 'contractPartyList'], contract: ['طرف قرارداد', 'text', 'contractPartyList'], letter: ['طرف مقابل', 'text', 'letterPartyList'], design: ['طراح', 'text', 'contractPartyList']},
    date: {statement: ['تاریخ ارسال', 'date'], contract: ['تاریخ ارسال', 'date'], letter: ['تاریخ ارسال', 'date'], design: ['تاریخ ارسال', 'date']},
    owner: {statement: ['مسئول', 'who'], contract: ['مسئول', 'who'], letter: ['مسئول', 'who'], minute: ['مسئول پیگیری', 'who'], design: ['مسئول', 'who']},
    due: {statement: ['موعد اتمام', 'date'], contract: ['موعد اتمام', 'date'], letter: ['موعد اتمام', 'date'], minute: ['تاریخ اقدام', 'date'], design: ['موعد اتمام', 'date']},
    amount: {statement: ['مبلغ صورت وضعیت', 'money'], contract: ['مبلغ قرارداد', 'money']}
  };
  function atbCellEdit(td){
    if(td.querySelector('.atb-in')) return;
    const tr = td.closest('tr[data-atr]'), k = tr.dataset.atrk, id = tr.dataset.atr;
    let col, spec;
    if(td.dataset.alc){ const c0 = ALL_COLS.find(c => c[0] === td.dataset.alc); spec = c0 && (ALL_EDIT[c0[0]] || {})[k]; col = c0 ? [c0[1], r => c0[2](k, r)] : null; }
    else{ col = (ATB_COLS[k] || [])[+td.dataset.atc]; spec = col && (ATB_EDIT[k] || {})[col[0]]; }
    if(!spec || !col) return;
    const hit = (adminAll || []).find(x => x.kind === k && String(pick(x.row,AD.id)) === id);
    const row = hit ? hit.row : (rowMap.get(id, k) || null); if(!row) return;
    if(!canEditAdm(k, row)){ showDialog('warn', 'اجازهٔ ویرایش ندارید', 'فقط ادمین، تهیه‌کننده و مسئول این سند می‌توانند آن را ویرایش کنند.'); return; }
    const [key, type, extra] = spec, old = String(exact(row, key) || '');
    const shown = type === 'money' ? (old ? toFa(moneyNum(old).toLocaleString('en')) : '') : (type === 'date' ? toFa(faDateOf(old) || old) : old);
    const keep = td.innerHTML;
    td.classList.add('atb-editing');
    if(type === 'sel'){
      td.innerHTML = '<select class="atb-in" data-nons="1"><option value="">—</option>' + extra().map(o => '<option value="' + esc(o) + '"' + (o === old ? ' selected' : '') + '>' + esc(notifyLabel(o)) + '</option>').join('') + '</select>';
    }else{
      td.innerHTML = '<input type="text" class="atb-in' + (type === 'date' ? ' date-in' : '') + '"' + (type === 'money' ? ' inputmode="decimal"' : '')
        + (type === 'who' ? ' data-list="engineerList"' : extra ? ' data-list="' + extra + '"' : '') + ' value="' + esc(shown) + '" autocomplete="off">';
    }
    const inp = td.querySelector('.atb-in');
    let done = false;
    const finish = async save => {
      if(done) return; done = true;
      try{ if(typeof closePop === 'function') closePop(); }catch(e){}
      let v = inp.value.trim();
      if(type === 'money') v = v ? String(moneyNum(toEn(v).replace(/[,٬\s]/g, ''))) : '';
      if(type === 'date') v = v ? (normDate(v) || toEn(v)) : '';
      if(!save || v === old || (type === 'date' && v === faDateOf(old))){ td.classList.remove('atb-editing'); td.innerHTML = keep; return; }
      td.classList.add('atb-saving');
      const ok = await sendAction({action:'update', target:k, id:id, values:{[key]: v}});
      td.classList.remove('atb-saving', 'atb-editing');
      if(ok){ row[key] = v; try{ td.innerHTML = col[1](row); }catch(e){ td.textContent = v; } td.classList.add('atb-ok'); setTimeout(() => td.classList.remove('atb-ok'), 900); try{ clearNetCache(); }catch(e){} }
      else{ td.innerHTML = keep; showDialog('warn', 'ثبت نشد', lastServerError || 'اتصال برقرار نشد؛ دوباره تلاش کنید.'); }
    };
    inp.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); finish(true); } else if(e.key === 'Escape'){ e.preventDefault(); finish(false); } });
    if(type === 'sel') inp.addEventListener('change', () => finish(true));
    inp.addEventListener('blur', () => setTimeout(() => { if(document.activeElement !== inp && !(document.querySelector('.jcal:not([hidden])') && type === 'date')) finish(true); }, 160));
    if(type === 'date') inp.addEventListener('change', () => setTimeout(() => finish(true), 50));
    try{ inp.focus(); if(inp.select) inp.select(); }catch(e){}
  }
  window.atbCellEdit = atbCellEdit;
  /* زدن خانهٔ قابل ویرایش: ویرایش همان‌جا؛ زدن «#»: کارت کامل سند (بدون باز شدن فرم زیر سطر) */
  document.addEventListener('click', e => {
    const td = e.target.closest && e.target.closest('table.atb td[data-atc], table td[data-alc]');
    if(td && !e.target.closest('a, button, .ava, .person, .atb-in')){ e.stopPropagation(); atbCellEdit(td); return; }
    const op = e.target.closest && e.target.closest('table.atb .atb-op');
    if(op){
      e.stopPropagation();
      const tr = op.closest('tr[data-atr]');
      try{ if(window.deckOpenAt && window.deckOpenAt(tr.dataset.atrk, tr.dataset.atr)) return; }catch(err){}
      atbExpand(tr); return;
    }
  }, true);
  function atbExpand(tr){
    const nx = tr.nextElementSibling;
    if(nx && nx.classList.contains('atb-x')){ nx.remove(); tr.classList.remove('open'); return; }
    const hit = (adminAll || []).find(x => (!tr.dataset.atrk || x.kind === tr.dataset.atrk) && String(pick(x.row,AD.id)) === tr.dataset.atr);
    const row = hit ? hit.row : (rowMap.get(tr.dataset.atr, tr.dataset.atrk) || null); if(!row) return;
    tr.classList.add('open');
    tr.insertAdjacentHTML('afterend', '<tr class="atb-x"><td colspan="' + tr.children.length + '"><div class="atb-card"><div class="adm-list-grid">' + admCard(tr.dataset.atrk, row, true) + '</div></div></td></tr>');
    try{ markAlertCards('#adminView'); }catch(err){}
  }
  /* زدن سطر (جای غیرقابل ویرایش) دیگر فرم زیرش باز نمی‌کند؛ فقط جدول «همهٔ اسناد» که ستون‌هایش مشترک است مثل قبل */
  document.addEventListener('click', e => {
    const tr = e.target.closest && e.target.closest('tr[data-atr]'); if(!tr || e.target.closest('a, button.ava, .ava, .person')) return;
    if(tr.closest('table.atb') && !tr.closest('.all-t')) return;
    /* جدول «همهٔ اسناد»: کارت فعلی همان سند جدا باز می‌شود، نه فرمی زیر سطر */
    try{ if(window.deckOpenAt && window.deckOpenAt(tr.dataset.atrk, tr.dataset.atr)) return; }catch(err){}
    atbExpand(tr);
  });
  document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target && e.target.matches && e.target.matches('tr[data-atr]')){ e.preventDefault(); e.target.click(); } });

  /* ====== همهٔ اسناد: جدول جامع (مثل دیتابیس نوشن) ======
     همهٔ اسناد دفتر فنی، فارغ از نوع، در یک جدول با ستون‌های مشترک. جست‌وجو،
     فیلتر نوع، مرتب‌سازی با زدن سرستون، گروه‌بندی، و نمایش/پنهان کردن ستون‌ها؛
     تنظیمات روی همین دستگاه می‌ماند. سطر را بزنید تا کارت کامل باز شود. */
  const ALL_LS = 'siteLogM.allTbl.v1';
  const allS = (function(){ const d = {q: '', kinds: [], sort: 'date', dir: -1, hide: [], grp: ''}; try{ return Object.assign(d, JSON.parse(localStorage.getItem(ALL_LS) || '{}')); }catch(e){ return d; } })();
  const allSave = () => { try{ const o = Object.assign({}, allS); delete o.q; localStorage.setItem(ALL_LS, JSON.stringify(o)); }catch(e){} };
  const ALL_KC = {statement:'#2f6f8f', contract:'#b0631c', minute:'#b8456b', letter:'#2a8a6a', design:'#6d5bb5'};
  function allNo(k, r){ try{ return k === 'minute' ? String(pick(r,AD.mId) || '') : String(pick(r, AD[ADM_NO_KEYS[k]] || []) || ''); }catch(e){ return ''; } }
  function allTitle(k, r){ return String((k === 'design' ? pick(r,AD.dTitle) : k === 'letter' ? pick(r,AD.lSubject) : k === 'contract' ? (pick(r,AD.cTitle) || pick(r,AD.cSubject)) : k === 'statement' ? pick(r,AD.sName) : (pick(r,AD.mText) || pick(r,AD.mSubject))) || ''); }
  function allParty(k, r){ return String((k === 'statement' ? pick(r,AD.sParty) : k === 'contract' ? pick(r,AD.cParty) : k === 'letter' ? pick(r,AD.lParty) : k === 'design' ? pick(r,AD.dParty) : '') || ''); }
  function allStatus(k, r){
    if(k === 'statement' || k === 'contract') return atbRv(r);
    if(k === 'design') return String(exact(r, 'وضعیت مدرک') || '');
    if(k === 'minute') return isOne(exact(r, 'انجام شده')) ? 'انجام شد' : 'باز';
    try{ return admDoneState(k, r).label || ''; }catch(e){ return ''; }
  }
  const allAmountKey = k => k === 'statement' ? 'مبلغ صورت وضعیت' : k === 'contract' ? 'مبلغ قرارداد' : '';
  const allDue = r => faDateOf(exact(r, 'موعد اتمام') || pick(r, AD.mDate) || '') || '';
  /* ستون‌ها: [کلید، عنوان، html، مقدار مرتب‌سازی، کلاس] */
  const ALL_COLS = [
    ['title', 'عنوان', (k, r) => atbTitle(allTitle(k, r), k === 'minute' ? pick(r,AD.mSubject) : k === 'design' ? pick(r,AD.dDisc) : ''), (k, r) => allTitle(k, r), 'wide'],
    ['kind', 'نوع', (k) => '<span class="all-k" style="--c:' + ALL_KC[k] + '"><i></i>' + KIND_LABEL[k] + '</span>', (k) => KIND_LABEL[k]],
    ['no', 'شماره', (k, r) => atbNo(allNo(k, r), k === 'design' && pick(r,AD.dRev) ? 'Rev ' + esc(toFa(pick(r,AD.dRev))) : k === 'contract' && cctAddV(r) ? 'الحاقیه ' + toFa(cctAddV(r)) : ''), (k, r) => toEn(allNo(k, r)), 'no'],
    ['party', 'طرف / طراح', (k, r) => atbTx(allParty(k, r)), (k, r) => allParty(k, r)],
    ['date', 'تاریخ', (k, r) => atbDate(exact(r, 'تاریخ ارسال') || pick(r,AD.date) || exact(r, 'تاریخ صورتجلسه')), (k, r) => toEn(faDateOf(exact(r, 'تاریخ ارسال') || pick(r,AD.date) || exact(r, 'تاریخ صورتجلسه')) || '')],
    ['notify', 'ابلاغ', (k, r) => { const v = notifyLabel(admNotify(k, r)); return atbChip(v, atbNotifyTone(v)); }, (k, r) => notifyLabel(admNotify(k, r)) || ''],
    ['status', 'وضعیت', (k, r) => { const v = allStatus(k, r); return atbChip(v, v === 'باز' ? 'run' : atbReviewTone(v)); }, (k, r) => allStatus(k, r)],
    ['owner', 'مسئول', (k, r) => atbWho(k === 'minute' ? (pick(r,AD.mFollow) || pick(r,AD.mOwner)) : exact(r, 'مسئول')), (k, r) => String(k === 'minute' ? (pick(r,AD.mFollow) || pick(r,AD.mOwner) || '') : (exact(r, 'مسئول') || ''))],
    ['due', 'موعد', (k, r) => atbDue(k, r), (k, r) => toEn(allDue(r))],
    ['amount', 'مبلغ', (k, r) => allAmountKey(k) ? atbMoney(exact(r, allAmountKey(k))) : '<span class="atb-mute">—</span>', (k, r) => allAmountKey(k) ? moneyNum(exact(r, allAmountKey(k))) : -1, 'num'],
    ['files', 'پیوست', (k, r) => atbFiles(r), (k, r) => { try{ return attachList(pick(r, AD.link)).length; }catch(e){ return 0; } }]
  ];
  const ALL_GRP = [['', 'بدون گروه'], ['kind', 'نوع سند'], ['party', 'طرف / طراح'], ['owner', 'مسئول'], ['notify', 'وضعیت ابلاغ'], ['status', 'وضعیت']];
  function allDocRows(){
    const q = arcNorm(allS.q), K = allS.kinds;
    const L = (adminAll || []).filter(x => x && x.row && KIND_LABEL[x.kind] && (!K.length || K.indexOf(x.kind) !== -1));
    const col = ALL_COLS.find(c => c[0] === allS.sort) || ALL_COLS[4];
    return L.filter(x => !q || arcNorm([KIND_LABEL[x.kind], allNo(x.kind, x.row), allTitle(x.kind, x.row), allParty(x.kind, x.row), exact(x.row, 'مسئول'), allStatus(x.kind, x.row)].join(' ')).indexOf(q) !== -1)
      .map(x => ({x, v: col[3](x.kind, x.row)}))
      .sort((a, b) => { const A = a.v, B = b.v; const c = (typeof A === 'number' && typeof B === 'number') ? A - B : String(A).localeCompare(String(B), 'fa', {numeric: true}); return c * allS.dir; })
      .map(o => o.x);
  }
  function allTableHtml(L, cols){
    const head = '<tr><th class="atb-i">#</th>' + cols.map(c => '<th class="' + (c[4] || '') + ' all-th' + (allS.sort === c[0] ? ' on' : '') + '" data-allsort="' + c[0] + '">' + c[1]
      + '<i>' + (allS.sort === c[0] ? (allS.dir > 0 ? '↑' : '↓') : '') + '</i></th>').join('') + '</tr>';
    const body = L.map((x, i) => '<tr class="atb-r" data-atr="' + esc(String(pick(x.row,AD.id) || '')) + '" data-atrk="' + x.kind + '" tabindex="0"><td class="atb-i">' + toFa(i + 1) + '</td>'
      + cols.map(c => { let v = ''; try{ v = c[2](x.kind, x.row); }catch(e){ v = '<span class="atb-mute">—</span>'; } const ed = (ALL_EDIT[c[0]] || {})[x.kind]; return '<td class="' + (c[4] || '') + (ed ? ' atb-ce' : '') + '"' + (ed ? ' data-alc="' + c[0] + '"' : '') + '>' + v + '</td>'; }).join('') + '</tr>').join('');
    return '<div class="atb-wrap">' + '<button type="button" class="ft-btn" data-ftfull aria-label="نمای جدول کامل" title="نمای جدول کامل">' + FT_I + '</button><table class="atb all-t"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
  }
  function allRender(){
    const box = document.getElementById('allBody'); if(!box) return;
    const all = (adminAll || []).filter(x => x && x.row && KIND_LABEL[x.kind]);
    const L = allDocRows();
    const cols = ALL_COLS.filter(c => allS.hide.indexOf(c[0]) === -1 || c[0] === 'title');
    const cnt = k => all.filter(x => x.kind === k).length;
    let tables = '';
    if(!L.length) tables = '<div class="arc-none"><b>' + (all.length ? 'سندی با این فیلتر پیدا نشد' : 'هنوز سندی ثبت نشده') + '</b></div>';
    else if(!allS.grp) tables = allTableHtml(L, cols);
    else {
      const gc = ALL_COLS.find(c => c[0] === allS.grp);
      const G = new Map(); L.forEach(x => { const g = (allS.grp === 'kind' ? KIND_LABEL[x.kind] : String(gc[3](x.kind, x.row) || '')) || 'بدون مقدار'; if(!G.has(g)) G.set(g, []); G.get(g).push(x); });
      tables = Array.from(G.entries()).map(([g, arr]) => '<details class="all-g" open><summary><b>' + esc(toFa(g)) + '</b><em>' + toFa(arr.length) + '</em></summary>' + allTableHtml(arr, cols) + '</details>').join('');
    }
    box.innerHTML = '<div class="all-top"><label class="arc-q">' + CTX_I.search + '<input type="search" data-allq placeholder="جست‌وجو در همهٔ اسناد…" value="' + esc(allS.q) + '"></label>'
      + '<details class="all-dd"><summary>گروه: <b>' + (ALL_GRP.find(g => g[0] === allS.grp) || ALL_GRP[0])[1] + '</b></summary><div class="all-pop">' + ALL_GRP.map(([k, t]) => '<button type="button" data-allgrp="' + k + '" class="' + (allS.grp === k ? 'on' : '') + '">' + t + '</button>').join('') + '</div></details>'
      + '<details class="all-dd"><summary>ستون‌ها <b>' + toFa(cols.length) + '</b></summary><div class="all-pop">' + ALL_COLS.filter(c => c[0] !== 'title').map(c => '<label><input type="checkbox" data-allcol="' + c[0] + '"' + (allS.hide.indexOf(c[0]) === -1 ? ' checked' : '') + '>' + c[1] + '</label>').join('') + '</div></details></div>'
      + '<div class="arc-chips">' + '<button type="button" data-allk="" class="' + (!allS.kinds.length ? 'on' : '') + '">همه <em>' + toFa(all.length) + '</em></button>'
      + Object.keys(KIND_LABEL).filter(k => cnt(k)).map(k => '<button type="button" data-allk="' + k + '" class="' + (allS.kinds.indexOf(k) !== -1 ? 'on' : '') + '"><i class="all-dot" style="--c:' + ALL_KC[k] + '"></i>' + KIND_LABEL[k] + ' <em>' + toFa(cnt(k)) + '</em></button>').join('') + '</div>'
      + '<div class="all-meta">' + toFa(L.length) + ' سند' + (L.length !== all.length ? ' از ' + toFa(all.length) : '') + ' · مرتب‌شده بر اساس «' + ((ALL_COLS.find(c => c[0] === allS.sort) || [])[1] || '') + '» ' + (allS.dir > 0 ? 'صعودی' : 'نزولی') + '</div>'
      + tables;
    const n = document.querySelector('[data-acn="all"]'); if(n) n.textContent = toFa(all.length);
  }
  window.allRender = allRender;
  document.addEventListener('click', e => {
    const t = e.target; if(!t.closest || !t.closest('#allBody')) return;
    const so = t.closest('[data-allsort]'); if(so){ const k = so.dataset.allsort; if(allS.sort === k) allS.dir = -allS.dir; else { allS.sort = k; allS.dir = (k === 'date' || k === 'amount' || k === 'due') ? -1 : 1; } allSave(); allRender(); return; }
    const kk = t.closest('[data-allk]'); if(kk){ const k = kk.dataset.allk; if(!k) allS.kinds = []; else { const i = allS.kinds.indexOf(k); if(i === -1) allS.kinds.push(k); else allS.kinds.splice(i, 1); } allSave(); allRender(); return; }
    const g = t.closest('[data-allgrp]'); if(g){ allS.grp = g.dataset.allgrp; allSave(); allRender(); return; }
  });
  document.addEventListener('change', e => {
    const c = e.target.closest && e.target.closest('#allBody [data-allcol]'); if(!c) return;
    const k = c.dataset.allcol, i = allS.hide.indexOf(k);
    if(c.checked && i !== -1) allS.hide.splice(i, 1); else if(!c.checked && i === -1) allS.hide.push(k);
    allSave(); allRender(); const dd = document.querySelectorAll('#allBody .all-dd')[1]; if(dd) dd.open = true;
  });
  let allQT = 0;
  document.addEventListener('input', e => {
    if(!e.target.matches || !e.target.matches('#allBody [data-allq]')) return;
    clearTimeout(allQT); const v = e.target.value;
    allQT = setTimeout(() => { allS.q = v; allRender(); const i = document.querySelector('#allBody [data-allq]'); if(i){ i.focus(); try{ i.setSelectionRange(v.length, v.length); }catch(err){} } }, 200);
  });

  /* کارت کامل زیر سطر باز؛ بار بعد (دادهٔ تازه) فقط تکهٔ عوض‌شده */
  function admBodyFill(body, kind){
    const id = body.dataset.afrbody;
    const hit = (adminAll || []).find(x => (!kind || x.kind === kind) && String(pick(x.row,AD.id)) === String(id));
    const row = hit ? hit.row : (rowMap.get(id, kind) || null);
    uiPaint(body, row ? '<div class="adm-list-grid">' + admCard(kind, row, true) + '</div>' : '<div class="empty">این مورد یافت نشد.</div>', {open: ADM_PNT.open, own: ADM_PNT.own});
  }
  function wrkOpenFastRow(fr, forceOpen){
    if(!fr) return null;
    const id = fr.dataset.afr, kind = fr.dataset.afrkind;
    const body = fr.parentNode.querySelector('[data-afrbody="' + CSS.escape(id) + '"]');
    if(!body) return null;
    const wasOpen = body.classList.contains('open');
    const want = (forceOpen === true) ? true : !wasOpen;
    if(want && !body.innerHTML){ admBodyFill(body, kind); try{ markAlertCards('#adminView'); }catch(e2){} }
    body.classList.toggle('open', want);
    fr.classList.toggle('open', want);
    return body;
  }

  document.getElementById('adminView').addEventListener('click', e => {
    /* سطر فهرست سریع: کارت کامل همان مورد زیرش باز می‌شود */
    const fr = e.target.closest('[data-afr]');
    if(fr && !e.target.closest('.afr-body')){
      const bd = wrkOpenFastRow(fr);
      /* اگر کارت بازشده پایین‌تر از دید است (گوشی)، صفحه نرم تا سرسطر همان مورد می‌رود */
      if(bd && bd.classList.contains('open')) requestAnimationFrame(() => { try{ if(bd.getBoundingClientRect().top > innerHeight * .62) scrollToSection(fr); }catch(err){} });
      return;
    }
    if(e.target.closest('#admReview')){
      const bx = document.getElementById('admReviewBox');
      if(bx){
        bx.hidden = !bx.hidden;
        const b2 = e.target.closest('#admReview');
        const tx = b2 && b2.querySelector('.db-tx');
        if(tx) tx.textContent = bx.hidden ? 'بازبینی' : 'بستن';
      }
      return;
    }
    if(e.target.closest('#admSaveAll')){ commitAdmin(); return; }
    if(e.target.closest('#admCancelAll')){
      pendingAdmin.clear(); pendingNewAdmin.length = 0; loadAdmin(); return;
    }
    const b = e.target.closest('button[data-jumpadm]');
    if(!b) return;
    const t = document.getElementById(b.dataset.jumpadm);
    if(!t) return;
    /* دفتر فنی دسته‌ای است: پرش یعنی رفتن به همان دسته */
    try{ const av = document.getElementById('adminView'); if(av && av.dataset.cat != null && b.closest('#admJumpBar') && /^secAdm/.test(b.dataset.jumpadm)){ admSetCat(b.dataset.jumpadm.replace('secAdm', '')); } }catch(err){}
    /* زیرگروه‌های همین دسته (وضعیت ابلاغ و …): باز می‌شود و صفحه به آن می‌رود */
    if(t.classList.contains('adm-grp') && !t.classList.contains('open')){
      t.classList.add('open'); const hd = t.querySelector(':scope > .adm-grp-head'); if(hd) hd.setAttribute('aria-expanded', 'true');
      const ar = t.querySelector(':scope > .adm-grp-head .grp-ar'); if(ar) ar.textContent = '▴';
      try{ admGrpOpen.set(t.dataset.grp, true); }catch(err){}
    }
    if(t.classList.contains('adm-sec') && !t.classList.contains('open')){
      t.classList.add('open');
      const ar = t.querySelector('.sec-ar');
      if(ar) ar.textContent = '▴';
    }
    scrollToSection(t);
  });

  document.getElementById('fAdmReset').addEventListener('click', () => adminFilters.reset());

