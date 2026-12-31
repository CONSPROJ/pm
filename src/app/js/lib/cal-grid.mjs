/* تقویم کارها: روز به عدد، روز هفته، و چیدن نوارها در ردیف‌های یک هفته. بی‌مرورگر، آزمونش در tools/test/unit.js */
import {faToDate, g2j} from './date.mjs';
import {isOffFa} from './holidays.mjs';

/* شمارهٔ روز (۱ ژانویهٔ ۱۹۷۰ = صفر)؛ تاریخ ناخوانا null */
export function calDay(fa){ const d = faToDate(fa); return d ? Math.round((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5) : null; }
/* شمارهٔ روز به [سال، ماه، روز] شمسی */
export function calParts(n){ const d = new Date(n * 864e5); return g2j(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()); }
export function calFa(n){ const p = calParts(n), z = x => String(x).padStart(2, '0'); return p[0] + '/' + z(p[1]) + '/' + z(p[2]); }
/* ۰ شنبه … ۶ جمعه */
export function calWd(n){ return (n + 5) % 7; }
/* روزهای کاری a تا b، با خود هر دو (جمعه و تعطیل رسمی شمرده نمی‌شود) */
export function calWork(a, b){ let k = 0; for(let d = a; d <= b; d++) if(!isOffFa(calFa(d))) k++; return k; }
/* k روز کاری بعد از n */
export function calWorkAdd(n, k){ for(let g = 0; k > 0 && g < 900; g++) if(!isOffFa(calFa(++n))) k--; return n; }
/* نوارهای بازهٔ a تا b در حداکثر max ردیف. مهم‌ترها (r کوچک‌تر) اول جا می‌گیرند؛ آنچه جا نشد در more[روز] شمرده می‌شود */
export function calLanes(L, a, b, max){
  const R = [], bars = [], more = {};
  L.filter(x => x.s <= b && x.e >= a).sort((x, y) => (x.r || 0) - (y.r || 0) || x.s - y.s || y.e - x.e).forEach(x => {
    const s = Math.max(x.s, a), e = Math.min(x.e, b); let i = 0;
    while(i < R.length && R[i].some(z => z[0] <= e && z[1] >= s)) i++;
    if(i >= max){ for(let d = s; d <= e; d++) more[d] = (more[d] || 0) + 1; return; }
    (R[i] = R[i] || []).push([s, e]); bars.push({x, s, e, i, cs: x.s < a, ce: x.e > b});
  });
  return {bars, more, n: R.length};
}
