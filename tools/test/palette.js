/* رنگ‌ها در همهٔ پالت‌ها، روز و شب: نوشته و نشان هر دسته روی زمینهٔ خودش خوانا باشد و هر پالتِ js/ui/palette.js در css/006-themes.css تعریف شده باشد.
   اندازه‌گیری روی همان CSS برنامه است، نه روی عدد نوشته‌شده. کمترین نسبت: نوشته ۴٫۵، گوشهٔ روشن سربرگ (نوشتهٔ درشت) ۴، نشان روی قاب ۴٫۵ */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const A = path.join(__dirname, '../../src/app/'), rd = f => fs.readFileSync(A + f, 'utf8');
  const defs = [...rd('js/ui/palette.js').match(/PAL_DEFS = (\[\[.*?\]\]);/s)[1].matchAll(/\['([A-Z]?)', /g)].map(m => m[1]), themes = rd('css/006-themes.css'), bad = [];
  defs.forEach(k => { if(!themes.includes('[data-pal="' + (k || '0') + '"]{--ph0')) bad.push('پالت «' + k + '» در css/006-themes.css نیست'); });
  const hues = [...new Set([...rd('css/007-icons.css').matchAll(/--hs-([a-z]+):/g)].map(m => m[1]))];
  const css = ['005-palette', '006-themes', '007-icons'].map(f => rd('css/' + f + '.css')).join('\n') + '\nhtml{--surface:#fff;--ink:#16222c;} html[data-theme="dark"]{--surface:#151a21;--ink:#e8edf2;}';
  const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<html><style>' + css + '</style><body><i id="x"></i></body></html>');
  const R = await p.evaluate(([pals, hues]) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 1; const g = cv.getContext('2d', {willReadFrequently: true}), x = document.getElementById('x'), out = {};
    const rgb = c => { x.style.color = ''; x.style.color = c; g.fillStyle = getComputedStyle(x).color; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const lum = c => { const f = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
    const put = (n, min, a, b, w) => { const [p, q] = [lum(rgb(a)), lum(rgb(b))].sort((m, n) => n - m), v = (p + .05) / (q + .05); if(!out[n] || v < out[n].v) out[n] = {v, min, w}; };
    for(const th of ['light', 'dark']) for(const k of pals){ const h = document.documentElement; h.dataset.theme = th; if(k) h.setAttribute('data-pal', k); else h.removeAttribute('data-pal');
      for(const c of hues){ const w = (k || 'کلاسیک') + '، ' + c + '، ' + (th === 'dark' ? 'شب' : 'روز'), s = 'var(--hs-' + c + ')', mix = (n, on) => 'color-mix(in oklab, ' + s + ' ' + n + '%, ' + on + ')';
        put('سفید روی رنگ دسته', 4.5, '#fff', s, w); put('سفید روی گوشهٔ روشن سربرگ', 4, '#fff', 'color-mix(in srgb, #fff 6%, ' + s + ')', w);
        put('عنوان کارت دسته', 4.5, mix('var(--gt)', 'var(--ink)').replace('var(--gt)%', 'var(--gt)'), mix(20, 'var(--surface)'), w); put('شمار کارت دسته', 4.5, mix('var(--gt)', 'var(--ink)').replace('var(--gt)%', 'var(--gt)'), mix(13, mix(9, 'var(--surface)')), w);
        put('نوشتهٔ هم‌رنگ دسته', 4.5, 'var(--hm-' + c + ')', 'var(--surface)', w); put('نشان روی قاب', 4.5, 'var(--hm-' + c + ')', th === 'dark' ? 'color-mix(in oklab, var(--ha-' + c + ') 30%, var(--surface))' : 'color-mix(in oklab, var(--ha-' + c + ') 24%, #fff)', w); } }
    return out; }, [defs, hues]);
  await b.close();
  for(const [n, o] of Object.entries(R)){ const ok = o.v >= o.min; console.log((ok ? '✓ ' : '✗ ') + n + ': کمترین ' + o.v.toFixed(2) + ' (' + o.w + ')'); if(!ok) bad.push(n); }
  console.log(bad.length ? '✗ ' + bad.join(' · ') : '✓ ' + defs.length + ' پالت × ' + hues.length + ' رنگ، روز و شب'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log('✗', e.message); process.exit(1); });
