/* اسناد طراحی: ویرایش‌ها، وضعیت، کد نتیجه و مدت هر مرحله */
import {toEn} from './text.mjs';
import {todayShamsi, faDateOf, faDiff} from './date.mjs';
import {pick, exact} from './row.mjs';
import {AD} from './doc.mjs';

export const DS_CODE = {'تأیید شده':'A','تأیید مشروط':'B','نیاز به اصلاح':'C','رد شده':'D','برای اجرا':'IFC'};
export const dsIsFinal = st => !!DS_CODE[st];
export const dsTone = st => DS_CODE[st] === 'A' || DS_CODE[st] === 'IFC' ? 'ok' : DS_CODE[st] === 'B' ? 'warn'
                   : (DS_CODE[st] === 'C' || DS_CODE[st] === 'D') ? 'bad' : st === 'نزد مشاور/کارفرما' ? 'ext' : 'info';
export function dsRevsOf(r){
  let v = null;
  for(const k of ['ویرایش‌ها','revs']){ if(r && r[k] != null && r[k] !== ''){ v = r[k]; break; } }
  if(typeof v === 'string'){ try{ v = JSON.parse(v); }catch(e){ v = null; } }
  const tag = o => { try{ Object.defineProperty(o, '__r', {value: r, enumerable: false, configurable: true, writable: true}); }catch(e){} return o; };
  if(Array.isArray(v) && v.length) return v.map(x => tag(Object.assign({log: []}, x, {log: Array.isArray(x.log) ? x.log : []})));
  /* سند قدیمی بدون تاریخچه: یک ویرایش از روی ستون‌های فعلی */
  const d0 = faDateOf(exact(r,'تاریخ ارسال') || pick(r,AD.date) || '') || '';
  const st = String(exact(r,'وضعیت مدرک') || '');
  const log = [{st:'دریافت', d: d0}];
  if(st) log.push({st, d: ''});
  return [tag({rev: String(pick(r,AD.dRev) || '0'), date: d0, log, legacy: true})];
}
/* ۷۷۴ سرعت: وضعیت سند از روی همان متن ویرایش‌ها حفظ می‌شود */
const DSST = new WeakMap();
export function dsStOf(r){ if(!r || typeof r !== 'object') return dsStOf0(r); const raw = String(r['ویرایش‌ها'] == null ? '' : typeof r['ویرایش‌ها'] === 'object' ? '\u0000o' : r['ویرایش‌ها']) + '\u0001' + String(r.revs == null ? '' : typeof r.revs === 'object' ? '\u0000o' : r.revs), st0 = pick(r, AD.dStatus);
  const c = DSST.get(r); if(raw.indexOf('\u0000o') >= 0) return dsStOf0(r); if(c && c.raw === raw && c.st0 === st0) return c.v; const v = dsStOf0(r); DSST.set(r, {raw, st0, v}); return v; }
function dsStOf0(r){ try{ const rv = dsRevsOf(r), c = rv[rv.length - 1], L = (c.log || []).filter(x => x && x.st); return L.length ? L[L.length - 1].st : String(pick(r,AD.dStatus) || ''); }catch(e){ return String(pick(r,AD.dStatus) || ''); } }
/* حذف (del = شمارهٔ ردیف) یا ترتیب تازه (order = آرایهٔ ردیف‌ها از قدیمی به تازه)؛ آخری ویرایش جاری می‌شود */
export function dsRevOp(revs, del, order){
  let R = revs.slice();
  if(del != null && del !== ''){ const i = +del; if(i >= 0 && i < R.length && R.length > 1) R.splice(i, 1); }
  if(order != null && order !== ''){ let O = order; try{ if(typeof O === 'string') O = JSON.parse(O); }catch(e){ O = null; }
    if(Array.isArray(O) && O.length === R.length && new Set(O).size === R.length && O.every(i => R[+i])) R = O.map(i => R[+i]); }
  R.forEach((x, i) => { if(i < R.length - 1) x.sup = true; else delete x.sup; });
  return R;
}
/* ستون‌های سند بعد از حذف/جابه‌جایی: شماره، وضعیت و فایل ویرایش جاری */
export function dsRevOpValues(r, del, order){
  const R = dsRevOp(dsRevsOf(r).map(x => Object.assign({}, x, {log: (x.log || []).slice()})), del, order);
  const c = R[R.length - 1] || {}; const L = (c.log || []).filter(x => x && x.st);
  const v = {'ویرایش': String(c.rev || '0'), 'وضعیت مدرک': (L[L.length - 1] || {}).st || pick(r,AD.dStatus) || '', 'لینک': String(c.link || '')};
  if(del != null) v.__dsDel = String(del); if(order != null) v.__dsOrder = JSON.stringify(order);
  return v;
}
export function dsNextRev(cur){
  const c = toEn(String(cur || '').trim());
  if(/^\d+$/.test(c)) return String(+c + 1);
  if(/^[A-Y]$/i.test(c)) return String.fromCharCode(c.toUpperCase().charCodeAt(0) + 1);
  const m = c.match(/^(.*?)(\d+)$/); if(m) return m[1] + (+m[2] + 1);
  return c ? c + '-1' : '1';
}
/* مدت هر مرحله در یک ویرایش */
export function dsSegs(rev, isCur){
  const L = rev.log.filter(x => x && x.st);
  const out = [];
  for(let i = 0; i < L.length; i++){
    const a = L[i], b = L[i + 1];
    const end = b ? b.d : ((isCur && !rev.sup && !dsIsFinal(a.st)) ? todayShamsi() : '');
    const d = (a.d && end) ? faDiff(a.d, end) : null;
    out.push({st: a.st, from: a.d, to: end, days: d != null && d >= 0 ? d : null, open: !b && !!end, by: a.by, note: a.note});
  }
  return out;
}
export function dsCycleDays(rev, isCur){
  const L = rev.log.filter(x => x && x.d);
  if(!L.length) return null;
  const lastFinal = rev.log.slice().reverse().find(x => dsIsFinal(x.st) && x.d);
  const end = lastFinal ? lastFinal.d : ((isCur && !rev.sup) ? todayShamsi() : (L[L.length - 1].d));
  const d = faDiff(L[0].d, end);
  return d != null && d >= 0 ? d : null;
}
/* فاصلهٔ ارسال مجدد: از آخرین پاسخِ ویرایش قبل تا دریافت این ویرایش (زمانی که طراح صرف اصلاح کرده) */
export function dsGapDays(revs, i){
  if(!i || !revs[i - 1]) return null;
  const pv = (revs[i - 1].log || []).filter(x => x && x.d), cu = (revs[i].log || []).filter(x => x && x.d);
  if(!pv.length || !cu.length) return null;
  const g = faDiff(pv[pv.length - 1].d, cu[0].d);
  return g != null && g >= 0 ? g : null;
}
/* جمع‌بندی زمان‌ها: بررسی (نزد ما/مشاور/کارفرما) در برابر اصلاح و ارسال مجدد (نزد طراح) */
export function dsTimeSummary(revs){
  let rv = 0, gp = 0, nR = 0, nG = 0, mxG = 0;
  revs.forEach((r, i) => { const c = dsCycleDays(r, i === revs.length - 1); if(c != null){ rv += c; nR++; } const g = dsGapDays(revs, i); if(g != null){ gp += g; nG++; if(g > mxG) mxG = g; } });
  return {rv, gp, nR, nG, avgR: nR ? Math.round(rv / nR) : null, avgG: nG ? Math.round(gp / nG) : null, mxG};
}
