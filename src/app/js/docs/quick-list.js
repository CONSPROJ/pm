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
     نامه پیش‌فرض بی‌گروه و تازه‌ترین بالا. */
  const ADM_GRP_OPTS = {
    statement: [['notify','وضعیت ابلاغ'], ['party','طرف قرارداد'], ['none','بدون گروه']],
    contract:  [['notify','وضعیت ابلاغ'], ['party','طرف قرارداد'], ['none','بدون گروه']],
    letter:    [['none','بدون گروه'], ['notify','وضعیت ابلاغ'], ['party','طرف مکاتبه']],
    minute:    [['meet','جلسه'], ['none','بدون گروه']],
    design:    [['floor','طبقه'], ['disc','رشته (دیسیپلین)'], ['hold','مرحلهٔ گردش'], ['designer','طراح'], ['none','بدون گروه']]
  };
  const ADM_GRP_DEF = {statement:'notify', contract:'notify', letter:'none', minute:'meet', design:'floor'};
  /* زیرگروه — داخل هر گروه اصلی، دستهٔ دوم (مثلاً طبقه ← رشته). هر دسته گزینه‌های خودش؛ هم‌نام گروه اصلی نشان داده نمی‌شود */
  const ADM_SUB_OPTS = {
    statement: [['none','بدون زیرگروه'], ['party','طرف قرارداد'], ['review','مرحلهٔ رسیدگی'], ['month','ماه']],
    contract:  [['none','بدون زیرگروه'], ['party','طرف قرارداد'], ['review','مرحلهٔ رسیدگی'], ['month','ماه']],
    letter:    [['none','بدون زیرگروه'], ['party','طرف مکاتبه'], ['dir','دریافتی / ارسالی'], ['month','ماه']],
    design:    [['none','بدون زیرگروه'], ['disc','رشته (دیسیپلین)'], ['floor','طبقه'], ['designer','طراح'], ['month','ماه']]
  };
  const admSubOf = k => { let v = ''; try{ v = localStorage.getItem(pjLs('admSub.' + k)) || ''; }catch(e){} const g = admGrpOf(k); return (ADM_SUB_OPTS[k] || []).some(o => o[0] === v) && v !== g ? v : 'none'; };
  const admSubSet = (k, v) => { try{ localStorage.setItem(pjLs('admSub.' + k), v); }catch(e){} };
  window.admSubOf = admSubOf;
  /* مقدار(های) زیرگروه یک سند — سند چندرشته‌ای زیر هر رشته‌اش */
  function admSubVals(kind, sub, r){
    try{
      if(sub === 'party'){ const p = String(admParty(kind, r) || '').trim(); return [p || 'بدون طرف']; }
      if(sub === 'review'){ const h = kind === 'contract' && window.ctHeadReview ? window.ctHeadReview(r) : null; const v = String(h ? h.st : effectiveReview(r) || '').trim(); return [v === 'تایید شده' ? 'تأیید نهایی' : (v || 'بدون وضعیت رسیدگی')]; }
      if(sub === 'dir') return [typeof ltrDirOf === 'function' && ltrDirOf(r) === 'دریافتی' ? 'دریافتی' : 'ارسالی'];
      if(sub === 'month'){ const d = toEn(normDate(admSentDate(kind, r)) || ''); return [d ? faMonName(d.slice(0, 7)) : 'بدون تاریخ']; }
      if(sub === 'disc'){ const D = String(pick(r, AD.dDisc) || '').split(/[،,|]/).map(x => x.trim()).filter(Boolean); return D.length ? D : ['بدون رشته']; }
      if(sub === 'floor') return [dsFloorName(dsFloorKeys(r)[0])];
      if(sub === 'designer') return [dsPersonOf(r)];
    }catch(e){}
    return ['—'];
  }
  /* ترتیب زیرگروه‌ها: طبقه از بالا به پایین، رشته طبق فهرست رشته‌ها، ماه جدید به قدیم، بقیه پرتعدادتر اول؛ «بدون…» آخر */
  function admSubHtml(kind, sub, items, inner, pkey){
    const M = new Map(); items.forEach(r => admSubVals(kind, sub, r).forEach(v => { if(!M.has(v)) M.set(v, []); M.get(v).push(r); }));
    /* زیرگروه انتخاب‌شده همیشه دیده می‌شود */
    if(!items.length) return inner(items);
    let E = Array.from(M.entries());
    const none = v => /^بدون/.test(v) || v === '—';
    if(sub === 'floor'){ const ord = new Map(); items.forEach(r => { const k = dsFloorKeys(r)[0]; const nm = dsFloorName(k); if(!ord.has(nm)) ord.set(nm, dsFloorOrd(k)); }); E.sort((a, b) => (ord.get(a[0]) || 0) - (ord.get(b[0]) || 0)); }
    else if(sub === 'disc'){ const DO = (function(){ let L = []; try{ L = dcTab('dsc').map(x => x[1]); }catch(e){} return L.length ? L : DESIGN_DISC; })(); const o = d => none(d) ? 999 : (DO.indexOf(d) === -1 ? 500 : DO.indexOf(d)); E.sort((a, b) => o(a[0]) - o(b[0]) || a[0].localeCompare(b[0], 'fa')); }
    else if(sub === 'month'){ const key = l => { const d = toEn(normDate(admSentDate(kind, l[0])) || ''); return d; }; E.sort((a, b) => none(a[0]) - none(b[0]) || key(b[1]).localeCompare(key(a[1]))); }
    else E.sort((a, b) => none(a[0]) - none(b[0]) || b[1].length - a[1].length || a[0].localeCompare(b[0], 'fa'));
    return '<div class="adm-subs">' + E.map(([v, l]) => { const key = 'sub|' + kind + '|' + sub + '|' + (pkey || '') + '|' + v, open = admGrpOpen.get(key) !== false;
      return '<div class="adm-grp adm-sub adm-sub2 g-info' + (open ? ' open' : '') + '" data-grp="' + esc(key) + '">'
        + '<button type="button" class="adm-grp-head" aria-expanded="' + open + '">'
        + (sub === 'designer' || sub === 'party' ? (none(v) ? '<i class="gd" aria-hidden="true"></i>' : '<span class="ap-ic ava g-av">' + ctrAvaIn(v) + '</span>') : '<i class="gd" aria-hidden="true"></i>')
        + '<span class="g-tx"><b>' + esc(v) + '</b></span><span class="gn">' + toFa(l.length) + ' مورد</span><span class="grp-ar" aria-hidden="true">' + (open ? '▴' : '▾') + '</span></button>'
        + '<div class="adm-grp-body">' + inner(l) + '</div></div>'; }).join('') + '</div>';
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
    const amtVal = r => { const v = kind === 'statement' ? amtNum(pick(r,AD.sAmount)) : kind === 'contract' ? amtNum(pick(r,AD.cAmount)) : 0; return v || null; };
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
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-afrsh]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    try{ openShare(b.dataset.t, '', '', b.dataset.p, b.dataset.f); }catch(err){}
  }, true);
  /* یک شکل برای دکمهٔ دانلود همه‌جا: آیکون، نوع فایل (PDF، DWG…) و اگر چندتاست، شمارش */
  /* دکمهٔ فایل: بی‌نوشته؛ هر قالب معروف آیکون و رنگ خودش را دارد
     (PDF، اکسل، ورد، عکس، نقشهٔ CAD، فشرده، ویدیو، پاورپوینت). بقیه
     همان علامت دانلود. نام فایل در راهنمای دکمه می‌ماند. */
  /* نشان قالب فایل: مربع گرد کم‌رنگ با نقش ساده، کنارش فلش دانلود باریک */
  const DLF_I = {
    pdf: {c:'#e0463a', p:'<path d="M7.9 16.6c2-2.7 3.4-6.1 3.7-9.3.6 3.3 2.5 5.7 4.7 6.7-3.1-.3-6 .6-8.4 2.6z"/>'},
    xls: {c:'#1d8f50', p:'<path d="M8.6 7.6l6.8 8.8M15.4 7.6l-6.8 8.8"/>'},
    doc: {c:'#2c6bd6', p:'<path d="M6.9 8l1.9 8.2 2.3-6.2 2.3 6.2L15.3 8"/>'},
    ppt: {c:'#d75b25', p:'<path d="M9.6 16.6V7.4h3.3a2.8 2.8 0 010 5.6H9.6"/>'},
    img: {c:'#1f8a84', p:'<circle cx="9.3" cy="9" r="1.4" fill="#fff" stroke="none"/><path d="M6.2 16.8l3.9-4.3 2.6 2.6 1.9-1.9 3.2 3.6z" fill="#fff" stroke="none"/>'},
    cad: {c:'#5f4fc0', p:'<rect x="6.4" y="6.4" width="11.2" height="11.2" rx="1.2"/><path d="M12.4 6.4v4.4M12.4 10.8h5.2M6.4 13.4h2.6"/><path d="M9 13.4a3 3 0 013 3v1.2" stroke-dasharray="1.6 1.4"/>'},
    zip: {c:'#b07a12', p:'<path d="M12 5.2h1.7M10.3 7.1H12M12 9h1.7M10.3 10.9H12" stroke-width="1.5"/><rect x="10.3" y="12.7" width="3.4" height="4.6" rx="1.2"/><path d="M12 14.6v1" stroke-width="1.3"/>'},
    vid: {c:'#5257cc', p:'<path d="M10 8.2v7.6l6.3-3.8z" fill="#fff"/>'},
    any: {c:'#8a9099', p:'<path d="M8.4 6.2h4.8l2.8 2.8v8.8H8.4z"/><path d="M13 6.2v3h3"/>'}
  };
  const DLF_ARROW = '<svg class="dla" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v10M8 11.5l4 4 4-4M6.5 19.5h11"/></svg>';
  const DLF_EXT = {pdf:'pdf', xls:'xls', xlsx:'xls', xlsm:'xls', csv:'xls', ods:'xls', doc:'doc', docx:'doc', odt:'doc', rtf:'doc',
    ppt:'ppt', pptx:'ppt', jpg:'img', jpeg:'img', png:'img', heic:'img', heif:'img', webp:'img', gif:'img', bmp:'img', tif:'img', tiff:'img',
    dwg:'cad', dxf:'cad', dwf:'cad', dwfx:'cad', swf:'cad', rvt:'cad', ifc:'cad', skp:'cad', zip:'zip', rar:'zip', '7z':'zip',
    mp4:'vid', mov:'vid', avi:'vid', mkv:'vid'};
  function dlcInner(L){
    const kinds = Array.from(new Set(L.map(a => DLF_EXT[String(a.ext || '').toLowerCase()] || '')));
    const k = kinds.length === 1 ? kinds[0] : '';
    const F = DLF_I[k] || DLF_I.any;
    /* نشان لوگووار: مربع گرد پررنگ با برق ملایم بالا و نقش سفید */
    return '<svg class="dlf" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="color:' + F.c + '">'
      + '<rect x="1.5" y="1.5" width="21" height="21" rx="6.2" fill="currentColor" stroke="none"/>'
      + '<path d="M1.5 9.5V7.7a6.2 6.2 0 016.2-6.2h8.6a6.2 6.2 0 016.2 6.2v1.8C18 7.6 6 7.6 1.5 9.5z" fill="#fff" fill-opacity=".16" stroke="none"/>'
      + F.p + '</svg>'
      + DLF_ARROW + (L.length > 1 ? '<em>' + toFa(L.length) + '</em>' : '');
  }
  function admDlBtnHtml(kind, r, cls){
    /* ردیف قرارداد اصلی در فهرست = فایل آخرین الحاقیه (سند جاری)؛ فایل اصل در ردیف خودش زیر گروه */
    let an = 0;
    if(kind === 'contract' && /\b(afr-dl|mi-dl)\b/.test(cls || '') && window.ctAddRows){
      const A = window.ctAddRows(r); for(const x of A){ const tx = admFilesTxt(kind, x); if(tx && attachList(tx).length){ r = x; an = window.ctAddNo(x); break; } } }
    const t = admFilesTxt(kind, r); if(!t) return '';
    const L = attachList(t); if(!L.length) return '';
    const tip = (an ? 'فایل الحاقیهٔ ' + toFa(an) + ' (آخرین) — ' : '') + (L.length === 1 ? 'نمایش و دانلود ' + L[0].name : 'نمایش و دانلود ' + toFa(L.length) + ' فایل');
    let ttl = ''; try{ ttl = (KIND_LABEL[kind] || '') + ' ' + (pick(r, AD[ADM_NO_KEYS[kind]] || []) || '') + (an ? ' — الحاقیهٔ ' + toFa(an) : ''); }catch(e){}
    return '<span class="dlc ' + cls + (an ? ' dlc-amd' : '') + '" role="button" tabindex="0" data-admdl="' + esc(L.map(a => a.full).join('\n')) + '" data-admttl="' + esc(ttl.trim()) + '" title="' + esc(tip) + '" aria-label="' + esc(tip) + '">'
      + dlcInner(L) + (an ? '<em class="dlc-an" title="فایل الحاقیهٔ ' + toFa(an) + ' (آخرین)">الحاقیه ' + toFa(an) + '</em>' : '') + '</span>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-admdl]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    /* اول پیش‌نمایش؛ دانلود (یک فایل یا همه) از نوار بالای همان پنجره */
    try{ const L = attachList(b.dataset.admdl); if(L.length) fvOpen(L, 0, b.dataset.admttl || ''); }catch(err){}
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
    const amt = v => v ? moneyFa(v) + ' ریال' + (function(){ try{ return ' (' + arToman(amtNum(v)) + ' تومان)'; }catch(e){ return ''; } })() : '';
    if(kind === 'statement'){
      L.push(hi, '', 'صورت وضعیت' + (no ? ' شمارهٔ ' + no : '') + (sRevRaw(r) && sRevRaw(r) !== '0' ? ' (اصلاحیهٔ ' + toFa(sRevRaw(r)) + ')' : '') + (g(AD.sName) ? ' — ' + g(AD.sName) : ''));
      if(g(AD.sCno)) L.push('شمارهٔ قرارداد: ' + toFa(g(AD.sCno)));
      if(g(AD.sAmount)) L.push('مبلغ: ' + amt(g(AD.sAmount)));
      if(g(AD.sDate)) L.push('تاریخ: ' + toFa(admDate(g(AD.sDate)) || g(AD.sDate)));
      L.push('', 'خواهشمند است پس از بررسی، نتیجه را اعلام فرمایید.');
    } else if(kind === 'contract'){
      L.push(hi, '', (ctIsInvoice(r) ? 'فاکتور' : 'قرارداد') + (no ? ' شمارهٔ ' + no : '') + (g(AD.cTitle) ? ' — ' + g(AD.cTitle) : '') + (g(AD.cAdd) ? ' (الحاقیهٔ ' + toFa(g(AD.cAdd)) + ')' : ''));
      if(g(AD.cAmount)) L.push('مبلغ: ' + amt(g(AD.cAmount)));
      if(g(AD.cStart)) L.push('تاریخ شروع: ' + toFa(admDate(g(AD.cStart)) || g(AD.cStart)));
      try{ const e = admDate(cEndRaw(r)); if(e) L.push('تاریخ اتمام: ' + toFa(e)); }catch(e){}
      L.push('', 'لطفاً پس از مطالعه، ملاحظات یا تأیید خود را اعلام فرمایید.');
    } else if(kind === 'letter'){
      L.push(hi, '', 'نامهٔ' + (no ? ' شمارهٔ ' + no : '') + (g(AD.lSubject) ? ' — موضوع: ' + g(AD.lSubject) : ''));
      if(g(AD.date)) L.push('تاریخ: ' + toFa(admDate(g(AD.date)) || g(AD.date)));
      L.push('', 'متن کامل نامه پیوست است.');
    } else if(kind === 'minute'){
      L.push(hi, '', 'صورتجلسهٔ' + (g(AD.mSubject) ? ' «' + g(AD.mSubject) + '»' : '') + (g(AD.mMeet) ? ' — مورخ ' + toFa(admDate(g(AD.mMeet)) || g(AD.mMeet)) : ''));
      if(g(AD.mText)) L.push('بند: ' + g(AD.mText));
      if(g(AD.mOwner)) L.push('مسئول انجام: ' + g(AD.mOwner));
      if(g(AD.mDate)) L.push('موعد اقدام: ' + toFa(admDate(g(AD.mDate)) || g(AD.mDate)));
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
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.afr[data-afrkind="letter"][data-afr]'); if(!b) return; const S0 = ltrSeenSet(); if(!S0.has(b.dataset.afr)){ S0.add(b.dataset.afr); ltrSeenStore(); b.classList.remove('unread'); } }, true);
  function ltrMailRow(r){
    const id = String(pick(r,AD.id) || ''), dir = ltrDirOf(r), inn = ltrIsIn(r), cc = ltrCcOf(r), un = ltrUnread(r);
    const party = admParty('letter', r) || '', no = pick(r,AD.lNo) || '', subj = pick(r,AD.lSubject) || 'بدون موضوع';
    const dt = normDate(String(pick(r,AD.lDate) || pick(r,AD.date) || '')) || '';
    const due = dueTracked(r) ? pick(r,AD.due) : ''; const dd = daysSince(due);
    let hot = false; try{ hot = admCardHot('letter', r); }catch(e){}
    const own = pick(r, AD_OWNER.letter) || '';
    const att = String(pick(r,AD.link) || '').split(/\n+/).filter(x => x.trim()).length;
    const ccChip = cc.length ? '<span class="lmr-cc" title="رونوشت: ' + esc(cc.join('، ')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 20h5v-2a3 3 0 00-5.4-1.8M9 20H2v-2a4 4 0 017.5-2M16 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>'
      + esc(cc.slice(0, 2).map(x => ccParse(x).label).join('، ')) + (cc.length > 2 ? ' <b>+' + toFa(cc.length - 2) + '</b>' : '') + '</span>' : '';
    const dueChip = (dd != null && !(admDoneState('letter', r).cls === 'ok' && dir === 'ارسالی'))
      ? '<span class="lmr-due' + (dd > 0 ? ' late' : dd >= -NEAR_DUE_DAYS ? ' near' : '') + '">' + (dd > 0 ? 'پاسخ ' + faDur(dd) + ' دیر' : dd === 0 ? 'پاسخ امروز' : 'پاسخ تا ' + faDur(-dd)) + '</span>' : '';
    return '<button type="button" class="afr lmr' + (un ? ' unread' : '') + (hot ? ' hot' : '') + (inn ? ' lin' : '') + '" data-afr="' + esc(id) + '" data-id="' + esc(id) + '" data-afrkind="letter">'
      + '<span class="lmr-av">' + (party ? '<span class="ava ctr-ava afr-pav" data-pav="' + esc(party) + '" aria-hidden="true">' + ctrAvaIn(party) + '</span>' : '<span class="lmr-av0"></span>')
      +   '<i class="lmr-dir ' + (dir === 'دریافتی' ? 'in' : 'out') + '" title="' + dir + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + (dir === 'دریافتی' ? 'M17 7L7 17M7 9v8h8' : 'M7 17L17 7M9 7h8v8') + '"/></svg></i></span>'
      + '<span class="lmr-m">'
      +   '<span class="lmr-l1"><b class="lmr-p">' + (dir === 'دریافتی' ? '<small>از</small> ' : '<small>به</small> ') + esc(party || 'بدون طرف') + '</b>'
      +     (no ? '<u class="lmr-no" dir="ltr">' + esc(window.noFa ? window.noFa(no) : toFa(no)) + '</u>' : '') + '<span class="lmr-dt">' + (dt ? esc(toFa(dt)) : '') + '</span></span>'
      +   '<span class="lmr-s">' + (un ? '<i class="lmr-new"></i>' : '') + esc(subj) + '</span>'
      +   '<span class="lmr-l3"><em class="lmr-sc ' + (inn ? 'in' : 'ex') + '">' + (inn ? 'درون‌سازمانی' : 'برون‌سازمانی') + '</em>' + ccChip
      +     (att ? '<span class="lmr-at" title="پیوست"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5l-7.8 7.8a5 5 0 01-7.1-7.1l8.1-8.1a3.3 3.3 0 014.7 4.7l-8.1 8.1a1.7 1.7 0 01-2.4-2.4l7.4-7.4"/></svg>' + toFa(att) + '</span>' : '')
      +     dueChip + (own ? '<span class="lmr-own">' + esc(own) + '</span>' : '') + '</span>'
      + '</span>'
      + '<i class="lmr-go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6l-6 6 6 6"/></svg></i>'
      + '</button>';
  }
  window.ltrMailRow = ltrMailRow;
  function admFastRow(kind, r){
    const id = String(pick(r,AD.id) || '');
    const no = (kind === 'statement') ? pick(r,AD.sNo)
             : (kind === 'contract')  ? pick(r,AD.cNo)
             : (kind === 'letter')    ? pick(r,AD.lNo)
             : (kind === 'design')    ? pick(r,AD.dNo) : pick(r,AD.mIdx);
    const rawTitle = (kind === 'design') ? dsTitle(r)
                   : (kind === 'statement') ? ((pick(r,AD.sName) || 'صورت وضعیت') + (sRevRaw(r) && sRevRaw(r) !== '0' ? ' · Rev ' + sRevRaw(r) : ''))
                   : (kind === 'contract')  ? (pick(r,AD.cTitle) || 'قرارداد')
                   : (kind === 'letter')    ? (pick(r,AD.lSubject) || 'نامه')
                   : mnTitleOf(r);   /* عنوان = متن بند؛ موضوع جلسه زیرش */
    const party  = admParty(kind, r) || '';
    const ctHead = kind === 'contract' && window.ctHeadReview ? window.ctHeadReview(r) : null;
    const review = ctHead ? ctHead.st : (kind === 'statement' || kind === 'contract')
      ? String((typeof effectiveReview === 'function' ? effectiveReview(r) : pick(r,AD.review)) || '') : '';
    const notify = admNotify(kind, r);
    const done   = admDoneState(kind, r);

    let hot = false;
    try{ hot = admCardHot(kind, r); }catch(e){}
    const due = (kind === 'minute') ? pick(r,AD.mDate)
              : (dueTracked(r) ? pick(r,AD.due) : '');
    const dd = daysSince(due);
    const warm = !hot && dd != null && dd >= -NEAR_DUE_DAYS && dd <= 0;
    const cls = (done.cls === 'ok' && !hot) ? 'done' : (hot ? 'hot' : (warm ? 'warm' : ''));

    /* عدد سمت چپ: اگر موعدی در جریان است، فاصله تا موعد؛ وگرنه
       مدت ماندن در مرحلهٔ فعلی. */
    let dTxt = '';
    if(dd != null && dd > 0) dTxt = faDur(dd) + ' گذشته';
    else if(dd != null) dTxt = faDur(Math.abs(dd)) + ' مانده';
    else{
      let sp = null;
      try{ sp = (kind === 'statement' || kind === 'contract') ? reviewSpan(kind, r) : null; }catch(e){}
      if(sp && sp.days != null) dTxt = toFa(sp.days) + ' روز';
    }

    let stCls = /^رد/.test(review) ? 'rv-bad'
      : (review === 'بررسی کارفرما') ? 'rv-emp'
      : (/^تأیید/.test(review) || review === 'تایید شده') ? 'rv-ok' : '';
    let stTxt = review || notifyLabel(notify) || done.label || '';
    if(ctHead && stTxt) stTxt = 'الحاقیه ' + toFa(ctHead.n) + ' · ' + stTxt;
    if(kind === 'letter'){ try{ stTxt = ltrIsIn(r) ? 'درون‌سازمانی' : 'برون‌سازمانی'; }catch(e){} }
    if(kind === 'minute'){
      const dn = mnDone(r);
      stTxt = dn ? 'انجام شد' : 'در جریان'; stCls = dn ? 'rv-ok' : '';
      if(dn) dTxt = '';
    }
    /* قرارداد گذشته از تاریخ اتمام (با الحاقیه‌های تمدید) و هنوز «اعلام تکمیل» نشده: ستون وضعیت «منقضی» */
    let ctExp = null;
    if(kind === 'contract'){ try{ const S = window.ctrEndState && window.ctrEndState(r); if(S && S.over > 0 && !S.done && !admFinishedCt(r)) ctExp = S; }catch(e){} }
    if(ctExp && (!review || review === 'تایید شده' || review === RV_PAID || /^تأیید/.test(review))){ stTxt = 'منقضی · ' + toFa(ctExp.over) + ' روز'; stCls = 'rv-bad'; }
    /* سند طراحی: وضعیت خودِ مدرک و این‌که الان دست کیست و چند روز */
    if(kind === 'design'){
      try{
        const rv = dsRevsOf(r), c = rv[rv.length - 1], L = (c.log || []).filter(x => x && x.st), st = L.length ? L[L.length - 1].st : (pick(r,AD.dStatus) || '');
        const tn = st ? dsTone(st) : '';
        stTxt = st ? ((DS_CODE[st] ? DS_CODE[st] + ' · ' : '') + st) : 'بدون گردش';
        stCls = tn === 'ok' ? 'rv-ok' : tn === 'bad' ? 'rv-bad' : tn === 'ext' ? 'rv-emp' : '';
        const hn = dsHolderNow(r);
        if(hn && !(dd != null && dd > 0)) dTxt = 'نزد ' + (hn.side === 'in' ? 'داخل' : (dsSideOf(hn.side) || {}).t || '') + (hn.days != null ? ' · ' + toFa(hn.days) + ' روز' : '');
        else if(st && dsDone(st)) dTxt = '';
      }catch(e){}
    }

    const rvWho = (review === 'بررسی داخلی' || review === 'رد داخلی')
      ? reviewersOf(ctHead ? ctHead.row : r) : [];
    const dn = rvWho.length ? reviewersDoneOf(ctHead ? ctHead.row : r) : null;

    /* رنگ هر سطر و کپسول از مرحلهٔ فعلی: تنظیم، داخلی، پیمانکار، کارفرما، تأیید، پرداخت، رد */
    const tn = !stTxt ? 'mu' : /^رد|اصلاح|^منقضی/.test(stTxt) ? 'bad' : /پرداخت|تسویه/.test(stTxt) ? 'pay' : /تأیید|تایید|انجام شد|برای اجرا|برون‌سازمانی|درون‌سازمانی/.test(stTxt) ? 'ok'
      : /کارفرما|مشاور/.test(stTxt) ? 'emp' : /پیمانکار/.test(stTxt) ? 'ctr' : /داخلی|بررسی/.test(stTxt) ? 'in' : /تنظیم/.test(stTxt) ? 'draft' : 'mu';
    let unr = false; if(kind === 'letter'){ try{ unr = !!(window.ltrUnread && window.ltrUnread(r)); }catch(e){} }
    return '<button type="button" class="afr tn-' + tn + ' ' + cls + (unr ? ' unread' : '') + '" data-afr="' + esc(id) + '" '
      + 'data-id="' + esc(id) + '" data-afrkind="' + esc(kind) + '">'
      + '<span class="afr-dot"></span>'
      + '<span class="afr-ttl" title="' + esc((no ? window.noFa(no) + ' — ' : '') + rawTitle) + '">' + '<span class="afr-l1">' + (no ? '<u' + (/[A-Za-z]/.test(String(no)) ? ' class="cd" dir="ltr"' : '') + '>' + esc(window.noFa(no)) + '</u>' : '') + '<span class="afr-tt">' + esc(rawTitle) + '</span></span>'
      +   (function(){ let tg = ''; tg = (function(){ try{
            /* نشان‌های فهرست: ویرایش جاری سند طراحی، الحاقیهٔ قرارداد، قرارداد منقضی */
            if(kind === 'design'){ const R = dsRevsOf(r), c = R[R.length - 1]; return '<em class="afr-tg rvn" title="ویرایش جاری">Rev ' + esc(toFa(String((c && c.rev) || pick(r,AD.dRev) || '0'))) + (R.length > 1 ? '<small>/' + toFa(R.length) + '</small>' : '') + '</em>'; }
            if(kind === 'contract' && pick(r,AD.cAdd)) return '<em class="afr-tg ad">الحاقیه ' + esc(toFa(pick(r,AD.cAdd))) + '</em>';
            if(kind === 'contract'){ try{ const T = window.ctTotalAmt(r), E = window.cctEndOf(r); const bits = []; if(T.n && T.add) bits.push('مبلغ با الحاقیه‌ها ' + arToman(T.total) + ' تومان'); if(E && E.by && E.end) bits.push('اتمام ' + toFa(E.end)); /* شمارهٔ آخرین الحاقیه روی ردیف اصل قرارداد */ const lt = !T.self && T.last ? '<em class="afr-tg adn" title="' + toFa(T.n) + ' الحاقیه ثبت شده">آخرین الحاقیه: ' + toFa(T.last) + '</em>' : ''; if(bits.length || lt) return lt + (bits.length ? '<em class="afr-tg ad" title="' + toFa(T.n) + ' الحاقیه">' + esc(bits.join(' · ')) + '</em>' : ''); }catch(e){} }
            if(kind === 'statement' && !isPaid(r)){ try{ stqEnsure(); }catch(e){} const q = stqOf(r); if(q && q.over) return '<em class="afr-tg stq" title="مبلغ درخواستی ' + esc(rcMoney(q.claim)) + ' تومان؛ متره‌شده ' + esc(rcMoney(q.meas)) + ' تومان">بیش از متره ' + esc(toFa(q.pct)) + '٪</em>'; }
            /* «منقضی» در عنوان حذف شد؛ فقط ستون وضعیت آن را نشان می‌دهد */

          }catch(e){} return ''; })();
          /* طبقه و محل صورت وضعیت و قرارداد */
          if(kind === 'statement' || kind === 'contract'){ try{ const lc = docLocOf(kind, r); if(lc) tg += '<em class="afr-tg loc" title="طبقه و محل"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/></svg>' + esc(lc.length > 40 ? lc.slice(0, 38) + '…' : lc) + '</em>'; }catch(e){} }
          /* نامه — درون‌سازمانی و رونوشت */
          /* نامه — همان ردیف مشترک فهرست‌ها؛ جهت، دامنه، رونوشت (شخص/تیم/شرکت) و «تازه» به شکل برچسب‌های همیشگی */
          if(kind === 'letter'){ try{ const dir = ltrDirOf(r), cc = ltrCcOf(r);
            const un = window.ltrUnread && window.ltrUnread(r);
            tg = (un ? '<em class="afr-tg lnew">تازه</em>' : '')
              + '<em class="afr-tg ldir ' + (dir === 'دریافتی' ? 'in' : 'out') + '">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (dir === 'دریافتی' ? 'M17 7L7 17M7 9v8h8' : 'M7 17L17 7M9 7h8v8') + '"/></svg>' + (dir === 'دریافتی' ? 'دریافتی' : 'ارسالی') + '</em>'
              + (cc.length ? '<em class="afr-tg lcc" title="رونوشت: ' + esc(cc.join('، ')) + '">رونوشت: ' + esc(cc.slice(0, 2).map(x => window.ccParse ? window.ccParse(x).label : x).join('، ')) + (cc.length > 2 ? ' +' + toFa(cc.length - 2) : '') + '</em>' : '') + tg; }catch(e){} }
          /* صورتجلسه — متن بند زیر موضوع */
          if(kind === 'minute'){ const sj = String(pick(r,AD.mSubject) || '').trim(), tx = String(pick(r,AD.mText) || '').trim(), ix = pick(r,AD.mIdx);
            if(sj && tx && tx !== sj) tg = '<em class="afr-tg mcl" title="' + esc(sj) + '">' + (ix ? 'بند ' + esc(toFa(ix)) + ' · ' : '') + esc(sj.length > 70 ? sj.slice(0, 68) + '…' : sj) + '</em>' + tg; }
          /* صورت وضعیت: شمارهٔ قرارداد در فهرست */
          if(kind === 'statement'){ const cn = String(pick(r,AD.sCno) || '').trim(); if(cn) tg = '<em class="afr-tg cno" title="شمارهٔ قرارداد"' + (/[A-Za-z]/.test(cn) ? ' dir="ltr"' : '') + '>' + esc(/[A-Za-z]/.test(cn) ? toEn(cn) : toFa(cn)) + '</em>' + tg; }
          return tg ? '<span class="afr-l2">' + tg + '</span>' : ''; })()
      +   '</span>'
      /* ستون‌ها همیشه ساخته می‌شوند (حتی خالی) تا جای روز/دانلود/اشتراک در همهٔ سطرها یکی بماند */
      + '<span class="afr-party">' + (party ? '<span class="ava ctr-ava afr-pav" data-pav="' + esc(party) + '" aria-hidden="true">' + ctrAvaIn(party) + '</span>' : '') + '<span class="afr-pn">' + esc(party) + '</span></span>'
      + '<span class="afr-meta">'
      + '<span class="afr-st' + (stTxt ? ' ' + stCls + ' tn-' + tn : ' nil') + '">' + (stTxt ? '<i></i>' : '') + esc(stTxt) + '</span>'
      /* ستون مسئول: مسئول پرونده (عکس و نام)؛ در بررسی داخلی، عکس بررسی‌کننده‌ها کنارش */
      + '<span class="afr-ava afr-own">' + (function(){ const ow = String(pick(r, AD_OWNER[kind] || ['مسئول']) || '').trim(), xh = admExtHolder(kind, r);
          if(xh) return avatarHtml(xh, '', true) + '<span class="afr-onm" title="' + esc('سند نزد ' + xh + ' است' + (ow ? '؛ پیگیری: ' + ow : '')) + '">نزد ' + esc(xh.replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '')) + '</span>';
          /* در بررسی داخلی، مسئول = بررسی‌کننده‌ای که هنوز نظر نداده (نه مسئول ثابت سند) */
          if(review === 'بررسی داخلی' && rvWho.length){ const pend = rvWho.filter(n => !(dn && dn.has(nameKey(n)))); if(pend.length){ const f = pend[0];
            return avatarHtml(f, '', true) + '<span class="afr-onm" title="' + esc('منتظر بررسی: ' + pend.join('، ') + (ow ? '؛ مسئول سند: ' + ow : '')) + '">' + esc(f.replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '')) + (pend.length > 1 ? ' <i class="afr-more">+' + toFa(pend.length - 1) + '</i>' : '') + '</span>'; } }
          return (ow ? avatarHtml(ow, '', true) + '<span class="afr-onm">' + esc(ow.replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '')) + '</span>' : '')
            ; })()
      + '</span>'
      + '<span class="afr-date">' + esc(admRowDate(kind, r)).replace(/ ([۰-۹]{4})$/, ' <i>$1</i>') + '</span>'
      + '<span class="afr-d">' + esc(dTxt) + '</span>'
      + '<span class="afr-dls">' + admDlBtnHtml(kind, r, 'afr-dl') + '</span>'
      + (function(){ try{ return '<span class="afr-sh" role="button" tabindex="0" title="اشتراک‌گذاری" aria-label="اشتراک‌گذاری" data-afrsh="1"'
          + ' data-t="' + esc(arTitleOf(kind, r)) + '" data-f="' + esc(admFilesTxt(kind, r) || '') + '" data-p="' + esc(admParty(kind, r) || '') + '"></span>'; }catch(e){ return ''; } })()
      + '</span>'
      + '<span class="afr-ar">›</span>'
      + '</button>'
      + '<div class="afr-body tn-' + tn + '" data-afrbody="' + esc(id) + '"></div>';
  }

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
    const info = '<div class="mn4-line">' + [fol ? 'پیگیری: <b>' + esc(fol) + '</b>' : '', pick(r,AD.mDate) ? 'تا ' + esc(toFa(admDate(pick(r,AD.mDate)))) : '', cat].filter(Boolean).join('<i></i>') + '</div>';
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
        +     '<svg class="mn3-ch" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>'
        +   '</span>'
        + '</button>'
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
      +   '<span class="mn2-ic">' + ADM_SEC_ICON.minute + '</span>'
      +   '<div class="mn2-t"><h4 class="adm-title">' + esc(mTitle) + '</h4>'
      +     '<small><span>صورتجلسه' + (cat0 ? ' ' + esc(cat0) : '') + '</span>' + (meet ? '<i></i><span>' + esc(admDate(meet)) + '</span>' : '')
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
      +   (nextDue ? '<div class="mn3-kv"><u>اقدام بعدی</u><b>' + esc(admDate(nextDue)) + '</b></div>' : '')
      +   '<div class="mn3-kv"><u>انجام‌شده</u><b>' + toFa(doneN) + ' از ' + toFa(total) + ' بند</b></div>'
      +   (pick(first,AD.link) ? '<div class="mn3-kv"><u>پیوست</u><b>' + attachChipsHtml(pick(first,AD.link), 4) + '</b></div>' : '')
      + '</div></details>'
      + '</div>';
  }

  /* نشان هر دستهٔ اداری، کنار عنوانش */
  const ADM_SEC_ICON = {
    design: DESIGN_ICON_SVG,
    statement:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
      + 'stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M6 3h9l5 5v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"/>'
      + '<path d="M14 3v6h6"/><path d="M9 14h6M9 17h4"/></svg>',
    contract:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
      + 'stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M4 6h16v13a1 1 0 01-1 1H5a1 1 0 01-1-1z"/><path d="M4 6l3-3h10l3 3"/>'
      + '<path d="M8 12h8M8 16h5"/></svg>',
    minute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
      + 'stroke-linecap="round" stroke-linejoin="round">'
      + '<circle cx="9" cy="8" r="2.4"/><circle cx="16" cy="9" r="2"/>'
      + '<path d="M4 19c0-2.6 2.2-4.5 5-4.5s5 1.9 5 4.5"/>'
      + '<path d="M15 19c0-1.9 1.2-3.4 3-3.9"/></svg>',
    letter:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
      + 'stroke-linecap="round" stroke-linejoin="round">'
      + '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/></svg>',
    chore:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
      + 'stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M4 7h16M4 12h16M4 17h10"/><path d="M18 16l1.6 1.6L23 14"/></svg>'
  };

  const ADM_ICON = {
    down:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
         + 'stroke-linecap="round" stroke-linejoin="round">'
         + '<path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>',
    edit:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
         + 'stroke-linecap="round" stroke-linejoin="round">'
         + '<path d="M12 20h9"/><path d="M16.8 3.7a2.1 2.1 0 013 3L7.5 19l-4.1 1.1L4.5 16z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
         + 'stroke-linecap="round" stroke-linejoin="round">'
         + '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/>'
         + '<path d="M6 7l1 13a2 2 0 002 2h6a2 2 0 002-2l1-13"/><path d="M9 7V4h6v3"/></svg>',
    pay:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
         + 'stroke-linecap="round" stroke-linejoin="round">'
         + '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.3l2.4 2.4 4.6-4.9"/></svg>',
    bell:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
         + 'stroke-linecap="round" stroke-linejoin="round">'
         + '<path d="M18 8a6 6 0 10-12 0c0 6-2 7-2 7h16s-2-1-2-7"/>'
         + '<path d="M13.7 20a2 2 0 01-3.4 0"/></svg>',
    hash:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
         + 'stroke-linecap="round" stroke-linejoin="round">'
         + '<path d="M9 3L7 21M17 3l-2 18M3.5 8.5h17M3 15.5h17"/></svg>',
    party: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
         + 'stroke-linecap="round" stroke-linejoin="round">'
         + '<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M10 21v-5h4v5"/></svg>'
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
      + (o.live ? '<span class="rfb-go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6l-6 6 6 6"/></svg></span>' : '');
    return '<span class="chip-set rfb sc-one t-' + tone + '">'
      + (o.live
          ? '<button type="button" class="rfb-main" data-fast="' + o.what + '" data-fid="' + esc(o.id) + '" data-fkind="' + o.kind + '" title="برای تغییر کلیک کنید">' + inner + '</button>'
          : '<span class="rfb-main">' + inner + '</span>')
      + '</span>';
  }

