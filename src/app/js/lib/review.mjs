/* گردش بررسی اسناد: مسئولین، مرحله، تاریخ و مدت، ردها، نوع ابلاغ و پایان کار */
import {todayShamsi, dayKey, faToDate, daysSince, faDiff} from './date.mjs';
import {moneyNum} from './money.mjs';
import {pick, exact} from './row.mjs';
import {nameKey} from './names.mjs';
import {AD, RV_DRAFT, RV_PAID, stageLogOf, admSentDate} from './doc.mjs';
import {isPaid} from './payment.mjs';
import {dsStOf} from './design.mjs';

/* یک نام فقط یک بار. ستون مسئولین بررسی گاهی یک نفر را دوبار
   دارد («الف|الف») و همان باعث می‌شد عکس و اسم دو بار بیفتد. */
export function reviewersOf(r){
  const seen = new Set(), out = [];
  String(pick(r,AD.rvWho) || '').split('|').map(x => x.trim()).filter(Boolean)
    .forEach(n => { const k = nameKey(n); if(!seen.has(k)){ seen.add(k); out.push(n); } });
  return out;
}
// نام مسئولینی که سهم خودشان را انجام‌شده اعلام کرده‌اند
export function reviewersDoneOf(r){
  return new Set(String(pick(r,AD.rvDone) || '').split('|')
    .map(x => nameKey(x.trim())).filter(Boolean));
}
/* ====== دورهای بررسی داخلی ======
   هر بار که مسئولین بررسی عوض می‌شوند (نه صرفاً کسی اضافه شود، بلکه
   کار از دست گروه قبلی به گروه تازه برود)، دورِ قبلی با افراد،
   تأییدها و بازهٔ تاریخش در تاریخچهٔ مراحل (stage_log) بسته و
   نگه داشته می‌شود و دور تازه از امروز شروع می‌شود. دورِ جاری همچنان
   در ستون‌های rvWho/rvDone/rvISent است. */
export function reviewRoundsOf(r){
  const closed = stageLogOf(r).filter(e => e && e.type === 'rv-round')
    .map(e => ({n: e.n, who: e.who || [], done: e.done || [], from: e.from || '', to: e.to || '',
                days: (e.days != null ? e.days : faDiff(e.from, e.to)), open: false, step: +e.lvl ? e.step || '' : '', lvl: +e.lvl || 0, note: e.note || '', by: e.by || ''}));
  const cur = reviewersOf(r);
  const out = closed.slice();
  if(cur.length){
    const doneSet = reviewersDoneOf(r);
    let from = pick(r,AD.rvIS) || pick(r,['rvISent']) || '', step = '', st0 = {};
    const lg = stageLogOf(r);
    for(let q = lg.length - 1; q >= 0; q--){
      if(lg[q] && lg[q].type === 'rv-start' && lg[q].date){ from = lg[q].date; step = (+lg[q].lvl ? lg[q].step || '' : ''); st0 = lg[q]; break; }
    }
    const to   = pick(r,['rvIOk']) || '';
    out.push({n: closed.length + 1, who: cur,
      done: cur.filter(n => doneSet.has(nameKey(n))),
      from: from, to: to, days: faDiff(from, to || todayShamsi()), open: !to, step: step, lvl: +st0.lvl || 0, note: st0.note || '', by: st0.by || ''});
  }
  return out;
}
/* «رد» واقعی است یا بعدش دور تازهٔ بررسی شروع شده؟
   اگر بعد از آخرین رد، شروعِ دوری تازه یا ورود دوباره به بررسی داخلی
   ثبت شده، مورد در بررسی داخلی است، نه رد شده. */
export function effectiveReview(r){
  const st = String(pick(r,AD.review) || '');
  // صورت وضعیت یا قراردادِ پرداخت‌شده، در مرحلهٔ «پرداخت شده» است
  if(r && typeof r === 'object' && st !== RV_PAID){
    const isSt0 = Object.prototype.hasOwnProperty.call(r, 'نوع ابلاغ');
    if(exact(r, 'وضعیت پرداخت') === RV_PAID || (isSt0 && !exact(r, 'وضعیت پرداخت') && isPaid(r)))
      return RV_PAID;
  }
  /* ردیف قدیمیِ صورت وضعیت یا قرارداد که «در حال تنظیم» را در ستون
     ابلاغ دارد و رسیدگی ندارد، همان مرحلهٔ تنظیم حساب می‌شود */
  if(!st && r && typeof r === 'object'){
    const isSt = Object.prototype.hasOwnProperty.call(r, 'نوع ابلاغ');
    const isCt = Object.prototype.hasOwnProperty.call(r, 'عنوان قرارداد');
    if((isSt && exact(r, 'نوع ابلاغ') === RV_DRAFT) || (isCt && exact(r, 'وضعیت ابلاغ') === RV_DRAFT))
      return RV_DRAFT;
  }
  if(!/^رد/.test(st)) return st;
  const lg = stageLogOf(r);
  let rejAt = -1, restartAt = -1, rejDate = '';
  lg.forEach((e, i) => {
    if(!e) return;
    if(e.to && /^رد/.test(e.to)){ rejAt = i; rejDate = e.date || rejDate; }
    if(e.type === 'rv-start' || e.type === 'rv-round' || e.to === 'بررسی داخلی') restartAt = i;
  });
  // ۱) بعد از آخرین رد، دور تازه یا ورود دوباره به بررسی ثبت شده
  if(restartAt > rejAt && restartAt !== -1) return 'بررسی داخلی';
  // ۲) تاریخ ورود به بررسی داخلی بعد از تاریخ رد است
  const iS = pick(r,['rvISent']);
  if(rejDate && iS){
    const a = faToDate(iS), b = faToDate(rejDate);
    if(a && b && a.getTime() > b.getTime()) return 'بررسی داخلی';
  }
  // ۳) رد در تاریخچه ثبت نشده، ولی بررسی‌کنندگانِ باز و تأییدهای تازه دارد:
  //    یعنی بعد از رد، کار دوباره دستِ گروه بررسی رفته است.
  if(rejAt === -1){
    const revs = reviewersOf(r);
    const done = reviewersDoneOf(r);
    if(revs.length && done.size > 0 && done.size < revs.length) return 'بررسی داخلی';
  }
  return st;
}
/* پلهٔ فعلی: ۰ یعنی مسئولین بررسی (مهندسان)، ۱ به بعد پله‌های زنجیره.
   ورود دوباره به بررسی داخلی یا رد، از پلهٔ صفر شروع می‌کند. */
export function rvLevelOf(r){
  let lvl = 0;
  stageLogOf(r).forEach(e => {
    if(!e) return;
    if(e.type === 'rv-start') lvl = +e.lvl || 0;
    else if(!e.type && (e.to === 'بررسی داخلی' || /^رد/.test(String(e.to || '')))) lvl = 0;
  });
  return lvl;
}
/* صف تأیید: کسانی که «به ترتیب» بعد از بررسی‌کنندهٔ جاری باید تأیید کنند (ارسال به افراد دیگر، docs/send-to.js).
   هر ثبت {type:'rv-q', next:[…]} صف پیش از خود را جایگزین می‌کند؛ بیرون رفتن سند از بررسی داخلی صف را می‌بندد. */
export function rvQueueOf(r){
  let q = [];
  stageLogOf(r).forEach(e => {
    if(!e) return;
    if(e.type === 'rv-q') q = (e.next || []).filter(Boolean);
    else if(!e.type && e.t !== 'notify' && e.to && e.to !== 'بررسی داخلی') q = [];
  });
  return q;
}
/* بررسی جاری، ارسال برای بالادستی‌ها بعد از تأیید بوده؟ 'i' بعد از تأیید داخلی، 'p' بعد از تأیید پیمانکار، '' یعنی نه */
export function rvUpOf(r){
  let u = '';
  stageLogOf(r).forEach(e => { if(e && !e.type && e.t !== 'notify' && e.to) u = e.to === 'بررسی داخلی' ? e.up || '' : ''; });
  return u;
}
/* نام کلیدِ نقشهٔ فیلدها با نام کلیدِ خودِ سطر یکی نیست. دیروز که
   خواندن را به تطابق دقیق بردم، همین را جا انداختم: exact دنبال
   کلیدی به نام «rvIS» می‌گشت که وجود ندارد، پس عدد روز کنار عکس
   مسئولین ناپدید شد و فقط نمودار — که ستون را با نام درست
   می‌خواند — کار می‌کرد. */
const RV_COL = {rvIS:'rvISent', rvIO:'rvIOk', rvPS:'rvPSent',
                rvPO:'rvPOk',   rvCS:'rvCSent', rvCO:'rvCOk'};
/* تاریخ شروع هر مرحله. اگر ستون تاریخ خالی باشد — مثلاً برای
   ردیف‌های قدیمی که هیچ‌وقت از داخل برنامه به این مرحله نرفته‌اند —
   از تاریخچهٔ جابه‌جایی‌ها خوانده می‌شود. اینطوری بدون نوشتن چیزی
   در پایگاه‌داده، عدد درست درمی‌آید. */
const RV_STAGE_LABEL = {rvIS:'بررسی داخلی', rvPS:'بررسی پیمانکار', rvCS:'بررسی کارفرما'};
export function rvStartOf(r, key){
  const col = RV_COL[key] || key;
  const direct = exact(r, col);
  if(direct) return direct;
  const want = RV_STAGE_LABEL[key];
  if(!want) return '';
  const log = stageLogOf(r);
  for(let i = log.length - 1; i >= 0; i--){
    if(log[i] && String(log[i].to || '') === want && log[i].date) return log[i].date;
  }
  return '';
}
/* تاریخ آخرین ورود به یک مرحله (برای شمارش روزهای مرحلهٔ جاری پس از ارسال دوباره) */
export function rvLastEnter(r, st){
  const lg = stageLogOf(r);
  for(let i = lg.length - 1; i >= 0; i--){ const e = lg[i]; if(e && !e.type && e.t !== 'notify' && e.to === st && e.date) return e.date; }
  return '';
}
/* مدت ماندن در مرحلهٔ جاریِ بررسی. هر مرحله از تاریخ ورود به
   خودش شمرده می‌شود، نه از ابتدای مسیر — پس عدد پیمانکار ربطی
   به روزهای بررسی داخلی ندارد. حالت‌های «رد» هم به مرحله‌ای که
   کار به آن برگشته لنگر می‌خورند. */
const RV_STAGE_START = {
  'بررسی داخلی':'rvIS',  'رد داخلی':'rvIS',
  'بررسی پیمانکار':'rvPS','رد پیمانکار':'rvPS',
  'بررسی کارفرما':'rvCS', 'رد کارفرما':'rvCS'
};
export function reviewStageDays(r){
  const cur0 = String(pick(r,AD.review) || '');
  const k = RV_STAGE_START[cur0];
  if(!k) return null;
  let from = rvStartOf(r, k);
  /* «رد» از تاریخ خودِ رد شمرده می‌شود (نه از ورود به بررسی) و مرحله‌ای که پس از اصلاح
     دوباره فرستاده شده از تاریخ ارسال دوباره؛ وگرنه روزهای اصلاح به حساب بررسی‌کننده می‌رفت */
  try{ const le = rvLastEnter(r, cur0); if(le && (!from || faToDate(le) >= faToDate(from))) from = le; }catch(e){}
  if(!from) return null;
  const d = daysSince(from);
  return (d == null || d < 0) ? null : d;
}
// مدت رسیدگی: فاصلهٔ آخرین تغییر وضعیت ابلاغ تا تغییر بعدی (یا تا امروز)
/* کل مسیر رسیدگی: از اولین ارسال تا تأیید نهایی یا پرداخت؛ و اگر
   هنوز هیچ‌کدام نشده، تا امروز.
   منطق قبلی فاصلهٔ دو ارسال آخر را می‌گرفت و چون تاریخچهٔ ارسال
   معمولاً یک ردیف دارد، آن دو تاریخ یکی می‌شدند و همه‌جا صفر
   درمی‌آمد. */
export function reviewSpan(kind, r){
  const ex = k => exact(r, k);
  /* شروع، تاریخ ورود به بررسی داخلی است — یعنی لحظه‌ای که رسیدگی
     واقعاً آغاز می‌شود. اگر ثبت نشده باشد، از تاریخچهٔ جابه‌جایی‌ها
     خوانده می‌شود و در نهایت به تاریخ ارسال برمی‌گردد. */
  const start = ex('rvISent')
    || rvStartOf(r, 'rvIS')
    || ex('تاریخ ارسال') || ex('تاریخ') || admSentDate(kind, r);
  if(!start) return null;
  const done = ex('تاریخ پرداخت') || ex('rvCOk') || ex('rvPOk') || ex('rvIOk');
  if(done){
    const d = faDiff(start, done);
    if(d != null) return {days: Math.max(0, d), closed:true};
  }
  const dl = daysSince(start);
  return dl == null ? null : {days: dl, closed:false};
}
/* نقاط زمانیِ شناخته‌شدهٔ یک مورد، از دو منبع:
     ۱) ستون‌های تاریخِ هر مرحله — برای موارد قدیمی که تاریخچه ندارند
     ۲) تاریخچهٔ جابه‌جایی‌ها — برای هر تغییری که در برنامه انجام شده
   هر دو با هم جمع و بر اساس تاریخ مرتب می‌شوند. تکراری‌ها (یک تاریخ
   و یک وضعیت) یک بار می‌آیند. اینطوری نمودار برای هر موردی که
   تاریخی دارد پر است، و با هر تغییر تازه دقیق‌تر می‌شود. */
export function rvPoints(kind, r){
  const pts = [];
  const add = (date, label, by) => {
    if(!date || !label) return;
    pts.push({date: date, label: String(label), by: by || ''});
  };

  add(exact(r,'تاریخ ارسال') || exact(r,'تاریخ'), 'ثبت اولیه', exact(r,'مهندس'));
  add(exact(r,'rvISent'), 'بررسی داخلی');
  add(exact(r,'rvIOk'),   'تأیید داخلی');
  add(exact(r,'rvPSent'), 'بررسی پیمانکار');
  add(exact(r,'rvPOk'),   'تأیید پیمانکار');
  add(exact(r,'rvCSent'), 'بررسی کارفرما');
  add(exact(r,'rvCOk'),   'تایید شده');
  // پرداخت فقط وقتی قطعه می‌گیرد که واقعاً تاریخ پرداخت داشته باشد
  add(exact(r,'تاریخ پرداخت'), 'پرداخت شده');

  stageLogOf(r).forEach(x => { if(x && x.to && x.date) add(x.date, x.to, x.by); });

  const seen = new Set();
  return pts.filter(x => {
    const k = dayKey(x.date) + '|' + x.label;
    if(!dayKey(x.date) || seen.has(k)) return false;
    seen.add(k); return true;
  }).sort((x, y) => String(dayKey(x.date)).localeCompare(String(dayKey(y.date))));
}
export const RJ_SIDE = {'رد داخلی':'i', 'رد پیمانکار':'p', 'رد کارفرما':'c'};
/* دفتر ردها: هر رد با تاریخ، ردکننده، علت، اصلاح‌کننده، مهلت و پایانش */
export function rjListOf(r){
  const lg = stageLogOf(r), out = [];
  let open = null;
  lg.forEach(e => {
    if(!e || e.t === 'notify') return;
    if(open && (e.type === 'rv-start' || (!e.type && e.to && e.to !== open.st))){
      const d = e.date || '';
      open.res = {d, by: e.by || '', note: (e.rs && e.rs.note) || '', to: e.to || 'بررسی داخلی'};
      open.fixDays = (open.d && d) ? faDiff(open.d, d) : null;
      open.lateBy = (open.due && d) ? faDiff(open.due, d) : null;
      open = null;
    }
    if(!e.type && RJ_SIDE[e.to]){
      const j = e.rj || {};
      open = {st: e.to, side: RJ_SIDE[e.to], d: e.date || '', by: e.by || '', why: j.why || '', cats: j.cats || [],
              fix: j.fix || '', due: j.due || '', ref: j.ref || '', from: e.from || ''};
      out.push(open);
    }
  });
  let cur = ''; try{ cur = String(effectiveReview(r) || ''); }catch(e){ cur = String(pick(r, AD.review) || ''); }
  if(open && cur !== open.st){ open.res = {d: '', by: '', note: '', to: cur}; open.fixDays = null; open = null; }
  if(!open && RJ_SIDE[cur]){
    /* ردی که پیش از این سامانه (بی‌تاریخچه) ثبت شده */
    out.push({st: cur, side: RJ_SIDE[cur], d: '', by: '', why: '', cats: [], fix: '', due: '', ref: '', legacy: true});
  }
  out.forEach((x, i) => {
    x.n = i + 1;
    if(!x.res){ x.live = true; x.days = x.d ? daysSince(x.d) : null; x.left = x.due ? -daysSince(x.due) : null; }
  });
  return out;
}
/* ردِ باز (سند الان رد شده است) */
export function rjOpenOf(r){ const L = rjListOf(r); const x = L[L.length - 1]; return x && x.live ? x : null; }
/* ====== اثرهای جانبی تغییر مرحلهٔ رسیدگی ======
   تغییر یک مرحله، چند چیز دیگر را هم بی‌معنا می‌کند:
     رفتن به «بررسی کارفرما» یا «تایید شده» → دیگر درون‌سازمانی نیست
       و بررسی داخلی هم تمام شده است.
     برگشت به «بررسی داخلی» → تأییدهای داخلی از نو.
   این مقدارها همراه خودِ مرحله ذخیره می‌شوند. */
const RV_OUTSIDE = ['بررسی کارفرما','رد کارفرما','تایید شده','پرداخت شده'];
export const NOTIFY_BY_REVIEW = {
  'در حال تنظیم':'درون‌سازمانی',
  'بررسی داخلی':'درون‌سازمانی', 'تأیید داخلی':'درون‌سازمانی', 'رد داخلی':'درون‌سازمانی',
  'بررسی پیمانکار':'برون‌سازمانی', 'تأیید پیمانکار':'برون‌سازمانی', 'رد پیمانکار':'برون‌سازمانی',
  'بررسی کارفرما':'برون‌سازمانی', 'رد کارفرما':'برون‌سازمانی', 'تایید شده':'برون‌سازمانی',
  'پرداخت شده':'برون‌سازمانی'
};
export function stageSideValues(kind, row, v){
  const out = {};
  if(!row || (kind !== 'statement' && kind !== 'contract')) return out;
  const notifyField = (kind === 'statement') ? 'نوع ابلاغ' : 'وضعیت ابلاغ';
  const cur = String(pick(row, kind === 'statement' ? AD.sNotify : AD.cNotify) || '');
  const rev = reviewersOf(row);
  /* نوع ابلاغ کاملاً از مرحلهٔ رسیدگی می‌آید: مرحله‌های داخلی
     درون‌سازمانی، و پیمانکار و کارفرما و تأیید نهایی برون‌سازمانی. */
  const want = NOTIFY_BY_REVIEW[v];
  if(want && cur !== want) out[notifyField] = want;
  // پرداخت: رفتن به «پرداخت شده» ثبتش می‌کند و برگشت از آن، پاکش
  const payNow = String(exact(row, 'وضعیت پرداخت') || '');
  if(v === RV_PAID){
    if(payNow !== RV_PAID) out['وضعیت پرداخت'] = RV_PAID;
    if(kind === 'statement' && !String(pick(row,AD.sPayDate) || '').trim()) out['تاریخ پرداخت'] = todayShamsi();
    if(kind === 'statement' && !moneyNum(pick(row,AD.sPaid)) && moneyNum(pick(row,AD.sAmount)))
      out['مبلغ پرداختی'] = String(moneyNum(pick(row,AD.sAmount)));
  }else if(v && payNow === RV_PAID){
    out['وضعیت پرداخت'] = 'پرداخت نشده';
    out['تاریخ پرداخت'] = '';
  }
  if(RV_OUTSIDE.indexOf(v) !== -1){
    if(rev.length) out['rvDone'] = rev.join('|');       // بررسی داخلی تمام شد
  }else if(v === 'تأیید داخلی'){
    if(rev.length) out['rvDone'] = rev.join('|');
  }else if(v === 'بررسی داخلی'){
    out['rvDone'] = '';                                  // تأییدها از نو
  }else if(v === 'رد داخلی'){
    out['rvDone'] = '';
  }
  return out;
}
export function admCancelled(r){ try{ if(dsStOf(r) === 'کنسل شده') return true; }catch(e){} try{ return String(pick(r,AD.review) || '') === 'کنسل شده' || exact(r,'وضعیت مدرک') === 'کنسل شده'; }catch(e){ return false; } }
export function admNotify(kind, r){
  /* صورت وضعیت و قرارداد: اگر مرحلهٔ رسیدگی دارد، نوع ابلاغ از همان
     می‌آید تا موارد قدیمی هم بدون ویرایش درست نشان داده شوند */
  if(kind === 'statement' || kind === 'contract'){
    let rv = '';
    try{ rv = String(effectiveReview(r) || ''); }catch(e){ rv = String(pick(r,AD.review) || ''); }
    if(NOTIFY_BY_REVIEW[rv]) return NOTIFY_BY_REVIEW[rv];
  }
  if(kind === 'statement') return pick(r,AD.sNotify);
  if(kind === 'contract')  return pick(r,AD.cNotify);
  if(kind === 'letter')    return pick(r,AD.lNotify);
  if(kind === 'minute')    return pick(r,AD.mNotify);
  if(kind === 'design')    return exact(r,'وضعیت ابلاغ');
  return '';
}
// وضعیت انجام هر مورد اداری
/* صورتجلسهٔ بی‌بند (فقط حاضران/موضوع) یک سطر خالی می‌گیرد تا در فهرست بماند؛ این سطر کار نیست و هیچ‌جا «باز» حساب نمی‌شود.
   همهٔ سنجش‌های «بند انجام شده» از همین تابع می‌گذرند. */
export function mnIsRecord(r){ try{ return !String(pick(r,AD.mText) || '').trim() && !String(pick(r,AD.mOwner) || '').trim(); }catch(e){ return false; } }
export function mnDone(r){ try{ const v = pick(r,AD.mDone); return String(v) === 'true' || v === true || mnIsRecord(r); }catch(e){ return false; } }
export function admDoneState(kind, r){
  if(kind === 'design'){
    const ds = exact(r,'وضعیت مدرک');
    if(ds === 'تأیید شده' || ds === 'برای اجرا') return {label: ds, cls:'ok'};
    if(ds === 'نیاز به اصلاح') return {label: ds, cls:'warn'};
    if(ds) return {label: ds, cls:'warn'};
  }
  if(admCancelled(r)) return {label:'کنسل شده', cls:'ok'};
  if(kind === 'statement')
    return isPaid(r)
      ? {label:'تسویه شده', cls:'ok'}
      : {label:'در انتظار پرداخت', cls:'warn'};
  /* قراردادِ در گردش: نوع ابلاغ از مرحلهٔ رسیدگی می‌آید و نشانهٔ پایان
     نیست؛ فقط تأیید نهایی کارش را تمام می‌کند. */
  if(kind === 'contract'){
    const rv = String(effectiveReview(r) || '');
    if(rv) return (rv === 'تایید شده' || rv === RV_PAID)
      ? {label: rv === RV_PAID ? 'پرداخت شده' : 'تأیید شده', cls:'ok'}
      : {label: rv, cls:'warn'};
  }
  const n = admNotify(kind, r);
  if(n === 'برون‌سازمانی' || n === 'درون‌سازمانی') return {label:'ابلاغ شده', cls:'ok'};
  if(n === 'در حال تنظیم') return {label:'در حال تنظیم', cls:'warn'};
  if(n === 'Hold') return {label:'متوقف', cls:'warn'};
  return {label:'بدون وضعیت', cls:''};
}
