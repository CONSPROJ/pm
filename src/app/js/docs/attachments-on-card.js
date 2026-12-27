  /* ====== بخش «پیوست‌ها» روی کارت سند ======
     کاشی هر فایل (نمایش با لمس، دانلود با دکمه)، «دانلود همه»، و برای کسی
     که اجازهٔ ویرایش دارد «افزودن فایل» بی‌آنکه فرم ویرایش باز شود. */
  /* کارت هر فایل با تصویر خودش: عکس، صفحهٔ اول PDF، یا طرحی از اکسل، ورد و نقشه. داخل هر [data-fvl] */
  const FVG_SK = {xls: '<i class="sk x">' + '<u></u>'.repeat(24) + '</i>', doc: '<i class="sk d">' + [46, 92, 86, 90, 60, 88].map(w => '<u style="width:' + w + '%"></u>').join('') + '</i>'};
  function fvGridHtml(L){
    return '<div class="fvg">' + L.map((a, i) => { const k = ATT_KIND(a.ext), nm = a.note || String(a.name || 'فایل').replace(/\.[a-z0-9]{1,5}$/i, '');
      return '<div class="fvg-c k-' + k + '"><button type="button" data-fv="' + i + '" title="دیدن ' + esc(a.name) + '"><span class="pv">' + (FVG_SK[k] || (k === 'img' && wsImgFull(a) ? '<i class="fv-tp im">' + wsImgFull(a) + '</i>' : fvThHtml(a))) + '</span><span class="nm">' + fvTy(a) + '<span><b><bdi>' + esc(nm) + '</bdi></b><small data-fvn>' + esc(a.info ? toFa(a.info) : {img: 'عکس', vid: 'ویدیو', xls: 'جدول', doc: 'متن', cad: 'نقشهٔ اتوکد', pdf: 'PDF'}[k] || fvExt(a)) + '</small></span></span></button>'
        + '<a href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener" title="دانلود ' + esc(a.name) + '" aria-label="دانلود ' + esc(a.name) + '">' + UP_I.dl + '</a></div>'; }).join('') + '</div>';
  }
  function fileSecHtml(val, o){
    o = o || {};
    const L = attachList(val);
    if(!L.length && !o.canAdd) return '';
    return '<div class="am2-sec fsec" data-fvl="' + esc(L.map(a => a.full).join('\n')) + '"' + (o.kind ? ' data-fskind="' + esc(o.kind) + '" data-fsid="' + esc(o.id || '') + '"' : '') + (o.title ? ' data-fvtitle="' + esc(o.title) + '"' : '') + '>'
      + '<div class="am2-t fs-h">پیوست‌ها' + (L.length ? ' <i>' + toFa(L.length) + '</i>' : '')
      +   '<span class="fs-acts">'
      +   (L.length > 1 ? '<button type="button" class="fs-b" data-fsall="1">' + UP_I.dl + 'دانلود همه</button>' : '')
      +   (o.canAdd && L.length ? '<button type="button" class="fs-b fs-add" data-fsadd="1">' + UP_I.plus + 'افزودن فایل</button>' : '')
      +   '</span></div>'
      + '<div class="fs-grid">'
      +   (L.length ? fvGridHtml(L) : '')
      +   (!L.length ? '<button type="button" class="fs-empty" data-fsadd="1">' + UP_I.up + '<span><b>هنوز فایلی پیوست نشده</b><small>برای افزودن بزنید یا فایل را اینجا رها کنید</small></span></button>' : '')
      + '</div></div>';
  }
  /* افزودن از روی کارت: آپلود، سپس فقط ستون «لینک» همان سند به‌روز می‌شود */
  async function fsAddFiles(sec, files){
    const kind = sec.dataset.fskind, id = sec.dataset.fsid;
    if(!kind || !id || !files || !files.length) return;
    if(sec.classList.contains('busy')) return;
    const row = (typeof rowMap !== 'undefined' && rowMap.get(id, kind)) || null;
    sec.classList.add('busy');
    { const h = sec.querySelector('.fs-h'); if(h && !h.querySelector('.fs-run')) h.insertAdjacentHTML('beforeend', '<em class="fs-run">در حال آپلود ' + toFa(files.length) + ' فایل…</em>'); }
    const grid = sec.querySelector('.fs-grid');
    const em = grid.querySelector('.fs-empty'); if(em) em.remove();
    const urls = [], errs = [];
    await Promise.all(Array.from(files).map(async f0 => {
      const tile = document.createElement('div');
      tile.className = 'fs-it busy';
      tile.innerHTML = '<span class="fs-op"><span class="up-ext">…</span><span class="fs-nm"><b>' + esc(f0.name) + '</b><small>آماده‌سازی…</small><i class="up-bar"><i></i></i></span></span>';
      grid.appendChild(tile);
      const sm = tile.querySelector('small'), bar = tile.querySelector('.up-bar > i');
      try{
        if(f0.size > upMaxMB() * 1048576 && !/^image\//.test(f0.type)) throw new Error('بیشتر از ' + upMaxTxt());
        const f = await upPrep(f0);
        const u = await upEnqueue(() => upTry(f, p => { bar.style.width = Math.round(p * 100) + '%'; sm.textContent = 'در حال آپلود · ' + toFa(Math.round(p * 100)) + '٪'; }, kind));
        urls.push(u);
        sm.textContent = 'آپلود شد · در حال ثبت…';
      }catch(er){ errs.push(f0.name + ': ' + friendlyErr(er)); tile.remove(); }
    }));
    try{
      if(urls.length){
        const cur = String((row && pick(row, AD.link)) || attachList(sec.dataset.fvl).map(a => a.full).join('\n') || '').trim();
        /* فایل هم‌نام جای نسخهٔ قبلی می‌نشیند (شرح قبلی می‌ماند)، نه این‌که دوباره اضافه شود */
        const curL = attachList(cur), up = urls.map(u => attachList(u)[0]).filter(Boolean);
        let nRep = 0;
        const merged = curL.map(a => { const nw = up.find(b => b.name === a.name); if(!nw) return a.full; nRep++; nw.used = 1; return a.note ? attachFullOf(nw.full, nw.name, a.note) : nw.full; });
        const nv = merged.concat(up.filter(b => !b.used).map(b => b.full)).filter(Boolean).join('\n');
        sec.__rep = nRep;
        const ok = await sendAction({action:'update', target: kind, id: id, values: {'لینک': nv}});
        if(!ok) throw new Error(lastServerError || 'ثبت نشد');
        if(row){ try{ row['لینک'] = nv; }catch(e){} }
        const neu = document.createElement('div');
        neu.innerHTML = fileSecHtml(nv, {kind, id, canAdd: true, title: sec.dataset.fvtitle || ''});
        const ns = neu.firstElementChild;
        /* پایان آپلود همین‌جا، داخل همان بخش پیوست دیده می‌شود (نه پنجرهٔ جدا) */
        if(!errs.length){
          const nRep = sec.__rep || 0, nNew = urls.length - nRep;
          ns.insertAdjacentHTML('beforeend', '<div class="fs-done" role="status">✓ ' + [nNew ? (nNew > 1 ? toFa(nNew) + ' فایل' : 'فایل') + ' آپلود و ثبت شد' : '', nRep ? toFa(nRep) + ' فایل هم‌نام جایگزین شد' : ''].filter(Boolean).join(' · ') + '</div>');
          setTimeout(() => { const d = ns.querySelector('.fs-done'); if(d){ d.classList.add('out'); setTimeout(() => d.remove(), 500); } }, 6000);
        }
        sec.replaceWith(ns);
        sec = ns;
        try{ clearNetCache(); }catch(e){}
      }
    }catch(er){
      errs.push('ثبت در سند: ' + friendlyErr(er));
      sec.querySelectorAll('.fs-it.busy').forEach(t => t.remove());
    }finally{ sec.classList.remove('busy'); sec.querySelectorAll('.fs-run').forEach(x => x.remove()); }
    if(errs.length) showDialog('err', urls.length ? 'بخشی از فایل‌ها ثبت نشد' : 'آپلود با خطا مواجه شد', errs.join('\n'));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-fsadd]');
    if(!b) return;
    const sec = b.closest('.fsec'); if(!sec) return;
    let inp = document.getElementById('fsFile');
    if(!inp){ inp = document.createElement('input'); inp.type = 'file'; inp.multiple = true; inp.id = 'fsFile'; inp.hidden = true; document.body.appendChild(inp); }
    inp.onchange = () => { const fs = Array.from(inp.files || []); inp.value = ''; if(fs.length) fsAddFiles(sec, fs); };
    inp.click();
  });
  /* بخش پیوستِ مقصد: خودِ بخش، یا بخش پیوستِ کارتی که فایل روی آن رها می‌شود */
  const fsTarget = el => {
    if(!el || !el.closest) return null;
    let sec = el.closest('.fsec[data-fskind]');
    if(!sec){ const card = el.closest('.rv.adm-k, .am2, [data-fvcard]'); sec = card && card.querySelector('.fsec[data-fskind]'); }
    return (sec && sec.querySelector('[data-fsadd]')) ? sec : null;
  };
  const isFileDrag = e => e.dataTransfer && Array.from(e.dataTransfer.types || []).indexOf('Files') !== -1;
  /* سند طراحی: فایل‌ها مال هر Rev است؛ رها کردن روی سطر یا کارتش پنجرهٔ فایل‌های Rev جاری را باز می‌کند */
  const dsDropTarget = el => {
    if(!el || !el.closest) return null;
    const fr = el.closest('.dql[data-afrkind="design"]'), cd = !fr && el.closest('.rv.adm-k.adm-design');
    const id = fr ? fr.dataset.afr : cd ? (cd.dataset.id || '') : '';
    if(!id) return null;
    try{ const r = admRowById(id, 'design'); if(!r || !canUploadAdm('design', r)) return null; }catch(e){ return null; }
    return {el: fr || cd, id};
  };
  /* فرمی که کادر پیوست دارد: رها کردن روی هر جای همان پنجره به کادر پیوستش می‌رود */
  const formDropField = el => {
    if(!el || !el.closest || el.closest('.up-box')) return null;
    const w = el.closest('.dsm, .modal-card, .af, .modal'); if(!w) return null;
    const fs = Array.from(w.querySelectorAll('.up-field')).filter(f => f.offsetParent !== null);
    return fs.length === 1 ? fs[0] : null;
  };
  const fsRowTarget = el => {
    const fr = el && el.closest && el.closest('.dql[data-afr]');
    if(!fr || fr.dataset.afrkind === 'design') return null;
    try{ const r = admRowById(fr.dataset.afr, fr.dataset.afrkind); if(!r || !canUploadAdm(fr.dataset.afrkind, r)) return null; }catch(e){ return null; }
    return fr;
  };
  let fsOver = null;
  const fsOverSet = (sec, card) => {
    const box = card || sec;
    if(fsOver && fsOver !== box) fsOver.classList.remove('over', 'drop-over');
    fsOver = box;
    if(box) box.classList.add(card ? 'drop-over' : 'over');
  };
  ['dragenter','dragover'].forEach(ev => document.addEventListener(ev, e => {
    if(!isFileDrag(e)) return;
    /* رها کردن فایل در جای دیگرِ صفحه، فایل را به‌جای سایت باز نکند */
    if(!(e.target.closest && e.target.closest('.up-box, .up-field, .rw-ph, input[type=file]'))) e.preventDefault();
    if(e.target.closest && e.target.closest('.up-field')) return;   // کادر پیوست خودش رسیدگی می‌کند
    const ff = formDropField(e.target);
    document.querySelectorAll('.up-field.drop-in').forEach(f => { if(f !== ff) f.classList.remove('drop-in'); });
    if(ff){ e.preventDefault(); if(e.dataTransfer) e.dataTransfer.dropEffect = 'copy'; ff.classList.add('drop-in'); fsOverSet(null); return; }
    const dz = dsDropTarget(e.target);
    if(dz){ e.preventDefault(); if(e.dataTransfer) e.dataTransfer.dropEffect = 'copy'; fsOverSet(null, dz.el); return; }
    const sec = fsTarget(e.target);
    /* حالت فهرستی: رها کردن روی سطر سند هم پیوست می‌کند */
    const fr = !sec && fsRowTarget(e.target);
    if(fr){ e.preventDefault(); if(e.dataTransfer) e.dataTransfer.dropEffect = 'copy'; fsOverSet(null, fr); return; }
    if(!sec){ fsOverSet(null); return; }
    e.preventDefault();
    if(e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    fsOverSet(sec, sec.contains(e.target) ? null : e.target.closest('.rv.adm-k, .am2, [data-fvcard]'));
  }));
  document.addEventListener('dragleave', e => { if(!e.relatedTarget || !document.documentElement.contains(e.relatedTarget)){ fsOverSet(null); document.querySelectorAll('.up-field.drop-in').forEach(f => f.classList.remove('drop-in')); } });
  document.addEventListener('drop', e => {
    if(!isFileDrag(e)) return;
    document.querySelectorAll('.up-field.drop-in').forEach(f => f.classList.remove('drop-in'));
    if(e.target.closest && e.target.closest('.up-field')) return;   // کادر پیوست خودش رسیدگی می‌کند
    const ff = formDropField(e.target);
    if(ff){
      e.preventDefault();
      const fs0 = e.dataTransfer && e.dataTransfer.files;
      if(fs0 && fs0.length) handleUpload(ff.querySelector('.up-box'), Array.from(fs0));
      return;
    }
    const dz = dsDropTarget(e.target);
    if(dz){
      e.preventDefault(); fsOverSet(null);
      const arr0 = Array.from((e.dataTransfer && e.dataTransfer.files) || []); if(!arr0.length) return;
      try{ dsOpen(dz.id, 'files'); }catch(er){ return; }
      const box = document.querySelector('#dsModal .up-field .up-box') || (function(){ const m = (typeof dsModal === 'function') ? dsModal() : null; return m && m.querySelector('.up-field .up-box'); })();
      if(box) handleUpload(box, arr0);
      return;
    }
    let sec = fsTarget(e.target);
    const fr = !sec && fsRowTarget(e.target);
    fsOverSet(null);
    if(fr){
      /* سطر فهرست باز می‌شود تا بخش پیوستِ کارتش ساخته شود و پیشرفت آپلود دیده شود */
      try{ wrkOpenFastRow(fr, true); }catch(er){}
      const body = fr.parentNode && fr.parentNode.querySelector('[data-afrbody="' + CSS.escape(fr.dataset.afr) + '"]');
      sec = body && body.querySelector('.fsec[data-fskind]');
      if(sec && !sec.querySelector('[data-fsadd]')) sec = null;
    }
    if(!sec){ if(!(e.target.closest && e.target.closest('.up-box, .up-field, .rw-ph, input[type=file]'))) e.preventDefault(); return; }
    e.preventDefault();
    const fs = e.dataTransfer && e.dataTransfer.files; if(!fs || !fs.length) return;
    const arr = Array.from(fs), ttl = sec.dataset.fvtitle || '';
    /* پیش از آپلود می‌پرسد؛ رها کردن اشتباهی روی کارت دیگری چیزی ثبت نمی‌کند */
    askConfirm('آپلود ' + (arr.length > 1 ? toFa(arr.length) + ' فایل' : 'فایل') + '؟',
      (ttl ? 'به «' + ttl + '» اضافه شود:\n' : 'این فایل‌ها به همین سند اضافه شوند:\n') + arr.slice(0, 8).map(f => '• ' + f.name).join('\n') + (arr.length > 8 ? '\n…' : ''),
      'آپلود').then(ok => { if(ok) fsAddFiles(sec, arr); });
  });
  /* دکمهٔ آپلود سربرگ کارت: کارت باز می‌شود و انتخاب فایل (چندتایی) می‌آید */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-admup]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const card = b.closest('.rv.adm-k');
    if(b.dataset.admup === 'design'){
      const id = card && (card.dataset.id || (card.querySelector('[data-edit]') || {dataset:{}}).dataset.edit);
      if(id && typeof dsOpen === 'function'){ dsOpen(id, 'files'); return; }
    }
    if(card && !card.classList.contains('open')){
      card.classList.add('open'); const ax = card.querySelector('.adm-exp .ax'); if(ax) ax.textContent = '▴';
    }
    const sec = card && card.querySelector('.fsec[data-fskind]');
    const add = sec && sec.querySelector('[data-fsadd]');
    if(add){ add.click(); setTimeout(() => { try{ sec.scrollIntoView({behavior:'smooth', block:'nearest'}); }catch(er){} }, 60); }
    else showDialog('warn', 'افزودن فایل', 'برای این سند امکان افزودن فایل نیست.');
  }, true);

  document.addEventListener('click', e => {
    const pickBtn = e.target.closest && e.target.closest('.up-pick');
    if(pickBtn){
      const box = pickBtn.closest('.up-box');
      const inp = box ? box.querySelector('.a-file') : null;
      if(inp) inp.click();
      return;
    }
    const rm = e.target.closest && e.target.closest('[data-uprm]');
    if(rm){
      const field = rm.closest('.up-field');
      rm.closest('.up-it').remove();
      if(field) upSync(field);
      return;
    }
    /* استفادهٔ دوباره از فایلی که قبلاً در هر سندی بارگذاری شده (بی بارگذاری دوباره) */
    const dth = e.target.closest && e.target.closest('.af .af-sec.dt > .af-h');
    if(dth){ dth.parentElement.classList.toggle('open'); return; }
    const ur = e.target.closest && e.target.closest('[data-upreuse]');
    if(ur){ e.preventDefault(); e.stopPropagation(); upReuseOpen(ur.closest('.up-field'), ur); return; }
    const ui = e.target.closest && e.target.closest('[data-upru]');
    if(ui){ e.preventDefault(); const pop = ui.closest('.up-ru'); const field = pop && pop.__field; const it = upReuseList()[+ui.dataset.upru];
      if(field && it){ const have = new Set(attachList((field.querySelector('.a-link') || {}).value).map(a => a.url));
        if(!have.has(it.a.url)){ field.querySelector('.up-list').insertAdjacentHTML('beforeend', attachItemHtml(it.a, true)); upSync(field); }
        ui.classList.add('on'); ui.querySelector('em').textContent = 'افزوده شد'; }
      return; }
    if(!(e.target.closest && e.target.closest('.up-ru'))){ const op = document.querySelector('.up-ru'); if(op) op.remove(); }
    const au = e.target.closest && e.target.closest('[data-upurl]');
    if(au){
      const field = au.closest('.up-field');
      const inp = field && field.querySelector('.up-url');
      const v = inp ? inp.value.trim() : '';
      if(!/^https?:\/\//.test(v)){ showDialog('warn', 'نشانی درست نیست', 'نشانی باید با http یا https شروع شود.'); return; }
      field.querySelector('.up-list').insertAdjacentHTML('beforeend', attachItemHtml(attachList(v)[0], true));
      inp.value = '';
      upSync(field);
    }
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if(!el || !el.classList || !el.classList.contains('a-file')) return;
    const box = el.closest('.up-box');
    if(el.files && el.files.length) handleUpload(box, Array.from(el.files));
    el.value = '';
  });
  const upBoxAt = el => { const f = el && el.closest && el.closest('.up-field'); return f && f.querySelector('.up-box'); };
  ['dragenter','dragover'].forEach(ev => document.addEventListener(ev, e => {
    const box = upBoxAt(e.target);
    if(!box) return;
    e.preventDefault();
    box.classList.add('over');
  }));
  document.addEventListener('dragleave', e => {
    const box = upBoxAt(e.target);
    if(box && !(e.relatedTarget && box.closest('.up-field').contains(e.relatedTarget))) box.classList.remove('over');
  });
  document.addEventListener('drop', e => {
    const box = upBoxAt(e.target);
    if(!box) return;
    e.preventDefault();
    box.classList.remove('over');
    const fs = e.dataTransfer && e.dataTransfer.files;
    if(fs && fs.length) handleUpload(box, Array.from(fs));
  });

  /* ====== پر شدن خودکار طرف قرارداد، شماره و نام قرارداد ======
     هر کدام از سه کادر (طرف، شماره، نام قرارداد) پر شود، دو تای دیگر از
     قراردادهای ثبت‌شده و صورت وضعیت‌های قبلی پر می‌شوند. اگر چند قرارداد
     جور دربیاید، فهرست کوتاهی برای انتخاب باز می‌شود. چیزی که کاربر
     خودش نوشته دست نمی‌خورد؛ فقط کادرهای خالی یا خودکارپرشده. */
  const CT_FIELDS = {
    statement: {n:'a-sCno', s:'a-sName', p:'a-sParty'},
    contract:  {n:'a-cNo',  s:'a-cTitle', p:'a-cParty', s2:'a-cSubject'}
  };
  function ctIndex(){
    const out = [], seen = new Set();
    const canonP = v => { let c = String(v || '').trim(); try{ c = ctrCanon(canonicalName(c)); const sp = splitParts(c); if(sp) c = sp.n; }catch(e){} return c; };
    const add = (n, s, p, src) => {
      n = String(n || '').trim(); s = String(s || '').trim(); p = canonP(p);
      if(!n && !s) return;
      const k = toEn(n).toLowerCase() + '|' + normName(s) + '|' + normName(p);
      if(seen.has(k)) return; seen.add(k);
      out.push({n, s, p, src});
    };
    const all = (typeof adminAll !== 'undefined' && Array.isArray(adminAll)) ? adminAll : [];
    all.filter(x => x.kind === 'contract').forEach(x => add(pick(x.row, AD.cNo), pick(x.row, AD.cTitle) || pick(x.row, AD.cSubject), pick(x.row, AD.cParty), 'قرارداد'));
    try{ CT_BASE.forEach(x => add(x.n, x.s, x.p, 'قرارداد')); }catch(e){}
    all.filter(x => x.kind === 'statement').forEach(x => add(pick(x.row, AD.sCno), pick(x.row, AD.sName), pick(x.row, AD.sParty), 'صورت وضعیت'));
    /* ردیف‌هایی که فقط از صورت وضعیت آمده‌اند و همان شماره را دارند حذف می‌شوند */
    const withN = new Set(out.filter(x => x.n && x.src === 'قرارداد').map(x => toEn(x.n).toLowerCase()));
    return out.filter(x => x.src === 'قرارداد' || !x.n || !withN.has(toEn(x.n).toLowerCase()));
  }
  const ctSame = {
    n: (a, b) => !!a && !!b && toEn(a).toLowerCase().replace(/\s+/g, '') === toEn(b).toLowerCase().replace(/\s+/g, ''),
    s: (a, b) => !!a && !!b && normName(a) === normName(b),
    p: (a, b) => { if(!a || !b) return false; try{ return sameEntity(a, b); }catch(e){ return normName(a) === normName(b); } }
  };
  function ctChoose(cands, title){
    return new Promise(res => {
      let m = document.getElementById('ctChooseModal');
      if(!m){ m = document.createElement('div'); m.id = 'ctChooseModal'; m.className = 'modal-bg'; document.body.appendChild(m); }
      m.innerHTML = '<div class="modal-card ctch"><div class="mc-head"><b class="mc-title">' + esc(title) + '</b><button type="button" class="ico-btn" data-ctch="-1">' + icon('x', 'xi') + '</button></div><div class="ctch-l">' + cands.map((c, i) => '<button type="button" class="ctch-i" data-ctch="' + i + '"><b>' + esc(c.s || '—') + '</b>'
          + '<small>' + [c.n ? 'شماره ' + toFa(c.n) : '', c.p, c.src === 'صورت وضعیت' ? 'از صورت وضعیت‌های قبلی' : ''].filter(Boolean).map(esc).join(' · ') + '</small></button>').join('')
        + '<button type="button" class="ctch-i none" data-ctch="-1"><b>هیچ‌کدام</b><small>خودم پر می‌کنم</small></button></div></div>';
      try{ closePop(); }catch(e){}
      m.hidden = false;
      const done = v => { m.hidden = true; m.removeEventListener('click', on); res(v); };
      const on = e => { const b = e.target.closest('[data-ctch]'); if(b) done(+b.dataset.ctch); else if(e.target === m) done(-1); };
      m.addEventListener('click', on);
    });
  }
  document.addEventListener('change', async e => {
    const el = e.target;
    if(!el || !el.classList) return;
    let kind = '', key = '';
    for(const k of Object.keys(CT_FIELDS)) for(const f of ['n', 's', 'p']) if(el.classList.contains(CT_FIELDS[k][f])){ kind = k; key = f; }
    if(!kind || el.__ctFilling) return;
    /* زدن روی گزینهٔ فهرست، اول کادر را از فوکوس می‌اندازد و یک «change» با متنِ
       نیمه‌تایپ‌شده می‌دهد؛ آن نادیده گرفته می‌شود تا انتخاب واقعی برسد (وگرنه
       پنجرهٔ قرارداد باز می‌شد، فهرست بسته می‌شد و انتخاب از دست می‌رفت) */
    if(e.isTrusted && !pop.hidden && popInput === el) return;
    const v = String(el.value || '').trim();
    /* همان مقدار یک بار بررسی می‌شود (انتخاب از فهرست و بعد ترک کادر دو رویداد می‌دهند) */
    if(el.__ctLast === v) return;
    el.__ctLast = v;
    el.dataset.ctAuto = '';                       // کاربر خودش این کادر را عوض کرد
    if(!v) return;
    const host = el.closest('[data-id], [data-new-kind], .af') || document;
    const F = CT_FIELDS[kind];
    const get = f => host.querySelector('.' + F[f]);
    const free = f => { const t = get(f); return t && (!t.value.trim() || t.dataset.ctAuto === '1'); };
    const targets = ['n', 's', 'p'].filter(f => f !== key && free(f));
    if(!targets.length) return;
    /* کادرهایی که کاربر خودش پر کرده هم باید با قرارداد بخوانند */
    const fixed = ['n', 's', 'p'].filter(f => f !== key && !free(f) && get(f) && get(f).value.trim());
    let cands = ctIndex().filter(c => ctSame[key](c[key], v) && fixed.every(f => !c[f] || ctSame[f](c[f], get(f).value.trim())));
    /* فقط گزینه‌هایی که چیزی برای پر کردن دارند، و بی‌تکرار از نظر همان کادرها */
    const sig = c => targets.map(f => f === 'n' ? toEn(c[f] || '') : normName(c[f] || '')).join('|');
    const uniq = new Map(); cands.filter(c => targets.some(f => c[f])).forEach(c => { if(!uniq.has(sig(c))) uniq.set(sig(c), c); });
    cands = Array.from(uniq.values());
    if(!cands.length) return;
    let pickC = cands[0];
    /* برای قرارداد تازه، پر شدن از روی «طرف» همیشه پرسیده می‌شود (شاید قرارداد جدیدی است) */
    if(cands.length > 1 || (kind === 'contract' && key === 'p')){
      const i = await ctChoose(cands, cands.length > 1 ? 'کدام قرارداد؟' : 'همین قرارداد است؟');
      if(i < 0) return;
      pickC = cands[i];
    }
    targets.forEach(f => {
      const t = get(f); if(!t || !pickC[f]) return;
      t.__ctFilling = true; t.value = pickC[f]; t.dataset.ctAuto = '1';
      t.classList.remove('ct-flash'); void t.offsetWidth; t.classList.add('ct-flash');
      t.dispatchEvent(new Event('input', {bubbles:true}));
      t.__ctFilling = false;
    });
    if(kind === 'contract' && F.s2 && pickC.s){ const s2 = host.querySelector('.' + F.s2); if(s2 && !s2.value.trim()){ s2.value = pickC.s; s2.dataset.ctAuto = '1'; } }
  }, true);

  /* ردیف انتخاب‌شده‌ها در فرم مسئولین بررسی داخلی */
  /* ====== رسیدگی به شکل مسیر مرحله‌ای ======
     مسیر اصلی (تنظیم ← بررسی و تأیید داخلی ← پیمانکار ← کارفرما ← تأیید ← پرداخت)
     عمودی و شماره‌دار؛ مرحله‌های گذشته تیک می‌خورند، مرحلهٔ جاری برجسته است.
     ردها و کنسل جدا، زیر مسیر. مقدار همچنان در همان select مخفی ذخیره می‌شود
     (همان کلیک .af-c داخل .af-chips) تا admValues بدون تغییر بخواند. */
  const AFR_MAIN = ['در حال تنظیم','بررسی داخلی','تأیید داخلی','بررسی پیمانکار','تأیید پیمانکار','بررسی کارفرما','تایید شده','پرداخت شده'];
  /* هر ردِ مرحله روی گرهٔ «بررسی» همان مرحله می‌نشیند */
  const AFR_STOP = {'رد داخلی': 'بررسی داخلی', 'رد پیمانکار': 'بررسی پیمانکار', 'رد کارفرما': 'بررسی کارفرما'};
  const AFR_SUB = {'در حال تنظیم':'پیش‌نویس، هنوز ارسال نشده', 'بررسی داخلی':'نزد مسئولین بررسی تیم', 'تأیید داخلی':'آمادهٔ ارسال به طرف قرارداد',
    'بررسی پیمانکار':'نزد پیمانکار', 'تأیید پیمانکار':'پیمانکار پذیرفته', 'بررسی کارفرما':'نزد کارفرما / مشاور', 'تایید شده':'نهایی و تأییدشده', 'پرداخت شده':'تسویه شده',
    'رد داخلی':'در بررسی داخلی رد شد', 'رد پیمانکار':'پیمانکار رد کرد', 'رد کارفرما':'کارفرما رد کرد', 'کنسل شده':'پرونده بسته شد'};
  /* پرش از روی مرحله‌های اجباری گردش (مثلاً «در حال تنظیم» ← «بررسی کارفرما» بی بررسی داخلی) فقط با اجازهٔ
     «ویرایش مسیر گردش اسناد»؛ بقیه قدم‌به‌قدم جلو می‌روند (مرحله‌های پیمانکار اختیاری‌اند). برگشت، رد و کنسل آزاد است.
     خروجی: نام مرحله‌های اجباری که جا می‌افتند (خالی یعنی مجاز) */
  function rvSkipped(cur, nv){
    cur = String(cur || ''); nv = String(nv || '');
    const at0 = AFR_MAIN.indexOf(AFR_STOP[cur] || cur || 'در حال تنظیم'), to = AFR_MAIN.indexOf(nv);
    if(to === -1 || to <= at0 + 1 || cur === 'کنسل شده') return [];
    const from = at0 === -1 ? 0 : at0;
    return AFR_MAIN.slice(from + 1, to).filter(v => RV_CTR.indexOf(v) === -1);
  }
  window.rvSkipped = rvSkipped;
  window.rvJumpOk = (cur, nv) => { try{ return can('adm.path') || !rvSkipped(cur, nv).length; }catch(e){ return true; } };
  /* مرحله‌های همین سند (بی پیمانکار اگر از مسیر برداشته شده) */
  const afrSteps = nc => nc ? AFR_MAIN.filter(v => RV_CTR.indexOf(v) === -1) : AFR_MAIN;
  function afrStepCls(cur, v, steps){
    const at = steps.indexOf(cur), i = steps.indexOf(v);
    if(cur === 'کنسل شده') return ' cx';
    if(cur in AFR_STOP){ const k = steps.indexOf(AFR_STOP[cur]); return i < k ? ' done' : i === k ? ' stop' : ''; }
    return i < at ? ' done' : i === at ? ' cur' : '';
  }
  function afrTone(cur){ return !cur ? 'nil' : cur === 'کنسل شده' ? 'cx' : (cur in AFR_STOP) ? 'bad' : (cur === 'تایید شده' || cur === 'پرداخت شده') ? 'ok' : 'go'; }
  function afrNowHtml(cur, steps){
    const i = steps.indexOf(cur);
    return '<span class="afr-dot"></span><span class="afr-nt"><small>وضعیت فعلی</small><b>' + esc(cur || 'تعیین نشده') + '</b>'
      + (AFR_SUB[cur] ? '<em>' + esc(AFR_SUB[cur]) + '</em>' : '') + '</span>'
      + (i !== -1 ? '<span class="afr-pg"><b>' + toFa(i + 1) + '</b>/' + toFa(steps.length) + '</span>' : '');
  }
  /* opts: {nc: بی‌پیمانکار، kind، id (برای کلید ذخیرهٔ فوری)} */
  window.afrHtml = (cls, cur, opts) => {
    cur = String(cur || ''); opts = opts || {};
    const nc = !!opts.nc && RV_CTR.indexOf(cur) === -1, steps = afrSteps(nc);
    const all = [''].concat(REVIEW_STATES.map(x => x.v));
    if(cur && all.indexOf(cur) === -1) all.push(cur);
    return '<div class="field af-chips afr' + (nc ? ' afr-nc' : '') + '" data-tone="' + afrTone(cur) + '"' + (opts.id ? ' data-afrk="' + esc(opts.kind || '') + '" data-afrid="' + esc(opts.id) + '" data-afr0="' + esc(opts.eff != null ? opts.eff : cur) + '"' : '') + '>'
      + '<select class="' + cls + '" hidden>' + all.map(v => '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(v) + '</option>').join('') + '</select>'
      + '<div class="afr-now">' + afrNowHtml(cur, steps) + '</div>'
      + '<div class="afr-path" role="group" aria-label="مرحلهٔ رسیدگی">'
      +   AFR_MAIN.map(v => { const c = RV_CTR.indexOf(v) !== -1, n = steps.indexOf(v);
            return '<button type="button" class="af-c afr-s' + (c ? ' c' : '') + afrStepCls(cur, v, steps) + (v === cur ? ' on' : '') + '" data-afv="' + esc(v) + '"'
            + (v === cur ? ' aria-current="step"' : '') + '><i class="afr-n"><span>' + (n !== -1 ? toFa(n + 1) : '') + '</span></i><span class="afr-l">' + esc(v) + '</span>' + (c ? '<em class="afr-op">اختیاری</em>' : '') + '</button>'; }).join('')
      + '</div>'
      + (opts.id ? '<div class="afr-ctw"><label class="afr-ct"><input type="checkbox" data-afrctr="1"' + (nc ? '' : ' checked') + (RV_CTR.indexOf(cur) !== -1 ? ' disabled' : '') + '><i></i><span><b>بررسی و تأیید پیمانکار</b><small>' + (RV_CTR.indexOf(cur) !== -1 ? 'سند الان در مرحلهٔ پیمانکار است' : 'اگر لازم نیست خاموش کنید؛ از تأیید داخلی مستقیم به کارفرما') + '</small></span></label></div>' : '')
      + '<div class="afr-alt"><span class="afr-at">پایان دیگر</span>'
      +   ['رد داخلی','رد پیمانکار','رد کارفرما','کنسل شده'].map(v => '<button type="button" class="af-c afr-x ' + (v === 'کنسل شده' ? 'k' : 'r') + (RV_CTR.indexOf(v) !== -1 ? ' c' : '') + (v === cur ? ' on' : '') + '" data-afv="' + esc(v) + '">' + esc(v) + '</button>').join('')
      + '</div></div>';
  };
  function afrPaint(box){
    const sel = box && box.querySelector('select'); if(!sel) return;
    const cur = sel.value || '';
    const tg = box.querySelector('[data-afrctr]');
    const nc = box.classList.contains('afr-nc') && RV_CTR.indexOf(cur) === -1;
    const steps = afrSteps(nc);
    box.dataset.tone = afrTone(cur);
    box.querySelectorAll('.afr-s').forEach(b => {
      const v = b.dataset.afv, n = steps.indexOf(v);
      b.className = 'af-c afr-s' + (RV_CTR.indexOf(v) !== -1 ? ' c' : '') + afrStepCls(cur, v, steps) + (v === cur ? ' on' : '');
      const sp = b.querySelector('.afr-n > span'); if(sp) sp.textContent = n !== -1 ? toFa(n + 1) : '';
      if(v === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    if(tg){ tg.disabled = RV_CTR.indexOf(cur) !== -1; }
    const now = box.querySelector('.afr-now'); if(now) now.innerHTML = afrNowHtml(cur, steps);
  }
  /* کلید «بررسی و تأیید پیمانکار» در فرم: همان لحظه برای همین سند ذخیره می‌شود */
  document.addEventListener('change', e => {
    const t = e.target; if(!t || !t.matches || !t.matches('[data-afrctr]')) return;
    const box = t.closest('.afr'); if(!box) return;
    const on = t.checked; box.classList.toggle('afr-nc', !on); afrPaint(box);
    const k = box.dataset.afrk, id = box.dataset.afrid;
    if(k && id && window.rvCtrSet) window.rvCtrSet(k, id, on).then(() => { try{ shrToast(on ? 'مرحلهٔ پیمانکار در مسیر این سند است' : 'مرحلهٔ پیمانکار از مسیر این سند برداشته شد'); }catch(er){} })
      .catch(er => { t.checked = !on; box.classList.toggle('afr-nc', on); afrPaint(box); showDialog('err', 'ذخیره نشد', friendlyErr(er)); });
  });
  document.addEventListener('change', e => { const b = e.target && e.target.closest && e.target.closest('.afr'); if(b) afrPaint(b); });
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-rvtg]'); if(!t) return;
    const pk = t.parentElement.querySelector('.rvw2-pk'); if(!pk) return;
    pk.hidden = !pk.hidden; t.setAttribute('aria-expanded', pk.hidden ? 'false' : 'true');
    if(!pk.hidden){ const q = pk.querySelector('.rvw2-find'); if(q) setTimeout(() => q.focus(), 30); }
  });

