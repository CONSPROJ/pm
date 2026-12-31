/* مسیر سند: از نقطه‌های گردش (ارسال، بررسی‌ها، برگشت، تأیید، پرداخت) ردیف‌های خواندنی می‌سازد.
   هر ردیف: k مرحله، who نام یا نام‌ها، work کار، from و to، days روز، lim روز مجاز، st حال:
   'start' آغاز، 'ok' تأیید شد، 'rej' برگشت خورد، 'now' در جریان، 'next' هنوز نرسیده. */
import {toEn} from './text.mjs';
import {faDiff, normDate} from './date.mjs';

export const RT_WORK = {i: 'بررسی داخلی', p: 'بررسی پیمانکار', c: 'بررسی کارفرما', td: 'اصلاح', w: 'منتظر ارسال', ok: 'تأیید و ابلاغ', pay: 'پرداخت'};
const rtDays = (a, b) => { const n = a && b ? faDiff(a, b) : null; return n != null && n >= 0 ? n : null; };
const rtDate = d => normDate(toEn(String(d || ''))) || '';

/* okAt: [{k، d}] روزهای «تأیید داخلی» و «تأیید پیمانکار»: مدت مرحله همان‌جا تمام می‌شود و روزهای بعدش تا مرحلهٔ بعد «منتظر ارسال» است، نه بررسی (wait روی همان ردیف، یا ردیف w اگر سند همین حالا منتظر است؛ okNow) */
/* o: {kind, pts, rounds, stage, rejNow, finished, today, lim:{i,p,c,pay,td}, due:{left}, who:{n,i,p,c,td,pay}, withP} */
export function docRoute(o){
  const P = (o.pts || []).filter(x => !x.pass), R = [], W = o.who || {}, L = o.lim || {}, st = o.kind === 'statement', today = o.today;
  const add = x => { R.push(Object.assign({who: '', work: '', from: '', to: '', days: null, lim: null, st: 'ok', note: ''}, x)); return R[R.length - 1]; };
  P.forEach((x, i) => {
    const nx = P[i + 1], from = rtDate(x.d), to = nx ? rtDate(nx.d) : '';
    if(x.k === 'n'){ add({k: 'n', who: W.n || '', work: 'ثبت و ارسال', from, st: 'start'}); return; }
    /* برگشت: مرحلهٔ پیش از خودش را «برگشت خورد» می‌کند و اصلاح از همان روز شروع می‌شود */
    if(x.rej){
      const pv = R[R.length - 1]; if(pv && pv.k === x.k){ pv.st = 'rej'; pv.note = x.why || pv.note; }
      else add({k: x.k, who: W[x.k] || '', work: RT_WORK[x.k], to: from, st: 'rej', note: x.why || ''});
      add({k: 'td', who: x.fix || W.td || '', work: RT_WORK.td, from, to: to || (o.finished ? from : today), days: rtDays(from, to || today), lim: L.td, st: nx ? 'ok' : 'now'}); return; }
    if(x.k === 'pay'){ const pv = R[R.length - 1]; if(pv && pv.k === 'pay'){ pv.st = 'ok'; return; } add({k: 'pay', who: W.pay || '', work: RT_WORK.pay, from, to: from, st: 'ok'}); return; }
    if(x.k === 'ok'){
      if(st) add({k: 'pay', who: W.pay || '', work: RT_WORK.pay, from, to: to || today, days: rtDays(from, to || today), lim: L.pay, st: nx ? 'ok' : 'now'});
      else add({k: 'ok', who: '', work: RT_WORK.ok, from, to: from, st: 'ok'});
      return; }
    const open = !nx && !o.finished, end = to || (open ? today : ''), back = nx && !nx.up && (nx.k === 'td' || (nx.k === 'i' && x.k !== 'i') || (nx.k === 'p' && x.k === 'c')) && !nx.rej;
    /* هر دور بررسی داخلی یک ردیف، با نام همان بررسی‌کننده‌ها */
    const RD = x.k === 'i' ? (o.rounds || []).filter(r => { const f = rtDate(r.from); return f && (!from || faDiff(from, f) >= 0) && (!to || faDiff(f, to) >= 0); }) : [];
    const S = RD.length ? RD : [null];
    S.forEach((r, j) => { const last = j === S.length - 1, f = r ? rtDate(r.from) : from, g = !last && S[j + 1] ? rtDays(rtDate(r.to), rtDate(S[j + 1].from)) : null, a = last && !back && (!open || o.okNow) ? (o.okAt || []).filter(y => y.k === x.k && y.d && (!f || y.d >= f) && (!end || y.d <= end)).pop() : null, t = a ? a.d : r && !last ? rtDate(r.to) : end;
      add({k: x.k, who: r ? (r.who || []).join('، ') : W[x.k] || '', names: r ? r.who || [] : null, done: r ? r.done || [] : null, work: r && r.step ? 'بررسی ' + r.step : x.k === 'td' ? RT_WORK.td : RT_WORK[x.k], from: f, to: t, days: rtDays(f, t), lim: L[x.k], wait: a && !open && end ? rtDays(a.d, end) || 0 : g || 0, st: last && open && !a ? 'now' : last && back ? 'rej' : 'ok', est: x.est, note: (r && r.note) || ''});
      if(a && open) add({k: 'w', of: x.k, who: W.td || '', work: RT_WORK.w, from: a.d, to: end, days: rtDays(a.d, end), st: 'now'}); });
  });
  /* ردِ جاری که نقطه ندارد (رد داخلی): آخرین بررسی برگشت خورده و اصلاح در جریان است */
  if(o.rejNow){ const pv = R[R.length - 1];
    if(pv && pv.k !== 'td' && pv.st === 'now'){ const d = rtDate(o.rejNow.d); pv.st = 'rej'; pv.note = o.rejNow.why || ''; if(d && pv.from){ pv.to = d; pv.days = rtDays(pv.from, d); }
      add({k: 'td', who: o.rejNow.fix || W.td || '', work: RT_WORK.td, from: d, to: today, days: rtDays(d, today), lim: L.td, st: 'now'}); } }
  /* سندی که تاریخچه ندارد: دست‌کم مرحلهٔ جاری */
  const cur = R.length ? R[R.length - 1] : null;
  if(cur && cur.st === 'now' && o.due && o.due.left != null && cur.days != null) cur.lim = Math.max(0, cur.days + o.due.left);
  /* مرحله‌های پیش رو */
  if(!o.finished){
    const SEQ = ['i'].concat(o.withP ? ['p'] : [], ['c', st ? 'pay' : 'ok']), at = cur ? (cur.k === 'td' ? -1 : SEQ.indexOf(cur.of || cur.k)) : -1;
    const from = cur && cur.k === 'td' ? Math.max(0, SEQ.indexOf((R.filter(x => x.st === 'rej').pop() || {}).k)) : at + 1;
    /* کسانی که به ترتیب بعد از بررسی‌کنندهٔ جاری تأیید می‌کنند (rvQueueOf) */
    if(cur && cur.k === 'i') (o.queue || []).forEach(n => add({k: 'i', who: n, names: [n], done: [], work: 'تأیید', st: 'next'}));
    /* پیمانکاری که همین نسخه را تأیید کرده، بعد از تأیید بالادستی‌ها دوباره در راه نیست */
    const pOk = R.reduce((a, x) => x.st === 'rej' ? false : x.k === 'p' && x.st === 'ok' ? true : a, false);
    SEQ.slice(from).forEach(k => { if(k !== 'p' || !pOk) add({k, who: W[k] || '', work: RT_WORK[k], st: 'next'}); });
  }
  return R;
}
/* مجموع روزها بدون دوباره شمردن روزهای هم‌زمان: چند دور که روی هم افتاده‌اند یک بار حساب می‌شوند */
export function routeDays(L){
  const D = L.filter(x => x.days != null); let t = 0, end = '';
  D.filter(x => x.from && x.to).sort((a, b) => a.from < b.from ? -1 : a.from > b.from ? 1 : 0).forEach(x => {
    const a = end && x.from < end ? end : x.from; if(a < x.to) t += rtDays(a, x.to) || 0; if(!end || x.to > end) end = x.to; });
  return t + D.filter(x => !(x.from && x.to)).reduce((a, x) => a + x.days, 0);
}
/* دورهای پشت سر هم یک مرحله: [{at نخستین ردیف، n شمار، k، days مجموع}] ؛ فقط جایی که بیش از یک دور است */
export function routeBands(R){
  const out = []; R.forEach((x, i) => { const g = out[out.length - 1]; if(x.st !== 'next' && g && g.at + g.n === i && g.k === x.k) g.n++; else if(x.st !== 'next') out.push({at: i, n: 1, k: x.k}); });
  return out.filter(g => g.n > 1).map(g => Object.assign(g, {days: routeDays(R.slice(g.at, g.at + g.n))}));
}
/* زمان هر مرحله در کل مسیر: [{k، n دور، days مجموع، late روزهای بعد از مهلت، now در جریان}] به ترتیب مسیر */
export function routeSum(R){
  const M = new Map(); R.forEach(x => { if(x.days == null || x.st === 'next' || x.st === 'start') return; const k = x.k === 'dr' ? 'td' : x.k; if(!M.has(k)) M.set(k, []); M.get(k).push(x); });
  const w = R.reduce((a, x) => a + (x.k === 'w' ? x.days || 0 : x.wait || 0), 0); M.delete('w');
  return [...M].map(([k, L]) => ({k, n: L.length, days: routeDays(L), late: L.reduce((a, x) => a + routeLate(x), 0), now: L.some(x => x.st === 'now')})).concat(w ? [{k: 'w', n: 1, days: w, late: 0, now: R.some(x => x.k === 'w')}] : []);
}

/* مسیر یک بازنگری نقشه. o: {segs:[{st,from,to,days,open,note,at,side}], rev, first:{who,days,d}, lim: st→روز, today, final: st→bool, bad: st→bool, who: seg→نام, designer, next:[{who,work}]} */
export function drawingRoute(o){
  const S = (o.segs || []).filter(x => x && x.st), R = [];
  const add = x => { R.push(Object.assign({who: '', work: '', from: '', to: '', days: null, lim: null, st: 'ok', note: ''}, x)); return R[R.length - 1]; };
  if(S.length) add({k: 'n', who: o.designer, work: 'ارسال نقشه', from: rtDate(S[0].from), days: o.gap == null ? null : o.gap, st: o.gap == null ? 'start' : 'ok', ok: 'رسید'});
  S.forEach((x, i) => {
    const nx = S[i + 1];
    if(o.final(x.st)){
      const pv = R[R.length - 1], bad = o.bad(x.st);
      if(x.st === 'برای اجرا'){ add({k: 'ifc', who: x.at || '', work: 'ابلاغ برای اجرا', from: rtDate(x.from), st: 'ok', ok: 'ابلاغ شد', note: x.note}); return; }
      if(pv && pv.k !== 'n'){ pv.st = bad ? 'rej' : 'ok'; pv.ok = x.st; if(x.note) pv.note = x.note; } else add({k: 'r', who: o.who(x), work: 'بررسی', from: rtDate(x.from), st: bad ? 'rej' : 'ok', ok: x.st, note: x.note});
      if(bad && !nx && !o.closed){ const d = rtDays(rtDate(x.from), o.today); add({k: 'td', who: o.designer, work: 'اصلاح و ارسال دوباره', from: rtDate(x.from), to: o.today, days: d, lim: o.lim(x.st), st: 'now'}); }
      return; }
    const pv = R[R.length - 1], work = x.st === 'دریافت' ? 'دریافت' : x.st === 'در حال بررسی' ? 'بررسی داخلی' : 'بررسی مشاور یا کارفرما', who = o.who(x);
    /* دریافت و بررسیِ دست یک نفر یک ردیف است، نه دو تا */
    if(pv && pv.k === 'r' && pv.who === who && (x.st === 'در حال بررسی' || pv.raw === x.st)){ pv.to = rtDate(x.to); pv.days = rtDays(pv.from, pv.to); pv.work = work; pv.raw = x.st; pv.lim = o.lim(x.st); pv.st = nx || !x.open ? 'ok' : 'now'; if(x.note) pv.note = x.note; return; }
    add({k: 'r', raw: x.st, who, side: x.side, work, from: rtDate(x.from), to: rtDate(x.to), days: x.days, lim: o.lim(x.st), st: nx || !x.open ? 'ok' : 'now', ok: nx && !o.final(nx.st) ? 'تمام شد' : '', note: x.note});
  });
  const cur = R[R.length - 1];
  if(cur && cur.st === 'now' && o.due && o.due.left != null && cur.days != null) cur.lim = Math.max(0, cur.days + o.due.left);
  (o.next || []).forEach(x => add(Object.assign({k: 'next', st: 'next'}, x)));
  return R;
}

/* چند روز از مهلت گذشته */
export const routeLate = x => x.days != null && x.lim != null && x.days > x.lim ? x.days - x.lim : 0;
