/* تعطیلات رسمی ایران و روز کاری پروژه؛ تنها جایی که «این روز تعطیل است؟» جواب می‌گیرد.
   مناسبت‌های خورشیدی ثابت‌اند. آغاز ماه‌های قمری از تقویم رسمی ایران است (جدول پایین)؛ بیرون از جدول از تقویم هجری مرورگر (ام‌القری)
   با یک روز جابه‌جایی حساب می‌شود و ممکن است یک روز فرق کند. مدیر پروژه هر روز را می‌تواند تعطیل یا کاری کند (admin/work-calendar.js). */
import {j2g, faParts, isFridayFa, jMonthDays} from './date.mjs';

const FA_HOL_SOLAR = {'1/1':'نوروز','1/2':'نوروز','1/3':'نوروز','1/4':'نوروز','1/12':'روز جمهوری اسلامی','1/13':'روز طبیعت',
  '3/14':'رحلت امام خمینی','3/15':'قیام ۱۵ خرداد','11/22':'پیروزی انقلاب اسلامی','12/29':'ملی شدن صنعت نفت'};
const FA_HOL_LUNAR = {'1/9':'تاسوعا','1/10':'عاشورا','2/20':'اربعین','2/28':'رحلت پیامبر و شهادت امام حسن','3/8':'شهادت امام حسن عسکری',
  '3/17':'میلاد پیامبر و امام صادق','6/3':'شهادت حضرت فاطمه','7/13':'ولادت امام علی','7/27':'مبعث','8/15':'ولادت امام زمان',
  '9/21':'شهادت امام علی','10/1':'عید فطر','10/2':'تعطیل عید فطر','10/25':'شهادت امام صادق','12/10':'عید قربان','12/18':'عید غدیر'};
/* طول ماه‌های قمری در تقویم رسمی ایران، از محرم ۱۴۴۳ (مرداد ۱۴۰۰) تا شوال ۱۴۴۹ (اسفند ۱۴۰۶). هر سال که تقویم سال بعد اعلام شد یک ردیف اضافه می‌شود */
const HJ_Y0 = 1443, HJ_D0 = Date.UTC(2021, 7, 10) / 864e5;
const HJ_LEN = ['29 30 30 29 29 30 29 30 29 30 30 29', '30 30 29 30 29 29 30 29 30 29 30 29', '30 30 30 29 30 29 29 30 29 30 29 29', '30 30 30 29 30 30 29 30 29 29 29 30',
  '29 30 30 29 30 30 30 29 30 29 29 29', '30 29 30 29 30 30 30 29 30 29 30 29', '30 29 30 29 30 29 30 30 29 30'];
const HJ_M = []; let hjEnd = HJ_D0; HJ_LEN.forEach((s, i) => s.split(' ').forEach((n, m) => { HJ_M.push([hjEnd, m + 1, HJ_Y0 + i, +n]); hjEnd += +n; }));
const hjDay = g => Date.UTC(g[0], g[1] - 1, g[2]) / 864e5;

let hjFmt = null;
function hjFar(n){
  if(hjFmt === false) return null;
  try{
    if(hjFmt === null) hjFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {day: 'numeric', month: 'numeric', timeZone: 'UTC'});
    const P = hjFmt.formatToParts(new Date(n * 864e5)), v = k => +((P.find(x => x.type === k) || {}).value || 0);
    return {m: v('month'), d: v('day')};
  }catch(e){ hjFmt = false; return null; }
}
/* {m, d, last} ماه و روز قمری؛ last آخرین روز ماه */
function hjOf(n){
  if(n >= HJ_D0 && n < hjEnd){ let i = HJ_M.length - 1; while(HJ_M[i][0] > n) i--; const x = HJ_M[i], d = n - x[0] + 1; return {m: x[1], d, last: d === x[3]}; }
  const h = hjFar(n - 1), nx = h && h.d >= 29 ? hjFar(n) : null; return h && {m: h.m, d: h.d, last: !!nx && nx.m !== h.m};
}

const memo = new Map();
/* مناسبت رسمی، بی‌تغییرهای پروژه */
export function faHolBase(y, m, d){
  const k = y + '/' + m + '/' + d; if(memo.has(k)) return memo.get(k);
  let n = FA_HOL_SOLAR[m + '/' + d] || '';
  try{ const h = hjOf(hjDay(j2g(y, m, d))), l = h && (FA_HOL_LUNAR[h.m + '/' + h.d] || (h.m === 2 && h.last && 'شهادت امام رضا')); if(l) n = n ? n + ' و ' + l.replace('تعطیل ', '') : l; }catch(e){}
  memo.set(k, n); return n;
}
/* این سال در جدول رسمی هست؟ (وگرنه مناسبت‌های قمری محاسبه‌ای‌اند) */
export const faHolSure = y => { const a = hjDay(j2g(y, 1, 1)), b = hjDay(j2g(y, 12, 29)); return a >= HJ_D0 && b < hjEnd; };

/* از برنامه: edits روزهایی که مدیر پروژه عوض کرده {'1405/10/14': 'علت تعطیلی', '1405/11/22': 0 یعنی کاری}؛ off قاعدهٔ «تعطیل رسمی مثل جمعه است» */
const HH = {edits: () => null, off: () => true};
export const setHolidayHooks = o => Object.assign(HH, o);
export const holKey = (y, m, d) => y + '/' + String(m).padStart(2, '0') + '/' + String(d).padStart(2, '0');
export function faHoliday(y, m, d){ const E = HH.edits(), v = E ? E[holKey(y, m, d)] : undefined; return v === undefined ? faHolBase(y, m, d) : v || ''; }
/* نام تعطیلی یک تاریخ؛ خالی یعنی تعطیل نیست */
export function holidayAt(fa){ const p = faParts(fa); return p ? faHoliday(p[0], p[1], p[2]) : ''; }
/* روز غیرکاری: جمعه، یا تعطیل رسمی و تعطیلی اعلام‌شدهٔ پروژه. یادآوری گزارش، غیبت، مهلت «روز کاری» و میانگین‌ها همه از همین می‌پرسند */
export const isOffFa = fa => isFridayFa(fa) || !!(HH.off() && holidayAt(fa));
/* یک ماه: روزها، جمعه‌ها، تعطیلی‌های غیر جمعه و روزهای کاری */
export function monthWork(y, m){
  const n = jMonthDays(y, m), g = j2g(y, m, 1), l = (new Date(g[0], g[1] - 1, g[2], 12).getDay() + 1) % 7, H = []; let fri = 0, off = 0;
  for(let d = 1; d <= n; d++){ const f = (l + d - 1) % 7 === 6, h = faHoliday(y, m, d); if(f) fri++; else if(h) off++; if(h) H.push({d, n: h, fri: f}); }
  return {n, lead: l, fri, off, work: n - fri - off, H};
}
