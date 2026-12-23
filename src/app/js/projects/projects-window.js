  /* ====== پنجرهٔ پروژه‌ها ====== */
  const PJ_I = {
    bld:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20.5h16M6 20.5V5.5l7-2.5v17.5M13 8h5v12.5"/><path d="M9 8h1M9 11.5h1M9 15h1M15.5 11.5h0M15.5 15h0"/></svg>',
    go:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/></svg>',
    ppl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><path d="M15.5 5.6a3 3 0 010 5.8M17.5 14.4c1.6.6 2.6 2.1 3 4.6"/></svg>',
    mod:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><path d="M16.75 14v5.5M14 16.75h5.5"/></svg>',
    doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/></svg>',
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
    lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/></svg>',
    log:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 7l8 6 8-6"/></svg>',
    img:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/></svg>',
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  const pjSt = {v:'list', pid:'', step:1, draft:null, busy:false};
  function pjModal(){
    let bg = document.getElementById('pjModal');
    if(!bg){
      bg = document.createElement('div'); bg.id = 'pjModal'; bg.className = 'modal-bg pj-bg'; bg.hidden = true;
      bg.innerHTML = '<div class="pj-sh" role="dialog" aria-modal="true" aria-labelledby="pjTitle"><div class="pj-hd"><button type="button" class="pj-bk" data-pjv="list" aria-label="بازگشت" hidden>' + PJ_I.go.replace('M15 6l-6 6 6 6', 'M9 6l6 6-6 6') + '</button><b id="pjTitle">پروژه‌ها</b><button type="button" class="x pj-x" aria-label="بستن">' + PJ_I.x + '</button></div><div class="pj-bd" id="pjBody"></div></div>';
      document.body.appendChild(bg);
      bg.addEventListener('click', pjClick);
      bg.addEventListener('input', pjInput);
      bg.addEventListener('change', pjChange);
    }
    return bg;
  }
  function pjOpen(view, pid){
    const bg = pjModal(); pjSt.v = view || 'list'; pjSt.pid = pid || PJ.cur; pjSt.step = 1;
    bg.hidden = false; pjPaint();
    pjProbe().then(() => { if(!bg.hidden && pjSt.v === 'list') pjPaint(); });
  }
  window.pjOpen = pjOpen;
  /* «ساختمان‌ها و بلوک‌ها» تنها (از فضاها و واحدها یا کدینگ اسناد): همان فرم اطلاعات پروژه، فقط بخش بلوک‌ها */
  window.pjBlkMgr = function(){ pjOpen('info', PJ.cur); const bg = document.getElementById('pjModal'); if(!bg) return; bg.classList.add('pj-fblk');
    if(!bg.__fblkObs){ bg.__fblkObs = new MutationObserver(() => { if(bg.hidden || pjSt.v !== 'info') bg.classList.remove('pj-fblk'); if(bg.hidden) setTimeout(() => { try{ window.spRender && window.spRender(); }catch(e){} }, 120); }); bg.__fblkObs.observe(bg, {attributes: true, attributeFilter: ['hidden']}); }
    setTimeout(() => { const f = bg.querySelector('.pj-blks'); if(f) try{ f.scrollIntoView({block: 'start'}); }catch(e){} }, 60); };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-spblkmgr]'); if(!b) return; e.preventDefault(); e.stopPropagation(); window.pjBlkMgr(); }, true);
  window.pjCoverOf = (p, cls) => pjCoverHtml(p || pjCur(), cls || 'pi-cv');
  /* نام پروژه در سربرگ گوشی در عرض کم بریده می‌شود؛ نام کامل در title */
  try{ uiSync(() => { const t = document.querySelector('.app-head .brand-txt'); if(!t) return; let n = ''; try{ n = (pjCur() || {}).name || ''; }catch(e){} n = n || (t.textContent || '').trim(); if(t.title !== n) t.title = n; }, 2000); }catch(e){}
  /* چیپ پروژه در سربرگ صفحه‌ها (میز کار، اسناد، گزارش‌ها، خانهٔ دسکتاپ): عکس، نام، وضعیت، پیشرفت؛ با کلیک معرفی پروژه */
  window.pjChipHtml = () => {
    let pj = null, n = 0, pg = null; try{ pj = pjCur(); n = pjMine().length; }catch(e){} if(!pj) return '';
    try{ pg = window.pgAllPct ? window.pgAllPct() : null; }catch(e){}
    const sub = [pj.status || '', n > 1 ? toFa(n) + ' پروژه' : ''].filter(Boolean).join(' · ') || 'پروژهٔ فعال';
    return '<button type="button" class="pj-chip" data-pjopen="1" title="معرفی پروژه"><span class="pj-chc">' + pjCoverHtml(pj, 'pj-chv') + '</span><span class="pj-cht"><b>' + esc(pj.name || 'پروژه') + '</b><small>' + esc(sub) + '</small></span>'
      + (pg != null ? '<span class="pj-chg"><i style="width:' + pg + '%"></i></span><em>' + toFa(pg) + '٪</em>' : '')
      + '<span class="pj-chx">' + PJ_I.go.replace('M15 6l-6 6 6 6', 'M6 9l6 6 6-6') + '</span></button>';
  };
  const pjInit = n => esc((String(n || 'پ').trim().replace(/^(پروژه|پروژهٔ)\s+/, '').charAt(0)) || 'پ');
  function pjCoverHtml(p, cls){
    const im = (cls !== 'pi-cv' && p.logo) ? p.logo : ((p.images || [])[p.cover || 0] || p.logo);
    let a = null; try{ a = im ? attachList(im)[0] : null; }catch(e){}
    const ini = '<i>' + pjInit(p.name) + '</i>';
    if(a && a.src === 's3'){ const tk = (a.slot === 2 ? 2 : 1) + ':' + ((cls === 'pi-cv' || cls === 'pj4-cv') ? a.key : (a.thumb || a.key)), now = window.s3SrcNow ? window.s3SrcNow(tk) : '';
      /* نسخهٔ کوچک، و اگر نشانی‌اش در حافظه هست همان لحظه */
      return '<span class="' + cls + ' has">' + ini + (now ? '<img class="att-th" referrerpolicy="no-referrer" src="' + esc(now) + '" alt="">' : '<img class="att-th s3t" referrerpolicy="no-referrer" data-tk="' + esc(tk) + '" alt="">') + '</span>'; }
    if(a && a.url) return '<span class="' + cls + ' has">' + ini + '<img src="' + esc(a.url) + '" alt="" loading="lazy" onerror="this.remove()"></span>';
    return '<span class="' + cls + '"><i>' + pjInit(p.name) + '</i></span>';
  }
  function pjPaint(){
    const body = document.getElementById('pjBody'); if(!body) return;
    const T = {list:'پروژه‌ها', info:'اطلاعات پروژه', mem:'اعضا و دعوت', 'new':'پروژهٔ تازه'};
    document.getElementById('pjTitle').textContent = T[pjSt.v] || 'پروژه‌ها';
    const bk = document.querySelector('#pjModal .pj-bk'); if(bk) bk.hidden = pjSt.v === 'list';
    /* همان صفحه دوباره کشیده شد (افزودن بلوک، طبقه، تصویر…): جای اسکرول حفظ شود؛ صفحهٔ تازه از بالا */
    const same = body.dataset.pv === pjSt.v + '|' + pjSt.pid, sc = [body.scrollTop, (body.closest('.pj-sh') || {}).scrollTop || 0];
    body.innerHTML = pjSt.v === 'info' ? pjInfoHtml() : pjSt.v === 'mem' ? pjMemHtml() : pjSt.v === 'new' ? pjNewHtml() : pjListHtml();
    body.dataset.pv = pjSt.v + '|' + pjSt.pid;
    if(same){ body.scrollTop = sc[0]; const sh = body.closest('.pj-sh'); if(sh) sh.scrollTop = sc[1]; } else body.scrollTop = 0;
  }
  /* انتخاب سریع پروژه از کارت خانه */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-pjsw]');
    const old = document.querySelector('.pjsw-pop');
    if(!b){ if(old && !e.target.closest('.pjsw-pop')) old.remove(); return; }
    e.preventDefault(); e.stopPropagation();
    if(old){ old.remove(); return; }
    const pop = pjswBuild();
    const sec = b.closest('.pj4') || document.body; pop.removeAttribute('style'); sec.appendChild(pop);
    if(sec === document.body){ const r = b.getBoundingClientRect(), W = window.innerWidth;
      Object.assign(pop.style, {position:'fixed', zIndex:'95', insetInlineEnd:'auto', right:'auto', top:Math.min(r.bottom + 8, window.innerHeight - 200) + 'px',
        left:Math.max(8, Math.min(r.right - 300, W - 308)) + 'px', width:'300px'}); }
  }, true);
  /* فهرست عوض کردن پروژه یک بار ساخته و دوباره به کار می‌رود (عکس‌ها دوباره بار و رمزگشایی نمی‌شوند)؛ پیش از باز شدن هم در پس‌زمینه آماده می‌شود */
  const PSW = {sig: '', el: null};
  function pjswBuild(){
    const L = pjMine(), cur = PJ.cur, sig = cur + '|' + L.map(p => p.id + ':' + (p.name || '') + ':' + (p.status || '') + ':' + (p.city || '') + ':' + JSON.stringify([p.logo || '', p.cover || 0, (p.images || [])[p.cover || 0] || ''])).join('|');
    if(PSW.el && PSW.sig === sig) return PSW.el;
    const pop = document.createElement('div'); pop.className = 'pjsw-pop';
    pop.innerHTML = '<div class="pjsw-h"><b>انتخاب پروژه</b><small>' + toFa(L.length) + ' پروژه</small></div>'
      + L.map(p => '<button type="button" data-pjgo="' + esc(p.id) + '" class="' + (p.id === cur ? 'on' : '') + '">' + pjCoverHtml(p, 'pjsw-cv') + '<span><b>' + esc(p.name || 'پروژه') + '</b><small>' + esc([p.status, p.city].filter(Boolean).join(' · ')) + '</small></span>' + (p.id === cur ? '<i>✓</i>' : '') + '</button>').join('')
      + '<button type="button" class="pjsw-all" data-pjopen="1">همهٔ پروژه‌ها و تنظیمات</button>';
    pop.addEventListener('click', ev => { const g = ev.target.closest('[data-pjgo]');
      if(g){ ev.stopPropagation(); pop.remove(); if(g.dataset.pjgo !== PJ.cur) pjSwitch(g.dataset.pjgo); return; }
      if(ev.target.closest('[data-pjopen]')) setTimeout(() => pop.remove(), 0); });
    /* عکس‌های بی‌نشانی (s3t) را همین حالا در صف بگذار و آماده‌ها را از پیش رمزگشایی کن */
    pop.querySelectorAll('img').forEach(i => { try{ if(i.classList.contains('s3t') && window.s3ThumbWatch) window.s3ThumbWatch(i); else if(i.decode && i.getAttribute('src')) i.decode().catch(() => {}); }catch(e){} });
    PSW.sig = sig; PSW.el = pop; return pop;
  }
  setTimeout(() => { const run = () => { try{ if(pjMine().length > 1) pjswBuild(); }catch(e){} }; if(window.requestIdleCallback) requestIdleCallback(run, {timeout: 4000}); else run(); }, 2500);
  function pjListHtml(){
    const cur = pjCur(), mine = pjMine(), inv = pjInvites(), me = activeUserName();
    const facts = [cur.status, cur.city, cur.type].filter(Boolean).map(esc).join(' · ');
    const pr = Math.max(0, Math.min(100, parseFloat(toEn(String(cur.progress || ''))) || 0));
    let h = '<section class="pj-cur">' + pjCoverHtml(cur, 'pj-cv')
      + '<div class="pj-ct"><small>پروژهٔ فعلی</small><b>' + esc(cur.name || '') + '</b>' + (facts ? '<span>' + facts + '</span>' : '')
      + (pr ? '<span class="pj-pr" style="--p:' + pr + '"><i></i><u>' + toFa(Math.round(pr)) + '٪ پیشرفت</u></span>' : '') + '</div></section>'
      + '<div class="pj-acts">'
      + '<button type="button" data-pjrep="1">' + PJ_I.doc + '<span>معرفی پروژه</span></button>'
      + (pjCanEdit() ? '<button type="button" data-pjv="info" data-pid="' + esc(cur.id) + '">' + PJ_I.info + '<span>اطلاعات</span></button>'
        + '<button type="button" data-pjv="mem" data-pid="' + esc(cur.id) + '">' + PJ_I.ppl + '<span>اعضا</span></button>'
        + '<button type="button" data-pjmodopen="1">' + PJ_I.mod + '<span>بخش‌ها</span></button>' : '')
      + '</div>';
    if(inv.length) h += '<div class="pj-sh2">دعوت‌های شما</div><div class="pj-list">' + inv.map(m => { const p = PJ.all.get(m.pid);
      return '<div class="pj-row inv">' + pjCoverHtml(p, 'pj-av') + '<span class="pj-rx"><b>' + esc(p.name || '') + '</b><small>' + (m.role ? 'سمت: ' + esc(m.role) : 'دعوت به پروژه') + (m.by ? ' · از ' + esc(m.by) : '') + '</small></span>'
        + '<span class="pj-ib"><button type="button" class="pj-yes" data-pjacc="' + esc(m.pid) + '">پذیرش</button><button type="button" class="pj-no" data-pjrej="' + esc(m.pid) + '">رد</button></span></div>'; }).join('') + '</div>';
    h += '<div class="pj-sh2">پروژه‌های من<em>' + toFa(mine.length) + '</em></div><div class="pj-list">' + mine.map(p => {
      const m = pjMemOf(p.id, me), on = p.id === PJ.cur;
      const sub = [p.status, m && m.role ? 'سمت شما: ' + m.role : '', p.city].filter(Boolean).map(esc).join(' · ');
      return '<button type="button" class="pj-row' + (on ? ' on' : '') + '" data-pjgo="' + esc(p.id) + '">' + pjCoverHtml(p, 'pj-av') + '<span class="pj-rx"><b>' + esc(p.name || '') + '</b><small>' + (sub || 'پروژهٔ ساختمانی') + '</small></span>'
        + (on ? '<span class="pj-on">' + PJ_I.ok + 'فعلی</span>' : '<span class="pj-gt">ورود' + PJ_I.go + '</span>') + '</button>'
        + (!on && pjCanEdit() ? '<div class="pj-sub"><button type="button" data-pjv="info" data-pid="' + esc(p.id) + '">اطلاعات</button><button type="button" data-pjv="mem" data-pid="' + esc(p.id) + '">اعضا</button></div>' : '');
    }).join('') + '</div>';
    if(pjCanNew()) h += '<button type="button" class="pj-new" data-pjv="new">' + PJ_I.plus + '<span><b>پروژهٔ تازه</b><small>نوع پروژه، بخش‌های لازم و اطلاعات پایه را می‌پرسد</small></span></button>';
    if(pjCanNew() && PJ.col === false) h += '<div class="pj-note"><b>جداسازی داده‌های پروژه‌ها هنوز روشن نیست</b><span>برای کار هم‌زمان روی چند پروژه، فایل <code>project.sql</code> را یک بار در Supabase ← SQL Editor اجرا کنید. داده‌های فعلی در «' + esc(PJ.all.get('p1').name) + '» می‌مانند و هر پروژه فقط برای اعضایش دیده می‌شود.</span></div>';
    return h;
  }
  /* ---- فرم اطلاعات ---- */
  /* از طبقات و فضاها: تعداد طبقه، زیرزمین، واحد و تیپ‌ها */
  function pjAuto(){
    const F = BUILDING;
    const dn = F.filter(f => /^B\d+$/i.test(f.key)).length, up = F.filter(f => /^\d+$/.test(f.key)).length + (F.some(f => f.key === 'GF') ? 1 : 0);
    const units = F.reduce((t, f) => t + (f.units || []).length, 0);
    let types = ''; try{ const T = new Map(); sp.units.forEach(o => { const t = (o && (o.ty || o.tp)) || ''; if(t) T.set(t, (T.get(t) || 0) + 1); }); types = Array.from(T.entries()).sort((a, b) => b[1] - a[1]).map(([t, n]) => t + ' (' + toFa(n) + ')').join('، '); }catch(e){}
    return {up, dn, units, types};
  }
  /* هر فیلد عوامل پروژه فهرست مناسب خودش را دارد */
  const PJ_FL = {employer: 'emp', investor: 'own', consultant: 'cons', supervisor: 'cons', architect: 'cons', structEng: 'cons', mepEng: 'cons', contractor: 'ctr', facadeCo: 'ctr', elevCo: 'ctr', pm: 'usr', site: 'usr'};
  function pjFieldHtml(f, v){
    const val = v == null ? '' : String(v);
    /* خالی؟ مقدار خواندنی از طبقات و فضاها راهنمای خانه می‌شود */
    if(f.auto && !val){ let a = ''; try{ a = f.auto(); }catch(e){} if(a) f = Object.assign({}, f, {ph: 'خودکار از فضاها: ' + (typeof a === 'number' ? toFa(a) : a)}); }
    const id = 'pjf_' + f.k;
    let inp;
    if(f.multi){
      const L = pjArr(v);
      inp = '<div class="pj-tags" data-pjtags="' + f.k + '" data-pname="1">' + L.map(n => '<span class="pj-tag" data-v="' + esc(n) + '">' + (pjIsPerson(n) ? avatarHtml(n, 'xs', true) : '') + '<b>' + esc(n) + '</b><button type="button" data-pjtagrm="1" aria-label="برداشتن">×</button></span>').join('')
        + '<input type="text" class="pj-tagin" data-list="' + (PJ_FL[f.k] ? 'pjPN_' + PJ_FL[f.k] : 'pjPartyNames') + '" placeholder="' + (L.length ? 'نفر دیگر…' : 'نام را بنویسید یا از فهرست انتخاب کنید') + '" autocomplete="off"></div>';
      return '<label class="pj-fl w2"><span>' + f.t + (L.length > 1 ? ' <em class="pj-tn">' + toFa(L.length) + '</em>' : '') + '</span>' + inp + '</label>';
    }
    /* نوع پروژه و وضعیت فعلی: یک دکمهٔ جمع‌وجور (مثل فهرست کشویی) که پنل گروه‌بندی‌شده باز می‌کند؛ وضعیت با نوار مراحل طراحی ← اجرا ← تحویل */
    if(f.k === 'type' || f.k === 'status'){
      const G = f.k === 'type' ? PJ_TYPE_G.map(g => [g[0], '', g[1]]) : PJ_STATUS_G.map(g => [g[0] || 'سایر', g[1], g[2].map(x => [x[0], x[0]])]);
      const gi = G.findIndex(g => g[2].some(x => x[0] === val)), gk = f.k === 'status' ? (gi >= 0 ? G[gi][1] : (pjStPhase(val) ? (/^design/.test(pjStPhase(val)) ? 'design' : pjStPhase(val) === 'handover' ? 'handover' : 'build') : '')) : '';
      if(f.k === 'status' && pjSt.v === 'info' && !pjCanPhase()) return '<div class="pj-fl pj-pk"><span>' + f.t + '</span><div class="pj-pkb lk' + (gk ? ' st-' + gk : '') + '"><b>' + esc(val || 'تعیین نشده') + '</b>' + PJ_I.lock + '</div><small class="pj-lkn">مرحله را فقط مدیر پروژه عوض می‌کند</small></div>';
      const steps = f.k === 'status' ? '<span class="pj-stp">' + [['design', 'طراحی'], ['build', 'اجرا'], ['handover', 'تحویل']].map(([k, t], n, A) => { const cur = A.findIndex(a => a[0] === gk); return '<i class="' + (k === gk ? 'on st-' + k : cur > n ? 'done' : '') + '">' + t + '</i>'; }).join('') + '</span>' : '';
      return '<div class="pj-fl pj-pk pj-pk-' + f.k + '"><span>' + f.t + '</span><input type="hidden" data-pjf="' + f.k + '" value="' + esc(val) + '">'
        + '<button type="button" class="pj-pkb' + (gk ? ' st-' + gk : '') + '" data-pjpkb="1" aria-haspopup="listbox"><b>' + esc(val || 'انتخاب کنید') + '</b>' + (gi >= 0 && f.k === 'type' ? '<small>' + esc(G[gi][0]) + '</small>' : '') + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button>' + steps
        + '<div class="pj-pkp" hidden>' + G.map(g => '<div class="pj-pkr' + (g[1] ? ' st-' + g[1] : '') + '"><u>' + esc(g[0]) + '</u><div>' + g[2].map(x => '<button type="button" class="' + (x[0] === val ? 'on' : '') + '" data-pjpk="' + f.k + '" data-v="' + esc(x[0]) + '">' + esc(x[1]) + '</button>').join('') + '</div></div>').join('') + '</div></div>';
    }
    if(f.opt) inp = '<select id="' + id + '" data-pjf="' + f.k + '"><option value="">—</option>' + f.opt.concat(val && f.opt.indexOf(val) === -1 ? [val] : []).map(o => '<option' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>';
    else if(f.area) inp = '<textarea id="' + id + '" data-pjf="' + f.k + '" rows="3">' + esc(val) + '</textarea>';
    else inp = '<input id="' + id + '" type="text" data-pjf="' + f.k + '"' + (f.dl ? ' data-list="' + f.dl + '" autocomplete="off"' : '') + (f.date ? ' class="date-in" inputmode="none" autocomplete="off"' : '') + (f.num ? ' inputmode="decimal" dir="ltr"' : '') + ' value="' + esc(f.money && val ? toFa(Number(toEn(val)).toLocaleString('en')) : (f.num ? toFa(val) : val)) + '"' + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + '>';
    return '<label class="pj-fl' + (f.w === 2 ? ' w2' : '') + '"><span>' + f.t + (f.req ? ' <i>*</i>' : '') + '</span>' + inp + '</label>';
  }
  /* فهرست نام‌ها: رشتهٔ قدیمی («الف، ب») یا آرایه */
  /* همهٔ پروژه‌های یک طرف: از عوامل اطلاعات هر پروژه (کارفرما، مالک، مشاور، پیمانکار، …) و عضویت کاربران */
  window.pjOfParty = function(name){
    const nk = nameKey(name || ''); let alias = new Set([nk]); try{ (window.ctrNamesOf ? window.ctrNamesOf(name) : []).forEach(n => alias.add(nameKey(n))); }catch(e){}
    /* فقط نام یکسان یا املای ثبت‌شدهٔ همان طرف — شباهت تقریبی («محمودی» زیرمجموعهٔ «حسین محمودی») «محسن محمودی» را هم یکی می‌کرد */
    const same = v => alias.has(nameKey(v));
    const lab = {}; PJ_F.forEach(g => g.f.forEach(f => { if(f.multi) lab[f.k] = f.t; }));
    const out = [];
    PJ.all.forEach((p, id) => { const R = [];
      Object.keys(lab).forEach(k => { if(pjArr(p[k]).some(same)) R.push(lab[k]); });
      ((p.seed && p.seed.pty) || []).forEach(x => { if(x && x.n && same(x.n)) R.push(x.d || 'طرف پروژه'); });
      const m = PJ.mem.find(x => x.pid === id && same(x.name) && x.state !== PJ_ST_NO); if(m) R.push(m.role ? 'عضو: ' + m.role : 'عضو پروژه');
      if(R.length) out.push({id, p, roles: Array.from(new Set(R)), cur: id === PJ.cur}); });
    return out.sort((a, b) => (b.cur ? 1 : 0) - (a.cur ? 1 : 0) || String(a.p.name || '').localeCompare(String(b.p.name || ''), 'fa'));
  };
  window.pjOfPartyHtml = function(name){ try{
    const L = window.pjOfParty(name); if(!L.length) return '';
    return '<section class="ctg pjp"><div class="ctg-h"><b>پروژه‌های این طرف</b><em>' + toFa(L.length) + '</em></div><div class="pjp-l">'
      + L.map(x => '<button type="button" class="pjp-c' + (x.cur ? ' cur' : '') + '"' + (x.cur ? ' disabled' : ' data-pjpgo="' + esc(x.id) + '"') + '><span class="pjp-av" style="--h:' + (function(){ try{ return pjHue(x.id); }catch(e){ return 205; } })() + '">' + esc(String(x.p.name || '؟').trim().charAt(0)) + '</span>'
        + '<span class="pjp-t"><b>' + esc(x.p.name || 'پروژه') + (x.cur ? ' <i>همین پروژه</i>' : '') + '</b><small>' + esc([x.p.status, x.p.city].filter(Boolean).join(' · ')) + '</small><span class="pjp-r">' + x.roles.map(r => '<u>' + esc(r) + '</u>').join('') + '</span></span>'
        + (x.cur ? '' : '<em class="pjp-go">ورود ›</em>') + '</button>').join('') + '</div></section>';
  }catch(e){ return ''; } };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pjpgo]'); if(!b) return; e.preventDefault();
    try{ document.getElementById('ctProfModal') && document.getElementById('ctProfModal').remove(); }catch(er){} pjSwitch(b.dataset.pjpgo); });
  function pjArr(v){ if(Array.isArray(v)) return v.filter(Boolean); return String(v || '').split(/\s*[،,]\s*/).map(x => x.trim()).filter(Boolean); }
  window.pjArr = pjArr;
  function pjIsPerson(n){ try{ return listNames().some(x => nameKey(x) === nameKey(n)); }catch(e){ return false; } }
  /* نام شخص: اگر در سامانه (کاربران، پرونده‌ها، فهرست پیمانکاران) هست پذیرفته است؛
     نام تازه دست‌کم دو بخش (نام و نام خانوادگی) لازم دارد تا بعداً با هم‌نام‌ها قاطی نشود */
  function personNameIssue(n){
    n = String(n || '').trim(); if(!n) return 'خالی';
    const k = nameKey(n);
    try{ if(listNames().some(x => nameKey(x) === k)) return ''; }catch(e){}
    try{ if(ctrContactOf(n)) return ''; }catch(e){}
    try{ const dl = document.getElementById('contractorList'); if(dl && Array.from(dl.options).some(o => nameKey(o.value) === k)) return ''; }catch(e){}
    const words = n.replace(/[()«»"']/g, ' ').split(/[\s\u200c]+/).filter(w => w.length > 1);
    return words.length >= 2 ? '' : 'نام و نام خانوادگی';
  }
  window.personNameIssue = personNameIssue;
  /* افراد «اطلاعات پروژه» با نقش‌شان در نیروی انسانی */
  function pjPartyPeople(){
    const p = (typeof PJ !== 'undefined' && PJ.all.get(PJ.cur)) || {}, out = [], seen = new Set();
    [['employer', 'emp'], ['investor', 'own'], ['consultant', 'cons'], ['supervisor', 'cons'], ['contractor', 'ctr']].forEach(([k, t]) => pjArr(p[k]).forEach(n => { n = String(n).trim(); const nk = nameKey(n); if(!n || seen.has(nk)) return; seen.add(nk); out.push({n, t}); }));
    return out;
  }
  window.pjPartyPeople = pjPartyPeople;
  /* طراحی بر عهدهٔ کیست (اطلاعات پروژه): موانع «طراحی» روی کارت همان طرف می‌آید */
  window.pjDesignSide = () => { try{ const v = String((PJ.all.get(PJ.cur) || {}).designBy || ''); return v === 'کارفرما' ? 'emp' : v === 'مشاور طراح' ? 'cons' : v === 'تیم پروژه' ? 'pm' : ''; }catch(e){ return ''; } };
  /* فهرست پیشنهادی ساختن پروژهٔ تازه: فقط کاربران سامانه (مشترک بین پروژه‌ها)، نه پیمانکاران و طرف‌های پروژهٔ فعلی */
  function pjNewDL(){
    const seen = new Set(), out = [];
    try{ listNames().forEach(n => { n = String(n || '').trim(); if(!n || seen.has(nameKey(n))) return; seen.add(nameKey(n)); out.push('<option value="' + esc(n) + '" label="کاربر سامانه">'); }); }catch(e){}
    return '<datalist id="pjPartyNames">' + out.join('') + '</datalist><datalist id="pjCities">' + pjCitiesOf((typeof pjSt !== 'undefined' && pjSt.draft || {}).province || (PJ.all.get(PJ.cur) || {}).province || '').map(c => '<option value="' + c + '">').join('') + '</datalist>';
  }
  function pjPartyDL(){
    const seen = new Set(), out = [];
    const add = (n, lb) => { n = String(n || '').trim(); if(!n || seen.has(nameKey(n))) return; seen.add(nameKey(n)); out.push('<option value="' + esc(n) + '"' + (lb ? ' label="' + esc(lb) + '"' : '') + '>'); };
    /* فقط افراد و طرف‌های همان پروژه‌ای که ویرایش می‌شود: اگر پروژهٔ دیگری از این‌جا ویرایش شود، فهرست‌های پروژهٔ فعلی (که در حافظه است) نمی‌آیند */
    const pid = (typeof pjSt !== 'undefined' && pjSt.pid) || PJ.cur;
    if(pid === PJ.cur){
      try{ listNames().forEach(n => add(n, roleOf(n) || 'کاربر سامانه')); }catch(e){}
      try{ ctrContacts.forEach(o => { if(o && o.name) add(o.name, ({emp:'کارفرما', cons:'مشاور', own:'مالک'})[o.t] || 'پیمانکار'); }); }catch(e){}
      ['contractorList', 'contractPartyList'].forEach(id => { const dl = document.getElementById(id); if(dl) Array.from(dl.options).forEach(o => add(o.value, id === 'contractorList' ? 'پیمانکار' : 'طرف قرارداد')); });
    }else{
      PJ.mem.filter(m => m.pid === pid && m.state !== PJ_ST_NO).forEach(m => add(m.name, m.role || 'عضو پروژه'));
      const p0 = PJ.all.get(pid) || {}; ((p0.seed && p0.seed.pty) || []).forEach(x => x && add(x.n, x.d || 'طرف پروژه'));
    }
    /* فهرست هر نوع طرف: پرونده‌های همان نوع اول، بعد بقیه */
    const G = {emp: [], own: [], cons: [], ctr: [], usr: []};
    if(pid === PJ.cur){
      try{ listNames().forEach(n => G.usr.push([n, roleOf(n) || 'کاربر سامانه'])); }catch(e){}
      try{ ctrContacts.forEach(o => { if(!o || !o.name || ctrIsHidden(o.name)) return; const t = o.t || 'ctr';
          if(t === 'emp') G.emp.push([o.name, o.em ? 'کارفرما' : 'تیم کارفرما']); else if(t === 'own') G.own.push([o.name, 'مالک / سرمایه‌گذار']); else if(t === 'cons') G.cons.push([o.name, o.ro || 'مشاور / طراح']); else G.ctr.push([o.name, t === 'sup' ? 'تأمین‌کننده' : 'پیمانکار']);
          if(o.ow && t !== 'own') G.own.push([o.name, 'مالک هم هست']); }); }catch(e){}
      try{ (typeof sp !== 'undefined' ? sp.units : new Map()).forEach((u, k) => { if(u && u.own) spSplit(u.own).forEach(n => G.own.push([n, 'مالک واحد ' + toFa(k)])); }); }catch(e){}
      try{ const dl = document.getElementById('contractorList'); if(dl) Array.from(dl.options).forEach(o => G.ctr.push([o.value, 'پیمانکار'])); }catch(e){}
    }
    const dlOf = (id, L) => { const sn = new Set(); return '<datalist id="' + id + '">' + L.filter(([n]) => { const k = nameKey(n); if(!n || sn.has(k)) return false; sn.add(k); return true; }).map(([n, lb]) => '<option value="' + esc(n) + '" label="' + esc(lb) + '">').join('') + '</datalist>'; };
    const lists = dlOf('pjPN_emp', G.emp.concat(G.usr.filter(x => /کارفرما/.test(x[1])))) + dlOf('pjPN_own', G.own.concat(G.emp)) + dlOf('pjPN_cons', G.cons) + dlOf('pjPN_ctr', G.ctr) + dlOf('pjPN_usr', G.usr);
    return lists + '<datalist id="pjPartyNames">' + out.join('') + '</datalist><datalist id="pjCities">' + pjCitiesOf((typeof pjSt !== 'undefined' && pjSt.draft || {}).province || (PJ.all.get(PJ.cur) || {}).province || '').map(c => '<option value="' + c + '">').join('') + '</datalist>';
  }
