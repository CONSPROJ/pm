/* هستهٔ گفت‌وگو، بی‌مرورگر: نشانه‌های داخل متن، پرسش‌های بی‌پاسخ، گروه و پیشنهادهایش. آزمون در tools/test/unit.js
   هر پیام یک متن است؛ خط‌های نشانه‌دار در خود متن می‌نشینند تا هیچ ستونی لازم نباشد:
     ⟦re:شناسه:فرستنده:متن⟧ نقل‌قول، خط اول    ⟦fw:نام⟧ فرستاده‌شده از پیام یک نفر    ⟦ev:کار:نام‌ها⟧ رویداد گروه، تنها خط پیام */
const clean = (s, n) => String(s || '').replace(/[⟦⟧\n]/g, ' ').slice(0, n);
export const chtReTok = (id, from, t) => '⟦re:' + String(id).replace(/[:⟧\n]/g, '') + ':' + clean(from, 80).replace(/:/g, ' ') + ':' + clean(t, 90) + '⟧';
export const chtFwTok = from => '⟦fw:' + clean(from, 80) + '⟧';
export const chtEvTok = (k, names) => '⟦ev:' + k + ':' + (names || []).map(n => clean(n, 80).replace(/[|]/g, ' ')).join('|') + '⟧';
/* متن خام → {re, fw, ev, s}؛ s متن بی‌نشانه */
export function chtParse(msg){
  let re = null, fw = '', ev = null;
  const s = String(msg || '').replace(/^⟦re:([^:⟧]*):([^:⟧]*):([^⟧]*)⟧\n?/m, (m, id, f, t) => { re = {id, f, t}; return ''; })
    .replace(/^⟦fw:([^⟧]*)⟧\n?/m, (m, f) => { fw = f; return ''; })
    .replace(/^⟦ev:([a-z]+):([^⟧]*)⟧\n?/, (m, k, L) => { ev = {k, L: L ? L.split('|') : []}; return ''; });
  return {re, fw, ev, s};
}
/* جملهٔ رویداد گروه؛ who نام کوتاه کسی که انجامش داده */
export function chtEvText(ev, who, sh){
  const f = sh || (x => x), L = ev.L.map(f), nm = L.length > 3 ? L.slice(0, 2).join('، ') + ' و ' + (L.length - 2) + ' نفر دیگر' : L.length > 1 ? L.slice(0, -1).join('، ') + ' و ' + L[L.length - 1] : L[0] || '';
  return {new: who + ' گروه را ساخت', add: who + '، ' + nm + ' را اضافه کرد', del: who + '، ' + nm + ' را از گروه برداشت', name: who + ' نام گروه را «' + nm + '» گذاشت', pic: who + (ev.L.length ? ' عکس گروه را برداشت' : ' عکس گروه را عوض کرد'), own: who + ' ادارهٔ گروه را به ' + nm + ' سپرد'}[ev.k] || '';
}
export const chtAsks = s => /[؟?][\s.!)»]*$/.test(String(s || '').trim());
/* گفت‌وگویی منتظر پاسخ من است: در چند روز اخیر کسی از من پرسیده یا نامم را برده و بعد از آن چیزی ننوشته‌ام.
   L از کهنه به تازه: {me نوشتهٔ من، at نام من برده شده، q پرسش، t زمان}؛ direct یعنی گفت‌وگوی دونفره (هر پرسش از من است) */
export function chtWaits(L, direct, now, days){
  for(let i = L.length - 1; i >= 0; i--){ const x = L[i]; if(x.me || now - x.t > (days || 14) * 864e5) return false; if(x.at || (direct && x.q)) return true; }
  return false;
}
/* ====== دیده شدن ======
   نشان خواندن هر نفر: یک ردیف کوچک {گفت‌وگو: زمان}؛ زمان به ثانیه و مبنای ۳۶ تا ردیف کوتاه بماند. فقط max گفت‌وگوی تازه‌تر می‌ماند. */
export const chtMarkPack = (M, max) => Object.fromEntries(Object.entries(M).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, max || 40).map(([k, t]) => [k.replace(/^گروه:/, 'g:').replace(/^مورد:/, 'i:').replace(/^گفت‌وگوی عمومی$/, 'p'), Math.ceil(t / 1000).toString(36)]));
export const chtMarkOpen = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k === 'p' ? 'گفت‌وگوی عمومی' : k.replace(/^g:/, 'گروه:').replace(/^i:/, 'مورد:'), (parseInt(v, 36) || 0) * 1000]).filter(x => x[1]));
/* چه کسانی یک پیام را دیده‌اند. who نام‌ها، mark(n) آخرین زمان خواندن، said(n) آخرین نوشته‌اش در همان گفت‌وگو (کسی که بعد از پیام نوشته، آن را دیده).
   next زمان پیام بعدی است: اگر نشان خواندن بعد از آن باشد، زمان دیدن همین پیام معلوم نیست و نوشته نمی‌شود */
export function chtSeenBy(t, next, who, mark, said){
  const on = [], off = []; who.forEach(n => { const m = mark(n) || 0, s = said(n) || 0; if(m >= t) on.push({n, t: next && m >= next ? 0 : m}); else if(s > t) on.push({n, t: 0}); else off.push(n); });
  return {on: on.sort((a, b) => b.t - a.t), off};
}
/* فهرست بلند شناسه‌ها در چند ردیف کوتاه: هر تکه n تا */
export const chtChunks = (L, n) => { const o = []; for(let i = 0; i < L.length; i += n) o.push(L.slice(i, i + n)); return o; };
/* نشان پیشنهادی گروه از روی نامش */
const IC = [['drafting', /معمار|نقشه|طراح/], ['blueprint', /سازه|محاسب/], ['cube', /بتن|میلگرد|آرماتور/], ['wrench', /تأسیسات|تاسیسات|مکانیک|لوله/], ['gear', /برق|آسانسور|ماشین|تجهیز/], ['package', /خرید|انبار|تدارک|کالا/], ['money', /مالی|حساب|قرارداد|پرداخت/], ['shield-check', /ایمنی|hse/i], ['clipboard-check', /کیفیت|بازرس|کنترل/], ['truck', /حمل|ترابری|نخاله/], ['briefcase', /مدیر|کارفرما|جلسه/], ['house', /واحد|مالک|نازک|نما/]];
export const GRP_ICONS = ['users-three', 'buildings'].concat(IC.map(x => x[0]));
export const GRP_HUES = ['teal', 'blue', 'violet', 'green', 'gold', 'clay', 'rose', 'slate'];
export const grpIcon = n => (IC.find(x => x[1].test(String(n || ''))) || ['users-three'])[0];
export const grpHue = n => GRP_HUES[[...String(n || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % GRP_HUES.length];
/* همان آدم‌ها، بی‌ترتیب؟ key نام را به کلید می‌برد */
export const grpSame = (a, b, key) => { const A = new Set(a.map(key)), B = new Set(b.map(key)); return A.size === B.size && Array.from(A).every(x => B.has(x)); };
/* فرق دو فهرست عضو: {add, del} */
export const grpDiff = (a, b, key) => { const A = new Set(a.map(key)), B = new Set(b.map(key)); return {add: b.filter(x => !A.has(key(x))), del: a.filter(x => !B.has(key(x)))}; };
/* انتخاب سریع اعضا: دسته‌هایی که دست‌کم دو نفر دارند، پرنفرها اول. of(n) نام دسته‌های هر نفر */
export function grpQuick(names, of, max){
  const M = new Map(); names.forEach(n => of(n).forEach(g => { if(!g) return; if(!M.has(g)) M.set(g, []); M.get(g).push(n); }));
  return Array.from(M, ([t, L]) => ({t, L})).filter(x => x.L.length > 1 && x.L.length < names.length).sort((a, b) => b.L.length - a.L.length || a.t.localeCompare(b.t, 'fa')).slice(0, max || 8);
}
