/* تاریخچهٔ کوتاه تغییر یک رکورد (مثل مشخصات پروژه) داخل خودش: چه کسی، چه زمانی، کدام خانه از چه به چه؛ تازه‌ترین اول */
const full = v => v == null ? '' : Array.isArray(v) ? v.join('، ') : String(v);
const cut = s => s.length > 60 ? s.slice(0, 58) + '…' : s;
/* keys: نام خانه یا [نام، تابع متن]. چیزی عوض نشده باشد همان تاریخچهٔ قبلی برمی‌گردد؛ رکورد تازه با تغییر خالی شروع می‌شود */
export function logChange(old, nw, keys, who, at, keep){
  const H = (old && Array.isArray(old.hist) && old.hist) || [], c = [];
  if(old) keys.forEach(k => { const [n, f] = Array.isArray(k) ? k : [k, o => o[k]], a = full(f(old)), b = full(f(nw)); if(a !== b) c.push([n, cut(a), cut(b)]); });
  return old && !c.length ? H : [{t: at, w: who, c}].concat(H).slice(0, keep || 20);
}
