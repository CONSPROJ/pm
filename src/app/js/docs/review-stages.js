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

  /* مقادیر اضافه‌ای که همراه تغییر وضعیت رسیدگی ذخیره می‌شوند.
     فقط برای صورت وضعیت و قرارداد؛ نامه و صورتجلسه این گردش را ندارند. */
  /* when: تاریخ دلخواه. خالی یعنی امروز. برای اصلاح موارد قدیمی لازم
     است، وگرنه هر تغییر وضعیتی به امروز مهر می‌خورد. */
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

  function totals(){
    updateFormCounts();
  }

  document.getElementById('addCrew').addEventListener('click', () => rpfAdd(crewRows, '.c-name', addCrew));
  document.getElementById('addIssue').addEventListener('click', () => rpfAdd(issueRows, '.i-text', addIssue));
  document.getElementById('addMachine').addEventListener('click', () => rpfAdd(machineRows, '.m-name', addMachine));

