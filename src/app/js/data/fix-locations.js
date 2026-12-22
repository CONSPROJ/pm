  /* ====== اصلاح محل‌ها — یک ابزار ساده و یکجا ======
     هر ردیف = یک متن ثبت‌شده در گزارش‌ها. طبقه از فهرست ثابت طبقات + نام درست محل ← «طبقه · نام».
     «ثبت» همان ردیف‌ها را در دیتابیس با متن درست بازنویسی می‌کند (zmRewrite)؛ املای شبیهِ همان طبقه کنار هر ردیف
     پیشنهاد می‌شود (یک کلیک = همان املا). محل‌های جزء در زبانهٔ خودشان، جدا از طبقه‌ها. حذف نداریم: فقط املای درست. */
  const lf = {q: '', f: '', lv: 'z', fl: '', so: 'u', sel: new Set(), ed: new Map(), lim: 80};
  const lfClean = v => String(v == null ? '' : v).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
  const lfFlb = floorLbl;
  const LF_FLW = /^(?:طبقه[ٔ]?\s*[\d۰-۹]+|ط\s*[\d۰-۹]+|همکف|زیرزمین(?:\s*[\d۰-۹]+)?|[bB]\s*[\d۰-۹]+|پنت\s*هاوس|بام)$/;
  function lfRows(){
    return (mt.rows || []).filter(x => x.n > 0).map(x => {
      let S = {ks: [], name: x.z, fp: ''}; try{ S = mrSplit(x.z); }catch(e){}
      const ks = S.ks || [], k0 = zmKey(x.z), nofl = ZM_NOFL.has(k0), allF = !!ZM_FLOOR.get(k0);
      const f0 = nofl ? 'none' : allF ? '*' : ks.length === 1 ? ks[0] : ks.length > 1 ? 'multi' : '';
      let sg = null; if(!f0){ try{ const g = lmMatch(x.z, 1)[0]; if(g && g.sc >= 0.6) sg = g; }catch(e){} }
      return {z: x.z, n: x.n, f0, name0: lfClean(ks.length ? (S.name || '') : x.z), sg, fp: S.fp || ''};
    });
  }
  /* املاهای شبیه داخل همان طبقه (هم‌نوشتار با ي/ی و فاصله، یا شباهت تایپی) */
  function lfSims(L, keyOf, nameOf){
    const G = new Map();
    L.forEach(o => { const nm = nameOf(o); if(!nm) return; const g = keyOf(o); const m = G.get(g) || new Map(); const e = m.get(nm) || {v: nm, n: 0}; e.n += o.n; m.set(nm, e); G.set(g, m); });
    const out = new Map(), add = (g, a, b) => { const k = g + '|' + a.v; const A = out.get(k) || []; if(!A.some(x => x.v === b.v)) A.push(b); out.set(k, A); };
    G.forEach((m, g) => { const A = Array.from(m.values());
      for(let i = 0; i < A.length; i++) for(let j = i + 1; j < A.length; j++) if(zmKey(A[i].v) === zmKey(A[j].v) && !ZM_DIST.has(zmPairKey(A[i].v, A[j].v))){ add(g, A[i], A[j]); add(g, A[j], A[i]); }
      try{ mrPairs(A).forEach(p => { add(g, p.a, p.b); add(g, p.b, p.a); }); }catch(e){} });
    out.forEach(A => A.sort((a, b) => b.n - a.n));
    return out;
  }
  function lfTo(o, f, nm){
    nm = lfClean(nm);
    if(!f) return {err: 'طبقه را انتخاب کنید'};
    if(f === 'none'){ const v = nm || o.z; return {v, flag: !ZM_NOFL.has(zmKey(v))}; }
    if(f === '*'){ const v = nm || o.z; return {v, flag: !ZM_FLOOR.get(zmKey(v))}; }
    if(f === 'multi') return {v: o.fp ? (nm ? o.fp + ' ' + nm : o.fp) : (nm || o.z)};
    if(nm && LF_FLW.test(nm)) return {err: '«' + nm + '» نام طبقه است؛ نام محل را بنویسید یا خالی بگذارید'};
    return {v: slCompose([f], /^[\d۰-۹]+$/.test(nm) ? toEn(nm) : nm)};
  }
  const lfCur = (o, sub) => { const d = lf.ed.get((sub ? 's:' : 'z:') + (sub ? o.s : o.z)) || {};
    if(sub) return {nm: d.n != null ? d.n : o.name0};
    return {f: d.f != null ? d.f : (o.f0 || (o.sg && o.sg.f) || ''), nm: d.n != null ? d.n : (!o.f0 && o.sg && o.sg.l1 && o.sg.sc >= 0.75 ? (/^\d+$/.test(o.sg.l1) ? toFa(o.sg.l1) : o.sg.l1) : o.name0)}; };
  function lfPrev(o, f, nm){
    const t = lfTo(o, f, nm);
    if(t.err) return {h: '<i class="lf-er">' + esc(t.err) + '</i>', ok: false};
    if(t.v === o.z && !t.flag) return {h: '<i class="lf-ok">✓ درست است</i>', ok: false, same: true};
    return {h: '<span class="lf-arw">←</span><b>' + esc(t.v) + '</b>' + (f === 'none' ? '<small>بیرون ساختمان</small>' : f === '*' ? '<small>همهٔ طبقات</small>' : ''), ok: true};
  }
  function lfSubPrev(o, nm){
    nm = lfClean(nm);
    if(nm === o.s && !o.bad) return {h: LF_FLW.test(o.s) ? '<i class="lf-er">این نام طبقه است، نه محل جزء</i>' : '<i class="lf-ok">✓ درست است</i>', ok: false, same: true};
    if(nm && LF_FLW.test(nm)) return {h: '<i class="lf-er">نام طبقه جای محل جزء نمی‌نشیند</i>', ok: false};
    return {h: nm ? '<span class="lf-arw">←</span><b>' + esc(nm) + '</b>' : '<i class="lf-er">محل جزء این ردیف‌ها خالی می‌شود</i>', ok: true};
  }
  function lfSubRows(){
    const m = new Map();
    (mt.sub || []).filter(x => x.n > 0).forEach(x => { const o = m.get(x.s) || {s: x.s, n: 0, fl: new Set()}; o.n += x.n; try{ const S = mrSplit(x.z); if(S.ks.length === 1) o.fl.add(S.ks[0]); }catch(e){} m.set(x.s, o); });
    return Array.from(m.values()).map(o => Object.assign(o, {name0: LF_FLW.test(o.s) ? '' : lfClean(o.s), bad: LF_FLW.test(o.s)}));
  }
  function lfHtml(){
    if(typeof mt === 'undefined' || !mt.rows){ try{ mtLoad(); }catch(e){} return '<div class="lf"><div class="phb-empty">در حال خواندن محل‌های گزارش‌ها…</div></div>'; }
    const sub = lf.lv === 's', F = spFloors();
    const L = sub ? lfSubRows() : lfRows();
    const SIM = sub ? lfSims(L, () => '', o => o.name0) : lfSims(L, o => o.f0, o => o.name0);
    const simOf = o => (SIM.get((sub ? '' : o.f0) + '|' + o.name0) || []).slice(0, 3);
    const nNo = sub ? L.filter(o => o.bad).length : L.filter(o => !o.f0).length, nSim = L.filter(o => simOf(o).length).length;
    const SPC = sub ? 's' : 'z', srcOf = o => sub ? o.s : o.z, isNew = o => nmIsNew(SPC, srcOf(o));
    nmSeenInit(SPC, L.map(srcOf));
    const nNew = L.filter(isNew).length;
    if(!lf.f || (lf.f === 'nofl' && !nNo) || (lf.f === 'sim' && !nSim) || (lf.f === 'new' && !nNew)) lf.f = nNew ? 'new' : nNo ? 'nofl' : nSim ? 'sim' : 'all';
    const qq = toEn(lfClean(lf.q)).toLowerCase();
    const V = L.filter(o => lf.f === 'new' ? isNew(o) : lf.f === 'nofl' ? (sub ? o.bad : !o.f0) : lf.f === 'sim' ? simOf(o).length : true)
      .filter(o => !qq || toEn(sub ? o.s : o.z).toLowerCase().indexOf(qq) !== -1)
      /* فیلتر طبقه و مرتب‌سازی */
      .filter(o => !lf.fl || (sub ? (lf.fl === '-' ? !o.fl.size : o.fl.has(lf.fl)) : (lf.fl === '-' ? !o.f0 : o.f0 === lf.fl)))
      .sort(lf.so === 'a' ? (a, b) => (sub ? a.s : a.z).localeCompare(sub ? b.s : b.z, 'fa') : lf.so === 'l' ? (a, b) => a.n - b.n : (a, b) => b.n - a.n);
    const flSel = '<select class="gx-sel" data-lffl="1" data-nons="1" aria-label="طبقه"><option value="">همهٔ طبقات</option>' + F.map(f => '<option value="' + esc(f.key) + '"' + (lf.fl === f.key ? ' selected' : '') + '>' + esc(f.label) + '</option>').join('')
      + '<option value="-"' + (lf.fl === '-' ? ' selected' : '') + '>بی‌طبقه</option>' + (sub ? '' : '<option value="*"' + (lf.fl === '*' ? ' selected' : '') + '>محل‌های همهٔ طبقات</option><option value="none"' + (lf.fl === 'none' ? ' selected' : '') + '>بیرون ساختمان</option><option value="multi"' + (lf.fl === 'multi' ? ' selected' : '') + '>چند طبقه</option>') + '</select>';
    const soSel = '<select class="gx-sel" data-lfso="1" data-nons="1" data-ui="sort" aria-label="مرتب‌سازی"><option value="u"' + (lf.so === 'u' ? ' selected' : '') + '>بیشترین کاربرد</option><option value="l"' + (lf.so === 'l' ? ' selected' : '') + '>کمترین کاربرد</option><option value="a"' + (lf.so === 'a' ? ' selected' : '') + '>الفبایی</option></select>';
    const fOpts = (cur, multi) => '<option value="">طبقه…</option>' + F.map(f => '<option value="' + esc(f.key) + '"' + (f.key === cur ? ' selected' : '') + '>' + esc(f.label) + '</option>').join('')
      + '<option value="*"' + (cur === '*' ? ' selected' : '') + '>همهٔ طبقات</option><option value="none"' + (cur === 'none' ? ' selected' : '') + '>بیرون ساختمان / بدون طبقه</option>'
      + (multi ? '<option value="multi"' + (cur === 'multi' ? ' selected' : '') + '>چند طبقه (همان)</option>' : '');
    const simH = (o, key) => { const S = simOf(o); if(!S.length) return '';
      return '<div class="lf-sm"><span>املای شبیه' + (sub ? '' : ' در همین طبقه') + ':</span>' + S.map(s => '<button type="button" data-lfuse="' + esc(s.v) + '" title="همین املا">' + esc(s.v) + ' <i>' + toFa(s.n) + '</i></button>').join('')
        + '<button type="button" class="lf-dist" data-lfdist="' + esc(JSON.stringify(S.map(s => s.v))) + '" data-lfme="' + esc(o.name0) + '" title="این‌ها جای دیگری هستند؛ دیگر پیشنهاد نشوند">جدا هستند</button></div>'; };
    const row = o => {
      const key = sub ? 's:' + o.s : 'z:' + o.z, c = lfCur(o, sub), P = sub ? lfSubPrev(o, c.nm) : lfPrev(o, c.f, c.nm), ck = lf.sel.has(key);
      const fl = sub ? Array.from(o.fl).slice(0, 3).map(lfFlb).join('، ') : '';
      return '<div class="lf-r' + (ck ? ' ck' : '') + (P.ok ? ' dirty' : '') + (P.same ? ' same' : '') + '" data-lfk="' + esc(key) + '">'
        + '<button type="button" class="lf-ck" data-lfck="1" aria-pressed="' + ck + '" aria-label="انتخاب">' + (ck ? '✓' : '') + '</button>'
        + '<div class="lf-src"><b>' + esc(sub ? o.s : o.z) + (isNew(o) ? '<em class="lf-new">تازه</em>' : '') + '</b><small>' + toFa(o.n) + ' ردیف گزارش' + (sub ? (fl ? ' · ' + esc(fl) : '') : (!o.f0 ? ' · <em>بی‌طبقه</em>' : '')) + (!sub && !o.f0 && o.sg ? ' · پیشنهاد سامانه ' + toFa(Math.round(o.sg.sc * 100)) + '٪' : '') + '</small></div>'
        + (sub ? '' : '<select class="lf-f" data-nons="1" aria-label="طبقه">' + fOpts(c.f, o.f0 === 'multi') + '</select>')
        + '<input type="text" class="lf-n" value="' + esc(c.nm) + '" placeholder="' + (sub ? 'املای درست محل جزء' : 'نام درست محل (بدون طبقه)') + '" data-list="' + esc(sub ? 'zoneList' : slL1List(c.f && c.f !== 'none' && c.f !== '*' && c.f !== 'multi' ? [c.f] : ['ALL'])) + '" autocomplete="off" aria-label="نام درست">'
        + '<div class="lf-to">' + P.h + '</div>'
        + '<button type="button" class="lf-sv" data-lfsave="1"' + (P.ok ? '' : ' disabled') + '>ثبت</button>'
        + simH(o, key) + (isNew(o) ? '<div class="lf-sm lf-nw"><span>بار اول در گزارش‌ها آمده؛ اگر املایش درست است:</span><button type="button" data-lfseen="1">درست است، تأیید</button></div>' : '') + '</div>';
    };
    const chip = (k, t, n) => '<button type="button" class="' + (lf.f === k ? 'on' : '') + '" data-lfflt="' + k + '">' + t + (n != null ? ' <i>' + toFa(n) + '</i>' : '') + '</button>';
    const selN = Array.from(lf.sel).filter(k => k.indexOf(sub ? 's:' : 'z:') === 0).length;
    return '<div class="lf">'
      + '<div class="lf-hd"><div class="lf-tabs" role="tablist"><button type="button" class="' + (sub ? '' : 'on') + '" data-lflv="z">محل‌ها</button><button type="button" class="' + (sub ? 'on' : '') + '" data-lflv="s">محل‌های جزء</button></div>'
      +   '<p>' + (sub ? 'املای محل‌های جزء را یکی کنید. نام طبقه جای محل جزء نمی‌نشیند.' : 'برای هر متن ثبت‌شده طبقه و نام درست را بگذارید و «ثبت» بزنید؛ همهٔ ردیف‌های گزارش در دیتابیس با «طبقه · نام» درست بازنویسی می‌شوند.') + '</p>'
      +   '<div class="lf-all"><span>املای درست در همهٔ صفحه‌ها همین حالا نمایش داده می‌شود؛ برای نوشتن آن روی خود داده‌ها:</span><button type="button" data-lffixall="1">جایگزینی در کل سایت</button></div></div>'
      + '<div class="lf-bar"><div class="lf-flt">' + (nNew || lf.f === 'new' ? chip('new', 'تازه در سایت', nNew) : '') + chip('nofl', sub ? 'نام طبقه به‌جای جزء' : 'بی‌طبقه', nNo) + chip('sim', 'املای شبیه', nSim) + chip('all', 'همه', L.length) + '</div>'
      +   '<div class="gx-tools">' + flSel + soSel + '<label class="lf-q">' + (typeof DC_I !== 'undefined' ? DC_I.search : '') + '<input type="search" data-lfq="1" value="' + esc(lf.q) + '" placeholder="جست‌وجو…" autocomplete="off"></label></div></div>'
      + (lf.f === 'new' && nNew > 1 ? '<div class="lf-nwb"><span>' + toFa(nNew) + ' نام تازه از گزارش‌های پرسنل</span><button type="button" data-lfseenall="1">همهٔ این‌ها درست‌اند</button></div>' : '')
      + (selN ? '<div class="lf-bulk"><b>' + toFa(selN) + ' مورد</b>' + (sub ? '' : '<select class="lf-bf" data-nons="1">' + fOpts('', false).replace('طبقه…', 'طبقهٔ همه…') + '</select>') + '<input type="text" class="lf-bn" placeholder="' + (sub ? 'املای درست برای همه' : 'نام یکسان برای همه (اختیاری)') + '" autocomplete="off"><button type="button" class="lf-sv" data-lfbulk="1">ثبت همه</button><button type="button" class="lf-lnk" data-lfclr="1">لغو انتخاب</button></div>' : '')
      + '<div class="lf-th"><button type="button" class="lf-ck" data-lfall="1" aria-label="انتخاب همه">' + (V.length && V.slice(0, lf.lim).every(o => lf.sel.has((sub ? 's:' + o.s : 'z:' + o.z))) ? '✓' : '') + '</button><span>متن ثبت‌شده</span>' + (sub ? '' : '<span>طبقه</span>') + '<span>نام درست</span><span>نتیجه</span><span></span></div>'
      + '<div class="lf-list' + (sub ? ' sub' : '') + '">' + (V.length ? V.slice(0, lf.lim).map(row).join('') : '<div class="phb-empty">' + (lf.f === 'all' ? 'موردی نیست.' : 'موردی در این فهرست نمانده ✓') + '</div>')
      + (V.length > lf.lim ? '<button type="button" class="lf-more" data-lfmore="1">نمایش بیشتر · ' + toFa(V.length - lf.lim) + ' مورد دیگر</button>' : '') + '</div></div>';
  }
  window.lfHtml = lfHtml;
  const lfRepaint = () => { document.querySelectorAll('.lf:not(.gx)').forEach(el => { const ae = document.activeElement, q = ae && ae.matches && ae.matches('[data-lfq]'); el.outerHTML = lfHtml();
    if(q){ const n = document.querySelector('[data-lfq]'); if(n){ n.focus(); n.setSelectionRange(n.value.length, n.value.length); } } }); };
  window.lfRepaint = lfRepaint;
  const lfFind = key => { const sub = key.indexOf('s:') === 0, v = key.slice(2); return sub ? lfSubRows().find(o => o.s === v) : lfRows().find(o => o.z === v); };
  async function lfSaveOne(key, f, nm){
    const sub = key.indexOf('s:') === 0, o = lfFind(key); if(!o) return false;
    if(sub){
      const P = lfSubPrev(o, nm); if(!P.ok) return false; const to = lfClean(nm);
      const V = (mt.sub || []).filter(x => x.s === o.s);
      for(const x of V){ await supaFetch('activities?subzone=eq.' + encodeURIComponent(x.s) + '&zone=eq.' + encodeURIComponent(x.z), {method: 'PATCH', body: {subzone: to}});
        try{ (allRows || []).forEach(r => { if(zmRight(pick(r,F.zone)) === zmRight(x.z) && zmKey(pick(r,F.sub)) === zmKey(zmRight(x.s, 1))) setCell(r, 'محل جزء', to); }); }catch(e){}
        const y = to && mt.sub.find(z => z !== x && z.z === x.z && z.s === to); if(y){ y.n += x.n; x.n = 0; } else if(to) x.s = to; else x.n = 0; }
      mt.sub = mt.sub.filter(x => x.n > 0); lf.ed.delete(key); return true;
    }
    const t = lfTo(o, f, nm); if(t.err) throw new Error(t.err);
    if(t.v !== o.z) await zmRewrite(o.z, t.v);
    if(f === 'none'){ const ks = Array.from(new Set([zmKey(o.z), zmKey(t.v)])); await listsPut(ks.map(k => ({kind: ZM_NOFL_KIND, value: k})), 'merge'); zmLocAdd(ZM_NOFL_KIND, ks); ks.forEach(k => ZM_NOFL.add(k)); }
    if(f === '*'){ zmFloorPairs = zmFloorPairs.filter(x => zmKey(x.z) !== zmKey(t.v) && zmKey(x.z) !== zmKey(o.z)).concat([{z: t.v, f: spFloors().map(x => x.key).join(',')}]); await zmSaveFloor(); }
    await zmSaveAlias(); lf.ed.delete(key); return true;
  }
  /* ۸۸۸: جایگزینی املای درست در کل سایت — همهٔ جدول‌هایی که محل دارند خوانده می‌شوند و هر متنی که با املای درستش
     (تطبیق ثبت‌شده یا نام فضا در «فضاها و واحدها») فرق دارد فهرست می‌شود؛ با تأیید ادمین همان ردیف‌ها بازنویسی می‌شوند. */
  const ZM_TB = [['activities', 'zone', 'گزارش روزانه'], ['activities', 'subzone', 'محل جزء گزارش‌ها'], ['issues', 'zone', 'موانع'], ['machines', 'zone', 'ماشین‌آلات'], ['machines', 'subzone', 'محل جزء ماشین‌آلات'], ['tasks', 'position', 'فعالیت‌ها'], ['designs', 'zone', 'اسناد طراحی']];
  const zmAll = {L: null, busy: false, t: 0};
  async function zmScanAll(){
    const M = new Map();
    for(const [tb, col, lb] of ZM_TB){
      try{ for(let off = 0; off < 60000; off += 1000){
          const R = await supaFetch(tb + '?select=id,' + col + '&' + col + '=not.is.null&order=id.asc&limit=1000&offset=' + off, {prefer: 'return=representation'});
          if(!Array.isArray(R) || !R.length) break;
          R.forEach(r => { const v = String(r[col] == null ? '' : r[col]); if(!v.trim()) return; const to = zmRight(v, col === 'subzone'); if(!to || to === v) return;
            const k = tb + '|' + col + '|' + v, o = M.get(k) || {tb, col, lb, from: v, to, n: 0}; o.n++; M.set(k, o); });
          if(R.length < 1000) break; } }catch(e){ /* ستون یا جدولی که در این پایگاه نیست */ }
    }
    zmAll.L = Array.from(M.values()).sort((a, b) => b.n - a.n); zmAll.t = Date.now(); return zmAll.L;
  }
  async function zmFixAll(btn){
    if(zmAll.busy) return; zmAll.busy = true; const t0 = btn.textContent; btn.disabled = true; btn.textContent = 'در حال بررسی…';
    try{
      const L = await zmScanAll();
      if(!L.length){ showDialog('ok', 'همه‌جا یکدست است', 'هیچ ردیفی با املای نادرست یا تطبیق‌شده در سایت نمانده است.'); return; }
      const n = L.reduce((a, x) => a + x.n, 0), W = new Map(); L.forEach(x => W.set(x.lb, (W.get(x.lb) || 0) + x.n));
      const ok = await askConfirm('جایگزینی در کل سایت', toFa(n) + ' ردیف با املای درست بازنویسی می‌شود:\n' + Array.from(W.entries()).map(([k, c]) => '• ' + k + ': ' + toFa(c)).join('\n') + '\n\nنمونه: ' + L.slice(0, 4).map(x => '«' + x.from + '» ← «' + x.to + '»').join('، ') + '\n\nاین کار برگشت‌پذیر نیست.', 'جایگزین کن');
      if(!ok) return; let i = 0, bad = 0;
      for(const x of L){ btn.textContent = toFa(++i) + ' از ' + toFa(L.length); try{ await supaFetch(x.tb + '?' + x.col + '=eq.' + encodeURIComponent(x.from), {method: 'PATCH', body: {[x.col]: x.to}}); }catch(e){ bad += x.n; } }
      zmAll.L = null; zmState.rows = null; mt.rows = null; try{ ctrNamesChanged(); }catch(e){} lfAfter('');
      showDialog(bad ? 'warn' : 'ok', bad ? 'بخشی ثبت نشد' : 'در کل سایت جایگزین شد', toFa(n - bad) + ' ردیف با املای درست نوشته شد.' + (bad ? ' ' + toFa(bad) + ' ردیف ثبت نشد؛ دوباره بزنید.' : ''));
    }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); }
    finally{ zmAll.busy = false; btn.disabled = false; btn.textContent = t0; }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-lffixall]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); let ok = false; try{ ok = isAdminUser() || can('db.edit'); }catch(er){} if(ok) zmFixAll(b); }, true);
  const lfAfter = msg => { try{ clearNetCache(); ctrInvalidate(); }catch(e){} lfRepaint(); if(msg) try{ shrToast(msg); }catch(e){} };
  document.addEventListener('input', e => {
    const t = e.target; if(!t.closest || !t.closest('.lf')) return;
    if(t.matches('[data-lfq]')){ lf.q = t.value; lf.lim = 80; clearTimeout(lfRepaint.__t); lfRepaint.__t = setTimeout(lfRepaint, 220); return; }
    if(t.matches('.lf-n')) lfLive(t.closest('.lf-r'));
  });
  document.addEventListener('change', e => { const t = e.target; if(t.matches && t.matches('.lf:not(.gx) [data-lffl]')){ lf.fl = t.value; lf.lim = 80; if(lf.fl && lf.fl !== '-' && lf.f === 'nofl') lf.f = 'all'; lfRepaint(); return; }
    if(t.matches && t.matches('.lf:not(.gx) [data-lfso]')){ lf.so = t.value; lfRepaint(); return; }
    if(t.matches && t.matches('.lf .lf-f')){ const r = t.closest('.lf-r'), n = r.querySelector('.lf-n'), f = t.value; if(n) n.setAttribute('data-list', slL1List(f && f !== 'none' && f !== '*' && f !== 'multi' ? [f] : ['ALL'])); lfLive(r); } });
  function lfLive(r){
    if(!r || !r.dataset.lfk) return; const key = r.dataset.lfk, sub = key.indexOf('s:') === 0, o = lfFind(key); if(!o) return;
    const fs = r.querySelector('.lf-f'), n = r.querySelector('.lf-n'), d = {n: n.value}; if(fs) d.f = fs.value; lf.ed.set(key, d);
    const P = sub ? lfSubPrev(o, n.value) : lfPrev(o, d.f, n.value);
    r.querySelector('.lf-to').innerHTML = P.h; r.querySelector('[data-lfsave]').disabled = !P.ok; r.classList.toggle('dirty', P.ok); r.classList.toggle('same', !!P.same);
  }
  document.addEventListener('keydown', e => { if(e.key !== 'Enter') return; const t = e.target; if(!t.matches || !t.matches('.lf:not(.gx) .lf-n')) return; e.preventDefault(); const b = t.closest('.lf-r').querySelector('[data-lfsave]'); if(b && !b.disabled) b.click(); });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return; const box = t.closest('.lf'); if(!box) return;
    const b = t.closest('[data-lflv], [data-lfflt], [data-lfck], [data-lfall], [data-lfsave], [data-lfuse], [data-lfdist], [data-lfbulk], [data-lfclr], [data-lfmore], [data-lfseen], [data-lfseenall]'); if(!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const sub = lf.lv === 's';
    if(b.dataset.lfseenall){ const SPC = sub ? 's' : 'z'; b.disabled = true;
      try{ await nmSeenAdd((sub ? lfSubRows().map(o => o.s) : lfRows().map(o => o.z)).filter(v => nmIsNew(SPC, v)).map(v => nmSeenKey(SPC, v))); lfAfter('تأیید شد'); }catch(er){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    if(b.dataset.lfseen){ const k0 = b.closest('.lf-r').dataset.lfk; b.disabled = true;
      try{ await nmSeenAdd([nmSeenKey(k0.slice(0, 1), k0.slice(2))]); lfAfter('تأیید شد'); }catch(er){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    if(b.dataset.lflv){ lf.lv = b.dataset.lflv; lf.f = ''; lf.fl = ''; lf.lim = 80; lfRepaint(); return; }
    if(b.dataset.lfflt){ lf.f = b.dataset.lfflt; lf.lim = 80; lfRepaint(); return; }
    if(b.dataset.lfmore){ lf.lim += 80; lfRepaint(); return; }
    if(b.dataset.lfclr){ Array.from(lf.sel).forEach(k => { if(k.indexOf(sub ? 's:' : 'z:') === 0) lf.sel.delete(k); }); lfRepaint(); return; }
    if(b.dataset.lfall){ const R = Array.from(box.querySelectorAll('.lf-r')).map(r => r.dataset.lfk), all = R.every(k => lf.sel.has(k)); R.forEach(k => all ? lf.sel.delete(k) : lf.sel.add(k)); lfRepaint(); return; }
    const r = b.closest('.lf-r');
    if(b.dataset.lfck){ const k = r.dataset.lfk; lf.sel.has(k) ? lf.sel.delete(k) : lf.sel.add(k); lfRepaint(); return; }
    if(b.dataset.lfuse != null){ const n = r.querySelector('.lf-n'); n.value = b.dataset.lfuse; lfLive(r); n.focus(); return; }
    if(b.dataset.lfdist){ let A = []; try{ A = JSON.parse(b.dataset.lfdist); }catch(er){} const me = b.dataset.lfme;
      try{ const vals = A.map(v => zmKey(me) + ZM_SEP + zmKey(v)); await listsPut(vals.map(v => ({kind: ZM_DIST_KIND, value: v})), 'merge'); zmLocAdd(ZM_DIST_KIND, vals); A.forEach(v => ZM_DIST.add(zmPairKey(me, v))); }
      catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); return; }
      lfAfter('جدا ماندند؛ دیگر پیشنهاد نمی‌شوند'); return; }
    if(b.dataset.lfsave){ const fs = r.querySelector('.lf-f'), n = r.querySelector('.lf-n'); b.disabled = true; b.textContent = '…';
      if(sub && !lfClean(n.value) && !(await askConfirm('خالی کردن محل جزء', 'محل جزء «' + r.dataset.lfk.slice(2) + '» از ردیف‌های گزارش برداشته شود؟', 'خالی کن'))){ b.disabled = false; b.textContent = 'ثبت'; return; }
      try{ await lfSaveOne(r.dataset.lfk, fs ? fs.value : '', n.value); try{ const k0 = r.dataset.lfk, sp0 = k0.slice(0, 1); const tv = sp0 === 's' ? lfClean(n.value) : ((lfTo({z: k0.slice(2), fp: ''}, fs ? fs.value : '', n.value) || {}).v || ''); await nmSeenAdd([nmSeenKey(sp0, k0.slice(2)), tv ? nmSeenKey(sp0, tv) : '']); }catch(er2){} lfAfter('اصلاح شد و در گزارش‌ها نوشته شد'); }
      catch(er){ b.disabled = false; b.textContent = 'ثبت'; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    if(b.dataset.lfbulk){
      const K = Array.from(lf.sel).filter(k => k.indexOf(sub ? 's:' : 'z:') === 0), bf = (box.querySelector('.lf-bf') || {}).value || '', bn = lfClean((box.querySelector('.lf-bn') || {}).value || '');
      if(sub && !bn){ showDialog('warn', 'املای درست', 'املای درستی را که همه با آن یکی شوند بنویسید.'); return; }
      if(!sub && !bf && !bn){ showDialog('warn', 'چه چیزی ثبت شود؟', 'طبقه یا نام یکسان را برای موارد انتخاب‌شده تعیین کنید.'); return; }
      if(!(await askConfirm('ثبت گروهی', toFa(K.length) + ' مورد' + (bf ? ' به «' + (bf === '*' ? 'همهٔ طبقات' : bf === 'none' ? 'بیرون ساختمان' : lfFlb(bf)) + '»' : '') + (bn ? ' با نام «' + bn + '»' : '') + ' اصلاح و در گزارش‌ها بازنویسی شوند؟', 'ثبت همه'))) return;
      b.disabled = true; let ok = 0, bad = 0;
      for(const k of K){ const o = lfFind(k); if(!o){ lf.sel.delete(k); continue; } const c = lfCur(o, sub);
        try{ const r2 = await lfSaveOne(k, bf || c.f, bn || c.nm); if(r2 !== false) ok++; lf.sel.delete(k); }catch(er){ bad++; } }
      lfAfter(toFa(ok) + ' مورد اصلاح شد' + (bad ? ' · ' + toFa(bad) + ' مورد طبقه یا نام درست نداشت' : '')); return; }
  }, true);
