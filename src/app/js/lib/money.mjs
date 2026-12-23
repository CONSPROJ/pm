/* خواندن و نمایش مبلغ. مبلغ‌ها ریالی ثبت می‌شوند و بیشتر گزارش‌ها تومان نشان می‌دهند. */
import {toFa, toEn} from './text.mjs';

export const moneyNum = v => {
  const n = parseFloat(toEn(String(v || '')).replace(/[^\d.\-]/g, ''));
  return isNaN(n) ? 0 : n;
};
// گزارش مالی به تومان است؛ مبالغ ثبت‌شده ریالی‌اند
export const money = n => toFa(Math.round(n / 10).toLocaleString('en-US')) + ' تومان';
export function moneyFa(v){
  const n = moneyNum(v);
  return n ? toFa(n.toLocaleString('en-US')) : '';
}
/* مبلغ ریالی به شکل کوتاه تومانی برای نوار: {v:'۱۸۵', u:'میلیون ت'} */
export function moneyShort(v){
  const r = moneyNum(v); if(!r) return null;
  const t = r / 10;
  if(t >= 1e9) return {v: toFa((Math.round(t / 1e8) / 10).toString()), u:'میلیارد'};
  if(t >= 1e6) return {v: toFa(Math.round(t / 1e6).toLocaleString('en-US')), u:'میلیون'};
  return {v: toFa(Math.round(t).toLocaleString('en-US')), u:'تومان'};
}
export const tomanOrDash = n => n ? toFa(Math.round(n / 10).toLocaleString('en-US')) : '—';
export function arMoneyShort(n){
  n = Math.round(n || 0); if(n < 0) return '-' + arMoneyShort(-n);
  const cut = (v, u) => { let t = v.toFixed(v >= 100 ? 0 : 1).replace(/\.0$/, ''); return toFa(t) + ' ' + u; };
  if(n >= 1e9) return cut(n / 1e9, 'میلیارد');
  if(n >= 1e6) return cut(n / 1e6, 'میلیون');
  return toFa(n.toLocaleString('en-US'));
}
export function arMoneyHtml(n){
  const t = arMoneyShort(n); const i = t.lastIndexOf(' ');
  return i > 0 ? t.slice(0, i) + '<em>' + t.slice(i + 1) + '</em>' : t;
}
// مبلغ ریالی، کوتاه‌شده به تومان (برای گزارش مالی)
export const arToman = n => arMoneyShort((n || 0) / 10);
