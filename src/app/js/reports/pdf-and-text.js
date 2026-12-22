  /* ====== جای کار در دفتر فنی بعد از تازه‌سازی صفحه ======
     پنجره‌های باز، سطرهای باز فهرست و آخرین موردی که تغییر کرده، روی
     همین دستگاه نگه داشته می‌شوند. بعد از بارگذاری دوبارهٔ صفحه، همان‌ها
     باز می‌شوند و مورد تغییرکرده جلوی چشم می‌آید — نه یک صفحهٔ بسته. */
  (function admPlacePersist(){
    const KEY = 'siteLogM.admPlace.v1';
    const read = () => { try{ return JSON.parse(localStorage.getItem(KEY) || 'null'); }catch(e){ return null; } };
    const write = o => { try{ localStorage.setItem(KEY, JSON.stringify(o)); }catch(e){} };
    const save = (extra) => {
      if(!document.getElementById('adminView')) return;
      const snap = admSnapshot();
      const prev = read() || {};
      /* اگر کاربر همان موردِ تغییرکرده را خودش بست، دیگر باز نشود */
      let last = prev.last || null;
      if(last && last.id){
        const fr = document.querySelector('#adminView [data-afr="' + CSS.escape(String(last.id)) + '"]');
        if(fr && !fr.classList.contains('open')) last = null;
      }
      const secs = snap.open.filter(k => !document.querySelector('#adminView .rv[data-id="' + CSS.escape(k) + '"]'));
      write(Object.assign({open: secs, rows: [], at: Date.now(), last}, extra || {}));
    };
    // آخرین موردی که دستش خورده
    window.__admMarkEdited = (kind, id) => { const prev = read() || {}; prev.last = {kind, id: String(id), at: Date.now()}; write(prev); };
    document.addEventListener('click', e => {
      if(e.target.closest('#adminView [data-afr], #adminView .tcal-toggle, #adminView .nf-toggle, #adminView .adm-sec-head'))
        setTimeout(() => save(), 80);
    }, true);
    let restored = false;
    const inner = loadAdmin;
    loadAdmin = async function(){
      const r = await inner.apply(this, arguments);
      if(!restored){
        restored = true;
        const st = read();
        if(st && Date.now() - (st.at || 0) < 7 * 864e5){
          /* فقط پنجره‌های بخش‌ها برمی‌گردند، نه کارت‌های باز */
          const secOnly = k => !!(document.getElementById(k)
            || document.querySelector('#adminView .nf[data-new-kind="' + CSS.escape(k) + '"]'));
          try{ admRestore({open: (st.open || []).filter(secOnly)}); }catch(e){}
          /* فقط همان موردی که تازه (۳۰ دقیقهٔ اخیر) تغییر کرده، و فقط یک
             بار باز می‌شود. */
          const fresh = st.last && st.last.id && Date.now() - (st.last.at || 0) < 30 * 60000;
          const ids = new Set(fresh ? [String(st.last.id)] : []);
          if(!fresh) st.last = null;
          write(Object.assign({}, st, {rows: [], last: null}));
          ids.forEach(id => {
            const fr = document.querySelector('#adminView [data-afr="' + CSS.escape(id) + '"]');
            if(!fr) return;
            /* پنجرهٔ بخشِ آن مورد هم باز شود */
            let p = fr.parentElement;
            while(p && p.id !== 'adminView'){
              if(p.classList && (p.classList.contains('tcal') || p.classList.contains('nf')) && !p.classList.contains('open')) p.classList.add('open');
              p = p.parentElement;
            }
            try{ wrkOpenFastRow(fr, true); }catch(e){}
          });
          if(fresh){
            setTimeout(() => {
              const el = document.querySelector('#adminView [data-afr="' + CSS.escape(st.last.id) + '"]')
                || document.querySelector('#adminView .rv[data-id="' + CSS.escape(st.last.id) + '"]');
              if(el){ el.scrollIntoView({block:'center'}); el.classList.add('kp-flash'); setTimeout(() => el.classList.remove('kp-flash'), 1600); }
            }, 200);
          }
        }
      }else save();
      return r;
    };
  })();

  let tasksLoading = null;   // اگر بارگذاری در جریان است، همان را برمی‌گرداند

  async function loadTasks(){
    if(tasksLoading) return tasksLoading;
    tasksLoading = doLoadTasks();
    try{ return await tasksLoading; }
    finally{ tasksLoading = null; }
  }

  loadTasks = keepPlace('#panelTasks', loadTasks);

  async function doLoadTasks(){
    const box = document.getElementById('taskView');
    stashTaskFilters();   // وگرنه نوار مسئول و فیلترها با پاک شدن پنجره از بین می‌روند
    const btn = document.getElementById('loadTasks');
    if(btn) btn.disabled = true;
    if(!box.querySelector('[data-id], [data-task-id]')) box.innerHTML = '<div class="empty">در حال دریافت فعالیت‌ها...</div>';
    try{
      const [bundle] = await Promise.all([fetchBundle(normDate(dateInput.value) || todayShamsi()),
        loadTaskBlockers().catch(() => null)]);
      // بدون این، ستون مسئولین بررسی خالی است و ردیف‌های بررسی داخلی ساخته نمی‌شوند
      try{ await mergeReviewCols(bundle.admin); }catch(e){}
      try{ await prcLoad(); }catch(e){}          // تدارکات برای ردیف‌های «کارفرما»
      // wireFastEdit سطر را از rowMap می‌گیرد؛ بدون این، چیپ‌ها بی‌اثرند
      ['statements','contracts','minutes','letters'].forEach(k => {
        (bundle.admin && bundle.admin[k] || []).forEach(r => {
          const id = pick(r,AD.id); if(id) rowMap.setK(k.replace(/s$/, ''), id, r);
        });
      });
      let all = Array.isArray(bundle.tasks) ? bundle.tasks.slice() : [];
      tasksLoaded = true;
      all = all.concat(adminAsTasks(bundle.admin));
      if(!all.length){
        tasksAll = [];
        const tf0 = document.getElementById('taskFilterDrawer');
        if(tf0) tf0.style.display = 'none';
        stashTaskFilters(); box.innerHTML = '<div class="empty">در برگهٔ «لیست فعالیت» ردیفی ثبت نشده است.</div>';
        return;
      }
      tasksAll = all;
      buildTaskFilters();
      try{
        applyTaskFilters();
      }catch(err){
        stashTaskFilters(); box.innerHTML = '<div class="empty">نمایش فعالیت‌ها با خطا مواجه شد: '
          + esc(friendlyErr(err)) + '</div>';
      }
    }catch(e){
      stashTaskFilters(); box.innerHTML = '<div class="empty load-fail"><b>دریافت فعالیت‌ها انجام نشد</b>'
        + '<span>' + esc(friendlyErr(e)) + '</span>'
        + '<button type="button" class="mini go" data-retry="tasks">تلاش دوباره</button></div>';
    }finally{ if(btn) btn.disabled = false; }
  }
  // باز و بستهٔ پنجره‌های گزارش روزانه (فعالیت‌ها و موانع)
  /* دکمهٔ بازگشت به بالا */
  (function(){
    const btn = document.getElementById('toTop');
    if(!btn) return;
    /* ۸۵۴: دستهٔ لبه — از لبهٔ چپ بیرون می‌آید و پیشرفت صفحه را عمودی نشان می‌دهد */
    btn.classList.add('tt-edge');
    const fl = document.createElement('span'); fl.className = 'tt-fl'; fl.setAttribute('aria-hidden', 'true'); btn.insertBefore(fl, btn.firstChild);
    let tts = null, raf = 0, lastF = '', maxC = 0, maxT = 0;
    /* ارتفاع صفحه هر بار خوانده نمی‌شود (خواندن scrollHeight در فهرست‌های بلند چیدمان کل صفحه را وسط اسکرول اجبار می‌کرد) */
    const maxNow = () => { const t = performance.now(); if(!maxC || t - maxT > 1000){ maxT = t; maxC = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); } return maxC; };
    const onScroll = () => { raf = 0;
      const y = window.scrollY;
      const v = y > 400; if(v !== tts){ tts = v; btn.classList.toggle('show', v); }
      if(!v && lastF === 'scaleY(0.00)') return;
      const f = 'scaleY(' + Math.min(1, y / maxNow()).toFixed(2) + ')'; if(f !== lastF){ lastF = f; fl.style.transform = f; } };
    window.addEventListener('scroll', () => { if(!raf) raf = requestAnimationFrame(onScroll); }, {passive:true});
    window.addEventListener('resize', () => { maxC = 0; if(!raf) raf = requestAnimationFrame(onScroll); });
    onScroll();
    btn.addEventListener('click', () => window.scrollTo({top:0, behavior: (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth'}));
  })();

  // ورودی جست‌وجو و مرتب‌سازی گزارش نیروی انسانی
  document.getElementById('panelView').addEventListener('input', e => {
    if(e.target.id === 'hrSearch'){ hrQuery = e.target.value; hrFocus(); }
  });
  document.getElementById('panelView').addEventListener('change', e => {
    if(e.target.id === 'hrSort'){
      hrSort = e.target.value;
      if(lastDate) loadReports();
      return;
    }
    if(e.target.id === 'hrState' || e.target.id === 'hrDoc'){
      if(e.target.id === 'hrState') hrState = e.target.value;
      else hrDoc = e.target.value;
      markDrawer('hrFilterDrawer', (hrState ? 1 : 0) + (hrDoc ? 1 : 0));
      hrFocus();
      return;
    }
  });

  /* چیپ‌های وضعیت و «پاک کردن» فیلتر نیروی انسانی — هم داخل گزارش و هم در نوار ابزار بالای گزارش‌ها */
  function hrBarClick(e){
    { const ch = e.target.closest('[data-hrchip]');
      if(ch){ hrState = ch.dataset.hrchip; const s1 = document.getElementById('hrState'); if(s1) s1.value = hrState;
        document.querySelectorAll('#panelView [data-hrchip]').forEach(x => x.classList.toggle('on', x.dataset.hrchip === hrState));
        markDrawer('hrFilterDrawer', (hrState ? 1 : 0) + (hrDoc ? 1 : 0)); hrFocus(); return true; } }
    if(e.target.closest('#hrReset')){
      hrQuery = ''; hrState = ''; hrDoc = '';
      const inp0 = document.querySelector('#hrSearchDrawer .sd-in');
      if(inp0){ inp0.value = ''; const c0 = inp0.parentElement.querySelector('.sd-clear'); if(c0) c0.hidden = true; }
      markDrawer('hrFilterDrawer', 0);
      const sd = document.getElementById('hrSearchDrawer');
      if(sd){ sd.classList.remove('active'); const n0 = sd.querySelector('.fd-n'); if(n0) n0.textContent = ''; }
      const s1 = document.getElementById('hrState'); if(s1) s1.value = '';
      const s2 = document.getElementById('hrDoc');   if(s2) s2.value = '';
      hrFocus();
      return true;
    }
    return false;
  }
  document.getElementById('panelView').addEventListener('click', e => { if(e.target.closest && e.target.closest('#viewTb')) hrBarClick(e); });
  document.getElementById('reportView').addEventListener('click', e => {
    // فیلتر گزارش نیروی انسانی
    if(hrBarClick(e)) return;

    // پروفایل پیمانکار پیش از هر بررسی دیگری
    const hp0 = e.target.closest('[data-hrprof]');
    if(hp0){
      e.stopPropagation();
      if(hp0.dataset.hrprof) openContractorProfile(hp0.dataset.hrprof);
      return;
    }
    if(e.target.closest('.person')) return;


    // فیلتر پیمانکار روی نمودارهای بازه
    const rc = e.target.closest('[data-rc]');
    if(rc){
      rangeContractor = rc.dataset.rc || '';
      // کل خلاصه بازسازی می‌شود تا آمار و پیمانکاران و طبقات هم فیلتر شوند
      const box2 = document.getElementById('reportView');
      if(box2 && lastRange){
        const keepY = window.scrollY;
        box2.innerHTML = rangeSummaryHtml(lastRange.rows, lastRange.issues,
          lastRange.machines, lastRange.dates, lastRange.dateLabel);
        window.scrollTo(0, keepY);
        const sr = document.getElementById('secRange');
        if(sr){
          sr.classList.add('open');
          const a5 = sr.querySelector('.tt-arrow'); if(a5) a5.textContent = '▴';
          const rb = document.getElementById('rcBox');   // فهرست پیمانکاران باز بماند
          if(rb) rb.hidden = false;
          const rt = document.getElementById('rcToggle');
          const ra = rt && rt.querySelector('i');
          if(ra) ra.textContent = '▴';
        }
      }
      return;
    }

    // حالت نمودار پراکندگی نیرو در طبقات: همه / امانی / پیمانی
    const bm = e.target.closest('[data-bmode]');
    if(bm){
      bldMode = bm.dataset.bmode;
      const wrap = document.getElementById('visualChart');
      if(wrap){
        const sc = scrollParentOf(wrap);
        const keep = sc === window ? window.scrollY : sc.scrollTop;
        wrap.outerHTML = buildingHtml(lastRows || []);
        if(sc === window) window.scrollTo(0, keep); else sc.scrollTop = keep;
      }
      return;
    }

    // خواندن تعداد نفرات روی نمودار خطی
    const lh = e.target.closest('.lc-hit, .lc-dot');
    if(lh){
      const wrap = lh.closest('.lc-wrap');
      const i = lh.getAttribute('data-i');
      const d = wrap && wrap.querySelector('.lc-data[data-i="' + i + '"]');
      const out = wrap && wrap.querySelector('.lc-read');
      if(d && out){
        out.innerHTML = '<b>' + esc(d.dataset.d) + '</b>'
          + '<span class="lr tot">مجموع ' + toFa(d.dataset.t) + '</span>'
          + '<span class="lr am">امانی ' + toFa(d.dataset.a) + '</span>'
          + '<span class="lr pe">پیمانی ' + toFa(d.dataset.p) + '</span>';
        wrap.querySelectorAll('.lc-dot').forEach(c => c.classList.remove('on'));
        const dot = wrap.querySelector('.lc-dot[data-i="' + i + '"]');
        if(dot) dot.classList.add('on');
      }
      return;
    }

    // رفتن به صورت وضعیت از فهرست کوتاه داخل کارت پیمانکار
    const stm = e.target.closest('.stm[data-goto-id]');
    if(stm && stm.dataset.gotoId){
      try{ gotoAdminItem('statement', stm.dataset.gotoId, ''); }catch(e2){}
      return;
    }
    // پروفایل پیمانکار
    const hp = e.target.closest('[data-hrprof]');
    if(hp){
      if(hp.dataset.hrprof) openContractorProfile(hp.dataset.hrprof);
      return;
    }

    // باز و بستهٔ پنجره‌های داخل کارت پیمانکار — اجرایی و اداری با هم
    const hc = e.target.closest('.hr-col > .hc-head');
    if(hc){
      const col = hc.parentElement;
      const open = !col.classList.contains('open');
      setHrCols(col.closest('.hr-card'), open);
      return;
    }

    // باز و بستهٔ کارت پیمانکار
    const hh2 = e.target.closest('.hr-card > .hr-head');
    if(hh2){
      const card = hh2.parentElement;
      const open = card.classList.toggle('open');
      const a2 = hh2.querySelector('.hr-ar');
      if(a2) a2.textContent = open ? '▴' : '▾';
      // با باز شدن کارت، هر دو گزارش اجرایی و اداری باز می‌شوند
      if(open) setHrCols(card, true);
      return;
    }

    // پنجره‌های خلاصهٔ بازه و زیربخش‌هایشان
    const sp = e.target.closest('.sumpanel > .tcal-toggle');
    if(sp){
      const open = sp.parentElement.classList.toggle('open');
      const a2 = sp.querySelector('.tt-arrow');
      if(a2) a2.textContent = open ? '▴' : '▾';
      return;
    }
    const ssx = e.target.closest('.subsec > .subsec-head');
    if(ssx){
      const open = ssx.parentElement.classList.toggle('open');
      const a3 = ssx.querySelector('.ss-ar');
      if(a3) a3.textContent = open ? '▴' : '▾';
      return;
    }

    // نمای ساختمان
    const bv = e.target.closest('.bview > .tcal-toggle');
    if(bv){
      const open = bv.parentElement.classList.toggle('open');
      const ab = bv.querySelector('.tt-arrow');
      if(ab) ab.textContent = open ? '▴' : '▾';
      return;
    }

    const h = e.target.closest('.foldable > .eng-head, .foldable > .by');
    if(!h) return;
    const card = h.parentElement;
    const open = card.classList.toggle('open');
    const ar = h.querySelector('.eng-ar');
    if(ar) ar.textContent = open ? '▴' : '▾';
  });

  // باز و بستهٔ پنجرهٔ هر نفر در لیست فعالیت
  document.getElementById('taskView').addEventListener('click', e => {
    if(e.target.closest('.person')) return;   // کلیک روی نام یا عکس، پروفایل را باز می‌کند

    // نمای ساختمان
    const bv = e.target.closest('.bview > .tcal-toggle');
    if(bv){
      const open = bv.parentElement.classList.toggle('open');
      const ab = bv.querySelector('.tt-arrow');
      if(ab) ab.textContent = open ? '▴' : '▾';
      return;
    }

    // زیربخش‌های نوع فعالیت
    const ss = e.target.closest('.subsec > .subsec-head');
    if(ss){
      if(e.target.closest('[data-secjump]')){
        e.stopPropagation();
        jumpToSectionAlert(ss.parentElement);
        return;
      }
      const open = ss.parentElement.classList.toggle('open');
      const a2 = ss.querySelector('.ss-ar');
      if(a2) a2.textContent = open ? '▴' : '▾';
      return;
    }

    const h = e.target.closest('.foldable > .eng-head');
    if(!h) return;
    const card = h.parentElement;
    const open = card.classList.toggle('open');
    const ar = h.querySelector('.eng-ar');
    if(ar) ar.textContent = open ? '▴' : '▾';
  });

  function bar0Mark(b){ const bar = b.closest('.jump-bar'); if(bar) bar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }
  document.getElementById('taskJumpBar').addEventListener('click', e => {
    const b = e.target.closest('button[data-jumpt]');
    if(!b) return;
    const t = document.getElementById(b.dataset.jumpt);
    if(!t) return;
    /* پرش به یک دسته = همان کاشی؛ فقط همان دسته باز می‌شود */
    if(t.classList.contains('tkl-sec')){
      const tl = t.parentElement.querySelector('[data-tklv="' + t.dataset.tklsec + '"]');
      if(tl){ if(!tl.classList.contains('on')) tl.click(); else{ try{ scrollToSection(t); }catch(err){} } }
      bar0Mark(b); return;
    }
    /* اگر نفر داخل سطحِ بسته است، آن سطح هم باز می‌شود */
    if(t.classList.contains('tkl-sec') && !t.classList.contains('open')){ t.classList.add('open'); const tl0 = t.parentElement.querySelector('[data-tklv="' + t.dataset.tklsec + '"]'); if(tl0) tl0.classList.add('on'); }
    const lsec = t.closest('.tkl-sec'); if(lsec && !lsec.classList.contains('open')){ lsec.classList.add('open'); const tl = lsec.parentElement.querySelector('[data-tklv="' + lsec.dataset.tklsec + '"]'); if(tl) tl.classList.add('on'); }
    // با پرش از نوار بالا، همان بخش خودکار باز می‌شود
    if((t.classList.contains('foldable') || t.classList.contains('secp'))
       && !t.classList.contains('open')){
      t.classList.add('open');
      const ar = t.querySelector('.eng-ar') || t.querySelector('.tt-arrow');
      if(ar) ar.textContent = '▴';
    }
    scrollToSection(t);
  });
  buildPersonCombo('comboEngName', 'engineerName');
  buildPersonCombo('comboTaskWho', 'taskWho', () => { taskFocusWho = ''; loadTasks(); });
  document.getElementById('loadTasks').addEventListener('click', loadTasks);
  document.getElementById('taskWho').addEventListener('change', () => {
    if(!tasksAll.length) return;
    taskFilters.refresh();
    applyTaskFilters();
  });
  document.getElementById('fTaskReset').addEventListener('click', resetTaskView);

  // ---- خروجی PDF لیست فعالیت ----
  function tasksPdfHtml(list, who){
    const today = new Date(); today.setHours(0,0,0,0);
    let n = 0;
    const body = list.map(r => {
      n++;
      const st = taskStatus(r);
      const due = taskDue(r);
      const late = due && st.cls !== 'done' && due < today;
      return '<tr>'
        + '<td class="idx">' + toFa(n) + '</td>'
        + '<td>' + esc(pick(r,T.title) || '—') + '</td>'
        + '<td>' + esc([pick(r,T.m1), pick(r,T.m2)].filter(Boolean).join('، ') || '—') + '</td>'
        + '<td>' + esc(pick(r,T.side) || '—') + '</td>'
        + '<td>' + esc(pick(r,T.pos) || '—') + '</td>'
        + '<td class="c">' + esc(st.label) + '</td>'
        + '<td class="c">' + esc(taskDate(pick(r,T.start)) || '—') + '</td>'
        + '<td class="c">' + esc(taskDate(pick(r,T.due)) || '—') + (late ? ' *' : '') + '</td>'
        + '<td>' + (pick(r,T.blockers) ? (isNoteSide(r) ? 'توضیحات: ' : '') + esc(pick(r,T.blockers)) : '—') + '</td>'
        + '</tr>';
    }).join('');

    return '<div class="pr-head"><div><h1>لیست فعالیت' + (who ? ' — ' + esc(who) : '') + '</h1>'
      + '<div class="sub">TASK LIST</div></div>'
      + '<div class="pr-id">تاریخ چاپ: <b>' + esc(todayShamsi()) + '</b><br>تعداد: ' + toFa(list.length) + '</div></div>'
      + (list.length
        ? '<table class="pr">'
          + '<colgroup><col style="width:4%"><col style="width:23%"><col style="width:13%"><col style="width:10%">'
          + '<col style="width:9%"><col style="width:9%"><col style="width:9%"><col style="width:9%"><col style="width:14%"></colgroup>'
          + '<thead><tr><th class="idx">#</th><th>عنوان فعالیت</th><th>مسئول</th><th>طرف عملیات</th><th>موقعیت</th>'
          + '<th class="c">وضعیت</th><th class="c">تاریخ ابلاغ</th><th class="c">موعد اتمام</th><th>موانع فعلی</th>'
          + '</tr></thead><tbody>' + body + '</tbody></table>'
          + '<div class="pr-foot"><span>* موعد گذشته</span><span>' + esc(todayShamsi()) + '</span></div>'
        : '<div class="pr-none">فعالیتی ثبت نشده است.</div>');
  }

  (function(){
    const b = document.getElementById('tasksPdfBtn');
    if(!b) return;
    b.innerHTML = PDF_ICON;
    b.hidden = !isAdminUser();
  })();
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-tkpdf]');
    if(!b) return;
    const m = b.closest('details'); if(m) m.open = false;
    document.getElementById('tasksPdfBtn').click();
  });
  document.getElementById('tasksPdfBtn').addEventListener('click', () => {
    if(!lastTasks || !lastTasks.list.length){ showDialog('warn','داده‌ای نیست','اول فعالیت‌ها را نمایش دهید.'); return; }
    document.getElementById('printArea').innerHTML = tasksPdfHtml(lastTasks.list, lastTasks.who);
    const old = document.title;
    document.title = 'لیست فعالیت‌ها'
      + (lastTasks.who ? ' - ' + lastTasks.who : '')
      + ' - ' + toFa(todayShamsi()).replace(/\//g,'-');
    window.addEventListener('afterprint', () => { document.title = old; }, {once:true});
    window.print();
  });

  /* ====== خروجی PDF ====== */
  let lastRows = null, lastDate = '';

  function groupRows(rows, dayIssues, dayMachines){
    const groups = new Map(), issues = [], byC = new Map(), byZ = new Map();
    let tO = 0, tS = 0;
    rows.forEach(r => {
      const eng = pick(r,F.engineer) || 'گزارش‌دهنده ثبت‌نشده';
      const c = pick(r,F.contractor), o = num(pick(r,F.ostad)), s = num(pick(r,F.shagerd));
      const z = pick(r,F.zone), a = pick(r,F.activity), k = pick(r,F.skill);
      const z2 = pick(r,F.sub);
      if(!groups.has(eng)) groups.set(eng, {engineer:eng, rows:[], o:0, s:0, project:''});
      const g = groups.get(eng);
      g.project = g.project || pick(r,F.project);
      if(c || a){
        g.rows.push({c,k,o,s,z,z2,a}); g.o += o; g.s += s; tO += o; tS += s;
        if(c) { const cl = contractorLabel(c, k); byC.set(cl, (byC.get(cl)||0) + o + s); }
        if(z) byZ.set(z, (byZ.get(z)||0) + o + s);
      }
    });
    (dayIssues || []).forEach(r => issues.push({
      eng: pick(r,F.engineer), text: pick(r,I.text), zone: pick(r,I.zone), who: pick(r,I.who)
    }));
    const list = Array.from(groups.values()).sort((a,b) => a.engineer.localeCompare(b.engineer,'fa'));
    list.forEach(g => g.rows.sort(byZone));
    const machines = (dayMachines || []).map(r => ({
      eng: pick(r,F.engineer), name: pick(r,M.name), zone: pick(r,M.zone), sub: pick(r,M.sub)
    }));
    return {
      groups:list, issues, machines, tO, tS,
      cItems: Array.from(byC, ([label,value]) => ({label,value})).sort((a,b) => b.value-a.value),
      zItems: Array.from(byZ, ([label,value]) => ({label,value})).sort((a,b) => b.value-a.value),
      project: (list.find(g => g.project) || {}).project || ''
    };
  }

  function pdfHtml(m){
    const printedAt = todayShamsi();
    let n = 0;
    const body = m.groups.map(g => g.rows.map(r => {
      n++;
      return '<tr>'
        + '<td class="idx">'+toFa(n)+'</td>'
        + '<td>'+esc(r.c || '—')+'</td>'
        + '<td>'+esc(r.k || '—')+'</td>'
        + '<td>'+esc(g.engineer || '—')+'</td>'
        + '<td class="c">'+toFa(r.o)+'</td>'
        + '<td class="c">'+toFa(r.s)+'</td>'
        + '<td class="c"><b>'+toFa(r.o + r.s)+'</b></td>'
        + '<td class="c">'+esc(r.z || '—')+'</td>'
        + '<td class="c">'+esc(r.z2 || '—')+'</td>'
        + '<td>'+esc(r.a || '—')+'</td>'
        + '</tr>';
    }).join('')).join('');

    let h = '<div class="pr-head">'
      + '<div class="pr-logo"><svg viewBox="0 0 32 32" fill="none">'
      + '<rect x="1" y="1" width="30" height="30" rx="8" stroke="#000" stroke-width="1.5"/>'
      + '<path d="M7 24V13.5l7-4.5 7 4.5V24" stroke="#000" stroke-width="1.8" stroke-linejoin="round"/>'
      + '<path d="M14 24v-5.5h4V24" stroke="#000" stroke-width="1.8"/></svg></div>'
      + '<div>'
      + '<h1>گزارش روزانه پروژه'+(m.project ? ' — '+esc(m.project) : '')+'</h1>'
      + '<div class="sub">DAILY SITE REPORT</div></div>'
      + '<div class="pr-id">تاریخ گزارش: <b>'+esc(m.date)+'</b><br>تاریخ چاپ: '+esc(printedAt)+'</div></div>';

    h += m.adminOnly
      ? '<div class="pr-meta"><div>پروژه<b>'+esc(m.project || '—')+'</b></div>'
        + '<div>تاریخ گزارش<b>'+esc(m.date)+'</b></div></div>'
      : '<div class="pr-meta">'
        + '<div>پروژه<b>'+esc(m.project || '—')+'</b></div>'
        + '<div>مجموع نفرات<b>'+toFa(m.tO + m.tS)+'</b></div>'
        + '<div>استادکار / شاگرد<b>'+toFa(m.tO)+' / '+toFa(m.tS)+'</b></div>'
        + '</div>';

    if(m.adminOnly){
      h = h.replace('گزارش روزانه پروژه', 'گزارش اداری پروژه');
    }
    h += m.adminOnly ? '' : '<h2 class="pr-t">۱ — نفرات و شرح فعالیت</h2>';
    h += m.adminOnly ? '' : (n === 0 ? '<div class="pr-none">فعالیتی ثبت نشده است.</div>' :
      '<table class="pr">'
      + '<colgroup>'
      + '<col style="width:4%"><col style="width:12%"><col style="width:10%"><col style="width:12%">'
      + '<col style="width:6%"><col style="width:6%"><col style="width:5%">'
      + '<col style="width:7%"><col style="width:10%"><col style="width:28%">'
      + '</colgroup>'
      + '<thead><tr>'
      + '<th class="idx">#</th><th>پیمانکار</th><th>تخصص</th>'
      + '<th>گزارش‌دهنده</th>'
      + '<th class="c">استادکار</th><th class="c">شاگرد</th><th class="c">جمع</th><th class="c">محل</th><th class="c">محل جزء</th><th>شرح فعالیت</th>'
      + '</tr></thead><tbody>'+body+'</tbody>'
      + '<tfoot><tr><td colspan="4">جمع کل</td>'
      + '<td class="c">'+toFa(m.tO)+'</td><td class="c">'+toFa(m.tS)+'</td>'
      + '<td class="c"><b>'+toFa(m.tO+m.tS)+'</b></td>'
      + '<td class="c" colspan="3">'+toFa(m.tO+m.tS)+' نفر</td></tr></tfoot></table>');

    h += m.adminOnly ? '' : '<h2 class="pr-t">۲ — مشکلات و موانع</h2>';
    if(!m.adminOnly && m.issues.length){
      const byEng = new Map();
      m.issues.forEach(i => {
        const k = i.eng || 'گزارش‌دهنده ثبت‌نشده';
        if(!byEng.has(k)) byEng.set(k, []);
        byEng.get(k).push(i);
      });
      h += Array.from(byEng, ([eng, list]) => {
        list.sort((a,b) => byZone({z:a.zone, c:a.text}, {z:b.zone, c:b.text}));
        return '<div class="pr-eng">'+esc(eng)+'</div>'
          + list.map((i,k) =>
              '<div class="pr-iss-row"><span class="n">'+toFa(k+1)+'.</span>'
              + '<span>'+esc(i.text)
              + ((i.zone || i.who) ? ' <span class="who">'+esc(issueMetaText(i).trim())+'</span>' : '')
              + '</span></div>').join('');
      }).join('');
    }else if(!m.adminOnly){
      h += '<div class="pr-none">موردی ثبت نشده است.</div>';
    }

    if(!m.adminOnly && m.machines && m.machines.length){
      h += '<h2 class="pr-t">۳ — ماشین‌آلات</h2>';
      h += m.machines.map((mm,k) =>
        '<div class="pr-iss-row"><span class="n">'+toFa(k+1)+'.</span>'
        + '<span>'+esc(mm.name)
        + ((mm.zone || mm.sub) ? ' <span class="who">('
            + esc([mm.zone ? 'محل: '+mm.zone : '', mm.sub ? 'موقعیت: '+mm.sub : ''].filter(Boolean).join('، '))
            + ')</span>' : '')
        + (mm.eng ? ' <span class="who">— '+esc(mm.eng)+'</span>' : '')
        + '</span></div>').join('');
    }

    if(!m.adminOnly && m.bars){
      h += '<h2 class="pr-t">مقایسهٔ نفرات هر پیمانکار با روز قبل</h2>'
        + '<div class="pr-bars">' + barsContractors(m.bars.today, m.bars.prev, m.bars.only) + '</div>';
    }

    if(!m.adminOnly && (m.cItems.length || m.zItems.length)){
      h += '<h2 class="pr-t">۴ — توزیع نفرات</h2><div class="pr-charts">'
        + '<div class="b"><h4>به تفکیک پیمانکار</h4>'+donut(m.cItems,'نفر')+'</div>'
        + '<div class="b"><h4>به تفکیک محل کارکرد</h4>'+donut(m.zItems,'نفر')+'</div>'
        + '</div>';
    }

    if(m.admin){
      const A = m.admin;
      const any = ['statements','contracts','minutes','letters'].some(k => (A[k] || []).length);
      if(any){
        h += '<h2 class="pr-t">'+(m.adminOnly ? 'گزارش مالی و اداری' : '۵ — گزارش مالی و اداری')+'</h2>';
        h += adminPdfBody(A);
      }
    }

    h += m.adminOnly
      ? '<div class="pr-sign simple"><div>تهیه‌کننده — امضا</div><div>امور قراردادها — امضا</div><div>مدیر پروژه — امضا</div></div>'
      : '<div class="pr-sign simple"><div>تهیه‌کنندهٔ گزارش — امضا</div><div>سرپرست کارگاه — امضا</div><div>مدیر پروژه — امضا</div></div>';
    h += '<div class="pr-foot"><span>گزارش روزانه کارگاه — '+esc(m.project || '')+'</span><span>'+esc(m.date)+'</span></div>';
    return h;
  }

  // بخش اداری در خروجی چاپی — با نمودار، مطالبات و فهرست گروه‌بندی‌شده
  function adminPdfBody(A){
    const notifyCount = (rows, keys) => {
      const m = new Map();
      (rows || []).forEach(r => { const v = pick(r,keys) || 'بدون وضعیت'; m.set(v, (m.get(v)||0)+1); });
      return Array.from(m, ([label,value]) => ({label, value})).sort((a,b) => b.value - a.value);
    };
    const cItems = notifyCount(A.contracts, AD.cNotify);
    const sItems = notifyCount(A.statements, AD.sNotify);

    let totalRest = 0, totalAmount = 0, totalPaid = 0;
    const byParty = new Map();
    stLive(A.statements || []).forEach(r => {
      const party = pick(r,AD.sParty) || pick(r,AD.sName) || 'نامشخص';
      const amount = moneyNum(pick(r,AD.sAmount));
      const paid = paidOf(r);
      const done = isPaid(r);
      const rest = done ? 0 : Math.max(amount - paid, 0);
      const dl = done ? null : daysSince(pick(r,AD.sDate));
      totalAmount += amount; totalPaid += paid; totalRest += rest;
      if(!byParty.has(party)) byParty.set(party, {party, amount:0, paid:0, rest:0, count:0, open:0, maxDelay:0});
      const o = byParty.get(party);
      o.amount += amount; o.paid += paid; o.rest += rest; o.count++;
      if(!done) o.open++;
      if(dl != null && dl > o.maxDelay) o.maxDelay = dl;
    });
    const rec = Array.from(byParty.values()).sort((a,b) => b.rest - a.rest);

    let h = '<div class="pr-meta">'
      + '<div>نامه‌های ارسالی<b>'+toFa((A.letters||[]).length)+'</b></div>'
      + '<div>قراردادها<b>'+toFa((A.contracts||[]).length)+'</b></div>'
      + '<div>صورت وضعیت‌ها<b>'+toFa((A.statements||[]).length)+'</b></div>'
      + '<div>مطالبات<b>'+money(totalRest)+'</b></div>'
      + '</div>';

    h += '<h2 class="pr-t">تفکیک وضعیت ابلاغ</h2>'
      + '<div class="pr-charts">'
      + '<div class="b"><h4>قراردادها</h4>'+donut(cItems,'مورد')+'</div>'
      + '<div class="b"><h4>صورت وضعیت‌ها</h4>'+donut(sItems,'مورد')+'</div>'
      + '</div>';

    h += '<h2 class="pr-t">مطالبات و تطویل پرداخت</h2>';
    h += rec.length
      ? '<table class="pr"><thead><tr><th>طرف قرارداد</th><th class="c">تعداد</th><th class="c">باز</th>'
        + '<th class="c">مبلغ کل</th><th class="c">پرداختی</th><th class="c">مانده</th>'
        + '<th class="c">بیشترین تطویل</th></tr></thead><tbody>'
        + rec.map(x => '<tr><td>'+esc(x.party)+'</td>'
            + '<td class="c">'+toFa(x.count)+'</td>'
            + '<td class="c">'+toFa(x.open)+'</td>'
            + '<td class="c">'+money(x.amount)+'</td>'
            + '<td class="c">'+money(x.paid)+'</td>'
            + '<td class="c"><b>'+money(x.rest)+'</b></td>'
            + '<td class="c">'+(x.maxDelay ? toFa(x.maxDelay)+' روز' : '—')+'</td></tr>').join('')
        + '</tbody><tfoot><tr><td>جمع کل</td><td class="c">—</td><td class="c">—</td>'
        + '<td class="c">'+money(totalAmount)+'</td>'
        + '<td class="c">'+money(totalPaid)+'</td>'
        + '<td class="c"><b>'+money(totalRest)+'</b></td><td class="c">—</td></tr></tfoot></table>'
      : '<div class="pr-none">صورت وضعیتی ثبت نشده است.</div>';

    const kinds = [['statement', A.statements], ['contract', A.contracts],
                   ['minute', A.minutes], ['letter', A.letters]];
    kinds.forEach(([k, listRaw]) => {
      const list = sortAdmin(k, listRaw || []);
      if(!list.length) return;
      h += '<h2 class="pr-t">'+KIND_LABEL[k]+'</h2>';
      const byStatus = new Map();
      list.forEach(r => {
        const st = admNotify(k, r) || 'بدون وضعیت';
        if(!byStatus.has(st)) byStatus.set(st, []);
        byStatus.get(st).push(r);
      });
      Array.from(byStatus.keys())
        .sort((a,b) => notifyRank(a === 'بدون وضعیت' ? '' : a) - notifyRank(b === 'بدون وضعیت' ? '' : b))
        .forEach(st => {
          h += '<div class="pr-eng">'+esc(st)+' — '+toFa(byStatus.get(st).length)+' مورد</div>';
          h += byStatus.get(st).map((r,i) => {
            const dl = daysSince(admSentDate(k, r));
            const dlTxt = dl == null ? '' : toFa(dl) + ' روز از ارسال';
            let line = '';
            if(k === 'statement'){
              line = [pick(r,AD.sName), pick(r,AD.sNo) && 'صورت وضعیت ' + pick(r,AD.sNo), pick(r,AD.sParty),
                      pick(r,AD.sAmount) && 'مبلغ ' + moneyFa(pick(r,AD.sAmount)),
                      paidOf(r) && 'پرداختی ' + moneyFa(paidOf(r)),
                      isPaid(r) ? 'پرداخت شده' : 'پرداخت‌نشده',
                      admDate(pick(r,AD.sDate)), dlTxt].filter(Boolean).join(' — ');
            }else if(k === 'contract'){
              line = [pick(r,AD.cTitle), pick(r,AD.cNo) && 'شماره ' + pick(r,AD.cNo), pick(r,AD.cParty),
                      pick(r,AD.cAmount) && 'مبلغ ' + moneyFa(pick(r,AD.cAmount)),
                      pick(r,AD.cPaid) && 'پرداختی ' + moneyFa(pick(r,AD.cPaid)),
                      admDate(pick(r,AD.cDate)), dlTxt].filter(Boolean).join(' — ');
            }else if(k === 'minute'){
              line = [pick(r,AD.mSubject), pick(r,AD.mText), pick(r,AD.mOwner) && 'مسئول ' + pick(r,AD.mOwner),
                      admDate(pick(r,AD.mDate))].filter(Boolean).join(' — ');
            }else{
              line = [pick(r,AD.lSubject), pick(r,AD.lNo) && 'شماره ' + pick(r,AD.lNo), pick(r,AD.lParty),
                      admDate(pick(r,AD.lDate)), dlTxt].filter(Boolean).join(' — ');
            }
            return '<div class="pr-iss-row"><span class="n">'+toFa(i+1)+'.</span><span>'+esc(line)+'</span></div>';
          }).join('');
        });
    });
    return h;
  }

  function openPrint(model){
    document.getElementById('printArea').innerHTML = pdfHtml(model);
    const old = document.title;
    document.title = 'گزارش روزانه'
      + (model.project ? ' - ' + model.project : '')
      + ' - ' + toFa(model.date || '').replace(/\//g,'-');
    window.addEventListener('afterprint', () => { document.title = old; }, {once:true});
    window.print();
  }

  // مدل خروجی از روی اطلاعات فعلی فرم
  function formModel(){
    const raw = collect();
    const rows = raw.contractors.filter(c => c.name || c.activity)
      .map(c => ({c:c.name, k:c.skill, o:num(c.ostad), s:num(c.shagerd), z:c.zone, z2:c.sub, a:c.activity}));
    rows.sort(byZone);
    const formIssues = [];
    (raw.issues || []).forEach(it => {
      String(it.text || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean)
        .forEach(t => formIssues.push({text:t, zone: it.zone || '', who: it.who || ''}));
    });
    const formMachines = (raw.machines || []).filter(m => m.name);
    const byC = new Map(), byZ = new Map();
    let tO = 0, tS = 0;
    rows.forEach(r => {
      tO += r.o; tS += r.s;
      if(r.c) byC.set(r.c, (byC.get(r.c)||0) + r.o + r.s);
      if(r.z) byZ.set(r.z, (byZ.get(r.z)||0) + r.o + r.s);
    });
    return {
      date: normDate(raw.date) || raw.date,
      project: raw.project,
      groups: [{engineer: raw.engineer, rows}],
      issues: formIssues.map(t => Object.assign({eng: raw.engineer}, t)),
      machines: formMachines.map(m => ({eng: raw.engineer, name:m.name, zone:m.zone || '', sub:m.sub || ''})),
      tO, tS,
      cItems: Array.from(byC, ([label,value]) => ({label,value})).sort((a,b) => b.value-a.value),
      zItems: Array.from(byZ, ([label,value]) => ({label,value})).sort((a,b) => b.value-a.value)
    };
  }
  function loadedModel(){
    if(!lastRows && !lastAdminDay) return null;
    const m = groupRows(lastRows || [], lastIssues, lastMachines);
    m.date = lastDate || normDate(dateInput.value) || todayShamsi();
    if(!m.project) m.project = document.getElementById('projectName').value.trim();
    const vk = document.getElementById('viewKind').value;
    // نمودار میله‌ای مقایسهٔ پیمانکاران برای چاپ
    if(vk !== 'admin' && lastRows && lastRows.length){
      const byC2 = new Map();
      lastRows.forEach(r => {
        const c = pick(r,F.contractor);
        if(!c) return;
        byC2.set(c, (byC2.get(c) || 0) + num(pick(r,F.ostad)) + num(pick(r,F.shagerd)));
      });
      m.bars = {
        today: byC2,
        prev: (prevStats && prevStats.byContractor) ? prevStats.byContractor : new Map(),
        only: document.getElementById('fContractor') ? document.getElementById('fContractor').value : ''
      };
    }
    if(vk !== 'daily') m.admin = filterAdminDay(lastAdminDay);
    if(vk === 'admin' || vk === 'dcc') m.adminOnly = true;
    return m;
  }

  document.getElementById('copyDockBtn').addEventListener('click', e => {
    const m = formModel();
    if(m) copyText(reportText(m), e.currentTarget);
  });
  document.addEventListener('click', e => {
    if(!e.target) return;
    const expBtn = e.target.closest('#pdfViewBtn, #xlsViewBtn, #copyViewBtn');
    if(expBtn){
      const m = loadedModel();
      if(!m) return;
      if(expBtn.id === 'pdfViewBtn') openPrint(m);
      else if(expBtn.id === 'xlsViewBtn') exportExcel(m);
      else copyText(reportText(m), expBtn);
    }
  });

  /* ====== متن گزارش برای ارسال در گروه ====== */
  function reportText(m){
    const L = [];
    L.push('گزارش روزانه کارگاه');
    if(m.project) L.push('پروژه: ' + m.project);
    L.push('تاریخ: ' + m.date);
    const engs = m.groups.map(g => g.engineer).filter(Boolean);
    if(engs.length) L.push((engs.length > 1 ? 'گزارش‌دهندگان: ' : 'مهندس: ') + engs.join('، '));
    L.push('');
    L.push('— نفرات و فعالیت‌ها —');
    let n = 0;
    m.groups.forEach(g => {
      if(m.groups.length > 1 && g.engineer) L.push('◾ ' + g.engineer + ':');
      g.rows.forEach(r => {
        n++;
        let head = toFa(n) + ') ' + (r.c || 'بدون نام');
        if(r.k) head += ' — ' + r.k;
        const cnt = [];
        if(r.o) cnt.push('استادکار ' + toFa(r.o));
        if(r.s) cnt.push('شاگرد ' + toFa(r.s));
        if(cnt.length) head += ' | ' + cnt.join(' / ');
        if(r.z) head += ' | محل: ' + r.z;
        if(r.z2) head += ' | جزء: ' + r.z2;
        L.push(head);
        if(r.a) L.push('    شرح: ' + r.a);
      });
    });
    L.push('');
    L.push('مجموع نفرات: ' + toFa(m.tO + m.tS) + ' (استادکار ' + toFa(m.tO) + ' / شاگرد ' + toFa(m.tS) + ')');
    L.push('');
    if(m.machines && m.machines.length){
      L.push('— ماشین‌آلات —');
      m.machines.forEach((mm,k) => L.push(toFa(k+1) + ') ' + machineText(mm)));
      L.push('');
    }
    L.push('— مشکلات و موانع —');
    if(m.issues.length) m.issues.forEach((i,k) =>
      L.push(toFa(k+1) + ') ' + i.text + issueMetaText(i)
        + ((m.groups.length > 1 && i.eng) ? ' — ' + i.eng : '')));
    else L.push('موردی گزارش نشده است.');
    return L.join('\n');
  }

  async function copyText(text, btn){
    let ok = false;
    try{
      await navigator.clipboard.writeText(text);
      ok = true;
    }catch(e){
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0;';
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      try{ ok = document.execCommand('copy'); }catch(e2){ ok = false; }
      ta.remove();
    }
    if(btn){
      // اگر دکمه نشانه دارد، فقط متنش عوض می‌شود تا آیکن پاک نشود
      const tx = btn.querySelector('.db-tx') || btn;
      const old = tx.textContent;
      tx.textContent = ok ? 'کپی شد ✓' : 'کپی نشد';
      setTimeout(() => { tx.textContent = old; }, 2000);
    }
    if(!ok) prompt('متن گزارش را از اینجا کپی کنید:', text);
  }

  document.getElementById('copyFormBtn').addEventListener('click', e => {
    const m = formModel();
    if(m) copyText(reportText(m), e.currentTarget);
  });

  /* ====== خروجی اکسل ====== */
  function sheetData(m){
    const acts = [['ردیف','تاریخ','پروژه','گزارش‌دهنده','پیمانکار','تخصص','استادکار','شاگرد','جمع نفرات','محل کارکرد','محل جزء','شرح فعالیت']];
    let n = 0;
    m.groups.forEach(g => g.rows.forEach(r => {
      n++;
      acts.push([n, m.date, m.project || '', g.engineer || '', r.c || '', r.k || '', r.o, r.s, r.o + r.s, r.z || '', r.z2 || '', r.a || '']);
    }));
    acts.push([]);
    acts.push(['', '', '', '', 'جمع کل', '', m.tO, m.tS, m.tO + m.tS, '', '', '']);
    const iss = [['ردیف','تاریخ','گزارش‌دهنده','شرح مانع','محل مشکل','پیمانکار مربوطه']];
    m.issues.forEach((i,k) => iss.push([k+1, m.date, i.eng || '', i.text, i.zone || '', i.who || '']));
    const mac = [['ردیف','تاریخ','گزارش‌دهنده','ماشین‌آلات','محل کارکرد','محل جزء']];
    (m.machines || []).forEach((mm,k) => mac.push([k+1, m.date, mm.eng || '', mm.name, mm.zone || '', mm.sub || '']));
    return {acts, iss, mac};
  }

