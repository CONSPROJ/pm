/* دادهٔ نمونهٔ بخش‌های میز کار برای آزمون فیلتر: هر بخش ۱۲ ردیف با چند پیمانکار، ثبت‌کننده، طبقه و وضعیت */
module.exports = M => { const T = M.tables, C = ['شرکت آرمان سازه', 'گروه برق پارس', 'تأسیسات نوین'], P = ['آقای کاوه رستمی', 'آقای آرش صدری'], F = ['طبقه ۳', 'طبقه ۵', 'طبقه ۷'], D = ['سازه', 'معماری'];
  require('./registers-seed.js')(M); let id = 60000;
  const put = (kind, title, by, o) => T.nudges.push({id: ++id, kind, title, from_name: by, to_name: '', item_id: '', date_fa: M.T0, seen: false, created_at: new Date(Date.now() - id % 100 * 36e5).toISOString(), message: JSON.stringify(Object.assign({by}, o))});
  for(let i = 0; i < 12; i++){ const c = C[i % 3], p = P[i % 2], f = F[(i >> 1) % 3], no = String(i + 1).padStart(3, '0'), d = M.addDays(M.T0, -i);
    put('گزارش HSE', 'HSE-' + no, p, {date: d, type: ['inc', 'near', 'act', 'cond'][i % 4], sev: ['low', 'high'][i % 2], ctr: c, zone: f, desc: 'تختهٔ جایگاه کار رها بود ' + no, action: i % 3 ? 'ایمن‌سازی جایگاه' : '', aSt: i % 2 ? 'done' : 'open', aDue: M.addDays(M.T0, 3)});
    put('درخواست بازرسی', 'IR-' + no, p, {no: 'IR-' + no, date: d, ctr: c, fl: f, disc: D[i % 2], act: 'آرماتوربندی سقف', st: i % 4 ? 'در انتظار بازرسی' : 'پذیرفته'});
    put('تغییر و ادعا', 'CO-' + no, p, {no: 'CO-' + no, t: i % 3 ? 'co' : 'cl', date: d, ctr: c, contract: 'قرارداد ' + c, title: 'تغییر مسیر لوله‌ها', st: i % 4 ? 'ثبت شد' : 'تأیید شد', amt: 1e9, days: 5});
    put('ماشین‌آلات', 'MC-' + no, p, {c: 'MC-' + no, n: ['تاورکرین', 'لودر', 'بالابر'][i % 3] + ' ' + no, type: ['تاورکرین', 'لودر', 'بالابر'][i % 3], owner: c, loc: f, off: i === 11});
    put('گردش انبار', 'H-' + no, p, {no: 'H-' + no, t: i % 3 ? 'out' : 'in', date: d, to: i % 3 ? P[i % 2] : '', from: i % 3 ? '' : c, lines: [{c: 'K1', q: 4}], use: {fl: f, act: 'سفت‌کاری'}});
    put('درخواست خرید', 'PR-' + no, p, {date: d, unit: ['دفتر فنی', 'اجرا'][i % 2], requester: p, items: [{d: 'میلگرد ۱۶', q: 12, u: 'تن', cc: ['CC-10', 'CC-20', 'CC-30'][i % 3], st: ['در انتظار تأیید', 'در حال خرید', 'خریداری شد'][i % 3]}]});
    put('عکس پیشرفت', 'GL-' + no, p, {files: 'https://example.com/f/site-' + (i % 9) + '.jpg?' + i + '#site-' + i + '.jpg', date: d, zone: 'لابی', fl: f, ctr: c, act: 'گچ‌کاری', ty: i % 5 ? '' : 'رندر'}); }
  put('کارکرد ماشین', 'ML-001', P[0], {no: 'ML-001', t: 'down', m: 'MC-002', date: M.addDays(M.T0, -2), note: 'نشتی روغن'}); put('کارکرد ماشین', 'ML-002', P[0], {no: 'ML-002', t: 'down', m: 'MC-004', date: M.addDays(M.T0, -1), note: 'خرابی ترمز'});
  put('کالای انبار', 'K1', P[0], {c: 'K1', n: 'سیمان تیپ ۲', u: 'کیسه', g: 'مصالح'}); };
