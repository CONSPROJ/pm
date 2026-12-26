/* حساب زمان یک فعالیت: پایان با این سرعت، محور زمان، روزهای مانع و جابه‌جایی کارهای بعدی. بی‌مرورگر، آزمونش در tools/test/unit.js */
import {faToDate, faDiff, faAddDays} from './date.mjs';

const max = (a, b) => !a ? b : !b ? a : faDiff(a, b) > 0 ? b : a, min = (a, b) => !a ? b : !b ? a : faDiff(a, b) < 0 ? b : a;

/* b و e برنامه، s اولین روز کار، p درصد، d روز پایان واقعی.
   fe پایان با این سرعت (فقط وقتی سه روز کار و بیش از ۳٪ ثبت شده)، late روزهای دیرتر از برنامه (منفی یعنی زودتر)، behind روزهای عقب بودن همین امروز */
export function taskPace(o, today){
  const {b, e, p} = o, s = o.s || b, r = {fe: '', late: null, behind: null, need: null, len: b && e ? faDiff(b, e) : null};
  if(o.d){ r.fe = o.d; r.late = e ? faDiff(e, o.d) : null; return r; }
  const over = e ? faDiff(e, today) : null, gone = s ? faDiff(s, today) : null;
  if(p > 3 && p < 100 && gone >= 3){ const n = Math.max(1, Math.ceil((100 - p) / (p / gone))); if(n < 1500) r.fe = faAddDays(today, n); }
  if(e){
    if(r.fe) r.late = faDiff(e, r.fe); else if(over > 0) r.late = over;
    if(b && r.len > 0 && faDiff(b, today) > 0) r.behind = over > 0 ? over : Math.round((faDiff(b, today) / r.len * 100 - (p || 0)) / 100 * r.len);
    if(p < 100 && over < 0) r.need = Math.round((100 - (p || 0)) / -over * 10) / 10;
  }
  return r;
}

/* محور زمان: از زودترین تا دیرترین تاریخ، با کمی جای خالی دو طرف؛ x جای هر تاریخ به درصد است */
export function taskAxis(D, n){
  const L = D.filter(Boolean); if(!L.length) return null;
  let a = L.reduce(min), z = L.reduce(max); const w = Math.max(8, faDiff(a, z)), pad = Math.max(1, Math.round(w * .05)); a = faAddDays(a, -pad); z = faAddDays(a, w + pad * 2);
  const all = faDiff(a, z), x = d => Math.max(0, Math.min(100, faDiff(a, d) / all * 100)), k = Math.min(n || 5, all + 1);
  return {a, z, x, ticks: Array.from({length: k}, (_, i) => { const d = faAddDays(a, Math.round(all * i / (k - 1))); return {d, x: x(d)}; })};
}

/* مانع‌ها [{start, end یا ''}] روی یک خط: بازه‌های روی‌هم یکی می‌شوند. days روزهایی که دست‌کم یک مانع باز بوده */
export function blockSpans(L, today){
  const A = L.filter(x => x.start).map(x => ({s: x.start, e: x.end || today, open: !x.end})).map(x => faDiff(x.s, x.e) < 0 ? Object.assign(x, {e: x.s}) : x).sort((p, q) => faToDate(p.s) - faToDate(q.s)), out = [];
  A.forEach(x => { const y = out[out.length - 1]; if(y && y.open === x.open && faDiff(y.e, x.s) <= 0) y.e = max(y.e, x.e); else out.push(Object.assign({}, x)); });
  const seen = new Set(); A.forEach(x => { const n = Math.max(1, faDiff(x.s, x.e)); for(let i = 0; i < n && i < 1500; i++) seen.add(faAddDays(x.s, i)); });
  return {L: out, days: seen.size};
}

/* کار بعدی چند روز جابه‌جا می‌شود وقتی این کار late روز دیرتر تمام شود. فاصلهٔ آزاد میان دو کار اول مصرف می‌شود */
export function nextShift(late, end, dep, next){
  if(!(late > 0) || !end || !dep || (dep.t !== 'FS' && dep.t !== 'FF')) return 0;
  const to = dep.t === 'FS' ? next.start : next.due; if(!to) return 0;
  const gap = faDiff(faAddDays(end, dep.lag || 0), to) - (dep.t === 'FS' ? 1 : 0);
  return Math.max(0, late - Math.max(0, gap));
}
