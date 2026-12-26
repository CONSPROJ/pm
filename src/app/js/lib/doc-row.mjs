/* فهرست اسناد: مرحلهٔ هر سند در نوار بالا، پنج خانهٔ مسیر در هر ردیف و گروه «نوبت».
   این‌جا فقط قاعده است؛ خواندن سند و ساختن صفحه در js/docs/doc-list.js */

/* مرحله‌های نوار بالای هر دسته؛ نامه پوشه‌های خودش را دارد */
export const ROW_STAGES = {
  statement: [['td', 'در حال تنظیم'], ['i', 'بررسی داخلی'], ['p', 'نزد پیمانکار'], ['c', 'نزد کارفرما'], ['pay', 'منتظر پرداخت']],
  contract: [['td', 'پیش‌نویس'], ['rv', 'بررسی و امضا'], ['run', 'در اجرا'], ['end', 'پایان‌یافته']],
  design: [['in', 'در تهیه و بررسی'], ['cons', 'نزد مشاور'], ['emp', 'نزد کارفرما'], ['fix', 'نیاز به اصلاح'], ['ok', 'تأییدشده']],
  minute: [['late', 'از موعد گذشته'], ['week', 'این هفته'], ['later', 'بعدتر'], ['done', 'انجام‌شده']]
};

/* مرحلهٔ صورت وضعیت و قرارداد از وضعیت رسیدگی. o: {paid, cancelled, ended} */
export function rowStage(kind, rv, o){
  const v = String(rv || ''), x = o || {};
  if(x.cancelled) return '';
  if(kind === 'contract') return x.ended ? 'end' : /^(تایید شده|تأیید شده|پرداخت شده)$/.test(v) ? 'run' : /بررسی|^تأیید /.test(v) ? 'rv' : 'td';
  if(x.paid || v === 'پرداخت شده') return 'done';
  return v === 'تایید شده' || v === 'تأیید شده' ? 'pay' : /^رد/.test(v) ? 'td' : /کارفرما/.test(v) ? 'c' : /پیمانکار/.test(v) ? 'p' : /داخلی/.test(v) ? 'i' : 'td';
}
/* مرحلهٔ نقشه. o: {side: دست کیست، final, bad} */
export function drawingStage(st, o){
  const x = o || {};
  return st === 'کنسل شده' ? '' : x.bad || x.side === 'ctr' ? 'fix' : x.final ? 'ok' : x.side === 'cons' ? 'cons' : x.side === 'emp' ? 'emp' : 'in';
}
/* بند صورتجلسه با روز مانده تا موعد */
export const minuteStage = (done, left) => done ? 'done' : left == null || left > 7 ? 'later' : left < 0 ? 'late' : 'week';

/* نوبت: me کار دست خود کاربر است، run قرارداد در اجرا، other دست دیگران، done تمام‌شده */
export const rowTurn = o => o.mine ? 'me' : o.stage === 'run' ? 'run' : o.done ? 'done' : 'other';
/* فوری‌ترین اول: هر چه از موعد بیشتر گذشته بالاتر؛ بی‌موعدها به همان ترتیب قبلی آخر می‌آیند */
export function byUrgency(L, leftOf){
  return L.map((x, i) => [x, leftOf(x), i]).sort((a, b) => (a[1] == null) - (b[1] == null) || (a[1] == null ? 0 : a[1] - b[1]) || a[2] - b[2]).map(x => x[0]);
}
