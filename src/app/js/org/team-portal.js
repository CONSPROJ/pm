  /* ====== پرتال تیم (طراح/مشاور بیرونی) و صف بررسی نقشه‌ها (تیم اصلی) — ۳۵۷ ====== */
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
    try{ if(window.ntCc && !(window.slaQuiet && window.slaQuiet('d', st))) window.ntCc('notif.ds', 'نقشه ' + st + ': ' + (pick(r, AD.dNo) || pick(r, AD.dTitle) || ''), (pick(r, AD.dParty) || '') + ' — ' + (pick(r, AD.dTitle) || '') + ' ' + st + '.', [String(pick(r, AD.eng) || '')]); }catch(er){}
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
  /* پنل تیم روی خانهٔ کاربر تیمی (غیر پیمانکار؛ پیمانکار پنل نمایندهٔ خودش را دارد) */
  /* نوع تیم: پیمانکار ← پنل نماینده؛ بقیه (طراح، مشاور، کارفرما، مالک) ← پرتال تیم. نوع نامعلوم: اگر نقشه‌ای به نامش هست، طراح */
  /* نوعی که مدیر برای تیم تعیین کرده مقدم است */
  const coIsCtr = co => { { const t0 = coTeamT.get(co); if(t0) return t0 === 'ctr'; } let t = ''; try{ t = ctrTypeOf(co) || ''; }catch(e){} if(t) return t === 'ctr'; return !dqDesigns().some(x => coMatch(pick(x.row, AD.dParty), co)); };
  window.coIsCtr = coIsCtr;
  window.coPanelHtml = function(){ const co = coScopeMe(); if(!co) return ''; if(window.coSpaceCur && window.coSpaceCur()) return coSpacePanelHtml(co); if(coIsCtr(co)) return '';
    const D = dqDesigns().filter(x => coMatch(pick(x.row, AD.dParty), co)), n = c => D.filter(x => dqCls(dqSt(x.row)) === c).length;
    const I = d => svgIc(d, '1.9');
    return '<section class="h3-sec co-pn co-pn2 h3-a" style="--i:2"><div class="co-h"><span class="co-av">' + avatarHtml(co, 'sm', true) + '</span><span class="co-t"><small>پرتال تیم</small><b>' + esc(co) + '</b></span>'
      + '<span class="co-k2"><button type="button" class="q" data-copo="mine"><b>' + toFa(n('q')) + '</b>در بررسی</button><button type="button" class="bad" data-copo="mine"><b>' + toFa(n('bad')) + '</b>نیاز به اصلاح</button><button type="button" class="ok" data-copo="mine"><b>' + toFa(n('ok')) + '</b>تأییدشده</button></span></div>'
      + '<div class="co-a2"><button type="button" class="pri" data-copo="send">' + I('<path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>') + 'ارسال نقشه (ترانسمیتال)</button>'
      + '<button type="button" data-copo="letter">' + I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>') + 'ارسال نامه</button>'
      + '<button type="button" data-copo="latest">' + I('<path d="M4 4h16v16H4z"/><path d="M4 9h16M9 9v11"/>') + 'آخرین نقشه‌های پروژه</button>'
      + '<button type="button" data-copo="mine">' + I('<path d="M4 6h16M4 12h16M4 18h10"/>') + 'اسناد ما</button>'
      + '<button type="button" data-cdgo="1">' + I('<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6"/>') + 'اسناد داخلی تیم' + (window.cdMineCount && window.cdMineCount() ? ' <i class="co-swn">' + toFa(window.cdMineCount()) + '</i>' : '') + '</button>' + (window.ptlBtnHtml ? window.ptlBtnHtml('', 'co-ptl') : '') + '</div></section>'; };
  /* نوار «اسناد من در پروژه» بالای اسناد برای تیم‌های بیرونی: کارِ بعدی با نام خودش، و آنچه منتظر اوست */
  /* در «سازمان من» اسناد رسمی پروژه بارگذاری نمی‌شوند؛ «اسناد» همان اسناد داخلی تیم است (پیمانکار: پیام و رفتن به فضای پروژه) */
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#tabAdmin, #tabBar [data-sbadm], [data-lndadm], .bn-it[data-tab="admin"], [data-tab="admin"]'); if(!t) return;
    let sp = ''; try{ sp = window.coSpaceCur ? window.coSpaceCur() : ''; }catch(er){} if(!sp) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if(!coIsCtr(sp)){ try{ window.cdOpen('all'); }catch(er){} return; }
    showDialog('info', 'اسناد رسمی در فضای پروژه است', 'صورت وضعیت، نامه و قرارداد در «فضای پروژه» دیده و فرستاده می‌شوند؛ «سازمان من» برای کارهای داخلی تیم است.'); }, true);
  window.dsHubPaint = function(){ const BB = document.querySelectorAll('.ds-hub-slot'); if(!BB.length) return; const co = coScopeMe();
    if(!co || (window.coSpaceCur && window.coSpaceCur())){ BB.forEach(B => { if(B.innerHTML){ B.innerHTML = ''; B.__h = ''; } }); return; }
    const t = coTypeOf(co), ok = k => docSendOk(k);
    const I = d => svgIc(d, '1.9');
    const A = [];
    if(ok('design')) A.push('<button type="button" class="pri" data-tropen="1">' + I('<path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>') + 'ارسال نقشه و مدارک</button>');
    if(ok('statement')) A.push('<button type="button" class="pri" data-ibnew="statement">' + I('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>') + 'ثبت صورت وضعیت</button>');
    if(ok('letter')) A.push('<button type="button" data-ibnew="letter">' + I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>') + 'نامهٔ تازه</button>');
    if(t === 'cons') A.push('<button type="button" data-cdgo="1">' + I('<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6"/>') + 'اسناد داخلی تیم</button>');
    const apv = window.apvCount ? window.apvCount() : 0, cor = (window.ibCorPending ? window.ibCorPending() : []).length + (window.ibTrPending ? window.ibTrPending() : []).length, me = window.ibMineStat ? window.ibMineStat() : {all: 0, q: 0, news: 0};
    const W = [['apv', 'منتظر تأیید من', apv, apv ? 'hot' : ''], ['in', 'مکاتبات منتظر من', cor, cor ? 'hot' : ''], ['mine', 'ارسالی‌های من', me.all, '', me.q ? toFa(me.q) + ' در بررسی' : ''], ['news', 'نتیجهٔ تازه', me.news, me.news ? 'ok' : '']].filter(x => x[0] !== 'news' || x[2]);
    const h = '<section class="dsh-hub"><div class="dsh-hh"><span class="dsh-av">' + avatarHtml(co, 'sm', true) + '</span><span><b>اسناد من در پروژه</b><small>' + esc(co) + ' · فقط اسناد مربوط به تیم شما و آنچه با شما به اشتراک گذاشته شده</small></span></div>'
      + (A.length ? '<div class="dsh-act">' + A.join('') + '</div>' : '')
      + '<div class="dsh-w">' + W.map(([k, tt, n, c, sub]) => '<button type="button" class="' + c + '" data-dshw="' + k + '"><b>' + toFa(n) + '</b><u>' + tt + '</u>' + (sub ? '<small>' + sub + '</small>' : '') + '</button>').join('') + '</div></section>';
    BB.forEach(B => { if(B.__h !== h){ B.innerHTML = h; B.__h = h; } }); };
  /* فقط وقتی دیده می‌شود */
  uiSync(() => { try{ if(Array.from(document.getElementsByClassName('ds-hub-slot')).some(B => B.offsetParent)) window.dsHubPaint(); }catch(e){} }, 3000);
  document.addEventListener('click', e => { const t = e.target; if(!t.closest) return;
    const nw = t.closest('[data-ibnew]'); if(nw){ e.preventDefault(); try{ window.ibNewOf(nw.dataset.ibnew); }catch(er){} return; }
    const w = t.closest('[data-dshw]'); if(!w) return; e.preventDefault(); const k = w.dataset.dshw;
    try{ if(k === 'apv'){ window.wsSet ? (switchTab('tasks'), setTimeout(() => window.wsSet('apv'), 60)) : null; return; } window.umOpenIb(k === 'in' ? 'in' : 'mine', ''); }catch(er){} });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-copo]'); if(!b) return; e.preventDefault(); const g = b.dataset.copo, co = coScopeMe();
    if(g === 'latest') return window.dqLatestOpen(); if(g === 'mine') return window.dqMineOpen('design');
    /* ارسال رسمی فقط از مکاتبات: نقشه با ترانسمیتال، نامه با نامهٔ مکاتبات؛ هر دو در صف بررسی تیم اصلی می‌نشینند */
    try{ window.ibNewOf(g === 'send' ? 'design' : 'letter'); }catch(er){} void co; });
  /* میز طراحی روی خانهٔ طراحان تیم اصلی: ارسال نقشه در یک کلیک، وضعیت نقشه‌های خودم، آخرین نقشه‌های منتشرشده و صف بررسی.
     چه کسی: عضو تیم اصلی (نه تیم بیرونی؛ آن‌ها پرتال تیم دارند) که سند طراحی ثبت می‌کند و یا پروژه در مرحلهٔ طراحی است یا سمتش طراحی/رشته‌ای است */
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
  /* ====== سازمان: فضای مستقل هر شرکت طراحی، مشاور یا پیمانکار، فراتر از یک پروژه ======
     «سازمان» (lists سراسری '*'): شناسه¦{n,t,by,at}  ·  «عضو سازمان»: سازمان¦شخص¦نقش¦ادمین(1/0)
     کارهای سازمان: tasks با co_space = نام سازمان و project_id '*' (روی سرور فقط اعضا؛ org_space.sql).
     مدیر/ادمین سازمان اعضا را اضافه و کم می‌کند، ادمین تعیین می‌کند و کار می‌دهد؛ کارهای پروژه‌های مختلفِ اعضا یک‌جا دیده می‌شود. */
  const ORG_K = 'سازمان', ORGM_K = 'عضو سازمان';
  const org = {list: new Map(), mem: []};
  function orgLoad(lists){ org.list = new Map(); org.mem = [];
    ((lists && lists[ORG_K]) || []).forEach(v => { v = String(v); const i = v.indexOf('¦'); if(i < 1) return; try{ org.list.set(v.slice(0, i), JSON.parse(v.slice(i + 1)) || {}); }catch(e){} });
    ((lists && lists[ORGM_K]) || []).forEach(v => { const a = String(v).split('¦'); if(a.length >= 2 && a[0] && a[1]) org.mem.push({o: a[0], u: a[1], r: a[2] || '', a: a[3] === '1', raw: String(v)}); }); }
  window.orgLoad = orgLoad;
  /* برای کنسول مدیریت: همهٔ سازمان‌ها با اعضا و ادمین‌ها */
  window.orgAll = () => Array.from(org.list.entries()).map(([id, o]) => ({id, n: o.n || id, t: o.t || '', m: org.mem.filter(x => x.o === id)}));
  window.orgHas = n => org.list.has(n);
  const orgMeK = () => nameKey(activeUserName() || '');
  const orgMine = () => Array.from(new Set(org.mem.filter(m => nameKey(m.u) === orgMeK()).map(m => m.o))).filter(o => org.list.has(o));
  window.orgMine = orgMine;
  const orgMembers = o => org.mem.filter(m => m.o === o);
  /* اعضا و ادمین‌های هر سازمان را فقط مدیر/ادمین‌های خود آن سازمان تعیین می‌کنند؛ مدیر سامانه فقط وقتی سازمان هنوز ادمینی ندارد */
  const orgIsAdmin = (o, u) => { if(!u && !org.mem.some(m => m.o === o && m.a)){ try{ if(isRootUser()) return true; }catch(e){} } const k = nameKey(u || activeUserName() || ''); return org.mem.some(m => m.o === o && nameKey(m.u) === k && m.a); };
  const orgTypeT = t => ({cons: 'طراحی و مشاوره', emp: 'کارفرما', ctr: 'پیمانکاری', own: 'سرمایه‌گذار'})[t] || 'سازمان';
  const orgW = async (kind, value, del) => del
    ? listsDel(kind, {eq: value}, 1)
    : supaFetchRaw('lists', {method: 'POST', headers: {'Prefer': 'resolution=ignore-duplicates'}, body: [{kind, value, project_id: '*'}]});
  const orgMemVal = m => [m.o, m.u, m.r || '', m.a ? '1' : '0'].join('¦');
  async function orgMemSet(o, u, r, a){ const old = org.mem.find(m => m.o === o && nameKey(m.u) === nameKey(u)); if(old) await orgW(ORGM_K, old.raw, true);
    const m = {o, u, r: r || '', a: !!a}; m.raw = orgMemVal(m); await orgW(ORGM_K, m.raw); org.mem = org.mem.filter(x => x !== old).concat([m]); }
  async function orgMemDel(o, u){ const old = org.mem.find(m => m.o === o && nameKey(m.u) === nameKey(u)); if(!old) return; if(old.a && orgMembers(o).filter(m => m.a).length <= 1) throw new Error('سازمان دست‌کم یک ادمین لازم دارد.'); await orgW(ORGM_K, old.raw, true); org.mem = org.mem.filter(x => x !== old); }
  /* ساخت سازمان از یک تیم بیرونی: اعضای وصل‌شده در همین پروژه + سرپرستان تیم (ادمین) */
  window.orgCreate = async (name, type) => { name = String(name || '').trim(); if(!name) return; if(!org.list.has(name)){ const o = {n: name, t: type || coTypeOf(name), by: activeUserName(), at: todayShamsi()}; await orgW(ORG_K, name + '¦' + JSON.stringify(o)); org.list.set(name, o); }
    const A = window.listNamesAll ? window.listNamesAll() : [], nm = u => A.find(a => nameKey(a) === u) || u, me = activeUserName();
    const U = []; extParty.forEach((p, u) => { if(p === name) U.push(nm(u)); });
    /* سازنده (سرپرست تیم) اول، تا بقیه را با اختیار ادمین اضافه کند */
    if(coMgr.has(nameKey(me)) && extParty.get(nameKey(me)) === name && !orgIsAdmin(name, me)) await orgMemSet(name, me, 'مدیر', true);
    for(const u of U) if(!org.mem.some(m => m.o === name && nameKey(m.u) === nameKey(u))) await orgMemSet(name, u, '', coMgr.has(nameKey(u)));
    if(coMgr.has(nameKey(me)) && extParty.get(nameKey(me)) === name && !orgIsAdmin(name, me)) await orgMemSet(name, me, 'مدیر', true);
    if(!orgMembers(name).some(m => m.a) && orgMembers(name).length) { const f = orgMembers(name)[0]; await orgMemSet(name, f.u, f.r, true); }
    try{ clearNetCache(); }catch(e){} return name; };
  const orgCanCreate = co => { try{ if(isAdminUser()) return true; }catch(e){} return coMgr.has(orgMeK()) && extParty.get(orgMeK()) === co; };
  /* کارهای سازمان */
  const orgTaskSel = 'id,title,owner1,due_date,start_date,done,doing,side,co_space,created_by,project_id';
  async function orgTasks(o){ let r = []; try{ r = await supaFetchRaw('tasks?select=' + orgTaskSel + '&co_space=eq.' + encodeURIComponent(o) + '&project_id=eq.*&order=due_date.asc.nullslast&limit=500') || []; }catch(e){ r = []; } return (r || []).filter(t => t && t.co_space === o); }
  /* کارهای پروژه‌ای اعضا در پروژه‌هایی که من به آن‌ها دسترسی دارم (هر پروژه با سرآیند خودش) */
  async function orgProjTasks(o){ const M = orgMembers(o).map(m => m.u); if(!M.length) return []; const out = [];
    const P = (function(){ try{ return window.pjMineList ? window.pjMineList() : []; }catch(e){ return []; } })();
    const q = 'tasks?select=' + orgTaskSel + '&done=is.false&owner1=in.(' + M.map(n => '"' + String(n).replace(/"/g, '') + '"').join(',') + ')&limit=300';
    await Promise.all(P.map(async p => { try{ const r = await supaFetchRaw(q, {headers: {'x-pm-project': p.id}}) || []; (r || []).forEach(t => { if(t && !t.co_space && M.some(n => nameKey(n) === nameKey(t.owner1))) out.push(Object.assign({}, t, {__pj: p.id, __pjn: p.name || p.id})); }); }catch(e){} }));
    return out; }
  const orgDue = t => { try{ const d = faToDate(t.due_date || ''); if(!d || isNaN(d)) return null; return Math.round((d - new Date(new Date().toDateString())) / 864e5); }catch(e){ return null; } };
  const orgPjs = o => { const M = new Set(orgMembers(o).map(m => nameKey(m.u))); let A = []; try{ A = window.pjAllList ? window.pjAllList() : []; }catch(e){}
    let cur = ''; try{ cur = localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){}
    const here = Array.from(M).some(u => extParty.has(u));
    return A.filter(p => (p.id === cur && here) || (p.id !== 'p1' && (window.pjMembersOf ? window.pjMembersOf(p.id) : []).some(m => M.has(nameKey(m.name)) && m.state === 'فعال'))); };
  const OI = d => svgIc(d, '1.9');
  const orgSt = {o: '', tab: 'tasks', f: 'all', T: [], P: [], busy: false};
  window.orgOpen = async function(o){ o = o || (function(){ let c = ''; try{ c = localStorage.getItem('siteLogM.org') || ''; }catch(e){} const L = orgMine(); return L.indexOf(c) !== -1 ? c : L[0]; })() || '';
    if(!o || !org.list.has(o)){ showDialog('warn', 'سازمان', 'هنوز عضو سازمانی نیستید.'); return; } try{ localStorage.setItem('siteLogM.org', o); }catch(e){}
    orgSt.o = o; try{ window.fxPageWatch && window.fxPageWatch('org'); }catch(e){} const m = fxModal('orgM', 'فضای سازمان', 'تیم شما در همهٔ پروژه‌ها؛ فقط اعضای سازمان این‌جا را می‌بینند', '<div class="og-wait fx-wait">در حال بارگذاری…</div>', true); m.classList.add('org-page');
    const [T, P] = await Promise.all([orgTasks(o), orgProjTasks(o)]); orgSt.T = T; orgSt.P = P; orgPaint(); };
  function orgPaint(){ const m = document.getElementById('orgM'); if(!m) return; const B = m.querySelector('.fx-bd'), o = orgSt.o, O = org.list.get(o) || {}, M = orgMembers(o), adm = orgIsAdmin(o), me = activeUserName();
    const all = orgSt.T.concat(orgSt.P), open = all.filter(t => !t.done), late = open.filter(t => { const d = orgDue(t); return d != null && d < 0; }), mine = open.filter(t => nameKey(t.owner1) === nameKey(me)), PJ = orgPjs(o);
    const k = (v, t, c) => '<div class="org-k' + (c ? ' ' + c : '') + '"><b>' + toFa(v) + '</b><u>' + t + '</u></div>';
    let body = '';
    if(orgSt.tab === 'tasks'){
      const L = (orgSt.f === 'mine' ? mine : orgSt.f === 'late' ? late : orgSt.f === 'done' ? all.filter(t => t.done) : open).slice().sort((a, b) => (orgDue(a) == null ? 9999 : orgDue(a)) - (orgDue(b) == null ? 9999 : orgDue(b)));
      const row = t => { const d = orgDue(t), pj = t.__pjn || (t.side && t.side !== 'داخلی' ? t.side : ''), mineT = nameKey(t.owner1) === nameKey(me);
        return '<div class="org-t' + (t.done ? ' dn' : '') + '"><span class="org-tc">' + (t.__pj ? '' : '<button type="button" class="org-chk' + (t.done ? ' on' : '') + '" data-orgdone="' + esc(t.id) + '"' + (adm || mineT ? '' : ' disabled') + ' title="انجام شد"></button>') + '</span>'
          + '<span class="org-tt"><b>' + esc(t.title || '—') + '</b><small>' + (pj ? '<i class="org-pj">' + esc(pj) + '</i>' : '<i class="org-pj in">داخلی سازمان</i>') + (t.__pj ? '<i class="org-src">کار پروژه</i>' : '') + '</small></span>'
          + '<span class="org-to">' + (t.owner1 ? avatarHtml(t.owner1, 'xs', true) + '<em>' + esc(t.owner1) + '</em>' : '<em class="mu">بی‌مسئول</em>') + '</span>'
          + '<span class="org-td' + (d != null && d < 0 && !t.done ? ' late' : d != null && d <= 2 && !t.done ? ' soon' : '') + '">' + (t.due_date ? esc(toFa(t.due_date)) + (d != null && !t.done ? '<small>' + (d < 0 ? toFa(-d) + ' روز گذشته' : d === 0 ? 'امروز' : toFa(d) + ' روز مانده') + '</small>' : '') : '<small>بی‌موعد</small>') + '</span>'
          + '<span class="org-ta">' + (t.__pj && adm ? '<button type="button" class="mini" data-orgdel2="' + esc(t.__pj + '|' + t.id) + '">سپردن به عضو</button>' : '') + (!t.__pj && adm ? '<button type="button" class="org-x" data-orgrm="' + esc(t.id) + '" title="حذف">×</button>' : '') + '</span></div>'; };
      body = '<div class="org-bar"><div class="org-fl">' + [['all', 'همهٔ کارهای باز', open.length], ['mine', 'کارهای من', mine.length], ['late', 'عقب از موعد', late.length], ['done', 'انجام‌شده', all.filter(t => t.done).length]].map(([k2, t2, n]) => '<button type="button" class="' + (orgSt.f === k2 ? 'on' : '') + '" data-orgf="' + k2 + '">' + t2 + '<u>' + toFa(n) + '</u></button>').join('') + '</div>'
        + (adm ? '<button type="button" class="org-new" data-orgnew="1">' + OI('<path d="M12 5v14M5 12h14"/>') + 'کار تازه</button>' : '') + '</div>'
        + '<div class="org-form" hidden></div>'
        + (L.length ? '<div class="org-tl"><div class="org-th"><span></span><span>کار</span><span>مسئول</span><span>موعد</span><span></span></div>' + L.map(row).join('') + '</div>' : '<div class="org-empty">' + OI('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9"/>') + '<b>کاری این‌جا نیست</b><small>' + (adm ? 'با «کار تازه» به اعضا کار بدهید؛ کارهای پروژه‌ای اعضا هم خودکار این‌جا می‌آید.' : 'کارهایی که به شما سپرده شود این‌جا می‌آید.') + '</small></div>');
    } else if(orgSt.tab === 'team'){
      /* افزودن عضو: افراد همین پروژه؛ «از همهٔ پروژه‌ها» فقط وقتی خواسته شود */
      const A = orgSt.allPj ? (window.listNamesAll ? window.listNamesAll() : []) : (function(){ try{ return listNames(); }catch(e){ return []; } })();
      body = '<div class="org-ml">' + M.map(x => { const n = open.filter(t => nameKey(t.owner1) === nameKey(x.u)).length, lt = late.filter(t => nameKey(t.owner1) === nameKey(x.u)).length;
          return '<div class="org-m">' + avatarHtml(x.u, 'md', true) + '<span class="org-mn"><b>' + esc(x.u) + (x.a ? '<i class="org-adm">ادمین</i>' : '') + '</b>' + (adm ? '<input data-orgrole="' + esc(x.u) + '" value="' + esc(x.r) + '" placeholder="نقش در سازمان (مثلاً طراح ارشد)">' : '<small>' + esc(x.r || 'عضو') + '</small>') + '</span>'
            + '<span class="org-ms"><i>' + toFa(n) + '<u>کار باز</u></i>' + (lt ? '<i class="bad">' + toFa(lt) + '<u>عقب</u></i>' : '') + '</span>'
            + (adm ? '<span class="org-ma"><label class="org-sw" title="ادمین سازمان"><input type="checkbox" data-orgadm="' + esc(x.u) + '"' + (x.a ? ' checked' : '') + '><span></span><u>ادمین</u></label><button type="button" class="org-x" data-orgmrm="' + esc(x.u) + '" title="برداشتن">×</button></span>' : '') + '</div>'; }).join('') + '</div>'
        + (adm ? '<div class="org-add"><div class="org-ah"><b>افزودن عضو به سازمان</b><label class="org-allpj"><input type="checkbox" data-orgallpj="1"' + (orgSt.allPj ? ' checked' : '') + '><span>از همهٔ پروژه‌ها</span></label></div><div class="org-ar"><input data-orgaddn="1" list="orgAcc" placeholder="' + (orgSt.allPj ? 'نام از همهٔ حساب‌های سامانه…' : 'نام از افراد همین پروژه…') + '" autocomplete="off"><datalist id="orgAcc">' + A.filter(a => !M.some(x => nameKey(x.u) === nameKey(a))).map(a => '<option value="' + esc(a) + '">').join('') + '</datalist><input data-orgaddr="1" placeholder="نقش"><button type="button" class="org-new" data-orgadd="1">افزودن</button></div></div>' : '');
    } else {
      body = PJ.length ? '<div class="org-pg">' + PJ.map(p => { const n = orgSt.P.filter(t => t.__pj === p.id).length, inMe = (function(){ try{ return window.pjMineList().some(x => x.id === p.id); }catch(e){ return false; } })();
          return '<div class="org-pc">' + (function(){ try{ return pjCoverOf ? pjCoverOf(p, 'org-cv') : ''; }catch(e){ return ''; } })() + '<span><b>' + esc(p.name || p.id) + '</b><small>' + esc([p.status, p.city].filter(Boolean).join('، ')) + '</small><em>' + toFa(n) + ' کار باز اعضا</em></span>' + (inMe ? '<button type="button" class="mini" data-orgpj="' + esc(p.id) + '">ورود</button>' : '') + '</div>'; }).join('') + '</div>'
        : '<div class="org-empty">' + OI('<path d="M4 20V8l8-4 8 4v12"/><path d="M9 20v-6h6v6"/>') + '<b>پروژه‌ای ثبت نشده</b><small>پروژه‌هایی که اعضای سازمان در آن‌ها عضوند این‌جا می‌آید.</small></div>';
    }
    B.innerHTML = '<div class="org">'
      + '<header class="org-h"><span class="org-lg">' + avatarHtml(o, 'lg', true) + '</span><span class="org-ht"><small>' + esc(orgTypeT(O.t)) + (orgMine().length > 1 ? ' · <button type="button" class="org-swc" data-orgsw="1">تغییر سازمان</button>' : '') + '</small><b>' + esc(O.n || o) + '</b><em>' + toFa(M.length) + ' عضو، ' + toFa(PJ.length) + ' پروژه' + (adm ? ' · شما ادمین هستید' : '') + '</em></span>'
      + '<span class="org-av">' + M.slice(0, 7).map(x => avatarHtml(x.u, 'sm', true)).join('') + (M.length > 7 ? '<i>+' + toFa(M.length - 7) + '</i>' : '') + '</span></header>'
      + '<div class="org-ks">' + k(open.length, 'کار باز') + k(late.length, 'عقب از موعد', late.length ? 'bad' : '') + k(mine.length, 'کارهای من') + k(all.filter(t => t.done).length, 'انجام‌شده', 'ok') + '</div>'
      + '<nav class="org-tabs">' + [['tasks', 'کارها'], ['team', 'اعضا و نقش‌ها'], ['pj', 'پروژه‌ها']].map(([k2, t2]) => '<button type="button" class="' + (orgSt.tab === k2 ? 'on' : '') + '" data-orgtab="' + k2 + '">' + t2 + '</button>').join('') + '</nav>'
      + '<div class="org-b">' + body + '</div></div>'; }
  document.addEventListener('change', async e => { const t = e.target; if(!t.closest || !t.closest('#orgM')) return; const o = orgSt.o;
    if(t.matches('[data-orgallpj]')){ orgSt.allPj = t.checked; orgPaint(); return; }
    if(t.closest('[data-orgadm]') && !orgIsAdmin(o)){ t.checked = !t.checked; return; }
    const ad = t.closest('[data-orgadm]'); if(ad){ const x = orgMembers(o).find(m => nameKey(m.u) === nameKey(ad.dataset.orgadm)); if(!x) return; if(!ad.checked && orgMembers(o).filter(m => m.a).length <= 1){ ad.checked = true; showDialog('warn', 'ادمین', 'سازمان دست‌کم یک ادمین لازم دارد.'); return; }
      try{ await orgMemSet(o, x.u, x.r, ad.checked); orgPaint(); shrToast(ad.checked ? x.u + ' ادمین سازمان شد' : 'برداشته شد'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const rl = t.closest('[data-orgrole]'); if(rl){ const x = orgMembers(o).find(m => nameKey(m.u) === nameKey(rl.dataset.orgrole)); if(!x) return; try{ await orgMemSet(o, x.u, rl.value.trim(), x.a); shrToast('نقش ثبت شد'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } } });
  document.addEventListener('click', async e => { const t = e.target; if(!t.closest) return;
    const op = t.closest('[data-orgopen]'); if(op){ e.preventDefault(); window.orgOpen(op.dataset.orgopen || ''); return; }
    const mk = t.closest('[data-orgmake]'); if(mk){ e.preventDefault(); mk.disabled = true; try{ const o = await window.orgCreate(mk.dataset.orgmake); shrToast('فضای سازمان «' + o + '» ساخته شد'); window.orgOpen(o); }catch(er){ mk.disabled = false; showDialog('err', 'ساخته نشد', friendlyErr(er)); } return; }
    if(!t.closest('#orgM')) return; const o = orgSt.o, adm = orgIsAdmin(o), me = activeUserName();
    const tb = t.closest('[data-orgtab]'); if(tb){ orgSt.tab = tb.dataset.orgtab; orgPaint(); return; }
    const fl = t.closest('[data-orgf]'); if(fl){ orgSt.f = fl.dataset.orgf; orgPaint(); return; }
    if(t.closest('[data-orgsw]')){ const L = orgMine(), i = L.indexOf(o); window.orgOpen(L[(i + 1) % L.length]); return; }
    const pj = t.closest('[data-orgpj]'); if(pj){ try{ window.pjSwitchTo(pj.dataset.orgpj); }catch(er){} return; }
    const nw = t.closest('[data-orgnew], [data-orgdel2]'); if(nw && adm){ const f = document.querySelector('#orgM .org-form'); if(!f) return; let src = null;
      if(nw.dataset.orgdel2){ const [pid, id] = nw.dataset.orgdel2.split('|'); src = orgSt.P.find(x => x.__pj === pid && String(x.id) === id) || null; }
      const P2 = (function(){ try{ return window.pjMineList(); }catch(e){ return []; } })();
      f.hidden = false; f.innerHTML = '<div class="org-fg"><label class="w"><u>عنوان کار *</u><input data-orgt="title" value="' + esc(src ? src.title || '' : '') + '" placeholder="مثلاً تکمیل نقشه‌های معماری طبقه ۳"></label>'
        + '<label><u>مسئول *</u><select data-orgt="owner"><option value="">—</option>' + orgMembers(o).map(x => '<option>' + esc(x.u) + '</option>').join('') + '</select></label>'
        + '<label><u>پروژه</u><select data-orgt="pj"><option value="داخلی">داخلی سازمان</option>' + P2.map(p => '<option' + (src && src.__pj === p.id ? ' selected' : '') + '>' + esc(p.name || p.id) + '</option>').join('') + '</select></label>'
        + '<label><u>موعد</u><input data-orgt="due" class="date-in" value="' + esc(src && src.due_date ? toFa(src.due_date) : '') + '" placeholder="۱۴۰۵/۰۹/۰۱"></label></div>'
        + '<div class="org-fa"><button type="button" class="mini" data-orgcancel="1">انصراف</button><button type="button" class="org-new" data-orgsave="1">ثبت و ابلاغ</button></div>';
      try{ f.querySelector('[data-orgt="title"]').focus(); }catch(er){} return; }
    if(t.closest('[data-orgcancel]')){ const f = document.querySelector('#orgM .org-form'); if(f){ f.hidden = true; f.innerHTML = ''; } return; }
    const sv = t.closest('[data-orgsave]'); if(sv){ const f = sv.closest('.org-form'), g = k2 => String((f.querySelector('[data-orgt="' + k2 + '"]') || {}).value || '').trim();
      if(!g('title')){ try{ needField(f.querySelector('[data-orgt="title"]'), 'عنوان کار را بنویسید'); }catch(er){} return; } if(!g('owner')){ try{ needField(f.querySelector('[data-orgt="owner"]'), 'مسئول را انتخاب کنید'); }catch(er){} return; }
      const due = g('due') ? (normDate(g('due')) || toEn(g('due'))) : null; sv.disabled = true;
      try{ const row = {title: g('title'), owner1: g('owner'), side: g('pj') || 'داخلی', start_date: todayShamsi(), due_date: due, co_space: o, project_id: '*', created_by: me};
        const made = await supaFetchRaw('tasks', {method: 'POST', body: [row], prefer: 'return=representation'});
        orgSt.T.push(Object.assign({id: (made && made[0] && made[0].id) || ('t' + Date.now()), done: false}, row));
        try{ if(nameKey(row.owner1) !== nameKey(me)) await nudgeTo(row.owner1, 'پیام', 'کار تازه از ' + o, row.title + (due ? ' — موعد ' + toFa(due) : ''), '', {from: me}); }catch(er){}
        shrToast('کار ثبت و به ' + row.owner1 + ' ابلاغ شد'); orgPaint(); }catch(er){ sv.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(er) + (/co_space|column/.test(String(er && er.message)) ? ' — org_space.sql را اجرا کنید.' : '')); } return; }
    const dn = t.closest('[data-orgdone]'); if(dn && !dn.disabled){ const x = orgSt.T.find(y => String(y.id) === dn.dataset.orgdone); if(!x) return; const v = !x.done;
      try{ await supaFetchRaw('tasks?id=eq.' + encodeURIComponent(x.id), {method: 'PATCH', body: {done: v, doing: false}}); x.done = v; orgPaint(); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const rm = t.closest('[data-orgrm]'); if(rm && adm){ if(!(await askConfirm('حذف کار', 'این کار سازمان حذف شود؟', 'حذف'))) return;
      try{ await supaFetchRaw('tasks?id=eq.' + encodeURIComponent(rm.dataset.orgrm), {method: 'DELETE'}); orgSt.T = orgSt.T.filter(y => String(y.id) !== rm.dataset.orgrm); orgPaint(); }catch(er){ showDialog('err', 'حذف نشد', friendlyErr(er)); } return; }
    const ad = t.closest('[data-orgadd]'); if(ad && adm){ /* ۴۱۸ */ const A = window.listNamesAll ? window.listNamesAll() : [], v = String((document.querySelector('#orgM [data-orgaddn]') || {}).value || '').trim(), n = A.find(a => nameKey(a) === nameKey(v));
      if(!n){ showDialog('warn', 'حساب پیدا نشد', 'نام را از فهرست حساب‌ها انتخاب کنید؛ برای شخص تازه اول از «افزودن عضو» حساب بسازید.'); return; }
      try{ await orgMemSet(o, n, String((document.querySelector('#orgM [data-orgaddr]') || {}).value || '').trim(), false); orgPaint(); shrToast(n + ' به سازمان اضافه شد'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const mr = t.closest('[data-orgmrm]'); if(mr && adm){ if(!(await askConfirm('برداشتن عضو', mr.dataset.orgmrm + ' از سازمان برداشته شود؟', 'برداشتن'))) return; try{ await orgMemDel(o, mr.dataset.orgmrm); orgPaint(); }catch(er){ showDialog('err', 'انجام نشد', friendlyErr(er)); } return; }
  });
  /* کارت سازمان روی خانه: برای هر عضو سازمان؛ برای سرپرست تیمی که هنوز سازمان ندارد «ساخت فضای سازمان» */
  window.orgHomeHtml = function(){ const L = orgMine(); const co = (function(){ try{ return extParty.get(orgMeK()) || ''; }catch(e){ return ''; } })();
    if(!L.length){ if(co && !org.list.has(co) && orgCanCreate(co)) return '<section class="h3-sec org-card h3-a"><span class="org-ci">' + OI('<path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 21v-5h6v5"/>') + '</span><span class="org-cx"><b>فضای سازمان «' + esc(co) + '»</b><small>تیمتان را در همهٔ پروژه‌ها یک‌جا مدیریت کنید: اعضا، ادمین‌ها، کار دادن و پیگیری</small></span><button type="button" class="org-new" data-orgmake="' + esc(co) + '">ساخت فضای سازمان</button></section>'; return ''; }
    const o = L[0], M = orgMembers(o);
    return '<section class="h3-sec org-card h3-a"><span class="org-ci lg">' + avatarHtml(o, 'md', true) + '</span><span class="org-cx"><small>سازمان من' + (L.length > 1 ? ' · ' + toFa(L.length) + ' سازمان' : '') + '</small><b>' + esc(o) + '</b><span class="org-av sm">' + M.slice(0, 6).map(x => avatarHtml(x.u, 'xs', true)).join('') + '<u>' + toFa(M.length) + ' عضو' + (orgIsAdmin(o) ? ' · ادمین' : '') + '</u></span></span><button type="button" class="org-new" data-orgopen="' + esc(o) + '">' + OI('<path d="M5 12h14M13 5l7 7-7 7"/>') + 'ورود به فضای سازمان</button></section>'; };
  /* اعلان‌های سازمان: کارهای بازی که به من سپرده شده، از همهٔ سازمان‌هایم؛ هر چند دقیقه یک بار */
  let orgMyT = [];
  async function orgMyLoad(){ const L = orgMine(); if(!L.length){ orgMyT = []; return; } const me = activeUserName(); let r = [];
    try{ r = await supaFetchRaw('tasks?select=' + orgTaskSel + '&project_id=eq.*&done=is.false&owner1=eq.' + encodeURIComponent(me) + '&co_space=in.(' + L.map(o => '"' + String(o).replace(/"/g, '') + '"').join(',') + ')&limit=100') || []; }catch(e){ r = []; }
    orgMyT = (r || []).filter(t => t && L.indexOf(t.co_space) !== -1 && nameKey(t.owner1) === nameKey(me) && !t.done); try{ window.renderNotif && window.renderNotif(); }catch(e){} }
  window.orgFeedItems = lseen => orgMyT.map(t => { const d = orgDue(t), fid = 'org:' + t.id;
    return {cat: 'nudge', fid, level: d != null && d < 0 ? 'hot' : 'warm', who: t.created_by || '', title: 'کار سازمان «' + t.co_space + '»' + (d != null ? (d < 0 ? ' — ' + toFa(-d) + ' روز گذشته' : d === 0 ? ' — موعد امروز' : '') : ''),
      text: (t.title || '') + (t.side && t.side !== 'داخلی' ? ' · ' + t.side : ''), time: t.start_date || '', seen: !!(lseen && lseen.has(fid)), forMe: true, goto: {kind: 'org', id: t.co_space}}; });
  document.addEventListener('click', e => { const z = e.target.closest && e.target.closest('[data-goto-kind="org"]'); if(!z) return; e.preventDefault(); e.stopPropagation(); try{ const nm = document.getElementById('notifModal'); if(nm) nm.hidden = true; }catch(er){} window.orgOpen(z.dataset.gotoId); }, true);
  setTimeout(function orgTick(){ orgMyLoad(); setTimeout(orgTick, 4 * 60000); }, 6000);
  /* سوییچ دو فضا در ستون کناری (فقط کاربر تیمی) */
  uiSync(() => { try{ const co = coScopeMe(), bar = document.getElementById('tabBar'); if(!bar) return; let sw = document.getElementById('coSpSw');
    /* عضو سازمان: «پروژه | سازمان من» (فضای سازمان در همهٔ پروژه‌ها) به‌جای «تیم ما» */
    /* عضو سازمانی که تیم بیرونی همین پروژه هم هست، «تیم ما» (فضای داخلی تیم در پروژه) را هم دارد */
    const OL = orgMine(); if(OL.length && !co && !window.coSpaceCur()){ if(!sw){ sw = document.createElement('div'); sw.id = 'coSpSw'; sw.className = 'co-sw'; const nb = bar.querySelector('#navBrand'); (nb || bar.firstElementChild).after(sw); }
      const n = orgMyT.length, h = '<button type="button" class="on">پروژه</button><button type="button" data-orgopen="">سازمان من' + (n ? '<i class="co-swn">' + toFa(n) + '</i>' : '') + '</button>'; if(sw.__h !== h){ sw.innerHTML = h; sw.__h = h; } return; }
    if(!co){ if(sw) sw.remove(); return; } const cur = window.coSpaceCur() ? 'co' : 'pj';
    if(!sw){ sw = document.createElement('div'); sw.id = 'coSpSw'; sw.className = 'co-sw'; const nb = bar.querySelector('#navBrand'); (nb || bar.firstElementChild).after(sw); }
    /* دو حالت روشن: «پروژه» و «سازمان من» (فضای داخلی تیم؛ کارت سازمانِ همهٔ پروژه‌ها هم همان‌جاست) */
    const nIn = (window.cdMineCount ? window.cdMineCount() : 0) + orgMyT.length;
    const h = '<button type="button" data-cosp="pj" class="' + (cur === 'pj' ? 'on' : '') + '">پروژه</button><button type="button" data-cosp="co" class="' + (cur === 'co' ? 'on' : '') + '">سازمان من' + (nIn && cur !== 'co' ? '<i class="co-swn">' + toFa(nIn) + '</i>' : '') + '</button>'; if(sw.__h !== h){ sw.innerHTML = h; sw.__h = h; }
    document.documentElement.classList.toggle('co-space', cur === 'co');
    /* نوار رنگی فضای فعلی بالای صفحه — اشتباهی در فضای دیگر ثبت نشود */
    let bn = document.getElementById('coSpBan'); const pg = document.querySelector('.page'); if(pg){ if(!bn){ bn = document.createElement('div'); bn.id = 'coSpBan'; pg.prepend(bn); }
      /* زیر سرصفحهٔ چسبان (عنوان ثابت صفحه روی نوار نیفتد) */
      { const hd = pg.querySelector(':scope > .app-head'); if(hd && bn.previousElementSibling !== hd) hd.after(bn); }
      const hb = cur === 'co' ? '<b>سازمان من · فضای داخلی «' + esc(co) + '»</b><span>این‌جا را فقط اعضای تیم شما می‌بینند؛ تیم پروژه و کارفرما نه. سند آماده را با «ارسال به پروژه» رسمی بفرستید.</span><button type="button" data-cosp="pj">رفتن به فضای پروژه</button>'
        : '<b>فضای پروژه</b><span>آنچه این‌جا می‌فرستید رسمی و برای تیم مدیریت پروژه است؛ ' + (coIsCtr(co) ? 'کارهای داخلی تیم' : 'پیش‌نویس و بازبینی داخلی') + ' در «سازمان من».</span><button type="button" data-cosp="co">سازمان من</button>';
      if(bn.__h !== hb){ bn.innerHTML = hb; bn.__h = hb; } bn.className = 'co-ban ' + cur; } }catch(e){} }, 2500);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cosp]'); if(!b) return; e.preventDefault(); e.stopPropagation(); const on = b.dataset.cosp === 'co'; if(!!window.coSpaceCur() === on) return; window.coSpaceSet(on); }, true);
  /* پنل نماینده روی خانه: ارسال صورت وضعیت، ارسال نامه، دیدن کارکرد و اسناد خودش */
  window.repPanelHtml = function(){
    const me = activeUserName(), c = ctrOfRep(me); if(!c) return ''; try{ const co = coScopeMe(); if(co && (!coIsCtr(co) || window.coSpaceCur())) return ''; }catch(e){}
    const I = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
    return '<section class="h3-sec rp-pn h3-a" style="--i:2"><div class="rp-h"><span class="rp-av">' + avatarHtml(c, 'sm', true) + '</span><span class="rp-t"><small>نمایندهٔ پیمانکار</small><b>' + esc(c) + '</b></span></div>'
      + '<div class="rp-a"><button type="button" data-rpgo="statement">' + I('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>') + '<span>ارسال صورت وضعیت</span></button>'
      + '<button type="button" data-rpgo="letter">' + I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>') + '<span>ارسال نامه</span></button>'
      + '<button type="button" data-rpgo="work">' + I('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>') + '<span>کارکرد ما</span></button>'
      + '<button type="button" data-rpgo="mine">' + I('<path d="M4 6h16M4 12h16M4 18h10"/>') + '<span>ارسال‌های من</span></button>' + (window.ptlBtnHtml ? window.ptlBtnHtml('', 'rp-ptl') : '') + '</div></section>';
  };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-rpgo]'); if(!b) return;
    const g = b.dataset.rpgo, c = ctrOfRep(activeUserName());
    if(g === 'work'){ const x = document.createElement('button'); x.type = 'button'; x.dataset.hrprof = c; x.hidden = true; document.body.appendChild(x); x.click(); setTimeout(() => x.remove(), 0); return; }
    try{ if(g === 'statement' || g === 'letter'){ ib.kind = g; window.umOpenIb('new', ''); } else window.umOpenIb('mine', ''); }catch(err){}
  });
  const extIsExt = () => { try{ const L = rawLevel(); return L === 4 || L === 6 || L === 8 || L === 9; }catch(e){ return false; } };
  window.extIsExt = extIsExt;
  async function extSave(user, party, type){
    await recDel(EXT_KIND, String(user)).catch(() => {});
    if(party) await kxListAdd(EXT_KIND, user + '¦' + party + (type ? '¦' + type : '')); if(party && type) coTeamT.set(party, type);
    if(party) extParty.set(nameKey(user), party); else extParty.delete(nameKey(user));
    try{ clearNetCache(); }catch(e){}
  }
  /* پنجرهٔ کوچک نوشتن متن */
  function sugAsk(title, sub){
    return new Promise(res => {
      const bg = document.createElement('div'); bg.className = 'sug-bg';
      bg.innerHTML = '<div class="sug-box" role="dialog" aria-modal="true"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '')
        + '<textarea rows="4" placeholder="چه چیزی باید اصلاح شود؟ مثلاً «مبلغ صورت وضعیت ۲ اشتباه است؛ درست: …»"></textarea>'
        + '<div class="sug-a"><button type="button" class="mini" data-x="1">انصراف</button><button type="button" class="send rf-go" data-ok="1">ارسال پیشنهاد</button></div></div>';
      document.body.appendChild(bg); const ta = bg.querySelector('textarea'); setTimeout(() => ta.focus(), 30);
      const done = v => { bg.remove(); res(v); };
      bg.addEventListener('click', e => { if(e.target === bg || e.target.closest('[data-x]')) done(null); else if(e.target.closest('[data-ok]')){ const v = ta.value.trim(); if(v) done(v); else ta.focus(); } });
    });
  }
  async function sugSend(kind, id, title){
    const txt = await sugAsk('پیشنهاد اصلاح', title || ''); if(!txt) return;
    const o = {k: kind, id: String(id || ''), t: title || '', txt, by: activeUserName(), at: new Date().toISOString(), d: todayShamsi(), st: 'open', p: window.extPartyOf(activeUserName()) || ''};
    const key = 's' + Date.now().toString(36);
    try{ await kxListAdd(SUG_KIND, key + '¦' + JSON.stringify(o)); sugList.unshift(Object.assign({key, raw: key + '¦' + JSON.stringify(o)}, o));
      showDialog('ok', 'پیشنهاد فرستاده شد', 'مدیر پروژه بررسی می‌کند؛ نتیجه در همین مورد دیده می‌شود.'); }
    catch(err){ showDialog('err', 'ارسال نشد', friendlyErr(err)); }
  }
  async function sugDecide(key, st, note){
    const o = sugList.find(x => x.key === key); if(!o) return;
    const n = Object.assign({}, o, {st, dec: activeUserName(), decAt: todayShamsi(), note: note || ''}); delete n.key; delete n.raw;
    await listsDel(SUG_KIND, {like: key + '¦*'});
    await kxListAdd(SUG_KIND, key + '¦' + JSON.stringify(n));
    Object.assign(o, n, {raw: key + '¦' + JSON.stringify(n)});
  }
  const sugCanDecide = () => { try{ return can('sug.decide'); }catch(e){ return false; } };
  /* فهرست پیشنهادهای باز برای مدیر (در «کارهای من») */
  window.sugHtml = function(){
    if(!sugCanDecide()) return '';
    const L = sugList.filter(x => x.st === 'open'); if(!L.length) return '';
    return '<div class="sug-l"><div class="mg3-h">پیشنهادهای اصلاح<span class="n">' + toFa(L.length) + '</span></div>' + L.slice(0, 20).map(x =>
      '<div class="sug-r" data-sugk="' + esc(x.key) + '"><span class="sug-av">' + avatarHtml(x.by, 'sm', true) + '</span><span class="sug-t"><b>' + esc(x.t || (KIND_LABEL[x.k] || 'مورد')) + '</b>'
      + '<small>' + esc(x.by) + (x.p ? ' · ' + esc(x.p) : '') + ' · ' + esc(toFa(x.d || '')) + '</small><p>' + esc(x.txt) + '</p></span>'
      + '<span class="sug-b">' + (x.id ? '<button type="button" class="mini" data-sugopen="' + esc(x.key) + '">دیدن مورد</button>' : '')
      + '<button type="button" class="mini go" data-sugok="' + esc(x.key) + '">اعمال شد</button><button type="button" class="mini" data-sugno="' + esc(x.key) + '">رد</button></span></div>').join('') + '</div>';
  };
  window.sugCountFor = id => sugList.filter(x => x.id === String(id) && x.st === 'open').length;
  document.addEventListener('click', async e => {
    const sb = e.target.closest && e.target.closest('[data-sugsend]');
    if(sb){ e.preventDefault(); e.stopPropagation(); sugSend(sb.dataset.sugkind || '', sb.dataset.sugsend, sb.dataset.sugtitle || ''); return; }
    const op = e.target.closest && e.target.closest('[data-sugopen]');
    if(op){ const o = sugList.find(x => x.key === op.dataset.sugopen); if(o){ let ok = false; try{ ok = window.deckOpenAt && window.deckOpenAt(o.k || 'task', o.id); }catch(er){} if(ok) document.documentElement.classList.add('deck-over-pf'); else try{ gotoAdminItem(o.k || 'task', o.id); }catch(er){} } return; }
    const ok = e.target.closest && e.target.closest('[data-sugok],[data-sugno]');
    if(ok){ const key = ok.dataset.sugok || ok.dataset.sugno, st = ok.dataset.sugok ? 'done' : 'rejected'; ok.disabled = true;
      try{ await sugDecide(key, st); const row = ok.closest('.sug-r'); if(row) row.remove(); try{ shrToast(st === 'done' ? 'اعمال‌شده ثبت شد' : 'پیشنهاد رد شد'); }catch(er){} }
      catch(err){ ok.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
    const ub = e.target.closest && e.target.closest('[data-u-party]');
    if(ub){ e.stopPropagation(); const n = ub.dataset.uParty, host = ub.closest('[data-user-row]') || ub.parentElement, v = String((host.querySelector('.u-party') || {}).value || '').trim();
      ub.disabled = true; try{ await extSave(n, v); showDialog('ok', 'ثبت شد', v ? n + ' به پروندهٔ «' + v + '» وصل شد.' : 'اتصال ' + n + ' برداشته شد.'); }
      catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } ub.disabled = false; }
  }, true);
  /* عکس کارت پیمانکار و طرف‌ها؛ مدیر سامانه و مسئول پرونده‌ها دکمهٔ تغییر عکس دارند */
  function ctAvaHtml(name){
    let ed = false; try{ ed = canAny('ctr.contact', 'ctr.edit', 'write.adm'); }catch(e){}
    return '<span class="ct-ava">' + avatarHtml(name, 'lg', true) + (ed ? '<button type="button" class="ct-cam" data-ctava="' + esc(name) + '" title="تغییر عکس" aria-label="تغییر عکس">' + PF_I.cam + '</button>' : '') + '</span>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ctava]'); if(!b) return;
    e.stopPropagation(); e.preventDefault(); pickAvatarFor(b.dataset.ctava, true);
  }, true);
  /* حروف اول — عنوان‌ها (آقای، مهندس، دکتر…) و واژه‌های سازمانی (شرکت، گروه، مؤسسه…) کنار می‌روند؛
     دو حرف با نیم‌فاصله جدا تا فارسی به هم نچسبد و کلمه نسازد («پ‌م» نه «پم»)؛ نام تک‌کلمه‌ای یک حرف؛ لاتین بزرگ */
  const INI_SKIP = /^(آقای|آقا|خانم|سرکار|جناب|مهندس|مهندسی|دکتر|استاد|حاج|حاجی|شرکت|گروه|موسسه|مؤسسه|موسسهٔ|مؤسسهٔ|پیمانکاری|پیمانکار|سازمان|کارخانه|فروشگاه|بازرگانی|تولیدی|صنایع|مجتمع|دفتر|مهندسین|مشاور|مشاوران|تعاونی|سهامی|خاص|عام|و|the|co\.?|inc\.?|ltd\.?|group)$/i;
  function initialsOf(name){
    const all = String(name || '').replace(/[()«»"'،,.\-_/]+/g, ' ').trim().split(/\s+/).filter(Boolean);
    let w = all.filter(x => !INI_SKIP.test(x)); if(!w.length) w = all;
    const ch = x => { const c = Array.from(x || '').find(c => /[\p{L}\p{N}]/u.test(c)) || ''; return /[a-z]/i.test(c) ? c.toUpperCase() : c; };
    if(w.length < 2) return ch(w[0]);
    const a = ch(w[0]), b = ch(w[w.length > 2 && w[1].length <= 2 ? 2 : 1]);
    /* دو الف کنار هم («اا») مثل دو خط دیده می‌شود: فقط یک حرف */
    if(/[اآأإ]/.test(a) && /[اآأإ]/.test(b)) return a;
    return a + '\u200c' + b;
  }
  window.initialsOf = initialsOf;
  // پیام‌های خوانده‌نشدهٔ هر فرستنده (برای نشان روی عکس)
  let unreadFromMap = {};
  function refreshUnreadMap(){
    unreadFromMap = {};
    const me = activeUserName();
    (allMessages || []).forEach(r => {
      // فقط پیام‌های واقعی نشان قرمز روی عکس می‌سازند
      if(pick(r,N.kind) !== MSG_KIND) return;
      if(nameKey(pick(r,N.to)) !== nameKey(me)) return;
      if(pick(r,N.state) === 'خوانده‌شده') return;
      const k = nameKey(pick(r,N.from));
      unreadFromMap[k] = (unreadFromMap[k] || 0) + 1;
    });
  }

  /* نشان نقش: «مدیریت» (سطح ۲ یا سمت مدیر) و «سرپرست کارگاه» — روی
     عکس هر جا (فهرست‌ها، کارت‌ها، نمودارها) و کنار نام */
  /* برچسب متنی رسمی کنار نام. مدیریت کارگران برچسب ندارد (در سطح مدیریت نیست). */
  const ROLE_TAG = {mgr:{t:'مدیریت پروژه'}, sup:{t:'سرپرست کارگاه'}};
  /* حافظهٔ کوتاه‌عمر (۱٫۵ ثانیه) — در یک بار کشیدن فهرست هر نام ده‌ها بار پرسیده می‌شد */
  function roleTagOf(name){
    if(!name) return '';
    const RTO = roleTagOf.__c || (roleTagOf.__c = {m: new Map(), t: 0});
    const now = Date.now(); if(now - RTO.t > 1500){ RTO.m.clear(); RTO.t = now; }
    if(RTO.m.has(name)) return RTO.m.get(name);
    const v = roleTagOf0(name); RTO.m.set(name, v); return v;
  }
  function roleTagOf0(name){
    /* از اجازه‌های همان شخص (قابل تنظیم در دسترسی‌ها)، نه از متن نام سمت یا عدد سطح */
    const cu = k => { try{ return canUser(name, k); }catch(e){ return false; } };
    try{ if(isAdminName(name)) return ''; }catch(e){}
    if(cu('crew.boss') && !cu('home.mgr')) return '';      // مدیریت کارگران نشان ندارد
    if(cu('home.mgr')) return 'mgr';
    if(cu('fine.approve')) return 'sup';
    return '';
  }
  /* برچسب حدسی «مدیریت پروژه / سرپرست کارگاه» برداشته شد (از اجازه‌ها حدس زده می‌شد و غلط درمی‌آمد)؛ هر جا لازم است سمت واقعی شخص نوشته می‌شود */
  const roleTagHtml = name => '';
  /* بی‌عکس‌ها — دایرهٔ گرادیانی با رنگ ثابت هر نام (از یک پالت آرام) و حروف سفید؛ پیمانکار: نشان کوچک رشته‌اش گوشهٔ عکس */
  const AVA_HUES = [205, 168, 262, 24, 340, 145, 192, 38, 285, 4, 222, 128, 230, 182, 310, 52];
  function avaHue(n){ let h = 0; String(n || '').split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) % 9973; }); return AVA_HUES[h % AVA_HUES.length]; }
  window.avaHue = avaHue;
  /* «مونوگرام نرم» برای افراد و طرف‌های بی‌عکس — رنگ پایه از نام، و از همان نام جای هالهٔ نور و رنگ دوم کمی جابه‌جا،
     پس دو نفرِ هم‌رنگ هم یکسان دیده نمی‌شوند. سازمان‌ها (شرکت، گروه…) گوشه‌گرد مربعی، افراد دایره. */
  const AVA_ORG = /(^|\s)(شرکت|گروه|موسسه|مؤسسه|موسسهٔ|مؤسسهٔ|سازمان|کارخانه|فروشگاه|بازرگانی|تولیدی|صنایع|مجتمع|دفتر|مهندسین|مشاوران|تعاونی|امانی|co\.?|inc\.?|ltd\.?|group)(\s|$)/i;
  /* رنگ آواتار بی‌عکس = طرفِ فرد در پروژه (نه نام): پرسنل/تیم مدیریت آبی، کارفرما کهربایی، مالک بنفش، مشاور و ناظر سبز،
     طراح صورتی، پیمانکار آجری، تأمین‌کننده فیروزه‌ای؛ نامعلوم خاکستری. هم‌خانوادهٔ رنگ‌های گروه‌های چارت سازمانی. */
  const AVA_SAT = {};
  const AVA_SIDE = {pm: [208, 'پرسنل'], emp: [44, 'کارفرما'], own: [268, 'مالک'], cons: [152, 'مشاور و ناظر'], dsg: [332, 'طراح'], ctr: [6, 'پیمانکار'], sup: [186, 'تأمین‌کننده'], x: [215, '']};
  const AVA_SD = new Map(); let AVA_SDT = 0;
  function avaSide(n){
    n = String(n || '').trim(); if(!n) return 'x';
    if(Date.now() - AVA_SDT > 30000){ AVA_SD.clear(); AVA_SDT = Date.now(); }
    if(AVA_SD.has(n)) return AVA_SD.get(n);
    let k = '';
    try{
      const isP = typeof personRow === 'function' && !!(personRow(n) || (window.__peopleAll || []).some(p => p && nameKey(p.name) === nameKey(n)));
      let rl = ''; try{ rl = String(roleOf(n) || ''); }catch(e){}
      if(isP){ let sd = ''; try{ sd = typeof ogPersonInfo === 'function' ? ogPersonInfo(n).side : ''; }catch(e){}
        k = sd || 'pm'; if(/طراح/.test(rl) && k !== 'emp' && k !== 'own') k = 'dsg'; }
      else if(/(^|\s)کارفرما(\s|$)/.test(n)) k = 'emp';
      else { let t = ''; try{ t = typeof ctrTypeOf === 'function' ? ctrTypeOf(n) : ''; }catch(e){}
        if(/امانی/.test(n)) k = 'pm';
        else if(t === 'cons' && /طرح|طراح/.test(n)) k = 'dsg';
        else if(AVA_SIDE[t]) k = t;
        else if(/(^|\s)(مشاور|ناظر)/.test(n)) k = 'cons'; else if(/طراح/.test(n)) k = 'dsg';
        /* کاربر سامانه نیست و نوعش ثبت نشده: طرف قرارداد/کارگاه = پیمانکار */
        else k = 'ctr'; }
    }catch(e){}
    k = AVA_SIDE[k] ? k : 'x'; if(k !== 'x') AVA_SD.set(n, k); return k;
  }
  window.avaSide = avaSide; window.AVA_SIDE = AVA_SIDE;
  function avaVars(n){ let h = 7; String(n || '').split('').forEach(c => { h = (h * 131 + c.charCodeAt(0)) % 1000003; });
    const sd = avaSide(n);
    return AVA_SIDE[sd][0] + ';--as:' + (sd === 'x' ? '8%' : (AVA_SAT[sd] || 62) + '%') + ';--ax:' + (18 + h % 64) + '%;--ay:' + (12 + (h >> 3) % 40) + '%;--ad:' + (((h >> 6) % 5) * 12 - 24) + ';--aa:' + (115 + (h >> 9) % 130) + 'deg'; }
  const avaOrg = n => AVA_ORG.test(String(n || '').trim()) ? ' org' : '';
  window.avaVars = avaVars; window.avaOrg = avaOrg;
  /* رشته‌ها و نشان‌ها — فهرست قابل ویرایش (قوانین پروژه «disc.cfg»): نام، کلیدواژه‌ها، رنگ و آیکون هر رشته.
     صفحهٔ «رشته‌ها و نشان‌ها» (میز کار › فنی و مهندسی) هم همین فهرست را نشان می‌دهد و ویرایش می‌کند و رشتهٔ هر پیمانکار را تعیین می‌کند. */
  const DISC_SVG = {
    bolt:'<path d="M13 2.5L5 13h6l-1 8.5L18 11h-6z"/>', wrench:'<path d="M14.5 6.5a4 4 0 00-5.4 5.2L3.5 17.3l3.2 3.2 5.6-5.6a4 4 0 005.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    beam:'<path d="M5 4h14M5 20h14M12 4v16M8 4v2M16 4v2M8 18v2M16 18v2"/>', facade:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M4 9h16M4 15h16M12 3v18"/>',
    brush:'<path d="M4 20l4-1 10-10-3-3L5 16z"/><path d="M13.5 7.5l3 3"/>', brick:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 10h18M3 15h18M9 5v5M15 10v5M9 15v4"/>',
    tree:'<path d="M12 21v-6M7 15a5 5 0 1110 0z"/>', lift:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9.5 9l2.5-2.5L14.5 9M9.5 15l2.5 2.5 2.5-2.5"/>',
    drop:'<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>', earth:'<path d="M3 19h18M5 19l4-8h6l4 8M9 11l1-5h4l1 5"/>',
    door:'<path d="M6 21V4a1 1 0 011-1h10a1 1 0 011 1v17M4 21h16"/><circle cx="14.5" cy="12" r=".9"/>', fire:'<path d="M12 21a6 6 0 006-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-1.5-2-1.5-3C7 10 6 12.5 6 15a6 6 0 006 6z"/>',
    pipe:'<path d="M4 9h7a2 2 0 012 2v9M4 5h9a6 6 0 016 6v9"/>', ruler:'<path d="M3 17L17 3l4 4L7 21z"/><path d="M8 12l2 2M11 9l2 2M14 6l2 2"/>'
  };
  const DISC_DEF = [
    {t:'برق', k:'برق الکتر', h:46, i:'bolt'}, {t:'تأسیسات مکانیکی', k:'مکانیک تأسیسات تاسیسات لوله گاز تهویه سرمایش گرمایش', h:200, i:'wrench'},
    {t:'سازه', k:'سازه اسکلت بتن آرماتور فلز جوش قالب', h:215, i:'beam'}, {t:'نما', k:'نما سنگ کرتین شیشه', h:182, i:'facade'},
    {t:'معماری و نازک‌کاری', k:'معمار نازک گچ کاشی نقاش سرامیک کف رنگ کابینت', h:285, i:'brush'}, {t:'درب و پنجره', k:'درب پنجره', h:262, i:'door'},
    {t:'بنایی و سفت‌کاری', k:'بنا ابنیه سفت آجر بلوک دیوار', h:20, i:'brick'}, {t:'محوطه', k:'محوطه سبز باغ آسفالت', h:130, i:'tree'},
    {t:'آسانسور', k:'آسانسور بالابر', h:255, i:'lift'}, {t:'عایق‌کاری', k:'عایق ایزوگام آب‌بندی', h:195, i:'drop'}, {t:'عملیات خاکی', k:'خاک گود حفاری تخریب', h:35, i:'earth'},
    {t:'اطفای حریق', k:'حریق اطفا', h:4, i:'fire'}
  ];
  function discList(){ let v = ''; try{ v = window.pmRule ? window.pmRule('disc.cfg', '') : ''; }catch(e){} if(v){ try{ const a = typeof v === 'string' ? JSON.parse(v) : v; if(Array.isArray(a) && a.length) return a; }catch(e){} } return DISC_DEF; }
  window.discList = discList; window.DISC_SVG = DISC_SVG;
  const discSvg = i => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + (DISC_SVG[i] || DISC_SVG.ruler) + '</svg>';
  function discFind(d){ const t = String(d || ''); if(!t) return null; const L = discList();
    /* اول نام دقیق رشته (رشتهٔ تعیین‌شده برای پیمانکار)، بعد زودترین کلیدواژه در متن */
    let m = L.find(x => x.t === t.trim()); if(m) return m;
    let best = null, bi = 1e9; L.forEach(x => String(x.k || x.t).split(/\s+/).filter(Boolean).forEach(w => { const i = t.indexOf(w); if(i !== -1 && i < bi){ bi = i; best = x; } })); return best; }
  function discIcon(d){ const m = discFind(d); return m ? {h: +m.h || 205, t: m.t, svg: discSvg(m.i)} : null; }
  window.discIcon = discIcon; window.discFind = discFind;
  window.discOpen = function(focus){
    const ed = (function(){ try{ return canAny('ctr.contact'); }catch(e){ return false; } })();
    let L = discList().map(x => Object.assign({}, x)), tab = focus ? 'ctr' : 'list', q = '', op = -1;
    const ctrs = () => { const M = new Map(); try{ (adminAll || []).forEach(a => { if(a.kind !== 'contract' || !a.row) return; ctrPartySplit(String(pick(a.row,AD.cParty) || '')).forEach(pp => { const c = ctrCanon(pp); if(c) M.set(nameKey(c), c); }); }); }catch(e){}
      try{ Array.from(ctrContacts.values()).forEach(c => { if(c && c.name && (!c.t || c.t === 'ctr' || c.t === 'sup')) M.set(nameKey(c.name), c.name); }); }catch(e){} return Array.from(M.values()).sort((a, b) => a.localeCompare(b, 'fa')); };
    const bdg = (x, sz) => '<span class="dsc-b" style="--dh:' + (+x.h || 205) + (sz ? ';--sz:' + sz + 'px' : '') + '">' + discSvg(x.i) + '</span>';
    const paint = () => {
      let h = '<div class="dsc"><div class="dsc-tabs"><button type="button" data-dsct="list" class="' + (tab === 'list' ? 'on' : '') + '">رشته‌ها<i>' + toFa(L.length) + '</i></button><button type="button" data-dsct="ctr" class="' + (tab === 'ctr' ? 'on' : '') + '">پیمانکاران</button></div>';
      if(tab === 'list'){
        h += '<p class="dsc-hint">هر رشته یک آیکون و رنگ دارد؛ کلیدواژه‌ها از روی عنوان قرارداد یا رشتهٔ ثبت‌شده رشتهٔ پیمانکار را پیدا می‌کنند.' + (ed ? '' : ' (فقط مشاهده)') + '</p><div class="dsc-l">'
          + L.map((x, i) => '<div class="dsc-r' + (op === i ? ' op' : '') + '" data-dsci="' + i + '">' + (ed ? '<button type="button" class="dsc-bb" data-dscop="1" title="تغییر آیکون و رنگ">' + bdg(x, 38) + '</button>' : bdg(x, 38))
            + '<div class="dsc-f"><input class="dsc-n" value="' + esc(x.t) + '" placeholder="نام رشته"' + (ed ? '' : ' disabled') + '><input class="dsc-k" value="' + esc(x.k || '') + '" placeholder="کلیدواژه‌ها با فاصله"' + (ed ? '' : ' disabled') + '></div>'
            + (ed ? '<button type="button" class="dsc-x" data-dscdel="1" title="حذف رشته" aria-label="حذف">×</button>' : '')
            + (ed && op === i ? '<div class="dsc-ed"><div class="dsc-ics">' + Object.keys(DISC_SVG).map(k => '<button type="button" class="' + (k === x.i ? 'on' : '') + '" data-dscic="' + k + '" title="' + k + '">' + discSvg(k) + '</button>').join('') + '</div>'
              + '<div class="dsc-hs">' + [4, 20, 35, 46, 130, 182, 195, 200, 215, 255, 262, 285, 330].map(v => '<button type="button" class="' + (+x.h === v ? 'on' : '') + '" data-dsch="' + v + '" style="--dh:' + v + '"></button>').join('') + '</div></div>' : '') + '</div>').join('') + '</div>'
          + (ed ? '<div class="dsc-ft"><button type="button" class="mini" data-dscadd="1">+ رشتهٔ تازه</button><button type="button" class="mini" data-dscreset="1">پیش‌فرض</button><button type="button" class="mini go" data-dscsave="1">ذخیره</button></div>' : '');
      }else{
        const C = ctrs().filter(n => !q || n.indexOf(q) !== -1);
        h += '<label class="dsc-q"><input type="search" data-dscq="1" placeholder="جست‌وجوی پیمانکار…" value="' + esc(q) + '"></label><div class="dsc-cl">'
          + C.map(n => { let d0 = ''; try{ d0 = ctrDiscOf(n) || ''; }catch(e){} const auto = !d0; const m = discFind(d0) || (function(){ try{ const b = ctrDiscBadge(n); const t = (b.match(/title="([^"]*)"/) || [])[1]; return t ? discFind(t) : null; }catch(e){ return null; } })();
            return '<div class="dsc-c' + (focus && nameKey(n) === nameKey(focus) ? ' hl' : '') + '">' + (m ? bdg(m, 30) : '<span class="dsc-b none">—</span>') + '<b>' + esc(n) + '</b>'
              + '<select data-dscfor="' + esc(n) + '"' + (ed ? '' : ' disabled') + '><option value="">' + (m && auto ? 'خودکار: ' + esc(m.t) : 'خودکار') + '</option>' + L.map(x => '<option' + (!auto && m && m.t === x.t ? ' selected' : '') + '>' + esc(x.t) + '</option>').join('') + '</select></div>'; }).join('') + '</div>';
      }
      return h + '</div>'; };
    const M = fxModal('discM', 'رشته‌ها و نشان‌ها', 'آیکون و رنگ هر رشته، و رشتهٔ هر پیمانکار', paint(), true);
    const B = M.querySelector('.fx-bd'); const re = () => { B.innerHTML = paint(); if(focus){ const hl = B.querySelector('.dsc-c.hl'); if(hl) hl.scrollIntoView({block:'center'}); } };
    re();
    B.addEventListener('input', e => { const r = e.target.closest('[data-dsci]'); if(r){ const x = L[+r.dataset.dsci]; if(e.target.classList.contains('dsc-n')) x.t = e.target.value; if(e.target.classList.contains('dsc-k')) x.k = e.target.value; }
      if(e.target.matches('[data-dscq]')){ q = e.target.value.trim(); const c = e.target.selectionStart; re(); const i = B.querySelector('[data-dscq]'); if(i){ i.focus(); try{ i.setSelectionRange(c, c); }catch(er){} } } });
    B.addEventListener('change', async e => { const sl = e.target.closest('[data-dscfor]'); if(!sl) return; const n = sl.dataset.dscfor; sl.disabled = true;
      try{ const o = Object.assign({}, ctrContactOf(n) || {}); delete o.name; if(sl.value) o.d = sl.value; else delete o.d; await ctrContactSave(n, o); try{ DISC_C.clear(); DISC_C.__ct = null; }catch(er){} shrToast('رشتهٔ «' + n + '» ذخیره شد'); re(); }
      catch(er){ sl.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(er)); } });
    B.addEventListener('click', async e => { const t = e.target;
      const tb = t.closest('[data-dsct]'); if(tb){ tab = tb.dataset.dsct; re(); return; }
      const r = t.closest('[data-dsci]'), x = r ? L[+r.dataset.dsci] : null;
      if(t.closest('[data-dscop]') && x){ op = op === +r.dataset.dsci ? -1 : +r.dataset.dsci; re(); return; }
      const ic = t.closest('[data-dscic]'); if(ic && x){ x.i = ic.dataset.dscic; re(); return; }
      const hh = t.closest('[data-dsch]'); if(hh && x){ x.h = +hh.dataset.dsch; re(); return; }
      if(t.closest('[data-dscdel]') && x){ L.splice(+r.dataset.dsci, 1); op = -1; re(); return; }
      if(t.closest('[data-dscadd]')){ L.push({t:'رشتهٔ تازه', k:'', h:205, i:'ruler'}); op = L.length - 1; re(); const l = B.querySelector('.dsc-r.op .dsc-n'); if(l){ l.focus(); l.select(); } return; }
      if(t.closest('[data-dscreset]')){ L = DISC_DEF.map(y => Object.assign({}, y)); op = -1; re(); return; }
      const sv = t.closest('[data-dscsave]'); if(sv){ sv.disabled = true; const v = L.filter(y => String(y.t || '').trim()).map(y => ({t: y.t.trim(), k: String(y.k || '').trim(), h: +y.h || 205, i: y.i || 'ruler'}));
        try{ await window.coRuleSet({'disc.cfg': JSON.stringify(v)}); window.__pmRules['disc.cfg'] = JSON.stringify(v); try{ DISC_C.clear(); DISC_C.__ct = null; }catch(er){} shrToast('رشته‌ها ذخیره شد'); sv.disabled = false; }
        catch(er){ sv.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(er)); } } });
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-discfor]'); if(!b || b.tagName === 'SELECT') return; e.preventDefault(); e.stopPropagation(); window.discOpen(b.dataset.discfor); }, true);
  const DISC_C = new Map(); let DISC_T = 0;
  function ctrDiscBadge(n){ if(!n) return ''; if(Date.now() - DISC_T > 30000){ DISC_C.clear(); DISC_C.__ct = null; DISC_T = Date.now(); }
    if(!DISC_C.has(n)){ let d = ''; try{ d = ctrDiscOf(n) || ''; }catch(e){}
      /* بی‌رشتهٔ ثبت‌شده: عنوان یا موضوع آخرین قرارداد همین طرف (مثلاً «قرارداد بنایی») */
      if(!discIcon(d)){ try{ if(!DISC_C.__ct){ const M = new Map(); (adminAll || []).forEach(a => { if(a.kind !== 'contract' || !a.row) return; const t = String(pick(a.row,AD.cTitle) || '') + ' ' + String(pick(a.row,AD.cSubject) || '') + ' ' + String(pick(a.row,AD.cType) || '');
            ctrPartySplit(String(pick(a.row,AD.cParty) || '')).forEach(pp => { const k = nameKey(ctrCanon(pp)); if(k && discIcon(t)) M.set(k, t); }); }); DISC_C.__ct = M; }
          d = DISC_C.__ct.get(nameKey(ctrCanon(n))) || d; }catch(e){} }
      DISC_C.set(n, discIcon(d)); }
    const ic = DISC_C.get(n); return ic ? '<i class="ava-dc" style="--dh:' + ic.h + '" title="' + esc(ic.t) + '" data-discfor="' + esc(n) + '">' + ic.svg + '</i>' : ''; }
  /* رشتهٔ یک پیمانکار ({h,t,svg} یا null) — برای چیپ رشته در سربرگ کارت */
  function ctrDiscInfo(n){ if(!n) return null; ctrDiscBadge(n); return DISC_C.get(n) || null; }
  window.ctrDiscBadge = ctrDiscBadge; window.ctrDiscInfo = ctrDiscInfo;
  function avatarHtml(name, cls, noCount){
    if(!name) return '';
    const img = avatarOf(name);
    const rk = roleTagOf(name);
    const n = noCount ? 0 : ((typeof unreadFromMap !== 'undefined')
      ? (unreadFromMap[nameKey(name)] || 0) : 0);
    return '<span class="ava has-ring '+(cls || '')+' person'+(n ? ' has-msg' : '')+(rk ? ' r-' + rk : '')+(img ? '' : ' noimg' + avaOrg(name))+'" '+(img ? '' : 'style="--ah:' + avaVars(name) + '" ')
      + 'data-person="'+esc(name)+'" '
      + 'title="'+(n ? toFa(n)+' پیام خوانده‌نشده از ' : 'نمایش پروفایل ')+esc(name)+(rk ? ' — ' + ROLE_TAG[rk].t : '')+'" '
      + 'role="button" tabindex="0">'
      + (img ? '<img src="'+esc(img)+'" alt="">' + ctrRing(name) : ctrAvaIn(name))
      + (n ? '<i class="msg-dot">'+toFa(n)+'</i>' : '')
      + '</span>';
  }
  /* عکس پیمانکار/طرف (یا حروف اول در دایره)؛ با زدن، کارت پیمانکار باز می‌شود */
  /* ۵۹۴ ← بی‌عکس = «آدمک» شیک (مثل سایت‌های بزرگ): نیم‌تنهٔ ساده که از لبهٔ پایین بیرون می‌آید، روی همان زمینهٔ نرمِ رنگِ نام؛
     آدمک چند لایه (سایهٔ نرم زیر سر، برق ملایم روی سر و شانه) و در هر ظرفی پر می‌شود. سازمان‌ها گوشه‌گرد مربعی. نام کامل در title. */
  function avaIconFor(){ return null; }
  window.avaIconFor = avaIconFor;
  /* طرف‌های پروژه (پیمانکار، کارفرما، مشاور، طراح، مالک، تأمین‌کننده) حلقهٔ رنگ نوعشان را دارند — به‌ویژه وقتی عکس دارند و رنگ پس‌زمینه دیده نمی‌شود */
  function ctrRing(name){ try{ const sd = avaSide(name) || 'pm'; const S = AVA_SIDE[sd]; return '<i class="pty-ring" style="--pr:' + S[0] + ';--prc:var(--ty-' + (PTY_DEF[sd] ? sd : 'pm') + ')" title="' + esc(S[1]) + '" aria-hidden="true"></i>'; }catch(e){ return ''; } }
  /* رنگ هر نوع طرف (پیمانکار، کارفرما، مشاور…) — یک جا برای کل پروژه؛ کارت‌ها، حلقهٔ عکس، برچسب نوع و نشان‌ها از همین رنگ‌ها.
     در lists با kind = PTY_KIND به شکل «cfg¦JSON». */
  const PTY_KIND = 'رنگ طرف‌ها';
  const PTY_DEF = {ctr: '#d2583c', emp: '#c8902a', own: '#7a5bc7', cons: '#239b6c', dsg: '#c4467f', sup: '#1597ad', pm: '#2f6db5'};
  const PTY_LB = [['ctr', 'پیمانکار'], ['emp', 'کارفرما'], ['own', 'مالک / سرمایه‌گذار'], ['cons', 'مشاور و ناظر'], ['dsg', 'طراح'], ['sup', 'تأمین‌کننده'], ['pm', 'پرسنل پروژه']];
  let ptyCol = (function(){ try{ return Object.assign({}, PTY_DEF, JSON.parse(localStorage.getItem('siteLogM.ptyCol') || '{}')); }catch(e){ return Object.assign({}, PTY_DEF); } })();
  const ptyOk = c => /^#[0-9a-f]{6}$/i.test(String(c || ''));
  /* رنگ پیش‌فرض عکس‌های بی‌تصویر (حروف/آدمک) هم از همین رنگ‌ها — ته‌رنگ و اشباع هر نوع */
  const hexHs = c => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); if(!m) return null; const v = parseInt(m[1], 16), r = (v >> 16 & 255) / 255, g = (v >> 8 & 255) / 255, b = (v & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2; let h = 0;
    if(d){ h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = Math.round(h * 60); if(h < 0) h += 360; }
    const sa = d ? d / (1 - Math.abs(2 * l - 1)) : 0; return {h, s: Math.round(Math.max(22, Math.min(78, sa * 100)))}; };
  function ptyApply(){ const st = document.documentElement.style; Object.keys(PTY_DEF).forEach(k => { const c = ptyOk(ptyCol[k]) ? ptyCol[k] : PTY_DEF[k]; st.setProperty('--ty-' + k, c);
      const hs = hexHs(c); if(hs && AVA_SIDE[k]){ AVA_SIDE[k][0] = hs.h; AVA_SAT[k] = hs.s; } });
    /* عکس‌های بی‌تصویری که الان روی صفحه‌اند */
    try{ document.querySelectorAll('[style*="--ah:"]').forEach(el => { const nm = el.getAttribute('title') || (el.closest('[data-hrprof]') || {}).dataset && el.closest('[data-hrprof]').dataset.hrprof; if(!nm) return;
      const sd = avaSide(String(nm).split(' · ')[0]); if(!sd || !AVA_SIDE[sd]) return; el.style.setProperty('--ah', AVA_SIDE[sd][0]); el.style.setProperty('--as', (AVA_SAT[sd] || 62) + '%'); }); }catch(e){} }
  ptyApply();
  window.ptyColors = () => Object.assign({}, ptyCol);
  async function ptyLoad(){
    if(BACKEND !== 'supabase') return;
    try{ const r = await supaFetch('lists?kind=eq.' + encodeURIComponent(PTY_KIND) + '&select=value&limit=1');
      const v = String((r && r[0] && r[0].value) || ''), i = v.indexOf('¦'); const o = i > 0 ? JSON.parse(v.slice(i + 1)) : {};
      ptyCol = Object.assign({}, PTY_DEF, o); try{ localStorage.setItem('siteLogM.ptyCol', JSON.stringify(o)); }catch(e){} ptyApply(); }catch(e){}
  }
  setTimeout(ptyLoad, 2400);
  const ptyCanEdit = () => { try{ return canAny('org.edit'); }catch(e){ return false; } };
  window.ptyOpen = function(){
    let m = document.getElementById('ptyM'); if(m) m.remove();
    const ed = ptyCanEdit(), cur = Object.assign({}, ptyCol);
    m = document.createElement('div'); m.id = 'ptyM'; m.className = 'modal-bg';
    const row = ([k, lb]) => '<div class="pty-r" data-ptyk="' + k + '"><span class="pty-sw"><i class="pty-av" style="--c:' + cur[k] + '"><i></i></i></span>'
      + '<span class="pty-t"><b>' + esc(lb) + '</b><em class="pty-tag" style="--c:' + cur[k] + '"><i></i>' + esc(lb) + '</em></span>'
      + '<label class="pty-in"><input type="color" value="' + esc(cur[k]) + '"' + (ed ? '' : ' disabled') + ' aria-label="رنگ ' + esc(lb) + '"><code dir="ltr">' + esc(cur[k]) + '</code></label></div>';
    m.innerHTML = '<div class="modal pty-m" role="dialog" aria-label="رنگ طرف‌ها"><div class="pty-hd"><div><b>رنگ طرف‌ها</b><small>رنگ هر نوع طرف در کارت‌ها، حلقهٔ دور عکس، برچسب نوع و نشان‌ها — برای همهٔ کاربران این پروژه</small></div><button type="button" class="pty-x" data-ptyx aria-label="بستن"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
      + '<div class="pty-l">' + PTY_LB.map(row).join('') + '</div>'
      + (ed ? '<div class="pty-f"><button type="button" class="pty-b" data-ptyreset>رنگ‌های پیش‌فرض</button><button type="button" class="pty-b pri" data-ptysave>ثبت برای همه</button></div>'
            : '<div class="pty-f"><small>فقط مدیر سامانه یا دارندهٔ اجازهٔ «ویرایش ساختار» می‌تواند رنگ‌ها را عوض کند.</small></div>')
      + '</div>';
    document.body.appendChild(m);
    const paintRow = (r, c) => { r.querySelectorAll('[style*="--c"]').forEach(x => x.style.setProperty('--c', c)); const cd = r.querySelector('code'); if(cd) cd.textContent = c; const ip = r.querySelector('input'); if(ip && ip.value !== c) ip.value = c; };
    m.addEventListener('input', e => { const ip = e.target.closest('input[type="color"]'); if(!ip) return; const r = ip.closest('[data-ptyk]'); cur[r.dataset.ptyk] = ip.value; paintRow(r, ip.value); document.documentElement.style.setProperty('--ty-' + r.dataset.ptyk, ip.value); });
    m.addEventListener('click', async e => {
      if(e.target === m || e.target.closest('[data-ptyx]')){ ptyApply(); m.remove(); return; }
      if(e.target.closest('[data-ptyreset]')){ Object.assign(cur, PTY_DEF); m.querySelectorAll('[data-ptyk]').forEach(r => { paintRow(r, cur[r.dataset.ptyk]); document.documentElement.style.setProperty('--ty-' + r.dataset.ptyk, cur[r.dataset.ptyk]); }); return; }
      const sv = e.target.closest('[data-ptysave]'); if(!sv) return;
      sv.disabled = true;
      const o = {}; Object.keys(PTY_DEF).forEach(k => { if(ptyOk(cur[k]) && cur[k].toLowerCase() !== PTY_DEF[k]) o[k] = cur[k].toLowerCase(); });
      try{
        if(BACKEND === 'supabase'){ await listsDel(PTY_KIND); if(Object.keys(o).length) await kxListAdd(PTY_KIND, 'cfg¦' + JSON.stringify(o)); }
        ptyCol = Object.assign({}, PTY_DEF, o); try{ localStorage.setItem('siteLogM.ptyCol', JSON.stringify(o)); }catch(er){} ptyApply();
        m.remove(); try{ shrToast('رنگ طرف‌ها ثبت شد'); }catch(er){}
      }catch(err){ sv.disabled = false; showDialog('err', 'ثبت نشد', friendlyErr(err)); }
    });
  };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-ptycol]')){ e.preventDefault(); window.ptyOpen(); } });
  window.ctrRing = ctrRing;
  function ctrAvaIn(name){ const img = avatarOf(name); if(img) return '<img src="' + esc(img) + '" alt="" loading="lazy">' + ctrRing(name);
    const sl = AVA_SIDE[avaSide(name)][1];
    return '<var class="ava-mg sil' + avaOrg(name) + '" style="--ah:' + avaVars(name) + '" title="' + esc(name + (sl ? ' · ' + sl : '')) + '"><i class="mg-t">' + esc(initialsOf(name)) + '</i></var>' + ctrRing(name); }
  function ctrAva(name, cls){ if(!name) return ''; const ni = !avatarOf(name); return '<span class="ava has-ring ctr-ava ' + (cls || '') + (ni ? ' noimg' + avaOrg(name) + '" style="--ah:' + avaVars(name) : '') + '" data-hrprof="' + esc(name) + '" title="' + esc(name) + '">' + ctrAvaIn(name) + '</span>'; }
  window.ctrAva = ctrAva; window.ctrAvaIn = ctrAvaIn;
  /* هر جا نام پیمانکار به‌شکل پیوند آمده (پرونده‌ها، گزارش نیروی انسانی، نمودارها، کارت‌ها)
     و هنوز عکس ندارد، عکس کوچکش کنار نام می‌نشیند */
  (function(){
    const SEL = '[data-hrprof],[data-ktctr],[data-cdxprof],[data-flrctr]';
    const nm = el => String(el.dataset.hrprof || el.dataset.ktctr || el.dataset.cdxprof || el.dataset.flrctr || '').trim();
    const norm = t => String(t || '').replace(/\s+/g, ' ').trim();
    function deco(el){
      if(el.__ca || el.classList.contains('ava') || el.closest('.ava, .ct-ava, svg') || el.querySelector('.ava, img, svg')) { el.__ca = 1; return; }
      el.__ca = 1; const n = nm(el); if(!n || n.length < 2) return;
      /* جایی که خودش عکس دارد (سرتیتر کارت، ردیف پرونده، چارت سازمانی) دوباره اضافه نمی‌شود */
      const box = el.closest('.hr-head, .hv2, li, .cdx-r, .flr-rt, .ogc-n, .ogl-n, .mc-head, .ktc-it, .pp-it, .ms-pt, .adm-pty-h');
      if(box && box.querySelector('.ava, .cdx-av, .ap-ic')) return;
      const par = el.parentElement; if(par && par.querySelector(':scope > .ava, :scope > span > .ava, :scope > .ct-ava')) return;
      let tg = null;
      if(norm(el.textContent) === norm(n)) tg = el;
      else tg = Array.from(el.querySelectorAll('b, strong, span')).find(x => !x.children.length && norm(x.textContent) === norm(n)) || null;
      if(!tg) return;
      tg.insertAdjacentHTML('afterbegin', '<span class="ava ctr-ava auto' + (avatarOf(n) ? '"' : ' noimg' + avaOrg(n) + '" style="--ah:' + avaVars(n) + '"') + ' aria-hidden="true">' + ctrAvaIn(n) + '</span>');
      tg.classList.add('has-cava');
    }
    /* همان لحظه (پیش از نقاشی صفحه)، نه یک قاب بعد: وگرنه نام اول بی‌عکس دیده می‌شود و بعد عکس می‌پرد کنارش */
    onAdded(SEL, deco, {now: true});
  })();
  // نام قابل کلیک
  function personName(name, tag){
    if(!name) return '';
    const t = tag || 'b';
    return '<'+t+' class="person" data-person="'+esc(name)+'" role="button" tabindex="0">'+esc(name)+'</'+t+'>' + roleTagHtml(name);
  }

  // انتقال یک‌بارهٔ عکس‌های پروفایل از گوگل‌شیت به پایگاه‌دادهٔ تازه
  async function migrateAvatars(){
    try{
      const res = await fetch(SCRIPT_URL + '?avatars=1', {cache:'no-store'});
      const j = await res.json();
      const rows = Object.keys(j || {}).filter(n => j[n])
        .map(n => ({name:n, avatar_url:j[n], role:(typeof roleOf === 'function' ? roleOf(n) : null)}));
      if(!rows.length) return 'عکسی برای انتقال نبود.';
      await supaFetch('people?on_conflict=name', {
        method:'POST', headers:{'Prefer':'resolution=merge-duplicates'}, body: rows
      });
      avatars = j;
      try{ localStorage.setItem(AVA_KEY, JSON.stringify(avatars)); }catch(e){}
      refreshWhoChip();
      return toFa(rows.length) + ' عکس منتقل شد.';
    }catch(e){ return 'انتقال انجام نشد: ' + friendlyErr(e); }
  }
  window.migrateAvatars = migrateAvatars;

  /* انتقال یک‌بارهٔ عکس کاربران (base64 در جدول افراد) به فضای ابری؛ فقط مدیر سامانه، یکی‌یکی. */
  let pplMig = false;
  async function peopleAvaMigrate(){
    if(pplMig) return;
    let adm = false; try{ adm = isAdminUser(); }catch(e){}
    if(!adm) return;
    try{ if(Date.now() - (+localStorage.getItem('siteLogM.pplAvaMigOff.v1') || 0) < 86400000) return; }catch(e){}
    pplMig = true;
    try{
      for(const n of Object.keys(avatars)){
        const v = String(avatars[n] || ''); if(!/^data:/.test(v)) continue;
        let ref;
        try{ ref = await avaUpS3(v); }
        catch(er){ if(er.reason === 'nocfg' || er.reason === 'denied' || er.status === 404){ try{ localStorage.setItem('siteLogM.pplAvaMigOff.v1', String(Date.now())); }catch(e){} } return; }
        const r = await post({action:'avatar', name: n, image: ref});
        if(r && r.state === 'failed') return;
        avatars[n] = ref;
      }
      try{ localStorage.setItem(AVA_KEY, JSON.stringify(avatars)); }catch(e){}
    }catch(e){}
    finally{ pplMig = false; }
  }
  async function loadAvatars(){
    try{
      if(BACKEND === 'supabase'){
        const rows = await supaFetch('people?select=name,avatar_url', {prefer:'return=representation'});
        const map = {};
        (rows || []).forEach(p => { if(p.avatar_url) map[p.name] = p.avatar_url; });
        if(Object.keys(map).length){
          avatars = map;
          try{ localStorage.setItem(AVA_KEY, JSON.stringify(avatars)); }catch(e){}
          refreshWhoChip();
          if(Object.values(map).some(v => /^data:/.test(String(v)))) setTimeout(peopleAvaMigrate, 9000);
        }
        return;
      }
      const j = await getJSON(SCRIPT_URL + '?avatars=1');
      if(j && typeof j === 'object'){
        avatars = j;
        try{ localStorage.setItem(AVA_KEY, JSON.stringify(avatars)); }catch(e){}
        refreshWhoChip();
      }
    }catch(e){}
  }

  // نام فعال: هر کدام از «تهیه‌کنندهٔ گزارش» یا «تهیه‌کنندهٔ اداری» که پر باشد
  function activeUserName(){
    if(currentUser) return currentUser;
    const admEl = document.getElementById('admOwner');
    const adm = admEl ? admEl.value.trim() : '';
    const eng = document.getElementById('engineerName').value.trim();
    const onAdmin = !document.getElementById('panelAdmin').hidden;
    return (onAdmin && adm) ? adm : (eng || adm);
  }

  function refreshWhoChip(){
    const chip = document.getElementById('whoChip');
    const name = activeUserName();
    if(!name){ chip.hidden = true; return; }
    chip.hidden = false;
    /* نام + سمت در همین پروژه (دو خط) */
    { let rl = ''; try{ rl = String(roleOf(name) || '').trim(); }catch(e){} try{ if(!rl){ const L = levelOf(name); if(L === 1 || L === 2) rl = LEVEL_SHORT[L]; } }catch(e){}
      document.getElementById('whoNm').innerHTML = '<b>' + esc(name.replace(/^(آقای|خانم)\s+/, '')) + '</b>' + (rl ? '<small>' + esc(rl) + '</small>' : ''); }
    const img = avatarOf(name);
    document.getElementById('whoAva').innerHTML = img
      ? '<img src="'+esc(img)+'" alt="">' : ctrAvaIn(name);
  }

