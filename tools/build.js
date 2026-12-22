/* ساخت نسخهٔ انتشار: index.html منبع ← index.html کوچک‌شده
   JS: terser (mangle نام‌های محلی + فشرده‌سازی امن، بدون تغییر نام‌های سراسری)
   CSS: فقط حذف توضیح و فاصله (بدون بازنویسی قانون‌ها تا رفتار و mediaText عوض نشود) */
const fs = require('fs'), path = require('path'), { minify } = require(path.join(__dirname, 'node_modules', 'terser'));
const [,, src, out] = process.argv;
let html = fs.readFileSync(src, 'utf8');
function cssMin(c){
  let o = '', i = 0, q = null;
  while(i < c.length){ const ch = c[i];
    if(q){ o += ch; if(ch === '\\'){ o += c[i + 1] || ''; i += 2; continue; } if(ch === q) q = null; i++; continue; }
    if(ch === '"' || ch === "'"){ q = ch; o += ch; i++; continue; }
    if(ch === '/' && c[i + 1] === '*'){ const e = c.indexOf('*/', i + 2); i = e < 0 ? c.length : e + 2; continue; }
    o += ch; i++; }
  /* فاصله‌ها: خط‌ها و تورفتگی؛ فاصلهٔ داخل مقدارها (مثل "0 0 1px") دست نمی‌خورد */
  return o.replace(/\s*\n\s*/g, '\n').replace(/\n+/g, '\n').replace(/\n?([{};])\n?/g, '$1').replace(/^\s+|\s+$/g, '');
}
/* تکه‌های بزرگ بیرون از صفحه: assets/<نام>-<هش محتوا>.js|css. تا محتوا عوض نشود نام هم عوض نمی‌شود، پس مرورگر
   هر بار چند مگابایت را از نو نمی‌خواند و نتیجهٔ پردازش JS را هم نگه می‌دارد. تکه‌های کوچک درون‌خطی می‌مانند. */
const crypto = require('crypto'), DIR = path.dirname(path.resolve(out)), ADIR = path.join(DIR, 'assets'), BIG = 150 * 1024;
const made = [];
function asset(name, ext, body){ const f = name + '-' + crypto.createHash('sha256').update(body).digest('hex').slice(0, 12) + '.' + ext;
  fs.mkdirSync(ADIR, {recursive: true}); fs.writeFileSync(path.join(ADIR, f), body); made.push(f); return 'assets/' + f; }
/* فایل‌هایی که نه صفحهٔ تازه و نه هیچ نسخهٔ بایگانی‌شده (v/) لازم دارد پاک می‌شوند */
function sweep(html){ if(!fs.existsSync(ADIR)) return; const use = new Set(); const scan = t => (t.match(/assets\/[\w.-]+/g) || []).forEach(x => use.add(x.slice(7))); scan(html);
  const V = path.join(DIR, 'v'); if(fs.existsSync(V)) fs.readdirSync(V).filter(f => /\.html$/.test(f)).forEach(f => scan(fs.readFileSync(path.join(V, f), 'utf8')));
  fs.readdirSync(ADIR).filter(f => /^(app|style)[\w-]*-[0-9a-f]{12}\.(js|css)$/.test(f) && !use.has(f)).forEach(f => fs.unlinkSync(path.join(ADIR, f))); }
/* قاعده‌های مرده در ساخت حذف نمی‌شوند (قبلاً چند قاعدهٔ زنده هم حذف می‌شد)؛ پاک‌سازی در خود منبع با tools/cssclean.js است */
(async () => {
  const parts = []; let last = 0;
  const re = /<(script|style)(\s[^>]*)?>([\s\S]*?)<\/\1>/g; let m;
  let jsIn = 0, jsOut = 0, cssIn = 0, cssOut = 0;
  while((m = re.exec(html))){
    parts.push(html.slice(last, m.index)); last = re.lastIndex;
    const [all, tag, attrs = '', body] = m;
    if(tag === 'style'){ const b = cssMin(body); cssIn += body.length; cssOut += b.length;
      if(b.length > BIG){ parts.push('<link rel="stylesheet"' + attrs + ' href="' + asset('style', 'css', b) + '" onerror="window.__pmAF&&__pmAF()">'); continue; }
      parts.push('<style' + attrs + '>' + b + '</style>'); continue; }
    /* <script src="…" data-inline>: فایل مشترک lib/… در صفحهٔ اصلی درج می‌شود (یک منبع برای صفحهٔ اصلی و نقشه‌خوان) */
    let bodyX = body; const inl = /\bdata-inline\b/.test(attrs) && /\bsrc="([^"]+)"/.exec(attrs);
    if(inl){ bodyX = fs.readFileSync(require('path').join(require('path').dirname(src), '..', inl[1]), 'utf8'); }
    else if(/\bsrc=/.test(attrs) || /type="(?!text\/javascript|module)/.test(attrs) || !body.trim()){ parts.push(all); continue; }
    if(inl){ const r = await minify(bodyX, {ecma: 2020, compress: {passes: 1}, mangle: true}); jsIn += bodyX.length; jsOut += r.code.length; parts.push('<script>' + r.code + '</script>'); continue; }
    const r = await minify(body, { ecma: 2020, module: false, toplevel: false, compress: { passes: 1, unsafe: false, keep_fargs: true, keep_fnames: true, drop_console: false, pure_getters: false, hoist_funs: false, reduce_funcs: false, inline: 1, sequences: false }, mangle: { keep_fnames: true }, format: { comments: false, ascii_only: false } });
    jsIn += body.length; jsOut += r.code.length;
    if(r.code.length > BIG && !attrs.trim()){ parts.push('<script src="' + asset('app', 'js', r.code) + '" onerror="window.__pmAF&&__pmAF()"></script>'); continue; }
    parts.push('<script' + attrs + '>' + r.code + '</script>');
  }
  parts.push(html.slice(last));
  let outHtml = parts.join('');
  /* توضیح‌های HTML (به‌جز شرطی) */
  outHtml = outHtml.replace(/<!--(?!\[if)[\s\S]*?-->/g, '');
  /* نشانهٔ «ساخته‌شده»: این فایل را ویرایش نکنید؛ منبع src/app/ است */
  outHtml = outHtml.replace(/^(<!doctype html>)/i, '$1<!-- built from src/index.html — edit the source, then tools/build.sh -->');
  /* دانلود اسکریپت بزرگ از همان آغاز، نه وقتی خواندن صفحه به انتهایش رسید */
  const js = made.filter(f => /\.js$/.test(f)); if(js.length) outHtml = outHtml.replace(/(<meta name="viewport"[^>]*>)/i, '$1' + js.map(f => '<link rel="preload" as="script" href="assets/' + f + '">').join(''));
  sweep(outHtml);
  fs.writeFileSync(out, outHtml);
  const kb = n => Math.round(n / 1024);
  console.log('JS', kb(jsIn), '→', kb(jsOut), 'KB | CSS', kb(cssIn), '→', kb(cssOut), 'KB | index.html', kb(Buffer.byteLength(outHtml)), 'KB + assets', made.length);
})().catch(e => { console.error(e); process.exit(1); });
