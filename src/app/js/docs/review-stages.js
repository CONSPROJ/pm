  /* ====== گردش بررسی: مهر زدن تاریخ و مدت هر مرحله ======
     تاریخ‌ها مرجع‌اند و مدت‌ها آینهٔ آن‌ها. هر بار که وضعیت عوض شود
     همهٔ مدت‌ها از نو از روی تاریخ‌ها حساب می‌شوند، پس هیچ‌وقت با هم
     ناسازگار نمی‌مانند — حتی اگر کسی تاریخی را دستی اصلاح کرده باشد. */
  const RV_DATE_FIELD = {
    'بررسی داخلی'   : 'rvISent',
    'تأیید داخلی'   : 'rvIOk',
    'بررسی پیمانکار': 'rvPSent',
    'تأیید پیمانکار': 'rvPOk',
    'بررسی کارفرما' : 'rvCSent',
    'تایید شده'     : 'rvCOk',
    'پرداخت شده'    : 'تاریخ پرداخت'
  };

  // فاصلهٔ دو تاریخ شمسی بر حسب روز
  function faDiff(from, to){
    const a = faToDate(from), b = faToDate(to);
    if(!a || !b) return null;
    return Math.round((b - a) / 86400000);
  }

  // لاگ مرحله‌ها ممکن است رشتهٔ JSON یا آرایه باشد
  function stageLogOf(r){
    /* مقدار خام خوانده می‌شود، نه با pick: pick همه‌چیز را به متن تبدیل
       می‌کند و آرایه‌ای که از پایگاه‌داده (jsonb) می‌آید به
       «[object Object]» تبدیل و تاریخچه گم می‌شد — همان دلیلِ صفر شدن
       نمودار بعد از تعویض افراد. */
    if(!r || typeof r !== 'object') return [];
    let v = null;
    for(const k of (AD.rvLog || [])){
      if(r[k] != null && r[k] !== ''){ v = r[k]; break; }
    }
    if(v == null){
      const alt = ['stage_log','rvStageLog','تاریخچهٔ مراحل'];
      for(const k of alt){ if(r[k] != null && r[k] !== ''){ v = r[k]; break; } }
    }
    if(typeof v === 'string'){ try{ v = JSON.parse(v || '[]'); }catch(e){ v = []; } }
    return Array.isArray(v) ? v : [];
  }

  /* ====== دورهای بررسی داخلی ======
     هر بار که مسئولین بررسی عوض می‌شوند (نه صرفاً کسی اضافه شود، بلکه
     کار از دست گروه قبلی به گروه تازه برود)، دورِ قبلی با افراد،
     تأییدها و بازهٔ تاریخش در تاریخچهٔ مراحل (stage_log) بسته و
     نگه داشته می‌شود و دور تازه از امروز شروع می‌شود. دورِ جاری همچنان
     در ستون‌های rvWho/rvDone/rvISent است. */
  function reviewRoundsOf(r){
    const closed = stageLogOf(r).filter(e => e && e.type === 'rv-round')
      .map(e => ({n: e.n, who: e.who || [], done: e.done || [], from: e.from || '', to: e.to || '',
                  days: (e.days != null ? e.days : faDiff(e.from, e.to)), open: false, step: e.step || ''}));
    const cur = (typeof reviewersOf === 'function') ? reviewersOf(r) : [];
    const out = closed.slice();
    if(cur.length){
      const doneSet = (typeof reviewersDoneOf === 'function') ? reviewersDoneOf(r) : new Set();
      let from = pick(r,AD.rvIS) || pick(r,['rvISent']) || '', step = '';
      const lg = stageLogOf(r);
      for(let q = lg.length - 1; q >= 0; q--){
        if(lg[q] && lg[q].type === 'rv-start' && lg[q].date){ from = lg[q].date; step = (+lg[q].lvl ? lg[q].step || '' : ''); break; }
      }
      const to   = pick(r,['rvIOk']) || '';
      out.push({n: closed.length + 1, who: cur,
        done: cur.filter(n => doneSet.has(nameKey(n))),
        from: from, to: to, days: faDiff(from, to || todayShamsi()), open: !to, step: step});
    }
    return out;
  }
  /* «رد» واقعی است یا بعدش دور تازهٔ بررسی شروع شده؟
     اگر بعد از آخرین رد، شروعِ دوری تازه یا ورود دوباره به بررسی داخلی
     ثبت شده، مورد در بررسی داخلی است، نه رد شده. */
  function effectiveReview(r){
    const st = String(pick(r,AD.review) || '');
    // صورت وضعیت یا قراردادِ پرداخت‌شده، در مرحلهٔ «پرداخت شده» است
    if(r && typeof r === 'object' && st !== RV_PAID){
      const isSt0 = Object.prototype.hasOwnProperty.call(r, 'نوع ابلاغ');
      if(exact(r, 'وضعیت پرداخت') === RV_PAID || (isSt0 && !exact(r, 'وضعیت پرداخت') && isPaid(r)))
        return RV_PAID;
    }
    /* ردیف قدیمیِ صورت وضعیت یا قرارداد که «در حال تنظیم» را در ستون
       ابلاغ دارد و رسیدگی ندارد، همان مرحلهٔ تنظیم حساب می‌شود */
    if(!st && r && typeof r === 'object'){
      const isSt = Object.prototype.hasOwnProperty.call(r, 'نوع ابلاغ');
      const isCt = Object.prototype.hasOwnProperty.call(r, 'عنوان قرارداد');
      if((isSt && exact(r, 'نوع ابلاغ') === RV_DRAFT) || (isCt && exact(r, 'وضعیت ابلاغ') === RV_DRAFT))
        return RV_DRAFT;
    }
    if(!/^رد/.test(st)) return st;
    const lg = stageLogOf(r);
    let rejAt = -1, restartAt = -1, rejDate = '';
    lg.forEach((e, i) => {
      if(!e) return;
      if(e.to && /^رد/.test(e.to)){ rejAt = i; rejDate = e.date || rejDate; }
      if(e.type === 'rv-start' || e.type === 'rv-round' || e.to === 'بررسی داخلی') restartAt = i;
    });
    // ۱) بعد از آخرین رد، دور تازه یا ورود دوباره به بررسی ثبت شده
    if(restartAt > rejAt && restartAt !== -1) return 'بررسی داخلی';
    // ۲) تاریخ ورود به بررسی داخلی بعد از تاریخ رد است
    const iS = pick(r,['rvISent']);
    if(rejDate && iS){
      const a = faToDate(iS), b = faToDate(rejDate);
      if(a && b && a.getTime() > b.getTime()) return 'بررسی داخلی';
    }
    // ۳) رد در تاریخچه ثبت نشده، ولی بررسی‌کنندگانِ باز و تأییدهای تازه دارد:
    //    یعنی بعد از رد، کار دوباره دستِ گروه بررسی رفته است.
    if(rejAt === -1){
      const revs = (typeof reviewersOf === 'function') ? reviewersOf(r) : [];
      const done = (typeof reviewersDoneOf === 'function') ? reviewersDoneOf(r) : new Set();
      if(revs.length && done.size > 0 && done.size < revs.length) return 'بررسی داخلی';
    }
    return st;
  }


  /* مقادیر اضافه‌ای که همراه تغییر وضعیت رسیدگی ذخیره می‌شوند.
     فقط برای صورت وضعیت و قرارداد؛ نامه و صورتجلسه این گردش را ندارند. */
  /* when: تاریخ دلخواه. خالی یعنی امروز. برای اصلاح موارد قدیمی لازم
     است، وگرنه هر تغییر وضعیتی به امروز مهر می‌خورد. */
  /* ====== اثرهای جانبی تغییر مرحلهٔ رسیدگی ======
     تغییر یک مرحله، چند چیز دیگر را هم بی‌معنا می‌کند:
       رفتن به «بررسی کارفرما» یا «تایید شده» → دیگر درون‌سازمانی نیست
         و بررسی داخلی هم تمام شده است.
       برگشت به «بررسی داخلی» → تأییدهای داخلی از نو.
     این مقدارها همراه خودِ مرحله ذخیره می‌شوند. */
  const RV_OUTSIDE = ['بررسی کارفرما','رد کارفرما','تایید شده','پرداخت شده'];
  const NOTIFY_BY_REVIEW = {
    'در حال تنظیم':'درون‌سازمانی',
    'بررسی داخلی':'درون‌سازمانی', 'تأیید داخلی':'درون‌سازمانی', 'رد داخلی':'درون‌سازمانی',
    'بررسی پیمانکار':'برون‌سازمانی', 'تأیید پیمانکار':'برون‌سازمانی', 'رد پیمانکار':'برون‌سازمانی',
    'بررسی کارفرما':'برون‌سازمانی', 'رد کارفرما':'برون‌سازمانی', 'تایید شده':'برون‌سازمانی',
    'پرداخت شده':'برون‌سازمانی'
  };
  function stageSideValues(kind, row, v){
    const out = {};
    if(!row || (kind !== 'statement' && kind !== 'contract')) return out;
    const notifyField = (kind === 'statement') ? 'نوع ابلاغ' : 'وضعیت ابلاغ';
    const cur = String(pick(row, kind === 'statement' ? AD.sNotify : AD.cNotify) || '');
    const rev = (typeof reviewersOf === 'function') ? reviewersOf(row) : [];
    /* نوع ابلاغ کاملاً از مرحلهٔ رسیدگی می‌آید: مرحله‌های داخلی
       درون‌سازمانی، و پیمانکار و کارفرما و تأیید نهایی برون‌سازمانی. */
    const want = NOTIFY_BY_REVIEW[v];
    if(want && cur !== want) out[notifyField] = want;
    // پرداخت: رفتن به «پرداخت شده» ثبتش می‌کند و برگشت از آن، پاکش
    const payNow = String(exact(row, 'وضعیت پرداخت') || '');
    if(v === RV_PAID){
      if(payNow !== RV_PAID) out['وضعیت پرداخت'] = RV_PAID;
      if(kind === 'statement' && !String(pick(row,AD.sPayDate) || '').trim()) out['تاریخ پرداخت'] = todayShamsi();
      if(kind === 'statement' && !moneyNum(pick(row,AD.sPaid)) && moneyNum(pick(row,AD.sAmount)))
        out['مبلغ پرداختی'] = String(moneyNum(pick(row,AD.sAmount)));
    }else if(v && payNow === RV_PAID){
      out['وضعیت پرداخت'] = 'پرداخت نشده';
      out['تاریخ پرداخت'] = '';
    }
    if(RV_OUTSIDE.indexOf(v) !== -1){
      if(rev.length) out['rvDone'] = rev.join('|');       // بررسی داخلی تمام شد
    }else if(v === 'تأیید داخلی'){
      if(rev.length) out['rvDone'] = rev.join('|');
    }else if(v === 'بررسی داخلی'){
      out['rvDone'] = '';                                  // تأییدها از نو
    }else if(v === 'رد داخلی'){
      out['rvDone'] = '';
    }
    return out;
  }

  function reviewStamp(kind, r, newVal, when){
    if(kind !== 'statement' && kind !== 'contract') return {};
    const today = normDate(when) || todayShamsi();
    const out = {};

    /* عقب‌گرد: اگر مورد به مرحله‌ای برگردد که قبلاً از آن گذشته، تاریخ
       تأییدهای بعدی پاک می‌شوند تا دور دوم دوباره مهر بخورد. وگرنه
       «تأیید داخلی» تاریخ دور اول را نگه می‌داشت و مدتی که صرف دور
       دوم شده در هیچ عددی دیده نمی‌شد. تاریخ ورودِ اولیه دست نمی‌خورد
       و تاریخچهٔ کامل هم در stage_log می‌ماند. */
    const RV_ORDER = [RV_DRAFT, 'بررسی داخلی','تأیید داخلی','بررسی پیمانکار',
                      'تأیید پیمانکار','بررسی کارفرما','تایید شده', RV_PAID];
    const RV_BACK_TO = {'رد داخلی':'بررسی داخلی','رد پیمانکار':'بررسی پیمانکار',
                        'رد کارفرما':'بررسی کارفرما'};
    const anchor = RV_BACK_TO[newVal] || newVal;
    const at = RV_ORDER.indexOf(anchor);
    if(at !== -1){
      RV_ORDER.slice(at + 1).forEach(stage => {
        const fld = RV_DATE_FIELD[stage];
        if(fld && pick(r,[fld])) out[fld] = '';
      });
    }

    /* پرش به جلو (مثلاً از بررسی داخلی مستقیم به بررسی کارفرما): مرحله‌ای که شروع شده و بسته نشده،
       همان روزِ پرش بسته می‌شود تا نمودار و مدت‌ها نیمه‌کاره نمانند. مرحله‌ای که اصلاً شروع نشده، خالی می‌ماند (رد شده از رویش) */
    if(at !== -1){
      [['rvISent', 'rvIOk', 2], ['rvPSent', 'rvPOk', 4], ['rvCSent', 'rvCOk', 6]].forEach(([sf, of, oi]) => {
        if(at > oi && out[of] === undefined && pick(r,[sf]) && !pick(r,[of])) out[of] = today;
      });
    }

    const f = RV_DATE_FIELD[newVal];
    /* اگر تاریخ را خودتان از کادر منو انتخاب کرده‌اید، همان نوشته
       می‌شود — حتی اگر آن مرحله از قبل تاریخ داشته باشد. تا حالا
       شرط «فقط بار اول» جلوی این را می‌گرفت: بررسی داخلی کار می‌کرد
       چون معمولاً تاریخش خالی بود، ولی بررسی کارفرما و پیمانکار که
       با اولین تغییر وضعیت خودکار تاریخ می‌گیرند، دیگر تاریخ دستی
       را نمی‌پذیرفتند.
       بدون انتخاب دستی، رفتار قبلی سر جایش است: تاریخ ورود فقط بار
       اول ثبت می‌شود تا دور دوم، شروع اصلی را پاک نکند. */
    const forced = !!normDate(when);
    if(f && (forced || !pick(r,[f]))) out[f] = today;

    const g = k => (out[k] !== undefined ? out[k] : (pick(r,[k]) || ''));
    const iS = g('rvISent'), iO = g('rvIOk');
    const pS = g('rvPSent'),    pO = g('rvPOk');
    const cS = g('rvCSent'),     cO = g('rvCOk');

    const span = (key, a, b) => {
      const d = faDiff(a, b);
      // اگر تاریخ پایان پاک شده، عدد قبلی هم باید پاک شود
      out[key] = (d != null && d >= 0) ? d : '';
    };
    span('rvIDays',   iS, iO);
    /* تاریخ شروع بررسی داخلی با تعویض افراد عوض نمی‌شود، پس همین
       بازه (از ورود تا تأیید) خودش همهٔ دورها را در بر دارد و جمع دوباره
       لازم نیست. */
    span('rvPDays', pS, pO);
    span('rvCDays',  cS, cO);
    span('rvTotalDays', iS || pS || cS, cO || pO || iO);

    const prev = String(pick(r,AD.review) || '');
    if(prev !== newVal){
      out['rvStageLog'] = stageLogOf(r).concat([{
        from: prev, to: newVal, date: today, by: activeUserName()
      }]).slice(-80);   // هشتاد جابه‌جایی (سوابق رد و اصلاح نباید از دست برود)
    }
    return out;
  }

  // مدت رسیدگی: فاصلهٔ آخرین تغییر وضعیت ابلاغ تا تغییر بعدی (یا تا امروز)
  /* کل مسیر رسیدگی: از اولین ارسال تا تأیید نهایی یا پرداخت؛ و اگر
     هنوز هیچ‌کدام نشده، تا امروز.
     منطق قبلی فاصلهٔ دو ارسال آخر را می‌گرفت و چون تاریخچهٔ ارسال
     معمولاً یک ردیف دارد، آن دو تاریخ یکی می‌شدند و همه‌جا صفر
     درمی‌آمد. */
  function reviewSpan(kind, r){
    const ex = k => (typeof exact === 'function') ? exact(r, k) : '';
    /* شروع، تاریخ ورود به بررسی داخلی است — یعنی لحظه‌ای که رسیدگی
       واقعاً آغاز می‌شود. اگر ثبت نشده باشد، از تاریخچهٔ جابه‌جایی‌ها
       خوانده می‌شود و در نهایت به تاریخ ارسال برمی‌گردد. */
    const start = ex('rvISent')
      || ((typeof rvStartOf === 'function') ? rvStartOf(r, 'rvIS') : '')
      || ex('تاریخ ارسال') || ex('تاریخ') || admSentDate(kind, r);
    if(!start) return null;
    const done = ex('تاریخ پرداخت') || ex('rvCOk') || ex('rvPOk') || ex('rvIOk');
    if(done){
      const d = faDiff(start, done);
      if(d != null) return {days: Math.max(0, d), closed:true};
    }
    const dl = daysSince(start);
    return dl == null ? null : {days: dl, closed:false};
  }
  const NOTIFY_STATES = ['درون‌سازمانی', 'برون‌سازمانی', 'در حال تنظیم', 'Hold'];
  /* «Hold» در پایگاه‌داده همان می‌ماند تا ردیف‌های موجود نشکنند؛ فقط
     برچسبی که کاربر می‌بیند «بن‌بست» است. تغییر خودِ مقدار، مهاجرت
     داده لازم داشت و ارزشش را نداشت. */
  const NOTIFY_LABEL = {'Hold':'بن‌بست'};
  function notifyLabel(v){ return NOTIFY_LABEL[v] || (v || ''); }

  // بدون اموجی: در فهرست کشویی، متن خالی خواناتر است
  function notifyText(v){ return v ? notifyLabel(v) : ''; }
  const NOTIFY_CLS = {
    'درون‌سازمانی':'st-info', 'برون‌سازمانی':'st-ok',
    'در حال تنظیم':'st-warn', 'Hold':'st-bad'
  };
  function notifyCls(v){ return NOTIFY_CLS[v] || ''; }
  const reportType = () => 'daily';
  const collectAdmin = () => ({statements:[], contracts:[], minutes:[], letters:[]});

  /* شمارندهٔ کنار عنوان هر بخش: بدون باز کردن بخش هم معلوم است
     چه چیزی پر شده. «پر» یعنی فیلد کلیدی آن ردیف نوشته شده باشد. */
  function updateFormCounts(){
    const set = (id, txt) => { const el = document.getElementById(id); if(el) el.textContent = txt || ''; };
    let crew = 0, o = 0, sh = 0;
    document.querySelectorAll('#crewRows .crew').forEach(c => {
      const nm = c.querySelector('.c-name');
      if(nm && nm.value.trim()) crew++;
      o  += num((c.querySelector('.c-ostad')   || {}).value || 0);
      sh += num((c.querySelector('.c-shagerd') || {}).value || 0);
    });
    set('nCrew', crew ? (toFa(crew) + ' پیمانکار' + ((o + sh) ? '، ' + toFa(o + sh) + ' نفر' : '')) : '');
    let iss = 0;
    document.querySelectorAll('#issueRows .issue').forEach(r => {
      const t = r.querySelector('.i-text');
      if(t) iss += String(t.value || '').split(/[\r\n]+/).map(x => x.trim()).filter(Boolean).length;
    });
    set('nIssue', iss ? toFa(iss) + ' مورد' : '');
    let mc = 0;
    document.querySelectorAll('#machineRows .machine-row, #machineRows .machine').forEach(r => {
      const n2 = r.querySelector('.m-name');
      if(n2 && n2.value.trim()) mc++;
    });
    set('nMach', mc ? toFa(mc) + ' ماشین' : '');
    try{ crSumPaint(crew, o + sh, iss, mc); }catch(e){}
  }
  /* خلاصهٔ بالای فرم پیمانکاران و تیک هر بخشِ پرشده */
  function crSumPaint(crew, men, iss, mc){
    const box = document.getElementById('crSum');
    if(!box) return;
    const dOk = !!(document.getElementById('reportDate') || {}).value && !!String((document.getElementById('engineerName') || {}).value || '').trim();
    const steps = [dOk, crew > 0, iss > 0, mc > 0];
    const pct = Math.round((steps[0] ? 35 : 0) + (steps[1] ? 45 : 0) + (steps[2] ? 10 : 0) + (steps[3] ? 10 : 0));
    const C = 2 * Math.PI * 18;
    const fg = box.querySelector('.fg');
    if(fg){ fg.style.strokeDasharray = C.toFixed(1); fg.style.strokeDashoffset = (C * (1 - pct / 100)).toFixed(1); }
    const pe = document.getElementById('crsPct'); if(pe) pe.textContent = toFa(pct) + '٪';
    box.classList.toggle('ready', steps[0] && steps[1]);
    const sub = document.getElementById('crsSub');
    if(sub) sub.textContent = !steps[0] ? 'تاریخ و تهیه‌کننده را مشخص کنید'
      : (!steps[1] ? 'دست‌کم یک پیمانکار اضافه کنید'
      : 'آمادهٔ ثبت است' + ((!steps[2] || !steps[3]) ? ' — موانع و ماشین‌آلات اختیاری‌اند' : ''));
    const setK = (k, v) => {
      const b = box.querySelector('[data-k="' + k + '"] b');
      if(b && b.textContent !== toFa(v)){ b.textContent = toFa(v); b.classList.remove('tick'); void b.offsetWidth; b.classList.add('tick'); }
      const sp = box.querySelector('[data-k="' + k + '"]'); if(sp) sp.classList.toggle('on', v > 0);
    };
    setK('crew', crew); setK('men', men); setK('iss', iss); setK('mach', mc);
    [['secW1', steps[0]], ['secW2', steps[1]], ['secW3', steps[2]], ['secW4', steps[3]]].forEach(([id, ok]) => {
      const el = document.getElementById(id); if(el) el.classList.toggle('sec-done', !!ok);
    });
    /* دسکتاپ: فهرست بخش‌ها در ستون کناری با وضعیت هر بخش؛ زدن، به همان بخش می‌برد */
    try{
      let nav = box.querySelector('.crs-nav');
      if(!nav){ nav = document.createElement('div'); nav.className = 'crs-nav'; box.appendChild(nav);
        nav.addEventListener('click', e => { const b = e.target.closest('[data-crsgo]'); if(!b) return; e.preventDefault();
          const t = document.getElementById(b.dataset.crsgo); if(t){ const y = t.getBoundingClientRect().top + window.scrollY - 130; window.scrollTo({top: y, behavior: 'smooth'}); } }); }
      const html = [['secW1', steps[0], 0], ['secW2', steps[1], 0], ['secW3', steps[2], 1], ['secW4', steps[3], 1]].map(([id, ok, opt]) => {
        const el = document.getElementById(id); if(!el || el.hidden) return '';
        const h = el.querySelector('.block-head h2'); const t = h ? h.textContent.trim() : id;
        return '<button type="button" class="crs-ni' + (ok ? ' ok' : '') + '" data-crsgo="' + id + '"><i>' + (ok ? '✓' : '') + '</i><span>' + esc(t) + '</span>' + (opt && !ok ? '<small>اختیاری</small>' : '') + '</button>';
      }).join('');
      if(nav.__h !== html){ nav.__h = html; nav.innerHTML = html; }
    }catch(e){}
    const ttl = document.getElementById('crsTtl');
    const dv = (document.getElementById('reportDate') || {}).value || '';
    if(ttl) ttl.textContent = (dv && typeof todayShamsi === 'function' && normDate(dv) === todayShamsi()) ? 'گزارش امروز' : ('گزارش ' + (dv ? toFa(dv) : ''));
  }

  function totals(){
    let o = 0, s = 0;
    document.querySelectorAll('.c-ostad').forEach(i => o += num(i.value));
    document.querySelectorAll('.c-shagerd').forEach(i => s += num(i.value));
    document.getElementById('tOstad').textContent = toFa(o);
    document.getElementById('tShagerd').textContent = toFa(s);
    document.getElementById('tAll').textContent = toFa(o+s);
    updateFormCounts();
    /* بازبینی پیش از ارسال سنگین است: بعد از مکث کوتاه در تایپ از نو ساخته می‌شود */
    if(typeof renderReview === 'function'){ clearTimeout(totals.__r); totals.__r = setTimeout(() => { try{ renderReview(); }catch(e){} }, 300); }
  }

  document.getElementById('addCrew').addEventListener('click', () => { addCrew(); saveDraft(); });
  document.getElementById('addIssue').addEventListener('click', () => { addIssue(); saveDraft(); });
  document.getElementById('addMachine').addEventListener('click', () => { addMachine(); saveDraft(); });

