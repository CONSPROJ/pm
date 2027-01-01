/* منبع چندفایلی: src/app/shell.html و فایل‌هایی که با «#include» صدا می‌زند ⇄ src/index.html (ساخته‌شده، در git نیست)
   node tools/parts.js join            ساخت src/index.html از فایل‌ها (اگر چیزی عوض نشده باشد فایل دست نمی‌خورد)
   node tools/parts.js check           سینتکس هر فایل جدا، تعادل آکولاد CSS، سقف ۱۰۰ کیلوبایت هر فایل، فایل جامانده یا تکراری
   node tools/parts.js import <فایل>   تغییرات یک index.html یک‌تکه (شاخهٔ قدیمی) را به فایل‌های درست می‌برد
   node tools/parts.js tidy            کوتاه‌نویسی اولویت‌ها در css/ (:lift و :up)
   node tools/parts.js where <خط>      خط src/index.html مال کدام فایل است
   فایل‌ها فقط پشت سر هم چسبانده می‌شوند؛ ترتیب همان ترتیب shell.html است. */
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os'), crypto = require('crypto');
const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), APP = path.join(ROOT, 'src', 'app'), OUT = path.join(ROOT, 'src', 'index.html'), STAMP = path.join(ROOT, 'src', '.index.sha');
const INC = /^<!--#include (\S+?)(?:\s+\|.*)?-->$/;
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const die = m => { console.error('parts: ' + m); process.exit(1); };
const read = f => { const s = fs.readFileSync(path.join(APP, f), 'utf8'); if(!s.endsWith('\n')) die(f + ' باید با خط تازه تمام شود'); return s.slice(0, -1).split('\n'); };
/* ماژول‌های js/lib/*.mjs با همان نحو استاندارد import/export نوشته می‌شوند (در Node بی‌ساخت آزموده می‌شوند) و اینجا به یک
   بستهٔ «const {نام‌های export} = (() => { … })();» تبدیل می‌شوند: چیزی که export نشده از بیرون دیده نمی‌شود.
   شمار خط‌ها عوض نمی‌شود تا where درست بماند. فقط این شکل‌ها: خط import {a, b} from './x.mjs'; و export function/const در ابتدای خط. */
const EXPORTS = {};
function moduleLines(f, L){
  const ex = [], dir = path.posix.dirname(f), out = L.map((t, i) => {
    const im = /^import \{([^}]+)\} from '(\.\/[\w-]+\.mjs)';$/.exec(t);
    if(im){ const from = path.posix.join(dir, im[2]); if(!EXPORTS[from]) die(f + ':' + (i + 1) + ' ماژول ' + from + ' باید در shell.html بالاتر باشد');
      im[1].split(',').map(x => x.trim()).forEach(x => { if(!EXPORTS[from].includes(x)) die(f + ':' + (i + 1) + ' «' + x + '» در ' + from + ' export نشده'); }); return '/* ' + im[1].trim() + ' ← ' + im[2].slice(2) + ' */'; }
    const e = /^export (?:async )?(?:function|const) ([\w$]+)/.exec(t); if(e){ ex.push(e[1]); return t.slice(7); }
    if(/^(import|export)\b/.test(t)) die(f + ':' + (i + 1) + ' این شکل import/export پشتیبانی نمی‌شود'); return t; });
  if(!ex.length) die(f + ' چیزی export نکرده'); if(/^\s*\/\//.test(out[out.length - 1])) die(f + ' با توضیح // تمام شده');
  EXPORTS[f] = ex; out[0] = 'const {' + ex.join(', ') + "} = (() => { 'use strict'; " + out[0]; out[out.length - 1] += ' return {' + ex.join(', ') + '}; })();'; return out;
}
/* کوتاه‌نویس‌های اولویت در فایل‌های css/ (فقط در منبع؛ در خروجی همان متن کامل است):
     «:lift .x»  =  «:is(html,#z0) :is(body,#z1) .x»        اولویت به اندازهٔ دو شناسه بالا می‌رود
     «.x:up(3)»  =  «.x:not(#z9):not(#z8):not(#z7)»          اولویت به اندازهٔ n شناسه (۱ تا ۹) بالا می‌رود
   شناسه‌های #zN هیچ‌وقت در صفحه نیستند؛ فقط برای بردن از قاعده‌های قدیمی‌ترند. */
const LIFT = ':is(html,#z0) :is(body,#z1) ', UP = n => Array.from({length: n}, (_, i) => ':not(#z' + (9 - i) + ')').join('');
const expand = t => t.includes(':lift ') || t.includes(':up(') ? t.split(':lift ').join(LIFT).replace(/:up\(([1-9])\)/g, (m, n) => UP(+n)) : t;
const squeeze = t => { if(!t.includes('#z')) return t; t = t.split(LIFT).join(':lift '); for(let n = 9; n > 0; n--) t = t.split(UP(n)).join(':up(' + n + ')'); return t; };
/* همهٔ خط‌های خروجی، هر کدام با فایل و شمارهٔ خط خودش */
function layout(){
  const rows = [], files = [];
  read('shell.html').forEach((t, i) => { const m = INC.exec(t);
    if(!m){ if(t.includes('#include')) die('دستور include نادرست در shell.html:' + (i + 1)); rows.push({f: 'shell.html', i, t}); return; }
    if(files.includes(m[1])) die('دو بار include شده: ' + m[1]);
    if(!fs.existsSync(path.join(APP, m[1]))) die('فایل نیست: ' + m[1]);
    files.push(m[1]); const L = read(m[1]); (m[1].endsWith('.mjs') ? moduleLines(m[1], L) : m[1].endsWith('.css') ? L.map(expand) : L).forEach((t2, i2) => rows.push({f: m[1], i: i2, t: t2})); });
  return {rows, files, text: rows.map(r => r.t).join('\n') + '\n'};
}
function join(force){
  const {text, files} = layout(), cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : null;
  if(cur !== text){
    /* ویرایش دستی فایل ساخته‌شده بی‌صدا از بین نرود */
    const known = fs.existsSync(STAMP) ? fs.readFileSync(STAMP, 'utf8').trim() : '';
    if(!force && cur !== null && sha(cur) !== known) die('src/index.html دستی عوض شده است. برای بردن تغییرش به فایل‌ها: node tools/parts.js import src/index.html — برای دور ریختنش: node tools/parts.js join --force');
    fs.writeFileSync(OUT, text);
  }
  fs.writeFileSync(STAMP, sha(text) + '\n'); console.log('parts: ' + files.length + ' فایل → src/index.html');
}
function cssDepth(s){ let d = 0, q = null;
  for(let p = 0; p < s.length; p++){ const x = s[p];
    if(q){ if(x === '\\') p++; else if(x === q) q = null; continue; }
    if(x === '/' && s[p + 1] === '*'){ const e = s.indexOf('*/', p + 2); if(e < 0) return 'توضیح باز'; p = e + 1; continue; }
    if(x === '"' || x === "'") q = x; else if(x === '{') d++; else if(x === '}'){ if(--d < 0) return 'آکولاد بستهٔ اضافه، خط ' + s.slice(0, p).split('\n').length; } }
  return d ? 'آکولاد بسته‌نشده' : ''; }
function walk(d){ return fs.readdirSync(path.join(APP, d), {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name).split(path.sep).join('/')]); }
function check(){
  const {files, rows} = layout(), err = [];
  files.forEach(f => { const s = f.endsWith('.mjs') ? rows.filter(r => r.f === f).map(r => r.t).join('\n') : fs.readFileSync(path.join(APP, f), 'utf8');
    if(/\.m?js$/.test(f)){ try{ new vm.Script(s, {filename: 'src/app/' + f}); }catch(e){ err.push(String(e.stack).split('\n').slice(0, 5).join('\n')); } }
    if(f.endsWith('.css')){ const m = cssDepth(s); if(m) err.push(f + ': ' + m); const un = /:up\((?![1-9]\))/.exec(s); if(un) err.push(f + ': خط ' + s.slice(0, un.index).split('\n').length + ': عدد :up فقط ۱ تا ۹ است');
      const ps = /::(?:before|after):(?:not|is|where|up)\(/.exec(s); if(ps) err.push(f + ': خط ' + s.slice(0, ps.index).split('\n').length + ' — ::before و ::after باید آخر انتخابگر باشند؛ وگرنه مرورگر کل قاعده را دور می‌اندازد'); if(squeeze(expand(s)) !== s) err.push(f + ': اولویت را با «:lift » و «:up(n)» بنویسید، نه :not(#z9)… — درست کردن خودکار: node tools/parts.js tidy'); } });
  /* فایل بزرگ خوانده نمی‌شود: از مرز یک بخش (توضیح ابتدای خط) دو تا شود و هر دو پشت سر هم در shell.html بیایند */
  files.forEach(f => { const n = fs.statSync(path.join(APP, f)).size; if(n > 100 * 1024 && f !== 'html/icons.html') err.push(f + ': ' + Math.round(n / 1024) + ' کیلوبایت؛ بیشتر از ۱۰۰ نشود، به دو فایل تقسیمش کنید'); });
  walk('').filter(f => /\.(m?js|css|html)$/.test(f) && f !== 'shell.html' && !files.includes(f)).forEach(f => err.push('در shell.html نیامده: ' + f));
  /* همهٔ js/ یک اسکریپت است؛ نامی که دو فایل با const/let ساخته‌اند فقط در متن چسبیده دیده می‌شود */
  if(!err.length){ const js = rows.filter(r => /\.m?js$/.test(r.f)); try{ new vm.Script(js.map(r => r.t).join('\n'), {filename: 'app'}); }
    catch(e){ const n = +(/^app:(\d+)/.exec(String(e.stack)) || [])[1], r = js[n - 1]; err.push((r ? 'src/app/' + r.f + ':' + (r.i + 1) + ' ' : '') + e.message); } }
  if(err.length) die(err.join('\n')); console.log('parts: ' + files.length + ' فایل سالم');
}
function importMono(file){
  const {rows, text} = layout(), next = fs.readFileSync(file, 'utf8');
  if(next === text) return console.log('parts: تغییری نیست');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'parts-')), a = path.join(tmp, 'a'), b = path.join(tmp, 'b');
  fs.writeFileSync(a, text); fs.writeFileSync(b, next);
  const r = spawnSync('git', ['diff', '--no-index', '--no-color', '--no-ext-diff', '-U0', a, b], {encoding: 'utf8', maxBuffer: 1 << 30});
  fs.rmSync(tmp, {recursive: true});
  if(r.status !== 1) die('git diff: ' + r.stderr);
  const N = next.replace(/\n$/, '').split('\n'), gone = new Set(), add = new Map(), touched = new Set();
  for(const m of r.stdout.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)){
    const o = +m[1], oc = m[2] === undefined ? 1 : +m[2], n = +m[3], nc = m[4] === undefined ? 1 : +m[4];
    for(let k = o; k < o + oc; k++){ gone.add(k - 1); touched.add(rows[k - 1].f); }
    if(nc){ if(o < 1) die('افزودن پیش از خط اول پشتیبانی نمی‌شود'); add.set(o - 1, N.slice(n - 1, n - 1 + nc)); touched.add(rows[o - 1].f); } }
  touched.forEach(f => { if(f.endsWith('.mjs')) die(f + ' ماژول است؛ تغییرش را مستقیم در خود فایل بنویسید'); });
  /* خط‌های include در shell.html در خروجی نیستند؛ همان‌جا که بودند می‌مانند */
  const body = {}; read('shell.html').forEach((t, i) => { if(INC.test(t)) (body['shell.html'] = body['shell.html'] || []).push([i, [t]]); });
  rows.forEach((x, k) => { const l = gone.has(k) ? [] : [x.t]; if(add.has(k)) l.push(...add.get(k)); (body[x.f] = body[x.f] || []).push([x.i, l]); });
  const put = {}; touched.forEach(f => { const t = body[f].sort((p, q) => p[0] - q[0]).flatMap(p => p[1]).join('\n') + '\n'; put[f] = f.endsWith('.css') ? squeeze(t) : t; });
  const old = {}; Object.keys(put).forEach(f => { old[f] = fs.readFileSync(path.join(APP, f)); fs.writeFileSync(path.join(APP, f), put[f]); });
  /* تا نتیجه بایت‌به‌بایت همان فایل ورودی نباشد، چیزی نگه داشته نمی‌شود */
  if(layout().text !== next){ Object.keys(old).forEach(f => fs.writeFileSync(path.join(APP, f), old[f])); die('نتیجه با فایل ورودی یکی نشد؛ همه‌چیز برگشت'); }
  console.log('parts: عوض شد:\n  ' + [...touched].join('\n  ')); check();
  if(path.resolve(file) === OUT) fs.writeFileSync(STAMP, sha(next) + '\n');
}
module.exports = {layout, EXPORTS};
if(require.main !== module) return;
const [, , cmd, arg] = process.argv;
if(cmd === 'join') join(arg === '--force'); else if(cmd === 'tidy') walk('css').forEach(f => { const p = path.join(APP, f), a = fs.readFileSync(p, 'utf8'), b = squeeze(expand(a)); if(a !== b) fs.writeFileSync(p, b); }); else if(cmd === 'check') check(); else if(cmd === 'import' && arg) importMono(arg);
else if(cmd === 'where' && +arg){ const x = layout().rows[+arg - 1]; if(!x) die('چنین خطی نیست'); console.log('src/app/' + x.f + ':' + (x.i + 1)); }
else die('join | check | import <فایل> | where <خط>');
