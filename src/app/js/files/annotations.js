  /* ====== نشانه‌گذاری و یادداشت روی PDF و عکس ======
     هر فایل یک رکورد در lists (MK_KIND) با شناسهٔ ثابت از نشانی/کلید فایل:
       sh: شکل‌ها {id, pg, k: pen|hl|arr|line|rect|ell|cloud|txt, c, w, p:[[x,y]…] (۰ تا ۱ نسبت به صفحه), tx, by, at}
       cm: یادداشت‌ها {id, pg, x, y, tx, by, at, st: open|done, rp:[{by, at, tx}]}
       dx: شناسه‌های پاک‌شده (برای ادغام تغییرهای هم‌زمان چند نفر)
     ذخیره: هر بار پیش از نوشتن، نسخهٔ تازهٔ سرور خوانده و ادغام می‌شود؛ پس نشانه‌های دیگران گم نمی‌شود. */
  const MK_KIND = 'نشانه‌گذاری فایل';
  const MK_COL = [['#e5484d', 'قرمز'], ['#2f6fde', 'آبی'], ['#1f9d55', 'سبز'], ['#f08c00', 'نارنجی'], ['#7c3aed', 'بنفش'], ['#111827', 'مشکی']];
  const MK_SVG = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const MK_IC = {
    pan: MK_SVG('<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11.5v-7a1.5 1.5 0 0 1 3 0V12M14 6.5a1.5 1.5 0 0 1 3 0V13M17 9a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1.2a7 7 0 0 1-5.6-2.8L3.6 15a1.6 1.6 0 0 1 2.5-2l1.9 2"/>'),
    pen: MK_SVG('<path d="M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16z"/><path d="M14 7l3 3"/>'),
    hl: MK_SVG('<path d="M9 11l-5 5v4h4l5-5"/><path d="M9 11l6-6 4 4-6 6z"/><path d="M14 20h6"/>'),
    arr: MK_SVG('<path d="M5 19L19 5"/><path d="M10 5h9v9"/>'),
    line: MK_SVG('<path d="M5 19L19 5"/>'),
    rect: MK_SVG('<rect x="4" y="6" width="16" height="12" rx="1.5"/>'),
    ell: MK_SVG('<ellipse cx="12" cy="12" rx="8.5" ry="6.5"/>'),
    cloud: MK_SVG('<path d="M6 17a3 3 0 0 1-1-5.8 3.5 3.5 0 0 1 5-3.7 4 4 0 0 1 7.4 1.6A3.2 3.2 0 0 1 18 17z"/>'),
    txt: MK_SVG('<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'),
    cm: MK_SVG('<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4A8 8 0 1 1 20 12z"/><path d="M9 11h6M9 14h4"/>'),
    er: MK_SVG('<path d="M7 20h12"/><path d="M5.5 14.5l8-8a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L12 18H8.5z"/><path d="M9.5 10.5l5 5"/>'),
    undo: MK_SVG('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    redo: MK_SVG('<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
    prev: MK_SVG('<path d="M9 6l6 6-6 6"/>'), next: MK_SVG('<path d="M15 6l-6 6 6 6"/>'),
    zin: MK_SVG('<circle cx="11" cy="11" r="7"/><path d="M11 8v6M8 11h6M20 20l-4-4"/>'), zout: MK_SVG('<circle cx="11" cy="11" r="7"/><path d="M8 11h6M20 20l-4-4"/>'),
    fit: MK_SVG('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    dl: MK_SVG('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
    side: MK_SVG('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>'),
    x: MK_SVG('<path d="M6 6l12 12M18 6L6 18"/>'), ok: MK_SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    eye: MK_SVG('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    send: MK_SVG('<path d="M20 4L9 15"/><path d="M20 4l-6.5 16-3.5-5-5-3.5z"/>'),
    del: MK_SVG('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>')
  };
  const MK_TOOLS = [['pan', 'جابه‌جایی و بزرگ‌نمایی'], ['pen', 'قلم آزاد'], ['hl', 'ماژیک هایلایت'], ['arr', 'فلش'], ['line', 'خط'], ['rect', 'مستطیل'], ['ell', 'بیضی'], ['cloud', 'ابر بازنگری'], ['txt', 'متن'], ['cm', 'یادداشت (کامنت)'], ['er', 'پاک‌کن — روی نشانه بزنید']];
  const mkHash = s => { s = String(s || ''); let h = 5381, g = 7; for(let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); h = ((h << 5) + h + c) | 0; g = (g * 31 + c) | 0; } return 'f' + (h >>> 0).toString(36) + (g >>> 0).toString(36).slice(0, 4); };
  const mkFid = a => mkHash((a && (a.key || String(a.url || '').split('#')[0] || a.full)) || '');
  const mkMe = () => { try{ return activeUserName() || ''; }catch(e){ return ''; } };
  const mkAdm = () => { try{ return !!isAdminUser(); }catch(e){ return false; } };
  const mkCan = () => { try{ return !!can('doc.mk'); }catch(e){ return false; } };
  const mkMine = x => !!x && (x.by === mkMe() || mkAdm());
  const mkAgo = t => { const s = Math.max(0, (Date.now() - (+t || 0)) / 1000); if(s < 60) return 'هم‌اکنون'; if(s < 3600) return toFa(Math.floor(s / 60)) + ' دقیقه پیش';
    if(s < 86400) return toFa(Math.floor(s / 3600)) + ' ساعت پیش'; if(s < 86400 * 2) return 'دیروز'; try{ return toFa(new Date(+t).toLocaleDateString('fa-IR')); }catch(e){ return ''; } };
  const mkEmpty = () => ({sh: [], cm: [], dx: []});
  const mkNorm = o => { o = Object.assign(mkEmpty(), o || {}); ['sh', 'cm', 'dx'].forEach(k => { if(!Array.isArray(o[k])) o[k] = []; }); return o; };
  async function mkGet(fid, force){ const L = await fxList(MK_KIND, force); const r = (L || []).find(x => x.id === fid); return mkNorm(r && r.o); }
  /* ادغام: هر شناسه یک بار؛ پاک‌شده‌ها (dx هر دو طرف) کنار می‌روند؛ برای یادداشت، پاسخ‌ها با هم جمع می‌شوند */
  function mkMerge(srv, mine){
    const dx = Array.from(new Set((srv.dx || []).concat(mine.dx || []))), D = new Set(dx);
    const mg = (A, B, f) => { const M = new Map(); A.forEach(x => { if(x && x.id && !D.has(x.id)) M.set(x.id, x); }); B.forEach(x => { if(!x || !x.id || D.has(x.id)) return; const o = M.get(x.id); M.set(x.id, o && f ? f(o, x) : x); }); return Array.from(M.values()); };
    const cmF = (a, b) => { const R = new Map(); (a.rp || []).concat(b.rp || []).forEach(r => { if(r) R.set((r.at || 0) + '|' + (r.by || ''), r); }); const o = Object.assign({}, a, b); o.rp = Array.from(R.values()).filter(r => !D.has('r' + r.at + r.by)).sort((p, q) => (p.at || 0) - (q.at || 0));
      o.st = (b.su || 0) >= (a.su || 0) ? b.st : a.st; o.su = Math.max(a.su || 0, b.su || 0); return o; };
    return {sh: mg(srv.sh || [], mine.sh || []), cm: mg(srv.cm || [], mine.cm || [], cmF), dx: dx.slice(-3000), n: mine.n || srv.n, t: mine.t || srv.t, u: Date.now()};
  }
  /* شمار برای دکمهٔ نمایشگر: یادداشت باز و همهٔ نشانه‌ها */
  window.mkCount = async a => { try{ const o = await mkGet(mkFid(a)); return {open: o.cm.filter(c => c.st !== 'done').length, all: o.sh.length + o.cm.length}; }catch(e){ return {open: 0, all: 0}; } };
  let MK = null;
  function mkSaveSoon(){ if(!MK) return; MK.dirty = true; mkStat(); clearTimeout(MK.saveT); MK.saveT = setTimeout(mkSave, 900); }
  async function mkSave(){
    const S = MK; if(!S || !S.dirty || S.saving) return; S.saving = true; S.dirty = false; mkStat();
    try{
      let srv = mkEmpty(); try{ srv = await mkGet(S.fid, true); }catch(e){}
      const o = mkMerge(srv, Object.assign({}, S.o, {n: S.a.name, t: S.title}));
      await fxPut(MK_KIND, S.fid, o);
      if(MK === S){ S.o = mkNorm(o); S.err = ''; mkPaintAll(); }
    }catch(e){ S.dirty = true; S.err = 'ذخیره نشد؛ دوباره تلاش می‌شود'; clearTimeout(S.saveT); S.saveT = setTimeout(mkSave, 5000); }
    finally{ S.saving = false; if(MK === S){ mkStat(); if(S.dirty){ clearTimeout(S.saveT); S.saveT = setTimeout(mkSave, 900); } } }
  }
  function mkStat(){ const S = MK; if(!S) return; const el = S.m.querySelector('.mk-st'); if(!el) return;
    el.className = 'mk-st' + (S.err ? ' bad' : S.dirty || S.saving ? ' run' : ' ok');
    el.textContent = S.err || (S.dirty || S.saving ? 'در حال ذخیره…' : (S.o.sh.length + S.o.cm.length ? 'ذخیره شد' : '')); }

  /* ---------- باز کردن ---------- */
  window.mkOpen = async (a, title) => {
    if(!a) return;
    if(MK){ try{ mkClose(); }catch(e){} }
    const ed = mkCan();
    const m = document.createElement('div'); m.id = 'mkM'; m.className = 'mk-bg'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'نشانه‌گذاری فایل');
    const desk = window.matchMedia('(min-width:900px)').matches;
    MK = {a, title: title || '', fid: mkFid(a), m, ed, o: mkEmpty(), pg: 1, N: 1, tool: ed ? 'pen' : 'pan', col: MK_COL[0][0], w: 3, z: 1, base: 0, ratio: 1.414,
      undo: [], redo: [], sel: '', side: desk, show: 'all', filt: 'open', pdf: null, img: null, rs: 0, busy: false};
    m.innerHTML = '<div class="mk">'
      + '<div class="mk-hd">'
      +   '<button type="button" class="mk-b mk-back" data-mkx="1" aria-label="بستن">' + MK_IC.prev + '<span>بازگشت</span></button>'
      +   '<span class="mk-t"><b title="' + esc(a.name || '') + '">' + esc(a.name || 'فایل') + '</b><small>' + (title ? esc(title) + ' · ' : '') + 'نشانه‌گذاری و یادداشت <em class="mk-st"></em></small></span>'
      +   '<span class="mk-pgn" hidden><button type="button" class="mk-b ic" data-mkpg="-1" aria-label="صفحهٔ قبل">' + MK_IC.prev + '</button><b class="mk-pgl">۱ از ۱</b><button type="button" class="mk-b ic" data-mkpg="1" aria-label="صفحهٔ بعد">' + MK_IC.next + '</button></span>'
      +   '<span class="mk-zm"><button type="button" class="mk-b ic" data-mkz="-1" aria-label="کوچک‌نمایی">' + MK_IC.zout + '</button><button type="button" class="mk-b mk-zl" data-mkz="0" title="اندازهٔ صفحه">۱۰۰٪</button><button type="button" class="mk-b ic" data-mkz="1" aria-label="بزرگ‌نمایی">' + MK_IC.zin + '</button></span>'
      +   '<button type="button" class="mk-b" data-mkexp="1" title="دانلود PDF با نشانه‌ها و یادداشت‌ها">' + MK_IC.dl + '<span>PDF با نشانه‌ها</span></button>'
      +   '<button type="button" class="mk-b ic mk-sidet" data-mkside="1" title="یادداشت‌ها" aria-label="یادداشت‌ها">' + MK_IC.side + '<i class="mk-cn" hidden></i></button>'
      + '</div>'
      + '<div class="mk-main">'
      +   (ed ? '<div class="mk-tools" role="toolbar" aria-label="ابزارها">' + MK_TOOLS.map(t => '<button type="button" class="mk-tl" data-mktool="' + t[0] + '" title="' + t[1] + '" aria-label="' + t[1] + '">' + MK_IC[t[0]] + '</button>').join('')
      +     '<i class="mk-sep"></i>' + MK_COL.map(c => '<button type="button" class="mk-col" data-mkcol="' + c[0] + '" style="--c:' + c[0] + '" title="' + c[1] + '" aria-label="' + c[1] + '"></button>').join('')
      +     '<i class="mk-sep"></i>' + [[2, 'نازک'], [3, 'معمولی'], [6, 'ضخیم']].map(w => '<button type="button" class="mk-wd" data-mkw="' + w[0] + '" title="' + w[1] + '" aria-label="' + w[1] + '"><i style="height:' + (w[0] / 1.2 + 1) + 'px"></i></button>').join('')
      +     '<i class="mk-sep"></i><button type="button" class="mk-tl" data-mkundo="1" title="برگرداندن" aria-label="برگرداندن">' + MK_IC.undo + '</button><button type="button" class="mk-tl" data-mkredo="1" title="دوباره" aria-label="دوباره">' + MK_IC.redo + '</button>'
      +   '</div>' : '')
      +   '<div class="mk-view"><div class="mk-stage"><div class="mk-load"><i></i><span>در حال باز کردن فایل…</span></div></div></div>'
      +   '<aside class="mk-side"></aside>'
      + '</div></div>';
    document.body.appendChild(m); document.body.classList.add('mk-open');
    m.classList.toggle('side-on', MK.side);
    mkBind(m); mkToolsPaint();
    const S = MK;
    try{ S.o = await mkGet(S.fid, true); }catch(e){}
    if(MK !== S) return;
    try{
      const isPdf = /^pdf$/i.test(a.ext || '') || ATT_KIND(a.ext) === 'pdf';
      const bytes = await fvPdfBytes(a);
      if(MK !== S) return;
      if(isPdf){ const lib = await pdfjsLoad(); S.pdf = await lib.getDocument({data: bytes}).promise; S.N = S.pdf.numPages; }
      else{ const url = URL.createObjectURL(new Blob([bytes], {type: /png$/i.test(a.ext || '') ? 'image/png' : /webp$/i.test(a.ext || '') ? 'image/webp' : 'image/jpeg'}));
        S.img = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('عکس باز نشد')); im.src = url; }); S.imgUrl = url; S.N = 1; }
    }catch(er){
      if(MK !== S) return;
      const st = m.querySelector('.mk-stage'); st.innerHTML = '<div class="mk-err"><b>فایل باز نشد</b><small>' + esc((typeof friendlyErr === 'function' ? friendlyErr(er) : String(er && er.message || er))) + '</small></div>'; return;
    }
    if(MK !== S) return;
    m.querySelector('.mk-pgn').hidden = S.N < 2;
    await mkPage(1);
    mkSide();
  };
  function mkClose(){
    const S = MK; if(!S) return;
    if(S.dirty){ clearTimeout(S.saveT); mkSave(); }
    MK = null;
    try{ if(S.pdf) S.pdf.destroy(); }catch(e){} try{ if(S.imgUrl) URL.revokeObjectURL(S.imgUrl); }catch(e){}
    try{ window.removeEventListener('resize', S.onRz); }catch(e){} try{ document.removeEventListener('keydown', S.onKey, true); }catch(e){}
    S.m.remove(); document.body.classList.remove('mk-open');
    try{ window.dispatchEvent(new CustomEvent('pm:mk', {detail: {fid: S.fid}})); }catch(e){}
    /* شمار روی دکمهٔ نمایشگر فایل (اگر هنوز باز است) */
    setTimeout(() => { try{ const mb = document.querySelector('#fvModal:not([hidden]) .fv-mkn'); if(mb && mb.__f) mb.__f(); }catch(e){} }, S.dirty ? 1500 : 50);
  }
  window.mkClose = mkClose;

  /* ---------- صفحه و بزرگ‌نمایی ---------- */
  async function mkPage(n){
    const S = MK; if(!S) return;
    n = Math.max(1, Math.min(S.N, n)); S.pg = n; S.rs = 0;
    const st = S.m.querySelector('.mk-stage');
    if(S.pdf){ S.page = await S.pdf.getPage(n); if(MK !== S) return; const vp = S.page.getViewport({scale: 1}); S.pw = vp.width; S.ph = vp.height; }
    else{ S.pw = S.img.naturalWidth || 1000; S.ph = S.img.naturalHeight || 1000; }
    S.ratio = S.ph / S.pw;
    st.innerHTML = (S.pdf ? '<canvas class="mk-cv"></canvas>' : '<img class="mk-im" alt="" src="' + esc(S.imgUrl) + '">')
      + '<svg class="mk-svg" xmlns="http://www.w3.org/2000/svg"></svg><div class="mk-pins"></div>';
    S.m.querySelector('.mk-pgl').textContent = toFa(n) + ' از ' + toFa(S.N);
    S.base = mkFitW(); mkSize(); await mkDraw(); mkPaintAll();
    const v = S.m.querySelector('.mk-view'); v.scrollTop = 0; v.scrollLeft = 0;
  }
  function mkFitW(){ const S = MK, v = S.m.querySelector('.mk-view'); const W = Math.max(200, v.clientWidth - 24), H = Math.max(200, v.clientHeight - 24);
    return Math.min(W, H / S.ratio > W ? W : Math.max(W * .55, H / S.ratio)); }
  function mkSize(){ const S = MK; const st = S.m.querySelector('.mk-stage'), w = S.base * S.z, h = w * S.ratio;
    st.style.width = w + 'px'; st.style.height = h + 'px';
    const svg = st.querySelector('.mk-svg'); if(svg) svg.setAttribute('viewBox', '0 0 1000 ' + (1000 * S.ratio).toFixed(2));
    const zl = S.m.querySelector('.mk-zl'); if(zl) zl.textContent = toFa(Math.round(S.z * 100)) + '٪'; }
  async function mkDraw(){
    const S = MK; if(!S || !S.pdf || S.busy) return;
    const cv = S.m.querySelector('.mk-cv'); if(!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5); let sc = S.base * S.z * dpr / S.pw;
    const px = S.pw * S.ph * sc * sc, mx = 1.2e7; if(px > mx) sc *= Math.sqrt(mx / px);
    if(Math.abs(S.rs - sc) < 0.01) return;
    S.busy = true;
    try{ const vp = S.page.getViewport({scale: sc}), c = document.createElement('canvas'); c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      await S.page.render({canvasContext: c.getContext('2d'), viewport: vp}).promise;
      if(MK !== S) return; c.className = 'mk-cv'; const old = S.m.querySelector('.mk-cv'); if(old) old.replaceWith(c); S.rs = sc; }
    catch(e){} finally{ S.busy = false; }
    if(MK === S && Math.abs(S.rs - S.base * S.z * Math.min(window.devicePixelRatio || 1, 2.5) / S.pw) > 0.05 && S.base * S.z * S.ph / S.pw * S.base * S.z < 1.2e7) mkDraw();
  }
  function mkZoom(z, cx, cy){
    const S = MK; if(!S) return; z = Math.max(.5, Math.min(6, z)); if(Math.abs(z - S.z) < .001) return;
    const v = S.m.querySelector('.mk-view'), st = S.m.querySelector('.mk-stage'), b = v.getBoundingClientRect(), r = st.getBoundingClientRect();
    cx = cx == null ? b.left + b.width / 2 : cx; cy = cy == null ? b.top + b.height / 2 : cy;
    const fx = (cx - r.left) / r.width, fy = (cy - r.top) / r.height;
    S.z = z; mkSize();
    const r2 = st.getBoundingClientRect(); v.scrollLeft += (r2.left + fx * r2.width) - cx; v.scrollTop += (r2.top + fy * r2.height) - cy;
    clearTimeout(S.zt); S.zt = setTimeout(mkDraw, 160);
  }

  /* ---------- کشیدن شکل‌ها ---------- */
  const mkH = () => 1000 * (MK ? MK.ratio : 1.414);
  const mkPt = p => [(+p[0] || 0) * 1000, (+p[1] || 0) * mkH()];
  const mkF = n => (Math.round(n * 10) / 10);
  function mkCloud(x0, y0, x1, y1, w){
    const X0 = Math.min(x0, x1), X1 = Math.max(x0, x1), Y0 = Math.min(y0, y1), Y1 = Math.max(y0, y1);
    const r = Math.max(6, Math.min(22, (Math.min(X1 - X0, Y1 - Y0) || 30) / 5));
    const side = (ax, ay, bx, by) => { const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / (r * 1.6))); let d = '';
      for(let i = 1; i <= n; i++){ const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; d += ' A' + mkF(L / n / 2 * 1.05) + ' ' + mkF(L / n / 2 * 1.05) + ' 0 0 1 ' + mkF(x) + ' ' + mkF(y); } return d; };
    return 'M' + mkF(X0) + ' ' + mkF(Y0) + side(X0, Y0, X1, Y0) + side(X1, Y0, X1, Y1) + side(X1, Y1, X0, Y1) + side(X0, Y1, X0, Y0) + 'Z';
  }
  function mkShapeSvg(s, live){
    const P = (s.p || []).map(mkPt); if(!P.length) return '';
    const w = (+s.w || 3) * (s.k === 'hl' ? 4.2 : 1.15), c = esc(s.c || '#e5484d'), id = live ? '' : ' data-shid="' + esc(s.id) + '"';
    const base = ' stroke="' + c + '" stroke-width="' + mkF(w) + '" fill="none" stroke-linecap="round" stroke-linejoin="round"';
    const hit = d => live ? '' : '<path class="mk-hit" d="' + d + '" stroke-width="' + mkF(Math.max(14, w + 10)) + '"' + id + '/>';
    if(s.k === 'pen' || s.k === 'hl'){ const d = 'M' + P.map(p => mkF(p[0]) + ' ' + mkF(p[1])).join(' L');
      return '<g class="mk-sh"' + id + '><path d="' + d + '"' + base + (s.k === 'hl' ? ' stroke-opacity=".38"' : '') + '/>' + hit(d) + '</g>'; }
    const [a, b] = [P[0], P[P.length - 1]];
    if(s.k === 'line' || s.k === 'arr'){ let d = 'M' + mkF(a[0]) + ' ' + mkF(a[1]) + ' L' + mkF(b[0]) + ' ' + mkF(b[1]);
      if(s.k === 'arr'){ const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.max(10, w * 4.2);
        d += ' M' + mkF(b[0] - L * Math.cos(ang - .45)) + ' ' + mkF(b[1] - L * Math.sin(ang - .45)) + ' L' + mkF(b[0]) + ' ' + mkF(b[1]) + ' L' + mkF(b[0] - L * Math.cos(ang + .45)) + ' ' + mkF(b[1] - L * Math.sin(ang + .45)); }
      return '<g class="mk-sh"' + id + '><path d="' + d + '"' + base + '/>' + hit(d) + '</g>'; }
    if(s.k === 'rect'){ const d = 'M' + mkF(a[0]) + ' ' + mkF(a[1]) + ' H' + mkF(b[0]) + ' V' + mkF(b[1]) + ' H' + mkF(a[0]) + 'Z'; return '<g class="mk-sh"' + id + '><path d="' + d + '"' + base + '/>' + hit(d) + '</g>'; }
    if(s.k === 'ell'){ const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, rx = Math.abs(b[0] - a[0]) / 2, ry = Math.abs(b[1] - a[1]) / 2;
      const d = 'M' + mkF(cx - rx) + ' ' + mkF(cy) + ' A' + mkF(rx) + ' ' + mkF(ry) + ' 0 1 0 ' + mkF(cx + rx) + ' ' + mkF(cy) + ' A' + mkF(rx) + ' ' + mkF(ry) + ' 0 1 0 ' + mkF(cx - rx) + ' ' + mkF(cy);
      return '<g class="mk-sh"' + id + '><path d="' + d + '"' + base + '/>' + hit(d) + '</g>'; }
    if(s.k === 'cloud'){ const d = mkCloud(a[0], a[1], b[0], b[1], w); return '<g class="mk-sh"' + id + '><path d="' + d + '"' + base + '/>' + hit(d) + '</g>'; }
    if(s.k === 'txt'){ const fs = 12 + (+s.w || 3) * 4; const L = String(s.tx || '').split('\n').slice(0, 30);
      const tw = Math.max(...L.map(l => l.length)) * fs * .56 + 14, th = L.length * fs * 1.35 + 10;
      return '<g class="mk-sh mk-tx"' + id + '><rect x="' + mkF(a[0] - tw) + '" y="' + mkF(a[1]) + '" width="' + mkF(tw) + '" height="' + mkF(th) + '" rx="4" fill="#fff" fill-opacity=".88" stroke="' + c + '" stroke-width="1.4"' + (live ? '' : id) + '/>'
        + '<text x="' + mkF(a[0] - 7) + '" y="' + mkF(a[1] + 5) + '" fill="' + c + '" font-size="' + fs + '" font-weight="700" direction="rtl" text-anchor="start" style="font-family:inherit">'
        + L.map((l, i) => '<tspan x="' + mkF(a[0] - 7) + '" dy="' + mkF(i ? fs * 1.35 : fs * 1.05) + '">' + esc(l || ' ') + '</tspan>').join('') + '</text></g>'; }
    return '';
  }
  function mkVisible(x){ const S = MK; if(S.show === 'none') return false; if(S.show === 'mine') return x.by === mkMe(); return true; }
  function mkPaintAll(){
    const S = MK; if(!S) return; const svg = S.m.querySelector('.mk-svg'), pins = S.m.querySelector('.mk-pins'); if(!svg || !pins) return;
    svg.innerHTML = S.o.sh.filter(s => s.pg === S.pg && mkVisible(s)).sort((a, b) => (a.at || 0) - (b.at || 0)).map(s => mkShapeSvg(s)).join('') + '<g class="mk-live"></g>';
    const all = mkCmOrder();
    pins.innerHTML = all.filter(c => c.pg === S.pg && mkVisible(c) && (S.filt !== 'open' || c.st !== 'done' || c.id === S.sel)).map(c => '<button type="button" class="mk-pin' + (c.st === 'done' ? ' done' : '') + (c.id === S.sel ? ' on' : '') + '" data-mkpin="' + esc(c.id) + '" style="left:' + (c.x * 100).toFixed(3) + '%;top:' + (c.y * 100).toFixed(3) + '%" title="' + esc((c.by || '') + ': ' + String(c.tx || '').slice(0, 80)) + '"><b>' + esc(toFa(c.no)) + '</b></button>').join('');
    const cn = S.m.querySelector('.mk-cn'), op = S.o.cm.filter(c => c.st !== 'done').length; if(cn){ cn.hidden = !op; cn.textContent = toFa(op); }
    mkSide();
  }
  /* شماره‌گذاری ثابت یادداشت‌ها: به ترتیب زمان ساخت در کل فایل */
  function mkCmOrder(){ const S = MK; return S.o.cm.slice().sort((a, b) => (a.at || 0) - (b.at || 0)).map((c, i) => Object.assign(c, {no: i + 1})); }

  /* ---------- فهرست یادداشت‌ها ---------- */
  function mkSide(){
    const S = MK; if(!S) return; const box = S.m.querySelector('.mk-side'); if(!box) return;
    const keep = box.querySelector('[data-mkdraft]'), draft = keep ? keep.value : '', rdK = {}; box.querySelectorAll('[data-mkrpin]').forEach(t => { if(t.value) rdK[t.dataset.mkrpin] = t.value; });
    const L = mkCmOrder(), op = L.filter(c => c.st !== 'done').length, dn = L.length - op;
    const vis = L.filter(c => S.filt === 'all' || (S.filt === 'open' ? c.st !== 'done' : c.st === 'done'));
    const byPg = new Map(); vis.forEach(c => { if(!byPg.has(c.pg)) byPg.set(c.pg, []); byPg.get(c.pg).push(c); });
    const shN = S.o.sh.length, ppl = Array.from(new Set(S.o.sh.concat(S.o.cm).map(x => x.by).filter(Boolean)));
    const one = c => { const mine = mkMine(c);
      return '<div class="mk-c' + (c.st === 'done' ? ' done' : '') + (c.id === S.sel ? ' on' : '') + '" data-mkc="' + esc(c.id) + '">'
        + '<div class="mk-ch"><span class="mk-no">' + esc(toFa(c.no)) + '</span>' + (typeof avatarHtml === 'function' ? avatarHtml(c.by, 'xs', true) : '') + '<span class="mk-who"><b>' + esc(c.by || '—') + '</b><small>' + mkAgo(c.at) + (S.N > 1 ? ' · صفحهٔ ' + toFa(c.pg) : '') + '</small></span>'
        +   (c.st === 'done' ? '<em class="mk-dn">' + MK_IC.ok + 'حل شد</em>' : '') + '</div>'
        + '<p class="mk-ctx">' + esc(c.tx || '') + '</p>'
        + (c.rp || []).map(r => '<div class="mk-rp"><b>' + esc(r.by || '') + '</b><small>' + mkAgo(r.at) + '</small><p>' + esc(r.tx || '') + '</p>'
          + (r.by === mkMe() || mkAdm() ? '<button type="button" class="mk-lk" data-mkrpdel="' + esc(c.id) + '|' + esc(String(r.at)) + '|' + esc(r.by) + '" aria-label="حذف پاسخ">' + MK_IC.del + '</button>' : '') + '</div>').join('')
        + (c.id === S.sel ? (S.ed ? '<div class="mk-rpf"><textarea rows="1" placeholder="پاسخ…" data-mkrpin="' + esc(c.id) + '">' + esc(rdK[c.id] || '') + '</textarea><button type="button" class="mk-b ic pri" data-mkrp="' + esc(c.id) + '" aria-label="فرستادن پاسخ">' + MK_IC.send + '</button></div>' : '')
          + '<div class="mk-cacts">' + (S.ed ? '<button type="button" class="mk-lk" data-mkdone="' + esc(c.id) + '">' + (c.st === 'done' ? 'باز کردن دوباره' : MK_IC.ok + 'حل شد') + '</button>' : '')
          + (mine ? '<button type="button" class="mk-lk bad" data-mkcdel="' + esc(c.id) + '">' + MK_IC.del + 'حذف</button>' : '') + '</div>' : '')
        + '</div>'; };
    box.innerHTML = '<div class="mk-sh-h"><b>یادداشت‌ها</b><button type="button" class="mk-b ic mk-sidex" data-mkside="1" aria-label="بستن فهرست">' + MK_IC.x + '</button></div>'
      + '<div class="mk-seg" role="tablist">' + [['open', 'باز', op], ['done', 'حل‌شده', dn], ['all', 'همه', L.length]].map(t => '<button type="button" role="tab" data-mkfilt="' + t[0] + '"' + (S.filt === t[0] ? ' class="on"' : '') + '>' + t[1] + ' <i>' + toFa(t[2]) + '</i></button>').join('') + '</div>'
      + (S.pendC ? '<div class="mk-new"><b>یادداشت تازه' + (S.N > 1 ? ' · صفحهٔ ' + toFa(S.pendC.pg) : '') + '</b><textarea rows="3" placeholder="مثلاً: ارتفاع زیر تیر با نقشهٔ سازه هم‌خوان نیست" data-mkdraft="1">' + esc(draft) + '</textarea>'
        + '<span><button type="button" class="mk-b pri" data-mkcadd="1">' + MK_IC.send + '<span>ثبت یادداشت</span></button><button type="button" class="mk-b" data-mkccan="1">انصراف</button></span></div>' : '')
      + '<div class="mk-cl">' + (vis.length ? Array.from(byPg.keys()).sort((a, b) => a - b).map(p => (S.N > 1 && byPg.size > 1 ? '<div class="mk-pgh" data-mkgopg="' + p + '">صفحهٔ ' + toFa(p) + '</div>' : '') + byPg.get(p).map(one).join('')).join('')
        : '<div class="mk-emp">' + MK_IC.cm + '<b>' + (L.length ? 'یادداشتی در این دسته نیست' : 'هنوز یادداشتی نیست') + '</b><small>' + (S.ed ? 'ابزار «یادداشت» را بزنید و روی هر جای فایل بزنید.' : '') + '</small></div>') + '</div>'
      + '<div class="mk-ly"><span>' + toFa(shN) + ' نشانه' + (ppl.length ? ' از ' + toFa(ppl.length) + ' نفر' : '') + '</span><label>' + MK_IC.eye + '<select data-mkshow="1">'
      + [['all', 'همه'], ['mine', 'فقط من'], ['none', 'پنهان']].map(o => '<option value="' + o[0] + '"' + (S.show === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></label></div>';
    const d = box.querySelector('[data-mkdraft]'); if(d && S.pendC && !draft) setTimeout(() => { try{ d.focus(); }catch(e){} }, 30);
  }

  /* ---------- رویدادها ---------- */
  function mkToolsPaint(){ const S = MK; if(!S) return;
    S.m.querySelectorAll('[data-mktool]').forEach(b => b.classList.toggle('on', b.dataset.mktool === S.tool));
    S.m.querySelectorAll('[data-mkcol]').forEach(b => b.classList.toggle('on', b.dataset.mkcol === S.col));
    S.m.querySelectorAll('[data-mkw]').forEach(b => b.classList.toggle('on', +b.dataset.mkw === S.w));
    const u = S.m.querySelector('[data-mkundo]'), r = S.m.querySelector('[data-mkredo]'); if(u) u.disabled = !S.undo.length; if(r) r.disabled = !S.redo.length;
    S.m.classList.toggle('t-pan', S.tool === 'pan'); S.m.classList.toggle('t-er', S.tool === 'er'); }
  /* تاریخچه: هر کار = {add:[شکل…], del:[شکل…]} تا برگرداندن دقیق باشد */
  function mkDo(op){ const S = MK; mkApply(op, false); S.undo.push(op); if(S.undo.length > 100) S.undo.shift(); S.redo = []; mkToolsPaint(); mkPaintAll(); mkSaveSoon(); }
  function mkApply(op, rev){ const S = MK; const add = rev ? op.del : op.add, del = rev ? op.add : op.del;
    (del || []).forEach(x => { const L = x.__cm ? S.o.cm : S.o.sh, i = L.findIndex(y => y.id === x.id); if(i >= 0) L.splice(i, 1); if(S.o.dx.indexOf(x.id) < 0) S.o.dx.push(x.id); });
    (add || []).forEach(x => { const L = x.__cm ? S.o.cm : S.o.sh; const y = Object.assign({}, x); delete y.__cm; if(!L.some(z => z.id === y.id)) L.push(y); S.o.dx = S.o.dx.filter(d => d !== y.id); }); }
  function mkLocal(e){ const S = MK, st = S.m.querySelector('.mk-stage').getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - st.left) / st.width)), Math.max(0, Math.min(1, (e.clientY - st.top) / st.height))]; }
  function mkTextAsk(p){
    const S = MK, st = S.m.querySelector('.mk-stage'), old = st.querySelector('.mk-tin'); if(old) old.remove();
    const box = document.createElement('div'); box.className = 'mk-tin'; box.style.left = (p[0] * 100) + '%'; box.style.top = (p[1] * 100) + '%';
    box.innerHTML = '<textarea rows="2" placeholder="متن…" style="color:' + esc(S.col) + '"></textarea><span><button type="button" class="mk-b pri" data-mktok="1">' + MK_IC.ok + '</button><button type="button" class="mk-b" data-mktno="1">' + MK_IC.x + '</button></span>';
    st.appendChild(box); const ta = box.querySelector('textarea'); setTimeout(() => ta.focus(), 20);
    const done = ok => { const t = ta.value.trim(); box.remove(); if(ok && t) mkDo({add: [{id: fxId(), pg: S.pg, k: 'txt', c: S.col, w: S.w, p: [p], tx: t.slice(0, 600), by: mkMe(), at: Date.now()}]}); };
    box.addEventListener('pointerdown', e => e.stopPropagation());
    box.querySelector('[data-mktok]').onclick = () => done(true); box.querySelector('[data-mktno]').onclick = () => done(false);
    ta.addEventListener('keydown', e => { if(e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); done(true); } if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); done(false); } });
  }
  function mkSelect(id, scroll){
    const S = MK; S.sel = id; const c = S.o.cm.find(x => x.id === id);
    if(c && c.pg !== S.pg){ mkPage(c.pg).then(() => mkSelect(id, true)); return; }
    if(!S.side){ S.side = true; S.m.classList.add('side-on'); }
    mkPaintAll();
    if(scroll){ const pin = S.m.querySelector('[data-mkpin="' + CSS.escape(id) + '"]'); if(pin) pin.scrollIntoView({block: 'center', inline: 'center', behavior: 'smooth'}); }
    const it = S.m.querySelector('[data-mkc="' + CSS.escape(id) + '"]'); if(it) it.scrollIntoView({block: 'nearest', behavior: 'smooth'});
  }
  function mkBind(m){
    const S = MK;
    S.onRz = () => { if(MK !== S || !S.base) return; const b = mkFitW(); if(Math.abs(b - S.base) > 4){ S.base = b; mkSize(); clearTimeout(S.zt); S.zt = setTimeout(mkDraw, 200); } };
    window.addEventListener('resize', S.onRz);
    S.onKey = e => { if(MK !== S) return; const tg = e.target, typing = tg && /^(TEXTAREA|INPUT|SELECT)$/.test(tg.tagName);
      if(e.key === 'Escape' && !typing){ e.preventDefault(); e.stopPropagation(); if(S.pendC){ S.pendC = null; mkSide(); return; } mkClose(); return; }
      if(typing) return;
      if((e.ctrlKey || e.metaKey) && /^z$/i.test(e.key)){ e.preventDefault(); (e.shiftKey ? mkRedo : mkUndo)(); return; }
      if(e.key === 'PageDown' || (e.key === 'ArrowLeft' && S.N > 1)){ e.preventDefault(); mkPage(S.pg + 1); } else if(e.key === 'PageUp' || (e.key === 'ArrowRight' && S.N > 1)){ e.preventDefault(); mkPage(S.pg - 1); } };
    document.addEventListener('keydown', S.onKey, true);
    m.addEventListener('click', async e => {
      const t = e.target.closest('button, [data-mkgopg]'); if(!t || MK !== S) return;
      const d = t.dataset;
      if(d.mkx){ mkClose(); return; }
      if(d.mktool){ S.tool = d.mktool; mkToolsPaint(); return; }
      if(d.mkcol){ S.col = d.mkcol; mkToolsPaint(); if(S.tool === 'pan' || S.tool === 'er' || S.tool === 'cm'){ S.tool = 'pen'; mkToolsPaint(); } return; }
      if(d.mkw){ S.w = +d.mkw; mkToolsPaint(); return; }
      if(d.mkundo){ mkUndo(); return; } if(d.mkredo){ mkRedo(); return; }
      if(d.mkpg){ mkPage(S.pg + (+d.mkpg)); return; }
      if(d.mkgopg){ mkPage(+d.mkgopg); return; }
      if(d.mkz != null){ const k = +d.mkz; if(!k){ S.z = 1; S.base = mkFitW(); mkSize(); mkDraw(); } else mkZoom(S.z * (k > 0 ? 1.35 : 1 / 1.35)); return; }
      if(d.mkside){ S.side = !S.side; m.classList.toggle('side-on', S.side); setTimeout(S.onRz, 260); return; }
      if(d.mkfilt){ S.filt = d.mkfilt; mkPaintAll(); return; }
      if(d.mkexp){ mkExport(t); return; }
      if(d.mkpin){ mkSelect(d.mkpin); return; }
      if(d.mkccan){ S.pendC = null; mkSide(); return; }
      if(d.mkcadd){ const ta = m.querySelector('[data-mkdraft]'), tx = ta ? ta.value.trim() : ''; if(!tx){ if(ta) ta.focus(); return; }
        const c = Object.assign({}, S.pendC, {id: fxId(), tx: tx.slice(0, 2000), by: mkMe(), at: Date.now(), st: 'open', rp: [], __cm: 1}); S.pendC = null; S.filt = S.filt === 'done' ? 'open' : S.filt;
        mkDo({add: [c]}); mkSelect(c.id); return; }
      if(d.mkrp){ const ta = m.querySelector('[data-mkrpin="' + CSS.escape(d.mkrp) + '"]'), tx = ta ? ta.value.trim() : ''; if(!tx) return; const c = S.o.cm.find(x => x.id === d.mkrp); if(!c) return;
        c.rp = (c.rp || []).concat([{by: mkMe(), at: Date.now(), tx: tx.slice(0, 2000)}]); ta.value = ''; mkPaintAll(); mkSaveSoon(); return; }
      if(d.mkrpdel){ const [cid, at, by] = d.mkrpdel.split('|'); const c = S.o.cm.find(x => x.id === cid); if(!c) return; c.rp = (c.rp || []).filter(r => !(String(r.at) === at && r.by === by));
        S.o.dx.push('r' + at + by); mkPaintAll(); mkSaveSoon(); return; }
      if(d.mkdone){ const c = S.o.cm.find(x => x.id === d.mkdone); if(!c) return; c.st = c.st === 'done' ? 'open' : 'done'; c.su = Date.now(); c.sb = mkMe(); mkPaintAll(); mkSaveSoon(); return; }
      if(d.mkcdel){ const c = S.o.cm.find(x => x.id === d.mkcdel); if(!c || !mkMine(c)) return; if(S.sel === c.id) S.sel = ''; mkDo({del: [Object.assign({}, c, {__cm: 1})]}); return; }
    });
    m.addEventListener('click', e => { const c0 = e.target.closest('[data-mkc]'); if(c0 && !e.target.closest('textarea, button, select') && MK === S && S.sel !== c0.dataset.mkc) mkSelect(c0.dataset.mkc, true); });
    m.addEventListener('change', e => { const s = e.target.closest('[data-mkshow]'); if(s && MK === S){ S.show = s.value; mkPaintAll(); } });
    m.addEventListener('keydown', e => { const ta = e.target.closest('[data-mkrpin]'); if(ta && e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); const b = m.querySelector('[data-mkrp="' + CSS.escape(ta.dataset.mkrpin) + '"]'); if(b) b.click(); } });
    /* بوم: کشیدن، دو انگشت = بزرگ‌نمایی، چرخ + Ctrl = بزرگ‌نمایی */
    const view = m.querySelector('.mk-view'); const P = new Map(); let dr = null, pin = null, pan = null;
    view.addEventListener('wheel', e => { if(!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); mkZoom(S.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .002)), e.clientX, e.clientY); }, {passive: false});
    view.addEventListener('pointerdown', e => {
      if(MK !== S || e.target.closest('.mk-pin, .mk-tin, button')) return;
      const stage = view.querySelector('.mk-stage'); if(!stage || !stage.querySelector('.mk-svg')) return;
      P.set(e.pointerId, {x: e.clientX, y: e.clientY});
      if(P.size === 2){ if(dr){ dr = null; const lv = view.querySelector('.mk-live'); if(lv) lv.innerHTML = ''; } const [a, b] = Array.from(P.values()); pin = {d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: S.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2}; pan = null; return; }
      if(P.size > 2) return;
      if(S.tool === 'pan' || e.button === 1 || (e.pointerType === 'mouse' && e.button !== 0)){ pan = {x: e.clientX, y: e.clientY, sl: view.scrollLeft, st: view.scrollTop}; try{ view.setPointerCapture(e.pointerId); }catch(er){} return; }
      if(!S.ed) return;
      if(!e.target.closest('.mk-stage')) return;
      const p = mkLocal(e);
      if(S.tool === 'er'){ const h = e.target.closest('[data-shid]'); if(h){ const s = S.o.sh.find(x => x.id === h.dataset.shid); if(s){ if(mkMine(s)) mkDo({del: [s]}); else try{ shrToast('فقط نشانه‌های خودتان را می‌توانید پاک کنید'); }catch(er){} } } return; }
      if(S.tool === 'txt'){ e.preventDefault(); setTimeout(() => mkTextAsk(p), 0); return; }
      if(S.tool === 'cm'){ e.preventDefault(); S.pendC = {pg: S.pg, x: p[0], y: p[1]}; S.sel = ''; if(!S.side){ S.side = true; m.classList.add('side-on'); setTimeout(S.onRz, 260); } mkPaintAll();
        const pins = view.querySelector('.mk-pins'); pins.insertAdjacentHTML('beforeend', '<span class="mk-pin new" style="left:' + (p[0] * 100) + '%;top:' + (p[1] * 100) + '%"><b>+</b></span>'); return; }
      e.preventDefault(); try{ view.setPointerCapture(e.pointerId); }catch(er){}
      dr = {id: e.pointerId, s: {id: fxId(), pg: S.pg, k: S.tool, c: S.col, w: S.w, p: [p], by: mkMe()}};
    });
    view.addEventListener('pointermove', e => {
      if(!P.has(e.pointerId) || MK !== S) return; P.set(e.pointerId, {x: e.clientX, y: e.clientY});
      if(pin && P.size >= 2){ const [a, b] = Array.from(P.values()), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; view.scrollLeft -= mx - pin.mx; view.scrollTop -= my - pin.my; pin.mx = mx; pin.my = my; mkZoom(pin.z * (Math.hypot(a.x - b.x, a.y - b.y) || 1) / pin.d, mx, my); return; }
      if(pan){ view.scrollLeft = pan.sl - (e.clientX - pan.x); view.scrollTop = pan.st - (e.clientY - pan.y); return; }
      if(!dr || dr.id !== e.pointerId) return;
      const p = mkLocal(e), s = dr.s;
      if(s.k === 'pen' || s.k === 'hl'){ const q = s.p[s.p.length - 1]; if(Math.hypot((p[0] - q[0]) * 1000, (p[1] - q[1]) * mkH()) < 1.6) return; s.p.push(p); }
      else s.p = [s.p[0], p];
      const lv = view.querySelector('.mk-live'); if(lv) lv.innerHTML = mkShapeSvg(s, true);
    });
    const up = e => {
      P.delete(e.pointerId); if(P.size < 2) pin = null; if(!P.size) pan = null;
      if(!dr || dr.id !== e.pointerId || MK !== S) return;
      const s = dr.s; dr = null; const lv = view.querySelector('.mk-live'); if(lv) lv.innerHTML = '';
      if(e.type === 'pointercancel') return;
      const a = s.p[0], b = s.p[s.p.length - 1], big = Math.hypot((b[0] - a[0]) * 1000, (b[1] - a[1]) * mkH());
      if((s.k === 'pen' || s.k === 'hl') ? s.p.length < 2 : big < 6) return;
      s.p = s.p.map(q => [Math.round(q[0] * 1e4) / 1e4, Math.round(q[1] * 1e4) / 1e4]); s.at = Date.now();
      mkDo({add: [s]});
    };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    let dbl = 0; view.addEventListener('pointerup', e => { if(S.tool !== 'pan' || e.pointerType !== 'touch') return; const n = Date.now(); if(n - dbl < 300){ mkZoom(S.z > 1.3 ? 1 : 2.4, e.clientX, e.clientY); dbl = 0; } else dbl = n; });
  }
  function mkUndo(){ const S = MK; if(!S || !S.undo.length) return; const op = S.undo.pop(); mkApply(op, true); S.redo.push(op); mkToolsPaint(); mkPaintAll(); mkSaveSoon(); }
  function mkRedo(){ const S = MK; if(!S || !S.redo.length) return; const op = S.redo.pop(); mkApply(op, false); S.undo.push(op); mkToolsPaint(); mkPaintAll(); mkSaveSoon(); }

  /* ---------- خروجی PDF: هر صفحه با نشانه‌ها و شمارهٔ یادداشت‌ها، و در پایان برگهٔ فهرست یادداشت‌ها ---------- */
  async function mkExport(btn){
    const S = MK; if(!S || btn.classList.contains('busy')) return;
    btn.classList.add('busy'); const lb = btn.querySelector('span'), lb0 = lb ? lb.textContent : '';
    try{
      if(!window.jspdf) await fvLib('jspdf', 'lib/jspdf-2.5.1.umd.min.js');
      const {jsPDF} = window.jspdf; let pdf = null; const L = mkCmOrder();
      const svgImg = (W, H, pg) => new Promise(ok => {
        const body = S.o.sh.filter(s => s.pg === pg).sort((a, b) => (a.at || 0) - (b.at || 0)).map(s => mkShapeSvg(s, true)).join('')
          + L.filter(c => c.pg === pg).map(c => { const x = c.x * 1000, y = c.y * 1000 * S.ratio; return '<g><circle cx="' + mkF(x) + '" cy="' + mkF(y) + '" r="13" fill="' + (c.st === 'done' ? '#1f9d55' : '#e5484d') + '" stroke="#fff" stroke-width="2.5"/><text x="' + mkF(x) + '" y="' + mkF(y + 5) + '" fill="#fff" font-size="14" font-weight="700" text-anchor="middle" font-family="Tahoma, sans-serif">' + c.no + '</text></g>'; }).join('');
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 1000 ' + (1000 * S.ratio).toFixed(2) + '" style="font-family:Tahoma, sans-serif">' + body + '</svg>';
        const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
      for(let i = 1; i <= S.N; i++){
        if(lb) lb.textContent = 'صفحهٔ ' + toFa(i) + ' از ' + toFa(S.N) + '…';
        let c, w, h;
        if(S.pdf){ const pg = await S.pdf.getPage(i), v1 = pg.getViewport({scale: 1}), sc = Math.min(2.2, 2600 / Math.max(v1.width, v1.height)), vp = pg.getViewport({scale: sc});
          c = document.createElement('canvas'); c.width = Math.floor(vp.width); c.height = Math.floor(vp.height); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
          await pg.render({canvasContext: x, viewport: vp}).promise; w = v1.width; h = v1.height; }
        else{ const k = Math.min(1, 3000 / Math.max(S.img.naturalWidth, S.img.naturalHeight)); c = document.createElement('canvas'); c.width = Math.round(S.img.naturalWidth * k); c.height = Math.round(S.img.naturalHeight * k);
          const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(S.img, 0, 0, c.width, c.height); w = 595; h = 595 * S.img.naturalHeight / S.img.naturalWidth; }
        const ratio0 = S.ratio; S.ratio = c.height / c.width; const ov = await svgImg(c.width, c.height, i); S.ratio = ratio0;
        if(ov) c.getContext('2d').drawImage(ov, 0, 0, c.width, c.height);
        const o = w > h ? 'l' : 'p'; if(!pdf) pdf = new jsPDF({orientation: o, unit: 'pt', format: [w, h]}); else pdf.addPage([w, h], o);
        pdf.addImage(c.toDataURL('image/jpeg', .86), 'JPEG', 0, 0, w, h); c.width = c.height = 0;
      }
      /* فهرست یادداشت‌ها (متن فارسی با بوم مرورگر کشیده می‌شود تا حروف درست بچسبند) */
      if(L.length){
        const W = 1240, H = 1754, pad = 80; let c = null, x = null, y = 0;
        const page = () => { if(c){ pdf.addPage([595, 842], 'p'); pdf.addImage(c.toDataURL('image/jpeg', .9), 'JPEG', 0, 0, 595, 842); }
          c = document.createElement('canvas'); c.width = W; c.height = H; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.direction = 'rtl'; x.textAlign = 'right'; y = pad; };
        const wrap = (t, mw) => { const out = []; String(t || '').split('\n').forEach(par => { let line = ''; par.split(' ').forEach(wd => { const tt = line ? line + ' ' + wd : wd; if(x.measureText(tt).width > mw && line){ out.push(line); line = wd; } else line = tt; }); out.push(line); }); return out; };
        page(); x.fillStyle = '#111827'; x.font = '700 34px Vazirmatn, Tahoma, sans-serif'; x.fillText('یادداشت‌های ' + (S.a.name || 'فایل'), W - pad, y + 30); y += 70;
        x.font = '400 22px Vazirmatn, Tahoma, sans-serif'; x.fillStyle = '#6b7280'; x.fillText((S.title ? S.title + ' · ' : '') + toFa(L.length) + ' یادداشت · ' + toFa(new Date().toLocaleDateString('fa-IR')), W - pad, y); y += 50;
        L.forEach(cm => {
          x.font = '400 24px Vazirmatn, Tahoma, sans-serif'; const body = wrap(cm.tx, W - pad * 2 - 70), reps = (cm.rp || []).map(r => [r.by + ': ', wrap(r.tx, W - pad * 2 - 110)]);
          const need = 50 + body.length * 36 + reps.reduce((s, r) => s + 30 + r[1].length * 32, 0) + 30; if(y + need > H - pad) page();
          x.fillStyle = cm.st === 'done' ? '#1f9d55' : '#e5484d'; x.beginPath(); x.arc(W - pad - 22, y + 18, 22, 0, Math.PI * 2); x.fill();
          x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 22px Tahoma, sans-serif'; x.fillText(String(cm.no), W - pad - 22, y + 26); x.textAlign = 'right';
          x.fillStyle = '#111827'; x.font = '700 24px Vazirmatn, Tahoma, sans-serif'; x.fillText((cm.by || '') + (S.N > 1 ? ' · صفحهٔ ' + toFa(cm.pg) : '') + (cm.st === 'done' ? ' · حل شد' : ''), W - pad - 64, y + 26); y += 50;
          x.font = '400 24px Vazirmatn, Tahoma, sans-serif'; x.fillStyle = '#1f2937'; body.forEach(l => { x.fillText(l, W - pad - 64, y + 20); y += 36; });
          reps.forEach(r => { y += 6; x.fillStyle = '#6b7280'; x.font = '700 21px Vazirmatn, Tahoma, sans-serif'; x.fillText('↩ ' + r[0], W - pad - 100, y + 18); y += 28; x.font = '400 21px Vazirmatn, Tahoma, sans-serif'; x.fillStyle = '#374151'; r[1].forEach(l => { x.fillText(l, W - pad - 100, y + 18); y += 32; }); });
          y += 18; x.strokeStyle = '#e5e7eb'; x.lineWidth = 2; x.beginPath(); x.moveTo(pad, y); x.lineTo(W - pad, y); x.stroke(); y += 22; });
        pdf.addPage([595, 842], 'p'); pdf.addImage(c.toDataURL('image/jpeg', .9), 'JPEG', 0, 0, 595, 842);
      }
      const nm = String(S.a.name || 'file').replace(/\.[^.]+$/, '') + ' - نشانه‌گذاری.pdf';
      pdf.save(nm);
    }catch(er){ try{ shrToast('خروجی ساخته نشد: ' + (er && er.message || er)); }catch(e){} }
    finally{ btn.classList.remove('busy'); if(lb) lb.textContent = lb0; }
  }

