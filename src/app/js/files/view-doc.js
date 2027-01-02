  /* ====== پنجرهٔ فایل: سندِ همان فایل، و نگاه سریع ======
     fvOwner از روی نشانی فایل، سندش را پیدا می‌کند؛ پس هر فایلی از هر جای سایت باز شود (پیام، فهرست، کارت، بایگانی) شناسنامه و کار بعدی سندش کنارش است.
     داده از ckdData و dhVers (کارت سند)؛ دکمه‌های کار همان ckdDo و sendAction کارت‌اند و بعد از هر ثبت، fvSync ستون کناری را درجا تازه می‌کند. */
  let fvOwnM = null, fvOwnA = null, fvOwnN = 0, fvOwnT = 0;
  function fvOwner(a){
    if(!a || !adminAll) return '';
    if(!fvOwnM || fvOwnA !== adminAll || fvOwnN !== adminAll.length || Date.now() - fvOwnT > 20000){
      fvOwnM = new Map(); fvOwnA = adminAll; fvOwnN = adminAll.length; fvOwnT = Date.now();
      adminAll.forEach(x => { if(!CKD_TABS[x.kind]) return; const id = String(pick(x.row, AD.id) || ''), put = t => attachList(t).forEach(f => { const k = fvKeyOf(f); if(!fvOwnM.has(k)) fvOwnM.set(k, x.kind + '¦' + id); }); if(!id) return;
        if(x.kind === 'design'){ const R = ckT(() => dsRevsOf(x.row), []); R.forEach((_, i) => put(ckT(() => dsRevFiles(x.row, R, i), ''))); } else put(pick(x.row, AD.link)); }); }
    const k = fvOwnM.get(fvKeyOf(a)) || ''; if(!k) return ''; const p = k.split('¦'), r = ckdRow(p[0], p[1]);
    return r && ckT(() => docRowOk({kind: p[0], row: r}), false) ? k : ''; }

  /* نسخه‌های سند و نسخه‌ای که این فایل مال آن است؛ سند صورت وضعیت همیشه رویژن جاری است */
  function fvDocLoad(S){
    const p = S.doc.split('¦'), r = ckdRow(p[0], p[1]); if(!r){ S.doc = ''; return; }
    S.V = ckT(() => dhVers(p[0], r), []).map(v => (v.F = attachList(v.fx), v)); const ks = new Set(S.L.map(fvKeyOf)); S.v = S.V.findIndex(v => v.F.some(f => ks.has(fvKeyOf(f)))); if(S.v < 0 && S.V.length) S.v = Math.max(0, S.V.findIndex(v => v.id === p[1]));
    const v = S.V[S.v], own = p[0] === 'statement' && S.V.length ? S.V[0].id : p[0] === 'contract' && v ? v.id : ''; if(own) S.doc = p[0] + '¦' + own; S.D = ckdData(S.doc); }
  const fvSee = v => v && (v.F.find(a => a.src !== 'drive' && /^(pdf|img)$/.test(ATT_KIND(a.ext))) || v.F.find(cadIs));
  /* نسخه‌ای که این فایل با آن مقایسه می‌شود: نسخهٔ قبلی؛ اگر خودش قدیمی است، نسخهٔ جاری */
  function fvCmpOf(S){ if(!S.doc || !S.V || !/^(design|statement)$/.test(S.D.k) || S.V.length < 2 || !fvSee(S.V[S.v])) return null; if(S.v > 0 && fvSee(S.V[0])) return Object.assign({}, S.V[0], {at: 0}); for(let i = S.v + 1; i < S.V.length; i++) if(fvSee(S.V[i])) return Object.assign({}, S.V[i], {at: i}); return null; }

  /* ---- ستون کناری ---- */
  const fvH = D => { const T = dqlTitle(D.k, D.r, dqlInfo(D.k, D.r)); return {t: T.t, s: [T.party && esc(T.party), T.no || D.no && dqlCode(D.no)].filter(Boolean).join('، '), p: T.party || D.own}; };
  function fvVersHtml(S){ const V = S.V, D = S.D; if(V.length < 2) return ''; const n = 4, all = S.allV || V.length <= n + 1, L = all ? V : V.slice(0, n).concat(S.v >= n ? [V[S.v]] : []);
    return '<section class="fvd-v">' + ckH(D.k === 'contract' ? 'قرارداد و الحاقیه‌ها' : 'رویژن‌ها', toFa(V.length - S.v) + ' از ' + toFa(V.length)) + '<div>' + L.map(v => { const i = V.indexOf(v), nt = v.note || (v.sm || []).join('، '); return '<button type="button" data-fvv="' + i + '" class="dqt-' + v.tn + (i === S.v ? ' on' : '') + '"' + (v.F.length ? '' : ' disabled') + '>' + dhNd(v) + '<span><b>' + esc(v.n) + (v.cur ? '، جاری' : '') + '</b><small>' + esc(v.F.length ? [v.st, noFa(nt)].filter(Boolean).join('، ') : 'فایلی ندارد') + '</small></span><em>' + (v.d ? ckDay(v.d) : '') + '</em></button>'; }).join('') + '</div>' + (all ? '' : '<button type="button" class="fvd-mo" data-fvvall>نمایش ' + toFa(V.length - L.length) + ' نسخهٔ دیگر</button>') + '</section>'; }
  function fvSideHtml(S){
    const D = S.D, H = fvH(D), v = S.V[S.v], old = v && S.v > 0 && D.k !== 'contract';
    const lead = old ? '<div class="cke-h old"><b>' + esc(v.n) + ' جای خود را به ' + esc(S.V[0].n) + ' داده</b><span>' + esc(v.note ? noFa(v.note) : 'برای کار روی سند، نسخهٔ جاری را باز کنید') + '</span><span class="ckd-bs"><button type="button" class="ckc-bt pr" data-fvv="0"' + (S.V[0].F.length ? '' : ' disabled') + '>نسخهٔ جاری</button></span></div>' : ckT(() => ckdLead(D), '');
    return '<button type="button" class="fvd-g" data-fvsh aria-label="باز و بسته کردن مشخصات سند"></button><div class="dql-p k-' + D.k + '" data-dqlp="' + esc(D.key) + '"><div class="fvd-n">' + dqlPic(H.p) + '<span><b>' + esc(H.t) + '</b><small>' + H.s + '</small></span></div>' + lead
      + fvVersHtml(S) + (S.L.length > 1 ? '<section class="fvd-f">' + ckH('فایل‌های این ' + (S.V.length > 1 ? 'نسخه' : 'سند'), toFa(S.L.length) + ' فایل') + '<div>' + S.L.map((x, i) => '<button type="button" data-fvi="' + i + '"' + (i === S.i ? ' class="on"' : '') + ' title="' + esc(x.name) + '">' + fvThHtml(x) + '<span>' + esc(fvNm(x)) + '</span></button>').join('') + '</div></section>' : '')
      + ckT(() => ckdSpec(D), '') + ckT(() => ckdNote(D), '') + ckT(() => ckdLast(D), '') + '<div class="fvd-e">' + ckBtn('کارت کامل سند', ' data-dqlact="card"') + (D.cm.length ? '' : ckBtn('نوشتن نظر', ' data-ckcgo="cm"')) + '</div></div>'; }
  function fvSync(){ const S = fvS; if(!S || !S.doc || S.cmp) return; const el = document.querySelector('#fvModal .' + (S.quick ? 'fvq-b' : 'fvd-s')); if(!el) return; fvDocLoad(S); if(S.doc) uiPaint(el, S.quick ? fvQuickFoot(S) : fvSideHtml(S)); }
  function fvVerGo(i){ const S = fvS, v = S.V[i]; if(!v || !v.F.length) return; if(i === S.v) return; S.L = v.F; S.i = 0; if(S.D.k === 'contract') S.doc = 'contract¦' + v.id; fvDocLoad(S); fvPaint(); }

  /* گوشی: برگهٔ پایین سه اندازه دارد (نام سند، نیمه، بلند)؛ با کشیدن یا زدن دستگیره. اندازهٔ آخر برای دفعهٔ بعد می‌ماند */
  const fvShN = S => { if(S.sh == null){ const n = +ckT(() => upref('fvSheet'), 1); S.sh = n >= 0 ? n : 1; } return S.sh; };
  function fvSheet(m, S){ if(fvMob()) m.querySelector('.fv').dataset.sh = fvShN(S); }
  /* شنونده‌ها روی خود پنجره‌اند: ستون مشخصات با هر تغییر سند بازنقاشی می‌شود و دستگیره‌اش عوض می‌شود */
  function fvSheetInit(m){
    let d = null; const el = () => m.querySelector('.fv'), side = () => m.querySelector('.fvd-s');
    m.addEventListener('pointerdown', e => { const g = e.target.closest('.fvd-g'), s = side(); if(!g || !fvS || !s) return; d = {y: e.clientY, h: s.offsetHeight, m: 0}; s.style.transition = 'none'; ckT(() => g.setPointerCapture(e.pointerId)); });
    m.addEventListener('pointermove', e => { const s = side(); if(!d || !s) return; d.m = d.y - e.clientY; s.style.height = Math.max(70, Math.min(innerHeight * .86, d.h + d.m)) + 'px'; });
    ['pointerup', 'pointercancel'].forEach(t => m.addEventListener(t, () => { if(!d) return; const mv = d.m, s = side(); d = null; if(s) s.style.transition = s.style.height = ''; if(!fvS) return;
      const n0 = fvShN(fvS), n = Math.abs(mv) < 8 ? (n0 === 1 ? 0 : 1) : Math.max(0, Math.min(2, n0 + (mv > 0 ? 1 : -1) * (Math.abs(mv) > innerHeight * .4 ? 2 : 1)));
      fvS.sh = n; el().dataset.sh = n; ckT(() => uprefSet('fvSheet', n)); }));
  }

  function fvDocClick(e, q){ let b; const S = fvS;
    if((b = q('[data-fvv]'))){ fvVerGo(+b.dataset.fvv); return; }
    if(q('[data-fvvall]')){ S.allV = 1; fvSync(); return; }
    if(q('[data-fvcmp]')){ const c = fvCmpOf(S); if(c) fvCmpOpen(S, Math.max(S.v, c.at), Math.min(S.v, c.at)); return; }
    if(q('[data-fvqfull]')){ fvQuickFull(); return; }
    if((b = q('[data-fvqgo]'))){ fvQuickGo(+b.dataset.fvqgo); return; }
    if(S.cmp && fvCmpClick(q)) return;
    /* کارت سند، پروفایل، طبقه، سند وابسته: پنجرهٔ فایل بسته می‌شود و همان باز می‌شود */
    if(q('.dql-p') && q('[data-dqlact], [data-ckcgo], [data-ckcmore], [data-ckdgo], [data-hrprof], [data-flr]')) fvClose(); }

  /* ---- نگاه سریع: فایل روی همان فهرست، کنار ردیف‌ها. ↑ و ↓ سند بعدی، فاصله بستن، Enter پنجرهٔ کامل ----
     از دکمهٔ فایل هر ردیف، یا کلید فاصله وقتی ماوس روی ردیف است. */
  const fvqRows = () => Array.from(document.querySelectorAll('#adminView .dql[data-afr]')).filter(x => x.offsetParent && x.querySelector('[data-admdl]'));
  function fvQuick(row, from){
    const key = row.dataset.afrkind + '¦' + row.dataset.afr, b = row.querySelector('[data-admdl]'), L = attachList(b && b.dataset.admdl); if(!L.length) return false;
    const own = fvOwner(L[0]) || key; document.querySelectorAll('.fvq-on').forEach(x => x.classList.remove('fvq-on')); row.classList.add('fvq-on');
    const first = !fvS; fvS = {L, i: 0, title: '', meta: null, doc: own, quick: 1, row: key, from: from || (fvS && fvS.from) || null}; fvDocLoad(fvS); fvS.title = fvS.D ? fvS.D.name : ''; const m = fvModal(); m.hidden = false; document.body.classList.add('fvq-open'); fvPaint(); if(first) moIn(m.querySelector('.fv'), 'up'); return true; }
  function fvQuickGo(d){ const R = fvqRows(), at = R.findIndex(x => x.dataset.afrkind + '¦' + x.dataset.afr === fvS.row), x = R[at + d]; if(!x) return; fvQuick(x); x.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }
  function fvQuickFull(){ const S = fvS; S.quick = 0; document.body.classList.remove('fvq-open'); fvUn(); document.body.classList.add('fv-open'); fvPaint(); moIn(fvModal().querySelector('.fv'), 'up'); }
  const fvQuickFoot = S => { const D = S.D, st = dqlState(D.k, D.r, dqlInfo(D.k, D.r)); return dqlSt(st[0], st[1]) + '<span class="sp"></span>' + (fvMob() ? '' : '<span class="kb"><kbd>↑</kbd><kbd>↓</kbd>سند بعدی</span>') + ckBtn('باز کردن سند', ' data-fvqfull', 1); };
  function fvQuickHtml(S, a, B){ const D = S.D, H = fvH(D), v = S.V[S.v], dl = '<a class="fv-b ic" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener" title="دانلود" aria-label="دانلود">' + UP_I.dl + '</a>', R = fvqRows(), at = R.findIndex(x => x.dataset.afrkind + '¦' + x.dataset.afr === S.row);
    return '<header class="fvd-h">' + fvTy(a) + '<span class="fv-t"><b>' + esc(H.t) + '</b><small>' + H.s + (v && S.V.length > 1 ? '، ' + esc(v.n) : '') + '</small></span><span class="fv-acts">' + (S.L.length > 1 ? '<button type="button" class="fv-b" data-fvgo="1" title="فایل بعدی همین سند">' + toFa(S.i + 1) + ' از ' + toFa(S.L.length) + icon('caret-left') + '</button>' : '') + dl + (fvMob() ? '' : fvIb('caret-up', 'سند قبلی', ' data-fvqgo="-1"' + (at > 0 ? '' : ' disabled')) + fvIb('caret-down', 'سند بعدی', ' data-fvqgo="1"' + (at >= 0 && at < R.length - 1 ? '' : ' disabled'))) + fvX + '</span></header>' + B + '<footer class="fvq-b dql-p">' + fvQuickFoot(S) + '</footer>'; }
  { let hv = null; document.addEventListener('pointerover', e => { if(e.pointerType === 'mouse') hv = e.target.closest && e.target.closest('#adminView .dql[data-afr]'); }, {passive: true});
    document.addEventListener('keydown', e => { if(e.key !== ' ' || fvS || e.repeat || !hv || !hv.isConnected || e.target.closest && e.target.closest('input, textarea, select, [contenteditable], [data-admdl], .modal-bg') || document.querySelector('.modal-bg:not([hidden])')) return; if(fvQuick(hv, e.target)) e.preventDefault(); }); }
