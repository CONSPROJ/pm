/* توکن رنگ: رنگ‌های پرتکرار CSS یک بار در css/005-palette.css نام می‌گیرند و همه‌جا با var() می‌آیند؛
   سایه‌هایی که چشم از هم جدا نمی‌کند (ΔE2000 ≤ ۱٫۵) به همان توکن می‌رسند.
   node tools/tokens.js check    خطا اگر رنگی که توکن دارد خام نوشته شده باشد (در آزمون‌ها)
   node tools/tokens.js          گزارش   ·   node tools/tokens.js write   اعمال (بار دوم چیزی را عوض نمی‌کند) */
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '../src/app/css'), PAL = '005-palette.css', SCL = '006-scale.css', W = process.argv[2] === 'write', MIN = 14, DE = 1.5;
const files = fs.readdirSync(D).filter(f => /\.css$/.test(f) && f !== PAL && f !== SCL && f !== '900-boot-screen.css').sort(), src = {}; files.forEach(f => src[f] = fs.readFileSync(path.join(D, f), 'utf8'));
const hex6 = h => { h = h.slice(1).toLowerCase(); return h.length === 3 ? h.replace(/./g, '$&$&') : h; };
const lab = h => { const c = [0, 2, 4].map(i => { const v = parseInt(h.substr(i, 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const x = f((.4124 * c[0] + .3576 * c[1] + .1805 * c[2]) / .95047), y = f(.2126 * c[0] + .7152 * c[1] + .0722 * c[2]), z = f((.0193 * c[0] + .1192 * c[1] + .9505 * c[2]) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const de = (p, q) => { const R = Math.PI / 180, [L1, a1, b1] = p, [L2, a2, b2] = q, cm = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2, g = .5 * (1 - Math.sqrt(cm ** 7 / (cm ** 7 + 25 ** 7))), A1 = a1 * (1 + g), A2 = a2 * (1 + g), C1 = Math.hypot(A1, b1), C2 = Math.hypot(A2, b2),
  hu = (b, a) => a || b ? (Math.atan2(b, a) / R + 360) % 360 : 0, h1 = hu(b1, A1), h2 = hu(b2, A2); let dh = C1 * C2 ? h2 - h1 : 0; if(dh > 180) dh -= 360; if(dh < -180) dh += 360; const dH = 2 * Math.sqrt(C1 * C2) * Math.sin(dh / 2 * R), Lm = (L1 + L2) / 2, Cm = (C1 + C2) / 2; let hm = h1 + h2; if(C1 * C2) hm = Math.abs(h1 - h2) > 180 ? (hm + 360) / 2 : hm / 2;
  const T = 1 - .17 * Math.cos((hm - 30) * R) + .24 * Math.cos(2 * hm * R) + .32 * Math.cos((3 * hm + 6) * R) - .2 * Math.cos((4 * hm - 63) * R), SL = 1 + .015 * (Lm - 50) ** 2 / Math.sqrt(20 + (Lm - 50) ** 2), SC = 1 + .045 * Cm, SH = 1 + .015 * Cm * T, RT = -2 * Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * R);
  return Math.sqrt(((L2 - L1) / SL) ** 2 + ((C2 - C1) / SC) ** 2 + (dH / SH) ** 2 + RT * (C2 - C1) / SC * dH / SH); };
/* فقط مقدارها: گزینش‌گر (#id)، توضیح، رشته و url() دست نمی‌خورد */
const walk = (s, fn) => s.replace(/\/\*[\s\S]*?\*\/|"[^"]*"|'[^']*'|url\([^)]*\)|[\w-]+\s*:[^;{}]*(?=[;}])/g, m => /^(\/\*|"|'|url)/.test(m) ? m : m.replace(/"[^"]*"|'[^']*'|url\([^)]*\)|#[0-9a-f]+\b/gi, x => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(x) ? fn(x) : x));
const palF = path.join(D, PAL), pal = fs.existsSync(palF) ? [...fs.readFileSync(palF, 'utf8').matchAll(/--([a-z]+-\d+[a-z]?):#([0-9a-f]{6})/g)].map(m => ({n: m[1], h: m[2], lab: lab(m[2])})) : [];
/* گردی و قلم: چند پلهٔ ثابت. گردی رو به بالا می‌رود (گوشه‌ای که از نصف ارتفاع بزرگ‌تر است گرد می‌ماند)؛ قلم به نزدیک‌ترین پله، حداکثر ۱ پیکسل */
const RAD = [4, 6, 8, 10, 12, 14, 16, 18, 22, 24, 28], FS = [8, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 15, 16, 18, 20, 22, 24, 26, 28];
const radT = v => v >= 99 ? 'var(--r-pill)' : v < 3 || v > 28 ? null : 'var(--r-' + RAD.find(x => x >= v) + ')';
const fsT = v => { if(v < 7 || v > 29) return null; const b = FS.reduce((a, x) => Math.abs(x - v) < Math.abs(a - v) || (Math.abs(x - v) === Math.abs(a - v) && v > 16) ? x : a); return 'var(--fs-' + String(b).replace('.', '-') + ')'; };
let sized = 0; const PX = /(?<![\w.-])(\d*\.?\d+)px(?![\w])/g;
const sizes = s => s.replace(/\/\*[\s\S]*?\*\/|"[^"]*"|'[^']*'|(?<![\w-])(border(?:-[a-z]+)*-radius|font-size|font)(\s*:\s*)([^;{}]*)(?=[;}])/g, (m, k, c, v) => { if(!k || /\(/.test(v.replace(/var\(--[\w-]+\)/g, ''))) return m; let done = /var\(--fs/.test(v);
  return k + c + v.replace(PX, (x, n) => { if(k === 'font' && done) return x; done = true; const t = /radius/.test(k) ? radT(+n) : fsT(+n); if(!t) return x; sized++; return t; }); });
files.forEach(f => { const o = sizes(src[f]); if(W && o !== src[f]) fs.writeFileSync(path.join(D, f), o); src[f] = o; });
if(W) fs.writeFileSync(path.join(D, SCL), '/* پله‌های گردی گوشه و اندازهٔ قلم — مقدار تازه از همین‌ها انتخاب شود (tools/tokens.js) */\n:root{\n  ' + RAD.map(x => '--r-' + x + ':' + x + 'px;').join(' ') + ' --r-pill:999px;\n  ' + FS.map(x => '--fs-' + String(x).replace('.', '-') + ':' + x + 'px;').join(' ') + '\n}\n');
const cnt = {}; files.forEach(f => walk(src[f], x => { const h = hex6(x); if(h !== 'ffffff' && h !== '000000') cnt[h] = (cnt[h] || 0) + 1; return x; }));
const near = h => { const L = lab(h); let b = null, d = DE; pal.forEach(t => { const e = t.h === h ? -1 : de(t.lab, L); if(e <= d){ d = e; b = t; } }); return b; };
const name = h => { const [L, a, b] = lab(h), C = Math.hypot(a, b), H = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360;
  const k = C < 7 ? 'gray' : H < 48 ? 'red' : H < 66 ? 'orange' : H < 92 ? 'amber' : H < 125 ? 'olive' : H < 172 ? 'green' : H < 215 ? 'teal' : H < 295 ? 'blue' : H < 325 ? 'violet' : 'pink'; let n = k + '-' + Math.round(L), i = 0; while(pal.some(t => t.n === n + (i ? 'abcdefgh'[i] : ''))) i++; return n + (i ? 'abcdefgh'[i] : ''); };
Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).forEach(h => { if(near(h)) return; const L = lab(h), w = Object.keys(cnt).reduce((s, k) => s + (de(L, lab(k)) <= DE ? cnt[k] : 0), 0); if(w >= MIN) pal.push({n: name(h), h, lab: L}); });
let moved = 0; const left = new Set(); files.forEach(f => { const o = walk(src[f], x => { const h = hex6(x); if(h === 'ffffff' || h === '000000') return x; const t = near(h); if(!t){ left.add(h); return x; } moved++; return 'var(--' + t.n + ')'; }); if(W && o !== src[f]) fs.writeFileSync(path.join(D, f), o); });
if(W){ const G = {}; pal.sort((a, b) => a.lab[0] - b.lab[0]).forEach(t => { const k = t.n.split('-')[0]; (G[k] = G[k] || []).push('--' + t.n + ':#' + t.h + ';'); });
  fs.writeFileSync(palF, '/* پالت رنگ سایت — تنها جای تعریف رنگ خام. نام = رنگ و روشنایی (۰ تیره تا ۱۰۰ روشن). رنگ معنایی (متن، هشدار، …) در 020-base-and-header.css.\n   رنگ تازه: اول از همین‌ها؛ بعد «node tools/tokens.js write». */\n:root{\n' + Object.keys(G).sort().map(k => '  ' + G[k].join(' ')).join('\n') + '\n}\n'); }
console.log('توکن ' + pal.length + ' · تبدیل ' + moved + ' · رنگ خام مانده ' + left.size + ' یکتا · گردی و قلم ' + sized);
if(process.argv[2] === 'check' && (moved || sized)){ console.log('✗ رنگ، گردی یا قلم خامی هست که توکن دارد؛ «node tools/tokens.js write»'); process.exit(1); }
