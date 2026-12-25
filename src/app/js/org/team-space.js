  /* ====== فضای تیم: جای خصوصی هر تیم طراحی، مشاور یا پیمانکار، بیرون از پروژه‌ها ======
     یک صفحه با چهار زبانه: مدارک (team-docs.js)، کارها (team-tasks.js)، اعضا، پروژه‌ها.
     فقط اعضای تیم می‌بینند؛ مدیر سامانه و پروژه فقط فهرست اعضا را. چیزی که با «ارسال به پروژه» فرستاده شود رسمی است و در مکاتبات می‌نشیند.
     «سازمان» (lists سراسری '*'): شناسه¦{n,t,by,at}  ·  «عضو سازمان»: سازمان¦شخص¦نقش¦ادمین(1/0)
     تیمی که سازمان دارد اعضایش را خودش تعیین می‌کند و همهٔ پروژه‌ها را یک‌جا می‌بیند؛ تیم بی‌سازمان فقط همین پروژه را با اعضای وصل‌شده به آن.
     ذخیره: team_docs و team_tasks (team_space.sql). تا آن فایل روی سرور اجرا نشده، همان ردیف‌های قبلی designs و tasks با co_space. */
  const ORG_K = 'سازمان', ORGM_K = 'عضو سازمان';
  const org = {list: new Map(), mem: []};
  function orgLoad(lists){ org.list = new Map(); org.mem = [];
    ((lists && lists[ORG_K]) || []).forEach(v => { v = String(v); const i = v.indexOf('¦'); if(i < 1) return; try{ org.list.set(v.slice(0, i), JSON.parse(v.slice(i + 1)) || {}); }catch(e){} });
    ((lists && lists[ORGM_K]) || []).forEach(v => { const a = String(v).split('¦'); if(a.length >= 2 && a[0] && a[1]) org.mem.push({o: a[0], u: a[1], r: a[2] || '', a: a[3] === '1', raw: String(v)}); }); }
  window.orgLoad = orgLoad;
  /* برای کنسول مدیریت: همهٔ سازمان‌ها با اعضا و ادمین‌ها */
  window.orgAll = () => Array.from(org.list.entries()).map(([id, o]) => ({id, n: o.n || id, t: o.t || '', m: org.mem.filter(x => x.o === id)}));
  window.orgHas = n => org.list.has(n);
  const orgMeK = () => nameKey(activeUserName() || ''), orgIsMe = n => !!n && nameKey(n) === orgMeK();
  const orgMine = () => Array.from(new Set(org.mem.filter(m => orgIsMe(m.u)).map(m => m.o))).filter(o => org.list.has(o));
  window.orgMine = orgMine;
  const orgMembers = o => org.mem.filter(m => m.o === o);
  /* اعضا و ادمین‌ها را فقط ادمین‌های خود سازمان تعیین می‌کنند؛ مدیر سامانه فقط وقتی سازمان ادمینی با حساب فعال ندارد */
  const orgIsAdmin = o => { const A = org.mem.filter(m => m.o === o && m.a).map(m => nameKey(m.u)), N = A.length ? new Set(tmNames().map(nameKey)) : null; if(!A.some(u => N.has(u))){ try{ if(isRootUser()) return true; }catch(e){} } return org.mem.some(m => m.o === o && m.a && orgIsMe(m.u)); };
  const orgTypeT = t => ({cons: 'طراحی و مشاوره', emp: 'کارفرما', ctr: 'پیمانکاری', own: 'سرمایه‌گذار'})[t] || 'تیم';
  const orgMemVal = m => [m.o, m.u, m.r || '', m.a ? '1' : '0'].join('¦');
  async function orgMemSet(o, u, r, a){ const old = org.mem.find(m => m.o === o && nameKey(m.u) === nameKey(u)); const m = {o, u, r: r || '', a: !!a}; m.raw = orgMemVal(m); await listsMove(ORGM_K, old && old.raw, m.raw, {raw: 1, row: {project_id: '*'}}); org.mem = org.mem.filter(x => x !== old).concat([m]); }
  async function orgMemDel(o, u){ const old = org.mem.find(m => m.o === o && nameKey(m.u) === nameKey(u)); if(!old) return; if(old.a && orgMembers(o).filter(m => m.a).length <= 1) throw new Error('تیم دست‌کم یک ادمین لازم دارد.'); await listsDel(ORGM_K, {eq: old.raw}, 1); org.mem = org.mem.filter(x => x !== old); }

  /* ---- تیم من: سازمان‌هایی که عضوشان هستم، و تیم بیرونی همین پروژه که هنوز سازمان جدا ندارد ---- */
  const tmNames = () => window.listNamesAll ? window.listNamesAll() : [];
  const tmFull = u => tmNames().find(a => nameKey(a) === u) || u;
  const tmOwn = o => org.mem.some(m => m.o === o);
  const tmMine = () => { const L = orgMine(), co = coPartyMe(); return co && !tmOwn(co) ? L.concat([co]) : L; };
  const tmMembers = o => tmOwn(o) ? orgMembers(o) : Array.from(extParty.entries()).filter(([, p]) => p === o).map(([u]) => ({o, u: tmFull(u), r: (function(){ try{ return roleOf(tmFull(u)) || ''; }catch(e){ return ''; } })(), a: coMgr.has(u)}));
  /* سرپرست: ادمین سازمان یا سرپرستی که مدیر پروژه برای همین تیم گذاشته؛ تیم بی‌سرپرست گیر نکند: هر عضو */
  const tmLeads = o => tmMembers(o).filter(m => m.a || (extParty.get(nameKey(m.u)) === o && coMgr.has(nameKey(m.u)))).map(m => m.u);
  const tmLead = o => { const L = tmLeads(o); return !L.length || L.some(orgIsMe); };
  const tmPj = () => { try{ return (pjCur() || {}).id || 'p1'; }catch(e){ return 'p1'; } };
  const tmPjName = id => { if(id === '*') return 'بایگانی تیم'; try{ return (window.pjAllList().find(p => p.id === id) || {}).name || id; }catch(e){ return id; } };
  const tmMyPjs = () => { try{ return window.pjMineList(); }catch(e){ return []; } };
  const tmHere = o => extParty.get(orgMeK()) === o;
  const tmPjs = o => { const M = new Set(tmMembers(o).map(m => nameKey(m.u))), cur = tmPj(); let A = []; try{ A = window.pjAllList(); }catch(e){}
    const here = Array.from(extParty.entries()).some(([u, p]) => p === o && M.has(u));
    return A.filter(p => p.id === cur ? here : TM.D.concat(TM.T).some(x => x.co_space === o && x.project_id === p.id) || (p.id !== 'p1' && window.pjMembersOf(p.id).some(m => M.has(nameKey(m.name)) && m.state === 'فعال'))); };

  /* ساخت سازمان از یک تیم بیرونی: اعضای وصل‌شده در همین پروژه، همه با یک درخواست (با اولین سرپرست، اختیار اعضا فقط با خود تیم است) */
  window.orgCreate = async (name, type) => { name = String(name || '').trim(); if(!name) return;
    if(!org.list.has(name)){ const o = {n: name, t: type || coTypeOf(name), by: activeUserName(), at: todayShamsi()}; await supaFetchRaw('lists', {method: 'POST', headers: {'Prefer': 'resolution=ignore-duplicates'}, body: [{kind: ORG_K, value: name + '¦' + JSON.stringify(o), project_id: '*'}]}); org.list.set(name, o); }
    const has = u => orgMembers(name).some(m => nameKey(m.u) === nameKey(u)), old = orgMembers(name).some(m => m.a);
    const R = Array.from(extParty.entries()).filter(([, p]) => p === name).map(([u]) => tmFull(u)).filter(u => !has(u)).map(u => { const a = coMgr.has(nameKey(u)); return {o: name, u, r: a ? 'سرپرست' : '', a}; });
    if(R.length && !old && !R.some(m => m.a)) (R.find(m => orgIsMe(m.u)) || R[0]).a = true;
    if(R.length){ R.forEach(m => { m.raw = orgMemVal(m); }); await supaFetchRaw('lists', {method: 'POST', headers: {'Prefer': 'resolution=ignore-duplicates'}, body: R.map(m => ({kind: ORGM_K, value: m.raw, project_id: '*'}))}); org.mem = org.mem.concat(R); }
    try{ clearNetCache(); }catch(e){} return name; };
  const orgCanCreate = co => { try{ if(isAdminUser()) return true; }catch(e){} return coMgr.has(orgMeK()) && tmHere(co); };

  /* ---- داده: مدارک و کارهای همهٔ تیم‌هایم، یک خواندن برای همه ---- */
  const TM = {o: '', tab: '', pj: '', D: [], T: [], P: null, at: 0, busy: null, ok: null, allPj: false, w: 0};   /* w: شمار ثبت‌ها؛ خواندنی که وسطش چیزی ثبت شده کهنه است و دوباره خوانده می‌شود */
  const tmTb = k => TM.ok ? 'team_' + k : k === 'docs' ? 'designs' : 'tasks';
  function tmLoad(force){ const L = tmMine(); if(!L.length){ TM.D = []; TM.T = []; return Promise.resolve(); } if(TM.busy){ if(force) TM.w++; return TM.busy; } if(!force && TM.at && Date.now() - TM.at < 45000) return Promise.resolve();
    const q = '&co_space=in.(' + L.map(o => '"' + encodeURIComponent(String(o).replace(/"/g, '')) + '"').join(',') + ')', get = (k, x) => { const u = tmTb(k) + '?select=*' + q + x; return Promise.resolve(supaPaged(u) || supaFetchRaw(u)).then(r => (r || []).filter(x => x && L.indexOf(x.co_space) !== -1)); };
    TM.busy = (async () => { try{ TM.ok = await colProbe('team_docs?select=id&limit=1', supaFetchRaw); if(!TM.ok) await cdProbe();
        let D, T, w, n = 0; do { w = TM.w; [D, T] = await Promise.all([TM.ok || CD.col ? get('docs', '&order=created_at.desc&limit=3000') : [], get('tasks', '&order=due_date.asc.nullslast&limit=2000').catch(() => [])]); } while(w !== TM.w && ++n < 4); TM.D = D; TM.T = T; TM.at = Date.now(); }
      catch(e){ console.error('tmLoad', e); } finally{ TM.busy = null; } try{ window.renderNotif && window.renderNotif(); }catch(e){} })(); return TM.busy; }
  window.tmLoad = tmLoad;
  /* ثبت تغییر: ردیف هر پروژه با سرآیند همان پروژه */
  const tmHdr = r => { const id = r && r.project_id; return id && id !== '*' ? {headers: {'x-pm-project': id}} : {}; };
  const tmK = k => k === 'docs' ? 'D' : 'T';
  const tmPatch = (k, r, body) => supaFetchRaw(tmTb(k) + '?id=eq.' + encodeURIComponent(r.id), Object.assign({method: 'PATCH', body}, tmHdr(r))).then(() => { TM.w++; [r].concat(TM[tmK(k)].filter(x => x !== r && String(x.id) === String(r.id))).forEach(x => Object.assign(x, body)); });
  const tmDel = (k, r) => supaFetchRaw(tmTb(k) + '?id=eq.' + encodeURIComponent(r.id), Object.assign({method: 'DELETE'}, tmHdr(r))).then(() => { TM.w++; const K = tmK(k); TM[K] = TM[K].filter(x => String(x.id) !== String(r.id)); });
  async function tmAdd(k, rows){ const m = await supaFetchRaw(tmTb(k), Object.assign({method: 'POST', body: rows, prefer: 'return=representation'}, tmHdr(rows[0]))); const L = (Array.isArray(m) ? m : []).filter(x => x && x.co_space); TM.w++; const N = new Set(L.map(x => x.id)), old = TM[tmK(k)].filter(x => !N.has(x.id)); TM[tmK(k)] = k === 'docs' ? L.concat(old) : old.concat(L); return L; }
  const tmNudge = (to, title, msg) => { if(!to || orgIsMe(to)) return; try{ nudgeTo(to, 'پیام', title, msg, '', {from: activeUserName()}); }catch(e){} };

  /* ---- صفحه ---- */
  const OI_PLUS = 'plus', OI_TEAM = 'buildings';
  window.orgOpen = async function(o, tab, pj){ const L = tmMine(); if(!o){ let c = ''; try{ c = localStorage.getItem('siteLogM.org') || ''; }catch(e){} o = L.indexOf(c) !== -1 ? c : L[0]; }
    if(!o || (!org.list.has(o) && L.indexOf(o) === -1)){ showDialog('warn', 'فضای تیم', 'هنوز عضو تیمی نیستید.'); return; } try{ localStorage.setItem('siteLogM.org', o); }catch(e){}
    if(TM.o !== o){ TM.pj = ''; TM.P = null; CD.open = ''; CD.sel.clear(); } TM.o = o; if(pj != null) TM.pj = pj;
    TM.tab = L.indexOf(o) === -1 ? 'team' : tab || TM.tab || (coIsCtr(o) ? 'tasks' : 'docs');
    let m = document.getElementById('orgM'); if(!m){ try{ window.fxPageWatch && window.fxPageWatch('org'); }catch(e){} m = fxModal('orgM', 'فضای تیم', 'خصوصی: این‌جا را فقط اعضای تیم می‌بینند', '<div class="og-wait fx-wait">در حال بارگذاری…</div>', true); m.classList.add('org-page'); }
    try{ window.ibFresh && window.ibFresh(); }catch(e){} await tmLoad(!TM.at || !!tab); tmPaint(); tmPjTasks(); };
  /* نوار پروژه: همه، خود تیم، و هر پروژه‌ای که تیم در آن است */
  function tmScopeHtml(rows){ const PJ = tmPjs(TM.o), n = id => rows.filter(x => x.project_id === id).length, own = tmOwn(TM.o) && TM.ok; if(!own && PJ.length < 2) return '';
    const b = (id, t, c) => '<button type="button" class="' + (TM.pj === id ? 'on' : '') + '" data-tmpj="' + esc(id) + '" aria-pressed="' + (TM.pj === id) + '">' + esc(t) + ' <u>' + toFa(c) + '</u></button>';
    return '<div class="tm-sc" role="group" aria-label="محل">' + b('', 'همه', rows.length) + (own ? b('*', TM.tab === 'docs' ? 'بایگانی تیم' : 'کار خود تیم', n('*')) : '') + PJ.map(p => b(p.id, p.name || p.id, n(p.id))).join('') + '</div>'; }
  const tmIn = x => !TM.pj || x.project_id === TM.pj;
  const tmEmpty = (ic, t, s) => '<div class="org-empty">' + icon(ic) + '<b>' + t + '</b><small>' + s + '</small></div>';
  function tmTeamHtml(o){ const M = tmMembers(o), adm = tmOwn(o) && orgIsAdmin(o), all = tmNames(), AN = new Set(all.map(nameKey)), sees = tmMine().indexOf(o) !== -1, open = tmOpenTasks(o);
    const role = u => { const L = tmPjs(o).map(p => { let r = ''; try{ r = p.id === tmPj() ? roleOf(u) || '' : (window.pjMembersOf(p.id).find(m => nameKey(m.name) === nameKey(u) && m.state === 'فعال') || {}).role || ''; }catch(e){} return r ? '<i class="org-pj in">' + esc((p.name || p.id) + ': ' + r) + '</i>' : ''; }).filter(Boolean); return L.length ? '<span class="tm-rl">' + L.join('') + '</span>' : ''; };
    const row = x => { const T = open.filter(t => nameKey(t.owner1) === nameKey(x.u)), lt = T.filter(t => tmLate(t)).length;
      return '<div class="org-m"><div class="org-m1">' + avatarHtml(x.u, 'md', true) + '<span class="org-mn"><b>' + esc(x.u) + (x.a ? '<i class="org-adm">سرپرست</i>' : '') + (AN.has(nameKey(x.u)) ? '' : '<i class="org-adm wt">منتظر حساب</i>') + '</b>'
        + (adm ? '<input data-orgrole="' + esc(x.u) + '" value="' + esc(x.r) + '" aria-label="نقش در تیم" placeholder="نقش در تیم، مثلاً طراح ارشد">' : '<small>' + esc(x.r || 'عضو') + '</small>') + '</span>'
        + (adm ? '<button type="button" class="org-x" data-orgmrm="' + esc(x.u) + '" title="برداشتن از تیم" aria-label="برداشتن ' + esc(x.u) + '">×</button>' : '') + '</div>' + (tmOwn(o) ? role(x.u) : '')
        + (sees || adm ? '<div class="org-m2"><span>' + (sees ? (T.length ? toFa(T.length) + ' کار باز' : 'کار بازی ندارد') + (lt ? ' · <b class="bad">' + toFa(lt) + ' عقب از موعد</b>' : '') : '') + '</span>'
          + (adm ? '<label class="org-sw" title="سرپرست تیم: اعضا، بازبینی و ارسال"><u>سرپرست</u><input type="checkbox" data-orgadm="' + esc(x.u) + '"' + (x.a ? ' checked' : '') + '><span></span></label>' : '') + '</div>' : '') + '</div>'; };
    /* کسانی که مدیر پروژه با نام این تیم وصل کرده ولی خود تیم هنوز نپذیرفته */
    const wait = adm ? Array.from(extParty.entries()).filter(([u, p]) => p === o && !M.some(x => nameKey(x.u) === u)).map(([u]) => tmFull(u)) : [];
    const src = TM.allPj ? all : (function(){ try{ return listNames(); }catch(e){ return []; } })();
    return (sees ? '' : '<p class="tm-nt">مدارک و کارهای این تیم خصوصی است و فقط اعضایش می‌بینند.</p>') + tmUpHtml(o)
      + (wait.length ? '<div class="tm-nt">' + wait.map(n => '<span><b>' + esc(n) + '</b> در این پروژه با نام تیم شما عضو شده، ولی تا او را اضافه نکنید این‌جا را نمی‌بیند. <button type="button" class="mini" data-orgacc="' + esc(n) + '">افزودن</button></span>').join('') + '</div>' : '')
      + '<div class="org-ml">' + M.map(row).join('') + '</div>'
      + (adm ? '<div class="org-add"><div class="org-ah"><b>افزودن عضو به تیم</b><label class="org-allpj"><input type="checkbox" data-orgallpj="1"' + (TM.allPj ? ' checked' : '') + '><span>از همهٔ پروژه‌ها</span></label></div><div class="org-ar"><input data-orgaddn="1" list="orgAcc" placeholder="' + (TM.allPj ? 'نام از همهٔ حساب‌های سامانه…' : 'نام از افراد همین پروژه…') + '" autocomplete="off"><datalist id="orgAcc">'
        + src.filter(a => !M.some(x => nameKey(x.u) === nameKey(a))).map(a => '<option value="' + esc(a) + '">').join('') + '</datalist><input data-orgaddr="1" placeholder="نقش"><button type="button" class="org-new" data-orgadd="1">افزودن</button></div></div>' : ''); }
  /* تیمی که هنوز فقط داخل یک پروژه است: سرپرست با یک دکمه مستقلش می‌کند */
  const tmUpHtml = o => tmOwn(o) || !orgCanCreate(o) ? '' : '<div class="tm-nt"><span><b>تیم را مستقل کنید.</b> اعضا را خودتان تعیین می‌کنید، بایگانی مشترک دارید و مدارک و کارهای همهٔ پروژه‌ها یک‌جا می‌آید. <button type="button" class="mini" data-orgmake="' + esc(o) + '">مستقل کردن تیم</button></span></div>';
  function tmPjHtml(o){ const PJ = tmPjs(o), my = new Set(tmMyPjs().map(p => p.id)), cur = tmPj(); if(!PJ.length) return tmEmpty(OI_TEAM, 'پروژه‌ای ثبت نشده', 'پروژه‌هایی که تیم در آن‌ها عضو است این‌جا می‌آید.');
    return '<div class="org-pg">' + PJ.map(p => { const d = TM.D.filter(x => x.co_space === o && x.project_id === p.id).length, t = tmOpenTasks(o).filter(x => (x.__pj || x.project_id) === p.id).length;
      return '<div class="org-pc">' + (function(){ try{ return pjCoverOf ? pjCoverOf(p, 'org-cv') : ''; }catch(e){ return ''; } })() + '<span><b>' + esc(p.name || p.id) + '</b><small>' + esc([p.status, p.city].filter(Boolean).join('، ')) + '</small><em>' + toFa(d) + ' مدرک، ' + toFa(t) + ' کار باز</em></span>'
        + (p.id === cur ? '<small>پروژهٔ باز</small>' : my.has(p.id) ? '<button type="button" class="mini" data-orgpj="' + esc(p.id) + '">ورود</button>' : '') + '</div>'; }).join('') + '</div>'; }
  function tmPaint(){ const m = document.getElementById('orgM'); if(!m) return; const o = TM.o, O = org.list.get(o) || {}, M = tmMembers(o), L = tmMine(), sees = L.indexOf(o) !== -1, PJ = tmPjs(o);
    const nd = cdRows().filter(cdForMe).length, nt = tmOpenTasks(o).filter(t => orgIsMe(t.owner1)).length, act = document.activeElement, q = act && act.matches && act.matches('[data-cdq]') ? act.selectionStart : -1;
    const tb = (k, t, n) => '<button type="button" class="' + (TM.tab === k ? 'on' : '') + '" data-orgtab="' + k + '">' + t + (n ? '<i class="co-swn">' + toFa(n) + '</i>' : '') + '</button>';
    uiView(m.querySelector('.fx-bd'), '<div class="org"><header class="org-h"><span class="org-lg">' + avatarHtml(o, 'lg', true) + '</span><span class="org-ht"><small>' + esc(orgTypeT(O.t || coTypeOf(o))) + (L.length > 1 && sees ? ' · <button type="button" class="org-swc" data-orgsw="1">تغییر تیم</button>' : '') + '</small><b>' + esc(O.n || o) + '</b><em>' + toFa(M.length) + ' عضو، ' + toFa(PJ.length) + ' پروژه' + (sees && tmLeads(o).some(orgIsMe) ? ' · شما سرپرست هستید' : '') + '</em></span>'
      + '<span class="org-av">' + M.slice(0, 7).map(x => avatarHtml(x.u, 'sm', true)).join('') + (M.length > 7 ? '<i>+' + toFa(M.length - 7) + '</i>' : '') + '</span></header>'
      + (sees ? '<nav class="org-tabs">' + tb('docs', 'مدارک', nd) + tb('tasks', 'کارها', nt) + tb('team', 'اعضا') + tb('pj', 'پروژه‌ها') + '</nav>' : '')
      + '<div class="org-b">' + (TM.tab === 'docs' ? cdPageHtml() : TM.tab === 'tasks' ? tmTasksHtml(o) : TM.tab === 'team' ? tmTeamHtml(o) : tmPjHtml(o)) + '</div></div>');
    if(q >= 0){ const i = m.querySelector('[data-cdq]'); if(i && document.activeElement !== i){ i.focus(); try{ i.setSelectionRange(q, q); }catch(e){} } } }

  document.addEventListener('change', async e => { const t = e.target; if(!t.closest || !t.closest('#orgM')) return; const o = TM.o;
    if(t.matches('[data-orgallpj]')){ TM.allPj = t.checked; tmPaint(); return; }
    const x = orgMembers(o).find(m => nameKey(m.u) === nameKey(t.dataset.orgadm || t.dataset.orgrole || '')); if(!x || !orgIsAdmin(o)) return;
    if(t.matches('[data-orgadm]')){ if(!t.checked && orgMembers(o).filter(m => m.a).length <= 1){ t.checked = true; showDialog('warn', 'سرپرست تیم', 'تیم دست‌کم یک سرپرست لازم دارد. اول یک نفر دیگر را سرپرست کنید.'); return; }
      try{ await orgMemSet(o, x.u, x.r, t.checked); shrToast(t.checked ? x.u + ' سرپرست تیم شد' : x.u + ' دیگر سرپرست تیم نیست'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } tmPaint(); return; }
    try{ await orgMemSet(o, x.u, t.value.trim(), x.a); shrToast('نقش ثبت شد'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } });
  document.addEventListener('click', async e => { const t = e.target; if(!t.closest) return; let x; const g = s => (x = t.closest(s));
    if(g('[data-orgopen]')){ e.preventDefault(); window.orgOpen(x.dataset.orgopen || '', x.dataset.orgto || ''); return; }
    if(g('[data-orgmake]')){ e.preventDefault(); x.disabled = true; try{ const o = await window.orgCreate(x.dataset.orgmake); TM.at = 0; shrToast('«' + o + '» مستقل شد'); window.orgOpen(o, 'team'); }catch(er){ x.disabled = false; showDialog('err', 'ساخته نشد', friendlyErr(er)); } return; }
    if(!t.closest('#orgM')) return; const o = TM.o, adm = orgIsAdmin(o);
    if(g('[data-orgtab]')){ TM.tab = x.dataset.orgtab; TM.pj = ''; CD.open = ''; tmPaint(); return; }
    if(g('[data-tmpj]')){ TM.pj = x.dataset.tmpj; CD.open = ''; tmPaint(); return; }
    if(g('[data-orgsw]')){ const L = tmMine(); window.orgOpen(L[(L.indexOf(o) + 1) % L.length]); return; }
    if(g('[data-orgpj]')){ try{ window.pjSwitchTo(x.dataset.orgpj); }catch(er){} return; }
    if(!adm) return;
    const add = async (n, r) => { try{ await orgMemSet(o, n, r, false); tmPaint(); shrToast(n + ' به تیم اضافه شد'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } };
    if(g('[data-orgacc]')) return add(x.dataset.orgacc, '');
    if(g('[data-orgadd]')){ const v = String((document.querySelector('#orgM [data-orgaddn]') || {}).value || '').trim(), r = String((document.querySelector('#orgM [data-orgaddr]') || {}).value || '').trim(), n = tmNames().find(a => nameKey(a) === nameKey(v)); if(n) return add(n, r);
      /* حساب ندارد: به مدیر همین پروژه معرفی می‌شود تا حسابش را با همین تیم بسازد */
      if(v.length < 5){ showDialog('warn', 'نام کامل', 'نام و نام خانوادگی را کامل بنویسید.'); return; } const pn = tmPjName(tmPj());
      if(!(await askConfirm('معرفی عضو تازه', '«' + v + '» هنوز حساب ندارد. برای مدیر پروژهٔ «' + pn + '» فرستاده شود تا حسابش را به‌عنوان عضو تیم «' + o + '» بسازد؟', 'ارسال برای تأیید'))) return;
      try{ await window.onbPropose(v, {rel: 'org', org: o, ot: (org.list.get(o) || {}).t || coTypeOf(o), rl: r}); await orgMemSet(o, v, r, false); tmPaint(); shrToast('برای مدیر پروژه فرستاده شد'); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    if(g('[data-orgmrm]')){ const n = x.dataset.orgmrm; if(!(await askConfirm('برداشتن عضو', n + ' از تیم برداشته شود؟ دیگر مدارک و کارهای تیم را نمی‌بیند.', 'برداشتن'))) return; try{ await orgMemDel(o, n); tmPaint(); }catch(er){ showDialog('err', 'انجام نشد', friendlyErr(er)); } } });

  /* ---- راه‌های ورود: کارت خانه، ستون کناری، اعلان ---- */
  const tmWait = o => { const D = TM.D.filter(r => (!o || r.co_space === o) && cdForMe(r)), T = TM.T.filter(t => (!o || t.co_space === o) && !t.done && orgIsMe(t.owner1)); return {D, T}; };
  window.orgHomeHtml = function(){ const o = tmMine()[0]; if(!o) return ''; const M = tmMembers(o), W = tmWait(o), ctr = coIsCtr(o), R = TM.D.filter(r => r.co_space === o && r.project_id !== '*' && cdSt(r) === 'ok').length, k = (n, t, to) => '<button type="button" data-orgopen="' + esc(o) + '" data-orgto="' + to + '"><b>' + (TM.at ? toFa(n) : '…') + '</b>' + t + '</button>';
    return '<section class="h3-sec org-card h3-a"><span class="org-ci lg">' + avatarHtml(o, 'md', true) + '</span><span class="org-cx"><small>فضای تیم · خصوصی</small><b>' + esc(o) + '</b><span class="org-av sm">' + M.slice(0, 6).map(x => avatarHtml(x.u, 'xs', true)).join('') + '<u>' + toFa(M.length) + ' عضو</u></span></span>'
      + '<span class="tm-hk">' + (ctr ? '' : k(W.D.length, 'مدرک منتظر من', 'docs') + k(R, 'آمادهٔ ارسال', 'docs')) + k(W.T.length, 'کار من', 'tasks') + '</span><button type="button" class="org-new" data-orgopen="' + esc(o) + '">' + icon('arrow-left') + 'ورود به فضای تیم</button></section>'; };
  window.orgFeedItems = lseen => { const W = tmWait(), it = (id, o, x) => Object.assign({cat: 'nudge', fid: 'org:' + id, level: 'warm', seen: !!(lseen && lseen.has('org:' + id)), forMe: true, goto: {kind: 'org', id: o}}, x);
    return W.T.map(t => { const d = tmDue(t); return it(t.id, t.co_space, {level: d != null && d < 0 ? 'hot' : 'warm', who: t.created_by || '', title: 'کار تیم «' + t.co_space + '»' + (d != null ? (d < 0 ? ' — ' + toFa(-d) + ' روز گذشته' : d === 0 ? ' — موعد امروز' : '') : ''), text: t.title || '', time: t.start_date || ''}); })
      .concat(W.D.filter(r => cdSt(r) === 'rev').map(r => it(r.id, r.co_space, {who: r.engineer || '', title: 'بازبینی مدرک تیم «' + r.co_space + '»', text: r.title || '', time: r.date_fa || ''}))); };
  document.addEventListener('click', e => { const z = e.target.closest && e.target.closest('[data-goto-kind="org"]'); if(!z) return; e.preventDefault(); e.stopPropagation(); try{ const nm = document.getElementById('notifModal'); if(nm) nm.hidden = true; }catch(er){}
    const id = z.dataset.gotoId; window.orgOpen(id, tmWait(id).T.length ? 'tasks' : 'docs'); }, true);
  /* ستون کناری: «پروژه | فضای تیم»؛ در گوشی فقط دکمهٔ «آن یکی» در نوار پایین دیده می‌شود */
  window.tmSwHtml = () => { if(!tmMine().length) return '';
    const W = tmWait(), n = W.D.length + W.T.length, on = !!document.getElementById('orgM'), b = (cur, at, ic, t) => '<button type="button" class="' + (cur ? 'on' : '') + '" ' + at + ' aria-pressed="' + cur + '">' + icon(ic) + '<span>' + t + '</span>';
    return '<div class="co-sw' + (on ? ' tm-on' : '') + '">' + b(!on, 'data-tmback="1"', 'buildings', 'پروژه') + '</button>' + b(on, 'data-orgopen=""', 'users', 'فضای تیم') + (n && !on ? '<i class="co-swn">' + toFa(n) + '</i>' : '') + '</button></div>'; };
  const tmSwitch = () => { try{ const bar = document.getElementById('tabBar'), h = window.tmSwHtml(); if(!bar) return; let sw = bar.querySelector('.co-sw'); if(sw && sw.__h === h) return; if(sw) sw.remove(); if(!h) return;
    bar.insertAdjacentHTML('afterbegin', h); sw = bar.firstElementChild; sw.__h = h; bar.classList.toggle('tm-on', sw.classList.contains('tm-on')); }catch(e){} };
  uiSync(tmSwitch, 2500); window.addEventListener('pm:navsync', tmSwitch);
  document.addEventListener('click', e => { if(!(e.target.closest && e.target.closest('[data-tmback]'))) return; const m = document.getElementById('orgM'); if(m) window.fxPageClose ? window.fxPageClose(m) : m.remove(); });
  setTimeout(function tick(){ if(!document.hidden && tmMine().length) tmLoad(true).then(() => { try{ if(!document.querySelector('#orgM .org-form:not([hidden]), #orgM input:focus')) tmPaint(); }catch(e){} }); setTimeout(tick, 4 * 60000); }, 3000);
