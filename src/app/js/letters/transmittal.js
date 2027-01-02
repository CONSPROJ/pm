  /* ====== ترنسمیتال: یک فرم برای همهٔ نقشه‌ها و مدارک ======
     چند مدرک در یک ارسال، هر مدرک با کد خودکار پروژه (همان موتور کدینگ dcDesignFieldHtml/dcSync؛ هر ردیف یک form تا کد و نام فایل‌ها از همان ردیف ساخته شود)،
     فایل اصلی (PDF) و فایل منبع (DWG/RVT/IFC…) جدا. همین ردیف‌ها در فضای تیم (js/org/team-docs.js) هم به کار می‌روند. */
  /* نام بین‌المللی هدف ارسال و وضعیت‌ها همه‌جا کنار نام فارسی */
  window.POI_EN = {'برای بررسی و اظهارنظر': 'For Review & Comment', 'برای تأیید': 'For Approval', 'برای اطلاع': 'For Information', 'برای اجرا (IFC)': 'Issued for Construction', 'چون‌ساخت (As-built)': 'As-built Record'};
  window.poiFull = x => { x = String(x || ''); const e = window.POI_EN[x]; return e && x.indexOf(e) === -1 ? x.replace(/\s*\(.*\)$/, '') + ' (' + e + ')' : x; };
  const TR_POI = {'برای بررسی و اظهارنظر': 'در حال بررسی', 'برای تأیید': 'نزد مشاور/کارفرما', 'برای اطلاع': 'در حال بررسی', 'برای اجرا (IFC)': 'برای اجرا', 'چون‌ساخت (As-built)': 'چون‌ساخت (ازبیلت)'};
  const trNo = () => { try{ return window.dcBuild ? window.dcBuild('trn', {NO: String(trNoN())}) : ''; }catch(e){ return ''; } };
  const enL = (fa, en) => esc(fa) + (en ? '<em class="en" dir="ltr">' + esc(en) + '</em>' : '');
  function trCodeHtml(d){ return window.dcDesignFieldHtml ? window.dcDesignFieldHtml(d && d.code ? {'شماره مدرک': d.code} : {}, {own: 1, rev: d && d.rev, disc: d && d.disc, dtype: d && d.dtype}) : ''; }
  /* mid: جای فرم کد (فضای تیم برای بایگانی یا پروژهٔ دیگر فرم ساده می‌گذارد) */
  function trDocHtml(i, party, poi, d, mid){ d = d || {};
    return '<form class="trd" data-trd="' + i + '" onsubmit="return false"><div class="trd-h"><span class="trd-th"></span><b><span class="trd-t">مدرک</span> <span class="trd-n">' + toFa(i + 1) + '</span></b><span class="trd-code" dir="ltr"></span><span class="trd-x"></span><button type="button" class="frl-x" data-trdx title="حذف این مدرک" aria-label="حذف این مدرک">' + icon('x') + '</button></div>'
      + '<input type="hidden" class="a-dParty" value="' + esc(party || '') + '"><input type="hidden" class="a-dStatus" value="' + esc(TR_POI[poi] || '') + '"><div class="frm-g">'
      + frmF(enL('عنوان مدرک', 'Document Title'), '<input type="text" class="a-dTitle rq" value="' + esc(d.ti || '') + '" placeholder="مثلاً پلان معماری طبقهٔ سوم" autocomplete="off">', {rq: 1, w: 1}) + (mid || trCodeHtml(d))
      + frmF(enL('فایل اصلی', 'PDF'), attachFieldHtml(d.files || '', 'design'), {w: 1}) + frmF(enL('فایل منبع', 'DWG / RVT / IFC'), attachFieldHtml(d.src || '', 'design'), {w: 1, s: 'اختیاری'}) + '</div>'
      + (d.did ? '<input type="hidden" class="a-did" value="' + esc(d.did) + '">' : '') + '</form>';
  }
  /* سرِ هر ردیف در فرم ترنسمیتال: عکس فایل، عنوان، کد، نوع فایل‌ها و ویرایش؛ بقیهٔ خانه‌ها با زدنش باز می‌شود */
  function trDocHead(f){ if(!f.closest('.mdk')) return; const A = f.querySelectorAll('.up-field .a-link'), F = mdkFl((A[0] || {}).value), W = mdkFl((A[1] || {}).value), ti = f.querySelector('.a-dTitle').value.trim(), d = {files: (A[0] || {}).value || '', src: (A[1] || {}).value || ''}, th = f.querySelector('.trd-th'), a = F[0] || W[0], k = a ? a.full : '';
    f.querySelector('.trd-t').textContent = ti || 'مدرک'; f.classList.toggle('nt', !!ti); const x = mdkFx(d) + '<em dir="ltr">' + esc(mdkRv({rev: toEn((f.querySelector('.a-dRev') || {}).value || '0')})) + '</em>', xb = f.querySelector('.trd-x'); if(xb.__h !== x){ xb.__h = x; xb.innerHTML = x; } if(th.__k !== k){ th.__k = k; th.innerHTML = mdkTh(a); mdkThumbs(th); } }
  /* فهرست مدارک: هر مدرک یک کارت، و «مدرک دیگر» */
  const trDocsHtml = (L, add) => '<div class="trx-docs">' + L.join('') + '</div>' + (add ? '<button type="button" class="frm-add" data-tradd="1">' + icon('plus') + 'مدرک دیگر</button>' : '');
  /* شمارهٔ ترنسمیتال: بیشترین شمارهٔ ثبت‌شده در ارسال‌ها و یادداشت اسناد طراحی + ۱، با الگوی trn کدینگ مرکزی */
  const trNoN = () => { let N = []; try{ N = (adminAll || []).filter(x => x && x.kind === 'design').map(x => String(pick(x.row, AD.dNote) || '')); }catch(e){} return ltTrMax(ib.list.filter(o => o.t === 'design').map(o => o.no), N) + 1; };
  function trHtml(){
    const PF = ib.trPrefill || {}, party = PF.party || ibMyParty(), R = ibRoute('design'), poi = PF.poi || IB_POI[0], D = PF.docs && PF.docs.length ? PF.docs : [null], to = PF.to != null ? PF.to : R ? R.to : '';
    return '<div class="frm trx ib-new mdk-f1 pg in last one" data-frmt="ترنسمیتال">' + mdkHd({t: 'design'}, 'ترنسمیتال مدارک فنی', '<bdi dir="ltr">' + esc(trNo() || '') + '</bdi>')
      + '<div class="mdk-sc0">' + (PF.cd ? '<p class="frm-nt">مدارک، کد و فایل‌ها از فضای تیم «' + esc(party) + '» آمده‌اند؛ نتیجهٔ بررسی همان‌جا کنار هر سند دیده می‌شود.</p>'
        : PF.prev ? '<p class="frm-nt">اصلاحیهٔ ترنسمیتال <bdi dir="ltr">' + esc(PF.prevNo || '') + '</bdi>: مدارک برگشتی با ویرایش بعدی آماده‌اند؛ فایل‌های اصلاح‌شده را بگذارید.</p>' : '')
      + '<h4>مدارک این ارسال<i data-mdkdn="1">' + toFa(D.length) + '</i></h4><label class="mdk-dz sm">' + icon('upload-simple') + '<b>' + (hmbMob() ? 'انتخاب فایل‌ها' : 'فایل‌ها را این‌جا رها کنید یا انتخاب کنید') + '</b><small>PDF و DWG هم‌نام یک مدرک می‌شوند؛ کد و ویرایش از نام فایل خوانده می‌شود</small><input type="file" multiple hidden data-mdkfile="1"></label>'
      + trDocsHtml(D.map((d, i) => trDocHtml(i, party, poi, d)), 1)
      + '<div class="frm-g">' + frmF('هدف صدور', '<input type="hidden" data-ibk="poi" value="' + esc(poi) + '"><div class="mdk-poi">' + LT_POI.map(x => '<button type="button" data-trpoi="' + esc(x[2]) + '" class="' + (poi === x[2] ? 'on' : '') + '" aria-pressed="' + (poi === x[2]) + '"><b dir="ltr">' + x[0] + '</b><span>' + x[1] + '</span></button>').join('') + '</div>', {w: 1})
      + frmF('گیرنده', mdkToHtml('to', to ? [to] : [], 'صف بررسی دفتر فنی'), {s: R && to === R.to ? esc(R.pos) : ''}) + frmF('رونوشت', mdkToHtml('cc', mdkPeople(PF), 'کسی انتخاب نشده'), {})
      + frmF('موضوع', mdkIn1('ti', PF.ti, 'مثلاً نقشه‌های معماری فاز ۲'), {w: 1}) + frmF('از طرف', mdkIn1('party', party, '', ' data-list="contractPartyList"'), {w: 1}) + '<div class="frm-wd">' + mdkDueHtml(PF.due) + '</div>'
      + frmF('توضیحات', '<textarea data-ibk="desc" rows="2" placeholder="اختیاری">' + esc(PF.desc || '') + '</textarea>', {w: 1}) + '<input type="hidden" data-ibk="d" value="' + esc(todayShamsi()) + '"></div></div>' + mdkFt('trsend', 'صدور ترنسمیتال') + '</div>'; }
  window.trOpen = window.trOpenPage = () => mdkOpenNew('design', ib.trPrefill || null);
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-tropen]')){ e.preventDefault(); window.trOpen(); } });
  /* ردیف‌های هم‌پیشوند در یک ترنسمیتال شمارهٔ تکراری نگیرند: شمارهٔ خودکار پشت سر هم */
  function trSeq(box){ if(!box || !window.dcNextSh) return; const used = new Map();
    box.querySelectorAll('form.trd').forEach(f => { const b = f.querySelector('.dc-f'), Li = b && b.querySelector('[data-dcp="L"]');
      if(b && Li && b.__parts && !b.classList.contains('man')){ const P = Object.assign({}, b.__parts, {L: ''}), pre = window.dcBuild('design', P, 'L');
        if(Li.value && Li.dataset.auto !== '1'){ const n = parseInt(toEn(Li.value), 10); if(!isNaN(n)) used.set(pre, Math.max(used.get(pre) || 0, n)); return; }
        const n = Math.max(parseInt(window.dcNextL(P), 10) || 1, (used.get(pre) || 0) + 1), v = String(n).padStart(2, '0'); used.set(pre, n); if(Li.value !== v){ Li.value = v; Li.dataset.auto = '1'; Li.dispatchEvent(new Event('input', {bubbles: true})); } return; }
      const sh = b && b.querySelector('[data-dcp="SH"]'); if(!b || !sh || !b.__parts || b.classList.contains('man') || sh.tagName === 'SELECT') return;
      const P = Object.assign({}, b.__parts, {SH: ''}), pre = window.dcBuild('design', P, 'SH');
      if(sh.value && sh.dataset.auto !== '1'){ const n = parseInt(toEn(sh.value), 10); if(!isNaN(n)) used.set(pre, Math.max(used.get(pre) == null ? -1 : used.get(pre), n)); return; }
      const n0 = parseInt(sh.dataset.ser ? window.dcNextSer(P, sh.dataset.ser) : window.dcNextSh(P), 10) || 1, n = Math.max(n0, (used.get(pre) == null ? -1 : used.get(pre)) + 1), w = window.dcApi.cfg().shW || 4, v = String(n).padStart(w, '0');
      used.set(pre, n); if(sh.value !== v){ sh.value = v; sh.dataset.auto = '1'; sh.dispatchEvent(new Event('input', {bubbles: true})); } });
    let nf = 0; box.querySelectorAll('form.trd').forEach(f => { const c = (f.querySelector('.a-dNo') || {}).value || ''; const h = f.querySelector('.trd-code'); if(h) h.textContent = c || '—'; trDocHead(f); f.querySelectorAll('.up-field .a-link').forEach(l => { nf += String(l.value || '').split('\n').filter(Boolean).length; }); });
    const sm = toFa(box.querySelectorAll('form.trd').length) + ' مدرک · ' + toFa(nf) + ' فایل'; const sn = box.querySelector('.trx-sn'); if(sn) sn.textContent = sm; }
  const trSeqLater = box => { clearTimeout(trSeqLater.t); trSeqLater.t = setTimeout(() => trSeq(box), 140); };
  function trRead(box){
    const o = {}; box.querySelectorAll('[data-ibk]').forEach(x => { let v = x.value.trim(); if(x.dataset.ibk === 'due' || x.dataset.ibk === 'd') v = v ? (normDate(v) || toEn(v)) : ''; o[x.dataset.ibk] = x.dataset.ibk === 'cc' ? v.split('\n').filter(Boolean) : v; });
    const lb = (f, k) => { const s0 = f.querySelector('select[data-dcp="' + k + '"]'); const op = s0 && s0.selectedOptions[0]; return op && op.value ? String(op.dataset.lb || '').split(' — ').pop().trim() : ''; };
    o.docs = Array.from(box.querySelectorAll('form.trd')).map(f => { const b = f.querySelector('.dc-f'), L = f.querySelectorAll('.up-field .a-link'), code = ((f.querySelector('.a-dNo') || {}).value || '').trim();
      let full = code; try{ if(b && b.__parts) full = window.dcFull('design', Object.assign({}, b.__parts), code); }catch(e){}
      const lv = f.querySelector('select[data-dcp="LVL"]'), lop = lv && lv.selectedOptions[0];
      return {ti: f.querySelector('.a-dTitle').value.trim(), disc: lb(f, 'DSC'), dtype: lb(f, 'TYP'), zone: lb(f, 'Z'), lvl: lb(f, 'LVL'), floor: lop && lop.value ? (lop.dataset.fk || '') : '', rev: toEn((f.querySelector('.a-dRev') || {}).value || '').trim() || '0', code, full, files: (L[0] || {}).value || '', src: (L[1] || {}).value || '', did: (f.querySelector('.a-did') || {}).value || ''}; });
    o.docs.forEach(d => { if(!d.did) delete d.did; });
    o.no = trNo(); return o; }
  async function trSubmit(box, btn){
    trSeq(box); const o = trRead(box), F = box.querySelectorAll('form.trd');
    const opn = f => { F.forEach(x => x.classList.toggle('op', x === f)); return f; };
    for(let i = 0; i < o.docs.length; i++){ const d = o.docs[i], f = F[i]; if(!d.ti || !d.disc || !d.dtype || !d.files && !d.src) opn(f);
      if(!d.ti){ try{ needField(f.querySelector('.a-dTitle'), 'عنوان مدرک ' + toFa(i + 1) + ' را بنویسید'); }catch(er){} return; }
      if(!d.disc){ try{ needField(f.querySelector('select[data-dcp="DSC"]'), 'رشتهٔ مدرک ' + toFa(i + 1) + ' را انتخاب کنید'); }catch(er){} return; }
      if(!d.dtype){ try{ needField(f.querySelector('select[data-dcp="TYP"]'), 'نوع سند مدرک ' + toFa(i + 1) + ' را انتخاب کنید'); }catch(er){} return; }
      if(!d.files && !d.src){ showDialog('warn', 'فایل مدرک ' + toFa(i + 1), 'فایل اصلی (PDF) یا فایل منبع «' + d.ti + '» را پیوست کنید.'); return; } }
    const cs = o.docs.map(d => d.code).filter(Boolean), dup = cs.find((c, i) => cs.indexOf(c) !== i); if(dup){ showDialog('warn', 'کد تکراری', 'دو مدرک کد یکسان ' + dup + ' دارند؛ شمارهٔ یکی را عوض کنید.'); return; }
    try{ const ex = new Set((adminAll || []).filter(x => x && x.kind === 'design').map(x => String(pick(x.row, AD.dNo) || '').trim()).filter(Boolean)); const hit = o.docs.find(d => d.code && ex.has(d.code) && !/^0$/.test(d.rev) === false);
      if(hit && !(await askConfirm('این کد قبلاً ثبت شده', 'مدرک ' + hit.code + ' در اسناد طراحی هست. اگر ویرایش تازهٔ همان مدرک است، شمارهٔ ویرایش را بالا ببرید. با همین مشخصات ثبت شود؟', 'ثبت شود'))) return; }catch(er){}
    if(box.querySelector('.up-it.busy')){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود فایل‌ها صبر کنید.'); return; }
    const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5);
    if(o.to && nameKey(o.to) === nameKey(me)) o.to = '';
    const n = Object.assign({id: 'ib' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: 'design', st: 'q', by: me, at: now, log: [{by: me, at: now, note: 'ترنسمیتال ' + o.no + ' صادر شد'}]}, o, {party: o.party || ibMyParty()}, MDK.sig ? {sig: Object.assign({d: todayShamsi()}, MDK.sig)} : {}); if(!mdkPeople(n).length) delete n.cc;
    /* گیرندهٔ خودکار از تأییدکنندهٔ رشتهٔ مدرک اول (مگر کاربر خودش گیرنده را عوض کرده باشد) */
    try{ const R0 = ibRoute('design'), auto = !n.to || (R0 && nameKey(n.to) === nameKey(R0.to)); const dd = box.querySelector('form.trd select[data-dcp="DSC"]'), pos = dd && dd.value ? (window.drvCfg().rvw || {})[dd.value] : '';
      if(auto && pos){ const hit = (peopleRows || []).find(p => p && p.name && !p.pending && nameKey(p.name) !== nameKey(me) && String(roleOf(p.name) || '') === pos); if(hit){ n.to = hit.name; n.rv = hit.name; } } }catch(er){}
    const PF = ib.trPrefill; if(PF && PF.prev){ n.prev = PF.prev; n.log[0].note += '، اصلاحیهٔ ' + (PF.prevNo || ''); }
    if(!n.to) delete n.to; if(!n.ti) n.ti = n.docs.length === 1 ? n.docs[0].ti : 'ارسال ' + toFa(n.docs.length) + ' مدرک، ' + (n.docs[0].disc || '');
    n.files = n.docs.map(d => [d.files, d.src].filter(Boolean).join('\n')).filter(Boolean).join('\n');
    btn.disabled = true; const t0 = btn.innerHTML, S = mdkSend(); btn.querySelector('span').textContent = 'در حال ارسال…';
    try{ await ibSave(n); ib.trPrefill = null;
      if(PF && PF.cd){ try{ await window.cdSent(n); }catch(er){ console.error(er); } }
      if(n.prev){ const o0 = ib.list.find(x => x.id === n.prev); if(o0){ await ibSave(Object.assign({}, o0, {next: n.id, log: (o0.log || []).concat([{by: me, at: now, note: 'اصلاحیه ارسال شد: ' + o.no}]).slice(-80)})).catch(() => {}); } }
      const T = (n.prev ? 'اصلاحیهٔ ترنسمیتال ' + (PF.prevNo || '') : 'ترنسمیتال ' + o.no), msg = toFa(n.docs.length) + ' مدرک از ' + n.party + ' برای بررسی رسید.';
      if(n.to) ibNotify(n.to, T, msg, n.id); else ibReviewers().forEach(rv => ibNotify(rv, T, msg, n.id)); ibCcTell(n, T, msg);
      ntCc('notif.tr', 'رونوشت: ' + T, toFa(n.docs.length) + ' مدرک از ' + n.party + ' صادر شد.', (n.to ? [n.to] : ibReviewers()).concat(mdkPeople(n)));
      mdkDone(n, S); if(PF && PF.cd) chtShut(); /* از فضای تیم آمده؛ برمی‌گردد همان‌جا */ shrToast('ترنسمیتال ' + o.no + ' صادر شد'); }
    catch(err){ showDialog('err', 'ارسال نشد', friendlyErr(err)); btn.disabled = false; btn.innerHTML = t0; }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-trsend]'); if(!b) return; const box = b.closest('.trx'); if(box) trSubmit(box, b); });
  window.trSeq = trSeq;
  const trNextCode = (code, rev) => { try{ const P = window.dcParseCode(code); return P ? window.dcBuild('design', Object.assign({}, P, {REV: rev})) : code; }catch(e){ return code; } };
  /* اصلاحیه: مدارک برگشتی با ویرایش بعدی در فرم تازه */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-trresub]'); if(!b) return; const o = ib.list.find(x => x.id === b.dataset.trresub); if(!o) return;
    const L = (o.st === 'no' ? o.docs : o.docs.filter(d => d.rv === 'C' || d.rv === 'D')).map(d => Object.assign({}, d, {rev: String((parseInt(toEn(String(d.rev || '0')), 10) || 0) + 1), code: trNextCode(d.code, String((parseInt(toEn(String(d.rev || '0')), 10) || 0) + 1)), files: '', src: '', rv: '', cm: '', pn: undefined, aid: undefined}));
    mdkOpenNew('design', {prev: o.id, prevNo: o.no || '', ti: 'اصلاحیهٔ ' + (o.no || '') + (o.ti ? '، ' + o.ti : ''), to: o.to || (o.rv && nameKey(o.rv) !== nameKey(activeUserName()) ? o.rv : undefined), cc: o.cc, poi: o.poi, party: o.party, docs: L}); });
  document.addEventListener('input', e => { const t = e.target; if(!t.closest) return; const box = t.closest('.trx'); if(!box) return; if(e.isTrusted && t.matches('[data-dcp="SH"], [data-dcp="L"]')) delete t.dataset.auto;
    if(t.matches('[data-ibk="party"]')) box.querySelectorAll('form.trd .a-dParty').forEach(h => { h.value = t.value; h.dispatchEvent(new Event('input', {bubbles: true})); });
    trSeqLater(box); });
  document.addEventListener('change', e => { const t = e.target; if(t.closest && t.closest('.trx')) trSeqLater(t.closest('.trx')); });
  document.addEventListener('click', e => { const t = e.target; if(!t.closest) return; const box = t.closest('.trx'); if(!box) return;
    const pb = t.closest('[data-trpoi]'); if(pb){ const v = pb.dataset.trpoi; box.querySelectorAll('[data-trpoi]').forEach(b => { const on = b === pb; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); box.querySelector('[data-ibk="poi"]').value = v;
      box.querySelectorAll('form.trd .a-dStatus').forEach(h => { h.value = TR_POI[v] || ''; h.dispatchEvent(new Event('input', {bubbles: true})); }); trSeqLater(box); return; }
    if(t.closest('[data-tradd]')){ const F = box.querySelectorAll('form.trd'), last = F[F.length - 1], wrap = box.querySelector('.trx-docs');
      wrap.insertAdjacentHTML('beforeend', 'cdpj' in box.dataset ? cdDocHtml(F.length, box.dataset.cdpj) : trDocHtml(F.length, (box.querySelector('[data-ibk="party"]') || {}).value || '', (box.querySelector('[data-ibk="poi"]') || {}).value || ''));
      const nw = wrap.lastElementChild; wrap.querySelectorAll('form.trd').forEach(f => f.classList.toggle('op', f === nw)); if(last){ last.querySelectorAll('.dc-f select[data-dcman="1"], .dc-f select[data-dcp="SH"]').forEach(s0 => { const s1 = nw.querySelector('select[data-dcp="' + s0.dataset.dcp + '"]'); if(s1 && s0.value){ if(!Array.from(s1.options).some(o => o.value === s0.value)) s1.insertAdjacentHTML('beforeend', '<option value="' + esc(s0.value) + '">' + esc(s0.value) + '</option>'); s1.value = s0.value; s1.dataset.cur = s0.value; s1.dataset.dcman = '1'; } }); const r0 = last.querySelector('.a-dRev'), r1 = nw.querySelector('.a-dRev'); if(r0 && r1) r1.value = r0.value; }
      setTimeout(() => { trSeq(box); const i = nw.querySelector('.a-dTitle'); if(i) i.focus(); }, 120); return; }
    const x = t.closest('[data-trdx]'); if(x){ const F = box.querySelectorAll('form.trd'); if(F.length < 2){ showDialog('warn', 'دست‌کم یک مدرک', 'ترنسمیتال بدون مدرک فرستاده نمی‌شود.'); return; }
      x.closest('form.trd').remove(); box.querySelectorAll('form.trd').forEach((f, i) => { f.dataset.trd = i; f.querySelector('.trd-n').textContent = toFa(i + 1); }); trSeqLater(box); } });
