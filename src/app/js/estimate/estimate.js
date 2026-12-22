  /* ====== متره و برآورد ======
     ساختار برای پروژهٔ بزرگ، مثل کار واقعی متره:
     ۱) فهرست بها (بر پایهٔ تخصص): هر تخصص ردیف‌های خودش را دارد — کد، شرح، واحد، بهای واحد و ضریب مصرف مصالح.
        بها فقط از همین‌جا (یا جدول بهای قرارداد با همان کد) می‌آید؛ هیچ‌جا بها دستی نوشته نمی‌شود.
     ۲) داده پایه: دیوار، سقف، کف، ستون و تیر هر محل (طبقه ← واحد/محل ← محل جزء) در یک جدول اکسل‌مانند؛
        درب و پنجره ردیف کسورات داخل همان دیوارند (با تیپ‌های تعریف‌شده مثل D1 و W2 یا ابعاد دستی).
        کپی یک طبقه به طبقات دیگر (کدها خودکار عوض می‌شوند) و چسباندن از اکسل.
     ۳) متره: تخصص + محل ← ردیف‌های فهرست بها ← سطرهای متره (تعداد، طول، عرض، ارتفاع، کسر)، سطر از داده پایه
        یا پروفیل آهنگری (وزن از جدول اشتال). مقدار × بها = برآورد.
     ۴) صورت وضعیت: تجمعی — قبلی، این دوره، تا کنون — برای هر ردیف و محل.
     ۵) مصالح: از برآورد یا صورت وضعیت، با ضریب مصرف هر ردیف فهرست بها.
       «متره تخصص»       شناسه¦{"n","it":[{"c","n","u","p","mt":[{"n","u","r","wp"}]}]}
       «متره پایه»        شناسه¦{"t","c","f","z","s","n","l","w","h","q","op":[{"k","n","w","h","q"}]}
       «متره بازشو»       کد¦{"t","n","w","h"}
       «متره برآورد»      شناسه¦{"d","i","f","z","s","ln":[…]}
       «متره صورت وضعیت»  شناسه¦{"d","ct","no","dt","ti","nt","q":{برآورد:مقدار},"x":[…]} */
  const MQ_D = 'متره تخصص', MQ_B = 'متره پایه', MQ_O = 'متره بازشو', MQ_E = 'متره برآورد', MQ_W = 'متره صورت وضعیت';
  const MQ_KINDS = [MQ_D, MQ_B, MQ_O, MQ_E, MQ_W];
  const MQ_T = {wall: 'دیوار', slab: 'سقف', floor: 'کف', col: 'ستون', beam: 'تیر', oth: 'سایر'};
  const MQ_TW = {wall: 'ضخامت', slab: 'عرض', floor: 'عرض', col: 'عرض', beam: 'عرض', oth: 'عرض'};
  const MQ_TH = {wall: 'ارتفاع', slab: 'ضخامت', floor: 'ضخامت', col: 'ارتفاع', beam: 'ارتفاع', oth: 'ارتفاع'};
  const MQ_MS = [['na', 'سطح خالص'], ['a', 'سطح ناخالص'], ['v', 'حجم'], ['sf', 'سطح جانبی'], ['len', 'طول'], ['n', 'تعداد']];
  const QT_U = ['m²', 'm', 'm³', 'عدد', 'kg', 'ton', 'کیسه', 'L', 'شاخه', 'پره', 'دستگاه', 'مجموعه', 'سرویس'];
  const QT_UMAP = {'متر مربع': 'm²', 'مترمربع': 'm²', 'م²': 'm²', 'متر طول': 'm', 'متر': 'm', 'متر مکعب': 'm³', 'مترمکعب': 'm³', 'کیلوگرم': 'kg', 'تن': 'ton', 'لیتر': 'L'};
  const qtU = u => QT_UMAP[String(u || '').trim()] || String(u || '').trim();
  const mqDimN = u => { u = qtU(u); return u === 'm' ? 1 : u === 'm²' ? 2 : u === 'm³' ? 3 : 0; };
  const mqIsW = u => ['kg', 'ton'].indexOf(qtU(u)) !== -1;
  /* الگوی تخصص‌ها به تفکیک رشته، با ردیف‌های رایج هر تخصص (شرح و واحد)؛ بها از قرارداد یا دستی */
  const MQ_CAT = [
    ['ابنیه — سفت‌کاری', [
      ['تخریب و برچیدن', [['تخریب بنایی آجری و بلوکی', 'm³'], ['تخریب بتن غیرمسلح', 'm³'], ['تخریب بتن مسلح', 'm³'], ['برچیدن کاشی و سرامیک', 'm²'], ['برچیدن اندود و گچ', 'm²'], ['بارگیری و حمل نخاله', 'm³']]],
      ['عملیات خاکی', [['خاک‌برداری با ماشین', 'm³'], ['گودبرداری پی و کانال', 'm³'], ['خاکریزی و کوبیدن لایه‌ای', 'm³'], ['بارگیری و حمل خاک مازاد', 'm³'], ['تسطیح و رگلاژ بستر', 'm²'], ['نیلینگ و انکراژ', 'm']]],
      ['قالب‌بندی', [['قالب فونداسیون', 'm²'], ['قالب دیوار بتنی و برشی', 'm²'], ['قالب ستون', 'm²'], ['قالب تیر', 'm²'], ['قالب دال و سقف', 'm²'], ['قالب پله', 'm²']]],
      ['بتن‌ریزی', [['بتن مگر', 'm³'], ['بتن فونداسیون', 'm³'], ['بتن ستون', 'm³'], ['بتن دیوار برشی', 'm³'], ['بتن تیر و دال', 'm³'], ['بتن پله', 'm³'], ['پمپاژ بتن', 'm³']]],
      ['آرماتوربندی', [['میلگرد ساده', 'kg'], ['میلگرد آجدار تا قطر ۱۸', 'kg'], ['میلگرد آجدار قطر ۲۰ و بیشتر', 'kg'], ['شبکهٔ جوشی (مش)', 'kg'], ['اتصال مکانیکی (کوپلر)', 'عدد'], ['کاشت میلگرد', 'عدد']]],
      ['اسکلت فلزی', [['ستون و تیر با پروفیل و ورق', 'kg'], ['صفحه ستون و بولت', 'kg'], ['بادبند', 'kg'], ['تیرچه و تیر فرعی', 'kg'], ['سقف کامپوزیت و گل‌میخ', 'kg'], ['رنگ ضدزنگ اسکلت', 'm²']]],
      ['آهنگری (کارهای فولادی سبک)', [['نعل درگاه', 'kg'], ['نرده و حفاظ', 'kg'], ['چهارچوب فلزی', 'kg'], ['درب فلزی', 'm²'], ['پله فلزی', 'kg'], ['زیرسازی فلزی', 'kg']]],
      ['سقف تیرچه‌بلوک و کرومیت', [['تیرچه', 'm'], ['بلوک سقفی', 'عدد'], ['میلگرد حرارتی و ممان منفی', 'kg'], ['بتن پوششی سقف', 'm³']]],
      ['بنایی با آجر', [['آجرچینی ۱۱ سانتی', 'm²'], ['آجرچینی ۲۲ سانتی و بیشتر', 'm³'], ['آجرچینی دیوار حائل', 'm³'], ['آجرنما', 'm²']]],
      ['بلوک‌چینی', [['بلوک سفالی ۷ سانتی', 'm²'], ['بلوک سفالی ۱۰ سانتی', 'm²'], ['بلوک سفالی ۱۵ سانتی', 'm²'], ['بلوک سفالی ۲۰ سانتی', 'm²'], ['بلوک سیمانی', 'm²'], ['بلوک سبک (AAC)', 'm²'], ['کلاف و وال‌پست', 'm']]],
      ['عایق‌کاری', [['ایزوگام بام', 'm²'], ['قیرگونی', 'm²'], ['عایق رطوبتی سرویس‌ها', 'm²'], ['عایق حرارتی پشم سنگ', 'm²'], ['عایق پلی‌استایرن', 'm²'], ['واتر استاپ', 'm']]],
      ['کرسی‌چینی و کف‌سازی', [['پوکه‌ریزی', 'm³'], ['بتن سبک (فوم بتن)', 'm³'], ['ملات زیرکار کف', 'm²'], ['شیب‌بندی بام', 'm²']]]]],
    ['ابنیه — نازک‌کاری', [
      ['گچ‌کاری', [['گچ و خاک', 'm²'], ['سفیدکاری', 'm²'], ['گچ‌کاری ماشینی', 'm²'], ['کنج و تور', 'm'], ['ابزار و قرنیز گچی', 'm']]],
      ['اندود و سیمان‌کاری', [['اندود ماسه سیمان دیوار', 'm²'], ['اندود سقف', 'm²'], ['شمشه‌گیری', 'm²'], ['بندکشی', 'm²']]],
      ['کاشی و سرامیک', [['کاشی دیوار', 'm²'], ['سرامیک کف', 'm²'], ['قرنیز سرامیکی', 'm'], ['سرامیک پله', 'm'], ['بندکشی اپوکسی', 'm²']]],
      ['سنگ‌کاری', [['سنگ کف', 'm²'], ['سنگ پله (کف و پیشانی)', 'm'], ['سنگ قرنیز', 'm'], ['سنگ آستانه و پنجره', 'm'], ['سنگ دیوار با اسکوپ', 'm²']]],
      ['نقاشی', [['بتونه و زیرسازی', 'm²'], ['رنگ پلاستیک', 'm²'], ['رنگ اکریلیک', 'm²'], ['رنگ روغنی سطوح فلزی', 'm²'], ['ضدزنگ', 'm²']]],
      ['سقف کاذب و دیوار خشک', [['سقف کاذب کناف', 'm²'], ['دیوار کناف', 'm²'], ['سقف کاذب تایل', 'm²'], ['باکس و ابزار کناف', 'm']]],
      ['کفپوش', [['پارکت لمینت', 'm²'], ['کفپوش وینیل', 'm²'], ['کف اپوکسی', 'm²'], ['موزاییک', 'm²']]],
      ['درب و پنجره', [['چهارچوب درب', 'عدد'], ['درب داخلی', 'عدد'], ['درب ورودی ضدسرقت', 'عدد'], ['پنجره UPVC', 'm²'], ['پنجره آلومینیومی', 'm²'], ['شیشه دوجداره', 'm²'], ['نرده شیشه‌ای', 'm']]],
      ['نما', [['نمای سنگ خشک', 'm²'], ['نمای کامپوزیت', 'm²'], ['نمای آجری', 'm²'], ['کرتین‌وال', 'm²'], ['زیرسازی فلزی نما', 'kg']]],
      ['کابینت و کمد', [['کابینت زمینی', 'm'], ['کابینت دیواری', 'm'], ['صفحه کابینت', 'm'], ['کمد دیواری', 'm²']]]]],
    ['تأسیسات مکانیکی', [
      ['لوله‌کشی آب', [['لوله پنج‌لایه', 'm'], ['لوله PPR', 'm'], ['لوله گالوانیزه', 'm'], ['اتصالات', 'عدد'], ['شیر قطع و وصل', 'عدد']]],
      ['فاضلاب و آب باران', [['لوله پلی‌اتیلن / پوش‌فیت', 'm'], ['کفشور', 'عدد'], ['سیفون', 'عدد'], ['لوله ونت', 'm']]],
      ['گرمایش و سرمایش', [['رادیاتور', 'پره'], ['فن‌کویل', 'دستگاه'], ['پکیج و دیگ', 'دستگاه'], ['چیلر', 'دستگاه'], ['لوله‌کشی گرمایش', 'm'], ['عایق لوله', 'm']]],
      ['کانال‌کشی و تهویه', [['کانال گالوانیزه', 'm²'], ['دریچه', 'عدد'], ['هواکش', 'دستگاه'], ['عایق کانال', 'm²']]],
      ['آتش‌نشانی', [['لوله آتش‌نشانی', 'm'], ['اسپرینکلر', 'عدد'], ['جعبه آتش‌نشانی', 'عدد'], ['پمپ آتش‌نشانی', 'دستگاه']]],
      ['گازرسانی', [['لوله گاز', 'm'], ['شیر گاز', 'عدد'], ['رگلاتور', 'عدد']]],
      ['لوازم بهداشتی', [['توالت فرنگی', 'عدد'], ['روشویی', 'عدد'], ['دوش و وان', 'عدد'], ['شیرآلات', 'عدد']]]]],
    ['تأسیسات الکتریکال', [
      ['لوله‌گذاری و سینی کابل', [['لوله فلکسی', 'm'], ['لوله فولادی', 'm'], ['سینی کابل', 'm'], ['جعبه تقسیم', 'عدد']]],
      ['سیم‌کشی و کابل‌کشی', [['سیم ۱٫۵', 'm'], ['سیم ۲٫۵', 'm'], ['سیم ۴ و ۶', 'm'], ['کابل مسی', 'm']]],
      ['تابلو و روشنایی', [['تابلو برق', 'دستگاه'], ['چراغ', 'عدد'], ['کلید و پریز', 'عدد'], ['سیستم ارت', 'سرویس']]],
      ['جریان ضعیف', [['آیفون تصویری', 'دستگاه'], ['دوربین مداربسته', 'عدد'], ['اعلام حریق', 'عدد'], ['شبکهٔ داده', 'm']]],
      ['آسانسور', [['نصب آسانسور', 'دستگاه'], ['ریل و راهنما', 'm']]]]],
    ['محوطه', [
      ['محوطه‌سازی', [['جدول‌گذاری', 'm'], ['سنگفرش', 'm²'], ['آسفالت', 'm²'], ['فضای سبز', 'm²'], ['دیوار محوطه', 'm²']]]]]];
  const MQ_SKS = ['بنایی', 'گچ‌کاری', 'کاشی و سرامیک', 'سنگ‌کاری', 'نقاشی', 'آهنگری', 'درب و پنجره', 'سقف کاذب', 'عایق‌کاری', 'بتن و قالب‌بندی', 'آرماتوربندی', 'نما', 'تأسیسات مکانیکی', 'تأسیسات الکتریکال'];
  /* ضریب مصرف پیش‌فرض از روی نام ردیف یا تخصص؛ ضریب ثبت‌شده در فهرست بها جای آن را می‌گیرد */
  const MQ_DEF = [
    [/بلوک|بنایی/, [{n: 'بلوک سفالی', u: 'عدد', r: 10, wp: 3}, {n: 'ملات ماسه سیمان', u: 'm³', r: 0.02, wp: 5}]],
    [/آجر/, [{n: 'آجر', u: 'عدد', r: 60, wp: 5}, {n: 'ملات ماسه سیمان', u: 'm³', r: 0.03, wp: 5}]],
    [/گچ/, [{n: 'گچ و خاک', u: 'kg', r: 12, wp: 5}]],
    [/سیمان\s*کاری|سیمانکاری|اندود/, [{n: 'سیمان', u: 'کیسه', r: 0.25, wp: 3}, {n: 'ماسه', u: 'm³', r: 0.03, wp: 5}]],
    [/کاشی|سرامیک/, [{n: 'کاشی / سرامیک', u: 'm²', r: 1, wp: 7}, {n: 'چسب کاشی', u: 'kg', r: 5, wp: 3}]],
    [/سنگ/, [{n: 'سنگ', u: 'm²', r: 1, wp: 5}, {n: 'ملات ماسه سیمان', u: 'm³', r: 0.03, wp: 5}]],
    [/رنگ|نقاشی/, [{n: 'رنگ', u: 'L', r: 0.35, wp: 5}, {n: 'بتونه', u: 'kg', r: 0.5, wp: 5}]],
    [/ایزوگام|عایق/, [{n: 'ایزوگام', u: 'm²', r: 1, wp: 15}]],
    [/بتن/, [{n: 'سیمان', u: 'kg', r: 350, wp: 3}, {n: 'شن و ماسه', u: 'm³', r: 0.8, wp: 5}]],
    [/کناف|سقف\s*کاذب/, [{n: 'صفحه کناف', u: 'm²', r: 1, wp: 5}, {n: 'پروفیل کناف', u: 'm', r: 3, wp: 5}]],
    [/آرماتور|میلگرد/, [{n: 'میلگرد', u: 'kg', r: 1, wp: 5}]],
    [/آهنگری|پروفیل|اسکلت|آهن/, [{n: 'آهن‌آلات', u: 'kg', r: 1, wp: 5}, {n: 'الکترود', u: 'kg', r: 0.02, wp: 0}]]];
  const mq = {d: new Map(), b: new Map(), o: new Map(), e: new Map(), w: new Map(), ld: false,
    tab: (function(){ try{ const t = localStorage.getItem('siteLogM.mqTab2'); return ['est', 'base', 'list', 'stm', 'mat'].indexOf(t) !== -1 ? t : 'est'; }catch(e){ return 'est'; } })(),
    loc: {f: '', z: '', s: ''}, dsc: '', ds: '', xo: new Set(), cp: null, pk: null, ws: '', ms: 'est', ot: false, sq: '', dr: {t: 'wall', q: 1}};
  const qtCanE = () => { try{ return canAny('qt.edit'); }catch(e){ return false; } };
  window.qtVisible = () => { try{ return qtCanE() || can('qt.view'); }catch(e){ return false; } };
  const qtNum = v => { const n = parseFloat(toEn(String(v == null ? '' : v)).replace(/[,٬\s]/g, '').replace('/', '.')); return isFinite(n) ? n : 0; };
  const mqHas = v => v !== '' && v != null && String(v).trim() !== '';
  const qtFmt = n => toFa((Math.round(n * 100) / 100).toLocaleString('en-US', {maximumFractionDigits: 2}));
  const qtMoney = n => toFa(Math.round(n).toLocaleString('en-US'));
  const mqNid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const mqKv = v => { const s = String(v), i = s.indexOf('¦'); return i < 1 ? null : [s.slice(0, i), s.slice(i + 1)]; };
  const mqMap = k => k === MQ_D ? mq.d : k === MQ_B ? mq.b : k === MQ_O ? mq.o : k === MQ_E ? mq.e : mq.w;
  function qtLoad(lists){
    if(!lists || !MQ_KINDS.some(k => lists[k])) return;
    MQ_KINDS.forEach(k => { const L = lists[k]; if(!L) return; const M = mqMap(k); M.clear(); L.forEach(v => { const p = mqKv(v); if(!p) return; try{ M.set(p[0], JSON.parse(p[1])); }catch(e){} }); });
    mqMigrate(); mq.ld = true;
  }
  window.qtLoad = qtLoad;
  /* دادهٔ نسخهٔ قبل: درب و پنجرهٔ جدا که میزبان داشت، ردیف کسورات همان دیوار می‌شود */
  function mqMigrate(){
    const mv = [];
    mq.b.forEach((e, id) => { if((e.t === 'door' || e.t === 'win') && e.ho && mq.b.has(e.ho)){ const w = mq.b.get(e.ho); w.op = (w.op || []).concat([{n: (e.t === 'door' ? 'درب ' : 'پنجره ') + (e.c || ''), w: e.l, h: e.h, q: e.q || 1}]); mv.push([id, e.ho]); } });
    mv.forEach(([id, ho]) => { mq.b.delete(id); mqSave(MQ_B, id, null).catch(() => {}); mqSave(MQ_B, ho, mq.b.get(ho)).catch(() => {}); });
    mq.b.forEach(e => { if(e.t === 'door' || e.t === 'win') e.t = 'oth'; });
  }
  let mqLdP = null;
  function mqEnsure(){
    if(mq.ld) return Promise.resolve();
    if(mqLdP) return mqLdP;
    const ks = MQ_KINDS.map(k => '"' + k + '"').join(',');
    return (mqLdP = supaFetch('lists?kind=in.(' + encodeURIComponent(ks) + ')&select=kind,value&limit=50000').then(rows => {
      const lists = {}; MQ_KINDS.forEach(k => { lists[k] = []; }); (rows || []).forEach(x => { if(lists[x.kind]) lists[x.kind].push(x.value); });
      qtLoad(lists); mq.ld = true;
    }).catch(() => { mq.ld = true; }));
  }
  const mqSave = recSave;
  async function mqSaveMany(kind, ids){
    for(let i = 0; i < ids.length; i += 150){
      const P = ids.slice(i, i + 150);
      await supaFetch('lists?kind=eq.' + encodeURIComponent(kind) + '&or=(' + P.map(id => 'value.like.' + encodeURIComponent(String(id).replace(/[*%_,()]/g, '') + '¦*')).join(',') + ')', {method: 'DELETE'}).catch(() => {});
      const M = mqMap(kind), body = P.filter(id => M.has(id)).map(id => ({kind, value: id + '¦' + JSON.stringify(M.get(id))}));
      if(body.length) await listsPut(body, 'merge');
    }
    try{ clearNetCache(); }catch(e){}
  }
  /* ذخیرهٔ خودکار: چند تغییر پشت سر هم یک بار */
  const mqSvT = new Map();
  function mqSoon(kind, id){
    const k = kind + '\u0001' + id; clearTimeout(mqSvT.get(k)); mqSv('در حال ذخیره…');
    mqSvT.set(k, setTimeout(async () => { mqSvT.delete(k); const M = mqMap(kind);
      try{ await mqSave(kind, id, M.has(id) ? M.get(id) : null); if(!mqSvT.size){ mqSv('ذخیره شد'); try{ clearNetCache(); }catch(e){} } }
      catch(err){ mqSv(''); showDialog('err', 'ثبت نشد', friendlyErr(err)); } }, 650));
  }
  function mqSv(t){ document.querySelectorAll('#qtArea .mq-sv').forEach(el => { el.textContent = t; el.classList.toggle('on', !!t); }); }

  /* ====== جدول اشتال: وزن واحد طول (kg/m) ====== */
  const QT_STEEL = (function(){
    const T = new Map(), add = (k, w, g) => T.set(k, {w: Math.round(w * 1000) / 1000, g});
    [[80,6],[100,8.1],[120,10.4],[140,12.9],[160,15.8],[180,18.8],[200,22.4],[220,26.2],[240,30.7],[270,36.1],[300,42.2],[330,49.1],[360,57.1],[400,66.3],[450,77.6],[500,90.7],[550,106],[600,122]].forEach(([h, w]) => add('IPE ' + h, w, 'تیرآهن IPE'));
    [[100,16.7],[120,19.9],[140,24.7],[160,30.4],[180,35.5],[200,42.3],[220,50.5],[240,60.3],[260,68.2],[280,76.4],[300,88.3],[320,97.6],[340,105],[360,112],[400,125],[450,140],[500,155],[600,178]].forEach(([h, w]) => add('HEA ' + h, w, 'هاش HEA'));
    [[100,20.4],[120,26.7],[140,33.7],[160,42.6],[180,51.2],[200,61.3],[220,71.5],[240,83.2],[260,93],[280,103],[300,117],[320,127],[340,134],[360,142],[400,155],[450,171],[500,187],[600,212]].forEach(([h, w]) => add('HEB ' + h, w, 'هاش HEB'));
    [[50,5.59],[65,7.09],[80,8.64],[100,10.6],[120,13.4],[140,16],[160,18.8],[180,22],[200,25.3],[220,29.4],[240,33.2],[260,37.9],[280,41.8],[300,46.2],[320,59.5],[350,60.6],[380,63.1],[400,71.8]].forEach(([h, w]) => add('UNP ' + h, w, 'ناودانی UNP'));
    [[20,3],[25,3],[30,3],[30,4],[35,4],[40,4],[40,5],[45,5],[50,5],[50,6],[60,6],[60,8],[70,7],[80,8],[90,9],[100,10],[120,12],[150,15]].forEach(([b, t]) => add('L ' + b + '×' + t, (2 * b - t) * t * 0.00785, 'نبشی'));
    [[6,0.222],[8,0.395],[10,0.617],[12,0.888],[14,1.21],[16,1.58],[18,2],[20,2.47],[22,2.98],[25,3.85],[28,4.83],[32,6.31]].forEach(([d, w]) => add('میلگرد Φ' + d, w, 'میلگرد'));
    [[20,1.5],[30,2],[40,2],[40,3],[50,3],[60,3],[70,4],[80,4],[100,4],[100,5],[120,5],[150,6],[200,8]].forEach(([b, t]) => add('قوطی ' + b + '×' + b + '×' + t, 4 * (b - t) * t * 0.00785, 'قوطی'));
    [[21.3,2.6],[26.9,2.6],[33.7,3.2],[42.4,3.2],[48.3,3.2],[60.3,3.6],[76.1,3.6],[88.9,4],[114.3,4.5],[168.3,5.6],[219.1,6.3]].forEach(([d, t]) => add('لوله ' + d + '×' + t, 0.02466 * (d - t) * t, 'لوله'));
    [3,4,5,6,8,10,12,15,20,25,30].forEach(t => T.set('ورق ' + t, {w: 7.85 * t, pl: 1, g: 'ورق (kg/m²)'}));
    return T;
  })();
  function qtStW(name){
    const k = toEn(String(name || '')).replace(/\s+/g, ' ').replace(/[xX*]/g, '×').trim();
    if(!k) return null;
    if(QT_STEEL.has(k)) return QT_STEEL.get(k);
    const u = k.toUpperCase(); for(const [kk, v] of QT_STEEL) if(kk.toUpperCase() === u) return v;
    let m;
    if((m = k.match(/^ورق\s*(\d+(?:\.\d+)?)/))) return {w: 7.85 * +m[1], pl: 1};
    if((m = k.match(/^(?:میلگرد|Φ|ø)\s*Φ?\s*(\d+(?:\.\d+)?)/i))) return {w: +m[1] * +m[1] / 162.2};
    if((m = k.match(/^قوطی\s*(\d+(?:\.\d+)?)×(\d+(?:\.\d+)?)×(\d+(?:\.\d+)?)/))) return {w: 2 * (+m[1] + +m[2] - 2 * +m[3]) * +m[3] * 0.00785};
    if((m = k.match(/^لوله\s*(\d+(?:\.\d+)?)×(\d+(?:\.\d+)?)/))) return {w: 0.02466 * (+m[1] - +m[2]) * +m[2]};
    if((m = k.match(/^L\s*(\d+)×(\d+)×(\d+(?:\.\d+)?)/i))) return {w: (+m[1] + +m[2] - +m[3]) * +m[3] * 0.00785};
    if((m = k.match(/^L\s*(\d+)×(\d+(?:\.\d+)?)/i))) return {w: (2 * +m[1] - +m[2]) * +m[2] * 0.00785};
    return null;
  }

  /* ====== محل: طبقه ← واحد / محل ← محل جزء ====== */
  const mqFl = fk => { const f = spFloors().find(x => x.key === fk); return f ? f.label : (fk || ''); };
  const mqZl = z => z ? (/^\d+$/.test(toEn(z)) ? 'واحد ' + toFa(z) : z) : '';
  const mqLocLb = o => [o.f ? mqFl(o.f) : 'کل پروژه', mqZl(o.z), o.s || ''].filter(Boolean).join(' · ');
  const mqUnder = (o, L) => (!L.f || o.f === L.f) && (!L.z || o.z === L.z) && (!L.s || o.s === L.s);
  function mqZones(fk){ let L = []; try{ L = spL1(fk).map(o => ({v: o.v, t: o.t, u: o.unit})); }catch(e){} const S = new Set(L.map(o => o.v));
    mq.b.forEach(e => { if(e.f === fk && e.z && !S.has(e.z)){ S.add(e.z); L.push({v: e.z, t: mqZl(e.z)}); } }); return L; }
  function mqParts(fk, z){ if(!z) return []; let L = []; try{ const o = spL1(fk).find(x => x.v === z); if(o && o.unit) L = spPartsOf(z).slice(); }catch(e){}
    const S = new Set(L); mq.b.forEach(e => { if(e.f === fk && e.z === z && e.s && !S.has(e.s)){ S.add(e.s); L.push(e.s); } }); return L; }
  const mqOpt = (v, t, on) => '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + esc(t) + '</option>';
  /* نوار محل: یکی برای همهٔ بخش‌ها */
  function mqLocBar(extra){
    const L = mq.loc, F = spFloors(), Z = L.f ? mqZones(L.f) : [], P = L.z ? mqParts(L.f, L.z) : [];
    return '<div class="mq-loc">'
      + '<label class="mq-f"><span>طبقه</span><select data-mqloc="f" data-nons="1"><option value="">کل پروژه</option>' + F.map(f => mqOpt(f.key, f.label, L.f === f.key)).join('') + '</select></label>'
      + '<label class="mq-f"><span>واحد / محل</span><select data-mqloc="z" data-nons="1"' + (L.f ? '' : ' disabled') + '><option value="">' + (L.f ? 'کل طبقه' : '—') + '</option>' + Z.map(o => mqOpt(o.v, o.t, L.z === o.v)).join('') + '</select></label>'
      + '<label class="mq-f"><span>محل جزء</span><select data-mqloc="s" data-nons="1"' + (L.z && P.length ? '' : ' disabled') + '><option value="">' + (L.z ? 'کل ' + esc(mqZl(L.z)) : '—') + '</option>' + P.map(p => mqOpt(p, p, L.s === p)).join('') + '</select></label>'
      + (extra || '') + '</div>';
  }

  /* ====== هندسهٔ داده پایه ====== */
  const mqOpDim = op => { const T = op.k && mq.o.get(op.k); return {w: mqHas(op.w) ? qtNum(op.w) : T ? qtNum(T.w) : 0, h: mqHas(op.h) ? qtNum(op.h) : T ? qtNum(T.h) : 0}; };
  const mqOpA = op => { const d = mqOpDim(op); return d.w * d.h * (mqHas(op.q) ? qtNum(op.q) : 1); };
  function mqGeo(e){
    const q = mqHas(e.q) ? qtNum(e.q) : 1, l = qtNum(e.l), w = qtNum(e.w), h = qtNum(e.h), t = e.t || 'wall';
    const g = {n: q, a: 0, d: 0, na: 0, v: 0, sf: 0, len: 0};
    if(t === 'wall'){ g.a = l * h * q; g.d = (e.op || []).reduce((s, o) => s + mqOpA(o), 0) * q; g.na = Math.max(0, g.a - g.d); g.v = g.na * w; g.sf = g.na; g.len = l * q; }
    else if(t === 'slab' || t === 'floor'){ g.a = l * w * q; g.na = g.a; g.v = g.a * h; g.len = 2 * (l + w) * q; g.sf = g.a; }
    else if(t === 'col'){ g.v = l * w * h * q; g.sf = 2 * (l + w) * h * q; g.a = g.sf; g.na = g.sf; g.len = h * q; }
    else if(t === 'beam'){ g.v = l * w * h * q; g.sf = (2 * h + w) * l * q; g.a = g.sf; g.na = g.sf; g.len = l * q; }
    else { g.a = l * (w || h) * q; g.na = g.a; g.v = l * w * h * q; g.sf = g.a; g.len = l * q; }
    return g;
  }
  const mqFloorNo = fk => { const m = toEn(mqFl(fk)).match(/-?\d+/); if(m) return m[0]; const i = spFloors().findIndex(x => x.key === fk); return ({GF: '0', B1: 'B1', B2: 'B2'})[fk] || (i >= 0 ? 'F' + i : '0'); };
  const MQ_TP = {wall: 'W', slab: 'S', floor: 'F', col: 'C', beam: 'B', oth: 'X'};
  function mqNextCode(t, fk){
    const pre = (MQ_TP[t] || 'X') + '-' + mqFloorNo(fk) + '-'; let mx = 0;
    mq.b.forEach(e => { const c = toEn(String(e.c || '')); if(c.indexOf(pre) === 0){ const n = parseInt(c.slice(pre.length), 10); if(n > mx) mx = n; } });
    return pre + String(mx + 1).padStart(2, '0');
  }
  const mqElsUnder = L => Array.from(mq.b.entries()).map(([id, e]) => Object.assign({id}, e)).filter(e => mqUnder(e, L));
  const mqSortEls = A => { const F = spFloors().map(f => f.key); return A.sort((a, b) => (F.indexOf(a.f) - F.indexOf(b.f)) || String(a.z || '').localeCompare(String(b.z || ''), 'fa', {numeric: true}) || String(a.s || '').localeCompare(String(b.s || ''), 'fa') || toEn(String(a.c || '')).localeCompare(toEn(String(b.c || '')), 'en', {numeric: true})); };

  /* ====== فهرست بها ====== */
  const mqDiscs = () => Array.from(mq.d.entries()).map(([id, d]) => Object.assign({id}, d)).sort((a, b) => String(a.n || '').localeCompare(String(b.n || ''), 'fa'));
  const mqItem = (did, c) => { const d = mq.d.get(did); return d && (d.it || []).find(x => String(x.c) === String(c)) || null; };
  const mqItLb = it => it ? [it.c ? toFa(it.c) : '', it.n || ''].filter(Boolean).join(' · ') : 'ردیف حذف شده';
  /* بها: اگر قرارداد ردیف هم‌کد در جدول بهایش دارد همان، وگرنه بهای فهرست بهای تخصص */
  function mqPrice(did, c, ct){
    if(ct){ try{ const r = (cbhOf(ct) || []).find(x => String(x.c || '') === String(c)); if(r && qtNum(r.p)) return qtNum(r.p); }catch(e){} }
    const it = mqItem(did, c); return it ? qtNum(it.p) : 0;
  }
  function mqContracts(){ return ((typeof adminAll !== 'undefined' && adminAll) || []).filter(a => a && a.kind === 'contract' && a.row).map(a => a.row); }
  /* درصد پیشرفت کار یک پیمانکار — بر پایهٔ مقادیر برآورد (متره) و مقادیر اجراشده در صورت‌وضعیت‌های متره
     برای هر قرارداد او و هر تخصص: برآورد = Σ مقدار × بها، اجراشده = Σ مقدار صورت‌وضعیت‌ها × بها (بی بها: نسبت مقدارها).
     سری زمانی: درصد تجمعی پس از هر صورت‌وضعیت (به ترتیب تاریخ). */
  window.ctrPrgData = async function(name){
    try{ await mqEnsure(); }catch(e){}
    const cts = mqContracts().filter(r => { try{ return sameEntity(ctrRawParty(r), name); }catch(e){ return false; } });
    if(!cts.length) return {none: 'ct'};
    const byId = new Map(cts.map(r => [String(pick(r, AD.id)), r]));
    const W = Array.from(mq.w.entries()).map(([id, w]) => Object.assign({id}, w)).filter(w => byId.has(String(w.ct || '')) && w.d);
    if(!W.length) return {none: 'w', nct: cts.length};
    const G = new Map(); W.forEach(w => { const k = w.ct + '|' + w.d; if(!G.has(k)) G.set(k, {ct: String(w.ct), d: w.d, ws: []}); G.get(k).ws.push(w); });
    let E = 0; const parts = [], ev = [];
    G.forEach(g => {
      const recs = mqRecs(g.d, {}), pr = new Map(recs.map(r => [r.id, mqPrice(g.d, r.i, g.ct)]));
      const useQ = !recs.some(r => pr.get(r.id) > 0);
      const val = (rid, q) => useQ ? q : q * (pr.get(rid) || 0);
      const e = recs.reduce((t, r) => t + Math.max(0, val(r.id, mqRecQ(r))), 0);
      if(!(e > 0)) return;
      let c = 0;
      g.ws.forEach(w => { let v = 0; Object.keys(w.q || {}).forEach(rid => { if(pr.has(rid)) v += val(rid, qtNum(w.q[rid])); }); c += v; ev.push({dt: normDate(w.dt || '') || '', no: mqWNo(w), v, g}); });
      g.e = e; g.c = c; E += e;
      const dd = mq.d.get(g.d) || {}, ctr = byId.get(g.ct);
      parts.push({lb: (dd.n || 'تخصص') , sub: ctr ? [pick(ctr, AD.cNo) ? toFa(pick(ctr, AD.cNo)) : '', pick(ctr, AD.cTitle) || 'قرارداد'].filter(Boolean).join(' · ') : '', pct: Math.min(100, c / e * 100), e, c});
    });
    if(!(E > 0)) return {none: 'e', nct: cts.length};
    ev.sort((a, b) => String(a.dt).localeCompare(String(b.dt)) || a.no - b.no);
    let cum = 0; const series = ev.filter(x => x.g.e).map(x => { cum += x.v; return {dt: x.dt, pct: Math.min(100, cum / E * 100)}; });
    parts.sort((a, b) => b.e - a.e);
    return {pct: Math.min(100, cum / E * 100), E, C: cum, money: parts.length && Array.from(G.values()).some(g => (mqRecs(g.d, {}) || []).some(r => mqPrice(g.d, r.i, g.ct) > 0)), series, parts};
  };
  const mqCtLb = r => [pick(r, AD.cNo) ? toFa(pick(r, AD.cNo)) : '', pick(r, AD.cTitle) || 'قرارداد', (function(){ try{ return ctrRawParty(r); }catch(e){ return pick(r, AD.cParty); } })()].filter(Boolean).join(' · ');

  /* ====== متره ====== */
  function mqLineQ(ln, u){
    const sg = ln.sg ? -1 : 1;
    if(ln.k === 'b'){ const e = mq.b.get(ln.id); if(!e) return 0; return sg * (mqGeo(e)[ln.m || 'na'] || 0) * (mqHas(ln.x) ? qtNum(ln.x) : 1); }
    const q = mqHas(ln.q) ? qtNum(ln.q) : 1;
    if(ln.k === 's'){ const S = qtStW(ln.p), uw = qtNum(ln.uw) || (S ? S.w : 0), l = qtNum(ln.l);
      const kg = S && S.pl && !qtNum(ln.uw) ? q * l * qtNum(ln.w) * uw : q * l * uw; return sg * (qtU(u) === 'ton' ? kg / 1000 : kg); }
    if(!mqDimN(u)) return sg * q;
    /* سطر واحد طولی/سطحی/حجمی بی هیچ بُعد، مقداری ندارد */
    if(!['l', 'w', 'h'].some(k => mqHas(ln[k]))) return 0;
    let v = q; ['l', 'w', 'h'].forEach(k => { if(mqHas(ln[k])) v *= qtNum(ln[k]); }); return sg * v;
  }
  /* هشدار: برای m² دو بُعد، برای m³ سه بُعد و برای m یک بُعد لازم است */
  const mqLineBad = (ln, u) => ln.k === 'm' && mqDimN(u) && ['l', 'w', 'h'].filter(k => mqHas(ln[k])).length !== mqDimN(u);
  const mqRecU = r => { const it = mqItem(r.d, r.i); return it ? qtU(it.u) : ''; };
  const mqRecQ = r => { const u = mqRecU(r); return (r.ln || []).reduce((t, x) => t + mqLineQ(x, u), 0); };
  const mqRecs = (did, L) => Array.from(mq.e.entries()).map(([id, r]) => Object.assign({id}, r)).filter(r => (!did || r.d === did) && mqUnder(r, L || {}));

  /* ====== ظاهر ====== */
  const MQ_I = {
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    cp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>',
    tr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    xl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8z"/><path d="M14 3v5h5M9 12l6 6M15 12l-6 6"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>',
    wall: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 10h18M3 14.5h18M9 5v5M15 10v4.5M9 14.5V19"/></svg>',
    st: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16M4 19h16M12 5v14"/></svg>',
    dn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>'
  };
  const mqKpi = L => '<div class="mq-kpi">' + L.map(([l, v, s, c]) => '<div' + (c ? ' class="' + c + '"' : '') + '><span>' + l + '</span><b>' + v + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>').join('') + '</div>';
  const mqEmpty = (t, s) => '<div class="mq-empty"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>';
  /* ورودی عدد جدولی */
  const mqIn = (attr, v, ph, ro, cls) => '<input type="text" inputmode="decimal" class="mq-ni' + (cls ? ' ' + cls : '') + '" ' + attr + ' value="' + esc(mqHas(v) ? toFa(v) : '') + '" placeholder="' + esc(ph || '') + '" autocomplete="off"' + (ro ? ' readonly tabindex="-1"' : '') + '>';
  const mqTx = (attr, v, ph, ro, cls) => '<input type="text" class="' + (cls || '') + '" ' + attr + ' value="' + esc(v || '') + '" placeholder="' + esc(ph || '') + '" autocomplete="off"' + (ro ? ' readonly tabindex="-1"' : '') + '>';
  /* تخصص‌ها به تفکیک رشته (ابنیه، تأسیسات مکانیکی، برقی، محوطه، …) */
  const mqDiscGroups = () => { const G = new Map(), order = MQ_CAT.map(c => c[0]); mqDiscs().forEach(d => { const g = d.g || 'سایر تخصص‌ها'; if(!G.has(g)) G.set(g, []); G.get(g).push(d); });
    return Array.from(G.entries()).sort((a, b) => (order.indexOf(a[0]) + 1 || 99) - (order.indexOf(b[0]) + 1 || 99)); };
  const mqDiscSel = (attr, v, lab) => { const D = mqDiscs(); return '<label class="mq-f mq-dsel"><span>' + (lab || 'تخصص') + '</span><select ' + attr + ' data-nons="1"><option value="">' + (D.length ? 'انتخاب تخصص' : 'هنوز تخصصی در فهرست بها نیست') + '</option>'
    + mqDiscGroups().map(([g, L]) => '<optgroup label="' + esc(g) + '">' + L.map(d => mqOpt(d.id, d.n || 'بی‌نام', v === d.id)).join('') + '</optgroup>').join('') + '</select></label>'; };
  /* پنل الگوی تخصص‌ها: تیک بزنید، تخصص با ردیف‌های رایجش ساخته می‌شود */
  function mqCatHtml(){
    const have = new Set(mqDiscs().map(d => d.n));
    return '<div class="mq-card mq-cat"><div class="mq-ch"><b>الگوی تخصص‌ها</b><small>تخصص‌های لازم را تیک بزنید؛ هر کدام با ردیف‌های رایج خودش (شرح و واحد) ساخته می‌شود. بها را بعد بنویسید یا از جدول بهای قرارداد بیاورید. ردیف‌ها قابل اصلاح و افزودن‌اند.</small><button type="button" class="mq-lk" data-mqcatx="1">بستن</button></div>'
      + MQ_CAT.map(([g, L]) => '<div class="mq-catg"><div class="mq-catgh"><b>' + esc(g) + '</b><button type="button" class="mq-lk" data-mqcatall="' + esc(g) + '">همه</button></div><div class="mq-catl">'
        + L.map(([n, it]) => '<label class="' + (have.has(n) ? 'has' : '') + '"><input type="checkbox" data-mqcat="' + esc(g + '¦' + n) + '"' + (have.has(n) ? ' disabled checked' : '') + '><span><b>' + esc(n) + '</b><small>' + esc(it.slice(0, 3).map(x => x[0]).join('، ')) + (it.length > 3 ? ' و ' + toFa(it.length - 3) + ' ردیف دیگر' : '') + '</small></span></label>').join('') + '</div></div>').join('')
      + '<div class="mq-ff"><span class="mq-live" data-mqcatn="1"></span><button type="button" class="mx-btn pri" data-mqcatgo="1">افزودن تخصص‌های انتخاب‌شده</button></div></div>';
  }
  function mqCatAdd(keys){
    let k0 = 0, first = ''; const ids = [];
    MQ_CAT.forEach(([g, L]) => L.forEach(([n, it]) => { k0++; if(keys.indexOf(g + '¦' + n) === -1 || mqDiscs().some(d => d.n === n)) return;
      const id = mqNid('d'), pre = String(k0).padStart(2, '0'); mq.d.set(id, {n, g, it: it.map(([t, u], i) => ({c: pre + String(i + 1).padStart(2, '0'), n: t, u, p: 0}))}); ids.push(id); if(!first) first = id; }));
    if(!ids.length) return;
    mq.cat = false; mq.ds = first; qtRender(); mqSaveMany(MQ_D, ids).then(() => { try{ shrToast(toFa(ids.length) + ' تخصص اضافه شد'); }catch(e){} }).catch(err => showDialog('err', 'ثبت نشد', friendlyErr(err)));
  }

  /* ====== ۱) متره و برآورد ====== */
  function mqEstHtml(){
    const ed = qtCanE(), D = mqDiscs(), L = mq.loc;
    if(mq.dsc && !mq.d.has(mq.dsc)) mq.dsc = '';
    let h = '<div class="mq-top">' + mqDiscSel('data-mqdsc="1"', mq.dsc) + mqLocBar() + '</div>';
    if(!D.length) return h + mqEmpty('اول تخصص‌ها و ردیف‌های فهرست بها را تعریف کنید', 'تخصص‌ها به تفکیک رشته (ابنیه، تأسیسات مکانیکی، برقی، محوطه) با ردیف‌های رایجشان آماده‌اند. <button type="button" class="mq-lk" data-mqcatopen="1">انتخاب از الگوی تخصص‌ها</button>');
    /* بی‌تخصص: خلاصهٔ همهٔ تخصص‌ها در محل انتخابی */
    if(!mq.dsc){
      let tot = 0; const C = D.map(d => { const R = mqRecs(d.id, L); let a = 0; R.forEach(r => { a += mqRecQ(r) * mqPrice(d.id, r.i, ''); }); tot += a;
        return '<button type="button" class="mq-dc" data-mqpickd="' + esc(d.id) + '"><b>' + esc(d.n || 'بی‌نام') + '</b><small>' + toFa((d.it || []).length) + ' ردیف فهرست · ' + toFa(R.length) + ' متره</small><u>' + (a ? qtMoney(a) + ' <i>ریال</i>' : '<i>بدون متره</i>') + '</u></button>'; });
      return h + mqKpi([['برآورد کل ' + esc(mqLocLb(L)), tot ? qtMoney(tot) : '—', 'ریال'], ['تخصص‌ها', toFa(D.length), ''], ['متره‌های ثبت‌شده', toFa(mqRecs('', L).length), 'ردیف × محل']])
        + '<div class="mq-dcs">' + C.join('') + '</div>';
    }
    const d = mq.d.get(mq.dsc), its = d.it || [], R = mqRecs(mq.dsc, L);
    let tot = 0; R.forEach(r => { tot += mqRecQ(r) * mqPrice(mq.dsc, r.i, ''); });
    h += mqKpi([['برآورد ' + esc(d.n || ''), tot ? qtMoney(tot) : '—', 'ریال · ' + esc(mqLocLb(L))], ['ردیف‌های متره‌شده', toFa(new Set(R.map(r => r.i)).size) + ' از ' + toFa(its.length), ''], ['متره‌ها', toFa(R.length), 'ردیف × محل']]);
    if(!its.length) return h + mqEmpty('این تخصص هنوز ردیف فهرست بها ندارد', '<button type="button" class="mq-lk" data-mqtab="list">افزودن ردیف‌ها در فهرست بها</button>');
    /* کل پروژه: جدول خلاصهٔ هر ردیف به تفکیک طبقه (بی هزاران سطر) */
    if(!L.f){
      const F = spFloors();
      h += '<div class="mq-card"><div class="mq-ch"><b>خلاصهٔ ' + esc(d.n || '') + ' به تفکیک طبقه</b><small>برای ثبت یا دیدن سطرهای متره، طبقه را انتخاب کنید (یا روی یک طبقه بزنید).</small></div>'
        + '<div class="mq-tbl mq-sum"><div class="mq-tr mq-th"><span>ردیف فهرست بها</span><span>واحد</span><span>مقدار کل</span><span>بهای واحد</span><span>مبلغ</span><span>طبقه‌ها</span></div>'
        + its.map(it => { const RR = R.filter(r => String(r.i) === String(it.c)); const q = RR.reduce((t, r) => t + mqRecQ(r), 0), p = mqPrice(mq.dsc, it.c, '');
          const byF = new Map(); RR.forEach(r => byF.set(r.f || '', (byF.get(r.f || '') || 0) + mqRecQ(r)));
          return '<div class="mq-tr"><span class="mq-c-t"><b>' + esc(mqItLb(it)) + '</b></span><span>' + esc(qtU(it.u)) + '</span><span class="mq-c-n b">' + (q ? qtFmt(q) : '<i>—</i>') + '</span><span class="mq-c-n">' + (p ? qtMoney(p) : '<i>—</i>') + '</span><span class="mq-c-n b">' + (q && p ? qtMoney(q * p) : '<i>—</i>') + '</span>'
            + '<span class="mq-fls">' + (byF.size ? Array.from(byF.entries()).sort((a, b) => F.findIndex(x => x.key === a[0]) - F.findIndex(x => x.key === b[0])).map(([fk, v]) => '<button type="button" data-mqgof="' + esc(fk) + '">' + esc(fk ? mqFl(fk) : 'کل پروژه') + ' <b>' + qtFmt(v) + '</b></button>').join('') : '<i>هنوز متره نشده</i>') + '</span></div>'; }).join('') + '</div></div>';
      return h;
    }
    /* طبقه یا محل انتخاب شده: برگه‌های متره (هر ردیف فهرست بها در هر محل یک برگه) */
    const used = new Set(R.filter(r => r.f === L.f && (r.z || '') === (L.z || '') && (r.s || '') === (L.s || '')).map(r => String(r.i)));
    if(ed) h += '<div class="mq-addit"><label class="mq-f"><span>شروع متره در «' + esc(mqLocLb(L)) + '»</span><select data-mqnewrec="1" data-nons="1"><option value="">انتخاب ردیف فهرست بها…</option>'
      + its.map(it => mqOpt(it.c, mqItLb(it) + ' (' + qtU(it.u) + ')' + (used.has(String(it.c)) ? ' ✓' : ''), false)).join('') + '<option value="__new">+ ردیف کار تازه در این تخصص…</option></select></label><span class="mq-sv"></span>'
      + (mq.newIt ? '<div class="mq-newit"><label class="mq-f"><span>شرح ردیف کار تازه</span><input type="text" id="mqNiN" placeholder="مثلاً بلوک‌چینی دیوار جداکننده" autocomplete="off"></label>'
        + '<label class="mq-f sm"><span>واحد</span><select id="mqNiU" data-nons="1">' + QT_U.map(u => mqOpt(u, u, u === 'm²')).join('') + '</select></label>'
        + '<button type="button" class="mx-btn pri" data-mqnewit="1">افزودن و شروع متره</button><button type="button" class="mx-btn" data-mqnewitx="1">انصراف</button></div>' : '') + '</div>';
    if(!R.length) return h + mqEmpty('در این محل هنوز متره‌ای برای ' + esc(d.n || '') + ' ثبت نشده', ed ? 'از فهرست بالا ردیف فهرست بها را انتخاب کنید تا برگهٔ متره‌اش باز شود.' : '');
    
    R.sort((a, b) => its.findIndex(x => String(x.c) === String(a.i)) - its.findIndex(x => String(x.c) === String(b.i)) || String(a.z || '').localeCompare(String(b.z || ''), 'fa', {numeric: true}) || String(a.s || '').localeCompare(String(b.s || ''), 'fa'));
    h += R.map(r => mqRecHtml(r, ed)).join('');
    return h;
  }
  function mqRecHtml(r, ed){
    const it = mqItem(r.d, r.i), u = it ? qtU(it.u) : '', W = mqIsW(u), q = mqRecQ(r), p = mqPrice(r.d, r.i, ''), ro = !ed;
    const ln = r.ln || [];
    const head = W ? '<span>#</span><span>شرح / پروفیل</span><span>جهت / محل جزء</span><span>تعداد</span><span>طول (m)</span><span>عرض ورق</span><span>وزن واحد</span><span>مقدار (' + esc(u) + ')</span><span></span>'
      : '<span>#</span><span>شرح</span><span>جهت / محل جزء</span><span>تعداد</span><span>طول</span><span>عرض</span><span>ارتفاع</span><span>مقدار (' + esc(u) + ')</span><span></span>';
    let h = '<section class="mq-rec" data-mqrec="' + esc(r.id) + '"><div class="mq-rh"><span class="mq-rc">' + esc(it && it.c ? toFa(it.c) : '—') + '</span>'
      + '<span class="mq-rt"><b>' + esc(it ? it.n || '' : 'ردیف حذف شده از فهرست بها') + '</b><small>' + esc(mqLocLb(r)) + '</small></span>'
      + '<span class="mq-rq"><b data-mqrq="1">' + qtFmt(q) + '</b> <small>' + esc(u) + '</small></span>'
      + '<span class="mq-rp"><small>' + (p ? qtMoney(p) + ' ریال' : 'بی‌بها') + '</small><b data-mqra="1">' + (p && q ? qtMoney(q * p) : '—') + '</b></span>'
      + (ed ? '<span class="mq-ra"><button type="button" class="mq-ib" data-mqreccp="1" title="کپی به محل‌های دیگر">' + MQ_I.cp + '</button><button type="button" class="mq-ib dng" data-mqrecrm="1" title="حذف این متره">' + MQ_I.tr + '</button></span>' : '') + '</div>'
      + '<div class="mq-tbl mq-lt' + (W ? ' w' : '') + '"><div class="mq-tr mq-th">' + head + '</div>'
      + ln.map((x, i) => mqLineHtml(r, x, i, u, ro)).join('')
      + (ln.length ? '' : '<div class="mq-empty sm"><b>سطری ندارد</b><small>' + (W ? 'پروفیل‌ها را با تعداد و طول وارد کنید.' : 'سطر متره (تعداد × ابعاد) یا دیوارهای داده پایه اضافه کنید.') + '</small></div>') + '</div>'
      + (mq.pk && mq.pk.r === r.id ? mqPickHtml(r) : '')
      + (mq.cp && mq.cp.k === 'e' && mq.cp.id === r.id ? mqCopyHtml() : '')
      + (W ? '<details class="mq-stbl"><summary>جدول اشتال (وزن واحد پروفیل‌ها)</summary>' + mqSteelMini() + '</details>' : '')
      + (ed ? '<div class="mq-add">' + (W ? '<button type="button" data-mqladd="s">' + MQ_I.st + 'پروفیل</button><button type="button" data-mqladd="sd">' + MQ_I.plus + 'سطر کسر</button>'
          : '<button type="button" data-mqladd="m">' + MQ_I.plus + 'سطر متره</button><button type="button" data-mqladd="b">' + MQ_I.wall + 'از داده پایه (دیوار، سقف…)</button><button type="button" data-mqladd="d">' + MQ_I.plus + 'سطر کسر</button>'
            + (mq.o.size ? '<select class="mq-addop" data-mqaddop="1" data-nons="1"><option value="">کسر از تیپ (درب، پنجره…)</option>' + Array.from(mq.o.entries()).map(([c, o]) => mqOpt(c, toFa(c) + ' · ' + (o.n || '') + ' ' + toFa(o.w) + '×' + toFa(o.h), false)).join('') + '</select>' : ''))
          + '<span></span><small class="mq-na">چند سطر را می‌توانید از اکسل در شرح بچسبانید</small></div>' : '')
      + '</section>';
    return h;
  }
  function mqLineHtml(r, x, i, u, ro){
    const k = 'data-mql="' + i + '"', q = mqLineQ(x, u), bad = mqLineBad(x, u);
    let h = '<div class="mq-tr mq-ln' + (x.sg ? ' neg' : '') + (bad ? ' bad' : '') + ' k-' + x.k + '" ' + k + '><span class="mq-c-i">' + toFa(i + 1) + '</span>';
    if(x.k === 'b'){
      const e = mq.b.get(x.id), v = f => e && mqHas(e[f]) ? toFa(e[f]) : '<i>·</i>';
      h += '<span class="mq-c-t"><b>' + MQ_I.wall + (e ? esc((MQ_T[e.t] || '') + ' ' + toFa(e.c || '')) : 'ردیف داده پایه حذف شده') + '</b>'
        + '<small>' + (e ? esc(mqLocLb(e)) + (e.op && e.op.length ? ' · ' + toFa(e.op.length) + ' بازشو کسر شده' : '') : '') + '</small>'
        + '<select data-mqlf="m" data-nons="1"' + (ro ? ' disabled' : '') + '>' + MQ_MS.map(m => mqOpt(m[0], m[1], (x.m || 'na') === m[0])).join('') + '</select></span>'
        + '<span class="mq-c-dr" data-l="جهت / محل جزء">' + mqTx('data-mqlf="dr" list="mqDirL"', x.dr || (e && e.s) || '', 'جهت', ro) + '</span>'
        + '<span class="mq-c-n" data-l="ضریب">' + mqIn('data-mqlf="x"', mqHas(x.x) ? x.x : 1, '۱', ro) + '</span>'
        + '<span class="mq-c-n ro" data-l="طول">' + v('l') + '</span><span class="mq-c-n ro" data-l="عرض">' + v('w') + '</span><span class="mq-c-n ro" data-l="ارتفاع">' + v('h') + '</span>';
    }else if(x.k === 's'){
      const S = qtStW(x.p);
      h += '<span class="mq-c-t">' + mqTx('data-mqlf="n"', x.n, 'شرح (مثلاً نعل درگاه)', ro) + mqTx('data-mqlf="p" list="mqStL" dir="ltr"', x.p, 'پروفیل: IPE 180، قوطی 40×40×2', ro, 'mq-pf')
        + '<small>' + (S ? 'جدول اشتال: <b>' + qtFmt(S.w) + '</b> ' + (S.pl ? 'kg/m²' : 'kg/m') : x.p ? '<em>در جدول اشتال نیست؛ وزن واحد را بنویسید</em>' : '') + '</small></span>'
        + '<span class="mq-c-dr" data-l="جهت / محل جزء">' + mqTx('data-mqlf="dr" list="mqDirL"', x.dr, 'جهت', ro) + '</span>'
        + '<span class="mq-c-n" data-l="تعداد">' + mqIn('data-mqlf="q"', mqHas(x.q) ? x.q : 1, '۱', ro) + '</span>'
        + '<span class="mq-c-n" data-l="طول">' + mqIn('data-mqlf="l"', x.l, 'طول', ro) + '</span>'
        + '<span class="mq-c-n" data-l="عرض ورق">' + (S && S.pl ? mqIn('data-mqlf="w"', x.w, 'عرض', ro) : '<i>·</i>') + '</span>'
        + '<span class="mq-c-n" data-l="وزن واحد">' + mqIn('data-mqlf="uw"', x.uw, S ? qtFmt(S.w) : 'kg/m', ro) + '</span>';
    }else{
      const n0 = mqDimN(u);
      h += '<span class="mq-c-t">' + mqTx('data-mqlf="n"', x.n, x.sg ? 'شرح کسر (درب، پنجره، بازشو، داکت…)' : 'شرح سطر', ro) + (n0 ? '<small class="mq-bw"><em>برای ' + esc(u) + ' ' + toFa(n0) + ' بُعد لازم است</em></small>' : '') + '</span>'
        + '<span class="mq-c-dr" data-l="جهت / محل جزء">' + mqTx('data-mqlf="dr" list="mqDirL"', x.dr, 'جهت', ro) + '</span>'
        + '<span class="mq-c-n" data-l="تعداد">' + mqIn('data-mqlf="q"', mqHas(x.q) ? x.q : 1, '۱', ro) + '</span>'
        + ['l', 'w', 'h'].map(f => '<span class="mq-c-n" data-l="' + {l: 'طول', w: 'عرض', h: 'ارتفاع'}[f] + '">' + mqIn('data-mqlf="' + f + '"', x[f], {l: 'طول', w: 'عرض', h: 'ارتفاع'}[f], ro) + '</span>').join('');
    }
    h += '<span class="mq-c-n b mq-q" data-l="مقدار">' + (q ? qtFmt(q) : '<i>—</i>') + '</span>'
      + '<span class="mq-c-a">' + (ro ? '' : (x.k !== 'b' ? '<button type="button" class="' + (x.sg ? 'on' : '') + '" data-mqlsg="1" title="کسر (منفی)">−</button>' : '') + '<button type="button" class="dng" data-mqlrm="1" title="حذف سطر">' + MQ_I.x + '</button>') + '</span></div>';
    return h;
  }
  /* انتخاب از داده پایهٔ همان محل (و زیرمحل‌هایش) */
  function mqPickHtml(r){
    const P = mq.pk, A = mqSortEls(mqElsUnder({f: r.f, z: r.z, s: r.s})).filter(e => !P.t || e.t === P.t);
    const used = new Set((r.ln || []).filter(x => x.k === 'b').map(x => x.id));
    return '<div class="mq-pick"><div class="mq-ch"><b>از داده پایهٔ ' + esc(mqLocLb(r)) + '</b><small>مقدار هر سطر از ابعاد خودش (با کسر بازشوها) حساب می‌شود و با اصلاح داده پایه به‌روز می‌ماند.</small><button type="button" class="mq-lk" data-mqpkx="1">بستن</button></div>'
      + '<div class="mq-tb"><label class="mq-f"><span>نوع</span><select data-mqpk="t" data-nons="1"><option value="">همه</option>' + Object.keys(MQ_T).map(k => mqOpt(k, MQ_T[k], P.t === k)).join('') + '</select></label>'
      + '<label class="mq-f"><span>اندازه</span><select data-mqpk="m" data-nons="1">' + MQ_MS.map(m => mqOpt(m[0], m[1], P.m === m[0])).join('') + '</select></label>'
      + '<label class="mq-f"><span>ضریب <small>(دو رو = ۲)</small></span>' + mqIn('data-mqpk="x"', P.x, '۱') + '</label></div>'
      + (A.length ? '<div class="mq-pl"><label class="mq-pa"><input type="checkbox" data-mqpall="1"' + (A.every(e => P.sel.has(e.id)) ? ' checked' : '') + '><span>همه (' + toFa(A.length) + ')</span></label>'
        + A.map(e => { const g = mqGeo(e); return '<label class="mq-pi' + (used.has(e.id) ? ' used' : '') + '"><input type="checkbox" data-mqpi="' + esc(e.id) + '"' + (P.sel.has(e.id) ? ' checked' : '') + '>'
          + '<b dir="ltr">' + esc(toFa(e.c || '—')) + '</b><span>' + esc(MQ_T[e.t] || '') + (e.z && e.z !== r.z ? ' · ' + esc(mqZl(e.z)) : '') + (e.s && e.s !== r.s ? ' · ' + esc(e.s) : '') + (e.n ? ' · ' + esc(e.n) : '') + '</span>'
          + '<small>' + qtFmt(g[P.m] || 0) + (used.has(e.id) ? ' · در این متره هست' : '') + '</small></label>'; }).join('') + '</div>'
        : '<div class="mq-empty sm"><b>در این محل داده پایه‌ای نیست</b><small>در «داده پایه» دیوارها و سقف‌های این محل را ثبت کنید.</small></div>')
      + '<div class="mq-ff"><span class="mq-live" data-mqpkn="1">' + toFa(P.sel.size) + ' انتخاب شده</span><button type="button" class="mx-btn pri" data-mqpkadd="1"' + (P.sel.size ? '' : ' disabled') + '>افزودن به متره</button></div></div>';
  }
  /* کپی به محل‌های دیگر: طبقه‌ها (و همان واحد/محل) */
  function mqCopyHtml(){
    const F = spFloors(), C = mq.cp;
    return '<div class="mq-pick mq-cpy"><div class="mq-ch"><b>کپی به طبقه‌های دیگر</b><small>' + (C.k === 'b' ? 'همهٔ ردیف‌های داده پایهٔ «' + esc(mqLocLb(mq.loc)) + '» با بازشوهایشان در طبقه‌های انتخابی ساخته می‌شوند؛ کدها با شمارهٔ طبقهٔ تازه.' : 'این متره با همهٔ سطرهایش در همان واحد/محلِ طبقه‌های انتخابی ساخته می‌شود؛ سطرهای داده پایه به دیوار هم‌کد آن طبقه وصل می‌شوند.') + '</small><button type="button" class="mq-lk" data-mqcpx="1">بستن</button></div>'
      + '<div class="mq-fsel">' + F.filter(f => f.key !== mq.loc.f && !(C.k === 'e' && f.key === (mq.e.get(C.id) || {}).f)).map(f => '<label><input type="checkbox" data-mqcpf="' + esc(f.key) + '"' + (C.sel.has(f.key) ? ' checked' : '') + '><span>' + esc(f.label) + '</span></label>').join('') + '</div>'
      + '<div class="mq-ff"><span class="mq-live">' + toFa(C.sel.size) + ' طبقه</span><button type="button" class="mx-btn pri" data-mqcpgo="1"' + (C.sel.size ? '' : ' disabled') + '>کپی کن</button></div></div>';
  }
  const mqCodeTo = (c, fk) => { const m = toEn(String(c || '')).match(/^([A-Za-z]+)-([^-]+)-(.+)$/); return m ? m[1] + '-' + mqFloorNo(fk) + '-' + m[3] : c; };

  /* ====== ۲) داده پایه ====== */
  /* ====== از نقشه به داده پایه ======
     هر فضا/ریز محلی که در نقشه‌خوان به آن پیوند خورده (شناسنامهٔ فضا: a کف، c سقف، pr محیط،
     w دیوارهای کدگذاری‌شده، cn آیتم‌های شمرده‌شده) یک‌جا ردیف داده پایه می‌شود؛ ردیف‌ها نشان
     `src` دارند و ورود دوباره همان‌ها را به‌روز می‌کند، تکراری نمی‌سازد. */
  function mqCadLocs(L){
    const out = [], P = k => (window.spPPOf ? window.spPPOf(k) : null);
    const add = (k, z, s, t) => { const q = P(k); if(q && (q.a || q.c || q.pr || q.w || q.cn)) out.push({k, f: L.f, z, s, t, q}); };
    if(!L.z) add('F ' + L.f, '', '', 'کل طبقه');
    let Z = []; try{ Z = spL1(L.f); }catch(e){}
    Z.forEach(o => { if(L.z && o.v !== L.z) return;
      if(o.unit){ if(!L.s) add('U ' + o.v, o.v, '', o.t); try{ spPartsOf(o.v).forEach(pt => { if(!L.s || L.s === pt) add(o.v + '/' + pt, o.v, pt, o.t + ' › ' + pt); }); }catch(e){} }
      else if(!L.s) add('F ' + L.f + '/' + o.v, o.v, '', o.t); });
    return out; }
  function mqCadHtml(){
    const C = mqCadLocs(mq.loc), H = mq.cadH || 3;
    if(!C.length) return '<div class="mq-card mqc"><div class="mq-ch"><b>از نقشه</b><small>هنوز هیچ فضایی از این ' + (mq.loc.z ? 'محل' : 'طبقه') + ' در نقشه‌خوان مساحت نگرفته است. در نقشه‌خوان محدوده بکشید و «ثبت در کارت فضا» را بزنید.</small></div></div>';
    const has = x => { let n = 0; mq.b.forEach(e => { if(String(e.src || '').indexOf('cad|' + x.k + '|') === 0) n++; }); return n; };
    return '<div class="mq-card mqc"><div class="mq-ch"><b>از نقشه</b><small>' + toFa(C.length) + ' محل با اندازه از نقشه‌خوان. انتخاب کنید چه چیزی ردیف داده پایه شود؛ ورود دوباره ردیف‌های قبلی همان محل را به‌روز می‌کند.</small></div>'
      + '<div class="mqc-opt"><label><input type="checkbox" data-mqco="floor" checked> کف</label><label><input type="checkbox" data-mqco="slab" checked> سقف</label><label><input type="checkbox" data-mqco="wall" checked> دیوار</label><label><input type="checkbox" data-mqco="cnt" checked> آیتم‌های شمرده‌شده</label>'
      + '<label class="h">ارتفاع دیوار (اگر در نقشه نیامده) <input type="text" inputmode="decimal" data-mqch="1" value="' + toFa(H) + '"> m</label></div>'
      + '<div class="mq-tbl mqc-t"><div class="mq-tr mq-th"><span></span><span>محل</span><span>کف m²</span><span>سقف m²</span><span>محیط m</span><span>دیوار کدگذاری‌شده</span><span>آیتم‌ها</span><span>در داده پایه</span></div>'
      + C.map((x, i) => { const q = x.q, n = has(x);
          /* «کل طبقه» وقتی واحدها/محل‌ها هم اندازه دارند، پیش‌فرض انتخاب نیست (دوبار شمرده نشود) */
          const whole = /^F [^/]+$/.test(x.k) && C.length > 1;
          return '<label class="mq-tr" data-mqci="' + i + '"><span><input type="checkbox" data-mqcl="' + esc(x.k) + '"' + (whole ? '' : ' checked') + '></span><span><b>' + esc(x.t) + '</b>' + (whole ? '<small class="mqc-w">جمع کل؛ با واحدها دوبار شمرده می‌شود</small>' : '') + '</span>'
            + '<span class="mq-c-n">' + (q.a ? qtFmt(q.a) : '<i>—</i>') + '</span><span class="mq-c-n">' + (q.c ? qtFmt(q.c) : '<i>—</i>') + '</span><span class="mq-c-n">' + (q.pr ? qtFmt(q.pr) : '<i>—</i>') + '</span>'
            + '<span>' + (q.w ? toFa(q.w.n) + ' دیوار · ' + qtFmt(q.w.l) + ' m' + (q.w.h ? ' × ' + toFa(q.w.h) : '') : '<i>—</i>') + '</span>'
            + '<span>' + (q.cn ? Object.keys(q.cn).map(c => esc(c) + ' ' + toFa(q.cn[c])).join('، ') : '<i>—</i>') + '</span>'
            + '<span>' + (n ? '<em class="mqc-in">' + toFa(n) + ' ردیف</em>' : '<i>—</i>') + '</span></label>'; }).join('') + '</div>'
      + '<div class="mqc-act"><button type="button" class="mx-btn pri" data-mqcgo="1">افزودن به داده پایه</button><button type="button" class="mx-btn" data-mqcad="0">بستن</button></div></div>';
  }
  /* کلید شناسنامهٔ فضا ← طبقه/محل/محل جزء متره */
  function mqKeyLoc(k){
    let m = /^F ([^/]+)(?:\/(.+))?$/.exec(k); if(m) return {f: m[1], z: m[2] || '', s: ''};
    m = /^U (.+)$/.exec(k); const uz = m ? m[1] : String(k).split('/')[0], pt = m ? '' : String(k).split('/').slice(1).join('/');
    let fk = ''; try{ const o = (window.spCadLocs ? window.spCadLocs() : []).find(x => x.k === k); if(o && o.f) fk = o.f; }catch(e){}
    return fk ? {f: fk, z: uz, s: pt} : null; }
  /* از نقشه‌خوان (دکمهٔ «به متره»): همان محل‌هایی که ثبت شدند، یک‌جا ردیف داده پایه می‌شوند */
  window.mqFromCad = async (keys, kind) => {
    try{ await mqEnsure(); }catch(e){}
    const C = (keys || []).map(k => { const L = mqKeyLoc(k), q = window.spPPOf ? window.spPPOf(k) : null; return L && q ? Object.assign({k, q}, L) : null; }).filter(Boolean);
    const r = mqCadRows(C, {floor: kind !== 'c', slab: kind !== 'f', wall: true, cnt: true}, mq.cadH || 3);
    if(!r.ids.length) return 0; try{ await mqSaveMany(MQ_B, r.ids); }catch(e){ throw e; } try{ qtRender(); }catch(e){} return r.ids.length; };
  function mqCadRows(C, on, H){
    const bySrc = new Map(); mq.b.forEach((e, id) => { if(e.src) bySrc.set(e.src, id); });
    const ids = []; let nNew = 0, nUp = 0;
    const put = (x, tag, o) => { const src = 'cad|' + x.k + '|' + tag; let id = bySrc.get(src), e = id ? mq.b.get(id) : null;
      const base = {f: x.f, src}; if(x.z) base.z = x.z; if(x.s) base.s = x.s;
      if(e){ Object.assign(e, o, base); nUp++; } else { id = mqNid('b'); e = Object.assign({c: mqNextCode(o.t, x.f), q: 1}, o, base); mq.b.set(id, e); nNew++; }
      ids.push(id); };
    C.forEach(x => { const q = x.q;
      if(on.floor && q.a) put(x, 'floor', {t: 'floor', l: Math.round(q.a * 100) / 100, w: 1, n: 'کف · از نقشه'});
      if(on.slab && (q.c || q.a)) put(x, 'slab', {t: 'slab', l: Math.round((q.c || q.a) * 100) / 100, w: 1, n: 'سقف · از نقشه'});
      if(on.wall){ if(q.w && q.w.l) put(x, 'wall', {t: 'wall', l: Math.round(q.w.l * 100) / 100, h: qtNum(q.w.h) || H, n: 'دیوار کدگذاری‌شده (' + toFa(q.w.n) + ')' + (q.w.c ? ' ' + q.w.c : '')});
        else if(q.pr) put(x, 'wall', {t: 'wall', l: Math.round(q.pr * 100) / 100, h: H, n: 'دیوار محیطی · از نقشه'}); }
      if(on.cnt && q.cn) Object.keys(q.cn).forEach(c => { const n = +q.cn[c] || 0; if(n) put(x, 'cn:' + c, {t: 'oth', l: 1, q: n, n: c + ' · از نقشه'}); }); });
    return {ids, nNew, nUp}; }
  async function mqCadImport(){
    const C = mqCadLocs(mq.loc), box = document.querySelector('#qtArea .mqc'); if(!box) return;
    const on = k => { const c = box.querySelector('[data-mqco="' + k + '"]'); return !!(c && c.checked); };
    const pick = new Set(Array.from(box.querySelectorAll('[data-mqcl]')).filter(c => c.checked).map(c => c.dataset.mqcl));
    const H = qtNum((box.querySelector('[data-mqch]') || {}).value) || 3; mq.cadH = H;
    const {ids, nNew, nUp} = mqCadRows(C.filter(x => pick.has(x.k)), {floor: on('floor'), slab: on('slab'), wall: on('wall'), cnt: on('cnt')}, H);
    if(!ids.length){ showDialog('warn', 'چیزی برای افزودن نیست', 'محلی انتخاب نشده یا اندازهٔ انتخاب‌شده در نقشه ثبت نشده است.'); return; }
    mq.cad = false; qtRender();
    try{ await mqSaveMany(MQ_B, ids); shrToast((nNew ? toFa(nNew) + ' ردیف تازه' : '') + (nNew && nUp ? ' · ' : '') + (nUp ? toFa(nUp) + ' ردیف به‌روز شد' : '') + ' — از نقشه'); }
    catch(err){ showDialog('err', 'ثبت کامل نشد', friendlyErr(err)); }
  }
  document.addEventListener('click', e => { const t = e.target; if(!t.closest || !t.closest('#qtArea')) return;
    const b = t.closest('[data-mqcad]'); if(b){ mq.cad = b.dataset.mqcad === '1' ? !mq.cad : false; qtRender(); return; }
    if(t.closest('[data-mqcgo]')) mqCadImport(); });
  function mqBaseHtml(){
    const ed = qtCanE(), L = mq.loc;
    const all = mqElsUnder(L);
    let wa = 0, wd = 0, sa = 0, no = 0, vv = 0; all.forEach(e => { const g = mqGeo(e); if(e.t === 'wall'){ wa += g.a; wd += g.d; no += (e.op || []).reduce((t, o) => t + (mqHas(o.q) ? qtNum(o.q) : 1), 0) * (mqHas(e.q) ? qtNum(e.q) : 1); } else if(e.t === 'slab' || e.t === 'floor') sa += g.a; vv += g.v; });
    let h = '<div class="mq-top">' + mqLocBar((L.f && ed ? '<button type="button" class="mx-btn" data-mqbcp="1">' + MQ_I.cp + '<span>کپی این ' + (L.z ? 'محل' : 'طبقه') + ' به طبقات دیگر</span></button>' : '')
      + (L.f && ed ? '<button type="button" class="mx-btn' + (mq.cad ? ' on' : '') + '" data-mqcad="1" title="مساحت، محیط، دیوارها و آیتم‌های شمرده‌شده در نقشه‌خوان">' + MQ_I.cp + '<span>از نقشه</span></button>' : '')
      + '<button type="button" class="mx-btn" data-mqbx="1">' + MQ_I.xl + '<span>اکسل</span></button><span class="mq-sv"></span>') + '</div>';
    if(mq.cad && L.f && ed) h += mqCadHtml();
    h += mqKpi([['دیوار ناخالص', qtFmt(wa) + ' m²', ''], ['کسورات بازشو', qtFmt(wd) + ' m²', toFa(no) + ' درب و پنجره', 'neg'], ['دیوار خالص', qtFmt(Math.max(0, wa - wd)) + ' m²', ''], ['سقف و کف', qtFmt(sa) + ' m²', ''], ['حجم', qtFmt(vv) + ' m³', '']]);
    if(mq.cp && mq.cp.k === 'b') h += mqCopyHtml();
    h += mqOpTypesHtml(ed);
    /* کل پروژه: خلاصهٔ طبقه‌ها؛ جدول ورود فقط با انتخاب طبقه (پروژهٔ بزرگ هزاران ردیف دارد) */
    if(!L.f){
      const F = spFloors(), by = new Map(); mq.b.forEach(e => { const k = e.f || ''; const o = by.get(k) || {n: 0, wa: 0, sa: 0}; const g = mqGeo(e); o.n++; if(e.t === 'wall') o.wa += g.na; if(e.t === 'slab' || e.t === 'floor') o.sa += g.a; by.set(k, o); });
      return h + '<div class="mq-card"><div class="mq-ch"><b>طبقه‌ها</b><small>طبقه را انتخاب کنید تا جدول ورود داده‌اش باز شود.</small></div><div class="mq-tbl mq-fsum"><div class="mq-tr mq-th"><span>طبقه</span><span>ردیف‌ها</span><span>دیوار خالص m²</span><span>سقف و کف m²</span></div>'
        + F.map(f => { const o = by.get(f.key) || {n: 0, wa: 0, sa: 0}; return '<button type="button" class="mq-tr" data-mqgof="' + esc(f.key) + '"><span class="mq-c-t"><b>' + esc(f.label) + '</b></span><span class="mq-c-n">' + (o.n ? toFa(o.n) : '<i>—</i>') + '</span><span class="mq-c-n b">' + (o.wa ? qtFmt(o.wa) : '<i>—</i>') + '</span><span class="mq-c-n">' + (o.sa ? qtFmt(o.sa) : '<i>—</i>') + '</span></button>'; }).join('') + '</div></div>';
    }
    const A = mqSortEls(all);
    h += '<div class="mq-tbl mq-bt"><div class="mq-tr mq-th"><span>کد</span><span>نوع</span><span>محل</span><span>شرح</span><span>تعداد</span><span>طول</span><span>عرض / ضخامت</span><span>ارتفاع</span><span>سطح</span><span>کسورات</span><span>خالص</span><span>حجم</span><span></span></div>';
    A.forEach(e => { h += mqElRow(e, ed); });
    if(ed) h += mqDraftRow();
    if(!A.length && !ed) h += '<div class="mq-empty sm"><b>در این محل ردیفی نیست</b></div>';
    h += '</div>';
    if(ed) h += '<div class="mq-hint">Enter به خانهٔ بعد می‌رود و در آخرین خانهٔ سطر تازه، ردیف ثبت می‌شود. می‌توانید چند ردیف را از اکسل (کد، نوع، شرح، تعداد، طول، عرض، ارتفاع) در سطر تازه بچسبانید. درب و پنجره را با «کسورات» هر دیوار ثبت کنید.</div>';
    return h;
  }
  function mqLocCell(e){ return esc([e.z ? mqZl(e.z) : '', e.s || ''].filter(Boolean).join(' · ') || '—'); }
  function mqElRow(e, ed){
    const g = mqGeo(e), ro = !ed, t = e.t || 'wall', k = 'data-mqel="' + esc(e.id) + '"', open = mq.xo.has(e.id), nop = (e.op || []).length;
    let h = '<div class="mq-tr mq-er' + (open ? ' open' : '') + '" ' + k + '>'
      + '<span class="mq-c-code">' + mqTx('data-mqef="c" dir="ltr"', toFa(e.c || ''), '', ro) + '</span>'
      + '<span><select data-mqef="t" data-nons="1"' + (ro ? ' disabled' : '') + '>' + Object.keys(MQ_T).map(x => mqOpt(x, MQ_T[x], t === x)).join('') + '</select></span>'
      + '<span class="mq-c-loc">' + mqLocCell(e) + '</span>'
      + '<span>' + mqTx('data-mqef="n"', e.n, 'شرح', ro) + '</span>'
      + '<span class="mq-c-n" data-l="تعداد">' + mqIn('data-mqef="q"', mqHas(e.q) ? e.q : 1, '۱', ro) + '</span>'
      + '<span class="mq-c-n" data-l="طول">' + mqIn('data-mqef="l"', e.l, 'طول', ro) + '</span>'
      + '<span class="mq-c-n" data-l="' + MQ_TW[t] + '">' + mqIn('data-mqef="w"', e.w, MQ_TW[t], ro) + '</span>'
      + '<span class="mq-c-n" data-l="' + MQ_TH[t] + '">' + mqIn('data-mqef="h"', e.h, MQ_TH[t], ro) + '</span>'
      + '<span class="mq-c-n" data-l="سطح" data-mqg="a">' + (g.a ? qtFmt(g.a) : '<i>—</i>') + '</span>'
      + '<span data-l="کسورات">' + (t === 'wall' ? '<button type="button" class="mq-opb' + (nop ? ' has' : '') + '" data-mqop="1">' + (nop ? toFa(nop) + ' کسر · −' + qtFmt(g.d) : (ed ? '+ کسورات' : '—')) + '</button>' : '<i>·</i>') + '</span>'
      + '<span class="mq-c-n b" data-l="خالص" data-mqg="na">' + (g.na ? qtFmt(g.na) : '<i>—</i>') + '</span>'
      + '<span class="mq-c-n" data-l="حجم" data-mqg="v">' + (g.v ? qtFmt(g.v) : '<i>—</i>') + '</span>'
      + '<span class="mq-c-a">' + (ed ? '<button type="button" data-mqedup="1" title="تکثیر">' + MQ_I.cp + '</button><button type="button" class="dng" data-mqerm="1" title="حذف">' + MQ_I.tr + '</button>' : '') + '</span></div>';
    if(open && t === 'wall') h += mqOpsHtml(e, ed);
    return h;
  }
  /* کسورات یک دیوار: هر سطر یک تیپ بازشو (یا ابعاد دستی) × تعداد */
  function mqOpsHtml(e, ed){
    const ro = !ed, T = Array.from(mq.o.entries());
    return '<div class="mq-ops" data-mqops="' + esc(e.id) + '"><div class="mq-oph"><b>کسورات دیوار ' + esc(toFa(e.c || '')) + '</b><small>هر کسر (درب، پنجره، داکت، بازشو…) برای یک عدد از این دیوار؛ در «تعداد مشابه» دیوار خودکار ضرب می‌شود.</small></div>'
      + (e.op || []).map((o, i) => { const d = mqOpDim(o); return '<div class="mq-opr" data-mqo="' + i + '">'
        + '<label class="mq-f"><span>تیپ</span><select data-mqof="k" data-nons="1"' + (ro ? ' disabled' : '') + '><option value="">ابعاد دستی</option>' + T.map(([c, x]) => mqOpt(c, toFa(c) + ' · ' + (x.n || (x.t === 'win' ? 'پنجره' : 'درب')) + ' ' + toFa(x.w) + '×' + toFa(x.h), o.k === c)).join('') + '</select></label>'
        + '<label class="mq-f"><span>شرح</span>' + mqTx('data-mqof="n"', o.n, 'مثلاً درب اتاق', ro) + '</label>'
        + '<label class="mq-f mq-n"><span>تعداد</span>' + mqIn('data-mqof="q"', mqHas(o.q) ? o.q : 1, '۱', ro) + '</label>'
        + '<label class="mq-f mq-n"><span>عرض (m)</span>' + mqIn('data-mqof="w"', o.w, o.k ? toFa(d.w) : 'عرض', ro) + '</label>'
        + '<label class="mq-f mq-n"><span>ارتفاع (m)</span>' + mqIn('data-mqof="h"', o.h, o.k ? toFa(d.h) : 'ارتفاع', ro) + '</label>'
        + '<span class="mq-opa" data-mqoa="1">−' + qtFmt(mqOpA(o)) + ' m²</span>'
        + (ed ? '<button type="button" class="mq-ib dng" data-mqorm="1" title="حذف">' + MQ_I.x + '</button>' : '') + '</div>'; }).join('')
      + (ed ? '<div class="mq-add"><button type="button" data-mqoadd="1">' + MQ_I.plus + 'سطر کسر</button>' + (T.length ? '' : '<small class="mq-na">برای درب و پنجره‌های تکراری، تیپ تعریف کنید تا با یک انتخاب بیایند (اختیاری).</small>') + '</div>' : '') + '</div>';
  }
  function mqDraftRow(){
    const d = mq.dr, t = d.t || 'wall', L = mq.loc, Z = L.f ? mqZones(L.f) : [], P = L.z ? mqParts(L.f, L.z) : [];
    return '<div class="mq-tr mq-er mq-new" data-mqnew="1">'
      + '<span class="mq-c-code">' + mqTx('data-mqnf="c" dir="ltr"', d.c, mqNextCode(t, L.f)) + '</span>'
      + '<span><select data-mqnf="t" data-nons="1">' + Object.keys(MQ_T).map(x => mqOpt(x, MQ_T[x], t === x)).join('') + '</select></span>'
      + '<span class="mq-c-loc">' + (L.s ? mqLocCell(L) : L.z ? (P.length ? '<select data-mqnf="s" data-nons="1"><option value="">' + esc(mqZl(L.z)) + '</option>' + P.map(p => mqOpt(p, p, d.s === p)).join('') + '</select>' : mqLocCell(L))
        : '<select data-mqnf="z" data-nons="1"><option value="">بی‌محل</option>' + Z.map(o => mqOpt(o.v, o.t, d.z === o.v)).join('') + '</select>') + '</span>'
      + '<span>' + mqTx('data-mqnf="n"', d.n, 'ردیف تازه…') + '</span>'
      + '<span class="mq-c-n" data-l="تعداد">' + mqIn('data-mqnf="q"', mqHas(d.q) ? d.q : 1, '۱') + '</span>'
      + '<span class="mq-c-n" data-l="طول">' + mqIn('data-mqnf="l"', d.l, 'طول') + '</span>'
      + '<span class="mq-c-n" data-l="' + MQ_TW[t] + '">' + mqIn('data-mqnf="w"', d.w, MQ_TW[t]) + '</span>'
      + '<span class="mq-c-n" data-l="' + MQ_TH[t] + '">' + mqIn('data-mqnf="h"', d.h, MQ_TH[t]) + '</span>'
      + '<span class="mq-new-go" style="grid-column:span 4"><button type="button" class="mx-btn pri sm" data-mqnadd="1">' + MQ_I.plus + '<span>افزودن</span></button></span><span></span></div>';
  }
  function mqOpTypesHtml(ed){
    const T = Array.from(mq.o.entries()).sort((a, b) => toEn(a[0]).localeCompare(toEn(b[0]), 'en', {numeric: true}));
    return '<details class="mq-card mq-ot"' + (mq.ot ? ' open' : '') + '><summary><b>تیپ‌های کسورات (درب، پنجره، بازشو) — اختیاری</b><small>' + (T.length ? T.map(([c]) => toFa(c)).join('، ') : 'هنوز تعریف نشده — مثلاً D1 درب ۰٫۹×۲٫۱') + '</small>' + MQ_I.dn + '</summary>'
      + '<div class="mq-tbl mq-otl"><div class="mq-tr mq-th"><span>کد</span><span>نوع</span><span>شرح</span><span>عرض (m)</span><span>ارتفاع (m)</span><span>سطح</span><span></span></div>'
      + T.map(([c, x]) => '<div class="mq-tr" data-mqot="' + esc(c) + '"><span class="mq-c-code" dir="ltr">' + esc(toFa(c)) + '</span>'
        + '<span><select data-mqotf="t" data-nons="1"' + (ed ? '' : ' disabled') + '>' + mqOpt('door', 'درب', x.t !== 'win') + mqOpt('win', 'پنجره', x.t === 'win') + '</select></span>'
        + '<span>' + mqTx('data-mqotf="n"', x.n, 'شرح', !ed) + '</span><span class="mq-c-n">' + mqIn('data-mqotf="w"', x.w, '', !ed) + '</span><span class="mq-c-n">' + mqIn('data-mqotf="h"', x.h, '', !ed) + '</span>'
        + '<span class="mq-c-n">' + qtFmt(qtNum(x.w) * qtNum(x.h)) + '</span><span class="mq-c-a">' + (ed ? '<button type="button" class="dng" data-mqotrm="1">' + MQ_I.tr + '</button>' : '') + '</span></div>').join('')
      + (ed ? '<div class="mq-tr mq-new" data-mqotnew="1"><span>' + mqTx('data-mqotn="c" dir="ltr"', '', 'D1') + '</span><span><select data-mqotn="t" data-nons="1">' + mqOpt('door', 'درب', true) + mqOpt('win', 'پنجره', false) + '</select></span>'
        + '<span>' + mqTx('data-mqotn="n"', '', 'مثلاً درب اتاق خواب') + '</span><span class="mq-c-n">' + mqIn('data-mqotn="w"', '', 'عرض') + '</span><span class="mq-c-n">' + mqIn('data-mqotn="h"', '', 'ارتفاع') + '</span>'
        + '<span style="grid-column:span 2"><button type="button" class="mx-btn sm" data-mqotadd="1">' + MQ_I.plus + '<span>افزودن تیپ</span></button></span></div>' : '')
      + '</div></details>';
  }

  /* ====== ۳) فهرست بها ====== */
  function mqListHtml(){
    const ed = qtCanE(), D = mqDiscs();
    if(mq.ds && !mq.d.has(mq.ds)) mq.ds = '';
    if(!mq.ds && D.length) mq.ds = D[0].id;
    let h = '<div class="mq-lst"><aside class="mq-dl"><div class="mq-dlh"><b>تخصص‌ها</b><span class="mq-sv"></span></div>'
      + mqDiscGroups().map(([g, L]) => '<div class="mq-dg">' + esc(g) + '</div>' + L.map(d => '<button type="button" class="' + (mq.ds === d.id && !mq.cat ? 'on' : '') + '" data-mqds="' + esc(d.id) + '"><b>' + esc(d.n || 'بی‌نام') + '</b><small>' + toFa((d.it || []).length) + ' ردیف</small></button>').join('')).join('')
      + (ed ? '<button type="button" class="mq-catb' + (mq.cat ? ' on' : '') + '" data-mqcatopen="1">' + MQ_I.plus + '<span>از الگوی تخصص‌ها</span></button>'
        + '<div class="mq-dnew"><input type="text" id="mqDn" placeholder="یا تخصص دلخواه…" autocomplete="off"><button type="button" class="mx-btn pri sm" data-mqdadd="1">' + MQ_I.plus + '</button></div>' : '')
      + '<datalist id="mqSkL">' + MQ_SKS.map(k => '<option value="' + esc(k) + '">').join('') + '</datalist></aside><div class="mq-dm">';
    if(mq.cat && ed) return h + mqCatHtml() + '</div></div>';
    if(!mq.ds) return h + mqEmpty('هنوز تخصصی تعریف نشده', ed ? '<button type="button" class="mx-btn pri" data-mqcatopen="1">انتخاب از الگوی تخصص‌های حرفه‌ای</button>' : '') + '</div></div>';
    const d = mq.d.get(mq.ds), its = d.it || [];
    const used = new Set(Array.from(mq.e.values()).filter(r => r.d === mq.ds).map(r => String(r.i)));
    h += '<div class="mq-dmh">' + mqTx('data-mqdn="1"', d.n, 'نام تخصص', !ed, 'mq-dname')
      + (ed ? '<label class="mq-f mq-imp"><span>آوردن از جدول بهای قرارداد</span><select data-mqimp="1" data-nons="1"><option value="">انتخاب قرارداد…</option>' + mqContracts().map(r => mqOpt(String(pick(r, AD.id)), mqCtLb(r), false)).join('') + '</select></label>'
        + '<button type="button" class="mq-ib dng" data-mqdrm="1" title="حذف تخصص">' + MQ_I.tr + '</button>' : '') + '</div>'
      + '<div class="mq-tbl mq-it"><div class="mq-tr mq-th"><span>کد</span><span>شرح ردیف</span><span>واحد</span><span>بهای واحد (ریال)</span><span>مصالح</span><span></span></div>'
      + its.map((it, i) => '<div class="mq-tr" data-mqit="' + i + '"><span>' + mqTx('data-mqitf="c" dir="ltr"', toFa(it.c || ''), 'کد', !ed || used.has(String(it.c))) + '</span>'
        + '<span>' + mqTx('data-mqitf="n"', it.n, 'شرح', !ed) + '</span>'
        + '<span><select data-mqitf="u" data-nons="1"' + (ed ? '' : ' disabled') + '>' + (QT_U.indexOf(qtU(it.u)) === -1 && it.u ? mqOpt(it.u, it.u, true) : '') + QT_U.map(u => mqOpt(u, u, qtU(it.u || 'm²') === u)).join('') + '</select></span>'
        + '<span class="mq-c-n">' + mqIn('data-mqitf="p"', it.p ? Math.round(qtNum(it.p)).toLocaleString('en-US') : '', 'بها', !ed) + '</span>'
        + '<span><button type="button" class="mq-opb' + ((it.mt || []).length ? ' has' : '') + '" data-mqmt="1">' + ((it.mt || []).length ? toFa(it.mt.length) + ' قلم' : 'ضریب مصرف') + '</button></span>'
        + '<span class="mq-c-a">' + (ed && !used.has(String(it.c)) ? '<button type="button" class="dng" data-mqitrm="1">' + MQ_I.tr + '</button>' : '') + '</span></div>'
        + (mq.mte === i ? mqMtHtml(it, ed) : '')).join('')
      + (ed ? '<div class="mq-tr mq-new" data-mqitnew="1"><span>' + mqTx('data-mqin="c" dir="ltr"', '', mqNextItCode(its)) + '</span><span>' + mqTx('data-mqin="n"', '', 'شرح ردیف تازه (یا چند ردیف از اکسل بچسبانید)') + '</span>'
        + '<span><select data-mqin="u" data-nons="1">' + QT_U.map(u => mqOpt(u, u, u === (its.length ? qtU(its[its.length - 1].u) : 'm²'))).join('') + '</select></span><span class="mq-c-n">' + mqIn('data-mqin="p"', '', 'بها') + '</span>'
        + '<span style="grid-column:span 2"><button type="button" class="mx-btn pri sm" data-mqitadd="1">' + MQ_I.plus + '<span>افزودن</span></button></span></div>' : '')
      + '</div>' + (used.size ? '<div class="mq-hint">کد ردیف‌هایی که متره دارند قفل است تا متره‌ها از ردیفشان جدا نشوند.</div>' : '') + '</div></div>';
    return h;
  }
  const mqNextItCode = its => { let mx = 0; its.forEach(x => { const n = parseInt(toEn(String(x.c || '')).replace(/\D/g, ''), 10); if(n > mx) mx = n; }); return String(mx + 1).padStart(2, '0'); };
  function mqMtHtml(it, ed){
    const L = (it.mt && it.mt.length) ? it.mt : (mqDefMt(it.n, (mq.d.get(mq.ds) || {}).n) || []), def = !(it.mt && it.mt.length) && L.length;
    return '<div class="mq-mte"><div class="mq-oph"><b>ضریب مصرف «' + esc(it.n || '') + '»</b><small>مصرف هر قلم در یک ' + esc(qtU(it.u)) + ' کار، با درصد پرت.' + (def ? ' (پیش‌فرض پیشنهادی؛ با ثبت، مال این ردیف می‌شود)' : '') + '</small></div>'
      + L.map(m => '<div class="mq-mtr"><label class="mq-f"><span>مصالح</span>' + mqTx('data-mqmf="n"', m.n, 'نام مصالح', !ed) + '</label><label class="mq-f"><span>واحد</span>' + mqTx('data-mqmf="u" list="cbhUList"', m.u, 'واحد', !ed) + '</label>'
        + '<label class="mq-f mq-n"><span>مصرف در هر واحد</span>' + mqIn('data-mqmf="r"', m.r, '', !ed) + '</label><label class="mq-f mq-n"><span>پرت ٪</span>' + mqIn('data-mqmf="wp"', m.wp, '', !ed) + '</label>'
        + (ed ? '<button type="button" class="mq-ib dng" data-mqmrm="1">' + MQ_I.x + '</button>' : '') + '</div>').join('')
      + (ed ? '<div class="mq-add"><button type="button" data-mqmadd="1">' + MQ_I.plus + 'قلم مصالح</button><span></span><button type="button" class="mx-btn sm" data-mqmsave="1">ثبت ضریب‌ها</button><button type="button" class="mx-btn sm" data-mqmx="1">بستن</button></div>' : '') + '</div>';
  }
  const mqDefMt = (n, dn) => { const hit = MQ_DEF.find(([re]) => re.test(n || '')) || MQ_DEF.find(([re]) => re.test(dn || '')); return hit ? hit[1].map(m => Object.assign({}, m)) : null; };

  /* ====== ۴) صورت وضعیت (تجمعی) ====== */
  const mqWNo = w => qtNum(w.no) || 0;
  function mqPrev(w, rid){ let t = 0; mq.w.forEach((x, id) => { if(id === mq.ws || x.d !== w.d || String(x.ct || '') !== String(w.ct || '')) return; if(mqWNo(x) < mqWNo(w) || (mqWNo(x) === mqWNo(w) && String(x.dt || '') < String(w.dt || ''))) t += qtNum((x.q || {})[rid]); }); return t; }
  function mqStmList(){
    const ed = qtCanE(), L = Array.from(mq.w.entries()).map(([id, w]) => Object.assign({id}, w)).sort((a, b) => String(a.d).localeCompare(String(b.d)) || mqWNo(b) - mqWNo(a));
    const C = mqContracts();
    let h = '<div class="mq-tb mq-tb2"><div class="mq-ttl"><b>صورت وضعیت‌های متره</b><small>برای هر تخصص (و قرارداد): مقدار این دوره از روی متره‌ها؛ قبلی و تا کنون خودکار.</small></div>'
      + (ed ? '<button type="button" class="mx-btn pri" data-mqwnew="1">' + MQ_I.plus + '<span>صورت وضعیت تازه</span></button>' : '') + '</div>';
    if(!L.length) return h + mqEmpty('هنوز صورت وضعیتی نیست', ed ? 'تخصص را انتخاب کنید؛ ردیف‌های متره‌شدهٔ آن تخصص با مقدار برآورد می‌آیند و فقط مقدار این دوره را می‌نویسید.' : '');
    return h + '<div class="mq-tbl mq-wl"><div class="mq-tr mq-th"><span>شماره</span><span>تخصص</span><span>قرارداد</span><span>تاریخ</span><span>عنوان</span><span>این دوره (ریال)</span><span>تا کنون (ریال)</span></div>'
      + L.map(w => { const t = mqWTot(w), r = C.find(x => String(pick(x, AD.id)) === String(w.ct)); return '<button type="button" class="mq-tr" data-mqwop="' + esc(w.id) + '"><span class="mq-c-code">' + esc(toFa(w.no || '—')) + '</span><span><b>' + esc((mq.d.get(w.d) || {}).n || '—') + '</b></span>'
        + '<span class="mq-ell">' + esc(r ? mqCtLb(r) : (w.pt || '—')) + '</span><span>' + esc(w.dt ? toFa(w.dt) : '—') + '</span><span class="mq-ell">' + esc(w.ti || '') + '</span><span class="mq-c-n b">' + (t.a ? qtMoney(t.a) : '<i>—</i>') + '</span><span class="mq-c-n">' + (t.c ? qtMoney(t.c) : '<i>—</i>') + '</span></button>'; }).join('') + '</div>';
  }
  function mqWTot(w){ let a = 0, c = 0; mqRecs(w.d, {}).forEach(r => { const p = mqPrice(w.d, r.i, w.ct), q = qtNum((w.q || {})[r.id]); a += q * p; c += (mqPrev(Object.assign({}, w), r.id) + q) * p; }); return {a, c}; }
  function mqStmHtml(){
    const w = mq.w.get(mq.ws); if(!w){ mq.ws = ''; return mqStmList(); }
    const ed = qtCanE(), ro = !ed, C = mqContracts(), d = mq.d.get(w.d), L = mq.loc;
    let h = '<div class="mq-shd"><button type="button" class="mq-back" data-mqwback="1">' + MQ_I.back + '<span>همهٔ صورت وضعیت‌ها</span></button><span class="mq-sv"></span>'
      + '<button type="button" class="mx-btn" data-mqwx="1">' + MQ_I.xl + '<span>اکسل</span></button>' + (ed ? '<button type="button" class="mx-btn pri" data-mqwsend="1">' + MQ_I.send + '<span>ارسال به صف بررسی امور قراردادی</span></button>' : '') + '</div>'
      + '<div class="mq-card"><div class="mq-fg">' + mqDiscSel('data-mqw="d"' + (ro ? ' disabled' : ''), w.d)
      + '<label class="mq-f"><span>پیمانکار</span>' + mqTx('data-mqw="pt" list="contractorList"', w.pt, 'انتخاب پیمانکار', ro) + '</label>'
      + (function(){ const pk = w.pt ? nameKey(w.pt) : ''; const CC = pk ? C.filter(r => { let pp = ''; try{ pp = ctrRawParty(r) || ''; }catch(e){ pp = pick(r, AD.cParty) || ''; } return String(pp).split(/[،,]/).some(x => nameKey(x) === pk) || nameKey(pp).indexOf(pk) !== -1; }) : C;
          return '<label class="mq-f mq-w2"><span>قرارداد <small>' + (pk ? toFa(CC.length) + ' قرارداد این پیمانکار' : 'بهای هم‌کد جدول بهای قرارداد مقدم است') + '</small></span><select data-mqw="ct" data-nons="1"' + (ro ? ' disabled' : '') + '><option value="">بدون قرارداد</option>'
            + CC.map(r => mqOpt(String(pick(r, AD.id)), mqCtLb(r), String(w.ct || '') === String(pick(r, AD.id)))).join('') + '</select></label>'; })()
      + '<label class="mq-f"><span>شمارهٔ صورت وضعیت</span>' + mqIn('data-mqw="no"', w.no, '۱', ro) + '</label>'
      + '<label class="mq-f"><span>تاریخ</span>' + mqTx('data-mqw="dt" inputmode="numeric"', w.dt ? toFa(w.dt) : '', '۱۴۰۵/۰۸/۰۱', ro) + '</label>'
      + '<label class="mq-f mq-w2"><span>عنوان / توضیح</span>' + mqTx('data-mqw="ti"', w.ti, 'مثلاً بنایی طبقات ۱ تا ۵', ro) + '</label></div></div>';
    if(!d) return h + mqEmpty('تخصص صورت وضعیت را انتخاب کنید', '');
    h += '<div class="mq-top">' + mqLocBar('<span class="mq-hint sm">فیلتر محل فقط برای دیدن است؛ جمع‌ها از همهٔ محل‌هاست.</span>') + '</div>';
    const R = mqRecs(w.d, L), its = d.it || [];
    if(!R.length) return h + mqEmpty('برای ' + esc(d.n || '') + ' در این محل متره‌ای نیست', 'اول در «متره و برآورد» ردیف‌ها را متره کنید.');
    
    h += '<div class="mq-tbl mq-wt"><div class="mq-tr mq-th"><span>ردیف / محل</span><span>برآورد</span><span>قبلی</span><span>این دوره</span><span></span><span>تا کنون</span><span>٪</span><span>بها</span><span>مبلغ این دوره</span></div>';
    its.forEach(it => {
      const RR = R.filter(r => String(r.i) === String(it.c)); if(!RR.length) return;
      const p = mqPrice(w.d, it.c, w.ct), u = qtU(it.u);
      h += '<div class="mq-gh"><b>' + esc(mqItLb(it)) + '</b><span>' + esc(u) + '</span><small>' + (p ? qtMoney(p) + ' ریال' : 'بی‌بها') + '</small></div>';
      RR.forEach(r => { const est = mqRecQ(r), pv = mqPrev(w, r.id), cur = qtNum((w.q || {})[r.id]), td = pv + cur, pc = est ? Math.round(td / est * 100) : 0;
        h += '<div class="mq-tr' + (td > est + 1e-6 ? ' over' : '') + '" data-mqwr="' + esc(r.id) + '"><span class="mq-c-t"><b>' + esc(mqLocLb(r)) + '</b></span><span class="mq-c-n" data-l="برآورد">' + qtFmt(est) + '</span><span class="mq-c-n" data-l="قبلی">' + (pv ? qtFmt(pv) : '<i>—</i>') + '</span>'
          + '<span class="mq-c-n" data-l="این دوره">' + mqIn('data-mqwq="1"', (w.q || {})[r.id], '۰', ro) + '</span><span>' + (ed && est - pv - cur > 1e-6 ? '<button type="button" class="mq-fill" data-mqwfill="1" title="باقی‌مانده">تکمیل</button>' : '') + '</span>'
          + '<span class="mq-c-n b" data-l="تا کنون" data-mqwtd="1">' + qtFmt(td) + '</span><span class="mq-c-n" data-l="٪" data-mqwpc="1">' + toFa(pc) + '٪</span><span class="mq-c-n" data-l="بها">' + (p ? qtMoney(p) : '<i>—</i>') + '</span><span class="mq-c-n b" data-l="مبلغ" data-mqwa="1">' + (cur && p ? qtMoney(cur * p) : '<i>—</i>') + '</span></div>'; });
    });
    h += '</div>';
    const T = mqWTot(w);
    return h + '<div class="mq-tot"><span>این دوره</span><b id="mqWa">' + (T.a ? qtMoney(T.a) : '—') + '</b><span>تا کنون</span><b id="mqWc">' + (T.c ? qtMoney(T.c) : '—') + '</b><small>ریال</small>'
      + (ed ? '<button type="button" class="mx-btn dng" data-mqwdel="1">' + MQ_I.tr + '<span>حذف</span></button>' : '') + '</div>';
  }

  /* ====== ۵) مصالح ====== */
  function mqMatRows(){
    const out = [];
    if(mq.ms === 'est'){ mqRecs(mq.dsc, mq.loc).forEach(r => { const it = mqItem(r.d, r.i); if(it) out.push({d: r.d, it, q: mqRecQ(r)}); }); }
    else { const w = mq.w.get(mq.ms); if(w) mqRecs(w.d, mq.loc).forEach(r => { const it = mqItem(r.d, r.i), q = qtNum((w.q || {})[r.id]); if(it && q) out.push({d: r.d, it, q}); }); }
    return out;
  }
  function mqMatHtml(){
    const W = Array.from(mq.w.entries());
    let h = '<div class="mq-top"><label class="mq-f mq-w2"><span>محاسبه از روی</span><select data-mqms="1" data-nons="1">' + mqOpt('est', 'برآورد (همهٔ متره‌ها)', mq.ms === 'est')
      + W.map(([id, w]) => mqOpt(id, 'صورت وضعیت ' + toFa(w.no || '—') + ' · ' + ((mq.d.get(w.d) || {}).n || '') + ' (این دوره)', mq.ms === id)).join('') + '</select></label>'
      + (mq.ms === 'est' ? mqDiscSel('data-mqdsc="1"', mq.dsc, 'تخصص <small>(خالی = همه)</small>') : '') + mqLocBar('<button type="button" class="mx-btn" data-mqmatx="1">' + MQ_I.xl + '<span>اکسل</span></button>') + '</div>';
    const R = mqMatRows();
    if(!R.length) return h + mqEmpty('مقداری برای محاسبه نیست', 'متره یا صورت وضعیت این انتخاب خالی است.');
    const T = new Map(), by = new Map();
    R.forEach(x => { const k = x.d + '¦' + x.it.c; const o = by.get(k) || {d: x.d, it: x.it, q: 0}; o.q += x.q; by.set(k, o); });
    let noMt = 0;
    by.forEach(o => { const L = (o.it.mt && o.it.mt.length) ? o.it.mt : mqDefMt(o.it.n, (mq.d.get(o.d) || {}).n); if(!L){ noMt++; return; }
      L.forEach(m => { const k = m.n + '¦' + qtU(m.u); const t = T.get(k) || {n: m.n, u: qtU(m.u), q: 0, f: new Set()}; t.q += o.q * qtNum(m.r) * (1 + qtNum(m.wp) / 100); t.f.add(o.it.n); T.set(k, t); }); });
    const TL = Array.from(T.values()).sort((a, b) => a.n.localeCompare(b.n, 'fa'));
    /* موجودی انبار و کسری هر قلم (اگر انبار بارگذاری شده باشد) */
    let whOk = false; try{ whOk = !!(wh && wh.t); if(!whOk && window.whVisible && window.whVisible() && !wh.busy) whLoad().then(() => qtRender()).catch(() => {}); }catch(e){}
    const stk = n => { try{ const it = wh.items.find(x => normName(x.n) === normName(n)); return it ? whStock(it.c) : null; }catch(e){ return null; } };
    mq.matTL = TL;
    h += '<div class="mq-card"><div class="mq-ch"><b>مصالح لازم</b><small>' + toFa(TL.length) + ' قلم، با پرت · ' + esc(mqLocLb(mq.loc)) + (noMt ? ' · ' + toFa(noMt) + ' ردیف ضریب مصرف ندارد (در «تخصص‌ها و ردیف‌ها» تعریف کنید)' : '') + '</small>'
      + (qtCanE() && TL.length ? '<button type="button" class="mx-btn pri sm" data-mqorder="1">' + MQ_I.send + '<span>ثبت درخواست خرید</span></button>' : '') + '</div>'
      + '<div class="mq-tbl mq-mtt' + (whOk ? ' wh' : '') + '"><div class="mq-tr mq-th"><span>مصالح</span><span>مقدار لازم</span><span>واحد</span>' + (whOk ? '<span>موجودی انبار</span><span>کسری</span>' : '') + '<span>از ردیف‌های</span></div>'
      + TL.map(o => { const st = whOk ? stk(o.n) : null, sh = st == null ? null : Math.max(0, o.q - st);
          return '<div class="mq-tr"><span class="mq-c-t"><b>' + esc(o.n) + '</b></span><span class="mq-c-n b">' + qtFmt(o.q) + '</span><span>' + esc(o.u) + '</span>'
            + (whOk ? '<span class="mq-c-n">' + (st == null ? '<i>در انبار تعریف نشده</i>' : qtFmt(st)) + '</span><span class="mq-c-n b' + (sh ? ' neg' : '') + '">' + (sh == null ? '<i>—</i>' : sh ? qtFmt(sh) : '✓') + '</span>' : '')
            + '<span class="mq-ell">' + esc(Array.from(o.f).join('، ')) + '</span></div>'; }).join('') + '</div></div>'
      + '<div class="mq-card"><div class="mq-ch"><b>مقدار کار هر ردیف</b><small>ضریب مصرف هر ردیف در «فهرست بها» اصلاح می‌شود.</small></div><div class="mq-tbl mq-mtt"><div class="mq-tr mq-th"><span>ردیف فهرست بها</span><span>مقدار</span><span>واحد</span><span>ضریب مصرف</span></div>'
      + Array.from(by.values()).map(o => '<div class="mq-tr"><span class="mq-c-t"><b>' + esc(mqItLb(o.it)) + '</b><small>' + esc((mq.d.get(o.d) || {}).n || '') + '</small></span><span class="mq-c-n b">' + qtFmt(o.q) + '</span><span>' + esc(qtU(o.it.u)) + '</span><span>' + ((o.it.mt || []).length ? toFa(o.it.mt.length) + ' قلم ثبت‌شده' : mqDefMt(o.it.n, (mq.d.get(o.d) || {}).n) ? 'پیش‌فرض' : '<em class="mq-warn">تعریف نشده</em>') + '</span></div>').join('') + '</div></div>';
    return h;
  }

  const MQ_DIRS = ['شمالی', 'جنوبی', 'شرقی', 'غربی', 'شمال‌شرقی', 'شمال‌غربی', 'جنوب‌شرقی', 'جنوب‌غربی', 'داخلی', 'خارجی', 'نما', 'حیاط', 'بام', 'راهرو', 'لابی'];
  function mqSteelMini(){
    const G = new Map(); QT_STEEL.forEach((v, k) => { const g = v.g || 'سایر'; if(!G.has(g)) G.set(g, []); G.get(g).push([k, v]); });
    return '<div class="mq-stg">' + Array.from(G.entries()).map(([g, L]) => '<div class="mq-card mq-stc"><div class="mq-ch"><b>' + esc(g) + '</b></div>'
      + L.map(([k, v]) => '<div class="mq-str"><span dir="ltr">' + esc(toFa(k)) + '</span><b>' + qtFmt(v.w) + '</b><small>' + (v.pl ? 'kg/m²' : 'kg/m') + '</small></div>').join('') + '</div>').join('') + '</div>';
  }
  /* ====== ۶) جدول اشتال ====== */
  function mqSteelHtml(){
    const q = toEn(mq.sq || '').toLowerCase().trim(), G = new Map();
    QT_STEEL.forEach((v, k) => { if(q && toEn(k).toLowerCase().indexOf(q) === -1) return; const g = v.g || 'سایر'; if(!G.has(g)) G.set(g, []); G.get(g).push([k, v]); });
    return '<div class="mq-top"><label class="mq-f mq-w2"><span>جست‌وجوی پروفیل</span><input type="search" data-mqsq="1" value="' + esc(mq.sq || '') + '" placeholder="IPE، قوطی، نبشی، ورق…" autocomplete="off"></label>'
      + '<div class="mq-hint">ردیف‌های فهرست بها با واحد kg یا ton (مثل آهنگری) در متره سطر پروفیل می‌گیرند: تعداد × طول × وزن واحد از همین جدول (ورق × عرض).</div></div>'
      + '<div class="mq-stg">' + Array.from(G.entries()).map(([g, L]) => '<div class="mq-card mq-stc"><div class="mq-ch"><b>' + esc(g) + '</b><small>' + toFa(L.length) + '</small></div>'
        + L.map(([k, v]) => '<div class="mq-str"><span dir="ltr">' + esc(toFa(k)) + '</span><b>' + qtFmt(v.w) + '</b><small>' + (v.pl ? 'kg/m²' : 'kg/m') + '</small></div>').join('') + '</div>').join('') + '</div>';
  }

  /* ====== نقاشی ====== */
  const MQ_TABS = [['est', 'متره و برآورد'], ['base', 'داده پایه'], ['list', 'تخصص‌ها و ردیف‌ها'], ['stm', 'صورت وضعیت'], ['mat', 'مصالح و سفارش']];
  function qtRender(){
    const tabs = document.getElementById('qtTabs'), body = document.getElementById('qtBody'); if(!body) return;
    if(!mq.ld){ body.innerHTML = mqEmpty('در حال خواندن…', ''); mqEnsure().then(() => qtRender()); return; }
    if(tabs) tabs.innerHTML = MQ_TABS.map(([k, t]) => '<button type="button" class="kcap sm' + (mq.tab === k ? ' on' : '') + '" data-mqtab="' + k + '">' + t + '</button>').join('');
    if(mq.busy){ clearTimeout(mq.reT); mq.reT = setTimeout(qtRender, 0); return; }
    const ae = document.activeElement, keep = ae && body.contains(ae) ? {sel: mqSelOf(ae), s: ae.selectionStart, e: ae.selectionEnd} : null;
    mq.busy = true;
    try{ body.innerHTML = '<div class="mq">' + (mq.tab === 'base' ? mqBaseHtml() : mq.tab === 'list' ? mqListHtml() : mq.tab === 'stm' ? (mq.ws ? mqStmHtml() : mqStmList()) : mq.tab === 'mat' ? mqMatHtml() : mq.tab === 'steel' ? mqSteelHtml() : mqEstHtml())
      + '<datalist id="mqStL">' + (mq.tab === 'est' ? Array.from(QT_STEEL.keys()).map(k => '<option value="' + esc(k) + '">').join('') : '') + '</datalist>'
      + '<datalist id="mqDirL">' + MQ_DIRS.map(k => '<option value="' + esc(k) + '">').join('') + '</datalist></div>'; } finally { mq.busy = false; }
    if(keep && keep.sel){ const el = body.querySelector(keep.sel); if(el){ el.focus({preventScroll: true}); try{ if(keep.s != null && el.setSelectionRange) el.setSelectionRange(keep.s, keep.e); }catch(e){} } }
  }
  window.qtRender = qtRender;
  function mqSelOf(el){
    const host = el.closest('[data-mqel], [data-mqrec] [data-mql], [data-mqit], [data-mqot], [data-mqwr], [data-mqo]');
    const attr = Array.from(el.attributes).map(a => a.name).find(n => /^data-mq/.test(n) && n !== 'data-nons');
    if(!attr) return el.id ? '#' + el.id : null;
    const sel = '[' + attr + '="' + el.getAttribute(attr) + '"]';
    if(!host) return sel;
    const hk = Array.from(host.attributes).map(a => a.name).find(n => /^data-mq/.test(n));
    const rec = el.closest('[data-mqrec]'), ops = el.closest('[data-mqops]');
    return (rec ? '[data-mqrec="' + rec.dataset.mqrec + '"] ' : '') + (ops ? '[data-mqops="' + ops.dataset.mqops + '"] ' : '') + '[' + hk + '="' + host.getAttribute(hk) + '"] ' + sel;
  }
  const mqRecOf = el => { const s = el.closest && el.closest('[data-mqrec]'); return s ? {id: s.dataset.mqrec, r: mq.e.get(s.dataset.mqrec)} : null; };
  const mqLineOf = el => { const o = mqRecOf(el), w = el.closest('[data-mql]'); if(!o || !o.r || !w) return null; const i = +w.dataset.mql; return o.r.ln && o.r.ln[i] ? Object.assign(o, {i, x: o.r.ln[i]}) : null; };
  /* بازنویسی اعداد بی بازسازی (تایپ قطع نمی‌شود) */
  function mqPatchRec(id){
    const r = mq.e.get(id), box = document.querySelector('#qtArea [data-mqrec="' + id + '"]'); if(!r || !box) return;
    const u = mqRecU(r), q = mqRecQ(r), p = mqPrice(r.d, r.i, '');
    box.querySelectorAll('[data-mql]').forEach(w => { const x = r.ln[+w.dataset.mql]; if(!x) return; const v = mqLineQ(x, u), c = w.querySelector('.mq-q'); if(c) c.innerHTML = v ? qtFmt(v) : '<i>—</i>'; w.classList.toggle('bad', mqLineBad(x, u)); });
    const a = box.querySelector('[data-mqrq]'); if(a) a.textContent = qtFmt(q); const b = box.querySelector('[data-mqra]'); if(b) b.textContent = p && q ? qtMoney(q * p) : '—';
  }
  function mqPatchEl(id){
    const e = mq.b.get(id), row = document.querySelector('#qtArea [data-mqel="' + id + '"]'); if(!e || !row) return;
    const g = mqGeo(e); row.querySelectorAll('[data-mqg]').forEach(c => { const v = g[c.dataset.mqg]; c.innerHTML = v ? qtFmt(v) : '<i>—</i>'; });
    const ob = row.querySelector('[data-mqop]'); if(ob && (e.op || []).length) ob.textContent = toFa(e.op.length) + ' بازشو · −' + qtFmt(g.d);
    const ops = document.querySelector('#qtArea [data-mqops="' + id + '"]'); if(ops) ops.querySelectorAll('[data-mqo]').forEach(w => { const o = e.op[+w.dataset.mqo]; const c = w.querySelector('[data-mqoa]'); if(o && c) c.textContent = '−' + qtFmt(mqOpA(o)) + ' m²'; });
  }
  function mqPatchW(){
    const w = mq.w.get(mq.ws); if(!w) return;
    document.querySelectorAll('#qtArea [data-mqwr]').forEach(row => { const r = mq.e.get(row.dataset.mqwr); if(!r) return; const est = mqRecQ(r), pv = mqPrev(w, row.dataset.mqwr), cur = qtNum((w.q || {})[row.dataset.mqwr]), p = mqPrice(w.d, r.i, w.ct);
      const set = (k, v) => { const c = row.querySelector('[' + k + ']'); if(c) c.innerHTML = v; };
      set('data-mqwtd', qtFmt(pv + cur)); set('data-mqwpc', toFa(est ? Math.round((pv + cur) / est * 100) : 0) + '٪'); set('data-mqwa', cur && p ? qtMoney(cur * p) : '<i>—</i>'); row.classList.toggle('over', pv + cur > est + 1e-6); });
    const T = mqWTot(w), a = document.getElementById('mqWa'), c = document.getElementById('mqWc'); if(a) a.textContent = T.a ? qtMoney(T.a) : '—'; if(c) c.textContent = T.c ? qtMoney(T.c) : '—';
  }
  const mqNumV = v => { v = String(v || '').trim(); return v === '' ? '' : qtNum(v); };
  async function mqAddEl(d, focus){
    const L = mq.loc, t = d.t || 'wall';
    if(!(qtNum(d.l) > 0)){ showDialog('warn', 'طول را بنویسید', 'هر ردیف داده پایه دست‌کم طول دارد.'); return false; }
    const id = mqNid('b'), o = {t, c: toEn(String(d.c || '')).trim() || mqNextCode(t, L.f), f: L.f, q: qtNum(d.q) || 1};
    const z = L.z || d.z || '', s = L.s || d.s || ''; if(z) o.z = z; if(s) o.s = s; if(d.n) o.n = d.n; ['l', 'w', 'h'].forEach(k => { if(mqHas(d[k])) o[k] = qtNum(d[k]); });
    mq.b.set(id, o); mq.dr = {t, z: d.z, s: d.s, q: 1, w: d.w, h: d.h};
    qtRender(); mqSoon(MQ_B, id);
    if(focus){ const f = document.querySelector('#qtArea [data-mqnew] [data-mqnf="' + focus + '"]'); if(f) f.focus({preventScroll: false}); }
    return true;
  }

  /* ====== رویدادها ====== */
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('#qtArea')) return;
    const tb = t.closest('[data-mqtab]'); if(tb){ mq.tab = tb.dataset.mqtab; mq.pk = null; mq.cp = null; try{ localStorage.setItem('siteLogM.mqTab2', mq.tab); }catch(er){} qtRender(); try{ document.getElementById('qtArea').scrollIntoView({block: 'start'}); }catch(er){} return; }
    const gf = t.closest('[data-mqgof]'); if(gf){ mq.loc = {f: gf.dataset.mqgof, z: '', s: ''}; qtRender(); return; }
    const pd = t.closest('[data-mqpickd]'); if(pd){ mq.dsc = pd.dataset.mqpickd; qtRender(); return; }
    const ed = qtCanE();
    /* متره */
    const la = t.closest('[data-mqladd]'); if(la && ed){ const o = mqRecOf(la); if(!o || !o.r) return; const k = la.dataset.mqladd; o.r.ln = o.r.ln || [];
      if(k === 'b'){ mq.pk = mq.pk && mq.pk.r === o.id ? null : {r: o.id, t: '', m: 'na', x: 1, sel: new Set()}; qtRender(); return; }
      o.r.ln.push(k === 's' ? {k: 's', q: 1} : k === 'sd' ? {k: 's', q: 1, sg: 1} : k === 'd' ? {k: 'm', q: 1, sg: 1} : {k: 'm', q: 1}); mqSoon(MQ_E, o.id); qtRender();
      const f = document.querySelector('#qtArea [data-mqrec="' + o.id + '"] [data-mql="' + (o.r.ln.length - 1) + '"] ' + (k === 's' ? '[data-mqlf="p"]' : '[data-mqlf="n"]')); if(f) f.focus({preventScroll: true}); return; }
    const ls = t.closest('[data-mqlsg]'); if(ls){ const o = mqLineOf(ls); if(!o) return; if(o.x.sg) delete o.x.sg; else o.x.sg = 1; mqSoon(MQ_E, o.id); qtRender(); return; }
    const lr = t.closest('[data-mqlrm]'); if(lr){ const o = mqLineOf(lr); if(!o) return; o.r.ln.splice(o.i, 1); mqSoon(MQ_E, o.id); qtRender(); return; }
    const rr = t.closest('[data-mqrecrm]'); if(rr){ const o = mqRecOf(rr); if(!o || !o.r) return; const it = mqItem(o.r.d, o.r.i);
      const inW = Array.from(mq.w.values()).some(w => qtNum((w.q || {})[o.id]));
      if(!(await askConfirm('حذف متره', '«' + (it ? it.n : '') + '» در ' + mqLocLb(o.r) + (inW ? ' — در صورت وضعیت هم مقدار دارد و از آن‌ها هم حذف می‌شود.' : '') + ' حذف شود؟', 'حذف'))) return;
      mq.e.delete(o.id); qtRender(); try{ await mqSave(MQ_E, o.id, null); }catch(err){ showDialog('err', 'حذف نشد', friendlyErr(err)); } return; }
    const rc = t.closest('[data-mqreccp]'); if(rc){ const o = mqRecOf(rc); mq.cp = mq.cp && mq.cp.id === o.id ? null : {k: 'e', id: o.id, sel: new Set()}; qtRender(); return; }
    if(t.closest('[data-mqpkx]')){ mq.pk = null; qtRender(); return; }
    if(t.closest('[data-mqnewitx]')){ mq.newIt = false; qtRender(); return; }
    if(t.closest('[data-mqnewit]')){ const n = String((document.getElementById('mqNiN') || {}).value || '').trim(), u = (document.getElementById('mqNiU') || {}).value || 'm²';
      if(!n){ document.getElementById('mqNiN').focus(); return; } const d = mq.d.get(mq.dsc); if(!d) return; d.it = d.it || [];
      const c = mqNextItCode(d.it); d.it.push({c, n, u, p: 0}); mqSoon(MQ_D, mq.dsc); mq.newIt = false;
      const L = mq.loc, id = mqNid('e'), o = {d: mq.dsc, i: c, f: L.f, ln: [mqIsW(u) ? {k: 's', q: 1} : {k: 'm', q: 1}]}; if(L.z) o.z = L.z; if(L.s) o.s = L.s; mq.e.set(id, o); mqSoon(MQ_E, id); qtRender();
      const sct = document.querySelector('#qtArea [data-mqrec="' + id + '"]'); if(sct){ sct.scrollIntoView({block: 'center', behavior: 'smooth'}); const f = sct.querySelector('[data-mql] input'); if(f) setTimeout(() => f.focus({preventScroll: true}), 300); } return; }
    if(t.matches('[data-mqpall]') && mq.pk){ const r = mq.e.get(mq.pk.r); mqElsUnder({f: r.f, z: r.z, s: r.s}).filter(x => !mq.pk.t || x.t === mq.pk.t).forEach(x => { if(t.checked) mq.pk.sel.add(x.id); else mq.pk.sel.delete(x.id); }); qtRender(); return; }
    if(t.matches('[data-mqpi]') && mq.pk){ if(t.checked) mq.pk.sel.add(t.dataset.mqpi); else mq.pk.sel.delete(t.dataset.mqpi); const n = document.querySelector('#qtArea [data-mqpkn]'); if(n) n.textContent = toFa(mq.pk.sel.size) + ' انتخاب شده'; const b = document.querySelector('#qtArea [data-mqpkadd]'); if(b) b.disabled = !mq.pk.sel.size; return; }
    if(t.closest('[data-mqpkadd]') && mq.pk){ const r = mq.e.get(mq.pk.r); if(!r) return; r.ln = (r.ln || []).filter(x => x.k !== 'm' || x.n || mqHas(x.l));
      mqSortEls(mqElsUnder({f: r.f, z: r.z, s: r.s})).filter(x => mq.pk.sel.has(x.id)).forEach(x => r.ln.push({k: 'b', id: x.id, m: mq.pk.m, x: qtNum(mq.pk.x) || 1}));
      const id = mq.pk.r; try{ shrToast(toFa(mq.pk.sel.size) + ' سطر اضافه شد'); }catch(er){} mq.pk = null; mqSoon(MQ_E, id); qtRender(); return; }
    if(t.closest('[data-mqcpx]')){ mq.cp = null; qtRender(); return; }
    if(t.matches('[data-mqcpf]') && mq.cp){ if(t.checked) mq.cp.sel.add(t.dataset.mqcpf); else mq.cp.sel.delete(t.dataset.mqcpf); qtRender(); return; }
    const cg = t.closest('[data-mqcpgo]'); if(cg && mq.cp && ed){ cg.disabled = true; await mqDoCopy(); return; }
    /* داده پایه */
    if(t.closest('[data-mqbcp]')){ mq.cp = mq.cp && mq.cp.k === 'b' ? null : {k: 'b', sel: new Set()}; qtRender(); return; }
    if(t.closest('[data-mqbx]')){ mqXls('base'); return; }
    const op = t.closest('[data-mqop]'); if(op){ const id = op.closest('[data-mqel]').dataset.mqel; if(mq.xo.has(id)) mq.xo.delete(id); else { mq.xo.add(id); const e0 = mq.b.get(id); if(ed && e0 && !(e0.op || []).length){ e0.op = [{q: 1}]; mqSoon(MQ_B, id); } } qtRender(); return; }
    const oa = t.closest('[data-mqoadd]'); if(oa){ const id = oa.closest('[data-mqops]').dataset.mqops, e0 = mq.b.get(id); e0.op = (e0.op || []).concat([{q: 1}]); mqSoon(MQ_B, id); qtRender(); return; }
    const orm = t.closest('[data-mqorm]'); if(orm){ const id = orm.closest('[data-mqops]').dataset.mqops, e0 = mq.b.get(id); e0.op.splice(+orm.closest('[data-mqo]').dataset.mqo, 1); if(!e0.op.length) delete e0.op; mqSoon(MQ_B, id); qtRender(); return; }
    const du = t.closest('[data-mqedup]'); if(du){ const e0 = mq.b.get(du.closest('[data-mqel]').dataset.mqel); if(!e0) return; const id = mqNid('b'), o = JSON.parse(JSON.stringify(e0)); o.c = mqNextCode(o.t, o.f); mq.b.set(id, o); mqSoon(MQ_B, id); qtRender(); return; }
    const erm = t.closest('[data-mqerm]'); if(erm){ const id = erm.closest('[data-mqel]').dataset.mqel, e0 = mq.b.get(id); if(!e0) return;
      const used = Array.from(mq.e.values()).some(r => (r.ln || []).some(x => x.k === 'b' && x.id === id));
      if(used && !(await askConfirm('حذف ' + (MQ_T[e0.t] || '') + ' ' + toFa(e0.c || ''), 'این ردیف در متره‌ها استفاده شده و مقدارش آنجا صفر می‌شود. حذف شود؟', 'حذف'))) return;
      mq.b.delete(id); qtRender(); try{ await mqSave(MQ_B, id, null); }catch(err){ showDialog('err', 'حذف نشد', friendlyErr(err)); } return; }
    if(t.closest('[data-mqnadd]')){ const d = mqReadDraft(); await mqAddEl(d, 'l'); return; }
    if(t.closest('[data-mqotadd]')){ const row = t.closest('[data-mqotnew]'), v = k => String((row.querySelector('[data-mqotn="' + k + '"]') || {}).value || '').trim();
      const c = toEn(v('c')).toUpperCase(); if(!c){ row.querySelector('[data-mqotn="c"]').focus(); return; } if(!(qtNum(v('w')) > 0 && qtNum(v('h')) > 0)){ showDialog('warn', 'ابعاد تیپ', 'عرض و ارتفاع (متر) را بنویسید.'); return; }
      mq.o.set(c, {t: v('t') || 'door', n: v('n'), w: qtNum(v('w')), h: qtNum(v('h'))}); mq.ot = true; mqSoon(MQ_O, c); qtRender(); return; }
    const otr = t.closest('[data-mqotrm]'); if(otr){ const c = otr.closest('[data-mqot]').dataset.mqot; let n = 0; mq.b.forEach(x => (x.op || []).forEach(o => { if(o.k === c) n++; }));
      if(n && !(await askConfirm('حذف تیپ ' + toFa(c), toFa(n) + ' بازشو از این تیپ استفاده کرده‌اند و ابعادشان صفر می‌شود. حذف شود؟', 'حذف'))) return; mq.o.delete(c); mqSoon(MQ_O, c); qtRender(); return; }
    /* فهرست بها */
    if(t.closest('[data-mqcatopen]')){ mq.tab = 'list'; mq.cat = true; qtRender(); return; }
    if(t.closest('[data-mqcatx]')){ mq.cat = false; qtRender(); return; }
    const ca = t.closest('[data-mqcatall]'); if(ca){ const g = ca.dataset.mqcatall; document.querySelectorAll('#qtArea [data-mqcat]:not(:disabled)').forEach(c => { if(c.dataset.mqcat.indexOf(g + '¦') === 0) c.checked = true; }); mqCatCount(); return; }
    if(t.matches('[data-mqcat]')){ mqCatCount(); return; }
    if(t.closest('[data-mqcatgo]')){ const K = Array.from(document.querySelectorAll('#qtArea [data-mqcat]:checked:not(:disabled)')).map(c => c.dataset.mqcat); if(!K.length){ showDialog('warn', 'تخصصی انتخاب نشده', 'تخصص‌های لازم را تیک بزنید.'); return; } mqCatAdd(K); return; }
    const dsb = t.closest('[data-mqds]'); if(dsb){ mq.ds = dsb.dataset.mqds; mq.mte = -1; mq.cat = false; qtRender(); return; }
    const dq = t.closest('[data-mqdadd], [data-mqdq]'); if(dq && ed){ const i = document.getElementById('mqDn'), n = (dq.dataset.mqdq || (i && i.value) || '').trim(); if(!n){ if(i) i.focus(); return; }
      if(mqDiscs().some(d => d.n === n)){ showDialog('warn', 'تکراری', 'این تخصص هست.'); return; } const id = mqNid('d'); mq.d.set(id, {n, it: []}); mq.ds = id; mqSoon(MQ_D, id); qtRender();
      const f = document.querySelector('#qtArea [data-mqin="n"]'); if(f) f.focus(); return; }
    if(t.closest('[data-mqdrm]')){ const d = mq.d.get(mq.ds); const n = Array.from(mq.e.values()).filter(r => r.d === mq.ds).length;
      if(!(await askConfirm('حذف تخصص «' + (d.n || '') + '»', (n ? toFa(n) + ' متره به این تخصص وصل است و همه حذف می‌شوند. ' : '') + 'حذف شود؟', 'حذف'))) return;
      const id = mq.ds, R = Array.from(mq.e.entries()).filter(([, r]) => r.d === id).map(([k]) => k); mq.d.delete(id); R.forEach(k => mq.e.delete(k)); mq.ds = ''; qtRender();
      try{ await mqSave(MQ_D, id, null); for(const k of R) await mqSave(MQ_E, k, null); }catch(err){ showDialog('err', 'حذف نشد', friendlyErr(err)); } return; }
    if(t.closest('[data-mqitadd]')){ mqAddItems([mqReadItNew()]); return; }
    const itr = t.closest('[data-mqitrm]'); if(itr){ const d = mq.d.get(mq.ds); d.it.splice(+itr.closest('[data-mqit]').dataset.mqit, 1); mqSoon(MQ_D, mq.ds); qtRender(); return; }
    const mtb = t.closest('[data-mqmt]'); if(mtb){ const i = +mtb.closest('[data-mqit]').dataset.mqit; mq.mte = mq.mte === i ? -1 : i; qtRender(); return; }
    if(t.closest('[data-mqmx]')){ mq.mte = -1; qtRender(); return; }
    if(t.closest('[data-mqmadd]')){ t.closest('.mq-mte').querySelector('.mq-add').insertAdjacentHTML('beforebegin', '<div class="mq-mtr"><label class="mq-f"><span>مصالح</span><input type="text" data-mqmf="n" autocomplete="off"></label><label class="mq-f"><span>واحد</span><input type="text" data-mqmf="u" list="cbhUList" autocomplete="off"></label><label class="mq-f mq-n"><span>مصرف در هر واحد</span><input type="text" inputmode="decimal" class="mq-ni" data-mqmf="r"></label><label class="mq-f mq-n"><span>پرت ٪</span><input type="text" inputmode="decimal" class="mq-ni" data-mqmf="wp" value="۵"></label><button type="button" class="mq-ib dng" data-mqmrm="1">' + MQ_I.x + '</button></div>'); return; }
    const mrm = t.closest('[data-mqmrm]'); if(mrm){ mrm.closest('.mq-mtr').remove(); return; }
    if(t.closest('[data-mqmsave]')){ const d = mq.d.get(mq.ds), it = d && d.it[mq.mte]; if(!it) return;
      it.mt = Array.from(t.closest('.mq-mte').querySelectorAll('.mq-mtr')).map(rw => { const v = k => String((rw.querySelector('[data-mqmf="' + k + '"]') || {}).value || '').trim(); return {n: v('n'), u: v('u'), r: qtNum(v('r')), wp: qtNum(v('wp'))}; }).filter(m => m.n && m.r);
      if(!it.mt.length) delete it.mt; mqSoon(MQ_D, mq.ds); mq.mte = -1; try{ shrToast('ضریب مصرف ثبت شد'); }catch(er){} qtRender(); return; }
    /* صورت وضعیت */
    if(t.closest('[data-mqwnew]')){ const id = mqNid('w'), D = mqDiscs(); const w = {d: mq.dsc || (D[0] || {}).id || '', dt: todayShamsi(), q: {}};
      const same = Array.from(mq.w.values()).filter(x => x.d === w.d); w.no = same.length ? Math.max(...same.map(mqWNo)) + 1 : 1; mq.w.set(id, w); mq.ws = id; mqSoon(MQ_W, id); qtRender(); return; }
    const wo = t.closest('[data-mqwop]'); if(wo){ mq.ws = wo.dataset.mqwop; qtRender(); return; }
    if(t.closest('[data-mqwback]')){ mq.ws = ''; qtRender(); return; }
    const wf = t.closest('[data-mqwfill]'); if(wf){ const w = mq.w.get(mq.ws), rid = wf.closest('[data-mqwr]').dataset.mqwr, r = mq.e.get(rid); w.q = w.q || {}; w.q[rid] = Math.max(0, Math.round((mqRecQ(r) - mqPrev(w, rid)) * 1000) / 1000); mqSoon(MQ_W, mq.ws); qtRender(); return; }
    if(t.closest('[data-mqwdel]')){ if(!(await askConfirm('حذف صورت وضعیت', 'این صورت وضعیت حذف شود؟', 'حذف'))) return; const id = mq.ws; mq.w.delete(id); mq.ws = ''; qtRender(); try{ await mqSave(MQ_W, id, null); }catch(err){ showDialog('err', 'حذف نشد', friendlyErr(err)); } return; }
    if(t.closest('[data-mqwx]')){ mqXls('stm'); return; }
    const snd = t.closest('[data-mqwsend]'); if(snd){ await mqSend(snd); return; }
    if(t.closest('[data-mqmatx]')){ mqXls('mat'); return; }
    /* سفارش: اقلام مصالح لازم (کسری، اگر انبار هست) به فرم درخواست خرید تدارکات */
    if(t.closest('[data-mqorder]')){ const TL = mq.matTL || []; if(!TL.length) return;
      const stk = n => { try{ const it = wh.t && wh.items.find(x => normName(x.n) === normName(n)); return it ? whStock(it.c) : 0; }catch(e){ return 0; } };
      const items = TL.map(o => ({d: o.n, q: String(Math.ceil(Math.max(0, o.q - stk(o.n)) * 100) / 100), u: o.u, cc: '', n: 'متره و برآورد · ' + mqLocLb(mq.loc)})).filter(x => +x.q > 0);
      if(!items.length){ showDialog('ok', 'کسری نیست', 'همهٔ مصالح لازم در انبار موجود است.'); return; }
      try{ prcState.draft = {date: todayShamsi(), unit: 'اجرا', requester: activeUserName(), note: 'بر اساس متره و برآورد — ' + mqLocLb(mq.loc), sig: {}, items}; prcState.tab = 'new'; window.wsSet('prc'); try{ prcRender(); }catch(er){} try{ window.scrollTo({top: 0}); }catch(er){} }
      catch(err){ showDialog('err', 'باز نشد', 'بخش تدارکات در دسترس نیست.'); } return; }
  });
  document.addEventListener('toggle', e => { if(e.target && e.target.matches && e.target.matches('#qtArea details.mq-ot')) mq.ot = e.target.open; }, true);
  function mqCatCount(){ const n = document.querySelectorAll('#qtArea [data-mqcat]:checked:not(:disabled)').length, el = document.querySelector('#qtArea [data-mqcatn]'); if(el) el.textContent = n ? toFa(n) + ' تخصص انتخاب شده' : ''; }
  function mqReadDraft(){ const row = document.querySelector('#qtArea [data-mqnew]'); const d = Object.assign({}, mq.dr); if(row) row.querySelectorAll('[data-mqnf]').forEach(i => { const k = i.dataset.mqnf, v = String(i.value || '').trim(); d[k] = ['q', 'l', 'w', 'h'].indexOf(k) !== -1 ? mqNumV(v) : v; }); mq.dr = d; return d; }
  function mqReadItNew(){ const row = document.querySelector('#qtArea [data-mqitnew]'), o = {}; if(row) row.querySelectorAll('[data-mqin]').forEach(i => { o[i.dataset.mqin] = String(i.value || '').trim(); }); return o; }
  function mqAddItems(A){
    const d = mq.d.get(mq.ds); if(!d) return; d.it = d.it || [];
    let n = 0; A.forEach(o => { if(!o.n) return; const c = toEn(String(o.c || '')).trim() || mqNextItCode(d.it); if(d.it.some(x => String(x.c) === c)){ return; } d.it.push({c, n: o.n, u: qtU(o.u) || 'm²', p: qtNum(o.p) || 0}); n++; });
    if(!n){ const f = document.querySelector('#qtArea [data-mqin="n"]'); if(f) f.focus(); return; }
    mqSoon(MQ_D, mq.ds); qtRender(); const f = document.querySelector('#qtArea [data-mqin="n"]'); if(f) f.focus(); if(A.length > 1){ try{ shrToast(toFa(n) + ' ردیف اضافه شد'); }catch(er){} }
  }
  async function mqDoCopy(){
    const C = mq.cp, F = Array.from(C.sel); let n = 0;
    if(C.k === 'b'){
      const src = mqElsUnder(mq.loc), ids = [];
      F.forEach(fk => src.forEach(e => { const o = JSON.parse(JSON.stringify(e)); delete o.id; o.f = fk; o.c = mqCodeTo(e.c, fk); const id = mqNid('b'); mq.b.set(id, o); ids.push(id); n++; }));
      mq.cp = null; qtRender(); try{ await mqSaveMany(MQ_B, ids); shrToast(toFa(n) + ' ردیف در ' + toFa(F.length) + ' طبقه ساخته شد'); }catch(err){ showDialog('err', 'کپی کامل نشد', friendlyErr(err)); }
    }else{
      const r = mq.e.get(C.id); if(!r) return; const ids = [];
      F.forEach(fk => { const o = JSON.parse(JSON.stringify(r)); o.f = fk;
        o.ln = (o.ln || []).map(x => { if(x.k !== 'b') return x; const e = mq.b.get(x.id); const to = e && Array.from(mq.b.entries()).find(([, y]) => y.f === fk && toEn(String(y.c || '')) === toEn(String(mqCodeTo(e.c, fk))));
          return to ? Object.assign({}, x, {id: to[0]}) : e ? {k: 'm', n: (MQ_T[e.t] || '') + ' ' + mqCodeTo(e.c, fk), q: e.q || 1, l: e.l, h: e.t === 'wall' ? e.h : undefined, w: e.t === 'wall' ? undefined : e.w} : x; });
        const id = mqNid('e'); mq.e.set(id, o); ids.push(id); n++; });
      mq.cp = null; qtRender(); try{ await mqSaveMany(MQ_E, ids); shrToast('متره در ' + toFa(n) + ' طبقه ساخته شد'); }catch(err){ showDialog('err', 'کپی کامل نشد', friendlyErr(err)); }
    }
  }
  document.addEventListener('input', e => {
    const t = e.target; if(!t.closest || !t.closest('#qtArea')) return;
    const v = String(t.value || '').trim();
    if(t.matches('[data-mqsq]')){ mq.sq = t.value; clearTimeout(mq.qT); mq.qT = setTimeout(qtRender, 180); return; }
    if(t.matches('[data-mqpk="x"]') && mq.pk){ mq.pk.x = qtNum(v) || 1; return; }
    if(t.matches('[data-mqlf]')){ const o = mqLineOf(t); if(!o) return; const f = t.dataset.mqlf;
      if(f === 'n') o.x.n = v; else if(f === 'dr'){ if(v) o.x.dr = v; else delete o.x.dr; } else if(f === 'p') o.x.p = toEn(v).replace(/[xX*]/g, '×'); else if(f !== 'm'){ const n = mqNumV(v); if(n === '') delete o.x[f]; else o.x[f] = n; }
      mqSoon(MQ_E, o.id); mqPatchRec(o.id); return; }
    if(t.matches('[data-mqef]')){ const id = t.closest('[data-mqel]').dataset.mqel, e0 = mq.b.get(id), f = t.dataset.mqef; if(!e0 || f === 't') return;
      if(f === 'c') e0.c = toEn(v); else if(f === 'n'){ if(v) e0.n = v; else delete e0.n; } else { const n = mqNumV(v); if(n === '') delete e0[f]; else e0[f] = n; }
      mqSoon(MQ_B, id); mqPatchEl(id); return; }
    if(t.matches('[data-mqof]')){ const id = t.closest('[data-mqops]').dataset.mqops, e0 = mq.b.get(id), o = e0.op[+t.closest('[data-mqo]').dataset.mqo], f = t.dataset.mqof; if(!o || f === 'k') return;
      if(f === 'n') o.n = v; else { const n = mqNumV(v); if(n === '') delete o[f]; else o[f] = n; } mqSoon(MQ_B, id); mqPatchEl(id); return; }
    if(t.matches('[data-mqotf]')){ const c = t.closest('[data-mqot]').dataset.mqot, x = mq.o.get(c), f = t.dataset.mqotf; if(!x || f === 't') return; x[f] = f === 'n' ? v : qtNum(v); mqSoon(MQ_O, c); return; }
    if(t.matches('[data-mqdn]')){ const d = mq.d.get(mq.ds); if(d){ d.n = v; mqSoon(MQ_D, mq.ds); const b = document.querySelector('#qtArea [data-mqds="' + mq.ds + '"] b'); if(b) b.textContent = v || 'بی‌نام'; } return; }
    if(t.matches('[data-mqitf]')){ const d = mq.d.get(mq.ds), it = d && d.it[+t.closest('[data-mqit]').dataset.mqit], f = t.dataset.mqitf; if(!it || f === 'u') return;
      if(f === 'p') it.p = qtNum(v); else if(f === 'c') it.c = toEn(v); else it.n = v; mqSoon(MQ_D, mq.ds); return; }
    if(t.matches('[data-mqwq]')){ const w = mq.w.get(mq.ws); if(!w) return; const rid = t.closest('[data-mqwr]').dataset.mqwr; w.q = w.q || {}; const n = mqNumV(v); if(n === '' || !n) delete w.q[rid]; else w.q[rid] = n; mqSoon(MQ_W, mq.ws); mqPatchW(); return; }
    if(t.matches('[data-mqw]')){ const w = mq.w.get(mq.ws), k = t.dataset.mqw; if(!w || k === 'd' || k === 'ct') return; w[k] = k === 'ti' || k === 'pt' ? v : toEn(v); mqSoon(MQ_W, mq.ws); return; }
  });
  document.addEventListener('change', async e => {
    const t = e.target; if(!t.closest || !t.closest('#qtArea')) return;
    const v = t.value;
    if(t.matches('[data-mqloc]')){ const k = t.dataset.mqloc; mq.loc[k] = v; if(k === 'f'){ mq.loc.z = ''; mq.loc.s = ''; } if(k === 'z') mq.loc.s = ''; mq.pk = null; mq.cp = null; mq.dr = {t: mq.dr.t, q: 1, w: mq.dr.w, h: mq.dr.h}; qtRender(); return; }
    if(t.matches('[data-mqdsc]')){ mq.dsc = v; qtRender(); return; }
    if(t.matches('[data-mqnewrec]') && v === '__new'){ mq.newIt = true; qtRender(); const i = document.getElementById('mqNiN'); if(i) i.focus(); return; }
    if(t.matches('[data-mqaddop]') && v){ const o = mqRecOf(t), T = mq.o.get(v); if(!o || !o.r || !T) return; (o.r.ln = o.r.ln || []).push({k: 'm', sg: 1, n: (T.n || (T.t === 'win' ? 'پنجره' : 'درب')) + ' ' + v, q: 1, l: T.w, h: T.h}); mqSoon(MQ_E, o.id); qtRender(); return; }
    if(t.matches('[data-mqnewrec]')){ if(!v) return; const L = mq.loc; const ex = Array.from(mq.e.entries()).find(([, r]) => r.d === mq.dsc && String(r.i) === String(v) && r.f === L.f && (r.z || '') === (L.z || '') && (r.s || '') === (L.s || ''));
      let id; if(ex) id = ex[0]; else { id = mqNid('e'); const it = mqItem(mq.dsc, v); const o = {d: mq.dsc, i: v, f: L.f, ln: [mqIsW(it && it.u) ? {k: 's', q: 1} : {k: 'm', q: 1}]}; if(L.z) o.z = L.z; if(L.s) o.s = L.s; mq.e.set(id, o); mqSoon(MQ_E, id); }
      qtRender(); const s = document.querySelector('#qtArea [data-mqrec="' + id + '"]'); if(s){ s.scrollIntoView({block: 'center', behavior: 'smooth'}); const f = s.querySelector('[data-mql] input:not([readonly])'); if(f) setTimeout(() => f.focus({preventScroll: true}), 300); } return; }
    if(t.matches('[data-mqlf="m"]')){ const o = mqLineOf(t); if(!o) return; o.x.m = v; mqSoon(MQ_E, o.id); qtRender(); return; }
    if(t.matches('[data-mqlf="p"]')){ qtRender(); return; }
    if(t.matches('[data-mqpk]') && mq.pk && t.dataset.mqpk !== 'x'){ mq.pk[t.dataset.mqpk] = v; qtRender(); return; }
    if(t.matches('[data-mqef="t"]')){ const id = t.closest('[data-mqel]').dataset.mqel, e0 = mq.b.get(id); e0.t = v; if(v !== 'wall') delete e0.op; mqSoon(MQ_B, id); qtRender(); return; }
    if(t.matches('[data-mqnf="t"], [data-mqnf="z"], [data-mqnf="s"]')){ mqReadDraft(); qtRender(); return; }
    if(t.matches('[data-mqof="k"]')){ const id = t.closest('[data-mqops]').dataset.mqops, e0 = mq.b.get(id), o = e0.op[+t.closest('[data-mqo]').dataset.mqo]; if(v){ o.k = v; delete o.w; delete o.h; const T = mq.o.get(v); if(T && !o.n) o.n = T.n || ''; } else delete o.k; mqSoon(MQ_B, id); qtRender(); return; }
    if(t.matches('[data-mqotf="t"]')){ const c = t.closest('[data-mqot]').dataset.mqot; mq.o.get(c).t = v; mqSoon(MQ_O, c); return; }
    if(t.matches('[data-mqitf="u"]')){ const d = mq.d.get(mq.ds), it = d.it[+t.closest('[data-mqit]').dataset.mqit]; it.u = v; mqSoon(MQ_D, mq.ds); return; }
    if(t.matches('[data-mqimp]') && v){ let L = []; try{ L = cbhOf(v) || []; }catch(er){} if(!L.length){ showDialog('warn', 'جدول بها خالی است', 'این قرارداد هنوز جدول بها ندارد.'); t.value = ''; return; }
      mqAddItems(L.map(x => ({c: x.c, n: x.n, u: x.u, p: x.p}))); return; }
    if(t.matches('[data-mqw="d"], [data-mqw="ct"]')){ const w = mq.w.get(mq.ws); w[t.dataset.mqw] = v; if(t.dataset.mqw === 'd') w.q = {}; mqSoon(MQ_W, mq.ws); qtRender(); return; }
    if(t.matches('[data-mqw="no"], [data-mqw="dt"], [data-mqw="pt"]')){ qtRender(); return; }
    if(t.matches('[data-mqms]')){ mq.ms = v; qtRender(); return; }
  });
  /* صفحه‌کلید: Enter خانهٔ بعد؛ آخرین خانهٔ سطر تازه ثبت می‌کند */
  document.addEventListener('keydown', async e => {
    if(e.key !== 'Enter' || !e.target.closest || !e.target.closest('#qtArea') || e.isComposing) return;
    const t = e.target, row = t.closest('.mq-tr, .mq-opr, .mq-mtr'); if(!row || t.tagName === 'BUTTON') return;
    e.preventDefault();
    const L = Array.from(row.querySelectorAll('input:not([readonly]), select:not([disabled])')), i = L.indexOf(t);
    if(row.matches('[data-mqnew]') && (t.dataset.mqnf === 'h' || i === L.length - 1)){ await mqAddEl(mqReadDraft(), 'l'); return; }
    if(row.matches('[data-mqitnew]') && i === L.length - 1){ mqAddItems([mqReadItNew()]); return; }
    if(i < L.length - 1){ L[i + 1].focus(); try{ L[i + 1].select(); }catch(er){} return; }
    if(row.matches('[data-mql]')){ const s = row.closest('[data-mqrec]'), b = s && s.querySelector('[data-mqladd="' + (row.classList.contains('k-s') ? 's' : 'm') + '"]'); if(b) b.click(); return; }
    const nx = row.nextElementSibling && row.nextElementSibling.querySelector('input:not([readonly])'); if(nx) nx.focus();
  });
  /* چسباندن چند سطر متره از اکسل: شرح، جهت، تعداد، طول، عرض، ارتفاع (یا برای آهن: شرح، پروفیل، تعداد، طول) */
  document.addEventListener('paste', e => {
    const t = e.target; if(!t.closest || !t.closest('#qtArea [data-mqrec] [data-mql]')) return;
    const tx = (e.clipboardData && e.clipboardData.getData('text')) || ''; if(tx.indexOf('\t') === -1 && tx.trim().indexOf('\n') === -1) return;
    const o = mqRecOf(t); if(!o || !o.r) return; e.preventDefault();
    const u = mqRecU(o.r), W = mqIsW(u), num = v => /^[\d٠-٩۰-۹.,٬\/\s-]+$/.test(v || '');
    const rows = tx.split(/\r?\n/).map(l => l.split('\t').map(c => c.trim())).filter(c => c.some(Boolean));
    let n = 0; rows.forEach(c => { let ln;
      if(W){ const [d, pf, q, l] = c; ln = {k: 's', n: d || '', p: toEn(pf || '').replace(/[xX*]/g, '×'), q: qtNum(q) || 1, l: qtNum(l) || ''}; }
      else { let d = c[0], dr = '', rest = c.slice(1); if(rest.length && !num(rest[0])){ dr = rest[0]; rest = rest.slice(1); } const [q, l, w, h] = rest;
        ln = {k: 'm', n: d || '', q: qtNum(q) || 1}; if(dr) ln.dr = dr; if(mqHas(l)) ln.l = qtNum(l); if(mqHas(w)) ln.w = qtNum(w); if(mqHas(h)) ln.h = qtNum(h); }
      Object.keys(ln).forEach(k => { if(ln[k] === '') delete ln[k]; }); o.r.ln.push(ln); n++; });
    o.r.ln = o.r.ln.filter(x => x.k !== 'm' || x.n || mqHas(x.l) || mqHas(x.w) || mqHas(x.h) || x.sg);
    mqSoon(MQ_E, o.id); qtRender(); try{ shrToast(toFa(n) + ' سطر از اکسل اضافه شد'); }catch(er){}
  });
  /* چسباندن از اکسل: داده پایه (کد، نوع، شرح، تعداد، طول، عرض، ارتفاع) و فهرست بها (کد، شرح، واحد، بها) */
  document.addEventListener('paste', async e => {
    const t = e.target; if(!t.closest || !t.closest('#qtArea [data-mqnew], #qtArea [data-mqitnew]')) return;
    const tx = (e.clipboardData && e.clipboardData.getData('text')) || ''; if(tx.indexOf('\t') === -1 && tx.trim().indexOf('\n') === -1) return;
    e.preventDefault();
    const rows = tx.split(/\r?\n/).map(l => l.split('\t').map(c => c.trim())).filter(c => c.some(Boolean));
    const num = v => /^[\d٠-٩۰-۹.,٬\/\s-]+$/.test(v || '');
    if(t.closest('[data-mqitnew]')){ mqAddItems(rows.map(c => c.length >= 4 ? {c: c[0], n: c[1], u: c[2], p: c[3]} : c.length === 3 ? (num(c[2]) ? {n: c[0], u: c[1], p: c[2]} : {c: c[0], n: c[1], u: c[2]}) : {n: c[0], p: num(c[1]) ? c[1] : ''})); return; }
    const TY = Object.assign({}, ...Object.keys(MQ_T).map(k => ({[MQ_T[k]]: k, [k]: k})), {'دیوار': 'wall', 'سقف': 'slab', 'کف': 'floor'});
    const L = mq.loc, ids = [];
    rows.forEach(c => { let [cd, ty, n, q, l, w, h] = c; if(num(ty)){ [cd, n, q, l, w, h] = c; ty = ''; } const tt = TY[String(ty || '').trim()] || mq.dr.t || 'wall';
      if(!(qtNum(l) > 0)) return; const o = {t: tt, c: toEn(cd || '') || mqNextCode(tt, L.f), f: L.f, q: qtNum(q) || 1, l: qtNum(l)}; if(L.z) o.z = L.z; if(L.s) o.s = L.s; if(n) o.n = n; if(qtNum(w)) o.w = qtNum(w); if(qtNum(h)) o.h = qtNum(h);
      const id = mqNid('b'); mq.b.set(id, o); ids.push(id); });
    if(!ids.length){ showDialog('warn', 'چیزی خوانده نشد', 'ستون‌ها: کد، نوع، شرح، تعداد، طول، عرض، ارتفاع.'); return; }
    qtRender(); try{ await mqSaveMany(MQ_B, ids); shrToast(toFa(ids.length) + ' ردیف از اکسل اضافه شد'); }catch(err){ showDialog('err', 'ثبت کامل نشد', friendlyErr(err)); }
  });

  /* ====== اکسل و ارسال ====== */
  function mqXls(kind){
    if(typeof XLSX === 'undefined'){ showDialog('warn', 'کمی صبر کنید', 'ابزار اکسل هنوز بارگذاری نشده؛ چند ثانیه بعد دوباره بزنید.'); return; }
    const wb = XLSX.utils.book_new(), stamp = toFa(todayShamsi()).replace(/\//g, '-'); let A, nm, fn;
    if(kind === 'base'){ nm = 'داده پایه'; fn = 'داده پایه متره - ' + mqLocLb(mq.loc);
      A = [['کد', 'نوع', 'طبقه', 'واحد/محل', 'محل جزء', 'شرح', 'تعداد', 'طول', 'عرض/ضخامت', 'ارتفاع', 'سطح', 'کسورات', 'خالص', 'حجم', 'بازشوها']];
      mqSortEls(mqElsUnder(mq.loc)).forEach(e => { const g = mqGeo(e); A.push([e.c || '', MQ_T[e.t] || '', mqFl(e.f), e.z || '', e.s || '', e.n || '', qtNum(e.q) || 1, qtNum(e.l) || '', qtNum(e.w) || '', qtNum(e.h) || '', +g.a.toFixed(2), +g.d.toFixed(2), +g.na.toFixed(2), +g.v.toFixed(3),
        (e.op || []).map(o => { const d = mqOpDim(o); return (o.k || o.n || 'بازشو') + ' ' + d.w + '×' + d.h + ' ×' + (o.q || 1); }).join('، ')]); }); }
    else if(kind === 'stm'){ const w = mq.w.get(mq.ws); if(!w) return; const d = mq.d.get(w.d) || {}; nm = 'صورت وضعیت'; fn = 'صورت وضعیت ' + (w.no || '') + ' ' + (d.n || '');
      A = [['کد', 'شرح ردیف', 'محل', 'واحد', 'برآورد', 'قبلی', 'این دوره', 'تا کنون', 'درصد', 'بهای واحد', 'مبلغ این دوره', 'مبلغ تا کنون']];
      (d.it || []).forEach(it => mqRecs(w.d, {}).filter(r => String(r.i) === String(it.c)).forEach(r => { const est = mqRecQ(r), pv = mqPrev(w, r.id), cur = qtNum((w.q || {})[r.id]), p = mqPrice(w.d, it.c, w.ct);
        A.push([it.c, it.n, mqLocLb(r), qtU(it.u), +est.toFixed(3), +pv.toFixed(3), +cur.toFixed(3), +(pv + cur).toFixed(3), est ? Math.round((pv + cur) / est * 100) : 0, p || '', Math.round(cur * p), Math.round((pv + cur) * p)]); }));
      const T = mqWTot(w); A.push(['', 'جمع', '', '', '', '', '', '', '', '', Math.round(T.a), Math.round(T.c)]); }
    else if(kind === 'mat'){ nm = 'مصالح'; fn = 'مصالح متره'; const T = new Map();
      mqMatRows().forEach(x => { const L = (x.it.mt && x.it.mt.length) ? x.it.mt : mqDefMt(x.it.n, (mq.d.get(x.d) || {}).n) || []; L.forEach(m => { const k = m.n + '¦' + qtU(m.u); const o = T.get(k) || {n: m.n, u: qtU(m.u), q: 0}; o.q += x.q * qtNum(m.r) * (1 + qtNum(m.wp) / 100); T.set(k, o); }); });
      A = [['مصالح', 'مقدار', 'واحد']].concat(Array.from(T.values()).map(o => [o.n, +o.q.toFixed(2), o.u])); }
    const ws = XLSX.utils.aoa_to_sheet(A); ws['!views'] = [{RTL: true}]; XLSX.utils.book_append_sheet(wb, ws, nm); wb.Workbook = {Views: [{RTL: true}]};
    XLSX.writeFile(wb, fn.replace(/[\\\/:*?"<>|]/g, '-') + ' - ' + stamp + '.xlsx');
  }
  async function mqSend(btn){
    const w = mq.w.get(mq.ws); if(!w) return; const d = mq.d.get(w.d) || {};
    if(!window.ibSubmit){ showDialog('err', 'ارسال نشد', 'بخش دریافتی هنوز آماده نیست؛ چند لحظه بعد دوباره بزنید.'); return; }
    const r0 = mqContracts().find(x => String(pick(x, AD.id)) === String(w.ct)), party = w.pt || (r0 ? (function(){ try{ return ctrRawParty(r0); }catch(e){ return pick(r0, AD.cParty); } })() : '');
    const T = mqWTot(w), lines = [];
    (d.it || []).forEach(it => { let q = 0; mqRecs(w.d, {}).filter(r => String(r.i) === String(it.c)).forEach(r => { q += qtNum((w.q || {})[r.id]); }); if(q){ const p = mqPrice(w.d, it.c, w.ct); lines.push('• ' + mqItLb(it) + ': ' + qtFmt(q) + ' ' + qtU(it.u) + (p ? ' × ' + qtMoney(p) + ' = ' + qtMoney(q * p) + ' ریال' : '')); } });
    if(!lines.length){ showDialog('warn', 'مقداری نیست', 'مقدار این دوره را برای ردیف‌ها بنویسید.'); return; }
    btn.disabled = true;
    try{ await window.ibSubmit({t: 'statement', ti: 'صورت وضعیت ' + toFa(w.no || '') + ' — ' + (d.n || '') + (w.ti ? ' — ' + w.ti : ''), party, d: todayShamsi(), amt: String(Math.round(T.a)),
        desc: 'متره و برآورد — ' + (d.n || '') + ' (این دوره):\n' + lines.join('\n') + '\nجمع این دوره: ' + qtMoney(T.a) + ' ریال · تا کنون: ' + qtMoney(T.c) + ' ریال', r: r0 ? [{k: 'contract', id: String(w.ct), t: mqCtLb(r0)}] : []});
      showDialog('ok', 'ارسال شد', 'در «دریافتی» امور قراردادی دیده می‌شود.'); }
    catch(err){ showDialog('err', 'ارسال نشد', friendlyErr(err)); }
    btn.disabled = false;
  }
  /* خلاصهٔ داده پایهٔ یک واحد برای کارت واحد */
  window.mqUnitHtml = (fk, u) => {
    const L = mqElsUnder({f: fk, z: u}); if(!L.length) return '';
    let na = 0, sa = 0, no = 0; L.forEach(e => { const g = mqGeo(e); if(e.t === 'wall'){ na += g.na; no += (e.op || []).length; } else if(e.t === 'slab' || e.t === 'floor') sa += g.a; });
    return '<div class="uc-sec"><div class="uc-sh">متره (داده پایه)<em>' + toFa(L.length) + ' ردیف</em></div><div class="mq-kpi sm">'
      + '<div><span>دیوار خالص</span><b>' + qtFmt(na) + ' m²</b></div><div><span>سقف و کف</span><b>' + qtFmt(sa) + ' m²</b></div><div><span>بازشو</span><b>' + toFa(no) + '</b></div></div></div>';
  };
