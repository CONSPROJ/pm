  /* ====== PDF در پنجرهٔ فایل ======
     با کتابخانهٔ خود سایت (lib/pdfjs) و یکسان در رایانه و گوشی: همهٔ صفحه‌ها زیر هم، بزرگ‌نمایی با دکمه، دو انگشت، Ctrl و چرخ ماوس،
     چرخاندن، و متن قابل انتخاب در سندهای نوشتاری. نقشهٔ یک‌صفحه‌ای مثل اتوکد با چرخ ماوس بزرگ و با کشیدن جابه‌جا می‌شود.
     فقط صفحه‌های نزدیک دید کشیده می‌شوند؛ در بزرگ‌نمایی زیاد، تکهٔ پیش چشم جداگانه با کیفیت کامل کشیده می‌شود.
     fvPdfDoc(فایل) سند باز را (تا سه تا) نگه می‌دارد: مقایسه و تصویر کوچک هم از همین می‌خوانند. */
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
  async function fvBytes(a){
    if(a.src === 's3'){ const f = await s3Blob(a); return new Uint8Array(await f.arrayBuffer()); }
    const u = attachDownloadUrl(a) && !/^#/.test(attachDownloadUrl(a)) ? attachDownloadUrl(a) : (a.url || '').split('#')[0];
    const r = await fetch(u, {referrerPolicy: 'no-referrer'}); if(!r.ok) throw new Error('کد ' + r.status);
    return new Uint8Array(await r.arrayBuffer());
  }
  const fvKeyOf = a => a.src === 's3' ? 's3:' + (a.slot || 1) + ':' + a.key : String(a.url || '').split('#')[0];
  const fvDocs = new Map();
  function fvPdfDoc(a, bytes, stage){
    const k = fvKeyOf(a); let p = fvDocs.get(k);
    if(p){ fvDocs.delete(k); fvDocs.set(k, p); return p; }
    p = cadIs(a) ? Promise.resolve(bytes || fvBytes(a)).then(d => cadOpen(d, stage)) : Promise.all([pdfjsLoad(), bytes || fvBytes(a)]).then(([lib, data]) => lib.getDocument({data}).promise);
    p.catch(() => fvDocs.delete(k)); fvDocs.set(k, p);
    for(const [ok, q] of fvDocs){ if(fvDocs.size <= 3) break; fvDocs.delete(ok); q.then(d => setTimeout(() => d.destroy(), 4000)).catch(() => {}); }
    return p;
  }
  /* یک صفحه روی یک بوم به پهنای w پیکسل */
  async function fvPageCv(pg, w, rot){
    const v0 = pg.getViewport({scale: 1, rotation: ((pg.rotate || 0) + (rot || 0)) % 360}), v = pg.getViewport({scale: w / v0.width, rotation: v0.rotation}), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(v.width)); c.height = Math.max(1, Math.round(v.height)); await pg.render({canvasContext: c.getContext('2d'), viewport: v}).promise; return c;
  }
  /* تکه‌ای از صفحه که همین حالا در دید است، با کیفیت کامل (هر اندازه بزرگ‌نمایی). el: جعبهٔ صفحه، box: قاب دید، sc: پیکسل برای هر واحد صفحه */
  async function fvHiTile(pg, el, box, sc, rot){
    const r = el.getBoundingClientRect(), b = box.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 3), l = Math.max(0, b.left - r.left), t = Math.max(0, b.top - r.top), w = Math.min(r.right, b.right) - Math.max(r.left, b.left), h = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top); if(w < 20 || h < 20) return null;
    const c = document.createElement('canvas'); c.width = Math.round(w * d); c.height = Math.round(h * d); c.className = 'hi'; c.style.cssText = 'left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px';
    try{ await pg.render({canvasContext: c.getContext('2d'), viewport: pg.getViewport({scale: sc, rotation: ((pg.rotate || 0) + (rot || 0)) % 360, offsetX: -l * d, offsetY: -t * d})}).promise; }catch(e){ return null; }
    return c; }

  async function fvPdfOpen(m, a, keep){
    const box = m.querySelector('.fv-pdf'), wrap = box.querySelector('.fv-pdfw'), touch = fvPdfTouch();
    const alive = () => fvS === keep && keep.L[keep.i] === a && box.isConnected;
    let doc;
    try{ doc = await fvPdfDoc(a, null, (k, p) => { const t = alive() && box.querySelector('.fv-ofl span'); if(t) t.textContent = cadStageT(k, p); }); if(!alive()) return; }
    catch(er){ if(!alive()) return; if(cadIs(a)){ const z = m.querySelector('.fvd-z'); if(z) z.remove(); box.outerHTML = fvCadNone(a, 'تصویر این نقشه ساخته نشد'); return; }
      /* پیوندی که سرورش اجازهٔ خواندن نمی‌دهد: در رایانه نمایشگر خود مرورگر */
      box.outerHTML = !touch && a.src !== 's3' ? '<iframe class="fv-frame" src="' + esc(a.url) + '" title="' + esc(a.name) + '" referrerpolicy="no-referrer"></iframe>' : fvNoneHtml(a, 'باز نشد', friendlyErr(er)); return; }
    const N = doc.numPages, p1 = await doc.getPage(1); if(!alive()) return;
    const vp1 = p1.getViewport({scale: 1}), P = Array.from({length: N}, (_, i) => ({n: i + 1, pg: i ? null : p1, w: vp1.width, h: vp1.height, rs: 0}));
    const big = vp1.width * vp1.height > 9e5, cad = !touch && (!!doc.cad || N === 1 && (big || vp1.width > vp1.height)), CAP = touch ? 9e6 : 16e6, MAX = doc.cad ? touch ? 20 : 40 : touch ? 6 : 10, pad = touch ? 16 : 56;
    const st = {z: 1, base: 0, rot: 0, page: false};
    const dim = x => st.rot % 180 ? [x.h, x.w] : [x.w, x.h];
    const fit = () => { const [w, h] = dim(P[0]), av = Math.max(200, box.clientWidth - pad); if(st.page || cad) return Math.max(160, Math.min(av, (box.clientHeight - (touch ? 16 : 40)) * w / h)); return touch ? av : Math.min(av, w > h ? 1280 : 880); };
    wrap.innerHTML = P.map(x => '<div class="fv-pg" data-pg="' + x.n + '"><canvas></canvas></div>').join('');
    P.forEach((x, i) => { x.el = wrap.children[i]; x.cv = x.el.firstChild; });
    box.classList.toggle('pan', cad); box.classList.add('rdy');
    const dpr = () => Math.min(window.devicePixelRatio || 1, 3), cssW = () => st.base * st.z;
    const full = x => cssW() * dpr() / dim(x)[0], curSc = x => { const s = full(x), px = x.w * x.h * s * s; return px > CAP ? s * Math.sqrt(CAP / px) : s; };
    const size = () => { const w = cssW(); P.forEach(x => { const [a0, b0] = dim(x); x.el.style.width = w + 'px'; x.el.style.height = (w * b0 / a0) + 'px'; x.el.style.setProperty('--scale-factor', w / a0); }); wrap.style.width = (w + pad) + 'px'; fvZoomLbl(st.z); };
    const near = (x, k) => { const r = x.el.getBoundingClientRect(), b = box.getBoundingClientRect(), g = b.height * (k == null ? 1 : k); return r.bottom > b.top - g && r.top < b.bottom + g; };
    const page = async x => { if(!x.pg){ x.pg = await doc.getPage(x.n); const v = x.pg.getViewport({scale: 1}); if(Math.abs(v.width - x.w) > 1 || Math.abs(v.height - x.h) > 1){ x.w = v.width; x.h = v.height; if(alive()) size(); } } return x.pg; };
    const text = async x => { if(touch || big || doc.cad || x.tl || st.rot) return; x.tl = document.createElement('div'); x.tl.className = 'fv-tl'; x.el.appendChild(x.tl);
      try{ await window.pdfjsLib.renderTextLayer({textContentSource: x.pg.streamTextContent(), container: x.tl, viewport: x.pg.getViewport({scale: +x.el.style.getPropertyValue('--scale-factor') || 1}), textDivs: []}).promise; }catch(e){} };
    const draw = async x => {
      if(x.busy) return; const sc = curSc(x), rot = st.rot; if(Math.abs(x.rs - sc) < .01 && x.rr === rot) return; x.busy = true;
      try{ await page(x); if(!alive()) return; const c = await fvPageCv(x.pg, dim(x)[0] * curSc(x), rot); if(!alive()) return; x.el.replaceChild(c, x.cv); x.cv = c; x.rs = sc; x.rr = rot; text(x); }
      catch(e){} finally{ x.busy = false; }
      if(alive() && near(x) && (Math.abs(x.rs - curSc(x)) > .01 || x.rr !== st.rot)) draw(x); };
    /* تکهٔ پیش چشم با کیفیت کامل، وقتی خود صفحه به سقف اندازهٔ بوم رسیده */
    const sharp = async () => { const my = st.hi = (st.hi || 0) + 1; for(const x of P){ const on = near(x, 0) && full(x) / curSc(x) >= 1.12; if(x.hi && !on){ x.hi.remove(); x.hi = null; } if(!on || !x.pg) continue;
      const c = await fvHiTile(x.pg, x.el, box, full(x), st.rot); if(!c) continue;
      if(my !== st.hi || !alive()) return; if(x.hi) x.hi.remove(); x.hi = c; x.el.appendChild(c); } };
    const sweep = () => { if(!alive()) return; let cur = 1; const b = box.getBoundingClientRect(), mid = b.top + b.height / 2;
      P.forEach((x, i) => { const r = x.el.getBoundingClientRect(); if(r.top <= mid) cur = i + 1; if(near(x)) draw(x); else if(x.rs && !near(x, 3)){ x.cv.width = 0; x.cv.height = 0; x.rs = 0; } });
      if(cur !== st.cur){ st.cur = cur; fvPageLbl(cur, N); } clearTimeout(st.ht); st.ht = setTimeout(sharp, 220); };
    let sw = 0; box.addEventListener('scroll', () => { cancelAnimationFrame(sw); sw = requestAnimationFrame(sweep); }, {passive: true});
    const zoomTo = (z, cx, cy) => { z = Math.max(cad ? .5 : touch ? 1 : .4, Math.min(MAX, z)); if(Math.abs(z - st.z) < .001) return; const b = box.getBoundingClientRect(), w0 = wrap.offsetWidth, h0 = wrap.offsetHeight; cx = cx == null ? b.width / 2 : cx - b.left; cy = cy == null ? b.height / 2 : cy - b.top;
      const ox = wrap.offsetLeft, oy = wrap.offsetTop, fx = (box.scrollLeft + cx - ox) / w0, fy = (box.scrollTop + cy - oy) / h0; st.z = z; size(); box.scrollLeft = fx * wrap.offsetWidth - cx + wrap.offsetLeft; box.scrollTop = fy * wrap.offsetHeight - cy + wrap.offsetTop; clearTimeout(st.t); st.t = setTimeout(sweep, 120); };
    keep.zm = {by: d => zoomTo(st.z * (d > 0 ? 1.3 : 1 / 1.3)), fit: () => { st.page = cad ? false : !st.page; st.z = 1; st.base = fit(); size(); sweep(); }, rot: () => { st.rot = (st.rot + 90) % 360; P.forEach(x => { if(x.tl){ x.tl.remove(); x.tl = null; } }); st.base = fit(); size(); sweep(); },
      go: n => { const x = P[n - 1]; if(x) box.scrollTo({top: x.el.offsetTop - 14, behavior: 'smooth'}); }, doc, n: N};
    box.addEventListener('wheel', e => { if(!e.ctrlKey && !cad) return; e.preventDefault(); zoomTo(st.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0018)), e.clientX, e.clientY); }, {passive: false});
    /* کشیدن با ماوس؛ روی متن، انتخاب متن می‌ماند */
    let dg = null; box.addEventListener('pointerdown', e => { if(e.pointerType !== 'mouse' || e.button || e.target.closest('.fv-tl span')) return; dg = {x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop}; box.setPointerCapture(e.pointerId); box.classList.add('grab'); });
    box.addEventListener('pointermove', e => { if(!dg) return; box.scrollLeft = dg.l - e.clientX + dg.x; box.scrollTop = dg.t - e.clientY + dg.y; }); ['pointerup', 'pointercancel'].forEach(t => box.addEventListener(t, () => { dg = null; box.classList.remove('grab'); }));
    box.addEventListener('dblclick', e => { if(touch || e.target.closest('.fv-tl span')) return; zoomTo(st.z > 1.2 ? 1 : 2.5, e.clientX, e.clientY); });
    /* دو انگشت: هنگام حرکت فقط بزرگ‌نمایی CSS (روان)، در پایان با کیفیت تازه کشیده می‌شود */
    let pin = null, lastTap = 0;
    box.addEventListener('touchstart', e => {
      if(e.touches.length === 2){ const [t1, t2] = e.touches; pin = {d: Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY), cx: (t1.clientX + t2.clientX) / 2, cy: (t1.clientY + t2.clientY) / 2, r: 1};
        const b = box.getBoundingClientRect(); wrap.style.transformOrigin = (box.scrollLeft + pin.cx - b.left) + 'px ' + (box.scrollTop + pin.cy - b.top) + 'px'; }
      else if(e.touches.length === 1){ const now = Date.now(); if(now - lastTap < 300){ const t = e.touches[0]; zoomTo(st.z > 1.2 ? 1 : 2.5, t.clientX, t.clientY); lastTap = 0; } else lastTap = now; }
    }, {passive: true});
    box.addEventListener('touchmove', e => { if(!pin || e.touches.length !== 2) return; e.preventDefault();
      const [t1, t2] = e.touches; pin.r = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY) / pin.d; wrap.style.transform = 'scale(' + Math.max(1 / st.z, Math.min(MAX / st.z, pin.r)) + ')'; }, {passive: false});
    box.addEventListener('touchend', e => { if(!pin || e.touches.length) return; const p0 = pin; pin = null; wrap.style.transform = ''; zoomTo(st.z * p0.r, p0.cx, p0.cy); }, {passive: true});
    /* با عوض شدن اندازهٔ قاب (پنجره، برگهٔ پایین گوشی) دوباره جا می‌افتد */
    let bw = box.clientWidth, bh = box.clientHeight; new ResizeObserver(() => { if(!alive() || (Math.abs(box.clientWidth - bw) < 2 && (Math.abs(box.clientHeight - bh) < 2 || !(st.page || cad)))) { sweep(); return; } bw = box.clientWidth; bh = box.clientHeight; st.base = fit(); size(); sweep(); }).observe(box);
    st.base = fit(); size(); sweep(); fvPageLbl(1, N); fvPagesPaint(keep, doc, N);
  }

  /* ---- صفحه‌ها در ستون کناری (فایل بی‌سند، رایانه) ---- */
  function fvPagesPaint(S, doc, N){
    const el = document.querySelector('#fvModal .fvd-t'); if(!el) return; el.hidden = N < 2; if(N < 2) return;
    el.innerHTML = Array.from({length: N}, (_, i) => '<button type="button" data-fvpg="' + (i + 1) + '"' + (i ? '' : ' class="on"') + '><i></i>' + toFa(i + 1) + '</button>').join('');
    let run = Promise.resolve(); const io = new IntersectionObserver(E => E.forEach(e => { if(!e.isIntersecting) return; io.unobserve(e.target); run = run.then(async () => { if(!e.target.isConnected || fvS !== S) return; try{ const c = await fvPageCv(await doc.getPage(+e.target.dataset.fvpg), 220); e.target.firstChild.replaceChildren(c); }catch(x){} }); }), {root: el, rootMargin: '300px'});
    Array.from(el.children).forEach(b => io.observe(b));
  }

  /* ---- تصویر کوچک صفحهٔ اول PDF برای کارت فایل‌ها؛ فقط وقتی دیده شود، دو تا دو تا، و فقط فایل سبک ----
     هر جا <i data-fvth="نشانی کامل فایل"> گذاشته شود خودش پر می‌شود (fvThHtml). در حافظهٔ همین صفحه می‌ماند، نه روی دستگاه. */
  const fvThC = new Map(), fvThQ = []; let fvThN = 0;
  const fvThMax = () => (fvPdfTouch() ? 5 : 15) * 1048576, fvThOn = () => !(navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || '')));
  async function fvThMake(a){
    let p = fvDocs.get(fvKeyOf(a)), doc = null, own = false; const cad = cadIs(a); if(cad && !p && fvPdfTouch()) throw new Error('touch');
    if(p) doc = await p;
    else{ const r = a.src === 's3' ? await s3Fetch(a) : await fetch(attachDownloadUrl(a), {referrerPolicy: 'no-referrer'}); if(!r.ok) throw new Error('fetch'); if((+r.headers.get('content-length') || 0) > fvThMax()){ try{ r.body.cancel(); }catch(e){} throw new Error('big'); }
      const data = new Uint8Array(await r.arrayBuffer()); doc = cad ? await cadOpen(data) : await (await pdfjsLoad()).getDocument({data}).promise; own = true; }
    const c = await fvPageCv(await doc.getPage(1), 440), o = {u: c.toDataURL('image/jpeg', .82), n: doc.numPages, cad}; if(own) doc.destroy(); return o;
  }
  function fvThNext(){ while(fvThN < 2 && fvThQ.length){ const [k, a] = fvThQ.shift(); fvThN++; fvThMake(a).then(o => { fvThC.set(k, o); fvThPut(k); }).catch(() => fvThC.set(k, {bad: 1})).finally(() => { fvThN--; fvThNext(); }); } }
  function fvThPut(k){ const o = fvThC.get(k); if(!o || !o.u) return; document.querySelectorAll('[data-fvth]').forEach(el => { if(el.__k !== k) return; el.innerHTML = '<img src="' + o.u + '" alt="">'; el.classList.add('on'); el.classList.toggle('cad', !!o.cad); const s = el.closest('.fvg-c'); if(s && o.n > 1){ const m = s.querySelector('[data-fvn]'); if(m) m.textContent = toFa(o.n) + (o.cad ? ' شیت' : ' صفحه'); } }); }
  const fvThIO = new IntersectionObserver(E => E.forEach(e => { if(!e.isIntersecting) return; const el = e.target, a = attachList(el.dataset.fvth)[0]; fvThIO.unobserve(el); if(!a) return; const k = el.__k = fvKeyOf(a), o = fvThC.get(k); if(o){ if(o.u) fvThPut(k); return; }
    if(!fvThOn()) return; fvThC.set(k, {}); fvThQ.push([k, a]); fvThNext(); }), {rootMargin: '120px'});
  onAdded('[data-fvth]', el => fvThIO.observe(el), {now: true});
