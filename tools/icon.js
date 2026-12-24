/* نشان‌های سایت: یک مجموعه (Phosphor، پروانهٔ MIT) در src/app/html/icons.html؛ در برنامه با icon('نام').
   node tools/icon.js check            نام‌های به‌کاررفته هست، نشان بی‌مصرف نیست، نشان دستی کشیده نشده
   node tools/icon.js add نام [نام…]   افزودن نشان تازه از بستهٔ @phosphor-icons/core (فهرست: phosphoricons.com)
   node tools/icon.js prune            برداشتن نشان‌های بی‌مصرف
   node tools/icon.js css              نشان‌هایی که css لازم دارد (mask یا زمینه): var(--gi-نام) تک‌رنگ برای mask، --gw-نام سفید، --gm-نام خاکستری
   node tools/icon.js hue              رنگ نشان‌های داخل html را با رنگ دسته‌ها (CATS در js/ui/icons.js) یکی می‌کند */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const R = path.join(__dirname, '..', 'src', 'app'), F = path.join(R, 'html', 'icons.html');
/* علامت‌های ساده (بستن، تیک، پیکان…) یک‌لایه و ضخیم‌اند؛ بقیه دولایه */
const BOLD = /^(x|check|checks|plus|minus|caret-.*|arrow-.*|arrows-.*|dots-three|list|text-align-right|exclamation-mark|sort-ascending|funnel-simple|hash|at|percent|line-segment|corners-.*|power)$/, FILL = /^(play|pause|dot)$/, DUO = /^arrow-square-out$/;
const weight = n => FILL.test(n) ? 'fill' : BOLD.test(n) && !DUO.test(n) ? 'bold' : 'duotone';
const files = (d, x) => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? files(path.join(d, e.name), x) : e.name.endsWith(x) ? [path.join(d, e.name)] : []);
const src = () => files(path.join(R, 'js'), '.js').concat(files(path.join(R, 'html'), '.html').filter(p => p !== F), path.join(R, 'shell.html')).map(p => [path.relative(R, p), fs.readFileSync(p, 'utf8')]);
const have = () => fs.existsSync(F) ? Array.from(fs.readFileSync(F, 'utf8').matchAll(/<symbol id="i-([a-z0-9-]+)"[\s\S]*?<\/symbol>/g)).map(m => [m[1], m[0]]) : [];
const HEAD = '<!-- نشان‌های سایت (Phosphor Icons، پروانهٔ MIT). دستی ویرایش نشود: node tools/icon.js add نام -->\n<svg id="pmIcons" xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">\n';
const save = L => fs.writeFileSync(F, HEAD + L.sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => x[1]).join('\n') + '\n</svg>\n');
/* رنگ هر نشان در html ثابت: class="i2 h-رنگ" (در برنامه، خود icon() و secI() می‌گذارند) */
const IC = new Function(fs.readFileSync(path.join(R, 'js', 'ui', 'icons.js'), 'utf8') + ';return {icHue, SEC_H, SEC_I};')();
const hued = s => { let kind = ''; return s.replace(/data-kind="([a-z]+)"|<button|<svg class="i2([^"]*)"([^>]*)>(<use href="#i-)([a-z0-9-]+)"/g, (x, k, c, a, u, n) => { if(!n){ kind = k || ''; return x; }
  return '<svg class="i2 h-' + (IC.SEC_I['v:' + kind] === n && IC.SEC_H['v:' + kind] || IC.icHue(n)) + c.replace(/ h-[a-z]+/g, '') + '"' + a + '>' + u + n + '"'; }); };
/* نشان برای css: همان شکل‌ها، در src/app/css/008-icon-masks.css (ساخته می‌شود) */
const CM = path.join(R, 'css', '008-icon-masks.css'), INK = {i: '#000', w: '#fff', m: '#8a94a3'};
const cssIcons = () => { const G = new Map(have()), used = new Set(), miss = [];
  files(path.join(R, 'css'), '.css').filter(p => p !== CM).forEach(p => { for(const m of fs.readFileSync(p, 'utf8').matchAll(/var\(--g([iwm])-([a-z0-9-]+)\)/g)) used.add(m[1] + '-' + m[2]); });
  const V = [...used].sort().map(k => { const n = k.slice(2), g = G.get(n); if(!g){ miss.push(n); return ''; }
    const b = g.replace(/^<symbol[^>]*>|<\/symbol>$/g, '').replace(/ class="i2b"/g, " opacity='.3'").replace(/"/g, "'");
    return '  --g' + k + ':url("data:image/svg+xml,' + ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 256 256' fill='" + INK[k[0]] + "'>" + b + '</svg>').replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E') + '");'; });
  return {css: '/* نشان‌های لازم در css. ساخته می‌شود؛ دستی ویرایش نشود: node tools/icon.js css */\n:root{\n' + V.filter(Boolean).join('\n') + '\n}\n', used: new Set([...used].map(k => k.slice(2))), miss}; };
/* کار اصلی */
const cmd = process.argv[2] || 'check', names = process.argv.slice(3);
if(cmd === 'add'){
  const L = new Map(have()), t = fs.mkdtempSync(path.join(os.tmpdir(), 'ph-'));
  const pack = process.env.PH || (cp.execSync('npm pack @phosphor-icons/core@2.1.1 --silent', {cwd: t}), cp.execSync('tar xzf *.tgz', {cwd: t, shell: '/bin/sh'}), path.join(t, 'package'));
  names.forEach(n => { const w = weight(n), p = path.join(pack, 'assets', w, n + '-' + w + '.svg'); if(!fs.existsSync(p)){ console.log('✗ در مجموعه نیست:', n); process.exitCode = 1; return; }
    const b = fs.readFileSync(p, 'utf8').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '').replace(/ opacity="0\.2"/g, ' class="i2b"').replace(/(\d+\.\d)\d+/g, '$1');
    L.set(n, '<symbol id="i-' + n + '" viewBox="0 0 256 256" fill="currentColor" stroke="none">' + b + '</symbol>'); });
  save([...L]); fs.rmSync(t, {recursive: true, force: true}); console.log('نشان‌ها: ' + L.size);
}else if(cmd === 'css'){ const c = cssIcons(); fs.writeFileSync(CM, c.css); console.log('css: ' + c.used.size + ' نشان' + (c.miss.length ? '، ناموجود: ' + c.miss.join('، ') : '')); }
else if(cmd === 'hue') src().filter(([p]) => p.endsWith('.html')).forEach(([p, t]) => { const n = hued(t); if(n !== t){ fs.writeFileSync(path.join(R, p), n); console.log('رنگ نشان‌ها: ' + p); } });
else{
  const all = src(), H = new Set(have().map(x => x[0])), used = new Set(), bad = [];
  all.forEach(([p, s]) => { for(const m of s.matchAll(/#i-([a-z0-9-]+)"|\bicon(?:Tile)?\('([a-z0-9-]+)'/g)) if(!H.has(m[1] || m[2])) bad.push(p + ' نشان ناموجود: ' + (m[1] || m[2]));
    if(p.endsWith('.html') && hued(s) !== s) bad.push(p + ' رنگ نشان‌ها با دسته‌ها یکی نیست: node tools/icon.js hue');
    if(/<svg[^>]*viewBox="0 0 24 24"/.test(s) && !/intro-report\.js|dashboard\.js|shell\.html/.test(p)) bad.push(p + ' نشان دستی: به‌جایش icon(\'نام\')'); });
  const text = all.map(x => x[1]).join('\n'); const cs = cssIcons(); cs.miss.forEach(n => bad.push('css نشان ناموجود: ' + n)); if(!fs.existsSync(CM) || fs.readFileSync(CM, 'utf8') !== cs.css) bad.push('css/008-icon-masks.css به‌روز نیست: node tools/icon.js css');
  files(path.join(R, 'css'), '.css').filter(p => p !== CM).forEach(p => { const t = fs.readFileSync(p, 'utf8'); if(/viewBox='0 0 (24 24|10 6)'/.test(t) && !/(330|560|020)-/.test(path.basename(p))) bad.push(path.basename(p) + ' نشان دستی در css: به‌جایش var(--gi-نام)'); });
  H.forEach(n => { if(cs.used.has(n) || text.includes("'" + n + "'") || text.includes('#i-' + n + '"')) used.add(n); });
  const idle = [...H].filter(n => !used.has(n));
  if(cmd === 'prune'){ save(have().filter(x => used.has(x[0]))); console.log('برداشته شد: ' + (idle.join('، ') || 'هیچ')); }
  else { idle.forEach(n => bad.push('بی‌مصرف: ' + n)); bad.forEach(x => console.log('✗ ' + x)); console.log('icon: ' + H.size + ' نشان، ' + bad.length + ' ایراد'); process.exitCode = bad.length ? 1 : 0; }
}
