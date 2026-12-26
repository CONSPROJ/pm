/* سرور ساختگی با حافظهٔ واقعی: ثبت (POST)، ویرایش (PATCH) و حذف (DELETE) روی همان ردیف‌های mock.js می‌نشیند
   و بازخوانی صفحه همان را برمی‌گرداند. خواندن‌ها را خود mock.js جواب می‌دهد (route.fallback).
   install(page) → {log, find(table, متن), fail(table|null)}؛ fail یعنی سرور نوشتن روی آن جدول را رد کند. */
const base = require('./mock.js');
const TB = Object.assign({}, base.tables, {nudges: [], machines: [], worker_daily: [], worker_ot: [], worker_changes: [], team_docs: [], team_tasks: [],
  workers: Array.from({length: 60}, (_, i) => ({id: i + 1, code: 'W' + (i + 1), sort: i + 1, name: ['رضا', 'علی', 'حمید', 'ناصر', 'یوسف', 'کریم'][i % 6] + ' ' + ['کریمی', 'موسوی', 'احمدی', 'رستگار', 'شریفی', 'نوری', 'بهرامی', 'صالحی', 'مرادی', 'یزدانی'][Math.floor(i / 6)],
    role: ['بنا', 'کارگر ساده', 'جوشکار', 'آرماتوربند'][i % 4], active: true, join_date: '1404/01/01', shift: 'day'}))});
const LIVE = ['nudges', 'workers', 'worker_daily', 'worker_ot', 'worker_changes', 'team_docs', 'team_tasks'];   // جدول‌هایی که خواندنشان هم از همین حافظه است
let seq = 900000;
const H = {'access-control-allow-origin': '*'};
/* شرط‌های PostgREST که برنامه برای نوشتن به کار می‌برد؛ شرط ناشناخته = خطا، تا آزمون بی‌صدا ردیف اشتباه را عوض نکند */
function matcher(url){
  const T = [];
  url.searchParams.forEach((v, k) => {
    if(['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'].includes(k)) return;
    let m;
    if(k === 'or'){ const S = v.slice(1, -1).split(/,(?=\w+\.(?:eq|gt|like)\.)/).map(x => /^(\w+)\.(eq|gt|like)\."?(.*?)"?$/s.exec(x)); if(S.some(x => !x)) throw new Error('شرط ناشناخته: or=' + v);
      T.push(r => S.some(([, c, op, x]) => { const y = String(r[c]); return op === 'eq' ? y === x : op === 'gt' ? y > x : y.startsWith(x.replace(/\*$/, '')); })); return; }
    if((m = /^eq\.(.*)$/s.exec(v))) T.push(r => String(r[k]) === m[1]);
    else if((m = /^in\.\((.*)\)$/s.exec(v))){ const S = m[1].split(',').map(x => x.replace(/^"|"$/g, '')); T.push(r => S.includes(String(r[k]))); }
    else if((m = /^i?like\.(.*)$/s.exec(v))){ const p = m[1].split(/[*%]/); T.push(r => { const s = String(r[k] == null ? '' : r[k]); let at = 0;
      return p.every((x, i) => { const j = s.indexOf(x, at); if(j < 0 || (i === 0 && j !== 0)) return false; at = j + x.length; return i < p.length - 1 || x === '' || at === s.length; }); }); }
    else if((m = /^(gte|lte|gt|lt)\.(.*)$/s.exec(v))) T.push(r => { const a = String(r[k]), b = m[2]; return m[1] === 'gte' ? a >= b : m[1] === 'lte' ? a <= b : m[1] === 'gt' ? a > b : a < b; });
    else if((m = /^not\.in\.\((.*)\)$/s.exec(v))){ const S = new Set((m[1].match(/"[^"]*"|[^,]+/g) || []).map(x => x.replace(/^"|"$/g, ''))); T.push(r => !S.has(String(r[k]))); }
    else if(v === 'is.null') T.push(r => r[k] == null); else if(v === 'not.is.null') T.push(r => r[k] != null);
    else throw new Error('شرط ناشناخته: ' + k + '=' + v);
  });
  return {n: T.length, ok: r => T.every(f => f(r))};
}
async function install(page){
  await base.install(page);
  const log = []; let bad = null;
  await page.route(/supabase\.co\/rest\/v1\//, async route => {
    const q = route.request(), url = new URL(q.url()), t = url.pathname.split('/rest/v1/')[1], M = q.method();
    const send = (o, s) => route.fulfill({status: s || 200, contentType: 'application/json', headers: H, body: JSON.stringify(o)});
    /* فهرست‌ها و افراد را mock.js خودش نگه می‌دارد */
    if(!TB[t] || t === 'lists' || t === 'people' || M === 'OPTIONS') return route.fallback();
    if(M === 'GET'){ if(!LIVE.includes(t)) return route.fallback(); let m; try{ m = matcher(url); }catch(e){ return route.fallback(); } return send(TB[t].filter(m.ok)); }
    let body = null; try{ body = JSON.parse(q.postData() || 'null'); }catch(e){}
    log.push({m: M, t, q: decodeURIComponent(url.search), body});
    if(bad === t) return send({code: '42501', message: 'new row violates row-level security policy'}, 403);
    if(M === 'POST'){ const now = new Date().toISOString();
      const out = [].concat(body).map(x => Object.assign({created_at: now, updated_at: now}, x, {id: x.id != null ? x.id : ++seq})); TB[t].unshift(...out); return send(out, 201); }
    let m; try{ m = matcher(url); }catch(e){ log.push({m: 'ERR', t, q: e.message}); return send({message: e.message}, 400); }
    if(!m.n){ log.push({m: 'ERR', t, q: M + ' بی‌شرط (همهٔ جدول)'}); return send({message: 'no filter'}, 400); }
    const hit = TB[t].filter(m.ok);
    if(M === 'PATCH') hit.forEach(r => Object.assign(r, body, {updated_at: new Date().toISOString()}));
    if(M === 'DELETE') hit.forEach(r => TB[t].splice(TB[t].indexOf(r), 1));
    return send(hit);
  });
  return {log, find: (t, s) => TB[t].filter(r => JSON.stringify(r).includes(s)), fail: t => { bad = t; }};
}
module.exports = {install, T0: base.T0, addDays: base.addDays, tables: TB};
