/* نقشهٔ وابستگی فایل‌های src/app/js: هر فایل چه نامی می‌سازد، چه کسی بیرون از آن به آن دست می‌زند و سطح بالایش چه کاری همان لحظه انجام می‌دهد.
   node tools/deps.js check         ماژول‌های js/lib وابستگی پنهان نداشته باشند (در آزمون‌ها اجرا می‌شود)
   node tools/deps.js               جدول همهٔ فایل‌ها (برای پیدا کردن نامزد بارگذاری تنبل یا ماژول)
   node tools/deps.js admin/db-editor.js [فایل دیگر …]   جزئیات یک گروه: نام‌های خواسته‌شده از بیرون و جای هر کدام */
const fs = require('fs'), path = require('path'), acorn = require(path.join(__dirname, 'node_modules/acorn')), A = path.join(__dirname, '../src/app');
const list = [...fs.readFileSync(path.join(A, 'shell.html'), 'utf8').matchAll(/#include js\/([^ ]+)/g)].map(m => m[1]);
const PAT = (n, out) => { if(!n) return; if(n.type === 'Identifier') out.push(n.name); else if(n.type === 'ObjectPattern') n.properties.forEach(p => PAT(p.value || p.argument, out)); else if(n.type === 'ArrayPattern') n.elements.forEach(e => PAT(e, out)); else if(n.type === 'AssignmentPattern') PAT(n.left, out); else if(n.type === 'RestElement') PAT(n.argument, out); };
/* متن هر فایل همان است که در برنامه می‌نشیند (ماژول‌های lib پس از تبدیل) */
const {layout, EXPORTS} = require('./parts.js'), TXT = {}; layout().rows.forEach(r => { (TXT[r.f] = TXT[r.f] || []).push(r.t); });
function scan(f){
  const src = TXT['js/' + f].join('\n'), ast = acorn.parse(src, {ecmaVersion: 'latest', locations: true, allowReturnOutsideFunction: true}), decl = new Set(), free = new Map(), wset = new Set(), effects = [];
  const fnScope = (n, S) => { const o = []; n.params.forEach(p => PAT(p, o)); if(n.type === 'FunctionExpression' && n.id) o.push(n.id.name); o.push('arguments'); return [...S, new Set(o)]; };
  const hoist = (b, s, top) => { const v = n => { if(!n || typeof n !== 'object') return; if(Array.isArray(n)) return n.forEach(v); if(/Function/.test(n.type || '')){ return; } if(n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(d => { const o = []; PAT(d.id, o); o.forEach(x => s.add(x)); }); for(const k in n) if(k !== 'loc') v(n[k]); }; v(b); };
  const block = (b, s) => b.forEach(n => { if(n.type === 'VariableDeclaration') n.declarations.forEach(d => { const o = []; PAT(d.id, o); o.forEach(x => s.add(x)); }); else if((n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') && n.id) s.add(n.id.name); });
  const use = (name, n, S, depth, w) => { if(S.some(s => s.has(name))) return; if(!free.has(name)) free.set(name, []); free.get(name).push({line: n.loc.start.line, top: depth === 0, w}); };
  const isWin = n => n && n.type === 'Identifier' && (n.name === 'window' || n.name === 'globalThis');
  const walk = (n, S, d) => { if(!n || typeof n !== 'object') return; if(Array.isArray(n)) return n.forEach(x => walk(x, S, d));
    switch(n.type){
      case 'Identifier': return use(n.name, n, S, d);
      case 'MemberExpression': if(isWin(n.object) && !n.computed) return use(n.property.name, n, [], d, 'r'); walk(n.object, S, d); if(n.computed) walk(n.property, S, d); return;
      case 'AssignmentExpression': if(n.left.type === 'MemberExpression' && isWin(n.left.object) && !n.left.computed){ if(d === 0) wset.add(n.left.property.name); else use(n.left.property.name, n, [], d, 'w'); return walk(n.right, S, d); } break;
      case 'Property': if(n.computed) walk(n.key, S, d); return walk(n.value, S, d);
      case 'LabeledStatement': return walk(n.body, S, d); case 'BreakStatement': case 'ContinueStatement': return;
      case 'MethodDefinition': case 'PropertyDefinition': return walk(n.value, S, d);
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': { const s = fnScope(n, S), l = new Set(); s.push(l); if(n.body.type === 'BlockStatement'){ hoist(n.body, l); block(n.body.body, l); } n.params.forEach(p => walk(p, s, d + 1)); const iife = n.__iife; return n.body.type === 'BlockStatement' ? walk(n.body.body, s, iife ? d : d + 1) : walk(n.body, s, iife ? d : d + 1); }
      case 'CallExpression': { const c = n.callee; if(/Function/.test(c.type)) c.__iife = 1; if(c.type === 'MemberExpression' && /Function/.test(c.object.type)) c.object.__iife = 1; break; }
      case 'BlockStatement': case 'StaticBlock': { const s = new Set(); block(n.body, s); return walk(n.body, [...S, s], d); }
      case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': { const s = new Set(); block([n.init || n.left].filter(Boolean), s); S = [...S, s]; break; }
      case 'SwitchStatement': { const s = new Set(); n.cases.forEach(c => block(c.consequent, s)); walk(n.discriminant, S, d); return n.cases.forEach(c => { walk(c.test, [...S, s], d); walk(c.consequent, [...S, s], d); }); }
      case 'CatchClause': { const o = []; PAT(n.param, o); return walk(n.body, [...S, new Set(o)], d); }
      case 'ClassExpression': case 'ClassDeclaration': walk(n.superClass, S, d); return walk(n.body.body, S, d);
    } for(const k in n) if(k !== 'loc' && k !== 'type') walk(n[k], S, d); };
  hoist(ast.body, decl); block(ast.body, decl); ast.body.forEach(n => { if(!/^(FunctionDeclaration|VariableDeclaration|ClassDeclaration)$/.test(n.type)) effects.push(n.loc.start.line + ': ' + src.slice(n.start, n.start + 90).replace(/\s+/g, ' ')); });
  walk(ast.body, [new Set()], 0); const own = new Set([...decl, ...wset]);
  return {f, size: Buffer.byteLength(src), own, decl, free, effects};
}
const M = list.map(scan), owner = new Map(); M.forEach(m => m.own.forEach(x => { if(!owner.has(x)) owner.set(x, []); owner.get(x).push(m); }));
const outside = g => { const O = []; const names = new Set(g.flatMap(m => [...m.own])); M.forEach(m => { if(g.includes(m)) return; m.free.forEach((u, x) => { if(names.has(x) && !owner.get(x).some(o => !g.includes(o) && o === m)) u.forEach(y => O.push({x, f: m.f, ...y})); }); }); return O; };
module.exports = {M, owner, outside};
/* قرارداد ماژول‌ها: فقط به import خودش و امکانات خود JS وابسته باشد (نه صفحه، نه برنامه)، نامش جای دیگری دوباره ساخته نشود
   و کسی آن را از window نخواند */
const JS = new Set('Object Array String Number Boolean Math Date JSON Map Set WeakMap WeakSet RegExp Intl parseInt parseFloat isNaN isFinite undefined NaN Infinity Symbol Error TypeError Promise encodeURIComponent decodeURIComponent TextDecoder Uint8Array Float32Array DataView'.split(' '));
/* آنچه مرورگر یا کتابخانه‌های جدا (lib/) می‌سازند. هر نام دیگری که خوانده شود ولی هیچ فایلی آن را نسازد، خطاست:
   چنین نامی یا دکمه را بی‌صدا از کار می‌اندازد (ReferenceError) یا پشت typeof / window.x هیچ‌وقت اجرا نمی‌شود */
const WEB = new Set(('window getSelection document navigator location history localStorage sessionStorage indexedDB caches crypto performance console fetch alert confirm prompt open atob btoa Function '
  + 'setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame requestIdleCallback getComputedStyle createImageBitmap addEventListener removeEventListener dispatchEvent '
  + 'scrollTo scrollBy scrollX scrollY innerWidth innerHeight devicePixelRatio visualViewport isSecureContext CSS Element Node NodeFilter Event CustomEvent MouseEvent DOMParser File FileReader Blob URL URLSearchParams Response Image FontFace DecompressionStream Audio AudioContext webkitAudioContext '
  + 'AbortController MediaRecorder BarcodeDetector Notification Storage HTMLInputElement HTMLSelectElement MutationObserver IntersectionObserver ResizeObserver matchMedia TextEncoder TextDecoder Uint8Array Uint32Array XMLHttpRequest Worker OffscreenCanvas XLSX xlsBook jspdf jsQR qrcode pdfjsLib').split(' '));
function check(){ const err = []; const made = new Set(M.flatMap(m => [...m.free].filter(([, u]) => u.some(y => y.w === 'w')).map(([x]) => x)));
  M.forEach(m => m.free.forEach((u, x) => { if(!owner.has(x) && !made.has(x) && !JS.has(x) && !WEB.has(x)) err.push(m.f + ':' + u[0].line + ' «' + x + '» هیچ‌جا ساخته نشده'); }));
  Object.keys(EXPORTS).forEach(f => { const m = M.find(x => 'js/' + x.f === f), im = new Set([...fs.readFileSync(path.join(A, f), 'utf8').matchAll(/^import \{([^}]+)\}/gm)].flatMap(x => x[1].split(',').map(y => y.trim())));
    m.free.forEach((u, x) => { if(!JS.has(x) && !im.has(x) && !EXPORTS[f].includes(x)) err.push(f + ':' + u[0].line + ' به «' + x + '» وابسته است که import نشده'); }); im.forEach(x => { if(!m.free.has(x)) err.push(f + ' «' + x + '» را import کرده ولی لازم ندارد'); });
    EXPORTS[f].forEach(x => { owner.get(x).filter(o => o !== m).forEach(o => err.push(o.f + ' نام «' + x + '» ماژول ' + f + ' را دوباره می‌سازد'));
      Object.keys(TXT).forEach(g => TXT[g].forEach((t, i) => { if(t.includes('window.' + x) && new RegExp('window\\.' + x + '\\b').test(t)) err.push(g + ':' + (i + 1) + ' «window.' + x + '» — نام ماژول روی window نیست؛ خود ' + x + ' را بنویسید'); })); }); });
  if(err.length){ console.log(err.join('\n')); process.exit(1); } console.log('deps: ' + Object.keys(EXPORTS).length + ' ماژول، ' + Object.values(EXPORTS).flat().length + ' نام، بی‌وابستگی پنهان'); }
if(require.main === module){ const a = process.argv.slice(2);
  if(a[0] === 'check') check(); else if(a.length){ const g = M.filter(m => a.includes(m.f)); console.log('گروه', g.map(m => m.f).join(' '), (g.reduce((s, m) => s + m.size, 0) >> 10) + 'KB'); const O = {}; outside(g).forEach(u => (O[u.x] = O[u.x] || []).push(u.f + ':' + u.line + (u.top ? '(!)' : ''))); Object.entries(O).forEach(([x, s]) => console.log('  ' + x + ' ← ' + s.join(' '))); g.forEach(m => m.effects.forEach(e => console.log('  اثر ' + m.f + ':' + e))); }
  else M.map(m => { const O = outside([m]); return [m.size >> 10, new Set(O.map(o => o.x)).size, O.filter(o => o.top).length, m.effects.length, m.f]; }).sort((x, y) => x[1] - y[1]).forEach(r => console.log(r[0] + 'KB', 'نام‌خواسته ' + r[1], 'در شروع ' + r[2], 'اثر ' + r[3], r[4])); }
