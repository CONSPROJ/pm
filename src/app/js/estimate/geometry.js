  /* ====== جدول اشتال: وزن واحد طول (kg/m) ====== */
  const QT_STEEL = (function(){
    const T = new Map(), add = (k, w, g) => T.set(k, {w: Math.round(w * 1000) / 1000, g});
    [[80,6],[100,8.1],[120,10.4],[140,12.9],[160,15.8],[180,18.8],[200,22.4],[220,26.2],[240,30.7],[270,36.1],[300,42.2],[330,49.1],[360,57.1],[400,66.3],[450,77.6],[500,90.7],[550,106],[600,122]].forEach(([h, w]) => add('IPE ' + h, w, 'تیرآهن IPE'));
    [[100,16.7],[120,19.9],[140,24.7],[160,30.4],[180,35.5],[200,42.3],[220,50.5],[240,60.3],[260,68.2],[280,76.4],[300,88.3],[320,97.6],[340,105],[360,112],[400,125],[450,140],[500,155],[600,178]].forEach(([h, w]) => add('HEA ' + h, w, 'هاش HEA'));
    [[100,20.4],[120,26.7],[140,33.7],[160,42.6],[180,51.2],[200,61.3],[220,71.5],[240,83.2],[260,93],[280,103],[300,117],[320,127],[340,134],[360,142],[400,155],[450,171],[500,187],[600,212]].forEach(([h, w]) => add('HEB ' + h, w, 'هاش HEB'));
    [[50,5.59],[65,7.09],[80,8.64],[100,10.6],[120,13.4],[140,16],[160,18.8],[180,22],[200,25.3],[220,29.4],[240,33.2],[260,37.9],[280,41.8],[300,46.2],[320,59.5],[350,60.6],[380,63.1],[400,71.8]].forEach(([h, w]) => add('UNP ' + h, w, 'ناودانی UNP'));
    [[20,3],[25,3],[30,3],[30,4],[35,4],[40,4],[40,5],[45,5],[50,5],[50,6],[60,6],[60,8],[70,7],[80,8],[90,9],[100,10],[120,12],[150,15]].forEach(([b, t]) => add('L ' + b + '×' + t, (2 * b - t) * t * 0.00785, 'نبشی'));
    [[6,0.222],[8,0.395],[10,0.617],[12,0.888],[14,1.21],[16,1.58],[18,2],[20,2.47],[22,2.98],[25,3.85],[28,4.83],[32,6.31]].forEach(([d, w]) => add('میلگرد Φ' + d, w, 'میلگرد'));
    [[20,1.5],[30,2],[40,2],[40,3],[50,3],[60,3],[70,4],[80,4],[100,4],[100,5],[120,5],[150,6],[200,8]].forEach(([b, t]) => add('قوطی ' + b + '×' + b + '×' + t, 4 * (b - t) * t * 0.00785, 'قوطی'));
    [[21.3,2.6],[26.9,2.6],[33.7,3.2],[42.4,3.2],[48.3,3.2],[60.3,3.6],[76.1,3.6],[88.9,4],[114.3,4.5],[168.3,5.6],[219.1,6.3]].forEach(([d, t]) => add('لوله ' + d + '×' + t, 0.02466 * (d - t) * t, 'لوله'));
    [3,4,5,6,8,10,12,15,20,25,30].forEach(t => T.set('ورق ' + t, {w: 7.85 * t, pl: 1, g: 'ورق (kg/m²)'}));
    return T;
  })();
  function qtStW(name){
    const k = toEn(String(name || '')).replace(/\s+/g, ' ').replace(/[xX*]/g, '×').trim();
    if(!k) return null;
    if(QT_STEEL.has(k)) return QT_STEEL.get(k);
    const u = k.toUpperCase(); for(const [kk, v] of QT_STEEL) if(kk.toUpperCase() === u) return v;
    let m;
    if((m = k.match(/^ورق\s*(\d+(?:\.\d+)?)/))) return {w: 7.85 * +m[1], pl: 1};
    if((m = k.match(/^(?:میلگرد|Φ|ø)\s*Φ?\s*(\d+(?:\.\d+)?)/i))) return {w: +m[1] * +m[1] / 162.2};
    if((m = k.match(/^قوطی\s*(\d+(?:\.\d+)?)×(\d+(?:\.\d+)?)×(\d+(?:\.\d+)?)/))) return {w: 2 * (+m[1] + +m[2] - 2 * +m[3]) * +m[3] * 0.00785};
    if((m = k.match(/^لوله\s*(\d+(?:\.\d+)?)×(\d+(?:\.\d+)?)/))) return {w: 0.02466 * (+m[1] - +m[2]) * +m[2]};
    if((m = k.match(/^L\s*(\d+)×(\d+)×(\d+(?:\.\d+)?)/i))) return {w: (+m[1] + +m[2] - +m[3]) * +m[3] * 0.00785};
    if((m = k.match(/^L\s*(\d+)×(\d+(?:\.\d+)?)/i))) return {w: (2 * +m[1] - +m[2]) * +m[2] * 0.00785};
    return null;
  }

  /* ====== محل: طبقه ← واحد / محل ← محل جزء ====== */
  const mqFl = fk => { const f = spFloors().find(x => x.key === fk); return f ? f.label : (fk || ''); };
  const mqZl = z => z ? (/^\d+$/.test(toEn(z)) ? 'واحد ' + toFa(z) : z) : '';
  const mqLocLb = o => [o.f ? mqFl(o.f) : 'کل پروژه', mqZl(o.z), o.s || ''].filter(Boolean).join(' · ');
  const mqUnder = (o, L) => (!L.f || o.f === L.f) && (!L.z || o.z === L.z) && (!L.s || o.s === L.s);
  function mqZones(fk){ let L = []; try{ L = spL1(fk).map(o => ({v: o.v, t: o.t, u: o.unit})); }catch(e){} const S = new Set(L.map(o => o.v));
    mq.b.forEach(e => { if(e.f === fk && e.z && !S.has(e.z)){ S.add(e.z); L.push({v: e.z, t: mqZl(e.z)}); } }); return L; }
  function mqParts(fk, z){ if(!z) return []; let L = []; try{ const o = spL1(fk).find(x => x.v === z); if(o && o.unit) L = spPartsOf(z).slice(); }catch(e){}
    const S = new Set(L); mq.b.forEach(e => { if(e.f === fk && e.z === z && e.s && !S.has(e.s)){ S.add(e.s); L.push(e.s); } }); return L; }
  const mqOpt = (v, t, on) => '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + esc(t) + '</option>';
  /* نوار محل: یکی برای همهٔ بخش‌ها */
  function mqLocBar(extra){
    const L = mq.loc, F = spFloors(), Z = L.f ? mqZones(L.f) : [], P = L.z ? mqParts(L.f, L.z) : [];
    return '<div class="mq-loc">'
      + '<label class="mq-f"><span>طبقه</span><select data-mqloc="f" data-nons="1"><option value="">کل پروژه</option>' + F.map(f => mqOpt(f.key, f.label, L.f === f.key)).join('') + '</select></label>'
      + '<label class="mq-f"><span>واحد / محل</span><select data-mqloc="z" data-nons="1"' + (L.f ? '' : ' disabled') + '><option value="">' + (L.f ? 'کل طبقه' : '—') + '</option>' + Z.map(o => mqOpt(o.v, o.t, L.z === o.v)).join('') + '</select></label>'
      + '<label class="mq-f"><span>محل جزء</span><select data-mqloc="s" data-nons="1"' + (L.z && P.length ? '' : ' disabled') + '><option value="">' + (L.z ? 'کل ' + esc(mqZl(L.z)) : '—') + '</option>' + P.map(p => mqOpt(p, p, L.s === p)).join('') + '</select></label>'
      + (extra || '') + '</div>';
  }

  /* ====== هندسهٔ داده پایه ====== */
  const mqOpDim = op => { const T = op.k && mq.o.get(op.k); return {w: mqHas(op.w) ? qtNum(op.w) : T ? qtNum(T.w) : 0, h: mqHas(op.h) ? qtNum(op.h) : T ? qtNum(T.h) : 0}; };
  const mqOpA = op => { const d = mqOpDim(op); return d.w * d.h * (mqHas(op.q) ? qtNum(op.q) : 1); };
  function mqGeo(e){
    const q = mqHas(e.q) ? qtNum(e.q) : 1, l = qtNum(e.l), w = qtNum(e.w), h = qtNum(e.h), t = e.t || 'wall';
    const g = {n: q, a: 0, d: 0, na: 0, v: 0, sf: 0, len: 0};
    if(t === 'wall'){ g.a = l * h * q; g.d = (e.op || []).reduce((s, o) => s + mqOpA(o), 0) * q; g.na = Math.max(0, g.a - g.d); g.v = g.na * w; g.sf = g.na; g.len = l * q; }
    else if(t === 'slab' || t === 'floor'){ g.a = l * w * q; g.na = g.a; g.v = g.a * h; g.len = 2 * (l + w) * q; g.sf = g.a; }
    else if(t === 'col'){ g.v = l * w * h * q; g.sf = 2 * (l + w) * h * q; g.a = g.sf; g.na = g.sf; g.len = h * q; }
    else if(t === 'beam'){ g.v = l * w * h * q; g.sf = (2 * h + w) * l * q; g.a = g.sf; g.na = g.sf; g.len = l * q; }
    else { g.a = l * (w || h) * q; g.na = g.a; g.v = l * w * h * q; g.sf = g.a; g.len = l * q; }
    return g;
  }
  const mqFloorNo = fk => { const m = toEn(mqFl(fk)).match(/-?\d+/); if(m) return m[0]; const i = spFloors().findIndex(x => x.key === fk); return ({GF: '0', B1: 'B1', B2: 'B2'})[fk] || (i >= 0 ? 'F' + i : '0'); };
  const MQ_TP = {wall: 'W', slab: 'S', floor: 'F', col: 'C', beam: 'B', oth: 'X'};
  function mqNextCode(t, fk){
    const pre = (MQ_TP[t] || 'X') + '-' + mqFloorNo(fk) + '-'; let mx = 0;
    mq.b.forEach(e => { const c = toEn(String(e.c || '')); if(c.indexOf(pre) === 0){ const n = parseInt(c.slice(pre.length), 10); if(n > mx) mx = n; } });
    return pre + String(mx + 1).padStart(2, '0');
  }
  const mqElsUnder = L => Array.from(mq.b.entries()).map(([id, e]) => Object.assign({id}, e)).filter(e => mqUnder(e, L));
  const mqSortEls = A => { const F = spFloors().map(f => f.key); return A.sort((a, b) => (F.indexOf(a.f) - F.indexOf(b.f)) || String(a.z || '').localeCompare(String(b.z || ''), 'fa', {numeric: true}) || String(a.s || '').localeCompare(String(b.s || ''), 'fa') || toEn(String(a.c || '')).localeCompare(toEn(String(b.c || '')), 'en', {numeric: true})); };

  /* ====== فهرست بها ====== */
  const mqDiscs = () => Array.from(mq.d.entries()).map(([id, d]) => Object.assign({id}, d)).sort((a, b) => String(a.n || '').localeCompare(String(b.n || ''), 'fa'));
  const mqItem = (did, c) => { const d = mq.d.get(did); return d && (d.it || []).find(x => String(x.c) === String(c)) || null; };
  const mqItLb = it => it ? [it.c ? toFa(it.c) : '', it.n || ''].filter(Boolean).join(' · ') : 'ردیف حذف شده';
  /* بها: اگر قرارداد ردیف هم‌کد در جدول بهایش دارد همان، وگرنه بهای فهرست بهای تخصص */
  function mqPrice(did, c, ct){
    if(ct){ try{ const r = (cbhOf(ct) || []).find(x => String(x.c || '') === String(c)); if(r && qtNum(r.p)) return qtNum(r.p); }catch(e){} }
    const it = mqItem(did, c); return it ? qtNum(it.p) : 0;
  }
  function mqContracts(){ return ((typeof adminAll !== 'undefined' && adminAll) || []).filter(a => a && a.kind === 'contract' && a.row).map(a => a.row); }
  /* درصد پیشرفت کار یک پیمانکار — بر پایهٔ مقادیر برآورد (متره) و مقادیر اجراشده در صورت‌وضعیت‌های متره
     برای هر قرارداد او و هر تخصص: برآورد = Σ مقدار × بها، اجراشده = Σ مقدار صورت‌وضعیت‌ها × بها (بی بها: نسبت مقدارها).
     سری زمانی: درصد تجمعی پس از هر صورت‌وضعیت (به ترتیب تاریخ). */
  window.ctrPrgData = async function(name){
    try{ await mqEnsure(); }catch(e){}
    const cts = mqContracts().filter(r => { try{ return sameEntity(ctrRawParty(r), name); }catch(e){ return false; } });
    if(!cts.length) return {none: 'ct'};
    const byId = new Map(cts.map(r => [String(pick(r, AD.id)), r]));
    const W = Array.from(mq.w.entries()).map(([id, w]) => Object.assign({id}, w)).filter(w => byId.has(String(w.ct || '')) && w.d);
    if(!W.length) return {none: 'w', nct: cts.length};
    const G = new Map(); W.forEach(w => { const k = w.ct + '|' + w.d; if(!G.has(k)) G.set(k, {ct: String(w.ct), d: w.d, ws: []}); G.get(k).ws.push(w); });
    let E = 0; const parts = [], ev = [];
    G.forEach(g => {
      const recs = mqRecs(g.d, {}), pr = new Map(recs.map(r => [r.id, mqPrice(g.d, r.i, g.ct)]));
      const useQ = !recs.some(r => pr.get(r.id) > 0);
      const val = (rid, q) => useQ ? q : q * (pr.get(rid) || 0);
      const e = recs.reduce((t, r) => t + Math.max(0, val(r.id, mqRecQ(r))), 0);
      if(!(e > 0)) return;
      let c = 0;
      g.ws.forEach(w => { let v = 0; Object.keys(w.q || {}).forEach(rid => { if(pr.has(rid)) v += val(rid, qtNum(w.q[rid])); }); c += v; ev.push({dt: normDate(w.dt || '') || '', no: mqWNo(w), v, g}); });
      g.e = e; g.c = c; E += e;
      const dd = mq.d.get(g.d) || {}, ctr = byId.get(g.ct);
      parts.push({lb: (dd.n || 'تخصص') , sub: ctr ? [pick(ctr, AD.cNo) ? toFa(pick(ctr, AD.cNo)) : '', pick(ctr, AD.cTitle) || 'قرارداد'].filter(Boolean).join(' · ') : '', pct: Math.min(100, c / e * 100), e, c});
    });
    if(!(E > 0)) return {none: 'e', nct: cts.length};
    ev.sort((a, b) => String(a.dt).localeCompare(String(b.dt)) || a.no - b.no);
    let cum = 0; const series = ev.filter(x => x.g.e).map(x => { cum += x.v; return {dt: x.dt, pct: Math.min(100, cum / E * 100)}; });
    parts.sort((a, b) => b.e - a.e);
    return {pct: Math.min(100, cum / E * 100), E, C: cum, money: parts.length && Array.from(G.values()).some(g => (mqRecs(g.d, {}) || []).some(r => mqPrice(g.d, r.i, g.ct) > 0)), series, parts};
  };
  const mqCtLb = r => [pick(r, AD.cNo) ? toFa(pick(r, AD.cNo)) : '', pick(r, AD.cTitle) || 'قرارداد', (function(){ try{ return ctrRawParty(r); }catch(e){ return pick(r, AD.cParty); } })()].filter(Boolean).join(' · ');

  /* ====== متره ====== */
  function mqLineQ(ln, u){
    const sg = ln.sg ? -1 : 1;
    if(ln.k === 'b'){ const e = mq.b.get(ln.id); if(!e) return 0; return sg * (mqGeo(e)[ln.m || 'na'] || 0) * (mqHas(ln.x) ? qtNum(ln.x) : 1); }
    const q = mqHas(ln.q) ? qtNum(ln.q) : 1;
    if(ln.k === 's'){ const S = qtStW(ln.p), uw = qtNum(ln.uw) || (S ? S.w : 0), l = qtNum(ln.l);
      const kg = S && S.pl && !qtNum(ln.uw) ? q * l * qtNum(ln.w) * uw : q * l * uw; return sg * (qtU(u) === 'ton' ? kg / 1000 : kg); }
    if(!mqDimN(u)) return sg * q;
    /* سطر واحد طولی/سطحی/حجمی بی هیچ بُعد، مقداری ندارد */
    if(!['l', 'w', 'h'].some(k => mqHas(ln[k]))) return 0;
    let v = q; ['l', 'w', 'h'].forEach(k => { if(mqHas(ln[k])) v *= qtNum(ln[k]); }); return sg * v;
  }
  /* هشدار: برای m² دو بُعد، برای m³ سه بُعد و برای m یک بُعد لازم است */
  const mqLineBad = (ln, u) => ln.k === 'm' && mqDimN(u) && ['l', 'w', 'h'].filter(k => mqHas(ln[k])).length !== mqDimN(u);
  const mqRecU = r => { const it = mqItem(r.d, r.i); return it ? qtU(it.u) : ''; };
  const mqRecQ = r => { const u = mqRecU(r); return (r.ln || []).reduce((t, x) => t + mqLineQ(x, u), 0); };
  const mqRecs = (did, L) => Array.from(mq.e.entries()).map(([id, r]) => Object.assign({id}, r)).filter(r => (!did || r.d === did) && mqUnder(r, L || {}));

