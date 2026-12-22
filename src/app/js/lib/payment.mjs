/* پرداخت صورت وضعیت: مبلغ پرداختی، تسویه، قسط‌ها و کنار گذاشتن نسخه‌های اصلاحی قدیمی */
import {toEn} from './text.mjs';
import {normDate, dayKey} from './date.mjs';
import {moneyNum} from './money.mjs';
import {pick} from './row.mjs';
import {normName} from './names.mjs';
import {AD, RV_PAID, stageLogOf} from './doc.mjs';

/* صورت وضعیت‌های «زنده» برای جمع مبالغ: از نسخه‌های اصلاحی (Rev) یک صورت وضعیت
   فقط آخرین نسخه می‌ماند و ردیف‌های تکراریِ عیناً یکسان یک بار. پرداختِ
   ثبت‌شده روی نسخهٔ قبلی به آخرین نسخه می‌رسد. */
const ST_PX = new WeakMap(), ST_PL = new WeakMap();
/* مبلغ پرداختی واقعی: اگر ثبت شده همان؛ اگر فقط وضعیت «پرداخت شده»
   خورده و مبلغ خالی مانده، کل مبلغ صورت وضعیت. */
export function paidOf(r){
  if(r && ST_PX.has(r)) return ST_PX.get(r);
  const raw = moneyNum(pick(r,AD.sPaid));
  if(raw > 0) return raw;
  const st = String(pick(r,AD.sPayStatus) || '');
  if(/پرداخت شده/.test(st)) return moneyNum(pick(r,AD.sAmount));
  return 0;
}
export function isPaid(r){
  if(r && ST_PX.has(r) && !pick(r,AD.sPayStatus)){ const a = moneyNum(pick(r,AD.sAmount)); return a > 0 && ST_PX.get(r) >= a; }
  const st = pick(r,AD.sPayStatus);
  if(st) return /پرداخت شده/.test(st);
  /* بدون وضعیت پرداخت، فقط وقتی «تسویه‌شده» حساب می‌شود که هم مبلغِ
     پرداختی ثبت شده باشد و هم تاریخ پرداخت. */
  const amount = moneyNum(pick(r,AD.sAmount));
  const paid = moneyNum(pick(r,AD.sPaid));
  const when = String(pick(r,AD.sPayDate) || '').trim();
  return amount > 0 && paid >= amount && !!when;
}
/* ====== پرداخت‌های قسطی ======
   هر پرداخت (مبلغ، تاریخ، ثبت‌کننده) یک ردیف {type:'pay'} در همان
   تاریخچهٔ مراحل (stage_log) است؛ ستون تازه‌ای لازم ندارد. «مبلغ
   پرداختی» جمع قسط‌هاست و وقتی به مبلغ صورت وضعیت برسد (یا کاربر
   «تسویهٔ نهایی» را بزند) سند «پرداخت شده» یعنی تسویه می‌شود. */
export function payLogOf(r){
  return stageLogOf(r).filter(e => e && e.type === 'pay' && moneyNum(e.amount) > 0);
}
export function payLogSum(r){ return payLogOf(r).reduce((t, e) => t + moneyNum(e.amount), 0); }
/* تاریخ واقعیِ آخرین پرداخت: آخرین قسط، وگرنه «تاریخ پرداخت»، وگرنه
   تاریخ ورود به مرحلهٔ «پرداخت شده» در تاریخچه */
export function payLastDate(r){
  let best = '';
  payLogOf(r).forEach(e => { if(e.date && dayKey(e.date) > dayKey(best || '0/0/0')) best = e.date; });
  if(best) return best;
  const pd = String(pick(r,AD.sPayDate) || '').trim();
  if(pd) return pd;
  const lg = stageLogOf(r);
  for(let q = lg.length - 1; q >= 0; q--){ if(lg[q] && !lg[q].type && lg[q].to === RV_PAID && lg[q].date) return lg[q].date; }
  return '';
}
/* قسط‌های پرداخت یک صورت وضعیت زنده، با قسط‌های نسخه‌های قبلی‌اش */
export function payLogLive(r){ return (r && ST_PL.has(r)) ? ST_PL.get(r) : payLogOf(r); }
/* canon: تابعی که نام طرف را به نام اصلی‌اش می‌برد */
export function liveStatements(rows, canon){
  rows = rows || [];
  const rv = row => +(toEn(String(pick(row,AD.sRev) || '')).match(/\d+/) || [0])[0];
  const keyOf = row => { const no = toEn(String(pick(row,AD.sNo) || '')).replace(/\s+/g, ''); if(!no) return '';
    let p0 = ''; try{ p0 = normName(canon(String(pick(row,AD.sParty) || pick(row,AD.sName) || ''))); }catch(e){ p0 = String(pick(row,AD.sParty) || ''); }
    return p0 + '|' + toEn(String(pick(row,AD.sCno) || pick(row,AD.sName) || '')).replace(/\s+/g, '') + '|' + no; };
  const G = new Map(), out = [];
  rows.forEach(row => { const k = keyOf(row); if(!k){ out.push(row); return; } if(!G.has(k)){ G.set(k, []); out.push(k); } G.get(k).push(row); });
  const res = out.map(x => {
    if(typeof x !== 'string') return x;
    const L = G.get(x);
    if(L.length < 2) return L[0];
    const revd = L.some(y => rv(y) > 0);
    const same = L.every(y => moneyNum(pick(y,AD.sAmount)) === moneyNum(pick(L[0],AD.sAmount)));
    if(!revd && !same) return L;
    const top = L.slice().sort((a, b) => rv(b) - rv(a) || String(pick(b,AD.time) || '').localeCompare(String(pick(a,AD.time) || '')))[0];
    const pMax = Math.max.apply(null, L.map(y => { ST_PX.delete(y); return paidOf(y); }));
    /* قسط‌های پرداخت همهٔ نسخه‌ها با تاریخ خودشان (بی تکرار) تا نمودار پرداخت تاریخ واقعی را داشته باشد */
    const seen = new Set(), PL = [];
    L.forEach(y => { let q = []; try{ q = payLogOf(y) || []; }catch(e){} q.forEach(e => { const k = moneyNum(e.amount) + '|' + toEn(normDate(e.date) || String(e.date || '')); if(!seen.has(k)){ seen.add(k); PL.push(e); } }); });
    if(PL.length) ST_PL.set(top, PL); else ST_PL.delete(top);
    if(pMax > paidOf(top)) ST_PX.set(top, Math.min(pMax, moneyNum(pick(top,AD.sAmount)) || pMax));
    return top;
  }).flat();
  return res;
}
