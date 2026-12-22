  /* ================================================================
     کارت‌های فعالیت — یک کارت در هر صفحه، مثل استوری
     منبع: همان موتور زنگوله (buildFeed). ترتیب: بحرانی، بعد نزدیک
     موعد، بعد بقیه. شامل فعالیت، اداری، بررسی داخلی و نقص گزارش.
     ================================================================ */
  const DECK_SEEN_KEY = 'siteLogM.deckSeen.v1';
  let deckItems = [], deckIdx = 0, deckSel = 0;

  const DECK_META = {
    due:     {t:'پیگیری'},
    missing: {t:'نقص گزارش'},
    nudge:   {t:'تلنگر'},
    comment: {t:'نظر تازه'}
  };
  /* ====== سه فهرست کارت‌ها ======
       ۱) موارد نیازمند پیگیری  = همان هشدارهای زنگوله
       ۲) موارد اداری           = اسناد بازِ خودم (یا همه، برای ادمین)
       ۳) موارد اجرایی          = فعالیت‌های بازِ خودم
     هر مورد در بیشتر از یک فهرست تکرار نمی‌شود. */
  /* دو دستهٔ اصلی. هر زیردسته با کلید p زیر یکی از این دو می‌نشیند و
     صفحهٔ اول کارت‌ها فقط همین دو کپسول است. */
  const DECK_BRANCHES = [
    {g:'b-adm',  t:'دفتر فنی',      d:'صورت وضعیت، قرارداد، نامه و صورتجلسه'},
    {g:'b-exec', t:'اجرایی',        d:'فعالیت‌های کارگاه و گزارش‌ها'},
    {g:'b-mgr',  t:'اخبار مدیریت',  d:'کارفرما، گیرها، پرداخت‌ها و تأییدها', mgr:true}
  ];
  /* دسته‌ها بر اساس «نوع» مورد، نه منبعِ هشدار. حالا هر نوع
     دستهٔ خودش را دارد و فوریت با رنگ و ترتیب داخل همان دسته پیداست. */
  const DECK_GROUPS = [
    {g:'k-st',   t:'صورت وضعیت‌ها',          p:'b-adm'},
    {g:'k-ct',   t:'قراردادها',              p:'b-adm'},
    {g:'k-lt',   t:'نامه‌ها',                p:'b-adm'},
    {g:'k-mn',   t:'بندهای صورتجلسه',        p:'b-adm'},
    {g:'k-ds',   t:'اسناد طراحی',            p:'b-adm'},
    {g:'k-gen',  t:'ابلاغ‌ها و کارهای اداری', p:'b-adm'},
    {g:'k-eng',  t:'فعالیت‌های طراحی و مهندسی', p:'b-adm'},
    {g:'k-ex',   t:'فعالیت‌های اجرایی',       p:'b-exec'},
    {g:'k-pm',   t:'مجوز، بازرسی و تحویل',     p:'b-exec'},
    {g:'k-pr',   t:'خرید و تدارکات',          p:'b-exec'},
    {g:'k-miss', t:'گزارش‌های ثبت‌نشده',      p:'b-exec'}
  ];
  const DECK_KIND_GRP = {statement:'k-st', contract:'k-ct', letter:'k-lt', minute:'k-mn', design:'k-ds'};
  const DECK_SIDE_GRP = {'صورت وضعیت':'k-st', 'قرارداد':'k-ct', 'نامه':'k-lt', 'صورتجلسه':'k-mn',
                         'فعالیت عمومی':'k-gen', 'کار اداری':'k-gen', 'تدارکات':'k-pr'};
  /* دستهٔ نهایی یک مورد باز */
  function deckKindGrp(x){
    if(x.cat === 'missing') return 'k-miss';
    let k = '';
    try{ k = deckKindOf(x); }catch(e){}
    if(DECK_KIND_GRP[k]) return DECK_KIND_GRP[k];
    if(k === 'task'){
      const r = deckRowOf(x, 'task');
      const sd = r ? String(pick(r,T.side) || '').trim() : '';
      if(DECK_SIDE_GRP[sd]) return DECK_SIDE_GRP[sd];
      if(r && r.__adm) return 'k-gen';
      /* نوع کار (از برنامهٔ زمان‌بندی یا فرم) دستهٔ فعالیت را تعیین می‌کند */
      const g = r ? taskGroupOf(r) : '';
      return ({'مهندسی و طراحی':'k-eng', 'تدارکات و خرید':'k-pr', 'اداری':'k-gen', 'مجوز و تحویل':'k-pm', 'سایر':'k-gen'})[g] || 'k-ex';
    }
    return (x.grp === 'adm' || x.grp === 'gen' || x.grp === 'follow-adm') ? 'k-gen' : 'k-ex';
  }
  /* چند روز از موعد گذشته (منفی: چند روز مانده) — برای ترتیب داخل دسته */
  function deckLateOf(x){
    try{
      const kind = deckKindOf(x), row = deckRowOf(x, kind);
      if(!row) return null;
      const due = kind === 'task' ? pick(row,T.due)
                : kind === 'minute' ? pick(row,AD.mDate) : pick(row,AD.due);
      let d = daysSince(due);
      if(d == null && kind && kind !== 'task' && kind !== 'minute'){
        const rv = rvInternalDays(row);
        if(rv != null) d = rv - (typeof RV_HOT_DAYS === 'number' ? RV_HOT_DAYS : 7);
      }
      return d;
    }catch(e){ return null; }
  }
  function deckMineOnly(){
    try{ if(isAdminUser()) return false; }catch(e){}
    try{ if(can('deck.all')) return false; }catch(e){}
    return true;
  }
  function deckLevelFor(kind, row){
    if(kind === 'letter' && String(pick(row,AD.lNotify) || '') === 'برون‌سازمانی') return 'calm';
    try{ if(kind !== 'task' && admCardHot(kind, row)) return 'hot'; }catch(e){}
    const due = (kind === 'task') ? pick(row,T.due)
              : (kind === 'minute') ? pick(row,AD.mDate)
              : (dueTracked(row) ? pick(row,AD.due) : '');
    const d = daysSince(due);
    if(d != null && d > 0) return 'hot';
    if(d != null && d >= -NEAR_DUE_DAYS) return 'warm';
    return 'calm';
  }
  const ADM_DECK_DAYS = pmRule('deckDays', 45);      // قدیمی‌تر از این، در کارت‌ها نمی‌آید
  const ADM_DECK_MAX  = 40;      // سقف تعداد، تا فهرست تلنبار نشود
  function deckAdminList(skip){
    const me = activeUserName();
    const mine = deckMineOnly();
    const out = [];
    (adminAll || []).forEach(a => {
      const kind = a.kind, row = a.row;
      if(!row) return;
      /* صورتجلسه در کارت‌های اداری نمی‌آید؛ بندهایش کار اجرایی‌اند و
         جای خودشان را در «موارد اجرایی» دارند. */
      if(kind === 'minute') return;
      const id = String(pick(row,AD.id) || '');
      if(!id || skip.has(kind + ':' + id) || skip.has('?:' + id)) return;
      {
        let dc = ''; try{ dc = admDoneState(kind, row).cls; }catch(e){}
        if(dc === 'ok') return;                    // پروندهٔ بسته
      }
      const owner = pick(row, AD_OWNER[kind] || AD_OWNER.statement);
      /* نقش این شخص در پرونده: مسئول، یا یکی از مسئولین بررسی داخلی،
         یا کسی که کار به او سپرده شده. هر کدام باشد، مورد را می‌بیند. */
      /* نقش این شخص: مسئول، مسئول بررسی، یا هر جای دیگری از پرونده
         که نامش آمده (ابلاغ‌کننده، تحویل‌گیرنده، مسئول بند …). */
      let role = '';
      /* نزد کارفرما: مورد به حساب کارفرما نوشته می‌شود */
      const empDays = inEmployerReview(row) ? rvEmployerDays(row) : null;
      if(nameKey(owner) === nameKey(me)) role = 'مسئول';
      if(!role){
        const revs = (typeof reviewersOf === 'function') ? reviewersOf(row) : [];
        if(revs.some(n => nameKey(n) === nameKey(me)))
          role = (typeof reviewersDoneOf === 'function'
                  && reviewersDoneOf(row).has(nameKey(me))) ? 'بررسی شما انجام شد' : 'در بررسی شما';
      }
      if(!role && pick(row,AD.mOwner) && nameKey(pick(row,AD.mOwner)) === nameKey(me))
        role = 'مسئول اقدام';
      if(!role){
        // هر ستون دیگری که نام این شخص در آن آمده باشد
        const hit = Object.keys(row || {}).some(k => {
          const v = row[k];
          if(!v || typeof v !== 'string' || v.length > 120) return false;
          return String(v).split(/[|،,]/).some(p => p.trim() && nameKey(p) === nameKey(me));
        });
        if(hit) role = 'سپرده به شما';
      }
      if(mine && !role) return;
      const docNo = {statement: pick(row,AD.sNo), contract: pick(row,AD.cNo),
                     letter: pick(row,AD.lNo), minute: pick(row,AD.mIdx)}[kind];
      const title = (KIND_LABEL[kind] || '') + (docNo ? ' ' + toFa(docNo) : '') + (kind === 'contract' && window.ctAddNo && window.ctAddNo(row) ? ' · الحاقیهٔ ' + toFa(window.ctAddNo(row)) : '')
        + ' — ' + (admParty(kind, row) || pick(row,AD.sName) || pick(row,AD.cTitle)
                 || pick(row,AD.lSubject) || pick(row,AD.mSubject) || '');
      const note = (kind === 'minute' ? pick(row,AD.mSubject) : '')
        || pick(row,AD.cSubject) || pick(row,AD.sNote) || admCardAlert(kind, row) || '';
      const revs2 = (typeof reviewersOf === 'function') ? reviewersOf(row) : [];
      /* موارد کهنه و غیربحرانی در کارت‌های روزانه نمی‌آیند */
      let hotOne = false;
      try{ hotOne = admCardHot(kind, row); }catch(e){}
      const ageDays = daysSince(admSentDate(kind, row));
      if(!hotOne && ageDays != null && ageDays > ADM_DECK_DAYS) return;
      out.push({cat:'due', grp:'adm',
        level: (empDays != null && empDays > EMP_HOT_DAYS) ? 'hot' : deckLevelFor(kind, row),
        role: (empDays != null ? 'نزد کارفرما' : role),
        side: (empDays != null && empDays > EMP_HOT_DAYS) ? 'employer' : '',
        who: (empDays != null ? 'کارفرما' : (owner || '')),
        whos: (empDays != null ? ['کارفرما'] : [owner].concat(revs2).filter(Boolean)),
        title: title.trim(), text: String(note || '').slice(0, 140),
        goto:{kind: kind, id: id}, fid:'dk-adm:' + kind + ':' + id, seen:true});
      /* همین مورد نباید دوباره از مسیر «فعالیت‌ها» کارت بگیرد: نامه و
         صورت وضعیت و قرارداد به‌شکل فعالیت هم در tasksAll هستند و
         بدون این، یک‌بار اینجا و یک‌بار زیر «اجرایی» دیده می‌شدند. */
      skip.add(kind + ':' + id);
    });
    return out;
  }
  /* فعالیت عمومی و کار اداری: ستون «موانع فعلی» برایشان «شرح» است */
  const isGenTask = row => {
    const sd = String(pick(row,T.side) || '').trim();
    return sd === 'فعالیت عمومی' || sd === 'کار اداری';
  };
  function deckTaskList(skip){
    const me = activeUserName();
    const mine = deckMineOnly();
    const out = [];
    (tasksAll || []).forEach(row => {
      const id = String(pick(row,T.id) || row.__admId || '');
      if(!id || skip.has((row.__adm && row.__admKind ? row.__admKind : 'task') + ':' + id) || skip.has('?:' + id)) return;
      /* ردیف‌های ساخته از اسناد (صورت وضعیت، قرارداد، نامه…) فقط از فهرست اسناد می‌آیند؛ سندی که از آن فهرست بیرون رفته
         (مثلاً بعد از پرداخت جزئی) پیش‌تر این‌جا با برچسب «فعالیت اجرایی» و اطلاعات نادرست پیدا می‌شد */
      if(row.__adm && row.__admKind && row.__admKind !== 'minute') return;
      let st = {cls:''};
      try{ st = taskStatus(row); }catch(e){}
      if(st.cls === 'done' && !(typeof needsApproval === 'function' && needsApproval(row))) return;
      const who = [pick(row,T.m1), pick(row,T.m2)].filter(Boolean);
      if(mine && !who.some(n => nameKey(n) === nameKey(me))) return;
      const bits = [pick(row,T.side), pick(row,T.pos)].filter(Boolean).join(' · ');
      const sideT = String(pick(row,T.side) || '').trim();
      /* ردیف‌هایی که از بخش اداری ساخته شده‌اند (نامه، صورت وضعیت،
         قرارداد، صورتجلسه) هرگز اجرایی نیستند. */
      const isGen = row.__adm || sideT === 'فعالیت عمومی' || sideT === 'کار اداری';
      out.push({cat:'due', grp: isGen ? 'gen' : 'exec', level: deckLevelFor('task', row),
        who: who[0] || '', whos: who.slice(),          // همهٔ مسئولان، نه فقط نفر اول
        title: pick(row,T.title) || 'فعالیت',
        text: isGen
          ? [String(pick(row,T.blockers) || '').trim(), bits].filter(Boolean).join(' — ')
          : [bits, pick(row,T.blockers) ? 'مانع: ' + pick(row,T.blockers) : ''].filter(Boolean).join(' — '),
        /* بند صورتجلسه همان کارت «بند صورتجلسه» را می‌گیرد، نه کارت فعالیت؛ وگرنه بندهای یک جلسه دو شکل جدا داشتند */
        goto: row.__adm && row.__admKind === 'minute' ? {kind:'minute', id: id} : {kind:'task', id: id}, fid:'dk-task:' + id, seen:true});
    });
    /* فعالیت عمومیِ چندنفره: برای هر گیرنده یک ردیف دارد؛ اینجا در یک
       کارت جمع می‌شود (عنوان + تاریخ ابلاغ) با عکس و وضعیت همهٔ افراد. */
    return deckMergeGeneral(out);
  }

  /* ====== یک ابلاغ، یک کارت ======
     فعالیت عمومیِ چندنفره برای هر گیرنده یک ردیف در پایگاه‌داده دارد.
     مدیر که همهٔ ردیف‌ها را می‌بیند، بدون این ادغام برای هر نفر یک
     کارت جدا می‌گرفت. اینجا بر اساس «عنوان + تاریخ ابلاغ» یکی می‌شوند
     و عکس و وضعیت همهٔ گیرندگان روی همان یک کارت می‌نشیند. */
  function deckMergeGeneral(list){
    const merged = [], byKey = new Map();
    (list || []).forEach(x => {
      const id = String((x.goto && x.goto.id) || '');
      const row = id ? deckGet(id, 'task') : null;
      const r = row ? row.row : null;
      if(!r || String(pick(r,T.side) || '').trim() !== 'فعالیت عمومی'){ merged.push(x); return; }
      const key = String(pick(r,T.title) || '') + '¦' + String(pick(r,T.start) || '');
      if(!byKey.has(key)){
        const g = Object.assign({}, x, {genRows: [], whos: (x.whos || []).slice()});
        byKey.set(key, g); merged.push(g);
      }
      const g = byKey.get(key);
      g.genRows.push(id);
      const wl = (x.whos && x.whos.length) ? x.whos : [x.who].filter(Boolean);
      wl.forEach(n => { if(g.whos.indexOf(n) === -1) g.whos.push(n); });
      const rk = v => v === 'hot' ? 0 : (v === 'warm' ? 1 : 2);
      if(rk(x.level) < rk(g.level)) g.level = x.level;
    });
    // همهٔ گیرندگان (حتی آن‌ها که انجام داده‌اند) برای نمایش وضعیت
    merged.forEach(g => {
      if(!g.genRows || !g.genRows.length) return;
      const r0 = (deckGet(g.genRows[0], 'task') || {}).row;
      if(!r0) return;
      const key = String(pick(r0,T.title) || '') + '¦' + String(pick(r0,T.start) || '');
      g.genAll = (tasksAll || []).filter(r => String(pick(r,T.side) || '').trim() === 'فعالیت عمومی'
        && (String(pick(r,T.title) || '') + '¦' + String(pick(r,T.start) || '')) === key)
        .map(r => ({id: String(pick(r,T.id) || ''), who: pick(r,T.m1) || '',
                    done: (typeof taskStatus === 'function') && taskStatus(r).cls === 'done'}));
      g.who = g.whos[0] || '';
    });
    return merged;
  }
  /* دو دستهٔ «تازه تمام‌شده»، یکی در هر شاخه */
  const DECK_DONE_GRP = [
    {g:'done-adm',  t:'تمام‌شده‌های اخیر',  p:'b-adm'},
    {g:'done-exec', t:'تمام‌شده‌های اخیر', p:'b-exec'}
  ];
  /* دسته‌های خبری برای مدیر و ادمین (از همان «اخبار و آخرین تغییرات») */
  const DECK_BASE_N = 11;
  /* اخبار مدیریت: شاخهٔ جدا، فقط برای مدیر. هر دسته یک پرسش ملموس را
     جواب می‌دهد و هر سند فقط در یک دسته می‌آید (به همین ترتیب). */
  /* فقط پرونده‌های باز (پرداخت‌شده، ابلاغ‌شده، کنسل‌شده در وضعیت‌های جاری نمی‌آیند)؛ ترتیب = اهمیت برای مدیر */
  const DECK_NEWS = [
    {g:'n-stuck', c:['hold','rej'],     t:'ردشده و متوقف',           p:'b-mgr'},
    {g:'n-due',   c:['wpay'],           t:'منتظر پرداخت',            p:'b-mgr'},
    {g:'n-emp',   c:['emp'],            t:'نزد کارفرما',             p:'b-mgr'},
    {g:'n-rv',    c:['rv'], late:true,  t:'بررسی داخلی طولانی',      p:'b-mgr'},
    {g:'n-blk',   c:['blk'],            t:'موانع جاری',              p:'b-mgr'},
    {g:'n-pay',   c:['pay'],            t:'پرداخت‌های اخیر',          p:'b-mgr'},
    {g:'n-ok',    c:['ok','notify'],    t:'تأیید و ابلاغ اخیر',       p:'b-mgr'}
  ];
  /* ====== تازه تمام‌شده ======
     کارت‌ها تا حالا فقط کارِ مانده را نشان می‌دادند. این دسته آخرین
     مواردی را می‌آورد که تکمیل یا تأیید شده‌اند — چه اجرایی، چه اداری —
     تا معلوم باشد در این مدت چه پیش رفته است. */
  /* عنوان‌هایی که adminAsTasks در ستون «طرف عملیات» می‌گذارد */
  const ADM_SIDES = ['صورت وضعیت', 'قرارداد', 'نامه', 'صورتجلسه'];
  const DECK_DONE_N = 10;      // بیشینهٔ کارت در هر شاخه
  const DECK_DONE_DAYS = 45;   // فقط همین اندازه روزِ اخیر

  /* آخرین تاریخ معنادار یک ردیف، برای مرتب کردن «تازه‌ها» */
  function deckDoneDate(row, kind){
    if(kind === 'task'){ const dd = taskDoneDate(row); if(dd) return dd; }
    const keys = kind === 'task'
      ? [T.due, T.start]
      : [AD.mDoneDate, AD.sPayDate, AD.mMeet, AD.sDate, AD.cDate, AD.lDate, AD.date];
    for(let i = 0; i < keys.length; i++){
      const v = String(pick(row, keys[i]) || '').trim();
      if(v && /\d/.test(toEn(v))) return faDateOf(v) || normDate(v) || v;
    }
    return '';
  }
  function deckDoneFresh(d){
    /* بی‌تاریخ و تاریخ آینده (معمولاً موعد، نه روز تکمیل) دیگر «تمام‌شدهٔ اخیر» حساب نمی‌شوند — دادهٔ قدیمی و بی‌فایده بالا می‌آمد */
    if(!d) return false;
    try{ if(faCmp(d, todayShamsi()) > 0) return false; }catch(e){}
    try{
      /* سرعت: مرز «چند روز اخیر» برای هر روز یک بار */
      const td = todayShamsi();
      if(deckDoneFresh.__d !== td){ let back = td; for(let i = 0; i < DECK_DONE_DAYS; i++) back = faMinusDay(back) || back; deckDoneFresh.__d = td; deckDoneFresh.__b = back; }
      return faCmp(d, deckDoneFresh.__b) >= 0;
    }catch(e){ return true; }
  }
  function deckDoneItems(skip){
    const me = activeUserName();
    const mine = deckMineOnly();
    const out = [];

    /* الف) فعالیت‌ها — اجرایی، عمومی و اداری */
    (tasksAll || []).forEach(row => {
      const id = String(pick(row,T.id) || row.__admId || '');
      if(!id || skip.has((row.__adm && row.__admKind ? row.__admKind : 'task') + ':' + id) || skip.has('?:' + id)) return;
      let st = {cls:''};
      try{ st = taskStatus(row); }catch(e){}
      if(st.cls !== 'done') return;
      /* موارد اداری از شاخهٔ خودشان (پایین‌تر) می‌آیند، با عنوان و
         نشانهٔ درست؛ اینجا نباید دوباره و زیر «اجرایی» بیایند. */
      if(row.__adm || row.__admId) return;
      if(typeof needsApproval === 'function' && needsApproval(row)) return;  // هنوز منتظر تأیید
      const who = [pick(row,T.m1), pick(row,T.m2)].filter(Boolean);
      if(mine && !who.some(n => nameKey(n) === nameKey(me))) return;
      const when = deckDoneDate(row, 'task');
      if(!deckDoneFresh(when)) return;
      const sideT = String(pick(row,T.side) || '').trim();
      const isGen = (sideT === 'فعالیت عمومی' || sideT === 'کار اداری'
                     || ADM_SIDES.indexOf(sideT) !== -1);
      const ok = isOne(pick(row,T.approved));
      out.push({cat:'due', grp: isGen ? 'done-adm' : 'done-exec', level:'calm',
        done:true, who: who[0] || '', whos: who.slice(),
        title: pick(row,T.title) || 'فعالیت',
        text: [ok ? 'تأیید شده' : 'تکمیل شده',
               [sideT, pick(row,T.pos)].filter(Boolean).join(' · '),
               taskDoneDate(row) ? 'تکمیل ' + toFa(taskDoneDate(row)) : '',
               when && faDateOf(pick(row,T.due)) ? 'موعد ' + toFa(faDateOf(pick(row,T.due))) : ''].filter(Boolean).join(' — '),
        goto:{kind:'task', id: id}, fid:'dk-done:' + id, seen:true, __when: when});
    });

    /* ب) موارد اداری با پروندهٔ بسته */
    (adminAll || []).forEach(a2 => {
      const kind = a2.kind, row = a2.row;
      /* نامه گردش «تمام‌شدن» ندارد (هر نامهٔ بایگانی‌شده اینجا می‌آمد و فهرست را پر می‌کرد) */
      if(!row || kind === 'minute' || kind === 'letter') return;
      const id = String(pick(row,AD.id) || '');
      if(!id || skip.has(kind + ':' + id) || skip.has('?:' + id)) return;
      let dc = ''; try{ dc = admDoneState(kind, row).cls; }catch(e){}
      if(dc !== 'ok') return;
      const owner = pick(row, AD_OWNER[kind] || AD_OWNER.statement);
      if(mine && nameKey(owner) !== nameKey(me)) return;
      const when = deckDoneDate(row, kind);
      if(!deckDoneFresh(when)) return;
      const docNo = {statement: pick(row,AD.sNo), contract: pick(row,AD.cNo),
                     letter: pick(row,AD.lNo), minute: pick(row,AD.mIdx)}[kind];
      let ttl = '';
      try{
        ttl = (KIND_LABEL[kind] || '') + (docNo ? ' ' + toFa(docNo) : '') + (kind === 'contract' && window.ctAddNo && window.ctAddNo(row) ? ' · الحاقیهٔ ' + toFa(window.ctAddNo(row)) : '')
          + ' — ' + (admParty(kind, row) || pick(row,AD.sName) || pick(row,AD.cTitle)
                   || pick(row,AD.lSubject) || pick(row,AD.mSubject) || '');
      }catch(e){}
      out.push({cat:'due', grp:'done-adm', level:'calm', done:true,
        who: owner || '', title: String(ttl || KIND_LABEL[kind] || 'مورد اداری').trim(),
        text: [(KIND_LABEL[kind] || ''), 'تمام شده',
               when ? 'تکمیل ' + toFa(when) : ''].filter(Boolean).join(' — '),
        goto:{kind: kind, id: id}, fid:'dk-done:' + kind + ':' + id, seen:true, __when: when});
    });

    /* تازه‌ترین‌ها اول، و از هر شاخه فقط چند تا */
    out.sort((x, y) => {
      try{ return faCmp(y.__when || '', x.__when || ''); }catch(e){ return 0; }
    });
    const cnt = {}, seenK = new Set();
    return out.filter(x => {
      /* یک سند یک بار (قرارداد و الحاقیه‌هایش، یا همان مورد از دو مسیر) */
      const k1 = (x.goto ? x.goto.kind + ':' + x.goto.id : ''), k2 = 't:' + String(x.title || '').replace(/\s+/g, ' ').trim();
      if((k1 && seenK.has(k1)) || seenK.has(k2)) return false; if(k1) seenK.add(k1); seenK.add(k2);
      cnt[x.grp] = (cnt[x.grp] || 0) + 1;
      return cnt[x.grp] <= DECK_DONE_N;
    });
  }

  /* خلاصهٔ موانع و مشکلاتی که مهندسان در گزارش روزانه می‌نویسند (۷ روز اخیر).
     مانع تکراری (همان شرح، پیمانکار و محل) یک مورد می‌شود با تعداد روزها. */
  const dkIss = {at:0, rows:null, busy:null};
  function dkIssLoad(force){
    if(!force && dkIss.rows && Date.now() - dkIss.at < 180000) return Promise.resolve(dkIss.rows);
    if(dkIss.busy) return dkIss.busy;
    dkIss.busy = (async () => {
      try{
        const rw = await supaFetch('issues?select=id,date_fa,engineer,text,zone,party&order=id.desc&limit=600') || [];
        const nk = v => String(v || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\s‌]+/g, ' ').trim().toLowerCase();
        const G = new Map();
        rw.forEach(r => {
          const t = String(r.text || '').trim(); if(!t) return;
          const dk = dayKey(r.date_fa); const ago = daysSince(dk); if(ago == null || ago < 0 || ago > 7) return;
          const k = nk(t) + '|' + nk(r.party) + '|' + nk(r.zone);
          const g = G.get(k) || {t, party: String(r.party || '').trim(), zone: String(r.zone || '').trim(), days: new Set(), last: '', first: '', by: '', id: r.id};
          g.days.add(dk);
          if(!g.last || dk > g.last){ g.last = dk; g.by = String(r.engineer || '').trim(); g.id = r.id; }
          if(!g.first || dk < g.first) g.first = dk;
          G.set(k, g);
        });
        dkIss.rows = Array.from(G.values()).sort((a, b) => b.last.localeCompare(a.last) || b.days.size - a.days.size);
        dkIss.at = Date.now();
      }catch(e){ dkIss.rows = dkIss.rows || []; }
      dkIss.busy = null;
      return dkIss.rows;
    })();
    return dkIss.busy;
  }
  window.dkIssLoad = dkIssLoad;
  function deckIssNews(){
    return (dkIss.rows || []).slice(0, 30).map(g => {
      const n = g.days.size, fresh = daysSince(g.last) <= 1;
      return {cat:'due', grp:'n-blk', level: n >= 3 && fresh ? 'warm' : 'calm', side:'',
        who: g.by, title: g.t,
        text: [g.party, g.zone].filter(Boolean).join(' · ') + (g.party || g.zone ? ' — ' : '')
          + (n > 1 ? toFa(n) + ' روز در گزارش‌ها، از ' + (faDateLong(g.first) || toFa(g.first)) : 'گزارش ' + (faDateLong(g.last) || toFa(g.last)))
          + (fresh ? '' : ' · دیگر گزارش نشده'),
        goto: null, fid: 'news:n-blk:i' + g.id, seen: true};
    });
  }
  function deckNewsItems(){
    if(deckMineOnly()) return [];
    let L = [];
    try{ L = mgChangeList(); }catch(e){ return []; }
    const out = [], used = new Set();
    DECK_NEWS.forEach(z => {
      let LL = L.filter(x => z.c.indexOf(x.cat) !== -1 && x.id && !used.has(String(x.id))
                          && (!z.late || (x.live && x.tone === 'bad')));
      /* پرداخت‌ها به ترتیب واقعیِ تاریخ پرداخت: تازه‌ترین اول («در حال پرداخت» بالای همه) */
      if(z.g === 'n-pay') LL = LL.slice().sort((a, b) => String(dayKey(b.date) || '').localeCompare(String(dayKey(a.date) || '')));
      /* «منتظر کارفرما» و گیرها: طولانی‌ترین انتظار اول */
      else if(z.g !== 'n-ok') LL = LL.slice().sort((a, b) => (a.sortKey || 0) - (b.sortKey || 0));
      const seenG = new Set();
      LL.forEach(x => {
        const id = String(x.id);
        if(seenG.has(id)) return;
        seenG.add(id); used.add(id);
        const emp = x.cat === 'emp';
        const lvl = x.tone === 'bad' ? 'hot' : (emp || x.tone === 'warn' ? 'warm' : 'calm');
        out.push({cat:'due', grp: z.g, level: lvl,
          side: emp ? 'employer' : '',
          who: x.by || '', title: x.title || '',
          text: String(x.raw ? String(x.what).replace(/<[^>]+>/g,'') : x.what || ''),
          goto:{kind: x.kind || '', id: x.id}, fid:'news:' + z.g + ':' + x.id, seen:true});
      });
    });
    try{ deckIssNews().forEach(x => out.push(x)); }catch(e){}
    return out;
  }
  /* سرعت: در یک گذر (خانه، نشان، کارت‌ها پشت سر هم) فهرست یک بار ساخته می‌شود */
  let deckBC = null;
  /* کش ساخت کارت‌ها: تا وقتی داده‌ها (همان آرایه‌ها)، کاربر و روز عوض نشده و حداکثر ۲۰ ثانیه، دوباره ساخته نمی‌شود */
  function deckBuild(force){
    let sg = ''; try{ sg = [activeUserName(), todayShamsi(), deckMineOnly() ? 1 : 0, (typeof tbCache !== 'undefined' && tbCache && tbCache.at) || 0].join('|'); }catch(e){}
    if(!force && deckBC && deckBC.ta === tasksAll && deckBC.aa === adminAll && deckBC.sg === sg && Date.now() - deckBC.t < 20000) return deckBC.r.slice();
    const r = deckBuild0() || [];
    deckBC = {r, ta: tasksAll, aa: adminAll, sg, t: Date.now()};
    return r.slice();
  }
  function deckBuild0(){
    try{ deckReindex(); }catch(e){}
    /* دسته‌های پایه + (برای مدیر) دسته‌های خبری که مورد دارند */
    DECK_GROUPS.length = DECK_BASE_N;
    let news = [];
    try{ news = deckNewsItems(); }catch(e){ news = []; }
    DECK_NEWS.forEach(z => {
      if(news.some(x => x.grp === z.g)) DECK_GROUPS.push({g: z.g, t: z.t, p: z.p, news:true});
    });
    let f = [];
    try{ f = buildFeed() || []; }catch(e){ f = []; }
    const rank = x => (x.level === 'hot' ? 0 : (x.level === 'warm' ? 1 : 2));
    let doneItems = [];
    /* کارت‌ها فقط موارد کاری‌اند: پیگیری موعد و بررسی، و نقص گزارش.
       نظر و تلنگر اعلان‌اند و جایشان زنگوله است، نه کارت. ترتیب هم از
       بحرانی به عادی. */
    const DECK_CATS = ['due', 'missing'];
    /* یک مورد ممکن است دو هشدار داشته باشد (مثلاً «نزدیک موعد» و
       «بحرانی»)؛ فقط شدیدترینش می‌ماند. */
    const seenId = new Map();
    f.filter(x => x && x.cat && DECK_CATS.indexOf(x.cat) !== -1).forEach(x => {
      const k = (x.goto && x.goto.id) ? ('id:' + x.goto.id) : ('f:' + (x.fid || x.title));
      const had = seenId.get(k);
      if(!had || rank(x) < rank(had)) seenId.set(k, x);
    });
    /* «نیازمند پیگیری» دیگر یک دستهٔ مستقل نیست: هر موردش بسته به
       نوعش زیر شاخهٔ اداری یا اجرایی می‌نشیند. نقص گزارش همیشه
       اجرایی است. */
    const feed = Array.from(seenId.values())
      .map(x => {
        let g2 = 'follow-exec';
        try{
          if(x.cat !== 'missing'){
            const k2 = deckKindOf(x);
            if(k2 && k2 !== 'task') g2 = 'follow-adm';
            else if(k2 === 'task'){
              /* فعالیت عمومی و کار اداری، اجرایی نیستند */
              const r2 = deckRowOf(x, 'task');
              const sd2 = r2 ? String(pick(r2,T.side) || '').trim() : '';
              if(sd2 === 'فعالیت عمومی' || sd2 === 'کار اداری') g2 = 'follow-adm';
            }
          }
        }catch(e){}
        return Object.assign({grp: g2}, x);
      })
      .sort((a, b) => rank(a) - rank(b) || (a.seen ? 1 : 0) - (b.seen ? 1 : 0));
    /* همان ادغام برای «نیازمند پیگیری»: بدون این، مدیر برای هر گیرندهٔ
       یک ابلاغ یک کارت جدا می‌دید. */
    let follow = feed;
    try{ follow = deckMergeGeneral(feed); }catch(e){}
    const skip = new Set();
    feed.forEach(x => {
      const id0 = String((x.goto && x.goto.id) || '');
      /* کلید «نوع:شناسه» */
      if(id0){ let k0 = ''; try{ k0 = deckKindOf(x); }catch(e){} skip.add((k0 || String(x.goto.kind || '') || '?') + ':' + id0); }
    });
    follow.forEach(g => {
      (g.genRows || []).forEach(id0 => skip.add('task:' + String(id0)));
      /* کارت ادغام‌شده وضعیت همهٔ گیرندگان را نشان می‌دهد؛ پس ردیف بقیهٔ
         گیرندگان هم نباید دوباره کارت جدا بگیرد. */
      (g.genAll || []).forEach(a => { if(a && a.id) skip.add('task:' + String(a.id)); });
    });
    let adm = [], ex = [];
    try{
      adm = deckAdminList(skip).sort((a, b) => rank(a) - rank(b)).slice(0, ADM_DECK_MAX);
    }catch(e){}
    try{ ex  = deckTaskList(skip).sort((a, b) => rank(a) - rank(b)); }catch(e){}
    /* تازه تمام‌شده‌ها: بعد از کارِ مانده، ته هر شاخه */
    try{ doneItems = deckDoneItems(skip); }catch(e){ doneItems = []; }
    DECK_DONE_GRP.forEach(z => {
      if(doneItems.some(x => x.grp === z.g))
        DECK_GROUPS.push({g: z.g, t: z.t, p: z.p, doneGrp:true});
    });
    DECK_GROUPS.push({g:'x-hot', t:'بحرانی‌ها', p:'b-hot', virt:true});
    /* همهٔ موارد باز در یک فهرست، هر کدام زیر دستهٔ نوعِ خودش؛ اگر
       یک شناسه از دو مسیر آمده، فقط شدیدترینش می‌ماند. */
    const open = new Map(), extra = [];
    follow.concat(adm, ex).forEach(x => {
      const y = Object.assign({}, x, {grp: deckKindGrp(x)});
      try{ y.title = toFa(String(y.title || '')); }catch(e){}
      const id = String((y.goto && y.goto.id) || '');
      if(!id || y.cat === 'missing'){ extra.push(y); return; }
      const had = open.get(id);
      if(!had) open.set(id, y);
      else if(rank(y) < rank(had)) open.set(id, Object.assign(y, {role: y.role || had.role}));
    });
    const lateC = new Map();
    const late = x => { if(!lateC.has(x)) lateC.set(x, deckLateOf(x)); return lateC.get(x); };
    const openL = Array.from(open.values()).concat(extra).sort((a, b) => {
      const r = rank(a) - rank(b);
      if(r) return r;
      const la = late(a), lb = late(b);
      if(la != null || lb != null){
        if(la == null) return 1;
        if(lb == null) return -1;
        if(lb !== la) return lb - la;             // دیرکردِ بیشتر بالاتر
      }
      return (a.seen ? 1 : 0) - (b.seen ? 1 : 0);
    });
    /* سند دفتر فنی زیر نام کسی می‌آید که الان سند دستش است، نه سازنده‌اش:
       نزد کارفرما ← «کارفرما»، بررسی داخلی ← بررسی‌کننده‌هایی که هنوز تأیید نکرده‌اند */
    openL.forEach(y => { try{ const k = deckKindOf(y); if(!k || k === 'task') return; const r = deckRowOf(y, k); const H = r && admHolders(k, r); if(H && H.length){ y.owner = y.owner || y.who; y.whos = H; y.who = H[0]; } }catch(e){} });
    return openL.concat(doneItems, news);
  }
  /* نوعِ واقعی مورد را پیدا می‌کند، حتی اگر اعلان نوعش را نگفته باشد */
  /* نمایهٔ شناسه → {نوع، ردیف}. */
  let deckIndex = new Map();
  function deckReindex(){
    const m = new Map();
    (adminAll || []).forEach(a => {
      const id = String(pick(a.row,AD.id) || '');
      if(!id) return;
      const v = {kind: a.kind, row: a.row};
      m.set(a.kind + ':' + id, v); if(!m.has(id)) m.set(id, v);
    });
    /* کلید «نوع:شناسه» — فعالیت ۱۲ و صورت وضعیت ۱۲ دو مورد جدا هستند */
    (tasksAll || []).forEach(r => {
      if(r && r.__adm){ const k = r.__admKind, id = String(r.__admId || ''); if(k && id && !m.has(k + ':' + id) && r.__admRow) m.set(k + ':' + id, {kind: k, row: r.__admRow}); return; }
      const id = String(pick(r,T.id) || '');
      if(!id) return;
      const v = {kind:'task', row: r};
      m.set('task:' + id, v); if(!m.has(id)) m.set(id, v);
    });
    deckIndex = m;
  }
  function deckGet(id, kind){
    id = String(id || ''); if(!id) return null;
    if(kind){ const k = /^(task|tasks|activity|فعالیت)$/.test(String(kind)) ? 'task' : String(kind); return deckIndex.get(k + ':' + id) || null; }
    return deckIndex.get(id) || null;
  }
  function deckKindOf(x){
    const g = x.goto || {};
    const k = String(g.kind || '').trim();
    const TK = ['task','tasks','activity','فعالیت'];
    if(TK.indexOf(k) !== -1) return 'task';
    if(['statement','contract','minute','letter'].indexOf(k) !== -1) return k;
    const id = g.id;
    if(!id) return '';
    const hit = deckIndex.get(String(id));
    return hit ? hit.kind : '';
  }
  function deckRowOf(x, kind){
    const id = x.goto && x.goto.id;
    if(!id) return null;
    const hit = deckGet(id, kind || deckKindOf(x));
    if(hit) return hit.row;
    if(kind === 'task'){ try{ const t = taskById(id); if(t) return t; }catch(e){}
      /* بند صورتجلسه در فهرست فعالیت شناسهٔ فعالیت ندارد؛ با شناسهٔ خودِ بند پیدا می‌شود */
      try{ return (tasksAll || []).find(r => r && r.__adm && String(r.__admId) === String(id)) || null; }catch(e){ return null; } }
    return null;
  }

  /* دو نظر آخر همان مورد */
  function deckCommentsHtml(x, i){
    const id = x.goto && x.goto.id;
    if(!id) return '';
    const rows = (commentCache.rows || [])
      .filter(r => String(pick(r,N.itemId)) === String(id) && !cmIsSys(r))
      .sort((a, b) => String(pick(a,N.time)).localeCompare(String(pick(b,N.time))));
    /* تازه‌ترین نظر اول، و هر نظر دکمهٔ پسند و نپسند دارد */
    const last = rows.slice(-2).reverse();
    if(!last.length) return '<div class="dk-cmlist empty">نظری ثبت نشده است.</div>';
    return '<div class="dk-cmlist">'
      + '<span class="dk-cmcap">آخرین نظرها</span>'
      + last.map(r => '<div class="dk-cmrow">'
          + avatarHtml(pick(r,N.from), '', true)
          + '<div><b>' + esc(pick(r,N.from) || '') + '</b>'
          +   '<span>' + esc(String(cmParts(r).text || pick(r,N.msg) || '')) + '</span>'
          +   '<span class="dk-react">'
          +     (typeof reactOpsHtml === 'function' ? reactOpsHtml(pick(r,N.id)) : '')
          +   '</span></div>'
          + '</div>').join('')
      + (rows.length > 2
          ? '<button type="button" class="dk-cmmore" data-dk-cmall="' + i + '">'
            + 'دیدن ' + toFa(rows.length) + ' نظر</button>' : '')
      + '</div>';
  }

  /* ====== کنترل وضعیت‌ها روی کارت ======
     هر مورد همهٔ مسیرهای واقعی خودش را دارد، نه فقط یک دکمه:
       فعالیت      → وضعیت کار و تأیید
       صورت وضعیت → مرحلهٔ رسیدگی، ابلاغ، پرداخت
       قرارداد/نامه → مرحلهٔ رسیدگی (قرارداد) و ابلاغ
       صورتجلسه    → انجام‌شدن بند
     ====== */
  const DK_NOTIFY = ['در حال تنظیم','درون‌سازمانی','برون‌سازمانی','Hold'];
  /* گروه وضعیت: بسته می‌آید و مقدار فعلی را نشان می‌دهد؛ با زدن،
     گزینه‌ها باز می‌شوند. */
  function dkGroup(cap, btns, cur){
    if(!btns.length) return '';
    const now = cur || '';
    /* تغییر وضعیت بی‌واسطه: برچسب و گزینه‌ها در یک ردیف، گزینهٔ فعلی روشن */
    void now;
    return '<div class="dk-grow dk-seg2"><span class="dk-gcap">' + esc(cap) + '</span>'
      + '<div class="dk-gbtns">' + btns.join('') + '</div></div>';
  }
  function dkBtn(txt, attrs, cls, on){
    return '<button type="button" class="dk-sbtn ' + (cls || '') + (on ? ' on' : '') + '" '
      + attrs + '>' + esc(txt) + '</button>';
  }
  /* آیا این کاربر اجازهٔ تغییر وضعیت این مورد را دارد؟ */
  function deckCanEdit(kind, row){
    try{ if(isAdminUser()) return true; }catch(e){}
    try{ if(can('deck.editAny')) return true; }catch(e){}
    if(kind === 'task'){
      const me2 = activeUserName();
      const own = [pick(row,T.m1), pick(row,T.m2)].filter(Boolean)
        .some(n => nameKey(n) === nameKey(me2));
      return own;
    }
    try{ return !!canEditAdm(kind, row); }catch(e){ return false; }
  }
  /* ====== نوار فشردهٔ فعالیت و بند صورتجلسه ====== */
  function dkTaskBarHtml(x, i, kind, row, full){
    const IC = {ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
      go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
      more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>'};
    if(kind === 'minute'){
      const dn = mnDone(row), dd = daysSince(pick(row,AD.mDate));
      const meta = !dn && dd != null ? '<em' + (dd > 0 ? ' class="late"' : '') + '>' + (dd > 0 ? toFa(dd) + ' روز دیر' : dd === 0 ? 'موعد امروز' : toFa(-dd) + ' روز تا موعد') + '</em>' : '';
      return '<div class="dk4 t-' + (dn ? 'ok' : dd != null && dd > 0 ? 'bad' : 'go') + '"><div class="dk4-r">'
        + '<span class="dk4-st"><i></i><span><b>' + (dn ? 'انجام شد' : 'در جریان') + '</b>' + (meta ? '<small>' + meta + '</small>' : '') + '</span></span>'
        + '<span class="dk4-a">' + (dn ? (full ? '<button type="button" class="dk4b bad ic" data-dk-band="' + i + '" data-v="false" title="برگرداندن به «انجام نشده»" aria-label="انجام نشده">↺</button>' : '<span class="dk4-end">انجام شده</span>')
          : '<button type="button" class="dk4b ok" data-dk-band="' + i + '" data-v="true">' + IC.ok + '<span>انجام شد</span></button>') + '</span></div></div>';
    }
    const st = taskStatus(row), done = st.cls === 'done';
    const due = taskDue(row), dd = due ? daysSince(due) : null;
    const appr = typeof needsApproval === 'function' && needsApproval(row);
    const gen = x.genAll && x.genAll.length > 1;
    const tone = done ? 'ok' : (x.level === 'hot' || (dd != null && dd > 0)) ? 'bad' : st.cls === 'doing' ? 'go' : 'nil';
    const lab = done ? (appr ? 'انجام شد · منتظر تأیید' : 'انجام شد') : st.cls === 'doing' ? 'در حال اجرا' : st.cls === 'todo' ? 'انجام نشده' : 'در انتظار انجام';
    const meta = [!done && dd != null ? '<em' + (dd > 0 ? ' class="late"' : '') + '>' + (dd > 0 ? toFa(dd) + ' روز دیر' : dd === 0 ? 'موعد امروز' : toFa(-dd) + ' روز تا موعد') + '</em>' : '',
      gen ? '<em>' + toFa(x.genAll.filter(p => p.done).length) + ' از ' + toFa(x.genAll.length) + ' انجام داده‌اند</em>' : ''].filter(Boolean).join('');
    let acts = '';
    if(appr && full) acts += '<button type="button" class="dk4b ok" data-dk-appr="' + i + '">' + IC.ok + '<span>تأیید</span></button>';
    else if(!done){
      acts += '<button type="button" class="dk4b ok" data-dk-task="done" data-dk-i="' + i + '">' + IC.ok + '<span>' + (gen ? 'انجام دادم' : 'انجام شد') + '</span></button>';
      if(full && st.cls !== 'doing' && !gen) acts += '<button type="button" class="dk4b gol ic" data-dk-task="doing" data-dk-i="' + i + '" title="در حال اجرا" aria-label="در حال اجرا">' + IC.go + '</button>';
    }else if(!full) acts += '<span class="dk4-end">انجام شده</span>';
    const panel = full ? '<div class="dk-ebody" hidden><div class="dk-a3p"><div class="dk-a3sec"><u>وضعیت کار</u><div class="dk-a3ln"><div>'
      + [['done', 'انجام شد', 'ok'], ['doing', 'در حال اجرا', 'go'], ['todo', 'انجام نشده', 'bad']].map(([v, t, c]) => '<button type="button" class="dk-a3c t-' + c + (st.cls === v ? ' on' : '') + '" data-dk-task="' + v + '" data-dk-i="' + i + '"><i></i>' + t + '</button>').join('')
      + '</div></div></div></div></div>' : '';
    return '<div class="dk4 t-' + tone + '"><div class="dk4-r">'
      + '<span class="dk4-st"><i></i><span><b>' + esc(lab) + '</b>' + (meta ? '<small>' + meta + '</small>' : '') + '</span></span>'
      + '<span class="dk4-a">' + acts + (full ? '<button type="button" class="dk4b ic more" data-dk-eopen="1" title="همهٔ وضعیت‌ها" aria-label="همهٔ وضعیت‌ها">' + IC.more + '</button>' : '') + '</span>'
      + '</div>' + panel + '</div>';
  }
  /* ====== نوار وضعیت فشرده — یک ردیف: مرحله، «تأیید»، «رد» و «همهٔ وضعیت‌ها» ====== */
  function dkAct3Html(x, i, kind, row, full, isRev, meNow){
    const rvNow = String(pick(row,AD.review) || ''), ntNow = String(admNotify(kind, row) || '');
    const ctrOn = !window.rvCtrOn || window.rvCtrOn(kind, row), paid = kind === 'statement';
    const toCust = ctrOn ? 'بررسی پیمانکار' : 'بررسی کارفرما';
    /* [مقدار، برچسب کوتاه، نوع] */
    const NEXT = {
      '': [['بررسی داخلی', 'ارسال برای بررسی', 'go']], 'در حال تنظیم': [['بررسی داخلی', 'ارسال برای بررسی', 'go']],
      'بررسی داخلی': [['تأیید داخلی', 'تأیید', 'ok'], ['رد داخلی', 'نیاز به اصلاح', 'bad']], 'رد داخلی': [['بررسی داخلی', 'ارسال دوباره', 'go']],
      'تأیید داخلی': [[toCust, ctrOn ? 'ارسال به پیمانکار' : 'ارسال به کارفرما', 'go']],
      'بررسی پیمانکار': [['تأیید پیمانکار', 'تأیید', 'ok'], ['رد پیمانکار', 'رد', 'bad']], 'تأیید پیمانکار': [['بررسی کارفرما', 'ارسال به کارفرما', 'go']],
      'رد پیمانکار': [['بررسی پیمانکار', 'ارسال دوباره', 'go']],
      'بررسی کارفرما': [['تایید شده', 'تأیید', 'ok'], ['رد کارفرما', 'رد', 'bad']], 'رد کارفرما': [['بررسی کارفرما', 'ارسال دوباره', 'go']],
      'تایید شده': paid ? [['پرداخت شده', 'ثبت پرداخت', 'ok']] : [], 'پرداخت شده': [], 'کنسل شده': []};
    let nx = NEXT[rvNow] || [];
    /* نگه‌دارندهٔ بی‌دسترسی کامل: فقط تأیید/رد مرحلهٔ خودش */
    if(!full) nx = nx.filter(o => o[2] !== 'go');
    const tone = v => !v ? 'nil' : v === 'کنسل شده' ? 'mu' : REVIEW_BAD.indexOf(v) !== -1 ? 'bad' : (v === 'تایید شده' || v === 'پرداخت شده') ? 'ok' : 'go';
    let days = null; try{ days = rvNow ? reviewStageDays(row) : null; }catch(e){}
    const meRev = isRev && rvNow === 'بررسی داخلی';
    const doneMe = meRev && ((typeof reviewersDoneOf === 'function') ? reviewersDoneOf(row) : new Set()).has(nameKey(meNow));
    /* مسئول بررسی داخلی: «تأیید» یعنی سهم خودش (data-dk-rvdone)، نه تأیید کل مرحله */
    if(meRev && !full) nx = [['__me', doneMe ? 'تأیید شد' : 'تأیید سهم من', 'ok'], ['رد داخلی', 'نیاز به اصلاح', 'bad']];
    else if(meRev && full && !doneMe) nx = [['__me', 'تأیید سهم من', 'ok']].concat(nx.filter(o => o[2] !== 'ok'));
    const IC = {ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
      bad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
      go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6l-6 6 6 6"/></svg>',
      more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>'};
    const btn = o => o[0] === '__me'
      ? '<button type="button" class="dk4b ok' + (doneMe ? ' did' : '') + '" data-dk-rvdone="' + i + '"' + (doneMe ? ' disabled' : '') + '>' + IC.ok + '<span>' + esc(o[1]) + '</span></button>'
      : o[2] === 'bad' ? '<button type="button" class="dk4b bad ic" data-dk-rv="' + i + '" data-v="' + esc(o[0]) + '" title="' + esc(o[1]) + '" aria-label="' + esc(o[1]) + '">' + IC.bad + '</button>'
      : '<button type="button" class="dk4b ' + o[2] + '" data-dk-rv="' + i + '" data-v="' + esc(o[0]) + '">' + IC[o[2]] + '<span>' + esc(o[1]) + '</span></button>';
    /* پنل کامل (فقط دسترسی کامل) */
    let full3 = '';
    if(full){
      const LN = [['داخلی', ['در حال تنظیم', 'بررسی داخلی', 'تأیید داخلی', 'رد داخلی']], ['پیمانکار', ['بررسی پیمانکار', 'تأیید پیمانکار', 'رد پیمانکار']],
        ['کارفرما', ['بررسی کارفرما', 'تایید شده', 'رد کارفرما']], ['تسویه', paid ? ['پرداخت شده'] : []], ['پرونده', ['کنسل شده']]].filter(l => l[1].length && (ctrOn || l[0] !== 'پیمانکار'));
      full3 = '<div class="dk-ebody" hidden><div class="dk-a3p">'
        + '<div class="dk-a3sec"><u>مرحلهٔ رسیدگی</u>' + LN.map(l => '<div class="dk-a3ln"><small>' + l[0] + '</small><div>' + l[1].map(v =>
            '<button type="button" class="dk-a3c t-' + tone(v) + (v === rvNow ? ' on' : '') + '" data-dk-rv="' + i + '" data-v="' + esc(v) + '"><i></i>' + esc(v) + '</button>').join('') + '</div></div>').join('') + '</div>'
        + '<div class="dk-a3sec"><u>ابلاغ</u><div class="dk-a3ln"><div>' + DK_NOTIFY.filter(v => v !== RV_DRAFT).map(v =>
            '<button type="button" class="dk-a3c t-' + (v === 'Hold' ? 'bad' : v === 'برون‌سازمانی' ? 'ok' : 'go') + (ntNow === v ? ' on' : '') + '" data-dk-notify="' + i + '" data-v="' + esc(v) + '"><i></i>' + esc(notifyLabel(v)) + '</button>').join('') + '</div></div></div>'
        + (paid ? (function(){ const pv = String(pick(row,AD.sPayStatus) || '');
            return '<div class="dk-a3sec"><u>پرداخت</u><div class="dk-a3ln"><div>' + PAY_STATES.map(v => '<button type="button" class="dk-a3c t-' + (v === 'پرداخت شده' ? 'ok' : v === 'در حال پرداخت' ? 'go' : 'bad') + (pv === v ? ' on' : '') + '" data-dk-pay2="' + i + '" data-v="' + esc(v) + '"><i></i>' + esc(v) + '</button>').join('') + '</div></div></div>'; })() : '')
        + '</div></div>';
    }
    const meta = [days != null && days >= 0 ? '<em' + (days > 7 ? ' class="late"' : '') + '>' + toFa(days) + ' روز</em>' : '', ntNow ? '<em>' + esc(notifyLabel(ntNow)) + '</em>' : ''].filter(Boolean).join('');
    return '<div class="dk4 t-' + tone(rvNow) + (full ? '' : ' hold') + '"><div class="dk4-r">'
      + '<span class="dk4-st"><i></i><span><b>' + esc(rvNow || 'ثبت نشده') + '</b>' + (meta ? '<small>' + meta + '</small>' : '') + '</span></span>'
      + '<span class="dk4-a">' + (nx.length ? nx.map(btn).join('') : '<span class="dk4-end">' + (rvNow === 'پرداخت شده' || (rvNow === 'تایید شده' && !paid) ? 'گردش کامل شد' : rvNow === 'کنسل شده' ? 'پرونده بسته است' : '') + '</span>')
      +   (full ? '<button type="button" class="dk4b ic more" data-dk-eopen="1" title="همهٔ وضعیت‌ها" aria-label="همهٔ وضعیت‌ها">' + IC.more + '</button>' : '') + '</span>'
      + '</div>' + (!full ? '<div class="dk4-h">سند الان نزد شماست؛ تأیید یا رد همین مرحله</div>' : '') + full3 + '</div>';
  }
  setTimeout(() => { window.deckActionsHtml = deckActionsHtml; }, 0);
  function deckActionsHtml(x, i){
    const g = x.goto || {};
    if(!g.id) return '';
    const kind = deckKindOf(x);
    const row = deckRowOf(x, kind);
    const rows = [];
    const full = deckCanEdit(kind, row);

    /* مسئولِ بررسی داخلی، حتی اگر مالک پرونده نباشد، باید بتواند سهم
       خودش را «انجام دادم» بزند. */
    const meNow = activeUserName();
    const isRev = (kind === 'statement' || kind === 'contract') && row
      && ((typeof reviewersOf === 'function') ? reviewersOf(row) : [])
         .some(n => nameKey(n) === nameKey(meNow));
    /* «دست کیست؟» — کسی که سند الان نزد اوست تأیید/رد همان مرحله را دارد، حتی بی‌دسترسی کامل:
       بررسی داخلی ← مسئولین بررسی؛ بررسی پیمانکار ← افراد همان شرکت پیمانکار؛ بررسی کارفرما ← تیم کارفرما و مشاور */
    const scK = (kind === 'statement' || kind === 'contract') && !!row;
    const stNow0 = scK ? String(pick(row,AD.review) || '') : '';
    let holder = false;
    if(scK && !full){ try{
      const side = window.avaSide ? window.avaSide(meNow) : '', myPt = window.extPartyOf ? window.extPartyOf(meNow) : '';
      const pt = String(admParty(kind, row) || '');
      if(stNow0 === 'بررسی داخلی') holder = isRev;
      else if(stNow0 === 'بررسی پیمانکار') holder = !!myPt && pt.split(/[،,]/).some(v => nameKey(v.trim()) === nameKey(myPt));
      else if(stNow0 === 'بررسی کارفرما') holder = side === 'emp' || side === 'cons' || side === 'own';
    }catch(e){} }
    if(scK && (full || holder)) return dkAct3Html(x, i, kind, row, full, isRev, meNow);
    /* فعالیت و بند صورتجلسه هم همان نوار فشرده (کاربر عادی فقط «انجام دادم») */
    if((kind === 'task' || kind === 'minute') && row) return dkTaskBarHtml(x, i, kind, row, full);
    if(!full) return '';

    /* تغییر وضعیت جمع است: یک ردیف با وضعیت فعلی؛ با لمس باز می‌شود */
    const wrapEdit = (inner, sum) => inner ? '<div class="dk-edit dk-edit2">'
      + '<button type="button" class="dk-ehead" data-dk-eopen="1">'
      +   '<span class="dk-eic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></span>'
      +   '<span class="dk-etx">تغییر وضعیت</span>'
      +   (sum ? '<span class="dk-esum">' + sum + '</span>' : '')
      +   '<span class="dk-ear">▾</span></button>'
      + '<div class="dk-ebody" hidden>' + inner + '</div></div>' : '';
    const sumOf = arr => arr.filter(Boolean).map(t => '<i>' + esc(t) + '</i>').join('');

    if(kind === 'task'){
      const st = row ? taskStatus(row) : {cls:''};
      rows.push(dkGroup('وضعیت کار', [
        dkBtn('انجام شد',   'data-dk-task="done" data-dk-i="' + i + '"',  'done',  st.cls === 'done'),
        dkBtn('در حال اجرا','data-dk-task="doing" data-dk-i="' + i + '"', 'info',  st.cls === 'doing'),
        dkBtn('انجام نشده', 'data-dk-task="todo" data-dk-i="' + i + '"',  'bad',   st.cls === 'todo')
      ], st.txt || ''));
      if(row && typeof needsApproval === 'function' && needsApproval(row))
        rows.push(dkGroup('تأیید', [dkBtn('تأیید می‌کنم', 'data-dk-appr="' + i + '"', 'done', false)]));
      return wrapEdit(rows.join(''), sumOf([st.label]));
    }

    if(kind === 'minute'){
      const done = row && (mnDone(row));
      return wrapEdit(dkGroup('بند صورتجلسه', [
        dkBtn('انجام شد', 'data-dk-band="' + i + '" data-v="true"', 'done', !!done),
        dkBtn('انجام نشده', 'data-dk-band="' + i + '" data-v="false"', 'bad', !done)
      ], done ? 'انجام شد' : 'انجام نشده'), sumOf([done ? 'انجام شد' : 'انجام نشده']));
    }

    if(kind === 'letter'){
      const ntNow = row ? String(admNotify(kind, row) || '') : '';
      return wrapEdit(dkGroup('ابلاغ', DK_NOTIFY.map(v =>
        dkBtn(notifyLabel(v), 'data-dk-notify="' + i + '" data-v="' + esc(v) + '"',
          v === 'برون‌سازمانی' ? 'done' : (v === 'Hold' ? 'bad' : 'info'), ntNow === v)),
        notifyLabel(ntNow) || 'ثبت نشده'), sumOf([notifyLabel(ntNow)]));
    }
    return '';
  }

