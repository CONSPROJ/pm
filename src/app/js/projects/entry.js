  /* ====== راه ورود به پروژه‌ها ======
     پروژهٔ اصلی عضویت جدا ندارد (حساب‌های قدیمی همه عضوش‌اند). ولی حسابی که برای پروژهٔ دیگری دعوت/ساخته شده و در پروژهٔ اصلی سمتی ندارد
     (مثلاً طراح بیرونی فقط همان پروژه) نباید پروژهٔ اصلی را ببیند. همین قاعده روی سرور هم هست (project_gate.sql). */
  /* «حساب پروژه‌ای»: فقط حسابی که برای پروژهٔ دیگری ساخته شده (افزودن عضو در همان پروژه) صریحاً علامت می‌خورد و پروژهٔ اصلی را نمی‌بیند. */
  const P1X_K = 'حساب پروژه‌ای'; let P1X = new Set();
  window.p1xLoad = lists => { P1X = new Set(((lists && lists[P1X_K]) || []).map(v => nameKey(String(v)))); };
  window.p1xSet = async (name, on) => { if(on) await supaFetchRaw('lists', {method: 'POST', headers: {'Prefer': 'resolution=ignore-duplicates'}, body: [{kind: P1X_K, value: name, project_id: '*'}]});
    else await listsDel(P1X_K, {eq: name}, 1); on ? P1X.add(nameKey(name)) : P1X.delete(nameKey(name)); };
  /* حساب‌هایی که پیش از علامت «حساب پروژه‌ای» برای پروژهٔ دیگری ساخته شده‌اند (بی‌سمت در پروژهٔ اصلی و عضو فعال پروژهٔ دیگر)
     یک بار توسط ادمین در پروژهٔ اصلی علامت می‌خورند تا هم در فهرست‌ها و هم در سرور (pm_project) از پروژهٔ اصلی جدا شوند */
  window.p1xAuto = async function(){ try{ if(window.__realUser || !PJ || PJ.cur !== 'p1' || !isAdminUser() || window.__p1xAutoDone) return 0; window.__p1xAutoDone = 1;
      const L = (window.__peopleAll || []).filter(p => p && p.name && !String(p.role || '').trim() && !p.pending && !P1X.has(nameKey(p.name))).filter(p => { try{ return !isAdminName(p.name); }catch(e){ return true; } })
        .filter(p => PJ.mem.some(m => m.pid !== 'p1' && nameKey(m.name) === nameKey(p.name) && m.state === PJ_ST_ON));
      for(const p of L){ await window.p1xSet(p.name, true); }
      if(L.length){ try{ window.__reFilterPeople && window.__reFilterPeople(); }catch(e){} try{ shrToast(toFa(L.length) + ' حساب پروژه‌های دیگر از فهرست پروژهٔ اصلی جدا شد'); }catch(e){} }
      return L.length; }catch(e){ return 0; } };
  setTimeout(() => { try{ window.p1xAuto(); }catch(e){} }, 14000);
  /* نشت پروژهٔ اصلی — کسی که در پروژهٔ دیگری عضو/دعوت‌شده است و در پروژهٔ اصلی نه سمت دارد نه عضویت، پروژهٔ اصلی را نمی‌بیند
     (بی‌نیاز به علامت دستی «حساب پروژه‌ای»؛ همین قاعده در pm_project سرور). پیش از رسیدن فهرست اعضا: null (نامعلوم) */
  function pjP1Me(){ const me = activeUserName(); if(!me) return true; try{ if(isAdminUser() || isAdminName(me)) return true; }catch(e){}
    const k = nameKey(me); if(P1X.has(k)) return false;
    const mine = PJ.mem.filter(m => nameKey(m.name) === k);
    if(mine.some(m => m.pid === 'p1' && m.state === PJ_ST_ON)) return true;
    if(mine.some(m => m.pid !== 'p1' && (m.state === PJ_ST_ON || m.state === PJ_ST_INV))){
      const PL = window.__peopleAll || (typeof peopleRows !== 'undefined' ? peopleRows : []) || [], P = PL.find(x => x && nameKey(x.name) === k);
      if(!P) return PL.length ? false : null; if(!String(P.role || '').trim()) return false; }
    return true; }
  window.pjP1Me = pjP1Me;
  let pjGateT = 0;
  function pjGateCheck(){
    clearTimeout(pjGateT);
    if(window.__realUser || !activeUserName() || !PJ.mem.length) return;
    if(PJ.cur !== 'p1'){ if(!pjMine().some(p => p.id === PJ.cur)) pjSwitch(pjP1Me() === false ? ((pjMine()[0] || {}).id || 'p1') : 'p1', true); return; }
    const ok = pjP1Me(); if(ok === null){ pjGateT = setTimeout(pjGateCheck, 1200); return; } if(ok) return;
    const L = pjMine().filter(p => p.id !== 'p1'); if(L.length){ pjSwitch(L[0].id, true); return; }
    pjGateShow();
  }
  /* هیچ پروژهٔ فعالی ندارد (فقط دعوت): صفحهٔ انتظار با دعوت‌ها؛ چیزی از پروژهٔ اصلی پیدا نیست */
  function pjGateShow(){
    if(document.getElementById('pjGate')) return;
    const I = pjInvites(); const g = document.createElement('div'); g.id = 'pjGate'; g.setAttribute('role', 'dialog');
    g.innerHTML = '<div class="pjg-b"><b>' + (I.length ? 'به پروژه دعوت شده‌اید' : 'هنوز عضو پروژه‌ای نیستید') + '</b><small>' + (I.length ? 'برای ورود، دعوت را بپذیرید.' : 'وقتی مدیر پروژه شما را دعوت کند، دعوت همین‌جا می‌آید.') + '</small>'
      + I.map(m => '<div class="pjg-r"><span><b>' + esc((PJ.all.get(m.pid) || {}).name || m.pid) + '</b><small>' + esc([m.role || '', m.by ? 'دعوت از ' + m.by : ''].filter(Boolean).join(' · ')) + '</small></span><button type="button" class="mini go" data-pjgok="' + esc(m.pid) + '">پذیرش و ورود</button></div>').join('')
      + '<button type="button" class="pjg-out" data-pjgout="1">خروج از حساب</button></div>';
    document.body.appendChild(g); document.documentElement.classList.add('pj-gated');
    g.addEventListener('click', async e => { const a = e.target.closest('[data-pjgok]'); if(a){ a.disabled = true; const m = pjInvites().find(x => x.pid === a.dataset.pjgok); if(m){ try{ await pjAnswer(m, true); pjSwitch(m.pid, true); }catch(er){ a.disabled = false; showDialog('err', 'انجام نشد', friendlyErr(er)); } } return; }
      if(e.target.closest('[data-pjgout]')){ try{ applyUser(''); }catch(er){} location.reload(); } });
  }
  setTimeout(() => { try{ pjGateCheck(); }catch(e){} }, 2500);
  function pjBoot(){
    try{ const c = JSON.parse(localStorage.getItem(PJ_CACHE) || 'null'); if(c){ const L = {}; L[PJ_KIND] = c.p || []; L[PJM_KIND] = c.m || [];
      const all = new Map(); (L[PJ_KIND]).forEach(v => { const o = pjParse(v); if(o) all.set(o.id, o); });
      all.set('p1', Object.assign(pjDefault(), all.get('p1') || {}, {id:'p1'})); PJ.all = all; PJ.mem = L[PJM_KIND].map(pjMemParse).filter(Boolean); } }catch(e){}
    if(!PJ.all.size) PJ.all.set('p1', pjDefault());
    try{ PJ.col = sessionStorage.getItem('siteLogM.pjCol') === '1' ? true : sessionStorage.getItem('siteLogM.pjCol') === '0' ? false : null; }catch(e){}
    pjApply();
  }
  const pjCur = () => PJ.all.get(PJ.cur) || PJ.all.get('p1') || pjDefault();
  window.pjReapply = () => { try{ const b = Array.from(PJ_OFF || []).join(); pjOffCalc(pjCur()); if(b !== Array.from(PJ_OFF).join()){ try{ window.syncKindCaps && window.syncKindCaps(); }catch(e){} try{ window.homeRefresh && window.homeRefresh(); }catch(e){} } }catch(e){} };
  window.pjCur = pjCur; window.pjAllList = () => Array.from(PJ.all.values());
  /* ثبت مختصات کارگاه از پنجرهٔ هوا (موقعیت فعلی گوشی) */
  window.pjCanEditLoc = () => pjCanEdit();
  window.pjSetLoc = async (lat, lng) => { if(!pjCanEdit()) throw new Error('اجازهٔ ویرایش اطلاعات پروژه را ندارید'); const p = Object.assign({}, pjCur()); if(!p.id) throw new Error('پروژه پیدا نشد');
    p.lat = String(Math.round(lat * 1e5) / 1e5); p.lng = String(Math.round(lng * 1e5) / 1e5); await pjSaveReg(p); };
  function pjMemOf(pid, name){ const k = nameKey(name || ''); return PJ.mem.find(m => m.pid === pid && nameKey(m.name) === k) || null; }
  function pjMine(){
    const me = activeUserName(); const adm = (() => { try{ return isAdminUser(); }catch(e){ return false; } })();
    return Array.from(PJ.all.values()).filter(p => (p.id === 'p1' && (adm || pjP1Me() !== false)) || adm || ((pjMemOf(p.id, me) || {}).state === PJ_ST_ON) || nameKey(p.by || '') === nameKey(me));
  }
  function pjInvites(){ const me = activeUserName(); return PJ.mem.filter(m => nameKey(m.name) === nameKey(me) && m.state === PJ_ST_INV && PJ.all.has(m.pid)); }
  const pjCanEdit = () => { try{ return canAny('pj.edit'); }catch(e){ return false; } };
  /* مرحلهٔ پروژه بخش‌های سایت را برای همه عوض می‌کند؛ مدیر پروژه می‌تواند آن را فقط برای خودش نگه دارد (قانون پروژه pjPhaseBy؛ سرور: system_roles.sql) */
  const pjCanPhase = () => { try{ return pjCanEdit() && (window.pmRule('pjPhaseBy', '') !== 'adm' || isAdminUser()); }catch(e){ return false; } };
  const pjCanNew = () => { try{ return canAny('pj.new'); }catch(e){ return false; } };
  /* سمت و سطح هر کس در پروژه‌ای غیر از پروژهٔ اصلی، از دعوتش می‌آید */
  /* عضو پروژهٔ فعلی؟ (پروژهٔ اصلی یا تا وقتی فهرست اعضا نرسیده: همه) */
