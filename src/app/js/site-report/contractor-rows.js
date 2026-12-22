  /* ====== ردیف‌ها ====== */
  function renumber(){
    crewRows.querySelectorAll('.crew').forEach((c,i) => c.querySelector('.crew-no').textContent = toFa(i+1));
    issueRows.querySelectorAll('.issue').forEach((r,i) => r.querySelector('.issue-no').textContent = toFa(i+1));
    machineRows.querySelectorAll('.machine').forEach((r,i) => r.querySelector('.mach-no').textContent = toFa(i+1));
  }

  /* ====== ردیف‌های فرم پیمانکاران (طرح تازه) ======
     هر ردیف یک کارت: سرتیتر زنده (نام پیمانکار و تخصص همان لحظه که
     تایپ می‌شود)، شمارندهٔ نفرات، تکرار و حذف. استادکار و شاگرد دکمهٔ
     + و − دارند تا روی گوشی لازم نباشد صفحه‌کلید باز شود. کلاس‌های
     فیلدها همان قبلی‌اند تا جمع‌آوری و پیش‌نویس دست نخورد. */
  const RW_I = {
    trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3"/></svg>',
    dup:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/></svg>',
    fold: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    hat:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5.2c-3.6 0-6.5 3.1-6.5 6.9v3.4h13v-3.4c0-3.8-2.9-6.9-6.5-6.9z"/><path d="M3 18.6h18"/></svg>'
  };
  let rwFocusNext = false;
  function rwStepper(cls, id, val, label){
    return '<div class="field rw-num"><label for="' + id + '">' + label + '</label>'
      + '<div class="stp">'
      +   '<button type="button" class="stp-b" data-stp="1" aria-label="یکی بیشتر" tabindex="-1">+</button>'
      +   '<input type="text" inputmode="numeric" id="' + id + '" class="' + cls + ' num-in" placeholder="۰" value="' + esc(val) + '">'
      +   '<button type="button" class="stp-b" data-stp="-1" aria-label="یکی کمتر" tabindex="-1">−</button>'
      + '</div></div>';
  }
  function rwHeadHtml(noCls, ttl){
    return '<div class="rw-head">'
      + '<span class="' + noCls + '"></span>'
      + '<b class="rw-ttl">' + ttl + '</b>'
      + '<span class="rw-sub"></span>'
      + '<span class="rw-acts">'
      +   '<button type="button" class="rw-btn rw-fold" title="جمع کردن" aria-label="جمع کردن">' + RW_I.fold + '</button>'
      +   '<button type="button" class="rw-btn rw-dup" title="تکرار این ردیف" aria-label="تکرار این ردیف">' + RW_I.dup + '</button>'
      +   '<button type="button" class="rw-btn rm" title="حذف" aria-label="حذف این ردیف">' + RW_I.trash + '</button>'
      + '</span></div>';
  }
  /* حذف با انیمیشن کوتاه */
  function rwRemove(el, after){
    const done = () => { el.remove(); after(); };
    if((typeof uiReduced === 'function' && uiReduced()) || !el.animate){ done(); return; }
    el.style.overflow = 'hidden';
    const h = el.offsetHeight;
    const an = el.animate([
      {opacity:1, transform:'none', height:h + 'px', marginBottom:getComputedStyle(el).marginBottom},
      {opacity:0, transform:'translateX(-24px) scale(.98)', height:'0px', marginBottom:'0px', paddingTop:'0px', paddingBottom:'0px'}
    ], {duration:260, easing:'cubic-bezier(.4,0,.2,1)'});
    an.onfinish = done;
  }
  function rwAfterAdd(el, host){
    el.classList.add('rw-new');
    setTimeout(() => el.classList.remove('rw-new'), 600);
    if(rwFocusNext){
      rwFocusNext = false;
      const f = el.querySelector('input:not([type=hidden]), textarea');
      setTimeout(() => {
        try{ el.scrollIntoView({behavior: uiReduced() ? 'auto' : 'smooth', block:'center'}); }catch(e){}
        if(f && window.matchMedia('(hover:hover)').matches) try{ f.focus({preventScroll:true}); }catch(e){}
      }, 60);
    }
  }
  /* ====== کمک‌های فرم پیمانکاران ======
     پیشنهاد شرح فعالیت: آخرین شرح‌هایی که برای همین پیمانکار (و همین تخصص) نوشته شده،
     تا با یک لمس اضافه شود. و «از گزارش قبلی»: ردیف‌های آخرین گزارش خود شخص،
     همراه شرح فعالیت همان روز (۷۸۱، درخواست کاربر) تا فقط بازبینی شود. */
  const rwSugCache = new Map();
  async function rwSugFor(name){
    const k = normName(name); if(!k) return [];
    const hit = rwSugCache.get(k); if(hit && Date.now() - hit.t < 10 * 60 * 1000) return hit.v;
    let L = [];
    try{ L = (allRows || []).filter(r => sameEntity(pick(r,F.contractor) || '', name)).map(r => ({a: pick(r,F.activity), s: pick(r,F.skill), d: pick(r,F.date)})); }catch(e){}
    if(L.length < 4 && BACKEND === 'supabase'){
      try{ const rw = await supaFetch('activities?select=activity,skill,date_fa&contractor=eq.' + encodeURIComponent(name) + '&activity=not.is.null&order=id.desc&limit=60') || [];
        L = L.concat(rw.map(x => ({a: x.activity, s: x.skill, d: x.date_fa}))); }catch(e){}
    }
    const seen = new Set(), out = [];
    L.forEach(x => { const t = String(x.a || '').replace(/\s+/g, ' ').trim(); if(t.length < 3 || t.length > 90) return; const kk = normName(t); if(seen.has(kk)) return; seen.add(kk); out.push({t, s: x.s || ''}); });
    rwSugCache.set(k, {t: Date.now(), v: out.slice(0, 12)});
    return out.slice(0, 12);
  }
  async function rwSugPaint(el){
    const box = el.querySelector('.rw-sug'); if(!box) return;
    const nm = ((el.querySelector('.c-name') || {}).value || '').trim(), sk = ((el.querySelector('.c-skill') || {}).value || '').trim();
    if(!nm){ box.hidden = true; return; }
    const L = await rwSugFor(nm);
    const cur = ((el.querySelector('.c-act') || {}).value || '');
    const pick0 = L.filter(x => !sk || !x.s || x.s === sk).concat(L.filter(x => sk && x.s && x.s !== sk)).filter(x => cur.indexOf(x.t) === -1).slice(0, 5);
    box.hidden = !pick0.length;
    box.innerHTML = pick0.length ? '<u>پیشنهاد</u>' + pick0.map(x => '<button type="button" data-rwsug="' + esc(x.t) + '">' + esc(x.t) + '</button>').join('') : '';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-rwsug]'); if(!b) return;
    const el = b.closest('.crew'), ta = el && el.querySelector('.c-act'); if(!ta) return;
    ta.value = (ta.value.trim() ? ta.value.trim() + '، ' : '') + b.dataset.rwsug;
    ta.dispatchEvent(new Event('input', {bubbles: true}));
    b.remove(); if(!el.querySelector('[data-rwsug]')) el.querySelector('.rw-sug').hidden = true;
    try{ saveDraft(); }catch(err){}
  });
  async function crewFromLast(btn){
    const me = activeUserName(), d0 = normDate(dateInput.value) || todayShamsi();
    btn.disabled = true;
    try{
      let rows = [];
      if(BACKEND === 'supabase'){
        const last = await supaFetch('activities?select=date_fa&engineer=eq.' + encodeURIComponent(me) + '&date_fa=lt.' + encodeURIComponent(d0) + '&order=date_fa.desc&limit=1') || [];
        const ld = last[0] && last[0].date_fa;
        if(ld) rows = await supaFetch('activities?select=contractor,skill,ostad,shagerd,zone,subzone,activity&engineer=eq.' + encodeURIComponent(me) + '&date_fa=eq.' + encodeURIComponent(ld) + '&order=id.asc&limit=200') || [];
        rows.ld = ld;
      }
      rows = (rows || []).filter(x => x.contractor && !isAmani(x.contractor));
      if(!rows.length){ showDialog('warn', 'گزارش قبلی پیدا نشد', 'پیش از این تاریخ گزارشی از شما ثبت نشده است.'); return; }
      /* ردیف‌های خالی فعلی کنار می‌روند؛ ردیف‌های پرشده می‌مانند */
      crewRows.querySelectorAll('.crew').forEach(c => { if(!((c.querySelector('.c-name') || {}).value || '').trim()) c.remove(); });
      const have = new Set(Array.from(crewRows.querySelectorAll('.crew')).map(c => normName((c.querySelector('.c-name') || {}).value || '') + '|' + ((c.querySelector('.c-zone') || {}).value || '')));
      let n = 0;
      rows.forEach(x => { const k = normName(x.contractor) + '|' + (x.zone || ''); if(have.has(k)) return; have.add(k); n++;
        rwFocusNext = false; addCrew({name: x.contractor, skill: x.skill || '', ostad: x.ostad || '', shagerd: x.shagerd || '', zone: zmRight(x.zone) || '', sub: zmRight(x.subzone, 1) || '', activity: x.activity || ''}); });
      renumber(); totals(); saveDraft();
      try{ shrToast(toFa(n) + ' ردیف با شرح از گزارش ' + toFa(rows.ld || '') + ' آمد؛ نفرات و شرح امروز را بازبینی کنید'); }catch(err){}
      const f = crewRows.querySelector('.crew .c-act'); if(f) try{ f.closest('.crew').scrollIntoView({behavior:'smooth', block:'center'}); }catch(err){}
    }catch(err){ showDialog('err', 'خوانده نشد', friendlyErr(err)); }
    finally{ btn.disabled = false; }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#crewFromLast'); if(b){ e.preventDefault(); crewFromLast(b); } });
  function crewPaint(el){
    const v = c => ((el.querySelector(c) || {}).value || '').trim();
    const nm = v('.c-name'), sk = v('.c-skill');
    const o = num(v('.c-ostad')), sh = num(v('.c-shagerd'));
    const t = el.querySelector('.rw-ttl');
    if(t) t.textContent = nm || 'پیمانکار تازه';
    el.classList.toggle('filled', !!nm);
    const sub = el.querySelector('.rw-sub');
    if(sub){
      const bits = [];
      if(sk) bits.push('<i class="sk">' + esc(sk) + '</i>');
      if(o + sh) bits.push('<i class="men">' + RW_I.hat + toFa(o + sh) + ' نفر'
        + ((o && sh) ? ' <u>(' + toFa(o) + ' استادکار، ' + toFa(sh) + ' شاگرد)</u>' : '') + '</i>');
      const z = v('.c-zone');
      if(z) bits.push('<i class="zn">' + esc(toFa(z)) + '</i>');
      sub.innerHTML = bits.join('');
    }
    crSplitPaint(el);
  }
  /* ====== تقسیم نفرات بین چند طبقه ======
     وقتی برای یک ردیف چند طبقه انتخاب شود، نفرات ردیف بین طبقه‌ها تقسیم می‌شود
     (پیش‌فرض مساوی، قابل تغییر برای هر طبقه) و هنگام ثبت، هر طبقه یک ردیف جدا
     با محل خودش می‌شود تا گزارش‌های طبقه، محل و نیرو درست جمع بخورند. */
  const crFsOf = el => { const r0 = el.querySelector('.sl-row'); const fs = String((r0 && r0.dataset.fls) || '').split(',').filter(Boolean); return fs.length > 1 && fs[0] !== 'ALL' ? fs : []; };
  function crDist(n, k){ const b = Math.floor(n / k), m = n - b * k; return Array.from({length: k}, (_, i) => b + (i < m ? 1 : 0)); }
  function crSplitOf(el){
    const fs = crFsOf(el); if(!fs.length) return null;
    let sp = null; try{ sp = el.dataset.spl ? JSON.parse(el.dataset.spl) : null; }catch(e){ sp = null; }
    const v = c => num(((el.querySelector(c) || {}).value || '').trim());
    if(sp && fs.every(k => sp[k])) return fs.map(k => ({k, o: +sp[k][0] || 0, s: +sp[k][1] || 0}));
    const dO = crDist(v('.c-ostad'), fs.length), dS = crDist(v('.c-shagerd'), fs.length);
    return fs.map((k, i) => ({k, o: dO[i], s: dS[i], auto: 1}));
  }
  function crSplitPaint(el){
    const fs = crFsOf(el); let box = el.querySelector('.rw-split');
    if(!fs.length){ if(box) box.remove(); delete el.dataset.spl; return; }
    /* تقسیم خودکار و مساوی (نفرات بین طبقه‌ها جابه‌جا می‌شوند)؛ پنل تقسیم دستی حذف شد و فقط یک یادداشت کوچک می‌ماند */
    delete el.dataset.spl;
    if(!box){ box = document.createElement('div'); box.className = 'rw-split auto'; const g = el.querySelector('.crew-grid'); g.parentNode.insertBefore(box, g.nextSibling); }
    box.className = 'rw-split auto';
    box.innerHTML = '<small>نفرات این ردیف به‌طور خودکار و مساوی بین ' + toFa(fs.length) + ' طبقه تقسیم می‌شود.</small>';
    return;
    
  }
  document.addEventListener('input', e => {
    const t = e.target; if(!t.classList || !(t.classList.contains('rws-o') || t.classList.contains('rws-s'))) return;
    const el = t.closest('.crew'); if(!el) return;
    const sp = {}; el.querySelectorAll('.rws-r[data-k]').forEach(rw => { sp[rw.dataset.k] = [num(rw.querySelector('.rws-o').value), num(rw.querySelector('.rws-s').value)]; });
    el.dataset.spl = JSON.stringify(sp);
    const O = Object.values(sp).reduce((a, x) => a + x[0], 0), S = Object.values(sp).reduce((a, x) => a + x[1], 0);
    const io = el.querySelector('.c-ostad'), is = el.querySelector('.c-shagerd');
    if(io) io.value = O ? toFa(O) : ''; if(is) is.value = S ? toFa(S) : '';
    try{ totals(); saveDraft(); }catch(err){}
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-rwseq]'); if(!b) return;
    const el = b.closest('.crew'); delete el.dataset.spl; const bx = el.querySelector('.rw-split'); if(bx) bx.dataset.k = '';
    crewPaint(el); try{ saveDraft(); }catch(err){}
  });

  /* ====== عکس هر ردیف گزارش ======
     هر ردیف پیمانکار و هر مشکل می‌تواند چند عکس داشته باشد. عکس پیش از آپلود
     فشرده می‌شود و یک نسخهٔ کوچک هم کنارش می‌رود؛ گزارش‌ها فقط نسخهٔ کوچک را
     (آن هم وقتی دیده شود) بارگیری می‌کنند و عکس اصلی فقط با باز کردن می‌آید. */
  const RW_SV = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const RW_MEDIA = RW_SV('<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5l5-3v9l-5-3"/><circle cx="9" cy="12" r="2.4"/>');
  const RW_GAL = RW_SV('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.8"/><path d="M21 15l-5-5-9 10"/>');
  const RW_PLUS = RW_SV('<path d="M12 5v14M5 12h14"/>');
  const RW_PLAY = '<span class="ph-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></span>';
  function rwPhItem(a){
    const vid = ATT_KIND(a.ext) === 'vid', loc = vid && a.src === 's3' ? s3Local.get(a.key) : '';
    const th = vid ? (loc ? '<video class="att-th" src="' + esc(loc) + '#t=0.1" muted playsinline preload="metadata"></video>' : '') + RW_PLAY : attThumb(a);
    return '<span class="ph-it' + (vid ? ' vid' : '') + '" data-url="' + esc(a.full) + '"><button type="button" class="ph-th" data-phv="1" title="نمایش ' + esc(a.name) + '">' + (th || '<i>' + esc((a.ext || 'IMG').toUpperCase()) + '</i>') + '</button>'
      + '<button type="button" class="ph-x" data-phx="1" title="حذف عکس" aria-label="حذف عکس">' + UP_I.x + '</button></span>';
  }
  /* ۸۵۹: بخش عکس و فیلم هر ردیف — دوربین (روی گوشی مستقیم باز می‌شود)، گالری یا فایل (عکس و فیلم، چندتایی) */
  function rwPhotoHtml(cls, val){
    const L = attachList(val);
    return '<div class="rw-ph' + (L.length ? ' has' : '') + '"><input type="hidden" class="' + cls + '" value="' + esc(L.map(a => a.full).join('\n')) + '">'
      + '<div class="rw-ph-hd"><span class="rw-ph-ic">' + RW_MEDIA + '</span><span class="rw-ph-tx"><b>عکس و فیلم</b><small>از دوربین یا گالری · چند عکس و فیلم با هم</small></span>'
      + '<span class="rw-ph-bt"><button type="button" class="rw-ph-cam" data-rwcam="1">' + UP_I.cam + '<span>دوربین</span></button>'
      + '<button type="button" class="rw-ph-add">' + RW_GAL + '<span>گالری</span></button></span></div>'
      + '<div class="rw-ph-l">' + L.map(rwPhItem).join('') + '<button type="button" class="rw-ph-more rw-ph-add" aria-label="افزودن عکس یا فیلم" title="افزودن عکس یا فیلم">' + RW_PLUS + '</button></div>'
      + '<input type="file" class="rw-ph-f" accept="image/*,video/*" multiple hidden>'
      + '<input type="file" class="rw-ph-f rw-ph-fc" accept="image/*" capture="environment" hidden></div>';
  }
  function rwPhSync(box){
    const urls = Array.from(box.querySelectorAll('.ph-it[data-url]:not(.busy)')).map(x => x.dataset.url).filter(Boolean);
    box.querySelector('input[type=hidden]').value = urls.join('\n');
    box.classList.toggle('has', !!box.querySelector('.ph-it'));
  }
  async function rwPhAdd(box, files){
    const list = box.querySelector('.rw-ph-l');
    const more = list.querySelector('.rw-ph-more');
    await Promise.all(Array.from(files || []).filter(f => /^(image|video)\//.test(f.type || '') || /\.(jpe?g|png|webp|heic|heif|mp4|mov|m4v|webm|3gp)$/i.test(f.name || '')).map(async f0 => {
      const it = document.createElement('span');
      const isV = /^video\//.test(f0.type || '') || /\.(mp4|mov|m4v|webm|3gp)$/i.test(f0.name || '');
      it.className = 'ph-it busy' + (isV ? ' vid' : '');
      let loc = ''; try{ loc = URL.createObjectURL(f0); }catch(e){}
      it.innerHTML = '<span class="ph-th">' + (loc ? (isV ? '<video class="att-th" src="' + esc(loc) + '#t=0.1" muted playsinline preload="metadata"></video>' : '<img class="att-th" src="' + esc(loc) + '" alt="">') : '') + '</span><span class="ph-pg"><i></i></span>';
      list.insertBefore(it, more); box.classList.add('has');
      const bar = it.querySelector('.ph-pg i');
      try{
        const f = await upPrep(f0);
        const url = await upEnqueue(() => upTry(f, p => { bar.style.width = Math.round(p * 100) + '%'; }, 'report'));
        const a = attachList(url)[0];
        if(!a) throw new Error('آپلود نشد');
        if(loc && a.src === 's3') s3Local.set(a.key, loc);
        it.outerHTML = rwPhItem(a);
      }catch(er){
        it.classList.remove('busy'); it.classList.add('fail'); it.removeAttribute('data-url');
        it.title = friendlyErr(er);
        it.querySelector('.ph-pg').outerHTML = '<button type="button" class="ph-x" data-phx="1" title="کنار گذاشتن" aria-label="کنار گذاشتن">' + UP_I.x + '</button>';
        showDialog('err', (isV ? 'فیلم' : 'عکس') + ' آپلود نشد', (f0.name || (isV ? 'فیلم' : 'عکس')) + '\n' + friendlyErr(er));
      }
      rwPhSync(box); saveDraft();
    }));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.rw-ph-add, [data-rwcam], [data-phx], [data-phv]');
    if(!b || !b.closest('.rw-ph')) return;
    if(b.dataset.rwcam){ b.closest('.rw-ph').querySelector('.rw-ph-fc').click(); return; }
    const box = b.closest('.rw-ph');
    if(b.classList.contains('rw-ph-add')){ box.querySelector('.rw-ph-f:not(.rw-ph-fc)').click(); return; }
    if(b.dataset.phx){ b.closest('.ph-it').remove(); rwPhSync(box); saveDraft(); return; }
    const items = Array.from(box.querySelectorAll('.ph-it[data-url]:not(.busy)'));
    const L = items.map(x => attachList(x.dataset.url)[0]).filter(Boolean);
    fvOpen(L, Math.max(0, items.indexOf(b.closest('.ph-it'))), 'عکس و فیلم ردیف');
  });
  /* کشیدن و رها کردن عکس یا فیلم روی بخش رسانهٔ ردیف (دسکتاپ) */
  ['dragover', 'dragleave', 'drop'].forEach(ev => document.addEventListener(ev, e => {
    const box = e.target.closest && e.target.closest('.rw-ph'); if(!box) return;
    if(!e.dataTransfer || Array.from(e.dataTransfer.types || []).indexOf('Files') === -1) return;
    e.preventDefault();
    if(ev === 'dragover'){ box.classList.add('drag'); return; }
    if(ev === 'dragleave'){ if(!box.contains(e.relatedTarget)) box.classList.remove('drag'); return; }
    box.classList.remove('drag');
    const files = Array.from(e.dataTransfer.files || []); if(files.length) rwPhAdd(box, files);
  }));
  document.addEventListener('change', e => {
    const f = e.target.closest && e.target.closest('.rw-ph-f');
    if(!f) return;
    const files = Array.from(f.files || []); f.value = '';
    if(files.length) rwPhAdd(f.closest('.rw-ph'), files);
  });
  function addCrew(d){
    d = d || {};
    const id = {n:nid('n'), k:nid('k'), o:nid('o'), s:nid('s'), z:nid('z'), z2:nid('z2'), a:nid('a')};
    const el = document.createElement('div');
    el.className = 'crew cr2';
    if(d.spl) el.dataset.spl = d.spl;
    el.innerHTML = [
      rwHeadHtml('crew-no', 'پیمانکار تازه'),
      '<div class="rw-body">',
      '<div class="crew-grid">',
        '<div class="field rw-w2"><label for="'+id.n+'">پیمانکار</label>',
          '<input type="text" id="'+id.n+'" class="c-name" placeholder="انتخاب یا تایپ نام" value="'+esc(d.name)+'" data-list="contractorList" autocomplete="off"></div>',
        '<div class="field rw-w2"><label for="'+id.k+'">تخصص</label>',
          '<input type="text" id="'+id.k+'" class="c-skill" placeholder="مثلاً آرماتوربندی" value="'+esc(d.skill)+'" data-list="skillList" autocomplete="off"></div>',
        rwStepper('c-ostad', id.o, d.ostad, 'استادکار'),
        rwStepper('c-shagerd', id.s, d.shagerd, 'شاگرد'),
        window.slHtml('c-zone', 'c-sub', d.zone, d.sub, id.z, id.z2),
      '</div>',
      '<div class="field rw-act"><label for="'+id.a+'">شرح فعالیت</label>',
        '<textarea id="'+id.a+'" class="c-act" placeholder="فعالیت انجام‌شده در این محل...">'+esc(d.activity)+'</textarea>',
        '<div class="rw-sug" hidden></div></div>',
      rwPhotoHtml('c-photos', d.photos),
      '</div>'
    ].join('');
    el.querySelector('.rm').addEventListener('click', () => {
      rwRemove(el, () => {
        if(!crewRows.querySelector('.crew')) addCrew();
        renumber(); totals(); saveDraft();
      });
    });
    el.querySelector('.rw-dup').addEventListener('click', () => {
      const g = c => ((el.querySelector(c) || {}).value || '');
      rwFocusNext = false;
      const nu = addCrew({name:g('.c-name'), skill:g('.c-skill'), ostad:g('.c-ostad'),
        shagerd:g('.c-shagerd'), zone:g('.c-zone'), sub:g('.c-sub'), activity:''});
      if(nu){ crewRows.insertBefore(nu, el.nextSibling); renumber(); totals(); saveDraft();
        const ta = nu.querySelector('.c-act');
        setTimeout(() => { try{ nu.scrollIntoView({behavior:'smooth', block:'center'}); }catch(e){} if(ta) ta.focus({preventScroll:true}); }, 60); }
    });
    el.addEventListener('input', () => crewPaint(el));
    el.addEventListener('change', e => { if(e.target.classList.contains('c-name')) rwSugPaint(el); });
    el.addEventListener('focusin', e => { if(e.target.classList.contains('c-act')) rwSugPaint(el); });
    crewRows.appendChild(el); crewPaint(el); renumber(); totals();
    rwAfterAdd(el, crewRows);
    return el;
  }

  function issuePaint(el){
    const t = ((el.querySelector('.i-text') || {}).value || '').trim();
    const n = t ? t.split(/[\r\n]+/).filter(x => x.trim()).length : 0;
    const first = t.split(/[\r\n]+/)[0] || '';
    const tt = el.querySelector('.rw-ttl');
    if(tt) tt.textContent = first ? (first.length > 48 ? first.slice(0, 48) + '…' : first) : 'مورد تازه';
    el.classList.toggle('filled', !!t);
    const sub = el.querySelector('.rw-sub');
    if(sub){
      const z = ((el.querySelector('.i-zone') || {}).value || '').trim();
      const w = ((el.querySelector('.i-who') || {}).value || '').trim();
      sub.innerHTML = (n > 1 ? '<i class="men">' + toFa(n) + ' خط</i>' : '')
        + (z ? '<i class="zn">' + esc(z) + '</i>' : '') + (w ? '<i class="sk">' + esc(w) + '</i>' : '');
    }
  }
  function addIssue(data){
    if(typeof data === 'string') data = {text: data};
    data = data || {};
    const id = nid('i'), idZ = nid('iz'), idW = nid('iw');
    const el = document.createElement('div');
    el.className = 'issue cr2 rw-issue';
    el.innerHTML = [
      rwHeadHtml('issue-no', 'مورد تازه'),
      '<div class="rw-body">',
      '<div class="field rw-act"><label for="'+id+'">شرح مشکل</label>',
      '<textarea id="'+id+'" class="i-text" placeholder="هر مشکل در یک خط — با Enter خط بعدی را شروع کنید">'+esc(data.text)+'</textarea></div>',
      '<div class="issue-meta">',
      '</div>',
        window.slHtml('i-zone', '', data.zone, '', idZ, ''),
      '<div class="issue-meta">',
        '<div class="field" style="margin-bottom:0;"><label for="'+idW+'">شخص / پیمانکار مربوطه</label>',
          '<input type="text" id="'+idW+'" class="i-who" placeholder="انتخاب یا تایپ" value="'+esc(data.who)+'" data-list="contractorList" autocomplete="off"></div>',
      '</div>', rwPhotoHtml('i-photos', data.photos), '</div>'
    ].join('');
    el.querySelector('.rm').addEventListener('click', () => {
      rwRemove(el, () => {
        if(!issueRows.querySelector('.issue')) addIssue();
        renumber(); saveDraft(); try{ updateFormCounts(); }catch(e){}
      });
    });
    el.querySelector('.rw-dup').addEventListener('click', () => {
      rwFocusNext = false;
      const nu = addIssue({text:'', zone:(el.querySelector('.i-zone') || {}).value || '', who:(el.querySelector('.i-who') || {}).value || ''});
      if(nu){ issueRows.insertBefore(nu, el.nextSibling); renumber(); saveDraft();
        const ta = nu.querySelector('.i-text'); setTimeout(() => { if(ta) ta.focus(); }, 60); }
    });
    el.addEventListener('input', () => issuePaint(el));
    issueRows.appendChild(el); issuePaint(el); renumber();
    rwAfterAdd(el, issueRows);
    return el;
  }

  function machPaint(el){
    const n = ((el.querySelector('.m-name') || {}).value || '').trim();
    const tt = el.querySelector('.rw-ttl');
    if(tt) tt.textContent = n || 'ماشین تازه';
    el.classList.toggle('filled', !!n);
    const sub = el.querySelector('.rw-sub');
    if(sub){
      const z = ((el.querySelector('.m-zone') || {}).value || '').trim();
      const p = ((el.querySelector('.m-sub') || {}).value || '').trim();
      sub.innerHTML = (z ? '<i class="zn">' + esc(z) + '</i>' : '') + (p ? '<i class="sk">' + esc(p) + '</i>' : '');
    }
  }
  function addMachine(data){
    if(typeof data === 'string') data = {name: data};
    data = data || {};
    const idN = nid('m'), idZ = nid('mz'), idP = nid('mp');
    const el = document.createElement('div');
    el.className = 'machine-row machine cr2 rw-mach';
    el.innerHTML = [
      rwHeadHtml('issue-no mach-no', 'ماشین تازه'),
      '<div class="rw-body">',
      '<div class="issue-meta rw-3">',
        '<div class="field" style="margin-bottom:0;"><label for="'+idN+'">نام ماشین</label>',
          '<input type="text" id="'+idN+'" class="m-name" placeholder="انتخاب یا تایپ نام ماشین" value="'+esc(data.name)+'" data-list="machineList" autocomplete="off"></div>',
      '</div>',
        window.slHtml('m-zone', 'm-sub', data.zone, data.sub, idZ, idP),
      '<div>',
      '</div></div>'
    ].join('');
    el.querySelector('.rm').addEventListener('click', () => {
      rwRemove(el, () => {
        if(!machineRows.querySelector('.machine')) addMachine();
        renumber(); saveDraft(); try{ updateFormCounts(); }catch(e){}
      });
    });
    el.querySelector('.rw-dup').addEventListener('click', () => {
      rwFocusNext = false;
      const g = c => ((el.querySelector(c) || {}).value || '');
      const nu = addMachine({name:g('.m-name'), zone:g('.m-zone'), sub:g('.m-sub')});
      if(nu){ machineRows.insertBefore(nu, el.nextSibling); renumber(); saveDraft(); }
    });
    el.addEventListener('input', () => machPaint(el));
    machineRows.appendChild(el); machPaint(el); renumber();
    rwAfterAdd(el, machineRows);
    return el;
  }

  /* دکمه‌های + و − و جمع کردن ردیف */
  document.addEventListener('click', e => {
    const sb = e.target.closest('#reportForm .stp-b');
    if(sb){
      const inp = sb.parentElement.querySelector('input');
      if(!inp) return;
      const v = Math.max(0, num(inp.value) + (+sb.dataset.stp));
      inp.value = v ? toFa(v) : '';
      inp.dispatchEvent(new Event('input', {bubbles:true}));
      sb.classList.remove('bump'); void sb.offsetWidth; sb.classList.add('bump');
      return;
    }
    const fb = e.target.closest('#reportForm .rw-fold');
    if(fb){
      const row = fb.closest('.cr2');
      if(row){ row.classList.toggle('folded'); fb.setAttribute('aria-expanded', row.classList.contains('folded') ? 'false' : 'true'); }
      return;
    }
    const hd = e.target.closest('#reportForm .cr2.folded > .rw-head');
    if(hd && !e.target.closest('button')) hd.parentElement.classList.remove('folded');
  });
  ['addCrew','addIssue','addMachine'].forEach(bid => {
    const b0 = document.getElementById(bid);
    if(b0) b0.addEventListener('click', () => { rwFocusNext = true; }, true);
  });

  /* ====== (گزارش اداری به تب «اداری» منتقل شد) ====== */
  /* زنجیرهٔ بررسی، به ترتیبی که یک مورد جلو می‌رود.
     مرحلهٔ پیمانکار اختیاری است؛ بعضی موارد از تأیید داخلی
     مستقیم به کارفرما می‌روند. */
  /* «در حال تنظیم» از وضعیت ابلاغ به اولین مرحلهٔ رسیدگی آمده است
     (صورت وضعیت و قرارداد)؛ ابلاغش درون‌سازمانی حساب می‌شود. */
  const RV_DRAFT = 'در حال تنظیم';
  /* «پرداخت شده» آخرین مرحلهٔ رسیدگی است؛ وضعیت و تاریخ پرداخت همراهش ثبت می‌شوند */
  const RV_PAID = 'پرداخت شده';
  const REVIEW_STATES = [
    {v:'در حال تنظیم'},
    {v:'بررسی داخلی'},
    {v:'تأیید داخلی'},
    {v:'بررسی پیمانکار'},
    {v:'تأیید پیمانکار'},
    {v:'بررسی کارفرما'},
    {v:'تایید شده'},
    {v:'پرداخت شده'},
    {v:'رد داخلی'},
    {v:'رد پیمانکار'},
    {v:'رد کارفرما'},
    {v:'کنسل شده'}
  ];
  /* «کنسل شده»: پرونده بسته است — نه بحرانی، نه موعد، نه کار باز */
  const RV_CANCEL = 'کنسل شده';
  function admCancelled(r){ try{ if(typeof dsStOf === 'function' && dsStOf(r) === 'کنسل شده') return true; }catch(e){} try{ return String(pick(r,AD.review) || '') === 'کنسل شده' || exact(r,'وضعیت مدرک') === 'کنسل شده'; }catch(e){ return false; } }
  const REVIEW_OK  = ['تأیید داخلی','تأیید پیمانکار','تایید شده','پرداخت شده'];
  const REVIEW_BAD = ['رد داخلی','رد پیمانکار','رد کارفرما'];
  /* مدت ماندن در مرحلهٔ جاریِ بررسی. هر مرحله از تاریخ ورود به
     خودش شمرده می‌شود، نه از ابتدای مسیر — پس عدد پیمانکار ربطی
     به روزهای بررسی داخلی ندارد. حالت‌های «رد» هم به مرحله‌ای که
     کار به آن برگشته لنگر می‌خورند. */
  const RV_STAGE_START = {
    'بررسی داخلی':'rvIS',  'رد داخلی':'rvIS',
    'بررسی پیمانکار':'rvPS','رد پیمانکار':'rvPS',
    'بررسی کارفرما':'rvCS', 'رد کارفرما':'rvCS'
  };

  /* تاریخ شروع هر مرحله. اگر ستون تاریخ خالی باشد — مثلاً برای
     ردیف‌های قدیمی که هیچ‌وقت از داخل برنامه به این مرحله نرفته‌اند —
     از تاریخچهٔ جابه‌جایی‌ها خوانده می‌شود. اینطوری بدون نوشتن چیزی
     در پایگاه‌داده، عدد درست درمی‌آید. */
  const RV_STAGE_LABEL = {rvIS:'بررسی داخلی', rvPS:'بررسی پیمانکار', rvCS:'بررسی کارفرما'};
  /* نام کلیدِ نقشهٔ فیلدها با نام کلیدِ خودِ سطر یکی نیست. دیروز که
     خواندن را به تطابق دقیق بردم، همین را جا انداختم: exact دنبال
     کلیدی به نام «rvIS» می‌گشت که وجود ندارد، پس عدد روز کنار عکس
     مسئولین ناپدید شد و فقط نمودار — که ستون را با نام درست
     می‌خواند — کار می‌کرد. */
  const RV_COL = {rvIS:'rvISent', rvIO:'rvIOk', rvPS:'rvPSent',
                  rvPO:'rvPOk',   rvCS:'rvCSent', rvCO:'rvCOk'};

  function rvStartOf(r, key){
    const col = RV_COL[key] || key;
    const direct = (typeof exact === 'function') ? exact(r, col) : pick(r, AD[key]);
    if(direct) return direct;
    const want = RV_STAGE_LABEL[key];
    if(!want) return '';
    const log = stageLogOf(r);
    for(let i = log.length - 1; i >= 0; i--){
      if(log[i] && String(log[i].to || '') === want && log[i].date) return log[i].date;
    }
    return '';
  }

  function reviewStageDays(r){
    const cur0 = String(pick(r,AD.review) || '');
    const k = RV_STAGE_START[cur0];
    if(!k) return null;
    let from = rvStartOf(r, k);
    /* «رد» از تاریخ خودِ رد شمرده می‌شود (نه از ورود به بررسی) و مرحله‌ای که پس از اصلاح
       دوباره فرستاده شده از تاریخ ارسال دوباره؛ وگرنه روزهای اصلاح به حساب بررسی‌کننده می‌رفت */
    try{ const le = rvLastEnter(r, cur0); if(le && (!from || faToDate(le) >= faToDate(from))) from = le; }catch(e){}
    if(!from) return null;
    const d = daysSince(from);
    return (d == null || d < 0) ? null : d;
  }



  /* وضعیت پرداخت صورت وضعیت. از مرحلهٔ بررسی کارفرما به بعد نمایش
     داده می‌شود؛ پیش از آن سند هنوز دست خودمان است و پرداخت معنا
     ندارد. اگر از قبل وضعیتی ثبت شده باشد، همیشه دیده می‌شود. */
  /* نشان واحد پول برای کپسول مبلغ */
  const MONEY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
    + 'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'
    + '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/>'
    + '<circle cx="12" cy="12" r="2.6"/>'
    + '<path d="M6 9.5v5M18 9.5v5"/></svg>';

  const PAY_PART = 'پرداخت جزئی';
  const PAY_STATES = ['پرداخت نشده','در حال پرداخت','پرداخت شده'];
  const PAY_CLS = {'پرداخت نشده':'st-bad','در حال پرداخت':'st-warn','پرداخت جزئی':'st-warn','پرداخت شده':'st-ok'};
  function payCls(v){ return PAY_CLS[v] || ''; }
  function payChipShown(kind, r){
    /* پرداخت حالا مرحلهٔ آخرِ رسیدگی است و کپسول جدا لازم ندارد */
    return false;
    
  }

  function reviewCls(v){
    if(REVIEW_OK.indexOf(v)  !== -1) return 'st-ok';
    if(REVIEW_BAD.indexOf(v) !== -1) return 'st-bad';
    if(String(v).indexOf('بررسی') === 0 || v === RV_DRAFT) return 'st-warn';
    return '';
  }
