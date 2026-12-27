  /* ====== «ذخیره برای همه»: نمای پیش‌فرض هر بخش (vd) ======
     هر بخش جدا ذخیره می‌شود: صورت وضعیت، قرارداد، نامه، صورتجلسه، طراحی، و فعالیت‌ها با برنامهٔ اجرا (tasks).
     ذخیره: lists(kind = VD_KIND, value = 'پروژه/بخش¦{ts, by, v}'). سرور ردیف‌های این نوع را به همهٔ پروژه‌ها می‌دهد، پس شناسهٔ پروژه در خود کلید است.
     هر دستگاه هر ذخیره را یک بار اعمال می‌کند (VD_AT)؛ بعد از آن هر کس
     می‌تواند برای خودش عوضش کند و «حالت اولیه» او را به همین پیش‌فرض برمی‌گرداند. ردیف قدیمی (بی کلید) نادیده گرفته می‌شود. */
  const VD_KIND = 'نمای پیش‌فرض', VD_PIN = icon('push-pin'), VD_VIEWS = ['fast', 'card', 'table'];
  const vdPj = () => ckT(() => localStorage.getItem('siteLogM.project.v1'), '') || 'p1';
  let vdAll = {}, vdAt = {}; const vdLs = (k, v) => { try{ if(v === undefined) return JSON.parse(localStorage.getItem(pjLs(k)) || '{}') || {}; localStorage.setItem(pjLs(k), JSON.stringify(v)); }catch(e){} return {}; };
  vdAll = vdLs('siteLogM.viewDef.v2'); vdAt = vdLs('siteLogM.viewDefAt.v2');
  /* نمای فعلی یک دستهٔ اسناد، همان‌طور که در فهرست دیده می‌شود */
  const vdNow = k => ({view: admView, grp: admGrpOf(k), sub: ADM_SUB_OPTS[k] ? admSubOf(k) : 'none', sort: admSortK(k)});
  /* پیش‌فرض یک دسته: ذخیرهٔ مدیر، وگرنه پیش‌فرض خود سامانه. هر مقدار ناشناخته کنار می‌رود تا دستهٔ اشتباه ساخته نشود */
  function vdBase(k){ const v = (vdAll[k] && vdAll[k].v) || {}, ok = (L, x, d) => (L || []).some(o => o[0] === x) ? x : d, grp = ok(ADM_GRP_OPTS[k], v.grp, ADM_GRP_DEF[k] || 'none'), sub = ok(ADM_SUB_OPTS[k], v.sub, 'none');
    return {view: VD_VIEWS.includes(v.view) ? v.view : 'fast', grp, sub: sub === grp ? 'none' : sub, sort: ADM_SORTS.includes(v.sort) ? v.sort : 'new-desc'}; }
  const vdSame = (a, b) => ['view', 'grp', 'sub', 'sort'].every(x => a[x] === b[x]);
  /* نوشتن یک نما روی همین دستگاه */
  function vdPut(k, d){ admView = d.view; try{ localStorage.setItem(pjLs('admView'), d.view); }catch(e){} admGrpSet(k, d.grp); if(ADM_SUB_OPTS[k]) admSubSet(k, d.sub);
    ADM_SORT_K[k] = d.sort; try{ localStorage.setItem(pjLs('admSort3'), JSON.stringify(ADM_SORT_K)); }catch(e){} if(k === admCat) admSort = d.sort; }
  function vdPutTasks(v){ if(v.view === 'list' || v.view === 'card'){ taskView = v.view; try{ localStorage.setItem(pjLs('taskView'), v.view); }catch(e){} document.querySelectorAll('[data-tkview]').forEach(x => x.classList.toggle('on', x.dataset.tkview === taskView)); }
    if(v.win != null) try{ localStorage.setItem('tkWin', String(v.win)); }catch(e){} if(v.gt && typeof v.gt === 'object'){ ['src', 'zoom', 'grp', 'view'].forEach(x => { if(v.gt[x] != null) gt[x] = v.gt[x]; }); gtSave(); } }
  /* با هر بار آمدن فهرست‌ها از سرور: ذخیره‌ای که این دستگاه هنوز ندیده اعمال می‌شود */
  function vdLoad(lists){ const N = {}; ((lists && lists[VD_KIND]) || []).forEach(x => { const h = vdPj() + '/', m = String(x).startsWith(h) && /^([a-z]+)¦(\{.*\})$/s.exec(String(x).slice(h.length)); if(!m || !(m[1] === 'tasks' || ADM_GRP_OPTS[m[1]])) return;
      try{ const d = JSON.parse(m[2]); if(+d.ts > 0 && d.v && typeof d.v === 'object' && !(N[m[1]] && N[m[1]].ts >= d.ts)) N[m[1]] = d; }catch(e){} });
    /* فهرست کهنه‌ای که پیش از ذخیرهٔ همین دستگاه خوانده شده، ذخیرهٔ تازه‌تر را پس نمی‌زند */
    Object.keys(vdAll).forEach(k => { if(!N[k] || vdAll[k].ts > N[k].ts) N[k] = vdAll[k]; }); vdAll = N; vdLs('siteLogM.viewDef.v2', N);
    const L = Object.keys(N).filter(k => !(+vdAt[k] >= N[k].ts)).sort((a, b) => N[a].ts - N[b].ts); if(!L.length) return; let docs = false, tk = false;
    L.forEach(k => { if(k === 'tasks'){ vdPutTasks(N[k].v); tk = true; } else{ vdPut(k, vdBase(k)); docs = true; } vdAt[k] = N[k].ts; }); vdLs('siteLogM.viewDefAt.v2', vdAt);
    if(docs) ckT(() => { dvmPaint(); applyAdminFilters(); }); if(tk) ckT(() => { applyTaskFilters(); if(document.getElementById('taskGantt')) gtRender(); }); }
  async function vdSave(k){ if(!ckT(isAdminUser, false)) return; const tasks = k === 'tasks', d = tasks ? null : vdNow(k);
    if(!(await askConfirm('ذخیره برای همه', tasks ? 'نمای فعلی شما در فعالیت‌ها و برنامهٔ اجرا برای همهٔ افراد پروژه پیش‌فرض می‌شود. هر کس بعداً می‌تواند برای خودش عوضش کند.'
      : KIND_LABEL[k] + ': ' + dvmSay(k, d) + '. این نما برای همهٔ افراد پروژه پیش‌فرض می‌شود و هر کس بعداً می‌تواند برای خودش عوضش کند.', 'ذخیره برای همه'))) return;
    const o = {ts: Math.max(Date.now(), ((vdAll[k] || {}).ts || 0) + 1), by: activeUserName() || '', v: d || {view: taskView, win: ckT(() => localStorage.getItem('tkWin'), null), gt: {src: gt.src, zoom: gt.zoom, grp: gt.grp, view: gt.view === 'iss' ? 'all' : gt.view}}};
    try{ await recSave(VD_KIND, vdPj() + '/' + k, o); vdAll[k] = o; vdAt[k] = o.ts; vdLs('siteLogM.viewDef.v2', vdAll); vdLs('siteLogM.viewDefAt.v2', vdAt); ckT(clearNetCache); if(!tasks) dvmPaint(); shrToast('برای همه ذخیره شد'); }
    catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); } }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-vdsave]'); if(!b) return; e.preventDefault(); vdSave(b.dataset.vdsave); });

