  /* ---------- انتقال مصالح ---------- */
  /* نحوهٔ انتقال بار. اگر ستون method هنوز در جدول نیست (فایل
     supabase_material_method.sql اجرا نشده)، در توضیحات با یک نشانه
     نگه داشته می‌شود و موقع خواندن دوباره جدا می‌شود. */
  const MAT_METHODS = ['تاور', 'آسانسور', 'نفر'];
  // هر کس فقط ردیف‌های خودش را؛ مدیریت کارگری و ادمین همه را
  const matCanEdit = r => !r || !String(r.who || '').trim() || nameKey(r.who) === nameKey(wrkMe()) || wrkCanEditAny();
  const MAT_M_RE = /\s*\[روش انتقال: ([^\]]+)\]\s*$/;
  let matMethodCol = null;           // null: نمی‌دانیم، true/false بعد از اولین ثبت
  const matSplitNote = (note, method) => {
    const m = String(note || '').match(MAT_M_RE);
    return m ? {note: String(note).replace(MAT_M_RE, ''), method: method || m[1]}
             : {note: String(note || ''), method: method || ''};
  };
  function wrkMatRowHtml(r, i){
    /* هر خانه برچسب دارد: بدون برچسب، در دو ستونِ موبایل معلوم نبود
       کدام خانه مبدأ است و کدام مقصد. */
    /* مبدأ و مقصد از همان فهرست محل کارکرد می‌آیند و طرف انتقال از
       فهرست پیمانکاران، تا دوباره‌نویسی نشود. */
    const LST = {src:'zoneList', dst:'zoneList', party:'contractorList', unit:'unitList'};
    const can = matCanEdit(r);
    const f = (k, lb, val, wide) => '<label class="mat-f' + (wide ? ' wide' : '') + '">'
      + '<span>' + lb + '</span>'
      + '<input type="text" data-mat="' + i + '" data-matk="' + k + '" ' + (can ? '' : 'readonly ')
      +   (LST[k] && can ? 'data-list="' + LST[k] + '" autocomplete="off" ' : '')
      +   'placeholder="' + lb + '" value="' + esc(val == null ? '' : val) + '"></label>';
    const who = String(r.who || '').trim();
    return '<div class="mat-row' + (can ? '' : ' locked') + '">'
      + '<span class="mat-n">' + toFa(i + 1) + '</span>'
      + '<span class="mat-who">'
      +   (who
            ? '<span class="mw-chip">' + avatarHtml(who, '', true) + '<b>' + esc(who) + '</b></span>'
            : '<b class="ph">مسئولی انتخاب نشده</b>')
      +   (can ? '<button type="button" class="mini" data-matwho="' + i + '">مسئول ▾</button>' : '<span class="mw-lock">فقط ' + esc(who) + ' می‌تواند تغییر دهد</span>')
      +   '<button type="button" class="mini mw-pdf" data-matpdf="' + i + '" title="پی‌دی‌اف همین ردیف">'
      +     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" '
      +     'stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/>'
      +     '<path d="M14 3v5h5M9 13h6M9 17h4"/></svg><span>پی‌دی‌اف</span></button>'
      +   (can ? '<button type="button" class="mr-del" data-matdel="' + i + '" title="حذف این ردیف" '
      +     'aria-label="حذف این ردیف"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
      +     'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3"/>'
      +     '<path d="M6 7l1 13h10l1-13"/></svg></button>' : '')
      + '</span>'
      + f('material', 'نوع مصالح', r.material, true)
      + f('qty', 'مقدار', r.qty)
      + f('unit', 'واحد', r.unit)
      + f('src', 'مبدأ انتقال', r.src)
      + f('dst', 'مقصد انتقال', r.dst)
      + f('party', 'طرف انتقال', r.party)
      + '<label class="mat-f"><span>نحوهٔ انتقال بار</span>'
      +   '<select data-mat="' + i + '" data-matk="method"' + (can ? '' : ' disabled') + '>'
      +     '<option value="">انتخاب کنید</option>'
      +     MAT_METHODS.concat(r.method && MAT_METHODS.indexOf(r.method) === -1 ? [r.method] : [])
              .map(m => '<option' + (r.method === m ? ' selected' : '') + '>' + esc(m) + '</option>').join('')
      +   '</select></label>'
      + f('note', 'توضیحات', r.note, true)
      + '</div>';
  }
  function wrkMatHtml(){
    
    const ic = {
      dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
      up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>',
      pdf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
      send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>'
    };
    const n = wrkMat.filter(r => String(r.material || '').trim()).length;
    return '<div class="wk-top">'
      + '<b class="mat-ttl">ردیف‌های انتقال</b>'
      + '<div class="wk-tools" role="group">'
      +   '<button type="button" class="wk-tool" data-wdl="mat" title="دانلود اکسل همین فهرست">' + ic.dl + '<span>دانلود</span></button>'
      +   '<button type="button" class="wk-tool" data-wup="mat" title="آپلود اکسل">' + ic.up + '<span>بارگذاری</span></button>'
      +   '<button type="button" class="wk-tool" data-wpdf="mat" title="پی‌دی‌اف همهٔ ردیف‌ها">' + ic.pdf + '<span>پی‌دی‌اف</span></button>'
      + '</div>'
      + '</div>'
      + '<div id="matRows">' + wrkMat.map(wrkMatRowHtml).join('') + '</div>'
      + '<button type="button" class="add mat-add" id="matAdd">'
      +   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
      +   'افزودن ردیف مصالح</button>'
      + '<div class="wk-savebar">'
      +   '<span class="wk-sb-tx"><b>انتقال مصالح</b>'
      +     '<u>' + (n ? toFa(n) + ' ردیف' : 'هنوز ردیفی پر نشده') + ' · ' + esc(toFa(wrkDateVal())) + '</u></span>'
      +   '<button type="button" class="wk-save" data-wsave="mat">' + ic.send + '<span>ثبت انتقال مصالح</span></button>'
      + '</div>';
  }

  /* ---------- مدیریت کارگران ---------- */
  /* ویرایشگر دورهای حضور یک کارگر: هر دور یک جفت تاریخ، و دکمهٔ
     «دور تازه» برای کسی که رفته و دوباره برگشته. */
  function wrkPeriodsHtml(w){
    const ps = wrkPeriodsOf(w);
    const list = ps.length ? ps : [{from:'', to:''}];
    return '<div class="wm-pers">'
      + list.map((p2, i) =>
          '<div class="wm-per" data-per="' + i + '">'
          + '<span class="wp-n">دور ' + toFa(i + 1) + '</span>'
          + '<label><span>از تاریخ</span>'
          +   '<input type="text" class="date-in" data-wmp="from" data-peri="' + i + '" '
          +     'value="' + esc(p2.from || '') + '" placeholder="از ابتدای پروژه"></label>'
          + '<label><span>تا تاریخ</span>'
          +   '<input type="text" class="date-in" data-wmp="to" data-peri="' + i + '" '
          +     'value="' + esc(p2.to || '') + '" placeholder="تا امروز"></label>'
          + '<label class="wp-role"><span>سمت در این دور</span>'
          +   '<input type="text" data-wmp="role" data-peri="' + i + '" list="wmRoleList" '
          +     'value="' + esc(p2.role || '') + '" placeholder="همان سمت اصلی"></label>'
          + (list.length > 1
              ? '<button type="button" class="wp-x" data-perdel="' + i + '" '
                + 'title="حذف این دور"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>' : '')
          + '</div>').join('')
      + '<button type="button" class="wp-add" data-peradd="1">+ دور تازه</button>'
      + '</div>';
  }

  /* ====== پنل ویرایش کارگر (کشوی کناری روی دسکتاپ، برگهٔ تمام‌صفحه روی گوشی) ======
     بخش‌ها: مشخصات، دستمزد، پرداخت (فیلدها بنا به نحوهٔ پرداخت)، حضور در پروژه.
     کلاس‌ها و data-*ها همان قبلی‌اند تا منطق ثبت دست نخورد. */
  function wm3BodyHtml(w, here, isNew){
    const id = String(w.id || w.code || ''), pm = w.payMode || '';
    const f = (lab, inner, cls, hint) => '<label class="wm3-f' + (cls ? ' ' + cls : '') + '"><span>' + lab + '</span>' + inner + (hint ? '<small>' + hint + '</small>' : '') + '</label>';
    const toman = v => v ? '≈ ' + esc(arToman(v)) + ' تومان' : '';
    return '<div class="wm2-body">'
      + '<div class="wm3-dh"><span class="wm2-ava">' + (isNew ? '+' : esc(initialsOf(w.name))) + '</span><span class="wm3-dt"><b>' + esc(isNew ? 'کارگر تازه' : w.name) + '</b><small>'
      +   esc(isNew ? 'مشخصات را وارد کنید و ثبت بزنید' : [w.role || 'بدون سمت', w.pno ? 'کد ' + toFa(w.pno) : '', here ? '' : 'جدا شده'].filter(Boolean).join(' · ')) + '</small></span>'
      +   '<button type="button" class="wm3-x" ' + (isNew ? 'data-wmcancel="1"' : 'data-wmedit="' + esc(id) + '"') + ' aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<div class="wm3-sc">'
      + '<section class="wm3-s"><h4>مشخصات</h4><div class="wm3-g">'
      +   f('نام و نام خانوادگی', '<input type="text" class="wm-name" value="' + esc(w.name || '') + '" data-wmk="name" placeholder="نام کامل" autocomplete="off">', 'w2')
      +   f('سمت', '<input type="text" class="wm-role" value="' + esc(w.role || '') + '" data-wmk="role" placeholder="مثلاً بنا، کارگر فنی، شاگرد …" list="wmRoleList" autocomplete="off">')
      +   f('کد پرسنلی', '<input type="text" class="wm-code" value="' + esc(w.pno || '') + '" data-wmk="pno" placeholder="—" inputmode="numeric" dir="ltr">')
      + '</div></section>'
      + '<section class="wm3-s"><h4>دستمزد</h4><div class="wm3-g">'
      +   f('دریافتی روزانه (ریال)', '<input type="text" class="wm-pay money-in" data-wmk="pay" inputmode="numeric" dir="ltr" value="' + esc(w.pay ? moneyFa(w.pay) : '') + '" placeholder="مثلاً ۱۲,۰۰۰,۰۰۰">', '', '<i data-wmtm="1">' + toman(+w.pay) + '</i>')
      +   f('جریمه (روز)', '<input type="text" class="wm-fine" data-wmk="fine" inputmode="decimal" dir="ltr" value="' + esc(w.fine ? toFa(w.fine) : '') + '" placeholder="۰">', '', 'برای تأیید سرپرست کارگاه فرستاده می‌شود')
      + '</div>'
      + (isNew ? '' : '<div class="wm-ph"><div class="wm-ph-h"><b>تغییر دریافتی از یک ماه به بعد</b><small>ماه‌های قبل با دریافتی قبلی حساب می‌شوند</small></div>'
      +   '<div class="wm-ph-l">' + (w.ph || []).map(x => '<span class="wm-ph-r" data-m="' + esc(x.m) + '" data-p="' + esc(x.p) + '"><i>از ' + esc(toFa(x.m)) + '</i><b>' + esc(moneyFa(x.p)) + '</b><small>ریال/روز</small><button type="button" data-wmphdel="1" aria-label="حذف">×</button></span>').join('') + '</div>'
      +   '<div class="wm-ph-add"><input type="text" class="wm-ph-m" placeholder="ماه: ۱۴۰۵/۰۸" inputmode="numeric" dir="ltr"><input type="text" class="wm-ph-p money-in" placeholder="دریافتی تازه (ریال)" inputmode="numeric" dir="ltr"><button type="button" class="mini" data-wmphadd="1">افزودن</button></div></div>')
      + '</section>'
      + (isNew ? '' : '<section class="wm3-s wm3-pay" data-pm="' + esc(pm) + '"><h4>پرداخت</h4>'
      +   '<div class="wm3-seg" role="radiogroup">' + [['bank', 'واریز به حساب'], ['cash', 'نقدی'], ['mix', 'واریز + نقدی']].map(([k, t]) => '<button type="button" role="radio" aria-checked="' + (pm === k) + '" class="' + (pm === k ? 'on' : '') + '" data-wmpm="' + k + '">' + t + '</button>').join('') + '</div>'
      +   '<select class="wm-pm" data-nons="1" hidden><option value="">—</option>' + ['bank', 'cash', 'mix'].map(k => '<option value="' + k + '"' + (pm === k ? ' selected' : '') + '>' + k + '</option>').join('') + '</select>'
      +   '<div class="wm3-g wm3-bank">'
      +     f('شماره شبا <em class="wm-bank">' + esc(wfBank(w.iban || '') ? 'بانک ' + wfBank(w.iban || '') : '') + '</em>', '<input type="text" class="wm-iban" dir="ltr" value="' + esc(w.iban || '') + '" placeholder="IR00 0000 0000 0000 0000 0000 00" autocomplete="off" spellcheck="false">', 'w2')
      +     f('صاحب حساب', '<input type="text" class="wm-holder" value="' + esc(w.holder || '') + '" placeholder="' + esc(w.name || 'نام صاحب حساب') + '" autocomplete="off">', '', 'اگر خالی بماند، خود کارگر')
      +   '</div>'
      +   '<div class="wm3-g wm3-cashf">' + f('نقدی آخر ماه (ریال)', '<input type="text" class="wm-cash money-in" inputmode="numeric" dir="ltr" value="' + esc(w.cash ? moneyFa(w.cash) : '') + '" placeholder="—">', '', 'بخشی که نقدی داده می‌شود') + '</div>'
      +   '<div class="wm3-pmn">نحوهٔ پرداخت را انتخاب کنید تا فیلدهای لازمش بیاید.</div>'
      + '</section>')
      + '<section class="wm3-s"><h4>حضور در پروژه</h4><p class="wm3-note">هر دور یک بازهٔ حضور است؛ کارگر فقط در گزارش روزهای همین بازه‌ها می‌آید. خالی یعنی از ابتدای پروژه / تا امروز.</p>' + wrkPeriodsHtml(w) + '</section>'
      + '</div>'
      + '<div class="wm2-f">'
      +   (isNew ? '' : here ? '<button type="button" class="wm-del" data-wmdel="' + esc(id) + '">جدا شد از پروژه</button>' : '<button type="button" class="mini" data-wmback="' + esc(id) + '">برگشت به کار</button>')
      +   '<span class="wm3-sp"></span><button type="button" class="mini" ' + (isNew ? 'data-wmcancel="1"' : 'data-wmedit="' + esc(id) + '"') + '>انصراف</button>'
      +   '<button type="button" class="mini go" data-wmsave="' + esc(isNew ? '' : id) + '">' + (isNew ? 'ثبت کارگر' : 'ثبت تغییرات') + '</button>'
      + '</div></div>';
  }
  /* نوار کار گروهی: چند کارگر با هم — تغییر سمت، دریافتی روزانه یا جدا شدن */
  function wm3BulkHtml(){
    const n = wrkManSel.size; if(!n) return '';
    return '<div class="wm3-bulk"><b>' + toFa(n) + ' نفر انتخاب شده</b>'
      + '<span class="wm3-bg"><input type="text" id="wmBkRole" list="wmRoleList" placeholder="سمت تازه" autocomplete="off"><button type="button" class="mini" data-wmbulk="role">تغییر سمت</button></span>'
      + '<span class="wm3-bg"><input type="text" id="wmBkPay" class="money-in" inputmode="numeric" dir="ltr" placeholder="دریافتی روزانه (ریال)" autocomplete="off"><button type="button" class="mini" data-wmbulk="pay">تغییر دریافتی</button></span>'
      + '<button type="button" class="mini wm3-bd" data-wmbulk="remove">جدا شدن از پروژه</button>'
      + '<button type="button" class="wm3-bx" data-wmbulk="clear">لغو انتخاب</button></div>';
  }
  async function wm3Bulk(kind){
    const L = workersAll.filter(w => wrkManSel.has(String(w.id || w.code || '')));
    if(!L.length) return;
    let role = '', pay = 0, when = '';
    if(kind === 'role'){ role = String((document.getElementById('wmBkRole') || {}).value || '').trim(); if(!role){ showDialog('warn', 'سمت تازه را بنویسید', ''); return; } }
    if(kind === 'pay'){ pay = Number(toEn(String((document.getElementById('wmBkPay') || {}).value || '')).replace(/[^\d]/g, '')) || 0; if(!pay){ showDialog('warn', 'دریافتی روزانه را بنویسید', ''); return; } }
    if(kind === 'remove'){ when = await wrkAskDate('جدا شدن ' + toFa(L.length) + ' نفر', 'این کارگرها از چه تاریخی از پروژه جدا شدند؟ در پایگاه‌داده می‌مانند و فقط از فرم‌های روزانه بیرون می‌روند.'); if(!when) return; }
    else if(!(await askConfirm(kind === 'role' ? 'تغییر سمت' : 'تغییر دریافتی', toFa(L.length) + ' نفر ← ' + (kind === 'role' ? '«' + role + '»' : moneyFa(pay) + ' ریال در روز'), 'اعمال'))) return;
    let done = 0, pend = 0, bad = 0;
    for(const w of L){
      try{
        let st;
        if(kind === 'remove') st = await wrkRequest({kind: 'remove', worker_id: w.id || null, worker_code: w.code || '', worker_name: w.name, date_fa: when});
        else { const pers = wrkPeriodsOf(w); const pl = {pno: w.pno || '', join: pers.length ? pers[0].from || '' : (w.joinDate || ''), leave: pers.length ? pers[pers.length - 1].to || '' : (w.leftDate || ''), pay: kind === 'pay' ? pay : (w.pay == null ? '' : w.pay), periods: pers};
          if(w.fine != null && w.fine !== '') pl.fine = w.fine;
          st = await wrkRequest({kind: 'role', worker_id: w.id || null, worker_code: w.code || '', worker_name: w.name, old_role: w.role || '', new_role: kind === 'role' ? role : (w.role || ''), payload: pl}); }
        if(st === 'done') done++; else pend++;
      }catch(e){ bad++; }
    }
    wrkManSel.clear();
    showDialog(bad ? 'warn' : 'ok', bad ? 'بخشی انجام نشد' : 'انجام شد', [done ? toFa(done) + ' نفر اعمال شد' : '', pend ? toFa(pend) + ' درخواست برای تأیید ادمین ثبت شد' : '', bad ? toFa(bad) + ' نفر خطا داشت' : ''].filter(Boolean).join('\n'));
    if(done) await wrkLoadWorkers(true);
    await wrkRender();
  }
  window.wm3Bulk = wm3Bulk;
  /* سرعت: به‌جای «html:has(#wrkBody .wm3.open)» یک کلاس روی html (پنل ویرایش کارگر باز است) */
  function wm3Sync(){ const on = !!document.querySelector('#wrkBody .wm3.open'), de = document.documentElement; if(de.classList.contains('wm3-on') !== on) de.classList.toggle('wm3-on', on); }
  window.wm3Sync = wm3Sync;
  (function(){ const go = () => { const b = document.getElementById('wrkBody'); if(!b) return false; try{ new MutationObserver(wm3Sync).observe(b, {childList:true}); }catch(e){} return true; };
    if(!go()) document.addEventListener('DOMContentLoaded', go, {once:true}); })();
  let wrkPendOpen = false;
  document.addEventListener('toggle', e => { if(e.target && e.target.classList && e.target.classList.contains('wman-pbox')) wrkPendOpen = e.target.open; }, true);
  function wrkManHtml(){
    const admin = wrkIsAdmin();
    const pendWhat = c => {
      if(c.kind === 'bulk')
        return 'جایگزینی کل فهرست با '
          + toFa((c.payload && c.payload.rows ? c.payload.rows.length : 0)) + ' ردیف';
      const p2 = c.payload || {};
      const bits = [];
      if(c.kind === 'role' && String(c.old_role || '') !== String(c.new_role || ''))
        bits.push('سمت: «' + (c.old_role || '—') + '» ← «' + (c.new_role || '—') + '»');
      if(p2.pno) bits.push('کد پرسنلی: ' + toFa(p2.pno));
      if(p2.join) bits.push('از تاریخ: ' + p2.join);
      if(p2.leave) bits.push('تا تاریخ: ' + p2.leave);
      if(p2.pay !== '' && p2.pay != null) bits.push('دریافتی روزانه: ' + moneyFa(p2.pay));
      if(p2.fine !== '' && p2.fine != null) bits.push('جریمه: ' + toFa(p2.fine) + ' روز');
      if(c.kind === 'remove') bits.push('تاریخ جدا شدن: ' + (c.date_fa || '—'));
      return esc(c.worker_name || '')
        + (bits.length ? '<br>' + esc(bits.join(' · ')) : '');
    };
    /* درخواست‌ها جمع‌شده‌اند؛ با لمس باز می‌شوند. جریمه‌ها جدا در بخش
       «جریمه‌ها»ی پنل ادمین و سرپرست کارگاه هم هستند. */
    const nFine = wrkPending.filter(isFineAny).length;
    const pend = wrkPending.length
      ? '<details class="wman-pbox"' + (wrkPendOpen ? ' open' : '') + '><summary><span class="wpb-ic">!</span>'
        + '<b>' + toFa(wrkPending.length) + ' درخواست در انتظار تأیید</b>'
        + (nFine ? '<em>' + toFa(nFine) + ' جریمه</em>' : '') + '<i class="wpb-ar">▾</i></summary><div class="wpb-body">'
        + wrkPending.map(c => '<div class="wman-pend"><b>'
            + esc(isFineReq(c) ? 'جریمه (تأیید سرپرست کارگاه)' : c.kind === 'role' ? 'تغییر مشخصات کارگر'
                : c.kind === 'add' ? 'افزودن کارگر'
                : c.kind === 'remove' ? 'جدا شدن کارگر'
                : c.kind === 'back' ? 'برگرداندن کارگر' : 'جایگزینی فهرست') + '</b>'
            + '<div class="wp-meta">' + pendWhat(c)
            +   '<br>درخواست ' + esc(c.requested_by || '—')
            +   (c.date_fa ? ' · ' + esc(c.date_fa) : '')
            + '</div>'
            + (isFineReq(c)
                ? (wrkFineApprover()
                    ? '<div class="wp-acts"><button type="button" class="mini go" data-fineok="' + esc(c.id) + '">تأیید</button>'
                      + '<button type="button" class="mini" data-fineno="' + esc(c.id) + '">رد</button></div>'
                    : '<div class="wp-meta">در انتظار تأیید سرپرست کارگاه</div>')
              : admin
                ? '<div class="wp-acts">'
                  + '<button type="button" class="mini go" data-wok="' + esc(c.id) + '">تأیید</button>'
                  + '<button type="button" class="mini" data-wno="' + esc(c.id) + '">رد</button>'
                  + '</div>'
                : '<div class="wp-meta">در انتظار تأیید ادمین</div>')
            + '</div>').join('') + '</div></details>'
      : '';
    /* ====== کارت کارگر v2 ======
       سربرگ جمع‌وجور (نام، سمت، کد، دور حضور، دریافتی) و یک پنل ویرایش
       که با «ویرایش» باز می‌شود. ورودی‌ها و data-*ها همان قبلی‌اند تا
       منطق ثبت دست نخورد. */
    const WM_I = {
      edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
      cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
      pay:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/></svg>',
      id:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.2"/><path d="M6 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4M14.5 10h3M14.5 13.5h3"/></svg>'
    };
    const perTxt = w => {
      const ps = wrkPeriodsOf(w);
      if(!ps.length) return 'از ابتدای پروژه';
      const l = ps[ps.length - 1];
      const t = (l.from ? 'از ' + toFa(l.from) : 'از ابتدا') + (l.to ? ' تا ' + toFa(l.to) : '');
      return t + (ps.length > 1 ? '، دور ' + toFa(ps.length) : '');
    };
    const rowOf = (w, i) => {
      const id = String(w.id || w.code || '');
      const here = wrkIsHere(w);
      const open = wrkManOpen.has(id);
      const pmT = {bank: 'واریز', cash: 'نقدی', mix: 'واریز + نقدی'}[w.payMode] || '';
      return '<div class="wman-row wm2 wm3' + (here ? '' : ' gone') + (open ? ' open' : '') + '" data-wm="' + esc(w.id || w.code) + '" style="--k:' + Math.min(i, 20) + '">'
        + '<div class="wm2-h" data-wmrow="' + esc(id) + '">'
        +   '<label class="wm3-ck" title="انتخاب برای کار گروهی"><input type="checkbox" data-wmsel="' + esc(id) + '"' + (wrkManSel.has(id) ? ' checked' : '') + '></label>'
        +   '<span class="wm3-who"><span class="wm2-ava">' + esc(initialsOf(w.name)) + '</span>'
        +     '<span class="wm3-nm"><b>' + esc(w.name) + '</b><small>' + esc([w.role || 'بدون سمت', w.pno ? 'کد ' + toFa(w.pno) : ''].filter(Boolean).join(' · ')) + '</small></span></span>'
        +   '<span class="wm3-c wm3-role">' + (w.role ? '<i>' + esc(w.role) + '</i>' : '<i class="none">بدون سمت</i>') + '</span>'
        +   '<span class="wm3-c wm3-pno">' + (w.pno ? esc(toFa(w.pno)) : '<u>—</u>') + '</span>'
        +   '<span class="wm3-c wm3-per">' + (here ? '' : '<i class="g">جدا شده</i> ') + esc(perTxt(w)) + '</span>'
        +   '<span class="wm3-c wm3-pay">' + (w.pay ? '<b>' + esc(arToman(w.pay)) + '</b><small>تومان/روز</small>' : '<u>ثبت نشده</u>') + '</span>'
        +   '<span class="wm3-c wm3-pm">' + (pmT ? esc(pmT) + (w.iban || w.payMode === 'cash' ? '' : ' <em>بی‌شبا</em>') : '<u>—</u>') + '</span>'
        +   '<span class="wm3-c wm3-fine">' + (w.fine ? '<em>' + toFa(w.fine) + ' روز</em>' : '<u>—</u>') + '</span>'
        +   '<button type="button" class="wm2-ed" data-wmedit="' + esc(id) + '" aria-expanded="' + (open ? 'true' : 'false') + '" title="ویرایش">'
        +     WM_I.edit + '<span>' + (open ? 'بستن' : 'ویرایش') + '</span></button>'
        + '</div>'
        + wm3BodyHtml(w, here)
        + '</div>';
    };
    /* مدیریت کارگران به تاریخ گزارش کاری ندارد: کل فهرست پروژه
       اینجاست و فقط «از تاریخ / تا تاریخ» هر نفر تعیین می‌کند در
       گزارش‌های کدام روزها دیده شود. */
    const q = String(wrkManQ || '').trim();
    const nk2 = v => normKey(v).replace(/\u200c/g,'');
    const match = w => !q
      || nk2(w.name).indexOf(nk2(q)) !== -1
      || nk2(w.role || '').indexOf(nk2(q)) !== -1
      /* کد پرسنلی مستقیم با ارقام لاتین (فارسی/انگلیسی فرقی ندارد) — هم pno هم code */
      || [w.pno, w.code].some(c => c != null && String(c) !== '' && toEn(String(c)).indexOf(toEn(q).replace(/\s+/g, '')) !== -1);
    const allHere = workersAll.filter(w => wrkIsHere(w));
    const roleOk = w => !wrkManRole || (wrkManRole === '-' ? !String(w.role || '').trim() : String(w.role || '').trim() === wrkManRole);
    const here = allHere.filter(match).filter(roleOk);
    if(wrkManSort){ const k = wrkManSort, nv = w => k === 'pay' ? -(+w.pay || 0) : k === 'pno' ? (parseInt(toEn(String(w.pno || '')), 10) || 1e9) : 0;
      here.sort((a, b) => (k === 'pay' || k === 'pno') ? nv(a) - nv(b) : String(a[k] || '\uffff').localeCompare(String(b[k] || '\uffff'), 'fa')); }
    const gone = workersAll.filter(w => !wrkIsHere(w)).filter(match).filter(roleOk);
    const roles = new Map();
    allHere.forEach(w => { const r = String(w.role || '').trim() || 'بدون سمت'; roles.set(r, (roles.get(r) || 0) + 1); });
    const rows = here.map(rowOf).join('')
      || '<div class="empty">کسی با این نام پیدا نشد.</div>';
    const goneRows = gone.length
      ? '<details class="wman-gone"' + (q ? ' open' : '') + '><summary>کارگران جدا شده — '
        + toFa(gone.length) + ' نفر</summary>'
        + '<div class="xls-note">کل کارگرانِ پروژه اینجا می‌مانند. تاریخ خروج که خالی'
        + ' باشد یعنی هنوز هست، و اگر پر باشد فقط تا همان روز در گزارش‌ها می‌آید.</div>'
        + gone.map(rowOf).join('') + '</details>'
      : '';

    const isOld = false;
    const payDay = allHere.reduce((t, w) => t + (+w.pay || 0), 0), noFin = allHere.filter(w => !w.pay).length;
    const hero0 = '<div class="wm3-kpi">'
      + '<span class="ok"><u>کارگر حاضر</u><b>' + toFa(allHere.length) + '</b><small>' + toFa(roles.size) + ' سمت</small></span>'
      + '<span><u>دستمزد روزانهٔ کل</u><b>' + (payDay ? esc(arToman(payDay)) : '—') + '</b><small>تومان در روز</small></span>'
      + '<span' + (noFin ? ' class="warn"' : '') + '><u>بی‌دریافتی ثبت‌شده</u><b>' + toFa(noFin) + '</b><small>نفر</small></span>'
      + '<span><u>جدا شده</u><b>' + toFa(workersAll.length - allHere.length) + '</b><small>نفر</small></span>'
      + (wrkPending.length ? '<span class="warn"><u>در انتظار تأیید</u><b>' + toFa(wrkPending.length) + '</b><small>درخواست</small></span>' : '')
      + '</div>';
    const hero = hero0 || '<div class="wm2-hero">'
      + '<div class="wm2-ht"><b>مدیریت کارگران</b><small>فهرست کل کارگران پروژه؛ تاریخ‌های حضور هر نفر تعیین می‌کند در گزارش کدام روزها بیاید.</small></div>'
      + '<div class="wm2-kpis">'
      +   '<span class="ok"><b>' + toFa(allHere.length) + '</b><u>کارگر حاضر</u></span>'
      +   '<span><b>' + toFa(workersAll.length - allHere.length) + '</b><u>جدا شده</u></span>'
      +   '<span><b>' + toFa(roles.size) + '</b><u>سمت</u></span>'
      +   (wrkPending.length ? '<span class="warn"><b>' + toFa(wrkPending.length) + '</b><u>در انتظار تأیید</u></span>' : '')
      + '</div></div>';
    return hero + pend
      + '<div class="wrk-bar wm2-bar">'
      +   '<label class="wm2-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>'
      +   '<input type="search" class="wrk-search" id="wmSearch" value="' + esc(String(wrkManQ || '')) + '" '
      +     'placeholder="جست‌وجوی نام، سمت یا کد پرسنلی"></label>'
      +   '<details class="wm3-xl"><summary><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8z"/><path d="M14 3v5h5M9 12l6 6M15 12l-6 6"/></svg><span>اکسل</span></summary>'
      +     '<div class="wm3-xm"><u>فهرست کارگران</u><button type="button" data-wdl="man">دانلود اکسل فهرست</button><button type="button" data-wup="man">آپلود اکسل فهرست</button>'
      +     '<u>اطلاعات مالی (شبا، صاحب حساب، پرداخت)</u><button type="button" data-wfdl="1">دانلود اکسل مالی</button><button type="button" data-wfup="1">آپلود اکسل مالی</button></div></details>'
      +   '<button type="button" class="mini go" id="wmAdd"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg><span>افزودن کارگر</span></button>'
      + '</div>'
      + '<div class="wm2-roles">'
      +   '<button type="button" data-wmrole=""' + (wrkManRole ? '' : ' class="on"') + '>همه<i>' + toFa(allHere.length) + '</i></button>'
      +   Array.from(roles.entries()).sort((x, y) => y[1] - x[1]).map(([r, n]) =>
            '<button type="button" data-wmrole="' + esc(r === 'بدون سمت' ? '-' : r) + '"' + ((wrkManRole === (r === 'بدون سمت' ? '-' : r)) ? ' class="on"' : '') + '>'
            + esc(r) + '<i>' + toFa(n) + '</i></button>').join('')
      + '</div>'
      /* «شاگرد …» پیشنهاد استادها (بنا، جوشکار، کارگر فنی و هر استادکاری که شاگرد ندارد اول) */
      + '<datalist id="wmRoleList">' + Array.from(roles.keys()).filter(r => r !== 'بدون سمت' && !/^\s*شاگرد\s/.test(r)).map(r => '<option value="' + esc(r) + '">').join('')
      +   (function(){ const kidRe = /^\s*شاگرد\s+(.+)$/, M = (workersAll || []).filter(w => wrkIsHere(w) && !kidRe.test(String(w.role || '')) && /بنا|جوشکار|کارگر فنی|استاد|آرماتور|قالب|نجار|کاشی|سنگ|گچ|نقاش|آهنگر|لوله|برق/.test(String(w.role || '')));
          const has = new Set((workersAll || []).map(w => { const m = String(w.role || '').match(kidRe); return m ? nameKey(m[1]) : ''; }).filter(Boolean));
          M.sort((a, b) => (has.has(nameKey(a.name)) - has.has(nameKey(b.name))) || String(a.role || '').localeCompare(String(b.role || ''), 'fa'));
          return M.map(w => '<option value="شاگرد ' + esc(w.name) + '">' + esc(String(w.role || '') + (has.has(nameKey(w.name)) ? ' · شاگرد دارد' : '')) + '</option>').join(''); })()
      + '</datalist>'
      /* وضعیت پایگاه‌داده، همیشه پیدا: تا وقتی فهرست آنجا نباشد هیچ
         تغییری ذخیره نمی‌شود، و کاربر باید بداند چرا. */
      + (workersFromDb
          ? (wrkDbErr ? '<div class="wm-db ok"><i>' + esc(wrkDbErr) + '</i></div>' : '')
          : '<div class="wm-db bad">'
            + '<b>فهرست کارگران از پایگاه‌داده خوانده نشد</b>'
            + '<span>تا وقتی دسترسی برقرار نشود، تغییرها ذخیره نمی‌شوند.</span>'
            + (wrkDbErr ? '<i>' + esc(wrkDbErr) + '</i>' : '')
            + '<span class="wm-dbrow">'
            +   '<button type="button" class="mini" id="wmProbe">بررسی دسترسی</button>'
            + '</span>'
            + '</div>')
      /* اگر ستونی در جدول نیست، همین‌جا و تا وقتی هست دیده می‌شود —
         وگرنه کاربر فکر می‌کند کد پرسنلی و دریافتی ذخیره شده‌اند. */
      + (WRK_MISSING.size
          ? '<div class="wm-db bad">'
            + '<b>این ستون‌ها در جدول کارگران ساخته نشده‌اند و ذخیره نمی‌شوند</b>'
            + '<span>' + esc(Array.from(WRK_MISSING).map(k => WRK_COL_FA[k] || k).join('، '))
            + '</span>'
            + '<span>بقیهٔ تغییرها ثبت شده‌اند. برای این‌ها یک‌بار فایل'
            + ' supabase_workers.sql را در Supabase اجرا کنید؛ بعد همین‌ها هم ذخیره می‌شوند.</span>'
            + '</div>'
          : '')
      + ((!wrkIsAdmin() || wrkPending.length)
          ? '<div class="wm-who">'
            + (wrkIsAdmin() ? ''
               : 'تغییرهای شما برای تأیید ادمین ثبت می‌شود و تا تأیید نشوند اعمال نمی‌شوند.')
            + (wrkPending.length
               ? (wrkIsAdmin() ? '' : ' — ')
                 + toFa(wrkPending.length) + ' درخواست در انتظار تأیید.' : '')
            + '</div>'
          : '')
      + '<div class="rc-title">کارگران فعلی <span class="wrk-stat">'
      +   toFa(here.length) + ' نفر</span></div>'
      + wm3BulkHtml()
      + '<div class="wm3-th"><label class="wm3-ck" title="انتخاب همه"><input type="checkbox" data-wmselall="1"' + (here.length && here.every(w => wrkManSel.has(String(w.id || w.code || ''))) ? ' checked' : '') + '></label>'
      +   [['name', 'نام'], ['role', 'سمت'], ['pno', 'کد'], ['', 'حضور'], ['pay', 'دریافتی روزانه'], ['', 'پرداخت'], ['', 'جریمه']].map(([k, t]) => k ? '<button type="button" data-wmsort="' + k + '" class="' + (wrkManSort === k ? 'on' : '') + '">' + t + (wrkManSort === k ? ' ▾' : '') + '</button>' : '<span>' + t + '</span>').join('') + '<span></span></div>'
      + '<div id="wmRows"' + (isOld ? ' class="ro"' : '') + '>' + rows + goneRows + '</div>';
  }

  /* جابه‌جایی بین زبانه‌ها بی‌پرش: محتوای قبلی تا آماده شدن بعدی سر
     جایش می‌ماند (کمی کم‌رنگ)، ارتفاع ناگهان صفر نمی‌شود، و اگر پشت
     سر هم زبانه عوض شود فقط آخرین درخواست نقاشی می‌شود — پیش‌تر نتیجهٔ
     درخواست کندترِ قبلی گاهی روی زبانهٔ تازه می‌نشست. */
  let wrkRenderTok = 0, wrkRenderedTab = '';
