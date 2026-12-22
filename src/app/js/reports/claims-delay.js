  /* ====== مطالبات پیمانکاران و مدت تطویل ======
     جدول به کارت تبدیل شد تا با بقیهٔ گزارش‌ها یک زبان داشته باشد.
     «تطویل» از تاریخ ارسال سند به بررسی کارفرما شمرده می‌شود، چون
     از آن لحظه سند دست کارفرماست و تأخیر به او منتسب است. اسنادی
     که هنوز به کارفرما نرفته‌اند تطویل ندارند — نه صفر، بلکه خط
     تیره، چون «هنوز نوبتش نشده» با «تأخیر صفر» یکی نیست. */
  /* تاریخ رفتن سند به کارفرما. برای ردیف‌های قدیمی که ستون تاریخش
     خالی است، از تاریخچهٔ جابه‌جایی و بعد از تأیید مرحلهٔ قبل خوانده
     می‌شود. «ارسال نشده» فقط وقتی گفته می‌شود که خودِ وضعیت رسیدگی
     هم نشان بدهد سند به کارفرما نرسیده — نه فقط چون ستون تاریخ
     خالی است. */
  const AT_CLIENT = ['بررسی کارفرما','رد کارفرما','تایید شده','پرداخت شده'];
  function atClientNow(r){
    return AT_CLIENT.indexOf(String(pick(r,AD.review) || '')) !== -1;
  }
  function clientStart(r){
    const ex = k => (typeof exact === 'function') ? exact(r, k) : '';
    return (typeof rvStartOf === 'function' ? rvStartOf(r, 'rvCS') : '')
      || ex('rvPOk') || ex('rvIOk')
      || (atClientNow(r) ? (ex('تاریخ ارسال') || ex('تاریخ')) : '');
  }

  /* ====== تقویم تطویل ======
     مدت تأخیر را به‌جای یک عدد، ماه‌به‌ماه نشان می‌دهد: از ماهی که
     سند به کارفرما رفته تا ماه جاری، هر ماه یک خانه با تعداد روزی که
     در آن ماه سپری شده. خواندنش شبیه تقویم است و در جلسه می‌شود
     رویش انگشت گذاشت — «این سند از مرداد دست شماست». */
  /* نام کامل ماه. کوتاه کردن به سه حرف، «شهریور» را به «شهر»
     تبدیل می‌کرد که معنای دیگری دارد. در تقویم، ماه فقط یک برچسب
     بالای گروه روزهاست و فضایش هست. */
  const FA_MONTH_SHORT = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور',
                          'مهر','آبان','آذر','دی','بهمن','اسفند'];

  function delayCalHtml(fromFa){
    /* روزشمار واقعی: هر روز یک خانه، از روزی که سند به کارفرما رفته
       تا امروز، گروه‌بندی‌شده بر اساس ماه. نسخهٔ قبلی فقط ماه‌ها را
       نشان می‌داد و به سؤال «از کی تا کی» جواب نمی‌داد. */
    const a0 = (typeof faParts === 'function') ? faParts(fromFa) : null;
    const a1 = (typeof faParts === 'function') ? faParts(todayShamsi()) : null;
    if(!a0 || !a1) return '';
    const p0  = {y:+a0[0], m:+a0[1], d:+a0[2]};
    const now = {y:+a1[0], m:+a1[1], d:+a1[2]};
    if(!p0.y || !now.y) return '';

    const total = faDiff(fromFa, todayShamsi());
    if(total == null || total < 0) return '';

    const pad = x => String(x).padStart(2,'0');
    const groups = [];
    let y = p0.y, m = p0.m, guard = 0;

    while(guard++ < 40){
      const first = y + '/' + pad(m) + '/01';
      const nY = (m === 12) ? y + 1 : y;
      const nM = (m === 12) ? 1 : m + 1;
      const mLen = faDiff(first, nY + '/' + pad(nM) + '/01') || 30;

      const isFirst = (y === p0.y && m === p0.m);
      const isLast  = (y === now.y && m === now.m);
      const from = isFirst ? p0.d : 1;
      const to   = isLast  ? now.d : mLen;

      const days = [];
      for(let d = from; d <= to; d++){
        const cls = (isFirst && d === p0.d) ? ' start'
                  : (isLast && d === now.d) ? ' end' : '';
        days.push('<span class="dc-day' + cls + '" '
          + 'title="' + esc(toFa(y + '/' + pad(m) + '/' + pad(d))) + '">'
          + toFa(d) + '</span>');
      }
      if(days.length)
        groups.push('<div class="dc-mo">'
          /* سال حذف شد: خط «از … تا …» بالای تقویم سال کامل را دارد و
             دو رقم آخر کنار نام ماه فقط ابهام می‌ساخت. */
          + '<u>' + FA_MONTH_SHORT[m-1] + '</u>'
          + '<div class="dc-days">' + days.join('') + '</div></div>');

      if(isLast) break;
      y = nY; m = nM;
    }

    return '<div class="delay-cal-wrap">'
      + '<div class="dc-range">'
      +   '<span>از <b>' + esc(toFa(fromFa)) + '</b></span>'
      +   '<span>تا <b>امروز</b></span>'
      +   '<span class="dc-tot">' + toFa(total) + ' روز</span>'
      + '</div>'
      + '<div class="delay-cal">' + groups.join('') + '</div>'
      + '</div>';
  }

  document.addEventListener('click', e => {
    const d = e.target.closest && e.target.closest('.rcs-d[data-goto-id]');
    if(!d) return;
    e.stopPropagation();
    try{ pushNavBack && pushNavBack('گزارش مالی و اداری', () => switchTab('view')); }catch(e2){}
    gotoAdminItem('statement', d.dataset.gotoId, '');
  }, true);
  /* پرداخت‌های روزِ گزارش (پیش‌فرض امروز): هر صورت وضعیتی که تاریخ پرداختش همان روز است */
