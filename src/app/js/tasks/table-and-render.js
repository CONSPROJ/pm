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
    const slot = document.getElementById('akPend'); if(slot) uiPaint(slot, pendingBar());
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
      const host = row.querySelector('.st-cell');
      if(!host) return;
      const nameEl = row.querySelector('.rvw-ava.inline');
      let r = null;
      if(nameEl){
        const t = row.querySelector('.top > b');
        const ttl = t ? t.textContent.trim() : '';
        r = cands.find(x => x.__rv && (pick(x,T.title) || '').trim() === ttl);
      }
      if(!r) r = akRows.get(row.dataset.ak) || cands[i] || cands[0];
      if(r){ host.innerHTML = statusCell(r); }
    });
  }

  function stage(id, values){
    pendingTasks.set(id, Object.assign(pendingTasks.get(id) || {}, values));
    const r = taskById(id);
    if(r) Object.keys(values).forEach(k => setCell(r, k, values[k]));
    paintRowStatus(id);
    refreshPendingBar();
  }
  /* ستون‌های هر وضعیت؛ «none» هر سه را خالی می‌کند. روز پایان واقعی می‌ماند، برای خبرهای مدیر و گزارش‌ها */
  const tkStVals = (r, code) => ({'انجام شده': code === 'done' ? 1 : '', 'در حال اجرا': code === 'doing' ? 1 : '', 'انجام نشده': code === 'todo' ? 1 : '',
    'تاریخ تکمیل': code === 'done' ? (taskStatus(r).cls === 'done' && pick(r, ['تاریخ تکمیل'])) || todayShamsi() : ''});
  function setTaskStatus(id, code){
    // وضعیت پیش از تغییر، تا فقط «تازه انجام‌شده»ها اعلان بگیرند
    const was = (() => { try{ return taskStatus(taskById(id) || {}).cls; }catch(e){ return ''; } })();
    if(code === 'done' && was !== 'done') doneQueue.add(id); else doneQueue.delete(id);
    stage(id, tkStVals(taskById(id) || {}, code));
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
        if(!row0){ try{ const tr = Array.from(akRows.values()).find(x => x && String(x.__admId) === String(id) && x.__admRow); row0 = tr && tr.__admRow; }catch(e){} }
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

  function resetTaskFilters(){
    AK.x = {};
    const inp = document.getElementById('taskWho');
    if(inp) inp.value = '';
    if(personCombos['comboTaskWho']) personCombos['comboTaskWho'].set('');
    ['fTaskStatus','fTaskSrc','fTaskSide','fTaskPos','fTaskCat','fTaskBlk'].forEach(id => {
      const el = document.getElementById(id);
      if(el) el.value = '';
    });
  }
  // برگرداندن لیست فعالیت به حالت اول: بدون فرد، بدون فیلتر
  function resetTaskView(){
    taskFocusWho = ''; akReset();
    tkcMain.who = '';
    resetTaskFilters();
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

  let tasksAll = [];

  /* شمار کارهای هر مسئول، برای فهرست «مسئول» در فیلتر */
  function taskWhoN(){ const M = new Map(); taskFilters.apply(taskPool(tasksAll)).forEach(r => new Set([pick(r,T.m1), pick(r,T.m2)].map(x => nameKey(x)).filter(Boolean)).forEach(k => M.set(k, (M.get(k) || 0) + 1))); return M; }

  /* کارهایی که همین حالا در فهرست دیده می‌شوند (زبانهٔ باز و جست‌وجو)؛ شمار کنار گزینه‌های فیلتر از همین‌هاست */
  function taskPool(L, all){
    L = L.filter(akMay); if(qTask) return L.filter(taskHit); if(all || elVal('fTaskStatus')) return L;
    const f = {d: x => x.done, late: x => !x.done && x.late, wk: x => !x.done && x.wk, b: x => !x.done && !!x.blk, w: x => !x.done && needsApproval(x.r)}[AK.tab] || (x => !x.done);
    return L.filter(r => f(akInfo(r)));
  }

  // فعالیت‌های محدودشده به «مسئول» — مبنای گزینه‌های بقیهٔ فیلترها
  function tasksForWho(){
    const W = selVals(document.getElementById('taskWho')).map(nameKey);
    return W.length ? tasksAll.filter(r => W.includes(nameKey(pick(r,T.m1))) || W.includes(nameKey(pick(r,T.m2)))) : tasksAll;
  }

  const taskFilters = filterGroup([
    {id:'fTaskSrc',    val: r => akKindT(r)},
    {id:'fTaskStatus', val: r => taskStatus(r).cls, fixed:true, all:true},
    /* پیمانکارِ واقعی کار؛ نوع سند جای خودش را در «نوع کار» دارد */
    {id:'fTaskSide',   val: r => akCtr(r), multi:true},
    {id:'fTaskPos',    val: r => taskFloorKeys(r).filter(k => k !== TK_NO_FLR), multi:true, sort: (a, b) => taskFloorOrder()(a) - taskFloorOrder()(b)},
    {id:'fTaskCat',    val: r => (r.__adm ? '' : pick(r,T.cat))},
    /* فیلتر نوع مانع: چون چندتایی است، هر مقدارش جدا شمرده می‌شود */
    {id:'fTaskBlk',    val: r => blockersOf(r), multi:true}
  ], all => taskPool(tasksForWho(), all), () => applyTaskFilters());

  /* هر نوار فیلتر داخل یک کشوی تاشو با نشانهٔ قیف می‌نشیند و پیش‌فرض بسته است */
