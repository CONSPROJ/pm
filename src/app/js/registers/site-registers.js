  /* ====== دفترهای کارگاهی: مجوز کار، کنترل ورود مصالح، تحویل واحد ======
     یک چارچوب مشترک (regOpen): فهرست با جست‌وجو و فیلتر وضعیت و طبقه، فرم ثبت با عکس، گردش وضعیت
     با دسترسی هر مرحله، و PDF هر رکورد. داده‌ها مثل بقیهٔ fx در lists با «شناسه¦JSON». */
  const REG_I = {
    trn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/></svg>',
    rfi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 015 .5c0 1.7-2.5 2-2.5 3.5"/><path d="M12 17h.01"/></svg>',
    smt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/><path d="M9 14l2 2 4-4"/></svg>',
    itp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6v3H9z"/><path d="M16 5h2a1 1 0 011 1v14a1 1 0 01-1 1H6a1 1 0 01-1-1V6a1 1 0 011-1h2"/><path d="M9 12h6M9 16h4"/></svg>',
    rsk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17h.01"/></svg>',
    dly: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15a4 4 0 01.5-8 5.5 5.5 0 0110.5 2 3.5 3.5 0 01-.5 7"/><path d="M9 18l-1 2M13 18l-1 2M17 18l-1 2"/></svg>',
    cc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16v12H4z"/><path d="M4 10h16"/><path d="M8 15h3"/></svg>',
    mnt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5a4 4 0 00-5.2 5.2L4 17l3 3 5.3-5.3a4 4 0 005.2-5.2l-2.5 2.5-2.5-.5-.5-2.5z"/></svg>',
    vnd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z"/></svg>',
    ptw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    mrc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 6h12v10h-12zM13.5 9.5h4l3 3.5v3h-7"/><circle cx="5.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/><path d="M5 10.5l1.8 1.8L10 9"/></svg>',
    hov: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9H3z"/><path d="M9.5 20v-5h5v5"/><path d="M15 3.5l2 2 3.5-3.5"/></svg>'
  };
  /* همهٔ اجازه‌های دفترها از «مرکز دسترسی» (گروه «دفترهای پروژه») — نه شرط ثابت در کد */
  const regCan = k => { try{ return !!can(k); }catch(e){ return false; } };
  const regCanHse = () => regCan('reg.ptw.ok');
  const regCanQc = () => regCan('reg.qc.ok');
  const regCanW = () => ['reg.rfi', 'reg.smt', 'reg.itp', 'reg.ptw', 'reg.mrc', 'reg.rsk', 'reg.dly', 'reg.mnt'].some(regCan);
  const regCanSp = () => regCan('reg.hov');
  window.regCan = regCan;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-mcmnt]'); if(!b) return; e.preventDefault(); try{ window.fxPageWatch && window.fxPageWatch('mc'); }catch(er){} regOpen('mnt'); }, true);
  const PTW_CHK = {
    'کار در ارتفاع': ['هارنس و طناب نجات بازدید شد', 'داربست برچسب سبز دارد', 'نرده و پاخور محیط کار نصب است', 'زیر محدودهٔ کار بسته و علامت‌گذاری شد'],
    'جوشکاری و برش گرم': ['کپسول آتش‌نشانی در دسترس است', 'مواد قابل اشتعال تا ۱۰ متر جمع شد', 'نگهبان آتش تعیین شد', 'پرده یا حفاظ جرقه نصب است'],
    'حفاری و گودبرداری': ['تأسیسات زیرزمینی استعلام شد', 'دیواره پایدارسازی شد', 'نردهٔ لبهٔ گود نصب است', 'مسیر ورود و خروج ایمن است'],
    'فضای بسته': ['هوا سنجش شد (اکسیژن و گاز)', 'تهویه برقرار است', 'نفر مراقب بیرون حاضر است', 'وسیلهٔ نجات آماده است'],
    'کار با برق': ['قفل و برچسب (LOTO) زده شد', 'بی‌برقی با تستر تأیید شد', 'ابزار عایق است', 'دستکش و کفش عایق دارند'],
    'بالابری و جرثقیل': ['گواهی جرثقیل و اپراتور معتبر است', 'سیم بکسل و قلاب بازدید شد', 'محدودهٔ زیر بار بسته شد', 'علامت‌دهنده تعیین شد']
  };
  const HOV_CHK = ['درب‌ها و یراق‌آلات', 'پنجره‌ها و شیشه', 'کاشی، سرامیک و کف', 'رنگ و سطوح دیوار و سقف', 'شیرآلات و لوازم بهداشتی', 'کلید، پریز و روشنایی', 'تابلو برق و فیوزها', 'آیفون و تلفن', 'کابینت و کمد', 'گرمایش و سرمایش', 'کنتورها (آب، برق، گاز)', 'نظافت نهایی', 'کلیدها و کارت‌ها تحویل شد'];
  const regFloors = () => BUILDING.map(f => [f.key, floorLabel(f.key)]);
  const regUnits = () => BUILDING.flatMap(f => (f.units || []).map(u => [String(u), spUnitLb(u) + ' · ' + floorLabel(f.key)]));
  const REGS = {
    ptw: {kind: 'مجوز کار', t: 'مجوز کار', sub: 'کار در ارتفاع، گرم، حفاری، فضای بسته، برق و بالابری — درخواست، تأیید HSE و بستن', c: '#c4553f', pre: 'PTW',
      f: [{k: 'type', t: 'نوع کار', type: 'sel', opts: () => Object.keys(PTW_CHK), req: 1}, {k: 'fl', t: 'طبقه', type: 'floor', req: 1}, {k: 'z', t: 'محل دقیق', type: 'text'}, {k: 'ctr', t: 'پیمانکار', type: 'ctr', req: 1},
        {k: 'lead', t: 'سرپرست کار', type: 'text'}, {k: 'n', t: 'تعداد نفرات', type: 'num'}, {k: 'from', t: 'از تاریخ', type: 'date', req: 1}, {k: 'to', t: 'تا تاریخ', type: 'date', req: 1}, {k: 'desc', t: 'شرح کار', type: 'area', req: 1, w: 2},
        {k: 'chk', t: 'پیش‌نیازهای ایمنی', type: 'checks', opts: o => PTW_CHK[o.type] || [], w: 2}, {k: 'ph', t: 'عکس محل', type: 'photo'}],
      st: [['req', 'درخواست شده', 'warn'], ['ok', 'تأیید شده (فعال)', 'ok'], ['no', 'رد شده', 'bad'], ['closed', 'بسته شده', 'off']],
      next: {req: ['ok', 'no'], ok: ['closed']}, may: st => st === 'closed' ? regCan('reg.ptw') || regCanHse() : regCanHse(),
      line: o => [o.type, o.fl ? floorLabel(o.fl) : '', o.ctr, o.from && o.to ? toFa(o.from) + ' تا ' + toFa(o.to) : ''].filter(Boolean).join(' · '),
      warn: o => o.st === 'ok' && o.to && daysSince(o.to) > 0 ? 'مهلت مجوز گذشته؛ ببندید یا تمدید کنید' : (o.st === 'ok' && (PTW_CHK[o.type] || []).some(c => !(o.chk || {})[c]) ? 'همهٔ پیش‌نیازها تیک نخورده' : ''),
      canNew: () => regCan('reg.ptw')},
    mrc: {kind: 'کنترل ورود مصالح', t: 'کنترل ورود مصالح', sub: 'بارنامه با عکس، تطبیق با درخواست خرید، بازرسی کیفیت و ثبت در انبار', c: '#b07f12', pre: 'MR',
      f: [{k: 'date', t: 'تاریخ ورود', type: 'date', req: 1}, {k: 'item', t: 'مصالح / کالا', type: 'text', req: 1, w: 2, list: 'rgMatList'}, {k: 'q', t: 'مقدار', type: 'num', req: 1}, {k: 'u', t: 'واحد', type: 'text', list: 'rgUnitList'},
        {k: 'sup', t: 'تأمین‌کننده', type: 'text'}, {k: 'bill', t: 'شمارهٔ بارنامه / فاکتور', type: 'text'}, {k: 'pr', t: 'کد درخواست خرید', type: 'prc'}, {k: 'fl', t: 'محل مصرف', type: 'floor'},
        {k: 'insp', t: 'بازرسی کیفیت لازم است', type: 'bool'}, {k: 'note', t: 'توضیح', type: 'area', w: 2}, {k: 'ph', t: 'عکس بارنامه یا بار', type: 'photo'}],
      st: [['in', 'رسیده', 'warn'], ['acc', 'پذیرفته', 'ok'], ['cond', 'پذیرش مشروط', 'warn'], ['rej', 'مرجوع', 'bad'], ['wh', 'ثبت در انبار', 'off']],
      next: {in: ['acc', 'cond', 'rej'], cond: ['acc', 'rej'], acc: ['wh']}, may: st => st === 'wh' ? regCan('reg.mrc') : regCanQc(),
      line: o => [toFa(o.q || '') + ' ' + (o.u || ''), o.sup, o.pr ? 'خرید ' + o.pr : '', o.date ? toFa(o.date) : ''].filter(Boolean).join(' · '),
      warn: o => o.insp && o.st === 'in' ? 'منتظر بازرسی کیفیت' : (o.st === 'acc' || o.st === 'cond') && !window.modIsOff('wh') ? 'منتظر رسید انبار' : '', canNew: () => regCan('reg.mrc'),
      /* نام، مقدار و واحد از خرید باز و فهرست انبار می‌آید تا یک کالا با دو نام ثبت نشود */
      open: async () => { await Promise.all([prcLoad().catch(() => null), whLoad().catch(() => null)]); dlFill('rgMatList', prcState.list.flatMap(r => r.items.filter(prIsOpen).map(it => it.d)).concat(wh.items.filter(i => !i.off).map(i => i.n))); dlFill('rgUnitList', WH_UNITS); },
      fill: (k, o) => { if(k !== 'item' && k !== 'pr') return null; const L = prcState.list.flatMap(r => (o.pr && matKey(r.code) !== matKey(o.pr) ? [] : r.items.filter(prIsOpen).map(it => ({r, it})))), h = o.item ? L.find(x => matKey(x.it.d) === matKey(o.item)) : k === 'pr' && L.length === 1 ? L[0] : null, i = whItemByName(o.item);
        return h ? {item: h.it.d, pr: h.r.code, u: h.it.u || '', q: String(prLeft(h.it) || '')} : i ? {u: i.u} : null; }},
    hov: {kind: 'تحویل واحد', t: 'تحویل واحد', sub: 'ایرادها، چک‌لیست و امضای تحویل، و درخواست‌های مالک پس از تحویل', c: '#2f7d6b', pre: 'HO',
      f: [{k: 'u', t: 'واحد', type: 'unit', req: 1}, {k: 'own', t: 'نام مالک / تحویل‌گیرنده', type: 'text', req: 1}, {k: 'tel', t: 'تلفن', type: 'text'}, {k: 'date', t: 'تاریخ تحویل', type: 'date', req: 1},
        {k: 'mtr', t: 'شمارهٔ کنتورها', type: 'text'}, {k: 'war', t: 'مدت ضمانت (ماه)', type: 'num'}, {k: 'chk', t: 'چک‌لیست تحویل', type: 'checks', opts: () => HOV_CHK, w: 2}, {k: 'note', t: 'توضیح', type: 'area', w: 2},
        {k: 'sgo', t: 'امضای تحویل‌گیرنده', type: 'sign'}, {k: 'sgc', t: 'امضای پیمانکار / نمایندهٔ پروژه', type: 'sign'}],
      st: [['draft', 'در حال تکمیل', 'warn'], ['done', 'تحویل شد', 'ok']],
      next: {draft: ['done']}, may: () => regCanSp(), top: () => unMapHtml(), open: () => Promise.all([fxSnagLoad(true), unReqLoad()]), fill: (k, o) => k === 'u' && o.u ? unHovFill(o.u) : null,
      line: o => [o.u ? spUnitLb(o.u) : '', o.own, o.date ? toFa(o.date) : ''].filter(Boolean).join(' · '),
      warn: o => { const n = (function(){ try{ return fxSnagCount(o.u); }catch(e){ return null; } })(); const miss = HOV_CHK.filter(c => !(o.chk || {})[c]).length; return [n ? toFa(n) + (o.st === 'done' ? ' مورد باز پس از تحویل' : ' ایراد باز در این واحد') : '', o.st !== 'done' && miss ? toFa(miss) + ' مورد چک‌لیست مانده' : ''].filter(Boolean).join(' · '); },
      canNew: () => regCan('reg.hov'), gate: o => { const n = (function(){ try{ return fxSnagCount(o.u); }catch(e){ return 0; } })(); if(n) return toFa(n) + ' ایراد باز دارد؛ اول در «ایرادهای واحد» بسته شود.'; if(!o.sgo || !o.sgc) return 'هر دو امضا لازم است.'; return ''; }},
    rfi: {kind: 'درخواست اطلاعات فنی', t: 'درخواست اطلاعات فنی (RFI)', sub: 'سؤال فنی از مشاور و طراح با مهلت پاسخ؛ پاسخ، اثر بر زمان و هزینه و سابقه', c: '#3b6ea5', pre: 'RFI',
      f: [{k: 'item', t: 'موضوع', type: 'text', req: 1, w: 2}, {k: 'disc', t: 'رشته', type: 'disc', req: 1}, {k: 'fl', t: 'طبقه / محل', type: 'floor'}, {k: 'ctr', t: 'درخواست‌دهنده (پیمانکار)', type: 'ctr'},
        {k: 'to', t: 'ارجاع به (مشاور / طراح)', type: 'text', req: 1}, {k: 'due', t: 'مهلت پاسخ', type: 'date', req: 1}, {k: 'desc', t: 'شرح سؤال', type: 'area', req: 1, w: 2}, {k: 'ref', t: 'نقشه / مدرک مرجع', type: 'text'},
        {k: 'ph', t: 'عکس یا بُرش نقشه', type: 'photo'}, {k: 'ans', t: 'پاسخ', type: 'area', w: 2}, {k: 'imp', t: 'اثر پاسخ', type: 'chips', opts: () => ['ندارد', 'زمان', 'هزینه', 'زمان و هزینه']}],
      st: [['open', 'منتظر پاسخ', 'warn'], ['ans', 'پاسخ داده شد', 'ok'], ['closed', 'بسته شد', 'off']],
      next: {open: ['ans'], ans: ['closed', 'open']}, may: st => st === 'ans' ? regCan('reg.rfi.ok') : regCan('reg.rfi'), ask: {ans: ['ans', 'متن پاسخ:']},
      line: o => [o.disc, o.to ? 'به ' + o.to : '', o.due ? 'مهلت ' + toFa(o.due) : '', o.imp && o.imp !== 'ندارد' ? 'اثر: ' + o.imp : ''].filter(Boolean).join(' · '),
      warn: o => o.st === 'open' && o.due && daysSince(o.due) > 0 ? toFa(daysSince(o.due)) + ' روز از مهلت پاسخ گذشته' : '', canNew: () => regCan('reg.rfi'),
      apv: {st: ['open'], ok: () => regCan('reg.rfi.ok'), s: o => [o.disc, o.due ? 'مهلت ' + toFa(o.due) : ''].filter(Boolean).join(' · '), hot: o => o.due && daysSince(o.due) > 0}},
    trn: {kind: 'ترنسمیتال', t: 'ترنسمیتال (Transmittal)', sub: 'بستهٔ ارسال رسمی اسناد کدشده: گیرنده، هدف ارسال، فهرست اسناد با ویرایش و وضعیت، رسید و پاسخ', c: '#3d6f9f', pre: 'TRN', edAny: false,
      f: [{k: 'to', t: 'گیرنده (شرکت / طرف)', type: 'text', req: 1, list: 'contractorList'}, {k: 'att', t: 'به توجه', type: 'text'}, {k: 'pur', t: 'هدف ارسال', type: 'chips', req: 1, opts: () => TRN_PUR.map(x => x[1]), code: v => (TRN_PUR.find(x => x[1] === v) || [''])[0]},
        {k: 'date', t: 'تاریخ ارسال', type: 'date', req: 1}, {k: 'due', t: 'مهلت پاسخ', type: 'date'}, {k: 'via', t: 'روش ارسال', type: 'chips', opts: () => ['سامانه', 'ایمیل', 'دستی', 'پست']},
        {k: 'docs', t: 'اسناد این بسته', type: 'docs', req: 1, w: 2}, {k: 'note', t: 'توضیح / نامهٔ همراه', type: 'area', w: 2}, {k: 'ph', t: 'فایل یا رسید امضاشده', type: 'photo'}],
      st: [['sent', 'ارسال شد', 'warn'], ['rcv', 'دریافت شد', 'warn'], ['rsp', 'پاسخ داده شد', 'ok'], ['closed', 'بسته شد', 'off']],
      next: {sent: ['rcv'], rcv: ['rsp', 'closed'], rsp: ['closed']}, may: () => regCan('reg.trn'), ask: {rcv: ['rcvBy', 'نام تحویل‌گیرنده:'], rsp: ['cm', 'خلاصهٔ پاسخ:']},
      line: o => [o.to, o.pur, (o.docs || []).length ? toFa((o.docs || []).length) + ' سند' : '', o.date ? toFa(o.date) : ''].filter(Boolean).join(' · '),
      warn: o => o.st === 'sent' && o.due && daysSince(o.due) > 0 ? 'مهلت پاسخ گذشته و رسید ثبت نشده' : '', canNew: () => regCan('reg.trn')},
    smt: {kind: 'ارسال مدارک فنی', t: 'ارسال مدارک (Submittal)', sub: 'نقشهٔ کارگاهی، نمونهٔ مصالح، کاتالوگ و روش اجرا؛ تأیید A/B/C و ویرایش‌ها', c: '#5a6fb0', pre: 'SUB',
      f: [{k: 'item', t: 'عنوان مدرک / نمونه', type: 'text', req: 1, w: 2}, {k: 'tp', t: 'نوع', type: 'chips', opts: () => ['نقشهٔ کارگاهی', 'نمونهٔ مصالح', 'کاتالوگ / مشخصات فنی', 'روش اجرا', 'دفترچهٔ محاسبات', 'برنامهٔ زمانی', 'سایر'], req: 1},
        {k: 'disc', t: 'رشته', type: 'disc'}, {k: 'ctr', t: 'ارسال‌کننده (پیمانکار)', type: 'ctr', req: 1}, {k: 'rev', t: 'ویرایش', type: 'num'}, {k: 'due', t: 'مهلت بررسی', type: 'date'},
        {k: 'fl', t: 'محل مصرف', type: 'floor'}, {k: 'desc', t: 'توضیح', type: 'area', w: 2}, {k: 'ph', t: 'فایل یا عکس', type: 'photo'}],
      st: [['sub', 'ارسال شده', 'warn'], ['A', 'A — تأیید', 'ok'], ['B', 'B — تأیید با اصلاحات', 'warn'], ['C', 'C — رد، ارسال مجدد', 'bad']],
      next: {sub: ['A', 'B', 'C'], B: ['A', 'C'], C: ['sub']}, may: st => st === 'sub' ? regCan('reg.smt') : regCanQc(), ask: {B: ['cm', 'اصلاحات لازم:'], C: ['cm', 'علت رد:']},
      line: o => [o.tp, o.ctr, o.rev ? 'ویرایش ' + toFa(o.rev) : '', o.cm ? 'نظر: ' + o.cm : ''].filter(Boolean).join(' · '),
      warn: o => o.st === 'sub' && o.due && daysSince(o.due) > 0 ? 'مهلت بررسی گذشته' : '', canNew: () => regCan('reg.smt'),
      apv: {st: ['sub'], ok: () => regCanQc(), s: o => [o.tp, o.ctr].filter(Boolean).join(' · '), hot: o => o.due && daysSince(o.due) > 0}},
    itp: {kind: 'بازرسی و آزمون', t: 'طرح بازرسی و آزمون (ITP)', sub: 'نقطه‌های توقف و نظارت هر فعالیت؛ درخواست بازرسی، قبول یا رد با معیار پذیرش', c: '#2f7d6b', pre: 'ITP',
      f: [{k: 'item', t: 'فعالیت / مرحله', type: 'text', req: 1, w: 2}, {k: 'fl', t: 'طبقه', type: 'floor', req: 1}, {k: 'z', t: 'محل دقیق', type: 'text'}, {k: 'ctr', t: 'پیمانکار', type: 'ctr', req: 1},
        {k: 'pt', t: 'نوع نقطه', type: 'sel', opts: () => ['H — نقطهٔ توقف (بدون تأیید ادامه ممنوع)', 'W — نقطهٔ نظارت', 'R — بازبینی مدارک'], req: 1}, {k: 'stg', t: 'زمان بازرسی', type: 'sel', opts: () => ['قبل از اجرا', 'حین اجرا', 'پس از اجرا']},
        {k: 'date', t: 'تاریخ بازرسی', type: 'date'}, {k: 'crit', t: 'معیار پذیرش / استاندارد', type: 'area', w: 2}, {k: 'test', t: 'آزمون یا مدرک لازم', type: 'text', w: 2}, {k: 'ph', t: 'عکس', type: 'photo'}],
      st: [['plan', 'برنامه‌ریزی شده', 'off'], ['req', 'درخواست بازرسی', 'warn'], ['pass', 'قبول', 'ok'], ['fail', 'رد', 'bad']],
      /* درخواست بازرسی در «کنترل کیفیت» ساخته می‌شود و نتیجه از همان بازرسی برمی‌گردد (quality: qcSaveIr) */
      also: f => window.modIsOff('qc') ? null : qcLoad(f), next: {plan: ['req'], req: ['pass', 'fail'], fail: ['req']}, may: st => st === 'req' ? regCan('reg.itp') : regCanQc(), ask: {fail: ['cm', 'علت رد و اصلاح لازم:']},
      line: o => [o.pt ? o.pt.split(' — ')[0] : '', o.fl ? floorLabel(o.fl) : '', o.ctr, o.date ? toFa(o.date) : '', o.cm ? 'نظر: ' + o.cm : ''].filter(Boolean).join(' · '),
      warn: o => o.st === 'req' && /^H/.test(o.pt || '') ? 'نقطهٔ توقف: تا تأیید، کار ادامه پیدا نکند' : '', canNew: () => regCan('reg.itp'),
      apv: {st: ['req'], ok: () => regCanQc(), skip: x => qcCanInsp() && !!qcItpIr(x), s: o => [o.fl ? floorLabel(o.fl) : '', o.ctr].filter(Boolean).join(' · '), hot: o => /^H/.test(o.pt || '')}},
    rsk: {sort: (a, b) => ((b.o.st === 'closed' ? -1 : regScore(b.o)) - (a.o.st === 'closed' ? -1 : regScore(a.o))), kind: 'ثبت ریسک', t: 'ثبت ریسک', sub: 'احتمال × اثر، مسئول، اقدام کاهشی و پیگیری؛ ریسک‌های بالا جدا دیده می‌شوند', c: '#b5523b', pre: 'RSK',
      f: [{k: 'item', t: 'شرح ریسک', type: 'text', req: 1, w: 2}, {k: 'cat', t: 'دسته', type: 'sel', opts: () => ['ایمنی', 'زمان', 'هزینه', 'کیفیت', 'قراردادی و حقوقی', 'تأمین مصالح', 'نیروی کار', 'محیطی و آب‌وهوا', 'فنی و طراحی'], req: 1},
        {k: 'p', t: 'احتمال (۱ تا ۵)', type: 'sel', opts: () => REG_15, req: 1}, {k: 'i', t: 'اثر (۱ تا ۵)', type: 'sel', opts: () => REG_15, req: 1}, {k: 'own', t: 'مسئول پیگیری', type: 'text', req: 1}, {k: 'due', t: 'تاریخ بازبینی', type: 'date'},
        {k: 'trg', t: 'نشانهٔ هشدار', type: 'text', w: 2}, {k: 'resp', t: 'اقدام کاهشی / پاسخ', type: 'area', w: 2}],
      st: [['open', 'فعال', 'warn'], ['mit', 'در حال کاهش', 'warn'], ['hit', 'رخ داد', 'bad'], ['closed', 'بسته شد', 'off']],
      next: {open: ['mit', 'hit', 'closed'], mit: ['closed', 'hit', 'open'], hit: ['closed']}, may: () => regCan('reg.rsk'),
      line: o => { const sc = regScore(o); return ['امتیاز ' + toFa(sc) + ' (' + (sc >= 15 ? 'بالا' : sc >= 8 ? 'متوسط' : 'پایین') + ')', o.cat, o.own, o.due ? 'بازبینی ' + toFa(o.due) : ''].filter(Boolean).join(' · '); },
      warn: o => (o.st === 'open' || o.st === 'mit') && regScore(o) >= 15 ? 'ریسک بالا' + (o.resp ? '' : ' — اقدام کاهشی ثبت نشده') : (o.st !== 'closed' && o.due && daysSince(o.due) > 0 ? 'زمان بازبینی گذشته' : ''), canNew: () => regCan('reg.rsk')},
    dly: {kind: 'تأخیر و آب‌وهوا', t: 'هوا و تأخیرات', sub: 'روزهای توقف، علت تأخیر و وضع هوا؛ پایهٔ ادعای تمدید مدت قرارداد', c: '#4f7fa3', pre: 'DL',
      f: [{k: 'date', t: 'تاریخ', type: 'date', req: 1}, {k: 'item', t: 'شرح رویداد', type: 'text', req: 1, w: 2}, {k: 'cause', t: 'علت', type: 'sel', opts: () => ['آب‌وهوا', 'تأخیر کارفرما / پرداخت', 'تأخیر نقشه یا پاسخ فنی', 'تأمین مصالح', 'مجوز و ادارات', 'پیمانکار', 'نیروی کار', 'حادثه', 'سایر'], req: 1},
        {k: 'wx', t: 'وضع هوا', type: 'sel', opts: () => ['صاف', 'ابری', 'باران', 'برف', 'باد شدید', 'گرمای شدید', 'یخبندان', 'گرد و خاک']}, {k: 'tmin', t: 'دمای کمینه', type: 'num'}, {k: 'tmax', t: 'دمای بیشینه', type: 'num'},
        {k: 'hrs', t: 'ساعت توقف کار', type: 'num'}, {k: 'days', t: 'روز تأخیر مؤثر', type: 'num'}, {k: 'ctr', t: 'پیمانکار درگیر', type: 'ctr'}, {k: 'fl', t: 'طبقه', type: 'floor'},
        {k: 'note', t: 'توضیح و مستند', type: 'area', w: 2}, {k: 'ph', t: 'عکس', type: 'photo'}],
      st: [['rec', 'ثبت شده', 'off'], ['claim', 'درخواست تمدید', 'warn'], ['ok', 'تمدید پذیرفته', 'ok'], ['no', 'تمدید رد شد', 'bad']],
      next: {rec: ['claim'], claim: ['ok', 'no']}, may: st => st === 'claim' ? regCan('reg.dly') : regCan('reg.dly.ok'),
      line: o => [o.cause, o.wx, o.tmin || o.tmax ? toFa((o.tmin || '?') + ' تا ' + (o.tmax || '?')) + '°' : '', o.hrs ? toFa(o.hrs) + ' ساعت توقف' : '', o.days ? toFa(o.days) + ' روز تأخیر' : '', o.date ? toFa(o.date) : ''].filter(Boolean).join(' · '),
      warn: () => '', canNew: () => regCan('reg.dly'), sum: L => { const d = L.filter(x => x.o.st !== 'no').reduce((t, x) => t + (+toEn(x.o.days || 0) || 0), 0), ok = L.filter(x => x.o.st === 'ok').reduce((t, x) => t + (+toEn(x.o.days || 0) || 0), 0); return d ? toFa(d) + ' روز تأخیر ثبت‌شده · ' + toFa(ok) + ' روز تمدید پذیرفته' : ''; },
      apv: {st: ['claim'], ok: () => regCan('reg.dly.ok'), s: o => [o.cause, o.days ? toFa(o.days) + ' روز' : ''].filter(Boolean).join(' · ')}},
    cc: {sort: (a, b) => String(a.o.code || '').localeCompare(String(b.o.code || ''), 'fa', {numeric: true}), kind: 'کد هزینه', t: 'کدهای هزینه و بودجه', sub: 'ساختار هزینه (WBS هزینه)، بودجهٔ هر کد، تعهد قراردادها و هزینهٔ واقعی', c: '#8a6a1f', pre: 'CC',
      f: [{k: 'code', t: 'کد', type: 'text', req: 1}, {k: 'item', t: 'شرح', type: 'text', req: 1}, {k: 'grp', t: 'سرفصل', type: 'sel', opts: () => ['تجهیز و بالاسری', 'گود و فونداسیون', 'اسکلت', 'سفت‌کاری', 'تأسیسات مکانیکی', 'تأسیسات الکتریکال', 'نما', 'نازک‌کاری', 'محوطه', 'طراحی و نظارت', 'عوارض و مجوز', 'سایر'], req: 1},
        {k: 'bud', t: 'بودجه (تومان)', type: 'num', req: 1}, {k: 'com', t: 'تعهد شده / قرارداد (تومان)', type: 'num', ph: o => ccPh(o, 'com')}, {k: 'act', t: 'هزینهٔ واقعی تاکنون (تومان)', type: 'num', ph: o => ccPh(o, 'act')}, {k: 'ctr', t: 'پیمانکار / تأمین‌کننده', type: 'ctr'}, {k: 'note', t: 'توضیح', type: 'area', w: 2}],
      st: [['act', 'فعال', 'ok'], ['closed', 'بسته شد', 'off']], next: {act: ['closed'], closed: ['act']}, may: () => regCan('reg.cc'), edAny: 1,
      /* تعهد و واقعی خالی از قرارداد و پرداخت‌های طرف همین کد می‌آید (machinery-and-budget: ccEff) */
      also: () => ccLoad(), rows: norm => norm ? ccEff().map(x => ({id: x.id, o: Object.assign({}, x.o, {bud: x.v.bud, com: x.v.com, act: x.v.act})})) : fxC.get(REGS.cc.kind) || [],
      line: o => { const {bud: b, com: c, act: a} = ccVal(o); return [o.code, o.grp, 'بودجه ' + fmtMoney(b), c ? 'تعهد ' + fmtMoney(c) : '', a ? 'واقعی ' + fmtMoney(a) : '', b ? 'مانده ' + fmtMoney(b - Math.max(c, a)) : ''].filter(Boolean).join(' · '); },
      warn: o => { const {bud: b, com: c, act: a} = ccVal(o); return b && a > b ? 'هزینهٔ واقعی از بودجه گذشته' : b && c > b ? 'تعهد بیش از بودجه' : ''; }, canNew: () => regCan('reg.cc'),
      sum: L => { const t = k => L.reduce((s, x) => s + ccVal(x.o)[k], 0), b = t('bud'); return b ? 'بودجه ' + fmtMoney(b) + ' · تعهد ' + fmtMoney(t('com')) + ' (' + toFa(Math.round(t('com') / b * 100)) + '٪) · واقعی ' + fmtMoney(t('act')) + ' (' + toFa(Math.round(t('act') / b * 100)) + '٪)' : ''; }},
    mnt: {kind: 'نگهداری ماشین‌آلات', t: 'نگهداری ماشین‌آلات', sub: 'سرویس دوره‌ای، تعمیر، بازرسی ایمنی و سررسید بعدی هر دستگاه', c: '#6b5b3e', pre: 'EQ',
      f: [{k: 'item', t: 'دستگاه', type: 'text', req: 1, list: 'rgMcList'}, {k: 'code', t: 'پلاک / کد دستگاه', type: 'text'}, {k: 'tp', t: 'نوع کار', type: 'sel', opts: () => ['سرویس دوره‌ای', 'تعمیر', 'بازرسی ایمنی', 'معاینهٔ فنی / گواهی', 'تعویض قطعه'], req: 1},
        {k: 'ctr', t: 'مالک / پیمانکار', type: 'ctr'}, {k: 'date', t: 'تاریخ انجام', type: 'date', req: 1}, {k: 'nx', t: 'سررسید بعدی', type: 'date'}, {k: 'hrs', t: 'کارکرد (ساعت / کیلومتر)', type: 'num'}, {k: 'cost', t: 'هزینه (تومان)', type: 'num'},
        {k: 'note', t: 'شرح کار و قطعات', type: 'area', w: 2}, {k: 'ph', t: 'عکس یا گواهی', type: 'photo'}],
      st: [['done', 'انجام شد', 'ok'], ['down', 'از کار افتاده', 'bad'], ['wait', 'منتظر تعمیر', 'warn']], next: {done: ['down'], down: ['wait', 'done'], wait: ['done']}, may: () => regCan('reg.mnt'),
      line: o => [o.code, o.tp, o.date ? toFa(o.date) : '', o.nx ? 'بعدی ' + toFa(o.nx) : '', o.cost ? fmtMoney(+toEn(o.cost)) : ''].filter(Boolean).join(' · '),
      warn: o => o.st === 'down' ? 'دستگاه از کار افتاده' : (!o.nx || mntDone(o) ? '' : daysSince(o.nx) > 0 ? 'سررسید سرویس گذشته' : (daysSince(o.nx) > -7 ? 'سررسید سرویس نزدیک است' : '')), canNew: () => regCan('reg.mnt'),
      rows: norm => mcMntRows(norm), also: f => mcLoad(f), put: (id, o, isNew) => mcMntPut(id, o, isNew), open: () => dlFill('rgMcList', mc.items.filter(i => !i.off).map(i => i.n + ' — ' + i.c)),
      fill: (k, o) => { if(k !== 'item') return null; const i = mcFind(o.item, ''); return i ? {item: i.n, code: i.c, ctr: i.owner || ''} : null; }},
    vnd: {kind: 'ارزیابی تأمین‌کننده', t: 'ارزیابی پیمانکار و تأمین‌کننده', sub: 'امتیاز کیفیت، زمان، ایمنی و همکاری در هر دوره؛ میانگین و رتبه', c: '#7a5bc4', pre: 'EV',
      f: [{k: 'item', t: 'نام پیمانکار / تأمین‌کننده', type: 'ctr', req: 1}, {k: 'tp', t: 'نقش', type: 'sel', opts: () => ['پیمانکار', 'تأمین‌کننده', 'مشاور'], req: 1}, {k: 'per', t: 'دوره (مثلاً پاییز ۱۴۰۵)', type: 'text', req: 1},
        {k: 'q', t: 'کیفیت', type: 'sel', opts: () => REG_15, req: 1}, {k: 't', t: 'زمان‌بندی', type: 'sel', opts: () => REG_15, req: 1}, {k: 's', t: 'ایمنی', type: 'sel', opts: () => REG_15, req: 1}, {k: 'c', t: 'همکاری و پاسخ‌گویی', type: 'sel', opts: () => REG_15, req: 1},
        {k: 'note', t: 'نقاط قوت و ضعف', type: 'area', w: 2}],
      st: [['ok', 'ثبت شد', 'ok']], next: {}, may: () => false,
      line: o => ['میانگین ' + toFa(regAvg(o).toFixed(1)) + ' از ۵', o.tp, o.per].filter(Boolean).join(' · '),
      warn: o => regAvg(o) < 2.5 ? 'عملکرد ضعیف' : '', canNew: () => regCan('reg.vnd'),
      /* نمرهٔ پیشنهادی از داده‌های ثبت‌شده؛ فقط خانه‌های خالی پر می‌شوند و ارزیاب عوضشان می‌کند */
      open: () => kpiLoad(), fill: (k, o) => { if(k !== 'item' || !o.item) return null; const h = kpiHint(o.item), v = {}; ['q', 't', 's'].forEach(f => { if(h[f]) v[f] = REG_15[h[f] - 1]; }); if(Object.keys(v).length) try{ shrToast('نمرهٔ خانه‌های خالی از داده‌های ۳۰ روز اخیر پیشنهاد شد؛ بازبینی کنید'); }catch(e){} return v; },
      sum: L => { const M = new Map(); L.forEach(x => { const k = x.o.item; if(!M.has(k)) M.set(k, []); M.get(k).push(regAvg(x.o)); }); const R = Array.from(M, ([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length]).sort((a, b) => b[1] - a[1]);
        return R.length ? 'رتبه: ' + R.slice(0, 5).map((r, i) => toFa(i + 1) + '. ' + r[0] + ' (' + toFa(r[1].toFixed(1)) + ')').join('  ') : ''; }}
  };
  const REG_15 = ['۱', '۲', '۳', '۴', '۵'];
  const fmtMoney = n => toFa(Math.round(+n || 0).toLocaleString('en-US'));
  const regScore = o => (parseInt(toEn(o.p || 0), 10) || 0) * (parseInt(toEn(o.i || 0), 10) || 0);
  const regAvg = o => { const v = ['q', 't', 's', 'c'].map(k => parseInt(toEn(o[k] || 0), 10) || 0).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  const RG = {k: '', q: '', st: '', fl: '', open: '', draft: null};
  /* دفتری که بخشی از ردیف‌هایش جای دیگری است (mnt: سوابق خود ماشین‌آلات) rows و put خودش را دارد؛ also دادهٔ کمکی‌اش را می‌خواند */
  const regRows = k => REGS[k].rows ? REGS[k].rows() : fxC.get(REGS[k].kind) || [];
  const regLoad = (k, force) => Promise.all([fxList(REGS[k].kind, force), REGS[k].also ? REGS[k].also(force) : null]);
  const regList = k => regRows(k).slice().sort(REGS[k].sort || ((a, b) => String(b.o.at || '').localeCompare(String(a.o.at || ''))));
  /* ترنسمیتال قدیمی کنار گذاشته شد؛ همهٔ ارسال‌ها از ترانسمیتال واحد (مکاتبات) */
  window.trnNew = function(){ try{ window.trOpen(); }catch(e){} };
  const TRN_PUR = [['S2', 'برای اطلاع'], ['S3', 'برای بررسی و نظر'], ['S4', 'برای تأیید'], ['A1', 'برای ساخت'], ['S1', 'برای هماهنگی'], ['CR', 'چون‌ساخت (ازبیلت)']];
  function trnDocsHtml(L, ro){ if(!L.length) return '<small class="rg-h">' + (ro ? 'سندی پیوست نیست.' : 'سندی انتخاب نشده؛ از جست‌وجوی زیر اضافه کنید.') + '</small>';
    return '<table class="trn-t"><thead><tr><th>#</th><th>کد سند</th><th>عنوان</th><th>ویرایش</th><th>وضعیت</th>' + (ro ? '' : '<th></th>') + '</tr></thead><tbody>'
      + L.map((d, i) => '<tr><td>' + toFa(i + 1) + '</td><td dir="ltr" class="trn-c">' + esc(d.c || '—') + '</td><td>' + esc(d.t || '') + '</td><td>' + (d.r != null && d.r !== '' ? toFa(d.r) : '—') + '</td><td>' + esc(d.s || '') + '</td>' + (ro ? '' : '<td><button type="button" class="mini" data-trnrm="' + i + '" aria-label="برداشتن">×</button></td>') + '</tr>').join('') + '</tbody></table>'; }
  function trnDesignDocs(){ try{ return (adminAll || []).filter(x => x && x.kind === 'design').map(x => x.row).map(r => ({id: String(pick(r, AD.id) || ''), c: String(pick(r, AD.dNo) || '').trim(), t: dsTitle(r), r: String(pick(r, AD.dRev) || ''), s: dsStOf(r), d: String(pick(r, AD.dDisc) || '')})); }catch(e){ return []; } }
  /* رشته در دفترها: یک انتخاب، با کارت رشته و زیرشاخه */
  window.dspDiscOne = function(v, ro){ const tree = (typeof DS_TREE !== 'undefined' ? DS_TREE : []).concat([['سایر', []]]);
    const par = window.dsDiscParent ? window.dsDiscParent(v) : '';
    return '<div class="dsp-ms">' + tree.map(([m, subs]) => { const on = v === m, part = par === m, c = m === 'سایر' ? '' : (window.dcCodeOfLb ? window.dcCodeOfLb('dsc', m) : '');
        return '<button type="button" class="dsp-m' + (on ? ' on' : '') + (part ? ' part' : '') + '" data-rgdisc="' + esc(m) + '"' + (ro ? ' disabled' : '') + '><b>' + esc(m) + '</b>' + (c ? '<i dir="ltr">' + esc(c) + '</i>' : '') + (subs.length ? '<small>' + toFa(subs.length) + ' زیرشاخه</small>' : '') + '</button>'; }).join('') + '</div>'
      + tree.filter(t => t[1].length).map(([m, subs]) => '<div class="dsp-sub" data-rgdp="' + esc(m) + '"' + (v === m || par === m ? '' : ' hidden') + '><u>' + esc(m) + ' ›</u><div class="dsp-cs">' + subs.map(s2 => '<button type="button" class="dsp-c' + (v === s2 ? ' on' : '') + '" data-rgdisc="' + esc(s2) + '"' + (ro ? ' disabled' : '') + '>' + esc(s2) + '</button>').join('') + '</div></div>').join(''); };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-rgchip], [data-rgdisc], [data-trnrm], [data-trnadd]'); if(!t) return; const f = t.closest('.rg-f'); if(!f) return; e.preventDefault();
    const inp = f.querySelector('input[type=hidden][data-rgf]');
    if(t.dataset.rgchip != null){ const nv = t.classList.contains('on') ? '' : t.dataset.rgchip; f.querySelectorAll('[data-rgchip]').forEach(b => b.classList.toggle('on', b === t && !!nv)); inp.value = nv; inp.dispatchEvent(new Event('change', {bubbles: true})); return; }
    if(t.dataset.rgdisc != null){ const nv = t.classList.contains('on') ? '' : t.dataset.rgdisc; inp.value = nv; const wrap = document.createElement('div'); wrap.innerHTML = window.dspDiscOne(nv, false);
      f.querySelectorAll('.dsp-ms, .dsp-sub').forEach(x => x.remove()); Array.from(wrap.children).forEach(ch => f.appendChild(ch));
      const sub = f.querySelector('[data-rgdp="' + CSS.escape(nv) + '"]'); if(sub) sub.hidden = false; inp.dispatchEvent(new Event('change', {bubbles: true})); return; }
    let L = []; try{ L = JSON.parse(inp.value || '[]') || []; }catch(er){}
    if(t.dataset.trnrm != null) L.splice(+t.dataset.trnrm, 1);
    if(t.dataset.trnadd != null){ const d = trnDesignDocs().find(x => x.id === t.dataset.trnadd); if(d && !L.some(x => x.id === d.id)) L.push({id: d.id, c: d.c, t: d.t, r: d.r, s: d.s}); const q = f.querySelector('[data-trnq]'); if(q){ q.value = ''; q.focus(); } f.querySelector('.trn-r').hidden = true; }
    inp.value = JSON.stringify(L); f.querySelector('.trn-l').innerHTML = trnDocsHtml(L, false); inp.dispatchEvent(new Event('change', {bubbles: true})); });
  document.addEventListener('input', e => { const q = e.target; if(!q.matches || !q.matches('[data-trnq]')) return; const f = q.closest('.rg-f'), box = f.querySelector('.trn-r'), s0 = toEn(q.value.trim()).toLowerCase();
    if(!s0){ box.hidden = true; return; } let have = []; try{ have = JSON.parse(f.querySelector('input[type=hidden][data-rgf]').value || '[]').map(x => x.id); }catch(er){}
    const R = trnDesignDocs().filter(d => have.indexOf(d.id) === -1 && (toEn(d.c + ' ' + d.t + ' ' + d.d).toLowerCase().indexOf(s0) !== -1)).slice(0, 12);
    box.innerHTML = R.length ? R.map(d => '<button type="button" class="trn-o" data-trnadd="' + esc(d.id) + '"><b dir="ltr">' + esc(d.c || '—') + '</b><span>' + esc(d.t) + '</span><small>' + esc([d.r !== '' ? 'Rev ' + toFa(d.r) : '', d.s].filter(Boolean).join(' · ')) + '</small></button>').join('') : '<small class="rg-h">سندی پیدا نشد.</small>'; box.hidden = false; });
  function regFieldHtml(F, o, ro){
    const v = o[F.k] == null ? '' : o[F.k], dis = ro ? ' disabled' : '', da = 'data-rgf="' + F.k + '"';
    const lab = '<u>' + F.t + (F.req ? ' <i>*</i>' : '') + '</u>';
    /* گزینه‌های کوتاه به‌صورت تراشه (یک انتخاب)، رشته با کارت و زیرشاخه، و فهرست اسناد کدشده */
    if(F.type === 'chips'){ const L = F.opts(o); return '<div class="rg-f w2 rg-chips2">' + lab + '<input type="hidden" ' + da + ' value="' + esc(v) + '"><div class="dsp-cs">' + L.map(x => { const c = F.code ? F.code(x) : ''; return '<button type="button" class="dsp-c' + (x === v ? ' on' : '') + '" data-rgchip="' + esc(x) + '"' + dis + '>' + esc(x) + (c ? '<i dir="ltr">' + esc(c) + '</i>' : '') + '</button>'; }).join('') + '</div></div>'; }
    if(F.type === 'disc') return '<div class="rg-f w2 rg-disc">' + lab + '<input type="hidden" ' + da + ' value="' + esc(v) + '">' + (window.dspDiscOne ? window.dspDiscOne(v, ro) : '') + '</div>';
    if(F.type === 'docs'){ const L = Array.isArray(v) ? v : []; return '<div class="rg-f w2 rg-docs">' + lab + '<input type="hidden" ' + da + ' value="' + esc(JSON.stringify(L)) + '"><div class="trn-l">' + trnDocsHtml(L, ro) + '</div>'
      + (ro ? '' : '<label class="trn-q"><input type="search" data-trnq placeholder="جست‌وجوی کد یا عنوان سند طراحی…" autocomplete="off"></label><div class="trn-r" hidden></div>') + '</div>'; }
    if(F.type === 'sel') return '<label class="rg-f">' + lab + '<select ' + da + dis + '><option value="">انتخاب…</option>' + F.opts(o).map(x => '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label>';
    if(F.type === 'floor') return '<label class="rg-f">' + lab + '<select ' + da + dis + '><option value="">انتخاب…</option>' + regFloors().map(([fk, fl]) => '<option value="' + esc(fk) + '"' + (fk === v ? ' selected' : '') + '>' + esc(fl) + '</option>').join('') + '</select></label>';
    if(F.type === 'unit') return '<label class="rg-f">' + lab + '<select ' + da + dis + '><option value="">انتخاب…</option>' + regUnits().map(([u, l]) => '<option value="' + esc(u) + '"' + (u === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select></label>';
    if(F.type === 'area') return '<label class="rg-f w2">' + lab + '<textarea rows="2" ' + da + dis + '>' + esc(v) + '</textarea></label>';
    if(F.type === 'bool') return '<label class="rg-f rg-bool"><input type="checkbox" ' + da + (v ? ' checked' : '') + dis + '><span>' + F.t + '</span></label>';
    if(F.type === 'checks'){ const L = F.opts(o); if(!L.length) return '<div class="rg-f w2 rg-chk">' + lab + '<small class="rg-h">اول نوع کار را انتخاب کنید.</small></div>';
      const C = v || {}; return '<div class="rg-f w2 rg-chk">' + lab + '<div class="rg-cl">' + L.map(x => '<label class="' + (C[x] ? 'on' : '') + '"><input type="checkbox" data-rgck="' + esc(x) + '"' + (C[x] ? ' checked' : '') + dis + '><i></i><span>' + esc(x) + '</span></label>').join('') + '</div></div>'; }
    if(F.type === 'photo') return '<div class="rg-f rg-ph">' + lab + (v ? '<img data-fximg="' + esc(v) + '" alt="">' : '') + (ro ? '' : '<button type="button" class="mini" data-rgph="' + F.k + '">' + (v ? 'عوض کردن عکس' : '+ عکس') + '</button>') + '</div>';
    if(F.type === 'sign') return '<div class="rg-f rg-sg">' + lab + (v ? '<img data-fximg="' + esc(v) + '" alt="" class="rg-sgi">' : (ro ? '<small class="rg-h">امضا نشده</small>' : '<canvas class="rg-pad" data-rgsg="' + F.k + '" width="520" height="160"></canvas><span class="rg-sgt"><button type="button" class="mini" data-rgsgc="' + F.k + '">پاک کردن</button><small>با انگشت یا موس امضا کنید</small></span>')) + '</div>';
    const ty = F.type === 'num' ? 'inputmode="decimal"' + (F.ph && F.ph(o) ? ' placeholder="' + esc(F.ph(o)) + '"' : '') : F.type === 'date' ? 'placeholder="۱۴۰۵/۰۸/۱۵"' : '';
    const lst = F.type === 'ctr' ? ' list="contractorList"' : F.type === 'prc' ? ' list="rgPrList"' : F.list ? ' list="' + F.list + '"' : '';
    return '<label class="rg-f' + (F.w === 2 ? ' w2' : '') + '">' + lab + '<input type="text" ' + da + ' ' + ty + lst + ' value="' + esc(F.type === 'date' ? toFa(v) : v) + '"' + dis + '></label>';
  }
  function regRead(m, o){
    const R = REGS[RG.k];
    R.f.forEach(F => { if(F.type === 'checks'){ const C = {}; m.querySelectorAll('[data-rgck]').forEach(x => { if(x.checked) C[x.dataset.rgck] = 1; }); o[F.k] = C; return; }
      if(F.type === 'photo' || F.type === 'sign') return;
      const el = m.querySelector('[data-rgf="' + F.k + '"]'); if(!el) return;
      if(F.type === 'docs'){ try{ o[F.k] = JSON.parse(el.value || '[]') || []; }catch(e){ o[F.k] = []; } return; }
      if(F.type === 'bool'){ o[F.k] = el.checked ? 1 : 0; return; }
      let v = String(el.value || '').trim(); if(F.type === 'date') v = normDate(v) || ''; if(F.type === 'num') v = toEn(v).replace(/[^\d.]/g, ''); o[F.k] = v; });
    return o;
  }
  function regPaint(){
    const m = document.getElementById('regM'); if(!m) return; const R = REGS[RG.k], B = m.querySelector('.fx-bd');
    const all = regList(RG.k), q = RG.q.toLowerCase();
    const L = all.filter(x => (!RG.st || x.o.st === RG.st) && (!RG.fl || x.o.fl === RG.fl) && (!q || JSON.stringify(x.o).toLowerCase().indexOf(q) !== -1));
    const cnt = k => all.filter(x => x.o.st === k).length;
    let h = (R.top && !RG.draft ? R.top() : '') + '<div class="rg-tools"><label class="la-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="search" data-rgq placeholder="جست‌وجو…" value="' + esc(RG.q) + '"></label>'
      + (R.f.some(F => F.k === 'fl') ? '<select data-rgfl><option value="">همهٔ طبقات</option>' + regFloors().map(([k, l]) => '<option value="' + esc(k) + '"' + (RG.fl === k ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select>' : '')
      + (R.canNew() ? '<button type="button" class="mini go" data-rgnew>+ ثبت تازه</button>' : '') + '</div>'
      + '<div class="rg-chips"><button type="button" class="' + (!RG.st ? 'on' : '') + '" data-rgst="">همه <em>' + toFa(all.length) + '</em></button>' + R.st.map(([k, t, c]) => '<button type="button" class="' + (RG.st === k ? 'on ' : '') + c + '" data-rgst="' + k + '">' + t + ' <em>' + toFa(cnt(k)) + '</em></button>').join('') + '</div>'
      + (R.sum ? (function(){ const t = R.sum(all.filter(x => x.o.st !== 'closed')); return t ? '<div class="rg-sum">' + esc(t) + '</div>' : ''; })() : '');
    if(RG.draft){ const o = RG.draft;
      h += '<div class="rg-form"><div class="rg-fh"><b>' + (o.__id ? 'ویرایش ' : 'ثبت ') + R.t + '</b><button type="button" class="mini" data-rgcancel>انصراف</button></div><div class="rg-grid">' + R.f.map(F => regFieldHtml(F, o, false)).join('') + '</div>'
        + '<div class="rg-fa"><button type="button" class="mini go" data-rgsave>ذخیره</button></div></div>';
    }
    h += L.length ? '<div class="rg-list">' + L.map(x => { const st = R.st.find(s => s[0] === x.o.st) || R.st[0], w = R.warn(x.o), op = RG.open === x.id;
        return '<div class="rg-it' + (op ? ' open' : '') + '"><button type="button" class="rg-row" data-rgop="' + esc(x.id) + '"><span class="rg-no"' + (x.o.code ? ' dir="ltr" title="' + esc(x.o.code) + '"' : '') + '>' + esc(x.o.code || toFa(x.o.no || '')) + '</span><span class="rg-tx"><b>' + esc(x.o.item || x.o.desc || (x.o.u ? spUnitLb(x.o.u) : '') || R.t) + '</b><small>' + esc(R.line(x.o)) + '</small>' + (w ? '<em class="rg-w">' + esc(w) + '</em>' : '') + '</span><span class="rg-st ' + st[2] + '">' + st[1] + '</span></button>'
          + (op ? regDetail(x) : '') + '</div>'; }).join('') + '</div>'
      : '<div class="fx-e">' + (all.length ? 'با این فیلتر موردی نیست.' : 'هنوز موردی ثبت نشده.') + '</div>';
    if(RG.k === 'dly'){ if(!RG.wxEl || RG.wxEl.__m !== m){ RG.wxEl = document.createElement('div'); RG.wxEl.className = 'rg-wx'; RG.wxEl.dataset.uikeep = '1'; RG.wxEl.__m = m; RG.wxEl.innerHTML = '<div class="fx-wait">در حال دریافت هوا…</div>'; if(window.wxOpen) window.wxOpen('wk', RG.wxEl); }
      h = '<h4 class="rg-wxh">رویدادهای تأخیر</h4>' + h; }
    uiView(B, h); if(RG.k === 'dly' && RG.wxEl && B.firstChild !== RG.wxEl) B.insertBefore(RG.wxEl, B.firstChild); fxImgFill(B); regPads(B);
  }
  function regDetail(x){
    const R = REGS[RG.k], o = x.o, whOn = RG.k === 'mrc' && !window.modIsOff('wh'), nx = (R.next[o.st] || []).filter(s => R.may(s) && !(whOn && s === 'wh') && !(/^M:/.test(x.id) && !(o.st === 'down' && s === 'done'))), ir = RG.k === 'itp' && qcCanInsp() && !window.modIsOff('qc') ? qcItpIr(x) : null;
    return '<div class="rg-dt"><div class="rg-grid ro">' + R.f.map(F => regFieldHtml(F, o, true)).join('') + '</div>'
      + '<div class="rg-log">' + (o.log || []).map(l => '<span>' + esc(toFa(l.d || '')) + ' · ' + esc(l.by || '') + ' · ' + esc((R.st.find(s => s[0] === l.st) || [0, l.st])[1]) + (l.n ? ' — ' + esc(l.n) : '') + '</span>').join('') + '</div>'
      + '<div class="rg-acts">' + (ir ? '<button type="button" class="mini go" data-rgir="' + esc(ir.no) + '">بازرسی ' + esc(ir.no) + '</button>' : '') + (ir ? [] : nx).map(s => { const S = R.st.find(y => y[0] === s); return '<button type="button" class="mini ' + (S[2] === 'bad' ? '' : 'go') + '" data-rgmv="' + esc(x.id) + '|' + s + '">' + S[1] + '</button>'; }).join('')
      + (whOn && whMgr() && mrcReady(x, wh.moves) ? '<button type="button" class="mini go" data-rgwh="' + esc(x.id) + '">رسید انبار</button>' : '')
      + ((o.by === fxMe() || isAdminUser()) && (R.edAny || o.st === R.st[0][0]) ? '<button type="button" class="mini" data-rged="' + esc(x.id) + '">ویرایش</button>' : '')
      + '<button type="button" class="mini" data-rgpdf="' + esc(x.id) + '">PDF</button></div></div>';
  }
  /* امضا روی بوم */
  function regPads(root){ root.querySelectorAll('canvas.rg-pad').forEach(cv => { if(cv.__on) return; cv.__on = 1; const ctx = cv.getContext('2d'); ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.strokeStyle = '#14171c'; let dn = false;
    const P = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.addEventListener('pointerdown', e => { dn = true; cv.setPointerCapture(e.pointerId); const [x, y] = P(e); ctx.beginPath(); ctx.moveTo(x, y); cv.__ink = 1; e.preventDefault(); });
    cv.addEventListener('pointermove', e => { if(!dn) return; const [x, y] = P(e); ctx.lineTo(x, y); ctx.stroke(); e.preventDefault(); });
    ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, () => { dn = false; }));
  }); }
  async function regSave(m){
    const R = REGS[RG.k], o = regRead(m, Object.assign({}, RG.draft));
    const missF = R.f.filter(F => F.req && (Array.isArray(o[F.k]) ? !o[F.k].length : !String(o[F.k] == null ? '' : o[F.k]).trim())), miss = missF.map(F => F.t);
    m.querySelectorAll('.rg-f.rg-miss').forEach(x => x.classList.remove('rg-miss'));
    if(miss.length){
      /* خانه‌های خالی در خود فرم قرمز می‌شوند و فرم به اولی می‌رود؛ با پر کردن، قرمزی می‌رود */
      let first = null; missF.forEach(F => { const el = m.querySelector('[data-rgf="' + F.k + '"]'); const f = el && el.closest('.rg-f'); if(f){ f.classList.add('rg-miss'); first = first || f;
        const off = () => { f.classList.remove('rg-miss'); }; el.addEventListener('input', off, {once: true}); el.addEventListener('change', off, {once: true}); } });
      if(first){ try{ first.scrollIntoView({block: 'center', behavior: 'smooth'}); const i = first.querySelector('input, select, textarea'); i && i.focus({preventScroll: true}); }catch(e){} }
      try{ shrToast('این‌ها را پر کنید: ' + miss.join('، ')); }catch(e){ showDialog('warn', 'اطلاعات ناقص', 'این‌ها را پر کنید: ' + miss.join('، ')); }
      return; }
    /* امضاها به عکس */
    for(const cv of m.querySelectorAll('canvas.rg-pad')){ if(!cv.__ink) continue; const blob = await new Promise(r => cv.toBlob(r, 'image/png')); if(!blob) continue;
      const f = new File([blob], 'sign-' + cv.dataset.rgsg + '.png', {type: 'image/png'}); try{ o[cv.dataset.rgsg] = await uploadS3Any(f, null, 'sign'); }catch(e){ showDialog('err', 'امضا ذخیره نشد', friendlyErr(e)); return; } }
    const id = o.__id || fxId(), isNew = !o.__id; delete o.__id;
    if(R.put){ try{ const nid = await R.put(id, o, isNew); if(nid){ RG.draft = null; RG.open = nid; regPaint(); return; } }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); return; } }
    if(!o.no){ const n = regList(RG.k).reduce((mx, x) => Math.max(mx, parseInt(toEn(String(x.o.no || '')).replace(/\D/g, ''), 10) || 0), 0); o.no = R.pre + '-' + String(n + 1).padStart(3, '0'); }
    /* کدینگ: سابمیتال و RFI کد کامل پروژه می‌گیرند (دیسیپلین، شماره، ویرایش) */
    try{ const dk = {smt: 'sub', rfi: 'rfi', trn: 'trn'}[RG.k]; if(dk && window.dcBuild) o.code = window.dcBuild(dk, {DSC: window.dcCodeOfLb('dsc', o.disc || '') || window.dcCodeOfLb('dsc', window.dsDiscParent ? window.dsDiscParent(o.disc || '') : ''), NO: String(o.no || '').replace(/^[^0-9]*/, ''), REV: o.rev}); }catch(e){}
    if(!o.st){ o.st = R.st[0][0]; o.by = fxMe(); o.at = new Date().toISOString(); o.log = [{st: o.st, d: todayShamsi(), by: fxMe()}]; }
    try{ await fxPut(R.kind, id, o); RG.draft = null; RG.open = id; regPaint(); }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); }
  }
  async function regMove(id, st){
    const R = REGS[RG.k], x = regList(RG.k).find(y => y.id === id); if(!x) return;
    if(R.gate && st === 'done'){ const g = R.gate(x.o); if(g){ showDialog('warn', 'هنوز نمی‌شود', g); return; } }
    let note = '', ext = {}; const ak = R.ask && R.ask[st];
    if(ak){ const v = prompt(ak[1], x.o[ak[0]] || ''); if(v == null) { regPaint(); return; } note = v.trim(); if(note) ext[ak[0]] = note; if(ak[0] === 'ans' && !note){ showDialog('warn', 'پاسخ خالی است', 'متن پاسخ را بنویسید.'); regPaint(); return; } }
    else if(st === 'no' || st === 'rej' || st === 'cond'){ note = (prompt('علت / شرط (اختیاری):') || '').trim(); }
    if(RG.k === 'itp' && !window.modIsOff('qc')){ const o = x.o;
      try{ if(st === 'req'){ await qcSaveIr({itp: id, ctr: o.ctr, act: o.item, fl: o.fl ? floorLabel(o.fl) : '', loc: o.z, disc: '', when: o.date || todayShamsi(), tpl: (qcTplAll().find(t => matKey(o.item).indexOf(matKey(t.n)) !== -1) || {}).id || '', note: [o.pt, o.stg, o.crit ? 'معیار: ' + o.crit : '', o.test ? 'مدرک: ' + o.test : ''].filter(Boolean).join('\n')}); regPaint(); return; }
        const r = qcItpIr(x); if(r){ r.st = QC_ST[st === 'pass' ? 'ok' : 'rej']; r.insp = {by: fxMe(), d: todayShamsi(), res: [], note}; await whPatch(r.id, whPack(r, QC_IR_KEYS)); }
      }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); return; } }
    if(/^M:/.test(id)){ try{ await mcFix(id.slice(2)); regPaint(); }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); } return; }
    const o = Object.assign({}, x.o, ext, {st, log: (x.o.log || []).concat([{st, d: todayShamsi(), by: fxMe(), n: note}])});
    try{ await fxPut(R.kind, id, o); regPaint(); }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); }
  }
  function regPdf(id){
    const R = REGS[RG.k], x = regList(RG.k).find(y => y.id === id); if(!x) return; const o = x.o;
    const val = F => { const v = o[F.k]; if(F.type === 'checks') return (F.opts(o) || []).map(c => ((v || {})[c] ? '☑\uFE0E ' : '☐ ') + c).join('\n'); if(F.type === 'floor') return v ? floorLabel(v) : ''; if(F.type === 'unit') return v ? spUnitLb(v) : ''; if(F.type === 'bool') return v ? 'بله' : 'خیر'; if(F.type === 'date') return toFa(v || ''); if(F.type === 'photo' || F.type === 'sign') return v ? '(ثبت شده)' : '—'; return String(v == null ? '' : v); };
    rcPdf({title: R.t + ' ' + (o.code || toFa(o.no || '')), sub: (R.st.find(s => s[0] === o.st) || [0, ''])[1] + ' · ثبت: ' + (o.by || '') + (o.at ? ' · ' + toFa(String(o.at).slice(0, 10)) : ''), kpi: [],
      tables: [{t: 'مشخصات', head: ['عنوان', 'مقدار'], rows: R.f.filter(F => F.type !== 'photo' && F.type !== 'sign' && F.type !== 'docs').map(F => [F.t, val(F)])},
        ...(Array.isArray(o.docs) && o.docs.length ? [{t: 'فهرست اسناد', head: ['ردیف', 'کد سند', 'عنوان', 'ویرایش', 'وضعیت'], rows: o.docs.map((d, i) => [toFa(i + 1), d.c || '', d.t || '', d.r != null ? toFa(d.r) : '', d.s || ''])}] : []),
        {t: 'گردش', head: ['تاریخ', 'شخص', 'وضعیت', 'توضیح'], rows: (o.log || []).map(l => [toFa(l.d || ''), l.by || '', (R.st.find(s => s[0] === l.st) || [0, l.st])[1], l.n || ''])},
        ...(R.f.some(F => F.type === 'sign') ? [{t: 'امضاها', head: ['امضاکننده', 'وضعیت'], rows: R.f.filter(F => F.type === 'sign').map(F => [F.t, o[F.k] ? 'امضا شده' : '—'])}] : [])]});
  }
  async function regClick(e){
    const t = e.target, m = document.getElementById('regM'); if(!m) return;
    const st = t.closest('[data-rgst]'); if(st){ RG.st = st.dataset.rgst; regPaint(); return; }
    if(t.closest('[data-rgnew]')){ m.querySelector('.fx-bd').scrollTop = 0; RG.draft = {date: todayShamsi(), from: todayShamsi()}; if(RG.k === 'dly'){ try{ const c = await wxGet(); Object.assign(RG.draft, wxDraft(c)); }catch(e2){} } regPaint(); return; }
    if(t.closest('[data-rgcancel]')){ RG.draft = null; regPaint(); return; }
    if(t.closest('[data-rgsave]')){ const b = t.closest('[data-rgsave]'); b.disabled = true; try{ await regSave(m); }finally{ b.disabled = false; } return; }
    const ph = t.closest('[data-rgph]'); if(ph){ regRead(m, RG.draft); const f = await fxPick('image/*'); if(!f) return; ph.textContent = 'در حال بارگذاری…'; try{ RG.draft[ph.dataset.rgph] = await uploadS3Any(f, null, 'reg'); }catch(er){ showDialog('err', 'عکس بارگذاری نشد', friendlyErr(er)); } regPaint(); return; }
    const sc = t.closest('[data-rgsgc]'); if(sc){ const cv = m.querySelector('canvas[data-rgsg="' + sc.dataset.rgsgc + '"]'); if(cv){ cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); cv.__ink = 0; } return; }
    const op = t.closest('[data-rgop]'); if(op){ RG.open = RG.open === op.dataset.rgop ? '' : op.dataset.rgop; regPaint(); return; }
    const mv = t.closest('[data-rgmv]'); if(mv){ const [id, s] = mv.dataset.rgmv.split('|'); mv.disabled = true; await regMove(id, s); return; }
    const ed = t.closest('[data-rged]'); if(ed){ const x = regList(RG.k).find(y => y.id === ed.dataset.rged); if(x){ RG.draft = Object.assign({__id: x.id}, x.o); regPaint(); m.querySelector('.fx-bd').scrollTop = 0; } return; }
    const pd = t.closest('[data-rgpdf]'); if(pd){ regPdf(pd.dataset.rgpdf); return; }
    const qi = t.closest('[data-rgir]'); if(qi){ m.remove(); window.qcGo(qi.dataset.rgir); return; }
    const wb = t.closest('[data-rgwh]'); if(wb){ const x = regList('mrc').find(y => y.id === wb.dataset.rgwh); if(!x) return; m.remove();
      try{ await whReceive('mr|' + x.id, moneyNum(x.o.q), {date: x.o.date || todayShamsi(), from: x.o.sup || '', note: x.o.bill ? 'بارنامه ' + x.o.bill : ''}); }catch(er){ showDialog('err', 'انبار باز نشد', friendlyErr(er)); } return; }
  }
