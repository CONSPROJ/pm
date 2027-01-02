  /* ====== قاب دسکتاپ (۱۱۸۰ پیکسل به بالا): ستون کناری و نوار بالا ======
     ستون باریک است: نشان و نام کوتاه هر بخش؛ زیربخش‌ها با ماوس یا کلید جهت در پنجرهٔ کنارش باز می‌شوند. نام پروژه در نوار بالاست.
     بخش باز کپسول روشنی دور نشان است و با عوض شدن بخش می‌لغزد.
     اصل زبانه‌ها همان #tabBar است (گوشی و تبلت خودش را می‌بینند): نام، نشان و پیدا بودن هر بخش از آن خوانده می‌شود، پس اجازه‌ها یک جا سنجیده می‌شوند.
     نوار بالا دو شکل دارد: «زبانه‌های بخش» و «امروز پروژه». چیدمان (شکل نوار، ترتیب، پنهان‌ها) در js/ui/frame-config.js.
     کلیدها: بخش اصلی home tasks docs view files qr ac · دسته g:کلید · زیربخش w: a: v: · کادر pins recent · خانهٔ نوار روز c:کلید */
  const frMQ = window.matchMedia ? window.matchMedia('(min-width:1180px)') : {matches: false, addEventListener(){}};
  const FR = {side: document.getElementById('frSide'), top: document.getElementById('frTop'), draft: null, tab: '', t: 0, fly: 0};
  const FR_TAB = {home: 'tabHome', tasks: 'tabTasks', docs: 'tabAdmin', view: 'tabView', files: 'tabFiles', qr: 'tabQr', ac: 'tabAc'};
  const FR_K = Object.keys(FR_TAB), FR_SUB = ['tasks', 'docs', 'view', 'files'];
  const FR_CELL = [['date', 'تاریخ و روز پروژه'], ['wx', 'هوای کارگاه'], ['men', 'نفرات حاضر'], ['late', 'کارهای عقب از موعد'], ['pg', 'پیشرفت فیزیکی']];

  /* ---- چیدمان: انتخاب خود شخص ← پیش‌فرض مدیر ← پیش‌فرض سامانه؛ هر تکه جدا ---- */
  const frMeKey = () => 'siteLogM.frame.' + nameKey(activeUserName() || '');
  const frJ = v => { try{ const o = typeof v === 'string' ? JSON.parse(v || 'null') : v; return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } };
  const frMine = () => { try{ return frJ(localStorage.getItem(frMeKey())); }catch(e){ return {}; } };
  const frDef = () => { try{ return frJ(window.pmRule('frame', '')); }catch(e){ return {}; } };
  const FR_BASE = {top: 'tabs', o: [], h: ['recent'], pins: []};
  function frCfg(){ if(FR.draft) return Object.assign({}, FR_BASE, FR.draft); const d = frDef(), m = frMine(), c = {}; Object.keys(FR_BASE).forEach(k => { c[k] = m[k] !== undefined ? m[k] : d[k] !== undefined ? d[k] : FR_BASE[k]; }); return c; }

  /* ---- بخش‌ها، دسته‌ها و زیربخش‌ها (فقط آنچه این شخص اجازه‌اش را دارد) ---- */
  function frSec(k){ const t = document.getElementById(FR_TAB[k]); if(!t || t.hidden || t.style.display === 'none') return null;
    return {k, t: ((t.querySelector('.lb') || {}).textContent || '').trim(), ic: (t.querySelector('.ic') || {}).innerHTML || ''}; }
  function frSecs(o){ const L = (o || []).filter(k => FR_K.includes(k) && k !== 'ac'); FR_K.forEach(k => { if(k !== 'ac' && !L.includes(k)) L.push(k); }); return L.map(frSec).filter(Boolean); }
  const frDocName = k => k === 'trn' ? 'ترنسمیتال' : k === 'archive' ? 'آرشیو' : (KIND_LABEL[k] || k);
  function frItem(id){ const p = id[0], k = id.slice(2);
    if(p === 'w'){ const x = wsMod(k); return x && wsOk(x) ? {k: id, t: x.t, ic: x.ic ? x.ic() : ''} : null; }
    if(p === 'a'){ const off = String(document.documentElement.dataset.dshide || '').split(' '); return off.includes(k) || !(ADM_ORDER.includes(k) || k === 'trn' || k === 'archive') ? null : {k: id, t: frDocName(k), ic: secI(k)}; }
    const b = document.querySelector('#viewKindCaps [data-kind="' + CSS.escape(k) + '"]'); return b && !b.hidden ? {k: id, t: (b.querySelector('b') || b).textContent.trim(), ic: secI('v:' + k)} : null; }
  /* دسته‌های یک بخش: [{k, t, L}]؛ دستهٔ بی‌نام یعنی فهرست ساده؛ all: آنچه در «چیدمان میز کار» پنهان است هم بیاید */
  function frTree(sec, all){
    if(sec === 'tasks'){ const L = wsAll().filter(x => x.k !== 'ctr'); return (all ? WS_GRP : wsGrpList()).map(g => ({k: 'g:' + g.k, t: g.t, ic: g.ic, L: L.filter(x => (WS_GOF[x.k] || 'etc') === g.k && (all || !wsItemOff(x.k))).sort(wsGofOrd).map(x => frItem('w:' + x.k))})).filter(g => g.L.length); }
    if(sec === 'docs'){ const K = ADM_ORDER.filter(k => k !== 'all' && k !== 'archive').concat(['trn', 'archive']); return [{k: '', t: '', L: K.map(k => frItem('a:' + k)).concat(frItem('w:cod')).filter(Boolean)}]; }
    if(sec === 'view'){ const used = new Set(), G = (window.VIEW_GROUPS || []).map(([k, t, ks]) => ({k: 'g:' + k, t, L: ks.map(x => { used.add(x); return frItem('v:' + x); }).filter(Boolean)}));
      const rest = Array.from(document.querySelectorAll('#viewKindCaps [data-kind]')).map(b => b.dataset.kind).filter(k => !used.has(k)).map(k => frItem('v:' + k)).filter(Boolean); if(rest.length) G.push({k: 'g:vetc', t: 'سایر گزارش‌ها', L: rest}); return G.filter(g => g.L.length); }
    if(sec === 'files') return [{k: '', t: '', L: flhGroups().map(g => ({k: 'files:' + g.tabs[0][0], t: g.t, ic: g.ic, g: g.k}))}];
    return []; }

  /* ---- الان کجای سامانه‌ایم: {sec، it: زیربخش باز، g: دسته‌اش} ---- */
  function frAt(){
    const cur = (document.getElementById('tabBar') || {dataset: {}}).dataset.cur || 'home', on = id => { const e = document.getElementById(id); return !!e && e.classList.contains('lnd-on'); };
    if(document.getElementById('orgM')) return {sec: 'org', it: ''};
    const md = window.mdkAt(); if(md) return md;
    const fp = document.querySelector('.modal-bg.fx-page:not([hidden])'); let wk = cur === 'write' ? 'crew' : cur === 'tasks' ? ws.cur || '' : '';
    if(fp && fp.dataset.wsk) wk = fp.dataset.wsk;
    else if(cur === 'tasks'){ const pm = document.getElementById('profileModal'), pt = pm && !pm.hidden && pm.classList.contains('pg-mode') ? String(pm.dataset.pgt || '').trim() : '', x = pt && WS_MODS.find(y => y.t === pt || y.t.includes(pt)); if(x) wk = x.k; }
    if(wk === 'ctr' || wk === 'sp') { const g = wk === 'ctr' && !hmbMob() ? flhGroups().find(x => x.k === window.flhAt()) : null; return {sec: frSec('files') ? 'files' : 'tasks', it: g ? 'files:' + g.tabs[0][0] : ''}; }
    if(wk === 'cod') return {sec: 'docs', it: 'w:cod', g: ''};
    if(wk){ let x = wsMod(wk); if(x && x.inside && wsOk(wsMod(x.inside) || {ok: () => false})) x = wsMod(x.inside); return {sec: 'tasks', it: 'w:' + (x ? x.k : wk), g: 'g:' + (WS_GOF[x ? x.k : wk] || 'etc')}; }
    if(cur === 'admin'){ const av = document.getElementById('adminView'), k = on('panelAdmin') || !av || av.classList.contains('adm-home') ? '' : av.dataset.cat || ''; return {sec: 'docs', it: k && k !== 'all' ? 'a:' + k : '', g: ''}; }
    if(cur === 'view'){ const b = document.querySelector('#viewKindCaps [data-kind].on'), k = on('panelView') || !b ? '' : b.dataset.kind, g = k && (window.VIEW_GROUPS || []).find(x => x[2].includes(k)); return {sec: 'view', it: k ? 'v:' + k : '', g: 'g:' + (g ? g[0] : 'vetc')}; }
    return {sec: cur === 'tasks' ? 'tasks' : 'home', it: ''}; }

  /* ---- رفتن ---- */
  function frGo(k){
    const i = k.indexOf(':'), p = i < 0 ? k : k.slice(0, i), v = i < 0 ? '' : k.slice(i + 1), click = id => { const e = document.getElementById(id); if(e) e.click(); };
    if(p === 'hub'){ ws.fg = v; wsPaint(); frMove('#wsList'); return; }
    if(p === 'vhub'){ window.lndGroup(v); frMove('#panelView > .lnd'); return; }
    ws.fg = ''; window.lndGroup(''); if(p === 'files') ctdState.tab = v || 'ov'; if(k === 'w:ctr' && !hmbMob()) ctdState.tab = 'ov';
    if(p === 'qr' || p === 'ac'){ click(FR_TAB[p]); return; }
    const pm = document.getElementById('profileModal'); if(pm) pm.dataset.pgAt = 0;   /* رفتنِ خواستهٔ کاربر: صفحهٔ تازه‌بازشدهٔ قبلی هم بی‌درنگ بسته شود */
    try{ if(k !== 'w:ib' && k !== 'w:trn') window.chtAway(); window.fxPageClose(); }catch(e){}
    if(p === 'w'){ window.lndOff(); if(v === 'ctr') click('tabFiles'); else { switchTab((wsMod(v) || {}).docs ? 'admin' : 'tasks'); window.wsSet(v); } }
    else if(p === 'a' || p === 'v'){ sbUse(k); window.lndOff(); switchTab(p === 'a' ? 'admin' : 'view'); if(p === 'a') admSetCat(v); else { const b = document.querySelector('#viewKindCaps [data-kind="' + CSS.escape(v) + '"]'); if(b) b.click(); } }
    else if(p === 'r'){ const x = sbJ(SB_REC, [])[+v]; if(!x) return; if(x.t === 'c') openContractorProfile(x.n); else if(!(window.deckOpenAt && window.deckOpenAt(x.k, x.id))) gotoAdminItem(x.k, x.id); return; }
    else{ click(FR_TAB[p]); if(p === 'tasks') window.wsSet(''); }
    try{ window.scrollTo({top: 0}); }catch(e){}
    frBuild(); }
  const frMove = q => { moIn(document.querySelector(q), 'next'); try{ window.scrollTo({top: 0}); }catch(e){} frBuild(); };

  /* ---- ستون کناری ---- */
  const frNum = (n, hot) => n ? '<em' + (hot ? ' class="hot"' : '') + '>' + toFa(n) + '</em>' : '';
  const frHint = (() => { let cov = null, at = 0; return id => { if(id[0] !== 'w') return null; if(!cov || Date.now() - at > 1500){ at = Date.now(); try{ cov = window.apvCovers ? window.apvCovers() : new Set(); }catch(e){ cov = new Set(); } }
    let h = null; try{ h = wsHint(id.slice(2)); }catch(e){} return h && h.n ? {n: h.n, hot: !!h.hot && !cov.has(id.slice(2))} : null; }; })();
  const frRow = (x, badge, cls) => '<button type="button" class="' + (cls || 'fr-r') + '" data-fr="' + esc(x.k) + '" title="' + esc(x.t) + '"><i>' + (x.ic || '') + '</i><span>' + esc(x.t) + '</span>' + (badge || '') + '</button>';
  function frHot(sec, hid){ let n = 0; frTree(sec).forEach(g => g.L.forEach(x => { const y = hid.has(x.k) ? null : frHint(x.k); if(y && y.hot) n += y.n; })); return n; }
  /* پنجرهٔ زیربخش‌های یک بخش: هر دسته یک ستون؛ بخش بی‌دسته یک فهرست */
  function frFlyHtml(sec){
    const at = frAt(), hid = new Set(frCfg().h || []), li = (x, i) => { const h = i == null ? frHint(x.k) : null; return '<div class="fr-iw"><button type="button" class="fr-i' + (at.it === x.k ? ' on" aria-current="page' : '') + '" data-fr="' + esc(x.k) + '" title="' + esc(x.t) + '"><i>' + (x.ic || '') + '</i><span>' + esc(x.t) + '</span>' + (h ? frNum(h.n, h.hot) : '') + '</button>' + (i == null && x.k[1] === ':' ? window.starBtn(x.k[0], x.k.slice(2), 'fr-st') : '') + '</div>'; };
    if(sec === 'rec') return '<section>' + frRecent().map(li).join('') + '</section>';
    return frTree(sec).map(g => { const L = g.L.filter(x => !hid.has(x.k) || at.it === x.k); return !L.length || (g.k && hid.has(g.k) && at.g !== g.k) ? '' : '<section>' + (g.t ? '<h6>' + esc(g.t) + '</h6>' : '') + L.map(x => li(x)).join('') + '</section>'; }).join(''); }
  const frRecent = () => sbJ(SB_REC, []).map((x, i) => ({k: 'r:' + i, t: x.t === 'c' ? x.n : x.l || '', ic: icon(x.t === 'c' ? 'user' : 'file')}));
  function frPins(cfg){
    const own = [].concat(...['w', 'a', 'v'].map(s => window.starList(s).map(k => s + ':' + k))); if(own.length) return ['ثابت‌های من', own];
    if(cfg.pins && cfg.pins.length) return ['ثابت‌ها', cfg.pins];
    const u = sbJ(SB_USE, {}), L = Object.keys(u).sort((a, b) => u[b] - u[a]).slice(0, 4); return ['پرکاربرد', L, 1]; }
  function frSideHtml(cfg, at){
    const hid = new Set(cfg.h || []), S = frSecs(cfg.o).filter(x => x.k === 'home' || !hid.has(x.k) || at.sec === x.k);
    let pj = {}; try{ pj = pjCur() || {}; }catch(e){} let ph = ''; try{ ph = window.pjPhaseLabel ? window.pjPhaseLabel() : ''; }catch(e){} let many = false; try{ many = pjMine().length > 1; }catch(e){}
    const ibx = !hid.has('w:ib') && ckT(() => wsOk(wsMod('ib')), false) ? frItem('w:ib') : null, ibh = ibx && frHint('w:ib'), main = S.map(x => '<div class="fr-n" data-frn="' + x.k + '">' + frRow(x, FR_SUB.includes(x.k) ? frNum(frHot(x.k, hid), true) : '') + '</div>').join('') + (ibx ? '<div class="fr-n" data-frn="ib">' + frRow(ibx, ibh ? frNum(ibh.n, true) : '') + '</div>' : '');
    /* ثابت‌ها فقط با انتخاب خود شخص یا مدیر؛ پرکاربردها در نوار بالای «خانه» می‌آید */
    const [pt, pk, auto] = hid.has('pins') ? ['', []] : frPins(cfg), P = auto ? [] : pk.filter(k => !(ibx && k === 'w:ib')).map(frItem).filter(Boolean).slice(0, 8);
    const pins = P.map(x => { const h = frHint(x.k); return frRow(x, h ? frNum(h.n, h.hot) : ''); }).join(''), rec = hid.has('recent') || !frRecent().length ? '' : '<div class="fr-n" data-frn="rec">' + frRow({k: '', t: 'اخیر', ic: icon('clock')}) + '</div>';
    const me = activeUserName() || '', ac = frSec('ac'), w = document.getElementById('tabWrite'), at0 = many ? 'data-pjsw="1" title="تعویض پروژه"' : 'data-pjopen="1" title="معرفی پروژه"';
    return {pj: '<button type="button" class="fr-pt" ' + at0 + '><span><b>' + esc(pj.name || 'سامانه پروژه') + '</b><small>' + esc(ph ? 'مرحلهٔ ' + ph : pj.status || '') + '</small></span>' + (many ? icon('caret-up-down') : '') + '</button>',
      hd: '<button type="button" class="fr-lg" ' + at0 + ' aria-label="' + esc(pj.name || 'سامانه پروژه') + '">' + pjCoverHtml(pj, 'fr-cv') + '</button>' + (window.tmSwHtml ? window.tmSwHtml() : '')
        + (w && !w.hidden ? '<button type="button" class="fr-add" data-frb="tabWrite" title="ثبت تازه" aria-label="ثبت تازه">' + icon('plus') + '</button>' : ''),
      nav: main, ex: pins + rec,
      ft: (ac && !hid.has('ac') ? frRow(ac) : '') + '<button type="button" class="fr-ib" data-frmenu="1" title="تنظیمات و ظاهر" aria-label="تنظیمات و ظاهر" aria-haspopup="true">' + icon('gear') + '</button><button type="button" class="fr-me" data-frb="whoChip" title="' + esc(me) + '" aria-label="پروفایل من">' + avatarHtml(me, 'sm', true) + '</button>'}; }
  const frPut = (el, h) => { if(!el || el.__h === h) return false; el.innerHTML = h; el.__h = h; return true; };
  /* بخش باز فقط یک کلاس است، نه بخشی از متن: ستون از نو ساخته نمی‌شود و لغزش کپسول نصفه نمی‌ماند */
  function frState(at){ const own = at.it && FR.side.querySelector('.fr-ns [data-fr="' + at.it + '"]'); FR.side.querySelectorAll('.fr-r').forEach(b => { const on = !!b.dataset.fr && (!own && b.dataset.fr === at.sec || b.dataset.fr === at.it); b.classList.toggle('on', on); if(on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    const mk = FR.side.querySelector('.fr-mk'), row = FR.side.querySelector('.fr-ns .fr-r.on'); mk.hidden = !row; if(!row) return;
    mk.style.transform = 'translateY(' + row.closest('.fr-n').offsetTop + 'px)'; if(!mk.__on){ mk.__on = 1; requestAnimationFrame(() => mk.classList.add('mv')); } }

  /* ---- نوار بالا ---- */
  function frTabs(cfg, at){
    const hid = new Set(cfg.h || []), see = (x, on) => on || !hid.has(x.k), lead = k => { const s = frSec(k); return s ? [{k, t: s.t, ic: s.ic, lead: 1}] : []; }, ALL = icon('squares-four');
    if(at.sec === 'org') return [{k: '', t: 'فضای تیم', ic: secI('team'), on: 1}];
    if(at.sec === 'tasks' && !at.it){ const fol = ws.tools && ws.tools.fol && ws.tools.fol.length && wsGrpList().find(g => g.k === 'fol');
      return [{k: 'hub:', t: 'همهٔ بخش‌ها', ic: ALL, on: !ws.fg}].concat((fol ? [{k: 'g:fol', t: fol.t}] : []).concat(frTree('tasks')).map(g => ({k: 'hub:' + g.k.slice(2), g: g.k, t: g.t, ic: secI(g.k), on: ws.fg === g.k.slice(2)})).filter(x => x.on || !hid.has(x.g))); }
    if(at.sec === 'tasks'){ const g = frTree('tasks').find(x => x.k === at.g), L = g ? g.L.slice() : []; if(!L.some(x => x.k === at.it)){ const x = frItem(at.it); if(x) L.push(x); }
      return lead('tasks').concat(L.map(x => ({k: x.k, t: x.t, ic: x.ic, on: x.k === at.it})).filter(x => see(x, x.on))); }
    if(at.sec === 'files') return [{k: 'files:ov', t: 'همهٔ پرونده‌ها', ic: ALL, on: !at.it}].concat(frTree('files')[0].L.map(x => ({k: x.k, t: x.t, ic: x.ic, on: x.k === at.it})).filter(x => see(x, x.on)));
    if(at.sec === 'docs') return [{k: 'docs', t: 'همهٔ اسناد', ic: ALL, on: !at.it}].concat(frTree('docs')[0].L.map(x => ({k: x.k, t: x.t, ic: x.ic, on: x.k === at.it})).filter(x => see(x, x.on)));
    if(at.sec === 'view' && !at.it){ const f = window.lndGroup(); return [{k: 'vhub:', t: 'همهٔ گزارش‌ها', ic: ALL, on: !f}].concat(frTree('view').map(g => ({k: 'vhub:' + g.k.slice(2), g: g.k, t: g.t, ic: secI(g.k), on: f === g.k.slice(2)})).filter(x => x.on || !hid.has(x.g))); }
    if(at.sec === 'view'){ const g = frTree('view').find(x => x.k === at.g); return lead('view').concat((g ? g.L : []).map(x => ({k: x.k, t: x.t, ic: x.ic, on: x.k === at.it})).filter(x => see(x, x.on))); }
    const s = frSec(at.sec) || frSec('home'); return [{k: at.sec, t: s ? s.t : '', ic: s ? s.ic : '', on: 1}].concat(at.sec === 'home' ? frPins(cfg)[1].map(frItem).filter(Boolean).slice(0, 5).map(x => ({k: x.k, t: x.t, ic: x.ic})) : []); }
  /* خانه‌های «امروز پروژه»: فقط دادهٔ واقعی؛ خانه‌ای که داده یا اجازه‌اش نیست نمی‌آید */
  function frCells(cfg){ const hid = new Set(cfg.h || []), out = [], G = window.hmG || {}, ok = f => { try{ return !!f(); }catch(e){ return false; } };
    const put = (k, ic, b, s, go, cls) => { if(!hid.has('c:' + k)) out.push('<button type="button" class="fr-c' + (cls ? ' ' + cls : '') + '" ' + go + '>' + ic + '<span><b>' + b + '</b><small>' + s + '</small></span></button>'); };
    const td = todayShamsi();
    try{ const p = pjCur() || {}, n = p.start ? daysSince(p.start) : null; put('date', icon('calendar-blank'), esc((faDateLong(td) || '').replace(/ [۰-۹]{4}$/, '')), n > 0 ? 'روز ' + toFa(n) + ' پروژه' : esc((window.pjPhaseLabel && window.pjPhaseLabel()) || p.status || 'امروز'), 'data-frc="date" title="' + (p.start ? 'شروع پروژه: ' + esc(toFa(p.start)) : 'تقویم کارها') + '"'); }catch(e){}
    try{ const c = wxCache(); if(c && c.daily){ const d = c.daily, w = wxWarn(d, 0), mn = Math.round(d.temperature_2m_min[0]), mx = Math.round(d.temperature_2m_max[0]), deg = n => (n < 0 ? 'منفی ' : '') + toFa(Math.abs(n)); put('wx', icon('cloud-sun'), deg(mn) + ' تا ' + deg(mx) + ' درجه', esc(w.length ? w[0] : WX_CODE(c.cur.weather_code)[0]), 'data-wxopen="1" title="وضع هوای کارگاه"', w.length ? 'bad' : ''); } }catch(e){}
    if(ok(G.site)) try{ const a = homeDays[td] && homeDayStats(homeDays[td]), y = yesterdayShamsi(), b = homeDays[y] && homeDayStats(homeDays[y]), s = a && a.tot ? a : b && b.tot ? b : null; if(s) put('men', icon('hard-hat'), toFa(s.tot) + ' نفر', s === a ? 'امروز در کارگاه' : 'دیروز در کارگاه', 'data-fr="v:hr" title="گزارش نیروی انسانی"'); }catch(e){}
    if(ok(G.tasks)) try{ if(tasksAll && tasksAll.length){ const n = frLate(); put('late', icon(n ? 'warning' : 'check-circle'), n ? toFa(n) + ' کار' : 'همه در موعد', n ? 'از موعد گذشته' : 'کارهای پروژه', 'data-fr="w:tasks" title="فعالیت‌ها"', n ? 'bad' : ''); } }catch(e){}
    if(ok(G.site) || ok(G.tasks)) try{ const v = window.pgAllPct(); if(v != null) put('pg', '<svg class="fr-rg" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14"/><circle class="v" cx="18" cy="18" r="14" pathLength="100" stroke-dasharray="' + v + ' 100"/></svg>', toFa(v) + '٪', 'پیشرفت فیزیکی', 'data-fr="v:pc" title="گزارش پیشرفت"'); }catch(e){}
    return out.join(''); }
  const frLate = () => { if(!frLate.at || Date.now() - frLate.at > 15000){ frLate.at = Date.now(); frLate.n = homeTaskStats().late; } return frLate.n; };
  /* دکمه‌های نوار، سایهٔ دکمه‌های اصلی‌اند: همان کلیک، همان عدد */
  const FR_B = [['spBtn', 'magnifying-glass', 'جست‌وجو (Ctrl+K)', ''], ['deckBtn', 'cards', 'کارت‌های فعالیت', 'deckCount', 1], ['ibBtn', 'envelope-simple', 'مدارک و مکاتبات', 'ibCount'], ['msgBtn', 'chats-circle', 'پیام‌ها', 'msgCount'], ['bellBtn', 'bell', 'اعلان‌ها', 'bellCount']];
  function frBtns(){ const n = id => { const e = id && document.getElementById(id); return e && !e.hidden ? e.textContent.trim() : ''; };
    return FR_B.map(([id, ic, t, c, soft]) => { const b = document.getElementById(id); if(!b || b.hidden) return ''; const v = n(c);
      return '<button type="button" class="fr-ib" data-frb="' + id + '" title="' + t + '" aria-label="' + t + (v ? '، ' + esc(v) : '') + '">' + icon(ic) + (v ? '<em' + (soft ? ' class="q"' : '') + '>' + esc(v) + '</em>' : '') + '</button>'; }).join(''); }
  function frTopPaint(cfg, at){
    const box = FR.top.querySelector('.fr-main'), day = cfg.top === 'day'; document.documentElement.classList.toggle('fr-tabbed', !day); frPut(FR.top.querySelector('.fr-acts'), frBtns());
    if(day){ if(frPut(box, '<div class="fr-day">' + frCells(cfg) + '</div>')) FR.tab = ''; try{ wxGet().then(() => { if(!FR.wx){ FR.wx = 1; frSoon(50); } }).catch(() => {}); }catch(e){} return; }
    const L = frTabs(cfg, at), sig = L.map(x => x.k).join('|'), same = FR.tab === sig;
    const ch = frPut(box, '<div class="fr-tabs' + (L.length < 2 ? ' one' : '') + '"><i class="fr-tmk" aria-hidden="true"></i>' + L.map(x => '<button type="button" class="fr-t' + (x.lead ? ' lead' : '') + '" data-fr="' + esc(x.k) + '" title="' + esc(x.t) + '"' + '>' + (x.ic || '') + (x.lead ? '' : '<span data-t="' + esc(x.t) + '">' + esc(x.t) + '</span>') + '</button>').join('') + '<button type="button" class="fr-t more" data-frmore="1" hidden><span>بیشتر</span>' + icon('caret-down') + '</button></div>');
    const T = box.querySelector('.fr-tabs'), B = Array.from(T.querySelectorAll('.fr-t[data-fr]')); B.forEach((b, i) => { const on = !!(L[i] && L[i].on); b.classList.toggle('on', on); if(on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if(ch || FR.w !== box.clientWidth){ FR.w = box.clientWidth; frFit(T, B, box.clientWidth); } else { const a = T.querySelector('.on'); if(a && a.hidden) frFit(T, B, box.clientWidth); }
    const mk = T.querySelector('.fr-tmk'), a = T.querySelector('.on'); mk.hidden = !a; if(a){ mk.style.width = a.offsetWidth + 'px'; mk.style.transform = 'translateX(' + a.offsetLeft + 'px)'; }
    if(!same || ch) requestAnimationFrame(() => mk.classList.add('mv')); FR.tab = sig; }
  /* زبانه‌هایی که جا نمی‌شوند زیر «بیشتر» می‌روند؛ زبانهٔ باز همیشه دیده می‌شود */
  function frFit(T, B, W){ const more = T.querySelector('.more'); B.forEach(b => { b.hidden = false; }); more.hidden = true; const w = B.map(b => b.offsetWidth), tot = w.reduce((a, x) => a + x, 0); if(tot <= W - 64) return;
    more.hidden = false; let left = W - 64 - more.offsetWidth; const on = B.findIndex(b => b.classList.contains('on')); if(on >= 0) left -= w[on]; let full = false; B.forEach((b, i) => { if(i === on) return; if(!full && w[i] <= left) left -= w[i]; else { full = true; b.hidden = true; } }); }

  /* ---- ساخت و به‌روز شدن ---- */
  function frBuild(){ clearTimeout(FR.t); FR.t = 0; if(!frMQ.matches || !FR.side || !activeUserName()) return; document.documentElement.classList.add('fr-on');
    let at, cfg; try{ cfg = frCfg(); at = frAt(); }catch(e){ console.warn(e); return; }
    if(cfg.top === 'day' && (ws.fg || window.lndGroup())){ ws.fg = ''; window.lndGroup(''); wsPaint(); }
    try{ const H = frSideHtml(cfg, at); frPut(FR.side.querySelector('.fr-hd'), H.hd); frPut(FR.top.querySelector('.fr-pj'), H.pj); frPut(FR.side.querySelector('.fr-ns'), H.nav); frPut(FR.side.querySelector('.fr-ex'), H.ex); frPut(FR.side.querySelector('.fr-ft'), H.ft); frState(at); }catch(e){ console.warn(e); }
    try{ frTopPaint(cfg, at); }catch(e){ console.warn(e); } }
  const frSoon = ms => { if(!FR.t) FR.t = setTimeout(frBuild, ms || 60); };
  window.frameBuild = frBuild;
  const frKeep = (k, v) => { try{ localStorage.setItem(k, v); }catch(e){} };

  /* ---- منوهای کوچک قاب (چرخ‌دنده، بیشتر) ---- */
  function frPop(btn, html, cls){ const was = document.getElementById('frPop'); if(was){ was.remove(); if(was.__b === btn) return null; }
    const p = document.createElement('div'); p.id = 'frPop'; p.className = 'fr fr-pop ' + (cls || ''); p.__b = btn; p.innerHTML = html; p.setAttribute('role', 'menu'); document.body.appendChild(p);
    const r = btn.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight, x = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)); p.style.left = x + 'px'; p.style.top = (r.bottom + h + 14 > innerHeight ? Math.max(10, r.top - h - 8) : r.bottom + 8) + 'px'; moIn(p, r.top > innerHeight / 2 ? 'up' : 'down'); return p; }
  const frUnpop = () => { clearTimeout(FR.fly); ['frPop', 'frFly'].forEach(id => { const p = document.getElementById(id); if(p) p.remove(); }); };
  /* زیربخش‌ها کنار ستون: با ماوس پس از مکثی کوتاه، با کلید جهت همان لحظه */
  function frFly(k, focus){ const r = FR.side.querySelector('.fr-n[data-frn="' + k + '"] > .fr-r'), was = document.getElementById('frFly'); if(was && was.dataset.k === k) return; frUnpop(); const h = r && frFlyHtml(k); if(!h) return;
    const p = document.createElement('div'); p.id = 'frFly'; p.className = 'fr fr-pop fr-fly'; p.dataset.k = k; p.innerHTML = h; p.style.setProperty('--n', Math.min(4, p.children.length, Math.ceil(p.querySelectorAll('.fr-iw, h6').length / 9))); p.setAttribute('role', 'group'); p.setAttribute('aria-label', r.title); document.body.appendChild(p);
    p.style.top = Math.max(10, Math.min(innerHeight - p.offsetHeight - 10, r.getBoundingClientRect().top - 8)) + 'px'; moIn(p, 'next'); if(focus) p.querySelector('.fr-i').focus();
    p.addEventListener('pointerenter', () => clearTimeout(FR.fly)); p.addEventListener('pointerleave', () => frLater('')); }
  const frLater = k => { clearTimeout(FR.fly); FR.fly = setTimeout(() => { if(k) frFly(k); else { const p = document.getElementById('frFly'); if(p) p.remove(); } }, !k ? 240 : document.getElementById('frFly') ? 90 : 260); };
  function frMenu(btn){ const hid = new Set(frCfg().h || []), S = frSecs([]).concat(frSec('ac') || []).filter(x => x.k !== 'home' && hid.has(x.k)), mini = document.documentElement.classList.contains('sb-mini');
    const it = (at, ic, t, k) => '<button type="button" role="menuitem" class="fr-pi" ' + at + '>' + icon(ic) + '<span>' + t + '</span>' + (k ? '<kbd dir="ltr">' + k + '</kbd>' : '') + '</button>';
    frPop(btn, '<div class="fr-th">' + window.thPickHtml() + '</div>' + it('data-frcfg="1"', 'sliders-horizontal', 'چیدمان نوارها') + it('data-frb="whoChip"', 'user', 'پروفایل و تنظیمات') + it('data-frb="langBtn"', 'globe', window.pmLang === 'en' ? 'فارسی' : 'English') + it('data-frmini="1"', 'sidebar-simple', mini ? 'نمایش نام بخش‌ها' : 'ستون بدون نام', 'Ctrl B') + it('data-frhelp="1"', 'info', 'راهنمای سامانه')
      + (S.length ? '<h6>بخش‌های پنهان</h6>' + S.map(x => frRow(x, '', 'fr-pi')).join('') : ''), 'mn'); }
  function frMini(on){ document.documentElement.classList.toggle('sb-mini', on); frKeep('siteLogM.sbMini', on ? '1' : '0'); setTimeout(() => { FR.w = -1; frBuild(); window.dispatchEvent(new Event('resize')); }, 340); }

  if(FR.side){
    try{ if(localStorage.getItem('siteLogM.sbMini') === '1') document.documentElement.classList.add('sb-mini'); }catch(e){}
    document.addEventListener('click', e => { const q = s => e.target.closest && e.target.closest(s); if(!q('.fr')){ frUnpop(); return; }
      const stop = () => { e.preventDefault(); e.stopPropagation(); }, b = q('[data-frb]'), mn = q('[data-frmenu]'), mo = q('[data-frmore]');
      if(mn){ stop(); frMenu(mn); return; }
      if(mo){ stop(); const H = Array.from(FR.top.querySelectorAll('.fr-t[data-fr][hidden]')); frPop(mo, H.map(x => '<button type="button" role="menuitem" class="fr-pi" data-fr="' + esc(x.dataset.fr) + '">' + ((x.querySelector('svg') || {}).outerHTML || '') + '<span>' + esc(x.title) + '</span></button>').join('')); return; }
      if(q('[data-thset], [data-star]')) return; frUnpop();
      if(b){ stop(); const t = document.getElementById(b.dataset.frb); if(t) t.click(); return; }
      if(q('[data-frcfg]')){ stop(); window.frameCfgOpen(); return; }
      if(q('[data-frmini]')){ stop(); frMini(!document.documentElement.classList.contains('sb-mini')); return; }
      if(q('[data-frhelp]')){ stop(); const l = document.querySelector('.app-head .brand-logo'); if(l) l.click(); return; }
      if(q('[data-frc]')){ stop(); if(frSec('tasks')) window.h3Dispatch({dataset: {hm: 'cal'}}); return; }
      const r = q('[data-fr]'); if(!r) return; stop(); const k = r.dataset.fr, n = r.closest('.fr-side .fr-n'); if(!k){ if(n) frFly(n.dataset.frn); return; }
      frGo(k); }, true);
    FR.side.addEventListener('pointerover', e => { if(e.pointerType !== 'mouse' || document.getElementById('frPop')) return; const n = e.target.closest('.fr-n'), k = n && n.dataset.frn; frLater(FR_SUB.includes(k) || k === 'rec' ? k : ''); });
    FR.side.addEventListener('pointerleave', () => frLater(''));
    document.addEventListener('keydown', e => { const fl = document.getElementById('frFly'), n = !fl && /^Arrow(Left|Right)$/.test(e.key) && e.target.closest && e.target.closest('.fr-side .fr-n');
      if(n){ e.preventDefault(); frFly(n.dataset.frn, 1); return; }
      if(fl && fl.contains(e.target) && /^Arrow(Up|Down)$/.test(e.key)){ e.preventDefault(); const L = Array.from(fl.querySelectorAll('.fr-i')), i = L.indexOf(document.activeElement); (L[i + (e.key === 'ArrowDown' ? 1 : -1)] || L[0]).focus(); return; }
      if(e.key === 'Escape'){ const b = fl && fl.contains(e.target) && FR.side.querySelector('[data-frn="' + fl.dataset.k + '"] > .fr-r'); frUnpop(); if(b) b.focus(); }
      if((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B' || e.key === 'ذ') && frMQ.matches){ e.preventDefault(); frMini(!document.documentElement.classList.contains('sb-mini')); } });
    /* هر چیزی که جای ما یا عددها را عوض کند */
    document.addEventListener('click', () => setTimeout(frSoon, 250), true); document.addEventListener('starchange', () => frSoon(10)); window.addEventListener('pm:navsync', () => frSoon(30));
    const ob = new MutationObserver(() => frSoon(40)); ob.observe(document.getElementById('tabBar'), {attributes: true, childList: true, subtree: true, attributeFilter: ['data-cur', 'hidden']});
    ['panelAdmin', 'panelView', 'panelTasks', 'adminView', 'wsBar', 'viewKindCaps'].forEach(id => { const el = document.getElementById(id); if(el) new MutationObserver(() => frSoon(60)).observe(el, {attributes: true, attributeFilter: ['class', 'data-cat', 'hidden']}); });
    const acts = document.querySelector('.hd-acts'); if(acts) new MutationObserver(() => frSoon(80)).observe(acts, {attributes: true, childList: true, characterData: true, subtree: true, attributeFilter: ['hidden']});
    window.addEventListener('resize', () => { FR.w = -1; frSoon(80); }); try{ frMQ.addEventListener('change', () => frSoon(20)); }catch(e){}
    try{ document.fonts.ready.then(() => { FR.w = -1; frSoon(20); }); }catch(e){}
    frBuild(); setTimeout(frBuild, 1200); uiSync(frBuild, 20000, {lazy: true});
  }
