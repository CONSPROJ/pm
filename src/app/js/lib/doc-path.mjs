/* مسیر گردش سند به شکل فهرست مرحله‌ها، برای ویرایش (docs/flow-edit.js).
   تاریخچهٔ سند دو جنس ثبت دارد: رفتن از یک وضعیت به وضعیت دیگر، و دورهای بررسی داخلی. این‌جا هر دو یک فهرست می‌شوند:
   هر مرحله {k: i داخلی · p پیمانکار · c کارفرما · d تنظیم و اصلاح · y پرداخت · z وضعیت دیگر,
   from, to, res: 'ok' تأیید · 'rej' برگشت · '' بی‌نتیجه یا در جریان, who, done, step نام دور, note, by, okBy, rj, rs}.
   pathOf تاریخچه را می‌خواند و pathLog از همان فهرست تاریخچه را از نو می‌سازد؛ ثبت‌های دیگر (موعد، پرداخت، ابلاغ) دست نمی‌خورند. */
import {faDiff, normDate} from './date.mjs';
import {toEn} from './text.mjs';

const PT_OPEN = {i: 'بررسی داخلی', p: 'بررسی پیمانکار', c: 'بررسی کارفرما'}, PT_OK = {i: 'تأیید داخلی', p: 'تأیید پیمانکار', c: 'تایید شده'}, PT_REJ = {i: 'رد داخلی', p: 'رد پیمانکار', c: 'رد کارفرما'};
const PT_DRAFT = 'در حال تنظیم', PT_PAID = 'پرداخت شده', PT_SIDE = 90;
const ptK = (M, v) => Object.keys(M).find(k => M[k] === v) || '', ptD = d => normDate(toEn(String(d || ''))) || '', ptIsEv = e => !!(e && !e.type && e.t !== 'notify' && e.to);
export const PATH_DATE = {'بررسی داخلی': 'rvISent', 'تأیید داخلی': 'rvIOk', 'بررسی پیمانکار': 'rvPSent', 'تأیید پیمانکار': 'rvPOk', 'بررسی کارفرما': 'rvCSent', 'تایید شده': 'rvCOk'};

/* L: تاریخچه (یا ثبت‌های ساخته‌شده از ستون‌ها)، rounds: دورهای بررسی داخلی. _a و _z جای ثبت ورود و پایان در L است */
export function pathOf(L, rounds){
  const S = [], add = x => { S.push(Object.assign({k: '', from: '', to: '', res: '', who: [], done: [], step: '', lvl: 0, note: '', by: '', okBy: ''}, x)); return S[S.length - 1]; };
  (L || []).forEach((e, i) => {
    if(!ptIsEv(e)) return; const d = ptD(e.date), v = String(e.to), by = e.by || ''; let k;
    if((k = ptK(PT_OPEN, v))){ add({k, from: d, by, rs: e.rs, up: e.up, _a: i}); return; }
    if((k = ptK(PT_OK, v)) || (k = ptK(PT_REJ, v))){
      const l = S[S.length - 1], x = l && l.k === k && !l.res ? l : add({k}); x.res = v === PT_OK[k] ? 'ok' : 'rej'; x.to = d; x.okBy = by; x._z = i; if(e.rj) x.rj = e.rj; return; }
    add({k: v === PT_DRAFT ? 'd' : v === PT_PAID ? 'y' : 'z', name: v, from: d, by, rs: e.rs, _a: i});
  });
  /* هر دور بررسی داخلی یک مرحله است، در همان بررسی داخلی که تاریخش به آن می‌خورد */
  const G = S.filter(x => x.k === 'i'), B = new Map();
  (rounds || []).forEach(r => { if(!(r.who || []).length && !r.from) return; const f = ptD(r.from); let g = null;
    G.forEach(x => { if(!g || (x.from && f && x.from <= f)) g = x; }); if(!g){ if(r.open || !f) return; g = add({k: 'i', from: f}); S.splice(S.indexOf(g), 1); const at = S.findIndex(x => (x.from || x.to) > f); S.splice(at < 0 ? S.length : at, 0, g); G.push(g); }
    if(!B.has(g)) B.set(g, []); B.get(g).push(r); });
  B.forEach((R, g) => { const at = S.indexOf(g), N = R.map((r, j) => { const f = ptD(r.from), last = j === R.length - 1, x = Object.assign({}, g, {from: f || (j ? '' : g.from), who: (r.who || []).slice(), done: (r.done || []).slice(), step: r.step || '', lvl: r.lvl || 0, note: r.note || '', by: j ? r.by || '' : g.by, rby: r.by || ''});
      if(!j){ x._f = x.from; x._ev = g.from; } else { delete x._a; delete x.rs; delete x.up; }
      if(!last || (!g.res && !r.open)){ x.to = ptD(r.to); x.res = last ? '' : 'ok'; if(!last){ delete x._z; delete x.rj; x.okBy = ''; } }
      return x; }); S.splice(at, 1, ...N); });
  /* بعد از برگشت، اگر دور تازه‌ای باز نشده همان بررسی‌کننده‌ها ادامه داده‌اند */
  let pv = null; S.forEach(x => { if(x.k !== 'i') return; if(!x.who.length && pv){ x.who = pv.who.slice(); x.done = pv.done; x.step = pv.step; x.lvl = pv.lvl; if(pv.res === 'rej') pv.done = []; } pv = x.who.length ? x : pv; });
  return S;
}

const ptEmits = (S, j) => { const x = S[j], n = S[j + 1]; return x.res === 'rej' || (x.res === 'ok' && (x.k !== 'i' || x._z != null || !n || n.k !== 'i')); };
const ptOpens = (S, j) => { const x = S[j], p = S[j - 1]; return !!x.from && (x.k !== 'i' || x._a != null || !p || p.k !== 'i' || ptEmits(S, j - 1)); };
/* وضعیت سند پس از این مسیر */
export function pathStatus(S){
  const x = S[S.length - 1]; if(!x) return PT_DRAFT;
  return x.k === 'd' ? PT_DRAFT : x.k === 'y' ? PT_PAID : x.k === 'z' ? x.name : x.res === 'ok' ? PT_OK[x.k] : x.res === 'rej' ? PT_REJ[x.k] : PT_OPEN[x.k];
}
/* اشکال‌هایی که جلوی ذخیره را می‌گیرد: [{j شمارهٔ مرحله, f خانه, t پیام}] */
export function pathErrors(S, today){
  const E = [], e = (j, f, t) => E.push({j, f, t}); let last = '';
  S.forEach((x, j) => { const n = S[j + 1];
    if(!x.from && (!x.res || x._z == null)) e(j, 'from', 'تاریخ شروع این مرحله خالی است.');
    if(x.res && !x.to) e(j, 'to', 'تاریخ نتیجهٔ این مرحله خالی است.');
    if(x.from && x.to && x.to < x.from) e(j, 'to', 'پایان مرحله پیش از شروع آن است.');
    if(today && (x.from > today || (x.res && x.to > today))) e(j, x.from > today ? 'from' : 'to', 'تاریخ این مرحله بعد از امروز است.');
    if(x.k === 'y' && n) e(j, 'k', 'پرداخت باید آخرین مرحله باشد.');
    const s = x.from || x.to; if(s && last && s < last) e(j, 'ord', 'شروع این مرحله پیش از مرحلهٔ قبلی است.'); if(s) last = s; });
  return E;
}
export function pathSort(S){ const D = x => x.from || x.to || ''; return S.map((x, i) => ({x, i})).sort((a, b) => (D(a.x) && D(b.x) ? D(a.x) < D(b.x) ? -1 : D(a.x) > D(b.x) ? 1 : 0 : 0) || a.i - b.i).map(o => o.x); }

/* فهرست مرحله‌ها ← {log تاریخچه، dates ستون‌های تاریخ و مدت، who و done بررسی‌کننده‌های آخرین دور، status}. L همان تاریخچهٔ ورودی pathOf */
export function pathLog(S, L, me){
  const out = [], ev = []; let prev = '', n = 0;
  const li = S.reduce((a, x, j) => x.k === 'i' && x.who.length ? j : a, -1), D = (x, d) => d === x._f && x._ev ? x._ev : d;
  const put = (o, e) => { out.push({o: o == null ? null : o, e}); return e; };
  const move = (o, to, date, by, extra) => { const src = o != null && o >= 0 ? L[o] : null, e = Object.assign({}, src || {}, {from: prev, to, date, by: by || ''}, extra || {}); Object.keys(e).forEach(k => { if(e[k] === undefined) delete e[k]; });
    if(!src || src.to !== to || ptD(src.date) !== date || (src.by || '') !== e.by) e.fix = me; prev = to; ev.push(e); put(o, e); };
  S.forEach((x, j) => {
    if(PT_OPEN[x.k]){
      if(ptOpens(S, j)) move(x._a, PT_OPEN[x.k], D(x, x.from), x.by, {rs: x.rs, up: x.up});
      if(x.k === 'i' && x.who.length){ n++; const lvl = x.lvl || (x.step ? PT_SIDE : 0), nt = x.note ? {note: x.note} : {}; const st = put(null, Object.assign({type: 'rv-start', n, date: x.from, who: x.who, by: x.by, lvl, step: x.step}, nt)); if(!st.date) out.pop();
        if(j !== li) put(null, Object.assign({type: 'rv-round', n, who: x.who, done: x.done, from: x.from, to: x.to, days: x.from && x.to ? faDiff(x.from, x.to) : null, by: x.rby || me, lvl, step: x.step}, nt)); }
      if(ptEmits(S, j)) move(x._z, (x.res === 'ok' ? PT_OK : PT_REJ)[x.k], x.to, x.okBy, {rj: x.res === 'rej' ? x.rj : undefined});
    }else move(x._a, x.k === 'd' ? PT_DRAFT : x.k === 'y' ? PT_PAID : x.name, x.from, x.by, {rs: x.rs});
  });
  /* ثبت‌های دیگر (موعد، پرداخت، ابلاغ، صف تأیید) سر جای خودشان: بعد از آخرین ثبتی که پیش از آن‌ها بوده */
  const rest = new Map(); (L || []).forEach((e, i) => { if(!e || ptIsEv(e) || e.type === 'rv-start' || e.type === 'rv-round') return;
    let at = -1; out.forEach((x, q) => { if(x.o != null && x.o < i) at = q; }); while(at >= 0 && out[at + 1] && /^rv-(start|round)$/.test(out[at + 1].e.type || '')) at++;
    if(!rest.has(at)) rest.set(at, []); rest.get(at).push(e); });
  const log = (rest.get(-1) || []).slice(); out.forEach((x, q) => { log.push(x.e); (rest.get(q) || []).forEach(e => log.push(e)); });
  /* ستون تاریخ هر مرحله: نخستین ورود بعد از آخرین برگشت */
  const ORDER = [PT_DRAFT, 'بررسی داخلی', 'تأیید داخلی', 'بررسی پیمانکار', 'تأیید پیمانکار', 'بررسی کارفرما', 'تایید شده', PT_PAID], col = {}; let lastAt = -1;
  ev.forEach(e => { const r = ptK(PT_REJ, e.to), at = ORDER.indexOf(r ? PT_OPEN[r] : e.to), keepP = e.up === 'p';
    if(at !== -1 && at < lastAt) ORDER.slice(at + 1).forEach(s => { if(!(keepP && /پیمانکار/.test(s))) delete col[s]; }); if(at !== -1) lastAt = at; if(!col[e.to]) col[e.to] = e.date; });
  const dates = {}; Object.keys(PATH_DATE).forEach(s => { dates[PATH_DATE[s]] = col[s] || ''; });
  const span = (a, b) => { const d = a && b ? faDiff(a, b) : null; return d != null && d >= 0 ? d : ''; };
  dates.rvIDays = span(dates.rvISent, dates.rvIOk); dates.rvPDays = span(dates.rvPSent, dates.rvPOk); dates.rvCDays = span(dates.rvCSent, dates.rvCOk);
  dates.rvTotalDays = span(dates.rvISent || dates.rvPSent || dates.rvCSent, dates.rvCOk || dates.rvPOk || dates.rvIOk);
  const c = S[li];
  return {log, dates, who: c ? c.who : [], done: c ? c.done : [], cur: li === S.length - 1 && c ? !c.res : false, status: pathStatus(S)};
}
