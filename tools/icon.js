/* نشان‌های سایت. شکل‌ها در tools/icon-shapes.js؛ خروجی src/app/html/icons.html و css/008-icon-masks.css ساخته می‌شود. در برنامه: icon('نام').
   node tools/icon.js check            نام‌های به‌کاررفته هست، نشان بی‌مصرف نیست، خروجی به‌روز است، نشان دستی کشیده نشده
   node tools/icon.js add نام […]      آوردن شکل تازه از Lucide (همان جنس خط) به icon-shapes.js و ساختن خروجی. «نام=نام‌لوسید» هم می‌شود
   node tools/icon.js build            ساختن خروجی از روی شکل‌ها (html و css)
   node tools/icon.js prune            برداشتن شکل‌های بی‌مصرف
   node tools/icon.js hue              رنگ نشان‌های داخل html را با رنگ دسته‌ها (CATS در js/ui/icons.js) یکی می‌کند */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const R = path.join(__dirname, '..', 'src', 'app'), F = path.join(R, 'html', 'icons.html');
const SF = path.join(__dirname, 'icon-shapes.js'), I = require(SF), PACK = 'lucide-static@0.460.0';
const files = (d, x) => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? files(path.join(d, e.name), x) : e.name.endsWith(x) ? [path.join(d, e.name)] : []);
const src = () => files(path.join(R, 'js'), '.js').concat(files(path.join(R, 'html'), '.html').filter(p => p !== F), path.join(R, 'shell.html')).map(p => [path.relative(R, p), fs.readFileSync(p, 'utf8')]);
const HTML = '<!-- نشان‌های سایت. ساخته می‌شود؛ دستی ویرایش نشود: tools/icon-shapes.js و بعد node tools/icon.js build -->\n<svg id="pmIcons" xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">\n' + I.names.map(I.symbol).join('\n') + '\n</svg>\n';
/* رنگ هر نشان در html ثابت: class="i2 h-رنگ" (در برنامه، خود icon() و secI() می‌گذارند) */
const IC = new Function(fs.readFileSync(path.join(R, 'js', 'ui', 'icons.js'), 'utf8') + ';return {icHue, SEC_H, SEC_I};')();
const hued = s => { let kind = ''; return s.replace(/data-kind="([a-z]+)"|<button|<svg class="i2([^"]*)"([^>]*)>(<use href="#i-)([a-z0-9-]+)"/g, (x, k, c, a, u, n) => { if(!n){ kind = k || ''; return x; }
  return '<svg class="i2 h-' + (IC.SEC_I['v:' + kind] === n && IC.SEC_H['v:' + kind] || IC.icHue(n)) + c.replace(/ h-[a-z]+/g, '') + '"' + a + '>' + u + n + '"'; }); };
/* نشان برای css: همان شکل‌ها، در src/app/css/008-icon-masks.css (ساخته می‌شود) */
const CM = path.join(R, 'css', '008-icon-masks.css'), INK = {i: '#000', w: '#fff', m: '#8a94a3'};
const cssIcons = () => { const used = new Set(), miss = [];
  files(path.join(R, 'css'), '.css').filter(p => p !== CM).forEach(p => { for(const m of fs.readFileSync(p, 'utf8').matchAll(/var\(--g([iwm])-([a-z0-9-]+)\)/g)) used.add(m[1] + '-' + m[2]); });
  const V = [...used].sort().map(k => { const n = k.slice(2); if(!I.names.includes(n)){ miss.push(n); return ''; } const g = I.symbol(n);
    const b = g.replace(/^<symbol id="[^"]+"/, '<svg xmlns="http://www.w3.org/2000/svg"').replace('</symbol>', '</svg>').replace(/currentColor/g, INK[k[0]]).replace(/"/g, "'");
    return '  --g' + k + ':url("data:image/svg+xml,' + (b).replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E') + '");'; });
  return {css: '/* نشان‌های لازم در css. ساخته می‌شود؛ دستی ویرایش نشود: node tools/icon.js build */\n:root{\n' + V.filter(Boolean).join('\n') + '\n}\n', used: new Set([...used].map(k => k.slice(2))), miss}; };
/* کار اصلی */
const cmd = process.argv[2] || 'check', names = process.argv.slice(3);
const lines = f => fs.writeFileSync(SF, f(fs.readFileSync(SF, 'utf8')));
if(cmd === 'add'){
  const t = fs.mkdtempSync(path.join(os.tmpdir(), 'ic-')); cp.execSync('npm pack ' + PACK + ' --silent && tar xzf *.tgz', {cwd: t, shell: '/bin/sh'});
  names.forEach(x => { const [n, l] = x.split('='), f = path.join(t, 'package', 'icons', (l || n) + '.svg'); if(I.names.includes(n) || !fs.existsSync(f)){ console.log('✗ ' + (I.names.includes(n) ? 'هست: ' : 'در Lucide نیست: ') + x); process.exitCode = 1; return; }
    const b = fs.readFileSync(f, 'utf8').replace(/^[\s\S]*?<svg[\s\S]*?>|<\/svg>\s*$/g, '').replace(/\s*\n\s*/g, '').replace(/ \/>/g, '/>'); lines(s => s.replace('const SHAPES = {\n', m => m + "  '" + n + "': [1.6, '" + b + "'],\n")); });
  fs.rmSync(t, {recursive: true, force: true}); if(!process.exitCode) cp.execFileSync('node', [__filename, 'build'], {stdio: 'inherit'});
}else if(cmd === 'build'){ fs.writeFileSync(F, HTML); const c = cssIcons(); fs.writeFileSync(CM, c.css); console.log('نشان‌ها: ' + I.names.length + '، css: ' + c.used.size + (c.miss.length ? '، ناموجود: ' + c.miss.join('، ') : '')); }
else if(cmd === 'hue') src().filter(([p]) => p.endsWith('.html')).forEach(([p, t]) => { const n = hued(t); if(n !== t){ fs.writeFileSync(path.join(R, p), n); console.log('رنگ نشان‌ها: ' + p); } });
else{
  const all = src(), H = new Set(I.names), used = new Set(), bad = [];
  all.forEach(([p, s]) => { for(const m of s.matchAll(/#i-([a-z0-9-]+)"|\bicon(?:Tile)?\('([a-z0-9-]+)'/g)) if(!H.has(m[1] || m[2])) bad.push(p + ' نشان ناموجود: ' + (m[1] || m[2]));
    if(p.endsWith('.html') && hued(s) !== s) bad.push(p + ' رنگ نشان‌ها با دسته‌ها یکی نیست: node tools/icon.js hue');
    if(/<svg[^>]*viewBox="0 0 24 24"/.test(s) && !/intro-report\.js|dashboard\.js|shell\.html/.test(p)) bad.push(p + ' نشان دستی: به‌جایش icon(\'نام\')'); });
  if(!fs.existsSync(F) || fs.readFileSync(F, 'utf8') !== HTML) bad.push('html/icons.html به‌روز نیست: node tools/icon.js build');
  const text = all.map(x => x[1]).join('\n'); const cs = cssIcons(); cs.miss.forEach(n => bad.push('css نشان ناموجود: ' + n)); if(!fs.existsSync(CM) || fs.readFileSync(CM, 'utf8') !== cs.css) bad.push('css/008-icon-masks.css به‌روز نیست: node tools/icon.js build');
  files(path.join(R, 'css'), '.css').filter(p => p !== CM).forEach(p => { const t = fs.readFileSync(p, 'utf8'); if(/viewBox='0 0 (24 24|10 6)'/.test(t) && !/(330|560|020)-/.test(path.basename(p))) bad.push(path.basename(p) + ' نشان دستی در css: به‌جایش var(--gi-نام)'); });
  H.forEach(n => { if(cs.used.has(n) || text.includes("'" + n + "'") || text.includes('#i-' + n + '"')) used.add(n); });
  const idle = [...H].filter(n => !used.has(n));
  if(cmd === 'prune'){ lines(s => s.split('\n').filter(l => !idle.some(n => l.startsWith("  '" + n + "': "))).join('\n').replace(/,\n};\n/g, '\n};\n')); cp.execFileSync('node', [__filename, 'build'], {stdio: 'inherit'}); console.log('برداشته شد: ' + (idle.join('، ') || 'هیچ')); }
  else { idle.forEach(n => bad.push('بی‌مصرف: ' + n)); bad.forEach(x => console.log('✗ ' + x)); console.log('icon: ' + H.size + ' نشان، ' + bad.length + ' ایراد'); process.exitCode = bad.length ? 1 : 0; }
}
