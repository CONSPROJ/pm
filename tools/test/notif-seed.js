/* دادهٔ نمونهٔ اعلان‌ها: سند برای تأیید، پرسش، یادآوری، نام بردن در نظر، کار تمام‌شده، گزارش نرسیده، رخداد ایمنی و عکس کارگاه */
module.exports = M => {
  const T = M.tables, ME = 'آقای کاوه رستمی', A = 'آقای بهرام نیک‌پور', B = 'آقای یزدانی', F = 'آقای فرهادی', S = '\u00a6', d = n => M.addDays(M.T0, -n), at = h => new Date(Date.now() - h * 36e5).toISOString();
  const st = T.statements.find(r => r.review === 'بررسی داخلی'); Object.assign(st, {reviewers: ME + '|' + F, reviewers_done: ''});
  const tk = T.tasks.filter(t => JSON.stringify(t).includes(ME) && !t.done), W = (id, o) => T.nudges.push(Object.assign({id, date_fa: M.T0, created_at: at(2), to_name: ME, item_id: '', title: '', seen: false}, o));
  W(7001, {from_name: A, kind: 'statement', item_id: String(st.id), title: st.contract_name + '، صورت وضعیت ' + st.number, message: 'بررسی داخلی این مورد را به شما سپرد', created_at: at(.4)});
  W(7002, {from_name: B, kind: 'task', item_id: String(tk[0].id), title: tk[0].title, message: 'بتن سقف ۷ را برای فردا صبح رزرو کنم؟', created_at: at(.9)});
  W(7003, {from_name: F, kind: 'task', item_id: String(tk[1].id), title: tk[1].title, message: 'لطفاً تا آخر وقت نتیجهٔ بازدید امروز را با عکس بفرستید تا در گزارش هفتگی برای کارفرما بیاید؛ نسخهٔ قبلی عکس نداشت و دوباره برگشت خورد.'});
  W(7004, {from_name: A, kind: 'نام‌بردن', item_id: String(tk[2].id), title: 'task' + S + tk[2].title, message: 'در نظرات شما را تگ کرد: کد ارتفاعی پلهٔ شرقی را چک کنید', created_at: at(3)});
  W(7005, {from_name: B, kind: 'تکمیل', item_id: String(tk[3].id), title: tk[3].title, message: 'این فعالیت تمام شد', created_at: at(5)});
  W(7006, {from_name: F, kind: 'تکمیل', item_id: String(tk[4].id), title: tk[4].title, message: 'این فعالیت تمام شد', created_at: at(26), seen: true});
  W(7007, {from_name: 'آقای آرش صدری', kind: 'ایمنی', item_id: 'HSE-0042', title: 'گزارش ایمنی', message: 'شبه‌حادثه · شدید · طبقه ۷ · داربست البرز\nتختهٔ جایگاه کار رها بود', created_at: at(1.5)});
  T.activities.slice(0, 3).forEach((r, i) => { r.date_fa = d(i ? 1 : 0); r.photos = [1, 2, 3, 4, 5].slice(0, 5 - i).map(n => 'https://example.com/f/site-' + n + '.jpg#site-' + n + '.jpg').join('\n'); });
  T.lists.push({kind: 'عکس فعالیت', value: tk[1].id + '~p1' + S + JSON.stringify({f: 'https://example.com/f/site-7.jpg#site-7.jpg', d: d(0), by: F})}, {kind: 'عکس فعالیت', value: tk[1].id + '~p2' + S + JSON.stringify({f: 'https://example.com/f/site-8.jpg#site-8.jpg', d: d(0), by: F})});
  return {ME, A, B, F, st, tk};
};
