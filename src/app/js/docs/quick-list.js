  /* ====== نمای فهرست سریع بخش اداری ======
     یک سطر برای هر مورد: نقطهٔ وضعیت، شماره و عنوان، طرف مقابل،
     مرحلهٔ رسیدگی، عکس مسئولین بررسی، و مدت/موعد. با کلیک، همان
     کارت کاملِ همیشگی زیرش باز می‌شود تا برای کار کردن روی مورد
     لازم نباشد نما عوض شود. */
  /* دسته‌بندی: «فقط ابلاغ» (حالت قبلی) یا «ابلاغ + وضعیت بررسی» (تو در تو) */
  let admGroupMode = 'nested';
  try{
    const sg = localStorage.getItem(pjLs('admGroupMode'));
    if(sg === 'flat' || sg === 'nested') admGroupMode = sg;
  }catch(e){}
  /* مرتب‌سازی دستی دفتر فنی: '' یعنی همان گروه‌بندی همیشگی؛ با شماره یا تاریخ
     موارد هر بخش بی‌گروه و پشت سر هم می‌آیند */
  /* پیش‌فرض: آخرین سندی که ثبت شده اول (زمان ثبت)؛ «تاریخ سند» جداست */
  const ADM_SORT_F = ['new','date','act','due','no','title','party','amt'];
  const ADM_SORTS = ADM_SORT_F.flatMap(f => [f + '-desc', f + '-asc']);
  /* جهت پیش‌فرض هر معیار: زمان‌ها جدید اول، سررسید نزدیک اول، متن‌ها الفبایی، عدد و مبلغ بزرگ اول */
  const ADM_SORT_DEF = {new:'desc', date:'desc', act:'desc', due:'asc', no:'desc', title:'asc', party:'asc', amt:'desc'};
  /* برچسب جهت، به زبان همان معیار */
  const admSortDirTxt = (f, dir) => f === 'due' ? (dir === 'asc' ? 'نزدیک‌ترین اول' : 'دورترین اول')
    : (f === 'title' || f === 'party') ? (dir === 'asc' ? 'الف تا ی' : 'ی تا الف')
    : (f === 'no' || f === 'amt') ? (dir === 'desc' ? 'بزرگ به کوچک' : 'کوچک به بزرگ')
    : (dir === 'desc' ? 'جدید به قدیم' : 'قدیم به جدید');
  let admSort = 'new-desc';
  try{ const so = localStorage.getItem(pjLs('admSort2')); if(ADM_SORTS.indexOf(so) !== -1) admSort = so; }catch(e){}
  /* ترتیب هر دستهٔ اسناد جدا (صورت وضعیت، قرارداد، نامه…) */
  let ADM_SORT_K = {}; try{ ADM_SORT_K = JSON.parse(localStorage.getItem(pjLs('admSort3')) || '{}') || {}; }catch(e){}
  const admSortK = k => { const v = ADM_SORT_K[k]; return ADM_SORTS.indexOf(v) !== -1 ? v : 'new-desc'; };
  function admSortSet(k, v){ ADM_SORT_K[k] = v; admSort = v; try{ localStorage.setItem(pjLs('admSort3'), JSON.stringify(ADM_SORT_K)); localStorage.setItem(pjLs('admSort2'), v); }catch(e){} }
  try{ const c0 = localStorage.getItem(pjLs('admCat')) || 'statement'; admSort = admSortK(c0); }catch(e){}
  /* گروه‌بندی هر دسته جدا ذخیره می‌شود؛ گزینه‌ها برای همه یک شکل‌اند.
     پیش‌فرض «نوبت کار» است (اول آنچه دست خود کاربر است؛ doc-list.js) و صورتجلسه به تفکیک جلسه. */
  const ADM_GRP_OPTS = {
    statement: [['turn','نوبت کار'], ['notify','وضعیت ابلاغ'], ['party','طرف قرارداد'], ['none','بدون گروه']],
    contract:  [['turn','نوبت کار'], ['notify','وضعیت ابلاغ'], ['party','طرف قرارداد'], ['none','بدون گروه']],
    letter:    [['turn','نوبت کار'], ['none','بدون گروه'], ['notify','وضعیت ابلاغ'], ['party','طرف مکاتبه']],
    minute:    [['meet','جلسه'], ['none','بدون گروه']],
    design:    [['turn','نوبت کار'], ['floor','طبقه'], ['disc','رشته (دیسیپلین)'], ['hold','مرحلهٔ گردش'], ['designer','طراح'], ['none','بدون گروه']]
  };
  const ADM_GRP_DEF = {statement:'turn', contract:'turn', letter:'turn', minute:'meet', design:'turn'};
  /* زیرگروه — داخل هر گروه اصلی، دستهٔ دوم (مثلاً طبقه ← رشته). هر دسته گزینه‌های خودش؛ هم‌نام گروه اصلی نشان داده نمی‌شود */
  const ADM_SUB_OPTS = {
    statement: [['none','بدون زیرگروه'], ['party','طرف قرارداد'], ['review','مرحلهٔ رسیدگی'], ['month','ماه']],
    contract:  [['none','بدون زیرگروه'], ['party','طرف قرارداد'], ['review','مرحلهٔ رسیدگی'], ['month','ماه']],
    letter:    [['none','بدون زیرگروه'], ['party','طرف مکاتبه'], ['review','مرحلهٔ رسیدگی'], ['dir','دریافتی / ارسالی'], ['month','ماه']],
    design:    [['none','بدون زیرگروه'], ['disc','رشته (دیسیپلین)'], ['floor','طبقه'], ['designer','طراح'], ['month','ماه']]
  };
  /* کسی که هنوز زیرگروه انتخاب نکرده همان دیدهٔ قبلی را دارد: زیر «وضعیت ابلاغ» مرحلهٔ رسیدگی، و در طراحی اگر «تفکیک طراح» را روشن کرده بود طراح. 'off' یعنی خودش «بدون زیرگروه» را زده */
  const admSubOf = k => { let v = ''; try{ v = localStorage.getItem(pjLs('admSub.' + k)) || ''; }catch(e){} const g = admGrpOf(k), O = ADM_SUB_OPTS[k] || [];
    if(!v || v === 'none') v = g === 'notify' && admGroupMode === 'nested' ? 'review' : k === 'design' && dsGrpPerson && /^(floor|hold|disc)$/.test(g) ? 'designer' : '';
    return v !== g && O.some(o => o[0] === v) ? v : 'none'; };
  const admSubSet = (k, v) => { try{ localStorage.setItem(pjLs('admSub.' + k), v === 'none' ? 'off' : v); }catch(e){} };
  window.admSubOf = admSubOf;
  /* ماهِ همان تاریخی که در ردیف دیده می‌شود */
  const admMonOf = (kind, r) => { const m = /^(\d{4})\/(\d{1,2})/.exec(toEn(faDateOf(admRowDateRaw(kind, r)) || '')); return m ? m[1] + '/' + m[2].padStart(2, '0') : ''; };
  /* مقدار(های) زیرگروه یک سند — سند چندرشته‌ای زیر هر رشته‌اش */
  function admSubVals(kind, sub, r){
    try{
      if(sub === 'party') return [admPartyNm(kind, r) || 'بدون طرف'];
      if(sub === 'review'){ const h = kind === 'contract' && window.ctHeadReview ? window.ctHeadReview(r) : null; const v = String(h ? h.st : effectiveReview(r) || '').trim(); return [v === 'تایید شده' ? 'تأیید نهایی' : (v || 'بدون وضعیت رسیدگی')]; }
      if(sub === 'dir') return [typeof ltrDirOf === 'function' && ltrDirOf(r) === 'دریافتی' ? 'دریافتی' : 'ارسالی'];
      if(sub === 'month'){ const d = admMonOf(kind, r); return [d ? faMonName(d) : 'بدون تاریخ']; }
      if(sub === 'disc'){ const D = String(pick(r, AD.dDisc) || '').split(/[،,|]/).map(x => x.trim()).filter(Boolean); return D.length ? D : ['بدون رشته']; }
      if(sub === 'floor') return [dsFloorName(dsFloorGrp(r))];
      if(sub === 'designer') return [dsPersonOf(r)];
    }catch(e){}
    return ['—'];
  }
  /* ترتیب زیرگروه‌ها: طبقه از بالا به پایین، رشته طبق فهرست رشته‌ها، ماه جدید به قدیم، بقیه پرتعدادتر اول؛ «بدون…» آخر */
  function admSubHtml(kind, sub, items, inner, pkey){
    const M = new Map(), nms = new Map(); items.forEach(r => Array.from(new Set(admSubVals(kind, sub, r))).forEach(v => { if(sub === 'party' || sub === 'designer'){ const q = nameKey(v); if(!nms.has(q)) nms.set(q, v); v = nms.get(q); } if(!M.has(v)) M.set(v, []); M.get(v).push(r); }));
    /* زیرگروه انتخاب‌شده همیشه دیده می‌شود */
    if(!items.length) return inner(items);
    let E = Array.from(M.entries());
    const none = v => /^بدون/.test(v) || v === '—';
    if(sub === 'floor'){ const ord = new Map(); items.forEach(r => { const k = dsFloorGrp(r); const nm = dsFloorName(k); if(!ord.has(nm)) ord.set(nm, dsFloorOrd(k)); }); E.sort((a, b) => (ord.get(a[0]) || 0) - (ord.get(b[0]) || 0)); }
    else if(sub === 'disc'){ const DO = (function(){ let L = []; try{ L = dcTab('dsc').map(x => x[1]); }catch(e){} return L.length ? L : DESIGN_DISC; })(); const o = d => none(d) ? 999 : (DO.indexOf(d) === -1 ? 500 : DO.indexOf(d)); E.sort((a, b) => o(a[0]) - o(b[0]) || a[0].localeCompare(b[0], 'fa')); }
    else if(sub === 'month'){ const up = /^(date|new|act)-asc$/.test(admSortK(kind)) ? -1 : 1, key = l => admMonOf(kind, l[0]); E.sort((a, b) => none(a[0]) - none(b[0]) || key(b[1]).localeCompare(key(a[1])) * up); }
    else if(sub === 'review'){ const o = v => { const i = RV_GRP_ORDER.indexOf(v === 'تأیید نهایی' ? 'تایید شده' : v); return none(v) ? 999 : i < 0 ? 500 : i; }; E.sort((a, b) => o(a[0]) - o(b[0])); }
    else E.sort((a, b) => none(a[0]) - none(b[0]) || b[1].length - a[1].length || a[0].localeCompare(b[0], 'fa'));
    return '<div class="dqg-ss">' + E.map(([v, l]) => { const key = 'sub|' + kind + '|' + sub + '|' + (pkey || '') + '|' + v, open = admGrpOpen.get(key) !== false;
      return '<div class="dqg dqg-s g-info' + (sub === 'review' && dqgTone(v) ? ' dqt-' + dqgTone(v) : '') + (open ? ' open' : '') + '" data-grp="' + esc(key) + '">'
        + '<button type="button" class="dqg-h" aria-expanded="' + open + '">'
        + (sub === 'designer' || sub === 'party' ? (none(v) ? '' : dqlPic(v, 's')) : '')
        + '<span class="g-tx"><b>' + esc(v) + '</b></span><span class="gn">' + toFa(l.length) + ' مورد</span><span class="grp-ar" aria-hidden="true">' + icon('caret-down') + '</span></button>'
        + '<div class="dqg-b">' + inner(l) + '</div></div>'; }).join('') + '</div>';
  }
  /* مرتب‌سازی دستی فعال است: تکه‌تکه کردن پنهان (پیمانکار، شمارهٔ سند) کنار می‌رود تا ترتیب انتخابی دست‌نخورده دیده شود */
  const admManual = k => admSortK(k) !== 'new-desc';
  function admGrpOf(k){
    let v = ''; try{ v = localStorage.getItem(pjLs('admGrp.' + k)) || ''; }catch(e){}
    if(!v && k === 'design'){ try{ v = localStorage.getItem(pjLs('siteLogM.dsGrp2')) || ''; }catch(e){} }
    return (ADM_GRP_OPTS[k] || []).some(o => o[0] === v) ? v : (ADM_GRP_DEF[k] || 'none');
  }
  function admGrpSet(k, v){ try{ localStorage.setItem(pjLs('admGrp.' + k), v); }catch(e){} }
  const ADM_NO_KEYS = {statement: 'sNo', contract: 'cNo', letter: 'lNo', design: 'dNo'};
  function admSortRows(kind, rows){
    const [by, dir] = admSortK(kind).split('-'), sg = dir === 'asc' ? 1 : -1;
    const noVal = r => { const t = toEn(String(pick(r, AD[ADM_NO_KEYS[kind]] || []) || '')); const m = t.match(/\d+/g); return m ? m.reduce((n, x) => n * 10000 + (+x), 0) : null; };
    /* «تاریخ سند» همان تاریخی است که در سطر دیده می‌شود (طراحی: تاریخ آخرین گردش) */
    const dVal = r => { let d = null; try{ const raw = admRowDateRaw(kind, r); d = raw ? faToDate(String(faDateOf(raw) || raw)) : null; }catch(e){} if(!d) d = latestDateOf(kind, r); return d ? d.getTime() : null; };
    /* زمان ثبت (created_at)؛ اگر نبود تاریخ ثبت و بعد شناسهٔ عددی */
    const newVal = r => { const t = pick(r,AD.time); if(t){ const ms = Date.parse(String(t)); if(isFinite(ms)) return ms; const d = faToDate(String(t)); if(d) return d.getTime(); }
      const d = faToDate(String(pick(r,AD.date) || '')); const id = +toEn(String(pick(r,AD.id) || '')) || 0; return d ? d.getTime() + (id % 86400000) / 1e6 : (id || null); };
    const actVal = r => { let t = 0; try{ if(kind === 'design') dsRevsOf(r).forEach(v => (v.log || []).forEach(x => { const d = x && x.d ? faToDate(x.d) : null; if(d && +d > t) t = +d; })); }catch(e){} const d = latestDateOf(kind, r); return Math.max(t, d ? d.getTime() : 0, newVal(r) || 0) || null; };
    const dueVal = r => { const d = faToDate(String(pick(r,AD.due) || '')); return d && !admIsDone(kind, r) ? d.getTime() : null; };
    const amtVal = r => { const v = kind === 'statement' ? moneyNum(pick(r,AD.sAmount)) : kind === 'contract' ? moneyNum(pick(r,AD.cAmount)) : 0; return v || null; };
    const titleOf = r => String(pick(r, kind === 'statement' ? AD.sName : kind === 'contract' ? AD.cTitle : kind === 'letter' ? AD.lSubject : kind === 'minute' ? AD.mText : AD.dTitle) || '');
    const partyOf = r => String(pick(r, kind === 'statement' ? AD.sParty : kind === 'contract' ? AD.cParty : kind === 'letter' ? AD.lParty : kind === 'minute' ? AD.mFollow : AD.dParty) || '');
    if(by === 'title' || by === 'party'){ const g = by === 'title' ? titleOf : partyOf; return rows.slice().sort((a, b) => { const x = g(a), y = g(b); if(!x && !y) return 0; if(!x) return 1; if(!y) return -1; return x.localeCompare(y, 'fa') * sg; }); }
    const f = by === 'no' ? noVal : by === 'new' ? newVal : by === 'act' ? actVal : by === 'due' ? dueVal : by === 'amt' ? amtVal : dVal;
    const M = new Map(rows.map(r => [r, f(admEff(kind, r))]));
    /* برابرها (مثلاً سندهای قدیمیِ یک‌جا وارد شده با زمان ثبت یکسان): تاریخ سند، بعد شناسه، هم‌جهت */
    const T = f === dVal ? null : new Map(rows.map(r => [r, dVal(admEff(kind, r))]));
    const idv = r => +toEn(String(pick(r,AD.id) || '')) || 0;
    return rows.slice().sort((a, b) => {
      const va = M.get(a), vb = M.get(b);
      if(va == null && vb == null) return 0;
      if(va == null) return 1; if(vb == null) return -1;
      if(va !== vb) return (va - vb) * sg;
      if(T){ const ta = T.get(a), tb = T.get(b); if(ta != null && tb != null && ta !== tb) return (ta - tb) * sg; if(ta == null && tb != null) return 1; if(tb == null && ta != null) return -1; }
      return (idv(a) - idv(b)) * sg;
    });
  }
  let admView = 'fast';   // حالت پایه: فهرست سریع
  try{
    const sv = localStorage.getItem(pjLs('admView'));
    if(sv === 'card' || sv === 'fast' || sv === 'table') admView = sv;
    /* «تازه‌ترین‌ها»ی قدیم حالا همان «بدون گروه + تازه‌ترین» است */
    if(sv === 'new'){
      localStorage.setItem(pjLs('admView'), 'fast'); localStorage.setItem(pjLs('admSort'), 'date-desc');
      ['statement','contract','letter','minute','design'].forEach(k => localStorage.setItem(pjLs('admGrp.' + k), 'none'));
    }
  }catch(e){}

  /* فایل‌های قابل دانلودِ یک سند: سند طراحی فایل‌های آخرین ویرایشی که فایل دارد، بقیه پیوست سند */
  function admFilesTxt(kind, r){
    try{
      if(kind === 'design'){
        const revs = dsRevsOf(r);
        for(let i = revs.length - 1; i >= 0; i--){ const t = dsRevFiles(r, revs, i); if(t && attachList(t).length) return t; }
        return '';
      }
      return String(pick(r,AD.link) || '').trim();
    }catch(e){ return ''; }
  }
  /* یک شکل برای دکمهٔ دانلود همه‌جا: آیکون، نوع فایل (PDF، DWG…) و اگر چندتاست، شمارش */
  /* دکمهٔ فایل: بی‌نوشته؛ هر قالب معروف آیکون و رنگ خودش را دارد
     (PDF، اکسل، ورد، عکس، نقشهٔ CAD، فشرده، ویدیو، پاورپوینت). بقیه
     همان علامت دانلود. نام فایل در راهنمای دکمه می‌ماند. */
  /* نشان قالب فایل: مربع گرد کم‌رنگ با نقش ساده، کنارش فلش دانلود باریک */
  const DLF_I = {
    pdf: {p:'ft-pdf', h:'red'},
    xls: {p:'ft-xls', h:'green'},
    doc: {p:'ft-doc', h:'blue'},
    ppt: {p:'ft-ppt', h:'amber'},
    img: {p:'ft-img', h:'teal'},
    cad: {p:'ft-cad', h:'violet'},
    zip: {p:'ft-zip', h:'gold'},
    vid: {p:'ft-vid', h:'indigo'},
    any: {p:'ft-any', h:'slate'}
  };
  const DLF_ARROW = icon('download-simple', 'dla');
  const DLF_EXT = {pdf:'pdf', xls:'xls', xlsx:'xls', xlsm:'xls', csv:'xls', ods:'xls', doc:'doc', docx:'doc', odt:'doc', rtf:'doc',
    ppt:'ppt', pptx:'ppt', jpg:'img', jpeg:'img', png:'img', heic:'img', heif:'img', webp:'img', gif:'img', bmp:'img', tif:'img', tiff:'img',
    dwg:'cad', dxf:'cad', dwf:'cad', dwfx:'cad', swf:'cad', rvt:'cad', ifc:'cad', skp:'cad', zip:'zip', rar:'zip', '7z':'zip',
    mp4:'vid', mov:'vid', avi:'vid', mkv:'vid'};
  function dlcInner(L){
    const kinds = Array.from(new Set(L.map(a => DLF_EXT[String(a.ext || '').toLowerCase()] || '')));
    const k = kinds.length === 1 ? kinds[0] : '';
    const F = DLF_I[k] || DLF_I.any;
    return icon(F.p, 'dlf', F.h)
      + DLF_ARROW + (L.length > 1 ? '<em>' + toFa(L.length) + '</em>' : '');
  }
  function admDlBtnHtml(kind, r, cls){
    /* ردیف قرارداد اصلی در فهرست = فایل آخرین الحاقیه (سند جاری)؛ فایل اصل در ردیف خودش زیر گروه */
    let an = 0;
    if(kind === 'contract' && /\b(dql-dl|mi-dl)\b/.test(cls || '') && window.ctAddRows){
      const A = window.ctAddRows(r); for(const x of A){ const tx = admFilesTxt(kind, x); if(tx && attachList(tx).length){ r = x; an = window.ctAddNo(x); break; } } }
    const t = admFilesTxt(kind, r); if(!t) return '';
    const L = attachList(t); if(!L.length) return '';
    const tip = (an ? 'فایل الحاقیهٔ ' + toFa(an) + ' (آخرین) — ' : '') + (L.length === 1 ? 'نمایش و دانلود ' + L[0].name : 'نمایش و دانلود ' + toFa(L.length) + ' فایل');
    let ttl = ''; try{ ttl = (KIND_LABEL[kind] || '') + ' ' + (pick(r, AD[ADM_NO_KEYS[kind]] || []) || '') + (an ? ' — الحاقیهٔ ' + toFa(an) : ''); }catch(e){}
    return '<span class="dlc ' + cls + (an && !/\bdql-dl\b/.test(cls) ? ' dlc-amd' : '') + '" role="button" tabindex="0" data-admdl="' + esc(L.map(a => a.full).join('\n')) + '" data-admttl="' + esc(ttl.trim()) + '" title="' + esc(tip) + '" aria-label="' + esc(tip) + '">'
      + dlcInner(L) + (an && !/\bdql-dl\b/.test(cls) ? '<em class="dlc-an" title="فایل الحاقیهٔ ' + toFa(an) + ' (آخرین)">الحاقیه ' + toFa(an) + '</em>' : '') + '</span>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-admdl]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    /* در فهرست اسناد: نگاه سریع کنار همان ردیف؛ جاهای دیگر پنجرهٔ فایل. دانلود از نوار بالای همان پنجره */
    try{ const r = b.closest('#adminView .dql[data-afr]'); if(r && fvQuick(r, b)) return; const L = attachList(b.dataset.admdl); if(L.length) fvOpen(L, 0, b.dataset.admttl || ''); }catch(err){}
  }, true);
  document.addEventListener('keydown', e => {
    if((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.admdl != null){ e.preventDefault(); e.stopPropagation(); e.target.click(); }
  }, true);
  /* تاریخ سند برای سطر فهرست: «۲۴ شهریور» (سال دیگر: با سال) */
  function admRowDateRaw(kind, r){
    let d = '';
    try{
      if(kind === 'design'){
        const rv = dsRevsOf(r), c = rv[rv.length - 1] || {};
        const L = (c.log || []).filter(x => x && x.d);
        d = (L.length ? L[L.length - 1].d : '') || c.date || pick(r,AD.dDate);
      }
      else if(kind === 'statement') d = pick(r,AD.sDate);
      else if(kind === 'contract') d = pick(r,AD.cDate) || pick(r,AD.cStart);
      else if(kind === 'letter') d = pick(r,AD.lDate);
      else if(kind === 'minute') d = pick(r,AD.mMeet);
      if(!d) d = pick(r,AD.date) || pick(r,AD.time);
    }catch(e){}
    return d;
  }
  function admRowDate(kind, r){
    const d = admRowDateRaw(kind, r);
    const m = toEn(String(faDateOf(d || '') || '')).match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})/);
    if(!m) return '';
    return toFa(+m[3]) + ' ' + (FA_MONTHS[+m[2] - 1] || '') + ' ' + toFa(m[1]);
  }
  /* قرارداد تمام‌شده، کنسل‌شده یا «انقضا اعلام شد» دیگر «منقضی» نشان داده نمی‌شود */
  /* متن آمادهٔ اشتراک، متناسب با نوع سند: سلام، سطر عنوان، مشخصات لازمِ همان نوع، و جملهٔ پایانی؛
     موعد داخلی، مسئول داخلی و مرحلهٔ بررسی داخلی در متنِ بیرونی نمی‌آید */
  function admShareText(kind, r, docNo, party){
    const g = k => String(pick(r, k) || '').trim(), no = docNo ? toFa(docNo) : '';
    let pj = ''; try{ pj = String((window.pjCur && window.pjCur().name) || exact(r, 'پروژه') || '').trim(); }catch(e){}
    const L = [];
    const hi = party ? 'با سلام و احترام، ' + party : 'با سلام و احترام';
    const amt = v => v ? moneyFa(v) + ' ریال' + (function(){ try{ return ' (' + arToman(moneyNum(v)) + ' تومان)'; }catch(e){ return ''; } })() : '';
    if(kind === 'statement'){
      L.push(hi, '', 'صورت وضعیت' + (no ? ' شمارهٔ ' + no : '') + (sRevRaw(r) && sRevRaw(r) !== '0' ? ' (اصلاحیهٔ ' + toFa(sRevRaw(r)) + ')' : '') + (g(AD.sName) ? ' — ' + g(AD.sName) : ''));
      if(g(AD.sCno)) L.push('شمارهٔ قرارداد: ' + toFa(g(AD.sCno)));
      if(g(AD.sAmount)) L.push('مبلغ: ' + amt(g(AD.sAmount)));
      if(g(AD.sDate)) L.push('تاریخ: ' + toFa(faDate(g(AD.sDate)) || g(AD.sDate)));
      L.push('', 'خواهشمند است پس از بررسی، نتیجه را اعلام فرمایید.');
    } else if(kind === 'contract'){
      L.push(hi, '', (ctIsInvoice(r) ? 'فاکتور' : 'قرارداد') + (no ? ' شمارهٔ ' + no : '') + (g(AD.cTitle) ? ' — ' + g(AD.cTitle) : '') + (g(AD.cAdd) ? ' (الحاقیهٔ ' + toFa(g(AD.cAdd)) + ')' : ''));
      if(g(AD.cAmount)) L.push('مبلغ: ' + amt(g(AD.cAmount)));
      if(g(AD.cStart)) L.push('تاریخ شروع: ' + toFa(faDate(g(AD.cStart)) || g(AD.cStart)));
      try{ const e = faDate(cEndRaw(r)); if(e) L.push('تاریخ اتمام: ' + toFa(e)); }catch(e){}
      L.push('', 'لطفاً پس از مطالعه، ملاحظات یا تأیید خود را اعلام فرمایید.');
    } else if(kind === 'letter'){
      L.push(hi, '', 'نامهٔ' + (no ? ' شمارهٔ ' + no : '') + (g(AD.lSubject) ? ' — موضوع: ' + g(AD.lSubject) : ''));
      if(g(AD.date)) L.push('تاریخ: ' + toFa(faDate(g(AD.date)) || g(AD.date)));
      L.push('', 'متن کامل نامه پیوست است.');
    } else if(kind === 'minute'){
      L.push(hi, '', 'صورتجلسهٔ' + (g(AD.mSubject) ? ' «' + g(AD.mSubject) + '»' : '') + (g(AD.mMeet) ? ' — مورخ ' + toFa(faDate(g(AD.mMeet)) || g(AD.mMeet)) : ''));
      if(g(AD.mText)) L.push('بند: ' + g(AD.mText));
      if(g(AD.mOwner)) L.push('مسئول انجام: ' + g(AD.mOwner));
      if(g(AD.mDate)) L.push('موعد اقدام: ' + toFa(faDate(g(AD.mDate)) || g(AD.mDate)));
      L.push('', 'لطفاً بر اساس این بند اقدام فرمایید.');
    } else if(kind === 'design'){
      let rv = ''; try{ const R = dsRevsOf(r); rv = (R[R.length - 1] || {}).rev || ''; }catch(e){}
      L.push(hi, '', 'مدرک طراحی' + (no ? ' ' + no : '') + (g(AD.dTitle) ? ' — ' + g(AD.dTitle) : '') + (rv !== '' ? ' (Rev ' + rv + ')' : ''));
      if(g(AD.dDisc)) L.push('رشته: ' + dsDiscs(g(AD.dDisc)).join('، '));
      if(g(AD.dType)) L.push('نوع: ' + g(AD.dType));
      L.push('', 'خواهشمند است پس از بررسی، کد نتیجه (A/B/C/D) و ملاحظات را اعلام فرمایید.');
    } else {
      L.push(hi, '', (KIND_LABEL[kind] || 'سند') + (no ? ' شمارهٔ ' + no : ''));
    }
    if(pj) L.push('', 'پروژهٔ ' + pj);
    return L.join('\n').replace(/\n{3,}/g, '\n\n');
  }
  function admFinishedCt(r){ const st = String(pick(r,AD.review) || ''); return st === RV_PAID || st === RV_CANCEL || !!String(exact(r,'اعلام انقضا') || '').trim(); }
  /* ====== ردیف نامه به شکل صندوق نامه ======
     طرف (از / به) با آواتار، موضوع و شماره، نشان دامنه، رونوشت‌ها (اشخاص، تیم‌ها و شرکت‌ها)، پیوست، موعد پاسخ و تاریخ؛ نامهٔ تازهٔ ورودی یا رونوشتِ ندیده پررنگ. */
  const LTR_SEEN_K = () => pjLs('siteLogM.ltrSeen');
  let LTR_SEEN = null;
  function ltrSeenSet(){ if(LTR_SEEN) return LTR_SEEN; try{ const v = JSON.parse(localStorage.getItem(LTR_SEEN_K()) || 'null'); LTR_SEEN = v ? new Set(v) : null; }catch(e){ LTR_SEEN = null; }
    /* بار اول: همهٔ نامه‌های فعلی دیده‌شده حساب می‌شوند (فقط تازه‌ها پررنگ شوند) */
    if(!LTR_SEEN){ LTR_SEEN = new Set(); try{ (adminAll || []).forEach(x => { if(x.kind === 'letter') LTR_SEEN.add(String(pick(x.row, AD.id) || '')); }); }catch(e){} ltrSeenStore(); }
    return LTR_SEEN; }
  function ltrSeenStore(){ try{ localStorage.setItem(LTR_SEEN_K(), JSON.stringify(Array.from(LTR_SEEN || []).slice(-4000))); }catch(e){} }
  const ltrUnread = r => { const id = String(pick(r, AD.id) || ''); if(!id) return false; const mine = ltrDirOf(r) === 'دریافتی' || ltrCcMine(r); return mine && !ltrSeenSet().has(id); };
  window.ltrUnread = ltrUnread;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.dql[data-afrkind="letter"][data-afr]'); if(!b) return; const S0 = ltrSeenSet(); if(!S0.has(b.dataset.afr)){ S0.add(b.dataset.afr); ltrSeenStore(); b.classList.remove('unread'); } }, true);
  /* بند صورتجلسه به شکل یک ردیف فعالیت؛ لیست فعالیت و کارت صورتجلسه
     هر دو از همین می‌سازند تا نمودار گردش هر دو جا یکی باشد. */
  function minuteTaskRow(r){
    const doneFlag = mnDone(r);
    return {
      'عنوان فعالیت': mnTitleOf(r, 160),
      '__mnSubj': pick(r,AD.mSubject) || '',
      'مسئول 1': pick(r,AD.mOwner), 'مسئول 2': pick(r,AD.mFollow) || '', 'طرف عملیات': 'صورتجلسه',
      'موقعیت': '', 'تاریخ ابلاغ': pick(r,AD.mMeet) || pick(r,AD.date),
      'موعد اتمام': pick(r,AD.mDate),
      'انجام شده': doneFlag ? 1 : '',
      'در حال اجرا': doneFlag ? '' : 1,
      'انجام نشده': '',
      '__adm': true, '__admKind':'minute', '__admId': pick(r,AD.id),
      '__exec': String(pick(r,AD.mCat) || '').trim() === 'اجرایی',
      'تاریخ تکمیل': doneFlag ? (pick(r,AD.mDoneDate) || '') : '',
      '__doneDate': pick(r,AD.mDoneDate),
      '__admRow': r
    };
  }
  /* بازشوی هر بند: نمودار گردش + نظرات، مثل کارت همان بند در لیست فعالیت */
  const mbOpenSet = new Set();
  const mbClosedSet = new Set();   // بندهایی که کاربر خودش بسته است
  /* گردش بندِ موعددار و انجام‌نشده پیش‌فرض باز است */
  const mbIsOpen = r => { const id = String(pick(r,AD.id)); if(mbOpenSet.has(id)) return true; if(mbClosedSet.has(id)) return false;
    return false; };   // بندها بسته می‌آیند؛ با لمس هر بند جزئیاتش باز می‌شود
  const mbRows = new Map();      // شناسهٔ بند → ردیف، از آخرین ساخت کارت
  function minuteDetailHtml(r){
    const id = pick(r,AD.id);
    const title = (pick(r,AD.mSubject) || 'صورتجلسه') + (pick(r,AD.mText) ? ' — ' + pick(r,AD.mText) : '');
    let tl = '';
    try{ if(mnHasFlow(r)) tl = taskTlBlockHtml(minuteTaskRow(r)); }catch(e){}
    if(!tl) tl = '<div class="mn-noflow">برای نمودار گردش، موعد اقدام و مسئول انجام این بند را ثبت کنید.</div>';
    const owner = pick(r,AD.mOwner), fol = pick(r,AD.mFollow);
    const cat = String(pick(r,AD.mCat) || '').trim() === 'اجرایی' ? 'اجرایی' : 'اداری';
    const kv = (k, v) => v ? '<div class="mn3-kv"><u>' + k + '</u><b>' + v + '</b></div>' : '';
    const who = n => avatarHtml(n) + '<span>' + esc(n) + '</span>';
    void kv; void who;
    /* یک خط کم‌رنگ: پیگیری، موعد و نوع (مسئول انجام همین حالا روی سطر بند هست) */
    const info = '<div class="mn4-line">' + [fol ? 'پیگیری: <b>' + esc(fol) + '</b>' : '', pick(r,AD.mDate) ? 'تا ' + esc(toFa(faDate(pick(r,AD.mDate)))) : '', cat].filter(Boolean).join('<i></i>') + '</div>';
    const acts = canEditAdm('minute', r)
      ? '<span class="mn4-acts"><button type="button" class="mn3-a edit" data-edit="' + esc(id) + '" title="ویرایش" aria-label="ویرایش">' + ADM_ICON.edit + '</button>'
        + '<button type="button" class="mn3-a del" data-del="' + esc(id) + '" title="حذف" aria-label="حذف">' + ADM_ICON.trash + '</button></span>'
      : '';
    return info + tl + '<div class="mn4-foot">' + commentBarHtml('minute', id, title, {owner: owner || ''}) + acts + '</div>';
  }
  function mbToggle(line, force){
    if(!line) return;
    const det = line.querySelector(':scope > .mb-det');
    const btn = line.querySelector('[data-mbx]');
    if(!det) return;
    const open = force == null ? det.hidden : !!force;
    const id = line.dataset.id;
    if(open && !det.dataset.filled){
      const r = mbRows.get(String(id))
        || ((lastAdminDay && lastAdminDay.minutes) || []).find(x => String(pick(x,AD.id)) === String(id));
      if(r){ det.innerHTML = minuteDetailHtml(r); det.dataset.filled = '1'; }
    }
    det.hidden = !open;
    line.classList.toggle('mb-open', open);
    if(btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if(open){ mbOpenSet.add(String(id)); mbClosedSet.delete(String(id)); } else { mbOpenSet.delete(String(id)); mbClosedSet.add(String(id)); }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-mbx]');
    if(!b) return;
    e.preventDefault();
    mbToggle(b.closest('.band-line.mb'));
  });

  // پنجرهٔ یک صورتجلسه با همهٔ بندهایش و پیگیری اقدام‌ها
  function minuteCard(itemsIn){
    const isDone = r => mnDone(r);
    const bandNo = r => { const n = parseInt(toEn(String(pick(r,AD.mIdx) || '')), 10); return isNaN(n) ? 9999 : n; };
    // بندها به ترتیب شماره، نه برعکس
    const items = (itemsIn || []).slice().sort((x, y) => bandNo(x) - bandNo(y));
    const first = items[0] || {};
    const meet = pick(first,AD.mMeet) || pick(first,AD.date);
    const age = daysSince(meet);
    let doneN = 0, lateN = 0;

    const bands = items.map(r => {
      mbRows.set(String(pick(r,AD.id)), r);
      const done = isDone(r);
      const dl = daysSince(pick(r,AD.mDate));
      const left = dl == null ? null : -dl;
      const late = !done && left != null && left < 0;
      if(done) doneN++;
      if(late) lateN++;
      const owner = pick(r,AD.mOwner);
      
      const idx = pick(r,AD.mIdx);

      /* متن ساده با رنگ وضعیت، نه کپسول */
      let st = '';
      if(done) st = '<em class="mn3-st t-ok">انجام شد</em>';
      else if(left != null) st = '<em class="mn3-st t-' + (left < 0 ? 'bad' : (left <= 3 ? 'warn' : 'mute')) + '">'
        + (left < 0 ? toFa(Math.abs(left)) + ' روز دیر' : (left === 0 ? 'امروز' : toFa(left) + ' روز')) + '</em>';

      /* یک سطر خوانا: شماره، شرح، عکس مسئول و وضعیت. بقیه با لمس بند */
      const op = mbIsOpen(r);
      const cn = commentCount('minute', pick(r,AD.id));
      return '<div class="band-line mb mn3-b' + (done ? ' is-done' : '') + (late ? ' is-late' : '') + (op ? ' mb-open' : '') + '" '
        + 'data-id="'+esc(pick(r,AD.id))+'" data-scope="admin" data-target="minute">'
        + '<button type="button" class="mn3-row" data-mbx aria-expanded="' + op + '">'
        +   '<span class="bn">' + (done ? '✓' : (idx ? toFa(idx) : '•')) + '</span>'
        +   '<span class="mn3-t">' + esc(pick(r,AD.mText) || '—') + '</span>'
        +   '<span class="mn3-r">'
        +     (cn ? '<i class="mn3-cn" title="نظر">' + toFa(cn) + '</i>' : '')
        +     (owner ? '<span class="mn3-ava" title="مسئول انجام: ' + esc(owner) + '">' + avatarHtml(owner) + '</span>' : '')
        +     st
        +     icon('caret-down', 'mn3-ch') + '</span></button>'
        + (op ? '<div class="mb-det" data-filled="1">' + minuteDetailHtml(r) + '</div>' : '<div class="mb-det" hidden></div>')
        + '</div>';
    }).join('');

    // نزدیک‌ترین اقدامِ انجام‌نشده
    const nextDue = items.filter(x => !isDone(x)).map(x => pick(x,AD.mDate)).filter(Boolean)
      .sort((a2,b2) => {
        const da = faToDate(a2), db = faToDate(b2);
        return (da ? da.getTime() : Infinity) - (db ? db.getTime() : Infinity);
      })[0] || '';

    // عنوان: «صورتجلسه» فقط اگر خود موضوع ندارد (نه «صورتجلسه صورتجلسه …»)
    const mSub = String(pick(first,AD.mSubject) || '').trim();
    const mTitle = mSub || 'صورتجلسه بدون موضوع';
    const total = items.length;
    const allDone = total && doneN === total;

    const pct = total ? Math.round(doneN / total * 100) : 0;
    const cat0 = String(pick(first,AD.mCat) || '').trim();
    return '<div class="rv adm-k adm-minute mn2' + (allDone ? ' m-done' : '') + (lateN ? ' has-late' : '') + '">'
      + '<div class="mn2-h">'
      +   '<span class="ict mn2-ic">' + secI('minute') + '</span>'
      +   '<div class="mn2-t"><h4 class="adm-title">' + esc(mTitle) + '</h4>'
      +     '<small><span>صورتجلسه' + (cat0 ? ' ' + esc(cat0) : '') + '</span>' + (meet ? '<i></i><span>' + esc(faDate(meet)) + '</span>' : '')
      +     '<i></i><span>' + toFa(total) + ' بند</span>'
      +     (lateN ? '<i></i><em class="t-bad">' + toFa(lateN) + ' عقب‌افتاده</em>' : '') + '</small></div>'
      +   '<span class="mn2-ring' + (allDone ? ' ok' : lateN ? ' bad' : '') + '" style="--p:' + pct + '"><b>' + toFa(doneN) + '<u>/' + toFa(total) + '</u></b></span>'
      + '</div>'
      + '<div class="band-list mn2-bands">' + bands + '</div>'
      /* بقیهٔ اطلاعات صورتجلسه فقط وقتی لازم شد */
      + '<details class="mn3-more"><summary>جزئیات بیشتر</summary><div class="mn3-info">'
      +   '<div class="mn3-kv"><u>ابلاغ</u><b>' + (function(){
            const nv = String(admNotify('minute', first) || '');
            
            return statChip({live: canEditAdm('minute', first), what:'notify', id: pick(first,AD.id), kind:'minute', raw: nv,
              cls: nv ? notifyCls(nv) : 'off', cap:'ابلاغ', txt: notifyLabel(nv) || 'ثبت نشده'});
          })() + '</b></div>'
      +   (age != null && age >= 0 ? '<div class="mn3-kv"><u>از جلسه</u><b>' + toFa(age) + ' روز</b></div>' : '')
      +   (nextDue ? '<div class="mn3-kv"><u>اقدام بعدی</u><b>' + esc(faDate(nextDue)) + '</b></div>' : '')
      +   '<div class="mn3-kv"><u>انجام‌شده</u><b>' + toFa(doneN) + ' از ' + toFa(total) + ' بند</b></div>'
      +   (pick(first,AD.link) ? '<div class="mn3-kv"><u>پیوست</u><b>' + attachChipsHtml(pick(first,AD.link), 4) + '</b></div>' : '')
      + '</div></details>'
      + '</div>';
  }


  const ADM_ICON = {
    down:  icon('download-simple'),
    edit:  icon('pencil-simple'),
    trash: icon('trash'),
    pay:   icon('money'),
    bell:  icon('bell'),
    hash:  icon('hash'),
    party: icon('buildings')
  };

  // دکمه‌های نشانه‌ای ویرایش و حذف — یک‌شکل در همهٔ بخش‌ها
  function editIcons(id){
    if(!id) return '';
    return '<span class="adm-acts">'
      + '<button type="button" class="ico-btn edit" data-edit="'+esc(id)+'" '
      +   'title="ویرایش" aria-label="ویرایش">' + ADM_ICON.edit + '</button>'
      + '<button type="button" class="ico-btn del" data-del="'+esc(id)+'" '
      +   'title="حذف" aria-label="حذف">' + ADM_ICON.trash + '</button>'
      + '</span>';
  }

  /* چیپ وضعیت: نقطهٔ رنگی، برچسب ریز، و مقدار — بدون ایموجی */
  /* کپسول وضعیت، به همان شکل نوار گردش قرارداد و صورت وضعیت (rfb):
     نوار کوچک مراحل، عنوان کم‌رنگ، مقدار پررنگ و فلش تغییر. هر کدام
     chip-set خودش است تا منوی سریع جای همین یکی بنشیند. */
  const SC_TONE = {'st-ok':'ok', 'st-bad':'bad', 'st-warn':'idle', 'st-info':'go', 'off':'idle'};
  const SC_STEPS = {notify: ['در حال تنظیم','درون‌سازمانی','برون‌سازمانی']};
  function statChip(o){
    const tone = SC_TONE[o.cls] || (/ok/.test(o.cls || '') ? 'ok' : /bad/.test(o.cls || '') ? 'bad' : 'go');
    const steps = SC_STEPS[o.what];
    let track = '';
    if(steps){
      const at = steps.indexOf(String(o.raw != null ? o.raw : '') || '');
      track = '<span class="rfb-track">' + steps.map((t, i) => '<span class="rfb-s ' + (at < 0 ? 'ahead' : i < at ? 'done' : i === at ? (tone === 'bad' ? 'bad' : (i === steps.length - 1 ? 'done' : 'now')) : 'ahead') + '" title="' + t + '"><i></i></span>').join('') + '</span>';
    }
    const inner = track + '<span class="rfb-tx"><u>' + esc(o.cap) + '</u><b>' + esc(o.txt) + '</b></span>' + (o.extra || '')
      + (o.live ? '<span class="rfb-go" aria-hidden="true">' + icon('caret-left') + '</span>' : '');
    return '<span class="chip-set rfb sc-one t-' + tone + '">'
      + (o.live
          ? '<button type="button" class="rfb-main" data-fast="' + o.what + '" data-fid="' + esc(o.id) + '" data-fkind="' + o.kind + '" title="برای تغییر کلیک کنید">' + inner + '</button>'
          : '<span class="rfb-main">' + inner + '</span>')
      + '</span>';
  }

