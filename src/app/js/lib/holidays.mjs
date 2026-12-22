/* تعطیلات رسمی ایران. مناسبت‌های خورشیدی ثابت‌اند؛ مناسبت‌های قمری از تقویم هجری مرورگر (ام‌القری) حساب می‌شوند و ممکن است
   با اعلام رسمی یک روز فرق کنند. */
import {j2g} from './date.mjs';

const FA_HOL_SOLAR = {'1/1':'نوروز','1/2':'نوروز','1/3':'نوروز','1/4':'نوروز','1/12':'روز جمهوری اسلامی','1/13':'روز طبیعت',
  '3/14':'رحلت امام خمینی','3/15':'قیام ۱۵ خرداد','11/22':'پیروزی انقلاب اسلامی','12/29':'ملی شدن صنعت نفت'};
const FA_HOL_LUNAR = {'1/9':'تاسوعا','1/10':'عاشورا','2/20':'اربعین','2/28':'رحلت پیامبر و شهادت امام حسن','3/8':'شهادت امام حسن عسکری',
  '3/17':'میلاد پیامبر و امام صادق','6/3':'شهادت حضرت فاطمه','7/13':'ولادت امام علی','7/27':'مبعث','8/15':'ولادت امام زمان',
  '9/21':'شهادت امام علی','10/1':'عید فطر','10/2':'تعطیل عید فطر','10/25':'شهادت امام صادق','12/10':'عید قربان','12/18':'عید غدیر'};
const faHolMemo = new Map();
let faHijriFmt = null;
function faHijri(g){
  try{
    if(faHijriFmt === null) faHijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {day:'numeric', month:'numeric'});
    const P = faHijriFmt.formatToParts(g); const v = k => +((P.find(x => x.type === k) || {}).value || 0);
    return {m: v('month'), d: v('day')};
  }catch(e){ faHijriFmt = false; return null; }
}
export function faHoliday(y, m, d){
  const k = y + '/' + m + '/' + d;
  if(faHolMemo.has(k)) return faHolMemo.get(k);
  let n = FA_HOL_SOLAR[m + '/' + d] || '';
  if(!n && faHijriFmt !== false){
    try{
      const g = j2g(y, m, d), dt = new Date(g[0], g[1] - 1, g[2], 12);
      const h = faHijri(dt);
      if(h){
        n = FA_HOL_LUNAR[h.m + '/' + h.d] || '';
        /* شهادت امام رضا: آخرین روز صفر (۲۹ یا ۳۰) */
        if(!n && h.m === 2 && h.d >= 29){ const nx = faHijri(new Date(+dt + 86400000)); if(nx && nx.m === 3) n = 'شهادت امام رضا'; }
      }
    }catch(e){}
  }
  faHolMemo.set(k, n);
  return n;
}
