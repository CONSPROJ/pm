/* تحویل واحد: مهلت ضمانت و حال یک واحد از روی برگهٔ تحویل و ایرادهایش. برگه: {date, war: ماه ضمانت, st: 'draft' | 'done'} */
import {toFa, toEn} from './text.mjs';
import {normDate, jMonthDays, faDiff} from './date.mjs';

/* n ماه شمسی بعد؛ روز از آخر ماه مقصد جلو نمی‌زند (۳۱ شهریور + ۱ ماه = ۳۰ مهر) */
export function faAddMonths(fa, n){
  const v = normDate(fa); if(!v) return '';
  const [y, m, d] = toEn(v).split('/').map(Number), t = y * 12 + m - 1 + (+n || 0), Y = Math.floor(t / 12), M = t % 12 + 1, p = x => String(x).padStart(2, '0');
  return toFa(Y + '/' + p(M) + '/' + p(Math.min(d, jMonthDays(Y, M))));
}
/* {to: آخرین روز ضمانت، left: روز مانده (منفی = گذشته)}؛ بی‌تاریخ یا بی‌مدت null است و چیزی حدس زده نمی‌شود */
export function warrantyOf(h, today){
  const n = parseInt(toEn(String((h && h.war) || '')), 10) || 0, to = n > 0 ? faAddMonths(h.date, n) : '';
  return to ? {to, left: faDiff(today, to)} : null;
}
/* done تحویل شد · snag ایراد باز دارد · ready ایراد بازی نیست و برگه یا ایراد بسته دارد · none هنوز شروع نشده */
export const unitStage = (h, open, all) => h && h.st === 'done' ? 'done' : open ? 'snag' : h || all ? 'ready' : 'none';
