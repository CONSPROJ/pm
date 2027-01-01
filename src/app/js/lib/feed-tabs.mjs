/* اعلان‌ها: هر مورد در کدام زبانه و کدام بخش می‌آید. بی‌مرورگر، آزمونش در tools/test/unit.js
   «کار من» کاری است که تا انجام نشود می‌ماند؛ «خبرها» فقط برای اطلاع است؛ «پروژه» کارهای عقب‌ماندهٔ دیگران.
   x: همان موردهای buildFeed (notifications/feed-build.js) */
const DOC = ['statement', 'contract', 'design', 'letter'], talk = x => x.cat === 'nudge' || x.cat === 'mention' || (x.cat === 'comment' && x.tag);
export const nfKind = x => String((x.goto && x.goto.kind) || '');
export function nfTab(x){
  if(x.dcat === 'critical') return 'pj';
  if(x.cat === 'due' || x.cat === 'missing') return 'me';
  if(x.hse) return x.level === 'hot' && !x.seen ? 'me' : 'news';
  return talk(x) && (x.asg || !x.seen) ? 'me' : 'news';
}
/* بخش‌های «کار من»: آنچه پاسخ یا امضا می‌خواهد، کار اجرایی، بند صورتجلسه، گزارش نرسیدهٔ دیگران */
export function nfSec(x){
  if(x.cat === 'missing') return x.forMe ? 'ask' : 'rep';
  if(x.cat !== 'due' || x.asg || DOC.includes(nfKind(x))) return 'ask';
  return nfKind(x) === 'minute' ? 'minute' : 'exec';
}
/* چند رویداد یک سند یک ردیف است؛ آن که کار می‌خواهد سر ردیف می‌ماند. key(x) خالی یعنی جدا بماند */
export function nfGroup(L, key){
  const rk = x => x.asg ? 0 : x.cat === 'due' ? 2 : 1, M = new Map(), out = [];
  L.forEach(x => { const k = key(x); if(!k) return out.push([x]); const g = M.get(k); if(g) g.push(x); else{ const n = [x]; M.set(k, n); out.push(n); } });
  return out.map(g => { const s = g.map((x, i) => [x, i]).sort((a, b) => rk(a[0]) - rk(b[0]) || a[1] - b[1]).map(y => y[0]); return {x: s[0], more: s.slice(1)}; });
}
/* گزارش‌های نرسیدهٔ یک روز یک ردیف است */
export function nfMissing(L){
  const M = new Map(); L.forEach(x => { const d = String((x.goto && x.goto.id) || ''); if(!M.has(d)) M.set(d, []); M.get(d).push(x); });
  return Array.from(M, ([d, v]) => ({d, L: v})).sort((a, b) => a.d < b.d ? 1 : -1);
}
/* ترتیب: تازه‌ها، بعد فوری‌تر، بعد دیرشده‌تر، بعد تازه‌تر */
export const nfOrder = (od, at) => (a, b) => (a.seen ? 1 : 0) - (b.seen ? 1 : 0) || (a.level === 'hot' ? 0 : 1) - (b.level === 'hot' ? 0 : 1) || od(b) - od(a) || at(b) - at(a);
/* پیامی که جواب بله یا نه می‌خواهد */
export const nfAsks = s => /[؟?]\s*$/.test(String(s || '').trim());
export const nfAll = n => n === 2 ? 'هر دو' : n === 3 ? 'هر سه' : n === 4 ? 'هر چهار نفر' : 'همه';
