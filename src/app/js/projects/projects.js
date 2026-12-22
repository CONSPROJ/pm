  /* ====== چند پروژه ======
     هر پروژه یک ردیف در فهرست‌ها (kind «پروژه»: «شناسه¦JSON») و هر عضو یک ردیف
     (kind «عضو پروژه»: «پروژه¦نام¦سمت¦سطح¦وضعیت¦دعوت‌کننده»).
     پروژهٔ فعلی با سرآیند x-pm-project به پایگاه‌داده گفته می‌شود؛ جداسازی واقعی
     داده‌ها و اجازهٔ دیدن هر پروژه را project.sql در خود پایگاه‌داده انجام می‌دهد.
     تا آن فایل اجرا نشده، فقط پروژهٔ اصلی (p1) باز می‌شود و بقیه آمادهٔ تعریف‌اند. */
  const PJ_KIND = 'پروژه', PJM_KIND = 'عضو پروژه', PJ_INV = 'دعوت پروژه', PJ_ACC = 'پذیرش دعوت', PJ_SEP = '¦';
  const PJ_LS = 'siteLogM.project.v1', PJ_CACHE = 'siteLogM.pjReg.v1';
  const PJ_ST_ON = 'فعال', PJ_ST_INV = 'دعوت', PJ_ST_NO = 'رد';
  /* نوع پروژه (گروه‌بندی‌شده) و وضعیت فعلی (مراحل استاندارد چرخهٔ عمر پروژه؛ هر وضعیت به مرحلهٔ سامانه وصل است) */
  const PJ_TYPE_G = [
    ['ساختمانی', [['ساختمانی مسکونی', 'مسکونی'], ['برج و بلندمرتبه', 'بلندمرتبه'], ['مجتمع ویلایی', 'ویلایی'], ['ساختمانی تجاری', 'تجاری و مال'], ['ساختمانی اداری', 'اداری'], ['ساختمانی مختلط (مسکونی و تجاری)', 'مختلط'], ['هتل و اقامتی', 'هتل و اقامتی'], ['درمانی و بیمارستانی', 'درمانی'], ['آموزشی', 'آموزشی'], ['فرهنگی، مذهبی و ورزشی', 'فرهنگی و ورزشی']]],
    ['صنعتی و زیرساخت', [['صنعتی و کارخانه', 'صنعتی'], ['انبار و لجستیک', 'انبار و لجستیک'], ['زیرساخت و راه', 'راه و پل'], ['تأسیسات شهری و انرژی', 'انرژی و تأسیسات']]],
    ['ویژه', [['بازسازی و نوسازی', 'بازسازی'], ['طراحی داخلی', 'طراحی داخلی'], ['محوطه و منظر', 'محوطه و منظر'], ['سایر', 'سایر']]]];
  const PJ_TYPES = PJ_TYPE_G.reduce((a, g) => a.concat(g[1].map(x => x[0])), []);
  const PJ_STATUS_G = [
    ['طراحی', 'design', [['امکان‌سنجی و مطالعات پایه (فاز ۰)', 'design1'], ['طراحی مفهومی و مقدماتی (فاز ۱)', 'design1'], ['طراحی تفصیلی و اجرایی (فاز ۲)', 'design2'], ['اخذ مجوز و پروانهٔ ساخت', 'design2'], ['مناقصه و انتخاب پیمانکار', 'design2']]],
    ['اجرا', 'build', [['تجهیز کارگاه', 'build'], ['گودبرداری و پی', 'build'], ['اسکلت', 'build'], ['سفت‌کاری', 'build'], ['نازک‌کاری و تأسیسات', 'finish'], ['نما و محوطه', 'finish']]],
    ['تحویل', 'handover', [['تحویل موقت', 'handover'], ['تحویل قطعی و بهره‌برداری', 'handover']]],
    ['', 'hold', [['متوقف', '']]]];
  const PJ_STATUS = PJ_STATUS_G.reduce((a, g) => a.concat(g[2].map(x => x[0])), []);
  /* وضعیت‌های قدیمی همچنان معتبرند */
  const PJ_ST_OLD = {'مطالعات و طراحی': 'design1', 'اخذ مجوز': 'design2', 'تحویل قطعی': 'handover', 'در حال اجرا': 'build'};
  const pjStPhase = st => { st = String(st || '').trim(); for(const g of PJ_STATUS_G) for(const x of g[2]) if(x[0] === st) return x[1]; return PJ_ST_OLD[st] || ''; };
  window.pjStPhase = pjStPhase;
  const PJ_COUNTRIES = ['ایران','عراق','ترکیه','امارات متحده عربی','عمان','قطر','افغانستان','ارمنستان','آذربایجان','گرجستان','سایر'];
  const PJ_PROVINCES = ['تهران','البرز','اصفهان','فارس','خراسان رضوی','آذربایجان شرقی','آذربایجان غربی','خوزستان','مازندران','گیلان','کرمان','یزد','قم','مرکزی','قزوین','زنجان','همدان','کرمانشاه','کردستان','لرستان','ایلام','اردبیل','گلستان','سمنان','هرمزگان','بوشهر','سیستان و بلوچستان','چهارمحال و بختیاری','کهگیلویه و بویراحمد','خراسان شمالی','خراسان جنوبی'];
  /* شهرهای هر استان (همهٔ ۳۱ استان؛ مراکز شهرستان‌ها و شهرهای اصلی). فهرست شهر با انتخاب استان محدود می‌شود و در هر حال نوشتن نام دیگر آزاد است. */
  const PJ_PROV_CITIES = {
    'تهران': ['تهران','اسلامشهر','شهریار','قدس','ملارد','پاکدشت','ورامین','قرچک','پردیس','بومهن','رودهن','دماوند','فیروزکوه','لواسان','شمیرانات','ری','رباط‌کریم','بهارستان','پرند','پیشوا','قلعه‌نو','فشم','اندیشه','صفادشت','باقرشهر','حسن‌آباد','کهریزک','جوادآباد'],
    'البرز': ['کرج','فردیس','نظرآباد','هشتگرد','شهر جدید هشتگرد','محمدشهر','ماهدشت','مشکین‌دشت','کمال‌شهر','اشتهارد','طالقان','چهارباغ','گرمدره','آسارا','کوهسار','تنکمان'],
    'اصفهان': ['اصفهان','کاشان','خمینی‌شهر','نجف‌آباد','شاهین‌شهر','شهرضا','فولادشهر','مبارکه','زرین‌شهر','آران و بیدگل','گلپایگان','خوانسار','نطنز','اردستان','نائین','فلاورجان','لنجان','سمیرم','دهاقان','فریدن','فریدون‌شهر','چادگان','بهارستان','تیران','دولت‌آباد','میمه','خور','بادرود','زواره','کوهپایه'],
    'فارس': ['شیراز','مرودشت','جهرم','فسا','کازرون','صدرا','داراب','فیروزآباد','لار','آباده','نی‌ریز','اقلید','استهبان','سپیدان','ممسنی','لامرد','گراش','خرامه','زرقان','قیر و کارزین','بوانات','ارسنجان','پاسارگاد','مهر','خنج','سروستان','کوار','رستم','فراشبند','زرین‌دشت','خرم‌بید'],
    'خراسان رضوی': ['مشهد','نیشابور','سبزوار','تربت حیدریه','قوچان','کاشمر','تربت جام','گناباد','چناران','سرخس','تایباد','فریمان','درگز','خواف','بردسکن','طرقبه','شاندیز','گلبهار','رشتخوار','مه‌ولات','کلات','بینالود','بجستان','خلیل‌آباد','داورزن','جغتای','جوین','زاوه','فیروزه'],
    'آذربایجان شرقی': ['تبریز','مراغه','مرند','میانه','اهر','بناب','سراب','آذرشهر','عجب‌شیر','شبستر','ملکان','هشترود','جلفا','هریس','بستان‌آباد','کلیبر','اسکو','ورزقان','چاراویماق','سهند','سردرود','خسروشاه','ایلخچی','هادیشهر'],
    'آذربایجان غربی': ['ارومیه','خوی','میاندوآب','مهاباد','بوکان','سلماس','نقده','سردشت','ماکو','پیرانشهر','شاهین‌دژ','تکاب','اشنویه','چالدران','شوط','پلدشت','چایپاره','قره‌ضیاءالدین','پلدشت','بازرگان'],
    'خوزستان': ['اهواز','دزفول','آبادان','خرمشهر','بندر ماهشهر','اندیمشک','ایذه','شوشتر','بهبهان','مسجدسلیمان','شوش','رامهرمز','امیدیه','باغ‌ملک','شادگان','هندیجان','هویزه','دشت آزادگان','سوسنگرد','رامشیر','لالی','هفتکل','کارون','حمیدیه','آغاجاری','گتوند','اروندکنار','چمران','بندر امام خمینی'],
    'مازندران': ['ساری','بابل','آمل','قائم‌شهر','بهشهر','چالوس','نوشهر','بابلسر','تنکابن','رامسر','نکا','جویبار','محمودآباد','نور','فریدونکنار','کلاردشت','عباس‌آباد','سوادکوه','گلوگاه','میاندرود','سیمرغ','کیاسر','زیرآب','پل سفید','سلمان‌شهر','کلارآباد','شیرگاه','مرزن‌آباد'],
    'گیلان': ['رشت','بندر انزلی','لاهیجان','لنگرود','تالش','آستارا','صومعه‌سرا','آستانه اشرفیه','رودسر','فومن','رودبار','منجیل','ماسال','شفت','سیاهکل','املش','رضوانشهر','خمام','کوچصفهان','چابکسر','کلاچای','ماسوله','لوشان','هشتپر'],
    'کرمان': ['کرمان','رفسنجان','سیرجان','جیرفت','بم','زرند','کهنوج','شهربابک','بافت','راور','انار','کوهبنانی','عنبرآباد','منوجان','رودبار جنوب','قلعه گنج','ریگان','فهرج','نرماشیر','ارزوئیه','رابر','فاریاب','ماهان','گلباف','بردسیر'],
    'یزد': ['یزد','میبد','اردکان','بافق','مهریز','ابرکوه','تفت','اشکذر','خاتم','هرات','بهاباد','زارچ','حمیدیا','شاهدیه','مروست'],
    'قم': ['قم','جعفریه','دستجرد','کهک','سلفچگان','قنوات'],
    'مرکزی': ['اراک','ساوه','خمین','محلات','دلیجان','تفرش','آشتیان','شازند','کمیجان','زرندیه','فراهان','خنداب','مأمونیه','نیمور','پرندک','غرق‌آباد'],
    'قزوین': ['قزوین','تاکستان','آبیک','بوئین‌زهرا','الوند','محمدیه','اقبالیه','آوج','شال','بیدستان','ضیاءآباد','اسفرورین','معلم‌کلایه'],
    'زنجان': ['زنجان','ابهر','خرمدره','قیدار','طارم','ماهنشان','ایجرود','سلطانیه','هیدج','صائین‌قلعه','آب‌بر','زرین‌آباد'],
    'همدان': ['همدان','ملایر','نهاوند','تویسرکان','اسدآباد','کبودرآهنگ','رزن','بهار','لالجین','فامنین','قهاوند','جوکار','مریانج'],
    'کرمانشاه': ['کرمانشاه','اسلام‌آباد غرب','هرسین','سنقر','کنگاور','صحنه','جوانرود','پاوه','قصر شیرین','سرپل ذهاب','گیلانغرب','روانسر','دالاهو','ثلاث باباجانی','بیستون'],
    'کردستان': ['سنندج','سقز','مریوان','بانه','قروه','بیجار','کامیاران','دیواندره','دهگلان','سروآباد','دلبران','موچش'],
    'لرستان': ['خرم‌آباد','بروجرد','دورود','کوهدشت','الیگودرز','ازنا','نورآباد','پلدختر','الشتر','سپیددشت','چگنی','معمولان','رومشکان','اشترینان'],
    'ایلام': ['ایلام','دهلران','ایوان','آبدانان','دره‌شهر','مهران','سرابله','چرداول','ملکشاهی','بدره','سیروان','مورموری'],
    'اردبیل': ['اردبیل','پارس‌آباد','مشگین‌شهر','خلخال','گرمی','بیله‌سوار','نمین','نیر','کوثر','سرعین','اصلاندوز','هیر','آبی‌بیگلو'],
    'گلستان': ['گرگان','گنبد کاووس','علی‌آباد کتول','بندر ترکمن','آق‌قلا','کردکوی','آزادشهر','مینودشت','کلاله','رامیان','بندر گز','گالیکش','مراوه‌تپه','گمیشان','فاضل‌آباد'],
    'سمنان': ['سمنان','شاهرود','دامغان','گرمسار','مهدی‌شهر','ایوانکی','آرادان','میامی','سرخه','شهمیرزاد','بسطام','بیارجمند'],
    'هرمزگان': ['بندرعباس','میناب','بندر لنگه','قشم','کیش','رودان','حاجی‌آباد','بستک','پارسیان','جاسک','سیریک','بندر خمیر','بشاگرد','کنگ','درگهان','هرمز'],
    'بوشهر': ['بوشهر','برازجان','بندر گناوه','بندر دیلم','کنگان','بندر عسلویه','خورموج','جم','اهرم','دیر','دشتی','بندر ریگ','عالی‌شهر','شبانکاره','سعدآباد'],
    'سیستان و بلوچستان': ['زاهدان','زابل','ایرانشهر','چابهار','سراوان','خاش','کنارک','نیکشهر','سرباز','راسک','زهک','میرجاوه','هیرمند','دلگان','فنوج','قصرقند','هامون','سیب و سوران','هیدوچ'],
    'چهارمحال و بختیاری': ['شهرکرد','بروجن','فارسان','لردگان','اردل','کیار','سامان','بن','فرخ‌شهر','هفشجان','جونقان','سفیددشت','بلداجی','نافچ'],
    'کهگیلویه و بویراحمد': ['یاسوج','دوگنبدان','دهدشت','لیکک','سی‌سخت','لنده','چرام','باشت','دیشموک','مارگون'],
    'خراسان شمالی': ['بجنورد','شیروان','اسفراین','جاجرم','فاروج','آشخانه','گرمه','راز','درق','تیتکانلو','صفی‌آباد'],
    'خراسان جنوبی': ['بیرجند','قائنات','طبس','فردوس','نهبندان','سربیشه','درمیان','بشرویه','سرایان','خوسف','زیرکوه','اسدیه','حاجی‌آباد']
  };
  const PJ_ALL_CITIES = Array.from(new Set(Object.values(PJ_PROV_CITIES).reduce((a, L) => a.concat(L), [])));
  function pjCitiesOf(prov){ return prov && PJ_PROV_CITIES[prov] ? PJ_PROV_CITIES[prov] : PJ_ALL_CITIES; }
  window.pjCitiesOf = pjCitiesOf;
  document.addEventListener('change', e => { const t = e.target; if(!t.matches || !t.matches('[data-pjf="province"]')) return; const dl = document.getElementById('pjCities'); if(dl) dl.innerHTML = pjCitiesOf(t.value).map(c => '<option value="' + c + '">').join('');
    const box = t.closest('#pjBody, .modal'), ci = box && box.querySelector('[data-pjf="city"]'); if(ci && ci.value && pjCitiesOf(t.value).indexOf(ci.value) === -1 && PJ_ALL_CITIES.indexOf(ci.value) !== -1) ci.value = ''; });
  /* مرحلهٔ پروژه: طراحی (از ساخت پروژه، «بخش‌های فعال پروژه» یا وضعیت «مطالعات و طراحی/اخذ مجوز»).
     در مرحلهٔ طراحی بخش‌های اجرایی خاموش‌اند مگر صریحاً روشن شده باشند. */
  const PJ_DZ_ST = ['مطالعات و طراحی', 'اخذ مجوز'].concat(PJ_STATUS_G[0][2].map(x => x[0]));
  const PJ_DZ_OFF = ['daily', 'crew', 'prc', 'wh', 'qc', 'hse', 'mc', 'sp', 'leave'];
  function pjDzOf(p){ p = p || (typeof pjCur === 'function' ? pjCur() : {}); if(!p) return false;
    let ph = ''; try{ ph = window.__pjPhase || ''; }catch(e){}
    if(!ph && p.seed && p.seed.phase) ph = p.seed.phase;
    if(ph) return /^design/.test(ph);
    return PJ_DZ_ST.indexOf(String(p.status || '').trim()) !== -1; }
  window.pjIsDesign = () => { try{ return pjDzOf(); }catch(e){ return false; } };
  /* کارگاه (گزارش روزانه و نیرو) در این پروژه روشن است؟ */
  window.pjSiteOn = () => { try{ return !(PJ_OFF && PJ_OFF.has('rep.time')); }catch(e){ return true; } };
  const PJ_MODS = [
    {k:'daily', t:'گزارش روزانهٔ پیمانکاران', d:'نفرات، فعالیت، موانع و ماشین‌آلات روز', p:['write.daily','rep.time','rep.week','rep.month','rep.hr','notif.missing'], core:1},
    {k:'tasks', t:'لیست فعالیت‌ها و برنامه', d:'ابلاغ، پیشرفت، موانع و کنترل پروژه', p:['tab.tasks','task.general','task.approve','task.add','task.edit','rep.pc'], core:1},
    {k:'admin', t:'دفتر فنی و اسناد', d:'صورت وضعیت، قرارداد، نامه، صورتجلسه و اسناد طراحی', p:['tab.admin','write.adm','rep.adm','adm.editAny','adm.path'], core:1},
    {k:'crew', t:'نیروی کارگری', d:'حضور، کارکرد، اضافه‌کاری و انتقال مصالح', p:['write.crew','crew.manage','crew.editAny','crew.instant','rep.crew','fine.approve','notif.fine']},
    {k:'prc', t:'تدارکات', d:'درخواست خرید و پیگیری', p:['write.prc','rep.prc','proc.notify']},
    {k:'wh', t:'انبار', d:'رسید، حواله، امانت و موجودی', p:['wh.manage','wh.request','wh.approve','rep.wh']},
    {k:'qc', t:'کنترل کیفیت', d:'درخواست بازرسی، چک‌لیست و NCR', p:['qc.request','qc.inspect','qc.manage','rep.qc']},
    {k:'hse', t:'ایمنی HSE', d:'حادثه، عامل حادثه و جریمه', p:['write.hse','hse.notify']},
    {k:'co', t:'تغییرات و ادعاها', d:'دستور تغییر کار و ادعای پیمانکار', p:['co.write','co.approve','co.view']},
    {k:'mc', t:'ماشین‌آلات', d:'دستگاه‌ها، کارکرد، خرابی و سرویس', p:['mc.manage','mc.log','rep.mc']},
    {k:'sp', t:'فضاها و واحدها', d:'طبقات، محل‌ها، کارت واحد، فروش و مالک', p:['sp.edit','sp.sale','sp.prog','sp.view']},
    {k:'qt', t:'متره و برآورد', d:'داده پایه، کارکرد و مصالح', p:['qt.edit','qt.view']},
    {k:'cf', t:'بودجه و جریان نقدی', d:'بودجه، تعهد، پرداخت و پیش‌بینی', p:['bud.manage','rep.cf']},
    {k:'leave', t:'مرخصی', d:'درخواست و تأیید مرخصی', p:['leave.approve']}
  ];
  const PJ_F = [
    {g:'معرفی', f:[
      {k:'name', t:'نام پروژه', req:1, w:2},
      {k:'code', t:'کد پروژه', ph:'مثلاً RA'},
      {k:'type', t:'نوع پروژه', opt:PJ_TYPES},
      {k:'status', t:'وضعیت فعلی', opt:PJ_STATUS},
      {k:'progress', t:'پیشرفت فیزیکی (٪)', num:1},
      {k:'start', t:'تاریخ شروع', ph:'از تقویم انتخاب کنید', date:1},
      {k:'end', t:'تاریخ پایان برنامه‌ای', ph:'از تقویم انتخاب کنید', date:1},
      {k:'desc', t:'معرفی کوتاه', area:1, w:2}]},
    {g:'عوامل پروژه', f:[
      {k:'employer', t:'کارفرما', multi:1, w:2}, {k:'consultant', t:'مشاور طراح', multi:1, w:2}, {k:'supervisor', t:'دستگاه نظارت', multi:1, w:2},
      {k:'contractor', t:'پیمانکاران اصلی', multi:1, w:2}, {k:'pm', t:'مدیر پروژه', multi:1, w:2}, {k:'site', t:'سرپرست کارگاه', multi:1, w:2},
      {k:'investor', t:'مالک / سرمایه‌گذار', multi:1, w:2}, {k:'architect', t:'طراح معماری', multi:1, w:2}, {k:'structEng', t:'طراح سازه', multi:1, w:2},
      {k:'mepEng', t:'طراح تأسیسات', multi:1, w:2}, {k:'facadeCo', t:'مجری نما', multi:1, w:2}, {k:'elevCo', t:'تأمین‌کنندهٔ آسانسور', multi:1, w:2},
      {k:'designBy', t:'طراحی بر عهدهٔ', opt:['کارفرما', 'مشاور طراح', 'تیم پروژه'], w:2},
      {k:'ownerAt', t:'جایگاه مالک در چارت سازمانی', opt:['زیر کارفرما', 'زیر تیم مدیریت پیمان', 'زیر مشاور و ناظر'], w:2}]},
    {g:'موقعیت', f:[
      {k:'country', t:'کشور', opt:PJ_COUNTRIES}, {k:'province', t:'استان', opt:PJ_PROVINCES},
      {k:'city', t:'شهر', dl:'pjCities'}, {k:'district', t:'منطقه / محله'}, {k:'address', t:'نشانی', w:2},
      {k:'lat', t:'عرض جغرافیایی', ph:'35.7', num:1}, {k:'lng', t:'طول جغرافیایی', ph:'51.4', num:1}]},
    {g:'مشخصات فنی', f:[
      {k:'land', t:'مساحت زمین (m²)', num:1}, {k:'built', t:'زیربنای کل (m²)', num:1},
      {k:'floorsUp', t:'طبقات روی زمین', num:1, auto: () => pjAuto().up}, {k:'floorsDown', t:'طبقات زیرزمین', num:1, auto: () => pjAuto().dn},
      {k:'units', t:'تعداد واحد', num:1, auto: () => pjAuto().units}, {k:'unitTypes', t:'تیپ واحدها', ph:'مثلاً دو خوابه، سه خوابه', auto: () => pjAuto().types}, {k:'height', t:'ارتفاع (m)', num:1},
      {k:'structure', t:'سیستم سازه', opt:['بتنی','فلزی','ترکیبی (بتن و فولاد)','قاب سبک (LSF)','بنایی']},
      {k:'lateral', t:'سیستم باربر جانبی', opt:['دیوار برشی','قاب خمشی','مهاربند','دوگانه','سایر']},
      {k:'foundation', t:'نوع فونداسیون', opt:['گسترده (رادیه)','نواری','منفرد','شمع','سایر']},
      {k:'facade', t:'نوع نما'}, {k:'parking', t:'پارکینگ (تعداد)', num:1}, {k:'elevators', t:'آسانسور (تعداد)', num:1},
      {k:'permit', t:'شمارهٔ پروانهٔ ساخت'}, {k:'usage', t:'کاربری‌ها', ph:'مسکونی، لابی، استخر…', w:2},
      {k:'hvac', t:'سیستم گرمایش و سرمایش', opt:['چیلر و فن‌کویل','VRF','پکیج و رادیاتور','موتورخانهٔ مرکزی','داکت اسپلیت','سایر']},
      {k:'fire', t:'سیستم اعلام و اطفای حریق', opt:['آدرس‌پذیر و اسپرینکلر','متعارف و اسپرینکلر','فقط اعلام حریق','سایر']},
      {k:'energy', t:'ردهٔ انرژی ساختمان', opt:['A+','A','B','C','D']}, {k:'seismic', t:'گروه اهمیت لرزه‌ای', opt:['۱ (خیلی زیاد)','۲ (زیاد)','۳ (متوسط)','۴ (کم)']},
      {k:'soil', t:'نوع زمین (خاک)', opt:['I','II','III','IV']}, {k:'green', t:'فضای سبز (m²)', num:1},
      {k:'amen', t:'امکانات رفاهی', ph:'استخر، سونا، باشگاه، لابی، روف گاردن…', w:2}]},
    {g:'مجوزها و بیمه', f:[
      {k:'permitDate', t:'تاریخ صدور پروانه', date:1}, {k:'permitEnd', t:'اعتبار پروانه تا', date:1},
      {k:'engFile', t:'شمارهٔ پروندهٔ نظام مهندسی'}, {k:'insurer', t:'بیمه‌گر (تمام‌خطر و مسئولیت)'},
      {k:'insEnd', t:'اعتبار بیمه‌نامه تا', date:1}, {k:'opDate', t:'تاریخ برنامه‌ای بهره‌برداری', date:1}]},
    {g:'قرارداد و مالی', f:[
      {k:'ctype', t:'نوع قرارداد', opt:['مدیریت پیمان','EPC','پیمانکاری عمومی','امانی','مشارکت در ساخت','سایر']},
      {k:'amount', t:'مبلغ قرارداد (تومان)', num:1, money:1}, {k:'budget', t:'بودجهٔ کل (تومان)', num:1, money:1}]}
  ];
  var PJ = {cur: 'p1', all: new Map(), mem: [], col: null, inv: [], acc: []};
  try{ PJ.cur = localStorage.getItem(PJ_LS) || 'p1'; }catch(e){}
  function pjDefault(){
    return {id:'p1', name:'پروژهٔ اصلی', type:'', status:'', floors: null, mods: null};
  }
  function pjParse(v){
    const s = String(v || ''), i = s.indexOf(PJ_SEP); if(i < 1) return null;
    try{ const o = JSON.parse(s.slice(i + 1)); if(o && typeof o === 'object'){ o.id = s.slice(0, i); return o; } }catch(e){}
    return null;
  }
  function pjMemParse(v){
    const a = String(v || '').split(PJ_SEP); if(a.length < 5) return null;
    return {pid: a[0], name: a[1], role: a[2] || '', level: parseInt(toEn(a[3] || ''), 10) || 0, state: a[4] || '', by: a[5] || '', raw: String(v)};
  }
  const pjMemVal = m => [m.pid, m.name, m.role || '', m.level || '', m.state || '', m.by || ''].join(PJ_SEP);
  function pjLoad(lists){
    try{ window.p1xLoad(lists); }catch(e){}
    const all = new Map();
    ((lists && lists[PJ_KIND]) || []).forEach(v => { const o = pjParse(v); if(o) all.set(o.id, o); });
    all.set('p1', Object.assign(pjDefault(), all.get('p1') || {}, {id:'p1'}));
    PJ.all = all;
    PJ.mem = ((lists && lists[PJM_KIND]) || []).map(pjMemParse).filter(Boolean);
    try{ localStorage.setItem(PJ_CACHE, JSON.stringify({p: (lists && lists[PJ_KIND]) || [], m: (lists && lists[PJM_KIND]) || []})); }catch(e){}
    pjApply();
    try{ window.__reFilterPeople && window.__reFilterPeople(); }catch(e){}
    /* عضو پروژهٔ فعلی نیست (یا پروژه حذف شده): برگشت به پروژه‌ای که عضوش است.
       در حالت «مشاهده به‌جای کاربر» هرگز جابه‌جا نمی‌شود (وگرنه پروژهٔ خود مدیر عوض می‌شد و بیرون می‌افتاد) */
    pjGateCheck();
  }

  /* ====== راه ورود به پروژه‌ها ======
     پروژهٔ اصلی عضویت جدا ندارد (حساب‌های قدیمی همه عضوش‌اند). ولی حسابی که برای پروژهٔ دیگری دعوت/ساخته شده و در پروژهٔ اصلی سمتی ندارد
     (مثلاً طراح بیرونی فقط همان پروژه) نباید پروژهٔ اصلی را ببیند. همین قاعده روی سرور هم هست (project_gate.sql). */
  /* «حساب پروژه‌ای»: فقط حسابی که برای پروژهٔ دیگری ساخته شده (افزودن عضو در همان پروژه) صریحاً علامت می‌خورد و پروژهٔ اصلی را نمی‌بیند. */
  const P1X_K = 'حساب پروژه‌ای'; let P1X = new Set();
  window.p1xLoad = lists => { P1X = new Set(((lists && lists[P1X_K]) || []).map(v => nameKey(String(v)))); };
  window.p1xSet = async (name, on) => { if(on) await supaFetchRaw('lists', {method: 'POST', headers: {'Prefer': 'resolution=ignore-duplicates'}, body: [{kind: P1X_K, value: name, project_id: '*'}]});
    else await listsDel(P1X_K, {eq: name}, 1); on ? P1X.add(nameKey(name)) : P1X.delete(nameKey(name)); };
  /* حساب‌هایی که پیش از علامت «حساب پروژه‌ای» برای پروژهٔ دیگری ساخته شده‌اند (بی‌سمت در پروژهٔ اصلی و عضو فعال پروژهٔ دیگر)
     یک بار توسط ادمین در پروژهٔ اصلی علامت می‌خورند تا هم در فهرست‌ها و هم در سرور (pm_project) از پروژهٔ اصلی جدا شوند */
  window.p1xAuto = async function(){ try{ if(window.__realUser || !PJ || PJ.cur !== 'p1' || !isAdminUser() || window.__p1xAutoDone) return 0; window.__p1xAutoDone = 1;
      const L = (window.__peopleAll || []).filter(p => p && p.name && !String(p.role || '').trim() && !p.pending && !P1X.has(nameKey(p.name))).filter(p => { try{ return !isAdminName(p.name); }catch(e){ return true; } })
        .filter(p => PJ.mem.some(m => m.pid !== 'p1' && nameKey(m.name) === nameKey(p.name) && m.state === PJ_ST_ON));
      for(const p of L){ await window.p1xSet(p.name, true); }
      if(L.length){ try{ window.__reFilterPeople && window.__reFilterPeople(); }catch(e){} try{ shrToast(toFa(L.length) + ' حساب پروژه‌های دیگر از فهرست پروژهٔ اصلی جدا شد'); }catch(e){} }
      return L.length; }catch(e){ return 0; } };
  setTimeout(() => { try{ window.p1xAuto(); }catch(e){} }, 14000);
  /* نشت پروژهٔ اصلی — کسی که در پروژهٔ دیگری عضو/دعوت‌شده است و در پروژهٔ اصلی نه سمت دارد نه عضویت، پروژهٔ اصلی را نمی‌بیند
     (بی‌نیاز به علامت دستی «حساب پروژه‌ای»؛ همین قاعده در pm_project سرور). پیش از رسیدن فهرست اعضا: null (نامعلوم) */
  function pjP1Me(){ const me = activeUserName(); if(!me) return true; try{ if(isAdminUser() || isAdminName(me)) return true; }catch(e){}
    const k = nameKey(me); if(P1X.has(k)) return false;
    const mine = PJ.mem.filter(m => nameKey(m.name) === k);
    if(mine.some(m => m.pid === 'p1' && m.state === PJ_ST_ON)) return true;
    if(mine.some(m => m.pid !== 'p1' && (m.state === PJ_ST_ON || m.state === PJ_ST_INV))){
      const PL = window.__peopleAll || (typeof peopleRows !== 'undefined' ? peopleRows : []) || [], P = PL.find(x => x && nameKey(x.name) === k);
      if(!P) return PL.length ? false : null; if(!String(P.role || '').trim()) return false; }
    return true; }
  window.pjP1Me = pjP1Me;
  let pjGateT = 0;
  function pjGateCheck(){
    clearTimeout(pjGateT);
    if(window.__realUser || !activeUserName() || !PJ.mem.length) return;
    if(PJ.cur !== 'p1'){ if(!pjMine().some(p => p.id === PJ.cur)) pjSwitch(pjP1Me() === false ? ((pjMine()[0] || {}).id || 'p1') : 'p1', true); return; }
    const ok = pjP1Me(); if(ok === null){ pjGateT = setTimeout(pjGateCheck, 1200); return; } if(ok) return;
    const L = pjMine().filter(p => p.id !== 'p1'); if(L.length){ pjSwitch(L[0].id, true); return; }
    pjGateShow();
  }
  /* هیچ پروژهٔ فعالی ندارد (فقط دعوت): صفحهٔ انتظار با دعوت‌ها؛ چیزی از پروژهٔ اصلی پیدا نیست */
  function pjGateShow(){
    if(document.getElementById('pjGate')) return;
    const I = pjInvites(); const g = document.createElement('div'); g.id = 'pjGate'; g.setAttribute('role', 'dialog');
    g.innerHTML = '<div class="pjg-b"><b>' + (I.length ? 'به پروژه دعوت شده‌اید' : 'هنوز عضو پروژه‌ای نیستید') + '</b><small>' + (I.length ? 'برای ورود، دعوت را بپذیرید.' : 'وقتی مدیر پروژه شما را دعوت کند، دعوت همین‌جا می‌آید.') + '</small>'
      + I.map(m => '<div class="pjg-r"><span><b>' + esc((PJ.all.get(m.pid) || {}).name || m.pid) + '</b><small>' + esc([m.role || '', m.by ? 'دعوت از ' + m.by : ''].filter(Boolean).join(' · ')) + '</small></span><button type="button" class="mini go" data-pjgok="' + esc(m.pid) + '">پذیرش و ورود</button></div>').join('')
      + '<button type="button" class="pjg-out" data-pjgout="1">خروج از حساب</button></div>';
    document.body.appendChild(g); document.documentElement.classList.add('pj-gated');
    g.addEventListener('click', async e => { const a = e.target.closest('[data-pjgok]'); if(a){ a.disabled = true; const m = pjInvites().find(x => x.pid === a.dataset.pjgok); if(m){ try{ await pjAnswer(m, true); pjSwitch(m.pid, true); }catch(er){ a.disabled = false; showDialog('err', 'انجام نشد', friendlyErr(er)); } } return; }
      if(e.target.closest('[data-pjgout]')){ try{ applyUser(''); }catch(er){} location.reload(); } });
  }
  setTimeout(() => { try{ pjGateCheck(); }catch(e){} }, 2500);
  function pjBoot(){
    try{ const c = JSON.parse(localStorage.getItem(PJ_CACHE) || 'null'); if(c){ const L = {}; L[PJ_KIND] = c.p || []; L[PJM_KIND] = c.m || [];
      const all = new Map(); (L[PJ_KIND]).forEach(v => { const o = pjParse(v); if(o) all.set(o.id, o); });
      all.set('p1', Object.assign(pjDefault(), all.get('p1') || {}, {id:'p1'})); PJ.all = all; PJ.mem = L[PJM_KIND].map(pjMemParse).filter(Boolean); } }catch(e){}
    if(!PJ.all.size) PJ.all.set('p1', pjDefault());
    try{ PJ.col = sessionStorage.getItem('siteLogM.pjCol') === '1' ? true : sessionStorage.getItem('siteLogM.pjCol') === '0' ? false : null; }catch(e){}
    pjApply();
  }
  const pjCur = () => PJ.all.get(PJ.cur) || PJ.all.get('p1') || pjDefault();
  window.pjReapply = () => { try{ const b = Array.from(PJ_OFF || []).join(); pjOffCalc(pjCur()); if(b !== Array.from(PJ_OFF).join()){ try{ window.syncKindCaps && window.syncKindCaps(); }catch(e){} try{ window.homeRefresh && window.homeRefresh(); }catch(e){} } }catch(e){} };
  window.pjCur = pjCur; window.pjAllList = () => Array.from(PJ.all.values());
  /* ثبت مختصات کارگاه از پنجرهٔ هوا (موقعیت فعلی گوشی) */
  window.pjCanEditLoc = () => pjCanEdit();
  window.pjSetLoc = async (lat, lng) => { if(!pjCanEdit()) throw new Error('اجازهٔ ویرایش اطلاعات پروژه را ندارید'); const p = Object.assign({}, pjCur()); if(!p.id) throw new Error('پروژه پیدا نشد');
    p.lat = String(Math.round(lat * 1e5) / 1e5); p.lng = String(Math.round(lng * 1e5) / 1e5); await pjSaveReg(p); };
  function pjMemOf(pid, name){ const k = nameKey(name || ''); return PJ.mem.find(m => m.pid === pid && nameKey(m.name) === k) || null; }
  function pjMine(){
    const me = activeUserName(); const adm = (() => { try{ return isAdminUser(); }catch(e){ return false; } })();
    return Array.from(PJ.all.values()).filter(p => (p.id === 'p1' && (adm || pjP1Me() !== false)) || adm || ((pjMemOf(p.id, me) || {}).state === PJ_ST_ON) || nameKey(p.by || '') === nameKey(me));
  }
  function pjInvites(){ const me = activeUserName(); return PJ.mem.filter(m => nameKey(m.name) === nameKey(me) && m.state === PJ_ST_INV && PJ.all.has(m.pid)); }
  const pjCanEdit = () => { try{ return canAny('pj.edit'); }catch(e){ return false; } };
  const pjCanNew = () => { try{ return canAny('pj.new'); }catch(e){ return false; } };
  /* سمت و سطح هر کس در پروژه‌ای غیر از پروژهٔ اصلی، از دعوتش می‌آید */
  /* عضو پروژهٔ فعلی؟ (پروژهٔ اصلی یا تا وقتی فهرست اعضا نرسیده: همه) */
  /* ====== مدیریت کل (فقط مدیر اصلی): اعضا و واگذاری هر پروژه ====== */
  window.pjSwitchTo = id => pjSwitch(id);
  window.pjMineList = () => pjMine();
  window.pjMembersOf = pid => PJ.mem.filter(m => m.pid === pid).map(m => Object.assign({}, m));
  window.pjMemSet = async (pid, name, patch) => { const old = pjMemOf(pid, name); const m = Object.assign({pid, name, role: '', level: 0, state: PJ_ST_ON, by: activeUserName()}, old || {}, patch || {}); await pjSaveMem(m, old); return m; };
  window.pjMemDel = async (pid, name) => { const old = pjMemOf(pid, name); if(old) await pjSaveMem(null, old); };
  /* واگذاری: شخص در آن پروژه مدیر کامل (سطح ۱) و «مسئول پروژه» ثبت می‌شود؛ اگر حساب دارد همان حساب، دعوت لازم نیست */
  window.pjHandover = async (pid, name, role, level) => { const p = PJ.all.get(pid); if(!p) throw new Error('پروژه پیدا نشد');
    if(pid !== 'p1') await window.pjMemSet(pid, name, {role: role || 'مدیر پروژه', level: level || 1, state: PJ_ST_ON});
    const q = Object.assign({}, p, {owner: name, ownerAt: todayShamsi(), ownerBy: activeUserName()}); await pjSaveReg(q);
    try{ await nudgeTo(name, PJ_INV, 'مدیریت پروژهٔ «' + (p.name || '') + '» به شما سپرده شد', 'از «پروژه‌ها» وارد شوید.', pid); }catch(e){} };
  /* مدیر همان پروژه (عضو فعال با سطح ۱): داخل همان پروژه مثل مدیر سامانه کار می‌کند؛ مدیر اصلی همیشه */
  window.__pjAdm = n => { try{ if(!PJ || PJ.cur === 'p1' || !PJ.mem.length) return false; const m = pjMemOf(PJ.cur, n); return !!(m && m.state === PJ_ST_ON && m.level === 1); }catch(e){ return false; } };
  window.pjInviteCur = async (name, role, level) => { if(!PJ || PJ.cur === 'p1') return; const m = pjMemOf(PJ.cur, name); if(m && m.state === PJ_ST_ON) return; await pjInvite(PJ.cur, name, role || '', level || 0); };
  window.pjMemState = name => { try{ if(!PJ || PJ.cur === 'p1') return 'فعال'; return (pjMemOf(PJ.cur, name) || {}).state || ''; }catch(e){ return ''; } };
  /* سمت در پروژه (دسترسی از همین سمت می‌آید؛ نوع دسترسی دست نمی‌خورد) */
  window.pjSetRole = async (name, role) => { if(!PJ || PJ.cur === 'p1') return false; const m = pjMemOf(PJ.cur, name); if(!m) return false;
    await pjSaveMem(Object.assign({}, m, {role: role || ''}), m); return true; };
  /* سمت/نوع دسترسی در پروژهٔ فعلی؛ کسی که هنوز عضو نیست با همین ثبت عضو فعال می‌شود */
  window.pjScopePatch = async (name, q) => { const m = pjMemOf(PJ.cur, name); const nx = Object.assign({pid: PJ.cur, name, role: '', level: 3, state: PJ_ST_ON, by: activeUserName()}, m || {}, q); await pjSaveMem(nx, m); };
  window.pjAdminsCur = () => { const out = []; try{ ADMIN_USERS.forEach(a => out.push(a)); }catch(e){} try{ if(PJ.cur === 'p1'){ (window.listNamesAll ? window.listNamesAll() : []).forEach(n => { try{ if(isAdminName(n) || (window.canUser && window.canUser(n, 'pj.edit'))) out.push(n); }catch(e){} }); }
      else PJ.mem.forEach(m => { if(m.pid === PJ.cur && m.state === PJ_ST_ON && m.level >= 1 && m.level <= 2) out.push(m.name); }); }catch(e){} const sn = new Set(); return out.filter(n => { const k = nameKey(n); if(sn.has(k)) return false; sn.add(k); return true; }); };
  /* یکی کردن دو حساب: عضویت‌های پروژهٔ حساب کنار گذاشته‌شده به حساب اصلی منتقل می‌شود */
  window.pjMoveMember = async (from, to) => { for(const m of PJ.mem.filter(x => nameKey(x.name) === nameKey(from))){ if(!pjMemOf(m.pid, to)) await pjSaveMem(Object.assign({}, m, {name: to}), null); await pjSaveMem(null, m); } };
  window.__pjScoped = () => { try{ return !!(PJ && PJ.cur !== 'p1' && PJ.mem.length); }catch(e){ return false; } };
  window.__pjMemN = () => { try{ return PJ.mem.length; }catch(e){ return 0; } };
  /* پروژهٔ اصلی عضویت جدا ندارد (همهٔ حساب‌های قدیمی عضوش‌اند)؛ ولی حسابی که برای پروژهٔ دیگری ساخته/دعوت شده و در پروژهٔ اصلی سمتی ندارد، به این پروژه نشت نمی‌کند */
  const pjP1Ok = name => { try{ if(!PJ.mem.length) return true; const k = nameKey(name); if(k === nameKey(activeUserName() || '')) return true; try{ if(ADMIN_USERS.some(a => nameKey(a) === k)) return true; }catch(e){}
      return !P1X.has(k); }catch(e){ return true; } };
  window.__pjPeopleOk = name => { try{ if(PJ && PJ.cur === 'p1') return pjP1Ok(name); if(!PJ || !PJ.mem.length) return nameKey(name) === nameKey(activeUserName() || ''); const m = pjMemOf(PJ.cur, name); return !!(m && (m.state === PJ_ST_ON || m.state === PJ_ST_INV)); }catch(e){ return true; } };
  function pjRoleOf(name){
    if(!PJ || PJ.cur === 'p1' || !PJ.mem.length) return '';
    const m = pjMemOf(PJ.cur, name); return m && (m.state === PJ_ST_ON || m.state === PJ_ST_INV) ? m.role : '';
  }
  function pjLevelOf(name){
    if(!PJ || PJ.cur === 'p1' || !PJ.mem.length) return 0;
    const m = pjMemOf(PJ.cur, name); return m && m.state === PJ_ST_ON && m.level >= 1 && m.level <= 9 ? m.level : 0;
  }
  function pjOffCalc(p){
    const off = new Set();
    const dz = pjDzOf(p), M0 = (p.mods && typeof p.mods === 'object') ? p.mods : {};
    PJ_MODS.forEach(m => { if(M0[m.k] === false || (dz && M0[m.k] !== true && PJ_DZ_OFF.indexOf(m.k) !== -1)) m.p.forEach(k => off.add(k)); });
    PJ_OFF = off;
    try{ document.documentElement.classList.toggle('pj-dz', dz); }catch(e){}
  }
  function pjApply(){
    const p = pjCur();
    /* بخش‌های خاموش این پروژه: همهٔ اجازه‌هایشان بسته می‌شود (حتی برای ادمین) */
    pjOffCalc(p);
    /* طبقات پروژه */
    const F = pjBuildingFrom(p) || (Array.isArray(p.floors) && p.floors.length ? p.floors : []);
    setTimeout(() => { try{ window.slRefreshAll && window.slRefreshAll(); }catch(e){} }, 0);
    /* فهرست محل: از طبقات و واحدهای همین پروژه (و فضاهای تعریف‌شده)، نه مقدار ثابت */
    setTimeout(() => { try{ const dl = document.getElementById('zoneList'); if(!dl) return; const have = new Set(Array.from(dl.options).map(o => o.value)), add = v => { v = String(v || '').trim(); if(v && !have.has(v)){ have.add(v); const o = document.createElement('option'); o.value = v; dl.appendChild(o); } };
      BUILDING.forEach(f => { add(f.label || f.key); (f.units || []).forEach(add); }); try{ (window.spZonesAll ? window.spZonesAll() : []).forEach(add); }catch(e){} }catch(e){} }, 50);
    BUILDING.length = 0; F.forEach(f => BUILDING.push({key: String(f.key), label: f.label || String(f.key), units: (f.units || []).slice(), blk: f.blk || undefined, kind: f.kind || undefined}));
    FACADE_KEYS.length = 0;
    if(Array.isArray(p.fac) && p.fac.length) p.fac.forEach(k => FACADE_KEYS.push(String(k)));
    else F.forEach(f => { if(!f.kind || f.kind === 'tech') FACADE_KEYS.push(String(f.key)); });
    /* نام پروژه در سربرگ، فرم‌ها و صفحهٔ ورود */
    const nm = p.name || 'پروژه';
    /* صفحهٔ ورود نام هیچ پروژه‌ای را نشان نمی‌دهد (پیش از ورود معلوم نیست کاربر عضو کدام پروژه است) */
    ['brandProject', 'navProject'].forEach(id => { const el = document.getElementById(id); if(el) el.textContent = nm; });
    /* فیلد «پروژه» در ثبت گزارش و گزارش‌ها همیشه همین پروژه است */
    ['projectName', 'wrkProject', 'viewProject'].forEach(id => { const el = document.getElementById(id); if(el){ el.value = nm; el.readOnly = true; el.classList.add('pj-fixed'); el.removeAttribute('data-list'); } });
    try{ document.title = String(nm || '').trim() || 'سامانهٔ پروژه'; }catch(e){}   /* عنوان زبانه فقط نام پروژه */
    document.documentElement.dataset.pj = PJ.cur;
  }
  async function pjProbe(){
    if(PJ.col !== null) return PJ.col;
    try{ await supaFetchRaw('lists?select=project_id&limit=1'); PJ.col = true; }
    catch(e){ PJ.col = (e && e.status === 400) ? false : null; }
    try{ if(PJ.col !== null) sessionStorage.setItem('siteLogM.pjCol', PJ.col ? '1' : '0'); }catch(e){}
    return PJ.col;
  }
  /* داده‌های محلیِ مخصوص یک پروژه که با عوض شدن پروژه باید از نو خوانده شوند */
  const PJ_DROP = /^siteLogM\.(contractors|engineers|zones|skills|machines|ctrContacts|partyLinks|ctrSplits|ctrReg|contractSubjects|contractParties|contractNos|allTbl|mx|kx|cend|cbh|subs|admPlace|digest\.|skReg|feedSeen|deckSeen|notifSeen|people|amd$|rvc$|ptyCol$)/;
  async function pjSwitch(id, silent){
    if(id === PJ.cur && !silent) return;
    /* جابه‌جایی دستی پروژه در حالت «مشاهده به‌جای کاربر»: مشاهده تمام می‌شود و مدیر با حساب خودش وارد پروژهٔ تازه می‌شود */
    if(!silent && window.__realUser){ try{ sessionStorage.removeItem('siteLogM.viewAs'); sessionStorage.removeItem('siteLogM.viewAsPj'); }catch(e){} }
    if(id !== 'p1' && !silent){
      const col = await pjProbe();
      if(col !== true){
        showDialog('warn', 'جداسازی پروژه‌ها هنوز روشن نیست', pjCanNew()
          ? 'برای ورود به پروژه‌ای غیر از پروژهٔ اصلی، یک بار فایل project.sql را در Supabase ← SQL Editor اجرا کنید تا داده‌های هر پروژه جدا شود. تا آن موقع می‌توانید اطلاعات، بخش‌ها و اعضای این پروژه را از همین‌جا آماده کنید.'
          : 'ورود به این پروژه هنوز آماده نیست؛ ادمین سامانه باید آن را راه‌اندازی کند.');
        return;
      }
      try{ const ob = JSON.parse(localStorage.getItem('siteLogM.outbox.v1') || '[]'); if(Array.isArray(ob) && ob.length){ showDialog('warn', 'چند مورد هنوز فرستاده نشده', 'اول بگذارید موارد صف ارسال (بدون اینترنت) فرستاده شوند، بعد پروژه را عوض کنید.'); return; } }catch(e){}
    }
    try{
      /* پیش‌نویس گزارش هر پروژه جدا نگه داشته می‌شود */
      const d = localStorage.getItem('siteLogM.draft.v1');
      if(d) localStorage.setItem('siteLogM.draft.v1@' + PJ.cur, d); else localStorage.removeItem('siteLogM.draft.v1@' + PJ.cur);
      const nd = localStorage.getItem('siteLogM.draft.v1@' + id);
      if(nd) localStorage.setItem('siteLogM.draft.v1', nd); else localStorage.removeItem('siteLogM.draft.v1');
      Object.keys(localStorage).forEach(k => { if(PJ_DROP.test(k)) localStorage.removeItem(k); });
      localStorage.setItem(PJ_LS, id);
    }catch(e){}
    PJ.cur = id;
    try{ document.documentElement.classList.add('pj-going'); }catch(e){}
    location.reload();
  }
  /* ---- ذخیره ---- */
  async function pjSaveReg(p){
    const o = Object.assign({}, p); const id = o.id; delete o.id;
    const v = id + PJ_SEP + JSON.stringify(o);
    await listsDel(PJ_KIND, {like: id + PJ_SEP + '*'});
    await supaFetch('lists', {method:'POST', body:[{kind: PJ_KIND, value: v}]});
    PJ.all.set(id, Object.assign({}, o, {id}));
    pjCacheWrite(); if(id === PJ.cur) pjApply();
  }
  /* طبقات و مشخصات پروژهٔ اصلی از دادهٔ اولیه — فقط آنچه در سرور خالی است */
  window.pjSeedP1 = async D => {
    let raw = null; try{ raw = Array.from(PJ.all.values()).find(p => p.id === 'p1') || null; }catch(e){}
    const o = Object.assign(pjDefault(), raw || {}, {id: 'p1'}); let ch = false;
    if(!(Array.isArray(o.floors) && o.floors.length) && Array.isArray(D.floors) && D.floors.length){ o.floors = D.floors; ch = true; }
    if(!(Array.isArray(o.fac) && o.fac.length) && Array.isArray(D.facade) && D.facade.length){ o.fac = D.facade; ch = true; }
    const P = D.project || {};
    if((!o.name || o.name === pjDefault().name) && P.name){ o.name = P.name; ch = true; }
    ['type', 'status'].forEach(k => { if(!o[k] && P[k]){ o[k] = P[k]; ch = true; } });
    if(ch) await pjSaveReg(o);
  };
  async function pjSaveMem(m, old){
    if(old) await listsDel(PJM_KIND, {eq: old.raw});
    if(m){ const v = pjMemVal(m); await supaFetch('lists', {method:'POST', body:[{kind: PJM_KIND, value: v}]}); m.raw = v; }
    PJ.mem = PJ.mem.filter(x => x !== old && !(m && x.pid === m.pid && nameKey(x.name) === nameKey(m.name)));
    if(m) PJ.mem.push(m);
    pjCacheWrite();
  }
  function pjCacheWrite(){
    try{ localStorage.setItem(PJ_CACHE, JSON.stringify({p: Array.from(PJ.all.values()).map(p => { const o = Object.assign({}, p); delete o.id; return p.id + PJ_SEP + JSON.stringify(o); }), m: PJ.mem.map(pjMemVal)})); }catch(e){}
  }
  async function pjInvite(pid, name, role, level){
    const p = PJ.all.get(pid); if(!p || !name) return;
    const me = activeUserName();
    const old = pjMemOf(pid, name);
    await pjSaveMem({pid, name, role, level, state: PJ_ST_INV, by: me}, old);
    try{ await nudgeTo(name, PJ_INV, 'دعوت به پروژهٔ «' + (p.name || '') + '»', (role ? 'با سمت ' + role + '. ' : '') + 'برای پذیرش، از «پروژه‌ها» دعوت را تأیید کنید.', pid, {from: me}); }catch(e){}
  }
  async function pjAnswer(m, ok){
    const me = activeUserName();
    try{ await supaFetch('rpc/pm_pj_accept', {method:'POST', body:{p_project: m.pid, p_ok: !!ok}});
      const nm = Object.assign({}, m, {state: ok ? PJ_ST_ON : PJ_ST_NO}); nm.raw = pjMemVal(nm); PJ.mem = PJ.mem.filter(x => x !== m); PJ.mem.push(nm); pjCacheWrite(); }
    catch(e){ await pjSaveMem(Object.assign({}, m, {state: ok ? PJ_ST_ON : PJ_ST_NO}), m); }
    try{ if(m.by) await nudgeTo(m.by, PJ_ACC, (ok ? 'دعوت پذیرفته شد: ' : 'دعوت رد شد: ') + ((PJ.all.get(m.pid) || {}).name || ''), me + (ok ? ' به پروژه پیوست.' : ' دعوت را نپذیرفت.'), m.pid, {from: me}); }catch(e){}
  }

  /* ====== پنجرهٔ پروژه‌ها ====== */
  const PJ_I = {
    bld:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20.5h16M6 20.5V5.5l7-2.5v17.5M13 8h5v12.5"/><path d="M9 8h1M9 11.5h1M9 15h1M15.5 11.5h0M15.5 15h0"/></svg>',
    go:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/></svg>',
    ppl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><path d="M15.5 5.6a3 3 0 010 5.8M17.5 14.4c1.6.6 2.6 2.1 3 4.6"/></svg>',
    mod:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><path d="M16.75 14v5.5M14 16.75h5.5"/></svg>',
    doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/></svg>',
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
    mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 7l8 6 8-6"/></svg>',
    img:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/></svg>',
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  const pjSt = {v:'list', pid:'', step:1, draft:null, busy:false};
  function pjModal(){
    let bg = document.getElementById('pjModal');
    if(!bg){
      bg = document.createElement('div'); bg.id = 'pjModal'; bg.className = 'modal-bg pj-bg'; bg.hidden = true;
      bg.innerHTML = '<div class="pj-sh" role="dialog" aria-modal="true" aria-labelledby="pjTitle"><div class="pj-hd"><button type="button" class="pj-bk" data-pjv="list" aria-label="بازگشت" hidden>' + PJ_I.go.replace('M15 6l-6 6 6 6', 'M9 6l6 6-6 6') + '</button><b id="pjTitle">پروژه‌ها</b><button type="button" class="x pj-x" aria-label="بستن">' + PJ_I.x + '</button></div><div class="pj-bd" id="pjBody"></div></div>';
      document.body.appendChild(bg);
      bg.addEventListener('click', pjClick);
      bg.addEventListener('input', pjInput);
      bg.addEventListener('change', pjChange);
    }
    return bg;
  }
  function pjOpen(view, pid){
    const bg = pjModal(); pjSt.v = view || 'list'; pjSt.pid = pid || PJ.cur; pjSt.step = 1;
    bg.hidden = false; pjPaint();
    pjProbe().then(() => { if(!bg.hidden && pjSt.v === 'list') pjPaint(); });
  }
  window.pjOpen = pjOpen;
  /* «ساختمان‌ها و بلوک‌ها» تنها (از فضاها و واحدها یا کدینگ اسناد): همان فرم اطلاعات پروژه، فقط بخش بلوک‌ها */
  window.pjBlkMgr = function(){ pjOpen('info', PJ.cur); const bg = document.getElementById('pjModal'); if(!bg) return; bg.classList.add('pj-fblk');
    if(!bg.__fblkObs){ bg.__fblkObs = new MutationObserver(() => { if(bg.hidden || pjSt.v !== 'info') bg.classList.remove('pj-fblk'); if(bg.hidden) setTimeout(() => { try{ window.spRender && window.spRender(); }catch(e){} }, 120); }); bg.__fblkObs.observe(bg, {attributes: true, attributeFilter: ['hidden']}); }
    setTimeout(() => { const f = bg.querySelector('.pj-blks'); if(f) try{ f.scrollIntoView({block: 'start'}); }catch(e){} }, 60); };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-spblkmgr]'); if(!b) return; e.preventDefault(); e.stopPropagation(); window.pjBlkMgr(); }, true);
  window.pjCoverOf = (p, cls) => pjCoverHtml(p || pjCur(), cls || 'pi-cv');
  /* نام پروژه در سربرگ گوشی در عرض کم بریده می‌شود؛ نام کامل در title */
  try{ uiSync(() => { const t = document.querySelector('.app-head .brand-txt'); if(!t) return; let n = ''; try{ n = (pjCur() || {}).name || ''; }catch(e){} n = n || (t.textContent || '').trim(); if(t.title !== n) t.title = n; }, 2000); }catch(e){}
  /* چیپ پروژه در سربرگ صفحه‌ها (میز کار، اسناد، گزارش‌ها، خانهٔ دسکتاپ): عکس، نام، وضعیت، پیشرفت؛ با کلیک معرفی پروژه */
  window.pjChipHtml = () => {
    let pj = null, n = 0, pg = null; try{ pj = pjCur(); n = pjMine().length; }catch(e){} if(!pj) return '';
    try{ pg = window.pgAllPct ? window.pgAllPct() : null; }catch(e){}
    const sub = [pj.status || '', n > 1 ? toFa(n) + ' پروژه' : ''].filter(Boolean).join(' · ') || 'پروژهٔ فعال';
    return '<button type="button" class="pj-chip" data-pjopen="1" title="معرفی پروژه"><span class="pj-chc">' + pjCoverHtml(pj, 'pj-chv') + '</span><span class="pj-cht"><b>' + esc(pj.name || 'پروژه') + '</b><small>' + esc(sub) + '</small></span>'
      + (pg != null ? '<span class="pj-chg"><i style="width:' + pg + '%"></i></span><em>' + toFa(pg) + '٪</em>' : '')
      + '<span class="pj-chx">' + PJ_I.go.replace('M15 6l-6 6 6 6', 'M6 9l6 6 6-6') + '</span></button>';
  };
  const pjInit = n => esc((String(n || 'پ').trim().replace(/^(پروژه|پروژهٔ)\s+/, '').charAt(0)) || 'پ');
  function pjCoverHtml(p, cls){
    const im = (cls !== 'pi-cv' && p.logo) ? p.logo : ((p.images || [])[p.cover || 0] || p.logo);
    let a = null; try{ a = im ? attachList(im)[0] : null; }catch(e){}
    const ini = '<i>' + pjInit(p.name) + '</i>';
    if(a && a.src === 's3'){ const tk = (a.slot === 2 ? 2 : 1) + ':' + ((cls === 'pi-cv' || cls === 'pj4-cv') ? a.key : (a.thumb || a.key)), now = window.s3SrcNow ? window.s3SrcNow(tk) : '';
      /* نسخهٔ کوچک، و اگر نشانی‌اش در حافظه هست همان لحظه */
      return '<span class="' + cls + ' has">' + ini + (now ? '<img class="att-th" referrerpolicy="no-referrer" src="' + esc(now) + '" alt="">' : '<img class="att-th s3t" referrerpolicy="no-referrer" data-tk="' + esc(tk) + '" alt="">') + '</span>'; }
    if(a && a.url) return '<span class="' + cls + ' has">' + ini + '<img src="' + esc(a.url) + '" alt="" loading="lazy" onerror="this.remove()"></span>';
    return '<span class="' + cls + '"><i>' + pjInit(p.name) + '</i></span>';
  }
  function pjPaint(){
    const body = document.getElementById('pjBody'); if(!body) return;
    const T = {list:'پروژه‌ها', info:'اطلاعات پروژه', mem:'اعضا و دعوت', mods:'بخش‌های پروژه', 'new':'پروژهٔ تازه'};
    document.getElementById('pjTitle').textContent = T[pjSt.v] || 'پروژه‌ها';
    const bk = document.querySelector('#pjModal .pj-bk'); if(bk) bk.hidden = pjSt.v === 'list';
    /* همان صفحه دوباره کشیده شد (افزودن بلوک، طبقه، تصویر…): جای اسکرول حفظ شود؛ صفحهٔ تازه از بالا */
    const same = body.dataset.pv === pjSt.v + '|' + pjSt.pid, sc = [body.scrollTop, (body.closest('.pj-sh') || {}).scrollTop || 0];
    body.innerHTML = pjSt.v === 'info' ? pjInfoHtml() : pjSt.v === 'mem' ? pjMemHtml() : pjSt.v === 'mods' ? pjModsHtml() : pjSt.v === 'new' ? pjNewHtml() : pjListHtml();
    body.dataset.pv = pjSt.v + '|' + pjSt.pid;
    if(same){ body.scrollTop = sc[0]; const sh = body.closest('.pj-sh'); if(sh) sh.scrollTop = sc[1]; } else body.scrollTop = 0;
  }
  /* انتخاب سریع پروژه از کارت خانه */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-pjsw]');
    const old = document.querySelector('.pjsw-pop');
    if(!b){ if(old && !e.target.closest('.pjsw-pop')) old.remove(); return; }
    e.preventDefault(); e.stopPropagation();
    if(old){ old.remove(); return; }
    const pop = pjswBuild();
    const sec = b.closest('.pj4') || document.body; pop.removeAttribute('style'); sec.appendChild(pop);
    if(sec === document.body){ const r = b.getBoundingClientRect(), W = window.innerWidth;
      Object.assign(pop.style, {position:'fixed', zIndex:'95', insetInlineEnd:'auto', right:'auto', top:Math.min(r.bottom + 8, window.innerHeight - 200) + 'px',
        left:Math.max(8, Math.min(r.right - 300, W - 308)) + 'px', width:'300px'}); }
  }, true);
  /* فهرست عوض کردن پروژه یک بار ساخته و دوباره به کار می‌رود (عکس‌ها دوباره بار و رمزگشایی نمی‌شوند)؛ پیش از باز شدن هم در پس‌زمینه آماده می‌شود */
  const PSW = {sig: '', el: null};
  function pjswBuild(){
    const L = pjMine(), cur = PJ.cur, sig = cur + '|' + L.map(p => p.id + ':' + (p.name || '') + ':' + (p.status || '') + ':' + (p.city || '') + ':' + JSON.stringify([p.logo || '', p.cover || 0, (p.images || [])[p.cover || 0] || ''])).join('|');
    if(PSW.el && PSW.sig === sig) return PSW.el;
    const pop = document.createElement('div'); pop.className = 'pjsw-pop';
    pop.innerHTML = '<div class="pjsw-h"><b>انتخاب پروژه</b><small>' + toFa(L.length) + ' پروژه</small></div>'
      + L.map(p => '<button type="button" data-pjgo="' + esc(p.id) + '" class="' + (p.id === cur ? 'on' : '') + '">' + pjCoverHtml(p, 'pjsw-cv') + '<span><b>' + esc(p.name || 'پروژه') + '</b><small>' + esc([p.status, p.city].filter(Boolean).join(' · ')) + '</small></span>' + (p.id === cur ? '<i>✓</i>' : '') + '</button>').join('')
      + '<button type="button" class="pjsw-all" data-pjopen="1">همهٔ پروژه‌ها و تنظیمات</button>';
    pop.addEventListener('click', ev => { const g = ev.target.closest('[data-pjgo]');
      if(g){ ev.stopPropagation(); pop.remove(); if(g.dataset.pjgo !== PJ.cur) pjSwitch(g.dataset.pjgo); return; }
      if(ev.target.closest('[data-pjopen]')) setTimeout(() => pop.remove(), 0); });
    /* عکس‌های بی‌نشانی (s3t) را همین حالا در صف بگذار و آماده‌ها را از پیش رمزگشایی کن */
    pop.querySelectorAll('img').forEach(i => { try{ if(i.classList.contains('s3t') && window.s3ThumbWatch) window.s3ThumbWatch(i); else if(i.decode && i.getAttribute('src')) i.decode().catch(() => {}); }catch(e){} });
    PSW.sig = sig; PSW.el = pop; return pop;
  }
  setTimeout(() => { const run = () => { try{ if(pjMine().length > 1) pjswBuild(); }catch(e){} }; if(window.requestIdleCallback) requestIdleCallback(run, {timeout: 4000}); else run(); }, 2500);
  function pjListHtml(){
    const cur = pjCur(), mine = pjMine(), inv = pjInvites(), me = activeUserName();
    const facts = [cur.status, cur.city, cur.type].filter(Boolean).map(esc).join(' · ');
    const pr = Math.max(0, Math.min(100, parseFloat(toEn(String(cur.progress || ''))) || 0));
    let h = '<section class="pj-cur">' + pjCoverHtml(cur, 'pj-cv')
      + '<div class="pj-ct"><small>پروژهٔ فعلی</small><b>' + esc(cur.name || '') + '</b>' + (facts ? '<span>' + facts + '</span>' : '')
      + (pr ? '<span class="pj-pr" style="--p:' + pr + '"><i></i><u>' + toFa(Math.round(pr)) + '٪ پیشرفت</u></span>' : '') + '</div></section>'
      + '<div class="pj-acts">'
      + '<button type="button" data-pjrep="1">' + PJ_I.doc + '<span>معرفی پروژه</span></button>'
      + (pjCanEdit() ? '<button type="button" data-pjv="info" data-pid="' + esc(cur.id) + '">' + PJ_I.info + '<span>اطلاعات</span></button>'
        + '<button type="button" data-pjv="mem" data-pid="' + esc(cur.id) + '">' + PJ_I.ppl + '<span>اعضا</span></button>'
        + '<button type="button" data-pjv="mods" data-pid="' + esc(cur.id) + '">' + PJ_I.mod + '<span>بخش‌ها</span></button>' : '')
      + '</div>';
    if(inv.length) h += '<div class="pj-sh2">دعوت‌های شما</div><div class="pj-list">' + inv.map(m => { const p = PJ.all.get(m.pid);
      return '<div class="pj-row inv">' + pjCoverHtml(p, 'pj-av') + '<span class="pj-rx"><b>' + esc(p.name || '') + '</b><small>' + (m.role ? 'سمت: ' + esc(m.role) : 'دعوت به پروژه') + (m.by ? ' · از ' + esc(m.by) : '') + '</small></span>'
        + '<span class="pj-ib"><button type="button" class="pj-yes" data-pjacc="' + esc(m.pid) + '">پذیرش</button><button type="button" class="pj-no" data-pjrej="' + esc(m.pid) + '">رد</button></span></div>'; }).join('') + '</div>';
    h += '<div class="pj-sh2">پروژه‌های من<em>' + toFa(mine.length) + '</em></div><div class="pj-list">' + mine.map(p => {
      const m = pjMemOf(p.id, me), on = p.id === PJ.cur;
      const sub = [p.status, m && m.role ? 'سمت شما: ' + m.role : '', p.city].filter(Boolean).map(esc).join(' · ');
      return '<button type="button" class="pj-row' + (on ? ' on' : '') + '" data-pjgo="' + esc(p.id) + '">' + pjCoverHtml(p, 'pj-av') + '<span class="pj-rx"><b>' + esc(p.name || '') + '</b><small>' + (sub || 'پروژهٔ ساختمانی') + '</small></span>'
        + (on ? '<span class="pj-on">' + PJ_I.ok + 'فعلی</span>' : '<span class="pj-gt">ورود' + PJ_I.go + '</span>') + '</button>'
        + (!on && pjCanEdit() ? '<div class="pj-sub"><button type="button" data-pjv="info" data-pid="' + esc(p.id) + '">اطلاعات</button><button type="button" data-pjv="mem" data-pid="' + esc(p.id) + '">اعضا</button><button type="button" data-pjv="mods" data-pid="' + esc(p.id) + '">بخش‌ها</button></div>' : '');
    }).join('') + '</div>';
    if(pjCanNew()) h += '<button type="button" class="pj-new" data-pjv="new">' + PJ_I.plus + '<span><b>پروژهٔ تازه</b><small>نوع پروژه، بخش‌های لازم و اطلاعات پایه را می‌پرسد</small></span></button>';
    if(pjCanNew() && PJ.col === false) h += '<div class="pj-note"><b>جداسازی داده‌های پروژه‌ها هنوز روشن نیست</b><span>برای کار هم‌زمان روی چند پروژه، فایل <code>project.sql</code> را یک بار در Supabase ← SQL Editor اجرا کنید. داده‌های فعلی در «' + esc(PJ.all.get('p1').name) + '» می‌مانند و هر پروژه فقط برای اعضایش دیده می‌شود.</span></div>';
    return h;
  }
  /* ---- فرم اطلاعات ---- */
  /* از طبقات و فضاها: تعداد طبقه، زیرزمین، واحد و تیپ‌ها */
  function pjAuto(){
    const F = (typeof BUILDING !== 'undefined' ? BUILDING : []);
    const dn = F.filter(f => /^B\d+$/i.test(f.key)).length, up = F.filter(f => /^\d+$/.test(f.key)).length + (F.some(f => f.key === 'GF') ? 1 : 0);
    const units = F.reduce((t, f) => t + (f.units || []).length, 0);
    let types = ''; try{ const T = new Map(); sp.units.forEach(o => { const t = (o && (o.ty || o.tp)) || ''; if(t) T.set(t, (T.get(t) || 0) + 1); }); types = Array.from(T.entries()).sort((a, b) => b[1] - a[1]).map(([t, n]) => t + ' (' + toFa(n) + ')').join('، '); }catch(e){}
    return {up, dn, units, types};
  }
  /* هر فیلد عوامل پروژه فهرست مناسب خودش را دارد */
  const PJ_FL = {employer: 'emp', investor: 'own', consultant: 'cons', supervisor: 'cons', architect: 'cons', structEng: 'cons', mepEng: 'cons', contractor: 'ctr', facadeCo: 'ctr', elevCo: 'ctr', pm: 'usr', site: 'usr'};
  function pjFieldHtml(f, v){
    const val = v == null ? '' : String(v);
    /* خالی؟ مقدار خواندنی از طبقات و فضاها راهنمای خانه می‌شود */
    if(f.auto && !val){ let a = ''; try{ a = f.auto(); }catch(e){} if(a) f = Object.assign({}, f, {ph: 'خودکار از فضاها: ' + (typeof a === 'number' ? toFa(a) : a)}); }
    const id = 'pjf_' + f.k;
    let inp;
    if(f.multi){
      const L = pjArr(v);
      inp = '<div class="pj-tags" data-pjtags="' + f.k + '" data-pname="1">' + L.map(n => '<span class="pj-tag" data-v="' + esc(n) + '">' + (pjIsPerson(n) ? avatarHtml(n, 'xs', true) : '') + '<b>' + esc(n) + '</b><button type="button" data-pjtagrm="1" aria-label="برداشتن">×</button></span>').join('')
        + '<input type="text" class="pj-tagin" data-list="' + (PJ_FL[f.k] ? 'pjPN_' + PJ_FL[f.k] : 'pjPartyNames') + '" placeholder="' + (L.length ? 'نفر دیگر…' : 'نام را بنویسید یا از فهرست انتخاب کنید') + '" autocomplete="off"></div>';
      return '<label class="pj-fl w2"><span>' + f.t + (L.length > 1 ? ' <em class="pj-tn">' + toFa(L.length) + '</em>' : '') + '</span>' + inp + '</label>';
    }
    /* نوع پروژه و وضعیت فعلی: یک دکمهٔ جمع‌وجور (مثل فهرست کشویی) که پنل گروه‌بندی‌شده باز می‌کند؛ وضعیت با نوار مراحل طراحی ← اجرا ← تحویل */
    if(f.k === 'type' || f.k === 'status'){
      const G = f.k === 'type' ? PJ_TYPE_G.map(g => [g[0], '', g[1]]) : PJ_STATUS_G.map(g => [g[0] || 'سایر', g[1], g[2].map(x => [x[0], x[0]])]);
      const gi = G.findIndex(g => g[2].some(x => x[0] === val)), gk = f.k === 'status' ? (gi >= 0 ? G[gi][1] : (pjStPhase(val) ? (/^design/.test(pjStPhase(val)) ? 'design' : pjStPhase(val) === 'handover' ? 'handover' : 'build') : '')) : '';
      const steps = f.k === 'status' ? '<span class="pj-stp">' + [['design', 'طراحی'], ['build', 'اجرا'], ['handover', 'تحویل']].map(([k, t], n, A) => { const cur = A.findIndex(a => a[0] === gk); return '<i class="' + (k === gk ? 'on st-' + k : cur > n ? 'done' : '') + '">' + t + '</i>'; }).join('') + '</span>' : '';
      return '<div class="pj-fl pj-pk pj-pk-' + f.k + '"><span>' + f.t + '</span><input type="hidden" data-pjf="' + f.k + '" value="' + esc(val) + '">'
        + '<button type="button" class="pj-pkb' + (gk ? ' st-' + gk : '') + '" data-pjpkb="1" aria-haspopup="listbox"><b>' + esc(val || 'انتخاب کنید') + '</b>' + (gi >= 0 && f.k === 'type' ? '<small>' + esc(G[gi][0]) + '</small>' : '') + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button>' + steps
        + '<div class="pj-pkp" hidden>' + G.map(g => '<div class="pj-pkr' + (g[1] ? ' st-' + g[1] : '') + '"><u>' + esc(g[0]) + '</u><div>' + g[2].map(x => '<button type="button" class="' + (x[0] === val ? 'on' : '') + '" data-pjpk="' + f.k + '" data-v="' + esc(x[0]) + '">' + esc(x[1]) + '</button>').join('') + '</div></div>').join('') + '</div></div>';
    }
    if(f.opt) inp = '<select id="' + id + '" data-pjf="' + f.k + '"><option value="">—</option>' + f.opt.concat(val && f.opt.indexOf(val) === -1 ? [val] : []).map(o => '<option' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>';
    else if(f.area) inp = '<textarea id="' + id + '" data-pjf="' + f.k + '" rows="3">' + esc(val) + '</textarea>';
    else inp = '<input id="' + id + '" type="text" data-pjf="' + f.k + '"' + (f.dl ? ' data-list="' + f.dl + '" autocomplete="off"' : '') + (f.date ? ' class="date-in" inputmode="none" autocomplete="off"' : '') + (f.num ? ' inputmode="decimal" dir="ltr"' : '') + ' value="' + esc(f.money && val ? toFa(Number(toEn(val)).toLocaleString('en')) : (f.num ? toFa(val) : val)) + '"' + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + '>';
    return '<label class="pj-fl' + (f.w === 2 ? ' w2' : '') + '"><span>' + f.t + (f.req ? ' <i>*</i>' : '') + '</span>' + inp + '</label>';
  }
  /* فهرست نام‌ها: رشتهٔ قدیمی («الف، ب») یا آرایه */
  /* همهٔ پروژه‌های یک طرف: از عوامل اطلاعات هر پروژه (کارفرما، مالک، مشاور، پیمانکار، …) و عضویت کاربران */
  window.pjOfParty = function(name){
    const nk = nameKey(name || ''); let alias = new Set([nk]); try{ (window.ctrNamesOf ? window.ctrNamesOf(name) : []).forEach(n => alias.add(nameKey(n))); }catch(e){}
    /* فقط نام یکسان یا املای ثبت‌شدهٔ همان طرف — شباهت تقریبی («محمودی» زیرمجموعهٔ «حسین محمودی») «محسن محمودی» را هم یکی می‌کرد */
    const same = v => alias.has(nameKey(v));
    const lab = {}; PJ_F.forEach(g => g.f.forEach(f => { if(f.multi) lab[f.k] = f.t; }));
    const out = [];
    PJ.all.forEach((p, id) => { const R = [];
      Object.keys(lab).forEach(k => { if(pjArr(p[k]).some(same)) R.push(lab[k]); });
      ((p.seed && p.seed.pty) || []).forEach(x => { if(x && x.n && same(x.n)) R.push(x.d || 'طرف پروژه'); });
      const m = PJ.mem.find(x => x.pid === id && same(x.name) && x.state !== PJ_ST_NO); if(m) R.push(m.role ? 'عضو: ' + m.role : 'عضو پروژه');
      if(R.length) out.push({id, p, roles: Array.from(new Set(R)), cur: id === PJ.cur}); });
    return out.sort((a, b) => (b.cur ? 1 : 0) - (a.cur ? 1 : 0) || String(a.p.name || '').localeCompare(String(b.p.name || ''), 'fa'));
  };
  window.pjOfPartyHtml = function(name){ try{
    const L = window.pjOfParty(name); if(!L.length) return '';
    return '<section class="ctg pjp"><div class="ctg-h"><b>پروژه‌های این طرف</b><em>' + toFa(L.length) + '</em></div><div class="pjp-l">'
      + L.map(x => '<button type="button" class="pjp-c' + (x.cur ? ' cur' : '') + '"' + (x.cur ? ' disabled' : ' data-pjpgo="' + esc(x.id) + '"') + '><span class="pjp-av" style="--h:' + (function(){ try{ return pjHue(x.id); }catch(e){ return 205; } })() + '">' + esc(String(x.p.name || '؟').trim().charAt(0)) + '</span>'
        + '<span class="pjp-t"><b>' + esc(x.p.name || 'پروژه') + (x.cur ? ' <i>همین پروژه</i>' : '') + '</b><small>' + esc([x.p.status, x.p.city].filter(Boolean).join(' · ')) + '</small><span class="pjp-r">' + x.roles.map(r => '<u>' + esc(r) + '</u>').join('') + '</span></span>'
        + (x.cur ? '' : '<em class="pjp-go">ورود ›</em>') + '</button>').join('') + '</div></section>';
  }catch(e){ return ''; } };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pjpgo]'); if(!b) return; e.preventDefault();
    try{ document.getElementById('ctProfModal') && document.getElementById('ctProfModal').remove(); }catch(er){} pjSwitch(b.dataset.pjpgo); });
  function pjArr(v){ if(Array.isArray(v)) return v.filter(Boolean); return String(v || '').split(/\s*[،,]\s*/).map(x => x.trim()).filter(Boolean); }
  window.pjArr = pjArr;
  function pjIsPerson(n){ try{ return listNames().some(x => nameKey(x) === nameKey(n)); }catch(e){ return false; } }
  /* نام شخص: اگر در سامانه (کاربران، پرونده‌ها، فهرست پیمانکاران) هست پذیرفته است؛
     نام تازه دست‌کم دو بخش (نام و نام خانوادگی) لازم دارد تا بعداً با هم‌نام‌ها قاطی نشود */
  function personNameIssue(n){
    n = String(n || '').trim(); if(!n) return 'خالی';
    const k = nameKey(n);
    try{ if(listNames().some(x => nameKey(x) === k)) return ''; }catch(e){}
    try{ if(ctrContactOf(n)) return ''; }catch(e){}
    try{ const dl = document.getElementById('contractorList'); if(dl && Array.from(dl.options).some(o => nameKey(o.value) === k)) return ''; }catch(e){}
    const words = n.replace(/[()«»"']/g, ' ').split(/[\s\u200c]+/).filter(w => w.length > 1);
    return words.length >= 2 ? '' : 'نام و نام خانوادگی';
  }
  window.personNameIssue = personNameIssue;
  /* افراد «اطلاعات پروژه» با نقش‌شان در نیروی انسانی */
  function pjPartyPeople(){
    const p = (typeof PJ !== 'undefined' && PJ.all.get(PJ.cur)) || {}, out = [], seen = new Set();
    [['employer', 'emp'], ['investor', 'own'], ['consultant', 'cons'], ['supervisor', 'cons'], ['contractor', 'ctr']].forEach(([k, t]) => pjArr(p[k]).forEach(n => { n = String(n).trim(); const nk = nameKey(n); if(!n || seen.has(nk)) return; seen.add(nk); out.push({n, t}); }));
    return out;
  }
  window.pjPartyPeople = pjPartyPeople;
  /* طراحی بر عهدهٔ کیست (اطلاعات پروژه): موانع «طراحی» روی کارت همان طرف می‌آید */
  window.pjDesignSide = () => { try{ const v = String((PJ.all.get(PJ.cur) || {}).designBy || ''); return v === 'کارفرما' ? 'emp' : v === 'مشاور طراح' ? 'cons' : v === 'تیم پروژه' ? 'pm' : ''; }catch(e){ return ''; } };
  /* فهرست پیشنهادی ساختن پروژهٔ تازه: فقط کاربران سامانه (مشترک بین پروژه‌ها)، نه پیمانکاران و طرف‌های پروژهٔ فعلی */
  function pjNewDL(){
    const seen = new Set(), out = [];
    try{ listNames().forEach(n => { n = String(n || '').trim(); if(!n || seen.has(nameKey(n))) return; seen.add(nameKey(n)); out.push('<option value="' + esc(n) + '" label="کاربر سامانه">'); }); }catch(e){}
    return '<datalist id="pjPartyNames">' + out.join('') + '</datalist><datalist id="pjCities">' + pjCitiesOf((typeof pjSt !== 'undefined' && pjSt.draft || {}).province || (PJ.all.get(PJ.cur) || {}).province || '').map(c => '<option value="' + c + '">').join('') + '</datalist>';
  }
  function pjPartyDL(){
    const seen = new Set(), out = [];
    const add = (n, lb) => { n = String(n || '').trim(); if(!n || seen.has(nameKey(n))) return; seen.add(nameKey(n)); out.push('<option value="' + esc(n) + '"' + (lb ? ' label="' + esc(lb) + '"' : '') + '>'); };
    /* فقط افراد و طرف‌های همان پروژه‌ای که ویرایش می‌شود: اگر پروژهٔ دیگری از این‌جا ویرایش شود، فهرست‌های پروژهٔ فعلی (که در حافظه است) نمی‌آیند */
    const pid = (typeof pjSt !== 'undefined' && pjSt.pid) || PJ.cur;
    if(pid === PJ.cur){
      try{ listNames().forEach(n => add(n, roleOf(n) || 'کاربر سامانه')); }catch(e){}
      try{ ctrContacts.forEach(o => { if(o && o.name) add(o.name, ({emp:'کارفرما', cons:'مشاور', own:'مالک'})[o.t] || 'پیمانکار'); }); }catch(e){}
      ['contractorList', 'contractPartyList'].forEach(id => { const dl = document.getElementById(id); if(dl) Array.from(dl.options).forEach(o => add(o.value, id === 'contractorList' ? 'پیمانکار' : 'طرف قرارداد')); });
    }else{
      PJ.mem.filter(m => m.pid === pid && m.state !== PJ_ST_NO).forEach(m => add(m.name, m.role || 'عضو پروژه'));
      const p0 = PJ.all.get(pid) || {}; ((p0.seed && p0.seed.pty) || []).forEach(x => x && add(x.n, x.d || 'طرف پروژه'));
    }
    /* فهرست هر نوع طرف: پرونده‌های همان نوع اول، بعد بقیه */
    const G = {emp: [], own: [], cons: [], ctr: [], usr: []};
    if(pid === PJ.cur){
      try{ listNames().forEach(n => G.usr.push([n, roleOf(n) || 'کاربر سامانه'])); }catch(e){}
      try{ ctrContacts.forEach(o => { if(!o || !o.name || ctrIsHidden(o.name)) return; const t = o.t || 'ctr';
          if(t === 'emp') G.emp.push([o.name, o.em ? 'کارفرما' : 'تیم کارفرما']); else if(t === 'own') G.own.push([o.name, 'مالک / سرمایه‌گذار']); else if(t === 'cons') G.cons.push([o.name, o.ro || 'مشاور / طراح']); else G.ctr.push([o.name, t === 'sup' ? 'تأمین‌کننده' : 'پیمانکار']);
          if(o.ow && t !== 'own') G.own.push([o.name, 'مالک هم هست']); }); }catch(e){}
      try{ (typeof sp !== 'undefined' ? sp.units : new Map()).forEach((u, k) => { if(u && u.own) spSplit(u.own).forEach(n => G.own.push([n, 'مالک واحد ' + toFa(k)])); }); }catch(e){}
      try{ const dl = document.getElementById('contractorList'); if(dl) Array.from(dl.options).forEach(o => G.ctr.push([o.value, 'پیمانکار'])); }catch(e){}
    }
    const dlOf = (id, L) => { const sn = new Set(); return '<datalist id="' + id + '">' + L.filter(([n]) => { const k = nameKey(n); if(!n || sn.has(k)) return false; sn.add(k); return true; }).map(([n, lb]) => '<option value="' + esc(n) + '" label="' + esc(lb) + '">').join('') + '</datalist>'; };
    const lists = dlOf('pjPN_emp', G.emp.concat(G.usr.filter(x => /کارفرما/.test(x[1])))) + dlOf('pjPN_own', G.own.concat(G.emp)) + dlOf('pjPN_cons', G.cons) + dlOf('pjPN_ctr', G.ctr) + dlOf('pjPN_usr', G.usr);
    return lists + '<datalist id="pjPartyNames">' + out.join('') + '</datalist><datalist id="pjCities">' + pjCitiesOf((typeof pjSt !== 'undefined' && pjSt.draft || {}).province || (PJ.all.get(PJ.cur) || {}).province || '').map(c => '<option value="' + c + '">').join('') + '</datalist>';
  }
  /* ====== ساختمان‌ها و بلوک‌ها ======
     هر پروژه می‌تواند چند ساختمان/بلوک/ویلا/هتل داشته باشد؛ هر کدام کد، نام، کاربری، طبقات و اطلاعات خودش.
     طبقه‌ها با «کد بلوک:کد طبقه» (مثلاً A:3) در BUILDING می‌نشینند تا همهٔ انتخاب‌گرهای طبقه/محل سایت (اسناد، گزارش، چارت، نقشه‌خوان) خودکار بلوک‌دار شوند.
     تک‌ساختمان همان روش قبلی است. */
  const PJ_USES = ['مسکونی', 'تجاری', 'اداری', 'هتل', 'ویلا', 'مختلط', 'درمانی', 'آموزشی', 'پارکینگ', 'خدماتی', 'تفریحی', 'صنعتی', 'زیرساخت'];
  const pjBlks = p => (p && Array.isArray(p.blocks)) ? p.blocks.filter(b => b && b.c) : [];
  /* طبقات هر بلوک: تعریف خودش؛ وگرنه از تعداد طبقات؛ بلوک اول بی‌تعریف همان طبقات فعلی پروژه را به ارث می‌برد (سوابق قبلی بی‌جابه‌جایی می‌مانند) */
  const pjFlBase = p => p && Array.isArray(p.floors) && p.floors.length ? p.floors : null;
  function pjBlkFloors(b, p){ if(Array.isArray(b.fl) && b.fl.length) return b.fl; const up = +b.up || 0, dn = +b.dn || 0; if(up || dn) return pjFloorsGen(up, dn, +b.per || 0, true);
    const base = p && pjBlks(p)[0] === b ? pjFlBase(p) : null; return base ? base.map(f => ({key: String(f.key), label: f.label || String(f.key), units: (f.units || []).slice(), kind: f.kind || undefined})) : [{key: 'GF', label: 'همکف', units: [], kind: 'gf'}]; }
  function pjBuildingFrom(p){
    const B = pjBlks(p); if(!B.length) return null;
    const multi = B.length > 1, out = [];
    B.forEach(b => {
      if(multi) out.push({key: b.c + ':*', label: (b.n || b.c) + ' — کل', units: [], kind: 'blk', blk: b.c});
      pjBlkFloors(b, p).forEach(f => out.push({key: multi ? b.c + ':' + f.key : String(f.key), label: multi ? (b.n || b.c) + ' · ' + (f.label || f.key) : (f.label || f.key),
        units: (f.units || []).map(u => multi ? b.c + '-' + u : u), kind: f.kind || undefined, blk: b.c}));
    });
    return out;
  }
  document.addEventListener('click', e => {
    const ob = e.target.closest && e.target.closest('[data-pjpkb]');
    document.querySelectorAll('.pj-pkp:not([hidden])').forEach(p => { if(!ob || p.parentElement !== ob.parentElement) p.hidden = true; });
    if(ob){ e.preventDefault(); const pp = ob.parentElement.querySelector('.pj-pkp'); pp.hidden = !pp.hidden; return; }
    const b = e.target.closest && e.target.closest('[data-pjpk]'); if(!b) return; e.preventDefault(); const box = b.closest('.pj-pk'), inp = box && box.querySelector('[data-pjf]'); if(!inp) return;
    inp.value = b.dataset.v; box.querySelectorAll('[data-pjpk]').forEach(x => x.classList.toggle('on', x === b)); box.querySelector('.pj-pkb b').textContent = b.dataset.v;
    const st = b.closest('.pj-pkr'); const gk = st && (st.className.match(/st-(\w+)/) || [])[1] || ''; const pb = box.querySelector('.pj-pkb'); pb.className = 'pj-pkb' + (gk ? ' st-' + gk : '');
    const sm = pb.querySelector('small'); if(sm && st) sm.textContent = st.querySelector('u').textContent;
    const sp = box.querySelector('.pj-stp'); if(sp){ const ks = ['design', 'build', 'handover'], ci = ks.indexOf(gk); sp.querySelectorAll('i').forEach((x, n) => { x.className = n === ci ? 'on st-' + gk : ci > n ? 'done' : ''; }); }
    box.querySelector('.pj-pkp').hidden = true; });
  window.pjBlocks = () => { try{ return pjBlks(pjCur()); }catch(e){ return []; } };
  window.pjBlockFloorsOf = c => { try{ const b = pjBlks(pjCur()).find(x => x.c === c); return b ? pjBlkFloors(b, pjCur()).map(f => Object.assign({}, f, {units: (f.units || []).slice()})) : []; }catch(e){ return []; } };
  /* طبقات یک بلوک از «فضاها و واحدها» ذخیره می‌شود (همان ثبت پروژه)؛ همهٔ انتخاب‌گرها خودکار تازه می‌شوند */
  window.pjBlockFloorsSave = async (c, fl) => { const p = Object.assign({}, pjCur()); p.blocks = (p.blocks || []).map(b => b.c === c ? Object.assign({}, b, {fl: fl.map(f => { const o = {key: String(f.key), label: f.label || String(f.key), units: (f.units || []).slice()}; if(f.kind) o.kind = f.kind; return o; })}) : b);
    p.updated = todayShamsi(); p.updatedBy = activeUserName(); await pjSaveReg(p); };
  function pjBlkRead(d){
    const R = document.querySelectorAll('#pjBody [data-pjblk]'); if(!R.length || !Array.isArray(d.blocks)) return;
    R.forEach(el => { const [i, f] = el.dataset.pjblk.split('|'), b = d.blocks[+i]; if(!b) return; let v = String(el.value || '').trim();
      if(f === 'up' || f === 'dn' || f === 'per' || f === 'area') v = v ? (parseInt(toEn(v).replace(/[^\d]/g, ''), 10) || 0) : '';
      if(f === 'c') v = toEn(v).replace(/[^A-Za-z0-9-]/g, '').toUpperCase().slice(0, 8);
      if(v === '' || v === 0) delete b[f]; else b[f] = v; });
  }
  function pjBlksHtml(p){
    const B = Array.isArray(p.blocks) ? p.blocks : [];
    const inp = (i, f, v, ph, w, num) => '<input type="text" data-pjblk="' + i + '|' + f + '" value="' + esc(v == null ? '' : (num ? toFa(v) : v)) + '" placeholder="' + esc(ph) + '"' + (num ? ' inputmode="numeric"' : '') + (f === 'c' ? ' dir="ltr"' : '') + (w ? ' style="max-width:' + w + 'px"' : '') + '>';
    return '<fieldset class="pj-g pj-blks"><legend>ساختمان‌ها و بلوک‌ها<em>' + (B.length > 1 ? toFa(B.length) + ' ساختمان/بلوک' : B.length ? 'یک ساختمان' : 'تک‌ساختمان') + '</em></legend>'
      + '<p class="pj-hint">اگر پروژه چند ساختمان، بلوک، ویلا یا هتل دارد هر کدام را جدا تعریف کنید؛ هر کدام کاربری، طبقات و اطلاعات خودش را دارد. محل‌ها و واحدهای هر بلوک در «فضاها و واحدها» کامل می‌شود و در همهٔ فرم‌ها و اسناد با نام بلوک انتخاب‌شدنی است. کد کوتاه (مثل A یا V12) در کدینگ اسناد هم به کار می‌رود.</p>'
      + (B.length ? '<div class="pj-blkl">' + B.map((b, i) => '<div class="pj-blk">'
          + '<div class="pj-blk1">' + inp(i, 'c', b.c, 'کد', 80) + inp(i, 'n', b.n, 'نام (مثلاً بلوک A، ویلای ۱۲، هتل)') + '<select data-pjblk="' + i + '|use"><option value="">کاربری…</option>' + PJ_USES.map(u => '<option' + (b.use === u ? ' selected' : '') + '>' + u + '</option>').join('') + '</select>'
          + '<button type="button" class="pj-blkx" data-pjblkrm="' + i + '" aria-label="حذف">' + PJ_I.x + '</button></div>'
          + '<div class="pj-blk2"><label>طبقات روی زمین' + inp(i, 'up', b.up, '۰', 70, 1) + '</label><label>زیرزمین' + inp(i, 'dn', b.dn, '۰', 70, 1) + '</label><label>واحد در طبقه' + inp(i, 'per', b.per, '۰', 70, 1) + '</label><label>زیربنا (m²)' + inp(i, 'area', b.area, '', 100, 1) + '</label>'
          + '<label class="w">توضیح' + inp(i, 'desc', b.desc, 'مشخصات، سازه، وضعیت…') + '</label></div></div>').join('') + '</div>' : '')
      + '<div class="pj-blka"><button type="button" data-pjblkadd="1">+ ساختمان / بلوک</button><button type="button" data-pjblkbulk="1">چند بلوک مشابه (مثلاً ۶۵ ویلا)</button></div></fieldset>';
  }
  function pjFloorsGen(up, down, per, roof){
    const L = [];
    if(roof) L.push({key:'R', label:'بام', units:[], kind:'top'});
    for(let i = up; i >= 1; i--){ const u = []; for(let j = 1; j <= per; j++) u.push(String(i * 100 + j)); L.push({key: String(i), label: 'طبقهٔ ' + toFa(i), units: u}); }
    L.push({key:'GF', label:'همکف', units:[], kind:'gf'});
    for(let i = 1; i <= down; i++) L.push({key: 'B' + i, label: 'B' + i, units:[], kind:'base'});
    return L;
  }
  function pjInfoHtml(){
    const p = pjSt.draft && pjSt.draft.id === pjSt.pid ? pjSt.draft : (pjSt.draft = JSON.parse(JSON.stringify(PJ.all.get(pjSt.pid) || pjDefault())));
    if(!p.country) p.country = 'ایران';
    let h = '<div class="pj-form">' + pjPartyDL()
      + '<div class="pj-logo">' + pjCoverHtml(p, 'pj-lg') + '<span class="pj-lgx"><b>عکس پروفایل پروژه</b><small>لوگو یا تصویر شاخص؛ در فهرست پروژه‌ها و سربرگ دیده می‌شود</small>'
      +   '<span class="pj-lgb"><label class="pj-lgu">' + PJ_I.img + (p.logo ? 'تغییر عکس' : 'انتخاب عکس') + '<input type="file" id="pjLogoIn" accept="image/*" hidden></label>' + (p.logo ? '<button type="button" data-pjlogorm="1">برداشتن</button>' : '') + '</span></span></div>';
    /* رنگ پروژه: انتخاب از پالت یا برداشت خودکار از عکس پروفایل پروژه */
    { const cur = (p.hue !== undefined && p.hue !== '' && isFinite(+p.hue)) ? +p.hue : null;
      h += '<div class="pj-hue"><span><b>رنگ پروژه</b><small>در نوار کناری، کارت‌ها و فهرست پروژه‌ها؛ هر پروژه رنگ خودش</small></span><span class="pj-hues">'
        + PJ_HUE_SET.map(([v, t]) => '<button type="button" class="' + (cur === v ? 'on' : '') + '" data-pjhue="' + v + '" title="' + t + '" style="--h:' + v + '"></button>').join('')
        + '<button type="button" class="pj-hueimg" data-pjhueimg="1">از روی عکس</button>' + (cur !== null ? '<button type="button" class="pj-hueimg" data-pjhue="">خودکار</button>' : '') + '</span></div>'; }
    PJ_F.forEach(g => { h += '<fieldset class="pj-g"><legend>' + g.g + '</legend><div class="pj-gr">' + g.f.map(f => pjFieldHtml(f, p[f.k])).join('') + '</div></fieldset>'; });
    try{ h += '<fieldset class="pj-g"><legend>مالکان، سرمایه‌گذاران و سهام</legend>' + shBoardHtml(true) + '</fieldset>'; }catch(e){}
    /* تصاویر */
    const imgs = p.images || [];
    h += '<fieldset class="pj-g"><legend>تصاویر و نقشه‌ها</legend><div class="pj-imgs" data-fvl="' + esc(imgs.join('\n')) + '" data-fvtitle="' + esc(p.name || 'پروژه') + '">' + imgs.map((u, i) => { let a = null; try{ a = attachList(u)[0]; }catch(e){}
        return '<span class="pj-im' + ((p.cover || 0) === i ? ' cv' : '') + '"><button type="button" class="pj-imb" data-fv="' + i + '">' + (a ? (attThumb(a) || '<i>' + esc(a.name) + '</i>') : '') + '</button>'
          + '<span class="pj-imt"><button type="button" data-pjcov="' + i + '" title="عکس اصلی">' + ((p.cover || 0) === i ? 'اصلی' : 'اصلی شود') + '</button><button type="button" data-pjimrm="' + i + '" aria-label="حذف">' + PJ_I.x + '</button></span>'
          + (function(){ const tg = (p.imgTags || [])[i] || {}, o = (v, t, c) => '<option value="' + esc(v) + '"' + (c === v ? ' selected' : '') + '>' + esc(t) + '</option>';
              return '<span class="pj-imtg"><select data-pjimty="' + i + '" aria-label="نوع">' + o('', 'عکس واقعی', tg.ty || '') + o('رندر', 'رندر', tg.ty || '') + o('نقشه', 'نقشه', tg.ty || '') + '</select>'
                + '<select data-pjimfl="' + i + '" aria-label="محل">' + o('', 'محل…', tg.fl || '') + o('نما', 'نما', tg.fl || '') + o('کل ساختمان', 'کل ساختمان', tg.fl || '') + o('محوطه', 'محوطه', tg.fl || '') + spFloors().map(f => o(f.label, f.label, tg.fl || '')).join('') + '</select>'
                + '<input type="text" data-pjimz="' + i + '" value="' + esc(tg.z || '') + '" placeholder="فضا / شرح" data-list="zoneList" autocomplete="off"></span>'; })()
          + '</span>'; }).join('')
      + '<label class="pj-imadd">' + PJ_I.img + '<span>افزودن تصویر</span><small>نما، رندر، کارگاه، نقشهٔ استقرار</small><input type="file" id="pjImgIn" accept="image/*,application/pdf" multiple hidden></label></div></fieldset>';
    /* طبقات: هر طبقه یک ردیف قابل ویرایش */
    if(!p.__fl) p.__fl = (Array.isArray(p.floors) && p.floors.length ? p.floors : []).map(f => ({key: String(f.key), label: f.label || String(f.key), units: (f.units || []).slice(), kind: f.kind || ''}));
    const KN = {'':'طبقه', base:'زیرزمین', gf:'همکف', tech:'فنی / پنت‌هاوس', top:'بام / هلی‌پد'};
    h += pjBlksHtml(p);
    if(pjBlks(p).length){ h += '</div><div class="pj-save"><button type="button" class="pj-pri" data-pjsave="info">ذخیرهٔ اطلاعات</button><button type="button" class="pj-sec" data-pjv="list">انصراف</button></div>'; return h; }
    h += '<fieldset class="pj-g"><legend>طبقات و واحدها<em>' + toFa(p.__fl.length) + ' طبقه · ' + toFa(p.__fl.reduce((n, f) => n + f.units.length, 0)) + ' واحد</em></legend>'
      + '<p class="pj-hint">مبنای «نمای ساختمان»، گزارش طبقات و محل‌های کار. از بالا به پایین. تعداد واحد هر طبقه را عوض کنید تا شماره‌ها خودکار ساخته شوند، یا شماره‌ها را دستی بنویسید.</p>'
      + '<div class="pj-gen"><label>روی زمین<input type="text" inputmode="numeric" id="pjGenUp" value="' + toFa(p.floorsUp || '') + '"></label><label>زیرزمین<input type="text" inputmode="numeric" id="pjGenDn" value="' + toFa(p.floorsDown || '') + '"></label><label>واحد در طبقه<input type="text" inputmode="numeric" id="pjGenPer" value="' + toFa(p.unitsPer || 2) + '"></label><button type="button" data-pjgen="1">ساخت خودکار</button></div>'
      + '<div class="pj-fls">' + p.__fl.map((f, i) => '<div class="pj-flr k-' + (f.kind || 'fl') + '" data-fi="' + i + '">'
          + '<span class="pj-flh"><input type="text" class="pj-fl-lb" value="' + esc(f.label) + '" aria-label="نام طبقه"><select class="pj-fl-kd" aria-label="نوع">' + Object.keys(KN).map(k => '<option value="' + k + '"' + (k === (f.kind || '') ? ' selected' : '') + '>' + KN[k] + '</option>').join('') + '</select>'
          + '<span class="pj-flc"><button type="button" data-flu="-1" aria-label="یک واحد کمتر">−</button><b>' + toFa(f.units.length) + '</b><button type="button" data-flu="1" aria-label="یک واحد بیشتر">+</button><small>واحد</small></span>'
          + '<span class="pj-flm"><button type="button" data-flmv="-1" aria-label="بالا">▲</button><button type="button" data-flmv="1" aria-label="پایین">▼</button><button type="button" data-flrm="1" aria-label="حذف">' + PJ_I.x + '</button></span></span>'
          + '<span class="pj-flu"><span>کد</span><input type="text" class="pj-fl-key" dir="ltr" value="' + esc(f.key) + '" aria-label="کد طبقه"><span>واحدها</span><input type="text" class="pj-fl-un" dir="ltr" value="' + esc(f.units.join('، ')) + '" placeholder="بدون واحد" aria-label="شماره واحدها"></span></div>').join('') + '</div>'
      + '<div class="pj-fladd"><button type="button" data-fladd="top">+ طبقه بالاتر</button><button type="button" data-fladd="bot">+ زیرزمین</button></div></fieldset>';
    h += '</div><div class="pj-save"><button type="button" class="pj-pri" data-pjsave="info">ذخیرهٔ اطلاعات</button><button type="button" class="pj-sec" data-pjv="list">انصراف</button></div>';
    return h;
  }
  /* ---- اعضا ---- */
  function pjMemHtml(){
    const p = PJ.all.get(pjSt.pid) || pjCur();
    const L = PJ.mem.filter(m => m.pid === p.id);
    const stName = s => s === PJ_ST_ON ? 'عضو' : s === PJ_ST_INV ? 'منتظر پذیرش' : s === PJ_ST_NO ? 'رد کرد' : s;
    let names = []; try{ names = listNames(); }catch(e){}
    const have = new Set(L.map(m => nameKey(m.name)));
    let h = '<div class="pj-pn">' + pjCoverHtml(p, 'pj-av') + '<b>' + esc(p.name || '') + '</b></div>';
    if(p.id === 'p1') h += '<p class="pj-hint">همهٔ کاربران فعلی سامانه عضو پروژهٔ اصلی‌اند؛ دعوت در اینجا فقط سمتِ مخصوص همین پروژه را ثبت می‌کند.</p>';
    h += '<div class="pj-inv"><div class="pj-sh2">دعوت عضو تازه</div><div class="pj-gr">'
      + '<label class="pj-fl w2"><span>شخص</span><input type="text" id="pjInvName" list="pjInvNames" placeholder="نام کاربر سامانه" autocomplete="off"><datalist id="pjInvNames">' + names.filter(n => !have.has(nameKey(n))).map(n => '<option value="' + esc(n) + '">').join('') + '</datalist></label>'
      + '<label class="pj-fl"><span>سمت در این پروژه</span><input type="text" id="pjInvRole" placeholder="مثلاً مهندس اجرا" list="pjInvRoles"><datalist id="pjInvRoles">' + (function(){ try{ return window.ogPosNames ? window.ogPosNames() : []; }catch(e){ return []; } })().map(r => '<option value="' + esc(r) + '">').join('') + '</datalist></label>'
      + '<label class="pj-fl"><span>نوع دسترسی</span><select id="pjInvLv">' + window.lvOptGroups(3) + '</select></label>'
      + '</div><button type="button" class="pj-pri" data-pjinv="1">' + PJ_I.mail + 'فرستادن دعوت</button><p class="pj-hint">دعوت به کارتابل و «پروژه‌ها»ی آن شخص می‌رود؛ پس از پذیرش، با همین سمت وارد پروژه می‌شود.</p></div>';
    h += '<div class="pj-sh2">اعضا<em>' + toFa(L.length) + '</em></div>' + (L.length ? '<div class="pj-list">' + L.map(m =>
      '<div class="pj-row mem st-' + (m.state === PJ_ST_ON ? 'on' : m.state === PJ_ST_INV ? 'inv' : 'no') + '"><span class="pj-ava">' + avatarHtml(m.name, 'sm', true) + '</span><span class="pj-rx"><b>' + esc(m.name) + '</b><small>' + esc([m.role || 'بدون سمت', m.level === 1 ? 'مدیر سامانه' : m.level === 4 ? 'فقط مشاهده' : ''].filter(Boolean).join(' · ')) + '</small></span>'
      + '<span class="pj-stt">' + esc(stName(m.state)) + '</span><button type="button" class="pj-rm" data-pjmrm="' + esc(m.name) + '" aria-label="برداشتن">' + PJ_I.x + '</button></div>').join('') + '</div>'
      : '<div class="pj-empty">هنوز کسی دعوت نشده است.</div>');
    return h;
  }
  /* ---- بخش‌ها ---- */
  function pjModsHtml(){
    const p = PJ.all.get(pjSt.pid) || pjCur(); const M = p.mods || {};
    return '<div class="pj-pn">' + pjCoverHtml(p, 'pj-av') + '<b>' + esc(p.name || '') + '</b></div>'
      + '<p class="pj-hint">بخش خاموش از منوها، میز کار، گزارش‌ها و دکمهٔ + همین پروژه برداشته می‌شود؛ داده‌هایش پاک نمی‌شود و هر وقت روشن شود برمی‌گردد. دسترسی هر نفر به بخش‌های روشن از «مدیریت کاربران ← دسترسی‌ها» تنظیم می‌شود.</p>'
      + '<div class="pj-mods">' + PJ_MODS.map(m => '<label class="pj-md"><input type="checkbox" data-pjmod="' + m.k + '"' + (M[m.k] !== false ? ' checked' : '') + '><span class="pj-sw"></span><span class="pj-mx"><b>' + m.t + (m.core ? '<em>پایه</em>' : '') + '</b><small>' + m.d + '</small></span></label>').join('') + '</div>'
      + '<div class="pj-save"><button type="button" class="pj-pri" data-pjsave="mods">ذخیرهٔ بخش‌ها</button><button type="button" class="pj-sec" data-pjv="list">انصراف</button></div>';
  }
  /* ---- پروژهٔ تازه (سه قدم) ---- */
  const PJ_PRESET = {
    'کامل': PJ_MODS.map(m => m.k),
    'پایه': ['daily','tasks','admin','leave'],
    'کارگاه کوچک': ['daily','tasks','admin','crew','prc','hse','leave'],
    'طراحی (فاز ۱ و ۲)': ['tasks','admin','leave']
  };
  /* رشته یا تخصص طرف از فهرست، بنا به نوع طرف: طراح و مشاور ← رشته‌ها و زیرشاخه‌ها؛ پیمانکار ← تخصص‌های اجرایی؛ تأمین‌کننده ← گروه کالا؛ کارفرما ← ندارد */
  const PJ_TRADES = ['گودبرداری و پایدارسازی', 'اسکلت بتنی', 'اسکلت فلزی', 'قالب‌بندی', 'آرماتوربندی', 'بتن‌ریزی', 'بنایی و سفت‌کاری', 'گچ و خاک', 'کاشی و سرامیک', 'سنگ‌کاری', 'نما', 'نازک‌کاری', 'عایق‌کاری',
    'تأسیسات مکانیکی', 'تأسیسات الکتریکال', 'لوله‌کشی', 'کانال‌کشی و تهویه', 'اطفای حریق', 'آسانسور', 'درب و پنجره', 'کابینت و دکوراسیون', 'نقاشی', 'محوطه‌سازی', 'سقف کاذب', 'اپوکسی و کفپوش'];
  const PJ_SUPPLY = ['مصالح ساختمانی', 'میلگرد و فولاد', 'بتن آماده', 'سیمان', 'تجهیزات مکانیکی', 'تجهیزات برقی', 'آسانسور', 'نما و سنگ', 'کاشی و سرامیک', 'درب و پنجره', 'ماشین‌آلات و اجاره', 'سایر'];
  function pjSpecOpts(t){
    if(t === 'cons'){ const L = []; try{ (typeof DS_TREE !== 'undefined' ? DS_TREE : []).forEach(([m, subs]) => { L.push([m, m]); subs.forEach(x => L.push([x, '— ' + x])); }); }catch(e){} L.push(['نظارت عالیه', 'نظارت عالیه'], ['نظارت مقیم', 'نظارت مقیم'], ['مدیریت طرح', 'مدیریت طرح']); return L; }
    if(t === 'ctr'){ const S = new Set(PJ_TRADES); try{ const sl = document.getElementById('skillList'); if(sl) Array.from(sl.options).forEach(o => o.value && S.add(o.value)); }catch(e){} return Array.from(S).map(x => [x, x]); }
    if(t === 'sup') return PJ_SUPPLY.map(x => [x, x]);
    return [];
  }
  function pjSpecSel(x, i){
    const L = pjSpecOpts(x.t); if(!L.length) return '<span class="pjw-nospec">—</span><input type="hidden" data-pjw="pty|' + i + '|d" value="">';
    const has = !x.d || L.some(o => o[0] === x.d);
    return '<select data-pjw="pty|' + i + '|d"><option value="">' + (x.t === 'cons' ? 'رشته…' : x.t === 'sup' ? 'گروه کالا…' : 'تخصص…') + '</option>' + (has ? '' : '<option selected>' + esc(x.d) + '</option>')
      + L.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === x.d ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
  }
  document.addEventListener('change', e => { const t = e.target; if(!t.matches || !t.matches('#pjBody [data-pjw$="|t"]') || !pjSt.draft) return; pjReadForm(pjSt.draft); const i = +t.dataset.pjw.split('|')[1]; if(pjSt.draft.pty && pjSt.draft.pty[i]) pjSt.draft.pty[i].d = ''; pjPaint(); });
  function pjNewHtml(){
    const d = pjSt.draft && pjSt.draft.__new ? pjSt.draft : (pjSt.draft = {__new:1, id:'', name:'', type:PJ_TYPES[0], status:'تجهیز کارگاه', mods:{}, floorsUp:'', floorsDown:'', unitsPer:'', start:'', city:''});
    const st = pjSt.step;
    const dots = '<div class="pj-steps">' + ['نوع پروژه','بخش‌ها','اطلاعات پایه','تیم و طرف‌ها'].map((t, i) => '<span class="' + (i + 1 === st ? 'on' : i + 1 < st ? 'done' : '') + '"><i>' + toFa(i + 1) + '</i>' + t + '</span>').join('') + '</div>';
    let h = dots;
    if(st === 1){
      h += '<div class="pj-q">این پروژه چیست؟</div><div class="pj-gr">' + pjFieldHtml({k:'name', t:'نام پروژه', req:1, w:2}, d.name) + '</div>'
        + '<div class="pj-chips">' + PJ_TYPES.map(t => '<button type="button" class="' + (d.type === t ? 'on' : '') + '" data-pjtype="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>'
        + '<div class="pj-q">پروژه در چه مرحله‌ای است؟ <small>بخش‌های سایت بنا به مرحله روشن می‌شوند (طراحی: بدون گزارش کارگاه، انبار، کارگری…). بعداً از «بخش‌های فعال پروژه» عوض می‌شود.</small></div>'
        + '<div class="pj-chips">' + (window.MOD_PH || []).map(([k, t]) => '<button type="button" class="' + ((d.phase || 'build') === k ? 'on' : '') + '" data-pjph="' + k + '">' + esc(t) + '</button>').join('') + '</div>';
    }else if(st === 2){
      const on = k => d.mods[k] !== false;
      h += '<div class="pj-q">چه بخش‌هایی در سایت این پروژه باشد؟</div><div class="pj-chips sm">' + Object.keys(PJ_PRESET).map(k => '<button type="button" data-pjpre="' + k + '">' + k + '</button>').join('') + '</div>'
        + '<div class="pj-mods">' + PJ_MODS.map(m => '<label class="pj-md"><input type="checkbox" data-pjnmod="' + m.k + '"' + (on(m.k) ? ' checked' : '') + '><span class="pj-sw"></span><span class="pj-mx"><b>' + m.t + (m.core ? '<em>پایه</em>' : '') + '</b><small>' + m.d + '</small></span></label>').join('') + '</div>';
    }else if(st === 4){
      /* پروژه از صفر: افراد (با سمت در چارت) و طرف‌ها (پیمانکار، تیم طراحی/مشاور، کارفرما، تأمین‌کننده) همین‌جا تعریف می‌شوند */
      d.ppl = d.ppl || [{n: '', r: ''}]; d.pty = d.pty || [{n: '', t: 'cons', d: ''}];
      const TY = [['ctr', 'پیمانکار'], ['cons', 'تیم طراحی / مشاور'], ['emp', 'کارفرما'], ['sup', 'تأمین‌کننده']];
      /* همهٔ سمت‌های کاتالوگ (پایه + کتابخانه)؛ پروژهٔ تازه همین کاتالوگ کامل را دارد */
      const ROLES = [...new Set(window.OG_DEF_NAMES().concat(window.ogLibAll ? window.ogLibAll() : []))];
      /* طرف‌های پروژهٔ فعلی خودکار پیشنهاد نمی‌شوند؛ فقط اگر خودتان انتخاب کنید از پروژهٔ دیگر می‌آیند */
      const cur = pjCur(), imp = [], seenI = new Set(d.pty.map(x => nameKey(x.n)));
      const addI = o => { if(!o || !o.name || seenI.has(nameKey(o.name))) return; seenI.add(nameKey(o.name)); imp.push(o); };
      try{ ctrContacts.forEach(addI); }catch(e){}
      try{ const dl = document.getElementById('contractorList'); if(dl) Array.from(dl.options).forEach(o => addI({name: o.value, t: 'ctr'})); }catch(e){}
      h += '<div class="pj-q">چه کسانی در این پروژه‌اند؟ <small>هر نفر با سمتش دعوت می‌شود و دسترسی‌اش از همین سمت تعیین می‌شود.</small></div>'
        + '<datalist id="pjRoleDL">' + ROLES.map(r => '<option value="' + r + '">').join('') + '</datalist>'
        + '<div class="pjw-rows">' + d.ppl.map((x, i) => '<div class="pjw-r"><input type="text" data-pjw="ppl|' + i + '|n" value="' + esc(x.n) + '" placeholder="نام و نام خانوادگی" data-list="pjPartyNames" autocomplete="off"><input type="text" data-pjw="ppl|' + i + '|r" value="' + esc(x.r) + '" placeholder="سمت (مثلاً طراح سازه)" list="pjRoleDL" autocomplete="off"><button type="button" class="pjw-x" data-pjwdel="ppl|' + i + '">×</button></div>').join('')
        + '<button type="button" class="pjw-add" data-pjwadd="ppl">+ نفر دیگر</button></div>'
        + '<div class="pj-q">طرف‌های پروژه <small>تیم‌های طراحی و مشاوران، پیمانکاران، کارفرما — هر کدام کارت خودش را می‌گیرد.</small></div>'
        + '<div class="pjw-rows">' + d.pty.map((x, i) => '<div class="pjw-r three"><input type="text" data-pjw="pty|' + i + '|n" value="' + esc(x.n) + '" placeholder="نام شرکت یا تیم" autocomplete="off"><select data-pjw="pty|' + i + '|t">' + TY.map(([k, t]) => '<option value="' + k + '"' + (x.t === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select>' + pjSpecSel(x, i) + '<button type="button" class="pjw-x" data-pjwdel="pty|' + i + '">×</button></div>').join('')
        + '<button type="button" class="pjw-add" data-pjwadd="pty">+ طرف دیگر</button></div>'
        + (imp.length ? '<details class="pjw-imp"><summary>آوردن طرف از پروژهٔ «' + esc(cur.name || 'فعلی') + '» <small>' + toFa(imp.length) + ' مورد · فقط آنچه انتخاب کنید</small></summary><div class="pjw-impl">'
          + imp.slice(0, 80).map(o => '<label><input type="checkbox" data-pjimp="' + esc(o.name) + '" data-pjimpt="' + esc(o.t || 'ctr') + '"><span>' + esc(o.name) + '</span><small>' + esc(({emp:'کارفرما', cons:'مشاور / طراح', own:'مالک', sup:'تأمین‌کننده'})[o.t] || 'پیمانکار') + '</small></label>').join('')
          + '</div><button type="button" class="pjw-add" data-pjimpgo="1">افزودن انتخاب‌شده‌ها</button></details>' : '') + pjNewDL();
    }else{
      h += '<div class="pj-q">چند اطلاعات پایه — بقیه را بعداً از «اطلاعات پروژه» کامل کنید.</div><div class="pj-gr">'
        + pjFieldHtml({k:'status', t:'وضعیت فعلی', opt:PJ_STATUS}, d.status) + pjFieldHtml({k:'start', t:'تاریخ شروع', ph:'از تقویم انتخاب کنید', date:1}, d.start)
        + pjFieldHtml({k:'province', t:'استان', opt:PJ_PROVINCES}, d.province) + pjFieldHtml({k:'city', t:'شهر', dl:'pjCities'}, d.city) + pjFieldHtml({k:'employer', t:'کارفرما', multi:1}, d.employer) + pjNewDL()
        + pjFieldHtml({k:'floorsUp', t:'طبقات روی زمین', num:1}, d.floorsUp) + pjFieldHtml({k:'floorsDown', t:'طبقات زیرزمین', num:1}, d.floorsDown)
        + pjFieldHtml({k:'unitsPer', t:'واحد در هر طبقه', num:1}, d.unitsPer) + pjFieldHtml({k:'units', t:'تعداد کل واحد', num:1}, d.units) + '</div>'
        /* پروژهٔ چندساختمانی (شهرک، مجتمع، چند کاربری): بلوک‌ها همین‌جا؛ طبقات و کدینگ هر بلوک از همین ساخته می‌شود */
        + '<p class="pj-hint" style="margin:14px 0 6px">تک‌ساختمان؟ همین طبقات بالا کافی است. شهرک، مجتمع یا چند کاربری؟ ساختمان‌ها و بلوک‌ها را پایین تعریف کنید (هر کدام کد، کاربری و طبقات خودش).</p>'
        + pjBlksHtml(d);
    }
    h += '<div class="pj-save">' + (st < 4 ? '<button type="button" class="pj-pri" data-pjstep="' + (st + 1) + '">ادامه</button>' : '<button type="button" class="pj-pri" data-pjcreate="1">ساختن پروژه</button>')
      + (st > 1 ? '<button type="button" class="pj-sec" data-pjstep="' + (st - 1) + '">قبلی</button>' : '<button type="button" class="pj-sec" data-pjv="list">انصراف</button>') + '</div>';
    return h;
  }
  function pjReadForm(d){
    try{ pjBlkRead(d); }catch(e){}
    document.querySelectorAll('#pjBody [data-pjw]').forEach(el => { const [g, i, f] = el.dataset.pjw.split('|'); if(!d[g] || !d[g][+i]) return; d[g][+i][f] = String(el.value || '').trim(); });
    /* برچسب تصاویر: نوع (واقعی، رندر، نقشه)، محل (نما، طبقه…) و فضا */
    document.querySelectorAll('#pjBody [data-pjimty]').forEach(el => { const i = +el.dataset.pjimty, T = d.imgTags = Array.isArray(d.imgTags) ? d.imgTags : [];
      const fl = (document.querySelector('#pjBody [data-pjimfl="' + i + '"]') || {}).value || '', z = String((document.querySelector('#pjBody [data-pjimz="' + i + '"]') || {}).value || '').trim();
      T[i] = {ty: el.value || '', fl, z}; Object.keys(T[i]).forEach(k => { if(!T[i][k]) delete T[i][k]; }); });
    if(Array.isArray(d.imgTags)){ d.imgTags.length = Math.min(d.imgTags.length, (d.images || []).length); for(let i = 0; i < d.imgTags.length; i++) if(!d.imgTags[i]) d.imgTags[i] = {}; if(!d.imgTags.some(x => x && Object.keys(x).length)) delete d.imgTags; }
    document.querySelectorAll('#pjBody [data-pjtags]').forEach(box => {
      const L = Array.from(box.querySelectorAll('.pj-tag')).map(t => t.dataset.v);
      const pend = String((box.querySelector('.pj-tagin') || {}).value || '').trim(); if(pend) pjArr(pend).forEach(n => { if(L.indexOf(n) === -1) L.push(n); });
      if(L.length) d[box.dataset.pjtags] = L; else delete d[box.dataset.pjtags];
    });
    document.querySelectorAll('#pjBody [data-pjf]').forEach(el => {
      const k = el.dataset.pjf; let v = String(el.value || '').trim();
      const f = PJ_F.reduce((a, g) => a || g.f.find(x => x.k === k), null) || {};
      if(f.num || /^(floorsUp|floorsDown|unitsPer|units)$/.test(k)) v = toEn(v).replace(/[,٬،\s]/g, '');
      if(v) d[k] = v; else delete d[k];
    });
  }
  function pjFlRead(d){
    if(!d || !d.__fl) return;
    document.querySelectorAll('#pjBody .pj-flr').forEach(r => { const f = d.__fl[+r.dataset.fi]; if(!f) return;
      f.label = r.querySelector('.pj-fl-lb').value.trim() || f.label; f.kind = r.querySelector('.pj-fl-kd').value;
      f.key = toEn(r.querySelector('.pj-fl-key').value.trim()) || f.key;
      f.units = toEn(r.querySelector('.pj-fl-un').value).split(/[،,\s]+/).map(x => x.trim()).filter(Boolean); });
  }
  function pjTagAdd(inp){
    const box = inp.closest('[data-pjtags]'); if(!box) return;
    const vals = pjArr(inp.value); if(!vals.length) return;
    /* شخص تازه فقط با نام و نام خانوادگی؛ نام‌های موجود در سامانه همان‌طور پذیرفته می‌شوند */
    if(box.dataset.pname === '1'){
      const bad = vals.filter(n => personNameIssue(n));
      if(bad.length){ inp.classList.add('pj-bad'); showDialog('warn', 'نام و نام خانوادگی', '«' + bad[0] + '» کامل نیست. نام و نام خانوادگی را با هم بنویسید (مثلاً «علی رضایی»)، یا از فهرست انتخاب کنید.'); return; }
      inp.classList.remove('pj-bad');
    }
    vals.forEach(n => { if(Array.from(box.querySelectorAll('.pj-tag')).some(t => nameKey(t.dataset.v) === nameKey(n))) return;
      const sp = document.createElement('span'); sp.className = 'pj-tag'; sp.dataset.v = n;
      sp.innerHTML = (pjIsPerson(n) ? avatarHtml(n, 'xs', true) : '') + '<b>' + esc(n) + '</b><button type="button" data-pjtagrm="1" aria-label="برداشتن">×</button>';
      box.insertBefore(sp, inp); });
    inp.value = ''; inp.placeholder = box.dataset.pname === '1' ? 'نفر دیگر…' : 'مورد دیگر…';
  }
  document.addEventListener('keydown', e => { const i = e.target; if(i && i.classList && i.classList.contains('pj-tagin') && (e.key === 'Enter' || e.key === '،' || e.key === ',')){ e.preventDefault(); pjTagAdd(i); } });
  document.addEventListener('change', e => { const i = e.target; if(i && i.classList && i.classList.contains('pj-tagin')) pjTagAdd(i); });
  document.addEventListener('focusout', e => { const i = e.target; if(i && i.classList && i.classList.contains('pj-tagin') && i.value.trim()){ const bx = i.closest('[data-pjtags]'); if(bx && bx.dataset.pname === '1') return; setTimeout(() => { if(i.isConnected && i.value.trim() && document.activeElement !== i) pjTagAdd(i); }, 250); } });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pjtagrm]'); if(b){ e.preventDefault(); e.stopPropagation(); b.closest('.pj-tag').remove(); } }, true);
  function pjInput(e){
    const el = e.target;
    if(el.dataset && el.dataset.pjf && el.closest('[data-pjf]')){ const f = PJ_F.reduce((a, g) => a || g.f.find(x => x.k === el.dataset.pjf), null) || {};
      if(f.money){ const raw = toEn(el.value).replace(/[^\d]/g, ''); el.value = raw ? toFa(Number(raw).toLocaleString('en')) : ''; } }
  }
  async function pjChange(e){
    if(e.target.id === 'pjLogoIn'){
      const f0 = (e.target.files || [])[0]; if(!f0) return; const d = pjSt.draft; pjReadForm(d); pjFlRead(d);
      const host = e.target.closest('.pj-lgu'); if(host) host.classList.add('busy');
      try{ let f = f0; try{ f = await upPrep(f0); }catch(er){} d.logo = await upEnqueue(() => upTry(f, null, 'design')); }
      catch(err){ showDialog('err', 'عکس بالا نرفت', friendlyErr(err)); }
      pjSt.draft = d; pjPaint(); return;
    }
    if(e.target.id === 'pjImgIn'){
      const files = Array.from(e.target.files || []).slice(0, 12); if(!files.length) return;
      const d = pjSt.draft; pjReadForm(d); pjFlRead(d);
      const host = e.target.closest('.pj-imadd'); if(host) host.classList.add('busy');
      try{
        for(const f0 of files){ let f = f0; try{ f = await upPrep(f0); }catch(er){} const u = await upEnqueue(() => upTry(f, null, 'design')); (d.images = d.images || []).push(u); }
      }catch(err){ showDialog('err', 'تصویر بالا نرفت', friendlyErr(err)); }
      pjSt.draft = d; pjPaint();
    }
  }
  async function pjClick(e){
    const t = e.target;
    if(t === e.currentTarget){ e.currentTarget.hidden = true; return; }
    if(t.closest('.pj-x')){ document.getElementById('pjModal').hidden = true; return; }
    const fr = t.closest('.pj-flr'), fd = pjSt.draft;
    if(fr && fd && t.closest('[data-flu],[data-flmv],[data-flrm]')){
      pjReadForm(fd); pjFlRead(fd); const i = +fr.dataset.fi, L = fd.__fl, f = L[i];
      const u = t.closest('[data-flu]'), mv = t.closest('[data-flmv]');
      if(u){ const n = Math.max(0, f.units.length + (+u.dataset.flu)); const base = /^\d+$/.test(f.key) ? +f.key * 100 : 0;
        if(n > f.units.length) f.units.push(base ? String(base + f.units.length + 1) : (f.key + '-' + (f.units.length + 1))); else f.units.pop(); }
      else if(mv){ const j = i + (+mv.dataset.flmv); if(j >= 0 && j < L.length){ L[i] = L[j]; L[j] = f; } }
      else L.splice(i, 1);
      pjPaint(); return;
    }
    const fa = t.closest('[data-fladd]');
    if(fa && fd){ pjReadForm(fd); pjFlRead(fd); const L = fd.__fl;
      if(fa.dataset.fladd === 'top'){ const mx = L.reduce((m, f) => /^\d+$/.test(f.key) ? Math.max(m, +f.key) : m, 0) + 1; const at = L.findIndex(f => /^\d+$/.test(f.key)); L.splice(at < 0 ? 0 : at, 0, {key: String(mx), label: 'طبقهٔ ' + toFa(mx), units: [], kind: ''}); }
      else { const mx = L.reduce((m, f) => /^B\d+$/i.test(f.key) ? Math.max(m, +f.key.slice(1)) : m, 0) + 1; L.push({key: 'B' + mx, label: 'B' + mx, units: [], kind: 'base'}); }
      pjPaint(); return; }
    if(t.closest('[data-pjlogorm]') && fd){ pjReadForm(fd); pjFlRead(fd); delete fd.logo; pjPaint(); return; }
    const v = t.closest('[data-pjv]'); if(v){ pjSt.v = v.dataset.pjv; pjSt.pid = v.dataset.pid || pjSt.pid || PJ.cur; pjSt.step = 1; if(pjSt.v !== 'info' && pjSt.v !== 'new') pjSt.draft = null; if(pjSt.v === 'info' && pjSt.draft && pjSt.draft.id !== pjSt.pid) pjSt.draft = null; if(pjSt.v === 'new' && !(pjSt.draft && pjSt.draft.__new)) pjSt.draft = null; pjPaint(); return; }
    const go = t.closest('[data-pjgo]'); if(go){ if(go.dataset.pjgo !== PJ.cur) pjSwitch(go.dataset.pjgo); return; }
    if(t.closest('[data-pjrep]')){ document.getElementById('pjModal').hidden = true; try{ homeOpenView('intro'); }catch(err){} return; }
    const acc = t.closest('[data-pjacc],[data-pjrej]');
    if(acc){ const pid = acc.dataset.pjacc || acc.dataset.pjrej, ok = !!acc.dataset.pjacc; const m = pjInvites().find(x => x.pid === pid); if(!m) return;
      acc.disabled = true; try{ await pjAnswer(m, ok); pjPaint();
        if(ok){ const go2 = await askConfirm('به پروژه پیوستید', 'همین حالا وارد «' + ((PJ.all.get(pid) || {}).name || '') + '» شوید؟', 'ورود به پروژه'); if(go2) pjSwitch(pid); } }
      catch(err){ acc.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    /* تصاویر */
    const hu = t.closest('[data-pjhue]'); if(hu){ pjReadForm(pjSt.draft); pjFlRead(pjSt.draft); if(hu.dataset.pjhue === '') delete pjSt.draft.hue; else pjSt.draft.hue = +hu.dataset.pjhue; pjPaint(); return; }
    const hi = t.closest('[data-pjhueimg]'); if(hi){ pjReadForm(pjSt.draft); pjFlRead(pjSt.draft); const img = document.querySelector('#pjBody .pj-logo img'); hi.disabled = true;
      pjHueFromImg(img && img.currentSrc || img && img.src).then(v => { hi.disabled = false; if(v === null){ showDialog('warn', 'رنگ از عکس برداشته نشد', 'عکس پروفایل پروژه را بگذارید یا رنگ را از پالت انتخاب کنید.'); return; } pjSt.draft.hue = v; pjPaint(); try{ shrToast('رنگ پروژه از عکس برداشته شد؛ برای ثبت «ذخیره» را بزنید'); }catch(e){} }); return; }
    const cv = t.closest('[data-pjcov]'); if(cv){ pjReadForm(pjSt.draft); pjFlRead(pjSt.draft); pjSt.draft.cover = +cv.dataset.pjcov; pjPaint(); return; }
    const imr = t.closest('[data-pjimrm]'); if(imr){ pjReadForm(pjSt.draft); pjFlRead(pjSt.draft); const i = +imr.dataset.pjimrm; (pjSt.draft.images || []).splice(i, 1); if(Array.isArray(pjSt.draft.imgTags)) pjSt.draft.imgTags.splice(i, 1); if((pjSt.draft.cover || 0) >= (pjSt.draft.images || []).length) pjSt.draft.cover = 0; pjPaint(); return; }
    if(t.closest('[data-pjblkadd]')){ pjReadForm(pjSt.draft); const B = pjSt.draft.blocks = Array.isArray(pjSt.draft.blocks) ? pjSt.draft.blocks : [];
      const used = new Set(B.map(b => b.c)); let c = ''; for(let i = 0; i < 26 && !c; i++){ const x = String.fromCharCode(65 + i); if(!used.has(x)) c = x; } if(!c) c = 'B' + (B.length + 1);
      B.push({c, n: 'بلوک ' + c}); pjPaint(); return; }
    const brm = t.closest('[data-pjblkrm]'); if(brm){ pjReadForm(pjSt.draft); const b = (pjSt.draft.blocks || [])[+brm.dataset.pjblkrm]; if(!b) return;
      if(!(await askConfirm('حذف ' + (b.n || b.c), '«' + (b.n || b.c) + '» از ساختمان‌های پروژه برداشته شود؟ سوابق ثبت‌شده روی طبقه‌هایش دست نمی‌خورد.', 'حذف'))) return;
      pjSt.draft.blocks.splice(+brm.dataset.pjblkrm, 1); pjPaint(); return; }
    if(t.closest('[data-pjblkbulk]')){ pjReadForm(pjSt.draft);
      const m = fxModal('pjBlkBulk', 'افزودن چند بلوک مشابه', 'برای مجموعه‌هایی مثل ده‌ها ویلا یا چند برج یکسان: یک بار مشخصات را بنویسید، همه با شماره ساخته می‌شوند. بعد هر کدام جدا قابل ویرایش است.', '', false);
      const B0 = m.querySelector('.fx-bd');
      B0.innerHTML = '<div class="pj-bulk"><label>نام پایه<input data-bk="n" value="ویلا"></label><label>پیشوند کد<input data-bk="c" dir="ltr" value="V"></label><label>از شمارهٔ<input data-bk="s" inputmode="numeric" value="1"></label><label>تعداد<input data-bk="k" inputmode="numeric" value="10"></label>'
        + '<label>کاربری<select data-bk="use">' + PJ_USES.map(u => '<option' + (u === 'ویلا' ? ' selected' : '') + '>' + u + '</option>').join('') + '</select></label><label>طبقات روی زمین<input data-bk="up" inputmode="numeric" value="2"></label><label>زیرزمین<input data-bk="dn" inputmode="numeric" value="0"></label><label>واحد در طبقه<input data-bk="per" inputmode="numeric" value="0"></label></div>'
        + '<div class="mod-f"><small data-bkprev="1"></small><button type="button" class="mini go" data-bkgo="1">ساختن</button></div>';
      const val = k => (B0.querySelector('[data-bk="' + k + '"]') || {}).value || '', num = k => parseInt(toEn(val(k)).replace(/[^\d]/g, ''), 10) || 0;
      const prev = () => { const st = num('s') || 1, k = Math.min(200, num('k')); B0.querySelector('[data-bkprev]').textContent = k ? val('n') + ' ' + toFa(st) + ' (' + toEn(val('c')).toUpperCase() + st + ') تا ' + val('n') + ' ' + toFa(st + k - 1) : ''; };
      B0.oninput = prev; prev();
      B0.onclick = e2 => { if(!e2.target.closest('[data-bkgo]')) return; const st = num('s') || 1, k = Math.min(200, num('k')); if(!k) return;
        const B = pjSt.draft.blocks = Array.isArray(pjSt.draft.blocks) ? pjSt.draft.blocks : [], used = new Set(B.map(b => b.c)), pre = toEn(val('c')).replace(/[^A-Za-z0-9-]/g, '').toUpperCase() || 'B';
        let added = 0; for(let i = st; i < st + k; i++){ const c = pre + i; if(used.has(c)) continue; const o = {c, n: val('n') + ' ' + toFa(i), use: val('use')}; if(num('up')) o.up = num('up'); if(num('dn')) o.dn = num('dn'); if(num('per')) o.per = num('per'); B.push(o); added++; }
        m.remove(); pjPaint(); try{ shrToast(toFa(added) + ' بلوک اضافه شد؛ برای ثبت «ذخیرهٔ اطلاعات» را بزنید'); }catch(er){} };
      return; }
    if(t.closest('[data-pjgen]')){ const n = id => parseInt(toEn((document.getElementById(id) || {}).value || ''), 10) || 0;
      const up = n('pjGenUp'), dn = n('pjGenDn'), per = n('pjGenPer');
      if(!up){ showDialog('warn', 'تعداد طبقات', 'تعداد طبقات روی زمین را بنویسید.'); return; }
      pjReadForm(pjSt.draft); pjSt.draft.floorsUp = up; pjSt.draft.floorsDown = dn; pjSt.draft.unitsPer = per;
      pjSt.draft.__fl = pjFloorsGen(up, dn, per, true).map(f => Object.assign({kind:''}, f)); pjPaint(); return; }
    if(t.closest('[data-pjsave="info"]')){
      const d = pjSt.draft; pjReadForm(d);
      if(!d.name){ showDialog('warn', 'نام پروژه', 'نام پروژه را بنویسید.'); return; }
      pjFlRead(d);
      /* وضعیت تازه ← مرحلهٔ سامانه (طراحی/اجرا/تحویل) با تأیید */
      { const stOld = (PJ.all.get(d.id) || {}).status, ph = pjStPhase(d.status); if(d.id === PJ.cur && d.status !== stOld && ph && ph !== (window.__pjPhase || '') && window.pjPhaseApply){
          const lb = (window.MOD_PH.find(x => x[0] === ph) || [])[1] || ph; setTimeout(async () => { if(await askConfirm('مرحلهٔ پروژه', 'وضعیت پروژه «' + d.status + '» شد. مرحلهٔ سامانه هم «' + lb + '» شود؟ بخش‌های فعال پروژه (گزارش‌ها، کارگاه، اسناد…) متناسب با این مرحله تنظیم می‌شوند.', 'بله، تنظیم شود')){ try{ await window.pjPhaseApply(ph); shrToast('مرحلهٔ پروژه: ' + lb); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } } }, 900); } }
      /* بلوک‌ها: کد یکتا و خالی‌نبودن؛ با داشتن بلوک، طبقه‌ها از خود بلوک‌ها ساخته می‌شود */
      if(Array.isArray(d.blocks)){ const seen = new Set(); for(const b of d.blocks){ if(!b.c){ showDialog('warn', 'کد بلوک', 'برای «' + (b.n || 'بلوک') + '» کد کوتاه بنویسید (مثلاً A).'); return; } if(seen.has(b.c)){ showDialog('warn', 'کد تکراری', 'کد «' + b.c + '» دو بار آمده؛ هر بلوک کد یکتا می‌خواهد.'); return; } seen.add(b.c); if(!b.n) b.n = 'بلوک ' + b.c; }
        if(!d.blocks.length) delete d.blocks; }
      /* عوامل پروژه ← پرونده‌ها و چارت: هر طرف با نوع خودش (کارفرما، مشاور/ناظر، پیمانکار) ثبت می‌شود تا در گروه درست چارت بیاید */
      const pjPtySync = async () => { if(d.id !== PJ.cur) return; for(const [k, ty] of [['employer', 'emp'], ['consultant', 'cons'], ['supervisor', 'cons'], ['contractor', 'ctr']]){ for(const n0 of pjArr(d[k])){ const n = String(n0 || '').trim(); if(!n) continue;
          try{ const c = ctrContactOf(n) || {}; if(c.t === ty || (c.t && ty === 'ctr')) continue; await ctrContactSave(n, Object.assign({}, c, {t: ty})); }catch(e){} } }
        try{ ogRepaintChart(); }catch(e){} };
      if(pjBlks(d).length){ d.floors = null; delete d.__fl; d.updated = todayShamsi(); d.updatedBy = activeUserName(); await pjSaveBtn(t.closest('button'), async () => { await pjSaveReg(d); await pjPtySync(); }, 'اطلاعات پروژه ذخیره شد'); return; }
      const fl = (d.__fl || []).filter(f => f.key);
      d.floors = fl.length ? fl.map(f => { const o = {key: f.key, label: f.label || f.key, units: f.units}; if(f.kind) o.kind = f.kind; return o; }) : null;
      delete d.__fl;
      const per = parseInt(toEn((document.getElementById('pjGenPer') || {}).value || ''), 10); if(per) d.unitsPer = per;
      d.updated = todayShamsi(); d.updatedBy = activeUserName();
      await pjSaveBtn(t.closest('button'), async () => { await pjSaveReg(d); await pjPtySync(); }, 'اطلاعات پروژه ذخیره شد');
      return;
    }
    if(t.closest('[data-pjsave="mods"]')){
      const p = Object.assign({}, PJ.all.get(pjSt.pid)); const M = {};
      document.querySelectorAll('#pjBody [data-pjmod]').forEach(c => { if(!c.checked) M[c.dataset.pjmod] = false; });
      p.mods = M;
      await pjSaveBtn(t.closest('button'), () => pjSaveReg(p), 'بخش‌های پروژه ذخیره شد');
      if(p.id === PJ.cur){ try{ homeRender(); }catch(err){} try{ syncKindCaps(); }catch(err){} try{ if(window.wsRefresh) window.wsRefresh(); }catch(err){} }
      return;
    }
    if(t.closest('[data-pjinv]')){
      const nm = String(document.getElementById('pjInvName').value || '').trim(), role = String(document.getElementById('pjInvRole').value || '').trim(), lv = +document.getElementById('pjInvLv').value || 3;
      if(!nm){ showDialog('warn', 'شخص', 'نام کسی را که دعوت می‌کنید بنویسید یا انتخاب کنید.'); return; }
      let real = nm; try{ const L = listNames(); real = L.find(n => nameKey(n) === nameKey(nm)) || (typeof chatKey === 'function' ? L.find(n => chatKey(n) === chatKey(nm)) : '') || nm; }catch(err){}
      await pjSaveBtn(t.closest('button'), () => pjInvite(pjSt.pid, real, role, lv), 'دعوت برای ' + real + ' فرستاده شد');
      pjPaint(); return;
    }
    const mrm = t.closest('[data-pjmrm]'); if(mrm){ const m = pjMemOf(pjSt.pid, mrm.dataset.pjmrm); if(!m) return;
      if(!(await askConfirm('برداشتن از پروژه', m.name + ' دیگر به این پروژه دسترسی ندارد.', 'برداشتن'))) return;
      try{ await pjSaveMem(null, m); pjPaint(); }catch(err){ showDialog('err', 'انجام نشد', friendlyErr(err)); } return; }
    /* پروژهٔ تازه */
    const ph = t.closest('[data-pjph]'); if(ph){ pjReadForm(pjSt.draft); pjSt.draft.phase = ph.dataset.pjph;
      /* طراحی: بخش‌های اجرایی پروژه هم از پیش خاموش */ if(/^design/.test(ph.dataset.pjph)) ['daily', 'crew', 'prc', 'wh', 'qc', 'hse', 'mc', 'sp', 'leave'].forEach(k => { pjSt.draft.mods[k] = false; }); else ['daily', 'crew', 'prc', 'wh', 'qc', 'hse', 'mc', 'sp'].forEach(k => { delete pjSt.draft.mods[k]; });
      pjPaint(); return; }
    const ty = t.closest('[data-pjtype]'); if(ty){ pjReadForm(pjSt.draft); pjSt.draft.type = ty.dataset.pjtype; pjPaint(); return; }
    const pre = t.closest('[data-pjpre]'); if(pre){ const on = new Set(PJ_PRESET[pre.dataset.pjpre]); PJ_MODS.forEach(m => { pjSt.draft.mods[m.k] = on.has(m.k) ? true : false; }); pjPaint(); return; }
    const ig = t.closest('[data-pjimpgo]'); if(ig){ const d = pjSt.draft; pjReadForm(d); d.pty = (d.pty || []).filter(x => x.n);
      document.querySelectorAll('#pjBody [data-pjimp]:checked').forEach(c => { if(!d.pty.some(x => nameKey(x.n) === nameKey(c.dataset.pjimp))) d.pty.push({n: c.dataset.pjimp, t: c.dataset.pjimpt === 'own' ? 'emp' : (c.dataset.pjimpt || 'ctr'), d: ''}); });
      if(!d.pty.length) d.pty.push({n: '', t: 'cons', d: ''}); pjPaint(); return; }
    const wa = t.closest('[data-pjwadd]'); if(wa){ const d = pjSt.draft; pjReadForm(d); d[wa.dataset.pjwadd].push(wa.dataset.pjwadd === 'ppl' ? {n: '', r: ''} : {n: '', t: 'cons', d: ''}); pjPaint(); return; }
    const wd = t.closest('[data-pjwdel]'); if(wd){ const d = pjSt.draft; pjReadForm(d); const [g, i] = wd.dataset.pjwdel.split('|'); d[g].splice(+i, 1); if(!d[g].length) d[g].push(g === 'ppl' ? {n: '', r: ''} : {n: '', t: 'cons', d: ''}); pjPaint(); return; }
    const stp = t.closest('[data-pjstep]'); if(stp){ const d = pjSt.draft; pjReadForm(d);
      document.querySelectorAll('#pjBody [data-pjnmod]').forEach(c => { d.mods[c.dataset.pjnmod] = c.checked; });
      if(pjSt.step === 1 && +stp.dataset.pjstep > 1 && !d.name){ showDialog('warn', 'نام پروژه', 'نام پروژه را بنویسید.'); return; }
      pjSt.step = +stp.dataset.pjstep; pjPaint(); return; }
    if(t.closest('[data-pjcreate]')){
      const d = pjSt.draft; pjReadForm(d);
      const id = 'p' + Date.now().toString(36);
      const M = {}; PJ_MODS.forEach(m => { if(d.mods[m.k] === false) M[m.k] = false; });
      const up = parseInt(d.floorsUp, 10) || 0, dn = parseInt(d.floorsDown, 10) || 0, per = parseInt(d.unitsPer, 10) || 0;
      const p = {id, name: d.name, type: d.type, status: d.status, start: d.start || '', province: d.province || '', city: d.city || '', employer: d.employer || '', floorsUp: d.floorsUp || '', floorsDown: d.floorsDown || '', unitsPer: per || '', units: d.units || '',
        mods: M, floors: up ? pjFloorsGen(up, dn, per, true) : null, blocks: (Array.isArray(d.blocks) ? d.blocks.filter(b => b && b.c) : []), created: todayShamsi(), by: activeUserName(), posLib: true, phase: d.phase || 'build',
        /* طرف‌ها همین‌جا ذخیره نمی‌شوند (آن موقع پروژهٔ فعلی پروژهٔ دیگری است)؛ با اولین ورود به پروژهٔ تازه در همان پروژه ثبت می‌شوند */
        seed: (d.pty || []).filter(x => x.n).length ? {pty: (d.pty || []).filter(x => x.n)} : undefined};
      p.seed = Object.assign({}, p.seed || {}, {phase: d.phase || 'build', chart: 1});
      Object.keys(p).forEach(k => { if(p[k] === '') delete p[k]; });
      const ok = await pjSaveBtn(t.closest('button'), async () => { await pjSaveReg(p); await pjSaveMem({pid: id, name: activeUserName(), role: '', level: 1, state: PJ_ST_ON, by: activeUserName()}, null);
        /* تیم: هر نفر با سمتش دعوت می‌شود؛ طرف‌ها پرونده (کارت) می‌گیرند */
        for(const x of (d.ppl || []).filter(x => x.n && nameKey(x.n) !== nameKey(activeUserName()))){ try{ await pjSaveMem({pid: id, name: x.n, role: x.r || '', state: PJ_ST_INV, by: activeUserName()}, null); }catch(e){} }
      }, 'پروژهٔ «' + p.name + '» ساخته شد');
      if(ok){ pjSt.draft = null; pjSt.v = 'mem'; pjSt.pid = id; pjPaint(); }
      return;
    }
  }
  const pjPtyRole = x => x.t === 'cons' ? (/طراح/.test(x.d || '') || !x.d ? 'طراح' + (x.d ? ' ' + x.d.replace(/^طراح(ی)?\s*/, '') : '') : 'مشاور ' + x.d) : undefined;
  /* بعد از بارگذاری داده‌های هر پروژه (یک بار در هر نشست) —
     ۱) پروژهٔ تازه: طرف‌هایی که هنگام ساختن تعریف شدند، حالا در خود همین پروژه ثبت می‌شوند؛
     ۲) به‌روزرسانی دسترسی‌ها با قالب تازهٔ سمت‌ها (فقط افزودنی) و روشن شدن حالت سمت‌محور اگر کسی اجازه‌ای از دست ندهد. */
  const OG_TPL_VER = '4';
  window.pjAfterLoad = function(){
    if(window.pjAfterLoad.done) return; window.pjAfterLoad.done = true;
    setTimeout(async () => {
      let adm = false; try{ adm = isAdminUser(); }catch(e){} if(!adm) return;
      const p = pjCur();
      if(p && p.id && p.id !== 'p1' && p.seed && PJ.cur === p.id){
        try{ if(p.seed.phase){ const P0 = (window.MOD_PH || []).find(x => x[0] === p.seed.phase); await fxPut('ماژول‌های پروژه', 'cfg', {off: P0 ? P0[2].slice() : [], phase: p.seed.phase, use: '', by: activeUserName(), at: Date.now()}); try{ window.modLoad && window.modLoad(true); }catch(e){} } }catch(e){ console.warn('seed phase', e); }
        const openChart = !!p.seed.chart;
        try{ for(const x of (p.seed.pty || [])){ if(!x || !x.n) continue; await ctrContactSave(x.n, Object.assign({}, ctrContactOf(x.n) || {}, {t: x.t, d: x.d || undefined, ro: pjPtyRole(x)})); }
          const q = Object.assign({}, p); delete q.seed; await pjSaveReg(q); }catch(e){ console.warn('seed', e); }
        /* بعد از ساختن پروژه: چارت سازمانی باز می‌شود تا همه جایگاه و سمت بگیرند (دسترسی‌ها از سمت می‌آید) */
        if(openChart) setTimeout(() => { try{ window.ogSetupStart ? window.ogSetupStart() : window.ogDeskOpen(); shrToast('پروژه آماده است؛ گروه‌ها و تیم‌ها را در چارت بچینید. اعضا در اولین ورود اطلاعات و جایگاهشان را تکمیل می‌کنند'); }catch(e){} }, 800);
      }
      try{
        const L = await fxList(RULES_K, true), x = (L || []).find(r => r.id === 'cfg'), cur = Object.assign({}, (x && x.o && x.o.v) || {});
        if(String(cur.tplVer || '') === OG_TPL_VER) return;
        const n = await ogApplyTpl(ogTplMissing());
        let posOn = cur.accMode === 'pos';
        if(!posOn){ let I = []; try{ I = permModeImpact(ogPeople()); }catch(e){ I = [{}]; } if(!I.length){ cur.accMode = 'pos'; posOn = true; } }
        cur.tplVer = OG_TPL_VER;
        await fxPut(RULES_K, 'cfg', {v: cur, by: activeUserName(), at: Date.now()});
        try{ Object.keys(window.__pmRules).forEach(k => delete window.__pmRules[k]); Object.assign(window.__pmRules, cur); localStorage.setItem('siteLogM.rules.' + pjHdrId(), JSON.stringify(cur)); }catch(e){}
        /* بی‌صدا: به‌روزرسانی داخلی؛ فقط در کنسول ثبت می‌شود */
        if(n || posOn) console.info('tpl migrate', n);
      }catch(e){ console.warn('tpl migrate', e); }
    }, 4000);
  };
  async function pjSaveBtn(b, fn, okMsg){
    if(pjSt.busy) return false; pjSt.busy = true; const t0 = b ? b.innerHTML : ''; if(b){ b.disabled = true; b.textContent = 'در حال ذخیره…'; }
    try{ await fn(); try{ if(typeof toast === 'function') toast(okMsg); }catch(e){} if(b){ b.innerHTML = PJ_I.ok + 'ذخیره شد'; setTimeout(() => { if(b.isConnected){ b.disabled = false; b.innerHTML = t0; } }, 1400); } return true; }
    catch(err){ if(b){ b.disabled = false; b.innerHTML = t0; } showDialog('err', 'ذخیره نشد', friendlyErr(err)); return false; }
    finally{ pjSt.busy = false; }
  }

