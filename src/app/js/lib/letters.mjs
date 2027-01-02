/* ====== مدارک و مکاتبات: قاعده‌های خالص (بی‌صفحه، بی‌سرور) ======
   دستهٔ هر مورد، وضعیت و مسیرش، شمارهٔ بعدی، شناختن فایل رهاشده، تکه‌کردن رکورد بلند و بندهای برگ اظهارنظر. آزمون: tools/test/unit.js */
/* دسته‌های فهرست: فنی، نامه، مالی، قرارداد */
export const LT_G = [['tech', 'فنی', ['design', 'file']], ['let', 'نامه', ['letter']], ['fin', 'مالی', ['statement']], ['con', 'قرارداد', ['contract']]];
export const ltGroup = t => (LT_G.find(g => g[2].includes(t)) || LT_G[0])[0];
const ltEn = s => String(s == null ? '' : s).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
/* نتیجه‌های بررسی هر مدرک: کد، نام رسمی، رنگ، وضعیتی که در «اسناد طراحی» ثبت می‌شود */
export const LT_RV = [['A', 'تأیید', 'green', 'تأیید شده'], ['B', 'تأیید با نظر', 'teal', 'تأیید مشروط'], ['C', 'اصلاح و ارسال مجدد', 'gold', 'نیاز به اصلاح'], ['D', 'مردود', 'clay', 'رد شده']];
export const ltRv = c => LT_RV.find(x => x[0] === c) || null;
/* هدف صدور با کد کوتاه رایج */
export const LT_POI = [['IFR', 'بررسی و اظهارنظر', 'برای بررسی و اظهارنظر'], ['IFA', 'تأیید', 'برای تأیید'], ['IFC', 'اجرا', 'برای اجرا (IFC)'], ['IFI', 'اطلاع', 'برای اطلاع'], ['AB', 'چون‌ساخت', 'چون‌ساخت (As-built)']];
export const ltPoi = v => LT_POI.find(x => x[2] === v || x[0] === v) || null;

/* بزرگ‌ترین شمارهٔ ترنسمیتال میان همهٔ نوشته‌ها (کدها یا یادداشت‌های قدیمی با املای «ترانسمیتال») */
export function ltTrMax(codes, notes){
  let mx = 0; const put = c => { const m = /(\d+)\D*$/.exec(ltEn(c)); if(m){ const n = parseInt(m[1], 10); if(n < 1e6 && n > mx) mx = n; } };
  (codes || []).forEach(c => { if(c) put(c); });
  (notes || []).forEach(t => { const re = /تر(?:ا)?نسمیتال\s+(\S+)/g; let m; while((m = re.exec(String(t || '')))) if(/\d/.test(ltEn(m[1]))) put(m[1]); });
  return mx;
}
/* شمارهٔ بعدی به همان شکل شمارهٔ قبلی: «۱۴۰۵/۲۱۸» بعدش «1405/219» */
export function ltNextNo(last){ const s = ltEn(last).trim(), m = /^(.*?)(\d+)(\D*)$/.exec(s); if(!m) return ''; const n = String(parseInt(m[2], 10) + 1); return m[1] + n.padStart(m[2].length, '0') + m[3]; }

/* وضعیت یک مورد از نگاه همین نفر: [نوشته، رنگ، منتظر من]. v = {me من گیرنده‌ام، act نوبت من است، emp تأیید نهایی با کارفرماست، who نزد چه کسی} */
export function ltState(o, v){
  v = v || {};
  if(o.st === 'no') return ['برگشت خورد', 'clay', false];
  if(o.st === 'seen') return ['دیده شد', 'slate', false];
  if(o.st === 'ok'){
    const R = (o.docs || []).map(d => d.rv).filter(Boolean);
    if(R.some(r => r === 'C' || r === 'D')) return [o.next ? 'اصلاحیه ارسال شد' : 'اصلاح شود', o.next ? 'slate' : 'clay', false];
    if(v.emp && o.t === 'design') return ['منتظر کارفرما', 'violet', false];
    return [R.includes('B') ? 'تأیید با نظر' : o.t === 'design' ? 'تأیید شد' : 'ثبت شد', R.includes('B') ? 'teal' : 'green', false];
  }
  if(v.act) return [o.t === 'design' ? 'منتظر بررسی شما' : 'منتظر شما', 'gold', true];
  return [v.who ? 'نزد ' + v.who : 'نزد دفتر فنی', 'blue', false];
}
/* مسیر بالای مورد: [{t نوشته، s: ok|on|bad|''، d زمان یا توضیح}] */
export function ltFlow(o, v){
  v = v || {}; const L = o.log || [], at = e => String((e && e.at) || ''), out = [{t: 'ارسال', s: 'ok', d: at(L[0]) || String(o.at || '')}];
  L.forEach(e => { if(e.fw) out.push({t: e.fw[0] || 'دفتر فنی', s: 'ok', d: at(e), fw: 1}); });
  const end = o.st !== 'q', fin = end ? L.slice().reverse().find(e => /تأیید|رد شد|برگشت|دیده شد/.test(e.note || '')) : null;
  out.push({t: end ? (o.rv || o.to || 'دفتر فنی') : v.me ? 'نزد شما' : o.to || 'دفتر فنی', s: end ? 'ok' : 'on', d: end ? '' : 'در حال بررسی', p: end ? o.rv || o.to || '' : o.to || ''});
  if(o.st === 'seen'){ out.push({t: 'دیده شد', s: 'ok', d: at(fin)}); return out; }
  const R = (o.docs || []).map(d => d.rv).filter(Boolean), cnt = ['A', 'B', 'C', 'D'].map(c => [c, R.filter(r => r === c).length]).filter(x => x[1]);
  out.push({t: o.st === 'no' ? 'برگشت خورد' : 'نتیجه', s: o.st === 'no' ? 'bad' : end ? 'ok' : '', d: end ? at(fin) : '', r: cnt});
  if(o.st !== 'no') out.push({t: o.t === 'design' ? 'ثبت در اسناد' : o.t === 'file' ? 'بایگانی' : 'ثبت در دفتر فنی', s: o.made ? 'ok' : '', d: ''});
  return out;
}
/* فایل رهاشده از روی نام: نقشه/مدرک فنی، صورت وضعیت، قرارداد یا نامه. isCode: آیا نام، کد یک مدرک پروژه است؟ */
export function ltFileKind(name, isCode){
  const s = ltEn(name).toLowerCase(), e = (/\.([a-z0-9]{1,5})$/.exec(s) || ['', ''])[1];
  if(/^(dwg|dxf|rvt|ifc|nwd|nwc|skp|dgn|3ds|3dm|pln)$/.test(e)) return 'design';
  if(isCode && isCode(String(name).replace(/\.[^.]+$/, ''))) return 'design';
  if(/صورت[\s‌_-]*وضعیت|statement|invoice/.test(s)) return 'statement';
  if(/قرارداد|الحاقیه|contract|agreement/.test(s)) return 'contract';
  if(/نقشه|پلان|مقطع|نما|جزئیات|دیتیل|plan|section|detail|elevation|drawing|shop/.test(s)) return 'design';
  return 'letter';
}
/* فایل‌های هم‌نام (PDF و DWG یک نقشه) یک مدرک‌اند: [{base, main: [..], src: [..]}] */
export function ltPair(names){
  const M = new Map(); (names || []).forEach((n, i) => { const s = String(n), m = /^(.*?)\.([^.]+)$/.exec(s), b = (m ? m[1] : s).trim(), e = (m ? m[2] : '').toLowerCase(), k = b.toLowerCase().replace(/[\s_-]+/g, ' '), g = M.get(k) || {base: b, main: [], src: []};
    (/^(pdf|png|jpe?g|webp|tiff?|docx?|xlsx?)$/.test(e) ? g.main : g.src).push(i); M.set(k, g); });
  return Array.from(M.values());
}
/* کد، ویرایش و عنوان از نام فایل: «RAR-…-0014-S4-P02 پلان» ؛ isCode کد کامل را می‌شناسد */
export function ltNameParts(base, isCode){
  let s = ltEn(base).trim(), rev = '', code = ''; const m = /[\s_-]+(?:rev\.?|r|v|ویرایش)[\s._-]*(\d{1,2})$/i.exec(s) || /-(?:s\d|a\d|b\d)?-?[pc](\d{2})$/i.exec(s);
  if(m){ rev = String(parseInt(m[1], 10)); s = s.slice(0, m.index); if(/^-/.test(m[0]) && /[pc]\d{2}$/i.test(m[0])) rev = String(Math.max(0, parseInt(m[1], 10) - 1)); s = s.replace(/-[sab]\d$/i, ''); }
  const T = s.split(/\s+/); for(let n = T.length; n > 0; n--){ const c = T.slice(0, n).join(' '); if(/^[A-Za-z0-9._-]+$/.test(c) && isCode && isCode(c)){ code = c; s = T.slice(n).join(' '); break; } }
  return {code, rev, ti: code && !s ? '' : s.replace(/_+/g, ' ').replace(/\s{2,}/g, ' ').trim()};
}
/* مهلت پاسخ: [نوشته، داغ]؛ n = چند روز مانده (منفی = گذشته) */
export function ltDue(n){ if(n == null) return ['', false]; return n < 0 ? [(-n) + ' روز گذشته', true] : n === 0 ? ['امروز', true] : n === 1 ? ['فردا', true] : [n + ' روز مانده', false]; }

/* رکورد بلند (ترنسمیتال با مدرک‌های زیاد) در یک ردیف پایگاه داده جا نمی‌شود: چند تکه با نسخه. ltJoin تازه‌ترین نسخهٔ کامل را برمی‌گرداند */
const ltLen = s => { let n = 0; for(const c of s){ const p = c.codePointAt(0); n += p < 128 ? 1 : p < 2048 ? 2 : p < 65536 ? 3 : 4; } return n; };
export function ltCut(id, json, ver, max){
  max = max || 2200; if(ltLen(json) <= max) return [id + '¦' + json];
  const P = []; let b = '', n = 0; for(const c of json){ const k = ltLen(c); if(n + k > max){ P.push(b); b = ''; n = 0; } b += c; n += k; } if(b) P.push(b);
  return P.map((t, i) => id + '¦#' + i + '/' + P.length + '/' + ver + '¦' + t);
}
export function ltJoin(rows){
  const out = new Map(), parts = new Map();
  (rows || []).forEach(v => { const s = String(v), i = s.indexOf('¦'); if(i < 1) return; const id = s.slice(0, i), r = s.slice(i + 1), m = /^#(\d+)\/(\d+)\/([0-9a-z]+)¦/.exec(r);
    if(!m){ try{ const o = JSON.parse(r); if(o && typeof o === 'object') out.set(id, {v: 0, o}); }catch(e){} return; }
    const k = id + '¦' + m[3], g = parts.get(k) || {id, v: parseInt(m[3], 36) || 1, n: +m[2], p: []}; g.p[+m[1]] = r.slice(m[0].length); parts.set(k, g); });
  parts.forEach(g => { for(let i = 0; i < g.n; i++) if(g.p[i] == null) return; const c = out.get(g.id); if(c && c.v >= g.v) return; try{ out.set(g.id, {v: g.v, o: JSON.parse(g.p.join(''))}); }catch(e){} });
  return Array.from(out, ([id, x]) => Object.assign(x.o, {id}));
}
/* نظرهای یک مدرک: متن‌ها خط به خط (cm) و جای هرکدام روی نقشه (pn: [صفحه، x، y] یا 0) */
export function ltCmOf(d){ const P = (d && d.pn) || []; return String((d && d.cm) || '').split('\n').map(t => t.trim().replace(/^[\d۰-۹]{1,2}[.)،-]\s+/, '')).filter(Boolean).map((t, i) => { const p = P[i]; return Array.isArray(p) ? {t, p: p[0], x: p[1], y: p[2]} : {t}; }); }
export function ltCmPut(L){ const A = (L || []).map(c => Object.assign({}, c, {t: String(c.t || '').replace(/\s*\n\s*/g, ' ').trim()})).filter(c => c.t), r = {cm: A.map(c => c.t).join('\n')}; if(A.some(c => c.p)) r.pn = A.map(c => c.p ? [c.p, Math.round(c.x * 1e4) / 1e4, Math.round(c.y * 1e4) / 1e4] : 0); return r; }
