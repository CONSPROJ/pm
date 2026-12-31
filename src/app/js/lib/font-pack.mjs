/* بستهٔ فونت: از میان فایل‌هایی که فروشگاه می‌دهد (چند خانواده، چند قالب، نسخهٔ عدد فارسی، نسخهٔ متغیر)
   همان چند فایلی که سایت لازم دارد. فقط نام فایل خوانده می‌شود؛ درستی خود فونت در admin/site-font.js سنجیده می‌شود. */
const FP_W = [[/ultra ?light|extra ?light/, 200], [/thin|hairline/, 100], [/light/, 300], [/demi ?bold|semi ?bold|debd|\bdemi\b/, 600], [/extra ?bold|ultra ?bold/, 800], [/extra ?black|ultra ?black|black|heavy|\bfat\b/, 900], [/bold/, 700], [/medium/, 500], [/regular|normal|book|roman/, 400]];
const FP_SPLIT = s => s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2').replace(/[-_.()[\]+,]+/g, ' ').replace(/\s+/g, ' ').trim();
const FP_VAR = /\b(variable|var|vf)\b|(?:^| )[A-Z]*[A-Z]V(?:F)?(?= |$)|\bwght\b/i;
const FP_FA = /fa ?num|farsi ?digits?|\bfd\b/i, FP_BAD = /italic|oblique|\bslant|without ?latin|\bwol\b|\bnon ?latin\b|\bui\b/i;

/* نام یک فایل: خانواده، وزن، قالب و نشانه‌ها؛ فایل نامربوط null */
export function fontFile(path){
  const base = String(path || '').split('/').pop(), m = /^(.+)\.(woff2|woff|ttf|otf)$/i.exec(base); if(!m || base.startsWith('.') || /__MACOSX/.test(path)) return null;
  const s = FP_SPLIT(m[1].replace(/(^|[-_ ])x-?(bold|black)/i, '$1extra$2')), l = s.toLowerCase(), w = FP_W.find(x => x[0].test(l)), v = FP_VAR.test(s) || /\/(variable|vf)\//i.test('/' + path);
  let fam = l; FP_W.forEach(x => { fam = fam.replace(new RegExp(x[0].source, 'g'), ' '); });
  fam = fam.replace(/fa ?num|farsi ?digits?|\bfd\b|\bweb\b|\b(variable|var|vf|wght)\b|\bv?\d+(\.\d+)*\b/g, ' ').replace(/\s+/g, ' ').trim();
  if(v) fam = fam.replace(/ ?v(f)?$/, '').trim();
  return {path, base, ext: m[2].toLowerCase(), w: w ? w[1] : 400, v, fa: FP_FA.test(s), bad: FP_BAD.test(s) || /\/(without-latin|non-latin)\//i.test(path), fam: fam || l};
}
/* گروه‌ها بر پایهٔ خانواده: هر کدام فایل متغیر (اگر باشد) و حداکثر چهار وزن ثابت. اول سبک‌ترین قالب، بعد نسخه‌ای که عدد لاتین را دست‌نخورده می‌گذارد */
const FP_EXT = ['woff2', 'woff', 'ttf', 'otf'];
export function fontPick(paths){
  const F = (paths || []).map(fontFile).filter(Boolean), ok = F.filter(f => !f.bad), G = new Map();
  (ok.length ? ok : F).forEach(f => { const k = f.fam.replace(/ /g, ''); if(!G.has(k)) G.set(k, []); G.get(k).push(f); });
  const best = (a, b) => FP_EXT.indexOf(a.ext) - FP_EXT.indexOf(b.ext) || a.fa - b.fa || a.path.length - b.path.length;
  return Array.from(G.values()).map(L => {
    const V = L.filter(f => f.v).sort(best)[0] || null, S = new Map();
    L.filter(f => !f.v).sort(best).forEach(f => { if(!S.has(f.w)) S.set(f.w, f); });
    const near = (w, L0) => L0.map(x => S.get(x)).find(Boolean) || null;
    const st = Array.from(new Set([near(400, [400, 300, 500]), near(500, [500, 600]), near(700, [700, 600]), near(800, [800, 900])].filter(Boolean)));
    const nm = (V || st[0] || L[0]).base.replace(/\.\w+$/, '');
    return {name: fontName(nm), v: V, files: st, n: L.length};
  }).filter(g => g.v || g.files.length).sort((a, b) => b.n - a.n).filter((g, i, A) => A.findIndex(x => x.name === g.name) === i);
}
/* نام نمایشی: «IRANSansX-Regular» ← «IRANSansX» */
export function fontName(s){ let t = String(s || '').replace(/\.\w+$/, ''); t = t.replace(/[-_ ]?(ultra|extra|demi|semi)?[-_ ]?(thin|light|regular|normal|medium|bold|black|heavy)$/i, '').replace(/[-_ ]?(variable|VF|wght)$/i, '').replace(/\(?fa-?num\)?/i, '').replace(/[-_ ]+$/, ''); t = t.replace(/\[[^\]]*\]?/g, ''); return t || String(s || ''); }

/* خواندن فایل zip بی‌کتابخانه: فهرست از انتهای فایل، و هر فایل فقط وقتی خواسته شد باز می‌شود (inflate از بیرون می‌آید) */
export function zipList(buf){
  const d = new DataView(buf), n = buf.byteLength; let e = n - 22; const lo = Math.max(0, n - 66000);
  while(e >= lo && d.getUint32(e, true) !== 0x06054b50) e--; if(e < lo || e < 0) return null;
  let p = d.getUint32(e + 16, true); const cnt = d.getUint16(e + 10, true), out = [], u8 = new TextDecoder('utf-8');
  for(let i = 0; i < cnt && p + 46 <= n && d.getUint32(p, true) === 0x02014b50; i++){
    const nl = d.getUint16(p + 28, true); out.push({path: u8.decode(new Uint8Array(buf, p + 46, nl)), how: d.getUint16(p + 10, true), size: d.getUint32(p + 20, true), full: d.getUint32(p + 24, true), at: d.getUint32(p + 42, true)});
    p += 46 + nl + d.getUint16(p + 30, true) + d.getUint16(p + 32, true); }
  return out;
}
export async function zipRead(buf, f, inflate){
  const d = new DataView(buf), s = f.at + 30 + d.getUint16(f.at + 26, true) + d.getUint16(f.at + 28, true), raw = buf.slice(s, s + f.size);
  if(!f.how) return raw; if(f.how !== 8) throw new Error('این فایل zip باز نشد؛ بازش کنید و فایل‌های woff2 داخلش را انتخاب کنید.');
  return await inflate(raw);
}
/* قالب واقعی فایل از چهار بایت اولش */
export function fontKind(buf){ const b = new Uint8Array(buf, 0, Math.min(4, buf.byteLength)), s = String.fromCharCode(...b); return s === 'wOF2' ? 'woff2' : s === 'wOFF' ? 'woff' : s === 'OTTO' ? 'otf' : s === 'true' || (b[0] === 0 && b[1] === 1 && b[2] === 0) ? 'ttf' : s.startsWith('PK') ? 'zip' : s.startsWith('Rar') ? 'rar' : ''; }
