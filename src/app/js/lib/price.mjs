/* جدول بهای قرارداد: جدول اصل، اثر الحاقیه‌ها به ترتیب، تعدیل درصدی */
import {toEn} from './text.mjs';
import {amdMeta} from './contract.mjs';

/* کلید قرارداد (یا «کلید#A<شماره>» برای هر الحاقیه) ← ردیف‌ها [{c کد، n شرح، u واحد، p بهای واحد، q مقدار، t نوع}] */
export const cbh = new Map();

export const cbhMoney = v => { const n = parseFloat(toEn(String(v == null ? '' : v)).replace(/[,٬\s]/g, '')); return isFinite(n) ? n : 0; };
export const cbhPct = v => { const n = parseFloat(toEn(String(v || '')).replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : NaN; };
/* بها بعد از تعدیل: گرد به ریال */
export const cbhAdjP = (p, pct) => p === '' || p == null ? p : Math.round(cbhMoney(p) * (1 + pct / 100));
export const amdRowKey = x => x.c ? 'c:' + toEn(String(x.c)).trim() : 'n:' + String(x.n || '').replace(/\s+/g, ' ').trim();
/* همان ردیف: همان کد (یا شرح)، و اگر هر دو نوع دارند (تأمین/اجرا) همان نوع؛ ردیف بی‌نوعِ قدیمی با ردیف نوع‌دار هم‌کد یکی است */
export const amdRowSame = (a, b) => amdRowKey(a) === amdRowKey(b) && (!a.t || !b.t || a.t === b.t);
/* شماره‌های الحاقیه‌ای که روی جدول اثر دارند (جدول خودش یا تعدیل درصدی)، به ترتیب */
export function amdTblNs(key){
  const S = new Set();
  Array.from(cbh.keys()).forEach(k => { if(k.indexOf(key + '#A') === 0) S.add(+(k.slice(key.length + 2)) || 0); });
  Array.from(amdMeta.keys()).forEach(k => { if(k.indexOf(key + '#A') === 0 && +((amdMeta.get(k) || {}).adj)) S.add(+(k.slice(key.length + 2)) || 0); });
  return Array.from(S).filter(Boolean).sort((a, b) => a - b);
}
/* اعمال یک الحاقیه روی جدول: اول تعدیل درصدی همهٔ بهاها، بعد ردیف‌های خودش (هم‌کد = بهای تازه، بقیه افزوده) */
export function amdApply(out, key, n, mark){
  const k = key + '#A' + n, adj = +((amdMeta.get(k) || {}).adj) || 0;
  if(adj) out.forEach((y, i) => { if(y.p !== '' && y.p != null) out[i] = Object.assign({}, y, mark ? {was: y.p, src: n, adj} : {}, {p: cbhAdjP(y.p, adj)}); });
  (cbh.get(k) || []).forEach(x => {
    const i = out.findIndex(y => amdRowSame(y, x));
    if(i !== -1) out[i] = Object.assign({}, out[i], {n: x.n || out[i].n, u: x.u || out[i].u, p: x.p !== '' && x.p != null ? x.p : out[i].p}, x.q !== '' && x.q != null ? {q: x.q} : {}, mark ? {src: n, was: out[i].was != null && out[i].src === n ? out[i].was : out[i].p, adj: 0} : {});
    else out.push(Object.assign({}, x, mark ? {src: n, neu: 1} : {}));
  });
  return out;
}
/* جدول بهای مؤثر: اصل + الحاقیه‌ها به ترتیب؛ هر ردیف منبعش (src: ۰ = اصل) و بهای قبلی‌اش (was) را دارد */
export function cbhEff(key){
  const out = (cbh.get(key) || []).map(x => Object.assign({}, x, {src: 0}));
  amdTblNs(key).forEach(n => amdApply(out, key, n, true));
  return out;
}
/* جدول قرارداد پیش از الحاقیهٔ n */
export function cbhBefore(key, n){
  const out = (cbh.get(key) || []).map(x => Object.assign({}, x));
  amdTblNs(key).filter(m => m < n).forEach(m => amdApply(out, key, m, false));
  return out;
}
