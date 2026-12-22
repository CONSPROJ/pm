/* قرارداد و الحاقیه‌هایش: گروه هم‌شماره، مبلغ و تاریخ اتمام مؤثر، پیش‌پرداخت و جریمهٔ مؤثر، روزهای تأخیر و جریمه */
import {toFa, toEn} from './text.mjs';
import {normDate, faToDate, daysSince} from './date.mjs';
import {moneyNum, arToman} from './money.mjs';
import {pick, cEndRaw} from './row.mjs';
import {AD} from './doc.mjs';

/* از برنامه: rows ردیف همهٔ قراردادها؛ live نشانهٔ تازه‌شدن فهرست (نمایه با عوض شدنش از نو ساخته می‌شود)؛
   later پاک کردن نمایه‌ها پس از پایان همین کار */
const HK = {rows: () => [], live: () => null, later: f => { Promise.resolve().then(f); }};
export function setContractHooks(h){ Object.assign(HK, h); }

/* هشدار از چند روز مانده، بحرانی از چند روز مانده، نرخ پیش‌فرض جریمهٔ روزانه (سهمی از مبلغ قرارداد) */
export const CEND_NEAR = 30;
export const CEND_HOT = 15;
export const CEND_DEF_RATE = 0.001;
/* تنظیم اتمام هر قرارداد: کلید ← {done, doneAt, rate} */
export const cendCfg = new Map();
/* مشخصات هر الحاقیه: «کلید#A<شماره>» ← {t, sign, note, adj, adv, advP, rate} */
export const amdMeta = new Map();

/* قرارداد اصلی و الحاقیه‌هایش: یک گروه با همان شمارهٔ قرارداد.
   تاریخ اتمام مؤثر = دیرترین تاریخ اتمام میان اصل و الحاقیه‌ها (تمدید با الحاقیه). */
export const cctNoK = r => toEn(String(pick(r, AD.cNo) || '')).replace(/\s+/g, '').toUpperCase();
export const cctAddV = r => +(toEn(String(pick(r, AD.cAdd) || '')).match(/\d+/) || [0])[0] || (String(pick(r, AD.cAdd) || '').trim() ? 1 : 0);
/* گروه یک قرارداد (اصل + الحاقیه‌ها) از نمایهٔ یک‌باره؛ پیش‌تر برای هر کارت و هر شمارش کل قراردادها دوباره پیمایش می‌شد
   (با صدها قرارداد، باز کردن قراردادها، شمار سربرگ و اعلان‌ها کند می‌شد). نمایه تا پایان همین کار جاوااسکریپت معتبر است. */
let cctIx = null;
export const cctIxReset = () => { cctIx = null; };
export function cctGrp(r, all){
  const k = cctNoK(r); if(!k) return [r];
  const live = HK.live() || null;
  if(!cctIx || (all ? cctIx.all !== all : (cctIx.all || cctIx.live !== live))){
    const src = all || HK.rows(), m = new Map();
    src.forEach(x => { const kk = cctNoK(x); if(!kk) return; const g = m.get(kk); if(g) g.push(x); else m.set(kk, [x]); });
    if(!cctIx) HK.later(cctIxReset);
    cctIx = {all: all || null, live, m};
  }
  return cctIx.m.get(k) || [];
}
export function cctEndOf(r, all){
  const k = cctNoK(r), own = normDate(String(cEndRaw(r) || '')) || '';
  const grp = k ? cctGrp(r, all) : [r];
  const main = grp.find(x => !cctAddV(x)) || r;
  const base = normDate(String(cEndRaw(main) || '')) || '';
  let end = base, by = 0;
  grp.forEach(x => { const e = normDate(String(cEndRaw(x) || '')) || ''; if(e && (!end || faToDate(e) > faToDate(end))){ end = e; by = cctAddV(x); } });
  return {own, base, end, by, n: grp.filter(x => cctAddV(x)).length};
}
/* مبلغ مؤثر قرارداد: مبلغ اصلی + مبلغ افزایشی همهٔ الحاقیه‌ها (مبلغِ ردیف الحاقیه = افزایش) */
export function ctTotalAmt(r, all){
  const k = cctNoK(r); const grp = k ? cctGrp(r, all) : [r];
  const main = grp.find(x => !cctAddV(x)) || r;
  const base = moneyNum(pick(main, AD.cAmount)) || 0, add = grp.filter(x => cctAddV(x)).reduce((t, x) => t + (moneyNum(pick(x, AD.cAmount)) || 0) * amdSign(x), 0);
  return {base, add, total: base + add, n: grp.filter(x => cctAddV(x)).length, last: grp.reduce((m, x) => Math.max(m, cctAddV(x)), 0), self: cctAddV(r)};
}

export const cendKey = r => cctNoK(r) || ('#' + String(pick(r, AD.id) || ''));
export const amdKey = r => cendKey(r) + '#A' + cctAddV(r);
/* مبلغ این الحاقیه افزایش است (۱) یا کاهش (۱-) */
export function amdSign(r){ try{ const o = amdMeta.get(amdKey(r)); return o && +o.sign === -1 ? -1 : 1; }catch(e){ return 1; } }

/* پیش‌پرداخت و جریمهٔ مؤثر — آخرین الحاقیه‌ای که آن را عوض کرده (پیش از الحاقیهٔ beforeN اگر داده شود) */
export function amdEffOf(key, beforeN){
  const out = {};
  Array.from(amdMeta.keys()).filter(k => k.indexOf(key + '#A') === 0).map(k => +k.slice(key.length + 2) || 0).filter(n => n && (!beforeN || n < beforeN)).sort((a, b) => a - b)
    .forEach(n => { const o = amdMeta.get(key + '#A' + n) || {};
      if(o.advP != null && o.advP !== '' && isFinite(+o.advP)){ out.advP = +o.advP; out.advPBy = n; }
      if(+o.adv){ out.adv = +o.adv; out.advBy = n; }
      if(+o.rate){ out.rate = +o.rate; out.rateBy = n; } });
  return out;
}

/* «ردیف مؤثر» قرارداد برای ترتیب، فیلتر، گروه‌بندی و «تمام‌شده‌ها ته فهرست»: آخرین الحاقیهٔ همان شماره.
   قرارداد الحاقیه‌دار با تاریخ و وضعیت جاری‌اش (آخرین الحاقیه) سنجیده می‌شود، نه با اصل قدیمی‌اش؛
   همهٔ اعضای یک گروه یک ردیف مؤثر دارند تا با هم بمانند. نمایش هر ردیف دست نمی‌خورد. */
let ctEffMap = null;
export function ctEffRow(r){
  let nk = ''; try{ nk = cctNoK(r); }catch(e){} if(!nk) return r;
  if(!ctEffMap){ ctEffMap = new Map(); HK.later(() => { ctEffMap = null; });
    try{ HK.rows().forEach(x => { const k = cctNoK(x), v = cctAddV(x); if(!k || !v) return; const c = ctEffMap.get(k);
      if(!c || v > cctAddV(c) || (v === cctAddV(c) && (+toEn(String(pick(x,AD.id) || '')) || 0) > (+toEn(String(pick(c,AD.id) || '')) || 0))) ctEffMap.set(k, x); }); }catch(e){} }
  return ctEffMap.get(nk) || r;
}

/* وضعیت اتمام یک قرارداد (فقط ردیف اصلی؛ الحاقیه‌ها جزو همان گروه‌اند) */
export function ctrEndState(r, all){
  if(!r) return null;
  /* ۸۸۶: در فهرست و شمارش اسناد، قرارداد الحاقیه‌دار با آخرین الحاقیه‌اش (ردیف مؤثر) نماینده می‌شود؛
     همان ردیف وضعیت اتمام کل گروه را می‌گیرد تا قرارداد عقب‌افتاده در «نیاز به توجه» و بحرانی‌ها دیده شود. الحاقیه‌های قدیمی‌تر نه. */
  if(cctAddV(r)){ if(ctEffRow(r) !== r) return null; r = cctGrp(r, all).find(x => !cctAddV(x)); if(!r) return null; }
  let E; try{ E = cctEndOf(r, all); }catch(e){ return null; }
  if(!E || !E.end) return null;
  const k = cendKey(r), cfg = cendCfg.get(k) || {};
  const grp = cctNoK(r) ? cctGrp(r, all) : [r];
  const amt = grp.reduce((t, x) => t + (moneyNum(pick(x, AD.cAmount)) || 0) * (cctAddV(x) ? amdSign(x) : 1), 0);
  let efR = 0; try{ efR = amdEffOf(k).rate || 0; }catch(e){}
  const rate = efR || +cfg.rate || Math.round(amt * CEND_DEF_RATE);
  const d = daysSince(E.end);
  if(d == null) return null;
  const over = d > 0 ? d : 0, left = d <= 0 ? -d : null;
  const level = cfg.done ? '' : over ? 'hot' : left <= CEND_HOT ? 'hot' : left <= CEND_NEAR ? 'warm' : '';
  return {k, end: E.end, by: E.by, over, left, done: !!cfg.done, doneAt: cfg.doneAt || '', rate, rateSet: !!+cfg.rate, amt,
    pen: cfg.done ? 0 : over * rate, level};
}
/* متن کوتاه برای کارت و اعلان */
export function ctrEndMsg(S){
  if(!S || S.done || !S.level) return '';
  if(S.over) return toFa(S.over) + ' روز از اتمام قرارداد گذشته' + (S.pen ? ' · جریمهٔ تأخیر ' + arToman(S.pen) + ' تومان' : '');
  return S.left === 0 ? 'قرارداد امروز تمام می‌شود' : toFa(S.left) + ' روز تا اتمام قرارداد';
}
