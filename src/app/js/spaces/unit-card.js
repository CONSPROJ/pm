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

  /* ====== کارت واحد (از نمای ساختمان و هر جای دیگر) ======
     وضعیت فروش، مالک، تیپ و متراژ، پیشرفت هر تخصص در همین واحد (نمودار)،
     متره به تفکیک مرحله، و کارهای ثبت‌شده در گزارش‌های روزانه */
  function spUnitInfoHtml(u){
    /* تصویر و مساحت از نقشه (کل واحد)، بالای کارت */
    setTimeout(() => { try{ spImgFill(document.querySelector('.ucd')); }catch(e){} }, 0);
    const qU = spPP('U ' + u), plan = (qU.im || qU.c || qU.pr) ? '<div class="spf-plan">' + (qU.im ? '<div class="spf-im"><img data-spimg="' + esc('U ' + u) + '" alt="نقشهٔ واحد"></div>' : '')
      + '<div class="spf-ex">' + [qU.a ? 'کف ' + spwF(+qU.a) + ' m²' : '', qU.c ? 'سقف ' + spwF(+qU.c) + ' m²' : '', qU.pr ? 'محیط ' + spwF(+qU.pr) + ' m' : ''].filter(Boolean).join(' · ') + (qU.f ? '<small>از نقشهٔ ' + esc(qU.f) + '</small>' : '') + '</div></div>' : '';
    return plan + spUnitInfoHtml0(u);
  }
  function spUnitInfoHtml0(u){
    const o = sp.units.get(u) || {}, f = spFloorOf(u), st = spStOf(o.st), fk = f ? f.key : '';
    const F = spFloors(), fi = F.findIndex(x => x.key === fk), us = f ? (f.units || []) : [], ui = us.indexOf(u);
    const own = spSplit(o.own), parts = spPartsOf(u);
    /* پیشرفت تخصص‌ها در همین واحد */
    let S = []; try{ S = pgSkills().map(s => { const v = pgVal(s, fk, u); const b = pgVal(s, fk, ''); return {s, p: v != null ? v : (b || 0), own: v != null}; }); }catch(e){}
    const avg = S.length ? S.reduce((a, x) => a + x.p, 0) / S.length : null;
    const ring = (p, sz) => { const R = 15.9155, v = Math.max(0, Math.min(100, p)); return '<svg class="uc-ring" viewBox="0 0 36 36" width="' + sz + '" height="' + sz + '" aria-hidden="true"><circle r="' + R + '" cx="18" cy="18" class="bg"></circle><circle r="' + R + '" cx="18" cy="18" class="fg" stroke-dasharray="' + v.toFixed(1) + ' ' + (100 - v).toFixed(1) + '" stroke-dashoffset="25"></circle></svg>'; };
    const nav = (d) => { const t = us[ui + d]; return t ? '<button type="button" class="uc-nv" data-ucdu="' + esc(t) + '" aria-label="واحد ' + esc(toFa(t)) + '">' + (d < 0 ? '›' : '‹') + '<small>' + esc(toFa(t)) + '</small></button>' : '<span class="uc-nv off"></span>'; };
    let h = '<div class="uc-hero st-' + esc(o.st || 'free') + '">'
      + '<div class="uc-hn">' + nav(-1) + '<div class="uc-num"><small>واحد</small><b>' + esc(toFa(u)) + '</b></div>' + nav(1) + '</div>'
      + '<div class="uc-hm"><span class="uc-st"><i></i>' + st[1] + '</span><b>' + esc([o.tp || '', o.ty || ''].filter(Boolean).join(' · ') || 'بدون تیپ') + '</b><small>' + esc(f ? f.label : '') + (us.length ? ' · ' + toFa(ui + 1) + ' از ' + toFa(us.length) + ' واحد طبقه' : '') + '</small></div>'
      + (avg != null ? '<div class="uc-hp">' + ring(avg, 64) + '<span><b>' + toFa(Math.round(avg)) + '٪</b><small>پیشرفت</small></span></div>' : '')
      + '</div>';
    /* شاخص‌ها */
    h += '<div class="uc-ks">'
      + '<div><u>متراژ</u><b>' + (o.area ? esc(toFa(o.area)) + '<small> m²</small>' : '—') + '</b></div>'
      + '<div><u>طبقه</u><b>' + esc(f ? f.label : '—') + '</b></div>'
      + '<div><u>اجزا</u><b>' + toFa(parts.length) + '<small> فضا</small></b></div>'
      + '<div><u>مالک</u><b>' + (own.length ? toFa(own.length) + '<small> نفر</small>' : '—') + '</b></div></div>';
    /* جای واحد در ساختمان: ستون طبقات با طبقهٔ همین واحد روشن، و ردیف واحدهای طبقه */
    if(F.length){
      const win = F.slice(Math.max(0, fi - 3), fi + 4);
      h += '<div class="uc-pos"><div class="uc-tower">' + win.map(x => '<span class="' + (x.key === fk ? 'on' : '') + '"><i>' + esc(x.label) + '</i></span>').join('') + '</div>'
        + '<div class="uc-row"><u>واحدهای این طبقه</u><div>' + us.map(x => { const ox = sp.units.get(x) || {}; return '<button type="button" class="ub-u st-' + esc(ox.st || 'free') + (x === u ? ' cur' : '') + '" data-ucdu="' + esc(x) + '"><b>' + esc(toFa(x)) + '</b></button>'; }).join('') + '</div></div></div>';
    }
    /* مالکان */
    h += '<div class="uc-sec"><div class="uc-sh">مالک</div>' + (own.length ? '<div class="uc-own">' + own.map(n => { let c0 = {}; try{ c0 = ctrContactOf(n) || {}; }catch(e){} return '<button type="button" class="pi-pc" data-ctpname="' + esc(n) + '">' + avatarHtml(n, 'sm', true).replace(' data-person=', ' data-np=') + '<b>' + esc(n) + '</b>' + (c0.sh ? '<small class="uc-sh">' + toFa(c0.sh) + '٪ سهم پروژه</small>' : '') + '</button>'; }).join('') + '</div>' : '<p class="uc-mu">مالکی ثبت نشده است.</p>') + '</div>';
    h += window.unCardHtml(u);
    if(parts.length){
      /* هر جزء شناسنامه دارد: مساحت و کاربری؛ با زدن روی جزء ویرایش می‌شود */
      let ed = false; try{ ed = spCanE(); }catch(e){}
      const PA = parts.map(x => [x, spPP(u + '/' + x)]), tA = PA.reduce((a, q) => a + (+q[1].a || 0), 0);
      h += '<div class="uc-sec"><div class="uc-sh">اجزای واحد' + (tA ? '<em>مجموع ' + toFa(Math.round(tA * 10) / 10) + ' m²' + (o.area ? ' از ' + esc(toFa(o.area)) : '') + '</em>' : '') + '</div><div class="uc-parts uc-pp">'
        + PA.map(([x, q]) => '<button type="button" class="uc-pt' + (q.a || q.u ? ' has' : '') + '" data-ucpp="' + esc(u + '/' + x) + '"' + (ed ? '' : ' disabled') + '><b>' + esc(x) + '</b>' + (q.a ? '<span>' + toFa(q.a) + ' m²</span>' : '') + (q.u ? '<small>' + esc(q.u) + '</small>' : '') + '</button>').join('')
        + '</div><div class="uc-ppe" hidden></div>' + (ed ? '<small class="uc-pph">برای ثبت مساحت و کاربری هر جزء، رویش بزنید.</small>' : '') + '</div>';
    }
    if(S.length){
      h += '<div class="uc-sec"><div class="uc-sh">پیشرفت تخصص‌ها<em>میانگین ' + toFa(Math.round(avg)) + '٪</em></div><div class="uc-pg">'
        + S.map(x => '<div class="' + (x.p >= 100 ? 'ok' : x.own ? '' : 'mu') + '">' + ring(x.p, 44) + '<b>' + toFa(Math.round(x.p)) + '٪</b><small>' + esc(x.s) + '</small></div>').join('') + '</div></div>';
    }
    /* متره */
    try{ h += window.mqUnitHtml ? window.mqUnitHtml(fk, u) : ''; }catch(e){}
    /* کارهای ثبت‌شده در گزارش روزانه با محل همین واحد */
    try{
      const R = (allRows || []).filter(r => { const z = toEn(String(r['محل کارکرد'] || r.zone || '')).trim(); return z === u || z === 'واحد ' + u; });
      if(R.length){
        const byC = new Map(); R.forEach(r => { const c = r['پیمانکار'] || r.contractor || ''; if(c) byC.set(c, (byC.get(c) || 0) + 1); });
        const last = R.map(r => r['تاریخ'] || r.date_fa || '').filter(Boolean).sort().pop();
        const L = Array.from(byC.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8), mx = L.length ? L[0][1] : 1;
        h += '<div class="uc-sec"><div class="uc-sh">کار ثبت‌شده در گزارش‌ها<em>' + toFa(R.length) + ' ردیف' + (last ? ' · آخرین ' + toFa(last) : '') + '</em></div><div class="uc-wk">'
          + L.map(([c, n]) => '<div><b>' + esc(c) + '</b><em><i style="width:' + Math.round(n / mx * 100) + '%"></i></em><small>' + toFa(n) + '</small></div>').join('') + '</div></div>';
      }
    }catch(e){}
    if(o.note) h += '<div class="uc-sec"><div class="uc-sh">یادداشت</div><p class="uc-note">' + esc(o.note) + '</p></div>';
    let canE = false; try{ canE = window.spVisible && window.spVisible(); }catch(e){}
    h += '<div class="wh-foot">' + (fk ? '<button type="button" class="dz-b" data-ucdpf="' + esc(u) + '">نمای کلی واحد: کارها، برنامه و حضور</button>' : '') + (canE ? '<button type="button" class="send rf-go" data-ucdgo="' + esc(u) + '">ویرایش در فضاها و واحدها</button>' : '') + '</div>';
    return h;
  }
  function spUnitOpen(u){
    document.querySelectorAll('.ucd-bg').forEach(x => x.remove());
    const bg = document.createElement('div'); bg.className = 'hc-bg ucd-bg'; bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-modal', 'true');
    bg.innerHTML = '<div class="hc-sh ucd"><div class="spk-h"><b>کارت واحد</b><small></small><button type="button" class="sp-x" data-ucdx aria-label="بستن">×</button></div><div class="ucd-b0">' + spUnitInfoHtml(u) + '</div></div>';
    document.body.appendChild(bg); document.documentElement.classList.add('hc-open');
    requestAnimationFrame(() => bg.classList.add('in'));
  }
  window.spUnitOpen = spUnitOpen;
  document.addEventListener('click', e => {
    const bg = e.target.closest && e.target.closest('.ucd-bg');
    const op = e.target.closest && e.target.closest('[data-ucdu]');
    if(op && !bg){ e.preventDefault(); e.stopPropagation(); spUnitOpen(op.dataset.ucdu); return; }
    if(op && bg){ e.preventDefault(); e.stopPropagation(); const b0 = bg.querySelector('.ucd-b0'); if(b0){ b0.innerHTML = spUnitInfoHtml(op.dataset.ucdu); b0.scrollTop = 0; } return; }
    if(!bg) return;
    const close = () => { bg.remove(); document.documentElement.classList.remove('hc-open'); };
    if(e.target === bg || e.target.closest('[data-ucdx]')){ close(); return; }
    const g = e.target.closest('[data-ucdgo]'); if(g){ close(); window.spGoUnit(g.dataset.ucdgo); }
    const pf = e.target.closest('[data-ucdpf]'); if(pf){ const f0 = spFloorOf(pf.dataset.ucdpf); close(); if(f0) window.spfOpen(f0.key, pf.dataset.ucdpf); return; }
    const pp = e.target.closest('[data-ucpp]');
    if(pp){
      const sec = pp.closest('.uc-sec'), box = sec.querySelector('.uc-ppe'), k = pp.dataset.ucpp, q = spPP(k);
      if(!box.hidden && box.dataset.k === k){ box.hidden = true; pp.classList.remove('on'); return; }
      sec.querySelectorAll('.uc-pt').forEach(x => x.classList.toggle('on', x === pp));
      box.dataset.k = k; box.hidden = false;
      box.innerHTML = '<div class="uc-ppf"><b>' + esc(k.split('/').slice(1).join('/')) + '</b>'
        + '<label><u>مساحت (m²)</u><input type="text" inputmode="decimal" data-ppa value="' + esc(q.a ? toFa(q.a) : '') + '" placeholder="—"></label>'
        + '<label><u>کاربری</u><input type="text" data-ppu list="spUseList" value="' + esc(q.u || '') + '" placeholder="مثلاً خواب"></label>'
        + '<label class="w"><u>یادداشت</u><input type="text" data-ppn value="' + esc(q.n || '') + '" placeholder="کف، ارتفاع، ویژگی…"></label>'
        + '<div class="uc-ppa"><button type="button" class="dz-b pri" data-ppsave="1">ثبت</button><button type="button" class="dz-b" data-ppx="1">بستن</button></div></div>'
        + '<datalist id="spUseList">' + SP_USE.map(v => '<option value="' + esc(v) + '">').join('') + '</datalist>';
      const i0 = box.querySelector('[data-ppa]'); if(i0) i0.focus();
      return;
    }
    if(e.target.closest('[data-ppx]')){ const box = e.target.closest('.uc-ppe'); box.hidden = true; box.parentElement.querySelectorAll('.uc-pt').forEach(x => x.classList.remove('on')); return; }
    const ps = e.target.closest('[data-ppsave]');
    if(ps){
      const box = ps.closest('.uc-ppe'), k = box.dataset.k;
      const a0 = parseFloat(toEn(box.querySelector('[data-ppa]').value).replace(/[^\d.]/g, '')) || 0;
      const o2 = {a: a0 ? Math.round(a0 * 100) / 100 : 0, u: box.querySelector('[data-ppu]').value.trim(), n: box.querySelector('[data-ppn]').value.trim()};
      ps.disabled = true; ps.textContent = '…';
      (async () => { try{ await spPPSave(k, o2); const b0 = bg.querySelector('.ucd-b0'), st0 = b0.scrollTop; b0.innerHTML = spUnitInfoHtml(k.split('/')[0]); b0.scrollTop = st0; }catch(err){ ps.disabled = false; ps.textContent = 'ثبت'; showDialog('err', 'ثبت نشد', friendlyErr(err)); } })();
      return;
    }
  }, true);
  document.addEventListener('keydown', e => { if(e.key === 'Escape'){ const bg = document.querySelector('.ucd-bg'); if(bg){ bg.remove(); document.documentElement.classList.remove('hc-open'); } } });

  /* ====== شناسنامهٔ فضا ======
     هر طبقه و هر محل (واحد، لابی، موتورخانه…) یک شناسنامه دارد، جدا از متره و سفارش‌گذاری:
     مساحت‌ها؛ کارهای اجرایی هر تخصص با پیمانکار، درصد پیشرفت (همان عدد «پیشرفت تخصص» که
     همه‌جا دیده می‌شود)، مقدار کار، برنامهٔ شروع و پایان و پیوند به صورت وضعیت و فعالیت؛ و از
     گزارش روزانه روزهای حضور، نفر‌روز و راندمان هر پیمانکار در همان فضا.
       «بستهٔ کار فضا»  تخصص¦طبقه¦محل¦{"c":پیمانکار,"q":مقدار,"u":واحد,"b":شروع,"e":پایان,"r":[پیوندها],"n":یادداشت} */
  const SPW_KIND = 'بستهٔ کار فضا';
  const spw = {m: new Map(), ed: '', ar: '', D: null, Dk: '', tk: 0};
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
  const spwFaD = d => { const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()); return toFa(j[0] + '/' + String(j[1]).padStart(2, '0') + '/' + String(j[2]).padStart(2, '0')); };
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
  /* ---- نمایش ---- */
  function spwRing(p, sz){ const R = 15.9155, v = Math.max(0, Math.min(100, p)); return '<svg class="uc-ring" viewBox="0 0 36 36" width="' + sz + '" height="' + sz + '" aria-hidden="true"><circle r="' + R + '" cx="18" cy="18" class="bg"></circle><circle r="' + R + '" cx="18" cy="18" class="fg" stroke-dasharray="' + v.toFixed(1) + ' ' + (100 - v).toFixed(1) + '" stroke-dashoffset="25"></circle></svg>'; }
  function spwAreaForm(key, q, title){
    return '<div class="uc-ppf spf-af" data-spfak="' + esc(key) + '"><b>' + esc(title) + '</b>'
      + '<label><u>مساحت (m²)</u><input type="text" inputmode="decimal" data-ppa value="' + esc(q.a ? toFa(q.a) : '') + '" placeholder="—"></label>'
      + '<label><u>کاربری</u><input type="text" data-ppu list="spUseList" value="' + esc(q.u || '') + '" placeholder="مثلاً لابی"></label>'
      + '<label class="w"><u>یادداشت</u><input type="text" data-ppn value="' + esc(q.n || '') + '" placeholder="کف، ارتفاع، ویژگی…"></label>'
      + '<div class="uc-ppa"><button type="button" class="dz-b pri" data-spfasave="1">ثبت</button><button type="button" class="dz-b" data-spfax="1">بستن</button></div>'
      + '<datalist id="spUseList">' + SP_USE.map(v => '<option value="' + esc(v) + '">').join('') + '</datalist></div>';
  }
  function spwAreasHtml(fk, loc, ed){
    const sec = flrSec;
    /* هر ردیف: نام (انتخاب همان محل) و مساحت (ویرایش؛ برای واحد، کارت واحد) */
    const row = (key, name, a, extra, nameAt, valAt) => '<div class="spf-ar' + (key && spw.ar === key ? ' on' : '') + '"><button type="button" class="spf-arn"' + (nameAt || ' disabled') + '><b>' + esc(name) + '</b>' + (extra ? '<small>' + esc(extra) + '</small>' : '') + '</button>'
      + '<button type="button" class="spf-arv' + (a ? '' : ' mu') + '"' + (valAt || (ed && key ? ' data-spfar="' + esc(key) + '"' : ' disabled')) + '>' + (a ? spwF(a) + '<small> m²</small>' : (valAt ? 'کارت واحد' : ed && key ? 'ثبت مساحت' : '—')) + '</button></div>'
      + (key && spw.ar === key ? spwAreaForm(key, spPP(key), name) : '');
    /* از نقشه: کف، سقف، محیط و تصویر همان بخش نقشه */
    const ex = k => { const q = spPP(k), B = []; if(q.c) B.push('سقف ' + spwF(+q.c) + ' m²'); if(q.pr) B.push('محیط ' + spwF(+q.pr) + ' m');
      return (B.length ? '<div class="spf-ex">' + (q.a ? 'کف ' + spwF(+q.a) + ' m² · ' : '') + B.join(' · ') + (q.f ? '<small>از نقشهٔ ' + esc(q.f) + '</small>' : '') + '</div>' : '')
        + (q.im ? '<div class="spf-im"><img data-spimg="' + esc(k) + '" alt="نقشهٔ ' + esc(k) + '" loading="lazy"></div>' : ''); };
    if(!loc){
      const L = spL1(fk), A = L.map(o => [o, spwArea(fk, o)]), net = A.reduce((s, q) => s + q[1], 0), g = +spPP('F ' + fk).a || 0;
      return sec('مساحت‌ها', net ? 'جمع خالص ' + spwF(net) + ' m²' + (g ? ' از ' + spwF(g) + ' ناخالص' : '') : '',
        '<div class="spf-ars">' + row('F ' + fk, 'مساحت ناخالص طبقه', g, spPP('F ' + fk).u || '') + ex('F ' + fk)
        + A.map(([o, a]) => o.unit
            ? row('', o.t, a, [(sp.units.get(o.v) || {}).tp || '', spPartsOf(o.v).length + ' جزء'].filter(Boolean).map(toFa).join(' · '), ' data-spfloc="' + esc(o.v) + '"', ' data-ucdu="' + esc(o.v) + '"') + ex('U ' + o.v)
            : row('F ' + fk + '/' + o.v, o.t, a, spPP('F ' + fk + '/' + o.v).u || '', ' data-spfloc="' + esc(o.v) + '"') + ex('F ' + fk + '/' + o.v)).join('')
        + '</div>' + (L.length ? '' : '<p class="flr-empty">محلی برای این طبقه در «فضاها و واحدها» ثبت نشده.</p>'));
    }
    const lo = spL1(fk).find(x => x.v === loc) || {v: loc, t: loc};
    if(lo.unit){
      const parts = spPartsOf(loc), u = sp.units.get(loc) || {}, A = parts.map(x => [x, +spPP(loc + '/' + x).a || 0]), t = A.reduce((s, q) => s + q[1], 0);
      return sec('مساحت‌ها', (u.area ? 'متراژ واحد ' + spwF(+u.area) + ' m²' : '') + (t ? (u.area ? ' · ' : '') + 'جمع اجزا ' + spwF(t) : ''),
        '<div class="spf-ars">' + ex('U ' + loc) + A.map(([x, a]) => row(loc + '/' + x, x, a, spPP(loc + '/' + x).u || '') + ex(loc + '/' + x)).join('') + '</div>');
    }
    const k = 'F ' + fk + '/' + loc, q = spPP(k);
    return sec('مساحت', '', '<div class="spf-ars">' + row(k, lo.t, +q.a || 0, [q.u, q.n].filter(Boolean).join(' · ')) + ex(k) + '</div>');
  }
  function spwPkgHtml(x, P, ed){
    const sc = spwSched(x), key = x.s + '¦' + x.loc, open = spw.ed === key;
    const q = spwN(x.o.q), done = q ? q * x.p / 100 : 0;
    /* راندمان: مقدار انجام‌شده بر نفر‌روزِ پیمانکارِ همین کار در همین فضا */
    let md = 0, dd = 0;
    if(P) x.c.forEach(c => { const y = P.C.get(ktCtrName(c)) || P.C.get(c); if(y){ md += y.md; dd += y.days.size; } });
    const refs = (x.o.r || []).concat(x.acts.filter(a => !(x.o.r || []).some(r => r.k === a.k && r.id === a.id)));
    let h = '<div class="spf-pk' + (x.p >= 100 ? ' done' : '') + (sc && sc.late ? ' late' : '') + (open ? ' open' : '') + '">'
      + '<button type="button" class="spf-pkh" data-spfpk="' + esc(key) + '">' + spwRing(x.p, 40) + '<span class="spf-pkt"><b>' + esc(x.s) + '</b><small>'
      + esc([x.c.join('، ') || 'بدون پیمانکار', q ? spwF(done) + ' از ' + spwF(q) + ' ' + (x.o.u || '') : ''].filter(Boolean).join(' · ')) + '</small></span>'
      + '<span class="spf-pkp"><b>' + toFa(Math.round(x.p)) + '٪</b>' + (sc ? '<em class="' + sc.cls + '">' + esc(sc.st) + '</em>' : '') + '</span></button>';
    if(sc){
      const L = Math.max(0, Math.min(100, sc.exp));
      h += '<div class="spf-plan"><div class="spf-pb"><i class="ex" style="width:' + L.toFixed(1) + '%"></i><i class="ac" style="width:' + x.p.toFixed(1) + '%"></i>' + (sc.t >= sc.b && sc.t <= sc.e ? '<u style="inset-inline-start:' + L.toFixed(1) + '%"></u>' : '') + '</div>'
        + '<div class="spf-pd"><span>' + esc(toFa(x.o.b)) + '</span>' + (sc.fin ? '<span class="' + (sc.slip ? 'w' : '') + '">با این سرعت ' + esc(spwFaD(sc.fin)) + '</span>' : '') + '<span>' + esc(toFa(x.o.e)) + '</span></div></div>';
    }
    if(md || refs.length) h += '<div class="spf-pm">'
      + (md ? '<span><b>' + toFa(dd) + '</b> روز حضور</span><span><b>' + spwF(md) + '</b> نفر‌روز</span>' + (done ? '<span class="hl"><b>' + spwF(done / md) + '</b> ' + esc(x.o.u || 'واحد') + ' در نفر‌روز</span>' : '') : '')
      + (refs.length ? '<span>' + toFa(refs.length) + ' پیوند</span>' : '') + '</div>';
    if(open){
      h += '<div class="spf-pkb">';
      if(refs.length) h += '<div class="spf-refs">' + refs.map(umCardHtml).join('') + '</div>';
      if(x.o.n) h += '<p class="spf-note">' + esc(x.o.n) + '</p>';
      if(ed && x.loc !== null) h += spwFormHtml(x);
      else if(!refs.length && !x.o.n) h += '<p class="flr-empty">جزئیاتی ثبت نشده.</p>';
      h += '</div>';
    }
    return h + '</div>';
  }
  function spwFormHtml(x){
    const o = x ? x.o : {}, nw = !x;
    return '<div class="spf-f" data-spfs="' + esc(x ? x.s : '') + '">'
      + (nw ? '<label class="w"><u>تخصص / کار</u><input type="text" data-spff="s" list="skillList" placeholder="مثلاً گچ‌کاری" autocomplete="off"></label>' : '')
      + '<label><u>درصد پیشرفت</u><input type="text" inputmode="decimal" data-spff="p" value="' + (x ? toFa(Math.round(x.p)) : '') + '" placeholder="۰ تا ۱۰۰"></label>'
      + '<label><u>پیمانکار</u><input type="text" data-spff="c" list="contractorList" value="' + esc(o.c || (x && x.c.length === 1 ? x.c[0] : '')) + '" placeholder="نام پیمانکار"></label>'
      + '<label><u>مقدار کل کار</u><input type="text" inputmode="decimal" data-spff="q" value="' + esc(o.q ? toFa(o.q) : '') + '" placeholder="مثلاً ۱۲۰"></label>'
      + '<label><u>واحد</u><input type="text" data-spff="u" list="spwUnitList" value="' + esc(o.u || '') + '" placeholder="m²"></label>'
      + '<label><u>شروع برنامه</u><input type="text" inputmode="numeric" data-spff="b" value="' + esc(o.b ? toFa(o.b) : '') + '" placeholder="۱۴۰۵/۰۸/۰۱"></label>'
      + '<label><u>پایان برنامه</u><input type="text" inputmode="numeric" data-spff="e" value="' + esc(o.e ? toFa(o.e) : '') + '" placeholder="۱۴۰۵/۰۹/۱۵"></label>'
      + '<div class="w spf-fr"><u>پیوند به صورت وضعیت، قرارداد، فعالیت…</u>' + umBoxHtml(o.r || []) + '</div>'
      + '<label class="w"><u>یادداشت</u><input type="text" data-spff="n" value="' + esc(o.n || '') + '" placeholder="جزئیات، مصالح، نکته"></label>'
      + '<div class="uc-ppa w"><button type="button" class="dz-b pri" data-spfsave="1">ثبت</button>' + (nw ? '<button type="button" class="dz-b" data-spfcan="1">انصراف</button>' : (spw.m.has(pgKey(x.s, x.fk, x.loc)) ? '<button type="button" class="dz-b dng" data-spfdel="1">پاک کردن جزئیات</button>' : '')) + '</div>'
      + '<datalist id="spwUnitList">' + ['m²', 'm', 'm³', 'عدد', 'دستگاه', 'kg', 'تن', 'سرویس'].map(v => '<option value="' + esc(v) + '">').join('') + '</datalist></div>';
  }
  function spwPresHtml(P, loc){
    const sec = flrSec;
    if(!P) return sec('حضور پیمانکاران', 'از گزارش روزانه', '<div class="flr-load"><i></i><i></i><i></i></div>');
    const L = Array.from(P.C.entries()).sort((a, b) => b[1].days.size - a[1].days.size || b[1].md - a[1].md);
    if(!L.length) return sec('حضور پیمانکاران', 'شش ماه اخیر', '<p class="flr-empty">در گزارش‌های روزانهٔ شش ماه اخیر کاری در ' + (loc ? 'این محل' : 'این طبقه') + ' ثبت نشده.</p>');
    const mx = Math.max(1, ...L.map(q => q[1].days.size));
    return sec('حضور پیمانکاران', toFa(P.days.size) + ' روز کاری · ' + spwF(P.md) + ' نفر‌روز · شش ماه اخیر',
      '<div class="flr-rows spf-pr">' + L.slice(0, 12).map(([c, y]) => '<button type="button" class="flr-r link" data-flrctr="' + esc(c) + '"><div class="flr-rt">' + avatarHtml(c, '', true) + '<b>' + esc(c) + '</b><span>' + toFa(y.days.size) + ' روز · ' + spwF(y.md) + ' نفر‌روز</span><i>‹</i></div>'
        + '<span class="flr-hb"><i style="width:' + Math.max(3, Math.round(y.days.size / mx * 100)) + '%"></i></span>'
        + '<small>' + esc(['از ' + toFa(y.first) + ' تا ' + toFa(y.last), 'میانگین ' + spwF(y.md / Math.max(1, y.days.size)) + ' نفر', y.acts.size ? Array.from(y.acts).slice(0, 3).join('، ') : '', y.locs.size ? Array.from(y.locs).slice(0, 3).join('، ') : ''].filter(Boolean).join(' · ')) + '</small></button>').join('') + '</div>');
  }
  function spwHtml(fk, loc){
    setTimeout(() => { try{ spImgFill(document.getElementById('flrModal')); }catch(e){} }, 0);
    const ed = spwCanE(), P = spw.Dk === fk && spw.D ? spwPresence(spw.D, fk, loc) : null;
    const L1 = spL1(fk), W = spwList(fk, loc);
    const avg = W.length ? W.reduce((a, x) => a + x.p, 0) / W.length : 0;
    const late = W.filter(x => { const s = spwSched(x); return s && s.late; }).length;
    const area = loc ? (L1.find(o => o.v === loc) ? spwArea(fk, L1.find(o => o.v === loc)) : 0) : L1.reduce((s, o) => s + spwArea(fk, o), 0);
    const kp = flrKp;
    let h = '';
    if(L1.length) h += '<div class="spf-locs" role="tablist"><button type="button" data-spfloc=""' + (!loc ? ' class="on"' : '') + '>کل طبقه</button>'
      + L1.map(o => '<button type="button" data-spfloc="' + esc(o.v) + '"' + (loc === o.v ? ' class="on"' : '') + '>' + esc(o.t) + '</button>').join('') + '</div>';
    if(loc) h += '<div class="spf-hd"><div><small>نمای کلی محل</small><b>' + esc(spwLocLb(fk, loc)) + '</b><em>' + esc(floorLabel(fk)) + '</em></div>'
      + (L1.some(o => o.v === loc && o.unit) ? '<button type="button" class="dz-b" data-ucdu="' + esc(loc) + '">کارت واحد</button>' : '') + '</div>';
    h += '<div class="flr-kps">'
      + kp(area ? spwF(area) + '<small> m²</small>' : '—', 'مساحت')
      + kp(toFa(Math.round(avg)) + '٪', 'پیشرفت', 'ok', toFa(W.length) + ' کار اجرایی')
      + kp(P ? toFa(P.days.size) : '…', 'روز کاری', '', P ? spwF(P.md) + ' نفر‌روز' : '')
      + kp(toFa(late), 'عقب از برنامه', late ? 'warn' : '')
      + '</div>';
    h += '<section class="flr-sec spf-s"><h4>کارهای اجرایی<span class="flr-sub">پیمانکار، پیشرفت، برنامه و پیوندها</span>' + (ed ? '<button type="button" class="spf-add" data-spfnew="1">+ کار تازه</button>' : '') + '</h4>'
      + (spw.ed === '+' ? '<div class="spf-pk open"><div class="spf-pkb">' + spwFormHtml(null) + '</div></div>' : '')
      + (W.length ? '<div class="spf-pks">' + W.map(x => spwPkgHtml(x, P, ed)).join('') + '</div>'
        : '<p class="flr-empty">هنوز کاری برای ' + (loc ? 'این محل' : 'این طبقه') + ' ثبت نشده.' + (ed ? ' با «+ کار تازه» تخصص، پیمانکار و برنامه را ثبت کنید.' : '') + '</p>')
      + (!loc && W.length ? '<small class="spf-hint">درصد هر کار همان «پیشرفت تخصص» است و در کارت پیمانکار، فعالیت‌ها و گزارش‌ها هم همین عدد دیده می‌شود.</small>' : '')
      + '</section>';
    h += spwAreasHtml(fk, loc, ed);
    h += spwPresHtml(P, loc);
    return '<div class="spf">' + h + '</div>';
  }
  window.spwHtml = spwHtml;
  /* کارهای یک پیمانکار در همهٔ فضاها (کارت پیمانکار): هر ردیف نمای کلی همان فضا را باز می‌کند */
  window.spwCtrHtml = c => {
    const k0 = normName(c), R = [];
    spw.m.forEach((o, k) => { if(!o.c || normName(o.c) !== k0) return; const p = k.split('¦'); const x = spwPkg(p[0], p[1], p[2]); R.push(x); });
    if(!R.length) return '';
    R.sort((a, b) => (a.p >= 100) - (b.p >= 100) || b.p - a.p);
    return '<div class="spw-cc"><div class="rc-title">کار در فضاهای پروژه <small>' + toFa(R.length) + ' مورد</small></div>' + R.slice(0, 12).map(x => { const sc = spwSched(x), q = spwN(x.o.q);
      return '<button type="button" class="spw-cr" data-spwgo="' + esc(x.fk + '¦' + x.loc) + '">' + spwRing(x.p, 30) + '<span class="spw-ct"><b>' + esc(x.s) + '</b><small>' + esc([spwLocLb(x.fk, x.loc) + (x.loc ? ' · ' + floorLabel(x.fk) : ''), q ? spwF(q * x.p / 100) + ' از ' + spwF(q) + ' ' + (x.o.u || '') : ''].filter(Boolean).join(' · ')) + '</small></span>'
        + '<span class="spw-cp"><b>' + toFa(Math.round(x.p)) + '٪</b>' + (sc ? '<em class="' + sc.cls + '">' + esc(sc.st) + '</em>' : '') + '</span></button>'; }).join('') + '</div>';
  };
  document.addEventListener('click', e => { const g = e.target.closest && e.target.closest('[data-spwgo]'); if(!g) return; e.preventDefault(); e.stopPropagation(); const [fk, loc] = g.dataset.spwgo.split('¦'); window.spfOpen(fk, loc || ''); }, true);
  /* حضورِ شش ماه اخیر یک‌بار برای هر طبقه خوانده می‌شود */
  async function spwData(fk){
    if(spw.Dk === fk && spw.D) return;
    const tk = ++spw.tk;
    let D = null; try{ D = await flrLoad(flrEnd(), 90); }catch(e){ D = {rows: []}; }
    if(tk !== spw.tk) return;
    spw.D = D; spw.Dk = fk;
  }
  window.spwData = spwData;
  function spwRepaint(){
    const b = document.querySelector('#flrModal .flr-body'); if(!b || !b.querySelector('.spf')) return;
    const st = b.scrollTop; b.innerHTML = spwHtml(flrS.k, flrS.loc || ''); b.scrollTop = st;
  }
  window.spwRepaint = spwRepaint;
  document.addEventListener('click', e => {
    const t = e.target; if(!t.closest || !t.closest('#flrModal .spf')) return;
    if(t.closest('[data-umgo]')){ const m = document.getElementById('flrModal'); if(m) m.hidden = true; return; }
    const lc = t.closest('[data-spfloc]');
    if(lc && !t.closest('[data-spfar]')){ e.preventDefault(); e.stopPropagation(); flrS.loc = lc.dataset.spfloc; spw.ed = ''; spw.ar = ''; spwRepaint(); const b = document.querySelector('#flrModal .flr-body'); if(b) b.scrollTop = 0; return; }
    const ar = t.closest('[data-spfar]');
    if(ar && ar.dataset.spfar){ e.preventDefault(); e.stopPropagation(); spw.ar = spw.ar === ar.dataset.spfar ? '' : ar.dataset.spfar; spwRepaint(); const i = document.querySelector('#flrModal .spf-af [data-ppa]'); if(i) i.focus(); return; }
    if(t.closest('[data-spfax]')){ e.preventDefault(); spw.ar = ''; spwRepaint(); return; }
    const as = t.closest('[data-spfasave]');
    if(as){
      e.preventDefault(); e.stopPropagation();
      const f = as.closest('.spf-af'), k = f.dataset.spfak, a0 = spwN(f.querySelector('[data-ppa]').value);
      const o = {a: a0 ? Math.round(a0 * 100) / 100 : 0, u: f.querySelector('[data-ppu]').value.trim(), n: f.querySelector('[data-ppn]').value.trim()};
      as.disabled = true; as.textContent = '…';
      (async () => { try{ await spPPSave(k, o); spw.ar = ''; spwRepaint(); }catch(err){ as.disabled = false; as.textContent = 'ثبت'; showDialog('err', 'ثبت نشد', friendlyErr(err)); } })();
      return;
    }
    const pk = t.closest('[data-spfpk]');
    if(pk){ e.preventDefault(); e.stopPropagation(); spw.ed = spw.ed === pk.dataset.spfpk ? '' : pk.dataset.spfpk; spwRepaint(); return; }
    if(t.closest('[data-spfnew]')){ e.preventDefault(); e.stopPropagation(); spw.ed = spw.ed === '+' ? '' : '+'; spwRepaint(); const i = document.querySelector('#flrModal .spf-f [data-spff="s"]'); if(i) i.focus(); return; }
    if(t.closest('[data-spfcan]')){ e.preventDefault(); spw.ed = ''; spwRepaint(); return; }
    const del = t.closest('[data-spfdel]');
    if(del){
      e.preventDefault(); e.stopPropagation();
      const s = del.closest('.spf-f').dataset.spfs;
      (async () => { if(!(await askConfirm('پاک کردن جزئیات', 'پیمانکار، مقدار، برنامه و پیوندهای «' + s + '» در این فضا پاک می‌شود؛ درصد پیشرفت می‌ماند.', 'پاک کن'))) return;
        try{ await spwSave(s, flrS.k, flrS.loc || '', {}); spw.ed = ''; spwRepaint(); }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); } })();
      return;
    }
    const sv = t.closest('[data-spfsave]');
    if(sv){
      e.preventDefault(); e.stopPropagation();
      const f = sv.closest('.spf-f'), g = k => { const i = f.querySelector('[data-spff="' + k + '"]'); return i ? i.value.trim() : ''; };
      const fk = flrS.k, loc = flrS.loc || '';
      let s = f.dataset.spfs || skCanon(g('s'));
      if(!s){ showDialog('err', 'نام کار لازم است', 'تخصص یا نام کار را بنویسید، مثلاً «گچ‌کاری».'); return; }
      const pt = g('p'), p = pt === '' ? null : Math.max(0, Math.min(100, Math.round(spwN(pt))));
      const b = g('b') ? normDate(g('b')) : '', en = g('e') ? normDate(g('e')) : '';
      if((g('b') && !b) || (g('e') && !en)){ showDialog('err', 'تاریخ درست نیست', 'تاریخ را به شکل ۱۴۰۵/۰۸/۰۱ بنویسید.'); return; }
      if(b && en && faToDate(en) <= faToDate(b)){ showDialog('err', 'برنامه درست نیست', 'پایان برنامه باید بعد از شروع باشد.'); return; }
      const q = spwN(g('q'));
      const o = {c: g('c'), q: q ? Math.round(q * 100) / 100 : 0, u: g('u'), b: b || '', e: en || '', n: g('n'), r: umBoxRead(f.querySelector('.um-box')).map(r => ({k: r.k, id: r.id, t: r.t}))};
      sv.disabled = true; sv.textContent = '…';
      (async () => {
        try{
          const cur = loc ? pgVal(s, fk, loc) : pgVal(s, fk, '');
          if(p != null && p !== cur) await pgSave(s, fk, loc, p);
          await spwSave(s, fk, loc, o);
          spw.ed = s + '¦' + loc; spwRepaint();
          try{ pgRe(); }catch(err){}
        }catch(err){ sv.disabled = false; sv.textContent = 'ثبت'; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      })();
      return;
    }
  }, true);
