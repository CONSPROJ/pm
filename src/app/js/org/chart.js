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
    const uk = new Set(P.map(nameKey)), pplOf = c => (Array.isArray(c && c.r) ? c.r : []).filter(x => x && x.n && !uk.has(nameKey(x.n))).map(x => ({n: x.n, r: x.r || ''}));
    /* کاربری که عضو یک طرف است و سرپرست دیگری ندارد، زیر کارت همان طرف می‌نشیند؛ طرفی که از چارت پنهان شده اعضایش را پنهان نمی‌کند */
    const teamK = new Map(); P.forEach(n => { if(par.get(n) || (og.per.get(nameKey(n)) || {}).up) return; const q = ckT(() => extPartyOf(n), '') || '', c = q && hrOf(q), k = normName((c && c.name) || q); if(!k || uk.has(nameKey(q)) || (c && uk.has(nameKey(c.name))) || (og.nodes.get('o:' + k) || {}).hide) return; teamK.set(nameKey(n), k); });
    const teamN = q => { const c = hrOf(q), k = normName((c && c.name) || q); return P.filter(n => teamK.get(nameKey(n)) === k).sort(byOrd); };
    const EXT = new Map(); { const seen = new Set();
      const addP = (nm, t) => { nm = String(nm || '').trim(); const c = hrOf(nm); if(!nm || (['emp', 'cons', 'own'].indexOf(t) === -1 && !(t === 'ctr' && c && (teamN(nm) || pplOf(c).length)))) return;
        const k = normName((c && c.name) || nm); if(seen.has(k) || uk.has(nameKey(nm))) return; seen.add(k);
        const ppl = pplOf(c);
        const t2 = t === 'cons' && c && (c.un === 'emp' || c.un === 'pm') ? c.un : t;
        const ro = (c && c.ro) || '';
        const d = t === 'cons' ? (ro || ('مشاور' + ((c && c.d) ? ' ' + c.d : ''))) : t === 'emp' ? (ro || (c && c.em ? 'کارفرما' : 'تیم کارفرما')) : (ro || (c && c.d) || '');
        if(!EXT.has(t2)) EXT.set(t2, []); EXT.get(t2).push({n: (c && c.name) || nm, d, ppl, em: t === 'emp' && !!(c && c.em), t}); };
      try{ (window.pjPartyPeople ? pjPartyPeople() : []).forEach(o => addP(o.n, o.t)); }catch(e){}
      try{ ctrContacts.forEach(c => { if(c && c.name && !ctrIsHidden(c.name)) addP(c.name, c.t || 'ctr'); }); }catch(e){} }
    /* مشاور: زیر بخشی که در سمت یا پرونده‌اش آمده (کارفرما یا مدیریت پیمان) */
    const dsd = n => { const I = ogPersonInfo(n); if(I.side !== 'cons') return I.side; const c = hrOf(n); return I.under || (c && (c.un === 'emp' || c.un === 'pm') ? c.un : '') || 'cons'; };
    const inExt = new Set(); EXT.forEach(a => a.forEach(e => inExt.add(normName(e.n)))); const teamIn = n => inExt.has(teamK.get(nameKey(n))), members = k => P.filter(n => teamK.get(nameKey(n)) === k).sort(byOrd);
    /* چیزی که هر نفر تأیید می‌کند، روی کارت خودش (org/approvers.js) */
    const apB = n => { const t = aprTag(n); return t ? '<em class="ogc-ap">' + icon('check') + '<u>' + esc(t) + '</u></em>' : ''; };
    const isOwnerUser = n => { const c = hrOf(n); return dsd(n) === 'emp' && !!(c && c.em); };
    const S = OG_SIDES.map(([k, t]) => ({k, t, all: P.filter(n => dsd(n) === k), roots: P.filter(n => dsd(n) === k && !par.get(n) && !teamIn(n)).sort(byOrd), ext: EXT.get(k) || []}))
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
    const EXTALL = new Map(); EXT.forEach((arr, t) => arr.forEach(e => { EXTALL.set(normName(e.n), {n: e.n, d: e.d, sc: OG_SC[t] || OG_SC.emp, ppl: e.ppl}); (e.ppl || []).forEach(q => EXTALL.set(normName(q.n), {n: q.n, d: q.r || '', sc: OG_SC[t] || OG_SC.emp})); }));
    let grpMoved = () => '';
    const moved = (key, sc) => grpMoved(key) + (cardFn ? P.filter(n => kup(n) === key).map(n => cardFn(n, 1)).join('') : '')
      + Array.from(EXTALL.entries()).filter(([k]) => OV(k).up === key).map(([k, e]) => extLi({n: e.n, d: e.d, ppl: e.ppl || []}, e.sc || sc, '', true)).join('');
    const xLis = (key, sc, d) => (d || 0) > 10 ? '' : moved(key, sc) + xKids(key).reverse().map(([id, x]) => { const c2 = x.sd ? OG_SC[x.sd] : sc;
      /* تیم/رشته: سرفصل (مثل قاب گروه) نه کارت شخص */
      if(x.team){ const inn = xLis('x:' + id, c2, (d || 0) + 1), nIn = (inn.match(/class="ogc-n/g) || []).length;
        return '<li><div class="ogc-g sm ogc-team" data-ogx="' + esc(id) + '" data-ogk="x:' + esc(id) + '" style="--sc:' + c2 + '"><b>' + esc(x.disc || x.n || '—') + '</b><small>' + (nIn ? toFa(nIn) + ' نفر' : 'رشته') + '</small>' + addB('x:' + id) + '</div>' + (inn ? '<ul>' + inn + '</ul>' : '') + '</li>'; }
      return '<li><div class="ogc-n x" data-ogx="' + esc(id) + '" data-ogk="x:' + esc(id) + '" style="--sc:' + c2 + '">' + avatarHtml(x.n || '؟', '', true) + '<b>' + esc(x.n || '—') + '</b><small>' + esc(x.r || '') + '</small>' + addB('x:' + id) + '</div>'
        + (function(){ const inn = xLis('x:' + id, c2, (d || 0) + 1); return inn ? '<ul>' + inn + '</ul>' : ''; })() + '</li>'; }).join('');
    const ul = (inner, key, sc) => { const xs = xLis(key, sc); return (inner || xs) ? '<ul>' + xs + (inner || '') + '</ul>' : ''; };
    const extLi = (e, sc, cls, here) => { const k = normName(e.n), ov = OV(k); if(ov.hide && !og.edit) return ''; if(ov.up && !here) return '';
      return '<li><div class="ogc-n ext' + (ov.hide ? ' og-hid' : '') + '" data-ogk="e:' + esc(k) + '" style="--sc:' + sc + '" ' + (og.edit ? 'data-ogext="' + esc(e.n) + '"' : 'data-hrprof="' + esc(e.n) + '"') + '>' + avatarHtml(e.n, '', true) + '<b>' + esc(e.n) + '</b><small>' + esc(ov.d || e.d || '') + '</small>' + apB(e.n) + addB('e:' + k) + '</div>'
      + ul((cardFn ? members(k).reverse().map(n => cardFn(n, 1)).join('') : '') + pplLi(e.ppl, sc), 'e:' + k, sc) + '</li>'; };
    const pplLi = (L, sc) => (L || []).slice().reverse().map(q => { const k2 = normName(q.n), o2 = OV(k2); if(o2.hide && !og.edit) return ''; if(o2.up) return '';
          return '<li><div class="ogc-n ext' + (o2.hide ? ' og-hid' : '') + '" data-ogk="e:' + esc(k2) + '" style="--sc:' + sc + '"' + (og.edit ? ' data-ogext="' + esc(q.n) + '"' : '') + '>' + avatarHtml(q.n, '', true) + '<b>' + esc(q.n) + '</b><small>' + esc(o2.d || q.r || '—') + '</small>' + apB(q.n) + addB('e:' + k2) + '</div>' + ul('', 'e:' + k2, sc) + '</li>'; }).join('');
    if(og.view === 'chart'){
      /* رنگ کارت = رنگ تیمی که کارت در آن نشسته (بالاترین بالادست)، نه طرفِ سمت خود شخص؛ زیردست آبی زیر مدیر سبز دیگر دیده نمی‌شود */
      const topSd = n => { let k = n, g = 0; while(par.get(k) && g++ < 40){ const u = P.find(x => nameKey(x) === nameKey(par.get(k))); if(!u) break; k = u; } return dsd(k); };
      const card = (n, d) => { const I = ogPersonInfo(n), K = d < 8 ? kids(n) : [], shut = og.col.has(nameKey(n)), fl = flTx(I);
        return '<li><div class="ogc-n' + ((og.per.get(nameKey(n)) || {}).hide ? ' og-hid' : '') + '" data-ogn="' + esc(n) + '" data-ogk="p:' + esc(nameKey(n)) + '" style="--sc:' + (OG_SC[topSd(n)] || OG_SC[I.side] || '#777') + '">'
          + avatarHtml(n, '', true) + '<b>' + esc(n) + '</b><small>' + esc(I.rl || 'بدون سمت') + '</small>' + (fl ? '<em>طبقه ' + esc(fl) + '</em>' : '') + apB(n)
          + (function(){ const lv = ogLvOf(n), O = ogOvOf(n); return ((og.edit || lv.set) && lv.t ? '<em class="ogc-lvb l' + lv.i + (lv.set ? '' : ' auto') + '" title="سطح سازمانی' + (lv.set ? '' : ' (خودکار از جایگاه)') + '">' + esc(lv.t) + '</em>' : '')
            + (O.length ? '<em class="ogc-ovb" title="ناظر (نظارت کارکردی): ' + esc(O.map(ogNameOfKey).join('، ')) + '">ناظر: ' + esc(ogNameOfKey(O[0])) + (O.length > 1 ? ' +' + toFa(O.length - 1) : '') + '</em>' : ''); })()
          + (K.length ? '<button type="button" class="ogc-tg' + (shut ? ' shut' : '') + '" data-ogtg="' + esc(n) + '" aria-label="' + (shut ? 'باز کردن' : 'جمع کردن') + ' زیرمجموعه">' + (shut ? '+' + toFa(cnt(n)) : '−') + '</button>' : '')
          + addB('p:' + nameKey(n)) + (og.edit ? '<button type="button" class="ogc-ed" data-ogpedit="1" title="ویرایش سمت، تیم و جایگاه">' + icon('pencil-simple') + '</button>' : '') + '</div>' + ul((K.length && !shut ? K.slice().reverse().map(k => card(k, d + 1)).join('') : '') + pplLi(pplOf(hrOf(n)), OG_SC[dsd(n)] || '#777'), 'p:' + nameKey(n), OG_SC[dsd(n)] || '#777') + '</li>'; };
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
          return '<li><div class="ogc-n own" data-ogk="e:' + esc(k2) + '"' + (o.ext ? (og.edit ? ' data-ogext="' + esc(o.n) + '"' : ' data-hrprof="' + esc(o.n) + '"') : '') + ' style="--sc:' + sc + '">' + avatarHtml(o.n, '', true) + '<b>' + esc(o.n) + '</b><small>' + esc(OV(k2).d || o.d || 'کارفرما') + '</small>' + apB(o.n) + addB('e:' + k2) + '</div>'
            + ul((o.ext ? rev(members(k2)) : rev(kids(o.n))).map(n => card(n, 1)).join('') + pplLi(pplOf(hrOf(o.n)), sc), 'e:' + k2, sc) + '</li>'; }).join('');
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
        return '<li><div class="ogl-n" style="--sc:' + (OG_SC[dsd(n)] || '#777') + '">' + avatarHtml(n, '', true) + '<span class="ogl-tx"><b>' + esc(n) + '</b><small>' + esc(I.rl || 'بدون سمت') + (fl ? ' · طبقه ' + esc(fl) : '') + '</small></span>' + apB(n)
          + (K.length ? '<button type="button" class="ogc-tg' + (shut ? ' shut' : '') + '" data-ogtg="' + esc(n) + '">' + (shut ? '+' + toFa(cnt(n)) : '−') + '</button>' : '') + '</div>'
          + uw((K.length && !shut ? K.map(k => node(k, d + 1)).join('') : '') + pplL(pplOf(hrOf(n)), OG_SC[dsd(n)] || '#777')) + '</li>'; };
      const extL = (e, sc) => '<li><div class="ogl-n ext" style="--sc:' + sc + '" data-hrprof="' + esc(e.n) + '">' + avatarHtml(e.n, '', true) + '<span class="ogl-tx"><b>' + esc(e.n) + '</b><small>' + esc(e.d || '') + '</small></span>' + apB(e.n) + '</div>' + uw(members(normName(e.n)).map(n => node(n, 1)).join('') + pplL(e.ppl, sc)) + '</li>';
      const uw = h => h ? '<ul>' + h + '</ul>' : '', pplL = (L, sc) => (L || []).map(q => '<li><div class="ogl-n ext" style="--sc:' + sc + '">' + avatarHtml(q.n, '', true) + '<span class="ogl-tx"><b>' + esc(q.n) + '</b><small>' + esc(q.r || '—') + '</small></span>' + apB(q.n) + '</div></li>').join('');
      const sec = (x, title, inner, cls) => '<section class="ogl-s' + (cls ? ' ' + cls : '') + '" style="--sc:' + OG_SC[x.k] + '"><div class="ogl-h"><i></i><b>' + esc(title) + '</b><span>' + toFa(x.all.length + extN(x)) + ' نفر</span></div><ul class="ogl-t">' + inner + '</ul></section>';
      let out = '';
      if(E || PM){
        const own = owners.length ? '<div class="ogl-own">' + owners.map(o => '<span class="ogc-o"' + (o.ext ? ' data-hrprof="' + esc(o.n) + '"' : '') + '>' + avatarHtml(o.n, '', true) + '<b>' + esc(o.n) + '</b><small>' + esc(o.d || 'کارفرما') + '</small>' + apB(o.n) + '</span>').join('') + '</div>' : '';
        if(E) out += '<section class="ogl-s" style="--sc:' + OG_SC.emp + '"><div class="ogl-h"><i></i><b>کارفرما</b><span>' + toFa(E.all.length + extN(E)) + ' نفر</span></div>' + own
          + '<ul class="ogl-t">' + empTeamRoots.map(n => node(n, 0)).join('') + ownerKids.map(n => node(n, 1)).join('') + empTeamExt.map(e => extL(e, OG_SC.emp)).join('') + owners.map(o => (o.ext ? members(normName(o.n)).map(n => node(n, 1)).join('') : '') + pplL(pplOf(hrOf(o.n)), OG_SC.emp)).join('') + '</ul></section>';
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
      + '<div class="ogc-lg">' + S.map(x => '<span style="--sc:' + OG_SC[x.k] + '"><i></i>' + esc(x.t) + '</span>').join('') + (adm ? '<small>ترتیب سمت‌ها، سرپرست و طبقات هر نفر در «مدیریت سامانه ← دسترسی‌ها» تعیین می‌شود</small>' : '') + '</div>'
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
