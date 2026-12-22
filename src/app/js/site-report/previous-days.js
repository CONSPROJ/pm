  /* ====== مشکلات روز قبل ====== */
  function j2g(jy, jm, jd){
    var gy = (jy > 979) ? 1600 : 621;
    jy -= (jy > 979) ? 979 : 0;
    var days = (365*jy) + (Math.floor(jy/33)*8) + Math.floor(((jy%33)+3)/4) + 78 + jd
      + ((jm < 7) ? (jm-1)*31 : ((jm-7)*30) + 186);
    gy += 400*Math.floor(days/146097); days %= 146097;
    if(days > 36524){ gy += 100*Math.floor(--days/36524); days %= 36524; if(days >= 365) days++; }
    gy += 4*Math.floor(days/1461); days %= 1461;
    if(days > 365){ gy += Math.floor((days-1)/365); days = (days-1)%365; }
    var gd = days + 1;
    var ml = [0,31,((gy%4===0 && gy%100!==0)||(gy%400===0))?29:28,31,30,31,30,31,31,30,31,30,31];
    var gm;
    for(gm = 0; gm < 13 && gd > ml[gm]; gm++) gd -= ml[gm];
    return [gy, gm, gd];
  }
  function prevDay(faDate){
    const p = toEn(faDate).replace(/[^0-9]+/g,'/').split('/').filter(Boolean);
    if(p.length !== 3) return null;
    const g = j2g(+p[0], +p[1], +p[2]);
    const dt = new Date(g[0], g[1]-1, g[2]);
    dt.setDate(dt.getDate() - 1);
    const j = g2j(dt.getFullYear(), dt.getMonth()+1, dt.getDate());
    const pad = x => String(x).padStart(2,'0');
    return toFa(j[0] + '/' + pad(j[1]) + '/' + pad(j[2]));
  }

  // افزودن یک مشکل (با محل و پیمانکارش) به فرم امروز
  function addIssuesToForm(list){
    if(!list || !list.length) return;
    Array.from(issueRows.querySelectorAll('.issue')).forEach(el => {
      if(!el.querySelector('.i-text').value.trim()) el.remove();
    });
    list.forEach(it => addIssue({text: it.text, zone: it.zone, who: it.who}));
    if(!issueRows.querySelector('.issue')) addIssue();
    renumber(); totals(); saveNow();
    const rows = issueRows.querySelectorAll('.issue');
    const last = rows[rows.length - 1];
    if(last) focusEl(last, last.querySelector('.i-text'));
  }
  function addIssueToForm(it){ addIssuesToForm([it]); }

  let prevIssuesFlat = [];
  let prevShown = false;
  /* روزی که در تقویم «مشکلات سابق» انتخاب شده. خالی یعنی هنوز
     انتخابی نشده و فقط تقویم نشان داده می‌شود. */
  let prevIssDate = '';

  async function showPrevIssues(){
    const box = document.getElementById('prevIssues');
    const d = normDate(dateInput.value);
    if(!d){ box.innerHTML = '<div class="empty">اول تاریخ گزارش را وارد کنید.</div>'; return; }
    const me = (document.getElementById('engineerName').value.trim() || activeUserName());
    if(!me){ box.innerHTML = '<div class="empty">اول نام تهیه‌کنندهٔ گزارش را انتخاب کنید.</div>'; return; }

    /* تقویم همیشه بالای فهرست می‌ماند تا بشود روز دیگری را انتخاب
       کرد. تا وقتی روزی انتخاب نشده، فقط تقویم دیده می‌شود. */
    prevCalEng = me;
    const calBox = '<div id="prevIssCal" class="prev-cal"></div>';
    if(!prevIssDate){
      box.innerHTML = calBox
        + '<div class="empty">روزهای رنگی، روزهایی‌اند که در آنها مشکلی ثبت کرده‌اید.</div>';
      try{ await renderIssCal(me, ''); }catch(e){}
      return;
    }
    const pd = normDate(prevIssDate) || prevIssDate;
    box.innerHTML = calBox + '<div class="empty">در حال دریافت مشکلات '
      + esc(toFa(pd)) + ' ...</div>';
    try{ await renderIssCal(me, pd); }catch(e){}
    try{
      const day = await fetchDay(pd);
      const byEng = new Map();
      prevIssuesFlat = [];
      day.issues.filter(r => nameKey(pick(r,F.engineer)) === nameKey(me)).forEach(r => {
        const eng = pick(r,F.engineer) || 'گزارش‌دهنده ثبت‌نشده';
        const pi = {text: pick(r,I.text), zone: pick(r,I.zone), who: pick(r,I.who)};
        if(!pi.text) return;
        if(!byEng.has(eng)) byEng.set(eng, []);
        if(byEng.get(eng).some(x => x.text === pi.text && x.zone === pi.zone && x.who === pi.who)) return;
        pi.idx = prevIssuesFlat.length;
        prevIssuesFlat.push(pi);
        byEng.get(eng).push(pi);
      });
      const keepCal = () => {
        const c = document.getElementById('prevIssCal');
        return c ? c.outerHTML : calBox;
      };
      if(!byEng.size){
        box.innerHTML = keepCal() + '<div class="empty">در ' + esc(toFa(pd))
          + ' مشکلی از ' + esc(me) + ' ثبت نشده است.</div>';
        return;
      }
      box.innerHTML = keepCal()
        + '<div class="rule danger" style="margin-top:6px;"><h3>مشکلات ' + esc(toFa(pd)) + ' — ' + esc(me) + '</h3>'
        + '<span class="n">' + toFa(prevIssuesFlat.length) + '</span></div>'
        + '<button type="button" class="mini go" id="useAllIssues" style="margin-bottom:10px;">استفاده از همهٔ مشکلات</button>'
        + Array.from(byEng, ([eng, list]) =>
            '<div class="card-issue">'
            + list.map((it,ix) =>
                '<div class="iss-line"><span>' + toFa(ix+1) + ') ' + esc(it.text) + '</span> '
                + issueMetaHtml(it)
                + ' <button type="button" class="mini go" data-addiss="' + it.idx + '">استفاده / ویرایش</button></div>').join('')
            + '</div>').join('');
    }catch(e){
      box.innerHTML = calBox + '<div class="empty load-fail"><b>دریافت مشکلات انجام نشد</b>'
        + '<span>' + esc(friendlyErr(e)) + '</span></div>';
      try{ await renderIssCal(me, pd); }catch(e2){}
    }
  }

  /* تقویم درون‌خطیِ مشکلات سابق. از همان دادهٔ روزهای دارای گزارش
     استفاده می‌کند که برای پنجرهٔ گزارش سابق هم می‌گیریم. */
  let issCalYM = null;
  async function renderIssCal(eng, sel){
    const box = document.getElementById('prevIssCal');
    if(!box || !eng) return;
    const a = faParts(normDate(sel) || normDate(dateInput.value) || todayShamsi());
    if(!issCalYM) issCalYM = a ? [+a[0], +a[1]] : null;
    if(!issCalYM) return;
    box.innerHTML = '<div class="empty">در حال خواندن روزهای دارای مشکل…</div>';
    const days = await issueDaysOf(eng);
    box.innerHTML = prevCalHtml(issCalYM[0], issCalYM[1], days, sel);
  }

  document.getElementById('prevIssues').addEventListener('click', e => {
    // ماه قبل و بعد
    const nav = e.target.closest('#prevIssCal [data-pcm]');
    if(nav){
      if(!issCalYM) return;
      let [y, m] = issCalYM;
      m += (+nav.dataset.pcm);
      if(m < 1){ m = 12; y--; } else if(m > 12){ m = 1; y++; }
      issCalYM = [y, m];
      renderIssCal(prevCalEng, prevIssDate);
      return;
    }
    // انتخاب روز
    const day = e.target.closest('#prevIssCal [data-pcd]');
    if(day && !day.disabled){
      prevIssDate = day.dataset.pcd;
      showPrevIssues();
      return;
    }

    const all = e.target.closest('#useAllIssues');
    if(all){
      addIssuesToForm(prevIssuesFlat);
      all.textContent = 'همه اضافه شد ✓';
      setTimeout(() => { all.textContent = 'استفاده از همهٔ مشکلات'; }, 1800);
      return;
    }
    const b = e.target.closest('button[data-addiss]');
    if(!b) return;
    const it = prevIssuesFlat[+b.dataset.addiss];
    if(!it) return;
    addIssueToForm(it);
    b.textContent = 'اضافه شد ✓';
    setTimeout(() => { b.textContent = 'استفاده / ویرایش'; }, 1500);
  });

  document.getElementById('prevIssuesBtn').addEventListener('click', e => {
    prevShown = !prevShown;
    e.currentTarget.textContent = prevShown ? 'بستن مشکلات سابق' : 'مشکلات سابق';
    if(prevShown){ prevIssDate = ''; issCalYM = null; issCalCache = {eng:'', days:null};
      showPrevIssues(); }
    else document.getElementById('prevIssues').innerHTML = '';
  });

  /* ====== نمایش فوری گزارشِ تازه ارسال‌شده ====== */
  function showJustSent(payload){
    const block = document.getElementById('mineBlock');
    const body = document.getElementById('mineBody');
    const head = document.getElementById('mineTitle');
    const base = {'شناسه':'', 'تاریخ':payload.date, 'پروژه':payload.project, 'مهندس':payload.engineer};
    const rows = (payload.contractors || []).map(c => Object.assign({}, base, {
      'پیمانکار':c.name, 'تخصص':c.skill, 'استادکار':c.ostad, 'شاگرد':c.shagerd,
      'محل کارکرد':c.zone, 'موقعیت جزء':c.subzone, 'شرح فعالیت':c.activity
    }));
    const iss = (payload.issues || []).map(i => Object.assign({}, base, {
      'شرح مانع':i.text, 'محل مشکل':i.zone, 'پیمانکار مربوطه':i.who
    }));
    const mac = (payload.machines || []).map(m => Object.assign({}, base, {
      'ماشین‌آلات':m.name, 'محل کارکرد':m.zone, 'موقعیت جزء':m.sub
    }));
    if(!rows.length && !iss.length && !mac.length) return;
    lastMine = rows; lastMineIssues = iss; lastMineMachines = mac;
    lastMineDate = payload.date;
    block.hidden = false;
    if(head) head.textContent = 'ثبت‌شده‌های ' + payload.engineer + ' — ' + payload.date;
    body.innerHTML = renderMine(rows, iss, mac);
    if(typeof rebuildWriteJump === 'function') rebuildWriteJump();
  }

  /* ====== پنجرهٔ گزارش روز قبل ====== */
  const prevModal = document.getElementById('prevModal');
  let prevRows = [], prevDate = '', prevOffered = '', prevModalIssues = [];

  function closePrevModal(){ prevModal.hidden = true; }
  document.getElementById('prevModalX').addEventListener('click', closePrevModal);
  document.getElementById('prevModalClose').addEventListener('click', closePrevModal);
  prevModal.addEventListener('click', e => { if(e.target === prevModal) closePrevModal(); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && !prevModal.hidden) closePrevModal(); });

  function prevRowHtml(r, i){
    return '<div class="rv"><div class="top">'
      + '<b>'+esc(r.name || 'بدون نام')+'</b>'
      + (r.skill ? '<span class="pill sk">'+esc(r.skill)+'</span>' : '')
      + '<span class="pill">'+toFa(r.ostad)+' + '+toFa(r.shagerd)+' نفر</span>'
      + (r.zone ? '<span class="pill z">'+esc(r.zone)+'</span>' : '')
      + (r.sub ? '<span class="pill z">'+esc(r.sub)+'</span>' : '')
      + '<span class="row-act"><button type="button" class="mini" data-use="'+i+'">افزودن به فرم</button></span>'
      + '</div>'
      + (r.activity ? '<div class="act">'+esc(r.activity)+'</div>' : '')
      + '</div>';
  }

  function fillFromPrev(list){
    // ردیف‌های خالی فعلی حذف می‌شوند تا فرم شلوغ نشود
    Array.from(crewRows.querySelectorAll('.crew')).forEach(el => {
      const d = crewData(el);
      if(!d.name && !d.a && !d.o && !d.s) el.remove();
    });
    list.forEach(r => addCrew({
      name: r.name, skill: r.skill,
      ostad: r.ostad ? String(r.ostad) : '',
      shagerd: r.shagerd ? String(r.shagerd) : '',
      zone: r.zone, sub: r.sub, activity: r.activity
    }));
    if(!crewRows.querySelector('.crew')) addCrew();
    renumber(); totals(); saveNow();
  }

  /* ====== تقویم گزارش‌های سابق ======
     روزهایی که این شخص گزارش ثبت کرده رنگی می‌شوند، بقیه خاموش.
     بدون این، کاربر باید تاریخ‌ها را حدس می‌زد و یکی‌یکی امتحان
     می‌کرد تا به روزی برسد که گزارش دارد. */
  const PC_WD = ['ش','ی','د','س','چ','پ','ج'];
  let prevCalCache = {eng:'', days:null};
  let prevCalEng = '';
  let prevCalYM = null;   // [سال، ماه] ماهی که نمایش داده می‌شود

  /* روزهایی که این شخص «مشکل» ثبت کرده — نه روزهایی که گزارش داده.
     تقویم بخش مشکلات باید همین را نشان بدهد، وگرنه کاربر روی روزی
     می‌زند که گزارش دارد ولی مشکلی در آن ثبت نشده و صفحه خالی
     می‌آید. */
  let issCalCache = {eng:'', days:null};

  /* سقف پیش‌فرض Supabase هزار ردیف است؛ limit=8000 عملاً فقط هزار ردیف
     برمی‌گرداند و روزهای قدیمی‌تر در تقویم رنگ نمی‌گرفتند. */
  async function supaDates(table){
    const out = [];
    const step = 1000;
    for(let off = 0; off < 50000; off += step){
      const rw = await supaFetch(table + '?select=date_fa,engineer&order=date_fa.desc'
        + '&limit=' + step + '&offset=' + off);
      if(!rw || !rw.length) break;
      out.push.apply(out, rw);
      if(rw.length < step) break;
    }
    return out;
  }

  /* روزهای دارای ردیف در یک جدول برای یک مهندس (همهٔ مهندس‌ها اگر خالی) */
  async function engDaysOf(table, eng){
    const k = nameKey(eng), out = new Set();
    try{ ((await supaDates(table)) || []).forEach(x => { if(!x || !x.date_fa) return; if(k && nameKey(x.engineer || '') !== k) return; const dk = dayKey(x.date_fa); if(dk) out.add(dk); }); }catch(e){}
    return out;
  }
  async function issueDaysOf(eng){
    const k = nameKey(eng);
    if(issCalCache.eng === k && issCalCache.days) return issCalCache.days;
    const out = await engDaysOf('issues', eng);
    issCalCache = {eng: k, days: out};
    return out;
  }

  /* دو نکته که باعث می‌شد هیچ روزی علامت نخورد:
     ۱) تاریخ‌ها با ارقام فارسی ذخیره می‌شوند ولی تقویم رشتهٔ لاتین
        می‌سازد، پس مقایسهٔ مستقیم هیچ‌وقت درست درنمی‌آمد. حالا هر دو
        سمت با dayKey یکسان می‌شوند.
     ۲) تطابق نام مهندس با eq. به فاصله و نیم‌فاصله حساس است. نام‌ها
        سمت خودمان با nameKey مقایسه می‌شوند تا اختلاف نگارشی
        فهرست را خالی نکند. */
  async function reportDaysOf(eng){
    const k = nameKey(eng);
    if(prevCalCache.eng === k && prevCalCache.days) return prevCalCache.days;
    const out = await engDaysOf('activities', eng);
    prevCalCache = {eng: k, days: out};
    return out;
  }

  function prevCalHtml(y, m, marked, sel){
    const pad = x => String(x).padStart(2,'0');
    const first = y + '/' + pad(m) + '/01';
    const nY = (m === 12) ? y + 1 : y, nM = (m === 12) ? 1 : m + 1;
    const len = faDiff(first, nY + '/' + pad(nM) + '/01') || 30;

    /* شنبه اولین ستون است. getDay: یکشنبه ۰ … شنبه ۶ */
    const d0 = faToDate(first);
    const lead = d0 ? ((d0.getDay() + 1) % 7) : 0;

    const cells = [];
    for(let i = 0; i < lead; i++) cells.push('<span class="pc-x"></span>');
    for(let d = 1; d <= len; d++){
      const fa = y + '/' + pad(m) + '/' + pad(d);
      const has = marked.has(dayKey(fa));
      const on  = (sel && dayKey(sel) === dayKey(fa));
      cells.push('<button type="button" class="pc-d'
        + (has ? ' has' : '') + (on ? ' on' : '') + '" '
        + (has ? '' : 'disabled ')
        + 'data-pcd="' + esc(fa) + '" '
        + 'title="' + esc(toFa(fa)) + (has ? ' — گزارش دارد' : ' — گزارشی نیست') + '">'
        + toFa(d) + '</button>');
    }

    return '<div class="pc-head">'
      + '<button type="button" class="pc-nav" data-pcm="-1" aria-label="ماه قبل">‹</button>'
      + '<b>' + FA_MONTHS[m-1] + ' ' + toFa(y) + '</b>'
      + '<button type="button" class="pc-nav" data-pcm="1" aria-label="ماه بعد">›</button>'
      + '</div>'
      + '<div class="pc-wd">' + PC_WD.map(x => '<span>' + x + '</span>').join('') + '</div>'
      + '<div class="pc-grid">' + cells.join('') + '</div>';
  }

  async function renderPrevCal(eng, sel){
    const box = document.getElementById('prevCal');
    if(!box || !eng) return;
    const a = faParts(normDate(sel) || todayShamsi());
    if(!prevCalYM) prevCalYM = a ? [+a[0], +a[1]] : null;
    if(!prevCalYM) return;
    box.innerHTML = '<div class="empty">در حال خواندن روزهای دارای گزارش…</div>';
    const days = await reportDaysOf(eng);
    box.innerHTML = prevCalHtml(prevCalYM[0], prevCalYM[1], days, sel);
  }

  async function offerPrevReport(eng, manual, pickDate){
    const body = document.getElementById('prevModalBody');
    const d = normDate(dateInput.value);
    if(!d && !pickDate){ if(manual) showDialog('warn','تاریخ لازم است','اول تاریخ گزارش را وارد کنید.'); return; }
    if(!eng){ if(manual) showDialog('warn','نام لازم است','اول نام تهیه‌کننده را انتخاب کنید.'); return; }

    /* با زدن «مشکلات سابق» هیچ روزی از پیش انتخاب نمی‌شود: پنجره با
       تقویم باز می‌شود و کاربر خودش روز را می‌زند. باز شدن روی روز
       قبل، اغلب صفحهٔ خالی می‌داد چون آن روز گزارشی نداشت. */
    if(manual && !pickDate){
      prevCalEng = eng;
      prevCalYM = null;
      prevDate = '';
      const pd0 = document.getElementById('prevPickDate');
      if(pd0) pd0.value = '';
      document.getElementById('prevModalTitle').textContent = 'گزارش‌های سابق — ' + eng;
      body.innerHTML = '<div class="empty">یکی از روزهای رنگیِ تقویم را انتخاب کنید.</div>';
      document.getElementById('useAllPrev').style.display = 'none';
      document.getElementById('useAllPrevIssues').style.display = 'none';
      prevModal.hidden = false;
      try{ await renderPrevCal(eng, ''); }catch(e){}
      return;
    }

    prevDate = normDate(pickDate) || prevDay(d);
    const pd = document.getElementById('prevPickDate');
    if(pd) pd.value = toFa(prevDate);
    document.getElementById('prevModalTitle').textContent = 'گزارش ' + prevDate + ' — ' + eng;
    if(manual){
      body.innerHTML = '<div class="empty">در حال دریافت...</div>';
      prevModal.hidden = false;
    }
    // تقویم روزهای دارای گزارش، هم‌زمان با دریافت خودِ گزارش
    try{ renderPrevCal(eng, prevDate); }catch(e){}
    prevCalEng = eng;
    let day = {rows:[], issues:[], machines:[]};
    try{ day = await fetchDay(prevDate); }catch(e){
      if(manual) body.innerHTML = '<div class="empty">دریافت اطلاعات انجام نشد.</div>';
      return;
    }
    const mine = day.rows.filter(r => nameKey(pick(r,F.engineer)) === nameKey(eng));
    prevModalIssues = [];
    prevRows = mine
      .map(r => ({
        name: pick(r,F.contractor), skill: pick(r,F.skill),
        ostad: num(pick(r,F.ostad)), shagerd: num(pick(r,F.shagerd)),
        zone: pick(r,F.zone), sub: pick(r,F.sub), activity: pick(r,F.activity)
      }))
      .filter(r => r.name || r.activity || r.ostad || r.shagerd);
    prevRows.sort((a,b) => byZone({z:a.zone, c:a.name}, {z:b.zone, c:b.name}));

    const issues = [];
    day.issues.filter(r => nameKey(pick(r,F.engineer)) === nameKey(eng)).forEach(r => {
      const pi = {text: pick(r,I.text), zone: pick(r,I.zone), who: pick(r,I.who)};
      if(pi.text && !issues.some(x => x.text === pi.text && x.zone === pi.zone && x.who === pi.who)) issues.push(pi);
    });
    prevModalIssues = issues;

    if(!prevRows.length && !issues.length){
      if(manual) body.innerHTML = '<div class="empty">در ' + esc(toFa(prevDate))
        + ' گزارشی از شما ثبت نشده است. از تقویم بالا یکی از روزهای رنگی را بزنید.</div>';
      return;
    }

    body.innerHTML = (prevRows.length
        ? prevRows.map(prevRowHtml).join('')
        : '<div class="empty">در این تاریخ فعالیتی ثبت نشده است.</div>')
      + (issues.length
        ? '<div class="rule danger"><h3>مشکلات همان روز</h3></div>'
          + '<div class="card-issue">' + issues.map((it,ix) =>
              '<div class="iss-line"><span>' + toFa(ix+1) + ') ' + esc(it.text) + '</span> '
              + issueMetaHtml(it)
              + ' <button type="button" class="mini go" data-addiss-m="' + ix + '">استفاده / ویرایش</button></div>').join('') + '</div>'
        : '');
    document.getElementById('useAllPrev').style.display = prevRows.length ? '' : 'none';
    document.getElementById('useAllPrevIssues').style.display = issues.length ? '' : 'none';
    prevModal.hidden = false;
  }

  document.getElementById('mineBody').addEventListener('click', e => {
    const b = e.target.closest('button[data-toform]');
    if(!b || !lastMine) return;
    const r = lastMine[+b.dataset.toform];
    if(!r) return;
    fillFromPrev([{
      name: pick(r,F.contractor), skill: pick(r,F.skill),
      ostad: num(pick(r,F.ostad)), shagerd: num(pick(r,F.shagerd)),
      zone: pick(r,F.zone), sub: pick(r,F.sub), activity: pick(r,F.activity)
    }]);
    b.textContent = 'کپی شد ✓';
    setTimeout(() => { b.textContent = 'کپی به فرم'; }, 1500);
  });

  document.getElementById('prevModalBody').addEventListener('click', e => {
    const bi = e.target.closest('button[data-addiss-m]');
    if(bi){
      const it = prevModalIssues[+bi.dataset.addissM];
      if(it){
        addIssueToForm(it);
        closePrevModal();
      }
      return;
    }
    const b = e.target.closest('button[data-use]');
    if(!b) return;
    const r = prevRows[+b.dataset.use];
    if(!r) return;
    fillFromPrev([r]);
    b.textContent = 'اضافه شد ✓';
    setTimeout(() => { b.textContent = 'افزودن به فرم'; }, 1500);
  });
  document.getElementById('useAllPrevIssues').addEventListener('click', () => {
    if(!prevModalIssues.length) return;
    addIssuesToForm(prevModalIssues);
    closePrevModal();
    msg('warn','مشکلات ' + prevDate + ' در فرم بارگذاری شد؛ در صورت نیاز ویرایششان کنید.');
  });
  document.getElementById('useAllPrev').addEventListener('click', () => {
    if(!prevRows.length) return;
    fillFromPrev(prevRows);
    closePrevModal();
    msg('warn','گزارش ' + prevDate + ' در فرم بارگذاری شد؛ اعداد و شرح فعالیت را برای امروز اصلاح کنید.');
  });
  document.getElementById('prevReportBtn').addEventListener('click', () => {
    offerPrevReport((document.getElementById('engineerName').value.trim() || activeUserName()), true);
  });
  document.getElementById('prevPickGo').addEventListener('click', () => {
    const v = normDate(document.getElementById('prevPickDate').value);
    if(!v){ showDialog('warn','تاریخ نامعتبر','یک تاریخ شمسی معتبر انتخاب کنید.'); return; }
    offerPrevReport((document.getElementById('engineerName').value.trim() || activeUserName()), true, v);
  });
  document.getElementById('prevPickPrev').addEventListener('click', () => {
    const cur = normDate(document.getElementById('prevPickDate').value) || prevDate;
    const back = prevDay(cur || normDate(dateInput.value) || todayShamsi());
    offerPrevReport((document.getElementById('engineerName').value.trim() || activeUserName()), true, back);
  });
  /* کلیک روی تقویم: روز و ماه */
  document.getElementById('prevCal').addEventListener('click', e => {
    const nav = e.target.closest('[data-pcm]');
    if(nav){
      const step = +nav.dataset.pcm;
      if(!prevCalYM) return;
      let [y, m] = prevCalYM;
      m += step;
      if(m < 1){ m = 12; y--; } else if(m > 12){ m = 1; y++; }
      prevCalYM = [y, m];
      renderPrevCal(prevCalEng, prevDate);
      return;
    }
    const day = e.target.closest('[data-pcd]');
    if(!day || day.disabled) return;
    const d = day.dataset.pcd;
    const pd = document.getElementById('prevPickDate');
    if(pd) pd.value = toFa(d);
    offerPrevReport(prevCalEng, true, d);
  });

  document.getElementById('prevPickDate').addEventListener('change', () => {
    const v = normDate(document.getElementById('prevPickDate').value);
    if(v) offerPrevReport((document.getElementById('engineerName').value.trim() || activeUserName()), true, v);
  });

