  /* ====== ترانسمیتال: یک فرم برای همهٔ نقشه‌ها و مدارک — چند مدرک در یک ارسال، هر مدرک با کد ISO خودکار
     (همان موتور کدینگ dcDesignFieldHtml/dcSync؛ هر ردیف یک form تا کد و نام فایل‌ها از همان ردیف ساخته شود)،
     فایل اصلی (PDF) و فایل منبع (DWG/RVT/IFC…) جدا، و ثبت یکجا در اسناد طراحی ====== */
  const IB_KC = ['letter', 'statement', 'contract', 'design'];
  /* نام بین‌المللی هدف ارسال و وضعیت‌ها همه‌جا کنار نام فارسی */
  window.POI_EN = {'برای بررسی و اظهارنظر': 'For Review & Comment', 'برای تأیید': 'For Approval', 'برای اطلاع': 'For Information', 'برای اجرا (IFC)': 'Issued for Construction', 'چون‌ساخت (As-built)': 'As-built Record'};
  window.poiFull = x => { x = String(x || ''); const e = window.POI_EN[x]; return e && x.indexOf(e) === -1 ? x.replace(/\s*\(.*\)$/, '') + ' (' + e + ')' : x; };
  const TR_POI = {'برای بررسی و اظهارنظر': 'در حال بررسی', 'برای تأیید': 'نزد مشاور/کارفرما', 'برای اطلاع': 'در حال بررسی', 'برای اجرا (IFC)': 'برای اجرا', 'چون‌ساخت (As-built)': 'چون‌ساخت (ازبیلت)'};
  const trNo = () => { try{ return window.dcBuild ? window.dcBuild('trn', {NO: String(trNoN())}) : ''; }catch(e){ return ''; } };
  const POI_EN = {'برای بررسی و اظهارنظر': 'For Review & Comment', 'برای تأیید': 'For Approval', 'برای اطلاع': 'For Information', 'برای اجرا (IFC)': 'Issued for Construction', 'چون‌ساخت (As-built)': 'As-built Record'};
  const enL = (fa, en) => esc(fa) + (en ? '<em class="en" dir="ltr">' + esc(en) + '</em>' : '');
  function trCodeHtml(d){ return window.dcDesignFieldHtml ? window.dcDesignFieldHtml(d && d.code ? {'شماره مدرک': d.code} : {}, {own: 1, rev: d && d.rev, disc: d && d.disc, dtype: d && d.dtype}) : ''; }
  /* mid: جای فرم کد (فضای تیم برای بایگانی یا پروژهٔ دیگر فرم ساده می‌گذارد) */
  function trDocHtml(i, party, poi, d, mid){ d = d || {};
    return '<form class="trd" data-trd="' + i + '" onsubmit="return false"><div class="trd-h"><span class="trd-n">' + toFa(i + 1) + '</span><label class="trd-ti"><u>' + enL('عنوان مدرک', 'Document Title') + ' <i class="ib-req">*</i></u><input type="text" class="a-dTitle" value="' + esc(d.ti || '') + '" placeholder="مثلاً پلان معماری طبقهٔ سوم" autocomplete="off"></label>'
      + '<button type="button" class="trd-x" data-trdx title="حذف این مدرک" aria-label="حذف">✕</button></div>'
      + '<input type="hidden" class="a-dParty" value="' + esc(party || '') + '"><input type="hidden" class="a-dStatus" value="' + esc(TR_POI[poi] || '') + '">'
      + (mid || trCodeHtml(d))
      + '<div class="trd-f"><div class="ib-up"><u>' + enL('فایل اصلی', 'Issue file · PDF') + '</u>' + attachFieldHtml(d.files || '', 'design') + '</div>'
      + '<div class="ib-up trd-src"><u>' + enL('فایل منبع', 'Native file · DWG / RVT / IFC') + ' <small>اختیاری</small></u>' + attachFieldHtml(d.src || '', 'design') + '</div></div>'
      + (d.did ? '<input type="hidden" class="a-did" value="' + esc(d.did) + '">' : '') + '</form>';
  }
  /* شمارهٔ ترانسمیتال: بیشترین شمارهٔ ثبت‌شده در یادداشت اسناد طراحی + ۱، با الگوی trn کدینگ مرکزی */
  const trNoN = () => { let mx = 0; try{ (adminAll || []).filter(x => x && x.kind === 'design').forEach(x => { const m = /ترانسمیتال\s+(\S+)/.exec(String(pick(x.row, AD.dNote) || '')); if(m){ const n = parseInt(String(m[1]).replace(/^.*?(\d+)\D*$/, '$1'), 10); if(n > mx) mx = n; } }); }catch(e){} return mx + 1; };
  function trHtml(){
    const party = ibMyParty(), R = ibRoute('design'), PF = ib.trPrefill || null;
    const poi = IB_POI[0];
    return '<div class="trx">' + (PF && PF.cd ? '<div class="trx-pf tm"><b>ارسال مدارک تأییدشدهٔ تیم «' + esc(party) + '»</b><small>مدارک، کد و فایل‌ها از «فضای تیم» آمده‌اند. هدف ارسال و گیرنده را بررسی کنید و «ارسال ترانسمیتال» را بزنید؛ وضعیت بررسی پروژه همان‌جا کنار هر سند دیده می‌شود.</small></div>' : '') + (PF && !PF.cd ? '<div class="trx-pf"><b>اصلاحیهٔ ترانسمیتال <span dir="ltr">' + esc(PF.prevNo || '') + '</span></b><small>مدارکی که «نیاز به اصلاح» یا «رد» شده‌اند با ویرایش بعدی آمده‌اند؛ فایل‌های اصلاح‌شده را پیوست کنید. ارسال قبلی و نظرهایش در تاریخچه می‌ماند.</small></div>' : '') + '<div class="trx-top"><span class="ibx-tr"><u>شمارهٔ ترانسمیتال</u><b dir="ltr">' + esc(trNo() || 'TR') + '</b></span>'
      + '<p>هر مدرک کد خودش را دارد؛ بخش‌های کد به ترتیب کدینگ مرکزی پروژه‌اند و نام فایل‌ها همان کد می‌شود. پس از ارسال، ترانسمیتال در صف بررسی تیم اصلی می‌نشیند و پس از بررسی و تأیید، هر مدرک با نتیجه و نظر بررسی در «اسناد طراحی» ثبت می‌شود.</p></div>'
      + '<div class="ibx-card trx-m"><div class="ib-form">'
      +   '<label class="te-f wide"><u>' + enL('موضوع ترانسمیتال', 'Transmittal Subject') + '</u><input type="text" data-ibk="ti" value="' + esc(PF ? PF.ti : '') + '" placeholder="مثلاً ارسال نقشه‌های معماری فاز ۲ — ویرایش ۱" autocomplete="off"></label>'
      +   '<label class="te-f"><u>' + enL('از طرف', 'From / Originator') + '</u><input type="text" data-ibk="party" value="' + esc(party) + '" data-list="contractPartyList" autocomplete="off"></label>'
      +   '<label class="te-f"><u>' + enL('گیرنده', 'To') + (R ? ' <small>' + esc(R.pos) + '</small>' : '') + '</u><input type="text" data-ibk="to" data-list="engineerList" value="' + esc(R ? R.to : '') + '" placeholder="خالی = صف بررسی دفتر فنی" autocomplete="off"></label>'
      +   '<label class="te-f"><u>' + enL('مهلت پاسخ', 'Response Due') + '</u><input type="text" class="date-in" data-ibk="due" autocomplete="off"></label>'
      +   '<input type="hidden" data-ibk="d" value="' + esc(todayShamsi()) + '"><input type="hidden" data-ibk="poi" value="' + esc(poi) + '">'
      + '</div><div class="trx-poi" role="radiogroup" aria-label="هدف ارسال"><u>' + enL('هدف ارسال', 'Purpose of Issue') + '</u>' + IB_POI.map(x => '<button type="button" role="radio" aria-checked="' + (x === poi) + '" class="' + (x === poi ? 'on' : '') + '" data-trpoi="' + esc(x) + '"><b>' + esc(x.replace(/\s*\(.*\)$/, '')) + '</b><em dir="ltr">' + esc(POI_EN[x] || '') + '</em></button>').join('') + '</div></div>'
      + '<div class="trx-docs"><div class="trx-dh"><b>' + enL('فهرست مدارک', 'Document Register') + '</b><small class="trx-cnt"></small><button type="button" class="ib-sv" data-tradd>+ مدرک دیگر</button></div>' + (PF && PF.docs.length ? PF.docs.map((d, i) => trDocHtml(i, party, poi, d)).join('') : trDocHtml(0, party, poi)) + '</div>'
      + '<div class="ibx-card"><div class="ib-form"><label class="te-f wide"><u>توضیحات (اختیاری)</u><textarea data-ibk="desc" rows="2"></textarea></label></div></div>'
      + '<div class="trx-bar"><div class="trx-sum"><b class="trx-sn">۱ مدرک · ۰ فایل</b><small>ثبت با وضعیت <i class="trx-st">' + esc(TR_POI[poi] || '') + '</i> در اسناد طراحی و اعلان به بررسی‌کنندگان</small></div>'
      + '<button type="button" class="trx-go" data-trsend="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></svg><span>ارسال ترانسمیتال</span><em dir="ltr">Issue Transmittal</em></button></div></div>';
  }
  /* ارسال نقشه همیشه در همان مکاتبات (یک جا) */
  window.trOpen = function(){ try{ ib.kind = 'design'; window.umOpenIb('new', ''); setTimeout(() => { const b = document.querySelector('#ibArea .trx'); if(b) trSeq(b); }, 250); }catch(e){} };
  window.trOpenPage = function(){ try{ window.fxPageWatch && window.fxPageWatch('tr'); }catch(e){} const m = fxModal('trM', 'ارسال مدارک و نقشه‌ها', 'ترانسمیتال طراحی — جدا از مکاتبات، با کدینگ مرکزی پروژه', trHtml(), true); m.classList.add('tr-page'); setTimeout(() => trSeq(m.querySelector('.trx')), 200); return m; };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-tropen]')){ e.preventDefault(); try{ if(typeof um !== 'undefined' && um.mode === 'ib') umIbExit(); }catch(er){} try{ const cm = document.getElementById('chatModal'); if(cm && !cm.hidden && cm.querySelector('[data-tropen]')){  } }catch(er){} window.trOpen(); } });
  /* ردیف‌های هم‌پیشوند در یک ترانسمیتال شمارهٔ تکراری نگیرند: شمارهٔ خودکار پشت سر هم */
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
    let nf = 0; box.querySelectorAll('form.trd').forEach(f => { const c = (f.querySelector('.a-dNo') || {}).value || ''; const h = f.querySelector('.trd-code'); if(h) h.textContent = c || '—'; f.querySelectorAll('.up-field .a-link').forEach(l => { nf += String(l.value || '').split('\n').filter(Boolean).length; }); });
    const ct = box.querySelector('.trx-cnt'); const sm = toFa(box.querySelectorAll('form.trd').length) + ' مدرک · ' + toFa(nf) + ' فایل'; if(ct) ct.textContent = sm; const sn = box.querySelector('.trx-sn'); if(sn) sn.textContent = sm; }
  const trSeqLater = box => { clearTimeout(trSeqLater.t); trSeqLater.t = setTimeout(() => trSeq(box), 140); };
  function trRead(box){
    const o = {}; box.querySelectorAll('[data-ibk]').forEach(x => { let v = x.value.trim(); if(x.dataset.ibk === 'due' || x.dataset.ibk === 'd') v = v ? (normDate(v) || toEn(v)) : ''; o[x.dataset.ibk] = v; });
    const lb = (f, k) => { const s0 = f.querySelector('select[data-dcp="' + k + '"]'); const op = s0 && s0.selectedOptions[0]; return op && op.value ? String(op.dataset.lb || '').split(' — ').pop().trim() : ''; };
    o.docs = Array.from(box.querySelectorAll('form.trd')).map(f => { const b = f.querySelector('.dc-f'), L = f.querySelectorAll('.up-field .a-link'), code = ((f.querySelector('.a-dNo') || {}).value || '').trim();
      let full = code; try{ if(b && b.__parts) full = window.dcFull('design', Object.assign({}, b.__parts), code); }catch(e){}
      const lv = f.querySelector('select[data-dcp="LVL"]'), lop = lv && lv.selectedOptions[0];
      return {ti: f.querySelector('.a-dTitle').value.trim(), disc: lb(f, 'DSC'), dtype: lb(f, 'TYP'), zone: lb(f, 'Z'), lvl: lb(f, 'LVL'), floor: lop && lop.value ? (lop.dataset.fk || '') : '', rev: toEn((f.querySelector('.a-dRev') || {}).value || '').trim() || '0', code, full, files: (L[0] || {}).value || '', src: (L[1] || {}).value || '', did: (f.querySelector('.a-did') || {}).value || ''}; });
    o.docs.forEach(d => { if(!d.did) delete d.did; });
    o.no = trNo(); return o; }
  async function trSubmit(box, btn){
    trSeq(box); const o = trRead(box), F = box.querySelectorAll('form.trd');
    for(let i = 0; i < o.docs.length; i++){ const d = o.docs[i], f = F[i];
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
    const n = Object.assign({id: 'ib' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: 'design', st: 'q', by: me, at: now, log: [{by: me, at: now, note: 'ترانسمیتال ' + o.no + ' ارسال شد'}]}, o, {party: o.party || ibMyParty()});
    /* گیرندهٔ خودکار از تأییدکنندهٔ رشتهٔ مدرک اول (مگر کاربر خودش گیرنده را عوض کرده باشد) */
    try{ const R0 = ibRoute('design'), auto = !n.to || (R0 && nameKey(n.to) === nameKey(R0.to)); const dd = box.querySelector('form.trd select[data-dcp="DSC"]'), pos = dd && dd.value ? (window.drvCfg().rvw || {})[dd.value] : '';
      if(auto && pos){ const hit = (peopleRows || []).find(p => p && p.name && !p.pending && nameKey(p.name) !== nameKey(me) && String(roleOf(p.name) || '') === pos); if(hit){ n.to = hit.name; n.rv = hit.name; } } }catch(er){}
    const PF = ib.trPrefill; if(PF && PF.prev){ n.prev = PF.prev; n.log[0].note += ' — اصلاحیهٔ ' + (PF.prevNo || ''); }
    if(!n.to) delete n.to; if(!n.ti) n.ti = n.docs.length === 1 ? n.docs[0].ti : 'ارسال ' + toFa(n.docs.length) + ' مدرک — ' + (n.docs[0].disc || '');
    n.files = n.docs.map(d => [d.files, d.src].filter(Boolean).join('\n')).filter(Boolean).join('\n');
    btn.disabled = true; const t0 = btn.innerHTML; btn.querySelector('span').textContent = 'در حال ارسال…';
    try{ await ibSave(n); ib.trPrefill = null;
      if(PF && PF.cd){ try{ await window.cdSent(n); }catch(er){ console.error(er); } }
      if(n.prev){ const o0 = ib.list.find(x => x.id === n.prev); if(o0){ await ibSave(Object.assign({}, o0, {next: n.id, log: (o0.log || []).concat([{by: me, at: now, note: 'اصلاحیه ارسال شد: ' + o.no}]).slice(-80)})).catch(() => {}); } }
      if(n.to) ibNotify(n.to, 'ترانسمیتال ' + o.no, toFa(n.docs.length) + ' مدرک طراحی از ' + n.party + ' برای بررسی و تأیید رسید.', n.id);
      else ibReviewers().forEach(rv => ibNotify(rv, 'ترانسمیتال ' + o.no, toFa(n.docs.length) + ' مدرک طراحی از ' + n.party + ' برای بررسی و تأیید رسید.', n.id));
      ntCc('notif.tr', 'رونوشت ترانسمیتال ' + o.no, toFa(n.docs.length) + ' مدرک طراحی از ' + n.party + ' ارسال شد.', n.to ? [n.to] : ibReviewers());
      if(box.closest('#ibArea')){ ib.tab = 'mine'; ib.open = n.id; ibRender(); } else { const m = box.closest('.modal-bg, .fx-bg'); if(m) m.remove(); }
      showDialog('ok', 'ترانسمیتال ' + o.no + ' ارسال شد', toFa(n.docs.length) + ' مدرک برای ' + (n.to || 'صف بررسی دفتر فنی') + ' فرستاده شد. پس از تأیید تیم اصلی، هر مدرک با کد خودش در «اسناد طراحی» ثبت می‌شود؛ وضعیت را در «مکاتبات ← ارسالی» می‌بینید.'); }
    catch(err){ showDialog('err', 'ارسال نشد', friendlyErr(err)); btn.disabled = false; btn.innerHTML = t0; }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-trsend]'); if(!b) return; const box = b.closest('.trx'); if(box) trSubmit(box, b); });
  window.trSeq = trSeq;
  /* اصلاحیه در جا: فایل‌های اصلاحی همان‌جا بارگذاری و با ویرایش بعدی برای بررسی دوباره فرستاده می‌شوند؛ چرخه تا تأیید ادامه دارد */
  const trNextCode = (code, rev) => { try{ const P = window.dcParseCode(code); return P ? window.dcBuild('design', Object.assign({}, P, {REV: rev})) : code; }catch(e){ return code; } };
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-trfix]'); if(!b) return; const o = ib.list.find(x => x.id === b.dataset.trfix); if(!o) return;
    const box = b.closest('[data-ibbox]') || document; if(box.querySelector('.up-it.busy')){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود فایل‌ها صبر کنید.'); return; }
    const L = []; o.docs.forEach((d, i) => { const w = box.querySelector('.trr-fix[data-trfi="' + i + '"] .a-link'), f = w ? String(w.value || '').trim() : ''; if(!f) return;
      const rev = String((parseInt(toEn(String(d.rev || '0')), 10) || 0) + 1), code = trNextCode(d.code, rev); L.push(Object.assign({}, d, {rev, code, full: code, files: f, src: '', rv: '', cm: ''})); });
    if(!L.length){ showDialog('warn', 'فایل اصلاحی', 'برای دست‌کم یک مدرک' + (o.st === 'no' ? '' : ' «نیاز به اصلاح» یا «رد»') + ' فایل اصلاحی بارگذاری کنید.'); return; }
    const me = activeUserName(), now = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5), no = trNo();
    const n = {id: 'ib' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: 'design', st: 'q', by: me, at: now, ti: 'اصلاحیهٔ ' + (o.no || '') + (o.ti ? ' — ' + o.ti : ''), party: o.party, poi: o.poi, d: todayShamsi(), due: o.due || '', no, prev: o.id, docs: L,
      files: L.map(d => d.files).join('\n'), log: [{by: me, at: now, note: 'ترانسمیتال ' + no + ' ارسال شد — اصلاحیهٔ ' + (o.no || '')}]}; if(o.to) n.to = o.to; else if(o.rv) n.to = o.rv;
    b.disabled = true; const t0 = b.textContent; b.textContent = 'در حال ارسال…';
    try{ await ibSave(n); await ibSave(Object.assign({}, o, {next: n.id, log: (o.log || []).concat([{by: me, at: now, note: 'اصلاحیه ارسال شد: ' + no}]).slice(-80)}));
      if(n.to && nameKey(n.to) !== nameKey(me)) ibNotify(n.to, 'اصلاحیهٔ ' + (o.no || ''), toFa(L.length) + ' مدرک اصلاح‌شده برای بررسی دوباره رسید.', n.id); else ibReviewers().forEach(r => ibNotify(r, 'اصلاحیهٔ ' + (o.no || ''), toFa(L.length) + ' مدرک اصلاح‌شده برای بررسی دوباره رسید.')); ntCc('notif.tr', 'رونوشت اصلاحیهٔ ' + (o.no || ''), toFa(L.length) + ' مدرک اصلاح‌شده از ' + (o.party || '') + ' ارسال شد.', n.to ? [n.to] : ibReviewers());
      ib.tab = 'mine'; ib.open = n.id; ibRender(); try{ shrToast('اصلاحیه برای بررسی دوباره فرستاده شد'); }catch(er){} }
    catch(err){ showDialog('err', 'ارسال نشد', friendlyErr(err)); b.disabled = false; b.textContent = t0; } });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-trresub]'); if(!b) return; const o = ib.list.find(x => x.id === b.dataset.trresub); if(!o) return;
    const L = (o.st === 'no' ? o.docs : o.docs.filter(d => d.rv === 'C' || d.rv === 'D')).map(d => Object.assign({}, d, {rev: String((parseInt(toEn(String(d.rev || '0')), 10) || 0) + 1), files: '', src: '', rv: '', cm: ''}));
    ib.trPrefill = {prev: o.id, prevNo: o.no || '', ti: 'اصلاحیهٔ ' + (o.no || '') + (o.ti ? ' — ' + o.ti : ''), docs: L}; ib.kind = 'design'; ib.tab = 'new'; ib.open = ''; ibRender(); });
  document.addEventListener('input', e => { const t = e.target; if(!t.closest) return; const box = t.closest('.trx'); if(!box) return; if(e.isTrusted && t.matches('[data-dcp="SH"], [data-dcp="L"]')) delete t.dataset.auto;
    if(t.matches('[data-ibk="party"]')) box.querySelectorAll('form.trd .a-dParty').forEach(h => { h.value = t.value; h.dispatchEvent(new Event('input', {bubbles: true})); });
    trSeqLater(box); });
  document.addEventListener('change', e => { const t = e.target; if(t.closest && t.closest('.trx')) trSeqLater(t.closest('.trx')); });
  document.addEventListener('click', e => { const t = e.target; if(!t.closest) return; const box = t.closest('.trx'); if(!box) return;
    const pb = t.closest('[data-trpoi]'); if(pb){ const v = pb.dataset.trpoi; box.querySelectorAll('[data-trpoi]').forEach(b => { const on = b === pb; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); box.querySelector('[data-ibk="poi"]').value = v;
      box.querySelectorAll('form.trd .a-dStatus').forEach(h => { h.value = TR_POI[v] || ''; h.dispatchEvent(new Event('input', {bubbles: true})); }); const hs = box.querySelector('.trx-st'); if(hs) hs.textContent = TR_POI[v] || ''; trSeqLater(box); return; }
    if(t.closest('[data-tradd]')){ const F = box.querySelectorAll('form.trd'), last = F[F.length - 1], wrap = box.querySelector('.trx-docs');
      wrap.insertAdjacentHTML('beforeend', 'cdpj' in box.dataset ? cdDocHtml(F.length, box.dataset.cdpj) : trDocHtml(F.length, (box.querySelector('[data-ibk="party"]') || {}).value || '', (box.querySelector('[data-ibk="poi"]') || {}).value || ''));
      const nw = wrap.lastElementChild; if(last){ last.querySelectorAll('.dc-f select[data-dcman="1"], .dc-f select[data-dcp="SH"]').forEach(s0 => { const s1 = nw.querySelector('select[data-dcp="' + s0.dataset.dcp + '"]'); if(s1 && s0.value){ if(!Array.from(s1.options).some(o => o.value === s0.value)) s1.insertAdjacentHTML('beforeend', '<option value="' + esc(s0.value) + '">' + esc(s0.value) + '</option>'); s1.value = s0.value; s1.dataset.cur = s0.value; s1.dataset.dcman = '1'; } }); const r0 = last.querySelector('.a-dRev'), r1 = nw.querySelector('.a-dRev'); if(r0 && r1) r1.value = r0.value; }
      setTimeout(() => { trSeq(box); const i = nw.querySelector('.a-dTitle'); if(i) i.focus(); }, 120); return; }
    const x = t.closest('[data-trdx]'); if(x){ const F = box.querySelectorAll('form.trd'); if(F.length < 2){ showDialog('warn', 'دست‌کم یک مدرک', 'ترانسمیتال بدون مدرک فرستاده نمی‌شود.'); return; }
      x.closest('form.trd').remove(); box.querySelectorAll('form.trd').forEach((f, i) => { f.dataset.trd = i; f.querySelector('.trd-n').textContent = toFa(i + 1); }); trSeqLater(box); } });
