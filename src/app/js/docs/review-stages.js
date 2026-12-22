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

