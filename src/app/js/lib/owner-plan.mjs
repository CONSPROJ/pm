/* حساب مالک: قسط و رسید، موعد انتخاب مصالح و سرعت پاسخ؛ بی‌مرورگر، آزمونش در tools/test/unit.js. مبلغ‌ها ریال‌اند. */
import {toEn} from './text.mjs';
import {normDate, faDiff, faAddDays} from './date.mjs';
import {faAddMonths} from './handover.mjs';

const ownDay = d => { const v = normDate(d); return v ? toEn(v) : '9'; };
/* قسط‌ها [{id, t, d, a}] در برابر رسیدها [{i, a}]. رسیدِ بی‌قسط، یا مازاد هر رسید، به ترتیب موعد روی قسط‌های باز می‌نشیند.
   st: ok پرداخت شد · late از موعد گذشته · part بخشی پرداخت شده · wait هنوز نرسیده. over: پول بیشتر از همهٔ قسط‌ها */
export function payPlan(I, R, today){
  const L = I.map(x => ({id: x.id, t: x.t || '', d: normDate(x.d) || '', a: +x.a || 0, paid: 0})).sort((a, b) => ownDay(a.d) < ownDay(b.d) ? -1 : ownDay(a.d) > ownDay(b.d) ? 1 : 0); let free = 0;
  R.forEach(r => { const a = +r.a || 0, q = L.find(x => x.id === r.i), n = q ? Math.min(q.a - q.paid, a) : 0; if(q) q.paid += n; free += a - n; });
  L.forEach(x => { const n = Math.min(x.a - x.paid, free); x.paid += n; free -= n; x.rest = x.a - x.paid; x.n = x.d ? faDiff(today, x.d) : null; x.st = x.rest <= 0 ? 'ok' : x.n != null && x.n < 0 ? 'late' : x.paid ? 'part' : 'wait'; });
  const Q = L.filter(x => x.st === 'late');
  return {L, total: L.reduce((t, x) => t + x.a, 0), paid: R.reduce((t, r) => t + (+r.a || 0), 0), over: free, late: Q.reduce((t, x) => t + x.rest, 0), days: Q.reduce((m, x) => Math.max(m, -x.n), 0), next: L.find(x => x.st === 'part' || x.st === 'wait') || null};
}
/* برنامهٔ قسط از روی قیمت: پیش‌پرداخت، n قسط ماهانهٔ برابر، و مانده هنگام تحویل. خرده‌ها روی آخرین قسط ماهانه می‌افتد تا جمع دقیقاً قیمت شود */
export function splitPlan(o){
  const pr = +o.price || 0, adv = Math.min(+o.adv || 0, pr), end = Math.min(+o.end || 0, pr - adv), n = Math.max(0, Math.round(+o.n || 0)), rest = pr - adv - end, out = [], st = 1e7;
  if(adv) out.push({t: 'پیش‌پرداخت', d: o.date, a: adv});
  if(n && rest > 0){ const one = Math.floor(rest / n / st) * st || Math.floor(rest / n); for(let i = 1; i <= n; i++) out.push({t: 'قسط', no: i, d: faAddMonths(o.date, i), a: i === n ? rest - one * (n - 1) : one}); }
  const left = end + (n ? 0 : rest); if(left > 0) out.push({t: 'هنگام تحویل', d: o.last || '', a: left});
  return out;
}
/* مالک باید چند روز پیش از شروع همان کار انتخابش را بگوید؛ موعدِ گذشته پیشنهاد نمی‌شود */
export function choiceDue(start, lead, today){ const d = normDate(start) ? normDate(faAddDays(start, -lead)) : ''; return d && faDiff(today, d) >= 0 ? d : ''; }
/* میانگین روز از فرستادن تا پاسخ؛ L = [[فرستادن، پاسخ]] */
export function replyDays(L){ const A = L.map(x => x[0] && x[1] ? faDiff(x[0], x[1]) : null).filter(n => n != null && n >= 0); return A.length ? Math.round(A.reduce((a, b) => a + b, 0) / A.length) : null; }
