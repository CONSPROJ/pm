/* دسترسی سمت‌محور: درجهٔ هر سمت در هر بخش و بالادست و پایین‌دست هر بخش.
   ورودی‌ها داده‌اند: map نگاشت «اجازه → بخش:درجه» (یا base)؛ pos فهرست سمت‌ها [{n, up, mu:{بخش: بالادست}, ms:[بخش]}].
   up بالادست کلی چارت است؛ mu بالادست جدا برای یک بخش ('' = رأس همان بخش)؛ ms بخش‌هایی که اجازهٔ آن سمت در آن‌ها صریح تنظیم شده. */

/* بخش و درجهٔ یک اجازه: {m, n}؛ اجازهٔ پایه یا ناشناخته: null */
export function capSec(map, k){ const c = map[k]; if(!c || c === 'base') return null; const i = c.indexOf(':'); return {m: c.slice(0, i), n: +c.slice(i + 1)}; }
/* اجازه‌های یک بخش از درجهٔ کم به زیاد: [[کلید, درجه]] */
export function secCaps(map, m){ return Object.keys(map).map(k => [k, capSec(map, k)]).filter(([, c]) => c && c.m === m).map(([k, c]) => [k, c.n]).sort((a, b) => a[1] - b[1]); }
export function capsUpTo(caps, d){ return caps.filter(([, n]) => n <= d).map(([k]) => k); }
/* تغییر درجهٔ بخش: اجازه‌های تا همان درجه؛ اجازهٔ جدا (درجهٔ ۴، مثل اسناد محرمانه) دست نمی‌خورد، مگر بخش «ندارد» شود */
export function capsAt(caps, d, has){ return caps.filter(([k, n]) => n <= d || (d > 0 && n > 3 && has(k))).map(([k]) => k); }
/* درجهٔ یک مجموعه اجازه در بخش: d بالاترین درجه‌ای که کامل است؛ x یعنی با هیچ درجه‌ای برابر نیست (سفارشی) */
export function secDegree(all, has){
  const caps = all.filter(([, n]) => n <= 3);
  let d = 0; for(let i = 1; i <= 3; i++){ if(caps.some(([k, n]) => n <= i && !has(k))) break; if(caps.some(([, n]) => n === i)) d = i; }
  const on = caps.filter(([k]) => has(k)).length;
  return {d, on, of: caps.length, x: on !== capsUpTo(caps, d).length};
}

/* ---- بالادست و پایین‌دست ---- */
export function posIndex(pos){ const m = new Map(); pos.forEach(p => { if(p && p.n && !m.has(p.n)) m.set(p.n, p); }); return m; }
const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
/* بالادست جدای این بخش: نام، '' (رأس) یا null (مثل چارت). بالادستی که دیگر وجود ندارد نادیده گرفته می‌شود */
export function upSet(ix, n, m){ const p = ix.get(n); if(!p || !m || !own(p.mu, m)) return null; const u = p.mu[m] || ''; return !u || ix.has(u) ? u : null; }
export function secUp(ix, n, m){ const s = upSet(ix, n, m); if(s != null) return s; const u = (ix.get(n) || {}).up || ''; return ix.has(u) ? u : ''; }
/* زنجیرهٔ بالادست‌ها از نزدیک به دور (حلقه بی‌خطر) */
export function upChain(ix, n, m){ const out = [], seen = new Set([n]); let u = secUp(ix, n, m); while(u && !seen.has(u)){ out.push(u); seen.add(u); u = secUp(ix, u, m); } return out; }
/* همهٔ پایین‌دست‌های هر سمت در یک بخش: Map نام → [نام‌ها] */
export function downMap(ix, m){
  const kids = new Map(), out = new Map();
  ix.forEach((_, n) => { const u = secUp(ix, n, m); if(u){ if(!kids.has(u)) kids.set(u, []); kids.get(u).push(n); } });
  const walk = (r, L, seen) => (kids.get(r) || []).forEach(c => { if(seen.has(c)) return; seen.add(c); L.push(c); walk(c, L, seen); });
  ix.forEach((_, n) => { const L = []; walk(n, L, new Set([n])); out.set(n, L); });
  return out;
}
/* آیا گذاشتن up بالای n حلقه می‌سازد؟ */
export function upLoops(ix, n, up, m){ return !!up && (up === n || upChain(ix, up, m).indexOf(n) !== -1); }
/* a بالادست b است و این رابطه برای همین بخش جدا تعیین شده (رابطهٔ عادی چارت این‌جا حساب نمی‌شود) */
export function secAbove(ix, a, b, m){ const seen = new Set([b]); let c = b, ex = false; while(c){ if(upSet(ix, c, m) != null) ex = true; c = secUp(ix, c, m); if(!c || seen.has(c)) return false; seen.add(c); if(c === a) return ex; } return false; }

/* ---- فهرست سمت‌های هر اجازه ---- */
export function posIsSet(ix, n, m){ const p = ix.get(n); return !!(m && p && Array.isArray(p.ms) && p.ms.indexOf(m) !== -1); }
/* نامی از فهرست R که به سمت rl می‌خورد. سمتی که در این بخش تنظیم شده فقط با نام کامل خودش؛
   بقیه مثل قبل با بخشی از نام («دفتر فنی» ← «دفتر فنی پروژه»)، ولی نام سمتِ تنظیم‌شده به سمت‌های هم‌نام سرایت نمی‌کند */
export function roleHit(ix, rl, R, m){
  if(posIsSet(ix, rl, m)) return R.indexOf(rl) !== -1 ? rl : '';
  return R.find(r => r && rl.indexOf(r) !== -1 && (r === rl || !posIsSet(ix, r, m))) || '';
}
/* تغییر فهرست‌ها وقتی اجازه‌های سمت n در بخش m دقیقاً want شود: [[کلید, فهرست تازه]] فقط برای کلیدهای تغییرکرده.
   اگر این تغییر اجازه‌ای را از سمت هم‌نام دیگری بگیرد، نام آن سمت صریح به فهرست می‌آید تا کسی ناخواسته چیزی از دست ندهد. */
export function planLists(ix, n, m, caps, want, listOf){
  const p = ix.get(n) || {n}, nx = new Map(ix), out = [], W = new Set(want);
  nx.set(n, Object.assign({}, p, {ms: Array.from(new Set((p.ms || []).concat(m)))}));
  caps.forEach(([k]) => {
    const old = listOf(k), L = old.filter(r => r !== n); if(W.has(k)) L.push(n);
    ix.forEach((_, y) => { if(y !== n && roleHit(ix, y, old, m) && !roleHit(nx, y, L, m)) L.push(y); });
    if(L.length !== old.length || L.some(r => old.indexOf(r) === -1)) out.push([k, L]);
  });
  return out;
}
