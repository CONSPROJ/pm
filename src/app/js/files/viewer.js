  /* ====== نمایشگر فایل ======
     عکس و PDF همان‌جا دیده می‌شوند (با جابه‌جایی بین فایل‌های همان سند)؛
     بقیه با یک دکمهٔ بزرگ دانلود. «دانلود همه» برای چند فایل. */
  function fvPreviewUrl(a){
    if(a.src === 'drive'){
      const m = a.url.match(/\/d\/([\w-]{10,})/) || a.url.match(/[?&]id=([\w-]{10,})/);
      if(m) return ATT_KIND(a.ext) === 'img' ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w2000' : 'https://drive.google.com/file/d/' + m[1] + '/preview';
    }
    return a.url;
  }
  let fvS = null;
  function fvModal(){
    let m = document.getElementById('fvModal');
    if(m) return m;
    m = document.createElement('div');
    m.id = 'fvModal'; m.className = 'fv-bg'; m.hidden = true;
    m.innerHTML = '<div class="fv" role="dialog" aria-modal="true" aria-label="نمایش فایل"></div>';
    document.body.appendChild(m);
    m.addEventListener('click', e => {
      if(e.target === m || e.target.closest('[data-fvx]')){ fvClose(); return; }
      const nv = e.target.closest('[data-fvgo]'); if(nv){ fvGo(+nv.dataset.fvgo); return; }
      const th = e.target.closest('[data-fvi]'); if(th){ fvS.i = +th.dataset.fvi; fvPaint(); return; }
      if(e.target.closest('[data-fvcad]') && fvS){ fvS.cadOn = fvS.L[fvS.i]; fvPaint(); return; }
      if(e.target.closest('[data-fvall]')) fvDownloadAll(fvS.L);
      if(e.target.closest('[data-fvprint]') && fvS){ fvPrint(e.target.closest('[data-fvprint]')); return; }
      if(e.target.closest('[data-fvmk]') && fvS){ window.mkOpen(fvS.L[fvS.i], fvS.title); return; }
      if(e.target.closest('[data-fvoff]') && fvS){ fvS.offOn = fvS.L[fvS.i]; fvPaint(); return; }
      const xs = e.target.closest('[data-fvxs]'); if(xs){ const w = xs.closest('.fv-xl'); if(w && w.__show) w.__show(+xs.dataset.fvxs); return; }
    });
    let x0 = null;
    m.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive:true});
    m.addEventListener('touchend', e => {
      if(x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if(Math.abs(dx) > 60 && !e.target.closest('iframe') && !e.target.closest('.fv-pdf, .fv-office') && !(fvZ && fvZ.s > 1.02) && !fvZ.multi) fvGo(dx > 0 ? 1 : -1);   // راست‌به‌چپ: کشیدن به راست = بعدی
    }, {passive:true});
    document.addEventListener('keydown', e => {
      if(m.hidden) return;
      if(e.key === 'Escape') fvClose();
      else if(e.key === 'ArrowLeft') fvGo(1);
      else if(e.key === 'ArrowRight') fvGo(-1);
    });
    return m;
  }
  const PR_IC = icon('printer');
  window.PR_IC = PR_IC;
  /* ====== چاپ برگه ======
     prPrint(html, title, {cls, ready}): تنها راه چاپ یا PDF گرفتن از یک برگهٔ آماده (#printArea). تا بار شدن عکس‌ها صبر می‌کند (حداکثر ۴ ثانیه)،
     نام فایل را عنوان می‌گذارد و پس از چاپ عنوان صفحه را برمی‌گرداند. cls: کلاس قالب برگه · ready(area): کار پیش از چاپ.
     محتوا همان لحظه پاک نمی‌شود: در اندروید afterprint پیش از ساخته شدن PDF می‌رسد. */
  let prtSeq = 0, prtEnd = null;
  window.prPrint = async function(html, title, o){
    const area = document.getElementById('printArea'); if(!area) return;
    if(prtEnd) prtEnd();
    const my = ++prtSeq, old = document.title;
    const end = () => { window.removeEventListener('afterprint', end); if(prtEnd === end){ prtEnd = null; document.title = old; } };
    prtEnd = end;
    area.className = (o && o.cls) || ''; area.innerHTML = html;
    document.title = String(title || 'گزارش').replace(/\//g, '-');
    const wait = Array.from(area.querySelectorAll('img')).filter(x => !x.complete);
    if(wait.length) await Promise.race([Promise.all(wait.map(x => new Promise(r => { x.onload = x.onerror = r; }))), new Promise(r => setTimeout(r, 4000))]);
    if(my !== prtSeq) return;
    if(o && o.ready) o.ready(area);
    window.addEventListener('afterprint', end);
    setTimeout(() => { end(); if(my === prtSeq){ area.innerHTML = ''; area.className = ''; } }, 120000);
    window.print();
  };
  /* ====== چاپ مستقیم ======
     prLive(root, title, sub): همان بخشِ روی صفحه (با رنگ‌ها و نمودارهایش) چاپ می‌شود؛ بقیهٔ صفحه در چاپ پنهان است
     و یک سربرگ (پروژه، عنوان، بازه، تاریخ و چاپ‌کننده) بالای آن می‌نشیند. */
  window.prLive = function(root, title, sub){
    if(!root) return;
    const de = document.documentElement, path = [];
    for(let e = root.parentElement; e && e !== document.body; e = e.parentElement){ e.classList.add('pr-path'); path.push(e); }
    root.classList.add('pr-root');
    let pj = ''; try{ pj = (pjCur() || {}).name || ''; }catch(e){} if(!pj){ try{ pj = (document.getElementById('brandProject') || {}).textContent || ''; }catch(e){} }
    const hd = document.createElement('div'); hd.className = 'pr-lh';
    hd.innerHTML = '<div><b>' + esc(title || 'گزارش') + '</b><small>' + esc([pj, sub].filter(Boolean).join(' · ')) + '</small></div>'
      + '<span>تاریخ چاپ ' + esc(toFa(todayShamsi())) + '<br>' + esc(activeUserName() || '') + '</span>';
    root.insertBefore(hd, root.firstChild);
    de.classList.add('pr-live');
    const old = document.title; document.title = [title, pj].filter(Boolean).join(' - ');
    const done = () => { de.classList.remove('pr-live'); root.classList.remove('pr-root'); path.forEach(e => e.classList.remove('pr-path')); hd.parentNode && hd.parentNode.removeChild(hd); document.title = old; };
    window.addEventListener('afterprint', done, {once: true});
    setTimeout(() => { try{ window.print(); }catch(e){ done(); } }, 60);
  };
  /* چاپ و PDF در آیفون/آیپد
     iOS در حالت «برنامهٔ صفحهٔ اصلی» window.print() را بی‌صدا نادیده می‌گیرد و در Safari هم دکمه‌هایی که بعد از کار ناهمگام چاپ می‌کنند گاهی کار نمی‌کنند.
     در iOS همهٔ چاپ‌ها (همان #printArea یا چاپ زندهٔ prLive) به یک «پیش‌نمایش چاپ» می‌روند: نسخهٔ چاپی با همان قالب چاپ در یک قاب A4 ساخته می‌شود،
     از آن PDF واقعی درست می‌شود (صفحه‌به‌صفحه، بدون بریدن سطرها) و با برگهٔ اشتراک iOS باز می‌شود — که «چاپ»، «ذخیره در Files» و ارسال دارد.
     در Safari (نه حالت برنامه) دکمهٔ «چاپ مستقیم» هم هست. */
  (function(){
    const ua = navigator.userAgent || '';
    const IOS = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1);
    const FORCE = /[?&]iosprint=1/.test(location.search);
    if(!IOS && !FORCE) return;
    const STANDALONE = (function(){ try{ return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; }catch(e){ return false; } })() || /[?&]iosprint=1/.test(location.search) && /[?&]sa=1/.test(location.search);
    const native = window.print.bind(window);
    const PI = {
      share:icon('export'),
      print:icon('printer'),
      x:icon('x')
    };
    /* قالب چاپ: قاعده‌های @media print باز می‌شوند، قاعده‌های فقط-صفحه‌نمایش کنار می‌روند */
    let cssCache = null;
    const collectCss = () => {
      if(cssCache) return cssCache;
      const out = [];
      const walk = rules => { for(const r of rules){
        if(r.type === 4 /* MEDIA */){ const m = String((r.media && r.media.mediaText) || '').toLowerCase();
          if(/\bprint\b/.test(m) && !/not\s+print/.test(m)){ walk(r.cssRules); continue; }
          if(/\bscreen\b/.test(m)) continue;
          out.push(r.cssText); continue; }
        out.push(r.cssText); } };
      for(const sh of Array.from(document.styleSheets)){
        let rs = null; try{ rs = sh.cssRules; }catch(e){ continue; }
        if(!rs) continue;
        const mt = String((sh.media && sh.media.mediaText) || '').toLowerCase();
        if(mt && !/print|all/.test(mt)) continue;
        if(sh.ownerNode && sh.ownerNode.id === 'iosPrCss') continue;
        walk(rs);
      }
      return (cssCache = out.join('\n'));
    };
    /* محتوای چاپ همین لحظه (پیش از آنکه صدازننده پاکش کند) */
    const capture = () => {
      const de = document.documentElement;
      const fixCanvas = (src, dst) => { const a = src.querySelectorAll('canvas'), b = dst.querySelectorAll('canvas');
        a.forEach((cv, i) => { const t = b[i]; if(!t) return; try{ const im = document.createElement('img'); im.src = cv.toDataURL('image/png'); im.style.cssText = 'width:' + (cv.clientWidth || cv.width) + 'px;max-width:100%;height:auto;'; t.replaceWith(im); }catch(e){} }); };
      const fixInputs = (src, dst) => { const a = src.querySelectorAll('input,textarea,select'), b = dst.querySelectorAll('input,textarea,select');
        a.forEach((x, i) => { const t = b[i]; if(!t) return; try{ if(x.type === 'checkbox' || x.type === 'radio'){ if(x.checked) t.setAttribute('checked', ''); else t.removeAttribute('checked'); } else if(x.tagName === 'SELECT'){ const o = t.options[x.selectedIndex]; if(o) o.setAttribute('selected', ''); } else if(x.tagName === 'TEXTAREA') t.textContent = x.value; else t.setAttribute('value', x.value); }catch(e){} }); };
      if(de.classList.contains('pr-live')){
        const root = document.querySelector('.pr-root'); if(!root) return null;
        const chain = []; for(let e = root.parentElement; e && e !== document.body; e = e.parentElement) chain.unshift(e);
        let top = null, cur = null;
        chain.forEach(a => { const c = a.cloneNode(false); c.removeAttribute('hidden'); c.classList.add('pr-path'); if(cur) cur.appendChild(c); else top = c; cur = c; });
        const rc = root.cloneNode(true); fixCanvas(root, rc); fixInputs(root, rc);
        if(cur) cur.appendChild(rc); else top = rc;
        return {html: top.outerHTML, live: true, title: document.title};
      }
      const a = document.getElementById('printArea'); if(!a || !a.innerHTML.trim()) return null;
      const c = a.cloneNode(true); fixCanvas(a, c); fixInputs(a, c);
      return {html: '<div id="printArea" class="' + a.className + '">' + c.innerHTML + '</div>', live: false, title: document.title, raw: a.innerHTML};
    };
    const PAD = 42;   /* حاشیهٔ صفحه ≈ ۱۱ میلی‌متر */
    const docHtml = (cap, W) => '<!doctype html><html lang="fa" dir="rtl"' + (cap.live ? ' class="pr-live"' : '') + '><head><meta charset="utf-8"><base href="' + esc(location.href.split('#')[0]) + '">'
      + '<style>@font-face{font-family:"Vazirmatn";src:url(' + new URL('lib/fonts/vazirmatn-33.0.3-wght.woff2', location.href).href + ') format("woff2");font-weight:100 900;}</style>'
      + '<style>' + collectCss().replace(/<\/style/gi, '<\\/style') + '\n'
      + 'html,body{background:#fff !important;background-image:none !important;margin:0 !important;width:' + W + 'px !important;min-height:0 !important;height:auto !important;overflow:visible !important;color:#000;}'
      + 'body{padding:' + PAD + 'px !important;box-sizing:border-box !important;font-family:Vazirmatn,sans-serif;}'
      + 'html::before,body::before,html::after,body::after{display:none !important;}'
      /* فاصلهٔ حروف صفر: html2canvas در غیر این صورت متن را حرف‌به‌حرف می‌کشد و حروف فارسی از هم جدا می‌شوند */
      + '*,*::before,*::after{letter-spacing:normal !important;word-spacing:normal !important;}'
      /* قاب کاری html2canvas نباید با قاعده‌های چاپ پنهان شود (وگرنه همه‌چیز بی‌اندازه می‌شود و PDF ساخته نمی‌شود) */
      + ['iframe.html2canvas-container', 'div:not([id]):not([class])'].map(x => 'html body > ' + x + ':not(#z)'.repeat(14)).join(', ') + '{display:block !important;}'
      + (cap.live ? '' : '#printArea{display:block !important;}')
      + '</style></head><body>' + iconSprite(cap.html) + cap.html + '</body></html>';
    /* نشان‌های همین سند: در قاب چاپ، نمادها کنار متن گذاشته می‌شوند */
    const iconSprite = h => { const N = new Set(Array.from(h.matchAll(/#(i-[a-z0-9-]+)"/g), m => m[1])), L = Array.from(N, n => (document.getElementById(n) || {}).outerHTML || '');
      return N.size ? '<svg id="pmIcons" width="0" height="0" style="position:absolute">' + L.join('') + '</svg>' : ''; };
    /* html2canvas هر svg را جدا می‌کشد (بی نماد و بی css): شکل و رنگ نشان داخل خودش نوشته می‌شود */
    const flatIcons = d => { const w = d.defaultView, L = Array.from(d.querySelectorAll('svg.i2')).map(sv => [sv, d.getElementById((sv.querySelector('use') ? sv.querySelector('use').getAttribute('href') : '').slice(1))]).filter(x => x[1]);
      L.forEach(([sv, sy]) => { sv.setAttribute('viewBox', sy.getAttribute('viewBox')); ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'].forEach(k => sv.setAttribute(k, sy.getAttribute(k) || 'none')); sv.innerHTML = sy.innerHTML; });
      const T = L.map(([sv]) => { const c = w.getComputedStyle(sv); return [sv, c.color,
        /* قاب رنگی نشان به یک لایهٔ جدا می‌رود؛ حاشیهٔ داخلی svg در تصویر جدا دوباره حساب می‌شد و نشان جابه‌جا درمی‌آمد */
        parseFloat(c.paddingTop) ? ['width', 'height', 'padding', 'border-radius', 'background-image', 'box-shadow'].map(k => k + ':' + toRgba(c.getPropertyValue(k))).join(';') : '']; });
      T.forEach(([sv, c, box]) => { ['fill', 'stroke'].forEach(k => { if(sv.getAttribute(k) === 'currentColor') sv.setAttribute(k, toRgba(c)); });
        if(box){ const t = d.createElement('span'); t.style.cssText = 'display:block;flex:none;box-sizing:border-box;' + box; sv.replaceWith(t); t.append(sv); sv.style.cssText = 'display:block;width:100%;height:100%;padding:0'; } }); };
    const loadLib = src => new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = () => no(new Error('کتابخانهٔ PDF بارگذاری نشد')); document.head.appendChild(sc); });
    let libs = null;
    const needLibs = () => libs || (libs = (window.jspdf ? Promise.resolve() : loadLib('lib/jspdf-2.5.1.umd.min.js')).catch(e => { libs = null; throw e; }));
    /* html2canvas باید داخل خود قاب اجرا شود (بیرون از قاب، بررسی نوع عنصرها میان دو پنجره شکست می‌خورد و بوم خالی می‌ساخت) */
    const frLib = fr => new Promise((ok, no) => { const w = fr.contentWindow, d = fr.contentDocument; if(w.html2canvas) return ok(w.html2canvas);
      const sc = d.createElement('script'); sc.src = new URL('lib/html2canvas-1.4.1.min.js', location.href).href; sc.onload = () => w.html2canvas ? ok(w.html2canvas) : no(new Error('html2canvas')); sc.onerror = () => no(new Error('کتابخانهٔ PDF بارگذاری نشد')); d.head.appendChild(sc); });
    /* برش صفحه‌ها: جایی که هیچ سطر متن، عکس یا ردیف جدولی را نصف نکند */
    const cutPoints = (d, total, PH1, PHn) => { const PH = PH1;
      const block = new Uint8Array(total + 2);
      const mark = (t, b) => { t = Math.max(0, Math.floor(t)); b = Math.min(total, Math.ceil(b)); for(let y = t + 1; y < b; y++) block[y] = 1; };
      const tw = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT); const rg = d.createRange(); let n;
      while((n = tw.nextNode())){ if(!n.nodeValue.trim()) continue; rg.selectNodeContents(n); for(const r of rg.getClientRects()) if(r.height > 0 && r.height < PH * .5) mark(r.top + d.defaultView.scrollY, r.bottom + d.defaultView.scrollY); }
      /* درون ردیف‌ها، عکس‌ها و نمودارها بریده نمی‌شود؛ مرز میان دو ردیف آزاد است */
      d.body.querySelectorAll('img,svg,canvas,tr,.pr-sign,.pr-avoid').forEach(e => { const r = e.getBoundingClientRect(); if(r.height > 2 && r.height < PH * .6) mark(r.top + d.defaultView.scrollY + 1, r.bottom + d.defaultView.scrollY - 1); });
      const cuts = [0]; let y0 = 0;
      while(total - y0 > (cuts.length > 1 ? PHn : PH1)){
        const ph = cuts.length > 1 ? PHn : PH1;
        let y = y0 + ph, best = -1;
        for(let k = y; k > y0 + ph * .55; k--) if(!block[k]){ best = k; break; }
        if(best < 0) best = y;
        cuts.push(best); y0 = best;
      }
      cuts.push(total);
      return cuts;
    };
    /* html2canvas رنگ‌های color-mix (که مرورگر color(srgb …) گزارش می‌کند) را نمی‌شناسد؛ پیش از ترسیم در نسخهٔ کپی به rgba برمی‌گردند */
    const CC = new Map(); let cctx = null;
    const colorRgba = c => { if(CC.has(c)) return CC.get(c); let out = 'rgba(0,0,0,0)';
      try{ if(!cctx){ const cv = document.createElement('canvas'); cv.width = cv.height = 1; cctx = cv.getContext('2d', {willReadFrequently: true}); }
        cctx.clearRect(0, 0, 1, 1); cctx.fillStyle = '#000'; cctx.fillStyle = c; cctx.fillRect(0, 0, 1, 1); const d = cctx.getImageData(0, 0, 1, 1).data;
        out = 'rgba(' + d[0] + ',' + d[1] + ',' + d[2] + ',' + Math.round(d[3] / 255 * 1000) / 1000 + ')'; }catch(e){}
      CC.set(c, out); return out; };
    /* تابع رنگ با پرانتز تودرتو هم (مثل color(srgb …) یا oklab(… / calc(…))) */
    const BAD = /(?:color|oklch|oklab|lab|lch|color-mix)\(/;
    const toRgba = v => { let s0 = String(v), out = '', k = 0;
      const re = /(?:color-mix|color|oklch|oklab|lab|lch)\(/g; let m;
      while((m = re.exec(s0))){ let dep = 0, e = m.index; for(; e < s0.length; e++){ if(s0[e] === '(') dep++; else if(s0[e] === ')'){ dep--; if(!dep) break; } }
        out += s0.slice(k, m.index) + colorRgba(s0.slice(m.index, e + 1)); k = e + 1; re.lastIndex = k; }
      return out + s0.slice(k); };
    let CPROPS = null;
    const fixColors = (cd, sel) => { const w = cd.defaultView; const list = sel ? Array.from(cd.querySelectorAll(sel)) : [cd.documentElement, cd.body].concat(Array.from(cd.body.querySelectorAll('*')));
      if(!CPROPS){ const cs0 = w.getComputedStyle(cd.body); CPROPS = []; for(let n = 0; n < cs0.length; n++){ const pr = cs0[n]; if(/color|background|shadow|border|outline|fill|stroke|decoration|caret|column-rule|mask|filter/.test(pr) && !/width|style|radius|image-(?:slice|width|outset|repeat)|collapse|spacing|clip|origin|repeat|size|position|attachment|blend|mode/.test(pr)) CPROPS.push(pr); } }
      /* اول همه خوانده می‌شود، بعد یک‌جا نوشته می‌شود (خواندن و نوشتن یکی‌درمیان هر بار کل سبک‌ها را از نو حساب می‌کرد) */
      const todo = [];
      list.forEach(el => { let cs; try{ cs = w.getComputedStyle(el); }catch(e){ return; } if(cs.display === 'none') return;
        for(let n = 0; n < CPROPS.length; n++){ const pr = CPROPS[n]; const v = cs.getPropertyValue(pr); if(v && BAD.test(v)) todo.push([el, pr, v]); }
        /* آیکن‌هایی که با mask کشیده می‌شوند (html2canvas mask ندارد و مربع خاکستری می‌کشید) */
        /* زمینهٔ رنگ‌به‌رنگ روی چیزی که اندازه ندارد، html2canvas را از کار می‌اندازد */
        if(!sel && /gradient/.test(cs.backgroundImage) && !(el.offsetWidth || el.getBoundingClientRect().width)) todo.push([el, 'background-image', 'none']);
        const mk = cs.getPropertyValue('-webkit-mask-image') || cs.getPropertyValue('mask-image'); if(mk && mk !== 'none') todo.push([el, 'visibility', 'hidden']); });
      todo.forEach(([el, pr, v]) => { try{ el.style.setProperty(pr, pr === 'visibility' ? v : toRgba(v), 'important'); }catch(e){} }); };
    async function makePdf(fr, W, land, prog){
      await needLibs(); const h2c = await frLib(fr);
      const d = fr.contentDocument; try{ await d.fonts.ready; }catch(e){}
      try{ flatIcons(d); fixColors(d); }catch(e){}
      const PH = Math.round(W * (land ? 210 / 297 : 297 / 210));
      const total = Math.ceil(d.documentElement.scrollHeight);
      /* حاشیهٔ بالا و پایین هر صفحه (body فقط یک حاشیهٔ بالا دارد) */
      const cuts = cutPoints(d, total, PH - PAD, PH - PAD * 2);
      const {jsPDF} = window.jspdf;
      const pdf = new jsPDF({orientation: land ? 'l' : 'p', unit: 'pt', format: 'a4', compress: true});
      const pw = pdf.internal.pageSize.getWidth();
      const k = pw / W, SC = 2;
      /* چند صفحه با یک ترسیم (هر بوم زیر سقف ~۱۵ میلیون پیکسل آیفون)، بعد برش به صفحه‌ها */
      const maxH = Math.floor(15e6 / (W * SC * SC));
      const segs = []; for(let i = 0; i < cuts.length - 1; i++) if(cuts[i + 1] - cuts[i] >= 4) segs.push([cuts[i], cuts[i + 1]]);
      const chunks = []; segs.forEach(sg => { const c = chunks[chunks.length - 1]; if(c && sg[1] - c[0][0] <= maxH) c.push(sg); else chunks.push([sg]); });
      const dw = d.defaultView;
      const opts = {scale: SC, backgroundColor: '#ffffff', x: 0, width: W, windowWidth: W, windowHeight: Math.max(PH, total), scrollX: 0, scrollY: 0, useCORS: true, logging: false,
        /* بخش‌های پنهان (زبانه‌های غیرفعال، کشوی بسته و…) اصلاً کپی نمی‌شوند */
        ignoreElements: el => { try{ return el.nodeType === 1 && !/^(HTML|HEAD|BODY|STYLE|LINK|META|TITLE|BASE|SCRIPT)$/.test(el.tagName) && !!el.closest('body') && (el.checkVisibility ? !el.checkVisibility() : dw.getComputedStyle(el).display === 'none'); }catch(e){ return false; } },
        onclone: cd => { try{ fixColors(cd, '[class*="___html2canvas___pseudoelement"]'); }catch(e){} }};
      let pg = 0;
      for(const ch of chunks){
        const y0 = ch[0][0], y1 = ch[ch.length - 1][1];
        const big = await h2c(d.body, Object.assign({}, opts, {y: y0, height: y1 - y0}));
        for(const [a, b] of ch){
          const cv = document.createElement('canvas'); cv.width = big.width; cv.height = Math.round((b - a) * SC);
          const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
          cx.drawImage(big, 0, Math.round((a - y0) * SC), big.width, cv.height, 0, 0, cv.width, cv.height);
          if(pg) pdf.addPage();
          pdf.addImage(cv.toDataURL('image/jpeg', .92), 'JPEG', 0, pg ? PAD * k : 0, pw, (b - a) * k, undefined, 'FAST');
          pg++; if(prog) prog(pg, segs.length);
          cv.width = cv.height = 0;
        }
        big.width = big.height = 0;
        await new Promise(r => setTimeout(r, 0));
      }
      return pdf.output('blob');
    }
    const fileName = t => String(t || 'گزارش').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim().slice(0, 90) + '.pdf';
    async function sharePdf(blob, title){
      const name = fileName(title);
      const f = new File([blob], name, {type: 'application/pdf'});
      try{ if(navigator.canShare && navigator.canShare({files: [f]})){ await navigator.share({files: [f], title: name.replace(/\.pdf$/, '')}); return 'shared'; } }
      catch(e){ if(e && e.name === 'AbortError') return 'cancel'; }
      const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 120000);
      return 'download';
    }
    const ensureCss = () => { if(document.getElementById('iosPrCss')) return; const st = document.createElement('style'); st.id = 'iosPrCss';
      st.textContent = '#iosPr{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:color-mix(in srgb, var(--canvas, #eef0f3) 96%, #000);color:var(--ink, #15171b);font-family:Vazirmatn,sans-serif;direction:rtl;}'
        + '#iosPr .ipr-bar{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 14px 10px;background:var(--surface, #fff);border-bottom:1px solid var(--line, #e6e8ed);}'
        + '#iosPr .ipr-bar b{flex:1 1 auto;min-width:0;font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
        + '#iosPr .ipr-x{all:unset;box-sizing:border-box;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--line, #e6e8ed);background:var(--surface, #fff);cursor:pointer;flex:none;} #iosPr .ipr-x svg{width:16px;height:16px;}'
        + '#iosPr .ipr-pv{flex:1 1 auto;overflow:auto;-webkit-overflow-scrolling:touch;padding:16px 12px 24px;}'
        + '#iosPr .ipr-pg{margin:0 auto;background:#fff;box-shadow:0 2px 10px rgba(15,23,42,.14);border-radius:4px;overflow:hidden;transform-origin:top right;}'
        + '#iosPr .ipr-pg iframe{border:0;display:block;transform-origin:top right;background:#fff;}'
        + '#iosPr .ipr-act{display:flex;flex-direction:column;gap:8px;padding:12px 14px calc(env(safe-area-inset-bottom) + 12px);background:var(--surface, #fff);border-top:1px solid var(--line, #e6e8ed);}'
        + '#iosPr .ipr-st{font-size:12px;color:var(--muted, #5f636b);text-align:center;min-height:18px;}'
        + '#iosPr .ipr-btns{display:flex;gap:8px;}'
        + '#iosPr .ipr-b{all:unset;box-sizing:border-box;flex:1 1 0;height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:14.5px;font-weight:800;cursor:pointer;border:1px solid var(--line, #e6e8ed);background:var(--surface, #fff);color:var(--ink, #15171b);}'
        + '#iosPr .ipr-b.pri{background:var(--ink, #15171b);color:var(--surface, #fff);border-color:transparent;}'
        + '#iosPr .ipr-b[disabled]{opacity:.45;pointer-events:none;} #iosPr .ipr-b svg{width:18px;height:18px;}'
        + '#iosPr .ipr-bar .ipr-sp{width:16px;height:16px;border-radius:50%;border:2px solid var(--line, #e6e8ed);border-top-color:var(--ink, #15171b);animation:iprSp .8s linear infinite;flex:none;}'
        + '@keyframes iprSp{to{transform:rotate(360deg)}}'
        + '@media print{#iosPr{display:none !important;}}';
      document.head.appendChild(st); };
    let open = null;
    function close(){ if(!open) return; const o = open; open = null; try{ o.el.remove(); }catch(e){} document.body.style.overflow = o.ov || '';
      /* صدازننده‌ها پاک‌سازی (برگرداندن عنوان، خالی‌کردن #printArea، برداشتن حالت چاپ زنده) را با afterprint انجام می‌دهند */
      if(!o.nativeDone) try{ window.dispatchEvent(new Event('afterprint')); }catch(e){} }
    /* برگهٔ پیش‌نمایش: یا محتوای چاپ (cap) یا یک PDF آماده (blob) */
    function sheet(opt){
      ensureCss(); if(open) close();
      const el = document.createElement('div'); el.id = 'iosPr'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'پیش‌نمایش چاپ');
      const title = opt.title || 'گزارش';
      el.innerHTML = '<div class="ipr-bar"><button type="button" class="ipr-x" data-iprx aria-label="بستن">' + PI.x + '</button><b>' + esc(title) + '</b><i class="ipr-sp"></i></div>'
        + '<div class="ipr-pv"></div>'
        + '<div class="ipr-act"><div class="ipr-st">در حال آماده‌سازی…</div><div class="ipr-btns">'
        +   '<button type="button" class="ipr-b pri" data-iprs disabled>' + PI.share + '<span>چاپ یا ذخیرهٔ PDF</span></button>'
        +   (!STANDALONE && opt.cap ? '<button type="button" class="ipr-b" data-iprn>' + PI.print + '<span>چاپ مستقیم</span></button>' : '')
        + '</div></div>';
      document.body.appendChild(el);
      const o = {el, ov: document.body.style.overflow, cap: opt.cap, blob: opt.blob || null, title, nativeDone: false};
      open = o; document.body.style.overflow = 'hidden';
      const st = el.querySelector('.ipr-st'), sb = el.querySelector('[data-iprs]'), sp = el.querySelector('.ipr-sp');
      const ready = msg => { sb.disabled = false; if(sp) sp.remove(); st.textContent = msg || 'آماده است — «چاپ یا ذخیرهٔ PDF» برگهٔ اشتراک آیفون را باز می‌کند (چاپ، ذخیره در Files، ارسال).'; };
      const fail = e => { if(sp) sp.remove(); st.textContent = 'ساخت PDF نشد: ' + (e && e.message || e) + (STANDALONE ? '' : ' — از «چاپ مستقیم» استفاده کنید.'); };
      el.addEventListener('click', async ev => {
        if(ev.target.closest('[data-iprx]')){ close(); return; }
        if(ev.target.closest('[data-iprs]')){ if(!o.blob) return; const r = await sharePdf(o.blob, title); if(r === 'download') st.textContent = 'فایل PDF دانلود شد.'; return; }
        if(ev.target.closest('[data-iprn]')){
          /* چاپ مستقیم Safari: اگر صدازننده #printArea را خالی کرده، همان محتوای گرفته‌شده برمی‌گردد */
          const c = o.cap; let refill = false;
          if(c && !c.live){ const a = document.getElementById('printArea'); if(a && !a.innerHTML.trim() && c.raw){ a.innerHTML = c.raw; refill = true; } }
          const after = () => { o.nativeDone = true; if(refill){ const a = document.getElementById('printArea'); if(a) a.innerHTML = ''; } };
          window.addEventListener('afterprint', after, {once: true});
          try{ native(); }catch(e){}
          return;
        }
      });
      if(o.blob){
        el.querySelector('.ipr-pv').innerHTML = '<div style="display:grid;place-items:center;height:100%;text-align:center;color:var(--muted,#5f636b);font-size:13px;line-height:2">' + PI.print.replace('<svg ', '<svg style="width:46px;height:46px;opacity:.5;display:block;margin:0 auto 8px" ') + 'فایل PDF آماده است.</div>';
        ready();
        return o;
      }
      const cap = opt.cap;
      const land = /class="[^"]*\b(adm-xp|mat-form)\b/.test(cap.html) || /\blandscape\b/.test(cap.html.slice(0, 400));
      const W = land ? 1123 : 794;
      const pv = el.querySelector('.ipr-pv');
      const pg = document.createElement('div'); pg.className = 'ipr-pg';
      const fr = document.createElement('iframe'); fr.setAttribute('title', 'پیش‌نمایش'); fr.style.width = W + 'px'; fr.style.height = '1123px';
      pg.appendChild(fr); pv.appendChild(pg);
      const fit = () => { if(!fr.contentDocument || !fr.contentDocument.documentElement) return; const H = Math.max(200, fr.contentDocument.documentElement.scrollHeight);
        const s = Math.min(1, (pv.clientWidth - 24) / W); fr.style.height = H + 'px'; fr.style.transform = 'scale(' + s + ')';
        pg.style.width = Math.round(W * s) + 'px'; pg.style.height = Math.round(H * s) + 'px'; };
      fr.onload = async () => {
        try{ const d = fr.contentDocument; try{ await Promise.race([d.fonts.ready, new Promise(r => setTimeout(r, 2500))]); }catch(e){}
          const imgs = Array.from(d.images).filter(i => !i.complete); await Promise.race([Promise.all(imgs.map(i => new Promise(r => { i.onload = i.onerror = r; }))), new Promise(r => setTimeout(r, 4000))]);
          fit(); if(open !== o) return;
          st.textContent = 'در حال ساخت PDF…';
          o.blob = await makePdf(fr, W, land, (i, n) => { if(open === o) st.textContent = 'در حال ساخت PDF — صفحهٔ ' + toFa(i) + ' از ' + toFa(n); });
          if(open !== o) return;
          ready();
        }catch(e){ fail(e); }
      };
      fr.srcdoc = docHtml(cap, W);
      window.addEventListener('resize', fit);
      return o;
    }
    window.print = function(){
      let cap = null; try{ cap = capture(); }catch(e){}
      if(!cap){ try{ native(); }catch(e){} return; }
      sheet({cap, title: cap.title});
    };
    /* PDF آماده (پیوست‌ها): برگهٔ اشتراک با یک لمس تازه (iOS پس از دانلود ناهمگام اجازهٔ بازکردن پنجره نمی‌دهد) */
    window.iosPdfSheet = (blob, title) => { sheet({blob, title}); };
    window.__iosPrint = {sheet, makePdf, capture, cutPoints, STANDALONE};
  })();
  /* پیش‌نمایش فایل: عکس و سند آفیس از روی خود پنجره؛ PDF مستقیم با چاپگر مرورگر (روی گوشی در برگهٔ تازه) */
  /* بخش «گزارش‌ها»: یک دکمهٔ «چاپ» ثابت برای همهٔ گزارش‌ها (همانی که روی صفحه است) */
  (function(){
    const put = () => { const vb = document.querySelector('#panelView .viewbar'); if(!vb || document.getElementById('vbPrint')) return !!vb;
      const b = document.createElement('button'); b.type = 'button'; b.id = 'vbPrint'; b.className = 'vb-print'; b.title = 'چاپ یا PDF همین گزارش';
      b.innerHTML = PR_IC + '<span>چاپ / PDF</span>'; vb.appendChild(b); return true; };
    if(!put()) document.addEventListener('DOMContentLoaded', put, {once: true});
    document.addEventListener('click', async e => {
      const pb = e.target.closest && e.target.closest('#vbPrint'); if(!pb || pb.disabled) return;
      /* گزارش هنوز در راه است: تا رسیدنش صبر می‌شود، وگرنه فایل خالی ساخته می‌شد */
      if(loadBtn.disabled){ pb.disabled = true; try{ for(let i = 0; i < 300 && loadBtn.disabled; i++) await new Promise(r => setTimeout(r, 100)); }finally{ pb.disabled = false; } if(loadBtn.disabled) return; }
      const k = document.querySelector('#viewKindCaps [data-kind].on, #viewKindCaps [data-kind][aria-selected="true"]');
      const t = k ? (k.querySelector('b') || k).textContent.trim().split('\n')[0] : 'گزارش';
      const rg = document.querySelector('#rangeCaps .on'); const rv = document.getElementById('reportView');
      window.prLive(rv, 'گزارش ' + t, rg && rg.offsetParent ? rg.textContent.trim() : '');
    });
  })();
  async function fvPrint(btn){
    const S = fvS, a = S && S.L[S.i]; if(!a) return;
    const k = ATT_KIND(a.ext), m = fvModal();
    if(k !== 'pdf'){ window.prLive(m.querySelector('.fv-body'), a.name, S.title || ''); return; }
    btn.disabled = true;
    try{
      const blob = a.src === 's3' ? await s3Blob(a) : await fetch(attachDownloadUrl(a)).then(r => { if(!r.ok) throw new Error('fetch'); return r.blob(); });
      const url = URL.createObjectURL(blob.type === 'application/pdf' ? blob : new Blob([blob], {type: 'application/pdf'}));
      const touch = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
      if(window.iosPdfSheet){ URL.revokeObjectURL(url); window.iosPdfSheet(blob.type === 'application/pdf' ? blob : new Blob([blob], {type: 'application/pdf'}), String(a.name || 'سند').replace(/\.pdf$/i, '')); }
      else if(touch){ window.open(url, '_blank'); setTimeout(() => URL.revokeObjectURL(url), 60000); }
      else{
        let fr = document.getElementById('prFrame'); if(fr) fr.parentNode.removeChild(fr);
        fr = document.createElement('iframe'); fr.id = 'prFrame'; fr.style.cssText = 'position:fixed;left:-9999px;top:0;width:10px;height:10px;border:0;';
        fr.onload = () => { setTimeout(() => { try{ fr.contentWindow.focus(); fr.contentWindow.print(); }catch(e){ window.open(url, '_blank'); } }, 300); };
        fr.src = url; document.body.appendChild(fr);
        setTimeout(() => URL.revokeObjectURL(url), 120000);
      }
    }catch(err){ try{ window.open(a.url || attachDownloadUrl(a), '_blank'); }catch(e){} }
    btn.disabled = false;
  }
  function fvGo(d){ if(!fvS || fvS.L.length < 2) return; fvS.i = (fvS.i + d + fvS.L.length) % fvS.L.length; fvPaint(); }
  function fvClose(){ const m = document.getElementById('fvModal'); if(m){ m.hidden = true; m.querySelector('.fv').innerHTML = ''; } fvS = null; document.body.classList.remove('fv-open'); }
  /* ۸۸۱: شناسنامهٔ عکس در نمایشگر (گالری پیشرفت و هر فهرستی که data-fvmeta دارد):
     محل (طبقه › فضا › محل جزء)، تاریخ، فعالیت، توضیح، ثبت‌کننده و پیمانکار */
  window.fvMeta = window.fvMeta || {};
  const FVI_I = {
    d: icon('calendar-blank'),
    fl: icon('floors'),
    s: icon('text-align-right')};
  function fvInfoHtml(M){
    const av = nm => { try{ return avatarHtml(nm, 'sm', true); }catch(e){ return ''; } };
    let dl = ''; try{ dl = M.d ? (faDateLong(M.d) || toFa(M.d)) : ''; }catch(e){ dl = M.d ? toFa(M.d) : ''; }
    const ppl = [[M.by, 'ثبت‌کننده'], [M.ctr, 'پیمانکار']].filter(x => x[0]);
    const txt = [[M.loc ? M.act : '', 'فعالیت'], [M.note, 'توضیح']].filter(x => x[0]);
    return '<aside class="fv-info" aria-label="مشخصات عکس">'
      + '<div class="fvi-h">' + (M.src ? '<small>' + esc(M.src) + (M.ty === 'رندر' ? ' · رندر' : '') + '</small>' : '') + '<b>' + esc(M.loc || M.act || 'عکس') + '</b></div>'
      + '<div class="fvi-m">' + (M.fl ? '<span>' + FVI_I.fl + esc(M.fl) + '</span>' : '') + (dl ? '<span>' + FVI_I.d + esc(dl) + '</span>' : '') + '</div>'
      + txt.map(([v, l]) => '<div class="fvi-t"><u>' + l + '</u><p>' + esc(v) + '</p></div>').join('')
      + (ppl.length ? '<div class="fvi-pp">' + ppl.map(([v, l]) => '<div class="fvi-p">' + av(v) + '<span><u>' + l + '</u><b>' + esc(v) + '</b></span></div>').join('') + '</div>' : '')
      + '</aside>';
  }
  function fvPaint(){
    const m = fvModal(), S = fvS, a = S.L[S.i], k = ATT_KIND(a.ext), n = S.L.length, M = S.meta && S.meta[S.i];
    const pv = a.src === 's3' ? (k === 'img' ? 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' : 'about:blank') : fvPreviewUrl(a);
    let body;
    if(k === 'img' && a.src !== 'drive') body = '<img class="fv-img" src="' + esc(pv) + '" alt="' + esc(a.name) + '" referrerpolicy="no-referrer">';
    else if(k === 'img') body = '<img class="fv-img" src="' + esc(pv) + '" alt="' + esc(a.name) + '" referrerpolicy="no-referrer">';
    else if(k === 'vid' && a.src !== 'drive') body = '<video class="fv-vid" controls playsinline preload="metadata"' + (a.src === 's3' ? (s3Local.get(a.key) ? ' src="' + esc(s3Local.get(a.key)) + '"' : '') : ' src="' + esc(a.url) + '"') + '></video>';
    else if(k === 'pdf' && a.src !== 'drive' && fvPdfTouch()) body = '<div class="fv-pdf" dir="ltr"><div class="fv-pdfw"><div class="fv-pdfl"><i></i><i></i><i></i></div></div></div>';
    else if(/^(dwg|dxf)$/i.test(a.ext || '') && S.cadOn === a) body = '<iframe class="fv-frame fv-cad" src="cad.html?theme=' + esc(document.documentElement.dataset.theme || '') + '" title="' + esc(a.name) + '"></iframe>';
    /* نقشه: اول انتخاب — دیدن در نقشه‌خوانِ سایت یا دانلود برای اتوکد (نقشه‌های سنگین با اتوکد راحت‌ترند) */
    else if(/^(dwg|dxf)$/i.test(a.ext || '')) body = '<div class="fv-none fv-cadq"><span class="fv-big k-' + k + '">' + esc((a.ext || '').toUpperCase()) + '</span>'
      + '<b>' + esc(a.name) + '</b><small>نقشه را همین‌جا در نقشه‌خوان سایت ببینید (اندازه‌گیری، مساحت، هاشور)، یا دانلود کنید و با اتوکد باز کنید.</small>'
      + '<span class="fv-cadb"><button type="button" class="fv-dlbig" data-fvcad="1">' + UP_I.open + 'باز کردن در نقشه‌خوان</button>'
      + '<a class="fv-dlbig sec" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener">' + UP_I.dl + 'دانلود فایل</a></span></div>';
    else if(k === 'pdf' || a.src === 'drive') body = '<iframe class="fv-frame" src="' + esc(pv) + '" title="' + esc(a.name) + '" referrerpolicy="no-referrer"></iframe>';
    /* اکسل و ورد همین‌جا (بی‌سرویس بیرونی)؛ پاورپوینت و قالب‌های قدیمی با نمایشگر آنلاین آفیس، فقط با انتخاب کاربر */
    else if(/^(xlsx|xls|csv)$/i.test(a.ext || '') || /^docx$/i.test(a.ext || '')) body = '<div class="fv-office ' + (/^docx$/i.test(a.ext) ? 'fv-wd' : 'fv-xl') + '"><div class="fv-ofl"><i></i><span>در حال باز کردن ' + esc(a.name) + '…</span></div></div>';
    else if(/^(pptx?|ppsx?|doc)$/i.test(a.ext || '') && S.offOn === a) body = '<div class="fv-office fv-on"><div class="fv-ofl"><i></i><span>در حال آماده کردن نمایشگر…</span></div></div>';
    else if(/^(pptx?|ppsx?|doc)$/i.test(a.ext || '')) body = '<div class="fv-none fv-cadq"><span class="fv-big k-' + k + '">' + esc((a.ext || '').toUpperCase()) + '</span>'
      + '<b>' + esc(a.name) + '</b><small>این فایل را می‌توانید با نمایشگر آنلاین آفیس (مایکروسافت) همین‌جا ببینید؛ برای این کار نشانی فایل به سرویس مایکروسافت داده می‌شود. یا دانلود کنید و با برنامهٔ خودش باز کنید.</small>'
      + '<span class="fv-cadb"><button type="button" class="fv-dlbig" data-fvoff="1">' + UP_I.open + 'نمایش با نمایشگر آفیس</button>'
      + '<a class="fv-dlbig sec" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener">' + UP_I.dl + 'دانلود فایل</a></span></div>';
    else body = '<div class="fv-none"><span class="fv-big k-' + k + '">' + esc((a.ext || 'فایل').toUpperCase()) + '</span>'
      + '<b>' + esc(a.name) + '</b><small>پیش‌نمایش این نوع فایل در مرورگر ممکن نیست؛ دانلود کنید و با برنامهٔ خودش باز کنید.</small>'
      + '<a class="fv-dlbig" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener">' + UP_I.dl + 'دانلود فایل</a></div>';
    m.querySelector('.fv').innerHTML = '<div class="fv-head">'
      + '<button type="button" class="fv-back" data-fvx="1" aria-label="برگشت">' + UP_I.prev + '<span>برگشت</span></button>'
      + '<span class="fv-ext k-' + k + '">' + esc((a.ext || 'فایل').toUpperCase()) + '</span>'
      + '<span class="fv-t"><b title="' + esc(a.name) + '">' + esc(M && (M.loc || M.act) || a.name) + '</b><small>' + (n > 1 ? toFa(S.i + 1) + ' از ' + toFa(n) + ' · ' : '') + (a.note ? esc(a.note) + ' · ' : '') + (S.title ? esc(S.title) : (a.src === 's3' ? 'فضای ابری' : a.src === 'sb' ? 'فضای سامانه' : a.src === 'drive' ? 'گوگل درایو' : 'لینک')) + '</small></span>'
      + '<span class="fv-acts">'
      +   (n > 1 ? '<button type="button" class="fv-b fv-all" data-fvall="1" data-mxsel="1" title="دانلود همهٔ ' + toFa(n) + ' فایل">' + UP_I.dl + '<span>دانلود همه (' + toFa(n) + ')</span></button>' : '')
      +   ((k === 'img' || k === 'pdf') && a.src !== 'drive' ? '<button type="button" class="fv-b fv-mk" data-fvmk="1" data-mxsel="1" title="نشانه‌گذاری و یادداشت روی فایل">' + MK_IC.pen + '<span>نشانه‌گذاری</span><em class="fv-mkn" hidden></em></button>' : '')
      +   ((k === 'img' || k === 'pdf' || /^(xlsx|xls|csv|docx|txt)$/i.test(a.ext || '')) ? '<button type="button" class="fv-b" data-fvprint="1" title="چاپ">' + PR_IC + '<span>چاپ</span></button>' : '')
      +   '<a class="fv-b pri" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener" title="دانلود">' + UP_I.dl + '<span>دانلود</span></a>'
      /* ۸۸۲: یک دکمهٔ بستن («برگشت» اول سربرگ)؛ دانلود همه، نشانه‌گذاری، چاپ و برگهٔ تازه در «⋯» */
      +   '<a class="fv-b ic" role="button" data-mxsel="1" href="' + esc(a.url) + '" target="_blank" rel="noopener" title="باز کردن در برگهٔ تازه">' + UP_I.open + '</a>'
      + '</span></div>'
      + (M ? '<div class="fv-row">' : '') + '<div class="fv-body">' + body
      +   (n > 1 ? '<button type="button" class="fv-nav fv-nx" data-fvgo="1" aria-label="بعدی">' + UP_I.next + '</button><button type="button" class="fv-nav fv-pv" data-fvgo="-1" aria-label="قبلی">' + UP_I.prev + '</button>' : '')
      + '</div>' + (M ? fvInfoHtml(M) + '</div>' : '')
      + (n > 1 ? '<div class="fv-strip">' + S.L.map((x, i) => '<button type="button" class="fv-th k-' + ATT_KIND(x.ext) + (i === S.i ? ' on' : '') + '" data-fvi="' + i + '" title="' + esc(x.name) + '"><i' + (attThumb(x) ? ' class="has-th"' : '') + '>' + (attThumb(x) || esc((x.ext || 'فایل').toUpperCase())) + '</i><span>' + esc(x.name) + '</span></button>').join('') + '</div>' : '');
    { const fv = m.querySelector('.fv'); if(fv) fv.classList.toggle('fv-hasi', !!M); }
    const on = m.querySelector('.fv-th.on'); if(on) on.scrollIntoView({block:'nearest', inline:'center'});
    fvZoomInit(m);
    /* شمار یادداشت‌های باز روی دکمهٔ نشانه‌گذاری */
    { const mb = m.querySelector('.fv-mkn'); if(mb) (mb.__f = () => window.mkCount(a).then(c => { if(!mb.isConnected) return; const n = c.open || c.all; mb.hidden = !n; mb.textContent = toFa(n); mb.classList.toggle('all', !c.open); }))(); }
    if(m.querySelector('.fv-pdf')){ fvPdfOpen(m, a, S); return; }
    if(m.querySelector('.fv-office')){ fvOfficeOpen(m, a, S); return; }
    /* نقشهٔ DWG/DXF: فایل همین‌جا گرفته و به نقشه‌خوان داده می‌شود */
    { const fr = m.querySelector('.fv-cad'); if(fr){ const keep = S;
      /* دریافت با درصد پیشرفت برای نقشه‌خوان */
      const dlP = p => { try{ fr.contentWindow && fr.contentWindow.postMessage({cadDl: p}, location.origin); }catch(e){} };
      const get = a.src === 's3' ? s3Blob(a) : fetch(attachDownloadUrl(a)).then(async r => { if(!r.ok) throw new Error('fetch');
        const tot = +r.headers.get('content-length') || 0; if(!tot || !r.body) return r.blob();
        const rd = r.body.getReader(), parts = []; let got = 0, last = -1;
        for(;;){ const {done, value} = await rd.read(); if(done) break; parts.push(value); got += value.byteLength; const p = Math.min(99, Math.round(got / tot * 100)); if(p !== last){ last = p; dlP(p); } }
        return new Blob(parts); });
      let ready = false, buf = null;
      const go = () => { if(ready && buf && fvS === keep){ try{ fr.contentWindow.postMessage({cadFile: buf, name: a.name}, location.origin); }catch(e){} buf = null; } };
      window.addEventListener('message', function h(ev){ if(ev.source === fr.contentWindow && ev.data && ev.data.cadReady){ window.removeEventListener('message', h); ready = true;
        /* فهرست فضاهای پروژه برای «ثبت در کارت» */
        try{ const L = window.spCadLocs ? window.spCadLocs() : []; if(L.length) fr.contentWindow.postMessage({cadLocs: L}, location.origin); }catch(e){}
        go(); } });
      if(!window.__cadLinkOn){ window.__cadLinkOn = 1;
        window.addEventListener('message', async ev => { const d = ev.data || {}; if(ev.origin !== location.origin || !d.cadQt || !window.mqFromCad) return;
          const src = ev.source; try{ const n = await window.mqFromCad(d.cadQt.keys || [], d.cadQt.kind); src && src.postMessage({cadQtDone: d.cadQt.i, n}, location.origin); try{ shrToast(n ? toFa(n) + ' ردیف در داده پایهٔ متره ثبت یا به‌روز شد' : 'اندازه‌ای برای متره پیدا نشد'); }catch(e){} }
          catch(e){ src && src.postMessage({cadQtDone: d.cadQt.i, err: (e && e.message) || 'ثبت نشد'}, location.origin); } });
        window.addEventListener('message', async ev => { const d = ev.data || {}; if(ev.origin !== location.origin || !d.cadLink || !window.spCadLink) return;
          const src = ev.source;
          try{ const t = await window.spCadLink(d.cadLink); src && src.postMessage({cadLinked: d.cadLink.k, t, kind: d.cadLink.kind, i: d.cadLink.i}, location.origin); try{ shrToast('مساحت در کارت «' + t + '» ثبت شد'); }catch(e){} }
          catch(err){ let msg = ''; try{ msg = friendlyErr(err); }catch(e){ msg = String(err && err.message || err); } src && src.postMessage({cadLinkErr: 1, i: d.cadLink.i, msg}, location.origin); } }); }
      get.then(b => b.arrayBuffer()).then(x => { buf = x; go(); }).catch(() => {}); } }
    if(a.src === 's3' && k === 'vid'){
      const el = m.querySelector('.fv-vid'), keep = S;
      if(el && !el.getAttribute('src')) s3Url(a.key, a.name, false, a.slot).then(u => { if(fvS === keep && keep.L[keep.i] === a) el.src = u; })
        .catch(er => { if(fvS === keep) el.outerHTML = '<div class="fv-none"><b>' + esc(a.name) + '</b><small>' + esc(friendlyErr(er)) + '</small></div>'; });
    }
    if(a.src === 's3' && (k === 'img' || k === 'pdf')){
      const el = m.querySelector('.fv-img, .fv-frame'), keep = S;
      const pre = k === 'img' && (s3Local.get(a.key) || (a.thumb && ((s3ThumbC.get((a.slot === 2 ? 2 : 1) + ':' + a.thumb) || {}).u)));
      if(el && pre){ el.src = pre; }
      if(el){ if(!pre) el.classList.add('s3-wait');
        (k === 'pdf' ? s3Blob(a).then(f => URL.createObjectURL(f)) : s3Url(a.key, a.name, false, a.slot)).then(u => { if(fvS === keep && keep.L[keep.i] === a){ el.src = u; el.classList.remove('s3-wait'); } })
          .catch(er => { if(fvS === keep) el.outerHTML = '<div class="fv-none"><b>' + esc(a.name) + '</b><small>' + esc(friendlyErr(er)) + '</small></div>'; });
      }
    }
  }
  /* ====== PDF روی گوشی ======
     آیفون PDF داخل iframe را فقط صفحهٔ اول و بدون زوم نشان می‌دهد؛ این‌جا با pdf.js
     (کتابخانهٔ داخل سایت، lib/) همهٔ صفحه‌ها زیر هم کشیده می‌شوند، با دو انگشت یا
     دکمه‌های + و − زوم می‌شوند، دو بار زدن بزرگ/کوچک می‌کند، و شمارهٔ صفحه دیده می‌شود. */
  const fvPdfTouch = isTouchMobile;
  let pdfjsP = null;
  function pdfjsLoad(){
    if(window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if(pdfjsP) return pdfjsP;
    pdfjsP = new Promise((ok, no) => {
      const sc = document.createElement('script'); sc.src = 'lib/pdfjs-3.11.174.min.js';
      sc.onload = () => { try{ window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdfjs-3.11.174.worker.min.js'; ok(window.pdfjsLib); }catch(e){ no(e); } };
      sc.onerror = () => { pdfjsP = null; no(new Error('نمایشگر PDF بارگذاری نشد')); };
      document.head.appendChild(sc);
    });
    return pdfjsP;
  }
  /* نمایشگر اکسل (کتابخانهٔ xlsx همین سایت)، ورد (mammoth همین سایت) و پاورپوینت (نمایشگر آنلاین آفیس) */
  const fvLib = (glob, src) => window[glob] ? Promise.resolve(window[glob]) : new Promise((ok, no) => { const ex = document.querySelector('script[data-fvlib="' + glob + '"]');
    const sc = ex || document.createElement('script'); if(!ex){ sc.src = src; sc.dataset.fvlib = glob; document.head.appendChild(sc); }
    sc.addEventListener('load', () => window[glob] ? ok(window[glob]) : no(new Error('کتابخانه بارگذاری نشد'))); sc.addEventListener('error', () => { sc.remove(); no(new Error('کتابخانه بارگذاری نشد')); });
    if(window[glob]) ok(window[glob]); });
  function fvCleanHtml(html){
    const d = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
    d.querySelectorAll('script, style, iframe, object, embed, link, meta, form').forEach(x => x.remove());
    d.querySelectorAll('*').forEach(el => { Array.from(el.attributes).forEach(at => { const n = at.name.toLowerCase(), v = String(at.value || '');
      if(/^on/.test(n)) el.removeAttribute(at.name);
      else if((n === 'href' || n === 'src' || n === 'xlink:href') && !/^(https?:|data:image\/|#|mailto:)/i.test(v.trim())) el.removeAttribute(at.name); });
      if(el.tagName === 'A'){ el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer'); } });
    return d.body.firstChild.innerHTML;
  }
  async function fvOfficeOpen(m, a, keep){
    const box = m.querySelector('.fv-office'); const alive = () => fvS === keep && keep.L[keep.i] === a && box.isConnected;
    const fail = msg => { if(!alive()) return; box.innerHTML = '<div class="fv-none"><span class="fv-big">' + esc((a.ext || '').toUpperCase()) + '</span><b>باز نشد</b><small>' + esc(msg) + ' — فایل را دانلود کنید و با برنامهٔ خودش باز کنید.</small>'
      + '<a class="fv-dlbig" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener">' + UP_I.dl + 'دانلود فایل</a></div>'; };
    try{
      if(box.classList.contains('fv-on')){
        let u = a.src === 's3' ? await s3Url(a.key, a.name, false, a.slot) : String(a.url || '').split('#')[0];
        if(!/^https:/i.test(u || '')) throw new Error('این فایل نشانی عمومی ندارد');
        if(!alive()) return;
        box.innerHTML = '<iframe class="fv-frame" src="https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(u) + '" title="' + esc(a.name) + '"></iframe>'; return;
      }
      const bytes = await fvPdfBytes(a); if(!alive()) return;
      if(box.classList.contains('fv-wd')){
        const mm = await fvLib('mammoth', 'lib/mammoth-1.8.0.browser.min.js'); if(!alive()) return;
        const r = await mm.convertToHtml({arrayBuffer: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)}); if(!alive()) return;
        box.innerHTML = '<div class="fv-wdp" dir="auto">' + (fvCleanHtml(r.value || '') || '<p>این سند متنی ندارد.</p>') + '</div>'; return;
      }
      const X = await fvLib('XLSX', 'lib/xlsx-0.18.5.full.min.js'); if(!alive()) return;
      const wb = X.read(bytes, {type: 'array', cellDates: true, dense: false});
      const names = wb.SheetNames || []; if(!names.length) throw new Error('برگه‌ای در فایل نیست');
      const MAXR = 3000, MAXC = 60;
      const sheetHtml = i => { const ws = wb.Sheets[names[i]]; if(!ws || !ws['!ref']) return '<div class="fv-xe">این برگه خالی است.</div>';
        const R = X.utils.decode_range(ws['!ref']); const cut = R.e.r - R.s.r + 1 > MAXR || R.e.c - R.s.c + 1 > MAXC;
        const R2 = {s: R.s, e: {r: Math.min(R.e.r, R.s.r + MAXR - 1), c: Math.min(R.e.c, R.s.c + MAXC - 1)}};
        const ws2 = Object.assign({}, ws, {'!ref': X.utils.encode_range(R2)});
        let h = X.utils.sheet_to_html(ws2, {header: '', footer: '', editable: false});
        h = fvCleanHtml(h.replace(/^[\s\S]*?(<table[\s\S]*<\/table>)[\s\S]*$/i, '$1'));
        const colH = '<tr class="fv-xh"><th></th>' + Array.from({length: R2.e.c - R2.s.c + 1}, (_, j) => '<th>' + X.utils.encode_col(R2.s.c + j) + '</th>').join('') + '</tr>';
        let rn = R2.s.r; h = h.replace(/<table[^>]*>/i, '<table class="fv-xt">' + colH).replace(/<tr>/gi, () => '<tr><th class="fv-xr">' + (++rn) + '</th>');
        return h + (cut ? '<div class="fv-xe">فقط ' + toFa(Math.min(MAXR, R.e.r - R.s.r + 1)) + ' سطر و ' + toFa(Math.min(MAXC, R.e.c - R.s.c + 1)) + ' ستون اول نشان داده شد؛ برای همه فایل را دانلود کنید.</div>' : ''); };
      /* برگهٔ راست‌به‌چپ (پرچم خود فایل یا متن فارسی در سطرهای اول) راست‌به‌چپ نشان داده می‌شود */
      const dirOf = i => { try{ const v = ((wb.Workbook || {}).Views || [])[0]; if(v && v.RTL) return 'rtl'; const ws = wb.Sheets[names[i]]; let fa = 0, en = 0;
          Object.keys(ws).filter(k => k[0] !== '!').slice(0, 200).forEach(k => { const t = String((ws[k] || {}).v || ''); if(/[\u0600-\u06FF]/.test(t)) fa++; else if(/[A-Za-z]/.test(t)) en++; }); return fa >= en && fa ? 'rtl' : 'ltr'; }catch(e){ return 'ltr'; } };
      box.innerHTML = (names.length > 1 ? '<div class="fv-xtabs" role="tablist">' + names.map((n, i) => '<button type="button" role="tab" data-fvxs="' + i + '"' + (i ? '' : ' class="on"') + '>' + esc(n) + '</button>').join('') + '</div>' : '')
        + '<div class="fv-xw" dir="' + dirOf(0) + '">' + sheetHtml(0) + '</div>';
      box.__show = i => { box.querySelectorAll('[data-fvxs]').forEach(b => b.classList.toggle('on', +b.dataset.fvxs === i)); const w = box.querySelector('.fv-xw'); w.innerHTML = sheetHtml(i); w.dir = dirOf(i); w.scrollTop = 0; w.scrollLeft = 0; };
    }catch(err){ fail(String(err && err.message || err)); }
  }
  async function fvPdfBytes(a){
    if(a.src === 's3'){ const f = await s3Blob(a); return new Uint8Array(await f.arrayBuffer()); }
    const u = attachDownloadUrl(a) && !/^#/.test(attachDownloadUrl(a)) ? attachDownloadUrl(a) : (a.url || '').split('#')[0];
    const r = await fetch(u, {referrerPolicy: 'no-referrer'}); if(!r.ok) throw new Error('کد ' + r.status);
    return new Uint8Array(await r.arrayBuffer());
  }
  async function fvPdfOpen(m, a, keep){
    const box = m.querySelector('.fv-pdf'), wrap = box.querySelector('.fv-pdfw'), body = m.querySelector('.fv-body');
    const alive = () => fvS === keep && keep.L[keep.i] === a && box.isConnected;
    let doc;
    try{
      const [lib, bytes] = await Promise.all([pdfjsLoad(), fvPdfBytes(a)]);
      if(!alive()) return;
      doc = await lib.getDocument({data: bytes}).promise;
    }catch(er){
      if(alive()) box.outerHTML = '<div class="fv-none"><b>' + esc(a.name) + '</b><small>' + esc(friendlyErr(er)) + '</small>'
        + '<a class="fv-dlbig" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener">' + UP_I.dl + 'دانلود فایل</a></div>';
      return;
    }
    if(!alive()){ try{ doc.destroy(); }catch(e){} return; }
    const N = doc.numPages, P = [];
    for(let i = 1; i <= N; i++){ const pg = await doc.getPage(i); P.push({pg, vp: pg.getViewport({scale: 1}), el: null, cv: null, rs: 0, busy: false}); if(!alive()) return; }
    const st = {z: 1, base: 0};
    const fit = () => Math.max(200, box.clientWidth - 16);
    st.base = fit();
    wrap.innerHTML = P.map((x, i) => '<div class="fv-pg" data-pg="' + (i + 1) + '"><canvas></canvas></div>').join('');
    P.forEach((x, i) => { x.el = wrap.children[i]; x.cv = x.el.firstChild; });
    body.insertAdjacentHTML('beforeend', '<div class="fv-zm fv-pdz"><button type="button" data-pdz="-1" aria-label="کوچک‌نمایی">−</button><button type="button" data-pdz="0" class="fv-zp">۱۰۰٪</button><button type="button" data-pdz="1" aria-label="بزرگ‌نمایی">+</button></div>'
      + '<div class="fv-pgn"><b>۱</b> / ' + toFa(N) + '</div>');
    const lbl = body.querySelector('.fv-pdz .fv-zp'), pgn = body.querySelector('.fv-pgn b');
    const size = () => { P.forEach(x => { const w = st.base * st.z; x.el.style.width = w + 'px'; x.el.style.height = (w * x.vp.height / x.vp.width) + 'px'; }); wrap.style.width = (st.base * st.z + 16) + 'px'; lbl.textContent = toFa(Math.round(st.z * 100)) + '٪'; };
    const draw = async x => {
      if(x.busy) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 3), w = st.base * st.z;
      let sc = w * dpr / x.vp.width;
      const maxPx = 9e6, px = x.vp.width * x.vp.height * sc * sc; if(px > maxPx) sc *= Math.sqrt(maxPx / px);
      if(Math.abs(x.rs - sc) < 0.01) return;
      x.busy = true;
      try{
        const v = x.pg.getViewport({scale: sc}), c = document.createElement('canvas');
        c.width = Math.floor(v.width); c.height = Math.floor(v.height);
        await x.pg.render({canvasContext: c.getContext('2d'), viewport: v}).promise;
        if(!alive()) return;
        x.el.replaceChild(c, x.cv); x.cv = c; x.rs = sc;
      }catch(e){}
      finally{ x.busy = false; }
      if(alive() && near(x) && Math.abs(x.rs - curSc(x)) > 0.01) draw(x);
    };
    const curSc = x => { const dpr = Math.min(window.devicePixelRatio || 1, 3); let sc = st.base * st.z * dpr / x.vp.width; const px = x.vp.width * x.vp.height * sc * sc; if(px > 9e6) sc *= Math.sqrt(9e6 / px); return sc; };
    const near = x => { const r = x.el.getBoundingClientRect(), b = box.getBoundingClientRect(); return r.bottom > b.top - b.height && r.top < b.bottom + b.height; };
    /* فقط صفحه‌های نزدیک دید کشیده می‌شوند؛ صفحه‌های دور آزاد می‌شوند تا حافظهٔ گوشی پر نشود */
    const sweep = () => {
      if(!alive()) return;
      let cur = 1; const b = box.getBoundingClientRect(), mid = b.top + b.height / 2;
      P.forEach((x, i) => {
        const r = x.el.getBoundingClientRect();
        if(r.top <= mid) cur = i + 1;
        if(near(x)) draw(x);
        else if(x.rs && (r.bottom < b.top - b.height * 3 || r.top > b.bottom + b.height * 3)){ x.cv.width = 0; x.cv.height = 0; x.rs = 0; }
      });
      pgn.textContent = toFa(cur);
    };
    let sw = 0; box.addEventListener('scroll', () => { cancelAnimationFrame(sw); sw = requestAnimationFrame(sweep); }, {passive: true});
    const zoomTo = (z, cx, cy) => {
      z = Math.max(1, Math.min(5, z)); if(Math.abs(z - st.z) < 0.001) return;
      const b = box.getBoundingClientRect(); cx = cx == null ? b.width / 2 : cx - b.left; cy = cy == null ? b.height / 2 : cy - b.top;
      const fx = (box.scrollLeft + cx) / (st.base * st.z + 16), fy = (box.scrollTop + cy) / wrap.offsetHeight;
      st.z = z; size();
      box.scrollLeft = fx * (st.base * st.z + 16) - cx; box.scrollTop = fy * wrap.offsetHeight - cy;
      clearTimeout(st.t); st.t = setTimeout(sweep, 120);
    };
    body.querySelector('.fv-pdz').addEventListener('click', e => { const b = e.target.closest('[data-pdz]'); if(!b) return; e.stopPropagation(); const d = +b.dataset.pdz; zoomTo(d === 0 ? 1 : st.z * (d > 0 ? 1.4 : 1 / 1.4)); });
    /* دو انگشت: هنگام حرکت فقط بزرگ‌نمایی CSS (روان)، در پایان با کیفیت تازه کشیده می‌شود */
    let pin = null, lastTap = 0;
    box.addEventListener('touchstart', e => {
      if(e.touches.length === 2){ const [t1, t2] = e.touches; pin = {d: Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY), cx: (t1.clientX + t2.clientX) / 2, cy: (t1.clientY + t2.clientY) / 2, r: 1};
        const b = box.getBoundingClientRect(); wrap.style.transformOrigin = (box.scrollLeft + pin.cx - b.left) + 'px ' + (box.scrollTop + pin.cy - b.top) + 'px'; }
      else if(e.touches.length === 1){ const now = Date.now(); if(now - lastTap < 300){ const t = e.touches[0]; zoomTo(st.z > 1.2 ? 1 : 2.5, t.clientX, t.clientY); lastTap = 0; } else lastTap = now; }
    }, {passive: true});
    box.addEventListener('touchmove', e => {
      if(!pin || e.touches.length !== 2) return;
      e.preventDefault();
      const [t1, t2] = e.touches; pin.r = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY) / pin.d;
      const r = Math.max(1 / st.z, Math.min(5 / st.z, pin.r)); wrap.style.transform = 'scale(' + r + ')';
    }, {passive: false});
    box.addEventListener('touchend', e => {
      if(!pin || e.touches.length) return;
      const p0 = pin; pin = null; wrap.style.transform = ''; zoomTo(st.z * p0.r, p0.cx, p0.cy);
    }, {passive: true});
    window.addEventListener('resize', () => { if(!alive()) return; st.base = fit(); size(); sweep(); });
    size(); sweep();
  }
  /* بزرگ‌نمایی عکس: دو انگشت (pinch)، دو بار زدن، چرخ ماوس و دکمه‌های + و −؛
     وقتی بزرگ است با کشیدن جابه‌جا می‌شود و ورق زدن غیرفعال است */
  let fvZ = {s:1, x:0, y:0, multi:false};
  function fvZoomInit(m){
    fvZ = {s:1, x:0, y:0, multi:false};
    const body = m.querySelector('.fv-body'), img = body && body.querySelector('.fv-img');
    const old = body && body.querySelector('.fv-zm'); if(old) old.remove();
    if(!img) return;
    body.insertAdjacentHTML('beforeend', '<div class="fv-zm"><button type="button" data-fvz="-1" aria-label="کوچک‌نمایی">−</button>'
      + '<button type="button" data-fvz="0" class="fv-zp" aria-label="اندازهٔ اصلی">۱۰۰٪</button><button type="button" data-fvz="1" aria-label="بزرگ‌نمایی">+</button></div>');
    const lbl = body.querySelector('.fv-zp');
    const clamp = () => {
      fvZ.s = Math.max(1, Math.min(6, fvZ.s));
      if(fvZ.s <= 1.001){ fvZ.s = 1; fvZ.x = 0; fvZ.y = 0; }
      const r = body.getBoundingClientRect(), w = img.offsetWidth * fvZ.s, h = img.offsetHeight * fvZ.s;
      const mx = Math.max(0, (w - r.width) / 2), my = Math.max(0, (h - r.height) / 2);
      fvZ.x = Math.max(-mx, Math.min(mx, fvZ.x)); fvZ.y = Math.max(-my, Math.min(my, fvZ.y));
    };
    const apply = (anim) => {
      clamp();
      img.style.transition = anim ? 'transform .18s ease' : 'none';
      img.style.transform = 'translate(' + fvZ.x + 'px,' + fvZ.y + 'px) scale(' + fvZ.s + ')';
      body.classList.toggle('zoomed', fvZ.s > 1);
      lbl.textContent = toFa(Math.round(fvZ.s * 100)) + '٪';
    };
    /* بزرگ‌نمایی حول یک نقطه (مختصات صفحه) */
    const zoomAt = (ns, cx, cy, anim) => {
      const r = body.getBoundingClientRect();
      const ox = cx - (r.left + r.width / 2), oy = cy - (r.top + r.height / 2);
      const k = ns / fvZ.s;
      fvZ.x = ox - (ox - fvZ.x) * k; fvZ.y = oy - (oy - fvZ.y) * k; fvZ.s = ns;
      apply(anim);
    };
    body.querySelector('.fv-zm').addEventListener('click', e => {
      const b = e.target.closest('[data-fvz]'); if(!b) return;
      e.stopPropagation();
      const r = body.getBoundingClientRect(), d = +b.dataset.fvz;
      if(!d){ fvZ.s = 1; apply(true); return; }
      zoomAt(d > 0 ? fvZ.s * 1.5 : fvZ.s / 1.5, r.left + r.width / 2, r.top + r.height / 2, true);
    });
    body.addEventListener('wheel', e => {
      if(!body.contains(img)) return;
      e.preventDefault();
      zoomAt(fvZ.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX, e.clientY, false);
    }, {passive:false});
    let lastTap = 0;
    img.addEventListener('dblclick', e => { e.preventDefault(); zoomAt(fvZ.s > 1 ? 1 : 2.5, e.clientX, e.clientY, true); });
    const pts = new Map(); let pinch = null, drag = null;
    img.style.touchAction = 'none';
    img.addEventListener('pointerdown', e => {
      img.setPointerCapture && img.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
      if(pts.size === 2){
        const [a, b] = Array.from(pts.values());
        pinch = {d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: fvZ.s}; drag = null; fvZ.multi = true;
      }else if(pts.size === 1){
        drag = {x: e.clientX, y: e.clientY, ox: fvZ.x, oy: fvZ.y, moved: false};
        if(e.pointerType === 'touch'){ const now = Date.now();
          if(now - lastTap < 300){ zoomAt(fvZ.s > 1 ? 1 : 2.5, e.clientX, e.clientY, true); lastTap = 0; drag = null; return; }
          lastTap = now; }
      }
    });
    img.addEventListener('pointermove', e => {
      if(!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
      if(pinch && pts.size >= 2){
        const [a, b] = Array.from(pts.values());
        const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        zoomAt(pinch.s * d / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2, false);
      }else if(drag && fvZ.s > 1){
        fvZ.x = drag.ox + (e.clientX - drag.x); fvZ.y = drag.oy + (e.clientY - drag.y); drag.moved = true; apply(false);
      }
    });
    const up = e => { pts.delete(e.pointerId); if(pts.size < 2) pinch = null; if(!pts.size){ drag = null; setTimeout(() => { fvZ.multi = false; }, 50); } };
    img.addEventListener('pointerup', up); img.addEventListener('pointercancel', up);
    apply(false);
  }
  /* ۸۸۵: نمایشگر یکتا — شناسنامهٔ عکس (محل، تاریخ، فعالیت، ثبت‌کننده، پیمانکار) هر جا که عکس باز شود، نه فقط در گالری:
     اول از نمایهٔ عکس‌های پروژه (همان منبع گالری، با نشانی فایل)، بعد از زمینهٔ همان فهرست (fvMetaReg)، وگرنه عنوان فهرست */
  const fvReg = new Map(); let fvRegN = 0, fvIdx = null, fvIdxAt = 0;
  window.fvMetaReg = m => { const k = 'r' + (++fvRegN); fvReg.set(k, m || {}); if(fvReg.size > 3000) fvReg.delete(fvReg.keys().next().value); return k; };
  function fvAutoMeta(L, title, base){
    if(!(L || []).length || !L.every(a => { const k = ATT_KIND(a.ext); return k === 'img' || k === 'vid'; })) return null;
    if(!fvIdx || Date.now() - fvIdxAt > 30000){
      fvIdx = new Map(); fvIdxAt = Date.now();
      try{ const SRC = typeof GL_SRC === 'object' ? GL_SRC : {};
        glPhotos().forEach(p => { const m = {loc: glLocT(p), fl: p.fl || '', d: p.d || '', src: SRC[p.src] || '', by: p.by || '', ctr: p.ctr || '', act: p.act != null ? p.act : (p.t || ''), note: p.note || '', ty: p.ty || ''};
          [p.a.url, p.a.key, p.a.full].forEach(k => { if(k) fvIdx.set(String(k), m); }); }); }catch(e){}
    }
    const b = base || {};
    return L.map(a => { const hit = fvIdx.get(String(a.url || '')) || (a.key && fvIdx.get(String(a.key))) || fvIdx.get(String(a.full || ''));
      const m = Object.assign({}, b, hit || {});
      Object.keys(b).forEach(k => { if(!m[k] && b[k]) m[k] = b[k]; });
      if(!m.loc && !m.act) m.act = title || a.note || '';
      return m; });
  }
  function fvOpen(L, i, title, meta){
    if(!L || !L.length) return;
    if(!(Array.isArray(meta) && meta.length === L.length)){ try{ meta = fvAutoMeta(L, title); }catch(e){ meta = null; } }
    fvS = {L, i: Math.max(0, Math.min(L.length - 1, i || 0)), title: title || '', meta: Array.isArray(meta) && meta.length === L.length ? meta : null};
    const m = fvModal(); m.hidden = false; document.body.classList.add('fv-open');
    fvPaint();
  }
  /* چند دانلود پشت سر هم با قاب‌های پنهان؛ مرورگر جلوی پنجره‌های پیاپی را نمی‌گیرد */
  function fvDownloadAll(L){
    if(s3IOS() && (L || []).length){ s3Sheet(L); return; }
    (L || []).forEach((a, i) => setTimeout(async () => {
      let u = attachDownloadUrl(a);
      if(a.src === 's3'){ await s3Download(a); return; }
      const f = document.createElement('iframe'); f.hidden = true; f.src = u;
      document.body.appendChild(f); setTimeout(() => f.remove(), 60000);
    }, i * 700));
  }
  /* هر جا [data-fv] داخل فهرستی از پیوست‌هاست، نمایشگر باز می‌شود */
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-fv]');
    if(!t) return;
    let L = [], i = 0;
    const box = t.closest('[data-fvl]');
    let meta = null;
    if(box){ L = attachList(box.dataset.fvl); i = +t.dataset.fv || 0; try{ const mk = box.dataset.fvmeta, f = mk && window.fvMeta && window.fvMeta[mk]; if(f) meta = f(); else if(mk && fvReg.has(mk)) meta = fvAutoMeta(L, (t.closest('[data-fvtitle]') || {dataset:{}}).dataset.fvtitle || '', fvReg.get(mk)); }catch(err){} }
    else{
      const lst = t.closest('.up-list');
      if(!lst) return;
      const rows = Array.from(lst.querySelectorAll('.up-it[data-url]'));
      L = rows.map(r => attachList(r.dataset.url)[0]).filter(Boolean);
      i = Math.max(0, rows.indexOf(t.closest('.up-it')));
    }
    if(!L.length) return;
    e.preventDefault(); e.stopPropagation();
    fvOpen(L, i, (t.closest('[data-fvtitle]') || {dataset:{}}).dataset.fvtitle || '', meta);
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-fsall]');
    if(!b) return;
    const box = b.closest('[data-fvl]'); if(box) fvDownloadAll(attachList(box.dataset.fvl));
  });

