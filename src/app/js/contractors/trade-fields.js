  /* ====== مشخصات کار هر طرف: فیلدهای مخصوص هر رشته ======
     هر رشته یک بستهٔ فیلد دارد (تأسیسات، برق، آسانسور، نما…). بسته از دیسیپلین و تخصص‌های پرونده پیدا می‌شود و کاربر
     می‌تواند بستهٔ دیگری هم اضافه یا کم کند. دو بستهٔ همگانی: «صلاحیت، بیمه و ایمنی» (cr) و «ثبتی و مالیاتی» (of).
     فیلد: [کلید، نام، نوع، گزینه‌ها یا واحد]
       نوع:  x متن · w متن پهن · n عدد با واحد · d تاریخ · e تاریخ پایان اعتبار (نزدیک شدنش هشدار می‌دهد) · s یکی از چند · m چند تا از چند
     گزینه‌ها پیشنهادند؛ هر مقدار دیگری هم نوشته می‌شود.
     ذخیره: lists با نوع TF_KIND ، «نام¦{"بسته.کلید": مقدار, "pk": "بسته‌های انتخابی"}»؛ جدا از «تماس»، چون هر رکورد
     lists حدود ۲٫۷ کیلوبایت جا دارد (شاخص یکتای kind,value). */
  const TF_KIND = 'پیمانکار — مشخصات کار', TF_MAX = 2300;
  const TF_BY = ['کارفرما', 'پیمانکار'];
  const TF_PACKS = [
    {k: 'ex', t: 'خاک‌برداری و پایدارسازی', ic: 'excavator', re: /خاک|گود|حفار|نیلینگ|انکراژ|شمع|پایدار|ژئوتکنیک/, f: [
      ['me', 'روش پایدارسازی', 'm', ['نیلینگ', 'انکراژ', 'سازهٔ نگهبان فلزی', 'شمع درجا', 'دیوار دیافراگمی']],
      ['mc', 'ماشین‌آلات در اختیار', 'm', ['بیل مکانیکی', 'لودر', 'بولدوزر', 'دریل واگن', 'کامیون', 'پمپ زهکش']],
      ['cp', 'توان خاک‌برداری', 'n', 'متر مکعب در روز'], ['vl', 'حجم کل کار', 'n', 'متر مکعب'],
      ['pm', 'شمارهٔ مجوز حمل و تخلیه', 'x'], ['pe', 'پایان اعتبار مجوز', 'e'],
      ['dp', 'محل تخلیهٔ خاک', 'w'],
      ['mo', 'پایش گود و ساختمان‌های مجاور با', 's', ['پیمانکار', 'مشاور', 'کارفرما']]]},
    {k: 'fs', t: 'اسکلت فلزی و جوشکاری', ic: 'stack', re: /فلزی|جوش|فولاد|سوله|عرشه/, f: [
      ['wk', 'کارهایی که انجام می‌دهد', 'm', ['ساخت در کارخانه', 'نصب', 'جوشکاری', 'پیچ و مهره', 'عرشهٔ فولادی', 'رنگ و ضدزنگ']],
      ['wm', 'روش جوشکاری', 'm', ['قوس دستی', 'زیرپودری', 'گاز محافظ', 'آرگون']],
      ['fc', 'کارخانهٔ ساخت', 'x'], ['cp', 'توان ساخت', 'n', 'تن در ماه'],
      ['wd', 'جوشکار دارای گواهی', 'n', 'نفر'], ['wn', 'شمارهٔ دستورالعمل جوش', 'x'],
      ['ti', 'بازرسی جوش با', 's', ['شرکت بازرسی', 'مشاور', 'خود پیمانکار']], ['cr', 'جرثقیل با', 's', TF_BY]]},
    {k: 'cs', t: 'اسکلت بتنی', ic: 'building', re: /بتن|آرماتور|میلگرد|قالب|اسکلت|سازه|سفت/, f: [
      ['wk', 'کارهایی که انجام می‌دهد', 'm', ['آرماتوربندی', 'قالب‌بندی', 'بتن‌ریزی', 'پس‌کشیدگی', 'دیوارچینی']],
      ['fm', 'نوع قالب', 's', ['فلزی', 'آلومینیومی', 'چوبی', 'مدولار', 'لغزنده']],
      ['fa', 'قالب در اختیار', 'n', 'متر مربع'], ['cy', 'زمان هر سقف', 'n', 'روز'],
      ['rb', 'میلگرد با', 's', TF_BY], ['cn', 'بتن با', 's', TF_BY], ['pp', 'پمپ بتن با', 's', TF_BY],
      ['ws', 'پرت مجاز میلگرد', 'n', 'درصد']]},
    {k: 'me', t: 'تأسیسات مکانیکی', ic: 'pipe', re: /مکانیک|لوله|تهویه|موتورخانه|سرمایش|گرمایش|فاضلاب|آبرسانی|چیلر|پکیج|کانال|گاز|استخر/, f: [
      ['sy', 'سامانه‌هایی که اجرا می‌کند', 'm', ['آب سرد و گرم', 'فاضلاب و آب باران', 'گرمایش', 'سرمایش و تهویه', 'گازرسانی', 'موتورخانه', 'استخر و سونا']],
      ['pi', 'جنس لوله', 'm', ['پنج‌لایه', 'فولادی', 'مسی', 'پلی‌اتیلن', 'چدنی', 'پی‌وی‌سی']],
      ['gn', 'شمارهٔ پروانهٔ مجری گاز', 'x'], ['ge', 'پایان اعتبار پروانه', 'e'],
      ['pt', 'فشار آزمون لوله', 'n', 'بار'], ['ph', 'مدت آزمون', 'n', 'ساعت'],
      ['mt', 'خرید لوله و اتصالات با', 's', TF_BY], ['mq', 'خرید تجهیزات با', 's', TF_BY],
      ['br', 'برندهای تأییدشده', 'w'], ['wr', 'ضمانت پس از تحویل', 'n', 'ماه']]},
    {k: 'el', t: 'تأسیسات برقی', ic: 'lightning', re: /برق|الکتریک|روشنایی|تابلو|جریان ضعیف|هوشمند|شبکه|دوربین/, f: [
      ['sy', 'سامانه‌هایی که اجرا می‌کند', 'm', ['برق‌رسانی و تابلو', 'روشنایی', 'ارت و صاعقه‌گیر', 'اعلام حریق', 'دوربین و شبکه', 'آیفون و آنتن', 'هوشمندسازی', 'دیزل ژنراتور']],
      ['ln', 'شمارهٔ پروانهٔ اشتغال برق', 'x'], ['le', 'پایان اعتبار پروانه', 'e'],
      ['tb', 'سازندهٔ تابلو', 'x'], ['cb', 'برند کابل و سیم', 'x'],
      ['er', 'مقاومت ارت تحویلی', 'n', 'اهم'], ['mt', 'خرید کابل و تجهیزات با', 's', TF_BY],
      ['sb', 'برق موقت کارگاه با', 's', TF_BY], ['wr', 'ضمانت پس از تحویل', 'n', 'ماه']]},
    {k: 'lf', t: 'آسانسور و پله‌برقی', ic: 'elevator', re: /آسانسور|پله\s*برقی|بالابر نفر/, f: [
      ['ty', 'نوع', 'm', ['مسافربر', 'باری', 'خودروبر', 'پانوراما', 'پله‌برقی']],
      ['br', 'برند', 'x'], ['no', 'تعداد دستگاه', 'n', 'دستگاه'],
      ['st', 'تعداد توقف', 'n', 'توقف'], ['cp', 'ظرفیت هر دستگاه', 'n', 'کیلوگرم'],
      ['pn', 'شمارهٔ پروانهٔ طراحی و مونتاژ', 'x'], ['pe', 'پایان اعتبار پروانه', 'e'],
      ['iv', 'بازرسی استاندارد', 's', ['درخواست نشده', 'در نوبت بازرسی', 'تأیید شده']], ['ie', 'پایان اعتبار گواهی استاندارد', 'e'],
      ['ds', 'زمان ساخت و حمل', 'n', 'روز'], ['wr', 'سرویس رایگان پس از تحویل', 'n', 'ماه']]},
    {k: 'fi', t: 'آتش‌نشانی و حریق', ic: 'fire', re: /آتش|حریق|اطفا|اسپرینکلر/, f: [
      ['sy', 'سامانه‌هایی که اجرا می‌کند', 'm', ['اعلام حریق', 'آب‌فشان', 'جعبهٔ آتش‌نشانی', 'اطفای گازی', 'فشار مثبت و دود', 'در ضدحریق']],
      ['cn', 'شمارهٔ تأییدیهٔ آتش‌نشانی', 'x'], ['ce', 'پایان اعتبار تأییدیه', 'e'],
      ['ap', 'نقشه‌ها در آتش‌نشانی', 's', ['ارسال نشده', 'در حال بررسی', 'تأیید شده']], ['br', 'برند تجهیزات', 'x'],
      ['pt', 'فشار آزمون لوله', 'n', 'بار'], ['wr', 'ضمانت پس از تحویل', 'n', 'ماه']]},
    {k: 'fa', t: 'نما', ic: 'building', re: /نما|سنگ|کرتین|کامپوزیت|داربست/, f: [
      ['ty', 'نوع نما', 'm', ['سنگ خشک', 'سنگ با ملات', 'آجر', 'شیشه‌ای', 'کامپوزیت', 'سرامیک خشک', 'سیمان شسته']],
      ['ac', 'دسترسی به نما', 'm', ['داربست', 'کلایمر', 'داربست آویز']], ['aw', 'دسترسی با', 's', TF_BY],
      ['sb', 'زیرسازی', 's', ['فولاد گالوانیزه', 'آلومینیوم', 'بدون زیرسازی']], ['mt', 'خرید سنگ یا پنل با', 's', TF_BY],
      ['mk', 'نمونهٔ اجراشده', 's', ['اجرا نشده', 'منتظر تأیید', 'تأیید شده']], ['ar', 'سطح نما', 'n', 'متر مربع'],
      ['ms', 'معدن یا کارخانه', 'x'], ['ws', 'پرت مجاز', 'n', 'درصد']]},
    {k: 'wn', t: 'در، پنجره و شیشه', ic: 'door', re: /پنجره|شیشه|آلومینیوم|یو\s*پی|درب|کابینت|نجار|چوب|ام\s*دی\s*اف/, f: [
      ['pr', 'چه می‌سازد', 'm', ['پنجرهٔ آلومینیومی', 'پنجرهٔ یوپی‌وی‌سی', 'در چوبی', 'در ضدسرقت', 'کابینت', 'کمد', 'نردهٔ شیشه‌ای']],
      ['sr', 'سری پروفیل یا برند', 'x'], ['gl', 'نوع شیشه', 'x'],
      ['mo', 'اندازه‌برداری', 's', ['انجام نشده', 'در حال انجام', 'انجام شده']], ['ds', 'زمان ساخت', 'n', 'روز'],
      ['cp', 'توان نصب', 'n', 'عدد در روز'], ['mk', 'نمونهٔ اجراشده', 's', ['ساخته نشده', 'منتظر تأیید', 'تأیید شده']], ['wr', 'ضمانت', 'n', 'ماه']]},
    {k: 'wp', t: 'عایق‌کاری', ic: 'drop', re: /عایق|ایزو|رطوبت/, f: [
      ['ty', 'نوع عایق', 'm', ['قیرگونی', 'ایزوگام', 'پلیمری', 'سیمانی', 'پلی‌یورتان', 'حرارتی و صوتی']],
      ['pl', 'محل اجرا', 'm', ['بام', 'سرویس‌ها', 'استخر', 'دیوار زیرزمین', 'تراس']],
      ['br', 'برند', 'x'], ['ts', 'آزمون آب‌بندی', 'n', 'ساعت'],
      ['mt', 'خرید عایق با', 's', TF_BY], ['wr', 'ضمانت نشتی', 'n', 'سال']]},
    {k: 'fn', t: 'نازک‌کاری', ic: 'paint-brush', re: /نازک|گچ|کاشی|سرامیک|رنگ|نقاش|کف|سقف کاذب|کناف|پارکت|سیمان|ابنیه|معماری/, f: [
      ['wk', 'کارهایی که انجام می‌دهد', 'm', ['گچ‌کاری', 'کاشی و سرامیک', 'سنگ کف', 'رنگ', 'سقف کاذب', 'دیوار خشک', 'پارکت', 'سیمان‌کاری']],
      ['cr', 'اکیپ همزمان', 'n', 'اکیپ'], ['mt', 'مصالح با', 's', TF_BY],
      ['mk', 'واحد نمونه', 's', ['اجرا نشده', 'منتظر تأیید', 'تأیید شده']], ['ws', 'پرت مجاز', 'n', 'درصد'],
      ['tl', 'رواداری تحویل', 'n', 'میلی‌متر در ۲ متر'], ['wr', 'ضمانت', 'n', 'ماه']]},
    {k: 'mc', t: 'ماشین‌آلات و جرثقیل', ic: 'truck', re: /جرثقیل|ماشین|تاور|بالابر|کمپرسی|حمل/, f: [
      ['ty', 'دستگاه', 'm', ['تاورکرین', 'جرثقیل سیار', 'بالابر', 'لیفتراک', 'پمپ بتن', 'کامیون']],
      ['no', 'تعداد', 'n', 'دستگاه'], ['cp', 'ظرفیت', 'n', 'تن'],
      ['cn', 'شمارهٔ گواهی ایمنی دستگاه', 'x'], ['ce', 'پایان اعتبار گواهی', 'e'],
      ['op', 'نام اپراتور', 'x'], ['oe', 'پایان اعتبار گواهی اپراتور', 'e'],
      ['ie', 'پایان بیمهٔ دستگاه', 'e'], ['fu', 'سوخت با', 's', TF_BY]]},
    {k: 'ls', t: 'محوطه و فضای سبز', ic: 'tree', re: /محوطه|فضای سبز|آسفالت|جدول/, f: [
      ['wk', 'کارهایی که انجام می‌دهد', 'm', ['کف‌سازی', 'جدول‌گذاری', 'فضای سبز', 'آبیاری', 'آب‌نما', 'روشنایی محوطه']],
      ['ar', 'مساحت', 'n', 'متر مربع'], ['mt', 'مصالح با', 's', TF_BY], ['mn', 'نگهداری پس از کاشت', 'n', 'ماه']]},
    {k: 'dm', t: 'تخریب و تجهیز کارگاه', ic: 'prohibit', re: /تخریب|تجهیز|نظافت|خدمات|نگهبان/, f: [
      ['wk', 'کارهایی که انجام می‌دهد', 'm', ['تخریب', 'حصارکشی', 'کانکس و تجهیز', 'نظافت', 'نگهبانی', 'حمل نخاله']],
      ['pm', 'شمارهٔ مجوز', 'x'], ['pe', 'پایان اعتبار مجوز', 'e'], ['dp', 'محل تخلیهٔ نخاله', 'w']]},
    /* طرف‌های دیگر: از روی نوع پرونده، نه رشته */
    {k: 'sp', t: 'شرایط تأمین', ic: 'package', ty: 'sup', f: [
      ['gd', 'کالاهایی که می‌فروشد', 'w'], ['br', 'برندها', 'w'],
      ['ld', 'زمان تحویل', 'n', 'روز'], ['mn', 'کمترین سفارش', 'x'],
      ['py', 'پرداخت', 's', ['نقدی', 'چک', 'اعتباری', 'پیش‌پرداخت']], ['pd', 'مهلت پرداخت', 'n', 'روز'],
      ['tr', 'حمل با', 's', ['فروشنده', 'خریدار']], ['qc', 'گواهی کیفیت کالا', 's', ['دارد', 'ندارد']],
      ['re', 'برگشت کالا', 's', ['می‌پذیرد', 'نمی‌پذیرد']]]},
    {k: 'cn', t: 'خدمات و پروانه', ic: 'compass', ty: 'cons', f: [
      ['sv', 'خدمات', 'm', ['طراحی', 'نظارت عالیه', 'نظارت مقیم', 'مدیریت طرح', 'متره و برآورد', 'آزمایش و بازرسی']],
      ['gr', 'پایهٔ پروانه', 's', ['ارشد', 'یک', 'دو', 'سه']], ['ln', 'شمارهٔ پروانهٔ اشتغال', 'x'], ['le', 'پایان اعتبار پروانه', 'e'],
      ['rd', 'مهلت پاسخ به هر مدرک', 'n', 'روز کاری'], ['vs', 'بازدید از کارگاه', 's', ['روزانه', 'هفتگی', 'ماهانه', 'با درخواست']],
      ['sg', 'امضاکنندهٔ نقشه‌ها', 'x'], ['fm', 'فرمت تحویل نقشه', 'm', ['پی‌دی‌اف', 'اتوکد', 'رویت', 'کاغذی']]]},
    {k: 'em', t: 'تأیید و پرداخت', ic: 'file-check', ty: 'emp', f: [
      ['sg', 'امضاکنندهٔ قرارداد', 'x'], ['ap', 'تأییدکنندهٔ صورت وضعیت', 'x'],
      ['rd', 'مهلت بررسی صورت وضعیت', 'n', 'روز'], ['pd', 'پرداخت پس از تأیید', 'n', 'روز'],
      ['wt', 'روز پرداخت', 's', ['هر روز', 'هفتگی', 'نیمهٔ ماه', 'پایان ماه']], ['rp', 'گزارش لازم', 'm', ['روزانه', 'هفتگی', 'ماهانه', 'جلسه']]]},
    {k: 'cr', t: 'صلاحیت، بیمه و ایمنی', ic: 'shield-check', all: ['ctr', 'cons'], g: [['گواهی صلاحیت', 4], ['بیمه', 5], ['ایمنی کارگاه', 4]], f: [
      ['gr', 'پایه یا رتبه', 's', ['یک', 'دو', 'سه', 'چهار', 'پنج', 'ندارد']], ['fi', 'رشتهٔ گواهی', 'x'], ['no', 'شمارهٔ گواهی', 'x'], ['ge', 'پایان اعتبار گواهی', 'e'],
      ['ic', 'بیمه‌گر مسئولیت مدنی', 'x'], ['in', 'شمارهٔ بیمه‌نامه', 'x'], ['ip', 'نفرات تحت پوشش', 'n', 'نفر'], ['ie', 'پایان بیمه‌نامه', 'e'], ['ws', 'کد کارگاه تأمین اجتماعی', 'x'],
      ['hn', 'مسئول ایمنی', 'x'], ['hp', 'تلفن مسئول ایمنی', 'x'], ['hc', 'شمارهٔ گواهی ایمنی', 'x'], ['he', 'پایان گواهی ایمنی', 'e']]},
    {k: 'of', t: 'ثبتی و مالیاتی', ic: 'briefcase', all: [], f: [
      ['rg', 'شمارهٔ ثبت شرکت', 'x'], ['zp', 'کد پستی', 'x'],
      ['vt', 'مالیات بر ارزش افزوده', 's', ['مشمول', 'معاف']], ['ve', 'پایان گواهی ارزش افزوده', 'e']]}
  ];
  const tfPack = k => TF_PACKS.find(p => p.k === k);
  const tfNorm = v => String(v || '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/أ/g, 'ا').replace(/\u200c/g, ' ');
  const tfSpecs = new Map(), TF_LS = () => { let p = 'p1'; try{ p = localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){} return 'siteLogM.ctrSpecs.v1.' + p; };
  const tfPersist = () => { try{ localStorage.setItem(TF_LS(), JSON.stringify(Array.from(tfSpecs.values()))); }catch(e){} };
  function tfSet(arr){
    tfSpecs.clear();
    (arr || []).forEach(v => { const s = String(v), i = s.indexOf('\u00a6'); if(i < 1) return; let o; try{ o = JSON.parse(s.slice(i + 1)); }catch(e){ return; } if(!o || typeof o !== 'object') return;
      o.name = s.slice(0, i).trim(); tfSpecs.set(normName(o.name), o); });
    tfPersist();
  }
  try{ (JSON.parse(localStorage.getItem(TF_LS()) || '[]') || []).forEach(o => { if(o && o.name) tfSpecs.set(normName(o.name), o); }); }catch(e){}
  function tfOf(name){ for(const n of ctrNamesOf(name)){ const o = tfSpecs.get(normName(n)); if(o) return o; } return {}; }
  /* بسته‌های هر پرونده: انتخاب خود کاربر؛ وگرنه رشته و تخصص ثبت‌شده؛ وگرنه حدس از گزارش‌ها و نام (guess) */
  function tfFor(name, c, spec){
    const ty = (c && c.t) || 'ctr'; const own = TF_PACKS.filter(p => p.ty === ty).map(p => p.k);
    if(ty !== 'ctr' && ty !== 'sup') return {L: own, guess: false};
    if(ty === 'sup') return {L: own.concat(String((spec || {}).pk || '').split(',').filter(k => tfPack(k) && !tfPack(k).ty)), guess: false};
    if(spec && spec.pk != null) return {L: String(spec.pk).split(',').filter(tfPack), guess: false};
    const hit = s => { const x = tfNorm(s); return x.trim() ? TF_PACKS.filter(p => p.re && p.re.test(x)).map(p => p.k) : []; };
    /* «اسکلت فلزی» بتنی نیست */
    const one = L => (L.indexOf('fs') !== -1 ? L.filter(k => k !== 'cs') : L).slice(0, 3);
    const a = hit([c && c.d, c && c.s].filter(Boolean).join('، ')); if(a.length) return {L: one(a), guess: false};
    let seen = []; try{ seen = ctrSkillsSeen(name); }catch(e){}
    const b = hit(seen.join('، ')); return {L: one(b.length ? b : hit(name)), guess: true};
  }
  const tfVal = (spec, p, k) => { const v = (spec || {})[p + '.' + k]; return v == null ? '' : String(v); };
  const tfCount = (spec, p) => tfPack(p).f.filter(x => tfVal(spec, p, x[0])).length;
  /* تاریخ‌های اعتبار: روز مانده تا پایان (منفی = گذشته) */
  function tfLeft(v){ if(!v) return null; try{ const d = faToDate(normDate(v)), t = faToDate(todayShamsi()); if(!d || !t || isNaN(d)) return null; return Math.round((d - t) / 864e5); }catch(e){ return null; } }
  function tfExpiries(spec, L){
    const warn = +pmRule('ctrExp', 30), out = [];
    L.forEach(p => tfPack(p).f.forEach(x => { if(x[2] !== 'e') return; const n = tfLeft(tfVal(spec, p, x[0])); if(n != null && n <= warn) out.push({p, k: x[0], t: x[1].replace(/^پایان (اعتبار )?/, ''), n}); }));
    return out.sort((a, b) => a.n - b.n);
  }
  const tfLeftTxt = n => n < 0 ? toFa(-n) + ' روز از پایانش گذشته' : n === 0 ? 'امروز تمام می‌شود' : toFa(n) + ' روز تا پایان';
  /* ---- فرم یک بسته ---- */
  function tfField(p, x, v){
    const [k, t, ty, o] = x, id = p + '.' + k, at = ' data-tf="' + id + '"';
    if(ty === 's' || ty === 'm'){
      const cur = String(v || '').split(ty === 'm' ? /\s*،\s*/ : /^$/).map(s => s.trim()).filter(Boolean), all = o.concat(cur.filter(c => o.indexOf(c) === -1));
      return '<div class="fdk-f w" role="group" aria-label="' + t + '"><span>' + t + '</span><div class="fdk-c"' + at + ' data-many="' + (ty === 'm' ? 1 : 0) + '">'
        + all.map(c => '<button type="button" data-tfc="' + esc(c) + '" aria-pressed="' + (cur.indexOf(c) !== -1) + '">' + (ty === 'm' ? icon('check') : '') + esc(c) + '</button>').join('')
        + (o === TF_BY ? '' : '<input type="text" data-tfx="1" maxlength="40" placeholder="+ مورد دیگر" aria-label="مورد دیگر برای ' + t + '">') + '</div></div>';
    }
    if(ty === 'n') return '<label class="fdk-f"><span>' + t + '</span><span class="fdk-u"><input type="text" inputmode="decimal" maxlength="12"' + at + ' data-tfn="1" value="' + esc(toFa(v || '')) + '"><i>' + o + '</i></span></label>';
    if(ty === 'd' || ty === 'e'){ const n = ty === 'e' ? tfLeft(v) : null, w = n != null && n <= +pmRule('ctrExp', 30);
      return '<label class="fdk-f"><span>' + t + (n != null ? '<em class="' + (n < 0 ? 'bad' : w ? 'warn' : '') + '">' + tfLeftTxt(n) + '</em>' : '') + '</span><input type="text" class="date-in" autocomplete="off"' + at + ' value="' + esc(toFa(v || '')) + '" placeholder="۱۴۰۵/۰۷/۰۱"></label>'; }
    return '<label class="fdk-f' + (ty === 'w' ? ' w' : '') + '"><span>' + t + '</span><input type="text" maxlength="' + (ty === 'w' ? 160 : 60) + '"' + at + ' value="' + esc(v || '') + '"></label>';
  }
  function tfPackHtml(p, spec){
    const P = tfPack(p), F = P.f.map(x => tfField(p, x, tfVal(spec, p, x[0])));
    if(!P.g) return '<div class="fdk-g">' + F.join('') + '</div>';
    let i = 0; return P.g.map(([t, n]) => '<h4 class="fdk-gt">' + t + '</h4><div class="fdk-g">' + F.slice(i, i += n).join('') + '</div>').join('');
  }
  /* مقدار خانه‌های دیده‌شده روی مقدارهای قبلی می‌نشیند؛ بسته‌ای که الان باز نیست پاک نمی‌شود */
  function tfRead(box, base){
    const o = Object.assign({}, base); delete o.name;
    box.querySelectorAll('[data-tf]').forEach(el => { const k = el.dataset.tf;
      let v = el.matches('.fdk-c') ? Array.from(el.querySelectorAll('[aria-pressed="true"]')).map(b => b.dataset.tfc).join('، ') : String(el.value || '').replace(/\s+/g, ' ').trim();
      if(el.dataset.tfn) v = toEn(v).replace(/[^\d.,/]/g, ''); if(v) o[k] = v; else delete o[k]; });
    return o;
  }
  async function tfSave(name, o){
    const canon = ctrCanon(name), old = tfOf(canon), cl = {};
    Object.keys(o || {}).forEach(k => { if(k !== 'name' && (o[k] || k === 'pk') && o[k] != null) cl[k] = String(o[k]); });
    const has = Object.keys(cl).length, js = JSON.stringify(cl), prev = Object.assign({}, old); delete prev.name;
    if((old.name || '') === canon && JSON.stringify(prev) === js) return false;
    if(!has && !old.name) return false;
    if(new TextEncoder().encode(canon + js).length > TF_MAX) throw new Error('نوشته‌های «مشخصات کار» این پرونده زیاد است؛ متن‌های بلند را کوتاه کنید و توضیح مفصل را در «یادداشت» یا سند پیوست بگذارید.');
    await listsSwap(TF_KIND, [canon + '¦'].concat(old.name && old.name !== canon ? [old.name + '¦'] : []), has ? [canon + '¦' + js] : []);
    if(old.name) tfSpecs.delete(normName(old.name));
    if(has) tfSpecs.set(normName(canon), Object.assign({name: canon}, cl));
    tfPersist(); return true;
  }
  /* با حذف پرونده، مشخصاتش هم می‌رود */
  async function tfDrop(name){ const o = tfSpecs.get(normName(name)); if(!o) return; await recDel(TF_KIND, o.name).catch(() => {}); tfSpecs.delete(normName(name)); tfPersist(); }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-tfc]'); if(!b) return;
    const g = b.closest('.fdk-c'), on = b.getAttribute('aria-pressed') !== 'true';
    if(on && g.dataset.many === '0') g.querySelectorAll('[aria-pressed="true"]').forEach(x => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', on); g.dispatchEvent(new Event('input', {bubbles: true}));
  });
  function tfAddOpt(i){
    const v = i.value.replace(/[،\s]+/g, ' ').trim(); if(!v) return; const g = i.closest('.fdk-c'); i.value = '';
    let b = Array.from(g.querySelectorAll('[data-tfc]')).find(x => x.dataset.tfc === v);
    if(!b){ b = document.createElement('button'); b.type = 'button'; b.dataset.tfc = v; b.innerHTML = (g.dataset.many === '1' ? icon('check') : '') + esc(v); b.setAttribute('aria-pressed', 'false'); i.before(b); }
    if(b.getAttribute('aria-pressed') !== 'true') b.click();
  }
  document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.matches && e.target.matches('[data-tfx]')){ e.preventDefault(); tfAddOpt(e.target); } });
  document.addEventListener('change', e => { if(e.target.matches && e.target.matches('[data-tfx]')) tfAddOpt(e.target); });
