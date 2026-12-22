  /* ====== نام‌ها، رشته‌ها و تخصص‌ها — همان الگوی یکجای «اصلاح محل‌ها» ======
     هر ردیف = یک نوشته؛ «املای درست» را بنویسید ← پیش‌نمایش (تغییر نام / یکی شدن با موجود) ← «ثبت».
     املاهای شبیه زیر همان ردیف (یک کلیک = همان املا)، «جدا هستند»، فیلتر و مرتب‌سازی، انتخاب گروهی. */
  const gx = {q: {}, f: {}, ty: {}, so: {}, sel: new Set(), ed: new Map(), lim: {}};
  const gxClean = v => String(v == null ? '' : v).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
  const gxNorm = v => gxClean(v).replace(/[‌\s]+/g, '').toLowerCase();
  function gxData(k){
    const A = GM[k], I = A.items(); if(!I) return null;
    const D = A.dupes() || [], S = new Map();
    const add = (a, b, sim) => { const L = S.get(a.n) || []; if(!L.some(x => x.n === b.n)) L.push({n: b.n, u: b.u || 0, sim: sim || 0}); S.set(a.n, L); };
    D.forEach(p => { add(p.a, p.b, p.sim); add(p.b, p.a, p.sim); });
    S.forEach(L => L.sort((x, y) => y.u - x.u));
    return {A, I, S};
  }
  function gxPrev(k, o, v, I){
    v = gxClean(v);
    if(!v) return {h: '<i class="lf-er">املای درست را بنویسید</i>', ok: false};
    if(v === o.n) return {h: '<i class="lf-ok">✓ درست است</i>', ok: false, same: true};
    const ex = I.find(x => x.n !== o.n && (x.n === v || gxNorm(x.n) === gxNorm(v)));
    if(ex) return {h: '<span class="lf-arw">←</span><b>' + esc(ex.n) + '</b><small>یکی می‌شود با موجود' + (ex.u ? ' · ' + toFa(ex.u) + ' کاربرد' : '') + '</small>', ok: true, to: ex.n};
    return {h: '<span class="lf-arw">←</span><b>' + esc(v) + '</b><small>املای تازه</small>', ok: true, to: v};
  }
  function gxHtml(k){
    const X = gxData(k); if(!X) return '<div class="lf gx"><div class="phb-empty">در حال خواندن…</div></div>';
    const {A, I, S} = X, f0 = gx.f[k], qq = toEn(gxClean(gx.q[k] || '')).toLowerCase(), ty = gx.ty[k] || '', so = gx.so[k] || 'u', lim = gx.lim[k] || 80;
    const nSim = I.filter(o => S.has(o.n)).length, nNo = I.filter(o => !o.u).length;
    /* ۸۸۵: نام‌هایی که بار اول در سایت آمده‌اند */
    const SPC = 'g' + k, isNew = o => nmIsNew(SPC, o.n); nmSeenInit(SPC, I.map(o => o.n));
    const nNew = I.filter(isNew).length;
    const f = f0 && (f0 !== 'sim' || nSim) && (f0 !== 'nouse' || nNo) && (f0 !== 'new' || nNew) ? f0 : (nNew ? 'new' : nSim ? 'sim' : 'all');
    const TY = k === 'names' ? Array.from(new Set(I.map(o => o.ty).filter(Boolean))) : [];
    let V = I.filter(o => f === 'new' ? isNew(o) : f === 'sim' ? S.has(o.n) : f === 'nouse' ? !o.u : true)
      .filter(o => !ty || o.ty === ty).filter(o => !qq || toEn(o.n).toLowerCase().indexOf(qq) !== -1);
    V = V.sort(so === 'a' ? (a, b) => a.n.localeCompare(b.n, 'fa') : so === 'l' ? (a, b) => a.u - b.u || a.n.localeCompare(b.n, 'fa') : (a, b) => b.u - a.u || a.n.localeCompare(b.n, 'fa'));
    const selN = Array.from(gx.sel).filter(v => v.indexOf(k + ':') === 0).length;
    const row = o => {
      const key = k + ':' + o.n, ck = gx.sel.has(key), d = gx.ed.get(key), v = d != null ? d : o.n, P = gxPrev(k, o, v, I), Sm = (S.get(o.n) || []).slice(0, 4);
      return '<div class="lf-r' + (ck ? ' ck' : '') + (P.ok ? ' dirty' : '') + '" data-gxk="' + esc(o.n) + '">'
        + '<button type="button" class="lf-ck" data-gxck="1" aria-pressed="' + ck + '" aria-label="انتخاب">' + (ck ? '✓' : '') + '</button>'
        + '<div class="lf-src"><b>' + esc(o.n) + (isNew(o) ? '<em class="lf-new">تازه</em>' : '') + '</b><small>' + esc(o.d || (o.u ? toFa(o.u) + ' کاربرد' : 'بی‌کاربرد')) + '</small>'
        +   '<span class="gx-ta">' + (A.open ? '<button type="button" data-gxfile="1">' + esc(A.openT || 'پرونده') + '</button>' : '') + (A.noDel ? '' : '<button type="button" class="dng" data-gxdel="1">حذف</button>') + '</span></div>'
        + '<input type="text" class="lf-n" value="' + esc(v) + '" placeholder="' + esc(A.ph) + '" list="gxL-' + k + '" autocomplete="off" aria-label="املای درست">'
        + '<div class="lf-to">' + P.h + '</div>'
        + '<button type="button" class="lf-sv" data-gxsave="1"' + (P.ok ? '' : ' disabled') + '>ثبت</button>'
        + (Sm.length ? '<div class="lf-sm"><span>املای شبیه:</span>' + Sm.map(s => '<button type="button" data-gxuse="' + esc(s.n) + '" title="یکی کردن با همین">' + esc(s.n) + ' <i>' + toFa(s.u) + '</i></button>').join('')
          + '<button type="button" class="lf-dist" data-gxdist="' + esc(JSON.stringify(Sm.map(s => s.n))) + '" title="این‌ها متفاوت‌اند؛ دیگر پیشنهاد نشوند">جدا هستند</button>'
          + (k === 'names' && A.link ? '<button type="button" class="lf-dist" data-gxlink="' + esc(Sm[0].n) + '" title="هر دو املا می‌مانند و یک طرف شمرده می‌شوند">هر دو بماند</button>' : '') + '</div>' : '')
        + (isNew(o) ? '<div class="lf-sm lf-nw"><span>بار اول در سایت آمده؛ اگر املایش درست است:</span><button type="button" data-gxseen="1">درست است، تأیید</button></div>' : '')
        + '</div>';
    };
    const chip = (c, t, n) => '<button type="button" class="' + (f === c ? 'on' : '') + '" data-gxflt="' + c + '">' + t + ' <i>' + toFa(n) + '</i></button>';
    return '<div class="lf gx" data-gx="' + k + '">'
      + '<div class="lf-hd"><p>' + 'املای درست هر ' + esc(A.t) + ' را بنویسید و «ثبت» بزنید؛ اگر با ' + esc(A.t) + ' دیگری یکی شود، همهٔ گزارش‌ها، پرونده‌ها و فهرست‌ها به همان منتقل می‌شوند.' + '</p>'
      +   (A.tool ? '<button type="button" class="mini" ' + A.tool[1] + '>' + esc(A.tool[0]) + '</button>' : '') + '</div>'
      + '<div class="lf-bar"><div class="lf-flt">' + (nNew || f === 'new' ? chip('new', 'تازه در سایت', nNew) : '') + chip('sim', 'املای شبیه', nSim) + chip('nouse', 'بی‌کاربرد', nNo) + chip('all', 'همه', I.length) + '</div>'
      +   '<div class="gx-tools">' + (TY.length > 1 ? '<select class="gx-sel" data-gxty="1" data-nons="1" aria-label="نوع"><option value="">همهٔ انواع</option>' + TY.map(t => '<option' + (t === ty ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select>' : '')
      +   '<select class="gx-sel" data-gxso="1" data-nons="1" data-ui="sort" aria-label="مرتب‌سازی"><option value="u"' + (so === 'u' ? ' selected' : '') + '>بیشترین کاربرد</option><option value="l"' + (so === 'l' ? ' selected' : '') + '>کمترین کاربرد</option><option value="a"' + (so === 'a' ? ' selected' : '') + '>الفبایی</option></select>'
      +   '<label class="lf-q">' + (typeof DC_I !== 'undefined' ? DC_I.search : '') + '<input type="search" data-gxq="1" value="' + esc(gx.q[k] || '') + '" placeholder="جست‌وجوی ' + esc(A.t) + '…" autocomplete="off"></label></div></div>'
      + (f === 'new' && nNew > 1 ? '<div class="lf-nwb"><span>' + toFa(nNew) + ' ' + esc(A.t) + ' تازه در سایت</span><button type="button" data-gxseenall="1">همهٔ این‌ها درست‌اند</button></div>' : '')
      + (selN ? '<div class="lf-bulk"><b>' + toFa(selN) + ' مورد</b><input type="text" class="lf-bn" list="gxL-' + k + '" placeholder="یکی کردن همه در… (' + esc(A.t) + ' درست)" autocomplete="off"><button type="button" class="lf-sv" data-gxbulk="merge">یکی کن</button>' + (A.noDel ? '' : '<button type="button" class="lf-sv dng" data-gxbulk="del">حذف</button>') + '<button type="button" class="lf-lnk" data-gxbulk="clr">لغو انتخاب</button></div>' : '')
      + '<div class="lf-th gx-th"><button type="button" class="lf-ck" data-gxall="1" aria-label="انتخاب همه">' + (V.length && V.slice(0, lim).every(o => gx.sel.has(k + ':' + o.n)) ? '✓' : '') + '</button><span>' + esc(A.t) + ' ثبت‌شده</span><span>املای درست</span><span>نتیجه</span><span></span></div>'
      + '<div class="lf-list sub">' + (V.length ? V.slice(0, lim).map(row).join('') : '<div class="phb-empty">' + (f === 'all' && !qq ? 'موردی نیست.' : 'موردی در این فهرست نمانده ✓') + '</div>')
      + (V.length > lim ? '<button type="button" class="lf-more" data-gxmore="1">نمایش بیشتر · ' + toFa(V.length - lim) + ' مورد دیگر</button>' : '') + '</div>'
      + '<datalist id="gxL-' + k + '">' + I.map(o => '<option value="' + esc(o.n) + '">').join('') + '</datalist></div>';
  }
  window.gxHtml = gxHtml;
  const gxRepaint = () => { const ae = document.activeElement, q = ae && ae.matches && ae.matches('[data-gxq]');
    document.querySelectorAll('.lf.gx').forEach(el => { try{ el.outerHTML = gxHtml(el.dataset.gx); }catch(e){} });
    if(q){ const n = document.querySelector('[data-gxq]'); if(n){ n.focus(); n.setSelectionRange(n.value.length, n.value.length); } } };
  const gxLive = r => { const box = r.closest('.gx'), k = box.dataset.gx, X = gxData(k); if(!X) return; const o = X.I.find(x => x.n === r.dataset.gxk) || {n: r.dataset.gxk, u: 0};
    const v = r.querySelector('.lf-n').value; gx.ed.set(k + ':' + o.n, v); const P = gxPrev(k, o, v, X.I);
    r.querySelector('.lf-to').innerHTML = P.h; r.querySelector('[data-gxsave]').disabled = !P.ok; r.classList.toggle('dirty', P.ok); };
  document.addEventListener('input', e => { const t = e.target; if(!t.closest || !t.closest('.gx')) return;
    if(t.matches('[data-gxq]')){ const k = t.closest('.gx').dataset.gx; gx.q[k] = t.value; gx.lim[k] = 80; clearTimeout(gxRepaint.__t); gxRepaint.__t = setTimeout(gxRepaint, 220); return; }
    if(t.matches('.lf-n')) gxLive(t.closest('.lf-r')); });
  document.addEventListener('change', e => { const t = e.target; if(!t.closest || !t.closest('.gx')) return; const k = t.closest('.gx').dataset.gx;
    if(t.matches('[data-gxty]')){ gx.ty[k] = t.value; gx.lim[k] = 80; gxRepaint(); }
    if(t.matches('[data-gxso]')){ gx.so[k] = t.value; gxRepaint(); } });
  document.addEventListener('keydown', e => { if(e.key !== 'Enter') return; const t = e.target; if(!t.matches || !t.matches('.gx .lf-n')) return; e.preventDefault(); const b = t.closest('.lf-r').querySelector('[data-gxsave]'); if(b && !b.disabled) b.click(); });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return; const box = t.closest('.gx'); if(!box) return; const k = box.dataset.gx, A = GM[k]; if(!A) return;
    const b = t.closest('[data-gxflt], [data-gxck], [data-gxall], [data-gxsave], [data-gxuse], [data-gxdist], [data-gxlink], [data-gxdel], [data-gxfile], [data-gxbulk], [data-gxmore], [data-gxseen], [data-gxseenall]'); if(!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if(b.dataset.gxseenall){ b.disabled = true; try{ await nmSeenAdd((A.items() || []).filter(o => nmIsNew('g' + k, o.n)).map(o => nmSeenKey('g' + k, o.n))); gxRepaint(); shrToast('تأیید شد'); }catch(er){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    if(b.dataset.gxseen){ const n0 = b.closest('.lf-r').dataset.gxk; b.disabled = true; try{ await nmSeenAdd([nmSeenKey('g' + k, n0)]); gxRepaint(); shrToast('تأیید شد'); }catch(er){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const after = msg => { clearNetCache(); try{ ctrInvalidate(); }catch(er){} if(msg) try{ shrToast(msg); }catch(er){} try{ ctcRepaint(); }catch(er){ gxRepaint(); } };
    const run = async (fn, msg) => { b.disabled = true; try{ const r = await fn(); if(r !== false) return after(msg); }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); } b.disabled = false; };
    if(b.dataset.gxflt){ gx.f[k] = b.dataset.gxflt; gx.lim[k] = 80; gxRepaint(); return; }
    if(b.dataset.gxmore){ gx.lim[k] = (gx.lim[k] || 80) + 80; gxRepaint(); return; }
    if(b.dataset.gxall){ const R = Array.from(box.querySelectorAll('.lf-r')).map(r => k + ':' + r.dataset.gxk), all = R.every(v => gx.sel.has(v)); R.forEach(v => all ? gx.sel.delete(v) : gx.sel.add(v)); gxRepaint(); return; }
    if(b.dataset.gxbulk){ const sel = Array.from(gx.sel).filter(v => v.indexOf(k + ':') === 0).map(v => v.slice(k.length + 1));
      if(b.dataset.gxbulk === 'clr'){ sel.forEach(n => gx.sel.delete(k + ':' + n)); gxRepaint(); return; }
      const v = gxClean((box.querySelector('.lf-bn') || {}).value || '');
      if(b.dataset.gxbulk === 'merge' && !v){ showDialog('warn', 'یکی کردن', 'نام درستی را که همه در آن یکی شوند بنویسید.'); return; }
      if(!(await askConfirm(b.dataset.gxbulk === 'merge' ? 'یکی کردن گروهی' : 'حذف گروهی', toFa(sel.length) + ' ' + A.t + ' (' + sel.slice(0, 8).join('، ') + (sel.length > 8 ? '، …' : '') + ')' + (b.dataset.gxbulk === 'merge' ? ' در «' + v + '» یکی' : ' حذف') + ' شوند؟', 'ادامه'))) return;
      b.disabled = true; let ok = 0; const items = A.items() || [];
      for(const n of sel){ if(n === v) continue; try{ const r = b.dataset.gxbulk === 'merge' ? await A.merge(n, v, true) : await A.remove(n, '', items.find(o => o.n === n) || {n, u: 0}); if(r !== false){ ok++; gx.sel.delete(k + ':' + n); gx.ed.delete(k + ':' + n); } }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); break; } }
      return after(toFa(ok) + ' مورد انجام شد'); }
    const r = b.closest('.lf-r'); if(!r) return; const n = r.dataset.gxk;
    if(b.dataset.gxck){ const v = k + ':' + n; gx.sel.has(v) ? gx.sel.delete(v) : gx.sel.add(v); gxRepaint(); return; }
    if(b.dataset.gxuse != null){ const i = r.querySelector('.lf-n'); i.value = b.dataset.gxuse; gxLive(r); i.focus(); return; }
    if(b.dataset.gxfile){ try{ A.open && A.open(n); }catch(er){} return; }
    if(b.dataset.gxdist){ let L = []; try{ L = JSON.parse(b.dataset.gxdist); }catch(er){} return run(async () => { for(const x of L) await A.distinct(n, x); }, 'جدا ماندند؛ دیگر پیشنهاد نمی‌شوند'); }
    if(b.dataset.gxlink){ return run(() => A.link(n, b.dataset.gxlink, n), 'هر دو املا ماندند و یک طرف شمرده می‌شوند'); }
    if(b.dataset.gxdel){ const items = A.items() || []; return run(async () => { const x = await A.remove(n, '', items.find(o => o.n === n) || {n, u: 0}); if(x !== false) gx.ed.delete(k + ':' + n); return x; }, '«' + n + '» حذف شد'); }
    if(b.dataset.gxsave){ const X = gxData(k), o = X.I.find(x => x.n === n) || {n, u: 0}, P = gxPrev(k, o, r.querySelector('.lf-n').value, X.I); if(!P.ok) return;
      return run(async () => { const x = await A.merge(n, P.to, true); if(x !== false){ gx.ed.delete(k + ':' + n); try{ await nmSeenAdd([nmSeenKey('g' + k, n), nmSeenKey('g' + k, P.to)]); }catch(er2){} } return x; }, '«' + n + '» ← «' + P.to + '»'); }
  }, true);
  window.gmHtml = gmHtml;
  const gmRepaint = () => { try{ ctcRepaint(); }catch(e){} };
  document.addEventListener('input', e => { const i = e.target; if(!i.matches || !i.matches('[data-gmq]')) return; gm.q[i.dataset.gmq] = i.value; gm.lim = 60; clearTimeout(gmRepaint.__t); gmRepaint.__t = setTimeout(() => { ctcRepaint(); const n = document.querySelector('[data-gmq="' + i.dataset.gmq + '"]'); if(n){ n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 220); });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return; const box = t.closest('.gm'); if(!box) return; const k = box.dataset.gm, A = GM[k]; if(!A) return;
    const b = t.closest('[data-gmoth], [data-gmfloor], [data-gmkeep], [data-gmno], [data-gmlink], [data-gmlinkto], [data-gmopen], [data-gmck], [data-gmren], [data-gmdel], [data-gmfile], [data-gmbulk], [data-gmmore]'); if(!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const items = () => A.items() || [], itemOf = n => items().find(o => o.n === n) || {n, u: 0};
    const run = async (fn, msg) => { b.disabled = true; try{ const r = await fn(); if(r !== false){ clearNetCache(); try{ ctrInvalidate(); }catch(er){} if(msg) try{ shrToast(msg); }catch(er){} } }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); } b.disabled = false; gmRepaint(); };
    if(b.dataset.gmfloor){ let v = b.dataset.v; if(!v){ const se = b.closest('.gm-fq').querySelector('.gm-fsel'); v = se ? se.value : ''; }
      if(!v){ showDialog('warn', 'طبقه', 'طبقه را از فهرست انتخاب کنید.'); return; }
      const fnI = b.closest('.gm-fq') && b.closest('.gm-fq').querySelector('.gm-fn'); const nm = fnI ? fnI.value : '';
      return run(() => A.setFloor(b.dataset.gmfloor, v, nm), 'طبقهٔ «' + b.dataset.gmfloor + '» ثبت شد و ردیف‌ها اصلاح شدند'); }
    if(b.dataset.gmoth){ const w = b.closest('.gm-oth'), bx = w.querySelector('.gm-otb'); bx.hidden = false; b.hidden = true; const i = bx.querySelector('input'); if(i) i.focus(); return; }
    if(b.dataset.gmmore){ gm.lim = (gm.lim || 60) + 60; gmRepaint(); return; }
    if(b.dataset.gmck != null){ const v = k + ':' + b.dataset.gmck; gm.sel.has(v) ? gm.sel.delete(v) : gm.sel.add(v); gmRepaint(); return; }
    if(b.dataset.gmopen != null){ const v = b.dataset.gmopen ? k + ':' + b.dataset.gmopen : ''; gm.open = gm.open === v ? '' : v; gmRepaint(); return; }
    if(b.dataset.gmfile){ A.open && A.open(b.dataset.gmfile); return; }
    if(b.dataset.gmkeep){ const lbOf = n => { const P = gmLocId(n); return P ? P.v : n; }; return run(() => A.merge(b.dataset.gmdrop, b.dataset.gmkeep), '«' + lbOf(b.dataset.gmdrop) + '» با «' + lbOf(b.dataset.gmkeep) + '» جایگزین شد'); }
    if(b.dataset.gmno){ return run(() => A.distinct(b.dataset.gmno, b.dataset.b), 'جدا ماندند؛ دیگر پیشنهاد نمی‌شوند'); }
    if(b.dataset.gmlink){ return run(() => A.link(b.dataset.gmlink, b.dataset.b, b.dataset.gmlink), 'هر دو املا ماندند و یک طرف شمرده می‌شوند'); }
    if(b.dataset.gmlinkto){ let to = b.dataset.to; if(!to){ const w = b.closest('.gm-oth'), i = w && w.querySelector('.gm-oi'), fsl = w && w.querySelector('.gm-of'); to = String((i || {}).value || '').replace(/\s+/g, ' ').trim();
        if(fsl){ const fv = fsl.value; if(!fv){ showDialog('warn', 'طبقه', 'اول طبقه را انتخاب کنید؛ محل بدون طبقه ثبت نمی‌شود.'); return; }
          if(fv === 'none' || fv === '*') return run(() => A.setFloor(b.dataset.gmlinkto, fv, to), '«' + b.dataset.gmlinkto + '» ثبت شد');
          to = slCompose([fv], to); } }
      if(!to){ showDialog('warn', 'جای درست', 'محل یا فضای درست را بنویسید یا از فهرست انتخاب کنید.'); return; }
      return run(() => A.link(b.dataset.gmlinkto, to), '«' + b.dataset.gmlinkto + '» به «' + to + '» وصل شد'); }
    if(b.dataset.gmren){ const n = b.dataset.gmren, v = String((b.closest('.gm-ed').querySelector('.gm-in') || {}).value || '').replace(/\s+/g, ' ').trim();
      if(!v || v === n){ showDialog('warn', 'جایگزین', 'موردی را که جای «' + n + '» می‌نشیند بنویسید یا از فهرست انتخاب کنید.'); return; }
      gm.open = ''; return run(() => A.merge(n, v), '«' + n + '» → «' + v + '»'); }
    if(b.dataset.gmdel){ const n = b.dataset.gmdel; gm.open = ''; return run(() => A.remove(n, '', itemOf(n)), '«' + n + '» حذف شد'); }
    if(b.dataset.gmbulk){ const sel = Array.from(gm.sel).filter(v => v.indexOf(k + ':') === 0).map(v => v.slice(k.length + 1));
      if(b.dataset.gmbulk === 'clr'){ sel.forEach(n => gm.sel.delete(k + ':' + n)); gmRepaint(); return; }
      const v = String((box.querySelector('.gm-bi') || {}).value || '').replace(/\s+/g, ' ').trim();
      if(b.dataset.gmbulk === 'merge' && !v){ showDialog('warn', 'یکی کردن', 'نام درستی را که همه در آن یکی شوند بنویسید.'); return; }
      if(!(await askConfirm(b.dataset.gmbulk === 'merge' ? 'یکی کردن گروهی' : 'حذف گروهی', toFa(sel.length) + ' ' + A.t + ' (' + sel.slice(0, 8).join('، ') + (sel.length > 8 ? '، …' : '') + ')' + (v ? ' در «' + v + '» یکی' : ' حذف') + ' شوند؟', 'ادامه'))) return;
      b.disabled = true; let ok = 0;
      for(const n of sel){ if(n === v) continue; try{ const r = b.dataset.gmbulk === 'merge' ? await A.merge(n, v, true) : await A.remove(n, v, itemOf(n)); if(r !== false){ ok++; gm.sel.delete(k + ':' + n); } }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); break; } }
      clearNetCache(); try{ ctrInvalidate(); }catch(er){} try{ shrToast(toFa(ok) + ' مورد انجام شد'); }catch(er){} gmRepaint(); return; }
  }, true);
  /* ستون‌ها از روی سرتیتر پیدا می‌شوند، پس ترتیب یا ستون اضافه مهم نیست */
  function ctdParseRows(aoa){
    const norm = v => String(v == null ? '' : v).replace(/[\s\u200c]+/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک');
    let hr = aoa.findIndex(r => (r || []).some(v => /نام|پیمانکار/.test(norm(v))));
    if(hr === -1) hr = 0;
    const H = (aoa[hr] || []).map(norm);
    const col = (...keys) => H.findIndex(h => keys.some(k => h.indexOf(norm(k)) !== -1));
    const ci = {n: col('نامپیمانکار') !== -1 ? col('نامپیمانکار') : col('پیمانکار'), c: col('نماینده', 'مسئول'), p1: col('تلفنهمراه', 'موبایل', 'همراه'),
      p2: col('تلفندیگر', 'تلفن۲', 'ثابت'), w: col('واتساپ'), e: col('ایمیل', 'email', 'mail'), a: col('نشانی', 'آدرس'), no: col('یادداشت', 'توضیح'),
      cn: col('نامقراردادی'), d: col('دیسیپلین', 'دسیپلین', 'رشته'), s: H.findIndex(h => h === norm('تخصص‌ها') || h === norm('تخصصها')),
      pn: col('ناممنتخب'), al: col('همهٔنام‌ها', 'همهنامها', 'همهٔنامها'), ct: col('قراردادها'), t: col('نوعطرف', 'نوع'), nid: col('شناسهٔملی', 'کدملی', 'شناسهملی'), eco: col('کداقتصادی'), iban: col('شبا'), bank: col('بانک'), hol: col('صاحبحساب')};
    if(ci.p1 === -1) ci.p1 = col('تلفن', 'شماره');
    if(ci.n === -1) return {rows: [], err:'ستون «نام پیمانکار» پیدا نشد.'};
    const cell = (r, i) => i === -1 ? '' : String(r[i] == null ? '' : r[i]).trim();
    const rows = [];
    aoa.slice(hr + 1).forEach((r, i) => {
      if(!r) return;
      const name = cell(r, ci.n); if(!name) return;
      const ph = [cell(r, ci.p1)].concat(cell(r, ci.p2).split(/[\/،,]+/)).map(x => x.trim()).filter(Boolean)
        .map(x => /^9\d{9}$/.test(toEn(x)) ? '0' + toEn(x) : x);
      rows.push({line: hr + i + 2, name, o: {c: cell(r, ci.c), p: ph, w: cell(r, ci.w), e: cell(r, ci.e), a: cell(r, ci.a), n: cell(r, ci.no), cn: cell(r, ci.cn), d: cell(r, ci.d), s: ctrTagsOf(cell(r, ci.s)).join('، '),
        ct: ctrTagsOf(cell(r, ci.ct)).filter(x => ctrContractsAuto(name).indexOf(x) === -1).join(' | '), t: ctdTypeKey(cell(r, ci.t)), nid: cell(r, ci.nid), eco: cell(r, ci.eco), iban: cell(r, ci.iban), bank: cell(r, ci.bank), hol: cell(r, ci.hol)}, pn: cell(r, ci.pn), al: ctrTagsOf(cell(r, ci.al))});
    });
    return {rows};
  }
  let ctdNameOps = [];      // از اکسل: نام‌های تازه برای یکی شدن و نام منتخب
  async function ctdImport(file){
    ctdNameOps = [];
    if(typeof XLSX === 'undefined'){ showDialog('warn','کمی صبر کنید','ابزار اکسل هنوز بارگذاری نشده؛ چند ثانیه بعد دوباره امتحان کنید.'); return; }
    let aoa = [];
    try{ const wb = XLSX.read(await file.arrayBuffer(), {type:'array'}); aoa = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {header:1, raw:false, defval:''}); }
    catch(e){ showDialog('err','فایل خوانده نشد','این فایل اکسل یا CSV معتبری نیست.'); return; }
    const {rows, err} = ctdParseRows(aoa);
    if(err){ showDialog('warn','ستون نام نیست', err + ' سطر اول فایل باید سرتیتر باشد؛ بهتر است اول «دانلود اکسل» را بگیرید و همان را پر کنید.'); return; }
    const known = new Set(ctdEntities().map(e => e.k));
    const plan = new Map(), bad = [];
    rows.forEach(x => {
      let canon = x.name; try{ canon = ctrCanon(canonicalName(x.name)); }catch(e){}
      const o = x.o;
      if(o.e && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.e)){ bad.push('سطر ' + toFa(x.line) + ': ایمیل «' + o.e + '»'); o.e = ''; }
      o.p = o.p.filter(v => { if(telOf(v).replace(/^\+/, '').length >= 7) return true; bad.push('سطر ' + toFa(x.line) + ': تلفن «' + v + '»'); return false; });
      if(o.w && telOf(o.w).replace(/^\+/, '').length < 7){ bad.push('سطر ' + toFa(x.line) + ': واتساپ «' + o.w + '»'); o.w = ''; }
      const old = ctrContactOf(canon) || {};
      const prev = plan.get(normName(canon));
      const base = prev ? prev.o : old;
      const m = {c: o.c || base.c || '', p: o.p.length ? Array.from(new Set(o.p)) : (base.p || []), w: o.w || base.w || '', e: o.e || base.e || '', a: o.a || base.a || '', n: o.n || base.n || '',
        cn: o.cn || base.cn || '', d: o.d || base.d || '', s: o.s || base.s || '', ct: o.ct || base.ct || '',
        fn: base.fn || '', ln: base.ln || '', co: base.co || '', ad: base.ad || '', t: o.t || base.t || '',
        nid: o.nid || base.nid || '', eco: o.eco || base.eco || '', iban: o.iban || base.iban || '', bank: o.bank || base.bank || '', hol: o.hol || base.hol || ''};
      /* نام‌های تازه برای یکی شدن، و نام منتخب */
      ctdNameOps.push({canon, al: (x.al || []).filter(n => normName(n) !== normName(canon) && !ctrNamesOf(canon).some(y => normName(y) === normName(n))), pn: x.pn});
      const same = JSON.stringify([m.c, m.p, m.w, m.e, m.a, m.n, m.cn, m.d, m.s, m.ct, m.t, m.nid, m.eco, m.iban, m.bank, m.hol]) === JSON.stringify([old.c || '', old.p || [], old.w || '', old.e || '', old.a || '', old.n || '', old.cn || '', old.d || '', old.s || '', old.ct || '', old.t || '', old.nid || '', old.eco || '', old.iban || '', old.bank || '', old.hol || '']);
      if(same && !prev) return;
      plan.set(normName(canon), {canon, o: m, isNew: !ctrContactOf(canon), unknown: !known.has(normName(canon))});
    });
    const items = Array.from(plan.values());
    const ops = ctdNameOps.filter(o => o.al.length || (o.pn && normName(o.pn) !== normName(ctrCanon(o.canon))));
    if(!items.length && !ops.length){ showDialog('ok','تغییری نیست', 'همهٔ ' + toFa(rows.length) + ' سطر فایل با اطلاعات فعلی یکی است.' + (bad.length ? '\n' + bad.slice(0, 6).join('\n') : '')); return; }
    const nNew = items.filter(x => x.isNew).length, nUnk = items.filter(x => x.unknown).length;
    const msg = toFa(rows.length) + ' سطر خوانده شد.\n'
      + '• ' + toFa(nNew) + ' پیمانکار اطلاعات تماس تازه می‌گیرد\n'
      + '• ' + toFa(items.length - nNew) + ' پیمانکار به‌روز می‌شود\n'
      + (nUnk ? '• ' + toFa(nUnk) + ' نام در گزارش‌ها نیست و جدا ذخیره می‌شود\n' : '')
      + (bad.length ? '• ' + toFa(bad.length) + ' خانهٔ نادرست کنار گذاشته شد:\n   ' + bad.slice(0, 5).join('\n   ') + (bad.length > 5 ? '\n   …' : '') + '\n' : '')
      + (ops.length ? '• نام‌ها: ' + toFa(ops.reduce((t, o) => t + o.al.length, 0)) + ' املای تازه یکی می‌شود و ' + toFa(ops.filter(o => o.pn && normName(o.pn) !== normName(ctrCanon(o.canon))).length) + ' نام منتخب عوض می‌شود\n' : '')
      + 'خانه‌های خالی اطلاعات قبلی را پاک نمی‌کنند.';
    if(!(await askConfirm('بارگذاری اکسل تماس‌ها', msg, 'ذخیره'))) return;
    const btn = document.querySelector('[data-ctdxl="in"]'); if(btn){ btn.disabled = true; btn.lastChild.textContent = 'در حال ذخیره…'; }
    let fail = 0;
    try{
      /* ردیف‌های قبلیِ همین نام‌ها پاک و همه با یک درخواست نوشته می‌شوند */
      const olds = items.map(x => ctrContactOf(x.canon)).filter(c => c && c.name);
      for(let i = 0; i < olds.length; i += 8)
        await Promise.all(olds.slice(i, i + 8).map(c => recDel(CTR_CONTACT_KIND, c.name).catch(() => { fail++; })));
      const body = items.map(x => { const cl = {}; Object.keys(x.o).forEach(k => { const v = x.o[k]; if(Array.isArray(v) ? v.length : v) cl[k] = v; }); x.clean = cl; return {kind: CTR_CONTACT_KIND, value: x.canon + '\u00a6' + JSON.stringify(cl)}; });
      for(let i = 0; i < body.length; i += 200)
        await listsPut(body.slice(i, i + 200), 'ignore');
      olds.forEach(c => ctrContacts.delete(normName(c.name)));
      items.forEach(x => ctrContacts.set(normName(x.canon), Object.assign({}, x.clean, {name: x.canon})));
      try{ localStorage.setItem(('siteLogM.ctrContacts.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })()), JSON.stringify(Array.from(ctrContacts.values()))); }catch(e){}
      for(const o of ops){
        for(const n of o.al){ try{ await kxLink(o.canon, n, true); }catch(e){ fail++; } }
        if(o.pn && normName(o.pn) !== normName(ctrCanon(o.canon))){
          if(ctrNamesOf(o.canon).some(y => normName(y) === normName(o.pn))){ try{ await kxSetPrimary(o.pn); }catch(e){ fail++; } }
          else{ try{ await kxLink(o.canon, o.pn, true); await kxSetPrimary(o.pn); }catch(e){ fail++; } }
        }
      }
      clearNetCache();
      ctcRepaint(); ctcRefreshDom('');
      showDialog(fail ? 'warn' : 'ok', 'بارگذاری شد', 'اطلاعات تماس ' + toFa(items.length) + ' پیمانکار ذخیره شد.' + (fail ? ' (' + toFa(fail) + ' پاک‌سازی قبلی ناموفق بود)' : ''));
    }catch(err){ showDialog('err','ذخیره نشد', friendlyErr(err)); ctcRepaint(); }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ctdxl]');
    if(!b) return;
    if(b.dataset.ctdxl === 'out') ctdExport();
    else if(b.dataset.ctdxl === 'tpl') ctdTemplate();
    else if(can('ctr.contact')){ const f = document.getElementById('ctdFile'); if(f){ f.value = ''; f.click(); } }
  });
  document.addEventListener('change', e => {
    if(!e.target || e.target.id !== 'ctdFile' || !e.target.files || !e.target.files[0]) return;
    ctdImport(e.target.files[0]);
  });
  const CDX_I = {
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    prof:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9.5" cy="11" r="2.3"/><path d="M6 16.5c.7-1.7 2-2.6 3.5-2.6s2.8.9 3.5 2.6M15 10h3M15 13.5h3"/></svg>',
    fix:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7h11M8 12h11M8 17h7"/><path d="M4 7h.01M4 12h.01M4 17h.01"/></svg>',
    chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>'
  };
  /* شمار قرارداد و صورت وضعیت هر پرونده، یک بار برای کل فهرست */
  function ctdDocIndex(){
    const m = new Map();
    const kOf = p => { let c = p; try{ c = ctrCanon(canonicalName(p)); const sp = splitParts(c); if(sp) c = sp.n; }catch(e){} return normName(c); };
    ctrAllContracts().concat(ctrAllStatements()).forEach(d => { if(!d.p) return; const k = kOf(d.p); if(!k) return; const o = m.get(k) || {nc: 0, ns: 0}; if(d.k === 'c') o.nc++; else o.ns++; m.set(k, o); });
    return m;
  }
  /* پنج قلم اصلی پرونده: تماس، نام قراردادی، دیسیپلین، تخصص، قرارداد */
  function ctdInfoOf(e, di){
    const c = ctrContactOf(e.canon) || {}, dx = di.get(e.k) || {nc: 0, ns: 0};
    const nc = Math.max(dx.nc, 0) + ctrTagsOf(c.ct).length, sk = ctrTagsOf(c.s);
    const skills = sk.length ? sk : (e.skills && e.skills.size ? Array.from(e.skills.keys()) : []);
    const tel = !!(c.p && c.p.length) || (Array.isArray(c.r) && c.r.some(x => x && x.p));
    /* هر نوع، اقلام خودش: مشاور ← تلفن، دیسیپلین، سمت؛ کارفرما ← تلفن، سمت؛ پیمانکار ← هر پنج قلم */
    const chk = c.t === 'cons' ? [['تلفن', tel], ['دیسیپلین', !!c.d], ['سمت', !!c.ro]]
      : c.t === 'emp' ? [['تلفن', tel], ['سمت', !!c.ro]]
      : c.t === 'own' ? [['تلفن', tel], ['واحد', !!(typeof unitsOfOwner === 'function' && unitsOfOwner(e.canon).length)]]
      : [['تلفن', tel], ['نام قراردادی', !!c.cn || dx.nc + dx.ns > 0], ['دیسیپلین', !!c.d], ['تخصص', skills.length > 0], ['قرارداد', nc > 0]];
    const miss = chk.filter(x => !x[1]).map(x => x[0]);
    return {c, nc, ns: dx.ns, skills, miss, score: 5 - Math.round(miss.length * 5 / chk.length), has: !!ctrContactOf(e.canon)};
  }
  let ctdSugCache = {sig: '', v: null};
  function ctdSug(){
    let sig = ''; try{ sig = ctrBuild().sig + '|' + ((allRows || []).length) + '|' + ((typeof adminAll !== 'undefined' && adminAll) ? adminAll.length : 0); }catch(e){}
    if(ctdSugCache.v && ctdSugCache.sig === sig) return ctdSugCache.v;
    let v = {pairs: [], multi: []}; try{ v = kxSuggest(kxStats()); }catch(e){}
    ctdSugCache = {sig, v}; return v;
  }
  /* پرسنل پروژه در پروندهٔ نیروی انسانی: نام و سمت؛ سمت را مدیر همین‌جا عوض می‌کند */
  /* تیم و نوع تیم هر نفر همین‌جا (تیم مدیریت پروژه یا یک تیم بیرونی: مشاور/طراح، کارفرما، پیمانکار، مالک) */
  const CTD_TT = [['cons', 'مشاور / طراح'], ['emp', 'کارفرما'], ['ctr', 'پیمانکار'], ['own', 'مالک']];
  const ctdTypeOfParty = co => { try{ const c = ctrContactOf(co); const t = c && c.t; return t === 'sup' ? 'ctr' : (['cons', 'emp', 'ctr', 'own'].indexOf(t) !== -1 ? t : 'cons'); }catch(e){ return 'cons'; } };
  function ctdTeamSelHtml(n){
    let co = ''; try{ co = window.extPartyOf ? window.extPartyOf(n) || '' : ''; }catch(e){}
    let teams = []; try{ teams = Array.from(new Set((window.listNamesAll ? window.listNamesAll() : listNames()).map(u => window.extPartyOf(u)).filter(Boolean))); }catch(e){}
    if(co && teams.indexOf(co) === -1) teams.push(co);
    let files = []; try{ files = Array.from(ctrContacts.values()).filter(c => c && c.name && ['cons', 'emp', 'own'].indexOf(c.t) !== -1 && teams.indexOf(c.name) === -1).map(c => c.name); }catch(e){}
    const tOf = t => { try{ return window.coTypeOf(t); }catch(e){ return 'cons'; } }, tl = t => (CTD_TT.find(x => x[0] === t) || CTD_TT[0])[1];
    const o = (v, t, sel) => '<option value="' + esc(v) + '"' + (sel ? ' selected' : '') + '>' + esc(t) + '</option>';
    return '<span class="cdx-tm"><select class="cdx-tsel" data-cdxteam="' + esc(n) + '" aria-label="تیم ' + esc(n) + '">' + o('', 'تیم مدیریت پروژه', !co)
      + (teams.length ? '<optgroup label="تیم‌های بیرونی">' + teams.sort((a, b) => a.localeCompare(b, 'fa')).map(t => o(t, t + ' — ' + tl(tOf(t)), t === co)).join('') + '</optgroup>' : '')
      + (files.length ? '<optgroup label="از پرونده‌ها (تیم تازه)">' + files.sort((a, b) => a.localeCompare(b, 'fa')).map(t => o(t, t, false)).join('') + '</optgroup>' : '')
      + o('__new', '+ تیم تازه…', false) + '</select>'
      + (co ? '<select class="cdx-tsel t" data-cdxteamt="' + esc(n) + '" aria-label="نوع تیم ' + esc(co) + '">' + CTD_TT.map(([k, t]) => o(k, t, tOf(co) === k)).join('') + '</select>' : '') + '</span>';
  }
  document.addEventListener('change', async e => {
    const s1 = e.target.closest && e.target.closest('[data-cdxteam], [data-cdxteamt]'); if(!s1) return;
    let adm = false; try{ adm = isAdminUser(); }catch(er){} if(!adm) return;
    const n = s1.dataset.cdxteam || s1.dataset.cdxteamt; s1.disabled = true;
    try{
      if(s1.dataset.cdxteamt){ const r = await window.coSideApply(n, s1.value); if(r === 'ok') try{ shrToast('نوع تیم ثبت شد'); }catch(er){} }
      else{ let v = s1.value;
        if(v === '__new'){ v = String(window.prompt('نام تیم (مثلاً نام شرکت مشاور، کارفرما یا پیمانکار):', '') || '').trim(); if(!v){ ctcRepaint(); return; } }
        const known = (function(){ try{ return (window.listNamesAll ? window.listNamesAll() : listNames()).some(u => window.extPartyOf(u) === v); }catch(er){ return false; } })();
        const t = !v ? '' : known ? window.coTypeOf(v) : ctdTypeOfParty(v);
        if(v) await window.extSaveParty(n, v, t); else await window.extSaveParty(n, '');
        try{ shrToast(v ? n + ' ← تیم «' + v + '»' : n + ' ← تیم مدیریت پروژه'); }catch(er){} }
    }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
    try{ document.dispatchEvent(new CustomEvent('pm:people')); }catch(er){}
    ctcRepaint();
  });
