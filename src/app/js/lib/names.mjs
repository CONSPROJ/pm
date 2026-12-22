/* نام اشخاص و شرکت‌ها: یکی دانستن نوشته‌های مختلف یک نام، نام مستعار و شباهت دو نام.
   nameKey برای اشخاص است (عنوان «آقای»، «مهندس» و… کنار می‌رود)، normName برای شرکت و پیمانکار (واژه‌های عمومی کنار می‌روند). */
import {toEn} from './text.mjs';

/* نام مستعار: ادمین می‌گوید «نام الف همان نام ب است» بی‌آنکه رکوردی عوض شود؛ nameKey و normName هر دو را یکی می‌بینند */
const NAME_ALIAS = new Map();      // کلید خام نام مستعار → {n: نام اصلی، k: کلید خام اصلی}
const NORM_ALIAS = new Map();      // normName خام مستعار → normName خام اصلی
export function setAliases(pairs){
  NAME_ALIAS.clear(); NORM_ALIAS.clear(); NORM_CACHE.clear(); NSIM_C.clear();
  pairs.forEach(x => {
    NAME_ALIAS.set(nameKeyRaw(x.a), {n: x.b, k: nameKeyRaw(x.b)});
    NORM_ALIAS.set(normNameRaw(x.a), normNameRaw(x.b));
  });
}
export const isAlias = n => NAME_ALIAS.has(nameKeyRaw(n));
const NAME_NOISE = [
  'شرکت','مهندسی','مهندسین','گروه','پیمانکاری','پیمانکار','تعاونی','موسسه','مؤسسه',
  'سهامی','خاص','عام','بازرگانی','ساختمانی','عمرانی','صنعتی','تولیدی','خدمات','خدماتی',
  'آقای','اقای','جناب','خانم','مهندس','استاد','حاج','حاجی','برادران','اولاد','و','شرکای'
];
const NKR_C = new Map();
export function nameKeyRaw(n){
  const c = NKR_C.get(n); if(c !== undefined) return c;
  const r = nameKeyRaw0(n); if(NKR_C.size > 20000) NKR_C.clear(); NKR_C.set(n, r); return r;
}
function nameKeyRaw0(n){
  let x = String(n || '')
    .replace(/[\u200c\u200e\u200f\s]/g, '')
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک');
  // «آقای مهندس علی فلانی» هم باید با «علی فلانی» یکی شود
  let before;
  do{ before = x; x = x.replace(/^(آقای|خانم|مهندس|جناب|سرکار|دکتر)/, ''); }
  while(x !== before);
  return x;
}
export function nameKey(n){
  const x = nameKeyRaw(n);
  const al = NAME_ALIAS.size ? NAME_ALIAS.get(x) : null;
  return al ? al.k : x;
}
export function canonicalName(n){
  const hit = NAME_ALIAS.get(nameKeyRaw(n));
  return hit ? hit.n : n;
}
const NORM_CACHE = new Map();
export function normName(v){
  const key = String(v == null ? '' : v);
  const hit = NORM_CACHE.get(key);
  if(hit !== undefined) return hit;
  let out = normNameRaw(key);
  if(NORM_ALIAS.size && NORM_ALIAS.has(out)) out = NORM_ALIAS.get(out);
  if(NORM_CACHE.size > 4000) NORM_CACHE.clear();
  NORM_CACHE.set(key, out);
  return out;
}
export function normNameRaw(key){
  let x = toEn(key);
  x = x.replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/ۀ|ة/g,'ه')
       .replace(/[\u200c\u200f\u200e]/g,' ')
       .replace(/[^\u0600-\u06FF\w\s]/g,' ')
       .replace(/\s+/g,' ').trim().toLowerCase();
  const words = x.split(' ').filter(w => w && NAME_NOISE.indexOf(w) === -1);
  /* نام شرکتی که همه‌اش کلمه‌های عمومی است (مثل «خدمات ساختمانی») خالی نشود */
  return words.join(' ').trim() || x;
}
const nameTokens = v => normName(v).split(' ').filter(Boolean);
// فاصلهٔ لِوِنشتاین ساده
function editDist(a, b){
  if(a === b) return 0;
  const m = a.length, n = b.length;
  if(!m) return n; if(!n) return m;
  let prev = Array.from({length:n+1}, (_, i) => i);
  for(let i = 1; i <= m; i++){
    const cur = [i];
    for(let j = 1; j <= n; j++){
      cur[j] = Math.min(prev[j] + 1, cur[j-1] + 1,
                        prev[j-1] + (a[i-1] === b[j-1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}
/* شباهت دو نام بین ۰ تا ۱ (با حافظه: کارت پیمانکار هر بار صدها مقایسه می‌کرد) */
const NSIM_C = new Map();
export function nameSim(a, b){ const k = a + '\u0001' + b; let v = NSIM_C.get(k); if(v === undefined){ v = nameSim0(a, b); if(NSIM_C.size > 60000) NSIM_C.clear(); NSIM_C.set(k, v); } return v; }
function nameSim0(a, b){
  const na = normName(a), nb = normName(b);
  if(!na || !nb) return 0;
  if(na === nb) return 1;

  const ta = nameTokens(a), tb = nameTokens(b);
  // اگر یکی زیرمجموعهٔ دیگری باشد («احمدی» داخل «ساختمانی احمدی»)
  const small = ta.length <= tb.length ? ta : tb;
  const big   = ta.length <= tb.length ? tb : ta;
  const covered = small.filter(w => big.indexOf(w) !== -1).length;
  if(small.length && covered === small.length) return 0.92;

  // اشتراک واژه‌ها
  const shared = ta.filter(w => tb.indexOf(w) !== -1).length;
  const jac = shared / (new Set(ta.concat(tb)).size || 1);

  // شباهت نویسه‌ای
  const d = editDist(na, nb);
  const lev = 1 - d / Math.max(na.length, nb.length);

  return Math.max(jac, lev * 0.95);
}
