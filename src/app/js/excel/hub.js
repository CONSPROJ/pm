  /* ====== اکسل یکپارچه (xlHub) ======
     یک فرم برای همهٔ بخش‌ها: «دانلود داده» و «ورود از اکسل». هر فایل دو برگه دارد:
     برگهٔ داده (راست‌به‌چپ، فیلتر، عرض ستون) و برگهٔ «راهنما» (هر ستون: الزامی، قالب، مقادیر مجاز، نمونه، توضیح).
     ورود: فایل نمونه ← پر کردن ← انتخاب فایل ← پیش‌نمایش با خطاهای هر خانه ← ثبت ردیف‌های سالم.
     هر بخش یک «مشخصه» دارد (XL_SPECS[k]): cols، rows()، save(rows) — یا برای بخش‌هایی که ورود
     دقیق خودشان را دارند، custom: {exp, imp}. بخش بی‌مشخصه: جدول‌های همان صفحه با راهنما دانلود می‌شوند. */
  const XL_SPECS = window.XL_SPECS = window.XL_SPECS || {};
  const XL_I = {xl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8l8 8M16 8l-8 8"/></svg>',
    dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>',
    doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>'};
  const XL_T = {text:'متن', num:'عدد', money:'مبلغ به ریال (اگر سرستون «تومان» دارد خودکار ×۱۰)', date:'تاریخ شمسی، مثل ۱۴۰۵/۰۸/۱۴', sel:'یکی از مقادیر مجاز', who:'نام و نام خانوادگی یکی از افراد سامانه'};
  const xlNk = v => normKey(String(v == null ? '' : v)).replace(/[*✎\s‌:]/g, '');
  const xlStamp = () => toFa(todayShamsi()).replace(/\//g, '-');
  function xlReady(){ if(window.XLSX) return true; showDialog('warn', 'کمی صبر کنید', 'ابزار اکسل هنوز بارگذاری نشده؛ چند ثانیه بعد دوباره بزنید.'); return false; }
  /* به‌جای پیام «کمی صبر کنید»، کتابخانه همان لحظه بارگذاری و منتظر می‌ماند */
  async function xlEnsure(){ if(window.XLSX) return true; try{ await Promise.race([window.dcXlsxReady ? window.dcXlsxReady() : Promise.reject(), new Promise((r, j) => setTimeout(j, 20000))]); }catch(e){} return window.XLSX ? true : xlReady(); }
  function xlBook(){ const wb = XLSX.utils.book_new(); wb.Workbook = {Views: [{RTL: true}]}; return wb; }
  function xlGuide(spec, extra){
    const C = spec.cols || [];
    const aoa = [['راهنمای فایل «' + spec.title + '»'], ['سامانهٔ پروژه · ' + toFa(todayShamsi())], [''],
      ['ستون', 'الزامی', 'قالب', 'مقادیر مجاز', 'نمونه', 'توضیح']];
    C.forEach(c => aoa.push([c.t, c.req ? 'بله' : '', XL_T[c.type || 'text'] || '', c.opts ? (typeof c.opts === 'function' ? c.opts() : c.opts).join('، ') : '', c.ex == null ? '' : String(c.ex), c.help || '']));
    aoa.push([''], ['نکته‌ها']);
    ['ردیف سرستون می‌تواند هر جای ده‌ها ردیف اول باشد؛ نام‌های رایج ستون‌ها خودکار شناخته می‌شوند. ترتیب ستون‌ها و ستون اضافه مهم نیست.',
     'ستون‌هایی که «الزامی» هستند (با * در سرستون) نباید خالی بمانند.',
     'تاریخ‌ها شمسی؛ هر شکلی خوانده می‌شود: ۱۴۰۵/۰۸/۱۴، 1405-8-14، 14050814. عدد فارسی یا انگلیسی فرقی ندارد.',
     'مبلغ‌ها به ریال؛ جداکنندهٔ هزارگان، «ریال»، «تومان» (خودکار ×۱۰)، «میلیون» و «میلیارد» هم خوانده می‌شود.',
     'ردیف خالی نادیده گرفته می‌شود. پیش از ثبت، سامانه همهٔ ردیف‌ها را با خطاهایشان نشان می‌دهد.']
      .concat(spec.notes || []).concat(extra || []).forEach((t, i) => aoa.push([toFa(i + 1) + ') ' + t]));
    const sh = XLSX.utils.aoa_to_sheet(aoa); sh['!cols'] = [{wch: 24}, {wch: 8}, {wch: 30}, {wch: 40}, {wch: 22}, {wch: 60}];
    sh['!merges'] = [{s: {r: 0, c: 0}, e: {r: 0, c: 5}}, {s: {r: 1, c: 0}, e: {r: 1, c: 5}}]; return sh;
  }
  function xlDataSheet(spec, rows){
    const C = spec.cols || [], head = C.map(c => c.t + (c.req ? ' *' : ''));
    const aoa = [head].concat(rows.map(o => C.map(c => { let v = c.out ? c.out(o) : o[c.k]; if(v == null) v = ''; if(c.type === 'date' && v) v = toFa(normDate(v) || v); return v; })));
    const sh = XLSX.utils.aoa_to_sheet(aoa);
    sh['!cols'] = C.map((c, j) => ({wch: Math.min(48, Math.max(c.w || 10, String(head[j]).length + 2, ...aoa.slice(1, 80).map(r => String(r[j] == null ? '' : r[j]).length + 2)))}));
    if(aoa.length > 1 || C.length) sh['!autofilter'] = {ref: XLSX.utils.encode_range({s: {r: 0, c: 0}, e: {r: Math.max(0, aoa.length - 1), c: Math.max(0, C.length - 1)}})};
    return sh;
  }
  function xlWrite(spec, rows, tpl){
    const wb = xlBook();
    XLSX.utils.book_append_sheet(wb, xlDataSheet(spec, rows), (spec.sheet || spec.title).slice(0, 30));
    XLSX.utils.book_append_sheet(wb, xlGuide(spec, tpl ? ['این فایل نمونهٔ خالی است: ردیف‌ها را زیر سرستون‌ها پر کنید و در همان بخش «ورود از اکسل» بزنید.'] : ['این فایل خروجی داده‌های فعلی است و همین قالب برای ورود هم پذیرفته می‌شود.']), 'راهنما');
    XLSX.writeFile(wb, (tpl ? 'نمونهٔ ورود - ' : '') + spec.title + ' - ' + xlStamp() + '.xlsx');
  }
  /* ====== ورود اکسل برای فایل‌های قدیمی کاربران ======
     فایل‌های قدیمی هر کدام سرستون خودشان را دارند («پیمانکار»، «ش.ق»، «مبلغ (تومان)»…)، عنوان و ردیف خالی بالای جدول،
     چند برگه، تاریخ میلادی یا تاریخِ خودِ اکسل. پس:
       ۱) همهٔ برگه‌ها و سی ردیف اول گشته می‌شود و بهترین برگه و ردیف سرستون خودکار انتخاب می‌شود؛
       ۲) هر ستون سامانه با نام خودش، نام‌های رایج (alias) یا بخشی از نام به ستون فایل وصل می‌شود و کاربر می‌تواند عوضش کند؛
       ۳) مبلغ با «ریال/تومان/میلیون/میلیارد» در سرستون یا خانه درست خوانده می‌شود (ذخیره همیشه ریال)؛
       ۴) نام طرف‌ها با پرونده‌های سامانه یکی می‌شود؛ سند تکراری (در سامانه یا دو بار در فایل) جدا نشان داده و رد می‌شود؛
       ۵) خانهٔ خطادار همان‌جا درست‌شدنی است و ردیف‌های خطادار به اکسل برمی‌گردند؛
       ۶) کپی‌کردن خانه‌ها از اکسل و چسباندن هم مثل فایل کار می‌کند. */
  const xlHk = c => [c.t].concat(c.alias || []).map(xlNk).filter(Boolean);
  function xlHScore(c, h){
    h = xlNk(h); if(!h) return 0;
    const ks = xlHk(c); if(ks.indexOf(h) !== -1) return 3;
    /* تطبیق بخشی — نام بلندتر (دقیق‌تر) برنده است: «مبلغ پرداختی (ریال)» به «مبلغ پرداختی» می‌رسد نه به «مبلغ» */
    let s = 0; ks.forEach(k => { if(k.length >= 3 && h.length >= 3 && (h.indexOf(k) !== -1 || k.indexOf(h) !== -1)) s = Math.max(s, 2 + Math.min(k.length, h.length) / 100); });
    return s;
  }
  /* بهترین وصل ستون‌ها در یک ردیف: جفت‌های پرامتیاز اول، هر ستون فایل فقط یک بار */
  function xlMapRow(C, H){
    const P = []; C.forEach((c, j) => (H || []).forEach((h, i) => { const s = xlHScore(c, h); if(s) P.push([s, j, i]); }));
    P.sort((a, b) => b[0] - a[0] || a[2] - b[2]);
    const map = C.map(() => -1), used = new Set(); let score = 0;
    P.forEach(([s, j, i]) => { if(map[j] >= 0 || used.has(i)) return; map[j] = i; used.add(i); score += s; });
    return {map, score};
  }
  function xlGuess(spec, aoa){
    const C = spec.cols || []; let best = null;
    for(let i = 0; i < Math.min(30, aoa.length); i++){ const r = xlMapRow(C, aoa[i]); const n = r.map.filter(x => x >= 0).length;
      if(n >= Math.max(1, Math.min(2, C.length)) && (!best || r.score > best.score)) best = {hi: i, map: r.map, score: r.score}; }
    return best;
  }
  /* خانهٔ اکسل ← متن: تاریخِ اکسل میلادی است و بعد شمسی می‌شود؛ عدد بزرگ بی نماد علمی */
  function xlCell(v){
    if(v == null) return '';
    if(v instanceof Date){ if(isNaN(v)) return ''; const d = new Date(v.getTime() + 12 * 3600e3); return d.getUTCFullYear() + '/' + (d.getUTCMonth() + 1) + '/' + d.getUTCDate(); }
    if(typeof v === 'number') return Number.isInteger(v) ? v.toLocaleString('en', {useGrouping: false}) : String(+v.toFixed(6));
    return String(v).replace(/\s+/g, ' ').trim();
  }
  async function xlLoadFile(file){
    const csv = /\.(csv|txt|tsv)$/i.test(file.name || '');
    const wb = XLSX.read(await file.arrayBuffer(), Object.assign({type: 'array', cellDates: true}, csv ? {codepage: 65001} : {}));
    const sheets = wb.SheetNames.filter(n => xlNk(n) !== xlNk('راهنما')).map(n => ({n, aoa: XLSX.utils.sheet_to_json(wb.Sheets[n], {header: 1, raw: true, defval: ''}).map(r => (r || []).map(xlCell))}))
      .filter(s => s.aoa.some(r => r.some(Boolean)));
    return {file: file.name, sheets};
  }
  function xlLoadText(t){
    const aoa = String(t || '').replace(/\r/g, '').split('\n').map(l => l.split('\t').map(x => x.replace(/^"|"$/g, '').trim())).filter(r => r.some(Boolean));
    return {file: 'خانه‌های چسبانده‌شده', sheets: aoa.length ? [{n: 'چسبانده‌شده', aoa}] : []};
  }
  /* بهترین برگه و سرستون برای یک مشخصه؛ اگر سرستونی شناخته نشد، ردیف اول سرستون و وصل دستی */
  function xlFit(spec, src, keepSheet){
    let best = null;
    src.sheets.forEach((s, si) => { if(keepSheet != null && si !== keepSheet) return; const g = xlGuess(spec, s.aoa); if(g && (!best || g.score > best.score)) best = Object.assign({si}, g); });
    if(!best){ const si = keepSheet != null ? keepSheet : 0; best = {si, hi: 0, map: (spec.cols || []).map(() => -1), score: 0}; }
    src.si = best.si; src.hi = best.hi; src.map = best.map; src.score = best.score; return src;
  }
  /* مبلغ: «۱۲٬۵۰۰٬۰۰۰ ریال»، «12.5 میلیون»، «» منفی؛ «تومان» در خانه یا سرستون ×۱۰ (ذخیره همیشه ریال) */
  function xlMoney(v, hdr){
    let s = toEn(String(v)).replace(/[٫]/g, '.').trim(); const H = normKey(String(hdr || ''));
    const neg = /^\(.*\)$/.test(s) || /^-/.test(s) || /^[−–]/.test(s);
    let m = 1; const unitOf = x => /میلیارد/.test(x) ? 1e9 : /میلیون/.test(x) ? 1e6 : /هزار/.test(x) ? 1e3 : 1;
    m *= unitOf(s) * unitOf(H);
    if(/تومان|تومن/.test(s) || (/تومان|تومن/.test(H) && !/ریال/.test(s))) m *= 10;
    s = s.replace(/[,٬،\s]/g, '').replace(/[^\d.]/g, '');
    if(!s || (s.match(/\./g) || []).length > 1) return NaN;
    const n = parseFloat(s) * m; return isFinite(n) ? Math.round(neg ? -n : n) : NaN;
  }
  /* یک ردیف از مقادیر خام (از فایل یا ویرایش دستی) ← مقدار، خطا و یادداشت */
  function xlRow(spec, raw, hdr){
    const C = spec.cols || [], o = {}, err = {}, note = {};
    C.forEach(c => { let v = String(raw[c.k] == null ? '' : raw[c.k]).trim();
      if(!v){ if(c.req) err[c.k] = 'خالی است'; return; }
      const t = c.type || 'text';
      if(t === 'date'){ const d = normDate(v); if(!d) err[c.k] = 'تاریخ خوانده نشد'; else o[c.k] = d; }
      else if(t === 'money'){ const n = xlMoney(v, hdr && hdr[c.k]); if(!isFinite(n)) err[c.k] = 'مبلغ خوانده نشد'; else o[c.k] = n; }
      else if(t === 'num'){ const n = parseFloat(toEn(v).replace(/[٫]/g, '.').replace(/[,٬\s]/g, '')); if(!isFinite(n)) err[c.k] = 'عدد نیست'; else o[c.k] = n; }
      else if(t === 'sel'){ if(c.syn){ const sy = Object.keys(c.syn).find(x => xlNk(x) === xlNk(v)); if(sy) v = c.syn[sy]; } const L = typeof c.opts === 'function' ? c.opts() : (c.opts || []);
        const hit = L.find(x => xlNk(x) === xlNk(v)) || L.find(x => xlNk(x).indexOf(xlNk(v)) === 0) || (xlNk(v).length >= 3 ? L.find(x => xlNk(v).indexOf(xlNk(x)) !== -1) : null);
        if(hit){ o[c.k] = hit; if(xlNk(hit) !== xlNk(raw[c.k])) note[c.k] = 'از «' + String(raw[c.k]).slice(0, 24) + '»'; } else if(c.free) o[c.k] = v; else err[c.k] = 'مقدار مجاز نیست'; }
      else o[c.k] = v.slice(0, c.max || 400); });
    if(spec.check) try{ spec.check(o, err, note); }catch(e){}
    return {o, raw, err, note};
  }
  function xlParse(spec){
    const src = xl.src, S = src.sheets[src.si], C = spec.cols || [], H = S.aoa[src.hi] || [];
    const hdr = {}; C.forEach((c, j) => { hdr[c.k] = src.map[j] >= 0 ? H[src.map[j]] : ''; });
    const rows = [];
    S.aoa.slice(src.hi + 1).forEach((r, li) => {
      if(!(r || []).some(x => String(x).trim())) return;
      /* ردیف «جمع کل» پایین جدول (اولین خانه «جمع…» و بقیه فقط عدد) */
      { const ne = (r || []).filter(x => String(x).trim()); if(ne.length && /^(جمع|مجموع|total|sum)/i.test(String(ne[0]).trim()) && ne.slice(1).every(x => /^[\d.,٬٫\s()\-]+$/.test(toEn(String(x))))) return; }
      const raw = {}; C.forEach((c, j) => { raw[c.k] = src.map[j] >= 0 ? String(r[src.map[j]] == null ? '' : r[src.map[j]]).trim() : ''; });
      rows.push(Object.assign(xlRow(spec, raw, hdr), {line: src.hi + li + 2}));
    });
    xlDups(spec, rows);
    const missing = C.filter((c, j) => c.req && !c.auto && src.map[j] < 0 && !(c.reqOr && C.some((c2, j2) => c2.k === c.reqOr && src.map[j2] >= 0))).map(c => c.t);
    xl.res = {rows, missing, sheet: S.n, file: src.file, hdr, read: rows.length};
  }
  /* تکراری: در سامانه یا دو بار در همین فایل (کلید هر مشخصه: spec.dupKey) */
  function xlDups(spec, rows){
    if(!spec.dupKey) return;
    let have = new Set(); try{ have = spec.dupMap ? spec.dupMap() : (spec.dupHave ? spec.dupHave() : new Set()); }catch(e){}
    const seen = new Map();
    rows.forEach(r => { delete r.dup; delete r.ex; delete r.diff; if(Object.keys(r.err).length) return; let k = ''; try{ k = spec.dupKey(r.o); }catch(e){} if(!k) return;
      if(have.has(k)){ r.dup = 'در سامانه هست';
        /* سند موجودِ همان ردیف و تفاوت خانه‌های پرشده با آن (برای «به‌روزرسانی موجودها») */
        const ex = have.get ? have.get(k) : null; if(ex && spec.diff){ r.ex = ex; try{ r.diff = spec.diff(r.o, ex); }catch(e){ r.diff = null; } } }
      else if(seen.has(k)) r.dup = 'تکرار سطر ' + toFa(seen.get(k)); else seen.set(k, r.line); });
  }
  function xlRecheck(i){
    const S = xl.spec, r = xl.res && xl.res.rows[i]; if(!S || !r) return;
    const n = xlRow(S, r.raw, xl.res.hdr); r.o = n.o; r.err = n.err; r.note = n.note; xlDups(S, xl.res.rows);
  }
  /* ---------- پنجره ---------- */
  const xl = {k: '', spec: null, res: null, src: null, busy: false, dupOn: false, dupMode: 'skip'};
  /* دسته‌بندی ردیف‌ها بنا به انتخاب تکراری‌ها: تازه، به‌روزرسانی، رد */
  const xlUpd = r => xl.dupMode === 'update' && r.dup && r.ex && r.diff && r.diff.n > 0 && !r.done;
  const xlNew = r => !Object.keys(r.err).length && !r.done && (!r.dup || xl.dupMode === 'add');
  /* آخرین ورود هر بخش (در همین دستگاه، برای هر پروژه): شناسهٔ سندهای تازه و مقدار قبلیِ سندهای به‌روزشده */
  const xlUndoK = S => { let pj = ''; try{ pj = (document.getElementById('projectName') || {}).value || ''; }catch(e){} return 'siteLogM.xlUndo.v1:' + pj + ':' + (S && (S.kindOf || S.title) || ''); };
  function xlUndoGet(S){ try{ const v = JSON.parse(localStorage.getItem(xlUndoK(S)) || 'null'); return v && Date.now() - v.at < 14 * 864e5 ? v : null; }catch(e){ return null; } }
  function xlUndoSet(S, v){ try{ if(v) localStorage.setItem(xlUndoK(S), JSON.stringify(v)); else localStorage.removeItem(xlUndoK(S)); }catch(e){} }
  function xlModal(){
    let m = document.getElementById('xlHubM'); if(m) return m;
    m = document.createElement('div'); m.id = 'xlHubM'; m.className = 'modal-bg'; m.hidden = true;
    m.innerHTML = '<div class="modal xlh"><div class="xlh-hd"><span class="xlh-ic">' + XL_I.xl + '</span><div><b id="xlhT"></b><small id="xlhS"></small></div><button type="button" class="ico-btn" data-xlx aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div><div class="xlh-bd" id="xlhB"></div></div>';
    document.body.appendChild(m);
    m.addEventListener('click', e => { if(e.target === m || e.target.closest('[data-xlx]')){ if(!xl.busy){ m.hidden = true; xl.res = null; xl.src = null; } return; }
      const b = e.target.closest('[data-xla]'); if(!b) return; xlAct(b.dataset.xla, b); });
    m.addEventListener('change', e => {
      if(e.target.matches('[data-xlfile]') && e.target.files[0]){ const f = e.target.files[0]; e.target.value = ''; xlTake(f); return; }
      if(e.target.matches('[data-xlmap]')){ xl.src.map[+e.target.dataset.xlmap] = +e.target.value; xlParse(xl.spec); xlPaint(); return; }
      if(e.target.matches('[data-xldupm]')){ xl.dupMode = e.target.value; xl.dupOn = xl.dupMode === 'add'; xlPaint(); return; } });
    /* چسباندن خانه‌های اکسل */
    m.addEventListener('paste', e => { const t = e.clipboardData && e.clipboardData.getData('text/plain'); if(!t || !/\t|\n/.test(t)) return;
      if(e.target.closest && e.target.closest('[data-xle]')) return; e.preventDefault(); xlTakeText(t); });
    /* ویرایش خانهٔ خطادار در پیش‌نمایش */
    const edit = td => { const [i, k] = td.dataset.xle.split('|'); const r = xl.res && xl.res.rows[+i]; if(!r) return; const v = td.textContent.trim(); if(v === String(r.raw[k] || '')) return; r.raw[k] = v; xlRecheck(+i); xlPaint(); };
    m.addEventListener('focusout', e => { const td = e.target.closest && e.target.closest('[data-xle]'); if(td) edit(td); });
    m.addEventListener('keydown', e => { const td = e.target.closest && e.target.closest('[data-xle]'); if(td && e.key === 'Enter'){ e.preventDefault(); td.blur(); } });
    ['dragover', 'drop'].forEach(ev => m.addEventListener(ev, e => { const z = e.target.closest && e.target.closest('.xlh-drop'); if(!z) return; e.preventDefault();
      if(ev === 'drop' && e.dataTransfer && e.dataTransfer.files[0]) xlTake(e.dataTransfer.files[0]); }));
    return m;
  }
  function xlPaint(){
    const S = xl.spec, B = document.getElementById('xlhB'); if(!S || !B) return;
    document.getElementById('xlhT').textContent = 'اکسل · ' + S.title;
    document.getElementById('xlhS').textContent = S.sub || 'دانلود داده‌ها با راهنما، یا ورود گروهی از فایل اکسل';
    const canImp = !!(S.save || (S.custom && S.custom.imp));
    const subs = S.subs ? '<div class="xlh-subs">' + S.subs.map(([k, t]) => '<button type="button" class="' + (xl.k === k ? 'on' : '') + '" data-xla="sub" data-k="' + k + '">' + esc(t) + '</button>').join('') + '</div>' : '';
    if(xl.res){ B.innerHTML = subs + xlPreviewHtml(); return; }
    B.innerHTML = subs + '<div class="xlh-cards">'
      + '<div class="xlh-c"><span class="xlh-ci">' + XL_I.dl + '</span><b>دانلود داده‌ها</b><small>همهٔ ردیف‌های این بخش در یک فایل اکسل، همراه برگهٔ «راهنما» که هر ستون را توضیح می‌دهد.</small>'
      +   '<button type="button" class="xlh-b pri" data-xla="exp">' + XL_I.dl + '<span>دانلود اکسل</span></button></div>'
      + '<div class="xlh-c' + (canImp ? '' : ' off') + '"><span class="xlh-ci up">' + XL_I.up + '</span><b>ورود از اکسل</b>'
      +   (canImp ? (S.custom && S.custom.imp ? '<small>فایل را اینجا بدهید؛ پیش از ثبت همه‌چیز را می‌بینید.</small>'
                  : '<small>همان فایل قدیمی خودتان را بدهید؛ لازم نیست شکلش را عوض کنید. سامانه ستون‌ها (پیمانکار، شماره، مبلغ، تاریخ…) را خودش پیدا می‌کند و پیش از ثبت همه‌چیز را نشان می‌دهد.</small>')
               + '<div class="xlh-steps"><label class="xlh-drop"><input type="file" accept=".xlsx,.xls,.xlsm,.csv" data-xlfile hidden>' + XL_I.up + '<span>انتخاب فایل یا رها کردن اینجا</span></label>'
               + (S.cols && !(S.custom && S.custom.imp) ? '<textarea class="xlh-paste" rows="2" placeholder="یا: خانه‌ها را در اکسل انتخاب و کپی کنید (همراه سرستون) و اینجا بچسبانید — Ctrl+V"></textarea>'
                 + '<button type="button" class="xlh-b ghost" data-xla="tpl">' + XL_I.doc + '<span>فایل نمونهٔ خالی (اختیاری)</span></button>' : '') + '</div>'
             : '<small>ورود گروهی برای این بخش هنوز فعال نیست؛ دانلود کار می‌کند.</small>')
      + '</div></div>'
      + (function(){ const u = xlUndoGet(S); return u ? '<div class="xlh-undo"><span>آخرین ورود: <b>' + esc(u.file || 'اکسل') + '</b> · ' + esc(u.d) + ' · ' + [u.n ? toFa(u.n) + ' سند تازه' : '', u.u ? toFa(u.u) + ' به‌روزرسانی' : ''].filter(Boolean).join('، ') + '</span><button type="button" class="xlh-b" data-xla="undo">↶ برگرداندن</button></div>' : ''; })()
      + (S.cols ? '<details class="xlh-cols"><summary>ستون‌هایی که سامانه می‌شناسد (' + toFa(S.cols.length) + ')</summary><div>' + S.cols.map(c => '<span class="' + (c.req ? 'rq' : '') + '"><b>' + esc(c.t) + (c.req ? ' *' : '') + '</b><small>' + esc(XL_T[c.type || 'text'] || '') + (c.help ? ' — ' + esc(c.help) : '') + (c.alias && c.alias.length ? ' · نام‌های دیگر: ' + esc(c.alias.slice(0, 5).join('، ')) : '') + '</small></span>').join('') + '</div></details>' : '');
    const ta = B.querySelector('.xlh-paste'); if(ta) ta.addEventListener('input', () => { if(/\t/.test(ta.value) && /\n/.test(ta.value)){ const t = ta.value; ta.value = ''; xlTakeText(t); } });
  }
  const xlCL = i => { let s = ''; i++; while(i > 0){ const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  function xlPreviewHtml(){
    const S = xl.spec, R = xl.res, C = S.cols || [], src = xl.src, sh = src.sheets[src.si], H = sh.aoa[src.hi] || [];
    const bad = R.rows.filter(r => Object.keys(r.err).length).length, dup = R.rows.filter(r => !Object.keys(r.err).length && r.dup).length;
    const good = R.rows.filter(xlNew).length, upd = R.rows.filter(xlUpd).length, done = R.rows.filter(r => r.done).length;
    const sysDup = R.rows.filter(r => !Object.keys(r.err).length && r.ex).length, sysChg = R.rows.filter(r => r.ex && r.diff && r.diff.n > 0 && !r.done).length;
    const mapped = C.filter((c, j) => src.map[j] >= 0).length, unused = H.map((h, i) => [h, i]).filter(([h, i]) => String(h).trim() && src.map.indexOf(i) === -1);
    /* پیشنهاد نوع سند دیگر وقتی ستون‌های فایل به آن بیشتر می‌خورد */
    let sug = ''; if(S.kindOf){ let bk = '', bs = src.score || 0; (S.subs || []).forEach(([k]) => { if(k === xl.k || !XL_SPECS[k]) return; const g = xlGuess(XL_SPECS[k], sh.aoa); if(g && g.score > bs + 2){ bs = g.score; bk = k; } });
      if(bk) sug = '<div class="xlh-sug">ستون‌های این فایل بیشتر به «' + esc(XL_SPECS[bk].title) + '» می‌خورد. <button type="button" class="xlh-b" data-xla="sub" data-k="' + bk + '">ورود به‌عنوان ' + esc(XL_SPECS[bk].title) + '</button></div>'; }
    const opt = (j) => '<option value="-1">— در فایل نیست —</option>' + H.map((h, i) => String(h).trim() ? '<option value="' + i + '"' + (src.map[j] === i ? ' selected' : '') + '>' + esc(xlCL(i) + ' · ' + String(h).slice(0, 40)) + '</option>' : '').join('');
    const sample = j => { if(src.map[j] < 0) return ''; const r = sh.aoa.slice(src.hi + 1).find(r => String(r[src.map[j]] || '').trim()); return r ? String(r[src.map[j]]).slice(0, 30) : ''; };
    return '<div class="xlh-sum"><span class="ok">' + toFa(good) + ' ردیف آمادهٔ ثبت</span>' + (dup ? '<span class="dup">' + toFa(dup) + ' تکراری</span>' : '') + (bad ? '<span class="bad">' + toFa(bad) + ' ردیف خطادار</span>' : '') + (done ? '<span class="ok">✓ ' + toFa(done) + ' ثبت شد</span>' : '')
      + '<small>' + esc(R.file || '') + (src.sheets.length > 1 ? '' : ' · برگهٔ «' + esc(R.sheet || '') + '»') + ' · سرستون در سطر ' + toFa(src.hi + 1) + '</small></div>'
      + (src.sheets.length > 1 ? '<div class="xlh-shs"><small>برگه:</small>' + src.sheets.map((s, i) => '<button type="button" class="' + (i === src.si ? 'on' : '') + '" data-xla="sheet" data-i="' + i + '">' + esc(s.n) + '</button>').join('') + '</div>' : '')
      + sug
      + (R.missing && R.missing.length ? '<div class="xlh-warn">ستون الزامی پیدا نشد: <b>' + R.missing.map(esc).join('، ') + '</b> — در «ستون‌های فایل» پایین، ستون درست را انتخاب کنید.</div>' : '')
      + '<details class="xlh-map"' + ((R.missing && R.missing.length) || mapped < Math.min(3, C.length) ? ' open' : '') + '><summary><b>ستون‌های فایل</b><small>' + toFa(mapped) + ' از ' + toFa(C.length) + ' ستون سامانه پیدا شد' + (unused.length ? ' · ' + toFa(unused.length) + ' ستون فایل استفاده نشد' : '') + ' — برای تغییر باز کنید</small></summary>'
      +   '<div class="xlh-mg">' + C.map((c, j) => '<label class="' + (src.map[j] >= 0 ? 'on' : (c.req ? 'rq' : '')) + '"><u>' + esc(c.t) + (c.req ? ' *' : '') + '</u><select data-xlmap="' + j + '">' + opt(j) + '</select><small>' + esc(sample(j)) + '</small></label>').join('') + '</div>'
      +   (unused.length ? '<div class="xlh-un">استفاده نشد: ' + unused.slice(0, 20).map(([h, i]) => '<i>' + esc(xlCL(i) + ' · ' + String(h).slice(0, 30)) + '</i>').join('') + '</div>' : '')
      + '</details>'
      + '<div class="xlh-tw"><table class="xlh-t"><thead><tr><th>سطر</th>' + C.map((c, j) => '<th class="' + (src.map[j] >= 0 ? '' : 'nm') + '">' + esc(c.t) + '</th>').join('') + '<th></th></tr></thead><tbody>'
      + R.rows.slice(0, 400).map((r, i) => { const e = Object.keys(r.err).length, skip = !e && r.dup && !xl.dupOn;
          return '<tr class="' + (e ? 'bad' : '') + (skip ? ' dup' : '') + (r.done ? ' done' : '') + '"><td>' + toFa(r.line) + '</td>' + C.map(c => { const er = r.err[c.k], nt = r.note && r.note[c.k]; const v = r.o[c.k] != null ? r.o[c.k] : r.raw[c.k];
            const tx = c.type === 'money' && typeof v === 'number' ? toFa(v.toLocaleString('en')) : toFa(String(v == null ? '' : v));
            return er ? '<td class="er"><span contenteditable="true" spellcheck="false" data-xle="' + i + '|' + esc(c.k) + '" title="برای اصلاح بزنید و بنویسید">' + esc(String(r.raw[c.k] || '')) + '</span><em>' + esc(er) + '</em></td>'
              : '<td' + (nt ? ' class="nt' + (nt.charAt(0) === '!' ? ' w' : '') + '"' : '') + '>' + esc(tx) + (nt ? '<em>' + esc(nt.replace(/^!/, '')) + '</em>' : '') + '</td>'; }).join('')
            + '<td class="st">' + (r.done ? '✓' : e ? '✕' : r.dup ? (xl.dupMode === 'update' && r.ex
                ? (r.diff && r.diff.n ? '<em class="up" title="' + esc(r.diff.lines.join('\n')) + '">به‌روز می‌شود</em>' : '<em>بدون تغییر</em>')
                : '<em title="' + esc(r.dup) + '">' + esc(xl.dupMode === 'add' ? 'تکراری · ثبت می‌شود' : r.dup) + '</em>') : '') + '</td></tr>'
            /* تغییرات به‌روزرسانی در یک سطر تمام‌عرض زیر همان ردیف */
            + (xl.dupMode === 'update' && r.ex && r.diff && r.diff.n && !r.done ? '<tr class="xlh-drow"><td></td><td colspan="' + (C.length + 1) + '">' + r.diff.lines.map(l => '<span>' + esc(l) + '</span>').join('') + '</td></tr>' : ''); }).join('')
      + '</tbody></table>' + (R.rows.length > 400 ? '<div class="xlh-more">… و ' + toFa(R.rows.length - 400) + ' ردیف دیگر (همه ثبت می‌شوند)</div>' : '') + '</div>'
      + (bad ? '<small class="xlh-tip">خانه‌های قرمز را همین‌جا بزنید و درست کنید، یا «ردیف‌های خطادار» را دانلود، در اکسل اصلاح و دوباره بدهید.</small>' : '')
      + '<div class="xlh-prog" hidden><i></i><span></span></div>'
      + '<div class="xlh-ft"><button type="button" class="xlh-b" data-xla="back">فایل دیگر</button>'
      + (bad ? '<button type="button" class="xlh-b" data-xla="bad">' + XL_I.dl + '<span>ردیف‌های خطادار</span></button>' : '')
      + (dup ? '<label class="xlh-dk"><span>تکراری‌ها:</span><select data-xldupm>'
          + '<option value="skip"' + (xl.dupMode === 'skip' ? ' selected' : '') + '>رد شوند</option>'
          + (S.update && sysDup ? '<option value="update"' + (xl.dupMode === 'update' ? ' selected' : '') + '>موجودها به‌روز شوند (' + toFa(sysChg) + ' تغییر)</option>' : '')
          + '<option value="add"' + (xl.dupMode === 'add' ? ' selected' : '') + '>دوباره ثبت شوند</option></select></label>' : '')
      + '<span class="xlh-sp"></span>'
      + ((good || upd) ? '<button type="button" class="xlh-b pri" data-xla="save">' + XL_I.up + '<span>' + [good ? 'ثبت ' + toFa(good) + ' ردیف' : '', upd ? 'به‌روزرسانی ' + toFa(upd) : ''].filter(Boolean).join(' + ') + '</span></button>' : '')
      + (xlUndoGet(S) ? '<button type="button" class="xlh-b ghost" data-xla="undo">↶ برگرداندن آخرین ورود</button>' : '') + '</div>';
  }
  function xlStart(src){
    const S = xl.spec;
    if(!src.sheets.length){ showDialog('warn', 'ردیفی نیست', 'در این فایل داده‌ای پیدا نشد.'); return; }
    xl.src = xlFit(S, src); xl.dupOn = false; xl.dupMode = 'skip'; xlParse(S);
    if(!xl.res.rows.length){ showDialog('warn', 'ردیفی نیست', 'زیر سرستون‌ها ردیفی پیدا نشد.'); xl.res = null; xl.src = null; return; }
    xlPaint();
  }
  async function xlTake(file){
    const S = xl.spec; if(!S || !(await xlEnsure())) return;
    if(S.custom && S.custom.imp){ document.getElementById('xlHubM').hidden = true; try{ await S.custom.imp(file); }catch(e){ showDialog('err', 'خوانده نشد', friendlyErr(e)); } return; }
    let src; try{ src = await xlLoadFile(file); }catch(e){ showDialog('err', 'فایل خوانده نشد', 'این فایل اکسل معتبری نیست. اگر فایل رمز دارد، رمز را بردارید؛ یا خانه‌ها را کپی کنید و اینجا بچسبانید.'); return; }
    xlStart(src);
  }
  function xlTakeText(t){ const S = xl.spec; if(!S || !S.cols || (S.custom && S.custom.imp)) return; xlStart(xlLoadText(t)); }
  async function xlAct(a, b){
    const S = xl.spec; if(!S) return;
    if(a === 'back'){ xl.res = null; xl.src = null; xlPaint(); return; }
    if(a === 'sub'){ const k = b.dataset.k; if(XL_SPECS[k]){ xl.k = k; xl.spec = XL_SPECS[k]; xl.res = null;
      if(xl.src && xl.spec.cols){ xlFit(xl.spec, xl.src); xlParse(xl.spec); } else xl.src = null; xlPaint(); } return; }
    if(a === 'sheet'){ xlFit(S, xl.src, +b.dataset.i); xlParse(S); xlPaint(); return; }
    if(!(await xlEnsure())) return;
    if(a === 'tpl'){ xlWrite(S, [], true); return; }
    if(a === 'bad'){ const C = S.cols || [], wb = xlBook();
      const aoa = [C.map(c => c.t).concat(['خطا', 'سطر در فایل اصلی'])].concat(xl.res.rows.filter(r => Object.keys(r.err).length).map(r => C.map(c => r.raw[c.k] || '').concat([Object.keys(r.err).map(k => (C.find(c => c.k === k) || {}).t + ': ' + r.err[k]).join('؛ '), toFa(r.line)])));
      const sh = XLSX.utils.aoa_to_sheet(aoa); sh['!cols'] = aoa[0].map(() => ({wch: 22})); XLSX.utils.book_append_sheet(wb, sh, 'خطادار'); XLSX.writeFile(wb, 'ردیف‌های خطادار - ' + S.title + ' - ' + xlStamp() + '.xlsx'); return; }
    if(a === 'exp'){
      if(S.custom && S.custom.exp){ try{ await S.custom.exp(); }catch(e){ showDialog('err', 'دانلود نشد', friendlyErr(e)); } return; }
      b.disabled = true; try{ const rows = S.rows ? await S.rows() : []; if(S.cols) xlWrite(S, rows, false); else if(S.tables) xlTables(S); }catch(e){ showDialog('err', 'دانلود نشد', friendlyErr(e)); } b.disabled = false; return; }
    if(a === 'save'){
      const G = xl.res.rows.filter(xlNew), U = S.update ? xl.res.rows.filter(xlUpd) : []; if((!G.length && !U.length) || xl.busy) return;
      xl.busy = true; b.disabled = true; const pg = document.querySelector('#xlhB .xlh-prog'); if(pg) pg.hidden = false;
      const prog = (n, t) => { if(!pg) return; pg.querySelector('i').style.width = Math.round(n / t * 100) + '%'; pg.querySelector('span').textContent = toFa(n) + ' از ' + toFa(t); };
      let ok = 0, fail = 0, upOk = 0; const undo = {at: Date.now(), d: toFa(todayShamsi()), file: xl.res.file || '', created: [], updated: []};
      try{ if(G.length){ const res = await S.save(G.map(r => r.o), prog); ok = res && res.ok != null ? res.ok : G.length; fail = res && res.fail || 0; (res && res.created || []).forEach(c => undo.created.push(c)); if(!fail) G.forEach(r => { r.done = true; }); } }
      catch(e){ fail = G.length; showDialog('err', 'ثبت کامل نشد', friendlyErr(e)); }
      /* به‌روزرسانی سندهای موجود فقط با خانه‌های پرشده‌ای که فرق دارند؛ مقدار قبلی برای برگرداندن نگه داشته می‌شود */
      if(U.length){ try{ const res = await S.update(U, prog); upOk = res.ok || 0; fail += res.fail || 0; (res.undo || []).forEach(u => undo.updated.push(u)); U.forEach(r => { if(!r.updFail) r.done = true; }); }catch(e){ showDialog('err', 'به‌روزرسانی کامل نشد', friendlyErr(e)); } }
      xl.busy = false; try{ clearNetCache(); }catch(e){}
      if(undo.created.length || undo.updated.length){ undo.n = undo.created.length; undo.u = undo.updated.length; xlUndoSet(S, undo); }
      if(ok || upOk){ try{ shrToast([ok ? toFa(ok) + ' ردیف ثبت شد' : '', upOk ? toFa(upOk) + ' سند به‌روز شد' : ''].filter(Boolean).join(' · ') + (fail ? ' · ' + toFa(fail) + ' ناموفق' : '')); }catch(e){} try{ S.after && S.after(); }catch(e){} }
      xlPaint(); }
    if(a === 'undo'){
      const u = xlUndoGet(S); if(!u || xl.busy) return;
      if(!(await askConfirm('برگرداندن آخرین ورود از اکسل', 'ورود «' + (u.file || 'اکسل') + '» (' + u.d + '): ' + [u.n ? toFa(u.n) + ' سند تازه به سطل بازیافت می‌رود' : '', u.u ? toFa(u.u) + ' سند به مقدار قبلی برمی‌گردد' : ''].filter(Boolean).join(' و ') + '.', 'برگرداندن'))) return;
      xl.busy = true; let bad = 0;
      for(const c of (u.created || [])){ try{ await supaAction({action: 'delete', target: c.kind, id: c.id}); }catch(e){ bad++; } }
      for(const x of (u.updated || [])){ try{ await supaFetch(x.tbl + '?id=eq.' + encodeURIComponent(x.id), {method: 'PATCH', body: x.before}); }catch(e){ bad++; } }
      xl.busy = false; xlUndoSet(S, null); try{ clearNetCache(); }catch(e){}
      try{ shrToast('ورود برگردانده شد' + (bad ? ' · ' + toFa(bad) + ' مورد نشد' : '')); }catch(e){} try{ S.after && S.after(); }catch(e){}
      xl.res = null; xl.src = null; xlPaint(); return; }
  }
  /* بخش بی‌مشخصه: هر جدول صفحه یک برگه + راهنمای ستون‌ها */
  function xlTables(S){
    const host = document.getElementById(S.area); const T = host ? Array.from(host.querySelectorAll('table')).filter(t => t.offsetParent) : [];
    if(!T.length){ showDialog('warn', 'جدولی نیست', 'در این صفحه جدولی برای دانلود پیدا نشد.'); return; }
    const wb = xlBook(), cols = [];
    T.slice(0, 12).forEach((t, i) => { const aoa = Array.from(t.rows).map(r => Array.from(r.cells).map(c => toFa(c.innerText.replace(/\s+/g, ' ').trim())));
      const sh = XLSX.utils.aoa_to_sheet(aoa); sh['!cols'] = (aoa[0] || []).map(() => ({wch: 18}));
      XLSX.utils.book_append_sheet(wb, sh, ((t.closest('[data-title]') || {}).dataset || {}).title || ('جدول ' + toFa(i + 1))); (aoa[0] || []).forEach(h => { if(h && cols.indexOf(h) === -1) cols.push(h); }); });
    XLSX.utils.book_append_sheet(wb, xlGuide({title: S.title, cols: cols.map(t => ({t, help: 'همان ستون صفحه'}))}, ['این خروجی همان جدول‌هایی است که الان در صفحه می‌بینید.']), 'راهنما');
    XLSX.writeFile(wb, S.title + ' - ' + xlStamp() + '.xlsx');
  }
  function xlOpen(k){
    if(k === 'doc:cur') k = 'doc:' + (ADM_ORDER.indexOf(admCat) !== -1 ? admCat : 'contract');
    let S = XL_SPECS[k];
    if(!S){ const x = (typeof wsMod === 'function') ? wsMod(k) : null; S = {title: (x && x.t) || 'این بخش', area: x && x.area, tables: true}; }
    xl.k = k; xl.spec = S; xl.res = null; xlModal().hidden = false; xlPaint();
  }
  window.xlOpen = xlOpen;
  /* رها کردن فایل اکسل روی صفحهٔ اسناد = پنجرهٔ ورود همان دسته با همان فایل
     فقط روی فهرستِ خودِ پنج نوع سند (صورت وضعیت، قرارداد، نامه، صورتجلسه، اسناد طراحی) و فقط وقتی هیچ فرم/کادر پیوستی زیر فایل نیست.؛ و آرشیو/فرم‌ها اصلاً مستثنا نبود — پیوستِ اکسلِ یک فرم «ورود قرارداد» حساب می‌شد. */
  (function(){ const isX = e => { const d = e.dataTransfer; return !!(d && d.types && Array.from(d.types).indexOf('Files') !== -1); };
    const NO = '.up-box, .up-field, .up-it, .dsm, .modal, .modal-bg, .fx-bg, .nf, form, .arc-new, input, textarea, [contenteditable], #secAdmarchive, #secAdmtrn, #secAdmchore, #secAdmall';
    const zone = t => { if(!t || !t.closest || !t.closest('#adminView') || t.closest(NO)) return false;
      const sec = t.closest('[id^="secAdm"]'); if(!sec || !/^secAdm(statement|contract|letter|minute|design)$/.test(sec.id)) return false;
      /* فرم ثبت/ویرایشِ باز در همین بخش: فایل مال پیوست آن است */
      if(document.querySelector('#adminView .nf.open, .modal-bg:not([hidden]) .up-field, .fx-bg .up-field')) return false;
      return true; };
    let hot = 0; const av0 = () => document.getElementById('adminView');
    document.addEventListener('dragover', e => { if(!xlOk() || !isX(e) || !zone(e.target)){ if(hot){ hot = 0; const av = av0(); if(av) av.classList.remove('xl-drop'); } return; } e.preventDefault(); if(!hot){ hot = 1; const av = av0(); if(av) av.classList.add('xl-drop'); } });
    document.addEventListener('dragleave', e => { if(hot && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('#adminView'))){ hot = 0; const av = av0(); if(av) av.classList.remove('xl-drop'); } });
    document.addEventListener('drop', e => { const av = av0(); if(av) av.classList.remove('xl-drop'); const was = hot; hot = 0;
      if(!was || !zone(e.target)) return; const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if(!f) return;
      /* فایل غیراکسل اینجا کاری ندارد؛ به کار بقیه (پیوست کارت) سپرده می‌شود */
      if(!/\.(xlsx|xls|xlsm|csv)$/i.test(f.name)) return;
      e.preventDefault(); e.stopPropagation();
      xlOpen('doc:cur'); xlTake(f); }, true);
  })();
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-xlhub]'); if(!b) return; e.preventDefault(); e.stopPropagation(); xlOpen(b.dataset.xlhub); }, true);

  /* ---------- مشخصه‌ها ---------- */
  /* اسناد دفتر فنی: ستون‌ها با نام‌های رایج فایل‌های قدیمی؛ نام طرف با پروندهٔ سامانه یکی می‌شود؛ صورت وضعیت
     طرف و نام قرارداد را از قرارداد ثبت‌شده (با شماره یا نام) می‌گیرد؛ سند موجود تکراری ساخته نمی‌شود؛
     صورتجلسه: بندهای یک جلسه (موضوع + تاریخ) یک صورتجلسه می‌شوند. ثبت دسته‌ای ۴۰تایی با post. */
  const XL_PARTY = ['پیمانکار', 'نام پیمانکار', 'طرف', 'طرف قرارداد', 'نام طرف قرارداد', 'شرکت', 'نام شرکت', 'طرف حساب', 'تامین کننده', 'تأمین‌کننده', 'فروشنده', 'پیمانکار/شرکت', 'نام پیمانکار/شرکت', 'contractor'];
  const XL_RV = ['در حال تنظیم', 'بررسی داخلی', 'تأیید داخلی', 'بررسی پیمانکار', 'تأیید پیمانکار', 'بررسی کارفرما', 'تایید شده', 'پرداخت شده', 'رد داخلی', 'رد پیمانکار', 'رد کارفرما'];
  const XL_RV_SYN = {'پرداخت شد': 'پرداخت شده', 'پرداختی': 'پرداخت شده', 'تسویه': 'پرداخت شده', 'تسویه شده': 'پرداخت شده', 'تسویه شد': 'پرداخت شده', 'پرداخت': 'پرداخت شده',
    'تایید': 'تایید شده', 'تأیید': 'تایید شده', 'تأیید شده': 'تایید شده', 'تایید شد': 'تایید شده', 'تأیید شد': 'تایید شده', 'تایید کارفرما': 'تایید شده', 'تأیید کارفرما': 'تایید شده', 'تأیید نهایی': 'تایید شده', 'تایید نهایی': 'تایید شده',
    'نزد کارفرما': 'بررسی کارفرما', 'کارفرما': 'بررسی کارفرما', 'ارسال به کارفرما': 'بررسی کارفرما', 'نزد پیمانکار': 'بررسی پیمانکار', 'برگشت به پیمانکار': 'بررسی پیمانکار', 'در حال بررسی': 'بررسی داخلی', 'بررسی': 'بررسی داخلی', 'رد': 'رد کارفرما', 'رد شد': 'رد کارفرما', 'پیش‌نویس': 'در حال تنظیم'};
  const XL_DOC = {
    statement: [
      {t: 'نام قرارداد', req: 1, reqOr: 'شماره قرارداد', alias: ['قرارداد', 'عنوان قرارداد', 'موضوع قرارداد', 'نام پیمان', 'عنوان پیمان'], help: 'یا «شماره قرارداد»؛ اگر قرارداد در سامانه هست، بقیه خودکار پر می‌شود'},
      {t: 'شماره قرارداد', alias: ['ش قرارداد', 'ش.ق', 'شق', 'کد قرارداد', 'شماره پیمان', 'شماره قراداد']},
      {t: 'طرف قرارداد', req: 1, auto: 1, alias: XL_PARTY, help: 'خالی = از قرارداد ثبت‌شده'},
      {t: 'شماره صورت وضعیت', alias: ['شماره', 'ش صورت وضعیت', 'شماره ص.و', 'شماره صورتوضعیت', 'شماره صورت‌وضعیت', 'صورت وضعیت شماره', 'شماره ص و', 'ردیف صورت وضعیت', 'صورت وضعیت', 'ش.ص.و']},
      {t: 'نوع صورت وضعیت', type: 'sel', opts: () => ST_TYPES, alias: ['نوع', 'موقت/قطعی', 'نوع ص.و'], syn: {'علی الحساب': 'موقت', 'علی‌الحساب': 'موقت', 'موقتی': 'موقت', 'نهایی': 'قطعی'}},
      {t: 'مبلغ صورت وضعیت', type: 'money', alias: ['مبلغ', 'مبلغ ناخالص', 'مبلغ کل', 'کارکرد', 'مبلغ کارکرد', 'جمع کارکرد', 'مبلغ درخواستی', 'مبلغ ص.و', 'مبلغ صورتوضعیت', 'مبلغ صورت‌وضعیت', 'ناخالص']},
      {t: 'مبلغ پرداختی', type: 'money', alias: ['پرداختی', 'پرداخت شده', 'مبلغ پرداخت', 'پرداخت', 'مبلغ پرداخت شده', 'واریزی', 'مبلغ واریزی', 'پرداخت‌شده']},
      {t: 'تاریخ ارسال', type: 'date', alias: ['تاریخ', 'تاریخ صورت وضعیت', 'تاریخ ارائه', 'تاریخ دریافت', 'تاریخ تحویل', 'تاریخ ص.و', 'تاریخ صورتوضعیت']},
      {t: 'وضعیت', type: 'sel', opts: () => XL_RV, syn: XL_RV_SYN, free: false, alias: ['وضعیت رسیدگی', 'مرحله', 'وضعیت پرداخت', 'وضعیت صورت وضعیت', 'وضعیت ص.و'], help: 'خالی = «در حال تنظیم»؛ برای سوابق قدیمی معمولاً «پرداخت شده» یا «تایید شده»'},
      {t: 'توضیحات', alias: ['ملاحظات', 'توضیح', 'یادداشت', 'شرح']},
      {t: 'مسئول', type: 'who', alias: ['مسئول پیگیری', 'کارشناس', 'تهیه کننده']}],
    contract: [
      {t: 'عنوان قرارداد', req: 1, reqOr: 'موضوع قرارداد', alias: ['نام قرارداد', 'قرارداد', 'عنوان', 'عنوان پیمان', 'نام پیمان'], help: 'خالی = همان موضوع'},
      {t: 'موضوع قرارداد', alias: ['موضوع', 'شرح قرارداد', 'شرح کار', 'موضوع کار', 'شرح']},
      {t: 'شماره قرارداد', alias: ['شماره', 'ش قرارداد', 'ش.ق', 'کد قرارداد', 'شماره پیمان', 'شماره قراداد']},
      {t: 'طرف قرارداد', req: 1, alias: XL_PARTY},
      {t: 'نوع سند', alias: ['نوع', 'نوع قرارداد'], help: 'مثلاً قرارداد، الحاقیه، فاکتور'},
      {t: 'مبلغ قرارداد', type: 'money', alias: ['مبلغ', 'مبلغ کل', 'مبلغ پیمان', 'ارزش قرارداد', 'مبلغ اولیه', 'مبلغ قرارداد اولیه', 'مبلغ ناخالص']},
      {t: 'مبلغ پرداختی', type: 'money', alias: ['پرداختی', 'پرداخت شده', 'مبلغ پرداخت', 'پرداخت', 'جمع پرداختی', 'واریزی', 'پرداخت‌شده']},
      {t: 'تاریخ شروع قرارداد', type: 'date', alias: ['تاریخ شروع', 'شروع', 'تاریخ عقد', 'تاریخ قرارداد', 'تاریخ انعقاد', 'تاریخ', 'تاریخ امضا', 'تاریخ ابلاغ']},
      {t: 'تاریخ اتمام قرارداد', type: 'date', alias: ['تاریخ پایان', 'پایان', 'اتمام', 'تاریخ خاتمه', 'تاریخ اتمام', 'پایان قرارداد']},
      {t: 'وضعیت', type: 'sel', opts: () => XL_RV, syn: XL_RV_SYN, alias: ['وضعیت رسیدگی', 'مرحله', 'وضعیت قرارداد'], help: 'خالی = «در حال تنظیم»'},
      {t: 'مسئول', type: 'who', alias: ['مسئول پیگیری', 'کارشناس']}],
    letter: [
      {t: 'موضوع نامه', req: 1, alias: ['موضوع', 'عنوان', 'عنوان نامه', 'شرح', 'خلاصه']},
      {t: 'جهت نامه', type: 'sel', opts: () => ['دریافتی', 'ارسالی'], alias: ['نوع', 'نوع نامه', 'وارده/صادره', 'وارده یا صادره', 'ورودی/خروجی', 'جهت', 'وارده', 'صادره'],
        syn: {'ورودی': 'دریافتی', 'وارده': 'دریافتی', 'وارد': 'دریافتی', 'دریافت': 'دریافتی', 'خروجی': 'ارسالی', 'صادره': 'ارسالی', 'ارسال': 'ارسالی', 'صادر': 'ارسالی'}},
      {t: 'شماره نامه', alias: ['شماره', 'ش نامه', 'شماره ثبت', 'شماره اندیکاتور', 'اندیکاتور', 'شماره دبیرخانه']},
      {t: 'طرف مقابل', alias: ['فرستنده', 'گیرنده', 'طرف', 'مخاطب', 'از/به', 'از / به', 'فرستنده/گیرنده', 'شرکت', 'پیمانکار', 'سازمان']},
      {t: 'تاریخ ارسال', type: 'date', alias: ['تاریخ', 'تاریخ نامه', 'تاریخ ثبت', 'تاریخ دریافت', 'تاریخ ارسال/دریافت']},
      {t: 'موعد اتمام', type: 'date', alias: ['مهلت', 'مهلت پاسخ', 'موعد پاسخ', 'موعد']},
      {t: 'مسئول', type: 'who', alias: ['مسئول پیگیری', 'ارجاع', 'ارجاع به']}],
    design: [
      {t: 'عنوان مدرک', req: 1, alias: ['عنوان', 'نام مدرک', 'عنوان نقشه', 'نام نقشه', 'عنوان سند', 'شرح', 'title', 'description']},
      {t: 'شماره مدرک', alias: ['شماره', 'کد مدرک', 'شماره نقشه', 'کد نقشه', 'کد سند', 'document no', 'doc no', 'dwg no', 'drawing no', 'code']},
      {t: 'رشته', alias: ['دیسیپلین', 'discipline', 'رشته / دیسیپلین']},
      {t: 'ویرایش', alias: ['rev', 'revision', 'رویژن', 'نسخه', 'ریویژن']},
      {t: 'طراح', alias: ['مشاور', 'طراح / مشاور', 'تهیه کننده', 'designer', 'consultant']},
      {t: 'وضعیت مدرک', type: 'sel', opts: () => ['دریافت'].concat(DESIGN_STATES), alias: ['وضعیت', 'status', 'کد وضعیت', 'کد بررسی'],
        syn: {'A': 'تأیید شده', 'B': 'تأیید مشروط', 'C': 'نیاز به اصلاح', 'D': 'رد شده', 'IFC': 'برای اجرا', 'AFC': 'برای اجرا', 'تایید': 'تأیید شده', 'تایید شده': 'تأیید شده', 'تأیید': 'تأیید شده', 'اصلاح': 'نیاز به اصلاح', 'رد': 'رد شده', 'اجرا': 'برای اجرا', 'approved': 'تأیید شده', 'rejected': 'رد شده'}},
      {t: 'تاریخ ارسال', type: 'date', alias: ['تاریخ', 'تاریخ دریافت', 'تاریخ ترنسمیتال', 'date']},
      {t: 'موعد اتمام', type: 'date', alias: ['مهلت', 'موعد', 'مهلت پاسخ']},
      {t: 'توضیحات', alias: ['ملاحظات', 'توضیح', 'یادداشت', 'remarks']},
      {t: 'مسئول', type: 'who', alias: ['مسئول پیگیری']}],
    minute: [
      {t: 'موضوع جلسه', alias: ['موضوع', 'عنوان جلسه', 'جلسه', 'موضوع صورتجلسه', 'عنوان صورتجلسه'], help: 'بندهای هم‌موضوع و هم‌تاریخ یک صورتجلسه می‌شوند'},
      {t: 'تاریخ جلسه', type: 'date', alias: ['تاریخ', 'تاریخ صورتجلسه', 'تاریخ برگزاری']},
      {t: 'شرح بند', req: 1, alias: ['شرح', 'مصوبه', 'مصوبات', 'متن بند', 'بند', 'شرح مصوبه', 'شرح اقدام', 'اقدام', 'تصمیم']},
      {t: 'نوع بند', alias: ['نوع', 'دسته'], help: 'اداری یا اجرایی'},
      {t: 'مسئول پیگیری', type: 'who', alias: ['مسئول', 'مسئول اقدام', 'اقدام کننده', 'اقدام‌کننده', 'مسئول انجام']},
      {t: 'تاریخ اقدام', type: 'date', alias: ['مهلت', 'موعد', 'مهلت اقدام', 'تا تاریخ', 'مهلت انجام']}]
  };
  /* نام طرف ← نام پروندهٔ سامانه (هم‌نام‌ها، بی «شرکت/پیمانکار/آقای» و املای ی/ک) */
  const xlPStrip = v => normName(v).replace(/^(شرکت|پیمانکار|گروه|آقای|خانم|مهندس|موسسه|مؤسسه)\s+/, '').replace(/\s+(شرکت|سهامی خاص|سهامی عام|با مسئولیت محدود)$/, '').trim();
  function xlPartyFix(v){
    v = String(v || '').trim(); if(!v) return {v};
    let c = v; try{ c = ctrCanon(v) || v; }catch(e){}
    let all = null; try{ all = ctmAllNames(); }catch(e){}
    const from = 'از «' + v.slice(0, 28) + '»';
    if(all && all.has(normName(c))){ const n = all.get(normName(c)).name; return {v: n, note: n.trim() !== v ? from : ''}; }
    if(all){ const k = xlPStrip(v); const hits = Array.from(all.values()).filter(o => k && xlPStrip(o.name) === k); if(hits.length === 1) return {v: hits[0].name, note: hits[0].name.trim() !== v ? from : ''}; }
    return {v, note: 'طرف تازه'};
  }
  const xlDocRows = kind => (adminAll || []).filter(a => a && a.kind === kind && a.row).map(a => a.row);
  const xlK = (...a) => a.map(x => normName(toEn(String(x == null ? '' : x)))).join('|');
  const XL_DOC_DUP = {
    statement: o => (o['طرف قرارداد'] || o['شماره قرارداد'] || o['نام قرارداد']) && o['شماره صورت وضعیت'] ? xlK(o['شماره قرارداد'] || o['نام قرارداد'], o['شماره صورت وضعیت']) : xlK(o['نام قرارداد'], o['تاریخ ارسال'], o['مبلغ صورت وضعیت']),
    contract: o => o['شماره قرارداد'] ? xlK('n', o['شماره قرارداد']) : xlK(o['عنوان قرارداد'], o['طرف قرارداد']),
    letter: o => o['شماره نامه'] ? xlK('n', o['شماره نامه']) : xlK(o['موضوع نامه'], o['تاریخ ارسال']),
    design: o => o['شماره مدرک'] ? xlK('n', o['شماره مدرک'], o['ویرایش'] || '') : xlK(o['عنوان مدرک'], o['ویرایش'] || ''),
    minute: o => xlK(o['شرح بند'], o['تاریخ جلسه'] || '')
  };
  const XL_DOC_HAVE = {
    statement: () => xlDocRows('statement').map(r => XL_DOC_DUP.statement({'طرف قرارداد': pick(r, AD.sParty), 'شماره قرارداد': pick(r, AD.sCno), 'نام قرارداد': pick(r, AD.sName), 'شماره صورت وضعیت': pick(r, AD.sNo), 'تاریخ ارسال': pick(r, AD.sDate), 'مبلغ صورت وضعیت': pick(r, AD.sAmount)}))
      /* صورت وضعیتِ قدیمی بی شمارهٔ قرارداد: با نام قرارداد هم شناخته شود */
      .concat(xlDocRows('statement').filter(r => pick(r, AD.sNo)).map(r => xlK(pick(r, AD.sName), pick(r, AD.sNo)))),
    contract: () => xlDocRows('contract').map(r => XL_DOC_DUP.contract({'شماره قرارداد': pick(r, AD.cNo), 'عنوان قرارداد': pick(r, AD.cTitle), 'طرف قرارداد': pick(r, AD.cParty)})),
    letter: () => xlDocRows('letter').map(r => XL_DOC_DUP.letter({'شماره نامه': pick(r, AD.lNo), 'موضوع نامه': pick(r, AD.lSubject), 'تاریخ ارسال': pick(r, AD.lDate)})),
    design: () => xlDocRows('design').map(r => XL_DOC_DUP.design({'شماره مدرک': pick(r, AD.dNo), 'ویرایش': pick(r, AD.dRev), 'عنوان مدرک': pick(r, AD.dTitle)})),
    minute: () => xlDocRows('minute').map(r => XL_DOC_DUP.minute({'شرح بند': pick(r, AD.mText), 'تاریخ جلسه': pick(r, AD.mMeet)}))
  };
  /* سند موجودِ هر کلید (برای «به‌روزرسانی موجودها») و ستون پایگاه‌دادهٔ هر خانهٔ قابل به‌روزرسانی */
  const XL_ROW2O = {
    statement: r => ({'طرف قرارداد': pick(r, AD.sParty), 'شماره قرارداد': pick(r, AD.sCno), 'نام قرارداد': pick(r, AD.sName), 'شماره صورت وضعیت': pick(r, AD.sNo), 'تاریخ ارسال': pick(r, AD.sDate), 'مبلغ صورت وضعیت': pick(r, AD.sAmount)}),
    contract: r => ({'شماره قرارداد': pick(r, AD.cNo), 'عنوان قرارداد': pick(r, AD.cTitle), 'طرف قرارداد': pick(r, AD.cParty)}),
    letter: r => ({'شماره نامه': pick(r, AD.lNo), 'موضوع نامه': pick(r, AD.lSubject), 'تاریخ ارسال': pick(r, AD.lDate)}),
    design: r => ({'شماره مدرک': pick(r, AD.dNo), 'ویرایش': pick(r, AD.dRev), 'عنوان مدرک': pick(r, AD.dTitle)}),
    minute: r => ({'شرح بند': pick(r, AD.mText), 'تاریخ جلسه': pick(r, AD.mMeet)})
  };
  /* [عنوان ستون اکسل، ستون پایگاه‌داده، کلید خواندن از ردیف موجود، نوع] */
  const XL_UPD = {
    statement: [['مبلغ صورت وضعیت', 'amount', 'مبلغ صورت وضعیت', 'money'], ['مبلغ پرداختی', 'paid', 'مبلغ پرداختی', 'money'], ['وضعیت', 'review', 'وضعیت رسیدگی'], ['تاریخ ارسال', 'sent_date', 'تاریخ ارسال', 'date'],
      ['شماره قرارداد', 'contract_no', 'شماره قرارداد'], ['توضیحات', 'note', 'توضیحات'], ['مسئول', 'owner', 'مسئول']],
    contract: [['مبلغ قرارداد', 'amount', 'مبلغ قرارداد', 'money'], ['مبلغ پرداختی', 'paid', 'مبلغ پرداختی', 'money'], ['وضعیت', 'review', 'وضعیت رسیدگی'], ['موضوع قرارداد', 'subject', 'موضوع قرارداد'],
      ['تاریخ شروع قرارداد', 'start_date', 'تاریخ شروع قرارداد', 'date'], ['مسئول', 'owner', 'مسئول']],
    letter: [['طرف مقابل', 'party', 'طرف مقابل'], ['تاریخ ارسال', 'sent_date', 'تاریخ ارسال', 'date'], ['موعد اتمام', 'due_date', 'موعد اتمام', 'date'], ['مسئول', 'owner', 'مسئول']],
    design: [['وضعیت مدرک', 'status', 'وضعیت مدرک'], ['رشته', 'discipline', 'رشته'], ['طراح', 'party', 'طراح'], ['تاریخ ارسال', 'sent_date', 'تاریخ ارسال', 'date'], ['موعد اتمام', 'due_date', 'موعد اتمام', 'date'], ['توضیحات', 'note', 'توضیحات'], ['مسئول', 'owner', 'مسئول']],
    minute: [['تاریخ اقدام', 'action_date', 'تاریخ اقدام', 'date'], ['مسئول پیگیری', 'owner', 'مسئول']]
  };
  function xlDocDupMap(kind){
    const M = new Map(); xlDocRows(kind).forEach(r => { const o = XL_ROW2O[kind](r); let k = ''; try{ k = XL_DOC_DUP[kind](o); }catch(e){} if(k && !M.has(k)) M.set(k, r);
      if(kind === 'statement' && pick(r, AD.sNo)){ const k2 = xlK(pick(r, AD.sName), pick(r, AD.sNo)); if(!M.has(k2)) M.set(k2, r); } });
    return M;
  }
  const xlFmtV = (v, ty) => { if(v == null || v === '') return '—'; if(ty === 'money'){ const n = +toEn(String(v)).replace(/[^\d.-]/g, ''); return isFinite(n) ? toFa(n.toLocaleString('en')) : toFa(String(v)); } return toFa(String(v)); };
  function xlDocDiff(kind, o, r){
    const patch = {}, before = {}, lines = [];
    (XL_UPD[kind] || []).forEach(([t, col, rk, ty]) => { const nv = o[t]; if(nv == null || nv === '') return;
      const ov = exact(r, rk);
      const same = ty === 'money' ? (+toEn(String(ov || 0)).replace(/[^\d.-]/g, '') || 0) === (+nv || 0)
        : ty === 'date' ? (normDate(ov) || '') === (normDate(nv) || '') : normName(String(ov || '')) === normName(String(nv));
      if(same) return;
      patch[col] = ty === 'money' ? Number(nv) : String(nv); before[col] = ov == null || ov === '' ? null : (ty === 'money' ? Number(toEn(String(ov)).replace(/[^\d.-]/g, '')) || null : String(ov));
      lines.push(t + ': ' + xlFmtV(ov, ty) + ' ← ' + xlFmtV(nv, ty)); });
    return {n: lines.length, patch, before, lines, id: String(pick(r, AD.id) || '')};
  }
  /* قراردادهای ثبت‌شده برای پر کردن صورت وضعیت: با شماره، یا نام (وقتی یکتا) */
  let xlCtMemo = null;
  function xlCtIdx(){
    if(xlCtMemo && Date.now() - xlCtMemo.t < 3000) return xlCtMemo;
    const byNo = new Map(), byName = new Map(), all = [];
    xlDocRows('contract').forEach(r => { const c = {t: pick(r, AD.cTitle) || '', n: pick(r, AD.cNo) || '', p: pick(r, AD.cParty) || ''}; all.push(c);
      if(c.n) byNo.set(normName(toEn(c.n)), c); if(c.t){ const k = normName(c.t); byName.set(k, byName.has(k) ? null : c); } });
    return (xlCtMemo = {byNo, byName, all, t: Date.now()});
  }
  const XL_DOC_CHECK = {
    statement: (o, err, note) => {
      const I = xlCtIdx(); let c = o['شماره قرارداد'] ? I.byNo.get(normName(toEn(o['شماره قرارداد']))) : null; if(!c && o['نام قرارداد']) c = I.byName.get(normName(o['نام قرارداد'])) || null;
      /* بی نام و شمارهٔ قرارداد: اگر این طرف فقط یک قرارداد در سامانه دارد، همان */
      if(!c && !o['نام قرارداد'] && !o['شماره قرارداد'] && o['طرف قرارداد']){ const pk = normName(xlPartyFix(o['طرف قرارداد']).v); const L = (I.all || []).filter(x => normName(x.p) === pk); if(L.length === 1){ c = L[0]; } }
      if(c && o['طرف قرارداد'] && c.p && normName(xlPartyFix(o['طرف قرارداد']).v) !== normName(c.p)) note['طرف قرارداد'] = '!طرف قرارداد ' + (c.n || '') + ' «' + c.p + '» است';
      if(c){ if(!o['نام قرارداد'] && c.t){ o['نام قرارداد'] = c.t; note['نام قرارداد'] = '← از قرارداد'; } if(!o['طرف قرارداد'] && c.p){ o['طرف قرارداد'] = c.p; note['طرف قرارداد'] = '← از قرارداد'; } if(!o['شماره قرارداد'] && c.n){ o['شماره قرارداد'] = c.n; note['شماره قرارداد'] = '← از قرارداد'; } }
      if(o['نام قرارداد'] || o['شماره قرارداد']) delete err['نام قرارداد']; else err['نام قرارداد'] = 'نام یا شمارهٔ قرارداد لازم است';
      if(!o['نام قرارداد'] && o['شماره قرارداد']) o['نام قرارداد'] = 'قرارداد ' + o['شماره قرارداد'];
      if(o['طرف قرارداد']){ delete err['طرف قرارداد']; const f = xlPartyFix(o['طرف قرارداد']); o['طرف قرارداد'] = f.v; if(f.note && !note['طرف قرارداد']) note['طرف قرارداد'] = f.note; } },
    contract: (o, err, note) => {
      if(!o['عنوان قرارداد'] && o['موضوع قرارداد']){ o['عنوان قرارداد'] = o['موضوع قرارداد']; note['عنوان قرارداد'] = '← از موضوع'; delete err['عنوان قرارداد']; }
      if(o['طرف قرارداد']){ const f = xlPartyFix(o['طرف قرارداد']); o['طرف قرارداد'] = f.v; if(f.note) note['طرف قرارداد'] = f.note; } },
    letter: (o, err, note) => { if(o['طرف مقابل']){ const f = xlPartyFix(o['طرف مقابل']); o['طرف مقابل'] = f.v; if(f.note && f.note !== 'طرف تازه') note['طرف مقابل'] = f.note; } },
    design: (o, err, note) => { if(o['طراح']){ const f = xlPartyFix(o['طراح']); o['طراح'] = f.v; if(f.note && f.note !== 'طرف تازه') note['طراح'] = f.note; } },
    minute: (o, err, note) => { if(o['نوع بند'] && !/اجرا/.test(o['نوع بند'])) o['نوع بند'] = 'اداری'; else if(o['نوع بند']) o['نوع بند'] = 'اجرایی'; }
  };
  const XL_DOC_HELP = {'نام قرارداد': 'نام قراردادی که صورت وضعیت برای آن است', 'طرف قرارداد': 'پیمانکار یا شرکت طرف قرارداد', 'مسئول': 'مسئول پیگیری در سامانه؛ خالی = خودتان', 'تاریخ ارسال': 'تاریخ دریافت یا ارسال سند', 'موعد اتمام': 'تا کی باید انجام شود'};
  const XL_DOC_SUBS = [['doc:contract', 'قرارداد'], ['doc:statement', 'صورت وضعیت'], ['doc:letter', 'نامه'], ['doc:design', 'سند طراحی'], ['doc:minute', 'صورتجلسه']];
  /* ردیف اکسل ← قلم ثبت (همهٔ ستون‌هایی که سرور می‌پذیرد) */
  function xlDocItem(kind, v){
    const it = atbQuickItem(kind, v) || {};
    if(kind === 'statement') Object.assign(it, {contractNo: v['شماره قرارداد'] || '', review: v['وضعیت'] || '', note: v['توضیحات'] || ''});
    if(kind === 'contract') Object.assign(it, {subject: v['موضوع قرارداد'] || '', paid: v['مبلغ پرداختی'] || '', review: v['وضعیت'] || ''});
    if(kind === 'design') Object.assign(it, {discipline: v['رشته'] || '', revision: v['ویرایش'] || '', note: v['توضیحات'] || ''});
    Object.keys(it).forEach(k => { if(it[k] === undefined) delete it[k]; });
    return it;
  }
  Object.keys(XL_DOC).forEach(kind => {
    XL_SPECS['doc:' + kind] = {
      title: (typeof KIND_LABEL !== 'undefined' && KIND_LABEL[kind]) || kind, sheet: (KIND_LABEL && KIND_LABEL[kind]) || kind, kindOf: kind, subs: XL_DOC_SUBS,
      sub: 'فایل اکسل قدیمی خودتان را بدهید؛ ستون‌ها خودکار پیدا می‌شوند',
      cols: XL_DOC[kind].map(c => Object.assign({k: c.t, type: 'text', help: XL_DOC_HELP[c.t] || ''}, c, {req: !!c.req})),
      check: XL_DOC_CHECK[kind], dupKey: XL_DOC_DUP[kind], dupHave: () => new Set(XL_DOC_HAVE[kind]()),
      dupMap: () => xlDocDupMap(kind), diff: (o, r) => xlDocDiff(kind, o, r),
      update: async (U, prog) => { const tbl = {statement:'statements', contract:'contracts', minute:'minutes', letter:'letters', design:'designs'}[kind]; let ok = 0, fail = 0, i = 0; const undo = [];
        for(const r of U){ i++; const d = r.diff; if(!d || !d.id){ r.updFail = 1; fail++; continue; }
          try{ await supaFetch(tbl + '?id=eq.' + encodeURIComponent(d.id), {method: 'PATCH', body: d.patch}); undo.push({tbl, id: d.id, before: d.before}); ok++; }catch(e){ r.updFail = 1; fail++; }
          if(i % 4 === 0) prog(i, U.length); }
        prog(U.length, U.length); return {ok, fail, undo}; },
      notes: ['لازم نیست فایل قدیمی را به شکل این نمونه دربیاورید: سرستون‌هایی مثل «پیمانکار»، «ش.ق»، «مبلغ (تومان)» یا «تاریخ» خودکار شناخته می‌شوند و در پنجرهٔ ورود می‌شود عوضشان کرد.',
        'مبلغ‌ها در سامانه ریال است؛ اگر سرستون یا خانه «تومان» دارد، خودکار ×۱۰ می‌شود. «میلیون» و «میلیارد» هم خوانده می‌شود.',
        'سندی که با همین شماره در سامانه هست، دوباره ساخته نمی‌شود (مگر خودتان بخواهید).'],
      rows: async () => (adminAll || []).filter(a => a && a.kind === kind && a.row).map(a => { const o = {}; XL_DOC[kind].forEach(c => { o[c.t] = exact(a.row, c.t) || ''; });
        if(kind === 'statement' || kind === 'contract') o['وضعیت'] = exact(a.row, 'وضعیت رسیدگی') || ''; if(kind === 'minute'){ o['موضوع جلسه'] = pick(a.row, AD.mSubject) || ''; o['تاریخ جلسه'] = pick(a.row, AD.mMeet) || ''; } return o; }),
      save: async (R, prog) => {
        const key = {statement:'statements', contract:'contracts', minute:'minutes', letter:'letters', design:'designs'}[kind];
        const me = activeUserName() || ''; let ok = 0, fail = 0; const created = [];
        let items = [];
        if(kind === 'minute'){
          /* بندهای هم‌موضوع و هم‌تاریخ = یک صورتجلسه */
          const G = new Map();
          R.forEach(v => { const k = xlK(v['موضوع جلسه'] || '', v['تاریخ جلسه'] || '', v['نوع بند'] || ''); if(!G.has(k)) G.set(k, {subject: v['موضوع جلسه'] || v['شرح بند'] || 'صورتجلسه', meetDate: v['تاریخ جلسه'] || '', category: v['نوع بند'] || 'اداری', owner: v['مسئول پیگیری'] || me, items: [], n: 0});
            const g = G.get(k); g.items.push({text: v['شرح بند'] || '', owner: v['مسئول پیگیری'] || me, follower: v['مسئول پیگیری'] || me, actionDate: v['تاریخ اقدام'] || ''}); g.n++; });
          items = Array.from(G.values());
        } else items = R.map(v => { const it = xlDocItem(kind, v); if(!it.owner) it.owner = me; return it; });
        const total = kind === 'minute' ? R.length : items.length; let done = 0;
        for(let i = 0; i < items.length; i += 40){
          const part = items.slice(i, i + 40), cnt = kind === 'minute' ? part.reduce((s, g) => s + g.n, 0) : part.length;
          if(kind === 'minute') part.forEach(g => delete g.n);
          const payload = {type: 'admin', date: todayShamsi(), project: (document.getElementById('projectName') || {}).value || '', engineer: me}; payload[key] = part;
          const r = await post(payload); if(r && r.state !== 'failed') ok += cnt; else fail += cnt; done += cnt; prog(Math.min(total, done), total);
          (r && r.created || []).forEach(c => created.push(c));
        }
        return {ok, fail, created}; },
      after: () => { setTimeout(() => { try{ loadAdmin(); }catch(e){} }, 400); }
    };
  });
  /* انبار: کالاها */
  XL_SPECS.wh = {title: 'کالاهای انبار', sheet: 'کالاها',
    cols: [{k: 'c', t: 'کد کالا', help: 'خالی = خودکار (IT-…)', ex: 'IT-0012'}, {k: 'n', t: 'نام کالا', req: true, ex: 'سیمان تیپ ۲'}, {k: 'u', t: 'واحد', type: 'sel', opts: () => WH_UNITS, free: true, ex: 'کیسه'},
           {k: 'g', t: 'گروه', type: 'sel', opts: () => WH_GROUPS, ex: 'مصالح ساختمانی'}, {k: 'min', t: 'حداقل موجودی', type: 'num', ex: 20, help: 'زیر این مقدار هشدار کمبود'}, {k: 'loc', t: 'محل نگهداری', ex: 'سوله ۱'}],
    notes: ['کالایی که کد یا نامش در انبار هست، تکراری ساخته نمی‌شود.'],
    rows: async () => { await whLoad(); return wh.items.filter(i => !i.off); },
    save: async (R, prog) => { await whLoad(true); let ok = 0, n = 0;
      for(const v of R){ n++; const dup = wh.items.find(i => (v.c && i.c === v.c) || normKey(i.n) === normKey(v.n));
        if(!dup){ const c = v.c || whNextNo('IT', wh.items.map(i => ({no: i.c}))); const o = {c, n: String(v.n).slice(0, 120), u: v.u || 'عدد', g: v.g || 'سایر', min: v.min || 0, loc: v.loc || ''};
          const id = await whPost(WH_ITEM_KIND, c, o); wh.items.push(Object.assign({id, by: activeUserName()}, o)); ok++; }
        if(n % 5 === 0) prog(n, R.length); }
      prog(R.length, R.length); return {ok, fail: 0}; },
    after: () => { try{ whRender(); }catch(e){} }};
  /* فضاها: کارت واحدها (وضعیت فروش، مالک، متراژ، تیپ) */
  XL_SPECS.sp = {title: 'کارت واحدها', sheet: 'واحدها',
    cols: [{k: 'u', t: 'شمارهٔ واحد', req: true, ex: '1201', help: 'همان شمارهٔ واحد در فضاها'}, {k: 'st', t: 'وضعیت فروش', type: 'sel', opts: () => SP_ST.map(x => x[1]), ex: 'فروخته‌شده'},
           {k: 'own', t: 'مالک', ex: 'علی رضایی', help: 'چند مالک را با «،» جدا کنید'}, {k: 'area', t: 'متراژ', type: 'num', ex: 128.5}, {k: 'tp', t: 'تیپ', ex: 'A'}, {k: 'ty', t: 'نوع', ex: 'مسکونی'}, {k: 'note', t: 'یادداشت'}],
    check: (o, err) => { if(o.u && !spFloorOf(String(toEn(o.u)))) err.u = 'این واحد در فضاها نیست'; },
    rows: async () => { const L = []; spFloors().forEach(f => (f.units || []).forEach(u => { const o = sp.units.get(u) || {}; L.push({u, st: spStOf(o.st || 'free')[1], own: o.own || '', area: o.area || '', tp: o.tp || '', ty: o.ty || '', note: o.note || ''}); })); return L; },
    save: async (R, prog) => { let ok = 0, n = 0;
      for(const v of R){ n++; const u = String(toEn(v.u)); const o = Object.assign({}, sp.units.get(u) || {});
        if(v.st){ const s = SP_ST.find(x => x[1] === v.st); if(s) o.st = s[0]; } ['own', 'tp', 'ty', 'note'].forEach(k => { if(v[k] != null && v[k] !== '') o[k] = String(v[k]); }); if(v.area) o.area = v.area;
        if(o.st === 'free') delete o.st;
        await spSaveRow(SP_UNIT_KIND, u, Object.keys(o).length ? JSON.stringify(o) : null); if(Object.keys(o).length) sp.units.set(u, o); ok++; prog(n, R.length); }
      return {ok, fail: 0}; },
    after: () => { try{ spRender(); }catch(e){} }};
  /* ماشین‌آلات: دستگاه‌ها و کارکرد روزانه */
  XL_SPECS.mc = {title: 'ماشین‌آلات — دستگاه‌ها', sheet: 'دستگاه‌ها', subs: [['mc', 'دستگاه‌ها'], ['mc:log', 'کارکرد و خرابی']],
    cols: [{k: 'n', t: 'نام دستگاه', req: true, ex: 'تاورکرین شمالی'}, {k: 'type', t: 'نوع', type: 'sel', opts: () => MC_TYPES, free: true, ex: 'تاورکرین'}, {k: 'owner', t: 'مالک / پیمانکار', ex: 'شرکت بالابر'},
           {k: 'plate', t: 'پلاک / شماره سریال'}, {k: 'rate', t: 'نرخ ساعتی', type: 'money', ex: 1500000}, {k: 'svc', t: 'دورهٔ سرویس (ساعت)', type: 'num', ex: 250}],
    rows: async () => { await mcLoad(); return mc.items.filter(i => !i.off); },
    save: async (R, prog) => { await mcLoad(true); let ok = 0, n = 0;
      for(const v of R){ n++; if(mc.items.some(i => normKey(i.n) === normKey(v.n))) continue;
        const o = {n: v.n, type: v.type || '', owner: v.owner || '', plate: v.plate || '', rate: v.rate || 0, svc: v.svc || 0, off: false};
        o.c = whNextNo('MC', mc.items.map(i => ({no: i.c}))); const id = await ndPost(ndRow(MC_KIND, o.c, o)); mc.items.push(Object.assign({id}, o)); ok++; prog(n, R.length); }
      return {ok, fail: 0}; }, after: () => { try{ mcRender(); }catch(e){} }};
  XL_SPECS['mc:log'] = {title: 'ماشین‌آلات — کارکرد', sheet: 'کارکرد', subs: XL_SPECS.mc.subs,
    cols: [{k: 'm', t: 'دستگاه', req: true, help: 'کد (MC-…) یا نام دستگاه ثبت‌شده', ex: 'MC-001'}, {k: 't', t: 'نوع', type: 'sel', opts: () => Object.keys(MC_LT).map(k => MC_LT[k].t), ex: 'کارکرد'},
           {k: 'date', t: 'تاریخ', req: true, type: 'date', ex: '1405/08/14'}, {k: 'h', t: 'ساعت', type: 'num', ex: 8, help: 'برای کارکرد و خرابی'}, {k: 'op', t: 'اپراتور'}, {k: 'act', t: 'شرح کار'}, {k: 'cost', t: 'هزینه', type: 'money'}, {k: 'note', t: 'یادداشت'}],
    check: (o, err) => { const i = mc.items.find(x => x.c === o.m || normKey(x.n) === normKey(o.m || '')); if(o.m && !i) err.m = 'دستگاه پیدا نشد'; else if(i) o.m = i.c; if(o.h > 24) err.h = 'بیش از ۲۴ ساعت'; },
    rows: async () => { await mcLoad(); return mc.logs.map(l => Object.assign({}, l, {t: (MC_LT[l.t] || {}).t || l.t})); },
    save: async (R, prog) => { await mcLoad(true); let ok = 0, n = 0;
      for(const v of R){ n++; const tk = Object.keys(MC_LT).find(k => MC_LT[k].t === v.t) || 'work'; const no = whNextNo('ML', mc.logs);
        const o = whPack({no, t: tk, m: v.m, date: v.date || todayShamsi(), h: v.h || 0, op: v.op, act: v.act, cost: v.cost || 0, note: v.note, proj: whProj()}, ['no','t','m','date','h','op','act','cost','note','proj']);
        const id = await ndPost(ndRow(MCL_KIND, no, o)); mc.logs.push(Object.assign({id}, o)); ok++; prog(n, R.length); }
      return {ok, fail: 0}; }, after: () => { try{ mcRender(); }catch(e){} }};
  /* تغییرات و ادعا */
  XL_SPECS.co = {title: 'تغییرات و ادعا', sheet: 'تغییرات',
    cols: [{k: 't', t: 'نوع', type: 'sel', opts: () => Object.keys(CO_T).map(k => CO_T[k].t), ex: 'دستور تغییر کار'}, {k: 'title', t: 'عنوان', req: true, ex: 'افزایش ضخامت دیوار'}, {k: 'ctr', t: 'طرف', req: true, help: 'پیمانکار یا کارفرما', ex: 'پیمانکار حسینی'},
           {k: 'contract', t: 'قرارداد'}, {k: 'date', t: 'تاریخ', type: 'date'}, {k: 'amt', t: 'اثر مالی', type: 'money', help: 'منفی = کاهش', ex: 25000000}, {k: 'days', t: 'اثر زمانی (روز)', type: 'num'}, {k: 'desc', t: 'شرح'}, {k: 'why', t: 'علت'}],
    rows: async () => { await coLoad(); return co.list.map(x => Object.assign({}, x, {t: (CO_T[x.t] || {}).t || x.t})); },
    save: async (R, prog) => { await coLoad(true); let ok = 0, n = 0;
      for(const v of R){ n++; const tk = Object.keys(CO_T).find(k => CO_T[k].t === v.t) || 'co'; const no = whNextNo(CO_T[tk].p, co.list);
        const o = whPack({no, t: tk, date: v.date || todayShamsi(), ctr: v.ctr, contract: v.contract, title: v.title, desc: v.desc, why: v.why, amt: v.amt || 0, days: v.days || 0, st: 'ثبت شد', log: [{st: 'ثبت شد', by: activeUserName(), d: todayShamsi()}]}, ['no','t','date','ctr','contract','title','desc','why','amt','days','st','log']);
        const id = await ndPost(ndRow(CO_KIND, no, o)); co.list.push(Object.assign({id}, o)); ok++; prog(n, R.length); }
      return {ok, fail: 0}; }, after: () => { try{ coRender(); }catch(e){} }};

  /* ورود و خروج اکسل: ایمنی (HSE)، کنترل کیفیت (درخواست بازرسی و NCR) و تدارکات (اقلام درخواست خرید) */
  XL_SPECS.hse = {title: 'ایمنی و بهداشت (HSE)', sheet: 'رخدادها',
    cols: [{k: 'date', t: 'تاریخ', type: 'date', req: true, ex: '1405/08/10'}, {k: 'time', t: 'ساعت', ex: '10:30'}, {k: 'type', t: 'نوع رخداد', type: 'sel', opts: () => HSE_TYPES.map(x => x[1]), req: true, ex: 'شبه‌حادثه'},
           {k: 'sev', t: 'شدت', type: 'sel', opts: () => HSE_SEV.map(x => x[1]), ex: 'جزئی'}, {k: 'zone', t: 'محل', ex: 'طبقهٔ ۳'}, {k: 'ctr', t: 'پیمانکار'}, {k: 'people', t: 'افراد درگیر'},
           {k: 'desc', t: 'شرح', req: true, ex: 'افتادن ابزار از داربست'}, {k: 'cause', t: 'عامل / علت', req: true, ex: 'نبود پاخور'}, {k: 'action', t: 'اقدام انجام‌شده'}],
    rows: async () => { await hseLoad(true); return hseState.list.map(x => Object.assign({}, x, {type: hseTypeT(x.type), sev: hseSevT(x.sev)})); },
    save: async (R, prog) => { await hseLoad(true); let ok = 0, n = 0;
      for(const v of R){ n++; const D = {date: v.date, time: v.time || '', type: (HSE_TYPES.find(x => x[1] === v.type) || HSE_TYPES[0])[0], sev: (HSE_SEV.find(x => x[1] === v.sev) || HSE_SEV[0])[0], zone: v.zone, ctr: v.ctr, people: v.people, desc: v.desc, cause: v.cause, action: v.action, files: '', fine: {}};
        D.code = hseNextCode();
        await supaFetch('nudges', {method: 'POST', body: [{date_fa: D.date, from_name: activeUserName(), to_name: activeUserName(), kind: HSE_KIND, item_id: D.code, title: D.code, message: hsePack(D), seen: true}]});
        hseState.list.unshift(Object.assign({}, D, {id: 'x' + n, by: activeUserName(), at: new Date().toISOString()})); ok++; prog(n, R.length); }
      await hseLoad(true); return {ok, fail: 0}; }, after: () => { try{ hseRender(); }catch(e){} }};
  XL_SPECS.qc = {title: 'کنترل کیفیت — درخواست‌های بازرسی', sheet: 'درخواست بازرسی', subs: [['qc', 'درخواست بازرسی'], ['qc:ncr', 'عدم انطباق (NCR)']],
    cols: [{k: 'when', t: 'تاریخ بازرسی', type: 'date', req: true, ex: '1405/08/12'}, {k: 'ctr', t: 'پیمانکار', req: true}, {k: 'act', t: 'فعالیت', req: true, ex: 'قالب‌بندی دیوار برشی'},
           {k: 'fl', t: 'طبقه'}, {k: 'loc', t: 'محل'}, {k: 'disc', t: 'رشته'}, {k: 'note', t: 'توضیح'}],
    rows: async () => { await qcLoad(true); return qc.irs; },
    save: async (R, prog) => { await qcLoad(true); let ok = 0, n = 0;
      for(const v of R){ n++; const no = whNextNo('IR', qc.irs); const o = whPack({no, date: todayShamsi(), when: v.when, ctr: v.ctr, act: v.act, fl: v.fl, loc: v.loc, disc: v.disc, tpl: '', tplN: '', note: v.note, files: '', st: QC_ST.wait, proj: whProj()}, QC_IR_KEYS);
        await qcPost(QC_IR_KIND, no, o); qc.irs.push(Object.assign({}, o)); ok++; prog(n, R.length); }
      await qcLoad(true); return {ok, fail: 0}; }, after: () => { try{ qcRender(); }catch(e){} }};
  XL_SPECS['qc:ncr'] = {title: 'کنترل کیفیت — عدم انطباق (NCR)', sheet: 'NCR', subs: XL_SPECS.qc.subs,
    cols: [{k: 'ctr', t: 'پیمانکار', req: true}, {k: 'fl', t: 'طبقه'}, {k: 'loc', t: 'محل'}, {k: 'disc', t: 'رشته'}, {k: 'desc', t: 'شرح عدم انطباق', req: true, ex: 'پوشش بتن کمتر از ۲.۵ سانت'},
           {k: 'sev', t: 'شدت', type: 'sel', opts: () => ['جزئی', 'عمده', 'بحرانی'], ex: 'عمده'}, {k: 'due', t: 'مهلت اقدام اصلاحی', type: 'date'}],
    rows: async () => { await qcLoad(true); return qc.ncrs; },
    save: async (R, prog) => { await qcLoad(true); let ok = 0, n = 0;
      for(const v of R){ n++; try{ await qcSaveNcr({ctr: v.ctr, fl: v.fl, loc: v.loc, disc: v.disc, desc: v.desc, sev: v.sev || 'عمده', due: v.due}); ok++; }catch(e){} prog(n, R.length); }
      await qcLoad(true); return {ok, fail: R.length - ok}; }, after: () => { try{ qcRender(); }catch(e){} }};
  XL_SPECS.prc = {title: 'تدارکات — اقلام درخواست خرید', sheet: 'اقلام',
    cols: [{k: 'code', t: 'کد درخواست', help: 'ردیف‌های هم‌کد یک درخواست می‌شوند؛ خالی = کد خودکار', ex: 'PR-0120'}, {k: 'date', t: 'تاریخ', type: 'date', ex: '1405/08/10'}, {k: 'unit', t: 'واحد درخواست‌کننده', ex: 'اجرا'},
           {k: 'requester', t: 'درخواست‌کننده'}, {k: 'd', t: 'شرح قلم', req: true, ex: 'سیمان تیپ ۲'}, {k: 'q', t: 'مقدار', type: 'num', req: true, ex: 40}, {k: 'u', t: 'واحد', ex: 'کیسه'},
           {k: 'need', t: 'تاریخ نیاز', type: 'date'}, {k: 'note', t: 'توضیح'}],
    rows: async () => { await prcLoad(true); const L = []; (prcState.list || []).forEach(r => (r.items || []).forEach(it => L.push({code: r.code, date: r.date, unit: r.unit, requester: r.requester, d: it.d || it.n || '', q: it.q, u: it.u, need: it.need || '', note: it.note || r.note || ''}))); return L; },
    save: async (R, prog) => { const G = new Map(); R.forEach(v => { const k = String(v.code || '').trim() || '__' + (v.date || '') + '|' + (v.requester || '') + '|' + (v.unit || ''); if(!G.has(k)) G.set(k, []); G.get(k).push(v); });
      let ok = 0, n = 0; const fail = [];
      for(const [k, L] of G){ n += L.length; const h = L[0];
        const req = {code: k.indexOf('__') === 0 ? '' : k, date: h.date || todayShamsi(), unit: h.unit || '', requester: h.requester || activeUserName(), note: '', sig: {}, files: '', items: L.map(v => ({d: v.d, q: v.q, u: v.u || '', need: v.need || '', note: v.note || '', st: PR_ST[0], log: []}))};
        try{ await prSaveReq(req); ok += L.length; }catch(e){ fail.push((req.code || 'بی‌کد') + ': ' + (e && e.message || e)); }
        prog(n, R.length); }
      return {ok, fail: R.length - ok, msg: fail.join('\n')}; }, after: () => { try{ prcRender(); }catch(e){} }};
  /* بخش‌هایی که ورود دقیق خودشان را دارند: همین پنجره، همان کار قبلی */
  XL_SPECS.tasks = {title: 'فعالیت‌های اجرایی', sub: 'دانلود همهٔ فعالیت‌ها با راهنما؛ ورود فقط ستون‌های ✎ را اصلاح می‌کند و پیش از ذخیره تغییرات را نشان می‌دهد', custom: {exp: () => txExport(), imp: f => txImport(f)}};
  XL_SPECS.ctr = {title: 'پیمانکاران و تماس‌ها', sub: 'فهرست پیمانکاران با شماره‌ها؛ ورود همان فایل اصلاح‌شده', custom: {exp: () => ctdExport(), imp: f => ctdImport(f)}};
  XL_SPECS.wrk = {title: 'کارگری', sub: 'فهرست کارگران، حضور و اطلاعات مالی — فرم‌های همین بخش', custom: {exp: () => wrkXlsDownload('man'), imp: f => wrkXlsUpload('man', f)}};
