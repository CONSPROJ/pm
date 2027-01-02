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
/* نام ستون‌های هر «شکل» ردیف یک بار نرمال می‌شود و بین همهٔ ردیف‌های هم‌شکل مشترک است؛ rs و rt برای هر فهرست کلید
   ستون‌های جواب را نگه می‌دارند تا خواندن یک خانه فقط چند دسترسی ساده باشد. مقدار هر بار از خودِ ردیف خوانده می‌شود */
const SHAPES = new Map();
export const pickKeys = (row, force) => {
  let kk = row.__kk;
  if(!kk || force){
    const ks = Object.keys(row), sig = ks.join('\u0001');
    kk = SHAPES.get(sig);
    if(!kk){
      kk = {map: {}, n: ks.length, rs: new WeakMap(), rt: new Map()};
      for(const k of ks) kk.map[normKey(k)] = k;
      if(SHAPES.size > 2000) SHAPES.clear();
      SHAPES.set(sig, kk);
    }
    try{ Object.defineProperty(row, '__kk', {value: kk, enumerable: false, configurable: true, writable: true}); }
    catch(e){ try{ row.__kk = kk; }catch(e2){} }
  }
  return kk;
};
/* برای یک شکل ردیف و یک فهرست کلید: ستون‌های دقیق (ex)، کلیدهایی که ستون ندارند (no) و ستون‌های نزدیک (near) */
function pickPlan(kk, keys){
  const ex = [], no = [];
  for(const k of keys){ const c = kk.map[normKey(k)]; if(c !== undefined) ex.push(c); else no.push(k); }
  let near = null;
  if(!ex.length){
    near = []; const names = Object.keys(kk.map);
    for(const k of keys){ const nk = normKey(k); for(const n of names) if(n && (n.indexOf(nk) !== -1 || nk.indexOf(n) !== -1)) near.push(kk.map[n]); }
  }
  return {n: keys.length, ex, no, near};
}
function planOf(kk, keys){
  let P = kk.rs.get(keys);
  if(P && P.n === keys.length) return P;
  /* فهرستِ نوشته‌شده در همان سطر (pick(r, ['…'])) هر بار آرایهٔ تازه است؛ با متنش پیدا می‌شود */
  const one = keys.length === 1, t = one ? keys[0] : keys.join('\u0001');
  P = kk.rt.get(t); if(!P){ P = pickPlan(kk, keys); if(kk.rt.size > 3000) kk.rt.clear(); kk.rt.set(t, P); }
  if(!one) kk.rs.set(keys, P);
  return P;
}
const has = Object.prototype.hasOwnProperty;
const firstOf = (row, L) => { for(let i = 0; i < L.length; i++){ const v = row[L[i]]; if(v != null){ const s = String(v).trim(); if(s !== '') return s; } } return null; };
export const pick = (row, keys) => {
  if(!row || typeof row !== 'object') return '';
  if(!keys) return '';               // کلید نامعتبر، به‌جای خطا مقدار خالی
  let P = planOf(row.__kk || pickKeys(row), keys);
  // ۱) تطابق دقیق نام ستون
  let hit = firstOf(row, P.ex);
  if(hit != null) return hit;
  /* ستونی که بعداً به ردیف اضافه شده (مثلاً پیوست تازه) */
  for(let i = 0; i < P.no.length; i++) if(has.call(row, P.no[i])){ P = planOf(pickKeys(row, true), keys); hit = firstOf(row, P.ex); if(hit != null) return hit; break; }
  /* ستون دقیقاً هست ولی خالی است → خالی برمی‌گردد.؛ «تاریخ اقدام»ِ پاک‌شده
     «تاریخ صورتجلسه» را نشان می‌داد و با ذخیرهٔ فرم دوباره نوشته می‌شد (موعدِ پاک‌نشدنی) */
  if(P.ex.length) return '';
  // ۲) تطابق تقریبی: اگر نام ستون در شیت کمی فرق داشته باشد
  hit = firstOf(row, P.near);
  return hit == null ? '' : hit;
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
