/* پیش‌بینی پایان کار و امتیاز عملکرد پیمانکار: حساب‌های خالص (نمایش: reports/forecast.js و reports/contractor-kpi.js) */
import {faDiff, faAddDays, normDate} from './date.mjs';

/* زمان: از سرعت واقعی پیشرفت. d: {t: امروز، s: شروع، e: پایان برنامه، p: پیشرفت ۰ تا ۱۰۰، H: [{d, p}] تاریخچه به ترتیب تاریخ}
   سرعت از آخرین ثبت دست‌کم ۱۴ روز پیش تا امروز (تازه‌ترین روند)؛ اگر نبود یا جلو نرفته بود، میانگین از شروع پروژه.
   rate درصد در روز · days بازهٔ روند (۰ = از شروع) · left روز تا پایان · fin تاریخ پایان · late نسبت به برنامه · need سرعت لازم برای رسیدن به موعد · plan درصدی که برنامه برای امروز می‌خواست */
export function forecastTime(d){
  const L = d.H.filter(h => faDiff(h.d, d.t) >= 14), b = L[L.length - 1], el = d.s ? faDiff(d.s, d.t) : null, tot = d.s && d.e ? faDiff(d.s, d.e) : null, done = d.p >= 100;
  let rate = null, days = 0;
  if(b && d.p > b.p){ days = faDiff(b.d, d.t); rate = (d.p - b.p) / days; } else if(el > 0 && d.p > 0) rate = d.p / el;
  const left = done ? 0 : rate ? Math.ceil((100 - d.p) / rate) : null, fin = left == null || left > 36500 ? '' : normDate(faAddDays(d.t, left)), rem = d.e ? faDiff(d.t, d.e) : null;
  return {rate, days, left, fin, stuck: !!b && !done && d.p <= b.p, late: fin && d.e && !done ? faDiff(d.e, fin) : null, need: !done && rem > 0 ? (100 - d.p) / rem : null, plan: tot > 0 && el != null ? Math.max(0, Math.min(100, el / tot * 100)) : null};
}
/* هزینه: برآورد نهایی = هزینهٔ تاکنون ÷ پیشرفت (ارزش کسب‌شدهٔ ساده)؛ زیر ۵٪ پیشرفت هنوز معنی ندارد */
export const forecastCost = (spent, p, bac) => { const eac = p >= 5 && spent ? spent / (p / 100) : null; return {eac, over: eac != null && bac ? eac - bac : null}; };

/* امتیاز عملکرد از ۱۰۰: هر بخش فقط وقتی داده دارد حساب می‌شود و سهم بخش‌های بی‌داده میان بقیه پخش می‌شود.
   d: {days, n: روزهای حضور از روزهای کاری · open, late: کارهای باز و عقب‌افتاده · insp, pass, ncr: بازرسی و NCR باز · hse, sev: موردهای ایمنی (null = این بخش استفاده نمی‌شود) · blk: موانع باز} */
export function kpiScore(d){
  const c = v => Math.max(0, Math.min(1, v)), P = [
    {k: 'att', w: 30, v: d.n ? c(d.days / d.n) : null},
    {k: 'ont', w: 30, v: d.open ? c(1 - d.late / d.open) : null},
    {k: 'q', w: 20, v: d.insp || d.ncr ? c((d.insp ? d.pass / d.insp : 1) - .15 * (d.ncr || 0)) : null},
    {k: 's', w: 10, v: d.hse == null ? null : c(1 - .15 * d.hse - .25 * (d.sev || 0))},
    {k: 'blk', w: 10, v: c(1 - (d.blk || 0) / 4)}], A = P.filter(p => p.v != null), W = A.reduce((t, p) => t + p.w, 0);
  return {P, sc: Math.round(A.reduce((t, p) => t + p.w * p.v, 0) / W * 100)};
}
