  /* ====== تعدیل درصدی و اکسل جدول بها ====== */
  const CBH_IC = {
    sw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3"/></svg>',
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19h14"/></svg>'};
  /* SheetJS معمولی (خواندن) و نسخهٔ قالب‌دار xlsx-js-style (فقط ساختن فرم) — جدا از هم؛ نسخهٔ قالب‌دار در دامنهٔ خودش بارگذاری می‌شود تا XLSX سایت عوض نشود */
  function xlBase(){ return window.XLSX ? Promise.resolve(window.XLSX) : new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'lib/xlsx-0.18.5.full.min.js'; sc.onload = () => ok(window.XLSX); sc.onerror = no; document.head.appendChild(sc); }); }
  let xlStyled = null;
  function xlStyle(){ return xlStyled || (xlStyled = fetch('lib/xlsx-js-style-1.2.0.min.js').then(r => { if(!r.ok) throw new Error('کتابخانهٔ اکسل بارگذاری نشد'); return r.text(); })
      .then(t => (new Function('var window = {}, module = undefined, define = undefined;\n' + t + '\n;return XLSX;'))()).catch(e => { xlStyled = null; throw e; })); }
  window.xlStyle = xlStyle;
  /* فرم اکسل جدول بها: سربرگ رنگی، راهنما، ستون‌های عددی با جداکنندهٔ هزارگان، راست‌به‌چپ؛ اگر جدول ردیف دارد همان‌ها در فرم می‌آیند */
  async function cbhXlForm(key, L){
    const X = await xlStyle();
    let main = null; try{ main = cctRows().find(x => cendKey(x) === key.replace(/#A\d+$/, '') && !cctAddV(x)); }catch(e){}
    const isA = /#A(\d+)$/.exec(key);
    const title = isA ? 'تغییرات جدول بهای الحاقیهٔ ' + toFa(isA[1]) : 'جدول بهای واحد قرارداد';
    const sub = [main ? 'قرارداد ' + toFa(pick(main, AD.cNo) || '') : '', main && pick(main, AD.cTitle) ? pick(main, AD.cTitle) : '', main && pick(main, AD.cParty) ? 'طرف: ' + pick(main, AD.cParty) : '', 'تاریخ ' + toFa(todayShamsi())].filter(Boolean).join('   ·   ');
    const F = 'Vazirmatn', NAV = '1F3A5F', ACC = '2F6F8F', LINE = 'D5DEE8', ZEB = 'F5F8FB', NOTE = 'EAF3F8';
    const bd = c => ({top: {style: 'thin', color: {rgb: c || LINE}}, bottom: {style: 'thin', color: {rgb: c || LINE}}, left: {style: 'thin', color: {rgb: c || LINE}}, right: {style: 'thin', color: {rgb: c || LINE}}});
    const cell = (v, st, t) => ({v: v == null ? '' : v, t: t || (typeof v === 'number' ? 'n' : 's'), s: st});
    const rows = [];
    const H = ['ردیف', 'نوع', 'کد', 'شرح ردیف کار', 'واحد', 'بهای واحد (ریال)', 'توضیحات'];
    const W = H.length;
    const fill = rgb => ({patternType: 'solid', fgColor: {rgb}});
    const rtl = {horizontal: 'right', vertical: 'center', readingOrder: 2, wrapText: true};
    const ctr = {horizontal: 'center', vertical: 'center', readingOrder: 2};
    const pad = (arr, st) => { while(arr.length < W) arr.push(cell('', st)); return arr; };
    rows.push(pad([cell(title, {font: {name: F, sz: 16, bold: true, color: {rgb: 'FFFFFF'}}, fill: fill(NAV), alignment: rtl})], {fill: fill(NAV)}));
    rows.push(pad([cell(sub, {font: {name: F, sz: 10.5, color: {rgb: 'DCE7F1'}}, fill: fill(NAV), alignment: rtl})], {fill: fill(NAV)}));
    rows.push(pad([cell('راهنما: از ردیف ۶ به پایین پر کنید. «بهای واحد» فقط عدد به ریال باشد (بدون حروف). کد برای ردیف‌های هم‌کد در الحاقیه‌ها لازم است. ردیف‌های خالی نادیده گرفته می‌شوند.',
      {font: {name: F, sz: 10, color: {rgb: '2F5770'}}, fill: fill(NOTE), alignment: rtl})], {fill: fill(NOTE)}));
    rows.push(pad([cell('', {})], {}));
    rows.push(H.map(h => cell(h, {font: {name: F, sz: 11, bold: true, color: {rgb: 'FFFFFF'}}, fill: fill(ACC), alignment: ctr, border: bd(ACC)})));
    const data = cbhGroup(L || []).map(x => ({t: x.t ? CBH_TY[x.t] : '', c: x.c || '', n: x.n || '', u: x.u || '', p: x.p !== '' && x.p != null ? cbhMoney(x.p) : ''}));
    const N = Math.max(data.length + 15, 40);
    for(let i = 0; i < N; i++){
      const x = data[i] || {t: '', c: '', n: '', u: '', p: ''}, z = i % 2 ? fill(ZEB) : fill('FFFFFF');
      const base = {font: {name: F, sz: 11, color: {rgb: '1B2733'}}, fill: z, border: bd()};
      rows.push([
        cell(i + 1, Object.assign({}, base, {font: {name: F, sz: 10, color: {rgb: '8A97A6'}}, alignment: ctr}), 'n'),
        cell(x.t, Object.assign({}, base, {alignment: ctr})),
        cell(x.c ? (isFinite(+x.c) && String(+x.c) === String(x.c) ? +x.c : String(x.c)) : '', Object.assign({}, base, {alignment: ctr})),
        cell(x.n, Object.assign({}, base, {alignment: rtl})),
        cell(x.u, Object.assign({}, base, {alignment: ctr})),
        x.p !== '' ? cell(x.p, Object.assign({}, base, {alignment: {horizontal: 'left', vertical: 'center'}, numFmt: '#,##0', font: {name: F, sz: 11, bold: true, color: {rgb: '1B2733'}}}), 'n')
                   : cell('', Object.assign({}, base, {numFmt: '#,##0'})),
        cell('', Object.assign({}, base, {alignment: rtl}))]);
    }
    const ws = X.utils.aoa_to_sheet(rows.map(r => r.map(c => c.v)));
    rows.forEach((r, ri) => r.forEach((c, ci) => { const ad = X.utils.encode_cell({r: ri, c: ci}); if(!ws[ad]) ws[ad] = {t: 's', v: ''}; ws[ad].s = c.s; if(c.t === 'n' && c.v !== '') ws[ad].t = 'n'; if(c.s && c.s.numFmt) ws[ad].z = c.s.numFmt; }));
    ws['!merges'] = [0, 1, 2].map(r => ({s: {r, c: 0}, e: {r, c: W - 1}}));
    ws['!cols'] = [{wch: 6}, {wch: 9}, {wch: 9}, {wch: 38}, {wch: 8}, {wch: 16}, {wch: 15}];
    ws['!margins'] = {left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2};
    ws['!rows'] = [{hpt: 34}, {hpt: 22}, {hpt: 46}, {hpt: 8}, {hpt: 28}].concat(Array.from({length: N}, () => ({hpt: 22})));
    ws['!autofilter'] = {ref: 'A5:G' + (5 + N)};
    /* برگهٔ راهنما */
    const U = ['m²', 'm', 'm³', 'عدد', 'kg', 'ton', 'دستگاه', 'مجموعه', 'سرویس', 'متر طول'];
    const g = [[cell('راهنمای پر کردن فرم', {font: {name: F, sz: 14, bold: true, color: {rgb: 'FFFFFF'}}, fill: fill(NAV), alignment: rtl}), cell('', {fill: fill(NAV)})],
      ...[['نوع', '«تأمین» برای خرید و تحویل مصالح و تجهیزات، «اجرا» برای دستمزد و عملیات اجرایی و نصب. خالی = بدون تفکیک.'], ['کد', 'شمارهٔ ردیف در فهرست بها (مثلاً ۰۱۰۱). در الحاقیه، ردیف هم‌کد بهای ردیف اصلی را عوض می‌کند.'],
          ['شرح ردیف کار', 'عنوان کامل کار، همان‌طور که در قرارداد آمده است.'],
          ['واحد', 'یکی از واحدهای برگهٔ «واحدها»؛ مثلاً m² یا m³.'],
          ['بهای واحد (ریال)', 'فقط عدد. جداکنندهٔ هزارگان را خود اکسل می‌گذارد.'],
          ['توضیحات', 'اختیاری؛ در سامانه خوانده نمی‌شود.']].map((r, i) => [cell(r[0], {font: {name: F, sz: 11, bold: true, color: {rgb: '1F3A5F'}}, fill: fill(i % 2 ? ZEB : 'FFFFFF'), border: bd(), alignment: rtl}),
            cell(r[1], {font: {name: F, sz: 10.5, color: {rgb: '33475B'}}, fill: fill(i % 2 ? ZEB : 'FFFFFF'), border: bd(), alignment: rtl})]),
      [cell('', {}), cell('', {})],
      [cell('واحدها', {font: {name: F, sz: 11, bold: true, color: {rgb: 'FFFFFF'}}, fill: fill(ACC), alignment: ctr, border: bd(ACC)}), cell('', {fill: fill(ACC)})],
      ...U.map((u, i) => [cell(u, {font: {name: F, sz: 11}, alignment: ctr, border: bd(), fill: fill(i % 2 ? ZEB : 'FFFFFF')}), cell('', {})])];
    const ws2 = X.utils.aoa_to_sheet(g.map(r => r.map(c => c.v)));
    g.forEach((r, ri) => r.forEach((c, ci) => { const ad = X.utils.encode_cell({r: ri, c: ci}); if(!ws2[ad]) ws2[ad] = {t: 's', v: ''}; ws2[ad].s = c.s; }));
    ws2['!cols'] = [{wch: 20}, {wch: 70}]; ws2['!merges'] = [{s: {r: 0, c: 0}, e: {r: 0, c: 1}}]; ws2['!rows'] = [{hpt: 30}];
    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, 'جدول بها'); X.utils.book_append_sheet(wb, ws2, 'راهنما');
    wb.Workbook = {Views: [{RTL: true}]};
    const nm = (isA ? 'الحاقیه ' + toFa(isA[1]) + ' - ' : '') + 'جدول بها' + (main && pick(main, AD.cNo) ? ' - ' + toFa(pick(main, AD.cNo)) : '') + '.xlsx';
    const buf = X.write(wb, {type: 'array', bookType: 'xlsx', cellStyles: true});
    const url = URL.createObjectURL(new Blob([buf], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    const a = document.createElement('a'); a.href = url; a.download = nm; document.body.appendChild(a); a.click(); a.hidden = true; setTimeout(() => { URL.revokeObjectURL(url); a.parentNode && a.parentNode.removeChild(a); }, 1500);
  }
  window.cbhXlForm = cbhXlForm;
  /* خواندن اکسل: سرستون‌ها از روی نام پیدا می‌شوند (کد، شرح، واحد، بها)؛ فرم خود سامانه یا هر اکسل دیگری */
  async function cbhXlRead(file){
    const X = await xlBase();
    const wb = X.read(await file.arrayBuffer(), {type: 'array'});
    const ws = wb.Sheets[wb.SheetNames.find(n => /بها|price|boq/i.test(n)) || wb.SheetNames[0]];
    const A = X.utils.sheet_to_json(ws, {header: 1, raw: true, defval: ''});
    const nk = v => toEn(String(v == null ? '' : v)).replace(/\s+/g, '').toLowerCase();
    let hi = -1, col = {};
    for(let i = 0; i < Math.min(A.length, 25) && hi < 0; i++){
      const r = A[i].map(nk), f = re => r.findIndex(c => re.test(c));
      const n = f(/شرح|عنوان|description|desc|item/), p = f(/بها|قیمت|فی|price|rate/);
      if(n !== -1 && p !== -1){ hi = i; col = {c: f(/^کد|شماره|code|^no$/), n, u: f(/واحد|unit/), p, t: f(/^نوع|type/)}; }
    }
    const out = [];
    const num = v => typeof v === 'number' ? v : cbhMoney(v);
    (hi >= 0 ? A.slice(hi + 1) : A).forEach(r => {
      let x;
      if(hi >= 0) x = {c: col.c >= 0 ? toEn(String(r[col.c] || '')).trim() : '', n: String(r[col.n] || '').trim(), u: col.u >= 0 ? String(r[col.u] || '').trim() : '', p: r[col.p] === '' ? '' : num(r[col.p])};
      else{ const c = r.map(v => String(v == null ? '' : v).trim()); if(c.filter(Boolean).length < 2) return; x = c.length >= 4 ? {c: toEn(c[0]), n: c[1], u: c[2], p: num(c[3])} : {c: '', n: c[0], u: c[1] || '', p: num(c[2] || '')}; }
      if(!x.n && !x.c) return;
      if(hi >= 0 && col.t >= 0){ const t = cbhTyOf(r[col.t]); if(t) x.t = t; }
      if(x.p === 0 && !String(r[col.p] || '').trim()) x.p = '';
      out.push(x);
    });
    return out;
  }
  /* پیش‌نمایش و انتخاب: جایگزینی کل جدول یا ادغام (هم‌کدها به‌روز، بقیه افزوده) */
  function cbhXlPreview(box, L){
    const k = box.dataset.cbhk, cur = cbhRead(box);
    const bad = L.filter(x => x.p === '' || !isFinite(+x.p)).length;
    const dup = L.filter(x => cur.some(y => amdRowSame(y, x))).length;
    const m = amdShell('بارگذاری از اکسل', toFa(L.length) + ' ردیف خوانده شد', 'amdX');
    m.body.innerHTML = '<div class="xlp-s"><span><b>' + toFa(L.length) + '</b><small>ردیف</small></span><span><b>' + toFa(dup) + '</b><small>هم‌کد با جدول فعلی</small></span><span class="' + (bad ? 'w' : '') + '"><b>' + toFa(bad) + '</b><small>بدون بها</small></span></div>'
      + '<div class="amd-et">' + '<div class="amd-er amd-eh xlp"><span>کد</span><span>شرح</span><span>واحد</span><span>بهای واحد (ریال)</span></div>'
      + L.slice(0, 60).map(x => '<div class="amd-er xlp' + (x.p === '' ? ' bad' : '') + '"><span>' + esc(x.c ? toFa(x.c) : '—') + '</span><span>' + esc(x.n) + '</span><span>' + esc(x.u || '') + '</span><span><b>' + (x.p !== '' ? amdMn(x.p) : '—') + '</b></span></div>').join('')
      + (L.length > 60 ? '<div class="amd-er xlp more"><span></span><span>و ' + toFa(L.length - 60) + ' ردیف دیگر</span></div>' : '') + '</div>';
    m.foot.hidden = false;
    m.foot.innerHTML = '<button type="button" class="mini" data-amdx="1">انصراف</button>'
      + (cur.length ? '<button type="button" class="mini" data-xlgo="merge">ادغام با جدول فعلی</button>' : '')
      + '<button type="button" class="mini go" data-xlgo="rep">' + (cur.length ? 'جایگزینی کل جدول' : 'ثبت جدول') + '</button>';
    m.bg.addEventListener('click', async e => {
      const b = e.target.closest('[data-xlgo]'); if(!b) return;
      let R;
      if(b.dataset.xlgo === 'merge'){ R = cur.slice(); L.forEach(x => { const i = R.findIndex(y => amdRowSame(y, x)); if(i !== -1) R[i] = Object.assign({}, R[i], x); else R.push(x); }); }
      else R = L.slice();
      b.disabled = true;
      try{ await cbhSave(k, R); m.close(); const live = document.querySelector('.cbh[data-cbhk="' + CSS.escape(k) + '"]'); if(live) cbhPaint(live, R);
        try{ shrToast('جدول بها از اکسل ثبت شد · ' + toFa(R.length) + ' ردیف'); }catch(er){} try{ window.qtRender && document.getElementById('qtBody') && qtRender(); }catch(er){} }
      catch(err){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
    });
  }
  document.addEventListener('click', async e => {
    const box = e.target.closest && e.target.closest('.cbh'); if(!box) return;
    if(e.target.closest('[data-cbhxl]')){ const b = e.target.closest('[data-cbhxl]'); b.disabled = true;
      try{ await cbhXlForm(box.dataset.cbhk, cbhRead(box)); }catch(err){ showDialog('err', 'فرم ساخته نشد', friendlyErr(err)); } b.disabled = false; return; }
    if(e.target.closest('[data-cbhadj]')){
      const pct = cbhPct((box.querySelector('[data-cbhpct]') || {}).value);
      if(!isFinite(pct) || !pct){ showDialog('warn', 'درصد تعدیل', 'درصد را بنویسید؛ مثلاً ۱۲ برای افزایش ۱۲٪ یا ‎-5‎ برای کاهش.'); return; }
      const L = cbhRead(box); if(!L.some(x => x.p !== '')){ showDialog('warn', 'جدول خالی است', 'ردیفی با بها برای تعدیل نیست.'); return; }
      const n = L.filter(x => x.p !== '').length;
      if(!(await askConfirm('تعدیل کلی بها', 'همهٔ ' + toFa(n) + ' بهای واحد ' + (pct > 0 ? toFa(pct) + '٪ افزایش' : toFa(-pct) + '٪ کاهش') + ' پیدا کنند؟ بعد از بررسی «ثبت جدول بها» را بزنید.', 'اعمال تعدیل'))) return;
      cbhPaint(box, L.map(x => Object.assign({}, x, {p: cbhAdjP(x.p, pct)})));
      try{ shrToast('تعدیل ' + toFa(pct) + '٪ روی ' + toFa(n) + ' ردیف اعمال شد؛ برای ذخیره «ثبت جدول بها»'); }catch(er){}
    }
  });
  document.addEventListener('change', async e => {
    const inp = e.target; if(!inp || !inp.matches || !inp.matches('[data-cbhup]')) return;
    const box = inp.closest('.cbh'), f = inp.files && inp.files[0]; inp.value = ''; if(!box || !f) return;
    try{ const L = await cbhXlRead(f); if(!L.length){ showDialog('warn', 'ردیفی پیدا نشد', 'در فایل ستون «شرح» و «بهای واحد» پیدا نشد. از «فرم اکسل» استفاده کنید.'); return; } cbhXlPreview(box, L); }
    catch(err){ showDialog('err', 'فایل خوانده نشد', friendlyErr(err)); }
  });
  setTimeout(() => { cbhLoad(); }, 3200);
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-ctendack]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const r = (typeof admRowById === 'function') ? admRowById(b.dataset.ctendack, 'contract') : null; if(!r) return;
    const S = ctrEndState(r);
    if(!(await askConfirm('اعلام تکمیل قرارداد', 'کار این قرارداد تمام شده یا گذشتن از تاریخ اتمامش مهم نیست؟\n\nهشدار «بحرانی» و محاسبهٔ جریمهٔ تأخیر برای آن بسته می‌شود. (از «پروندهٔ پیمانکاران» دوباره باز می‌شود.)' + (S && S.pen ? '\n\nجریمهٔ محاسبه‌شده تا امروز: ' + arToman(S.pen) + ' تومان' : ''), 'اعلام تکمیل'))) return;
    b.disabled = true;
    try{ const k = cendKey(r), old = cendCfg.get(k) || {}; await cendSave(k, {done: true, doneAt: todayShamsi(), rate: +old.rate || 0}); }catch(err){ b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); return; }
    try{ shrToast('قرارداد تکمیل‌شده اعلام شد'); }catch(err){}
    try{ applyAdminFilters(); }catch(err){}
  }, true);
  window.admEff = (kind, r) => (kind === 'contract' && r ? ctEffRow(r) : r);
  /* شمارش اسناد: قرارداد و الحاقیه‌هایش یک سند حساب می‌شوند (با وضعیت آخرین الحاقیه)؛ بقیهٔ اسناد همان */
  window.admColl = L => { const seen = new Set(), out = [];
    (L || []).forEach(x => { if(!x || x.kind !== 'contract' || !x.row){ out.push(x); return; } let k = ''; try{ k = cctNoK(x.row); }catch(e){}
      if(!k){ out.push(x); return; } if(seen.has(k)) return; seen.add(k); out.push(Object.assign({}, x, {row: ctEffRow(x.row)})); });
    return out; };
  /* نام قرارداد در اعلان، کارت فعالیت و هشدار: «قرارداد C-12 · الحاقیهٔ ۲» تا الحاقیه با خود قرارداد یکی دیده نشود */
  window.ctLbl = r => { let n = 0; try{ n = cctAddV(r); }catch(e){} return 'قرارداد ' + (pick(r,AD.cNo) || '') + (n ? ' · الحاقیهٔ ' + toFa(n) : ''); };
  function cctRows(){
    /* همهٔ قراردادهای بخش اسناد؛ اگر دفتر فنی هنوز باز نشده، از بستهٔ دریافت‌شده */
    const L = ((typeof adminAll !== 'undefined' && adminAll) || []).filter(x => x.kind === 'contract').map(x => x.row);
    if(L.length) return L;
    try{ const a = (bundleCache && bundleCache.data && bundleCache.data.admin) || (heavyCache && heavyCache.data && heavyCache.data.admin) || null;
      if(a && Array.isArray(a.contracts) && a.contracts.length) return a.contracts; }catch(e){}
    if(!cctRows.__ld){ cctRows.__ld = 1; try{ deckPrime().then(() => { try{ if(document.querySelector('.cct')) ctcRepaint(); }catch(e){} }); }catch(e){} }
    return [];
  }
  /* مرکز پرونده‌ها ← قراردادها همان فرم کامل دفتر فنی را باز می‌کند */
  function cctEditHtml(r){
    const id = String(pick(r, AD.id) || '');
    return '<div class="cct-ed cct-full adm-k adm-contract nf open" data-new-kind="contract" data-persist="0" data-cctid="' + esc(id) + '">'
      + '<div class="ctdk-fh"><b>' + (id ? 'ویرایش قرارداد' + (pick(r, AD.cNo) ? ' <small class="nf-eno">' + esc(toFa(String(pick(r, AD.cNo)))) + '</small>' : '') : 'قرارداد تازه') + '</b>'
      + (id ? '<span class="cct-a"><button type="button" class="mx-btn" data-cctgo="' + esc(id) + '">در دفتر فنی</button>'
        + (can('write.adm') ? '<button type="button" class="mx-btn dng" data-cctdel="' + esc(id) + '">حذف</button>' : '') + '</span>' : '')
      + '<button type="button" class="ctc-x" data-cctx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<div class="nf-body">' + admEditHtml('contract', r || {}, id ? id : 'new') + '</div></div>';
  }
  function cctHtml(){
    const q = String(cct.q || '').trim(), qq = toEn(q).toLowerCase();
    let rows = cctRows();
    const noV = r => (toEn(String(pick(r, AD.cNo) || '')).match(/\d+/g) || []).reduce((n, x) => n * 10000 + (+x), 0);
    rows = rows.slice().sort((a, b) => noV(b) - noV(a));
    if(qq) rows = rows.filter(r => toEn([pick(r, AD.cNo), pick(r, AD.cTitle), ctrRawParty(r)].join(' ')).toLowerCase().indexOf(qq) !== -1);
    const multi = cctRows().filter(r => ctrPartySplit(ctrRawParty(r)).length > 1).length;
    return '<div class="cct">'
      + '<div class="cdx-note">همهٔ قراردادهای دفتر فنی. روی هر قرارداد بزنید تا شماره، عنوان، طرف‌ها، مبلغ و تاریخش را اصلاح کنید؛ قراردادی که برای دو نفر است، هر دو را به‌عنوان طرف قرارداد بگیرد.' + (multi ? ' <b>' + toFa(multi) + ' قرارداد چندطرفه</b>' : '') + '</div>'
      + '<div class="cdx-tb"><label class="mx-q">' + DC_I.search + '<input type="search" id="cctQ" placeholder="شماره، عنوان یا طرف قرارداد…" value="' + esc(String(cct.q || '')) + '" autocomplete="off"></label>'
      +   (can('write.adm') && (!window.docNewOk || window.docNewOk('contract')) ? '<button type="button" class="cdx-new" data-cctnew="1">' + CDX_I.plus + '<span>قرارداد تازه</span></button>' : '') + '</div>'
      + (cct.neu ? '<div class="cct-r op new"><div class="cct-h"><b>قرارداد تازه</b></div>' + cctEditHtml({}) + '</div>' : '')
      + '<div class="cct-l">' + (rows.length ? cctGroups(rows).map(G => {
          const one = (r, sub) => {
            const id = String(pick(r, AD.id) || ''), P = ctrPartySplit(ctrRawParty(r)), op = cct.open === id;
            const amt = moneyNum(pick(r, AD.cAmount)), ad = pick(r, AD.cAdd), en = normDate(String(cEndRaw(r) || ''));
            return '<div class="cct-r' + (op ? ' op' : '') + (sub ? ' sub' : '') + '">'
              + '<button type="button" class="cct-h" data-cctop="' + esc(id) + '">' + (sub ? '<span class="cct-no ad">الحاقیه ' + esc(toFa(ad)) + '</span>' : '<span class="cct-no">' + esc(toFa(pick(r, AD.cNo) || '—')) + '</span>')
              + '<span class="cct-t"><b>' + esc(pick(r, AD.cTitle) || 'بی‌عنوان') + (!sub && ad ? ' <i>الحاقیه ' + esc(toFa(ad)) + '</i>' : '') + '</b>'
              + '<small>' + (sub ? '' : (P.length ? P.map(p1 => '<em>' + esc(p1) + '</em>').join('') : '<em class="none">بدون طرف قرارداد</em>')) + (amt ? '<u>' + esc(arToman(amt)) + ' تومان</u>' : '')
              + (en ? '<u class="cct-en">' + (sub ? 'تمدید تا ' : 'اتمام ') + esc(toFa(en)) + '</u>' : '')
              + (function(){ if(sub) return ''; const S = ctrEndState(r); if(!S) return ''; if(S.done) return '<u class="cct-st ok">تکمیل‌شده</u>'; const m = ctrEndMsg(S); return m ? '<u class="cct-st ' + S.level + '">' + esc(m) + '</u>' : ''; })()
              + '</small></span>'
              + '<span class="cct-ar">' + (op ? '▴' : '▾') + '</span></button>'
              + (op ? cctEditHtml(r) : '') + '</div>';
          };
          if(!G.adds.length) return one(G.main) + (can('write.adm') && pick(G.main, AD.id) && pick(G.main, AD.cNo) ? '<div class="cct-gx cct-gx0"><button type="button" class="pg-lk cct-amd" data-ctaddend="' + esc(String(pick(G.main, AD.id))) + '">+ الحاقیه</button></div>' : '');
          const E = cctEndOf(G.main, G.all), today = todayShamsi(), left = E.end ? Math.round((faToDate(E.end) - faToDate(today)) / 86400000) : null;
          return '<div class="cct-grp">'
            + one(G.main)
            + '<div class="cct-gx"><span>' + toFa(G.adds.length) + ' الحاقیه</span>'
            +   (E.end ? '<b class="' + (left != null && left < 0 ? 'bad' : left != null && left <= 30 ? 'warn' : '') + '">اتمام مؤثر ' + esc(toFa(E.end)) + (E.by ? ' <small>(با الحاقیه ' + toFa(E.by) + ')</small>' : '') + '</b>' : '')
            +   (E.base && E.end && E.base !== E.end ? '<s>' + esc(toFa(E.base)) + '</s>' : '')
            +   (can('write.adm') ? '<button type="button" class="pg-lk cct-amd" data-ctaddend="' + esc(String(pick(G.main, AD.id) || '')) + '">+ الحاقیهٔ تازه</button>' : '') + '</div>'
            + G.adds.map(r => one(r, true)).join('') + '</div>';
        }).join('') : '<div class="mx-empty">قراردادی پیدا نشد.</div>') + '</div></div>';
  }
  function cctGroups(rows){
    const all = cctRows(), by = new Map(), out = [];
    rows.forEach(r => {
      const k = cctNoK(r);
      if(!k){ out.push({rs: [r]}); return; }
      let G = by.get(k);
      if(!G){ G = {rs: []}; by.set(k, G); out.push(G); }
      G.rs.push(r);
    });
    return out.map(G => {
      const rs = G.rs.slice().sort((a, b) => cctAddV(a) - cctAddV(b));
      /* الحاقیه‌ها جدیدترین اول */
      return {main: rs[0], adds: rs.slice(1).reverse(), all};
    });
  }
  function cctAddParty(inp){
    const v = String(inp.value || '').trim(); if(!v) return;
    const box = inp.closest('.cct-ps');
    if(!Array.from(box.querySelectorAll('.cct-p')).some(x => x.firstChild.textContent.trim() === v))
      inp.insertAdjacentHTML('beforebegin', '<span class="cct-p">' + esc(v) + '<i data-cctpx="1" title="برداشتن">✕</i></span>');
    inp.value = '';
  }
  document.addEventListener('input', e => { if(e.target && e.target.id === 'cctQ'){ cct.q = e.target.value; clearTimeout(cctHtml.__t); cctHtml.__t = setTimeout(() => ctcRepaint('cctQ'), 220); } });
  document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('cct-pin')){ e.preventDefault(); cctAddParty(e.target); } });
  document.addEventListener('change', e => { if(e.target && e.target.classList && e.target.classList.contains('cct-pin')) cctAddParty(e.target); });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('.cct')) return;
    const op = t.closest('[data-cctop]'); if(op){ cct.open = cct.open === op.dataset.cctop ? '' : op.dataset.cctop; cct.neu = false; ctcRepaint(); return; }
    if(t.closest('[data-cctnew]')){ cct.neu = !cct.neu; cct.open = ''; ctcRepaint(); return; }
    if(t.closest('[data-cctx]')){ cct.open = ''; cct.neu = false; ctcRepaint(); return; }
    if(t.closest('[data-cctpx]')){ t.closest('.cct-p').remove(); return; }
    const go = t.closest('[data-cctgo]'); if(go){ try{ const m = document.getElementById('profileModal'); if(m) m.hidden = true; gotoAdminItem('contract', go.dataset.cctgo); }catch(err){} return; }
    const dl = t.closest('[data-cctdel]');
    if(dl){
      if(!(await askConfirm('حذف قرارداد', 'این قرارداد از دفتر فنی حذف شود؟ صورت وضعیت‌هایش حذف نمی‌شوند.', 'حذف'))) return;
      dl.disabled = true;
      const ok = await sendAction({action:'delete', target:'contract', id: dl.dataset.cctdel});
      if(!ok){ dl.disabled = false; showDialog('err', 'حذف نشد', lastServerError || 'اتصال را بررسی کنید.'); lastServerError = ''; return; }
      try{ adminAll = adminAll.filter(a => !(a.kind === 'contract' && String(pick(a.row, AD.id)) === dl.dataset.cctdel)); }catch(err){}
      cct.open = ''; try{ clearNetCache(); ctrInvalidate(); }catch(err){} ctcRepaint(); return;
    }
    const fsv = t.closest('.cct-full button[data-save]'), fcx = t.closest('.cct-full button[data-cancel]');
    if(fcx){ e.preventDefault(); e.stopImmediatePropagation(); cct.open = ''; cct.neu = false; ctcRepaint(); return; }
    if(fsv){
      e.preventDefault(); e.stopImmediatePropagation();
      if(!can('write.adm')) return;
      const f = fsv.closest('.cct-full'), id = f.dataset.cctid;
      if(!id){
        const ao = document.getElementById('admOwner'); if(ao && !ao.value.trim()) ao.value = activeUserName();
        fsv.disabled = true; await saveNewAdmin(f, fsv); fsv.disabled = false;
        if(f.isConnected && !f.querySelector('.queued-note')) return;
        cct.neu = false;
      }else{
        const vals = admValues('contract', f);
        fsv.disabled = true; f.classList.add('busy');
        const ok = await sendAction({action:'update', target:'contract', id, values: vals});
        f.classList.remove('busy'); fsv.disabled = false;
        if(!ok){ showDialog('err', 'ذخیره نشد', lastServerError || 'اتصال را بررسی کنید.'); lastServerError = ''; return; }
        const rNow = cctRows().find(x => String(pick(x, AD.id)) === id);
        if(rNow) Object.keys(vals).forEach(k => { try{ setCell(rNow, k, vals[k]); }catch(err){} });
        cct.open = '';
      }
      try{ clearNetCache(); ctrInvalidate(); }catch(err){}
      try{ await loadAdmin(); }catch(err){}
      ctcRepaint(); try{ applyAdminFilters(); }catch(err){}
      showDialog('ok', 'ذخیره شد', 'قرارداد ذخیره شد و در دفتر فنی هم به‌روز است.');
      return;
    }
  }, true);
