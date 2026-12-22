  /* بعد از ساختن دوبارهٔ فهرست، خانهٔ جست‌وجوی «دیده‌شده» دوباره فوکوس می‌گیرد.
     یک فهرست گاهی در دو جا هست (میز کار و مدیریت) و getElementById اولی را
     که پنهان است برمی‌گرداند؛ برای همین در نسخهٔ سیستم بعد از هر حرف خانه بسته می‌شد. */
  window.refocusQ = function(id){
    const all = Array.from(document.querySelectorAll('[id="' + id + '"]'));
    const i = all.find(x => x.offsetParent) || all[0]; if(!i) return;
    try{ i.focus({preventScroll: true}); }catch(e){ i.focus(); }
    try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){}
  };
  /* هر خطا در ساختن دفترچه، به‌جای صفحهٔ خالی، روی همان صفحه با متن خطا و «تلاش دوباره» نشان داده می‌شود */
  function ctcRepaint(focusId){
    try{ return ctcRepaint0(focusId); }
    catch(e){ console.error('ctcRepaint', e);
      document.querySelectorAll('#ctDir, .ctd-host').forEach(b => { if(b.offsetParent) b.innerHTML = '<div class="empty" style="margin:16px 0">نمایش نیروی انسانی با خطا روبه‌رو شد: <code dir="ltr">' + esc(String(e && e.message || e).slice(0, 160)) + '</code><br><button type="button" class="mini" data-ctrretry="1" style="margin-top:8px">تلاش دوباره</button></div>'; });
      try{ window.__ctcErr = String(e && e.stack || e); }catch(er){} }
  }
  function ctcRepaint0(focusId){
    /* دفترچه هم در پنل مدیریت (#ctDir) هست، هم در «گزارش پیمانکار» (.ctd-host) */
    let boxes = Array.from(document.querySelectorAll('#ctDir, .ctd-host'));
    if(!boxes.length) return;
    const vis = boxes.filter(b => b.offsetParent);
    /* دفترچهٔ پنهان ساخته نمی‌شود (هزاران گره در پس‌زمینه)؛ هنگام دیده شدن (wsSet/pf3Show) */
    if(!vis.length){ boxes.forEach(b => { b.__stale = 1;
        /* همین که دیده شد خودش ساخته شود */
        if(!b.__io && window.IntersectionObserver){ b.__io = new IntersectionObserver(en => { if(en.some(x => x.isIntersecting) && b.__stale){ try{ ctcRepaint(); }catch(e){} } }); b.__io.observe(b); } }); return; }
    boxes = vis; boxes.forEach(b => { b.__stale = 0; });
    try{ let dl = document.getElementById('ctdDiscList'); if(!dl){ dl = document.createElement('datalist'); dl.id = 'ctdDiscList'; document.body.appendChild(dl); }
      dl.innerHTML = tkCatsAll().map(c => '<option value="' + esc(c) + '">').join(''); }catch(e){}
    const ed = can('ctr.contact');
    const ents = ctdEntities(), di = ctdDocIndex();
    ents.forEach(e => { e.inf = ctdInfoOf(e, di); });
    const sug = ed ? ctdSug() : {pairs: [], multi: []};
    /* مرکز پرونده‌ها — هاب مرکزی: نمای کلی، طرف‌ها، پرسنل و تیم‌ها، قرارداد و مالی، تطبیق داده‌ها، رشته و تخصص، اکسل */
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    const canMatch = adm || can('db.edit') || ed;
    const SECS = ['ov', 'list', 'staff', 'org', 'base', 'sp', 'fin', 'match', 'loc', 'disc', 'skill', 'db', 'ct', 'xl'];
    const spOk = (function(){ try{ return !!(window.spVisible && window.spVisible()); }catch(e){ return false; } })();
    let tab = ctdState.tab === 'fix' ? 'match' : ctdState.tab;
    if(SECS.indexOf(tab) === -1) tab = 'ov';
    if(!ed && ['disc', 'skill', 'ct'].indexOf(tab) !== -1) tab = 'list';
    if(!canMatch && tab === 'match') tab = 'ov';
    if(!spOk && tab === 'sp') tab = 'ov';
    if(!adm && tab === 'org') tab = 'staff';
    if(!adm && (tab === 'loc' || tab === 'db')) tab = 'match';
    ctdState.tab = tab;
    ents.forEach(e => { e.ty = e.inf.c.t || e.pty || 'ctr'; e.hid = ctrIsHidden(e.canon); e.own = e.ty === 'own' || !!e.inf.c.ow || !!(window.unitsOfOwner && window.unitsOfOwner(e.canon).length); });
    const nHid = ents.filter(e => e.hid).length;
    if(ctdState.ty === 'hid' && !nHid) ctdState.ty = '';
    if(ctdState.ty !== 'hid'){ for(let i = ents.length - 1; i >= 0; i--) if(ents[i].hid) ents.splice(i, 1); }
    const live = ents.filter(e => !e.hid);
    let staff = []; try{ staff = listNames(); }catch(e0){}
    const cnt = {all: live.length, ok: live.filter(e => e.inf.score === 5).length, part: live.filter(e => e.inf.score < 5).length,
      tel: live.filter(e => !(e.inf.c.p && e.inf.c.p.length)).length, ct: live.filter(e => !e.inf.nc).length};
    /* شمار تطبیق‌های منتظر تصمیم */
    let nLoc = null, nSk = 0; const nNames = sug.pairs.length + (sug.multi || []).length;
    try{ if(typeof mt !== 'undefined' && mt.rows) nLoc = mt.rows.filter(x => x.n > 0 && !mtMatchOf(x.z).ok).length;
      else if(adm && typeof mt !== 'undefined' && !mt.busy && typeof mtLoad === 'function' && !ctcRepaint0.__mtAsk){ ctcRepaint0.__mtAsk = 1; Promise.resolve(mtLoad()).then(() => { try{ if(document.querySelector('.phb')) ctcRepaint(); }catch(er){} }).catch(() => {}); } }catch(e){}
    try{ if(typeof skDupes === 'function') nSk = skDupes(skUsage()).length; }catch(e){}
    /* رشته‌های تکراری یا شبیه (برق/الکتریکال، املای دیگر) — تصمیم «جدا هستند» در قانون discNo */
    const discDup = discDupes();
    const nMatch = nNames + (nLoc || 0) + nSk + discDup.length;
    const SV = svgIcA19;
    const IC = {ov: SV('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
      list: SV('<path d="M3 21V8l6-4 6 4v13"/><path d="M15 21V11h6v10"/><path d="M7 11h4M7 15h4"/>'), staff: SV('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.6"/><path d="M16 14.6c2.6.1 4.6 1.8 5.3 4.9"/>'),
      org: SV('<rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-2h12v2"/>'),
      base: SV('<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M9 21v-5h6v5M9 12h6"/>'),
      fin: SV('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><path d="M7 15h3"/>'), match: SV('<path d="M8 7h11l-3-3M16 17H5l3 3"/>'),
      disc: SV('<rect x="3" y="3" width="7" height="7" rx="2"/><circle cx="17.5" cy="6.5" r="3.5"/><path d="M6.5 14l3.5 6h-7z"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),
      skill: SV('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'), ct: SV('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>'),
      xl: SV('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l8 8M16 8l-8 8"/>'), sp: SV('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>'), plus: SV('<path d="M12 5v14M5 12h14"/>'), up: SV('<path d="M12 20V9M7 14l5-5 5 5"/><path d="M5 5h14"/>'), down: SV('<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 19h14"/>'),
      tel: SV('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'), chev: SV('<path d="M14.5 6l-6 6 6 6"/>'), prof: SV('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4M14 10h4M14 13h3"/>')};
    const NAV = [['ov', 'نمای کلی', '', 1], ['list', 'طرف‌ها', live.length, 1], ['staff', 'پرسنل و تیم‌ها', staff.length, 1], ['org', 'ساختار تیم‌ها و سمت‌ها', '', adm], ['fin', 'قراردادها و مالی', live.filter(e => e.inf.nc || e.inf.ns).length, 1],
      ['base', 'اطلاعات پایهٔ پروژه', '', adm], ['sp', 'فضاها و واحدها', '', spOk], ['match', 'تطبیق و اصلاح داده‌ها', nMatch, canMatch], ['xl', 'اکسل', '', 1]].filter(x => x[3]);
    /* زیربخش‌ها زیر یک ورودی (بی‌تکرار): قراردادها زیر «قراردادها و مالی»، تخصص‌ها زیر «رشته‌ها و تخصص‌ها» */
    const navOn = tab === 'ct' ? 'fin' : ['loc', 'disc', 'skill', 'db'].indexOf(tab) !== -1 ? 'match' : tab;
    const subBar = (L) => '<div class="phb-sub" role="tablist">' + L.map(([k, t, attr]) => '<button type="button" role="tab" class="' + (k === tab ? 'on' : '') + '" ' + (attr || 'data-cdxtab="' + k + '"') + '>' + t + '</button>').join('') + '</div>';
    const TYC = (function(){ const c = window.ptyColors ? window.ptyColors() : {}; return {ctr: c.ctr || '#2f7fa8', sup: c.sup || '#1f9a8e', cons: c.cons || '#6d5bb5', emp: c.emp || '#c0702a', own: c.own || '#7a5bc4', staff: c.pm || '#3f7a52'}; })();
    const head = '<div class="phb-hd"><span class="phb-hi">' + IC.list + '</span><span class="phb-ht"><b>مرکز پرونده‌ها و اطلاعات</b><small>مرجع همهٔ طرف‌ها، افراد، تیم‌ها، قراردادها و تطبیق نام‌ها؛ هر تغییر این‌جا همه‌جای سامانه اعمال می‌شود</small></span>'
      + '<span class="phb-ha"><button type="button" class="phb-b" data-ctdxl="out" title="دانلود اکسل همهٔ پرونده‌ها">' + IC.down + '<span>خروجی اکسل</span></button>'
      + (ed ? '<button type="button" class="phb-b" data-cdxtab="xl">' + IC.up + '<span>ورود از اکسل</span></button><button type="button" class="phb-b pri" data-cdxnew="1">' + IC.plus + '<span>پروندهٔ تازه</span></button>' : '') + '</span></div>';
    const nav = '<nav class="phb-n" aria-label="بخش‌های مرکز پرونده‌ها">' + NAV.map(([k, t, n]) => '<button type="button" class="' + (navOn === k ? 'on' : '') + (k === 'match' && n ? ' due' : '') + '" data-cdxtab="' + k + '"><i>' + IC[k] + '</i><span>' + t + '</span>' + (n !== '' && n != null ? '<em>' + toFa(n) + '</em>' : '') + '</button>').join('') + '</nav>';
    const ava = n => '<span class="phb-av">' + (function(){ try{ return ctrAvaIn(n); }catch(e){ return esc(String(n).charAt(0)); } })() + '</span>';
    const tyChip = t => '<i class="phb-ty" style="--c:' + (TYC[t] || '#777') + '">' + esc(t === 'staff' ? 'پرسنل' : ctrTypeLabel(t)) + '</i>';
    const ring = sc => '<span class="phb-ring" style="--p:' + (sc * 20) + '" title="پرونده ' + toFa(sc) + ' از ۵"><b>' + toFa(sc * 20) + '٪</b></span>';
    const money = v => { const m = v ? moneyShort(String(v)) : null; return m ? toFa(m.v) + ' <small>' + m.u + '</small>' : '—'; };
    const finSub = ed ? subBar([['fin', 'خلاصهٔ مالی طرف‌ها'], ['ct', 'فهرست قراردادها']]) : '';
    const cntB = n => n == null ? ' <i class="phb-sbn">…</i>' : n ? ' <i class="phb-sbn due">' + toFa(n) + '</i>' : ' <i class="phb-sbn ok">✓</i>';
    const matchSub = subBar([['match', 'نام افراد و طرف‌ها' + cntB(nNames)]].concat(adm ? [['loc', 'محل‌ها و فضاها' + cntB(nLoc)]] : []).concat(ed ? [['disc', 'رشته‌ها' + cntB(discDup.length)], ['skill', 'تخصص‌ها' + cntB(nSk)]] : []).concat(adm ? [['db', 'پایگاه داده']] : []));
    
    
    let body = '';
    if(tab === 'sp') body = '<div class="phb-sphost"></div>';
    else if(tab === 'ov'){
      const avg = live.length ? Math.round(live.reduce((t, e) => t + e.inf.score * 20, 0) / live.length) : 100;
      const byTy = [['ctr', live.filter(e => e.ty === 'ctr').length], ['sup', live.filter(e => e.ty === 'sup').length], ['cons', live.filter(e => e.ty === 'cons').length], ['emp', live.filter(e => e.ty === 'emp').length], ['own', live.filter(e => e.own).length]];
      const top = live.slice().sort((a, b) => (b.n + b.docs + b.inf.nc * 3) - (a.n + a.docs + a.inf.nc * 3)).slice(0, 6);
      const need = live.filter(e => e.inf.score < 5).sort((a, b) => (b.n + b.docs) - (a.n + a.docs)).slice(0, 6);
      const tile = (k, t, n, ty) => '<button type="button" class="phb-tile" data-phgo="' + k + '" style="--c:' + (TYC[ty] || '#2f7fa8') + '"><b>' + toFa(n) + '</b><span>' + t + '</span></button>';
      body = '<div class="phb-ov">'
        + '<div class="phb-tiles">' + tile('ty:', 'همهٔ طرف‌ها', live.length, 'ctr') + byTy.map(([k, n]) => tile('ty:' + k, ctrTypeLabel(k), n, k)).join('') + tile('staff', 'پرسنل پروژه', staff.length, 'staff') + '</div>'
        + '<div class="phb-row2">'
        +   '<section class="phb-card phb-health"><h4>سلامت داده‌ها</h4><div class="phb-hb"><span class="phb-big" style="--p:' + avg + '"><b>' + toFa(avg) + '٪</b><small>کامل بودن پرونده‌ها</small></span><div class="phb-hl">'
        +     [['part', 'پروندهٔ ناقص', cnt.part, 'w'], ['tel', 'بی‌شمارهٔ تماس', cnt.tel, 'w'], ['ct', 'بی‌قرارداد', cnt.ct, ''], ['ok', 'پروندهٔ کامل', cnt.ok, 'ok']].map(([f, t, n, c]) => '<button type="button" class="phb-hr ' + c + '" data-phgo="f:' + f + '"><span>' + t + '</span><b>' + toFa(n) + '</b></button>').join('')
        +     (canMatch ? '<button type="button" class="phb-hr ' + (nMatch ? 'r' : 'ok') + '" data-cdxtab="match"><span>منتظر تطبیق (نام، محل، تخصص)</span><b>' + toFa(nMatch) + '</b></button>' : '') + '</div></div></section>'
        +   '<section class="phb-card phb-qa"><h4>کارهای سریع</h4>'
        +     (ed ? '<button type="button" data-cdxnew="1">' + IC.plus + '<span><b>پروندهٔ تازه</b><small>پیمانکار، مشاور، کارفرما، مالک یا تأمین‌کننده</small></span></button>' : '')
        +     (ed ? '<button type="button" data-cdxtab="xl">' + IC.up + '<span><b>ورود گروهی از اکسل</b><small>الگو، راهنمای ستون‌ها و پیش‌نمایش تغییرات</small></span></button>' : '')
        +     '<button type="button" data-ctdxl="out">' + IC.down + '<span><b>خروجی اکسل</b><small>همهٔ پرونده‌ها با تماس، قرارداد و مالی</small></span></button>'
        +     (canMatch ? '<button type="button" data-cdxtab="match">' + IC.match + '<span><b>تطبیق نام‌ها</b><small>' + (nNames ? toFa(nNames) + ' نام شبیه منتظر تصمیم' : 'نام تکراری نمانده') + '</small></span></button>' : '') + '</section>'
        + '</div>'
        + '<div class="phb-row2">'
        +   '<section class="phb-card"><h4>پرکارترین طرف‌ها<button type="button" class="phb-more" data-cdxtab="list">همه ›</button></h4>' + (top.length ? top.map(e => '<button type="button" class="phb-mini" data-ctdo="' + esc(e.k) + '" data-ctdn="' + esc(e.canon) + '">' + ava(e.canon) + '<span><b>' + esc(e.canon) + '</b><small>' + esc([ctrTypeLabel(e.ty), e.inf.nc ? toFa(e.inf.nc) + ' قرارداد' : '', e.n ? toFa(e.n) + ' ردیف گزارش' : ''].filter(Boolean).join(' · ')) + '</small></span>' + ring(e.inf.score) + '</button>').join('') : '<p class="phb-empty">هنوز پرونده‌ای نیست.</p>') + '</section>'
        +   '<section class="phb-card"><h4>نیازمند تکمیل<button type="button" class="phb-more" data-phgo="f:part">همه ›</button></h4>' + (need.length ? need.map(e => '<button type="button" class="phb-mini" data-ctdo="' + esc(e.k) + '" data-ctdn="' + esc(e.canon) + '">' + ava(e.canon) + '<span><b>' + esc(e.canon) + '</b><small class="w" title="' + esc('کم دارد: ' + e.inf.miss.join('، ')) + '">کم دارد: ' + esc(e.inf.miss.join('، ')) + '</small></span>' + ring(e.inf.score) + '</button>').join('') : '<p class="phb-empty">همهٔ پرونده‌ها کامل‌اند ✓</p>') + '</section>'
        + '</div>'
        /* ابزارهای مرتبط با پرونده‌ها که جای دیگری از سامانه‌اند، این‌جا یک‌جا */
        + (function(){ const T = [];
            const tool = (attr, ic, t, d) => T.push('<button type="button" class="phb-rt" ' + attr + '>' + SV(ic) + '<span><b>' + t + '</b><small>' + d + '</small></span></button>');
            try{ if(window.wsCan && window.wsCan('vnd')) tool('data-phtool="vnd"', '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8L3.5 9.2l5.9-.9z"/>', 'ارزیابی پیمانکاران', 'امتیاز کیفیت، زمان، ایمنی و همکاری'); }catch(e){}
            tool('data-phtool="kpi"', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', 'KPI پیمانکاران', 'حضور، ایمنی، کیفیت و موعد هر پیمانکار');
            try{ if(window.ogCanEdit && (window.ogCanEdit() || window.ogTeamLead())) tool('data-phtool="chart"', '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v4M5 16.5V14h14v2.5M12 11.5V14"/>', 'چارت سازمانی', 'جایگاه افراد و گروه‌ها'); }catch(e){}
            if(adm){ tool('data-acrun="users"', '<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.8-3.2 3.2-5 6-5s5.2 1.8 6 5"/><path d="M16 11l2 2 4-4"/>', 'حساب‌ها و دسترسی', 'کاربر سامانه، سمت و نوع دسترسی هر نفر');
              tool('data-acrun="inv"', '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 7l8 6 8-6"/>', 'دعوت‌ها و درخواست‌ها', 'افزودن نفر تازه به پروژه');
              tool('data-acrun="rpt"', '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 'مسئولان ثبت روزانه', 'چه کسانی هر روز باید گزارش ثبت کنند'); }
            return T.length ? '<section class="phb-card phb-rts"><h4>ابزارهای مرتبط</h4><div class="phb-rtg">' + T.join('') + '</div></section>' : ''; })()
        + '</div>';
    }
    else if(tab === 'staff'){
      /* پرسنل (سمت و تیم هر نفر) + خلاصهٔ تیم‌ها */
      const T = new Map(); let A = []; try{ A = window.listNamesAll ? window.listNamesAll() : staff; }catch(e){}
      A.forEach(u => { let co = ''; try{ co = window.extPartyOf ? window.extPartyOf(u) || '' : ''; }catch(e){} if(!T.has(co)) T.set(co, []); T.get(co).push(u); });
      const tl = co => { if(!co) return 'تیم مدیریت پروژه'; return co; }, tt = co => { if(!co) return 'pm'; try{ return window.coTypeOf(co); }catch(e){ return 'cons'; } };
      const TT = {pm: ['تیم اصلی', '#3f7a52'], cons: ['مشاور / طراح', '#6d5bb5'], emp: ['کارفرما', '#c0702a'], ctr: ['پیمانکار', '#2f7fa8'], own: ['مالک', '#7a5bc4']};
      const teams = Array.from(T.entries()).sort((a, b) => (a[0] ? 1 : 0) - (b[0] ? 1 : 0) || a[0].localeCompare(b[0], 'fa'));
      body = (phsOk() ? '<div class="phs"><div class="phs-sk"><i></i><i></i><i></i></div></div>' : '') + '<div class="phb-teams">' + teams.map(([co, M]) => { const k = tt(co), x = TT[k] || TT.cons;
          return '<div class="phb-team" style="--c:' + x[1] + '"><div class="phb-tmh"><b>' + esc(tl(co)) + '</b><i>' + x[0] + '</i><em>' + toFa(M.length) + ' نفر</em></div><div class="phb-tmm">'
            + M.slice(0, 8).map(u => '<span title="' + esc(u + ' — ' + (function(){ try{ return roleOf(u) || ''; }catch(e){ return ''; } })()) + '">' + (function(){ try{ return avatarHtml(u, 'sm', true); }catch(e){ return ''; } })() + '</span>').join('') + (M.length > 8 ? '<u>+' + toFa(M.length - 8) + '</u>' : '') + '</div></div>'; }).join('') + '</div>'
        + (adm ? '<div class="phb-orgl"><span><b>ساختار تیم‌ها و سمت‌ها</b><small>واحدهای هر تیم، سرپرست، کارشناس و اجرایی؛ انتقال واحد (مثل انبار) به کارفرما یا مدیریت پیمان</small></span><button type="button" class="phb-b" data-cdxtab="org">باز کردن ›</button></div>' : '')
        + '<div class="phb-sh"><b>پرسنل پروژه</b><small>' + (adm ? 'سمت و تیم هر نفر همین‌جا عوض می‌شود و همه‌جا اعمال می‌شود.' : 'سمت و تیم هر نفر') + '</small></div>'
        + ctdStaffHtml(staff, ctdState.q);
    }
    else if(tab === 'fin'){
      const q = String(ctdState.q || '').trim();
      const L = live.filter(e => (e.inf.nc || e.inf.ns) && (!q || (e.canon + ' ' + ctrNamesOf(e.canon).join(' ')).indexOf(q) !== -1)).map(e => { let T = {}; try{ T = ctrDocsCalc(e.canon, ctrTagsOf(e.inf.c.ct)).tot || {}; }catch(er){} return {e, T}; })
        .sort((a, b) => (b.T.billed || 0) - (a.T.billed || 0));
      const sum = k => L.reduce((t, o) => t + (+o.T[k] || 0), 0);
      body = finSub + '<div class="phb-fsum">' + [['مبلغ قراردادها', sum('amt')], ['جمع صورت وضعیت‌ها', sum('billed')], ['پرداخت‌شده', sum('paid')], ['مانده', sum('rest')]].map(([t, v], i) => '<div class="phb-fs s' + i + '"><small>' + t + '</small><b>' + money(v) + '</b></div>').join('') + '</div>'
        + '<div class="phb-tb"><label class="phb-q">' + DC_I.search + '<input type="search" id="ctdQ" placeholder="جست‌وجوی طرف…" value="' + esc(String(ctdState.q || '')) + '" autocomplete="off"></label></div>'
        + '<div class="phb-tbl fin"><div class="phb-th"><span>طرف</span><span>قرارداد</span><span>مبلغ قراردادها</span><span>صورت وضعیت</span><span>جمع صورت وضعیت</span><span>پرداخت‌شده</span><span>مانده</span><span>پیشرفت پرداخت</span></div>'
        + (L.length ? L.slice(0, ctdState.lim || 60).map(({e, T}) => { const pc = T.billed ? Math.min(100, Math.round((T.paid || 0) * 100 / T.billed)) : 0;
            return '<div class="phb-tr" data-cdxprof="' + esc(e.canon) + '" role="button" tabindex="0"><span class="phb-nm">' + ava(e.canon) + '<b>' + esc(e.canon) + '</b></span><span data-l="قرارداد">' + toFa(T.nc || e.inf.nc || 0) + '</span><span data-l="مبلغ قراردادها">' + money(T.amt) + '</span><span data-l="صورت وضعیت">' + toFa(T.ns || e.inf.ns || 0) + '</span><span data-l="جمع صورت وضعیت">' + money(T.billed) + '</span><span data-l="پرداخت‌شده">' + money(T.paid) + '</span><span data-l="مانده" class="' + (T.rest ? 'r' : '') + '">' + money(T.rest) + '</span><span data-l="پرداخت"><i class="phb-pb"><i style="width:' + pc + '%"></i></i><small>' + toFa(pc) + '٪</small></span></div>'; }).join('')
          : '<div class="phb-empty">طرفی با قرارداد یا صورت وضعیت پیدا نشد.</div>') + '</div>';
    }
    else if(tab === 'match'){
      body = matchSub + gmHtml('names');
    }
    else if(tab === 'loc'){ body = matchSub + '<div class="dc-loc" data-phloc="1">' + gmHtml('loc') + '</div>'; }
    else if(tab === 'db'){ body = matchSub + (function(){ try{ return dbxLaunchHtml(); }catch(e){ return ''; } })(); }
    else if(tab === 'base'){
      let pj = {}; try{ pj = pjCur() || {}; }catch(e){} let nF = 0, nU = 0; try{ nF = spFloors().length; nU = sp.units.size; }catch(e){} let nPos = 0; try{ nPos = ogPositions().filter(x => !x.off).length; }catch(e){} let nDisc = 0; try{ nDisc = discUsage().length; }catch(e){}
      const card = (attr, ic, t, d, st) => '<button type="button" class="phb-bc" ' + attr + '>' + SV(ic) + '<span><b>' + t + '</b><small>' + d + '</small>' + (st ? '<em>' + st + '</em>' : '') + '</span>' + IC.chev + '</button>';
      body = '<p class="phb-mh">اطلاعات پایه‌ای که همهٔ بخش‌های سامانه از آن استفاده می‌کنند؛ درست بودن این‌ها یعنی گزارش‌ها، اسناد و فهرست‌ها درست‌اند.</p><div class="phb-bg">'
        + card('data-pjopen="1"', '<path d="M4 20V8l8-4 8 4v12"/><path d="M9 20v-6h6v6"/>', 'اطلاعات پروژه', 'نام، کاربری، مرحله، موقعیت، کارفرما و مشاور', esc([pj.name, pj.status].filter(Boolean).join(' · ')))
        + card('data-phtool="sp"', '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>', 'طبقات، فضاها و واحدها', 'ساختار ساختمان، واحدها و مالکان', toFa(nF) + ' طبقه · ' + toFa(nU) + ' واحد')
        + card('data-cdxtab="loc"', '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', 'تطبیق محل‌های گزارش‌ها', 'هر محلی که در گزارش آمده به طبقه و فضای درست', nLoc == null ? '' : nLoc ? toFa(nLoc) + ' محل منتظر' : 'همه وصل‌اند ✓')
        + card('data-cdxtab="disc"', '<rect x="3" y="3" width="7" height="7" rx="2"/><circle cx="17.5" cy="6.5" r="3.5"/><path d="M6.5 14l3.5 6h-7z"/><rect x="14" y="14" width="7" height="7" rx="2"/>', 'رشته‌ها و تخصص‌ها', 'یک فهرست برای فعالیت‌ها، افراد، پیمانکاران و اسناد', toFa(nDisc) + ' رشته')
        + card('data-cdxtab="org"', '<rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-2h12v2"/>', 'ساختار تیم‌ها و سمت‌ها', 'واحدها، سرپرست، کارشناس و اجرایی', toFa(nPos) + ' سمت')
        + card('data-dcopen="1"', '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M9.5 13h5M9.5 17h3"/>', 'کدینگ اسناد', 'کد یکتای اسناد و نام فایل‌ها', '')
        + card('data-ptycol="1"', '<circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="9.5" r="1.4"/><circle cx="14.5" cy="8.8" r="1.4"/><circle cx="16" cy="13.5" r="1.4"/><path d="M12 20.5a2.5 2.5 0 0 1 0-5h1.5"/>', 'رنگ طرف‌ها', 'رنگ پیمانکار، کارفرما، مشاور، مالک و پرسنل در همهٔ سایت', '<span class="pty-dots">' + (window.ptyColors ? (function(){ const c = window.ptyColors(); return ['ctr', 'emp', 'cons', 'own', 'pm'].map(k => '<i style="background:' + esc(c[k]) + '"></i>').join(''); })() : '') + '</span>')
        + card('data-acrun="mods"', '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><path d="M15 17h4M17 15v4"/>', 'بخش‌های فعال پروژه', 'روشن یا خاموش کردن بخش‌ها برای همه', '')
        + '</div>';
    }
    else if(tab === 'org'){ body = window.tmHtml ? window.tmHtml() : ''; }
    else if(tab === 'xl'){ body = ctdXlHtml(ed, live.length); }
    else if(tab === 'disc'){ body = matchSub + gmHtml('disc'); }
    else if(tab === 'skill'){ body = matchSub + gmHtml('skill'); }
    else if(tab === 'ct'){ body = finSub + cctHtml(); }
    else{
      const q = String(ctdState.q || '').trim(), f = ctdState.f || 'all', ty = ctdState.ty || '';
      if(ty === 'staff'){ ctdState.ty = ''; }
      const list = ents.filter(e => {
        const I = e.inf;
        if(ty === 'hid'){ if(!e.hid) return false; }
        else if(ty === 'own'){ if(!e.own) return false; }
        else if(ty && ty !== 'staff' && e.ty !== ty) return false;
        if(f === 'ok' && I.score < 5) return false;
        if(f === 'part' && I.score === 5) return false;
        if(f === 'tel' && I.c.p && I.c.p.length) return false;
        if(f === 'ct' && I.nc) return false;
        if(q){ const hay = [e.canon, I.c.fn, I.c.ln, I.c.co, I.c.c, I.c.e, I.c.cn, I.c.d, I.skills.join(' '), I.c.a, (I.c.p || []).join(' '), ctrNamesOf(e.canon).join(' '), I.c.ct].filter(Boolean).join(' '); if(hay.indexOf(q) === -1 && toEn(hay).indexOf(toEn(q)) === -1) return false; }
        return true;
      }).sort(ctdState.sort === 'az' ? ((a, b) => a.canon.localeCompare(b.canon, 'fa')) : ctdState.sort === 'sc' ? ((a, b) => a.inf.score - b.inf.score) : ((a, b) => (b.n + b.docs + b.inf.nc * 3) - (a.n + a.docs + a.inf.nc * 3)));
      const lim = ctdState.lim || 60;
      /* ردیفی که نام شبیهِ تصمیم‌نگرفته دارد، برچسب «نام شبیه» می‌گیرد؛ کلیک = پیشنهادهای تطبیق */
      const dupOf = new Map(); (sug.pairs || []).forEach(pp => { try{ const a1 = normName(ctrCanon(pp.a.name)), b1 = normName(ctrCanon(pp.b.name)); if(!dupOf.has(a1)) dupOf.set(a1, pp.b.name); if(!dupOf.has(b1)) dupOf.set(b1, pp.a.name); }catch(er){} });
      const chip = (k, lb, n, c) => '<button type="button" class="phb-c' + ((ty || '') === k ? ' on' : '') + '" data-cdxty="' + k + '" style="--c:' + (c || '#5b6775') + '"><i></i>' + lb + '<u>' + toFa(n) + '</u></button>';
      const fchip = (k, lb, n) => '<button type="button" class="phb-f' + (f === k ? ' on' : '') + '" data-ctdf="' + k + '">' + lb + ' <u>' + toFa(n) + '</u></button>';
      const row = e => { const I = e.inf, ph = I.c.p && I.c.p[0], reps = (function(){ try{ return ctrRepsOf(I.c).filter(x => x.n); }catch(er){ return []; } })();
        return '<div class="phb-tr cdx-r' + (e.hid ? ' cdx-hid' : '') + (ctdState.selOn ? ' selm' + (ctdState.sel && ctdState.sel.has(e.canon) ? ' sel' : '') : '') + '" data-ctdo="' + esc(e.k) + '" data-ctdn="' + esc(e.canon) + '" role="button" tabindex="0">'
          + '<span class="phb-nm">' + (ctdState.selOn ? '<i class="phb-ck"></i>' : '') + ava(e.canon) + '<span><b>' + esc(e.canon) + '</b><small>' + esc(reps.length ? 'نماینده: ' + reps.slice(0, 2).map(x => x.n).join('، ') : (I.c.cn && ctrExK(I.c.cn) !== ctrExK(e.canon) ? I.c.cn : (ctrNamesOf(e.canon).length > 1 ? toFa(ctrNamesOf(e.canon).length) + ' املا' : ''))) + '</small>'
            + (canMatch && dupOf.has(e.k) ? '<button type="button" class="phb-dup" data-phdup="1" title="«' + esc(dupOf.get(e.k)) + '» شبیه این نام است؛ تصمیم بگیرید">نام شبیه: ' + esc(dupOf.get(e.k)) + '</button>' : '') + '</span></span>'
          + '<span data-l="نوع">' + tyChip(e.ty) + (e.own && e.ty !== 'own' ? tyChip('own') : '') + '</span>'
          + '<span data-l="رشته / تخصص" class="phb-sk">' + esc([I.c.d, I.skills.slice(0, 2).join('، ')].filter(Boolean).join(' · ') || '—') + '</span>'
          + '<span data-l="تماس">' + (ph ? '<a class="phb-tel" href="tel:' + esc(telOf(ph)) + '" dir="ltr">' + IC.tel + toFa(ph) + '</a>' : '<em class="phb-no">ثبت نشده</em>') + '</span>'
          + '<span data-l="قرارداد / ص.و">' + (I.nc || I.ns ? toFa(I.nc) + ' / ' + toFa(I.ns) : '—') + '</span>'
          + '<span data-l="پرونده">' + ring(I.score) + (I.miss.length && ed ? '<small class="phb-miss" title="' + esc('کم دارد: ' + I.miss.join('، ')) + '">' + esc(I.miss[0]) + (I.miss.length > 1 ? ' +' + toFa(I.miss.length - 1) : '') + '</small>' : '') + '</span>'
          + '<span class="phb-act">' + (e.hid ? '<button type="button" class="phb-b" data-cdxrestore="' + esc(e.canon) + '">بازگرداندن</button>' : '<button type="button" class="phb-ib" data-cdxprof="' + esc(e.canon) + '" title="کارت و گزارش‌ها">' + IC.prof + '</button>') + (ed ? '<i class="phb-go">' + IC.chev + '</i>' : '') + '</span></div>'; };
      body = '<div class="phb-tb"><label class="phb-q">' + DC_I.search + '<input type="search" id="ctdQ" placeholder="نام، املای دیگر، نماینده، قرارداد، تلفن یا تخصص…" value="' + esc(String(ctdState.q || '')) + '" autocomplete="off"></label>'
        + '<button type="button" class="phb-b" data-cdxsort="1" title="ترتیب">' + (ctdState.sort === 'az' ? 'الفبایی' : 'پرکارتر اول') + '</button>'
        + (ed && (function(){ try{ return localStorage.getItem('siteLogM.project.v1') && localStorage.getItem('siteLogM.project.v1') !== 'p1'; }catch(e){ return false; } })() ? '<button type="button" class="phb-b" data-ctdimp="1" title="فقط افرادی که انتخاب کنید به این پروژه می‌آیند">آوردن از پروژهٔ دیگر</button>' : '')
        /* ۸۷۱: شروع انتخاب گزینهٔ ⋯ است (data-mxsel)؛ «پایان» در خود نوار انتخاب */
        + (ed && !ctdState.selOn ? '<button type="button" class="phb-b" data-ctdsel="1" data-mxsel="1" data-mx="1" title="علامت زدن چند طرف برای کار گروهی">انتخاب چند مورد</button>' : '')
        + (ed ? '<input type="file" id="ctdFile" accept=".xlsx,.xls,.csv" hidden>' : '') + '</div>'
        + '<div class="phb-cs">' + chip('', 'همه', live.length) + CTR_TYPES.map(([k, lb]) => chip(k, lb, live.filter(e => k === 'own' ? e.own : e.ty === k).length, TYC[k])).join('') + (nHid && ed ? chip('hid', 'حذف‌شده', nHid, '#a33b3b') : '') + '</div>'
        + '<div class="phb-fs2">' + fchip('all', 'همه', live.length) + fchip('part', 'ناقص', cnt.part) + fchip('tel', 'بی‌تلفن', cnt.tel) + fchip('ct', 'بی‌قرارداد', cnt.ct) + fchip('ok', 'کامل', cnt.ok) + '<span class="phb-cnt">' + toFa(list.length) + ' پرونده</span></div>'
        + (ctdState.selOn ? (function(){ ctdState.sel = ctdState.sel || new Set(); ctdState.__vis = list.map(e => e.canon); const all = list.length && list.every(e => ctdState.sel.has(e.canon));
            return '<div class="cdx-selbar"><b><span data-ctdselcnt="1">' + toFa(ctdState.sel.size) + '</span> انتخاب‌شده</b>'
              + '<button type="button" class="mini" data-ctdselall="' + (all ? '0' : '1') + '">' + (all ? 'برداشتن همه' : 'انتخاب همه (' + toFa(list.length) + ')') + '</button>'
              + (ctdState.sel.size ? '<button type="button" class="mini" data-ctdselall="0">هیچ</button>' : '') + '<span></span>'
              + (ty === 'hid' ? '<button type="button" class="mini go" data-ctdbulk="back"' + (ctdState.sel.size ? '' : ' disabled') + '>بازگرداندن</button>'
                              : '<button type="button" class="mini danger" data-ctdbulk="del"' + (ctdState.sel.size ? '' : ' disabled') + '>حذف از پروژه</button>') + '<button type="button" class="mini" data-ctdsel="1">پایان</button></div>'; })() : '')
        + '<div class="phb-tbl"><div class="phb-th"><span>طرف</span><span>نوع</span><span>رشته / تخصص</span><span>تماس</span><span>قرارداد / ص.و</span><span>پرونده</span><span></span></div>'
        + (list.length ? list.slice(0, lim).map(row).join('')
          + (list.length > lim ? '<button type="button" class="phb-moreb" data-ctdmore="1">نمایش ' + toFa(Math.min(60, list.length - lim)) + ' پروندهٔ دیگر · از ' + toFa(list.length) + '</button>' : '')
          : '<div class="phb-empty">پرونده‌ای پیدا نشد.' + (ed && q ? ' <button type="button" class="phb-b pri" data-cdxnew="' + esc(q) + '">+ ثبت «' + esc(q) + '» به‌عنوان پروندهٔ تازه</button>' : '') + '</div>') + '</div>';
    }
    const html = '<div class="phb">' + head + '<div class="phb-g">' + nav + '<div class="phb-m" data-phsec="' + tab + '">' + body + '</div></div></div>';
    /* بخش «فضاها و واحدها» همان ماژول فضاهاست که داخل مرکز پرونده‌ها نشانده می‌شود؛ پیش از بازسازی به جای خودش برمی‌گردد */
    const spA = document.getElementById('spArea');
    if(spA){ if(!window.__spHome) window.__spHome = {p: spA.parentElement, n: spA.nextSibling};
      if(spA.closest('.phb')){ try{ window.__spHome.p.insertBefore(spA, window.__spHome.n && window.__spHome.n.parentElement === window.__spHome.p ? window.__spHome.n : null); }catch(e){ window.__spHome.p.appendChild(spA); } spA.hidden = true; } }
    boxes.forEach(b => uiPaint(b, html));
    if(tab === 'staff') boxes.forEach(b => { const h = b.querySelector('.phs'); if(h) phsFill(h); });
    if(tab === 'sp' && spA){ const hh = boxes[0].querySelector('.phb-sphost'); if(hh){ hh.appendChild(spA); spA.hidden = false; try{ spRender(); }catch(e){} } }
    /* گوشی: بخش باز در نوار لغزان دیده شود */
    try{ boxes.forEach(b => { const n = b.querySelector('.phb-n'), on = n && n.querySelector('button.on'); if(on && n.scrollWidth > n.clientWidth + 2){ const r = n.getBoundingClientRect(), o = on.getBoundingClientRect(); n.scrollLeft += (o.left + o.width / 2) - (r.left + r.width / 2); } }); }catch(e){}
    if(focusId) window.refocusQ(focusId);
  }
  /* پرش از نمای کلی به فهرست با فیلتر (نوع یا وضعیت پرونده) */
  document.addEventListener('click', e => {
    /* رشته‌های تکراری: یکی کردن (این بماند) یا «جدا هستند» */
    const dm = e.target.closest && e.target.closest('[data-discmerge], [data-discno]'); if(dm && dm.closest('#ctDir, .ctd-host')){ e.preventDefault(); e.stopImmediatePropagation(); dm.disabled = true;
      (async () => { try{ if(dm.dataset.discmerge){ await discRename(dm.dataset.discmerge, dm.dataset.to); }
          else{ const cur = String((window.pmRule ? window.pmRule('discNo', '') : '') || ''); await window.coRuleSet({discNo: cur.split(';').filter(Boolean).concat([dm.dataset.discno]).join(';')}); try{ window.__pmRules.discNo = cur ? cur + ';' + dm.dataset.discno : dm.dataset.discno; }catch(er){} try{ shrToast('جدا ماندند؛ دیگر پیشنهاد نمی‌شوند'); }catch(er){} } }
        catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } ctcRepaint(); })(); return; }
    const tl = e.target.closest && e.target.closest('[data-phtool]'); if(tl && tl.closest('#ctDir, .ctd-host')){ e.preventDefault(); e.stopImmediatePropagation(); const k = tl.dataset.phtool;
      try{ if(k === 'sp'){ switchTab('tasks'); window.wsSet('sp'); } else if(k === 'vnd'){ switchTab('tasks'); window.wsSet('vnd'); } else if(k === 'kpi') window.wsFire('fxgo', 'sc'); else if(k === 'chart') window.ogDeskOpen(); else if(k === 'disc') window.discOpen(); }catch(er){} return; }
    const g = e.target.closest && e.target.closest('[data-phgo], [data-phjump], [data-phdup]'); if(!g || !g.closest('#ctDir, .ctd-host')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if(g.dataset.phjump){ return; }
    if(g.dataset.phdup){ ctdState.tab = 'match'; try{ kxState.tab = 'sug'; kxState.open = ''; }catch(er){} ctcRepaint(); setTimeout(() => { }, 60); return; }
    const v = g.dataset.phgo;
    if(v === 'staff'){ ctdState.tab = 'staff'; }
    else if(v.indexOf('ty:') === 0){ ctdState.tab = 'list'; ctdState.ty = v.slice(3); ctdState.f = 'all'; }
    else if(v.indexOf('f:') === 0){ ctdState.tab = 'list'; ctdState.ty = ''; ctdState.f = v.slice(2); }
    ctdState.lim = 60; ctcRepaint(); try{ const m = document.querySelector('.phb-m'); if(m) m.scrollIntoView({block: 'nearest'}); }catch(er){}
  }, true);
  document.addEventListener('click', e => {
    const t = e.target;
    if(!t.closest || !t.closest('#ctDir, .ctd-host')) return;
    const tb = t.closest('[data-cdxtab]'); if(tb){ if(tb.closest('.phb-n') && ctdState.tab !== tb.dataset.cdxtab){ ctdState.ty = ''; ctdState.f = 'all'; ctdState.q = ''; ctdState.lim = 60; } ctdState.tab = tb.dataset.cdxtab; ctcRepaint(); return; }
    const ty = t.closest('[data-cdxty]'); if(ty){ ctdState.ty = ty.dataset.cdxty; ctdState.lim = 60; ctcRepaint(); return; }
    const f = t.closest('[data-ctdf]'); if(f){ ctdState.tab = 'list'; ctdState.f = ctdState.f === f.dataset.ctdf ? 'all' : f.dataset.ctdf; ctdState.lim = 60; ctcRepaint(); return; }
    if(t.closest('[data-cdxsort]')){ ctdState.sort = ctdState.sort === 'az' ? '' : 'az'; ctcRepaint(); return; }
    const nw = t.closest('[data-cdxnew]'); if(nw){ e.stopPropagation(); ctcNewOpen(nw.dataset.cdxnew === '1' ? '' : nw.dataset.cdxnew); return; }
    const pf = t.closest('[data-cdxprof]'); if(pf){ e.stopPropagation(); try{ openContractorProfile(pf.dataset.cdxprof); }catch(err){} return; }
    if(t.closest('a[href^="tel:"]')) return;
    if(t.closest('[data-cdxrestore]')) return;
    const o = t.closest('[data-ctdo]'); if(o){ if(o.closest('.cdx-hid')) return; if(!can('ctr.contact')){ try{ openContractorProfile(o.dataset.ctdn); }catch(err){} return; } ctcOpen(o.dataset.ctdn || o.dataset.ctdo); return; }
    if(t.closest('[data-ctdmore]')){ ctdState.lim = (ctdState.lim || 60) + 60; ctcRepaint(); return; }
  }, true);
  document.addEventListener('keydown', e => { if(e.key !== 'Enter') return; const o = e.target && e.target.closest && e.target.closest('.cdx-r'); if(o && e.target === o) o.click(); });
