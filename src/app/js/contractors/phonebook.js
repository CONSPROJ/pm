  /* ====== دفترچهٔ تماس پیمانکاران ====== */
  const ctdState = {q:'', f:'all', open:''};
  /* قراردادهای هر پیمانکار: از بخش قرارداد (خودکار) و فهرستی که دستی اضافه شده */
  function ctrContractsAuto(name){
    return Array.from(new Set(ctrDocsCalc(name, []).list.map(o => ctrCtTxt(o.ct)).filter(Boolean)));
  }
  const ctrTagsOf = v => String(v || '').split(/\s*[|،,؛]\s*/).map(x => x.trim()).filter(Boolean);
  function ctrContractsOf(name){
    const c = ctrContactOf(name) || {};
    const auto = ctrContractsAuto(name);
    const ak = new Set(auto.map(x => ctrNoKey(x.split(' — ')[0])).filter(Boolean));
    const man = ctrTagsOf(c.ct).filter(x => auto.indexOf(x) === -1 && !(ctrNoKey(x.split(' — ')[0]) && ak.has(ctrNoKey(x.split(' — ')[0]))));
    return {auto, man};
  }
  /* همهٔ املاهای یکی‌شدهٔ یک پیمانکار و تخصص‌های تطبیق‌خوردهٔ گزارش‌ها */
  function ctrNamesOf(name){
    let mem = [];
    try{ mem = ctrBuild().members.get(normName(ctrCanon(name))) || []; }catch(e){}
    return Array.from(new Set([ctrCanon(name)].concat(mem)));
  }
  function ctrSkillsSeen(name){
    try{ const k = normName(ctrCanon(name)); const e = kxEntities(kxStats()).find(x => x.k === k); return e ? Array.from(e.skills.keys()) : []; }catch(e){ return []; }
  }
  const CTD_COLS = ['نام پیمانکار', 'نام منتخب', 'همهٔ نام‌ها', 'نام قراردادی', 'دیسیپلین', 'تخصص‌ها', 'تخصص‌های دیده‌شده در گزارش‌ها', 'قراردادها', 'نماینده / مسئول', 'تلفن همراه', 'تلفن دیگر', 'واتساپ', 'ایمیل', 'نشانی', 'یادداشت', 'شمار صورت وضعیت', 'جمع صورت وضعیت (تومان)', 'پرداخت‌شده (تومان)', 'نوع طرف', 'کد / شناسهٔ ملی', 'کد اقتصادی', 'شمارهٔ شبا', 'بانک', 'صاحب حساب'];
  function ctdEntities(){
    let ents = [];
    try{ ents = kxEntities(kxStats()); }catch(e){}
    const seen = new Set(ents.map(e => e.k));
    ctrContacts.forEach((c, k) => { let cn = c.name; try{ cn = ctrCanon(c.name); }catch(e){} const ck = normName(cn) || k; if(!seen.has(ck) && !seen.has(k)){ seen.add(ck); ents.push({canon: cn, k: ck, n:0, docs:0, members:[], skills:new Map()}); } });
    /* طرف‌های قرارداد و صورت وضعیت، حتی اگر در گزارش روزانه نیامده باشند */
    try{ ctrDocParties().forEach(o => { let c = o.p; try{ c = ctrCanon(canonicalName(c)); const sp = splitParts(c); if(sp) c = sp.n; }catch(e){} const k = normName(c); if(!k || seen.has(k)) return; seen.add(k); ents.push({canon: c, k, n:0, docs: o.nc + o.ns, members:[], skills:new Map()}); }); }catch(e){}
    /* پیمانکارانِ لیست فعالیت (مثل کارهایی که به پیمانکاری سپرده شده که هنوز در گزارش روزانه نیامده) */
    try{ (typeof tasksAll !== 'undefined' ? tasksAll : []).forEach(r => { if(r && r.__adm) return; taskCtrKeys(r).forEach(c => { if(!c || c === TK_NO_CTR) return; let cn = c; try{ cn = ctrCanon(canonicalName(c)); const sp = splitParts(cn); if(sp) cn = sp.n; }catch(e){} const k = normName(cn); if(!k || seen.has(k)) return; seen.add(k); ents.push({canon: cn, k, n:0, docs:0, members:[], skills:new Map()}); }); }); }catch(e){}
    /* کارفرما، مشاور، نظارت و پیمانکاران اصلیِ «اطلاعات پروژه» */
    try{ pjPartyPeople().forEach(o => { let c = o.n; try{ c = ctrCanon(canonicalName(c)); }catch(e){} const k = normName(c); if(!k) return; const ex = ents.find(x => x.k === k); if(ex){ ex.pty = ex.pty || o.t; return; } if(seen.has(k)) return; seen.add(k); ents.push({canon: c, k, n:0, docs:0, members:[], skills:new Map(), pty: o.t}); }); }catch(e){}
    /* همهٔ پیمانکارانِ فهرست پروژه، حتی اگر گزارش‌ها هنوز بار نشده باشند */
    ['contractorList', 'contractPartyList'].forEach(id => {
      const dl = document.getElementById(id); if(!dl) return;
      Array.from(dl.options).forEach(o => {
        let c = String(o.value || '').trim(); if(!c) return;
        try{ c = ctrCanon(canonicalName(c)); const sp = splitParts(c); if(sp) c = sp.n; }catch(e){}
        const k = normName(c); if(!k || seen.has(k)) return;
        seen.add(k); ents.push({canon: c, k, n:0, docs: id === 'contractPartyList' ? 1 : 0, members:[], skills:new Map()});
      });
    });
    /* هر پرونده یک بار: دو ردیفی که نام اصلی‌شان (نام روی کارت) یکی است، با هم یکی می‌شوند */
    const by = new Map(), out = [];
    ents.forEach(e => {
      let c = e.canon; try{ c = ctrCanon(e.canon) || e.canon; }catch(err){}
      try{ if(ctrIsHidden(c) && !ctrIsHidden(e.canon)) c = e.canon; }catch(err){}
      const key = normName(c) || e.k;
      const o = by.get(key);
      if(!o){ e.canon = c; e.k = key; by.set(key, e); out.push(e); return; }
      o.n = (o.n || 0) + (e.n || 0); o.docs = (o.docs || 0) + (e.docs || 0);
      try{ (e.members || []).forEach(m => { if((o.members || []).indexOf(m) === -1) (o.members = o.members || []).push(m); }); }catch(err){}
      try{ if(e.skills && o.skills) e.skills.forEach((v, sk) => o.skills.set(sk, (o.skills.get(sk) || 0) + (typeof v === 'number' ? v : 0))); }catch(err){}
    });
    return out;
  }
  function ctdExport(){
    if(typeof XLSX === 'undefined'){ showDialog('warn','کمی صبر کنید','ابزار اکسل هنوز بارگذاری نشده؛ چند ثانیه بعد دوباره بزنید.'); return; }
    const ents = ctdEntities().sort((a, b) => a.canon.localeCompare(b.canon, 'fa'));
    const aoa = [CTD_COLS].concat(ents.map(e => { const c = ctrContactOf(e.canon) || {}; const p = c.p || [];
      const cs = ctrContractsOf(e.canon), T = ctrDocsCalc(e.canon, ctrTagsOf(c.ct)).tot;
      return [e.canon, ctrCanon(e.canon), ctrNamesOf(e.canon).join(' | '), c.cn || '', c.d || '', ctrTagsOf(c.s).join('، '), (e.skills && e.skills.size ? Array.from(e.skills.keys()).join('، ') : ''),
        cs.auto.concat(cs.man).join(' | '), c.c || '', p[0] || '', p.slice(1).join(' / '), c.w || '', c.e || '', c.a || '', c.n || '',
        T.ns || '', T.billed ? Math.round(T.billed / 10) : '', T.paid ? Math.round(T.paid / 10) : '', ctrTypeLabel(c.t || e.pty || 'ctr'), c.nid || '', c.eco || '', c.iban || '', c.bank || '', c.hol || '']; }));
    const sh = XLSX.utils.aoa_to_sheet(aoa);
    sh['!cols'] = [{wch:26}, {wch:26}, {wch:40}, {wch:28}, {wch:14}, {wch:26}, {wch:26}, {wch:40}, {wch:20}, {wch:15}, {wch:18}, {wch:15}, {wch:26}, {wch:30}, {wch:30}, {wch:12}, {wch:18}, {wch:18}, {wch:18}, {wch:16}, {wch:16}, {wch:30}, {wch:16}, {wch:22}];
    sh['!autofilter'] = {ref: XLSX.utils.encode_range({s:{r:0, c:0}, e:{r:aoa.length - 1, c:CTD_COLS.length - 1}})};
    /* تلفن‌ها متن بمانند تا صفرِ اول نیفتد */
    for(let r = 1; r < aoa.length; r++) [9, 10, 11, 19, 20, 21].forEach(c => { const ad = XLSX.utils.encode_cell({r, c}); if(sh[ad]) sh[ad] = {t:'s', v: String(sh[ad].v)}; });
    const wb = XLSX.utils.book_new(); try{ xlsBookRtl(wb); }catch(e){}
    XLSX.utils.book_append_sheet(wb, sh, 'تماس پیمانکاران');
    XLSX.writeFile(wb, 'تماس پیمانکاران - ' + toFa(todayShamsi()).replace(/\//g, '-') + '.xlsx');
  }
  /* نوع طرف از متن اکسل (پیمانکار، مشاور، کارفرما، مالک، تأمین‌کننده) */
  function ctdTypeKey(v){ v = String(v || '').replace(/[\s‌]+/g, ''); if(!v) return '';
    if(/تامین|تأمین/.test(v)) return 'sup'; if(/مشاور|طراح|ناظر/.test(v)) return 'cons'; if(/مالک|سرمایه/.test(v)) return 'own'; if(/کارفرما/.test(v)) return 'emp'; if(/پیمانکار/.test(v)) return 'ctr'; return ''; }
  const CTD_GUIDE = [
    ['نام پیمانکار', 'الزامی', 'نام پرونده. اگر با نام یا یکی از املاهای پرونده‌ای یکی باشد، همان پرونده به‌روز می‌شود؛ وگرنه پروندهٔ تازه ساخته می‌شود.', 'شرکت آرمان سازه'],
    ['نام منتخب', 'اختیاری', 'نامی که همه‌جا نمایش داده شود (یکی از املاها).', 'آرمان سازه'],
    ['همهٔ نام‌ها', 'اختیاری', 'املاهای دیگرِ همین طرف، با | جدا؛ همه یک پرونده شمرده می‌شوند.', 'آرمان سازه | ش. آرمان‌سازه'],
    ['نام قراردادی', 'اختیاری', 'نام رسمی که در قرارداد آمده.', 'شرکت ساختمانی آرمان سازهٔ پارس'],
    ['نوع طرف', 'اختیاری', 'پیمانکار، تأمین‌کننده، مشاور / تیم طراحی، کارفرما یا مالک / سرمایه‌گذار.', 'پیمانکار'],
    ['دیسیپلین', 'اختیاری', 'رشتهٔ اصلی کار.', 'سازه'],
    ['تخصص‌ها', 'اختیاری', 'با ، جدا.', 'آرماتوربندی، قالب‌بندی'],
    ['قراردادها', 'اختیاری', 'شماره یا عنوان قراردادها، با | جدا (قراردادهای ثبت‌شده در دفتر فنی خودکار می‌آیند).', 'RA-1405-021'],
    ['نماینده / مسئول', 'اختیاری', 'نام رابط یا نمایندهٔ طرف.', 'مهندس کریمی'],
    ['تلفن همراه', 'اختیاری', 'ستون را «متن» نگه دارید تا صفر اول نیفتد؛ ۹۱۲… خودکار ۰۹۱۲… می‌شود.', '09121234567'],
    ['تلفن دیگر', 'اختیاری', 'چند شماره با / جدا.', '021-88001122 / 09351112233'],
    ['واتساپ', 'اختیاری', 'شمارهٔ واتساپ اگر با همراه فرق دارد.', '09121234567'],
    ['ایمیل', 'اختیاری', 'ایمیل نادرست کنار گذاشته و گزارش می‌شود.', 'info@arman.ir'],
    ['نشانی', 'اختیاری', '', 'تهران، خیابان …'],
    ['یادداشت', 'اختیاری', '', ''],
    ['کد / شناسهٔ ملی', 'اختیاری', 'کد ملی شخص (۱۰ رقم) یا شناسهٔ ملی شرکت (۱۱ رقم).', '10100000000'],
    ['شمارهٔ شبا', 'اختیاری', 'برای پرداخت صورت وضعیت؛ با IR یا بی IR (۲۴ رقم).', 'IR060000000000000000000000'],
    ['بانک / صاحب حساب', 'اختیاری', 'نام بانک و نامی که حساب به آن است.', 'ملت · شرکت آرمان سازه'],
    ['ستون‌های گزارشی', 'فقط خواندنی', 'تخصص‌های دیده‌شده در گزارش‌ها، شمار و جمع صورت وضعیت و پرداخت‌شده فقط برای دیدن‌اند و هنگام بارگذاری نادیده گرفته می‌شوند.', '']];
  function ctdTemplate(){
    if(typeof XLSX === 'undefined'){ showDialog('warn','کمی صبر کنید','ابزار اکسل هنوز بارگذاری نشده؛ چند ثانیه بعد دوباره بزنید.'); return; }
    const ex = {};  CTD_GUIDE.forEach(g => { ex[g[0]] = g[3]; });
    const cols = CTD_COLS.filter(c => !/دیده‌شده|شمار صورت|جمع صورت|پرداخت‌شده/.test(c));
    const sh = XLSX.utils.aoa_to_sheet([cols, cols.map(c => ex[c] || '')]);
    sh['!cols'] = cols.map(c => ({wch: Math.max(14, Math.min(40, String(ex[c] || c).length + 4))}));
    cols.forEach((c, i) => { if(/تلفن|واتساپ/.test(c)){ const ad = XLSX.utils.encode_cell({r: 1, c: i}); if(sh[ad]) sh[ad] = {t: 's', v: String(sh[ad].v)}; } });
    const g = XLSX.utils.aoa_to_sheet([['ستون', 'وضعیت', 'توضیح', 'نمونه']].concat(CTD_GUIDE).concat([[], ['قاعده‌ها'], ['سطر اول باید سرتیتر باشد؛ ترتیب ستون‌ها و ستون اضافه مهم نیست.'], ['خانهٔ خالی اطلاعات قبلی را پاک نمی‌کند.'], ['پیش از ذخیره، خلاصهٔ تغییرات نشان داده می‌شود و باید تأیید کنید.'], ['سطر نمونه را پیش از بارگذاری پاک یا با اطلاعات واقعی جایگزین کنید.']]));
    g['!cols'] = [{wch: 18}, {wch: 12}, {wch: 70}, {wch: 30}];
    const wb = XLSX.utils.book_new(); try{ xlsBookRtl(wb); }catch(e){}
    XLSX.utils.book_append_sheet(wb, sh, 'پرونده‌ها'); XLSX.utils.book_append_sheet(wb, g, 'راهنما');
    XLSX.writeFile(wb, 'الگوی پرونده‌ها.xlsx');
  }
  function ctdXlHtml(ed, nAll){
    const I = (p) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
    const step = (n, ic, t, d, act) => '<div class="cxg-s"><span class="cxg-n">' + toFa(n) + '</span><span class="cxg-i">' + ic + '</span><b>' + t + '</b><small>' + d + '</small><div class="cxg-a">' + act + '</div></div>';
    return '<div class="cxg">'
      + '<div class="cxg-hd"><b>ورود و خروج اطلاعات با اکسل</b><small>همهٔ پرونده‌ها را یک‌جا بگیرید، در اکسل کامل کنید و برگردانید. پیش از ذخیره، خلاصهٔ تغییرات را می‌بینید.</small></div>'
      + '<div class="cxg-steps">'
      +   step(1, I('<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 19h14"/>'), 'فایل را بگیرید', 'یا فهرست فعلی (' + toFa(nAll) + ' پرونده) یا الگوی خالی با یک سطر نمونه و برگهٔ راهنما.',
            '<button type="button" class="mini go" data-ctdxl="out">دانلود همهٔ پرونده‌ها</button><button type="button" class="mini" data-ctdxl="tpl">الگوی خالی</button>')
      +   step(2, I('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 4v16"/>'), 'در اکسل کامل کنید', 'هر سطر یک پرونده. ستون «نام پیمانکار» الزامی است؛ بقیه اختیاری. خانهٔ خالی چیزی را پاک نمی‌کند.', '')
      +   step(3, I('<path d="M12 20V9M7 14l5-5 5 5"/><path d="M5 5h14"/>'), 'برگردانید و تأیید کنید', 'شمار پرونده‌های تازه و به‌روزشده و خانه‌های نادرست (تلفن، ایمیل) پیش از ذخیره نشان داده می‌شود.',
            ed ? '<button type="button" class="mini go" data-ctdxl="in">بارگذاری فایل اکسل</button><input type="file" id="ctdFile" accept=".xlsx,.xls,.csv" hidden>' : '<small class="cxg-no">بارگذاری فقط برای کسانی است که اجازهٔ ویرایش پرونده‌ها را دارند.</small>')
      + '</div>'
      + '<div class="cxg-tbl"><div class="cxg-th"><span>ستون</span><span>وضعیت</span><span>توضیح</span><span>نمونه</span></div>'
      +   CTD_GUIDE.map(g => '<div class="cxg-tr' + (g[1] === 'الزامی' ? ' req' : g[1] === 'فقط خواندنی' ? ' ro' : '') + '"><b>' + esc(g[0]) + '</b><span><i>' + esc(g[1]) + '</i></span><small>' + esc(g[2]) + '</small><code dir="auto">' + esc(g[3]) + '</code></div>').join('')
      + '</div>'
      + '<ul class="cxg-rules"><li>سطر اول فایل سرتیتر است؛ ترتیب ستون‌ها یا ستون اضافه مهم نیست.</li><li>نام‌ها با املاهای ثبت‌شده تطبیق داده می‌شوند؛ نام کاملاً تازه پروندهٔ تازه می‌شود.</li><li>تلفن یا ایمیل نادرست ذخیره نمی‌شود و شمارهٔ سطرش گزارش می‌شود.</li><li>افراد تیم پروژه (کاربران) از «نیروی انسانی ← پرسنل» مدیریت می‌شوند، نه این فایل.</li></ul>'
      + '</div>';
  }
  function discDupes(){
    const discNo = new Set(String((function(){ try{ return window.pmRule ? window.pmRule('discNo', '') : ''; }catch(e){ return ''; } })() || '').split(';').filter(Boolean));
    let U = []; try{ U = discUsage(); }catch(e){} const out = [], nz = v => { let x = String(v || ''); try{ x = window.elecNorm ? window.elecNorm(x) : x; }catch(e){} return normName(x).replace(/^(تاسیسات|تأسیسات)\s*/, ''); };
      for(let i = 0; i < U.length; i++) for(let j = i + 1; j < U.length; j++){ const a1 = U[i].n, b1 = U[j].n, key = [a1, b1].sort().join('|'); if(discNo.has(key)) continue;
        /* رشتهٔ مادر و زیررشته (تأسیسات ← تأسیسات مکانیکی) تکراری نیستند */
        const par = x => { try{ return window.dsDiscParent ? window.dsDiscParent(x) : ''; }catch(e){ return ''; } };
        if(par(a1) === b1 || par(b1) === a1 || (a1 + ' ') === b1.slice(0, a1.length + 1) || (b1 + ' ') === a1.slice(0, b1.length + 1)){ if(nz(a1) !== nz(b1)) continue; }
        let sm = 0; try{ sm = nameSim(a1, b1); }catch(e){} const A = nz(a1), B = nz(b1); if(!A || !B) continue;
        if(A === B || sm >= 0.78 || (A.length > 2 && B.length > 2 && (A.indexOf(B) !== -1 || B.indexOf(A) !== -1))) out.push({a: U[i], b: U[j], sm: A === B ? 1 : sm, key}); }
      return out.sort((x, y) => y.sm - x.sm).slice(0, 30); }
