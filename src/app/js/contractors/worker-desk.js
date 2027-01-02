  /* ====== کارگر در میز تکمیل پرونده ======
     کارگرها کنار بقیهٔ پرونده‌ها در همان صف‌اند و بخش‌های خودشان را دارند: مشخصات، حضور، دستمزد، پرداخت.
     فرم و ثبت همان «مدیریت کارگران» است (wm3SecsHtml، wrkManEdit، wrkManSave در js/labor/manage.js)؛ فقط برای کسی که crew.manage دارد. */
  const FDW_S = ['wid', 'wper', 'wpay', 'wacc'];
  const fdwOf = k => (workersAll || []).find(w => ckwKey(w) === String(k));
  const fdwMiss = w => [!wrkRole(w) && 'سمت', !w.pno && 'کد پرسنلی', !wrkPayAt(w) && 'دستمزد', w.payMode !== 'cash' && !w.iban && 'شبا'].filter(Boolean);
  const fdwRow = w => ({n: w.name, k: 'w¦' + ckwKey(w), wk: ckwKey(w), w: -1, e: null, inf: {miss: wrkIsHere(w) ? fdwMiss(w) : [], c: {t: 'wrk', d: wrkRole(w) || ''}}});
  function fdwRows(){ return wrkCanManage() ? (workersAll || []).filter(w => w.name).map(fdwRow).sort((a, b) => faAz(a.n, b.n)) : []; }
  function fdwState(k, w){
    if(k === 'wid') return !wrkRole(w) ? ['miss', 'سمت ندارد'] : !w.pno ? ['miss', 'کد پرسنلی ندارد'] : ['ok', ''];
    if(k === 'wper'){ const P = wrkPeriodsOf(w), x = P[P.length - 1]; return !wrkIsHere(w) ? ['', 'جدا شده' + (x && x.to ? '، ' + toFa(x.to) : '')] : ['ok', x && x.from ? 'از ' + toFa(x.from) : 'از ابتدای پروژه']; }
    if(k === 'wpay'){ const p = wrkPayAt(w); return p ? ['ok', tomanOrDash(p) + ' تومان در روز'] : ['miss', 'دستمزد ندارد']; }
    return w.payMode === 'cash' ? ['ok', 'نقدی'] : w.iban ? ['ok', 'بانک ' + (wfBank(w.iban) || '—')] : ['miss', 'شبا ندارد'];
  }
  /* دو بخش فرم با ترتیب مدیریت کارگران (مشخصات، دستمزد، پرداخت، حضور)؛ اینجا حضور دوم است */
  const fdwBody = (w, isNew) => { const [a, b, c, d] = wm3SecsHtml(w, isNew), R = {wid: a, wpay: b, wacc: c, wper: d}; return FDW_S.map(k => '<div' + (isNew ? '' : ' data-ctxsec="' + k + '" hidden') + '>' + (k === 'wid' && !isNew ? idnHead(w.name, w.name, [wrkRole(w) || 'بدون سمت', w.pno ? 'کد ' + toFa(w.pno) : '', wrkIsHere(w) ? '' : 'جدا شده'].filter(Boolean).join(' · ')) : '') + R[k] + '</div>').join(''); };
  function fdwList(){ let dl = document.getElementById('wmRoleList'); if(dl) return; dl = document.createElement('datalist'); dl.id = 'wmRoleList'; dl.innerHTML = Array.from(new Set((workersAll || []).map(w => w.role).filter(r => r && !/^\s*شاگرد\s/.test(r)))).map(r => '<option value="' + esc(r) + '">').join(''); document.body.appendChild(dl); }
  function fdwHtml(w){
    fdwList(); const id = String(w.id || w.code || '');
    return '<div class="fdk-e fdk-we" data-tab="wid" data-view="secs" data-wk="' + esc(ckwKey(w)) + '" data-nm="' + esc(w.name) + '"><input type="hidden" data-ctk="t" value="wrk">'
      + '<aside class="fdk-s"><div class="fdk-t"><button type="button" class="fdk-bk" data-ctcx="1">' + icon('caret-right') + '<span>بازگشت</span></button><b>تکمیل پرونده</b></div><div class="fdk-sl"></div></aside>'
      + '<div class="fdk-fm"><div class="fdk-fh"><button type="button" class="fdk-bk" data-fdksecs="1">' + icon('caret-right') + '<span>بخش‌ها</span></button><div><b></b><small></small></div></div><div class="fdk-sc"><div class="wman-row" data-wm="' + esc(id) + '">' + fdwBody(w) + '</div><button type="button" class="fdk-nx" data-ctxjump="">بخش بعدی: <span></span>' + icon('caret-left') + '</button></div>'
      + '<div class="fdk-b"><button type="button" class="mx-btn pri" data-fdwsave="1">ذخیره</button><button type="button" class="mx-btn" data-fdknext="1"><span>پروندهٔ بعدی</span></button><small class="fdk-dt" role="status"></small></div></div></div>';
  }
  function fdwSide(box){
    const host = box.querySelector('.fdk-sl'), w = fdwOf(box.dataset.wk); if(!host || !w) return; const miss = fdwMiss(w).length;
    uiPaint(host, '<div class="fdk-id"><span class="ctc-av">' + ctrAvaIn(w.name) + '</span><div><b>' + esc(w.name) + '</b><small>' + esc('کارگر' + (wrkRole(w) ? ' · ' + wrkRole(w) : '')) + '</small></div></div>'
      + '<div class="fdk-ia"><button type="button" class="mini" data-fdwcard="1">' + CDX_I.prof + '<span>کارت</span></button></div>'
      + fdkNav(FDW_S.map(k => [k, FDK_T[k][0], fdwState(k, w)]), box.dataset.tab)
      + '<p class="fdk-m">' + (miss ? toFa(miss) + ' مورد لازم مانده' : 'همهٔ اقلام لازم کامل است') + '</p><button type="button" class="fdk-del" data-fdwmove="' + (wrkIsHere(w) ? '' : '1') + '">' + (wrkIsHere(w) ? 'جدا شد از پروژه' : 'برگشت به کار') + '</button>');
  }
  const fdwSnap = box => JSON.stringify([Array.from(box.querySelectorAll('.wman-row :is(input, select)')).map(i => i.value), Array.from(box.querySelectorAll('.wm-ph-r')).map(x => x.dataset.m + x.dataset.p)]);
  async function fdwSave(box, next){
    const left = box.__done || (() => {}), sv = box.querySelector('[data-fdwsave]'), row = box.querySelector('.wman-row'); box.__done = null; sv.disabled = true;
    const st = await wrkManSave(row, (t, x) => shrToast(t, x ? {title: String(x).split('\n')[0]} : undefined)); sv.disabled = false; if(!st) return left(false);
    if(!box.classList.contains('fdk-e')){ const nm = (row.querySelector('.wm-name') || {}).value, m = box.closest('#ctcModal'); await wrkLoadWorkers(true); const w = (workersAll || []).find(x => nameKey(x.name) === nameKey(nm)); m.hidden = true; ctcUnlock(); if(w) fdwOpen(ckwKey(w)); return; }
    await wrkLoadWorkers(true); const i = FDK.L.findIndex(x => x.wk === box.dataset.wk), w = fdwOf(box.dataset.wk), nx = next && fdkNext(box); if(i !== -1 && w) FDK.L[i] = fdwRow(w);
    if(nx) fdkSwap(nx); else if(w){ box.dataset.nm = w.name; fdkClean(box); fdwSide(box); fdkQueue(); } left(true);
  }
  /* کارگر تازه از پنجرهٔ «پروندهٔ تازه» */
  function fdwNew(){
    if(!wrkCanManage()) return; fdwList(); const m = fdkShell('fdk-bg fdk-w fdk-new'), x = m.querySelector('.idn-nm'), nm = x ? ctrNameJoin(Object.assign(idnName(x), {co: ''})) : '';
    m.querySelector('.modal-body').innerHTML = '<div class="cnw fdk-wn"><div class="fdk-fh"><div><b>پروندهٔ تازه</b></div><button type="button" class="fdk-x" data-ctcx="1" aria-label="بستن">' + icon('x', 'xi') + '</button></div><div class="fdk-sc">' + idnTypes('wrk', ['ctr', 'sup', 'cons', 'emp', 'own', 'wrk']) + '<div class="wman-row" data-wm="">' + fdwBody({name: nm, periods: [{from: wrkDateVal(), to: ''}]}, true) + '</div></div><div class="fdk-b"><button type="button" class="mx-btn pri" data-fdwsave="1">ثبت کارگر</button><button type="button" class="mx-btn" data-ctcx="1">انصراف</button></div></div>';
    m.hidden = false; document.body.classList.add('ctc-open'); m.querySelector('.wm-name').focus();
  }
  /* باز کردن میز روی یک کارگر */
  async function fdwOpen(key){ if(!wrkCanManage()) return; await wrkLoadWorkers(); const w = fdwOf(key); if(w) ctcOpen(w.name, {wk: ckwKey(w)}); }
  window.fdwOpen = fdwOpen;
  document.addEventListener('click', async e => {
    const t = e.target, m = t.closest && t.closest('#ctcModal'); if(!m) return; const box = t.closest('.fdk-we, .fdk-wn'); if(!box) return;
    if(t.closest('.wman-row') && wrkManEdit(e)) return;
    const s = t.closest('[data-fdwsave]'); if(s) return fdwSave(box, e.detail === 'next');
    const w = fdwOf(box.dataset.wk); if(!w) return;
    if(t.closest('[data-fdwcard]')){ if(!(await fdkLeaveOk(box))) return; box.classList.remove('dirty'); m.hidden = true; ctcUnlock(); ckwOpen(box.dataset.wk); return; }
    const mv = t.closest('[data-fdwmove]'); if(mv && await wrkMove(w, !!mv.dataset.fdwmove)){ const i = FDK.L.findIndex(x => x.wk === box.dataset.wk), w2 = fdwOf(box.dataset.wk); if(i !== -1 && w2){ FDK.L[i] = fdwRow(w2); fdkSwap(FDK.L[i]); } }
  });
