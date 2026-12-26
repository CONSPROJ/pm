  /* ====== لایهٔ پایگاه‌داده (Supabase) ====== */
  const SUPA_URL = 'https://paqevdgkufdafskhgnxq.supabase.co';
  const SUPA_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBhcWV2ZGdrdWZkYWZza2hnbnhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgyNTYwNjYsImV4cCI6MjEwMzgzMjA2Nn0.vNvsKdqEkxhAAKdxqhzePeGZm5PPLrVXFiTyjTmvl24';

  const SUPA_TABLE = {
    activity:'activities', issue:'issues', machine:'machines',
    statement:'statements', contract:'contracts', minute:'minutes',
    letter:'letters', design:'designs', task:'tasks', nudge:'nudges', comment:'nudges'
  };

  // نگاشت نام ستون‌های فارسی به ستون‌های پایگاه‌داده
  const SUPA_MAP = {
    activities:{'شناسه':'id','شناسه گزارش':'report_id','زمان ثبت':'created_at','تاریخ':'date_fa',
      'پروژه':'project','مهندس':'engineer','پیمانکار':'contractor','تخصص':'skill',
      'استادکار':'ostad','شاگرد':'shagerd','محل کارکرد':'zone','موقعیت جزء':'subzone','شرح فعالیت':'activity','عکس':'photos'},
    issues:{'شناسه':'id','شناسه گزارش':'report_id','زمان ثبت':'created_at','تاریخ':'date_fa',
      'پروژه':'project','مهندس':'engineer','شرح مانع':'text','محل مشکل':'zone','پیمانکار مربوطه':'party','عکس':'photos'},
    machines:{'شناسه':'id','شناسه گزارش':'report_id','زمان ثبت':'created_at','تاریخ':'date_fa',
      'پروژه':'project','مهندس':'engineer','ماشین‌آلات':'name','محل کارکرد':'zone','موقعیت جزء':'subzone'},
    statements:{'شناسه':'id','زمان ثبت':'created_at','تاریخ':'date_fa','پروژه':'project','مهندس':'engineer',
      'rvWho':'reviewers',
      'rvDone':'reviewers_done',
      'rvISent':'internal_sent_date','rvIOk':'internal_ok_date',
      'rvPSent':'party_sent_date','rvPOk':'party_ok_date',
      'rvCSent':'client_sent_date','rvCOk':'client_ok_date',
      'rvIDays':'internal_days','rvPDays':'party_days',
      'rvCDays':'client_days','rvTotalDays':'review_days',
      'rvStageLog':'stage_log',
      'نام قرارداد':'contract_name','طرف قرارداد':'party','شماره قرارداد':'contract_no',
      'شماره صورت وضعیت':'number','مبلغ صورت وضعیت':'amount','مبلغ پرداختی':'paid',
      'تاریخ ارسال':'sent_date','موعد اتمام':'due_date','نوع ابلاغ':'notify','وضعیت رسیدگی':'review','مسئول':'owner',
      'وضعیت پرداخت':'pay_status','تاریخ پرداخت':'pay_date','تاریخچهٔ ارسال':'send_history',
      'لینک':'link','توضیحات':'note','نوع صورت وضعیت':'st_type','ویرایش صورت وضعیت':'revision'},
    contracts:{'شناسه':'id','زمان ثبت':'created_at','تاریخ':'date_fa','پروژه':'project','مهندس':'engineer',
      'rvWho':'reviewers',
      'rvDone':'reviewers_done',
      'rvISent':'internal_sent_date','rvIOk':'internal_ok_date',
      'rvPSent':'party_sent_date','rvPOk':'party_ok_date',
      'rvCSent':'client_sent_date','rvCOk':'client_ok_date',
      'rvIDays':'internal_days','rvPDays':'party_days',
      'rvCDays':'client_days','rvTotalDays':'review_days',
      'rvStageLog':'stage_log',
      'وضعیت پرداخت':'pay_status','تاریخ پرداخت':'pay_date',
      'عنوان قرارداد':'title','شماره قرارداد':'number','طرف قرارداد':'party','موضوع قرارداد':'subject',
      'مبلغ قرارداد':'amount','مبلغ پرداختی':'paid','تاریخ شروع قرارداد':'start_date',
      'تاریخ ارسال':'sent_date','موعد اتمام':'due_date','وضعیت ابلاغ':'notify','وضعیت رسیدگی':'review','مسئول':'owner',
      'شماره الحاقیه':'addendum_no','تاریخ اتمام قرارداد':'end_date','نوع قرارداد':'doc_type',
      'تاریخچهٔ ارسال':'send_history','لینک':'link'},
    /* اسناد طراحی (دفتر فنی): جدول designs — سکوی ساخت آن در design_docs.sql */
    designs:{'شناسه':'id','زمان ثبت':'created_at','تاریخ':'date_fa','پروژه':'project','مهندس':'engineer',
      'عنوان مدرک':'title','شماره مدرک':'number','رشته':'discipline','ویرایش':'revision','طراح':'party',
      'تاریخ ارسال':'sent_date','وضعیت مدرک':'status','وضعیت ابلاغ':'notify','موعد اتمام':'due_date',
      'مسئول':'owner','لینک':'link','توضیحات':'note','تاریخچهٔ ارسال':'send_history',
      'نوع سند':'doc_type','مبدأ':'origin','طبقه':'floor','محل کارکرد':'zone','ویرایش‌ها':'revs'},
    minutes:{'شناسه':'id','شناسه جلسه':'meeting_id','زمان ثبت':'created_at','تاریخ':'date_fa',
      'پروژه':'project','مهندس':'engineer','موضوع صورتجلسه':'subject','تاریخ صورتجلسه':'meet_date','نوع بند':'category',
      'مسئول':'owner','تاریخ اقدام':'action_date','ردیف بند':'idx','شرح بند':'text','لینک':'link',
      'وضعیت ابلاغ':'notify',
      'انجام شده':'done','تاریخ تکمیل':'done_date','مسئول پیگیری':'follower'},
    letters:{'شناسه':'id','زمان ثبت':'created_at','تاریخ':'date_fa','پروژه':'project','مهندس':'engineer',
      'موضوع نامه':'subject','شماره نامه':'number','طرف مقابل':'party','تاریخ ارسال':'sent_date','موعد اتمام':'due_date',
      'وضعیت ابلاغ':'notify','مسئول':'owner','تاریخچهٔ ارسال':'send_history','لینک':'link','جهت نامه':'direction'},
    tasks:{'شناسه':'id','عنوان فعالیت':'title','ابلاغ‌کننده':'created_by','تأیید شده':'approved','مسئول 1':'owner1','مسئول 2':'owner2',
      'طرف عملیات':'side','موقعیت':'position','انجام شده':'done','انجام نشده':'not_done',
      'در حال اجرا':'doing','تاریخ ابلاغ':'start_date','موعد اتمام':'due_date','موانع فعلی':'blockers',
      'نوع مانع':'blocker_kind','تاریخ تکمیل':'done_date','طبقه':'floor','رشته':'category','پیش‌نیازها':'deps','نوع کار':'work_type'},
    nudges:{'شناسه':'id','زمان ثبت':'created_at','تاریخ':'date_fa','از':'from_name','به':'to_name',
      'تاریخچه ویرایش':'edit_log',
      'نوع مورد':'kind','شناسه مورد':'item_id','عنوان مورد':'title','پیام':'message','وضعیت':'seen'}
  };

  /* ستون done_date در جدول tasks ممکن است هنوز ساخته نشده باشد.
     یک بار بررسی می‌شود؛ تا وقتی نیست، این مقدار فرستاده نمی‌شود تا
     ثبت وضعیت فعالیت‌ها خراب نشود. */
  /* یک بررسی مشترک برای «ستون ساخته شده؟» — پیش‌تر هر ستون در هر بار باز شدن برنامه یک درخواست جدا می‌فرستاد (۱۲+ درخواست).
     پاسخ «هست» روی همین دستگاه نگه داشته می‌شود (ستون ساخته‌شده پاک نمی‌شود)؛ «نیست» هر بار دوباره پرسیده می‌شود. درخواست هم‌زمان یکی است. */
  const COL_MEM = new Map(), COL_KEY = 'siteLogM.cols.v1:' + SUPA_URL;
  function colProbe(path, fetcher){
    if(COL_MEM.has(path)) return COL_MEM.get(path);
    let saved = {}; try{ saved = JSON.parse(localStorage.getItem(COL_KEY) || '{}') || {}; }catch(e){}
    const p = saved[path] ? Promise.resolve(true) : (fetcher || supaFetch)(path).then(() => {
      try{ const o = JSON.parse(localStorage.getItem(COL_KEY) || '{}') || {}; o[path] = 1; localStorage.setItem(COL_KEY, JSON.stringify(o)); }catch(e){}
      return true; }, () => { COL_MEM.delete(path); return false; });
    COL_MEM.set(path, p); return p;
  }
  let TASK_DONE_COL = null;
  async function probeTaskDoneCol(){
    if(TASK_DONE_COL !== null) return TASK_DONE_COL;
    TASK_DONE_COL = await colProbe('tasks?select=done_date&limit=1');
    return TASK_DONE_COL;
  }
  setTimeout(() => { try{ probeTaskDoneCol(); }catch(e){} }, 3000);
  /* ستون «طبقه» (floor) جدا از «موقعیت»؛ تا ساخته نشده، طبقه از روی محل خوانده می‌شود */
  let TASK_FLOOR_COL = null;
  async function probeTaskFloorCol(){
    if(TASK_FLOOR_COL !== null) return TASK_FLOOR_COL;
    TASK_FLOOR_COL = await colProbe('tasks?select=floor&limit=1');
    return TASK_FLOOR_COL;
  }
  setTimeout(() => { try{ probeTaskFloorCol(); }catch(e){} }, 3200);
  /* ستون‌های «رشته» و «پیش‌نیازها»ی فعالیت؛ تا ساخته نشده‌اند فرستاده نمی‌شوند */
  let TASK_PLAN_COL = null;
  async function probeTaskPlanCol(){
    if(TASK_PLAN_COL !== null) return TASK_PLAN_COL;
    TASK_PLAN_COL = await colProbe('tasks?select=category,deps&limit=1');
    return TASK_PLAN_COL;
  }
  setTimeout(() => { try{ probeTaskPlanCol(); }catch(e){} }, 3300);
  /* «نوع کار» فعالیت (tasks_work_type.sql) */
  let TASK_WT_COL = null;
  setTimeout(async () => { TASK_WT_COL = await colProbe('tasks?select=work_type&limit=1'); }, 3500);
  /* ستون‌های تازهٔ اسناد طراحی (نوع، مبدأ، طبقه، محل، تاریخچهٔ ویرایش‌ها) */
  let DESIGN_COL = null;
  const DESIGN_NEW_COLS = ['doc_type','origin','floor','zone','revs'];
  async function probeDesignCol(){
    if(DESIGN_COL !== null) return DESIGN_COL;
    DESIGN_COL = await colProbe('designs?select=' + DESIGN_NEW_COLS.join(',') + '&limit=1');
    return DESIGN_COL;
  }
  setTimeout(() => { try{ probeDesignCol(); }catch(e){} }, 3500);
  /* ستون «مسئول پیگیری» بندهای صورتجلسه */
  let MINUTE_FOL_COL = null;
  async function probeMinuteFolCol(){
    if(MINUTE_FOL_COL !== null) return MINUTE_FOL_COL;
    MINUTE_FOL_COL = await colProbe('minutes?select=follower&limit=1');
    return MINUTE_FOL_COL;
  }
  setTimeout(() => { try{ probeMinuteFolCol(); }catch(e){} }, 3600);
  /* ستون «نوع صورت وضعیت» (موقت / مستقل / قطعی)؛ تا ساخته نشده فرستاده نمی‌شود */
  let STMT_TYPE_COL = null;
  async function probeStmtTypeCol(){
    if(STMT_TYPE_COL !== null) return STMT_TYPE_COL;
    STMT_TYPE_COL = await colProbe('statements?select=st_type&limit=1');
    return STMT_TYPE_COL;
  }
  setTimeout(() => { try{ probeStmtTypeCol(); }catch(e){} }, 3400);
  /* ستون‌های تازه (ویرایش صورت وضعیت، تاریخ اتمام قرارداد): تا در پایگاه‌داده ساخته نشده، فرستاده نمی‌شوند */
  let STMT_REV_COL = null, CTR_END_COL = null, CTR_TYPE_COL = null;
  async function probeNewCols(){
    [CTR_TYPE_COL, STMT_REV_COL, CTR_END_COL] = await Promise.all(['contracts?select=doc_type&limit=1', 'statements?select=revision&limit=1', 'contracts?select=end_date&limit=1'].map(x => colProbe(x)));
  }
  setTimeout(() => { try{ probeNewCols(); }catch(e){} }, 3500);

  /* محل و طبقه یک‌شکل: «۱۷» و «17»، «طبقه 17» و «طبقهٔ ۱۷»، «b4» و «B۴» یکی‌اند */
  const LOC_COLS = ['zone', 'subzone', 'floor', 'position'];
  function normLocTxt(v){
    let s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
    if(!s) return s;
    if(/^[\d۰-۹٠-٩]+$/.test(s)) return toEn(s);
    let m = s.match(/^[bB]\s*[-_.]?\s*([\d۰-۹٠-٩]{1,2})$/); if(m) return 'B' + (+toEn(m[1]));
    s = s.replace(/طبقه[\u0654ٔ]?\s*(?=[\d۰-۹٠-٩])/g, 'طبقهٔ ');
    if(/[\u0600-\u06FF]/.test(s.replace(/[۰-۹٠-٩]/g, ''))) s = s.replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]).replace(/[٠-٩]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d.charCodeAt(0) - 1632]);
    else s = toEn(s);
    /* کدهای لاتین (B4، UNIT 502) لاتین می‌مانند */
    return s.replace(/([A-Za-z])([۰-۹]+)/g, (x, a, n) => a + toEn(n));
  }
  window.normLocTxt = normLocTxt;
  function toSupa(table, obj){
    const m = SUPA_MAP[table] || {};
    const out = {};
    /* پرچم داخلی، نه ستون پایگاه‌داده: اگر مسئول بررسی ثبت شده و
       تاریخ شروع خالی است، همان امروز را می‌گذارد. */
    if(obj && obj['rvISentIfNew']){
      delete obj['rvISentIfNew'];
      if(obj['rvWho'] && !obj['rvISent']) obj['rvISent'] = todayShamsi();
    }
    Object.keys(obj || {}).forEach(k => {
      const col = m[k];
      if(!col) return;
      if(table === 'tasks' && col === 'done_date' && TASK_DONE_COL !== true) return;
      if(table === 'tasks' && col === 'floor' && TASK_FLOOR_COL !== true) return;
      if(table === 'tasks' && (col === 'category' || col === 'deps') && TASK_PLAN_COL !== true) return;
      if(table === 'tasks' && col === 'work_type' && TASK_WT_COL !== true) return;
      if(table === 'designs' && DESIGN_NEW_COLS.indexOf(col) !== -1 && DESIGN_COL !== true) return;
      if(table === 'minutes' && col === 'follower' && MINUTE_FOL_COL !== true) return;
      if(table === 'statements' && col === 'st_type' && STMT_TYPE_COL !== true) return;
      if(table === 'statements' && col === 'revision' && STMT_REV_COL !== true) return;
      if(table === 'contracts' && col === 'end_date' && CTR_END_COL !== true) return;
      if(table === 'contracts' && col === 'doc_type' && CTR_TYPE_COL !== true) return;
      let v = obj[k];
      if(LOC_COLS.indexOf(col) !== -1 && typeof v === 'string') v = col === 'floor' ? normLocTxt(v) : zmRight(v, col === 'subzone');
      if(table === 'tasks' && ['done','not_done','doing'].indexOf(col) !== -1) v = (String(v).trim() === '1');
      if(table === 'tasks' && col === 'approved') v = v === true || /^(1|true)$/.test(String(v).trim());
      if(table === 'minutes' && col === 'done') v = (v === true || String(v) === 'true' || String(v).trim() === '1');
      if(table === 'nudges' && col === 'seen') v = (String(v) === 'خوانده‌شده');
      if(['amount','paid','ostad','shagerd','idx',
          'internal_days','party_days','client_days','review_days'].indexOf(col) !== -1)
        v = (v === '' || v == null) ? null : Number(toEn(String(v)).replace(/[^\d.-]/g,''));
      /* تاریخ اختیاریِ خالی «بی‌مقدار» (null) فرستاده می‌شود نه متن خالی؛ ستون تاریخ در پایگاه‌داده متن خالی را نمی‌پذیرفت و پاک کردن موعد ذخیره نمی‌شد */
      if(['action_date', 'due_date', 'done_date', 'end_date'].indexOf(col) !== -1 && (v === '' || v == null)) v = null;
      out[col] = v;
    });
    return out;
  }
  function fromSupa(table, row){
    const m = SUPA_MAP[table] || {};
    const out = {};
    Object.keys(m).forEach(fa => {
      let v = row[m[fa]];
      if(table === 'tasks' && ['done','not_done','doing'].indexOf(m[fa]) !== -1) v = v ? 1 : '';
      if(table === 'nudges' && m[fa] === 'seen') v = v ? 'خوانده‌شده' : 'خوانده‌نشده';
      if(LOC_COLS.indexOf(m[fa]) !== -1 && typeof v === 'string' && v) v = table === 'machines' ? zmRight(v, m[fa] === 'subzone') : normLocTxt(v);
      out[fa] = (v == null) ? '' : v;
    });
    return out;
  }

  /* نوار باریکِ بارگذاری بالای صفحه: وقتی درخواستی در راه است. با ۱۵۰
     میلی‌ثانیه تأخیر ظاهر می‌شود تا درخواست‌های سریع چشمک نزنند. */
  let netBusyN = 0, netBusyT = 0;
  function netBusy(d){
    netBusyN = Math.max(0, netBusyN + d);
    const root = document.documentElement;
    if(netBusyN > 0){
      if(!netBusyT && !root.classList.contains('net-busy'))
        netBusyT = setTimeout(() => { netBusyT = 0; if(netBusyN > 0) root.classList.add('net-busy'); }, 150);
    }else{
      clearTimeout(netBusyT); netBusyT = 0;
      if(root.classList.contains('net-busy')){
        root.classList.add('net-done');
        root.classList.remove('net-busy');
        setTimeout(() => root.classList.remove('net-done'), 420);
      }
    }
  }
  /* ====== حالت نگهداری ======
     سایت برای دیگران «فقط‌خواندنی» می‌شود (روز انتقال به سرور تازه یا پشتیبان‌گیری بزرگ): نوار هشدار برای همه، و ثبت/ویرایش/حذف پیش از
     رسیدن به سرور متوقف می‌شود. مدیر اصلی و پشتیبان فنی برای همهٔ پروژه‌ها، مدیر پروژه فقط برای پروژهٔ خودش (پنجره‌اش: admin/upkeep.js).
     lists «حالت نگهداری» شناسهٔ cfg: {on, msg, by, at, all}. خواندن هر ۶۰ ثانیه. */
  const MAINT_K = 'حالت نگهداری';
  let maint = (function(){ try{ return JSON.parse(localStorage.getItem('siteLogM.maint') || 'null'); }catch(e){ return null; } })();
  const maintOn = () => !!(maint && maint.on), maintMay = () => { try{ return isTechUser() || (!(maintOn() && maint.all) && isAdminUser()); }catch(e){ return false; } };
  const maintBlocks = (path, o) => maintOn() && !!o && !!o.method && o.method !== 'GET' && !maintMay() && !/^(rpc\/(pm_whoami|session_epoch|pm_login|pm_logout)|feed_reads|nudges)/.test(String(path));
  function maintBanner(){
    let b = document.getElementById('maintBar');
    if(!maintOn()){ if(b) b.remove(); document.documentElement.classList.remove('maint'); return; }
    if(!b){ b = document.createElement('div'); b.id = 'maintBar'; b.setAttribute('role', 'status'); document.body.prepend(b); }
    b.innerHTML = '<b>سایت موقتاً بسته است</b><span>' + esc(maint.msg || 'همه‌چیز را می‌بینید؛ ثبت و ویرایش به‌زودی باز می‌شود.') + '</span>' + (maintMay() ? '<button type="button" data-maintoff="1">پایان نگهداری</button>' : '');
    document.documentElement.classList.add('maint');
  }
  async function maintLoad(){ try{ const L = (await fxList(MAINT_K, true) || []).map(r => r.o).filter(o => o && o.on); maint = L.find(o => o.all) || L[0] || null; try{ localStorage.setItem('siteLogM.maint', JSON.stringify(maint)); }catch(e){} }catch(e){} maintBanner(); }
  setTimeout(() => { maintBanner(); maintLoad(); setInterval(maintLoad, 60000); }, 2500);
  window.maintNow = () => maintOn() ? maint : null;
  /* تنظیم‌های نگهداری: از مدیر اصلی و پشتیبان فنی برای همهٔ پروژه‌ها (project_id = *)، از مدیر پروژه برای همان پروژه */
  const opsPut = (kind, id, o) => { const all = isTechUser(); return listsSwap(kind, id + '¦', [id + '¦' + JSON.stringify(Object.assign({by: activeUserName(), at: Date.now()}, o, all ? {all: true} : {}))], all ? {row: {project_id: '*'}} : {}); };
  window.maintSet = async function(on, msg){ if(!maintMay()) return; await opsPut(MAINT_K, 'cfg', on ? {on: true, msg: msg || ''} : {on: false}); await maintLoad(); };
  document.addEventListener('click', async e => { if(e.target.closest && e.target.closest('[data-maintoff]')){ try{ await window.maintSet(false); shrToast('سایت برای همه باز شد'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } } });
  /* درگاه واحد جدول «lists» (تنظیم‌ها و فهرست‌های کلید/مقدار). نوشتن و حذف فقط از این دو؛
     ساختن نشانی و سرآیندها یک جاست تا انتقال به API سرور فقط همین‌جا را عوض کند.
     listsPut(rows, 'merge'|'ignore', raw) — درج/به‌روزرسانی بر پایهٔ (kind,value)
     listsDel(kind, {eq|like}, raw)        — حذف همهٔ ردیف‌های یک نوع، یا ردیف برابر/شبیه */
  function listsQ(kind, f){ return 'lists?kind=eq.' + encodeURIComponent(kind) + (f && f.eq != null ? '&value=eq.' + encodeURIComponent(f.eq) : f && f.like != null ? '&value=like.' + encodeURIComponent(f.like) : ''); }
  function listsDel(kind, f, raw){ return (raw ? supaFetchRaw : supaFetch)(listsQ(kind, f), {method: 'DELETE'}); }
  function listsPut(rows, mode, raw){ return (raw ? supaFetchRaw : supaFetch)('lists?on_conflict=kind,value', {method: 'POST', headers: {'Prefer': 'resolution=' + (mode === 'ignore' ? 'ignore' : 'merge') + '-duplicates'}, body: rows}); }
  /* جایگزینی امن: اول نسخهٔ تازه ثبت می‌شود، بعد نسخه‌های قبلی پاک می‌شوند. ثبت نشد = هیچ چیز پاک نشده.
     own: پیشوند رکورد («کلید¦»)، فهرستی از پیشوندها، یا null برای همهٔ ردیف‌های این نوع · values: مقدارهای تازه (خالی = فقط حذف)
     o.raw درخواست بی‌نشانگر، o.row ستون‌های اضافهٔ ردیف (مثل project_id). ذخیره‌های پشت سر هم یک رکورد به نوبت می‌روند. */
  const LSW_Q = new Map();
  function listsSwap(kind, own, values, o){
    const k = kind + '\u0001' + (Array.isArray(own) ? '' : own || ''), run = () => listsSwapNow(kind, own, values, o || {});
    const p = (LSW_Q.get(k) || Promise.resolve()).then(run, run); LSW_Q.set(k, p);
    const end = () => { if(LSW_Q.get(k) === p) LSW_Q.delete(k); }; p.then(end, end); return p;
  }
  const lswLike = s => String(s).replace(/[*%\\]/g, '_');
  /* ردیف‌های قبلی که باید پاک شوند (own دقیق سنجیده می‌شود، نه با الگوی سرور) */
  function lswOld(rows, own, want){
    const P = own == null ? null : new Set([].concat(own)), pre = v => { const i = v.indexOf('¦'); return i > 0 && P.has(v.slice(0, i + 1)); };
    const L = Array.from(new Set((rows || []).map(r => String(r && r.value != null ? r.value : '')))).filter(v => v && !want.has(v));
    return !P ? L : L.filter(v => pre(v) || Array.from(P.size > 3 ? [] : P).some(x => v.startsWith(x)));
  }
  /* نشانی حذف یک ردیف. رکورد بلند در نشانی جا نمی‌شود؛ با تکه‌ای از خودش پیدا می‌شود که در هیچ ردیف ماندنی نیست */
  function lswCut(v, keep){
    if(encodeURIComponent(v).length <= 3000) return {eq: v};
    const head = v.slice(0, Math.min(v.indexOf('¦') + 1, 60)), K = Array.from(keep).filter(x => x.length > head.length);
    for(let i = head.length; i < v.length; i += 60){
      const seg = v.slice(i, i + 120); if(/[*%_\\]/.test(seg + head) || seg.length < 20) continue;
      if(!K.some(x => x.startsWith(head) && x.indexOf(seg, head.length) !== -1)) return {like: head + '*' + seg + '*'};
    }
    return {eq: v};
  }
  async function listsSwapNow(kind, own, values, o){
    const f = o.raw ? supaFetchRaw : supaFetch, want = new Set((values || []).map(String));
    const rows = await f(listsQ(kind, typeof own === 'string' ? {like: lswLike(own) + '*'} : null) + '&select=value&order=value.asc&limit=50000', {__net: true});
    const old = lswOld(rows, own, want), gone = new Set(old), keep = new Set(want); (rows || []).forEach(r => { if(!gone.has(String(r.value))) keep.add(String(r.value)); });
    const body = Array.from(want).map(value => Object.assign({kind, value}, o.row || {}));
    for(let i = 0; i < body.length; i += 200) await listsPut(body.slice(i, i + 200), 'ignore', o.raw);
    for(let i = 0; i < old.length; i += 8) await Promise.all(old.slice(i, i + 8).map(v => listsDel(kind, lswCut(v, keep), o.raw)));
  }
  /* جایگزینی یک ردیف مشخص با ردیف تازه (value تهی = فقط حذف) */
  async function listsMove(kind, old, value, o){ o = o || {};
    if(value != null) await listsPut([Object.assign({kind, value}, o.row || {})], 'ignore', o.raw);
    if(old != null && old !== '' && old !== value) await listsDel(kind, {eq: old}, o.raw); }
  /* رکوردهای «کلید¦JSON» در یک نوع از lists (الگوی رایج تنظیم‌های هر بخش) */
  function recPut(kind, key, obj, mode, raw){ return listsPut([{kind, value: key + '¦' + JSON.stringify(obj)}], mode, raw); }
  function recDel(kind, key){ return listsSwap(kind, key + '¦', []); }
  /* جایگزینی یک رکورد (obj تهی = فقط حذف) */
  function recSave(kind, key, obj){ return listsSwap(kind, key + '¦', obj != null && obj !== false && obj !== '' ? [key + '¦' + JSON.stringify(obj)] : []); }
  async function supaFetch(path, opts){
    if(maintBlocks(path, opts)) throw new Error('سایت موقتاً بسته است و فعلاً ثبت و ویرایش ممکن نیست. ' + ((maint && maint.msg) || ''));
    /* کار داخلی تیم‌ها (co_space) در خواندن کارهای پروژه نمی‌آید */
    const isTasks = /^tasks(\?|$)/.test(String(path));
    if(isTasks && window.__coSpaceCol){ const m = /([?&]select=)([^&]*)/.exec(path); if(m && !/\*|co_space/.test(m[2])) path = path.replace(m[0], m[1] + m[2] + ',co_space'); }
    netBusy(1);
    try{
      let r = await (supaPaged(path, opts) || supaFetchRaw(path, opts));
      if(isTasks && (!opts || !opts.method || opts.method === 'GET') && Array.isArray(r)) r = r.filter(window.coTaskSpaceOk);
      if(opts && opts.method && opts.method !== 'GET'){ try{ liveWrote(path, opts); }catch(e){} }
      return r;
    }
    finally{ netBusy(-1); }
  }
  /* سرور در هر درخواست حداکثر ۱۰۰۰ ردیف می‌دهد؛ خواندنی که بیشتر می‌خواهد (limit>1000) خودکار صفحه‌به‌صفحه
     خوانده و به هم وصل می‌شود. */
  const SUPA_PG = 1000;
  function supaPaged(path, opts){
    const o = opts || {}; if(o.method && o.method !== 'GET') return null;
    const m = /([?&])limit=(\d+)/.exec(path); if(!m || +m[2] <= SUPA_PG || /[?&]offset=/.test(path) || /^rpc\//.test(path)) return null;
    const want = +m[2], base = path.replace(m[0], m[1] === '?' ? '?' : '').replace('?&', '?');
    const hasOrd = /[?&]order=/.test(path);
    return (async () => { let out = [], ord = hasOrd ? '' : '&order=id.asc';
      for(let off = 0; off < want; off += SUPA_PG){
        const lim = Math.min(SUPA_PG, want - off), q = base + (base.indexOf('?') === -1 ? '?' : '&') + 'limit=' + lim + '&offset=' + off + ord;
        let R;
        try{ R = await supaFetchRaw(q, opts); }
        catch(e){ if(ord && off === 0 && /42703|column|order/i.test(String(e && e.message))){ ord = ''; off -= SUPA_PG; continue; } throw e; }
        if(!Array.isArray(R)) return R;
        out = out.concat(R); if(R.length < lim) break; }
      return out; })();
  }
  async function supaFetchRaw(path, opts){
    const o = opts || {};
    /* بعد از اجرای project.sql، کلید یکتای جدول‌ها ستون پروژه را هم دارد */
    if(pjColOn() && /[?&]on_conflict=/.test(path) && !/^(people|feed_reads)\b/.test(path) && !/on_conflict=[^&]*project_id/.test(path))
      path = path.replace(/([?&]on_conflict=)([^&]*)/, (m, a, b) => a + b + (b ? '%2C' : '') + 'project_id');
    /* خواندن‌های هم‌زمانِ یکسان یک درخواست می‌شوند (هر کدام نسخهٔ خودش را می‌گیرد)؛ و خواندن بیش از ۳۰ ثانیه رها می‌شود */
    /* تابع‌های فقط‌خواندنی سرور (بستهٔ روز، داشبورد، هویت) هم مثل GET یکی می‌شوند: چند بخش صفحه که هم‌زمان همان روز را می‌خواهند، یک درخواست می‌فرستند */
    const isReadRpc = o.method === 'POST' && /^rpc\/(bundle\d?|day3|day_only|pm_whoami|session_epoch|pm_portfolio)\b/.test(path);
    const isGet = !o.method || o.method === 'GET' || isReadRpc;
    if(!isGet && window.__realUser && !/^rpc\/(pm_whoami|session_epoch|pm_file_urls?|s3_|pm_s3)/.test(path)) throw new Error('حالت «مشاهده به‌جای کاربر» فقط برای دیدن است؛ ثبت، ویرایش و حذف انجام نمی‌شود.');
    const dk = isGet ? path + '|' + pjHdrId() + '|' + (o.prefer || '') + '|' + JSON.stringify(o.headers || {}) + (isReadRpc ? '|' + JSON.stringify(o.body || {}) : '') : '';
    if(!isGet) SUPA_RC.clear();
    if(isGet && !o.__noDedupe && !o.__net){ const c = SUPA_RC.get(dk); if(c && Date.now() - c.t < 3000) return c.v ? JSON.parse(c.v) : null; }
    if(isGet && !o.__noDedupe && !o.__net && SUPA_INFL.has(SUPA_W + '|' + dk)){ const t0 = await SUPA_INFL.get(SUPA_W + '|' + dk); return t0 ? JSON.parse(t0) : null; }
    /* خواندنی که وسطش ثبتی انجام شده شاید کهنه باشد: نه به خواندن بعدی داده می‌شود و نه در حافظه می‌ماند */
    if(isGet && !o.__noDedupe && !o.__net){ const w0 = SUPA_W, ik = w0 + '|' + dk, pr = supaFetchRaw(path, Object.assign({}, o, {__noDedupe: true, __text: true})); SUPA_INFL.set(ik, pr); try{ const t1 = await pr; if(w0 === SUPA_W && !SUPA_P) SUPA_RC.set(dk, {t: Date.now(), v: t1}); if(SUPA_RC.size > 80) SUPA_RC.delete(SUPA_RC.keys().next().value); return t1 ? JSON.parse(t1) : null; }finally{ SUPA_INFL.delete(ik); } }
    const ac = (isGet && typeof AbortController === 'function') ? new AbortController() : null;
    const tmo = ac ? setTimeout(() => { try{ ac.abort(); }catch(e){} }, 30000) : 0;
    let res; if(!isGet) SUPA_P++;
    try{ res = await fetch(SUPA_URL + '/rest/v1/' + path, {
      signal: ac ? ac.signal : undefined,
      method: o.method || 'GET',
      headers: Object.assign({
        'apikey': SUPA_KEY,
        'Authorization': 'Bearer ' + SUPA_KEY,
        'Content-Type': 'application/json',
        'Prefer': o.prefer || 'return=minimal',
        'x-pm-project': pjHdrId()
      }, (window.pmTok && window.pmTok()) ? {'x-pm-token': window.pmTok()} : {}, o.headers || {}),
      body: o.body ? JSON.stringify(o.body) : undefined
    }); }
    catch(e){ if(isGet && !o.__net && ofcNetErr(e)){ const c = await ofcGet(dk); if(c && c.v != null){ ofcUsed(c.t || Date.now()); return o.__text ? c.v : (c.v ? JSON.parse(c.v) : null); } }
      if(e && e.name === 'AbortError'){ const er = new Error('پاسخ پایگاه‌داده بیش از ۳۰ ثانیه طول کشید؛ اتصال را بررسی کنید و دوباره امتحان کنید.'); er.status = 0; er.raw = true; throw er; } throw e; }
    finally{ clearTimeout(tmo); if(!isGet){ SUPA_P--; SUPA_W++; } }
    if(!res.ok){
      /* متن پاسخ را هم نگه می‌داریم: PostgREST نام ستونِ نبوده را همان‌جا
         می‌نویسد و بدون آن نمی‌شود خطا را خودکار ترمیم کرد. */
      let raw = '';
      try{ raw = await res.text(); }catch(e){}
      let det = raw;
      try{
        const j0 = JSON.parse(raw);
        det = [j0.message, j0.details, j0.hint].filter(Boolean).join(' — ') || raw;
      }catch(e){}
      /* بعد از اجرای project.sql کلید یکتا ستون پروژه را هم دارد؛ اگر هنوز خبر نداشتیم، همین‌جا یاد می‌گیریم و دوباره می‌فرستیم */
      if(!o.__pjRetry && /42P10|no unique or exclusion constraint/i.test(raw) && /[?&]on_conflict=/.test(path) && !/on_conflict=[^&]*project_id/.test(path)){
        try{ sessionStorage.setItem('siteLogM.pjCol', '1'); }catch(e){}
        try{ if(window.PJ) PJ.col = true; }catch(e){}
        return supaFetchRaw(path, Object.assign({}, o, {__pjRetry: true}));
      }
      const er = new Error('کد ' + res.status + ' از پایگاه‌داده'
        + (det ? ' — ' + String(det).slice(0, 300) : ''));
      er.status = res.status; er.body = raw; er.detail = det;
      throw er;
    }
    const txt = await res.text();
    if(isGet){ ofcPut(dk, txt); if(OFC.used && navigator.onLine){ OFC.used = false; OFC.at = 0; setTimeout(ofcBack, 0); } }
    if(o.__text) return txt;
    return txt ? JSON.parse(txt) : null;
  }
  /* نوشتن‌های تمام‌شده و در راه: خواندنی که با یک ذخیره هم‌زمان بوده، نباید نسخهٔ قدیمی را روی تغییر تازه بنشاند */
  var SUPA_W = 0, SUPA_P = 0;
  var SUPA_INFL = new Map(), SUPA_RC = new Map();   // درخواست‌های در جریان، و حافظهٔ ۳ ثانیه‌ای خواندن‌های یکسان (با هر نوشتن پاک می‌شود)
  /* ====== حالت آفلاین — نسخهٔ ذخیرهٔ خواندن‌ها ======
     هر خواندن موفق از سرور (GET و تابع‌های فقط‌خواندنی) در IndexedDB همین دستگاه نگه داشته می‌شود (برای هر کاربر جدا).
     اگر اینترنت قطع باشد، همان خواندن از نسخهٔ ذخیره برمی‌گردد و نوار «آفلاین · داده‌های ساعت …» نشان داده می‌شود؛
     با وصل شدن، صفحه خودش تازه می‌شود. نوشتن‌ها همان صف ارسال (oq) را دارند. با خروج از حساب همه پاک می‌شود.
     هر کلید حداکثر هر ۲ دقیقه یک بار نوشته می‌شود و در زمان بیکاری (فشار کم روی گوشی)؛ پاسخ‌های بیش از ۶ مگابایت نگه داشته نمی‌شوند. */
  var OFC = {db: null, last: new Map(), at: 0, used: false};
  function ofcDb(){
    if(OFC.db) return OFC.db;
    OFC.db = new Promise(res => { try{ if(!window.indexedDB) return res(null); const r = indexedDB.open('pm-offline', 1);
      r.onupgradeneeded = () => { try{ r.result.createObjectStore('r'); }catch(e){} }; r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null); }catch(e){ res(null); } });
    return OFC.db;
  }
  const ofcKey = dk => { let u = ''; try{ u = nameKey(activeUserName() || ''); }catch(e){} return u ? u + '¦' + dk : ''; };
  const ofcIdle = f => window.requestIdleCallback ? requestIdleCallback(f, {timeout: 5000}) : setTimeout(f, 1200);
  function ofcPut(dk, txt){
    if(!txt || txt.length > 6e6) return; const k = ofcKey(dk); if(!k) return;
    const now = Date.now(), l = OFC.last.get(k); if(l && now - l < 120000) return; OFC.last.set(k, now);
    if(OFC.last.size > 600) OFC.last.delete(OFC.last.keys().next().value);
    ofcIdle(async () => { const db = await ofcDb(); if(!db) return; try{ db.transaction('r', 'readwrite').objectStore('r').put({t: now, v: txt}, k); }catch(e){} });
  }
  async function ofcGet(dk){
    const k = ofcKey(dk); if(!k) return null; const db = await ofcDb(); if(!db) return null;
    return new Promise(res => { try{ const q = db.transaction('r').objectStore('r').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }catch(e){ res(null); } });
  }
  /* پاک‌سازی: نسخه‌های بیش از ۲۱ روز، و اگر بیش از ۵۰۰ کلید بود قدیمی‌ترها */
  setTimeout(() => ofcIdle(async () => { const db = await ofcDb(); if(!db) return; try{
    const st = db.transaction('r', 'readwrite').objectStore('r'), all = []; const old = Date.now() - 21 * 864e5;
    st.openCursor().onsuccess = ev => { const c = ev.target.result; if(c){ const v = c.value || {}; if(!v.t || v.t < old) c.delete(); else all.push([c.key, v.t]); c.continue(); return; }
      if(all.length > 500){ all.sort((a, b) => a[1] - b[1]); const d = db.transaction('r', 'readwrite').objectStore('r'); all.slice(0, all.length - 500).forEach(x => { try{ d.delete(x[0]); }catch(e){} }); } };
  }catch(e){} }), 30000);
  window.ofcClear = async () => { OFC.last.clear(); try{ const db = await ofcDb(); if(db) db.transaction('r', 'readwrite').objectStore('r').clear(); }catch(e){} };
  const ofcNetErr = e => !navigator.onLine || (e && (e.name === 'TypeError' || e.name === 'AbortError' || /Failed to fetch|NetworkError|Load failed|network/i.test(String(e.message || e))));
  function ofcUsed(t){ const first = !OFC.used; OFC.used = true; OFC.at = OFC.at ? Math.min(OFC.at, t) : t; if(first) setTimeout(() => { try{ oqBadge(); }catch(e){} }, 50); }
  window.ofcInfo = () => ({used: OFC.used, at: OFC.at});

