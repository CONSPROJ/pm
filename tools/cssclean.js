/* ۷۹۱: پاک‌سازی CSS منبع (src/index.html) — فقط چیزهایی که هرگز اثری ندارند حذف می‌شوند:
   ۱) قاعدهٔ مرده: همهٔ سلکتورهایش کلاس/شناسه‌ای می‌خواهند که هیچ‌جای کد غیر CSS نیامده (همان منطق build.js)
   ۲) اعلان پوشیده‌شده: همان سلکتور، همان @media/@supports، و قاعده‌ای بعدتر در همان بلوک <style> همان ویژگی را
      با اولویت برابر یا بیشتر (!important) دوباره می‌نویسد ← اعلان قبلی هیچ‌وقت برنده نمی‌شود.
      (مقدارهایی که شاید پشتیبانی نشوند — dvh، color-mix، -webkit- و… — جایگزین مطمئن حساب نمی‌شوند و قبلی می‌ماند)
   ۳) قاعده و @media خالی‌شده.
   اجرا: node tools/cssclean.js src/index.html [--dry] */
const fs = require('fs'), path = require('path');
const csstree = require(path.join(__dirname, 'node_modules', 'css-tree'));
const [,, src, flag] = process.argv; const DRY = flag === '--dry';
let html = fs.readFileSync(src, 'utf8');

function aliveFn(html){
  let code = html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, ' ');
  try{ code += fs.readFileSync(path.join(path.dirname(src), 'i18n-en.js'), 'utf8'); }catch(e){}
  (html.match(/<script[^>]*\bsrc="([^"]+)"[^>]*data-inline/g) || []).forEach(t => { const f = /src="([^"]+)"/.exec(t)[1]; try{ code += fs.readFileSync(path.join(path.dirname(src), '..', f), 'utf8'); }catch(e){} });
  const words = new Set(code.match(/[A-Za-z_][A-Za-z0-9_-]*/g) || []);
  const pre = new Set();
  (code.match(/['"`]([A-Za-z_][A-Za-z0-9_-]*)['"`]?\s*(\+|\$\{)/g) || []).forEach(x => { const k = /['"`]([A-Za-z_][A-Za-z0-9_-]*)/.exec(x); if(k && k[1].length >= 2) pre.add(k[1]); });
  (code.match(/([A-Za-z_][A-Za-z0-9_-]*)\$\{/g) || []).forEach(x => { const k = x.slice(0, -2); if(k.length >= 2) pre.add(k); });
  (code.match(/([A-Za-z_][A-Za-z0-9_-]*-)['"`]\s*(\+|\$\{)/g) || []).forEach(x => { const k = /([A-Za-z_][A-Za-z0-9_-]*-)/.exec(x); if(k && k[1].length >= 3) pre.add(k[1]); });
  const P = Array.from(pre);
  return t => words.has(t) || P.some(p => t.startsWith(p));
}
const alive = aliveFn(html);
const RISKY = /dvh|svh|lvh|dvw|svw|lvw|color-mix|light-dark|oklch|oklab|lab\(|lch\(|-webkit-|-moz-|env\(|cqw|cqh|cqi|anchor|round\(|mod\(|rem\(|:has|text-wrap|field-sizing|interpolate-size|calc-size|@/;
const norm = s => s.replace(/\s+/g, ' ').replace(/\s*([>+~,])\s*/g, '$1').trim();

const stat = {dead: 0, over: 0, empty: 0};
/* ویژگی سلکتور (a,b,c) — :is/:not/:has بیشینهٔ آرگومان‌ها، :where صفر */
function spec(sel){ let a = 0, b = 0, c = 0;
  csstree.walk(sel, {enter(n){
    if(n.type === 'IdSelector') a++;
    else if(n.type === 'ClassSelector' || n.type === 'AttributeSelector') b++;
    else if(n.type === 'TypeSelector'){ if(n.name !== '*') c++; }
    else if(n.type === 'PseudoElementSelector') c++;
    else if(n.type === 'PseudoClassSelector'){
      const nm = n.name.toLowerCase();
      if(nm === 'where') return csstree.walk.skip;
      if(/^(is|not|has|matches|-webkit-any)$/.test(nm)){ let best = [0, 0, 0];
        if(n.children) n.children.forEach(ch => { if(ch.type === 'SelectorList') ch.children.forEach(s2 => { const t = spec(s2); if(cmp(t, best) > 0) best = t; }); });
        a += best[0]; b += best[1]; c += best[2]; return csstree.walk.skip; }
      b++; if(n.children){ n.children.forEach(ch => { if(ch.type === 'Nth' && ch.selector){ let best = [0, 0, 0]; ch.selector.children.forEach(s2 => { const t = spec(s2); if(cmp(t, best) > 0) best = t; }); a += best[0]; b += best[1]; c += best[2]; } }); return csstree.walk.skip; } }
  }}); return [a, b, c]; }
function cmp(x, y){ return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; }
/* برداشتن ترفندهای افزایش اولویت (#zN ساختگی، تکرار شناسه/کلاس، html و body) تا دو سلکتور هم‌ارز شناخته شوند */
const HB = new Set();
(html.match(/classList\.(?:add|toggle|remove)\('[^']+'/g) || []).forEach(x => HB.add(/\('([^']+)'/.exec(x)[1]));
(html.match(/<(?:html|body)[^>]*class="([^"]*)"/g) || []).forEach(x => /class="([^"]*)"/.exec(x)[1].split(/\s+/).forEach(k => k && HB.add(k)));
function canon(t){ let o = t.replace(/\s+/g, ' ').trim(), p;
  do{ p = o; o = o.replace(/:is\(((?:[^()]|\([^()]*\))*?),\s*#z\d+\)/g, '$1').replace(/:not\(#z\d+\)/g, ''); }while(o !== p);
  o = o.replace(/(#[\w-]+)(\1)+(?![\w-])/g, '$1').replace(/(\.[\w-]+)(\1)+(?![\w-])/g, '$1');
  /* پیشوند html/body فقط وقتی کنار می‌رود که «عنصر هدف» نتواند خود html یا body باشد */
  const subj = o.split(/\s*[ >+~]\s*/).pop() || '';
  const subjSafe = /[.#][\w-]/.test(subj) && !(subj.match(/[.#][\w-]+/g) || []).some(k => HB.has(k.slice(1))) && !/^(html|body)\b/.test(subj) && !/data-theme/.test(subj);
  if(subjSafe) o = o.replace(/^html\s+/, '').replace(/^body\s+/, '').replace(/^(html\[[^\]]*\]\s+)body\s+/, '$1');
  return o.replace(/\s*([>+~])\s*/g, ' $1 ').replace(/\s+/g, ' ').trim(); }
/* ۷۹۱-ب: ساختار سلکتور برای «دربرگیری»: زنجیرهٔ ترکیب‌ها (فقط فاصله و >)، هر ترکیب مجموعهٔ توکن‌های ساده.
   :is(X,#zN) باز می‌شود، :not(#zN) و * کنار می‌روند؛ ترکیب‌های + و ~ یا تودرتو ← null (بررسی نمی‌شود). */
const DUMMY = n => n && n.type === 'Selector' && n.children.size === 1 && n.children.first.type === 'IdSelector' && /^z\d+$/.test(n.children.first.name);
function struct(sel){
  const comps = [{toks: new Set(), pe: ''}], combs = []; let bad = false;
  const addSimple = (n, cur) => {
    if(n.type === 'Combinator'){ bad = true; return; }
    if(n.type === 'TypeSelector'){ if(n.name !== '*') cur.toks.add(n.name.toLowerCase()); return; }
    if(n.type === 'PseudoElementSelector'){ cur.pe = csstree.generate(n); return; }
    if(n.type === 'NestingSelector'){ bad = true; return; }
    if(n.type === 'PseudoClassSelector' && /^(is|matches|where)$/i.test(n.name) && n.children){
      const L = n.children.first; if(L && L.type === 'SelectorList'){ const real = L.children.toArray().filter(x => !DUMMY(x));
        if(real.length === 1 && !real[0].children.toArray().some(x => x.type === 'Combinator')){ real[0].children.forEach(x => addSimple(x, cur)); return; }
        if(!real.length) return; } }
    if(n.type === 'PseudoClassSelector' && /^not$/i.test(n.name) && n.children){ const L = n.children.first; if(L && L.type === 'SelectorList' && L.children.toArray().every(DUMMY)) return; }
    cur.toks.add(csstree.generate(n));
  };
  sel.children.forEach(n => { if(bad) return;
    if(n.type === 'Combinator'){ if(n.name !== ' ' && n.name !== '>'){ bad = true; return; } combs.push(n.name); comps.push({toks: new Set(), pe: ''}); return; }
    addSimple(n, comps[comps.length - 1]); });
  if(bad || comps.some((c, i) => i < comps.length - 1 && c.pe)) return null;
  return {comps, combs};
}
const sub = (a, b) => { for(const t of a) if(!b.has(t)) return false; return true; };
/* آیا هر عنصری که s1 می‌گیرد، s2 هم می‌گیرد؟ */
function covers(s2, s1){
  const A = s2.comps.slice(), C = s2.combs.slice(), B = s1.comps, D = s1.combs;
  const subj1 = B[B.length - 1], subj2 = A[A.length - 1];
  if(!subj2.toks.size || subj2.pe !== subj1.pe || !sub(subj2.toks, subj1.toks)) return false;
  /* اجداد خالص html/body در s2 همیشه برقرارند وقتی هدف s1 نمی‌تواند خود html/body باشد */
  const safe = [...subj1.toks].some(t => /^[.#]/.test(t) && !HB.has(t.slice(1))) && !subj1.toks.has('html') && !subj1.toks.has('body') && ![...subj1.toks].some(t => /data-theme/.test(t));
  while(safe && A.length > 1 && A[0].toks.size === 1 && (A[0].toks.has('html') || A[0].toks.has('body')) && !A[0].pe){ A.shift(); C.shift(); }
  const m = (i2, pos1) => { if(i2 < 0) return true; const comb = C[i2], T = A[i2].toks; if(!T.size) return m(i2 - 1, pos1 - 0) && false;
    if(comb === '>'){ const k = pos1 - 1; return k >= 0 && D[k] === '>' && sub(T, B[k].toks) && m(i2 - 1, k); }
    for(let k = pos1 - 1; k >= 0; k--) if(sub(T, B[k].toks) && m(i2 - 1, k)) return true; return false; };
  return m(A.length - 2, B.length - 1);
}
function declRange(css, d){ let a = d.loc.start.offset, b = d.loc.end.offset; while(b < css.length && /[ \t]/.test(css[b])) b++; if(css[b] === ';') b++; return [a, b]; }

const re = /<style(\s[^>]*)?>([\s\S]*?)<\/style>/g; let m; const blocks = [];
while((m = re.exec(html))){ blocks.push({start: m.index, end: re.lastIndex, head: m[0].slice(0, m[0].indexOf('>') + 1), css: m[2]}); }
let order = 0; const R = []; const byCanon = new Map(), byTok = new Map();
blocks.forEach((B, bi) => {
  const css = B.css; let ast; try{ ast = csstree.parse(css, {positions: true, parseValue: false, parseAtrulePrelude: false, parseCustomProperty: false}); }catch(e){ B.skip = true; return; }
  B.cuts = [];
  (function walk(n, chain, kf){ if(!n) return;
    if(n.type === 'Atrule'){ kf = kf || /keyframes|font-face|page|property|counter-style/i.test(n.name); chain = chain.concat(['@' + n.name + ' ' + (n.prelude ? css.slice(n.prelude.loc.start.offset, n.prelude.loc.end.offset).replace(/\s+/g, ' ').trim() : '')]); }
    if(n.type === 'Rule' && !kf && n.prelude && n.prelude.type === 'SelectorList' && n.loc){
      const sels = n.prelude.children.toArray();
      const rec = {B, node: n, chain, order: order++, sels: [], decls: [], nested: false};
      /* سلکتور مرده (همان منطق build.js) */
      const dead = sels.length && sels.every(sel => { let d = false; csstree.walk(sel, {enter(x){ if(d) return;
        if(x.type === 'PseudoClassSelector' && /^(is|where|not|has|host|nth-child|nth-last-child)$/.test(x.name)) return csstree.walk.skip;
        if((x.type === 'ClassSelector' || x.type === 'IdSelector') && !alive(x.name)) d = true; }}); return d; });
      if(dead){ B.cuts.push([n.loc.start.offset, n.loc.end.offset]); stat.dead++; return; }
      rec.sels = sels.map(sel => ({c: canon(css.slice(sel.loc.start.offset, sel.loc.end.offset)), s: spec(sel), st: struct(sel)}));
      n.block.children.forEach(d => { if(d.type === 'Declaration'){ const v = css.slice(d.loc.start.offset, d.loc.end.offset); rec.decls.push({d, p: d.property.toLowerCase(), imp: !!d.important, safe: !RISKY.test(v)}); } else rec.nested = true; });
      R.push(rec); rec.sels.forEach((x, i) => { if(!byCanon.has(x.c)) byCanon.set(x.c, []); byCanon.get(x.c).push({rec, i});
        if(x.st){ const subj = x.st.comps[x.st.comps.length - 1]; subj.toks.forEach(t => { if(!byTok.has(t)) byTok.set(t, []); byTok.get(t).push({rec, i}); }); } });
      if(rec.nested) n.block.children.forEach(c => { if(c.type !== 'Declaration') walk(c, chain.concat(['R ' + css.slice(n.prelude.loc.start.offset, n.prelude.loc.end.offset)]), kf); });
      return; }
    if(n.children && n.children.forEach) n.children.forEach(c => walk(c, chain, kf)); if(n.block) walk(n.block, chain, kf); })(ast, [], false);
});
const isPrefix = (a, b) => a.length <= b.length && a.every((x, i) => x === b[i]);
/* اعلان d از قاعدهٔ r1 مرده است اگر برای «هر» سلکتور r1، قاعدهٔ دیگری با سلکتور هم‌ارز، در شرایطی که همیشه با r1 برقرار است،
   همان ویژگی را با مقدار امن بنویسد و برنده شود (important بالاتر، یا ویژگی بیشتر، یا برابر و بعدتر) */
const cutRule = new Map();
R.forEach(r1 => {
  if(r1.nested) return;
  let removed = 0;
  r1.decls.forEach(x => {
    /* اگر همین ویژگی بعدتر در همین قاعده آمده، این اعلان fallback است؛ دست نمی‌خورد */
    const dupLocal = r1.decls.filter(y => y.p === x.p).length > 1; if(dupLocal) return;
    const cands = s1 => { const L = (byCanon.get(s1.c) || []).slice(); if(s1.st){ const seen = new Set(); s1.st.comps[s1.st.comps.length - 1].toks.forEach(t => (byTok.get(t) || []).forEach(o => { if(!seen.has(o)){ seen.add(o); if(o.rec.sels[o.i].st && covers(o.rec.sels[o.i].st, s1.st)) L.push(o); } })); } return L; };
    const covered = r1.sels.every(s1 => cands(s1).some(({rec: r2, i}) => {
      if(r2 === r1 || r2.nested || !isPrefix(r2.chain, r1.chain)) return false;
      const ys = r2.decls.filter(y => y.p === x.p); if(!ys.length || !ys.every(y => y.safe)) return false;
      const y = ys[ys.length - 1];
      if(x.imp && !y.imp) return false; if(y.imp && !x.imp) return true;
      const c = cmp(r2.sels[i].s, s1.s); return c > 0 || (c === 0 && r2.order > r1.order); }));
    if(covered){ r1.B.cuts.push(declRange(r1.B.css, x.d)); stat.over++; removed++;
      if(process.env.CSS_EXPLAIN){ const s1 = r1.sels[0]; const o = cands(s1).find(({rec: r2, i}) => r2 !== r1 && r2.decls.some(y => y.p === x.p)); if(o) console.log('-', x.p, '|', r1.B.css.slice(r1.node.prelude.loc.start.offset, r1.node.prelude.loc.end.offset).replace(/\s+/g, ' ').slice(0, 120), ' ==BY== ', o.rec.B.css.slice(o.rec.node.prelude.loc.start.offset, o.rec.node.prelude.loc.end.offset).replace(/\s+/g, ' ').slice(0, 150)); } }
  });
  if(removed && removed === r1.decls.length){ r1.B.cuts.push([r1.node.loc.start.offset, r1.node.loc.end.offset]); stat.empty++; }
});
let out = '', last = 0;
blocks.forEach(B => { out += html.slice(last, B.start); last = B.end; let css = B.css;
  if(!B.skip && B.cuts.length){ const cuts = B.cuts.sort((a, b) => a[0] - b[0] || b[1] - a[1]); const mg = []; cuts.forEach(c => { const l = mg[mg.length - 1]; if(l && c[0] < l[1]) l[1] = Math.max(l[1], c[1]); else mg.push(c.slice()); });
    for(let i = mg.length - 1; i >= 0; i--) css = css.slice(0, mg[i][0]) + css.slice(mg[i][1]);
    for(let k = 0; k < 3; k++) css = css.replace(/@(media|supports|container)[^{};]*\{\s*\}/g, () => { stat.empty++; return ''; }); }
  out += B.head + css + '</style>'; });
out += html.slice(last);
console.log('dead rules', stat.dead, '| shadowed decls', stat.over, '| emptied rules/at-rules', stat.empty, '|', Math.round(html.length / 1024), '→', Math.round(out.length / 1024), 'KB');
if(!DRY) fs.writeFileSync(src, out);
