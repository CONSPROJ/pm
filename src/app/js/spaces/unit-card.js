  /* ====== تیپ واحد ======
     هر تیپ: نام (مثلاً «تیپ A»)، نوع (دو خوابه…)، متراژ و اجزای واحد. با
     انتخاب چند واحد و «اعمال گروهی»، نوع و متراژ و اجزای همان تیپ روی همهٔ
     آن‌ها می‌نشیند؛ واحدی که بعداً اجزایش جدا عوض شود، همان را نگه می‌دارد.
       «تیپ واحد»  نام¦{"ty","area","parts":[…]} */
  const SP_TYPE_KIND = 'تیپ واحد';
  const spTypes = new Map();
  const spt = {open: '', sel: new Set(), saving: false};
  function spTypeLoad(lists){
    spTypes.clear();
    ((lists && lists[SP_TYPE_KIND]) || []).forEach(v => { const s = String(v), i = s.indexOf('¦'); if(i < 1) return; try{ spTypes.set(s.slice(0, i).trim(), JSON.parse(s.slice(i + 1)) || {}); }catch(e){} });
  }
  const spTypeOf = u => { const o = sp.units.get(u); return o && o.tp && spTypes.get(o.tp) ? o.tp : ''; };
  function spTypesHtml(){
    const ed = spCanE(), T = Array.from(spTypes.entries());
    let h = '<div class="sp-sh">تیپ‌های واحد <em>اجزا، نوع و متراژ هر تیپ؛ با اعمال گروهی روی چند واحد می‌نشیند</em></div>';
    h += '<div class="spt-ls">' + T.map(([n, o]) => {
      const units = []; sp.units.forEach((x, u) => { if(x && x.tp === n) units.push(u); });
      const op = spt.open === n;
      return '<div class="spt' + (op ? ' op' : '') + '"><button type="button" class="spt-h" data-sptop="' + esc(n) + '"><b>' + esc(n) + '</b><small>' + esc([o.ty, o.area ? toFa(o.area) + ' m²' : '', toFa((o.parts || []).length) + ' جزء'].filter(Boolean).join(' · ')) + '</small>'
        + '<span class="spt-n">' + toFa(units.length) + ' واحد</span><span class="sp-ar"></span></button>'
        + (op ? spTypeForm(n, o) : '') + '</div>';
    }).join('') + '</div>';
    if(ed) h += spt.open === '\u0000new' ? '<div class="spt op">' + spTypeForm('', {parts: (sp.parts.get('*') || SP_PART0).slice()}) + '</div>' : '<button type="button" class="pg-lk" data-sptnew="1">+ تیپ تازه</button>';
    return h;
  }
  function spTypeForm(n, o){
    const ed = spCanE(), ro = ed ? '' : ' readonly';
    let h = '<div class="spt-f" data-sptf="' + esc(n) + '"><div class="wh-g"><label class="te-f"><u>نام تیپ</u><input type="text" data-sptk="n" value="' + esc(n) + '" placeholder="مثلاً تیپ A"' + ro + '></label>'
      + '<label class="te-f"><u>نوع واحد</u><input type="text" data-sptk="ty" data-list="spTyList" value="' + esc(o.ty || '') + '" placeholder="مثلاً دو خوابه"' + ro + '></label>'
      + '<label class="te-f"><u>متراژ (m²)</u><input type="text" inputmode="decimal" data-sptk="area" value="' + esc(o.area ? toFa(o.area) : '') + '"' + ro + '></label></div>'
      + '<div class="te-f"><u>اجزای واحد</u>' + spTagsHtml('tparts', o.parts || [], ed, 'spSubList', 'مثلاً سرویس بهداشتی') + '</div>';
    if(ed) h += '<div class="wh-foot">' + (n ? '<button type="button" class="mini dng" data-sptdel="' + esc(n) + '">حذف تیپ</button>' : '<button type="button" class="mini" data-sptop="">انصراف</button>') + '<button type="button" class="send rf-go" data-sptsave="1">ثبت تیپ</button></div>';
    if(n && ed){
      /* اعمال گروهی: انتخاب واحدها، طبقه‌به‌طبقه */
      h += '<div class="spt-b"><div class="sp-sh">اعمال روی واحدها <em>' + toFa(spt.sel.size) + ' انتخاب‌شده</em></div><div class="spt-fl">'
        + spFloors().filter(f => (f.units || []).length).map(f => '<div class="spt-r"><button type="button" class="spt-fk" data-sptfl="' + esc(f.key) + '" title="همهٔ واحدهای این طبقه">' + esc(f.label) + '</button>'
          + f.units.map(u => { const t = spTypeOf(u); return '<button type="button" class="spt-u' + (spt.sel.has(u) ? ' on' : '') + (t === n ? ' is' : t ? ' ot' : '') + '" data-sptu="' + esc(u) + '" title="' + esc(t ? 'تیپ فعلی: ' + t : 'بدون تیپ') + '">' + toFa(u) + '</button>'; }).join('') + '</div>').join('')
        + '</div><div class="wh-foot"><button type="button" class="mini" data-sptclr="1">پاک کردن انتخاب</button><button type="button" class="send rf-go" data-sptapply="' + esc(n) + '"' + (spt.sel.size && !spt.saving ? '' : ' disabled') + '>' + (spt.saving ? 'در حال ثبت…' : 'اعمال تیپ روی ' + toFa(spt.sel.size) + ' واحد') + '</button></div></div>';
    }
    return h + '</div>';
  }
  document.addEventListener('click', async e => {
    const host = document.getElementById('spArea'); if(!host || !host.contains(e.target)) return;
    const t = e.target;
    const op = t.closest('[data-sptop]'); if(op){ const n = op.dataset.sptop; spt.open = spt.open === n ? '' : n; spt.sel.clear(); spRender(); return; }
    if(t.closest('[data-sptnew]')){ spt.open = '\u0000new'; spRender(); return; }
    const u = t.closest('[data-sptu]'); if(u){ const k = u.dataset.sptu; if(spt.sel.has(k)) spt.sel.delete(k); else spt.sel.add(k); spRender(); return; }
    const fl = t.closest('[data-sptfl]'); if(fl){ const f = spFloors().find(x => x.key === fl.dataset.sptfl); if(f){ const all = f.units.every(x => spt.sel.has(x)); f.units.forEach(x => { if(all) spt.sel.delete(x); else spt.sel.add(x); }); } spRender(); return; }
    if(t.closest('[data-sptclr]')){ spt.sel.clear(); spRender(); return; }
    if(t.closest('[data-sptsave]')){
      const f = t.closest('.spt-f'), old = f.dataset.sptf, v = k => (f.querySelector('[data-sptk="' + k + '"]') || {}).value || '';
      const n = v('n').trim(); if(!n){ showDialog('warn', 'نام تیپ', 'نام تیپ را بنویسید.'); return; }
      const ar = parseFloat(toEn(v('area')).replace(/[,٬\s]/g, ''));
      const o = {ty: v('ty').trim(), area: isFinite(ar) && ar > 0 ? ar : '', parts: spTagsRead(f.querySelector('[data-pjtags="tparts"]'))};
      try{
        if(old && old !== n){ await spSaveRow(SP_TYPE_KIND, old, null); spTypes.delete(old); }
        await spSaveRow(SP_TYPE_KIND, n, JSON.stringify(o)); spTypes.set(n, o);
        /* واحدهای این تیپ نوع و متراژ تازه را می‌گیرند */
        const L = []; sp.units.forEach((x, k) => { if(x && (x.tp === n || (old && x.tp === old))) L.push(k); });
        if(L.length) await spApplyType(n, L);
        spt.open = n; spRender();
      }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const dl = t.closest('[data-sptdel]'); if(dl){
      if(!(await askConfirm('حذف تیپ', 'تیپ «' + dl.dataset.sptdel + '» حذف شود؟ واحدها نوع و متراژشان را نگه می‌دارند.', 'حذف'))) return;
      try{ await spSaveRow(SP_TYPE_KIND, dl.dataset.sptdel, null); spTypes.delete(dl.dataset.sptdel); spt.open = ''; spRender(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const ap = t.closest('[data-sptapply]'); if(ap && spt.sel.size && !spt.saving){
      spt.saving = true; spRender();
      try{ await spApplyType(ap.dataset.sptapply, Array.from(spt.sel)); spt.sel.clear(); spt.saving = false; spRender(); showDialog('ok', 'ثبت شد', 'تیپ روی واحدها اعمال شد.'); }
      catch(err){ spt.saving = false; spRender(); showDialog('err', 'ثبت نشد', friendlyErr(err)); }
    }
  });
  async function spApplyType(n, units){
    const T = spTypes.get(n) || {};
    const rows = [];
    units.forEach(u => { const o = Object.assign({}, sp.units.get(u) || {}, {tp: n}); if(T.ty) o.ty = T.ty; if(T.area) o.area = T.area; sp.units.set(u, o); rows.push({kind: SP_UNIT_KIND, value: u + '¦' + JSON.stringify(o)}); });
    const pre = units.map(u => u + '¦'), parts = units.filter(u => sp.parts.has(u));
    await listsSwap(SP_UNIT_KIND, pre, rows.map(x => x.value));
    if(parts.length){ await listsSwap(SP_PART_KIND, parts.map(u => u + '¦'), []); parts.forEach(u => sp.parts.delete(u)); }
    try{ clearNetCache(); }catch(e){}
    try{ spLists(); }catch(e){}
  }

  /* ====== شناسنامهٔ فضا ======
     هر طبقه و هر محل (واحد، لابی، موتورخانه…) یک شناسنامه دارد، جدا از متره و سفارش‌گذاری:
     مساحت‌ها؛ کارهای اجرایی هر تخصص با پیمانکار، درصد پیشرفت (همان عدد «پیشرفت تخصص» که
     همه‌جا دیده می‌شود)، مقدار کار، برنامهٔ شروع و پایان و پیوند به صورت وضعیت و فعالیت؛ و از
     گزارش روزانه روزهای حضور، نفر‌روز و راندمان هر پیمانکار در همان فضا.
       «بستهٔ کار فضا»  تخصص¦طبقه¦محل¦{"c":پیمانکار,"q":مقدار,"u":واحد,"b":شروع,"e":پایان,"r":[پیوندها],"n":یادداشت} */
  const SPW_KIND = 'بستهٔ کار فضا';
  const spw = {m: new Map()};
  function spwLoad(lists){
    spw.m.clear();
    ((lists && lists[SPW_KIND]) || []).forEach(v => { const p = String(v).split('¦'); if(p.length < 4) return;
      try{ spw.m.set(pgKey(skCanon(p[0]), p[1], p[2]), JSON.parse(p.slice(3).join('¦')) || {}); }catch(e){} });
  }
  window.spwLoad = spwLoad;
  const spwCanE = () => { try{ return pgCanE() || spCanE(); }catch(e){ return false; } };
  async function spwSave(s, f, l, o){
    const k = pgKey(s, f, l);
    const v = {}; ['c','q','u','b','e','n'].forEach(x => { if(o[x]) v[x] = o[x]; }); if(o.r && o.r.length) v.r = o.r;
    const on = Object.keys(v).length > 0; await recSave(SPW_KIND, k, on ? v : null);
    if(on) spw.m.set(k, v); else spw.m.delete(k);
    try{ clearNetCache(); }catch(e){}
  }
  const spwN = v => { const n = parseFloat(toEn(String(v == null ? '' : v)).replace(/[^\d.]/g, '')); return isFinite(n) ? n : 0; };
  const spwF = n => { const r = Math.round(n * 10) / 10; return toFa(Number.isInteger(r) ? r : r.toFixed(1)); };
  const spwLocK = v => normName(toEn(String(v || '')).replace(/^\s*واحد\s*/, ''));
  const spwLocEq = (a, loc) => { const A = spwLocK(a), L = spwLocK(loc); return !!A && !!L && (A === L || (L.length >= 3 && A.indexOf(L) !== -1)); };
  const spwLocLb = (fk, loc) => { if(!loc) return floorLabel(fk); const o = spL1(fk).find(x => x.v === loc); return o ? o.t : loc; };
  /* مساحت هر محل سطح ۱: واحد از کارت واحد (یا جمع اجزا)، بقیه از شناسنامهٔ همان فضا */
  function spwArea(fk, o){
    if(o.unit){ const u = sp.units.get(o.v) || {}; if(+u.area) return +u.area; if(+spPP('U ' + o.v).a) return +spPP('U ' + o.v).a; return spPartsOf(o.v).reduce((a, x) => a + (+spPP(o.v + '/' + x).a || 0), 0); }
    return +spPP('F ' + fk + '/' + o.v).a || 0;
  }
  /* کارهای اجرایی یک فضا: هر تخصصی که در آن درصد، محدودهٔ پیمانکار یا شناسنامهٔ کار دارد */
  function spwList(fk, loc){
    const S = new Set();
    pgSkills().forEach(s => { if(loc ? (pgVal(s, fk, loc) != null || pgVal(s, fk, '') != null) : (pgVal(s, fk, '') != null || spL1(fk).some(o => pgVal(s, fk, o.v) != null))) S.add(s); });
    pg.a.forEach(x => { if(!x.f.length || x.f.indexOf(fk) !== -1) S.add(x.s); });
    spw.m.forEach((o, k) => { const p = k.split('¦'); if(p[1] === fk && (!loc || p[2] === loc)) S.add(p[0]); });
    return Array.from(S).filter(Boolean).map(s => spwPkg(s, fk, loc)).sort((a, b) => (a.p >= 100) - (b.p >= 100) || b.p - a.p || a.s.localeCompare(b.s, 'fa'));
  }
  function spwPkg(s, fk, loc){
    const o = spw.m.get(pgKey(s, fk, loc || '')) || {};
    let p = 0;
    if(loc){ const v = pgVal(s, fk, loc), b = pgVal(s, fk, ''); p = v != null ? v : (b || 0); } else p = pgFloor(s, fk);
    const cs = new Set();
    if(o.c) cs.add(o.c);
    if(!loc) spw.m.forEach((x, k) => { const q = k.split('¦'); if(q[0] === s && q[1] === fk && x.c) cs.add(x.c); });
    if(!cs.size) pg.a.forEach(x => { if(x.s === s && (!x.f.length || x.f.indexOf(fk) !== -1)) cs.add(x.c); });
    let acts = [];
    try{ acts = (tasksAll || []).filter(r => !r.__adm && tkSkillOf(r) === s && (taskFloorKeysOf(r) || []).indexOf(fk) !== -1)
      .map(r => ({k: 'task', id: String(pick(r,T.id) || ''), t: String(pick(r,T.title) || '')})).filter(r => r.id); }catch(e){}
    return {s, fk, loc: loc || '', p: Math.max(0, Math.min(100, +p || 0)), c: Array.from(cs), o, acts};
  }
  /* برنامه و تأخیر: پیشرفت مورد انتظار امروز (خطی میان شروع و پایان) در برابر پیشرفت واقعی */
  function spwSched(x){
    const b = x.o.b ? faToDate(x.o.b) : null, e = x.o.e ? faToDate(x.o.e) : null;
    if(!b || !e || e <= b) return null;
    const t = faToDate(todayShamsi()), D = 86400000, dur = (e - b) / D;
    const el = Math.max(0, Math.min(dur, (t - b) / D)), exp = el / dur * 100, lagD = Math.round((exp - x.p) / 100 * dur);
    let st, cls;
    if(x.p >= 100){ st = 'تمام‌شده'; cls = 'ok'; }
    else if(t < b){ st = toFa(Math.round((b - t) / D)) + ' روز تا شروع'; cls = 'mu'; }
    else if(t > e){ st = toFa(Math.round((t - e) / D)) + ' روز از پایان برنامه گذشته'; cls = 'bad'; }
    else if(lagD > 2 && exp - x.p > 5){ st = toFa(lagD) + ' روز عقب از برنامه'; cls = 'warn'; }
    else if(lagD < -2){ st = toFa(-lagD) + ' روز جلوتر از برنامه'; cls = 'ok'; }
    else{ st = 'طبق برنامه'; cls = 'ok'; }
    let fin = null;
    if(x.p > 0 && x.p < 100 && t > b){ const rate = x.p / ((t - b) / D); fin = new Date(t.getTime() + (100 - x.p) / rate * D); }
    return {b, e, t, dur, exp, st, cls, fin, late: cls === 'bad' || cls === 'warn', slip: fin && fin > e ? Math.round((fin - e) / D) : 0};
  }
  /* حضور پیمانکاران در این فضا از گزارش روزانه */
  function spwRowLoc(r, fk){
    const z = String(pick(r,F.zone) || '').trim(); if(!z) return null;
    let p; try{ p = slParse(z); }catch(e){ return null; }
    if((p.fs || []).indexOf(fk) === -1) return null;
    if(p.per) return p.per[fk] || '';
    return p.raw ? z : (p.l1 || '');
  }
  function spwPresence(D, fk, loc){
    const C = new Map(), days = new Set(); let md = 0;
    ((D && D.rows) || []).forEach(r => {
      const l = spwRowLoc(r, fk); if(l == null) return;
      if(loc && !spwLocEq(l, loc)) return;
      const dk = dayKey(pick(r,F.date) || ''); if(!dk) return;
      let n = 1; try{ n = Math.max(1, slParse(String(pick(r,F.zone) || '')).fs.length); }catch(e){}
      const m = ktMen(r) / n, c = ktCtrName(String(pick(r,F.contractor) || '').trim() || 'نامشخص');
      const y = C.get(c) || {days: new Set(), md: 0, first: dk, last: dk, acts: new Set(), locs: new Set()};
      y.days.add(dk); y.md += m; if(dk < y.first) y.first = dk; if(dk > y.last) y.last = dk;
      const a = String(pick(r,F.activity) || '').trim(); if(a) y.acts.add(a);
      if(!loc && l && !(l === String(pick(r,F.zone) || '').trim())) y.locs.add(l);
      C.set(c, y); days.add(dk); md += m;
    });
    return {C, days, md};
  }
