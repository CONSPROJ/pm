/* منبع چندفایلی: src/app/shell.html و فایل‌هایی که با «#include» صدا می‌زند ⇄ src/index.html (ساخته‌شده، در git نیست)
   node tools/parts.js join            ساخت src/index.html از فایل‌ها (اگر چیزی عوض نشده باشد فایل دست نمی‌خورد)
   node tools/parts.js check           سینتکس هر فایل جدا، تعادل آکولاد CSS، فایل جامانده یا تکراری
   node tools/parts.js import <فایل>   تغییرات یک index.html یک‌تکه (شاخهٔ قدیمی) را به فایل‌های درست می‌برد
   node tools/parts.js where <خط>      خط src/index.html مال کدام فایل است
   فایل‌ها فقط پشت سر هم چسبانده می‌شوند؛ ترتیب همان ترتیب shell.html است. */
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os'), crypto = require('crypto');
const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), APP = path.join(ROOT, 'src', 'app'), OUT = path.join(ROOT, 'src', 'index.html'), STAMP = path.join(ROOT, 'src', '.index.sha');
const INC = /^<!--#include (\S+?)(?:\s+\|.*)?-->$/;
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const die = m => { console.error('parts: ' + m); process.exit(1); };
const read = f => { const s = fs.readFileSync(path.join(APP, f), 'utf8'); if(!s.endsWith('\n')) die(f + ' باید با خط تازه تمام شود'); return s.slice(0, -1).split('\n'); };
/* همهٔ خط‌های خروجی، هر کدام با فایل و شمارهٔ خط خودش */
function layout(){
  const rows = [], files = [];
  read('shell.html').forEach((t, i) => { const m = INC.exec(t);
    if(!m){ if(t.includes('#include')) die('دستور include نادرست در shell.html:' + (i + 1)); rows.push({f: 'shell.html', i, t}); return; }
    if(files.includes(m[1])) die('دو بار include شده: ' + m[1]);
    if(!fs.existsSync(path.join(APP, m[1]))) die('فایل نیست: ' + m[1]);
    files.push(m[1]); read(m[1]).forEach((t2, i2) => rows.push({f: m[1], i: i2, t: t2})); });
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
  const {files} = layout(), err = [];
  files.forEach(f => { const s = fs.readFileSync(path.join(APP, f), 'utf8');
    if(f.endsWith('.js')){ try{ new vm.Script(s, {filename: 'src/app/' + f}); }catch(e){ err.push(String(e.stack).split('\n').slice(0, 5).join('\n')); } }
    if(f.endsWith('.css')){ const m = cssDepth(s); if(m) err.push(f + ': ' + m); } });
  walk('').filter(f => /\.(js|css|html)$/.test(f) && f !== 'shell.html' && !files.includes(f)).forEach(f => err.push('در shell.html نیامده: ' + f));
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
  /* خط‌های include در shell.html در خروجی نیستند؛ همان‌جا که بودند می‌مانند */
  const body = {}; read('shell.html').forEach((t, i) => { if(INC.test(t)) (body['shell.html'] = body['shell.html'] || []).push([i, [t]]); });
  rows.forEach((x, k) => { const l = gone.has(k) ? [] : [x.t]; if(add.has(k)) l.push(...add.get(k)); (body[x.f] = body[x.f] || []).push([x.i, l]); });
  const put = {}; touched.forEach(f => { put[f] = body[f].sort((p, q) => p[0] - q[0]).flatMap(p => p[1]).join('\n') + '\n'; });
  const old = {}; Object.keys(put).forEach(f => { old[f] = fs.readFileSync(path.join(APP, f)); fs.writeFileSync(path.join(APP, f), put[f]); });
  /* تا نتیجه بایت‌به‌بایت همان فایل ورودی نباشد، چیزی نگه داشته نمی‌شود */
  if(layout().text !== next){ Object.keys(old).forEach(f => fs.writeFileSync(path.join(APP, f), old[f])); die('نتیجه با فایل ورودی یکی نشد؛ همه‌چیز برگشت'); }
  console.log('parts: عوض شد:\n  ' + [...touched].join('\n  ')); check();
  if(path.resolve(file) === OUT) fs.writeFileSync(STAMP, sha(next) + '\n');
}
const [, , cmd, arg] = process.argv;
if(cmd === 'join') join(arg === '--force'); else if(cmd === 'check') check(); else if(cmd === 'import' && arg) importMono(arg);
else if(cmd === 'where' && +arg){ const x = layout().rows[+arg - 1]; if(!x) die('چنین خطی نیست'); console.log('src/app/' + x.f + ':' + (x.i + 1)); }
else die('join | check | import <فایل> | where <خط>');
