/* ====== فونت سایت (بارگذاری) ======
   فونتی که مدیر در «مدیریت سامانه ← فونت سایت» فعال کرده: قاعدهٔ font = {t, h, p: [[وزن, پیوند فایل], …], m: {t: [اندازه، بالا، پایین]}, n: {t: نام}}
   t متن سایت، h تیترها، p چاپ و PDF. فایل در فضای فایل‌های سایت است (نه در کد) و پس از بار اول در حافظهٔ همین مرورگر می‌ماند؛
   پس پیش از ورود و پیش از نخستین نقاشی از همان‌جا خوانده می‌شود. نبودش هیچ چیز را نگه نمی‌دارد: وزیرمتن همیشه پشتیبان است. */
(function(){
  var FAM = {t: 'PmText', h: 'PmHead', p: 'PmPrint'}, BOX = 'pm-font-v1', KEY = 'https://font.pm.local/', U = {}, now = '';
  function cfg(){ try{ var v = window.pmRule('font', ''), c = v ? JSON.parse(v) : null; return c && c.t && c.t.length ? c : null; }catch(e){ return null; } }
  var req = function(l){ return KEY + encodeURIComponent(String(l).split('#')[0]); };
  function files(c){ var L = []; ['t', 'h', 'p'].forEach(function(s){ (c[s] || []).forEach(function(f){ if(L.indexOf(f[1]) < 0) L.push(f[1]); }); }); return L; }
  /* قاعده‌های @font-face و متغیرهای خانوادهٔ قلم؛ نمونهٔ پنجرهٔ مدیر هم از همین ساخته می‌شود */
  function css(c, url, fam){ var F = fam || FAM, o = '';
    ['t', 'h', 'p'].forEach(function(s){ var m = (c.m || {})[s] || []; (c[s] || []).forEach(function(f){ var u = url(f[1]); if(!u) return;
      o += '@font-face{font-family:"' + F[s] + '";src:url("' + u + '");font-weight:' + String(f[0]).replace(/[^\d ]/g, '') + ';font-display:block;' + (+m[0] ? 'size-adjust:' + +m[0] + '%;ascent-override:' + +m[1] + '%;descent-override:' + +m[2] + '%;line-gap-override:0%;' : '') + '}\n'; }); });
    if(fam) return o; var b = '"PmText","Vazirmatn"';
    return o + 'html:root{--ffa:' + b + ';' + (c.h && c.h.length ? '--ffh:"PmHead",' + b + ';' : '') + (c.p && c.p.length ? '--ffp:"PmPrint",' + b + ';' : '') + '}\n'; }
  /* فایل هر پیوند: حافظهٔ همین صفحه، بعد حافظهٔ مرورگر، بعد get (گرفتن از فضای فایل‌ها، فقط پس از ورود) */
  function load(l, get){ if(U[l]) return Promise.resolve(U[l]);
    var box = window.caches ? caches.open(BOX).catch(function(){ return null; }) : Promise.resolve(null);
    return box.then(function(b){ return (b ? b.match(req(l)) : Promise.resolve(null)).then(function(r){ if(r) return r.blob(); if(!get) return null; return get(l).then(function(x){ if(x && b) b.put(req(l), new Response(x)).catch(function(){}); return x; }); }); })
      .then(function(x){ if(x) U[l] = URL.createObjectURL(x); return U[l] || ''; }); }
  function put(txt){ var e = document.getElementById('pmFontCss'); if(!txt){ if(e) e.remove(); return; } if(!e){ e = document.createElement('style'); e.id = 'pmFontCss'; document.head.appendChild(e); } e.textContent = txt; }
  /* true یعنی فونت سایت نشست. تا همهٔ فایل‌ها نرسیده چیزی عوض نمی‌شود تا صفحه نیمی با این و نیمی با آن دیده نشود */
  function apply(c, get){ var s = c ? JSON.stringify(c) : ''; if(s === now) return Promise.resolve(!!c);
    if(!c){ now = ''; put(''); document.documentElement.classList.remove('pf-h'); return Promise.resolve(false); }
    var L = files(c); return Promise.all(L.map(function(l){ return load(l, get); })).then(function(R){ if(!R.every(Boolean)) return false;
      now = s; put(css(c, function(l){ return U[l]; })); document.documentElement.classList.toggle('pf-h', !!(c.h && c.h.length));
      if(get && window.caches) caches.open(BOX).then(function(b){ var K = L.map(req); return b.keys().then(function(A){ A.forEach(function(k){ if(K.indexOf(k.url) < 0) b.delete(k); }); }); }).catch(function(){});
      return true; }); }
  window.pmFont = {cfg: cfg, css: css, load: load, apply: apply, on: function(){ return now; }};
  var c0 = cfg(); window.pmFontReady = c0 ? apply(c0).catch(function(){ return false; }) : Promise.resolve(false);
})();
