  /* ====== مدارک و مکاتبات: بررسی مدرک‌ها ======
     فهرست مدرک‌ها، خود نقشه با نظرهای سنجاق‌شده و کد نتیجهٔ A تا D. نیمه‌کاره روی همین دستگاه می‌ماند؛ «صدور نتیجه» به ibDecide (composer.js) می‌رسد.
     تصویر: عکس یا صفحهٔ PDF؛ بزرگ‌نمایی با چرخ ماوس، دو انگشت یا دکمه، جابه‌جایی با کشیدن، زدن روی نقشه = نظر تازه همان‌جا. */
  const mdkRvKey = id => 'siteLogM.mdkRv@' + id;
  const mdkRvGet = id => { try{ return JSON.parse(localStorage.getItem(mdkRvKey(id)) || 'null') || {}; }catch(e){ return {}; } };
  const mdkRvPut = (id, v) => { try{ if(v) localStorage.setItem(mdkRvKey(id), JSON.stringify(v)); else localStorage.removeItem(mdkRvKey(id)); }catch(e){} };
  /* نتیجهٔ هر مدرک تا این لحظه: {rv, cm: [{t, p, x, y}]} */
  const mdkRvD = (o, i) => { const s = MDK.rv.st[i]; return s || (MDK.rv.st[i] = {rv: o.docs[i].rv || '', cm: ltCmOf(o.docs[i])}); };
  function mdkRvOpen(id){ const o = ib.list.find(x => x.id === id); if(!o || !o.docs || !o.docs.length) return; if(MDK.ed) MDK.ed = 0;
    MDK.rv = {id, i: 0, pg: 1, n: 1, z: 1, x: 0, y: 0, rot: 0, st: mdkRvGet(id), view: 0}; const k = o.docs.findIndex((d, i) => !mdkRvD(o, i).rv); MDK.rv.i = Math.max(0, k); MDK.key = ''; if(!hmbMob() && CHT.m !== 'page') chtSize('page'); else ibRender(); window.chtDocStep(); }
  const mdkRvFile = d => { const F = mdkFl(d.files).concat(mdkFl(d.src)); return F.find(a => /^(pdf|img)$/.test(ATT_KIND(a.ext))) || null; };
  const mdkRvPrev = (o, d) => { const p = o.prev && ib.list.find(x => x.id === o.prev); return p && p.docs ? p.docs.find(x => x.code && d.code && x.code.replace(/-[PC]\d+$/, '') === d.code.replace(/-[PC]\d+$/, '') || normName(x.ti) === normName(d.ti)) : null; };

  function mdkRvListHtml(o){ return o.docs.map((d, i) => { const s = mdkRvD(o, i), a = mdkRvFile(d); return '<button type="button" class="mdk-rd' + (i === MDK.rv.i ? ' on' : '') + '" data-mdkri="' + i + '">' + mdkTh(a) + '<span class="mdk-x1"><b title="' + esc(toFa(d.ti || '')) + '">' + esc(toFa(d.ti || d.code || '')) + '</b><small>' + (s.cm.length ? toFa(s.cm.length) + ' نظر' : '<bdi dir="ltr">' + esc(mdkTail(d).rv) + '</bdi>') + '</small></span>' + (s.rv ? mdkK(s.rv) : '<i class="mdk-k no" title="بررسی نشده"></i>') + '</button>'; }).join(''); }
  function mdkRvSideHtml(o){ const d = o.docs[MDK.rv.i], s = mdkRvD(o, MDK.rv.i), pv = mdkRvPrev(o, d), old = pv ? ltCmOf(pv) : [];
    return '<h4>کد نتیجهٔ بررسی</h4><div class="mdk-ab4" role="radiogroup">' + LT_RV.map(r => '<button type="button" role="radio" aria-checked="' + (s.rv === r[0]) + '" class="' + (s.rv === r[0] ? 'on' : '') + '" data-mdkrv4="' + r[0] + '" style="--h:var(--hs-' + r[2] + ');--c:var(--hm-' + r[2] + ')"><b>' + r[0] + '</b><span>' + r[1] + '</span></button>').join('') + '</div>'
      + '<h4>برگ اظهارنظر (CRS)' + (s.cm.length ? '<i>' + toFa(s.cm.length) + '</i>' : '') + '</h4><div class="mdk-cms">' + s.cm.map((c, k) => '<div class="mdk-cr" data-mdkci="' + k + '"><i' + (c.p ? ' class="pn"' : '') + '>' + toFa(k + 1) + '</i><textarea rows="1" data-mdkct="' + k + '" placeholder="نظر خود را بنویسید" aria-label="نظر ' + toFa(k + 1) + '">' + esc(c.t) + '</textarea>' + chtIb('data-mdkcx="' + k + '"', 'حذف نظر', 'x') + '</div>').join('') + '</div>'
      + '<button type="button" class="mdk-lk" data-mdkcn="1">' + icon('plus') + 'نظر بدون جای مشخص</button>'
      + (old.length ? '<details class="mdk-hs"><summary>نظرهای ویرایش قبل<i>' + toFa(old.length) + '</i></summary><ol class="mdk-ol">' + old.map(c => '<li>' + esc(toFa(c.t)) + '</li>').join('') + '</ol></details>' : ''); }
  function mdkRvBarHtml(o){ const n = o.docs.filter((d, i) => mdkRvD(o, i).rv).length, N = o.docs.length; return '<span class="mdk-pg"><b>' + toFa(n) + ' از ' + toFa(N) + ' بررسی شد</b><i><u style="width:' + Math.round(n / N * 100) + '%"></u></i></span>' + (n < N ? '<button type="button" class="bt g" data-mdkall="A"><span>بقیه: تأیید</span></button>' : '') + '<button type="button" class="bt p" data-mdkgo="1"' + (n < N ? ' disabled' : '') + '>' + icon('check') + '<span>صدور نتیجهٔ ' + (N > 1 ? toFa(N) + ' مدرک' : 'مدرک') + '</span></button>'; }
  function mdkRvTopHtml(o){ const d = o.docs[MDK.rv.i], pv = mdkRvPrev(o, d), F = mdkFl(d.files).concat(mdkFl(d.src)), L = F.concat(pv ? mdkFl(pv.files) : []);
    return '<div data-fvl="' + esc(L.map(a => a.full).join('\n')) + '" data-fvtitle="' + esc(d.ti || '') + '"><div><b title="' + esc(toFa(d.ti || '')) + '">' + esc(toFa(d.ti || '')) + '</b><small><bdi dir="ltr">' + esc(d.code || '') + '</bdi></small></div>'
      + (pv && mdkFl(pv.files).length ? '<button type="button" class="bt g" data-fv="' + F.length + '"><span>ویرایش قبلی</span></button>' : '') + (F.length ? '<button type="button" class="ib" data-fv="0" title="باز کردن فایل" aria-label="باز کردن فایل">' + icon('arrow-square-out') + '</button>' : '') + '</div>'; }
  function mdkRvHtml(o){ const V = MDK.rv.view;
    return '<section class="mdk-rv v' + V + '" data-ibbox="' + esc(o.id) + '">' + mdkHd(null, 'بررسی ' + mdkTi(o), mdkNo(o) ? mdkLtr(mdkNo(o)) : '')
      + '<div class="mdk-sg" role="tablist">' + [['نقشه', 0], ['نتیجه و نظرها', 1], ['مدرک‌ها', 2]].map(x => '<button type="button" role="tab" data-mdkvw="' + x[1] + '" class="' + (V === x[1] ? 'on' : '') + '">' + x[0] + '</button>').join('') + '</div>'
      + '<div class="mdk-r3"><aside class="mdk-rl"><h4>مدرک‌ها<i>' + toFa(o.docs.length) + '</i></h4><div data-mdkp="l">' + mdkRvListHtml(o) + '</div></aside>'
      + '<div class="mdk-vw"><div class="mdk-vt" data-mdkp="t">' + mdkRvTopHtml(o) + '</div><div class="mdk-cv" data-uikeep="1"><div class="mdk-cs"></div><p></p></div>'
      + '<div class="mdk-zb">' + chtIb('data-mdkz="-1"', 'کوچک‌تر', 'magnifying-glass-minus') + chtIb('data-mdkz="0"', 'اندازهٔ صفحه', 'corners-out') + chtIb('data-mdkz="1"', 'بزرگ‌تر', 'magnifying-glass-plus') + chtIb('data-mdkz="r"', 'چرخاندن', 'arrow-clockwise') + '<span class="mdk-pgs" hidden>' + chtIb('data-mdkpp="-1"', 'صفحهٔ قبل', 'caret-right') + '<b></b>' + chtIb('data-mdkpp="1"', 'صفحهٔ بعد', 'caret-left') + '</span></div></div>'
      + '<aside class="mdk-rs" data-mdkp="s">' + mdkRvSideHtml(o) + '</aside></div><div class="mdk-ab" data-mdkp="b">' + mdkRvBarHtml(o) + '</div></section>'; }
  /* فقط تکه‌ای که عوض شده دوباره کشیده می‌شود تا نقشه و نوشته سر جایشان بمانند */
  function mdkRvSync(w){ const o = mdkCur(); if(!o || !MDK.rv) return; const H = {l: mdkRvListHtml, t: mdkRvTopHtml, s: mdkRvSideHtml, b: mdkRvBarHtml}; (w || 'lsb').split('').forEach(k => { const e = mdkBox.querySelector('[data-mdkp="' + k + '"]'); if(e) uiPaint(e, H[k](o), {own: '.mdk-im'}); }); mdkThumbs(mdkBox); mdkTaFit(); mdkRvPut(o.id, MDK.rv.st); mdkPins(); }
  const mdkTaFit = () => mdkBox.querySelectorAll('[data-mdkct]').forEach(t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; });
  function mdkRvOn(){ mdkThumbs(mdkBox); mdkTaFit(); mdkRvDraw(); }

  /* ---- نقشه ---- */
  const mdkCv = () => mdkBox.querySelector('.mdk-cv');
  async function mdkRvDraw(){
    const cv = mdkCv(), o = mdkCur(), R = MDK.rv; if(!cv || !o || !R) return; const d = o.docs[R.i], a = mdkRvFile(d), cs = cv.querySelector('.mdk-cs'), no = cv.querySelector('p'), tk = R.tk = {}; R.z = 1; R.x = R.y = 0; cs.replaceChildren(); no.textContent = a ? 'در حال آماده شدن نقشه…' : mdkFl(d.files).concat(mdkFl(d.src)).length ? 'این فایل این‌جا تصویر ندارد؛ با دکمهٔ بالا بازش کنید.' : 'این مدرک فایلی ندارد.'; cv.classList.toggle('nil', !a); R.n = 1; mdkPgs(); if(!a) return;
    try{ let el; if(ATT_KIND(a.ext) === 'img'){ const u = await mdkPic(a.full); el = new Image(); el.alt = ''; el.src = u; await el.decode(); } else { const doc = await fvPdfDoc(a); if(MDK.rv !== R || R.tk !== tk) return; R.n = doc.numPages; R.pg = Math.min(R.pg, R.n); el = await fvPageCv(await doc.getPage(R.pg), Math.min(3200, Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1) * 1.6))); }
      if(MDK.rv !== R || R.tk !== tk || !cv.isConnected) return; no.textContent = ''; R.w = el.naturalWidth || el.width; R.h = el.naturalHeight || el.height; cs.replaceChildren(el); mdkPgs(); mdkFit(); mdkPins(); chtRun1(el, [{opacity: 0}, {opacity: 1}], {duration: 240}); }
    catch(e){ if(R.tk === tk){ no.textContent = 'تصویر این فایل باز نشد؛ با دکمهٔ بالا فایل را باز کنید.'; cv.classList.add('nil'); } } }
  function mdkPgs(){ const p = mdkBox.querySelector('.mdk-pgs'); if(!p) return; p.hidden = MDK.rv.n < 2; p.querySelector('b').textContent = toFa(MDK.rv.pg) + ' از ' + toFa(MDK.rv.n); }
  /* اندازهٔ تصویر در قاب؛ x و y جابه‌جایی مرکز، z بزرگ‌نمایی، rot چرخش */
  function mdkFit(){ const cv = mdkCv(), R = MDK.rv; if(!cv || !R || !R.w) return; const cs = cv.querySelector('.mdk-cs'), q = R.rot % 180 !== 0, W = cv.clientWidth - 24, H = cv.clientHeight - 24, k = Math.min(W / (q ? R.h : R.w), H / (q ? R.w : R.h)), w = R.w * k * R.z, h = R.h * k * R.z, mx = Math.max(0, ((q ? h : w) - W) / 2), my = Math.max(0, ((q ? w : h) - H) / 2);
    R.x = Math.max(-mx, Math.min(mx, R.x)); R.y = Math.max(-my, Math.min(my, R.y)); cs.style.cssText = 'width:' + w + 'px;height:' + h + 'px;transform:translate(-50%,-50%) translate(' + R.x + 'px,' + R.y + 'px) rotate(' + R.rot + 'deg);--rt:' + -R.rot + 'deg'; cv.classList.toggle('big', R.z > 1.01); }
  function mdkPins(){ const cv = mdkCv(), o = mdkCur(), R = MDK.rv; if(!cv || !o || !R) return; const cs = cv.querySelector('.mdk-cs'); cs.querySelectorAll('.mdk-pn').forEach(x => x.remove()); if(!cs.firstChild) return;
    mdkRvD(o, R.i).cm.forEach((c, k) => { if(c.p !== R.pg) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'mdk-pn'; b.dataset.mdkpn = k; b.title = c.t || ''; b.setAttribute('aria-label', 'نظر ' + toFa(k + 1)); b.style.left = c.x * 100 + '%'; b.style.top = c.y * 100 + '%'; b.innerHTML = '<i>' + toFa(k + 1) + '</i>'; cs.append(b); }); }
  function mdkZoom(f, px, py){ const R = MDK.rv, z = Math.max(1, Math.min(8, R.z * f)), k = z / R.z, cv = mdkCv().getBoundingClientRect(), dx = (px == null ? 0 : px - cv.left - cv.width / 2), dy = (py == null ? 0 : py - cv.top - cv.height / 2); R.x = dx - (dx - R.x) * k; R.y = dy - (dy - R.y) * k; R.z = z; mdkFit(); }
  const mdkCmFoc = k => { const t = mdkBox.querySelector('[data-mdkct="' + k + '"]'); if(t){ t.scrollIntoView({block: 'nearest'}); t.focus({preventScroll: true}); t.closest('.mdk-cr').classList.add('fl'); setTimeout(() => { const c = t.closest('.mdk-cr'); if(c) c.classList.remove('fl'); }, 900); } };
  /* نقطهٔ زده‌شده روی تصویر، مستقل از بزرگ‌نمایی و چرخش: ۰ تا ۱ */
  function mdkAtPt(cx, cy){ const R = MDK.rv, cv = mdkCv().getBoundingClientRect(), cs = mdkCv().querySelector('.mdk-cs'), dx = cx - (cv.left + cv.width / 2 + R.x), dy = cy - (cv.top + cv.height / 2 + R.y), a = -R.rot * Math.PI / 180, x = dx * Math.cos(a) - dy * Math.sin(a), y = dx * Math.sin(a) + dy * Math.cos(a); return [x / cs.offsetWidth + .5, y / cs.offsetHeight + .5]; }
  async function mdkPinAdd(cx, cy){ const o = mdkCur(), R = MDK.rv, [x, y] = mdkAtPt(cx, cy); if(x < 0 || y < 0 || x > 1 || y > 1) return; const s = mdkRvD(o, R.i), n = s.cm.length, put = t => { s.cm.push({t, p: R.pg, x, y}); if(!s.rv) s.rv = 'B'; mdkRvSync(); };
    if(hmbMob()){ const t = await askText('نظر روی نقشه', {label: 'نظر شماره ' + toFa(n + 1), kind: 'area', need: 1, ok: 'ثبت'}); if(t && MDK.rv === R) put(t.trim()); return; } put(''); mdkCmFoc(n); }
  const mdkPt = new Map(); let mdkMv = null;
  mdkBox.addEventListener('pointerdown', e => { const cv = e.target.closest('.mdk-cv'); if(!cv || !MDK.rv || e.target.closest('.mdk-pn') || e.button) return; mdkPt.set(e.pointerId, [e.clientX, e.clientY]); try{ cv.setPointerCapture(e.pointerId); }catch(er){} const P = Array.from(mdkPt.values()); mdkMv = {x: e.clientX, y: e.clientY, d: 0, n: Math.max(mdkPt.size, mdkMv && mdkPt.size > 1 ? mdkMv.n : 1), g: P.length > 1 ? Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) : 0}; });
  mdkBox.addEventListener('pointermove', e => { const p = mdkPt.get(e.pointerId); if(!p || !MDK.rv || !mdkMv) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; const P = Array.from(mdkPt.values());
    if(P.length > 1){ const g = Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]); if(mdkMv.g) mdkZoom(g / mdkMv.g, (P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2); mdkMv.g = g; mdkMv.d = 99; return; }
    mdkMv.d = Math.max(mdkMv.d, Math.hypot(e.clientX - mdkMv.x, e.clientY - mdkMv.y)); if(mdkMv.d > 5){ MDK.rv.x += dx; MDK.rv.y += dy; mdkFit(); } });
  ['pointerup', 'pointercancel'].forEach(ev => mdkBox.addEventListener(ev, e => { if(!mdkPt.delete(e.pointerId) || !mdkMv) return; if(mdkPt.size) return; const m = mdkMv; mdkMv = null; if(ev === 'pointerup' && m.d <= 5 && m.n < 2 && MDK.rv && mdkCv().querySelector('.mdk-cs').firstChild) mdkPinAdd(e.clientX, e.clientY); }));
  mdkBox.addEventListener('wheel', e => { if(!MDK.rv || !e.target.closest('.mdk-cv')) return; e.preventDefault(); mdkZoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), e.clientX, e.clientY); }, {passive: false});
  window.addEventListener('resize', onSized(() => { if(mdkOn() && MDK.rv) mdkFit(); }));

  chtBox.addEventListener('click', async e => {
    const q = s => e.target.closest(s); let b; if(!mdkOn()) return; if((b = q('[data-mdkrv]'))){ mdkRvOpen(b.dataset.mdkrv); return; } const o = mdkCur(), R = MDK.rv; if(!R || !o) return; const s = mdkRvD(o, R.i);
    if((b = q('[data-mdkri]'))){ R.i = +b.dataset.mdkri; R.pg = 1; R.rot = 0; if(mdkBox.querySelector('.mdk-rv.v2')) mdkVw(0); mdkRvSync('ltsb'); mdkRvDraw(); return; }
    if((b = q('[data-mdkvw]'))){ mdkVw(+b.dataset.mdkvw); return; }
    if((b = q('[data-mdkrv4]'))){ s.rv = s.rv === b.dataset.mdkrv4 ? '' : b.dataset.mdkrv4; mdkRvSync(); return; }
    if((b = q('[data-mdkall]'))){ o.docs.forEach((d, i) => { const x = mdkRvD(o, i); if(!x.rv) x.rv = x.cm.some(c => c.t) ? 'B' : 'A'; }); mdkRvSync(); return; }
    if(q('[data-mdkcn]')){ s.cm.push({t: ''}); mdkRvSync(); mdkCmFoc(s.cm.length - 1); return; }
    if((b = q('[data-mdkcx]'))){ s.cm.splice(+b.dataset.mdkcx, 1); mdkRvSync(); return; }
    if((b = q('[data-mdkpn]'))){ const k = +b.dataset.mdkpn; if(hmbMob()) mdkVw(1); mdkCmFoc(k); return; }
    if((b = q('[data-mdkz]'))){ const z = b.dataset.mdkz; if(z === 'r'){ R.rot = (R.rot + 90) % 360; R.z = 1; R.x = R.y = 0; mdkFit(); } else if(z === '0'){ R.z = 1; R.x = R.y = 0; mdkFit(); } else mdkZoom(z === '1' ? 1.5 : 1 / 1.5); return; }
    if((b = q('[data-mdkpp]'))){ const n = R.pg + +b.dataset.mdkpp; if(n < 1 || n > R.n) return; R.pg = n; mdkRvDraw(); return; }
    if((b = q('[data-mdkgo]'))){ if(b.disabled || ib.busy) return; const D = o.docs.map((d, i) => { const x = mdkRvD(o, i), n = Object.assign({}, d, {rv: x.rv}, ltCmPut(x.cm)); if(!x.cm.some(c => c.p && c.t.trim())) delete n.pn; return n; });
      const bad = D.findIndex(d => /^[BCD]$/.test(d.rv) && !d.cm); if(bad !== -1){ R.i = bad; R.pg = 1; mdkRvSync('ltsb'); mdkRvDraw(); if(hmbMob()) mdkVw(1); if(!await askConfirm('نظری نوشته نشده', 'برای «' + (D[bad].ti || '') + '» نتیجهٔ «' + ltRv(D[bad].rv)[1] + '» بدون نظر داده‌اید. فرستنده نمی‌داند چه چیزی را اصلاح کند. همین‌طور ثبت شود؟', 'ثبت شود')) return; }
      if(await ibDecide(o, D, b)) mdkRvPut(o.id, null); return; }
  });
  function mdkVw(v){ MDK.rv.view = v; const r = mdkBox.querySelector('.mdk-rv'); r.className = 'mdk-rv v' + v; r.querySelectorAll('[data-mdkvw]').forEach(x => x.classList.toggle('on', +x.dataset.mdkvw === v)); if(!v) mdkFit(); mdkTaFit(); }
  mdkBox.addEventListener('input', e => { if(!MDK.rv || !e.target.matches('[data-mdkct]')) return; const o = mdkCur(), s = mdkRvD(o, MDK.rv.i); s.cm[+e.target.dataset.mdkct].t = e.target.value; mdkTaFit(); mdkRvPut(o.id, MDK.rv.st); });
