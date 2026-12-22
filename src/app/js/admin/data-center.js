  /* ====== مرکز داده و نام‌ها (فقط ادمین) ======
     همهٔ نام‌های سامانه (کاربران، مهندس‌های گزارش‌دهنده، پیمانکاران و
     طرف‌های قرارداد) یک‌جا، با شمار رکوردها. برای هر نام سه راه هست:
       • نام مستعار: هر دو نام با یک کاربری/پرونده کار می‌کنند، رکوردی عوض نمی‌شود.
       • جایگزینی کامل: نام قدیمی در همهٔ جدول‌ها به نام تازه تبدیل می‌شود.
       • جدا هستند: پیشنهاد تکراری دیگر نشان داده نمی‌شود.
     تطبیق پیمانکار با طرف قرارداد و ویرایشگر پایگاه داده هم زبانه‌های همین مرکزند. */
  const dcState = {tab:(function(){ try{ return localStorage.getItem('siteLogM.dcTab') || 'names'; }catch(e){ return 'names'; } })(), q:'', f:'all', open:'', busy:false};
  let dcNames = null;              // Map نام → {types:Set, n}
  async function dcLoad(force){
    if(dcNames && !force) return dcNames;
    const m = new Map();
    const add = (n, t, k) => {
      n = String(n || '').replace(/\s+/g, ' ').trim();
      if(!n || n.length > 80) return;
      if(!m.has(n)) m.set(n, {types:new Set(), n:0});
      const x = m.get(n); x.types.add(t); x.n += (k || 0);
    };
    try{ await loadPeople(); }catch(e){}
    (peopleRows || []).forEach(p => add(p.name, 'person', 0));
    try{
      const PAGE = 1000;
      for(let off = 0; off < 80000; off += PAGE){
        const rw = await supaFetch('activities?select=engineer,contractor&order=id.desc&limit=' + PAGE + '&offset=' + off);
        if(!rw || !rw.length) break;
        rw.forEach(r => { add(r.engineer, 'person', 1); if(r.contractor) add(r.contractor, 'ctr', 1); });
        if(rw.length < PAGE) break;
      }
    }catch(e){
      (allRows || []).forEach(r => { add(pick(r,F.engineer), 'person', 1); add(pick(r,F.contractor), 'ctr', 1); });
    }
    try{ namePools().parties.forEach(n => add(n, 'party', 1)); }catch(e){}
    aliasPairs.forEach(x => { add(x.a, 'alias', 0); add(x.b, 'person', 0); });
    dcNames = m;
    return m;
  }
  const DC_T = {person:'فرد', ctr:'پیمانکار', party:'طرف قرارداد', alias:'مستعار'};
  const DC_I = {
    names:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.4"/><path d="M3 20c.7-3.4 3.2-5.2 6-5.2s5.3 1.8 6 5.2"/><path d="M16 11h5M18.5 8.5v5"/></svg>',
    link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    swap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
    split:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    db:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/></svg>',
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>'
  };
  function dcSuggest(m){
    /* نام‌های نزدیک به هم، از یک نوع؛ جفت‌هایی که «جدا هستند» خورده‌اند یا
       مستعارند کنار می‌روند */
    const links = loadLinks();
    const names = Array.from(m.keys()).filter(n => !NAME_ALIAS.has(nameKeyRaw(n)));
    const out = [];
    for(let i = 0; i < names.length && out.length < 60; i++){
      for(let j = i + 1; j < names.length && out.length < 60; j++){
        const a = names[i], b = names[j];
        const ta = m.get(a).types, tb = m.get(b).types;
        const same = Array.from(ta).some(t => tb.has(t));
        if(!same) continue;
        if(nameKey(a) === nameKey(b) && a !== b){ out.push({a, b, sim:1}); continue; }
        if(links[linkId(a, b)] === false) continue;
        let sim = 0; try{ sim = nameSim(a, b); }catch(e){}
        if(sim >= 0.84) out.push({a, b, sim});
      }
    }
    return out.sort((x, y) => y.sim - x.sim).map(x => {
      const na = m.get(x.a).n, nb = m.get(x.b).n;
      return na >= nb ? x : {a: x.b, b: x.a, sim: x.sim};      // a = نام پرکاربردتر (اصلی)
    });
  }
  /* ====== تطبیق محل‌های کارکرد و طبقه‌ها ======
     مثل تطبیق نام‌ها: املاهای مختلف یک محل (b4، B 4، B-4) یکی حساب
     می‌شوند (مستعار) یا در همهٔ رکوردها یکسان می‌شوند (جایگزینی کامل).
     برای محلی که طبقه‌اش از متن تشخیص داده نمی‌شود (مثل «بالکن شمالی»)
     طبقه را دستی تعیین می‌کنید؛ از آن به بعد همه‌جا همان طبقه حساب می‌شود. */
  const ZM_ALIAS_KIND = 'محل مستعار', ZM_FLOOR_KIND = 'طبقهٔ محل', ZM_SEP = '¦';
  let zmAliasPairs = [], zmFloorPairs = [];
  const ZM_ALIAS = new Map(), ZM_FLOOR = new Map();
  /* «هر دو درست است»: جفت نام‌هایی که شبیه‌اند ولی دو جای جدا هستند و دیگر پیشنهاد نمی‌شوند */
  const ZM_DIST_KIND = 'محل جدا', ZM_DIST = new Set();
  /* محل‌هایی که عمداً طبقه ندارند (محوطه، خیابان، کل پروژه…) */
  const ZM_NOFL_KIND = 'محل بی‌طبقه', ZM_NOFL = new Set();
  /* ۸۸۵: نام‌ها و محل‌هایی که بار اول در سایت آمده‌اند (پرسنل تازه نوشته‌اند) تا در مرکز پرونده‌ها مرتب شوند.
     فهرست «دیده‌شده» در سرور (lists) است؛ هر فضا (محل z، محل جزء s، نام‌ها gnames…) با «#init:فضا» یک بار با همهٔ نام‌های موجود پر می‌شود،
     پس فقط چیزی که بعد از آن نوشته شود «تازه» است. تأیید یا اصلاح املا آن را از فهرست تازه‌ها بیرون می‌برد. */
  const NM_SEEN_KIND = 'نام بررسی‌شده', NM_SEEN = new Set(), nmSeenBusy = new Set();
  const nmSeenKey = (sp, v) => sp + ':' + zmKey(v);
  const nmSeenOn = sp => NM_SEEN.has('#init:' + sp);
  const nmIsNew = (sp, v) => nmSeenOn(sp) && !NM_SEEN.has(nmSeenKey(sp, v));
  async function nmSeenAdd(vals){
    vals = Array.from(new Set(vals)).filter(v => v && !NM_SEEN.has(v)); if(!vals.length) return;
    vals.forEach(v => NM_SEEN.add(v)); zmLocAdd(NM_SEEN_KIND, vals);
    for(let i = 0; i < vals.length; i += 400) await listsPut(vals.slice(i, i + 400).map(v => ({kind: NM_SEEN_KIND, value: v})), 'merge');
  }
  /* بار اول هر فضا: همهٔ نام‌های همین حالا دیده‌شده حساب می‌شوند (فقط وقتی فهرست سرور خوانده شده باشد، تا تازه‌ها اشتباهی پاک نشوند) */
  function nmSeenInit(sp, names){
    if(nmSeenOn(sp) || nmSeenBusy.has(sp) || !zmSrv[NM_SEEN_KIND]) return;
    let ok = false; try{ ok = isAdminUser() || can('db.edit'); }catch(e){} if(!ok) return;
    nmSeenBusy.add(sp); nmSeenAdd(['#init:' + sp].concat((names || []).map(v => nmSeenKey(sp, v)))).catch(() => {}).then(() => nmSeenBusy.delete(sp));
  }
  window.nmIsNew = nmIsNew;
  const zmPairKey = (a, b) => [zmKey(a), zmKey(b)].sort().join('¦');
  function zmKey(v){
    return toEn(String(v == null ? '' : v)).toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/ç/g, 'c')
      .replace(/[\s\-_.‌ٔ]/g, '');
  }
  function zmRebuild(){
    ZM_ALIAS.clear(); ZM_FLOOR.clear();
    zmAliasPairs.forEach(x => ZM_ALIAS.set(zmKey(x.a), x.b));
    zmFloorPairs.forEach(x => {
      const ks = String(x.f || '').split(',').map(k => k.trim()).filter(Boolean);
      if(ks.length) ZM_FLOOR.set(zmKey(x.z), ks);
    });
    try{ zmRC.memo.clear(); }catch(e){}
  }
  /* تطبیق‌ها: آخرین فهرست سرور برای هر نوع، و تغییرهای تازهٔ همین دستگاه که تا رسیدن نسخهٔ تازهٔ
     سرور روی داده‌ها می‌مانند */
  const zmSrv = {}, zmLoc = {};
  try{ const o = JSON.parse(localStorage.getItem('siteLogM.zmLoc.v1') || '{}'); Object.keys(o).forEach(k => { if(Date.now() - (o[k].t || 0) < 600000) zmLoc[k] = {add: new Set(o[k].add || []), del: new Set(o[k].del || []), t: o[k].t}; }); }catch(e){}
  const zmLocSave = () => { try{ const o = {}; Object.keys(zmLoc).forEach(k => { o[k] = {add: Array.from(zmLoc[k].add), del: Array.from(zmLoc[k].del), t: zmLoc[k].t}; }); localStorage.setItem('siteLogM.zmLoc.v1', JSON.stringify(o)); }catch(e){} };
  function zmVals(kind, lists){
    const srv = ((lists && lists[kind]) || []).map(String);
    zmSrv[kind] = new Set(srv);
    const L = zmLoc[kind]; if(!L || Date.now() - L.t > 600000) return srv;
    /* آنچه سرور هنوز ندارد اضافه، و آنچه همین‌جا پاک شده برداشته می‌شود */
    const out = new Set(srv); L.add.forEach(v => out.add(v)); L.del.forEach(v => out.delete(v));
    if(Array.from(L.add).every(v => zmSrv[kind].has(v)) && Array.from(L.del).every(v => !zmSrv[kind].has(v))){ delete zmLoc[kind]; zmLocSave(); }
    return Array.from(out);
  }
  function zmLocAdd(kind, vals){ const L = zmLoc[kind] || (zmLoc[kind] = {add: new Set(), del: new Set(), t: 0}); vals.forEach(v => { L.add.add(String(v)); L.del.delete(String(v)); (zmSrv[kind] || (zmSrv[kind] = new Set())).add(String(v)); }); L.t = Date.now(); zmLocSave(); }
  window.zmLocAdd = zmLocAdd;
  function zmLoad(lists){
    const sp = v => { const p = String(v).split(ZM_SEP); return [(p[0] || '').trim(), (p[1] || '').trim()]; };
    zmAliasPairs = zmVals(ZM_ALIAS_KIND, lists).map(sp).filter(p => p[0] && p[1]).map(p => ({a:p[0], b:p[1]}));
    zmFloorPairs = zmVals(ZM_FLOOR_KIND, lists).map(sp).filter(p => p[0] && p[1]).map(p => ({z:p[0], f:p[1]}));
    ZM_NOFL.clear(); zmVals(ZM_NOFL_KIND, lists).forEach(v => ZM_NOFL.add(String(v)));
    ZM_DIST.clear(); zmVals(ZM_DIST_KIND, lists).forEach(v => { const p = String(v).split(ZM_SEP); if(p.length >= 2) ZM_DIST.add([p[0], p[1]].sort().join('¦')); });
    NM_SEEN.clear(); zmVals(NM_SEEN_KIND, lists).forEach(v => NM_SEEN.add(String(v)));
    zmRebuild();
  }
  /* فقط ردیف‌های تازه نوشته و ردیف‌های برداشته‌شده پاک می‌شوند؛ تطبیق‌های دیگران دست نمی‌خورد */
  async function zmSaveKind(kind, rows){
    if(!zmSrv[kind]){
      /* نوع‌هایی که فهرست سرورشان اینجا نگه داشته نمی‌شود: مثل قبل کل فهرست بازنویسی می‌شود */
      await listsDel(kind).catch(() => {});
      if(rows.length) await listsPut(Array.from(new Set(rows)).map(v => ({kind, value: v})), 'merge');
      try{ clearNetCache(); }catch(e){} return;
    }
    const want = new Set(rows.map(String)), had = zmSrv[kind];
    const add = Array.from(want).filter(v => !had.has(v)), del = Array.from(had).filter(v => !want.has(v));
    const L = zmLoc[kind] || (zmLoc[kind] = {add: new Set(), del: new Set(), t: 0});
    add.forEach(v => { L.add.add(v); L.del.delete(v); }); del.forEach(v => { L.del.add(v); L.add.delete(v); }); L.t = Date.now(); zmLocSave();
    for(let i = 0; i < add.length; i += 200) await listsPut(add.slice(i, i + 200).map(v => ({kind, value: v})), 'merge');
    for(const v of del) await listsDel(kind, {eq: v});
    add.forEach(v => had.add(v)); del.forEach(v => had.delete(v)); zmSrv[kind] = had;
    try{ clearNetCache(); }catch(e){}
  }
  const zmSaveAlias = () => zmSaveKind(ZM_ALIAS_KIND, zmAliasPairs.map(x => x.a + ZM_SEP + x.b)).then(() => { zmRebuild(); zmDictSync(); });
  const zmSaveFloor = () => zmSaveKind(ZM_FLOOR_KIND, zmFloorPairs.map(x => x.z + ZM_SEP + x.f)).then(zmRebuild);
  /* نام اصلیِ یک محل (اگر مستعار تعریف شده) */
  function canonicalZone(z){
    if(!ZM_ALIAS.size || !z) return z;
    const hit = ZM_ALIAS.get(zmKey(z));
    if(hit) return hit;
    /* تطبیق در سطح نام: اگر «لابي» به «لابی» وصل شده، «طبقهٔ ۵ · لابي» هم «طبقهٔ ۵ · لابی» خوانده می‌شود */
    const s0 = String(z), parts = s0.split(/(\s*[·،,؛]\s*)/);
    if(parts.length > 1){ let ch = false; const out = parts.map((p, i) => { if(i % 2) return p; const h = ZM_ALIAS.get(zmKey(p.trim())); if(h && h.indexOf('·') === -1 && h.indexOf('،') === -1){ ch = true; return h; } return p; }); if(ch) return out.join(''); }
    const m = s0.match(/^((?:طبقه[\u0654ٔ]?\s*|ط\s*)?[\d۰-۹]+|[bB]\s*[\d۰-۹]+)\s+(.+)$/);
    if(m){ const h = ZM_ALIAS.get(zmKey(m[2])); if(h && h.indexOf('·') === -1) return m[1] + ' ' + h; }
    return z;
  }
  window.canonicalZone = canonicalZone;
  /* ۸۸۸: املای درست یک محل برای نمایش در همهٔ سایت: اول تطبیق ثبت‌شده، بعد نام همان فضا در «فضاها و واحدها»
     (فرق ي/ی، فاصله، نقطه و خط تیره). فقط هم‌نوشتارها خودکار درست می‌شوند؛ نام‌های «شبیه» تصمیم ادمین در تطبیق‌اند.
     sub: محل جزء — تطبیقِ طبقه‌دار روی آن نمی‌نشیند. فهرست درست روی دستگاه می‌ماند تا پیش از رسیدن فهرست‌ها هم درست خوانده شود. */
  const zmRC = {names: null, al: '', memo: new Map(), sig: '', t: 0};
  const ZM_RK = () => pjLs('siteLogM.zmR.v1');
  function zmRInit(){ if(zmRC.names) return; zmRC.names = new Map();
    try{ const o = JSON.parse(localStorage.getItem(ZM_RK()) || 'null'); if(!o) return; (o.n || []).forEach(v => zmRC.names.set(zmKey(v), v)); if(!zmAliasPairs.length && (o.a || []).length){ zmAliasPairs = o.a.map(x => ({a: x[0], b: x[1]})); zmRebuild(); } }catch(e){} }
  function zmRight(v, sub){
    if(v == null || v === '') return v; zmRInit(); const s0 = String(v), mk = (sub ? 's' : 'z') + s0, c = zmRC.memo.get(mk); if(c !== undefined) return c;
    let s = s0; try{ s = normLocTxt(s0);
      const N = zmRC.names, one = p => { const t = p.trim(); if(!t || /^[\d۰-۹]+$/.test(t)) return p; const k = zmKey(t); let h = N.get(k); if(h) return h;
        if(sub){ h = ZM_ALIAS.get(k); if(h && !/[·،؛]/.test(h) && !(floorKeysOf(h) || []).length) return h; } return p; };
      const fix = t => t.split(/(\s*[·،,؛]\s*)/).map((p, i) => i % 2 ? p : one(p)).join('');
      if(!sub) s = normLocTxt(canonicalZone(s));
      const w = N.get(zmKey(s)); s = w && !/^[\d۰-۹]+$/.test(s) ? w : fix(s);
      /* «طبقهٔ ۵ لابي» ← «طبقهٔ ۵ · لابی» فقط وقتی نام فضا تعریف شده است */
      if(!sub){ const m = s.match(/^(طبقهٔ [۰-۹]+|B\d+) ([^·،؛]+)$/); const h = m && N.get(zmKey(m[2])); if(h) s = m[1] + ' · ' + h; }
    }catch(e){ s = s0; }
    if(zmRC.memo.size > 8000) zmRC.memo.clear(); zmRC.memo.set(mk, s); return s;
  }
  window.zmRight = zmRight;
  /* تازه شدن تطبیق‌ها یا نام فضاها: حافظه خالی و همهٔ ردیف‌های در حافظه دوباره با املای درست خوانده می‌شوند (همان مسیر نام پیمانکارها) */
  function zmDictSync(){
    let nm = null; try{ const L = []; sp.zones.forEach(a => a.forEach(v => L.push(v))); sp.parts.forEach(a => a.forEach(v => L.push(v))); nm = L.map(v => String(v).replace(/\s+/g, ' ').trim()).filter(Boolean); }catch(e){}
    zmRInit(); if(nm && nm.length){ zmRC.names = new Map(); nm.forEach(v => { const k = zmKey(v); if(k && !zmRC.names.has(k)) zmRC.names.set(k, v); }); }
    const o = JSON.stringify({a: zmAliasPairs.map(x => [x.a, x.b]), n: Array.from(zmRC.names.values())}); if(o === zmRC.sig) return; const first = !zmRC.sig; zmRC.sig = o; zmRC.memo.clear();
    let old = ''; try{ old = localStorage.getItem(ZM_RK()) || ''; localStorage.setItem(ZM_RK(), o); }catch(e){}
    if(first && old === o) return; clearTimeout(zmRC.t); zmRC.t = setTimeout(() => { try{ ctrNamesChanged(); }catch(e){} }, 60);
  }
  window.zmDictSync = zmDictSync;
  /* طبقهٔ دستیِ یک محل، اگر تعیین شده */
  function zoneFloorOverride(z){
    if(!ZM_FLOOR.size || !z) return null;
    return ZM_FLOOR.get(zmKey(canonicalZone(z))) || ZM_FLOOR.get(zmKey(z)) || null;
  }

  /* ---- پنل ---- */
  const zmState = {q:'', f:'all', open:'', rows:null, busy:null};
  async function zmLoadRows(force){
    if(zmState.rows && !force) return zmState.rows;
    if(zmState.busy) return zmState.busy;
    zmState.busy = (async () => {
      const m = new Map();
      const add = (v, src, n) => {
        const z = String(v || '').trim(); if(!z) return;
        const x = m.get(z) || {z, n:0, src:new Set(), raw:new Set()};
        x.n += n || 1; x.src.add(src); if(String(v) !== z && src !== 'list') x.raw.add(String(v)); m.set(z, x);
      };
      try{ (await supaFetch('activities?select=zone&zone=not.is.null&limit=50000', {prefer:'return=representation'}) || []).forEach(r => add(r.zone, 'rep')); }catch(e){}
      try{ (await supaFetch('issues?select=zone&zone=not.is.null&limit=20000', {prefer:'return=representation'}) || []).forEach(r => add(r.zone, 'iss')); }catch(e){}
      try{ (tasksAll && tasksAll.length ? tasksAll : ((heavyCache && heavyCache.data && heavyCache.data.tasks) || [])).forEach(r => { if(!r.__adm) add(pick(r,T.pos), 'task'); }); }catch(e){}
      try{ const dl = document.getElementById('zoneList'); if(dl) Array.from(dl.options).forEach(o => { if(o.value && !m.has(o.value.trim())) add(o.value, 'list', 0); }); }catch(e){}
      zmState.rows = Array.from(m.values());
      zmState.busy = null;
      return zmState.rows;
    })();
    return zmState.busy;
  }
  async function zmReplace(from, to){
    if(!from || !to || from === to) return false;
    const ok = await askConfirm('جایگزینی کامل', '«' + from + '» در گزارش‌های روزانه، موانع و فعالیت‌ها به «' + to + '» تغییر کند؟\n\nاین کار برگشت‌پذیر نیست.', 'جایگزینی');
    if(!ok) return false;
    const e = encodeURIComponent(from);
    try{
      await supaFetch('activities?zone=eq.' + e, {method:'PATCH', body:{zone: to}});
      await supaFetch('issues?zone=eq.' + e, {method:'PATCH', body:{zone: to}}).catch(() => {});
      await supaFetch('tasks?position=eq.' + e, {method:'PATCH', body:{position: to}});
    }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); return false; }
    /* مستعار و طبقهٔ دستیِ املای قدیم هم به املای تازه منتقل می‌شود */
    const kf = zmKey(from);
    const hadAl = zmAliasPairs.some(x => zmKey(x.a) === kf);
    zmAliasPairs = zmAliasPairs.filter(x => zmKey(x.a) !== kf);
    const fo = zmFloorPairs.find(x => zmKey(x.z) === kf);
    if(fo && !zmFloorPairs.some(x => zmKey(x.z) === zmKey(to))) fo.z = to; else zmFloorPairs = zmFloorPairs.filter(x => zmKey(x.z) !== kf);
    if(hadAl) await zmSaveAlias();
    await zmSaveFloor();
    zmState.rows = null; zmState.open = '';
    try{ clearNetCache(); if(typeof tasksLoaded !== 'undefined') tasksLoaded = false; }catch(e2){}
    showDialog('ok', 'یکسان شد', '«' + from + '» در همهٔ رکوردها به «' + to + '» تغییر کرد.');
    return true;
  }
  async function zmClick(e){
    const t = e.target;
    const f = t.closest('[data-zmf]'); if(f){ zmState.f = f.dataset.zmf; return renderDataCenter(); }
    const rr = t.closest('[data-zmrow]'); if(rr){ zmState.open = zmState.open === rr.dataset.zmrow ? '' : rr.dataset.zmrow; return renderDataCenter(); }
    if(t.closest('[data-zmreload]')){ zmState.rows = null; return renderDataCenter(); }
    const al = t.closest('[data-zmal]');
    if(al){
      const to = String((al.closest('.dc-act').querySelector('.zm-in') || {}).value || '').trim();
      if(!to){ showDialog('warn', 'مقصد خالی است', 'املای درست محل را بنویسید یا از فهرست انتخاب کنید.'); return; }
      if(zmKey(to) === zmKey(al.dataset.zmal) && to === al.dataset.zmal) return;
      zmAliasPairs = zmAliasPairs.filter(x => zmKey(x.a) !== zmKey(al.dataset.zmal)).concat([{a: al.dataset.zmal, b: canonicalZone(to)}]);
      await zmSaveAlias(); zmState.open = ''; return renderDataCenter();
    }
    const un = t.closest('[data-zmunal]');
    if(un){ zmAliasPairs = zmAliasPairs.filter(x => zmKey(x.a) !== zmKey(un.dataset.zmunal)); await zmSaveAlias(); return renderDataCenter(); }
    const rp = t.closest('[data-zmrep]');
    if(rp){
      const to = rp.dataset.to || String((rp.closest('.dc-act').querySelector('.zm-in') || {}).value || '').trim();
      if(!to){ showDialog('warn', 'مقصد خالی است', 'املای درست محل را بنویسید.'); return; }
      if(await zmReplace(rp.dataset.zmrep, to)) return renderDataCenter();
      return;
    }
    const ga = t.closest('[data-zmgal]');
    if(ga){
      const a = ga.dataset.zmgal.split(ZM_SEP), main = a[0];
      a.slice(1).forEach(z => { zmAliasPairs = zmAliasPairs.filter(x => x.a !== z).concat([{a: z, b: main}]); });
      await zmSaveAlias(); return renderDataCenter();
    }
    const gr = t.closest('[data-zmgrep]');
    if(gr){
      const a = gr.dataset.zmgrep.split(ZM_SEP), main = a[0];
      for(const z of a.slice(1)){ if(!(await zmReplace(z, main))) break; }
      return renderDataCenter();
    }
  }
  document.addEventListener('change', async e => {
    const s = e.target.closest && e.target.closest('[data-zmfl]');
    if(!s) return;
    const z = s.dataset.zmfl, v = s.value;
    zmFloorPairs = zmFloorPairs.filter(x => zmKey(x.z) !== zmKey(z));
    if(v) zmFloorPairs.push({z, f: v === 'ALL' ? FACADE_KEYS.join(',') : v});
    try{ await zmSaveFloor(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
    renderDataCenter();
  });

  /* بعد از خواندن محل‌ها: اگر مرکز داده باز است، شمارش و زبانهٔ محل تازه شود */
  /* هر تطبیقی از هر جا (فضاها ← «تطبیق محل‌ها»، نیروی انسانی ← «اصلاح نام‌ها»، …) برای ادمین در «مرکز داده و تطبیق» باز می‌شود */
  /* «مرکز داده و تطبیق» جدا نیست؛ همهٔ تطبیق‌ها در «مرکز پرونده‌ها ← تطبیق و اصلاح داده‌ها» */
  window.dcOpen = tab => { const T = {loc: 'loc', skill: 'skill', db: 'db', disc: 'disc'}; try{ acGoHub(T[tab] || 'match'); }catch(e){} };

  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-h3s^="data|"]'); if(!t) return; e.preventDefault(); e.stopImmediatePropagation(); try{ acGoHub('match'); }catch(er){} }, true);
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-sptab="mt"], [data-cdxtab="fix"], [data-dcgo]'); if(!t) return;
    let adm = false; try{ adm = isAdminUser(); }catch(err){} if(!adm) return;
    e.preventDefault(); e.stopPropagation();
    window.dcOpen(t.dataset.dcgo || (t.dataset.sptab === 'mt' ? 'loc' : 'names'));
  }, true);
  window.__dcLocRefresh = () => { const d = document.getElementById('dataCenter'); if(d && d.offsetParent && d.querySelector('.dc-hub')) renderDataCenter(); };
  async function renderDataCenter(force){
    const box = document.getElementById('dataCenter');
    if(!box || !isAdminUser()) return;
    if(window.__umClick && box.dataset.umw !== '1'){ box.dataset.umw = '1'; box.addEventListener('click', window.__umClick); }
    const m = await dcLoad(force);
    
    const sugg = dcSuggest(m);
    let mtPend = 0;
    try{ const sg = kxSuggest(); mtPend = sg.pairs.length + sg.multi.length; }catch(e){}
    
    
    
    
    
    
    const suggHtml = sugg.length
      ? '<div class="dc-sg"><div class="dc-sgh"><b>احتمالاً یک نفر/یک پیمانکار</b><small>' + toFa(sugg.length) + ' پیشنهاد — نام پرکاربردتر سمت راست است</small></div>'
        + sugg.slice(0, 12).map(x =>
          '<div class="dc-sgr"><span class="dc-pair"><b>' + esc(x.a) + '</b><i>' + DC_I.link + '</i><b>' + esc(x.b) + '</b><em>' + toFa(Math.round(x.sim * 100)) + '٪</em></span>'
          + '<span class="dc-btns">'
          +   '<button type="button" class="mini go" data-dcsal="' + esc(x.b) + '" data-to="' + esc(x.a) + '">نام مستعار</button>'
          +   '<button type="button" class="mini" data-dcrep="' + esc(x.b) + '" data-to="' + esc(x.a) + '">جایگزینی</button>'
          +   '<button type="button" class="mini" data-dcno="' + esc(x.a) + '" data-b="' + esc(x.b) + '">جدا هستند</button>'
          + '</span></div>').join('') + '</div>'
      : '<div class="dc-sg ok"><b>نام تکراری مشکوکی پیدا نشد ✓</b></div>';
    /* ====== مرکز داده و تطبیق: همهٔ تطبیق‌ها یک‌جا ======
       نام افراد و پیمانکاران (همان پنل تطبیق نام)، محل و طبقه (همان تطبیق فضاها)،
       تخصص‌ها و پایگاه داده. بالای صفحه «سلامت داده»: هر چه منتظر تصمیم است با شمارش. */
    if(['names', 'loc', 'skill', 'db'].indexOf(dcState.tab) === -1) dcState.tab = 'names';
    let nLoc = null, nSk = 0;
    try{ if(mt.rows) nLoc = mt.rows.filter(x => x.n > 0 && !mtMatchOf(x.z).ok).length; else if(!mt.busy) mtLoad(); }catch(e){}
    try{ nSk = skDupes(skUsage()).length; }catch(e){}
    const H = [['names', DC_I.names, 'نام افراد و پیمانکاران', mtPend + sugg.length, 'نام‌های شبیه و تطبیق پیمانکار با طرف قرارداد'],
      ['loc', DC_I.link, 'محل و طبقه', nLoc, 'محل‌های گزارش که به طبقه یا فضایی وصل نیستند'],
      ['skill', DC_I.swap, 'تخصص‌ها', nSk, 'تخصص‌های تکراری یا شبیه'],
      ['db', DC_I.db, 'پایگاه داده', 0, 'ویرایش مستقیم جدول‌ها، خروجی و پشتیبان']];
    const tot = H.reduce((a, x) => a + (+x[3] || 0), 0);
    let pane = '';
    if(dcState.tab === 'names') pane = (sugg.length ? '<details class="dc-dup" open><summary>' + DC_I.names + '<b>' + toFa(sugg.length) + ' نام مشکوک به تکرار</b><small>در کل سامانه (کاربران، گزارش‌ها، طرف‌های قرارداد)</small></summary>' + suggHtml + '</details>' : '')
      + (function(){ try{ return ctrPanelHtml(); }catch(e){ return '<div class="empty">پنل تطبیق نام آماده نشد.</div>'; } })();
    else if(dcState.tab === 'loc') pane = '<div class="dc-loc">' + (function(){ try{ return lfHtml(); }catch(e){ return '<div class="empty">تطبیق محل‌ها آماده نشد.</div>'; } })() + '</div>';
    else if(dcState.tab === 'skill') pane = '<div class="dc-skl"><div class="dc-sgh"><b>' + (nSk ? toFa(nSk) + ' تخصص تکراری یا شبیه' : 'تخصص تکراری پیدا نشد ✓') + '</b><small>یکی کردن تخصص‌ها، نام اصلی و فهرست پروژه در «نیروی انسانی ← تخصص‌ها» است</small></div>'
      + '<button type="button" class="mini go" data-dcskill="1">' + DC_I.swap + 'باز کردن تخصص‌ها</button></div>';
    else pane = dbxLaunchHtml();
    box.innerHTML = '<div class="dc dc-hub">'
      + '<div class="dc-hero"><span class="dc-hic">' + DC_I.db + '</span><span class="dc-htx"><b>مرکز داده و تطبیق</b>'
      +   '<small>' + (tot ? toFa(tot) + ' مورد منتظر تصمیم' : 'همهٔ نام‌ها، محل‌ها و تخصص‌ها مرتب‌اند ✓') + '</small></span>'
      +   '<button type="button" class="mini" data-dcreload="1">بازخوانی</button></div>'
      + '<div class="dc-health">' + H.map(x => '<button type="button" class="dc-hc' + (dcState.tab === x[0] ? ' on' : '') + (x[3] ? ' due' : '') + '" data-dctab="' + x[0] + '">'
          + '<i>' + x[1] + '</i><span><b>' + x[2] + '</b><small>' + x[4] + '</small></span>'
          + '<em>' + (x[3] == null ? '…' : x[3] ? toFa(x[3]) : '✓') + '</em></button>').join('') + '</div>'
      + '<div class="dc-pane on" data-dcp="' + dcState.tab + '">' + pane + '</div>'
      + '</div>';
    if(box.dataset.dcw !== '1'){
      box.dataset.dcw = '1';
      box.addEventListener('input', e => {
        if(e.target.id === 'zmQ'){
          zmState.q = e.target.value;
          clearTimeout(box.__zt);
          box.__zt = setTimeout(() => { renderDataCenter().then(() => { const i = document.getElementById('zmQ'); if(i){ i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 250);
          return;
        }
        if(e.target.id !== 'dcQ') return;
        dcState.q = e.target.value;
        clearTimeout(box.__qt);
        box.__qt = setTimeout(() => { renderDataCenter().then(() => { const i = document.getElementById('dcQ'); if(i){ i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 250);
      });
      box.addEventListener('click', dcClick);
    }
  }
  async function dcClick(e){
    const t = e.target;
    const tb = t.closest('[data-dctab]'); if(tb){ dcState.tab = tb.dataset.dctab; try{ localStorage.setItem('siteLogM.dcTab', dcState.tab); }catch(e2){} return renderDataCenter(); }
    if(t.closest('[data-dcskill]')){ try{ window.openSkillsDir && window.openSkillsDir(); }catch(e2){} return; }
    if(t.closest('[data-zmf],[data-zmrow],[data-zmreload],[data-zmal],[data-zmunal],[data-zmrep],[data-zmgal],[data-zmgrep]')) return zmClick(e);
    const fb = t.closest('[data-dcf]'); if(fb){ dcState.f = fb.dataset.dcf; return renderDataCenter(); }
    const rr = t.closest('[data-dcrow]'); if(rr){ dcState.open = dcState.open === rr.dataset.dcrow ? '' : rr.dataset.dcrow; return renderDataCenter(); }
    if(t.closest('[data-dcreload]')){ dcNames = null; return renderDataCenter(true); }
    const targetOf = btn => {
      if(btn.dataset.to) return btn.dataset.to;
      const row = btn.closest('.dc-row, .mx-row'); const inp = row && row.querySelector('.dc-in, [data-mxren-in]');
      return inp ? String(inp.value || '').replace(/\s+/g, ' ').trim() : '';
    };
    const al = t.closest('[data-dcal], [data-dcsal]');
    if(al){
      const from = al.dataset.dcal || al.dataset.dcsal, to = targetOf(al);
      if(!to){ showDialog('warn','نام مقصد لازم است','نام اصلی را در کادر بنویسید یا از فهرست انتخاب کنید.'); return; }
      if(nameKeyRaw(to) === nameKeyRaw(from)){ showDialog('warn','همان نام است','نام مقصد با همین نام یکی است.'); return; }
      if(NAME_ALIAS.has(nameKeyRaw(to))){ showDialog('warn','مقصد خودش مستعار است','«' + to + '» نام مستعارِ «' + canonicalName(to) + '» است؛ نام اصلی را انتخاب کنید.'); return; }
      const ok = await askConfirm('نام مستعار', '«' + from + '» نام مستعارِ «' + to + '» شود؟\n\nهر دو نام یکی حساب می‌شوند، با هر دو می‌شود وارد شد و رکوردی تغییر نمی‌کند. هر وقت بخواهید برمی‌گردد.', 'ثبت نام مستعار');
      if(!ok) return;
      /* مستعارهای نام قدیمی هم به نام اصلی تازه وصل می‌شوند */
      aliasPairs = aliasPairs.filter(x => nameKeyRaw(x.a) !== nameKeyRaw(from))
        .map(x => nameKeyRaw(x.b) === nameKeyRaw(from) ? {a: x.a, b: to} : x);
      aliasPairs.push({a: from, b: to});
      try{ await aliasSave(); }catch(err){ showDialog('err','ثبت نشد', friendlyErr(err)); return; }
      dcState.open = '';
      showDialog('ok','ثبت شد','از این پس «' + from + '» همان «' + to + '» است.');
      return renderDataCenter();
    }
    const un = t.closest('[data-dcunal]');
    if(un){
      const a = un.dataset.dcunal;
      aliasPairs = aliasPairs.filter(x => nameKeyRaw(x.a) !== nameKeyRaw(a));
      try{ await aliasSave(); }catch(err){ showDialog('err','انجام نشد', friendlyErr(err)); return; }
      return renderDataCenter();
    }
    const rp = t.closest('[data-dcrep]');
    if(rp){
      const from = rp.dataset.dcrep, to = targetOf(rp);
      if(!to){ showDialog('warn','نام مقصد لازم است','نام تازه را در کادر بنویسید یا از فهرست انتخاب کنید.'); return; }
      if(to === from) return;
      const ok = await askConfirm('جایگزینی کامل', '«' + from + '» در همهٔ گزارش‌ها، فعالیت‌ها، اسناد اداری، کارگری و فهرست‌ها به «' + to + '» تغییر کند؟\n\nاین کار برگشت‌پذیر نیست.', 'جایگزین کن');
      if(!ok) return;
      rp.disabled = true; const l0 = rp.innerHTML; rp.textContent = 'در حال جایگزینی…';
      try{
        const r = await renameEverywhere(from, to);
        try{ await savePersonRename(from, to); }catch(e2){}
        try{ await ctrRetire(from, to); }catch(e2){}
        aliasPairs = aliasPairs.filter(x => nameKeyRaw(x.a) !== nameKeyRaw(from)).map(x => nameKeyRaw(x.b) === nameKeyRaw(from) ? {a: x.a, b: to} : x);
        try{ await aliasSave(); }catch(e2){}
        dcNames = null; dcState.open = '';
        showDialog('ok','جایگزین شد', r.n ? toFa(r.n) + ' رکورد از «' + from + '» به «' + to + '» تغییر کرد.' + ((r.errs || []).length ? '\n\n' + r.errs.join('\n') : '')
          : 'رکوردی با نام «' + from + '» پیدا نشد.');
      }catch(err){ showDialog('err','جایگزین نشد', friendlyErr(err)); rp.disabled = false; rp.innerHTML = l0; return; }
      return renderDataCenter(true);
    }
    const no = t.closest('[data-dcno]');
    if(no){
      try{ saveLink(no.dataset.dcno, no.dataset.b, false); await commitDecisions(); }catch(err){}
      return renderDataCenter();
    }
  }
  /* اگر نام قدیمی یک کاربر سامانه است، ردیف کاربری‌اش هم تغییر نام می‌دهد */
  async function savePersonRename(from, to){
    const old = (peopleRows || []).find(p => p.name === from);
    if(!old) return;
    const exists = (peopleRows || []).some(p => p.name === to);
    if(exists) return;
    await supaFetch('people?name=eq.' + encodeURIComponent(from), {method:'PATCH', body:{name: to}});
    try{ await loadPeople(true); }catch(e){}
  }

