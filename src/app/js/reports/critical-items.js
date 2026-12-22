  /* ====== گزارش موارد بحرانی ======
     تب مستقل در پروفایل، فقط برای سطح ۱ و ۲. همهٔ افراد فهرست
     می‌شوند — حتی آنهایی که موردی ندارند — تا معلوم باشد کسی از قلم
     نیفتاده. زیر هر نفر، موارد به تفکیک نوع فعالیت بخش‌بندی و بسته
     می‌شوند. */
  const MG_ICO = {
    day:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4.5" width="16" height="16" rx="3"/><path d="M8 3v3M16 3v3M4 10h16"/><path d="M12 14h.01"/></svg>',
    week:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4.5" width="16" height="16" rx="3"/><path d="M8 3v3M16 3v3M4 10h16"/><path d="M7.5 14h9"/></svg>',
    month: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4.5" width="16" height="16" rx="3"/><path d="M8 3v3M16 3v3M4 10h16"/><path d="M7.5 13.5h3M13.5 13.5h3M7.5 17h3M13.5 17h3"/></svg>',
    hr:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 20a5.5 5.5 0 0111 0"/><path d="M16 5.2a3.2 3.2 0 010 5.6M18 20a5.4 5.4 0 00-2-4.2"/></svg>'
  };

  function mgLinksHtml(){
    const cap = (go, ico, lbl, sub) =>
      '<button type="button" class="mg-cap" data-mg-go="' + go + '">'
      + '<span class="mgc-ic">' + MG_ICO[ico] + '</span>'
      + '<span class="mgc-tx"><b>' + lbl + '</b><small>' + sub + '</small></span></button>';
    return '<div class="mg-links">'
      + cap('daily|day',   'day',   'روزانه', 'گزارش امروز')
      + cap('daily|week',  'week',  'هفتگی', 'هفت روز اخیر')
      + cap('daily|month', 'month', 'ماهانه', 'سی روز اخیر')
      + cap('hr|day',      'hr',    'نیروی انسانی', 'پیمانکاران')
      + '</div>';
  }

  async function mgReportHtml(){
    const b = await fetchBundle(normDate(dateInput.value) || todayShamsi());
    try{ await mergeReviewCols(b.admin); }catch(e){}
    // اعلان‌ها لازم‌اند، وگرنه «تلنگر بی‌پاسخ» در تشخیص بحرانی حساب نمی‌شود
    try{ if(typeof loadNotif === 'function') await loadNotif(); }catch(e){}

    const rows = (Array.isArray(b.tasks) ? b.tasks.slice() : [])
      .concat(adminAsTasks(b.admin));

    /* همان تابعی که بقیهٔ برنامه برای تشخیص بحرانی استفاده می‌کند.
       قبلاً منطقش را اینجا دوباره نوشته بودم و همین باعث می‌شد نتیجه
       با لیست فعالیت‌ها نخواند. */
    const crit = (typeof criticalList === 'function')
      ? criticalList(rows, {includeExec: true, ignoreMuted: true, noNudge: true}) : [];

    const byWho = new Map();
    crit.forEach(x => {
      // مسئولیت مشترک: مورد زیر نام هر دو نفر می‌آید
      const list = (x.owners && x.owners.length) ? x.owners : [x.who || 'بدون مسئول'];
      new Set(list.map(nameKey)).forEach(k => {
        if(!k) return;
        const nm = list.find(n => nameKey(n) === k) || 'بدون مسئول';
        if(!byWho.has(k)) byWho.set(k, {name: nm, list: []});
        byWho.get(k).list.push(x);
      });
    });

    // کارهای باز هر نفر، تا «مورد بحرانی ندارد» با «داده نرسیده» اشتباه نشود
    const openBy = new Map();
    rows.forEach(r => {
      if(taskStatus(r).cls === 'done') return;
      new Set([pick(r,T.m1), pick(r,T.m2)].map(x => nameKey(x || ''))).forEach(k => {
        if(!k) return;
        openBy.set(k, (openBy.get(k) || 0) + 1);
      });
    });

    const meKey = nameKey(activeUserName());
    const seen = new Map();
    (typeof listNames === 'function' ? listNames() : []).forEach(n => {
      if(!n) return;
      const k = nameKey(n);
      if(k && !seen.has(k)) seen.set(k, n);
    });
    byWho.forEach((v, k) => { if(!seen.has(k)) seen.set(k, v.name); });

    const all = Array.from(seen.keys()).filter(k => k && k !== meKey);
    const cnt = k => ((byWho.get(k) || {}).list || []).length;
    all.sort((x, y) => cnt(y) - cnt(x)
      || String(seen.get(x)).localeCompare(String(seen.get(y)), 'fa'));

    const personHtml = k => {
      const n = seen.get(k);
      const list = ((byWho.get(k) || {}).list) || [];
      const isNone = (nameKey('بدون مسئول') === k);

      const groups = new Map();
      list.forEach(x => {
        const g = x.group || 'فعالیت';
        if(!groups.has(g)) groups.set(g, []);
        groups.get(g).push(x);
      });

      const inner = list.length
        ? Array.from(groups.keys()).map(g => {
            const gl = groups.get(g);
            return '<div class="subsec mg-sub">'
              + '<button type="button" class="subsec-head">'
              +   '<b>' + esc(g) + '</b>'
              +   '<span class="n">' + toFa(gl.length) + '</span>'
              +   '<span class="ss-ar">▾</span></button>'
              + '<div class="subsec-body">'
              +   gl.map(x => {
                    const st0 = x.row ? pick(x.row,T.start) : '';
                    const dd = st0 ? daysSince(st0) : null;
                    const shared = (x.owners && x.owners.length > 1);
                    return '<div class="mg-row">'
                      + '<b>' + esc(x.title || 'بدون عنوان') + '</b>'
                      + (shared ? '<span class="mg-share">مشترک</span>' : '')
                      + '<span class="mg-why">' + esc(x.why) + '</span>'
                      + ((dd != null && dd >= 0)
                          ? '<span class="rvw-days' + (dd > 30 ? ' late' : '') + '" '
                            + 'title="' + toFa(dd) + ' روز از ابلاغ">'
                            + toFa(dd) + '<u>روز</u></span>' : '')
                      + '</div>';
                  }).join('')
              + '</div></div>';
          }).join('')
          + (isNone ? '' :
              '<div class="mg-act"><button type="button" class="mini go" '
              + 'data-mg-nudge="' + esc(n) + '">تلنگر به ' + esc(n) + '</button></div>')
        : '<div class="empty">مورد بحرانی ندارد'
          + ((openBy.get(k) || 0)
              ? ' — ' + toFa(openBy.get(k)) + ' فعالیت باز دارد.' : '.') + '</div>';

      return '<div class="eng foldable mg-person' + (list.length ? '' : ' quiet') + '">'
        + '<button type="button" class="eng-head">'
        +   (isNone ? '' : avatarHtml(n, '', true))
        +   '<b>' + esc(n) + '</b>'
        +   '<span class="mg-cs">'
        +     (list.length ? '<span class="mg-c bad">' + toFa(list.length) + ' بحرانی</span>' : '<span class="mg-c ok">بدون مورد بحرانی</span>')
        +     '<span class="mg-c">' + toFa(openBy.get(k) || 0) + ' باز</span></span>'
        +   '<span class="eng-ar">▾</span></button>'
        + '<div class="eng-body">' + inner + '</div></div>';
    };
    /* افراد بدون مورد بحرانی در یک ردیف جمع‌شونده؛ فهرست بلندِ «بدون
       مورد بحرانی» جلوی دیدِ موارد مهم را می‌گرفت */
    const hotK = all.filter(k => cnt(k)), calmK = all.filter(k => !cnt(k));
    const body = hotK.map(personHtml).join('')
      + (calmK.length
          ? '<details class="mg-quiet"' + (hotK.length ? '' : ' open') + '><summary><span>' + toFa(calmK.length) + ' نفر بدون مورد بحرانی</span><i>▾</i></summary>'
            + calmK.map(personHtml).join('') + '</details>'
          : '');

    const total = all.reduce((n, k) => n + cnt(k), 0);
    const withAny = all.filter(k => cnt(k)).length;

    /* خط تشخیصی: می‌گوید چند ردیف اصلاً به این گزارش رسیده. اگر عددها
       صفر یا خیلی کمتر از انتظار بودند، مشکل در بارگذاری داده است نه
       در تشخیص بحرانی — و همان‌جا معلوم می‌شود. */
    const nTask = Array.isArray(b.tasks) ? b.tasks.length : 0;
    const nAdm  = rows.length - nTask;
    const nOpen = rows.filter(r => taskStatus(r).cls !== 'done').length;
    const diag = '<div class="mg-diag">'
      + 'خوانده شد: ' + toFa(nTask) + ' فعالیت · ' + toFa(nAdm) + ' مورد اداری · '
      + toFa(nOpen) + ' باز · ' + toFa(all.length) + ' نفر'
      + '</div>';

    return mgLinksHtml()
      + '<div class="mg-sum"><b>' + toFa(total) + '</b> مورد بحرانی بین <b>' + toFa(withAny) + '</b> نفر</div>'
      + diag
      + (body || '<div class="empty">کسی مورد بحرانی ندارد.</div>');
  }




