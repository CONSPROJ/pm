  /* ====== موتور آپلود v3 ======
     صف با سه آپلود هم‌زمان، فشرده‌سازی عکس‌های سنگین گوشی، تلاش دوباره
     خودکار با قطعی لحظه‌ای اینترنت، ردیف ناموفق با «تلاش دوباره»، رد کردن
     فایل تکراری، و جلوگیری از ذخیرهٔ فرم پیش از پایان آپلود. */
  const fmtMB = n => (n >= 1048576 ? toFa((n / 1048576).toFixed(n >= 10485760 ? 0 : 1)) + ' مگابایت' : toFa(Math.max(1, Math.round(n / 1024))) + ' کیلوبایت');
  async function upPrep(file){
    const t = String(file.type || '');
    const big = /^image\/jpe?g$/.test(t) ? 1.5 : /^image\/(png|webp)$/.test(t) ? 4 : 0;
    if(!big || file.size < big * 1048576 || typeof createImageBitmap !== 'function') return file;
    try{
      let bmp;
      try{ bmp = await createImageBitmap(file, {imageOrientation:'from-image'}); }catch(e){ bmp = await createImageBitmap(file); }
      const sc = Math.min(1, 2560 / Math.max(bmp.width, bmp.height));
      const w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      /* مستقیم WebP (شفافیت PNG می‌ماند)؛ فقط اگر مرورگر WebP نسازد JPEG. یک بار فشرده می‌شود، نه دو بار */
      const g = c.getContext('2d'); if(!/png/i.test(t)){ g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); } g.drawImage(bmp, 0, 0, w, h);
      try{ bmp.close(); }catch(e){}
      let blob = await new Promise(r => c.toBlob(r, 'image/webp', 0.82));
      if(!blob || blob.type !== 'image/webp'){ if(/png/i.test(t)){ g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); } blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.86)); }
      if(!blob || blob.size >= file.size * 0.85) return file;
      const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
      const nf = new File([blob], file.name.replace(/\.(png|webp|jpe?g|hei[cf])$/i, '') + '.' + ext, {type: blob.type, lastModified: file.lastModified});
      nf.__from = file.size; nf.__slim = 1;
      return nf;
    }catch(e){ return file; }
  }
  const upSleep = ms => new Promise(r => setTimeout(r, ms));
  /* هر آپلود در «لاگ کاربران» می‌نشیند: آپلودهای پشت‌سرهمِ یک بخش
     (تا ۴ ثانیه) یک ردیف می‌شوند — نوع «آپلود» در جدول پیام‌ها که همه‌جا
     جزو ردیف‌های سیستمی است و به زنگوله و پیام‌ها نمی‌رود. */
  const UP_LOG_KIND = 'آپلود';
  const UP_KIND_FA = {statement:'صورت وضعیت', contract:'قرارداد', letter:'نامه', minute:'صورتجلسه', design:'اسناد طراحی',
    report:'گزارش پیمانکاری', prc:'تدارکات', issue:'موانع', other:'سایر'};
  const upLogQ = new Map();
  function upLog(links, kind){
    const k = kind || 'other';
    const q = upLogQ.get(k) || {links: [], t: 0};
    q.links = q.links.concat((links || []).filter(Boolean));
    clearTimeout(q.t);
    q.t = setTimeout(() => {
      upLogQ.delete(k);
      if(!q.links.length) return;
      const me = activeUserName(); if(!me) return;
      const names = attachList(q.links.join('\n')).map(a => a.name);
      supaFetch('nudges', {method:'POST', body:[{date_fa: todayShamsi(), from_name: me, to_name: me, kind: UP_LOG_KIND,
        item_id: k, title: (UP_KIND_FA[k] || k) + ' (' + toFa(names.length) + ' فایل)', message: q.links.join('\n'), seen: true}]}).catch(() => {});
    }, 4000);
    upLogQ.set(k, q);
  }
  /* ====== پنجرهٔ شناور آپلود ======
     هر آپلودی، از هر جای سامانه: نام فایل، درصد، و در پایان «آپلود کامل شد» */
  const upHud = {m: new Map(), n: 0, ok: 0, bad: 0, t: 0, to: null};   // to: سندی که فایل یکراست رویش ثبت می‌شود {t عنوان، ok}
  function upHudPaint(){
    let el = document.getElementById('upHud');
    if(!el){ el = document.createElement('div'); el.id = 'upHud'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    const L = Array.from(upHud.m.values());
    clearTimeout(upHud.t);
    if(!L.length){
      if(!upHud.ok && !upHud.bad){ el.classList.remove('on'); return; }
      el.className = 'on done' + (upHud.bad ? ' bad' : '');
      el.innerHTML = '<span class="uh-ic">' + (upHud.bad ? '!' : icon('check')) + '</span><span class="uh-t"><b>' + (upHud.bad ? (upHud.ok ? toFa(upHud.ok) + ' فایل آپلود شد، ' + toFa(upHud.bad) + ' ناموفق' : 'آپلود ناموفق بود') : (upHud.ok > 1 ? toFa(upHud.ok) + ' فایل' : 'فایل') + ' کامل آپلود شد') + '</b><small>' + (upHud.bad ? 'دوباره تلاش کنید' : upHud.to ? (upHud.to.ok ? 'به «' + esc(upHud.to.t) + '» اضافه شد' : 'در حال ثبت در سند…') : 'برای ثبت در سند، ذخیره را بزنید (اگر در فرم هستید)') + '</small></span>';
      upHud.t = setTimeout(() => { el.classList.remove('on'); upHud.ok = 0; upHud.bad = 0; upHud.to = null; }, 4500);
      return;
    }
    const pct = Math.round(L.reduce((a, x) => a + x.p, 0) / L.length * 100);
    el.className = 'on';
    el.innerHTML = '<span class="uh-ring" style="--p:' + pct + '"><b>' + toFa(pct) + '٪</b></span>'
      + '<span class="uh-t"><b>در حال آپلود ' + (L.length > 1 ? toFa(L.length) + ' فایل' : '') + '</b>'
      + L.slice(0, 3).map(x => '<small><i style="width:' + Math.round(x.p * 100) + '%"></i><span>' + esc(x.name) + '</span><em>' + toFa(Math.round(x.p * 100)) + '٪</em></small>').join('') + '</span>';
  }
  async function upTry(file, onP, kind){
    /* پیام‌ها (ویس و فایل گفت‌وگو) حباب خودشان را دارند؛ پنجرهٔ «آپلود شد» لازم نیست */
    if(kind === 'chat') return upTry0(file, onP, kind);
    const hid = ++upHud.n;
    upHud.m.set(hid, {name: file.name || 'فایل', p: 0}); upHudPaint();
    const onP2 = p => { const o = upHud.m.get(hid); if(o){ o.p = p; upHudPaint(); } if(onP) onP(p); };
    try{ const u = await upTry0(file, onP2, kind); upHud.ok++; return u; }
    catch(er){ upHud.bad++; throw er; }
    finally{ upHud.m.delete(hid); upHudPaint(); }
  }
  async function upTry0(file, onP, kind){
    let last = null;
    for(let i = 0; i < 3; i++){
      try{ const u = await uploadAny(file, onP, kind); try{ upLog([u], kind); }catch(e){} return u; }
      catch(er){
        last = er;
        const st = er && er.status;
        if(!(st === 0 || st === 429 || st >= 500) || i === 2) throw er;
        await upSleep(900 * (i + 1) * (i + 1));
      }
    }
    throw last;
  }
  /* صف مشترک: حداکثر سه آپلود هم‌زمان در کل صفحه */
  const upQ = [];
  let upRun = 0;
  function upEnqueue(job){ return new Promise((res, rej) => { upQ.push({job, res, rej}); upPump(); }); }
  function upPump(){
    while(upRun < 3 && upQ.length){
      const it = upQ.shift(); upRun++;
      it.job().then(it.res, it.rej).finally(() => { upRun--; upPump(); });
    }
  }
  const upFiles = new WeakMap();   // ردیف ناموفق → فایل، برای «تلاش دوباره»
  function upBusyPaint(field){
    if(!field) return;
    const busy = field.querySelectorAll('.up-it.busy').length;
    field.classList.toggle('up-busy', !!busy);
    const pg = field.querySelector('.up-prog'), hint = field.querySelector('.up-hint2');
    if(pg){
      const rows = Array.from(field.querySelectorAll('.up-it.busy'));
      const pct = rows.length ? Math.round(rows.reduce((n, r) => n + (+r.dataset.p || 0), 0) / rows.length * 100) : 0;
      clearTimeout(pg.__t);
      if(busy){
        pg.hidden = false; pg.classList.remove('done'); if(hint) hint.hidden = true;
        pg.textContent = toFa(busy) + ' فایل در حال آپلود · ' + toFa(pct) + '٪ — تا پایان صبر کنید';
      }else if(field.__upOk){
        /* پایان: همین‌جا در پنجره «آپلود شد» می‌آید */
        const n = field.__upOk, bad = field.querySelectorAll('.up-it.fail').length; field.__upOk = 0;
        pg.hidden = false; pg.classList.add('done'); if(hint) hint.hidden = true;
        pg.textContent = '✓ ' + (n > 1 ? toFa(n) + ' فایل' : 'فایل') + ' آپلود شد' + (bad ? ' · ' + toFa(bad) + ' ناموفق' : '') + ' — با «ذخیره» در سند ثبت می‌شود';
        pg.__t = setTimeout(() => { pg.hidden = true; pg.classList.remove('done'); if(hint) hint.hidden = false; }, 7000);
      }else{ pg.hidden = true; if(hint) hint.hidden = false; pg.textContent = ''; }
    }
  }
  function upRowHtml(file, note){
    return '<span class="up-ext">' + esc(((file.name.match(/\.([a-z0-9]{1,5})$/i) || ['', 'فایل'])[1]).toUpperCase()) + '</span>'
      + '<span class="up-nm"><b>' + esc(file.name) + '</b><small>' + esc(note) + ' <em>۰٪</em></small><i class="up-bar"><i></i></i></span>';
  }
  async function upOne(field, row, file0, old){
    row.className = 'up-it busy'; row.dataset.p = '0';
    row.innerHTML = upRowHtml(file0, 'آماده‌سازی…');
    upBusyPaint(field);
    const file = await upPrep(file0);
    const note = file.__from ? ('فشرده شد ' + fmtMB(file.__from) + ' ← ' + fmtMB(file.size)) : fmtMB(file.size);
    row.innerHTML = upRowHtml(file, 'در حال آپلود · ' + note);
    const bar = row.querySelector('.up-bar > i'), pct = row.querySelector('em');
    try{
      const url = await upEnqueue(() => upTry(file, p => {
        row.dataset.p = String(p); bar.style.width = Math.round(p * 100) + '%'; pct.textContent = toFa(Math.round(p * 100)) + '٪';
        upBusyPaint(field);
      }, field.dataset.kind || ''));
      /* هم‌نام: فایل تازه جای قبلی می‌نشیند و شرح قبلی می‌ماند */
      const keepNote = old && old.isConnected ? ((old.querySelector('.up-desc') || {}).value || '') : '';
      const full = keepNote ? attachFullOf(url, attachList(url)[0].name, keepNote) : url;
      const a = attachList(full)[0];
      if(a) a.info = (old ? 'جایگزین شد · ' : '') + note;
      const tmp = document.createElement('div'); tmp.innerHTML = attachItemHtml(a, true);
      const neu = tmp.firstElementChild; neu.classList.add('just');
      if(old && old.isConnected){ old.replaceWith(neu); row.remove(); } else row.replaceWith(neu);
      field.__upOk = (field.__upOk || 0) + 1;
      return full;
    }catch(err){
      row.className = 'up-it fail';
      row.innerHTML = '<span class="up-ext">!</span><span class="up-nm"><b>' + esc(file0.name) + '</b><small>آپلود نشد — ' + esc(friendlyErr(err)) + '</small></span>'
        + '<button type="button" class="up-btn" data-upretry="1" title="تلاش دوباره">' + UP_I.retry + '<span>دوباره</span></button>'
        + '<button type="button" class="up-btn rm" data-uprm="1" title="کنار گذاشتن">' + UP_I.x + '</button>';
      upFiles.set(row, file0);
      return '';
    }finally{
      upSync(field); upBusyPaint(field);
      if(typeof field.__upDone === 'function') field.__upDone();
    }
  }
  async function handleUpload(box, files){
    const field = box && box.closest('.up-field');
    if(!field || !files || !files.length) return []; upHud.to = null;
    const list = field.querySelector('.up-list');
    /* فایل هم‌نام با فایلی که از قبل هست: جایگزین می‌شود، نه اضافه */
    const have = new Map(Array.from(list.querySelectorAll('.up-it[data-url]')).map(r => [(r.querySelector('.up-nm b') || {}).textContent || '', r]));
    const big = [], rep = [], seen = new Set();
    /* کدینگ: فایل‌های پیوست فرم یک سند نام همان کد را می‌گیرند (کد، کد-۰۲، …) */
    /* پیش از تصمیم دربارهٔ تغییر نام، تنظیم کدینگ همین پروژه باید رسیده باشد */
    /* تنظیم کدینگ پیش از هر بارگذاری تازه خوانده می‌شود (اگر بیش از یک دقیقه گذشته) */
    try{ if(window.dcgLoad && (!window.__dcLoaded || Date.now() - (window.__dcAt || 0) > 60000)) await Promise.race([window.dcgLoad(true), new Promise(r => setTimeout(r, 4000))]); }catch(e){}
    try{ const base = window.__dcLoaded && window.dcFileBase && window.dcFileBase(field);
      if(base){ let n = list.querySelectorAll('.up-it[data-url]').length; files = Array.from(files).map(f => { const ext = (/\.[A-Za-z0-9]{1,6}$/.exec(f.name) || [''])[0].toLowerCase(); const nm = base + (n++ ? '-' + String(n).padStart(2, '0') : '') + ext; return nm === f.name ? f : new File([f], nm, {type: f.type, lastModified: f.lastModified}); }); } }catch(e){}
    const jobs = Array.from(files).filter(f => {
      if(f.size > upMaxMB() * 1048576 && !/^image\//.test(f.type)){ big.push(f.name); return false; }
      if(seen.has(f.name)) return false;
      seen.add(f.name); return true;
    }).map(file => {
      const old = have.get(file.name) || null;
      if(old) rep.push(file.name);
      const row = document.createElement('div');
      if(old) old.insertAdjacentElement('afterend', row); else list.appendChild(row);
      return upOne(field, row, file, old);
    });
    if(rep.length) upNotice(field, toFa(rep.length) + ' فایل هم‌نام جایگزینِ نسخهٔ قبلی می‌شود: ' + rep.join('، '));
    if(big.length) showDialog('warn', 'حجم بیش از حد', big.join('\n') + '\nهر فایل حداکثر ' + upMaxTxt() + '. فایل‌های بزرگ را فشرده (zip) یا چندتکه کنید.');
    return (await Promise.all(jobs)).filter(Boolean);
  }
  function upNotice(field, msg){
    let n = field.querySelector('.up-note');
    if(!n){ n = document.createElement('div'); n.className = 'up-note'; field.querySelector('.up-box').insertAdjacentElement('afterend', n); }
    n.textContent = msg; n.hidden = false;
    clearTimeout(n.__t); n.__t = setTimeout(() => { n.hidden = true; }, 6000);
  }
  /* تلاش دوباره برای ردیف ناموفق */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-upretry]');
    if(!b) return;
    const row = b.closest('.up-it'), field = row && row.closest('.up-field'), f = row && upFiles.get(row);
    if(f && field) upOne(field, row, f);
  });
  /* کل کادر قابل لمس است؛ دکمهٔ دوربین فقط روی گوشی دیده می‌شود */
  document.addEventListener('click', e => {
    const cam = e.target.closest && e.target.closest('.up-cam');
    if(cam){ const i = cam.closest('.up-box').querySelector('.a-cam'); if(i) i.click(); return; }
    const box = e.target.closest && e.target.closest('.up-field .up-box');
    if(box && !e.target.closest('button, input, a')){ const i = box.querySelector('.a-file:not(.a-cam)'); if(i) i.click(); }
  });
  document.addEventListener('keydown', e => {
    if((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.up-field .up-box')){ e.preventDefault(); const i = e.target.querySelector('.a-file:not(.a-cam)'); if(i) i.click(); }
  });
  /* چسباندن عکس یا فایل از حافظه (اسکرین‌شات) در فرمی که کادر پیوست دارد */
  document.addEventListener('paste', e => {
    const fs = e.clipboardData && e.clipboardData.files;
    if(!fs || !fs.length) return;
    const fields = Array.from(document.querySelectorAll('.up-field')).filter(f => f.offsetParent !== null);
    if(!fields.length) return;
    const ae = document.activeElement;
    const near = (ae && ae.closest) ? ae.closest('.modal-card, .af, .modal') : null;
    const field = (near && fields.find(f => near.contains(f))) || fields[fields.length - 1];
    e.preventDefault();
    const stamp = toEn(todayShamsi()).replace(/\//g, '-');
    const named = Array.from(fs).map((f, i) => (f.name && !/^image\.(png|jpe?g)$/i.test(f.name)) ? f
      : new File([f], 'تصویر-' + stamp + '-' + (Date.now() % 100000) + (i ? '-' + i : '') + '.' + ((f.type.split('/')[1] || 'png').replace('jpeg', 'jpg')), {type: f.type}));
    handleUpload(field.querySelector('.up-box'), named);
  });
  /* تا آپلود تمام نشده، دکمهٔ ذخیرهٔ همان فرم کار نمی‌کند و بستن صفحه هشدار می‌دهد */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button.send, button.go, [data-dsgo], button[type=submit]');
    if(!b) return;
    const wrap = b.closest('.modal-card, .af, .modal, form');
    const busy = wrap && wrap.querySelector('.up-field.up-busy');
    if(!busy) return;
    e.preventDefault(); e.stopImmediatePropagation();
    busy.classList.remove('up-wait'); void busy.offsetWidth; busy.classList.add('up-wait');
    try{ busy.scrollIntoView({block:'nearest', behavior:'smooth'}); }catch(er){}
    upNotice(busy, 'آپلود هنوز تمام نشده؛ چند لحظه صبر کنید و بعد ذخیره کنید.');
  }, true);
  window.addEventListener('beforeunload', e => {
    if(document.querySelector('.up-it.busy')){ e.preventDefault(); e.returnValue = ''; }
  });

