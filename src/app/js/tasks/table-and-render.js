  /* فهرست فعالیت‌ها درجا به‌روز می‌شود؛ گروه و ردیفِ بازِ کاربر باز می‌ماند، مگر جست‌وجو یا نام انتخاب‌شده عوض شده باشد */
  function taskPaint(box, html){
    const key = [qTask, elVal('taskWho'), taskView].join('|'), same = box.__tk === key; box.__tk = key;
    uiPaint(box, html, same ? TASK_PNT : null); }
  /* بدنهٔ گروه و کارت ردیف فقط هنگام باز شدن ساخته می‌شوند؛ بازها با دادهٔ تازه درجا به‌روز و بسته‌ها خالی می‌شوند */
  const TASK_PNT = {open: '.tfr-item, .foldable, .subsec, .tkl-sec', lazy: '.tfr-in, .eng-body', refresh: b => {
    const it = b.closest('.tfr-item, .eng'); if(!it || !it.classList.contains('open')){ b.replaceChildren(); return; }
    if(b.matches('.eng-body')) tkLazyFill(b); else tfrFill(it, b); }};
  // حالت انتخاب نام: جدول چک‌لیست
  function renderTasksTable(list, who){
    const box = document.getElementById('taskInner') || document.getElementById('taskView');
    const today = new Date(); today.setHours(0,0,0,0);
    const rowsHtml = list.map(r => {
      const st = taskStatus(r);
      const due = taskDue(r);
      const late = due && st.cls !== 'done' && due < today;
      const id = pick(r,T.id);
      return '<tr' + (late ? ' class="late"' : '') + '>'
        + '<td class="ttl">' + (r.__adm ? '<span class="pill kind">دفتر فنی</span> ' : '')
        + esc(pick(r,T.title) || 'بدون عنوان')
        + (pick(r,T.side) ? '<br><span style="color:var(--muted);font-size:11.5px;">' + esc(pick(r,T.side)) + '</span>' : '')
        + '</td>'
        + '<td>' + esc(pick(r,T.pos) || '—') + '</td>'
        + '<td class="c" style="width:130px;">' + statusCell(r) + '</td>'
        + '<td class="c">' + (function(){
            if(!r.__adm) return '—';
            const a = daysSince(pick(r,T.start) || pick(r,T.due));
            return a == null ? '—' : toFa(a);
          })() + '</td>'
        + '<td class="c">' + esc(taskDate(pick(r,T.start)) || '—') + '</td>'
        + '<td class="c">' + esc(taskDate(pick(r,T.due)) || '—') + (late ? '<br><span class="blk" style="font-size:11px;">گذشته</span>' : '') + '</td>'
        + '<td class="blk">' + (isNoteSide(r) ? (pick(r,T.blockers) ? '<small>توضیحات: </small>' + esc(pick(r,T.blockers)) : '—') : esc(pick(r,T.blockers) || '—'))
        + (id && !isNoteSide(r) && !r.__adm ? '<br><button type="button" class="mini" data-tblk="' + esc(id) + '" style="margin-top:5px;">موانع</button>' : '')
        + '</td>'
        + '</tr>';
    }).join('');

    rebuildTaskJump('table');
    taskPaint(box, taskStats(list)
      + '<div class="tbl-wrap" id="taskTable"><table class="tl"><thead><tr>'
      + '<th>عنوان فعالیت</th><th>موقعیت</th><th class="c">وضعیت</th><th class="c">روز گذشته</th>'
      + '<th class="c">تاریخ ابلاغ</th><th class="c">موعد اتمام</th><th>موانع فعلی</th>'
      + '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>');
  }

  // دکمه‌های تغییر وضعیت و ثبت مانع
  /* ۷۷۴ سرعت: نمایهٔ شناسه برای هر فهرست */
  const TBI = new WeakMap();
  function taskById(id){
    const pools = [lastTasks && lastTasks.all, typeof profileState !== 'undefined' && profileState.calList, tasksAll], k = String(id);
    for(const p of pools){
      if(!p || !p.length) continue;
      let ix = TBI.get(p);
      if(!ix || ix.n !== p.length){ const m = new Map(); for(const r of p){ const v = String(pick(r,T.id)); if(!m.has(v)) m.set(v, r); } ix = {n: p.length, m}; TBI.set(p, ix); }
      let f = ix.m.get(k);
      if(f && String(pick(f,T.id)) !== k){ TBI.delete(p); f = p.find(r => String(pick(r,T.id)) === k); }
      if(f) return f;
    }
    return null;
  }

  // تغییرها ابتدا محلی ثبت می‌شوند و با دکمهٔ «ثبت تغییرات» یکجا ارسال می‌شوند
  const pendingTasks = new Map();

  /* هیچ رندر دوباره‌ای در کار نیست. تغییر فقط در همان ردیف اعمال
     می‌شود و نوار «ثبت تغییرات» به‌روز می‌گردد. ردیف تا زمانی که
     «ثبت تغییرات» زده نشود سر جای خودش می‌ماند — حتی اگر انجام‌شده
     شده باشد — تا فهرست زیر دست کاربر جابه‌جا نشود. */
  /* نوار دقیقاً همان‌جایی می‌نشیند که taskStats می‌گذاردش: بلافاصله
     پیش از کارت‌های آمار. ظرفِ فهرست بسته به نما فرق می‌کند، پس
     به‌جای حدس زدنِ ظرف، از خودِ .stats به‌عنوان لنگر استفاده می‌شود. */
  function refreshPendingBar(){
    // نوار «ثبت تغییرات» در پروفایل هم (اگر باز است)
    const pb = document.getElementById('profileBody');
    const pm = document.getElementById('profileModal');
    if(pb && pm && !pm.hidden && pb.querySelector('.line')){
      const c2 = pb.querySelector('.pending-bar');
      const h2 = pendingBar();
      if(c2 && c2.parentNode){ if(h2) c2.outerHTML = h2.replace('class="pending-bar"', 'class="pending-bar pf-pending"'); else c2.remove(); }
      else if(h2){
        const anchor = pb.querySelector('#pfAll') || pb.querySelector('.stats');
        if(anchor) anchor.insertAdjacentHTML('beforebegin', h2.replace('class="pending-bar"', 'class="pending-bar pf-pending"'));
      }
    }
    const view = document.getElementById('taskView');
    if(!view) return;
    const cur = view.querySelector('.pending-bar');
    const html = pendingBar();
    if(cur && cur.parentNode){
      if(html) cur.outerHTML = html; else cur.remove();
      return;
    }
    if(!html) return;
    const stats = view.querySelector('.stats');
    if(stats) stats.insertAdjacentHTML('beforebegin', html);
    else{
      const box = document.getElementById('taskInner') || view;
      box.insertAdjacentHTML('afterbegin', html);
    }
  }

  /* وضعیت یک ردیف اداری را روی سطر محلی می‌نشاند و همان ردیف را
     دوباره می‌کشد — بدون بارگذاری دوبارهٔ فهرست. */
  /* ردیف بررسیِ یک شخص خاص را به‌روز می‌کند، نه همهٔ ردیف‌های آن مورد */
  function setRvRowStatus(admId, person, code){
    (tasksAll || []).forEach(r => {
      if(!r.__rv || String(r.__admId) !== String(admId)) return;
      if(nameKey(r.__rvName || '') !== nameKey(person)) return;
      setCell(r, 'انجام شده',  code === 'done'  ? 1 : '');
      setCell(r, 'در حال اجرا', code === 'doing' ? 1 : '');
      setCell(r, 'انجام نشده',  code === 'todo'  ? 1 : '');
      if(r.__rvDone){
        if(code === 'done') r.__rvDone.add(nameKey(person));
        else r.__rvDone.delete(nameKey(person));
      }
    });
    paintRowStatus(admId);
  }

  function setAdmRowStatus(admId, code){
    (tasksAll || []).concat((typeof profileState !== 'undefined' && profileState.calList) || []).forEach(r => {
      if(!r.__adm || String(r.__admId) !== String(admId)) return;
      setCell(r, 'انجام شده',  code === 'done'  ? 1 : '');
      setCell(r, 'در حال اجرا', code === 'doing' ? 1 : '');
      setCell(r, 'انجام نشده',  code === 'todo'  ? 1 : '');
      if(code === 'done') r.__doneDate = todayShamsi();
    });
    paintRowStatus(admId);
  }

  function paintRowStatus(id){
    ['taskView','profileBody'].forEach(bid => paintRowStatusIn(document.getElementById(bid), id));
  }
  function paintRowStatusIn(box, id){
    if(!box) return;
    const sel = '[data-task-id="' + (window.CSS && CSS.escape
      ? CSS.escape(String(id)) : String(id)) + '"]';
    /* یک مورد اداری می‌تواند چند ردیف داشته باشد: یکی برای مسئول
       اصلی و یکی برای هر مسئول بررسی. هر ردیف باید سطرِ خودش را
       بگیرد، وگرنه همه وضعیت یک نفر را نشان می‌دهند. */
    const rows = Array.from(box.querySelectorAll(sel));
    if(!rows.length) return;
    const pool = (tasksAll || []).concat((typeof profileState !== 'undefined' && profileState.calList) || []);
    const cands = pool.filter(x =>
      String(pick(x,T.id) || x.__admId) === String(id));
    rows.forEach((row, i) => {
      if(row.classList.contains('tfr-item')){
        if(row.querySelector('.line')) return;          // کارت باز است؛ خودِ سطر کارت رنگ می‌شود
        const r0 = cands[0];
        if(!r0) return;
        const st0 = taskStatus(r0);
        const chip = row.querySelector(':scope > .tfr .tfr-chip');
        if(chip){ chip.className = 'tfr-chip ' + st0.cls; chip.innerHTML = '<i></i>' + esc(st0.label); }
        ['done','doing','todo','none'].forEach(c => row.classList.toggle('st-' + c, c === st0.cls));
        return;
      }
      const host = row.querySelector('.st-cell');
      if(!host) return;
      const nameEl = row.querySelector('.rvw-ava.inline');
      let r = null;
      if(nameEl){
        const t = row.querySelector('.top > b');
        const ttl = t ? t.textContent.trim() : '';
        r = cands.find(x => x.__rv && (pick(x,T.title) || '').trim() === ttl);
      }
      if(!r) r = cands[i] || cands[0];
      if(r){ host.innerHTML = statusCell(r); try{ tfrSync(row); }catch(e){} }
    });
  }

  function stage(id, values){
    pendingTasks.set(id, Object.assign(pendingTasks.get(id) || {}, values));
    const r = taskById(id);
    if(r) Object.keys(values).forEach(k => setCell(r, k, values[k]));
    paintRowStatus(id);
    refreshPendingBar();
  }
  function setTaskStatus(id, code){
    // وضعیت پیش از تغییر، تا فقط «تازه انجام‌شده»ها اعلان بگیرند
    const was = (() => { try{ return taskStatus(taskById(id) || {}).cls; }catch(e){ return ''; } })();
    if(code === 'done' && was !== 'done') doneQueue.add(id); else doneQueue.delete(id);
    stage(id, {
      'انجام شده':  code === 'done'  ? 1 : '',
      'در حال اجرا': code === 'doing' ? 1 : '',
      'انجام نشده':  code === 'todo'  ? 1 : '',
      /* روز واقعی انجام؛ برای اخبار مدیر و گزارش‌ها */
      'تاریخ تکمیل': code === 'done' ? (was === 'done'
                        ? (pick(taskById(id) || {}, ['تاریخ تکمیل']) || todayShamsi())
                        : todayShamsi()) : ''
    });   // code === 'none' هر سه را خالی می‌کند
  }

  function pendingBar(){
    const n = pendingTasks.size + pendingAdm.size;
    if(!n) return '';
    return '<div class="pending-bar">'
      + '<span><b>' + toFa(n) + '</b> تغییر ثبت‌نشده دارید.</span>'
      + '<span class="row-act">'
      + '<button type="button" class="mini go" id="saveTasks">ثبت تغییرات</button>'
      + '<button type="button" class="mini" id="cancelTasks">انصراف</button></span></div>';
  }

  /* ====== اعلان تکمیل فعالیت به سطح ۱ و ۲ ======
     فقط وقتی فعالیت تازه انجام‌شده اعلام می‌شود، نه در هر ذخیره. */
  const doneQueue = new Set();

  const DONE_KIND = 'تکمیل';   // دستهٔ جدا در اعلان‌ها، نه تلنگر

  async function notifyTaskDone(id){
    const r = taskById(id);
    if(!r) return;
    const me = activeUserName();
    const title = pick(r,T.title) || 'فعالیت بدون عنوان';
    /* اسمِ کسی که واقعاً دکمه را زده، نه مسئولِ ثبت‌شدهٔ فعالیت.
       قبلاً مسئول را می‌نوشت و اگر شخص دیگری تکمیل می‌کرد، نام
       اشتباه در اعلان می‌آمد. */
    const msg = me + ' فعالیت «' + title + '» را انجام‌شده اعلام کرد.';
    for(const w of window.ntHolders('notif.task')){
      if(nameKey(w) === nameKey(me)) continue;      // برای خودمان اعلان نمی‌فرستیم
      try{
        await nudgeTo(w, DONE_KIND, title, msg, id, {from: me});
      }catch(e){}
    }
  }

  /* موارد اداری هم مثل فعالیت‌های معمولی در صف می‌مانند تا با یک
     دکمه یکجا ثبت شوند. کلید نقشه شناسهٔ همان مورد است. */
  const pendingAdm = new Map();

  async function commitTasks(opts){
    const quiet = !!(opts && opts.quiet);
    const items = Array.from(pendingTasks.entries());
    const admItems = Array.from(pendingAdm.entries());
    if(!items.length && !admItems.length) return;
    const btn = document.getElementById('saveTasks');
    if(btn){ btn.disabled = true; btn.textContent = 'در حال ثبت...'; }
    let failed = 0;
    const justDone = [];
    for(const [id, values] of items){
      const ok = await sendAction({action:'taskUpdate', id, values});
      if(!ok) failed++;
      else if(doneQueue.has(id)) justDone.push(id);
    }
    pendingTasks.clear();

    for(const [aid, v] of admItems){
      const ok = await sendAction({action:'update', target: v.kind, id: aid, values: v.values});
      if(!ok) failed++;
    }
    pendingAdm.clear();

    for(const id of justDone){
      await notifyTaskDone(id);
      // روز تکمیل همیشه ثبت می‌شود، حتی اگر ستون «تاریخ تکمیل» در پایگاه‌داده نباشد
      try{ const c = tpNow(id); if(!c || c.p < 100) await tpSet(id, 100); }catch(e){}
      doneQueue.delete(id);
    }
    if(typeof invalidateNudges === 'function') invalidateNudges();
    if(failed) showDialog('err','ثبت ناقص', lastServerError || 'بعضی تغییرات ثبت نشد؛ دوباره تلاش کنید.');
    else if(quiet){ try{ msg('ok','ذخیره شد.'); }catch(e){} }
    else showDialog('ok','ثبت شد','تغییرات لیست فعالیت با موفقیت ثبت شد.');
    lastServerError = '';
    setTimeout(loadTasks, 600);
    const pm = document.getElementById('profileModal');
    if(pm && !pm.hidden && typeof renderProfile === 'function'){
      if(typeof clearNetCache === 'function') clearNetCache();
      setTimeout(() => { try{ renderProfile(); }catch(e){} }, 700);
    }
  }

  const taskActionClick = async e => {
    // تغییر وضعیت بند صورتجلسه؛ تاریخ تکمیل ثبت می‌شود
    const ad = e.target.closest('button[data-admdone]');
    if(ad){
      const nowDone = ad.dataset.cur !== '1';
      ad.disabled = true; ad.textContent = '...';
      pendingAdm.set(ad.dataset.admdone, {kind:'minute', values:{
        'انجام شده': nowDone, 'تاریخ تکمیل': nowDone ? todayShamsi() : ''
      }});
      ad.disabled = false;
      setAdmRowStatus(ad.dataset.admdone, nowDone ? 'done' : 'todo');
      refreshPendingBar();
      return;
    }
    // تأیید فعالیت ابلاغی
    const apv = e.target.closest('button[data-approve]');
    if(apv){
      apv.disabled = true; apv.textContent = '...';
      try{
        await supaFetch('tasks?id=eq.' + encodeURIComponent(apv.dataset.approve),
          {method:'PATCH', body:{approved:true}});
        clearNetCache(); tasksLoaded = false;
        showDialog('ok','تأیید شد','این فعالیت به تکمیل‌شده‌ها منتقل شد.');
        setTimeout(loadTasks, 300);
      }catch(err){
        apv.disabled = false; apv.textContent = 'تأیید';
        showDialog('err','تأیید نشد',
          'اگر ستون approved در جدول tasks ساخته نشده، فایل SQL را اجرا کنید. '
          + friendlyErr(err));
      }
      return;
    }

    // حذف فعالیت عمومی
    const cdel = e.target.closest('button[data-del]');
    if(cdel && e.target.closest('.line')){
      if(!await askConfirm('حذف فعالیت', 'این فعالیت حذف شود؟', 'حذف کن')) return;
      try{
        await supaFetch('tasks?id=eq.' + encodeURIComponent(cdel.dataset.del), {method:'DELETE'});
        clearNetCache(); tasksLoaded = false;
        showDialog('ok','حذف شد','فعالیت حذف شد.');
        setTimeout(loadTasks, 300);
      }catch(err){ showDialog('err','حذف نشد', friendlyErr(err)); }
      return;
    }

    // ویرایش عنوان فعالیت عمومی
    const cedit = e.target.closest('button[data-edit]');
    if(cedit && e.target.closest('.line')){
      const id = cedit.dataset.edit;
      const row = (tasksAll || []).find(r => String(pick(r,T.id)) === String(id));
      if(!row) return;
      const nv = await askText('ویرایش عنوان', {label: 'عنوان', v: pick(row,T.title) || '', need: 1, ok: 'ذخیره'});
      if(nv == null || !nv.trim()) return;
      try{
        await supaFetch('tasks?id=eq.' + encodeURIComponent(id),
          {method:'PATCH', body:{title: nv.trim()}});
        clearNetCache(); tasksLoaded = false;
        setTimeout(loadTasks, 300);
      }catch(err){ showDialog('err','ثبت نشد', friendlyErr(err)); }
      return;
    }

    // منوی وضعیت برای صورت وضعیت، قرارداد و نامه
    const ap = e.target.closest('button[data-admpick]');
    if(ap){
      const k = ap.dataset.admkind, id = ap.dataset.admpick, amt = ap.dataset.amount || '';
      const rvp = ap.dataset.rvperson || '';
      const opt = (st, lbl) =>
        '<button type="button" class="st ' + st + ' st-btn" data-admset="'+esc(id)+'" '
        + 'data-admkind="'+esc(k)+'" data-amount="'+esc(amt)+'" data-st="'+st+'"'
        + (rvp ? ' data-rvperson="'+esc(rvp)+'"' : '') + '>'
        + '<span class="st-dot"></span>' + lbl + '</button>';
      (ap.closest('.st-cell') || ap.parentElement).innerHTML =
        opt('done','انجام شده') + opt('doing','در حال اجرا') + opt('todo','انجام نشده');
      return;
    }
    const as = e.target.closest('button[data-admset]');
    if(as){
      const k = as.dataset.admkind, id = as.dataset.admset, want = as.dataset.st;
      as.textContent = '...';

      /* ردیف بررسی داخلی: تغییر وضعیت یعنی همین شخص سهم خودش را
         انجام داده یا نداده — نه اینکه وضعیت کل مورد عوض شود. */
      const rvName = as.dataset.rvperson || '';
      if(rvName){
        /* سطر خام سند: از دفتر فنی، یا اگر هنوز بار نشده، از همان ردیف لیست فعالیت */
        let row0 = rowMap.get(id, k);
        if(!row0){ try{ const tr = Array.from(tfrCards.values()).find(x => x && String(x.__admId) === String(id) && x.__admRow); row0 = tr && tr.__admRow; }catch(e){} }
        row0 = row0 || {};
        const cur = String(pick(row0,AD.rvDone) || '').split('|')
          .map(x => x.trim()).filter(Boolean);
        const keep = cur.filter(x => nameKey(x) !== nameKey(rvName));
        if(want === 'done') keep.push(rvName);
        /* تأیید، همان مسیر دفتر فنی را می‌رود: اگر این آخرین تأیید پله است،
           پنجرهٔ «به چه کسی بسپارید» باز می‌شود و مورد به نفر بعد یا «تأیید
           داخلی» منتقل می‌شود. */
        if(want === 'done'){
          const ok = await rvSaveDone(k, id, row0, keep);
          if(ok){ clearNetCache(); tasksLoaded = false; setTimeout(loadTasks, 350); }
          else{ setRvRowStatus(id, rvName, cur.some(x => nameKey(x) === nameKey(rvName)) ? 'done' : 'doing'); }
          return;
        }
        const prevRv = pendingAdm.get(id);
        pendingAdm.set(id, {kind: k,
          values: Object.assign({}, prevRv && prevRv.values, {'rvDone': keep.join('|')})});
        setRvRowStatus(id, rvName, want);
        refreshPendingBar();
        return;
      }

      let values = null;
      if(k === 'statement'){
        values = (want === 'done')
          ? {'مبلغ پرداختی': as.dataset.amount || ''}
          : {'مبلغ پرداختی': ''};
      }else if(k === 'contract'){
        /* قرارداد: «در حال تنظیم» مرحلهٔ رسیدگی است نه ابلاغ؛ «انجام شده»
           یعنی تأیید نهایی. مرحلهٔ جاری فقط وقتی رسیدگی خالی است عوض می‌شود. */
        const cur = rowMap.get(id, 'contract');
        const hasRv = !!(cur && String(pick(cur,AD.review) || '').trim());
        values = (want === 'done') ? {'وضعیت رسیدگی':'تایید شده', 'وضعیت ابلاغ':'برون‌سازمانی'}
          : (want === 'todo') ? {'وضعیت ابلاغ':'Hold'}
          : (hasRv ? {} : {'وضعیت رسیدگی': RV_DRAFT, 'وضعیت ابلاغ':'درون‌سازمانی'});
      }else{
        const v = want === 'done' ? 'برون‌سازمانی'
                : (want === 'todo' ? 'Hold' : 'در حال تنظیم');
        values = {'وضعیت ابلاغ': v};
      }
      /* در صف می‌ماند تا با دکمهٔ «ثبت تغییرات» یکجا برود — مثل
         فعالیت‌های معمولی، تا دو رفتار متفاوت در یک صفحه نباشد. */
      const prev = pendingAdm.get(id);
      pendingAdm.set(id, {kind: k, values: Object.assign({}, prev && prev.values, values)});
      setAdmRowStatus(id, want);
      refreshPendingBar();
      return;
    }
    if(e.target.closest('#saveTasks')){ commitTasks(); return; }
    if(e.target.closest('#cancelTasks')){ pendingTasks.clear(); pendingAdm.clear();
      doneQueue.clear(); tasksLoaded = false; loadTasks(); return; }
    /* کپسول نوع مانع: چندتایی، و مثل بقیهٔ تغییرها در صف می‌ماند تا
       با «ثبت تغییرات» یکجا برود. */
    const blk = e.target.closest('button[data-blk]');
    if(blk){
      e.stopPropagation();
      const id = blk.dataset.blk, v = blk.dataset.blkv;
      const row = taskById(id);
      if(!row) return;
      const cur = blockersOf(row);
      const i = cur.indexOf(v);
      const turningOn = (i < 0);
      if(turningOn) cur.push(v); else cur.splice(i, 1);

      /* فقط همین کپسول عوض می‌شود، نه کل ردیف. اینطوری می‌شود چند
         مانع را پشت سر هم زد بدون اینکه فهرست زیر دست بپرد. */
      pendingTasks.set(id, Object.assign(pendingTasks.get(id) || {},
        {'نوع مانع': cur.join('|')}));
      setCell(row, 'نوع مانع', cur.join('|'));
      blk.classList.toggle('on', turningOn);
      blk.title = (turningOn ? 'برداشتن مانع ' : 'ثبت مانع ') + v;
      refreshPendingBar();
      return;
    }

    const pickBtn = e.target.closest('button[data-tpick]');
    if(pickBtn){
      const holder = pickBtn.closest('.st-cell') || pickBtn.parentElement;
      holder.classList.add('stp2-host'); holder.innerHTML = statusOptionsHtml(pickBtn.dataset.tpick);
      return;
    }
    const setBtn = e.target.closest('button[data-tset]');
    if(setBtn){
      stpBusy(setBtn);
      setTaskStatus(setBtn.dataset.tset, setBtn.dataset.st);
      return;
    }
    const btn = e.target.closest('button[data-tblk]');
    if(!btn) return;
    if(btn.dataset.tblk){
      /* نمای جدولی: همان بخش موانعِ کارت، زیر دکمه باز می‌شود */
      const id = btn.dataset.tblk;
      const r = taskById(id);
      const nx = btn.nextElementSibling;
      if(nx && nx.classList && nx.classList.contains('tb-sec')){ nx.remove(); return; }
      await loadTaskBlockers();
      btn.insertAdjacentHTML('afterend', blockerSectionHtml(r || {}));
    }
  };
  document.getElementById('taskView').addEventListener('click', taskActionClick);
  /* همان کارها داخل تب «فعالیت‌ها»ی پروفایل: قبلاً دکمه‌های وضعیت،
     نوع مانع، ثبت مانع و «ثبت تغییرات» آنجا هیچ شنونده‌ای نداشتند. */
  (function(){
    const pb = document.getElementById('profileBody');
    if(!pb) return;
    let saveT = null;
    pb.addEventListener('click', async e => {
      if(!e.target.closest('.line, .pending-bar')) return;
      // وضعیت را شنوندهٔ خود پروفایل فوری ثبت می‌کند؛ دوباره اجرا نشود
      if(e.target.closest('button[data-tpick], button[data-tset]')) return;
      await taskActionClick(e);
      /* در پروفایل تغییرها خودکار ذخیره می‌شوند (مثل وضعیت)، با کمی
         تأخیر تا چند کپسول پشت سر هم یکجا بروند. */
      if(pendingTasks.size + pendingAdm.size){
        clearTimeout(saveT);
        saveT = setTimeout(() => { commitTasks({quiet:true}); }, 900);
      }
    });
  })();

  let tasksPanelOpen = true;   // پنجرهٔ فعالیت‌ها، پیش‌فرض باز
  let donePanelOpen = false;   // پنجرهٔ فعالیت‌های تکمیل‌شده، پیش‌فرض بسته
  let taskFocusWho = '';       // اگر از اعلان آمده باشیم، نام فرد اینجا می‌ماند
  const taskBarHome = {};      // جای اصلی نوارها، تا موقع بازسازی پنجره پاک نشوند
  const TASK_BARS = ['taskFilterDrawer', 'taskSearch'];

  // نوارها را از داخل پنجره بیرون می‌آورد تا با بازنویسی پنجره از بین نروند
  function stashTaskFilters(){
    const blk = document.getElementById('taskToolsBlock');
    if(blk) blk.style.display = '';   // قاب دوباره دیده می‌شود چون نوارها به آن برمی‌گردند
    TASK_BARS.forEach(id => {
      const f = document.getElementById(id);
      if(!f) return;
      if(!taskBarHome[id]) taskBarHome[id] = f.parentElement;
      if(taskBarHome[id] && f.parentElement !== taskBarHome[id]) taskBarHome[id].appendChild(f);
    });
  }

  // خواندن امن مقدار یک ورودی، حتی اگر موقتاً در صفحه نباشد
  function elVal(id){
    const el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  }

  // برگرداندن لیست فعالیت به حالت اول: بدون فرد، بدون فیلتر
  function resetTaskView(){
    taskFocusWho = '';
    calWho = '';
    const inp = document.getElementById('taskWho');
    if(inp) inp.value = '';
    if(personCombos['comboTaskWho']) personCombos['comboTaskWho'].set('');
    ['fTaskStatus','fTaskSrc','fTaskSide','fTaskPos','fTaskCat','fTaskBlk'].forEach(id => {
      const el = document.getElementById(id);
      if(el) el.value = '';
    });
    tasksLoaded = false;
    loadTasks();
  }

  /* فوکوس و محل نشانگر یک ورودی را پیش از بازنویسی نگه می‌دارد و بعد برمی‌گرداند.
     جابه‌جا شدن عنصر در DOM فوکوس را می‌پراند و روی گوشی صفحه‌کلید بسته می‌شد. */
  function keepFocusIn(ids){
    const a = document.activeElement;
    if(!a || a === document.body) return null;
    const inside = ids.some(id => { const f = document.getElementById(id); return f && f.contains(a); });
    if(!inside) return null;
    let s = null, e2 = null;
    try{ s = a.selectionStart; e2 = a.selectionEnd; }catch(err){}
    return {el: a, s, e: e2};
  }
  function restoreFocus(k){
    if(!k || !k.el || !document.body.contains(k.el)) return;
    if(document.activeElement !== k.el){
      try{ k.el.focus({preventScroll:true}); }catch(err){ k.el.focus(); }
    }
    try{ if(k.s != null) k.el.setSelectionRange(k.s, k.e); }catch(err){}
  }

  function renderTasks(listRaw, who){
    tfrScope = (taskView === 'list');
    tfrCards.clear();
    try{ return renderTasksCore(listRaw, who); }
    finally{ tfrScope = false; }
  }
  function renderTasksCore(listRaw, who){
    const box = document.getElementById('taskView');
    const list = (listRaw || []);
    const keep = keepFocusIn(TASK_BARS);
    const narrowing = !!(qTask || taskFilters.any());
    let host = document.getElementById('taskFiltersHost');
    const hasShell = !!(host && box.contains(host));

    // هیچ فعالیتی نیست و کاربر هم دنبال چیزی نمی‌گردد: همان پیام ساده
    if(!list.length && !narrowing && !hasShell){
      stashTaskFilters();
      box.innerHTML = '<div class="empty">' + (who ? 'برای ' + esc(who) + ' فعالیتی ثبت نشده است.' : 'فعالیتی ثبت نشده است.') + '</div>';
      return;
    }

    
    const focusBar = taskFocusWho
      ? '<div class="focus-bar">'
        + '<span class="fb-ico">' + UI_I.mega + '</span>'
        + '<span class="fb-txt">از اعلان آمده‌اید — فهرست روی <b>' + esc(taskFocusWho)
        + '</b> فیلتر شده است.</span>'
        + '<button type="button" class="mini go" id="taskFocusReset">بازگشت به حالت اول</button>'
        + '</div>'
      : '';

    // «انجام شده ولی تأییدنشده» هنوز باز حساب می‌شود
    const openList = list.filter(r => taskStatus(r).cls !== 'done' || needsApproval(r));
    const doneList = list.filter(r => taskStatus(r).cls === 'done' && !needsApproval(r));
    const doneAdm = doneList.filter(r => r.__adm).length;
    const waitN = openList.filter(needsApproval).length;
    /* باز و تکمیل‌شده یک فهرست‌اند؛ تکمیل‌شده‌ها ته هر گروه می‌آیند و
       با کاشی‌های وضعیت بالای فهرست جدا می‌شوند. */
    const openTitle = who ? 'فعالیت‌های ' + esc(who) : 'فعالیت‌ها';
    const openCount = toFa(openList.length) + ' باز'
      + (waitN ? ' · ' + toFa(waitN) + ' در انتظار تأیید' : '')
      + (doneList.length ? ' · ' + toFa(doneList.length) + ' تکمیل‌شده' : '');
    void doneAdm;
    const doneCount = toFa(doneList.length) + ' مورد'
      + (doneAdm ? ' · ' + toFa(doneAdm) + ' اداری' : '');

    if(!hasShell){
      stashTaskFilters();
      box.innerHTML = '<div id="taskFocusSlot">' + focusBar + '</div>'
        + '<div class="task-div"><span>فعالیت‌ها</span></div>'
        + '<div class="tcal tpanel' + (tasksPanelOpen ? ' open' : '') + '">'
        + '<button type="button" class="tcal-toggle" id="tasksToggle">'
        +   '<span class="tt-ico">' + SEC_ICON.adm + '</span>'
        +   '<b id="tasksTitle">' + openTitle + '</b>'
        +   '<span class="tt-n" id="tasksCount">' + openCount + '</span>'
        +   '<span class="tt-arrow">' + (tasksPanelOpen ? '▴' : '▾') + '</span>'
        + '</button>'
        + '<div class="tcal-body">'
        +   '<div id="taskFiltersHost"></div>'
        +   '<div class="tk-viewbar" id="tkViewBar">'
        +     '<div class="admview-seg tk-seg" role="group" aria-label="نمای لیست فعالیت">'
        +       '<button type="button" class="avs' + (taskView === 'list' ? ' on' : '') + '" data-tkview="list">'
        +         '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>فهرستی</button>'
        +       '<button type="button" class="avs' + (taskView === 'card' ? ' on' : '') + '" data-tkview="card">'
        +         '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/></svg>کارتی</button>'
        +     '</div>'
        +     '<button type="button" class="tk-la" data-laopen="1" title="کارهای سه هفتهٔ آینده و آمادگی هرکدام"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 3v3M16 3v3"/></svg>سه هفتهٔ آینده</button>'
        +     (canAddTask() ? '<button type="button" class="tk-addbtn" data-tkadd="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>فعالیت</button>' : '')
        /* ۸۶۳ — «⋯» یکتای سایت: کارهای فرعی در یک گروه پنهان؛ موتور نوار فرمان (cb-more) همان منوی همه‌جا را می‌سازد */
        +     ((txCanBulk() || canAny('task.export') || isAdminUser()) ? '<div class="tk-tba" aria-label="ابزارهای بیشتر">'
        +       (isAdminUser() ? '<button type="button" data-vdsave="1" title="نمای فعلی فعالیت‌ها، برنامهٔ اجرا و اسناد برای همه پیش‌فرض شود">' + VD_PIN + '<span>پیش‌فرض همه</span></button>' : '')
        +       (can('task.export') ? '<button type="button" data-tkpdf="1" title="چاپ یا PDF همین فهرست با فیلترهای فعلی">' + TX_I.down + '<span>PDF فهرست فعلی</span></button>' : '')
        +       (txCanBulk() ? '<button type="button" data-txxl="out" title="دانلود فعالیت‌های اجرایی برای اصلاح طبقه و محل">' + TX_I.down + '<span>دانلود اکسل فعالیت‌های اجرایی</span></button>'
        +       '<button type="button" data-txxl="in" title="بارگذاری فایل اصلاح‌شده">' + TX_I.up + '<span>بارگذاری اکسل اصلاح‌شده</span></button>' : '')
        +     '</div>' : '')
        +   '</div>'
        +   '<div id="taskInner"></div>'
        + '</div></div>';

      // نوار انتخاب مسئول، فیلتر و جست‌وجو فقط یک بار به داخل پنجره می‌روند
      host = document.getElementById('taskFiltersHost');
      TASK_BARS.forEach(id => {
        const f = document.getElementById(id);
        if(f) host.appendChild(f);
      });
      const blk = document.getElementById('taskToolsBlock');
      if(blk) blk.style.display = 'none';

      const tgl = document.getElementById('tasksToggle');
      tgl.addEventListener('click', () => {
        tasksPanelOpen = !tasksPanelOpen;
        tgl.closest('.tcal').classList.toggle('open', tasksPanelOpen);
        tgl.querySelector('.tt-arrow').textContent = tasksPanelOpen ? '▴' : '▾';
      });

    }else{
      // پنجره سر جایش می‌ماند؛ فقط متن‌ها و فهرست‌ها عوض می‌شوند
      // نوار جست‌وجو و فیلتر اگر برای بارگیری دوباره بیرون رفته بود، برمی‌گردد
      TASK_BARS.forEach(id => {
        const f = document.getElementById(id);
        if(f && f.parentElement !== host) host.appendChild(f);
      });
      const blk2 = document.getElementById('taskToolsBlock');
      if(blk2) blk2.style.display = 'none';
      const slot = document.getElementById('taskFocusSlot');
      if(slot && slot.innerHTML !== focusBar) slot.innerHTML = focusBar;
      const t1 = document.getElementById('tasksTitle');   if(t1) t1.innerHTML = openTitle;
      const c1 = document.getElementById('tasksCount');   if(c1) c1.innerHTML = openCount;
      void doneCount;
    }

    const fr = document.getElementById('taskFocusReset');
    if(fr) fr.onclick = resetTaskView;

    const inner = document.getElementById('taskInner');
    const allList = openList.concat(doneList);
    if(!allList.length && narrowing){
      if(inner) taskPaint(inner, '<div class="empty search-empty">'
        + '<b>موردی پیدا نشد</b>'
        + '<span>' + (qTask ? 'برای «' + esc(qTask) + '» ' : '') + 'فعالیت بازی با این شرایط نیست.</span></div>');
    }else if(who) renderTasksTable(allList, who);
    else renderTasksByPerson(allList);

    // در حالت جست‌وجو، گروه‌های پیداشده باز می‌شوند تا نتیجه دیده شود
    if(qTask && inner){
      const shut = inner.querySelectorAll('.eng.foldable:not(.open), .subsec:not(.open)');
      if(shut.length <= 8) shut.forEach(c => {
        c.classList.add('open');
        const a = c.querySelector(':scope > .eng-head .eng-ar, :scope > .subsec-head .ss-ar');
        if(a) a.textContent = '▴';
      });
    }
    markAlertCards('#taskView'); refreshSecAlerts();
    refreshMutedBar();
    restoreFocus(keep);
  }

  let tasksAll = [];

  // فعالیت‌های محدودشده به «مسئول» — مبنای گزینه‌های بقیهٔ فیلترها
  function tasksForWho(){
    const who = elVal('taskWho');
    return who
      ? tasksAll.filter(r => nameKey(pick(r,T.m1)) === nameKey(who) || nameKey(pick(r,T.m2)) === nameKey(who))
      : tasksAll;
  }

  const taskFilters = filterGroup([
    {id:'fTaskSrc',    val: r => (r.__adm ? 'admin' : 'task'), fixed:true},
    {id:'fTaskStatus', val: r => taskStatus(r).cls, fixed:true},
    {id:'fTaskSide',   val: r => pick(r,T.side)},
    {id:'fTaskPos',    val: r => pick(r,T.pos)},
    {id:'fTaskCat',    val: r => (r.__adm ? '' : pick(r,T.cat))},
    /* فیلتر نوع مانع: چون چندتایی است، هر مقدارش جدا شمرده می‌شود */
    {id:'fTaskBlk',    val: r => blockersOf(r), multi:true}
  ], tasksForWho, () => applyTaskFilters());

  /* هر نوار فیلتر داخل یک کشوی تاشو با نشانهٔ قیف می‌نشیند و پیش‌فرض بسته است */
