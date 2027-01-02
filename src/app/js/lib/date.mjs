/* تاریخ شمسی: تبدیل، خواندن هر شکل نوشته‌شده، فاصله و نمایش. تاریخ «نمایشی» رقم فارسی و «کلید» (dayKey، faDateOf) رقم لاتین دارد. */
import {toFa, toEn} from './text.mjs';

export function g2j(gy,gm,gd){
  const gdm=[0,31,59,90,120,151,181,212,243,273,304,334]; let jy;
  if(gy<=1600){jy=0;gy-=621;}else{jy=979;gy-=1600;}
  const gy2=(gm>2)?(gy+1):gy;
  let days=(365*gy)+Math.floor((gy2+3)/4)-Math.floor((gy2+99)/100)+Math.floor((gy2+399)/400)-80+gd+gdm[gm-1];
  jy+=33*Math.floor(days/12053); days%=12053;
  jy+=4*Math.floor(days/1461); days%=1461;
  if(days>365){jy+=Math.floor((days-1)/365); days=(days-1)%365;}
  const jm=(days<186)?1+Math.floor(days/31):7+Math.floor((days-186)/30);
  const jd=1+((days<186)?(days%31):((days-186)%30));
  return [jy,jm,jd];
}
export function j2g(jy, jm, jd){
  var gy = (jy > 979) ? 1600 : 621;
  jy -= (jy > 979) ? 979 : 0;
  var days = (365*jy) + (Math.floor(jy/33)*8) + Math.floor(((jy%33)+3)/4) + 78 + jd
    + ((jm < 7) ? (jm-1)*31 : ((jm-7)*30) + 186);
  gy += 400*Math.floor(days/146097); days %= 146097;
  if(days > 36524){ gy += 100*Math.floor(--days/36524); days %= 36524; if(days >= 365) days++; }
  gy += 4*Math.floor(days/1461); days %= 1461;
  if(days > 365){ gy += Math.floor((days-1)/365); days = (days-1)%365; }
  var gd = days + 1;
  var ml = [0,31,((gy%4===0 && gy%100!==0)||(gy%400===0))?29:28,31,30,31,30,31,31,30,31,30,31];
  var gm;
  for(gm = 0; gm < 13 && gd > ml[gm]; gm++) gd -= ml[gm];
  return [gy, gm, gd];
}
/* شمار روزهای ماه شمسی؛ اسفند با رفت‌وبرگشت ۳۰ اسفند (کبیسه یا نه) */
export function jMonthDays(y, m){
  if(m <= 6) return 31;
  if(m <= 11) return 30;
  const g = j2g(y, 12, 30), b = g2j(g[0], g[1], g[2]);
  return (b[1] === 12 && b[2] === 30) ? 30 : 29;
}
export function todayShamsi(){
  const n = new Date(), [y,m,d] = g2j(n.getFullYear(), n.getMonth()+1, n.getDate());
  const p = x => String(x).padStart(2,'0');
  return toFa(y+'/'+p(m)+'/'+p(d));
}
/* دیروز به شمسی. تاریخ پیش‌فرض گزارش، چون گزارش‌های امروز معمولاً
   تا پایان روز ثبت نشده‌اند و باز شدن روی امروز صفحهٔ خالی می‌داد. */
export function yesterdayShamsi(){
  const n = new Date(Date.now() - 86400000);
  const j = g2j(n.getFullYear(), n.getMonth() + 1, n.getDate());
  const p = x => String(x).padStart(2,'0');
  return toFa(j[0] + '/' + p(j[1]) + '/' + p(j[2]));
}
/* خواندن تاریخ واردشده در هر شکلی: ۱۴۰۵/۸/۳، 1405-08-03، ۱۴۰۵.۸.۳، 14050803، ۳/۸/۱۴۰۵ (روز اول)، ٠٣/٠٨/١٤٠٥ (عربی)،
   ۰۵/۰۸/۰۳ (سال دورقمی) و میلادی 2026-10-25 (به شمسی)؛ روز نامعتبر (مثلاً ۳۱ مهر) رد می‌شود */
/* سرعت: هر نوشتهٔ تاریخ یک بار خوانده می‌شود؛ فهرست‌ها و نمودارها هزاران بار همان تاریخ‌ها را می‌پرسند */
const ND_C = new Map();
export function normDate(v){
  if(v == null || v === '') return null;
  const k = typeof v === 'string' ? v : String(v), c = ND_C.get(k); if(c !== undefined) return c;
  const r = normDate0(k); if(ND_C.size > 20000) ND_C.clear(); ND_C.set(k, r); return r;
}
function normDate0(v){
  let t = toEn(String(v == null ? '' : v)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();
  if(!t) return null;
  if(/^\d{8}$/.test(t)) t = t.slice(0, 4) + '/' + t.slice(4, 6) + '/' + t.slice(6);
  const p = t.replace(/[^\d]+/g,'/').split('/').filter(Boolean);
  if(p.length !== 3) return null;
  let y = +p[0], m = +p[1], d = +p[2];
  if(p[0].length <= 2 && p[2].length === 4){ y = +p[2]; d = +p[0]; }           /* روز/ماه/سال */
  else if(p[0].length === 2 && p[2].length <= 2 && y < 100){ y = 1400 + y; }   /* سال دورقمی */
  if(y >= 1900 && y <= 2200){ try{ const J = g2j(y, m, d); if(J){ y = J[0]; m = J[1]; d = J[2]; } }catch(e){ return null; } }
  const dim = m <= 6 ? 31 : 30;
  if(!(y>=1300 && y<=1500 && m>=1 && m<=12 && d>=1 && d<=dim)) return null;
  const pad = x => String(x).padStart(2,'0');
  return toFa(y+'/'+pad(m)+'/'+pad(d));
}
/* تبدیل هر تاریخی به شمسی. ورودی می‌تواند «۱۴۰۵/۰۶/۰۸»، «1405-06-08»، «2026-08-30» یا ISO میلادی باشد؛
   خروجی [سال، ماه، روز] شمسی یا null است.
   سرعت: هر تاریخ یک بار خوانده می‌شود (فهرست‌ها هزاران بار همان تاریخ‌ها را می‌خواندند) */
const FAP_C = new Map();
export function faParts(v){
  const raw = String(v == null ? '' : v).trim();
  if(!raw) return null;
  const c = FAP_C.get(raw); if(c !== undefined) return c && c.slice();
  /* تاریخ‌های ثبت‌شده به شکل‌های دیگر (۳/۸/۱۴۰۵، 14050803، عدد عربی…) هم درست خوانده و نمایش داده می‌شوند */
  const r = faParts0(raw) || (function(){ const n = normDate(raw); return n ? toEn(n).split('/').map(Number) : null; })(); if(FAP_C.size > 20000) FAP_C.clear(); FAP_C.set(raw, r || null);
  return r && r.slice();
}
function faParts0(raw){
  if(/T/.test(raw) || /Z$/.test(raw) || /[+-]\d{2}:\d{2}$/.test(raw)){
    const p = stampParts(raw);
    if(!p) return null;
    try{ return g2j(p.y, p.m, p.d); }catch(e){ return null; }
  }
  const q = toEn(raw).replace(/[^0-9]+/g,'/').split('/').filter(Boolean);
  if(q.length < 3) return null;
  const y = +q[0], m = +q[1], d = +q[2];
  if(!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null;
  if(y >= 1600){                      // سال میلادی → تبدیل به شمسی
    try{ return g2j(y, m, d); }catch(e){ return null; }
  }
  if(y >= 1200 && y <= 1600) return [y, m, d];   // خودش شمسی است
  return null;
}
// «2026-08-30 17:23:04» → «۱۴۰۵/۰۶/۰۸»
// زمان ثبت را به وقت تهران تبدیل می‌کند
export function stampParts(stamp){
  const t = String(stamp || '');
  if(!t) return null;
  // اگر ISO با منطقهٔ زمانی است، به وقت تهران تبدیل می‌شود
  if(/T/.test(t) || /Z$/.test(t) || /[+-]\d{2}:\d{2}$/.test(t)){
    const d = new Date(t);
    if(isNaN(d)) return null;
    try{
      const f = new Intl.DateTimeFormat('en-CA', {
        timeZone:'Asia/Tehran', year:'numeric', month:'2-digit', day:'2-digit',
        hour:'2-digit', minute:'2-digit', hour12:false
      }).formatToParts(d).reduce((a,x) => (a[x.type] = x.value, a), {});
      return {y:+f.year, m:+f.month, d:+f.day, hh:f.hour, mm:f.minute};
    }catch(e){
      return {y:d.getFullYear(), m:d.getMonth()+1, d:d.getDate(),
              hh:String(d.getHours()).padStart(2,'0'), mm:String(d.getMinutes()).padStart(2,'0')};
    }
  }
  const m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/);
  if(!m) return null;
  return {y:+m[1], m:+m[2], d:+m[3], hh:m[4] ? String(m[4]).padStart(2,'0') : '', mm:m[5] || ''};
}
export function stampFa(stamp){
  const p = stampParts(stamp);
  if(!p) return '';
  try{
    const j = g2j(p.y, p.m, p.d);
    const pad = x => String(x).padStart(2,'0');
    return toFa(j[0] + '/' + pad(j[1]) + '/' + pad(j[2]));
  }catch(e){ return ''; }
}
// «۱۴۰۵/۰۶/۰۸» — اگر تاریخ خوانده نشد، همان متن اصلی برمی‌گردد
export function faDate(v){
  const j = faParts(v);
  if(!j) return toFa(String(v == null ? '' : v).trim());
  const pad = x => String(x).padStart(2,'0');
  return toFa(j[0] + '/' + pad(j[1]) + '/' + pad(j[2]));
}
// تاریخ ستون ممکن است شمسی یا میلادی باشد؛ خروجی همیشه شمسی است
export function taskDate(v){
  const t = String(v == null ? '' : v).trim();
  if(!t) return '';
  return faDate(t);
}
/* تاریخ شمسی از هر شکلی: ۱۴۰۵/۰۶/۱۰، 2026-09-01، 2026-09-01T08:00 */
export function faDateOf(v){
  const s0 = toEn(String(v || '')).trim();
  const m = s0.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if(m && +m[1] > 1700){
    try{ const j = g2j(+m[1], +m[2], +m[3]); return j[0] + '/' + String(j[1]).padStart(2,'0') + '/' + String(j[2]).padStart(2,'0'); }catch(e){}
  }
  return normDate(v) || '';
}
/* کلید یکدست تاریخ: ارقام فارسی و لاتین را یکی می‌کند */
export function dayKey(v){
  const p = faParts(v);
  if(!p) return '';
  return p[0] + '/' + String(p[1]).padStart(2,'0') + '/' + String(p[2]).padStart(2,'0');
}
export function faToDate(fa){
  const j = faParts(fa);
  if(!j) return null;
  try{ const g = j2g(j[0], j[1], j[2]); return new Date(g[0], g[1]-1, g[2]); }
  catch(e){ return null; }
}
export function daysSince(fa){
  const d = faToDate(fa);
  if(!d) return null;
  const today = new Date(); today.setHours(0,0,0,0);
  return Math.round((today - d) / 86400000);
}
// فاصلهٔ دو تاریخ شمسی بر حسب روز
export function faDiff(from, to){
  const a = faToDate(from), b = faToDate(to);
  if(!a || !b) return null;
  return Math.round((b - a) / 86400000);
}
export function faAddDays(fa, n){
  const d = faToDate(fa); if(!d) return fa;
  d.setDate(d.getDate() + n);
  const j = g2j(d.getFullYear(), d.getMonth()+1, d.getDate());
  const pad = x => String(x).padStart(2,'0');
  return toFa(j[0] + '/' + pad(j[1]) + '/' + pad(j[2]));
}
export function prevDay(faDate){
  const p = toEn(faDate).replace(/[^0-9]+/g,'/').split('/').filter(Boolean);
  if(p.length !== 3) return null;
  const g = j2g(+p[0], +p[1], +p[2]);
  const dt = new Date(g[0], g[1]-1, g[2]);
  dt.setDate(dt.getDate() - 1);
  const j = g2j(dt.getFullYear(), dt.getMonth()+1, dt.getDate());
  const pad = x => String(x).padStart(2,'0');
  return toFa(j[0] + '/' + pad(j[1]) + '/' + pad(j[2]));
}
/* یک روز عقب‌تر، شمسی */
const FMD_C = new Map();
export function faMinusDay(fa){
  const c = FMD_C.get(fa); if(c !== undefined) return c;
  const r = faMinusDay0(fa); if(FMD_C.size > 5000) FMD_C.clear(); FMD_C.set(fa, r); return r;
}
function faMinusDay0(fa){
  const pp = faParts(fa);
  if(!pp) return '';
  try{
    const g = j2g(pp[0], pp[1], pp[2]);
    const d = new Date(g[0], g[1] - 1, g[2] - 1);
    const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const q = x => String(x).padStart(2,'0');
    return toFa(j[0] + '/' + q(j[1]) + '/' + q(j[2]));
  }catch(e){ return ''; }
}
export function isFridayFa(faDate){
  const p = faParts(faDate);
  if(!p) return false;
  try{
    const g = j2g(p[0], p[1], p[2]);
    return new Date(g[0], g[1]-1, g[2]).getDay() === 5;
  }catch(e){ return false; }
}
export const FA_MONTHS = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور',
                   'مهر','آبان','آذر','دی','بهمن','اسفند'];
export const FA_DAYS = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
export function faDateLong(faDate){
  const p = toEn(faDate).replace(/[^0-9]+/g,'/').split('/').filter(Boolean);
  if(p.length !== 3) return '';
  const y = +p[0], m = +p[1], d = +p[2];
  if(!(m >= 1 && m <= 12)) return '';
  let day = '';
  try{
    const g = j2g(y, m, d);
    day = FA_DAYS[new Date(g[0], g[1]-1, g[2]).getDay()] + ' ';
  }catch(e){}
  return day + toFa(d) + ' ' + FA_MONTHS[m-1] + ' ' + toFa(y);
}
/* مدت با واحد مناسب: تا ۴۵ روز «روز»، تا یک سال «ماه و روز»، بیشتر «سال و ماه» */
export function faDur(days){
  const d = Math.round(Math.abs(Number(days)));
  if(!isFinite(d)) return toFa(days) + ' روز';
  if(d < 45) return toFa(d) + ' روز';
  if(d < 365){ const m = Math.floor(d / 30.44), r = Math.round(d - m * 30.44); return toFa(m) + ' ماه' + (r >= 1 ? ' و ' + toFa(r) + ' روز' : ''); }
  const y = Math.max(1, Math.floor((d + 15) / 365.25)), m = Math.max(0, Math.min(11, Math.round((d - y * 365.25) / 30.44)));
  return toFa(y) + ' سال' + (m >= 1 ? ' و ' + toFa(m) + ' ماه' : '');
}
/* کدام تاریخ جلوتر است: منفی، صفر یا مثبت (صفر وقتی یکی نامعتبر باشد) */
export const faCmp = (a2, b2) => {
  const x = faParts(a2), y = faParts(b2);
  if(!x || !y) return 0;
  return (x[0] - y[0]) || (x[1] - y[1]) || (x[2] - y[2]);
};
