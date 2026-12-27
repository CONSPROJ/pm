/* موعد و هشدار اسناد: مهلت هر مرحله، موعد جاری، چند روز مانده یا گذشته، متن هشدار و «بحرانی» بودن */
import {toFa, toEn} from './text.mjs';
import {todayShamsi, normDate, daysSince, faDur, faAddDays} from './date.mjs';
import {moneyNum, arToman} from './money.mjs';
import {pick} from './row.mjs';
import {nameKey} from './names.mjs';
import {AD, RV_DRAFT, RV_PAID, RV_CANCEL, stageLogOf} from './doc.mjs';
import {isPaid, payLogSum} from './payment.mjs';
import {dsRevsOf} from './design.mjs';
import {effectiveReview, reviewStageDays, rvStartOf, reviewersOf, reviewersDoneOf, rjOpenOf, admCancelled, admDoneState, mnDone} from './review.mjs';

/* مهلت‌ها (روز). setDueRules آن‌ها را از «مرکز قوانین» پر می‌کند؛ این‌ها پیش‌فرض‌اند.
   near چند روز مانده به موعد هشدار بدهد · stale باز ماندن پس از ابلاغ · draft هشدارِ «در حال تنظیم» · draftHot همان، بحرانی
   rv / rvTotal بررسی داخلی (دور جاری / کل) · emp نزد کارفرما · a و d سقف هر مرحله: [هشدار، بحرانی] برای اسناد و نقشه‌ها */
let rule = (k, d) => d;
export const DUE_LIM = {};
export function setDueRules(get){
  rule = get;
  Object.assign(DUE_LIM, {near: rule('nearDueDays', 3), stale: rule('staleDays', 30), draft: rule('bellWarnDays', 5), draftHot: rule('admHotDays', 15),
    rv: rule('rvHotDays', 4), rvTotal: rule('rvTotalHotDays', 10), emp: rule('empHotDays', 7), a: slaOf('a'), d: slaOf('d')});
}
/* از برنامه: muted هشدارِ بسته‌شده برای امروز؛ contractEnd / contractMsg وضعیت و متن پایان قرارداد */
const HK = {muted: () => false, contractEnd: () => null, contractMsg: () => ''};
export function setDueHooks(h){ Object.assign(HK, h); }

/* موعدِ اتمام فقط تا وقتی پیگیری می‌شود که کار دست ماست. بعد از
   رفتن به کارفرما یا تأیید نهایی یا تسویه، موعد دیگر شمرده نمی‌شود
   و هشدار «موعد گذشته» نمی‌دهد. */
export function dueTracked(r){
  if(!r) return true;
  const rv = String(pick(r,AD.review) || '');
  /* موعد فقط تا وقتی کار در مرحلهٔ داخلی است شمرده می‌شود؛ با رفتن
     به هر مرحلهٔ بعدی (تأیید داخلی، پیمانکار، کارفرما، تأیید نهایی)
     دیگر هشدار موعد نمی‌دهد. */
  /* موعد فقط تا وقتی سند «در حال تنظیم» است شمرده می‌شود. از رفتن به
     گردش به بعد، هر مرحله با مدت ماندن در خودش سنجیده می‌شود
     (DUE_LIM.a)، نه با موعد. */
  if(rv && rv !== 'در حال تنظیم') return false;
  const pay = String(pick(r,AD.sPayStatus) || '');
  if(/پرداخت شده/.test(pay)) return false;
  return true;
}

/* چند روز است نزد کارفرما مانده (مرحلهٔ «بررسی کارفرما») */
export function rvEmployerDays(r){
  /* فقط زمانِ خودِ مرحلهٔ کارفرما: از روزی که سند به کارفرما رفت. */
  let start = '';
  try{ start = pick(r,['rvCSent']) || ''; }catch(e){}
  if(!start){
    const log = stageLogOf(r);
    for(let i = log.length - 1; i >= 0; i--){
      const e2 = log[i];
      if(e2 && e2.to === 'بررسی کارفرما' && e2.date){ start = e2.date; break; }
    }
  }
  if(!start) return null;
  const d = daysSince(start);
  return (d == null || d < 0) ? null : d;
}
export function inEmployerReview(r){
  const st = String(pick(r,AD.review) || '');
  return st === 'بررسی کارفرما';
}

/* چند روز است در بررسی داخلی مانده */
export function rvInternalDays(r){
  let d = null;
  /* از شروع دورِ جاری اگر ثبت شده، وگرنه از ورود به بررسی داخلی */
  try{
    const lg = stageLogOf(r);
    for(let q = lg.length - 1; q >= 0; q--){
      if(lg[q] && lg[q].type === 'rv-start' && lg[q].date){ d = daysSince(lg[q].date); break; }
    }
  }catch(e){}
  if(d == null) try{ d = daysSince(rvStartOf(r, 'rvIS')); }catch(e){}
  if(d == null){ try{ d = reviewStageDays(r); }catch(e){} }
  return (d == null || d < 0) ? null : d;
}
/* کل مدت بررسی داخلی از اولین دور (نه فقط دور جاری)؛ دور تازه شمارش را صفر می‌کرد و سندی که دورهای «سر موعد» پشت‌سرهم داشت هرگز بحرانی نمی‌شد */
export function rvInternalTotalDays(r){
  let d = null;
  try{ const lg = stageLogOf(r); for(let q = 0; q < lg.length; q++){ if(lg[q] && lg[q].type === 'rv-start' && lg[q].date){ d = daysSince(lg[q].date); break; } } }catch(e){}
  if(d == null) try{ d = daysSince(rvStartOf(r, 'rvIS')); }catch(e){}
  return (d == null || d < 0) ? null : d;
}
/* سقف روزهای هر مرحلهٔ گردش: [هشدار، بحرانی]. بررسی داخلی و کارفرما
   قاعدهٔ خودشان را دارند (DUE_LIM.rv و DUE_LIM.emp). */
/* مهلت هر مرحله [هشدار، بحرانی] از «قوانین و مهلت‌ها» (کلید sla.a.<مرحله>.w/.h)؛ این‌ها فقط پیش‌فرض‌اند */
export const SLA_DEF = {a: {'تأیید داخلی':[3,7], 'بررسی پیمانکار':[7,14], 'رد پیمانکار':[7,14], 'تأیید پیمانکار':[3,7], 'رد کارفرما':[3,7], 'تایید شده':[15,30]},
  d: {'دریافت':[2,4], 'در حال بررسی':[4,7], 'نزد مشاور/کارفرما':[7,14], 'نیاز به اصلاح':[7,14], 'تأیید مشروط':[7,14]}};
/* مرحلهٔ «بی‌هشدار» (قوانین سامانه): سند در این مرحله هیچ‌وقت هشدار یا بحرانی نمی‌شود و تصمیمش اعلان نمی‌فرستد */
export const slaQuiet = (p, st) => { try{ return !!st && rule('sla.' + p + '.' + st + '.q', false); }catch(e){ return false; } };
const slaOf = p => { const o = {}; Object.keys(SLA_DEF[p]).forEach(k => { if(slaQuiet(p, k)) return; const D = SLA_DEF[p][k]; const w = +rule('sla.' + p + '.' + k + '.w', D[0]) || D[0], h = +rule('sla.' + p + '.' + k + '.h', D[1]) || D[1]; o[k] = [Math.min(w, h), Math.max(w, h)]; }); return o; };
/* متن هر مرحله به زبان کار، نه «X روز در مرحلهٔ …»؛ صورت وضعیتِ تأییدشده یعنی منتظر پرداخت (با پرداخت‌های جزئی) */
function admPayPart(r){
  try{ const a = moneyNum(pick(r,AD.sAmount)), p0 = payLogSum(r) || moneyNum(pick(r,AD.sPaid)); if(p0 > 0 && a > 0 && p0 < a) return '؛ ' + arToman(p0) + ' از ' + arToman(a) + ' تومان پرداخت شده'; }catch(e){}
  return '';
}
export function admStageNote(kind, st, dl, r){
  const d = toFa(dl) + ' روز', st0 = kind === 'statement';
  switch(st){
    case 'تأیید داخلی': return 'تأیید داخلی شده؛ ' + d + ' منتظر ارسال' + (st0 ? ' به پیمانکار یا کارفرما' : '');
    case 'بررسی پیمانکار': return d + ' نزد پیمانکار برای بررسی';
    case 'رد پیمانکار': return 'پیمانکار رد کرده؛ ' + d + ' منتظر اصلاح';
    case 'تأیید پیمانکار': return 'پیمانکار پذیرفته؛ ' + d + ' منتظر ارسال به کارفرما';
    case 'رد کارفرما': return 'کارفرما رد کرده؛ ' + d + ' منتظر اصلاح و ارسال دوباره';
    case 'رد داخلی': return 'در بررسی داخلی رد شده؛ ' + d + ' منتظر اصلاح و ارسال دوباره';
    case 'تایید شده': return st0 ? 'تأیید کارفرما؛ ' + d + ' منتظر پرداخت' + admPayPart(r) : 'تأیید شده؛ ' + d + ' منتظر ابلاغ';
  }
  return d + ' در مرحلهٔ «' + st + '» مانده';
}
/* اسناد طراحی «در حال تنظیم» ندارند: از دریافت، هر مرحله با خودش */
export function dsStageNow(r){
  try{
    const revs = dsRevsOf(r), cur = revs[revs.length - 1];
    const L = (cur.log || []).filter(x => x && x.st);
    const last = L[L.length - 1]; if(!last) return null;
    const lim = DUE_LIM.d[last.st]; if(!lim) return null;
    const d = last.d ? daysSince(last.d) : null;
    return (d == null || d < 0) ? null : {st: last.st, days: d, lim};
  }catch(e){ return null; }
}
export const admInDraft = r => { const v = String(pick(r,AD.review) || ''); return !v || v === 'در حال تنظیم'; };
/* چند روز است در مرحلهٔ فعلی گردش مانده */
export function admStageDays(r){
  const rv = String(pick(r,AD.review) || '');
  if(!rv) return null;
  let d = null;
  try{ d = reviewStageDays(r); }catch(e){}
  if(d == null){
    try{
      const lg = stageLogOf(r);
      for(let q = lg.length - 1; q >= 0; q--){
        if(lg[q] && lg[q].to === rv && lg[q].date){ d = daysSince(lg[q].date); break; }
      }
    }catch(e){}
  }
  return (d == null || d < 0) ? null : d;
}
/* ====== ۸۸۴: موعد هر مرحله ======
   موعد را کسی که داده وارد می‌کند نمی‌گذارد؛ مدیر بالادست (اجازهٔ «تعیین موعد مراحل» یا سرپرستِ شخص در چارت) برای مرحلهٔ جاری یا بعدی سند می‌گذارد.
   صورت وضعیت و قرارداد: هر مرحله موعد خودش را در تاریخچهٔ مراحل دارد ({type:'due', st, due, by, date, note})؛ «در حال تنظیم» همان ستون «موعد اتمام» است.
   موعدِ یک مرحله تا وقتی آن مرحله ترک نشده معتبر است؛ برگشت دوباره به همان مرحله موعد تازه می‌خواهد.
   نامه و سند طراحی یک موعد دارند (ستون «موعد اتمام»). بی‌موعدِ تعیین‌شده: مهلت استاندارد همان مرحله از «قوانین و مهلت‌ها».
   خروجی: {due (شمسی), left (روز مانده؛ منفی = گذشته), src: 'set' | 'fix' | 'sla', st (مرحله), by, note, date} */
export const DUE_STAGED = {statement: 1, contract: 1};
/* نام کارِ هر مرحله برای متن موعد */
const DUE_ST_T = {'در حال تنظیم': 'تنظیم سند', 'بررسی داخلی': 'بررسی داخلی', 'تأیید داخلی': 'ارسال پس از تأیید داخلی', 'بررسی پیمانکار': 'بررسی و امضای پیمانکار',
  'تأیید پیمانکار': 'ارسال به کارفرما', 'بررسی کارفرما': 'بررسی کارفرما', 'تایید شده': 'پرداخت', 'رد داخلی': 'اصلاح پس از رد داخلی', 'رد پیمانکار': 'اصلاح پس از رد پیمانکار', 'رد کارفرما': 'اصلاح پس از رد کارفرما'};
export const dueStT = (kind, st) => kind === 'contract' && st === 'تایید شده' ? 'ابلاغ' : (DUE_ST_T[st] || st || 'انجام');
export function stageDueEntry(r, st){
  const lg = stageLogOf(r);
  for(let i = lg.length - 1; i >= 0; i--){ const e = lg[i]; if(!e) continue;
    if(e.type === 'due' && e.st === st) return e.due ? e : null;
    if(!e.type && e.from === st && e.to && e.to !== st) return null; }
  return null;
}
export function stageDueOf(kind, r){
  if(!r) return null;
  const out = (due, src, st, e) => { const d = normDate(toEn(String(due || ''))); if(!d) return null; const ds = daysSince(d);
    return {due: d, left: ds == null ? null : -ds, src, st: st || '', by: (e && e.by) || '', note: (e && e.note) || '', date: (e && e.date) || ''}; };
  if(admCancelled(r)) return null;
  if(kind === 'letter'){ if(String(pick(r,AD.lNotify) || '') === 'برون‌سازمانی') return null; return out(pick(r,AD.due), 'set', 'پاسخ'); }
  if(kind === 'design'){ const sn = dsStageNow(r); const o = out(pick(r,AD.due), 'set', sn ? sn.st : ''); if(o) return o;
    return sn ? out(faAddDays(todayShamsi(), sn.lim[1] - sn.days), 'sla', sn.st) : null; }
  if(!DUE_STAGED[kind]) return null;
  const st = String(effectiveReview(r) || '') || RV_DRAFT;
  if(st === RV_PAID || st === RV_CANCEL || (kind === 'contract' && (st === 'تایید شده' || /^تأیید شده/.test(st)))) return null;
  if(kind === 'statement' && isPaid(r)) return null;
  if(st === RV_DRAFT) return out(pick(r,AD.due), 'set', RV_DRAFT);
  const e = stageDueEntry(r, st); if(e) return out(e.due, 'set', st, e);
  if(/^رد/.test(st)){ let ro = null; try{ ro = rjOpenOf(r); }catch(er){} if(ro && ro.due) return out(ro.due, 'fix', st); }
  let lim = DUE_LIM.a[st], dl = null;
  if(st === 'بررسی داخلی'){ lim = [Math.max(1, DUE_LIM.rv - 2), DUE_LIM.rv]; dl = rvInternalDays(r); }
  else if(st === 'بررسی کارفرما'){ lim = [Math.max(1, DUE_LIM.emp - 2), DUE_LIM.emp]; dl = rvEmployerDays(r); }
  else if(st === 'رد داخلی') lim = lim || [3, 7];
  if(!lim) return null;
  if(dl == null) dl = admStageDays(r);
  if(dl == null) return null;
  return out(faAddDays(todayShamsi(), lim[1] - dl), 'sla', st);
}
/* موعد به زبان کار: «۳ روز مانده»، «امروز»، «۲ روز گذشته» */
export const dueLeftTxt = l => l == null ? '' : l < 0 ? faDur(-l) + ' گذشته' : l === 0 ? 'امروز' : l === 1 ? 'فردا' : faDur(l) + ' مانده';
/* رفتن به هر مرحلهٔ «بررسی» یعنی کار در موعد تحویل داده شده؛
   از این پس هشداری برای موعدش نمی‌آید. */
const REVIEW_DONE = ['بررسی داخلی','تأیید داخلی','بررسی پیمانکار',
                     'تأیید پیمانکار','بررسی کارفرما','تایید شده','پرداخت شده'];
export function inReview(r){
  if(!r) return false;
  const v = String(pick(r,['وضعیت رسیدگی']) || '').trim();
  return REVIEW_DONE.indexOf(v) !== -1;
}

/* opt.ignoreMuted: فهرست «فعلاً نشانم نده»ی همین دستگاه نادیده گرفته
   شود. گزارش مدیریتی باید تصویر کامل بدهد؛ خاموش کردن یک هشدار روی
   مرورگر یک نفر نباید مورد را از دید مدیریت پنهان کند. */
export function criticalOf(id, dueRaw, done, opt){
  if(!id) return '';
  if(!(opt && opt.ignoreMuted) && HK.muted(id)) return '';
  if(done) return '';                       // کار تمام‌شده هشدار ندارد
  const o = opt || {};
  if(o.review) return '';                   // در مرحلهٔ بررسی، موعد رعایت شده
  // نامه‌ها هیچ سازوکار هشداری ندارند
  if(o.kind === 'letter') return '';
  // opt.noNudge: در گزارش مدیریتی این دلیل کاربردی ندارد و کنار می‌رود
  /* «تلنگر بی‌پاسخ» به‌عنوان دلیل هشدار برداشته شد؛ تلنگر در زنگوله
     دیده می‌شود و روی کارت‌ها فقط شلوغی بود. */

  // موعد: گذشته یا نزدیک
  if(dueRaw){
    const d = daysSince(dueRaw);
    if(d != null){
      if(d > 0) return 'موعد ' + faDur(d) + ' گذشته است';
      const left = -d;
      if(left <= DUE_LIM.near)
        return left === 0 ? 'موعدش امروز است' : (toFa(left) + ' روز تا موعد مانده');
    }
  }

  // مانده از ابلاغ — نامه‌ها از این شرط مستثنا هستند
  /* بند صورتجلسه فقط با «موعد اقدام» بحرانی می‌شود؛ بندِ بی‌موعد با گذشت زمان از تاریخ جلسه بحرانی نمی‌شد و نباید بشود */
  if(o.kind !== 'letter' && o.kind !== 'minute' && o.startRaw){
    const a2 = daysSince(o.startRaw);
    if(a2 != null && a2 >= DUE_LIM.stale)
      return faDur(a2) + ' از ابلاغ گذشته و هنوز باز است';
  }
  return '';
}
/* هشدار روی کارت سند، به ترتیب: پایان قرارداد، موعد، مرحلهٔ گردش، ماندن در «در حال تنظیم». admCardHot می‌گوید همان هشدار «بحرانی» است یا «پیگیری» */
export function admCardHot(kind, r){
  if(admCancelled(r)) return false;
  if(!admCardAlert(kind, r)) return false;
  if(kind === 'contract'){ try{ const S = HK.contractEnd(r); if(S && S.level === 'hot') return true; }catch(e){} }   /* بی‌تاریخ پایان: مهلت مرحله‌ها همچنان شمرده می‌شود */
  if(kind === 'minute'){ const d = daysSince(pick(r,AD.mDate)); return d != null && d > 0; }
  if(kind === 'letter' && String(pick(r,AD.lNotify) || '') === 'برون‌سازمانی') return false;
  if(kind === 'design'){ const sn = dsStageNow(r); return !!(sn && sn.days > sn.lim[1]); }
  const d = dueTracked(r) ? daysSince(pick(r,AD.due)) : null;
  if(d != null && d > 0) return true;
  const rvSt0 = String(pick(r,AD.review) || '');
  if(DUE_STAGED[kind] && rvSt0 && rvSt0 !== RV_DRAFT){ const SD = stageDueEntry(r, rvSt0); if(SD){ const ds = daysSince(normDate(toEn(String(SD.due)))); return ds != null && ds > 0; } }
  if(rvSt0 === 'بررسی کارفرما'){
    const dl = rvEmployerDays(r);
    return dl != null && dl > DUE_LIM.emp;
  }
  if(rvSt0 === 'بررسی داخلی' || rvSt0 === 'رد داخلی'){
    const dl = rvInternalDays(r), tl = rvInternalTotalDays(r);
    return (dl != null && dl > DUE_LIM.rv) || (tl != null && tl > DUE_LIM.rvTotal);
  }
  if(DUE_LIM.a[rvSt0]){ const dl = admStageDays(r); return dl != null && dl > DUE_LIM.a[rvSt0][1]; }
  if(!admInDraft(r)) return false;
  if(kind === 'statement'){ const dl = daysSince(pick(r,AD.sDate)); return dl != null && dl > DUE_LIM.draftHot; }
  if(kind === 'contract'){ const dl = daysSince(pick(r,AD.cDate) || pick(r,AD.cStart)); return dl != null && dl > DUE_LIM.draftHot; }
  return false;
}
export function admCardAlert(kind, r){
  const id = pick(r,AD.id);
  if(!id) return '';
  if(HK.muted(id)) return '';   // برای امروز بسته شده
  if(kind === 'contract'){ try{ const m = HK.contractMsg(HK.contractEnd(r)); if(m) return m; }catch(e){} }

  if(kind === 'minute'){
    const done = mnDone(r);
    if(done) return '';
    const dl = daysSince(pick(r,AD.mDate));
    if(dl == null || dl < -DUE_LIM.near) return '';
    return dl > 0 ? ('موعد اقدام ' + faDur(dl) + ' گذشته است')
      : (dl === 0 ? 'موعد اقدام امروز است' : ('تا موعد اقدام ' + faDur(-dl) + ' مانده'));
  }

  /* موعد اتمام، پیش از هر شرط دیگری بررسی می‌شود.
     فقط صورت وضعیتِ تسویه‌شده از این قاعده بیرون است، چون پرونده‌اش
     واقعاً بسته است. */
  /* نامه‌ای که برون‌سازمانی ابلاغ شده، کارش تمام است: نه بحرانی، نه
     هشدار موعد. */
  if(kind === 'letter' && String(pick(r,AD.lNotify) || '') === 'برون‌سازمانی') return '';
  if(kind === 'design'){
    const sn = dsStageNow(r);
    return (sn && sn.days > sn.lim[0]) ? toFa(sn.days) + ' روز در مرحلهٔ «' + sn.st + '»' : '';
  }
  const dOver = dueTracked(r) ? daysSince(pick(r,AD.due)) : null;
  const paidDone = (kind === 'statement') && isPaid(r);
  if(!paidDone && dOver != null){
    if(dOver > 0) return 'موعد ' + faDur(dOver) + ' گذشته است';
    if(-dOver <= DUE_LIM.near)
      return dOver === 0 ? 'موعدش امروز است' : (toFa(-dOver) + ' روز تا موعد مانده');
  }

  if(kind === 'letter') return '';

  let doneCls = '';
  try{ doneCls = admDoneState(kind, r).cls; }catch(e){}
  if(doneCls === 'ok') return '';

  /* بررسی داخلیِ سپرده‌شده: پیش‌تر کارت هیچ هشداری نشان نمی‌داد و
     ماندنِ طولانی مورد نزد مسئولین بررسی دیده نمی‌شد. حالا مثل
     زنگوله هشدار می‌گیرد و پس از ۷ روز بحرانی می‌شود. */
  const rvSt = String(pick(r,AD.review) || '');
  /* ۸۸۴: موعد تعیین‌شدهٔ همین مرحله: نزدیک یا گذشته پیام می‌دهد؛ دور از موعد، مهلت استاندارد دیگر هشدار نمی‌دهد */
  if(DUE_STAGED[kind] && rvSt && rvSt !== RV_DRAFT){ const SD = stageDueEntry(r, rvSt);
    if(SD){ const ds = daysSince(normDate(toEn(String(SD.due)))), left = ds == null ? null : -ds;
      if(left != null && left <= DUE_LIM.near) return 'موعد ' + dueStT(kind, rvSt) + ' ' + (left < 0 ? faDur(-left) + ' گذشته است' : left === 0 ? 'امروز است' : faDur(left) + ' مانده');
      if(rvSt !== 'بررسی داخلی') return ''; } }
  /* نزد کارفرما: بعد از مدت طولانی بحرانی می‌شود، ولی به حساب
     کارفرما نوشته می‌شود، نه مسئول داخلی. */
  if(rvSt === 'بررسی کارفرما'){
    const dl = rvEmployerDays(r);
    if(dl == null) return '';
    if(dl <= 2) return '';            // از روز سوم نزد کارفرما، هشدار پیگیری
    return 'نزد کارفرما ' + toFa(dl) + ' روز';
  }
  if(rvSt === 'بررسی داخلی' || rvSt === 'رد داخلی'){
    const rev = reviewersOf(r);
    if(rev.length){
      const dn = reviewersDoneOf(r);
      const pend = rev.filter(n => !dn.has(nameKey(n)));
      if(!pend.length) return '';         // همه سهم خودشان را تأیید کرده‌اند
      const dl = rvInternalDays(r), tl = rvInternalTotalDays(r);
      return (rvSt === 'رد داخلی' ? 'رد داخلی؛ منتظر بررسی دوبارهٔ ' : 'در بررسی داخلی نزد ')
        + pend.join('، ') + (dl != null && dl > 0 ? ' — ' + toFa(dl) + ' روز' : '') + (tl != null && dl != null && tl > dl ? ' (کل بررسی داخلی ' + toFa(tl) + ' روز)' : '');
    }
  }
  if(DUE_LIM.a[rvSt]){
    const dl = admStageDays(r);
    return (dl != null && dl > DUE_LIM.a[rvSt][0]) ? admStageNote(kind, rvSt, dl, r) : '';
  }
  if(!admInDraft(r)) return '';
  if(kind === 'statement'){
    const dl = daysSince(pick(r,AD.sDate));
    if(dl != null && dl > DUE_LIM.draft) return toFa(dl) + ' روز در حال تنظیم و هنوز ارسال نشده';
  }else if(kind === 'contract'){
    const dl = daysSince(pick(r,AD.cDate) || pick(r,AD.cStart));
    if(dl != null && dl > DUE_LIM.draft) return toFa(dl) + ' روز در حال تنظیم و هنوز ابلاغ نشده';
  }
  return '';
}
