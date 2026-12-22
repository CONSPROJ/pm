  /* ====== محل در ردیف‌های گزارش روزانه: طبقه ← محل ← محل جزء ======
     طبقه از فهرست طبقات پروژه؛ یک پیمانکار می‌تواند در چند طبقه باشد.
     محل: «همهٔ فضاها»، واحدهای طبقه و فضاهای همان طبقه و فضاهای عمومی
     (لابی، لیفت، نما…). محل جزء فقط برای واحد، از اجزای همان واحد.
     مقدار در ستون‌های قبلی می‌نشیند (همان که floorKeysOf می‌خواند):
       یک طبقه:  واحد ← «۵۰۲»، فضا ← «طبقهٔ ۵ · لابی»، کل طبقه ← «طبقهٔ ۵»
       چند طبقه: «طبقهٔ ۵، طبقهٔ ۶» یا «طبقهٔ ۵، طبقهٔ ۶ · راهرو»
     مقدار گزارش‌های قبلی تا کسی طبقه یا محل را عوض نکند دست نمی‌خورد. */
  const SL_ALL_L1 = 'همهٔ فضاها';
  const slFlN = x => toEn(String(x || '')).replace(/[\u0654\u200cٔ\s]/g, '').toUpperCase();
  const slFloorByLabel = h => { h = String(h || '').trim(); const n = slFlN(h); return spFloors().find(x => x.label === h || x.key === h || x.key === toEn(h)) || spFloors().find(x => slFlN(x.label) === n || slFlN(x.key) === n); };
  function slParse(z){
    z = String(z || '').trim(); if(!z) return {fs: [], l1: ''};
    /* چند طبقه، هر کدام با محل خودش: «طبقهٔ ۵ · لابی؛ طبقهٔ ۶ · ۶۰۱» */
    if(z.indexOf('؛') !== -1){
      const per = {}, fs = [];
      z.split(/\s*؛\s*/).filter(Boolean).forEach(seg => { const p = slParse(seg); (p.fs || []).forEach(k => { if(fs.indexOf(k) === -1) fs.push(k); per[k] = p.l1 || ''; }); });
      if(fs.length) return {fs, l1: '', per};
    }
    const F = spFloors(), zf = toEn(z);
    const heads = h => { const P = h.split(/\s*،\s*/).filter(Boolean); const L = P.map(slFloorByLabel); return L.length && L.every(Boolean) ? L.map(x => x.key) : null; };
    const i = z.indexOf(' · ');
    if(i > 0){ const fs = heads(z.slice(0, i)); if(fs) return {fs, l1: z.slice(i + 3).trim()}; }
    { const fs = heads(z); if(fs) return {fs, l1: ''}; }
    const fu = F.find(x => (x.units || []).indexOf(zf) !== -1);
    if(fu) return {fs: [fu.key], l1: zf};
    let ks = []; try{ ks = floorKeysOf(z) || []; }catch(e){}
    if(ks.length === 1) return {fs: [ks[0]], l1: z, raw: 1};
    return {fs: ks.length > 1 ? ['ALL'] : [], l1: z, raw: 1};
  }
  function slCompose(fs, l1){
    l1 = String(l1 || '').trim(); if(l1 === SL_ALL_L1) l1 = '';
    fs = (fs || []).filter(Boolean);
    if(!fs.length || fs[0] === 'ALL') return l1;
    if(fs.length > 1){ const lb = fs.map(k => (slFloorByLabel(k) || {label: k}).label).join('، '); return l1 ? lb + ' · ' + l1 : lb; }
    const fl = slFloorByLabel(fs[0]); if(!fl) return l1;
    if(!l1) return fl.label;
    if((fl.units || []).indexOf(toEn(l1)) !== -1) return toEn(l1);
    try{ const ks = floorKeysOf(l1) || []; if(ks.length === 1 && ks[0] === fl.key) return l1; }catch(e){}
    return fl.label + ' · ' + l1;
  }
  function slDL(id, vals){
    let dl = document.getElementById(id); if(!dl){ dl = document.createElement('datalist'); dl.id = id; document.body.appendChild(dl); }
    dl.innerHTML = vals.map(v => '<option value="' + esc(v.v) + '"' + (v.t && v.t !== v.v ? ' label="' + esc(v.t) + '"' : '') + '>').join('');
    return id;
  }
  function slL1List(fs){
    fs = fs || [];
    if(!fs.length) return 'zoneList';
    const all = {v: SL_ALL_L1, t: fs.length > 1 || fs[0] === 'ALL' ? 'همهٔ فضاهای طبقه‌های انتخاب‌شده' : 'کل طبقه'};
    if(fs[0] === 'ALL' || fs.length > 1){
      /* چند طبقه: فقط فضاهای مشترک (واحد مال یک طبقه است) */
      const S = new Set(fs[0] === 'ALL' ? ['نما', 'راه‌پله', 'آسانسور', 'شفت', 'محوطه', 'بام'] : []);
      spZonesOf('*').forEach(z => S.add(z));
      (fs[0] === 'ALL' ? spFloors().map(x => x.key) : fs).forEach(k => spZonesOf(k).forEach(z => S.add(z)));
      return slDL('slL1_' + fs.join('_'), [all].concat(Array.from(S).map(v => ({v}))));
    }
    return slDL('slL1_' + fs[0], [all].concat(spL1(fs[0]).map(o => ({v: o.unit ? o.v : o.t, t: o.unit ? spUnitLb(o.v) : ''}))));
  }
  function slIsUnit(fs, l1){ if(!fs || fs.length !== 1) return false; const fl = slFloorByLabel(fs[0]); return !!(fl && (fl.units || []).indexOf(toEn(String(l1 || '').trim())) !== -1); }
  const slFsOf = row => String(row.dataset.fls || '').split(',').filter(Boolean);
  const slPerOf = row => { try{ return JSON.parse(row.dataset.flz || '{}') || {}; }catch(e){ return {}; } };
  /* مقدار «محل کارکرد» ردیف: اگر برای هر طبقه محل جدا تعیین شده، هر طبقه با محل خودش */
  function slComposeRow(row, l1){
    const fs = slFsOf(row), per = slPerOf(row);
    if(fs.length > 1 && fs[0] !== 'ALL' && fs.some(k => String(per[k] || '').trim())) return fs.map(k => slCompose([k], String(per[k] || '').trim() || l1)).join('؛ ');
    return slCompose(fs, l1);
  }
  function slFloorBtnText(fs){
    if(!fs.length) return '<span class="ph">انتخاب طبقه</span>';
    if(fs[0] === 'ALL') return 'کل ساختمان';
    const L = fs.map(k => (slFloorByLabel(k) || {label: k}).label);
    return L.length > 2 ? esc(L.slice(0, 2).join('، ')) + ' <u>+' + toFa(L.length - 2) + '</u>' : esc(L.join('، '));
  }
  const SL_FI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M5 9h14M5 15h14"/></svg>';
  /* HTML: طبقه (چندانتخابی) + محل + محل جزء + خانهٔ پنهانِ «محل کارکرد» */
  function slHtml(zoneCls, subCls, zone, sub, idz, idp, opt){
    const P = slParse(zone), multi = !!(opt && opt.multi), M = multi ? slSubSplit(P.l1) : [], unit = !!subCls && (multi ? M.length === 1 && slIsUnit(P.fs, M[0]) : slIsUnit(P.fs, P.l1));
    const l1v = multi ? '' : P.l1 ? (unit ? toFa(P.l1) : P.l1) : '';
    const ph = P.fs.length ? (multi ? (M.length ? '+ محل دیگر' : 'یک یا چند محل (واحد یا فضا)') : 'همهٔ فضاها، واحد یا فضای عمومی') : 'اول طبقه را انتخاب کنید';
    const inp = '<input type="text" id="' + idz + '" class="sl-1" value="' + esc(l1v) + '" data-list="' + slL1List(P.fs) + '" placeholder="' + ph + '" autocomplete="off"' + (P.fs.length ? '' : ' readonly') + '>';
    return '<div class="sl-row' + (subCls ? '' : ' sl-two') + (multi ? ' sl-multi' : '') + '" data-slzc="' + zoneCls + '" data-fls="' + esc(P.fs.join(',')) + '"' + (multi ? ' data-l1m="' + esc(JSON.stringify(M)) + '"' : '') + (P.per ? ' data-flz="' + esc(JSON.stringify(P.per)) + '"' : '') + '>'
      + '<div class="field sl-fw"><label>طبقه <small>یک یا چند</small></label><button type="button" class="flp-btn sl-fb">' + SL_FI + '<span>' + slFloorBtnText(P.fs) + '</span><i>▾</i></button></div>'
      + '<div class="field sl-1w"><label for="' + idz + '">محل' + (multi ? ' <small>یک یا چند</small>' : '') + '</label>' + (multi ? '<div class="sl-2box sl-1box">' + sl1Chips(M) + inp + '</div>' : inp) + '</div>'
      + (!subCls ? '' : '<div class="field sl-2w"' + (unit || sub ? '' : ' hidden') + '><label for="' + idp + '">محل جزء <small>یک یا چند</small></label><div class="sl-2box">' + slChips(sub) + '<input type="text" id="' + idp + '" class="sl-2in" data-list="' + (unit ? slDL('slL2_' + toEn(P.l1), spPartsOf(toEn(P.l1)).map(v => ({v}))) : slDL('slL2f_' + toEn(P.fs.join('_')), (P.fs.length === 1 ? spZonesOf(P.fs[0]) : []).map(v => ({v})))) + '" placeholder="' + (sub ? '+ جزء دیگر' : 'اجزای واحد') + '" autocomplete="off"></div><input type="hidden" class="' + subCls + ' sl-2v" value="' + esc(sub || '') + '"></div>')
      + '<input type="hidden" class="' + zoneCls + '" value="' + esc(zone || '') + '">'
      + '</div>';
  }
  window.slHtml = slHtml;
  /* «محل» چندتایی (صورت وضعیت و قرارداد): هر محل یک برچسب؛ مقدار «طبقه · لابی، راهرو، ۵۰۱» */
  const sl1Disp = v => /^\d+$/.test(String(v)) ? toFa(v) : v;
  function sl1Chips(M){ return (M || []).map(x => '<span class="sl-chip sl-1c" data-v="' + esc(x) + '">' + esc(sl1Disp(x)) + '<button type="button" data-sl1x="1" aria-label="حذف">×</button></span>').join(''); }
  const sl1Of = row => { try{ return JSON.parse(row.dataset.l1m || '[]') || []; }catch(e){ return []; } };
  function sl1Set(row, M){ M = Array.from(new Set(M.map(x => String(x).trim()).filter(Boolean)));
    row.dataset.l1m = JSON.stringify(M); const box = row.querySelector('.sl-1box'), inp = row.querySelector('.sl-1'); if(!box || !inp) return;
    box.querySelectorAll('.sl-1c').forEach(c => c.remove()); inp.insertAdjacentHTML('beforebegin', sl1Chips(M));
    if(slFsOf(row).length) inp.placeholder = M.length ? '+ محل دیگر' : 'یک یا چند محل (واحد یا فضا)'; }
  function sl1Add(inp){ const row = inp.closest('.sl-row.sl-multi'); if(!row) return false;
    const raw = inp.value.trim().replace(/[،,؛]+$/, '').trim(); if(!raw) return false;
    const add = slSubSplit(raw).filter(v => v !== SL_ALL_L1).map(v => /^[\d۰-۹]+$/.test(v) ? toEn(v) : v);
    inp.value = ''; sl1Set(row, add.length ? sl1Of(row).concat(add) : []); slSync(row, false); return true; }
  document.addEventListener('keydown', e => { const t = e.target; if(!t || !t.classList || !t.classList.contains('sl-1') || !t.closest('.sl-multi')) return;
    if(e.key === 'Enter' || e.key === ',' || e.key === '،'){ if(t.value.trim()){ e.preventDefault(); sl1Add(t); } else if(e.key === 'Enter') e.preventDefault(); }
    else if(e.key === 'Backspace' && !t.value){ const row = t.closest('.sl-row'), M = sl1Of(row); if(M.length){ M.pop(); sl1Set(row, M); slSync(row, false); } } }, true);
  document.addEventListener('input', e => { const t = e.target; if(!t || !t.classList || !t.classList.contains('sl-1') || !t.closest('.sl-multi')) return;
    const dl = document.getElementById(t.getAttribute('data-list') || ''), v = t.value.trim();
    if(/[،,؛]$/.test(t.value) || (dl && v && e.inputType !== 'insertText' && e.inputType !== 'deleteContentBackward' && Array.from(dl.options).some(o => o.value === v))) sl1Add(t); }, true);
  document.addEventListener('change', e => { const t = e.target; if(!t || !t.classList || !t.classList.contains('sl-1') || !t.closest('.sl-multi')) return; if(t.value.trim()) sl1Add(t); }, true);
  document.addEventListener('focusout', e => { const t = e.target; if(t && t.classList && t.classList.contains('sl-1') && t.closest('.sl-multi') && t.value.trim()) setTimeout(() => { if(document.activeElement !== t && t.value.trim()) sl1Add(t); }, 180); });
  document.addEventListener('click', e => { const x = e.target.closest && e.target.closest('[data-sl1x]'); if(!x) return; e.preventDefault(); e.stopPropagation();
    const row = x.closest('.sl-row'), c = x.closest('.sl-chip'); sl1Set(row, sl1Of(row).filter(v => v !== c.dataset.v)); slSync(row, false); }, true);
  document.addEventListener('click', e => { const bx = e.target.closest && e.target.closest('.sl-1box'); if(bx && e.target === bx){ const i = bx.querySelector('.sl-1'); if(i) i.focus(); } });
  /* محل جزء چندتایی: هر جزء یک برچسب؛ مقدار ذخیره‌شده «الف، ب» در همان خانهٔ پنهان قبلی */
  const slSubSplit = v => String(v || '').split(/\s*[،,؛]\s*/).map(x => x.trim()).filter(Boolean);
  function slChips(v){ return slSubSplit(v).map(x => '<span class="sl-chip" data-v="' + esc(x) + '">' + esc(x) + '<button type="button" data-slchipx="1" aria-label="حذف">×</button></span>').join(''); }
  function slSubSet(w2, arr){
    const hv = w2.querySelector('.sl-2v'), box = w2.querySelector('.sl-2box'), inp = w2.querySelector('.sl-2in'); if(!hv || !box) return;
    const U = Array.from(new Set(arr)); const nv = U.join('، ');
    box.querySelectorAll('.sl-chip').forEach(c => c.remove()); inp.insertAdjacentHTML('beforebegin', slChips(nv));
    inp.placeholder = U.length ? '+ جزء دیگر' : 'اجزای واحد';
    if(hv.value !== nv){ hv.value = nv; hv.dispatchEvent(new Event('input', {bubbles: true})); hv.dispatchEvent(new Event('change', {bubbles: true})); }
  }
  function slSubAdd(inp){
    const w2 = inp.closest('.sl-2w'); if(!w2) return; const v = inp.value.trim().replace(/[،,؛]+$/, '').trim(); if(!v) return;
    inp.value = ''; slSubSet(w2, slSubSplit(w2.querySelector('.sl-2v').value).concat(slSubSplit(v)));
  }
  document.addEventListener('keydown', e => { const t = e.target; if(!t || !t.classList || !t.classList.contains('sl-2in')) return;
    if(e.key === 'Enter' || e.key === ',' || e.key === '،'){ if(t.value.trim()){ e.preventDefault(); slSubAdd(t); } }
    else if(e.key === 'Backspace' && !t.value){ const w2 = t.closest('.sl-2w'); const a = slSubSplit(w2.querySelector('.sl-2v').value); if(a.length){ a.pop(); slSubSet(w2, a); } } });
  document.addEventListener('change', e => { const t = e.target; if(t && t.classList && t.classList.contains('sl-2in')) slSubAdd(t); });
  document.addEventListener('input', e => { const t = e.target; if(!t || !t.classList || !t.classList.contains('sl-2in')) return;
    /* انتخاب از فهرست پیشنهاد: مقدار دقیقاً یکی از گزینه‌هاست */
    const dl = document.getElementById(t.getAttribute('data-list') || ''); const v = t.value.trim();
    if(/[،,؛]$/.test(t.value)) slSubAdd(t); else if(dl && v && Array.from(dl.options).some(o => o.value === v) && e.inputType !== 'insertText' && e.inputType !== 'deleteContentBackward') slSubAdd(t); });
  /* مقداری که از بیرون (انتخابگر طبقه/واحد) در خانهٔ پنهان گذاشته شود، برچسب‌ها را هم به‌روز می‌کند */
  const slChipSync = hv => { const w2 = hv.closest('.sl-2w'); if(!w2) return; const cur = Array.from(w2.querySelectorAll('.sl-chip')).map(c => c.dataset.v).join('، ');
    if(cur !== slSubSplit(hv.value).join('، ')){ w2.querySelectorAll('.sl-chip').forEach(c => c.remove()); const inp = w2.querySelector('.sl-2in'); if(inp) inp.insertAdjacentHTML('beforebegin', slChips(hv.value)); } };
  document.addEventListener('input', e => { const t = e.target; if(t && t.classList && t.classList.contains('sl-2v')) slChipSync(t); });
  document.addEventListener('change', e => { const t = e.target; if(t && t.classList && t.classList.contains('sl-2v')) slChipSync(t); });
  uiSync(() => { Array.from(document.getElementsByClassName('sl-2v')).forEach(hv => { if(hv.__lv !== hv.value){ hv.__lv = hv.value; slChipSync(hv); } }); }, 1500);
  document.addEventListener('focusout', e => { const t = e.target; if(t && t.classList && t.classList.contains('sl-2in') && t.value.trim()) setTimeout(() => { if(document.activeElement !== t) slSubAdd(t); }, 180); });
  document.addEventListener('click', e => { const x = e.target.closest && e.target.closest('[data-slchipx]'); if(!x) return; e.preventDefault(); e.stopPropagation();
    const w2 = x.closest('.sl-2w'), c = x.closest('.sl-chip'); slSubSet(w2, slSubSplit(w2.querySelector('.sl-2v').value).filter(v => v !== c.dataset.v)); }, true);
  window.slParse = slParse; window.slCompose = slCompose;
  function slSync(row, fromFloor){
    const fs = slFsOf(row), l10 = row.querySelector('.sl-1'), hz = row.querySelector('.' + row.dataset.slzc);
    const w2 = row.querySelector('.sl-2w'), s2 = w2 && (w2.querySelector('.sl-2in') || w2.querySelector('input'));
    const fb = row.querySelector('.sl-fb span'); if(fb) fb.innerHTML = slFloorBtnText(fs);
    const multi = row.classList.contains('sl-multi');
    /* حالت چندمحلی: «l1» مجازیِ برچسب‌هاست (ورودی فقط برای افزودن) */
    const l1 = !multi ? l10 : {get value(){ return sl1Of(row).join('، '); }, set value(v){ if(!v) sl1Set(row, []); }, setAttribute: (a, b) => l10.setAttribute(a, b), classList: l10.classList,
      set readOnly(v){ l10.readOnly = v; }, set placeholder(v){ l10.placeholder = /اول طبقه|جدا تعیین/.test(v) ? v : (sl1Of(row).length ? '+ محل دیگر' : 'یک یا چند محل (واحد یا فضا)'); }};
    if(multi && fromFloor && fs.length && fs[0] !== 'ALL'){
      const M = sl1Of(row), ok = v => fs.length === 1 ? spL1(fs[0]).some(o => o.v === toEn(v) || o.t === v) || !/^\d+$/.test(toEn(v)) : !/^\d+$/.test(toEn(v)) || fs.some(k => (slFloorByLabel(k) || {units: []}).units.indexOf(toEn(v)) !== -1);
      const M2 = M.filter(ok); if(M2.length !== M.length) sl1Set(row, M2);
    }
    if(fromFloor && !multi){
      /* محلی که در طبقه(های) تازه نیست پاک می‌شود */
      const v = l1.value.trim();
      if(v && v !== SL_ALL_L1 && fs.length && fs[0] !== 'ALL'){
        const ok = fs.length === 1 ? spL1(fs[0]).some(o => o.v === toEn(v) || o.t === v) : fs.every(k => spZonesOf(k).indexOf(v) !== -1);
        if(!ok) l1.value = '';
      }
      l1.setAttribute('data-list', slL1List(fs));
      l1.placeholder = fs.length ? 'همهٔ فضاها، واحد یا فضای عمومی' : 'اول طبقه را انتخاب کنید';
    }
    if(fromFloor && multi){ l1.setAttribute('data-list', slL1List(fs)); l1.placeholder = fs.length ? '' : 'اول طبقه را انتخاب کنید'; }
    const unit = multi ? sl1Of(row).length === 1 && slIsUnit(fs, sl1Of(row)[0]) : slIsUnit(fs, l1.value);
    if(w2){
      w2.hidden = !unit;
      if(unit) s2.setAttribute('data-list', slDL('slL2_' + toEn(l1.value.trim()), spPartsOf(toEn(l1.value.trim())).map(v => ({v}))));
      else if(w2.querySelector('.sl-2v') && w2.querySelector('.sl-2v').value){ s2.value = ''; slSubSet(w2, []); }
    }
    const perOn = fs.length > 1 && fs[0] !== 'ALL' && Object.keys(slPerOf(row)).some(k => fs.indexOf(k) !== -1 && String(slPerOf(row)[k] || '').trim());
    l1.readOnly = perOn; l1.classList.toggle('sl-per', perOn); if(perOn){ l1.placeholder = 'محل هر طبقه جدا تعیین شده'; if(l1.value) l1.value = ''; }
    /* بی‌طبقه، محل (یا محل جزء) جای طبقه نمی‌نشیند: اول طبقه */
    const noFl = !fs.length; row.classList.toggle('sl-nofl', noFl);
    if(noFl){ l10.readOnly = true; if(!multi) l10.placeholder = 'اول طبقه را انتخاب کنید'; if(s2) s2.readOnly = true;
      if(fromFloor && hz && hz.value){ hz.value = ''; hz.dispatchEvent(new Event('input', {bubbles: true})); hz.dispatchEvent(new Event('change', {bubbles: true})); } return; }
    l10.readOnly = perOn; if(s2) s2.readOnly = false;
    const nz = slComposeRow(row, l1.value);
    if(hz && hz.value !== nz){ hz.value = nz; hz.dispatchEvent(new Event('input', {bubbles: true})); hz.dispatchEvent(new Event('change', {bubbles: true})); }
  }
  document.addEventListener('change', e => {
    const t = e.target; if(!t || !t.classList || !t.classList.contains('sl-1')) return;
    const row = t.closest('.sl-row'); if(row) slSync(row, false);
  });
  document.addEventListener('input', e => {
    const t = e.target; if(!t || !t.classList || !t.classList.contains('sl-1')) return;
    const row = t.closest('.sl-row'); if(row) slSync(row, false);
  });
  /* پنجرهٔ انتخاب چند طبقه */
  function slPopClose(){ const p = document.getElementById('slPop'); if(p) p.remove(); }
  function slPopOpen(row, btn){
    slPopClose(); if(typeof flpClose === 'function') try{ flpClose(); }catch(e){}
    /* فهرست پیشنهادِ باز (محلِ ردیف) زیر/روی پنجرهٔ طبقات می‌ماند */
    try{ const ae = document.activeElement; if(ae && ae.blur && ae.matches && ae.matches('input')) ae.blur(); document.querySelectorAll('.combo-pop').forEach(p => { p.hidden = true; }); }catch(e){}
    const sel = new Set(slFsOf(row));
    /* همیشه چندانتخابی؛ با بیش از یک طبقه، برای هر طبقه می‌شود محل جدا گذاشت */
     const per = slPerOf(row);
    const pop = document.createElement('div'); pop.id = 'slPop'; pop.className = 'flp-pop sl-pop';
    /* پروژهٔ چندبلوکی: اول بلوک، بعد طبقه‌های همان بلوک (فهرست ده‌ها ویلا یک‌جا نمی‌آید) */
    const BLs = (function(){ try{ return window.pjBlocks ? window.pjBlocks() : []; }catch(e){ return []; } })();
    let cb = ''; if(BLs.length > 1){ const k0 = Array.from(sel)[0] || ''; const f0 = BUILDING.find(f => f.key === k0); cb = (f0 && f0.blk) || BLs[0].c; }
    let bq = '';
    const slFl = () => cb ? spFloors().filter(f => f.blk === cb) : spFloors();
    const blkBar = () => { if(BLs.length < 2) return ''; const L = BLs.filter(b => !bq || (b.n + ' ' + b.c).indexOf(bq) !== -1);
      return '<div class="flp-blk">' + (BLs.length > 8 ? '<input type="search" data-slbq="1" placeholder="جست‌وجوی بلوک…" value="' + esc(bq) + '">' : '') + '<div class="flp-blkl">' + L.map(b => { const n = Array.from(sel).filter(k => (BUILDING.find(f => f.key === k) || {}).blk === b.c).length;
        return '<button type="button" class="' + (cb === b.c ? 'on' : '') + '" data-slblk="' + esc(b.c) + '">' + esc(b.n || b.c) + (n ? '<u>' + toFa(n) + '</u>' : '') + '</button>'; }).join('') + '</div></div>'; };
    const paint = () => {
      pop.innerHTML = blkBar() + '<div class="flp-sp"><button type="button" class="flp-wide' + (sel.has('ALL') ? ' on' : '') + '" data-slv="ALL">' + (BLs.length > 1 ? 'کل پروژه' : 'کل ساختمان / همهٔ طبقات') + '</button>'
        + (cb ? '<button type="button" class="flp-wide' + (sel.has(cb + ':*') ? ' on' : '') + '" data-slv="' + esc(cb + ':*') + '">کل ' + esc((BLs.find(b => b.c === cb) || {}).n || cb) + '</button>' : '')
        + '</div>'
        + '<div class="flp-grid">' + slFl().map(f => '<button type="button" class="flp-it' + (sel.has(f.key) ? ' on' : '') + (/^B\d|^GF$/.test(f.key) ? ' bs' : '') + '" data-slv="' + esc(f.key) + '">' + esc(f.label.replace(/^.*?·\s*/, '').replace(/^طبقهٔ\s*/, '')) + '</button>').join('') + '</div>'
        + (sel.size > 1 && !sel.has('ALL') ? '<div class="sl-pfl"><u>محل در هر طبقه <small>اختیاری؛ خالی بماند = همان محلِ ردیف</small></u>' + spFloors().filter(f => sel.has(f.key)).map(f => '<label><b>' + esc(f.label.replace(/^طبقهٔ\s*/, '')) + '</b><input type="text" data-slfz="' + esc(f.key) + '" value="' + esc(per[f.key] ? (/^\d+$/.test(per[f.key]) ? toFa(per[f.key]) : per[f.key]) : '') + '" data-list="' + slL1List([f.key]) + '" placeholder="کل طبقه — یا چند محل با ،" autocomplete="off"></label>').join('') + '</div>' : '')
        + '<div class="sl-pf"><small>' + (sel.size && !sel.has('ALL') ? toFa(sel.size) + ' طبقه' : sel.has('ALL') ? 'همهٔ طبقات' : 'یک یا چند طبقه') + '</small><button type="button" class="mini" data-slclr="1">پاک</button><button type="button" class="send rf-go" data-slok="1">تأیید</button></div>';
    };
    paint();
    document.body.appendChild(pop);
    const r = btn.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, w = Math.min(330, vw - 24);
    pop.style.width = w + 'px';
    pop.style.left = Math.min(Math.max(12, r.right - w), vw - w - 12) + 'px';
    if(vw < 640){ pop.classList.add('sl-sheet'); pop.style.left = '12px'; pop.style.width = (vw - 24) + 'px'; pop.style.top = 'auto'; pop.style.bottom = 'calc(12px + env(safe-area-inset-bottom, 0px))'; }
    else{
      /* جای واقعی پنجره با ارتفاع واقعی‌اش؛ هرگز بیرون از صفحه نمی‌رود و اگر جا کم است درونش اسکرول می‌شود */
      const place = () => { const h = pop.scrollHeight, sb = vh - r.bottom - 18, sa = r.top - 18;
        const below = sb >= Math.min(h, 420) || sb >= sa, room = Math.max(220, below ? sb : sa);
        pop.style.maxHeight = room + 'px'; const hh = Math.min(h, room);
        pop.style.top = (below ? r.bottom + 6 : Math.max(12, r.top - 6 - hh)) + 'px'; };
      place(); pop.__place = place;
    }
    const apply = () => {
      const order = spFloors().map(f => f.key);
      row.dataset.fls = sel.has('ALL') ? 'ALL' : Array.from(sel).sort((a, b) => order.indexOf(a) - order.indexOf(b)).join(',');
      Object.keys(per).forEach(k => { if(!sel.has(k)) delete per[k]; });
      row.dataset.flz = JSON.stringify(per);
      slSync(row, true);
    };
    pop.addEventListener('input', e => { const i = e.target.closest && e.target.closest('[data-slfz]'); if(!i) return; const v = i.value.trim(); per[i.dataset.slfz] = /^[\d۰-۹]+$/.test(v) ? toEn(v) : v;
      clearTimeout(pop.__t); pop.__t = setTimeout(apply, 250); });
    pop.addEventListener('change', e => { if(e.target.closest && e.target.closest('[data-slfz]')){ clearTimeout(pop.__t); apply(); } });
    pop.addEventListener('input', e => { const q = e.target.closest && e.target.closest('[data-slbq]'); if(!q) return; bq = toEn(q.value.trim()); const pos = q.selectionStart; paint(); const q2 = pop.querySelector('[data-slbq]'); if(q2){ q2.focus(); try{ q2.setSelectionRange(pos, pos); }catch(er){} } });
    pop.addEventListener('click', e => {
      e.stopPropagation(); setTimeout(() => { if(pop.__place) pop.__place(); }, 0);
      const bb = e.target.closest('[data-slblk]'); if(bb){ cb = bb.dataset.slblk; paint(); return; }
      const b = e.target.closest('[data-slv]');
      if(b){ const v = b.dataset.slv;
        if(v === 'ALL'){ const on = sel.has('ALL'); sel.clear(); if(!on) sel.add('ALL'); }
        else { sel.delete('ALL'); if(sel.has(v)) sel.delete(v); else sel.add(v); }
        paint(); apply(); return; }
      if(e.target.closest('[data-slclr]')){ sel.clear(); paint(); apply(); return; }
      if(e.target.closest('[data-slok]')){ slPopClose(); }
    });
  }
  document.addEventListener('click', e => {
    let b = e.target.closest && e.target.closest('.sl-fb');
    /* کلیک روی «محل» یا «محل جزء» پیش از انتخاب طبقه، فهرست طبقه‌ها را باز می‌کند */
    if(!b && e.target.closest){ const li = e.target.closest('.sl-row .sl-1, .sl-row .sl-2in, .sl-row .sl-1box, .sl-row .sl-2box'); const rw = li && li.closest('.sl-row');
      if(rw && !slFsOf(rw).length && !document.getElementById('slPop')){ b = rw.querySelector('.sl-fb'); if(b){ try{ shrToast('اول طبقه را انتخاب کنید'); }catch(er){} } } }
    if(b){ e.preventDefault(); e.stopPropagation(); const row = b.closest('.sl-row'); if(document.getElementById('slPop')) slPopClose(); else slPopOpen(row, b); return; }
    /* کلیک روی فهرست پیشنهادِ همان کادرها (combo-pop) پنجره را نمی‌بندد */
    if(!(e.target.closest && e.target.closest('#slPop, .combo-pop'))) slPopClose();
  }, true);
  /* باز شدن صفحه‌کلید گوشی هم «resize» است */
  window.addEventListener('resize', () => { const p = document.getElementById('slPop'), a = document.activeElement; if(p && a && p.contains(a)) return; slPopClose(); });
  /* نام طبقه‌ها با عوض شدن پروژه تازه می‌شود */
  window.slRefreshAll = () => document.querySelectorAll('.sl-row').forEach(row => { const s = row.querySelector('.sl-fb span'); if(s) s.innerHTML = slFloorBtnText(slFsOf(row)); });
  /* ---- انتخاب محل در فرم‌ها: طبقه ← محل ← محل جزء ----
     کنار هر «محل کارکرد» دکمهٔ کوچکی است که این پنجره را باز می‌کند. مقدار
     ذخیره‌شده همان متن قبلی است: واحد با شماره‌اش، محل دیگر با
     «نام طبقه · محل»، و فقط طبقه با نام طبقه؛ محل جزء در ستون خودش. */
  function spZoneValue(fk, l1){
    const f = spFloors().find(x => x.key === fk); if(!f) return l1 || '';
    if(!l1) return f.label;
    return (f.units || []).indexOf(l1) !== -1 ? l1 : f.label + ' · ' + l1;
  }
  window.spZoneValue = spZoneValue;
  const spk = {bg: null, zi: null, si: null, f: '', z: ''};
  function spPickPaint(){
    const sh = spk.bg && spk.bg.querySelector('.spk-b'); if(!sh) return;
    const F = spFloors(), f = F.find(x => x.key === spk.f);
    let h = '<div class="spk-st"><u>۱</u><b>طبقه</b></div><div class="spk-fs">' + F.map(x => { const nm = /^\d+$/.test(x.key) && /طبقه/.test(x.label) ? '' : x.label; return '<button type="button" data-spkf="' + esc(x.key) + '" class="' + (x.key === spk.f ? 'on' : '') + '" title="' + esc(x.label) + '"><b dir="ltr">' + esc(/^\d+$/.test(x.key) ? toFa(x.key) : x.key) + '</b>' + (nm && nm !== x.key ? '<small>' + esc(nm) + '</small>' : '') + '</button>'; }).join('') + '</div>';
    if(f){
      const L1 = spL1(f.key);
      h += '<div class="spk-st"><u>۲</u><b>محل</b><small>' + ((f.units || []).length ? 'واحد یا محل دیگر طبقه' : 'اختیاری') + '</small></div>'
        + '<div class="spk-zs"><button type="button" data-spkz="" class="' + (!spk.z ? 'on' : '') + '">کل طبقه</button>' + L1.map(o => '<button type="button" data-spkz="' + esc(o.v) + '" class="' + (o.v === spk.z ? 'on' : '') + (o.unit ? ' u' : '') + '">' + esc(o.unit ? toFa(o.v) : o.t) + '</button>').join('') + '</div>';
      if(spk.z && (f.units || []).indexOf(spk.z) !== -1){
        h += '<div class="spk-st"><u>۳</u><b>محل جزء</b><small>اختیاری</small></div><div class="spk-zs">' + spPartsOf(spk.z).map(p => '<button type="button" data-spks="' + esc(p) + '">' + esc(p) + '</button>').join('') + '</div>';
      }
    }
    sh.innerHTML = h;
    const ok = spk.bg.querySelector('[data-spkok]'); if(ok){ ok.disabled = !spk.f; ok.textContent = spk.f ? 'انتخاب: ' + toFa(spZoneValue(spk.f, spk.z)) : 'یک طبقه انتخاب کنید'; }
  }
  function spPickClose(){ if(spk.bg){ spk.bg.remove(); spk.bg = null; } document.documentElement.classList.remove('hc-open'); }
  function spPickSet(sub){
    if(spk.zi){ spk.zi.value = spZoneValue(spk.f, spk.z); spk.zi.dispatchEvent(new Event('input', {bubbles: true})); spk.zi.dispatchEvent(new Event('change', {bubbles: true})); }
    if(spk.si && sub != null){ spk.si.value = sub; spk.si.dispatchEvent(new Event('input', {bubbles: true})); spk.si.dispatchEvent(new Event('change', {bubbles: true})); }
    spPickClose();
  }
  function spPickOpen(zi, si){
    spPickClose();
    spk.zi = zi; spk.si = si; spk.z = '';
    const cur = String((zi && zi.value) || '').trim();
    let fk = ''; try{ fk = (floorKeysOf(cur) || [])[0] || ''; }catch(e){}
    spk.f = fk;
    if(cur && fk){ const f = spFloors().find(x => x.key === fk); if(f){ if((f.units || []).indexOf(toEn(cur)) !== -1) spk.z = toEn(cur); else { const i = cur.indexOf(' · '); if(i > 0) spk.z = cur.slice(i + 3).trim(); } } }
    const bg = document.createElement('div'); bg.className = 'hc-bg spk-bg'; bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-modal', 'true');
    bg.innerHTML = '<div class="hc-sh spk"><div class="spk-h"><b>محل کار</b><small>طبقه، سپس واحد یا محل، سپس محل جزء</small><button type="button" class="sp-x" data-spkx aria-label="بستن">×</button></div>'
      + '<div class="spk-b"></div><div class="spk-f"><button type="button" class="send rf-go" data-spkok>انتخاب</button></div></div>';
    document.body.appendChild(bg); spk.bg = bg; document.documentElement.classList.add('hc-open');
    spPickPaint(); requestAnimationFrame(() => bg.classList.add('in'));
  }
  window.spPickOpen = spPickOpen;
  document.addEventListener('click', e => {
    if(!spk.bg || !spk.bg.contains(e.target)) return;
    const t = e.target;
    if(t === spk.bg || t.closest('[data-spkx]')){ spPickClose(); return; }
    const f = t.closest('[data-spkf]'); if(f){ spk.f = f.dataset.spkf; spk.z = ''; spPickPaint(); try{ const st = spk.bg.querySelectorAll('.spk-st')[1]; if(st) st.scrollIntoView({block: 'start', behavior: 'smooth'}); }catch(err){} return; }
    const z = t.closest('[data-spkz]'); if(z){ spk.z = z.dataset.spkz;
      const fl = spFloors().find(x => x.key === spk.f);
      if(!spk.z || !(fl && (fl.units || []).indexOf(spk.z) !== -1)){ spPickSet(''); return; }
      spPickPaint(); return; }
    const s2 = t.closest('[data-spks]'); if(s2){ spPickSet(s2.dataset.spks); return; }
    if(t.closest('[data-spkok]') && spk.f){ const keep = spk.z && spk.si && spPartsOf(spk.z).indexOf(spk.si.value) !== -1; spPickSet(keep ? null : ''); }
  });
  /* دکمهٔ «طبقه/واحد» کنار هر محل کارکرد */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-sppick]'); if(!b) return;
    e.preventDefault();
    const box = b.closest('.crew-grid, .issue-meta, .rw-body, .field-row, form') || document;
    const zi = box.querySelector('.c-zone, .m-zone, .i-zone'), si = box.querySelector('.c-sub, .m-sub');
    if(zi) spPickOpen(zi, si);
  });
  window.coGo = no => { co.tab = 'list'; co.f = 'all'; co.ty = ''; co.q = no || ''; window.wpickSetMode && window.wpickSetMode('co'); };
  function coRead(){
    const host = document.getElementById('coArea'); if(!host || !co.draft) return; const D = co.draft;
    host.querySelectorAll('[data-cof]').forEach(i => { const k = i.dataset.cof; D[k] = k === 'date' ? (normDate(i.value) || '') : (k === 'amt' || k === 'days') ? rialIn(i.value) : i.value.trim(); });
    const fl = host.querySelector('.qc-ph .a-link'); if(fl) D.files = fl.value.trim();
  }
  document.addEventListener('click', async e => {
    const host = document.getElementById('coArea'); if(!host || !host.contains(e.target)) return;
    const t = e.target;
    const tb = t.closest('[data-cotab]'); if(tb){ coRead(); co.tab = tb.dataset.cotab; coRender(); return; }
    const fl = t.closest('[data-cofl]'); if(fl){ co.f = fl.dataset.cofl; coRender(); return; }
    const ty = t.closest('[data-coty]'); if(ty){ co.ty = ty.dataset.coty; coRender(); return; }
    const tt = t.closest('[data-cot]'); if(tt){ coRead(); co.draft.t = tt.dataset.cot; coRender(); return; }
    const sg = t.closest('[data-cosign]'); if(sg){ coRead(); co.draft.sign = +sg.dataset.cosign; coRender(); return; }
    if(t.closest('[data-cocancel]')){ co.draft = null; coRender(); return; }
    if(t.closest('[data-cosave]')){
      coRead(); const D = co.draft;
      if(!D.title || !D.ctr){ showDialog('warn', 'ثبت تغییر', 'طرف (پیمانکار یا کارفرما) و عنوان را بنویسید.'); return; }
      if(host.querySelector('.up-field.up-busy')){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود صبر کنید.'); return; }
      co.saving = true; coRender();
      try{
        await coLoad(true);
        const no = whNextNo(CO_T[D.t].p, co.list), amt = (D.sign === -1 ? -1 : 1) * Math.abs(D.amt || 0);
        const o = whPack({no, t: D.t, date: D.date || todayShamsi(), ctr: D.ctr, contract: D.contract, title: D.title, desc: D.desc, why: D.why, amt, days: D.days || 0, st: 'ثبت شد', files: D.files, log: [{st: 'ثبت شد', by: activeUserName(), d: todayShamsi()}], proj: whProj()}, CO_KEYS);
        await ndPost(ndRow(CO_KIND, no, o));
        await ndNotify(CO_NOTE, ndWho('co.approve'), CO_T[D.t].t + ' ' + no + ' — ' + D.ctr, D.title + (amt ? '\nاثر مالی: ' + (amt < 0 ? '−' : '+') + tmn(amt) : '') + (D.days ? '\nاثر زمانی: ' + D.days + ' روز' : ''), no);
        co.draft = null; co.saving = false; co.tab = 'list'; co.f = 'open'; await coLoad(true); await coRender();
        showDialog('ok', 'ثبت شد', no + ' برای بررسی و تصمیم فرستاده شد.');
      }catch(err){ co.saving = false; coRender(); showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return;
    }
    const ac = t.closest('[data-coact]');
    if(ac){ const [k, id] = ac.dataset.coact.split('|'), x = co.list.find(y => y.id === id); if(!x) return;
      let note = '', st = '';
      if(k === 'rev'){ st = 'در بررسی'; }
      else if(k === 'rej'){ note = prompt('دلیل رد:', ''); if(note == null) return; st = 'رد شد'; }
      else if(k === 'ok'){
        const a = prompt('مبلغ تأییدشده (ریال؛ برای کاهش با منفی):', String(x.amt || 0)); if(a == null) return;
        const dd = prompt('روز تمدید تأییدشده:', String(x.days || 0)); if(dd == null) return;
        const amt = Math.round(parseFloat(toEn(a).replace(/[^\d.\-]/g, '')) || 0), days = Math.round(whNum(dd));
        st = (amt === (x.amt || 0) && days === (x.days || 0)) ? 'تأیید شد' : 'تأیید جزئی';
        x.appr = {by: activeUserName(), d: todayShamsi(), amt, days}; note = st === 'تأیید جزئی' ? 'تأیید ' + tmn(amt) + (days ? ' و ' + days + ' روز' : '') : '';
      }
      else if(k === 'app'){ const n = prompt('شمارهٔ صورت وضعیتی که این مورد در آن اعمال شد:', ''); if(n == null || !n.trim()) return; x.stNo = n.trim(); st = 'اعمال شد'; note = 'صورت وضعیت ' + n.trim(); }
      x.st = st; x.log = x.log.concat([{st, by: activeUserName(), d: todayShamsi(), n: note}]);
      try{ await whPatch(x.id, whPack(x, CO_KEYS)); await ndNotify(CO_NOTE, [x.by], x.no + ': ' + st, x.title + (note ? '\n' + note : ''), x.no); coRender(); }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return; }
  });
  let coQT = 0;
  document.addEventListener('input', e => {
    if(!e.target.matches || !e.target.matches('#coArea [data-coq]')) return;
    clearTimeout(coQT); const v = e.target.value;
    coQT = setTimeout(() => { co.q = v; coRender().then(() => { const i = document.querySelector('#coArea [data-coq]'); if(i){ i.focus(); try{ i.setSelectionRange(v.length, v.length); }catch(err){} } }); }, 220);
  });
  function coCtrSlot(name){ return '<div data-coctr="' + esc(name) + '"></div>'; }
  function coCtrFill(){
    return fillSlots('coctr', coLoad, nm => { const L = co.list.filter(x => qcSame(x.ctr, nm)); if(!L.length) return '';
      const ok = L.filter(coOk), pend = L.filter(coOpen);
      return '<div class="pf-view"><div class="pf-vh"><b>تغییرات و ادعاها</b><small>' + toFa(L.length) + ' مورد' + (pend.length ? ' · ' + toFa(pend.length) + ' در انتظار' : '') + '</small></div>'
        + '<div class="qc-cs"><span><b>' + esc(arToman(ok.filter(x => x.t === 'co').reduce((a, x) => a + coAmt(x), 0))) + '</b><u>تغییرات تأییدشده (تومان)</u></span><span><b>' + esc(arToman(ok.filter(x => x.t === 'cl').reduce((a, x) => a + coAmt(x), 0))) + '</b><u>ادعای پذیرفته</u></span><span><b>' + toFa(ok.reduce((a, x) => a + coDays(x), 0)) + '</b><u>روز تمدید</u></span></div>'
        + pend.slice(0, 3).map(x => '<div class="pf-vr"><span class="pf-va"><b>' + esc(x.title) + '</b><small dir="ltr">' + esc(x.no) + '</small></span><span class="pf-vc"></span><span class="pf-vq">' + esc(tmn(x.amt)) + '</span></div>').join('') + '</div>'; });
  }

