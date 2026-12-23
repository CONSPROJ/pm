  /* ---- اعضا ---- */
  function pjMemHtml(){
    const p = PJ.all.get(pjSt.pid) || pjCur(), L = PJ.mem.filter(m => m.pid === p.id), full = ogCanEdit(), noAcc = m => m.state === PJ_ST_INV && !pjNewAcc(m.name);
    const stName = m => noAcc(m) ? 'حساب ندارد' : m.state === PJ_ST_ON ? 'عضو' : m.state === PJ_ST_INV ? 'منتظر پذیرش' : m.state === PJ_ST_NO ? 'رد کرد' : m.state;
    let h = '<div class="pj-pn">' + pjCoverHtml(p, 'pj-av') + '<b>' + esc(p.name || '') + '</b></div>';
    /* همین حالا ساخته شده: قدم بعد */
    if(pjSt.made === p.id){ const n = L.filter(noAcc).length; h += '<div class="pjn-ok"><b>پروژه ساخته شد</b><p>' + (n ? 'برای ' + toFa(n) + ' نفر هنوز حساب ساخته نشده؛ از همین فهرست بسازید. ' : '') + 'قدم بعد: وارد پروژه شوید و جایگاه افراد را در چارت بچینید.</p><button type="button" class="pj-pri" data-pjgo="' + esc(p.id) + '">ورود به پروژه</button></div>'; }
    if(p.id === 'p1') h += '<p class="pj-hint">همهٔ کاربران فعلی سامانه عضو پروژهٔ اصلی‌اند؛ این‌جا فقط کسانی می‌آیند که برای همین پروژه سمت جداگانه دارند.</p>';
    h += '<button type="button" class="' + (pjSt.made === p.id ? 'pj-sec' : 'pj-pri') + '" data-pjadd="1">' + PJ_I.mail + 'افزودن یا دعوت عضو</button>';
    h += '<div class="pj-sh2">اعضا<em>' + toFa(L.length) + '</em></div>' + (L.length ? '<div class="pj-list">' + L.map(m =>
      '<div class="pj-row mem st-' + (m.state === PJ_ST_ON ? 'on' : m.state === PJ_ST_INV ? 'inv' : 'no') + '"><span class="pj-ava">' + avatarHtml(m.name, 'sm', true) + '</span><span class="pj-rx"><b>' + esc(m.name) + '</b><small>' + esc([m.role || (m.level === 1 ? '' : 'بدون سمت'), m.level === 1 ? 'مدیر پروژه' : m.level === 4 ? 'فقط مشاهده' : ''].filter(Boolean).join(' · ')) + '</small></span>'
      + (full && noAcc(m) ? '<button type="button" class="mini go" data-pjacct="' + esc(m.name) + '">ساخت حساب</button>' : '<span class="pj-stt">' + esc(stName(m)) + '</span>') + '<button type="button" class="pj-rm" data-pjmrm="' + esc(m.name) + '" aria-label="برداشتن ' + esc(m.name) + '">' + PJ_I.x + '</button></div>').join('') + '</div>'
      : '<div class="pj-empty">هنوز کسی دعوت نشده است.</div>');
    return h;
  }
  function pjReadForm(d){
    try{ pjBlkRead(d); }catch(e){}
    document.querySelectorAll('#pjBody [data-pjw]').forEach(el => { const [g, i, f] = el.dataset.pjw.split('|'); if(!d[g] || !d[g][+i]) return; d[g][+i][f] = String(el.value || '').trim(); });
    /* برچسب تصاویر: نوع (واقعی، رندر، نقشه)، محل (نما، طبقه…) و فضا */
    document.querySelectorAll('#pjBody [data-pjimty]').forEach(el => { const i = +el.dataset.pjimty, T = d.imgTags = Array.isArray(d.imgTags) ? d.imgTags : [];
      const fl = (document.querySelector('#pjBody [data-pjimfl="' + i + '"]') || {}).value || '', z = String((document.querySelector('#pjBody [data-pjimz="' + i + '"]') || {}).value || '').trim();
      T[i] = {ty: el.value || '', fl, z}; Object.keys(T[i]).forEach(k => { if(!T[i][k]) delete T[i][k]; }); });
    if(Array.isArray(d.imgTags)){ d.imgTags.length = Math.min(d.imgTags.length, (d.images || []).length); for(let i = 0; i < d.imgTags.length; i++) if(!d.imgTags[i]) d.imgTags[i] = {}; if(!d.imgTags.some(x => x && Object.keys(x).length)) delete d.imgTags; }
    document.querySelectorAll('#pjBody [data-pjtags]').forEach(box => {
      const L = Array.from(box.querySelectorAll('.pj-tag')).map(t => t.dataset.v);
      const pend = String((box.querySelector('.pj-tagin') || {}).value || '').trim(); if(pend) pjArr(pend).forEach(n => { if(L.indexOf(n) === -1) L.push(n); });
      if(L.length) d[box.dataset.pjtags] = L; else delete d[box.dataset.pjtags];
    });
    document.querySelectorAll('#pjBody [data-pjf]').forEach(el => {
      const k = el.dataset.pjf; let v = String(el.value || '').trim();
      const f = PJ_F.reduce((a, g) => a || g.f.find(x => x.k === k), null) || {};
      if(f.num || /^(floorsUp|floorsDown|unitsPer|units)$/.test(k)) v = toEn(v).replace(/[,٬،\s]/g, '');
      if(v) d[k] = v; else delete d[k];
    });
  }
  function pjFlRead(d){
    if(!d || !d.__fl) return;
    document.querySelectorAll('#pjBody .pj-flr').forEach(r => { const f = d.__fl[+r.dataset.fi]; if(!f) return;
      f.label = r.querySelector('.pj-fl-lb').value.trim() || f.label; f.kind = r.querySelector('.pj-fl-kd').value;
      f.key = toEn(r.querySelector('.pj-fl-key').value.trim()) || f.key;
      f.units = toEn(r.querySelector('.pj-fl-un').value).split(/[،,\s]+/).map(x => x.trim()).filter(Boolean); });
  }
  function pjTagAdd(inp){
    const box = inp.closest('[data-pjtags]'); if(!box) return;
    const vals = pjArr(inp.value); if(!vals.length) return;
    /* شخص تازه فقط با نام و نام خانوادگی؛ نام‌های موجود در سامانه همان‌طور پذیرفته می‌شوند */
    if(box.dataset.pname === '1'){
      const bad = vals.filter(n => personNameIssue(n));
      if(bad.length){ inp.classList.add('pj-bad'); showDialog('warn', 'نام و نام خانوادگی', '«' + bad[0] + '» کامل نیست. نام و نام خانوادگی را با هم بنویسید (مثلاً «علی رضایی»)، یا از فهرست انتخاب کنید.'); return; }
      inp.classList.remove('pj-bad');
    }
    vals.forEach(n => { if(Array.from(box.querySelectorAll('.pj-tag')).some(t => nameKey(t.dataset.v) === nameKey(n))) return;
      const sp = document.createElement('span'); sp.className = 'pj-tag'; sp.dataset.v = n;
      sp.innerHTML = (pjIsPerson(n) ? avatarHtml(n, 'xs', true) : '') + '<b>' + esc(n) + '</b><button type="button" data-pjtagrm="1" aria-label="برداشتن">×</button>';
      box.insertBefore(sp, inp); });
    inp.value = ''; inp.placeholder = box.dataset.pname === '1' ? 'نفر دیگر…' : 'مورد دیگر…';
  }
  document.addEventListener('keydown', e => { const i = e.target; if(i && i.classList && i.classList.contains('pj-tagin') && (e.key === 'Enter' || e.key === '،' || e.key === ',')){ e.preventDefault(); pjTagAdd(i); } });
  document.addEventListener('change', e => { const i = e.target; if(i && i.classList && i.classList.contains('pj-tagin')) pjTagAdd(i); });
  document.addEventListener('focusout', e => { const i = e.target; if(i && i.classList && i.classList.contains('pj-tagin') && i.value.trim()){ const bx = i.closest('[data-pjtags]'); if(bx && bx.dataset.pname === '1') return; setTimeout(() => { if(i.isConnected && i.value.trim() && document.activeElement !== i) pjTagAdd(i); }, 250); } });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pjtagrm]'); if(b){ e.preventDefault(); e.stopPropagation(); b.closest('.pj-tag').remove(); } }, true);
  function pjInput(e){
    const el = e.target;
    if(el.dataset && el.dataset.pjf && el.closest('[data-pjf]')){ const f = PJ_F.reduce((a, g) => a || g.f.find(x => x.k === el.dataset.pjf), null) || {};
      if(f.money){ const raw = toEn(el.value).replace(/[^\d]/g, ''); el.value = raw ? toFa(Number(raw).toLocaleString('en')) : ''; } }
  }
  async function pjChange(e){
    if(e.target.id === 'pjLogoIn'){
      const f0 = (e.target.files || [])[0]; if(!f0) return; const d = pjSt.draft; pjReadForm(d); pjFlRead(d);
      const host = e.target.closest('.pj-lgu'); if(host) host.classList.add('busy');
      try{ let f = f0; try{ f = await upPrep(f0); }catch(er){} d.logo = await upEnqueue(() => upTry(f, null, 'design')); }
      catch(err){ showDialog('err', 'عکس بالا نرفت', friendlyErr(err)); }
      pjSt.draft = d; pjPaint(); return;
    }
    if(e.target.id === 'pjImgIn'){
      const files = Array.from(e.target.files || []).slice(0, 12); if(!files.length) return;
      const d = pjSt.draft; pjReadForm(d); pjFlRead(d);
      const host = e.target.closest('.pj-imadd'); if(host) host.classList.add('busy');
      try{
        for(const f0 of files){ let f = f0; try{ f = await upPrep(f0); }catch(er){} const u = await upEnqueue(() => upTry(f, null, 'design')); (d.images = d.images || []).push(u); }
      }catch(err){ showDialog('err', 'تصویر بالا نرفت', friendlyErr(err)); }
      pjSt.draft = d; pjPaint();
    }
  }
  async function pjClick(e){
    const t = e.target;
    if(t === e.currentTarget){ e.currentTarget.hidden = true; return; }
    if(t.closest('.pj-x')){ document.getElementById('pjModal').hidden = true; return; }
    const fr = t.closest('.pj-flr'), fd = pjSt.draft;
    if(fr && fd && t.closest('[data-flu],[data-flmv],[data-flrm]')){
      pjReadForm(fd); pjFlRead(fd); const i = +fr.dataset.fi, L = fd.__fl, f = L[i];
      const u = t.closest('[data-flu]'), mv = t.closest('[data-flmv]');
      if(u){ const n = Math.max(0, f.units.length + (+u.dataset.flu)); const base = /^\d+$/.test(f.key) ? +f.key * 100 : 0;
        if(n > f.units.length) f.units.push(base ? String(base + f.units.length + 1) : (f.key + '-' + (f.units.length + 1))); else f.units.pop(); }
      else if(mv){ const j = i + (+mv.dataset.flmv); if(j >= 0 && j < L.length){ L[i] = L[j]; L[j] = f; } }
      else L.splice(i, 1);
      pjPaint(); return;
    }
    const fa = t.closest('[data-fladd]');
    if(fa && fd){ pjReadForm(fd); pjFlRead(fd); const L = fd.__fl;
      if(fa.dataset.fladd === 'top'){ const mx = L.reduce((m, f) => /^\d+$/.test(f.key) ? Math.max(m, +f.key) : m, 0) + 1; const at = L.findIndex(f => /^\d+$/.test(f.key)); L.splice(at < 0 ? 0 : at, 0, {key: String(mx), label: 'طبقهٔ ' + toFa(mx), units: [], kind: ''}); }
      else { const mx = L.reduce((m, f) => /^B\d+$/i.test(f.key) ? Math.max(m, +f.key.slice(1)) : m, 0) + 1; L.push({key: 'B' + mx, label: 'B' + mx, units: [], kind: 'base'}); }
      pjPaint(); return; }
    if(t.closest('[data-pjlogorm]') && fd){ pjReadForm(fd); pjFlRead(fd); delete fd.logo; pjPaint(); return; }
    const v = t.closest('[data-pjv]'); if(v){ pjSt.v = v.dataset.pjv; pjSt.pid = v.dataset.pid || pjSt.pid || PJ.cur; pjSt.step = 1; if(pjSt.v !== 'info' && pjSt.v !== 'new') pjSt.draft = null; if(pjSt.v === 'info' && pjSt.draft && pjSt.draft.id !== pjSt.pid) pjSt.draft = null; if(pjSt.v === 'new' && !(pjSt.draft && pjSt.draft.__new)) pjSt.draft = null; pjPaint(); return; }
    const go = t.closest('[data-pjgo]'); if(go){ if(go.dataset.pjgo !== PJ.cur) pjSwitch(go.dataset.pjgo); return; }
    if(t.closest('[data-pjrep]')){ document.getElementById('pjModal').hidden = true; try{ homeOpenView('intro'); }catch(err){} return; }
    const acc = t.closest('[data-pjacc],[data-pjrej]');
    if(acc){ const pid = acc.dataset.pjacc || acc.dataset.pjrej, ok = !!acc.dataset.pjacc; const m = pjInvites().find(x => x.pid === pid); if(!m) return;
      acc.disabled = true; try{ await pjAnswer(m, ok); pjPaint();
        if(ok){ const go2 = await askConfirm('به پروژه پیوستید', 'همین حالا وارد «' + ((PJ.all.get(pid) || {}).name || '') + '» شوید؟', 'ورود به پروژه'); if(go2) pjSwitch(pid); } }
      catch(err){ acc.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    /* تصاویر */
    const hu = t.closest('[data-pjhue]'); if(hu){ pjReadForm(pjSt.draft); pjFlRead(pjSt.draft); if(hu.dataset.pjhue === '') delete pjSt.draft.hue; else pjSt.draft.hue = +hu.dataset.pjhue; pjPaint(); return; }
    const hi = t.closest('[data-pjhueimg]'); if(hi){ pjReadForm(pjSt.draft); pjFlRead(pjSt.draft); const img = document.querySelector('#pjBody .pj-logo img'); hi.disabled = true;
      pjHueFromImg(img && img.currentSrc || img && img.src).then(v => { hi.disabled = false; if(v === null){ showDialog('warn', 'رنگ از عکس برداشته نشد', 'عکس پروفایل پروژه را بگذارید یا رنگ را از پالت انتخاب کنید.'); return; } pjSt.draft.hue = v; pjPaint(); try{ shrToast('رنگ پروژه از عکس برداشته شد؛ برای ثبت «ذخیره» را بزنید'); }catch(e){} }); return; }
    const cv = t.closest('[data-pjcov]'); if(cv){ pjReadForm(pjSt.draft); pjFlRead(pjSt.draft); pjSt.draft.cover = +cv.dataset.pjcov; pjPaint(); return; }
    const imr = t.closest('[data-pjimrm]'); if(imr){ pjReadForm(pjSt.draft); pjFlRead(pjSt.draft); const i = +imr.dataset.pjimrm; (pjSt.draft.images || []).splice(i, 1); if(Array.isArray(pjSt.draft.imgTags)) pjSt.draft.imgTags.splice(i, 1); if((pjSt.draft.cover || 0) >= (pjSt.draft.images || []).length) pjSt.draft.cover = 0; pjPaint(); return; }
    if(t.closest('[data-pjblkadd]')){ pjReadForm(pjSt.draft); const B = pjSt.draft.blocks = Array.isArray(pjSt.draft.blocks) ? pjSt.draft.blocks : [];
      const used = new Set(B.map(b => b.c)); let c = ''; for(let i = 0; i < 26 && !c; i++){ const x = String.fromCharCode(65 + i); if(!used.has(x)) c = x; } if(!c) c = 'B' + (B.length + 1);
      B.push({c, n: 'بلوک ' + c}); pjPaint(); return; }
    const brm = t.closest('[data-pjblkrm]'); if(brm){ pjReadForm(pjSt.draft); const b = (pjSt.draft.blocks || [])[+brm.dataset.pjblkrm]; if(!b) return;
      if(!(await askConfirm('حذف ' + (b.n || b.c), '«' + (b.n || b.c) + '» از ساختمان‌های پروژه برداشته شود؟ سوابق ثبت‌شده روی طبقه‌هایش دست نمی‌خورد.', 'حذف'))) return;
      pjSt.draft.blocks.splice(+brm.dataset.pjblkrm, 1); pjPaint(); return; }
    if(t.closest('[data-pjblkbulk]')){ pjReadForm(pjSt.draft);
      const m = fxModal('pjBlkBulk', 'افزودن چند بلوک مشابه', 'برای مجموعه‌هایی مثل ده‌ها ویلا یا چند برج یکسان: یک بار مشخصات را بنویسید، همه با شماره ساخته می‌شوند. بعد هر کدام جدا قابل ویرایش است.', '', false);
      const B0 = m.querySelector('.fx-bd');
      B0.innerHTML = '<div class="pj-bulk"><label>نام پایه<input data-bk="n" value="ویلا"></label><label>پیشوند کد<input data-bk="c" dir="ltr" value="V"></label><label>از شمارهٔ<input data-bk="s" inputmode="numeric" value="1"></label><label>تعداد<input data-bk="k" inputmode="numeric" value="10"></label>'
        + '<label>کاربری<select data-bk="use">' + PJ_USES.map(u => '<option' + (u === 'ویلا' ? ' selected' : '') + '>' + u + '</option>').join('') + '</select></label><label>طبقات روی زمین<input data-bk="up" inputmode="numeric" value="2"></label><label>زیرزمین<input data-bk="dn" inputmode="numeric" value="0"></label><label>واحد در طبقه<input data-bk="per" inputmode="numeric" value="0"></label></div>'
        + '<div class="mod-f"><small data-bkprev="1"></small><button type="button" class="mini go" data-bkgo="1">ساختن</button></div>';
      const val = k => (B0.querySelector('[data-bk="' + k + '"]') || {}).value || '', num = k => parseInt(toEn(val(k)).replace(/[^\d]/g, ''), 10) || 0;
      const prev = () => { const st = num('s') || 1, k = Math.min(200, num('k')); B0.querySelector('[data-bkprev]').textContent = k ? val('n') + ' ' + toFa(st) + ' (' + toEn(val('c')).toUpperCase() + st + ') تا ' + val('n') + ' ' + toFa(st + k - 1) : ''; };
      B0.oninput = prev; prev();
      B0.onclick = e2 => { if(!e2.target.closest('[data-bkgo]')) return; const st = num('s') || 1, k = Math.min(200, num('k')); if(!k) return;
        const B = pjSt.draft.blocks = Array.isArray(pjSt.draft.blocks) ? pjSt.draft.blocks : [], used = new Set(B.map(b => b.c)), pre = toEn(val('c')).replace(/[^A-Za-z0-9-]/g, '').toUpperCase() || 'B';
        let added = 0; for(let i = st; i < st + k; i++){ const c = pre + i; if(used.has(c)) continue; const o = {c, n: val('n') + ' ' + toFa(i), use: val('use')}; if(num('up')) o.up = num('up'); if(num('dn')) o.dn = num('dn'); if(num('per')) o.per = num('per'); B.push(o); added++; }
        m.remove(); pjPaint(); try{ shrToast(toFa(added) + ' بلوک اضافه شد؛ برای ثبت «ذخیرهٔ اطلاعات» را بزنید'); }catch(er){} };
      return; }
    if(t.closest('[data-pjgen]')){ const n = id => parseInt(toEn((document.getElementById(id) || {}).value || ''), 10) || 0;
      const up = n('pjGenUp'), dn = n('pjGenDn'), per = n('pjGenPer');
      if(!up){ showDialog('warn', 'تعداد طبقات', 'تعداد طبقات روی زمین را بنویسید.'); return; }
      pjReadForm(pjSt.draft); pjSt.draft.floorsUp = up; pjSt.draft.floorsDown = dn; pjSt.draft.unitsPer = per;
      pjSt.draft.__fl = pjFloorsGen(up, dn, per, true).map(f => Object.assign({kind:''}, f)); pjPaint(); return; }
    if(t.closest('[data-pjsave="info"]')){
      const d = pjSt.draft; pjReadForm(d);
      if(!d.name){ showDialog('warn', 'نام پروژه', 'نام پروژه را بنویسید.'); return; }
      pjFlRead(d);
      /* وضعیت تازه ← مرحلهٔ سامانه (طراحی/اجرا/تحویل) با تأیید */
      { const stOld = (PJ.all.get(d.id) || {}).status, ph = pjStPhase(d.status); if(d.id === PJ.cur && d.status !== stOld && ph && ph !== (window.__pjPhase || '') && window.pjPhaseApply){
          const lb = (window.MOD_PH.find(x => x[0] === ph) || [])[1] || ph; setTimeout(async () => { const re = await askConfirm('مرحلهٔ پروژه: ' + lb, 'وضعیت پروژه «' + d.status + '» شد. بخش‌های فعال پروژه (گزارش‌ها، کارگاه، اسناد…) هم متناسب با مرحلهٔ «' + lb + '» از نو تنظیم شوند؟ با «انصراف»، بخش‌ها همان که هست می‌ماند و فقط مرحله عوض می‌شود.', 'بله، تنظیم شود');
            try{ await window.pjPhaseApply(ph, !re); shrToast('مرحلهٔ پروژه: ' + lb); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } }, 900); } }
      /* بلوک‌ها: کد یکتا و خالی‌نبودن؛ با داشتن بلوک، طبقه‌ها از خود بلوک‌ها ساخته می‌شود */
      if(Array.isArray(d.blocks)){ const seen = new Set(); for(const b of d.blocks){ if(!b.c){ showDialog('warn', 'کد بلوک', 'برای «' + (b.n || 'بلوک') + '» کد کوتاه بنویسید (مثلاً A).'); return; } if(seen.has(b.c)){ showDialog('warn', 'کد تکراری', 'کد «' + b.c + '» دو بار آمده؛ هر بلوک کد یکتا می‌خواهد.'); return; } seen.add(b.c); if(!b.n) b.n = 'بلوک ' + b.c; }
        if(!d.blocks.length) delete d.blocks; }
      /* عوامل پروژه ← پرونده‌ها و چارت: هر طرف با نوع خودش (کارفرما، مشاور/ناظر، پیمانکار) ثبت می‌شود تا در گروه درست چارت بیاید */
      const pjPtySync = async () => { if(d.id !== PJ.cur) return; for(const [k, ty] of [['employer', 'emp'], ['consultant', 'cons'], ['supervisor', 'cons'], ['contractor', 'ctr']]){ for(const n0 of pjArr(d[k])){ const n = String(n0 || '').trim(); if(!n) continue;
          try{ const c = ctrContactOf(n) || {}; if(c.t === ty || (c.t && ty === 'ctr')) continue; await ctrContactSave(n, Object.assign({}, c, {t: ty})); }catch(e){} } }
        try{ ogRepaintChart(); }catch(e){} };
      if(pjBlks(d).length){ d.floors = null; delete d.__fl; d.updated = todayShamsi(); d.updatedBy = activeUserName(); await pjSaveBtn(t.closest('button'), async () => { await pjMnySave(d); await pjSaveReg(d); await pjPtySync(); }, 'اطلاعات پروژه ذخیره شد'); return; }
      const fl = (d.__fl || []).filter(f => f.key);
      d.floors = fl.length ? fl.map(f => { const o = {key: f.key, label: f.label || f.key, units: f.units}; if(f.kind) o.kind = f.kind; return o; }) : null;
      delete d.__fl;
      const per = parseInt(toEn((document.getElementById('pjGenPer') || {}).value || ''), 10); if(per) d.unitsPer = per;
      d.updated = todayShamsi(); d.updatedBy = activeUserName();
      await pjSaveBtn(t.closest('button'), async () => { await pjMnySave(d); await pjSaveReg(d); await pjPtySync(); }, 'اطلاعات پروژه ذخیره شد');
      return;
    }
    if(t.closest('[data-pjmodopen]')){ window.modOpen(); return; }
    if(t.closest('[data-pjadd]')){ window.invHubOpen('new', pjSt.pid || PJ.cur); return; }
    const ma = t.closest('[data-pjacct]'); if(ma){ window.invHubOpen('new', pjSt.pid || PJ.cur, {src: 'mem', n: ma.dataset.pjacct}); return; }
    const mrm = t.closest('[data-pjmrm]'); if(mrm){ const m = pjMemOf(pjSt.pid, mrm.dataset.pjmrm); if(!m) return;
      if(!(await askConfirm('برداشتن از پروژه', m.name + ' دیگر به این پروژه دسترسی ندارد.', 'برداشتن'))) return;
      try{ await pjSaveMem(null, m); pjPaint(); }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); } return; }
    if(pjSt.v === 'new') pjNewClick(t);
  }
  /* بعد از بارگذاری داده‌های هر پروژه (یک بار در هر نشست) —
     ۱) اولین ورود به پروژهٔ تازه: ماندهٔ کار ساختن (اگر بود) و باز شدن چارت؛
     ۲) به‌روزرسانی دسترسی‌ها با قالب تازهٔ سمت‌ها (فقط افزودنی) و روشن شدن حالت سمت‌محور اگر کسی اجازه‌ای از دست ندهد. */
  const OG_TPL_VER = '4';
  window.pjAfterLoad = function(){
    if(window.pjAfterLoad.done) return; window.pjAfterLoad.done = true;
    setTimeout(async () => {
      let adm = false; try{ adm = isAdminUser(); }catch(e){} if(!adm) return;
      const p = pjCur();
      if(p && p.id && p.id !== 'p1' && p.seed && PJ.cur === p.id){
        /* طرف‌ها و نقش‌ها هنگام ساختن نوشته شده‌اند؛ اگر چیزی مانده بود همین حالا، و صفحه یک بار تازه می‌شود */
        if(Object.keys(p.seed).some(k => k !== 'chart')){ try{ await pjSeedGo(p); location.reload(); return; }catch(e){ console.warn('seed', e); } }
        /* اولین ورود: چارت سازمانی باز می‌شود تا همه جایگاه و سمت بگیرند (دسترسی‌ها از سمت می‌آید) */
        else{ const q = Object.assign({}, p); delete q.seed; try{ await pjSaveReg(q); }catch(e){ console.warn('seed', e); }
          setTimeout(() => { try{ window.ogSetupStart ? window.ogSetupStart() : window.ogDeskOpen(); shrToast('پروژه آماده است؛ گروه‌ها و تیم‌ها را در چارت بچینید. اعضا در اولین ورود اطلاعات و جایگاهشان را تکمیل می‌کنند'); }catch(e){} }, 800); }
      }
      try{
        const L = await fxList(RULES_K, true), x = (L || []).find(r => r.id === 'cfg'), cur = (x && x.o && x.o.v) || {}, set = {tplVer: OG_TPL_VER};
        if(String(cur.tplVer || '') === OG_TPL_VER) return;
        const n = await ogApplyTpl(ogTplMissing());
        let posOn = cur.accMode === 'pos';
        if(!posOn){ let I = []; try{ I = permModeImpact(ogPeople()); }catch(e){ I = [{}]; } if(!I.length){ set.accMode = 'pos'; posOn = true; } }
        await window.coRuleSet(set);
        /* بی‌صدا: به‌روزرسانی داخلی؛ فقط در کنسول ثبت می‌شود */
        if(n || posOn) console.info('tpl migrate', n);
      }catch(e){ console.warn('tpl migrate', e); }
    }, 4000);
  };
  async function pjSaveBtn(b, fn, okMsg){
    if(pjSt.busy) return false; pjSt.busy = true; const t0 = b ? b.innerHTML : ''; if(b){ b.disabled = true; b.textContent = 'در حال ذخیره…'; }
    try{ await fn(); if(okMsg) shrToast(okMsg); if(b){ b.innerHTML = PJ_I.ok + 'ذخیره شد'; setTimeout(() => { if(b.isConnected){ b.disabled = false; b.innerHTML = t0; } }, 1400); } return true; }
    catch(err){ if(b){ b.disabled = false; b.innerHTML = t0; } showDialog('err', 'ذخیره نشد', friendlyErr(err)); return false; }
    finally{ pjSt.busy = false; }
  }

