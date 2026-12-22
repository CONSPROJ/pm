/* صورت وضعیت: کلید قرارداد، شماره، ناخالص دوره، حسن انجام کار، استهلاک پیش‌پرداخت و خالص */
import {toEn} from './text.mjs';
import {normName} from './names.mjs';

export const sfCKey = (no, name) => normName(toEn(String(no || '').trim() || String(name || '').trim()));
export const sfNo = v => { const m = toEn(String(v || '')).match(/\d+/); return m ? +m[0] : NaN; };
/* درصد استهلاک وقتی در قرارداد تعیین نشده: نسبت پیش‌پرداخت به مبلغ قرارداد (۰ = قابل محاسبه نیست) */
export const sfAdvRate = (adv, total) => adv > 0 && total > adv ? Math.round(adv / total * 10000) / 100 : 0;
export function sfCalc(o){
  const period = Math.max(0, (+o.cum || 0) - (+o.prev || 0));
  const ret = Math.round(period * (+o.ret || 0) / 100);
  const ded = (o.ded || []).reduce((t, d) => t + (+d.a || 0), 0);
  /* استهلاک پیش‌پرداخت (۸۸۷): بر پایهٔ تجمعی — تا این صورت وضعیت روی هم «درصد × ناخالص تجمعی» و هرگز بیش از کل پیش‌پرداخت.
     استهلاک‌های قبلی از صورت وضعیت‌های ثبت‌شده خوانده می‌شود؛ اگر ثبت نشده، از ناخالص تجمعی قبلی برآورد می‌شود (تا با جاافتادن سابقه، بیش از کل کم نشود) */
  const A = Math.max(0, +o.adv || 0), P = +o.advP || 0;
  /* پیش‌پرداخت فقط بر یک بخش (تأمین/اجرا): پایهٔ استهلاک پیشرفت همان بخش است */
  const cumB = o.on ? (+o.cumP || 0) : (+o.cum || 0), prevB = o.on ? (+o.prevP || 0) : (+o.prev || 0);
  const advBase = Math.max(0, cumB - prevB);
  const used = Math.min(A, +o.advUsed > 0 ? +o.advUsed : Math.round(Math.max(0, prevB) * P / 100));
  const advRem = Math.max(0, A - used);
  const adv = (A > 0 && P > 0) ? Math.max(0, Math.min(Math.min(A, Math.round(cumB * P / 100)) - used, advRem, advBase)) : 0;
  return {period, ret, ded, adv, advBase, used, partMissing: !!(o.on && !+o.cumP), advRem: advRem - adv, net: Math.max(0, period - ret - ded - adv)};
}
