  /* ====== سیستم کدینگ اسناد (۳۱۴، بازنویسی ۳۱۷ بر پایهٔ ISO 19650) ======
     استاندارد جهانی نام‌گذاری اطلاعات پروژه (BS EN ISO 19650-2، پیوست ملی بریتانیا):
       شناسهٔ سند (Container ID) = پروژه-پدیدآورنده-حجم/زون-تراز-نوع اطلاعات-نقش (دیسیپلین)-شماره      مثال: SBM-ISA-ZZ-03-DR-S-0100
       وضعیت (Suitability) و ویرایش جزء شناسه نیستند؛ کنار آن می‌آیند:                           S3 · P02   یا   A1 · C01
     ـ ZZ = چند/همه، XX = هیچ (هر بخشی که خالی بماند XX می‌شود). ویرایش: P01، P02… پیش از تأیید، C01، C02… پس از تأیید (A/B/CR).
     ـ مراحل: RIBA Plan of Work 2020 (۰ تا ۷).
     ـ شناسه در «شمارهٔ مدرک» ذخیره می‌شود و در همهٔ ویرایش‌ها ثابت است؛ نام فایل = شناسه-وضعیت-ویرایش.
     ـ الگوی دوم («نمونهٔ پروژه») همان کدینگ نمونهٔ ISATIS است. هر دو کاملاً قابل ویرایش‌اند (قالب، جدول‌ها، نشانهٔ خالی). */
  const DC_K = 'کدینگ اسناد', DC_REC_K = 'کد سند';
  const DC_KINDS = [['design', 'سند طراحی'], ['contract', 'قرارداد'], ['statement', 'صورت وضعیت'], ['letter', 'نامه'], ['minute', 'صورتجلسه'], ['trn', 'ترنسمیتال'], ['sub', 'سابمیتال'], ['rfi', 'استعلام فنی (RFI)']];
  /* نظام مراحل: RIBA یا فازهای رایج ایران؛ مرحلهٔ هر سند از مرحلهٔ پروژه (طراحی فاز ۱/۲) پیشنهاد می‌شود */
  const DC_STG_SETS = {
    riba: [['0', 'راهبرد (RIBA 0)'], ['1', 'آماده‌سازی و بریف (RIBA 1)'], ['2', 'طراحی مفهومی (RIBA 2)'], ['3', 'هماهنگی فضایی (RIBA 3)'], ['4', 'طراحی فنی (RIBA 4)'], ['5', 'ساخت (RIBA 5)'], ['6', 'تحویل (RIBA 6)'], ['7', 'بهره‌برداری (RIBA 7)']],
    iran: [['F0', 'فاز صفر — مطالعات و امکان‌سنجی'], ['F1', 'فاز یک — طراحی مقدماتی'], ['F2', 'فاز دو — طراحی تفصیلی و اجرایی'], ['F3', 'فاز سه — نظارت و اجرا'], ['AB', 'چون‌ساخت (ازبیلت)']]
  };
  window.DC_STG_SETS = DC_STG_SETS;
  /* مرحلهٔ پیش‌فرض سند از مرحلهٔ پروژه: طراحی فاز ۱ ← F1 / RIBA 2، طراحی فاز ۲ ← F2 / RIBA 4، اجرا ← F3 / RIBA 5 */
  function dcStgOfProject(){ let ph = ''; try{ ph = window.__pjPhase || ''; }catch(e){} const L = dcTab('stg').map(x => String(x[0]));
    const C = {design1: ['F1', '2', 'R2', 'R1', 'P0'], design2: ['F2', '4', 'R4', 'R3'], build: ['F3', '5', 'R5'], finish: ['F3', '5', 'R5'], handover: ['AB', '6', 'R6', 'R5']}[ph] || [];
    return C.find(x => L.indexOf(x) !== -1) || ''; }
  /* نام بین‌المللی بخش‌های کد (اصطلاحات ISO 19650)؛ یک جا برای ترانسمیتال و فرم اسناد طراحی */
  window.DC_EN = {P: 'Project', BLD: 'Building', ORG: 'Originator', STG: 'Stage', Z: 'Volume / Zone', LVL: 'Level', TYP: 'Type', DSC: 'Role / Discipline', SH: 'Sheet No.', L: 'Sheet', SUIT: 'Suitability', REV: 'Revision'};
  const DC_TOK = {STY: 'نوع صورت وضعیت', P: 'پروژه', BLD: 'ساختمان', L: 'شمارهٔ برگ', ORG: 'پدیدآورنده', Z: 'حجم / زون', LVL: 'تراز', TYP: 'نوع اطلاعات', DSC: 'نقش / دیسیپلین', SH: 'شماره', STG: 'مرحله', SUIT: 'وضعیت', REV: 'ویرایش', NO: 'شمارهٔ سند', CNO: 'شمارهٔ قرارداد', ADD: 'الحاقیه', DATE: 'تاریخ'};
  const DC_PRESETS = {
    iso: {nm: 'ISO 19650 (استاندارد جهانی)', prj: '', org: '', sep: '-', na: 'XX', multi: 'ZZ', multiDsc: 'Z', rev: 'ISO', shW: 4,
      pat: {design: '{P}-{ORG}-{Z}-{LVL}-{TYP}-{DSC}-{SH}', contract: '{P}-{ORG}-ZZ-XX-CT-K-{NO}', statement: '{P}-{ORG}-ZZ-XX-VA-Q-{CNO}.{STY}{NO}-{REV}', letter: '{P}-{ORG}-ZZ-XX-CO-Z-{NO}',
        minute: '{P}-{ORG}-ZZ-XX-MI-Z-{NO}', trn: '{P}-{ORG}-ZZ-XX-IE-Z-{NO}', sub: '{P}-{ORG}-ZZ-XX-SU-{DSC}-{NO}', rfi: '{P}-{ORG}-ZZ-XX-RI-{DSC}-{NO}'},
      tail: '{SUIT}-{REV}',
      t: {
        org: [],
        sty: [['IP', 'موقت'], ['IN', 'مستقل'], ['FA', 'قطعی']],
        zn: [['ZZ', 'همهٔ بخش‌ها']],
        lvl: [],
        dsc: [['A', 'معماری'], ['S', 'سازه'], ['M', 'تأسیسات مکانیکی'], ['E', 'تأسیسات الکتریکال'], ['P', 'لوله‌کشی و بهداشتی'], ['H', 'تهویهٔ مطبوع (HVAC)'], ['Y', 'اطفای حریق'], ['I', 'طراحی داخلی'],
          ['Y', 'نما'], ['L', 'محوطه'], ['C', 'عمران و ابنیه'], ['C', 'ژئوتکنیک'], ['D', 'زهکشی و راه'], ['G', 'نقشه‌برداری'], ['Q', 'متره و برآورد'], ['K', 'کارفرما'], ['W', 'پیمانکار'], ['X', 'پیمانکار جزء'],
          ['F', 'بهره‌برداری و نگهداری'], ['T', 'شهرسازی'], ['B', 'بازرسی ساختمان'], ['Z', 'مدیریت پروژه'], ['Z', 'ایمنی'], ['Z', 'سایر']],
        typ: [['DR', 'نقشه'], ['DR', 'شاپ‌دراوینگ'], ['DR', 'دیتیل اجرایی'], ['M3', 'مدل‌سازی (BIM)'], ['M2', 'مدل دوبعدی'], ['CM', 'مدل تجمیعی'], ['VS', 'رندر'], ['AF', 'انیمیشن'], ['CA', 'محاسبات'],
          ['SP', 'مشخصات فنی'], ['RP', 'گزارش فنی'], ['MS', 'دستورالعمل'], ['PR', 'برنامهٔ زمانی'], ['SH', 'فهرست نقشه‌ها'], ['SA', 'جدول فضاها'], ['RD', 'شناسنامهٔ فضا'], ['BQ', 'متره و برآورد'], ['CP', 'برآورد هزینه'],
          ['CR', 'گزارش تداخلات'], ['SU', 'نقشه‌برداری'], ['HS', 'ایمنی و بهداشت'], ['PP', 'ارائه'], ['SN', 'فهرست نواقص'], ['FN', 'یادداشت فنی'], ['DB', 'پایگاه داده'], ['IE', 'تبادل اطلاعات'], ['RI', 'استعلام فنی (RFI)'], ['MI', 'صورتجلسه'], ['CO', 'مکاتبات']],
        stg: [['0', 'راهبرد (RIBA 0)'], ['1', 'آماده‌سازی و بریف (RIBA 1)'], ['2', 'طراحی مفهومی (RIBA 2)'], ['3', 'هماهنگی فضایی (RIBA 3)'], ['4', 'طراحی فنی (RIBA 4)'], ['5', 'ساخت (RIBA 5)'], ['6', 'تحویل (RIBA 6)'], ['7', 'بهره‌برداری (RIBA 7)']],
        suit: [['S0', 'رد شده'], ['S3', 'در حال بررسی'], ['S4', 'نزد مشاور/کارفرما'], ['S3', 'نیاز به اصلاح'], ['B1', 'تأیید مشروط'], ['A1', 'تأیید شده'], ['A1', 'برای اجرا'], ['CR', 'چون‌ساخت (ازبیلت)']],
        sh: ''
      }},
    /* دقیقاً طبق فرم کدینگ ISATIS (SB-R3-PMO-CD-R00): پروژه-ساختمان-مرحلهٔ RIBA-استون-تراز-رشته-نوع سند-شمارهٔ شیت (نوع نقشه از جدول رشته)-شمارهٔ برگ-ویرایش
       نمونه: SB-MRT-R4-S1-FND-STR-DRW-0100-01-R01؛ (x) در تراز = شمارهٔ طبقه/برش */
    isatis: {nm: 'ISATIS (فرم کدینگ پروژه)', prj: '', org: '', sep: '-', na: 'NA', multi: 'TFL', multiDsc: 'PMO', rev: 'R00', shW: 4,
      pat: {design: '{P}-{BLD}-{STG}-{Z}-{LVL}-{DSC}-{TYP}-{SH}-{L}-{REV}', contract: '{P}-CTR-{NO}-{ADD}', statement: '{P}-STM-{CNO}-{STY}-{NO}-{REV}', letter: '{P}-LTR-{NO}',
        minute: '{P}-MOM-{DATE}-{NO}', trn: '{P}-TRN-{NO}', sub: '{P}-SUB-{DSC}-{NO}-{REV}', rfi: '{P}-RFI-{DSC}-{NO}'},
      tail: '',
      t: {
        org: [], bld: [], sty: [['TMP', 'موقت'], ['IND', 'مستقل'], ['FIN', 'قطعی']],
        stg: [['R1', 'Riba 1'], ['R2', 'Riba 2'], ['R3', 'Riba 3'], ['R4', 'Riba 4'], ['R5', 'Riba 5']],
        zn: [],
        lvl: [['PLE', 'Pile — شمع'], ['FND', 'Foundation — فونداسیون'], ['BSM', 'Basement — زیرزمین'], ['GRD', 'Ground — همکف'], ['MEZ(x)', 'Mezzanine — نیم‌طبقه'], ['FLR(x)', 'Floor — طبقه'], ['TFL(x)', 'Typical Floor — طبقات تیپ'], ['RF', 'Roof — بام'], ['EL', 'Elevation — نما'], ['SEC(x)', 'Section — برش'], ['SP', 'Site Plan — سایت پلان']],
        dsc: [['ARC', 'Architectural — معماری'], ['MEP', 'Mechanical & Electrical & Plumbing — تأسیسات (MEP)'], ['MEC', 'Mechanical — تأسیسات مکانیکی'], ['ELE', 'Electrical — تأسیسات الکتریکال'], ['PLM', 'Plumbing — لوله‌کشی و بهداشتی'], ['STR', 'Structural — سازه'], ['ID', 'Interior Design — طراحی داخلی'], ['PMO', 'Project Management — مدیریت پروژه']],
        typ: [['DRW', 'Drawing — نقشه'], ['RD', 'Rendering & Moodboard — رندر و مودبورد'], ['SCH', 'Time Schedule — برنامهٔ زمانی'], ['RPT', 'Report — گزارش'], ['CNT', 'Calculation Note — دفترچهٔ محاسبات'], ['SPC', 'Specification — مشخصات فنی'], ['CD', 'Coding — کدینگ'], ['COV', 'Cover — جلد'], ['DLST', 'Drawing List — فهرست نقشه‌ها'], ['GEN', 'General Note — یادداشت‌های عمومی'], ['SIG', 'Sign — علائم'], ['LAN', 'Landscape — محوطه'], ['LAY', 'Layout — لی‌آوت'], ['DT', 'Detail — جزئیات']],
        suit: [],
        sh: 'ARC 0000 = Cover — جلد' + '\n' + 'ARC 0001 = Index — فهرست' + '\n' + 'ARC 0020 = General Note — یادداشت‌های عمومی' + '\n' + 'ARC 0050 = General Symbol — علائم عمومی' + '\n' + 'ARC 0100 = Plans & Area — پلان‌ها و مساحت' + '\n' + 'ARC 0200 = Site Plan — سایت پلان' + '\n' + 'ARC 0300 = Site Plan Detail — جزئیات سایت پلان' + '\n' + 'ARC 0400 = Foundation Formwork — قالب‌بندی فونداسیون' + '\n' + 'ARC 0500 = Formwork Plan — پلان قالب‌بندی' + '\n' + 'ARC 0600 = Formwork Wall — قالب‌بندی دیوار' + '\n' + 'ARC 0700 = Formwork Stairs — قالب‌بندی پله' + '\n' + 'ARC 1000 = General Plan-Dimension Plan — پلان ابعادی' + '\n' + 'ARC 1200 = Roof Plan, Helipad & Roof Garden — پلان بام، هلی‌پد و روف‌گاردن' + '\n' + 'ARC 1300 = Base Course Wall Plan — پلان دیوارچینی' + '\n' + 'ARC 1400 = Furniture Plan — پلان مبلمان' + '\n' + 'ARC 1500 = Flooring Plan — پلان کفسازی' + '\n' + 'ARC 2000 = Elevation — نما' + '\n' + 'ARC 2100 = Elevation Detail — جزئیات نما' + '\n' + 'ARC 2200 = Elevation Door & Window Type — نمای تیپ در و پنجره' + '\n' + 'ARC 3000 = Section — برش' + '\n' + 'ARC 3100 = Wall Section — برش دیوار' + '\n' + 'ARC 4000 = Enlarged Room — پلان بزرگ‌نمایی اتاق' + '\n' + 'ARC 4100 = Enlarged Kitchen — بزرگ‌نمایی آشپزخانه' + '\n' + 'ARC 4200 = Enlarged Service — بزرگ‌نمایی سرویس‌ها' + '\n' + 'ARC 4300 = Enlarged General — بزرگ‌نمایی عمومی' + '\n' + 'ARC 5000 = Enlarged Stairs — بزرگ‌نمایی پله' + '\n' + 'ARC 5100 = Enlarged Lift Lobby — بزرگ‌نمایی لابی آسانسور' + '\n' + 'ARC 5200 = Enlarged Escalator — بزرگ‌نمایی پله‌برقی' + '\n' + 'ARC 5300 = Enlarged General Stair — بزرگ‌نمایی پله عمومی' + '\n' + 'ARC 6000 = Ceiling Plan — پلان سقف' + '\n' + 'ARC 7000 = Door & Window Type Table — جدول تیپ در و پنجره' + '\n' + 'ARC 7200 = Door Type Elevation & Detailing — نما و جزئیات تیپ درها' + '\n' + 'ARC 8000 = Finishing Table — جدول نازک‌کاری' + '\n' + 'ARC 9000 = Base Course Detail — جزئیات دیوارچینی' + '\n' + 'ARC 9050 = WallPost Detail — جزئیات وال‌پست' + '\n' + 'ARC 9100 = Lintel Detail — جزئیات نعل‌درگاه' + '\n' + 'ARC 9150 = Masonry Wall Detail — جزئیات دیوار بنایی' + '\n' + 'ARC 9200 = Flooring Detail — جزئیات کفسازی' + '\n' + 'ARC 9250 = Ceiling Detail — جزئیات سقف' + '\n' + 'ARC 9300 = General Detail — جزئیات عمومی' + '\n' + 'STR 0000 = Cover — جلد' + '\n' + 'STR 0001 = Index — فهرست' + '\n' + 'STR 0020 = General Note — یادداشت‌های عمومی' + '\n' + 'STR 0100 = Pile Design — طراحی شمع' + '\n' + 'STR 0200 = Foundation — فونداسیون' + '\n' + 'STR 0300 = Column Type — تیپ ستون‌ها' + '\n' + 'STR 0400 = Section Column — مقطع ستون' + '\n' + 'STR 0500 = Base Plate Column — صفحه‌ستون' + '\n' + 'STR 0600 = Slab — دال' + '\n' + 'STR 0700 = Framing — قاب‌بندی' + '\n' + 'STR 0800 = Connection — اتصالات' + '\n' + 'STR 0900 = Retaining Wall — دیوار حائل' + '\n' + 'STR 1000 = Shear Wall — دیوار برشی' + '\n' + 'STR 1100 = Stairs Structural Design — طراحی سازهٔ پله' + '\n' + 'STR 1200 = Detail — جزئیات' + '\n' + 'ELE 0000 = Cover — جلد' + '\n' + 'ELE 0001 = Index — فهرست' + '\n' + 'ELE 0100 = General Note — یادداشت‌های عمومی' + '\n' + 'ELE 0200 = Legend — راهنما' + '\n' + 'ELE 1000 = Lighting System — سیستم روشنایی' + '\n' + 'ELE 1100 = Floor Lighting System — روشنایی کف' + '\n' + 'ELE 1200 = Safety Lighting System — روشنایی اضطراری' + '\n' + 'ELE 1300 = Façade Lighting System — روشنایی نما' + '\n' + 'ELE 2000 = Socket Outlet System — پریزها' + '\n' + 'ELE 2100 = Mechanical Outlet System — پریزهای تأسیساتی' + '\n' + 'ELE 3000 = BMS — مدیریت هوشمند ساختمان' + '\n' + 'ELE 3100 = Access Control System — کنترل تردد' + '\n' + 'ELE 3200 = PMS — PMS' + '\n' + 'ELE 4000 = GPON — GPON' + '\n' + 'ELE 4100 = LAN & Data Network — شبکهٔ داده' + '\n' + 'ELE 4200 = Telephone System — تلفن' + '\n' + 'ELE 4300 = MATV — آنتن مرکزی' + '\n' + 'ELE 4400 = Sound System — صوت' + '\n' + 'ELE 4500 = CCTV System — دوربین مداربسته' + '\n' + 'ELE 4600 = Intercom System — آیفون و اینترکام' + '\n' + 'ELE 5000 = Cable Tray — سینی کابل' + '\n' + 'ELE 5100 = Busduct System — باس‌داکت' + '\n' + 'ELE 5200 = Trunking System — ترانکینگ' + '\n' + 'ELE 6000 = Fire Alarm System — اعلام حریق' + '\n' + 'ELE 6100 = Fire Alarm Top of False Ceiling — اعلام حریق بالای سقف کاذب' + '\n' + 'ELE 6200 = ECS & SOS — ECS و SOS' + '\n' + 'ELE 6400 = GRMS — GRMS' + '\n' + 'ELE 7000 = Riser Diagram — رایزر دیاگرام' + '\n' + 'ELE 7100 = Electrical Panel SLD — تابلوها (SLD)' + '\n' + 'ELE 8000 = Earthing System — ارتینگ' + '\n' + 'ELE 8100 = Bonding System — همبندی' + '\n' + 'ELE 8200 = Earthing Lighting Systems — ارت روشنایی' + '\n' + 'ELE 9000 = Detail — جزئیات' + '\n' + 'ID 0000 = Cover — جلد' + '\n' + 'ID 0001 = Index — فهرست' + '\n' + 'ID 0100 = General Info — اطلاعات عمومی' + '\n' + 'ID 0200 = Furniture & Equipment — مبلمان و تجهیزات' + '\n' + 'ID 0300 = Ceiling — سقف' + '\n' + 'ID 0400 = Flooring — کفسازی' + '\n' + 'ID 0500 = Interior View — نمای داخلی' + '\n' + 'ID 0600 = Lighting — نورپردازی' + '\n' + 'ID 0700 = LV Equipment (Keys & Sockets) — کلید و پریز' + '\n' + 'ID 0800 = Material Layout — چیدمان متریال' + '\n' + 'MEC 0000 = Cover — جلد' + '\n' + 'MEC 0001 = Drawing List — فهرست نقشه‌ها' + '\n' + 'MEC 0020 = General Notes — یادداشت‌های عمومی' + '\n' + 'MEC 1000 = Sewage System — فاضلاب' + '\n' + 'MEC 1100 = Rain Water System — آب باران' + '\n' + 'MEC 2000 = Domestic Water System — آب مصرفی' + '\n' + 'MEC 3000 = Exhaust Air System — تخلیهٔ هوا' + '\n' + 'MEC 3100 = HVAC Ducting Fresh Air — کانال هوای تازه' + '\n' + 'MEC 3200 = HVAC Ducting SU & RE — کانال رفت و برگشت' + '\n' + 'MEC 4000 = AHU & Fancoil Piping — لوله‌کشی هواساز و فن‌کویل' + '\n' + 'MEC 4100 = DX Piping System — لوله‌کشی DX' + '\n' + 'MEC 5000 = Firebox — جعبه آتش‌نشانی' + '\n' + 'MEC 5100 = Sprinkler — اسپرینکلر' + '\n' + 'MEC 6000 = Smoke Management System — مدیریت دود' + '\n' + 'MEC 7000 = Flow Diagram — فلو دیاگرام' + '\n' + 'MEC 7100 = Equipment Layout — چیدمان تجهیزات' + '\n' + 'MEC 7200 = Equipment Schedule — جدول تجهیزات' + '\n' + 'MEC 7300 = Equipment Weight — وزن تجهیزات' + '\n' + 'MEC 8000 = Detail — جزئیات' + '\n' + 'PLM 0000 = Cover — جلد' + '\n' + 'PLM 0001 = Drawing List — فهرست نقشه‌ها' + '\n' + 'PLM 0020 = General Notes — یادداشت‌های عمومی' + '\n' + 'PLM 1000 = Sewage System — فاضلاب' + '\n' + 'PLM 1100 = Rain Water System — آب باران' + '\n' + 'PLM 2000 = Domestic Water System — آب مصرفی' + '\n' + 'PLM 3000 = Exhaust Air System — تخلیهٔ هوا' + '\n' + 'PLM 3100 = HVAC Ducting Fresh Air — کانال هوای تازه' + '\n' + 'PLM 3200 = HVAC Ducting SU & RE — کانال رفت و برگشت' + '\n' + 'PLM 4000 = AHU & Fancoil Piping — لوله‌کشی هواساز و فن‌کویل' + '\n' + 'PLM 4100 = DX Piping System — لوله‌کشی DX' + '\n' + 'PLM 5000 = Firebox — جعبه آتش‌نشانی' + '\n' + 'PLM 5100 = Sprinkler — اسپرینکلر' + '\n' + 'PLM 6000 = Smoke Management System — مدیریت دود' + '\n' + 'PLM 7000 = Flow Diagram — فلو دیاگرام' + '\n' + 'PLM 7100 = Equipment Layout — چیدمان تجهیزات' + '\n' + 'PLM 7200 = Equipment Schedule — جدول تجهیزات' + '\n' + 'PLM 7300 = Equipment Weight — وزن تجهیزات' + '\n' + 'PLM 8000 = Detail — جزئیات' + '\n' + 'MEP 0000 = Cover — جلد' + '\n' + 'MEP 0001 = Drawing List — فهرست نقشه‌ها' + '\n' + 'MEP 0020 = General Notes — یادداشت‌های عمومی' + '\n' + 'MEP 1000 = Sewage System — فاضلاب' + '\n' + 'MEP 1100 = Rain Water System — آب باران' + '\n' + 'MEP 2000 = Domestic Water System — آب مصرفی' + '\n' + 'MEP 3000 = Exhaust Air System — تخلیهٔ هوا' + '\n' + 'MEP 3100 = HVAC Ducting Fresh Air — کانال هوای تازه' + '\n' + 'MEP 3200 = HVAC Ducting SU & RE — کانال رفت و برگشت' + '\n' + 'MEP 4000 = AHU & Fancoil Piping — لوله‌کشی هواساز و فن‌کویل' + '\n' + 'MEP 4100 = DX Piping System — لوله‌کشی DX' + '\n' + 'MEP 5000 = Firebox — جعبه آتش‌نشانی' + '\n' + 'MEP 5100 = Sprinkler — اسپرینکلر' + '\n' + 'MEP 6000 = Smoke Management System — مدیریت دود' + '\n' + 'MEP 7000 = Flow Diagram — فلو دیاگرام' + '\n' + 'MEP 7100 = Equipment Layout — چیدمان تجهیزات' + '\n' + 'MEP 7200 = Equipment Schedule — جدول تجهیزات' + '\n' + 'MEP 7300 = Equipment Weight — وزن تجهیزات' + '\n' + 'MEP 8000 = Detail — جزئیات'
      }}
  };
  window.__dcCfg = null;
  /* ISATIS: جدول‌های فرم کدینگ + هرچه پروژه افزوده (اجتماع؛ برچسب ذخیره‌شده مقدم) */
  /* «مرحله» مجموعهٔ جایگزین است (RIBA یا فازهای ایران یا فهرست خود پروژه)، نه افزودنی: اگر جدول ذخیره‌شده هیچ‌کدام از کدهای پیش‌فرض را ندارد، همان جدول ذخیره‌شده ملاک است */
  const dcStgPick = (D, S) => { const d = new Set((D || []).map(x => String(x[0]))); return Array.isArray(S) && S.length && !S.some(x => d.has(String(x[0]))) ? S.slice() : null; };
  const dcUnion = (A, B) => { const M = new Map(); (A || []).forEach(x => M.set(String(x[0]), x)); (B || []).forEach(x => M.set(String(x[0]), x)); return Array.from(M.values()); };
  const dcShUnion = (a, b) => { const M = new Map(); String(a || '').split('\n').concat(String(b || '').split('\n')).forEach(l => { const m = /^\s*([A-Za-z]+\s+\d{2,6})\s*=/.exec(l); if(m) M.set(m[1].toUpperCase().replace(/\s+/, ' '), l.trim()); }); return Array.from(M.values()).join('\n'); };
  /* تنظیم کدینگ فقط وقتی window.__dcCfg عوض شود دوباره ساخته می‌شود */
  let dcMemo = {src: undefined, pj: '', v: null};
  function dcCfg(){ const src = window.__dcCfg || null; let pj = ''; try{ pj = localStorage.getItem('siteLogM.project.v1') || ''; }catch(e){}
    if(dcMemo.v && dcMemo.src === src && dcMemo.pj === pj) return dcMemo.v; const v = dcCfgBuild(); v.ver = ++dcVerN; dcMemo = {src, pj, v}; return v; }
  let dcVerN = 0;
  function dcCfgBuild(){ const r = dcCfg0(), c = window.__dcCfg || {};
    if(r.preset === 'isatis' && c.t){ const d = DC_PRESETS.isatis.t; ['bld', 'stg', 'zn', 'lvl', 'dsc', 'typ'].forEach(k => { r.t[k] = (k === 'stg' && dcStgPick(d.stg, c.t.stg)) || dcUnion(d[k], c.t[k]); }); r.t.sh = dcShUnion(d.sh, c.t.sh);
      if(c.pat && c.pat.design && c.pat.design.indexOf('{L}') === -1 && /\{SH\}/.test(c.pat.design)) r.pat.design = c.pat.design.replace('{SH}', '{SH}' + r.sep + '{L}'); }
    /* کاربرد کدینگ در هر بخش سایت (مدیریت سامانه ← کدینگ اسناد): main = استاندارد پایه، iso/isatis = الگوی همان استاندارد، off = بدون کد */
    const U = r.use || {}; Object.keys(U).forEach(k => { const u = U[k]; if(u === 'off'){ r.pat[k] = ''; if(k === 'design') r.tail = ''; } else if(u && u !== 'main' && DC_PRESETS[u]){ r.pat[k] = DC_PRESETS[u].pat[k] || r.pat[k]; if(k === 'design') r.tail = DC_PRESETS[u].tail || ''; } });
    /* هر استاندارد جدول کدهای خودش را دارد (T)؛ فرم‌ها و کدها از جدول همان استانداردی می‌خوانند که «اسناد طراحی» به کار می‌برد (tp) */
    r.T = {}; Object.keys(DC_PRESETS).forEach(pk => { r.T[pk] = pk === r.preset ? r.t : dcTablesFor(pk, (c.tx || {})[pk]); });
    const ud = U.design; r.tp = ud && ud !== 'main' && ud !== 'off' && DC_PRESETS[ud] ? ud : r.preset; r.t = r.T[r.tp];
    return r; }
  function dcTablesFor(pk, saved){ const d = (DC_PRESETS[pk] || {}).t || {}, o = Object.assign({}, d); if(!saved) return o;
    if(pk === 'isatis'){ Object.keys(saved).forEach(k => { o[k] = k === 'sh' ? dcShUnion(d.sh, saved.sh) : (k === 'stg' && dcStgPick(d.stg, saved.stg)) || (Array.isArray(d[k]) ? dcUnion(d[k], saved[k]) : saved[k]); }); return o; }
    return Object.assign(o, saved); }
  /* فقط تفاوت با جدول پیش‌فرض همان استاندارد ذخیره می‌شود (ISATIS)، تا ردیف ذخیره از سقف سرور بزرگ‌تر نشود */
  function dcSlimT(pk, t){ const d = (DC_PRESETS[pk] || {}).t; if(!d || pk !== 'isatis' || !t) return t; const o = Object.assign({}, t);
    ['bld', 'stg', 'zn', 'lvl', 'dsc', 'typ', 'org', 'suit', 'sty'].forEach(k => { if(!Array.isArray(o[k])) return; if(k === 'stg' && !o.stg.some(x => (d.stg || []).some(y => String(y[0]) === String(x[0])))) return; const D = new Map((d[k] || []).map(x => [String(x[0]), String(x[1])])); o[k] = o[k].filter(x => D.get(String(x[0])) !== String(x[1])); if(!o[k].length) delete o[k]; });
    if(typeof o.sh === 'string'){ const D = new Set(String(d.sh || '').split('\n').map(l => l.trim())); o.sh = o.sh.split('\n').map(l => l.trim()).filter(l => l && !D.has(l)).join('\n'); if(!o.sh) delete o.sh; } return o; }
  function dcCfg0(){
    const c = window.__dcCfg || {}, d = DC_PRESETS[c.preset] || DC_PRESETS.iso;
    return {preset: DC_PRESETS[c.preset] ? c.preset : 'iso', prj: c.prj || dcPrjAuto(), org: c.org || '', sep: c.sep || d.sep, na: c.na != null && c.na !== '' ? c.na : d.na, multi: c.multi || d.multi, multiDsc: c.multiDsc || d.multiDsc,
      rev: c.rev || d.rev, shW: +c.shW || d.shW, rvw: Object.assign({}, c.rvw || {}), fin: c.fin === 'emp' ? 'emp' : 'int', cx: Array.isArray(c.cx) ? c.cx.filter(x => x && /^[A-Z]{1,5}$/.test(x.k)) : [], tord: Array.isArray(c.tord) ? c.tord.slice() : [], use: Object.assign({}, c.use || {}), dtCal: c.dtCal === 'en' ? 'en' : 'fa', dtFmt: ['YYMMDD', 'YY-MM-DD', 'YYYYMMDD', 'YYYY-MM-DD'].indexOf(c.dtFmt) !== -1 ? c.dtFmt : 'YYMMDD', dtPre: Object.assign({}, c.dtPre || {}), pat: Object.assign({}, d.pat, c.pat || {}), tail: c.tail != null ? c.tail : d.tail, t: Object.assign({}, d.t, c.t || {}), on: c.on !== false, saved: !!window.__dcCfg};
  }
  function dcPrjAuto(){ try{ const n = String((window.pjCur && window.pjCur().name) || ''); const lat = toEn(n).replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean); return lat.length ? lat.map(w => w[0]).join('').toUpperCase().slice(0, 6) : 'PRJ'; }catch(e){ return 'PRJ'; } }
  async function dcgLoad(force){ try{ const L = await fxList(DC_K, force); const x = (L || []).find(r => r.id === 'cfg'); if(force && !x && window.__dcCfg && !(L || []).length) return dcCfg(); /* خطای شبکه (فهرست خالی): تنظیم قبلی بماند */ window.__dcCfg = (x && x.o && x.o.v) || null; window.__dcLoaded = true; window.__dcAt = Date.now(); }catch(e){} const r = dcCfg(); try{ dcRefreshForms(); }catch(e){} return r; }
  window.dcgLoad = dcgLoad;
  setTimeout(() => { try{ dcgLoad(); }catch(e){} }, 3500);
  const dcSan = v => toEn(String(v == null ? '' : v)).trim().replace(/[\/\\\s]+/g, '.').replace(/[^A-Za-z0-9._()]/g, '').replace(/^\.+|\.+$/g, '').toUpperCase();
  /* ویرایش: ISO → P01… پیش از تأیید و C01… پس از تأیید (وضعیت A، B یا CR)؛ بقیه طبق قالب (R00، REV00…) */
  function dcRev(v, suit){ const c = dcCfg(), n = parseInt(toEn(String(v == null ? '' : v)).replace(/[^0-9]/g, ''), 10); if(isNaN(n)) return '';
    if(c.rev === 'ISO') return (/^(A|B|CR)/.test(String(suit || '')) ? 'C' : 'P') + String(n + 1).padStart(2, '0');
    const m = /^(\D*)(0+)$/.exec(c.rev) || ['', 'R', '00']; return m[1] + String(n).padStart(m[2].length, '0'); }
  /* تاریخ کد: شمسی یا میلادی، با یا بی جداکننده (۰۵۰۸۲۲ / ۰۵-۰۸-۲۲ / ۱۴۰۵۰۸۲۲ …)؛ ورودی تاریخ شمسی سند */
  function dcDateTok(fa){ const c = dcCfg(); const m = /^(\d{4})\D(\d{1,2})\D(\d{1,2})/.exec(toEn(String(fa || '')).trim()); if(!m) return '';
    let y = +m[1], mo = +m[2], d = +m[3]; if(c.dtCal === 'en'){ try{ const g = j2g(y, mo, d); y = g[0]; mo = g[1]; d = g[2]; }catch(e){ return ''; } }
    const p2 = n => String(n).padStart(2, '0'), Y = /^YYYY/.test(c.dtFmt) ? String(y) : String(y).slice(-2), sp = /-/.test(c.dtFmt) ? '-' : '';
    return Y + sp + p2(mo) + sp + p2(d); }
  window.dcDateTok = dcDateTok;
  function dcTokVal(k, V){ const c = dcCfg();
    if(k === 'P') return dcSan(c.prj); if(k === 'ORG') return dcSan(V.ORG || c.org); if(k === 'REV') return V.__revR ? (function(){ const n = parseInt(toEn(String(V.REV == null ? '' : V.REV)).replace(/[^0-9]/g, ''), 10); return isNaN(n) ? '' : 'R' + String(n).padStart(2, '0'); })() : dcRev(V.REV, V.SUIT);
    if(k === 'SH') return V.SH ? String(dcSan(V.SH)).padStart(c.shW, '0') : '';
    if(k === 'L') return V.L ? String(dcSan(V.L)).padStart(2, '0') : '';
    if(k === 'NO'){ const v = dcSan(V.NO); return /^\d+$/.test(v) && c.preset === 'iso' ? v.padStart(V.__noW || 4, '0') : v; }
    if(k === 'DATE'){ const v = String(V.DATE || ''); return /\d{4}\D\d{1,2}\D\d{1,2}/.test(toEn(v)) ? dcDateTok(v) : dcSan(v); }
    return dcSan(V[k] || ''); }
  /* ساختن کد از الگو. بخش خالی = نشانهٔ «خالی» (ISO: XX). stop: فقط بخش‌های پیش از آن توکن */
  const dcHasBld = () => { try{ return dcTab('bld').length > 0; }catch(e){ return false; } };
  function dcBuild(kind, V, stop, patOverride){
    const c = dcCfg(), pat = String(patOverride != null ? patOverride : (kind in c.pat ? c.pat[kind] : '{P}-{NO}')), out = []; if(!pat) return '';
    for(const seg of pat.split(c.sep)){ if(!seg) continue; if(seg === '{BLD}' && !dcHasBld()) continue;
      if(stop && seg.indexOf('{' + stop + '}') !== -1) break;
      out.push(seg.replace(/\{([A-Z]+)\}/g, (m, k) => dcTokVal(k, V || {}) || c.na)); }
    /* تاریخ در ابتدای کد (اختیاری؛ برای اسناد طراحی نه — شماره‌گذاری شیت‌ها از روی پیشوند کد است) */
    if(patOverride == null && kind !== 'design' && c.dtPre && c.dtPre[kind] && pat.indexOf('{DATE}') === -1){ const dv = dcTokVal('DATE', V || {}); if(dv) out.unshift(dv); }
    return out.join(c.sep);
  }
  window.dcBuild = dcBuild;
  /* نام کامل فایل = شناسه + وضعیت و ویرایش (ISO) */
  function dcFull(kind, V, id){ const c = dcCfg(), base = id || dcBuild(kind, V); if(!c.tail || kind !== 'design') return base; const t = dcBuild(kind, V, null, c.tail); return t ? base + c.sep + t : base; }
  window.dcFull = dcFull;
  window.dcPieces = function(kind, V){ const c = dcCfg(), L = [], pat = String(c.pat[kind] || '') + (kind === 'design' && c.tail ? c.sep + c.tail : '');
    pat.split(c.sep).filter(Boolean).forEach(seg => { const ks = Array.from(seg.matchAll(/\{([A-Z]+)\}/g)).map(m => m[1]); const k = ks[0] || ''; const v = dcBuild(kind, V, null, seg); const ISO_POS = ['پروژه', 'پدیدآورنده', 'حجم / زون', 'تراز', 'نوع اطلاعات', 'نقش', 'شماره']; L.push({k, t: ks.length ? ks.map(x => DC_TOK[x] || x).join(' · ') : (c.preset === 'iso' && ISO_POS[L.length] ? ISO_POS[L.length] : 'ثابت'), v, tail: kind === 'design' && c.tail && c.tail.indexOf(seg) !== -1}); }); return L; };
  /* زون‌ها: جدول تنظیم‌شده + ساختمان‌ها/بلوک‌های پروژه (کد بلوک = کد زون)، بی‌تکرار */
  const dcTab = k => { const L = (dcCfg().t[k] || []); if(k !== 'zn') return L; if((dcCfg().tp || dcCfg().preset) === 'isatis'){ let B0 = []; try{ B0 = window.pjBlocks ? window.pjBlocks() : []; }catch(e){} return B0.length ? B0.map(b => [String(b.c).toUpperCase(), b.n || b.c]) : L; } let B = []; try{ B = window.pjBlocks ? window.pjBlocks() : []; }catch(e){} if(!B.length) return L;
    const have = new Set(L.map(x => String(x[0]).toUpperCase())); return L.concat(B.filter(b => !have.has(String(b.c).toUpperCase())).map(b => [String(b.c).toUpperCase(), b.n || b.c])); };
  /* کد هر عنوان فارسی (دیسیپلین، نوع، وضعیت…) */
  function dcCodeOf(tk, label){ const L = dcTab(tk), s = String(label || '').trim(); if(!s) return ''; const hit = L.find(x => x[1] === s || x[0] === s.toUpperCase() || String(x[1]).split(' — ').some(q => q.trim() === s)) || L.find(x => s && (x[1].indexOf(s) === 0 || s.indexOf(x[1]) === 0)); return hit ? hit[0] : (/^[A-Za-z0-9]+$/.test(s) ? s.toUpperCase() : ''); }
  window.dcCodeOfLb = (tk, lb) => dcCodeOf(tk, lb);
  /* گزینه‌های فرم = گزینه‌های قدیمی + عنوان‌های جدول کدینگ (بی‌تکرار)؛ انتخاب هرکدام همان بخش کد را عوض می‌کند */
  const DC_NONDESIGN = new Set(['K', 'W', 'X', 'Q', 'F', 'T', 'B', 'Z', 'PMO']);
  function dcOptsUnion(old, tk){ const out = (old || []).slice(), seen = new Set(out.map(x => String(x).trim())); (dcTab(tk) || []).forEach(x => { if(tk === 'dsc' && DC_NONDESIGN.has(x[0])) return; const lb = String(x[1] || '').trim(); if(lb && !seen.has(lb)){ seen.add(lb); out.push(lb); } }); return out; }
  window.dcOptsUnion = dcOptsUnion;
  /* تراز: جدول دستی، وگرنه از طبقات پروژه (ISO: ۲ نویسه: 00 همکف، 01…، B1…، RF بام، ZZ چند تراز) */
  function dcLvlList(){ const L = dcTab('lvl');
    /* ترازها از جدول کدینگ مرکزی. طبقه‌های ساختمان فقط الگوهای (x) همان جدول را پر می‌کنند (FLR(x) ← FLR3 با نام طبقه)، کدی بیرون از جدول ساخته نمی‌شود و همهٔ ردیف‌های ثابت جدول می‌مانند */
    if(L.length && L.some(x => /\(x\)$/i.test(String(x[0])))){ const out = [], seen = new Set(), add = (c, lb, k) => { if(!c || seen.has(c)) return; seen.add(c); out.push([c, lb, k]); };
      const T = L.filter(x => /\(x\)$/i.test(String(x[0]))), fixed = L.filter(x => !/\(x\)$/i.test(String(x[0])));
      const txt = x => String(x[0]) + ' ' + String(x[1] || '');
      const tOf = re => T.find(x => re.test(txt(x))), fOf = re => fixed.find(x => re.test(txt(x)));
      const tB = tOf(/BSM|BAS|basement|زیرزمین/i), tM = tOf(/MEZ|mezz|نیم/i), tF = T.find(x => /^(FLR|FL|F|L)\(/i.test(String(x[0]))) || T.find(x => !/MEZ|TFL|SEC|BSM|نیم|تیپ|typical|mezz|برش|زیرزمین/i.test(txt(x)) && /floor|طبقه/i.test(txt(x)));
      const fG = fOf(/^GRD$|^GF$|^00$|ground|همکف/i), fR = fOf(/^RF$|^ROF$|roof|بام/i), fB = fOf(/^BSM$|basement|زیرزمین/i);
      let F = []; try{ F = BUILDING.filter(f => f && f.kind !== 'blk'); }catch(e){}
      F.forEach(f => { const kk = String(f.key || ''), k = kk.indexOf(':') !== -1 ? kk.split(':')[1] : kk, n = parseInt(toEn(k), 10), lb = String(f.label || k).replace(/^.*?·\s*/, ''), pre = f.blk ? String(f.blk).toUpperCase() : '';
        const base = x => String(x[0]).replace(/\(x\)$/i, '').toUpperCase(); let c = '';
        if(f.kind === 'roof' || /بام|roof/i.test(lb)){ if(fR) c = String(fR[0]); }
        else if(/نیم|mezz/i.test(lb)){ if(tM) c = base(tM) + (isNaN(n) ? 1 : Math.abs(n) || 1); }
        else if(!isNaN(n) && n < 0){ if(tB) c = base(tB) + Math.abs(n); else if(fB) c = String(fB[0]); }
        else if(n === 0 || /همکف/.test(lb)){ if(fG) c = String(fG[0]); }
        else if(!isNaN(n)){ if(tF) c = base(tF) + n; }
        if(c) add(c, (pre ? pre + ' · ' : '') + lb, kk); });
      fixed.forEach(x => add(String(x[0]), x[1]));
      T.forEach(x => { const b = String(x[0]).replace(/\(x\)$/i, '').toUpperCase(); if(out.some(y => new RegExp('^' + b + '\\d+$').test(String(y[0])))) return; const N = /TFL|typical|تیپ/i.test(txt(x)) ? 3 : /SEC|برش/i.test(txt(x)) ? 6 : /MEZ|mezz|نیم/i.test(txt(x)) ? 2 : 10; for(let i = 1; i <= N; i++) add(b + i, String(x[1]) + ' ' + toFa(i)); });
      return out; }
    if(L.length){ let nf = 0; try{ nf = BUILDING.filter(f => f.kind !== 'blk' && parseInt(toEn(String(f.key).split(':').pop()), 10) > 0).length; }catch(e){}
      const N = {FLR: Math.max(nf, 10), TFL: 3, MEZ: 2, SEC: 6}, out = [];
      L.forEach(x => { const m = /^([A-Z]+)\(x\)$/i.exec(String(x[0])); if(!m){ out.push(x); return; } const b = m[1].toUpperCase(), n = N[b] || 5; for(let i = 1; i <= n; i++) out.push([b + i, String(x[1]) + ' ' + toFa(i)]); });
      return out; } const iso = dcCfg().preset === 'iso', out = [];
    try{ BUILDING.forEach(f => { if(f.kind === 'blk') return; const k = f.blk && String(f.key).indexOf(':') !== -1 ? String(f.key).split(':')[1] : String(f.key), n = parseInt(toEn(k), 10), lb = f.blk ? String(f.label || k).replace(/^.*?·\s*/, '') : (f.label || k); let code = '';
      if(/بام|roof/i.test(lb) || f.kind === 'roof') code = iso ? 'RF' : 'RF'; else if(!isNaN(n) && n < 0) code = 'B' + Math.abs(n); else if(n === 0 || /همکف/.test(lb)) code = iso ? '00' : 'GRD'; else if(!isNaN(n)) code = iso ? String(n).padStart(2, '0') : 'FL' + String(n).padStart(2, '0'); else code = dcSan(k).slice(0, iso ? 2 : 5);
      if(code && !out.some(x => x[0] === code)) out.push([code, lb, k]); }); }catch(e){}
    return out.concat(iso ? [['FD', 'فونداسیون'], ['ZZ', 'چند تراز / کل ساختمان']] : [['FND', 'فونداسیون'], ['SIT', 'سایت و محوطه'], ['TFL', 'طبقات تیپ / چند طبقه'], ['ALL', 'کل ساختمان']]); }
  function dcLvlOfFloor(fv){ const c = dcCfg(), s = String(fv || '').trim(); if(!s) return ''; const ks = s === 'ALL' ? ['', ''] : s.split(/[,،]/).map(x => x.trim()).filter(Boolean); if(ks.length > 1) return c.multi; for(let i = 0; i < ks.length; i++){ if(ks[i].indexOf(':') !== -1) ks[i] = ks[i].split(':')[1]; } if(ks[0] === '*') return c.multi; const L = dcLvlList(); const hit = L.find(x => x[2] === ks[0] || x[1] === ks[0] || x[0] === ks[0]); return hit ? hit[0] : ''; }
  function dcShIdx(dsc){ const out = []; String(dcCfg().t.sh || '').split('\n').forEach(l => { const m = /^\s*([A-Za-z]+)\s+(\d{2,6})\s*=\s*(.+)$/.exec(l); if(m && (!dsc || m[1].toUpperCase() === dsc)) out.push([m[2], m[3].trim(), m[1].toUpperCase()]); }); return out; }
  /* کد اسناد غیرطراحی: مستقیم از فیلدهای خود سند */
  function dcVals(kind, r){
    const d = String(toEn(pick(r, AD.date) || pick(r, AD.lDate) || pick(r, AD.mMeet) || pick(r, AD.sDate) || pick(r, AD.cDate) || '')).replace(/[^0-9]/g, '').slice(2, 8);
    const dFull = String(pick(r, AD.date) || pick(r, AD.lDate) || pick(r, AD.mMeet) || pick(r, AD.sDate) || pick(r, AD.cDate) || '');
    if(kind === 'contract') return {NO: pick(r, AD.cNo), ADD: pick(r, AD.cAdd) ? 'A' + dcSan(pick(r, AD.cAdd)) : '', DATE: dFull || d};
    if(kind === 'statement') return {NO: pick(r, AD.sNo), CNO: pick(r, AD.sCno), STY: dcCodeOf('sty', pick(r, AD.sType)), REV: pick(r, AD.sRev) || '0', DATE: dFull || d, __noW: 2, __revR: dcCfg().rev === 'ISO'};
    if(kind === 'letter') return {NO: pick(r, AD.lNo) || d, DATE: dFull || d};
    if(kind === 'minute') return {NO: pick(r, AD.mId) || pick(r, AD.mIdx), DATE: dFull || d};
    return {};
  }
