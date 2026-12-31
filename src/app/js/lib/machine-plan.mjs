/* حساب یک دستگاه: سررسیدها، روزها، هزینهٔ ماه، مرحله. بی‌مرورگر، آزمونش در tools/test/unit.js
   i دستگاه، L سابقه‌های همان دستگاه به ترتیب تاریخ (t: work کارکرد، down خرابی، svc سرویس، exp هزینهٔ جاری) */
import {dayKey, normDate, faDiff, faAddDays, jMonthDays} from './date.mjs';
import {isOffFa} from './holidays.mjs';
import {moneyNum} from './money.mjs';

const num = moneyNum, mon = d => dayKey(d).slice(0, 7), pct = v => Math.max(0, Math.min(100, v)), HOURS = 'سرویس دوره‌ای';

/* هر چیزی که سررسید دارد، از نزدیک‌ترین. p چقدر از فاصلهٔ دو نوبت گذشته، tone: r گذشته، a نزدیک */
export function machineDues(i, L, since, today){
  const out = [], put = (k, t, b, e, x) => { const left = faDiff(today, e), all = b ? Math.max(1, faDiff(b, e)) : 0; if(isNaN(left)) return;
    out.push(Object.assign({k, t, b: b || '', e, left, u: 'd', p: left < 0 ? 100 : all ? pct((all - left) / all * 100) : left > 90 ? 20 : 100 - left, tone: left < 0 ? 'r' : left <= (all ? Math.max(7, Math.min(30, all * .15)) : 14) ? 'a' : ''}, x)); };
  if(num(i.svc) > 0){ const v = num(i.svc), s = num(since); out.push({k: 'h', t: HOURS, v, s, left: v - s, u: 'h', p: pct(s / v * 100), tone: s >= v ? 'r' : s >= v * .85 ? 'a' : ''}); }
  const last = new Map(); L.forEach(l => { if(l.t === 'svc') last.set(l.tp || HOURS, l); });
  last.forEach((l, tp) => { if(l.nx) put('s:' + tp, tp, l.date, l.nx, {l}); });
  const D = new Map(); (i.doc || []).forEach(d => { if(!d.e || (i.to && /اجاره/.test(d.t))) return; const o = D.get(d.t); if(!o || dayKey(d.e) > dayKey(o.e)) D.set(d.t, d); });
  D.forEach((d, t) => put('d:' + t, t, d.d, d.e, {d}));
  if(i.to && !i.off) put('l', 'اجارهٔ دستگاه', i.from, i.to);
  const w = x => (x.tone === 'r' ? 0 : x.tone === 'a' ? 1e4 : 2e4) + (x.u === 'h' ? x.left / 8 : x.left); return out.sort((a, b) => w(a) - w(b));   /* هر روز کار حدود ۸ ساعت */
}

/* روزها از a تا b: w ساعت کار، r ساعت خراب، sv سرویس شده، due سرویس بعدی. روز بی‌سابقه یعنی بیکار */
export function machineDays(L, a, b, today, day = 8){
  const by = new Map(), get = d => by.get(dayKey(d)), n = faDiff(a, b); for(let i = 0; i <= n; i++){ const d = normDate(faAddDays(a, i)); by.set(dayKey(d), {d, w: 0, r: 0, sv: 0, due: 0, fri: isOffFa(d), fut: dayKey(d) > dayKey(today)}); }
  L.forEach(l => { const x = get(l.date); if(x && l.t === 'work') x.w += num(l.h); if(x && l.t === 'svc') x.sv = 1; });
  L.forEach(l => { if(l.t !== 'down') return; const e = l.fixed || today, a1 = dayKey(l.date), z = dayKey(e), x0 = get(l.date);
    if(a1 >= z){ if(x0) x0.r = Math.min(24 - x0.w, num(l.h) || Math.max(1, day - x0.w)); return; }
    by.forEach((x, k) => { if(k >= a1 && k <= z && !(l.fixed && k === z && x.w)) x.r = Math.max(x.r, day - x.w, 0); }); });
  return Array.from(by.values());
}

/* اجارهٔ ماهانه، به نسبت روزهایی از هر ماه که دستگاه در کارگاه بوده. بی‌اجارهٔ ثبت‌شده خالی است */
function rentOf(i, L, today){
  const R = new Map(), mo = num(i.mo), a = i.from || (L[0] && L[0].date) || '', b = i.ret || today; if(!(mo > 0) || !a || faDiff(a, b) < 0) return R;
  let [y, m] = mon(a).split('/').map(Number); const z = mon(b);
  for(let g = 0; g < 240; g++){ const k = y + '/' + String(m).padStart(2, '0'); if(k > z) break; const n = jMonthDays(y, m), d1 = k === mon(a) ? +dayKey(a).slice(8) : 1, d2 = k === z ? +dayKey(b).slice(8) : n; R.set(k, Math.round(mo * (d2 - d1 + 1) / n)); if(++m > 12){ m = 1; y++; } }
  return R;
}
/* هزینهٔ هر ماه به ریال: rent اجاره و نرخ ساعتی، op اپراتور، run جاری، fix سرویس و تعمیر */
export function machineCost(i, L, today){
  const M = new Map(), at = k => { if(!M.has(k)) M.set(k, {m: k, rent: 0, op: 0, run: 0, fix: 0, sum: 0, h: 0}); return M.get(k); };
  rentOf(i, L, today).forEach((v, k) => { at(k).rent += v; });
  L.forEach(l => { const x = at(mon(l.date)), c = num(l.cost); if(l.t === 'work'){ x.h += num(l.h); x.rent += num(l.h) * num(i.rate); } else if(l.t === 'exp') x[l.tp === 'اپراتور' ? 'op' : 'run'] += c; else x.fix += c; });
  M.forEach(x => { x.sum = x.rent + x.op + x.run + x.fix; }); return Array.from(M.values()).filter(x => x.m).sort((a, b) => a.m < b.m ? -1 : 1);
}

/* مرحلهٔ دستگاه: start پیش از اولین کار، run در کار، down خراب، near نزدیک پایان اجاره، end برگشته یا کنار گذاشته */
export function machineStage(i, L, today){
  if(i.off) return 'end'; if(L.some(l => l.t === 'down' && !l.fixed)) return 'down'; if(i.to && faDiff(today, i.to) <= 14) return 'near';
  return !i.ok && !L.some(l => l.t === 'work') ? 'start' : 'run';
}
/* ساعت کار برای هر پیمانکار از یک روز به بعد */
export function machineUsers(L, from, key){
  const M = new Map(); L.forEach(l => { if(l.t !== 'work' || (from && dayKey(l.date) < dayKey(from))) return; const n = String(l.ctr || '').trim(), k = key(n), x = M.get(k) || {n, h: 0}; x.h += num(l.h); M.set(k, x); });
  return Array.from(M.values()).sort((a, b) => !a.n - !b.n || b.h - a.h);
}
