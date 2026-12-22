  /* ====== خروجی Excel و PDF بخش اداری ======
     هر دسته (صورت وضعیت، قرارداد، صورتجلسه، نامه) دو دکمه دارد و
     نوار پرش بالای صفحه هم «خروجی همه» را دارد. همهٔ موارد ثبت‌شدهٔ
     آن دسته بیرون می‌آیند، مستقل از فیلترهای صفحه، با همان ترتیب
     نمایش. Excel هر دسته را در یک برگه می‌گذارد؛ PDF از چاپ مرورگر
     ساخته می‌شود (در پنجرهٔ چاپ «ذخیره به PDF» را بزنید). */
  const ADM_XCOLS = (function(){
    const g = k => r => exact(r, k);
    const money = k => r => moneyNum2(exact(r, k)) || '';
    const rounds = r => { try{ return reviewRoundsOf(r).length || ''; }catch(e){ return ''; } };
    const rvWho = r => { try{ return reviewersOf(r).join('، '); }catch(e){ return ''; } };
    const rv = r => { try{ return effectiveReview(r) || ''; }catch(e){ return exact(r, 'وضعیت رسیدگی'); } };
    const age = r => { const d = daysSince(exact(r, 'تاریخ ارسال')); return d == null ? '' : d; };
    const flow = [
      ['تاریخ ابلاغ', g('تاریخ ارسال')],
      ['گردش داخلی', r => rvStartOf(r, 'rvIS')],
      ['دورهای بررسی داخلی', rounds],
      ['مسئولین بررسی', rvWho],
      ['تأیید داخلی', g('rvIOk')],
      ['گردش پیمانکار', r => rvStartOf(r, 'rvPS')],
      ['گردش کارفرما', r => rvStartOf(r, 'rvCS')],
      ['تأیید نهایی', g('rvCOk')],
      ['موعد اتمام', g('موعد اتمام')],
      ['روز از ابلاغ', age]
    ];
    return {
      statement: [
        ['شماره صورت وضعیت', g('شماره صورت وضعیت')], ['نام قرارداد', g('نام قرارداد')],
        ['شماره قرارداد', g('شماره قرارداد')], ['طرف قرارداد', g('طرف قرارداد')],
        ['مبلغ صورت وضعیت (ریال)', money('مبلغ صورت وضعیت')], ['مبلغ پرداختی (ریال)', money('مبلغ پرداختی')],
        ['وضعیت پرداخت', g('وضعیت پرداخت')], ['تاریخ پرداخت', g('تاریخ پرداخت')],
        ['نوع ابلاغ', r => notifyLabel(exact(r, 'نوع ابلاغ'))], ['وضعیت رسیدگی', rv]
      ].concat(flow).concat([
        ['مسئول', g('مسئول')], ['تهیه‌کننده', g('مهندس')], ['توضیحات', g('توضیحات')], ['پیوست', g('لینک')]
      ]),
      contract: [
        ['شماره قرارداد', g('شماره قرارداد')], ['عنوان قرارداد', g('عنوان قرارداد')],
        ['الحاقیه', g('شماره الحاقیه')], ['طرف قرارداد', g('طرف قرارداد')],
        ['موضوع قرارداد', g('موضوع قرارداد')],
        ['مبلغ قرارداد (ریال)', money('مبلغ قرارداد')], ['مبلغ پرداختی (ریال)', money('مبلغ پرداختی')],
        ['تاریخ شروع قرارداد', g('تاریخ شروع قرارداد')],
        ['وضعیت ابلاغ', r => notifyLabel(exact(r, 'وضعیت ابلاغ'))], ['وضعیت رسیدگی', rv]
      ].concat(flow).concat([
        ['مسئول', g('مسئول')], ['تهیه‌کننده', g('مهندس')], ['پیوست', g('لینک')]
      ]),
      minute: [
        ['شناسه جلسه', g('شناسه جلسه')], ['موضوع صورتجلسه', g('موضوع صورتجلسه')],
        ['تاریخ صورتجلسه', g('تاریخ صورتجلسه')], ['ردیف بند', g('ردیف بند')],
        ['شرح بند', g('شرح بند')], ['نوع بند', g('نوع بند')], ['مسئول', g('مسئول')],
        ['تاریخ اقدام', g('تاریخ اقدام')], ['وضعیت ابلاغ', r => notifyLabel(exact(r, 'وضعیت ابلاغ'))],
        ['انجام شده', r => isOne(exact(r, 'انجام شده')) ? 'بله' : ''], ['تاریخ تکمیل', g('تاریخ تکمیل')],
        ['تهیه‌کننده', g('مهندس')], ['پیوست', g('لینک')]
      ],
      design: [
        ['شماره مدرک', g('شماره مدرک')], ['عنوان مدرک', g('عنوان مدرک')], ['رشته', g('رشته')],
        ['ویرایش', g('ویرایش')], ['طراح / مشاور', g('طراح')], ['تاریخ دریافت', g('تاریخ ارسال')],
        ['وضعیت مدرک', g('وضعیت مدرک')], ['وضعیت ابلاغ', r => notifyLabel(exact(r, 'وضعیت ابلاغ'))],
        ['موعد اتمام', g('موعد اتمام')], ['روز از دریافت', age], ['مسئول', g('مسئول')],
        ['تهیه‌کننده', g('مهندس')], ['توضیحات', g('توضیحات')], ['پیوست', g('لینک')]
      ],
      letter: [
        ['شماره نامه', g('شماره نامه')], ['موضوع نامه', g('موضوع نامه')], ['طرف مقابل', g('طرف مقابل')],
        ['تاریخ ارسال', g('تاریخ ارسال')], ['وضعیت ابلاغ', r => notifyLabel(exact(r, 'وضعیت ابلاغ'))],
        ['موعد اتمام', g('موعد اتمام')], ['مسئول', g('مسئول')], ['تهیه‌کننده', g('مهندس')], ['پیوست', g('لینک')]
      ]
    };
  })();

  function admXRows(kind){
    const rows = (adminAll || []).filter(x => x.kind === kind).map(x => x.row);
    return sortAdmin(kind, rows);
  }
  function admXAoa(kind){
    const cols = ADM_XCOLS[kind] || [];
    return [cols.map(c => c[0])].concat(admXRows(kind).map(r => cols.map(c => {
      let v = '';
      try{ v = c[1](r); }catch(e){}
      return (v == null) ? '' : v;
    })));
  }
  function admXKinds(which){ return which === 'all' ? ADM_ORDER.slice() : [which]; }
  function admXName(which){
    return (which === 'all' ? 'دفتر فنی' : (KIND_LABEL[which] || 'دفتر فنی'))
      + ' - ' + toFa(todayShamsi()).replace(/\//g, '-');
  }

  function admExportXls(which){
    if(!window.XLSX){ showDialog('err', 'اکسل در دسترس نیست', 'کتابخانهٔ اکسل بارگذاری نشده است.'); return; }
    if(!adminLoaded){ showDialog('err', 'هنوز آماده نیست', 'چند لحظه صبر کنید تا موارد دفتر فنی دریافت شوند.'); return; }
    const wb = XLSX.utils.book_new();
    wb.Workbook = {Views: [{RTL: true}]};
    admXKinds(which).forEach(k => {
      const aoa = admXAoa(k);
      const sh = XLSX.utils.aoa_to_sheet(aoa);
      sh['!cols'] = aoa[0].map((h, j) => ({wch: Math.min(40, Math.max(10, String(h).length + 2,
        ...aoa.slice(1, 60).map(row => String(row[j] == null ? '' : row[j]).length + 2)))}));
      sh['!views'] = [{RTL: true}];
      XLSX.utils.book_append_sheet(wb, sh, KIND_LABEL[k] || k);
    });
    XLSX.writeFile(wb, admXName(which) + '.xlsx');
  }

  function admExportPdf(which){
    if(!adminLoaded){ showDialog('err', 'هنوز آماده نیست', 'چند لحظه صبر کنید تا موارد دفتر فنی دریافت شوند.'); return; }
    const area = document.getElementById('printArea');
    if(!area) return;
    const cell = v => {
      if(v === '' || v == null) return '<td></td>';
      if(typeof v === 'number') return '<td class="n">' + toFa(v.toLocaleString('en-US')) + '</td>';
      const t = String(v);
      if(/^https?:\/\//.test(t)) return '<td>پیوست</td>';
      return '<td>' + esc(toFa(t)) + '</td>';
    };
    const printedAt = toFa(todayShamsi());
    area.innerHTML = admXKinds(which).map((k, idx) => {
      const aoa = admXAoa(k);
      return '<section class="adm-xp">'
        + (idx === 0
            ? '<div class="pr-head"><div><h1>' + esc(which === 'all' ? 'گزارش دفتر فنی' : 'گزارش ' + KIND_LABEL[k]) + '</h1>'
              + '<div class="sub">TECHNICAL OFFICE REPORT</div></div>'
              + '<div class="pr-id">تاریخ چاپ: <b>' + printedAt + '</b></div></div>'
            : '')
        + '<h2>' + esc(KIND_LABEL[k]) + ' <small>' + toFa(aoa.length - 1) + ' مورد</small></h2>'
        + (aoa.length > 1
            ? '<table class="adm-xt"><thead><tr><th>#</th>' + aoa[0].map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead>'
              + '<tbody>' + aoa.slice(1).map((row, i) =>
                  '<tr><td class="n">' + toFa(i + 1) + '</td>' + row.map(cell).join('') + '</tr>').join('') + '</tbody></table>'
            : '<p class="adm-xe">موردی ثبت نشده است.</p>')
        + '</section>';
    }).join('');
    const old = document.title;
    document.title = admXName(which);
    window.addEventListener('afterprint', () => { document.title = old; area.innerHTML = ''; }, {once:true});
    window.print();
  }

  /* خروجی دفتر فنی: یک دکمهٔ بسته؛ با زدنش انتخاب بخش و نوع فایل باز می‌شود */
  function admExportBarHtml(){
    return '<div class="adm-xwrap">'
      + '<button type="button" class="adm-xtg" data-admxtg="1" aria-expanded="false" aria-label="اکسل: خروجی و ورود" title="اکسل: خروجی و ورود">'
      +   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg><span>اکسل</span><i>▾</i></button>'
      + '<div class="adm-xbar" hidden>'
      +   '<b class="adm-xh">خروجی گرفتن از</b>'
      /* انتخاب بخش با کپسول، نه فهرست کشویی */
      +   '<span class="adm-xchips" role="radiogroup" aria-label="بخش خروجی">'
      +     [['all', 'همهٔ بخش‌ها']].concat(ADM_ORDER.map(k => [k, KIND_LABEL[k]])).map(([k, lb]) =>
              '<button type="button" class="adm-xchip' + (k === 'all' ? ' on' : '') + '" data-admxk="' + k + '" '
              + 'role="radio" aria-checked="' + (k === 'all' ? 'true' : 'false') + '">' + esc(lb) + '</button>').join('')
      +   '</span>'
      +   '<span class="adm-xgo">'
      +   '<button type="button" class="adm-xbtn xls" data-admx="xls" title="دانلود Excel">'
      +     XLS_ICON + '<span>Excel<small>فایل جدول برای ویرایش و تحلیل</small></span></button>'
      +   '<button type="button" class="adm-xbtn pdf" data-admx="pdf" title="دانلود PDF">'
      +     PDF_ICON + '<span>PDF<small>نسخهٔ چاپی با سربرگ</small></span></button>'
      +   '</span>'
      /* ورود از اکسل داخل همین منو (یک دکمه به‌جای دو دکمه در نوار) */
      +   '<button type="button" class="adm-xin2" data-xlhub="doc:cur"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg><span>ورود از اکسل<small>افزودن گروهی موارد از فایل</small></span></button>'
      + '</div></div>';
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('.adm-xchip');
    if(!c) return;
    c.parentElement.querySelectorAll('.adm-xchip').forEach(x => {
      x.classList.toggle('on', x === c); x.setAttribute('aria-checked', x === c ? 'true' : 'false');
    });
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-admxtg]');
    if(!t) return;
    const bar = t.parentElement.querySelector('.adm-xbar');
    if(!bar) return;
    bar.hidden = !bar.hidden;
    /* دامنهٔ خروجی فقط «همین بخش» یا «همهٔ بخش‌ها» (نه فهرست همهٔ دسته‌ها) */
    if(!bar.hidden && t.closest('.adm-srch')){ let c = ''; try{ c = admCat || ''; }catch(er){} const cur = ADM_ORDER.indexOf(c) !== -1 ? c : 'all';
      bar.querySelectorAll('.adm-xchip').forEach(x => { const k = x.dataset.admxk; x.hidden = !(k === 'all' || k === cur); x.classList.toggle('on', k === cur); x.setAttribute('aria-checked', k === cur ? 'true' : 'false');
        if(k !== 'all' && !x.__lb){ x.__lb = x.textContent; } if(k !== 'all') x.textContent = 'همین بخش: ' + x.__lb; }); }
    t.setAttribute('aria-expanded', bar.hidden ? 'false' : 'true');
    const ar = t.querySelector('i'); if(ar) ar.textContent = bar.hidden ? '▾' : '▴';
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-admx]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const ch = document.querySelector('.adm-xchip.on');
    const which = (ch && ch.dataset.admxk) || 'all';
    if(b.getAttribute('data-admx') === 'xls') admExportXls(which);
    else admExportPdf(which);
  });

  /* ====== ستون‌های گردش بررسی ======
     دادهٔ بخش اداری از تابع bundle2 در خود پایگاه‌داده می‌آید. اگر آن
     تابع ستون‌ها را اسم‌به‌اسم لیست کرده باشد، ستون‌های تازه هرگز نمی‌رسند.
     برای اینکه وابسته به بدنهٔ آن تابع نباشیم، همین چند ستون را جدا
     می‌گیریم و روی ردیف‌ها سوار می‌کنیم. اگر ستون‌ها هنوز در پایگاه‌داده
     ساخته نشده باشند، یک بار خطا می‌خورد و بی‌سروصدا خاموش می‌شود. */
  const RV_FA = {
    reviewers:'rvWho', reviewers_done:'rvDone',
    internal_sent_date:'rvISent', internal_ok_date:'rvIOk',
    party_sent_date:'rvPSent',       party_ok_date:'rvPOk',
    client_sent_date:'rvCSent',       client_ok_date:'rvCOk',
    internal_days:'rvIDays', party_days:'rvPDays',
    client_days:'rvCDays', review_days:'rvTotalDays',
    stage_log:'rvStageLog'
  };
  const RV_SELECT = 'id,' + Object.keys(RV_FA).join(',');
  let rvColsOff = false;

  function rvPut(row, fa, val){
    const nk = normKey(fa);
    const key = Object.keys(row).find(k => normKey(k) === nk) || fa;
    row[key] = (val == null) ? '' : val;
  }

  let rvMergedAt = 0;
  async function mergeReviewCols(a, force){
    if(rvColsOff || typeof BACKEND === 'undefined' || BACKEND !== 'supabase') return;
    // بیش از یک بار در هر بازهٔ کش دوباره گرفته نمی‌شود
    if(!force && rvMergedAt && (Date.now() - rvMergedAt) < HEAVY_TTL) return;
    try{
      const [stRaw, ctRaw] = await Promise.all([
        supaFetch('statements?select=' + RV_SELECT, {prefer:'return=representation'}),
        supaFetch('contracts?select='  + RV_SELECT, {prefer:'return=representation'})
      ]);
      const apply = (rows, raw) => {
        const byId = {};
        (raw || []).forEach(x => { byId[String(x.id)] = x; });
        (rows || []).forEach(r => {
          const x = byId[String(pick(r,AD.id))];
          if(!x) return;
          Object.keys(RV_FA).forEach(col => rvPut(r, RV_FA[col], x[col]));
        });
      };
      apply(a.statements, stRaw);
      apply(a.contracts,  ctRaw);
      rvMergedAt = Date.now();
    }catch(e){
      rvColsOff = true;   // ستون‌ها هنوز ساخته نشده‌اند؛ بقیهٔ برنامه مثل قبل کار می‌کند
    }
  }

