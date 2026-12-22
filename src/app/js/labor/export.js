  /* ---------- پی‌دی‌اف هر فهرست ----------
     هر مهندس فهرستِ خودش را می‌گیرد: فقط کارگرانی که خودش انتخاب
     کرده، با جای امضا پای همان برگه. اگر همه را خواست، هر مهندس
     یک برگهٔ جدا می‌شود. */
  /* ====== پی‌دی‌اف گزارش کارگری، روی A4 ======
     یک فهرست پیوسته از همهٔ کارگرانِ آن روز، به ترتیب همیشگی — هم
     آن‌هایی که به مهندسی سپرده شده‌اند و هم آن‌هایی که هنوز نه، چون
     برگه باید تصویر کاملِ نیروی آن روز باشد. ستون «مهندس» می‌گوید
     هر نفر دست کیست. پای برگه، همهٔ مهندس‌هایی که آن روز کارگر
     انتخاب کرده‌اند با عکس و نامشان جا برای امضا دارند. */
  function wrkPdfHtml(kind, onlyEng){
    const d = wrkDateVal(), proj = wrkProjVal();
    const ttl = (kind === 'ot') ? 'فرم اضافه کاری کارگران' : 'گزارش روزانهٔ کارگران';

    const all = workersLive.map(w => ({w, c: wrkData[kind].get(w.code || w.name) || null}));
    const picked = all.filter(x => x.c && x.c.engineer);
    if(!picked.length) return '';

    /* ادمین سامانه در برگه‌های چاپی نمی‌آید: نه کادر امضا، نه نام در
       ستون مسئول. نگهبان و نظافت هر روز خودکار به نام او ثبت می‌شوند و
       برای همین نامش همیشه روی برگه‌ها بود. */
    const shown = nm => (nm && !isAdminName(nm)) ? nm : '';
    const engs = [];
    picked.forEach(x => {
      const n0 = shown(x.c.engineer);
      if(n0 && !engs.some(n => nameKey(n) === nameKey(n0))) engs.push(n0);
    });

    /* برگهٔ کامل: همهٔ کارگرانِ آن روز در یک فهرست پیوسته و به همان
       ترتیب همیشگی — کسانی که به مهندسی سپرده شده‌اند از ستون مسئول
       و رنگ سطر پیدایند. «فهرست من» فقط کارگران همان مهندس است. */
    const mine = onlyEng
      ? all.filter(x => x.c && x.c.engineer && nameKey(x.c.engineer) === nameKey(onlyEng))
      : all;
    if(onlyEng && !mine.length) return '';
    const free = all.filter(x => !x.c || !x.c.engineer);
    const signers = onlyEng ? [shown(onlyEng)].filter(Boolean) : engs;

    const hrs = c => {
      const h = kind === 'ot' ? wrkOtH(c) : wrkHours(c && c.t1, c && c.t2);
      return (h != null) ? toFa(h) : '';
    };
    /* سلول مسئول: عکس کوچک مهندس کنار نامش */
    const whoCell = nm => {
      if(!nm) return '<td class="pr-who"></td>';
      const img = avatarOf(nm);
      return '<td class="pr-who">'
        + (img ? '<img class="pw-ava" src="' + esc(img) + '" alt="">'
               : '<span class="pw-ava ph">' + esc(initialsOf(nm)) + '</span>')
        + '<span class="pw-nm">' + esc(nm) + '</span></td>';
    };
    const line = (x, i) => {
      const c = x.c || {};
      const st = wrkStateOf(c.state || 'ok');
      const none = !c.engineer;
      /* ستون وضعیت برداشته شد؛ حالتِ غیرعادی زیر نام می‌نشیند */
      /* فقط اگر سطر بعد از ثبت اول عوض شده: «چه چیزی، از چه به چه، توسط چه کسی» */
      const hist = (wrkLog.get(wrkLogKey(kind, x.w.code || x.w.name)) || [])
        .map(h => '<u class="pr-tag pr-chg">' + esc((isAdminName(h.by) ? '' : h.by + ': ') + h.text) + '</u>').join('');
      const tag = ((kind === 'daily' && !none && st.k !== 'ok')
        ? '<u class="pr-tag">' + esc(st.t) + '</u>' : '') + hist;
      return '<tr' + (none ? ' class="pr-none-row"' : '') + '>'
        + '<td class="idx">' + toFa(i + 1) + '</td>'
        + '<td class="c">' + esc(toFa(x.w.pno || x.w.code || '')) + '</td>'
        + '<td class="pr-nm">' + esc(x.w.name) + tag + '</td>'
        + '<td>' + esc(x.w.role || '') + '</td>'
        + '<td>' + esc(c.activity || '') + '</td>'
        + '<td>' + esc(c.zone || '') + '</td>'
        + '<td class="c">' + esc(toFa(c.t1 || '')) + '</td>'
        + '<td class="c">' + esc(toFa(c.t2 || '')) + '</td>'
        + (kind === 'ot' ? '<td class="c">' + hrs(c) + '</td>' : '')
        + whoCell(shown(c.engineer || ''))
        + '</tr>';
    };

    const cols = kind === 'ot'
      ? ['#','کد','نام و نام خانوادگی','سمت','شرح اضافه کار','محل کارکرد','شروع','پایان','مدت','مسئول']
      : ['#','کد','نام و نام خانوادگی','سمت','شرح فعالیت روزانه','محل کارکرد','ورود','خروج','مسئول'];

    const wid = (kind === 'ot')
      ? ['4%','6%','16%','12%','20%','9%','5.5%','5.5%','5%','17%']
      : ['4%','6.5%','17%','13%','22%','9.5%','6%','6%','16%'];
    const cNum = (kind === 'ot') ? [1,6,7,8] : [1,6,7];

    const tbl = (list, from) =>
      '<table class="pr wrk">'
      + '<colgroup>' + wid.map(w => '<col style="width:' + w + '">').join('') + '</colgroup>'
      + '<thead><tr>' + cols.map((c, i) =>
          '<th' + (i === 0 ? ' class="idx"' : (cNum.indexOf(i) !== -1 ? ' class="c"' : ''))
          + '>' + c + '</th>').join('') + '</tr></thead>'
      + '<tbody>' + list.map((x, i) => line(x, from + i)).join('') + '</tbody>'
      + '</table>';

    const tOt = (kind === 'ot')
      ? mine.reduce((t, x) => t + ((x.c && wrkOtH(x.c)) || 0), 0) : 0;
    const absent = (kind === 'daily')
      ? mine.filter(x => x.c && (x.c.state || 'ok') === 'off').length : 0;
    const nPick = mine.filter(x => x.c && x.c.engineer).length;

    return '<section>'
      + '<div class="pr-head">'
      +   '<div><h1>' + ttl + '</h1>'
      +     '<div class="sub">' + esc(proj || '') + ' — '
      +     esc(wrkDayLabel(d).split(' —')[0]) + '</div></div>'
      +   '<div class="pr-id">تاریخ: <b>' + esc(d) + '</b><br>'
      +     (onlyEng ? 'مهندس: <b>' + esc(onlyEng) + '</b>'
                     : 'نفرات: <b>' + toFa(mine.length) + '</b>')
      +   '</div>'
      + '</div>'
      + '<div class="pr-meta">'
      +   '<div>کل فهرست<b>' + toFa(mine.length) + ' نفر</b></div>'
      +   '<div>' + (kind === 'ot' ? 'دارای اضافه کاری' : 'واگذارشده')
      +     '<b>' + toFa(nPick) + ' نفر</b></div>'
      +   (kind === 'ot'
            ? '<div>جمع اضافه کاری<b>' + toFa(Math.round(tOt * 10) / 10) + ' ساعت</b></div>'
            : '<div>غایب<b>' + toFa(absent) + ' نفر</b></div>')
      +   (onlyEng
            ? '<div>مسئول<b>' + esc(onlyEng) + '</b></div>'
            : '<div>' + (kind === 'ot' ? 'بدون اضافه کاری' : 'بدون مسئول')
              + '<b>' + toFa(free.length) + ' نفر</b></div>')
      + '</div>'
      + tbl(mine, 0)
      + (onlyEng ? '' :
          '<div class="pr-note">سطرهای کم‌رنگ، کارگرانی هستند که '
          + (kind === 'ot' ? 'برای آن‌ها اضافه کاری ثبت نشده' : 'به کسی سپرده نشده‌اند')
          + '.</div>')
      + wrkSignHtml(signers)
      + '<div class="pr-foot"><span>جمع فهرست: ' + toFa(mine.length) + ' نفر</span>'
      +   '<span>' + esc(d) + '</span></div>'
      + '</section>';
  }

  /* نوار امضا: هر مهندسی که کارگر انتخاب کرده، با عکس و نامش، و جای
     امضای سرپرست کارگاه. */
  function wrkSignHtml(engs){
    const box = (nm, role) => {
      const img = nm ? avatarOf(nm) : '';
      return '<div class="ps-box">'
        + '<div class="ps-top">'
        +   (nm
              ? (img ? '<img class="ps-ava" src="' + esc(img) + '" alt="">'
                     : '<span class="ps-ava ph">' + esc(initialsOf(nm)) + '</span>')
              : '<span class="ps-ava ph"></span>')
        +   '<span class="ps-nm"><b>' + esc(nm || role) + '</b>'
        +     '<u>' + esc(nm ? role : 'نام و نام خانوادگی') + '</u></span>'
        + '</div>'
        + '<span class="ps-line">امضا و تأیید</span>'
        + '</div>';
    };
    /* یک نفر = یک کادر. اگر مدیریت کارگری خودش کارگر هم انتخاب کرده
       باشد، دو کادر نمی‌گیرد؛ هر دو نقش روی یک کادر می‌آید. */
    const seen = [];
    (engs || []).filter(n => n && !isAdminName(n)).forEach(n => {
      if(!seen.some(x => nameKey(x.nm) === nameKey(n))) seen.push({nm: n, roles:[roleOf(n) || 'مهندس اجرا']});
    });
    return '<div class="pr-signwrap">'
      + '<div class="pr-signttl">تأیید و امضا</div>'
      + '<div class="pr-sign">'
      +   seen.map(x => box(x.nm, x.roles.join(' · '))).join('')
      +   box('', 'سرپرست کارگاه')
      + '</div></div>';
  }

  /* نام با عکس، برای خانه‌های سربرگ فرم چاپی */
  function wrkFaceCell(nm){
    if(!nm) return '';
    const img = avatarOf(nm);
    return '<span class="mp-face">'
      + (img ? '<img src="' + esc(img) + '" alt="">'
             : '<i class="ph">' + esc(initialsOf(nm)) + '</i>')
      + '<b>' + esc(nm) + '</b></span>';
  }
  /* فرم انتقال مصالح، دقیقاً هم‌شکل فرمی که روی سایت پر می‌شود:
     خانه‌های برچسب‌دار، نه جدول. هر برگه به اندازهٔ ردیف‌های واقعی
     است و هیچ ردیف خالی زیرش نمی‌آید. */
  /* پی‌دی‌اف انتقال مصالح: هر ردیف یک فرم کامل (سربرگ، خانه‌ها و جای
     امضا) به اندازهٔ نیم برگ A4؛ دو فرم در هر برگه و امضای هر فرم همیشه
     روی همان برگه. خانه‌ها طوری چیده شده‌اند که هیچ سطری خانهٔ خالیِ
     سیاه نداشته باشد. */
  function wrkMatPdfHtml(only){
    const d = wrkDateVal(), proj = wrkProjVal() || ('پروژه ' + ((document.getElementById('brandProject') || {}).textContent || '')).trim();
    const dayNm = wrkDayLabel(d).split(' —')[0];
    const rows = (only && only.length ? only : wrkMat)
      .filter(r => String(r.material || '').trim());
    if(!rows.length) return '';
    const fld = (lb, val, cls) =>
      '<div class="mf-f' + (cls ? ' ' + cls : '') + '">'
      + '<span>' + esc(lb) + '</span>'
      + '<b>' + esc(val == null || val === '' ? '—' : String(val)) + '</b></div>';
    const box = (nm, role) => {
      const img = nm ? avatarOf(nm) : '';
      return '<div class="ps-box">'
        + '<div class="ps-top">'
        +   (nm ? (img ? '<img class="ps-ava" src="' + esc(img) + '" alt="">' : '<span class="ps-ava ph">' + esc(initialsOf(nm)) + '</span>')
                : '<span class="ps-ava ph"></span>')
        +   '<span class="ps-nm"><b>' + esc(nm || role) + '</b><u>' + esc(nm ? role : 'نام و نام خانوادگی') + '</u></span>'
        + '</div><span class="ps-line">امضا و تأیید</span></div>';
    };
    const form = (r, i) => {
      const who = String(r.who || r.expert || '').trim();
      const shownWho = (who && !isAdminName(who)) ? who : '';
      return '<div class="mat-form mf2">'
        + '<div class="mp-t1">' + esc(proj) + '</div>'
        + '<div class="mp-t2">فرم درخواست و انتقال مصالح' + (rows.length > 1 ? ' — ردیف ' + toFa(i + 1) : '') + '</div>'
        + '<div class="mf-head">'
        +   fld('روز', dayNm) + fld('تاریخ', toFa(d))
        +   '<div class="mf-f"><span>کارشناس اجرایی</span>' + (shownWho ? wrkFaceCell(shownWho) : '<b>—</b>') + '</div>'
        + '</div>'
        + '<div class="mf-row">'
        +   fld('نوع مصالح', r.material, 'wide')
        +   fld('مقدار', toFa(r.qty == null ? '' : r.qty)) + fld('واحد', r.unit) + fld('نحوهٔ انتقال بار', r.method)
        +   fld('طرف انتقال', r.party, 'wide')
        +   fld('مبدأ انتقال', r.src, 'half') + fld('مقصد انتقال', r.dst, 'half')
        +   fld('توضیحات', r.note, 'wide')
        + '</div>'
        + '<div class="pr-sign mf2-sign">' + box(shownWho, roleOf(shownWho) || 'کارشناس اجرایی') + box('', 'سرپرست کارگاه') + '</div>'
        + '<div class="mp-note">* به جهت سهولت تأمین مصالح، این فرم می‌بایست تا ساعت ۱۵:۰۰ روز قبل تحویل گردد.</div>'
        + '</div>';
    };
    const pages = [];
    for(let i = 0; i < rows.length; i += 2) pages.push(rows.slice(i, i + 2).map((r, k) => form(r, i + k)).join('<div class="mf2-cut"></div>'));
    return pages.map(h => '<section class="matp">' + h + '</section>').join('');
  }

  /* نام فایل پی‌دی‌اف همان چیزی است که مرورگر پیشنهاد می‌دهد، و آن هم
     عنوان صفحه است. پس عنوان را فارسی و ملموس می‌گذاریم:
     «گزارش روزانه کارگران - ۱۴۰۵-۰۶-۲۸ - آقای فلانی». */
  function wrkPrint(html, fileName){
    const area = document.getElementById('printArea');
    if(!area) return;
    area.innerHTML = html;
    const old = document.title;
    document.title = fileName;
    const back = () => { document.title = old; };
    window.addEventListener('afterprint', back, {once:true});
    setTimeout(back, 60000);
    window.print();
  }
  const pdfDay = () => toFa(wrkDateVal()).replace(/\//g,'-');

  function wrkPdf(kind, onlyMine){
    if(kind === 'mat'){
      const html = wrkMatPdfHtml();
      if(!html){ showDialog('warn','چیزی برای چاپ نیست','اول دست‌کم یک ردیف مصالح بنویسید.'); return; }
      wrkPrint(html, 'فرم انتقال مصالح - ' + pdfDay());
      return;
    }
    const me = wrkMe();
    const html = wrkPdfHtml(kind, onlyMine ? me : '');
    if(!html){
      showDialog('warn','چیزی برای چاپ نیست',
        onlyMine ? 'هنوز کارگری به نام شما انتخاب نشده است.' : 'هنوز کارگری انتخاب نشده است.');
      return;
    }
    const base = (kind === 'ot') ? 'فرم اضافه کاری کارگران' : 'گزارش روزانه کارگران';
    wrkPrint(html, base + ' - ' + pdfDay() + (onlyMine && me ? ' - ' + me : ''));
  }

  /* ---------- اکسل هر بخش ---------- */
  const WRK_XLS = {
    daily: {sheet:'روزانه', cols:['کد پرسنلی','ردیف','نام و نام خانوادگی','سمت','شرح فعالیت روزانه','محل کارکرد','ورود','خروج','وضعیت','مسئول']},
    ot:    {sheet:'اضافه کاری', cols:['کد پرسنلی','ردیف','نام و نام خانوادگی','سمت','شرح اضافه کار','محل کارکرد','شروع','پایان','مدت','مسئول']},
    mat:   {sheet:'انتقال مصالح', cols:['نوع مصالح','مقدار','واحد','مبدأ انتقال','مقصد انتقال','طرف انتقال','نحوهٔ انتقال بار','توضیحات']},
    man:   {sheet:'کارگران', cols:['کد پرسنلی','ردیف','نام و نام خانوادگی','سمت','از تاریخ','تا تاریخ','دریافتی روزانه','جریمه (روز)','شماره شبا','دریافتی جدید','از ماه']}
  };
  function wrkXlsDownload(kind){
    if(!window.XLSX){ showDialog('err','اکسل در دسترس نیست','کتابخانهٔ اکسل بارگذاری نشده.'); return; }
    const cfg = WRK_XLS[kind];
    const d = wrkDateVal();
    let aoa = [cfg.cols];
    if(kind === 'mat'){
      wrkMat.forEach(r => aoa.push([r.material, r.qty, r.unit, r.src, r.dst, r.party, r.method || '', r.note]));
      if(aoa.length === 1) aoa.push(['','','','','','','']);
    }else if(kind === 'man'){
      workersAll.forEach(w => { const l = (w.ph || [])[(w.ph || []).length - 1];
        aoa.push([w.pno || '', w.sort, w.name, w.role,
        w.joinDate || '', w.leftDate || '', w.pay || '', w.fine || '', w.iban || '', l ? l.p : '', l ? l.m : '']); });
    }else{
      workersLive.forEach(w => {
        const c = wrkData[kind].get(w.code || w.name) || {};
        const row = [w.pno || w.code, w.sort, w.name, w.role, c.activity || '', c.zone || '',
                     toEn(c.t1 || ''), toEn(c.t2 || '')];
        if(kind === 'ot') row.push(wrkOtH(c) || '');
        else row.push(wrkStateOf(c.state || 'ok').t);
        row.push(c.engineer || '');
        aoa.push(row);
      });
    }
    const wb = XLSX.utils.book_new();
    const sh = XLSX.utils.aoa_to_sheet([[cfg.sheet + ' — ' + d]].concat([[]]).concat(aoa));
    if(kind === 'daily' || kind === 'ot' || kind === 'man'){
      const tc = cfg.cols.map((c, i) => (/^(ورود|خروج|شروع|پایان)$/.test(c) ? i : -1)).filter(i => i >= 0);
      wrkXlsTypes(sh, tc, [cfg.cols.indexOf('کد پرسنلی')], 2);
    }
    sh['!cols'] = cfg.cols.map((c, i) => ({wch: i === 2 ? 22 : (i === 4 ? 40 : 12)}));
    XLSX.utils.book_append_sheet(wb, sh, cfg.sheet);
    XLSX.writeFile(wb, (kind === 'ot' ? 'اضافه کاری کارگران - '
      : kind === 'mat' ? 'انتقال مصالح - ' : 'گزارش روزانه کارگران - ')
      + toFa(d).replace(/\//g,'-') + '.xlsx');
  }

  /* اکسل مالی کارگران: شبا، صاحب حساب، بانک، نحوهٔ پرداخت، نقدی آخر ماه، دریافتی روزانهٔ این ماه */
  const WF_PM_T = {bank:'واریز به حساب', cash:'نقدی', mix:'واریز + نقدی'};
  const wfPmOf = t => { t = String(t || '').trim(); if(!t) return ''; if(/\+|هر دو|ترکیب/.test(t)) return 'mix'; if(/نقد/.test(t)) return 'cash'; if(/واریز|حساب|بانک/.test(t)) return 'bank'; return ''; };
  async function wfXlsDownload(){
    if(!window.XLSX){ showDialog('err','اکسل در دسترس نیست','کتابخانهٔ اکسل بارگذاری نشده.'); return; }
    try{ await wfLoad(true); workersAll.forEach(wfApply); }catch(e){}
    const m = (todayShamsi() || '').slice(0, 7);
    const cols = ['کد پرسنلی','نام و نام خانوادگی','سمت','وضعیت','شماره شبا','بانک','صاحب حساب','نحوهٔ پرداخت','نقدی آخر ماه (ریال)','دریافتی روزانهٔ این ماه (ریال)'];
    const aoa = [cols].concat(workersAll.map(w => [w.pno || w.code || '', w.name || '', w.role || '', wrkIsHere(w) ? 'در پروژه' : 'جدا شده', w.iban || '', wfBank(w.iban || ''), w.holder || '',
      WF_PM_T[w.payMode] || '', w.cash || '', (function(){ try{ return wrkPayAt(w, todayShamsi()) || w.pay || ''; }catch(e){ return w.pay || ''; } })()]));
    const wb = XLSX.utils.book_new();
    const sh = XLSX.utils.aoa_to_sheet([['اطلاعات مالی کارگران — ' + toFa(m)], []].concat(aoa));
    sh['!cols'] = cols.map((c, i) => ({wch: i === 4 ? 30 : i === 1 || i === 6 ? 22 : 14}));
    try{ wrkXlsTypes(sh, [], [0, 4], 2); }catch(e){}
    XLSX.utils.book_append_sheet(wb, sh, 'مالی');
    XLSX.writeFile(wb, 'اطلاعات مالی کارگران - ' + toFa(m).replace(/\//g, '-') + '.xlsx');
  }
  async function wfXlsUpload(aoa){
    let hi = -1; for(let i = 0; i < Math.min(aoa.length, 12); i++){ if((aoa[i] || []).some(x => /شماره شبا/.test(String(x)))){ hi = i; break; } }
    if(hi === -1){ showDialog('err','سرصفحه پیدا نشد','فایل را از «دانلود اکسل مالی» بگیرید و همان را پر کنید.'); return; }
    const head = aoa[hi].map(x => String(x || '').trim()), col = n => head.findIndex(h => h.indexOf(n) === 0);
    const cK = col('کد پرسنلی'), cN = col('نام و نام خانوادگی'), cI = col('شماره شبا'), cH = col('صاحب حساب'), cP = col('نحوهٔ پرداخت'), cC = col('نقدی آخر ماه');
    try{ await wfLoad(true); workersAll.forEach(wfApply); }catch(e){}
    const rows = aoa.slice(hi + 1).filter(r => (r || []).some(x => String(x == null ? '' : x).trim() !== ''));
    const bad = [], miss = [], todo = [];
    rows.forEach(r => { const k = toEn(String(cK >= 0 ? r[cK] : '').trim()), n = String(cN >= 0 ? r[cN] : '').trim();
      const w = workersAll.find(x => (k && (toEn(String(x.pno || '')) === k || String(x.code) === k)) || (!k && n && nameKey(x.name) === nameKey(n)));
      if(!w){ if(n || k) miss.push(n || k); return; }
      const ib = cI >= 0 ? wfIban(r[cI]) : (w.iban || ''); if(ib && !wfIbanOk(ib)){ bad.push(w.name); return; }
      const ho = cH >= 0 ? String(r[cH] || '').trim() : (w.holder || ''), pm = cP >= 0 ? wfPmOf(r[cP]) : (w.payMode || '');
      const ca = cC >= 0 ? (Number(toEn(String(r[cC] || '')).replace(/[^\d]/g, '')) || 0) : (+w.cash || 0);
      if(ib !== (w.iban || '') || ho !== (w.holder || '') || pm !== (w.payMode || '') || ca !== (+w.cash || 0)) todo.push([w, {iban: ib, ph: w.ph || [], holder: ho, pm, cash: ca}]); });
    if(bad.length){ showDialog('warn','شماره شبا درست نیست','شبای این افراد درست نیست (IR و ۲۴ رقم): ' + bad.slice(0, 6).join('، ') + (bad.length > 6 ? ' و …' : '')); return; }
    if(!todo.length){ showDialog('ok','تغییری نبود', miss.length ? 'این افراد در فهرست کارگران پیدا نشدند: ' + miss.slice(0, 6).join('، ') : 'اطلاعات مالی همه همان قبلی است.'); return; }
    if(!(await askConfirm('ثبت اطلاعات مالی', 'اطلاعات مالی ' + toFa(todo.length) + ' کارگر از این فایل ثبت می‌شود.' + (miss.length ? '\n' + toFa(miss.length) + ' ردیف در فهرست کارگران پیدا نشد.' : ''), 'ثبت کن'))) return;
    let ok = 0; for(const [w, o] of todo){ try{ await wfSave(w, o); ok++; }catch(e){} }
    showDialog('ok','ثبت شد','اطلاعات مالی ' + toFa(ok) + ' کارگر ثبت شد.');
    try{ await wrkRender(); }catch(e){}
  }
  async function wrkXlsUpload(kind, file){
    if(!window.XLSX){ showDialog('err','اکسل در دسترس نیست','کتابخانهٔ اکسل بارگذاری نشده.'); return; }
    let wb;
    try{
      const buf = await file.arrayBuffer();
      wb = XLSX.read(buf, {type:'array', cellDates:true});
    }catch(e){ showDialog('err','فایل خوانده نشد','این فایل اکسل خوانده نشد.'); return; }
    const sn = wb.SheetNames[0];
    const aoa = XLSX.utils.sheet_to_json(wb.Sheets[sn], {header:1, raw:true, defval:''});
    if(kind === 'fin'){ await wfXlsUpload(aoa); return; }
    /* سرصفحه هر جای فایل باشد پیدا می‌شود */
    let hi = -1;
    for(let i = 0; i < Math.min(aoa.length, 12); i++){
      const r = (aoa[i] || []).map(x => normKey(x));
      if(r.some(x => /نام و نام خانوادگی|نوع مصالح/.test(x))){ hi = i; break; }
    }
    if(hi === -1){ showDialog('err','سرصفحه پیدا نشد','فایل را از همین‌جا دانلود و همان را پر کنید.'); return; }
    const head = (aoa[hi] || []).map(x => normKey(x));
    const col = nm => head.indexOf(normKey(nm));
    const body = aoa.slice(hi + 1).filter(r => (r || []).some(x => String(x == null ? '' : x).trim() !== ''));

    if(kind === 'mat'){
      /* ردیف‌های ثبت‌شدهٔ خودِ کاربر با فایل جایگزین می‌شوند؛ ردیف‌های دیگران می‌مانند */
      const keepOthers = wrkMat.filter(r => r.id && !matCanEdit(r));
      wrkMat.forEach(r => { if(r.id && matCanEdit(r)) wrkMatGone.add(r.id); });
      wrkMat = keepOthers.concat(body.map(r => ({
        material: String(r[col('نوع مصالح')] || '').trim(),
        qty: r[col('مقدار')] == null ? '' : r[col('مقدار')],
        unit: String(r[col('واحد')] || '').trim(),
        src: String(r[col('مبدأ انتقال')] || '').trim(),
        dst: String(r[col('مقصد انتقال')] || '').trim(),
        party: String(r[col('طرف انتقال')] || '').trim(),
        method: col('نحوهٔ انتقال بار') >= 0 ? String(r[col('نحوهٔ انتقال بار')] || '').trim() : '',
        note: String(r[col('توضیحات')] || '').trim(),
        who: wrkMe()
      })).filter(x => x.material));
      if(!wrkMat.length) wrkMat = [{material:'', qty:'', unit:'', src:'', dst:'', party:'', note:'', who: wrkMe()}];
      await wrkRender();
      showDialog('ok','خوانده شد', toFa(wrkMat.length) + ' ردیف از فایل آمد. برای ثبت، دکمهٔ ثبت را بزنید.');
      return;
    }

    if(kind === 'man'){
      const rows = body.map((r, i) => {
        const nm = String(r[col('نام و نام خانوادگی')] || '').trim();
        if(!nm) return null;
        const role = String(r[col('سمت')] || '').trim();
        const pno = String(r[col('کد پرسنلی')] != null ? r[col('کد پرسنلی')] : (r[col('کد')] || '')).trim();
        const jd = col('از تاریخ') >= 0 ? (xlDate(r[col('از تاریخ')]) || null) : null;
        const ld = col('تا تاریخ') >= 0 ? (xlDate(r[col('تا تاریخ')]) || null) : null;
        const stx = col('وضعیت') >= 0 ? String(r[col('وضعیت')] || '').trim() : '';
        const pv = col('دریافتی روزانه') >= 0
          ? (Number(toEn(String(r[col('دریافتی روزانه')] || '')).replace(/[^\d]/g,'')) || null) : null;
        const fv = col('جریمه (روز)') >= 0
          ? (Number(toEn(String(r[col('جریمه (روز)')] || '')).replace(/[^\d.]/g,'')) || null) : null;
        return {code: pno || ('X' + String(i + 1).padStart(3,'0')),
                personnel_no: pno || null,
                sort: Number(toEn(String(r[col('ردیف')] || ''))) || (i + 1),
                name: nm, role: role,
                join_date: jd, left_date: ld, daily_pay: pv, fine_days: fv,
                shift: /نگهبان\s*شب/.test(role) ? 'night' : 'day',
                active: ld ? false : !/جدا/.test(stx),
                __ib: col('شماره شبا') >= 0 ? wfIban(r[col('شماره شبا')]) : '',
                __np: col('دریافتی جدید') >= 0 ? (Number(toEn(String(r[col('دریافتی جدید')] || '')).replace(/[^\d]/g,'')) || 0) : 0,
                __nm: col('از ماه') >= 0 ? wfMonth(r[col('از ماه')]) : ''};
      }).filter(Boolean);
      const badIb = rows.filter(r => r.__ib && !wfIbanOk(r.__ib));
      if(badIb.length){ showDialog('warn','شماره شبا درست نیست', 'شبای این افراد درست نیست (باید IR و ۲۴ رقم باشد): ' + badIb.slice(0, 5).map(r => r.name).join('، ')); return; }
      const fin = rows.map(r => { const o = {code: r.code, ib: r.__ib, np: r.__np, nm: r.__nm}; delete r.__ib; delete r.__np; delete r.__nm; return o; });
      if(!rows.length){ showDialog('err','ردیفی پیدا نشد','ستون «نام و نام خانوادگی» را پر کنید.'); return; }
      const yes = await askConfirm('جایگزینی فهرست کارگران',
        'فهرست فعلی با ' + toFa(rows.length) + ' ردیف این فایل جایگزین می‌شود.'
        + ' تاریخ ورود و خروج هر نفر از همان فایل خوانده می‌شود.', 'جایگزین کن');
      if(!yes) return;
      try{
        const st = await wrkRequest({kind:'bulk', payload:{rows: rows}});
        if(st === 'done'){
          await wrkLoadWorkers(true);
          /* شبا و «دریافتی جدید از ماه …» هر نفر */
          let nf = 0;
          for(const f of fin){
            const w = workersAll.find(x => String(x.code) === String(f.code)); if(!w) continue;
            const ph = (w.ph || []).slice(); if(f.np && f.nm){ const k = ph.findIndex(x => x.m === f.nm); if(k === -1) ph.push({m: f.nm, p: f.np}); else ph[k] = {m: f.nm, p: f.np}; }
            const ib = f.ib || w.iban || '';
            if(ib !== (w.iban || '') || ph.length !== (w.ph || []).length || JSON.stringify(ph) !== JSON.stringify(w.ph || [])){ try{ await wfSave(w, {iban: ib, ph}); nf++; }catch(e){} }
          }
          showDialog('ok','جایگزین شد','فهرست کارگران با ' + toFa(rows.length) + ' ردیف جایگزین شد.' + (nf ? '\nاطلاعات مالی ' + toFa(nf) + ' نفر هم ثبت شد.' : ''));
        }else{
          showDialog('ok','ثبت شد','درخواست جایگزینی فهرست برای تأیید ادمین ثبت شد.');
        }
        await wrkRender();
      }catch(err){ showDialog('err','انجام نشد', friendlyErr(err)); }
      return;
    }

    // روزانه و اضافه کاری: شرح و ساعت‌ها از فایل خوانده و روی فرم می‌نشینند
    const me = wrkMe();
    const cAct = col(kind === 'ot' ? 'شرح اضافه کار' : 'شرح فعالیت روزانه');
    const c1 = col(kind === 'ot' ? 'شروع' : 'ورود');
    const c2 = col(kind === 'ot' ? 'پایان' : 'خروج');
    const cEng = col('مسئول') >= 0 ? col('مسئول') : col('مهندس');
    const cZone = col('محل کارکرد');
    const cSt = col('وضعیت');
    let n = 0;
    body.forEach(r => {
      const cCode = col('کد پرسنلی') >= 0 ? col('کد پرسنلی') : col('کد');
      const code = cCode >= 0 ? String(r[cCode] == null ? '' : r[cCode]).trim() : '';
      const nm = String(r[col('نام و نام خانوادگی')] || '').trim();
      const w = workersLive.find(x =>
        (code && (String(x.code) === code || String(x.pno || '') === code))
        || (nm && nameKey(x.name) === nameKey(nm)));
      if(!w) return;
      const act = cAct >= 0 ? String(r[cAct] || '').trim() : '';
      /* ساعت در اکسل ممکن است تاریخ، کسری از روز یا متن باشد */
      const xt = v => {
        if(v instanceof Date) return String(v.getHours()).padStart(2, '0') + ':' + String(v.getMinutes()).padStart(2, '0');
        if(typeof v === 'number' && v > 0 && v < 1){ const mi = Math.round(v * 1440); return wrkNormTime(Math.floor(mi / 60) + ':' + (mi % 60)); }
        return wrkNormTime(v);
      };
      const t1 = c1 >= 0 ? xt(r[c1]) : '';
      const t2 = c2 >= 0 ? xt(r[c2]) : '';
      let eng = cEng >= 0 ? String(r[cEng] || '').trim() : '';
      if(!act && !t1 && !eng) return;
      // بدون اجازهٔ ویرایش گزارش دیگران، فایل فقط سطرهای خود شخص را پر می‌کند
      if(!wrkCanEditAny()){
        const was = wrkData[kind].get(w.code || w.name);
        if(was && !wrkCanEditRow(was)) return;
        eng = me;
      }
      wrkDirty[kind].add(w.code || w.name);
      const def = wrkDefTimes(wrkDateVal(), w);
      const stTx = cSt >= 0 ? String(r[cSt] || '').trim() : '';
      const stK = (WRK_STATES.find(x => x.t === stTx) || {k:'ok'}).k;
      wrkData[kind].set(w.code || w.name, {
        activity: act, engineer: eng || me,
        zone: cZone >= 0 ? String(r[cZone] || '').trim() : '',
        state: stK,
        t1: t1 || (kind === 'ot' ? '' : def[0]),
        t2: t2 || (kind === 'ot' ? '' : def[1])
      });
      n++;
    });
    await wrkRender();
    showDialog(n ? 'ok' : 'warn', n ? 'خوانده شد' : 'چیزی خوانده نشد',
      n ? toFa(n) + ' کارگر از فایل روی فرم نشست. برای ثبت، دکمهٔ ثبت را بزنید.'
        : 'هیچ نامی از فایل با فهرست کارگران جور نشد.');
  }

