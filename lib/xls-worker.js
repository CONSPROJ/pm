/* سازندهٔ فایل اکسل. در Worker اجرا می‌شود تا صفحه یخ نزند؛ اگر مرورگر Worker نداشت، همین فایل در خود صفحه بار می‌شود (excel/save.js).
   برگه: {name, aoa, w: عرض ستون‌ها، title: سطر اول یک خانهٔ سراسری، head: شمارهٔ سطر سرستون (فیلتر)، foot: شمار سطرهای جمع در پایان،
          time / num / text: ستون‌هایی که زیر سرستون ساعت، عدد یا متن‌اند} · {name, more: [سطر]} به برگهٔ قبلی اضافه می‌کند. */
function xlsBook(X){
  const S = new Map();
  const cell = (v, k) => {
    if(v == null || v === '') return null;
    if(k === 1){ const m = /^(\d{1,2}):(\d{2})$/.exec(v); return m ? {t: 'n', v: (+m[1] * 60 + +m[2]) / 1440, z: 'hh:mm'} : v; }
    if(k === 2) return /^\d{1,15}$/.test(v) ? {t: 'n', v: +v, z: '0'} : v;
    if(k === 3) return {t: 's', v: String(v)};
    return typeof v === 'string' && v.length > 32000 ? v.slice(0, 32000) + '…' : v;
  };
  return {
    add(s){ const t = s.more && S.get(s.name); if(t) t.aoa = t.aoa.concat(s.more); else S.set(s.name, s); },
    out(){
      const wb = X.utils.book_new(), used = new Set(); wb.Workbook = {Views: [{RTL: true}]};
      S.forEach(s => {
        const h = s.head == null ? -1 : s.head, K = []; (s.time || []).forEach(c => { K[c] = 1; }); (s.num || []).forEach(c => { K[c] = 2; }); (s.text || []).forEach(c => { K[c] = 3; });
        const n = s.aoa.length, wide = s.aoa.reduce((a, r) => Math.max(a, r.length), 1);
        const ws = X.utils.aoa_to_sheet(s.aoa.map((r, i) => r.map((v, c) => cell(v, i > h ? K[c] : 0))), {dense: true}); s.aoa = null;
        if(s.w) ws['!cols'] = s.w.map(w => ({wch: w}));
        if(s.title) ws['!merges'] = [{s: {r: 0, c: 0}, e: {r: 0, c: wide - 1}}];
        if(h >= 0) ws['!autofilter'] = {ref: X.utils.encode_range({s: {r: h, c: 0}, e: {r: n - 1 - (s.foot || 0), c: wide - 1}})};
        /* نام برگه: بی‌علامت ممنوع، حداکثر ۳۱ نویسه، یکتا */
        const b = String(s.name).replace(/[\\/?*[\]:]/g, ' ').trim() || 'برگه'; let nm = b.slice(0, 31), k = 2; while(used.has(nm)) nm = b.slice(0, 28) + ' ' + k++; used.add(nm);
        X.utils.book_append_sheet(wb, ws, nm); });
      S.clear();
      return X.write(wb, {bookType: 'xlsx', type: 'array', compression: true});
    }
  };
}
if(typeof importScripts === 'function'){
  importScripts('xlsx-0.18.5.full.min.js');
  const B = xlsBook(self.XLSX);
  self.onmessage = e => { try{ if(e.data !== 'out'){ B.add(e.data); return; } const o = B.out(); self.postMessage({buf: o}, [o]); }catch(er){ self.postMessage({err: String(er && er.message || er)}); } };
  self.postMessage({ready: 1});
}
