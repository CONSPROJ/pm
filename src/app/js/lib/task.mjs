/* فعالیت: نام ستون‌ها (T)، وضعیت، موعد، نوع مانع و پیش‌نیازها */
import {toEn} from './text.mjs';
import {faAddDays, faDateOf, faToDate} from './date.mjs';
import {pick} from './row.mjs';

export const T = {
  by:['ابلاغ‌کننده','created_by'],
  approved:['تأیید شده','approved'],
  title:['عنوان فعالیت','عنوان','فعالیت'],
  m1:['مسئول 1','مسئول ۱','مسئول1'],
  m2:['مسئول 2','مسئول ۲','مسئول2'],
  side:['طرف عملیات','طرف'],
  bkind:['نوع مانع'],
  pos:['موقعیت','محل'],
  floor:['طبقه'],
  cat:['رشته'],
  id:['شناسه','id'],
  done:['انجام شده'],
  todo:['انجام نشده'],
  doing:['در حال اجرا'],
  start:['تاریخ ابلاغ'],
  due:['موعد اتمام'],
  blockers:['موانع فعلی','موانع']
};
export function isOne(v){
  const t = toEn(String(v == null ? '' : v)).trim().toLowerCase();
  return t === '1' || t === 'true' || t === 'yes' || t === '✓' || t === 'بله';
}
export const ST = {
  done:  {label:'انجام شده'},
  doing: {label:'در حال اجرا'},
  todo:  {label:'انجام نشده'},
  none:  {label:'بدون وضعیت'}
};
export function taskStatus(r){
  if(isOne(pick(r,T.done)))  return Object.assign({cls:'done'},  ST.done);
  if(isOne(pick(r,T.doing))) return Object.assign({cls:'doing'}, ST.doing);
  if(isOne(pick(r,T.todo)))  return Object.assign({cls:'todo'},  ST.todo);
  return Object.assign({cls:'none'}, ST.none);
}
/* ====== نوع مانع ======
   چهار دسته که مانع‌های واقعی کارگاه را پوشش می‌دهند. چندتایی است،
   چون یک فعالیت می‌تواند هم منتظر نقشه باشد هم منتظر متریال.
   مقدارها با | ذخیره می‌شوند، مثل ستون مسئولین بررسی. */
export const BLOCKERS = ['طراحی','متریال','قراردادی','پیمانکار'];
export function blockersOf(r){
  return String(pick(r,T.bkind) || '').split('|')
    .map(x => x.trim()).filter(Boolean);
}

export function taskDue(r){
  return faToDate(pick(r,T.due));
}

export const TK_DEP_T = {FS:'پایان به شروع', SS:'شروع به شروع', FF:'پایان به پایان', SF:'شروع به پایان'};
export function tkDepsOf(r){
  if(!r) return [];
  let v = null;
  for(const k of ['پیش‌نیازها','deps']){ if(r[k] != null && r[k] !== ''){ v = r[k]; break; } }
  if(typeof v === 'string'){ try{ v = JSON.parse(v); }catch(e){ v = []; } }
  return Array.isArray(v) ? v.filter(d => d && d.id).map(d => ({id: String(d.id), t: TK_DEP_T[d.t] ? d.t : 'FS', lag: +d.lag || 0})) : [];
}
/* تاریخ شروع واقعی: تاریخ ابلاغ اگر کار شروع شده یا تمام است */
export function tkStarted(r){ try{ const c = taskStatus(r).cls; return c === 'doing' || c === 'done'; }catch(e){ return false; } }
export function tkFinished(r){ try{ return taskStatus(r).cls === 'done'; }catch(e){ return false; } }
export function tkDoneDate(r){ return faDateOf(pick(r,['تاریخ تکمیل']) || '') || ''; }
/* وضعیت هر پیش‌نیاز: آیا رعایت شده؟ find فعالیت را با شناسه برمی‌گرداند */
export function tkDepState(r, d, find){
  const p = find(d.id);
  if(!p) return {p: null, ok: true, why: 'فعالیت پیش‌نیاز پیدا نشد'};
  const meStart = tkStarted(r), meDone = tkFinished(r);
  let ok = true, why = '';
  if(d.t === 'FS' && meStart && !tkFinished(p)){ ok = false; why = 'این کار شروع شده ولی پیش‌نیازش هنوز تمام نشده'; }
  if(d.t === 'SS' && meStart && !tkStarted(p)){ ok = false; why = 'این کار شروع شده ولی پیش‌نیازش هنوز شروع نشده'; }
  if(d.t === 'FF' && meDone && !tkFinished(p)){ ok = false; why = 'این کار تمام شده ولی پیش‌نیازش هنوز تمام نشده'; }
  if(d.t === 'SF' && meDone && !tkStarted(p)){ ok = false; why = 'این کار تمام شده ولی پیش‌نیازش هنوز شروع نشده'; }
  /* زودترین زمان مجاز */
  let earliest = '';
  const base = (d.t === 'FS' || d.t === 'FF') ? (tkFinished(p) ? tkDoneDate(p) || '' : faDateOf(pick(p,T.due)) || '')
                                             : (faDateOf(pick(p,T.start)) || '');
  if(base) earliest = d.lag ? faAddDays(base, d.lag) : base;
  const ready = (d.t === 'FS' || d.t === 'FF') ? tkFinished(p) : tkStarted(p);
  return {p, ok, why, earliest, ready};
}
/* پیش‌نیاز حلقه‌ای (الف ← ب ← الف) ساخته نشود */
export function tkHasCycle(id, deps, find){
  const seen = new Set(); const stack = deps.map(d => d.id);
  while(stack.length){
    const x = stack.pop();
    if(x === String(id)) return true;
    if(seen.has(x)) continue; seen.add(x);
    const t = find(x); if(t) tkDepsOf(t).forEach(d => stack.push(d.id));
  }
  return false;
}
