  /* ====== ارسال ====== */
  async function post(payload, timeoutMs){
    clearNetCache();
    if(BACKEND === 'supabase') return await supaPost(payload);
    const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    const timer = setTimeout(() => { if(ctrl) ctrl.abort(); }, timeoutMs || 25000);
    try{
      const res = await fetch(SCRIPT_URL, {
        method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
        body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined
      });
      if(!res.ok) return {state:'failed', detail:'کد ' + res.status};
      let data = null;
      try{ data = await res.json(); }catch(e){}
      if(data && data.ok === false) return {state:'failed', detail: data.error || 'سرور درخواست را رد کرد'};
      if(data && data.ok === true && typeof data.added === 'number' && data.added === 0)
        return {state:'failed', detail:'هیچ ردیفی در فایل ثبت نشد'};
      return {state:'confirmed'};
    }catch(err){
      // اگر پاسخ نیامد، یک ارسال بدون انتظارِ پاسخ انجام و سپس بررسی می‌شود
      try{
        fetch(SCRIPT_URL, {method:'POST', mode:'no-cors',
          headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify(payload)});
        return {state:'sent'};
      }catch(e){ return {state:'failed', detail:'اتصال برقرار نشد'}; }
    }finally{
      clearTimeout(timer);
    }
  }
  async function verify(payload, tries){
    const n = tries || 3;
    for(let i = 0; i < n; i++){
      clearNetCache();
      const ok = await verifyOnce(payload);
      if(ok) return true;
      await new Promise(r => setTimeout(r, 1500));
    }
    return false;
  }
  async function verifyOnce(payload){
    try{
      const day = await fetchDay(payload.date);
      const f = payload.contractors[0] || {};
      if(f.name) return day.rows.some(r => pick(r,F.engineer) === payload.engineer && pick(r,F.contractor) === f.name);
      return day.issues.concat(day.machines).some(r => pick(r,F.engineer) === payload.engineer);
    }catch(e){ return false; }
  }

  // پیش از ثبت گزارش روزانه، یادآوری کپی متن
  let submitConfirmed = false;
  const cfModal = document.getElementById('confirmModal');
  function closeCf(){ cfModal.hidden = true; }
  document.getElementById('cfX').addEventListener('click', closeCf);
  document.getElementById('cfCancel').addEventListener('click', closeCf);
  cfModal.addEventListener('click', e => { if(e.target === cfModal) closeCf(); });
  let cfBusy = false;   // جلوی دو بار فرستادن با یک کلیک را می‌گیرد
  document.getElementById('cfSend').addEventListener('click', () => {
    if(cfBusy) return;
    cfBusy = true;
    closeCf(); submitConfirmed = true;
    form.dispatchEvent(new Event('submit', {cancelable:true}));
    setTimeout(() => { cfBusy = false; }, 800);
  });
  document.getElementById('cfCopySend').addEventListener('click', async e => {
    if(cfBusy) return;
    cfBusy = true;
    const m = formModel();
    if(m) await copyText(reportText(m), e.currentTarget);
    closeCf(); submitConfirmed = true;
    form.dispatchEvent(new Event('submit', {cancelable:true}));
    setTimeout(() => { cfBusy = false; }, 800);
  });

  /* ====== گزارش تکراری و ویرایش گزارش یک روز ======
     هر مهندس برای هر روز یک گزارش روزانه دارد. اگر برای همان روز
     دوباره گزارش بنویسد، هشدار می‌گیرد و می‌تواند همان گزارش قبلی را
     در فرم باز کند و اصلاح کند؛ با ثبت، گزارش تازه جای قبلی می‌نشیند. */
  let editReplace = null;     // {date, eng, ids:{activities:[], issues:[], machines:[]}}
  let dupOkKey = '';          // «جدا ثبت شود» برای این روز و این نفر انتخاب شده
  async function existingReport(d, eng, proj){
    if(!d || !eng) return null;
    let day = null;
    try{ clearNetCache(); day = await fetchDay(d); }catch(e){ return null; }
    const mine = r => !r.__balance && nameKey(pick(r,F.engineer) || '') === nameKey(eng)
      && (!proj || !pick(r,F.project) || String(pick(r,F.project)).trim() === String(proj).trim());
    const ex = {rows: (day.rows || []).filter(mine), issues: (day.issues || []).filter(mine), machines: (day.machines || []).filter(mine)};
    return (ex.rows.length || ex.issues.length || ex.machines.length) ? ex : null;
  }
  const exSummary = ex => [ex.rows.length ? toFa(ex.rows.length) + ' ردیف پیمانکار ('
      + toFa(ex.rows.reduce((t, r) => t + num(pick(r,F.ostad)) + num(pick(r,F.shagerd)), 0)) + ' نفر)' : '',
    ex.issues.length ? toFa(ex.issues.length) + ' مانع' : '',
    ex.machines.length ? toFa(ex.machines.length) + ' ماشین' : ''].filter(Boolean).join('، ');

  /* پنجرهٔ چندگزینه‌ای، هم‌شکل پنجرهٔ تأیید */
  function askChoice(title, text, opts){
    return new Promise(resolve => {
      const old = document.getElementById('askConfirmModal');
      if(old) old.remove();
      const bg = document.createElement('div');
      bg.id = 'askConfirmModal'; bg.className = 'modal-bg';
      bg.innerHTML = '<div class="modal-card ac-choice"><div class="mc-head"><span class="mc-ic">📋</span><b class="mc-title"></b></div>'
        + '<div class="mc-text"></div><div class="mc-acts ac-col">'
        + opts.map((o, i) => '<button type="button" class="' + (o.main ? 'add' : 'mini') + '" data-ac="' + i + '">' + esc(o.t) + '</button>').join('')
        + '</div></div>';
      bg.querySelector('.mc-title').textContent = title;
      bg.querySelector('.mc-text').textContent = text;
      document.body.appendChild(bg);
      const done = v => { document.removeEventListener('keydown', onEsc); bg.remove(); resolve(v); };
      const onEsc = ev => { if(ev.key === 'Escape') done(null); };
      document.addEventListener('keydown', onEsc);
      bg.addEventListener('click', ev => {
        const b = ev.target.closest('[data-ac]');
        if(b){ ev.stopPropagation(); done(opts[+b.dataset.ac].k || null); return; }
        if(ev.target === bg) done(null);
      });
      setTimeout(() => { const f = bg.querySelector('.add'); if(f) f.focus(); }, 40);
    });
  }

  function editBannerSync(){
    const nb = document.getElementById('dupNote');
    if(!nb) return;
    const d = normDate(dateInput.value), eng = document.getElementById('engineerName').value.trim() || activeUserName();
    if(editReplace && (editReplace.date !== d || nameKey(editReplace.eng) !== nameKey(eng))) editReplace = null;
    if(editReplace){
      nb.hidden = false; nb.className = 'dup-note edit';
      nb.innerHTML = '<span class="dn-ic">✎</span><span class="dn-tx"><b>در حال ویرایش گزارش ' + esc(toFa(editReplace.date)) + '</b>'
        + '<u>با «ثبت گزارش»، این نسخه جای گزارش قبلی همین روز می‌نشیند.</u></span>'
        + '<button type="button" class="mini" data-dupcancel="1">انصراف از ویرایش</button>';
    }
  }
  /* با انتخاب تاریخ (یا تهیه‌کننده)، اگر برای آن روز گزارش هست، از همان اول گفته می‌شود */
  let dupT = null, dupSeq = 0;
  /* پنجرهٔ هشدار برای هر روز/نفر فقط یک بار در هر نشست */
  const dupPopped = new Set();
  function scheduleDupCheck(popup){
    if(popup === true) scheduleDupCheck.pop = true;
    clearTimeout(dupT);
    dupT = setTimeout(async () => {
      const nb = document.getElementById('dupNote');
      if(!nb || reportType() === 'admin'){ if(nb) nb.hidden = true; return; }
      editBannerSync();
      if(editReplace) return;
      const d = normDate(dateInput.value), eng = document.getElementById('engineerName').value.trim() || activeUserName();
      const seq = ++dupSeq;
      const ex = await existingReport(d, eng, document.getElementById('projectName').value.trim());
      if(seq !== dupSeq || editReplace) return;
      if(!ex){ nb.hidden = true; nb.innerHTML = ''; scheduleDupCheck.pop = false; return; }
      nb.hidden = false; nb.className = 'dup-note';
      nb.innerHTML = '<span class="dn-ic">!</span><span class="dn-tx"><b>برای ' + esc(toFa(d)) + ' گزارش ثبت کرده‌اید</b>'
        + '<u>' + esc(exSummary(ex)) + '</u></span>'
        + '<button type="button" class="mini go" data-dupedit="1">ویرایش همان گزارش</button>';
      /* با باز کردن فرم پیمانکاری یا عوض کردن تاریخ، علاوه بر نوار بالا
         یک پنجرهٔ هشدار هم می‌آید */
      const pk = d + '|' + nameKey(eng);
      if(scheduleDupCheck.pop && !dupPopped.has(pk)){
        scheduleDupCheck.pop = false;
        dupPopped.add(pk);
        const ch = await askChoice('برای این روز گزارش ثبت کرده‌اید',
          'گزارش پیمانکاری ' + toFa(d) + ' شما قبلاً ثبت شده است (' + exSummary(ex) + '). همان گزارش را ویرایش می‌کنید یا گزارش جداگانه‌ای می‌نویسید؟',
          [{k:'edit', t:'ویرایش همان گزارش', main:true},
           {k:'add', t:'نوشتن گزارش جداگانه'},
           {k:'', t:'بستن'}]);
        if(ch === 'edit'){
          const filled = Array.from(crewRows.querySelectorAll('.c-name, .c-act')).some(x => x.value.trim())
            || Array.from(issueRows.querySelectorAll('.i-text')).some(x => x.value.trim());
          if(filled && !(await askConfirm('فرم فعلی کنار گذاشته شود؟',
              'آنچه الان در فرم نوشته‌اید با گزارش ثبت‌شدهٔ ' + toFa(d) + ' جایگزین می‌شود.', 'باز کردن گزارش قبلی'))) return;
          loadReportIntoForm(d, eng, ex);
        }else if(ch === 'add'){
          dupOkKey = pk;          // هنگام ثبت دوباره پرسیده نمی‌شود
        }
      }
      scheduleDupCheck.pop = false;
    }, 450);
  }
  function loadReportIntoForm(d, eng, ex){
    crewRows.innerHTML = ''; issueRows.innerHTML = ''; machineRows.innerHTML = '';
    ex.rows.forEach(r => addCrew({name: pick(r,F.contractor), skill: pick(r,F.skill), ostad: String(num(pick(r,F.ostad))),
      shagerd: String(num(pick(r,F.shagerd))), zone: pick(r,F.zone), sub: pick(r,F.sub), activity: pick(r,F.activity), photos: pick(r,F.photos)}));
    ex.issues.forEach(r => addIssue({text: pick(r,I.text), zone: pick(r,I.zone), who: pick(r,I.who), photos: pick(r,I.photos)}));
    ex.machines.forEach(r => addMachine({name: pick(r,M.name), zone: pick(r,M.zone), sub: pick(r,M.sub)}));
    if(!crewRows.querySelector('.crew')) addCrew();
    if(!issueRows.querySelector('.issue')) addIssue();
    if(!machineRows.querySelector('.machine')) addMachine();
    editReplace = {date: d, eng: eng, ids: {
      activities: ex.rows.map(r => pick(r,F.id)).filter(Boolean),
      issues: ex.issues.map(r => pick(r,I.id)).filter(Boolean),
      machines: ex.machines.map(r => pick(r,M.id)).filter(Boolean)}};
    try{ renumber(); }catch(e){}
    totals(); saveNow();
    editBannerSync();
    msg('warn','گزارش ' + toFa(d) + ' در فرم باز شد؛ اصلاح کنید و «ثبت گزارش» را بزنید.');
    scrollToSection(document.getElementById('secW2'));
  }
  /* پس از ثبت موفقِ نسخهٔ ویرایش‌شده، ردیف‌های قبلی پاک می‌شوند */
  async function finishEditReplace(d, eng){
    const er = editReplace;
    editReplace = null;
    if(!er || er.date !== d || nameKey(er.eng) !== nameKey(eng)) return true;
    try{
      for(const t of ['activities', 'issues', 'machines']){
        const ids = er.ids[t] || [];
        for(let i = 0; i < ids.length; i += 40)
          await supaFetch(t + '?id=in.(' + ids.slice(i, i + 40).map(encodeURIComponent).join(',') + ')', {method:'DELETE'});
      }
      clearNetCache();
      return true;
    }catch(e){ return false; }
  }
  document.addEventListener('click', async e => {
    const ed = e.target.closest('[data-dupedit]');
    const cn = e.target.closest('[data-dupcancel]');
    if(!ed && !cn) return;
    e.preventDefault();
    if(cn){
      editReplace = null;
      const nb = document.getElementById('dupNote'); if(nb){ nb.hidden = true; nb.innerHTML = ''; }
      resetForm(true); scheduleDupCheck();
      return;
    }
    const d = normDate(dateInput.value), eng = document.getElementById('engineerName').value.trim() || activeUserName();
    ed.disabled = true;
    const ex = await existingReport(d, eng, document.getElementById('projectName').value.trim());
    ed.disabled = false;
    if(!ex){ showDialog('warn','گزارشی پیدا نشد','برای این روز گزارشی از شما پیدا نشد.'); scheduleDupCheck(); return; }
    const filled = Array.from(crewRows.querySelectorAll('.c-name, .c-act')).some(x => x.value.trim())
      || Array.from(issueRows.querySelectorAll('.i-text')).some(x => x.value.trim());
    if(filled && !(await askConfirm('فرم فعلی کنار گذاشته شود؟',
        'آنچه الان در فرم نوشته‌اید با گزارش ثبت‌شدهٔ ' + toFa(d) + ' جایگزین می‌شود.', 'باز کردن گزارش قبلی'))) return;
    loadReportIntoForm(d, eng, ex);
  });
  dateInput.addEventListener('change', () => scheduleDupCheck(true));
  dateInput.addEventListener('blur', scheduleDupCheck);
  document.getElementById('engineerName').addEventListener('change', scheduleDupCheck);
  /* با باز شدن فرم گزارش پیمانکاری هم بررسی می‌شود */
  document.addEventListener('click', e => { if(e.target.closest('[data-wmode="crew"]')) scheduleDupCheck(true); });

  let submitting = false, dupChecking = false;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if(submitting) return;          // ارسالِ در جریان، دوباره شروع نشود
    const raw = collect();
    const d = normDate(raw.date);
    if(document.querySelector('#crewRows .ph-it.busy, #issueRows .ph-it.busy')){
      msg('warn', 'چند لحظه صبر کنید تا آپلود عکس‌ها تمام شود، بعد ثبت کنید.');
      return;
    }
    /* ردیف بدون محل یا تخصص ثبت نمی‌شود؛ گزارش‌های طبقه و تخصص به آن‌ها وابسته‌اند */
    const badRows = [];
    raw.contractors.forEach((c, i) => { if(!(c.name || c.activity)) return; const miss = [];
      if(!c.name) miss.push('پیمانکار'); if(!c.skill) miss.push('تخصص'); if(!c.zone) miss.push('طبقه و محل');
      if(miss.length) badRows.push({i, miss}); });
    document.querySelectorAll('#crewRows .crew').forEach((el, i) => el.classList.toggle('invalid', badRows.some(b => b.i === i)));
    if(badRows.length){
      msg('err', 'چند ردیف ناقص است.');
      /* اولین خانهٔ خالیِ اولین ردیف ناقص قرمز و فوکوس می‌شود؛ بقیهٔ ردیف‌های ناقص قاب قرمز دارند */
      const f = document.querySelectorAll('#crewRows .crew')[badRows[0].i], b0 = badRows[0];
      const el = f && f.querySelector(b0.miss[0] === 'پیمانکار' ? '.c-name' : b0.miss[0] === 'تخصص' ? '.c-skill' : '.c-zone');
      needField(el || f, 'ردیف ' + toFa(b0.i + 1) + ': ' + b0.miss.join('، ') + ' لازم است' + (badRows.length > 1 ? ' (' + toFa(badRows.length) + ' ردیف ناقص)' : ''));
      return;
    }
    const contractors = [];
    raw.contractors.filter(c => c.name || c.activity).forEach(c => {
      const one = (zone, o, s, ph) => ({name:c.name, skill:c.skill, ostad:String(o), shagerd:String(s), zone, subzone:c.sub, activity:c.activity, photos:ph || ''});
      if(c.split && c.split.length > 1 && window.slParse){
        const P = window.slParse(c.zone), per = P.per || {};
        c.split.filter(x => x.o + x.s > 0).forEach((x, j) => contractors.push(one(window.slCompose([x.k], per[x.k] != null ? per[x.k] : P.l1), x.o, x.s, j ? '' : c.photos)));
        return;
      }
      contractors.push(one(c.zone, num(c.ostad), num(c.shagerd), c.photos));
    });
    const issues = [];
    (raw.issues || []).forEach(it => {
      /* عکس‌های یک ردیف چندخطی روی بند اولش ثبت می‌شود */
      String(it.text || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean)
        .forEach((t, k) => issues.push({text:t, zone: it.zone || '', who: it.who || '', photos: k ? '' : (it.photos || '')}));
    });
    const machines = (raw.machines || [])
      .filter(m => m.name)
      .map(m => ({name:m.name, zone:m.zone || '', sub:m.sub || ''}));

    if(!d){
      dateInput.classList.add('invalid'); dateNote.classList.add('show');
      msg('err','تاریخ نامعتبر است.');
      needField(dateInput, 'تاریخ گزارش را به شکل ۱۴۰۵/۰۶/۰۸ وارد کنید');
      return;
    }
    dateInput.classList.remove('invalid'); dateNote.classList.remove('show'); dateInput.value = d;
    if(!raw.project || !raw.engineer){
      const miss = [!raw.project ? 'نام پروژه' : '', !raw.engineer ? 'تهیه‌کنندهٔ گزارش' : ''].filter(Boolean);
      msg('err','مشخصات ناقص است.');
      needField(document.getElementById(!raw.project ? 'projectName' : 'engineerName') || document.getElementById('secW1'), miss.join(' و ') + ' را تکمیل کنید');
      return;
    }
    const isAdmin = raw.type === 'admin';
    const adm = collectAdmin();
    const admCount = adm.statements.filter(x => x.contractName || x.number || x.amount).length
      + adm.contracts.filter(x => x.title || x.number).length
      + adm.minutes.filter(x => x.subject || x.items.length).length
      + adm.letters.filter(x => x.subject || x.number).length;

    if(isAdmin){
      if(!admCount){
        msg('err','موردی وارد نشده است.');
        showDialog('warn','گزارش خالی است','حداقل یک مورد در بخش‌های گزارش اداری وارد کنید.');
        return;
      }
    }else if(!contractors.length && !issues.length && !machines.length){
      msg('err','گزارش خالی است.');
      showDialog('warn','گزارش خالی است','حداقل یک پیمانکار، یک مشکل یا یک مورد ماشین‌آلات وارد کنید.');
      scrollToSection(document.getElementById('secW2'));
      return;
    }

    /* گزارش تکراری: اگر همین نفر برای همین روز گزارش دارد و در حال
       ویرایش همان نیست، اول پرسیده می‌شود. */
    if(!isAdmin && !submitConfirmed){
      const k = d + '|' + nameKey(raw.engineer);
      const editing = editReplace && editReplace.date === d && nameKey(editReplace.eng) === nameKey(raw.engineer);
      if(!editing && dupOkKey !== k){
        if(dupChecking) return;
        dupChecking = true;
        let ex = null;
        try{ ex = await existingReport(d, raw.engineer, raw.project); }finally{ dupChecking = false; }
        if(ex){
          const ch = await askChoice('برای این روز گزارش ثبت کرده‌اید',
            'گزارش ' + toFa(d) + ' شما قبلاً ثبت شده است (' + exSummary(ex) + '). می‌خواهید همان گزارش را ویرایش کنید؟',
            [{k:'edit', t:'ویرایش همان گزارش', main:true},
             {k:'add', t:'ثبت به‌عنوان گزارش جداگانه'},
             {k:'', t:'انصراف'}]);
          if(ch === 'edit'){
            const ok2 = await askConfirm('فرم فعلی کنار گذاشته شود؟',
              'گزارش ثبت‌شدهٔ ' + toFa(d) + ' در فرم باز می‌شود و آنچه الان نوشته‌اید کنار گذاشته می‌شود.', 'باز کردن گزارش قبلی');
            if(ok2) loadReportIntoForm(d, raw.engineer, ex);
            return;
          }
          if(ch !== 'add') return;
          dupOkKey = k;
        }
      }
    }

    // همه‌چیز درست است؛ حالا یادآوری کپی متن پیش از ثبت
    // (فقط برای گزارش روزانه، و فقط یک بار)
    if(!isAdmin && !submitConfirmed){
      if(cfModal.hidden) cfModal.hidden = false;
      return;
    }
    submitConfirmed = false;
    submitting = true;

    const payload = isAdmin ? {
      type:'admin', date:d, project:raw.project, engineer:raw.engineer,
      statements: adm.statements, contracts: adm.contracts, minutes: adm.minutes, letters: adm.letters
    } : {
      type:'daily',
      date:d, project:raw.project, engineer:raw.engineer, contractors, issues, machines,
      machineNames: (raw.machines || []).map(m => m.name).filter(Boolean),
      issueParties: issues.map(i => i.who).filter(Boolean),
      totalOstad: contractors.reduce((s,c) => s+num(c.ostad),0),
      totalShagerd: contractors.reduce((s,c) => s+num(c.shagerd),0)
    };
    if(!isAdmin) payload.totalWorkers = payload.totalOstad + payload.totalShagerd;

    submitBtn.disabled = true;
    const sTx = submitBtn.querySelector('.db-tx');
    if(sTx) sTx.textContent = 'در حال ارسال...'; else submitBtn.textContent = 'در حال ارسال...';
    msg('warn','در حال ارسال گزارش...');

    let r, ok = false;
    try{
      r = await post(payload);
      ok = r.state === 'confirmed';
      if(r.state === 'sent') ok = await verify(payload);
    }catch(err){
      r = {state:'failed', detail: friendlyErr(err)};
    }finally{
      submitting = false;
      submitBtn.disabled = false;
      const sTx2 = submitBtn.querySelector('.db-tx');
      if(sTx2) sTx2.textContent = 'ثبت گزارش'; else submitBtn.textContent = 'ثبت گزارش';
    }

    if(ok){
      const mm = document.getElementById('chatModal');
      if(mm) mm.hidden = true;
      const wasEdit = !isAdmin && !!(editReplace && editReplace.date === d && nameKey(editReplace.eng) === nameKey(payload.engineer));
      const delOk = isAdmin ? true : await finishEditReplace(d, payload.engineer);
      dupOkKey = '';
      { const nb = document.getElementById('dupNote'); if(nb){ nb.hidden = true; nb.innerHTML = ''; } }
      msg('ok', wasEdit ? 'گزارش ویرایش شد.' : 'گزارش ثبت شد.');
      if(wasEdit && !delOk)
        showDialog('warn','نسخهٔ قبلی پاک نشد',
          'نسخهٔ ویرایش‌شدهٔ ' + d + ' ثبت شد ولی نسخهٔ قبلی پاک نشد. از بخش «ثبت‌شده‌ها» آن را حذف کنید.');
      else{ const cN = new Set(contractors.map(c => String(c.name || '').trim()).filter(Boolean));
        repDonePop({title: wasEdit ? 'گزارش ویرایش شد' : 'گزارش ثبت شد',
          sub: wasEdit ? 'گزارش ' + toFa(d) + ' با نسخهٔ اصلاح‌شده جایگزین شد.' : 'گزارش روزانهٔ ' + toFa(d) + (raw.project ? ' — ' + raw.project : '') + ' ثبت شد.',
          stats: isAdmin ? [] : [[cN.size, 'پیمانکار', 'sky'], [payload.totalOstad + payload.totalShagerd, 'نفر نیرو', 'ok'], [issues.length, 'مانع', 'bad'], [(raw.machines || []).filter(m => m && m.name).length, 'ماشین‌آلات', 'warn']],
          list: Array.from(cN), by: payload.engineer,
          viewLabel: isAdmin ? '' : 'دیدن ثبت‌شده‌ها',
          onView: () => { const b = document.getElementById('mineBlock'); if(b && !b.hidden) b.scrollIntoView({behavior: 'smooth', block: 'start'}); }}); }
      remember('projectList', [payload.project]);
      remember('engineerList', [payload.engineer]);
      remember('contractorList', contractors.map(c => c.name).concat(issues.map(i => i.who)));
      remember('skillList', contractors.map(c => c.skill));
      remember('zoneList', contractors.map(c => c.zone));
      remember('subList', contractors.map(c => c.subzone));
      remember('machineList', payload.machineNames || []);
      setTimeout(syncLists, 1200);
      mineEng = payload.engineer;
      mineDate = d;
      if(!isAdmin) showJustSent(payload);
      resetForm(false);
      dateInput.value = d;
      viewDate.value = d;
      refreshDateLong();
      if(!isAdmin) setTimeout(() => loadMine(payload.engineer, d), 500);
      if(!isAdmin && lastDate === d) setTimeout(loadReports, 1500);
      // اعلان «گزارش ثبت‌نشده» همین حالا بررسی و پاک می‌شود
      if(!isAdmin) setTimeout(() => { try{ checkMissingReports(); }catch(e){} }, 1200);
    }else if(r.state === 'sent'){
      mineEng = payload.engineer; mineDate = d;
      if(!isAdmin) showJustSent(payload);
      msg('warn','گزارش ارسال شد اما ثبت آن تأیید نشد.');
      showDialog('warn','تأیید نشد',
        'گزارش ارسال شد ولی ثبت آن تأیید نشد. اطلاعات فرم پاک نشده است؛ با دکمهٔ به‌روزرسانی بررسی کنید.');
    }else{
      msg('err','ارسال انجام نشد.');
      showDialog('err','ثبت انجام نشد',
        (r && r.detail ? r.detail + ' — ' : '') + 'اطلاعات فرم حفظ شد؛ اتصال را بررسی کنید و دوباره تلاش کنید.');
    }
  });
