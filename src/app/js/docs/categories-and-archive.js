  /* ====== سنجاق در فهرست اسناد ======
     هر دسته‌ای که سنجاق شود بالای فهرست می‌آید؛ روی همین دستگاه می‌ماند. */
  const ADM_PIN_KEY = 'siteLogM.admPins.v1';
  const admPins = () => { try{ return JSON.parse(localStorage.getItem(ADM_PIN_KEY) || '[]') || []; }catch(e){ return []; } };
  const ADM_PIN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>';
  function ADM_PIN_BTN(k){ return '<button type="button" class="acat-pin" data-admpin="' + k + '" title="سنجاق به بالای فهرست" aria-label="سنجاق">' + ADM_PIN_SVG + '</button>'; }
  function admPinApply(){
    const box = document.getElementById('admCats'); if(!box) return;
    const P = admPins(), rows = Array.from(box.querySelectorAll(':scope > .acat'));
    rows.forEach((r, i) => { if(r.dataset.ord == null) r.dataset.ord = i; });
    rows.sort((a, b) => { const pa = P.indexOf(a.dataset.admcat), pb = P.indexOf(b.dataset.admcat);
      return ((pa < 0 ? 1e3 : pa) - (pb < 0 ? 1e3 : pb)) || (+a.dataset.ord - +b.dataset.ord); });
    rows.forEach(r => { const on = P.indexOf(r.dataset.admcat) !== -1; r.classList.toggle('pinned', on); const b = r.querySelector('.acat-pin'); if(b){ b.classList.toggle('on', on); b.title = on ? 'برداشتن سنجاق' : 'سنجاق به بالای فهرست'; } box.appendChild(r); });
  }
  window.admPinApply = admPinApply;
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#admCats [data-admpin]'); if(!b) return;
    e.stopPropagation(); e.preventDefault();
    window.starToggle('a', b.dataset.admpin);
  }, true);
  document.addEventListener('starchange', e => { if(e.detail && e.detail.sec === 'a') try{ admPinApply(); }catch(er){} });
  function renderAdminSkeleton(){
    const box = document.getElementById('adminView');
    { const vb = document.getElementById('admViewBar'); if(vb && box.contains(vb)) box.parentNode.insertBefore(vb, box); }
    box.innerHTML = '<div id="admPendingBar"></div><div class="jump-bar" id="admJumpBar"></div>'
      + '<div class="ds-hub-slot"></div>'
      + '<div class="adm-cats" id="admCats" role="tablist" aria-label="دسته‌های دفتر فنی">'
      /* «فعالیت عمومی» دیگر جزو اسناد نیست (کاشی، لانچر، نوار پرش) */
      + ADM_ORDER.map(k => {
          const lb = k === 'chore' ? 'فعالیت عمومی' : KIND_LABEL[k];
          const ic = k === 'chore'
            ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4a1 1 0 001 1h3l5 4V5L8 9H5a1 1 0 00-1 1z"/><path d="M17.5 8.5a5 5 0 010 7"/></svg>'
            : (ADM_SEC_ICON[k] || '');
          return '<div class="acat c-' + k + '" data-admcat="' + k + '" role="tab" tabindex="0">'
            + '<span class="acat-ic">' + ic + '</span>'
            + '<span class="acat-tx"><b>' + lb + '</b><small data-acsub="' + k + '">…</small></span>'
            + '<span class="acat-last" data-aclast="' + k + '"></span>'
            + '<span class="acat-n" data-acn="' + k + '">…</span>'
            + '<button type="button" class="acat-add" data-admquick="' + k + '" title="ثبت ' + lb + ' تازه" aria-label="ثبت ' + lb + ' تازه">+</button>'
            + ADM_PIN_BTN(k) + '</div>';
        }).join('')
      + '<div class="acat c-all" data-admcat="all" role="tab" tabindex="0">'
      +   '<span class="acat-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M3 14.5h18M8.5 9.5V20M14.5 9.5V20"/></svg></span>'
      +   '<span class="acat-tx"><b>همهٔ اسناد</b><small>جدول جامع همهٔ انواع</small></span>'
      +   '<span class="acat-last"></span><span class="acat-n" data-acn="all">…</span>' + ADM_PIN_BTN('all') + '</div>'
      /* ترنسمیتال — بخش جدای اسناد (همهٔ ارسال‌های رسمی مدارک)؛ در آرشیو هم زبانه دارد */
      + '<div class="acat c-trn" data-admcat="trn" role="tab" tabindex="0">'
      +   '<span class="acat-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></svg></span>'
      +   '<span class="acat-tx"><b>ترنسمیتال</b><small data-acsub="trn">ارسال رسمی مدارک</small></span>'
      +   '<span class="acat-last"></span><span class="acat-n" data-acn="trn">…</span>'
      +   '<button type="button" class="acat-add" data-arctrnnew="1" title="ترنسمیتال تازه" aria-label="ترنسمیتال تازه">+</button>' + ADM_PIN_BTN('trn') + '</div>'
      + '<div class="acat c-archive" data-admcat="archive" role="tab" tabindex="0">'
      +   '<span class="acat-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9.5a1.5 1.5 0 001.5 1.5h11a1.5 1.5 0 001.5-1.5V9M10 13h4"/></svg></span>'
      +   '<span class="acat-tx"><b>آرشیو</b><small data-acsub="archive">همهٔ فایل‌ها و فرم‌ها</small></span>'
      +   '<span class="acat-last"></span><span class="acat-n" data-acn="archive">…</span>' + ADM_PIN_BTN('archive') + '</div>'
      + '</div>'
      + admExportBarHtml()
      + '<section class="adm-sec adm-chore" id="secAdmchore">'
      +   '<button type="button" class="adm-sec-head">'
      +     '<span class="adm-sec-dot"></span>'
      +     '<h3>فعالیت عمومی</h3>'
      +     '<span class="n" id="choreCount">…</span>'
      +     '<span class="sec-ar">▾</span>'
      +   '</button>'
      +   '<div class="adm-sec-body">'
      +     choreBoxHtml()
      +     '<div class="adm-list" id="choreBody">'
      +     '<div class="empty" style="margin:10px 0 4px;">در حال دریافت…</div></div>'
      +   '</div>'
      + '</section>'
      + '<section class="adm-sec adm-all" id="secAdmall"><button type="button" class="adm-sec-head"><span class="adm-sec-dot"></span><h3>همهٔ اسناد</h3><span class="sec-ar">▾</span></button>'
      +   '<div class="adm-sec-body"><div id="allBody"><div class="empty" style="margin:10px 0 4px;">در حال آماده‌سازی…</div></div></div></section>'
      + '<section class="adm-sec adm-archive" id="secAdmarchive"><button type="button" class="adm-sec-head"><span class="adm-sec-dot"></span><h3>آرشیو</h3><span class="sec-ar">▾</span></button>'
      +   '<div class="adm-sec-body"><div id="arcBody"><div class="empty" style="margin:10px 0 4px;">در حال آماده‌سازی…</div></div></div></section>'
      + '<section class="adm-sec adm-trn" id="secAdmtrn"><button type="button" class="adm-sec-head"><span class="adm-sec-dot"></span><h3>ترنسمیتال</h3><span class="sec-ar">▾</span></button>'
      +   '<div class="adm-sec-body"><div id="trnBody"><div class="empty" style="margin:10px 0 4px;">در حال آماده‌سازی…</div></div></div></section>'
      + ADM_ORDER.map(k =>
          '<section class="adm-sec adm-'+k+'" id="secAdm'+k+'">'
          + '<button type="button" class="adm-sec-head">'
          +   '<span class="adm-sec-badge">' + (ADM_SEC_ICON[k] || '') + '</span>'
          +   '<h3>'+KIND_LABEL[k]+'</h3>'
          +   '<span class="n last-no" id="admLast-'+k+'"></span>'
          +   '<span class="n" id="admCount-'+k+'">…</span>'
          +   '<span class="sec-ar">▾</span>'
          + '</button>'
          + '<div class="adm-sec-body">'
          +   admNewFormHtml(k)
          +   '<div class="adm-list" id="admList-'+k+'">'
          +   '<div class="empty" style="margin:10px 0 4px;">در حال دریافت موارد ثبت‌شده...</div></div>'
          + '</div></section>').join('');
    const bar = document.getElementById('admJumpBar');
    bar.innerHTML = '<button type="button" class="mini" data-jumpadm="secAdmchore">'
      + '<span class="jlbl">فعالیت عمومی</span></button>'
      + ADM_ORDER.map(k =>
      '<button type="button" class="mini" data-jumpadm="secAdm'+k+'">'
      + '<span class="jlbl">'+KIND_LABEL[k]+'</span></button>').join('');
    spySections(ADM_ORDER.map(k => document.getElementById('secAdm'+k)).filter(Boolean), bar);

    // باز و بستهٔ دسته‌های اداری — پیش‌فرض همه بسته‌اند
    box.querySelectorAll('.adm-sec > .adm-sec-head').forEach(h => {
      h.addEventListener('click', ev => {
        // کلیک روی دایرهٔ هشدار، به‌جای باز و بسته کردن، به مورد می‌برد
        if(ev.target.closest('[data-secjump]')){
          ev.stopPropagation();
          jumpToSectionAlert(h.parentElement);
          return;
        }
        const sec = h.parentElement;
        const open = sec.classList.toggle('open');
        const ar = h.querySelector('.sec-ar');
        if(ar) ar.textContent = open ? '▴' : '▾';
        // فقط یک دسته در هر لحظه باز می‌ماند
        if(open){
          box.querySelectorAll('.adm-sec.open').forEach(other => {
            if(other === sec) return;
            other.classList.remove('open');
            const oa = other.querySelector('.adm-sec-head .sec-ar');
            if(oa) oa.textContent = '▾';
          });
        }
        if(open && sec.id === 'secAdmchore') loadChoreList();
      });
    });

    wireChoreBox();
    admSetCat(admCat, true);
    try{ admHomeSet(admHome.on); }catch(e){}
  }

  /* ====== دسته‌های اداری ======
     به‌جای پنج پنجرهٔ روی هم که باید یکی‌یکی باز می‌شدند، بالای صفحه
     کارت هر دسته با تعداد و موارد باز هست؛ با لمس هر کارت فقط همان
     دسته نشان داده می‌شود. جست‌وجو و فیلتر همهٔ دسته‌ها را با هم
     می‌گردند. دکمهٔ + هر کارت مستقیم فرم ثبت همان دسته را باز می‌کند. */
  let admCat = 'statement';
  try{ const c0 = localStorage.getItem(pjLs('admCat')); if(c0) admCat = c0; }catch(e){}
  /* نوار پرش دفتر فنی: بعد از دسته‌ها، زیرگروه‌های دستهٔ باز (مثلاً در صورت وضعیت و
     قرارداد: در حال تنظیم، درون‌سازمانی، برون‌سازمانی …) تا مثل بقیهٔ برگه‌ها با
     اسکرول روشن شوند و از هر جای صفحه بشود به گروه دیگر پرید */
  function admSubJump(){
    const bar = document.getElementById('admJumpBar'); if(!bar) return;
    bar.querySelectorAll('.jb-sub, .jb-sep').forEach(x => x.remove());
    const k = (typeof admCat !== 'undefined' && admCat) || '';
    const list = document.getElementById('admList-' + k); if(!list) return;
    const grps = Array.from(list.querySelectorAll('.adm-grp')).filter(g => !g.parentElement.closest('.adm-grp'));
    if(grps.length < 2) return;
    grps.forEach((g, i) => { if(!g.id) g.id = 'admG-' + k + '-' + i; });
    bar.insertAdjacentHTML('beforeend', '<span class="jb-sep" aria-hidden="true"></span>' + grps.map(g => {
      const t = (g.querySelector(':scope > .adm-grp-head .g-tx b, :scope > .adm-grp-head .mtg-t b') || {}).textContent || '';
      const n = (g.querySelector(':scope > .adm-grp-head .gn') || {}).textContent || '';
      return '<button type="button" class="mini jb-sub" data-jumpadm="' + esc(g.id) + '"><span class="jlbl">' + esc(t) + (n ? ' <u>' + esc(n.replace(/\s*مورد/, '')) + '</u>' : '') + '</span></button>';
    }).join(''));
  }
  /* ====== آرشیو دفتر فنی ======
     «فایل‌ها»: همهٔ پیوست‌های اسناد دفتر فنی در یک فهرست، با جست‌وجو و فیلتر
     نوع سند و نوع فایل؛ هر فایل دانلود می‌شود و سندش باز می‌شود.
     «فرم‌ها»: کتابخانهٔ فرم‌های خام (مجوز کار، چک‌لیست، درخواست…) که کسی که اجازهٔ
     ثبت در دفتر فنی دارد بارگذاری می‌کند؛ در lists با نوع «فرم آرشیو». */
  const ARC_FORM_KIND = 'فرم آرشیو';
  const ARC_GROUPS = ['اجرایی', 'ایمنی', 'کیفیت', 'اداری و قراردادی', 'مالی', 'سایر'];
  const arc = {tab: 'files', q: '', k: '', t: '', n: 60, forms: [], add: false, v: (function(){ try{ return localStorage.getItem('siteLogM.arcView') || 'list'; }catch(e){ return 'list'; } })()};
  const ARC_TYPES = [['', 'همه'], ['pdf', 'PDF'], ['img', 'تصویر'], ['xls', 'اکسل'], ['doc', 'ورد'], ['cad', 'نقشه'], ['zip', 'فشرده']];
  function arcFormsLoad(lists){
    arc.forms = ((lists && lists[ARC_FORM_KIND]) || []).map(v => { try{ const o = JSON.parse(v); o.__raw = v; return o; }catch(e){ return null; } }).filter(o => o && o.t && o.f);
    arc.gen = ((lists && lists[ARC_GEN_KIND]) || []).map(v => { try{ const o = JSON.parse(v); o.__raw = v; return o; }catch(e){ return null; } }).filter(o => o && o.t);
  }
  /* «اسناد عمومی»: هر مدرک دیگری که سند دفتر فنی نیست — مدارک پیمانکار، بیمه، ضمانت‌نامه، مجوز، گواهی…
     با عنوان، نوع، طرف (پیمانکار یا شخص)، تاریخ، شرح و پیوست. در lists با نوع «سند عمومی». */
  const ARC_GEN_KIND = 'سند عمومی';
  /* اسناد عمومی هر طرف در کارت همان طرف (بیمه، ضمانت‌نامه، مجوز، …)؛ فایل‌ها در نمایشگر سایت */
  window.arcGenFor = name => { try{
    const k = normName(ctrCanon(name)); const L = (arc.gen || []).filter(f => f.p && normName(ctrCanon(f.p)) === k).sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')));
    if(!L.length) return '';
    const I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/></svg>';
    return '<section class="ctg"><div class="ctg-h"><b>اسناد عمومی</b><em>' + toFa(L.length) + '</em><button type="button" class="ctg-all" data-ctgall="' + esc(name) + '">همه در آرشیو ›</button></div><div class="ctg-l">'
      + L.slice(0, 12).map(f => { let A = []; try{ A = f.f ? attachList(f.f) : []; }catch(e){}
          return '<div class="ctg-c"' + (A.length ? ' data-fvl="' + esc(f.f) + '" data-fvtitle="' + esc(f.t) + '"' : '') + '><span class="ctg-ic">' + I + '</span><span class="ctg-tx"><b>' + esc(f.t) + '</b><small>' + esc([f.ty || 'سایر', f.d ? toFa(f.d) : ''].filter(Boolean).join(' · ')) + '</small>'
            + (f.nt ? '<i>' + esc(String(f.nt).slice(0, 120)) + '</i>' : '') + '</span>'
            + (A.length ? '<span class="ctg-fs">' + A.slice(0, 4).map((x, i) => '<button type="button" class="ctg-f" data-fv="' + i + '" title="' + esc(x.name) + '">' + esc(String(x.ext || 'فایل').toUpperCase()) + '</button>').join('') + (A.length > 4 ? '<i>+' + toFa(A.length - 4) + '</i>' : '') + '</span>' : '<span class="ctg-nf">بی‌فایل</span>')
            + '</div>'; }).join('') + '</div>' + (L.length > 12 ? '<small class="ctg-more">' + toFa(L.length - 12) + ' سند دیگر در آرشیو</small>' : '') + '</section>';
  }catch(e){ return ''; } };
  /* فقط دکمهٔ «ثبت سند عمومی»؛ کادر تخصص (.ctg-in) هم data-ctgnew دارد و کلیک رویش به آرشیو می‌برد */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button[data-ctgnew]'); if(!b) return; e.preventDefault(); const n = b.dataset.ctgnew;
    try{ const m = document.getElementById('ctcModal'); if(m){ m.hidden = true; document.body.style.overflow = ''; document.body.classList.remove('ctc-open'); } }catch(er){}
    try{ switchTab('admin'); window.lndOff && window.lndOff(); admSetCat('archive'); }catch(er){} arc.tab = 'gen'; arc.gadd = true; arc.q = ''; arcRender();
    setTimeout(() => { const i = document.querySelector('#arcBody [data-arcg="p"]'); if(i){ i.value = n; const t = document.querySelector('#arcBody [data-arcg="t"]'); if(t){ t.focus(); t.scrollIntoView({block: 'center'}); } } }, 120); });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ctgall]'); if(!b) return; e.preventDefault();
    const n = b.dataset.ctgall; try{ document.getElementById('ctProfModal').remove(); }catch(er){} try{ const m = document.getElementById('ctcModal'); if(m){ m.hidden = true; document.body.style.overflow = ''; document.body.classList.remove('ctc-open'); } }catch(er){}
    try{ switchTab('admin'); window.lndOff && window.lndOff(); admSetCat('archive'); }catch(er){} arc.tab = 'gen'; arc.gp = (arc.gen || []).map(f => f.p).find(p => p && normName(ctrCanon(p)) === normName(ctrCanon(n))) || ''; arc.q = ''; arcRender(); });
  /* فرم‌ها و اسناد عمومی برای جست‌وجوی سراسری؛ باز کردن مستقیم یک فرم در آرشیو */
  window.arcData = () => arc;
  window.arcOpenForm = (id, tab) => { try{ switchTab('admin'); window.lndOff && window.lndOff(); admSetCat('archive'); }catch(e){} arc.tab = tab || 'forms'; arc.q = ''; arc.fg = ''; arc.hi = String(id || ''); arcRender();
    setTimeout(() => { const el = document.querySelector('#arcBody [data-arcfid="' + (window.CSS && CSS.escape ? CSS.escape(String(id)) : id) + '"]'); if(el){ try{ scrollToSection(el); }catch(e){ el.scrollIntoView({block: 'center'}); } el.classList.add('hi'); setTimeout(() => el.classList.remove('hi'), 2400); } }, 120); };
  const ARC_GEN_TYPES = ['مدارک هویتی', 'رزومه و سوابق', 'گواهی صلاحیت و پروانه', 'بیمه', 'ضمانت‌نامه', 'تعهدنامه', 'مجوز', 'گواهی و آزمایش', 'فاکتور و پیش‌فاکتور', 'نقشه و مشخصات فنی', 'سایر'];
  /* ====== ورود گروهی پرونده‌های قدیمی ======
     چند فایل یک‌جا (یا فهرستی چسبانده از اکسل: عنوان، نوع، طرف، تاریخ، شرح) ← هر کدام یک ردیف
     با عنوان از نام فایل، نوع و تاریخ حدسی؛ «برای همه» نوع/طرف/تاریخ را یک‌جا پر می‌کند.
     بارگذاری دوتا دوتا و ذخیره با یک درخواست. */
  const ARC_TY_GUESS = [[/بیمه|insur/i, 'بیمه'], [/ضمانت|guarant/i, 'ضمانت‌نامه'], [/تعهد/, 'تعهدنامه'], [/مجوز|پروانه|permit/i, 'مجوز'], [/صلاحیت|گواهینامه|رتبه/, 'گواهی صلاحیت و پروانه'], [/آزمایش|تست|test|گواهی/i, 'گواهی و آزمایش'], [/فاکتور|invoice|پیش.?فاکتور/i, 'فاکتور و پیش‌فاکتور'], [/رزومه|سوابق|cv|resume/i, 'رزومه و سوابق'], [/کارت.?ملی|شناسنامه|هویت|passport/i, 'مدارک هویتی']];
  function arcGuess(name){
    const base = String(name || '').replace(/\.[^.]+$/, '');
    let ty = ''; ARC_TY_GUESS.some(([re, t]) => { if(re.test(base) && ARC_GEN_TYPES.indexOf(t) !== -1){ ty = t; return true; } return false; });
    let d = '', m = toEn(base).match(/(1[34]\d{2})[\s._\/-]?(0?[1-9]|1[0-2])[\s._\/-]?(0?[1-9]|[12]\d|3[01])(?!\d)/);
    if(m) d = normDate(m[1] + '/' + m[2] + '/' + m[3]) || '';
    const t = base.replace(/[_]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 140);
    return {t, ty, d}; }
  function arcBulkHtml(){
    const B = arc.bulk, R = B.rows, busy = !!B.busy;
    const tyOpts = sel => '<option value="">—</option>' + ARC_GEN_TYPES.map(t1 => '<option' + (sel === t1 ? ' selected' : '') + '>' + esc(t1) + '</option>').join('');
    return '<div class="arc-new arc-bulk"><div class="arb-h"><b>ورود گروهی اسناد</b><small>چند فایل را یک‌جا انتخاب یا رها کنید، یا فهرستی از اکسل بچسبانید؛ هر ردیف یک سند عمومی می‌شود.</small></div>'
      + '<div class="arb-drop" data-arbdrop="1"><input type="file" multiple data-arbfiles="1" hidden><button type="button" class="dz-b" data-arbpick="1">انتخاب فایل‌ها</button><span>یا فایل‌ها را اینجا رها کنید</span>'
      + '<button type="button" class="dz-b ghost" data-arbpaste="1">چسباندن از اکسل</button></div>'
      + (B.paste ? '<div class="arb-paste"><textarea rows="4" data-arbtxt="1" placeholder="هر سطر یک سند؛ ستون‌ها با Tab (از اکسل): عنوان، نوع، طرف، تاریخ، شرح"></textarea><button type="button" class="dz-b pri" data-arbparse="1">افزودن ردیف‌ها</button></div>' : '')
      + (R.length ? '<div class="arb-all"><span>برای همه:</span><select data-arball="ty" data-nons="1">' + tyOpts('') + '</select><input type="text" data-arball="p" list="contractorList" placeholder="طرف"><input type="text" class="date-in" data-arball="d" placeholder="تاریخ"><button type="button" class="dz-b" data-arbapply="1">اعمال</button></div>'
        + '<div class="arb-tbl"><div class="arb-r arb-hd"><span>#</span><span>عنوان</span><span>نوع</span><span>طرف</span><span>تاریخ</span><span>شرح</span><span>فایل</span><span></span></div>'
        + R.map((r, i) => '<div class="arb-r' + (r.st === 'ok' ? ' ok' : r.st === 'err' ? ' err' : '') + '" data-arbi="' + i + '"><span>' + toFa(i + 1) + '</span>'
          + '<input type="text" data-arbf="t" value="' + esc(r.t || '') + '" placeholder="عنوان">'
          + '<select data-arbf="ty" data-nons="1">' + tyOpts(r.ty) + '</select>'
          + '<input type="text" data-arbf="p" list="contractorList" value="' + esc(r.p || '') + '">'
          + '<input type="text" class="date-in" data-arbf="d" value="' + esc(r.d ? toFa(r.d) : '') + '" placeholder="امروز">'
          + '<input type="text" data-arbf="nt" value="' + esc(r.nt || '') + '">'
          + '<span class="arb-fn" title="' + esc(r.file ? r.file.name : '') + '">' + (r.file ? esc(r.file.name) + (r.pr != null && r.st !== 'ok' ? ' <i>' + toFa(r.pr) + '٪</i>' : '') : '<em>بدون فایل</em>') + (r.st === 'ok' ? ' ✓' : r.st === 'err' ? ' ✕' : '') + '</span>'
          + '<button type="button" class="arb-x" data-arbdel="' + i + '" aria-label="حذف"' + (busy ? ' disabled' : '') + '><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>').join('') + '</div>' : '')
      + '<div class="arc-nacts"><button type="button" class="dz-b pri" data-arbsave="1"' + (busy || !R.length ? ' disabled' : '') + '>' + (busy ? 'در حال بارگذاری…' : 'ذخیرهٔ ' + toFa(R.length) + ' سند') + '</button><button type="button" class="dz-b" data-arbulk="0"' + (busy ? ' disabled' : '') + '>بستن</button></div></div>';
  }
  function arcBulkAddFiles(list){ const B = arc.bulk; if(!B) return;
    Array.from(list || []).slice(0, 200).forEach(f => { const g = arcGuess(f.name); B.rows.push({file: f, t: g.t, ty: g.ty || B.ty || '', p: B.p || '', d: g.d || B.d || '', nt: ''}); });
    arcRender(); }
  function arcBulkSync(el){ const row = el.closest('[data-arbi]'); if(!row || !arc.bulk) return; const r = arc.bulk.rows[+row.dataset.arbi]; if(!r) return;
    const k = el.dataset.arbf; r[k] = k === 'd' ? (normDate(el.value) || '') : el.value; }
  async function arcBulkSave(){
    const B = arc.bulk; if(!B || B.busy) return;
    const R = B.rows.filter(r => r.st !== 'ok');
    if(R.some(r => !String(r.t || '').trim())){ showDialog('warn', 'عنوان سند', 'همهٔ ردیف‌ها عنوان لازم دارند.'); return; }
    B.busy = true; arcRender();
    const me = activeUserName() || '';
    let next = 0;
    const work = async () => { while(next < R.length){ const r = R[next++];
      if(r.file && !r.link){ try{ r.link = await uploadS3Any(r.file, pc => { r.pr = Math.round(pc * 100) || 0; const el = document.querySelector('[data-arbi="' + B.rows.indexOf(r) + '"] .arb-fn i'); if(el) el.textContent = toFa(r.pr) + '٪'; }, 'gen'); }catch(err){ r.st = 'err'; r.er = friendlyErr(err); } } } };
    await Promise.all([work(), work()]);
    const ok = R.filter(r => r.st !== 'err');
    const objs = ok.map((r, k) => { const o = {id: Date.now().toString(36) + k.toString(36) + Math.random().toString(36).slice(2, 5), t: String(r.t).trim().slice(0, 140), ty: r.ty || 'سایر', by: me, d: normDate(r.d) || todayShamsi()};
      if(r.p) o.p = String(r.p).trim().slice(0, 80); if(r.nt) o.nt = String(r.nt).slice(0, 600); if(r.link) o.f = r.link; o.__r = r; return o; });
    if(objs.length){
      try{ const body = objs.map(o => { const r = o.__r; delete o.__r; o.__raw0 = r; return {kind: ARC_GEN_KIND, value: JSON.stringify(Object.assign({}, o, {__raw0: undefined}))}; });
        await listsPut(body, 'ignore');
        objs.forEach((o, k) => { o.__raw0.st = 'ok'; delete o.__raw0; o.__raw = body[k].value; (arc.gen = arc.gen || []).unshift(o); });
        try{ clearNetCache(); }catch(err){}
      }catch(err){ objs.forEach(o => { if(o.__raw0){ o.__raw0.st = 'err'; delete o.__raw0; } }); B.busy = false; arcRender(); showDialog('err', 'ذخیره نشد', friendlyErr(err)); return; }
    }
    B.busy = false;
    const bad = B.rows.filter(r => r.st === 'err').length;
    B.rows = B.rows.filter(r => r.st !== 'ok');
    if(!B.rows.length) arc.bulk = null;
    arcRender();
    try{ shrToast(toFa(objs.length) + ' سند ذخیره شد' + (bad ? ' · ' + toFa(bad) + ' فایل بارگذاری نشد' : '')); }catch(err){}
  }
  document.addEventListener('click', e => {
    const t = e.target; if(!t.closest) return;
    const ob = t.closest('[data-arcbulk]'); if(ob){ arc.bulk = arc.bulk || {rows: []}; arc.gadd = false; arcRender(); return; }
    if(!arc.bulk) return;
    if(t.closest('[data-arbulk="0"]')){ arc.bulk = null; arcRender(); return; }
    if(t.closest('[data-arbpick]')){ const inp = document.querySelector('[data-arbfiles]'); if(inp) inp.click(); return; }
    if(t.closest('[data-arbpaste]')){ arc.bulk.paste = !arc.bulk.paste; arcRender(); return; }
    if(t.closest('[data-arbparse]')){ const ta = document.querySelector('[data-arbtxt]'); const tx = ta ? ta.value : '';
      tx.split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 300).forEach(l => { const c = l.split('\t').map(x => x.trim()); const ty = ARC_GEN_TYPES.find(x => x === c[1]) || (c[1] ? arcGuess(c[1]).ty : '') || arcGuess(c[0]).ty;
        arc.bulk.rows.push({t: c[0], ty: ty || '', p: c[2] || '', d: normDate(c[3] || '') || arcGuess(c[0]).d || '', nt: c[4] || ''}); });
      arc.bulk.paste = false; arcRender(); return; }
    const del = t.closest('[data-arbdel]'); if(del){ arc.bulk.rows.splice(+del.dataset.arbdel, 1); arcRender(); return; }
    if(t.closest('[data-arbapply]')){ const g = k => String((document.querySelector('[data-arball="' + k + '"]') || {}).value || '').trim();
      const ty = g('ty'), p1 = g('p'), d = normDate(g('d')) || '';
      arc.bulk.rows.forEach(r => { if(ty) r.ty = ty; if(p1) r.p = p1; if(d) r.d = d; }); Object.assign(arc.bulk, {ty, p: p1, d}); arcRender(); return; }
    if(t.closest('[data-arbsave]')){ arcBulkSave(); return; }
  });
  document.addEventListener('change', e => { const t = e.target; if(!t || !t.matches) return;
    if(t.matches('[data-arbfiles]')){ arcBulkAddFiles(t.files); t.value = ''; return; }
    if(t.matches('[data-arbf]')) arcBulkSync(t); });
  document.addEventListener('input', e => { if(e.target && e.target.matches && e.target.matches('[data-arbf]')) arcBulkSync(e.target); });
  ['dragover', 'drop'].forEach(ev => document.addEventListener(ev, e => { const z = e.target && e.target.closest && e.target.closest('[data-arbdrop]'); if(!z) return; e.preventDefault();
    if(ev === 'drop' && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) arcBulkAddFiles(e.dataTransfer.files); }));
  function arcGenHtml(){
    const q = arcNorm(arc.q), L0 = arc.gen || [];
    const L = L0.filter(f => (!arc.gp || (f.p || '') === arc.gp) && (!arc.gt || f.ty === arc.gt) && (!q || arcNorm([f.t, f.ty, f.p, f.nt].join(' ')).indexOf(q) !== -1))
      .sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')));
    const parties = Array.from(new Set(L0.map(f => f.p || '').filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fa'));
    const me = activeUserName();
    return '<div class="arc-bar"><label class="arc-q">' + CTX_I.search + '<input type="search" data-arcq placeholder="جست‌وجوی عنوان، طرف یا شرح…" value="' + esc(arc.q) + '"></label>'
      + '<select class="arc-sel" data-arcgp="1" data-nons="1"><option value="">همهٔ طرف‌ها</option>' + parties.map(p1 => '<option value="' + esc(p1) + '"' + (arc.gp === p1 ? ' selected' : '') + '>' + esc(p1) + '</option>').join('') + '</select>'
      + '<select class="arc-sel" data-arcgt="1" data-nons="1"><option value="">همهٔ انواع</option>' + ARC_GEN_TYPES.map(t1 => '<option' + (arc.gt === t1 ? ' selected' : '') + '>' + esc(t1) + '</option>').join('') + '</select>'
      + (arcCanAdd() ? '<button type="button" class="arc-addb" data-arcgadd="1">+ سند عمومی</button><button type="button" class="arc-addb ghost" data-arcbulk="1" title="چند فایل یا فهرست اکسل یک‌جا">ورود گروهی</button>' : '') + '</div>'
      + (arc.bulk ? arcBulkHtml() : '')
      + (arc.gadd ? '<div class="arc-new arc-gnew"><div class="arc-ng"><label class="ctc-f"><span>عنوان سند</span><input type="text" data-arcg="t" placeholder="مثلاً بیمه‌نامهٔ مسئولیت مدنی ۱۴۰۵"></label>'
          + '<label class="ctc-f"><span>نوع سند</span><select data-arcg="ty" data-nons="1">' + ARC_GEN_TYPES.map(t1 => '<option>' + esc(t1) + '</option>').join('') + '</select></label></div>'
          + '<div class="arc-ng"><label class="ctc-f"><span>طرف (پیمانکار، شرکت یا شخص)</span><input type="text" data-arcg="p" list="contractorList" autocomplete="off" placeholder="انتخاب یا نوشتن"></label>'
          + '<label class="ctc-f"><span>تاریخ سند</span><input type="text" class="date-in" data-arcg="d" value="' + esc(todayShamsi()) + '"></label></div>'
          + '<label class="ctc-f"><span>شرح <small>اختیاری</small></span><textarea data-arcg="nt" rows="2" placeholder="شمارهٔ سند، اعتبار تا…، توضیح"></textarea></label>'
          + attachFieldHtml('', 'gen')
          + '<div class="arc-nacts"><button type="button" class="dz-b pri" data-arcgsave="1">ذخیرهٔ سند</button><button type="button" class="dz-b" data-arcgadd="0">انصراف</button></div></div>' : '')
      + (L.length ? '<div class="arc-gl">' + L.map(f => { let A = []; try{ A = f.f ? attachList(f.f) : []; }catch(e){}
          return '<div class="arc-form arc-g"><div class="arc-fh"><b>' + esc(f.t) + '</b><em class="arc-gty">' + esc(f.ty || 'سایر') + '</em>'
            + ((isAdminUser() || nameKey(f.by) === nameKey(me)) ? '<button type="button" class="arc-fdel" data-arcgdel="' + esc(f.id) + '" title="حذف" aria-label="حذف"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>' : '') + '</div>'
            + '<small class="arc-gm">' + esc([f.p, f.d ? toFa(f.d) : '', f.by ? 'ثبت: ' + f.by : ''].filter(Boolean).join(' · ')) + '</small>'
            + (f.nt ? '<p class="arc-gnt">' + esc(f.nt) + '</p>' : '') + A.map(a => attachItemHtml(a, false)).join('') + '</div>'; }).join('') + '</div>'
        : '<div class="arc-none"><b>' + (L0.length ? 'سندی با این فیلتر نیست' : 'هنوز سند عمومی ثبت نشده') + '</b><small>مدارک پیمانکاران، بیمه‌نامه، ضمانت‌نامه، مجوزها و هر مدرک دیگر را با عنوان، نوع و شرح اینجا نگه دارید.</small></div>');
  }
  const arcCanAdd = () => { try{ return canAny('write.adm'); }catch(e){ return false; } };
  function arcFiles(){
    const out = [];
    (adminAll || []).forEach(x => {
      const r = x && x.row; if(!r || !KIND_LABEL[x.kind]) return;
      const raw = pick(r, AD.link); if(!raw) return;
      let L = []; try{ L = attachList(raw); }catch(e){}
      if(!L.length) return;
      let no = ''; try{ no = String(pick(r, AD[ADM_NO_KEYS[x.kind]] || []) || ''); }catch(e){}
      const ttl = x.kind === 'design' ? (pick(r,AD.dTitle) || '') : x.kind === 'letter' ? (pick(r,AD.lSubject) || '') : x.kind === 'contract' ? (pick(r,AD.cTitle) || pick(r,AD.cSubject) || '') : x.kind === 'statement' ? (pick(r,AD.sName) || '') : (pick(r,AD.mSubject) || pick(r,AD.mText) || '');
      const party = pick(r, AD.sParty) || pick(r, AD.cParty) || pick(r, AD.lParty) || pick(r, AD.dParty) || '';
      const date = faDateOf(pick(r, AD.date)) || '';
      L.forEach(a => out.push({a, kind: x.kind, id: String(pick(r,AD.id) || ''), no, ttl: String(ttl || ''), party: String(party || ''), date}));
    });
    /* هر فایل یک بار (فایل مشترک بین چند ردیف صورتجلسه) */
    const seen = new Set();
    return out.filter(f => { const k = f.a.url + '|' + f.kind + '|' + f.id; if(seen.has(k)) return false; seen.add(k); return true; })
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }
  function arcCount(){ try{ window.trnCount && window.trnCount(); }catch(e){}
    const n = arcFiles().length + arc.forms.length;
    const el = document.querySelector('[data-acn="archive"]'); if(el) el.textContent = toFa(n);
    const sb = document.querySelector('[data-acsub="archive"]'); if(sb) sb.textContent = toFa(arcFiles().length) + ' فایل · ' + toFa(arc.forms.length) + ' فرم';
  }
  const arcNorm = s => faFold(toEn(String(s || '')).toLowerCase());
  function arcFilesHtml(){
    const F = arcFiles();
    const q = arcNorm(arc.q);
    const kinds = [['', 'همه']].concat(Object.keys(KIND_LABEL).filter(k => F.some(f => f.kind === k)).map(k => [k, KIND_LABEL[k]]));
    const L = F.filter(f => (!arc.k || f.kind === arc.k) && (!arc.t || ATT_KIND(f.a.ext) === arc.t)
      && (!q || arcNorm([f.a.name, f.a.note, f.ttl, f.no, f.party, KIND_LABEL[f.kind]].join(' ')).indexOf(q) !== -1));
    const cnt = k => F.filter(f => !k || f.kind === k).length;
    if(!F.length) return '<div class="arc-none"><b>هنوز فایلی پیوست نشده</b><small>فایل‌هایی که روی صورت وضعیت، قرارداد، نامه، صورتجلسه یا سند طراحی پیوست شوند، این‌جا جمع می‌شوند.</small></div>';
    const tc = t => F.filter(f => ATT_KIND(f.a.ext) === t).length;
    /* یک خط خلاصه، یک جست‌وجو، یک ردیف نوع سند و یک ردیف «نوع فایل + ترتیب» — ساده و یکسان روی گوشی و دسکتاپ */
    const sum = [toFa(F.length) + ' فایل', tc('pdf') ? toFa(tc('pdf')) + ' PDF' : '', tc('img') ? toFa(tc('img')) + ' تصویر' : '', F.filter(f => /dwg|dxf/i.test(f.a.ext || '')).length ? toFa(F.filter(f => /dwg|dxf/i.test(f.a.ext || '')).length) + ' نقشه' : ''].filter(Boolean).join(' · ');
    const tyOpts = ARC_TYPES.filter(([t]) => !t || F.some(f => ATT_KIND(f.a.ext) === t));
    /* آرشیو از نو — ستون کناری صافی‌ها (نوع سند، نوع فایل) و بخش اصلی با جست‌وجو، ترتیب و نمای فهرست/کاشی؛ نشان رنگی هر نوع فایل */
    const S = arc.so || 'new';
    const clean = n => String(n || '').replace(/(\.[a-z0-9]{2,5})-\d{1,2}-\d{1,2}-\d{1,2}$/i, '$1');
    const exOf = a => String(a.ext || (clean(a.name).match(/\.([a-z0-9]{2,5})$/i) || [])[1] || (String(a.url || '').match(/\.([a-z0-9]{2,5})(?:$|[?#])/i) || [])[1] || '').toLowerCase();
    const extLb = a => { const e = exOf(a); return e ? e.toUpperCase().slice(0, 4) : 'FILE'; };
    const kOf = a => { const e = exOf(a); return /dwg|dxf/.test(e) ? 'cad' : ATT_KIND(e); };
    const KC = {statement:'#2f6f8f', contract:'#b0631c', minute:'#b8456b', letter:'#2a8a6a', design:'#6d5bb5'};
    const side = '<aside class="arc-side">'
      + '<div class="arc-sg"><h6>نوع سند</h6>' + kinds.map(([k, t]) => '<button type="button" data-arck="' + k + '" class="arc-sf' + (arc.k === k ? ' on' : '') + '" style="--kc:' + (KC[k] || 'var(--sky)') + '"><i></i><span>' + t + '</span><em>' + toFa(cnt(k)) + '</em></button>').join('') + '</div>'
      + (tyOpts.length > 2 ? '<div class="arc-sg"><h6>نوع فایل</h6>' + tyOpts.map(([t, l]) => '<button type="button" data-arctyb="' + t + '" class="arc-sf ft' + ((arc.t || '') === t ? ' on' : '') + '"><b class="arc-ft k-' + (t || 'all') + '">' + (t ? esc(l.slice(0, 4)) : '★') + '</b><span>' + l + '</span><em>' + toFa(t ? tc(t) : F.length) + '</em></button>').join('') + '</div>' : '')
      + '</aside>';
    const tools = '<div class="arc-tools"><label class="arc-q">' + CTX_I.search + '<input type="search" data-arcq placeholder="جست‌وجوی نام فایل، شماره، طرف…" value="' + esc(arc.q) + '"></label>'
      + '<label class="arc-so"><span>ترتیب</span><select data-arcso="1" data-nons="1" data-ui="sort">' + [['new', 'تازه‌ترین'], ['old', 'قدیمی‌ترین'], ['name', 'نام']].map(([v, l]) => '<option value="' + v + '"' + (S === v ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>'
      + '<span class="arc-vw" role="group" aria-label="نما"><button type="button" data-arcv="list" class="' + (arc.v !== 'grid' ? 'on' : '') + '" title="فهرست" aria-label="نمای فهرست"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg></button>'
      +   '<button type="button" data-arcv="grid" class="' + (arc.v === 'grid' ? 'on' : '') + '" title="کاشی" aria-label="نمای کاشی"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg></button></span></div>';
    /* چیپ‌های گوشی (ستون کناری روی گوشی پنهان است) */
    const chips = '<div class="arc-chips">' + kinds.map(([k, t]) => '<button type="button" data-arck="' + k + '" class="' + (arc.k === k ? 'on' : '') + '">' + t + ' <em>' + toFa(cnt(k)) + '</em></button>').join('') + '</div>';
    const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    const acts = f => '<span class="arx-acts"><button type="button" class="arx-b" data-arcgo="' + esc(f.kind) + '|' + esc(f.id) + '" title="باز کردن سند ' + esc(KIND_LABEL[f.kind]) + '">' + UP_I.open.replace('<svg', '<svg style="transform:scaleX(-1)"') + '</button>'
      + '<a class="arx-b" href="' + esc(f.a.url) + '" target="_blank" rel="noopener" title="باز کردن فایل">' + EYE + '</a>'
      + '<a class="arx-b dl" href="' + esc(attachDownloadUrl(f.a)) + '" download="' + esc(f.a.name) + '" target="_blank" rel="noopener" title="دانلود">' + UP_I.dl + '</a></span>';
    const meta = f => '<small><i class="arx-k c-' + f.kind + '">' + esc(KIND_LABEL[f.kind] + (f.no ? ' ' + toFa(f.no) : '')) + '</i>' + esc([f.ttl, f.party].filter(Boolean).join(' · ')) + (f.a.note ? ' · ' + esc(f.a.note) : '') + '</small>';
    const row = f => '<div class="up-it arx-r k-' + kOf(f.a) + '" data-url="' + esc(f.a.full) + '">'
      + '<span class="arx-ic">' + (kOf(f.a) === 'img' && attThumb(f.a) ? attThumb(f.a) : '<b>' + esc(extLb(f.a)) + '</b>') + '</span>'
      + '<button type="button" class="up-nm arx-nm" data-fv="1" title="نمایش ' + esc(f.a.name) + '"><b>' + esc(clean(f.a.name)) + '</b>' + meta(f) + '</button>'
      + '<span class="arx-d">' + esc(f.date ? toFa(f.date) : '—') + '</span>' + acts(f) + '</div>';
    const card = f => '<div class="up-it arx-c k-' + kOf(f.a) + '" data-url="' + esc(f.a.full) + '">'
      + '<button type="button" class="arx-cv" data-fv="1" title="نمایش ' + esc(f.a.name) + '">' + (kOf(f.a) === 'img' && attThumb(f.a) ? attThumb(f.a) : '<b>' + esc(extLb(f.a)) + '</b>') + '</button>'
      + '<button type="button" class="up-nm arx-nm" data-fv="1"><b>' + esc(clean(f.a.name)) + '</b>' + meta(f) + '</button>'
      + '<div class="arx-cf"><span class="arx-d">' + esc(f.date ? toFa(f.date) : '—') + '</span>' + acts(f) + '</div></div>';
    let body = '';
    if(L.length){
      const L2 = L.slice().sort((x, y) => S === 'old' ? String(x.date).localeCompare(String(y.date)) : S === 'name' ? String(x.a.name).localeCompare(String(y.a.name), 'fa') : String(y.date).localeCompare(String(x.date)));
      const shown = L2.slice(0, arc.n), R = arc.v === 'grid' ? card : row, W = arc.v === 'grid' ? 'arx-grid' : 'arx-l';
      if(S === 'name') body = '<div class="' + W + '">' + shown.map(R).join('') + '</div>';
      else { const G = new Map(); shown.forEach(f => { const k = toEn(normDate(f.date) || '').slice(0, 7) || '—'; if(!G.has(k)) G.set(k, []); G.get(k).push(f); });
        body = Array.from(G.entries()).map(([k, arr]) => '<section class="arx-g"><h5><b>' + (k === '—' ? 'بدون تاریخ' : esc(faMonName(k.replace(/-/g, '/')))) + '</b><em>' + toFa(arr.length) + ' فایل</em></h5><div class="' + W + '">' + arr.map(R).join('') + '</div></section>').join(''); }
      body += L.length > arc.n ? '<button type="button" class="arc-more" data-arcmore="1">نمایش ' + toFa(Math.min(60, L.length - arc.n)) + ' فایل دیگر · ' + toFa(L.length - arc.n) + ' مانده</button>' : '';
    } else body = '<div class="arc-none"><b>فایلی با این فیلتر پیدا نشد</b><small>صافی‌ها را عوض کنید یا جست‌وجو را پاک کنید.</small></div>';
    return '<div class="arc-lay">' + side + '<div class="arc-main">' + tools + chips
      + '<div class="arc-sum2">' + esc(L.length === F.length ? sum : toFa(L.length) + ' از ' + toFa(F.length) + ' فایل') + '</div>' + body + '</div></div>';
  }
  /* ترنسمیتال‌ها کنار فرم‌ها — همان کاشی‌ها: شماره، موضوع، از/به، هدف ارسال، مهلت پاسخ، نتیجهٔ بررسی هر مدرک (A تا D)؛
     بررسی و تأیید در همان صفحهٔ ترنسمیتال (مکاتبات) باز می‌شود */
  function arcTrnHtml(S, pre){ S = S || arc; pre = pre || 'arc';
    const A = window.ibTrAll ? window.ibTrAll() : [], q = arcNorm(S.q), today = toEn(todayShamsi());
    const stK = o => o.st === 'q' ? 'q' : o.st === 'no' ? 'no' : 'ok', waitMe = o => window.ibTrWaitMe(o);
    const F = [['', 'همه', A.length], ['me', 'منتظر من', A.filter(waitMe).length], ['q', 'در صف بررسی', A.filter(o => stK(o) === 'q').length], ['ok', 'تأیید شده', A.filter(o => stK(o) === 'ok').length], ['no', 'رد / برگشتی', A.filter(o => stK(o) === 'no').length]].filter(x => !x[0] || x[2]);
    if(S.ts && !F.some(x => x[0] === S.ts)) S.ts = '';
    const L = A.filter(o => (!S.ts || (S.ts === 'me' ? waitMe(o) : stK(o) === S.ts)) && (!q || arcNorm([o.no, o.ti, o.party, o.by, o.to, o.poi, o.docs.map(d => [d.full, d.code, d.ti, d.disc].join(' ')).join(' ')].join(' ')).indexOf(q) !== -1));
    const card = o => { const st = window.ibTrSt(o), k = stK(o), me = waitMe(o), R = {A: 0, B: 0, C: 0, D: 0}; o.docs.forEach(d => { if(d.rv && R[d.rv] != null) R[d.rv]++; });
      const nR = R.A + R.B + R.C + R.D, due = o.due ? toEn(normDate(o.due) || o.due) : '', late = k === 'q' && due && due < today;
      const disc = Array.from(new Set(o.docs.map(d => d.disc).filter(Boolean))).slice(0, 3);
      return '<article class="afm atr s-' + k + (me ? ' me' : '') + (String(o.id) === S.hi ? ' hi' : '') + '" data-arcfid="' + esc(o.id) + '">'
        + '<div class="afm-top"><span class="afm-badge">TRN</span><span class="atr-st">' + esc(st[0]) + '</span>' + (me ? '<span class="atr-me">منتظر شما</span>' : '') + '</div>'
        + '<span class="atr-no" dir="ltr">' + esc(o.no || '—') + '</span>'
        + '<h4>' + esc(o.ti || ('ارسال ' + toFa(o.docs.length) + ' مدرک')) + '</h4>'
        + '<p class="atr-ft"><span>' + esc(o.party || o.by || '') + '</span><i>←</i><span>' + esc(o.to || 'صف بررسی دفتر فنی') + '</span></p>'
        + '<div class="atr-tags">' + (o.poi ? '<em class="poi">' + esc(o.poi) + '</em>' : '') + disc.map(d => '<em>' + esc(d) + '</em>').join('') + '</div>'
        + (nR ? '<div class="atr-rv" title="نتیجهٔ بررسی مدارک">' + ['A', 'B', 'C', 'D'].filter(x => R[x]).map(x => '<span class="r-' + x + '" style="flex:' + R[x] + '"></span>').join('') + '</div>'
          + '<div class="atr-rl">' + [['A', 'تأیید'], ['B', 'مشروط'], ['C', 'اصلاح'], ['D', 'رد']].filter(([x]) => R[x]).map(([x, t]) => '<span class="r-' + x + '"><i></i>' + t + ' ' + toFa(R[x]) + '</span>').join('') + '</div>' : '')
        + '<div class="afm-meta">' + (o.by ? avatarHtml(o.by, 'xs', true) + '<span>' + esc(String(o.by).replace(/^(آقای|خانم)\s+/, '')) + '</span>' : '') + (o.at ? '<em>' + esc(toFa(String(o.at).slice(0, 10))) + '</em>' : '')
          + '<em>' + toFa(o.docs.length) + ' مدرک</em>' + (due && k === 'q' ? '<em class="' + (late ? 'late' : 'due') + '">مهلت ' + esc(toFa(due)) + (late ? ' · گذشته' : '') + '</em>' : '') + '</div>'
        + '<div class="afm-acts one"><button type="button" class="afm-dl" data-arctrn="' + esc(o.id) + '"><span>' + (me ? 'بررسی و تأیید' : 'مشاهدهٔ ترنسمیتال') + '</span></button></div>'
        + '</article>'; };
    return '<div class="afm-head' + (pre === 'trn' ? ' bare' : '') + '"><div class="afm-ht"><b>' + (pre === 'trn' ? 'فهرست ترنسمیتال‌ها' : 'ترنسمیتال‌ها — ارسال رسمی مدارک') + '</b>' + (pre === 'trn' ? '' : '<small>هر ارسال با شماره، هدف ارسال و مهلت پاسخ؛ بررسی و تأیید هر مدرک (A تا D) همین‌جا</small>') + '</div>'
      + '<button type="button" class="arc-addb" data-arctrnnew="1">+ ترنسمیتال تازه</button></div>'
      + '<div class="arc-tools"><label class="arc-q">' + CTX_I.search + '<input type="search" data-' + pre + 'q placeholder="جست‌وجو: شماره، موضوع، کد مدرک، فرستنده…" value="' + esc(S.q) + '"></label></div>'
      + (A.length ? '<div class="arc-chips afm-gs">' + F.map(([v, t, n]) => '<button type="button" data-' + pre + 'ts="' + v + '" class="' + ((S.ts || '') === v ? 'on' : '') + (v === 'me' ? ' me' : '') + '">' + t + ' <em>' + toFa(n) + '</em></button>').join('') + '</div>' : '')
      + (L.length ? '<div class="afm-grid">' + L.map(card).join('') + '</div>'
        : '<div class="arc-none"><b>' + (A.length ? 'ترنسمیتالی با این صافی نیست' : 'هنوز ترنسمیتالی ارسال نشده') + '</b><small>با «+ ترنسمیتال تازه» مدارک کدشده را با هدف ارسال و مهلت پاسخ بفرستید؛ گیرنده هر مدرک را با A تا D بررسی می‌کند.</small></div>');
  }
  /* «+ ترنسمیتال تازه» از هر جا (کاشی لانچر، بالای فهرست) — در مرحلهٔ capture تا کلیک کاشی را باز نکند */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-arctrnnew]'); if(!b) return; e.preventDefault(); e.stopPropagation(); try{ window.trOpen(); }catch(er){} }, true);
  window.arcOpenTab = tab => { try{ switchTab('admin'); window.lndOff && window.lndOff(); admSetCat('archive'); }catch(e){} arc.tab = tab; arc.q = ''; arcRender(); try{ window.ibFresh && window.ibFresh().then(() => { if(arc.tab === tab) arcRender(); }); }catch(e){} };
  /* بخش «ترنسمیتال» در اسناد — سربرگ با شمارها + همان فهرست کاشی (حالت جدا از آرشیو) */
  const trnSt = {q: '', ts: '', hi: ''};
  function trnCount(){ try{ const A = window.ibTrAll ? window.ibTrAll() : [], n = document.querySelector('[data-acn="trn"]'); if(n) n.textContent = toFa(A.length);
      const wm = A.filter(o => window.ibTrWaitMe(o)).length, sb = document.querySelector('[data-acsub="trn"]'); if(sb) sb.innerHTML = wm ? '<span class="acat-hot">' + toFa(wm) + ' منتظر شما</span>' : 'ارسال رسمی مدارک'; }catch(e){} }
  window.trnCount = trnCount;
  function trnRender(){ const box = document.getElementById('trnBody'); if(!box) return; const A = window.ibTrAll ? window.ibTrAll() : [];
    const nd = A.reduce((a, o) => a + o.docs.length, 0), q = A.filter(o => o.st === 'q').length, wm = A.filter(o => window.ibTrWaitMe(o)).length, ok = A.filter(o => o.st === 'ok').length, no = A.filter(o => o.st === 'no').length;
    const today = toEn(todayShamsi()), late = A.filter(o => o.st === 'q' && o.due && toEn(normDate(o.due) || o.due) < today).length;
    const G = d => svgIc(d, 2);
    const kp = (cls, n, t, ic, f) => '<button type="button" class="arh-k ' + cls + (f != null && trnSt.ts === f ? ' on' : '') + '"' + (f != null ? ' data-trnts="' + f + '"' : '') + '><i>' + G(ic) + '</i><span><b>' + toFa(n) + '</b><small>' + t + '</small></span></button>';
    box.innerHTML = '<section class="arh trh"><div class="arh-t"><span class="arh-ic">' + G('<path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>') + '</span><div><h3>ترنسمیتال‌ها</h3><p>همهٔ ارسال‌های رسمی مدارک و نقشه‌ها: شماره، هدف ارسال، مهلت پاسخ و نتیجهٔ بررسی هر مدرک</p></div></div>'
      + '<div class="arh-ks">' + kp('k-all', A.length, 'ترنسمیتال', '<path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>', '') + kp('k-mon', wm, 'منتظر شما', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 'me')
      +   kp('k-off', q, 'در صف بررسی', '<path d="M4 6h16M4 12h10M4 18h7"/>', 'q') + kp('k-img', ok, 'تأیید شده', '<path d="M5 12l5 5 9-10"/>', 'ok') + kp('k-pdf', no, 'رد / برگشتی', '<path d="M6 6l12 12M18 6L6 18"/>', 'no')
      +   kp('k-cad', late ? late : nd, late ? 'مهلت گذشته' : 'مدرک ارسال‌شده', late ? '<path d="M12 8v5M12 17h.01"/><circle cx="12" cy="12" r="9"/>' : '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>', late ? null : null) + '</div></section>'
      + arcTrnHtml(trnSt, 'trn');
    trnCount(); }
  window.trnRender = trnRender;
  window.trnOpenSec = () => { try{ switchTab('admin'); window.lndOff && window.lndOff(); admSetCat('trn'); }catch(e){} };
  document.addEventListener('click', e => { const t = e.target; if(!t.closest || !t.closest('#trnBody')) return;
    const ts = t.closest('[data-trnts]'); if(ts){ e.preventDefault(); trnSt.ts = trnSt.ts === ts.dataset.trnts && ts.classList.contains('arh-k') ? '' : ts.dataset.trnts; trnRender(); return; }
    const tro = t.closest('[data-arctrn]'); if(tro){ e.preventDefault(); try{ window.ibTrOpen(tro.dataset.arctrn); }catch(er){} } });
  let trnQT = 0;
  document.addEventListener('input', e => { if(!e.target.matches || !e.target.matches('#trnBody [data-trnq]')) return; const v = e.target.value; clearTimeout(trnQT);
    trnQT = setTimeout(() => { trnSt.q = v; trnRender(); const i = document.querySelector('#trnBody [data-trnq]'); if(i){ i.focus(); try{ i.setSelectionRange(v.length, v.length); }catch(er){} } }, 220); });
  function arcFormsHtml(){
    /* فرم‌ها از نو — کاشی هر فرم (نشان رنگی نوع فایل، عنوان، دسته، توضیح، ثبت‌کننده و تاریخ، دانلود و پیش‌نمایش)، صافی دسته‌ها با شمار */
    const q = arcNorm(arc.q), me = activeUserName();
    const groups = Array.from(new Set(arc.forms.map(f => f.g || 'سایر'))).sort((a, b) => a.localeCompare(b, 'fa'));
    const L = arc.forms.filter(f => (!arc.fg || (f.g || 'سایر') === arc.fg) && (!q || arcNorm([f.t, f.g, f.nt, f.by].join(' ')).indexOf(q) !== -1));
    const ext = a => String(a && a.ext || '').toLowerCase(), kOf = a => /dwg|dxf/.test(ext(a)) ? 'cad' : ATT_KIND(ext(a));
    const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    const card = f => { let A = []; try{ A = attachList(f.f); }catch(e){} const a = A[0] || {}; const k = kOf(a), canDel = isAdminUser() || nameKey(f.by) === nameKey(me);
      return '<article class="afm up-it k-' + k + (String(f.id || f.t) === arc.hi ? ' hi' : '') + '" data-arcfid="' + esc(f.id || f.t) + '" data-url="' + esc(a.full || '') + '" data-fvl="' + esc(String(f.f || '')) + '" data-fvtitle="' + esc(f.t || '') + '">'
        + '<div class="afm-top"><span class="afm-badge">' + esc((ext(a) || 'FILE').toUpperCase().slice(0, 4)) + '</span>'
        +   '<span class="afm-g">' + esc(f.g || 'سایر') + '</span>'
        +   (canDel ? '<button type="button" class="afm-del" data-arcdel="' + esc(f.id) + '" title="حذف فرم" aria-label="حذف فرم"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>' : '') + '</div>'
        + '<h4>' + esc(f.t) + '</h4>'
        + (f.nt ? '<p>' + esc(f.nt) + '</p>' : '')
        + '<div class="afm-meta">' + (f.by ? avatarHtml(f.by, 'xs', true) + '<span>' + esc(String(f.by).replace(/^(آقای|خانم)\s+/, '')) + '</span>' : '') + (f.d ? '<em>' + esc(toFa(f.d)) + '</em>' : '') + (A.length > 1 ? '<em>' + toFa(A.length) + ' فایل</em>' : '') + '</div>'
        + '<div class="afm-acts">' + (a.url ? '<a class="afm-dl" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener">' + UP_I.dl + '<span>دانلود فرم</span></a>'
          + '<button type="button" class="afm-v up-nm" data-fv="0" title="نمایش" aria-label="نمایش فرم">' + EYE + '</button>' : '')
        + (A.length > 1 ? '<details class="afm-more"><summary>همهٔ فایل‌ها</summary>' + A.map(x => attachItemHtml(x, false)).join('') + '</details>' : '') + '</div>'
        + '</article>'; };
    return '<div class="afm-head"><div class="afm-ht"><b>فرم‌های معیار پروژه</b><small>نمونهٔ خام فرم‌ها (صورتجلسه، مجوز کار، درخواست بازرسی…) برای دانلود و استفادهٔ همه</small></div>'
      + (arcCanAdd() ? '<button type="button" class="arc-addb" data-arcadd="1">+ فرم تازه</button>' : '') + '</div>'
      + '<div class="arc-tools"><label class="arc-q">' + CTX_I.search + '<input type="search" data-arcq placeholder="جست‌وجوی فرم: نام، دسته، توضیح…" value="' + esc(arc.q) + '"></label></div>'
      + (groups.length > 1 ? '<div class="arc-chips afm-gs">' + [['', 'همه', arc.forms.length]].concat(groups.map(g => [g, g, arc.forms.filter(f => (f.g || 'سایر') === g).length])).map(([v, t, n]) => '<button type="button" data-arcfg="' + esc(v) + '" class="' + ((arc.fg || '') === v ? 'on' : '') + '">' + esc(t) + ' <em>' + toFa(n) + '</em></button>').join('') + '</div>' : '')
      + (arc.add ? '<div class="arc-new"><div class="arc-ng"><label class="ctc-f"><span>عنوان فرم</span><input type="text" data-arcf="t" placeholder="مثلاً فرم معیار صورتجلسه"></label>'
          + '<label class="ctc-f"><span>دسته</span><input type="text" data-arcf="g" list="arcGroupList" autocomplete="off" placeholder="اجرایی، ایمنی، کیفیت، اداری…"></label></div>'
          + '<label class="ctc-f"><span>توضیح <small>اختیاری</small></span><input type="text" data-arcf="nt" placeholder="کجا و کی استفاده شود"></label>'
          + attachFieldHtml('', 'form')
          + '<div class="arc-nacts"><button type="button" class="dz-b pri" data-arcsave="1">ذخیرهٔ فرم</button><button type="button" class="dz-b" data-arcadd="0">انصراف</button></div>'
          + '<datalist id="arcGroupList">' + Array.from(new Set(ARC_GROUPS.concat(arc.forms.map(f => f.g).filter(Boolean)))).map(g => '<option value="' + esc(g) + '">').join('') + '</datalist></div>' : '')
      + (L.length ? '<div class="afm-grid">' + L.map(card).join('') + '</div>'
        : '<div class="arc-none"><b>' + (arc.forms.length ? 'فرمی با این عبارت نیست' : 'هنوز فرمی بارگذاری نشده') + '</b><small>' + (arcCanAdd() ? 'با «+ فرم تازه» فرم‌های معیار پروژه را این‌جا بگذارید تا همه دانلود کنند؛ در جست‌وجوی بالای صفحه هم پیدا می‌شوند.' : '') + '</small></div>');
  }
  window.arcSetTab = k => { arc.tab = k; arc.q = ''; arc.n = 60; arcRender(); };
  function arcRender(){
    const box = document.getElementById('arcBody'); if(!box) return;
    const nF = arcFiles().length;
    /* سربرگ آرشیو — عنوان، توضیح و کاشی‌های آمار */
    const F0 = arcFiles(), ty = t => F0.filter(f => ATT_KIND(String(f.a.ext || '').toLowerCase()) === t || (t === 'cad' && /dwg|dxf/i.test(f.a.ext || ''))).length;
    const ym = toEn(todayShamsi()).slice(0, 7), mon = F0.filter(f => toEn(normDate(f.date) || '').slice(0, 7) === ym).length;
    const kp = (cls, n, t, ic) => '<div class="arh-k ' + cls + '"><i>' + ic + '</i><span><b>' + toFa(n) + '</b><small>' + t + '</small></span></div>';
    const IC = {all:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7h6l2 2h10v10a1 1 0 01-1 1H4a1 1 0 01-1-1z"/></svg>', pdf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/></svg>',
      img:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>', cad:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/></svg>',
      off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>', mon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>'};
    const hero = '<section class="arh"><div class="arh-t"><span class="arh-ic">' + IC.all + '</span><div><h3>آرشیو پروژه</h3><p>همهٔ فایل‌های پیوست اسناد، فرم‌های خام، اسناد عمومی و عکس‌های پیشرفت در یک جا</p></div></div>'
      + '<div class="arh-ks">' + kp('k-all', F0.length, 'فایل در آرشیو', IC.all) + kp('k-pdf', ty('pdf'), 'PDF', IC.pdf) + kp('k-img', ty('img'), 'تصویر', IC.img) + kp('k-cad', ty('cad'), 'نقشه', IC.cad)
      +   kp('k-off', ty('xls') + ty('doc'), 'اکسل و ورد', IC.off) + kp('k-mon', mon, 'این ماه', IC.mon) + '</div></section>';
    box.innerHTML = hero + '<div class="arc-tabs" role="tablist"><button type="button" data-arctab="files" class="' + (arc.tab === 'files' ? 'on' : '') + '">فایل‌ها <em>' + toFa(nF) + '</em></button>'
      + '<button type="button" data-arctab="forms" class="' + (arc.tab === 'forms' ? 'on' : '') + '">فرم‌ها <em>' + toFa(arc.forms.length) + '</em></button>'
      + '<button type="button" data-arctab="trn" class="' + (arc.tab === 'trn' ? 'on' : '') + '">ترنسمیتال‌ها <em>' + toFa((window.ibTrAll ? window.ibTrAll() : []).length) + '</em></button>'
      + '<button type="button" data-arctab="gen" class="' + (arc.tab === 'gen' ? 'on' : '') + '">اسناد عمومی <em>' + toFa((arc.gen || []).length) + '</em></button>'
      + '<button type="button" data-arctab="gallery" class="' + (arc.tab === 'gallery' ? 'on' : '') + '">گالری پیشرفت</button></div>'
      + (arc.tab === 'gen' ? arcGenHtml() : arc.tab === 'trn' ? arcTrnHtml() : arc.tab === 'forms' ? arcFormsHtml() : arc.tab === 'gallery' ? (gl.t ? glHtml() : '<div class="empty">در حال جمع‌کردن عکس‌ها…</div>') : arcFilesHtml());
    if(arc.tab === 'gallery' && !gl.t) glLoad().then(() => { if(arc.tab === 'gallery') arcRender(); });
    arcCount();
  }
  window.arcRender = arcRender;
  document.addEventListener('click', e => { const t = e.target; if(!t.closest || !t.closest('#arcBody')) return;
    const b = t.closest('[data-arctyb]'); if(b){ e.preventDefault(); arc.t = b.dataset.arctyb; arc.n = 60; arcRender(); return; }
    const ts = t.closest('[data-arcts]'); if(ts){ e.preventDefault(); arc.ts = ts.dataset.arcts; arcRender(); return; }
    const tro = t.closest('[data-arctrn]'); if(tro){ e.preventDefault(); try{ window.ibTrOpen(tro.dataset.arctrn); }catch(er){} return; }
    const fg = t.closest('[data-arcfg]'); if(fg){ e.preventDefault(); arc.fg = fg.dataset.arcfg; arcRender(); return; }
    const v = t.closest('[data-arcv]'); if(v){ e.preventDefault(); arc.v = v.dataset.arcv; try{ localStorage.setItem('siteLogM.arcView', arc.v); }catch(er){} arcRender(); } });
  document.addEventListener('change', e => { const t = e.target; if(t && t.matches && t.matches('#arcBody [data-arcso]')){ arc.so = t.value; arc.n = 60; arcRender(); } });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('#arcBody')) return;
    const tb = t.closest('[data-arctab]'); if(tb){ arc.tab = tb.dataset.arctab; arc.q = ''; arc.n = 60; arcRender(); if(arc.tab === 'trn') try{ window.ibFresh && window.ibFresh().then(() => { if(arc.tab === 'trn') arcRender(); }); }catch(er){} return; }
    const k = t.closest('[data-arck]'); if(k){ arc.k = k.dataset.arck; arc.n = 60; arcRender(); return; }
    const ty = t.closest('[data-arct]'); if(ty){ arc.t = ty.dataset.arct; arc.n = 60; arcRender(); return; }
    if(t.closest('[data-arcmore]')){ arc.n += 60; arcRender(); return; }

    const go = t.closest('[data-arcgo]'); if(go){ const [kk, id] = go.dataset.arcgo.split('|'); try{ gotoAdminItem(kk, id); }catch(err){} return; }
    const ad = t.closest('[data-arcadd]'); if(ad){ arc.add = ad.dataset.arcadd === '1'; arcRender(); if(arc.add){ const i = document.querySelector('#arcBody [data-arcf="t"]'); if(i) i.focus(); } return; }
    const del = t.closest('[data-arcdel]');
    if(del){ const f = arc.forms.find(x => String(x.id) === del.dataset.arcdel); if(!f) return;
      if(!(await askConfirm('حذف فرم', '«' + f.t + '» از آرشیو برداشته شود؟ فایلش در فضای ذخیره‌سازی می‌ماند.', 'حذف'))) return;
      try{ await listsDel(ARC_FORM_KIND, {eq: f.__raw}); arc.forms = arc.forms.filter(x => x !== f); try{ clearNetCache(); }catch(err){} arcRender(); }
      catch(err){ showDialog('err', 'حذف نشد', friendlyErr(err)); } return; }
    const ga = t.closest('[data-arcgadd]'); if(ga){ arc.gadd = ga.dataset.arcgadd === '1'; arcRender(); if(arc.gadd){ const i = document.querySelector('#arcBody [data-arcg="t"]'); if(i) i.focus(); } return; }
    const gd = t.closest('[data-arcgdel]');
    if(gd){ const f = (arc.gen || []).find(x => String(x.id) === gd.dataset.arcgdel); if(!f) return;
      if(!(await askConfirm('حذف سند', '«' + f.t + '» از اسناد عمومی برداشته شود؟', 'حذف'))) return;
      try{ await listsDel(ARC_GEN_KIND, {eq: f.__raw}); arc.gen = arc.gen.filter(x => x !== f); try{ clearNetCache(); }catch(err){} arcRender(); }
      catch(err){ showDialog('err', 'حذف نشد', friendlyErr(err)); } return; }
    const gs = t.closest('[data-arcgsave]');
    if(gs){ const box = gs.closest('.arc-new'), v = k2 => String((box.querySelector('[data-arcg="' + k2 + '"]') || {}).value || '').trim();
      const files = String((box.querySelector('.a-link') || {}).value || '').trim();
      if(!v('t')){ showDialog('warn', 'عنوان سند', 'عنوان سند را بنویسید.'); return; }
      const o = {id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: v('t').slice(0, 140), ty: v('ty') || 'سایر', by: activeUserName() || '', d: normDate(v('d')) || todayShamsi()};
      if(v('p')) o.p = v('p').slice(0, 80); if(v('nt')) o.nt = v('nt').slice(0, 600); if(files) o.f = files;
      gs.disabled = true;
      try{ const raw = JSON.stringify(o); await listsPut([{kind: ARC_GEN_KIND, value: raw}], 'ignore');
        o.__raw = raw; (arc.gen = arc.gen || []).unshift(o); arc.gadd = false; try{ clearNetCache(); }catch(err){} arcRender(); try{ shrToast('سند در اسناد عمومی ذخیره شد'); }catch(err){} }
      catch(err){ gs.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      return; }
    const sv = t.closest('[data-arcsave]');
    if(sv){
      const box = sv.closest('.arc-new'), v = k2 => String((box.querySelector('[data-arcf="' + k2 + '"]') || {}).value || '').trim();
      const files = String((box.querySelector('.a-link') || {}).value || '').trim();
      if(!files){ showDialog('warn', 'فایل فرم', 'اول فایل فرم را بارگذاری کنید.'); return; }
      let A = []; try{ A = attachList(files); }catch(err){}
      const title = v('t') || (A[0] ? String(A[0].name).replace(/\.[^.]+$/, '') : '');
      if(!title){ showDialog('warn', 'عنوان فرم', 'عنوان فرم را بنویسید.'); return; }
      const o = {id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: title.slice(0, 120), g: (v('g') || 'سایر').slice(0, 40), f: files, by: activeUserName() || '', d: todayShamsi()};
      if(v('nt')) o.nt = v('nt').slice(0, 160);
      sv.disabled = true;
      try{ const raw = JSON.stringify(o); await listsPut([{kind: ARC_FORM_KIND, value: raw}], 'ignore');
        o.__raw = raw; arc.forms.unshift(o); arc.add = false; try{ clearNetCache(); }catch(err){} arcRender(); try{ shrToast('فرم در آرشیو ذخیره شد'); }catch(err){} }
      catch(err){ sv.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
    }
  });
  document.addEventListener('change', e => { const t = e.target; if(!t.matches) return;
    if(t.matches('#arcBody [data-arcgp]')){ arc.gp = t.value; arcRender(); } else if(t.matches('#arcBody [data-arcgt]')){ arc.gt = t.value; arcRender(); } });
  let arcQT = 0;
  document.addEventListener('input', e => {
    if(!e.target.matches || !e.target.matches('#arcBody [data-arcq]')) return;
    clearTimeout(arcQT); const v = e.target.value;
    arcQT = setTimeout(() => { arc.q = v; arc.n = 60; arcRender(); const i = document.querySelector('#arcBody [data-arcq]'); if(i){ i.focus(); try{ i.setSelectionRange(v.length, v.length); }catch(err){} } }, 200);
  });

  function admSetCat(k, quiet){
    const box = document.getElementById('adminView');
    if(!box) return;
    try{ window.admSkelEnsure && admSkelEnsure(); }catch(e){}
    const hm = !!(admHome && admHome.on), c0 = admCat; if(!quiet) admHomeSet(false);
    if(!document.getElementById('secAdm' + k) || k === 'chore' || k === 'all') k = 'statement';
    /* پوشهٔ دیگر: جست‌وجوی پوشهٔ قبلی برداشته می‌شود (عبارتِ «صورت وضعیت» در «نامه» معمولاً هیچ ردیفی نمی‌آورد) */
    if(k !== admCat){ try{ const sb = document.getElementById('admSearch'); if(sb && sb.sdClear) sb.sdClear(); }catch(e){} }
    admCat = k; admSort = admSortK(k);
    try{ localStorage.setItem(pjLs('admCat'), k); }catch(e){}
    { const lz = document.getElementById('admList-' + k); if(lz && lz.__lazy && adminLoaded){ lz.__lazy = 0; try{ applyAdminFilters(); }catch(e){} } }
    try{ window.__admBarPaint && window.__admBarPaint(); }catch(e){}
    box.dataset.cat = k;
    box.querySelectorAll('[data-admcat]').forEach(c => {
      const on = c.dataset.admcat === k;
      c.classList.toggle('on', on); c.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    box.querySelectorAll('#admJumpBar [data-jumpadm]').forEach(c => c.classList.toggle('on', c.dataset.jumpadm === 'secAdm' + k));
    /* زبانهٔ انتخاب‌شده در نوار افقی (گوشی) همیشه دیده شود */
    requestAnimationFrame(() => { try{ box.querySelectorAll('#admJumpBar [data-jumpadm].on, [data-admcat].on').forEach(c => { const bar = c.parentElement; if(!bar || bar.scrollWidth <= bar.clientWidth + 2) return;
      const br = bar.getBoundingClientRect(), cr = c.getBoundingClientRect(); if(cr.left < br.left + 8 || cr.right > br.right - 8) bar.scrollBy({left: (cr.left + cr.width / 2) - (br.left + br.width / 2), behavior: 'smooth'}); }); }catch(e){} });
    /* نوار پرشِ زیربخش‌ها بعد از اولین نقاشی ساخته می‌شود تا خود بخش بی‌درنگ بیاید */
    requestAnimationFrame(() => setTimeout(() => { try{ admSubJump(); }catch(e){} }, 0));
    if(k === 'archive') try{ arcRender(); }catch(e){}
    if(k === 'trn') try{ trnRender(); window.ibFresh && window.ibFresh().then(() => { if(admCat === 'trn') trnRender(); trnCount(); }); }catch(e){}
    if(k === 'all') try{ allRender(); }catch(e){}
    const sec = document.getElementById('secAdm' + k);
    if(sec && !sec.classList.contains('open')){
      sec.classList.add('open');
      const ar = sec.querySelector('.adm-sec-head .sec-ar'); if(ar) ar.textContent = '▴';
      if(k === 'chore') try{ loadChoreList(); }catch(e){}
    }
    /* از فهرست دسته‌ها: رفتن به داخل. از دسته‌ای به دستهٔ دیگر: زبانهٔ کناری، به ترتیب نوار */
    if(!quiet && sec){ const O = Array.from(box.querySelectorAll('[data-admcat]')).map(x => x.dataset.admcat); if(hm) moIn(box, 'to'); else if(k !== c0) moIn(sec, O.indexOf(k) > O.indexOf(c0) ? 'next' : 'prev'); }
    
    admBarPaint();
  }
  window.admSetCat = admSetCat;
