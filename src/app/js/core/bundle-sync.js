  /* ====== bundle3: فقط بخش‌های تغییرکرده (bundle3.sql) ======
     نسخهٔ قبلیِ هر بخش و اثرانگشتش روی دستگاه (IndexedDB) می‌ماند؛ سرور بخشی را که
     اثرانگشتش عوض نشده نمی‌فرستد. اگر bundle3 هنوز ساخته نشده، مثل قبل bundle2. */
  let B3_OFF = false;
  const B3C = {h: null, j: null, loaded: false};
  function b3Idb(mode, val){
    return new Promise((res, rej) => {
      if(typeof indexedDB === 'undefined') return res(null);
      let rq; try{ rq = indexedDB.open('pm-cache', 1); }catch(e){ return res(null); }
      rq.onupgradeneeded = () => { try{ rq.result.createObjectStore('kv'); }catch(e){} };
      rq.onerror = () => res(null);
      const KEY = (function(){ try{ const p = localStorage.getItem('siteLogM.project.v1') || 'p1'; return (p === 'p1' ? 'b3' : 'b3@' + p) + (window.__realUser ? '#va' : ''); }catch(e){ return 'b3'; } })();
      rq.onsuccess = () => { try{ const db = rq.result, tx = db.transaction('kv', mode === 'put' ? 'readwrite' : 'readonly'), st = tx.objectStore('kv');
        const r2 = mode === 'put' ? st.put(val, KEY) : st.get(KEY);
        r2.onsuccess = () => { res(mode === 'put' ? true : r2.result || null); db.close(); };
        r2.onerror = () => { res(null); db.close(); }; }catch(e){ res(null); } };
    });
  }
  let b3SaveT = 0;
  async function b3Fetch(dateFa, prevFa, again){
    if(B3_OFF) return null;
    if(!B3C.loaded){ B3C.loaded = true; try{ const v = await b3Idb('get'); if(v && v.h && v.j){ B3C.h = v.h; B3C.j = v.j; } }catch(e){} }
    let r;
    try{ r = await supaFetch('rpc/bundle3', {method:'POST', prefer:'return=representation', body:{p_date: dateFa || '', p_prev: prevFa || '', p_have: B3C.h || {}}}); }
    catch(er){ if((er && er.status === 404) || /404|PGRST202|Could not find|bundle3/i.test(String(er && er.message))){ B3_OFF = true; return null; } throw er; }
    if(Array.isArray(r)) r = r[0];
    if(r && r.bundle3 && !r.__h) r = r.bundle3;
    if(!r || !r.__h){ B3_OFF = true; return null; }
    const H = r.__h, out = {}; let miss = false;
    Object.keys(H).forEach(k => { if(Object.prototype.hasOwnProperty.call(r, k)) out[k] = r[k]; else if(B3C.j && Object.prototype.hasOwnProperty.call(B3C.j, k)) out[k] = B3C.j[k]; else miss = true; });
    /* نسخهٔ دستگاه ناقص بود: یک بار کامل گرفته می‌شود */
    if(miss){ B3C.h = null; B3C.j = null; return again ? null : b3Fetch(dateFa, prevFa, true); }
    B3C.h = H; B3C.j = out;
    clearTimeout(b3SaveT); b3SaveT = setTimeout(() => { b3Idb('put', {h: H, j: out, at: Date.now()}).catch(() => {}); }, 1500);
    return Object.assign({}, out);
  }
  /* دادهٔ روز (day3): همان روش، با نسخهٔ قبلیِ هر روز در حافظه */
  let D3_OFF = false;
  const D3C = new Map();
  async function d3Fetch(dateFa, prevFa, again){
    if(D3_OFF) return null;
    const ck = (dateFa || '') + '|' + (prevFa || ''), c = D3C.get(ck);
    let r;
    try{ r = await supaFetch('rpc/day3', {method:'POST', prefer:'return=representation', body:{p_date: dateFa || '', p_prev: prevFa || '', p_have: (c && c.h) || {}}}); }
    catch(er){ if((er && er.status === 404) || /404|PGRST202|Could not find|day3/i.test(String(er && er.message))){ D3_OFF = true; return null; } throw er; }
    if(Array.isArray(r)) r = r[0];
    if(r && r.day3 && !r.__h) r = r.day3;
    if(!r || !r.__h){ D3_OFF = true; return null; }
    const out = {}; let miss = false;
    Object.keys(r.__h).forEach(k => { if(Object.prototype.hasOwnProperty.call(r, k)) out[k] = r[k]; else if(c && c.j && Object.prototype.hasOwnProperty.call(c.j, k)) out[k] = c.j[k]; else miss = true; });
    if(miss){ D3C.delete(ck); return again ? null : d3Fetch(dateFa, prevFa, true); }
    D3C.set(ck, {h: r.__h, j: out}); if(D3C.size > 12) D3C.delete(D3C.keys().next().value);
    return Object.assign({}, out);
  }
  /* سرعت: درخواست‌های هم‌زمان بخش سنگین را دوباره نمی‌گیرند؛ صبر می‌کنند تا همان یکی برسد و بعد فقط دادهٔ روز */
  async function supaBundle(dateFa, prevFa){
    const fresh = heavyCache.data && (Date.now() - heavyCache.t) < HEAVY_TTL;
    if(fresh) return supaBundle0(dateFa, prevFa);
    if(supaBundle.__hp){ try{ await supaBundle.__hp; }catch(e){} return supaBundle0(dateFa, prevFa); }
    const P = supaBundle0(dateFa, prevFa); supaBundle.__hp = P;
    try{ return await P; }finally{ if(supaBundle.__hp === P) supaBundle.__hp = null; }
  }
  async function supaBundle0(dateFa, prevFa, again){
    const fresh = heavyCache.data && (Date.now() - heavyCache.t) < HEAVY_TTL;

    // اگر بخش سنگین تازه است، فقط دادهٔ روز خوانده می‌شود
    if(fresh){
      const phP = photosStart([dateFa, prevFa]);
      let d = null;
      try{ d = await d3Fetch(dateFa, prevFa); }catch(e){ d = null; }
      if(!d) d = await supaFetch('rpc/day_only', {
        method:'POST', prefer:'return=representation',
        body:{p_date: dateFa || '', p_prev: prevFa || ''}
      });
      photosApply(d, await phP);
      /* اگر وسط همین دریافت، ثبت یا تازه‌سازی حافظهٔ سنگین را پاک کرده، بستهٔ بی‌اسناد ساخته نشود: از نو کامل خوانده می‌شود
         (پیش‌تر فهرست اسناد گاهی «دریافت اطلاعات انجام نشد» می‌ماند) */
      if(!heavyCache.data) return supaBundle0(dateFa, prevFa);
      const mapd = (t, arr) => (arr || []).filter(x => t !== 'tasks' || !window.coTaskSpaceOk || window.coTaskSpaceOk(x)).map(r => fromSupa(t, r));
      return Object.assign({}, heavyCache.data, {
        day: {rows: mapd('activities', d.rows), issues: mapd('issues', d.issues),
              machines: mapd('machines', d.machines)},
        prevRows: mapd('activities', d.prev_rows)
      });
    }

    const w0 = SUPA_W, phP = photosStart([dateFa, prevFa]);
    let j = null;
    try{ j = await b3Fetch(dateFa, prevFa); }catch(e){ j = null; }
    if(!j) j = await supaFetch('rpc/bundle2', {
      method:'POST', prefer:'return=representation',
      body:{p_date: dateFa || '', p_prev: prevFa || ''}
    });
    photosApply(j, await phP);
    /* bundle3 جهت نامه‌ها و طبقهٔ فعالیت‌ها را خودش دارد */
    if(Array.isArray(j.letters_dir) && Array.isArray(j.letters)){ const m = new Map(j.letters_dir.map(x => [String(x.id), x.direction])); LTR_DIR_COL = true;
      j.letters.forEach(x => { if(x && !('direction' in x) && m.has(String(x.id))) x.direction = m.get(String(x.id)); }); }
    if(Array.isArray(j.tasks_floor) && Array.isArray(j.tasks)){ const m = new Map(j.tasks_floor.map(x => [String(x.id), x.floor]));
      j.tasks.forEach(x => { if(x && !Object.prototype.hasOwnProperty.call(x, 'floor')) x.floor = m.has(String(x.id)) ? m.get(String(x.id)) : null; }); }
    /* جهت نامه (ارسالی/دریافتی): اگر bundle2 این ستون را برنگرداند، جدا خوانده می‌شود */
    if(LTR_DIR_COL !== false && Array.isArray(j.letters) && j.letters.length && !j.letters.some(x => x && 'direction' in x)){
      try{
        const a = await supaFetch('letters?select=id,direction&direction=not.is.null&limit=5000', {prefer:'return=representation'}) || [];
        const m = new Map(a.map(x => [String(x.id), x.direction])); LTR_DIR_COL = true;
        j.letters.forEach(x => { if(x && m.has(String(x.id))) x.direction = m.get(String(x.id)); });
      }catch(e){ LTR_DIR_COL = false; }
    }
    const map = (t, arr) => (arr || []).filter(x => t !== 'tasks' || !window.coTaskSpaceOk || window.coTaskSpaceOk(x)).map(r => fromSupa(t, r));
    /* وسط این دریافت چیزی ذخیره شد یا هنوز در راه است: این بسته آن را ندارد؛ بعد از رسیدنش از نو خوانده می‌شود (حداکثر سه بار) */
    if((SUPA_W !== w0 || SUPA_P) && (again || 0) < 3){ for(let i = 0; i < 40 && SUPA_P; i++) await new Promise(r => setTimeout(r, 50)); return supaBundle0(dateFa, prevFa, (again || 0) + 1); }
    const lists = {};
    (j.lists || []).forEach(x => {
      if(!lists[x.kind]) lists[x.kind] = [];
      lists[x.kind].push(x.value);
    });
    try{
      try{ rulesFrom(lists); }catch(e2){}
      lists.__acc = 1; permLoad(lists);
      try{ pjLoad(lists); }catch(e2){}
      try{ const ld = (lists[LAY_KIND] || [])[0]; if(ld){ localStorage.setItem('siteLogM.layDef', ld); } else localStorage.removeItem('siteLogM.layDef'); layoutApply(); }catch(e2){}
      /* نسخهٔ محلی دسترسی‌ها برای شروع بعدی: صفحه بی‌انتظار باز می‌شود */
      try{ localStorage.setItem(PERM_CACHE_KEY, JSON.stringify({p: lists[PERM_KIND] || [], r: lists[PERM_ROLE_KIND] || [], u: lists[PERM_USER_KIND] || [], ar: lists[ACC_K_ROLE] || [], ap: lists[ACC_K_POS] || [], au: lists[ACC_K_USR] || [], as: lists[ACC_K_SEC] || []})); }catch(e2){}
      try{ upCfgLoad(lists); }catch(e2){}
      try{ sphLoad(lists); }catch(e2){}
      try{ ptyAvaLoad(lists); }catch(e2){}
      try{ extLoad(lists); }catch(e2){}
      try{ window.sysRolesLoad(lists); }catch(e2){}
      try{ window.orgLoad(lists); }catch(e2){}
      try{ rvChainLoad(lists); }catch(e2){}
      try{ zmLoad(lists); }catch(e2){}
      try{ window.scdLoad(lists); }catch(e2){}
      try{ window.askLoad(lists); }catch(e2){}
      try{ window.ltrMetaLoad && window.ltrMetaLoad(lists); }catch(e2){}
      try{ window.ctBaseLoad && window.ctBaseLoad(lists); }catch(e2){}
      try{ window.chatGroupsLoad && window.chatGroupsLoad(lists); }catch(e2){}
      setTimeout(() => { try{ window.seedP1Run && window.seedP1Run(lists); }catch(e3){} }, 2500);
      try{ window.docLocLoad && window.docLocLoad(lists); }catch(e2){}
      /* گروه‌های کاری مشترک (سمت‌هایی که کارشان با هم ثبت می‌شود، مثل تاور) */
      try{ window.__wrkGrp = new Set(((lists && lists['گروه کاری مشترک']) || []).map(v => String(v).trim()).filter(Boolean)); window.__wrkKidOff = new Set(((lists && lists['شاگرد جدا']) || []).map(v => String(v).trim()).filter(Boolean)); window.wrkGrpChanged && window.wrkGrpChanged(); }catch(e2){}
      try{ window.sfLoad && window.sfLoad(lists); }catch(e2){}
      try{ window.mnAttLoad && window.mnAttLoad(lists); }catch(e2){}
      try{ window.dtLoad && window.dtLoad(lists); }catch(e2){}
      try{ window.ogLoad && window.ogLoad(lists); }catch(e2){}
      window.__listsSrv = true;
      try{ window.pjAfterLoad && window.pjAfterLoad(); }catch(e2){}
      try{ spLoad(lists); }catch(e2){}
      try{ tkCatLoad(lists); }catch(e2){}
      try{ vdLoad(lists); }catch(e2){}
      try{ arcFormsLoad(lists); }catch(e2){}
      try{ secLoad(lists); }catch(e2){}
      try{ rptCfgLoad(lists); }catch(e2){}
      try{ leaveFromLists(lists); }catch(e2){}
      try{ aliasLoad(lists); }catch(e2){}
      setTimeout(() => {
        try{ syncTabs(); }catch(e2){}
        try{ syncKindCaps(); }catch(e2){}
        try{ syncWriteCaps(); }catch(e2){}
      }, 0);
    }catch(e){}
    /* اسناد طراحی در bundle2 نیستند؛ جدا خوانده می‌شوند. اگر جدول هنوز
       ساخته نشده باشد، فهرست خالی می‌ماند و بقیهٔ برنامه کار می‌کند. */
    let designsRaw = Array.isArray(j.designs) ? j.designs : [];
    if(!designsOff && !Array.isArray(j.designs)){
      try{ designsRaw = await supaFetch('designs?select=*&order=created_at.desc', {prefer:'return=representation'}) || []; }
      catch(e){ designsOff = true; designsRaw = []; }
    }
    /* اسناد داخلی تیم‌ها (co_space) هرگز در اسناد پروژه نمی‌آیند، حتی برای مدیر؛ جایشان فضای تیم است */
    designsRaw = (designsRaw || []).filter(x => !(x && x.co_space));
    const heavy = {
      admin: {statements: map('statements', j.statements), contracts: map('contracts', j.contracts),
              minutes: map('minutes', j.minutes), letters: map('letters', j.letters),
              designs: map('designs', designsRaw)},
      tasks: await tasksWithFloor(j.tasks, map),
      nudges: map('nudges', j.nudges),
      lists,
      avatars: (j.people || []).reduce((a,p) => { if(p.avatar_url) a[p.name] = p.avatar_url; return a; }, {})
    };
    heavyCache = {t: Date.now(), data: heavy};

    return Object.assign({}, heavy, {
      day: {rows: map('activities', j.rows), issues: map('issues', j.issues), machines: map('machines', j.machines)},
      prevRows: map('activities', j.prev_rows)
    });
  }

  /* اگر تابع bundle2 ستون تازهٔ «طبقه» را برنگرداند، همان یک ستون جدا خوانده می‌شود */
  async function tasksWithFloor(raw, map){
    const arr = raw || [];
    if(arr.length && !arr.some(r => r && Object.prototype.hasOwnProperty.call(r, 'floor'))){
      try{
        if(await probeTaskFloorCol()){
          const fl = await supaFetch('tasks?select=id,floor&floor=not.is.null&limit=10000', {prefer:'return=representation'}) || [];
          const m = new Map(fl.map(x => [String(x.id), x.floor]));
          arr.forEach(r => { if(r && m.has(String(r.id))) r.floor = m.get(String(r.id)); });
        }
      }catch(e){}
    }
    return map('tasks', arr);
  }

  /* گزارش روزانه سه جدول دارد. اگر وسط کار قطع شود، بخش ثبت‌شده با شناسهٔ همان گزارش برداشته می‌شود تا ثبت دوباره
     ردیف تکراری نسازد؛ اگر همان لحظه نشد، شناسه می‌ماند و پیش از بررسی و ثبت بعدی پاک می‌شود. */
  const RPT_T = ['activities', 'issues', 'machines'], RPT_HALF = 'siteLogM.rptHalf.v1';
  const rptHalf = () => { try{ return JSON.parse(localStorage.getItem(RPT_HALF) || '[]') || []; }catch(e){ return []; } };
  function rptHalfSet(L){ try{ if(L.length) localStorage.setItem(RPT_HALF, JSON.stringify(L)); else localStorage.removeItem(RPT_HALF); }catch(e){} }
  async function rptUndo(id, tables){ for(const t of tables) await supaFetch(t + '?report_id=eq.' + encodeURIComponent(id), {method:'DELETE'}); }
  async function rptHalfClean(){ const pj = pjHdrId();
    for(const x of rptHalf().filter(x => x.pj === pj)){ await rptUndo(x.id, x.t); rptHalfSet(rptHalf().filter(y => y.id !== x.id)); } }
  async function rptInsert(id, sets){
    await rptHalfClean();
    const tried = [];
    try{ for(const t of RPT_T) if(sets[t].length){ tried.push(t); await supaFetch(t, {method:'POST', body: sets[t]}); } }
    catch(e){ rptHalfSet(rptHalf().concat({id, pj: pjHdrId(), t: tried})); await rptHalfClean().catch(() => {}); throw e; }
  }

  // ثبت گزارش یا موارد اداری در Supabase
  async function supaPost(payload){
    try{
      // عکس پروفایل
      if(payload.action === 'avatar'){
        await supaFetch('people?on_conflict=name', {
          method:'POST',
          headers:{'Prefer':'resolution=merge-duplicates'},
          body:[{name: payload.name, avatar_url: payload.image, role: (typeof roleOf === 'function' ? roleOf(payload.name) : null)}]
        });
        return {state:'confirmed'};
      }
      const reportId = (crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now());
      const base = {report_id: reportId, date_fa: payload.date, project: payload.project, engineer: payload.engineer};

      if(payload.type === 'admin'){
        const jobs = []; await colsReady(...['statements', 'contracts', 'minutes', 'designs'].filter(t => (payload[t] || []).length));
        (payload.statements || []).forEach(x => jobs.push(['statements', Object.assign({
          date_fa: payload.date, project: payload.project, engineer: payload.engineer,
          contract_name:x.contractName, party:x.party, contract_no:x.contractNo, number:x.number,
          amount: x.amount ? Number(toEn(String(x.amount)).replace(/[^\d.]/g,'')) : null,
          paid: x.paid ? Number(toEn(String(x.paid)).replace(/[^\d.]/g,'')) : null,
          sent_date:x.sentDate, due_date:x.dueDate || null, notify:x.notify, review:x.review, owner:x.owner, link:x.link, note:x.note
        }, (x.stType && STMT_TYPE_COL === true) ? {st_type: x.stType} : {}, (x.revision && STMT_REV_COL === true) ? {revision: String(x.revision)} : {}, x.__stage ? toSupa('statements', Object.assign({}, x.__stage)) : {})]));
        (payload.contracts || []).forEach(x => jobs.push(['contracts', Object.assign({
          date_fa: payload.date, project: payload.project, engineer: payload.engineer,
          title:x.title, number:x.number, party:x.party, subject:x.subject,
          amount: x.amount ? Number(toEn(String(x.amount)).replace(/[^\d.]/g,'')) : null,
          paid: x.paid ? Number(toEn(String(x.paid)).replace(/[^\d.]/g,'')) : null,
          start_date:x.startDate, sent_date:x.sentDate, due_date:x.dueDate || null, notify:x.notify, review:x.review,
          owner:x.owner, link:x.link
        }, x.addendum ? {addendum_no: String(x.addendum)} : {}, (x.endDate && CTR_END_COL === true) ? {end_date: String(x.endDate)} : {}, x.__stage ? toSupa('contracts', Object.assign({}, x.__stage)) : {})]));
        (payload.minutes || []).forEach(m => {
          const mid = (crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now());
          (m.items || []).forEach((it, k) => jobs.push(['minutes', Object.assign({
            meeting_id: mid, date_fa: payload.date, project: payload.project, engineer: payload.engineer,
            subject: m.subject, meet_date: m.meetDate, owner: it.owner || m.owner,
            category: m.category || 'اداری',
            action_date: it.actionDate || m.actionDate, idx: k + 1, text: it.text, link: m.link
          }, (MINUTE_FOL_COL === true && (it.follower || m.follower)) ? {follower: it.follower || m.follower} : {})]));
        });
        (payload.letters || []).forEach(x => jobs.push(['letters', {
          date_fa: payload.date, project: payload.project, engineer: payload.engineer,
          subject:x.subject, number:x.number, party:x.party, sent_date:x.sentDate,
          due_date:x.dueDate || null, notify:x.notify, owner:x.owner, link:x.link,
          ...(x.direction === 'دریافتی' ? {direction: x.direction} : {})
        }]));
        (payload.designs || []).forEach(x => jobs.push(['designs', Object.assign({
          date_fa: payload.date, project: payload.project, engineer: payload.engineer,
          title:x.title, number:x.number, discipline:x.discipline, revision:x.revision, party:x.party,
          sent_date:x.sentDate, status:x.status, notify:x.notify,
          due_date:x.dueDate || null, owner:x.owner, link:x.link, note:x.note
        }, DESIGN_COL === true ? {doc_type: x.docType || null, origin: x.origin || null, floor: x.floor || null, zone: x.zone || null,
          revs: dsInitRevs(x)} : {})]));

        const byTable = {};
        jobs.forEach(([t, row]) => { (byTable[t] = byTable[t] || []).push(row); });
        /* شناسهٔ ردیف‌های تازه برگردانده می‌شود تا بعد از ثبت، همان مورد باز شود */
        const T2K = {statements:'statement', contracts:'contract', minutes:'minute', letters:'letter', designs:'design'};
        const created = [];
        try{
          for(const t of Object.keys(byTable)){
            const made = await supaFetch(t, {method:'POST', body: byTable[t], prefer:'return=representation'});
            (Array.isArray(made) ? made : []).forEach(x => { if(x && x.id != null) created.push({kind: T2K[t], id: String(x.id), t}); });
          }
        }catch(e){   /* چند نوع با هم: اگر یکی ثبت نشد، قبلی‌ها هم برداشته می‌شوند تا تکرار ثبت، نسخهٔ دوم نسازد */
          for(const x of created) await supaFetch(x.t + '?id=eq.' + encodeURIComponent(x.id), {method:'DELETE'}).catch(() => {});
          throw e; }
        await supaLearn(payload.listPairs);
        return {state:'confirmed', created};
      }

      const anyPh = (payload.contractors || []).some(c => c.photos) || (payload.issues || []).some(i => i.photos);
      const phOk = anyPh ? await photoColOk() : false;
      if(anyPh && !phOk) throw new Error('برای ثبت عکس در گزارش، مدیر سامانه باید فایل report_photos.sql را یک بار در Supabase اجرا کند. فعلاً عکس‌ها را بردارید و ثبت کنید.');
      const acts = (payload.contractors || []).map(c => Object.assign({}, base, {
        contractor:c.name, skill:c.skill, ostad:Number(c.ostad) || 0, shagerd:Number(c.shagerd) || 0,
        zone:c.zone, subzone:c.subzone, activity:c.activity
      }, phOk ? {photos: c.photos || null} : {}));
      const iss = (payload.issues || []).map(i => Object.assign({}, base, {
        text:i.text, zone:i.zone, party:i.who
      }, phOk ? {photos: i.photos || null} : {}));
      const mac = (payload.machines || []).map(m => Object.assign({}, base, {
        name:m.name, zone:m.zone, subzone:m.sub
      }));
      await rptInsert(reportId, {activities: acts, issues: iss, machines: mac});

      const pairs = [];
      (payload.contractors || []).forEach(c => {
        if(c.name) pairs.push(['پیمانکار', c.name]);
        if(c.skill) pairs.push(['تخصص', c.skill]);
        if(c.zone) pairs.push(['محل کارکرد', c.zone]);
        if(c.subzone) pairs.push(['محل جزء', c.subzone]);
      });
      (payload.machineNames || []).forEach(n => pairs.push(['ماشین‌آلات', n]));
      (payload.issueParties || []).forEach(n => pairs.push(['پیمانکار', n]));
      await supaLearn(pairs);
      return {state:'confirmed'};
    }catch(err){
      return {state:'failed', detail: friendlyErr(err), error: String(err && err.message || err || '')};
    }
  }

  async function supaLearn(pairs){
    if(!pairs || !pairs.length) return;
    const rows = pairs.filter(p => p && p[0] && p[1]).map(p => ({kind:p[0], value:String(p[1]).trim()}));
    if(!rows.length) return;
    try{
      await listsPut(rows, 'ignore');
    }catch(e){}
  }

  // ویرایش، حذف، فعالیت و تلنگر در Supabase
