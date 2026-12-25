/* نقشهٔ سادهٔ یک طبقه یا یک واحد از روی مساحت‌ها، و وضع کار آن: بی‌مرورگر، آزمونش در tools/test/unit.js */
import {faToDate, faDiff} from './date.mjs';

/* فضاها [{k, a}] در یک مستطیل، هر کدام به اندازهٔ مساحتش و تا جای ممکن نزدیک به مربع */
export function squarify(L, x, y, w, h){
  const out = [], A = L.filter(i => i.a > 0).sort((p, q) => q.a - p.a), S = A.reduce((t, i) => t + i.a, 0); if(!S || !(w > 0) || !(h > 0)) return out;
  const k = w * h / S, bad = (R, side) => { const s = R.reduce((t, i) => t + i.a, 0) * k; return Math.max(side * side * R[0].a * k / (s * s), s * s / (side * side * R[R.length - 1].a * k)); };
  while(A.length){
    const wide = w >= h, side = wide ? h : w, R = [A.shift()]; while(A.length && bad(R.concat(A[0]), side) <= bad(R, side)) R.push(A.shift());
    const th = R.reduce((t, i) => t + i.a, 0) * k / side; let at = 0;
    R.forEach(i => { const len = i.a * k / th; out.push(wide ? {k: i.k, x, y: y + at, w: th, h: len} : {k: i.k, x: x + at, y, w: len, h: th}); at += len; });
    if(wide){ x += th; w -= th; } else { y += th; h -= th; }
  }
  return out;
}
/* مساحت‌های ثبت‌نشده میانگین بقیه‌اند؛ فضای خیلی کوچک آن‌قدر بزرگ می‌شود که نامش خوانده شود */
export function planArea(L){
  const K = L.filter(i => i.a > 0), m = K.length ? K.reduce((t, i) => t + i.a, 0) / K.length : 1;
  return L.map(i => ({k: i.k, a: Math.max(m * .6, Math.min(m * 2.4, i.a > 0 ? i.a : m))}));
}
/* سهم معمول هر فضای واحد وقتی مساحتش ثبت نشده */
export const partWeight = t => { const q = String(t || ''); return /پذیرایی|نشیمن|سالن/.test(q) ? 3 : /آشپزخانه/.test(q) ? 1.6 : /خواب/.test(q) ? 1.7 : /راهرو|ورودی/.test(q) ? .9 : /حمام|سرویس|دستشویی|بالکن|تراس|رختکن/.test(q) ? .8 : 1.2; };
export const planHeight = (n, narrow) => narrow ? Math.max(400, Math.ceil(n / 2) * 102) : Math.max(400, Math.ceil(n / 4) * 132);

/* نقشهٔ طبقه: واحدها دو طرف و راه‌پله و راهرو در میان؛ با فضاهای زیاد، واحدها بالا و مشترک‌ها پایین.
   خروجی درصد است: {k, x, y, w, h} */
export function floorPlan(units, commons, W, H){
  const U = planArea(units), C = planArea(commons), pc = L => L.map(r => ({k: r.k, x: r.x / W * 100, y: r.y / H * 100, w: r.w / W * 100, h: r.h / H * 100}));
  if(!U.length) return pc(squarify(C, 0, 0, W, H)); if(!C.length) return pc(squarify(U, 0, 0, W, H));
  if(C.length <= 4 && U.length > 1 && U.length <= 8){
    const cw = W < 480 ? W * .23 : W * .15, sw = (W - cw) / 2, side = n => U.filter((u, i) => i % 2 === n);
    return pc(squarify(side(0), 0, 0, sw, H).concat(C.map((c, i) => ({k: c.k, x: sw, y: H / C.length * i, w: cw, h: H / C.length})), squarify(side(1), sw + cw, 0, sw, H)));
  }
  const hu = H * U.length / (U.length + C.length * .55); return pc(squarify(U, 0, 0, W, hu).concat(squarify(C, 0, hu, W, H - hu)));
}

/* برنامه در برابر کار انجام‌شده: L = [{b, e, p}]. g درصدی که باید باشد، lag روز عقب (منفی = جلو)، fin پایان با سرعت امروز */
export function planLag(L, today){
  const K = L.filter(x => x.b && x.e && faToDate(x.e) > faToDate(x.b)); if(!K.length) return null;
  const T = faToDate(today), g1 = x => Math.max(0, Math.min(100, (T - faToDate(x.b)) / (faToDate(x.e) - faToDate(x.b)) * 100)), av = f => K.reduce((t, x) => t + f(x), 0) / K.length;
  const b = K.reduce((m, x) => faDiff(m, x.b) < 0 ? x.b : m, K[0].b), e = K.reduce((m, x) => faDiff(m, x.e) > 0 ? x.e : m, K[0].e), g = av(g1), p = av(x => x.p), len = faDiff(b, e), gone = faDiff(b, today), over = faDiff(e, today);
  const lag = p >= 99.5 ? 0 : over > 0 ? over : Math.round((g - p) / 100 * len), left = p >= 99.5 ? null : p > 3 && gone > 6 ? Math.round((100 - p) / (p / gone)) : null;
  return {b, e, g, p, lag, left: left != null && left < 1500 ? left : null, soon: gone < 0 ? -gone : 0};
}
/* start: هنوز کسی کار نکرده · end: کار تمام است یا نیمی از واحدها تحویل شده · run: بقیه */
export const floorStage = o => o.p != null && o.p >= 98 || (o.units && o.done * 2 >= o.units) ? 'end' : !o.p && !o.men && !o.act ? 'start' : 'run';
/* run در حال ساخت · near نزدیک تحویل · done تحویل شد. ایرادِ وسط کار، واحد را «نزدیک تحویل» نمی‌کند */
export const unitCardStage = (st, p, form) => st === 'done' ? 'done' : form || (p == null ? st !== 'none' : p >= (st === 'none' ? 99.5 : 80)) ? 'near' : 'run';

/* درصد هر فضای واحد. R = رکورد هر کار [{p, b: درصد فضاهای خالی، pt: {فضا: درصد یا null = این کار این‌جا نیست}}]؛ own یعنی دست‌کم یک کار برای همین فضا عدد دارد */
export function roomPct(room, R){
  let n = 0, t = 0, own = false; R.forEach(r => { const v = r.pt && room in r.pt ? r.pt[room] : undefined; if(v === null) return; if(v !== undefined) own = true; n++; t += v !== undefined ? +v : +(r.b != null ? r.b : r.p) || 0; });
  return {p: n ? t / n : null, own};
}
/* درصد واحد از فضاهایش؛ خانهٔ خالی همان درصد کل واحد است و فضای بی‌کار شمرده نمی‌شود */
export function roomsAvg(rooms, pt, base){ const V = rooms.map(r => r in pt ? pt[r] : base).filter(v => v !== null); return V.length ? Math.round(V.reduce((a, b) => a + (+b || 0), 0) / V.length) : Math.round(base || 0); }
