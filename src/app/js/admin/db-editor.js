  /* ====== ویرایشگر پایگاه داده (فقط ادمین) ======
     جدول‌ها را مستقیم از Supabase می‌خواند و ویرایش می‌کند:
     - فهرست جدول‌ها با تعداد ردیف، جست‌وجو، فیلتر، مرتب‌سازی و صفحه‌بندی
     - ویرایش درجا (کلیک دوم یا Enter)، ردیف تازه، حذف گروهی
     - هیچ تغییری فوراً ثبت نمی‌شود: همه در «تغییرات ثبت‌نشده» جمع
       می‌شوند و پیش از ثبت، فهرست دقیقِ «قبل ← بعد» نشان داده می‌شود
     - تاریخچهٔ همین نشست با امکان بازگردانی هر تغییر
     ستون‌های رمز و کلید مخفی نمایش و ویرایش نمی‌شوند. */
  const DBX_TABLES = [
    ['گزارش کارگاه', [['activities','گزارش فعالیت‌ها'],['issues','موانع و مشکلات'],['machines','ماشین‌آلات'],['material_move','جابه‌جایی مصالح']]],
    ['دفتر فنی', [['statements','صورت وضعیت‌ها'],['contracts','قراردادها'],['minutes','صورتجلسه‌ها'],['letters','نامه‌ها'],['designs','اسناد طراحی']]],
    ['فعالیت و پیام', [['tasks','لیست فعالیت‌ها'],['nudges','تلنگرها و نظرات'],['feed_reads','خوانده‌شده‌ها']]],
    ['نیروی کارگری', [['workers','کارگران'],['worker_daily','حضور روزانه'],['worker_ot','اضافه‌کاری'],['worker_changes','تغییرات کارگران']]],
    ['پایه', [['people','کاربران'],['lists','فهرست‌های پایه (همه)'],['audit_log','گزارش کار کاربران']]]
  ];
  /* بخش‌های تازه (انبار، کیفیت، RFI، خرید، …) داده‌شان را در lists با «kind» جدا نگه می‌دارند؛
     هر kind این‌جا یک جدول مجازی «lists:<kind>» است — خواندن/نوشتن همان lists با فیلتر kind */
  async function dbxKinds(){
    if(dbx.kindsAt && Date.now() - dbx.kindsAt < 300000) return;
    try{
      const C = new Map();
      for(let o = 0; o < 200000; o += 1000){ const a = await supaFetch('lists?select=kind&order=id.asc&limit=1000&offset=' + o, {prefer:'return=representation'}) || []; a.forEach(r => { const k = String(r.kind || ''); if(k) C.set(k, (C.get(k) || 0) + 1); }); if(a.length < 1000) break; }
      const L = Array.from(C.entries()).sort((a, b) => a[0].localeCompare(b[0], 'fa')).map(([k, n]) => { DBX_NAME['lists:' + k] = k; dbx.counts['lists:' + k] = n; return ['lists:' + k, k]; });
      const i = DBX_TABLES.findIndex(g => g[0] === 'بخش‌ها و فهرست‌ها'); if(i !== -1) DBX_TABLES.splice(i, 1);
      if(L.length) DBX_TABLES.push(['بخش‌ها و فهرست‌ها', L]);
      dbx.kindsAt = Date.now(); dbxPaint('side');
    }catch(e){}
  }
  const DBX_NAME = {};
  DBX_TABLES.forEach(g => g[1].forEach(([t, lb]) => { DBX_NAME[t] = lb; }));
  const DBX_SECRET = /(hash|pass|pwd|secret|token|salt)/i;
  const DBX_AUTO = /^(id|created_at|updated_at)$/;
  const DBX_RV = {
    reviewers:'بررسی‌کنندگان', reviewers_done:'بررسی‌کرده‌ها', internal_sent_date:'ارسال به گردش داخلی',
    internal_ok_date:'تأیید داخلی', party_sent_date:'ارسال به پیمانکار', party_ok_date:'تأیید پیمانکار',
    client_sent_date:'ارسال به کارفرما', client_ok_date:'تأیید کارفرما', internal_days:'روز گردش داخلی',
    party_days:'روز گردش پیمانکار', client_days:'روز گردش کارفرما', review_days:'کل روز رسیدگی',
    stage_log:'تاریخچهٔ مراحل', id:'شناسه', created_at:'زمان ثبت', updated_at:'آخرین تغییر',
    name:'نام', role:'نقش', level:'نوع دسترسی', active:'فعال', must_change:'تغییر رمز لازم', pass_hash:'رمز (هش‌شده)',
    code:'کد', pno:'شمارهٔ پرسنلی', pay:'دریافتی روزانه', kind:'نوع', value:'مقدار', sort:'ترتیب', date_fa:'تاریخ',
    worker_code:'کد کارگر', worker_name:'نام کارگر', worker_role:'سمت', state:'وضعیت', t_in:'ورود', t_out:'خروج',
    t_start:'شروع', t_end:'پایان', note:'توضیحات', project:'پروژه', engineer:'مهندس', user_name:'کاربر', read_at:'زمان خواندن'
  };
  function dbxLabel(t, c){
    const m = (typeof SUPA_MAP !== 'undefined' && SUPA_MAP[t]) || {};
    for(const fa in m) if(m[fa] === c && !/^[a-zA-Z]/.test(fa)) return fa;
    return DBX_RV[c] || '';
  }
  const DBX_I = {
    db:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v6.5c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V5.5"/><path d="M4.5 12v6.5c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V12"/></svg>',
    table:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M3.5 14.5h17M10 9.5v10"/></svg>',
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    reload:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
    cols:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9.5 4.5v15M14.5 4.5v15"/></svg>',
    filter:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16l-6.2 7.4V19l-3.6-1.8v-4.8z"/></svg>',
    csv:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/></svg>',
    hist:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 4.5V9H8"/><path d="M12 8v4.5l3 2"/></svg>',
    trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
    open:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-8 8"/><path d="M18 14v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V7.5A1.5 1.5 0 0 1 5.5 6H10"/></svg>',
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/></svg>',
    undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
    check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8.5" y="8.5" width="11" height="11" rx="2.2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></svg>'
  };
  const DBX_KIND_T = {text:'متن', num:'عدد', bool:'بله/خیر', json:'JSON', time:'زمان', uuid:'شناسه'};

  const dbx = {
    t:'', schema:null, cols:[], kinds:{}, pk:'', rows:[], total:0, page:0, size:50,
    q:'', sort:null, filters:[], edits:new Map(), adds:[], dels:new Set(), sel:new Set(),
    hide:{}, hist:[], counts:{}, missing:{}, busy:false, err:'', dense:false,
    active:null, editing:null, drawer:null, side:'', tq:'', seq:0
  };
  try{ dbx.hide = JSON.parse(localStorage.getItem('dbxHide') || '{}') || {}; }catch(e){}
  try{ dbx.dense = localStorage.getItem('dbxDense') === '1'; }catch(e){}

  async function dbxReq(path, o){
    o = o || {};
    { const mm = /^lists:([^?]*)(?:\?(.*))?$/.exec(path);
      if(mm){ const k = mm[1]; path = 'lists?kind=eq.' + encodeURIComponent(k) + (mm[2] ? '&' + mm[2] : '');
        if(o.body && (o.method || 'GET') === 'POST'){ const add = x => Object.assign({}, x, {kind: k}); o = Object.assign({}, o, {body: Array.isArray(o.body) ? o.body.map(add) : add(o.body)}); } } }
    netBusy(1);
    try{
      const res = await fetch(SUPA_URL + '/rest/v1/' + path, {
        method: o.method || 'GET',
        headers: Object.assign({
          'apikey': SUPA_KEY, 'Authorization': 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json'
        }, (window.pmTok && window.pmTok()) ? {'x-pm-token': window.pmTok()} : {}, o.headers || {}),
        body: o.body !== undefined ? JSON.stringify(o.body) : undefined
      });
      const txt = await res.text();
      let data = null;
      try{ data = txt ? JSON.parse(txt) : null; }catch(e){ data = txt; }
      if(!res.ok){
        const m = (data && typeof data === 'object') ? [data.message, data.details, data.hint].filter(Boolean).join(' — ') : txt;
        const er = new Error('کد ' + res.status + (m ? ' — ' + String(m).slice(0, 300) : ''));
        er.status = res.status;
        throw er;
      }
      const cr = res.headers.get('content-range') || '';
      const mt = cr.match(/\/(\d+)$/);
      return {data, total: mt ? +mt[1] : null};
    }finally{ netBusy(-1); }
  }

  /* ساختار جدول‌ها از OpenAPI خود PostgREST؛ اگر در دسترس نبود از
     مقدارهای ردیف‌ها حدس زده می‌شود. */
  async function dbxSchema(){
    if(dbx.schema) return dbx.schema;
    try{
      const r = await dbxReq('', {headers:{'Accept':'application/openapi+json'}});
      dbx.schema = (r.data && r.data.definitions) || {};
    }catch(e){ dbx.schema = {}; }
    return dbx.schema;
  }
  function dbxKindOf(p){
    const f = String((p && (p.format || p.type)) || '').toLowerCase();
    if(f === 'boolean') return 'bool';
    if(/int|numeric|real|double|number|float|decimal/.test(f)) return 'num';
    if(/json/.test(f)) return 'json';
    if(/timestamp|date|time/.test(f)) return 'time';
    if(f === 'uuid') return 'uuid';
    return 'text';
  }
  function dbxSetCols(){
    const def = (dbx.schema || {})[String(dbx.t).indexOf('lists:') === 0 ? 'lists' : dbx.t];
    const kinds = {};
    let cols = [], pk = '';
    if(def && def.properties){
      cols = Object.keys(def.properties);
      cols.forEach(c => {
        const p = def.properties[c];
        kinds[c] = dbxKindOf(p);
        if(!pk && /<pk\/>/.test(String(p.description || ''))) pk = c;
      });
    }else{
      const seen = new Set();
      dbx.rows.forEach(r => Object.keys(r).forEach(c => { if(!seen.has(c)){ seen.add(c); cols.push(c); } }));
      cols.forEach(c => {
        const v = (dbx.rows.find(r => r[c] != null) || {})[c];
        kinds[c] = typeof v === 'boolean' ? 'bool' : typeof v === 'number' ? 'num'
          : (v && typeof v === 'object') ? 'json'
          : (/^\d{4}-\d\d-\d\dT/.test(String(v || '')) ? 'time'
          : (/^[0-9a-f]{8}-[0-9a-f]{4}-/.test(String(v || '')) ? 'uuid' : 'text'));
      });
    }
    if(!pk && cols.indexOf('id') !== -1) pk = 'id';
    /* شناسه اول، زمان ثبت آخر؛ بقیه به ترتیب خود جدول */
    cols.sort((a, b) => (a === pk ? -1 : b === pk ? 1 : 0) || ((a === 'created_at') - (b === 'created_at')));
    dbx.cols = cols; dbx.kinds = kinds; dbx.pk = pk;
  }
  const dbxQv = v => '"' + String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  /* ستون‌های رمز روی سرور بسته‌اند؛ select=* روی آن جدول خطای دسترسی می‌دهد */
  const dbxSel = () => {
    const c = (dbx.cols || []).filter(x => !DBX_SECRET.test(x) && !/^(fail_count|locked_until)$/.test(x));
    if(c.length) return 'select=' + c.map(encodeURIComponent).join(',');
    return dbx.t === 'people' ? 'select=name,role,level,avatar_url,must_change,active' : 'select=*';
  };
  function dbxQuery(withPage){
    const p = [dbxSel()];
    if(dbx.sort) p.push('order=' + encodeURIComponent(dbx.sort.c) + '.' + dbx.sort.d + '.nullslast');
    else if(dbx.cols.indexOf('created_at') !== -1) p.push('order=created_at.desc.nullslast');
    const q = String(dbx.q || '').trim();
    if(q){
      const ors = [];
      dbx.cols.forEach(c => {
        if(DBX_SECRET.test(c)) return;
        const k = dbx.kinds[c];
        if(k === 'text') ors.push(c + '.ilike.' + dbxQv('*' + q + '*'));
        else if(k === 'num' && /^-?\d+(\.\d+)?$/.test(toEn(q))) ors.push(c + '.eq.' + toEn(q));
        else if(k === 'uuid' && /^[0-9a-f-]{36}$/i.test(q)) ors.push(c + '.eq.' + q);
      });
      if(ors.length) p.push('or=' + encodeURIComponent('(' + ors.join(',') + ')'));
    }
    dbx.filters.forEach(f => {
      const v = toEn(f.v);
      const val = f.op === 'ilike' ? 'ilike.' + '*' + v + '*'
        : f.op === 'null' ? 'is.null' : f.op === 'nnull' ? 'not.is.null' : f.op + '.' + v;
      p.push(encodeURIComponent(f.c) + '=' + encodeURIComponent(val));
    });
    if(withPage) p.push('limit=' + dbx.size, 'offset=' + (dbx.page * dbx.size));
    return p.join('&');
  }

  async function dbxLoad(){
    if(!dbx.t) return;
    const my = ++dbx.seq;
    dbx.busy = true; dbxPaint('main');
    try{
      await dbxSchema();
      if(!dbx.cols.length) dbxSetCols();
      const r = await dbxReq(dbx.t + '?' + dbxQuery(true), {headers:{'Prefer':'count=exact'}});
      if(my !== dbx.seq) return;
      dbx.rows = Array.isArray(r.data) ? r.data : [];
      dbx.total = r.total != null ? r.total : dbx.rows.length;
      if(!dbx.q && !dbx.filters.length) dbx.counts[dbx.t] = dbx.total;
      const before = dbx.cols.length;
      dbxSetCols();
      if(!before && !dbx.cols.length) dbx.cols = [];
      dbx.err = '';
    }catch(e){
      if(my !== dbx.seq) return;
      dbx.rows = []; dbx.total = 0; dbx.err = e.message || String(e);
    }
    dbx.busy = false;
    dbxPaint();
  }
  async function dbxCounts(){
    const all = [];
    DBX_TABLES.forEach(g => g[1].forEach(([t]) => { if(t.indexOf('lists:') !== 0) all.push(t); }));
    dbxKinds();
    await Promise.all(all.map(async t => {
      try{
        const r = await dbxReq(t + '?select=' + (t === 'people' ? 'name' : '*') + '&limit=1', {headers:{'Prefer':'count=exact'}});
        dbx.counts[t] = r.total != null ? r.total : (Array.isArray(r.data) ? r.data.length : 0);
      }catch(e){ if(e.status === 404) dbx.missing[t] = true; }
    }));
    dbxPaint('side');
  }

  /* ---------- مقدار، نمایش و تبدیل ---------- */
  const dbxKey = r => String(r[dbx.pk]);
  function dbxVal(row, c){
    const e = dbx.edits.get(dbxKey(row));
    return (e && Object.prototype.hasOwnProperty.call(e, c)) ? e[c] : row[c];
  }
  const dbxSame = (a, b) => JSON.stringify(a == null ? null : a) === JSON.stringify(b == null ? null : b);
  function dbxShow(c, v, full){
    if(DBX_SECRET.test(c)) return '<span class="dbx-sec">' + DBX_I.lock + 'مخفی</span>';
    if(v === null || v === undefined) return '<span class="dbx-null">NULL</span>';
    if(typeof v === 'boolean') return '<span class="dbx-bool' + (v ? ' on' : '') + '">' + (v ? 'بله' : 'خیر') + '</span>';
    if(typeof v === 'object'){
      const j = JSON.stringify(v);
      return '<span class="dbx-json">' + esc(full ? j : (j.length > 70 ? j.slice(0, 70) + '…' : j)) + '</span>';
    }
    const s = String(v);
    if(s === '') return '<span class="dbx-empty">خالی</span>';
    if(/^https?:\/\/\S+$/.test(s)) return '<span class="dbx-url" title="' + esc(s) + '">' + esc(s.replace(/^https?:\/\//, '').slice(0, 38)) + '</span>';
    return esc(full || s.length <= 140 ? s : s.slice(0, 140) + '…');
  }
  function dbxToText(v){
    if(v === null || v === undefined) return '';
    if(typeof v === 'object') return JSON.stringify(v, null, 2);
    return String(v);
  }
  function dbxParse(c, raw){
    const k = dbx.kinds[c] || 'text';
    const t = String(raw == null ? '' : raw);
    if(k === 'num'){
      const n0 = toEn(t).trim().replace(/[,٬\s]/g, '');
      if(n0 === '') return {v:null};
      const n = Number(n0);
      return isNaN(n) ? {err:'عدد معتبر نیست'} : {v:n};
    }
    if(k === 'json'){
      if(!t.trim()) return {v:null};
      try{ return {v: JSON.parse(t)}; }catch(e){ return {err:'JSON معتبر نیست'}; }
    }
    if(k === 'bool') return {v: t === 'true' ? true : t === 'false' ? false : null};
    if((k === 'uuid' || k === 'time') && !t.trim()) return {v:null};
    return {v:t};
  }
  const dbxRO = c => DBX_SECRET.test(c) || c === dbx.pk || DBX_AUTO.test(c);
  /* در ردیف تازه، کلید را می‌شود دستی داد (برای جدول‌هایی که مقدار پیش‌فرض ندارند) */
  const dbxCanEdit = (key, c) => !DBX_SECRET.test(c) && (!dbxRO(c) || (key.indexOf('new:') === 0 && c === dbx.pk));
  function dbxStage(key, c, v){
    if(key.indexOf('new:') === 0){
      const a = dbx.adds.find(x => x.k === key);
      if(a){ if(v === null || v === '') delete a.v[c]; else a.v[c] = v; }
      return;
    }
    const row = dbx.rows.find(r => dbxKey(r) === key);
    if(!row) return;
    const e = Object.assign({}, dbx.edits.get(key) || {});
    if(dbxSame(row[c], v)) delete e[c]; else e[c] = v;
    if(Object.keys(e).length) dbx.edits.set(key, e); else dbx.edits.delete(key);
  }
  const dbxPending = () => {
    let n = 0; dbx.edits.forEach(e => { n += Object.keys(e).length; });
    return {ed: n, rows: dbx.edits.size, add: dbx.adds.length, del: dbx.dels.size};
  };

  /* ---------- رندر ---------- */
  function dbxSideHtml(){
    const tq = String(dbx.tq || '').trim();
    return '<div class="dbx-sfind">' + DBX_I.search + '<input type="text" data-dbx-tq placeholder="جست‌وجوی جدول…" value="' + esc(tq) + '" autocomplete="off"></div>'
      + DBX_TABLES.map(([g, list]) => {
          const items = list.filter(([t, lb]) => !tq || lb.indexOf(tq) !== -1 || t.indexOf(tq.toLowerCase()) !== -1);
          if(!items.length) return '';
          return '<div class="dbx-sg"><u>' + esc(g) + '</u>' + items.map(([t, lb]) =>
            '<button type="button" class="dbx-tb' + (dbx.t === t ? ' on' : '') + (dbx.missing[t] ? ' miss' : '') + '" data-dbx-t="' + t + '"'
            + (dbx.missing[t] ? ' title="این جدول در پایگاه داده ساخته نشده"' : '') + '>'
            + '<span class="dbx-ti">' + DBX_I.table + '</span>'
            + '<span class="dbx-tt"><b>' + esc(lb) + '</b><small>' + t + '</small></span>'
            + '<em>' + (dbx.missing[t] ? '—' : (dbx.counts[t] != null ? toFa(dbx.counts[t].toLocaleString('en-US')) : '…')) + '</em>'
            + '</button>').join('') + '</div>';
        }).join('');
  }
  function dbxHeadHtml(){
    if(!dbx.t) return '';
    
    return '<div class="dbx-h1">'
      +   '<span class="dbx-hic">' + DBX_I.table + '</span>'
      +   '<span class="dbx-ht"><b>' + esc(DBX_NAME[dbx.t] || dbx.t) + '</b>'
      +     '<small><code>' + esc(dbx.t) + '</code> · ' + toFa(dbx.cols.length) + ' ستون · '
      +     (dbx.pk ? 'کلید: <code>' + esc(dbx.pk) + '</code>' : '<span class="bad">بدون کلید — فقط خواندنی</span>') + '</small></span>'
      +   '<span class="dbx-acts">'
      +     '<button type="button" class="dbx-btn" data-dbx-act="reload" title="بارگذاری دوباره">' + DBX_I.reload + '<span>تازه‌سازی</span></button>'
      +     '<button type="button" class="dbx-btn" data-dbx-act="cols" title="نمایش ستون‌ها">' + DBX_I.cols + '<span>ستون‌ها</span></button>'
      +     '<button type="button" class="dbx-btn" data-dbx-act="csv" title="خروجی CSV از نتیجهٔ فعلی">' + DBX_I.csv + '<span>CSV</span></button>'
      +     '<button type="button" class="dbx-btn" data-dbx-act="hist" title="تاریخچهٔ تغییرات این نشست">' + DBX_I.hist + '<span>تاریخچه</span>'
      +       (dbx.hist.length ? '<i>' + toFa(dbx.hist.length) + '</i>' : '') + '</button>'
      +     (dbx.pk ? '<button type="button" class="dbx-btn pri" data-dbx-act="add">' + DBX_I.plus + '<span>ردیف تازه</span></button>' : '')
      +   '</span>'
      + '</div>'
      + '<div class="dbx-h2">'
      +   '<label class="dbx-q">' + DBX_I.search + '<input type="search" data-dbx-q placeholder="جست‌وجو در همهٔ ستون‌های متنی…" value="' + esc(dbx.q) + '" autocomplete="off"></label>'
      +   '<button type="button" class="dbx-btn" data-dbx-act="filter">' + DBX_I.filter + '<span>فیلتر</span></button>'
      +   dbx.filters.map((f, i) => '<span class="dbx-fchip">' + esc(dbxLabel(dbx.t, f.c) || f.c) + ' <b>' + esc(DBX_OPS_T[f.op] || f.op) + '</b>'
            + (f.op === 'null' || f.op === 'nnull' ? '' : ' «' + esc(f.v) + '»')
            + '<button type="button" data-dbx-frm="' + i + '" aria-label="حذف فیلتر">' + DBX_I.x + '</button></span>').join('')
      +   (dbx.sel.size ? '<span class="dbx-selbar">' + toFa(dbx.sel.size) + ' ردیف انتخاب شده'
            + '<button type="button" class="dbx-btn bad" data-dbx-act="delsel">' + DBX_I.trash + '<span>حذف</span></button>'
            + '<button type="button" class="dbx-btn" data-dbx-act="unsel">لغو انتخاب</button></span>' : '')
      +   '<label class="dbx-dense"><input type="checkbox" data-dbx-dense' + (dbx.dense ? ' checked' : '') + '>فشرده</label>'
      + '</div>';
  }
  const DBX_OPS = [['ilike','شامل'],['eq','برابر'],['neq','نابرابر'],['gt','بزرگ‌تر از'],['lt','کوچک‌تر از'],['null','خالی'],['nnull','پر']];
  const DBX_OPS_T = {}; DBX_OPS.forEach(([k, t]) => { DBX_OPS_T[k] = t; });

  function dbxGridHtml(){
    if(!dbx.t) return '<div class="dbx-hello">' + DBX_I.db + '<b>یک جدول را انتخاب کنید</b>'
      + '<p>تغییرات تا وقتی «ثبت» نزنید در پایگاه داده نوشته نمی‌شوند. پیش از ثبت، فهرست دقیق هر تغییر را می‌بینید و بعد از ثبت هم تا پایان همین نشست می‌توانید هر تغییر را برگردانید.</p></div>';
    if(dbx.err) return '<div class="dbx-err"><b>خواندن جدول ممکن نشد</b><p>' + esc(dbx.err) + '</p>'
      + '<button type="button" class="dbx-btn" data-dbx-act="reload">' + DBX_I.reload + '<span>تلاش دوباره</span></button></div>';
    const hid = new Set(dbx.hide[dbx.t] || []);
    const cols = dbx.cols.filter(c => !hid.has(c));
    if(!cols.length && !dbx.busy) return '<div class="dbx-hello"><b>این جدول ستونی برای نمایش ندارد</b><p>جدول خالی است و ساختارش در دسترس نیست.</p></div>';
    const act = dbx.active;
    const th = cols.map(c => {
      const lb = dbxLabel(dbx.t, c), k = dbx.kinds[c] || 'text';
      const s = dbx.sort && dbx.sort.c === c ? dbx.sort.d : '';
      return '<th data-dbx-sort="' + esc(c) + '" class="k-' + k + (s ? ' s-' + s : '') + (dbxRO(c) ? ' ro' : '') + '">'
        + '<span class="dbx-th"><b>' + esc(lb || c) + '</b><small>' + (lb ? esc(c) + ' · ' : '') + DBX_KIND_T[k] + (dbxRO(c) ? ' · ' + DBX_I.lock : '') + '</small></span>'
        + '<i class="dbx-sa">' + (s === 'asc' ? '▲' : s === 'desc' ? '▼' : '⇅') + '</i></th>';
    }).join('');
    const cell = (key, c, v, ed) => {
      const on = act && act.k === key && act.c === c;
      return '<td data-c="' + esc(c) + '" class="k-' + (dbx.kinds[c] || 'text') + (ed ? ' ed' : '') + (dbxRO(c) ? ' ro' : '') + (on ? ' act' : '') + '">'
        + '<div class="dbx-cv">' + dbxShow(c, v) + '</div></td>';
    };
    const adds = dbx.adds.map((a, i) => '<tr class="new" data-k="' + a.k + '">'
      + '<td class="ck"><button type="button" class="dbx-rmnew" data-dbx-rmnew="' + a.k + '" title="حذف ردیف تازه">' + DBX_I.x + '</button></td>'
      + '<td class="rn"><span class="dbx-new">تازه</span></td>'
      + cols.map(c => !dbxCanEdit(a.k, c) && !Object.prototype.hasOwnProperty.call(a.v, c)
          ? '<td data-c="' + esc(c) + '" class="ro auto"><div class="dbx-cv"><span class="dbx-null">خودکار</span></div></td>'
          : cell(a.k, c, Object.prototype.hasOwnProperty.call(a.v, c) ? a.v[c] : null, Object.prototype.hasOwnProperty.call(a.v, c))).join('')
      + '</tr>').join('');
    const start = dbx.page * dbx.size;
    const body = dbx.rows.map((r, i) => {
      const key = dbx.pk ? dbxKey(r) : 'r' + i;
      const e = dbx.edits.get(key) || {};
      return '<tr data-k="' + esc(key) + '" class="' + (dbx.dels.has(key) ? 'del ' : '') + (dbx.sel.has(key) ? 'sel ' : '') + (Object.keys(e).length ? 'edr' : '') + '">'
        + '<td class="ck">' + (dbx.pk ? '<input type="checkbox" data-dbx-ck="' + esc(key) + '"' + (dbx.sel.has(key) ? ' checked' : '') + ' aria-label="انتخاب ردیف">' : '') + '</td>'
        + '<td class="rn"><button type="button" data-dbx-row="' + esc(key) + '" title="باز کردن ردیف">' + toFa(start + i + 1) + DBX_I.open + '</button></td>'
        + cols.map(c => cell(key, c, Object.prototype.hasOwnProperty.call(e, c) ? e[c] : r[c], Object.prototype.hasOwnProperty.call(e, c))).join('')
        + '</tr>';
    }).join('');
    const empty = (!dbx.rows.length && !dbx.adds.length && !dbx.busy)
      ? '<div class="dbx-none">' + (dbx.q || dbx.filters.length ? 'ردیفی با این جست‌وجو یا فیلتر پیدا نشد.' : 'این جدول خالی است.') + '</div>' : '';
    return '<div class="dbx-gw' + (dbx.dense ? ' dense' : '') + (dbx.busy ? ' busy' : '') + '">' + '<button type="button" class="ft-btn" data-ftfull aria-label="نمای جدول کامل" title="نمای جدول کامل">' + FT_I + '</button><table class="dbx-grid"><thead><tr>'
      + '<th class="ck">' + (dbx.pk ? '<input type="checkbox" data-dbx-all aria-label="انتخاب همه"' + (dbx.rows.length && dbx.rows.every(r => dbx.sel.has(dbxKey(r))) ? ' checked' : '') + '>' : '') + '</th>'
      + '<th class="rn">#</th>' + th + '</tr></thead><tbody>' + adds + body + '</tbody></table>' + empty + '</div>';
  }
  function dbxFootHtml(){
    if(!dbx.t || dbx.err) return '';
    const from = dbx.total ? dbx.page * dbx.size + 1 : 0, to = Math.min(dbx.total, (dbx.page + 1) * dbx.size);
    const pages = Math.max(1, Math.ceil(dbx.total / dbx.size));
    return '<span class="dbx-range">' + toFa(from.toLocaleString('en-US')) + '–' + toFa(to.toLocaleString('en-US')) + ' از <b>' + toFa(dbx.total.toLocaleString('en-US')) + '</b> ردیف</span>'
      + '<span class="dbx-pg">'
      +   '<button type="button" class="dbx-btn" data-dbx-pg="first"' + (dbx.page ? '' : ' disabled') + ' aria-label="صفحهٔ اول">«</button>'
      +   '<button type="button" class="dbx-btn" data-dbx-pg="prev"' + (dbx.page ? '' : ' disabled') + '>قبلی</button>'
      +   '<span class="dbx-pn">صفحهٔ ' + toFa(dbx.page + 1) + ' از ' + toFa(pages) + '</span>'
      +   '<button type="button" class="dbx-btn" data-dbx-pg="next"' + (dbx.page + 1 < pages ? '' : ' disabled') + '>بعدی</button>'
      +   '<button type="button" class="dbx-btn" data-dbx-pg="last"' + (dbx.page + 1 < pages ? '' : ' disabled') + ' aria-label="صفحهٔ آخر">»</button>'
      + '</span>'
      + '<label class="dbx-size">در هر صفحه <select data-dbx-size>' + [25, 50, 100, 200].map(n =>
          '<option value="' + n + '"' + (n === dbx.size ? ' selected' : '') + '>' + toFa(n) + '</option>').join('') + '</select></label>';
  }
  function dbxBarHtml(){
    const p = dbxPending();
    if(!p.ed && !p.add && !p.del) return '';
    const bits = [];
    if(p.ed) bits.push(toFa(p.ed) + ' خانهٔ ویرایش‌شده در ' + toFa(p.rows) + ' ردیف');
    if(p.add) bits.push(toFa(p.add) + ' ردیف تازه');
    if(p.del) bits.push(toFa(p.del) + ' حذف');
    return '<div class="dbx-bar"><span class="dbx-pulse"></span><span class="dbx-bt"><b>تغییرات ثبت‌نشده</b><small>' + bits.join(' · ') + '</small></span>'
      + '<button type="button" class="dbx-btn" data-dbx-act="discard">' + DBX_I.undo + '<span>لغو همه</span></button>'
      + '<button type="button" class="dbx-btn pri" data-dbx-act="review">' + DBX_I.check + '<span>بازبینی و ثبت</span><kbd>Ctrl+S</kbd></button></div>';
  }

  function dbxPaint(part){
    const m = document.getElementById('dbxModal');
    if(!m) return;
    const q = s => m.querySelector(s);
    if(!part || part === 'side'){
      const sd = q('.dbx-side');
      if(sd){ const st = sd.scrollTop; sd.innerHTML = dbxSideHtml(); sd.scrollTop = st; }
      if(part === 'side') return;
    }
    const hd = q('.dbx-head');
    const ae = document.activeElement;
    const qFocus = ae && ae.matches && ae.matches('[data-dbx-q]') ? [ae.selectionStart, ae.selectionEnd] : null;
    if(hd) hd.innerHTML = dbxHeadHtml();
    if(qFocus){ const qi = q('[data-dbx-q]'); if(qi){ qi.focus(); try{ qi.setSelectionRange(qFocus[0], qFocus[1]); }catch(e){} } }
    const gw = q('.dbx-body');
    if(gw){
      const old = gw.querySelector('.dbx-gw');
      const sx = old ? old.scrollLeft : 0, sy = old ? old.scrollTop : 0;
      gw.innerHTML = dbxGridHtml();
      const nw = gw.querySelector('.dbx-gw');
      if(nw && part === 'main'){ nw.scrollLeft = sx; nw.scrollTop = sy; }
      else if(nw && part !== 'reset'){ nw.scrollLeft = sx; nw.scrollTop = sy; }
    }
    const ft = q('.dbx-foot'); if(ft) ft.innerHTML = dbxFootHtml();
    const bb = q('.dbx-barw'); if(bb) bb.innerHTML = dbxBarHtml();
    m.classList.toggle('has-t', !!dbx.t);
  }

  /* ---------- باز و بسته ---------- */
  function dbxOpen(t){
    if(!isAdminUser()){ showDialog('err', 'دسترسی ندارید', 'ویرایشگر پایگاه داده فقط برای ادمین سامانه است.'); return; }
    let m = document.getElementById('dbxModal');
    if(!m){
      m = document.createElement('div');
      m.id = 'dbxModal';
      m.className = 'dbx';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-label', 'ویرایشگر پایگاه داده');
      m.innerHTML = '<div class="dbx-top">'
        +   '<span class="dbx-logo">' + DBX_I.db + '</span>'
        +   '<span class="dbx-tt0"><b>ویرایشگر پایگاه داده</b><small>Supabase · فقط ادمین · تغییرات پیش از ثبت بازبینی می‌شوند</small></span>'
        +   '<button type="button" class="dbx-side-tg" data-dbx-act="side">' + DBX_I.table + '<span>جدول‌ها</span></button>'
        +   '<button type="button" class="dbx-x" data-dbx-act="close" aria-label="بستن">' + DBX_I.x + '</button>'
        + '</div>'
        + '<div class="dbx-main">'
        +   '<aside class="dbx-side"></aside>'
        +   '<section class="dbx-work"><div class="dbx-head"></div><div class="dbx-body"></div><div class="dbx-foot"></div><div class="dbx-barw"></div></section>'
        + '</div>'
        + '<div class="dbx-layer"></div>';
      document.body.appendChild(m);
      dbxBind(m);
    }
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    dbxPaint();
    dbxCounts();
    if(t && t !== dbx.t) dbxPick(t);
    else if(dbx.t) dbxLoad();
  }
  async function dbxClose(){
    const p = dbxPending();
    if((p.ed || p.add || p.del) && !(await dbxAsk('تغییرات ثبت‌نشده دارید', 'اگر ببندید، این تغییرات نگه داشته می‌شوند و دفعهٔ بعد که ویرایشگر را باز کنید سر جایشان هستند. در پایگاه داده چیزی ثبت نشده است.', 'بستن', false))) return;
    const m = document.getElementById('dbxModal');
    if(m) m.hidden = true;
    document.body.style.overflow = '';
  }
  async function dbxPick(t){
    if(t === dbx.t) return;
    const p = dbxPending();
    if((p.ed || p.add || p.del) && !(await dbxAsk('تغییرات این جدول ثبت نشده', 'با رفتن به جدول دیگر، تغییرات ثبت‌نشدهٔ «' + (DBX_NAME[dbx.t] || dbx.t) + '» دور ریخته می‌شوند.', 'دور بریز و برو', true))) return;
    Object.assign(dbx, {t, cols:[], kinds:{}, pk:'', rows:[], total:0, page:0, q:'', sort:null, filters:[],
      edits:new Map(), adds:[], dels:new Set(), sel:new Set(), active:null, editing:null, err:''});
    try{ localStorage.setItem('dbxLast', t); }catch(e){}
    const m = document.getElementById('dbxModal');
    if(m) m.classList.remove('side-open');
    dbxPaint('reset');
    dbxLoad();
  }

  /* پنجرهٔ تأیید درون ویرایشگر */
  function dbxAsk(title, text, ok, danger, extraHtml){
    return new Promise(res => {
      const ly = document.querySelector('#dbxModal .dbx-layer');
      if(!ly){ res(window.confirm(title)); return; }
      ly.innerHTML = '<div class="dbx-ask" role="alertdialog"><b>' + esc(title) + '</b>' + (text ? '<p>' + esc(text) + '</p>' : '')
        + (extraHtml || '')
        + '<div class="dbx-askf"><button type="button" class="dbx-btn" data-a="0">انصراف</button>'
        + '<button type="button" class="dbx-btn ' + (danger ? 'bad' : 'pri') + '" data-a="1">' + esc(ok) + '</button></div></div>';
      ly.classList.add('on');
      const done = v => { ly.classList.remove('on'); ly.innerHTML = ''; ly.onclick = null; res(v); };
      ly.onclick = e => {
        const b = e.target.closest('[data-a]');
        if(b) done(b.dataset.a === '1');
        else if(e.target === ly) done(false);
      };
      const f = ly.querySelector('[data-a="1"]'); if(f) f.focus();
    });
  }

  /* ---------- ویرایش درجا ---------- */
  function dbxEdit(td){
    const tr = td.closest('tr'), key = tr && tr.dataset.k, c = td.dataset.c;
    if(!key || !c || !dbx.pk) return;
    if(!dbxCanEdit(key, c) || dbx.dels.has(key)) return;
    const k = dbx.kinds[c] || 'text';
    const cur = key.indexOf('new:') === 0
      ? (dbx.adds.find(a => a.k === key) || {v:{}}).v[c]
      : dbxVal(dbx.rows.find(r => dbxKey(r) === key) || {}, c);
    if(k === 'bool'){
      dbxStage(key, c, cur === true ? false : cur === false ? null : true);
      dbx.active = {k:key, c};
      dbxPaint('main');
      return;
    }
    dbx.editing = {k:key, c};
    const long = k === 'json' || String(cur == null ? '' : cur).length > 40;
    td.classList.add('editing');
    td.innerHTML = '<div class="dbx-ed">'
      + (long || k === 'text'
          ? '<textarea class="dbx-in" rows="' + (long ? 4 : 1) + '" dir="auto">' + esc(dbxToText(cur)) + '</textarea>'
          : '<input class="dbx-in" type="text" inputmode="' + (k === 'num' ? 'decimal' : 'text') + '" dir="auto" value="' + esc(dbxToText(cur)) + '">')
      + '<span class="dbx-edh"><button type="button" data-dbx-null title="مقدار NULL">NULL</button><u>Enter ثبت · Esc انصراف' + (long ? ' · Shift+Enter خط تازه' : '') + '</u></span>'
      + '<em class="dbx-ede" hidden></em></div>';
    const inp = td.querySelector('.dbx-in');
    inp.focus();
    try{ inp.select(); }catch(e){}
  }
  function dbxCommit(td, move){
    const ed = dbx.editing;
    if(!ed) return true;
    const inp = td && td.querySelector('.dbx-in');
    if(!inp){ dbx.editing = null; return true; }
    const r = inp.dataset.null === '1' ? {v:null} : dbxParse(ed.c, inp.value);
    if(r.err){
      const em = td.querySelector('.dbx-ede');
      if(em){ em.hidden = false; em.textContent = r.err; }
      inp.focus();
      return false;
    }
    dbxStage(ed.k, ed.c, r.v);
    dbx.editing = null;
    if(move) dbxMove(move);
    dbxPaint('main');
    return true;
  }
  function dbxCancel(){
    dbx.editing = null;
    dbxPaint('main');
  }
  function dbxMove(dir){
    const a = dbx.active;
    if(!a) return;
    const hid = new Set(dbx.hide[dbx.t] || []);
    const cols = dbx.cols.filter(c => !hid.has(c));
    const keys = dbx.adds.map(x => x.k).concat(dbx.rows.map(dbxKey));
    let ci = cols.indexOf(a.c), ri = keys.indexOf(a.k);
    /* جدول راست‌به‌چپ است: «چپ» یعنی ستون بعدی */
    if(dir === 'next' || dir === 'ArrowLeft') ci = Math.min(cols.length - 1, ci + 1);
    if(dir === 'prev' || dir === 'ArrowRight') ci = Math.max(0, ci - 1);
    if(dir === 'ArrowDown' || dir === 'down') ri = Math.min(keys.length - 1, ri + 1);
    if(dir === 'ArrowUp') ri = Math.max(0, ri - 1);
    dbx.active = {k: keys[ri], c: cols[ci]};
  }
  function dbxScrollActive(){
    const td = document.querySelector('#dbxModal td.act');
    if(td) td.scrollIntoView({block:'nearest', inline:'nearest'});
  }

  /* ---------- پنجرهٔ ردیف ---------- */
  function dbxRowOpen(key){
    const row = dbx.rows.find(r => dbxKey(r) === key);
    if(!row) return;
    dbx.drawer = key;
    const ly = document.querySelector('#dbxModal .dbx-layer');
    const e = dbx.edits.get(key) || {};
    const fields = dbx.cols.map(c => {
      const k = dbx.kinds[c] || 'text', lb = dbxLabel(dbx.t, c), ro = dbxRO(c);
      const v = Object.prototype.hasOwnProperty.call(e, c) ? e[c] : row[c];
      let inp;
      if(DBX_SECRET.test(c)) inp = '<div class="dbx-fro">' + dbxShow(c, v) + '</div>';
      else if(ro) inp = '<div class="dbx-fro">' + dbxShow(c, v, true) + '</div>';
      else if(k === 'bool') inp = '<select data-f="' + esc(c) + '"><option value="true"' + (v === true ? ' selected' : '') + '>بله</option>'
        + '<option value="false"' + (v === false ? ' selected' : '') + '>خیر</option><option value=""' + (v == null ? ' selected' : '') + '>NULL</option></select>';
      else if(k === 'json' || String(v == null ? '' : v).length > 50)
        inp = '<textarea data-f="' + esc(c) + '" rows="' + (k === 'json' ? 6 : 3) + '" dir="auto">' + esc(dbxToText(v)) + '</textarea>';
      else inp = '<input type="text" data-f="' + esc(c) + '" dir="auto" value="' + esc(dbxToText(v)) + '"' + (k === 'num' ? ' inputmode="decimal"' : '') + '>';
      return '<label class="dbx-fl' + (Object.prototype.hasOwnProperty.call(e, c) ? ' ed' : '') + '"><span><b>' + esc(lb || c) + '</b><small>' + (lb ? esc(c) + ' · ' : '') + DBX_KIND_T[k] + (ro ? ' · فقط خواندنی' : '') + '</small></span>' + inp
        + (Object.prototype.hasOwnProperty.call(e, c) ? '<em class="dbx-was">پیش از تغییر: ' + dbxShow(c, row[c]) + '</em>' : '') + '</label>';
    }).join('');
    ly.innerHTML = '<div class="dbx-drawer" role="dialog" aria-label="ردیف">'
      + '<div class="dbx-dh"><b>ردیف <code>' + esc(key) + '</code></b>'
      +   '<span class="dbx-dt"><button type="button" class="on" data-dtab="form">فرم</button><button type="button" data-dtab="json">JSON</button></span>'
      +   '<button type="button" class="dbx-x" data-d="close" aria-label="بستن">' + DBX_I.x + '</button></div>'
      + '<div class="dbx-db"><div class="dbx-form" data-dpane="form">' + fields + '</div>'
      +   '<pre class="dbx-pre" data-dpane="json" hidden>' + esc(JSON.stringify(Object.assign({}, row, e), (k2, v2) => DBX_SECRET.test(k2) ? '••••' : v2, 2)) + '</pre></div>'
      + '<div class="dbx-df">'
      +   '<button type="button" class="dbx-btn bad" data-d="del">' + DBX_I.trash + '<span>' + (dbx.dels.has(key) ? 'برگرداندن از حذف' : 'حذف ردیف') + '</span></button>'
      +   '<button type="button" class="dbx-btn" data-d="dup">' + DBX_I.copy + '<span>تکثیر</span></button>'
      +   '<button type="button" class="dbx-btn" data-d="copy">' + DBX_I.copy + '<span>کپی JSON</span></button>'
      +   '<button type="button" class="dbx-btn pri" data-d="apply">' + DBX_I.check + '<span>افزودن به تغییرات</span></button>'
      + '</div></div>';
    ly.classList.add('on', 'drw');
    ly.onclick = ev => {
      if(ev.target === ly){ dbxRowClose(); return; }
      const tb = ev.target.closest('[data-dtab]');
      if(tb){
        ly.querySelectorAll('[data-dtab]').forEach(b => b.classList.toggle('on', b === tb));
        ly.querySelectorAll('[data-dpane]').forEach(p => { p.hidden = p.dataset.dpane !== tb.dataset.dtab; });
        return;
      }
      const b = ev.target.closest('[data-d]');
      if(!b) return;
      const d = b.dataset.d;
      if(d === 'close') dbxRowClose();
      else if(d === 'copy'){
        const txt = JSON.stringify(Object.assign({}, row, dbx.edits.get(key) || {}), (k2, v2) => DBX_SECRET.test(k2) ? undefined : v2, 2);
        try{ navigator.clipboard.writeText(txt); b.querySelector('span').textContent = 'کپی شد'; }catch(err){}
      }else if(d === 'del'){
        if(dbx.dels.has(key)) dbx.dels.delete(key); else dbx.dels.add(key);
        dbxRowClose(); dbxPaint('main');
      }else if(d === 'dup'){
        const v = {};
        dbx.cols.forEach(c => { if(!dbxRO(c)){ const x = dbxVal(row, c); if(x != null && x !== '') v[c] = x; } });
        dbx.adds.unshift({k:'new:' + Date.now().toString(36), v});
        dbxRowClose(); dbxPaint('main');
      }else if(d === 'apply'){
        let bad = false;
        ly.querySelectorAll('[data-f]').forEach(inp => {
          const c = inp.dataset.f;
          const raw = inp.tagName === 'SELECT' ? inp.value : inp.value;
          const r = (inp.tagName === 'SELECT' && raw === '') ? {v:null} : dbxParse(c, raw);
          const lab = inp.closest('.dbx-fl');
          const old = lab.querySelector('.dbx-fe'); if(old) old.remove();
          if(r.err){ bad = true; lab.insertAdjacentHTML('beforeend', '<em class="dbx-fe">' + esc(r.err) + '</em>'); return; }
          /* خانهٔ خالیِ متنی که پیش‌تر NULL بود، NULL می‌ماند */
          const was = dbxVal(row, c);
          if(r.v === '' && was == null) return;
          dbxStage(key, c, r.v);
        });
        if(bad) return;
        dbxRowClose(); dbxPaint('main');
      }
    };
    const f = ly.querySelector('[data-f]'); if(f) f.focus();
  }
  function dbxRowClose(){
    dbx.drawer = null;
    const ly = document.querySelector('#dbxModal .dbx-layer');
    if(ly){ ly.classList.remove('on', 'drw'); ly.innerHTML = ''; ly.onclick = null; }
  }

  /* ---------- ستون‌ها و فیلتر ---------- */
  function dbxPop(anchor, html, onClick){
    const ly = document.querySelector('#dbxModal .dbx-layer');
    ly.innerHTML = '<div class="dbx-pop">' + html + '</div>';
    ly.classList.add('on', 'pop');
    const pop = ly.querySelector('.dbx-pop');
    const r = anchor.getBoundingClientRect();
    const w = Math.min(320, window.innerWidth - 24);
    pop.style.width = w + 'px';
    pop.style.top = Math.min(window.innerHeight - 80, r.bottom + 6) + 'px';
    pop.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width - w)) + 'px';
    const close = () => { ly.classList.remove('on', 'pop'); ly.innerHTML = ''; ly.onclick = null; };
    ly.onclick = e => { if(e.target === ly){ close(); return; } onClick(e, close, pop); };
    return pop;
  }
  function dbxColsMenu(btn){
    const hid = new Set(dbx.hide[dbx.t] || []);
    dbxPop(btn, '<b class="dbx-poh">ستون‌های قابل نمایش</b><div class="dbx-cl">'
      + dbx.cols.map(c => '<label><input type="checkbox" data-col="' + esc(c) + '"' + (hid.has(c) ? '' : ' checked') + '>'
        + '<span>' + esc(dbxLabel(dbx.t, c) || c) + '</span><small>' + esc(c) + '</small></label>').join('')
      + '</div><div class="dbx-pof"><button type="button" class="dbx-btn" data-colall="1">نمایش همه</button></div>', (e, close, pop) => {
        const all = e.target.closest('[data-colall]');
        if(all){ dbx.hide[dbx.t] = []; pop.querySelectorAll('[data-col]').forEach(x => { x.checked = true; }); }
        const ck = e.target.closest('[data-col]');
        if(ck){
          const s = new Set(dbx.hide[dbx.t] || []);
          if(ck.checked) s.delete(ck.dataset.col); else s.add(ck.dataset.col);
          dbx.hide[dbx.t] = Array.from(s);
        }
        if(all || ck){
          try{ localStorage.setItem('dbxHide', JSON.stringify(dbx.hide)); }catch(err){}
          dbxPaint('main');
        }
      });
  }
  function dbxFilterMenu(btn){
    dbxPop(btn, '<b class="dbx-poh">فیلتر تازه</b>'
      + '<label class="dbx-pf"><span>ستون</span><select data-fc>' + dbx.cols.filter(c => !DBX_SECRET.test(c)).map(c =>
          '<option value="' + esc(c) + '">' + esc(dbxLabel(dbx.t, c) || c) + ' — ' + esc(c) + '</option>').join('') + '</select></label>'
      + '<label class="dbx-pf"><span>شرط</span><select data-fo>' + DBX_OPS.map(([k, t]) => '<option value="' + k + '">' + t + '</option>').join('') + '</select></label>'
      + '<label class="dbx-pf"><span>مقدار</span><input type="text" data-fv dir="auto" placeholder="مثلاً ۱۴۰۵/۰۷"></label>'
      + '<div class="dbx-pof"><button type="button" class="dbx-btn pri" data-fadd="1">' + DBX_I.plus + '<span>افزودن فیلتر</span></button></div>', (e, close, pop) => {
        if(!e.target.closest('[data-fadd]')) return;
        const f = {c: pop.querySelector('[data-fc]').value, op: pop.querySelector('[data-fo]').value, v: pop.querySelector('[data-fv]').value.trim()};
        if(!f.c || (!f.v && f.op !== 'null' && f.op !== 'nnull')) return;
        dbx.filters.push(f); dbx.page = 0;
        close(); dbxLoad();
      });
  }

  /* ---------- ثبت، لغو و بازگردانی ---------- */
  function dbxDiffHtml(){
    const out = [];
    dbx.edits.forEach((e, key) => {
      const row = dbx.rows.find(r => dbxKey(r) === key) || {};
      Object.keys(e).forEach(c => out.push('<li class="u"><i>ویرایش</i><code>' + esc(key.slice(0, 8)) + '</code><b>' + esc(dbxLabel(dbx.t, c) || c) + '</b>'
        + '<span class="o">' + dbxShow(c, row[c]) + '</span><span class="ar">←</span><span class="n">' + dbxShow(c, e[c]) + '</span></li>'));
    });
    dbx.adds.forEach(a => out.push('<li class="i"><i>ردیف تازه</i><span>' + Object.keys(a.v).map(c => '<b>' + esc(dbxLabel(dbx.t, c) || c) + '</b>: ' + dbxShow(c, a.v[c])).join(' · ') + '</span></li>'));
    dbx.dels.forEach(key => {
      const row = dbx.rows.find(r => dbxKey(r) === key) || {};
      const hint = dbx.cols.filter(c => dbx.kinds[c] === 'text' && row[c]).slice(0, 2).map(c => esc(String(row[c]).slice(0, 40))).join(' · ');
      out.push('<li class="d"><i>حذف</i><code>' + esc(key.slice(0, 8)) + '</code><span>' + hint + '</span></li>');
    });
    return '<ul class="dbx-diff">' + out.join('') + '</ul>';
  }
  async function dbxSave(){
    const p = dbxPending();
    if(!p.ed && !p.add && !p.del) return;
    const ok = await dbxAsk('ثبت در جدول «' + (DBX_NAME[dbx.t] || dbx.t) + '»',
      'این تغییرات مستقیم در پایگاه داده نوشته می‌شوند' + (p.del ? '؛ ' + toFa(p.del) + ' ردیف حذف می‌شود' : '') + '. تا پایان همین نشست از «تاریخچه» قابل بازگردانی‌اند.',
      'ثبت ' + toFa(p.ed + p.add + p.del) + ' تغییر', p.del > 0, dbxDiffHtml());
    if(!ok) return;
    const t = dbx.t, pk = dbx.pk, errs = [];
    const pkq = key => pk + '=eq.' + encodeURIComponent(key);
    for(const [key, e] of Array.from(dbx.edits.entries())){
      if(dbx.dels.has(key)) continue;
      const row = dbx.rows.find(r => dbxKey(r) === key) || {};
      try{
        const r = await dbxReq(t + '?' + pkq(key), {method:'PATCH', body:e, headers:{'Prefer':'return=representation'}});
        if(!Array.isArray(r.data) || !r.data.length) throw new Error('هیچ ردیفی تغییر نکرد؛ احتمالاً سیاست دسترسی جدول اجازهٔ ویرایش نمی‌دهد.');
        const before = {}; Object.keys(e).forEach(c => { before[c] = row[c]; });
        dbx.hist.unshift({t, pk, op:'update', key, before, after:e, at:Date.now()});
        dbx.edits.delete(key);
      }catch(er){ errs.push('ویرایش ' + key.slice(0, 8) + ': ' + er.message); }
    }
    for(const a of dbx.adds.slice()){
      try{
        const r = await dbxReq(t, {method:'POST', body:a.v, headers:{'Prefer':'return=representation'}});
        const nr = Array.isArray(r.data) ? r.data[0] : null;
        if(!nr) throw new Error('ردیف ساخته نشد؛ احتمالاً سیاست دسترسی جدول اجازه نمی‌دهد.');
        dbx.hist.unshift({t, pk, op:'insert', key:String(nr[pk]), after:nr, at:Date.now()});
        dbx.adds = dbx.adds.filter(x => x !== a);
      }catch(er){ errs.push('ردیف تازه: ' + er.message); }
    }
    for(const key of Array.from(dbx.dels)){
      const row = dbx.rows.find(r => dbxKey(r) === key) || {};
      try{
        const r = await dbxReq(t + '?' + pkq(key), {method:'DELETE', headers:{'Prefer':'return=representation'}});
        if(!Array.isArray(r.data) || !r.data.length) throw new Error('حذف نشد؛ احتمالاً سیاست دسترسی جدول اجازه نمی‌دهد.');
        dbx.hist.unshift({t, pk, op:'delete', key, before:row, at:Date.now()});
        dbx.dels.delete(key); dbx.sel.delete(key); dbx.edits.delete(key);
      }catch(er){ errs.push('حذف ' + key.slice(0, 8) + ': ' + er.message); }
    }
    dbxAfterWrite();
    await dbxLoad();
    if(errs.length) showDialog('err', 'بخشی از تغییرات ثبت نشد', errs.slice(0, 6).join('\n'));
    else dbxToast('تغییرات ثبت شد');
  }
  function dbxAfterWrite(){
    /* دادهٔ کش‌شدهٔ برنامه کهنه شده؛ بار بعد از پایگاه داده خوانده می‌شود */
    try{ clearNetCache(); }catch(e){}
    try{ heavyCache = {t:0, data:null}; }catch(e){}
    delete dbx.counts[dbx.t];
  }
  function dbxToast(msg){
    const m = document.getElementById('dbxModal');
    if(!m) return;
    const t = document.createElement('div');
    t.className = 'dbx-toast';
    t.innerHTML = DBX_I.check + '<span>' + esc(msg) + '</span>';
    m.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2200);
    setTimeout(() => t.remove(), 2700);
  }
  function dbxHistMenu(btn){
    const when = ts => { const d = new Date(ts); return toFa(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')); };
    const OP = {update:'ویرایش', insert:'ردیف تازه', delete:'حذف'};
    dbxPop(btn, '<b class="dbx-poh">تاریخچهٔ این نشست</b>'
      + (dbx.hist.length ? '<div class="dbx-hl">' + dbx.hist.map((h, i) =>
          '<div class="dbx-hi o-' + h.op + (h.undone ? ' undone' : '') + '"><i>' + OP[h.op] + '</i>'
          + '<span><b>' + esc(DBX_NAME[h.t] || h.t) + '</b><small><code>' + esc(String(h.key).slice(0, 8)) + '</code>'
          + (h.op === 'update' ? ' · ' + Object.keys(h.after).map(c => esc(dbxLabel(h.t, c) || c)).join('، ') : '') + ' · ' + when(h.at) + '</small></span>'
          + (h.undone ? '<em>برگشت داده شد</em>' : '<button type="button" class="dbx-btn" data-undo="' + i + '">' + DBX_I.undo + '<span>بازگردانی</span></button>')
          + '</div>').join('') + '</div>'
        : '<p class="dbx-pe">هنوز تغییری در این نشست ثبت نشده است.</p>'), async (e, close) => {
        const b = e.target.closest('[data-undo]');
        if(!b) return;
        close();
        const h = dbx.hist[+b.dataset.undo];
        if(!h || h.undone) return;
        if(!(await dbxAsk('بازگردانی این تغییر؟', OP[h.op] + ' در «' + (DBX_NAME[h.t] || h.t) + '» به حالت پیش از آن برمی‌گردد.', 'بازگردانی', false))) return;
        const pkq = h.pk || 'id';
        try{
          if(h.op === 'update') await dbxReq(h.t + '?' + pkq + '=eq.' + encodeURIComponent(h.key), {method:'PATCH', body:h.before});
          else if(h.op === 'insert') await dbxReq(h.t + '?' + pkq + '=eq.' + encodeURIComponent(h.key), {method:'DELETE'});
          else if(h.op === 'delete'){
            const body = {}; Object.keys(h.before).forEach(c => { if(!DBX_SECRET.test(c)) body[c] = h.before[c]; });
            await dbxReq(h.t, {method:'POST', body});
          }
          h.undone = true;
          dbxAfterWrite();
          dbxToast('بازگردانی شد');
          if(h.t === dbx.t) dbxLoad(); else dbxPaint();
        }catch(er){ showDialog('err', 'بازگردانی ممکن نشد', er.message); }
      });
  }
  async function dbxCsv(){
    try{
      const r = await dbxReq(dbx.t + '?' + dbxQuery(false) + '&limit=10000');
      const rows = Array.isArray(r.data) ? r.data : [];
      const cols = dbx.cols.filter(c => !DBX_SECRET.test(c));
      const cv = v => { if(v == null) return ''; const s = typeof v === 'object' ? JSON.stringify(v) : String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
      const csv = '﻿' + [cols.join(',')].concat(rows.map(x => cols.map(c => cv(x[c])).join(','))).join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
      a.download = dbx.t + '-' + toEn(todayShamsi()).replace(/\//g, '-') + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }catch(e){ showDialog('err', 'خروجی ساخته نشد', e.message); }
  }

  /* ---------- رویدادها ---------- */
  function dbxBind(m){
    let qT = 0;
    m.addEventListener('input', e => {
      if(e.target.matches('[data-dbx-q]')){
        clearTimeout(qT);
        const v = e.target.value;
        qT = setTimeout(() => { dbx.q = v; dbx.page = 0; dbxLoad(); }, 350);
      }else if(e.target.matches('[data-dbx-tq]')){
        dbx.tq = e.target.value;
        const st = e.target.selectionStart;
        dbxPaint('side');
        const ti = m.querySelector('[data-dbx-tq]'); if(ti){ ti.focus(); try{ ti.setSelectionRange(st, st); }catch(er){} }
      }else if(e.target.matches('.dbx-in') && e.target.tagName === 'TEXTAREA'){
        e.target.style.height = 'auto';
        e.target.style.height = Math.min(220, e.target.scrollHeight) + 'px';
      }
    });
    m.addEventListener('change', e => {
      if(e.target.matches('[data-dbx-size]')){ dbx.size = +e.target.value; dbx.page = 0; dbxLoad(); }
      else if(e.target.matches('[data-dbx-dense]')){
        dbx.dense = e.target.checked;
        try{ localStorage.setItem('dbxDense', dbx.dense ? '1' : '0'); }catch(er){}
        dbxPaint('main');
      }else if(e.target.matches('[data-dbx-ck]')){
        const k = e.target.dataset.dbxCk;
        if(e.target.checked) dbx.sel.add(k); else dbx.sel.delete(k);
        dbxPaint('main');
      }else if(e.target.matches('[data-dbx-all]')){
        dbx.rows.forEach(r => { if(e.target.checked) dbx.sel.add(dbxKey(r)); else dbx.sel.delete(dbxKey(r)); });
        dbxPaint('main');
      }
    });
    m.addEventListener('click', async e => {
      const t = e.target.closest('[data-dbx-t]');
      if(t){ dbxPick(t.dataset.dbxT); return; }
      const nb = e.target.closest('[data-dbx-null]');
      if(nb){
        const td = nb.closest('td'), inp = td.querySelector('.dbx-in');
        inp.dataset.null = '1';
        dbxCommit(td);
        return;
      }
      if(e.target.closest('.dbx-ed')) return;
      const a = e.target.closest('[data-dbx-act]');
      if(a){
        const act = a.dataset.dbxAct;
        if(act === 'close') dbxClose();
        else if(act === 'side') m.classList.toggle('side-open');
        else if(act === 'reload'){ dbx.cols = []; dbxLoad(); }
        else if(act === 'cols') dbxColsMenu(a);
        else if(act === 'filter') dbxFilterMenu(a);
        else if(act === 'hist') dbxHistMenu(a);
        else if(act === 'csv') dbxCsv();
        else if(act === 'add'){ dbx.adds.unshift({k:'new:' + Date.now().toString(36), v:{}}); dbx.active = {k:dbx.adds[0].k, c:dbx.cols.find(c => !dbxRO(c))}; dbxPaint('main'); }
        else if(act === 'delsel'){ dbx.sel.forEach(k => dbx.dels.add(k)); dbx.sel.clear(); dbxPaint('main'); }
        else if(act === 'unsel'){ dbx.sel.clear(); dbxPaint('main'); }
        else if(act === 'discard'){
          if(await dbxAsk('همهٔ تغییرات ثبت‌نشده دور ریخته شود؟', '', 'دور بریز', true)){
            dbx.edits.clear(); dbx.adds = []; dbx.dels.clear(); dbxPaint('main');
          }
        }
        else if(act === 'review') dbxSave();
        return;
      }
      const fr = e.target.closest('[data-dbx-frm]');
      if(fr){ dbx.filters.splice(+fr.dataset.dbxFrm, 1); dbx.page = 0; dbxLoad(); return; }
      const pg = e.target.closest('[data-dbx-pg]');
      if(pg){
        const pages = Math.max(1, Math.ceil(dbx.total / dbx.size)), w = pg.dataset.dbxPg;
        dbx.page = w === 'first' ? 0 : w === 'last' ? pages - 1 : w === 'next' ? Math.min(pages - 1, dbx.page + 1) : Math.max(0, dbx.page - 1);
        dbxLoad();
        return;
      }
      const so = e.target.closest('[data-dbx-sort]');
      if(so){
        const c = so.dataset.dbxSort;
        dbx.sort = !dbx.sort || dbx.sort.c !== c ? {c, d:'asc'} : dbx.sort.d === 'asc' ? {c, d:'desc'} : null;
        dbx.page = 0; dbxLoad();
        return;
      }
      const rw = e.target.closest('[data-dbx-row]');
      if(rw){ dbxRowOpen(rw.dataset.dbxRow); return; }
      const rn = e.target.closest('[data-dbx-rmnew]');
      if(rn){ dbx.adds = dbx.adds.filter(x => x.k !== rn.dataset.dbxRmnew); dbxPaint('main'); return; }
      const td = e.target.closest('.dbx-grid td[data-c]');
      if(td){
        if(e.target.closest('.dbx-url') && (e.ctrlKey || e.metaKey)){ window.open(td.querySelector('.dbx-url').title, '_blank'); return; }
        const k = td.closest('tr').dataset.k, c = td.dataset.c;
        if(td.classList.contains('editing')) return;
        if(dbx.editing){ const cur = m.querySelector('td.editing'); if(cur && !dbxCommit(cur)) return; }
        const was = dbx.active && dbx.active.k === k && dbx.active.c === c;
        dbx.active = {k, c};
        /* بعد از ثبتِ خانهٔ قبلی جدول از نو ساخته شده؛ خانه دوباره پیدا می‌شود */
        const fresh = m.querySelector('tr[data-k="' + CSS.escape(k) + '"] td[data-c="' + CSS.escape(c) + '"]');
        if(!fresh) return;
        if(was) dbxEdit(fresh);
        else{
          m.querySelectorAll('.dbx-grid td.act').forEach(x => x.classList.remove('act'));
          fresh.classList.add('act');
        }
      }
    });
    m.addEventListener('dblclick', e => {
      const td = e.target.closest('.dbx-grid td[data-c]');
      if(td && !td.classList.contains('editing')) dbxEdit(td);
    });
    m.addEventListener('focusout', e => {
      if(!e.target.matches('.dbx-in')) return;
      const td = e.target.closest('td');
      setTimeout(() => {
        if(!dbx.editing || !td.isConnected) return;
        if(td.contains(document.activeElement)) return;
        dbxCommit(td);
      }, 120);
    });
    /* روی document، تا کلیدها بعد از بازسازی جدول (که فوکوس را می‌برد) هم کار کنند */
    document.addEventListener('keydown', e => {
      if(m.hidden || !m.isConnected) return;
      if((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')){ e.preventDefault(); dbxSave(); return; }
      const inEd = e.target.matches && e.target.matches('.dbx-in');
      if(inEd){
        const td = e.target.closest('td');
        if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); dbxCancel(); return; }
        if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); dbxCommit(td, 'down'); dbxScrollActive(); return; }
        if(e.key === 'Tab'){ e.preventDefault(); dbxCommit(td, e.shiftKey ? 'prev' : 'next'); dbxScrollActive(); return; }
        return;
      }
      if(e.key === 'Escape'){
        const ly = m.querySelector('.dbx-layer.on');
        if(ly){ if(ly.classList.contains('drw')) dbxRowClose(); else { ly.classList.remove('on', 'pop'); ly.innerHTML = ''; } return; }
        dbxClose();
        return;
      }
      if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if(!dbx.active) return;
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.key) !== -1){
        e.preventDefault(); dbxMove(e.key); dbxPaint('main'); dbxScrollActive();
      }else if(e.key === 'Enter' || e.key === 'F2'){
        e.preventDefault();
        const td = m.querySelector('td.act'); if(td) dbxEdit(td);
      }else if(e.key === 'Delete' && dbx.active.k.indexOf('new:') !== 0 && dbxCanEdit(dbx.active.k, dbx.active.c)){
        dbxStage(dbx.active.k, dbx.active.c, null); dbxPaint('main');
      }
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-dbx-open]');
    if(!b) return;
    e.preventDefault();
    let t = b.dataset.dbxOpen || '';
    if(!t){ try{ t = localStorage.getItem('dbxLast') || ''; }catch(er){} }
    dbxOpen(t);
  });
  window.addEventListener('beforeunload', e => {
    const p = dbxPending();
    if(p.ed || p.add || p.del){ e.preventDefault(); e.returnValue = ''; }
  });
  function dbxLaunchHtml(){
    return '<div class="dbx-launch">'
      + '<div class="dbx-lh"><span class="dbx-lic">' + DBX_I.db + '</span><span><b>ویرایشگر پایگاه داده</b>'
      +   '<small>مشاهده، جست‌وجو و اصلاح مستقیم جدول‌ها — هر تغییر پیش از ثبت بازبینی می‌شود و قابل بازگردانی است</small></span>'
      +   '<button type="button" class="dbx-btn pri" data-dbx-open="">' + DBX_I.open + '<span>باز کردن ویرایشگر</span></button></div>'
      + DBX_TABLES.map(([g, list]) => '<div class="dbx-lgh">' + esc(g) + '</div><div class="dbx-lg">' + list.map(([t, lb]) =>
          '<button type="button" data-dbx-open="' + t + '"><b>' + esc(lb) + '</b><small>' + t + '</small></button>').join('') + '</div>').join('')
      + '<p class="dbx-lnote">' + DBX_I.lock + 'ستون‌های رمز عبور هیچ‌وقت نمایش داده نمی‌شوند. شناسه و زمان ثبت فقط خواندنی‌اند.</p>'
      + '</div>';
  }

  // بستهٔ کامل یک روز از Supabase، با همان ساختاری که برنامه انتظار دارد
  // بخش‌های کم‌تغییر (اداری، فعالیت، فهرست‌ها) جدا کش می‌شوند
  let heavyCache = {t:0, data:null};
  const HEAVY_TTL = 4 * 60 * 1000;

  let designsOff = false;   // جدول اسناد طراحی هنوز ساخته نشده
  /* ستون «عکس» (report_photos.sql) هست؟ یک بار پرسیده می‌شود */
  let PHOTO_COL = null;
  async function photoColOk(){
    if(PHOTO_COL !== null) return PHOTO_COL;
    try{ await supaFetch('activities?select=photos&limit=1', {prefer:'return=representation'}); PHOTO_COL = true; }
    catch(e){ if(/photos|42703|400|PGRST/i.test(String(e && e.message || ''))) PHOTO_COL = false; else return false; }
    return PHOTO_COL;
  }
  /* اگر تابع‌های bundle2/day_only ستون عکس را برنگردانند، همان ستون جدا خوانده
     می‌شود — هم‌زمان با خود بسته (نه بعد از آن) تا بازشدن صفحه‌ها کند نشود */
  function photosStart(dates){
    const ds = (dates || []).filter(Boolean);
    if(!ds.length || PHOTO_COL === false) return Promise.resolve(null);
    const inList = encodeURIComponent('(' + ds.map(d => '"' + d + '"').join(',') + ')');
    const q = t => supaFetch(t + '?select=id,photos&photos=not.is.null&date_fa=in.' + inList + '&limit=5000', {prefer:'return=representation'})
      .then(a => new Map((a || []).map(x => [String(x.id), x.photos]))).catch(() => null);
    return photoColOk().then(ok => ok ? Promise.all([q('activities'), q('issues')]) : null).catch(() => null);
  }
  function photosApply(j, got){
    if(!j || !got) return;
    const put = (arr, m) => { if(m && Array.isArray(arr)) arr.forEach(r => { if(r && !r.photos && m.has(String(r.id))) r.photos = m.get(String(r.id)); }); };
    put(j.rows, got[0]); put(j.prev_rows, got[0]); put(j.issues, got[1]);
  }
  let LTR_DIR_COL = null;
