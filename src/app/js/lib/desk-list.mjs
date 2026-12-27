/* میز رسیدگی: گروه‌بندی، ترتیب، «بعداً» و یادآوری گروهی. بی‌مرورگر، آزمونش در tools/test/unit.js
   هر کار: {id, mine, hot, late (روز گذشته از موعد؛ منفی یعنی مانده؛ null یعنی بی‌موعد), who: [نام]، cat، br: دفتر فنی «b-adm» یا اجرایی «b-exec»} */
import {faDiff, faAddDays} from './date.mjs';

const G = {me: 'نوبت شما', late: 'فوری و از موعد گذشته', week: 'تا هفت روز آینده', next: 'بعد از هفت روز', none: 'بدون موعد', later: 'برای بعد'}, BR = {'b-adm': 'اسناد دفتر فنی', 'b-exec': 'کارهای اجرایی'};
const byLate = (a, b) => (b.hot ? 1 : 0) - (a.hot ? 1 : 0) || (b.late == null ? -1e6 : b.late) - (a.late == null ? -1e6 : a.late);
export const deskWhen = x => x.late > 0 || x.hot ? 'late' : x.late == null ? 'none' : x.late >= -7 ? 'week' : 'next';

/* by: due | who | cat | br · solo: همهٔ فهرست مال یک نفر است و گروه «نوبت شما» معنا ندارد · later: Set شناسه‌های کنارگذاشته
   خروجی: [[کلید، عنوان، کارها]] بی‌گروه خالی */
export function deskGroups(L, o){
  o = o || {}; const M = new Map(), put = (k, t, x) => { if(!M.has(k)) M.set(k, [k, t, []]); M.get(k)[2].push(x); };
  L.forEach(x => {
    if(o.later && o.later.has(x.id)) return put('later', G.later, x);
    if(o.by === 'cat') return put(x.cat, x.cat, x);
    if(o.by === 'br') return put(x.br, BR[x.br] || x.br, x);
    if(o.by === 'who') return put(x.who[0] || '', x.who[0] || 'بدون مسئول', x);
    const k = x.mine && !o.solo ? 'me' : deskWhen(x); put(k, G[k], x); });
  const R = Array.from(M.values()), rank = {me: 0, late: 1, week: 2, next: 3, none: 4};
  R.forEach(g => g[2] = g[2].map((x, i) => [x, i]).sort((a, b) => byLate(a[0], b[0]) || a[1] - b[1]).map(x => x[0]));
  if(o.by === 'who') R.sort((a, b) => (b[2].some(x => x.mine) ? 1 : 0) - (a[2].some(x => x.mine) ? 1 : 0) || (a[0] ? 0 : 1) - (b[0] ? 0 : 1) || b[2].length - a[2].length);
  else if(o.by === 'br') R.sort((a, b) => a[0] < b[0] ? -1 : 1);
  else if(o.by !== 'cat') R.sort((a, b) => rank[a[0]] - rank[b[0]]);
  return R.filter(g => g[0] !== 'later').concat(R.filter(g => g[0] === 'later'));
}
/* تمام‌شده‌ها بر پایهٔ روز پایان */
export function deskDone(L, today){
  const R = [['d0', 'امروز', []], ['d7', 'هفت روز گذشته', []], ['d', 'پیش‌تر', []]];
  L.forEach(x => { const n = x.date ? faDiff(x.date, today) : null; R[n === 0 ? 0 : n != null && n <= 7 ? 1 : 2][2].push(x); });
  return R.filter(g => g[2].length);
}
/* مورد بعد از cur در فهرست دیده‌شده؛ ته فهرست به مورد قبلی برمی‌گردد. gone: کارهایی که دیگر در فهرست نیستند */
export function deskNext(ids, cur, gone){
  const i = ids.indexOf(cur), ok = v => v != null && v !== cur && !(gone && gone.has(v));
  for(let j = i + 1; j < ids.length; j++) if(ok(ids[j])) return ids[j];
  for(let j = (i < 0 ? ids.length : i) - 1; j >= 0; j--) if(ok(ids[j])) return ids[j];
  return '';
}
/* «بعداً»: {شناسه: روز برگشت}؛ روز که رسید خودش از فهرست کنارگذاشته‌ها بیرون می‌آید */
export function deskLater(m, today){ const r = {}; Object.keys(m || {}).forEach(k => { const n = faDiff(today, m[k]); if(n != null && n > 0) r[k] = m[k]; }); return r; }
export const deskLaterDay = (today, n) => faAddDays(today, n);
/* برای هر نفر یک یادآوری با همهٔ کارهایش؛ کار چندنفره به همهٔ مسئولانش می‌رسد. skip: کلید کسی که نباید بگیرد (خود کاربر) */
export function deskRemind(L, key, skip){
  const M = new Map(); L.forEach(x => x.who.forEach(n => { const k = key(n); if(!k || k === skip) return; if(!M.has(k)) M.set(k, {who: n, items: []}); if(!M.get(k).items.includes(x)) M.get(k).items.push(x); }));
  return Array.from(M.values());
}
