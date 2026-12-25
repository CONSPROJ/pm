  /* ====== هماهنگی زنده ======
     وقتی برگهٔ کارگری باز است و تغییرِ ثبت‌نشده‌ای ندارید، هر چند ثانیه دادهٔ
     همان روز چک می‌شود؛ اگر کس دیگری چیزی ثبت یا عوض کرده باشد، صفحه بی‌صدا
     و سر جای خودش به‌روز می‌شود — بدون ریفرش */
  let wrkSyncSig = null, wrkSyncDay = '', wrkSyncBusy = false;
  function wrkHasLocalEdits(){
    try{
      if(['daily', 'ot'].some(k => wrkDirty[k].size || wrkGone[k].size)) return true;
      if(wrkEditing && wrkEditing.size) return true;
      if(wrkMatGone && wrkMatGone.size) return true;
      const a = document.activeElement, box = document.getElementById('wrkBody');
      if(a && box && box.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;
    }catch(e){ return true; }
    return false;
  }
  async function wrkSyncTick(){
    if(wrkSyncBusy || wrkBusy || document.visibilityState !== 'visible') return;
    const box = document.getElementById('wrkBody');
    if(!box || !box.offsetParent || ['daily', 'ot', 'mat', 'hrs'].indexOf(wrkTab) === -1) return;
    if(document.querySelector('.modal-bg:not([hidden])')) return;
    const d = wrkDateVal();
    if(d !== wrkSyncDay){ wrkSyncDay = d; wrkSyncSig = null; }
    wrkSyncBusy = true;
    try{
      const q = 'date_fa=eq.' + encodeURIComponent(d);
      const [a, b, c] = await Promise.all([
        supaFetch('worker_daily?select=*&' + q + '&order=worker_code.asc', {prefer:'return=representation'}).catch(() => null),
        supaFetch('worker_ot?select=*&' + q + '&order=worker_code.asc', {prefer:'return=representation'}).catch(() => null),
        supaFetch('material_move?select=*&' + q + '&order=id.asc', {prefer:'return=representation'}).catch(() => null)]);
      if(a == null && b == null && c == null) return;
      const sig = JSON.stringify([a, b, c]);
      const changed = wrkSyncSig != null && sig !== wrkSyncSig;
      wrkSyncSig = sig;
      if(changed && !wrkHasLocalEdits() && wrkDateVal() === d){
        const y = window.scrollY;
        wrkForce = true;
        await wrkRender();
        try{ window.scrollTo(0, y); }catch(e){}
      }
    }catch(e){}
    finally{ wrkSyncBusy = false; }
  }
  setInterval(() => { wrkSyncTick(); }, 60000);   // هر دقیقه؛ با برگشتن به برنامه هم همان لحظه
  document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') setTimeout(wrkSyncTick, 400); });
  document.addEventListener('change', async e => { const i = e.target; if(!i || !i.matches || !i.matches('[data-hrsfrom], [data-hrsto]')) return; const v = normDate(i.value); if(!v) return;
    if(i.dataset.hrsfrom != null) wrkHrsFrom = v; else wrkHrsTo = v; try{ await wrkRender(); }catch(er){} });
  async function wrkRender(){
    const box = document.getElementById('wrkBody');
    if(!box) return;
    wrkSyncSig = null;
    const tok = ++wrkRenderTok;
    const tab0 = wrkTab;
    const had = box.firstElementChild && !box.querySelector(':scope > .empty');
    if(had){
      /* کم‌رنگ شدن فقط وقتی خواندن واقعاً طول بکشد؛ با تغییرهای کوچک صفحه چشمک نمی‌زند */
      clearTimeout(box.__wkB);
      box.__wkB = setTimeout(() => { if(tok === wrkRenderTok) box.classList.add('wk-busy'); }, tab0 === wrkRenderedTab ? 900 : 120);
    }else{
      box.innerHTML = '<div class="wk-skel" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';
    }
    const stale = () => tok !== wrkRenderTok;
    const paint = html => {
      if(stale()) return false;
      clearTimeout(box.__wkB);
      /* همان زبانه: فقط تکهٔ عوض‌شده. زبانهٔ تازه: ساخت کامل */
      if(tab0 !== wrkRenderedTab) box.replaceChildren();
      uiPaint(box, html, {keep: WRK_KEEP});
      box.classList.remove('wk-busy');
      try{ wm3Sync(); }catch(e){}
      return true;
    };
    const cap = document.getElementById('wrkManCap');
    if(cap){
      cap.hidden = !wrkCanManage();
      /* نشانِ درخواست‌های در انتظار روی خود زبانه؛ منتظرش نمی‌مانیم */
      if(!cap.hidden){
        wrkLoadPending().then(() => {
          cap.textContent = 'مدیریت کارگران'
            + (wrkPending.length ? ' (' + toFa(wrkPending.length) + ')' : '');
          cap.classList.toggle('has-pend', wrkPending.length > 0);
        }).catch(() => {});
      }
    }
    const cap2 = document.getElementById('wrkHrsCap');
    if(cap2) cap2.hidden = !wrkCanManage();
    const lbl = document.getElementById('wrkDayLbl');
    if(lbl) lbl.textContent = wrkDayLabel(wrkDateVal());
    try{
      await wrkLoadWorkers();
      if(stale()) return;
      if(tab0 === 'man'){
        await wrkLoadPending();
        if(paint(wrkManHtml())) wrkRenderedTab = tab0;
        return;
      }
      if(tab0 === 'hrs'){
        await wrkLoadDay(wrkForce); wrkForce = false;
        wrkRefreshLive();
        if(!paint(wrkHrsHtml())) return;
        wrkRenderedTab = tab0;
        if(wrkHrsMode === 'month') wrkHrsMonthFill().then(hrsFilter, () => {});
        else { wrkBalanceLine(); hrsFilter(); }
        return;
      }
      await wrkLoadDay(wrkForce);
      wrkForce = false;
      wrkRefreshLive();
      const first = wrkRenderedTab !== tab0;
      if(!paint((tab0 === 'mat') ? wrkMatHtml() : wrkFormHtml(tab0))) return;
      wrkRenderedTab = tab0;
      if(first) moIn(box, 'up');
    }catch(e){
      if(stale()) return;
      clearTimeout(box.__wkB); box.classList.remove('wk-busy');
      box.innerHTML = '<div class="empty">دریافت اطلاعات انجام نشد.</div>';
    }
  }

  /* ---------- ثبت ---------- */
  async function wrkSaveDaily(kind){
    if(wrkBusy) return;
    const d = wrkDateVal(), proj = wrkProjVal();
    /* اگر گزارش‌های همین روز خوانده نشده یا تاریخ بعد از خواندن عوض شده، ثبت رونویسیِ ردیف‌های دیگران می‌شد */
    if(wrkDayAt !== d){ showDialog('warn', 'تاریخ عوض شده', 'گزارش‌های ' + toFa(d) + ' هنوز خوانده نشده. چند لحظه صبر کنید و دوباره «ثبت» را بزنید.'); try{ wrkForce = true; await wrkRender(); }catch(e){} return; }
    if(wrkDayErr){ showDialog('err', 'ثبت انجام نشد', 'گزارش‌های ثبت‌شدهٔ این روز از سرور خوانده نشد، پس ثبت ممکن است کار دیگران را رونویسی کند. اینترنت را بررسی و صفحه را تازه کنید؛ چیزی که نوشته‌اید تا تازه کردن روی صفحه می‌ماند.'); return; }
    const me = wrkMe();
    const tbl = (kind === 'ot') ? 'worker_ot' : 'worker_daily';
    const rows = [];
    let missing = 0;
    /* فقط سطرهایی که در همین صفحه عوض شده‌اند فرستاده می‌شوند. */
    const gone = [];
    wrkGone[kind].forEach(key => {
      const c0 = wrkData[kind].get(key);
      if(c0 && c0.engineer) return;
      const w0 = workersLive.find(x => (x.code || x.name) === key);
      gone.push(w0 ? (w0.code || w0.name) : key);
    });
    workersLive.forEach(w => {
      const key = w.code || w.name;
      const c = wrkData[kind].get(key);
      if(!c || !c.engineer) return;
      if(!wrkDirty[kind].has(key) && !c.auto) return;
      if(!wrkCanEditRow(c) && !c.auto) return;
      if(kind === 'ot' && !String(c.activity || '').trim()){ missing++; return; }
      c.t1 = wrkNormTime(c.t1) || ''; c.t2 = wrkNormTime(c.t2) || '';
      if(kind === 'daily' && (c.state || 'ok') !== 'ok'){
        /* غایب و انضباطی و جریمه بدون شرح فعالیت هم ثبت می‌شوند */
      }
      const base = {
        date_fa: d, project: proj, worker_code: w.code || w.name, worker_name: w.name,
        worker_role: wrkRole(w) || '', activity: String(c.activity || '').trim(),
        zone: String(c.zone || '').trim(), engineer: c.engineer,
        /* اگر کسی جز خودِ مهندس سطر را عوض کرد، نامش با نشانه می‌ماند */
        created_by: (c.auto || nameKey(c.engineer) === nameKey(me)) ? c.engineer : (WRK_EDIT_MARK + me)
      };
      c.by = base.created_by;
      if(kind === 'ot'){
        base.t_start = toEn(c.t1 || ''); base.t_end = toEn(c.t2 || '');
        c.t3 = wrkNormTime(c.t3) || ''; c.t4 = wrkNormTime(c.t4) || '';
        if(c.t3 || c.t4 || (c.orig && (c.orig.t3 || c.orig.t4))){ base.t_start2 = toEn(c.t3 || ''); base.t_end2 = toEn(c.t4 || ''); }
        base.hours = wrkOtH(c);
      }else{
        base.state = c.state || 'ok';
        base.t_in = toEn(c.t1 || ''); base.t_out = toEn(c.t2 || '');
      }
      rows.push(base);
    });
    /* دو کارگر با یک کد: پایگاه‌داده کل ثبت را رد می‌کرد؛ اینجا با نام‌ها گفته می‌شود */
    { const seen = new Map(), dup = [];
      rows.forEach(r => { const k = String(r.worker_code); if(seen.has(k)) dup.push(seen.get(k) + ' و ' + r.worker_name + ' (کد ' + k + ')'); else seen.set(k, r.worker_name); });
      if(dup.length){ showDialog('err', 'کد تکراری', 'این کارگرها کد یکسان دارند و گزارششان با هم ثبت نمی‌شود:\n\n' + dup.join('\n') + '\n\nدر «مدیریت کارگران» کد یکی را عوض کنید.'); return; } }
    if(!rows.length && !gone.length){
      showDialog('warn', 'چیزی برای ثبت نیست',
        missing ? 'برای اضافه کاری، شرح فعالیت الزامی است.'
                : 'تغییری برای ثبت نیست. اول کارگری را اضافه یا سطری را ویرایش کنید.');
      return;
    }
    wrkBusy = true;
    try{
      /* تغییرِ سطرهای از قبل ثبت‌شده، پیش از نوشتن، در تاریخچه می‌نشیند */
      const logs = [];
      workersLive.forEach(w => {
        const key = w.code || w.name;
        const c = wrkData[kind].get(key);
        if(!c || !c.id || !c.orig || !wrkDirty[kind].has(key)) return;
        let tx = wrkDiffText(kind, c.orig, c);
        if(tx && wrkWhy[kind].get(key)) tx += ' — دلیل: ' + wrkWhy[kind].get(key);
        const o = c.orig || {};
        const prevJ = JSON.stringify({engineer: o.engineer || '', state: o.state || 'ok', t1: o.t1 || '', t2: o.t2 || '', zone: o.zone || '', activity: o.activity || ''});
        if(tx) logs.push({date_fa: todayShamsi(), from_name: me, to_name: c.engineer || me, kind: WRK_LOG_KIND,
          item_id: wrkLogKey(kind, w.code || key), title: toEn(d), message: tx + WRK_PREV_SEP + prevJ, seen: true});
      });
      gone.forEach(code => {
        logs.push({date_fa: todayShamsi(), from_name: me, to_name: me, kind: WRK_LOG_KIND,
          item_id: wrkLogKey(kind, code), title: toEn(d), message: 'از گزارش برداشته شد' + (wrkWhy[kind].get(code) ? ' — دلیل: ' + wrkWhy[kind].get(code) : ''), seen: true});
      });
      /* کارگرِ تازه‌ای که از همان اول غایب یا انضباطی ثبت شده: دلیلش در تاریخچه */
      workersLive.forEach(w => {
        const key = w.code || w.name;
        const c = wrkData[kind].get(key);
        if(!c || c.id || !c.engineer || !wrkDirty[kind].has(key) || !wrkWhy[kind].get(key)) return;
        logs.push({date_fa: todayShamsi(), from_name: me, to_name: c.engineer || me, kind: WRK_LOG_KIND,
          item_id: wrkLogKey(kind, w.code || key), title: toEn(d), message: 'ثبت ' + wrkStateOf(c.state || 'ok').t + ' — دلیل: ' + wrkWhy[kind].get(key), seen: true});
      });
      if(rows.length){ try{ await supaFetch(tbl + '?on_conflict=date_fa,worker_code', {
          method:'POST', headers:{'Prefer':'resolution=merge-duplicates'}, body: rows
        }); }catch(er0){
          /* ستون‌های بازهٔ دوم هنوز ساخته نشده (worker_ot_range2.sql): بی آن ثبت و هشدار */
          if(kind === 'ot' && /t_start2|t_end2|PGRST204|column/i.test(String(er0 && (er0.message || er0)))){ const r2 = rows.map(r => { const x = Object.assign({}, r);  delete x.t_start2; delete x.t_end2; return x; });
            await supaFetch(tbl + '?on_conflict=date_fa,worker_code', {method:'POST', headers:{'Prefer':'resolution=merge-duplicates'}, body: r2});
            if(rows.some(r => r.t_start2 || r.t_end2)) setTimeout(() => showDialog('warn', 'بازهٔ دوم ذخیره نشد', 'ساعت کل (با بازهٔ دوم) ثبت شد، ولی خود ساعت‌های بازهٔ دوم جا ندارند. فایل worker_ot_range2.sql را یک‌بار در Supabase اجرا کنید.'), 600); }
          else throw er0; } }
      if(logs.length){ try{ await supaFetch('nudges', {method:'POST', body: logs}); }catch(e){} }
      for(const code of gone){
        await supaFetch(tbl + '?date_fa=eq.' + encodeURIComponent(d) + '&worker_code=eq.' + encodeURIComponent(code),
          {method:'DELETE'});
      }
      wrkDirty[kind].clear(); wrkGone[kind].clear(); wrkWhy[kind].clear();
      clearNetCache(); wrkForce = true;
      try{ crewCache.clear(); }catch(e){}
      { const cnt = k => rows.filter(r => (r.state || 'ok') === k).length;
        const hrs = kind === 'ot' ? Math.round(rows.reduce((a, r) => a + (+r.hours || 0), 0) * 10) / 10 : 0;
        repDonePop({title: kind === 'ot' ? 'اضافه‌کاری ثبت شد' : 'گزارش کارگری ثبت شد',
          sub: (kind === 'ot' ? 'اضافه‌کاری ' : 'حضور و غیاب ') + toFa(d) + ' ثبت شد' + (missing ? '؛ ' + toFa(missing) + ' مورد بدون شرح فعالیت رد شد.' : '.'),
          stats: kind === 'ot' ? [[rows.length, 'کارگر', 'sky', 1], [hrs, 'ساعت', 'ok']] : [[cnt('ok'), 'حاضر', 'ok'], [cnt('off'), 'غایب', 'bad'], [cnt('disc'), 'انضباطی', 'warn'], [gone.length, 'برداشته‌شده', '']].concat(rows.length ? [] : [[0, 'کارگر', 'sky', 1]]),
          by: me}); }
      await wrkRender();
    }catch(err){
      showDialog('err','ثبت نشد', friendlyErr(err)
        + ' — اگر جدول‌های کارگری ساخته نشده‌اند، فایل SQL را یک‌بار اجرا کنید.');
    }finally{ wrkBusy = false; }
  }

  async function wrkSaveMat(){
    if(wrkBusy) return;
    const d = wrkDateVal(), proj = wrkProjVal();
    /* ردیف‌های قبلی فرم مال تاریخ خوانده‌شده‌اند؛ با تاریخ عوض‌شده، ثبت آن‌ها را از روز قبل پاک می‌کرد */
    if(wrkDayAt !== d){ showDialog('warn', 'تاریخ عوض شده', 'انتقال مصالح ' + toFa(d) + ' هنوز خوانده نشده. چند لحظه صبر کنید و دوباره «ثبت» را بزنید.'); try{ wrkForce = true; await wrkRender(); }catch(e){} return; }
    const me = wrkMe();
    /* فقط ردیف‌هایی که این کاربر اجازهٔ تغییرشان را دارد نوشته و
       جایگزین می‌شوند؛ ردیف‌های دیگران دست نمی‌خورند */
    const mine = wrkMat.filter(r => matCanEdit(r));
    const mk = withCol => mine.filter(r => String(r.material || '').trim()).map(r => {
      const expert = String(r.who || me || '').trim();
      const o = {
        date_fa: d, day_name: wrkDayLabel(d).split(' —')[0], project: proj, expert: expert,
        material: String(r.material).trim(),
        qty: r.qty === '' ? null : Number(toEn(String(r.qty)).replace(/[^\d.-]/g,'')) || null,
        unit: r.unit || '', src: r.src || '', dst: r.dst || '',
        party: r.party || '', note: r.note || '', owner: r.who || '', created_by: me
      };
      if(withCol) o.method = r.method || null;
      else if(r.method) o.note = (o.note ? o.note + ' ' : '') + '[روش انتقال: ' + r.method + ']';
      return o;
    });
    let rows = mk(matMethodCol !== false);
    if(!rows.length && !mine.some(r => r.id) && !wrkMatGone.size){ showDialog('warn','چیزی برای ثبت نیست','دست‌کم نوع یک مصالح را بنویسید.'); return; }
    /* انتقال مصالح فقط تا پایان همان روز ثبت یا ویرایش می‌شود (ادمین و دارندهٔ «ویرایش همه» مستثنا) */
    { let ex = false; try{ ex = canAny('crew.editAny'); }catch(e){}
      if(pmRule('matSameDay', true) && !ex && normDate(d) !== normDate(todayShamsi())){ showDialog('warn','مهلت ثبت گذشته', 'انتقال مصالح فقط تا پایان همان روز ثبت می‌شود. برای ' + toFa(d) + ' دیگر نمی‌توانید ثبت یا ویرایش کنید؛ از مدیر بخواهید.'); return; } }
    wrkBusy = true;
    try{
      /* اول ردیف‌های تازه ثبت می‌شوند، بعد ردیف‌های قبلی همین فرم پاک
         می‌شوند.؛ اگر ثبت شکست می‌خورد، مصالح
         آن روز از دست می‌رفت. */
      const oldIds = mine.map(r => r.id).filter(Boolean).concat([...wrkMatGone]);
      try{
        if(rows.length) await supaFetch('material_move', {method:'POST', body: rows});
        if(matMethodCol === null && rows.length) matMethodCol = true;
      }catch(e1){
        if(matMethodCol === false || !/method|PGRST204|column/i.test(String(e1 && e1.message || e1))) throw e1;
        matMethodCol = false;
        rows = mk(false);
        await supaFetch('material_move', {method:'POST', body: rows});
      }
      for(let i2 = 0; i2 < oldIds.length; i2 += 40){
        await supaFetch('material_move?id=in.(' + oldIds.slice(i2, i2 + 40).map(encodeURIComponent).join(',') + ')',
          {method:'DELETE'});
      }
      wrkMatGone = new Set();
      clearNetCache(); wrkForce = true;
      try{ crewCache.clear(); }catch(e){}
      showDialog('ok','ثبت شد', toFa(rows.length) + ' ردیف انتقال مصالح ثبت شد.');
      await wrkRender();
    }catch(err){
      showDialog('err','ثبت نشد', friendlyErr(err));
    }finally{ wrkBusy = false; }
  }

  /* ---------- درخواست تغییر فهرست ---------- */
  async function wrkRequest(obj){
    const me = wrkMe();
    const body = Object.assign({requested_by: me, state:'pending', date_fa: todayShamsi()}, obj);
    /* ادمین خودش تأییدکننده است: بی‌واسطه اعمال می‌شود */
    if(wrkIsAdmin()){
      await wrkApply(body);
      return 'done';
    }
    await supaFetch('worker_changes', {method:'POST', body:[body]});
    return 'pending';
  }
  /* ====== ترمیم خودکار ستون‌های نبوده ======
     اگر فایل supabase_workers.sql هنوز اجرا نشده باشد، ستون‌های تازه
     (کد پرسنلی، تاریخ‌ها، دریافتی، جریمه) در جدول نیستند و پایگاه‌داده
     کل درخواست را با کد ۴۰۰ رد می‌کند. تا پیش از این، تغییر اصلاً ثبت
     نمی‌شد. حالا همان ستون از درخواست کنار گذاشته می‌شود و بقیهٔ تغییر
     ثبت می‌شود؛ بعد یک‌بار یادآوری می‌شود که کدام ستون‌ها جا مانده‌اند. */
  const WRK_MISSING = new Set();
  const WRK_COL_FA = {
    personnel_no:'کد پرسنلی', join_date:'تاریخ ورود', left_date:'تاریخ خروج',
    periods:'دورهای حضور', daily_pay:'دریافتی روزانه', fine_days:'جریمه',
    fine_note:'توضیح جریمه', roster_id:'نسخهٔ فهرست', shift:'شیفت',
    sort:'ترتیب', active:'وضعیت حضور', project:'پروژه'
  };
  /* نام ستون را از متن خطای PostgREST بیرون می‌کشد */
  function wrkBadCol(err, payload){
    const t = String((err && (err.detail || err.body || err.message)) || '');
    let m = t.match(/'([A-Za-z_][A-Za-z0-9_]*)'\s+column/)          // PGRST204
         || t.match(/column\s+"?(?:\w+\.)?([A-Za-z_][A-Za-z0-9_]*)"?\s+of/)
         || t.match(/column\s+"?(?:\w+\.)?([A-Za-z_][A-Za-z0-9_]*)"?\s+does not exist/);
    let c = m ? m[1] : '';
    if(c && payload && Object.prototype.hasOwnProperty.call(payload, c)) return c;
    /* اگر نام را نگفت، ستون‌های تازه را یکی‌یکی کنار می‌گذاریم */
    if(payload){
      const opt = Object.keys(WRK_COL_FA).filter(k =>
        Object.prototype.hasOwnProperty.call(payload, k) && !WRK_MISSING.has(k));
      if(opt.length) return opt[0];
    }
    return c || '';
  }
  const wrkTrim = obj => {
    if(!obj || typeof obj !== 'object') return obj;
    const o = {};
    Object.keys(obj).forEach(k => { if(!WRK_MISSING.has(k)) o[k] = obj[k]; });
    return o;
  };
  /* هر نوشتنی روی جدول کارگران از اینجا رد می‌شود — چه یک ردیف، چه فهرست */
  async function wrkWrite(path, opts, payload){
    const many = Array.isArray(payload);
    let body = many ? payload.map(wrkTrim) : wrkTrim(payload);
    const sample = () => many ? (body[0] || {}) : body;
    for(let i = 0; i < 10; i++){
      try{
        return await supaFetch(path, Object.assign({}, opts, {body: body}));
      }catch(err){
        const st = err && err.status;
        if(st !== 400 && !/کد 400/.test(String(err && err.message))) throw err;
        const c = wrkBadCol(err, sample());
        if(!c || !Object.prototype.hasOwnProperty.call(sample(), c)) throw err;
        WRK_MISSING.add(c);
        const drop = o => {
          const n = {}; Object.keys(o).forEach(k => { if(k !== c) n[k] = o[k]; }); return n;
        };
        body = many ? body.map(drop) : drop(body);
        if(!Object.keys(sample()).length) throw err;
      }
    }
    throw new Error('ثبت انجام نشد.');
  }
  /* یادآوری یک‌بارهٔ ستون‌های جامانده */
  let wrkMissNoted = false;
  function wrkMissNote(){
    if(wrkMissNoted || !WRK_MISSING.size) return;
    wrkMissNoted = true;
    const fa = Array.from(WRK_MISSING).map(k => WRK_COL_FA[k] || k).join('، ');
    setTimeout(() => showDialog('warn', 'بخشی از تغییر ذخیره نشد',
      'بقیهٔ تغییر ثبت شد، ولی این ستون‌ها هنوز در جدول کارگران ساخته نشده‌اند و'
      + ' مقدارشان ذخیره نمی‌شود:\n\n' + fa
      + '\n\nیک‌بار فایل supabase_workers.sql را در Supabase اجرا کنید تا'
      + ' همین‌ها هم ذخیره شوند.'), 400);
  }

  /* PATCH با بازگرداندن ردیف: اگر هیچ ردیفی جور نشود، PostgREST خطا
     نمی‌دهد و آرایهٔ خالی برمی‌گرداند — همان حالتی که تغییر «ثبت شد»
     می‌گفت ولی چیزی عوض نمی‌شد. اینجا آن حالت را خطا می‌گیریم. */
  async function wrkPatch(where, patch){
    if(!workersFromDb)
      throw new Error('فهرست کارگران از پایگاه‌داده خوانده نشد، پس جایی برای'
        + ' ذخیرهٔ تغییر نیست. دسترسی را با «بررسی دسترسی» امتحان کنید.'
        + (wrkDbErr ? '\n\nعلت: ' + wrkDbErr : ''));
    let out = null;
    try{
      out = await wrkWrite('workers?' + where,
        {method:'PATCH', prefer:'return=representation'}, patch);
      wrkMissNote();
    }catch(err){
      const m = String(err && err.message || err);
      if(/404/.test(m))
        throw new Error('جدول کارگران در پایگاه‌داده ساخته نشده. فایل'
          + ' supabase_workers.sql را یک‌بار در Supabase اجرا کنید.');
      if(/40[13]/.test(m))
        throw new Error('پایگاه‌داده اجازهٔ نوشتن نداد (کد ۴۰۱). جدول کارگران هست،'
          + ' ولی Row Level Security اجازهٔ دسترسی با کلید عمومی را نمی‌دهد.'
          + ' بخش ۶ فایل supabase_workers.sql دقیقاً همین را درست می‌کند —'
          + ' یک‌بار کل فایل را در Supabase اجرا کنید.');
      if(/400/.test(m))
        throw new Error('پایگاه‌داده این تغییر را نپذیرفت (کد ۴۰۰).'
          + ' اگر نام ستونی در متن زیر آمده، همان ستون هنوز در جدول کارگران'
          + ' ساخته نشده و با اجرای یک‌بارهٔ supabase_workers.sql درست می‌شود.'
          + '\n\n' + m);
      throw err;
    }
    if(Array.isArray(out) && !out.length){
      /* بعضی تنظیمات اجازهٔ برگرداندن ردیف را نمی‌دهند ولی نوشتن انجام
         شده. پس پیش از اعلام خطا، خودِ ردیف را دوباره می‌خوانیم. */
      try{
        const back = await supaFetch('workers?select=*&' + where,
          {prefer:'return=representation'});
        if(back && back.length){
          const got = back[0];
          const same = Object.keys(patch).every(k =>
            String(got[k] == null ? '' : got[k]) === String(patch[k] == null ? '' : patch[k]));
          if(same) return back;
        }
      }catch(e2){}
    }
    if(Array.isArray(out) && !out.length)
      throw new Error('پایگاه‌داده این تغییر را ثبت نکرد و هیچ ردیفی را برنگرداند.'
        + ' معمولاً یعنی Row Level Security روی جدول workers روشن است و اجازهٔ'
        + ' نوشتن یا خواندن نمی‌دهد. اگر تازه صفحه را باز کرده‌اید، یک‌بار'
        + ' به‌روزرسانی کنید و دوباره امتحان کنید.');
    return out;
  }

  async function wrkApply(c){
    if(c.kind === 'add'){
      await wrkWrite('workers', {method:'POST'}, [{
        code: c.worker_code || '', name: c.worker_name || '', role: c.new_role || '',
        personnel_no: (c.payload && c.payload.pno) || null,
        join_date: (c.payload && c.payload.join) || null,
        left_date: (c.payload && c.payload.leave) || null,
        periods: (c.payload && c.payload.periods) || null,
        daily_pay: (c.payload && c.payload.pay !== '' ? c.payload.pay : null),
        fine_days: (c.payload && c.payload.fine !== '' ? c.payload.fine : null),
        sort: (c.payload && c.payload.sort) || wrkNextSort(c.new_role || ''),
        shift: /نگهبان\s*شب/.test(String(c.new_role || '')) ? 'night' : 'day', active:true
      }]);
      wrkMissNote();
    }else if(c.kind === 'remove' || c.kind === 'back'){
      /* «جدا شد» ردیف را پاک نمی‌کند: کارگر در پایگاه‌داده می‌ماند تا
         گزارش‌های قدیمی‌اش سر جایشان بمانند. */
      /* جدا شدن: دور باز بسته می‌شود. برگشتن: یک دور تازه باز می‌شود. */
      const w0 = workersAll.find(x =>
        (c.worker_id && x.id === c.worker_id) || (c.worker_code && x.code === c.worker_code));
      const ps = w0 ? wrkPeriodsOf(w0).map(x => ({from:x.from, to:x.to})) : [];
      const when = c.date_fa || todayShamsi();
      let patch;
      if(c.kind === 'back'){
        ps.push({from: when, to: ''});
        patch = {active: true, left_date: null, periods: ps,
                 join_date: (ps[0] && ps[0].from) || null};
      }else{
        if(ps.length && !ps[ps.length - 1].to) ps[ps.length - 1].to = when;
        else ps.push({from: '', to: when});
        patch = {active: false, left_date: when, periods: ps,
                 join_date: (ps[0] && ps[0].from) || null};
      }
      await wrkPatch(c.worker_id
        ? ('id=eq.' + encodeURIComponent(c.worker_id))
        : ('code=eq.' + encodeURIComponent(c.worker_code || '')), patch);
    }else if(c.kind === 'role'){
      const patch = {role: c.new_role || '',
        shift: /نگهبان\s*شب/.test(String(c.new_role || '')) ? 'night' : 'day'};
      if(c.worker_name) patch.name = c.worker_name;
      if(c.payload && c.payload.pno != null) patch.personnel_no = c.payload.pno || null;
      if(c.payload && c.payload.join  != null) patch.join_date = c.payload.join || null;
      if(c.payload && c.payload.periods) patch.periods = c.payload.periods;
      if(c.payload && c.payload.pay   != null) patch.daily_pay = c.payload.pay === '' ? null : c.payload.pay;
      if(c.payload && c.payload.fine  != null) patch.fine_days = c.payload.fine === '' ? null : c.payload.fine;
      if(c.payload && c.payload.leave != null){
        patch.left_date = c.payload.leave || null;
        /* تاریخ خروج که پر شد یعنی جدا شده، و خالی که شد یعنی هست */
        patch.active = !c.payload.leave;
      }
      await wrkPatch(c.worker_id
        ? ('id=eq.' + encodeURIComponent(c.worker_id))
        : ('code=eq.' + encodeURIComponent(c.worker_code || '')), patch);
    }else if(c.kind === 'bulk'){
      /* جایگزینی فهرست: تاریخ‌های هر نفر داخل خود ردیف‌هاست، پس
         نسخه‌بندی جداگانه لازم نیست. */
      const rows = (c.payload && c.payload.rows) || [];
      if(rows.length){
        /* اول افراد تازه ثبت می‌شوند، بعد افراد موجود (با همان کد) به‌روز، و آخر کسانی که در فایل نیستند برداشته می‌شوند؛
           قطع شدن وسط کار فهرست را خالی نمی‌کند و تکرار همان فایل کار را کامل می‌کند. */
        const old = await supaFetch('workers?select=id,code,join_date,left_date&order=id.asc&limit=20000', {__net: true}) || [], by = new Map();
        old.forEach(w => { const k = String(w.code || ''); if(k && !by.has(k)) by.set(k, w); });
        const used = new Set(), add = [], upd = [];
        rows.forEach(r => { const w = by.get(String(r.code || '')); if(!w || used.has(w.id)){ add.push(r); return; }
          used.add(w.id); const same = (w.join_date || '') === (r.join_date || '') && (w.left_date || '') === (r.left_date || '');
          upd.push([w.id, same ? r : Object.assign({}, r, {periods: null})]); });
        if(add.length) await wrkWrite('workers', {method:'POST'}, add);
        for(let i = 0; i < upd.length; i += 8) await Promise.all(upd.slice(i, i + 8).map(([id, r]) => wrkWrite('workers?id=eq.' + encodeURIComponent(id), {method:'PATCH'}, r)));
        const del = old.filter(w => !used.has(w.id)).map(w => encodeURIComponent(w.id));
        for(let i = 0; i < del.length; i += 40) await supaFetch('workers?id=in.(' + del.slice(i, i + 40).join(',') + ')', {method:'DELETE'});
        wrkMissNote();
      }
    }
    clearNetCache();
    try{ crewCache.clear(); balanceCache.clear(); }catch(e){}
  }

  /* پنجرهٔ کوچک گرفتن تاریخ شمسی */
  /* پرسیدن تاریخ با پنجرهٔ یکسان سایت (fxModal)؛ بالاتر از کشوی ویرایش کارگر */
  /* جدا شدن (back=false) یا برگشت به کار؛ فهرست مدیریت و کارت کارگر هر دو از همین. true = درخواست ثبت شد */
  async function wrkMove(w, back, def){
    const when = await wrkAskDate(back ? 'برگرداندن کارگر' : 'جدا شدن کارگر', w.name + (back ? ' از چه تاریخی دوباره سر کار آمده؟ یک دور تازهٔ حضور برایش باز می‌شود و دورهای قبلی‌اش سر جایشان می‌مانند.'
      : ' از چه تاریخی از پروژه جدا شد؟ در پایگاه‌داده می‌ماند و فقط از فرم‌های روزانه بیرون می‌رود.'), def);
    if(!when) return false;
    try{
      const st = await wrkRequest({kind: back ? 'back' : 'remove', worker_id: w.id || null, worker_code: w.code || '', worker_name: w.name, date_fa: when});
      showDialog('ok', st === 'done' ? 'انجام شد' : 'ثبت شد', st !== 'done' ? 'درخواست برای تأیید ادمین ثبت شد.' : back ? 'دور تازهٔ حضور از ' + toFa(when) + ' باز شد.' : 'دور حضورش در ' + toFa(when) + ' بسته شد.');
      if(st === 'done') await wrkLoadWorkers(true);
      return true;
    }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); return false; }
  }
  function wrkAskDate(title, text, def){
    return new Promise(resolve => {
      const m = fxModal('wrkAskM', esc(title), '', '<div class="wad"><p class="wad-q">' + esc(text) + '</p><label class="wad-f"><span>تاریخ (شمسی)</span><input type="text" id="wrkAskIn" class="date-in" dir="ltr" value="' + esc(def || wrkDateVal()) + '"></label>'
        + '<div class="wad-a"><button type="button" class="mini" data-wadno="1">انصراف</button><button type="button" class="mini go" data-wadok="1">تأیید</button></div></div>', false);
      m.style.zIndex = '2300'; let settled = false;
      const done = v => { if(settled) return; settled = true; m.remove(); resolve(v); };
      const ok = () => { const v = normDate(m.querySelector('#wrkAskIn').value); if(!v){ showDialog('warn', 'تاریخ درست نیست', 'تاریخ را مثل ۱۴۰۵/۰۶/۲۸ بنویسید.'); return; } done(v); };
      m.addEventListener('click', e => { if(e.target.closest('[data-wadok]')) ok(); else if(e.target.closest('[data-wadno]') || e.target === m || e.target.closest('[data-fxx]')) done(''); }, true);
      m.addEventListener('keydown', e => { if(e.key === 'Enter') ok(); else if(e.key === 'Escape') done(''); });
    });
  }

