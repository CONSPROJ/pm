/* زنجیرهٔ مصالح و ماشین‌آلات: درخواست خرید ← ورود و بازرسی ← رسید انبار ← مصرف؛ و سررسید سرویس دستگاه. حساب خالص، بی‌صفحه و بی‌سرور. */
import {toFa, toEn} from './text.mjs';
import {moneyNum} from './money.mjs';
import {dayKey, daysSince} from './date.mjs';

/* نام کالا برای مقایسه: «میلگرد‌ ۱۶» و «میلگرد 16» یکی است */
export const matKey = s => toEn(String(s || '')).toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\s]+/g, ' ').trim();
const r3 = n => Math.round(n * 1000) / 1000;
/* ماندهٔ یک قلم خرید؛ قلمی که مقدار ندارد null */
export const prLeft = it => { const q = moneyNum(it.q); return q > 0 ? Math.max(0, r3(q - moneyNum(it.rq))) : null; };
/* قلم خرید پس از یک رسید انبار: تا همهٔ مقدار نرسیده باز می‌ماند */
export function prReceive(it, q, no, d, by){
  const all = moneyNum(it.q), rq = r3(moneyNum(it.rq) + q), part = all > 0 && rq < all, st = part ? 'خریداری شد' : 'تحویل انبار';
  return Object.assign({}, it, {st, rq, log: (it.log || []).concat([{st, d, by, n: 'رسید ' + no + ' — ' + toFa(q) + (part || rq !== q ? ' (' + toFa(rq) + ' از ' + toFa(all || rq) + ')' : '')}])});
}
/* ردیف‌های رسید انبار که از یک بار ورودی (mrc) آمده‌اند؛ رسیدهای قدیمی فقط شمارهٔ ورود را در توضیح دارند */
const lineOf = (m, l, x) => l.mr ? l.mr === x.id : !!(x.o.no && new RegExp('کنترل ورود ' + x.o.no + '(?!\\d)').test(m.note || ''));
export const mrcReceived = (x, moves) => moves.some(m => m.t === 'in' && m.lines.some(l => lineOf(m, l, x)));
/* باری که می‌شود رسید انبارش را زد: پذیرفته، مشروط، یا رسیده‌ای که بازرسی نمی‌خواهد */
export const mrcReady = (x, moves) => (x.o.st === 'acc' || x.o.st === 'cond' || (x.o.st === 'in' && !x.o.insp)) && !mrcReceived(x, moves);
/* ورودی‌ای که همین قلم خرید را آورده */
export const mrcOfPr = (x, code, it) => !!x.o.pr && matKey(x.o.pr) === matKey(code) && matKey(x.o.item) === matKey(it.d);

/* مصرف هر قلم: رسیده − موجودی. رسیده = بارهای پذیرفته + رسیدهای انباری که از هیچ باری نیامده‌اند (هر کالا یک بار).
   موجودی = عددی که دستی نوشته شده، وگرنه موجودی خود انبار (با امانت‌های بیرون). d: {mrc, moves, items, saved, stock(c), key(نام، واحد)} */
export function matUse(d){
  const G = new Map(), IT = new Map(d.items.map(i => [i.c, i])), used = new Set();
  const g = (it, u) => { const k = d.key(it, u); if(!G.has(k)) G.set(k, {k, it: String(it).trim(), u: u || '', rec: 0, n: 0, last: ''}); return G.get(k); };
  const add = (x, q, day) => { x.rec = r3(x.rec + q); x.n++; if(String(day || '') > x.last) x.last = day; };
  const L = []; d.moves.forEach(m => { if(m.t === 'in') m.lines.forEach(l => { const i = IT.get(l.c); if(i) L.push({m, l, i}); }); });
  d.mrc.forEach(x => { const o = x.o; if(['acc', 'cond', 'wh'].indexOf(o.st) === -1 || !o.item) return; const q = moneyNum(o.q); add(g(o.item, o.u), q, o.date);
    let hit = L.filter(y => lineOf(y.m, y.l, x));
    /* دادهٔ قدیمی بی‌پیوند: همان کالا از همان خرید، یا همان کالا و همان مقدار */
    if(!hit.length) hit = L.filter(y => !used.has(y.l) && !y.l.mr && matKey(y.i.n) === matKey(o.item) && ((o.pr && matKey((y.m.pr || {}).code).indexOf(matKey(o.pr)) !== -1) || (o.st === 'wh' && moneyNum(y.l.q) === q))).slice(0, 1);
    hit.forEach(y => used.add(y.l)); });
  const near = i => { const k = matKey(i.n); return Array.from(G.values()).find(x => matKey(x.it) === k && (matKey(x.u) === matKey(i.u) || !x.u || i.u === 'عدد')); };
  L.forEach(y => { if(used.has(y.l) || /^(ابزار|ایمنی)/.test(y.i.g || '')) return; add(near(y.i) || g(y.i.n, y.i.u), moneyNum(y.l.q), y.m.date); });
  d.saved.forEach(x => { if(!G.has(x.id)){ const p = x.id.split('|'); G.set(x.id, {k: x.id, it: p[0], u: p[1] || '', rec: 0, n: 0, last: ''}); } });
  const has = v => v != null && v !== '';
  return Array.from(G.values()).map(x => { const c = (d.saved.find(y => y.id === x.k) || {}).o || {}, w = d.items.filter(i => near(i) === x), auto = w.length ? r3(w.reduce((a, i) => a + d.stock(i.c), 0)) : null;
    const th = +c.th || 0, stk = has(c.stk) ? +c.stk || 0 : auto || 0, al = has(c.al) ? +c.al : 5, use = r3(x.rec - stk), p = th ? (use - th) / th * 100 : null;
    return {k: x.k, g: x, c, th, stk, auto, al, use, w: p, bad: p != null && p > al}; });
}

/* نزدیک‌ترین سررسید سرویس یک دستگاه: از هر نوع کار فقط آخرین سابقه حساب است */
export function svcNext(logs){
  const T = new Map(); logs.forEach(l => { if(l.t !== 'svc') return; const k = l.tp || 'سرویس دوره‌ای', p = T.get(k); if(!p || dayKey(l.date) >= dayKey(p.date)) T.set(k, l); });
  const d = Array.from(T.values()).map(l => l.nx).filter(Boolean).sort((a, b) => dayKey(a) < dayKey(b) ? -1 : 1)[0] || '';
  return {d, due: !d ? '' : daysSince(d) > 0 ? 'late' : daysSince(d) > -8 ? 'soon' : ''};
}
