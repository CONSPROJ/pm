/* دادهٔ نمونهٔ پیام‌ها: گفت‌وگوی عمومی، گروه با عکس و سند، گفت‌وگوی دونفره با پرسش بی‌پاسخ، و نظرهای یک صورت وضعیت و یک کار */
module.exports = M => {
  const T = M.tables, ME = 'آقای کاوه رستمی', A = 'آقای بهرام نیک‌پور', B = 'آقای یزدانی', F = 'آقای فرهادی', R = 'آقای آرش صدری', S = '\u00a6', P = 'گفت‌وگوی عمومی', at = h => new Date(Date.now() - h * 36e5).toISOString();
  const st = T.statements.find(r => r.review === 'بررسی داخلی'), tk = T.tasks.filter(t => JSON.stringify(t).includes(ME) && !t.done)[1]; let id = 8000;
  const W = (from, to, h, message, o) => { T.nudges.push(Object.assign({id: ++id, date_fa: M.T0, created_at: at(h), from_name: from, to_name: to, kind: 'پیام', item_id: '', title: '', message, seen: from === ME || h > 20}, o)); return id; };
  const C = (from, to, h, k, r, message, parent) => W(from, to, h, message, {kind: 'کامنت', item_id: String(r.id), title: [k, parent || '', r.title || r.contract_name || ''].join(S)});
  const G = (i, n, m, by, x) => T.lists.push({kind: 'گروه گفت‌وگو', value: i + S + JSON.stringify(Object.assign({n, m, by, at: at(200)}, x))});
  G('g1', 'سازه و بتن', [ME, A, B, F], ME, {ic: 'cube', h: 'gold', d: 'هماهنگی سقف‌ها و بتن‌ریزی'}); G('g2', 'تأسیسات طبقهٔ ۳', [ME, R, F], R, {});
  const img = n => 'https://example.com/f/site-' + n + '.jpg#site-' + n + '.jpg', ref = '⟦ref:statement:' + st.id + ':' + st.contract_name + '⟧';
  W(A, 'گروه:g1', 50, '⟦ev:new:⟧'); W(A, 'گروه:g1', 27, 'فردا ساعت ۷ پمپ بتن می‌رسد. لطفاً تا آن موقع آرماتور سقف تحویل شده باشد.'); W(F, 'گروه:g1', 26.6, 'تحویل شد. عکس‌ها را گذاشتم.\n' + [1, 2, 3, 4, 5].map(img).join('\n'));
  const q = W(B, 'گروه:g1', 3, '@' + ME + ' بتن سقف ۷ را برای فردا صبح رزرو کنم؟'); W(ME, 'گروه:g1', 2.6, '⟦re:' + q + ':' + B + ':بتن سقف ۷ را برای فردا صبح رزرو کنم؟⟧\nبله، ۴۲ مترمکعب. صورت وضعیت را هم ببینید.\n' + ref); W(B, 'گروه:g1', .4, 'https://example.com/f/voice-17000-24s.m4a#voice-17000-24s.m4a'); W(B, 'گروه:g1', .35, 'این هم نقشه\nhttps://example.com/f/plan-A-301.dwg#plan-A-301.dwg');
  W(R, 'گروه:g2', 30, 'تست رایزر سه‌شنبه است.'); W(F, P, 72, 'جلسهٔ هماهنگی شنبه ساعت ۱۰ در دفتر کارگاه'); W(A, P, 6, 'گزارش روزانه را تا ساعت ۱۸ ثبت کنید.');
  W(ME, A, 29, 'سلام، متره اصلاح شد؟'); W(A, ME, 28, 'بله، با نقشهٔ ویرایش ۲ اصلاح کردم.'); W(A, ME, 1, 'صورت وضعیت را امروز تأیید می‌کنید؟'); W(ME, R, 48, '👍'); W(R, ME, 90, 'فهرست خرید را فرستادم.');
  const c = C(A, ME, 25, 'statement', st, 'متره را با نقشهٔ ویرایش ۲ اصلاح کردم. حجم سقف ۶ الان ۴۲ مترمکعب است.'); C(ME, A, 24, 'statement', st, 'کسورات بیمه هم حساب شده؟', c); C(A, ME, 5, 'statement', st, 'بله، ردیف ۴ را ببینید.\n' + img(3), c); C(F, ME, 7, 'task', tk, 'داربست این قسمت فردا جمع می‌شود؟');
  T.nudges.push({id: ++id, date_fa: M.T0, created_at: at(4), from_name: F, to_name: A, kind: 'واکنش', item_id: String(c), title: 'REACT', message: 'like', seen: true});
  return {ME, A, B, F, R, P, st, tk, c, q};
};
