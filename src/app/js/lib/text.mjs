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
