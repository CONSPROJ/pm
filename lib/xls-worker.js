/* سازندهٔ فایل اکسل؛ خودش فایل را می‌نویسد و کتابخانه نمی‌خواهد. در Worker اجرا می‌شود تا صفحه یخ نزند؛ اگر مرورگر Worker نداشت، همین فایل در خود صفحه بار می‌شود (excel/save.js).
   ظاهر همهٔ فایل‌های سایت فقط همین‌جاست (رنگ‌ها: Z): فونت نازنین، زمینهٔ سفید، فقط سرستون رنگ آرام دارد؛ سرستون ثابت، خط‌های نازک، قالب عدد و چاپ A4.
   {meta: {project, by, date}} یک بار، پیش از برگه‌ها.
   برگه: {name, aoa, w: عرض ستون‌ها، title: سطر اول عنوان است، band: بالای جدول سطر عنوان و جمع زنده بگذار (متن یا 1)، head: شمارهٔ سطر سرستون، foot: شمار سطرهای جمع در پایان،
          time / num / text / money: ستون‌هایی که زیر سرستون ساعت، شماره، متن یا مبلغ‌اند، sum: ستون‌هایی که جمع زنده می‌خواهند،
          form: شمار سطرهای خالی آمادهٔ پر کردن، cols: [{opts, req, help, type}] قاعدهٔ هر ستون در فرم، guide: 1 برگهٔ راهنما (th: سطر سرستون جدولش)}
   هر چه گفته نشود از خود داده فهمیده می‌شود (norm).
   {name, more: [سطر]} به برگهٔ قبلی اضافه می‌کند. */
function xlsBook(){
  const S = new Map(), M = {}, SS = new Map(), SL = [];
  const E = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const CL = c => { let s = ''; for(c++; c; c = Math.floor((c - 1) / 26)) s = String.fromCharCode(65 + (c - 1) % 26) + s; return s; };
  const en = s => String(s).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), fa = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  /* ---- قالب‌ها: هر ترکیب یک بار ---- */
  const FN = [], FL = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'], BD = ['<border><left/><right/><top/><bottom/><diagonal/></border>'], NF = [], XF = [], XK = new Map();
  const at = (L, x) => { const i = L.indexOf(x); return i < 0 ? L.push(x) - 1 : i; };
  const style = o => { const k = JSON.stringify(o); let i = XK.get(k); if(i != null) return i;
    const f = at(FN, '<font>' + (o.b ? '<b/>' : '') + (o.u ? '<u/>' : '') + '<sz val="' + (o.sz || 12) + '"/><color rgb="FF' + (o.c || '262626') + '"/><name val="B Nazanin"/><family val="2"/></font>'),
      l = o.bg ? at(FL, '<fill><patternFill patternType="solid"><fgColor rgb="FF' + o.bg + '"/><bgColor indexed="64"/></patternFill></fill>') : 0,
      e = x => x ? ' style="' + (x[1] || 'thin') + '"><color rgb="FF' + x[0] + '"/>' : '/>', side = (t, x) => '<' + t + e(x) + (x ? '</' + t + '>' : ''), b = o.bd ? at(BD, '<border>' + side('left', o.bd.v) + side('right', o.bd.v) + side('top', o.bd.t) + side('bottom', o.bd.h) + '<diagonal/></border>') : 0,
      n = o.nf ? 164 + at(NF, o.nf) : 0;
    i = XF.push('<xf numFmtId="' + n + '" fontId="' + f + '" fillId="' + l + '" borderId="' + b + '" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"' + (n ? ' applyNumberFormat="1"' : '') + '><alignment horizontal="' + (o.h || 'right') + '" vertical="' + (o.va || 'center') + '"' + (o.w ? ' wrapText="1"' : '') + (o.in ? ' indent="' + o.in + '"' : '') + ' readingOrder="' + (o.ro || 2) + '"/></xf>') - 1;
    XK.set(k, i); return i; };
  style({});
  const str = s => { let i = SS.get(s); if(i == null){ i = SL.push(s) - 1; SS.set(s, i); } return i; };
  const Z = {t: '23494F', s: '6F7F80', ln: '2F6B6E', hd: 'DCE8E7', ht: '1F474B', hl: 'B9CFCD', l: 'D3DEDD', sm: 'F0F5F4'};   /* عنوان، زیرعنوان، خط، زمینه و نوشته و خطِ سرستون، خط خانه‌ها، سطر جمع */
  const NUM_H = /مبلغ|ریال|تومان|بها|قیمت|هزینه|مانده|تعداد|شمار(?!ه)|مقدار|درصد|نفر(?!ات? )|ساعت|متره|موجودی|استادکار|شاگرد|جمع/, MON_H = /مبلغ|ریال|تومان|بهای|قیمت|هزینه/, ST_H = /^(وضعیت|نتیجه|شدت|اولویت|واحد$|نوع)/;
  const nv = v => { if(typeof v === 'number') return isFinite(v) ? v : null; const s = en(v).replace(/[,٬\s]/g, '').replace('٫', '.'); return /^-?\d{1,15}(\.\d{1,6})?$/.test(s) ? +s : null; };

  /* آنچه بخش‌ها نگفته‌اند از خود داده فهمیده می‌شود: برگهٔ راهنما، سطر سرستون، سطر عنوان، عرض ستون */
  function norm(s){ const full = r => (r || []).filter(x => x != null && x !== '').length, A = s.aoa; if(s.name === 'راهنما') s.guide = 1;
    if(full(A[0]) === 1 && s.title == null && A.length > 1) s.title = 1;
    const hi = A.slice(0, 14).findIndex(r => full(r) >= (s.guide ? 3 : 2)); if(s.guide){ s.th = hi < 0 ? null : hi; s.head = null; if(hi === 0 && !s.title){ A.unshift(['راهنما'], []); s.title = 1; s.th = 2; } } else if(s.head == null && hi >= 0) s.head = hi;
    if(!s.title && !s.guide && s.head != null && !s.band) s.band = 1;
    if(!s.w){ const n = A.reduce((a, r) => Math.max(a, r.length), 1); s.w = Array.from({length: n}, (_, c) => A.slice(s.title ? 1 : 0, 120).reduce((a, r) => Math.max(a, Math.min(46, String(r[c] == null ? '' : r[c]).length + 2)), 8)); }
    return s; }

  function sheetXml(s, rel, lists){
    const K = [], set = (L, k) => (L || []).forEach(c => { K[c] = k; }); let h = s.head == null ? -1 : s.head, A = s.aoa, title = s.title ? 1 : 0, th = s.guide ? (s.th == null ? -1 : s.th) : h;
    const wide = Math.max(1, A.reduce((a, r) => Math.max(a, r.length), 0)), H = (th >= 0 ? A[th] : []).map(x => String(x == null ? '' : x)), n0 = A.length, foot = s.foot || 0;
    set(s.money, 4); set(s.num, 2); set(s.time, 1); set(s.text, 3);
    /* ستون مبلغ و مقدار که عددهایش متن‌اند: عدد واقعی، تا جمع و مرتب‌سازی کار کند */
    if(h >= 0) H.forEach((t, c) => { if(K[c] || !NUM_H.test(t) || /شماره|کد|تلفن|شبا|کارت|ملی/.test(t)) return; let any = 0; for(let i = h + 1; i < n0; i++){ const v = A[i][c]; if(v == null || v === '') continue; if(nv(v) == null) return; any = 1; } if(any) K[c] = MON_H.test(t) ? 4 : 5; });
    const sumC = (s.sum || (s.band && h >= 0 ? H.map((t, c) => K[c] === 4 ? c : -1).filter(c => c >= 0) : [])).filter(c => n0 - foot - h > 2), up = [];
    /* نوار بالای جدولی که خودش عنوان ندارد */
    if(s.band && h >= 0 && !title){ up.push([s.band === 1 ? s.name : s.band], []); title = 1; if(sumC.length) up.push([]); }
    const off = up.length, sr = sumC.length && off === 3 ? 2 : -1; if(off){ A = up.concat(A); h += off; th += off; } s.hr = th + 1;
    const n = A.length, form = h >= 0 ? s.form || 0 : 0, last = n + form;
    const W = Array.from({length: wide}, (_, c) => Math.max(5, Math.min(60, ((s.w || [])[c] || 14) + (h >= 0 ? 3 : 1)))), wrap = W.map(w => w >= 26), rows = [], links = [], merges = [], tot = W.reduce((a, b) => a + b, 0);
    if(title) merges.push('A1:' + CL(wide - 1) + '1'); if(title && (A[1] || []).every(x => x == null || x === '') && n > 1 && h !== 1) merges.push('A2:' + CL(wide - 1) + '2');
    const sub = [M.project && 'پروژه: ' + M.project, M.date && 'تاریخ تهیه: ' + fa(M.date), M.by && 'تهیه‌کننده: ' + M.by, s.sub && String(s.sub)].filter(Boolean).join('   ·   ');
    const put = (r, c, v, st) => { const a = CL(c) + (r + 1); if(v == null || v === '') return '<c r="' + a + '" s="' + st + '"/>'; if(typeof v === 'number') return '<c r="' + a + '" s="' + st + '"><v>' + v + '</v></c>'; if(v.f) return '<c r="' + a + '" s="' + st + '"><f>' + v.f + '</f><v>' + v.v + '</v></c>'; return '<c r="' + a + '" s="' + st + '" t="s"><v>' + str(v) + '</v></c>'; };
    const row = (r, ht, x) => rows.push('<row r="' + (r + 1) + '" ht="' + ht + '" customHeight="1">' + x + '</row>'), all = f => Array.from({length: wide}, (_, c) => f(c)).join('');
    const bd = {h: [Z.l], v: [Z.l]};
    for(let r = 0; r < last; r++){
      const R = A[r] || [], txt = c => R[c] == null ? '' : R[c];
      if(title && r === 0){ row(r, 36, all(c => put(r, c, c ? '' : String(txt(0)), style({b: 1, sz: 18, c: Z.t})))); continue; }
      if(title && r === 1 && merges.length > 1){ row(r, 21, all(c => put(r, c, c ? '' : sub, style({sz: 11, c: Z.s, bd: {h: [Z.ln, 'medium']}})))); continue; }
      if(r === sr){ const lb = sumC[0] > 0 ? sumC[0] - 1 : -1; row(r, 24, all(c => { const on = sumC.indexOf(c) >= 0, a = CL(c) + (h + 2), b = CL(c) + (n - foot); let v = ''; if(on){ let t = 0; for(let i = h + 1; i < n - foot; i++) t += nv(A[i][c] == null ? '' : A[i][c]) || 0; v = {f: 'SUBTOTAL(109,' + a + ':' + b + ')', v: t}; } else if(c === lb) v = 'جمع ردیف‌های دیده‌شده'; return put(r, c, v, style({b: on ? 1 : 0, c: on ? Z.t : Z.s, nf: on ? '#,##0' : '', sz: on ? 13 : 11, h: on ? 'center' : 'left'})); })); continue; }
      if(r === th && th >= 0){ row(r, 32, all(c => put(r, c, String(txt(c)), style({b: 1, c: Z.ht, bg: Z.hd, h: 'center', w: 1, bd: {v: [Z.hl], h: [Z.ln]}})))); continue; }
      if(s.guide && r > th){ const one = R.filter(x => x != null && x !== '').length <= 1, v = String(txt(0)), hd = one && /^(راهنما|نکته‌ها|قاعده‌ها)/.test(v); let ht = 20; if(one){ if(v && wide > 1) merges.push('A' + (r + 1) + ':' + CL(wide - 1) + (r + 1)); ht = Math.max(hd ? 28 : 20, Math.ceil(v.length / (tot * 1.05)) * 18 + 6); } else R.forEach((x, c) => { ht = Math.max(ht, Math.ceil(String(x == null ? '' : x).length / (W[c] * 1.05)) * 18 + 6); });
        row(r, Math.min(ht, 200), all(c => put(r, c, String(txt(c)), style(one ? {b: hd ? 1 : 0, sz: hd ? 14 : 12, c: hd ? Z.t : '', w: 1} : {w: 1, b: c ? 0 : 1, bd, in: 1})))); continue; }
      if(h < 0 || r < h){ row(r, 20, all(c => put(r, c, typeof txt(c) === 'number' ? txt(c) : String(txt(c)), style({w: 1, nf: typeof txt(c) === 'number' ? '#,##0.##' : ''})))); continue; }
      const ft = r >= n - foot && r < n, B = ft ? {h: [Z.ln, 'medium'], v: [Z.l], t: [Z.ln]} : bd; let ht = 23;
      const x = all(c => { let v = txt(c), k = K[c], o = {bg: ft ? Z.sm : '', c: ft ? Z.t : '', bd: B, b: ft ? 1 : 0};
        if(ft && typeof v === 'number' && r === n - foot){ let t = 0; for(let i = h + 1; i < r; i++) t += nv(A[i][c] == null ? '' : A[i][c]) || 0; if(r > h + 1 && Math.abs(t - v) < .6) return put(r, c, {f: 'SUBTOTAL(109,' + CL(c) + (h + 2) + ':' + CL(c) + r + ')', v}, style(Object.assign(o, {h: 'center', nf: v % 1 ? '#,##0.##' : '#,##0'}))); }
        if(typeof v === 'string' && v.length > 32000) v = v.slice(0, 32000) + '…';
        if(k === 1){ const m = /^(\d{1,2}):(\d{2})$/.exec(en(v)); o.h = 'center'; o.nf = 'hh:mm'; if(m) v = (+m[1] * 60 + +m[2]) / 1440; }
        else if(k === 2){ o.h = 'center'; if(/^\d{1,15}$/.test(en(v)) && !/^0\d/.test(en(v))){ v = +en(v); o.nf = '0'; } }
        else if(k === 3){ v = v === '' ? '' : String(v); o.nf = '@'; o.h = 'center'; o.ro = 1; }
        else if(k === 4 || k === 5){ const z = v === '' ? null : nv(v); if(z != null) v = z; o.h = 'center'; o.nf = k === 5 && z != null && z % 1 ? '#,##0.##' : k === 4 || Math.abs(z || 0) >= 1000 ? '#,##0' : '0'; }
        else if(typeof v === 'number'){ o.h = 'center'; o.nf = v % 1 ? '#,##0.##' : Math.abs(v) >= 10000 ? '#,##0' : '0'; }
        else if(typeof v === 'boolean') v = v ? 'بله' : 'خیر';
        else if(v !== ''){ v = String(v);
          if(/^https?:\/\/\S+$/.test(v)){ links.push([CL(c) + (r + 1), v]); let nm = v.split(/[?#]/)[0].split('/').pop(); try{ nm = decodeURIComponent(nm); }catch(e){} v = s.keepUrl ? v : nm || v; o.u = 1; }
          else if(ST_H.test(H[c] || ''))o.h = 'center';
          else if(wrap[c]){ o.w = 1; ht = Math.max(ht, v.split('\n').reduce((a, l) => a + Math.max(1, Math.ceil(l.length / (W[c] * 1.05))), 0) * 18 + 6); }
          else if(v.length <= 12 && /^[\d۰-۹\/:.\-–—٪%]+$/.test(v)) o.h = 'center'; }
        if(!o.h) o.in = 1; return put(r, c, v, style(o)); });
      row(r, Math.min(ht, 220), x); }
    /* قاعدهٔ خانه‌ها در فرم: فهرست کشویی، عدد، راهنمای کوتاه کنار خانه */
    const dv = []; if(s.cols && h >= 0) s.cols.forEach((d, c) => { if(!d) return; const q = CL(c) + (h + 2) + ':' + CL(c) + (form ? last : last + 300), hp = d.help ? ' showInputMessage="1" promptTitle="' + E((H[c] || '').replace(' *', '').slice(0, 30)) + '" prompt="' + E(d.help.slice(0, 240)) + '"' : '';
      if(d.opts && d.opts.length){ const ref = lists(d.opts); dv.push('<dataValidation type="list" errorStyle="warning" allowBlank="1" showErrorMessage="1" errorTitle="بیرون از فهرست" error="این مقدار در فهرست سامانه نیست."' + hp + ' sqref="' + q + '"><formula1>' + ref + '</formula1></dataValidation>'); }
      else if(d.type === 'num' || d.type === 'money') dv.push('<dataValidation type="decimal" errorStyle="warning" operator="greaterThanOrEqual" allowBlank="1" showErrorMessage="1" errorTitle="فقط عدد" error="در این ستون فقط عدد بنویسید."' + hp + ' sqref="' + q + '"><formula1>0</formula1></dataValidation>');
      else if(hp) dv.push('<dataValidation allowBlank="1"' + hp + ' sqref="' + q + '"/>'); });
    const top = (h >= 0 ? h : title ? 1 : 0) + (h >= 0 ? 1 : 0), fx = h >= 0 && tot > 110 ? Math.min(s.fix == null ? (W[0] < 14 && wide > 4 ? (W[1] < 14 && wide > 6 ? 3 : 2) : 1) : s.fix, wide - 1) : 0, big = tot > 92;
    const act = fx && top ? 'bottomRight' : fx ? 'topRight' : 'bottomLeft', pane = top || fx ? '<pane' + (fx ? ' xSplit="' + fx + '"' : '') + (top ? ' ySplit="' + top + '"' : '') + ' topLeftCell="' + CL(fx) + (top + 1) + '" activePane="' + act + '" state="frozen"/>' : '';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:' + CL(wide - 1) + Math.max(1, last) + '"/>'
      + '<sheetViews><sheetView showGridLines="0" rightToLeft="1" workbookViewId="0">' + pane + '</sheetView></sheetViews><sheetFormatPr defaultRowHeight="20"/><cols>' + W.map((w, c) => '<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols><sheetData>' + rows.join('') + '</sheetData>'
      + (h >= 0 ? '<autoFilter ref="A' + (h + 1) + ':' + CL(wide - 1) + Math.max(h + 2, last - foot) + '"/>' : '') + (merges.length ? '<mergeCells count="' + merges.length + '">' + merges.map(x => '<mergeCell ref="' + x + '"/>').join('') + '</mergeCells>' : '')
      + (dv.length ? '<dataValidations count="' + dv.length + '">' + dv.join('') + '</dataValidations>' : '')
      + (links.length ? '<hyperlinks>' + links.map(([a, u], i) => { rel.push(u); return '<hyperlink ref="' + a + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</hyperlinks>' : '')
      + '<printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.6" header="0.25" footer="0.25"/><pageSetup paperSize="9" orientation="' + (big ? 'landscape' : 'portrait') + '" fitToWidth="1" fitToHeight="0"/><headerFooter><oddFooter>&amp;L&amp;8 &amp;P / &amp;N&amp;R&amp;8 ' + E(String(M.project || '').slice(0, 80).replace(/&/g, '&&')) + '</oddFooter></headerFooter></worksheet>'; }

  /* ---- بستهٔ zip ---- */
  const CT = (() => { const t = new Uint32Array(256); for(let n = 0; n < 256; n++){ let c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; t[n] = c >>> 0; } return t; })(), crc = b => { let c = -1; for(let i = 0; i < b.length; i++) c = CT[(c ^ b[i]) & 255] ^ c >>> 8; return (c ^ -1) >>> 0; };
  async function pack(F){ const te = new TextEncoder(), P = [], D = []; let pos = 0, big = 0;
    for(const [nm, x] of F){ const nb = te.encode(nm), raw = te.encode(x); let d = raw, m = 0;
      if(typeof CompressionStream === 'function') try{ d = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); m = 8; }catch(e){ d = raw; m = 0; }
      const h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), k = crc(raw); h.setUint32(0, 0x04034b50, true); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true);
      [[h, 4], [c, 6]].forEach(([v, o]) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 4, m, true); v.setUint16(o + 6, 0, true); v.setUint16(o + 8, 0x5A21, true); v.setUint32(o + 10, k, true); v.setUint32(o + 14, d.length, true); v.setUint32(o + 18, raw.length, true); v.setUint16(o + 22, nb.length, true); });
      c.setUint32(42, pos, true); P.push(h.buffer, nb, d); D.push(c.buffer, nb); pos += 30 + nb.length + d.length; big += 46 + nb.length; }
    const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, F.length, true); e.setUint16(10, F.length, true); e.setUint32(12, big, true); e.setUint32(16, pos, true);
    return await new Blob(P.concat(D, e.buffer)).arrayBuffer(); }
  return {
    add(s){ if(s.meta){ Object.assign(M, s.meta); return; } const t = s.more && S.get(s.name); if(t) t.aoa = t.aoa.concat(s.more); else S.set(s.name, s); },
    async out(){
      const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', R = NS + 'package/2006/relationships', O = NS + 'officeDocument/2006/relationships', F = [], N = [], used = new Set(), LS = [], LK = new Map(), DN = [];
      const lists = L => { const k = L.join('\u0001'); let i = LK.get(k); if(i == null){ i = LS.push(L) - 1; LK.set(k, i); } return "'فهرست‌ها'!$" + CL(i) + '$2:$' + CL(i) + '$' + (L.length + 1); };
      const one = (nm, s) => { const rel = [], i = N.push(nm); F.push(['xl/worksheets/sheet' + i + '.xml', sheetXml(s, rel, lists)]); if(rel.length) F.push(['xl/worksheets/_rels/sheet' + i + '.xml.rels', X + '<Relationships xmlns="' + R + '">' + rel.map((u, j) => '<Relationship Id="rId' + (j + 1) + '" Type="' + O + '/hyperlink" Target="' + E(u) + '" TargetMode="External"/>').join('') + '</Relationships>']); };
      S.forEach(s => { norm(s);
        /* نام برگه: بی‌علامت ممنوع، حداکثر ۳۱ نویسه، یکتا */
        const b = String(s.name).replace(/[\\/?*[\]:]/g, ' ').replace(/^'+|'+$/g, '').trim() || 'برگه'; let nm = b.slice(0, 31), k = 2; while(used.has(nm)) nm = b.slice(0, 28) + ' ' + k++; used.add(nm);
        const i = N.length; one(nm, s); if(s.hr) DN.push([i, nm, s.hr]); s.aoa = null; });
      const hid = LS.length; if(hid){ const n = Math.max(...LS.map(l => l.length)); one('فهرست‌ها', {name: 'فهرست‌ها', aoa: [LS.map((_, i) => 'فهرست ' + (i + 1))].concat(Array.from({length: n}, (_, r) => LS.map(l => l[r] == null ? '' : String(l[r])))), w: LS.map(() => 24)}); }
      S.clear();
      F.push(['xl/sharedStrings.xml', X + '<sst xmlns="' + NS + 'spreadsheetml/2006/main" uniqueCount="' + SL.length + '">' + SL.map(s => '<si><t xml:space="preserve">' + E(s) + '</t></si>').join('') + '</sst>']);
      F.push(['xl/styles.xml', X + '<styleSheet xmlns="' + NS + 'spreadsheetml/2006/main">' + (NF.length ? '<numFmts count="' + NF.length + '">' + NF.map((f, i) => '<numFmt numFmtId="' + (164 + i) + '" formatCode="' + E(f) + '"/>').join('') + '</numFmts>' : '') + '<fonts count="' + FN.length + '">' + FN.join('') + '</fonts><fills count="' + FL.length + '">' + FL.join('') + '</fills><borders count="' + BD.length + '">' + BD.join('') + '</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="' + XF.length + '">' + XF.join('') + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']);
      const q = s => "'" + s.replace(/'/g, "''") + "'";
      F.push(['xl/workbook.xml', X + '<workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + O + '"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000" tabRatio="800"/></bookViews><sheets>' + N.map((n, i) => '<sheet name="' + E(n) + '" sheetId="' + (i + 1) + '"' + (hid && i === N.length - 1 ? ' state="hidden"' : '') + ' r:id="rId' + (i + 1) + '"/>').join('') + '</sheets>' + (DN.length ? '<definedNames>' + DN.map(([i, n, r]) => '<definedName name="_xlnm.Print_Titles" localSheetId="' + i + '">' + E(q(n)) + '!$' + r + ':$' + r + '</definedName>').join('') + '</definedNames>' : '') + '<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>']);
      F.push(['xl/_rels/workbook.xml.rels', X + '<Relationships xmlns="' + R + '">' + N.map((_, i) => '<Relationship Id="rId' + (i + 1) + '" Type="' + O + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '<Relationship Id="rId' + (N.length + 1) + '" Type="' + O + '/styles" Target="styles.xml"/><Relationship Id="rId' + (N.length + 2) + '" Type="' + O + '/sharedStrings" Target="sharedStrings.xml"/></Relationships>']);
      F.push(['_rels/.rels', X + '<Relationships xmlns="' + R + '"><Relationship Id="rId1" Type="' + O + '/officeDocument" Target="xl/workbook.xml"/></Relationships>']);
      const ct = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
      F.unshift(['[Content_Types].xml', X + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="' + ct + 'sheet.main+xml"/>' + N.map((_, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="' + ct + 'worksheet+xml"/>').join('') + '<Override PartName="/xl/styles.xml" ContentType="' + ct + 'styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="' + ct + 'sharedStrings+xml"/></Types>']);
      return pack(F);
    }
  };
}
if(typeof importScripts === 'function'){
  const B = xlsBook();
  self.onmessage = async e => { try{ if(e.data !== 'out'){ B.add(e.data); return; } const o = await B.out(); self.postMessage({buf: o}, [o]); }catch(er){ self.postMessage({err: String(er && er.message || er)}); } };
  self.postMessage({ready: 1});
}
