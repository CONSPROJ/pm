/* طبقه و محل: طبقه‌های پروژه، فهمیدن طبقه از متن محل کارکرد، و طبقه و محل هر فعالیت */
import {toFa, toEn} from './text.mjs';
import {pick} from './row.mjs';
import {T} from './task.mjs';

/* ====== طبقه‌های پروژه ======
   طبقات و واحدها از تعریف پروژه (سرور) می‌آیند؛ pjApply با setBuilding پرش می‌کند. ترتیب از بالا به پایین. */
export const BUILDING = [];

/* یک محل کارکرد ممکن است به چند طبقه مربوط باشد:
   «نما» بین همهٔ طبقات، «۱ تا ۷» بین همان بازه، و حیاط‌ها به تراز خودشان. */
export const FACADE_KEYS = [];
export function setBuilding(floors, facade){
  BUILDING.length = 0; floors.forEach(f => BUILDING.push({key: String(f.key), label: f.label || String(f.key), units: (f.units || []).slice(), blk: f.blk || undefined, kind: f.kind || undefined}));
  FACADE_KEYS.length = 0;
  if(Array.isArray(facade) && facade.length) facade.forEach(k => FACADE_KEYS.push(String(k)));
  else floors.forEach(f => { if(!f.kind || f.kind === 'tech') FACADE_KEYS.push(String(f.key)); });
}
/* آنچه بیرون از این ماژول است: override طبقهٔ دستی یک محل، canon نام اصلی محل، blocks بلوک‌های پروژه، pent آیا واحد پنت‌هاوس است */
const HK = {override: () => null, canon: z => z, blocks: () => [], pent: () => false};
export function setFloorHooks(h){ Object.assign(HK, h); }
const flNormEq = x => toEn(String(x || '')).replace(/[\u0654\u200cٔ\s]/g, '').toUpperCase();
export function floorKeysOf(zone){
  /* چند طبقه هر کدام با محل خودش («… · لابی؛ طبقهٔ ۶ · ۶۰۱»): طبقه‌های همهٔ بخش‌ها */
  if(String(zone || '').indexOf('؛') !== -1){
    const out = []; String(zone).split(/\s*؛\s*/).filter(Boolean).forEach(seg => (floorKeysOf(seg) || []).forEach(k => { if(out.indexOf(k) === -1) out.push(k); }));
    return out;
  }
  /* طبقهٔ دستی و نام اصلیِ محل (از «داده و نام‌ها ← محل و طبقه») */
  try{
    const ovr = HK.override(zone);
    if(ovr) return ovr.slice();
    zone = HK.canon(zone);
  }catch(e){}
  /* «نام طبقه · محل» از انتخابگر فضاها: طبقه همان سرِ متن است */
  { const z0 = String(zone || ''), i0 = z0.indexOf(' · ');
    const head = (i0 > 0 ? z0.slice(0, i0) : z0).trim();
    const hn = flNormEq(head);
    const hf = head && BUILDING.find(f => f.label === head || (i0 > 0 && f.key === head) || flNormEq(f.label) === hn || (i0 > 0 && flNormEq(f.key) === hn));
    if(hf) return [hf.key];
    /* چند طبقه: «طبقهٔ ۵، طبقهٔ ۶ · راهرو» */
    if(head && head.indexOf('،') !== -1){ const P = head.split(/\s*،\s*/).filter(Boolean); const L = P.map(h => BUILDING.find(f => f.label === h || f.key === h || flNormEq(f.label) === flNormEq(h))); if(L.length && L.every(Boolean)) return L.map(f => f.key); } }
  const v = toEn(String(zone || '')).trim();
  if(!v) return [];

  const set = new Set();
  const addAll = () => FACADE_KEYS.forEach(k => set.add(k));

  // حیاط‌ها
  if(/حیاط\s*جنوبی/.test(v)) set.add('B4');
  if(/حیاط\s*شمالی/.test(v)) set.add('GF');

  // نما، راه‌پله و محل‌هایی که کل ساختمان را در بر می‌گیرند
  if(/نما|نماکاری|راه\s*پله|راه‌پله|پله|stair/i.test(v)) addAll();

  // بازهٔ طبقات — «۳ تا ۷»، «طبقه ۲ الی ۹»، «۱۴-۱۶»، «5 to 9»، «منفی ۲ تا منفی ۵»
  const SEP = '(?:تا|الی|ta|to|[-–—~])';
  const m = v.match(new RegExp('(\\d{1,2})[^\\d]{0,14}?' + SEP + '[^\\d]{0,14}?(\\d{1,2})', 'i'));
  if(m){
    let a2 = +m[1], b2 = +m[2];
    if(a2 > b2){ const t2 = a2; a2 = b2; b2 = t2; }
    const under = /منفی|زیرزمین|^\s*B|\bB\d/i.test(v);
    for(let i = a2; i <= b2; i++){
      const k = under ? ('B' + i) : String(i);
      if(BUILDING.some(f => f.key === k)) set.add(k);
    }
  }

  if(set.size) return Array.from(set);

  const one = floorKeyOf(zone);
  return one ? [one] : [];
}

/* بلوکِ یک متن محل: کد (A:3) یا نام بلوک داخل متن (بلندترین نام، تا «ویلا ۱» با «ویلا ۱۲» اشتباه نشود) */
function blkOfText(z){
  let B = []; try{ B = HK.blocks(); }catch(e){} if(B.length < 2) return null;
  const v = toEn(String(z || '')).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').trim();
  const cm = v.match(/^([A-Za-z0-9-]{1,8}):/); if(cm){ const b = B.find(x => x.c === cm[1].toUpperCase()); if(b) return {b, rest: v.slice(cm[0].length)}; }
  let best = null; B.forEach(b => { const n = toEn(String(b.n || '')).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').trim(); if(!n) return; const i = v.indexOf(n); if(i === -1) return;
    const after = v.charAt(i + n.length); if(/\d/.test(after)) return; if(!best || n.length > best.len) best = {b, len: n.length, i, n}; });
  return best ? {b: best.b, rest: (v.slice(0, best.i) + ' ' + v.slice(best.i + best.n.length)).replace(/^[\s·،\-—]+|[\s·،\-—]+$/g, '')} : null;
}
// نام محل کارکرد را به کلید طبقه می‌نگارد
/* املاهای رایج هم شناخته می‌شوند: «طبقۀ ۵»، «ط۵»، «طبقه پنجم»، «لابی همکف»، «واحد ۵۰۲»، «۵ لابی»، «منفی ۲» */
const FL_ORD = {'اول': 1, 'یکم': 1, 'دوم': 2, 'سوم': 3, 'چهارم': 4, 'پنجم': 5, 'ششم': 6, 'هفتم': 7, 'هشتم': 8, 'نهم': 9, 'دهم': 10,
  'یازدهم': 11, 'دوازدهم': 12, 'سیزدهم': 13, 'چهاردهم': 14, 'پانزدهم': 15, 'پونزدهم': 15, 'شانزدهم': 16, 'هفدهم': 17, 'هجدهم': 18, 'هیجدهم': 18, 'نوزدهم': 19, 'بیستم': 20};
function floorKeyOf(zone){
  /* پروژهٔ چندبلوکی: اول بلوک، بعد طبقه داخل همان بلوک («ویلا ۱۲ · طبقهٔ ۲» → V12:2؛ فقط نام بلوک → V12:*) */
  { const bt = blkOfText(zone); if(bt){ const c = bt.b.c, has = k => BUILDING.some(f => f.key === k);
      const lab = BUILDING.find(f => f.blk === c && f.kind !== 'blk' && String(f.label).replace(/^.*?·\s*/, '') === String(bt.rest).trim()); if(lab) return lab.key;
      const k0 = bt.rest ? floorKeyOf0(bt.rest, c) : ''; return k0 && has(c + ':' + k0) ? c + ':' + k0 : (has(c + ':*') ? c + ':*' : ''); } }
  return floorKeyOf0(zone);
}
/* پروژه‌ای که طبقه‌ای به نام «پنت‌هاوس» ندارد: طبقهٔ واحدهای پنت‌هاوس (نوع/تیپ واحد)، وگرنه بالاترین طبقهٔ عددی. */
function phFloorKey(blk){
  try{
    const F = BUILDING.filter(x => (!blk || x.blk === blk) && x.kind !== 'blk');
    const strip = k => blk ? String(k).slice(blk.length + 1) : String(k);
    const f = F.find(x => (x.units || []).some(u => { try{ return HK.pent(u); }catch(e){ return false; } }));
    if(f) return strip(f.key);
    let top = null; F.forEach(x => { const n = +strip(x.key); if(isFinite(n) && String(n) === strip(x.key) && (!top || n > +strip(top.key))) top = x; });
    return top ? strip(top.key) : '';
  }catch(e){ return ''; }
}
function floorKeyOf0(zone, blk){
  const v = toEn(String(zone || '')).replace(/[\u0654\u200c\u0640]/g, '').replace(/ۀ|ة/g, 'ه').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').trim().toUpperCase();
  if(!v) return '';
  const has = k => BUILDING.some(f => f.key === (blk ? blk + ':' + k : k));
  const ok = k => (has(k) ? k : '');
  /* پنت‌هاوس و طبقهٔ فنی از نام طبقه‌های همین پروژه، نه کلید ثابت پروژهٔ اصلی */
  const byLabel = re => { const f = BUILDING.find(x => (!blk || x.blk === blk) && x.kind !== 'blk' && re.test(String(x.label))); return f ? (blk ? String(f.key).slice(blk.length + 1) : f.key) : ''; };
  { const bm = v.match(/(منفی|زیرزمین)\s*(\d{1,2})/); if(bm) return 'B' + (+bm[2]); }
  { const bm = v.match(/(?:منفی|زیرزمین)\s*(اول|یکم|دوم|سوم|چهارم|پنجم|ششم)/); if(bm) return 'B' + FL_ORD[bm[1]]; }
  if(/HELI|هلی/.test(v)) return 'HELIPAD';
  { const bm = v.match(/(?:^|[^A-Z])B\s*[-_.]?\s*(\d{1,2})(?!\d)/) || v.match(/^-\s*(\d{1,2})$/); if(bm) return 'B' + (+bm[1]); }
  if(/^(GF|G)$/.test(v) || /همکف|(?:^|[^A-Z])GF(?:$|[^A-Z])|GROUND/.test(v)) return 'GF';
  if(/پنت|PENT/.test(v)) return byLabel(/پنت/) || phFloorKey(blk) || ok('17');
  if(/فنی|MECH/.test(v)) return byLabel(/فنی/) || ok('18');
  let m;
  if((m = v.match(/طبقه\s*(\d+)/)) || (m = v.match(/(?:^|[\s(])ط\s*\.?\s*(\d+)/)) || (m = v.match(/FL(?:OOR)?\s*[-_.]?\s*(\d+)/))) return String(+m[1]);
  if((m = v.match(/طبقه\s*(اول|یکم|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم|یازدهم|دوازدهم|سیزدهم|چهاردهم|پانزدهم|پونزدهم|شانزدهم|هفدهم|هجدهم|هیجدهم|نوزدهم|بیستم)/))) return String(FL_ORD[m[1]]);
  if((m = v.match(/^(\d{3,4})$/))) return String(Math.floor(+m[1] / 100));
  if((m = v.match(/^(\d{1,2})$/))) return String(+m[1]);
  /* شمارهٔ واحد در متن («واحد ۵۰۲»، «لابی ۱۰۱»): طبقهٔ صاحب همان واحد */
  if((m = v.match(/(?:^|\D)(\d{3,4})(?!\d)/))){ const u = m[1], f = BUILDING.find(x => (!blk || x.blk === blk) && ((x.units || []).indexOf(u) !== -1 || (blk && (x.units || []).indexOf(blk + '-' + u) !== -1))); if(f) return blk ? String(f.key).slice(blk.length + 1) : f.key; if(/واحد/.test(v)) return ok(String(Math.floor(+u / 100))); }
  /* عدد کوتاه سرِ متن: «۵ لابی»، «۵-راهرو» (عدد تهِ متن مثل «اتاق ۲» طبقه نیست) */
  if((m = v.match(/^(\d{1,2})(?=\s|[-·،,]|$)/))) return ok(String(+m[1]));
  return '';
}

/* ---- متن آزاد طبقه (اکسل و فرم فعالیت) ---- */
export const txNorm = v => toEn(String(v == null ? '' : v)).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[‌ٔ]/g, ' ').replace(/\s+/g, ' ').trim();
export const txKey = v => txNorm(v).toLowerCase().replace(/ç/g, 'c').replace(/[\s\-_.]/g, '');
/* «۵»، «طبقه ۵»، «همکف»، «GF»، «B4»، «b-4»، «منفی ۲»، «پنت‌هاوس» … → کلید طبقه */
export function txFloorKey(v){
  const s = txNorm(v).replace(/\s/g, '');
  if(!s) return '';
  if(/چند|همه|کل/.test(s)) return '*';
  const m = s.match(/(?:منفی|زیرزمین|^-|(?:^|[^a-z])b[-_.]?)(\d{1,2})(?!\d)/i);
  if(m) return BUILDING.some(f => f.key === 'B' + (+m[1])) ? 'B' + (+m[1]) : null;
  if(/همکف|^gf$|^0$/i.test(s)) return 'GF';
  if(/هلی/.test(s)) return 'HELIPAD';
  if(/پنت/.test(s)){ const f = BUILDING.find(x => /پنت/.test(x.label)); return f ? f.key : (phFloorKey() || null); }
  if(/فنی|mech/i.test(s)){ const f = BUILDING.find(x => /فنی/.test(x.label)); return f ? f.key : null; }
  const n = s.match(/^(?:طبقه|l|f)?(\d{1,2})$/i);
  if(n && BUILDING.some(f => f.key === String(+n[1]))) return String(+n[1]);
  return null;   // نامعتبر
}
/* ====== طبقهٔ فعالیت، جدا از محل کارکرد ======
   ستون «طبقه» (کلیدها با ویرگول: B4، GF، 5، 3,4,5 یا ALL) اگر پر باشد ملاک است؛
   وگرنه طبقه مثل گزارش روزانه از روی «محل کارکرد» تشخیص داده می‌شود.
   طبقه و محل هیچ‌وقت در یک متن ترکیب نمی‌شوند. */
export const floorLabel = k => (BUILDING.find(f => f.key === k) || {}).label || ('طبقهٔ ' + toFa(k));
export const floorCode = k => (/^\d+$/.test(k) || /^B\d+$/.test(k) || k === 'GF') ? k : floorLabel(k);
/* متن آزاد → کلیدهای طبقه؛ null یعنی نامعتبر */
export function taskFloorParse(v){
  const s = txNorm(v);
  if(!s) return [];
  if(/^all$|چند|همه|کل/i.test(s)) return ['ALL'];
  const L = BUILDING.slice().reverse().map(f => f.key);
  const out = [];
  for(const p of s.split(/\s*[,،/|+]\s*|\s+و\s+/).filter(Boolean)){
    const rg = p.match(/^(.+?)\s*(?:تا|الی|to|~)\s*(.+)$/i) || p.match(/^(\d{1,2})\s*-\s*(\d{1,2})$/);
    if(rg){
      const a = txFloorKey(rg[1]), b = txFloorKey(rg[2]);
      let i = L.indexOf(a), j = L.indexOf(b);
      if(i === -1 || j === -1) return null;
      if(i > j){ const t = i; i = j; j = t; }
      out.push(...L.slice(i, j + 1));
      continue;
    }
    const k = txFloorKey(p);
    if(k === null) return null;
    if(k === '*') return ['ALL'];
    if(k) out.push(k);
  }
  return Array.from(new Set(out));
}
export const taskFloorRaw = r => String(pick(r,T.floor) || '').trim();
export function taskFloorKeysOf(r){
  const ex = taskFloorRaw(r);
  if(ex){
    const ks = ex.split(/[,،]/).map(x => x.trim()).filter(Boolean);
    if(ks.indexOf('ALL') !== -1) return FACADE_KEYS.slice();
    const ok = ks.filter(k => BUILDING.some(f => f.key === k));
    if(ok.length) return ok;
  }
  return floorKeysOf(pick(r,T.pos));
}
export function taskFloorText(r){
  const ks = taskFloorKeysOf(r);
  if(!ks.length) return '';
  if(ks.length > 3) return 'چند طبقه';
  return ks.map(floorLabel).join('، ');
}
/* برای اکسل: کد کوتاه، مثل محل‌های گزارش روزانه */
export function taskFloorCell(r){
  const ks = taskFloorKeysOf(r);
  if(!ks.length) return '';
  if(ks.length >= FACADE_KEYS.length) return 'کل ساختمان';
  return ks.map(floorCode).join('، ');
}
/* محل کارکرد برای نمایش؛ اگر فقط همان طبقه را تکرار می‌کند، نشان داده نمی‌شود */
export function taskPlaceText(r){
  const ps = String(pick(r,T.pos) || '').trim();
  if(!ps) return '';
  const ks = taskFloorKeysOf(r);
  const k = txKey(ps);
  if(ks.length === 1 && (k === txKey(ks[0]) || k === txKey(floorLabel(ks[0])) || k === txKey('طبقه ' + ks[0]))) return '';
  return ps;
}
