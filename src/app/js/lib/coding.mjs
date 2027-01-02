/* هستهٔ کدینگ: بی‌وابستگی به صفحه. شناخت بخش‌های یک نمونه کد، پیشنهاد کد کوتاه برای نام فارسی، کد تراز، و بررسی کد مدرک‌ها */
import {toEn} from './text.mjs';

const LAT = {'آ': 'A', 'ا': '', 'أ': 'A', 'إ': 'E', 'ء': '', 'ئ': '', 'ؤ': '', 'ب': 'B', 'پ': 'P', 'ت': 'T', 'ث': 'S', 'ج': 'J', 'چ': 'C', 'ح': 'H', 'خ': 'K', 'د': 'D', 'ذ': 'Z', 'ر': 'R', 'ز': 'Z', 'ژ': 'Z', 'س': 'S', 'ش': 'S', 'ص': 'S', 'ض': 'Z', 'ط': 'T', 'ظ': 'Z', 'ع': 'A', 'غ': 'G', 'ف': 'F', 'ق': 'Q', 'ک': 'K', 'ك': 'K', 'گ': 'G', 'ل': 'L', 'م': 'M', 'ن': 'N', 'و': 'V', 'ه': 'H', 'ة': 'H', 'ی': 'Y', 'ي': 'Y'};
const WEAK = new Set(['شرکت', 'گروه', 'مهندسی', 'مهندسین', 'مهندسان', 'مشاور', 'مشاوران', 'پیمانکار', 'پیمانکاری', 'آقای', 'خانم', 'مهندس', 'موسسه', 'مؤسسه', 'کارگاه', 'تیم', 'دفتر', 'فنی', 'و', 'سهامی', 'خاص', 'عام', 'با', 'مسئولیت', 'محدود']);
const wordLat = w => { const a = Array.from(w), up = a.map((c, i) => c === 'ا' && !i ? 'A' : /[A-Za-z0-9]/.test(c) ? c.toUpperCase() : LAT[c] || ''); return up.join(''); };

/* کد سه‌حرفی از نام؛ taken کدهایی است که نباید تکرار شود */
export function codeOfName(name, taken){
  const all = toEn(String(name || '')).replace(/[«»()\[\].,،/\\_-]+/g, ' ').split(/[\s\u200c]+/).filter(Boolean), main = all.filter(w => !WEAK.has(w)), W = (main.length ? main : all).map(wordLat).filter(Boolean); if(!W.length) return '';
  const T = new Set(Array.from(taken || [], x => String(x).toUpperCase())), C = [], all1 = W.join('');
  if(W.length > 2) C.push(W[0][0] + W[1][0] + W[2][0]); if(W.length > 1){ C.push(W[0].slice(0, 2) + W[1][0]); C.push(W[0][0] + W[1].slice(0, 2)); } C.push(all1.slice(0, 3));
  for(let i = 2; i < all1.length; i++) C.push(all1.slice(0, 2) + all1[i]);
  const ok = C.map(c => c.length < 3 ? (c + 'XX').slice(0, 3) : c).find(c => !T.has(c)); if(ok) return ok;
  for(let n = 1; n < 100; n++){ const c = (all1 + 'XX').slice(0, 2) + n; if(!T.has(c)) return c; } return ''; }

/* ---- تراز: شکل کد از روی یک نمونه (03، FL03، L3) و کد هر طبقه با همان شکل ---- */
export function levelStyle(v){ const m = /^([A-Z]*)(\d+)$/.exec(String(v || '').toUpperCase()); if(!m) return null; const p = m[1], w = m[2].length, long = p.length > 1;
  return {p, w, b: long ? 'BS' : 'B', bw: long ? w : 1, g: long ? 'GF' : p ? p + '0'.repeat(w) : '0'.repeat(w), r: long ? 'RF' : 'RF'}; }
/* f = {n شمارهٔ طبقه، roof، mez} */
export function levelCode(st, f){ if(!st || !f) return ''; if(f.roof) return st.r; const n = f.n; if(n == null || Number.isNaN(n)) return ''; if(f.mez) return 'M' + String(Math.abs(n) || 1).padStart(st.w, '0').slice(-st.w); return n < 0 ? st.b + String(-n).padStart(st.bw, '0') : n === 0 ? st.g : st.p + String(n).padStart(st.w, '0'); }

/* ---- شناخت یک نمونه کد ----
   T جدول‌های سایت: {P: [کد پروژه]، ORG، Z، STG، DSC، TYP، SUIT: [کدها]}. خروجی: {sep، L: [{v، k، w}]}؛ k بخش یا '' برای متن ثابت، w دلیل: tab جدول سایت، std شکل استاندارد، pos جایگاه */
const STD = {DSC: ['ARC', 'STR', 'MEC', 'ELE', 'MEP', 'PLM', 'HVA', 'CIV', 'LND', 'LAN', 'INT', 'ID', 'GEO', 'AR', 'ST', 'ME', 'EL', 'PL'], TYP: ['DRW', 'DWG', 'DR', 'SPC', 'SPE', 'SP', 'CAL', 'CA', 'RPT', 'REP', 'RP', 'MOD', 'M3', 'M2', 'SCH', 'SH', 'DOC', 'BOQ', 'BQ', 'MS', 'DET', 'DT'], Z: ['ZZ', 'XX']};
const SHAPE = [['REV', /^(REV|R|P|C)\d{1,2}$/], ['STG', /^(R[0-7]|F[0-3]|PH\d|S[D]|DD|CD|IFC|IFA)$/], ['LVL', /^((FL|F|L|LV|LVL|FLR)\d{1,2}|(B|BS|BF|BSM)\d{1,2}|GF|GR|GRD|RF|ROOF|FND|FD|M\d{1,2})$/], ['SUIT', /^(S[0-7]|A\d|B\d|CR)$/]];
export function codeGuess(sample, T){
  const s = toEn(String(sample || '')).trim().toUpperCase().replace(/[\u200e\u200f\s]+/g, ''); if(!s) return {sep: '-', L: []}; const t = T || {};
  const sep = ['-', '_', '.', '/'].map(c => [c, s.split(c).length]).sort((a, b) => b[1] - a[1])[0]; const P = sep[1] > 1 ? s.split(sep[0]).filter(Boolean) : [s], L = P.map(v => ({v, k: '', w: ''})), used = new Set();
  const put = (i, k, w) => { if(i < 0 || L[i].k || used.has(k)) return false; L[i].k = k; L[i].w = w; used.add(k); return true; }, free = f => L.findIndex((x, i) => !x.k && f(x.v, i));
  const inT = k => { const S = new Set((t[k] || []).map(x => String(x).toUpperCase())); return v => S.has(v); };
  put(0, 'P', inT('P')(L[0].v) ? 'tab' : 'pos');
  /* ویرایش همیشه آخر است؛ اول آن جدا می‌شود تا R01 با مرحلهٔ R1 قاطی نشود */
  const e = L.length - 1; if(e > 1 && SHAPE[0][1].test(L[e].v)) put(e, 'REV', 'std');
  if(used.has('REV') && e > 2 && SHAPE[3][1].test(L[e - 1].v)) put(e - 1, 'SUIT', 'std');
  /* بلندترین عدد = شماره؛ عدد دورقمیِ پس از آن = برگ */
  const num = L.map((x, i) => [i, /^\d{3,6}$/.test(x.v) ? x.v.length : 0]).filter(x => x[1] && !L[x[0]].k).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]; if(num){ put(num[0], 'SH', 'std'); const n = num[0] + 1; if(L[n] && !L[n].k && /^\d{2}$/.test(L[n].v)) put(n, 'L', 'pos'); }
  ['ORG', 'Z', 'BLD'].forEach(k => put(free(inT(k)), k, 'tab'));
  put(free((v, i) => i > 0 && SHAPE[2][1].test(v) && !SHAPE[1][1].test(v)), 'LVL', 'std'); put(free((v, i) => i > 0 && SHAPE[2][1].test(v)), 'LVL', 'std'); put(free(v => /^\d{2}$/.test(v)), 'LVL', 'std');
  ['TYP', 'DSC', 'STG'].forEach(k => put(free(inT(k)), k, 'tab')); ['TYP', 'DSC', 'Z'].forEach(k => put(free(v => STD[k].includes(v)), k, 'std'));
  put(free(v => SHAPE[1][1].test(v)), 'STG', 'std');
  /* بخش ناشناختهٔ بعد از پروژه: پدیدآورنده؛ بعدی پیش از تراز: ساختمان یا زون */
  if(L[1] && !L[1].k && /^[A-Z]{2,6}$/.test(L[1].v)) put(1, 'ORG', 'pos'); const lv = L.findIndex(x => x.k === 'LVL'); put(free((v, i) => i > 1 && (lv < 0 || i < lv) && /^[A-Z]{1,4}\d?$/.test(v)), 'Z', 'pos');
  return {sep: sep[1] > 1 ? sep[0] : '-', L}; }
/* الگو از بخش‌های شناخته‌شده؛ بخش بی‌نام همان متن ثابت می‌ماند */
export const codePattern = (L, sep) => L.map(x => x.k ? '{' + x.k + '}' : x.v).join(sep);

/* ---- بررسی کدها ----
   D = [{id، code، t، P بخش‌های کد یا null، lvl تراز طبقهٔ خود مدرک، dsc، rev0 کلید مدرک اصلی}]
   خروجی: dup تکراری (اولی نگه داشته می‌شود)، out بیرون از الگو، lvl و dsc ناهم‌خوان، none بی‌کد، gap شماره‌های جاافتاده [[پیشوند، [شماره‌ها]]] */
export function codeAudit(D, sep, cut){
  const R = {dup: [], out: [], lvl: [], dsc: [], none: [], gap: [], ok: 0}, by = new Map(), ser = new Map(), sp = sep || '-', bad = new Set();
  D.forEach(d => { const c = String(d.code || '').trim(); if(!c){ R.none.push(d); return; } const k = c.toUpperCase(); if(!by.has(k)) by.set(k, []); by.get(k).push(d);
    if(!d.P){ R.out.push(d); bad.add(d); return; }
    if(d.lvl && d.P.LVL && d.lvl !== d.P.LVL){ R.lvl.push(d); bad.add(d); } if(d.dsc && d.P.DSC && d.dsc !== d.P.DSC){ R.dsc.push(d); bad.add(d); }
    const n = parseInt(d.P.SH, 10); if(!Number.isNaN(n)){ const i = k.split(sp).indexOf(String(d.P.SH).toUpperCase()), pre = k.split(sp).slice(0, i).join(sp); if(i > 0){ if(!ser.has(pre)) ser.set(pre, new Set()); ser.get(pre).add(n); } } });
  by.forEach(L => { const seen = new Set(); L.forEach(d => { const k = d.rev0 || d.id; if(seen.size && !seen.has(k)){ R.dup.push(d); bad.add(d); } seen.add(k); }); });
  /* جای خالی فقط داخل یک دنبالهٔ پیوسته معنا دارد؛ پرش‌های بزرگ (سری ۰۱۰۰، ۰۲۰۰) شمارهٔ جاافتاده نیست */
  ser.forEach((S, pre) => { const A = [...S].sort((a, b) => a - b), G = []; A.forEach((n, i) => { const p = A[i - 1]; if(i && n - p > 1 && n - p <= (cut || 10)) for(let x = p + 1; x < n; x++) G.push(x); }); if(G.length) R.gap.push([pre, G]); });
  R.ok = D.length - R.none.length - bad.size; return R; }

/* ---- الگوی کد ----
   الگو متن است: «{P}-{DSC}-{TYP}{SH}». بخش‌ها: [{k نام بخش یا '' برای متن ثابت، v متن ثابت، g آنچه پیش از این بخش می‌آید: جداکننده، نقطه یا هیچ}] */
export function patParts(pat, sep){
  const L = []; String(pat || '').split(sep).filter(Boolean).forEach((seg, si) => { let g = si ? sep : ''; seg.split(/(\{[A-Z]+\})/).filter(Boolean).forEach(x => { const m = /^\{([A-Z]+)\}$/.exec(x); if(m){ L.push({k: m[1], v: '', g}); g = ''; } else if(/^[._\-\/]+$/.test(x) && L.length) g += x; else { L.push({k: '', v: x, g}); g = ''; } }); });
  if(L.length) L[0].g = ''; return L; }
export const patText = L => L.map((x, i) => (i ? x.g : '') + (x.k ? '{' + x.k + '}' : x.v)).join('');
/* کد موجود ← مقدار هر بخش با همین الگو؛ جور نبود null. o: {na نشانهٔ خالی، skip بخش‌هایی که در کد نیامده‌اند، tab: {DSC: [کدها]}} */
const rxEsc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function patRead(code, pat, sep, o){
  o = o || {}; const c = String(code || '').trim(), segs = String(pat || '').split(sep).filter(Boolean).filter(s => !(o.skip || []).some(k => s === '{' + k + '}')), P = c.split(sep), R = {}; if(!c || !segs.length || segs.length !== P.length) return null;
  const put = (k, v) => { if(v && v !== o.na && k !== 'P' && k !== 'REV') R[k] = v; };
  for(let i = 0; i < segs.length; i++){ const s = segs[i], one = /^\{([A-Z]+)\}$/.exec(s); if(one){ put(one[1], P[i]); continue; } if(s.indexOf('{') === -1){ if(s !== P[i]) return null; continue; }
    const K = [], rx = s.split(/(\{[A-Z]+\})/).filter(Boolean).map(x => { const m = /^\{([A-Z]+)\}$/.exec(x); if(!m) return rxEsc(x); K.push(m[1]); if(m[1] === 'SH' || m[1] === 'L') return '(\\d+[A-Z]?)';
      const T = Array.from(new Set((o.tab && o.tab[m[1]] || []).map(String))).sort((a, b) => b.length - a.length); return '(' + T.map(rxEsc).concat(o.na ? [rxEsc(o.na)] : []).join('|') + (T.length ? ')' : (o.na ? '|' : '') + '[A-Z0-9()]+?)'); }).join('');
    const m = new RegExp('^' + rx + '$', 'i').exec(P[i]); if(!m) return null; K.forEach((k, j) => put(k, m[j + 1])); }
  return R; }
/* چند بخش خوانده‌شده با جدول کدها می‌خواند (ناشناخته‌ها کم می‌کنند): از دو الگوی هم‌طول، درست‌تر را می‌شناسد */
export const patFit = (P, tab) => Object.keys(P).reduce((s, k) => { const T = (tab || {})[k] || [], v = String(P[k]); return s + (k === 'SH' || k === 'L' ? (/^\d/.test(v) ? 1 : -1) : T.length ? (T.indexOf(v) !== -1 ? 1 : -1) : 0); }, 0);
/* بزرگ‌ترین شماره‌ای که پس از پیشوند آمده است (۱- یعنی هیچ)؛ f صافی شماره */
export function codeMax(codes, pre, f){ let mx = -1; codes.forEach(c => { const s = String(c || ''); if(s.indexOf(pre) !== 0) return; const m = /^\d+/.exec(s.slice(pre.length)); const n = m ? parseInt(m[0], 10) : NaN; if(!Number.isNaN(n) && n > mx && (!f || f(n))) mx = n; }); return mx; }
