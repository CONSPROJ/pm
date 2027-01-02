  /* ====== مدارک و مکاتبات: ارسال تازه ======
     صفحهٔ شروع (رها کردن فایل یا انتخاب نوع)، فرم هر نوع کنار برگهٔ رسمی که با نوشتن زنده پر می‌شود، گیرنده و رونوشت، متن آماده، امضا و پیش‌نویس.
     خواندن فرم با ibRead و trRead و ارسال با [data-ibsend] و [data-trsend] است. */
  const MDK_KD = [['letter', 'نامه', 'سربرگ، شماره و امضا', 'gold', 'envelope-simple'], ['design', 'ترنسمیتال مدارک فنی', 'نقشه، مشخصات، محاسبات', 'teal', 'blueprint'], ['statement', 'صورت وضعیت', 'مبلغ، قرارداد و پیوست', 'green', 'file-text'], ['contract', 'قرارداد', 'مبلغ، شرح و پیوست‌ها', 'clay', 'file-contract'], ['mtg', 'صورت‌جلسه', 'بندها و مسئول هر بند', 'violet', 'users'], ['smt', 'سابمیتال', 'مصالح، کاتالوگ، گواهی', 'blue', 'package']];
  const mdkMe = () => activeUserName() || '', mdkSigKey = () => 'siteLogM.sig.me@' + nameKey(mdkMe());
  const mdkSigGet = () => { try{ return JSON.parse(localStorage.getItem(mdkSigKey()) || 'null'); }catch(e){ return null; } };

  /* ---- شروع ---- */
  function mdkStartHtml(){
    const K = MDK_KD.filter(k => !/^(mtg|smt)$/.test(k[0]) || !window.ibIsExt() && ckT(() => wsOk(wsMod(k[0])), false)), D = mdkDrafts().slice(0, 4), F = ib.list.filter(mdkFixOk).slice(0, 4);
    return '<section class="mdk-t0">' + (mdkOne() ? mdkHd(null, 'ارسال تازه', '') : '') + '<div class="mdk-sc0"><label class="mdk-dz">' + icon('upload-simple') + '<b>' + (hmbMob() ? 'انتخاب فایل' : 'هر فایلی را این‌جا رها کنید') + '</b><small>نوع، کد، عنوان و ویرایش از روی خود فایل خوانده می‌شود</small><input type="file" multiple hidden data-mdkfile="0"></label>'
      + '<div class="mdk-kd">' + K.map(k => '<button type="button" data-mdknew="' + k[0] + '" style="--h:var(--hs-' + k[3] + ');--c:var(--hm-' + k[3] + ')"><span class="mdk-tl">' + icon(k[4]) + '</span><span><b>' + k[1] + '</b><small>' + k[2] + '</small></span></button>').join('') + '</div>'
      + (D.length || F.length ? '<h4>ادامهٔ کار</h4><div class="mdk-rc">' + F.map(o => '<div>' + mdkTile(o.t) + '<span><b>' + esc(toFa(mdkTi(o))) + '</b><small>' + (mdkNo(o) ? mdkLtr(mdkNo(o)) + '، ' : '') + esc(mdkSt(o)[0]) + '</small></span><button type="button" class="bt" data-trresub="' + esc(o.id) + '">بارگذاری اصلاحیه</button></div>').join('')
        + D.map(d => '<div>' + mdkTile(d.t) + '<span><b>' + esc(toFa(mdkDrTi(d))) + '</b><small>پیش‌نویس ' + esc((MDK_T[d.t] || [''])[0]) + '، ' + esc(ibDay(d)) + '</small></span><button type="button" class="bt" data-mdkdr="' + esc(d.id) + '">ادامه</button></div>').join('') + '</div>' : '') + '</div></section>'; }
  const mdkDrTi = d => d.o.ti || (d.o.docs && d.o.docs[0] && d.o.docs[0].ti) || 'بی‌عنوان';

  /* ---- فرم ---- */
  const mdkChipOf = (n, k) => '<span class="mdk-cp" data-n="' + esc(n) + '">' + chtAva(n, 'xs') + '<b>' + esc(cmShortName(n)) + '</b><button type="button" data-mdkrm="' + k + '" aria-label="برداشتن ' + esc(n) + '">' + icon('x') + '</button></span>';
  const mdkToHtml = (k, L, ph) => '<div class="mdk-to' + (L.length ? '' : ' no') + '" data-mdkto="' + k + '"><input type="hidden" data-ibk="' + k + '" value="' + esc(L.join('\n')) + '">' + (L.length ? L.map(n => mdkChipOf(n, k)).join('') : '<em>' + ph + '</em>') + '<button type="button" class="add" data-mdkadd="' + k + '" aria-label="' + (k === 'to' ? 'انتخاب گیرنده' : 'افزودن رونوشت') + '">' + icon(k === 'to' && L.length ? 'arrows-left-right' : 'user-plus') + '<span>' + (k === 'to' ? L.length ? 'تغییر' : 'انتخاب' : 'افزودن') + '</span></button></div>';
  const mdkIn1 = (k, v, ph, x) => '<input type="text" data-ibk="' + k + '" value="' + esc(v || '') + '" placeholder="' + (ph || '') + '" autocomplete="off"' + (x || '') + '>';
  const mdkDueHtml = v => { const D = [['فردا', 1], ['سه روز', 3], ['یک هفته', 7]].map(([t, n]) => [t, faAddDays(todayShamsi(), n)]); return '<div class="mdk-du"><span>مهلت پاسخ</span>' + D.map(([t, d]) => '<button type="button" class="' + (v === d ? 'on' : '') + '" data-mdkdue="' + esc(d) + '">' + t + '</button>').join('') + '<input type="text" class="date-in" data-ibk="due" value="' + esc(toFa(v || '')) + '" placeholder="تاریخ دیگر" aria-label="مهلت پاسخ" autocomplete="off"></div>'; };
  const MDK_TPL = {letter: [['ارسال برای تأیید', 'با سلام\nمدارک پیوست برای بررسی و تأیید ارسال می‌گردد. خواهشمند است نظر خود را تا مهلت تعیین‌شده اعلام فرمایید.'], ['پاسخ و اصلاح', 'با سلام\nعطف به نامهٔ شما، موارد خواسته‌شده اصلاح و مدارک اصلاح‌شده پیوست شد. خواهشمند است بررسی و اعلام نظر فرمایید.'], ['یادآوری', 'با سلام\nپیرو مکاتبهٔ پیشین، تاکنون پاسخی دریافت نشده است. با توجه به تأثیر موضوع بر برنامهٔ زمانی پروژه، خواهشمند است در اسرع وقت اعلام نظر فرمایید.'], ['جهت اطلاع', 'با سلام\nمدارک پیوست جهت اطلاع و بایگانی ارسال می‌گردد.']]};
  const mdkNumOf = t => { const me = nameKey(mdkMe()), L = ib.list.filter(o => o.t === t && nameKey(o.by) === me && o.no); return L.length ? ltNextNo(L[0].no) : ''; };
  const mdkSigHtml = () => { const g = MDK.sig; return '<button type="button" class="mdk-sig' + (g ? ' on' : '') + '" data-mdksig="1" aria-pressed="' + !!g + '">' + icon(g ? 'check-circle' : 'pencil-simple') + '<span>' + (g ? 'با امضای من' : 'افزودن امضا') + '</span></button>'; };
  const mdkFt = (k, t) => '<div class="mdk-ft">' + mdkSigHtml() + '<span class="mdk-sp"></span><button type="button" class="bt p go" data-' + k + '="1">' + icon('paper-plane-tilt') + '<span>' + t + '</span></button></div>';
  function mdkNewHtml(){
    if(!ib.kind) return mdkStartHtml();
    if(!MDK.sig0){ MDK.sig0 = 1; MDK.sig = (MDK.pf && MDK.pf.sig) || mdkSigGet(); }
    const k = ib.kind, PF = MDK.pf || {}, X = MDK_KD.find(x => x[0] === k) || MDK_KD[0], dv = k === 'design';
    return '<div class="mdk-fm">' + (dv ? trHtml() : '<div class="frm ib-new ibm mdk-f1 pg in last one" data-frmt="' + X[1] + '">' + mdkHd({t: k}, X[1], X[2]) + '<div class="mdk-sc0"><div class="frm-g">' + mdkFields(k, PF) + '</div></div>' + mdkFt('ibsend', MDK.sig ? 'امضا و ارسال' : 'ارسال') + '</div>')
      + '<aside class="mdk-f2" aria-label="پیش‌نمایش برگه"><div class="mdk-pp"></div></aside></div>'; }
  function mdkFields(k, o){
    const R = ibRoute(k), to = o.to != null ? o.to : R ? R.to : '', let1 = k === 'letter', m = o.amt && ibMoney(o.amt) ? toFa(ibMoney(o.amt).toLocaleString('en-US')) : '';
    const fl = frmF('پیوست‌ها', attachFieldHtml(o.files || '', 'inbox'), {w: 1, c: 'mdk-at'}), who = frmF('گیرنده', mdkToHtml('to', to ? [to] : [], 'صف بررسی دفتر فنی'), {s: R && to === R.to ? esc(R.pos) : ''}) + frmF('رونوشت', mdkToHtml('cc', mdkPeople(o), 'کسی انتخاب نشده'), {}), fr = frmF('از طرف', mdkIn1('party', o.party || ibMyParty(), 'شرکت یا تیم فرستنده', ' data-list="contractPartyList"'), {w: 1});
    const no = frmF('شماره', mdkIn1('no', noFa(o.no != null ? o.no : mdkNumOf(k)), 'اختیاری', ' dir="ltr"')) + frmF('تاریخ', mdkIn1('d', toFa(o.d || todayShamsi()), '', ' class="date-in"')), ti = ph => frmF(let1 ? 'موضوع' : 'عنوان', mdkIn1('ti', o.ti, ph), {w: 1}), ds = (t, r, ph) => frmF(t, '<textarea data-ibk="desc" rows="' + r + '" placeholder="' + ph + '">' + esc(o.desc || '') + '</textarea>', {w: 1});
    const cd = '<p class="frm-nt frm-wd ibm-code" hidden>کد سند: <code dir="ltr"></code></p>', rf = '<details class="ibm-refs frm-wd"' + ((o.refs || []).length ? ' open' : '') + '><summary>پیوند به اسناد و موارد سامانه</summary>' + umBoxHtml(o.refs || []) + '</details>';
    if(let1) return fl + who + ti('موضوع نامه') + '<div class="mdk-tp frm-wd"><span>متن آماده</span>' + MDK_TPL.letter.map((x, i) => '<button type="button" data-mdktpl="' + i + '">' + x[0] + '</button>').join('') + '</div>' + ds('متن', 7, 'متن نامه') + '<div class="frm-wd">' + mdkDueHtml(o.due) + '</div>' + no + fr + cd + rf;
    const am = frmF('مبلغ (ریال)', '<input type="text" data-ibk="amt" inputmode="decimal" value="' + esc(m) + '" autocomplete="off">', {w: k === 'contract'});
    return (k === 'statement' ? ti('مثلاً صورت وضعیت موقت شمارهٔ ۴') + frmF('قرارداد', mdkIn1('cn', o.cn, 'نام یا شمارهٔ قرارداد', ' data-list="contractSubjectList"')) : ti('عنوان قرارداد')) + am + no + fl + who + fr + ds(k === 'contract' ? 'شرح کار' : 'توضیحات', 4, 'اختیاری') + cd + rf; }

  /* باز کردن فرم با مقدار: پیش‌نویس، پاسخ یا فایل‌های رهاشده */
  function mdkOpenNew(t, o, id){ const k = t === 'file' ? 'letter' : t; mdkKeep(); MDK.op = (MDK.op || 0) + 1; ib.tab = 'new'; ib.open = ''; ib.kind = k; MDK.rv = null; MDK.ed = 0; MDK.did = id || ''; MDK.pf = o || null; MDK.sig0 = 0; MDK.key = '';
    ib.trPrefill = k === 'design' && o ? Object.assign({docs: []}, o) : null; if(!mdkOn()){ window.mdkShow('page'); } else if(!hmbMob() && CHT.m !== 'page') chtSize('page'); else ibRender(); window.chtDocStep(); }
  /* پس از نشستن فرم: برگهٔ زنده، شمارهٔ مدرک‌ها و فایل‌هایی که رها شده بودند */
  function mdkNewOn(){
    const F = mdkBox.querySelector('.mdk-f1'); if(!F){ MDK.sig0 = 0; return; } const L = MDK.files; MDK.files = null;
    if(F.matches('.trx') && !F.querySelector('form.trd.op')){ const f = Array.from(F.querySelectorAll('form.trd')).find(x => !x.querySelector('.a-dTitle').value.trim()); if(f && !L) f.classList.add('op'); }
    MDK.memo = mdkSig(); setTimeout(() => { if(!F.isConnected) return; if(F.matches('.trx')) trSeq(F); mdkLive(); if(L) mdkPut(F, L); }, 220); mdkLive(); }
  const mdkForm = () => ib.tab === 'new' && ib.kind ? mdkBox.querySelector('.mdk-f1') : null;
  function mdkGet(){ const F = mdkForm(); if(!F) return null; const o = ib.kind === 'design' ? trRead(F) : ibRead(F); if(MDK.sig) o.sig = MDK.sig; return o; }
  const mdkSig = () => { const o = mdkGet(); return o ? JSON.stringify([o.ti, o.desc, o.files, o.to, o.cc, o.amt, o.cn, o.due, (o.docs || []).map(d => [d.ti, d.files, d.src])]) : ''; };
  function mdkLive(){ const f2 = mdkBox.querySelector('.mdk-f2 > .mdk-pp'), o = f2 && mdkGet(); if(!o) return; mdkForm().classList.toggle('has', (o.docs || []).some(d => d.files || d.src)); uiPaint(f2, mdkSheet(Object.assign({t: ib.kind, by: mdkMe(), st: 'q', prev: (ib.trPrefill || {}).prev}, o))); fxImgFill(f2); const n = mdkBox.querySelector('[data-mdkdn]'); if(n && o.docs) n.textContent = toFa(o.docs.length); }
  const mdkLater = () => { clearTimeout(MDK.lt); MDK.lt = setTimeout(mdkLive, 220); };
  /* نوشتهٔ نیمه‌کاره با بسته شدن فرم پیش‌نویس می‌شود (فقط اگر چیزی عوض شده باشد) */
  function mdkKeep(){
    const F = mdkForm(); if(!F || MDK.sent) return; const o = mdkGet(), s = mdkSig(); if(!o || s === MDK.memo) return; const has = o.ti || o.desc || o.files || (o.docs || []).some(d => d.ti || d.files || d.src) || o.amt; if(!has) return;
    const PF = ib.trPrefill || {}; ['cd', 'prev', 'prevNo'].forEach(k => { if(PF[k]) o[k] = PF[k]; }); if(o.docs) delete o.no; if(!MDK.did) MDK.did = 'dr' + Date.now().toString(36); mdkDrPut(MDK.did, {t: ib.kind, o}); MDK.memo = s; }
  window.addEventListener('pagehide', () => { try{ if(CHT.box) mdkKeep(); }catch(e){} });
  /* تا جواب سرور نیامده نوشته پیش‌نویس می‌ماند؛ ارسال که نشست پیش‌نویس می‌رود و خود مورد باز می‌شود، مگر کاربر در این فاصله جای دیگری رفته یا فرم تازه‌ای باز کرده باشد */
  const mdkSend = () => { mdkKeep(); return {op: MDK.op, did: MDK.did}; };
  function mdkDone(n, S){ if(S.did) mdkDrPut(S.did, null); if(S.op !== MDK.op || !mdkForm()){ ibRender(); return; } MDK.did = ''; MDK.pf = null; MDK.memo = ''; ib.trPrefill = null; ib.preRefs = null; ib.kind = ''; ib.tab = 'mine'; ib.open = n.id; MDK.key = ''; ibRender(); window.chtDocStep(); }

  /* ---- فایل‌ها: نوع ارسال و مدرک هر فایل از روی نامش ---- */
  const mdkIsCode = c => { try{ return !!window.dcParseCode(c); }catch(e){ return false; } };
  function mdkDrop(files){ const L = Array.from(files || []); if(!L.length) return; const K = L.map(f => ltFileKind(f.name, mdkIsCode)), k = K.includes('design') ? 'design' : K.includes('statement') ? 'statement' : K.includes('contract') ? 'contract' : 'letter'; MDK.files = L;
    mdkOpenNew(k, k === 'design' ? null : {ti: k === 'letter' ? '' : ltNameParts(L[0].name.replace(/\.[^.]+$/, ''), mdkIsCode).ti}); }
  async function mdkPut(F, files){
    if(!F.matches('.trx')){ await handleUpload(F.querySelector('.up-field .up-box'), files); mdkLive(); return; }
    const L = Array.from(files), party = (F.querySelector('[data-ibk="party"]') || {}).value || '', poi = (F.querySelector('[data-ibk="poi"]') || {}).value || '', wrap = F.querySelector('.trx-docs'), J = [], A = f => f.querySelectorAll('.up-field');
    const ds = (adminAll || []).filter(x => x && x.kind === 'design');
    ltPair(L.map(f => f.name)).forEach(g => { const P = ltNameParts(g.base, mdkIsCode), R = Array.from(wrap.querySelectorAll('form.trd')), ti = f => f.querySelector('.a-dTitle').value.trim(), code = f => ((f.querySelector('.a-dNo') || {}).value || '').trim(), emp = f => !ti(f) && !A(f)[0].querySelector('.a-link').value && !A(f)[1].querySelector('.a-link').value;
      let f = R.find(x => P.code && code(x) === P.code && !x.__new) || R.find(x => P.ti && ti(x) && normName(ti(x)) === normName(P.ti)); const old = P.code && ds.filter(x => String(pick(x.row, AD.dNo) || '').trim() === P.code).pop();
      if(!f){ const d = {ti: P.ti || (old ? String(pick(old.row, AD.dTitle) || '') : ''), code: P.code, rev: P.rev || (old ? String((parseInt(toEn(String(pick(old.row, AD.dRev) || '0')), 10) || 0) + 1) : '')}, e0 = R.length === 1 && emp(R[0]) ? R[0] : null; if(!d.rev) d.rev = '0'; if(!d.ti) d.ti = g.base;
        const t = document.createElement('div'); t.innerHTML = trDocHtml(R.length, party, poi, d); f = t.firstElementChild; f.__new = 1; if(e0) e0.replaceWith(f); else wrap.append(f); }
      J.push([f, g]); });
    await new Promise(r => setTimeout(r, 160)); trSeq(F); mdkLive();
    await Promise.all(J.map(async ([f, g]) => { if(g.main.length) await handleUpload(A(f)[0].querySelector('.up-box'), g.main.map(i => L[i])); if(g.src.length) await handleUpload(A(f)[1].querySelector('.up-box'), g.src.map(i => L[i])); f.__new = 0; })); if(F.isConnected){ trSeq(F); mdkLive(); } }

  /* ---- کلیک و نوشتن در فرم ---- */
  const mdkToSet = (box, L) => { const k = box.dataset.mdkto, t = document.createElement('div'); t.innerHTML = mdkToHtml(k, L, k === 'to' ? 'صف بررسی دفتر فنی' : 'کسی انتخاب نشده'); box.replaceWith(t.firstElementChild); mdkLater(); };
  const mdkToGet = box => box.querySelector('input').value.split('\n').filter(Boolean);
  chtBox.addEventListener('click', async e => {
    const q = s => e.target.closest(s); let b; if(!mdkOn()) return; const F = mdkForm() || mdkBox.querySelector('.ibe');
    if((b = q('[data-mdknew]'))){ const k = b.dataset.mdknew; if(k === 'mtg' || k === 'smt'){ chtAway(); wsSet(k); setTimeout(() => { const a = document.querySelector('.hub [data-ws-add="' + k + '"], .phh [data-ws-add="' + k + '"]'); if(a) a.click(); }, 500); return; } mdkOpenNew(k, null); return; }
    if((b = q('[data-mdkto]')) && !q('[data-mdkrm], [data-person]')){ const k = b.dataset.mdkto, now = () => mdkBox.querySelector('[data-mdkto="' + k + '"]'), L = mdkToGet(b);   /* هر جای کادر زده شود فهرست افراد باز می‌شود؛ رونوشت چند نفر با هم */
      chtPick(k === 'to' ? {t: 'گیرنده', go: n => { const x = now(); if(n && x) mdkToSet(x, [n]); }} : {t: 'رونوشت به', sel: L, go: L2 => { const x = now(); if(x) mdkToSet(x, L2); }}); return; }
    if((b = q('[data-mdkrm]'))){ const box = b.closest('.mdk-to'), n = b.closest('.mdk-cp').dataset.n; mdkToSet(box, mdkToGet(box).filter(x => x !== n)); return; }
    if((b = q('[data-mdkdue]'))){ const w = b.closest('.mdk-du'), on = b.classList.contains('on'), i = w.querySelector('input'); w.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b && !on)); i.value = on ? '' : toFa(b.dataset.mdkdue); mdkLater(); return; }
    if((b = q('[data-mdktpl]'))){ const t = F.querySelector('[data-ibk="desc"]'), v = MDK_TPL.letter[+b.dataset.mdktpl][1]; if(t.value.trim() && !MDK_TPL.letter.some(x => x[1] === t.value.trim()) && !await askConfirm('متن عوض شود؟', 'متنی که نوشته‌اید با متن آماده جایگزین می‌شود.', 'جایگزین شود')) return; t.value = v; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); mdkLater(); t.focus(); return; }
    if((b = q('[data-mdksig]'))){ if(MDK.sig) MDK.sig = null; else { const g = mdkSigGet() || await window.sigPadAsk({title: 'امضای من', sub: 'یک بار امضا کنید؛ روی همین دستگاه می‌ماند', name: mdkMe()}); if(!g) return; MDK.sig = {link: g.link, name: g.name}; try{ localStorage.setItem(mdkSigKey(), JSON.stringify(MDK.sig)); }catch(er){} }
      const f = mdkBox.querySelector('.mdk-sig'); if(f) f.outerHTML = mdkSigHtml(); const s = mdkBox.querySelector('[data-ibsend] span'); if(s) s.textContent = MDK.sig ? 'امضا و ارسال' : 'ارسال'; mdkLive(); return; }
    if((b = q('.mdk .trd-h')) && !q('button')){ const d = b.closest('form.trd'), on = !d.classList.contains('op'); d.parentNode.querySelectorAll('form.trd').forEach(x => x.classList.toggle('op', x === d && on)); return; }
  });
  mdkBox.addEventListener('change', e => { const t = e.target; if(!t.matches('[data-mdkfile]')) return; const L = Array.from(t.files || []); t.value = ''; if(!L.length) return; const F = mdkForm(); if(F) mdkPut(F, L); else mdkDrop(L); });
  ['input', 'change'].forEach(ev => mdkBox.addEventListener(ev, e => { if(!mdkForm()) return; if(e.target.matches('[data-ibk="due"]')) e.target.closest('.mdk-du').querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.mdkdue === (normDate(e.target.value) || ''))); mdkLater(); }));
  /* کشیدن فایل روی پنجره */
  const mdkOv = on => mdkBox.classList.toggle('ov', on);
  ['dragenter', 'dragover'].forEach(ev => mdkBox.addEventListener(ev, e => { if(!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files') || MDK.rv) return; if(e.target.closest('.up-field') && !mdkBox.querySelector('.trx')) return; e.preventDefault(); mdkOv(true); }));
  mdkBox.addEventListener('dragleave', e => { if(!e.relatedTarget || !mdkBox.contains(e.relatedTarget)) mdkOv(false); });
  mdkBox.addEventListener('drop', e => { if(!mdkBox.classList.contains('ov')) return; e.preventDefault(); e.stopPropagation(); mdkOv(false); const L = Array.from(e.dataTransfer.files || []), F = mdkForm(); if(!L.length) return; if(F) mdkPut(F, L); else mdkDrop(L); }, true);

  /* ---- ویرایش یک ارسال که هنوز بررسی نشده ---- */
  const mdkEditHtml = o => '<div class="frm ibe pg in last one"><div class="frm-g">' + ibFieldsHtml(o, true) + frmF('رونوشت', mdkToHtml('cc', mdkPeople(o), 'کسی انتخاب نشده'), {}) + (o.docs ? '' : frmF('پیوست‌ها', attachFieldHtml(o.files || '', 'inbox'), {w: 1})) + '</div><details class="ibm-refs"' + ((o.refs || []).length ? ' open' : '') + '><summary>پیوند به اسناد و موارد سامانه</summary>' + umBoxHtml(o.refs || []) + '</details><p class="frm-nt">هر تغییر با نام شما در تاریخچه ثبت می‌شود.</p><div class="mdk-ft"><button type="button" class="bt g" data-ibback="1"><span>انصراف</span></button><span class="mdk-sp"></span><button type="button" class="bt p" data-ibsave="' + esc(o.id) + '">' + icon('check') + '<span>ذخیره</span></button></div></div>';
