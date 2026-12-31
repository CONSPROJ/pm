/* کارگری: ساعت کار و اضافه‌کاری، کسر ناهار، قاعدهٔ جمعه، دورهٔ حضور، سمت و دریافتی هر روز */
import {toEn} from './text.mjs';
import {todayShamsi, isFridayFa, faCmp} from './date.mjs';
import {holidayAt} from './holidays.mjs';

/* از برنامه: day روزِ انتخاب‌شده در فرم کارکرد؛ friFull قاعدهٔ «جمعهٔ کاری دست‌کم ۸ ساعت»؛ friWork یعنی جمعه روز کاری پروژه است؛ holOff یعنی تعطیل رسمی هم مثل جمعه است */
const HK = {day: () => todayShamsi(), friFull: () => false, friWork: () => false, holOff: () => false};
export function setLaborHooks(h){ Object.assign(HK, h); }

/* ---- ساعت ---- */
/* ساعت همیشه به شکل ۰۰:۰۰ ثبت می‌شود: «17» ← ۱۷:۰۰، «730» ← ۰۷:۳۰،
   «7.5» یا «7/30» ← ۰۷:۳۰. ورودی بی‌معنا خالی می‌شود. */
export function wrkNormTime(v){
  let x = toEn(String(v == null ? '' : v)).trim().replace(/[٫،,./\\\-\s]+/g, ':');
  if(!x) return '';
  let h, m = 0, mm;
  if((mm = x.match(/^(\d{1,2}):(\d{1,2})(?::\d{1,2})?$/))){ h = +mm[1]; m = +mm[2]; if(mm[2].length === 1) m = (mm[2] === '5') ? 30 : m * 10; }
  else if((mm = x.match(/^(\d{1,2})$/))){ h = +mm[1]; }
  else if((mm = x.match(/^(\d{1,2})(\d{2})$/))){ h = +mm[1]; m = +mm[2]; }
  else if((mm = x.match(/^(\d{1,2}):$/))){ h = +mm[1]; }
  else return '';
  if(h === 24 && m === 0) h = 0;
  if(h > 23 || m > 59) return '';
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
/* مدت بین دو ساعت، با عبور از نیمه‌شب (نوبت شب) */
export function wrkHours(a, b){
  const pr = v => {
    const m = toEn(String(v || '')).match(/(\d{1,2})\s*[:.،]?\s*(\d{2})?/);
    if(!m) return null;
    const h = +m[1], mi = m[2] ? +m[2] : 0;
    if(h > 23 || mi > 59) return null;
    return h * 60 + mi;
  };
  const x = pr(a), y = pr(b);
  if(x == null || y == null) return null;
  let d = y - x; if(d <= 0) d += 24 * 60;
  return Math.round((d / 60) * 100) / 100;
}
/* بازهٔ دوم اضافه‌کاری (مثلاً ۱۷ تا ۱۹ و ۲۱ تا ۲۳)؛ در جدول ستون‌های t_start2/t_end2، در حافظه t3/t4 */
export function wrkOtX(o){ if(!o) return 0; const a = o.t_start2 || o.t3 || '', b = o.t_end2 || o.t4 || ''; return (a && b) ? (wrkHours(a, b) || 0) : 0; }
export const wrkOtH = c => { const h = wrkHours(c && c.t1, c && c.t2), x = wrkOtX(c); return (h == null && !x) ? null : Math.round(((h || 0) + x) * 100) / 100; };
/* کارکرد روزانه: یک ساعت ناهار (۱۲ تا ۱۳) از بازه کم می‌شود — به اندازهٔ
   همپوشانی بازه با آن ساعت؛ ۸ تا ۱۷ یعنی ۸ ساعت کار. اضافه کاری کسر ندارد. */
const LUNCH = [12 * 60, 13 * 60];
/* شروع (ساعت) و مدت ناهار از «مرکز قوانین»؛ مدت صفر یعنی بی‌کسر */
export function setLunch(from, hours){ LUNCH[0] = from * 60; LUNCH[1] = (from + hours) * 60; }
export function wrkDayHours(a, b){
  const h = wrkHours(a, b);
  if(h == null) return h;
  const pr = v => { const m = toEn(String(v || '')).match(/(\d{1,2})\s*[:.،]?\s*(\d{2})?/); return m ? (+m[1]) * 60 + (m[2] ? +m[2] : 0) : null; };
  let x = pr(a), y = pr(b);
  if(x == null || y == null) return h;
  if(y <= x) y += 24 * 60;
  const ov = Math.max(0, Math.min(y, LUNCH[1]) - Math.max(x, LUNCH[0]));
  return Math.round(((y - x - ov) / 60) * 100) / 100;
}

/* ساعتِ حساب‌شدهٔ یک روز: جمعهٔ کاری با قاعدهٔ جمعه دست‌کم ۸ ساعت */
export function wrkDayCount(d, h){ h = +h || 0; if(h > 0 && HK.friFull() && isFridayFa(d)) return Math.max(h, 8); return h; }
/* ---- روز کاری، دورهٔ حضور و سمت ---- */
/* کارگری که در پروژه است آن روز به حساب می‌آید؟ جمعه فقط با ثبت (کارکرد یا اضافه‌کاری)، مگر جمعه روز کاری پروژه باشد.
   گزارش کارگری، جمع ماه، لیست حقوق، اکسل و تراز نیرو همه از همین می‌پرسند. */
export const wrkCountsAt = (d, hasRec) => !!hasRec || (isFridayFa(d) ? !!HK.friWork() : !(HK.holOff() && holidayAt(d)));
export const wrkIsNight = w => String(w.shift || '') === 'night' || /نگهبان\s*شب/.test(String(w.role || ''));
/* ساعت پیش‌فرض: روز عادی ۸ تا ۱۷، جمعه و تعطیل ۸ تا ۱۳،
   نگهبان شب ۲۰ تا ۸ صبح. */
export function wrkDefTimes(dateFa, w){
  if(wrkIsNight(w)) return ['20:00','08:00'];
  return isFridayFa(dateFa) ? ['08:00','13:00'] : ['08:00','17:00'];
}
/* ====== بازه‌های حضور ======
   یک کارگر ممکن است چند بار بیاید و برود. هر بازه یک «دور» است:
   {from, to}. «to» خالی یعنی هنوز هست. اگر ستون periods خالی باشد،
   از همان تاریخ ورود و خروجِ تکی ساخته می‌شود تا داده‌های قبلی
   دست‌نخورده بمانند. */
export function wrkNormPeriods(raw, jd, ld){
  let arr = raw;
  if(typeof arr === 'string'){ try{ arr = JSON.parse(arr || '[]'); }catch(e){ arr = []; } }
  if(!Array.isArray(arr)) arr = [];
  arr = arr.map(x => { const o = {from: (x && x.from) || '', to: (x && x.to) || ''}; if(x && x.role) o.role = String(x.role).trim(); return o; })
           .filter(x => x.from || x.to || x.role);
  if(!arr.length && (jd || ld)) arr = [{from: jd || '', to: ld || ''}];
  arr.sort((a, b) => {
    if(!a.from) return -1;
    if(!b.from) return 1;
    return faCmp(a.from, b.from);
  });
  return arr;
}
export const wrkPeriodsOf = w => (w.periods && w.periods.length)
  ? w.periods
  : ((w.joinDate || w.leftDate) ? [{from: w.joinDate || '', to: w.leftDate || ''}] : []);
/* آیا در این دور هنوز هست؟ آخرین دور، بدون تاریخ پایان */
export const wrkIsHere = w => {
  const ps = wrkPeriodsOf(w);
  if(!ps.length) return !w.left;
  return !ps[ps.length - 1].to;
};

export function wrkOnDay(w, day){
  const d = day || HK.day();
  const ps = wrkPeriodsOf(w);
  if(!ps.length) return !w.left;
  return ps.some(p2 => {
    if(p2.from && faCmp(d, p2.from) < 0) return false;
    if(p2.to) return faCmp(d, p2.to) <= 0;
    return !w.left || ps.length > 1;
  });
}
/* سمت کارگر در یک روز: اگر برای آن دور سمت جدا ثبت شده، همان؛ وگرنه سمت اصلی */
export function wrkRole(w, day){
  if(!w) return '';
  const d = day || HK.day();
  const ps = wrkPeriodsOf(w);
  for(let i = ps.length - 1; i >= 0; i--){
    const p2 = ps[i];
    if(!p2.role) continue;
    if(p2.from && faCmp(d, p2.from) < 0) continue;
    if(p2.to && faCmp(d, p2.to) > 0) continue;
    return p2.role;
  }
  return w.role || '';
}
/* ---- دریافتی و حساب بانکی ---- */
/* ماه شمسی «۱۴۰۵/۸» یا «1405-08» → «1405/08» */
export const wfMonth = v => { const m = toEn(String(v || '')).match(/(1[34]\d\d)\D+(\d{1,2})/); return m && +m[2] >= 1 && +m[2] <= 12 ? m[1] + '/' + String(+m[2]).padStart(2, '0') : ''; };
export const wfIban = v => { let x = toEn(String(v || '')).toUpperCase().replace(/[\s\-]/g, ''); if(/^\d{24}$/.test(x)) x = 'IR' + x; return x; };
export const wfIbanOk = x => !x || /^IR\d{24}$/.test(x);
/* نام بانک از کد بانک در شبا (رقم‌های ۵ تا ۷) */
const WF_BANKS = {'010':'مرکزی','011':'صنعت و معدن','012':'ملت','013':'رفاه','014':'مسکن','015':'سپه','016':'کشاورزی','017':'ملی','018':'تجارت','019':'صادرات','020':'توسعهٔ صادرات','021':'پست بانک','022':'توسعهٔ تعاون','051':'مؤسسهٔ توسعه','053':'کارآفرین','054':'پارسیان','055':'اقتصاد نوین','056':'سامان','057':'پاسارگاد','058':'سرمایه','059':'سینا','060':'مهر ایران','061':'شهر','062':'آینده','063':'انصار','064':'گردشگری','065':'حکمت','066':'دی','069':'ایران زمین','070':'رسالت','073':'کوثر','075':'ملل','078':'خاورمیانه','080':'نور','095':'ایران و ونزوئلا'};
export const wfBank = x => { x = wfIban(x); return /^IR\d{24}$/.test(x) ? (WF_BANKS[x.slice(4, 7)] || '') : ''; };
export function wrkPayAt(w, dateFa){
  if(!w) return 0;
  const m = String(toEn(dateFa || todayShamsi())).slice(0, 7).replace('-', '/');
  let p = Number(w.pay) || 0;
  (w.ph || []).forEach(x => { if(String(x.m) <= m) p = +x.p; });
  return p;
}
/* دستمزد: هر روز حضور × دریافتی همان روز (با تغییرهای «از ماهِ … به بعد»)، به‌علاوهٔ اضافه‌کاری به نسبت ساعت (پایهٔ ۹ ساعت کار روزانه).
   byDay: Map روز ← {st وضعیت، o ساعت اضافه‌کاری} */
export function wrkWage(byDay, payOn){
  let t = 0;
  byDay.forEach((d, day) => { const p = payOn(day); if(!p) return; if(d.st !== 'off') t += p; t += (p / 9) * (d.o || 0); });
  return Math.round(t);
}
