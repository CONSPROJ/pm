  /* ====== باز کردن کارت طرف‌ها، و موانع مرتبط با کارفرما، مشاور یا مالک ======
     از دو جا: موانع گزارش روزانه که طرفشان این شخص است یا در متنشان به نام او
     (یا نقشش: «کارفرما»، «مشاور»…) اشاره شده، و موانع لیست فعالیت که گیر او ثبت شده‌اند.
     خود کارت‌ها در ctr-card.js و همسایه‌هایش‌اند. */
  /* موانع تکراری (همان متن، همان محل، روزهای پشت سر هم) یک ردیف می‌شوند: تعداد تکرار و اولین تاریخ */
  function issGroup(list, txt, dt, zn){
    const M = new Map(), out = [];
    (list || []).forEach(r => {
      const k = normName(String(txt(r) || '')).replace(/[\s.،,]+/g, '') + '|' + (zn ? normName(String(zn(r) || '')) : '');
      const d = String(dt(r) || '');
      let g = M.get(k);
      if(!g){ g = {r, n: 0, first: d, last: d}; M.set(k, g); out.push(g); }
      g.n++;
      if(d && (!g.first || dayKey(d) < dayKey(g.first))) g.first = d;
      if(d && (!g.last || dayKey(d) > dayKey(g.last))){ g.last = d; g.r = r; }
    });
    return out;
  }
  window.issGroup = issGroup;
  /* مانع تکراری: چند بار و «از کی تا کی» */
  const issSpan = g => { const a = toFa(faDate(g.first) || g.first || ''), b = toFa(faDate(g.last) || g.last || '');
    return (!a || a === b) ? (a ? 'در ' + a : '') : 'از ' + a + ' تا ' + b; };
  const issRepHtml = g => g.n > 1 ? ' · <b class="hri-rep">' + toFa(g.n) + ' بار · ' + esc(issSpan(g)) + '</b>' : '';
  window.issSpan = issSpan;
  const PTB_KW = {emp:['کارفرما'], cons:['مشاور', 'نظارت', 'ناظر'], own:['مالک', 'سرمایه‌گذار']};
  async function ptbFind(name){
    const t = ctrTypeOf(name) || 'ctr';
    const names = new Set([name]); try{ aliasesOf(name).forEach(a => names.add(a)); }catch(e){}
    try{ const c = ctrContactOf(name); if(c && c.cn) names.add(c.cn); }catch(e){}
    /* کلیدواژهٔ نقش («مشاور»، «نظارت»…) فقط وقتی همین یک طرفِ آن نوع هست؛ با چند مشاور در رشته‌های
       مختلف، موانع هر کدام فقط با رشتهٔ خودش («مشاور … الکتریکال») جدا می‌شود — پیش‌تر هر مشاوری موانع بقیه را هم می‌دید. */
    let roleKw = PTB_KW[t] || [];
    try{
      let same = 0; ctrContacts.forEach(c => { if(c && c.t === t) same++; });
      if(same > 1){ const dsc = String(ctrDiscOf(name) || '').trim();
        roleKw = dsc ? roleKw.map(k => k + '*' + dsc) : []; }
    }catch(e){}
    const kws = roleKw.concat(Array.from(names).map(n => String(n).replace(/^(آقای|خانم|مهندس|دکتر|شرکت)\s+/, '')).filter(n => n.length > 2));
    const from = normDate(faAddDays(toFa(todayShamsi()), -180)) || '';
    let iss = [];
    const inl = '(' + Array.from(names).map(n => '"' + String(n).replace(/["\\]/g, '') + '"').join(',') + ')';
    const ors = kws.slice(0, 6).map(k => 'text.ilike.*' + String(k).replace(/[(),]/g, '') + '*');
    const q = 'select=id,date_fa,text,zone,party,engineer&date_fa=gte.' + encodeURIComponent(from) + '&order=date_fa.desc&limit=200&or=' + encodeURIComponent('(party.in.' + inl + (ors.length ? ',' + ors.join(',') : '') + ')');
    try{ iss = await supaFetch('issues?' + q) || []; }catch(e){ iss = []; }
    const act = [];
    try{ await loadTaskBlockers(); }catch(e){}
    const kwN = kws.map(k => String(k).split('*').map(x => normName(x)).filter(Boolean)).filter(x => x.length);
    try{ tbCache.items.forEach(list => list.forEach(it => {
      const byCtr = it.ctr && Array.from(names).some(n => sameEntity(it.ctr, n));
      const tx = normName(it.text || ''), byTxt = kwN.some(ps => ps.every(k => tx.indexOf(k) !== -1));
      const byDs = it.kind === 'طراحی' && (t === 'emp' || t === 'cons') && window.pjDesignSide && window.pjDesignSide() === t;
      if(byCtr || byTxt || byDs) act.push(it); })); }catch(e){}
    act.sort((x, y) => (y.open - x.open) || String(dayKey(faDateOf(y.date) || '')).localeCompare(String(dayKey(faDateOf(x.date) || ''))));
    return {act, iss, issG: issGroup(iss, x => x.text, x => x.date_fa, x => x.zone)};
  }
  /* برای کارت کارفرما (js/contractors/emp-card.js). کارفرما یک طرف است با چند نفر: همهٔ «صاحب‌کار»ها کنار هم، بعد تیم کارفرما (پرونده‌ها و کاربرانِ سمت‌های کارفرما) */
  function ctEmpParts(){
    const own = [], team = [], seen = new Set();
    try{ ctrContacts.forEach(c => { if(!c || !c.name || c.t !== 'emp') return; const k = normName(c.name); if(seen.has(k)) return; seen.add(k);
      (c.em ? own : team).push({n: c.name, ro: c.ro || (c.em ? 'کارفرما' : 'تیم کارفرما'), sh: +c.sh || 0, sa: +c.sa || 0, sn: c.sn || '', file: true});
      (Array.isArray(c.r) ? c.r : []).forEach(x => { if(!x || !x.n) return; const k2 = normName(x.n); if(seen.has(k2)) return; seen.add(k2); team.push({n: x.n, ro: x.r || 'تیم کارفرما', p: x.p || ''}); }); }); }catch(e){}
    try{ (peopleRows || []).forEach(p => { if(!p || !p.name || p.active === false) return; const k = normName(p.name); if(seen.has(k)) return;
      let I = null; try{ I = ogPersonInfo(p.name); }catch(e){} if(!I || I.side !== 'emp') return; seen.add(k); team.push({n: p.name, ro: I.rl || 'تیم کارفرما', user: true}); }); }catch(e){}
    return {own, team};
  }
  document.addEventListener('click', e => {
    if(e.target.closest && e.target.closest('[data-admdl]')) return;
    const b = e.target.closest && e.target.closest('[data-ctpgo]'); if(!b) return;
    const [k, id] = b.dataset.ctpgo.split('¦');
    const m = document.getElementById('ctProfModal');
    if(m){ ckcNav(m); m.remove(); document.body.style.overflow = ''; document.body.classList.remove('ctp-open'); }
    /* سند در همان کارت شناور باز می‌شود؛ صفحهٔ زیر جابه‌جا نمی‌شود */
    const y0 = window.scrollY;
    try{ if(window.deckOpenAt && window.deckOpenAt(k, id)){ requestAnimationFrame(() => window.scrollTo(0, y0)); return; } }catch(err){}
    try{ gotoAdminItem(k, id); }catch(err){}
  });
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-rctile]'); if(!t) return;
    e.preventDefault();
    const w = t.closest('.rc-tw'); if(!w) return;
    /* دسکتاپ: فهرستِ باز در ستون باریک کارت می‌نشست و کل چیدمان خلاصه کشیده و به‌هم می‌ریخت؛
       حالا زیر همهٔ خلاصه در یک ردیف تمام‌عرض باز می‌شود */
    const scope = (window.matchMedia && matchMedia('(min-width:1180px)').matches && w.closest('.hr-pane')) || w;
    let host = w;
    if(scope !== w){ host = scope.querySelector(':scope > .rc-wide'); if(!host){ host = document.createElement('div'); host.className = 'rc-wide'; scope.appendChild(host); }
      w.querySelectorAll(':scope > [data-rcp]').forEach(p => host.appendChild(p)); }
    const k = t.dataset.rctile, pane = host.querySelector('[data-rcp="' + k + '"]'), show = pane && pane.hidden;
    host.querySelectorAll('[data-rcp]').forEach(p => { p.hidden = true; });
    w.querySelectorAll('[data-rctile]').forEach(b => b.classList.remove('on'));
    if(pane && show){ pane.hidden = false; t.classList.add('on'); if(host !== w) requestAnimationFrame(() => { try{ pane.scrollIntoView({block:'nearest'}); }catch(err){} }); }
  });
  /* زبانهٔ اسناد کارت پرونده — کاشی هر نوع سند فهرست «آخرین اسناد» را به همان نوع می‌برد؛ زدن دوباره همه */
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.cf-dpane [data-rctile^="d-"]'); if(!t) return;
    e.preventDefault(); e.stopPropagation();
    const pn = t.closest('.cf-dpane'), f = pn && pn.querySelector('.cf-feed'); if(!f) return;
    const k = t.dataset.rctile.slice(2), on = f.dataset.k !== k || !t.classList.contains('on');
    pn.querySelectorAll('[data-rctile]').forEach(b => b.classList.toggle('on', on && b.dataset.rctile === t.dataset.rctile));
    if(on) f.dataset.k = k; else delete f.dataset.k;
    const n = on ? f.querySelectorAll('.cff.k-' + k).length : f.querySelectorAll('.cff').length;
    let h = pn.querySelector('.cff-fl'); if(!h){ h = document.createElement('div'); h.className = 'cff-fl'; f.parentNode.insertBefore(h, f); }
    h.innerHTML = on ? '<span>فقط <b>' + esc((t.querySelector('u') || {}).textContent || '') + '</b> · ' + toFa(n) + ' سند</span><button type="button" data-cffclr="1">نمایش همه ' + icon('x') + '</button>' : ''; h.hidden = !on;
  }, true);
  /* کاشی سند در خلاصه ← زبانهٔ اسناد با همان فیلتر */
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.rc-docs [data-rctile^="d-"]'); if(!t) return; e.preventDefault(); e.stopPropagation();
    const sp = t.closest('.hr-split'), tab = sp && sp.querySelector('[data-hrtab="docs"]'); if(!tab) return; tab.click();
    setTimeout(() => { const m = sp.querySelector('.cf-dpane [data-rctile="' + t.dataset.rctile + '"]'); if(m && !m.classList.contains('on')) m.click(); const pn = sp.querySelector('.cf-dpane'); if(pn) try{ pn.scrollIntoView({block: 'start', behavior: 'smooth'}); }catch(er){} }, 60); }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cffclr]'); if(!b) return; e.stopPropagation(); const pn = b.closest('.cf-dpane'), on = pn && pn.querySelector('[data-rctile].on'); if(on) on.click(); }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-cffall]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const f = b.closest('.cf-feed'); if(f) f.classList.add('all');
  }, true);
  document.addEventListener('click', e => {
    const sw = e.target.closest && e.target.closest('[data-cwksw]');
    if(sw){ e.preventDefault(); const box = sw.closest('.cwk'), k = sw.dataset.cwksw;
      box.querySelectorAll('[data-cwksw]').forEach(b => b.classList.toggle('on', b === sw));
      box.querySelectorAll('[data-cwkp]').forEach(p => { p.hidden = p.dataset.cwkp !== k; }); return; }
    const ab = e.target.closest && e.target.closest('[data-cwiall]');
    if(ab){ e.preventDefault(); const L = ab.closest('.cwk-iss'); if(L) L.classList.add('all'); ab.remove(); }
  });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cdlall]'); if(!b) return; e.preventDefault(); const L = b.closest('.ctd-log'); if(L) L.classList.add('all'); b.remove(); });
  /* کارت هر طرف (js/contractors/ctr-card.js)؛ بی‌نام چیزی باز نمی‌شود */
  function openContractorProfile(name){
    const n = String(name == null ? '' : name).trim(); if(!n) return;
    ckT(() => window.sbRecent && window.sbRecent({t: 'c', n})); ckcOpen(n);
  }

  /* پشتیبان: اگر پرده‌ای به هر دلیل جا ماند، با Escape بسته می‌شود */
  document.addEventListener('keydown', e => {
    if(e.key !== 'Escape') return;
    const stuck = Array.from(document.querySelectorAll('.modal-bg'))
      .filter(el => !el.hidden && el.offsetParent !== null);
    if(!stuck.length) return;
    const top = stuck[stuck.length - 1];
    if(top.id && document.getElementById(top.id) && top.hasAttribute('hidden') === false
       && ['ctProfModal','digestModal'].indexOf(top.id) !== -1){
      top.remove();
      document.body.style.overflow = '';
      document.body.classList.remove('ctp-open');
    }
  });
