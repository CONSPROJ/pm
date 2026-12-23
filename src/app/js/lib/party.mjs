/* نقش هر طرف بیرونی در پروژه (کارفرما، مشاور، پیمانکار، مالک).
   «نقش» فقط یک انتخاب آماده است که همان قانون‌های پروژه را پر می‌کند؛ هر کدام بعداً جدا هم تغییر می‌کند:
     coCaps.نوع   اجازه‌ها           coScope.نوع  'all' یعنی کل پروژه؛ خالی یعنی فقط سهم تیم خودش
     docVis.سند.نوع  دید هر سند      docNew.سند.نوع  فرستادن هر سند      coDraft.نوع  نقشه‌های در حال بررسی
   بی‌تنظیم (std) یعنی پیش‌فرض سامانه. همین قانون‌ها روی سرور: doc_visibility.sql و party_access.sql */

/* [کلید، نام، توضیح، درجهٔ همهٔ بخش‌ها، استثنای بخش‌ها، کل پروژه؟، فرستادنی‌ها] */
export const PARTY_ROLES = [
  {k: 'lead', t: 'راهبر پروژه', d: 'همه‌چیز را می‌بیند و مدیریت می‌کند، مثل تیم اصلی', lv: 3, ex: {admin: 2}, all: true},
  {k: 'partner', t: 'شریک مدیریت', d: 'همهٔ پروژه را می‌بیند و ثبت می‌کند؛ تأیید نهایی با راهبر است', lv: 2, ex: {admin: 0}, all: true},
  {k: 'watch', t: 'ناظر', d: 'همهٔ پروژه را می‌بیند ولی چیزی ثبت نمی‌کند', lv: 1, ex: {admin: 0}, all: true},
  {k: 'std', t: 'همکار', d: 'فقط کارها و اسناد تیم خودش (پیش‌فرض سامانه)'},
  {k: 'min', t: 'محدود', d: 'فقط کارهای سپرده‌شده و نامه‌های خودش', lv: 0, ex: {tasks: 1, docs: 1}, all: false, send: ['letter']}];

export function partyRoleOf(k){ return PARTY_ROLES.find(r => r.k === k) || null; }
/* درجهٔ یک بخش در این نقش؛ نقش پیش‌فرض: null */
export function partyDeg(r, m){ return !r || r.lv == null ? null : r.ex && m in r.ex ? r.ex[m] : r.lv; }
/* اجازه‌های یک نقش: پایه‌ها و هر بخش تا درجهٔ خودش. known اجازه‌هایی که سامانه می‌شناسد، base اجازه‌های پایهٔ طرف‌ها */
export function partyCaps(r, map, mods, known, base){
  if(!r || r.lv == null) return null; const S = new Set(base);
  known.forEach(k => { const c = map[k], i = c ? c.indexOf(':') : -1; if(i < 0) return; const m = c.slice(0, i); if(mods.indexOf(m) !== -1 && +c.slice(i + 1) <= partyDeg(r, m)) S.add(k); });
  return known.filter(k => S.has(k));
}
/* قانون‌هایی که با انتخاب نقش r برای نوع t نوشته می‌شود. def(k) مقدار پیش‌فرض برنامه؛ sys(k) پیش‌فرض همهٔ پروژه‌ها.
   مقدارِ برابر پیش‌فرض برداشته می‌شود (null)، مگر پیش‌فرض همهٔ پروژه‌ها چیز دیگری باشد */
export function partyPatch(r, t, caps, docs, def, sys){
  const o = {}, put = (k, v) => { const d = def(k); if(v == null) v = d; o[k] = v === d && !sys(k) ? null : v; };
  put('coCaps.' + t, caps ? caps.join(',') : null); put('coScope.' + t, r.all ? 'all' : 'own'); put('coDraft.' + t, null);
  docs.forEach(k => { put('docVis.' + k + '.' + t, null); put('docNew.' + k + '.' + t, r.send ? (r.send.indexOf(k) !== -1 ? '1' : '0') : null); });
  return o;
}
/* قانون‌های فعلی با کدام نقش برابر است (اجازهٔ اسناد محرمانه جدا از نقش است و شمرده نمی‌شود)؛ '' یعنی سفارشی. rule(k) مقدار مؤثر (پروژه، بعد پیش‌فرض همهٔ پروژه‌ها، وگرنه خالی) */
export function partyMatch(rule, def, patchOf){
  const norm = (k, v) => { v = String(v == null || v === '' ? def(k) : v); return k.indexOf('coCaps.') === 0 ? v.split(',').filter(x => x && x !== 'doc.secret').sort().join(',') : v; };
  const hit = PARTY_ROLES.find(r => { const P = patchOf(r); return Object.keys(P).every(k => norm(k, rule(k)) === norm(k, P[k])); });
  return hit ? hit.k : '';
}
/* مقدار یک قانون برای ذخیره: برابر پیش‌فرض یعنی برداشته شود، مگر پیش‌فرض همهٔ پروژه‌ها چیز دیگری باشد */
export function ruleOrNull(v, d, sys){ return v == null || (v === d && !sys) ? null : v; }
