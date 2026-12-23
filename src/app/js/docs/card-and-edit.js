  /* ====== گردش تأیید نقشه‌ها: جدا از کدینگ؛ قانون پروژه dsReview = {fin: int|emp, rvw: {کد رشته: سمت}} ======
     پیش‌تر داخل کدینگ ذخیره می‌شد؛ تا وقتی این قانون ذخیره نشده، همان مقادیر قدیمی خوانده می‌شود */
  window.drvCfg = () => { try{ const v = window.pmRule ? window.pmRule('dsReview', '') : ''; const o = v ? (typeof v === 'string' ? JSON.parse(v) : v) : null;
      if(o && typeof o === 'object') return {fin: o.fin === 'emp' ? 'emp' : 'int', rvw: Object.assign({}, o.rvw || {})}; }catch(e){}
    const c = dcCfg(); return {fin: c.fin === 'emp' ? 'emp' : 'int', rvw: Object.assign({}, c.rvw || {})}; };
  window.dcFinEmp = () => { try{ return window.drvCfg().fin === 'emp'; }catch(e){ return false; } };
  window.drvOpen = function(){ let adm = false; try{ adm = isAdminUser(); }catch(e){} const dis = adm ? '' : ' disabled';
    const C = window.drvCfg(), c = dcCfg(), D = (c.t.dsc || []).filter((x, i, A) => A.findIndex(y => y[0] === x[0]) === i && !DC_NONDESIGN.has(x[0]));
    let P = []; try{ P = window.OG_DEF_NAMES ? window.OG_DEF_NAMES() : []; }catch(e){}
    const opt = v => '<option value="">صف بررسی دفتر فنی</option>' + P.map(n => '<option' + (n === v ? ' selected' : '') + '>' + esc(n) + '</option>').join('');
    const FIN = [['int', 'تیم اصلی پروژه', 'تأیید در مکاتبات، تأیید نهایی است و نقشه «تأیید شده» ثبت می‌شود.'], ['emp', 'کارفرما', 'تأیید در مکاتبات «تأیید داخلی» است؛ نقشه «نزد مشاور/کارفرما» می‌ماند تا تأیید کارفرما.']];
    const html = '<div class="drv">'
      + '<section><h4>تأیید نهایی نقشه‌ها با</h4><div class="drv-fin" role="radiogroup">' + FIN.map(f => '<label class="drv-o' + (C.fin === f[0] ? ' on' : '') + '"><input type="radio" name="drvfin" value="' + f[0] + '"' + (C.fin === f[0] ? ' checked' : '') + dis + '><b>' + f[1] + '</b><small>' + f[2] + '</small></label>').join('') + '</div></section>'
      + '<section><h4>تأییدکنندهٔ هر رشته</h4><p class="drv-tk">ترانسمیتال هر رشته مستقیم به صف کسی می‌رود که این سمت را در چارت دارد. خالی = صف بررسی دفتر فنی.</p>'
      + (D.length ? '<div class="drv-t">' + D.map(x => '<label class="drv-r"><code dir="ltr">' + esc(x[0]) + '</code><b>' + esc(String(x[1]).split(' — ').pop()) + '</b><select data-drv="' + esc(x[0]) + '"' + dis + '>' + opt(C.rvw[x[0]] || '') + '</select></label>').join('') + '</div>' : '<p class="drv-tk">رشته‌ای در جدول کدها تعریف نشده است.</p>') + '</section>'
      + (adm ? '<div class="drv-f"><button type="button" class="mini go" data-drvsave="1">ذخیره برای این پروژه</button></div>' : '<p class="drv-tk">فقط مدیر سامانه تغییر می‌دهد.</p>') + '</div>';
    const m = fxModal('drvM', 'گردش تأیید نقشه‌ها', 'چه کسی نقشه‌های هر رشته را بررسی می‌کند و تأیید نهایی با کیست', html, true), B = m.querySelector('.fx-bd');
    B.addEventListener('change', e => { if(e.target.name === 'drvfin') B.querySelectorAll('.drv-o').forEach(l => l.classList.toggle('on', l.contains(e.target))); });
    B.addEventListener('click', async e => { const sv = e.target.closest('[data-drvsave]'); if(!sv) return; const o = {fin: (B.querySelector('input[name="drvfin"]:checked') || {}).value === 'emp' ? 'emp' : 'int', rvw: {}};
      B.querySelectorAll('[data-drv]').forEach(x => { if(x.value) o.rvw[x.dataset.drv] = x.value; }); sv.disabled = true;
      try{ await window.coRuleSet({dsReview: JSON.stringify(o)}); shrToast('گردش تأیید نقشه‌ها ذخیره شد'); }catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); } finally{ sv.disabled = false; } }); };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-drvopen]')){ e.preventDefault(); e.stopPropagation(); dcgLoad(true).then(() => window.drvOpen()); } }, true);
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-pctopen]')){ e.preventDefault(); e.stopPropagation(); window.pctOpen(); } }, true);
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-dcopen]'); if(!t) return; e.preventDefault(); e.stopPropagation(); dcgLoad(true).then(() => window.dcgOpen()); }, true);
  /* «جزئیات بیشتر» کارت دفتر فنی */
  function admMoreHtml(kind, r, head, o){
    const out = [];
    // سند طراحی: یک بخش واحد و خلوت (مشخصات، یادداشت، ویرایش‌های قبلی)
    if(kind === 'design'){ const dm = dsMoreHtml(r, o && o.owner), dc = String(pick(r, AD.dNo) || '').trim(); return (dc ? '<div class="am2-r dc-row"><span>کد سند</span><b><code class="dc-c" dir="ltr">' + esc(dc) + '</code></b></div>' : '') + (dm || '<div class="am2-empty">جزئیات دیگری ثبت نشده است.</div>'); }
    const row = (k, v, cls) => v ? '<div class="am2-r' + (cls ? ' ' + cls : '') + '"><span>' + esc(k) + '</span><b>' + v + '</b></div>' : '';
    const tmn = n => toFa(Math.round(n / 10).toLocaleString('en-US'));
    // ۱) خلاصهٔ مالی
    if(kind === 'statement' || kind === 'contract'){
      const amt = moneyNum(pick(r, kind === 'statement' ? AD.sAmount : AD.cAmount));
      const paid = kind === 'statement' ? paidOf(r) : moneyNum(pick(r,AD.cPaid));
      if(amt > 0){
        const pc = Math.max(0, Math.min(100, Math.round(paid / amt * 100)));
        out.push('<div class="am2-fin">'
          + '<div class="am2-fh"><span>' + (kind === 'contract' ? 'مبلغ قرارداد' : 'مبلغ') + '</span><b>' + tmn(amt) + ' <u>تومان</u></b></div>'
          + '<div class="am2-bar"><i style="width:' + pc + '%"></i></div>'
          + '<div class="am2-fs">'
          +   '<span class="pd"><i></i>پرداخت‌شده <b>' + (paid ? tmn(paid) : '۰') + '</b></span>'
          +   '<span class="lf"><i></i>مانده <b>' + tmn(Math.max(0, amt - paid)) + '</b></span>'
          +   '<em>' + toFa(pc) + '٪</em>'
          + '</div></div>');
      }
    }
    // ۲) مشخصات
    const rows = [];
    { const dc = dcOfRow(kind, r); if(dc) rows.push(row('کد سند', '<code class="dc-c" dir="ltr">' + esc(dc) + '</code>')); }
    if(kind === 'statement'){
      rows.push(row('شمارهٔ قرارداد', esc(toFa(pick(r,AD.sCno) || ''))));
      if(isPaid(r)) rows.push(row('تاریخ پرداخت', esc(faDate(pick(r,AD.sPayDate))), 'ok'));
    }else if(kind === 'contract'){
      if(pick(r,AD.cAdd)) rows.push(row('الحاقیه', 'شمارهٔ ' + esc(toFa(pick(r,AD.cAdd)))));
      rows.push(row('تاریخ شروع', esc(faDate(pick(r,AD.cStart)))));
      try{ const E = cctEndOf(r); if(E.end) rows.push(row('تاریخ اتمام', esc(toFa(E.end)) + (E.end !== E.own && E.by ? ' <small>(تمدید با الحاقیه ' + esc(toFa(E.by)) + ')</small>' : ''))); }catch(e){}
      try{ const S = ctrEndState(r);
        if(S && S.done) rows.push(row('وضعیت کار', 'تکمیل‌شده' + (S.doneAt ? ' — ' + esc(toFa(S.doneAt)) : ''), 'ok'));
        else if(S && S.over) rows.push(row('جریمهٔ تأخیر', esc(toFa(S.over)) + ' روز × ' + esc(arToman(S.rate)) + ' = <b>' + esc(arToman(S.pen)) + ' تومان</b>' + (S.rateSet ? '' : ' <small>(نرخ پیش‌فرض: یک‌هزارم مبلغ)</small>'), 'bad'));
        else if(S && S.level) rows.push(row('تا اتمام', esc(toFa(S.left)) + ' روز', S.level === 'hot' ? 'bad' : 'warn')); }catch(e){}
    }else{
      // بقیهٔ انواع: همان ردیف‌های قبلی (قالب تازه)
      const tmp = document.createElement('div'); tmp.innerHTML = head.rows || '';
      tmp.querySelectorAll('.kv').forEach(k => {
        const l = (k.querySelector('i') || {}).textContent || '', v = (k.querySelector('b') || {}).textContent || '';
        rows.push(row(l, esc(v), k.classList.contains('warn') ? 'warn' : ''));
      });
      if(o.dueRaw && kind !== 'letter'){
        const dl = daysSince(o.dueRaw), left = dl == null ? null : -dl;
        rows.push(row('موعد اتمام', esc(faDate(o.dueRaw)) + (left != null ? ' <small>' + (left >= 0 ? faDur(left) + ' مانده' : faDur(-left) + ' گذشته') + '</small>' : ''), left != null && left < 0 ? 'warn' : ''));
      }
    }
    if(o.owner) rows.push(row('مسئول پرونده', esc(o.owner)));
    const rvw = (kind === 'statement' || kind === 'contract') ? reviewersOf(r) : [];
    if(rvw.length) rows.push(row('بررسی‌کنندگان داخلی', rvw.map(n => '<span class="am2-p">' + avatarHtml(n, 'xs', true) + esc(n) + '</span>').join('')));
    if(o.age != null && o.age >= 0) rows.push(row(kind === 'design' ? 'از دریافت تا امروز' : 'از ابلاغ تا امروز', toFa(o.age) + ' روز'));
    const rs = rows.filter(Boolean);
    if(rs.length) out.push('<div class="am2-sec"><div class="am2-t">مشخصات</div><div class="am2-list">' + rs.join('') + '</div></div>');
    // ۳) شرح
    if(head.note && kind !== 'minute')
      out.push('<div class="am2-sec"><div class="am2-t">' + (kind === 'contract' ? 'موضوع قرارداد' : 'توضیحات') + '</div><div class="am2-note">' + esc(head.note) + '</div></div>');
    // ۴) همهٔ پیوست‌ها
    /* اسناد طراحی فایل‌ها را به تفکیک هر Rev دارند؛ بقیه یک بخش پیوست با «افزودن فایل» */
    if(kind !== 'design'){
      let canAdd = false; try{ canAdd = !!pick(r,AD.id) && canUploadAdm(kind, r); }catch(e){}
      const fs = fileSecHtml(pick(r,AD.link), {kind, id: pick(r,AD.id), canAdd, title: head && head.title ? head.title : ''});
      if(fs) out.push(fs);
    }else{
      const L = attachList(pick(r,AD.link));
      if(L.length) out.push(fileSecHtml(pick(r,AD.link), {}));
    }
    // ۵) سابقهٔ به‌روزرسانی
    if(pick(r,AD.hist)){
      const H = String(pick(r,AD.hist)).split('،').map(x => x.trim()).filter(Boolean);
      out.push('<div class="am2-sec"><div class="am2-t">سابقهٔ به‌روزرسانی</div><div class="am2-hist">'
        + H.map((x, i) => '<span' + (i === H.length - 1 ? ' class="last"' : '') + '>' + esc(faDate(x)) + '</span>').join('<i></i>') + '</div></div>');
    }
    return out.length ? out.join('') : '<div class="am2-empty">جزئیات دیگری ثبت نشده است.</div>';
  }

  /* گزارش‌دهندهٔ روزانه: در فهرست موظف‌ها، یا کسی که در ۶۰ روز اخیر گزارش داده */
  function ktIsReporter(name){
    const k = nameKey(name);
    try{ if((REQUIRED_REPORTERS || []).some(x => nameKey(x) === k)) return true; }catch(e){}
    try{ for(const x of reportedSet){ if(String(x).split('|')[1] === k) return true; } }catch(e){}
    return false;
  }
  function admCard(kind, r, editableIn){
    const editable = (editableIn === false) ? false : canEditAdm(kind, r);
    const id = pick(r,AD.id);
    /* هشدار زمانِ تسویه و بلاتکلیفی در زنگوله و گزارش موارد بحرانی
       می‌آید؛ تکرارش روی خودِ کارت فقط شلوغی بود. */
    
    const kv = (label, value, cls) => value
      ? '<span class="kv '+(cls||'')+'"><i>'+esc(label)+'</i><b>'+esc(value)+'</b></span>' : '';
    const head = {
      statement: () => ({
        title: pick(r,AD.sName) || 'صورت وضعیت',
        rows: kv('شمارهٔ قرارداد', pick(r,AD.sCno))
            + (isPaid(r) ? kv('تاریخ پرداخت', faDate(pick(r,AD.sPayDate)), 'ok') : ''),
        note: pick(r,AD.sNote)
      }),
      contract: () => ({
        title: pick(r,AD.cTitle) || 'قرارداد',
        rows: (pick(r,AD.cAdd) ? kv('الحاقیه', 'شمارهٔ ' + toFa(pick(r,AD.cAdd)), 'ok') : '')
            + kv('تاریخ شروع', faDate(pick(r,AD.cStart)))
            + (function(){ try{ const E = cctEndOf(r); return E.end ? kv('تاریخ اتمام', toFa(E.end) + (E.end !== E.own && E.by ? ' (الحاقیه ' + toFa(E.by) + ')' : '')) : ''; }catch(e){ return ''; } })(),
        note: pick(r,AD.cSubject)
      }),
      minute: () => {
        const dl = daysSince(pick(r,AD.mDate));
        const left = dl == null ? null : -dl;
        return {
          title: mnTitleOf(r, 140),
          rows: kv('تاریخ صورتجلسه', faDate(pick(r,AD.mMeet)))
              + kv('تاریخ اقدام', faDate(pick(r,AD.mDate)))
              + (left == null ? '' : kv('مانده تا اقدام',
                  left >= 0 ? (toFa(left) + ' روز') : (faDur(Math.abs(left)) + ' گذشته'),
                  left >= 0 ? '' : 'warn'))
              + kv('ردیف بند', pick(r,AD.mIdx) ? toFa(pick(r,AD.mIdx)) : '')
              + (pick(r,AD.mSubject) && pick(r,AD.mText) && pick(r,AD.mText) !== pick(r,AD.mSubject) ? kv('صورتجلسه', pick(r,AD.mSubject)) + (String(pick(r,AD.mText)).length > 140 ? kv('متن کامل بند', pick(r,AD.mText)) : '') : ''),
          note: ''
        };
      },
      letter: () => ({
        title: pick(r,AD.lSubject) || 'نامه',
        rows: kv('تاریخ ابلاغ', pick(r,AD.lDate) ? faDate(pick(r,AD.lDate)) : ''),
        note: ''
      }),
      design: () => ({
        title: dsTitle(r),
        rows: kv('شمارهٔ مدرک', pick(r,AD.dNo))
            + kv('رشته', pick(r,AD.dDisc))

            + kv('طراح / مشاور', pick(r,AD.dParty))
            + kv('تاریخ دریافت', exact(r,'تاریخ ارسال') ? faDate(exact(r,'تاریخ ارسال')) : '')
            + kv('وضعیت مدرک', exact(r,'وضعیت مدرک')),
        note: exact(r,'توضیحات')
      })
    }[kind]();

    /* نوع سند به ابتدای عنوان اضافه می‌شود: «اجرای داربست» می‌شود
       «صورت وضعیت اجرای داربست». اگر خودِ عنوان از قبل با نوع شروع
       شده باشد تکرار نمی‌شود. */
    (function(){
      const kl = KIND_LABEL[kind] || '';
      const t = String(head.title || '').trim();
      if(!kl || !t || kind === 'design') return;
      /* بند صورتجلسه: موضوع جلسه سرِ کارت جلسه است؛ این‌جا فقط «بند N» */
      if(kind === 'minute'){ const ix = pick(r,AD.mIdx); if(ix) head.title = 'بند ' + toFa(ix) + ' · ' + t; return; }
      if(t.indexOf(kl) === 0) return;        // از قبل با نوع شروع شده
      if(t === kl) return;                   // عنوانی جز نوع ندارد
      head.title = kl + ' ' + t;
    })();

    const party = admParty(kind, r);
    const notify = admNotify(kind, r);
    const owner = pick(r, AD_OWNER[kind]);
    const age = daysSince(admSentDate(kind, r));

    /* ردیف موعد، دایرهٔ موعد، خلاصهٔ بسته و نشان رسیدگی اینجا برای هر کارت ساخته می‌شد ولی در کارت نمی‌آمد؛ حذف شد */
    /* از مرحلهٔ بررسی کارفرما به بعد، کار از دست ما خارج شده و موعدِ داخلی معنایی ندارد */
    const rvNow = String(pick(r,AD.review) || '');
    const pastUs = ['بررسی کارفرما','رد کارفرما','تایید شده','پرداخت شده'].indexOf(rvNow) !== -1;
    const dueRaw = (kind === 'minute' || pastUs) ? '' : pick(r,AD.due);
    // شمارهٔ سند کنار برچسب شاخه (نامه و قرارداد و صورت وضعیت)
    const docNo = {
      statement: pick(r,AD.sNo), contract: pick(r,AD.cNo),
      letter: pick(r,AD.lNo), minute: pick(r,AD.mIdx), design: pick(r,AD.dNo)
    }[kind];

    return '<div class="rv adm-k adm-'+kind+'" data-id="'+esc(id)+'" '
      + 'data-scope="admin" data-target="'+kind+'">'


      // ---- سرتیتر و دکمه‌های نشانه‌ای ----
      + '<div class="adm-head">'
      /* عکس مسئول و پرچم هشدار داخل سربرگ، کنار عنوان. ستون شناور
         حذف شد تا هیچ ردیفی پدینگ اضافه نگیرد و همه تمام‌عرض باشند —
         ریشهٔ «مرز از چپ» و تمام‌عرض نشدن جزئیات همین بود. */
      /* نشان هشدار روی گوشهٔ عکس می‌نشیند؛ بدون عکس، همان جای خودش */
      +   (owner ? '<span class="adm-avw">' + avatarHtml(admExtHolder(kind, r) || owner, 'rail') + alertFlagHtml(id, admCardAlert(kind, r), admCardHot(kind, r)) + '</span>'
                 : alertFlagHtml(id, admCardAlert(kind, r), admCardHot(kind, r)))
      +   '<div class="adm-titlewrap">'
      +     '<h4 class="adm-title">'+esc(head.title)+'</h4>'
      +     (admCardHot(kind, r)
              ? ((String(pick(r,AD.review) || '') === 'بررسی کارفرما')
                  ? '<span class="adm-crit emp"><i>بحرانی کارفرما</i>' + esc(admCardAlert(kind, r)) + '</span>'
                  : '<span class="adm-crit"><i>بحرانی</i>' + (kind === 'design' ? '' : esc(admCardAlert(kind, r))) + '</span>')
              : '')
      /* قرارداد منقضی: یک‌بار «تکمیل شد / انقضا اعلام شد» و دیگر هشدار نمی‌دهد (جریمه هم بسته می‌شود) */
      +     (function(){ if(kind !== 'contract') return ''; try{ const S = ctrEndState(r); if(!S || S.done || !S.over || !canEditAdm(kind, r)) return '';
              return '<button type="button" class="adm-endack" data-ctendack="' + esc(id) + '" title="کار تمام شده یا انقضا مهم نیست؛ هشدار و جریمه بسته می‌شود">اعلام تکمیل</button>'; }catch(e){ return ''; } })()
      +   '</div>'
      +   '<div class="adm-acts">'
      /* کارهای نادر پشت سه‌نقطه می‌روند تا سربرگ یک خط بماند و
         دکمه‌ها پایین نیفتند. */
      +     ((id && editable)
            ? '<button type="button" class="ico-btn acts-more" title="کارهای بیشتر" '
              + 'aria-label="کارهای بیشتر">'
              + '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/>'
              + '<circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>'
              + '</button>' : '')
      /* فایل سند در نوار دفتری می‌نشیند؛ فقط صورتجلسه و طراحی (بی‌نوار) در سربرگ */
      +     ((id && (kind === 'minute' || kind === 'design')) ? admDlBtnHtml(kind, r, 'adm-hdl') : '')
      +     ((id && kind === 'contract' && !String(pick(r,AD.cAdd) || '').trim() && (() => { try{ return canEditAdm(kind, r); }catch(e){ return false; } })())
            ? '<button type="button" class="ico-btn adm-addend" data-ctaddend="' + esc(id) + '" title="افزودن الحاقیه به این قرارداد" aria-label="افزودن الحاقیه">' + UP_I.plus + '</button>' : '')
      +     ((id && (() => { try{ return canUploadAdm(kind, r); }catch(e){ return false; } })())
            ? '<button type="button" class="ico-btn upl" data-admup="' + esc(kind) + '" title="افزودن فایل (یا فایل را روی کارت رها کنید)" '
              + 'aria-label="افزودن فایل">' + UP_I.up + '</button>' : '')
      +     ((kind === 'statement' && !isPaid(r) && id && editable)
            ? '<button type="button" class="ico-btn pay" data-pay="'+esc(id)+'" '
              + 'title="ثبت پرداخت" aria-label="ثبت پرداخت">' + ADM_ICON.pay + '</button>' : '')
      +     ((id && editable)
            ? '<button type="button" class="ico-btn edit" data-edit="'+esc(id)+'" '
              + 'title="ویرایش" aria-label="ویرایش">' + ADM_ICON.edit + '</button>'
              + '<button type="button" class="ico-btn del" data-del="'+esc(id)+'" '
              + 'title="حذف" aria-label="حذف">' + ADM_ICON.trash + '</button>' : '')
      /* باز و بستن کارت: در حالت بسته فقط سطر خلاصه دیده می‌شود */
      +     '<button type="button" class="ico-btn adm-exp" data-adm-exp="1" '
      +       'title="باز و بستن" aria-label="باز و بستن"><span class="ax">▾</span></button>'
      +   '</div>'
      + '</div>'

      /* نوار نظرات، تلنگر و اشتراک: همیشه دیده می‌شود، باز یا بسته */
      + commentBarHtml(kind, id, head.title, {
          /* بی‌مسئول: تلنگر به ثبت‌کنندهٔ سند (اگر خودِ کاربر نیست) تا گزینه از دست نرود */
          owner: owner || (function(){ const by = pick(r, AD.eng) || ''; try{ return by && by !== activeUserName() ? by : ''; }catch(e){ return by; } })(), party: party || '',
          link: (attachList(pick(r,AD.link)).find(a => a.src !== 's3') || {}).url || '',
          /* فقط مشخصاتی که برای طرف بیرونی مناسب است؛ موعد، تاریخ ابلاغ، مسئول
             داخلی و وضعیت بررسی در متن اشتراک نمی‌آید */
          shareBody: admShareText(kind, r, docNo, party)
        })

      /* ====== سطر خلاصه (حالت بسته) ======
         هرچه برای تصمیم لازم است در یک خط: نوع و شمارهٔ سند، طرف
         قرارداد، مبلغ، وضعیت ابلاغ و اگر موعد گذشته، هشدار موعد. */
      + (function(){
          const bits = [];
          bits.push('<span class="mi-k">' + esc(KIND_ONE(kind) || '')
            + (docNo ? ' <b>' + esc(toFa(docNo)) + '</b>' : '') + '</span>');
          if(kind === 'statement' && ST_TYPES.indexOf(pick(r,AD.sType)) >= 0)
            bits.push('<span class="mi-st st-' + (ST_TYPES.indexOf(pick(r,AD.sType)) + 1) + '">' + esc(pick(r,AD.sType)) + '</span>');
          if(kind === 'contract' && ctIsInvoice(r)) bits.push('<span class="mi-st st-inv">فاکتور</span>');
          if(party) bits.push('<span class="cl-p">' + esc(party) + '</span>');
          const amt2 = (kind === 'statement') ? pick(r,AD.sAmount)
                     : (kind === 'contract') ? pick(r,AD.cAmount) : '';
          if(amt2) bits.push('<span class="cl-a">' + moneyFa(amt2) + '</span>');
          bits.push('<span class="cl-st ' + (notify ? notifyCls(notify) : 'off') + '">'
            + '<i></i>' + esc(notifyLabel(notify) || 'ثبت نشده') + '</span>');
          /* وضعیت رسیدگی هم در حالت بسته دیده شود */
          if(kind === 'statement' || kind === 'contract'){
            const rvs = effectiveReview(r);
            if(rvs){
              const inInt = (rvs === 'بررسی داخلی' || rvs === 'رد داخلی');
              const pend = inInt
                ? reviewersOf(r).filter(n2 => !reviewersDoneOf(r).has(nameKey(n2))) : [];
              bits.push('<span class="cl-st ' + reviewCls(rvs) + '"><i></i>'
                + esc(rvs) + (pend.length ? ' · ' + esc(pend.join('، ')) : '') + '</span>');
            }
          }
          if(kind === 'statement' && isPaid(r))
            bits.push('<span class="cl-st ok"><i></i>تسویه</span>');
          else if(kind === 'statement' && exact(r,'وضعیت پرداخت') === PAY_PART){
            const a3 = moneyNum(pick(r,AD.sAmount));
            bits.push('<span class="cl-st warn"><i></i>پرداخت جزئی' + (a3 ? ' ' + toFa(Math.min(99, Math.round(paidOf(r) / a3 * 100))) + '٪' : '') + '</span>');
          }
          const d2 = daysSince(dueRaw);
          if(d2 != null && d2 > 0)
            bits.push('<span class="cl-due">موعد ' + faDur(d2) + ' گذشته</span>');
          else if(kind === 'minute'){
            const dm = daysSince(pick(r,AD.mDate));
            if(dm != null && dm > 0)
              bits.push('<span class="cl-due">اقدام ' + faDur(dm) + ' گذشته</span>');
          }
          return '<div class="adm-line">' + bits.join('') + '</div>';
        })()

      + '<div class="adm-body">'

      /* بخش شناسه فرزند مستقیم کارت است، نه داخل سربرگ. اینطوری
         تمام‌عرض و هم‌تراز با «وضعیت» می‌شود و سرتیترش هم زیر عکس
         نمی‌رود. */
      /* ====== سطر شناسه: متن ساده، نه کپسول ======
         چهار قلم اطلاعات با نقطه‌چین از هم جدا می‌شوند. کپسول برای
         چیزی است که کلیک می‌شود؛ اینها فقط خوانده می‌شوند. */
      /* یک خط، یک وزن: نوع سند و شماره کنار هم به‌عنوان شناسه، بعد
         نام پیمانکار، و مبلغ ته خط. همه هم‌اندازه و هم‌رنگ، جز مبلغ
         که تنها عددِ تصمیم‌ساز است. */
      + (function(){
          const bits = [];
          bits.push('<span class="mi-k">' + esc(KIND_ONE(kind) || '')
            + (docNo ? ' <b>' + esc(toFa(docNo)) + '</b>' : '') + '</span>');
          if(kind === 'statement' && ST_TYPES.indexOf(pick(r,AD.sType)) >= 0)
            bits.push('<span class="mi-st st-' + (ST_TYPES.indexOf(pick(r,AD.sType)) + 1) + '">' + esc(pick(r,AD.sType)) + '</span>');
          if(kind === 'contract' && ctIsInvoice(r)) bits.push('<span class="mi-st st-inv">فاکتور</span>');
          if(party) bits.push('<button type="button" class="mi-p" '
            + 'data-hrprof="' + esc(party) + '" title="پروندهٔ ' + esc(party) + '">'
            + esc(party) + '</button>');
          const amt = (kind === 'statement') ? pick(r,AD.sAmount) : '';
          if(amt) bits.push('<span class="mi-a">' + moneyFa(amt) + '<u>ریال</u></span>');
          /* تاریخ سند هم در همین خط: برای صورتجلسه تاریخ جلسه، برای
             بقیه تاریخ ارسال. بدون آن، تاریخ فقط در جزئیات بود. */
          const dt = (kind === 'minute')
            ? (pick(r,AD.mMeet) || pick(r,AD.date))
            : (admSentDate(kind, r) || pick(r,AD.date));
          if(dt) bits.push('<span class="mi-t">' + esc(faDate(dt)) + '</span>');
          /* فایل سند ته همین خط، کوچک؛ دیگر در سربرگ ردیف جدا نمی‌سازد */
          const fdl = (id && kind !== 'minute' && kind !== 'design') ? admDlBtnHtml(kind, r, 'mi-dl') : '';
          /* «قابل مشاهده برای» و «اشتراک با…» در ستون مشخصات، همیشه پیدا */
          return '<div class="adm-meta">' + bits.join('<i></i>') + (fdl ? '<span class="mi-dlw">' + fdl + '</span>' : '') + (window.docShareHtml ? window.docShareHtml(kind, r) : '') + '</div>';
        })()
      + payBoxHtml(kind, r, editable, id)

      /* ====== سطر وضعیت: تنها عناصر رنگی و کلیک‌پذیر کارت ====== */
      + '<div class="adm-tags">'
      +   '<span class="chip-set">'
      /* مسئولِ خودِ مورد، جدا از مسئولین بررسی داخلی: عکس و نامش
         همیشه پیداست، چه در مرحلهٔ بررسی باشد چه نباشد. */
      /* کپسول «مسئول» حذف شد: عکس مسئول روی نقطهٔ ابلاغ خط زمانی است */
      +     ((kind === 'statement' || kind === 'contract')
            ? rfBarHtml(kind, r, editable)
            /* سند طراحی کپسول ندارد: وضعیت، ویرایش و مدت‌ها روی خط گردش خودش است */
            : kind === 'design' ? ''
            : statChip({live: editable && id, what:'notify', id:id, kind:kind, raw: notify,
                      cls: notify ? notifyCls(notify) : 'off',
                      cap:'ابلاغ', txt: notifyLabel(notify) || 'ثبت نشده'}))
      +     ((kind === 'statement' || kind === 'contract' || kind === 'design') ? '' : reviewersChip(kind, r, editable))
      /* ۸۸۴: موعد مرحلهٔ جاری؛ برای مدیر بالادست دکمهٔ «تعیین موعد» (صورت وضعیت و قرارداد روی نمودار گردش خودشان) */
      +     (kind === 'letter' || kind === 'design' ? duePillHtml(kind, r) : '')
      /* کپسول «بررسی پیمانکار/کارفرما» حذف شد: خط زمانی همین را نشان می‌دهد */
      +     (payChipShown(kind, r)
            ? statChip({live: editable && id, what:'pay', id:id, kind:kind,
                        cls: pick(r,AD.sPayStatus) ? payCls(pick(r,AD.sPayStatus)) : 'off',
                        cap:'پرداخت', txt: pick(r,AD.sPayStatus) || 'ثبت نشده'})
            : '')
      +   '</span>'
      + '</div>'

      // خط زمانی گردش سند، همیشه دیده می‌شود؛ بند صورتجلسه همان گردشِ لیست فعالیت را دارد
      + (kind === 'minute' ? (function(){ try{ return mnHasFlow(r) ? taskTlBlockHtml(minuteTaskRow(r)) : ''; }catch(e){ return ''; } })()
                           : kind === 'design' ? (function(){ try{ return designDocHtml(r, editable, id); }catch(e){ return ''; } })()
                           : admMilestonesHtml(kind, r))
      /* قرارداد و الحاقیه‌ها — خط زمانی، مبلغ و اتمام مؤثر، جدول بهای مؤثر */
      + (kind === 'contract' && id && window.ctAmdBlockHtml ? window.ctAmdBlockHtml(r) : '')
      /* قرارداد: صورت وضعیت‌ها و پرداخت (مثل کارت پیمانکار) */
      + (kind === 'contract' ? (function(){ try{ return window.ctdkForContract ? window.ctdkForContract(r) : ''; }catch(e){ return ''; } })() : '')

      // شرح بند صورتجلسه، در حالت بسته هم دیده می‌شود
      + ((kind === 'minute' && head.note)
          ? '<div class="band-txt">'
            + (pick(r,AD.mIdx) ? '<span class="bn">'+toFa(pick(r,AD.mIdx))+'</span>' : '')
            + '<span>'+esc(head.note)+'</span></div>'
          : '')

      /* ====== سطر زمان: متن، نه دایره ======
         دایره‌ها سه برابر فضای عدد می‌گرفتند برای همان یک عدد. رنگ
         فقط روی مقدارِ بحرانی می‌نشیند، نه روی کل عنصر. */
      /* ====== سطر زمان: کپسول با رنگ وضعیت ======
         سبز یعنی در محدودهٔ سالم، زرد یعنی باید حواست باشد، قرمز
         یعنی از حد گذشته. رنگ روی خودِ کپسول می‌نشیند تا از فاصله
         هم خوانده شود، نه فقط با دقت در عدد. */
      + (function(){
          const t = [];
          const cap = (label, val, tone) =>
            '<span class="tm ' + tone + '"><u>' + label + '</u><b>' + val + '</b></span>';

          /* صورت وضعیت و قرارداد: موعد، «از ابلاغ» و «رسیدگی» روی خط زمانی آمده‌اند */
          if(kind === 'statement' || kind === 'contract' || kind === 'design') return '';
          if(dueRaw && kind !== 'minute'){
            const dl = daysSince(dueRaw);
            const left = dl == null ? null : -dl;
            const tone = left == null ? 'flat'
              : (left < 0 ? 'bad' : (left <= 3 ? 'warn' : 'ok'));
            t.push(cap('موعد', esc(faDate(dueRaw))
              + (left != null && left < 0
                  ? ' · ' + faDur(Math.abs(left)) + ' گذشته'
                  : (left != null && left <= 3 ? ' · ' + faDur(left) + ' مانده' : '')),
              tone));
          }
          if(kind !== 'minute' && age != null){
            const extDone = (kind === 'letter')
              && String(pick(r,AD.lNotify) || '') === 'برون‌سازمانی';
            t.push(cap(kind === 'design' ? 'از دریافت' : 'از ابلاغ', toFa(age) + ' روز',
              extDone ? 'done' : (age > 30 ? 'bad' : (age > 15 ? 'warn' : 'ok'))));
          }

          const rv = (kind === 'statement' || kind === 'contract')
            ? reviewSpan(kind, r) : null;
          if(rv)
            t.push(cap('رسیدگی', toFa(rv.days) + ' روز' + (rv.closed ? '' : ' تا امروز'),
              rv.closed ? 'done' : (rv.days > 30 ? 'bad' : (rv.days > 15 ? 'warn' : 'ok'))));

          return t.length ? '<div class="adm-times">' + t.join('') + '</div>' : '';
        })()

      // ---- جزئیات کامل (فقط بعد از باز شدن) ----
      /* بدون تکرار آنچه روی کارت هست (مبلغ، تاریخ ابلاغ، موعد روی خط زمانی):
         خلاصهٔ مالی با درصد پرداخت، مشخصاتِ ردیفی، شرح، همهٔ پیوست‌ها و سابقه. */
      + '<div class="adm-more am2">' + dtCardHtml(kind, r) + umDiscussHtml(kind, r) + admMoreHtml(kind, r, head, {dueRaw: dueRaw, age: age, owner: owner, party: party}) + '</div>'

      + '<button type="button" class="adm-toggle">'
      +   '<span class="tg-txt">جزئیات بیشتر</span><span class="tg-ar">▾</span></button>'

      + '</div>'
      + '</div>';
  }

  // یک بند صورتجلسه با مسئول اقدام و تاریخ اقدام
  /* فهرست ترکیبی نفرات پروژه و پیمانکاران، برای «مسئول انجام» بندها */
  /* طراح سند: نفرات خود پروژه (وقتی طراحی داخل پروژه است) یا مشاور و شرکت طراح */
  /* هر پیمانکار فقط با «نام روی کارت»؛ نام‌های یکی‌شده (مستعار، قراردادی، فامیلی) جدا نمی‌آیند */
  /* فهرست اصلی همهٔ طرف‌ها (پیمانکار، مشاور، کارفرما): پرونده‌ها + گزارش‌ها + اسناد + لیست فعالیت؛
     همهٔ انتخابگرها از همین می‌خوانند تا فهرست‌ها یکی باشند */
  function allPartyNames(){
    let E = [];
    try{ E = ctdEntities(); }catch(e){}
    const out = [], seen = new Set();
    E.forEach(e => { const n = e.canon; if(!n) return; try{ if(ctrIsHidden(n)) return; }catch(err){} const k = normName(n); if(!k || seen.has(k)) return; seen.add(k);
      let t = ''; try{ t = ctrTypeOf(n); }catch(err){} out.push({n, t: t === 'cons' || t === 'emp' || t === 'own' ? t : 'ctr'}); });
    return out.sort((a, b) => String(a.n).localeCompare(String(b.n), 'fa'));
  }
  window.allPartyNames = allPartyNames;
  function ctrCardNames(ids){
    const seen = new Set(), out = [];
    (ids || ['contractorList', 'contractPartyList']).forEach(id => {
      const d = document.getElementById(id); if(!d) return;
      Array.from(d.options).forEach(o => {
        let c = String(o.value || '').trim(); if(!c) return;
        try{ if(ctrIsHidden(c)) return; }catch(e){}
        try{ c = ctrCanon(canonicalName(c)); const sp = splitParts(c); if(sp) c = sp.n; }catch(e){}
        const k = normName(c); if(!k || seen.has(k)) return;
        seen.add(k); out.push(c);
      });
    });
    return out;
  }
  function designerListEnsure(origin){
    let dl = document.getElementById('designerList');
    if(!dl){ dl = document.createElement('datalist'); dl.id = 'designerList'; document.body.appendChild(dl); }
    const people = (function(){ try{ return listNames(); }catch(e){ return []; } })();
    /* همهٔ طرف‌ها از پروندهٔ پیمانکاران (همان فهرست اصلی)، به تفکیک نوع */
    const G = {cons:'مشاوران', emp:'کارفرما', ctr:'پیمانکاران'};
    const ents = allPartyNames();
    const seen = new Set();
    const opt = (n, g) => { const k = nameKey(n); if(!k || seen.has(k)) return ''; seen.add(k); return '<option value="' + esc(n) + '" data-g="' + g + '">'; };
    /* «سند از طرف» تعیین می‌کند کدام گروه اول بیاید: نقشهٔ پیمانکار ← پیمانکاران، و… */
    const first = {'پیمانکار':'ctr', 'مشاور':'cons', 'کارفرما':'emp', 'داخل پروژه':'in'}[origin || ''] || '';
    const order = first === 'in' || !first ? ['in','cons','emp','ctr'] : [first].concat(['in','cons','emp','ctr'].filter(x => x !== first));
    dl.innerHTML = order.map(t => t === 'in' ? people.map(n => opt(n, 'نفرات پروژه')).join('') : ents.filter(e => e.t === t).map(e => opt(e.n, G[t])).join('')).join('');
  }
  document.addEventListener('change', e => {
    const o = e.target && e.target.classList && e.target.classList.contains('a-dOrigin') ? e.target : null; if(!o) return;
    try{ designerListEnsure(o.value); }catch(err){}
    const host = o.closest('.adm-form, form, .af, .modal, .add-row') || document, inp = host.querySelector('.a-dParty');
    const lb = inp && inp.closest('.field') && inp.closest('.field').querySelector('label');
    if(lb) lb.textContent = o.value === 'پیمانکار' ? 'پیمانکارِ ارسال‌کننده' : o.value === 'مشاور' ? 'مشاور / شرکت طراح' : o.value === 'کارفرما' ? 'کارفرما' : 'طراح (نفرات پروژه، مشاور، پیمانکار یا شرکت طراح)';
  });
  function mnWhoListEnsure(){
    let dl = document.getElementById('mnWhoList');
    if(!dl){ dl = document.createElement('datalist'); dl.id = 'mnWhoList'; document.body.appendChild(dl); }
    /* همهٔ طرف‌های جلسه: نفرات پروژه، کارفرما، مشاور و ناظر، پیمانکاران و نمایندگانشان.
       هر بار که کادر فوکوس می‌گیرد از نو ساخته می‌شود؛ قبلاً فقط هنگام ساختن فرم (پیش از رسیدن داده‌ها) پر می‌شد و
       ممکن بود فقط کارفرما در آن بماند */
    const people = (function(){ try{ return listNames(); }catch(e){ return []; } })();
    const ctr = ctrCardNames();
    const cons = [], reps = [];
    try{ window.pjPartyPeople().forEach(x => { if(x.t === 'cons') cons.push([x.n, '']); }); }catch(e){}
    try{ ctrContacts.forEach(c => { if(!c) return; try{ if(ctrIsHidden(c.name)) return; }catch(e){} const t = (function(){ try{ return ctrTypeOf(c.name); }catch(e){ return c.t || ''; } })();
      if(t === 'emp' || t === 'own') return;
      if(t === 'cons'){ cons.push([c.name, '']); ctrRepsOf(c).forEach(r => r.n && cons.push([r.n, (r.r || 'نماینده') + ' · ' + c.name])); return; }
      ctrRepsOf(c).forEach(r => r.n && reps.push([r.n, (r.r || 'نماینده') + ' · ' + c.name])); }); }catch(e){}
    const seen = new Set();
    const opt = (n, g, sub) => { n = String(n || '').trim(); const k = nameKey(n); if(!k || seen.has(k)) return ''; seen.add(k); return '<option value="' + esc(n) + '" data-g="' + g + '"' + (sub ? ' data-s="' + esc(sub) + '"' : '') + '>'; };
    dl.innerHTML = people.map(n => opt(n, 'نفرات پروژه')).join('') + mnEmpNames().map(n => opt(n, 'کارفرما')).join('')
      + cons.map(([n, s]) => opt(n, 'مشاور و ناظر', s)).join('')
      + ctr.map(n => opt(n, 'پیمانکاران')).join('') + reps.map(([n, s]) => opt(n, 'نمایندگان پیمانکاران', s)).join('');
  }
  document.addEventListener('focusin', e => { const t = e.target; if(t && t.getAttribute && t.getAttribute('data-list') === 'mnWhoList'){ try{ mnWhoListEnsure(); }catch(er){} } }, true);
  /* اشخاص کارفرما و مالک برای حاضران جلسه: سمت‌های کارفرما، کارفرمای «اطلاعات پروژه»، حساب‌های بیرونی کارفرما و افراد پروندهٔ کارفرما */
  function mnEmpNames(){
    const out = [], add = n => { n = String(n || '').trim(); if(n) out.push(n); }, isE = t => t === 'emp' || t === 'own';
    try{ empHolderNames().forEach(add); }catch(e){}
    try{ window.pjPartyPeople().filter(x => isE(x.t)).forEach(x => add(x.n)); }catch(e){}
    try{ ctrContacts.forEach(c => { if(!c || !isE(c.t)) return; try{ if(ctrIsHidden(c.name)) return; }catch(e){} add(c.c); ctrRepsOf(c).forEach(r => add(r.n)); }); }catch(e){}
    try{ extParty.forEach((co, uk) => { if(isE(coTeamT.get(co) || ctrTypeOf(co))) { const u = (listNamesAll() || []).find(x => nameKey(x) === uk); if(u) add(u); } }); }catch(e){}
    return out;
  }
  /* ====== حاضران صورتجلسه ======
     در فهرست‌ها (kind «حاضران صورتجلسه») با کلید «موضوع|تاریخ جلسه» نگه داشته می‌شود تا به ستون تازه‌ای
     در پایگاه‌داده نیاز نباشد؛ حاضران بندهای همان جلسه را در کارتابل خود می‌بینند. */
  const MN_ATT_KIND = 'حاضران صورتجلسه', MN_ATT = new Map();
  const mnAttKey = (subj, meet) => normName(String(subj || '')) + '|' + dayKey(normDate(meet) || meet || '');
  function mnAttLoad(lists){ MN_ATT.clear(); ((lists && lists[MN_ATT_KIND]) || []).forEach(v => { const x = String(v), i = x.indexOf('¦'); if(i < 1) return; try{ MN_ATT.set(x.slice(0, i), JSON.parse(x.slice(i + 1)) || []); }catch(e){} }); }
  window.mnAttLoad = mnAttLoad;
  function mnAttOf(row){ if(!row) return []; return MN_ATT.get(mnAttKey(pick(row,AD.mSubject), pick(row,AD.mMeet))) || []; }
  window.mnAttOf = mnAttOf;
  /* آیا این صورتجلسه به من مربوط است؟ حاضر، مسئول انجام یا پیگیر؛ با co: هر عضو آن تیم هم حساب است */
  function mnIsMine(row, co){ if(!row) return false; let me = ''; try{ me = activeUserName(); }catch(e){}
    const mk = nameKey(me || ''), ck = co ? nameKey(co) : '';
    const hit = n => { const k = nameKey(n || ''); if(!k) return false; if(mk && k === mk) return true;
      if(ck){ if(k === ck) return true; try{ return nameKey(window.extPartyOf(n) || '') === ck; }catch(e){ return false; } } return false; };
    return mnAttOf(row).some(hit) || mnAttSplit(pick(row, AD.mOwner)).some(hit) || mnAttSplit(pick(row, AD.mFollow)).some(hit); }
  window.mnIsMine = mnIsMine;
  /* همهٔ طرف‌های یک بند صورتجلسه: مسئول، پیگیر، حاضران، و شرکت/پیمانکارِ هر حاضر (نمایندهٔ پیمانکار → خود پیمانکار) */
  function mnPartyList(row){ if(!row) return []; const L = [];
    mnAttSplit(pick(row, AD.mOwner)).concat(mnAttSplit(pick(row, AD.mFollow))).forEach(n => L.push(n));
    mnAttOf(row).forEach(n => { L.push(n); try{ const c = window.extPartyOf && window.extPartyOf(n); if(c) L.push(c); }catch(e){} try{ const c = window.ctrOfRep && window.ctrOfRep(n); if(c) L.push(c); }catch(e){} });
    const seen = new Set(); return L.filter(n => { const k = nameKey(n || ''); if(!k || seen.has(k)) return false; seen.add(k); return true; }); }
  window.mnPartyList = mnPartyList;
  async function mnAttSave(subj, meet, names){
    const k = mnAttKey(subj, meet); if(!k || k === '|') return;
    const L = Array.from(new Set((names || []).map(x => String(x).trim()).filter(Boolean)));
    if(L.length) MN_ATT.set(k, L); else MN_ATT.delete(k);
    try{ await recSave(MN_ATT_KIND, k, L.length ? L : null); }catch(e){ showDialog('warn', 'حاضران ثبت نشد', 'خود صورتجلسه تغییری نکرده؛ فهرست حاضران را دوباره ذخیره کنید. ' + friendlyErr(e)); }
    try{ clearNetCache(); }catch(e){}
  }
  window.mnAttSave = mnAttSave;
  /* ۸۸۸: نفرات یک بند (مسئول، پیگیر، حاضران) — چند نام در یک خانه جدا و نام کوتاه به نام کامل پرسنل برگردانده می‌شود */
  const mnRoleL = (row, k) => mnAttSplit(pick(row, k)).map(n => { try{ return staffResolve(n); }catch(e){ return n; } });
  const mnHas = (row, k, noAtt) => { if(!row || !k) return false; try{ return mnRoleL(row, AD.mOwner).concat(mnRoleL(row, AD.mFollow), noAtt ? [] : mnAttOf(row)).some(n => nameKey(n) === k); }catch(e){ return false; } };
  window.mnHas = mnHas;
  const mnAttSplit = v => String(v || '').split(/[،,\n]+/).map(x => x.trim()).filter(Boolean);
  /* عنوان یک بند صورتجلسه: خودِ متن بند (کوتاه‌شده)؛ موضوع جلسه فقط وقتی بند متنی ندارد */
  function mnTitleOf(r, max){ const tx = String(pick(r,AD.mText) || '').replace(/\s+/g, ' ').trim(), sj = String(pick(r,AD.mSubject) || '').trim(); const m = max || 110;
    const t = tx || sj || 'صورتجلسه'; return t.length > m ? t.slice(0, m - 2).trim() + '…' : t; }
  window.mnTitleOf = mnTitleOf;
  /* انتخاب چند حاضر: کپسول برای هر نفر؛ مقدار در a-mAtt (پنهان) با «، » */
  function mnAttPickerHtml(L){
    const names = Array.from(new Set((L || []).map(x => String(x).trim()).filter(Boolean)));
    return '<div class="mna"><input type="hidden" class="a-mAtt" value="' + esc(names.join('، ')) + '">'
      + '<div class="mna-chips">' + names.map(n => '<span class="mna-c" data-mna="' + esc(n) + '">' + avatarHtml(n, '', true) + '<b>' + esc(n) + '</b><button type="button" data-mnax="' + esc(n) + '" aria-label="برداشتن">×</button></span>').join('') + '</div>'
      + '<input type="text" class="mna-in" data-list="mnWhoList" autocomplete="off" placeholder="' + (names.length ? '+ نفر بعدی' : 'مثلاً مهندس مرادی') + '"></div>';
  }
  function mnAttAdd(box, raw){
    if(!box || !box.isConnected) return;
    const ti = box.querySelector('.mna-in'); if(ti) ti.value = '';
    const hid = box.querySelector('.a-mAtt'); if(!hid) return;
    const cur = mnAttSplit(hid.value); let added = false;
    mnAttSplit(raw).forEach(n0 => { let n = n0; try{ const hit = (listNames() || []).find(x => nameKey(x) === nameKey(n0) || normName(x) === normName(n0)); if(hit) n = hit; }catch(e){}
      if(!cur.some(x => nameKey(x) === nameKey(n))){ cur.push(n); added = true; } });
    if(!added) return;
    const wrap = box.closest('.field') || box.parentElement; const fresh = document.createElement('div'); fresh.innerHTML = mnAttPickerHtml(cur);
    box.replaceWith(fresh.firstChild);
    const ni = wrap.querySelector('.mna-in'); if(ni) ni.focus();
  }
  document.addEventListener('keydown', e => {
    const t = e.target; if(!t.classList || !t.classList.contains('mna-in')) return;
    if((e.key === 'Enter' || e.key === ',' || e.key === '،') && t.value.trim()){ e.preventDefault(); e.stopPropagation(); mnAttAdd(t.closest('.mna'), t.value); }
    else if(e.key === 'Backspace' && !t.value){ const b = t.closest('.mna'), L = mnAttSplit(b.querySelector('.a-mAtt').value); if(L.length){ L.pop(); const f = document.createElement('div'); f.innerHTML = mnAttPickerHtml(L); const w = b.parentElement; b.replaceWith(f.firstChild); const ni = w.querySelector('.mna-in'); if(ni) ni.focus(); } }
  }, true);
  /* هنگام تایپ، رفتن کوتاه فوکوس به فهرست پیشنهاد «change» می‌داد و نیمهٔ نام («علی ر») حاضر ثبت می‌شد. حالا فقط وقتی واقعاً از کادر بیرون رفته‌اید (و نه به فهرست پیشنهاد) */
  document.addEventListener('change', e => { const t = e.target; if(!(t.classList && t.classList.contains('mna-in'))) return;
    setTimeout(() => { if(!t.isConnected || !t.value.trim()) return; const a = document.activeElement; if(a === t || (a && a.closest && a.closest('.ac-pop, .sug-pop, .dl-pop, [data-acpop], .mna'))) return; mnAttAdd(t.closest('.mna'), t.value); }, 260); }, true);
  /* انتخاب از فهرست پیشنهاد: اگر نام کامل یکی از افراد شد، همان لحظه کپسول می‌شود */
  document.addEventListener('input', e => { const t = e.target; if(!t.classList || !t.classList.contains('mna-in')) return; const v = t.value.trim(); if(!v) return;
    try{ if((listNames() || []).some(x => x === v)) setTimeout(() => { if(t.isConnected && t.value.trim() === v) mnAttAdd(t.closest('.mna'), v); }, 120); }catch(err){} }, true);
  document.addEventListener('blur', e => { const t = e.target; if(t.classList && t.classList.contains('mna-in') && t.value.trim()) setTimeout(() => { if(t.isConnected && t.value.trim()) mnAttAdd(t.closest('.mna'), t.value); }, 200); }, true);
  document.addEventListener('click', e => { const x = e.target.closest && e.target.closest('[data-mnax]'); if(!x) return; e.preventDefault(); e.stopPropagation();
    const b = x.closest('.mna'), L = mnAttSplit(b.querySelector('.a-mAtt').value).filter(n => nameKey(n) !== nameKey(x.dataset.mnax));
    const f = document.createElement('div'); f.innerHTML = mnAttPickerHtml(L); b.replaceWith(f.firstChild); }, true);
  function bandBlock(d){
    d = d || {};
    try{ mnWhoListEnsure(); }catch(e){}
    return '<div class="band-block mnb">'
      + '<span class="mnb-n"></span>'
      + '<textarea class="a-mBand" rows="2" placeholder="شرح بند — چه کاری باید انجام شود؟">'+esc(d.text || '')+'</textarea>'
      + '<div class="band-meta mnb-meta">'
      + '<label><u>مسئول انجام</u><input type="text" class="a-mBandOwner" placeholder="انتخاب نفر" '
        + 'data-list="mnWhoList" autocomplete="off" value="'+esc(d.owner || '')+'"></label>'
      + '<label><u>مسئول پیگیری</u><input type="text" class="a-mBandFollow" placeholder="انتخاب نفر" '
        + 'data-list="mnWhoList" autocomplete="off" value="'+esc(d.follower || '')+'"></label>'
      + '<label><u>موعد اقدام</u><input type="text" class="a-mBandDate date-in" placeholder="۱۴۰۵/۰۷/۲۰" value="'+esc(d.actionDate || '')+'"></label>'
      + '<button type="button" class="rm a-bandrm" aria-label="حذف بند">×</button>'
      + '</div></div>';
  }

  /* کمترین چیزی که هر سند تازه لازم دارد تا در فهرست قابل شناسایی باشد */
  const AF_REQ = {statement: ['a-sName'], contract: ['a-cTitle'], minute: ['a-mSubject'], letter: ['a-lSubject'], design: ['a-dTitle']};
  window.AF_REQ = AF_REQ;
  /* فرم ثبت سند ممکن است پیش از رسیدن دسترسی‌ها ساخته شود؛ permLoad پس از رسیدنشان این راهنما را در فرم‌های ساخته‌شده تازه می‌کند */
  const afPathHint = () => can('adm.path') ? 'ارسال به بررسی داخلی، یا ثبت سند قدیمی، تأییدشده یا بسته‌شده' : 'ارسال مستقیم به بررسی داخلی و انتخاب مسئولین';
  function afPathHintSync(){ const t = afPathHint(); document.querySelectorAll('.afr-more small').forEach(x => { if(x.textContent !== t) x.textContent = t; }); }
  function admEditHtml(kind, r, id){
    /* الحاقیه همان سند قرارداد است — همان فرم کامل (گردش، ابلاغ، رسیدگی، پیوست، محل، کد سند)؛
       تغییرات خاص الحاقیه (زمان، مبلغ، جدول بها، پیش‌پرداخت، جریمه) از دکمهٔ داخل همین فرم */
    const isNewItem = id === 'new';
    /* سند تازه همیشه با تاریخ امروز */
    const defDate = todayShamsi();
    const f = (cls, lbl, val, ta, list) =>
      '<div class="field" style="margin-bottom:8px;"><label>'+lbl+'</label>'
      + (ta ? '<textarea class="'+cls+'">'+esc(val)+'</textarea>'
            : '<input type="text" class="'+cls+'" value="'+esc(val)+'"'
              + (list ? ' data-list="'+list+'" autocomplete="off"' : '') + '>') + '</div>';
    // فیلد تاریخ: برای مورد تازه، پیش‌فرض تاریخ صفحهٔ ثبت گزارش
    const fd = (cls, lbl, val) =>
      f(cls, lbl, (isNewItem && !val) ? defDate : faDate(val))
        .replace('class="'+cls+'"', 'class="'+cls+' date-in"');
    // فیلد مبلغ با جداکنندهٔ سه‌رقمی
    const fm = (cls, lbl, val) =>
      '<div class="field" style="margin-bottom:8px;"><label>'+lbl+'</label>'
      + '<input type="text" inputmode="numeric" class="'+cls+' money-in" value="'+esc(moneyFa(val))+'">'
      + '<small class="af-tm">' + (moneyNum(val) ? 'معادل ' + esc(arToman(moneyNum(val))) + ' تومان' : '') + '</small></div>';
    // مسئول: کشویی فهرست تهیه‌کنندگان
    const fo = (cls, lbl, val) =>
      '<div class="field" style="margin-bottom:8px;"><label>'+lbl+'</label>'
      + '<input type="text" class="'+cls+'" value="'+esc(val || (isNewItem ? (function(){ try{ return activeUserName() || ''; }catch(e){ return ''; } })() : ''))+'" data-list="engineerList" autocomplete="off"></div>';
    /* پیوست‌ها: چند فایل برای هر سند، با نوار پیشرفت و دکمهٔ دانلود.
       نشانی‌ها در همان ستون «لینک»، هر کدام در یک خط، ذخیره می‌شوند. */
    const flink = val => attachFieldHtml(val, kind);
    /* ====== مسئولین بررسی داخلی v2 ======
       بالا: انتخاب‌شده‌ها با دکمهٔ حذف و شمارنده؛ زیرش جست‌وجو و کاشی هر
       نفر (عکس، نام، سمت، تیک). نام‌ها همچنان در input مخفی با | جمع
       می‌شوند تا admValues بدون تغییر بخواندشان. */
    const reviewersField = (cur, stage) => {
      const on = new Set((cur || []).map(nameKey));
      const names = listNames();
      /* انتخاب مسئول فقط وقتی مرحلهٔ بررسی داخلی (یا بعد از آن) انتخاب شده باشد؛ تا آن موقع غیرفعال با راهنما */
      const off = stage !== undefined && window.rvwOffFor && window.rvwOffFor(stage);
      return '<div class="field rvw-field rvw2' + (off ? ' rvw-off' : '') + '">'
        + '<div class="rvw2-h"><label>مسئولین بررسی داخلی</label><span class="rvw2-n">' + (on.size ? toFa(on.size) + ' نفر انتخاب شده' : 'کسی انتخاب نشده') + '</span></div>'
        + '<input type="hidden" class="a-rvWho" value="' + esc((cur || []).join('|')) + '">'
        + '<div class="rvw2-sel">' + rvwSelHtml(cur || []) + '</div>'
        + '<small class="rvw2-lock">برای انتخاب مسئولین، اول مرحلهٔ «بررسی داخلی» را در مسیر بالا انتخاب کنید.</small>'
        + '<button type="button" class="rvw2-tg" data-rvtg="1"' + (off ? ' disabled' : '') + ' aria-expanded="' + (on.size || off ? 'false' : 'true') + '">'
        +   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
        +   '<span>' + (on.size ? 'افزودن یا تغییر مسئولین' : 'انتخاب از فهرست') + '</span><em>' + toFa(names.length) + ' نفر</em></button>'
        + '<div class="rvw2-pk"' + (on.size || off ? ' hidden' : '') + '>'
        + (names.length > 6 ? '<label class="rvw2-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>'
            + '<input type="text" class="rvw2-find" placeholder="جست‌وجوی نام یا سمت…" autocomplete="off"></label>' : '')
        + '<div class="rvw-pickrow rvw2-grid">'
        +   names.map(n => {
              const rl = (typeof roleOf === 'function' && roleOf(n)) || '';
              return '<button type="button" class="rvw-p rvw2-p' + (on.has(nameKey(n)) ? ' on' : '') + '" '
                + 'data-rvfield="' + esc(n) + '" data-q="' + esc((n + ' ' + rl).toLowerCase()) + '">'
                + '<span class="rvw2-av">' + avatarHtml(n, '', true) + '</span>'
                + '<span class="rvw2-tx"><b>' + esc(n) + '</b>' + (rl ? '<small>' + esc(rl) + '</small>' : '') + '</span>'
                + '<i class="rvw2-ck"></i></button>';
            }).join('')
        + '</div></div></div>';
    };
    
    const catSel = (cls, cur) => '<div class="field"><label>نوع بند</label>'
      + '<select class="'+cls+'">'
      + ['اداری','اجرایی'].map(v =>
          '<option value="'+esc(v)+'"'+((cur || 'اداری') === v ? ' selected' : '')+'>'
          + (v === 'اداری' ? 'اداری — در لیست فعالیت اداری' : 'اجرایی — در لیست فعالیت اجرایی')
          + '</option>').join('')
      + '</select></div>';
    /* صورت وضعیت و قرارداد «در حال تنظیم» را در رسیدگی دارند، نه در ابلاغ */
    const noDraft = (kind === 'statement' || kind === 'contract');
    /* وضعیت ابلاغ خودکار است: صورت وضعیت و قرارداد از مرحلهٔ رسیدگی، نامه برون‌سازمانی؛
       فیلد پنهان می‌ماند (برای سازگاری) و فقط یک نشان «خودکار» دیده می‌شود */
    const notifySel = (cls, cur) => {
      let v = cur || '';
      if(kind === 'letter' && !v) v = 'برون‌سازمانی';
      /* ثبت تازه از مرحلهٔ ردیف (که ممکن است ردیف نمونه/قبلی باشد) مشتق نمی‌شود؛ وگرنه صورت وضعیت تازه «برون‌سازمانی» ثبت می‌شد */
      if(noDraft && !isNewItem){ try{ const rv = String(effectiveReview(r) || pick(r,AD.review) || ''); if(NOTIFY_BY_REVIEW[rv]) v = NOTIFY_BY_REVIEW[rv]; }catch(e){} }
      if(noDraft && !v) v = 'درون‌سازمانی';
      return '<div class="field af-autonf" style="margin-bottom:8px;"><label>وضعیت ابلاغ <i>خودکار</i></label>'
        + '<select class="' + cls + '" hidden>' + ['','درون‌سازمانی','برون‌سازمانی','در حال تنظیم','Hold'].map(o => '<option value="' + esc(o) + '"' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>'
        + '<span class="af-nf" data-afnf="1">' + esc(v ? notifyText(v) : '—') + '</span>'
        + '<small>' + (noDraft ? 'از مرحلهٔ رسیدگی تعیین می‌شود' : kind === 'letter' ? 'نامه با طرف بیرون از پروژه' : 'از گردش سند تعیین می‌شود') + '</small></div>';
    };
    /* ====== فرم دفتر فنی v2 ======
       فیلدها در چند بخشِ عنوان‌دار (مشخصات، مبالغ، زمان‌بندی، ابلاغ و
       رسیدگی، پیوست، توضیحات)؛ وضعیت‌ها کپسولی‌اند و کنار مبلغ ریالی
       معادل تومانش نوشته می‌شود. کلاس‌های a-* همان قبلی‌اند تا admValues
       بدون تغییر بخواندشان. */
    const AF_I = {
      doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>',
      money:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.8"/></svg>',
      cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
      flow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="12" r="2.5"/><circle cx="12" cy="12" r="2.5"/><path d="M7.5 12h2M14.5 12h2"/></svg>',
      clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5l-7.8 7.8a5 5 0 01-7.1-7.1l8.1-8.1a3.3 3.3 0 014.7 4.7l-8.1 8.1a1.7 1.7 0 01-2.4-2.4l7.4-7.4"/></svg>',
      note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
      list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>'
    };
    const sec = (ic, title, inner, cls) => '<section class="af-sec' + (cls ? ' ' + cls : '') + '">'
      + '<div class="af-h"><span class="af-hi">' + AF_I[ic] + '</span><b>' + title + '</b></div>'
      + '<div class="af-grid">' + inner + '</div></section>';
    /* فهرست گزینه به شکل کپسول؛ مقدار در همان select مخفی می‌ماند */
    const chips = (html) => html.replace('<div class="field"', '<div class="field af-chips"')
      .replace(/<select class="([^"]+)"([^>]*)>([\s\S]*?)<\/select>/, (m0, cls, sa, opts) => {
        if(/\bhidden\b/.test(sa)) return m0;
        const items = []; opts.replace(/<option value="([^"]*)"( selected)?>([^<]*)<\/option>/g, (m1, v, s, t) => { if(v || (t && !/انتخاب/.test(t))) items.push([v, !!s, t]); return ''; });
        return '<select class="' + cls + '"' + sa + ' hidden>' + opts + '</select><div class="af-cg">'
          + items.map(([v, s, t]) => '<button type="button" class="af-c' + (s ? ' on' : '') + '" data-afv="' + v + '">' + t + (window.ST_EN && window.ST_EN[v] ? '<em class="en" dir="ltr">' + window.ST_EN[v] + '</em>' : '') + '</button>').join('')
          + '</div>';
      });
    const buttons = '<div class="af-foot">'
      + '<span class="af-st" data-afst="1" aria-live="polite"></span>'
      + '<button type="button" class="mini" data-cancel="'+esc(id)+'">انصراف</button>'
      + (isNewItem ? '<button type="button" class="mini af-next" data-save="'+esc(id)+'" data-afnext="1" title="ثبت و باز ماندن فرم برای مورد بعدی (Ctrl+Shift+Enter)">ثبت و بعدی</button>' : '')
      + '<button type="button" class="mini go" data-save="'+esc(id)+'">' + (isNewItem ? 'ثبت ' + (KIND_LABEL[kind] || '') : 'ذخیرهٔ تغییرات') + '</button></div>';
    /* دسکتاپ: فرم دوستونی؛ مشخصات و مبالغ در ستون اصلی، ابلاغ، پیوست، توضیحات و برچسب‌ها در ستون کناری */
    const wrap = body => {
      let all = body + dtFormHtml(kind, r);
      /* فیلدهای ضروری نشان «*» می‌گیرند و پیش از ثبت، همان‌جا (نه با پنجرهٔ هشدار) یادآوری می‌شوند */
      (AF_REQ[kind] || []).forEach(c => { all = all.replace(new RegExp('<div class="field([^"]*)"([^>]*)><label([^>]*)>((?:(?!</label>)[\\s\\S])*)</label>(\\s*<input[^>]*class="' + c + '[ "])'),
        (m0, fc, fa, la, lt, rest) => '<div class="field' + fc + ' af-rq"' + fa + ' data-afrq="' + c + '"><label' + la + '>' + lt + '<i class="af-req" aria-hidden="true">*</i></label>' + rest); });
      let desk = false; try{ desk = window.matchMedia('(min-width:1180px)').matches; }catch(e){}
      const main = [], side = []; let n = 0;
      all.split(/(?=<section class="af-sec)/).forEach(p => {
        if(/^<section class="af-sec/.test(p)) p = p.replace(/^<section class="af-sec/, '<section data-afs="' + (n++) + '" class="af-sec');
        const isSide = desk && (/^<section data-afs="\d+" class="af-sec dt"/.test(p)
          || (/^<section data-afs="\d+" class="af-sec one"/.test(p) && /<b>(ابلاغ و رسیدگی|ابلاغ|پیوست|توضیحات|کد سند)<\/b>/.test(p)));
        (isSide ? side : main).push(p);
      });
      /* نوار بخش‌ها: پرش به هر بخش، بخش فعلی هنگام اسکرول روشن و بخش کامل‌شده تیک می‌خورد */
      const nav = main.map(p => { const m = /^<section data-afs="(\d+)"[\s\S]*?<div class="af-h">[\s\S]*?<b>([^<]+)<\/b>/.exec(p); return m ? [m[1], m[2]] : null; }).filter(Boolean);
      const navH = nav.length > 2 ? '<nav class="af-nav" aria-label="بخش‌های فرم">' + nav.map(([i, t], k) => '<button type="button" data-afgo="' + i + '"' + (k ? '' : ' class="on"') + '><i><span>' + toFa(k + 1) + '</span></i><b>' + t + '</b></button>').join('') + '</nav>' : '';
      if(!desk) return '<div class="af af-1c">' + navH + main.join('') + buttons + '</div>';
      return '<div class="af af-2c"><div class="af-main">' + navH + main.join('') + '</div><div class="af-side">' + side.join('') + '</div>' + buttons + '</div>';
    };
    /* سند تازه (صورت وضعیت/قرارداد): موعد خالی، رسیدگی همیشه «در حال تنظیم»؛ کپسول‌های وضعیت و
       انتخاب مسئولین بررسی فقط هنگام ویرایش (بعد از ثبت) نشان داده می‌شوند */
    const fdue = (cls, lbl, val) => isNewItem
      ? f(cls, lbl, '').replace('class="' + cls + '"', 'class="' + cls + ' date-in" placeholder="اختیاری"')
      : fd(cls, lbl, val);
    const flowSec = (nCls, nVal, rCls) => isNewItem
      /* ثبت تازه: وضعیت ابلاغ و رسیدگی هم قابل انتخاب (تأییدشده، ردشده، پرداخت‌شده… برای سندهای قدیمی یا بسته)؛ پیش‌فرض «در حال تنظیم» */
      ? sec('flow', 'ابلاغ و رسیدگی', notifySel(nCls, 'درون‌سازمانی') + afrHtml(rCls, 'در حال تنظیم').replace('<div class="field af-chips afr', '<div class="field af-chips afr afr-fold')
          /* ثبت تازه در مرحلهٔ بالاتر (سند قدیمی یا بسته) فقط با اجازهٔ «ویرایش مسیر گردش اسناد»؛ بقیه از «در حال تنظیم» شروع می‌کنند */
          /* مرحلهٔ شروع برای کنترل پرش (بدون «ویرایش مسیر گردش اسناد» فقط «بررسی داخلی» یک قدم جلوتر مجاز است) */
          .replace('<div class="field af-chips afr afr-fold"', '<div class="field af-chips afr afr-fold" data-afr0="' + RV_DRAFT + '"')
          .replace('<div class="afr-path"', '<button type="button" class="afr-more" data-afrmore="1" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg><span><b>تغییر مرحله</b><small>' + afPathHint() + '</small></span></button><div class="afr-path"')
          /* مسئولین بررسی داخلی همین‌جا؛ با انتخاب مرحلهٔ «بررسی داخلی» فعال می‌شود */
          + reviewersField([], RV_DRAFT), 'one')
      : sec('flow', 'ابلاغ و رسیدگی', notifySel(nCls, nVal) + afrHtml(rCls, String(pick(r,AD.review) || ''), {nc: !(window.rvCtrOn ? window.rvCtrOn(kind, r) : true), kind: kind, id: id, eff: (function(){ try{ return String(effectiveReview(r) || pick(r,AD.review) || ''); }catch(e){ return String(pick(r,AD.review) || ''); } })()}) + reviewersField(reviewersOf(r), String(pick(r,AD.review) || '')), 'one');

    if(kind === 'statement'){
      const CTP_HTML = '<div class="field ctp"><label>قرارداد</label><div class="ctp-sel"></div>'
        + '<div class="ctp-in"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg><input type="text" class="ctp-q" role="combobox" aria-expanded="false" autocomplete="off" placeholder="جست‌وجو با شماره، نام یا طرف قرارداد…"></div>'
        + '<div class="ctp-l" role="listbox" hidden></div><small class="af-hint">با انتخاب قرارداد، نام، طرف، شماره و شمارهٔ صورت وضعیت بعدی خودکار پر می‌شود.</small></div>';
      return wrap(
        sec('doc', 'مشخصات صورت وضعیت',
            (isNewItem ? CTP_HTML : '')
          + f('a-sName','نام قرارداد', pick(r,AD.sName), false, 'contractSubjectList')
          + f('a-sParty','طرف قرارداد', pick(r,AD.sParty), false, 'contractPartyList')
          + f('a-sCno','شماره قرارداد', pick(r,AD.sCno), false, 'contractNoList')
          + f('a-sNo','شماره صورت وضعیت', pick(r,AD.sNo)).replace('</div>', isNewItem ? '<button type="button" class="af-sug" data-afsug="1" hidden></button></div>' : '</div>')
          + (isNewItem ? '<input type="hidden" class="a-sRev" value="" data-orig="">'
              : f('a-sRev','ویرایش (Rev) — برای نسخهٔ اصلاحی همین صورت وضعیت', sRevRaw(r)).replace('class="a-sRev"', 'class="a-sRev" inputmode="numeric" placeholder="۰" data-orig="' + esc(sRevRaw(r)) + '"'))
          + dspSelChips('a-sType', 'نوع صورت وضعیت', ST_TYPES, String(pick(r,AD.sType) || ''), 'sty'))
        + sec('money', 'مبالغ', sfFormHtml(r)
          + fm('a-sAmount','مبلغ قابل پرداخت صورت وضعیت (ریال)', pick(r,AD.sAmount))
          + (isNewItem ? fm('a-sPaid','مبلغ پرداختی (ریال)', pick(r,AD.sPaid))
              /* در ویرایش، مبلغ پرداختی فقط جمع فهرست «پرداخت‌ها» است (هر پرداخت با تاریخ)؛ عدد بی‌تاریخ جدا وارد نمی‌شود */
              : fm('a-sPaid','مبلغ پرداختی (ریال)', pick(r,AD.sPaid)).replace('class="a-sPaid money-in"', 'class="a-sPaid money-in" readonly data-pysum="1" tabindex="-1"')
                  .replace(/<small class="af-tm">[^<]*<\/small>/, '<small class="af-tm">جمع پرداخت‌های فهرست پایین؛ برای تغییر، پرداخت را با تاریخ در «پرداخت‌ها» ثبت یا اصلاح کنید.</small>')), 'two')
        /* پرداخت‌ها — هر پرداخت (تاریخ و مبلغ) ویرایش یا حذف می‌شود؛ جمع، تاریخ آخرین پرداخت و وضعیت پرداخت از همین فهرست */
        + (r && Object.keys(r).length ? sec('money', 'پرداخت‌ها', pyeHtml(r), 'one') : '')
        + sec('cal', 'زمان‌بندی و مسئول',
            fd('a-sDate','تاریخ ابلاغ', pick(r,AD.sDate))
          + (dueFormOk() ? fdue('a-due','موعد اتمام', pick(r,AD.due)) : '')
          + fo('a-owner','مسئول', pick(r,AD_OWNER.statement)), 'three')
        + flowSec('a-sNotify', pick(r,AD.sNotify), 'a-sReview')
        + sec('cal', 'طبقه و محل', docLocSecHtml('statement', r), 'one')
        + sec('doc', 'کد سند', dcLiveHtml('statement'), 'one')
        + sec('clip', 'پیوست', flink(pick(r,AD.link)), 'one')
        + sec('note', 'توضیحات', f('a-sNote','توضیحات', pick(r,AD.sNote), true), 'one'));
    }
    if(kind === 'contract'){
      return wrap(
        sec('doc', 'مشخصات قرارداد',
            chips('<div class="field"><label>نوع سند</label><select class="a-cType" data-orig="' + esc(pick(r,AD.cType) || '') + '">'
              + '<option value=""' + (ctIsInvoice(r) ? '' : ' selected') + '>قرارداد</option>'
              + '<option value="فاکتور"' + (ctIsInvoice(r) ? ' selected' : '') + '>فاکتور</option></select></div>')
          + f('a-cTitle','عنوان قرارداد', pick(r,AD.cTitle), false, 'contractSubjectList')
          + f('a-cNo','شماره قرارداد', pick(r,AD.cNo), false, 'contractNoList').replace('</div>', (isNewItem ? '<button type="button" class="af-sug" data-afcsug="1" hidden></button>' : '') + '<small class="af-dup" hidden></small></div>')
          + f('a-cParty','طرف قرارداد', pick(r,AD.cParty), false, 'contractPartyList')
          /* الحاقیه فقط از فرم مخصوص الحاقیه (ctAmdOpen) ساخته می‌شود؛ این‌جا ردیف الحاقیه فقط نشانش را دارد
             و برای قرارداد تازه، میان‌بر «ثبت الحاقیه برای قرارداد موجود» همان فرم مخصوص را باز می‌کند */
          + (function(){
              const isA = !!pick(r,AD.cAdd);
              if(isA){ let mid = ''; try{ const mm = (window.ctMainOf ? window.ctMainOf(r) : null); mid = mm ? String(pick(mm, AD.id) || '') : ''; }catch(e){}
                return '<div class="field ca3 on"><input type="hidden" class="a-cAdd" data-orig="' + esc(pick(r,AD.cAdd) || '') + '" value="' + esc(pick(r,AD.cAdd) || '') + '">'
                  + '<span class="ca3-b"><b>الحاقیهٔ ' + esc(toFa(pick(r,AD.cAdd))) + '</b><small>از قرارداد ' + esc(toFa(pick(r,AD.cNo) || '')) + '</small></span>'
                  + (id && id !== 'new' ? '<button type="button" class="ca3-l ca3-ch" data-amded="' + esc(id) + '">تغییرات این الحاقیه (زمان، مبلغ، جدول بها، پیش‌پرداخت، جریمه)</button>' : '')
                  + (mid ? '<button type="button" class="ca3-l" data-amdtbl="' + esc(mid) + '">جدول بهای مؤثر</button>' : '') + '</div>'; }
              if(!isNewItem) return '';
              return '<div class="field ca3"><button type="button" class="ca3-go" data-ca3pick="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M12 11v6M9 14h6"/></svg>'
                + '<span><b>الحاقیه می‌خواهید؟</b><small>ثبت الحاقیه برای یک قرارداد موجود (زمان، مبلغ، جدول بها)</small></span></button>'
                + '<div class="ca3-pk" hidden><input type="search" class="ca3-q" placeholder="شماره، عنوان یا طرف قرارداد اصلی…" autocomplete="off"><div class="ca3-res"></div></div></div>';
            })())
        + sec('money', 'مبالغ',
            fm('a-cAmount', pick(r,AD.cAdd) ? 'مبلغ تغییر در این الحاقیه (ریال) <small style="color:var(--muted);font-weight:500">' + ((window.amdSignOf && window.amdSignOf(r) < 0) ? 'کاهش' : 'افزایش') + '</small>' : 'مبلغ قرارداد (ریال)', pick(r,AD.cAmount))
          + sfRetFieldHtml(r)
          + fm('a-cPaid','مبلغ پرداختی (ریال)', pick(r,AD.cPaid)), 'two')
        /* جریمهٔ تأخیر و جدول بها — همان مؤلفهٔ «مرکز پرونده‌ها ← قراردادها» */
        + (pick(r,AD.cAdd) ? '' : sec('money', 'جریمهٔ تأخیر و جدول بها', (window.cendBlockHtml ? window.cendBlockHtml(r, 'data-cend') : '')
            + (window.cbhHtml ? window.cbhHtml(pick(r,AD.id) ? r : {__new: 1}) : ''), 'af-pen'))
        + sec('cal', 'زمان‌بندی و مسئول',
            fd('a-cStart', pick(r,AD.cAdd) ? 'تاریخ الحاقیه' : 'تاریخ شروع قرارداد', pick(r,AD.cAdd) ? (function(){ try{ const k = cctNoK(r), grp = cctRows().filter(x => cctNoK(x) === k), main = grp.find(x => !cctAddV(x)); return main ? (amdDetail(r, grp, main).date || pick(r,AD.cStart)) : pick(r,AD.cStart); }catch(e){ return pick(r,AD.cStart); } })() : pick(r,AD.cStart))
          + f('a-cEnd', pick(r,AD.cAdd) ? 'تاریخ اتمام جدید (اگر تمدید دارد)' : 'تاریخ اتمام قرارداد', faDate(cEndRaw(r)) || '').replace('class="a-cEnd"', 'class="a-cEnd date-in" placeholder="بدون تاریخ" data-orig="' + esc(faDate(cEndRaw(r)) || '') + '"')
          + fd('a-cDate','تاریخ ابلاغ', pick(r,AD.cDate))
          + (dueFormOk() ? fdue('a-due','موعد پیگیری', pick(r,AD.due)) : '')
          + fo('a-owner','مسئول', pick(r,AD_OWNER.contract)))
        + flowSec('a-cNotify', pick(r,AD.cNotify), 'a-cReview')
        + sec('cal', 'طبقه و محل', docLocSecHtml('contract', r), 'one')
        + sec('doc', 'کد سند', dcLiveHtml('contract'), 'one')
        + sec('clip', 'پیوست', flink(pick(r,AD.link)), 'one')
        + sec('note', 'شرح موضوع', f('a-cSubject','شرح کامل موضوع <small>اختیاری — جزئیات کار، محدوده و اقلام</small>', pick(r,AD.cSubject), true), 'one'));
    }
    if(kind === 'minute'){
      const isNew = id === 'new';
      return wrap(
        sec('doc', 'مشخصات صورتجلسه',
            f('a-mSubject','موضوع صورتجلسه', pick(r,AD.mSubject), false, 'contractSubjectList')
          + fd('a-mMeet','تاریخ صورتجلسه', pick(r,AD.mMeet))
          + chips(catSel('a-mCat', pick(r,AD.mCat)).replace(/اداری — در لیست فعالیت اداری/, 'اداری').replace(/اجرایی — در لیست فعالیت اجرایی/, 'اجرایی').replace('<label>نوع بند</label>', '<label>نوع بندها <small>بندها در فهرست فعالیت اداری یا اجرایی می‌نشینند</small></label>'))
          , 'three')
        + sec('list', 'حاضران جلسه', '<div class="field mn-att"><label>نام حاضران <small>هر نفر را بنویسید یا از فهرست انتخاب کنید و Enter بزنید؛ حاضران این صورتجلسه را در کارتابل و کارت خود می‌بینند</small></label>'
          + mnAttPickerHtml(mnAttOf(r)) + '</div>', 'one')
        + (isNew ? '' : sec('cal', 'مسئولین و موعد این بند',
            (function(){ try{ mnWhoListEnsure(); }catch(e){} return ''; })()
          + f('a-mOwner','مسئول انجام (نفرات پروژه یا پیمانکار)', pick(r,AD.mOwner), false, 'mnWhoList')
          + f('a-mFollow','مسئول پیگیری', pick(r,AD.mFollow), false, 'mnWhoList')
          + fd('a-mDate','موعد اقدام', pick(r,AD.mDate)), 'three'))
        + (isNew
            ? '<section class="af-sec one mnb-sec"><div class="af-h"><span class="af-hi">' + AF_I.list + '</span><b>بندهای صورتجلسه</b>'
              + '<small>هر بند: مسئول انجام، مسئول پیگیری و موعد. برای مسئول پیگیری اعلان می‌رود و بندهای موعددار نمودار گردش دارند.</small></div>'
              + '<div class="a-bands">' + bandBlock() + '</div>'
              + '<button type="button" class="add a-addband">+ افزودن بند</button></section>'
            : sec('list', 'شرح بند', f('a-mText','شرح بند', pick(r,AD.mText), true), 'one'))
        + sec('doc', 'کد سند', dcLiveHtml('minute'), 'one')
        + sec('clip', 'پیوست', flink(pick(r,AD.link)), 'one'));
    }
    if(kind === 'design'){
      const sel = (cls, lbl, opts, cur) => '<div class="field"><label>' + lbl + '</label>'
        + '<select class="' + cls + '">'
        + [''].concat(opts).map(v => '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>'
            + (v || 'انتخاب کنید') + '</option>').join('')
        + '</select></div>';
      const flrCur = String(pick(r,AD.dFloor) || '');
      return wrap(
        sec('doc', 'مشخصات سند',
            f('a-dTitle','عنوان سند', pick(r,AD.dTitle))
          + dspTypeHtml(String(pick(r,AD.dType) || ''))
          + (function(){
              let extra = []; try{ extra = Array.from(new Set(DESIGN_DISC.filter(x => !tkCatHidden.has(x)).concat(tkCatList).map(dsDiscNorm))); }catch(e){ extra = DESIGN_DISC.slice(); } extra = dcOptsUnion(extra, 'dsc');
              const cur = dsDiscs(pick(r,AD.dDisc) || (isNewItem ? (function(){ const v = dsDiscSel(); return v === 'بدون رشته' ? '' : v; })() : ''));
              return dspDiscHtml(cur, extra);
            })(), 'one')
        + sec('cal', 'طبقه و محل اجرا',
            (function(){
              /* محل مثل گزارش روزانه: طبقه (یک یا چند) ← محل ← محل جزء؛ مقدار در همان ستون‌های طبقه و محل ذخیره می‌شود */
              const fsk = flrCur ? (flrCur === 'ALL' ? ['ALL'] : flrCur.split(/[,،]/).map(x => x.trim()).filter(Boolean)) : [];
              const zr = String(pick(r,AD.dZone) || ''), zi = zr.indexOf(' › '), l1 = zi > 0 ? zr.slice(0, zi) : zr, sub = zi > 0 ? zr.slice(zi + 3) : '';
              let comp = ''; try{ comp = fsk.length ? slCompose(fsk, l1) : l1; }catch(e){ comp = l1; }
              const uid = 'ds' + Math.random().toString(36).slice(2, 8);
              return '<div class="field ds-sl" style="grid-column:1 / -1">' + slHtml('a-dSlZ', 'a-dSub', comp, sub, uid + 'z', uid + 'p') + '</div>'
                + '<input type="hidden" class="a-dFloor" value="' + esc(flrCur) + '"><input type="hidden" class="a-dZone" value="' + esc(zr) + '">';
            })(), 'one')
        + sec('doc', 'کد سند', dcDesignFieldHtml(r), 'one')
        + sec('flow', 'مبدأ و طراح',
            chips(sel('a-dOrigin','سند از طرف', DOC_ORIGINS, pick(r,AD.dOrigin)))
          + f('a-dParty', pick(r,AD.dOrigin) === 'پیمانکار' ? 'پیمانکارِ ارسال‌کننده' : 'طراح (نفرات پروژه، مشاور، پیمانکار یا شرکت طراح)', pick(r,AD.dParty), false, (function(){ try{ designerListEnsure(pick(r,AD.dOrigin)); }catch(e){} return 'designerList'; })())
          + fo('a-owner','مسئول پیگیری در پروژه', pick(r,AD_OWNER.design)), 'two')
        + sec('cal', isNewItem ? 'ویرایش و زمان‌بندی' : 'ویرایش جاری (تغییر شماره = ویرایش تازه در تاریخچه)',
            f('a-dRev','شمارهٔ ویرایش (Rev)', pick(r,AD.dRev) || (isNewItem ? '0' : ''))
          + fd('a-dDate','تاریخ دریافت این ویرایش', exact(r,'تاریخ ارسال'))
          + (dueFormOk() ? fd('a-due','موعد پاسخ', pick(r,AD.due)) : ''), 'three')
        + sec('flow', 'وضعیت',
            chips(sel('a-dStatus','وضعیت سند', DESIGN_STATES, exact(r,'وضعیت مدرک')))
          /* همین حالا نزد کیست (طرف و نام)؛ در گردش سند «نزد …» و روزشمار از همین ثبت می‌شود */
          /* «الان نزد کدام طرف» دیگر پرسیده نمی‌شود: از وضعیت سند (و نام نگه‌دارنده، اگر نوشته شود) خودش معلوم می‌شود */
          + (isNewItem ? f('a-dAt','نزد چه کسی؟ <small>اختیاری — طرف از وضعیت سند خودش تعیین می‌شود</small>', '', false, (function(){ try{ designerListEnsure(''); }catch(e){} return 'designerList'; })()) : '')
          + chips(notifySel('a-dNotify', exact(r,'وضعیت ابلاغ'))).replace('field af-autonf', 'field af-autonf af-hidf'), 'one')
        + sec('clip', 'پیوست', flink(pick(r,AD.link)), 'one')
        + sec('note', 'توضیحات', f('a-dNote','توضیحات', exact(r,'توضیحات'), true), 'one'));
    }
    return wrap(
      sec('doc', 'مشخصات نامه', (h => {
          /* موضوع نامه بالاتر (بعد از نوع و دامنه)، رونوشت آخر */
          const i = h.indexOf('<div class="field ltr-ccf"'), j = i < 0 ? -1 : h.indexOf('</small></div>', h.indexOf('ltr-cch', i));
          return i < 0 || j < 0 ? h : h.slice(0, i) + h.slice(j + 14) + h.slice(i, j + 14);
        })(
          (function(){ const cur = (id === 'new' && typeof admLtrDir !== 'undefined') ? admLtrDir : ltrDirOf(r), had = String(exact(r,'جهت نامه') || '').trim() ? '1' : '0';
            return '<div class="field ltr-dirf" style="margin-bottom:8px;"><label>نوع نامه</label><div class="ltr-dsg" role="radiogroup">'
              + ['ارسالی','دریافتی'].map(v => '<button type="button" role="radio" class="' + (cur === v ? 'on' : '') + '" data-ltrdir="' + v + '">' + v + '</button>').join('')
              + '</div><select class="a-lDir" data-had="' + had + '" hidden>' + ['ارسالی','دریافتی'].map(v => '<option' + (cur === v ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></div>'; })()
        + (function(){ const m = id === 'new' ? {} : ltrMeta(r), sc = id !== 'new' && ltrIsIn(r) ? 'in' : 'ex';
            return '<div class="field ltr-scf" style="margin-bottom:8px;"><label>دامنه</label><div class="ltr-dsg" role="radiogroup">' + [['ex','برون‌سازمانی'],['in','درون‌سازمانی']].map(([v, t]) => '<button type="button" role="radio" class="' + (sc === v ? 'on' : '') + '" data-ltrsc="' + v + '">' + t + '</button>').join('') + '</div>'
              + '<input type="hidden" class="a-lSc" value="' + sc + '"><small class="ltr-sch">درون‌سازمانی فقط برای تیم شما، مسئول و رونوشت‌ها دیده می‌شود</small></div>'
              + '<div class="field ltr-ccf" style="margin-bottom:8px;"><label>رونوشت (CC) <small>شخص، تیم یا شرکت</small></label><div class="ctg-box"><input type="hidden" class="a-lCc" data-ctk="cc" value="' + esc((m.cc || []).join('، ')) + '"><div class="ctg" data-ctgfor="cc">'
              + (m.cc || []).map(n => '<span class="ctg-t on">' + esc(n) + '<i data-ctgdel="1">✕</i></span>').join('')
              + '<input type="text" class="ctg-in" data-ctgnew="s" data-list="engineerList" autocomplete="off" placeholder="+ نام شخص"></div></div>'
              + '<div class="ltr-cct"><span>رونوشت به</span>' + LTR_TEAMS.map(t => '<button type="button" data-ltrcct="' + esc('تیم: ' + t[1]) + '">' + esc(t[1]) + '</button>').join('')
              + '<select data-ltrccp="1"><option value="">+ شرکت…</option>' + (function(){ const S = new Set(); try{ (adminAll || []).forEach(x => { const pt = admParty(x.kind, x.row); if(pt) String(pt).split(/[،,]/).forEach(v => { v = v.trim(); if(v) S.add(v); }); }); }catch(e){}
                  return Array.from(S).sort((a2, b2) => a2.localeCompare(b2, 'fa')).slice(0, 80).map(v => '<option>' + esc(v) + '</option>').join(''); })() + '</select></div>'
              + '<small class="ltr-cch">همهٔ اعضای تیم یا شرکت انتخاب‌شده نامه را در «رونوشت به من» می‌بینند و اعلان می‌گیرند.</small></div>'; })()
        + f('a-lSubject','موضوع نامه', pick(r,AD.lSubject), false, 'contractSubjectList')
        + (function(){
            /* شمارهٔ نامهٔ ارسالی به شکل «آ-۰۷-۶۰»: برای نامهٔ تازه، شمارهٔ بعدی پیشنهاد می‌شود */
            /* شمارهٔ پیشنهادی هنگام ورود به خانه پر می‌شود (آن موقع فهرست نامه‌ها خوانده شده) */
            const sug = '';
            const v = pick(r,AD.lNo) || '';
            const canTpl = can('ltr.tpl') || can('db.edit');
            return f('a-lNo','شماره نامه', v).replace('class="a-lNo"', 'class="a-lNo" placeholder="' + esc('مثلاً ' + ltrFormat(ltrTpl, 60)) + '" data-sug="' + esc(sug) + '"')
              .replace('<label>شماره نامه</label>', '<label class="ltr-nol">شماره نامه' + (canTpl ? '<button type="button" class="ltr-tplb" data-ltrtpl="1" title="کدینگ شمارهٔ نامه">کدینگ ⚙</button>' : '') + '</label>');
          })()
        /* طرف مقابل: فهرست گروه‌بندی‌شدهٔ پیمانکاران، کارفرما، مشاوران و ... */
        + f('a-lParty','طرف مقابل', pick(r,AD.lParty), false, 'letterPartyList')), 'three')
      + sec('cal', 'زمان‌بندی و مسئول',
          fd('a-lDate','تاریخ ابلاغ', pick(r,AD.lDate))
        + (dueFormOk() ? fd('a-due','موعد اتمام', pick(r,AD.due)) : '')
        + fo('a-owner','مسئول', pick(r,AD_OWNER.letter)), 'three')
      + sec('flow', 'ابلاغ', chips(notifySel('a-lNotify', pick(r,AD.lNotify))), 'one af-hid')
      + sec('doc', 'کد سند', dcLiveHtml('letter'), 'one')
      + sec('clip', 'پیوست', flink(pick(r,AD.link)), 'one'));
  }

