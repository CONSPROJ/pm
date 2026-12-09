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
function declRange(css, d){ let a = d.loc.start.offset, b = d.loc.end.offset; while(b < css.length && /[ \t]/.test(css[b])) b++; if(css[b] === ';') b++; return [a, b]; }

const re = /<style(\s[^>]*)?>([\s\S]*?)<\/style>/g; let m; const blocks = [];
while((m = re.exec(html))){ blocks.push({start: m.index, end: re.lastIndex, head: m[0].slice(0, m[0].indexOf('>') + 1), css: m[2]}); }
let order = 0; const R = []; const byCanon = new Map();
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
      rec.sels = sels.map(sel => ({c: canon(css.slice(sel.loc.start.offset, sel.loc.end.offset)), s: spec(sel)}));
      n.block.children.forEach(d => { if(d.type === 'Declaration'){ const v = css.slice(d.loc.start.offset, d.loc.end.offset); rec.decls.push({d, p: d.property.toLowerCase(), imp: !!d.important, safe: !RISKY.test(v)}); } else rec.nested = true; });
      R.push(rec); rec.sels.forEach((x, i) => { if(!byCanon.has(x.c)) byCanon.set(x.c, []); byCanon.get(x.c).push({rec, i}); });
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
    const covered = r1.sels.every(s1 => (byCanon.get(s1.c) || []).some(({rec: r2, i}) => {
      if(r2 === r1 || r2.nested || !isPrefix(r2.chain, r1.chain)) return false;
      const ys = r2.decls.filter(y => y.p === x.p); if(!ys.length || !ys.every(y => y.safe)) return false;
      const y = ys[ys.length - 1];
      if(x.imp && !y.imp) return false; if(y.imp && !x.imp) return true;
      const c = cmp(r2.sels[i].s, s1.s); return c > 0 || (c === 0 && r2.order > r1.order); }));
    if(covered){ r1.B.cuts.push(declRange(r1.B.css, x.d)); stat.over++; removed++; }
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
