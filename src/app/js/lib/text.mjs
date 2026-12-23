/* رقم فارسی/لاتین، متن امن برای HTML، شناسهٔ یکتا */

const faD = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
/* سرعت: تبدیل ارقام با یک replace */
const TOFA_C = new Map();
export const toFa = n => { const s = String(n); if(!/[0-9]/.test(s)) return s; const c = TOFA_C.get(s); if(c !== undefined) return c;
  const r = s.replace(/[0-9]/g, d => faD[d]); if(TOFA_C.size > 30000) TOFA_C.clear(); TOFA_C.set(s, r); return r; };
export const toEn = s => { const x = String(s == null ? '' : s); return /[\u06F0-\u06F9\u0660-\u0669]/.test(x) ? x
  .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
  .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660)) : x; };
/* شماره/کد سند: اگر حرف لاتین دارد (کدینگ ISO و...) همان‌طور، وگرنه رقم فارسی */
export const noFa = v => { const t = String(v == null ? '' : v); return /[A-Za-z]/.test(t) ? t : toFa(t); };
export const esc = s => String(s == null ? '' : s)
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export const num = v => { const n = parseInt(toEn(v),10); return isNaN(n) ? 0 : n; };
let uid = 0;
export const nid = p => p + '-' + (++uid);
/* یکی کردن «ی» و «ک» عربی و فارسی؛ پایهٔ همهٔ مقایسه‌ها و جست‌وجوها */
export const faFold = s => String(s == null ? '' : s).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک');
/* فاصلهٔ ویرایشی دو متن (لونشتاین)؛ با lim همین که از آن بیشتر شد می‌ایستد و lim+1 می‌دهد */
export function editDist(a, b, lim = Infinity){
  if(a === b) return 0;
  const m = a.length, n = b.length; if(!m || !n) return Math.max(m, n);
  let p = Array.from({length: n + 1}, (_, j) => j), c = [];
  for(let i = 1; i <= m; i++){
    c[0] = i; let mn = i;
    for(let j = 1; j <= n; j++){ c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if(c[j] < mn) mn = c[j]; }
    if(mn > lim) return lim + 1;
    [p, c] = [c, p];
  }
  return p[n];
}
