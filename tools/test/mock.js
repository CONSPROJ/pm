// Fake Supabase for screenshots: intercepts /rest/v1/* and returns sample project data.
const FA = '۰۱۲۳۴۵۶۷۸۹';
const toEn = s => String(s).replace(/[۰-۹]/g, d => FA.indexOf(d));
function todayFa(){
  const f = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
  return toEn(f).replace(/[^\d/]/g, '');
}
function addDays(fa, n){
  // approximate Shamsi arithmetic: months 1-6 have 31 days, 7-11 have 30, 12 has 29
  let [y, m, d] = fa.split('/').map(Number);
  const dim = mm => mm <= 6 ? 31 : (mm <= 11 ? 30 : 29);
  d += n;
  while(d < 1){ m--; if(m < 1){ m = 12; y--; } d += dim(m); }
  while(d > dim(m)){ d -= dim(m); m++; if(m > 12){ m = 1; y++; } }
  return y + '/' + String(m).padStart(2, '0') + '/' + String(d).padStart(2, '0');
}
const T0 = todayFa();
const CTR = ['شرکت آرمان سازه', 'پیمانکار حسینی', 'گروه برق پارس', 'تأسیسات نوین', 'نمای سنگ البرز', 'بتن آماده تهران', 'امانی', 'شرکت کاشی نگین'];
const SK = {'شرکت آرمان سازه': 'آرماتوربندی', 'پیمانکار حسینی': 'بنایی', 'گروه برق پارس': 'برق', 'تأسیسات نوین': 'تأسیسات مکانیکی', 'نمای سنگ البرز': 'نماکاری', 'بتن آماده تهران': 'بتن‌ریزی', 'امانی': 'کارگر ساده', 'شرکت کاشی نگین': 'کاشی‌کاری'};
const ENG = ['آقای کاوه رستمی', 'آقای بهرام نیک‌پور', 'آقای آرش صدری'];
let rnd = 7; const R = n => { rnd = (rnd * 9301 + 49297) % 233280; return Math.floor(rnd / 233280 * n); };
const activities = [], issues = [];
let aid = 1, iid = 1;
for(let k = 0; k < 35; k++){
  const d = addDays(T0, -k);
  CTR.forEach((c, j) => {
    if((k + j) % 5 === 4) return;
    const fl = 1 + (j * 3 + k) % 16;
    activities.push({id: aid++, report_id: 'r' + k, created_at: '2026-10-' + String(28 - (k % 27)).padStart(2, '0') + 'T08:00:00+00:00', date_fa: d, project: 'رویال آدرس رزیدنس',
      engineer: ENG[j % 3], contractor: c, skill: SK[c], ostad: String(1 + R(4)), shagerd: String(2 + R(7)), zone: 'طبقه ' + fl, subzone: ['لابی', 'راهرو', 'واحد ' + (fl * 100 + 1), ''][R(4)],
      activity: ['اجرای ' + SK[c] + ' محور B', 'ادامهٔ ' + SK[c] + ' طبقهٔ ' + fl, SK[c] + ' دیوارهای شمالی'][R(3)], photos: null});
  });
  if(k % 2 === 0) issues.push({id: iid++, report_id: 'r' + k, created_at: '2026-10-20T08:00:00+00:00', date_fa: d, project: 'رویال آدرس رزیدنس', engineer: ENG[k % 3],
    text: ['کمبود میلگرد در کارگاه', 'تأخیر در تحویل قالب', 'نقشهٔ اجرایی نما نرسیده'][k % 3], zone: 'طبقه ' + (1 + k % 9), who: CTR[k % 6], photos: null});
}
const st = [], ct = [], lt = [], mn = [], ds = [], tk = [];
for(let i = 1; i <= (+process.env.MOCK_ST || 220); i++){ const c = CTR[i % 7]; const amt = (1 + R(9)) * 850000000; const paid = i % 3 === 0 ? amt : (i % 3 === 1 ? Math.round(amt * 0.4) : 0);
  st.push({id: i, created_at: '2026-09-01T08:00:00+00:00', date_fa: addDays(T0, -i * 7), project: 'رویال آدرس رزیدنس', engineer: ENG[i % 3], contract_name: 'قرارداد ' + SK[c], party: c, contract_no: 'C-' + (100 + i % 7),
    number: String(1 + Math.floor(i / 3)), amount: String(amt), paid: String(paid), sent_date: addDays(T0, -i * 7), due_date: addDays(T0, -i * 7 + 20), notify: 'برون‌سازمانی',
    review: ['بررسی کارفرما', 'بررسی داخلی', 'تایید شده', 'بررسی پیمانکار'][i % 4], owner: ENG[i % 3], pay_status: paid >= amt ? 'پرداخت شده' : ''}); }
for(let i = 1; i <= 80; i++){ const c = CTR[i % 7]; ct.push({id: i, created_at: '2026-06-01T08:00:00+00:00', date_fa: addDays(T0, -i * 20), project: 'رویال آدرس رزیدنس', engineer: ENG[i % 3], title: 'قرارداد ' + SK[c], number: 'C-' + (100 + i), party: c, subject: SK[c] + ' کل پروژه', amount: String((3 + R(20)) * 1000000000), start_date: addDays(T0, -i * 20), sent_date: addDays(T0, -i * 20), due_date: addDays(T0, 200 - i * 10), notify: 'برون‌سازمانی', review: ['تایید شده', 'بررسی کارفرما'][i % 2], owner: ENG[i % 3]}); }
/* MOCK_ADD=1: یک الحاقیه برای قرارداد C-101 (آزمون جابه‌جایی شمارهٔ قرارداد) */
if(process.env.MOCK_RV) st.forEach((r, i) => { if(r.review === 'بررسی داخلی'){ r.reviewers = 'آقای کاوه رستمی|آقای فرهادی' + (i % 8 === 1 ? '|آقای یزدانی' : ''); r.reviewers_done = i % 8 === 1 ? 'آقای فرهادی' : ''; } });
if(process.env.MOCK_ADD) ct.push(Object.assign({}, ct[0], {id: 9001, addendum: '1', amount: '500000000', end_date: addDays(T0, 400)}));
for(let i = 1; i <= 400; i++){ lt.push({id: 'l' + i, created_at: '2026-10-01T08:00:00+00:00', date_fa: addDays(T0, -i * 2), project: 'رویال آدرس رزیدنس', engineer: ENG[i % 3], subject: ['درخواست تمدید زمان', 'اعلام تأخیر مصالح', 'ارسال نقشه‌های اصلاحی', 'صورت وضعیت شمارهٔ ' + i, 'دعوت به جلسهٔ هماهنگی'][i % 5], number: 'L-' + (2400 + i), party: CTR[i % 7], sent_date: addDays(T0, -i * 2), due_date: addDays(T0, -i * 2 + 10), notify: 'برون‌سازمانی', owner: ENG[i % 3], direction: i % 2 ? 'دریافتی' : 'ارسالی'}); }
for(let i = 1; i <= 120; i++){ mn.push({id: 'm' + i, meeting_id: 'M' + Math.ceil(i / 3), created_at: '2026-10-01T08:00:00+00:00', date_fa: addDays(T0, -i * 3), project: 'رویال آدرس رزیدنس', engineer: ENG[i % 3], subject: 'جلسهٔ هماهنگی هفتگی', meet_date: addDays(T0, -i * 3), category: 'اقدام', owner: CTR[i % 6], action_date: addDays(T0, -i * 3 + 7), idx: String(i % 3 + 1), text: ['تحویل نقشهٔ کارگاهی', 'تأمین نیروی اضافه برای طبقه ۵', 'رفع نواقص لوله‌کشی'][i % 3], notify: 'درون‌سازمانی', done: i % 4 === 0}); }
for(let i = 1; i <= 150; i++){ ds.push({id: 'd' + i, created_at: '2026-' + String(10 - (i % 5)).padStart(2, '0') + '-01T08:00:00+00:00', date_fa: addDays(T0, -i * 4), project: 'رویال آدرس رزیدنس', engineer: ENG[i % 3], title: ['نقشهٔ معماری طبقات', 'جزئیات نما', 'دیاگرام برق', 'نقشهٔ سازه'][i % 4], number: 'D-' + (300 + i), discipline: ['معماری', 'سازه', 'برق', 'مکانیک'][i % 4], revision: String(i % 3), party: 'مشاور طرح نو', sent_date: addDays(T0, -i * 4), status: ['نزد مشاور/کارفرما', 'تأیید شده', 'اصلاح و ارسال مجدد'][i % 3], notify: 'برون‌سازمانی', owner: ENG[i % 3], doc_type: 'نقشه'}); }
if(process.env.MOCK_REVS){ try{ ds[4].revs = require('fs').readFileSync(process.env.MOCK_REVS, 'utf8'); }catch(e){} }
for(let i = 1; i <= (+process.env.TASKBIG || 700); i++){ const s = i % 5; tk.push({id: i, title: ['اجرای بلوک‌چینی طبقه ' + (i % 16 + 1), 'نصب داکت‌های تأسیسات', 'بتن‌ریزی سقف', 'کاشی‌کاری سرویس‌ها', 'لوله‌کشی آب و فاضلاب'][i % 5], created_by: ENG[i % 3], approved: true, owner1: i % 4 ? CTR[i % 6] : 'آقای کاوه رستمی', owner2: '', side: 'اجرایی', position: 'طبقه ' + (i % 16 + 1),
  done: s === 0, doing: s === 1 || s === 2, not_done: s >= 3, start_date: addDays(T0, -30 + i % 20), due_date: addDays(T0, (i % 3 === 0 ? -5 : 10) + (i % 7)), blockers: '', category: ['سفت‌کاری', 'تأسیسات', 'نازک‌کاری'][i % 3], floor: String(i % 16 + 1)}); }
const people = ENG.concat(['آقای فرهادی', 'آقای یزدانی', 'آقای نیما توکلی']).map((n, i) => ({name: n, role: ['کنترل پروژه', 'امور قراردادی', 'مهندس اجرا', 'مدیریت پروژه', 'سرپرست کارگاه', 'مهندس اجرا'][i], level: i === 3 ? 2 : 3, avatar_url: i % 2 ? '' : 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90"><rect width="120" height="90" fill="#5a7"/><circle cx="60" cy="40" r="22" fill="#fc9"/></svg>'), /* نیمی با عکس واقعی تا حلقهٔ دور عکس هم سنجیده شود */ must_change: false, active: true, pending: false}));
/* طرف‌های غیرپیمانکار (کارفرما، مشاور، مالک) با نوع ثبت‌شده در پرونده و چند سند، تا کارت کارفرما/مشاور و رنگ طرف‌ها هم آزموده شوند */
const PTY = [['شرکت توسعهٔ آریا', 'emp'], ['مهندسین مشاور پارس طرح', 'cons'], ['آقای رضایی (مالک)', 'own']];
const FORMS = [{id:'fm1', t:'فرم معیار صورتجلسه', g:'اداری', nt:'برای همهٔ جلسات هماهنگی هفتگی', by:'آقای کاوه رستمی', d:'1405/07/29', f:'https://example.com/f/MOM.pdf#MOM.pdf'},
  {id:'fm2', t:'فرم مجوز کار در ارتفاع', g:'ایمنی', nt:'پیش از هر کار بالای ۲ متر', by:'آقای آرش صدری', d:'1405/06/10', f:'https://example.com/f/permit.docx#permit.docx'},
  {id:'fm3', t:'درخواست بازرسی (IR)', g:'کیفیت', nt:'', by:'آقای بهرام نیک‌پور', d:'1405/05/02', f:'https://example.com/f/IR.xlsx#IR.xlsx\nhttps://example.com/f/IR-guide.pdf#IR-guide.pdf'}];
const TRN = [
  {id:'ibt1', t:'design', st:'q', by:'آقای آرش صدری', to:'آقای کاوه رستمی', at:'1405/08/27 10:20', no:'RAR-TRN-0007', ti:'نقشه‌های معماری طبقات ۳ تا ۵ — ویرایش ۲', party:'مشاور طرح نو', poi:'برای تأیید', due:'1405/08/25',
   docs:[{ti:'پلان طبقه سوم', disc:'معماری', code:'A-301', full:'RAR-AR-L03-DR-A-301', rev:'2'}, {ti:'پلان طبقه چهارم', disc:'معماری', code:'A-401', full:'RAR-AR-L04-DR-A-401', rev:'2'}], log:[]},
  {id:'ibt2', t:'design', st:'ok', by:'آقای آرش صدری', at:'1405/08/10 09:00', no:'RAR-TRN-0006', ti:'سازه — دیتیل‌های فونداسیون', party:'مشاور طرح نو', poi:'برای بررسی و اظهارنظر', rv:'آقای کاوه رستمی',
   docs:[{ti:'دیتیل فونداسیون ۱', disc:'سازه', code:'S-101', rev:'1', rv:'A'}, {ti:'دیتیل فونداسیون ۲', disc:'سازه', code:'S-102', rev:'1', rv:'B'}, {ti:'مقاطع شمع', disc:'سازه', code:'S-103', rev:'1', rv:'C'}], log:[]},
  {id:'ibt3', t:'design', st:'no', by:'آقای کاوه رستمی', at:'1405/07/02 14:00', no:'RAR-TRN-0004', ti:'تأسیسات برقی — روشنایی لابی', party:'تیم مدیریت پروژه', poi:'برای اطلاع', docs:[{ti:'روشنایی لابی', disc:'تأسیسات برقی', code:'E-210', rev:'0', rv:'D'}], log:[]}];
/* اسناد عمومی یک طرف (کارت طرف) */
const GEN = [{id:'g1', t:'بیمه‌نامهٔ مسئولیت مدنی ۱۴۰۵', ty:'بیمه', p:'تأسیسات نوین', d:'1405/02/10', nt:'اعتبار تا ۱۴۰۶/۰۲/۱۰', by:'آقای کاوه رستمی', f:'https://example.com/f/ins.pdf#ins.pdf'},
  {id:'g2', t:'ضمانت‌نامهٔ حسن انجام کار', ty:'ضمانت‌نامه', p:'تأسیسات نوین', d:'1405/03/01', by:'آقای کاوه رستمی', f:'https://example.com/f/g.xlsx#g.xlsx\nhttps://example.com/f/g2.docx#g2.docx'}];
const LMETA = [['l1', {sc: 'in', team: 'x:شرکت دیگر', cc: []}], ['l2', {sc: 'in', team: 's:pm', cc: []}], ['l4', {sc: 'ex', team: '', cc: ['آقای کاوه رستمی']}]];
const lists = LMETA.map(([id, o]) => ({kind: 'مشخصات نامه', value: id + '\u00a6' + JSON.stringify(o)})).concat(TRN.map(o => ({kind: 'صندوق ورودی', value: o.id + '\u00a6' + JSON.stringify(Object.assign({}, o, {id: undefined}))})).concat(FORMS.map(f => ({kind: 'فرم آرشیو', value: JSON.stringify(f)}))).concat(GEN.map(f => ({kind: 'سند عمومی', value: JSON.stringify(f)}))).concat(PTY.map(([n, t]) => ({kind: 'پیمانکار — تماس', value: n + '\u00a6' + JSON.stringify({t, tel: t === 'emp' ? '02188000000' : '', d: ''})}))));
/* همان چیزی که سرور واقعی دارد — مدیر اصلی سامانه و داده‌های پروژهٔ اصلی (منتقل‌شده از lib/seed-p1.json) */
lists.push({kind: 'مدیر اصلی سامانه', value: 'آقای کاوه رستمی'});
/* برنامهٔ زمان‌بندی بزرگ برای آزمون کارایی (PLANBIG=40000) */
if(process.env.PLANBIG){ const N = +process.env.PLANBIG; let g = '';
  for(let i = 0; i < N; i++){ if(i % 50 === 0){ g = 'g' + i; lists.push({kind: 'زمان‌بندی', value: g + '¦' + JSON.stringify({n: 'بستهٔ کاری ' + (i / 50 + 1), p: '', o: i / 50, d: 0, dep: [], pc: 0})}); }
    lists.push({kind: 'زمان‌بندی', value: 'a' + i + '¦' + JSON.stringify({n: 'فعالیت ' + i, p: g, o: i % 50, d: 3 + (i % 7), dep: i % 50 ? [{id: 'a' + (i - 1), t: 'FS', l: 0}] : [], pc: i % 3 ? 0 : 40, ty: i % 9 === 0 ? 'ds' : ''})}); } }
if(!process.env.SEEDLESS){
  const SD = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../../lib/seed-p1.json'), 'utf8'));
  lists.push({kind: 'پروژه', value: 'p1\u00a6' + JSON.stringify(Object.assign({}, SD.project, {floors: SD.floors, fac: SD.facade, mods: null}))});
  lists.push({kind: 'گزارش‌دهندگان', value: JSON.stringify({req: SD.reporters, ex: []})});
  Object.keys(SD.lists).forEach(k => SD.lists[k].forEach(v => lists.push({kind: k, value: v})));
  SD.contracts.forEach(x => lists.push({kind: 'قرارداد پایه', value: x.n + '\u00a6' + JSON.stringify({p: x.p, s: x.s})}));
  lists.push({kind: 'انتقال دادهٔ اولیه', value: 'v1'});
}
PTY.forEach(([n, t], j) => {
  for(let i = 1; i <= 3; i++) lt.push({id: 'lp' + j + i, created_at: '2026-10-01T08:00:00+00:00', date_fa: addDays(T0, -i * 5 - j), project: 'رویال آدرس رزیدنس', engineer: ENG[i % 3], subject: ['درخواست صورت‌جلسه', 'اعلام نظر نقشه‌ها', 'پیگیری پرداخت'][i - 1], number: 'L-9' + j + i, party: n, sent_date: addDays(T0, -i * 5 - j), notify: 'برون‌سازمانی', owner: ENG[i % 3]});
  if(t !== 'own') ct.push({id: 'cp' + j, created_at: '2026-06-01T08:00:00+00:00', date_fa: addDays(T0, -40 - j), project: 'رویال آدرس رزیدنس', engineer: ENG[j % 3], title: t === 'emp' ? 'قرارداد اصلی پیمان مدیریت' : 'قرارداد خدمات مشاوره و نظارت', number: 'CP-' + (900 + j), party: n, subject: '', amount: String(12000000000 * (j + 1)), paid: String(4000000000), start_date: addDays(T0, -40 - j), sent_date: addDays(T0, -40 - j), notify: 'برون‌سازمانی', review: 'تایید شده', owner: ENG[j % 3]});
});
/* پیوست برای آرشیو (PDF، تصویر، نقشه، اکسل، ورد) روی بخشی از اسناد */
const EXT = ['pdf', 'pdf', 'jpg', 'dwg', 'xlsx', 'pdf', 'docx', 'png'];
const att = (i, base) => { const n = 1 + (i % 3); let o = []; for(let j = 0; j < n; j++){ const e = EXT[(i + j) % EXT.length]; o.push('https://example.com/f/' + base + i + '_' + j + '.' + e + '#' + encodeURIComponent(base + ' ' + i + (j ? ' - ' + (j + 1) : '') + '.' + e)); } return o.join('\n'); };
st.forEach((x, i) => { if(i % 3 === 0) x.link = att(i, 'صورت-وضعیت'); });
ct.forEach((x, i) => { if(i % 2 === 0) x.link = att(i, 'قرارداد'); });
lt.forEach((x, i) => { if(i % 9 === 0) x.link = att(i, 'نامه'); });
const prevDay = addDays(T0, -1);
/* سایت تاریخ گزارش را با رقم فارسی ثبت می‌کند و ردیف‌های ساختگی رقم لاتین دارند */
const dayOf = d0 => { const d = toEn(d0), on = (L, x) => L.filter(r => toEn(r.date_fa) === x); return {rows: on(activities, d), prev_rows: on(activities, addDays(d, -1)), issues: on(issues, d), machines: []}; };
function json(route, body, status){ return route.fulfill({status: status || 200, contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: JSON.stringify(body)}); }
/* MOCK_888=1: عکس گزارش روزانه، املاهای نادرست فضا با تطبیق ثبت‌شده، و بندهای صورتجلسهٔ خودم و همکاران (نزدیک موعد و عقب) */
if(process.env.MOCK_888){
  const svg = c => 'https://example.com/ph/' + c + '.jpg';
  activities.slice(0, 3).forEach((r, i) => { r.photos = svg('rep' + i); r.zone = ['طبقه 5 · لابي شمالی', 'لابي', 'طبقه ۷'][i]; });
  lists.push({kind: 'فضای طبقه', value: 'ALL¦لابی شمالی،راهروی اصلی'}, {kind: 'محل مستعار', value: 'لابي¦طبقهٔ ۱ · لابی شمالی'});
  activities.slice(3, 9).forEach(r => { r.zone = 'طبقه 3 راهروي  اصلي'; });
  [['آقای کاوه رستمی، آقای آرش صدری', -2, 'تحویل نقشهٔ کارگاهی نما'], ['صدری', -9, 'ارسال برنامهٔ هفتگی'], ['نیک‌پور', 3, 'اصلاح صورت مقادیر'], ['تأسیسات نوین', -20, 'تأمین داکت طبقه ۵'], ['آقای کاوه رستمی', 2, 'پاسخ به مشاور دربارهٔ دیتیل بام']]
    .forEach(([o, d, t], i) => mn.unshift({id: 'z' + i, meeting_id: 'Z', created_at: '2026-10-01T08:00:00+00:00', date_fa: addDays(T0, -10), project: 'رویال آدرس رزیدنس', engineer: ENG[0], subject: 'جلسهٔ کارفرما', meet_date: addDays(T0, -10), category: 'اقدام', owner: o, action_date: addDays(T0, d), idx: String(i + 1), text: t, notify: 'درون‌سازمانی', done: false}));
}
/* نوع‌هایی از lists که روی سرور برای همهٔ پروژه‌هاست */
const GLB = new Set(require('fs').readFileSync(require('path').join(__dirname, '../../project_isolation2.sql'), 'utf8').match(/tg_table_name = 'lists' and k in \(([^)]*)\)/)[1].split(',').map(x => x.trim().slice(1, -1)));
async function install(page){
  /* دو پیمانکار هم عکس دارند (عکس غیرمربع) تا عکس پیمانکاران در نمودارها و فهرست‌ها هم سنجیده شود */
  await page.addInitScript(() => { try{ const u = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="90" height="130"><rect width="90" height="130" fill="#a75"/><circle cx="45" cy="50" r="22" fill="#fdb"/></svg>');
    localStorage.setItem('siteLogM.ptyAva.v1.p1', JSON.stringify([['گروهبرقپارس', u], ['نمایسنگالبرز', u]])); }catch(e){} });
  await page.route(/supabase\.co\/(rest|storage|functions)\//, async route => {
    const req = route.request(), url = decodeURIComponent(req.url()), path = url.replace(/^.*\/rest\/v1\//, '');
    let body = {}; try{ body = JSON.parse(req.postData() || '{}'); }catch(e){}
    if(req.method() === 'OPTIONS') return route.fulfill({status: 204, headers: {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*'}});
    if(/^rpc\/(bundle3|day3|pm_file_urls|pm_file_url)/.test(path)) return json(route, {code: 'PGRST202', message: 'Could not find'}, 404);
    if(path.startsWith('rpc/bundle2') && process.env.FAIL) return json(route, {message:'x'}, 500);
    if(path.startsWith('rpc/bundle2') && process.env.DELAY) await new Promise(r=>setTimeout(r,+process.env.DELAY));
    /* مثل سرور: ردیف تازه شناسهٔ پروژهٔ فعلی را می‌گیرد، مگر نوع‌های همگانی (GLB، از خود SQL)، و ردیف هر پروژه فقط همان‌جا دیده و پاک می‌شود؛ دادهٔ اولیهٔ بی‌شناسه همه‌جا هست */
    const pjH = req.headers()['x-pm-project'] || 'p1', pjN = x => GLB.has(x.kind) ? '*' : x.project_id || pjH, pjL = L => { const h = pjH; return L.filter(r => !r.project_id || r.project_id === '*' || r.project_id === h); };
    if(path.startsWith('rpc/bundle2')){ const d = toEn(body.p_date || T0); return json(route, Object.assign({statements: st, contracts: ct, minutes: mn, letters: lt, tasks: tk, nudges: [], lists: pjL(lists), people}, dayOf(d))); }
    if(path.startsWith('rpc/day_only')) return json(route, dayOf(toEn(body.p_date || T0)));
    if(path.startsWith('rpc/pm_chat_ver')) return json(route, 1);
    if(path.startsWith('rpc/pm_presence')){ const now = Date.now(); return json(route, people.map((p0, i) => ({n: p0.name, t: new Date(now - (i % 3 === 0 ? 5000 : i * 600000)).toISOString()}))); }
    if(path.startsWith('rpc/pm_chat_group_leave')) return json(route, true);
    if(path.startsWith('rpc/pm_whoami')) return json(route, {v: 1, name: process.env.WHO || 'آقای کاوه رستمی', admin: !process.env.NONADMIN, locked: false});
    if(path.startsWith('rpc/session_epoch')) return json(route, {epoch: 0});
    if(path.startsWith('rpc/')) return json(route, {ok: false});
    /* lists: ثبت و حذف در حافظهٔ همین آزمون می‌ماند (مثل سرور واقعی، تا بازخوانی قانون‌ها/تنظیمات مقدار ذخیره‌شده را برگرداند) */
    if(path.startsWith('lists')){
      if(req.method() === 'POST' && Array.isArray(body)){ body.forEach(x => { if(x && x.kind != null && !pjL(lists).some(r => r.kind === x.kind && r.value === x.value && (r.project_id || pjN(x)) === pjN(x))) lists.push({kind: x.kind, value: x.value, project_id: pjN(x)}); }); return json(route, body); }
      if(req.method() === 'DELETE'){ const q = new URL(req.url()).searchParams, k = (q.get('kind') || '').replace(/^eq\./, ''), v = q.get('value') || '';
        const like = p => new RegExp('^' + p.split('').map(c => c === '*' || c === '%' ? '[\\s\\S]*' : c === '_' ? '[\\s\\S]' : c.replace(/[.+?^${}()|[\]\\]/, '\\$&')).join('') + '$');
        const hit = !v ? () => true : v.startsWith('eq.') ? x => x === v.slice(3) : v.startsWith('neq.') ? x => x !== v.slice(4) : v.startsWith('like.') ? (r => x => r.test(x))(like(v.slice(5))) : () => false;
        if(k){ const see = new Set(pjL(lists)); for(let i = lists.length - 1; i >= 0; i--) if(lists[i].kind === k && see.has(lists[i]) && hit(String(lists[i].value))) lists.splice(i, 1); }
        return json(route, []); }
    }
    /* پیام‌ها در حافظهٔ همین آزمون (ثبت، ویرایش، خواندن) */
    if(path.startsWith('nudges')){
      const NS = install.__nudges || (install.__nudges = []);
      if(req.method() === 'POST' && Array.isArray(body)){ const out = body.map(x => { const t = new Date().toISOString(); const r = Object.assign({}, x, {id: 'm' + (NS.length + 1), created_at: t, updated_at: t}); NS.push(r); return r; }); return json(route, out); }
      if(req.method() === 'PATCH'){ const m = url.match(/id=eq\.([^&]+)/); const r = m && NS.find(x => String(x.id) === m[1]); if(r) Object.assign(r, body, {updated_at: new Date().toISOString()}); return json(route, r ? [r] : []); }
      if(req.method() === 'GET'){ const k = url.match(/[?&]kind=eq\.([^&]+)/); const kd = k ? decodeURIComponent(k[1]) : ''; const ki = url.match(/[?&]kind=in\.\(([^)]*)\)/), kin = ki ? decodeURIComponent(ki[1]).split(',').map(x => x.replace(/"/g, '')) : null; return json(route, NS.slice().reverse().filter(x => (!kd || x.kind === kd) && (!kin || kin.indexOf(x.kind) !== -1))); }
    }
    /* ثبت تازه: مثل سرور واقعی ردیف‌ها را با شناسه برمی‌گرداند (return=representation) */
    /* ثبت فرد (سمت، تیم، …) در آزمون هم ماندگار است */
    if(path.startsWith('people') && req.method() === 'POST' && Array.isArray(body)){ body.forEach(r => { const x = people.find(q => q.name === r.name); if(x) Object.assign(x, r); else people.push(Object.assign({active: true}, r)); }); return json(route, body); }
    /* ویرایش صورت وضعیت در آزمون ماندگار است (بازتاب در کارت و مالی) */
    if(path.startsWith('contracts') && req.method() === 'PATCH'){ const m = url.match(/id=eq\.([^&]+)/); const r = m && ct.find(x => String(x.id) === decodeURIComponent(m[1])); if(r) Object.assign(r, body); return json(route, r ? [r] : []); }
    if(path.startsWith('statements') && req.method() === 'PATCH'){ const m = url.match(/id=eq\.([^&]+)/); const r = m && st.find(x => String(x.id) === decodeURIComponent(m[1])); if(r) Object.assign(r, body); return json(route, r ? [r] : []); }
    if(req.method() === 'POST' && Array.isArray(body)) return json(route, body.map((x, i) => Object.assign({}, x, {id: 'n' + Date.now() + '_' + i})));
    if(req.method() !== 'GET') return json(route, []);
    /* کارگران و اضافه‌کاری نمونه برای آزمون بخش کارگری */
    if(path.startsWith('workers?') || path === 'workers') return json(route, [
      {id: 1, code: 'W1', sort: 1, name: 'رضا کریمی', role: 'بنا', active: true, join_date: '1404/01/01', shift: 'day'},
      {id: 2, code: 'W2', sort: 2, name: 'علی موسوی', role: 'کارگر ساده', active: true, join_date: '1404/01/01', shift: 'day'}]);
    if(path.startsWith('worker_ot')) return json(route, [{id: 11, date_fa: T0, worker_code: 'W1', worker_name: 'رضا کریمی', engineer: 'آقای کاوه رستمی', activity: 'بتن‌ریزی شبانه', zone: '', t_start: '17:00', t_end: '19:00', hours: 2, created_by: 'آقای کاوه رستمی'}]);
    if(path.startsWith('people')) return json(route, people);
    if(path.startsWith('designs')) return json(route, ds);
    if(path.startsWith('activities')){ const g = url.match(/date_fa=gte\.([\d/]+)/), l = url.match(/date_fa=lte\.([\d/]+)/), e = url.match(/date_fa=eq\.([\d/]+)/);
      let a = activities; if(e) a = a.filter(r => r.date_fa === e[1]); if(g) a = a.filter(r => r.date_fa >= g[1]); if(l) a = a.filter(r => r.date_fa <= l[1]);
      const c = url.match(/contractor=in\.\(([^)]*)\)/); if(c){ const S = c[1].split(',').map(x => x.replace(/"/g, '')); a = a.filter(r => S.indexOf(r.contractor) !== -1); }
      return json(route, a); }
    if(path.startsWith('issues')){ const g = url.match(/date_fa=gte\.([\d/]+)/), l = url.match(/date_fa=lte\.([\d/]+)/); let a = issues; if(g) a = a.filter(r => r.date_fa >= g[1]); if(l) a = a.filter(r => r.date_fa <= l[1]); return json(route, a); }
    if(path.startsWith('tasks')) return json(route, tk);
    if(path.startsWith('worker_daily') || path.startsWith('worker_ot')){ const m = url.match(/date_fa=eq\.([^&]+)/), d = m ? m[1] : '';
      const WD = {'۱۴۰۵/۰۸/۲۹': [{id: 'wd1', worker_code: '1104', worker_name: 'رحیم کاظمی', engineer: 'آقای کاوه رستمی', activity: 'جابجایی آرماتور طبقه ۵', zone: 'طبقه ۵', state: 'ok', t_in: '07:00', t_out: '16:00', created_at: '2026-11-21T09:10:00', created_by: 'آقای کاوه رستمی'}],
        '۱۴۰۵/۰۸/۲۸': [{id: 'wd2', worker_code: '991', worker_name: 'نادر سلیمی', engineer: 'آقای کاوه رستمی', activity: 'بالا بردن قالب', zone: 'طبقه ۴', state: 'ok', t_in: '07:00', t_out: '16:00', created_at: '2026-11-19T15:00:00'},
          {id: 'wd3', worker_code: '1104', worker_name: 'رحیم کاظمی', engineer: 'آقای کاوه رستمی', activity: 'بالا بردن قالب', zone: 'طبقه ۴', state: 'ok', t_in: '07:00', t_out: '16:00', created_at: '2026-11-19T15:00:00'}]};
      return json(route, path.startsWith('worker_ot') ? [] : (WD[d] || [])); }
    if(path.startsWith('lists')){ const k = url.match(/kind=eq\.([^&]+)/), off = +((url.match(/[?&]offset=(\d+)/) || [])[1] || 0), lim = +((url.match(/[?&]limit=(\d+)/) || [])[1] || 0);
      let L = pjL(k ? lists.filter(r => r.kind === k[1]) : lists).map(r => ({kind: r.kind, value: r.value})); if(lim) L = L.slice(off, off + Math.min(lim, 1000)); return json(route, L); }
    return json(route, []);
  });
}
module.exports = {install, T0, addDays, tables: {statements: st, contracts: ct, letters: lt, minutes: mn, designs: ds, tasks: tk, activities, issues, lists, people}};
