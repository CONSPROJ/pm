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
    rcn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M7 20v-6M12 20V9M17 20V4"/><path d="M4 7l4-3 4 3"/></svg>',
    kpi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17a8 8 0 1116 0"/><path d="M12 17l4-5"/><path d="M4 20h16"/></svg>',
    mdr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8l4 4v11H8z"/><path d="M16 3v4h4"/><path d="M4 7v14h12"/><path d="M11 11h6M11 14.500h4"/></svg>',
    iss: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5M12 16h.01"/></svg>',
    mtg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3.5 19c.4-3.3 2.6-5 5.5-5s5.1 1.7 5.5 5"/><path d="M15 5.5a3 3 0 010 5.5M17 14.3c2 .6 3.2 2.2 3.5 4.7"/></svg>',
    con: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5"/><path d="M12 12v9"/></svg>',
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
      warn: o => o.st === 'ok' && o.to && daysSince(o.to) > 0 ? 'مهلت مجوز گذشته؛ ببندید یا تمدید کنید' : (o.st === 'ok' && (PTW_CHK[o.type] || []).some(c => !(o.chk || {})[c]) ? 'همهٔ پیش‌نیازها تیک نخورده' : ''),
      canNew: () => regCan('reg.ptw'), apv: {st: ['req'], ok: () => regCanHse(), s: o => [o.type, o.fl ? floorLabel(o.fl) : '', o.ctr].filter(Boolean).join(' · ')}},
    mrc: {kind: 'کنترل ورود مصالح', t: 'کنترل ورود مصالح', sub: 'بارنامه با عکس، تطبیق با درخواست خرید، بازرسی کیفیت و ثبت در انبار', c: '#b07f12', pre: 'MR',
      f: [{k: 'date', t: 'تاریخ ورود', type: 'date', req: 1}, {k: 'item', t: 'مصالح / کالا', type: 'text', req: 1, w: 2, list: 'rgMatList'}, {k: 'q', t: 'مقدار', type: 'num', req: 1}, {k: 'u', t: 'واحد', type: 'text', list: 'rgUnitList'},
        {k: 'sup', t: 'تأمین‌کننده', type: 'text'}, {k: 'bill', t: 'شمارهٔ بارنامه / فاکتور', type: 'text'}, {k: 'pr', t: 'کد درخواست خرید', type: 'prc'}, {k: 'fl', t: 'محل مصرف', type: 'floor'},
        {k: 'insp', t: 'بازرسی کیفیت لازم است', type: 'bool'}, {k: 'note', t: 'توضیح', type: 'area', w: 2}, {k: 'ph', t: 'عکس بارنامه یا بار', type: 'photo'}],
      st: [['in', 'رسیده', 'warn'], ['acc', 'پذیرفته', 'ok'], ['cond', 'پذیرش مشروط', 'warn'], ['rej', 'مرجوع', 'bad'], ['wh', 'ثبت در انبار', 'off']],
      next: {in: ['acc', 'cond', 'rej'], cond: ['acc', 'rej'], acc: ['wh']}, may: st => st === 'wh' ? regCan('reg.mrc') : regCanQc(),
      warn: o => o.insp && o.st === 'in' ? 'منتظر بازرسی کیفیت' : (o.st === 'acc' || o.st === 'cond') && !window.modIsOff('wh') ? 'منتظر رسید انبار' : '', canNew: () => regCan('reg.mrc'), apv: {st: ['in', 'cond'], ok: () => regCanQc(), s: o => [o.q ? toFa(o.q) + ' ' + (o.u || '') : '', o.sup].filter(Boolean).join(' · ')},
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
      warn: o => { const n = (function(){ try{ return fxSnagCount(o.u); }catch(e){ return null; } })(); const miss = HOV_CHK.filter(c => !(o.chk || {})[c]).length; return [n ? toFa(n) + (o.st === 'done' ? ' مورد باز پس از تحویل' : ' ایراد باز در این واحد') : '', o.st !== 'done' && miss ? toFa(miss) + ' مورد چک‌لیست مانده' : ''].filter(Boolean).join(' · '); },
      canNew: () => regCan('reg.hov'), gate: o => { const n = (function(){ try{ return fxSnagCount(o.u); }catch(e){ return 0; } })(); if(n) return toFa(n) + ' ایراد باز دارد؛ اول در «ایرادهای واحد» بسته شود.'; if(!o.sgo || !o.sgc) return 'هر دو امضا لازم است.'; return ''; }},
    con: {kind: 'بتن‌ریزی', t: 'بتن و آزمایش', sub: 'هر بتن‌ریزی با نمونه‌هایش؛ موعد آزمایش ۷ و ۲۸ روزه، نتیجه در برابر رده و تکلیف بتن ضعیف', c: '#5a6577', pre: 'CP',
      f: [{k: 'item', t: 'عضو (سقف، ستون، دیوار…)', type: 'text', req: 1, list: 'rgConList'}, {k: 'fl', t: 'طبقه', type: 'floor'}, {k: 'z', t: 'محل / محور', type: 'text'}, {k: 'date', t: 'تاریخ بتن‌ریزی', type: 'date', req: 1},
        {k: 'g', t: 'ردهٔ بتن', type: 'chips', opts: () => CON_GR, req: 1}, {k: 'v', t: 'حجم (متر مکعب)', type: 'num'}, {k: 'n', t: 'تعداد نمونه', type: 'num'}, {k: 'sup', t: 'تأمین‌کنندهٔ بتن', type: 'ctr'},
        {k: 'slp', t: 'اسلامپ (سانتی‌متر)', type: 'num'}, {k: 'lab', t: 'آزمایشگاه', type: 'text'}, {k: 'note', t: 'توضیح', type: 'area', w: 2}, {k: 'ph', t: 'عکس', type: 'photo'},
        {k: 'r7', t: 'مقاومت ۷ روزه (مگاپاسکال)', type: 'num', late: 1}, {k: 'r28', t: 'مقاومت ۲۸ روزه (مگاپاسکال)', type: 'num', late: 1}, {k: 'fix', t: 'تصمیم برای بتن زیر رده', type: 'text', late: 1}, {k: 'lab7', t: 'برگهٔ ۷ روزه', type: 'photo', late: 1}, {k: 'lab28', t: 'برگهٔ ۲۸ روزه', type: 'photo', late: 1}],
      st: [['cure', 'نمونه گرفته شد', 'off'], ['t7', '۷ روزه ثبت شد', 'off'], ['ok', 'قبول', 'ok'], ['low', 'زیر رده', 'bad'], ['fix', 'تعیین تکلیف شد', 'off']],
      next: {cure: ['t7', 'ok'], t7: ['ok'], low: ['fix']}, may: () => true, canNew: () => true, edAny: 1, delAny: 1, edBy: () => regCanQc(), rows: () => conRows(), norm: conNorm, warm: () => regCan('reg.itp') || regCanQc(),
      warn: o => o.st === 'low' ? 'میانگین ۲۸ روزه ' + toFa(o.r28) + ' از ' + toFa(fckOf(o.g)) + ' مگاپاسکال' : o.st === 't7' && conWeak(o) ? 'نتیجهٔ ۷ روزه ضعیف است: ' + toFa(o.r7) + ' از ' + toFa(fckOf(o.g)) + ' مگاپاسکال' : '',
      blank: () => ({g: (regList('con')[0] || {o: {}}).o.g || 'C30'}), open: () => dlFill('rgConList', ['فونداسیون', 'دیوار حائل', 'ستون', 'دیوار برشی', 'تیر', 'سقف', 'پله', 'رمپ']),
      /* اصلاح نتیجه یا رده در فرم، وضعیت را هم از نو می‌سنجد */
      calc: (o, p) => { ['7', '28'].forEach(k => { if(rgNum(o['r' + k]) !== rgNum(p['r' + k])) o['s' + k] = ''; }); const s = conRes(o, rgNum(o.r28)); return o.st === 'fix' && s === 'low' ? 'fix' : s; },
      apv: {st: ['cure', 't7', 'low'], ok: () => regCanQc(), skip: x => regEval('con', x).g !== 'act', s: o => o.st === 'low' ? 'زیر رده؛ تصمیم لازم است' : 'آزمایش ' + toFa(conNext(o)) + ' روزه', hot: o => o.st === 'low'}},
    rfi: {kind: 'درخواست اطلاعات فنی', t: 'درخواست اطلاعات فنی (RFI)', sub: 'سؤال فنی از مشاور و طراح با مهلت پاسخ؛ پاسخ، اثر بر زمان و هزینه و سابقه', c: '#3b6ea5', pre: 'RFI',
      f: [{k: 'item', t: 'موضوع', type: 'text', req: 1, w: 2}, {k: 'disc', t: 'رشته', type: 'disc', req: 1}, {k: 'fl', t: 'طبقه / محل', type: 'floor'}, {k: 'ctr', t: 'درخواست‌دهنده (پیمانکار)', type: 'ctr'},
        {k: 'to', t: 'ارجاع به (مشاور / طراح)', type: 'text', req: 1}, {k: 'due', t: 'مهلت پاسخ', type: 'date', req: 1}, {k: 'desc', t: 'شرح سؤال', type: 'area', req: 1, w: 2}, {k: 'ref', t: 'نقشه / مدرک مرجع', type: 'text'},
        {k: 'ph', t: 'عکس یا بُرش نقشه', type: 'photo'}, {k: 'ans', t: 'پاسخ', type: 'area', w: 2, late: 1}, {k: 'imp', t: 'اثر پاسخ', type: 'chips', late: 1, opts: () => ['ندارد', 'زمان', 'هزینه', 'زمان و هزینه']}],
      st: [['open', 'منتظر پاسخ', 'warn'], ['ans', 'پاسخ داده شد', 'ok'], ['closed', 'بسته شد', 'off']],
      next: {open: ['ans'], ans: ['closed', 'open']}, may: st => st === 'ans' ? regCan('reg.rfi.ok') : regCan('reg.rfi'),
      warn: o => o.st === 'open' && o.due && daysSince(o.due) > 0 ? toFa(daysSince(o.due)) + ' روز از مهلت پاسخ گذشته' : '', canNew: () => regCan('reg.rfi'),
      apv: {st: ['open'], ok: () => regCan('reg.rfi.ok'), s: o => [o.disc, o.due ? 'مهلت ' + toFa(o.due) : ''].filter(Boolean).join(' · '), hot: o => o.due && daysSince(o.due) > 0}},
    trn: {kind: 'ترنسمیتال', t: 'ترنسمیتال (Transmittal)', sub: 'بستهٔ ارسال رسمی اسناد کدشده: گیرنده، هدف ارسال، فهرست اسناد با ویرایش و وضعیت، رسید و پاسخ', c: '#3d6f9f', pre: 'TRN', edAny: false,
      f: [{k: 'to', t: 'گیرنده (شرکت / طرف)', type: 'text', req: 1, list: 'contractorList'}, {k: 'att', t: 'به توجه', type: 'text'}, {k: 'pur', t: 'هدف ارسال', type: 'chips', req: 1, opts: () => TRN_PUR.map(x => x[1]), code: v => (TRN_PUR.find(x => x[1] === v) || [''])[0]},
        {k: 'date', t: 'تاریخ ارسال', type: 'date', req: 1}, {k: 'due', t: 'مهلت پاسخ', type: 'date'}, {k: 'via', t: 'روش ارسال', type: 'chips', opts: () => ['سامانه', 'ایمیل', 'دستی', 'پست']},
        {k: 'docs', t: 'اسناد این بسته', type: 'docs', req: 1, w: 2}, {k: 'note', t: 'توضیح / نامهٔ همراه', type: 'area', w: 2}, {k: 'ph', t: 'فایل یا رسید امضاشده', type: 'photo'}],
      st: [['sent', 'ارسال شد', 'warn'], ['rcv', 'دریافت شد', 'warn'], ['rsp', 'پاسخ داده شد', 'ok'], ['closed', 'بسته شد', 'off']],
      next: {sent: ['rcv'], rcv: ['rsp', 'closed'], rsp: ['closed']}, may: () => regCan('reg.trn'),
      warn: o => o.st === 'sent' && o.due && daysSince(o.due) > 0 ? 'مهلت پاسخ گذشته و رسید ثبت نشده' : '', canNew: () => regCan('reg.trn')},
    smt: {kind: 'ارسال مدارک فنی', t: 'ارسال مدارک (Submittal)', sub: 'نقشهٔ کارگاهی، نمونهٔ مصالح، کاتالوگ و روش اجرا؛ تأیید A/B/C و ویرایش‌ها', c: '#5a6fb0', pre: 'SUB',
      f: [{k: 'item', t: 'عنوان مدرک / نمونه', type: 'text', req: 1, w: 2}, {k: 'tp', t: 'نوع', type: 'chips', opts: () => ['نقشهٔ کارگاهی', 'نمونهٔ مصالح', 'کاتالوگ / مشخصات فنی', 'روش اجرا', 'دفترچهٔ محاسبات', 'برنامهٔ زمانی', 'سایر'], req: 1},
        {k: 'disc', t: 'رشته', type: 'disc'}, {k: 'ctr', t: 'ارسال‌کننده (پیمانکار)', type: 'ctr', req: 1}, {k: 'rev', t: 'ویرایش', type: 'num'}, {k: 'due', t: 'مهلت بررسی', type: 'date'},
        {k: 'fl', t: 'محل مصرف', type: 'floor'}, {k: 'desc', t: 'توضیح', type: 'area', w: 2}, {k: 'ph', t: 'فایل یا عکس', type: 'photo'}],
      st: [['sub', 'ارسال شده', 'warn'], ['A', 'A — تأیید', 'ok'], ['B', 'B — تأیید با اصلاحات', 'warn'], ['C', 'C — رد، ارسال مجدد', 'bad']],
      next: {sub: ['A', 'B', 'C'], B: ['A', 'C'], C: ['sub']}, may: st => st === 'sub' ? regCan('reg.smt') : regCanQc(),
      warn: o => o.st === 'sub' && o.due && daysSince(o.due) > 0 ? 'مهلت بررسی گذشته' : '', canNew: () => regCan('reg.smt'),
      apv: {st: ['sub'], ok: () => regCanQc(), s: o => [o.tp, o.ctr].filter(Boolean).join(' · '), hot: o => o.due && daysSince(o.due) > 0}},
    itp: {kind: 'بازرسی و آزمون', t: 'طرح بازرسی و آزمون (ITP)', sub: 'نقطه‌های توقف و نظارت هر فعالیت؛ درخواست بازرسی، قبول یا رد با معیار پذیرش', c: '#2f7d6b', pre: 'ITP',
      f: [{k: 'item', t: 'فعالیت / مرحله', type: 'text', req: 1, w: 2}, {k: 'fl', t: 'طبقه', type: 'floor', req: 1}, {k: 'z', t: 'محل دقیق', type: 'text'}, {k: 'ctr', t: 'پیمانکار', type: 'ctr', req: 1},
        {k: 'pt', t: 'نوع نقطه', type: 'sel', opts: () => ['H — نقطهٔ توقف (بدون تأیید ادامه ممنوع)', 'W — نقطهٔ نظارت', 'R — بازبینی مدارک'], req: 1}, {k: 'stg', t: 'زمان بازرسی', type: 'sel', opts: () => ['قبل از اجرا', 'حین اجرا', 'پس از اجرا']},
        {k: 'date', t: 'تاریخ بازرسی', type: 'date'}, {k: 'crit', t: 'معیار پذیرش / استاندارد', type: 'area', w: 2}, {k: 'test', t: 'آزمون یا مدرک لازم', type: 'text', w: 2}, {k: 'ph', t: 'عکس', type: 'photo'}],
      st: [['plan', 'برنامه‌ریزی شده', 'off'], ['req', 'درخواست بازرسی', 'warn'], ['pass', 'قبول', 'ok'], ['fail', 'رد', 'bad']],
      /* درخواست بازرسی در «کنترل کیفیت» ساخته می‌شود و نتیجه از همان بازرسی برمی‌گردد (quality: qcSaveIr) */
      also: f => window.modIsOff('qc') ? null : qcLoad(f), next: {plan: ['req'], req: ['pass', 'fail'], fail: ['req']}, may: st => st === 'req' ? regCan('reg.itp') : regCanQc(),
      warn: o => o.st === 'req' && /^H/.test(o.pt || '') ? 'نقطهٔ توقف: تا تأیید، کار ادامه پیدا نکند' : '', canNew: () => regCan('reg.itp'),
      apv: {st: ['req'], ok: () => regCanQc(), skip: x => qcCanInsp() && !!qcItpIr(x), s: o => [o.fl ? floorLabel(o.fl) : '', o.ctr].filter(Boolean).join(' · '), hot: o => /^H/.test(o.pt || '')}},
    rsk: {sort: (a, b) => ((b.o.st === 'closed' ? -1 : regScore(b.o)) - (a.o.st === 'closed' ? -1 : regScore(a.o))), kind: 'ثبت ریسک', t: 'ثبت ریسک', sub: 'احتمال × اثر، مسئول، اقدام کاهشی و پیگیری؛ ریسک‌های بالا جدا دیده می‌شوند', c: '#b5523b', pre: 'RSK',
      f: [{k: 'item', t: 'شرح ریسک', type: 'text', req: 1, w: 2}, {k: 'cat', t: 'دسته', type: 'sel', opts: () => ['ایمنی', 'زمان', 'هزینه', 'کیفیت', 'قراردادی و حقوقی', 'تأمین مصالح', 'نیروی کار', 'محیطی و آب‌وهوا', 'فنی و طراحی'], req: 1},
        {k: 'p', t: 'احتمال (۱ تا ۵)', type: 'sel', opts: () => REG_15, req: 1}, {k: 'i', t: 'اثر (۱ تا ۵)', type: 'sel', opts: () => REG_15, req: 1}, {k: 'own', t: 'مسئول پیگیری', type: 'text', req: 1}, {k: 'due', t: 'تاریخ بازبینی', type: 'date'},
        {k: 'trg', t: 'نشانهٔ هشدار', type: 'text', w: 2}, {k: 'resp', t: 'اقدام کاهشی / پاسخ', type: 'area', w: 2}],
      st: [['open', 'فعال', 'warn'], ['mit', 'در حال کاهش', 'warn'], ['hit', 'رخ داد', 'bad'], ['closed', 'بسته شد', 'off']],
      next: {open: ['mit', 'hit', 'closed'], mit: ['closed', 'hit', 'open'], hit: ['closed']}, may: () => regCan('reg.rsk'),
      warn: o => (o.st === 'open' || o.st === 'mit') && regScore(o) >= 15 ? 'ریسک بالا' + (o.resp ? '' : ' — اقدام کاهشی ثبت نشده') : (o.st !== 'closed' && o.due && daysSince(o.due) > 0 ? 'زمان بازبینی گذشته' : ''), canNew: () => regCan('reg.rsk')},
    dly: {kind: 'تأخیر و آب‌وهوا', t: 'هوا و تأخیرات', sub: 'روزهای توقف، علت تأخیر و وضع هوا؛ پایهٔ ادعای تمدید مدت قرارداد', c: '#4f7fa3', pre: 'DL',
      f: [{k: 'date', t: 'تاریخ', type: 'date', req: 1}, {k: 'item', t: 'شرح رویداد', type: 'text', req: 1, w: 2}, {k: 'cause', t: 'علت', type: 'sel', opts: () => ['آب‌وهوا', 'تأخیر کارفرما / پرداخت', 'تأخیر نقشه یا پاسخ فنی', 'تأمین مصالح', 'مجوز و ادارات', 'پیمانکار', 'نیروی کار', 'حادثه', 'سایر'], req: 1},
        {k: 'wx', t: 'وضع هوا', type: 'sel', opts: () => ['صاف', 'ابری', 'باران', 'برف', 'باد شدید', 'گرمای شدید', 'یخبندان', 'گرد و خاک']}, {k: 'tmin', t: 'دمای کمینه', type: 'num'}, {k: 'tmax', t: 'دمای بیشینه', type: 'num'},
        {k: 'hrs', t: 'ساعت توقف کار', type: 'num'}, {k: 'days', t: 'روز تأخیر مؤثر', type: 'num'}, {k: 'ctr', t: 'پیمانکار درگیر', type: 'ctr'}, {k: 'fl', t: 'طبقه', type: 'floor'},
        {k: 'note', t: 'توضیح و مستند', type: 'area', w: 2}, {k: 'ph', t: 'عکس', type: 'photo'}],
      st: [['rec', 'ثبت شده', 'off'], ['claim', 'درخواست تمدید', 'warn'], ['ok', 'تمدید پذیرفته', 'ok'], ['no', 'تمدید رد شد', 'bad']],
      next: {rec: ['claim'], claim: ['ok', 'no']}, may: st => st === 'claim' ? regCan('reg.dly') : regCan('reg.dly.ok'),
      warn: () => '', canNew: () => regCan('reg.dly'),
      apv: {st: ['claim'], ok: () => regCan('reg.dly.ok'), s: o => [o.cause, o.days ? toFa(o.days) + ' روز' : ''].filter(Boolean).join(' · ')}},
    cc: {sort: (a, b) => String(a.o.code || '').localeCompare(String(b.o.code || ''), 'fa', {numeric: true}), kind: 'کد هزینه', t: 'کدهای هزینه و بودجه', sub: 'ساختار هزینه (WBS هزینه)، بودجهٔ هر کد، تعهد قراردادها و هزینهٔ واقعی', c: '#8a6a1f', pre: 'CC',
      f: [{k: 'code', t: 'کد', type: 'text', req: 1}, {k: 'item', t: 'شرح', type: 'text', req: 1}, {k: 'grp', t: 'سرفصل', type: 'sel', opts: () => ['تجهیز و بالاسری', 'گود و فونداسیون', 'اسکلت', 'سفت‌کاری', 'تأسیسات مکانیکی', 'تأسیسات الکتریکال', 'نما', 'نازک‌کاری', 'محوطه', 'طراحی و نظارت', 'عوارض و مجوز', 'سایر'], req: 1},
        {k: 'bud', t: 'بودجه (تومان)', type: 'num', req: 1}, {k: 'com', t: 'تعهد شده / قرارداد (تومان)', type: 'num', ph: o => ccPh(o, 'com')}, {k: 'act', t: 'هزینهٔ واقعی تاکنون (تومان)', type: 'num', ph: o => ccPh(o, 'act')}, {k: 'ctr', t: 'پیمانکار / تأمین‌کننده', type: 'ctr'}, {k: 'note', t: 'توضیح', type: 'area', w: 2}],
      st: [['act', 'فعال', 'ok'], ['closed', 'بسته شد', 'off']], next: {act: ['closed'], closed: ['act']}, may: () => regCan('reg.cc'), edAny: 1,
      /* تعهد و واقعی خالی از قرارداد و پرداخت‌های طرف همین کد می‌آید (machinery-and-budget: ccEff) */
      also: () => ccLoad(), rows: norm => norm ? ccEff().map(x => ({id: x.id, o: Object.assign({}, x.o, {bud: x.v.bud, com: x.v.com, act: x.v.act})})) : fxC.get(REGS.cc.kind) || [],
      warn: o => { const {bud: b, com: c, act: a} = ccVal(o); return b && a > b ? 'هزینهٔ واقعی از بودجه گذشته' : b && c > b ? 'تعهد بیش از بودجه' : ''; }, canNew: () => regCan('reg.cc'),
      },
    mnt: {kind: 'نگهداری ماشین‌آلات', t: 'نگهداری ماشین‌آلات', sub: 'سرویس دوره‌ای، تعمیر، بازرسی ایمنی و سررسید بعدی هر دستگاه', c: '#6b5b3e', pre: 'EQ',
      f: [{k: 'item', t: 'دستگاه', type: 'text', req: 1, list: 'rgMcList'}, {k: 'code', t: 'پلاک / کد دستگاه', type: 'text'}, {k: 'tp', t: 'نوع کار', type: 'sel', opts: () => ['سرویس دوره‌ای', 'تعمیر', 'بازرسی ایمنی', 'معاینهٔ فنی / گواهی', 'تعویض قطعه'], req: 1},
        {k: 'ctr', t: 'مالک / پیمانکار', type: 'ctr'}, {k: 'date', t: 'تاریخ انجام', type: 'date', req: 1}, {k: 'nx', t: 'سررسید بعدی', type: 'date'}, {k: 'hrs', t: 'کارکرد (ساعت / کیلومتر)', type: 'num'}, {k: 'cost', t: 'هزینه (تومان)', type: 'num'},
        {k: 'note', t: 'شرح کار و قطعات', type: 'area', w: 2}, {k: 'ph', t: 'عکس یا گواهی', type: 'photo'}],
      st: [['done', 'انجام شد', 'ok'], ['down', 'از کار افتاده', 'bad'], ['wait', 'منتظر تعمیر', 'warn']], next: {done: ['down'], down: ['wait', 'done'], wait: ['done']}, may: () => regCan('reg.mnt'),
      warn: o => o.st === 'down' ? 'دستگاه از کار افتاده' : (!o.nx || mntDone(o) ? '' : daysSince(o.nx) > 0 ? 'سررسید سرویس گذشته' : (daysSince(o.nx) > -7 ? 'سررسید سرویس نزدیک است' : '')), canNew: () => regCan('reg.mnt'),
      rows: norm => mcMntRows(norm), also: f => mcLoad(f), put: (id, o, isNew) => mcMntPut(id, o, isNew), open: () => dlFill('rgMcList', mc.items.filter(i => !i.off).map(i => i.n + ' — ' + i.c)),
      fill: (k, o) => { if(k !== 'item') return null; const i = mcFind(o.item, ''); return i ? {item: i.n, code: i.c, ctr: i.owner || ''} : null; }},
    vnd: {kind: 'ارزیابی تأمین‌کننده', t: 'ارزیابی پیمانکار و تأمین‌کننده', sub: 'امتیاز کیفیت، زمان، ایمنی و همکاری در هر دوره؛ میانگین و رتبه', c: '#7a5bc4', pre: 'EV',
      f: [{k: 'item', t: 'نام پیمانکار / تأمین‌کننده', type: 'ctr', req: 1}, {k: 'tp', t: 'نقش', type: 'sel', opts: () => ['پیمانکار', 'تأمین‌کننده', 'مشاور'], req: 1}, {k: 'per', t: 'دوره (مثلاً پاییز ۱۴۰۵)', type: 'text', req: 1},
        {k: 'q', t: 'کیفیت', type: 'sel', opts: () => REG_15, req: 1}, {k: 't', t: 'زمان‌بندی', type: 'sel', opts: () => REG_15, req: 1}, {k: 's', t: 'ایمنی', type: 'sel', opts: () => REG_15, req: 1}, {k: 'c', t: 'همکاری و پاسخ‌گویی', type: 'sel', opts: () => REG_15, req: 1},
        {k: 'note', t: 'نقاط قوت و ضعف', type: 'area', w: 2}],
      st: [['ok', 'ثبت شد', 'ok']], next: {}, may: () => false,
      warn: o => regAvg(o) < 2.5 ? 'عملکرد ضعیف' : '', canNew: () => regCan('reg.vnd'),
      /* نمرهٔ پیشنهادی از داده‌های ثبت‌شده؛ فقط خانه‌های خالی پر می‌شوند و ارزیاب عوضشان می‌کند */
      open: () => kpiLoad(), fill: (k, o) => { if(k !== 'item' || !o.item) return null; const h = kpiHint(o.item), v = {}; ['q', 't', 's'].forEach(f => { if(h[f]) v[f] = REG_15[h[f] - 1]; }); if(Object.keys(v).length) try{ shrToast('نمرهٔ خانه‌های خالی از داده‌های ۳۰ روز اخیر پیشنهاد شد؛ بازبینی کنید'); }catch(e){} return v; }},
    /* سه دفتر زیر خودشان ثبت نمی‌شوند: ردیف‌هایشان از بار و انبار، از گزارش روزانه، و از اسناد طراحی ساخته می‌شود */
    rcn: {kind: RCN_K, t: 'مصرف مصالح', sub: 'رسیده منهای موجودی = مصرف واقعی؛ در برابر مقدار لازم طبق متره و پرت مجاز', c: '#9a6b12', pre: '',
      f: [{k: 'item', t: 'قلم', type: 'text', ro: 1}, {k: 'u', t: 'واحد', type: 'text', ro: 1}, {k: 'rec', t: 'رسیده', type: 'num', ro: 1}, {k: 'left', t: 'موجودی', type: 'num', ro: 1}, {k: 'use', t: 'مصرف واقعی', type: 'num', ro: 1}, {k: 'th', t: 'مقدار لازم طبق متره', type: 'num'}, {k: 'al', t: 'پرت مجاز (٪)', type: 'num', ph: () => '۵'},
        {k: 'stk', t: 'موجودی شمرده‌شده (اگر با انبار فرق دارد)', type: 'num', ph: o => o.auto == null ? '' : toFa(o.auto) + ' در انبار'}, {k: 'pct', t: 'پرت (٪)', type: 'num', ro: 1}, {k: 'last', t: 'آخرین رسید', type: 'date', ro: 1}],
      st: [['none', 'متره وارد نشده', 'off'], ['ok', 'در محدوده', 'ok'], ['near', 'نزدیک سقف متره', 'warn'], ['over', 'بیش از مجاز', 'bad']], next: {}, may: () => false, canNew: () => false, edAny: 1, edBy: () => regCan('reg.rcn'), load: () => rcnLoad(), rows: () => rcnRegRows(), put: (id, o) => rcnPut(id, o),
      warn: o => o.st === 'over' ? toFa(o.pct) + '٪ بیشتر از متره مصرف شده؛ مجاز ' + toFa(o.al || 5) + '٪' : o.st === 'near' ? 'از مقدار متره فقط ' + toFa(Math.max(0, Math.round((o.th - o.use) * 100) / 100)) + ' ' + o.u + ' مانده' : ''},
    kpi: {t: 'عملکرد پیمانکاران', sub: '۳۰ روز اخیر، از روی حضور، موعد کارها، بازرسی، ایمنی و موانعی که ثبت شده', c: '#b0631c', pre: '',
      f: [{k: 'item', t: 'پیمانکار', type: 'text'}, {k: 'sc', t: 'امتیاز', type: 'num', x: 1}, {k: 'dn', t: 'روز حضور', type: 'num', x: 1}, {k: 'md', t: 'نفر-روز', type: 'num'}, {k: 'open', t: 'کار باز', type: 'num', x: 1}, {k: 'late', t: 'کار عقب', type: 'num', x: 1}, {k: 'insp', t: 'بازرسی', type: 'num', x: 1}, {k: 'ncr', t: 'NCR باز', type: 'num', x: 1}, {k: 'hse', t: 'مورد ایمنی', type: 'num', x: 1}, {k: 'blk', t: 'مانع باز', type: 'num', x: 1}, {k: 'ev', t: 'ارزیابی دوره‌ای (از ۵)', type: 'num'}],
      st: [['ok', '', 'ok']], next: {}, may: () => false, canNew: () => false, ro: 1, load: () => kpiLoad(), rows: () => kpiRows(), warn: () => '', empty: 'در ۳۰ روز اخیر گزارشی از پیمانکاران نیست؛ با ثبت گزارش روزانه این فهرست خودش پر می‌شود.'},
    /* موردها در جای خودشان ثبت و بسته می‌شوند؛ این‌جا وضعیت (st) همان نوع مورد است (quality/issues.js) */
    iss: {t: 'ایرادها و موانع', sub: 'مانع، ایراد تحویل، ایراد روی نقشه، NCR و ایمنی؛ هر چه باز مانده در یک فهرست', c: '#c4553f', pre: '',
      f: [{k: 'item', t: 'شرح', type: 'text'}, {k: 'no', t: 'شماره یا نوع', type: 'text'}, {k: 'ctr', t: 'پیمانکار', type: 'ctr'}, {k: 'pl', t: 'محل', type: 'text'}, {k: 's', t: 'مربوط به', type: 'text'}, {k: 'date', t: 'تاریخ', type: 'date'}, {k: 'due', t: 'مهلت', type: 'date'}, {k: 'ag', t: 'روز باز بودن', type: 'num'}, {k: 'dly', t: 'تأخیر ثبت‌شده', type: 'text'}],
      st: [['tb', 'مانع', 'off'], ['snag', 'ایراد تحویل', 'off'], ['pin', 'ایراد روی نقشه', 'off'], ['ncr', 'NCR', 'off'], ['hse', 'ایمنی', 'off']], next: {}, may: () => false, canNew: () => false, ro: 1, load: f => issLoad(f), bad: () => iss.bad || fxBad.has(FX_SNAG) || fxBad.has(FX_PIN), rows: () => issRegRows(), sort: () => 0, tools: () => issTools(), click: t => issClick(t),
      warn: () => '', emptyT: 'مورد بازی نیست', empty: 'هر مانع، ایراد، NCR یا مورد ایمنی که باز باشد این‌جا دیده می‌شود.'},
    mtg: {kind: MTG_K, t: 'جلسات', sub: 'دستور جلسه را با پیشنهاد سامانه آماده کنید، مصوبات قبلی را پیگیری کنید و صورتجلسه را همین‌جا ثبت کنید', c: '#6d5bb5', pre: 'MT',
      f: [{k: 'item', t: 'موضوع جلسه', type: 'text', req: 1, w: 2, list: 'rgMtgList'}, {k: 'date', t: 'تاریخ', type: 'date', req: 1, x: 1}, {k: 'tm', t: 'ساعت', type: 'text', ph: () => '۱۰:۰۰', x: 1}, {k: 'pl', t: 'محل', type: 'text', list: 'rgMtgPl', x: 1}, {k: 'att', t: 'حاضران', type: 'att', x: 1}],
      st: [['plan', 'در برنامه', 'warn'], ['open', 'مصوبهٔ باز دارد', 'warn'], ['done', 'همه انجام شد', 'ok']], next: {}, may: () => false, canNew: () => mtgCan(), edBy: () => mtgCan(), also: f => Promise.all([ctrEnsureDocs(), loadTaskBlockers(f)]), rows: () => mtgRows(), sort: mtgSort, click: t => mtgClick(t), pdf: x => mtgPrint(x),
      warn: o => o.st === 'plan' && !(o.ag || []).length ? 'دستور جلسه خالی است' : '', blank: () => ({item: 'جلسهٔ هماهنگی هفتگی', ag: mtgStart()}), empty: 'جلسه را با تاریخ و حاضران ثبت کنید؛ مانع‌های باز و کارهای عقب خودشان در دستور جلسه می‌آیند.',
      open: () => { const H = mtgHeld(); dlFill('rgMtgList', Array.from(new Set(['جلسهٔ هماهنگی هفتگی', 'جلسه با کارفرما', 'جلسهٔ فنی'].concat(H.map(x => x.o.item)))).slice(0, 60)); dlFill('rgMtgPl', Array.from(new Set(['دفتر کارگاه', 'دفتر مرکزی', 'آنلاین'].concat((fxC.get(MTG_K) || []).map(x => x.o.pl).filter(Boolean))))); }},
    mdr: {kind: MDR_K, t: 'فهرست مدارک طراحی (MDR)', sub: 'برنامهٔ ارسال و تأیید هر مدرک در برابر آنچه واقعاً رسیده؛ وضعیت خودکار از «اسناد طراحی» می‌آید', c: '#5a4cb0', pre: '',
      f: [{k: 'code', t: 'کد مدرک', type: 'text', req: 1}, {k: 'item', t: 'عنوان', type: 'text'}, {k: 'disc', t: 'رشته', type: 'text', list: 'rgMdrDisc'}, {k: 'party', t: 'طراح', type: 'ctr'}, {k: 'pIssue', t: 'برنامهٔ ارسال', type: 'date'}, {k: 'pAppr', t: 'برنامهٔ تأیید', type: 'date'}, {k: 'w', t: 'وزن', type: 'num', ph: () => '۱'},
        {k: 'first', t: 'ارسال واقعی', type: 'date', ro: 1}, {k: 'apv', t: 'تأیید واقعی', type: 'date', ro: 1}, {k: 'rev', t: 'ویرایش', type: 'num', ro: 1}, {k: 'rc', t: 'کد پاسخ', type: 'text', ro: 1}, {k: 'pct', t: 'پیشرفت (٪)', type: 'num', ro: 1}],
      st: [['no', 'ارسال نشده', 'off'], ['run', 'در گردش', 'warn'], ['ok', 'تأیید شد', 'ok']], next: {}, may: () => false, canNew: () => mdrCan(), edAny: 1, delAny: 1, edBy: () => mdrCan(), also: () => ctrEnsureDocs(), rows: () => mdrRegRows(), sort: (a, b) => String(a.o.disc).localeCompare(String(b.o.disc), 'fa') || String(a.o.code).localeCompare(String(b.o.code)), put: (id, o, isNew) => mdrPut(id, o, isNew), warn: o => o.st === 'run' && (o.rc === 'C' || o.rc === 'D') ? 'پاسخ ' + o.rc + ' گرفته؛ ویرایش تازه لازم است' : '', tools: () => mdrTools(), click: t => mdrClick(t),
      open: () => dlFill('rgMdrDisc', Array.from(new Set(mdrRegRows().map(x => x.o.disc).filter(Boolean)))), empty: 'فهرست مدارکی را که قرار است تهیه شود از اکسل بیاورید یا یکی‌یکی ثبت کنید؛ با رسیدن هر مدرک، وضعیتش این‌جا خودکار جلو می‌رود.'}
  };
  const REG_NOTE = 'دفتر';   /* نوع اعلان دفترها؛ شناسه: «دفتر|مورد» */
  const REG_15 = ['۱', '۲', '۳', '۴', '۵'];
  const fmtMoney = n => toFa(Math.round(+n || 0).toLocaleString('en-US'));
  const regScore = o => (parseInt(toEn(o.p || 0), 10) || 0) * (parseInt(toEn(o.i || 0), 10) || 0);
  const regAvg = o => { const v = ['q', 't', 's', 'c'].map(k => parseInt(toEn(o[k] || 0), 10) || 0).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  /* دفتری که بخشی از ردیف‌هایش جای دیگری است (mnt: سوابق خود ماشین‌آلات) rows و put خودش را دارد؛ also دادهٔ کمکی‌اش را می‌خواند */
  const regRows = k => REGS[k].rows ? REGS[k].rows() : fxC.get(REGS[k].kind) || [];
  const regLoad = (k, force) => REGS[k].load ? REGS[k].load(force) : Promise.all([fxList(REGS[k].kind, force), REGS[k].also ? REGS[k].also(force) : null]);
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
    const five = (REG_FLOW[RG.k] && REG_FLOW[RG.k].five || {})[F.k];
    if(five) return '<div class="rg-f w2 rg-five">' + lab + '<input type="hidden" ' + da + ' value="' + esc(v) + '"><div class="rv-5">' + REG_15.map((n, i) => '<button type="button" data-rg5="' + n + '" class="' + (n === v ? 'on' : '') + '"><b>' + n + '</b><small>' + RG_5[five][i] + '</small></button>').join('') + '</div>' + (RG.k === 'rsk' && F.k === 'i' ? rgScoreHtml(o) : '') + '</div>';
    if(F.type === 'sel') return '<label class="rg-f">' + lab + '<select ' + da + dis + '><option value="">انتخاب…</option>' + F.opts(o).map(x => '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label>';
    if(F.type === 'floor') return '<label class="rg-f">' + lab + '<select ' + da + dis + '><option value="">انتخاب…</option>' + regFloors().map(([fk, fl]) => '<option value="' + esc(fk) + '"' + (fk === v ? ' selected' : '') + '>' + esc(fl) + '</option>').join('') + '</select></label>';
    if(F.type === 'unit') return '<label class="rg-f">' + lab + '<select ' + da + dis + '><option value="">انتخاب…</option>' + regUnits().map(([u, l]) => '<option value="' + esc(u) + '"' + (u === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select></label>';
    if(F.type === 'area') return '<label class="rg-f w2">' + lab + '<textarea rows="2" ' + da + dis + '>' + esc(v) + '</textarea></label>';
    if(F.type === 'att') return '<div class="rg-f w2 mn-att" data-rgatt="' + F.k + '">' + lab + mnAttPickerHtml(mnAttSplit(v)) + '</div>';
    if(F.type === 'bool') return '<label class="rg-f rg-bool"><input type="checkbox" ' + da + (v ? ' checked' : '') + dis + '><span>' + F.t + '</span></label>';
    if(F.type === 'checks'){ const L = F.opts(o); if(!L.length) return '<div class="rg-f w2 rg-chk">' + lab + '<small class="rg-h">اول نوع کار را انتخاب کنید.</small></div>';
      const C = v || {}; return '<div class="rg-f w2 rg-chk">' + lab + '<div class="rg-cl">' + L.map(x => '<label class="' + (C[x] ? 'on' : '') + '"><input type="checkbox" data-rgck="' + esc(x) + '"' + (C[x] ? ' checked' : '') + dis + '><i></i><span>' + esc(x) + '</span></label>').join('') + '</div></div>'; }
    if(F.type === 'photo') return '<div class="rg-f rg-ph">' + lab + (v ? '<img data-fximg="' + esc(v) + '" alt="">' : '') + (ro ? '' : '<button type="button" class="mini" data-rgph="' + F.k + '">' + (v ? 'عوض کردن عکس' : '+ عکس') + '</button>') + '</div>';
    if(F.type === 'sign') return '<div class="rg-f rg-sg">' + lab + (v ? '<img data-fximg="' + esc(v) + '" alt="" class="rg-sgi">' : (ro ? '<small class="rg-h">امضا نشده</small>' : '<canvas class="rg-pad" data-rgsg="' + F.k + '" width="520" height="160"></canvas><span class="rg-sgt"><button type="button" class="mini" data-rgsgc="' + F.k + '">پاک کردن</button><small>با انگشت یا موس امضا کنید</small></span>')) + '</div>';
    const ty = F.type === 'date' ? 'placeholder="۱۴۰۵/۰۸/۱۵"' : (F.type === 'num' ? 'inputmode="decimal"' : '') + (F.ph && F.ph(o) ? ' placeholder="' + esc(F.ph(o)) + '"' : '');
    const lst = F.type === 'ctr' ? ' list="contractorList"' : F.type === 'prc' ? ' list="rgPrList"' : F.list ? ' list="' + F.list + '"' : '';
    const inp = lab + '<input type="text" ' + da + ' ' + ty + lst + ' value="' + esc(F.type === 'date' || F.type === 'num' ? toFa(v) : v) + '"' + dis + '>';
    /* مهلت‌ها با یک لمس: فردا، سه روز، یک هفته، یک ماه */
    if(!ro && F.type === 'date' && /^(due|nx|to)$/.test(F.k)) return '<div class="rg-f"><label>' + inp + '</label><span class="rv-dq">' + (F.k === 'nx' ? [[30, 'یک ماه'], [90, 'سه ماه'], [180, 'شش ماه']] : F.k === 'to' ? [[0, 'امروز'], [1, 'فردا'], [7, 'یک هفته']] : [[3, '۳ روز'], [7, 'یک هفته'], [14, 'دو هفته']]).map(([n, t]) => '<button type="button" data-rgdq="' + n + '">' + t + '</button>').join('') + '</span></div>';
    return '<label class="rg-f' + (F.w === 2 ? ' w2' : '') + '">' + inp + '</label>';
  }
  const rgScoreHtml = o => { const n = regScore(o), c = n ? rgSev(n) : ''; return '<p class="rv-sc ' + c + '">' + (n ? 'امتیاز ' + toFa(n) + ' از ۲۵ — ریسک ' + RG_SEV[c] : 'با انتخاب احتمال و اثر، امتیاز حساب می‌شود') + '</p>'; };
  function regRead(m, o){
    const R = REGS[RG.k];
    R.f.forEach(F => { if(F.type === 'checks'){ const C = {}; m.querySelectorAll('[data-rgck]').forEach(x => { if(x.checked) C[x.dataset.rgck] = 1; }); o[F.k] = C; return; }
      if(F.type === 'photo' || F.type === 'sign') return;
      if(F.type === 'att'){ const w = m.querySelector('[data-rgatt="' + F.k + '"]'); if(w) o[F.k] = mnAttSplit(w.querySelector('.a-mAtt').value).concat(mnAttSplit(w.querySelector('.mna-in').value)).join('، '); return; }
      const el = m.querySelector('[data-rgf="' + F.k + '"]'); if(!el) return;
      if(F.type === 'docs'){ try{ o[F.k] = JSON.parse(el.value || '[]') || []; }catch(e){ o[F.k] = []; } return; }
      if(F.type === 'bool'){ o[F.k] = el.checked ? 1 : 0; return; }
      let v = String(el.value || '').trim(); if(F.type === 'date') v = normDate(v) || ''; if(F.type === 'num') v = toEn(v).replace(/[^\d.]/g, ''); o[F.k] = v; });
    return o;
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
      let first = null; missF.forEach(F => { const el = m.querySelector('[data-rgf="' + F.k + '"]'); const f = el && el.closest('.rg-f'); if(f){ const d = f.closest('details'); if(d) d.open = true; f.classList.add('rg-miss'); first = first || f;
        const off = () => { f.classList.remove('rg-miss'); }; el.addEventListener('input', off, {once: true}); el.addEventListener('change', off, {once: true}); } });
      if(first){ try{ first.scrollIntoView({block: 'center', behavior: 'smooth'}); const i = first.querySelector('input, select, textarea'); i && i.focus({preventScroll: true}); }catch(e){} }
      try{ shrToast('این‌ها را پر کنید: ' + miss.join('، ')); }catch(e){ showDialog('warn', 'اطلاعات ناقص', 'این‌ها را پر کنید: ' + miss.join('، ')); }
      return; }
    /* امضاها به عکس */
    for(const cv of m.querySelectorAll('canvas.rg-pad')){ if(!cv.__ink) continue; const blob = await new Promise(r => cv.toBlob(r, 'image/png')); if(!blob) continue;
      const f = new File([blob], 'sign-' + cv.dataset.rgsg + '.png', {type: 'image/png'}); try{ o[cv.dataset.rgsg] = await uploadS3Any(f, null, 'sign'); }catch(e){ showDialog('err', 'امضا ذخیره نشد', friendlyErr(e)); return; } }
    const id = o.__id || fxId(), isNew = !o.__id; delete o.__id; if(isNew && fxBad.has(R.kind) && navigator.onLine) await regLoad(RG.k, true);
    if(R.put){ try{ const nid = await R.put(id, o, isNew); if(nid){ RG.draft = null; RG.more = false; RG.open = nid; regPaint(); return; } }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); return; } }
    if(!o.no){ const n = regList(RG.k).reduce((mx, x) => Math.max(mx, parseInt(toEn(String(x.o.no || '')).replace(/\D/g, ''), 10) || 0), 0); o.no = R.pre + '-' + String(n + 1).padStart(3, '0'); }
    /* کدینگ: سابمیتال و RFI کد کامل پروژه می‌گیرند (دیسیپلین، شماره، ویرایش) */
    try{ const dk = {smt: 'sub', rfi: 'rfi', trn: 'trn'}[RG.k]; if(dk && window.dcBuild) o.code = window.dcBuild(dk, {DSC: window.dcCodeOfLb('dsc', o.disc || '') || window.dcCodeOfLb('dsc', window.dsDiscParent ? window.dsDiscParent(o.disc || '') : ''), NO: String(o.no || '').replace(/^[^0-9]*/, ''), REV: o.rev}); }catch(e){}
    if(R.calc && o.st){ const s = R.calc(o, (regList(RG.k).find(y => y.id === id) || {o: {}}).o); if(s !== o.st){ o.st = s; o.log = (o.log || []).concat({st: s, d: todayShamsi(), by: fxMe(), n: 'با اصلاح نتیجه'}); } }
    if(!o.st){ o.st = R.st[0][0]; o.by = fxMe(); o.at = new Date().toISOString(); o.log = [{st: o.st, d: todayShamsi(), by: fxMe()}]; }
    try{ await fxPut(R.kind, id, o); RG.draft = null; RG.more = false; RG.open = id; regPaint(); shrToast(isNew ? (o.no ? toFa(o.no) + ' ' : '') + 'ثبت شد' : 'تغییرات ذخیره شد'); }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); }
  }
  /* رفتن به وضعیت بعدی: اول پرسش همان قدم (REG_FLOW.ask)، بعد ذخیره و خبر به ثبت‌کننده */
  async function regMove(id, st){
    const k = RG.k, R = REGS[k], F = REG_FLOW[k], x = regList(k).find(y => y.id === id); if(!x) return; const o0 = x.o;
    if(R.gate && st === 'done'){ const g = R.gate(o0); if(g){ showDialog('warn', 'هنوز نمی‌شود', g); return; } }
    const A = F.ask && F.ask[st], ext = {}; let note = '';
    if(A){ const cf = A.chk && R.f.find(f => f.k === A.chk), pk = A.pick, again = k === 'smt' && st === 'sub';
      const a = await askForm(A.t, {sub: [o0.code || toFa(o0.no || ''), rgTitle(k, o0)].filter(Boolean).join(' · '), label: A.label, kind: A.kind || 'area', why: A.why, need: A.need, v: A.k && !again ? o0[A.k] || '' : '', text: A.text && A.text(o0), ph: A.ph, test: A.test, needT: A.needT, ok: A.ok || F.go[st], bad: rgSt1(k, st)[2] === 'bad',
        pick: pk && {t: pk[1], opts: pk[2](), v: o0[pk[0]] || pk[2]()[0]}, checks: cf && cf.opts(o0).length ? {t: cf.t, opts: cf.opts(o0), v: o0[A.chk]} : null, more: A.days ? [{k: 'days', t: st === 'ok' ? 'روز پذیرفته‌شده' : 'چند روز تمدید؟', kind: 'num', v: o0.days, need: 1}] : [], file: again ? 'فایل ویرایش تازه' : A.file || ''});
      if(!a) return; note = a.v; if(A.k && note) ext[A.k] = note; if(pk) ext[pk[0]] = a.pick; if(A.days) ext.days = a.x.days;
      if(A.set){ Object.assign(ext, A.set(o0, a)); note = A.note(ext); if(a.file) try{ ext[A.fk] = await uploadS3Any(a.file, null, 'reg'); }catch(e){ showDialog('err', 'فایل بارگذاری نشد', friendlyErr(e)); return; } }
      if(cf){ ext[A.chk] = a.ck; const n = cf.opts(o0).filter(c => !a.ck[c]); if(n.length && !(await askConfirm('پیش‌نیاز کامل نیست', 'این‌ها تیک نخورده: ' + n.join('، ') + '. با این حال مجوز تأیید شود؟', 'تأیید با همین وضع'))) return; }
      if(again){ ext.rev = String(rgNum(o0.rev) + 1); ext.old = (o0.old || []).concat([{rev: o0.rev || '0', ph: o0.ph || '', cm: o0.cm || ''}]); ext.cm = ''; ext.due = o0.due && rgLate(o0.due) > 0 ? faAddDays(todayShamsi(), 7) : o0.due || '';
        if(a.file) try{ ext.ph = await uploadS3Any(a.file, null, 'reg'); }catch(e){ showDialog('err', 'فایل بارگذاری نشد', friendlyErr(e)); return; } note = ['ویرایش ' + toFa(ext.rev), note].filter(Boolean).join(' — '); } }
    if(k === 'itp' && !window.modIsOff('qc')){ const o = o0;
      try{ if(st === 'req'){ await qcSaveIr({itp: id, ctr: o.ctr, act: o.item, fl: o.fl ? floorLabel(o.fl) : '', loc: o.z, disc: '', when: o.date || todayShamsi(), tpl: (qcTplAll().find(t => matKey(o.item).indexOf(matKey(t.n)) !== -1) || {}).id || '', note: [o.pt, o.stg, o.crit ? 'معیار: ' + o.crit : '', o.test ? 'مدرک: ' + o.test : ''].filter(Boolean).join('\n')}); regPaint(); shrToast('درخواست بازرسی فرستاده شد'); return; }
        const q = qcItpIr(x); if(q){ q.st = QC_ST[st === 'pass' ? 'ok' : 'rej']; q.insp = {by: fxMe(), d: todayShamsi(), res: [], note}; await whPatch(q.id, whPack(q, QC_IR_KEYS)); }
      }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); return; } }
    if(/^M:/.test(id)){ try{ await mcFix(id.slice(2)); regPaint(); shrToast('ثبت شد'); }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); } return; }
    await regPatch(x, Object.assign({st}, ext), {st: ext.st || st, n: note});
  }
  /* نوشتن تغییر یک مورد با یک سطر سابقه؛ ثبت‌کننده (وقتی خودش نبوده) خبردار می‌شود */
  async function regPatch(x, v, l){
    const k = RG.k, R = REGS[k], o = Object.assign({}, x.o, v, {log: (x.o.log || []).concat([Object.assign({d: todayShamsi(), by: fxMe(), n: ''}, l)])}), t = l.t || rgSt1(k, o.st)[1];
    try{ await fxPut(R.kind, x.id, o); }catch(e){ showDialog('err', 'ثبت نشد', friendlyErr(e)); return false; }
    regPaint(); shrToast((o.no ? toFa(o.no) + ': ' : '') + t);
    if(o.by && nameKey(o.by) !== nameKey(fxMe())) nudgeTo(o.by, REG_NOTE, R.t + ' ' + toFa(o.no || '') + ': ' + t, [rgTitle(k, o), l.n].filter(Boolean).join(' — '), k + '|' + x.id).catch(() => null);
    return true;
  }
  async function regExtend(id){ const x = regList(RG.k).find(y => y.id === id); if(!x) return; const from = rgLate(x.o.to) > 0 ? todayShamsi() : x.o.to;
    const a = await askForm('تمدید مجوز کار', {sub: toFa(x.o.no || '') + ' · پایان فعلی ' + toFa(x.o.to || ''), more: [{k: 'to', t: 'تا تاریخ', kind: 'date', v: faAddDays(from, 1), need: 1}], label: 'دلیل', why: ['کار تمام نشد', 'وضع هوا', 'نرسیدن مصالح'], ok: 'تمدید'}); if(!a) return;
    if(a.x.to < todayShamsi()){ showDialog('warn', 'تاریخ گذشته است', 'تاریخ پایان باید امروز یا بعد از آن باشد.'); return; }
    await regPatch(x, {to: a.x.to}, {st: x.o.st, t: 'تمدید تا ' + toFa(a.x.to), n: a.v}); }
  /* همهٔ موردهای همین فهرست (با فیلتر فعلی) در اکسل */
  function regXls(k){ const R = REGS[k], fs = R.f.filter(f => ['photo', 'sign', 'docs'].indexOf(f.type) === -1), num = f => f.type === 'num' && (REG_FLOW[k].money || []).indexOf(f.k) === -1;
    const L = regList(k).map(x => regEval(k, x)).filter(rgHit), aoa = [['شماره'].concat(fs.map(f => f.t), 'وضعیت', 'ثبت‌کننده', 'آخرین تغییر', 'توضیح آخر')].concat(L.map(({o}) => { const l = (o.log || [])[(o.log || []).length - 1] || {};
      return [String(o.code || o.no || '')].concat(fs.map(f => { const v = o[f.k]; if(f.type === 'checks') return f.opts(o).filter(c => (v || {})[c]).join('، '); if((REG_FLOW[k].money || []).indexOf(f.k) !== -1) return (k === 'cc' ? ccVal(o)[f.k] : moneyNum(v)) || ''; return num(f) ? (v === '' || v == null ? '' : +toEn(v) || v) : f.type === 'floor' ? rgF(v) : f.type === 'unit' ? (v ? spUnitLb(v) : '') : f.type === 'bool' ? (v ? 'بله' : 'خیر') : f.type === 'date' ? toFa(v || '') : String(v == null ? '' : v); }), rgSt1(k, o.st)[1], o.by || '', toFa(l.d || ''), l.n || ''); }));
    return xlsSave(R.t + ' - ' + xlsDay(), [{name: R.t.replace(/[\\/?*\[\]:]/g, ' ').slice(0, 30), aoa, head: 0, w: xlsWidths(aoa)}]); }
  function regPdf(id){
    const R = REGS[RG.k], x = regList(RG.k).find(y => y.id === id); if(!x) return; if(R.pdf){ R.pdf(x); return; } const o = x.o;
    const val = F => { const v = o[F.k]; if(F.type !== 'checks' && F.type !== 'photo' && F.type !== 'sign') return regVal(RG.k, F, o) || '—'; if(F.type === 'checks') return (F.opts(o) || []).map(c => ((v || {})[c] ? '☑\uFE0E ' : '☐ ') + c).join('\n'); return v ? '(ثبت شده)' : '—'; };
    rcPdf({title: R.t + ' ' + (o.code || toFa(o.no || '') || rgTitle(RG.k, o)), sub: [(R.st.find(s => s[0] === o.st) || [0, ''])[1], o.by ? 'ثبت: ' + o.by : '', (o.log || [])[0] ? toFa(o.log[0].d || '') : ''].filter(Boolean).join(' · '), kpi: [],
      tables: [{t: 'مشخصات', head: ['عنوان', 'مقدار'], rows: R.f.filter(F => F.type !== 'photo' && F.type !== 'sign' && F.type !== 'docs').map(F => [F.t, val(F)])},
        ...(Array.isArray(o.docs) && o.docs.length ? [{t: 'فهرست اسناد', head: ['ردیف', 'کد سند', 'عنوان', 'ویرایش', 'وضعیت'], rows: o.docs.map((d, i) => [toFa(i + 1), d.c || '', d.t || '', d.r != null ? toFa(d.r) : '', d.s || ''])}] : []),
        ...((o.log || []).length ? [{t: 'گردش', head: ['تاریخ', 'شخص', 'وضعیت', 'توضیح'], rows: o.log.map(l => [toFa(l.d || ''), l.by || '', l.t || (R.st.find(s => s[0] === l.st) || [0, l.st])[1], l.n || ''])}] : []),
        ...(R.f.some(F => F.type === 'sign') ? [{t: 'امضاها', head: ['امضاکننده', 'وضعیت'], rows: R.f.filter(F => F.type === 'sign').map(F => [F.t, o[F.k] ? 'امضا شده' : '—'])}] : [])]});
  }
