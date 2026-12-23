/* هر سلکتور یک‌جا: قاعده‌هایی با سلکتور و شرط (@media…) عین هم که در چند جای CSS پخش‌اند یکی می‌شوند.
   جابه‌جایی فقط وقتی انجام می‌شود که ثابت شود نتیجه عوض نمی‌شود: بین جای کهنه و تازه هیچ قاعده‌ای نباشد که با همان
   اولویت (ویژگی سلکتور و !important) همان ویژگی یا کوتاه‌نویسش را بنویسد و بتواند همان عنصر را بگیرد. در شک، دست نمی‌خورد.
   اجرا: node tools/parts.js join; node tools/cssmerge.js src/index.html [--dry]; node tools/parts.js import src/index.html; node tools/parts.js tidy */
const fs = require('fs'), path = require('path'), T = require(path.join(__dirname, 'node_modules', 'css-tree'));
const [,, src, flag] = process.argv, html = fs.readFileSync(src, 'utf8');
const cmp = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
/* ویژگی سلکتور؛ :is/:not/:has بیشینهٔ گزینه‌ها، :where صفر. چیزی که مطمئن نیستیم ← null */
function spec(sel){ let r = [0, 0, 0], bad = false; const add = t => { if(!t) bad = true; else r = r.map((v, i) => v + t[i]); };
  sel.children.forEach(n => { const t = n.type;
    if(t === 'IdSelector') add([1, 0, 0]); else if(t === 'ClassSelector' || t === 'AttributeSelector') add([0, 1, 0]);
    else if(t === 'TypeSelector') add(n.name === '*' ? [0, 0, 0] : [0, 0, 1]); else if(t === 'Combinator') return;
    else if(t === 'PseudoElementSelector'){ if(n.children) bad = true; else add([0, 0, 1]); }
    else if(t === 'PseudoClassSelector'){ const k = n.name.toLowerCase(); if(k === 'where') return;
      if(/^(before|after|first-line|first-letter)$/.test(k)) return add([0, 0, 1]);
      if(/^(is|not|has|matches)$/.test(k)){ const L = n.children && n.children.first; if(!L || L.type !== 'SelectorList') return add(null); const S = L.children.toArray().map(spec); return S.some(x => !x) ? add(null) : add(S.sort(cmp).pop()); }
      if(n.children && !/^(nth-|dir|lang)/.test(k)) return add(null);
      if(n.children && n.children.first && n.children.first.type === 'Nth' && n.children.first.selector) return add(null); add([0, 1, 0]); }
    else bad = true; });
  return bad ? null : r; }
/* هدف سلکتور: تگ، شناسه و شبه‌عنصر — دو هدف با تگ، شناسه یا شبه‌عنصرِ متفاوت هرگز یک جعبه نیستند */
function subj(sel){ const o = {tag: '', id: '', pe: ''}; sel.children.forEach(n => { if(n.type === 'Combinator'){ o.tag = o.id = o.pe = ''; return; }
    if(n.type === 'TypeSelector' && n.name !== '*') o.tag = n.name.toLowerCase(); if(n.type === 'IdSelector') o.id = n.name;
    if(n.type === 'PseudoElementSelector' || (n.type === 'PseudoClassSelector' && /^(before|after|first-line|first-letter)$/i.test(n.name))) o.pe = n.name.toLowerCase(); }); return o; }
const apart = (a, b) => a.pe !== b.pe || (a.tag && b.tag && a.tag !== b.tag) || (a.id && b.id && a.id !== b.id);
/* خانوادهٔ ویژگی: کوتاه‌نویس‌ها و نام‌های منطقی/فیزیکیِ یک چیز در یک خانواده‌اند */
const FAM = [[/^(top|right|bottom|left|inset.*)$/, 'inset'], [/^(font.*|line-height)$/, 'font'], [/^(align|justify|place)-/, 'place'], [/^((row|column|grid|grid-row|grid-column)-)?gap$/, 'gap'], [/^(columns|column-.*)$/, 'column'],
  [/^(min-|max-)?(width|inline-size)$/, (m, p) => (m[1] || '') + 'w'], [/^(min-|max-)?(height|block-size)$/, (m, p) => (m[1] || '') + 'h'], [/^(white-space.*|text-wrap.*)$/, 'wrap'], [/^(overflow-wrap|word-wrap)$/, 'owrap'], [/^(translate|rotate|scale)$/, m => m[1]], [/^page-break|^break-/, 'break']];
const bare = p => p.startsWith('--') ? p : p.replace(/^-(webkit|moz|ms|o)-/, '');
const fam = p0 => { const p = bare(p0); if(p.startsWith('--')) return p; for(const [r, f] of FAM){ const m = r.exec(p); if(m) return typeof f === 'string' ? f : f(m); } return p.split('-')[0]; };
/* در یک خانواده، دو ویژگی ساده و مستقل با هم کاری ندارند */
const SOLO = /^(font-(size|weight|family|style)|line-height|text-(align|decoration|overflow|transform|shadow|indent|align-last)|(margin|padding)-(top|right|bottom|left)|top|right|bottom|left|align-(items|self|content)|justify-(content|items|self)|flex-(direction|wrap|grow|shrink|basis)|border-radius|grid-template-(columns|rows|areas)|grid-(row|column|area|auto-flow)|overflow-(x|y)|background-(color|image|size|position|repeat|clip)|scroll-(behavior|snap-type|snap-align)|user-select|object-(fit|position))$/;
const GRID = /^grid-(row|column|area)$/;
const clash = (a, b) => { a = bare(a); b = bare(b); if(a === b) return true; if(a.startsWith('--') || b.startsWith('--')) return false;
  const ra = a === 'border-radius', rb = b === 'border-radius'; if(ra !== rb && /^border/.test(a) && /^border/.test(b) && !/radius/.test(ra ? b : a)) return false;
  return !(SOLO.test(a) && SOLO.test(b)) || (GRID.test(a) && GRID.test(b)); };

const noJs = html.replace(/<script[\s>][\s\S]*?<\/script>/g, m => ' '.repeat(m.length));   // «<style» داخل رشته‌های JS استایل صفحه نیست
const blocks = [...noJs.matchAll(/<style(\s[^>]*)?>([\s\S]*?)<\/style>/g)].map(m => ({at: m.index + m[0].indexOf('>') + 1, css: m[2]}));
const R = [], IDX = new Map(); let ALL = [];
const put = e => { const L = IDX.get(e.f) || IDX.set(e.f, []).get(e.f); let i = L.length; while(i && L[i - 1].o > e.o) i--; L.splice(i, 0, e); };
blocks.forEach((B, bi) => { const css = B.css, ast = T.parse(css, {positions: true, parseValue: false, parseAtrulePrelude: false, parseCustomProperty: false}), tx = n => css.slice(n.loc.start.offset, n.loc.end.offset);
  (function walk(n, chain, odd){
    if(n.type === 'Atrule'){ if(/keyframes|font-face|page|property|counter-style/i.test(n.name)) return; if(/^(layer|scope|starting-style|container)$/i.test(n.name)) odd = true;
      chain = chain.concat('@' + n.name + ' ' + (n.prelude ? tx(n.prelude).replace(/\s+/g, '').toLowerCase() : '')); }
    if(n.type === 'Raw') throw new Error('CSS خوانده نشد: ' + tx(n).slice(0, 80));
    if(n.type === 'Rule'){ const ok = n.prelude.type === 'SelectorList', S = ok ? n.prelude.children.toArray() : [], r = {o: R.length, bi, n, dead: false, pre: [], post: [], moved: 0};
      r.sp = S.map(spec); r.sj = S.map(subj); const D = [], kids = n.block.children.toArray(); r.odd = odd || !ok || r.sp.some(x => !x) || kids.some(x => x.type !== 'Declaration');
      kids.forEach(d => { if(d.type === 'Declaration') D.push({p: d.property.toLowerCase(), imp: !!d.important, t: tx(d).replace(/\s+/g, '')}); }); r.D = D;
      r.key = bi + '|' + chain.join('|') + '|' + tx(n.prelude).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([,>+~])\s*/g, '$1').trim(); r.body = css.slice(n.block.loc.start.offset + 1, n.block.loc.end.offset - 1).trim();
      R.push(r); D.forEach(d => { const e = Object.assign({o: r.o, r}, d, {f: fam(d.p)}); put(e); if(d.p === 'all') ALL.push(e); });
      kids.forEach(x => { if(x.type !== 'Declaration') walk(x, chain.concat('&' + r.o), true); }); return; }
    if(n.children) n.children.forEach(c => walk(c, chain, odd)); if(n.block) walk(n.block, chain, odd); })(ast, [], false); });
/* قاعدهٔ r از جای خودش به جای q برود: همهٔ اعلان‌هایش در برابر قاعده‌های میانی */
function free(r, q){ const a = Math.min(r.o, q.o), b = Math.max(r.o, q.o);
  return r.D.every(d => { if(d.p === 'all') return false; const L = (IDX.get(fam(d.p)) || []).concat(ALL); let lo = 0;
    for(const e of L){ if(e.o <= a || e.o >= b || e.r.dead) continue; if(e.p !== 'all' && !clash(e.p, d.p)) continue; if(e.imp !== d.imp) continue; if(e.p === d.p && e.t === d.t) continue;
      if(e.r.odd) return false;
      if(e.r.sp.some((s, i) => r.sp.some((s2, k) => cmp(s, s2) === 0 && !apart(e.r.sj[i], r.sj[k])))) return false; } return true; }); }
/* توضیحِ بالای قاعده که پس از رفتن آن بی‌صاحب می‌ماند، همراهش می‌رود (قاعده‌های رفتهٔ بین توضیح و این یکی حساب نیستند) */
function lead(r){ const css = blocks[r.bi].css; let a = r.n.loc.start.offset, b = r.n.loc.end.offset; if(!r.odd) for(let k = r.o - 1; k >= 0 && R[k].bi === r.bi && R[k].dead && !css.slice(R[k].n.loc.end.offset, a).trim(); k--) a = R[k].n.loc.start.offset;
  for(let k = r.o + 1; k < R.length && R[k].bi === r.bi && R[k].dead && !css.slice(b, R[k].n.loc.start.offset).trim(); k++) b = R[k].n.loc.end.offset;
  const m = /\/\*(?:(?!\*\/)[\s\S])*\*\/\s*$/.exec(css.slice(Math.max(0, a - 900), a)); if(!m || !/^\s*(\/\*|\}|$)/.test(css.slice(b, b + 200))) return null; return {a: a - m[0].length, b: a - m[0].length + m[0].trimEnd().length, t: m[0].trim()}; }
const CUT = [];
function move(r, q, up){ const c = lead(r); if(c && !CUT.some(x => x.bi === r.bi && x.a === c.a)){ CUT.push({bi: r.bi, a: c.a, b: c.b}); if(!/={6}/.test(c.t)) r.pre.unshift(c.t); }
  const end = s => /[;}]$|\*\/$/.test(s) ? s : s + ';', all = [...r.pre, r.body, ...r.post].filter(Boolean).map(end); if(up) q.post.push(...all); else q.pre.unshift(...all);
  r.dead = true; r.D.forEach(d => put(Object.assign({o: q.o, r: q}, d, {f: fam(d.p)}))); q.D = up ? q.D.concat(r.D) : r.D.concat(q.D); }
const G = new Map(); R.forEach(r => { if(!r.odd && !/\|:root$/.test(r.key)) (G.get(r.key) || G.set(r.key, []).get(r.key)).push(r); });
/* توکن‌ها (:root) در فایل خودشان می‌مانند */
let up = 0, down = 0, stay = 0;
G.forEach(L => { if(L.length < 2) return; const keep = [L[0]];
  L.slice(1).forEach(r => { for(let i = keep.length - 1; i >= 0; i--) if(free(r, keep[i])){ move(r, keep[i], true); up++; return; }
    const p = keep[keep.length - 1]; if(free(p, r)){ move(p, r, false); keep[keep.length - 1] = r; down++; return; } keep.push(r); stay++; }); });
let out = '', last = 0;
blocks.forEach((B, bi) => { let css = B.css; R.filter(r => r.bi === bi && (r.dead || r.pre.length || r.post.length)).map(r => ({at: r.n.loc.start.offset, r})).concat(CUT.filter(c => c.bi === bi).map(c => ({at: c.a, c}))).sort((a, b) => b.at - a.at).forEach(({r, c}) => {
    if(c){ let a = css.lastIndexOf('\n', c.a - 1) + 1; if(css.slice(a, c.a).trim() || css[c.b] !== '\n') a = c.a; css = css.slice(0, a) + css.slice(a < c.a || css[c.b] === '\n' && (c.a === 0 || css[c.a - 1] === '\n') ? c.b + 1 : c.b); return; }
    let a = r.n.loc.start.offset, b = r.n.loc.end.offset;
    if(r.dead){ const ls = css.lastIndexOf('\n', a - 1) + 1; let le = css.indexOf('\n', b); if(le < 0) le = css.length; if(!css.slice(ls, a).trim() && !css.slice(b, le).trim()){ a = ls; b = le + 1; } else while(css[b] === ' ') b++; css = css.slice(0, a) + css.slice(b); return; }
    const A = r.n.block.loc.start.offset + 1, Z = r.n.block.loc.end.offset - 1, inner = css.slice(A, Z), body = inner.replace(/\s+$/, ''), nl = inner.slice(body.length), wide = /\n/.test(inner.trim()), J = wide ? '\n    ' : ' ';
    css = css.slice(0, A) + (r.pre.length ? (wide ? J : '') + r.pre.join(J) + (wide ? '' : ' ') : '') + body + (r.post.length ? (/[;}]$|\*\/$/.test(body) || !body.trim() ? '' : ';') + J + r.post.join(J) : '') + nl + css.slice(Z); });
  for(let k = 0; k < 3; k++) css = css.replace(/[ \t]*@(media|supports)[^{};]*\{\s*\}[ \t]*\n?/g, '');
  out += html.slice(last, B.at) + css; last = B.at + B.css.length; });
out += html.slice(last); console.log('یکی شد: ' + (up + down) + ' قاعده (' + up + ' به جای اول، ' + down + ' به جای بعدی) · جدا ماند چون شاید اثر داشت: ' + stay + ' · ' + R.length + ' قاعده');
if(flag !== '--dry') fs.writeFileSync(src, out);
