  /* ====== رها کردن فایل در اسناد ======
     فایل هر جای یک سند رها شود به همان سند اضافه می‌شود: ردیف فهرست، پنل بازشدهٔ ردیف، هر الحاقیه یا رویژن، کارت سند، پنجرهٔ فایل و میز رسیدگی.
     روی جای خالی فهرست، فرم سند تازهٔ همان دسته با همین فایل باز می‌شود. پیش از آپلود همیشه می‌پرسد. */
  const isFileDrag = e => e.dataTransfer && Array.from(e.dataTransfer.types || []).indexOf('Files') !== -1;
  const dzFiles = e => Array.from((e.dataTransfer && e.dataTransfer.files) || []);
  const DZ_NO = '.up-box, .up-field, .rw-ph, .xlh-drop, [data-arbdrop], input[type=file]';   // این‌ها خودشان رسیدگی می‌کنند
  /* بخش پیوستی که فایل روی خودش یا کارت خودش رها شده */
  const fsTarget = el => { let s = el.closest('.fsec[data-fskind]'); if(!s){ const c = el.closest('.rv.adm-k, .am2, [data-fvcard], .dql-x > [data-dqlp], #ctProfModal'); s = c && c.querySelector('.fsec[data-fskind]'); } return s && s.querySelector('[data-fsadd]') ? s : null; };
  /* فرمی که یک کادر پیوست دارد: رها کردن روی هر جای همان پنجره به همان کادر می‌رود */
  const formDropField = el => { const w = !el.closest('.up-box') && el.closest('.dsm, .modal-card, .af, .modal'); if(!w) return null; const L = Array.from(w.querySelectorAll('.up-field')).filter(f => f.offsetParent !== null); return L.length === 1 ? L[0] : null; };
  /* سندی که زیر نشانگر است: {k نوع، id، ri شمارهٔ رویژن نقشه، box چیزی که دورش خط می‌افتد} */
  function dzDoc(el){
    let b, key = '', box = null, ri = null;
    if((b = el.closest('.dhv-i[data-dhv]'))){ const p = b.dataset.dhv.split('¦'); box = b; key = p[0] + '¦' + p[1]; if(p[0] === 'design') ri = p[2]; else if(p[2] && ckdRow(p[0], p[2])) key = p[0] + '¦' + p[2]; }
    else if((b = el.closest('.dql[data-afr]'))){ box = b; key = b.dataset.afrkind + '¦' + b.dataset.afr; }
    else if((b = el.closest('.rv.adm-k.adm-design[data-id]'))){ box = b; key = 'design¦' + b.dataset.id; }
    else if((b = el.closest('#fvModal'))){ box = b.querySelector('[data-dqlp]'); key = fvS && fvS.doc || ''; }
    else if((b = el.closest('[data-dqlp]'))){ box = b; key = b.dataset.dqlp; }
    else if((b = el.closest('.ckq-i[data-ckq^="go:"]'))){ box = b; key = b.dataset.ckq.slice(3); }
    else if((b = el.closest('#ctProfModal, #deckModal .ckq-c')) && ckc && ckc.D && ckc.kind === CKC_KIND.doc){ box = b.closest('.ckq-c') || b.querySelector('.modal') || b; key = ckc.D.key; }
    const p = key.split('¦').length > 1 ? key.split('¦') : key.split(':'); if(!CKD_TABS[p[0]] || !p[1]) return null; const r = ckdRow(p[0], p[1]);
    return r ? {k: p[0], id: p[1], r, ri, box: box || b, ok: ckT(() => canUploadAdm(p[0], r), false)} : null;
  }
  /* جای خالی فهرست یک دسته: سند تازه با همین فایل */
  function dzNew(el){ const V = el.closest('#adminView'), b = V && document.getElementById('admNewBtn'), k = V && ckT(() => admCat, ''); return b && !b.hidden && CKD_TABS[k] && !el.closest('.nf, .modal-bg, form') ? {V, b, k} : null; }
  const dzAt = e => { const el = e.target && e.target.closest ? e.target : null; if(!el || el.closest(DZ_NO)) return null; const f = formDropField(el); if(f) return {f}; const s = fsTarget(el); if(s) return {s}; const d = dzDoc(el); if(d) return {d}; const n = dzNew(el); return n && {n}; };

  let dzOn = null;
  function dzMark(t){ const x = t && (t.f || t.s || t.d && t.d.box || t.n && t.n.V), c = !t ? '' : t.f ? 'drop-in' : t.s ? 'over' : t.n ? 'dz-new' : t.d.ok ? 'drop-over' : ''; if(dzOn && dzOn.x === x && dzOn.c === c) return; if(dzOn && dzOn.c) dzOn.x.classList.remove(dzOn.c); dzOn = x && c ? {x, c} : null; if(dzOn) x.classList.add(c); }
  ['dragenter', 'dragover'].forEach(ev => document.addEventListener(ev, e => { if(!isFileDrag(e)) return;
    const t = dzAt(e); dzMark(t); /* فایلی که جای نادرست رها شود، به‌جای سایت باز نشود */
    if(t || !e.target.closest || !e.target.closest(DZ_NO)) e.preventDefault(); if(t) e.dataTransfer.dropEffect = t.d && !t.d.ok ? 'none' : 'copy'; }));
  document.addEventListener('dragleave', e => { if(!e.relatedTarget || !document.documentElement.contains(e.relatedTarget)) dzMark(null); });
  document.addEventListener('drop', e => { if(!isFileDrag(e)) return;
    const t = dzAt(e), L = dzFiles(e); dzMark(null); if(!t){ if(!e.target.closest || !e.target.closest(DZ_NO)) e.preventDefault(); return; } e.preventDefault(); if(!L.length) return;
    if(t.f) return void handleUpload(t.f.querySelector('.up-box'), L); if(t.s) return void dzAsk(t.s.dataset.fvtitle, L, () => fsAddFiles(t.s, L)); if(t.n) return void dzOpenNew(t.n, L);
    const d = t.d; if(!d.ok) return void shrToast('برای این سند اجازهٔ افزودن فایل ندارید', {kind: 'warn'});
    /* نقشه: فایل مال یک رویژن است و در پنجرهٔ همان رویژن اضافه می‌شود */
    if(d.k === 'design'){ dsOpen(d.id, 'files', d.ri == null ? undefined : d.ri); const b = document.querySelector('#dsModal .up-field .up-box'); if(b) handleUpload(b, L); return; }
    dzAsk(ckdTitle(d.k, d.r), L, () => dzPut(d, L)); });
  /* پیش از آپلود می‌پرسد؛ رها کردن اشتباهی روی سند دیگری چیزی ثبت نمی‌کند */
  function dzAsk(t, L, go){ askConfirm('آپلود ' + (L.length > 1 ? toFa(L.length) + ' فایل' : 'فایل') + '؟', (t ? 'به «' + t + '» اضافه شود:\n' : 'این فایل‌ها به همین سند اضافه شوند:\n') + L.slice(0, 8).map(f => '• ' + f.name).join('\n') + (L.length > 8 ? '\n…' : ''), 'آپلود').then(ok => { if(ok) go(); }); }

  /* پیشرفت در پنجرهٔ شناور آپلود دیده می‌شود (upHud). فایل‌های یک سند پشت سر هم ثبت می‌شوند تا یکی جای دیگری را نگیرد */
  const dzQ = new Map();
  function dzPut(d, L){ const key = d.k + '¦' + d.id, go = () => dzRun(d, L), p = (dzQ.get(key) || Promise.resolve()).then(go, go); dzQ.set(key, p); return p; }
  async function dzRun(d, L){ const r = ckdRow(d.k, d.id) || d.r, c = document.createElement('div'); c.innerHTML = fileSecHtml(pick(r, AD.link), {kind: d.k, id: d.id, canAdd: true, title: ckdTitle(d.k, r)});
    if(!await fsAddFiles(c.firstElementChild, L)) return; setCell(r, 'لینک', c.firstElementChild.dataset.fvl); ckdSync(d.k, d.id); setTimeout(loadAdmin, 350); }
  async function dzOpenNew(n, L){ n.b.click(); for(let i = 0; i < 40; i++){ await new Promise(r => setTimeout(r, 60)); const f = Array.from(document.querySelectorAll('#adminView .nf.open .up-field')).find(x => x.offsetParent); if(f && i > 4){ f.scrollIntoView({block: 'center', behavior: 'smooth'}); return handleUpload(f.querySelector('.up-box'), L); } } }
