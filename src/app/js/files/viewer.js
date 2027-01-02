  /* ====== پنجرهٔ فایل ======
     یک پنجره برای همهٔ فایل‌های سایت، با چهار چیدمان که خودش انتخاب می‌کند:
       doc  فایلی که مال یک سند است: شناسنامه، کار بعدی، نسخه‌ها و فایل‌های همان سند کنارش (view-doc.js)
       pic  عکس و ویدیو: تمام‌صفحه و تیره، با محل، تاریخ و ثبت‌کننده و نوار عکس‌ها
       file بقیهٔ فایل‌ها: زبانهٔ فایل‌ها بالا، صفحه‌های PDF در کنار
       q    نگاه سریع از روی فهرست، بی‌آنکه فهرست پوشیده شود (view-doc.js)
     و cmp مقایسهٔ دو نسخه (view-compare.js). PDF: view-pdf.js · نقشهٔ CAD: view-cad.js · اکسل، ورد و نقشه‌خوان: view-office.js · چاپ: print.js · ظاهر: css/693-file-window.css
     باز کردن: هر [data-fv="شماره"] داخل [data-fvl="نشانی‌ها"]، یا fvOpen(فایل‌ها، شماره، عنوان، شناسنامهٔ عکس‌ها). */
  let fvS = null;
  const fvMob = () => innerWidth <= 820, fvPdfTouch = isTouchMobile;
  const fvIsPic = a => /^(img|vid)$/.test(ATT_KIND(a.ext)), fvExt = a => esc((a.ext || 'فایل').toUpperCase()), fvNm = a => a.note || a.name || 'فایل';
  const fvIb = (ic, t, at, tx) => '<button type="button" class="fv-b' + (tx ? '' : ' ic') + '"' + at + ' title="' + t + '" aria-label="' + t + '">' + icon(ic) + (tx ? '<span>' + tx + '</span>' : '') + '</button>';
  const fvTy = a => '<i class="fv-ty k-' + ATT_KIND(a.ext) + '">' + fvExt(a) + '</i>';
  function fvPreviewUrl(a){
    if(a.src === 'drive'){
      const m = a.url.match(/\/d\/([\w-]{10,})/) || a.url.match(/[?&]id=([\w-]{10,})/);
      if(m) return ATT_KIND(a.ext) === 'img' ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w2000' : 'https://drive.google.com/file/d/' + m[1] + '/preview';
    }
    return a.url;
  }
  /* پنجره‌ای (پرسیدن علت، موعد…) که بعد از پنجرهٔ فایل باز شده و روی آن است */
  const fvOver = () => document.querySelector('.modal-bg:not([hidden]):not(.fv-un)');
  function fvModal(){
    let m = document.getElementById('fvModal');
    if(m) return m;
    m = document.createElement('div');
    m.id = 'fvModal'; m.className = 'fv-bg'; m.hidden = true;
    m.innerHTML = '<div class="fv" role="dialog" aria-modal="true" aria-label="نمایش فایل"></div>';
    document.body.appendChild(m);
    m.addEventListener('click', e => {
      const q = s => e.target.closest(s), S = fvS; let b;
      if(e.target === m || q('[data-fvx]')){ fvClose(); return; }
      if(!S) return;
      const mu = m.querySelector('.fvd-mu'); if(q('[data-fvmore]')){ const on = mu.hidden; mu.hidden = !on; if(on) moIn(mu, 'up'); return; } if(mu && !mu.hidden) mu.hidden = true;
      if((b = q('[data-fvgo]'))){ fvGo(+b.dataset.fvgo); return; }
      if((b = q('[data-fvi]'))){ fvAt(+b.dataset.fvi); return; }
      if((b = q('[data-fvzm]')) && S.zm){ const k = b.dataset.fvzm; k === 'fit' ? S.zm.fit() : k === 'rot' ? S.zm.rot() : S.zm.by(+k); return; }
      if((b = q('[data-fvpg]')) && S.zm && S.zm.go){ S.zm.go(+b.dataset.fvpg); return; }
      if(q('[data-fvcad]')){ S.cadOn = S.cadOn === S.L[S.i] ? null : S.L[S.i]; fvPaint(); return; }
      if(q('[data-fvall]')){ fvDownloadAll(S.L); return; }
      if((b = q('[data-fvprint]'))){ fvPrint(b); return; }
      if(q('[data-fvmk]')){ window.mkOpen(S.L[S.i], S.title); return; }
      if(q('[data-fvoff]')){ S.offOn = S.L[S.i]; fvPaint(); return; }
      if((b = q('[data-fvxs]'))){ const w = b.closest('.fv-xl'); if(w && w.__show) w.__show(+b.dataset.fvxs); return; }
      fvDocClick(e, q);
    });
    fvSheetInit(m);
    let x0 = null, y0 = 0;
    m.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, {passive:true});
    m.addEventListener('touchend', e => {
      if(x0 == null || !fvS) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
      if(Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4 && !e.target.closest('iframe, .fv-pdf, .fv-office, .fvd-s, .fv-strip, .fvc-s') && !(fvZ && fvZ.s > 1.02) && !fvZ.multi) fvGo(dx > 0 ? 1 : -1);   // راست‌به‌چپ: کشیدن به راست = بعدی
    }, {passive:true});
    document.addEventListener('keydown', e => {
      if(m.hidden || !fvS || fvOver() || e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return; const Z = fvS.zm, k = e.key;
      if(fvS.quick && /^(ArrowUp|ArrowDown| |Enter)$/.test(k)){ e.preventDefault(); e.stopPropagation(); k === ' ' ? fvClose() : k === 'Enter' ? fvQuickFull() : fvQuickGo(k === 'ArrowDown' ? 1 : -1); return; }
      if(k === 'Escape'){ e.preventDefault(); fvS.cmp && fvS.doc ? fvCmpEnd() : fvClose(); }
      else if(k === 'ArrowLeft') fvGo(1);
      else if(k === 'ArrowRight') fvGo(-1);
      else if(Z && (k === '+' || k === '=')) Z.by(1); else if(Z && k === '-') Z.by(-1); else if(Z && k === '0') Z.fit();
    }, true);
    return m;
  }
  function fvAt(i){ if(!fvS || i === fvS.i) return; fvS.i = i; fvPaint(); }
  function fvGo(d){ if(!fvS || fvS.cmp || fvS.L.length < 2) return; fvAt((fvS.i + d + fvS.L.length) % fvS.L.length); }
  function fvClose(){ const m = document.getElementById('fvModal'), S = fvS; fvS = null; if(m && !m.hidden){ m.hidden = true; m.querySelector('.fv').innerHTML = ''; } document.body.classList.remove('fv-open', 'fvq-open'); document.querySelectorAll('.fv-un').forEach(x => x.classList.remove('fv-un')); document.querySelectorAll('.fvq-on').forEach(x => x.classList.remove('fvq-on')); if(S && S.from && S.from.isConnected) try{ S.from.focus({preventScroll: true}); }catch(e){} }

  /* ---- بدنه: خود فایل ---- */
  const fvDlHtml = (a, sec) => '<a class="fv-dlbig' + (sec ? ' sec' : '') + '" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener">' + UP_I.dl + 'دانلود فایل</a>';
  const fvNoneHtml = (a, t, s, btn) => '<div class="fv-none"><span class="fv-big k-' + ATT_KIND(a.ext) + '">' + fvExt(a) + '</span><b>' + esc(t || a.name) + '</b><small>' + esc(s || '') + '</small><span class="fv-cadb">' + (btn || '') + fvDlHtml(a, !!btn) + '</span></div>';
  const fvCadNone = (a, t) => fvNoneHtml(a, t, 'نقشه را همین‌جا در نقشه‌خوان سایت ببینید (اندازه‌گیری، مساحت، هاشور)، یا دانلود کنید و با اتوکد باز کنید.', '<button type="button" class="fv-dlbig" data-fvcad="1">' + UP_I.open + 'باز کردن در نقشه‌خوان</button>');
  const fvPill = pdf => '<div class="fvd-z" dir="rtl"><button type="button" data-fvzm="-1" aria-label="کوچک‌نمایی" title="کوچک‌نمایی">' + icon('minus') + '</button><span class="fv-zp">۱۰۰٪</span><button type="button" data-fvzm="1" aria-label="بزرگ‌نمایی" title="بزرگ‌نمایی">' + icon('plus') + '</button><i></i><button type="button" data-fvzm="fit" aria-label="اندازهٔ کل صفحه" title="اندازهٔ کل صفحه">' + icon('corners-out') + '</button><button type="button" class="rt" data-fvzm="rot" aria-label="چرخاندن" title="چرخاندن">' + icon('arrow-clockwise') + '</button>' + (pdf ? '<i class="pg" hidden></i><span class="fv-pgn" hidden></span>' : '') + '</div>';
  const fvZoomLbl = z => { const l = document.querySelector('#fvModal .fv-zp'); if(l) l.textContent = toFa(Math.round(z * 100)) + '٪'; };
  const fvPageLbl = (c, n) => { document.querySelectorAll('#fvModal .fvd-z .pg, #fvModal .fv-pgn').forEach(x => { x.hidden = n < 2; }); const l = document.querySelector('#fvModal .fv-pgn'); if(l) l.textContent = toFa(c) + ' از ' + toFa(n); document.querySelectorAll('#fvModal .fvd-t > button').forEach(b => { const on = +b.dataset.fvpg === c; if(on && !b.classList.contains('on')) b.scrollIntoView({block: 'nearest'}); b.classList.toggle('on', on); }); };
  function fvBodyHtml(a, S){
    const k = ATT_KIND(a.ext), x = String(a.ext || '').toLowerCase(), pv = a.src === 's3' ? (k === 'img' ? 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' : 'about:blank') : fvPreviewUrl(a);
    if(k === 'img') return '<img class="fv-img" src="' + esc(pv) + '" alt="' + esc(a.name) + '" referrerpolicy="no-referrer">' + fvPill();
    if(k === 'vid' && a.src !== 'drive') return '<video class="fv-vid" controls playsinline preload="metadata"' + (a.src === 's3' ? (s3Local.get(a.key) ? ' src="' + esc(s3Local.get(a.key)) + '"' : '') : ' src="' + esc(a.url) + '"') + '></video>';
    if(k === 'pdf' && a.src !== 'drive' || cadIs(a) && S.cadOn !== a) return '<div class="fv-pdf" dir="ltr"><div class="fv-pdfw">' + (k === 'cad' ? '<div class="fv-ofl" dir="rtl"><i></i><span>در حال گرفتن نقشه…</span></div>' : '<div class="fv-pdfl"><i></i><i></i><i></i></div>') + '</div></div>' + fvPill(1);
    if(k === 'cad') return S.cadOn === a ? '<iframe class="fv-frame fv-cad" src="cad.html?theme=' + esc(document.documentElement.dataset.theme || '') + '" title="' + esc(a.name) + '"></iframe>' : fvCadNone(a, '');
    if(k === 'pdf' || a.src === 'drive') return '<iframe class="fv-frame" src="' + esc(pv) + '" title="' + esc(a.name) + '" referrerpolicy="no-referrer"></iframe>';
    /* اکسل و ورد همین‌جا (بی‌سرویس بیرونی)؛ پاورپوینت و قالب‌های قدیمی با نمایشگر آنلاین آفیس، فقط با انتخاب کاربر */
    if(/^(xlsx|xls|csv|docx)$/.test(x)) return '<div class="fv-office ' + (x === 'docx' ? 'fv-wd' : 'fv-xl') + '"><div class="fv-ofl"><i></i><span>در حال باز کردن ' + esc(a.name) + '…</span></div></div>';
    if(/^(pptx?|ppsx?|doc)$/.test(x)) return S.offOn === a ? '<div class="fv-office fv-on"><div class="fv-ofl"><i></i><span>در حال آماده کردن نمایشگر…</span></div></div>'
      : fvNoneHtml(a, '', 'این فایل را می‌توانید با نمایشگر آنلاین آفیس (مایکروسافت) همین‌جا ببینید؛ برای این کار نشانی فایل به سرویس مایکروسافت داده می‌شود. یا دانلود کنید و با برنامهٔ خودش باز کنید.', '<button type="button" class="fv-dlbig" data-fvoff="1">' + UP_I.open + 'نمایش با نمایشگر آفیس</button>');
    return fvNoneHtml(a, '', 'پیش‌نمایش این نوع فایل در مرورگر ممکن نیست؛ دانلود کنید و با برنامهٔ خودش باز کنید.');
  }

  /* ---- نوار بالا: بستن، نام، کارها. در گوشی فقط سه دکمه، بقیه در «⋯» ---- */
  function fvTools(a, S, md){
    const k = ATT_KIND(a.ext), mob = fvMob(), dr = a.src === 'drive', cad = cadIs(a), prn = k === 'img' || k === 'pdf' || cad || /^(xlsx|xls|csv|docx|txt)$/i.test(a.ext || ''), cp = md === 'doc' ? fvCmpOf(S) : null, n = S.L.length;
    const mk = (k === 'img' || k === 'pdf' || cad) && !dr ? '<button type="button" class="fv-b ic fv-mk" data-fvmk="1" title="نشانه‌گذاری و یادداشت روی فایل" aria-label="نشانه‌گذاری">' + icon('pencil-simple') + '<em class="fv-mkn" hidden></em></button>' : '', dl = c => '<a class="fv-b' + (c ? ' pri' : ' ic') + '" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener" title="دانلود" aria-label="دانلود">' + UP_I.dl + (c ? '<span>دانلود</span>' : '') + '</a>';
    const cadT = S.cadOn === a ? ['image', 'برگشت به تصویر نقشه'] : ['ruler', 'اندازه‌گیری و مساحت'];
    const M = [cad && mob && [cadT[0], cadT[1], ' data-fvcad="1"'], cp && mob && ['columns', 'مقایسه با ' + esc(cp.n), ' data-fvcmp'], prn && (mob || md === 'pic') && ['printer', 'چاپ', ' data-fvprint="1"'], n > 1 && ['download-simple', 'دانلود همه، ' + toFa(n) + ' فایل', ' data-fvall="1"'], ['share-network', 'اشتراک‌گذاری', ' class="cm-share" data-share-title="' + esc(S.title || a.name) + '" data-share-body="" data-share-files="' + esc(a.full || a.url || '') + '" data-share-link="' + esc(a.src === 's3' ? '' : a.url || '') + '"']].filter(Boolean);
    const op = '<a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + icon('arrow-square-out') + 'باز کردن در برگهٔ تازه</a>';
    return mk + (cad && !mob ? fvIb(cadT[0], cadT[1], ' data-fvcad="1"', S.cadOn === a ? 'تصویر' : 'اندازه‌گیری') : '') + (cp && !mob ? fvIb('columns', 'مقایسه با ' + esc(cp.n), ' data-fvcmp', 'مقایسه با ' + esc(cp.n)) : '') + (prn && !mob && md !== 'pic' ? fvIb('printer', 'چاپ', ' data-fvprint="1"') : '') + dl(md === 'file' && !mob)
      + '<span class="fvd-mw">' + fvIb('dots-three', 'کارهای دیگر', ' data-fvmore') + '<span class="fvd-mu" role="menu" hidden>' + M.map(x => '<button type="button" role="menuitem"' + x[2] + '>' + icon(x[0]) + x[1] + '</button>').join('') + op + '</span></span>';
  }
  const fvX = '<button type="button" class="fv-b ic" data-fvx="1" aria-label="بستن" title="بستن">' + icon('x') + '</button>';
  const fvNav = S => S.L.length < 2 ? '' : '<button type="button" class="fv-nav fv-nx" data-fvgo="1" aria-label="بعدی">' + UP_I.next + '</button><button type="button" class="fv-nav fv-pv" data-fvgo="-1" aria-label="قبلی">' + UP_I.prev + '</button>';
  /* تصویر کوچک یک فایل: عکس، صفحهٔ اول PDF، یا نشان نوع فایل */
  /* تصویری که یک بار ساخته شده در بازکشی‌های بعدی (پیام تازه، زبانهٔ دیگر) همان اول می‌نشیند */
  const fvThHtml = a => { const k = ATT_KIND(a.ext), cad = k === 'cad' ? ' cad' : '', im = k === 'img' || cad ? attThumb(a) : ''; if(im) return '<i class="fv-tp im' + cad + '">' + im + '</i>';
    const lz = k === 'pdf' && a.src !== 'drive' || cadIs(a), o = lz && fvThC.get(fvKeyOf(a)); return '<i class="fv-tp k-' + k + (o && o.u ? ' on' + cad : '') + '"' + (lz ? ' data-fvth="' + esc(a.full) + '"' : '') + '>' + (o && o.u ? '<img src="' + o.u + '" alt="">' : fvTy(a)) + '</i>'; };
  const fvStrip = (S, tx) => S.L.length < 2 ? '' : '<div class="fv-strip">' + S.L.map((x, i) => '<button type="button" class="fv-th' + (i === S.i ? ' on' : '') + '" data-fvi="' + i + '" title="' + esc(fvNm(x)) + '">' + fvThHtml(x) + (tx ? '<span>' + esc(fvNm(x)) + '</span>' : '') + '</button>').join('') + '</div>';

  /* ---- عکس: محل و توضیح روی خود عکس ---- */
  function fvCapHtml(M, tt){
    if(!M) return ''; if(tt && !M.loc && M.act === tt) M = Object.assign({}, M, {act: ''}); const dl = M.d ? ckT(() => faDateLong(M.d), '') || toFa(M.d) : '', t = M.loc || M.act || '', p = [M.loc ? M.act : '', M.note && M.note !== t ? M.note : '', dl].filter(Boolean).join('، '), W = [[M.by, 'ثبت‌کننده'], [M.ctr, 'پیمانکار']].filter(x => x[0]);
    return t || p || W.length ? '<div class="fvd-c">' + (t ? '<b>' + esc(t) + '</b>' : '') + (p ? '<p>' + esc(p) + '</p>' : '') + (W.length ? '<div>' + W.map(([v, l]) => '<span>' + ckT(() => avatarHtml(v, 'sm', true), '') + esc(v) + '، ' + l + '</span>').join('') + '</div>' : '') + '</div>' : ''; }
  const FV_LAY = {
    pic: (S, a, B) => B + '<header class="fvd-h">' + fvX + '<span class="fv-t"><b>' + esc(S.title || 'عکس') + '</b><small>' + (S.L.length > 1 ? (ATT_KIND(a.ext) === 'vid' ? 'ویدیو ' : 'عکس ') + toFa(S.i + 1) + ' از ' + toFa(S.L.length) : esc(a.name)) + '</small></span><span class="fv-acts">' + fvTools(a, S, 'pic') + '</span></header><div class="fvd-b">' + fvCapHtml(S.meta && S.meta[S.i], S.title) + fvStrip(S) + '</div>',
    file: (S, a, B) => '<header class="fvd-h">' + fvX + fvTy(a) + '<span class="fv-t"><b title="' + esc(a.name) + '">' + esc(S.title || fvNm(a)) + '</b>' + ((S.title ? fvNm(a) : a.name) === (S.title || fvNm(a)) ? '' : '<small><bdi>' + esc(S.title ? fvNm(a) : a.name) + '</bdi></small>') + '</span>' + (S.L.length > 1 ? '<div class="fvd-tb" role="tablist">' + S.L.map((x, i) => '<button type="button" role="tab" data-fvi="' + i + '" aria-selected="' + (i === S.i) + '" class="k-' + ATT_KIND(x.ext) + (i === S.i ? ' on' : '') + '" title="' + esc(x.name) + '"><i></i><span>' + esc(fvNm(x)) + '</span></button>').join('') + '</div>' : '') + '<span class="fv-acts">' + fvTools(a, S, 'file') + '</span></header>' + B + '<aside class="fvd-t" hidden></aside>' + (S.L.length > 1 ? fvStrip(S, 1) : ''),
    doc: (S, a, B) => '<aside class="fvd-s">' + fvSideHtml(S) + '</aside><section class="fvd-m"><header class="fvd-h">' + fvX + '<span class="fv-t"><b title="' + esc(a.name) + '"><bdi>' + esc(fvNm(a)) + '</bdi></b>' + (S.L.length > 1 ? '<small>فایل ' + toFa(S.i + 1) + ' از ' + toFa(S.L.length) + '</small>' : '') + '</span><span class="fv-acts">' + fvTools(a, S, 'doc') + '</span></header>' + B + '</section>',
    q: (S, a, B) => fvQuickHtml(S, a, B),
    cmp: S => fvCmpHtml(S)
  };
  const fvMode = S => S.cmp ? 'cmp' : S.quick ? 'q' : S.doc ? 'doc' : S.L.every(fvIsPic) ? 'pic' : 'file';
  function fvPaint(){
    const m = fvModal(), S = fvS, a = S.L[S.i], k = ATT_KIND(a.ext), md = fvMode(S), el = m.querySelector('.fv'), was = el.querySelector('.fvd-s'), top = was ? was.scrollTop : 0; S.zm = null;
    m.dataset.md = md; el.className = 'fv m-' + md + (S.L.length > 1 ? ' many' : ''); el.innerHTML = FV_LAY[md](S, a, md === 'cmp' ? '' : '<div class="fv-body">' + fvBodyHtml(a, S) + (md === 'q' ? '' : fvNav(S)) + '</div>');
    if(md === 'cmp'){ fvCmpRun(m, S); return; }
    { const s = el.querySelector('.fvd-s'); if(s){ s.scrollTop = top; fvSheet(m, S); } }
    el.querySelectorAll('.fv-strip .on, .fvd-tb .on').forEach(x => x.scrollIntoView({block: 'nearest', inline: 'center'}));
    fvZoomInit(m);
    /* شمار یادداشت‌های باز روی دکمهٔ نشانه‌گذاری */
    { const mb = m.querySelector('.fv-mkn'); if(mb) (mb.__f = () => window.mkCount(a).then(c => { if(!mb.isConnected) return; const n = c.open || c.all; mb.hidden = !n; mb.textContent = toFa(n); mb.classList.toggle('all', !c.open); }))(); }
    if(m.querySelector('.fv-pdf')){ fvPdfOpen(m, a, S); return; }
    if(m.querySelector('.fv-office')){ fvOfficeOpen(m, a, S); return; }
    if(m.querySelector('.fv-cad')){ fvCadOpen(m.querySelector('.fv-cad'), a, S); return; }
    if(a.src === 's3' && (k === 'vid' || k === 'img')){
      const im = m.querySelector('.fv-vid, .fv-img'), ok = () => fvS === S && S.L[S.i] === a;
      if(!im || im.tagName === 'VIDEO' && im.getAttribute('src')) return;
      const pre = k === 'img' && (s3Local.get(a.key) || (a.thumb && ((s3ThumbC.get((a.slot === 2 ? 2 : 1) + ':' + a.thumb) || {}).u)));
      if(pre) im.src = pre; else if(k === 'img') im.classList.add('s3-wait');
      s3Url(a.key, a.name, false, a.slot).then(u => { if(ok()){ im.src = u; im.classList.remove('s3-wait'); } }).catch(er => { if(ok()) im.outerHTML = fvNoneHtml(a, '', friendlyErr(er)); });
    }
  }
  /* بزرگ‌نمایی عکس: دو انگشت (pinch)، دو بار زدن، چرخ ماوس و دکمه‌ها؛ وقتی بزرگ است با کشیدن جابه‌جا می‌شود و ورق زدن غیرفعال است */
  let fvZ = {s:1, x:0, y:0, multi:false};
  function fvZoomInit(m){
    fvZ = {s:1, x:0, y:0, multi:false};
    const body = m.querySelector('.fv-body'), img = body && body.querySelector('.fv-img'); let rot = 0;
    if(!img) return;
    const clamp = () => {
      fvZ.s = Math.max(1, Math.min(6, fvZ.s));
      if(fvZ.s <= 1.001){ fvZ.s = 1; fvZ.x = 0; fvZ.y = 0; }
      const r = body.getBoundingClientRect(), w = img.offsetWidth * fvZ.s, h = img.offsetHeight * fvZ.s;
      const mx = Math.max(0, (w - r.width) / 2), my = Math.max(0, (h - r.height) / 2);
      fvZ.x = Math.max(-mx, Math.min(mx, fvZ.x)); fvZ.y = Math.max(-my, Math.min(my, fvZ.y));
    };
    const apply = (anim) => {
      clamp(); const q = rot % 180 ? Math.min(img.offsetWidth / img.offsetHeight, img.offsetHeight / img.offsetWidth) : 1;
      img.style.transition = anim ? 'transform .18s ease' : 'none';
      img.style.transform = 'translate(' + fvZ.x + 'px,' + fvZ.y + 'px) scale(' + fvZ.s * q + ')' + (rot ? ' rotate(' + rot + 'deg)' : '');
      body.classList.toggle('zoomed', fvZ.s > 1); fvZoomLbl(fvZ.s);
    };
    /* بزرگ‌نمایی حول یک نقطه (مختصات صفحه) */
    const zoomAt = (ns, cx, cy, anim) => {
      const r = body.getBoundingClientRect();
      const ox = cx - (r.left + r.width / 2), oy = cy - (r.top + r.height / 2);
      const k = ns / fvZ.s;
      fvZ.x = ox - (ox - fvZ.x) * k; fvZ.y = oy - (oy - fvZ.y) * k; fvZ.s = ns;
      apply(anim);
    };
    const mid = s => { const r = body.getBoundingClientRect(); zoomAt(s, r.left + r.width / 2, r.top + r.height / 2, true); };
    fvS.zm = {by: d => mid(d > 0 ? fvZ.s * 1.5 : fvZ.s / 1.5), fit: () => { fvZ.s = 1; apply(true); }, rot: () => { rot += 90; fvZ.s = 1; apply(true); }};
    body.addEventListener('wheel', e => { if(!body.contains(img)) return; e.preventDefault(); zoomAt(fvZ.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX, e.clientY, false); }, {passive:false});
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
  const fvUn = () => document.querySelectorAll('.modal-bg:not([hidden])').forEach(x => x.classList.add('fv-un'));
  function fvOpen(L, i, title, meta){
    if(!L || !L.length) return;
    if(!(Array.isArray(meta) && meta.length === L.length)){ try{ meta = fvAutoMeta(L, title); }catch(e){ meta = null; } }
    const again = !!fvS && !fvS.quick, from = document.activeElement; i = Math.max(0, Math.min(L.length - 1, i || 0));
    fvS = {L, i, title: title || '', meta: Array.isArray(meta) && meta.length === L.length ? meta : null, from: from && from !== document.body ? from : null};
    fvS.doc = ckT(() => fvOwner(L[i]), '') || ''; if(fvS.doc) fvDocLoad(fvS);
    if(!again) fvUn(); const m = fvModal(); m.hidden = false; document.body.classList.remove('fvq-open'); document.body.classList.add('fv-open');
    fvPaint(); if(!again) moIn(m.querySelector('.fv'), 'up');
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
