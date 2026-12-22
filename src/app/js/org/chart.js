  /* ---- چارت سازمانی (گزارش) ---- */
  /* چارت سازمانی: درخت از بالا به پایین (پروژه ← طرف‌ها ← افراد به ترتیب سرپرستی)، با بزرگ‌نمایی،
     جمع کردن شاخه‌ها و نمای فهرستی برای صفحهٔ کوچک */
  function ogChartHtml(){
    if(og.ctx !== 'desk') og.edit = false;
    /* کسی که «از چارت برداشته شده» در نمای عادی نیست؛ در ویرایش کم‌رنگ می‌ماند تا بشود برگرداند */
    const P = ogPeople().filter(n => og.edit || !(og.per.get(nameKey(n)) || {}).hide), adm = (function(){ try{ return isAdminUser(); }catch(e){ return false; } })();
    if(!P.length) return '<div class="empty">فهرست افراد هنوز خوانده نشده است.</div>';
    if(!og.col) og.col = new Set();
    if(!og.view) og.view = (window.innerWidth || 1000) < 640 ? 'list' : 'chart';
    if(og.z == null) og.z = 1;
    const par = new Map(); P.forEach(n => par.set(n, ogParentOf(n, P)));
    /* حلقه در سرپرستی (الف زیر ب و ب زیر الف) کل شاخه را از چارت پاک می‌کرد؛ حلقه همان‌جا شکسته می‌شود */
    P.forEach(n => { let k = par.get(n), g = 0; const seen = new Set([nameKey(n)]); while(k && g++ < 50){ if(seen.has(nameKey(k))){ par.set(n, ''); break; } seen.add(nameKey(k)); k = par.get(P.find(x => nameKey(x) === nameKey(k)) || k); } });
    /* هم‌سطح‌ها به ترتیبِ سمت (از «دسترسی‌ها ← سمت‌ها») و بعد نام */
    const byOrd = (a, b) => (ogOrd(ogPos(ogRoleOf(a))) - ogOrd(ogPos(ogRoleOf(b)))) || String(a).localeCompare(String(b), 'fa');
    /* هر نفر فقط یک جا: زیر بالادستش (حتی اگر بالادست در گروه دیگری باشد)؛ رأس گروه فقط کسی است که بالادست ندارد */
    const kids = n => P.filter(x => par.get(x) && nameKey(par.get(x)) === nameKey(n)).sort(byOrd);
    void 0;
    const flTx = I => I.fl.length ? I.fl.map(k => { const f = spFloors().find(z => z.key === k); return f ? f.label.replace(/^طبقهٔ\s*/, '') : k; }).join('، ') : '';
    const cnt = n => { let c = 0; kids(n).forEach(k => { c += 1 + cnt(k); }); return c; };
    let pj = {}; try{ pj = pjCur() || {}; }catch(e){}
    const noPos = P.filter(n => !ogRoleOf(n)).length;
    const hrOf = n => { try{ return ctrContactOf(n) || null; }catch(e){ return null; } };
    /* طرف‌های بیرونی (کارفرما، مشاور، مالک) که کاربر سامانه نیستند: از پرونده‌ها و اطلاعات پروژه، با افرادشان و سمت هر نفر */
    const EXT = new Map(); { const seen = new Set(), uk = new Set(P.map(nameKey));
      const addP = (nm, t) => { nm = String(nm || '').trim(); if(!nm || ['emp', 'cons', 'own'].indexOf(t) === -1) return; const c = hrOf(nm);
        const k = normName((c && c.name) || nm); if(seen.has(k) || uk.has(nameKey(nm))) return; seen.add(k);
        const ppl = (Array.isArray(c && c.r) ? c.r : []).filter(x => x && x.n && !uk.has(nameKey(x.n))).map(x => ({n: x.n, r: x.r || ''}));
        const t2 = t === 'cons' && c && (c.un === 'emp' || c.un === 'pm') ? c.un : t;
        const ro = (c && c.ro) || '';
        const d = t === 'cons' ? (ro || ('مشاور' + ((c && c.d) ? ' ' + c.d : ''))) : t === 'emp' ? (ro || (c && c.em ? 'کارفرما' : 'تیم کارفرما')) : (ro || (c && c.d) || '');
        if(!EXT.has(t2)) EXT.set(t2, []); EXT.get(t2).push({n: (c && c.name) || nm, d, ppl, em: t === 'emp' && !!(c && c.em), t}); };
      try{ (window.pjPartyPeople ? pjPartyPeople() : []).forEach(o => addP(o.n, o.t)); }catch(e){}
      try{ ctrContacts.forEach(c => { if(c && c.name) addP(c.name, c.t); }); }catch(e){} }
    /* مشاور: زیر بخشی که در سمت یا پرونده‌اش آمده (کارفرما یا مدیریت پیمان) */
    const dsd = n => { const I = ogPersonInfo(n); if(I.side !== 'cons') return I.side; const c = hrOf(n); return I.under || (c && (c.un === 'emp' || c.un === 'pm') ? c.un : '') || 'cons'; };
    const isOwnerUser = n => { const c = hrOf(n); return dsd(n) === 'emp' && !!(c && c.em); };
    const S = OG_SIDES.map(([k, t]) => ({k, t, all: P.filter(n => dsd(n) === k), roots: P.filter(n => dsd(n) === k && !par.get(n)).sort(byOrd), ext: EXT.get(k) || []}))
      .filter(x => x.all.length || x.ext.length);
    const extN = x => x.ext.reduce((t, e) => t + 1 + e.ppl.length, 0);
    const SG = k => S.find(x => x.k === k);
    /* کارفرمایان (صاحب‌کار) کنار هم در یک قاب؛ تیم کارفرما و تیم مدیریت پیمان زیرشان */
    const E = SG('emp'), PM = SG('pm');
    const owners = E ? E.ext.filter(e => e.em).map(e => ({n: e.n, d: e.d, ext: true})).concat(E.roots.filter(isOwnerUser).map(n => ({n, d: ogRoleOf(n) || 'کارفرما'}))) : [];
    const empTeamExt = E ? E.ext.filter(e => !e.em) : [], empTeamRoots = E ? E.roots.filter(n => !isOwnerUser(n)) : [];
    const ownerKids = E ? E.roots.filter(isOwnerUser).reduce((a, n) => a.concat(kids(n)), []) : [];
    
    let body = '';
    /* گره‌های آزاد و اصلاح طرف‌های بیرونی */
    const OV = k => og.nodes.get('o:' + k) || {};
    const xKids = key => Array.from(og.nodes.entries()).filter(([id, x]) => id.indexOf('o:') !== 0 && id.indexOf('gp:') !== 0 && id.indexOf('cfg:') !== 0 && x.up === key).sort((a, b) => (+(a[1].o || 0) - +(b[1].o || 0)) || String(a[0]).localeCompare(String(b[0])));
    const addB = key => og.edit ? '<button type="button" class="ogc-add" data-ogadd="' + esc(key) + '" title="افزودن زیرمجموعه" aria-label="افزودن زیرمجموعه">+</button>' : '';
    /* گروهی که داخل گروه دیگر گذاشته شده: دکمهٔ «بیرون» (کشیدن به نوار سطح اول هم کار می‌کند) */
    const outB = k => og.edit && (og.nodes.get('gp:' + k) || {}).up && (og.nodes.get('gp:' + k) || {}).up !== 'g:emp' ? '<button type="button" class="ogc-out" data-oggout="' + esc(k) + '" title="بیرون آوردن از گروه بالادست">↥ بیرون</button>' : '';
    const kup = n => { const u = (og.per.get(nameKey(n)) || {}).up || ''; return /^[exg]:/.test(u) ? u : ''; };
    let cardFn = null;
    const EXTALL = new Map(); EXT.forEach((arr, t) => arr.forEach(e => { EXTALL.set(normName(e.n), {n: e.n, d: e.d, sc: OG_SC[t] || OG_SC.emp}); (e.ppl || []).forEach(q => EXTALL.set(normName(q.n), {n: q.n, d: q.r || '', sc: OG_SC[t] || OG_SC.emp})); }));
    let grpMoved = () => '';
    const moved = (key, sc) => grpMoved(key) + (cardFn ? P.filter(n => kup(n) === key).map(n => cardFn(n, 1)).join('') : '')
      + Array.from(EXTALL.entries()).filter(([k]) => OV(k).up === key).map(([k, e]) => extLi({n: e.n, d: e.d, ppl: []}, e.sc || sc, '', true)).join('');
    const xLis = (key, sc, d) => (d || 0) > 10 ? '' : moved(key, sc) + xKids(key).reverse().map(([id, x]) => { const c2 = x.sd ? OG_SC[x.sd] : sc;
      /* تیم/رشته: سرفصل (مثل قاب گروه) نه کارت شخص */
      if(x.team){ const inn = xLis('x:' + id, c2, (d || 0) + 1), nIn = (inn.match(/class="ogc-n/g) || []).length;
        return '<li><div class="ogc-g sm ogc-team" data-ogx="' + esc(id) + '" data-ogk="x:' + esc(id) + '" style="--sc:' + c2 + '"><b>' + esc(x.disc || x.n || '—') + '</b><small>' + (nIn ? toFa(nIn) + ' نفر' : 'رشته') + '</small>' + addB('x:' + id) + '</div>' + (inn ? '<ul>' + inn + '</ul>' : '') + '</li>'; }
      return '<li><div class="ogc-n x" data-ogx="' + esc(id) + '" data-ogk="x:' + esc(id) + '" style="--sc:' + c2 + '">' + avatarHtml(x.n || '؟', '', true) + '<b>' + esc(x.n || '—') + '</b><small>' + esc(x.r || '') + '</small>' + addB('x:' + id) + '</div>'
        + (function(){ const inn = xLis('x:' + id, c2, (d || 0) + 1); return inn ? '<ul>' + inn + '</ul>' : ''; })() + '</li>'; }).join('');
    const ul = (inner, key, sc) => { const xs = xLis(key, sc); return (inner || xs) ? '<ul>' + xs + (inner || '') + '</ul>' : ''; };
    const extLi = (e, sc, cls, here) => { const k = normName(e.n), ov = OV(k); if(ov.hide && !og.edit) return ''; if(ov.up && !here) return '';
      return '<li><div class="ogc-n ext' + (ov.hide ? ' og-hid' : '') + '" data-ogk="e:' + esc(k) + '" style="--sc:' + sc + '" ' + (og.edit ? 'data-ogext="' + esc(e.n) + '"' : 'data-hrprof="' + esc(e.n) + '"') + '>' + avatarHtml(e.n, '', true) + '<b>' + esc(e.n) + '</b><small>' + esc(ov.d || e.d || '') + '</small>' + addB('e:' + k) + '</div>'
      + ul((e.ppl || []).slice().reverse().map(q => { const k2 = normName(q.n), o2 = OV(k2); if(o2.hide && !og.edit) return ''; if(o2.up) return '';
          return '<li><div class="ogc-n ext' + (o2.hide ? ' og-hid' : '') + '" data-ogk="e:' + esc(k2) + '" style="--sc:' + sc + '"' + (og.edit ? ' data-ogext="' + esc(q.n) + '"' : '') + '>' + avatarHtml(q.n, '', true) + '<b>' + esc(q.n) + '</b><small>' + esc(o2.d || q.r || '—') + '</small>' + addB('e:' + k2) + '</div>' + ul('', 'e:' + k2, sc) + '</li>'; }).join(''), 'e:' + k, sc) + '</li>'; };
    if(og.view === 'chart'){
      /* رنگ کارت = رنگ تیمی که کارت در آن نشسته (بالاترین بالادست)، نه طرفِ سمت خود شخص؛ زیردست آبی زیر مدیر سبز دیگر دیده نمی‌شود */
      const topSd = n => { let k = n, g = 0; while(par.get(k) && g++ < 40){ const u = P.find(x => nameKey(x) === nameKey(par.get(k))); if(!u) break; k = u; } return dsd(k); };
      const card = (n, d) => { const I = ogPersonInfo(n), K = d < 8 ? kids(n) : [], shut = og.col.has(nameKey(n)), fl = flTx(I);
        return '<li><div class="ogc-n' + ((og.per.get(nameKey(n)) || {}).hide ? ' og-hid' : '') + '" data-ogn="' + esc(n) + '" data-ogk="p:' + esc(nameKey(n)) + '" style="--sc:' + (OG_SC[topSd(n)] || OG_SC[I.side] || '#777') + '">'
          + avatarHtml(n, '', true) + '<b>' + esc(n) + '</b><small>' + esc(I.rl || 'بدون سمت') + '</small>' + (fl ? '<em>طبقه ' + esc(fl) + '</em>' : '')
          + (function(){ const lv = ogLvOf(n), O = ogOvOf(n); return ((og.edit || lv.set) && lv.t ? '<em class="ogc-lvb l' + lv.i + (lv.set ? '' : ' auto') + '" title="سطح سازمانی' + (lv.set ? '' : ' (خودکار از جایگاه)') + '">' + esc(lv.t) + '</em>' : '')
            + (O.length ? '<em class="ogc-ovb" title="ناظر (نظارت کارکردی): ' + esc(O.map(ogNameOfKey).join('، ')) + '">ناظر: ' + esc(ogNameOfKey(O[0])) + (O.length > 1 ? ' +' + toFa(O.length - 1) : '') + '</em>' : ''); })()
          + (K.length ? '<button type="button" class="ogc-tg' + (shut ? ' shut' : '') + '" data-ogtg="' + esc(n) + '" aria-label="' + (shut ? 'باز کردن' : 'جمع کردن') + ' زیرمجموعه">' + (shut ? '+' + toFa(cnt(n)) : '−') + '</button>' : '')
          + addB('p:' + nameKey(n)) + (og.edit ? '<button type="button" class="ogc-ed" data-ogpedit="1" title="ویرایش سمت، تیم و جایگاه">✎</button>' : '') + '</div>' + ul(K.length && !shut ? K.slice().reverse().map(k => card(k, d + 1)).join('') : '', 'p:' + nameKey(n), OG_SC[dsd(n)] || '#777') + '</li>'; };
      cardFn = card;
      
      /* تیم مدیریت پیمان: قابی که مدیریت پروژه و زیرمجموعه‌اش داخل آن است (نه گرهی بالای آن) */
      
      /* سرفصل خودکار رشته‌ها: کسانی که سمتشان یک رشته است (مدیر طراحی سازه، طراح معماری…) و زیر سرفصل دستی نیستند، زیر سرفصل رشتهٔ خودشان */
      /* رشته از روی سمت: همهٔ رشته‌های کاتالوگ (بلندترها اول تا «تأسیسات مکانیکی» بر «تأسیسات» مقدم باشد) + چند نام کوتاه رایج */
      const DISC_AUTO = (function(){ const L = []; try{ window.discCatalog().forEach(([m, s]) => { L.push(m); s.forEach(x => L.push(x)); }); }catch(e){} ['تأسیسات', 'مکانیک', 'برق', 'منظر', 'ترافیک', 'حریق', 'BIM'].forEach(x => { if(L.indexOf(x) === -1) L.push(x); }); return L.sort((a, b) => b.length - a.length); })();
      const discOf = n => { const r = String(ogRoleOf(n) || ''); return DISC_AUTO.find(d => r.indexOf(d) !== -1) || ''; };
      const sideInner = x => { const R = x.roots.filter(n => !kup(n)), G = new Map(), plain = [];
        R.forEach(n => { const d = discOf(n); if(d){ if(!G.has(d)) G.set(d, []); G.get(d).push(n); } else plain.push(n); });
        const heads = Array.from(G.entries()).map(([d, L]) => '<li><div class="ogc-g sm ogc-team ogc-auto" data-ogk="a:' + x.k + ':' + esc(d) + '" data-ogan="' + esc(L.join('|')) + '" style="--sc:' + OG_SC[x.k] + '" title="سرفصل خودکار از روی سمت افراد؛ با کشیدن جابه‌جا می‌شود"><b>' + esc(d) + '</b><small>' + toFa(L.length) + ' نفر</small></div><ul>' + L.slice().reverse().map(n => card(n, 1)).join('') + '</ul></li>').reverse().join('');
        return x.ext.slice().reverse().map(e => extLi(e, OG_SC[x.k])).join('') + heads + plain.slice().reverse().map(n => card(n, 0)).join(''); };
      /* طرح نواری: هر طرف یک نوار جدا با عنوان خودش (کارفرما، تیم مدیریت پیمان، طراح و مشاور، مالک، پیمانکاران)؛
         درخت هر طرف داخل نوار خودش. کارفرمایان اصلی ردیف بالای نوار کارفرما و نیروی هر کدام زیر خودش. */
      const rev = a => a.slice().reverse();
      
      const sub = (k, t, inner) => inner ? '<li><div class="ogc-g sm" style="--sc:' + OG_SC[k] + '"><b>' + esc(t) + '</b></div><ul>' + inner + '</ul></li>' : '';
      /* طرح درختی (به‌جای نوارهای زیر هم): کارفرما بالا — کارفرمایان و تیم کارفرما در یک قاب —
         و زیرش، کنار هم: تیم مدیریت پیمان (همیشه زیر نظر کارفرما)، طراح و مشاور، مالک، پیمانکاران و بقیهٔ طرف‌ها؛ هر طرف قاب خودش */
      const frDiv = (k, t, inner, n, cls) => { const u2 = ul(inner, 'g:' + k, OG_SC[k] || '#777');
        t = ogGT(k, t); const gh = k !== 'emp' && ogGHid(k); if(gh && !og.edit) return ''; if(gh) cls = (cls ? cls + ' ' : '') + 'og-hid';
        if(!u2 && !og.edit) return '';
        return '<div class="ogc-fr' + (cls ? ' ' + cls : '') + (u2 ? '' : ' ogc-fr-e') + '" data-ogk="g:' + k + '" style="--sc:' + (OG_SC[k] || '#777') + '"><span class="ogc-frl"><b>' + esc(t) + '</b>' + (n ? '<small>' + toFa(n) + ' نفر</small>' : '') + addB('g:' + k) + outB(k) + (og.edit && k !== 'emp' ? '<button type="button" class="ogc-mvb" data-ogmv="g:' + k + '" title="انتقال این گروه به جای دیگر" aria-label="انتقال گروه">⇄</button>' : '') + '</span>'
          + (u2 ? u2.replace(/^<ul>/, '<ul class="ogc-fru">') : '') + '</div>'; };
      /* هر گروه اصلی می‌تواند زیر گروه، شخص یا طرف دیگری برود (og.nodes «gp:کلید» → up)؛ پیش‌فرض: شاخهٔ زیر کارفرما */
      /* پیش‌فرض تیم مدیریت پیمان مستقیم زیر سرِ کارفرمایان (نماینده/مدیرعامل/رئیس، وگرنه نخستین کارفرما)؛ جابه‌جایی دستی (gp:pm) مقدم است */
      const ownHead = owners.length ? 'e:' + normName((owners.find(o => /رئیس|مدیرعامل|نماینده|سرپرست/.test(String(OV(normName(o.n)).d || o.d || ''))) || owners[0]).n)
        : empTeamExt.length ? 'e:' + normName((empTeamExt.find(e => /رئیس|مدیرعامل|نماینده|سرپرست/.test(String(OV(normName(e.n)).d || e.d || ''))) || empTeamExt[0]).n)
        : empTeamRoots.length ? 'p:' + nameKey(empTeamRoots[0]) : '';
      const ownerAt = (function(){ try{ return String((pjCur() || {}).ownerAt || ''); }catch(e){ return ''; } })();
      const GF = new Map(), gpUp = k => { const g0 = og.nodes.get('gp:' + k); if(k === 'pm' && ownHead && !(g0 && g0.up)) return ownHead;
        /* جایگاه مالک از «اطلاعات پروژه»؛ جابه‌جایی دستی در چارت مقدم است */
        if(k === 'own' && !(g0 && g0.up)){ if(/مدیریت/.test(ownerAt)) return 'g:pm'; if(/مشاور/.test(ownerAt)) return 'g:cons'; } const u = (g0 || {}).up || ''; return u === 'g:emp' || u === 'g:root' ? '' : u; };
      const branches = [];
      const addG = (k, mk) => { GF.set(k, mk); };
      /* تیم مدیریت پیمان */
      addG('pm', () => frDiv('pm', 'تیم مدیریت پیمان', PM ? sideInner(PM) : '', PM ? PM.all.length + extN(PM) : 0));
      /* طراح و مشاور: دسته‌بندی بر اساس عنوان هر طرف (طراح، ناظر، مشاور…) */
      { const C = SG('cons'); let inner = '';
        if(C){ const byD = new Map(); C.ext.forEach(e => { const d = String(OV(normName(e.n)).d || e.d || 'مشاور').trim(); const key = /طراح/.test(d) ? 'طراح' : /ناظر|نظارت/.test(d) ? 'ناظر و نظارت' : 'مشاور'; if(!byD.has(key)) byD.set(key, []); byD.get(key).push(e); });
          inner = Array.from(byD.entries()).map(([d, arr]) => byD.size > 1 ? sub('cons', d, rev(arr).map(e => extLi(e, OG_SC.cons)).join('')) : rev(arr).map(e => extLi(e, OG_SC.cons)).join('')).join('')
            + rev(C.roots.filter(n => !kup(n))).map(n => card(n, 0)).join(''); }
        addG('cons', () => frDiv('cons', 'طراح و مشاور', inner, C ? C.all.length + extN(C) : 0)); }
      /* مالک، پیمانکاران و هر طرف دیگر */
      S.filter(x => ['emp', 'pm', 'cons'].indexOf(x.k) === -1).forEach(x => addG(x.k, () => frDiv(x.k, x.t, sideInner(x), x.all.length + extN(x))));
      if(og.edit) OG_SIDES.filter(([k]) => ['emp', 'pm', 'cons'].indexOf(k) === -1 && !SG(k)).forEach(([k, t]) => addG(k, () => frDiv(k, t, '', 0)));
      /* گروهی که زیر کلید دیگری رفته، همان‌جا (داخل همان قاب یا زیر همان کارت) کشیده می‌شود */
      const gDone = new Set();
      grpMoved = key => Array.from(GF.keys()).filter(k => gpUp(k) === key && !gDone.has(k)).map(k => { gDone.add(k); const f = GF.get(k)(); return f ? '<li>' + f + '</li>' : ''; }).join('');
      const brUl0 = () => { Array.from(GF.keys()).forEach(k => { if(!gpUp(k)){ gDone.add(k); const f = GF.get(k)(); if(f) branches.push(f); } }); return branches.length ? '<ul>' + rev(branches).map(f => '<li>' + f + '</li>').join('') + '</ul>' : ''; };
      /* کارفرما */
      let top = '';
      if(E || og.edit){
        const ownLis = owners.map(o => { const k2 = normName(o.n), sc = OG_SC.emp;
          return '<li><div class="ogc-n own" data-ogk="e:' + esc(k2) + '"' + (o.ext ? (og.edit ? ' data-ogext="' + esc(o.n) + '"' : ' data-hrprof="' + esc(o.n) + '"') : '') + ' style="--sc:' + sc + '">' + avatarHtml(o.n, '', true) + '<b>' + esc(o.n) + '</b><small>' + esc(OV(k2).d || o.d || 'کارفرما') + '</small>' + addB('e:' + k2) + '</div>'
            + ul(o.ext ? '' : rev(kids(o.n)).map(n => card(n, 1)).join(''), 'e:' + k2, sc) + '</li>'; }).join('');
        const team = rev(empTeamExt).map(e => extLi(e, OG_SC.emp)).join('') + rev(empTeamRoots.filter(n => !isOwnerUser(n) && !kup(n))).map(n => card(n, 0)).join('');
        const inner = (owners.length ? sub('emp', 'کارفرمایان', ownLis) : '') + (team ? (owners.length ? sub('emp', 'تیم کارفرما', team) : team) : '');
        const f = frDiv('emp', 'کارفرما', inner, E ? E.all.length + extN(E) : 0, 'ogc-fr-emp');
        const brUl = brUl0();
        top = f ? '<li>' + f + brUl + '</li>' : brUl.replace(/^<ul>|<\/ul>$/g, '');
      }else top = brUl0().replace(/^<ul>|<\/ul>$/g, '');
      /* گروهی که مقصدش دیگر در چارت نیست: سر جای پیش‌فرض */
      { const lost = Array.from(GF.keys()).filter(k => !gDone.has(k)); if(lost.length) top += lost.map(k => { const f = GF.get(k)(); return f ? '<li>' + f + '</li>' : ''; }).join(''); }
      body = '<div class="ogc ogc-tree2"><div class="ogc-z" style="zoom:' + og.z + '">'
        + '<ul class="ogc-t"><li><div class="ogc-root" data-ogroot="1" data-ogk="g:root">' + pjCoverHtml(pj, 'ogc-rc') + '<b>' + esc(pj.name || 'پروژه') + '</b><small>' + toFa(P.length) + ' نفر · ' + toFa(S.length) + ' طرف</small>' + addB('g:root') + '</div>'
        + '<ul>' + xLis('g:root', '#555') + top + '</ul></li></ul>'
        + '</div></div>';
    }else{
      const node = (n, d) => { const I = ogPersonInfo(n), K = d < 8 ? kids(n) : [], shut = og.col.has(nameKey(n)), fl = flTx(I);
        return '<li><div class="ogl-n" style="--sc:' + (OG_SC[dsd(n)] || '#777') + '">' + avatarHtml(n, '', true) + '<span class="ogl-tx"><b>' + esc(n) + '</b><small>' + esc(I.rl || 'بدون سمت') + (fl ? ' · طبقه ' + esc(fl) : '') + '</small></span>'
          + (K.length ? '<button type="button" class="ogc-tg' + (shut ? ' shut' : '') + '" data-ogtg="' + esc(n) + '">' + (shut ? '+' + toFa(cnt(n)) : '−') + '</button>' : '') + '</div>'
          + (K.length && !shut ? '<ul>' + K.map(k => node(k, d + 1)).join('') + '</ul>' : '') + '</li>'; };
      const extL = (e, sc) => '<li><div class="ogl-n ext" style="--sc:' + sc + '" data-hrprof="' + esc(e.n) + '">' + avatarHtml(e.n, '', true) + '<span class="ogl-tx"><b>' + esc(e.n) + '</b><small>' + esc(e.d || '') + '</small></span></div>'
          + (e.ppl && e.ppl.length ? '<ul>' + e.ppl.map(q => '<li><div class="ogl-n ext" style="--sc:' + sc + '">' + avatarHtml(q.n, '', true) + '<span class="ogl-tx"><b>' + esc(q.n) + '</b><small>' + esc(q.r || '—') + '</small></span></div></li>').join('') + '</ul>' : '') + '</li>';
      const sec = (x, title, inner, cls) => '<section class="ogl-s' + (cls ? ' ' + cls : '') + '" style="--sc:' + OG_SC[x.k] + '"><div class="ogl-h"><i></i><b>' + esc(title) + '</b><span>' + toFa(x.all.length + extN(x)) + ' نفر</span></div><ul class="ogl-t">' + inner + '</ul></section>';
      let out = '';
      if(E || PM){
        const own = owners.length ? '<div class="ogl-own">' + owners.map(o => '<span class="ogc-o"' + (o.ext ? ' data-hrprof="' + esc(o.n) + '"' : '') + '>' + avatarHtml(o.n, '', true) + '<b>' + esc(o.n) + '</b><small>' + esc(o.d || 'کارفرما') + '</small></span>').join('') + '</div>' : '';
        if(E) out += '<section class="ogl-s" style="--sc:' + OG_SC.emp + '"><div class="ogl-h"><i></i><b>کارفرما</b><span>' + toFa(E.all.length + extN(E)) + ' نفر</span></div>' + own
          + '<ul class="ogl-t">' + empTeamRoots.map(n => node(n, 0)).join('') + ownerKids.map(n => node(n, 1)).join('') + empTeamExt.map(e => extL(e, OG_SC.emp)).join('') + '</ul></section>';
        if(PM) out += sec(PM, 'تیم مدیریت پیمان · از تیم کارفرما', PM.roots.map(n => node(n, 0)).join('') + PM.ext.map(e => extL(e, OG_SC.pm)).join(''), E ? 'sub' : '');
      }
      S.filter(x => x.k !== 'emp' && x.k !== 'pm').forEach(x => { out += sec(x, x.t, x.roots.map(n => node(n, 0)).join('') + x.ext.map(e => extL(e, OG_SC[x.k])).join('')); });
      body = '<div class="ogl">' + out + '</div>';
    }
    return '<div class="og og2' + (og.fs ? ' og-fs' : '') + (og.edit ? ' og-edit' : '') + '"><div class="ogc-hd"><div class="ogc-ht"><b>چارت سازمانی</b><small>' + toFa(P.length) + ' نفر در ' + toFa(S.length) + ' طرف' + (noPos ? ' · ' + toFa(noPos) + ' نفر بدون سمت' : '') + '</small></div>'
      + '<div class="ogc-tools"><span class="ogc-seg"><button type="button" data-ogview="chart" class="' + (og.view === 'chart' ? 'on' : '') + '">چارت</button><button type="button" data-ogview="list" class="' + (og.view === 'list' ? 'on' : '') + '">فهرست</button></span>'
      + (og.view === 'chart' ? '<span class="ogc-zm"><button type="button" data-ogz="-1" aria-label="کوچک‌تر">−</button><i>' + toFa(Math.round(og.z * 100)) + '٪</i><button type="button" data-ogz="1" aria-label="بزرگ‌تر">+</button></span>' : '')
      + (og.ctx === 'desk' && og.view === 'chart' ? '<button type="button" class="ogc-pr' + (og.edit ? ' on' : '') + '" data-ogedit="1">' + (og.edit ? 'پایان ویرایش' : 'ویرایش چارت') + '</button>'
          + '<label class="ogc-setup" title="اعضای بی‌جایگاه در خانه کارت «جایگاه شما در چارت» را می‌بینند و درخواست می‌دهند"><input type="checkbox" data-ogsetup="1"' + (ogSetupOn() ? ' checked' : '') + '> شروع پروژه: اعضا جایگاه انتخاب کنند</label>' : '')
      + (og.edit ? '<button type="button" class="ogc-pr ogc-save" data-ogdsave="1"' + (og.draft.size ? '' : ' hidden') + '>ذخیرهٔ چارت <u>' + toFa(og.draft.size) + '</u></button><button type="button" class="ogc-pr" data-ogddisc="1"' + (og.draft.size ? '' : ' hidden') + '>انصراف از تغییرها</button>' : '')
      + (og.edit && ogCanEdit() ? '<button type="button" class="ogc-pr" data-oggrp="1">گروه‌های چارت</button><button type="button" class="ogc-pr" data-oglvs="1">سطوح و آزادی عمل</button>' : '')
      + '<button type="button" class="ogc-pr" data-ogfs="1">' + (og.fs ? 'خروج از تمام‌صفحه' : 'تمام‌صفحه') + '</button>'
      + '<button type="button" class="ogc-pr" data-ogprint="1">چاپ / PDF</button></div></div>'
      + (og.edit ? '<div class="ogc-edh">«+» روی هر کارت یا قاب، زیرمجموعهٔ تازه می‌سازد (نیروی هر کارفرما، مشاور، ناظر یا هر واحد)؛ یک نفر می‌تواند چند جای چارت بیاید. با زدن هر کارت، همان کارت ویرایش می‌شود. برای تعیین سرپرست کاربران، کارتشان را بکشید و روی سرپرست رها کنید.</div>' : '')
      + (og.ctx === 'desk' && window.ogReqListHtml ? ogReqListHtml() + (window.onbPropHtml ? onbPropHtml() : '') : '')
      + (og.ctx !== 'desk' && ogCanEdit() ? '<div class="ogc-deskh">ویرایش چارت، جایگاه افراد و تأییدها در <button type="button" data-ogdesk="1">میز کار ← چارت سازمانی</button></div>' : '')
      + '<div class="ogc-lg">' + S.map(x => '<span style="--sc:' + OG_SC[x.k] + '"><i></i>' + esc(x.t) + '</span>').join('') + (adm ? '<small>ترتیب سمت‌ها، سرپرست و طبقات هر نفر در «کاربران و دسترسی ← دسترسی‌ها ← سمت‌ها» تعیین می‌شود</small>' : '') + '</div>'
      + (og.edit ? '<div class="ogc-rootdrop" data-ogk="g:root">برای بیرون آوردن یک گروه یا کارت از زیر گروه دیگر، آن را این‌جا رها کنید (سطح اول)</div>' : '')
      + body + '</div>';
  }
  function ogRepaintChart(){ const dk = document.getElementById('ogDeskBody'); if(dk && dk.isConnected){ const c = dk.querySelector('.ogc'), sl = c ? c.scrollLeft : 0, st = c ? c.scrollTop : 0; og.ctx = 'desk'; dk.innerHTML = ogChartHtml(); const c2 = dk.querySelector('.ogc'); if(c2){ c2.scrollLeft = sl; c2.scrollTop = st; } return; }
    const v = document.getElementById('reportView'); if(v && v.querySelector('.og')){ const c = v.querySelector('.ogc'), sl = c ? c.scrollLeft : 0, st = c ? c.scrollTop : 0; v.innerHTML = ogChartHtml(); const c2 = v.querySelector('.ogc'); if(c2){ c2.scrollLeft = sl; c2.scrollTop = st; } } }
  document.addEventListener('click', e => {
    const t = e.target; if(!t.closest || !t.closest('.og2')) return;
    const tg = t.closest('[data-ogtg]'); if(tg){ e.preventDefault(); e.stopPropagation(); const k = nameKey(tg.dataset.ogtg); if(og.col.has(k)) og.col.delete(k); else og.col.add(k); ogRepaintChart(); return; }
    const vw = t.closest('[data-ogview]'); if(vw){ og.view = vw.dataset.ogview; ogRepaintChart(); ogCenter(); return; }
    const z = t.closest('[data-ogz]'); if(z){ og.zUser = true; og.z = Math.max(.4, Math.min(1.6, Math.round((og.z + (+z.dataset.ogz) * .1) * 10) / 10)); ogRepaintChart(); return; }
    if(t.closest('[data-ogedit]')){ e.preventDefault(); e.stopPropagation(); og.edit = !og.edit; og.ed = ''; ogRepaintChart(); return; }
    if(t.closest('[data-oggrp]')){ e.preventDefault(); e.stopPropagation(); window.ogGroupsOpen(); return; }
    if(t.closest('[data-oglvs]')){ e.preventDefault(); e.stopPropagation(); window.ogLevelsOpen(); return; }
    if(t.closest('[data-ogfs]')){ e.preventDefault(); e.stopPropagation(); og.fs = !og.fs; og.zUser = false; document.body.classList.toggle('og-fs-on', og.fs); ogRepaintChart(); ogCenter(); return; }
    if(og.edit && !t.closest('.ogc-pop') && ogTeamLead()){
      const ae = t.closest('[data-ogadd]'), ce = ae ? null : t.closest('[data-ogx], [data-ogext], .ogc-n[data-ogn]');
      const lk = ae ? ae.dataset.ogadd : (ce ? (ce.dataset.ogk || '') : '');
      if((ae || ce) && !ogInMine(lk, !!ae)){ e.preventDefault(); e.stopPropagation(); try{ shrToast('فقط تیم زیر خودتان را می‌توانید تغییر دهید'); }catch(er){} return; }
    }
    if(og.edit && !t.closest('.ogc-pop')){
      const ad = t.closest('[data-ogadd]'); if(ad){ e.preventDefault(); e.stopPropagation(); ogXPop(ad.closest('.ogc-n, .ogc-g, .ogc-own, .ogc-root, .ogc-o') || ad, {up: ad.dataset.ogadd}); return; }
      const xn = t.closest('[data-ogx]'); if(xn && !t.closest('button')){ e.preventDefault(); e.stopPropagation(); ogXPop(xn, {id: xn.dataset.ogx}); return; }
      const en = t.closest('[data-ogext]'); if(en && !t.closest('button')){ e.preventDefault(); e.stopPropagation(); ogXPop(en, {ext: en.dataset.ogext}); return; }
    }
    /* حالت ویرایش: زدن کارت ← فرم همان نفر کنار کارت */
    if(og.edit && !t.closest('.ogc-pop') && !t.closest('button')){ const c = t.closest('.ogc-n[data-ogn]'); if(c && c.__noClick && Date.now() - c.__noClick < 400){ e.preventDefault(); e.stopPropagation(); return; } if(c){ e.preventDefault(); e.stopPropagation(); ogPop(c); return; } }
    if(!t.closest('.ogc-pop')){ const op = document.querySelector('.ogc-pop'); if(op) op.remove(); }
  }, true);
  /* فرم گرهٔ آزاد (افزودن/ویرایش) یا اصلاح عنوان طرف بیرونی */
  const mvH = k => k ? '<button type="button" class="mini ogp-mv" data-ogmv="' + esc(k) + '" title="انتقال به جای دیگر چارت">⇄ انتقال به…</button>' : '';
  /* پنجره‌های چارت یکدست — سربرگ ثابت با بستن، بدنهٔ پیمایشی، نوار دکمه‌های ثابت پایین؛ بخش‌های بلند تاشو؛ پیش‌نمایش جای گرهٔ تازه */
  function ogPopDress(pop, closeAttr){
    pop.classList.add('ogc-pop2');
    const hd = pop.querySelector('.ogc-poph'); if(hd && !hd.querySelector('.ogp-x')) hd.insertAdjacentHTML('beforeend', '<button type="button" class="ico-btn ogp-x" ' + closeAttr + ' aria-label="بستن" title="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>');
    const f = pop.querySelector('.ogp-f'); if(!f) return;
    const fa = f.querySelector(':scope > .ogp-fa'); if(fa) f.appendChild(fa);
    const fold = (el, title, open) => { if(!el || el.closest('details.ogp-dt')) return; const d = document.createElement('details'); d.className = 'ogp-dt'; if(open) d.open = true; d.innerHTML = '<summary>' + title + '</summary>'; el.parentNode.insertBefore(d, el); d.appendChild(el); };
    const fl = f.querySelector(':scope > .og-fl'); if(fl) fold(fl, 'محدودهٔ طبقات' + (fl.querySelector('.on') ? ' · ' + toFa(fl.querySelectorAll('.on').length) + ' طبقه' : ' · کل پروژه'), false);
    const st = f.querySelector(':scope > .og-subt'); if(st) fold(st, 'سرفصل رشته‌ها زیر این گره (اختیاری)', false);
    const lk = f.querySelector(':scope > .og-link'); if(lk) fold(lk, 'اتصال به حساب کاربری', false);
    /* پیش‌نمایش جای گره */
    if(f.dataset.ogxnew){
      const pl0 = f.querySelector('.ogx-pl'); if(!pl0) return; pl0.insertAdjacentHTML('beforeend', '<div class="ogx-pv" aria-live="polite"></div>');
      const lbl = k => { if(k === 'g:root') return 'کل پروژه'; const el = document.querySelector('.og-edit .ogc [data-ogk="' + CSS.escape(k) + '"]'); if(!el) return '—'; return String(((/^g:/.test(k) ? el.querySelector('.ogc-frl b') : null) || el.querySelector('b') || {}).textContent || '—').trim(); };
      const upK = k => { let u = ''; try{ u = ogUpKey(k) || ''; }catch(e){} if(!u && /^p:/.test(k)){ const pn = ogPeople().find(z => 'p:' + nameKey(z) === k); try{ u = 'g:' + ((ogPersonInfo(pn) || {}).side || 'pm'); }catch(e){} } return u || (k === 'g:root' ? '' : 'g:root'); };
      const box = (t, cls) => '<span class="ogx-b' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</span>';
      const draw = () => { const pl = (f.querySelector('input[name="ogxpl"]:checked') || {}).value || 'sub', ref = (f.querySelector('[data-ogxv="ref"]') || {}).value || f.dataset.ogxup;
        const nm = String((f.querySelector('[data-ogxv="n"]') || {}).value || '').trim() || 'گرهٔ تازه', nw = box(nm, 'new'), rf = box(lbl(ref), 'ref'), pa = upK(ref);
        const col = (a, kids) => '<div class="ogx-t">' + a + (kids ? '<i class="ogx-l"></i><div class="ogx-k">' + kids + '</div>' : '') + '</div>';
        const html = pl === 'sub' ? col(rf, nw) : pl === 'peer' ? col(box(pa ? lbl(pa) : 'سطح اول'), rf + nw) : col(box(pa ? lbl(pa) : 'سطح اول'), col(nw, rf));
        f.querySelector('.ogx-pv').innerHTML = '<u>پیش‌نمایش</u>' + html; };
      f.addEventListener('change', draw); f.addEventListener('input', e => { if(e.target.matches('[data-ogxv="n"]')) draw(); }); draw();
    }
  }
  function ogXPop(card, o){
    const old = document.querySelector('.ogc-pop'); if(old) old.remove();
    const box = card.closest('.og2'); if(!box) return;
    const pop = document.createElement('div'); pop.className = 'ogc-pop';
    const P = ogPeople(), pos = ogPositions().filter(x => !x.off).map(x => x.n);
    const dl = '<datalist id="ogxPpl">' + P.map(n => '<option value="' + esc(n) + '">').join('') + '</datalist><datalist id="ogxPos">' + pos.map(n => '<option value="' + esc(n) + '">').join('') + '</datalist>';
    if(o.ext){
      const k = normName(o.ext), ov = og.nodes.get('o:' + k) || {};
      pop.innerHTML = '<div class="ogc-poph"><b>' + esc(o.ext) + '</b><small>عنوان روی چارت</small></div><div class="ogp-f" data-ogxf="o:' + esc(k) + '" data-ogxext="1">' + dl
        + '<label><u>عنوان / سمت</u><input type="text" data-ogxv="d" list="ogxPos" value="' + esc(ov.d || '') + '" placeholder="مثلاً مشاور ناظر سازه"></label>'
        + '<label class="og-chk"><input type="checkbox" data-ogxv="hide"' + (ov.hide ? ' checked' : '') + '> از چارت پنهان شود</label>'
        + '<div class="ogp-fa"><button type="button" class="mini go" data-ogxsave="1">ذخیره</button><button type="button" class="mini" data-ogxclose="1">انصراف</button></div></div>';
    }else if(o.id && (og.nodes.get(o.id) || {}).team){
      /* سرفصل (رشته/واحد): ویرایشگر جدا — عنوان، زیرمجموعهٔ چه کسی/کدام گروه، رنگ؛ بدون نام شخص و اتصال حساب */
      const x = og.nodes.get(o.id) || {}, me = 'x:' + o.id;
      const upK = k => { if(/^x:/.test(k)) return (og.nodes.get(k.slice(2)) || {}).up || ''; if(/^p:/.test(k)){ const n = P.find(z => 'p:' + nameKey(z) === k); if(!n) return ''; const u = (og.per.get(nameKey(n)) || {}).up || ''; if(u) return u; const pp = ogParentOf(n, P); return pp ? 'p:' + nameKey(pp) : ''; } return ''; };
      const below = k => { let c = k, g = 0; while(c && g++ < 40){ if(c === me) return true; c = upK(c); } return false; };
      const opt = (k, t) => below(k) ? '' : '<option value="' + esc(k) + '"' + (x.up === k ? ' selected' : '') + '>' + esc(t) + '</option>';
      const nIn = P.filter(n => below('p:' + nameKey(n)) ).length;
      pop.innerHTML = '<div class="ogc-poph"><b>ویرایش سرفصل</b><small>' + esc(x.disc || x.n || '') + ' · ' + toFa(nIn) + ' نفر زیر این سرفصل</small></div><div class="ogp-f" data-ogxf="' + esc(o.id) + '" data-ogxteam="1">'
        + '<label><u>عنوان سرفصل</u><input type="text" data-ogxv="n" value="' + esc(x.n || x.disc || '') + '" placeholder="مثلاً سازه، معماری، هماهنگی طراحی" autocomplete="off"></label>'
        + '<label><u>زیرمجموعهٔ</u><select data-ogxv="up" data-nons="1">'
        +   '<optgroup label="گروه‌های چارت">' + OG_SIDES.map(([k, t]) => opt('g:' + k, t)).join('') + '</optgroup>'
        +   '<optgroup label="افراد">' + P.map(n => opt('p:' + nameKey(n), n + (ogRoleOf(n) ? ' — ' + ogRoleOf(n) : ''))).join('') + '</optgroup>'
        +   (function(){ const H = Array.from(og.nodes.entries()).filter(([id, y]) => y && y.team && id !== o.id); return H.length ? '<optgroup label="سرفصل‌های دیگر">' + H.map(([id, y]) => opt('x:' + id, y.disc || y.n || '—')).join('') + '</optgroup>' : ''; })()
        +   (x.up && !/^[gpx]:/.test(x.up) ? '<option value="' + esc(x.up) + '" selected>(جای فعلی)</option>' : '')
        + '</select></label>'
        + '<label><u>رنگ</u><select data-ogxv="sd" data-nons="1"><option value="">مثل بالادست</option>' + OG_SIDES.map(([k, t]) => '<option value="' + k + '"' + (x.sd === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>'
        + '<p class="og-hint">برای گذاشتن افراد زیر این سرفصل، کارتشان را روی سرفصل بکشید. خود سرفصل را هم می‌شود روی کارت یک نفر کشید تا زیرمجموعهٔ او شود.</p>'
        + '<div class="ogp-fa"><button type="button" class="mini go" data-ogxsave="1">ذخیره</button><button type="button" class="mini" data-ogxadd="' + esc(o.id) + '">+ زیرمجموعه</button><button type="button" class="mini bad" data-ogxdel="' + esc(o.id) + '">حذف سرفصل</button><button type="button" class="mini" data-ogxclose="1">انصراف</button></div></div>';
    }else{
      const x = o.id ? (og.nodes.get(o.id) || {}) : {};
      /* گرهٔ تازه — نوع (کارت شخص/سمت یا سرفصل)، جای قرارگیری (زیر / هم‌سطح / بالای) نسبت به گرهٔ مرجع (پیش‌فرض: همان گره‌ای که «+» رویش زده شد) */
      const refHtml = o.id ? '' : (function(){ const seen = new Set(), L = []; const tx = (el, q) => String(((el.querySelector(q) || {}).textContent) || '').trim();
          document.querySelectorAll('.og-edit .ogc [data-ogk]').forEach(el => { const k = el.dataset.ogk; if(seen.has(k) || /^a:/.test(k)) return; seen.add(k);
            const nm = k === 'g:root' ? 'کل پروژه (سطح اول)' : /^g:/.test(k) ? (tx(el, '.ogc-frl b') || tx(el, 'b')) : tx(el, 'b'); if(nm) L.push([k, nm + (/^g:/.test(k) && k !== 'g:root' ? ' (گروه)' : '')]); });
          if(o.up && !seen.has(o.up)) L.unshift([o.up, 'همین گره']);
          return '<div class="ogx-pl"><u>جای قرارگیری</u><span class="ogx-seg" role="radiogroup">' + [['sub', 'زیرمجموعهٔ'], ['peer', 'هم‌سطحِ'], ['sup', 'بالادستِ']].map(([v, t], i) => '<label><input type="radio" name="ogxpl" value="' + v + '"' + (i ? '' : ' checked') + '><span>' + t + '</span></label>').join('') + '</span>'
            + '<select data-ogxv="ref" data-nons="1">' + L.map(([k, t]) => '<option value="' + esc(k) + '"' + (k === o.up ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></div>'; })();
      pop.innerHTML = '<div class="ogc-poph"><b>' + (o.id ? 'ویرایش کارت' : 'گرهٔ تازه در چارت') + '</b><small>' + (o.id ? 'نام از فهرست افراد یا هر نام دیگر' : 'شخص، سمت یا سرفصل (واحد/رشته)') + '</small></div><div class="ogp-f" data-ogxf="' + esc(o.id || '') + '" data-ogxup="' + esc(o.id ? (x.up || '') : o.up) + '"' + (o.id ? '' : ' data-ogxnew="1"') + '>' + dl
        + (o.id ? '' : '<span class="ogx-seg ogx-kind" role="radiogroup"><label><input type="radio" name="ogxkind" value="p" checked><span>شخص / سمت</span></label><label><input type="radio" name="ogxkind" value="t"><span>سرفصل (واحد، رشته)</span></label></span>')
        + '<label><u>نام</u><input type="text" data-ogxv="n" list="ogxPpl" value="' + esc(x.n || '') + '" placeholder="نام شخص یا واحد" autocomplete="off"></label>'
        + '<label class="ogx-role"><u>سمت</u><input type="text" data-ogxv="r" list="ogxPos" value="' + esc(x.r || '') + '" placeholder="مثلاً ناظر مقیم" autocomplete="off"></label>'
        + refHtml
        + '<label><u>طرف (رنگ)</u><select data-ogxv="sd" data-nons="1"><option value="">مثل بالادست</option>' + OG_SIDES.map(([k, t]) => '<option value="' + k + '"' + (x.sd === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>'
        + '<div class="ogp-fa"><button type="button" class="mini go" data-ogxsave="1">' + (o.id ? 'ذخیره' : 'افزودن') + '</button>'
        + (o.id ? '<button type="button" class="mini" data-ogxadd="' + esc(o.id) + '">+ زیرمجموعه</button><button type="button" class="mini" data-ogsup="x:' + esc(o.id) + '">+ بالادست</button><button type="button" class="mini bad" data-ogxdel="' + esc(o.id) + '">حذف</button>' : '')
        + '<button type="button" class="mini" data-ogxclose="1">انصراف</button></div>'
        + (function(){ const up = o.id ? 'x:' + o.id : (o.up || ''); if(!up) return ''; let C = []; try{ C = window.discCatalog(); }catch(e){} if(!C.length) return '';
            /* سرفصل‌هایی که همین‌جا هست: تیک‌خورده و قفل */
            const here = new Set(); og.nodes.forEach(y => { if(y && y.team && y.up === up) here.add(y.disc || y.n); });
            const chip = d => '<label class="og-dc' + (here.has(d) ? ' on' : '') + '" data-ogdq="' + esc(d) + '"><input type="checkbox" data-ogsubd="' + esc(d) + '"' + (here.has(d) ? ' checked disabled' : '') + '><span>' + esc(d) + '</span></label>';
            return '<div class="og-subt"><u>سرفصل رشته‌ها <small>رشته‌ها را انتخاب کنید؛ کسانی که سمتشان همان رشته است خودکار زیرش می‌روند</small></u>'
              + '<input type="search" class="og-dcq" data-ogdcq="1" placeholder="جست‌وجوی رشته… (مثلاً حریق، هتلینگ، ترافیک)" autocomplete="off">'
              + '<div class="og-dcl">' + C.map(([m, sub]) => '<div class="og-dcg"><b>' + chip(m) + '</b>' + (sub.length ? '<span>' + sub.map(chip).join('') + '</span>' : '') + '</div>').join('') + '</div>'
              + '<label class="og-dcx"><u>رشتهٔ دیگر</u><input type="text" data-ogdcx="1" placeholder="نام رشته (چند تا را با ، جدا کنید)" autocomplete="off"></label>'
              + '<button type="button" class="mini go" data-ogsubgo="' + esc(up) + '">ساختن سرفصل‌ها</button></div>'; })()

        + (o.id ? (function(){ let A = []; try{ A = window.listNamesAll ? window.listNamesAll() : []; }catch(e){}
            let AP = []; try{ AP = listNames(); }catch(e){}
            const M = x.n ? AP.map(a => ({a, sc: window.idScore ? window.idScore(x.n, a) : 0})).filter(m => m.sc >= 60).sort((p, q) => q.sc - p.sc).slice(0, 3) : [];
            return '<div class="og-link"><u>اتصال به حساب کاربری <small>این جایگاه را به حساب واقعی شخص بدهید؛ سمت، بالادست و زیرمجموعه‌ها منتقل می‌شود</small></u>'
              + (M.length ? '<span class="og-lsug">' + M.map(m => '<button type="button" class="mini" data-ogxlink="' + esc(o.id) + '" data-ogxacc="' + esc(m.a) + '">' + avatarHtml(m.a, 'xs', true) + esc(m.a) + ' <i>' + toFa(m.sc) + '٪</i></button>').join('') + '</span>' : '')
              + '<span class="og-lrow"><input type="text" data-ogxaccin="1" list="ogxAcc" placeholder="نام حساب…" autocomplete="off"><datalist id="ogxAcc">' + A.map(a => '<option value="' + esc(a) + '">').join('') + '</datalist><button type="button" class="mini go" data-ogxlink="' + esc(o.id) + '">اتصال</button></span></div>'; })() : '')
        + '</div>';
    }
    if(o.id || o.ext){ const hd = pop.querySelector('.ogc-poph'); if(hd) hd.insertAdjacentHTML('beforeend', mvH(card.dataset.ogk || '')); }
    box.appendChild(pop); ogPopDress(pop, 'data-ogxclose="1"');
    const r = card.getBoundingClientRect(), br = box.getBoundingClientRect(), ph = pop.offsetHeight || 300, below = window.innerHeight - r.bottom;
    pop.style.top = (below > ph + 16 ? r.bottom - br.top + 8 : Math.max(8, r.top - br.top - ph - 8)) + 'px';
    pop.style.left = Math.max(8, Math.min(r.left - br.left, br.width - 348)) + 'px';
    const f = pop.querySelector('input[type="text"]'); if(f) try{ f.focus(); }catch(e){}
  }
  async function ogXSave(f){
    const v = k => { const el = f.querySelector('[data-ogxv="' + k + '"]'); return !el ? '' : el.type === 'checkbox' ? el.checked : String(el.value || '').trim(); };
    let id = f.dataset.ogxf, obj;
    if(f.dataset.ogxext){ obj = {d: v('d')}; if(v('hide')) obj.hide = 1; if(!obj.d && !obj.hide) obj = null; }
    else if(f.dataset.ogxteam){ if(!v('n')){ showDialog('warn', 'عنوان', 'عنوان سرفصل را بنویسید.'); return; } const cur = og.nodes.get(id) || {};
      obj = Object.assign({}, cur, {n: v('n'), disc: v('n'), up: v('up') || cur.up, sd: v('sd'), team: 1}); if(!obj.sd) delete obj.sd; }
    else if(f.dataset.ogxnew){ if(!v('n')){ showDialog('warn', 'نام', 'نام را بنویسید.'); return; }
      const kind = (f.querySelector('input[name="ogxkind"]:checked') || {}).value || 'p', pl = (f.querySelector('input[name="ogxpl"]:checked') || {}).value || 'sub';
      const ref = v('ref') || f.dataset.ogxup || 'g:root';
      /* بالادستِ گرهٔ مرجع؛ شخصِ بی‌سرپرست = گروه خودش (نه سطح اول) */
      const parentOf = k => { let u = ''; try{ u = ogUpKey(k) || ''; }catch(e){} if(!u && /^p:/.test(k)){ const pn = ogPeople().find(z => 'p:' + nameKey(z) === k); try{ u = 'g:' + ((ogPersonInfo(pn) || {}).side || 'pm'); }catch(e){ u = 'g:pm'; } } return u || 'g:root'; };
      const up = pl === 'sub' ? ref : parentOf(ref);
      id = 'n' + Date.now().toString(36);
      obj = kind === 't' ? {n: v('n'), disc: v('n'), r: '', up, team: 1} : {n: v('n'), r: v('r'), sd: v('sd'), up}; if(!obj.sd) delete obj.sd;
      const b0 = f.querySelector('[data-ogxsave]'); if(b0) b0.disabled = true;
      try{ await ogSaveRow(OG_NODE_KIND, id, obj); og.nodes.set(id, obj);
        /* «بالادستِ»: گرهٔ مرجع زیر گرهٔ تازه می‌رود */
        if(pl === 'sup' && ref !== 'g:root'){ const nu = 'x:' + id;
          if(/^x:/.test(ref)){ const y = Object.assign({}, og.nodes.get(ref.slice(2)) || {}, {up: nu}); await ogSaveRow(OG_NODE_KIND, ref.slice(2), y); og.nodes.set(ref.slice(2), y); }
          else if(/^p:/.test(ref)){ const n = ogPeople().find(z => 'p:' + nameKey(z) === ref); if(n){ const cur = og.per.get(nameKey(n)) || {}, o2 = {side: cur.side || '', up: nu, fl: cur.fl || []}; await ogSaveRow(OG_PER_KIND, n, o2); og.per.set(nameKey(n), Object.assign({n}, o2)); } }
          else if(/^e:/.test(ref)){ const k2 = 'o:' + ref.slice(2), o3 = Object.assign({}, og.nodes.get(k2) || {}, {up: nu}); await ogSaveRow(OG_NODE_KIND, k2, o3); og.nodes.set(k2, o3); }
          else if(/^g:/.test(ref)){ const k2 = 'gp:' + ref.slice(2); await ogSaveRow(OG_NODE_KIND, k2, {up: nu}); og.nodes.set(k2, {up: nu}); } }
        const pp = document.querySelector('.ogc-pop'); if(pp) pp.remove(); ogRepaintChart();
        try{ shrToast('«' + obj.n + '» ' + ({sub: 'زیر', peer: 'هم‌سطحِ', sup: 'بالای'})[pl] + ' گرهٔ انتخابی ساخته شد'); }catch(e){}
        setTimeout(() => { const c = document.querySelector('.og2 [data-ogx="' + CSS.escape(id) + '"]'); if(c){ c.classList.add('og-new'); try{ c.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'smooth'}); }catch(e){} setTimeout(() => c.classList.remove('og-new'), 1800); } }, 60); }
      catch(err){ if(b0) b0.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return; }
    else{ if(!v('n')){ showDialog('warn', 'نام', 'نام را بنویسید.'); return; }
      const cur = id ? (og.nodes.get(id) || {}) : {};
      if(!id) id = 'n' + Date.now().toString(36);
      obj = Object.assign({}, cur, {n: v('n'), r: v('r'), sd: v('sd'), up: f.dataset.ogxup}); if(!obj.sd) delete obj.sd; }
    const b = f.querySelector('[data-ogxsave]'); if(b) b.disabled = true;
    try{ await ogSaveRow(OG_NODE_KIND, id, obj); if(obj) og.nodes.set(id, obj); else og.nodes.delete(id); const pp = document.querySelector('.ogc-pop'); if(pp) pp.remove(); ogRepaintChart(); try{ shrToast('چارت به‌روز شد'); }catch(e){} }
    catch(err){ if(b) b.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
  }
  /* «↥ بیرون»: گروهِ گذاشته‌شده زیر گروه دیگر به جای پیش‌فرضش برمی‌گردد */
  document.addEventListener('click', async e => { const go = e.target.closest && e.target.closest('[data-oggout]'); if(!go) return; e.preventDefault(); e.stopPropagation();
    const id = 'gp:' + go.dataset.oggout; try{ await ogSaveRow(OG_NODE_KIND, id, null); og.nodes.delete(id); ogRepaintChart(); try{ shrToast('گروه بیرون آمد؛ برای ثبت «ذخیرهٔ چارت» را بزنید'); }catch(er){} }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } }, true);
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest || !t.closest('.ogc-pop')) return;
    if(t.closest('[data-ogxclose]')){ t.closest('.ogc-pop').remove(); return; }
    const sv = t.closest('[data-ogxsave]'); if(sv){ ogXSave(sv.closest('[data-ogxf]')); return; }
    /* بالادست تازه: یک کارت بالای همین شخص/کارت ساخته می‌شود و همین زیر آن می‌رود */
    const su = t.closest('[data-ogsup]'); if(su){ const k = su.dataset.ogsup, id = 'n' + Date.now().toString(36); let up = '';
      try{ up = ogUpKey(k) || ''; }catch(er){} if(/^p:/.test(up)){ const pn = ogPeople().find(z => 'p:' + nameKey(z) === up); up = pn ? 'p:' + nameKey(pn) : ''; }
      /* سرپرست نداشت: بالادست تازه در همان گروهِ خودش می‌نشیند، نه سطح اول */
      if(!up && /^p:/.test(k)){ try{ const I = ogPersonInfo(su.dataset.ogsupn); up = 'g:' + ((I && I.side) || 'pm'); }catch(er){ up = 'g:pm'; } }
      const nd = {n: 'سرپرست تازه', r: '', up: up || 'g:root'}; await ogSaveRow(OG_NODE_KIND, id, nd); og.nodes.set(id, nd);
      if(/^x:/.test(k)){ const x = Object.assign({}, og.nodes.get(k.slice(2)) || {}, {up: 'x:' + id}); await ogSaveRow(OG_NODE_KIND, k.slice(2), x); og.nodes.set(k.slice(2), x); }
      else{ const n = su.dataset.ogsupn, cur = og.per.get(nameKey(n)) || {}, o = {side: cur.side || '', up: 'x:' + id, fl: cur.fl || []}; await ogSaveRow(OG_PER_KIND, n, o); og.per.set(nameKey(n), Object.assign({n}, o)); }
      const pp = t.closest('.ogc-pop'); if(pp) pp.remove(); ogRepaintChart();
      setTimeout(() => { const c = document.querySelector('.og2 [data-ogx="' + CSS.escape(id) + '"]'); if(c) ogXPop(c, {id}); }, 60); return; }
    const ph = t.closest('[data-ogphide]'); if(ph){ const n = ph.dataset.ogphide, cur = og.per.get(nameKey(n)) || {}, o = Object.assign({side: cur.side || '', up: cur.up || '', fl: cur.fl || []}, ph.dataset.v === '1' ? {hide: 1} : {});
      await ogSaveRow(OG_PER_KIND, n, o); og.per.set(nameKey(n), Object.assign({n}, o)); const pp = t.closest('.ogc-pop'); if(pp) pp.remove(); ogRepaintChart(); return; }
    const sg = t.closest('[data-ogsubgo]'); if(sg){ const up = sg.dataset.ogsubgo, box = sg.closest('.og-subt'), D = Array.from(box.querySelectorAll('[data-ogsubd]:checked:not(:disabled)')).map(c => c.dataset.ogsubd);
      String((box.querySelector('[data-ogdcx]') || {}).value || '').split(/[،,]/).map(x => x.trim()).filter(Boolean).forEach(x => { if(D.indexOf(x) === -1) D.push(x); });
      if(!D.length){ shrToast('رشته‌ها را انتخاب کنید یا نام رشتهٔ دیگر را بنویسید'); return; }
      let i = 0, moved = 0; const P0 = ogPeople();
      for(const d of D){ const id = 'n' + Date.now().toString(36) + (i++), nd = {n: d, r: '', up, team: 1, disc: d}; await ogSaveRow(OG_NODE_KIND, id, nd); og.nodes.set(id, nd);
        /* افرادی که سمتشان همین رشته است (مدیر طراحی سازه، طراح سازه…) و سرپرست تعیین‌شده ندارند، زیر سرفصل خودشان */
        for(const n of P0){ const rl = String(ogRoleOf(n) || ''), cur = og.per.get(nameKey(n)) || {}; if(!rl || rl.indexOf(d) === -1 || (cur.up && !/^g:/.test(cur.up))) continue;
          const o = {side: cur.side || '', up: 'x:' + id, fl: cur.fl || []}; await ogSaveRow(OG_PER_KIND, n, o); og.per.set(nameKey(n), Object.assign({n}, o)); moved++; } }
      const pp = t.closest('.ogc-pop'); if(pp) pp.remove(); ogRepaintChart(); try{ shrToast(toFa(D.length) + ' رشته به‌عنوان سرفصل ساخته شد' + (moved ? '؛ ' + toFa(moved) + ' نفر از روی سمتشان زیر رشتهٔ خود رفتند' : '') + ' — برای ثبت «ذخیرهٔ چارت»'); }catch(er){} return; }
    const lk = t.closest('[data-ogxlink]'); if(lk){ const id = lk.dataset.ogxlink, pop = lk.closest('.ogc-pop'); let n = lk.dataset.ogxacc || String((pop.querySelector('[data-ogxaccin]') || {}).value || '').trim();
      const A = window.listNamesAll ? window.listNamesAll() : []; const hit = A.find(a => nameKey(a) === nameKey(n)); if(!hit){ showDialog('warn', 'حساب پیدا نشد', 'نام را از فهرست حساب‌ها انتخاب کنید. اگر هنوز حساب ندارد، اول در «کاربران» حساب بسازید یا از فرم تکمیل اطلاعات پیشنهادش دهید.'); return; }
      const x = og.nodes.get(id) || {}; if(!(await askConfirm('اتصال به حساب', 'جایگاه «' + (x.r || x.n || '') + '» در چارت به حساب «' + hit + '» داده شود؟' + (x.n && nameKey(x.n) !== nameKey(hit) ? '\n«' + x.n + '» نام دیگرِ همین شخص ثبت می‌شود تا سوابقش به حسابش وصل شود.' : ''), 'اتصال'))) return;
      lk.disabled = true; try{ await ogSlotFill(hit, id); pop.remove(); ogRepaintChart(); try{ shrToast('جایگاه به ' + hit + ' داده شد'); }catch(er){} }catch(er){ lk.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const ad = t.closest('[data-ogxadd]'); if(ad){ const c = document.querySelector('.og2 [data-ogx="' + CSS.escape(ad.dataset.ogxadd) + '"]'); if(c) ogXPop(c, {up: 'x:' + ad.dataset.ogxadd}); return; }
    const dl = t.closest('[data-ogxdel]'); if(dl){ const id = dl.dataset.ogxdel, x = og.nodes.get(id) || {};
      const sub = Array.from(og.nodes.entries()).filter(([k, y]) => y.up === 'x:' + id);
      if(!(await askConfirm('حذف از چارت', '«' + (x.n || '') + '» از چارت برداشته می‌شود' + (sub.length ? ' و ' + toFa(sub.length) + ' زیرمجموعه‌اش به بالادست او منتقل می‌شوند' : '') + '.', 'حذف'))) return;
      try{ for(const [k, y] of sub){ const y2 = Object.assign({}, y, {up: x.up}); await ogSaveRow(OG_NODE_KIND, k, y2); og.nodes.set(k, y2); }
        await ogSaveRow(OG_NODE_KIND, id, null); og.nodes.delete(id); const pp = document.querySelector('.ogc-pop'); if(pp) pp.remove(); ogRepaintChart(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
  });
  document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.closest && e.target.closest('.ogc-pop [data-ogxf] input[type="text"]')){ e.preventDefault(); ogXSave(e.target.closest('[data-ogxf]')); } });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ogpedit]'); if(!b) return; e.preventDefault(); e.stopPropagation(); const c = b.closest('.ogc-n[data-ogn]'); if(c) ogPop(c); }, true);
  function ogPop(card){
    const old = document.querySelector('.ogc-pop'); if(old){ old.remove(); if(old.__n === card.dataset.ogn) return; }
    const n = card.dataset.ogn, P = ogPeople(); const box = card.closest('.og2'); if(!box) return;
    const pop = document.createElement('div'); pop.className = 'ogc-pop'; pop.__n = n;
    pop.innerHTML = '<div class="ogc-poph"><b>' + esc(n) + '</b><small>' + esc(ogRoleOf(n) || 'بدون سمت') + '</small>' + mvH(card.dataset.ogk || '') + '</div>' + ogPerFormHtml(n, P);
    box.appendChild(pop); ogPopDress(pop, 'data-ogxclose="1"');
    const r = card.getBoundingClientRect(), br = box.getBoundingClientRect();
    const ph = pop.offsetHeight || 360, below = window.innerHeight - r.bottom;
    pop.style.top = (below > ph + 16 ? r.bottom - br.top + 8 : Math.max(8, r.top - br.top - ph - 8)) + 'px';
    pop.style.left = Math.max(8, Math.min(r.left - br.left, br.width - 348)) + 'px';
  }
  /* کشیدن و رها کردن (با اشاره‌گر؛ موس و لمس): سرپرست تازه */
  (function(){
    let st = null;
    const isUnder = (a, b, P) => { let x = b, g = 0; while(x && g++ < 30){ if(nameKey(x) === nameKey(a)) return true; x = ogParentOf(x, P); } return false; };
    const tgAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest ? el.closest('.og-edit [data-ogk]:not([data-ogk^="a:"])') : null; };
    /* زنجیرهٔ بالادستِ یک کلید (برای جلوگیری از گذاشتن کسی زیر زیرمجموعهٔ خودش) */
    const upOf = key => { if(/^g:/.test(key)){ const k = key.slice(2), u = (og.nodes.get('gp:' + k) || {}).up || ''; return u || (k === 'emp' || k === 'root' ? '' : 'g:emp'); }
      if(/^x:/.test(key)) return (og.nodes.get(key.slice(2)) || {}).up || ''; if(/^e:/.test(key)) return (og.nodes.get('o:' + key.slice(2)) || {}).up || '';
      if(/^p:/.test(key)){ const n = ogPeople().find(z => 'p:' + nameKey(z) === key); if(!n) return ''; const u = (og.per.get(nameKey(n)) || {}).up || ''; if(/^[exg]:/.test(u)) return u; const pp = ogParentOf(n, ogPeople()); return pp ? 'p:' + nameKey(pp) : ''; } return ''; };
    const under = (src, key) => { let k = key, g = 0; while(k && g++ < 40){ if(k === src) return true; k = upOf(k); } return false; };
    document.addEventListener('pointerdown', e => { if(e.button !== 0) return;
      /* قاب گروه اصلی هم از سربرگش کشیده می‌شود (جز کل پروژه) */
      const fl = e.target.closest && e.target.closest('.og-edit .ogc-frl');
      const fr = fl && fl.closest('.ogc-fr[data-ogk^="g:"]');
      if(fr && fr.dataset.ogk !== 'g:root' && !e.target.closest('button')){ st = {n: '', k: fr.dataset.ogk, card: fr, x: e.clientX, y: e.clientY, on: false, ghost: null, tg: null, grp: true}; return; }
      const c = e.target.closest && e.target.closest('.og-edit .ogc-n[data-ogk], .og-edit .ogc-team[data-ogk]'); if(!c || e.target.closest('button')) return;
      if(ogTeamLead() && !ogInMine(c.dataset.ogk)) return;
      st = {n: c.dataset.ogn || '', k: c.dataset.ogk, card: c, x: e.clientX, y: e.clientY, on: false, ghost: null, tg: null}; });
    document.addEventListener('pointermove', e => { if(!st) return;
      if(!st.on){ if(Math.hypot(e.clientX - st.x, e.clientY - st.y) < 6) return; st.on = true; st.card.classList.add('og-drag');
        const g = st.grp ? Object.assign(document.createElement('div'), {className: 'ogc-n og-ghost', innerHTML: '<b>' + esc((st.card.querySelector('.ogc-frl b') || {}).textContent || 'گروه') + '</b><small>گروه</small>'}) : st.card.cloneNode(true); if(!st.grp) g.className = 'ogc-n og-ghost'; g.removeAttribute('data-ogn'); document.body.appendChild(g); st.ghost = g; document.body.classList.add('og-dragging'); }
      e.preventDefault();
      st.ghost.style.left = (e.clientX + 12) + 'px'; st.ghost.style.top = (e.clientY + 12) + 'px';
      let tg = tgAt(e.clientX, e.clientY); if(tg && (tg.dataset.ogk === st.k || (st.grp && st.card.contains(tg)) || under(st.k, tg.dataset.ogk) || (st.n && tg.dataset.ogn && isUnder(st.n, tg.dataset.ogn, ogPeople())))) tg = null;
      if(tg !== st.tg){ if(st.tg) st.tg.classList.remove('og-over', 'og-rel-sup', 'og-rel-peer', 'og-rel-sub'); if(tg) tg.classList.add('og-over'); if(tg || !st.keep) st.tg = tg; }
      /* شخص روی کارت شخص دیگر: بالای کارت = بالادستِ او، دو لبهٔ کناری = هم‌ترازِ او، وسط و پایین = زیردستِ او */
      if(st.n && st.tg && st.tg.dataset.ogn){ const r = st.tg.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
        const rel = fy < 0.3 ? 'sup' : (fx < 0.2 || fx > 0.8) ? 'peer' : 'sub'; if(rel !== st.rel){ st.rel = rel; st.tg.classList.remove('og-rel-sup', 'og-rel-peer', 'og-rel-sub'); st.tg.classList.add('og-rel-' + rel); } }
      else st.rel = ''; }, {passive: false});
    const end = async e => { if(!st) return; const S = st; st = null;
      /* هدف رها کردن پیش از برداشتن حالت کشیدن خوانده می‌شود؛ با پنهان شدن نوار «سطح اول» صفحه جابه‌جا می‌شد و کارت زیر نفر دیگری می‌رفت */
      if(S.ghost) S.ghost.style.display = 'none';
      { const t2 = tgAt(e.clientX, e.clientY); if(t2 && t2.dataset.ogk !== S.k && !under(S.k, t2.dataset.ogk) && !(S.grp && S.card.contains(t2))) S.tg = t2; }
      if(S.ghost) S.ghost.remove(); S.card.classList.remove('og-drag'); document.body.classList.remove('og-dragging'); if(S.tg) S.tg.classList.remove('og-over', 'og-rel-sup', 'og-rel-peer', 'og-rel-sub');
      if(S.tg && !S.tg.isConnected) S.tg = document.querySelector('.og-edit [data-ogk="' + CSS.escape(S.tg.dataset.ogk) + '"]');
      if(!S.on || !S.tg) return;
      S.card.__noClick = Date.now();
      await doMove(S); };
    /* همان منطق رها کردن، برای کشیدن و برای «انتقال به…» */
    const doMove = async S => {
      if(S.n && S.tg.dataset.ogn && (S.rel === 'sup' || S.rel === 'peer') && !(ogTeamLead() && !ogInMine(S.tg.dataset.ogk, true))){
        try{ await ogRelSet(S.n, S.tg.dataset.ogn, S.rel); ogRepaintChart(); try{ shrToast(S.n + (S.rel === 'sup' ? ' بالادستِ ' : ' هم‌ترازِ ') + S.tg.dataset.ogn + ' شد'); }catch(er){} }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
      if(ogTeamLead() && (S.grp || !ogInMine(S.tg.dataset.ogk, true))){ try{ shrToast('فقط داخل تیم خودتان جابه‌جا کنید'); }catch(er){} return; }
      const tk = S.tg.dataset.ogk, root = tk === 'g:root';
      /* گرهٔ آزاد یا فرد بیرونی (کارفرما، مشاور…): زیر هر کارت یا قاب */
      if(!S.n){
        try{
          if(/^g:/.test(S.k)){
            /* گروه اصلی زیر گروه/شخص/طرف دیگر؛ رها کردن روی کارفرما یا کل پروژه = سر جای پیش‌فرض */
            const id = 'gp:' + S.k.slice(2), back = tk === 'g:emp' || root;
            await ogSaveRow(OG_NODE_KIND, id, back ? null : {up: tk}); if(back) og.nodes.delete(id); else og.nodes.set(id, {up: tk});
            ogRepaintChart(); try{ shrToast(back ? 'گروه به جای پیش‌فرض برگشت' : 'گروه جابه‌جا شد'); }catch(er){}
            return;
          }
          /* سرفصل خودکار رشته: با رها کردن، سرفصل واقعی ساخته می‌شود و افرادش زیر آن می‌روند */
          if(/^a:/.test(S.k)){ const d = S.k.split(':').slice(2).join(':'), id = 'n' + Date.now().toString(36), nd = {n: d, r: '', up: root ? 'g:' + S.k.split(':')[1] : tk, team: 1, disc: d};
            await ogSaveRow(OG_NODE_KIND, id, nd); og.nodes.set(id, nd);
            for(const n of String(S.card.dataset.ogan || '').split('|').filter(Boolean)){ const cur = og.per.get(nameKey(n)) || {}, o = {side: cur.side || '', up: 'x:' + id, fl: cur.fl || []}; await ogSaveRow(OG_PER_KIND, n, o); og.per.set(nameKey(n), Object.assign({n}, o)); }
            ogRepaintChart(); try{ shrToast('سرفصل «' + d + '» جابه‌جا شد'); }catch(er){} return; }
          if(/^x:/.test(S.k)){ const id = S.k.slice(2), x = Object.assign({}, og.nodes.get(id) || {}, {up: tk}); await ogSaveRow(OG_NODE_KIND, id, x); og.nodes.set(id, x); }
          else{ const id = 'o:' + S.k.slice(2), o = Object.assign({}, og.nodes.get(id) || {}); if(root) delete o.up; else o.up = tk; const has = o.d || o.hide || o.up;
            await ogSaveRow(OG_NODE_KIND, id, has ? o : null); if(has) og.nodes.set(id, o); else og.nodes.delete(id); }
          ogRepaintChart(); try{ shrToast('جابه‌جا شد'); }catch(er){}
        }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); }
        return;
      }
      const n = S.n, up = S.tg.dataset.ogn || (root ? '' : tk);
      /* رها کردن روی قاب یک گروه (کارفرما، مشاور، پیمانکار، مالک، تیم پروژه): رنگ و گروه شخص همان گروه می‌شود؛ برای عضو تیم بیرونی یعنی نوع تیمش */
      let gside = ''; { const m = /^g:(pm|emp|own|cons|ctr)$/.exec(tk || ''); if(m && !S.tg.dataset.ogn) gside = m[1]; }
      if(gside){ let r = 'skip'; try{ r = await window.coSideApply(n, gside); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); return; } if(r === 'cancel') return; if(r === 'ok') gside = ''; }
      const cur = og.per.get(nameKey(n)) || {}; const o = {side: gside || cur.side || '', up, fl: cur.fl || []};
      const has = o.side || o.up || (o.fl && o.fl.length);
      try{ await ogSaveRow(OG_PER_KIND, n, has ? o : null); if(has) og.per.set(nameKey(n), Object.assign({n}, o)); else og.per.delete(nameKey(n)); ogRepaintChart();
        try{ shrToast(up ? n + ' جابه‌جا شد' : 'سرپرست ' + n + ' خودکار شد'); }catch(er){} }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } };
    /* «انتقال به…» — بدون کشیدن (به‌ویژه در گوشی): فهرست جاهای مجاز با جست‌وجو؛ برای شخص روی شخص: زیرمجموعه، هم‌سطح یا بالادست */
    window.ogMovePick = function(k){
      const src = document.querySelector('.og-edit [data-ogk="' + CSS.escape(k) + '"]'); if(!src) return;
      if(ogTeamLead() && !ogInMine(k)){ try{ shrToast('فقط تیم زیر خودتان را می‌توانید جابه‌جا کنید'); }catch(er){} return; }
      const sn = src.dataset.ogn || '', grp = /^g:/.test(k);
      const txt = (el, q) => String(((el.querySelector(q) || {}).textContent) || '').trim();
      const srcT = grp ? (txt(src, '.ogc-frl b') || txt(src, 'b')) : txt(src, 'b');
      const seen = new Set([k]), T = [];
      document.querySelectorAll('.og-edit .ogc [data-ogk]').forEach(el => { const tk = el.dataset.ogk; if(seen.has(tk) || /^a:/.test(tk)) return;
        if(under(k, tk) || (grp && src.contains(el)) || (sn && el.dataset.ogn && isUnder(sn, el.dataset.ogn, ogPeople()))) return;
        if(ogTeamLead() && !ogInMine(tk, true)) return; seen.add(tk);
        const isG = /^g:/.test(tk), isRoot = tk === 'g:root', team = el.classList.contains('ogc-team');
        const nm = isRoot ? 'سطح اول چارت' : isG ? (txt(el, '.ogc-frl b') || txt(el, 'b')) : txt(el, 'b'), sub = isRoot ? 'زیر خود پروژه' : isG ? 'گروه' : team ? 'سرفصل' : (txt(el, 'small') || '');
        if(!nm) return; T.push({tk, nm, sub, cat: isRoot ? 0 : isG ? 1 : team ? 2 : 3, per: !!el.dataset.ogn, sc: (el.style.getPropertyValue('--sc') || '').trim()}); });
      T.sort((a, b) => a.cat - b.cat);
      const CAT = ['', 'گروه‌های چارت', 'سرفصل‌ها', 'افراد و کارت‌ها'];
      const row = x => '<div class="ogmv-r" data-ogmvq="' + esc((x.nm + ' ' + x.sub).toLowerCase()) + '">'
        + (x.cat >= 3 ? avatarHtml(x.nm, 'sm', true) : '<i class="ogmv-ic c' + x.cat + '"' + (x.sc ? ' style="--sc:' + esc(x.sc) + '"' : '') + '></i>') + '<span class="ogmv-t"><b>' + esc(x.nm) + '</b>' + (x.sub ? '<small>' + esc(x.sub) + '</small>' : '') + '</span>'
        + '<span class="ogmv-a' + (sn && x.per ? ' m3' : '') + '">' + (sn && x.per ? '<button type="button" data-ogmvto="' + esc(x.tk) + '" data-ogmvrel="sub">زیرمجموعه</button><button type="button" data-ogmvto="' + esc(x.tk) + '" data-ogmvrel="peer">هم‌سطح</button><button type="button" data-ogmvto="' + esc(x.tk) + '" data-ogmvrel="sup">بالادست</button>'
          : '<button type="button" data-ogmvto="' + esc(x.tk) + '" data-ogmvrel="sub">' + (x.cat === 0 ? 'انتقال' : 'زیر این') + '</button>') + '</span></div>';
      let html = '<input type="search" class="ogmv-q" placeholder="جست‌وجوی نام، سمت یا گروه…" autocomplete="off"><div class="ogmv-l">', last = -1;
      T.forEach(x => { if(x.cat !== last && x.cat){ html += '<div class="ogmv-h">' + CAT[x.cat] + '</div>'; } last = x.cat; html += row(x); });
      html += '</div>' + (T.length ? '' : '<div class="empty">جای مجازی برای انتقال نیست.</div>');
      const m = fxModal('ogMvM', 'انتقال «' + esc(srcT || 'کارت') + '»', 'جای تازه را انتخاب کنید؛ زیرمجموعه‌های خودش هم همراهش می‌آیند', html);
      const B = m.querySelector('.fx-bd'), q = B.querySelector('.ogmv-q');
      q.addEventListener('input', () => { const v = q.value.trim().toLowerCase(); B.querySelectorAll('.ogmv-r').forEach(r => { r.hidden = !!v && r.dataset.ogmvq.indexOf(v) === -1; });
        B.querySelectorAll('.ogmv-h').forEach(h => { let x = h.nextElementSibling, any = false; while(x && !x.classList.contains('ogmv-h')){ if(!x.hidden) any = true; x = x.nextElementSibling; } h.hidden = !any; }); });
      B.addEventListener('click', async e => { const b = e.target.closest('[data-ogmvto]'); if(!b) return;
        const tg = document.querySelector('.og-edit [data-ogk="' + CSS.escape(b.dataset.ogmvto) + '"]'); if(!tg){ m.remove(); return; }
        const pp = document.querySelector('.ogc-pop'); if(pp) pp.remove();
        B.querySelectorAll('button').forEach(x => { x.disabled = true; });
        await doMove({n: sn, k, card: src, grp, tg, rel: b.dataset.ogmvrel === 'sub' ? '' : b.dataset.ogmvrel, on: true}); m.remove(); });
      try{ if(!window.matchMedia('(max-width:640px)').matches) q.focus(); }catch(e){}
    };
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ogmv]'); if(!b) return; e.preventDefault(); e.stopPropagation(); window.ogMovePick(b.dataset.ogmv); }, true);
    document.addEventListener('pointerup', end); document.addEventListener('pointercancel', () => { if(st){ if(st.ghost) st.ghost.remove(); st.card.classList.remove('og-drag'); document.body.classList.remove('og-dragging'); st = null; } });
  })();
  /* بعد از باز شدن، چارت روی ریشه وسط‌چین می‌شود */
  /* تا کاربر خودش بزرگ‌نمایی نکرده، کل چارت در پهنای صفحه جا می‌شود */
  function ogCenter(){ requestAnimationFrame(() => { const c = document.querySelector('#ogDeskBody .ogc') || document.querySelector('#reportView .ogc'), z = c && c.querySelector('.ogc-z'); if(!c || !z) return;
    if(!og.zUser){ z.style.zoom = 1; const zr = z.getBoundingClientRect(), fw = (c.clientWidth - 34) / Math.max(z.scrollWidth, zr.width), fh = og.fs ? (c.clientHeight - 24) / Math.max(z.scrollHeight, zr.height, z.firstElementChild ? z.firstElementChild.getBoundingClientRect().height : 0) : 9; const f = og.fs ? Math.max(.35, Math.min(1, fw, fh)) : Math.max((window.innerWidth || 0) >= 900 ? .8 : .45, Math.min(1, fw)); og.z = Math.round(f * 100) / 100; z.style.zoom = og.z; const zi = document.querySelector('#reportView .ogc-zm i'); if(zi) zi.textContent = toFa(Math.round(og.z * 100)) + '٪'; }
    const d = c.scrollWidth - c.clientWidth; if(d > 0){ c.scrollLeft = -d / 2; if(c.scrollLeft === 0) c.scrollLeft = d / 2; } }); }
  window.ogCenter = ogCenter;
  function ogPerFormHtml(n, P){
    const I = ogPersonInfo(n), F = spFloors();
    return '<div class="ogp-f og-pf" data-ogpform="' + esc(n) + '">'
      + (function(){ let h = ''; try{ h = window.roleSelHtml(ogRoleOf(n) || ''); }catch(e){} return h ? '<label><u>سمت در این پروژه</u>' + h.replace('<select class="u-role"', '<select class="u-role" data-ogpf="role" data-nons="1" data-was="' + esc(ogRoleOf(n) || '') + '"') + '</label>' : ''; })()
      /* نوع دسترسی و تیم: همان جزء مشترک «نوع دسترسی» (تیم اصلی / تیم بیرونی) — جای انتخاب تیم جدا */
      + (function(){ let adm = false; try{ adm = isAdminUser(); }catch(e){} if(!adm || isAdminName(n)) return ''; let L = 3; try{ L = lvStored(n) || 3; }catch(e){}
          return '<div class="ogp-acc"><u>نوع دسترسی</u><span class="lv-selw"><select data-ogpf="acc" data-nons="1" data-acc-who="' + esc(n) + '" data-was="' + esc(String(L)) + '">' + window.lvOptGroups(L, n) + '</select></span></div>'; })()
      + '<label><u>سرپرست مستقیم</u><select data-ogpf="up" data-nons="1"><option value="">خودکار از سمت</option>' + P.filter(x => nameKey(x) !== nameKey(n)).map(x => '<option value="' + esc(x) + '"' + (nameKey(I.up) === nameKey(x) ? ' selected' : '') + '>' + esc(x) + (ogRoleOf(x) ? ' — ' + esc(ogRoleOf(x)) : '') + '</option>').join('') + '</select></label>'
      + (function(){ const co = window.extPartyOf ? window.extPartyOf(n) : '';
          /* عضو تیم بیرونی: گروه چارت از نوع تیمش می‌آید و جدا انتخاب نمی‌شود (یک منبع) */
          if(co){ const t0 = window.coTypeOf(co); return '<label><u>تیم / گروه در چارت <em>نوع تیم «' + esc(co) + '»؛ عوض کردنش برای همهٔ اعضای این تیم است</em></u><select data-ogpf="side" data-nons="1" data-cosd="' + esc(t0) + '">' + OG_SIDES.map(([k, t]) => '<option value="' + k + '"' + (k === t0 ? ' selected' : '') + '>' + (k === 'pm' ? t + ' (برگشت به تیم اصلی)' : t) + '</option>').join('') + '</select></label>'; }
          return '<label><u>تیم / گروه در چارت</u><select data-ogpf="side" data-nons="1"><option value="">خودکار از سمت</option>' + OG_SIDES.map(([k, t]) => '<option value="' + k + '"' + ((og.per.get(nameKey(n)) || {}).side === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>'; })()
      + '<div class="og-fl"><u>محدودهٔ طبقات <small>برای سرپرست طبقات؛ خالی = کل پروژه</small></u><div>' + F.map(f => '<button type="button" data-ogfl="' + esc(f.key) + '" class="' + (I.fl.indexOf(f.key) !== -1 ? 'on' : '') + '">' + esc(f.label.replace(/^طبقهٔ\s*/, '')) + '</button>').join('') + '</div></div>'
      + (function(){ const lv = ogLvOf(n), L = ogLevels(), R = ogRelCfg(), cur = +R.lv[nameKey(n)] || 0, a = L[lv.i - 1] || {};
          return '<label class="og-lvf"><u>سطح سازمانی <em>' + (cur ? '' : 'خودکار: ' + esc(lv.t)) + '</em></u><select data-ogpf="lv" data-nons="1"><option value="0">خودکار از جایگاه در چارت</option>'
            + L.map((x, i) => '<option value="' + (i + 1) + '"' + (cur === i + 1 ? ' selected' : '') + '>' + toFa(i + 1) + ' · ' + esc(x.n) + '</option>').join('') + '</select>'
            + (a.d ? '<small class="og-lvd">' + esc(a.d) + (a.lim ? ' · سقف تأیید ' + esc(toFa(Number(a.lim).toLocaleString('en'))) + ' ریال' : '') + '</small>' : '') + '</label>'; })()
      + (function(){ const O = ogOvOf(n), B2 = ogOvBy(n); if(!O.length && !B2.length) return '';
          const chip = (k, a, b) => '<span class="og-ovc">' + esc(ogNameOfKey(k)) + '<button type="button" data-ogovdel="' + esc(a) + '" data-ogovto="' + esc(b) + '" aria-label="برداشتن نظارت">×</button></span>';
          return '<div class="og-ovl">' + (O.length ? '<div><u>ناظرانِ او</u><div>' + O.map(k => chip(k, k, nameKey(n))).join('') + '</div></div>' : '')
            + (B2.length ? '<div><u>ناظرِ این افراد است</u><div>' + B2.map(k => chip(k, nameKey(n), k)).join('') + '</div></div>' : '') + '</div>'; })()
      + '<div class="og-rel"><u>رابطه با دیگری <small>یک نفر را انتخاب کنید و رابطه را بزنید؛ «ناظر» یعنی نظارت کارکردی بدون سرپرستی مستقیم</small></u>'
      +   '<select data-ogrelx="1" data-nons="1"><option value="">انتخاب شخص…</option>' + P.filter(x => nameKey(x) !== nameKey(n)).map(x => '<option value="' + esc(x) + '">' + esc(x) + (ogRoleOf(x) ? ' — ' + esc(ogRoleOf(x)) : '') + '</option>').join('') + '</select>'
      +   '<span><button type="button" class="mini" data-ogrel="sub">زیردستِ او</button><button type="button" class="mini" data-ogrel="peer">هم‌ترازِ او</button><button type="button" class="mini" data-ogrel="sup">بالادستِ او</button><button type="button" class="mini" data-ogrel="ovr">ناظرِ او</button><button type="button" class="mini" data-ogrel="ovd">زیر نظارت او</button></span></div>'
      + '<div class="og-acts"><button type="button" class="mini" data-ogsup="p:' + esc(nameKey(n)) + '" data-ogsupn="' + esc(n) + '">+ بالادست تازه</button>'
      + ((og.per.get(nameKey(n)) || {}).hide ? '<button type="button" class="mini go" data-ogphide="' + esc(n) + '" data-v="0">برگرداندن به چارت</button>' : '<button type="button" class="mini bad" data-ogphide="' + esc(n) + '" data-v="1">برداشتن از چارت</button>') + '</div>'
      + '<div class="ogp-fa"><button type="button" class="mini go" data-ogpsave="1">ذخیره</button><button type="button" class="mini" data-ogcancel="1">انصراف</button></div></div>';
  }
  /* تغییر رابطهٔ دو نفر در چارت: زیردست، هم‌تراز (همان سرپرست) یا بالادست (اگر او قبلاً بالای این شخص بود، جابه‌جا می‌شوند) */
  async function ogRelSet(n, x, rel){
    /* ناظر — بی‌تغییر در سرپرستی؛ ovr = n ناظرِ x، ovd = x ناظرِ n */
    if(rel === 'ovr' || rel === 'ovd'){ const a = nameKey(rel === 'ovr' ? n : x), b = nameKey(rel === 'ovr' ? x : n), R = ogRelCfg();
      R.ov = Object.assign({}, R.ov); R.ov[a] = (R.ov[a] || []).filter(k => k !== b).concat([b]); if(R.ov[b]) R.ov[b] = R.ov[b].filter(k => k !== a); await ogRelCfgSave(R); return; }
    const P = ogPeople();
    const upKey = m => { const u = (og.per.get(nameKey(m)) || {}).up || ''; if(u) return u; return ogParentOf(m, P) || ''; };
    /* بی‌بالادست = رأس گروه خودش (صریح)، نه «خودکار از سمت» که ممکن است دوباره همان زیردست قبلی را بالادست کند و حلقه بسازد */
    const setUp = async (m, up) => { const cur = og.per.get(nameKey(m)) || {}; if(!up){ try{ up = 'g:' + ((ogPersonInfo(m) || {}).side || 'pm'); }catch(e){ up = 'g:pm'; } } const o = {side: cur.side || '', up: up || '', fl: cur.fl || []}; const has = o.side || o.up || (o.fl && o.fl.length);
      await ogSaveRow(OG_PER_KIND, m, has ? o : null); if(has) og.per.set(nameKey(m), Object.assign({n: m}, o)); else og.per.delete(nameKey(m)); };
    const isAnc = (a, b) => { let k = b, g = 0; while(k && g++ < 30){ const u = upKey(k); if(!u || /^[exg]:/.test(u)) return false; if(nameKey(u) === nameKey(a)) return true; k = u; } return false; };
    if(rel === 'sub'){ if(isAnc(n, x)) await setUp(x, upKey(n)); await setUp(n, x); }
    else if(rel === 'peer'){ const u = upKey(x); if(u && !/^[exg]:/.test(u) && nameKey(u) === nameKey(n)) await setUp(x, upKey(n)); await setUp(n, nameKey(upKey(x)) === nameKey(n) ? upKey(n) : upKey(x)); }
    else if(rel === 'sup'){ if(isAnc(x, n)) await setUp(n, upKey(x)); await setUp(x, n); }
  }
  window.ogChartHtml = ogChartHtml;
  window.ogPersonInfo = ogPersonInfo;
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    const ps = t.closest('[data-ogpos]'); if(ps){ og.lib = false; og.sel = ps.dataset.ogpos; og.ed = ''; og.pm = ''; try{ permRepaint(); }catch(err){} return; }
    const pmb = t.closest('[data-ogpm]'); if(pmb){ og.pm = og.pm === pmb.dataset.ogpm ? '' : pmb.dataset.ogpm; try{ permRepaint(); }catch(err){} return; }
    const ed = t.closest('[data-ogedit]'); if(ed){ og.ed = og.ed === ed.dataset.ogedit ? '' : ed.dataset.ogedit; try{ permRepaint(); }catch(err){} return; }
    if(t.closest('[data-ognew]')){ og.sel = ''; og.ed = '__new'; const det = document.querySelector('.pp-d'); if(det) det.innerHTML = '<div class="pp-h" style="--sc:' + OG_SC.pm + '"><span class="pp-ic">+</span><div class="pp-ht"><b>سمت تازه</b><span class="pp-ch"><i>نام، طرف، واحد و سمت بالادست را تعیین کنید</i></span></div></div>' + ogPosFormHtml({n: '', side: 'pm'}); return; }
    if(t.closest('[data-ogcancel]')){ og.ed = ''; og.pm = ''; try{ permRepaint(); }catch(err){} ogRepaintChart(); return; }
    const tp = t.closest('[data-ogtpl]'); if(tp){ const x = ogPos(tp.dataset.ogtpl); if(!x) return; tp.disabled = true;
      try{ await ogApplyTpl([x]); permRepaint(); }catch(err){ tp.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const tpa = t.closest('[data-ogtplall]'); if(tpa){ tpa.disabled = true; try{ const n = await ogApplyTpl(ogTplMissing()); shrToast(toFa(n) + ' اجازه از قالب‌های پیشنهادی روشن شد'); permRepaint(); }catch(err){ tpa.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const sv = t.closest('[data-ogsave]'); if(sv){ const f = sv.closest('[data-ogform]'), v = k => String((f.querySelector('[data-ogf="' + k + '"]') || {}).value || '').trim();
      const n = v('n'); if(!n){ showDialog('warn', 'نام سمت', 'نام سمت را بنویسید.'); return; }
      const old = f.dataset.ogform, prev = og.pos.get(old) || {}, o = Object.assign({}, prev, {side: v('side') || 'pm', dept: v('dept'), up: v('up') === n ? '' : v('up')}); o.tier = +v('tier') || tierGuess(n, v('side') || 'pm'); delete o.us; if(v('us') && (v('side') || 'pm') === 'cons') o.us = v('us');
      { const ih = f.querySelector('[data-ogf="inh"]'); if(ih) o.inh = !!ih.checked; }
      const cpFrom = v('cp');
      { const on = parseInt(toEn(v('o')), 10); if(!isNaN(on)) o.o = on; }
      const base = OG_DEF.find(d => d.n === n); if(!base) o.tpl = (og.pos.get(old) || {}).tpl || [];
      sv.disabled = true;
      try{ if(old && old !== n && !OG_DEF.some(d => d.n === old)){ await ogSaveRow(OG_POS_KIND, old, null); og.pos.delete(old); }
        await ogSaveRow(OG_POS_KIND, n, o); og.pos.set(n, o); og.sel = n; og.ed = ''; ogDescC = null;
        /* سمت تازه: اجازه‌ها از سمت مشابه رونوشت می‌شود */
        if(cpFrom && cpFrom !== n){ const ks = PERM_CAPS.map(c => c.k).filter(k => permRolesOf(k).indexOf(cpFrom) !== -1 && permRolesOf(k).indexOf(n) === -1);
          for(let i = 0; i < ks.length; i += 6) await Promise.all(ks.slice(i, i + 6).map(k => permRoleSave(k, permRolesOf(k).concat([n])))); } ogLoad({[OG_POS_KIND]: Array.from(og.pos.entries()).map(([k, x]) => k + '¦' + JSON.stringify(x)), [OG_PER_KIND]: Array.from(og.per.values()).map(x => x.n + '¦' + JSON.stringify({side: x.side, up: x.up, fl: x.fl}))}); permRepaint(); }
      catch(err){ sv.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const dl = t.closest('[data-ogdel]'); if(dl){ if(!(await askConfirm('حذف سمت', '«' + dl.dataset.ogdel + '» از فهرست سمت‌ها برداشته می‌شود. سمت افرادی که این سمت را دارند دست نمی‌خورد.', 'حذف'))) return;
      try{ await ogSaveRow(OG_POS_KIND, dl.dataset.ogdel, null); og.pos.delete(dl.dataset.ogdel); ogDescC = null; og.sel = ''; og.ed = ''; permRepaint(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    /* چارت: ویرایش سرپرست، طرف و محدودهٔ هر نفر */
    const pr = null; if(pr){ const n = pr.dataset.ogper; og.ed = og.ed === 'p:' + n ? '' : 'p:' + n; ogRepaintChart(); const eb = document.querySelector('#reportView .ogc-ed'); if(eb) eb.scrollIntoView({block: 'nearest', behavior: 'smooth'}); return; }
    const fl = t.closest('[data-ogfl]'); if(fl){ fl.classList.toggle('on'); return; }
    const od = t.closest('[data-ogovdel]'); if(od){ const R = ogRelCfg(), a = od.dataset.ogovdel, b = od.dataset.ogovto; R.ov = Object.assign({}, R.ov); R.ov[a] = (R.ov[a] || []).filter(k => k !== b);
      try{ await ogRelCfgSave(R); const c = od.closest('.og-ovc'); if(c) c.remove(); ogRepaintChart(); try{ shrToast('نظارت برداشته شد'); }catch(e2){} }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const rb = t.closest('[data-ogrel]'); if(rb){ const f = rb.closest('[data-ogpform]'), n = f.dataset.ogpform, x = (f.querySelector('[data-ogrelx]') || {}).value || '';
      if(!x){ try{ shrToast('اول شخص را انتخاب کنید'); }catch(er){} return; }
      rb.disabled = true;
      try{ await ogRelSet(n, x, rb.dataset.ogrel); og.ed = ''; og.pm = ''; ogRepaintChart(); try{ permRepaint(); }catch(e2){} try{ shrToast(rb.dataset.ogrel === 'ovd' ? x + ' ناظرِ ' + n + ' شد' : n + ' ' + ({sub: 'زیردستِ', peer: 'هم‌ترازِ', sup: 'بالادستِ', ovr: 'ناظرِ'})[rb.dataset.ogrel] + ' ' + x + ' شد'); }catch(e2){} try{ const pp = document.querySelector('.ogc-pop'); if(pp) pp.remove(); }catch(e2){} }
      catch(err){ rb.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const pv = t.closest('[data-ogpsave]'); if(pv){ const f = pv.closest('[data-ogpform]'), n = f.dataset.ogpform;
      const sdS = f.querySelector('[data-ogpf="side"]');
      if(sdS && sdS.dataset.cosd != null && sdS.value !== sdS.dataset.cosd){ const r = await window.coSideApply(n, sdS.value); if(r === 'cancel') return; }
      const o = {side: sdS && sdS.dataset.cosd != null ? '' : sdS.value, up: f.querySelector('[data-ogpf="up"]').value, fl: Array.from(f.querySelectorAll('[data-ogfl].on')).map(b => b.dataset.ogfl)};
      const has = o.side || o.up || o.fl.length; pv.disabled = true;
      try{ const rs = f.querySelector('[data-ogpf="role"]'); if(rs && rs.value !== (rs.dataset.was || '')){ await savePerson(n, {role: rs.value || null}); try{ await loadPeople(true); }catch(e3){} }
        const as = f.querySelector('[data-ogpf="acc"]'); if(as){ await window.accApply(n, as); const L2 = window.accLvOf(as); if(String(L2) !== String(as.dataset.was || '')) await savePerson(n, {level: L2}); }
        { const ls = f.querySelector('[data-ogpf="lv"]'); if(ls){ const R = ogRelCfg(), v = +ls.value || 0; if((+R.lv[nameKey(n)] || 0) !== v){ R.lv = Object.assign({}, R.lv); R.lv[nameKey(n)] = v; await ogRelCfgSave(R); } } }
        await ogSaveRow(OG_PER_KIND, n, has ? o : null); if(has) og.per.set(nameKey(n), Object.assign({n}, o)); else og.per.delete(nameKey(n)); og.ed = ''; og.pm = ''; ogRepaintChart(); try{ permRepaint(); }catch(e2){} try{ shrToast('جایگاه ' + n + ' ذخیره شد'); }catch(e2){} }
      catch(err){ pv.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    if(t.closest('[data-ogprint]')){ try{ window.print(); }catch(err){} return; }
  });
  function permPanelHtml(){ return accPanelHtml(); }
  function permPanelHtml0(){
    /* فقط ادمین سامانه می‌تواند دسترسی‌ها را عوض کند، وگرنه هر کس با
       اجازهٔ «مدیریت کاربران» می‌توانست اجازهٔ خودش را بالا ببرد. */
    if(!isAdminUser()) return '';
    const q = pcState.q || '';
    const capOk = c => pcHit(c.t + ' ' + c.g + ' ' + (c.d || ''), q);
    const capsMain = PERM_CAPS.filter(c => c.g !== 'اعلان‌ها' && capOk(c));
    const changed = permMap ? Object.keys(permMap).filter(k => permDefault(k).join(',') !== (permMap[k] || []).slice().sort().join(',')).length : 0;
    const nOv = Object.values(permUserMap || {}).reduce((t, o) => t + Object.keys(o || {}).length, 0);
    const people = (peopleRows || []).filter(p => p.active !== false && !p.pending).map(p => p.name)
      .filter(n => !isAdminName(n)).sort((a, b) => String(a).localeCompare(String(b), 'fa'));
    const cntL = {}; people.forEach(n => { const L = levelOf(n); cntL[L] = (cntL[L] || 0) + 1; });
    
    let body = '';
    if(pcState.tab === 'mx'){
      body = permRoleMatrixHtml(c => capOk(c) && !ntIs(c));
    }else if(pcState.tab === 'lv'){
      body = permMatrixHtml(permPosMode() ? capsMain.filter(c => permIsBase(c.k)) : capsMain, 'lv');
    }else if(pcState.tab === 'nt'){
      /* اعلان‌ها با همان ماتریس سمت‌ها (یک مؤلفه): هر ستون یک سمت، هر ردیف یک اعلان؛ استثنای فردی در «افراد و استثناها» */
      body = permRoleMatrixHtml(c => capOk(c) && ntIs(c), 'اعلان')
        + '<div class="pc-note">اعلان‌های شخصی (تلنگر، نظر روی مورد خودش، موعد کار خودش، پیام) همیشه به خودِ شخص می‌رسد. برای یک نفر خاص: «افراد و استثناها».</div>';
    }else if(pcState.tab === 'rl' && pcState.rlv !== 'grid'){
      body = ogPosPanelHtml(capOk);
    }else if(pcState.tab === 'rl'){
      const roles = ROLE_LIST.filter(r => r && r !== '—');
      body = '<button type="button" class="pc2-alt back" data-pcrlv="">بازگشت به نمای سمت به سمت</button><div class="pc-note">به یک سمت، فارغ از سطح، اجازه بدهید. مثلاً «سرپرست کارگاه» جریمه را تأیید کند. هر کس آن سمت را داشته باشد این اجازه را می‌گیرد.</div>'
        + '<div class="pm-list2">' + pcGroups(PERM_CAPS.filter(capOk)).map(g => {
            let nOn = 0;
            const rows = g.items.map(c => {
              const on = permRolesOf(c.k); if(on.length) nOn++;
              return '<div class="pc-rr"><div class="pc-rt"><b>' + esc(c.t) + '</b></div><div class="pc-rc">'
                + roles.map(r => '<button type="button" class="pc-chip' + (on.indexOf(r) !== -1 ? ' on' : '') + '" data-pcr="' + esc(c.k) + '" data-role="' + esc(r) + '">' + esc(r) + '</button>').join('')
                + '</div></div>';
            }).join('');
            return pcGrpHtml('rl', g, rows, nOn ? '<em class="pm-gc">' + toFa(nOn) + ' با سمت</em>' : '');
          }).join('') + '</div>';
    }else{
      /* اگر عبارت با نام یا سمت کسی جور است، فهرست افراد فیلتر می‌شود و همهٔ اجازه‌ها دیده می‌شوند؛
         وگرنه همهٔ افراد و فقط اجازه‌های جور با عبارت */
      const pplHit = q ? people.filter(n => pcHit(n + ' ' + roleOf(n), q)) : [];
      const byPerson = pplHit.length > 0;
      const pplShown = byPerson ? pplHit : people;
      const who = pcState.who && pplShown.some(n => nameKey(n) === nameKey(pcState.who)) ? pcState.who : (pplShown[0] || '');
      pcState.who = who;
      const list = '<aside class="pp-l"><div class="pp-lh"><b>افراد</b><em>' + toFa(pplShown.length) + '</em></div>'
        + '<label class="pp-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" data-ppq placeholder="فیلتر افراد…" autocomplete="off"></label>'
        + '<div class="pp-ls"><div class="pp-g" style="--sc:var(--accent)">' + pplShown.map(n => { const no = Object.keys(permUserMap[nameKey(n)] || {}).length;
            return '<button type="button" class="pp-it pp-pi' + (nameKey(n) === nameKey(who) ? ' on' : '') + '" data-pcp="' + esc(n) + '" data-ppn="' + esc(n + ' ' + (roleOf(n) || '')) + '">' + avatarHtml(n, '', true).replace(' data-person=', ' data-np=').replace('role="button" tabindex="0"', '') + '<span class="pp-in"><b>' + esc(n) + '</b><small>' + esc(roleOf(n) || LEVEL_SHORT[levelOf(n)] || '') + '</small></span>' + (no ? '<em title="استثنای فردی">' + toFa(no) + '</em>' : '') + '</button>'; }).join('') + '</div></div></aside>';
      let det = '<div class="pc-none">کاربری نیست.</div>';
      if(who){
        const all = PERM_CAPS.filter(c => byPerson || capOk(c));
        const effOf = c => { try{ return canUser(who, c.k); }catch(e){ return false; } };
        const nHas = all.filter(effOf).length, nOvW = all.filter(c => permUserOf(who, c.k) != null).length;
        const f = pcState.f || 'all';
        const shown = all.filter(c => f === 'all' || (f === 'has' ? effOf(c) : f === 'no' ? !effOf(c) : permUserOf(who, c.k) != null));
        const fb = (k, t, n) => '<button type="button" class="' + (f === k ? 'on' : '') + '" data-pcf="' + k + '">' + t + ' <i>' + toFa(n) + '</i></button>';
        const I = (function(){ try{ return ogPersonInfo(who); }catch(e){ return {side: 'pm'}; } })();
        det = '<div class="pp-h" style="--sc:' + (OG_SC[I.side] || OG_SC.pm) + '">' + avatarHtml(who, '', true) + '<div class="pp-ht"><b>' + esc(who) + '</b><span class="pp-ch"><i class="sd">' + esc(OG_SIDE_T(I.side)) + '</i>' + (roleOf(who) ? '<i>' + esc(roleOf(who)) + '</i>' : '<i>بدون سمت</i>') + '<i>' + esc(LEVEL_SHORT[levelOf(who)] || '') + '</i></span></div></div>'
          + '<div class="pp-ks"><div><b>' + toFa(nHas) + '</b><u>اجازهٔ فعال از ' + toFa(all.length) + '</u></div><div><b>' + toFa(all.length - nHas) + '</b><u>بدون دسترسی</u></div><div' + (nOvW ? ' class="w"' : '') + '><b>' + toFa(nOvW) + '</b><u>استثنای فردی</u></div></div>'
          /* بخش‌های میز کار برای همین نفر: دادن، گرفتن یا خودکار (روی کلید اجازهٔ هر بخش) */
          + (function(){ let M = []; try{ M = window.wsModCaps ? window.wsModCaps() : []; }catch(e){} if(!M.length) return '';
              const stOf = m => { const ov = m.keys.map(k => permUserOf(who, k)), eff = m.keys.some(k => { try{ return canUser(who, k); }catch(e){ return false; } });
                const mode = ov.every(v => v == null) ? 'auto' : ov.every(v => v === false) ? 'off' : ov[0] === true ? 'on' : 'mix'; return {eff, mode}; };
              const R = M.map(m => ({m, st: stOf(m)})), nOn = R.filter(o => o.st.eff).length;
              return '<div class="pp-sec pp-mods"><div class="pp-sh"><b>بخش‌های میز کار</b><small>' + toFa(nOn) + ' از ' + toFa(R.length) + ' بخش را دارد · «بده» اجازهٔ پایهٔ همان بخش را به همین نفر می‌دهد؛ «بگیر» همهٔ اجازه‌های آن بخش را از او می‌گیرد</small></div><div class="pp-ml">'
                + R.map(({m, st}) => '<div class="pp-m2' + (st.eff ? ' on' : '') + (st.mode !== 'auto' ? ' x' : '') + '"><span class="pp-dot"></span><span class="pp-rt"><b>' + esc(m.t) + (m.off ? '<em class="off">خاموش در پروژه</em>' : '') + '</b><small>' + (st.mode === 'auto' ? (st.eff ? 'دارد، از سمتش' : 'ندارد، از سمتش') : st.mode === 'on' ? 'داده شده به همین نفر' : st.mode === 'off' ? 'گرفته شده از همین نفر' : 'استثنای جزئی') + '</small></span>'
                  + '<span class="pp-tri">' + [['auto', 'خودکار'], ['on', 'بده'], ['off', 'بگیر']].map(([v, t]) => '<button type="button" class="' + (st.mode === v ? 'on' : '') + '" data-pcmod="' + esc(m.k) + '" data-v="' + v + '">' + t + '</button>').join('') + '</span></div>').join('') + '</div></div>'; })()
          + '<div class="pp-sec"><div class="pp-sh"><b>دسترسی مؤثر</b><small>زیر هر اجازه آمده که از کجا آمده؛ برای استثنا «مجاز» یا «ممنوع» را بزنید</small></div>'
          + '<div class="pp-tb"><span class="pp-seg">' + fb('all', 'همه', all.length) + fb('has', 'دارد', nHas) + fb('no', 'ندارد', all.length - nHas) + fb('ov', 'استثناها', nOvW) + '</span></div>'
          + (shown.length ? '<div class="pp-gs">' + pcGroups(shown).map(g => {
              return '<section class="pp-pg"><div class="pp-pgh"><b>' + esc(g.g) + '</b><span>' + toFa(g.items.filter(effOf).length) + ' از ' + toFa(g.items.length) + '</span></div>'
                + g.items.map(c => { const ov = permUserOf(who, c.k), eff = effOf(c), why = permWhy(who, c.k);
                    const seg = (v, t) => '<button type="button" class="' + ((ov === v) ? 'on' : '') + '" data-pco="' + esc(c.k) + '" data-v="' + (v == null ? '' : (v ? '1' : '0')) + '">' + t + '</button>';
                    return '<div class="pp-r pp-ur' + (eff ? ' on' : '') + (ov != null ? ' x' : '') + '"><span class="pp-dot"></span><span class="pp-rt"><b>' + esc(c.t) + '</b><small class="pc-why' + (why.x ? ' x' : '') + '">' + esc(why.t) + '</small></span>'
                      + '<span class="pp-tri">' + seg(null, 'خودکار') + seg(true, 'مجاز') + seg(false, 'ممنوع') + '</span></div>'; }).join('') + '</section>'; }).join('') + '</div>' : '<div class="pc-none">موردی نیست.</div>')
          + '</div>';
      }
      body = '<div class="pp">' + list + '<section class="pp-d">' + det + '</section></div>';
    }
    /* در حالت سمت‌محور، وقتی همه سمت دارند «الگوهای پایه» لازم نیست (فقط برای افراد بی‌سمت معنا دارد) */
    const lvNeed = !permPosMode() || people.some(n => !permHasCatPos(n));
    const T = [['rl', PC_I.role, 'سمت‌ها'], ['mx', PC_I.lv, 'ماتریس'], ['us', PC_I.usr, 'افراد و استثناها'], ['nt', PC_I.bell, 'اعلان‌ها']].concat(lvNeed ? [['lv', PC_I.lv, 'الگوی افراد بی‌سمت']] : []);
    if(!lvNeed && pcState.tab === 'lv') pcState.tab = 'rl';
    const TD = {rl: 'هر سمت یک قالب اجازه دارد؛ مافوق، کار زیرمجموعه را هم می‌تواند. سمت تازه از «کتابخانه».', mx: 'همهٔ سمت‌ها کنار هم: هر خانه یعنی آن سمت آن کار را می‌تواند. خانهٔ کم‌رنگ = از زیرمجموعه.',
      us: 'دسترسی نهایی هر نفر و دلیلش؛ برای یک نفر خاص استثنا بگذارید (مجاز یا ممنوع).', nt: 'چه کسی کدام اعلان را می‌گیرد: بر اساس سمت، الگوی پایه یا نام.',
      lv: permPosMode() ? 'هر سمت بر اساس طرفش یک الگوی پایه دارد؛ در حالت سمت‌محور الگو فقط این کارهای مشترک را می‌دهد و بقیه از خود سمت می‌آید.' : 'هر سمت بر اساس طرفش (تیم پروژه، کارفرما، پیمانکار، مالک) یک الگوی پایه دارد: این‌جا کارهای هر الگو. پس از روشن کردن حالت سمت‌محور فقط پایهٔ مشترک از این‌جا می‌آید.'};
    let nPosN = 0; try{ nPosN = ogPositions().length; }catch(e){}
    const kp = (v, t) => '<span><b>' + toFa(v) + '</b><u>' + t + '</u></span>';
    return '<div class="pc pc2" id="permCenter">'
      + '<div class="pc2-hd"><div class="pc2-ht"><b>نقش‌ها و دسترسی</b><small>چه کسی چه کاری می‌کند و چه اعلانی می‌گیرد. ترتیب تصمیم: استثنای فردی ← سمت و زیرمجموعه‌اش ← الگوی پایهٔ سمت؛ مدیر سامانه همیشه همه‌چیز را دارد.</small></div>'
      +   '<div class="pc2-kp">' + kp(nPosN, 'سمت') + kp(people.length, 'نفر') + kp(PERM_CAPS.length, 'اجازه') + kp(nOv, 'استثنای فردی') + '</div></div>'
      + permSetupHtml(people)
      + '<nav class="pc2-tabs" role="tablist">' + T.map(([k, ic, t]) => '<button type="button" role="tab" class="' + (pcState.tab === k ? 'on' : '') + '" data-pctab="' + k + '">' + ic + '<span>' + t + '</span></button>').join('') + '</nav>'
      + '<p class="pc2-td">' + esc(TD[pcState.tab] || '') + '</p>'
      + (pcState.tab === 'lv' ? '<details class="pc-guide"><summary>الگوهای پایه و تعداد افراد<span>' + PERM_LEVELS.map(L => esc(PM_LV[L] || '') + ' ' + toFa(cntL[L] || 0)).join(' · ') + '</span></summary>'
      +   '<div class="pc-lvls2">' + PERM_LEVELS.map(L => '<div class="pc-lv2"><b>' + esc(LEVEL_SHORT[L] || '') + '<i>' + toFa(cntL[L] || 0) + ' نفر</i></b><small>' + esc(LV_DESC[L] || '') + '</small></div>').join('') + '</div></details>'
      + '<div class="pc-acts">' + (changed ? '<button type="button" class="mini" id="pmReset">بازگرداندن الگوها به پیش‌فرض</button>' : '')
      +   '<span class="pc-st">' + (changed ? toFa(changed) + ' اجازهٔ تغییرکرده' : 'الگوها پیش‌فرض') + '</span></div>' : '')
      + '<label class="pc-q pc2-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'
      +   '<input type="search" id="pcQ" placeholder="جست‌وجوی اجازه' + (pcState.tab === 'us' ? '، نام یا سمت' : '') + '… (مثلاً یادآور، اکسل، جریمه)" value="' + esc(q) + '" autocomplete="off">'
      +   (q ? '<button type="button" class="pc-qx" data-pcqx="1" aria-label="پاک کردن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>' : '') + '</label>'
      + '<div class="pc-body">' + body + '</div>'
      + '</div>';
  }
  /* کارت «راه‌اندازی دسترسی»: دو قدم به ترتیب — قالب سمت‌ها، بعد حالت سمت‌محور. وقتی هر دو انجام شد یک خط وضعیت. */
  /* خروجی دسترسی مؤثر هر نفر برای مقایسه با سرور تازه (backend/src/db/compare-access.ts) */
  window.permExport = function(){
    try{ const P = ogPeople(), caps = PERM_CAPS.map(c => c.k);
      const people = P.map(n => { const o = {}; caps.forEach(k => { try{ o[k] = !!canUser(n, k); }catch(e){ o[k] = false; } });
        let lv = null, rl = ''; try{ lv = levelOf(n); }catch(e){} try{ rl = String(roleOf(n) || ''); }catch(e){} return {name: n, level: lv, role: rl, caps: o}; });
      const data = {project: (window.pjCur && window.pjCur().name) || '', at: new Date().toISOString(), mode: permPosMode() ? 'position' : 'level', people};
      const b = new Blob([JSON.stringify(data, null, 1)], {type: 'application/json'}), a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'access-' + toEn(todayShamsi()).replace(/\//g, '-') + '.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      shrToast('خروجی دسترسی ' + toFa(people.length) + ' نفر ساخته شد');
    }catch(e){ showDialog('err', 'ساخته نشد', friendlyErr(e)); }
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-permexp]'); if(!b) return; e.preventDefault(); window.permExport(); });
  function permSetupHtml(people){ return permSetupHtml0(people) + '<div class="psu-exp"><button type="button" class="pp-btn" data-permexp>خروجی دسترسی‌ها برای انتقال</button><small>فایل دسترسی مؤثر هر نفر، برای مقایسه با سرور تازه پیش از روز انتقال</small></div>'; }
  function permSetupHtml0(people){
    const miss = ogTplMissing(), pos = permPosMode();
    if(!miss.length && pos) return '<div class="psu done"><span class="psu-ok">✓</span><b>دسترسی‌ها سمت‌محورند</b><small>هر نفر اجازه‌هایش را از سمتش (و زیرمجموعه) می‌گیرد.</small><button type="button" class="pp-btn" data-pmode="">برگشت به «سطح + سمت»</button></div>';
    const st = (n, done, t, d, act) => '<div class="psu-s' + (done ? ' ok' : '') + '"><span class="psu-n">' + (done ? '✓' : toFa(n)) + '</span><div><b>' + t + '</b><small>' + d + '</small></div>' + (done ? '' : act) + '</div>';
    return '<div class="psu"><div class="psu-h"><b>راه‌اندازی دسترسی‌ها</b><small>روش سامانه‌های بزرگ: منبع اصلی دسترسی «سمت» است</small></div>'
      + st(1, !miss.length, 'قالب اجازهٔ سمت‌ها', miss.length ? toFa(miss.length) + ' سمت قالب کامل ندارند. قالب = کارهای خاص سمت + آنچه اعضایش امروز دارند؛ کسی چیزی از دست نمی‌دهد.' : 'همهٔ سمت‌ها قالب کامل دارند.', '<button type="button" class="pp-btn pri" data-ogtplall="1">روشن کردن قالب‌ها</button>')
      + st(2, pos, 'حالت سمت‌محور', 'الگوی پایه فقط کارهای مشترک را بدهد و بقیه از خود سمت بیاید. قبل از روشن کردن، اثرش را نفربه‌نفر ببینید.', '<button type="button" class="pp-btn" data-pmpv="1">' + (pcState.mpv ? 'بستن پیش‌نمایش' : 'پیش‌نمایش') + '</button>')
      + (pcState.mpv && !pos ? permModePvHtml(people) : '') + '</div>';
  }
  function permModePvHtml(people){
    const I = permModeImpact(people);
    return '<div class="pmode-pv">' + (I.length ? '<p>این افراد اجازه‌هایی را که فقط از «الگوی پایه» داشتند از دست می‌دهند. اگر لازم است، اول قدم ۱ را بزنید یا به سمتشان اضافه کنید:</p>'
        + I.map(x => '<details><summary><b>' + esc(x.n) + '</b> · ' + esc(roleOf(x.n) || '') + ' — ' + toFa(x.lost.length) + ' اجازه</summary><div>' + x.lost.map(c => '<span>' + esc(c.t) + '</span>').join('') + '</div></details>').join('')
        : '<p>هیچ‌کس اجازه‌ای از دست نمی‌دهد.</p>') + '<button type="button" class="pp-btn pri" data-pmode="pos">روشن کردن حالت سمت‌محور</button></div>';
  }
  /* ماتریس سمت × اجازه (مثل سامانه‌های بزرگ): ستون‌ها سمت‌های یک طرف، ردیف‌ها اجازه‌ها؛ کلیک = روشن/خاموش برای آن سمت */
  function permRoleMatrixHtml(capOk, colT){
    /* «تیم طراحی» زبانهٔ جدا: سمت‌های تیم اصلی با بخش «طراحی» یا نام طراح/BIM؛ از زبانهٔ تیم مدیریت برداشته می‌شوند (بی‌تکرار) */
    const isDes = x => (x.side || 'pm') === 'pm' && (x.dept === 'طراحی' || /طراح|BIM/.test(x.n || ''));
    const sideOf = x => isDes(x) ? 'des' : (x.side || 'pm');
    const SIDES = [OG_SIDES[0], ['des', 'تیم طراحی']].concat(OG_SIDES.slice(1));
    const side = pcState.mxs || 'pm', L = ogPositions().filter(x => sideOf(x) === side).sort((a, b) => ogOrd(a) - ogOrd(b));
    const sides = SIDES.filter(([k]) => ogPositions().some(x => sideOf(x) === k));
    const caps = PERM_CAPS.filter(capOk).map(c => colT && c.ng ? Object.assign({}, c, {g: c.ng}) : c).sort((a, b) => colT ? NT_ORD.indexOf(a.ng || '') - NT_ORD.indexOf(b.ng || '') : 0);
    const inh = (x, k) => { if(!ogInhOn(x)) return ''; const R = permRolesOf(k); return ogDescOf(x.n).find(d => R.indexOf(d) !== -1) || ''; };
    const head = '<tr><th class="mx-c">' + (colT || 'اجازه') + '</th>' + L.map(x => { const H = window.ogHoldersOf(x.n); return '<th title="' + esc(x.n + (H.length ? ' — ' + H.join('، ') : ' — هنوز کسی این سمت را ندارد')) + '"' + (H.length ? '' : ' class="mx-emp"') + '><span>' + esc(x.n) + '</span>' + (H.length ? '<i class="mx-hd">' + H.slice(0, 3).map(n => avatarHtml(n, 'xs', true)).join('') + (H.length > 3 ? '<b>+' + toFa(H.length - 3) + '</b>' : '') + '</i>' : '') + '</th>'; }).join('') + '</tr>';
    const rows = pcGroups(caps).map(g => '<tr class="mx-g"><td colspan="' + (L.length + 1) + '">' + esc(g.g) + '</td></tr>'
      + g.items.map(c => { const R = permRolesOf(c.k), bs = !colT && permIsBase(c.k); return '<tr' + (bs ? ' class="mx-bs"' : '') + '><td class="mx-c"><b>' + esc(c.t) + '</b>' + (bs ? '<em>پایه: از سطح</em>' : '') + '</td>' + L.map(x => { const on = R.indexOf(x.n) !== -1, ih = on ? '' : inh(x, c.k);
          return '<td><button type="button" class="mx-b' + (on ? ' on' : ih ? ' ih' : '') + '" data-pcr="' + esc(c.k) + '" data-role="' + esc(x.n) + '" title="' + esc(x.n + ' — ' + c.t + (ih ? ' (از ' + ih + ')' : '')) + '" aria-pressed="' + on + '"></button></td>'; }).join('') + '</tr>'; }).join('')).join('');
    /* هیچ اجازه‌ای با جست‌وجو جور نیست: جدولِ خالیِ بی‌توضیح نه (به‌نظر «خراب» می‌آمد)؛ پیام و پاک کردن جست‌وجو */
    if(!caps.length) return '<div class="mx-sides">' + sides.map(([k, t]) => '<button type="button" class="' + (k === side ? 'on' : '') + '" data-mxs="' + k + '">' + esc(t) + '</button>').join('') + '</div><div class="pc-none mx-none"><b>' + (pcState.q ? 'هیچ ' + (colT || 'اجازه') + 'ای با «' + esc(pcState.q) + '» پیدا نشد' : 'اجازه‌ای تعریف نشده') + '</b>' + (pcState.q ? ' <button type="button" class="pp-btn" data-pcqx="1">پاک کردن جست‌وجو</button>' : '') + '</div>';
    return '<div class="mx-sides">' + sides.map(([k, t]) => '<button type="button" class="' + (k === side ? 'on' : '') + '" data-mxs="' + k + '">' + esc(t) + '</button>').join('') + '</div>'
      + (L.length ? '<div class="mx-w"><table class="mx-t"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div><p class="mx-lg"><i class="on"></i> مستقیم <i class="ih"></i> از زیرمجموعه <i></i> ندارد</p>' : '<div class="pc-none">این طرف سمتی ندارد.</div>');
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-mxs]'); if(!b) return; e.stopPropagation(); pcState.mxs = b.dataset.mxs; try{ permRepaint(); }catch(er){} }, true);
  /* کارت «منبع اصلی دسترسی» با پیش‌نمایش اثر تغییر حالت روی تک‌تک افراد */
  function permModeImpact(people){
    if(permPosMode()) return [];
    const out = [];
    people.forEach(n => { if(!permHasCatPos(n)) return; let L = 3; try{ L = levelOf(n); }catch(e){} if(L === 1) return;
      const lost = PERM_CAPS.filter(c => { if(permIsBase(c.k)) return false; const w = permWhy(n, c.k); return w.on && !w.x && !/^از سمت|زیرمجموعه/.test(w.t); });
      if(lost.length) out.push({n, lost}); });
    return out;
  }
  document.addEventListener('click', async e => { const t = e.target; if(!t.closest) return;
    const pv = t.closest('[data-pmpv]'); if(pv){ pcState.mpv = !pcState.mpv; try{ permRepaint(); }catch(er){} return; }
    const md = t.closest('[data-pmode]'); if(!md) return; let a = false; try{ a = isAdminUser(); }catch(er){} if(!a) return;
    const v = md.dataset.pmode; md.disabled = true;
    try{ await rulesPatch({accMode: v || null});
      pcState.mpv = false; shrToast(v ? 'حالت سمت‌محور روشن شد' : 'برگشت به «سطح + سمت»'); permRepaint();
    }catch(er){ md.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er)); } }, true);
  function permRepaint(){
    const pane = document.querySelector('[data-umpane="perm"]');
    if(!pane) return;
    const sc = pane.closest('.pg-body, .modal, [data-umpane]') || pane, st = sc.scrollTop, ls = pane.querySelector('.pp-ls, .rla-lsb'), lst = ls ? ls.scrollTop : 0, q = pane.querySelector('[data-ppq]'), qv = q ? q.value : '';
    pane.innerHTML = permPanelHtml();
    sc.scrollTop = st; const ls2 = pane.querySelector('.pp-ls, .rla-lsb'); if(ls2){ ls2.scrollTop = lst; const on = ls2.querySelector('.pp-it.on, .rla-it.on'); if(on && !lst) ls2.scrollTop = Math.max(0, on.offsetTop - ls2.offsetTop - 60); }
    const q2 = pane.querySelector('[data-ppq]'); if(q2 && qv){ q2.value = qv; q2.dispatchEvent(new Event('input', {bubbles: true})); }
  }
  let pcQT = null;
  document.addEventListener('input', e => {
    if(e.target.id !== 'pcQ') return;
    const v = e.target.value;
    clearTimeout(pcQT);
    pcQT = setTimeout(() => {
      pcState.q = v; permRepaint();
      const qi = document.getElementById('pcQ'); if(qi){ qi.focus(); qi.setSelectionRange(qi.value.length, qi.value.length); }
    }, 160);
  });
  document.addEventListener('click', async e => {
    const t = e.target;
    if(!t.closest || !t.closest('#permCenter')) return;
    const tb = t.closest('[data-pctab]');
    if(tb){ e.stopPropagation(); pcState.tab = tb.dataset.pctab; permRepaint(); return; }
    if(t.closest('[data-pcqx]')){ e.stopPropagation(); pcState.q = ''; permRepaint(); const qi = document.getElementById('pcQ'); if(qi) qi.focus(); return; }
    const pp = t.closest('[data-pcp]');
    if(pp){ e.stopPropagation(); pcState.who = pp.dataset.pcp; permRepaint(); return; }
    const pf = t.closest('[data-pcf]');
    if(pf){ e.stopPropagation(); pcState.f = pf.dataset.pcf; permRepaint(); return; }
    const rv = t.closest('[data-pcrlv]'); if(rv){ e.stopPropagation(); pcState.rlv = rv.dataset.pcrlv; permRepaint(); return; }
    const pfb = t.closest('[data-pcpf]'); if(pfb){ e.stopPropagation(); pcState.pf = pfb.dataset.pcpf; permRepaint(); return; }
    const nsl = t.closest('[data-ntsel]'); if(nsl && !t.closest('.hlp')){ e.stopPropagation(); pcState.nto = pcState.nto === nsl.dataset.ntsel ? '' : nsl.dataset.ntsel; permRepaint(); return; }
    const nto = t.closest('[data-ntop]'); if(nto){ e.stopPropagation(); pcState.nto = pcState.nto === nto.dataset.ntop ? '' : nto.dataset.ntop; permRepaint(); return; }
    const nxa = t.closest('[data-ntxadd]'), nxr = t.closest('[data-ntxrm]');
    if((nxa || nxr) && isAdminUser()){
      e.stopPropagation();
      const k = (nxa || nxr).dataset.k; let who = '', v = null;
      if(nxr) who = nxr.dataset.ntxrm;
      else{ const sel = t.closest('.nt2-add').querySelector('[data-ntxp]'); who = sel ? sel.value : ''; v = nxa.dataset.v === '1'; if(!who){ showDialog('warn', 'نفر را انتخاب کنید', 'از فهرست، شخصی را برای استثنا انتخاب کنید.'); return; } }
      try{ await permUserSave(who, k, v); permRepaint(); }catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      return;
    }
    if(!isAdminUser()) return;
    const ga = t.closest('[data-pcga]');
    if(ga){
      e.stopPropagation(); ga.disabled = true; ga.textContent = '…';
      const r = ga.dataset.role, on = ga.dataset.v === '1';
      try{ for(const c of PERM_CAPS.filter(c => c.g === ga.dataset.pcga)){ const cur = permRolesOf(c.k).slice(), i = cur.indexOf(r);
          if(on && i === -1){ cur.push(r); await permRoleSave(c.k, cur); } else if(!on && i !== -1){ cur.splice(i, 1); await permRoleSave(c.k, cur); } }
        permRepaint(); try{ syncTabs(); syncKindCaps(); syncWriteCaps(); }catch(e2){}
      }catch(err){ permRepaint(); showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      return;
    }
    /* بخش میز کار برای یک نفر: خودکار (برداشتن استثناها)، بده (اجازهٔ پایه)، بگیر (همهٔ اجازه‌های بخش) */
    const md = t.closest('[data-pcmod]');
    if(md){ e.stopPropagation(); const m = (window.wsModCaps ? window.wsModCaps() : []).find(x => x.k === md.dataset.pcmod); if(!m || !pcState.who) return; const v = md.dataset.v;
      md.parentElement.querySelectorAll('button').forEach(b => { b.disabled = true; });
      try{ for(let i = 0; i < m.keys.length; i++){ const k = m.keys[i]; const val = v === 'auto' ? null : v === 'off' ? false : (i === 0 ? true : null); if(permUserOf(pcState.who, k) !== val) await permUserSave(pcState.who, k, val); }
        permRepaint(); try{ syncTabs(); syncKindCaps(); syncWriteCaps(); }catch(e2){} try{ shrToast('«' + m.t + '» برای ' + pcState.who + ': ' + ({auto: 'خودکار', on: 'داده شد', off: 'گرفته شد'})[v]); }catch(e2){} }
      catch(err){ permRepaint(); showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      return; }
    const ro = t.closest('[data-pcr]');
    const ov = t.closest('[data-pco]');
    const sd = t.closest('[data-ntside]'), nrs = t.closest('[data-ntreset]');
    if(!ro && !ov && !sd && !nrs) return;
    e.stopPropagation();
    try{
      if(nrs){
        const k = nrs.dataset.ntreset; if(!await askConfirm('بازگرداندن به پیش‌فرض', 'سمت‌ها و افراد خاص این اعلان پاک می‌شوند و گیرنده‌ها از پیش‌فرض سامانه می‌آیند.', 'بازگرداندن')) return;
        await permRoleSave(k, []); for(const n of ((peopleRows || []).map(p => p.name).filter(Boolean))) if(permUserOf(n, k) != null) await permUserSave(n, k, null);
      }else if(sd){
        const k = sd.dataset.ntside, side = sd.dataset.side, on = sd.dataset.v === '1';
        let L = []; try{ L = ogPositions().filter(x => (x.side || 'pm') === side).map(x => x.n); }catch(er){}
        const cur = permRolesOf(k).filter(r => L.indexOf(r) === -1).concat(on ? L : []);
        await permRoleSave(k, cur);
      }else if(ro){
        const k = ro.dataset.pcr, r = ro.dataset.role;
        const cur = permRolesOf(k).slice();
        const i = cur.indexOf(r);
        if(i === -1) cur.push(r); else cur.splice(i, 1);
        await permRoleSave(k, cur);
      }else if(ov){
        const v = ov.dataset.v;
        await permUserSave(pcState.who, ov.dataset.pco, v === '' ? null : v === '1');
      }
      permRepaint();
      try{ syncTabs(); syncKindCaps(); syncWriteCaps(); }catch(e2){}
    }catch(err){ showDialog('err','ذخیره نشد', friendlyErr(err)); }
  }, true);

