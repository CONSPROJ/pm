  /* ====== مدیریت کل (فقط مدیر اصلی): اعضا و واگذاری هر پروژه ====== */
  window.pjSwitchTo = id => pjSwitch(id);
  window.pjMineList = () => pjMine();
  window.pjMembersOf = pid => PJ.mem.filter(m => m.pid === pid).map(m => Object.assign({}, m));
  window.pjMemSet = async (pid, name, patch) => { const old = pjMemOf(pid, name); const m = Object.assign({pid, name, role: '', level: 0, state: PJ_ST_ON, by: activeUserName()}, old || {}, patch || {}); await pjSaveMem(m, old); return m; };
  window.pjMemDel = async (pid, name) => { const old = pjMemOf(pid, name); if(old) await pjSaveMem(null, old); };
  /* واگذاری: شخص در آن پروژه مدیر کامل (سطح ۱) و «مسئول پروژه» ثبت می‌شود؛ اگر حساب دارد همان حساب، دعوت لازم نیست */
  window.pjHandover = async (pid, name, role, level) => { const p = PJ.all.get(pid); if(!p) throw new Error('پروژه پیدا نشد');
    if(pid !== 'p1') await window.pjMemSet(pid, name, {role: role || 'مدیر پروژه', level: level || 1, state: PJ_ST_ON});
    const q = Object.assign({}, p, {owner: name}); await pjSaveReg(q);
    try{ await nudgeTo(name, PJ_INV, 'مدیریت پروژهٔ «' + (p.name || '') + '» به شما سپرده شد', 'از «پروژه‌ها» وارد شوید.', pid); }catch(e){} };
  /* مدیر همان پروژه (عضو فعال با سطح ۱): داخل همان پروژه مثل مدیر سامانه کار می‌کند؛ مدیر اصلی همیشه */
  window.__pjAdm = n => { try{ if(!PJ || PJ.cur === 'p1' || !PJ.mem.length) return false; const m = pjMemOf(PJ.cur, n); return !!(m && m.state === PJ_ST_ON && m.level === 1); }catch(e){ return false; } };
  window.pjInviteCur = async (name, role, level) => { if(!PJ || PJ.cur === 'p1') return; const m = pjMemOf(PJ.cur, name); if(m && m.state === PJ_ST_ON) return; await pjInvite(PJ.cur, name, role || '', level || 0); };
  window.pjMemState = name => { try{ if(!PJ || PJ.cur === 'p1') return 'فعال'; return (pjMemOf(PJ.cur, name) || {}).state || ''; }catch(e){ return ''; } };
  /* سمت در پروژه (دسترسی از همین سمت می‌آید؛ نوع دسترسی دست نمی‌خورد) */
  window.pjSetRole = async (name, role) => { if(!PJ || PJ.cur === 'p1') return false; const m = pjMemOf(PJ.cur, name); if(!m) return false;
    await pjSaveMem(Object.assign({}, m, {role: role || ''}), m); return true; };
  /* سمت/نوع دسترسی در پروژهٔ فعلی؛ کسی که هنوز عضو نیست با همین ثبت عضو فعال می‌شود */
  window.pjScopePatch = async (name, q) => { const m = pjMemOf(PJ.cur, name); const nx = Object.assign({pid: PJ.cur, name, role: '', level: 3, state: PJ_ST_ON, by: activeUserName()}, m || {}, q); await pjSaveMem(nx, m); };
  window.pjAdminsCur = () => { const out = []; try{ ADMIN_USERS.forEach(a => out.push(a)); }catch(e){} try{ if(PJ.cur === 'p1'){ (window.listNamesAll ? window.listNamesAll() : []).forEach(n => { try{ if(isAdminName(n) || (window.canUser && window.canUser(n, 'pj.edit'))) out.push(n); }catch(e){} }); }
      else PJ.mem.forEach(m => { if(m.pid === PJ.cur && m.state === PJ_ST_ON && m.level >= 1 && m.level <= 2) out.push(m.name); }); }catch(e){} const sn = new Set(); return out.filter(n => { const k = nameKey(n); if(sn.has(k)) return false; sn.add(k); return true; }); };
  /* یکی کردن دو حساب: عضویت‌های پروژهٔ حساب کنار گذاشته‌شده به حساب اصلی منتقل می‌شود */
  window.pjMoveMember = async (from, to) => { for(const m of PJ.mem.filter(x => nameKey(x.name) === nameKey(from))){ if(!pjMemOf(m.pid, to)) await pjSaveMem(Object.assign({}, m, {name: to}), null); await pjSaveMem(null, m); } };
  window.__pjScoped = () => { try{ return !!(PJ && PJ.cur !== 'p1' && PJ.mem.length); }catch(e){ return false; } };
  window.__pjMemN = () => { try{ return PJ.mem.length; }catch(e){ return 0; } };
  /* پروژهٔ اصلی عضویت جدا ندارد (همهٔ حساب‌های قدیمی عضوش‌اند)؛ ولی حسابی که برای پروژهٔ دیگری ساخته/دعوت شده و در پروژهٔ اصلی سمتی ندارد، به این پروژه نشت نمی‌کند */
  const pjP1Ok = name => { try{ if(!PJ.mem.length) return true; const k = nameKey(name); if(k === nameKey(activeUserName() || '')) return true; try{ if(ADMIN_USERS.some(a => nameKey(a) === k)) return true; }catch(e){}
      return !P1X.has(k); }catch(e){ return true; } };
  window.__pjPeopleOk = name => { try{ if(PJ && PJ.cur === 'p1') return pjP1Ok(name); if(!PJ || !PJ.mem.length) return nameKey(name) === nameKey(activeUserName() || ''); const m = pjMemOf(PJ.cur, name); return !!(m && (m.state === PJ_ST_ON || m.state === PJ_ST_INV)); }catch(e){ return true; } };
  function pjRoleOf(name){
    if(!PJ || PJ.cur === 'p1' || !PJ.mem.length) return '';
    const m = pjMemOf(PJ.cur, name); return m && (m.state === PJ_ST_ON || m.state === PJ_ST_INV) ? m.role : '';
  }
  function pjLevelOf(name){
    if(!PJ || PJ.cur === 'p1' || !PJ.mem.length) return 0;
    const m = pjMemOf(PJ.cur, name); return m && m.state === PJ_ST_ON && m.level >= 1 && m.level <= 9 ? m.level : 0;
  }
  /* این بخش پایه در پروژه بسته است: ادمین خاموشش کرده، یا پروژه در مرحلهٔ طراحی است و روشنش نکرده */
  function pjModShut(p, k){ const v = ((p && p.mods) || {})[k]; return v === false || (v !== true && PJ_DZ_OFF.indexOf(k) !== -1 && pjDzOf(p)); }
  function pjOffCalc(p){
    const off = new Set();
    const dz = pjDzOf(p);
    PJ_MODS.forEach(m => { if(pjModShut(p, m.k)) m.p.forEach(k => off.add(k)); });
    PJ_OFF = off;
    try{ document.documentElement.classList.toggle('pj-dz', dz); }catch(e){}
  }
  function pjApply(){
    const p = pjCur();
    /* بخش‌های خاموش این پروژه: همهٔ اجازه‌هایشان بسته می‌شود (حتی برای ادمین) */
    pjOffCalc(p);
    /* طبقات پروژه */
    const F = pjBuildingFrom(p) || (Array.isArray(p.floors) && p.floors.length ? p.floors : []);
    setTimeout(() => { try{ window.slRefreshAll && window.slRefreshAll(); }catch(e){} }, 0);
    /* فهرست محل: از طبقات و واحدهای همین پروژه (و فضاهای تعریف‌شده)، نه مقدار ثابت */
    setTimeout(() => { try{ const dl = document.getElementById('zoneList'); if(!dl) return; const have = new Set(Array.from(dl.options).map(o => o.value)), add = v => { v = String(v || '').trim(); if(v && !have.has(v)){ have.add(v); const o = document.createElement('option'); o.value = v; dl.appendChild(o); } };
      BUILDING.forEach(f => { add(f.label || f.key); (f.units || []).forEach(add); }); }catch(e){} }, 50);
    setBuilding(F, p.fac);
    /* نام پروژه در سربرگ، فرم‌ها و صفحهٔ ورود */
    const nm = p.name || 'پروژه';
    /* صفحهٔ ورود نام هیچ پروژه‌ای را نشان نمی‌دهد (پیش از ورود معلوم نیست کاربر عضو کدام پروژه است) */
    ['brandProject', 'navProject'].forEach(id => { const el = document.getElementById(id); if(el) el.textContent = nm; });
    /* فیلد «پروژه» در ثبت گزارش و گزارش‌ها همیشه همین پروژه است */
    ['projectName', 'wrkProject', 'viewProject'].forEach(id => { const el = document.getElementById(id); if(el){ el.value = nm; el.readOnly = true; el.classList.add('pj-fixed'); el.removeAttribute('data-list'); } });
    try{ document.title = String(nm || '').trim() || 'سامانهٔ پروژه'; }catch(e){}   /* عنوان زبانه فقط نام پروژه */
    document.documentElement.dataset.pj = PJ.cur;
  }
  async function pjProbe(){
    if(PJ.col !== null) return PJ.col;
    try{ await supaFetchRaw('lists?select=project_id&limit=1'); PJ.col = true; }
    catch(e){ PJ.col = (e && e.status === 400) ? false : null; }
    try{ if(PJ.col !== null) sessionStorage.setItem('siteLogM.pjCol', PJ.col ? '1' : '0'); }catch(e){}
    return PJ.col;
  }
  /* داده‌های محلیِ مخصوص یک پروژه که با عوض شدن پروژه باید از نو خوانده شوند */
  const PJ_DROP = /^siteLogM\.(contractors|engineers|zones|skills|machines|ctrContacts|partyLinks|ctrSplits|ctrReg|contractSubjects|contractParties|contractNos|allTbl|mx|kx|cend|cbh|subs|admPlace|digest\.|skReg|feedSeen|deckSeen|notifSeen|people|amd$|rvc$|ptyCol$)/;
  async function pjSwitch(id, silent){
    if(id === PJ.cur && !silent) return;
    /* جابه‌جایی دستی پروژه در حالت «مشاهده به‌جای کاربر»: مشاهده تمام می‌شود و مدیر با حساب خودش وارد پروژهٔ تازه می‌شود */
    if(!silent && window.__realUser){ try{ sessionStorage.removeItem('siteLogM.viewAs'); sessionStorage.removeItem('siteLogM.viewAsPj'); }catch(e){} }
    if(id !== 'p1' && !silent){
      const col = await pjProbe();
      if(col !== true){
        showDialog('warn', 'جداسازی پروژه‌ها هنوز روشن نیست', pjCanNew()
          ? 'برای ورود به پروژه‌ای غیر از پروژهٔ اصلی، یک بار فایل project.sql را در Supabase ← SQL Editor اجرا کنید تا داده‌های هر پروژه جدا شود. تا آن موقع می‌توانید اطلاعات، بخش‌ها و اعضای این پروژه را از همین‌جا آماده کنید.'
          : 'ورود به این پروژه هنوز آماده نیست؛ ادمین سامانه باید آن را راه‌اندازی کند.');
        return;
      }
      try{ const ob = JSON.parse(localStorage.getItem('siteLogM.outbox.v1') || '[]'); if(Array.isArray(ob) && ob.length){ showDialog('warn', 'چند مورد هنوز فرستاده نشده', 'اول بگذارید موارد صف ارسال (بدون اینترنت) فرستاده شوند، بعد پروژه را عوض کنید.'); return; } }catch(e){}
    }
    try{
      /* پیش‌نویس گزارش هر پروژه جدا نگه داشته می‌شود */
      const d = localStorage.getItem('siteLogM.draft.v1');
      if(d) localStorage.setItem('siteLogM.draft.v1@' + PJ.cur, d); else localStorage.removeItem('siteLogM.draft.v1@' + PJ.cur);
      const nd = localStorage.getItem('siteLogM.draft.v1@' + id);
      if(nd) localStorage.setItem('siteLogM.draft.v1', nd); else localStorage.removeItem('siteLogM.draft.v1');
      Object.keys(localStorage).forEach(k => { if(PJ_DROP.test(k)) localStorage.removeItem(k); });
      localStorage.setItem(PJ_LS, id);
    }catch(e){}
    PJ.cur = id;
    try{ document.documentElement.classList.add('pj-going'); }catch(e){}
    location.reload();
  }
  /* ---- ذخیره ---- */
  /* خانه‌هایی که تغییرشان در تاریخچهٔ پروژه می‌آید: همهٔ فیلدهای فرم، مسئول، ساختمان و بخش‌های خاموش */
  const PJ_LOG_T = Object.assign({owner: 'مسئول پروژه', floors: 'طبقات و بلوک‌ها', mods: 'بخش‌های خاموش', mny: 'دید مبلغ‌ها'}, ...PJ_F.map(g => Object.fromEntries(g.f.map(f => [f.k, f.t]))));
  const PJ_LOG = Object.keys(PJ_LOG_T).map(k => k === 'floors' ? [k, p => { const B = pjBlks(p), F = B.length ? B : p.floors || []; return F.length ? toFa(F.length) + (B.length ? ' بلوک' : ' طبقه، ' + toFa(F.reduce((n, f) => n + (f.units || []).length, 0)) + ' واحد') : ''; }]
    : k === 'mny' ? [k, p => p.mny ? 'فقط مدیر و مالی' : 'همهٔ اعضا'] : k === 'country' ? [k, p => p.country || 'ایران'] : k === 'mods' ? [k, p => PJ_MODS.filter(m => (p.mods || {})[m.k] === false).map(m => m.t)] : k);
  /* was: برای وقتی که تاریخچه باید با چیزی جز نسخهٔ فعلی سنجیده شود (جدا کردن مبلغ‌ها) */
  async function pjSaveReg(p, was){
    const o = Object.assign({}, p), id = o.id, me = activeUserName(), old = was || PJ.all.get(id); delete o.id;
    if(old && !pjCanPhase()) o.status = old.status;     /* فرمی که پیش از رسیدن قفل مرحله باز شده بود */
    if(me) o.hist = logChange(old, o, PJ_LOG, me, Date.now());
    await listsSwap(PJ_KIND, id + PJ_SEP, [id + PJ_SEP + JSON.stringify(o)]);
    PJ.all.set(id, Object.assign({}, o, {id}));
    pjCacheWrite(); if(id === PJ.cur) pjApply();
    const lg = document.querySelector('#pjBody [data-pjlog="' + CSS.escape(id) + '"]'); if(lg) lg.outerHTML = pjLogHtml(PJ.all.get(id));
  }
  /* طبقات و مشخصات پروژهٔ اصلی از دادهٔ اولیه — فقط آنچه در سرور خالی است */
  window.pjSeedP1 = async D => {
    let raw = null; try{ raw = Array.from(PJ.all.values()).find(p => p.id === 'p1') || null; }catch(e){}
    const o = Object.assign(pjDefault(), raw || {}, {id: 'p1'}); let ch = false;
    if(!(Array.isArray(o.floors) && o.floors.length) && Array.isArray(D.floors) && D.floors.length){ o.floors = D.floors; ch = true; }
    if(!(Array.isArray(o.fac) && o.fac.length) && Array.isArray(D.facade) && D.facade.length){ o.fac = D.facade; ch = true; }
    const P = D.project || {};
    if((!o.name || o.name === pjDefault().name) && P.name){ o.name = P.name; ch = true; }
    ['type', 'status'].forEach(k => { if(!o[k] && P[k]){ o[k] = P[k]; ch = true; } });
    if(ch) await pjSaveReg(o);
  };
  async function pjSaveMem(m, old){
    const v = m ? pjMemVal(m) : null; await listsMove(PJM_KIND, old && old.raw, v); if(m) m.raw = v;
    PJ.mem = PJ.mem.filter(x => x !== old && !(m && x.pid === m.pid && nameKey(x.name) === nameKey(m.name)));
    if(m) PJ.mem.push(m);
    pjCacheWrite();
  }
  function pjCacheWrite(){
    try{ localStorage.setItem(PJ_CACHE, JSON.stringify({p: Array.from(PJ.all.values()).map(p => { const o = Object.assign({}, p); delete o.id; return p.id + PJ_SEP + JSON.stringify(o); }), m: PJ.mem.map(pjMemVal)})); }catch(e){}
  }
  async function pjInvite(pid, name, role, level){
    const p = PJ.all.get(pid); if(!p || !name) return;
    const me = activeUserName();
    const old = pjMemOf(pid, name);
    await pjSaveMem({pid, name, role, level, state: PJ_ST_INV, by: me}, old);
    try{ await nudgeTo(name, PJ_INV, 'دعوت به پروژهٔ «' + (p.name || '') + '»', (role ? 'با سمت ' + role + '. ' : '') + 'برای پذیرش، از «پروژه‌ها» دعوت را تأیید کنید.', pid, {from: me}); }catch(e){}
  }
  async function pjAnswer(m, ok){
    const me = activeUserName();
    try{ await supaFetch('rpc/pm_pj_accept', {method:'POST', body:{p_project: m.pid, p_ok: !!ok}});
      const nm = Object.assign({}, m, {state: ok ? PJ_ST_ON : PJ_ST_NO}); nm.raw = pjMemVal(nm); PJ.mem = PJ.mem.filter(x => x !== m); PJ.mem.push(nm); pjCacheWrite(); }
    catch(e){ await pjSaveMem(Object.assign({}, m, {state: ok ? PJ_ST_ON : PJ_ST_NO}), m); }
    try{ if(m.by) await nudgeTo(m.by, PJ_ACC, (ok ? 'دعوت پذیرفته شد: ' : 'دعوت رد شد: ') + ((PJ.all.get(m.pid) || {}).name || ''), me + (ok ? ' به پروژه پیوست.' : ' دعوت را نپذیرفت.'), m.pid, {from: me}); }catch(e){}
  }

