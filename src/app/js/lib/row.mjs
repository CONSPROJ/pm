/* خواندن و نوشتن خانهٔ یک ردیف با نام ستون فارسی (فاصلهٔ اضافه، نیم‌فاصله و نام نزدیک هم شناخته می‌شود) */

// نام ستون‌ها با فاصلهٔ اضافه یا نیم‌فاصله هم درست تشخیص داده شود
const NK_C = new Map();
export function normKey(k){
  const c = NK_C.get(k); if(c !== undefined) return c;
  const r = normKey0(k); if(NK_C.size > 5000) NK_C.clear(); NK_C.set(k, r); return r;
}
function normKey0(k){
  return String(k == null ? '' : k)
    .replace(/[\u200c\u200e\u200f\ufeff]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
/* نام ستون‌ها یک بار نرمال می‌شوند (نقشهٔ «نام نرمال ← نام اصلی»)، ولی مقدار هر بار
   از خودِ ردیف خوانده می‌شود */
export const pickKeys = (row, force) => {
  let kk = row.__kk;
  if(!kk || force){
    const ks = Object.keys(row);
    kk = {map: {}, n: ks.length};
    ks.forEach(k => { kk.map[normKey(k)] = k; });
    try{ Object.defineProperty(row, '__kk', {value: kk, enumerable: false, configurable: true, writable: true}); }
    catch(e){ try{ row.__kk = kk; }catch(e2){} }
  }
  return kk;
};
const PICK_FZ = new WeakMap(), PICK_NK = new WeakMap(); /* نام‌های نرمال‌شدهٔ هر فهرست کلید، یک بار */
export const pick = (row, keys) => {
  if(!row || typeof row !== 'object') return '';
  if(!keys) return '';               // کلید نامعتبر، به‌جای خطا مقدار خالی
  let kk = pickKeys(row), NK = PICK_NK.get(keys);
  if(!NK || NK.length !== keys.length){ NK = Array.from(keys, normKey); if(typeof keys === 'object') PICK_NK.set(keys, NK); }
  const exactHit = () => {
    for(let i = 0; i < NK.length; i++){
      const ok = kk.map[NK[i]];
      if(ok === undefined) continue;
      const v = row[ok];
      if(v != null && String(v).trim() !== '') return String(v).trim();
    }
    return null;
  };
  // ۱) تطابق دقیق نام ستون
  let hit = exactHit();
  if(hit != null) return hit;
  /* ستونی که بعداً به ردیف اضافه شده (مثلاً پیوست تازه) */
  if(keys.some(k => Object.prototype.hasOwnProperty.call(row, k) && kk.map[normKey(k)] === undefined)){ kk = pickKeys(row, true); hit = exactHit(); if(hit != null) return hit; }
  /* ستون دقیقاً هست ولی خالی است → خالی برمی‌گردد.؛ «تاریخ اقدام»ِ پاک‌شده
     «تاریخ صورتجلسه» را نشان می‌داد و با ذخیرهٔ فرم دوباره نوشته می‌شد (موعدِ پاک‌نشدنی) */
  if(NK.some(k => kk.map[k] !== undefined)) return '';
  // ۲) تطابق تقریبی: اگر نام ستون در شیت کمی فرق داشته باشد
  /* سرعت: ستون‌های نامزد تطابق تقریبی برای هر «مجموعهٔ ستون‌ها × کلیدها» یک بار حساب می‌شود */
  if(!kk.sig) kk.sig = Object.keys(kk.map).join('\u0001');
  let byK = PICK_FZ.get(keys); if(!byK){ byK = new Map(); try{ PICK_FZ.set(keys, byK); }catch(e){} }
  let cand = byK.get(kk.sig);
  if(!cand){
    cand = []; const names = Object.keys(kk.map);
    for(const k of keys){ const nk = normKey(k); for(const n of names) if(n && (n.indexOf(nk) !== -1 || nk.indexOf(n) !== -1)) cand.push(kk.map[n]); }
    if(byK.size > 200) byK.clear(); byK.set(kk.sig, cand);
  }
  for(const c of cand){ const v = row[c]; if(v != null && String(v).trim() !== '') return String(v).trim(); }
  return '';
};
/* pick در نبودِ نام دقیق، تطابق تقریبی می‌کند. «تاریخ» زیرمجموعهٔ
   «تاریخ پرداخت» است، پس برای موردی که پرداخت نشده، تاریخ خودِ مورد
   برمی‌گشت و نمودار یک قطعهٔ «پرداخت شده» جعلی می‌ساخت. اینجا فقط
   تطابق دقیق قبول است. */
export function exact(row, faKey){
  if(!row || typeof row !== 'object') return '';
  const nk = normKey(faKey);
  const k = Object.prototype.hasOwnProperty.call(row, faKey) ? faKey : Object.keys(row).find(x => normKey(x) === nk);
  const v = (k === undefined) ? '' : row[k];
  return (v == null) ? '' : String(v).trim();
}
export function setCell(r, header, value){
  const nk = normKey(header);
  const target = Object.keys(r).find(k => normKey(k) === nk) || header;
  r[target] = value;
}
/* تاریخ اتمام قرارداد فقط از ستون خودش؛ تطابق تقریبی ممکن بود «موعد اتمام» یا «تاریخ شروع» را بردارد
   و قراردادِ بی‌تاریخ اتمام را بحرانی کند. */
export const cEndRaw = row => { try{ if(!row || typeof row !== 'object') return ''; if(row['تاریخ اتمام قرارداد'] != null) return String(row['تاریخ اتمام قرارداد']).trim(); const kk = pickKeys(row), k = kk.map[normKey('تاریخ اتمام قرارداد')]; const v = k === undefined ? '' : row[k]; return v == null ? '' : String(v).trim(); }catch(e){ return ''; } };
/* ویرایش (Rev) صورت وضعیت: فقط از ستون خودش */
export const sRevRaw = row => { try{ if(!row || typeof row !== 'object') return ''; const v = row['ویرایش صورت وضعیت']; return v == null ? '' : String(v).trim(); }catch(e){ return ''; } };
