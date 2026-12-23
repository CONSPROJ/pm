/* یک فهرست از همهٔ چیزهای باز کارگاه (مانع، ایراد تحویل، ایراد و ایمنی روی نقشه، NCR، اقدام HSE).
   هر ردیف: {k: نوع, id, t: شرح, ctr, fl, date, due, st: 'open' | 'fixed', hot} */

/* روزهای گذشته از مهلت؛ تأییدنشده‌ها (fixed) دیرکرد مسئول نیستند. ago(تاریخ) = روز از آن تاریخ تا امروز */
export const issLate = (x, ago) => { const n = x.due && x.st !== 'fixed' ? ago(x.due) : 0; return n > 0 ? n : 0; };
/* ترتیب: دیرکرد بیشتر، فوری، باز پیش از منتظر تأیید، سپس قدیمی‌تر */
export function issSort(L, ago){
  const age = x => (x.date && ago(x.date)) || 0;
  return L.slice().sort((a, b) => issLate(b, ago) - issLate(a, ago) || (b.hot ? 1 : 0) - (a.hot ? 1 : 0) || (a.st === 'fixed' ? 1 : 0) - (b.st === 'fixed' ? 1 : 0) || age(b) - age(a));
}
export function issStats(L, ago){
  const by = {}; L.forEach(x => { by[x.k] = (by[x.k] || 0) + 1; });
  return {n: L.length, late: L.filter(x => issLate(x, ago)).length, fixed: L.filter(x => x.st === 'fixed').length, by};
}
/* علت «تأخیر» از نوع مانع */
export const issDelayCause = kind => ({'طراحی': 'تأخیر نقشه یا پاسخ فنی', 'متریال': 'تأمین مصالح', 'پیمانکار': 'پیمانکار'})[String(kind || '').trim()] || 'سایر';
/* کد یک گزارش در عنوان کسرهای ثبت‌شده آمده؟ (HSE-0001 با HSE-00011 یکی نیست) */
export const issUsed = (code, titles) => !!code && titles.some(t => String(t || '').split(/[^A-Za-z0-9-]+/).includes(code));
