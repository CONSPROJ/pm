/* کدام کلاس، شناسه و data-attribute را کد می‌تواند «بسازد»؟ (برای پیدا کردن CSS مرده)
   نامی که فقط برای پیدا کردن عنصر آمده (closest('.x')، #x) ساخته حساب نمی‌شود. نام‌های پویا ('tn-' + x، x + '-hd'، `a${x}`)
   با پیشوند و پسوندشان زنده می‌مانند. در شک، زنده. */
const fs=require('fs'),path=require('path'),acorn=require(path.join(__dirname,'node_modules','acorn'));const R=path.join(__dirname,'..')+'/';
module.exports=function(html){
 const lit=[],keys=new Set(),pre=new Set(),suf=new Set(),ds=new Set();
 const parse=(s)=>{const ast=acorn.parse(s,{ecmaVersion:2022,allowReturnOutsideFunction:true,sourceType:'script'});
  const w=(n,par)=>{if(!n||typeof n!=='object')return;if(Array.isArray(n)){n.forEach(x=>w(x,par));return}if(!n.type)return;
   if(n.type==='Literal'){if(typeof n.value==='string')lit.push(n.value);else if(n.regex)lit.push(n.regex.pattern);}
   if(n.type==='TemplateLiteral'){n.quasis.forEach((q,i)=>{const v=q.value.cooked||q.value.raw;lit.push(v);if(i<n.quasis.length-1)tail(v);if(i>0)head(v)})}
   if(n.type==='BinaryExpression'&&n.operator==='+'){const L=rightmost(n.left),Rr=leftmost(n.right);if(L!=null&&Rr==null)tail(L);if(Rr!=null&&L==null)head(Rr);if(L!=null&&Rr!=null){lit.push(L.slice(-60)+Rr.slice(0,60))}}
   if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&['concat','join','replace'].includes(n.callee.property.name)){n.arguments.forEach(a=>{if(a.type==='Literal'&&typeof a.value==='string'){tail(a.value);head(a.value)}})}
   if(n.type==='AssignmentExpression'&&n.operator==='+='){const Rr=leftmost(n.right);if(Rr!=null)head(Rr)}
   if((n.type==='Property'||n.type==='PropertyDefinition')&&!n.computed&&n.key.type==='Identifier')keys.add(n.key.name);
   if(n.type==='MemberExpression'&&n.object.type==='MemberExpression'&&n.object.property.name==='dataset')ds.add(n.computed?'*':n.property.name);
   for(const k in n)if(k!=='type'&&k!=='start'&&k!=='end')w(n[k],n)};w(ast)};
 const one=n=>n.type==='Literal'&&typeof n.value==='string'?n.value:null;
 const rightmost=n=>{if(n.type==='BinaryExpression'&&n.operator==='+')return rightmost(n.right);if(n.type==='TemplateLiteral'){const q=n.quasis[n.quasis.length-1].value.cooked;return q===''&&n.quasis.length>1?null:q}return one(n)};
 const leftmost=n=>{if(n.type==='BinaryExpression'&&n.operator==='+')return leftmost(n.left);if(n.type==='TemplateLiteral'){const q=n.quasis[0].value.cooked;return q===''&&n.quasis.length>1?null:q}return one(n)};
 const tail=v=>{const m=/([A-Za-z_][\w-]*)$/.exec(v);if(m)pre.add(m[1])};
 const head=v=>{const m=/^([\w-]+)/.exec(v);if(m)suf.add(m[1])};
 const noStyle=html.replace(/<style[^>]*>[\s\S]*?<\/style>/g,'');
 const outside=noStyle.replace(/<script([^>]*)>([\s\S]*?)<\/script>/g,(a,at,b)=>{if(b.trim()&&!/type="(?!text\/javascript)/.test(at))parse(b);return ' '}).replace(/<!--[\s\S]*?-->/g,'');
 lit.push(outside);parse(fs.readFileSync(R+'src/i18n-en.js','utf8'));parse(fs.readFileSync(R+'lib/hlp.js','utf8'));['cad-core.js','cad-render.js'].forEach(f=>{try{parse(fs.readFileSync(R+'lib/'+f,'utf8'))}catch(e){lit.push(fs.readFileSync(R+'lib/'+f,'utf8'))}});
 const made=new Set(keys),sel=new Set();
 lit.forEach(s=>{for(const m of s.matchAll(/([.#]?)([A-Za-z_][\w-]*)/g)){(m[1]?sel:made).add(m[2])}});
 const P=[...pre].filter(x=>x.length>=2),S=[...suf].filter(x=>x.length>=2&&x.startsWith('-')||x.length>=3);
 const attrs=new Set();lit.forEach(s=>{const t=s.replace(/\[\s*data-[^\]]*\]/g,' ');for(const m of t.matchAll(/data-([a-z0-9-]+)/g))attrs.add(m[1])});
 const camel=x=>x.replace(/-([a-z0-9])/g,(m,c)=>c.toUpperCase());
 /* 'tn-' + x هر دنباله‌ای می‌گیرد؛ ولی 'h3' + x فقط وقتی h3-pj می‌سازد که '-pj' (یا سرِ آن) جایی در کد نوشته شده باشد */
 const dash=new Set();lit.forEach(s=>{for(const m of s.matchAll(/(?:^|[^\w-])(-[\w-]*)/g))dash.add(m[1])});
 const joins=(p,r)=>/[-_]$/.test(p)||/^\d/.test(r)||(r[0]==='-'?[...dash].some(d=>d===r||d.length>1&&r.startsWith(d)):made.has(r.split('-')[0]));
 const one1=[...pre].filter(x=>x.length===1);const viaPre=t=>P.some(p=>t.startsWith(p)&&t!==p&&joins(p,t.slice(p.length)))||one1.some(p=>t[0]===p&&(/^\d+$/.test(t.slice(1))||t.length<=3)),viaSuf=t=>S.some(p=>p.startsWith('-')&&t.endsWith(p));
 return{name:t=>made.has(t)||viaPre(t)||viaSuf(t),attr:t=>!t.startsWith('data-')||made.has(t.slice(5))||attrs.has(t.slice(5))||ds.has(camel(t.slice(5)))||keys.has(camel(t.slice(5)))||P.some(p=>p.length>5&&p.startsWith('data-')&&t.startsWith(p)),made,sel,pre:P,suf:S,attrs}};
