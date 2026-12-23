/* نام ستون‌های اسناد (AD) و خواندن چیزهای مشترک همهٔ اسناد: تاریخچهٔ مراحل، تاریخ ارسال و طرف */
import {faToDate} from './date.mjs';
import {pick, exact} from './row.mjs';

export const AD = {
  id:['شناسه'], rid:['شناسه گزارش'], time:['زمان ثبت'], date:['تاریخ'],
  project:['پروژه'], eng:['مهندس'],
  sName:['نام قرارداد'], sParty:['طرف قرارداد'], sCno:['شماره قرارداد'],
  sType:['نوع صورت وضعیت'],
  sNo:['شماره صورت وضعیت'], sAmount:['مبلغ صورت وضعیت'], sPaid:['مبلغ پرداختی'],
  sDate:['تاریخ ارسال'], sNotify:['نوع ابلاغ'], sNote:['توضیحات'],
  sPayStatus:['وضعیت پرداخت'], sPayDate:['تاریخ پرداخت'], sRev:['ویرایش صورت وضعیت'],
  cTitle:['عنوان قرارداد'], cNo:['شماره قرارداد'], cParty:['طرف قرارداد'],
  cSubject:['موضوع قرارداد'], cAmount:['مبلغ قرارداد'], cPaid:['مبلغ پرداختی'],
  cDate:['تاریخ ارسال'], cNotify:['وضعیت ابلاغ'], cStart:['تاریخ شروع قرارداد'],
  cAdd:['شماره الحاقیه'], cEnd:['تاریخ اتمام قرارداد'], cType:['نوع قرارداد'],
  hist:['تاریخچهٔ ارسال'], review:['وضعیت رسیدگی'], mTeam:['تیم انجام'],
  rvWho:['rvWho'], rvDone:['rvDone'],
  rvIS:['rvISent'], rvIO:['rvIOk'],
  rvPS:['rvPSent'],    rvPO:['rvPOk'],
  rvCS:['rvCSent'],     rvCO:['rvCOk'],
  rvID:['rvIDays'], rvPD:['rvPDays'],
  rvCD:['rvCDays'], rvTD:['rvTotalDays'], rvLog:['rvStageLog'],
  mMeet:['تاریخ صورتجلسه'], mDone:['انجام شده'], mDoneDate:['تاریخ تکمیل'],
  mNotify:['وضعیت ابلاغ'],
  mId:['شناسه جلسه'], mSubject:['موضوع صورتجلسه'], mOwner:['مسئول'], mFollow:['مسئول پیگیری'],
  mDate:['تاریخ اقدام'], mIdx:['ردیف بند'], mText:['شرح بند'], mCat:['نوع بند'],
  lSubject:['موضوع نامه'], lNo:['شماره نامه'], lParty:['طرف مقابل'],
  lDate:['تاریخ ارسال'], lNotify:['وضعیت ابلاغ'],
  dTitle:['عنوان مدرک'], dNo:['شماره مدرک'], dDisc:['رشته'], dRev:['ویرایش'], dParty:['طراح'],
  dType:['نوع سند'], dOrigin:['مبدأ'], dFloor:['طبقه'], dZone:['محل کارکرد'],
  dDate:['تاریخ ارسال'], dStatus:['وضعیت مدرک'], dNotify:['وضعیت ابلاغ'], dNote:['توضیحات'],
  due:['موعد اتمام'],
  link:['لینک']
};
/* فهرست‌های سند در بستهٔ داده و نوع هر کدام */
export const DOC_LISTS = [['statements', 'statement'], ['contracts', 'contract'], ['minutes', 'minute'], ['letters', 'letter'], ['designs', 'design']];
/* زنجیرهٔ بررسی، به ترتیبی که یک مورد جلو می‌رود.
   مرحلهٔ پیمانکار اختیاری است؛ بعضی موارد از تأیید داخلی
   مستقیم به کارفرما می‌روند. */
/* «در حال تنظیم» از وضعیت ابلاغ به اولین مرحلهٔ رسیدگی آمده است
   (صورت وضعیت و قرارداد)؛ ابلاغش درون‌سازمانی حساب می‌شود. */
export const RV_DRAFT = 'در حال تنظیم';
/* «پرداخت شده» آخرین مرحلهٔ رسیدگی است؛ وضعیت و تاریخ پرداخت همراهش ثبت می‌شوند */
export const RV_PAID = 'پرداخت شده';
/* پرونده بسته است: نه بحرانی، نه موعد، نه کار باز */
export const RV_CANCEL = 'کنسل شده';
// لاگ مرحله‌ها ممکن است رشتهٔ JSON یا آرایه باشد
export function stageLogOf(r){
  /* مقدار خام خوانده می‌شود، نه با pick: pick همه‌چیز را به متن تبدیل
     می‌کند و آرایه‌ای که از پایگاه‌داده (jsonb) می‌آید به
     «[object Object]» تبدیل و تاریخچه گم می‌شد — همان دلیلِ صفر شدن
     نمودار بعد از تعویض افراد. */
  if(!r || typeof r !== 'object') return [];
  let v = null;
  for(const k of (AD.rvLog || [])){
    if(r[k] != null && r[k] !== ''){ v = r[k]; break; }
  }
  if(v == null){
    const alt = ['stage_log','rvStageLog','تاریخچهٔ مراحل'];
    for(const k of alt){ if(r[k] != null && r[k] !== ''){ v = r[k]; break; } }
  }
  if(typeof v === 'string'){ try{ v = JSON.parse(v || '[]'); }catch(e){ v = []; } }
  return Array.isArray(v) ? v : [];
}
export function admSentDate(kind, r){
  if(kind === 'statement') return pick(r,AD.sDate);
  if(kind === 'contract')  return pick(r,AD.cDate);
  if(kind === 'letter')    return pick(r,AD.lDate);
  if(kind === 'design')    return exact(r,'تاریخ ارسال');
  /* صورتجلسه: تاریخ خودِ جلسه */
  return pick(r,AD.mMeet) || pick(r,AD.mDate) || exact(r,'تاریخ') || '';
}
// آخرین تاریخ هر مورد: تاریخ ارسال، وگرنه تاریخ ثبت
export function latestDateOf(kind, r){
  let best = null;
  [admSentDate(kind, r), pick(r,AD.date)].filter(Boolean).forEach(v => {
    const d = faToDate(v);
    if(d && (!best || d > best)) best = d;
  });
  return best;
}
export function admParty(kind, r){
  if(kind === 'statement') return pick(r,AD.sParty);
  if(kind === 'contract')  return pick(r,AD.cParty);
  if(kind === 'letter')    return pick(r,AD.lParty);
  if(kind === 'design')    return pick(r,AD.dParty);
  return pick(r,AD.mOwner);
}
