  /* ====== ستون کناری دسکتاپ: زیرفهرست هر بخش ======
     میز کار ← بخش‌های کاری، اسناد ← انواع سند، گزارش‌ها ← انواع گزارش؛ فقط زیرفهرستِ بخش باز گشوده است.
     روی تبلت و گوشی پنهان است (CSS). جابه‌جایی بین بخش‌ها بی برگشت به صفحهٔ میز کار. */
  (function(){
    const bar = document.getElementById('tabBar'); if(!bar) return;
    const mq = window.matchMedia ? window.matchMedia('(min-width:1180px)') : {matches: false, addEventListener(){}};
    const box = id => { let d = bar.querySelector('.sb-sub[data-for="' + id + '"]'); if(!d){ const t = document.getElementById(id); if(!t) return null; d = document.createElement('div'); d.className = 'sb-sub'; d.dataset.for = id; t.after(d); } return d; };
    const it = (attr, ic, t, n, hot, st) => '<div class="sb-itw"><button type="button" class="sb-it" ' + attr + '><i>' + (ic || '') + '</i><span>' + esc(t) + '</span>' + (n ? '<em' + (hot ? ' class="hot"' : '') + '>' + toFa(n) + '</em>' : '') + '</button>' + (st ? window.starBtn(st[0], st[1], 'sb-st') : '') + '</div>';
    /* گروه «ستاره‌دار» بالای هر زیرفهرست */
    const starGrp = rows => rows ? '<div class="sb-stg"><div class="sb-gh sb-sth">' + window.STAR_SVG + '<span>ستاره‌دار</span></div>' + rows + '</div>' : '';
    
    /* دسته‌های میز کار تاشو؛ پیش‌فرض بسته (جز دستهٔ بخشی که باز است)، و وضعیت هر دسته یادش می‌ماند */
    const SBG_K = 'siteLogM.sbGrp';
    const sbgGet = () => { try{ return JSON.parse(localStorage.getItem(SBG_K) || '{}') || {}; }catch(e){ return {}; } };
    const sbgSet = (k, on) => { try{ const o = sbgGet(); o[k] = on ? 1 : 0; localStorage.setItem(SBG_K, JSON.stringify(o)); }catch(e){} };
    const CHV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
    /* زیرفهرستی که یک بار باز شد (میز کار، اسناد، گزارش‌ها) با رفتن به بخش دیگر بسته نمی‌شود */
    const SBS_K = 'siteLogM.sbSubOpen';
    const sbsGet = () => { try{ return JSON.parse(localStorage.getItem(SBS_K) || '{}') || {}; }catch(e){ return {}; } };
    /* زیرفهرست هر بخش با زدن روی خود بخش باز و با زدن دوباره بسته می‌شود؛ همان حالت می‌ماند */
    const sbsHas = id => Object.prototype.hasOwnProperty.call(sbsGet(), id);
    const sbsOpen = id => !!sbsGet()[id];
    const sbsSet = (id, on) => { try{ const o = sbsGet(); o[id] = on ? 1 : 0; localStorage.setItem(SBS_K, JSON.stringify(o)); }catch(e){} };
    /* دکمهٔ فلشِ باز/بستهٔ زیرفهرست کنار «میز کار»، «اسناد» و «گزارش‌ها» */
    function sbExpPaint(){ ['tabTasks', 'tabAdmin', 'tabView'].forEach(id => { const t = document.getElementById(id); if(!t) return; const d = bar.querySelector('.sb-sub[data-for="' + id + '"]');
      let b = t.querySelector(':scope > .sb-exp'); if(!d || !d.__h){ if(b) b.hidden = true; return; }
      if(!b){ t.insertAdjacentHTML('beforeend', '<span class="sb-exp" role="button" tabindex="0" aria-label="باز و بسته کردن زیرفهرست"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></span>'); b = t.querySelector(':scope > .sb-exp'); }
      if(b.hidden) b.hidden = false; const on = d.classList.contains('open'); if(b.classList.contains('on') !== on) b.classList.toggle('on', on); if(b.getAttribute('aria-expanded') !== String(on)) b.setAttribute('aria-expanded', String(on)); }); }
    setTimeout(sbExpPaint, 1500); uiSync(() => { try{ if(mq.matches) sbExpPaint(); }catch(e){} }, 4000);
    function put(id, html, open){ const d = box(id); if(!d) return; if(d.__h !== html){ d.innerHTML = html; d.__h = html; } d.classList.toggle('open', !!open && !!html); }
    function build(){
      if(!mq.matches) return;
      const cur = bar.dataset.cur || '';
      /* میز کار */
      let h = '', L0 = [];
      const cov = window.apvCovers ? window.apvCovers() : new Set(), hint = k => { let h = null; try{ h = wsHint(k); }catch(e){} return h && h.hot && cov.has(k) ? Object.assign({}, h, {hot: false}) : h; };
      try{
        const L = WS_MODS.filter(x => wsOk(x) && x.k !== 'ctr' && !(x.inside && wsOk(wsMod(x.inside) || {ok: () => false}))), S = sbgGet(); let sbOne; L0 = L;
        let wk = ''; try{ wk = cur === 'tasks' ? (ws.cur || '') : ''; }catch(e){}
        const ag = wk ? (WS_GOF[wk] || 'etc') : '';
        (window.wsGrpListG ? window.wsGrpListG() : WS_GRP).forEach(g => { const G = L.filter(x => (WS_GOF[x.k] || 'etc') === g.k && !(window.wsItemOffG && window.wsItemOffG(x.k))).sort(wsGofOrd); if(!G.length) return;
          let hot = 0; const rows = G.map(x => { const hn = hint(x.k); if(hn && hn.hot) hot += +hn.n || 1;
            return it('data-sbws="' + x.k + '" style="--c:' + x.c + '"', x.ic ? x.ic() : '', x.t, hn && hn.n, hn && hn.hot, ['w', x.k]); }).join('');
          if(sbOne === undefined){ sbOne = (WS_GRP.find(x => S[x.k] === 1) || {}).k || (ag && S[ag] !== 0 ? ag : null); } const op = g.k === sbOne;
          h += '<div class="sb-grp' + (op ? ' open' : '') + '" data-sbg="' + g.k + '"><button type="button" class="sb-gh sb-ght" aria-expanded="' + op + '"><span>' + esc(g.t) + '</span>'
            + (hot ? '<em class="hot">' + toFa(hot) + '</em>' : '<u>' + toFa(G.length) + '</u>') + CHV + '</button><div class="sb-gl">' + rows + '</div></div>'; });
      }catch(e){}
      try{ const SW = window.starList('w').map(k => L0.find(x => x.k === k) || WS_MODS.find(x => x.k === k && x.inside && wsOk(x))).filter(Boolean);
        h = starGrp(SW.map(x => { const hn = hint(x.k); return it('data-sbws="' + x.k + '" style="--c:' + x.c + '"', x.ic ? x.ic() : '', x.t, hn && hn.n, hn && hn.hot, ['w', x.k]); }).join('')) + h; }catch(e){}
      put('tabTasks', h, (sbsHas('tabTasks') ? sbsOpen('tabTasks') : false));
      /* اسناد و گزارش‌ها هم مثل میز کار: دسته‌های تاشو */
      const S2 = sbgGet();
      const sgrp = (key, t, rows, act) => { if(!rows) return ''; const op = S2[key] != null ? !!S2[key] : !!act;
        return '<div class="sb-grp' + (op ? ' open' : '') + '" data-sbg="' + key + '"><button type="button" class="sb-gh sb-ght" aria-expanded="' + op + '"><span>' + esc(t) + '</span><u>' + toFa((rows.match(/class="sb-it/g) || []).length) + '</u>' + CHV + '</button><div class="sb-gl">' + rows + '</div></div>'; };
      /* اسناد */
      let a = '';
      try{
        let ak = ''; try{ const av = document.getElementById('adminView'); ak = (av && av.dataset.cat) || ''; }catch(e){}
        const ai = k => k === 'trn'
          ? it('data-sbadm="trn" class="c-trn"', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></svg>', 'ترنسمیتال', 0, false, ['a', 'trn'])
          : k === 'archive'
          ? it('data-sbadm="archive"', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9.5a1.5 1.5 0 001.5 1.5h11a1.5 1.5 0 001.5-1.5V9M10 13h4"/></svg>', 'آرشیو', 0, false, ['a', 'archive'])
          : (ADM_ORDER.indexOf(k) !== -1 ? it('data-sbadm="' + k + '" class="c-' + k + '"', (ADM_SEC_ICON && ADM_SEC_ICON[k]) || '', KIND_LABEL[k] || k, 0, false, ['a', k]) : '');
        a = ADM_ORDER.filter(k => k !== 'all').map(ai).join('') + ai('trn') + (ADM_ORDER.indexOf('archive') === -1 ? ai('archive') : ''); void ak;
        a = starGrp(window.starList('a').filter(k => k !== 'all' && (ADM_ORDER.indexOf(k) !== -1 || k === 'archive' || k === 'trn')).map(ai).join('')) + a;
      }catch(e){ a = ''; }
      put('tabAdmin', a, (sbsHas('tabAdmin') ? sbsOpen('tabAdmin') : false));
      /* گزارش‌ها */
      let v = '';
      try{
        const vb = document.querySelector('#viewKindCaps [data-kind].on'), vk = vb ? vb.dataset.kind : '';
        const R = {}; Array.from(document.querySelectorAll('#viewKindCaps [data-kind]')).filter(b => !b.hidden).forEach(b => {
          const t = (b.querySelector('b') || b).textContent.trim(), ic = b.querySelector('svg'); R[b.dataset.kind] = it('data-sbview="' + b.dataset.kind + '"', ic ? ic.outerHTML : '', t, 0, false, ['v', b.dataset.kind]); });
        /* گزارش‌ها در سه دستهٔ تاشو (فهرست بلند بود و پای ستون را می‌پوشاند) */
        const VG = window.VIEW_GROUPS;
        const used = new Set(); v = starGrp(window.starList('v').filter(k => R[k]).map(k => R[k]).join('')) + VG.map(([gk, gt, ks]) => { const rows = ks.filter(k => R[k]).map(k => { used.add(k); return R[k]; }).join(''); return sgrp(gk, gt, rows, ks.indexOf(vk) !== -1); }).join('')
          + Object.keys(R).filter(k => !used.has(k)).map(k => R[k]).join(''); void vk;
      }catch(e){ v = ''; }
      put('tabView', v, (sbsHas('tabView') ? sbsOpen('tabView') : false));
      /* جای چسبیدن «ثبت تازه» و جست‌وجو زیر سربرگ ستون */
      try{ const nb = bar.querySelector('#navBrand'), ta = bar.querySelector('.tab-add'); if(nb && ta){ const t1 = nb.offsetHeight - 16 + 6; bar.style.setProperty('--sbT1', t1 + 'px'); bar.style.setProperty('--sbT2', (t1 + ta.offsetHeight + 10) + 'px'); } }catch(e){}
      mark();
    }
    /* کدام زیرمورد الان باز است */
    function mark(){
      const cur = bar.dataset.cur || '';
      let wk = ''; try{ wk = ws.cur || ''; }catch(e){} try{ const fp = document.querySelector('.modal-bg.fx-page'); if(fp && cur === 'tasks' && fp.dataset.wsk) wk = fp.dataset.wsk; }catch(e){}
      let ak = ''; try{ const av = document.getElementById('adminView'); ak = av && av.classList.contains('adm-home') ? '' : (av && av.dataset.cat) || admCat || ''; }catch(e){}
      const vb = document.querySelector('#viewKindCaps [data-kind].on, #viewKindCaps [data-kind][aria-selected="true"]'), vk = vb ? vb.dataset.kind : '';
      /* بخشی که به‌شکل صفحهٔ کامل باز شده (مثل مرخصی) */
      const pm = document.getElementById('profileModal');
      if(pm && !pm.hidden && pm.classList.contains('pg-mode')){ const pt = String(pm.dataset.pgt || '').trim(); const hit = WS_MODS.find(x => pt && (x.t === pt || x.t.indexOf(pt) !== -1)); if(hit) wk = hit.k; }
      /* موردی که همین الان زده شد، تا بخشش واقعاً عوض شود برجسته می‌ماند */
      const pd = bar.__pend && bar.__pend.until > Date.now() ? bar.__pend.k : '';
      if(pd && (pd === wk || pd === ak || pd === vk)) bar.__pend = null;
      const pick = (b, k, ok) => b.classList.toggle('on', pd ? k === pd : ok);
      bar.querySelectorAll('[data-sbws]').forEach(b => pick(b, b.dataset.sbws, cur === 'tasks' && b.dataset.sbws === wk));
      bar.querySelectorAll('[data-sbadm]').forEach(b => pick(b, b.dataset.sbadm, cur === 'admin' && b.dataset.sbadm === ak));
      bar.querySelectorAll('[data-sbview]').forEach(b => pick(b, b.dataset.sbview, cur === 'view' && b.dataset.sbview === vk));
      /* مسیر صفحه در سربرگ: «میز کار › فعالیت‌ها»، «اسناد › قراردادها»، «گزارش‌ها › مالی» */
      try{ const ph = document.getElementById('pageTitle'); if(ph){
        let sub = '';
        if(cur === 'tasks' && wk){ const m = WS_MODS.find(x => x.k === wk); sub = m ? m.t : ''; }
        /* روی صفحهٔ آغاز اسناد/گزارش‌ها هنوز دسته‌ای انتخاب نشده؛ مسیر خالی */
        else if(cur === 'admin' && ak && ak !== 'all' && !(document.getElementById('panelAdmin') || {classList: {contains: () => false}}).classList.contains('lnd-on')){ sub = ak === 'archive' ? 'آرشیو' : ak === 'trn' ? 'ترنسمیتال' : (KIND_LABEL[ak] || ''); }
        else if(cur === 'view' && vb && !(document.getElementById('panelView') || {classList: {contains: () => false}}).classList.contains('lnd-on')){ const t0 = vb.querySelector('b'); sub = (t0 || vb).textContent.trim(); }
        let cr = ph.querySelector('.pt-crumb'); if(!cr){ cr = document.createElement('span'); cr.className = 'pt-crumb'; ph.querySelector('.pt-tx').after(cr); }
        if(cr.__t !== sub){ cr.__t = sub; cr.innerHTML = sub ? '<i aria-hidden="true">‹</i><b>' + esc(sub) + '</b>' : ''; }
        ph.classList.toggle('has-crumb', !!sub); } }catch(e){}
    }
    let t = 0; const soon = (ms) => { clearTimeout(t); t = setTimeout(build, ms || 60); };
    document.addEventListener('starchange', () => soon(10));
    /* واکنش فوری: زیرمنوی بخش همان لحظهٔ کلیک باز می‌شود و زیرمورد همان لحظه برجسته (بازسازی کامل بعداً، بی‌صدا) */
    bar.addEventListener('click', e => {
      const gt = e.target.closest && e.target.closest('.sb-ght');
      if(gt){ e.preventDefault(); e.stopPropagation(); const g = gt.closest('.sb-grp'), on = !g.classList.contains('open'); g.classList.toggle('open', on); gt.setAttribute('aria-expanded', on); sbgSet(g.dataset.sbg, on);
        /* آکاردئون: باز شدن یک دسته بقیهٔ دسته‌های همان فهرست را می‌بندد */
        if(on){ const box0 = g.parentElement; if(box0) Array.from(box0.querySelectorAll(':scope > .sb-grp')).forEach(o => { if(o === g) return; o.classList.remove('open'); const b = o.querySelector('.sb-ght'); if(b) b.setAttribute('aria-expanded', 'false'); sbgSet(o.dataset.sbg, false); }); }
        const d = g.closest('.sb-sub'); if(d) d.__h = d.innerHTML; return; }
    }, true);
    bar.addEventListener('click', e => {
      if(!mq.matches) return;
      const t = e.target.closest && e.target.closest('.tab[id]');
      if(t && !t.classList.contains('tab-add')){
        /* زدن خودِ «میز کار/اسناد/گزارش‌ها» فقط بخش را باز می‌کند؛ زیرفهرست فقط با دکمهٔ فلش کنارش باز و بسته می‌شود */
        const ex = e.target.closest('.sb-exp');
        if(ex) { e.preventDefault(); e.stopPropagation(); }
        if(ex && (t.id === 'tabTasks' || t.id === 'tabAdmin' || t.id === 'tabView')){ const d0 = bar.querySelector('.sb-sub[data-for="' + t.id + '"]'); const on = !(d0 && d0.classList.contains('open')); sbsSet(t.id, on);
          /* یک زیرفهرست باز در هر لحظه: باز شدن میز کار، اسناد یا گزارش‌ها بقیه را می‌بندد */
          if(on) ['tabTasks', 'tabAdmin', 'tabView'].forEach(x => { if(x !== t.id) sbsSet(x, 0); }); }
        bar.querySelectorAll('.sb-sub').forEach(x => x.classList.toggle('open', !!x.__h && sbsOpen(x.dataset.for))); sbExpPaint(); if(ex) return; }
      const si = e.target.closest && e.target.closest('.sb-it');
      if(si){ bar.querySelectorAll('.sb-it.on').forEach(x => { if(x !== si) x.classList.remove('on'); }); si.classList.add('on'); bar.__pend = {k: si.dataset.sbws || si.dataset.sbadm || si.dataset.sbview, until: Date.now() + 1500}; }
    }, true);
    bar.addEventListener('click', e => {
      const w = e.target.closest('[data-sbws]'), d = e.target.closest('[data-sbadm]'), r = e.target.closest('[data-sbview]');
      if(!w && !d && !r) return;
      e.preventDefault(); e.stopPropagation();
      try{
        if(w){ switchTab('tasks'); window.wsSet(w.dataset.sbws); }
        else if(d){ const k = d.dataset.sbadm; switchTab('admin'); setTimeout(() => { try{ window.admSetCat ? window.admSetCat(k) : admSetCat(k); }catch(er){} soon(30); }, 60); }
        else if(r){ switchTab('view'); setTimeout(() => { const b = document.querySelector('#viewKindCaps [data-kind="' + r.dataset.sbview + '"]'); if(b) b.click(); soon(30); }, 60); }
      }catch(er){}
      try{ window.scrollTo({top: 0}); }catch(er){}
      soon(80);
    }, true);
    /* «میز کار» در نوار کناری همیشه صفحهٔ خود میز کار را باز می‌کند، نه آخرین بخشی که باز بوده */
    bar.addEventListener('click', e => { if(!mq.matches || !(e.target.closest && e.target.closest('#tabTasks'))) return; setTimeout(() => { try{ window.wsSet(''); window.scrollTo({top: 0}); }catch(er){} soon(30); }, 0); });
    new MutationObserver(() => { clearTimeout(t); build(); }).observe(bar, {attributes: true, attributeFilter: ['data-cur']});
    document.addEventListener('click', () => soon(250), true); window.addEventListener('pm:navsync', () => soon(30));
    try{ mq.addEventListener('change', () => soon(20)); }catch(e){}
    /* ستون کناری همان لحظهٔ اول کامل ساخته می‌شود */
    try{ build(); try{ sbExpPaint(); }catch(e){} }catch(e){} setTimeout(() => { try{ build(); sbExpPaint(); }catch(e){} }, 0);
    setTimeout(build, 1200); uiSync(() => { if(mq.matches) build(); }, 60000, {lazy: true});
    window.sbBuild = build;
    /* باز شدن بخش از جای دیگر (خانه، جست‌وجو، پیوند) هم برجستگی ستون کناری را درست می‌کند */
    ['wsSet', 'admSetCat'].forEach(fn => { const f0 = window[fn]; if(typeof f0 !== 'function' || f0.__sb) return;
      const f1 = function(){ const r = f0.apply(this, arguments); soon(60); return r; }; f1.__sb = 1; window[fn] = f1; });
    document.addEventListener('click', e => { if(e.target.closest && e.target.closest('#viewKindCaps [data-kind]')) soon(60); }, true);
    ['adminView', 'panelTasks', 'wsBar', 'viewKindCaps'].forEach(id => { const el = document.getElementById(id); if(el) new MutationObserver(() => { if(mq.matches) soon(120); }).observe(el, {attributes: true, childList: true}); });
  })();
  /* نام پروژه در ستون کناری، و لوگوی آن همان راهنمای سامانه را باز می‌کند */
  (function(){
    const bp = document.getElementById('brandProject'), np = document.getElementById('navProject');
    const sync = () => { if(np && bp) np.textContent = bp.textContent; };
    sync();
    try{ if(bp) new MutationObserver(sync).observe(bp, {childList:true, characterData:true, subtree:true}); }catch(e){}
    const nb = document.getElementById('navBrand');
    const go = () => { const l = document.querySelector('.app-head .brand-logo'); if(l) l.click(); };
    if(nb){ nb.addEventListener('click', go); nb.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } }); }
  })();
  /* هر تغییر داده‌ای که کارت‌ها را به‌روز می‌کند، خانه را هم (اگر دیده می‌شود) */
  setInterval(() => { if(homeVisible() && !document.hidden) homeRefresh(); }, 120000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden && homeVisible()) homeRefresh(); });
  setTimeout(() => { if(homeVisible()) homeRefresh(true); }, 0);

  /* ====== رقم فارسی هنگام تایپ ======
     صفحه‌کلید لاتین «123» می‌نویسد؛ در همهٔ کادرهای متنی همان لحظه «۱۲۳» می‌شود
     (محاسبه‌ها همه با toEn انجام می‌شوند). تلفن، ایمیل، پیوند، رمز و کادرهای
     چپ‌به‌راستِ کد (مثل شمارهٔ مدرک لاتین) دست نمی‌خورند. */
  document.addEventListener('input', e => {
    const t = e.target;
    if(!t || e.isComposing) return;
    const isTxt = t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && /^(text|search)$/i.test(t.type || 'text'));
    if(!isTxt || t.readOnly) return;
    if(t.matches('[dir="ltr"], [data-latin], [inputmode="tel"], [inputmode="email"], [inputmode="url"], [autocomplete="username"], [autocomplete$="password"], [id*="Pass"], [id*="pass"], .u-pass, .no-fa')) return;
    const v = t.value;
    if(!/[0-9]/.test(v)) return;
    const a = t.selectionStart, b = t.selectionEnd;
    t.value = v.replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
    try{ if(a != null) t.setSelectionRange(a, b); }catch(err){}
  }, true);

