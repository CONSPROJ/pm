  /* ====== شرکت‌های بیرونی («شرکت من») و صف بررسی نقشه‌ها (تیم اصلی) — ۳۵۷ ====== */
  const DQ_OPEN = ['دریافت', 'در حال بررسی', 'نزد مشاور/کارفرما'];
  const dqSt = r => { try{ const rv = dsRevsOf(r), c = rv[rv.length - 1], L = (c.log || []).filter(x => x && x.st); return L.length ? L[L.length - 1].st : (String(pick(r, AD.dStatus) || '') || 'دریافت'); }catch(e){ return String(pick(r, AD.dStatus) || ''); } };
  const dqDate = r => { try{ const rv = dsRevsOf(r), c = rv[rv.length - 1], L = (c.log || []).filter(x => x && x.d); return L.length ? L[L.length - 1].d : (c.date || pick(r, AD.dDate) || ''); }catch(e){ return pick(r, AD.dDate) || ''; } };
  const dqAge = d => { try{ const a = faToDate(d), b = new Date(); if(!a || isNaN(a)) return null; return Math.max(0, Math.round((b - a) / 864e5)); }catch(e){ return null; } };
  const dqCls = st => DQ_OPEN.indexOf(st) !== -1 ? 'q' : (st === 'نیاز به اصلاح' || st === 'رد شده') ? 'bad' : (st === 'تأیید شده' || st === 'برای اجرا' || st === 'تأیید مشروط') ? 'ok' : 'mut';
  const dqDesigns = () => (adminAll || []).filter(x => x.kind === 'design' && x.row);
  /* ارسالی تیم بیرونی (مشاور/طراح): ثبت‌کننده حساب وصل‌شده به یک تیم بیرونی است، یا «طراح» سند همان تیم بیرونی است */
  const dqExt = r => { if(!r) return false; const by = String(pick(r, AD.eng) || ''); if(by && extParty.has(nameKey(by))) return true;
    const pt = pick(r, AD.dParty); if(!pt) return false; let hit = false; extParty.forEach(p => { if(!hit && coMatch(pt, p)) hit = true; }); return hit; };
  window.dqExt = dqExt;
  const dqRow = (x, showCo) => { const r = x.row, st = dqSt(r), d = dqDate(r), ag = DQ_OPEN.indexOf(st) !== -1 ? dqAge(d) : null, id = pick(r, AD.id);
    return '<button type="button" class="dq-r" data-dqgo="' + esc(id) + '"><span class="dq-c" dir="ltr">' + esc(pick(r, AD.dNo) || '—') + '</span><span class="dq-t"><b>' + esc(pick(r, AD.dTitle) || 'بدون عنوان') + '</b><small>' + esc([pick(r, AD.dDisc), 'ویرایش ' + toFa(pick(r, AD.dRev) || '0'), showCo ? pick(r, AD.dParty) : ''].filter(Boolean).join(' · ')) + '</small></span>'
      + '<span class="dq-s ' + dqCls(st) + '">' + esc(st || '—') + '</span>' + (ag != null ? '<span class="dq-a' + (ag > 7 ? ' late' : '') + '">' + toFa(ag) + ' روز</span>' : '<span class="dq-a">' + esc(toFa(d || '')) + '</span>') + '</button>'; };
  /* «افزودن عضو» از هر جا (دسترسی‌های پروژه، مدیریت کاربران): یک فرم واحد */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ivnew], #umAddBtn'); if(!b) return; e.preventDefault(); e.stopPropagation(); try{ window.invHubOpen('new'); }catch(er){} }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dqgo]'); if(!b) return; e.preventDefault(); const m = b.closest('.fx-bg, .modal-bg'); if(m) m.remove(); try{ gotoAdminItem('design', b.dataset.dqgo); }catch(er){} });
  /* صف بررسی نقشه‌ها: همهٔ نقشه‌های رسیده و در جریان، به تفکیک تیم، قدیمی‌ترین بالا */
  window.dqQueueOpen = function(){
    const Q = dqDesigns().filter(x => dqExt(x.row) && DQ_OPEN.indexOf(dqSt(x.row)) !== -1).map(x => ({x, ag: dqAge(dqDate(x.row)) || 0, co: String(pick(x.row, AD.dParty) || 'بدون تیم')})).sort((a, b) => b.ag - a.ag);
    const G = new Map(); Q.forEach(q => { if(!G.has(q.co)) G.set(q.co, []); G.get(q.co).push(q); });
    const late = Q.filter(q => q.ag > 7).length;
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    const TY = [['cons', 'طراحان و مشاوران'], ['emp', 'کارفرما'], ['ctr', 'پیمانکاران'], ['own', 'مالک']];
    const vis = adm ? '<div class="dq-vis"><b>نقشه‌های در حال بررسی را چه تیم‌هایی ببینند؟ <button type="button" class="mini" data-acrun="co" style="margin-inline-start:8px">همهٔ محدودیت‌های تیم‌ها</button></b><small>هر تیم همیشه نقشه‌های خودش و نقشه‌های تأییدشدهٔ همه را می‌بیند؛ این‌جا تعیین می‌کنید نقشه‌های هنوز تأییدنشدهٔ تیم‌های دیگر را هم ببیند یا نه.</small><span>'
      + TY.map(([t, lb]) => { const v = (function(){ const r = window.pmRule ? window.pmRule('coDraft.' + t, '') : ''; return r === '' || r == null ? CO_DRAFT_DEF[t] : r === '1'; })(); return '<label><input type="checkbox" data-codraft="' + t + '"' + (v ? ' checked' : '') + '> ' + lb + '</label>'; }).join('') + '</span></div>' : '';
    const html = '<div class="dq">' + vis + '<div class="dq-k"><span><b>' + toFa(Q.length) + '</b><u>در صف بررسی</u></span><span class="' + (late ? 'bad' : '') + '"><b>' + toFa(late) + '</b><u>بیش از ۷ روز</u></span><span><b>' + toFa(G.size) + '</b><u>تیم</u></span></div>'
      + (Q.length ? Array.from(G.entries()).map(([co, L]) => '<section class="dq-g"><h5>' + avatarHtml(co, 'xs', true) + esc(co) + '<em>' + toFa(L.length) + '</em></h5>' + L.map(q => '<div class="dq-it">' + dqRow(q.x, false) + dqActs(q.x) + '</div>').join('') + '</section>').join('') : '<div class="dq-empty">نقشه‌ای در صف بررسی نیست.</div>') + '</div>';
    fxModal('dqM', 'صف بررسی نقشه‌ها', 'نقشه‌ها و طرح‌هایی که مشاوران و طراحان بیرونی فرستاده‌اند و منتظر تصمیم تیم اصلی‌اند. «تأیید و انتشار» آن را برای همهٔ تیم‌ها قابل دیدن می‌کند؛ «نیاز به اصلاح» و «رد» با یادداشت فقط به همان تیم برمی‌گردد. با زدن عنوان، خود سند باز می‌شود.', html, true);
  };
  /* تصمیم روی ارسالی، همان‌جا در صف: تأیید (برای همه منتشر می‌شود)، تأیید مشروط، نیاز به اصلاح، رد — با یادداشت؛ ارسال‌کننده باخبر می‌شود */
  const DQ_ACTS = [['تأیید شده', 'تأیید و انتشار', 'ok'], ['تأیید مشروط', 'تأیید مشروط', 'ok2'], ['نیاز به اصلاح', 'نیاز به اصلاح', 'bad'], ['رد شده', 'رد', 'bad']];
  const dqActs = x => { let ok = false; try{ ok = can('tab.admin') && !coScopeMe(); }catch(e){} if(!ok) return ''; const id = pick(x.row, AD.id);
    return '<span class="dq-act">' + DQ_ACTS.map(([st, t, c]) => '<button type="button" class="dq-b ' + c + '" data-dqdo="' + esc(id) + '" data-st="' + esc(st) + '">' + t + '</button>').join('') + '</span>'; };
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-dqdo]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const id = b.dataset.dqdo, st = b.dataset.st, r = (typeof rowMap !== 'undefined' && rowMap.get(id, 'design')) || ((adminAll || []).find(a => a.kind === 'design' && String(pick(a.row, AD.id)) === String(id)) || {}).row; if(!r) return;
    let note = ''; if(st !== 'تأیید شده'){ note = window.prompt('یادداشت برای ' + (pick(r, AD.dParty) || 'طراح') + ' (چه چیزی باید اصلاح شود؟):', ''); if(note === null) return; }
    const box = b.closest('.dq-it'); if(box) box.classList.add('busy');
    const ok = await sendAction({action: 'update', target: 'design', id, values: {'وضعیت مدرک': st, __dsDate: todayShamsi(), __dsNote: note}});
    if(!ok){ if(box) box.classList.remove('busy'); showDialog('err', 'ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); return; }
    try{ const by = String(pick(r, AD.eng) || ''), tm = extParty.get(nameKey(by)) || ''; const to = new Set([by].concat(tm ? coMembers(tm).map(u => (window.listNamesAll ? window.listNamesAll() : []).find(a => nameKey(a) === u) || u) : []).filter(Boolean));
      for(const n of to) await nudgeTo(n, 'design', (pick(r, AD.dNo) || pick(r, AD.dTitle) || 'نقشه') + ' — ' + st, note || (st === 'تأیید شده' ? 'نقشه تأیید و برای همهٔ تیم‌ها منتشر شد.' : ''), id).catch(() => {}); }catch(er){}
    try{ if(window.ntCc && !slaQuiet('d', st)) window.ntCc('notif.ds', 'نقشه ' + st + ': ' + (pick(r, AD.dNo) || pick(r, AD.dTitle) || ''), (pick(r, AD.dParty) || '') + ' — ' + (pick(r, AD.dTitle) || '') + ' ' + st + '.', [String(pick(r, AD.eng) || '')]); }catch(er){}
    try{ Object.assign(r, {'وضعیت مدرک': st}); }catch(er){}
    if(box){ box.classList.remove('busy'); box.classList.add('done'); const a = box.querySelector('.dq-act'); if(a) a.innerHTML = '<i class="dq-dn">' + esc(st) + ' ✓</i>'; }
    try{ shrToast(st === 'تأیید شده' ? 'تأیید شد و برای همه منتشر شد' : 'ثبت شد و به طراح خبر داده شد'); }catch(er){} try{ clearNetCache(); setTimeout(loadAdmin, 400); }catch(er){} }, true);
  /* اسناد طراحی ارسالیِ تیم‌های بیرونی در فهرست اسناد با رنگ و برچسب جدا */
  uiSync(() => { try{ document.querySelectorAll('.adm-design[data-id]:not([data-dqx]), .afr[data-afrkind="design"][data-id]:not([data-dqx])').forEach(el => { el.dataset.dqx = '1'; const r = (typeof rowMap !== 'undefined' && rowMap.get(el.dataset.id, 'design')) || null; if(!r || !dqExt(r)) return;
      el.classList.add('dq-ext'); const h = el.querySelector('.afr-ttl, .rv-h, .adm-h, b, .t'); const tag = document.createElement('i'); tag.className = 'dq-xtag'; tag.textContent = 'ارسالی ' + (pick(r, AD.dParty) || 'مشاور'); (h || el).appendChild(tag); }); }catch(e){} }, 2500);
  /* نوار صف بررسی روی خانهٔ تیم اصلی (فقط اگر چیزی در صف باشد) */
  window.dqStripHtml = function(){ let co = ''; try{ co = coScopeMe(); }catch(e){}
    const C = window.ibCorPending ? window.ibCorPending() : [], KN = {letter:'نامه', statement:'صورت وضعیت', contract:'قرارداد'};
    const kc = {}; C.forEach(o => { kc[o.t] = (kc[o.t] || 0) + 1; });
    const cor = C.length ? '<button type="button" class="dq-strip h3-a" data-ibcorq="1"><i>' + toFa(C.length) + '</i><span><b>مکاتبات منتظر بررسی</b><small>' + Object.keys(kc).map(k => toFa(kc[k]) + ' ' + (KN[k] || 'مورد')).join(' · ') + '</small></span><em>بررسی</em></button>' : '';
    let adm = false; try{ adm = !co && can('tab.admin'); }catch(e){}
    if(!adm){ const T2 = (window.ibTrPending ? window.ibTrPending() : []); return cor + (T2.length ? '<button type="button" class="dq-strip h3-a" data-ibtrq="1"><i>' + toFa(T2.length) + '</i><span><b>ترانسمیتال منتظر شما</b><small>' + toFa(T2.reduce((a, o) => a + ((o.docs || []).length || 1), 0)) + ' مدرک طراحی</small></span><em>بررسی</em></button>' : ''); }
    let trTile = false; try{ trTile = !!(window.matchMedia && matchMedia('(min-width:1180px)').matches) && htSel(false).indexOf('trn') !== -1; }catch(e){}
    const T = window.ibTrPending && !trTile ? window.ibTrPending() : [];
    const tr = T.length ? '<button type="button" class="dq-strip h3-a" data-ibtrq="1"><i>' + toFa(T.length) + '</i><span><b>ترانسمیتال منتظر تأیید</b><small>' + toFa(T.reduce((a, o) => a + ((o.docs || []).length || 1), 0)) + ' مدرک طراحی</small></span><em>بررسی و تأیید ‹</em></button>' : '';
    const Q = dqDesigns().filter(x => dqExt(x.row) && DQ_OPEN.indexOf(dqSt(x.row)) !== -1); if(!Q.length) return cor + tr;
    const late = Q.filter(x => (dqAge(dqDate(x.row)) || 0) > 7).length, cos = new Set(Q.map(x => String(pick(x.row, AD.dParty) || ''))).size;
    return cor + tr + '<button type="button" class="dq-strip h3-a" data-dqopen="1"><i>' + toFa(Q.length) + '</i><span><b>نقشه در صف بررسی</b><small>از ' + toFa(cos) + ' تیم' + (late ? ' · <s>' + toFa(late) + ' مورد بیش از ۷ روز</s>' : '') + '</small></span><em>باز کردن صف ‹</em></button>'; };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-dqopen]')){ e.preventDefault(); window.dqQueueOpen(); } });
  document.addEventListener('change', async e => { const c = e.target.closest && e.target.closest('[data-codraft]'); if(!c) return; c.disabled = true;
    try{ await window.coDraftSet(c.dataset.codraft, c.checked); shrToast('ثبت شد'); }catch(er){ c.checked = !c.checked; showDialog('err', 'ثبت نشد', friendlyErr(er)); } finally{ c.disabled = false; } });
  /* آخرین نقشه‌های منتشرشده (تأییدشده) همهٔ تیم‌ها، آخرین ویرایش هر شماره، به تفکیک رشته */
  window.dqLatestOpen = function(){
    const M = new Map(); dqDesigns().forEach(x => { const st = dqSt(x.row); if(dqCls(st) !== 'ok') return; const k = String(pick(x.row, AD.dNo) || pick(x.row, AD.id)); const o = M.get(k); const rv = parseInt(toEn(String(pick(x.row, AD.dRev) || '0')), 10) || 0; if(!o || rv >= o.rv) M.set(k, {x, rv}); });
    const G = new Map(); Array.from(M.values()).forEach(o => { const d = String(pick(o.x.row, AD.dDisc) || 'سایر'); if(!G.has(d)) G.set(d, []); G.get(d).push(o.x); });
    const html = '<div class="dq">' + (G.size ? Array.from(G.entries()).sort((a, b) => a[0].localeCompare(b[0], 'fa')).map(([d, L]) => '<section class="dq-g"><h5>' + esc(d) + '<em>' + toFa(L.length) + '</em></h5>' + L.map(x => dqRow(x, true)).join('') + '</section>').join('') : '<div class="dq-empty">هنوز نقشهٔ تأییدشده‌ای منتشر نشده است.</div>') + '</div>';
    fxModal('dqL', 'آخرین نقشه‌های پروژه', 'فقط آخرین ویرایش تأییدشدهٔ هر نقشه؛ نسخه‌های قدیمی و نقشه‌های در حال بررسی اینجا نمی‌آیند.', html, true);
  };
  /* اسناد تیم من: نقشه‌ها (با وضعیت)، نامه‌ها، قرارداد و صورت وضعیت */
  window.dqMineOpen = function(tab){
    const co = coScopeMe(); const A = (adminAll || []).filter(x => x.row && (x.kind !== 'design' || coMatch(pick(x.row, AD.dParty), co)));
    const T = [['design', 'نقشه‌های ما'], ['letter', 'نامه‌ها'], ['contract', 'قراردادها'], ['statement', 'صورت وضعیت‌ها']].filter(([k]) => A.some(x => x.kind === k) || k === 'design');
    tab = tab || 'design';
    const body = tab === 'design' ? A.filter(x => x.kind === 'design').map(x => dqRow(x, false)).join('')
      : A.filter(x => x.kind === tab).map(x => { const r = x.row, t = tab === 'letter' ? pick(r, AD.lSubject) : tab === 'contract' ? (pick(r, AD.cTitle) || pick(r, AD.cSubject)) : pick(r, AD.sName), no = tab === 'letter' ? pick(r, AD.lNo) : tab === 'contract' ? pick(r, AD.cNo) : pick(r, AD.sNo), d = pick(r, AD.lDate) || pick(r, AD.cDate) || pick(r, AD.sDate) || pick(r, AD.date);
          return '<button type="button" class="dq-r" data-dqgo2="' + esc(tab + '|' + pick(r, AD.id)) + '"><span class="dq-c">' + esc(toFa(no || '—')) + '</span><span class="dq-t"><b>' + esc(t || '—') + '</b></span><span class="dq-a">' + esc(toFa(d || '')) + '</span></button>'; }).join('');
    const html = '<div class="dq"><div class="dq-tabs">' + T.map(([k, t]) => '<button type="button" class="' + (k === tab ? 'on' : '') + '" data-dqmine="' + k + '">' + t + ' <u>' + toFa(A.filter(x => x.kind === k).length) + '</u></button>').join('') + '</div>' + (body || '<div class="dq-empty">موردی نیست.</div>') + '</div>';
    const old = document.getElementById('dqMy'); if(old) old.remove();
    fxModal('dqMy', 'اسناد ' + co, 'فقط اسنادی که مال تیم شماست', html, true);
  };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-dqmine]'); if(t){ e.preventDefault(); window.dqMineOpen(t.dataset.dqmine); return; }
    const g = e.target.closest && e.target.closest('[data-dqgo2]'); if(g){ e.preventDefault(); const [k, id] = g.dataset.dqgo2.split('|'); const m = g.closest('.fx-bg, .modal-bg'); if(m) m.remove(); try{ gotoAdminItem(k, id); }catch(er){} } });
  /* نوعی که مدیر برای تیم تعیین کرده مقدم است */
  const coIsCtr = co => { { const t0 = coTeamT.get(co); if(t0) return t0 === 'ctr'; } let t = ''; try{ t = ctrTypeOf(co) || ''; }catch(e){} if(t) return t === 'ctr'; return !dqDesigns().some(x => coMatch(pick(x.row, AD.dParty), co)); };
  window.coIsCtr = coIsCtr;
  /* ارسال رسمی یک شرکت بیرونی: خانه، بالای «اسناد» و پورتال همه از همین فهرست می‌خوانند و فقط آنچه برای نوع آن شرکت باز است می‌آید (docNew.*) */
  const EXT_SEND = [['design', 'ارسال نقشه و مدارک', '<path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>'], ['statement', 'ارسال صورت وضعیت', '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>'], ['letter', 'ارسال نامه', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>']];
  const extType = co => coTeamT.get(co) || (coIsCtr(co) ? 'ctr' : coTypeOf(co));
  const extSendHtml = (co, cls) => EXT_SEND.filter(([k]) => docNewRule(k, extType(co))).map(([k, t, d]) => '<button type="button" class="' + (cls || '') + (k === 'letter' ? '' : ' pri') + '" data-ibnew="' + k + '">' + svgIc(d, '1.9') + '<span>' + t + '</span></button>').join('');
  /* «شرکت من» روی خانه: یک پنل برای همهٔ شرکت‌های بیرونی (پیمانکار، طراح و مشاور، کارفرما، مالک) و نمایندهٔ پیمانکار */
  window.coPanelHtml = function(){ const me0 = coScopeMe(); if(me0 && window.coSpaceCur()) return coSpacePanelHtml(me0); const co = me0 || ctrOfRep(activeUserName()); if(!co) return '';
    const ctr = extType(co) === 'ctr', D = ctr ? [] : dqDesigns().filter(x => coMatch(pick(x.row, AD.dParty), co)), n = c => D.filter(x => dqCls(dqSt(x.row)) === c).length, S = window.ibMineStat ? window.ibMineStat() : {all: 0, q: 0, news: 0};
    const b = (at, t, d) => '<button type="button" ' + at + '>' + svgIc(d, '1.9') + '<span>' + t + '</span></button>', k = (c, at, v, t) => '<button type="button" class="' + c + '" ' + at + '><b>' + toFa(v) + '</b>' + t + '</button>', nIn = window.cdMineCount ? window.cdMineCount() : 0;
    return '<section class="h3-sec co-pn co-pn2 h3-a" style="--i:2"><div class="co-h"><span class="co-av">' + avatarHtml(co, 'sm', true) + '</span><span class="co-t"><small>شرکت من · ' + (PTL_TL[extType(co)] || 'طرف پروژه') + '</small><b>' + esc(co) + '</b></span>'
      + '<span class="co-k2">' + (D.length ? k('q', 'data-copo="mine"', n('q'), 'نقشه در بررسی') + k('bad', 'data-copo="mine"', n('bad'), 'نیاز به اصلاح') + k('ok', 'data-copo="mine"', n('ok'), 'تأییدشده') : k('q', 'data-dshw="mine"', S.q, 'ارسالی در بررسی') + (S.news ? k('ok', 'data-dshw="news"', S.news, 'نتیجهٔ تازه') : '')) + '</span></div>'
      + '<div class="co-a2">' + extSendHtml(co) + b('data-dshw="mine"', 'ارسالی‌های ما', '<path d="M4 6h16M4 12h16M4 18h10"/>')
      + (ctr ? b('data-copo="work"', 'کارکرد ما', '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>')
        : b('data-copo="latest"', 'آخرین نقشه‌های پروژه', '<path d="M4 4h16v16H4z"/><path d="M4 9h16M9 9v11"/>') + b('data-copo="mine"', 'اسناد ما', '<path d="M4 4h6l2 3h8v13H4z"/>') + b('data-cdgo="1"', 'اسناد داخلی تیم' + (nIn ? ' <i class="co-swn">' + toFa(nIn) + '</i>' : ''), '<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6"/>'))
      + window.ptlBtnHtml('', 'co-ptl') + '</div></section>'; };
  /* نوار «اسناد من در پروژه» بالای اسناد برای تیم‌های بیرونی: کارِ بعدی با نام خودش، و آنچه منتظر اوست */
  /* در «سازمان من» اسناد رسمی پروژه بارگذاری نمی‌شوند؛ «اسناد» همان اسناد داخلی تیم است (پیمانکار: پیام و رفتن به فضای پروژه) */
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#tabAdmin, #tabBar [data-sbadm], [data-lndadm], .bn-it[data-tab="admin"], [data-tab="admin"]'); if(!t) return;
    let sp = ''; try{ sp = window.coSpaceCur ? window.coSpaceCur() : ''; }catch(er){} if(!sp) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if(!coIsCtr(sp)){ try{ window.cdOpen('all'); }catch(er){} return; }
    showDialog('info', 'اسناد رسمی در فضای پروژه است', 'صورت وضعیت، نامه و قرارداد در «فضای پروژه» دیده و فرستاده می‌شوند؛ «سازمان من» برای کارهای داخلی تیم است.'); }, true);
  window.dsHubPaint = function(){ const BB = document.querySelectorAll('.ds-hub-slot'); if(!BB.length) return; const co = coScopeMe();
    if(!co || (window.coSpaceCur && window.coSpaceCur())){ BB.forEach(B => { if(B.innerHTML){ B.innerHTML = ''; B.__h = ''; } }); return; }
    const acts = extSendHtml(co) + (coTypeOf(co) === 'cons' ? '<button type="button" data-cdgo="1">' + svgIc('<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6"/>', '1.9') + 'اسناد داخلی تیم</button>' : '');
    const apv = window.apvCount ? window.apvCount('ib') : 0, cor = (window.ibCorPending ? window.ibCorPending() : []).length + (window.ibTrPending ? window.ibTrPending() : []).length, me = window.ibMineStat ? window.ibMineStat() : {all: 0, q: 0, news: 0};
    const W = [['apv', 'منتظر تأیید من', apv, apv ? 'hot' : ''], ['in', 'مکاتبات منتظر من', cor, cor ? 'hot' : ''], ['mine', 'ارسالی‌های من', me.all, '', me.q ? toFa(me.q) + ' در بررسی' : ''], ['news', 'نتیجهٔ تازه', me.news, me.news ? 'ok' : '']].filter(x => x[0] !== 'news' || x[2]);
    const h = '<section class="dsh-hub"><div class="dsh-hh"><span class="dsh-av">' + avatarHtml(co, 'sm', true) + '</span><span><b>اسناد من در پروژه</b><small>' + esc(co) + ' · فقط اسناد مربوط به تیم شما و آنچه با شما به اشتراک گذاشته شده</small></span></div>'
      + (acts ? '<div class="dsh-act">' + acts + '</div>' : '')
      + '<div class="dsh-w">' + W.map(([k, tt, n, c, sub]) => '<button type="button" class="' + c + '" data-dshw="' + k + '"><b>' + toFa(n) + '</b><u>' + tt + '</u>' + (sub ? '<small>' + sub + '</small>' : '') + '</button>').join('') + '</div></section>';
    BB.forEach(B => { if(B.__h !== h){ B.innerHTML = h; B.__h = h; } }); };
  /* فقط وقتی دیده می‌شود */
  uiSync(() => { try{ if(Array.from(document.getElementsByClassName('ds-hub-slot')).some(B => B.offsetParent)) window.dsHubPaint(); }catch(e){} }, 3000);
  document.addEventListener('click', e => { const t = e.target; if(!t.closest) return;
    const nw = t.closest('[data-ibnew]'); if(nw){ e.preventDefault(); try{ window.ibNewOf(nw.dataset.ibnew); }catch(er){} return; }
    const w = t.closest('[data-dshw]'); if(!w) return; e.preventDefault(); const k = w.dataset.dshw;
    try{ if(k === 'apv'){ window.wsSet ? (switchTab('tasks'), setTimeout(() => window.wsSet('apv'), 60)) : null; return; } window.umOpenIb(k === 'in' ? 'in' : 'mine', ''); }catch(er){} });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-copo]'); if(!b) return; e.preventDefault(); const g = b.dataset.copo;
    if(g === 'latest') return window.dqLatestOpen(); if(g === 'mine') return window.dqMineOpen('design');
    /* کارکرد: پروندهٔ خود پیمانکار */
    const x = document.createElement('button'); x.type = 'button'; x.dataset.hrprof = ctrOfRep(activeUserName()); x.hidden = true; document.body.appendChild(x); x.click(); setTimeout(() => x.remove(), 0); });
  /* میز طراحی روی خانهٔ طراحان تیم اصلی: ارسال نقشه در یک کلیک، وضعیت نقشه‌های خودم، آخرین نقشه‌های منتشرشده و صف بررسی.
     چه کسی: عضو تیم اصلی (نه تیم بیرونی؛ آن‌ها «شرکت من» دارند) که سند طراحی ثبت می‌کند و یا پروژه در مرحلهٔ طراحی است یا سمتش طراحی/رشته‌ای است */
  const dsIsDesigner = () => { let me = ''; try{ me = activeUserName(); }catch(e){} if(!me) return false; try{ if(coScopeMe()) return false; if(!can('tab.admin') || !(can('write.adm') || can('ds.submit'))) return false; }catch(e){ return false; }
    let dz = false; try{ dz = !!window.pjIsDesign(); }catch(e){} if(dz) return true;
    const rl = String((function(){ try{ return roleOf(me) || ''; }catch(e){ return ''; } })());
    /* «طراح بودن» از اجازهٔ «میز طراحی» (سمت‌های پیش‌فرضش از کنسول قابل تغییر)، نه متن سخت‌کد */
    try{ const ov = permUserOf(me, 'ds.desk'); if(ov != null) return ov; { const t = permPosTrace(rl, 3, 'ds.desk'); if(t && t.by === 'role') return true; } }catch(e){}
    let D = []; try{ window.discCatalog().forEach(([m, sub]) => { D.push(m); sub.forEach(x => D.push(x)); }); }catch(e){} return D.some(d => rl.indexOf(d) !== -1); };
  /* میز طراحی: بلوک‌ها قابل انتخاب برای هر نفر (siteLogM.dsDesk): وضعیت، نقشه‌های اخیر، پیشرفت رشته‌ها، میان‌برها */
  const DSD_B = [['kpi', 'وضعیت نقشه‌های من'], ['recent', 'نقشه‌های اخیر من'], ['disc', 'پیشرفت رشته‌ها'], ['links', 'میان‌برها']];
  const dsdCfg = () => { try{ const v = JSON.parse(localStorage.getItem(pjLs('siteLogM.dsDesk')) || 'null'); if(v && typeof v === 'object') return v; }catch(e){} return {kpi: 1, recent: 1, disc: 1, links: 1}; };
  window.dsDeskHtml = function(){ if(!dsIsDesigner()) return ''; const me = activeUserName(), C = dsdCfg();
    const all = dqDesigns(), mine = all.filter(x => nameKey(String(pick(x.row, AD.eng) || '')) === nameKey(me)), n = c => mine.filter(x => dqCls(dqSt(x.row)) === c).length;
    let rev = false; try{ rev = can('tab.admin') && all.some(x => dqExt(x.row)); }catch(e){}
    const I = d => svgIc(d, '1.9');
    const ST = {q: 'در بررسی', bad: 'نیاز به اصلاح', ok: 'تأییدشده', mut: 'سایر'};
    const recent = mine.slice().sort((x, y) => String(dqDate(y.row) || '').localeCompare(String(dqDate(x.row) || ''))).slice(0, 5);
    const D = new Map(); all.forEach(x => { String(pick(x.row, AD.dDisc) || 'بدون رشته').split(/[،,|]/).map(v => v.trim()).filter(Boolean).forEach(d => { const o = D.get(d) || {t: 0, ok: 0}; o.t++; if(dqCls(dqSt(x.row)) === 'ok') o.ok++; D.set(d, o); }); });
    const disc = Array.from(D.entries()).sort((x, y) => y[1].t - x[1].t).slice(0, 6);
    return '<section class="h3-sec dsk h3-a" style="--i:2">'
      + '<header class="dsk-h"><span class="dsk-ic">' + I('<path d="M3 21l3-1 11-11-2-2L4 18z"/><path d="M14 6l2 2M15 3l6 6"/>') + '</span><span class="dsk-t"><small>میز طراحی</small><b>' + toFa(n('q') + n('bad')) + ' نقشه در جریان</b></span>'
      + '<button type="button" class="dsk-send" data-dsd="send">' + I('<path d="M12 19V5M5 12l7-7 7 7"/>') + 'ارسال نقشه</button><button type="button" class="dsk-cfg" data-dsdcfg="1" title="چیدمان میز طراحی">' + I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.6 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.6-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>') + '</button></header>'
      + (C.kpi ? '<div class="dsk-k">' + [['q', 'در بررسی'], ['bad', 'نیاز به اصلاح'], ['ok', 'تأییدشده']].map(([c, t]) => '<button type="button" class="dsk-k1 ' + c + '" data-dsd="mine"><b>' + toFa(n(c)) + '</b><u>' + t + '</u></button>').join('') + '<div class="dsk-k1 all"><b>' + toFa(mine.length) + '</b><u>کل نقشه‌های من</u></div></div>' : '')
      + ((C.recent || C.disc) ? '<div class="dsk-g' + (C.recent && C.disc ? '' : ' one') + '">'
        + (C.recent ? '<div class="dsk-b"><h5>نقشه‌های اخیر من</h5>' + (recent.length ? recent.map(x => { const r = x.row, st = dqSt(r), c = dqCls(st);
            return '<button type="button" class="dsk-r" data-dqgo="' + esc(pick(r, AD.id)) + '"><span class="dsk-c" dir="ltr">' + esc(pick(r, AD.dNo) || '—') + '</span><span class="dsk-rt"><b>' + esc(pick(r, AD.dTitle) || 'بدون عنوان') + '</b><small>' + esc([pick(r, AD.dDisc), 'Rev ' + toFa(pick(r, AD.dRev) || '0')].filter(Boolean).join(' · ')) + '</small></span><i class="dsk-s ' + c + '">' + esc(st || ST[c]) + '</i></button>'; }).join('') : '<p class="dsk-e">هنوز نقشه‌ای نفرستاده‌اید.</p>') + '</div>' : '')
        + (C.disc ? '<div class="dsk-b"><h5>پیشرفت رشته‌ها <small>تأییدشده از کل</small></h5>' + (disc.length ? disc.map(([d, o]) => { const pc = o.t ? Math.round(o.ok / o.t * 100) : 0;
            return '<div class="dsk-d"><span><b>' + esc(d) + '</b><small>' + toFa(o.ok) + ' از ' + toFa(o.t) + '</small></span><i class="dsk-bar"><i style="width:' + pc + '%"></i></i><em>' + toFa(pc) + '٪</em></div>'; }).join('') : '<p class="dsk-e">هنوز سند طراحی ثبت نشده.</p>') + '</div>' : '')
        + '</div>' : '')
      + (C.links ? '<div class="dsk-l"><button type="button" data-dsd="mine">' + I('<path d="M4 6h16M4 12h16M4 18h10"/>') + 'همهٔ نقشه‌ها</button><button type="button" data-copo="latest">' + I('<path d="M4 4h16v16H4z"/><path d="M4 9h16M9 9v11"/>') + 'آخرین منتشرشده‌ها</button><button type="button" data-dsd="tr">' + I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 9v11"/>') + 'ترانسمیتال‌ها</button>'
          + (rev ? '<button type="button" data-dqopen="1">' + I('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9"/>') + 'صف بررسی</button>' : '') + '</div>' : '')
      + '</section>'; };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dsdcfg]'); if(!b) return; e.preventDefault(); const C = dsdCfg();
    const m = fxModal('dsdCfgM', 'چیدمان میز طراحی', 'بخش‌هایی که می‌خواهید روی خانه ببینید', '<div class="dsk-cf">' + DSD_B.map(([k, t]) => '<label><input type="checkbox" data-dsdk="' + k + '"' + (C[k] ? ' checked' : '') + '><span>' + t + '</span></label>').join('') + '</div><div class="mod-f"><button type="button" class="mini go" data-dsdok="1">ذخیره</button></div>', false);
    m.querySelector('.fx-bd').onclick = ev => { if(!ev.target.closest('[data-dsdok]')) return; const o = {}; m.querySelectorAll('[data-dsdk]').forEach(i => { o[i.dataset.dsdk] = i.checked ? 1 : 0; }); try{ localStorage.setItem(pjLs('siteLogM.dsDesk'), JSON.stringify(o)); }catch(er){} m.remove(); try{ homeRender(); }catch(er){ try{ window.homeRefresh && window.homeRefresh(); }catch(e2){} } }; });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dsd]'); if(!b) return; e.preventDefault();
    if(!dsIsDesigner()){ const pn = b.closest('.dsk'); if(pn) pn.remove(); showDialog('warn', 'دسترسی', 'ثبت سند طراحی برای سمت شما فعال نیست؛ از مدیر پروژه بخواهید.'); return; }
    if(b.dataset.dsd === 'send'){ try{ window.trOpen(); }catch(er){ try{ homeNewDoc('design'); }catch(e2){} } return; }
    if(b.dataset.dsd === 'tr'){ try{ window.trOpen(); }catch(er){} return; }
    /* نقشه‌های من: فهرست اسناد طراحی با گروه‌بندی طراح، روی خودم */
    try{ switchTab('admin'); }catch(er){} setTimeout(() => { try{ window.admSetCat('design'); }catch(er){} }, 150); });
  /* میز طراحی پیش از رسیدن اجازه‌ها کشیده می‌شود؛ اگر بعد معلوم شد اجازه ندارد برداشته می‌شود */
  uiSync(() => { const pn = document.querySelector('.dsk'); if(pn && !dsIsDesigner()) pn.remove(); }, 3000);
  /* فضای «تیم ما»: ابلاغ کار به تیم، کارهای تیم، یادآور، اعضا؛ فقط اعضای همین تیم */
  function coSpacePanelHtml(co){
    const M = coMembers(co).map(u => (window.listNamesAll ? window.listNamesAll() : []).find(a => nameKey(a) === u) || u), mgr = window.coIsMgr();
    const I = d => svgIc(d, '1.9');
    return '<section class="h3-sec co-pn co-pn2 co-sp h3-a" style="--i:2"><div class="co-h"><span class="co-av">' + avatarHtml(co, 'sm', true) + '</span><span class="co-t"><small>سازمان من · فقط اعضای ' + esc(co) + ' این‌جا را می‌بینند</small><b>' + esc(co) + '</b></span>'
      + '<span class="co-mem">' + M.slice(0, 6).map(n => avatarHtml(n, 'xs', true)).join('') + '<u>' + toFa(M.length) + ' عضو' + (mgr ? ' · شما سرپرست تیم هستید' : '') + '</u></span></div>'
      + '<div class="co-a">' + (mgr ? '<button type="button" data-h3k="gen">' + I('<path d="M12 5v14M5 12h14"/>') + '<span>ابلاغ کار به تیم</span></button>' : '')
      + '<button type="button" data-h3k="mine">' + I('<path d="M4 6h16M4 12h16M4 18h10"/>') + '<span>' + (mgr ? 'کارهای تیم' : 'کارهای من') + '</span></button>'
      + '<button type="button" data-h3k="rem">' + I('<path d="M6 8a6 6 0 1112 0c0 7 3 7 3 9H3c0-2 3-2 3-9"/><path d="M10 21h4"/>') + '<span>یادآور و اعلان</span></button>'
      + '<button type="button" data-cosp="pj">' + I('<path d="M3 21h18M5 21V7l7-4 7 4v14"/>') + '<span>برگشت به فضای پروژه</span></button></div></section>'
      + (window.cdHomeHtml && !coIsCtr(co) ? window.cdHomeHtml(co) : '')
  ;
  }
