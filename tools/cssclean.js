/* پاک‌سازی CSS منبع — فقط چیزهایی که هرگز اثری ندارند حذف می‌شوند:
   ۱) قاعدهٔ مرده: همهٔ سلکتورهایش کلاس/شناسه‌ای می‌خواهند که هیچ‌جای کد «ساخته» نمی‌شود (tools/live.js)
   ۲) اعلان پوشیده‌شده: همان سلکتور، همان @media/@supports، و قاعده‌ای بعدتر در همان بلوک <style> همان ویژگی را
      با اولویت برابر یا بیشتر (!important) دوباره می‌نویسد ← اعلان قبلی هیچ‌وقت برنده نمی‌شود.
      (مقدارهایی که شاید پشتیبانی نشوند — dvh، color-mix، -webkit- و… — جایگزین مطمئن حساب نمی‌شوند و قبلی می‌ماند)
   ۳) قاعده و @media خالی‌شده، و سلکتوری از یک فهرست که مرده یا همیشه بازنده است.
   اجرا: node tools/cssclean.js src/index.html [--dry]، بعد node tools/parts.js import src/index.html */
const fs = require('fs'), path = require('path');
const csstree = require(path.join(__dirname, 'node_modules', 'css-tree'));
const [,, src, flag] = process.argv; const DRY = flag === '--dry';
let html = fs.readFileSync(src, 'utf8');

/* DEAD=فایل: فهرست JSON کلاس‌هایی که دستی ثابت شده مرده‌اند (پیشوندِ ساخته‌شده در کد زنده نگهشان می‌دارد، مثل خانوادهٔ یک صفحهٔ حذف‌شده) */
const DEAD = new Set(process.env.DEAD ? JSON.parse(fs.readFileSync(process.env.DEAD, 'utf8')) : []);
const LIVE = require('./live.js')(html), alive = n => !DEAD.has(n) && LIVE.name(n);
/* حقیقت‌های ثابت‌شده از کد: هر عنصرِ .A همان .B و همان تگ هم هست (tools/facts.js) */
const FACTS = require('./facts.js')(html);
const extend = st => { if(!st) return null; return {combs: st.combs, comps: st.comps.map(c => { const t = new Set(c.toks); c.toks.forEach(x => { const f = FACTS.get(x); if(f) f.forEach(y => t.add(y)); }); return {toks: t, pe: c.pe}; })}; };
const RISKY = /dvh|svh|lvh|dvw|svw|lvw|color-mix|light-dark|oklch|oklab|lab\(|lch\(|-webkit-|-moz-|env\(|cqw|cqh|cqi|anchor|round\(|mod\(|rem\(|:has|text-wrap|field-sizing|interpolate-size|calc-size|@/;
const norm = s => s.replace(/\s+/g, ' ').replace(/\s*([>+~,])\s*/g, '$1').trim();

const stat = {dead: 0, over: 0, empty: 0, sel: 0};
/* مقدار «شاید پشتیبانی نشود» فقط وقتی جایگزین مطمئن است که خود مقدار قبلی هم همان امکان را بخواهد */
const risks = v => new Set(v.match(new RegExp('-(?:webkit|moz)-[\\w-]+|' + RISKY.source, 'g')) || []);
/* سلکتوری که مرورگر نشناسد کل قاعده‌اش را از کار می‌اندازد؛ چنین قاعده‌ای فقط قاعده‌ای با همان نیاز را می‌پوشاند */
const selRisk = t => new Set(t.match(/:has|::?-(?:webkit|moz|ms)-[\w-]+|::?view-transition[\w-]*|:popover-open|:user-\w+|:open\b|::(?:part|backdrop|marker|file-selector-button|details-content|highlight)|&/g) || []);
const inside = (a, b) => { for(const t of a) if(!b.has(t)) return false; return true; };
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
    const g = csstree.generate(n); cur.toks.add(g);
    if(n.type === 'PseudoClassSelector' && /^(is|matches|where)$/i.test(n.name) && !ALT.has(g)){ const L = n.children && n.children.first, S = L && L.type === 'SelectorList' ? L.children.toArray().filter(x => !DUMMY(x)) : [];
      const T = S.map(x => struct(x)); if(S.length > 1 && T.every(x => x && x.comps.length === 1 && !x.comps[0].pe && x.comps[0].toks.size)) ALT.set(g, T.map(x => x.comps[0].toks)); }
  };
  sel.children.forEach(n => { if(bad) return;
    if(n.type === 'Combinator'){ if(n.name !== ' ' && n.name !== '>'){ bad = true; return; } combs.push(n.name); comps.push({toks: new Set(), pe: ''}); return; }
    addSimple(n, comps[comps.length - 1]); });
  if(bad || comps.some((c, i) => i < comps.length - 1 && c.pe)) return null;
  return {comps, combs};
}
/* «:is(.a,.b)» یک توکن است؛ ALT گزینه‌هایش را نگه می‌دارد: .a آن را برقرار می‌کند، و خودش وقتی پوشیده است که همهٔ گزینه‌هایش پوشیده باشند */
const ALT = new Map();
const sub = (a, b) => { for(const t of a) if(!b.has(t)){ const L = ALT.get(t); if(!L || !L.some(x => sub(x, b))) return false; } return true; };
function variants(st){ if(!st) return []; let V = [st];
  st.comps.forEach((c, i) => c.toks.forEach(t => { const L = ALT.get(t); if(!L || V.length * L.length > 60) return;
    V = V.flatMap(v => L.map(alt => ({combs: v.combs, comps: v.comps.map((q, k) => k === i ? {pe: q.pe, toks: new Set([...q.toks, ...alt])} : q)}))); }));
  return V.map(extend); }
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
/* جزءهایی که هر کوتاه‌نویس بازنشانی می‌کند */
const SIDES = ['top', 'right', 'bottom', 'left'], PARTS = {margin: SIDES.map(x => 'margin-' + x), padding: SIDES.map(x => 'padding-' + x), 'border-radius': ['top-left', 'top-right', 'bottom-left', 'bottom-right'].map(x => 'border-' + x + '-radius')};
Object.assign(PARTS, {background: ['color', 'image', 'position', 'size', 'repeat', 'origin', 'clip', 'attachment'].map(x => 'background-' + x), inset: SIDES, overflow: ['overflow-x', 'overflow-y'], flex: ['flex-grow', 'flex-shrink', 'flex-basis'], transition: ['property', 'duration', 'delay', 'timing-function'].map(x => 'transition-' + x)});
const LONG = p => PARTS[p] || [];
let order = 0; const R = []; const byCanon = new Map(), byTok = new Map();
blocks.forEach((B, bi) => {
  const css = B.css; let ast; try{ ast = csstree.parse(css, {positions: true, parseValue: false, parseAtrulePrelude: false, parseCustomProperty: false}); }catch(e){ B.skip = true; return; }
  B.cuts = [];
  (function walk(n, chain, kf){ if(!n) return;
    if(n.type === 'Atrule'){ kf = kf || /keyframes|font-face|page|property|counter-style/i.test(n.name); chain = chain.concat(['@' + n.name + ' ' + (n.prelude ? css.slice(n.prelude.loc.start.offset, n.prelude.loc.end.offset).replace(/\s+/g, ' ').trim() : '')]); }
    if(n.type === 'Rule' && !kf && n.prelude && n.prelude.type === 'SelectorList' && n.loc){
      const sels = n.prelude.children.toArray();
      const rec = {B, node: n, chain, order: order++, risk: selRisk(css.slice(n.prelude.loc.start.offset, n.prelude.loc.end.offset)), sels: [], decls: [], nested: false};
      /* سلکتور مرده (tools/live.js) */
      const deadSel = sels.map(sel => { let d = false; csstree.walk(sel, {enter(x){ if(d) return;
        if(x.type === 'PseudoClassSelector' && /^(is|where|not|has|host|nth-child|nth-last-child)$/.test(x.name)) return csstree.walk.skip;
        if((x.type === 'ClassSelector' || x.type === 'IdSelector') && !alive(x.name)) d = true; if(x.type === 'AttributeSelector' && !LIVE.attr(x.name.name)) d = true; }}); return d; });
      if(sels.length && deadSel.every(Boolean)){ B.cuts.push([n.loc.start.offset, n.loc.end.offset]); stat.dead++; return; }
      rec.sels = sels.map(sel => ({c: canon(css.slice(sel.loc.start.offset, sel.loc.end.offset)), s: spec(sel), st: struct(sel), at: [sel.loc.start.offset, sel.loc.end.offset], n: 0}));
      rec.sels.forEach((x, i) => { x.V = variants(x.st); x.dead = deadSel[i]; });
      n.block.children.forEach(d => { if(d.type === 'Declaration'){ const v = css.slice(d.loc.start.offset, d.loc.end.offset); rec.decls.push({d, p: d.property.toLowerCase(), imp: !!d.important, risk: risks(v)}); } else rec.nested = true; });
      R.push(rec); const props = new Set(rec.decls.flatMap(y => [y.p, ...LONG(y.p)]));
      if(!rec.nested) rec.sels.forEach((x, i) => { const o = {rec, i}, put = (M, k) => props.forEach(p => { const q = k + '\u0001' + p; let L = M.get(q); if(!L) M.set(q, L = []); if(L[L.length - 1] !== o) L.push(o); });
        put(byCanon, x.c); if(x.st){ const go = T => T.forEach(t => { put(byTok, t); const L = ALT.get(t); if(L) L.forEach(go); }); go(x.st.comps[x.st.comps.length - 1].toks); } });
      if(rec.nested) n.block.children.forEach(c => { if(c.type !== 'Declaration') walk(c, chain.concat(['R ' + css.slice(n.prelude.loc.start.offset, n.prelude.loc.end.offset)]), kf); });
      return; }
    if(n.children && n.children.forEach) n.children.forEach(c => walk(c, chain, kf)); if(n.block) walk(n.block, chain, kf); })(ast, [], false);
});
const isShort = (s, l) => !!PARTS[s] && PARTS[s].includes(l);
/* شرط‌ها: بازهٔ عرض صفحه (min/max-width) جدا، بقیه عین متن. «همیشه برقرار» یعنی بقیهٔ شرط‌های r2 در r1 هم هست و بازه‌اش بازهٔ r1 را می‌پوشاند؛
   دو قاعدهٔ گوشی و دسکتاپ هم می‌توانند با هم بپوشانند (فاصلهٔ بین ۷۵۹ و ۷۶۰ خالی حساب می‌شود، چون عرض با بزرگ‌نمایی اعشاری است) */
const COND = new Map();
function cond(chain){ const k = chain.join('\u0001'); let c = COND.get(k); if(c) return c; c = {lo: 0, hi: Infinity, rest: new Set()};
  chain.forEach(x => { const mq = /^@media (.*)$/.exec(x), parts = mq && !mq[1].includes(',') ? mq[1].split(/\s+and\s+/i) : null; if(!parts){ c.rest.add(x); return; }
    parts.forEach(q => { const w = /^\(\s*(min|max)-width\s*:\s*([\d.]+)px\s*\)$/.exec(q.trim()); if(!w) c.rest.add(q.trim().replace(/\s+/g, '')); else if(w[1] === 'min') c.lo = Math.max(c.lo, +w[2]); else c.hi = Math.min(c.hi, +w[2]); }); });
  COND.set(k, c); return c; }
const restIn = (a, b) => { for(const t of a.rest) if(!b.rest.has(t)) return false; return true; };
const spans = (L, c) => { let at = c.lo; for(let go = true; go;){ go = false; for(const i of L) if(i.lo <= at && i.hi > at){ at = i.hi; go = true; } if(at >= c.hi) return true; } return L.some(i => i.lo <= c.lo && i.hi >= c.hi); };
/* اعلان d از قاعدهٔ r1 مرده است اگر برای «هر» سلکتور r1، قاعدهٔ دیگری با سلکتور هم‌ارز، در شرایطی که همیشه با r1 برقرار است،
   همان ویژگی را با مقدار امن بنویسد و برنده شود (important بالاتر، یا ویژگی بیشتر، یا برابر و بعدتر) */
const cutRule = new Map();
R.forEach(r1 => {
  if(r1.nested) return;
  const c1 = cond(r1.chain), memo = new Map(), live = new Set(r1.sels.map((x, i) => i).filter(i => !r1.sels[i].dead));
  const hit = (s1, vi, o) => { const k = vi + '|' + o.rec.order + '|' + o.i; let m = s1.memo || (s1.memo = new Map()), v = m.get(k); if(v === undefined){ const s2 = o.rec.sels[o.i]; v = !!s2.st && covers(s2.st, s1.V[vi]); m.set(k, v); } return v; };
  /* آیا اعلان x برای هر عنصری که سلکتور s1 می‌گیرد، در همهٔ عرض‌ها بازنده است؟ (V: گزینه‌های :is باز شده، هر کدام جدا) */
  const loses = (s1, x) => { const q = '\u0001' + x.p;
    const wins = o => { const r2 = o.rec; if(r2 === r1) return null; const c2 = cond(r2.chain); if(!restIn(c2, c1) || c2.hi <= c1.lo && c2.hi !== c1.hi || c2.lo >= c1.hi && c2.lo !== c1.lo) return null;
      if(!inside(r2.risk, r1.risk)) return null; const ys = r2.decls.filter(y => y.p === x.p || isShort(y.p, x.p)); if(!ys.length || !ys.every(y => inside(y.risk, x.risk))) return null;
      const y = ys[ys.length - 1]; if(x.imp && !y.imp) return null; if(!(y.imp && !x.imp)){ const c = cmp(r2.sels[o.i].s, s1.s); if(!(c > 0 || (c === 0 && r2.order > r1.order))) return null; } return c2; };
    const base = (byCanon.get(s1.c + q) || []).map(wins).filter(Boolean); if(spans(base, c1)) return true;
    return s1.V.length > 0 && s1.V.every((v, vi) => { const win = base.slice(), seen = new Set();
      for(const t of v.comps[v.comps.length - 1].toks) for(const o of byTok.get(t + q) || []){ if(seen.has(o)) continue; seen.add(o); const c2 = wins(o); if(c2 && hit(s1, vi, o)){ win.push(c2); if(spans(win, c1)) return true; } } return false; }); };
  let removed = 0; const lost = r1.sels.map(() => 0);
  r1.decls.forEach(x => {
    /* اگر همین ویژگی بعدتر در همین قاعده آمده، این اعلان fallback است؛ دست نمی‌خورد */
    if(r1.decls.filter(y => y.p === x.p).length > 1) return;
    const L = r1.sels.map((s1, i) => !live.has(i) || loses(s1, x));
    if(L.every(Boolean)){ r1.B.cuts.push(declRange(r1.B.css, x.d)); stat.over++; removed++; if(process.env.CSS_EXPLAIN) console.log('-', x.p, '|', r1.B.css.slice(r1.node.prelude.loc.start.offset, r1.node.prelude.loc.end.offset)); }
    L.forEach((v, i) => { if(v) lost[i]++; });
  });
  if(removed && removed === r1.decls.length){ r1.B.cuts.push([r1.node.loc.start.offset, r1.node.loc.end.offset]); stat.empty++; return; }
  /* سلکتوری از یک فهرست که هرگز ساخته نمی‌شود یا همهٔ اعلان‌هایش بازنده‌اند، از فهرست بیرون می‌رود */
  const drop = r1.sels.map((x, i) => x.dead || (r1.decls.length > 0 && lost[i] === r1.decls.length)); if(!drop.some(Boolean) || drop.every(Boolean)) return;
  const end = drop.lastIndexOf(false); drop.forEach((d, i) => { if(!d) return; stat.sel++; const a = r1.sels; r1.B.cuts.push(i < end ? [a[i].at[0], a[i + 1].at[0]] : [a[i - 1].at[1], a[i].at[1]]); if(process.env.CSS_EXPLAIN) console.log('~', a[i].dead ? 'مرده' : 'بازنده', r1.B.css.slice(...a[i].at)); });
});
let out = '', last = 0;
blocks.forEach(B => { out += html.slice(last, B.start); last = B.end; let css = B.css;
  if(!B.skip && B.cuts.length){ const cuts = B.cuts.sort((a, b) => a[0] - b[0] || b[1] - a[1]); const mg = []; cuts.forEach(c => { const l = mg[mg.length - 1]; if(l && c[0] < l[1]) l[1] = Math.max(l[1], c[1]); else mg.push(c.slice()); });
    for(let i = mg.length - 1; i >= 0; i--) css = css.slice(0, mg[i][0]) + css.slice(mg[i][1]);
    for(let k = 0; k < 3; k++) css = css.replace(/@(media|supports|container)[^{};]*\{\s*\}/g, () => { stat.empty++; return ''; }); }
  out += B.head + css + '</style>'; });
out += html.slice(last);
console.log('dead rules', stat.dead, '| shadowed decls', stat.over, '| emptied rules/at-rules', stat.empty, '| selectors', stat.sel, '|', Math.round(html.length / 1024), '→', Math.round(out.length / 1024), 'KB');
if(!DRY) fs.writeFileSync(src, out);
