  /* ====== گالری پیشرفت ======
     همهٔ عکس‌های سامانه کنار هم: عکس‌های پیشرفت که مستقیم بارگذاری می‌شوند
     («عکس پیشرفت»: طبقه، فعالیت، شرح) + عکس‌های پیوست اسناد و بازرسی‌ها؛
     به ترتیب ماه، با فیلتر طبقه و منبع، و نمایشگر تمام‌صفحه. */
  const GL_KIND = 'عکس پیشرفت';
  /* منبع هر عکس — همین ترتیب در ردیف فیلتر (HSE و صورتجلسه جدا) */
  const GL_SRC = {pg:'عکس پیشرفت', rep:'گزارش روزانه', hse:'HSE', qc:'بازرسی و NCR', mom:'صورتجلسه', doc:'پیوست اسناد', pj:'تصاویر پروژه'};
  const gl = {t: 0, list: [], fl: '', src: '', n: 48, q: '', view: (function(){ try{ return localStorage.getItem(pjLs('siteLogM.glView')) || 'grid'; }catch(e){ return 'grid'; } })()};
  const glCanAdd = () => { try{ return canAny('write.daily', 'write.adm', 'qc.request'); }catch(e){ return false; } };
  async function glLoad(force){
    if(!force && gl.t && Date.now() - gl.t < 30000) return gl;
    try{ gl.list = await ndLoadKinds([GL_KIND]); gl.t = Date.now(); }catch(e){}
    try{ await qcLoad(); qcLists(); }catch(e){}
    /* عکس‌های گزارش HSE (فقط برای کسی که بخش HSE را می‌بیند) */
    try{ if(window.wsSee && window.wsSee('hse')) await hseLoad(); }catch(e){}
    /* عکس‌های گزارش روزانه: طبقه (محل کارکرد)، محل جزء و تاریخ از همان ردیف گزارش */
    try{ if(await photoColOk()) gl.rep = await supaFetch('activities?select=id,date_fa,zone,subzone,activity,contractor,photos&photos=not.is.null&order=id.desc&limit=1500', {prefer:'return=representation'}) || []; }catch(e){ gl.rep = gl.rep || []; }
    return gl;
  }
  /* ۸۸۱: محل هر عکس در یک قالب برای همهٔ منبع‌ها: طبقه › فضا (واحد یا فضای طبقه) › محل جزء.
     «محل کارکرد» گزارش روزانه («۵۰۲»، «طبقهٔ ۵ · لابی») با همان خوانندهٔ فرم‌ها (slParse) باز می‌شود؛
     شمارهٔ واحد همیشه «واحد ۵۰۲» و زیرِ طبقهٔ خودش، و محل جزء (اتاق، سرویس…) زیرِ همان فضا می‌نشیند. */
  const glFlN = x => toEn(String(x || '')).replace(/[\u0654\u200cٔ\s]/g, '').toUpperCase();
  const glFlFind = h => { h = String(h || '').trim(); if(!h) return null; const n = glFlN(h); return spFloors().find(f => f.label === h || f.key === h || glFlN(f.label) === n || glFlN(f.key) === n) || null; };
  function glLoc(zone, sub, fl0){
    zone = String(zmRight(zone) || '').trim(); sub = String(zmRight(sub, 1) || '').trim();
    let P = {fs: [], l1: zone}; try{ if(window.slParse) P = window.slParse(zone) || P; }catch(e){}
    const fs = (P.fs || []).filter(Boolean);
    let fl = fs[0] === 'ALL' ? 'کل ساختمان' : fs.map(k => (glFlFind(k) || {label: k}).label).join('، '), sp = '';
    let l1 = String(P.l1 || '').trim(); if(l1 === 'همهٔ فضاها') l1 = '';
    const um = toEn(l1).match(/^(?:واحد\s*)?(\d{2,5})$/);
    if(um){ const f = spFloors().find(x => (x.units || []).indexOf(um[1]) !== -1); if(f && !fl) fl = f.label; sp = 'واحد ' + toFa(um[1]); }
    else sp = l1;
    if(!fl && fl0){ const f = glFlFind(fl0); fl = f ? f.label : String(fl0).trim(); }
    if(sp && fl && normName(sp) === normName(fl)) sp = '';
    const S = sub ? sub.split(/\s*[،,؛]\s*/).filter(Boolean).filter(x => normName(x) !== normName(sp)) : [];
    return {fl, sp, sub: S.join('، ')};
  }
  const glLocT = p => [p.sp, p.sub].filter(Boolean).join(' › ');
  function glPhotos(){
    const out = [], img = a => a && ATT_KIND(a.ext) === 'img';
    const put = (a, o, loc) => out.push(Object.assign({a}, o, loc));
    gl.list.forEach(g => { let L = []; try{ L = attachList(g.files); }catch(e){} const loc = glLoc(g.zone, g.sub, g.fl);
      L.filter(img).forEach(a => put(a, {d: g.date || '', t: [g.act, g.note].filter(Boolean).join(' — '), act: g.act || '', note: g.note || '', ctr: g.ctr || '', src: 'pg', by: g.by, at: g.at || '', ty: g.ty || ''}, loc)); });
    (gl.rep || []).forEach(r => { let L = []; try{ L = attachList(r.photos || ''); }catch(e){} const loc = glLoc(r.zone, r.subzone, '');
      L.filter(img).forEach(a => put(a, {d: normDate(r.date_fa) || r.date_fa || '', t: [r.contractor, r.activity].filter(Boolean).join(' — '), act: r.activity || '', ctr: r.contractor || '', src: 'rep'}, loc)); });
    /* تصاویر اطلاعات پروژه (نما، رندر، طبقات) هم در گالری */
    try{ const pj = pjCur() || {}; (pj.images || []).forEach((u, i) => { let a = null; try{ a = attachList(u)[0]; }catch(e){} if(!img(a)) return; const tg = (pj.imgTags || [])[i] || {};
      if(tg.ty === 'نقشه') return; put(a, {d: '', t: 'تصویر پروژه', src: 'pj', ty: tg.ty || ''}, glLoc(tg.z || '', '', tg.fl || '')); }); }catch(e){}
    try{ arcFiles().filter(f => img(f.a)).forEach(f => put(f.a, {d: f.date, t: (KIND_LABEL[f.kind] || '') + (f.no ? ' ' + f.no : '') + (f.ttl ? ' — ' + f.ttl : ''), src: f.kind === 'minute' ? 'mom' : 'doc'}, {fl: '', sp: '', sub: ''})); }catch(e){}
    try{ if(window.wsSee && window.wsSee('hse')) (hseState.list || []).forEach(r => { let L = []; try{ L = attachList(r.files || ''); }catch(e){} const loc = glLoc(r.zone, '', '');
      L.filter(img).forEach(a => put(a, {d: normDate(r.date) || r.date || '', t: (r.code || 'HSE') + ' — ' + hseTypeT(r.type), note: r.desc || '', ctr: r.ctr || '', by: r.by || '', src: 'hse'}, loc)); }); }catch(e){}
    try{ qc.irs.forEach(r => { [r.files, r.insp && r.insp.files].forEach(v => { let L = []; try{ L = attachList(v || ''); }catch(e){} L.filter(img).forEach(a => put(a, {d: (r.insp && r.insp.d) || r.date, t: 'بازرسی ' + r.no + (r.act ? ' — ' + r.act : ''), act: r.act || '', ctr: r.ctr || '', src: 'qc'}, glLoc(r.zone || '', '', r.fl || ''))); }); });
         qc.ncrs.forEach(n => { let L = []; try{ L = attachList(n.files || ''); }catch(e){} L.filter(img).forEach(a => put(a, {d: n.date, t: 'NCR ' + n.no, ctr: n.ctr || '', src: 'qc'}, glLoc(n.zone || '', '', n.fl || ''))); }); }catch(e){}
    const seen = new Set();
    return out.filter(p => { if(seen.has(p.a.url)) return false; seen.add(p.a.url); return true; }).sort((x, y) => String(dayKey(y.d || '0/0/0')).localeCompare(String(dayKey(x.d || '0/0/0'))));
  }
  function glHtml(){
    const P = glPhotos(), q = normName(gl.q || ''), view = gl.view || 'grid';
    /* طبقه‌ها به ترتیب ساختمان (بالا به پایین)، بعد بقیه */
    const fOrd = new Map(spFloors().map((f, i) => [f.label, i]));
    const fls = Array.from(new Set(P.map(p => p.fl).filter(Boolean))).sort((a, b) => (fOrd.has(a) ? fOrd.get(a) : 900) - (fOrd.has(b) ? fOrd.get(b) : 900) || a.localeCompare(b, 'fa'));
    const L = P.filter(p => (!gl.fl || p.fl === gl.fl) && (!gl.src || p.src === gl.src) && (!gl.ty || (gl.ty === 'رندر' ? p.ty === 'رندر' : p.ty !== 'رندر')) && (!q || normName([p.fl, p.sp, p.sub, p.t, p.by, p.ctr].join(' ')).indexOf(q) !== -1));
    const shown = L.slice(0, gl.n), idx = p => shown.indexOf(p);
    const ym = toEn(todayShamsi()).slice(0, 7), thisM = P.filter(p => toEn(normDate(p.d) || '').slice(0, 7) === ym).length;
    
    /* نمایشگر: محل، تاریخ، ثبت‌کننده، پیمانکار و شرح هر عکس (همان ترتیبِ data-fvl) */
    gl.meta = shown.map(p => ({loc: glLocT(p), fl: p.fl, d: p.d, src: GL_SRC[p.src] || '', by: p.by || '', ctr: p.ctr || '', act: p.act != null ? p.act : (p.t || ''), note: p.note || '', ty: p.ty || ''}));
    const tile = (p, cls) => { const lt = glLocT(p);
      return '<button type="button" class="gx-t' + (cls ? ' ' + cls : '') + '" data-fv="' + idx(p) + '" title="' + esc([p.fl, lt, p.t].filter(Boolean).join(' · ')) + '">' + attThumb(p.a)
      + (p.fl && view !== 'floor' ? '<em class="gx-fl">' + esc(p.fl) + '</em>' : '') + (p.ty === 'رندر' ? '<em class="gx-ty">رندر</em>' : '')
      + '<span class="gx-cap"><b>' + esc(lt || p.act || p.t || (GL_SRC[p.src] || 'عکس پیشرفت')) + '</b><small>' + esc([p.d ? toFa(p.d) : '', lt ? (p.act || p.t) : ''].filter(Boolean).join(' · ')) + '</small></span></button>'; };
    let body = '';
    if(!shown.length) body = '<div class="gx-none"><span>' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 8"/></svg>' + '</span><b>' + (q || gl.fl || gl.src ? 'عکسی با این فیلتر نیست' : 'هنوز عکسی نیست') + '</b><small>' + (glCanAdd() ? 'با «افزودن عکس» عکس‌های کارگاه را با تاریخ، طبقه، فضا و شرح بارگذاری کنید.' : '') + '</small></div>';
    else if(view === 'floor'){
      const G = new Map(); shown.forEach(p => { const k = p.fl || 'بدون طبقه'; if(!G.has(k)) G.set(k, []); G.get(k).push(p); });
      body = Array.from(G.entries()).sort((a, b) => (fOrd.has(a[0]) ? fOrd.get(a[0]) : 900) - (fOrd.has(b[0]) ? fOrd.get(b[0]) : 900)).map(([k, arr]) => '<section class="gx-fg"><div class="gx-fh"><b>' + esc(k) + '</b><span>' + toFa(arr.length) + ' عکس' + (arr[0].d ? ' · آخرین ' + esc(toFa(arr[0].d)) : '') + '</span></div><div class="gx-strip">' + arr.map(p => tile(p)).join('') + '</div></section>').join('');
    }else if(view === 'time'){
      const G = new Map(); shown.forEach(p => { const k = toEn(normDate(p.d) || '').slice(0, 7) || '—'; if(!G.has(k)) G.set(k, []); G.get(k).push(p); });
      body = '<div class="gx-tl">' + Array.from(G.entries()).map(([k, arr]) => '<section class="gx-tm"><div class="gx-tmh"><i></i><b>' + (k === '—' ? 'بدون تاریخ' : esc(faMonName(k.replace(/-/g, '/')))) + '</b><span>' + toFa(arr.length) + ' عکس</span></div><div class="gx-grid sm">' + arr.map(p => tile(p)).join('') + '</div></section>').join('') + '</div>';
    }else body = '<div class="gx-grid">' + shown.map(p => tile(p)).join('') + '</div>';
    const chip = (attr, v, cur, t, n) => '<button type="button" ' + attr + '="' + esc(v) + '" class="' + (cur === v ? 'on' : '') + '">' + t + (n != null ? ' <em>' + toFa(n) + '</em>' : '') + '</button>';
    return '<div class="gx">'
      /* همان الگوی بقیهٔ زبانه‌های آرشیو: جست‌وجو و افزودن، یک ردیف فیلتر، یک خط خلاصه و نوع نما */
      + '<div class="arc-bar"><label class="arc-q">' + CTX_I.search + '<input type="search" data-glq value="' + esc(gl.q || '') + '" placeholder="جست‌وجو: فضا، فعالیت، شرح…"></label>'
      +   (glCanAdd() ? '<button type="button" class="arc-addb" data-gladd="1">+ عکس تازه</button>' : '') + '</div>'
      + '<div class="gx-chips">' + chip('data-glsrc', '', gl.src, 'همه', P.length)
      +   (P.some(p => p.ty === 'رندر') ? '<span class="gx-sep"></span>' + chip('data-glty', 'واقعی', gl.ty, 'عکس واقعی', P.filter(p => p.ty !== 'رندر').length) + chip('data-glty', 'رندر', gl.ty, 'رندر', P.filter(p => p.ty === 'رندر').length) + '<span class="gx-sep"></span>' : '')
      +   Object.entries(GL_SRC).filter(([k]) => P.some(p => p.src === k)).map(([k, t]) => chip('data-glsrc', k, gl.src, t, P.filter(p => p.src === k).length)).join('')
      +   (fls.length ? '<span class="gx-sep"></span>' + chip('data-glfl', '', gl.fl, 'همهٔ طبقات') + fls.map(f => chip('data-glfl', f, gl.fl, esc(f))).join('') : '') + '</div>'
      + '<div class="arc-sub"><span class="arc-sum">' + esc([toFa(P.length) + ' عکس', fls.length ? toFa(fls.length) + ' طبقه' : '', thisM ? toFa(thisM) + ' عکس این ماه' : ''].filter(Boolean).join(' · ')) + '</span>'
      +   '<div class="gx-seg">' + [['grid', 'شبکه'], ['floor', 'طبقه‌ها'], ['time', 'زمان']].map(([k, t]) => '<button type="button" data-glview="' + k + '" class="' + (view === k ? 'on' : '') + '">' + t + '</button>').join('') + '</div></div>'
      + '<div class="gx-body" data-fvl="' + esc(shown.map(p => p.a.full).join('\n')) + '" data-fvtitle="گالری پیشرفت" data-fvmeta="gl">' + body + '</div>'
      + (L.length > gl.n ? '<button type="button" class="arc-more gx-more" data-glmore="1">نمایش عکس‌های بیشتر · ' + toFa(L.length - gl.n) + ' مانده</button>' : '')
      + '</div>';
  }
  document.addEventListener('input', e => { if(!(e.target && e.target.matches && e.target.matches('[data-glq]'))) return; gl.q = e.target.value; gl.n = 48; clearTimeout(gl.__qt); gl.__qt = setTimeout(() => { arcRender(); const i = document.querySelector('#arcBody [data-glq]'); if(i){ i.focus(); try{ i.setSelectionRange(i.value.length, i.value.length); }catch(err){} } }, 220); });
  window.glHtml = glHtml; window.glLoad = glLoad;
  window.fvMeta = window.fvMeta || {}; window.fvMeta.gl = () => gl.meta || null;
  /* میز کار: آخرین عکس‌ها فقط اگر گالری قبلاً خوانده شده (بی‌درخواست تازه) */
  window.glPhotosNow = () => { try{ return gl.t ? glPhotos() : []; }catch(e){ return []; } };
  /* هیروی خانه: آخرین عکس‌های کارگاه (گالری پیشرفت و گزارش روزانه) و تصاویر پروژه؛ سبک و جدا از وضعیت گالری (گالری بار نمی‌شود) */
  const glHero = {t: 0, L: null, busy: false};
  window.glHeroPics = () => glHero.L;
  window.glHeroLoad = async () => {
    if(glHero.busy || (glHero.L && Date.now() - glHero.t < 300000)) return glHero.L;
    glHero.busy = true; glHero.err = false; const out = [], img = a => a && ATT_KIND(a.ext) === 'img';
    try{ const L = gl.t ? gl.list : await ndLoadKinds([GL_KIND]); (L || []).forEach(g => { let A = []; try{ A = attachList(g.files); }catch(e){} A.filter(img).forEach(a => out.push({a, d: g.date || '', fl: g.fl || '', t: [g.act, g.note].filter(Boolean).join(' — '), src: 'pg'})); }); }catch(e){ glHero.err = true; }
    try{ if(await photoColOk()){ const R = gl.t && gl.rep ? gl.rep : (await supaFetch('activities?select=id,date_fa,zone,activity,contractor,photos&photos=not.is.null&order=id.desc&limit=12', {prefer:'return=representation'}) || []);
      R.forEach(r => { let A = []; try{ A = attachList(r.photos || ''); }catch(e){} A.filter(img).forEach(a => out.push({a, d: normDate(r.date_fa) || r.date_fa || '', fl: hrZoneLbl(zmRight(r.zone)), t: [r.contractor, r.activity].filter(Boolean).join(' — '), src: 'rep'})); }); } }catch(e){ glHero.err = true; }
    try{ const pj = pjCur() || {}; (pj.images || []).forEach((u, i) => { let a = null; try{ a = attachList(u)[0]; }catch(e){} if(!img(a)) return; const tg = (pj.imgTags || [])[i] || {}; if(tg.ty === 'نقشه') return; out.push({a, d: '', fl: tg.fl || '', t: 'تصویر پروژه', src: 'pj'}); }); }catch(e){}
    const seen = new Set();
    glHero.L = out.filter(p => { const k = p.a.url || p.a.key || ''; if(!k || seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => String(dayKey(y.d || '0/0/0')).localeCompare(String(dayKey(x.d || '0/0/0'))));
    glHero.t = Date.now(); glHero.busy = false; return glHero.L; };
  /* ۸۸۱: ثبت عکس پیشرفت — یک فرم برای «+ عکس تازه» گالری و «ثبت تازه»:
     عکس‌ها، تاریخ، طبقه › محل › محل جزء (همان انتخابگر گزارش روزانه)، پیمانکار، شرح فعالیت و توضیح */
  function glAddOpen(){
    if(!glCanAdd()){ showDialog('warn', 'دسترسی', 'ثبت عکس پیشرفت برای شما باز نیست.'); return; }
    const u = Date.now().toString(36);
    const m = fxModal('glAddM', 'عکس پیشرفت', 'عکس‌های یک فضا در یک روز؛ در گالری پیشرفت، کارت طبقه و گزارش‌ها دیده می‌شود.',
      '<div class="prf glf">'
      + '<div class="te-f glf-ph"><u>عکس‌ها <i class="req">*</i> <em>یک یا چند عکس</em></u>' + attachFieldHtml('', 'gallery') + '</div>'
      + '<div class="prf-g glf-g2">'
      +   '<label class="te-f"><u>تاریخ عکس</u><input type="text" class="gl-date date-in" inputmode="numeric" readonly value="' + esc(toFa(todayShamsi())) + '"></label>'
      +   '<label class="te-f"><u>نوع تصویر</u><select class="gl-ty" data-nons="1"><option value="">عکس واقعی</option><option value="رندر">رندر</option></select></label>'
      + '</div>'
      + '<div class="te-f glf-sl">' + (window.slHtml ? window.slHtml('gl-zone', 'gl-sub', '', '', 'glz' + u, 'glp' + u) : '<input type="text" class="gl-zone" data-list="zoneList" autocomplete="off" placeholder="طبقه یا محل">') + '</div>'
      + '<div class="prf-g glf-g2">'
      +   '<label class="te-f"><u>شرح فعالیت <i class="req">*</i></u><input type="text" class="gl-act" autocomplete="off" placeholder="مثلاً نصب سنگ نما" aria-required="true"></label>'
      +   '<label class="te-f"><u>پیمانکار <em>اختیاری</em></u><input type="text" class="gl-ctr" data-list="contractorList" autocomplete="off" placeholder="پیمانکار همین کار"></label>'
      + '</div>'
      + '<label class="te-f"><u>توضیح <em>اختیاری</em></u><textarea class="gl-note" rows="2" placeholder="جزئیات، وضعیت یا ایراد دیده‌شده"></textarea></label>'
      + '<div class="prf-foot"><button type="button" class="mini" data-fxx="1">انصراف</button><button type="button" class="send rf-go" data-glsave="1">ثبت در گالری</button></div>'
      + '</div>', true);
    m.classList.add('gl-addm');
    m.addEventListener('click', async e => {
      const sv = e.target.closest && e.target.closest('[data-glsave]'); if(!sv) return;
      const v = c => String((m.querySelector('.' + c) || {}).value || '').trim();
      if(m.querySelector('.up-field.up-busy')){ showDialog('warn', 'آپلود تمام نشده', 'تا پایان آپلود صبر کنید.'); return; }
      const files = String((m.querySelector('.glf-ph .a-link') || {}).value || '').trim();
      if(!files){ showDialog('warn', 'عکس', 'اول عکس‌ها را بارگذاری کنید.'); return; }
      const zone = v('gl-zone'), sub = v('gl-sub'), act = v('gl-act');
      if(!zone){ showDialog('warn', 'محل عکس', 'طبقه و محل عکس را انتخاب کنید.'); return; }
      if(!act){ showDialog('warn', 'شرح فعالیت', 'بنویسید عکس مربوط به چه کاری است.'); const i = m.querySelector('.gl-act'); if(i) i.focus(); return; }
      /* طبقه جدا هم نگه داشته می‌شود (کارت طبقه و عکس‌های قبلی همین را می‌خوانند) */
      const loc = glLoc(zone, sub, '');
      sv.disabled = true; sv.textContent = 'در حال ثبت…';
      try{ const no = 'PG-' + Date.now().toString(36);
        await ndPost(ndRow(GL_KIND, no, whPack({date: normDate(v('gl-date')) || todayShamsi(), fl: loc.fl, zone, sub, act, ctr: v('gl-ctr'), note: v('gl-note'), ty: v('gl-ty'), files, proj: whProj()}, ['date','fl','zone','sub','act','ctr','note','ty','files','proj'])));
        m.remove(); glHero.t = 0; await glLoad(true); try{ if(document.querySelector('#arcBody .gx')) arcRender(); }catch(err){} try{ shrToast('در گالری پیشرفت ثبت شد'); }catch(err){} }
      catch(err){ sv.disabled = false; sv.textContent = 'ثبت در گالری'; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
    });
  }
  window.glAddOpen = glAddOpen; window.glCanAdd = glCanAdd;
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('#arcBody')) return;
    if(t.closest('[data-gladd]')){ glAddOpen(); return; }
    const s = t.closest('[data-glsrc]'); if(s){ gl.src = s.dataset.glsrc; gl.n = 48; arcRender(); return; }
    const gv = t.closest('[data-glview]'); if(gv){ gl.view = gv.dataset.glview; try{ localStorage.setItem(pjLs('siteLogM.glView'), gl.view); }catch(err){} arcRender(); return; }
    const f = t.closest('[data-glfl]'); if(f){ gl.fl = f.dataset.glfl; gl.n = 48; arcRender(); return; }
    const ty = t.closest('[data-glty]'); if(ty){ gl.ty = gl.ty === ty.dataset.glty ? '' : ty.dataset.glty; gl.n = 48; arcRender(); return; }
    if(t.closest('[data-glmore]')){ gl.n += 48; arcRender(); return; }
  });

