  /* ---------- رویدادها ---------- */
  (function wrkInit(){
    const caps = document.getElementById('wModeCaps');
    const wcaps = document.getElementById('wrkTabs');
    const area = document.getElementById('wrkArea');
    const body = document.getElementById('wrkBody');
    if(!caps || !area) return;

    /* زبانهٔ «اطلاعات پیمانکاران» فقط برای ادمین و کسی که دسترسی ویرایش تماس دارد */
    const ctdW = document.getElementById('ctdWrite');
    const crTabsBlk = document.getElementById('crewTabsBlk'), crTabs = document.getElementById('crewTabs');
    let crTab = 'rep';
    try{ segInit(crTabs, '.kcap', el => el.classList.contains('on')); }catch(e){}
    /* اطلاعات پیمانکاران فقط در «پروندهٔ پیمانکاران» است؛ اینجا فقط گزارش روزانه */
    const crewOk = () => false;
    function crewTabApply(on){
      /* ورود گروهی با اکسل (گزارش‌های سابق) فقط برای ادمین */
      try{ const wx = document.getElementById('secWX'); if(wx) wx.classList.toggle('adm-on', isAdminUser()); }catch(e){}
      const ok = crewOk();
      const tab = (on && ok) ? crTab : 'rep';
      if(crTabsBlk){ crTabsBlk.hidden = !(on && ok); crTabsBlk.style.display = ''; }
      if(crTabs) crTabs.querySelectorAll('[data-crtab]').forEach(b => b.classList.toggle('on', b.dataset.crtab === crTab));
      ['writeJumpBar','reportForm','reviewBlock','mineBlock'].forEach(id => { const el = document.getElementById(id); if(el) el.style.display = (on && tab === 'rep') ? '' : 'none'; });
      if(ctdW){ ctdW.hidden = !(on && tab === 'info'); ctdW.style.display = ''; if(on && tab === 'info'){ try{ ctcRepaint(); }catch(e){} try{ ctrEnsureDocs().then(ok => { if(ok){ ctcRepaint(); } }); }catch(e){} } }
      document.body.classList.toggle('ctd-mode', !!(on && tab === 'info'));
    }
    if(crTabs) crTabs.addEventListener('click', e => {
      const b = e.target.closest('[data-crtab]'); if(!b) return;
      crTab = b.dataset.crtab; crewTabApply(true);
    });
    const crewEls = () => ['writeJumpBar','reportForm','reviewBlock','mineBlock']
      .map(id => document.getElementById(id)).filter(Boolean);
    /* m خالی: فقط دو کارت انتخاب دیده می‌شوند؛ با انتخاب، کارت‌ها جمع
       می‌شوند و فرم همان نوع زیرشان باز می‌شود. زدن دوبارهٔ کارت فعال،
       دوباره به صفحهٔ انتخاب برمی‌گردد. */
    function setMode(m){
      caps.querySelectorAll('[data-wmode]').forEach(b => {
        b.classList.toggle('on', b.dataset.wmode === m);
        b.setAttribute('aria-selected', b.dataset.wmode === m ? 'true' : 'false');
      });
      const idle = !m;
      caps.classList.toggle('picked', !idle);
      document.body.classList.toggle('wpick-idle', idle);
      const wrk = (m === 'wrk'), prc = (m === 'prc'), hse = (m === 'hse'), whm = (m === 'wh'), qcm = (m === 'qc'), com = (m === 'co'), mcm = (m === 'mc'), spm = (m === 'sp'), qtm = (m === 'qt'), ibm = (m === 'ib'), pgm = (m === 'pgp'), atm = (m === 'att');
      crewEls().forEach(el => { el.style.display = (wrk || prc || hse || whm || qcm || com || mcm || spm || qtm || ibm || pgm || atm || idle) ? 'none' : ''; });
      const aA = document.getElementById('attArea'); if(aA){ aA.hidden = !atm; if(atm){ try{ window.attRender(); }catch(e){} } }
      const gA = document.getElementById('pgArea'); if(gA){ gA.hidden = !pgm; if(pgm){ try{ window.pgRender(); }catch(e){} } }
      const cA = document.getElementById('coArea'); if(cA){ cA.hidden = !com; if(com){ try{ coRender(); }catch(e){} } }
      const mA = document.getElementById('mcArea'); if(mA){ mA.hidden = !mcm; if(mcm){ try{ mcRender(); }catch(e){} } }
      const sA = document.getElementById('spArea'); if(sA){ sA.hidden = !spm; if(spm){ try{ spRender(); }catch(e){} } }
      const tA = document.getElementById('qtArea'); if(tA){ tA.hidden = !qtm; if(qtm){ try{ qtRender(); }catch(e){} } }
      const iA = document.getElementById('ibArea'); if(iA){ iA.hidden = !ibm; if(ibm){ try{ ibRender(); }catch(e){} } }
      const qa = document.getElementById('qcArea');
      if(qa){ qa.hidden = !qcm; if(qcm){ try{ qcRender(); }catch(e){} } }
      const wa = document.getElementById('whArea');
      if(wa){ wa.hidden = !whm; if(whm){ try{ whRender(); }catch(e){} } }
      const ha = document.getElementById('hseArea');
      if(ha){ ha.hidden = !hse; if(hse){ try{ hseRender(); }catch(e){} } }
      document.body.classList.toggle('hse-mode', hse);
      crewTabApply(m === 'crew');
      if(m === 'crew') try{ window.ctrFormPrime && window.ctrFormPrime(); }catch(e){}
      const pa = document.getElementById('prcArea');
      if(pa){ pa.hidden = !prc; if(prc){ try{ prcRender(); }catch(e){} } }
      /* نوار چسبانِ «ثبت گزارش» مالِ فرم پیمانکاران است، نه کارگری */
      document.body.classList.toggle('wrk-mode', wrk);
      document.body.classList.toggle('prc-mode', prc);
      document.body.classList.toggle('wh-mode', whm || qcm || com || mcm || spm || qtm || ibm);
      area.hidden = !wrk;
      if(!idle){
        const sec = wrk ? area : prc ? document.getElementById('prcArea') : hse ? document.getElementById('hseArea') : whm ? document.getElementById('whArea') : qcm ? document.getElementById('qcArea') : com ? document.getElementById('coArea') : mcm ? document.getElementById('mcArea') : spm ? document.getElementById('spArea') : qtm ? document.getElementById('qtArea') : ibm ? document.getElementById('ibArea') : document.getElementById('reportForm');
        if(sec){ sec.classList.remove('wp-in'); void sec.offsetWidth; sec.classList.add('wp-in'); }
      }
      if(wrk){
        const di = wrkDateEl();
        /* گزارش کارگری مالِ امروز است، نه تاریخ فرم پیمانکاران */
        if(di && !di.value) di.value = todayShamsi();
        wrkRender();
      }
    }
    caps.addEventListener('click', e => {
      const b = e.target.closest('[data-wmode]');
      if(!b) return;
      setMode(b.classList.contains('on') ? '' : b.dataset.wmode);
    });
    // شروع: فقط دو کارت
    setMode('');
    window.wpickSetMode = m => { setMode(m); try{ window.wsAfterMode && window.wsAfterMode(m); }catch(e){} };
    if(wcaps) wcaps.addEventListener('click', e => {
      const b = e.target.closest('[data-wrk]');
      if(!b) return;
      wrkTab = b.dataset.wrk;
      wcaps.querySelectorAll('[data-wrk]').forEach(x => x.classList.toggle('on', x === b));
      wrkRender();
    });
    const di = wrkDateEl();
    if(di) di.addEventListener('change', async () => {
      if(area.hidden) return;
      const n = wrkDirty.daily.size + wrkDirty.ot.size + wrkGone.daily.size + wrkGone.ot.size;
      if(n && wrkDayAt && normDate(di.value) !== wrkDayAt){
        const go = await askConfirm('تغییرات ثبت نشده',
          toFa(n) + ' تغییر در گزارش کارگری روز ' + toFa(wrkDayAt) + ' هنوز ثبت نشده است. با عوض کردن تاریخ از بین می‌رود.'
          + '\nاول «ثبت» را بزنید، یا اگر نمی‌خواهیدشان ادامه دهید.', 'تاریخ را عوض کن');
        if(!go){ di.value = wrkDayAt; return; }
      }
      wrkForce = true; wrkRefreshLive(); wrkRender();
    });

    // فایل اکسل مشترک برای همهٔ بخش‌ها
    const fi = document.createElement('input');
    fi.type = 'file'; fi.accept = '.xlsx,.xls,.csv'; fi.hidden = true;
    document.body.appendChild(fi);
    let xlsFor = '';
    fi.addEventListener('change', async () => {
      const f = fi.files && fi.files[0];
      fi.value = '';
      if(f && xlsFor) await wrkXlsUpload(xlsFor, f);
    });

    if(!body) return;
    body.addEventListener('input', e => {
      const t = e.target;
      const key = t.dataset.wact || t.dataset.wt1 || t.dataset.wt2 || t.dataset.wzone;
      if(key && wrkTab !== 'mat' && wrkTab !== 'man'){
        const cur = wrkData[wrkTab].get(key) || {activity:'', engineer:'', zone:'', state:'ok', t1:'', t2:''};
        if(!wrkCanEditRow(cur)) return;
        wrkDirty[wrkTab].add(key);
        if(t.dataset.wact  != null) cur.activity = t.value;
        if(t.dataset.wzone != null) cur.zone = t.value;
        if(t.dataset.wt1   != null) cur.t1 = t.value;
        if(t.dataset.wt2   != null) cur.t2 = t.value;
        /* نوشتن روی سطر یعنی همین حالا مالِ خودِ کاربر است */
        if(!cur.engineer){
          cur.engineer = wrkMe();
          const row = t.closest('.wrow');
          if(row){
            row.classList.add('on');
            const btn = row.querySelector('.w-assign');
            if(btn) btn.classList.add('on');
            const side = row.querySelector('.w-side');
            if(side && !side.querySelector('.w-eng'))
              side.insertAdjacentHTML('afterbegin',
                '<span class="w-eng" title="مسئول: ' + esc(cur.engineer) + '">'
                + '<u>مسئول</u>' + avatarHtml(cur.engineer, '', true)
                + '<b>' + esc(cur.engineer) + '</b></span>');
          }
        }
        const prevEng0 = cur.engineer;
        wrkData[wrkTab].set(key, cur);
        try{ if(wrkPaintKids(wrkTab, wrkSyncKids(wrkTab, key, prevEng0))) body.__kidRedraw = true; }catch(e2){}
        {
          const dur = body.querySelector('[data-wdur="' + CSS.escape(key) + '"]');
          const h = wrkOtH(cur);
          if(dur) dur.textContent = (h != null) ? toFa(h) + ' ساعت' : '';
        }
        return;
      }
      if(t.dataset.mat != null){
        const i = +t.dataset.mat;
        if(wrkMat[i] && matCanEdit(wrkMat[i])) wrkMat[i][t.dataset.matk] = t.value;
        return;
      }
      if(t.id === 'wmSearch'){
        wrkManQ = t.value;
        const box3 = document.getElementById('wmRows');
        if(box3){
          const keep = t.selectionStart;
          const body = document.getElementById('wrkBody');
          if(body){
            body.innerHTML = wrkManHtml();
            const again = document.getElementById('wmSearch');
            if(again){ again.focus(); try{ again.setSelectionRange(keep, keep); }catch(e2){} }
          }
        }
        return;
      }
      if(t.id === 'wrkSearch'){
        const box2 = document.getElementById('wrkListBox');
        if(box2) box2.innerHTML = wrkListHtml(wrkTab);
      }
    });

    /* شمارندهٔ «تغییر ثبت‌نشده» روی نوار ثبت؛ هیچ تغییری بی‌ثبت نمی‌ماند */
    const dirtyBadge = () => {
      ['daily', 'ot'].forEach(k => {
        const el = body.querySelector('[data-wkdirty="' + k + '"]');
        if(!el) return;
        const n = wrkDirty[k].size + wrkGone[k].size;
        el.hidden = !n; el.textContent = toFa(n) + ' تغییر ثبت‌نشده';
      });
    };
    body.addEventListener('input', () => setTimeout(dirtyBadge, 0));
    body.addEventListener('click', () => setTimeout(dirtyBadge, 0));
    body.addEventListener('change', () => setTimeout(dirtyBadge, 0));
    body.addEventListener('focusout', () => {
      if(!body.__kidRedraw) return;
      body.__kidRedraw = false;
      setTimeout(() => {
        /* وسط انتخاب ساعت (پنجرهٔ ساعت باز است) فهرست از نو ساخته نمی‌شود؛ بعد از بستنش، با خروج بعدی */
        if(document.querySelector('.tp-pop')){ body.__kidRedraw = true; return; }
        const bx = document.getElementById('wrkListBox');
        if(bx && !bx.contains(document.activeElement)) bx.innerHTML = wrkListHtml(wrkTab);
      }, 120);
    });
    body.addEventListener('change', e => {
      const tt = e.target;
      if(tt && (tt.dataset.wt3 != null || tt.dataset.wt4 != null) && wrkTab === 'ot'){
        const key = tt.dataset.wt3 || tt.dataset.wt4, cur = wrkData.ot.get(key);
        if(!cur || !wrkCanEditRow(cur)) return;
        const raw = String(tt.value || '').trim(), v = wrkNormTime(raw);
        tt.classList.toggle('bad', !!(raw && !v)); if(raw && !v) return;
        if(tt.dataset.wt3 != null) cur.t3 = v; else cur.t4 = v; cur.r2 = true;
        wrkDirty.ot.add(key);
        const dur = body.querySelector('[data-wdur="' + CSS.escape(key) + '"]'); const h = wrkOtH(cur); if(dur) dur.textContent = (h != null) ? toFa(h) + ' ساعت' : '';
        try{ const dt = document.querySelector('[data-wkdirty="ot"]'); if(dt){ const k2 = wrkDirty.ot.size + wrkGone.ot.size; dt.hidden = !k2; dt.textContent = toFa(k2) + ' تغییر ثبت‌نشده'; } }catch(e3){}
        return;
      }
      if(tt && (tt.dataset.wt1 != null || tt.dataset.wt2 != null) && wrkTab !== 'mat' && wrkTab !== 'man'){
        const key = tt.dataset.wt1 || tt.dataset.wt2;
        const cur = wrkData[wrkTab].get(key);
        if(!cur || !wrkCanEditRow(cur)) return;
        const raw = String(tt.value || '').trim();
        const v = wrkNormTime(raw);
        if(raw && !v) tt.classList.add('bad'); else tt.classList.remove('bad');
        if(raw && !v) return;
        if(tt.dataset.wt1 != null) cur.t1 = v; else cur.t2 = v;
        tt.value = wrkFaTime(v);
        wrkDirty[wrkTab].add(key);
        try{ wrkPaintKids(wrkTab, wrkSyncKids(wrkTab, key, cur.engineer)); }catch(e2){}
        const dur = body.querySelector('[data-wdur="' + CSS.escape(key) + '"]');
        const h = wrkTab === 'ot' ? wrkOtH(cur) : wrkDayHours(cur.t1, cur.t2);
        if(dur) dur.textContent = (h != null) ? toFa(h) + ' ساعت' : '';
        return;
      }
      if(e.target && e.target.id === 'wrkEngSel'){
        wrkFilter = e.target.value ? 'eng:' + e.target.value : 'all';
        wrkOnlyPicked = false;
        const bxe = document.getElementById('wrkListBox');
        if(bxe) bxe.innerHTML = wrkListHtml(wrkTab);
      }
    });
    body.addEventListener('click', async e => {
      /* افزودن/حذف بازهٔ دوم اضافه‌کاری */
      const r2a = e.target.closest('[data-wr2add]'), r2x = e.target.closest('[data-wr2x]');
      if((r2a || r2x) && wrkTab === 'ot'){ const key = (r2a || r2x).dataset[r2a ? 'wr2add' : 'wr2x'], cur = wrkData.ot.get(key); if(!cur || !wrkCanEditRow(cur)) return;
        if(r2a){ cur.r2 = true; } else { cur.r2 = false; cur.t3 = ''; cur.t4 = ''; wrkDirty.ot.add(key); }
        const bx = document.getElementById('wrkListBox'); if(bx) bx.innerHTML = wrkListHtml('ot');
        if(r2a) setTimeout(() => { const i = document.querySelector('#wrkBody [data-wt3="' + CSS.escape(key) + '"]'); if(i) i.focus(); }, 50);
        try{ const dt = document.querySelector('[data-wkdirty="ot"]'); if(dt){ const k2 = wrkDirty.ot.size + wrkGone.ot.size; dt.hidden = !k2; dt.textContent = toFa(k2) + ' تغییر ثبت‌نشده'; } }catch(e3){}
        return; }
      /* «ویرایش» سطرِ ثبت‌شده: همان سطر باز می‌شود */
      const we = e.target.closest('[data-wedit]');
      if(we){
        const key = we.dataset.wedit;
        const cur = wrkData[wrkTab].get(key) || {};
        if(!wrkCanEditRow(cur)){ showDialog('warn','اجازه ندارید','این سطر را فقط مسئولش یا مدیر کارگری ویرایش می‌کند.'); return; }
        wrkEditing.add(wrkTab + '|' + key);
        const w = workersLive.find(x => (x.code || x.name) === key);
        const row = we.closest('.wrow');
        if(w && row){
          row.outerHTML = wrkRowHtml(w, wrkTab);
          const nr = document.querySelector('#wrkListBox .wrow[data-wcode="' + CSS.escape(key) + '"]');
          const fi = nr && nr.querySelector('[data-wact]');
          if(fi) fi.focus();
        }
        return;
      }
      /* فیلترهای بالای فهرست */
      const wf = e.target.closest('[data-wfilter]');
      if(wf){
        wrkFilter = wf.dataset.wfilter || 'all';
        wrkOnlyPicked = false;
        const bxf = document.getElementById('wrkListBox');
        if(bxf) bxf.innerHTML = wrkListHtml(wrkTab);
        return;
      }
      /* منوی وضعیت حضور */
      if(e.target.closest('#wrkOnly')){
        wrkOnlyPicked = !wrkOnlyPicked;
        const bx = document.getElementById('wrkBody');
        if(bx) bx.innerHTML = wrkFormHtml(wrkTab);
        return;
      }
      const stb = e.target.closest('[data-wstate]');
      if(stb){
        const key = stb.dataset.wstate;
        const row = stb.closest('.wrow');
        const old = row.querySelector('.w-menu');
        if(old){ old.remove(); return; }
        const cur = wrkData[wrkTab].get(key) || {};
        row.insertAdjacentHTML('beforeend', '<div class="w-menu" data-wmenu="state">'
          + '<span class="w-mlbl">وضعیت</span>'
          + WRK_STATES.map(x => '<button type="button" data-wsset="' + esc(key) + '" '
              + 'data-k="' + x.k + '"' + ((cur.state || 'ok') === x.k ? ' class="on"' : '')
              + '>' + x.t + '</button>').join('')
          + '<button type="button" data-wsdel="' + esc(key) + '">حذف از فهرست امروز</button>'
          + '</div>');
        return;
      }
      const ss = e.target.closest('[data-wsset]');
      if(ss){
        const key = ss.dataset.wsset, k = ss.dataset.k;
        const cur = wrkData[wrkTab].get(key) || {activity:'', engineer:'', zone:'', t1:'', t2:''};
        if(!wrkCanEditRow(cur)) return;
        cur.state = k;
        wrkDirty[wrkTab].add(key);
        /* غایب یعنی ساعتی نبوده؛ ولی انضباطی و جریمه ساعت دارند */
        if(k === 'off'){ cur.t1 = ''; cur.t2 = ''; }
        if(!cur.engineer) cur.engineer = wrkMe();
        wrkData[wrkTab].set(key, cur);
        /* حاضر/غایب هر نفر جداست — وضعیت به شاگردها و هم‌گروهی‌ها سرایت نمی‌کند */
        wrkJustKey = key;
        const box3 = document.getElementById('wrkListBox');
        if(box3) box3.innerHTML = wrkListHtml(wrkTab);
        return;
      }
      const sd = e.target.closest('[data-wsdel]');
      if(sd){
        const old0 = wrkData[wrkTab].get(sd.dataset.wsdel);
        if(old0 && !wrkCanEditRow(old0)) return;
        if(old0 && old0.id) wrkGone[wrkTab].add(sd.dataset.wsdel);
        wrkDirty[wrkTab].delete(sd.dataset.wsdel);
        wrkData[wrkTab].delete(sd.dataset.wsdel);
        const box3 = document.getElementById('wrkListBox');
        if(box3) box3.innerHTML = wrkListHtml(wrkTab);
        return;
      }
      /* منوی انتخاب مهندس — فقط ادمین و مدیریت */
      const pk = e.target.closest('[data-wpick]');
      if(pk){
        const key = pk.dataset.wpick;
        const row = pk.closest('.wrow');
        const old = row.querySelector('.w-menu');
        if(old){ old.remove(); return; }
        const cur = wrkData[wrkTab].get(key) || {};
        let names = [];
        try{ names = (allPeopleNames() || []).slice(0, 40); }catch(e2){ names = []; }
        if(!names.length) names = [wrkMe()].filter(Boolean);
        /* هر مسئول با عکس خودش، تا انتخاب از روی چهره هم ممکن باشد */
        row.insertAdjacentHTML('beforeend', '<div class="w-menu wm-people" data-wmenu="eng">'
          + '<span class="w-mlbl">مسئول</span>'
          + names.map(n => '<button type="button" class="w-pn'
              + (nameKey(cur.engineer || '') === nameKey(n) ? ' on' : '') + '" '
              + 'data-weng="' + esc(key) + '" data-n="' + esc(n) + '">'
              + avatarHtml(n, '', true) + '<b>' + esc(n) + '</b></button>').join('')
          + '<button type="button" data-weng="' + esc(key) + '" data-n="">برداشتن</button>'
          + '</div>');
        return;
      }
      const eg = e.target.closest('[data-weng]');
      if(eg){
        const key = eg.dataset.weng, nm = eg.dataset.n || '';
        const w2 = workersLive.find(x => (x.code || x.name) === key);
        const cur = wrkData[wrkTab].get(key) || {activity:'', engineer:'', zone:'', state:'ok', t1:'', t2:''};
        if(!wrkCanEditRow(cur)) return;
        if(!nm && cur.id) wrkGone[wrkTab].add(key);
        const prevE = cur.engineer;
        cur.engineer = nm;
        wrkDirty[wrkTab].add(key);
        if(nm && w2 && wrkTab !== 'ot' && !cur.t1){
          const def2 = wrkDefTimes(wrkDateVal(), w2);
          cur.t1 = def2[0]; cur.t2 = def2[1];
        }
        wrkData[wrkTab].set(key, cur);
        { const ch = wrkSyncKids(wrkTab, key, prevE), pr = wrkPeersOf(w2).map(x => x.code || x.name).filter(x => ch.indexOf(x) !== -1);
          if(pr.length) try{ shrToast('مسئول ' + toFa(pr.length) + ' نفر دیگر «' + wrkRoleKey(wrkRole(w2)) + '» هم ' + (nm ? '«' + nm + '» شد' : 'برداشته شد')); }catch(er){} }
        wrkJustKey = key;
        const box3 = document.getElementById('wrkListBox');
        if(box3) box3.innerHTML = wrkListHtml(wrkTab);
        return;
      }
      /* کپی گزارش دیروز / گروه مشترک */
      const cpy = e.target.closest('[data-wcopy]');
      if(cpy){ if(!cpy.classList.contains('busy')){ cpy.classList.add('busy'); try{ await wrkCopyPrev(cpy.dataset.wcopy); }finally{ cpy.classList.remove('busy'); } } return; }
      if(e.target.closest('[data-wgrp]')){ if(isAdminUser()) wrkGrpOpen(); return; }
      const as = e.target.closest('[data-wassign]');
      if(as){
        const key = as.dataset.wassign;
        const w = workersLive.find(x => (x.code || x.name) === key);
        const cur = wrkData[wrkTab].get(key) || {activity:'', engineer:'', zone:'', state:'ok', t1:'', t2:''};
        if(!wrkCanEditRow(cur)) return;
        wrkDirty[wrkTab].add(key);
        const prevA = cur.engineer;
        if(cur.engineer){ cur.engineer = ''; if(cur.id) wrkGone[wrkTab].add(key); }
        else{
          wrkGone[wrkTab].delete(key);
          cur.engineer = wrkMe();
          if(w && wrkTab !== 'ot' && !cur.t1){
            const def = wrkDefTimes(wrkDateVal(), w);
            cur.t1 = def[0]; cur.t2 = def[1];
          }
        }
        wrkData[wrkTab].set(key, cur);
        { const ch = wrkSyncKids(wrkTab, key, prevA), pr = wrkPeersOf(w).map(x => x.code || x.name).filter(x => ch.indexOf(x) !== -1);
          if(pr.length) try{ shrToast((cur.engineer ? 'برای ' : 'از گزارش ') + toFa(pr.length) + ' نفر دیگر «' + wrkRoleKey(wrkRole(w)) + '» هم ' + (cur.engineer ? 'ثبت شد (گروه مشترک)' : 'برداشته شد')); }catch(er){} }
        wrkJustKey = key;
        const box2 = document.getElementById('wrkListBox');
        if(box2){
          box2.innerHTML = wrkListHtml(wrkTab);
          /* روی رایانه، بعد از افزودن مستقیم سراغ شرح فعالیت برویم؛ روی گوشی
             نه، وگرنه با هر افزودن صفحه‌کلید باز می‌شد. */
          if(cur.engineer && matchMedia('(hover:hover)').matches){
            const inp = box2.querySelector('.wrow[data-wcode="' + CSS.escape(key) + '"] .w-act');
            if(inp && !inp.value) setTimeout(() => inp.focus({preventScroll:true}), 260);
          }
        }
        return;
      }
      const sv = e.target.closest('[data-wsave]');
      if(sv){
        const k = sv.dataset.wsave;
        if(sv.classList.contains('busy')) return;
        sv.classList.add('busy');
        try{
          if(k === 'mat') await wrkSaveMat(); else await wrkSaveDaily(k);
        }finally{
          const again = document.querySelector('[data-wsave="' + k + '"]');
          [sv, again].forEach(x => x && x.classList.remove('busy'));
        }
        return;
      }
      const pf = e.target.closest('[data-wpdf]');
      if(pf){ wrkPdf(pf.dataset.wpdf, true); return; }
      const pa = e.target.closest('[data-wpdfall]');
      if(pa){ wrkPdf(pa.dataset.wpdfall, false); return; }
      const dl = e.target.closest('[data-wdl]');
      if(dl){ wrkXlsDownload(dl.dataset.wdl); return; }
      const up = e.target.closest('[data-wup]');
      if(up){ xlsFor = up.dataset.wup; fi.click(); return; }
      if(e.target.closest('[data-wfdl]')){ await wfXlsDownload(); return; }
      if(e.target.closest('[data-wfup]')){ xlsFor = 'fin'; fi.click(); return; }
      /* اکسل کارکرد کارگران برای همه آزاد است (بیرون از دروازهٔ اکسل) */
      if(e.target.closest('#wrkHrsXls')){ window.__xlFree = Date.now(); wrkHrsExcel(); return; }
      if(e.target.closest('#wrkHrsXlsM')){ window.__xlFree = Date.now(); try{ await wrkHrsExcelMonth(); }finally{ window.__xlFree = Date.now(); } return; }
      /* لیست حقوق شبا دارد: مثل اکسل مالی پشت دروازهٔ اکسل */
      if(e.target.closest('#wrkPayXls')){ await wrkHrsExcelMonth(true); return; }
      if(e.target.closest('#matAdd')){
        wrkMat.push({material:'', qty:'', unit:'', src:'', dst:'', party:'', note:'', who: wrkMe()});
        const mr = document.getElementById('matRows');
        if(mr) mr.innerHTML = wrkMat.map(wrkMatRowHtml).join('');
        return;
      }
      const mw = e.target.closest('[data-matwho]');
      if(mw){
        const i = +mw.dataset.matwho;
        if(!matCanEdit(wrkMat[i])) return;
        const row = mw.closest('.mat-row');
        const old = row.querySelector('.w-menu');
        if(old){ old.remove(); return; }
        let names = [];
        try{ names = (allPeopleNames() || []).slice(0, 40); }catch(e2){ names = []; }
        if(!names.length) names = [wrkMe()].filter(Boolean);
        row.insertAdjacentHTML('beforeend', '<div class="w-menu wm-people">'
          + '<span class="w-mlbl">مسئول</span>'
          + names.map(n => '<button type="button" class="w-pn'
              + (nameKey((wrkMat[i] || {}).who || '') === nameKey(n) ? ' on' : '') + '" '
              + 'data-matset="' + i + '" data-n="' + esc(n) + '">'
              + avatarHtml(n, '', true) + '<b>' + esc(n) + '</b></button>').join('')
          + '<button type="button" data-matset="' + i + '" data-n="">برداشتن</button>'
          + '</div>');
        return;
      }
      const ms = e.target.closest('[data-matset]');
      if(ms){
        const i = +ms.dataset.matset;
        if(wrkMat[i]) wrkMat[i].who = ms.dataset.n || '';
        const mr = document.getElementById('matRows');
        if(mr) mr.innerHTML = wrkMat.map(wrkMatRowHtml).join('');
        return;
      }
      const mp = e.target.closest('[data-matpdf]');
      if(mp){
        const i = +mp.dataset.matpdf;
        const r0 = wrkMat[i];
        if(!r0 || !String(r0.material || '').trim()){
          showDialog('warn','چیزی برای چاپ نیست','اول نوع مصالح این ردیف را بنویسید.');
          return;
        }
        wrkPrint(wrkMatPdfHtml([r0]),
          'فرم انتقال مصالح - ' + String(r0.material).trim() + ' - ' + pdfDay());
        return;
      }
      const md = e.target.closest('[data-matdel]');
      if(md){
        const di0 = +md.dataset.matdel;
        if(!wrkMat[di0] || !matCanEdit(wrkMat[di0])) return;
        if(wrkMat[di0].id) wrkMatGone.add(wrkMat[di0].id);
        wrkMat.splice(di0, 1);
        if(!wrkMat.length) wrkMat = [{material:'', qty:'', unit:'', src:'', dst:'', party:'', note:'', who: wrkMe()}];
        const mr = document.getElementById('matRows');
        if(mr) mr.innerHTML = wrkMat.map(wrkMatRowHtml).join('');
        return;
      }

      const perAdd = e.target.closest('[data-peradd]');
      if(perAdd){
        const wrap = perAdd.closest('.wm-pers');
        const n = wrap.querySelectorAll('.wm-per').length;
        perAdd.insertAdjacentHTML('beforebegin',
          '<div class="wm-per" data-per="' + n + '">'
          + '<span class="wp-n">دور ' + toFa(n + 1) + '</span>'
          + '<label><span>از تاریخ</span><input type="text" class="date-in" '
          +   'data-wmp="from" data-peri="' + n + '" value="' + esc(wrkDateVal()) + '"></label>'
          + '<label><span>تا تاریخ</span><input type="text" class="date-in" '
          +   'data-wmp="to" data-peri="' + n + '" placeholder="تا امروز"></label>'
          + '<label class="wp-role"><span>سمت در این دور</span><input type="text" '
          +   'data-wmp="role" data-peri="' + n + '" list="wmRoleList" placeholder="همان سمت اصلی"></label>'
          + '<button type="button" class="wp-x" data-perdel="' + n + '" title="حذف این دور"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>'
          + '</div>');
        return;
      }
      const perDel = e.target.closest('[data-perdel]');
      if(perDel){
        const box4 = perDel.closest('.wm-per');
        const wrap = perDel.closest('.wm-pers');
        if(wrap.querySelectorAll('.wm-per').length > 1) box4.remove();
        else box4.querySelectorAll('input').forEach(i2 => { i2.value = ''; });
        return;
      }
      if(e.target.closest('#wmProbe')){
        const btn = e.target.closest('#wmProbe');
        btn.disabled = true; btn.textContent = 'در حال بررسی…';
        const res = await wrkProbe();
        btn.disabled = false; btn.textContent = 'بررسی دسترسی';
        const bad = res.filter(x => !x.ok);
        showDialog(bad.length ? 'err' : 'ok',
          bad.length ? 'دسترسی ناقص است' : 'دسترسی کامل است',
          res.map(x => (x.ok ? '✓ ' : '✕ ') + x.name + (x.note ? ' — ' + x.note : '')).join('\n')
          + (bad.length
              ? '\n\nاگر کد ۴۰۱ می‌بینید، بخش ۶ فایل supabase_workers.sql'
                + ' (خاموش کردن Row Level Security و دادن دسترسی) هنوز اجرا نشده.'
              : ''));
        return;
      }
      let wme = e.target.closest('[data-wmedit]');
      if(!wme){ const hr = e.target.closest('.wm3 > .wm2-h'); if(hr && !e.target.closest('a, input, select, textarea, label')) wme = hr.querySelector('[data-wmedit]'); }
      const sel = e.target.closest('[data-wmsel]');
      if(sel){ const k = sel.dataset.wmsel; if(sel.checked) wrkManSel.add(k); else wrkManSel.delete(k); const body = document.getElementById('wrkBody'); if(body) body.innerHTML = wrkManHtml(); return; }
      const sla = e.target.closest('[data-wmselall]');
      if(sla){ document.querySelectorAll('#wmRows > .wman-row:not(.gone) [data-wmsel]').forEach(x => { if(sla.checked) wrkManSel.add(x.dataset.wmsel); else wrkManSel.delete(x.dataset.wmsel); }); const body = document.getElementById('wrkBody'); if(body) body.innerHTML = wrkManHtml(); return; }
      const srt = e.target.closest('[data-wmsort]');
      if(srt){ wrkManSort = wrkManSort === srt.dataset.wmsort ? '' : srt.dataset.wmsort; const body = document.getElementById('wrkBody'); if(body) body.innerHTML = wrkManHtml(); return; }
      const bk = e.target.closest('[data-wmbulk]');
      if(bk){ if(bk.dataset.wmbulk === 'clear'){ wrkManSel.clear(); const body = document.getElementById('wrkBody'); if(body) body.innerHTML = wrkManHtml(); return; } bk.disabled = true; try{ await wm3Bulk(bk.dataset.wmbulk); }finally{ bk.disabled = false; } return; }
      const pmb = e.target.closest('[data-wmpm]');
      if(pmb){ const sec = pmb.closest('.wm3-pay'), k = sec.dataset.pm === pmb.dataset.wmpm ? '' : pmb.dataset.wmpm; sec.dataset.pm = k; const sl = sec.querySelector('.wm-pm'); if(sl) sl.value = k;
        sec.querySelectorAll('[data-wmpm]').forEach(b => { b.classList.toggle('on', b.dataset.wmpm === k); b.setAttribute('aria-checked', b.dataset.wmpm === k); }); return; }
      if(wme){
        const card = wme.closest('.wman-row');
        const id = wme.dataset.wmedit;
        const op = !card.classList.contains('open');
        /* یک پنل در هر لحظه */
        if(op) document.querySelectorAll('#wmRows .wman-row.open').forEach(o => { if(o !== card){ o.classList.remove('open'); wrkManOpen.delete(o.dataset.wm); } });
        card.classList.toggle('open', op);
        try{ wm3Sync(); }catch(e2){}
        if(op) wrkManOpen.add(id); else wrkManOpen.delete(id);
        wme.setAttribute('aria-expanded', op ? 'true' : 'false');
        const sp = wme.querySelector('span'); if(sp) sp.textContent = op ? 'بستن' : 'ویرایش';
        if(op){ const f = card.querySelector('[data-wmk="name"]'); if(f) setTimeout(() => f.focus(), 60); }
        return;
      }
      const wmr = e.target.closest('[data-wmrole]');
      if(wmr){
        wrkManRole = wmr.dataset.wmrole || '';
        const body = document.getElementById('wrkBody');
        if(body) body.innerHTML = wrkManHtml();
        return;
      }
      if(e.target.closest('#wmAdd')){
        const mr = document.getElementById('wmRows');
        if(mr && !mr.querySelector('.wm2.new')){
          /* کارت تازه با همان ساختار کارت‌ها؛ تاریخ ورود از «دورهای حضور»
             خوانده می‌شود. */
          mr.insertAdjacentHTML('afterbegin',
            '<div class="wman-row wm2 wm3 new open" data-wm="">'
            + '<div class="wm2-h"><span class="wm3-who"><span class="wm2-ava">+</span><span class="wm3-nm"><b>کارگر تازه</b><small>در حال ثبت</small></span></span></div>'
            + wm3BodyHtml({periods: [{from: wrkDateVal(), to: ''}]}, true, true)
            + '</div>');
        }
        const nf = mr && mr.querySelector('.wm2.new [data-wmk="name"]');
        if(nf){ nf.scrollIntoView({block:'center', behavior:'smooth'}); setTimeout(() => nf.focus(), 250); }
        return;
      }
      if(e.target.closest('[data-wmcancel]')){
        const n = e.target.closest('.wm2.new'); if(n) n.remove();
        return;
      }
      /* بازهٔ کارکرد و قاعدهٔ جمعه */
      const hq = e.target.closest('[data-hrsq]');
      if(hq){ const k = hq.dataset.hrsq, t = wrkDateVal(); const back = n => { let c = t; for(let i = 0; i < n; i++) c = faMinusDay(c); return c; };
        if(k === '7'){ wrkHrsTo = t; wrkHrsFrom = back(6); } else if(k === '30'){ wrkHrsTo = t; wrkHrsFrom = back(29); }
        else { const P = faParts(t); if(P){ let y = P[0], m = P[1]; if(k === 'pm'){ m--; if(m < 1){ m = 12; y--; } }
            const pad = x => String(x).padStart(2, '0'), first = toFa(y + '/' + pad(m) + '/01'); let last = first, c = first;
            for(let i = 0; i < 31; i++){ const nx = faAddDays(c, 1), nP = faParts(nx); if(!nP || nP[1] !== m) break; c = nx; last = c; }
            wrkHrsFrom = first; wrkHrsTo = k === 'm' ? t : last; } }
        await wrkRender(); return; }
      const hf = e.target.closest('[data-hrsfri]');
      if(hf){ if(!(canAny('crew.manage'))) return; hf.disabled = true;
        try{ const L0 = await fxList(RULES_K, true); const x0 = (L0 || []).find(r => r.id === 'cfg'); const cur = Object.assign({}, (x0 && x0.o && x0.o.v) || {}); cur.wrkFriFull = !cur.wrkFriFull;
          await fxPut(RULES_K, 'cfg', {v: cur, by: activeUserName(), at: Date.now()}); Object.assign(window.__pmRules, cur); if(!cur.wrkFriFull) delete window.__pmRules.wrkFriFull;
          try{ localStorage.setItem('siteLogM.rules.' + pjHdrId(), JSON.stringify(cur)); }catch(er){}
          shrToast(cur.wrkFriFull ? 'کار روز جمعه از این پس یک روز کامل ۸ ساعته حساب می‌شود' : 'قاعدهٔ جمعه خاموش شد'); }
        catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
        await wrkRender(); return; }
      const hm = e.target.closest('#wrkHrsCaps [data-hmode]');
      if(hm){
        if(wrkHrsMode !== hm.dataset.hmode){
          wrkHrsMode = hm.dataset.hmode;
          await wrkRender();
        }
        return;
      }
      const ws = e.target.closest('[data-wmsave]');
      if(ws){
        const row = ws.closest('.wman-row');
        const val = k => String((row.querySelector('[data-wmk="' + k + '"]') || {}).value || '').trim();
        const nm = val('name'), role = val('role'), pno = val('pno');
        /* دورهای حضور از همان ردیف خوانده می‌شوند */
        const pers = [];
        let badDate = false;
        row.querySelectorAll('.wm-per').forEach(pr => {
          const gv = k => String((pr.querySelector('[data-wmp="' + k + '"]') || {}).value || '').trim();
          const f0 = gv('from'), t0 = gv('to');
          const f = f0 ? (normDate(f0) || '') : '';
          const t = t0 ? (normDate(t0) || '') : '';
          if((f0 && !f) || (t0 && !t)) badDate = true;
          const rl = gv('role');
          if(f || t || rl){ const o = {from: f, to: t}; if(rl && rl !== role) o.role = rl; pers.push(o); }
        });
        if(badDate){
          showDialog('warn','تاریخ درست نیست','تاریخ‌ها را مثل ۱۴۰۵/۰۶/۲۸ بنویسید.');
          return;
        }
        for(const p3 of pers){
          if(p3.from && p3.to && faCmp(p3.to, p3.from) < 0){
            showDialog('warn','تاریخ‌ها جابه‌جاست','در هر دور، تاریخ خروج نمی‌تواند قبل از ورود باشد.');
            return;
          }
        }
        const jd = pers.length ? (pers[0].from || '') : '';
        const ld = pers.length ? (pers[pers.length - 1].to || '') : '';
        const payV = val('pay') ? (Number(toEn(val('pay')).replace(/[^\d]/g,'')) || 0) : '';
        const fineV = val('fine') ? (Number(toEn(val('fine')).replace(/[^\d.]/g,'')) || 0) : '';
        if(!nm){ showDialog('warn','نام لازم است','نام کارگر را بنویسید.'); return; }
        const id = row.dataset.wm || '';
        const w = workersAll.find(x => (x.id && x.id === id) || (x.code && x.code === id));
        /* کدِ پایدارِ همین کارگر دست نمی‌خورد. */
        /* کد تازه هرگز تکراری نمی‌شود (قبلاً از تعداد کارگران ساخته می‌شد و بعد از حذف یکی، کد نفر دیگری تکرار می‌شد) */
        const code = (w && w.code) ? w.code : (function(){
          const used = new Set(workersAll.map(x => String(x.code || '')));
          if(pno && !used.has(pno)) return pno;
          let n = workersAll.reduce((m, x) => { const g = /^X(\d+)$/.exec(String(x.code || '')); return g ? Math.max(m, +g[1]) : m; }, workersAll.length);
          let c; do { n++; c = 'X' + String(n).padStart(3, '0'); } while(used.has(c));
          return c; })();
        /* شبا و تغییرهای دریافتی: مستقیم ثبت می‌شوند */
        const ibV = wfIban((row.querySelector('.wm-iban') || {}).value || '');
        if(!wfIbanOk(ibV)){ showDialog('warn','شماره شبا درست نیست','شبا باید با IR شروع شود و ۲۴ رقم داشته باشد.'); return; }
        const phV = Array.from(row.querySelectorAll('.wm-ph-r')).map(x => ({m: x.dataset.m, p: +x.dataset.p})).sort((a, b) => a.m.localeCompare(b.m));
        const hoV = String((row.querySelector('.wm-holder') || {}).value || '').trim();
        const pmV = String((row.querySelector('.wm-pm') || {}).value || '');
        const caV = Number(toEn(String((row.querySelector('.wm-cash') || {}).value || '')).replace(/[^\d]/g, '')) || 0;
        const wfCh = !!w && (ibV !== (w.iban || '') || hoV !== (w.holder || '') || pmV !== (w.payMode || '') || caV !== (+w.cash || 0) || JSON.stringify(phV) !== JSON.stringify((w.ph || []).map(x => ({m: x.m, p: +x.p}))));
        if(wfCh){ try{ await wfSave(w, {iban: ibV, ph: phV, holder: hoV, pm: pmV, cash: caV}); }catch(err){ showDialog('err','اطلاعات مالی ثبت نشد', friendlyErr(err)); return; } }
        try{
          let st;
          /* جریمه جدا می‌رود، برای تأیید سرپرست کارگاه */
          const fineOld = w ? String(w.fine == null ? '' : w.fine) : '';
          const fineChanged = String(fineV) !== fineOld && !(w == null && fineV === '');
          const pl = {pno: pno, join: jd, leave: ld, pay: payV, periods: pers};
          if(!fineChanged && w) pl.fine = fineV;
          if(!w) st = await wrkRequest({kind:'add', worker_code:code, worker_name:nm,
              new_role:role, payload: pl});
          else if(String(w.role || '') !== role || nameKey(w.name) !== nameKey(nm)
                  || String(w.pno || '') !== pno
                  || String(w.joinDate || '') !== jd || String(w.leftDate || '') !== ld
                  || JSON.stringify(wrkPeriodsOf(w)) !== JSON.stringify(pers)
                  || String(w.pay == null ? '' : w.pay) !== String(payV))
            st = await wrkRequest({kind:'role', worker_id: w.id || null, worker_code: w.code || code,
              worker_name: nm, old_role: w.role || '', new_role: role, payload: pl});
          else if(!fineChanged){ if(wfCh){ showDialog('ok','ثبت شد','اطلاعات مالی کارگر ثبت شد.'); await wrkRender(); } else showDialog('ok','تغییری نبود','چیزی عوض نشده است.'); return; }
          let fineSt = '';
          if(fineChanged){
            fineSt = await wrkFineRequest(w, fineV, code, nm);
            if(!st) st = fineSt;
          }
          const said = [
            jd ? 'از ' + jd : '',
            ld ? 'تا ' + ld : '',
            payV !== '' ? 'دریافتی ' + moneyFa(payV) : '',
            fineV !== '' ? 'جریمه ' + toFa(fineV) + ' روز' : ''
          ].filter(Boolean).join(' · ');
          showDialog('ok', st === 'done' ? 'اعمال شد' : 'ثبت شد',
            (st === 'done' ? 'تغییر ثبت شد.' : 'درخواست برای تأیید ادمین ثبت شد.')
            + (fineSt === 'pending' ? '\nجریمه برای تأیید سرپرست کارگاه فرستاده شد.' : '')
            + (said ? '\n' + said : ''));
          if(st === 'done') await wrkLoadWorkers(true);
          wrkManOpen.clear();
          await wrkRender();
        }catch(err){ showDialog('err','انجام نشد', friendlyErr(err)); }
        return;
      }
      const phA = e.target.closest('[data-wmphadd]');
      if(phA){
        const bx = phA.closest('.wm-ph'), m = wfMonth(bx.querySelector('.wm-ph-m').value), pv = Number(toEn(bx.querySelector('.wm-ph-p').value).replace(/[^\d]/g, '')) || 0;
        if(!m){ showDialog('warn','ماه را بنویسید','ماه شمسی را مثل ۱۴۰۵/۰۸ بنویسید.'); return; }
        if(!pv){ showDialog('warn','مبلغ را بنویسید','دریافتی روزانهٔ تازه را به ریال بنویسید.'); return; }
        const L = bx.querySelector('.wm-ph-l'); L.querySelectorAll('.wm-ph-r').forEach(x => { if(x.dataset.m === m) x.remove(); });
        L.insertAdjacentHTML('beforeend', '<span class="wm-ph-r new" data-m="' + esc(m) + '" data-p="' + pv + '"><i>از ' + esc(toFa(m)) + '</i><b>' + esc(moneyFa(pv)) + '</b><small>ریال/روز</small><button type="button" data-wmphdel="1" aria-label="حذف">×</button></span>');
        bx.querySelector('.wm-ph-m').value = ''; bx.querySelector('.wm-ph-p').value = '';
        return;
      }
      const pdl = e.target.closest('[data-wmphdel]'); if(pdl){ pdl.closest('.wm-ph-r').remove(); return; }
      const wd = e.target.closest('[data-wmdel]');
      const wb = e.target.closest('[data-wmback]');
      if(wd || wb){
        const back = !!wb;
        const id = back ? wb.dataset.wmback : wd.dataset.wmdel;
        const w = workersAll.find(x => (x.id && x.id === id) || (x.code && x.code === id));
        if(!w) return;
        let when = '';
        if(!back){
          when = await wrkAskDate('جدا شدن کارگر',
            esc(w.name) + ' از چه تاریخی از پروژه جدا شد؟ در پایگاه‌داده می‌ماند'
            + ' و فقط از فرم‌های روزانه بیرون می‌رود.');
          if(!when) return;
        }else{
          when = await wrkAskDate('برگرداندن کارگر',
            esc(w.name) + ' از چه تاریخی دوباره سر کار آمده؟ یک دور تازهٔ حضور'
            + ' برایش باز می‌شود و دورهای قبلی‌اش سر جایشان می‌مانند.');
          if(!when) return;
        }
        try{
          const st = await wrkRequest({kind: back ? 'back' : 'remove', worker_id: w.id || null,
            worker_code: w.code || '', worker_name: w.name, date_fa: when || todayShamsi()});
          showDialog('ok', st === 'done' ? 'انجام شد' : 'ثبت شد',
            st === 'done'
              ? (back ? 'دور تازهٔ حضور از ' + when + ' باز شد.'
                      : 'دور حضورش در ' + when + ' بسته شد.')
              : 'درخواست برای تأیید ادمین ثبت شد.');
          if(st === 'done') await wrkLoadWorkers(true);
          await wrkRender();
        }catch(err){ showDialog('err','انجام نشد', friendlyErr(err)); }
        return;
      }
      const ok2 = e.target.closest('[data-wok]');
      const no2 = e.target.closest('[data-wno]');
      if(ok2 || no2){
        const id = (ok2 || no2).dataset.wok || (ok2 || no2).dataset.wno;
        const c = wrkPending.find(x => String(x.id) === String(id));
        if(!c) return;
        if(isFineReq(c)){ await wrkFineDecide(id, !!ok2); await wrkRender(); return; }
        const me = wrkMe();
        try{
          if(ok2) await wrkApply(c);
          await supaFetch('worker_changes?id=eq.' + encodeURIComponent(id), {
            method:'PATCH',
            body:{state: ok2 ? 'approved' : 'rejected', decided_by: me, decided_at: new Date().toISOString()}
          });
          await wrkLoadWorkers(true);
          await wrkRender();
        }catch(err){ showDialog('err','انجام نشد', friendlyErr(err)); }
        return;
      }
    });
  })();

