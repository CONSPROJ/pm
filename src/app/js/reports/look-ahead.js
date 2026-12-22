  /* ====== مرکز گزارش و خروجی ======
     یک جا برای همهٔ خروجی‌ها: بدهکاری‌ها (مانده مطالبات پیمانکاران)، صورت وضعیت‌ها، قراردادها، فعالیت‌ها،
     HSE، کیفیت، تدارکات، انبار، تغییرات و ماشین‌آلات، و یک گزارش جامع. هر کدام PDF (چاپ از پیش‌نمایش)
     و اکسل (چند برگه با راهنما). اکسل با دسترسی «ورود و خروج اکسل» (xl.io). */
  /* ====== برنامهٔ سه‌هفته‌ای (Look-ahead) ======
     فعالیت‌های باز با موعد تا ۲۱ روز آینده (و عقب‌افتاده‌ها) در چهار ستون. کنار هر کار آمادگی‌اش:
     نقشهٔ طبقه (اسناد طراحی همان طبقه که هنوز «تأیید شده/برای اجرا» نیستند)، مانع ثبت‌شده،
     و حضور نیروی طرف عملیات در گزارش‌های ۷ روز اخیر. قابل چاپ برای جلسهٔ هفتگی و اکسل. */
  const LA = {side: '', fl: '', q: '', only: ''};
  const dsCurSt = r => { try{ const rv = dsRevsOf(r), c = rv[rv.length - 1] || {}, L = (c.log || []).filter(x => x && x.st); return L.length ? L[L.length - 1].st : String(pick(r,AD.dStatus) || ''); }catch(e){ return String(pick(r,AD.dStatus) || ''); } };
  const DS_READY = ['تأیید شده', 'برای اجرا', 'تأیید مشروط'];
  function laDesignByFloor(){
    const M = new Map();
    (adminAll || []).filter(x => x.kind === 'design').forEach(x => { const st = dsCurSt(x.row); if(/لغو|ابطال|باطل/.test(st)) return;
      dsFloorKeys(x.row).forEach(k => { const o = M.get(k) || {n: 0, bad: 0, t: []}; o.n++; if(DS_READY.indexOf(st) === -1){ o.bad++; if(o.t.length < 3) o.t.push(String(pick(x.row,AD.dTitle) || '')); } M.set(k, o); }); });
    return M;
  }
  function laCrewSeen(){
    const S = new Set(); 
    Object.keys(homeDays || {}).forEach(d => { const dd = daysSince(d); if(dd == null || dd > 7 || dd < 0) return; (homeDays[d].rows || []).forEach(r => { const c = String(pick(r,F.contractor) || '').trim(); if(c){ S.add(nameKey(c)); try{ S.add(nameKey(ctrCanon(c))); }catch(e){} } }); });
    return S;
  }
  function laItems(){
    const now0 = new Date(); now0.setHours(0, 0, 0, 0);
    const DM = laDesignByFloor(), crew = laCrewSeen(), haveCrew = crew.size > 0;
    return (tasksAll || []).filter(r => !r.__adm && taskStatus(r).cls !== 'done').map(r => {
      const d = taskDue(r); if(!d) return null; const dl = Math.round((d - now0) / 86400000); if(dl > 20) return null;
      const fks = (function(){ try{ return taskFloorKeysOf(r); }catch(e){ return []; } })();
      let dBad = 0, dN = 0, dT = []; fks.concat(['ALL']).forEach(k => { const o = DM.get(k); if(o){ dN += o.n; dBad += o.bad; dT = dT.concat(o.t); } });
      const bl = blockersOf(r).concat(String(pick(r,T.blockers) || '').trim() ? [String(pick(r,T.blockers)).trim()] : []);
      const side = String(pick(r,T.side) || '').trim();
      /* نیرو فقط برای مسئولی که خودش پیمانکار است سنجیده می‌شود (طرف عملیات یک دسته است، نه نام پیمانکار) */
      const ctrW = [pick(r,T.m1), pick(r,T.m2)].map(x => String(x || '').trim()).filter(x => { try{ return x && isContractorPerson(x); }catch(e){ return false; } });
      const seen = !ctrW.length || !haveCrew ? null : ctrW.some(w => crew.has(nameKey(w)) || (function(){ try{ return crew.has(nameKey(ctrCanon(w))); }catch(e){ return false; } })());
      const chk = [];
      if(dN) chk.push(dBad ? {k: 'ds', c: 'bad', t: toFa(dBad) + ' نقشهٔ تأییدنشده', h: dT.slice(0, 3).join('، ')} : {k: 'ds', c: 'ok', t: 'نقشه‌ها تأییدشده'});
      chk.push(bl.length ? {k: 'bl', c: 'bad', t: 'مانع: ' + bl.slice(0, 2).join('، ')} : {k: 'bl', c: 'ok', t: 'بی‌مانع'});
      if(seen != null) chk.push(seen ? {k: 'cr', c: 'ok', t: 'نیرو در کارگاه'} : {k: 'cr', c: 'warn', t: 'نیروی ' + ctrW[0] + ' در ۷ روز اخیر نبوده'});
      const lvl = chk.some(c => c.c === 'bad') ? 'bad' : chk.some(c => c.c === 'warn') ? 'warn' : 'ok';
      const wk = dl < 0 ? 0 : dl < 7 ? 1 : dl < 14 ? 2 : 3;
      return {r, id: String(pick(r,T.id) || ''), t: String(pick(r,T.title) || ''), who: [pick(r,T.m1), pick(r,T.m2)].filter(Boolean).join('، '), side, fl: (function(){ try{ return taskFloorText(r); }catch(e){ return ''; } })(), fks, d, dl, wk, chk, lvl, st: taskStatus(r).label || ''};
    }).filter(Boolean).filter(x => (!LA.side || nameKey(x.side) === nameKey(LA.side)) && (!LA.fl || x.fks.indexOf(LA.fl) !== -1) && (!LA.only || x.lvl !== 'ok')
      && (!LA.q || (x.t + ' ' + x.who + ' ' + x.side + ' ' + x.fl).toLowerCase().indexOf(LA.q.toLowerCase()) !== -1))
      .sort((a, b) => a.dl - b.dl);
  }
  const LA_COLS = [['عقب از موعد', 'late'], ['هفتهٔ اول', 'w1'], ['هفتهٔ دوم', 'w2'], ['هفتهٔ سوم', 'w3']];
  function laWeekRange(i){ if(!i) return ''; const a = new Date(); a.setHours(0, 0, 0, 0); a.setDate(a.getDate() + (i - 1) * 7); const b = new Date(a); b.setDate(b.getDate() + 6);
    try{ const f = x => { const j = g2j(x.getFullYear(), x.getMonth() + 1, x.getDate()); return toFa(j[2]) + ' ' + (FA_MONTHS[j[1] - 1] || ''); }; return f(a) + ' تا ' + f(b); }catch(e){ return ''; } }
  function laCard(x){
    return '<button type="button" class="la-it lv-' + x.lvl + '" data-latk="' + esc(x.id) + '"><span class="la-t">' + esc(x.t) + '</span>'
      + '<span class="la-mt">' + [x.fl, x.side, x.who].filter(Boolean).map(esc).join(' · ') + '</span>'
      + '<span class="la-d">' + (x.dl < 0 ? toFa(-x.dl) + ' روز گذشته' : x.dl === 0 ? 'امروز' : toFa(x.dl) + ' روز مانده') + '</span>'
      + '<span class="la-ck">' + x.chk.map(c => '<i class="' + c.c + '" title="' + esc(c.h || c.t) + '">' + esc(c.t) + '</i>').join('') + '</span></button>';
  }
  function laPaint(){
    const m = document.getElementById('laModal'); if(!m) return;
    const L = laItems();
    const sides = Array.from(new Set((tasksAll || []).filter(r => taskStatus(r).cls !== 'done').map(r => String(pick(r,T.side) || '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fa'));
    const fls = BUILDING.map(f => f.key);
    m.querySelector('.la-tools').innerHTML = '<label class="la-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="search" data-laq placeholder="جست‌وجو در فعالیت، مسئول، طبقه…" value="' + esc(LA.q) + '"></label>'
      + '<select data-laside><option value="">همهٔ انواع کار</option>' + sides.map(s => '<option' + (LA.side === s ? ' selected' : '') + '>' + esc(s) + '</option>').join('') + '</select>'
      + '<select data-lafl><option value="">همهٔ طبقات</option>' + fls.map(k => '<option value="' + esc(k) + '"' + (LA.fl === k ? ' selected' : '') + '>' + esc(floorLabel(k)) + '</option>').join('') + '</select>'
      + '<button type="button" class="la-only' + (LA.only ? ' on' : '') + '" data-laonly>فقط نیازمند پیگیری</button>';
    const by = [[], [], [], []]; L.forEach(x => by[x.wk].push(x));
    const nb = L.filter(x => x.lvl === 'bad').length, nw = L.filter(x => x.lvl === 'warn').length;
    m.querySelector('.la-sum').innerHTML = '<span><b>' + toFa(L.length) + '</b> فعالیت</span><span class="bad"><b>' + toFa(nb) + '</b> با مانع یا نقشهٔ تأییدنشده</span><span class="warn"><b>' + toFa(nw) + '</b> نیرو نامعلوم</span><span class="ok"><b>' + toFa(L.length - nb - nw) + '</b> آماده</span>';
    m.querySelector('.la-board').innerHTML = LA_COLS.map(([t, k], i) => '<section class="la-col c-' + k + '"><header><b>' + t + '</b><small>' + (laWeekRange(i) || 'موعد گذشته و هنوز باز') + '</small><em>' + toFa(by[i].length) + '</em></header><div class="la-list">'
      + (by[i].length ? by[i].map(laCard).join('') : '<div class="la-e">موردی نیست</div>') + '</div></section>').join('');
  }
  function laOpen(){
    let m = document.getElementById('laModal');
    if(!m){ m = document.createElement('div'); m.id = 'laModal'; m.className = 'modal-bg la-bg'; m.hidden = true;
      m.innerHTML = '<div class="modal la-m" role="dialog" aria-modal="true" aria-label="برنامهٔ سه‌هفته‌ای"><div class="modal-head la-h"><span class="la-hic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 3v3M16 3v3M9.5 14h5M7 17.5h3"/></svg></span>'
        + '<span class="la-ht"><b>برنامهٔ سه‌هفتهٔ آینده</b><small>کارهای پیش رو و آمادگی هرکدام: نقشه، مانع و نیرو</small></span>'
        + '<button type="button" class="xlh-b" data-lapdf>چاپ / PDF</button><button type="button" class="xlh-b" data-laxls data-rpxl="1">اکسل</button><button type="button" class="x" data-lax aria-label="بستن">×</button></div>'
        + '<div class="modal-body la-body"><div class="la-tools"></div><div class="la-sum"></div><div class="la-board"></div></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click', e => {
        if(e.target === m || e.target.closest('[data-lax]')){ m.hidden = true; return; }
        if(e.target.closest('[data-laonly]')){ LA.only = LA.only ? '' : '1'; laPaint(); return; }
        if(e.target.closest('[data-lapdf]')){ laPrint(); return; }
        if(e.target.closest('[data-laxls]')){ laXls(); return; }
        const t = e.target.closest('[data-latk]'); if(t && t.dataset.latk){ try{ m.hidden = true; if(!(window.deckOpenAt && window.deckOpenAt('task', t.dataset.latk))) gotoAdminItem('task', t.dataset.latk); }catch(er){} }
      });
      m.addEventListener('change', e => { const s = e.target; if(s.matches('[data-laside]')){ LA.side = s.value; laPaint(); } else if(s.matches('[data-lafl]')){ LA.fl = s.value; laPaint(); } });
      let qt = 0; m.addEventListener('input', e => { if(!e.target.matches('[data-laq]')) return; clearTimeout(qt); qt = setTimeout(() => { LA.q = e.target.value.trim(); const pos = e.target.selectionStart; laPaint(); const i = m.querySelector('[data-laq]'); if(i){ i.focus(); try{ i.setSelectionRange(pos, pos); }catch(er){} } }, 220); });
    }
    const go = () => { laPaint(); m.hidden = false; };
    if(!(adminAll || []).length && typeof loadAdmin === 'function'){ m.hidden = false; m.querySelector('.la-board').innerHTML = '<div class="empty">در حال دریافت…</div>'; loadAdmin().catch(() => null).then(go); } else go();
  }
  window.laOpen = laOpen;
  function laModel(){
    const L = laItems();
    return {title: 'برنامهٔ سه‌هفتهٔ آینده', sub: 'فعالیت‌های باز با موعد تا ۲۱ روز آینده و عقب‌افتاده‌ها', kpi: [['فعالیت', toFa(L.length)], ['عقب از موعد', toFa(L.filter(x => x.wk === 0).length)], ['نیازمند پیگیری', toFa(L.filter(x => x.lvl !== 'ok').length)]],
      tables: LA_COLS.map(([t], i) => ({t: t + (i ? ' (' + laWeekRange(i) + ')' : ''), head: ['فعالیت', 'طبقه', 'طرف', 'مسئول', 'موعد', 'آمادگی'], rows: L.filter(x => x.wk === i).map(x => [x.t, x.fl, x.side, x.who, x.dl < 0 ? toFa(-x.dl) + ' روز گذشته' : toFa(x.dl) + ' روز مانده', x.chk.map(c => (c.c === 'ok' ? '✓ ' : c.c === 'off' ? '— ' : '✗ ') + c.t).join(' | ')])}))};
  }
  function laPrint(){ rcPdf(laModel()); }
  async function laXls(){ try{ await rcXls(laModel()); }catch(e){ showDialog('err', 'اکسل ساخته نشد', friendlyErr(e)); } }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-laopen]'); if(!b) return; e.preventDefault(); e.stopPropagation(); laOpen(); }, true);

