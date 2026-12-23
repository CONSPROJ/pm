  /* ====== پیشرفت تخصص‌ها در فضاها: داده و حساب (صفحه‌اش: progress-page.js) ======
     برای هر تخصص (گچ‌کاری، کاشی، برق…) درصد پیشرفت در هر طبقه، و اگر لازم
     بود در هر محل سطح ۱ (واحد یا محل دیگر طبقه).
       «پیشرفت تخصص»      تخصص¦کد طبقه¦محل¦{"p":۷۵,"d":"۱۴۰۵/۰۷/۲۵","by":"…"}   (محل خالی = کل طبقه)
       «محدودهٔ پیمانکار»  پیمانکار¦تخصص¦{"f":["5","6"]}
     درصد طبقه: اگر برای محل‌هایش عدد ثبت شده، میانگین همهٔ محل‌های طبقه (محل
     بی‌عدد = عدد کل طبقه یا صفر)؛ وگرنه عدد کل طبقه. درصد پیمانکار: میانگین
     طبقه‌های محدوده‌اش در همان تخصص. */
  const PG_KIND = 'پیشرفت تخصص', PGA_KIND = 'محدودهٔ پیمانکار';
  const pg = {v: new Map(), a: [], sk: ''};
  const pgKey = (s, f, l) => s + '¦' + f + '¦' + (l || '');
  function pgLoad(lists){
    pg.v.clear(); pg.a = [];
    /* نام‌های هم‌ارز (گچ‌کاری / گچ کاری) یک تخصص‌اند: اولین نام می‌ماند و درصد تازه‌تر برنده است */
    const nm = new Map(), cn = v => { v = String(v || '').trim(); const k = normName(v); if(!k) return v; if(!nm.has(k)) nm.set(k, v); return nm.get(k); };
    try{ const sl = document.getElementById('skillList'); if(sl) Array.from(sl.options).forEach(o => cn(o.value)); }catch(e){}
    ((lists && lists[PG_KIND]) || []).forEach(v => { const p = String(v).split('¦'); if(p.length < 4) return; try{ const o = JSON.parse(p.slice(3).join('¦')) || {}, k = pgKey(cn(p[0]), p[1], p[2]), o0 = pg.v.get(k);
      if(!o0 || String(toEn(o.d || '')) >= String(toEn(o0.d || ''))) pg.v.set(k, o); }catch(e){} });
    ((lists && lists[PGA_KIND]) || []).forEach(v => { const p = String(v).split('¦'); if(p.length < 3) return; try{ const o = JSON.parse(p.slice(2).join('¦')) || {}; pg.a.push({c: p[0], s: cn(p[1]), f: Array.isArray(o.f) ? o.f.map(String) : []}); }catch(e){} });
  }
  window.pgLoad = pgLoad;
  const pgCanE = () => { try{ return canAny('sp.prog'); }catch(e){ return false; } };
  const pgVal = (s, f, l) => { const o = pg.v.get(pgKey(s, f, l)); return o && o.p != null ? +o.p : null; };
  function pgFloor(s, fk){
    const L1 = spL1(fk), base = pgVal(s, fk, '');
    const any = L1.some(o => pgVal(s, fk, o.v) != null);
    if(!any) return base == null ? 0 : base;
    return L1.reduce((a, o) => { const v = pgVal(s, fk, o.v); return a + (v != null ? v : (base || 0)); }, 0) / L1.length;
  }
  function pgSkills(){
    const S = new Set(); pg.v.forEach((o, k) => S.add(k.split('¦')[0])); pg.a.forEach(x => S.add(x.s));
    return Array.from(S).filter(Boolean).sort((a, b) => a.localeCompare(b, 'fa'));
  }
  const pgAvg = (s, fl) => fl.length ? fl.reduce((a, f) => a + pgFloor(s, f), 0) / fl.length : 0;
  function pgSkillPct(s){ return pgAvg(s, spFloors().map(f => f.key)); }
  window.pgAllPct = () => { try{ const S0 = pgSkills(); return S0.length ? Math.round(S0.reduce((t, x) => t + pgSkillPct(x), 0) / S0.length) : null; }catch(e){ return null; } };
  function pgCtrPct(c, s){ const A = pg.a.filter(x => normName(x.c) === normName(c) && (!s || x.s === s)); if(!A.length) return null;
    let n = 0, t = 0; A.forEach(x => { const fl = x.f.length ? x.f : spFloors().map(f => f.key); fl.forEach(f => { t += pgFloor(x.s, f); n++; }); }); return n ? t / n : 0; }
  window.pgCtrPct = pgCtrPct;
  /* یک تخصص، یک درصد در همه‌جا: نام هر تخصص به نامِ فهرست «تخصص» برمی‌گردد (گچ‌کاری = گچ کاری)،
     و فعالیت اجرایی‌ای که نامش یک تخصص را دارد («گچ‌کاری طبقهٔ ۳») درصدش را از همین پیشرفت می‌گیرد */
  function skAll(){
    const S = new Map(), add = v => { v = String(v || '').replace(/\s+/g, ' ').trim(); if(!v) return; const k = normName(v); if(k && !S.has(k)) S.set(k, v); };
    try{ const sl = document.getElementById('skillList'); if(sl) Array.from(sl.options).forEach(o => add(o.value)); }catch(e){}
    pg.v.forEach((o, k) => add(k.split('¦')[0])); pg.a.forEach(x => add(x.s));
    return S;
  }
  function skCanon(v){ v = String(v || '').replace(/\s+/g, ' ').trim(); if(!v) return ''; return skAll().get(normName(v)) || v; }
  window.skCanon = skCanon;
  const TKS_C = {sig: '', m: new Map()};
  function tkSkillOf(r){
    const t = ' ' + normName(pick(r,T.title) || '') + ' '; if(t.length < 4) return '';
    const sig = pg.v.size + ':' + pg.a.length; if(TKS_C.sig !== sig){ TKS_C.sig = sig; TKS_C.m.clear(); }
    if(TKS_C.m.has(t)) return TKS_C.m.get(t);
    let best = '', bl = 0;
    /* همهٔ تخصص‌های پروژه (فهرست تخصص‌ها، پرونده‌ها و پیشرفت‌ها)، نه فقط آن‌هایی که درصد دارند */
    let SK = []; try{ SK = Array.from(skAll().values()); }catch(e){ SK = pgSkills(); }
    SK.forEach(s => { const k = normName(s); if(k.length >= 3 && k.length > bl && t.indexOf(k) !== -1){ best = s; bl = k.length; } });
    TKS_C.m.set(t, best); return best;
  }
  function tkSkillPg(r){
    if(!r || r.__adm) return null;
    const s = tkSkillOf(r); if(!s) return null;
    let fl = []; try{ fl = taskFloorKeysOf(r); }catch(e){}
    const F = spFloors().map(f => f.key); fl = fl.filter(k => F.indexOf(k) !== -1);
    if(!fl.length) return null;
    const has = fl.some(f => pgVal(s, f, '') != null || spL1(f).some(o => pgVal(s, f, o.v) != null));
    return {s, fl, p: Math.round(pgAvg(s, fl)), has};
  }
  window.tkSkillPg = tkSkillPg;
  /* درصد یک فعالیت اجرایی: پیشرفت تخصص (اگر ثبت شده)، وگرنه آخرین درصد خود فعالیت */
  function tkPctNow(r, id){
    try{ const L = tkSkillPg(r); if(L && L.has) return L.p; }catch(e){}
    const c = tpNow(id); return c && c.p != null ? +c.p : null;
  }
  window.tkPctNow = tkPctNow;
  /* تخصص‌هایی که در یک طبقه درصد یا محدودهٔ پیمانکار دارند */
  function pgFloorSkills(fk){
    return pgSkills().filter(s => pgVal(s, fk, '') != null || spL1(fk).some(o => pgVal(s, fk, o.v) != null) || pg.a.some(x => x.s === s && (!x.f.length || x.f.indexOf(fk) !== -1)));
  }
  window.pgFloorSkills = pgFloorSkills;
  window.pgFloorPct = (s, fk) => pgFloor(s, fk);
  const pgBar = (p, cls) => '<span class="pg-bar' + (cls ? ' ' + cls : '') + '"><i style="width:' + Math.max(0, Math.min(100, p)) + '%"></i></span><b class="pg-n">' + toFa(Math.round(p)) + '٪</b>';
  async function pgSave(s, f, l, p){
    const k = pgKey(s, f, l);
    const o = p == null ? null : {p, d: todayShamsi(), by: activeUserName()};
    await recSave(PG_KIND, k, o);
    if(o) pg.v.set(k, o); else pg.v.delete(k);
    try{ clearNetCache(); }catch(e){}
  }
  async function pgSaveA(c, s, fl){
    const k = c + '¦' + s;
    await recSave(PGA_KIND, k, fl ? {f: fl} : null);
    pg.a = pg.a.filter(x => !(normName(x.c) === normName(c) && x.s === s));
    if(fl) pg.a.push({c, s, f: fl});
    try{ clearNetCache(); }catch(e){}
  }
  /* تغییر نام یا یکی کردن تخصص: درصدها و محدوده‌ها هم به نام تازه می‌روند */
  async function pgRenameSkill(oldN, newN){
    const kO = normName(oldN); if(!kO || !newN) return;
    for(const kind of [PG_KIND, PGA_KIND]){
      let rows = []; try{ rows = await supaFetch('lists?kind=eq.' + encodeURIComponent(kind) + '&select=value') || []; }catch(e){ continue; }
      if(!Array.isArray(rows)) continue;
      const si = kind === PG_KIND ? 0 : 1, put = [], del = [];
      rows.forEach(rw => { const a = String(rw.value).split('¦'); if(a.length > si && normName(a[si]) === kO){ del.push(rw.value); a[si] = newN; put.push({kind, value: a.join('¦')}); } });
      if(put.length){ try{ await listsPut(put, 'ignore'); }catch(e){ continue; } }
      const keep = new Set(put.map(x => x.value)); for(const v of del){ if(!keep.has(v)) try{ await listsDel(kind, {eq: v}); }catch(e){} }
    }
    const V = new Map(); pg.v.forEach((o, k) => { const a = k.split('¦'); if(normName(a[0]) === kO) a[0] = newN; V.set(a.join('¦'), o); }); pg.v = V;
    pg.a.forEach(x => { if(normName(x.s) === kO) x.s = newN; });
    if(normName(pg.sk) === kO) pg.sk = newN;
  }
  window.pgRenameSkill = pgRenameSkill;
  /* ثبت یک درصد برای چند طبقهٔ یک تخصص (از درصد فعالیت اجرایی) */
  async function pgSetFloors(sk, fl, p){
    for(const f of fl){ if(pgVal(sk, f, '') === p && !spL1(f).some(o => pgVal(sk, f, o.v) != null)) continue; await pgSave(sk, f, '', p); }
  }
  window.pgSetFloors = pgSetFloors;
  window.pgSaveOne = (s, f, l, p) => pgSave(s, f, l, p);
  window.spL1 = spL1;
  /* درصد پیشرفت روی کارت پیمانکار */
  window.pgCtrHtml = c => {
    const A = pg.a.filter(x => normName(x.c) === normName(c)); if(!A.length) return '';
    return '<div class="pg-cc"><div class="rc-title">پیشرفت کار در محدوده</div>' + A.map(x => '<div class="pg-c"><span class="pg-cx"><b>' + esc(x.s) + '</b><small>' + (x.f.length ? x.f.map(f => { const fl = spFloors().find(y => y.key === f); return esc(fl ? fl.label : f); }).join('، ') : 'همهٔ طبقات') + '</small></span>' + pgBar(pgCtrPct(x.c, x.s)) + '</div>').join('') + '</div>';
  };
