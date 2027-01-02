/* «هر عنصری که کلاس A دارد، حتماً B هم دارد» — ثابت‌شده از خود کد، نه از صفحه‌های دیده‌شده (برای tools/cssclean.js).
   همهٔ جاهایی که A ساخته می‌شود پیدا می‌شوند: تگ در رشته‌های HTML، className و classList، و هر رشته یا کلید دیگری که A باشد.
   فقط وقتی همهٔ آن‌ها B (کلاس، شناسه یا نام تگ) را هم قطعاً دارند، A ⇒ B پذیرفته می‌شود. در هر شک (نام پویا، A تنها در یک
   رشته، B ای که جایی برداشته می‌شود) چیزی ادعا نمی‌شود. خروجی: Map از «.A» یا «#A» به مجموعهٔ «.B»، «#B» و «tag». */
const fs = require('fs'), path = require('path'), acorn = require(path.join(__dirname, 'node_modules', 'acorn')), R = path.join(__dirname, '..') + '/';
const H = '\uE000', SP = '\uE001';   /* تکهٔ ناشناخته · تکه‌ای که حتماً با فاصله شروع و تمام می‌شود یا خالی است */
module.exports = function(html){
  const occ = new Map(), gone = new Set(), pre = new Set(), suf = new Set();
  const see = (k, co) => { const c = occ.get(k); if(!c) occ.set(k, new Set(co)); else for(const x of [...c]) if(!co.has(x)) c.delete(x); };
  const NONE = new Set(), alone = t => { see('.' + t, NONE); see('#' + t, NONE); };
  /* واژه‌های آزاد یک متن (نه بعد از . یا # که سلکتور است) */
  const words = s => { for(const m of s.matchAll(/([.#]?)([A-Za-z_][\w-]*)/g)) if(!m[1]) alone(m[2]); };
  const leaves = (n, o) => { if(n.type === 'ConditionalExpression'){ leaves(n.consequent, o); leaves(n.alternate, o); } else if(n.type === 'LogicalExpression'){ leaves(n.right, o); if(n.operator !== '&&') leaves(n.left, o); else o.push(null); } else if(n.type === 'Literal' && typeof n.value === 'string') o.push(n.value); else if(n.type === 'BinaryExpression' && n.operator === '+'){ const L = []; let l = n; while(l.type === 'BinaryExpression' && l.operator === '+') l = l.left; if(l.type === 'Literal' && typeof l.value === 'string' && l.value[0] === ' ') o.push(' x'); else o.push(null); } else o.push(null); return o; };
  const hole = n => { const L = leaves(n, []); return {lead: L.every(x => x !== null && (x === '' || /^\s/.test(x))), trail: L.every(x => x !== null && (x === '' || /\s$/.test(x)))}; };
  const flat = (n, out) => { if(n.type === 'BinaryExpression' && n.operator === '+'){ flat(n.left, out); flat(n.right, out); } else if(n.type === 'Literal' && typeof n.value === 'string') out.push(n.value); else if(n.type === 'TemplateLiteral') n.quasis.forEach((q, i) => { out.push(q.value.cooked == null ? q.value.raw : q.value.cooked); if(i < n.expressions.length) flat(n.expressions[i], out); }); else out.push(n); return out; };
  const classList = (v, extra) => { const def = new Set(extra), T = v.replace(new RegExp(SP, 'g'), ' ').split(/\s+/).filter(Boolean); T.forEach(t => { if(!t.includes(H)) def.add('.' + t); });
    T.forEach(t => { if(!t.includes(H)){ see('.' + t, def); return; } const bare = t.split(H); bare.forEach((b, i) => { if(!b) return; see('.' + b, NONE); if(i < bare.length - 1) pre.add(b); if(i > 0) suf.add(b); }); }); return def; };
  const text = (s, ctx) => { /* s با تکه‌های ناشناخته */
    if(ctx === 'class'){ classList(s, []); return; }
    let rest = ''; let last = 0;
    for(const m of s.matchAll(/<([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^<>"'])*)>?/g)){ rest += s.slice(last, m.index) + ' '; last = m.index + m[0].length; const at = m[2], tag = m[1].toLowerCase(), co = new Set(), whole = m[0].endsWith('>');
      if(!at.startsWith(H)) co.add(tag); const id = /\sid\s*=\s*["']([^"']*)["']/.exec(at); if(id && !id[1].includes(H) && !id[1].includes(SP)) co.add('#' + id[1]);
      const cl = [...at.matchAll(/\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]; let def = co; if(cl.length === 1) def = classList(cl[0][1] || cl[0][2] || '', co); else cl.forEach(c => classList(c[1] || c[2] || '', []));
      if(id && !id[1].includes(H)) see('#' + id[1], new Set([...co].filter(x => x !== '#' + id[1]))); else if(id){ const p = id[1].split(H); if(p[0]) pre.add(p[0]); if(p[p.length - 1]) suf.add(p[p.length - 1]); }
      if(!whole && /class\s*=\s*["'][^"']*$/.test(at)) words(at.replace(/^[\s\S]*class\s*=\s*["']/, ''));
      /* مقدار بقیهٔ ویژگی‌ها (data-k="A" شاید بعداً کلاس شود) */
      words(at.replace(/\s(class|id|style|d|title|placeholder|aria-label|viewBox|points|href|src)\s*=\s*("[^"]*"|'[^']*')/g, ' ').replace(/[\w-]+\s*=/g, ' ')); }
    rest += s.slice(last); for(const m of rest.matchAll(/([A-Za-z_][\w-]*)\uE000/g)) pre.add(m[1]); for(const m of rest.matchAll(/\uE000([\w-]+)/g)) suf.add(m[1]);
    if(/class\s*=\s*["']/.test(rest)) words(rest.replace(/class\s*=\s*["']/g, ' ')); else if(!/^[\s\uE000\uE001]*$/.test(rest)){ const L = rest.trim(); if(/^[\w-]+(\s+[\w-]+)+$/.test(L)){ const T = L.split(/\s+/), co = new Set(T.map(t => '.' + t)); T.forEach(t => { see('.' + t, co); see('#' + t, NONE); }); } else words(rest); } };
  const toText = P => { let s = ''; P.forEach(x => { if(typeof x === 'string'){ s += x; return; } const h = hole(x); s += h.lead && h.trail ? SP : h.lead ? SP + H : h.trail ? H + SP : H; }); return s; };
  const parse = src => { const opt = {ecmaVersion: 'latest', allowReturnOutsideFunction: true}; let ast; try{ ast = acorn.parse(src, {...opt, sourceType: 'script'}); }catch(e){ ast = acorn.parse(src, {...opt, sourceType: 'module'}); }
    const w = (n, ctx) => { if(!n || typeof n !== 'object') return; if(Array.isArray(n)){ n.forEach(x => w(x)); return; } if(!n.type) return;
      if((n.type === 'Literal' && typeof n.value === 'string') || n.type === 'TemplateLiteral' || (n.type === 'BinaryExpression' && n.operator === '+')){ const P = flat(n, []); if(P.some(x => typeof x === 'string')) text(toText(P), ctx); P.forEach(x => { if(typeof x !== 'string') w(x); }); return; }
      if(n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && !n.left.computed && n.left.property.name === 'className'){ w(n.left.object); w(n.right, n.operator === '=' ? 'class' : undefined); return; }
      if(n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.type === 'MemberExpression' && n.callee.object.property.name === 'classList'){ const f = n.callee.property.name; w(n.callee.object.object);
        n.arguments.forEach((a, i) => { if(a.type === 'Literal' && typeof a.value === 'string'){ if(f === 'contains') return; if(f !== 'add') gone.add(a.value); if(f !== 'remove') see('.' + a.value, NONE); } else { const L = f === 'toggle' && i ? [null] : leaves(a, []); if(f !== 'add') L.forEach(x => x && gone.add(x)); w(a); } }); return; }
      if(n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.property.name === 'getElementById' && n.arguments.length === 1 && n.arguments[0].type === 'Literal') return;
      if((n.type === 'Property' || n.type === 'PropertyDefinition') && !n.computed && n.key.type === 'Identifier') alone(n.key.name);
      if(n.type === 'MemberExpression'){ w(n.object); if(n.computed) w(n.property); return; }
      if(n.regex){ return; }
      for(const k in n) if(k !== 'type' && k !== 'start' && k !== 'end' && !(k === 'key' && !n.computed && n.key.type === 'Identifier')) w(n[k]); }; w(ast); };
  const noStyle = html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, ''), outside = noStyle.replace(/<script([^>]*)>([\s\S]*?)<\/script>/g, (a, at, b) => { if(b.trim() && !/type="(?!text\/javascript)/.test(at)) parse(b); return ' '; }).replace(/<!--[\s\S]*?-->/g, '');
  /* متن فارسی و انگلیسی بیرون از تگ‌ها مهم نیست */
  text(outside.replace(/>[^<]*</g, '><')); ['lib/hlp.js', 'lib/cad-core.js', 'lib/cad-render.js', 'lib/cad-open.js'].forEach(f => parse(fs.readFileSync(R + f, 'utf8')));
  const P = [...pre], S = [...suf].filter(x => x[0] === '-' || x[0] === '_'), dyn = t => P.some(p => t.startsWith(p) && t !== p && (p.length > 1 || /^\d+$/.test(t.slice(1)) || t.length <= 3)) || S.some(x => t.endsWith(x));
  const F = new Map(); occ.forEach((co, k) => { const n = k.slice(1); if(!co.size || dyn(n)) return; const good = [...co].filter(b => b !== k && (/^[.#]/.test(b) ? !gone.has(b.slice(1)) : true)); if(good.length) F.set(k, new Set(good)); });
  return F;
};
if(require.main === module){ const F = module.exports(fs.readFileSync(R + 'src/index.html', 'utf8')); let c = 0, t = 0; F.forEach(s => s.forEach(x => /^[.#]/.test(x) ? c++ : t++)); console.log('نام با حقیقت ' + F.size + ' · نام⇒نام ' + c + ' · نام⇒تگ ' + t); if(process.argv[2]) process.argv.slice(2).forEach(k => console.log(k, F.has(k) ? [...F.get(k)].join(' ') : '—')); }
