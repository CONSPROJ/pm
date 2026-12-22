  /* ====================================================================
     بخش کارگری
     سه فرم: گزارش روزانهٔ کارگران، اضافه کاری، انتقال مصالح — به‌علاوهٔ
     مدیریت فهرست کارگران که تغییر سمتش تأیید ادمین می‌خواهد.
     فهرست کارگران فقط از جدول workers (همان پروژه) می‌آید؛ هیچ فهرستی در کد نیست.
     ==================================================================== */

  /* سمت‌هایی که کارشان هر روز هست و نیازی به انتخاب دستی ندارد:
     از اول به نام ادمین انتخاب‌شده می‌آیند. */
  const WRK_AUTO_RE = /نگهبان|آبدارچی|نظافت/;
  const wrkAutoPick = w => WRK_AUTO_RE.test(String(w.role || ''));
  const WRK_ADMIN = () => (ADMIN_USERS && ADMIN_USERS[0]) || '';

  /* وضعیت حضور هر کارگر در گزارش روزانه */
  /* جریمه اینجا نیست: جریمه به روز است و جایش «مدیریت کارگران» است،
     نه وضعیت یک روزِ کارگر. */
  const WRK_STATES = [
    {k:'ok',   t:'حاضر',   cls:''},
    {k:'off',  t:'غایب',   cls:'bad'},
    {k:'disc', t:'انضباطی', cls:'warn'}
  ];
  const wrkStateOf = k => WRK_STATES.find(x => x.k === k) || WRK_STATES[0];

  let workersAll = [];        // همه، شامل جدا شده‌ها
  /* ردیف روزانه/اضافه‌کاری → کارگرِ امروزِ «مدیریت کارگران».
     کد داخلی کارگر ممکن است بعداً عوض شده باشد (بارگذاری اکسل، اصلاح
     کد)؛ پس اول با کد، بعد با کد پرسنلی و در آخر با نام پیدا می‌شود تا
     همه‌جا کد پرسنلی، نام و سمتِ درست بنشیند. */
  let wrkIdx = null, wrkIdxOf = null;
  function wrkResolve(r){
    if(!r) return null;
    if(wrkIdxOf !== workersAll){
      wrkIdxOf = workersAll;
      wrkIdx = {code:new Map(), pno:new Map(), name:new Map()};
      (workersAll || []).forEach(w => {
        if(w.code != null && w.code !== '') wrkIdx.code.set(String(w.code), w);
        if(w.pno) wrkIdx.pno.set(String(toEn(w.pno)), w);
        if(w.name && !wrkIdx.name.has(nameKey(w.name))) wrkIdx.name.set(nameKey(w.name), w);
      });
    }
    const code = String(r.worker_code == null ? '' : r.worker_code);
    return (code && (wrkIdx.code.get(code) || wrkIdx.pno.get(toEn(code))))
      || (r.worker_name ? wrkIdx.name.get(nameKey(r.worker_name)) : null) || null;
  }
  const wrkRowKey = r => { const w = wrkResolve(r); return w ? String(w.code || w.name) : String(r.worker_code || r.worker_name || ''); };
  let workersLive = [];       // فقط کسانی که الان در پروژه‌اند
  let workersFromDb = false;
  let wrkTab = 'daily';
  let wrkData = {daily: new Map(), ot: new Map()};   // code → {activity, engineer, t1, t2}
  let wrkMat = [];            // ردیف‌های انتقال مصالح
  let wrkMatGone = new Set(); // شناسهٔ ردیف‌های ثبت‌شده‌ای که پاک شده‌اند
  let wrkPending = [];        // درخواست‌های تغییر فهرست
  let wrkManQ = '';           // جست‌وجوی مدیریت کارگران
  let wrkManRole = '';        // فیلتر سمت در مدیریت کارگران
  const wrkManOpen = new Set();   // کارت‌هایی که ویرایششان باز است
  const wrkManSel = new Set();    // کارگرهای انتخاب‌شده برای کار گروهی
  let wrkManSort = '';            // مرتب‌سازی فهرست: name | role | pno | pay
  let wrkForce = false;       // خواندن دوبارهٔ داده‌های روز
  let wrkBusy = false;

  const wrkDateEl = () => document.getElementById('wrkDate');
  const wrkDateVal = () => normDate((wrkDateEl() || {}).value) || todayShamsi();
  const wrkProjVal = () => String((document.getElementById('wrkProject') || {}).value || '').trim();
  const wrkIsNight = w => String(w.shift || '') === 'night' || /نگهبان\s*شب/.test(String(w.role || ''));
  /* نامِ ثبت‌کننده: کاربر واردشده، وگرنه نامی که در فرم گزارش هست */
  function wrkMe(){
    let n = '';
    try{ n = activeUserName() || ''; }catch(e){}
    if(!n){
      const el = document.getElementById('engineerName');
      n = String((el && el.value) || '').trim();
    }
    return n;
  }
  const wrkCanManage = () => { try{ return can('crew.manage'); }catch(e){ return false; } };
  /* ====== جریمه با تأیید سرپرست کارگاه ======
     ثبت یا تغییر جریمهٔ یک کارگر مستقیم اعمال نمی‌شود: یک درخواست
     جداگانه می‌سازد که سرپرست کارگاه باید تأییدش کند، اعلانش به او
     می‌رود و در پنلش «جریمه‌های در انتظار تأیید» دیده می‌شود. اگر
     خودِ سرپرست جریمه را ثبت کند، بی‌واسطه اعمال می‌شود. */
  const FINE_KIND = 'جریمه';
  const wrkFineApprover = () => canAny('fine.approve');
  const isFineReq = c => !!(c && c.payload && c.payload.sup);
  /* هر درخواستی که جریمه در آن عوض می‌شود — چه جریمهٔ مستقیم (تأیید
     سرپرست) چه تغییر مشخصاتی که جریمه هم دارد (تأیید ادمین) */
  const isFineAny = c => isFineReq(c) || !!(c && c.kind === 'role' && c.payload
    && c.payload.fine !== '' && c.payload.fine != null);
  async function wrkFineRequest(w, fineV, code, nm){
    const me = wrkMe();
    const body = {requested_by: me, state:'pending', date_fa: todayShamsi(), kind:'role',
      worker_id: (w && w.id) || null, worker_code: (w && w.code) || code || '', worker_name: (w && w.name) || nm || '',
      old_role: (w && w.role) || '', new_role: (w && w.role) || '',
      payload: {fine: fineV, old: w ? (w.fine == null ? '' : w.fine) : '', sup: true}};
    if(wrkFineApprover()){ await wrkApply(body); return 'done'; }
    await supaFetch('worker_changes', {method:'POST', body:[body]});
    /* سرپرست کارگاه و ادمین‌ها هر دو باخبر می‌شوند */
    /* گیرندگان: هر کس اجازهٔ «تأیید جریمه» یا «اعلان درخواست جریمه» را دارد */
    const pool = (ADMIN_USERS || []).concat((peopleRows || []).filter(p => p.active !== false).map(p => p.name));
    const admins = pool.filter(n => canUser(n, 'fine.approve') || canUser(n, 'notif.fine'));
    const sups = Array.from(new Map(admins.filter(Boolean)
      .filter(n => nameKey(n) !== nameKey(me)).map(n => [nameKey(n), n])).values());
    if(sups.length){
      const who = body.worker_name;
      try{
        await supaFetch('nudges', {method:'POST', body: sups.map(sp => ({
          date_fa: todayShamsi(), from_name: me, to_name: sp, kind: FINE_KIND, item_id: '',
          title: 'تأیید جریمه — ' + who,
          message: 'جریمهٔ ' + (fineV === '' ? 'برداشتن' : toFa(fineV) + ' روز') + ' برای ' + who
            + ' ثبت شده و منتظر تأیید شماست.', seen: false}))});
        if(typeof invalidateNudges === 'function') invalidateNudges();
      }catch(e){}
    }
    return 'pending';
  }
  async function wrkFineDecide(id, ok){
    const c = (wrkPending || []).find(x => String(x.id) === String(id));
    if(!c) return false;
    if(!wrkFineApprover()){ showDialog('warn','اجازه ندارید','جریمه را فقط سرپرست کارگاه یا ادمین تأیید می‌کند.'); return false; }
    if(ok) await wrkApply(c);
    await supaFetch('worker_changes?id=eq.' + encodeURIComponent(id), {method:'PATCH',
      body:{state: ok ? 'approved' : 'rejected', decided_by: wrkMe(), decided_at: new Date().toISOString()}});
    try{
      if(c.requested_by && nameKey(c.requested_by) !== nameKey(wrkMe()))
        await supaFetch('nudges', {method:'POST', body:[{date_fa: todayShamsi(), from_name: wrkMe(), to_name: c.requested_by,
          kind: FINE_KIND, item_id:'', title: (ok ? 'جریمه تأیید شد — ' : 'جریمه رد شد — ') + (c.worker_name || ''),
          message: 'درخواست جریمهٔ ' + (c.worker_name || '') + (ok ? ' تأیید شد.' : ' رد شد.'), seen:false}]});
    }catch(e){}
    await wrkLoadPending();
    try{ await wrkLoadWorkers(true); }catch(e){}
    return true;
  }
  /* پنل مدیریت فهرست جریمه‌ها را خودش می‌خواند. */
  let wrkFineLoading = null;
  async function wrkFineRefreshUI(){
    if(!document.querySelector('[data-fine-pane], [data-pf3go="fine"]')) return;
    if(!wrkFineLoading) wrkFineLoading = wrkLoadPending().finally(() => { wrkFineLoading = null; });
    await wrkFineLoading;
    document.querySelectorAll('[data-fine-pane]').forEach(x => { x.innerHTML = wrkFinePaneHtml(); });
    const n = (wrkPending || []).filter(isFineAny).length;
    document.querySelectorAll('[data-pf3go="fine"]').forEach(b => {
      let i = b.querySelector(':scope > i');
      if(n){ if(!i){ i = document.createElement('i'); b.appendChild(i); } i.textContent = toFa(n); b.classList.add('c-bad'); }
      else if(i) i.remove();
      const sm = b.querySelector('small'); if(sm) sm.textContent = n ? 'در انتظار تأیید شما' : 'جریمهٔ تازه‌ای نیست';
    });
  }
  document.addEventListener('click', e => { if(e.target.closest('[data-pf3go="fine"]')) wrkFineRefreshUI(); });
  /* زبانه‌های دستهٔ کارت هر نفر: یکی باز باشد، بقیه بسته */
  document.addEventListener('click', e => {
    const h = e.target.closest('#taskView .eng.open > .eng-body .subsec > .subsec-head');
    if(!h) return;
    
    const mine = h.parentElement;
    setTimeout(() => {
      if(!mine.classList.contains('open')) return;
      /* فقط هم‌ردیف‌ها بسته می‌شوند: باز کردن «تکمیل‌شده» زبانهٔ باز
         «فعالیت‌های باز» را نمی‌بندد */
      const par = mine.parentElement;
      if(!par || mine.classList.contains('done-cat')) return;
      par.querySelectorAll(':scope > .subsec.open').forEach(x => {
        if(x !== mine) x.classList.remove('open');
      });
    }, 0);
  });
  function wrkFinePaneHtml(){
    const list = (wrkPending || []).filter(isFineAny);
    if(!list.length) return '<div class="empty">جریمه‌ای در انتظار تأیید نیست. ✓</div>';
    const can0 = wrkFineApprover();
    return '<div class="fine-list">' + list.map(c => {
      const p2 = c.payload || {};
      return '<div class="fine-it" data-fine-id="' + esc(c.id) + '">'
        + '<div class="fi-h"><b>' + esc(c.worker_name || '') + '</b><span>' + esc(c.old_role || '') + '</span></div>'
        + '<div class="fi-v"><span class="fi-new">' + (p2.fine === '' || p2.fine == null ? 'برداشتن جریمه' : 'جریمه ' + toFa(p2.fine) + ' روز') + '</span>'
        +   (p2.old !== '' && p2.old != null ? '<span class="fi-old">قبلی: ' + toFa(p2.old) + ' روز</span>' : '') + '</div>'
        + '<div class="fi-m">درخواست ' + esc(c.requested_by || '—') + (c.date_fa ? ' · ' + esc(toFa(c.date_fa)) : '') + '</div>'
        + (!isFineReq(c)
            /* تغییر مشخصاتی که جریمه دارد: تأییدش با ادمین است */
            ? ((wrkIsAdmin() ? '<div class="fi-a"><button type="button" class="mini go" data-rqok="' + esc(c.id) + '">تأیید</button>'
                 + '<button type="button" class="mini" data-rqno="' + esc(c.id) + '">رد</button></div>'
               : '<div class="fi-m">در انتظار تأیید ادمین</div>')
               + '<div class="fi-m">همراه با تغییر مشخصات کارگر</div>')
          : can0 ? '<div class="fi-a"><button type="button" class="mini go" data-fineok="' + esc(c.id) + '">تأیید</button>'
                 + '<button type="button" class="mini" data-fineno="' + esc(c.id) + '">رد</button></div>'
               : '<div class="fi-m">در انتظار تأیید سرپرست کارگاه</div>')
        + '</div>';
    }).join('') + '</div>';
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-fineok], [data-fineno]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const ok = !!b.dataset.fineok;
    const id = b.dataset.fineok || b.dataset.fineno;
    b.disabled = true;
    try{
      if(await wrkFineDecide(id, ok)){
        document.querySelectorAll('[data-fine-pane]').forEach(x => { x.innerHTML = wrkFinePaneHtml(); });
        const n = (wrkPending || []).filter(isFineAny).length;
        document.querySelectorAll('[data-pf3go="fine"] i').forEach(x => { x.textContent = n ? toFa(n) : ''; if(!n) x.remove(); });
        showDialog('ok', ok ? 'تأیید شد' : 'رد شد', ok ? 'جریمه روی کارگر اعمال شد.' : 'درخواست جریمه رد شد.');
        if(document.getElementById('wrkBody') && wrkTab === 'man') wrkRender();
      }
    }catch(err){ showDialog('err','انجام نشد', friendlyErr(err)); }
    finally{ b.disabled = false; }
  }, true);

  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-rqok], [data-rqno]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const ok = !!b.dataset.rqok, id = b.dataset.rqok || b.dataset.rqno;
    const c = (wrkPending || []).find(x => String(x.id) === String(id));
    if(!c || !wrkIsAdmin()) return;
    b.disabled = true;
    try{
      if(ok) await wrkApply(c);
      await supaFetch('worker_changes?id=eq.' + encodeURIComponent(id), {method:'PATCH',
        body:{state: ok ? 'approved' : 'rejected', decided_by: wrkMe(), decided_at: new Date().toISOString()}});
      await wrkLoadWorkers(true);
      try{ await wrkFineRefreshUI(); }catch(e2){}
      document.querySelectorAll('[data-fine-pane]').forEach(x => { x.innerHTML = wrkFinePaneHtml(); });
      showDialog('ok', ok ? 'تأیید شد' : 'رد شد', ok ? 'تغییرات روی کارگر اعمال شد.' : 'درخواست رد شد.');
      if(document.getElementById('wrkBody') && wrkTab === 'man') wrkRender();
    }catch(err){ showDialog('err','انجام نشد', friendlyErr(err)); }
    finally{ b.disabled = false; }
  }, true);

  /* هر کس فقط سطرهای گزارش خودش را عوض می‌کند. ادمین، مدیریت و مدیریت
     کارگری سطر دیگران را هم می‌توانند، ولی نامشان روی سطر می‌ماند. */
  const wrkCanEditAny = () => { try{ return can('crew.editAny'); }catch(e){ return false; } };
  function wrkCanEditRow(cur){
    const eng = cur && cur.engineer;
    if(!eng) return true;                               // سطر بی‌مسئول: هر کس برش دارد
    if(nameKey(eng) === nameKey(wrkMe())) return true;
    return wrkCanEditAny();
  }
  /* «ثبت‌کننده» با این نشانه یعنی کسی جز خودِ مهندس سطر را عوض کرده.
     ردیف‌های قدیمی این نشانه را ندارند، پس به‌اشتباه علامت نمی‌خورند. */
  const WRK_EDIT_MARK = 'تغییر: ';
  const wrkEditorOf = cur => {
    const v = String((cur && cur.by) || '');
    return v.indexOf(WRK_EDIT_MARK) === 0 ? v.slice(WRK_EDIT_MARK.length) : '';
  };
  const wrkDirty = {daily: new Set(), ot: new Set()};
  /* تاریخچهٔ تغییر هر سطر: هر ثبتی که سطرِ از قبل ثبت‌شده‌ای را عوض
     کند، یک خط «چه چیزی از چه به چه، توسط چه کسی» می‌سازد (نوع
     «تغییر کارگری» در nudges؛ عنوان = تاریخ، شناسه = نوع|کد کارگر). */
  const WRK_LOG_KIND = 'تغییر کارگری';
  let wrkLog = new Map();
  const wrkLogKey = (kind, key) => kind + '|' + key;
  const WRK_PREV_SEP = '\n⟦قبلی⟧';     // بعد از متن تغییر، فرمِ پیش از تغییر (JSON)
  function wrkDiffText(kind, o, c){
    if(!o) return '';
    const bits = [];
    const lab = {engineer:'مسئول', activity:'شرح', zone:'محل', state:'وضعیت', t1: kind === 'ot' ? 'شروع' : 'ورود', t2: kind === 'ot' ? 'پایان' : 'خروج', t3: 'شروع بازهٔ دوم', t4: 'پایان بازهٔ دوم'};
    ['engineer','state','t1','t2'].concat(kind === 'ot' ? ['t3','t4'] : []).concat(['zone','activity']).forEach(f => {
      let a = String(o[f] == null ? '' : o[f]).trim(), b = String(c[f] == null ? '' : c[f]).trim();
      if(/^t[1-4]$/.test(f)){ a = wrkNormTime(a) || a; b = wrkNormTime(b) || b; }
      if(f === 'state'){ a = wrkStateOf(a || 'ok').t; b = wrkStateOf(b || 'ok').t; }
      if(a === b) return;
      bits.push(lab[f] + ': ' + (a ? toFa(a) : '—') + ' ← ' + (b ? toFa(b) : '—'));
    });
    return bits.join('؛ ');
  }
  /* ====== تاریخچهٔ تغییرات روز ======
     تغییرهای هر سطر دیگر زیر خودِ سطر نمی‌نشیند؛ دکمهٔ «تاریخچهٔ تغییرات
     این روز» پنجره‌ای باز می‌کند که برای هر کارگر، شبیه همان سطر فرم،
     همهٔ تغییرها را با «پیش از / پس از» و جریمه و تشویق‌های روز نشان می‌دهد. */
  const WRK_EV_SEP = '\n⟦رویداد⟧';    // جریمه و تشویقِ روز، کنار تاریخچه (JSON)
  const wrkWhy = {daily: new Map(), ot: new Map()};   // دلیلِ تغییر وضعیت یا حذف، تا ثبت
  const WRK_LAB = kind => ({engineer:'مسئول', state:'وضعیت', t1: kind === 'ot' ? 'شروع' : 'ورود', t2: kind === 'ot' ? 'پایان' : 'خروج', zone:'محل', activity: 'شرح'});
  const wrkFmtF = (f, v) => { v = String(v == null ? '' : v); if(f === 'state') return wrkStateOf(v || 'ok').t; if(f === 't1' || f === 't2') return toFa(wrkNormTime(v) || v); return v; };
  const wrkHs = (kind, w) => wrkLog.get(wrkLogKey(kind, (w && (w.code || w.name)) || '')) || [];
  const wrkEvs = (kind, w) => wrkHs(kind, w).filter(h => h.ev);
  const WSH_I = {
    ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
    disc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/></svg>',
    fine:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6zM8 21h8"/></svg>',
    bonus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21l5-2.5 5 2.5-1.5-7.5"/><path d="M12 6.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z"/></svg>',
    del:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    hist:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 109-9 9.5 9.5 0 00-6.5 2.7L3 8"/><path d="M3 3v5h5M12 7v5l3.5 2"/></svg>',
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  /* برچسب‌های کوچکِ روی سطر: جریمه/تشویقِ امروز و دلیل غیبت */
  function wrkEvChips(kind, w, cur){
    const out = [];
    if(kind === 'daily' && String(cur.state || 'ok') === 'off' && cur.activity)
      out.push('<i class="w-ev off">' + esc(cur.activity) + '</i>');
    wrkEvs(kind, w).forEach(h => {
      const e = h.ev || {};
      if(e.t === 'fine') out.push('<i class="w-ev fine" title="' + esc(h.text) + '">جریمه ' + toFa(e.n) + ' ' + esc(e.u || 'روز') + (e.st === 'pending' ? ' · منتظر تأیید' : '') + '</i>');
      if(e.t === 'bonus') out.push('<i class="w-ev bonus" title="' + esc(h.text) + '">تشویقی ' + toFa(e.n) + ' ' + esc(e.u || '') + '</i>');
    });
    return out.join('');
  }
  /* تاریخچهٔ هر کارگر، زیر همان سطر: با «جزئیات» باز و بسته می‌شود.
     هر خط: چه کسی، چه ساعتی، و هر خانه «قبل ← بعد». */
  const wrkHistOpen = new Set();
  function wrkRowHistHtml(kind, w, key){
    const a = wrkHs(kind, w);
    if(!a.length) return '';
    const lab = WRK_LAB(kind);
    const cur = wrkData[kind].get(key) || {};
    const gone = !cur.engineer;
    const pen = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>';
    const items = a.map((h, i) => {
      const when = toFa(clockOf(h.at) || '');
      const who = '<div class="wcx-h"><b>' + esc(h.by || '—') + '</b><span>' + when + '</span>';
      if(h.ev){
        const e = h.ev;
        return '<li class="wcx-i t-' + (e.t === 'bonus' ? 'bonus' : 'fine') + '"><span class="wcx-d">' + (e.t === 'bonus' ? WSH_I.bonus : WSH_I.fine) + '</span><div class="wcx-c">'
          + who + '<em class="' + (e.st === 'pending' ? 'p' : 'k') + '">' + (e.st === 'pending' ? 'منتظر تأیید' : 'اعمال شد') + '</em></div>'
          + '<p>' + esc(h.text) + '</p></div></li>';
      }
      let nx = null;
      for(let j = i + 1; j < a.length; j++) if(!a[j].ev && a[j].prev){ nx = a[j].prev; break; }
      const after = nx || (gone ? null : cur);
      const rm = /برداشته شد/.test(h.text) && !h.prev;
      const rows = h.prev ? Object.keys(lab).map(f => {
          const x = wrkFmtF(f, h.prev[f]), y = after ? wrkFmtF(f, after[f]) : '—';
          return x === y ? '' : '<div class="wcx-r"><span>' + lab[f] + '</span><s>' + esc(x || '—') + '</s><i>←</i><b>' + esc(y || '—') + '</b></div>';
        }).join('') : '';
      const why = /دلیل:/.test(h.text) ? '<p class="wcx-why">' + esc(h.text.slice(h.text.indexOf('دلیل:'))) + '</p>' : '';
      return '<li class="wcx-i' + (rm ? ' t-rm' : '') + '"><span class="wcx-d">' + (rm ? WSH_I.del : pen) + '</span><div class="wcx-c">'
        + who + '</div>' + (rows ? '<div class="wcx-diff">' + rows + '</div>' + why : '<p>' + esc(h.text) + '</p>') + '</div></li>';
    }).reverse().join('');
    return '<div class="wcx"><div class="wcx-top"><b>تاریخچهٔ تغییرات ' + esc(w.name || '') + '</b><span>' + toFa(a.length) + ' مورد در این روز</span></div><ol class="wcx-l">' + items + '</ol></div>';
  }
  function wshClose(ov){
    if(!ov) return;
    ov.classList.remove('on');
    setTimeout(() => { if(!ov.classList.contains('on')) ov.remove(); }, 260);
    if(!document.querySelector('.wsh-ov.on')) document.documentElement.classList.remove('wsh-lock');
  }

  /* ====== برگهٔ وضعیت کارگر ======
     با لمس وضعیت هر سطر باز می‌شود: حضور (حاضر / غایب / انضباطی) با
     ساعت آماده و دلیل، جریمه یا تشویقی با مقدار و دلیل، و حذف از فهرست
     امروز با دلیل و امکان بازگردانی. تغییر حضور و حذف مثل بقیهٔ فرم تا
     «ثبت» منتظر می‌ماند؛ جریمه و تشویق همان لحظه ثبت می‌شوند. */
  const WSH_WHY = {
    off: ['علت گزارش نشده', 'مرخصی', 'بیماری', 'مأموریت بیرون', 'تسویه'],
    disc: ['تأخیر ورود', 'ترک زودهنگام', 'رعایت نکردن ایمنی', 'بی‌انضباطی رفتاری'],
    fine: ['تأخیر', 'غیبت بی‌اطلاع', 'ایمنی', 'آسیب به مصالح یا ابزار', 'بی‌انضباطی'],
    bonus: ['کار فوق‌العاده', 'سرعت و کیفیت', 'کار در شرایط سخت', 'رعایت کامل ایمنی'],
    del: ['اشتباه اضافه شده', 'در گزارش مهندس دیگر', 'امروز کار نکرد']
  };
  let wsh = null;   // {kind, key, state, t1, t2, why, tab, n, u, ewhy, dwhy}
  function wshHtml(){
    const s = wsh, kind = s.kind;
    const w = (workersLive || []).find(x => (x.code || x.name) === s.key) || {name: s.key};
    const cur = wrkData[kind].get(s.key) || {};
    const canEdit = wrkCanEditRow(cur);
    const def = wrkDefTimes(wrkDateVal(), w);
    const half = (() => { const h = parseInt(String(def[0]).slice(0, 2), 10); return isNaN(h) ? '' : String(Math.min(23, h + 4)).padStart(2, '0') + String(def[0]).slice(2); })();
    const opt = (k, t, sub) => '<button type="button" class="wsh-st ' + k + (s.state === k ? ' on' : '') + '" data-wshst="' + k + '"' + (canEdit ? '' : ' disabled') + '>'
      + '<span class="ic">' + WSH_I[k] + '</span><b>' + t + '</b><small>' + sub + '</small></button>';
    const why = (arr, cur2, attr) => '<div class="wsh-why">' + arr.map(x => '<button type="button" class="wsh-c' + (cur2 === x ? ' on' : '') + '" ' + attr + '="' + esc(x) + '">' + esc(x) + '</button>').join('')
      + '<input type="text" class="wsh-in" ' + attr + 'in="1" placeholder="یا دلیل دیگر…" value="' + esc(arr.indexOf(cur2) === -1 ? (cur2 || '') : '') + '"></div>';
    const tp = (a, b, t) => '<button type="button" class="wsh-c' + (s.t1 === a && s.t2 === b ? ' on' : '') + '" data-wshtp="' + a + '|' + b + '">' + t + '</button>';
    const evs = wrkEvs(kind, w);
    const presence = kind === 'daily' ? '<section class="wsh-sec"><h4>حضور امروز</h4>'
      + '<div class="wsh-sts">' + opt('ok', 'حاضر', 'کار کرده') + opt('off', 'غایب', 'نیامده') + opt('disc', 'انضباطی', 'با تذکر') + '</div>'
      + (s.state === 'off'
          ? '<div class="wsh-lb">دلیل غیبت</div>' + why(WSH_WHY.off, s.why, 'data-wshwhy')
          : '<div class="wsh-lb">ساعت حضور</div><div class="wsh-tp">' + tp(def[0], def[1], 'تمام‌وقت')
            + (half ? tp(def[0], half, 'نیم‌روز') : '')
            + '<label class="wsh-tm"><span>ورود</span><input type="text" inputmode="numeric" data-wsht="1" value="' + esc(wrkFaTime(s.t1)) + '" placeholder="' + esc(toFa(def[0])) + '"></label>'
            + '<label class="wsh-tm"><span>خروج</span><input type="text" inputmode="numeric" data-wsht="2" value="' + esc(wrkFaTime(s.t2)) + '" placeholder="' + esc(toFa(def[1])) + '"></label></div>'
            + (s.state === 'disc' ? '<div class="wsh-lb">علت انضباطی</div>' + why(WSH_WHY.disc, s.why, 'data-wshwhy') : ''))
      + '</section>' : '';
    const ev = '<section class="wsh-sec"><h4>جریمه یا تشویق</h4>'
      + (evs.length ? '<div class="wsh-evs">' + evs.map(h => '<span class="w-ev ' + esc(h.ev.t) + '">' + esc(h.text) + '</span>').join('') + '</div>' : '')
      + '<div class="wsh-seg"><button type="button" data-wshtab="fine" class="' + (s.tab === 'fine' ? 'on f' : '') + '">' + WSH_I.fine + 'جریمه</button>'
      + '<button type="button" data-wshtab="bonus" class="' + (s.tab === 'bonus' ? 'on b' : '') + '">' + WSH_I.bonus + 'تشویقی</button></div>'
      + (s.tab ? '<div class="wsh-amt"><button type="button" data-wshn="-1" aria-label="کمتر">−</button><b>' + toFa(s.n) + '</b>'
          + '<button type="button" data-wshn="1" aria-label="بیشتر">+</button>'
          + '<div class="wsh-u">' + (s.tab === 'fine' ? ['روز'] : ['ساعت', 'روز']).map(u => '<button type="button" class="wsh-c' + (s.u === u ? ' on' : '') + '" data-wshu="' + u + '">' + u + '</button>').join('') + '</div></div>'
          + '<div class="wsh-lb">دلیل</div>' + why(WSH_WHY[s.tab], s.ewhy, 'data-wshewhy')
          + '<button type="button" class="wsh-go ' + (s.tab === 'fine' ? 'f' : 'b') + '" data-wshev="1">' + (s.tab === 'fine' ? 'ثبت جریمهٔ ' : 'ثبت تشویقیِ ') + toFa(s.n) + ' ' + esc(s.u) + '</button>'
          + '<p class="wsh-note">' + (s.tab === 'fine'
              ? (wrkFineApprover() ? 'همین حالا روی کارگر اعمال می‌شود.' : 'برای سرپرست کارگاه فرستاده می‌شود و پس از تأیید اعمال می‌شود.')
              : 'همین حالا ثبت می‌شود و سرپرست کارگاه باخبر می‌شود.') + '</p>'
        : '')
      + '</section>';
    const del = (cur.engineer && canEdit) ? '<section class="wsh-sec danger"><h4>حذف از فهرست امروز</h4>'
      + why(WSH_WHY.del, s.dwhy, 'data-wshdwhy')
      + '<button type="button" class="wsh-del" data-wshdel="1">' + WSH_I.del + 'حذف ' + esc(w.name) + ' از گزارش امروز</button></section>' : '';
    const nh = wrkHs(kind, w).length;
    return '<div class="wsh-grab"></div>'
      + '<div class="wsh-h"><span class="w-id">' + esc(toFa(w.pno || w.code || '—')) + '</span>'
      +   '<span class="wsh-who"><b>' + esc(w.name) + '</b><u>' + esc(wrkRole(w) || '') + (cur.engineer ? ' · ' + esc(cur.engineer) : '') + '</u></span>'
      +   (nh ? '<button type="button" class="wsh-hist" data-whist="' + esc(s.key) + '">' + WSH_I.hist + toFa(nh) + '</button>' : '')
      +   '<button type="button" class="wh-x" data-wshx="1" aria-label="بستن">' + WSH_I.x + '</button></div>'
      + '<div class="wsh-body">' + presence + ev + del + '</div>'
      + (kind === 'daily' && canEdit ? '<div class="wsh-f"><button type="button" class="wsh-cancel" data-wshx="1">انصراف</button>'
          + '<button type="button" class="wsh-apply" data-wshapply="1">اعمال در فرم</button></div>' : '');
  }
  function wshOpen(kind, key){
    const cur = wrkData[kind].get(key) || {};
    const st = String(cur.state || 'ok');
    wsh = {kind, key, state: st, t1: cur.t1 || '', t2: cur.t2 || '', why: (st === 'off' ? cur.activity : (wrkWhy[kind].get(key) || '')) || '',
      tab: '', n: 1, u: 'روز', ewhy: '', dwhy: ''};
    let ov = document.getElementById('wshOv');
    if(!ov){ ov = document.createElement('div'); ov.id = 'wshOv'; ov.className = 'wsh-ov'; document.body.appendChild(ov); }
    ov.innerHTML = '<div class="wsh" role="dialog" aria-label="وضعیت کارگر">' + wshHtml() + '</div>';
    requestAnimationFrame(() => ov.classList.add('on'));
    document.documentElement.classList.add('wsh-lock');
  }
  function wshPaint(){
    const box = document.querySelector('#wshOv .wsh');
    if(!box || !wsh) return;
    const sc = (box.querySelector('.wsh-body') || {}).scrollTop || 0;
    box.innerHTML = wshHtml();
    const b2 = box.querySelector('.wsh-body'); if(b2) b2.scrollTop = sc;
  }
  function wrkRepaintList(key){
    if(key) wrkJustKey = key;
    const box = document.getElementById('wrkListBox');
    if(box) box.innerHTML = wrkListHtml(wrkTab);
    const n = wrkDirty[wrkTab].size + wrkGone[wrkTab].size;
    document.querySelectorAll('[data-wkdirty="' + wrkTab + '"]').forEach(x => { x.hidden = !n; x.textContent = toFa(n) + ' تغییر ثبت‌نشده'; });
  }
  async function wshSaveEv(){
    const s = wsh, kind = s.kind;
    const w = (workersLive || []).find(x => (x.code || x.name) === s.key);
    if(!w) return;
    const why = String(s.ewhy || '').trim();
    if(!why){ shrToast('دلیل را انتخاب کنید یا بنویسید'); return; }
    const me = wrkMe(), d = wrkDateVal();
    const n = s.n;
    let st = 'done';
    if(s.tab === 'fine'){
      const base = Number(toEn(String(w.fine == null ? '' : w.fine)).replace(/[^\d.]/g, '')) || 0;
      const r = await wrkFineRequest(w, String(Math.round((base + n) * 10) / 10), w.code, w.name);
      st = r === 'pending' ? 'pending' : 'done';
    }else{
      /* تشویقی به سرپرست کارگاه و ادمین‌ها خبر داده می‌شود */
      const pool = (ADMIN_USERS || []).concat((peopleRows || []).filter(p => p.active !== false).map(p => p.name));
      const to = Array.from(new Map(pool.filter(x => x && (canUser(x, 'fine.approve') || canUser(x, 'notif.fine')) && nameKey(x) !== nameKey(me)).map(x => [nameKey(x), x])).values());
      if(to.length){ try{ await supaFetch('nudges', {method:'POST', body: to.map(x => ({date_fa: todayShamsi(), from_name: me, to_name: x, kind: FINE_KIND, item_id:'',
        title: 'تشویقی — ' + w.name, message: 'تشویقی ' + toFa(n) + ' ' + s.u + ' برای ' + w.name + ' (' + why + ') ثبت شد.', seen:false}))}); }catch(e){} }
    }
    const text = (s.tab === 'fine' ? 'جریمهٔ ' : 'تشویقی ') + toFa(n) + ' ' + s.u + ' — دلیل: ' + why;
    const ev = {t: s.tab, n, u: s.u, why, st};
    await supaFetch('nudges', {method:'POST', body:[{date_fa: todayShamsi(), from_name: me, to_name: me, kind: WRK_LOG_KIND,
      item_id: wrkLogKey(kind, w.code || w.name), title: toEn(d), message: text + WRK_EV_SEP + JSON.stringify(ev), seen: true}]});
    const k = wrkLogKey(kind, w.code || w.name);
    if(!wrkLog.has(k)) wrkLog.set(k, []);
    wrkLog.get(k).push({by: me, at: new Date().toISOString(), text, prev: null, ev});
    if(typeof invalidateNudges === 'function') invalidateNudges();
    shrToast(s.tab === 'fine' ? (st === 'pending' ? 'جریمه برای تأیید فرستاده شد' : 'جریمه اعمال شد') : 'تشویقی ثبت شد');
    s.tab = ''; s.ewhy = ''; s.n = 1; s.u = 'روز';
    wshPaint(); wrkRepaintList(s.key);
  }
  function wshApply(){
    const s = wsh, kind = s.kind;
    const cur = wrkData[kind].get(s.key) || {activity:'', engineer:'', zone:'', state:'ok', t1:'', t2:''};
    if(!wrkCanEditRow(cur)) return;
    const prevE = cur.engineer, prevSt = String(cur.state || 'ok');
    if(s.state === 'off'){
      if(!String(s.why || '').trim()){ shrToast('دلیل غیبت را انتخاب کنید'); return; }
      cur.state = 'off'; cur.t1 = ''; cur.t2 = ''; cur.activity = String(s.why).trim();
    }else{
      if(s.state === 'disc' && !String(s.why || '').trim()){ shrToast('علت انضباطی را انتخاب کنید'); return; }
      /* برگشت از غیبت: دلیل غیبت در شرح نماند */
      if(prevSt === 'off' && cur.activity && WSH_WHY.off.concat([String(cur.activity)]).indexOf(cur.activity) !== -1) cur.activity = '';
      cur.state = s.state;
      const w = (workersLive || []).find(x => (x.code || x.name) === s.key);
      const def = w ? wrkDefTimes(wrkDateVal(), w) : ['', ''];
      cur.t1 = wrkNormTime(s.t1) || def[0] || ''; cur.t2 = wrkNormTime(s.t2) || def[1] || '';
    }
    if(s.why && s.state !== 'ok') wrkWhy[kind].set(s.key, String(s.why).trim()); else wrkWhy[kind].delete(s.key);
    if(!cur.engineer) cur.engineer = wrkMe();
    wrkData[kind].set(s.key, cur);
    wrkDirty[kind].add(s.key); wrkGone[kind].delete(s.key);
    wrkSyncKids(kind, s.key, prevE);
    wshClose(document.getElementById('wshOv')); wsh = null;
    wrkRepaintList(s.key);
    shrToast('در فرم اعمال شد — برای ثبت نهایی، دکمهٔ ثبت پایین صفحه');
  }
  function wshDelete(){
    const s = wsh, kind = s.kind;
    const why = String(s.dwhy || '').trim();
    if(!why){ shrToast('دلیل حذف را انتخاب کنید'); return; }
    const old = wrkData[kind].get(s.key);
    if(!old || !wrkCanEditRow(old)) return;
    const snap = {cur: Object.assign({}, old), dirty: wrkDirty[kind].has(s.key), gone: wrkGone[kind].has(s.key)};
    if(old.id) wrkGone[kind].add(s.key);
    wrkDirty[kind].delete(s.key);
    wrkData[kind].delete(s.key);
    wrkWhy[kind].set(s.key, why);
    const key = s.key, nm = ((workersLive || []).find(x => (x.code || x.name) === key) || {}).name || '';
    wshClose(document.getElementById('wshOv')); wsh = null;
    wrkRepaintList();
    /* بازگردانی تا چند ثانیه */
    let t = document.getElementById('wshUndo');
    if(!t){ t = document.createElement('div'); t.id = 'wshUndo'; t.className = 'wsh-undo'; document.body.appendChild(t); }
    t.innerHTML = '<span>' + esc(nm) + ' از فهرست امروز حذف شد</span><button type="button">بازگردانی</button>';
    t.classList.add('on'); clearTimeout(t.__t); t.__t = setTimeout(() => t.classList.remove('on'), 6000);
    t.querySelector('button').onclick = () => {
      wrkData[kind].set(key, snap.cur);
      if(snap.dirty) wrkDirty[kind].add(key);
      if(!snap.gone) wrkGone[kind].delete(key);
      wrkWhy[kind].delete(key);
      t.classList.remove('on');
      wrkRepaintList(key);
    };
  }
  document.addEventListener('click', e => {
    const hb = e.target.closest('[data-whist]');
    if(hb){
      e.preventDefault(); e.stopPropagation();
      const k = wrkTab + '|' + hb.dataset.whist;
      if(wrkHistOpen.has(k)) wrkHistOpen.delete(k); else wrkHistOpen.add(k);
      const so = document.getElementById('wshOv');
      if(so && hb.closest('#wshOv')){ wshClose(so); wsh = null; }
      wrkRepaintList();
      const row = document.querySelector('#wrkListBox .wrow[data-wcode="' + CSS.escape(hb.dataset.whist) + '"]');
      if(row && hb.closest('.wsh-ov')) row.scrollIntoView({block:'center', behavior:'smooth'});
      return;
    }
    const ov = e.target.closest('.wsh-ov');
    if(!ov) {
      const sb = e.target.closest('[data-wsheet]');
      if(sb){ e.preventDefault(); e.stopPropagation(); wshOpen(wrkTab, sb.dataset.wsheet); }
      return;
    }
    if(e.target === ov || e.target.closest('[data-whclose], [data-wshx]')){ wshClose(ov); if(ov.id === 'wshOv') wsh = null; return; }
    if(!wsh || ov.id !== 'wshOv') return;
    const s = wsh;
    let b;
    if((b = e.target.closest('[data-wshst]'))){ if(s.state !== b.dataset.wshst){ s.state = b.dataset.wshst; s.why = ''; } }
    else if((b = e.target.closest('[data-wshtp]'))){ const p = b.dataset.wshtp.split('|'); s.t1 = p[0]; s.t2 = p[1]; }
    else if((b = e.target.closest('[data-wshwhy]'))){ s.why = s.why === b.dataset.wshwhy ? '' : b.dataset.wshwhy; }
    else if((b = e.target.closest('[data-wshewhy]'))){ s.ewhy = s.ewhy === b.dataset.wshewhy ? '' : b.dataset.wshewhy; }
    else if((b = e.target.closest('[data-wshdwhy]'))){ s.dwhy = s.dwhy === b.dataset.wshdwhy ? '' : b.dataset.wshdwhy; }
    else if((b = e.target.closest('[data-wshtab]'))){ const t = b.dataset.wshtab; s.tab = s.tab === t ? '' : t; s.u = t === 'bonus' ? 'ساعت' : 'روز'; s.n = t === 'bonus' ? 2 : 1; s.ewhy = ''; }
    else if((b = e.target.closest('[data-wshn]'))){ const st = s.u === 'ساعت' ? 1 : 0.5; s.n = Math.max(st, Math.min(30, Math.round((s.n + st * Number(b.dataset.wshn)) * 10) / 10)); }
    else if((b = e.target.closest('[data-wshu]'))){ s.u = b.dataset.wshu; if(s.u === 'ساعت') s.n = Math.max(1, Math.round(s.n)); }
    else if(e.target.closest('[data-wshapply]')){ wshApply(); return; }
    else if(e.target.closest('[data-wshdel]')){ wshDelete(); return; }
    else if((b = e.target.closest('[data-wshev]'))){
      b.disabled = true;
      wshSaveEv().catch(err => showDialog('err', 'ثبت نشد', friendlyErr(err))).finally(() => { b.disabled = false; });
      return;
    }
    else return;
    wshPaint();
  }, true);
  document.addEventListener('input', e => {
    if(!wsh || !e.target.closest('#wshOv')) return;
    const t = e.target;
    if(t.matches('[data-wshwhyin]')) wsh.why = t.value;
    else if(t.matches('[data-wshewhyin]')) wsh.ewhy = t.value;
    else if(t.matches('[data-wshdwhyin]')) wsh.dwhy = t.value;
    else if(t.matches('[data-wsht]')){ if(t.dataset.wsht === '1') wsh.t1 = t.value; else wsh.t2 = t.value; }
    else return;
    if(t.matches('[data-wshwhyin], [data-wshewhyin], [data-wshdwhyin]'))
      t.parentElement.querySelectorAll('.wsh-c.on').forEach(x => x.classList.remove('on'));
  });
  document.addEventListener('keydown', e => {
    if(e.key !== 'Escape') return;
    const ov = document.querySelector('.wsh-ov.on');
    if(ov){ wshClose(ov); if(ov.id === 'wshOv') wsh = null; }
  });
  const wrkGone = {daily: new Set(), ot: new Set()};   // سطرهای ثبت‌شده‌ای که برداشته شدند
  /* ساعت همیشه به شکل ۰۰:۰۰ ثبت می‌شود: «17» ← ۱۷:۰۰، «730» ← ۰۷:۳۰،
     «7.5» یا «7/30» ← ۰۷:۳۰. ورودی بی‌معنا خالی می‌شود. */
  function wrkNormTime(v){
    let x = toEn(String(v == null ? '' : v)).trim().replace(/[٫،,./\\\-\s]+/g, ':');
    if(!x) return '';
    let h, m = 0, mm;
    if((mm = x.match(/^(\d{1,2}):(\d{1,2})(?::\d{1,2})?$/))){ h = +mm[1]; m = +mm[2]; if(mm[2].length === 1) m = (mm[2] === '5') ? 30 : m * 10; }
    else if((mm = x.match(/^(\d{1,2})$/))){ h = +mm[1]; }
    else if((mm = x.match(/^(\d{1,2})(\d{2})$/))){ h = +mm[1]; m = +mm[2]; }
    else if((mm = x.match(/^(\d{1,2}):$/))){ h = +mm[1]; }
    else return '';
    if(h === 24 && m === 0) h = 0;
    if(h > 23 || m > 59) return '';
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }
  /* سطح «مدیریت کارگران» هم تغییرهایش بی‌واسطه اعمال می‌شود */
  const wrkIsAdmin = () => { try{ return can('crew.instant'); }catch(e){ return false; } };

  /* ساعت پیش‌فرض: روز عادی ۸ تا ۱۷، جمعه و تعطیل ۸ تا ۱۳،
     نگهبان شب ۲۰ تا ۸ صبح. */
  function wrkDefTimes(dateFa, w){
    if(wrkIsNight(w)) return ['20:00','08:00'];
    return isFridayFa(dateFa) ? ['08:00','13:00'] : ['08:00','17:00'];
  }
  function wrkDayLabel(dateFa){
    const pp = faParts(dateFa);
    if(!pp) return '';
    try{
      const g = j2g(pp[0], pp[1], pp[2]);
      const d = FA_DAYS[new Date(g[0], g[1] - 1, g[2]).getDay()];
      return d + (d === 'جمعه' ? ' — ساعت کاری ۸ تا ۱۳' : '');
    }catch(e){ return ''; }
  }
  /* مدت بین دو ساعت، با عبور از نیمه‌شب (نوبت شب) */
  function wrkHours(a, b){
    const pr = v => {
      const m = toEn(String(v || '')).match(/(\d{1,2})\s*[:.،]?\s*(\d{2})?/);
      if(!m) return null;
      const h = +m[1], mi = m[2] ? +m[2] : 0;
      if(h > 23 || mi > 59) return null;
      return h * 60 + mi;
    };
    const x = pr(a), y = pr(b);
    if(x == null || y == null) return null;
    let d = y - x; if(d <= 0) d += 24 * 60;
    return Math.round((d / 60) * 100) / 100;
  }
  const wrkFaTime = v => toFa(String(v || ''));
  /* بازهٔ دوم اضافه‌کاری (مثلاً ۱۷ تا ۱۹ و ۲۱ تا ۲۳)؛ در جدول ستون‌های t_start2/t_end2، در حافظه t3/t4 */
  function wrkOtX(o){ if(!o) return 0; const a = o.t_start2 || o.t3 || '', b = o.t_end2 || o.t4 || ''; return (a && b) ? (wrkHours(a, b) || 0) : 0; }
  window.wrkOtX = wrkOtX;
  const wrkOtH = c => { const h = wrkHours(c && c.t1, c && c.t2), x = wrkOtX(c); return (h == null && !x) ? null : Math.round(((h || 0) + x) * 100) / 100; };
  /* کارکرد روزانه: یک ساعت ناهار (۱۲ تا ۱۳) از بازه کم می‌شود — به اندازهٔ
     همپوشانی بازه با آن ساعت؛ ۸ تا ۱۷ یعنی ۸ ساعت کار. اضافه کاری کسر ندارد. */
  const WRK_LUNCH = [pmRule('lunchFrom', 12) * 60, (pmRule('lunchFrom', 12) + pmRule('lunchH', 1)) * 60];
  function wrkDayHours(a, b){
    const h = wrkHours(a, b);
    if(h == null) return h;
    const pr = v => { const m = toEn(String(v || '')).match(/(\d{1,2})\s*[:.،]?\s*(\d{2})?/); return m ? (+m[1]) * 60 + (m[2] ? +m[2] : 0) : null; };
    let x = pr(a), y = pr(b);
    if(x == null || y == null) return h;
    if(y <= x) y += 24 * 60;
    const ov = Math.max(0, Math.min(y, WRK_LUNCH[1]) - Math.max(x, WRK_LUNCH[0]));
    return Math.round(((y - x - ov) / 60) * 100) / 100;
  }

  /* ====== نسخه‌های فهرست کارگران ======
     فهرست کارگران و سمتشان در طول پروژه عوض می‌شود. هر بار که عوض
     شود یک «نسخه» تازه با تاریخ شروع خودش ساخته می‌شود و نسخهٔ قبلی
     یک روز قبلش بسته می‌شود. گزارش هر تاریخ، فهرستِ همان تاریخ را
     می‌بیند — پس گزارش‌های قدیمی با فهرست قدیمی می‌مانند. */

  /* یک روز عقب‌تر، شمسی */
  const FMD_C = new Map();
  function faMinusDay(fa){
    const c = FMD_C.get(fa); if(c !== undefined) return c;
    const r = faMinusDay0(fa); if(FMD_C.size > 5000) FMD_C.clear(); FMD_C.set(fa, r); return r;
  }
  function faMinusDay0(fa){
    const pp = faParts(fa);
    if(!pp) return '';
    try{
      const g = j2g(pp[0], pp[1], pp[2]);
      const d = new Date(g[0], g[1] - 1, g[2] - 1);
      const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate());
      const q = x => String(x).padStart(2,'0');
      return toFa(j[0] + '/' + q(j[1]) + '/' + q(j[2]));
    }catch(e){ return ''; }
  }
  const faCmp = (a2, b2) => {
    const x = faParts(a2), y = faParts(b2);
    if(!x || !y) return 0;
    return (x[0] - y[0]) || (x[1] - y[1]) || (x[2] - y[2]);
  };

  let wrkTableOk = true;      // جدول workers در پایگاه‌داده هست؟
  let wrkDbErr = '';          // آخرین خطای واقعی پایگاه‌داده، برای نشان دادن


  /* ====== بررسی دسترسی ======
     به‌جای حدس زدن، چهار کار واقعی روی جدول انجام می‌دهد و می‌گوید
     کدام‌یک شد و کدام نشد: خواندن، نوشتن، به‌روزرسانی و حذف. */
  async function wrkProbe(){
    const out = [];
    const step = async (name, fn) => {
      try{ const r = await fn(); out.push({name, ok:true, note:r || ''}); return r; }
      catch(e){ out.push({name, ok:false, note:String(e && e.message || e)}); return null; }
    };
    await step('خواندن جدول کارگران', async () => {
      const r = await supaFetch('workers?select=id&limit=1', {prefer:'return=representation'});
      return (r && r.length) ? 'جدول پر است' : 'جدول خالی است';
    });
    let pid = '';
    await step('نوشتن یک ردیف آزمایشی', async () => {
      const r = await supaFetch('workers', {
        method:'POST', prefer:'return=representation',
        body:[{code:'__probe__', name:'ردیف آزمایشی', sort:99999, active:false}]
      });
      pid = (r && r[0] && r[0].id) || '';
      return pid ? 'ثبت شد' : 'ثبت شد ولی ردیف برنگشت (خواندن محدود است)';
    });
    await step('به‌روزرسانی همان ردیف', async () => {
      const r = await supaFetch('workers?code=eq.__probe__', {
        method:'PATCH', prefer:'return=representation', body:{role:'آزمایشی'}
      });
      return (r && r.length) ? 'به‌روزرسانی شد' : 'هیچ ردیفی عوض نشد';
    });
    await step('پاک کردن ردیف آزمایشی', async () => {
      await supaFetch('workers?code=eq.__probe__', {method:'DELETE'});
      return 'پاک شد';
    });
    await step('جدول درخواست‌های تغییر', async () => {
      await supaFetch('worker_changes?select=id&limit=1', {prefer:'return=representation'});
      return 'در دسترس است';
    });
    return out;
  }

  /* ---- اطلاعات مالی کارگر: شماره شبا و تغییر دریافتی روزانه «از ماهِ … به بعد» ----
     در lists با نوع «مالی کارگر»:  کد کارگر¦{"iban":"IR…","ph":[{"m":"1405/08","p":12000000}]}
     دریافتی هر روز = آخرین تغییری که ماهش تا آن روز رسیده، وگرنه دریافتی پایهٔ خود کارگر. */
  const WF_KIND = 'مالی کارگر';
  const wf = {m: new Map(), t: 0};
  async function wfLoad(force){
    if(!force && wf.t && Date.now() - wf.t < 60000) return wf.m;
    try{ const R = await supaFetch('lists?kind=eq.' + encodeURIComponent(WF_KIND) + '&select=value', {prefer:'return=representation'});
      if(Array.isArray(R)){ wf.m.clear(); R.forEach(r => { const v = String(r.value || ''), i = v.indexOf('¦'); if(i < 1) return; try{ wf.m.set(v.slice(0, i), JSON.parse(v.slice(i + 1)) || {}); }catch(e){} }); wf.t = Date.now(); } }catch(e){}
    return wf.m;
  }
  const wfKeyOf = w => String((w && (w.code || w.pno || w.name)) || '');
  function wfApply(w){ const o = wf.m.get(wfKeyOf(w)) || {}; w.iban = o.iban || ''; w.holder = o.holder || ''; w.payMode = o.pm || ''; w.cash = +o.cash || 0; w.ph = Array.isArray(o.ph) ? o.ph.filter(x => x && x.m && +x.p > 0).sort((a, b) => String(a.m).localeCompare(String(b.m))) : []; }
  async function wfSave(w, o){
    const k = wfKeyOf(w); if(!k) return;
    await recDel(WF_KIND, k).catch(() => {});
    const v = {iban: o.iban || '', ph: (o.ph || []).filter(x => x && x.m && +x.p > 0)};
    /* صاحب حساب، نحوهٔ پرداخت (بانکی/نقدی/هر دو) و مبلغ نقدی آخر هر ماه؛ اگر داده نشده، همان قبلی می‌ماند */
    const old = wf.m.get(k) || {};
    v.holder = o.holder != null ? String(o.holder || '').trim() : (old.holder || '');
    v.pm = o.pm != null ? String(o.pm || '') : (old.pm || '');
    v.cash = o.cash != null ? (+o.cash || 0) : (+old.cash || 0);
    if(!v.holder) delete v.holder; if(!v.pm) delete v.pm; if(!v.cash) delete v.cash;
    if(v.iban || v.ph.length || v.holder || v.pm || v.cash) await recPut(WF_KIND, k, v, 'merge');
    wf.m.set(k, v); wfApply(w);
    try{ clearNetCache(); }catch(e){}
  }
  /* ماه شمسی «۱۴۰۵/۸» یا «1405-08» → «1405/08» */
  const wfMonth = v => { const m = toEn(String(v || '')).match(/(1[34]\d\d)\D+(\d{1,2})/); return m && +m[2] >= 1 && +m[2] <= 12 ? m[1] + '/' + String(+m[2]).padStart(2, '0') : ''; };
  const wfIban = v => { let x = toEn(String(v || '')).toUpperCase().replace(/[\s\-]/g, ''); if(/^\d{24}$/.test(x)) x = 'IR' + x; return x; };
  const wfIbanOk = x => !x || /^IR\d{24}$/.test(x);
  /* نام بانک از کد بانک در شبا (رقم‌های ۵ تا ۷) */
  const WF_BANKS = {'010':'مرکزی','011':'صنعت و معدن','012':'ملت','013':'رفاه','014':'مسکن','015':'سپه','016':'کشاورزی','017':'ملی','018':'تجارت','019':'صادرات','020':'توسعهٔ صادرات','021':'پست بانک','022':'توسعهٔ تعاون','051':'مؤسسهٔ توسعه','053':'کارآفرین','054':'پارسیان','055':'اقتصاد نوین','056':'سامان','057':'پاسارگاد','058':'سرمایه','059':'سینا','060':'مهر ایران','061':'شهر','062':'آینده','063':'انصار','064':'گردشگری','065':'حکمت','066':'دی','069':'ایران زمین','070':'رسالت','073':'کوثر','075':'ملل','078':'خاورمیانه','080':'نور','095':'ایران و ونزوئلا'};
  const wfBank = x => { x = wfIban(x); return /^IR\d{24}$/.test(x) ? (WF_BANKS[x.slice(4, 7)] || '') : ''; };
  window.wfBank = wfBank;
  function wrkPayAt(w, dateFa){
    if(!w) return 0;
    const m = String(toEn(dateFa || todayShamsi())).slice(0, 7).replace('-', '/');
    let p = Number(w.pay) || 0;
    (w.ph || []).forEach(x => { if(String(x.m) <= m) p = +x.p; });
    return p;
  }
  window.wrkPayAt = wrkPayAt;
  async function wrkLoadWorkers(force){
    if(workersAll.length && !force) return workersAll;
    let rows = null;
    wrkDbErr = '';
    try{
      rows = await supaFetch('workers?select=*&order=sort.asc', {prefer:'return=representation'});
      wrkTableOk = true;
    }catch(e){
      rows = null; wrkTableOk = false;
      wrkDbErr = String(e && e.message || e);
    }

    if(rows){
      workersFromDb = true;
      /* کارگرانِ جدا شده پاک نمی‌شوند؛ با نشان «جدا شده» در پایگاه‌داده
         می‌مانند و فقط از فرم‌های روزانه بیرون‌اند. */
      workersAll = rows.map(r => ({
        id: r.id, code: r.code || '', sort: r.sort || 9999,
        name: r.name || '', role: r.role || '', pno: r.personnel_no || '',
        left: r.active === false,
        joinDate: r.join_date || '', leftDate: r.left_date || '',
        periods: wrkNormPeriods(r.periods, r.join_date, r.left_date),
        pay: r.daily_pay == null ? '' : r.daily_pay,
        fine: r.fine_days == null ? '' : r.fine_days,
        fineNote: r.fine_note || '',
        shift: r.shift || 'day'
      }));
    }else{
      workersFromDb = false;
      workersAll = [];
    }
    try{ await wfLoad(); workersAll.forEach(wfApply); }catch(e){}
    workersAll.sort((a, b) => (a.sort || 9999) - (b.sort || 9999));
    workersAll = wrkOrderMasters(workersAll);
    wrkRefreshLive();
    return workersAll;
  }

  /* ====== چه کسی در یک روز مشخص در پروژه بوده ======
     تاریخ ورود و تاریخ خروجِ خودِ کارگر تصمیم می‌گیرد، نه چیز دیگری:
       • تاریخ ورود خالی  → از ابتدای پروژه بوده
       • تاریخ خروج خالی  → تا امروز هست
       • جدا شده و تاریخ خروج ندارد → در هیچ روزی نمی‌آید تا تاریخش
         نوشته شود؛ اینطوری کسی که تاریخ خروجش را نمی‌دانیم اشتباهی
         در فهرست امروز نمی‌نشیند. */
  /* ====== بازه‌های حضور ======
     یک کارگر ممکن است چند بار بیاید و برود. هر بازه یک «دور» است:
     {from, to}. «to» خالی یعنی هنوز هست. اگر ستون periods خالی باشد،
     از همان تاریخ ورود و خروجِ تکی ساخته می‌شود تا داده‌های قبلی
     دست‌نخورده بمانند. */
  function wrkNormPeriods(raw, jd, ld){
    let arr = raw;
    if(typeof arr === 'string'){ try{ arr = JSON.parse(arr || '[]'); }catch(e){ arr = []; } }
    if(!Array.isArray(arr)) arr = [];
    arr = arr.map(x => { const o = {from: (x && x.from) || '', to: (x && x.to) || ''}; if(x && x.role) o.role = String(x.role).trim(); return o; })
             .filter(x => x.from || x.to || x.role);
    if(!arr.length && (jd || ld)) arr = [{from: jd || '', to: ld || ''}];
    arr.sort((a, b) => {
      if(!a.from) return -1;
      if(!b.from) return 1;
      return faCmp(a.from, b.from);
    });
    return arr;
  }
  const wrkPeriodsOf = w => (w.periods && w.periods.length)
    ? w.periods
    : ((w.joinDate || w.leftDate) ? [{from: w.joinDate || '', to: w.leftDate || ''}] : []);
  /* آیا در این دور هنوز هست؟ آخرین دور، بدون تاریخ پایان */
  const wrkIsHere = w => {
    const ps = wrkPeriodsOf(w);
    if(!ps.length) return !w.left;
    return !ps[ps.length - 1].to;
  };

  function wrkOnDay(w, day){
    const d = day || wrkDateVal();
    const ps = wrkPeriodsOf(w);
    if(!ps.length) return !w.left;
    return ps.some(p2 => {
      if(p2.from && faCmp(d, p2.from) < 0) return false;
      if(p2.to) return faCmp(d, p2.to) <= 0;
      return !w.left || ps.length > 1;
    });
  }
  /* سمت کارگر در یک روز: اگر برای آن دور سمت جدا ثبت شده، همان؛ وگرنه سمت اصلی */
  function wrkRole(w, day){
    if(!w) return '';
    const d = day || wrkDateVal();
    const ps = wrkPeriodsOf(w);
    for(let i = ps.length - 1; i >= 0; i--){
      const p2 = ps[i];
      if(!p2.role) continue;
      if(p2.from && faCmp(d, p2.from) < 0) continue;
      if(p2.to && faCmp(d, p2.to) > 0) continue;
      return p2.role;
    }
    return w.role || '';
  }
  function wrkRefreshLive(){
    const d = wrkDateVal();
    workersLive = workersAll.filter(w => wrkOnDay(w, d));
  }

  /* هر «شاگردِ فلانی» بلافاصله زیر همان بنا می‌نشیند، هرجای فهرست که
     باشد — ترتیبِ بقیه دست نمی‌خورد. */
  /* شمارهٔ ترتیب برای کارگر تازه: درست بعد از آخرین هم‌سمتش (یا بعد
     از استادش، اگر شاگرد است)، وگرنه ته فهرست. */
  function wrkNextSort(role){
    const all = workersAll || [];
    const max = all.reduce((m, w) => Math.max(m, +w.sort || 0), 0);
    const r = String(role || '').trim();
    const m = r.match(/^\s*شاگرد\s+(.+)$/);
    const near = m
      ? all.filter(w => nameKey(w.name) === nameKey(m[1]))
      : all.filter(w => nameKey(w.role || '') === nameKey(r));
    if(!near.length) return max + 1;
    const after = near.reduce((v, w) => Math.max(v, +w.sort || 0), 0);
    return after + 1;
  }

  /* ====== ترتیب فهرست کارگران ======
     فهرست یک الگو دارد: هم‌سمت‌ها کنار هم، و هر شاگرد بلافاصله زیر
     استادش. کارگر تازه به انتهای جدول اضافه می‌شود؛ بدون این تابع،
     یک «بنا»ی تازه ته فهرست و جدا از بقیهٔ بناها می‌افتاد و الگو
     به‌هم می‌ریخت. اینجا هر کس سرِ جای خودش می‌نشیند. */
  function wrkOrderMasters(list){
    const kidRe = /^\s*شاگرد\s+(.+)$/;
    const isKid = w => kidRe.test(String(w.role || ''));
    const masterOf = w => {
      const m = String(w.role || '').match(kidRe);
      return m ? list.find(x => nameKey(x.name) === nameKey(m[1])) : null;
    };
    const kidsOf = master => list.filter(w => {
      const m = String(w.role || '').match(kidRe);
      return m && nameKey(m[1]) === nameKey(master.name);
    });

    /* ترتیب سمت‌ها همانی است که در فهرست فعلی هست: اولین باری که هر
       سمت دیده شده. پس چیدمانِ دست‌ساز حفظ می‌شود. */
    const roleSeq = [];
    list.forEach(w => {
      if(isKid(w)) return;
      const k = nameKey(w.role || '') || '—';
      if(roleSeq.indexOf(k) === -1) roleSeq.push(k);
    });

    const out = [], used = new Set();
    const push = w => {
      if(used.has(w)) return;
      out.push(w); used.add(w);
      kidsOf(w).forEach(k => { if(!used.has(k)){ out.push(k); used.add(k); } });
    };
    roleSeq.forEach(rk => {
      list.forEach(w => {
        if(used.has(w) || isKid(w)) return;
        if((nameKey(w.role || '') || '—') !== rk) return;
        push(w);
      });
    });
    /* شاگردی که استادش در فهرست نیست، و هر بازمانده‌ای */
    list.forEach(w => {
      if(used.has(w)) return;
      if(isKid(w) && masterOf(w)) return;
      push(w);
    });
    list.forEach(w => { if(!used.has(w)){ out.push(w); used.add(w); } });
    return out;
  }

  /* ====== شاگرد همراه استادش ======
     در فهرست، سمتِ شاگرد «شاگرد <نام استاد>» است (بنا، جوشکار، کارگر
     فنی و …). هر چه برای استاد نوشته شود — مسئول، شرح، محل، ساعت و
     وضعیت — برای شاگردش هم نوشته می‌شود؛ مگر شاگرد جدا به مهندس
     دیگری سپرده شده باشد. */
  const WRK_KID_RE = /^\s*شاگرد\s+(.+)$/;
  /* هر جفت استاد/شاگرد را ادمین می‌تواند در «گروه مشترک» جدا کند (lists «شاگرد جدا»، مقدار = کد شاگرد) */
  const wrkKidOff = k => !!(window.__wrkKidOff && window.__wrkKidOff.has(String(k.code || k.name)));
  function wrkKidsAll(w){
    if(!w || WRK_KID_RE.test(String(w.role || ''))) return [];
    return (workersLive || []).filter(k => {
      const m = String(k.role || '').match(WRK_KID_RE);
      return m && nameKey(m[1]) === nameKey(w.name);
    });
  }
  function wrkKidsOf(w){ return wrkKidsAll(w).filter(k => !wrkKidOff(k)); }
  /* گروه کاری مشترک — اگر برای یک سمت (مثلاً «تاور») روشن باشد، هر کاری که برای یکی از افراد آن سمت ثبت شود
     (مسئول، شرح، محل، ساعت) برای بقیهٔ همان سمت هم ثبت می‌شود؛ غایب‌ها و کسی که به مهندس دیگری سپرده شده دست نمی‌خورند.
     تنظیمش در lists («گروه کاری مشترک»، مقدار = نام سمت) برای همهٔ کاربران یکی است. */
  const WRK_GRP_KIND = 'گروه کاری مشترک';
  /* سمت‌های هم‌خانواده یک گروه‌اند: هر سمتی که «تاور» دارد (تاور، اپراتور تاور، تاورکرین…) = «تاورکرین» */
  const WRK_ROLE_FAM = [[/تاور/, 'تاورکرین']];
  const wrkRoleKey = r => { const t = String(r || '').replace(/\s+/g, ' ').trim(); for(const [re, k] of WRK_ROLE_FAM) if(re.test(t)) return k; return t; };
  /* مقدارهای ذخیره‌شدهٔ قبلی (مثلاً «تاور») هم با همین قاعده خوانده می‌شوند */
  const wrkGrpOn = r => { const G = window.__wrkGrp; if(!G || !G.size) return false; const k = wrkRoleKey(r); for(const v of G) if(wrkRoleKey(v) === k) return true; return false; };
  function wrkPeersOf(w){
    if(!w || WRK_KID_RE.test(String(w.role || ''))) return [];
    const r = wrkRoleKey(wrkRole(w)); if(!r || !wrkGrpOn(r)) return [];
    const me = w.code || w.name;
    return (workersLive || []).filter(k => (k.code || k.name) !== me && !WRK_KID_RE.test(String(k.role || '')) && wrkRoleKey(wrkRole(k)) === r);
  }
  /* سمت‌هایی که دست‌کم دو نفر دارند (نامزد گروه مشترک) */
  function wrkGrpRoles(){ const M = new Map(); (workersLive || []).forEach(w => { if(WRK_KID_RE.test(String(w.role || ''))) return; const r = wrkRoleKey(wrkRole(w)); if(!r) return; if(!M.has(r)) M.set(r, []); M.get(r).push(w); });
    return Array.from(M.entries()).filter(([, L]) => L.length >= 2).sort((a, b) => (wrkGrpOn(b[0]) - wrkGrpOn(a[0])) || b[1].length - a[1].length || a[0].localeCompare(b[0], 'fa')); }
  function wrkSyncKids(kind, masterKey, prevEng, noPeers){
    const w = (workersLive || []).find(x => (x.code || x.name) === masterKey);
    const kids = wrkKidsOf(w), peers = noPeers ? [] : wrkPeersOf(w);
    if(!kids.length && !peers.length) return [];
    const m = wrkData[kind].get(masterKey) || {};
    const changed = [];
    kids.forEach(k => {
      const kk = k.code || k.name;
      const c = wrkData[kind].get(kk) || {activity:'', engineer:'', zone:'', state:'ok', t1:'', t2:''};
      const follows = !c.engineer || nameKey(c.engineer) === nameKey(prevEng || '')
        || nameKey(c.engineer) === nameKey(m.engineer || '');
      if(!follows || !wrkCanEditRow(c)) return;
      if(!m.engineer){
        if(c.id) wrkGone[kind].add(kk);
        c.engineer = '';
      }else{
        c.engineer = m.engineer; c.activity = m.activity || ''; c.zone = m.zone || '';
        c.state = m.state || 'ok'; c.t1 = m.t1 || ''; c.t2 = m.t2 || '';
        wrkGone[kind].delete(kk);
      }
      wrkData[kind].set(kk, c);
      wrkDirty[kind].add(kk);
      changed.push(kk);
    });
    peers.forEach(k => {
      const kk = k.code || k.name;
      const c = wrkData[kind].get(kk) || {activity:'', engineer:'', zone:'', state:'ok', t1:'', t2:''};
      if(kind === 'daily' && c.state && c.state !== 'ok' && wrkStateOf(c.state).k === 'off') return;
      const follows = !c.engineer || nameKey(c.engineer) === nameKey(prevEng || '') || nameKey(c.engineer) === nameKey(m.engineer || '');
      if(!follows || !wrkCanEditRow(c)) return;
      if(!m.engineer){ if(!c.engineer) return; if(c.id) wrkGone[kind].add(kk); c.engineer = ''; }
      else{ c.engineer = m.engineer; c.activity = m.activity || ''; c.zone = m.zone || ''; c.t1 = m.t1 || ''; c.t2 = m.t2 || ''; if(!c.state) c.state = 'ok'; wrkGone[kind].delete(kk); }
      wrkData[kind].set(kk, c); wrkDirty[kind].add(kk); changed.push(kk);
      wrkSyncKids(kind, kk, prevEng, true).forEach(x => changed.push(x));
    });
    return changed;
  }
  /* هنگام تایپ، خانه‌های سطر شاگرد هم بی‌آنکه فهرست از نو کشیده شود پر می‌شوند */
  function wrkPaintKids(kind, keys){
    const box = document.getElementById('wrkListBox');
    if(!box) return false;
    let need = false;
    keys.forEach(kk => {
      const row = box.querySelector('.wrow[data-wcode="' + CSS.escape(kk) + '"]');
      const c = wrkData[kind].get(kk) || {};
      if(!row) return;
      if(!!c.engineer !== row.classList.contains('on') || !row.querySelector('.w-fields')){ need = true; return; }
      const set = (sel, v) => { const el = row.querySelector(sel); if(el && document.activeElement !== el) el.value = v; };
      set('[data-wact]', c.activity || '');
      { const z = row.querySelector('[data-wzone]'); if(z && z.type === 'hidden'){ if(z.value !== (c.zone || '') && !row.contains(document.activeElement)) need = true; } else set('[data-wzone]', c.zone || ''); }
      set('[data-wt1]', wrkFaTime(c.t1)); set('[data-wt2]', wrkFaTime(c.t2));
      const dur = row.querySelector('[data-wdur]'); const h = kind === 'ot' ? wrkOtH(c) : wrkDayHours(c.t1, c.t2);
      if(dur) dur.textContent = (h != null) ? toFa(h) + ' ساعت' : '';
    });
    return need;
  }

  let wrkDayAt = '';          // تاریخی که داده‌اش خوانده شده
  let wrkDayErr = '';         // خطای خواندن گزارش‌های همان روز؛ تا رفع نشود، ثبت بسته است تا ردیف دیگران رونویسی نشود
  async function wrkLoadDay(force){
    const d = wrkDateVal();
    /* عوض کردن زبانه نباید چیزی را که نوشته‌اید و هنوز ثبت نکرده‌اید
       دور بریزد؛ فقط با عوض شدن تاریخ یا بعد از ثبت، دوباره می‌خوانیم. */
    if(!force && wrkDayAt === d) return;
    wrkDayAt = d; wrkDayErr = '';
    wrkData.daily = new Map(); wrkData.ot = new Map(); wrkMat = []; wrkMatGone = new Set();
    ['daily', 'ot'].forEach(k => { wrkDirty[k].clear(); wrkGone[k].clear(); wrkWhy[k].clear(); });
    wrkEditing = new Set();
    wrkHistOpen.clear();
    wrkLog = new Map();
    try{
      const lg = await supaFetch('nudges?select=' + NUDGE_COLS + '&kind=eq.' + encodeURIComponent(WRK_LOG_KIND)
        + '&title=eq.' + encodeURIComponent(toEn(d)) + '&order=created_at.asc&limit=2000', {prefer:'return=representation'}) || [];
      lg.map(x => fromSupa('nudges', x)).forEach(r => {
        const k = String(pick(r,N.itemId) || '');
        if(!wrkLog.has(k)) wrkLog.set(k, []);
        const raw = String(pick(r,N.msg) || '');
        const ie = raw.indexOf(WRK_EV_SEP);
        if(ie !== -1){
          let ev = null; try{ ev = JSON.parse(raw.slice(ie + WRK_EV_SEP.length)); }catch(e2){}
          if(ev){ wrkLog.get(k).push({by: pick(r,N.from) || '', at: pick(r,N.time) || '', text: raw.slice(0, ie), prev: null, ev}); return; }
        }
        const ix = raw.indexOf(WRK_PREV_SEP);
        let prev = null;
        if(ix !== -1){ try{ prev = JSON.parse(raw.slice(ix + WRK_PREV_SEP.length)); }catch(e2){} }
        wrkLog.get(k).push({by: pick(r,N.from) || '', at: pick(r,N.time) || '', text: ix === -1 ? raw : raw.slice(0, ix), prev});
      });
      wrkLog.forEach(a => a.sort((x, y) => String(x.at).localeCompare(String(y.at))));
    }catch(e){}
    const q = '&date_fa=eq.' + encodeURIComponent(d);
    try{
      const rows = await supaFetch('worker_daily?select=*' + q, {prefer:'return=representation'});
      (rows || []).forEach(r => wrkData.daily.set(wrkRowKey(r), {
        activity: r.activity || '', engineer: r.engineer || '',
        zone: r.zone || '', state: r.state || 'ok', note: r.note || '',
        t1: r.t_in || '', t2: r.t_out || '', id: r.id, by: r.created_by || '', at: r.created_at || '', up: r.updated_at || '',
        orig: {activity: r.activity || '', engineer: r.engineer || '', zone: r.zone || '', state: r.state || 'ok', t1: r.t_in || '', t2: r.t_out || ''}
      }));
    }catch(e){ wrkDayErr = String(e && e.message || e) || 'daily'; }
    try{
      const rows = await supaFetch('worker_ot?select=*' + q, {prefer:'return=representation'});
      (rows || []).forEach(r => wrkData.ot.set(wrkRowKey(r), {
        activity: r.activity || '', engineer: r.engineer || '',
        zone: r.zone || '', state: 'ok',
        t1: r.t_start || '', t2: r.t_end || '', t3: r.t_start2 || '', t4: r.t_end2 || '', id: r.id, by: r.created_by || '', at: r.created_at || '', up: r.updated_at || '',
        orig: {activity: r.activity || '', engineer: r.engineer || '', zone: r.zone || '', state: 'ok', t1: r.t_start || '', t2: r.t_end || '', t3: r.t_start2 || '', t4: r.t_end2 || ''}
      }));
    }catch(e){ wrkDayErr = String(e && e.message || e) || 'ot'; }
    try{
      const rows = await supaFetch('material_move?select=*' + q + '&order=created_at.asc',
        {prefer:'return=representation'});
      wrkMat = (rows || []).map(r => {
        const sp = matSplitNote(r.note, r.method);
        return {
          id: r.id, material: r.material || '', qty: r.qty == null ? '' : r.qty,
          unit: r.unit || '', src: r.src || '', dst: r.dst || '',
          party: r.party || '', note: sp.note, method: sp.method, expert: r.expert || '',
          who: r.owner || ''
        };
      });
      if((rows || []).some(r => 'method' in r)) matMethodCol = true;
    }catch(e){}
    if(!wrkMat.length) wrkMat = [{material:'', qty:'', unit:'', src:'', dst:'', party:'', note:'', expert:'', who: wrkMe()}];
    wrkPrePick();
  }

  /* نگهبان، آبدارچی و نظافت هر روز سرِ کارند: اگر برای این تاریخ چیزی
     ثبت نشده، از اول به نام ادمین انتخاب‌شده می‌آیند تا کسی لازم نباشد
     هر روز دستی تیکشان بزند. */
  function wrkPrePick(){
    const d = wrkDateVal(), who = WRK_ADMIN();
    workersLive.forEach(w => {
      if(!wrkAutoPick(w)) return;
      const key = w.code || w.name;
      if(wrkData.daily.get(key)) return;
      const def = wrkDefTimes(d, w);
      wrkData.daily.set(key, {activity:'', engineer: who, zone:'', state:'ok',
        t1: def[0], t2: def[1], auto:true});
    });
  }

  async function wrkLoadPending(){
    try{
      wrkPending = await supaFetch(
        'worker_changes?select=*&state=eq.pending&order=created_at.asc',
        {prefer:'return=representation'}) || [];
    }catch(e){ wrkPending = []; }
  }

