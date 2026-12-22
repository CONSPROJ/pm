  /* ====== محل آپلود (تنظیم ادمین) ======
     ادمین در «مدیریت کاربران ← محل آپلود» تعیین می‌کند فایل‌های تازه
     کجا بروند: فضای سامانه (سطل و ساختار پوشه‌ها)، گوگل درایو (پوشهٔ
     هر نوع سند) یا خودکار. تنظیم در جدول lists با نوع «تنظیم آپلود»
     ذخیره می‌شود تا برای همهٔ کاربران یکی باشد. */
  const UP_KIND = 'تنظیم آپلود';
  const UP_KINDS = [['statement','صورت وضعیت'],['contract','قرارداد'],['minute','صورتجلسه'],['letter','نامه'],['design','اسناد طراحی'],['hse','ایمنی (HSE)'],['qc','کنترل کیفیت'],['backup','پشتیبان سامانه'],['chat','پیام‌ها']];
  const UP_DEF = {mode:'auto', bucket: STORAGE_BUCKET, folder:'{kind}/{year}/{month}', driveUrl:'', driveFolder:'', driveFolders:{}};
  let upCfg = Object.assign({}, UP_DEF);
  function upCfgLoad(lists){
    const raw = (lists && lists[UP_KIND]) || [];
    if(!raw.length) return;
    try{ upCfg = Object.assign({}, UP_DEF, JSON.parse(raw[0]) || {}); }catch(e){}
    storageOff = upCfg.mode === 'drive';
  }
  async function upCfgSave(cfg){
    try{ await listsDel(UP_KIND); }catch(e){}
    await listsPut([{kind: UP_KIND, value: JSON.stringify(cfg)}], 'merge');
    upCfg = Object.assign({}, UP_DEF, cfg);
    storageOff = upCfg.mode === 'drive';
    try{ clearNetCache(); }catch(e){}
    /* فرم‌های بازِ دفتر فنی هم مقصد تازه را نشان دهند */
    document.querySelectorAll('.up-field').forEach(f => {
      const d = f.querySelector('.up-dest b'); if(d) d.textContent = upDestText(f.dataset.kind || '');
    });
  }
  /* مسیر پوشه برای یک نوع سند، با سال و ماه شمسی */
  function upFolderOf(kind){
    const p = faParts(todayShamsi()) || [];
    return String(upCfg.folder || '').replace(/\{kind\}/g, kind || 'other')
      .replace(/\{year\}/g, toEn(String(p[0] || ''))).replace(/\{month\}/g, toEn(String(p[1] || '')).padStart(2, '0'))
      .replace(/[^A-Za-z0-9/_-]/g, '').replace(/\/+/g, '/').replace(/^\/|\/$/g, '');
  }
  function upDestText(kind){
    if(upCfg.mode === 's3') return 'فضای ابری (خصوصی) › ' + ((UP_KINDS.find(x => x[0] === kind) || [])[1] || 'سایر');
    if(upCfg.mode === 'drive' || storageOff)
      return 'گوگل درایو' + ((upCfg.driveFolders || {})[kind] || upCfg.driveFolder ? ' — پوشهٔ تعیین‌شده برای ' + ((UP_KINDS.find(x => x[0] === kind) || [])[1] || 'این بخش') : '');
    const f = upFolderOf(kind);
    return 'فضای سامانه › ' + (upCfg.bucket || STORAGE_BUCKET) + (f ? '/' + f : '');
  }
  function upCfgHtml(){
    const c = upCfg;
    const mode = (k, t, d, ic) => '<label class="upc-m' + (c.mode === k ? ' on' : '') + '"><input type="radio" name="upcMode" value="' + k + '"' + (c.mode === k ? ' checked' : '') + '>'
      + '<span class="upc-mi">' + ic + '</span><span class="upc-mt"><b>' + t + '</b><small>' + d + '</small></span></label>';
    return '<div class="upc" data-mode="' + esc(c.mode) + '">'
      + '<div class="upc-hero"><span class="upc-hi">' + UP_I.up + '</span><span><b>محل آپلود پیوست‌ها</b>'
      +   '<small>فایل‌هایی که از این به بعد در دفتر فنی پیوست می‌شوند کجا ذخیره شوند. فایل‌های قبلی سر جایشان می‌مانند.</small></span></div>'
      + '<div class="upc-modes">'
      +   mode('s3', 'فضای ابری S3 (پیشنهادی)', 'آروان، لیارا و…؛ حجم زیاد، فایل تا ۲ گیگ، خصوصی', UP_I.up)
      +   mode('auto', 'خودکار', 'فضای سامانه؛ اگر در دسترس نبود گوگل درایو', UP_I.clip)
      +   mode('sb', 'فقط فضای سامانه', 'Supabase Storage — سریع، تا ۵۰ مگابایت، دانلود مستقیم', UP_I.clip)
      +   mode('drive', 'فقط گوگل درایو', 'از طریق Apps Script، هر نوع سند در پوشهٔ خودش', UP_I.open)
      + '</div>'
      + s3SecHtml(1) + s3SecHtml(2)
      + '<div class="upc-sec" data-upc-for="sb"><b class="upc-st">فضای سامانه</b>'
      +   '<div class="upc-g"><label><span>نام سطل (Bucket)</span><input type="text" class="upc-bucket" dir="ltr" value="' + esc(c.bucket || '') + '"></label>'
      +   '<label><span>ساختار پوشه‌ها</span><input type="text" class="upc-folder" dir="ltr" value="' + esc(c.folder || '') + '">'
      +     '<small class="upc-hint">{kind} نوع سند · {year} سال · {month} ماه (شمسی)</small></label></div>'
      +   '<div class="upc-prev">' + UP_KINDS.map(([k, t]) => '<span><u>' + t + '</u><code>' + esc((c.bucket || '') + '/' + upFolderOf(k)) + '/…</code></span>').join('') + '</div>'
      +   '<div class="upc-row"><button type="button" class="mini" data-upc-test="1">بررسی اتصال</button><span class="upc-res"></span></div>'
      + '</div>'
      + '<div class="upc-sec" data-upc-for="drive"><b class="upc-st">گوگل درایو</b>'
      +   '<div class="upc-g"><label><span>نشانی Apps Script (exec)</span><input type="text" class="upc-durl" dir="ltr" placeholder="خالی = همان نشانی فعلی سامانه" value="' + esc(c.driveUrl || '') + '"></label>'
      +   '<label><span>پوشهٔ پیش‌فرض (Folder ID)</span><input type="text" class="upc-dfold" dir="ltr" value="' + esc(c.driveFolder || '') + '"></label></div>'
      +   '<div class="upc-g five">' + UP_KINDS.map(([k, t]) => '<label><span>پوشهٔ ' + t + '</span><input type="text" class="upc-dk" data-k="' + k + '" dir="ltr" placeholder="پیش‌فرض" value="' + esc((c.driveFolders || {})[k] || '') + '"></label>').join('') + '</div>'
      + '</div>'
      + '<div class="upc-foot"><small>فایل‌های قبلی سر جایشان می‌مانند و باز می‌شوند. برای فضای ابری، فایل storage_s3.sql یک بار در Supabase اجرا شود.</small>'
      +   '<button type="button" class="mini go" data-upc-save="1">ذخیرهٔ تنظیمات</button></div>'
      + '</div>';
  }
  function upCfgRead(box){
    const v = s => String((box.querySelector(s) || {}).value || '').trim();
    const df = {};
    box.querySelectorAll('.upc-dk').forEach(i => { if(i.value.trim()) df[i.dataset.k] = i.value.trim(); });
    return {mode: (box.querySelector('input[name="upcMode"]:checked') || {}).value || 'auto',
      bucket: v('.upc-bucket') || STORAGE_BUCKET, folder: v('.upc-folder'), driveUrl: v('.upc-durl'), driveFolder: v('.upc-dfold'), driveFolders: df};
  }
  document.addEventListener('change', e => {
    const r = e.target.closest && e.target.closest('input[name="upcMode"]');
    if(!r) return;
    const box = r.closest('.upc');
    box.querySelectorAll('.upc-m').forEach(m => m.classList.toggle('on', m.contains(r)));
    box.dataset.mode = r.value;
  });
  document.addEventListener('input', e => {
    if(!e.target.classList || !(e.target.classList.contains('upc-folder') || e.target.classList.contains('upc-bucket'))) return;
    const box = e.target.closest('.upc');
    const keep = upCfg; upCfg = Object.assign({}, upCfg, upCfgRead(box));
    box.querySelector('.upc-prev').innerHTML = UP_KINDS.map(([k, t]) => '<span><u>' + t + '</u><code>' + esc((upCfg.bucket || '') + '/' + upFolderOf(k)) + '/…</code></span>').join('');
    upCfg = keep;
  });
  document.addEventListener('click', async e => {
    const t = e.target.closest && e.target.closest('[data-upc-test]');
    if(t){
      const box = t.closest('.upc'), res = box.querySelector('.upc-res');
      const b = upCfgRead(box).bucket;
      res.className = 'upc-res'; res.textContent = 'در حال بررسی…';
      try{
        const r = await fetch(SUPA_URL + '/storage/v1/object/list/' + encodeURIComponent(b), {method:'POST',
          headers:{'apikey': SUPA_KEY, 'Authorization':'Bearer ' + SUPA_KEY, 'Content-Type':'application/json'},
          body: JSON.stringify({prefix:'', limit:1})});
        if(r.ok){ res.className = 'upc-res ok'; res.textContent = 'سطل «' + b + '» در دسترس است ✓'; }
        else{ const tx = await r.text(); res.className = 'upc-res bad';
          res.textContent = (/not found/i.test(tx) ? 'سطل «' + b + '» ساخته نشده — فایل supabase_storage.sql را اجرا کنید.' : 'کد ' + r.status + ' — ' + tx.slice(0, 120)); }
      }catch(er){ res.className = 'upc-res bad'; res.textContent = 'اتصال برقرار نشد.'; }
      return;
    }
    const s = e.target.closest && e.target.closest('[data-upc-save]');
    if(s){
      const box = s.closest('.upc');
      s.disabled = true;
      try{ await upCfgSave(upCfgRead(box)); showDialog('ok', 'ذخیره شد', 'فایل‌های تازه از این به بعد به محل تعیین‌شده آپلود می‌شوند.'); }
      catch(er){ showDialog('err', 'ذخیره نشد', friendlyErr(er)); }
      s.disabled = false;
    }
  });
  const UP_I = {
    up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7.5 8.5L12 4l4.5 4.5"/><path d="M4 15v3.5A1.5 1.5 0 005.5 20h13a1.5 1.5 0 001.5-1.5V15"/></svg>',
    dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M7.5 11.5L12 16l4.5-4.5"/><path d="M5 20h14"/></svg>',
    open:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-8 8"/><path d="M18 14v5a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 014 19V7.5A1.5 1.5 0 015.5 6H10"/></svg>',
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5l-7.8 7.8a5 5 0 01-7.1-7.1l8.1-8.1a3.3 3.3 0 014.7 4.7l-8.1 8.1a1.7 1.7 0 01-2.4-2.4l7.4-7.4"/></svg>',
    cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5A1.5 1.5 0 015.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0120 8.5v9a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 17.5z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    retry:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0113.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.7 5.6L4 15.5M4 20v-4.5h4.5"/></svg>',
    prev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>'
  };
  function attachList(val){
    return String(val || '').split(/\s*\n\s*|\s+(?=https?:\/\/|s3b?:)/).map(s => s.trim()).filter(s => /^(https?:\/\/|s3b?:[a-z]+\/)/.test(s)).map(u => {
      let name = '', note = '';
      const h = u.indexOf('#');
      if(h !== -1){
        /* «#نام|شرح» — هر دو کدشده؛ «|» خام فقط جداکننده است */
        const fr = u.slice(h + 1), bar = fr.indexOf('|');
        const dec = x => { try{ return decodeURIComponent(x); }catch(e){ return x; } };
        name = dec(bar === -1 ? fr : fr.slice(0, bar));
        if(bar !== -1) note = dec(fr.slice(bar + 1)).trim();
      }
      const base = h === -1 ? u : u.slice(0, h);
      const src = /^s3b?:/.test(base) ? 's3' : /\/storage\/v1\/object\//.test(base) ? 'sb' : (/drive\.google|docs\.google/.test(base) ? 'drive' : 'web');
      if(!name){
        if(src === 'drive') name = 'فایل گوگل درایو';
        else if(src === 's3') name = 'پیوست.' + (base.split(',')[0].match(/\.([a-z0-9]{1,8})$/) || ['', 'bin'])[1];
        else{ try{ name = decodeURIComponent(base.split('?')[0].split('/').pop() || '') || 'پیوست'; }catch(e){ name = 'پیوست'; } }
      }
      const ext = (name.match(/\.([a-z0-9]{1,5})$/i) || ['', ''])[1].toLowerCase();
      const a = {url: base, full: u, name, src, ext, note};
      /* فایل خصوصی: نشانیِ واقعی هنگام کلیک از سرور گرفته می‌شود */
      if(src === 's3'){ a.slot = /^s3b:/.test(base) ? 2 : 1; const kk = base.slice(base.indexOf(':') + 1).split(','); a.key = kk[0]; if(kk[1]) a.thumb = kk[1]; a.url = s3Href(a, false); }
      return a;
    });
  }
  /* نشانی کامل یک پیوست با نام و شرح (شرح خالی = بدون «|») */
  function attachFullOf(full, name, note){
    const h = String(full).indexOf('#'), base = h === -1 ? String(full) : String(full).slice(0, h);
    note = String(note || '').trim();
    return base + '#' + encodeURIComponent(name || '') + (note ? '|' + encodeURIComponent(note) : '');
  }
  function attachDownloadUrl(a){
    if(a.src === 's3') return s3Href(a, true);
    if(a.src === 'sb') return a.url + (a.url.indexOf('?') === -1 ? '?' : '&') + 'download=' + encodeURIComponent(a.name);
    if(a.src === 'drive'){
      const m = a.url.match(/\/d\/([\w-]{10,})/) || a.url.match(/[?&]id=([\w-]{10,})/);
      if(m) return 'https://drive.google.com/uc?export=download&id=' + m[1];
    }
    return a.url;
  }
  const ATT_KIND = e => /^(pdf)$/.test(e) ? 'pdf' : /^(png|jpe?g|webp|gif|heic)$/.test(e) ? 'img'
    : /^(xlsx?|csv)$/.test(e) ? 'xls' : /^(docx?)$/.test(e) ? 'doc' : /^(dwg|dxf)$/.test(e) ? 'cad' : /^(zip|rar|7z)$/.test(e) ? 'zip' : /^(mp4|mov|m4v|webm|3gp)$/.test(e) ? 'vid' : 'file';
  function attachItemHtml(a, editable){
    const th = attThumb(a);
    return '<div class="up-it k-' + ATT_KIND(a.ext) + '" data-url="' + esc(a.full) + '">'
      + '<span class="up-ext' + (th ? ' has-th' : '') + '">' + (th || esc((a.ext || 'فایل').toUpperCase())) + '</span>'
      + (editable ? '<span class="up-col">' : '')
      + '<button type="button" class="up-nm" data-fv="1" title="نمایش ' + esc(a.name) + '"><b>' + esc(a.name) + '</b>'
      +   '<small>' + (a.info ? esc(a.info) + ' · ' : '') + (!editable && a.note ? esc(a.note) + ' · ' : '') + (a.src === 's3' ? 'فضای ابری' : a.src === 'sb' ? 'فضای سامانه' : a.src === 'drive' ? 'گوگل درایو' : 'لینک') + '</small></button>'
      /* شرح هر فایل (اختیاری)، زیر نامش؛ همراه نشانی فایل ذخیره می‌شود */
      + (editable ? '<input type="text" class="up-desc" maxlength="140" placeholder="شرح این فایل (اختیاری)" value="' + esc(a.note || '') + '" aria-label="شرح فایل ' + esc(a.name) + '"></span>' : '')
      + '<a class="up-btn dl" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener" title="دانلود">' + UP_I.dl + '<span>دانلود</span></a>'
      + '<a class="up-btn" href="' + esc(a.url) + '" target="_blank" rel="noopener" title="باز کردن">' + UP_I.open + '</a>'
      + (editable ? '<button type="button" class="up-btn rm" data-uprm="1" title="حذف از این سند">' + UP_I.x + '</button>' : '')
      + '</div>';
  }
  document.addEventListener('input', e => {
    const d = e.target; if(!d || !d.classList || !d.classList.contains('up-desc')) return;
    const row = d.closest('.up-it[data-url]'), field = d.closest('.up-field'); if(!row) return;
    const a = attachList(row.dataset.url)[0]; if(!a) return;
    row.dataset.url = attachFullOf(row.dataset.url, a.name, d.value);
    if(field) upSync(field);
  });
  /* همهٔ فایل‌های ثبت‌شده در اسناد (تازه‌ترین اول، هر فایل یک بار) */
  let upRuC = null, upRuT = 0;
  function upReuseList(){
    if(upRuC && Date.now() - upRuT < 20000) return upRuC;
    const seen = new Set(), out = [];
    try{ (adminAll || []).slice().reverse().forEach(x => { if(!x || !x.row) return; const txt = admFilesTxt(x.kind, x.row); if(!txt) return;
      let t = ''; try{ t = arTitleOf(x.kind, x.row) || ''; }catch(e){}
      attachList(txt).forEach(a => { if(seen.has(a.url)) return; seen.add(a.url); out.push({a, t, k: KIND_LABEL[x.kind] || ''}); }); }); }catch(e){}
    upRuC = out; upRuT = Date.now(); return out;
  }
  function upReuseOpen(field, btn){
    const old = document.querySelector('.up-ru'); if(old){ old.remove(); if(old.__field === field) return; }
    if(!field) return;
    const L = upReuseList();
    const pop = document.createElement('div'); pop.className = 'up-ru'; pop.__field = field;
    const row = (it, i) => '<button type="button" class="up-rui" data-upru="' + i + '"><span class="up-rux"><b>' + esc(it.a.name) + '</b><small>' + esc([it.k, it.t].filter(Boolean).join(' · ')) + '</small></span><em>افزودن</em></button>';
    const paint = q => { q = String(q || '').trim(); const R = L.map((it, i) => [it, i]).filter(([it]) => !q || (it.a.name + ' ' + it.t + ' ' + it.k).indexOf(q) !== -1).slice(0, 60);
      pop.querySelector('.up-rul').innerHTML = R.length ? R.map(([it, i]) => row(it, i)).join('') : '<div class="up-rue">' + (L.length ? 'فایلی با این نام نیست' : 'هنوز فایلی در اسناد بارگذاری نشده') + '</div>'; };
    pop.innerHTML = '<div class="up-ruh"><b>از فایل‌های قبلی</b><small>' + toFa(L.length) + ' فایل در اسناد</small></div><input type="text" class="up-ruq" placeholder="جست‌وجوی نام فایل یا سند…"><div class="up-rul"></div>';
    document.body.appendChild(pop);
    const r = btn.getBoundingClientRect();
    Object.assign(pop.style, {top: Math.min(r.bottom + 6, innerHeight - 380) + 'px', left: Math.max(8, Math.min(r.left, innerWidth - 368)) + 'px'});
    paint(''); const q = pop.querySelector('.up-ruq'); q.addEventListener('input', () => paint(q.value)); setTimeout(() => q.focus(), 30);
  }
  function attachFieldHtml(val, kind){
    const L = attachList(val);
    return '<div class="field up-field" data-kind="' + esc(kind || '') + '">'
      + '<input type="hidden" class="a-link" value="' + esc(L.map(a => a.full).join('\n')) + '">'
      + '<div class="up-list">' + L.map(a => attachItemHtml(a, true)).join('') + '</div>'
      + '<div class="up-box" role="button" tabindex="0" aria-label="افزودن فایل">'
      +   '<input type="file" class="a-file" multiple hidden>'
      +   '<input type="file" class="a-file a-cam" accept="image/*" capture="environment" hidden>'
      +   '<span class="up-ic">' + UP_I.up + '</span>'
      +   '<span class="up-tx"><b>افزودن فایل</b><small class="up-hint2">بکشید و رها کنید، یا بچسبانید (Ctrl+V) · چند فایل با هم، هر کدام تا ' + upMaxTxt() + '</small>'
      +     '<small class="up-prog" hidden></small></span>'
      +   '<span class="up-acts"><button type="button" class="mini up-pick">انتخاب فایل</button>'
      +   '<button type="button" class="mini up-reuse" data-upreuse="1" title="فایلی که قبلاً در سامانه بارگذاری شده">از فایل‌های قبلی</button>'
      +   '<button type="button" class="mini up-cam" title="عکس با دوربین">' + UP_I.cam + '<span>دوربین</span></button></span>'
      + '</div>'
      + '<div class="up-dest">مقصد: <b>' + esc(upDestText(kind)) + '</b></div>'
      + '<details class="up-man"><summary>یا نشانی (لینک) فایل را دستی بگذارید</summary>'
      +   '<div class="up-manrow"><input type="text" class="up-url" dir="ltr" placeholder="https://…">'
      +   '<button type="button" class="mini" data-upurl="1">افزودن</button></div></details>'
      + '</div>';
  }
  /* پیوست‌های ثبت‌شده روی کارت: هر فایل یک کپسول با دکمهٔ دانلود */
  /* یک شکل برای همهٔ فایل‌های دفتر فنی (صورت وضعیت، قرارداد، نامه، صورتجلسه، اسناد طراحی):
     برچسب نوع، نام (با لمس پیش‌نمایش) و دکمهٔ سبز دانلود */
  /* همهٔ دکمه‌های فایل در سامانه یک شکل‌اند: چیپ سبزِ «دانلود · نوع · تعداد».
     با زدنش پیش‌نمایش (با نام همهٔ فایل‌ها) باز می‌شود و دانلود از نوار همان پنجره است. */
  function filePillsHtml(val, o){
    o = o || {};
    const L = Array.isArray(val) ? val : attachList(val);
    if(!L.length) return '';
    const tip = L.length === 1 ? 'نمایش و دانلود ' + L[0].name : 'نمایش و دانلود ' + toFa(L.length) + ' فایل';
    return '<span class="dlc' + (o.cls ? ' ' + o.cls : '') + '" role="button" tabindex="0" data-admdl="' + esc(L.map(a => a.full).join('\n')) + '"'
      + ' data-admttl="' + esc(o.title || '') + '" title="' + esc(tip) + '" aria-label="' + esc(tip) + '">' + dlcInner(L) + '</span>';
  }
  /* فقط بخش «پیوست‌ها»ی پنجرهٔ جزئیات: فهرست نام فایل‌ها (نه دکمهٔ دانلود دوم) */
  function fileRowsHtml(val, o){
    o = o || {};
    const L = Array.isArray(val) ? val : attachList(val);
    if(!L.length) return '';
    const n = o.max || L.length;
    return '<span class="dzl-fs fpills' + (o.cls ? ' ' + o.cls : '') + '" data-fvl="' + esc(L.map(a => a.full).join('\n')) + '"' + (o.title ? ' data-fvtitle="' + esc(o.title) + '"' : '') + '>'
      + L.slice(0, n).map((a, i) => '<span class="dzl-f k-' + ATT_KIND(a.ext) + '">'
          + '<button type="button" class="dzl-fn" data-fv="' + i + '" title="نمایش ' + esc(a.name) + (a.note ? ' — ' + esc(a.note) : '') + '"><i>' + esc((a.ext || 'فایل').toUpperCase()) + '</i><span>' + esc(a.name) + '</span>' + (a.note ? '<em class="dzl-nt">' + esc(a.note) + '</em>' : '') + '</button>'
          + '<a class="dzl-dl" href="' + esc(attachDownloadUrl(a)) + '" download="' + esc(a.name) + '" target="_blank" rel="noopener" title="دانلود ' + esc(a.name) + '" aria-label="دانلود ' + esc(a.name) + '">' + UP_I.dl + '</a></span>').join('')
      + (L.length > n ? '<button type="button" class="fp-more" data-fv="' + n + '" title="همهٔ پیوست‌ها">+' + toFa(L.length - n) + '</button>' : '')
      + '</span>';
  }
  function attachChipsHtml(val, max){ return filePillsHtml(val, {max: max || 3, cls: 'sm'}); }
  function upSync(field){
    const inp = field.querySelector('.a-link');
    if(inp) inp.value = Array.from(field.querySelectorAll('.up-list .up-it[data-url]')).map(x => x.dataset.url).join('\n');
  }
  function uploadToStorage(file, onProgress, kind){
    return new Promise((resolve, reject) => {
      const ext = (file.name.match(/\.([a-z0-9]{1,6})$/i) || ['', 'bin'])[1].toLowerCase();
      const d = new Date();
      const bucket = String(upCfg.bucket || STORAGE_BUCKET).replace(/[^A-Za-z0-9_-]/g, '') || STORAGE_BUCKET;
      const folder = upFolderOf(kind);
      const key = (folder ? folder + '/' : '')
        + d.getTime().toString(36) + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      const xhr = new XMLHttpRequest();
      xhr.open('POST', SUPA_URL + '/storage/v1/object/' + bucket + '/' + key);
      xhr.setRequestHeader('apikey', SUPA_KEY);
      xhr.setRequestHeader('Authorization', 'Bearer ' + SUPA_KEY);
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
      xhr.setRequestHeader('x-upsert', 'false');
      xhr.upload.onprogress = e => { if(e.lengthComputable && onProgress) onProgress(e.loaded / e.total); };
      xhr.onload = () => {
        if(xhr.status >= 200 && xhr.status < 300)
          resolve(SUPA_URL + '/storage/v1/object/public/' + bucket + '/' + key + '#' + encodeURIComponent(file.name));
        else{
          const er = new Error('کد ' + xhr.status + ' از فضای ذخیره‌سازی — ' + String(xhr.responseText || '').slice(0, 160));
          er.status = xhr.status; er.body = xhr.responseText; reject(er);
        }
      };
      xhr.onerror = () => { const er = new Error('اتصال به فضای ذخیره‌سازی برقرار نشد'); er.status = 0; reject(er); };
      xhr.send(file);
    });
  }
  /* ====== فضای ابری S3 (اصلی + جایگزین) ======
     کلیدهای محرمانه فقط روی سرور است. برای هر آپلود یک لینک امضاشدهٔ ۱۵ دقیقه‌ای
     گرفته می‌شود و فایل مستقیم به فضای ابری می‌رود. اگر فضای اصلی در دسترس
     نبود، فایل به فضای جایگزین می‌رود («s3b:» در پیوست). فایل‌ها خصوصی‌اند و
     برای دیدن یا دانلود، لینک ۱۰ دقیقه‌ای فقط به کاربرِ واردشده داده می‌شود؛
     اگر فضای خودِ فایل جواب نداد، از فضای دیگر باز می‌شود. */
  const S3_ERR = {login:'برای آپلود دوباره وارد شوید.', denied:'نقش شما اجازهٔ آپلود ندارد.',
    nocfg:'فضای ابری هنوز تنظیم نشده است (مدیریت کاربران ← محل آپلود).', bad:'نشانی فایل معتبر نیست.'};
  const S3_SLOT = {1:'فضای اصلی', 2:'فضای جایگزین'};
  function s3Err(r){ const e = new Error(S3_ERR[r && r.reason] || 'فضای ابری پاسخ نداد'); e.status = (r && r.reason) ? 403 : 0; e.reason = r && r.reason; return e; }
  /* خطای گذرای سرور (۵xx، قطع لحظه‌ای) در گرفتن لینک فایل دو بار دیگر با فاصله امتحان می‌شود */
  const s3Transient = er => { const st = +(er && er.status) || 0; return st >= 500 || st === 429 || (!st && /failed to fetch|networkerror|load failed|timeout|\b5\d\d\b/i.test(String(er && er.message || ''))); };
  const s3Wait = ms => new Promise(z => setTimeout(z, ms));
  async function s3Rpc(fn, args){
    let r;
    try{ for(let k = 0; ; k++){ try{ r = await supaRpc(fn, args); break; }catch(e0){ if(k >= 2 || !s3Transient(e0)) throw e0; await s3Wait(700 * (k + 1) * (k + 1)); } } }
    catch(er){ const m = String(er && er.message || ''); if(/404|PGRST202|Could not find/i.test(m)){ const e = new Error('فایل storage_s3.sql (نسخهٔ تازه) هنوز در Supabase اجرا نشده است.'); e.status = 404; throw e; } throw er; }
    if(Array.isArray(r)) r = r[0];
    if(r && r[fn]) r = r[fn];
    if(!r || !r.ok) throw s3Err(r);
    return r;
  }
  /* آپلود به یک فضای مشخص (۱ اصلی، ۲ جایگزین) */
  function uploadToS3(file, onProgress, kind, slot){
    return s3Rpc('pm_file_upload_url', {p_kind: kind || 'other', p_name: file.name, p_slot: slot || 1}).then(r => new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', r.url);
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
      xhr.upload.onprogress = e => { if(e.lengthComputable && onProgress) onProgress(e.loaded / e.total); };
      xhr.onload = () => {
        if(xhr.status >= 200 && xhr.status < 300) resolve((slot === 2 ? 's3b:' : 's3:') + r.key + '#' + encodeURIComponent(file.name));
        else{
          const code = (String(xhr.responseText || '').match(/<Code>([^<]+)</) || [])[1] || '';
          const er = new Error(code === 'SignatureDoesNotMatch' || code === 'InvalidAccessKeyId' ? 'فضای ابری کلیدها را نپذیرفت (' + code + ') — کلید دسترسی، محرمانه و منطقه را بررسی کنید.' : code === 'NoSuchBucket' ? 'سطل با این نام در فضای ابری پیدا نشد.' : 'فضای ابری فایل را نپذیرفت' + (code ? ' (' + code + ')' : ' — کد ' + toFa(xhr.status)));
          er.status = xhr.status; reject(er);
        }
      };
      xhr.onerror = () => { const er = new Error('اتصال به فضای ابری برقرار نشد (اینترنت یا تنظیم CORS سطل)'); er.status = 0; reject(er); };
      xhr.send(file);
    }));
  }
  /* عکس: یک نسخهٔ کوچک (حدود ۲۰ کیلوبایت) هم کنارش ذخیره می‌شود تا فهرست‌ها و
     گزارش‌ها فقط همان را بارگیری کنند و عکس اصلی فقط با باز کردن بیاید.
     لینک: s3:<کلید>,<کلید کوچک>#نام */
  /* عکس‌های بزرگ گوشی (۳ تا ۸ مگابایت) پیش از بارگذاری کوچک می‌شوند: حداکثر ۲۵۶۰ پیکسل،
     WebP اگر مرورگر بسازد (وگرنه JPEG)؛ فقط اگر واقعاً کوچک‌تر شد جایگزین می‌شود. گیف و SVG دست نمی‌خورند. */
  async function imgSlim(file){
    try{
      if(file.__slim || !/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type || '') || typeof createImageBitmap !== 'function') return file;
      let bmp; try{ bmp = await createImageBitmap(file, {imageOrientation: 'from-image'}); }catch(e){ bmp = await createImageBitmap(file); }
      const MX = 2560, sc = Math.min(1, MX / Math.max(bmp.width, bmp.height));
      if(sc === 1 && file.size < 700 * 1024){ try{ bmp.close(); }catch(e){} return file; }
      const w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
      if(!/png/i.test(file.type)){ g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); }
      g.drawImage(bmp, 0, 0, w, h); try{ bmp.close(); }catch(e){}
      let blob = await new Promise(r => c.toBlob(r, 'image/webp', 0.82));
      if(!blob || blob.type !== 'image/webp') blob = await new Promise(r => c.toBlob(r, /png/i.test(file.type) ? 'image/png' : 'image/jpeg', 0.85));
      if(!blob || blob.size >= file.size) return file;
      const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
      return new File([blob], String(file.name || 'photo').replace(/\.[^.]+$/, '') + '.' + ext, {type: blob.type, lastModified: Date.now()});
    }catch(e){ return file; }
  }
  window.imgSlim = imgSlim;
  async function uploadS3Any(file, onProgress, kind){
    if(file && /^image\//.test(file.type || '')) file = await imgSlim(file);
    let link = await s3UpMain(file, onProgress, kind);
    const key = link.slice(link.indexOf(':') + 1, link.indexOf('#'));
    if(/^image\//.test(file.type || '')){
      try{ s3Local.set(key, URL.createObjectURL(file)); }catch(e){}
      try{
        const t = await makeThumb(file);
        if(t){
          const tl = await uploadToS3(t, null, kind, /^s3b:/.test(link) ? 2 : 1);
          link = link.replace('#', ',' + tl.slice(tl.indexOf(':') + 1, tl.indexOf('#')) + '#');
        }
      }catch(e){}
    }
    return link;
  }
  async function makeThumb(file){
    if(typeof createImageBitmap !== 'function') return null;
    let bmp;
    try{ bmp = await createImageBitmap(file, {imageOrientation:'from-image'}); }catch(e){ try{ bmp = await createImageBitmap(file); }catch(e2){ return null; } }
    const sc = Math.min(1, 420 / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * sc)), h = Math.max(1, Math.round(bmp.height * sc));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(bmp, 0, 0, w, h);
    try{ bmp.close(); }catch(e){}
    let blob = await new Promise(r => c.toBlob(r, 'image/webp', 0.72));
    if(!blob || blob.type !== 'image/webp') blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.72));
    return blob ? new File([blob], blob.type === 'image/webp' ? 'thumb.webp' : 'thumb.jpg', {type: blob.type}) : null;
  }
  /* پیش‌نمایش کوچک: فقط وقتی روی صفحه دیده شود، و چند تا با یک درخواست */
  const s3Local = new Map(), s3ThumbC = new Map();
  let s3TQ = [], s3TT = 0, s3BatchOk = true;
  function attThumb(a){
    if(!a || ATT_KIND(a.ext) !== 'img') return '';
    if(a.src === 's3'){
      const loc = s3Local.get(a.key);
      if(loc) return '<img class="att-th" src="' + esc(loc) + '" alt="">';
      return '<img class="att-th s3t" referrerpolicy="no-referrer" data-tk="' + (a.slot === 2 ? 2 : 1) + ':' + esc(a.thumb || a.key) + '" alt="">';
    }
    if(a.src === 'sb') return '<img class="att-th" src="' + esc(a.url) + '" loading="lazy" decoding="async" alt="">';
    if(a.src === 'drive'){
      const m = a.url.match(/\/d\/([\w-]{10,})/) || a.url.match(/[?&]id=([\w-]{10,})/);
      if(m) return '<img class="att-th" src="https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w480" loading="lazy" referrerpolicy="no-referrer" alt="">';
    }
    return '';
  }
  /* نوار عکس‌های یک ردیف گزارش: فقط نسخهٔ کوچک، با زدن ← نمایشگر */
  function phStripHtml(val, title, max, meta){
    const L = attachList(val).filter(a => ATT_KIND(a.ext) === 'img' || ATT_KIND(a.ext) === 'vid');
    if(!L.length) return '';
    const n = max || 4;
    return '<span class="ph-strip" data-fvl="' + esc(L.map(a => a.full).join('\n')) + '"' + (title ? ' data-fvtitle="' + esc(title) + '"' : '') + (meta ? ' data-fvmeta="' + window.fvMetaReg(meta) + '"' : '') + '>'
      + L.slice(0, n).map((a, i) => '<button type="button" class="ph-s' + (ATT_KIND(a.ext) === 'vid' ? ' vid' : '') + '" data-fv="' + i + '" title="' + esc(a.name) + '">' + (ATT_KIND(a.ext) === 'vid' ? '<span class="ph-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></span>' : attThumb(a)) + '</button>').join('')
      + (L.length > n ? '<button type="button" class="ph-s more" data-fv="' + n + '">+' + toFa(L.length - n) + '</button>' : '')
      + '</span>';
  }
  /* بازسازی صفحه (خانه، کارت‌ها…) <img> تازه با همان نشانی می‌سازد که باید دوباره رمزگشایی شود و یک لحظه خالی/پرش می‌دهد (مثلاً عکس پروژه).
     پیش از نقاشی بعدی، اگر همان عکسِ کامل‌شده همین الان برداشته شده، خودش جای تازه می‌نشیند */
  (function imgKeep(){ if(typeof MutationObserver !== 'function') return;
    const imgsOf = n => n.nodeType !== 1 ? [] : n.tagName === 'IMG' ? [n] : (n.firstElementChild ? Array.from(n.getElementsByTagName('img')) : []);
    new MutationObserver(ms => { let gone = null;
      for(const m of ms) for(const n of m.removedNodes) for(const i of imgsOf(n)) if(!i.__ikSw && i.complete && i.naturalWidth && i.src && !i.isConnected){ (gone = gone || new Map()).set(i.src, i); }
      if(!gone) return;
      for(const m of ms) for(const n of m.addedNodes) for(const i of imgsOf(n)){ if(i.__ikIn){ i.__ikIn = false; continue; } const o = i.src && gone.get(i.src); if(!o || o === i || !i.isConnected) continue;
        /* جابه‌جایی خودمان دوباره دیده نشود (وگرنه حلقهٔ بی‌پایان) */
        i.__ikSw = true; o.__ikIn = true; o.className = i.className; if(i.alt != null) o.alt = i.alt; if(i.dataset.tk) o.dataset.tk = i.dataset.tk; i.replaceWith(o); gone.delete(i.src); } })
      .observe(document.documentElement, {childList: true, subtree: true}); })();
  /* عکسی که یک بار آمد، در همین نشست به‌شکل blob می‌ماند؛ با هر بازسازی صفحه همان لحظه نشان داده می‌شود (بی چشمک) */
  const s3ThB = new Map();
  /* نشانی آمادهٔ همین عکس (blob یا امضاشدهٔ هنوز معتبر) — برای ساختن <img> با src از همان اول، بی چشمک */
  /* عکس‌های کوچک (کاور پروژه‌ها و…) روی دستگاه هم می‌مانند تا با عوض کردن پروژه (بارگذاری دوبارهٔ صفحه) همان لحظه بیایند */
  const S3P_K = 'siteLogM.s3thumbs.v1'; let s3P = {}; try{ s3P = JSON.parse(localStorage.getItem(S3P_K) || '{}') || {}; }catch(e){ s3P = {}; }
  const s3PSave = (tk, d) => { try{ s3P[tk] = {d, at: Date.now()}; const K = Object.keys(s3P).sort((a, b) => s3P[b].at - s3P[a].at); K.slice(14).forEach(k => delete s3P[k]); localStorage.setItem(S3P_K, JSON.stringify(s3P)); }catch(e){ try{ s3P = {}; localStorage.removeItem(S3P_K); }catch(e2){} } };
  window.s3SrcNow = tk => { try{ const b = s3ThB.get(tk); if(b) return b; if(s3P[tk] && s3P[tk].d) return s3P[tk].d; const c = s3ThumbC.get(tk); return c && c.t > Date.now() && c.u ? c.u : ''; }catch(e){ return ''; } };
  /* ۸۸۷: عکس بزرگ سربرگ صفحه‌ها (خانه، میز کار، اسناد، گزارش‌ها) یک بار بارگیری و روی دستگاه نگه داشته می‌شود؛
     نشانی امضاشده هر بار عوض می‌شود و مرورگر خودش آن را از حافظه نمی‌خواند */
  const S3HC = 'pm-hero-v1', s3HcTk = new Set(), s3HcU = tk => '/__hero/' + encodeURIComponent(tk);
  const s3HcGet = tk => { try{ if(!window.caches) return Promise.resolve(null); return caches.open(S3HC).then(c => c.match(s3HcU(tk))).then(r => r ? r.blob() : null).catch(() => null); }catch(e){ return Promise.resolve(null); } };
  const s3HcPut = (tk, b) => { try{ if(!window.caches) return; caches.open(S3HC).then(c => c.put(s3HcU(tk), new Response(b, {headers: {'content-type': b.type || 'image/jpeg'}})).then(() => c.keys()).then(K => { K.slice(0, Math.max(0, K.length - 6)).forEach(q => c.delete(q)); })).catch(() => {}); }catch(e){} };
  const s3HcLoad = (img, go) => { const tk = img.dataset.tk; s3HcTk.add(tk);
    s3HcGet(tk).then(b => { const u0 = s3ThB.get(tk); if(u0){ img.src = u0; return; } if(b && b.size){ const u = URL.createObjectURL(b); s3ThB.set(tk, u); img.src = u; } else go(); }); };
  function s3ThBKeep(tk, url, img){
    if(s3ThB.has(tk) || !url) return;
    s3ThB.set(tk, '');
    /* دریافت blob نشد: عکس‌های سربرگِ منتظر همان نشانی را مستقیم می‌گیرند */
    const hcFail = () => { if(img && !img.getAttribute('src')) img.src = url; if(s3HcTk.has(tk)) document.querySelectorAll('img.s3t[data-hc]').forEach(i => { if(i.dataset.tk === tk && !i.getAttribute('src')) i.src = url; }); };
    fetch(url, {referrerPolicy:'no-referrer'}).then(r => r.ok ? r.blob() : null).then(b => { if(b && b.size){ const bu = URL.createObjectURL(b); s3ThB.set(tk, bu);
        if(s3HcTk.has(tk)){ s3HcPut(tk, b); document.querySelectorAll('img.s3t[data-hc]').forEach(i => { if(i.dataset.tk === tk && !i.getAttribute('src')) i.src = bu; }); }
        if(b.size < 60000 && !s3P[tk]){ try{ const fr = new FileReader(); fr.onload = () => { if(typeof fr.result === 'string') s3PSave(tk, fr.result); }; fr.readAsDataURL(b); }catch(e){} } } else s3ThB.delete(tk); hcFail(); }).catch(() => { s3ThB.delete(tk); hcFail(); });
  }
  function s3ThumbSet(img, r){
    if(!r || !r.u){ img.classList.add('th-bad'); return; }
    /* عکس سربرگ: فقط یک بار (همان دریافت blob)، نه یک بار برای <img> و یک بار برای نگه‌داشتن */
    if(img.dataset.hc && img.dataset.tk){ const b0 = s3ThB.get(img.dataset.tk); if(b0){ img.src = b0; return; } if(!s3ThB.has(img.dataset.tk)) s3ThBKeep(img.dataset.tk, r.u, img); return; }
    try{ if(img.dataset.tk) s3ThBKeep(img.dataset.tk, r.u); }catch(e){}
    img.onerror = () => { img.onerror = () => img.classList.add('th-bad'); if(r.a) img.src = r.a; else img.classList.add('th-bad'); };
    img.src = r.u;
  }
  async function s3ThumbFlush(){
    s3TT = 0;
    const q = s3TQ; s3TQ = [];
    const need = [];
    q.forEach(it => { const c = s3ThumbC.get(it.tk); if(c && c.t > Date.now()) s3ThumbSet(it.img, c); else if(need.indexOf(it.tk) === -1) need.push(it.tk); });
    if(!need.length) return;
    /* ناموفق‌ها (مثلاً پیش از آماده شدن نشست) کش نمی‌شوند؛ یک بار دیگر چند ثانیه بعد امتحان می‌شود */
    const put = (tk, r) => { const ok = r && r.u; if(ok) s3ThumbC.set(tk, Object.assign({t: Date.now() + 8 * 60000}, r));
      q.filter(x => x.tk === tk).forEach(x => { if(ok || x.retry) s3ThumbSet(x.img, r); else setTimeout(() => { if(x.img.isConnected){ s3TQ.push({img: x.img, tk, retry: 1}); if(!s3TT) s3TT = setTimeout(s3ThumbFlush, 60); } }, 3500); }); };
    for(let i = 0; i < need.length; i += 60){
      const part = need.slice(i, i + 60);
      if(s3BatchOk){
        try{
          const r = await s3Rpc('pm_file_urls', {p_keys: part.map(t => t.slice(2)), p_slots: part.map(t => +t[0])});
          part.forEach((tk, j) => put(tk, (r.urls || [])[j] || {}));
          continue;
        }catch(er){ if(er.status === 404) s3BatchOk = false; else { part.forEach(tk => put(tk, {})); continue; } }
      }
      await Promise.all(part.map(tk => s3Rpc('pm_file_url', {p_key: tk.slice(2), p_name: '', p_download: false, p_slot: +tk[0]})
        .then(r => put(tk, {u: r.url, a: r.alt})).catch(() => put(tk, {}))));
    }
  }
  const s3TIO = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => {
    es.forEach(e => { if(!e.isIntersecting) return; s3TIO.unobserve(e.target);
      s3TQ.push({img: e.target, tk: e.target.dataset.tk}); if(!s3TT) s3TT = setTimeout(s3ThumbFlush, 60); });
  }, {rootMargin:'300px'}) : null;
  const s3TWatch = img => { if(img.dataset.q) return; img.dataset.q = '1';
    const tk = img.dataset.tk, b = tk && s3ThB.get(tk); if(b){ img.src = b; return; }
    if(tk && img.dataset.hc && !s3ThB.has(tk)){ s3HcLoad(img, () => s3TWatch0(img)); return; }
    s3TWatch0(img); };
  const s3TWatch0 = img => { const tk = img.dataset.tk;
    const c = tk && s3ThumbC.get(tk); if(c && c.t > Date.now() && c.u){ s3ThumbSet(img, c); return; }
    if(s3TIO) s3TIO.observe(img); else { s3TQ.push({img, tk: img.dataset.tk}); if(!s3TT) s3TT = setTimeout(s3ThumbFlush, 60); } };
  /* برای عکس‌هایی که هنوز در صفحه نیستند (فهرست پروژه‌ها پیش از باز شدن): بی‌درنگ در صف، نه با دیدن روی صفحه */
  window.s3ThumbWatch = img => { if(img.dataset.q) return; img.dataset.q = '1'; const tk = img.dataset.tk, b = tk && s3ThB.get(tk); if(b){ img.src = b; return; }
    const c = tk && s3ThumbC.get(tk); if(c && c.t > Date.now() && c.u){ s3ThumbSet(img, c); return; } if(tk){ s3TQ.push({img, tk}); if(!s3TT) s3TT = setTimeout(s3ThumbFlush, 60); } };
  onAdded('img.s3t', s3TWatch, {now: true});
  /* اول فضای اصلی؛ اگر در دسترس نبود یا تنظیم نشده بود، فضای جایگزین */
  async function s3UpMain(file, onProgress, kind){
    try{ return await uploadToS3(file, onProgress, kind, 1); }
    catch(er){
      if(er.reason === 'login' || er.reason === 'denied') throw er;
      if(onProgress) onProgress(0);
      try{ return await uploadToS3(file, onProgress, kind, 2); }
      catch(er2){ throw er2.reason === 'nocfg' ? er : er2; }
    }
  }
  /* آیا این لینک واقعاً جواب می‌دهد؟ (فقط بایت اول، حداکثر ۴ ثانیه) */
  async function s3Probe(u){
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    const tm = setTimeout(() => ac && ac.abort(), 4000);
    try{ const r = await fetch(u, {headers:{Range:'bytes=0-0'}, cache:'no-store', signal: ac ? ac.signal : undefined}); return r.ok; }
    catch(e){ return false; }
    finally{ clearTimeout(tm); }
  }
  const s3Cache = new Map();
  async function s3Url(key, name, dl, slot){
    const ck = key + '|' + (dl ? name : '');
    const c = s3Cache.get(ck);
    if(c && c.t > Date.now()) return c.u;
    const r = await s3Rpc('pm_file_url', {p_key: key, p_name: name || '', p_download: !!dl, p_slot: slot === 2 ? 2 : 1});
    let u = r.url;
    if(r.alt && !(await s3Probe(u))) u = r.alt;
    s3Cache.set(ck, {u, t: Date.now() + 8 * 60000});
    return u;
  }
  /* هر پیوند #s3dl / #s3open: لینک امضاشده گرفته و همان‌جا باز یا دانلود می‌شود */
  function s3Href(a, dl){ return '#s3' + (dl ? 'dl' : 'open') + ':' + (a.slot === 2 ? 2 : 1) + ':' + a.key + '|' + encodeURIComponent(a.name); }
  /* آیفون (به‌خصوص وب‌اپلیکیشنِ نصب‌شده روی صفحهٔ اصلی) دانلود با قاب پنهان و
     باز کردن پنجره بعد از انتظار را اجرا نمی‌کند. آنجا یک برگهٔ کوچک باز
     می‌شود؛ لینک‌ها آماده می‌شوند و کاربر روی پیوند واقعی می‌زند. */
  const s3IOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  /* دانلود از داخل خود سایت: فایل با همان لینک امضاشده (بدون پارامتر اضافه)
     خوانده می‌شود و با نام اصلی ذخیره می‌شود. باز کردن مستقیم لینک دانلودِ
     فضای ابری در آیفون «404 page not found» می‌داد. */
  const S3_MIME = {pdf:'application/pdf', jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', webp:'image/webp', gif:'image/gif', heic:'image/heic'};
  const S3_BLOB_MAX = 300 * 1048576;
  /* بعضی فضاها (مثل لیارا) نشانی‌ای به شکل bucket.host/key می‌خواهند؛ اگر
     شکل فعلی 404 داد، شکل دیگر امتحان می‌شود */
  async function s3Fetch(a){
    let u = await s3Url(a.key, a.name, false, a.slot);
    let r = null;
    /* فضای ابری گاهی لحظه‌ای ۵۰۲/۵۰۳ می‌دهد: تا دو بار دیگر با لینک تازه */
    for(let k = 0; k < 3; k++){
      r = null; try{ r = await fetch(u, {referrerPolicy:'no-referrer'}); }catch(e){}
      if(r && r.ok) return r;
      if(r && r.status < 500 && r.status !== 429) break;
      if(!r && navigator.onLine === false) break;
      if(k < 2){ await s3Wait(700 * (k + 1) * (k + 1)); s3Cache.delete(a.key + '|'); try{ u = await s3Url(a.key, a.name, false, a.slot); }catch(e){ break; } }
    }
    if(r && r.ok) return r;
    /* خواندن از داخل سایت ممکن نشد (اجازهٔ CORS برای GET نیست یا 404): لینک
       مستقیم داده می‌شود تا فایل در مرورگر باز شود */
    if(!r){ const e = new Error('direct'); e.big = u; throw e; }
    try{
      const d = await s3Rpc('pm_file_diag', {p_key: a.key, p_slot: a.slot === 2 ? 2 : 1});
      const alt = (d.style !== 'cdom' && d.cdom) || (d.style === 'vhost' ? d.path : d.vhost);
      const r2 = await fetch(alt, {referrerPolicy:'no-referrer'});
      if(r2.ok){ s3Cache.set(a.key + '|', {u: alt, t: Date.now() + 8 * 60000}); return r2; }
    }catch(e){}
    return r;
  }
  async function s3Blob(a, onP){
    const r = await s3Fetch(a);
    const u = r.url;
    if(!r.ok){
      const t = String(await r.text().catch(() => '')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
      const e3 = new Error('فضای ابری فایل را نداد (کد ' + toFa(r.status) + ')' + (t ? ' — ' + t : '')); e3.status = r.status; if(r.status >= 500) e3.message = 'فضای ابری موقتاً پاسخ نداد (کد ' + r.status + ')' + (t ? ' — ' + t : ''); throw e3;
    }
    const len = +r.headers.get('content-length') || 0;
    if(len > S3_BLOB_MAX){ const e = new Error('big'); e.big = u; throw e; }
    let blob;
    if(onP && len && r.body && r.body.getReader){
      const rd = r.body.getReader(), parts = []; let got = 0;
      for(;;){ const {done, value} = await rd.read(); if(done) break; parts.push(value); got += value.length; onP(got / len); }
      blob = new Blob(parts);
    }else blob = await r.blob();
    const type = (blob.type && blob.type !== 'application/octet-stream') ? blob.type : (S3_MIME[a.ext] || blob.type || 'application/octet-stream');
    return new File([blob], a.name || 'file', {type});
  }
  function s3SaveFile(f){
    const u = URL.createObjectURL(f), x = document.createElement('a');
    x.href = u; x.download = f.name; x.rel = 'noopener'; x.style.display = 'none';
    document.body.appendChild(x); x.click();
    setTimeout(() => { URL.revokeObjectURL(u); x.remove(); }, 60000);
  }
  async function s3Download(a, btn){
    if(btn) btn.classList.add('s3-busy');
    try{ s3SaveFile(await s3Blob(a)); }
    catch(er){
      if(er.big){ const x = document.createElement('a'); x.href = er.big; x.target = '_blank'; x.rel = 'noopener noreferrer'; document.body.appendChild(x); x.click(); x.remove(); }
      else showDialog('err', 'دانلود نشد', (a.name || '') + '\n' + friendlyErr(er));
    }finally{ if(btn) btn.classList.remove('s3-busy'); }
  }
  function s3Sheet(L, title){
    let m = document.getElementById('s3Sheet');
    if(m) m.remove();
    m = document.createElement('div');
    m.id = 's3Sheet'; m.className = 's3s-bg';
    const canShare = typeof navigator.share === 'function' && typeof navigator.canShare === 'function';
    m.innerHTML = '<div class="s3s" role="dialog" aria-modal="true"><div class="s3s-h"><button type="button" class="fv-back" data-s3sx="1" aria-label="برگشت">' + UP_I.prev + '<span>برگشت</span></button><b>' + esc(title || (L.length > 1 ? 'دانلود ' + toFa(L.length) + ' فایل' : 'دانلود فایل')) + '</b>'
      + '<button type="button" class="s3s-x" data-s3sx="1" aria-label="بستن">' + UP_I.x + '</button></div>'
      + '<div class="s3s-l">' + L.map((a, i) => '<div class="s3s-it k-' + ATT_KIND(a.ext) + '" data-i="' + i + '">'
        + '<span class="up-ext">' + esc((a.ext || 'فایل').toUpperCase()) + '</span>'
        + '<span class="s3s-n"><b>' + esc(a.name) + '</b><small>در حال دریافت…</small></span>'
        + '<span class="s3s-a"></span></div>').join('') + '</div>'
      + '<small class="s3s-hint">' + (canShare ? '«ذخیره» را بزنید و «Save to Files» یا «Save Image» را انتخاب کنید.' : 'بعد از باز شدن فایل، از دکمهٔ اشتراک‌گذاری «Save to Files» یا «Save Image» را بزنید.') + '</small></div>';
    document.body.appendChild(m);
    const files = [], urls = [];
    m.addEventListener('click', e => {
      if(e.target === m || e.target.closest('[data-s3sx]')){ m.remove(); setTimeout(() => urls.forEach(u => { try{ URL.revokeObjectURL(u); }catch(er){} }), 60000); return; }
      const b = e.target.closest('[data-s3sv], [data-s3op]'); if(!b) return;
      const i = +b.closest('.s3s-it').dataset.i, f = files[i], a = L[i];
      if(!f) return;
      if(b.dataset.s3sv){
        if(canShare && navigator.canShare({files:[f]})){ navigator.share({files:[f]}).catch(() => {}); }
        else s3SaveFile(f);
      }else{
        const k = ATT_KIND(a.ext);
        if(k === 'img' || k === 'pdf' || /^(xlsx|xls|csv|docx)$/i.test(a.ext || '')){ m.remove(); fvOpen([{src:'web', url: urls[i], full: urls[i], name: a.name, ext: a.ext}], 0, a.name); }
        else s3SaveFile(f);
      }
    });
    L.forEach(async (a, i) => {
      const row = m.querySelector('.s3s-it[data-i="' + i + '"]'), sm = row.querySelector('small');
      try{
        if(a.src === 's3'){
          files[i] = await s3Blob(a, p => { sm.textContent = 'در حال دریافت… ' + toFa(Math.round(p * 100)) + '٪'; });
          urls[i] = URL.createObjectURL(files[i]);
          sm.textContent = 'آماده است · ' + fmtMB(files[i].size);
          const k = ATT_KIND(a.ext);
          row.querySelector('.s3s-a').innerHTML = ((k === 'img' || k === 'pdf') ? '<button type="button" class="s3s-b" data-s3op="1">' + UP_I.open + '<span>نمایش</span></button>' : '')
            + '<button type="button" class="s3s-b pri" data-s3sv="1">' + UP_I.dl + '<span>ذخیره</span></button>';
        }else{
          sm.textContent = 'آماده است';
          row.querySelector('.s3s-a').innerHTML = '<a class="s3s-b" href="' + esc(a.url) + '" target="_blank" rel="noopener">' + UP_I.open + '<span>باز کردن</span></a>'
            + '<a class="s3s-b pri" href="' + esc(attachDownloadUrl(a)) + '" target="_blank" rel="noopener" download="' + esc(a.name) + '">' + UP_I.dl + '<span>دانلود</span></a>';
        }
      }catch(er){
        if(er.big){ sm.textContent = 'با «باز کردن» در مرورگر باز می‌شود؛ بعد از دکمهٔ اشتراک‌گذاری ذخیره کنید';
          row.querySelector('.s3s-a').innerHTML = '<a class="s3s-b pri" href="' + esc(er.big) + '" target="_blank" rel="noopener noreferrer">' + UP_I.open + '<span>باز کردن</span></a>'; }
        else{ sm.textContent = friendlyErr(er); row.classList.add('bad'); }
      }
    });
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('a[href^="#s3dl:"], a[href^="#s3open:"]');
    if(!t) return;
    e.preventDefault(); e.stopPropagation();
    const h = t.getAttribute('href'), dl = h.startsWith('#s3dl:');
    const m = h.slice(dl ? 6 : 8).match(/^([12]):([^|]+)\|?(.*)$/);
    if(!m) return;
    const slot = +m[1], key = m[2];
    let name = ''; try{ name = decodeURIComponent(m[3] || ''); }catch(er){}
    const ext = (name.match(/\.([a-z0-9]{1,5})$/i) || ['', ''])[1].toLowerCase();
    const a = {src:'s3', key, slot, name: name || 'فایل', ext};
    if(s3IOS()){ s3Sheet([a]); return; }
    if(dl){ s3Download(a, t); return; }
    /* باز کردن: عکس، PDF، اکسل و ورد در نمایشگر خود سایت؛ بقیه دانلود */
    const k = ATT_KIND(ext);
    if(k === 'img' || k === 'pdf' || /^(xlsx|xls|csv|docx)$/i.test(ext || '')){
      t.classList.add('s3-busy');
      s3Blob(a).then(f => { const u = URL.createObjectURL(f); fvOpen([{src:'web', url:u, full:u, name:a.name, ext}], 0, a.name); })
        .catch(er => { if(er.big) window.open(er.big, '_blank', 'noopener,noreferrer'); else showDialog('err', 'فایل باز نشد', friendlyErr(er)); })
        .finally(() => t.classList.remove('s3-busy'));
    }else s3Download(a, t);
  }, true);
  function s3SecHtml(slot){
    return '<div class="upc-sec" data-upc-for="s3" data-s3slot="' + slot + '"><b class="upc-st">' + S3_SLOT[slot]
      + (slot === 2 ? ' <small>(اختیاری — اگر فضای اصلی در دسترس نبود)</small>' : ' <small>(فضای ابری S3)</small>') + '</b>'
      +   '<div class="upc-g"><label><span>نشانی سرویس (Endpoint)</span><input type="text" class="s3-ep" dir="ltr" placeholder="' + (slot === 2 ? 'https://storage.c2.liara.space' : 'https://s3.ir-thr-at1.arvanstorage.ir') + '" autocomplete="off"></label>'
      +   '<label><span>نام سطل (Bucket)</span><input type="text" class="s3-bk" dir="ltr" autocomplete="off"></label>'
      +   '<label><span>منطقه (Region)</span><input type="text" class="s3-rg" dir="ltr" placeholder="us-east-1" autocomplete="off"></label>'
      +   '<label><span>کلید دسترسی (Access Key)</span><input type="text" class="s3-ak" dir="ltr" autocomplete="off"></label>'
      +   '<label><span>کلید محرمانه (Secret Key)</span><input type="password" class="s3-sk" dir="ltr" autocomplete="new-password" placeholder="کلید محرمانه"></label>'
      +   '<label><span>دامنهٔ دانلود (اختیاری)</span><input type="text" class="s3-dm" dir="ltr" placeholder="files.example.ir" autocomplete="off"></label></div>'
      +   '<small class="upc-hint">اگر سرویس‌دهنده دانلود مستقیم را فقط روی دامنهٔ شخصی می‌دهد (مثل لیارا)، دامنه‌ای را که به سطل وصل کرده‌اید اینجا بنویسید.</small>'
      +   '<small class="upc-hint s3-st">در حال خواندن…</small>'
      +   '<div class="upc-row"><button type="button" class="mini" data-s3-save="1">ذخیرهٔ اتصال</button><button type="button" class="mini" data-s3-test="1">بررسی اتصال و دانلود</button>'
      +     (slot === 2 ? '<button type="button" class="mini s3-del" data-s3-del="1" hidden>حذف این اتصال</button>' : '')
      +     '<span class="upc-res s3-res"></span></div>'
      + '</div>';
  }
  const s3Date = at => { const d = new Date(at); if(isNaN(d)) return ''; const [jy, jm, jd] = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()); return toFa(jy + '/' + String(jm).padStart(2, '0') + '/' + String(jd).padStart(2, '0')); };
  async function s3InfoPaint(box){
    const secs = box.querySelectorAll('[data-s3slot]'); if(!secs.length) return;
    let slots = [], err = null;
    try{ slots = (await s3Rpc('pm_storage_info', {})).slots || []; }catch(er){ err = er; }
    secs.forEach(sec => {
      const slot = +sec.dataset.s3slot, r = slots.find(x => x.slot === slot) || {};
      const st = sec.querySelector('.s3-st');
      if(err){ st.className = 'upc-hint s3-st'; st.textContent = friendlyErr(err); return; }
      const v = (s, x) => { const i = sec.querySelector(s); if(i && x && !i.value) i.value = x; };
      v('.s3-ep', r.endpoint); v('.s3-bk', r.bucket); v('.s3-rg', r.region); v('.s3-ak', r.access); v('.s3-dm', r.domain);
      const sk = sec.querySelector('.s3-sk'); if(sk) sk.placeholder = r.hasSecret ? 'ذخیره شده — برای تغییر، کلید تازه بگذارید' : 'کلید محرمانه';
      const del = sec.querySelector('.s3-del'); if(del) del.hidden = !r.endpoint;
      st.className = 'upc-hint s3-st' + (r.ready ? ' ok' : '');
      st.textContent = r.ready ? 'اتصال ذخیره شده است' + (r.by ? ' · ' + r.by : '') + (r.at ? ' · ' + s3Date(r.at) : '') + '. کلید محرمانه فقط روی سرور است و دیگر نمایش داده نمی‌شود.'
        : r.endpoint ? 'اتصال کامل نیست؛ همهٔ خانه‌ها را پر کنید.' : (slot === 2 ? 'تنظیم نشده — فایل‌ها فقط در فضای اصلی ذخیره می‌شوند.' : 'هنوز اتصالی ذخیره نشده است.');
    });
  }
  onAdded('.upc', b => { if(!b.dataset.s3i){ b.dataset.s3i = '1'; s3InfoPaint(b); } }, {now: true});
  document.addEventListener('click', async e => {
    const sv = e.target.closest && e.target.closest('[data-s3-save], [data-s3-test], [data-s3-del]');
    if(!sv) return;
    const sec = sv.closest('[data-s3slot]'), slot = +sec.dataset.s3slot, res = sec.querySelector('.s3-res');
    const v = s => String((sec.querySelector(s) || {}).value || '').trim();
    if(sv.dataset.s3Del && !(await askConfirm('حذف اتصال «' + S3_SLOT[slot] + '»؟', 'فایل‌های داخل خودِ فضای ابری پاک نمی‌شوند؛ فقط سامانه دیگر به آن وصل نمی‌شود.', 'حذف اتصال'))) return;
    sv.disabled = true; res.className = 'upc-res s3-res'; res.textContent = 'در حال انجام…';
    let step = '';
    res.style.whiteSpace = 'pre-line';
    try{
      if(sv.dataset.s3Del){
        await s3Rpc('pm_storage_set', {p_slot: slot, p_endpoint: '', p_region: '', p_bucket: '', p_access: '', p_secret: ''});
        sec.querySelectorAll('input').forEach(i => { i.value = ''; });
        res.className = 'upc-res s3-res ok'; res.textContent = 'اتصال حذف شد ✓';
        s3InfoPaint(sec.closest('.upc'));
      }else if(sv.dataset.s3Save){
        if(!/^https:\/\/[^\s/]+/.test(v('.s3-ep'))) throw new Error('نشانی سرویس باید با https:// شروع شود.');
        if(!v('.s3-bk') || !v('.s3-ak')) throw new Error('نام سطل و کلید دسترسی را وارد کنید.');
        await s3Rpc('pm_storage_set', {p_slot: slot, p_endpoint: v('.s3-ep'), p_region: v('.s3-rg'), p_bucket: v('.s3-bk'), p_access: v('.s3-ak'), p_secret: v('.s3-sk')});
        try{ await s3Rpc('pm_storage_domain', {p_slot: slot, p_domain: v('.s3-dm')}); }
        catch(er){ if(v('.s3-dm')) throw new Error(er.status === 404 ? 'برای دامنهٔ دانلود، فایل storage_s3.sql (نسخهٔ تازه) باید در Supabase اجرا شود.' : 'دامنهٔ دانلود ذخیره نشد: ' + (er.reason === 'bad' ? 'شکل دامنه درست نیست.' : String(er.message || er))); }
        const sk = sec.querySelector('.s3-sk'); if(sk) sk.value = '';
        s3Cache.clear();
        res.className = 'upc-res s3-res ok'; res.textContent = 'اتصال ذخیره شد ✓';
        s3InfoPaint(sec.closest('.upc'));
      }else{
        /* آپلود یک فایل آزمایشی، سپس خواندنش با هر دو شکل نشانی؛ شکلی که
           جواب بدهد برای دانلودها ذخیره می‌شود */
        step = 'آپلود فایل آزمایشی';
        const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='), c => c.charCodeAt(0));
        const f = new File([png], 'test.png', {type:'image/png'});
        const u = await uploadToS3(f, null, 'test', slot);
        const a = attachList(u)[0];
        res.textContent = 'آپلود شد؛ در حال بررسی دانلود…';
        step = 'ساخت لینک دانلود (pm_file_diag)';
        const d = await s3Rpc('pm_file_diag', {p_key: a.key, p_slot: slot});
        step = 'خواندن فایل';
        /* دو آزمایش برای هر شکل نشانی: باز شدن مستقیم (مثل عکس) و خواندن از داخل سایت */
        const tryImg = (url, nr) => new Promise(ok => { const im = new Image(); if(nr) im.referrerPolicy = 'no-referrer'; const tm = setTimeout(() => ok(false), 8000);
          im.onload = () => { clearTimeout(tm); ok(true); }; im.onerror = () => { clearTimeout(tm); ok(false); }; im.src = url; });
        const tryGet = async url => { try{ const r = await fetch(url, {referrerPolicy:'no-referrer'}); const t = r.ok ? '' : String(await r.text().catch(() => '')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
          return {ok: r.ok, st: r.status, t}; }catch(e){ return {ok: false, st: 0, t: ''}; } };
        const none = Promise.resolve(null);
        const [pi, vi, pa, vh, piR, ci, ca, ki, ka] = await Promise.all([tryImg(d.path, true), tryImg(d.vhost, true), tryGet(d.path), tryGet(d.vhost), tryImg(d.path, false),
          d.cdom ? tryImg(d.cdom, true) : none, d.cdom ? tryGet(d.cdom) : none, d.cdom_plain ? tryImg(d.cdom_plain, true) : none, d.cdom_plain ? tryGet(d.cdom_plain) : none]);
        /* ترتیب ترجیح: هر شکلی که از داخل سایت خوانده شود، بعد هر شکلی که مستقیم باز شود؛ لینک امضاشده بر بی‌امضا مقدم است */
        const want = pa.ok ? 'path' : vh.ok ? 'vhost' : (ca && ca.ok) ? 'cdom' : (ka && ka.ok) ? 'cdom_plain'
          : pi ? 'path' : vi ? 'vhost' : ci ? 'cdom' : ki ? 'cdom_plain' : '';
        if(want && want !== d.style){ await s3Rpc('pm_storage_style', {p_slot: slot, p_style: want}); }
        s3Cache.clear(); s3ThumbC.clear();
        const line = (n, im, x) => n + ' — مستقیم: ' + (im ? 'سالم' : 'ناموفق') + '، داخل سایت: ' + (x.ok ? 'سالم' : (x.st ? 'کد ' + toFa(x.st) + (x.t ? ' (' + x.t + ')' : '') : 'مسدود (CORS)'));
        const detail = line('مسیر', pi, pa) + ' · ' + line('زیردامنه', vi, vh) + ' · با نشانی سایت (Referer): ' + (piR ? 'سالم' : 'ناموفق')
          + (d.cdom ? ' · ' + line('دامنهٔ شخصی', ci, ca) + ' · ' + line('دامنهٔ شخصی بی‌امضا', ki, ka) : '');
        if(want && ((want === 'path' && pa.ok) || (want === 'vhost' && vh.ok) || (want === 'cdom' && ca && ca.ok) || (want === 'cdom_plain' && ka && ka.ok))){ res.className = 'upc-res s3-res ok'; res.textContent = 'آپلود و دانلود سالم است ✓ — ' + detail; }
        else if(want){ res.className = 'upc-res s3-res ok'; res.textContent = 'فایل‌ها باز می‌شوند ✓ ولی خواندن از داخل سایت (CORS برای GET) بسته است؛ دانلود با باز شدن در مرورگر انجام می‌شود. برای دانلود مستقیم، در CORS سطل متد GET را هم اضافه کنید. — ' + detail; }
        else{
          /* سرور خودش از فضای ابری می‌پرسد تا جواب واقعی (بدون محدودیت مرورگر) دیده شود */
          let srv = '';
          try{
            res.textContent = 'دانلود از مرورگر نشد؛ در حال پرسیدن مستقیم از سرور…';
            const pr = await s3Rpc('pm_storage_probe', {p_slot: slot, p_key: a.key});
            let rr = null;
            for(let i = 0; i < 10; i++){
              await new Promise(z => setTimeout(z, 1200));
              rr = (await s3Rpc('pm_storage_probe_result', {p_ids: pr.ids})).res || {};
              if(!Object.values(rr).some(v => v.wait)) break;
            }
            const NM = {list_path:'فهرست (مسیر)', list_vhost:'فهرست (زیردامنه)', get_path:'فایل (مسیر)', get_vhost:'فایل (زیردامنه)',
              get_safari:'فایل مثل Safari', get_origin:'فایل مثل داخل سایت'};
            srv = '\n\nجواب فضای ابری به سرور:\n' + Object.keys(NM).filter(k => rr[k]).map(k => {
              const v = rr[k];
              return '• ' + NM[k] + ': ' + (v.wait ? 'بی‌جواب' : v.err ? 'خطا ' + v.err : 'کد ' + toFa(v.st) + ' — ' + String(v.body || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140));
            }).join('\n');
          }catch(er){ srv = '\n\n(بررسی از سمت سرور انجام نشد: ' + String(er && er.message || er).slice(0, 200) + ')'; }
          res.style.whiteSpace = 'pre-line'; res.style.direction = 'rtl';
          const e2 = new Error('آپلود شد ولی دانلود نشد. ' + detail + srv); e2.raw = true; e2.links = [d.path, d.vhost]; throw e2;
        }
      }
    }catch(er){ res.className = 'upc-res s3-res bad';
      res.textContent = er && er.raw ? er.message : ((step ? 'مرحلهٔ «' + step + '» نشد:\n' : '') + String(er && er.message || er).slice(0, 300));
      /* لینک‌های آزمایشی (۱۰ دقیقه‌ای) تا ادمین ببیند مرورگر خودش چه جوابی می‌گیرد */
      if(er && er.links) res.insertAdjacentHTML('beforeend', '<span class="s3-tl"><a href="' + esc(er.links[0]) + '" target="_blank" rel="noopener noreferrer">باز کردن لینک آزمایشی (مسیر)</a>'
        + '<a href="' + esc(er.links[1]) + '" target="_blank" rel="noopener noreferrer">باز کردن لینک آزمایشی (زیردامنه)</a></span>'); }
    sv.disabled = false;
  });
  async function uploadAny(file, onProgress, kind){
    if(file.size > upMaxMB() * 1024 * 1024)
      throw new Error('حجم «' + file.name + '» بیشتر از ' + upMaxTxt() + ' است');
    if(upCfg.mode === 's3') return await uploadS3Any(file, onProgress, kind);
    if(upCfg.mode !== 'drive' && !(storageOff && upCfg.mode === 'auto')){
      try{ return await uploadToStorage(file, onProgress, kind); }
      catch(er){
        /* «فقط فضای سامانه»: خطا همان‌جا گفته می‌شود و به درایو نمی‌رود */
        if(upCfg.mode === 'sb') throw er;
        /* خودکار: سطل ساخته نشده یا دسترسی ندارد، از این به بعد درایو.
           قطعی لحظه‌ای اینترنت (کد ۰) دلیل رفتن به درایو نیست؛ دوباره تلاش می‌شود. */
        if(!(er.status === 400 || er.status === 403 || er.status === 404)) throw er;
        storageOff = true;
      }
    }
    const u = await uploadToDrive(file, kind);
    return u + '#' + encodeURIComponent(file.name);
  }
