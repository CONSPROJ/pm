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
    uiView(B, '<div class="org">'
      + '<header class="org-h"><span class="org-lg">' + avatarHtml(o, 'lg', true) + '</span><span class="org-ht"><small>' + esc(orgTypeT(O.t)) + (orgMine().length > 1 ? ' · <button type="button" class="org-swc" data-orgsw="1">تغییر سازمان</button>' : '') + '</small><b>' + esc(O.n || o) + '</b><em>' + toFa(M.length) + ' عضو، ' + toFa(PJ.length) + ' پروژه' + (adm ? ' · شما ادمین هستید' : '') + '</em></span>'
      + '<span class="org-av">' + M.slice(0, 7).map(x => avatarHtml(x.u, 'sm', true)).join('') + (M.length > 7 ? '<i>+' + toFa(M.length - 7) + '</i>' : '') + '</span></header>'
      + '<div class="org-ks">' + k(open.length, 'کار باز') + k(late.length, 'عقب از موعد', late.length ? 'bad' : '') + k(mine.length, 'کارهای من') + k(all.filter(t => t.done).length, 'انجام‌شده', 'ok') + '</div>'
      + '<nav class="org-tabs">' + [['tasks', 'کارها'], ['team', 'اعضا و نقش‌ها'], ['pj', 'پروژه‌ها']].map(([k2, t2]) => '<button type="button" class="' + (orgSt.tab === k2 ? 'on' : '') + '" data-orgtab="' + k2 + '">' + t2 + '</button>').join('') + '</nav>'
      + '<div class="org-b">' + body + '</div></div>'); }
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
