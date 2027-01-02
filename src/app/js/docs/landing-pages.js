  /* دسته‌های اسناد: [کلید، عنوان، بخش‌ها]؛ بخش‌های هر دسته، رنگ و نشانش در CATS (js/ui/icons.js) */
  const DS_G = [['dfin', 'قرارداد و مالی'], ['dlet', 'مکاتبات و جلسات'], ['dtec', 'فنی و طراحی'], ['darc', 'آرشیو و سایر']].map(([k, t]) => [k, t, catKeys(k)]);
  /* ====== صفحهٔ آغاز «اسناد» و «گزارش‌ها» (دسکتاپ) ======
     زدن خود «اسناد» یا «گزارش‌ها» در ستون کناری اول فهرستی از دسته‌ها/گزارش‌ها نشان می‌دهد (مثل میز کار)؛
     با انتخاب هر کدام همان صفحهٔ فعلی باز می‌شود. */
  (function landing(){
    const mq = window.matchMedia ? window.matchMedia('(min-width:1180px)') : {matches: false};
    const off = () => { document.querySelectorAll('.panel.lnd-on').forEach(p => p.classList.remove('lnd-on')); document.documentElement.classList.remove('lnd-v'); };
    window.lndOff = off;
    /* دستهٔ گزارشی که از زبانه‌های نوار بالا (js/ui/frame.js) انتخاب شده. بی‌آرگومان فقط همان را می‌گوید */
    let one = '';
    window.lndGroup = g => { if(g === undefined || one === g) return one; one = g; if(g) HUB.sel.rep = g; else delete HUB.sel.rep; if(document.getElementById('panelView').classList.contains('lnd-on')) build('view', 1); return one; };
    window.lndAgain = () => ['adm', 'view'].forEach(k => { const p = document.getElementById(k === 'adm' ? 'panelAdmin' : 'panelView'); if(p && p.classList.contains('lnd-on')) build(k, 1); });
    /* اسناد در رایانه و تبلت (js/ui/hub.js): هر نوع سند یک ردیف که با کلیک باز می‌شود؛ پیش‌نمایش آخرین سند همان نوع، پیوندها فیلترهای آماده‌اش */
    function docsHub(AT, SA){
      const K = Array.from(new Set(SA.concat(...DS_G.map(g => g[2]), Object.keys(AT)))).filter(k => AT[k] && k !== 'all');
      const G = K.map(k => { const x = AT[k], n = f => adminLoaded ? window.dsCount(f, k) : 0, h = SEC_H[k] || 'slate', f = (v, t, ic, s, c) => { const m = n(v); return {at: 'data-hubdsf="' + k + '|' + v + '"', ic: icon(ic, '', h), t, s: m ? toFa(m) + ' ' + s : 'موردی نیست', c: m && c ? 'h' : '', h, q: x.t}; }, real = !['trn', 'archive', 'chore', 'cod'].includes(k);
        const add = k === 'trn' ? ['data-arctrnnew="1"', 'ترنسمیتال تازه'] : ADM_ORDER.indexOf(k) !== -1 && k !== 'archive' && (!window.docNewOk || window.docNewOk(k)) ? ['data-admquick="' + k + '"', x.t + ' تازه'] : null;
        return {k, t: x.t, s: x.op || x.last || (x.n ? x.n + ' مورد' : ''), hot: +((toEn(String(x.hot)).match(/\d+/) || [])[0] || 0), h, ic: x.ic, at: 'data-lndadm="' + k + '"', star: k === 'trn' ? null : [k === 'cod' ? 'w' : 'a', k], go: add ? {at: add[0], t: add[1]} : {at: 'data-lndadm="' + k + '"', t: 'باز کردن ' + x.t, ic: 'caret-left'},
          L: (real ? [f('mine', 'منتظر من', 'user', 'مورد', 1), f('alert', 'نیاز به توجه', 'warning-circle', 'مورد', 1), f('open', 'در گردش', 'arrows-clockwise', 'مورد'), f('done', 'تمام‌شده', 'check-circle', 'مورد')] : []).concat([{at: 'data-lndadm="' + k + '"', ic: icon('list-bullets', '', h), t: 'همهٔ ' + x.t, s: x.n ? x.n + ' مورد' : '', h}]),
          pv: () => hupAny(() => k === 'trn' ? hupTrn() : hupDoc(k), () => hupIntro(x.t, [{at: 'data-lndadm="' + k + '"', ic: x.ic, h, t: x.t, s: x.op || 'هنوز چیزی ثبت نشده'}]))}; });
      return {t: 'اسناد', ph: 'شماره، عنوان یا طرف سند', fi: 'متن اسناد', G, tips: PG_TIPS.docs, mid: '<div class="ds-hub-slot"></div>', news: hupNews(hupNewsDocs(5)), find: q => { const g = hubCur('docs'); dsOpen(document.getElementById('secAdm' + g.k) ? g.k : 'statement', null, q); }}; }
    /* گزارش‌ها در رایانه و تبلت: هر دسته یک ردیف، گزارش‌هایش پیوندها، و نمودار واقعی همان دسته پیش‌نمایش */
    const REP_PV = {rtm: [hupCurve], rst: [hupDaily, hupPhoto], rhr: [hupMen, hupTeam], rfn: [hupDebt, hupFlow], rdc: [() => hupDocRows('', 'تازه‌ترین اسناد')], rqs: [hupQc, hupHse], rsp: [hupStock, hupBuy], rpj: [hupProj]};
    function repHub(CH){
      const ALL = {}; Object.keys(CH).forEach(k => { const x = rvLive(k); ALL[k] = {at: 'data-lndview="' + k + '"', ic: CH[k].ic, t: CH[k].t, d: CH[k].s, q: CH[k].s, s: x ? (x.v && x.l ? x.v + ' ' + x.l : x.s) : CH[k].s, c: x && x.hot ? 'h' : x && x.ok ? 'ok' : '', h: SEC_H['v:' + k] || 'slate', star: ['v', k]}; });
      const used = new Set(), G = [], put = (k, t, h, ic, ks, pv, e) => { const L = ks.filter(x => ALL[x]).map(x => ALL[x]); if(L.length) G.push(Object.assign({k, t, h, ic, L, s: hubSub(L), go: {at: L[0].at, t: L[0].t, ic: 'caret-left'}, pv: () => hupAny(...pv, () => hupIntro(t, L))}, e || {})); };
      const SV = window.starList('v').filter(k => CH[k]), PK = SV.length ? SV : pageHeroTop('v:', new Set(Object.keys(CH)), ['pc', 'hr', 'daily', 'admin', 'qc'], 6);
      put('pin', SV.length ? 'گزارش‌های من' : 'پرکاربردها', 'gold', icon('star', '', 'gold'), PK, [() => hupHot(Object.values(ALL), 'نیاز به توجه')], {first: !!SV.length, s: PK.slice(0, 3).map(k => CH[k].t).join('، ')});
      window.VIEW_GROUPS.forEach(([k, t, ks]) => { ks.forEach(x => used.add(x)); put(k, t, SEC_H['g:' + k], secI('g:' + k), ks, REP_PV[k] || [], {first: !SV.length && !G.some(g => g.first)}); });
      put('vetc', 'سایر گزارش‌ها', 'slate', icon('squares-four', '', 'slate'), Object.keys(CH).filter(k => !used.has(k)), []);
      return {t: 'گزارش‌ها', ph: 'پیدا کردن گزارش', fi: 'کل سامانه', G, tips: PG_TIPS.rep, news: hupNews(hupNewsSite(), hupNewsDocs(3)), find: q => window.spOpenQ(q), pick: k => { if(one && one !== k){ one = ''; window.frameBuild && window.frameBuild(); } }}; }
    /* عددهای بالای اسناد: فهرست همان بخشی باز می‌شود که بیشترین مورد را دارد، با همان فیلتر سریع */
    const dsOpen = (k, f, q) => { try{ window.sbUse && window.sbUse('a:' + k); }catch(er){} off(); try{ admSetCat(k); }catch(er){}
      if(f != null) try{ window.dsQuick(f); }catch(er){}
      if(q != null){ const si = document.getElementById('admSearch'); if(si){ si.value = q; si.dispatchEvent(new Event('input', {bubbles: true})); } }
      try{ window.scrollTo({top: 0}); }catch(er){} };
    document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-hubdsf]'); if(!t) return; const [k, f] = t.dataset.hubdsf.split('|'); dsOpen(k, f); });
    function build(kind, quiet){
      const pn = document.getElementById(kind === 'adm' ? 'panelAdmin' : 'panelView'); if(!pn) return;
      let box = pn.querySelector(':scope > .lnd'); if(!box){ box = document.createElement('div'); box.className = 'lnd'; pn.prepend(box); }
      const AT = {}, CH = {}; let SA = [];
      if(kind === 'adm'){
        const DH = String(document.documentElement.dataset.dshide || '').split(' ');
        /* هر نوع سند: شمار کل، باز، هشدار، آخرین شماره */
        document.querySelectorAll('#admCats > .acat[data-admcat]').forEach(c => { const k = c.dataset.admcat; if(DH.indexOf(k) !== -1) return;
          const b = c.querySelector('.acat-tx b'), n = c.querySelector('.acat-n'), sb = c.querySelector('[data-acsub]'), la = c.querySelector('.acat-last');
          const op = sb && sb.querySelector('span') ? sb.querySelector('span').textContent.trim() : (sb ? sb.textContent.trim() : '');
          const hotT = sb && sb.querySelector('.acat-hot') ? sb.querySelector('.acat-hot').textContent.trim() : '';
          const lastT = la && la.querySelector('b') ? ((la.querySelector('u') || {}).textContent || 'آخرین') + ' ' + la.querySelector('b').textContent.trim() : '';
          const nT = n ? n.textContent.trim() : '';
          AT[k] = {ic: secI(k), t: b ? b.textContent.trim() : (KIND_LABEL[k] || k), op: op === '…' ? '' : op, hot: hotT, last: lastT, n: nT === '…' ? '' : nT}; });
        /* ترنسمیتال کنار اسناد طراحی (و فرم‌ها) */
        try{ const TA = window.ibTrAll ? window.ibTrAll() : [], wq = TA.filter(o => o.st === 'q').length, wm = TA.filter(o => window.ibTrWaitMe(o)).length;
          if(DH.indexOf('design') === -1 && (TA.length || (window.trOpen && can('tab.admin')))) AT.trn = {ic: secI('trn'), t: 'ترنسمیتال', op: wq ? toFa(wq) + ' در صف بررسی' : 'ارسال رسمی مدارک', hot: wm ? toFa(wm) + ' منتظر شما' : '', last: '', n: TA.length ? toFa(TA.length) : ''}; }catch(e){}
        if(wsOk(wsMod('cod'))){ const n = kodBad(); AT.cod = {ic: secI('cod'), t: 'کدینگ مدارک', op: n ? toFa(n) + ' کد برای اصلاح' : ckT(() => dcCfg().nm, ''), hot: '', last: '', n: ''}; }
        SA = window.starList('a').filter(k => AT[k]);
      }else{
        document.querySelectorAll('#viewKindCaps .kcap[data-kind]').forEach(c => { if(c.hidden || c.style.display === 'none') return;
          const b = c.querySelector('.rk-tx b'), sm = c.querySelector('.rk-tx small'), k = c.dataset.kind;
          CH[k] = {ic: secI('v:' + k), t: b ? b.textContent.trim() : '', s: sm ? sm.textContent.trim() : ''}; });
      }
      if(kind === 'adm'){
        if(Object.keys(AT).some(k => k !== 'all')) hubPaint('docs', box, docsHub(AT, SA)); window.dsHubPaint();
      }
      else{
        hubPaint('rep', box, repHub(CH));
        if(!quiet){ clearTimeout(box.__rt); const again = n => { box.__rt = setTimeout(() => { if(pn.classList.contains('lnd-on')){ try{ build('view', 1); }catch(er){} if(n) again(n - 1); } }, 2500); }; again(2); }
      }
      if(!build.__st){ build.__st = 1; document.addEventListener('starchange', e => { if(!e.detail) return; if(e.detail.sec === 'v'){ const pv = document.getElementById('panelView'); if(pv && pv.classList.contains('lnd-on')) try{ build('view', 1); }catch(er){} }
          if(e.detail.sec === 'a'){ const pa = document.getElementById('panelAdmin'); if(pa && pa.classList.contains('lnd-on')) try{ build('adm', 1); }catch(er){} } });
        document.addEventListener('admcatspaint', () => { const pa = document.getElementById('panelAdmin'); if(pa && pa.classList.contains('lnd-on')) try{ build('adm', 1); }catch(er){} }); }
      pn.classList.add('lnd-on'); document.documentElement.classList.toggle('lnd-v', kind !== 'adm');
    }
    document.addEventListener('click', e => {
      if(!e.target.closest) return;
      /* گوشی فقط گزارش‌ها صفحهٔ آغاز می‌گیرد (اسناد روی گوشی فهرست دسته‌های خودش را دارد) */
      if(!mq.matches && !e.target.closest('#tabView, [data-lndview], [data-lndadm], .lnd [data-admquick], #admCats .acat, #tabHome, #tabTasks, #tabAdmin, #viewKindCaps .kcap')) return;
      /* گوشی هم صفحهٔ آغاز اسناد را می‌گیرد (مثل میز کار و گزارش‌ها) */
      const t = e.target.closest('#tabAdmin, #tabView');
      if(t){ const k = t.id === 'tabAdmin' ? 'adm' : 'view';
        /* صفحهٔ آغاز همان لحظه (با محتوای قبلی‌اش) — پیش‌تر ۱۲۰ms محتوای قبلی بخش دیده می‌شد و بعد این صفحه می‌پرید */
        try{ const pn = document.getElementById(k === 'adm' ? 'panelAdmin' : 'panelView'); if(pn && pn.querySelector(':scope > .lnd')){ if(!pn.classList.contains('lnd-on')){ pn.classList.add('lnd-on'); if(!pn.hidden) moIn(pn, 'back'); } document.documentElement.classList.toggle('lnd-v', k !== 'adm'); } else build(k); }catch(er){}
        setTimeout(() => { try{ build(k); }catch(er){} }, 120); return; }
      if(e.target.closest('.lnd [data-admquick]')){ off(); return; }
      const a = e.target.closest('[data-lndadm]'); if(a && a.dataset.lndadm === 'cod'){ e.preventDefault(); window.wsSet('cod'); return; } if(a){ e.preventDefault(); try{ window.sbUse && window.sbUse('a:' + a.dataset.lndadm); }catch(er){} off(); try{ admSetCat(a.dataset.lndadm); }catch(er){} try{ window.scrollTo({top: 0}); }catch(er){} moIn(document.getElementById('panelAdmin'), 'to'); return; }
      const v = e.target.closest('[data-lndview]'); if(v){ e.preventDefault(); try{ window.sbUse && window.sbUse('v:' + v.dataset.lndview); }catch(er){} off(); const c = document.querySelector('#viewKindCaps [data-kind="' + CSS.escape(v.dataset.lndview) + '"]'); if(c) c.click(); try{ window.scrollTo({top: 0}); }catch(er){} moIn(document.getElementById('panelView'), 'to'); return; }
      if(e.target.closest('[data-hzgo], #tabHome, #tabTasks, #viewKindCaps .kcap, #admCats .acat')) off();
    }, true);
  })();

  /* ====== گزارش‌ها: «نبض پروژه» (صفحهٔ آغاز) و سربرگ رنگی هر گزارش ======
     بالای صفحه چند عدد زندهٔ پروژه با نمودار کوچک (هر کدام گزارش خودش را باز می‌کند)، «گزارش‌های من» با پیش‌نمایش،
     و همهٔ گزارش‌ها در دسته‌های جلدرنگی مثل میز کار. عددها فقط از داده‌ای می‌آیند که همین حالا خوانده شده؛ نبودش یعنی کارتش نمی‌آید. */
  const rvC = k => secC('v:' + k);
  /* وضعیت زندهٔ هر گزارش: {v عدد، l برچسب عدد، s یک خط وضعیت، hot/ok، pts نمودار خطی یا bars میله‌ای} */
  const RV_LC = new Map();
  function rvLive(k){ const c0 = RV_LC.get(k); if(c0 && Date.now() - c0.t < 4000) return c0.x; const x = rvLive0(k); RV_LC.set(k, {t: Date.now(), x}); return x; }
  function rvLive0(k){
    try{
      if(k === 'pc'){ if(!(tasksAll || []).length) return null; const L = gtExecList(); if(!L.length) return null;
        const today = gtD0(new Date()), C = pcCurve(L, today), dv = Math.round(C.acT - C.plT);
        return {v: toFa(Math.round(C.acT)) + '٪', l: 'پیشرفت واقعی', s: dv < 0 ? toFa(-dv) + ' واحد عقب از برنامه' : 'هم‌پای برنامه', hot: dv < -5, ok: dv >= 0}; }
      if(k === 'hr' || k === 'daily' || k === 'crew'){
        const D = Object.keys(homeDays).sort().map(d => ({d, st: homeDayStats(homeDays[d])})).filter(x => x.st && x.st.has); if(!D.length) return null;
        const last = D[D.length - 1], st = last.st;
        if(k === 'daily'){ const n = D.slice(-7).length; return {v: toFa(n), l: 'روز گزارش‌شدهٔ اخیر', s: 'آخرین: ' + (faDateLong(last.d) || toFa(last.d))}; }
        const df = st.prevTot != null ? st.tot - st.prevTot : null;
        return {v: toFa(st.tot), l: 'نفر در آخرین گزارش', s: df == null ? (faDateLong(last.d) || toFa(last.d)) : (df === 0 ? 'هم‌اندازهٔ روز قبل' : (df > 0 ? '+' : '−') + toFa(Math.abs(df)) + ' نسبت به روز قبل'), ok: df != null && df > 0}; }
      if(k === 'admin'){ if(!(adminAll || []).length) return null; const S = homeAdmStats().statement; if(!S) return null;
        return {v: toFa(S.n), l: 'صورت‌وضعیت باز', s: S.hot ? toFa(S.hot) + ' مورد بحرانی' : (S.n ? 'در گردش تأیید' : 'همه بسته شده‌اند'), hot: !!S.hot, ok: !S.n}; }
      if(k === 'prc'){ const P = homePrcStats(); if(!P) return null; return {v: toFa(P.open), l: 'قلم خرید باز', s: P.hot ? toFa(P.hot) + ' قلم بحرانی' : (P.open ? 'بدون مورد بحرانی' : 'خرید بازی نیست'), hot: !!P.hot, ok: !P.open}; }
      if(k === 'qc'){ if(!qc.t) return null; const wait = qc.irs.filter(r => r.st === 'در انتظار بازرسی').length, ncr = qc.ncrs.filter(n => n.st !== 'بسته').length;
        return {v: toFa(ncr), l: 'NCR باز', s: wait ? toFa(wait) + ' بازرسی منتظر' : 'بازرسی منتظری نیست', hot: !!wait, ok: !wait && !ncr}; }
      if(k === 'hse' || k === 'wh' || k === 'mc'){ const h = wsHint(k); if(!h || !h.t) return null; return {v: h.n != null ? toFa(h.n) : '', l: '', s: h.t, hot: !!h.hot, ok: !!h.ok}; }
    }catch(e){}
    return null;
  }
  /* سربرگ رنگی هر گزارش (هم‌خانوادهٔ میز کار): بازگشت، آیکن، دسته، عنوان، توضیح و وضعیت زنده؛ ستاره، ارائه و چاپ/PDF روی همین کارت.
     کاشی «تغییر نوع» و دکمهٔ چاپ قبلی زیرش پنهان می‌شوند؛ تاریخ هم دکمهٔ روز/هفته/ماه قبل و بعد می‌گیرد. */
  function rvHeadSync(){
    const pn = document.getElementById('panelView'); if(!pn || pn.hidden) return;
    const cap = pn.querySelector('#viewKindCaps .kcap.on[data-kind]'), k = cap ? cap.dataset.kind : '';
    let h = pn.querySelector(':scope > .hub-bar');
    if(!k){ if(h){ h.remove(); pn.classList.remove('rvh-on'); } return; }
    const show = pn.querySelector('#viewKindCaps .rk-show'), shOk = !!(show && !show.hidden);
    const x = rvLive(k), key = k + '|' + (x ? x.v + x.s : '') + '|' + shOk + '|' + (window.starHas('v', k) ? 1 : 0) + phhKey();
    rvStepPut(); rvDated(k);
    if(h && h.__k === key) return;
    const b = cap.querySelector('.rk-tx b'), sm = cap.querySelector('.rk-tx small'), ic = secI('v:' + k), t = b ? b.textContent.trim() : '', c = rvC(k);
    const g = (window.VIEW_GROUPS || []).find(y => y[2].indexOf(k) !== -1);
    /* ۸۶۵: عوض کردن دسته وقتی سربرگ دیده می‌شود فقط محتوا را نرم جابه‌جا می‌کند؛ ورود کامل فقط بار اول */
    if(!h){ h = document.createElement('section'); h.className = 'hub-bar'; pn.prepend(h); }
    h.style.setProperty('--gc', c);
    const ib = (at, t, i) => '<button type="button" class="hub-ib" ' + at + ' title="' + t + '" aria-label="' + t + '">' + i + '</button>';
    h.innerHTML = pgHead({h: pgHue('v:' + k), ic, g: g ? g[1] : 'گزارش‌ها', t, s: sm ? sm.textContent.trim() : '', live: x && x.s ? {t: (x.v && x.l ? x.v + ' ' + x.l + '، ' : '') + x.s, c: x.hot ? 'h' : x.ok ? 'ok' : ''} : null, back: ['data-rvback="1"', 'همهٔ گزارش‌ها'], star: ['v', k],
      acts: (shOk ? ib('data-rvshow="1"', 'ارائه: خلاصهٔ گزارش در چند اسلاید', icon('play')) : '') + ib('data-rvprint="1"', 'چاپ یا PDF همین گزارش', window.PR_IC || icon('printer'))});
    h.__k = key; h.__kind = k; pn.classList.add('rvh-on');
  }
  /* فقط این گزارش‌ها به تاریخ وابسته‌اند؛ در بقیه نوار بازه، تاریخ و «نمایش گزارش» دیده نمی‌شود چون عوض کردنش چیزی را تغییر نمی‌داد */
  const RV_DATED = ['daily', 'admin', 'dcc', 'hr', 'crew'];
  function rvDated(k){ document.getElementById('panelView').classList.toggle('rv-nd', !!k && !RV_DATED.includes(k)); }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#viewKindCaps .kcap[data-kind]'); if(b) rvDated(b.dataset.kind); }, true);
  /* دکمه‌های قبل/بعد کنار تاریخ گزارش: روز، هفته یا ماه، بسته به بازهٔ انتخاب‌شده */
  function rvStepPut(){
    const vd = document.getElementById('viewDate'), w = vd && vd.closest('.vb-in'); if(!w || w.querySelector('.lr-step')) return;
    const B = (d, t, p) => '<button type="button" class="lr-step" data-rvstep="' + d + '" title="' + t + '" aria-label="' + t + '">' + icon(p) + '</button>';
    w.insertAdjacentHTML('beforeend', '<span class="lr-steps">' + B(-1, 'دورهٔ قبل', 'caret-right') + B(1, 'دورهٔ بعد', 'caret-left') + '</span>'); w.classList.add('lr-dw');
  }
  /* هفتگی و ماهانه همان انتخاب «هفته» یا «ماه» را جابه‌جا می‌کند (تاریخ آن‌ها از بازه می‌آید، نه از خانهٔ تاریخ)؛ جلوتر از امروز یعنی همان بازهٔ آخر */
  function rvShift(dir){
    const vd = document.getElementById('viewDate'), now = dayKey(todayShamsi());
    if(rangeMode === 'week'){ const k = dayKey(faAddDays(toFa(rangeWeek || now), dir * 7)); rangeWeek = k >= now ? '' : k; syncMonthCaps(); return; }
    if(rangeMode === 'month'){ const c = now.slice(0, 7), [y, m] = (rangeMonth || (dir < 0 ? c : '')).split('/').map(Number); if(!y) return; const n = y * 12 + m - 1 + dir, k = Math.floor(n / 12) + '/' + String(n % 12 + 1).padStart(2, '0'); rangeMonth = k > c ? '' : k; syncMonthCaps(); return; }
    vd.value = toFa(faAddDays(toFa(normDate(vd.value) || todayShamsi()), dir)); vd.dispatchEvent(new Event('input', {bubbles: true})); vd.dispatchEvent(new Event('change', {bubbles: true}));
  }
  document.addEventListener('click', e => {
    if(!e.target.closest) return;
    const st = e.target.closest('[data-rvstep]');
    if(st){ e.preventDefault(); rvShift(+st.dataset.rvstep); loadReports(); return; }
    if(e.target.closest('[data-rvback]')){ e.preventDefault(); const tv = document.getElementById('tabView'); if(tv) tv.click(); try{ window.scrollTo({top: 0}); }catch(er){} return; }
    if(e.target.closest('[data-rvprint]')){ e.preventDefault(); const p = document.getElementById('vbPrint'); if(p) p.click(); return; }
    if(e.target.closest('[data-rvshow]')){ e.preventDefault(); const s = document.querySelector('#viewKindCaps .rk-show'); if(s) s.click(); return; }
  });
  document.addEventListener('starchange', e => { if(e.detail && e.detail.sec === 'v') try{ rvHeadSync(); }catch(er){} });
  uiSync(rvHeadSync, 800);
  /* هر کلیک (تأیید، ثبت، فیلتر) شمار سربرگ اسناد را تازه می‌کند؛ میان کلیک‌ها همان شمارش ۱۵ ثانیه‌ای می‌ماند */
  document.addEventListener('click', () => { dvhSync.__c = null; }, true);

  /* ====== اسناد: سربرگ رنگی هر بخش (همان قالب گزارش‌ها) با شمار باز، نیاز به توجه و منتظر من، ستاره و دکمهٔ ثبت ====== */
  function dvhSync(){
    const pn = document.getElementById('panelAdmin'), av = document.getElementById('adminView'); if(!pn || !av || pn.hidden) return;
    let h = av.querySelector(':scope > .hub-bar');
    let k = ''; try{ k = admCat || ''; }catch(e){}
    const cat = av.querySelector('#admCats > .acat.on[data-admcat]');
    if(!k || !cat || cat.dataset.admcat !== k || av.classList.contains('adm-home') || !document.getElementById('secAdm' + k)){ if(h){ h.remove(); av.classList.remove('dvh-on'); } return; }
    const nb = document.getElementById('admNewBtn'), addOk = !!(nb && !nb.hidden) && ADM_ORDER.indexOf(k) !== -1 && k !== 'archive', addT = nb ? nb.textContent.replace(/^\+/, '').trim() : '';
    /* شمارش همهٔ اسناد سنگین است؛ تا وقتی داده‌ها همان است، هر ۱۵ ثانیه یک بار (بعد از ثبت یا بارگذاری تازه، فوری) */
    const src = (function(){ try{ return adminAll; }catch(e){ return null; } })(), now = Date.now();
    const CC = dvhSync.__c && dvhSync.__c.src === src && dvhSync.__c.n === (src || []).length && dvhSync.__c.k === k && now - dvhSync.__c.at < 15000 ? dvhSync.__c : (dvhSync.__c = {src, n: (src || []).length, k, at: now, v: {}});
    const cnt = f => { if(f in CC.v) return CC.v[f]; let n = 0; try{ n = window.dsCount(f, k); }catch(e){} CC.v[f] = n; return n; };
    let ld = true; try{ ld = !!adminLoaded; }catch(e){}
    const fq = window.dsQuickOn ? window.dsQuickOn() : '';
    /* صفرها دیده نمی‌شوند، مگر همان فیلتری که الان روشن است */
    const S = (ld ? [['open', 'باز', cnt('open'), ''], ['alert', 'نیاز به توجه', cnt('alert'), 'hot'], ['mine', 'منتظر من', cnt('mine'), 'hot']] : []).filter(x => x[2] || fq === x[0]);
    const key = k + '|' + S.map(x => x[2]).join(',') + '|' + fq + '|' + addOk + addT + '|' + (window.starHas('a', k) ? 1 : 0) + phhKey();
    if(h && h.__k === key) return;
    const b = cat.querySelector('.acat-tx b'), ic = secI(k), n = cat.querySelector('.acat-n'), la = cat.querySelector('.acat-last');
    const t = b ? b.textContent.trim() : k, c = secC(k);
    const g = DS_G.find(y => y[2].indexOf(k) !== -1);
    const tot = n ? n.textContent.trim() : '', last = la && la.querySelector('b') ? ((la.querySelector('u') || {}).textContent || 'آخرین') + ' ' + la.querySelector('b').textContent.trim() : '';
    const sub = [tot && tot !== '…' ? tot + ' سند' : '', last].filter(Boolean).join(' · ');
    /* ۸۶۵: عوض کردن دسته وقتی سربرگ دیده می‌شود فقط محتوا را نرم جابه‌جا می‌کند؛ ورود کامل فقط بار اول */
    if(!h){ h = document.createElement('section'); h.className = 'hub-bar'; }
    /* ۸۶۲ — مثل میز کار: اول سربرگ رنگی، بعد نوار دسته‌ها به شکل زبانه‌های پوشه‌ای چسبیده به کارت فهرست */
    const C = av.querySelector('#admCats'); if(C && h.nextElementSibling !== C) C.before(h); else if(!C && h.parentNode !== av) av.prepend(h);
    h.style.setProperty('--gc', c);
    h.innerHTML = pgHead({h: pgHue(k), ic, g: 'اسناد', t, s: sub.replace(' · ', '، '), back: ['data-dvback="1"', 'همهٔ اسناد'], star: ['a', k],
      /* گوشی: شمارِ تنهای «باز» ردیف دومی نمی‌سازد؛ فقط وقتی چیزی منتظر است یا فیلتری روشن است */
      mid: S.length && (!hmbMob() || fq || S.some(x => x[3])) ? '<span class="hub-sg">' + S.map(x => '<button type="button" class="' + (x[2] && x[3] ? x[3] : '') + (fq === x[0] ? ' on' : '') + '" data-dvf="' + x[0] + '" aria-pressed="' + (fq === x[0]) + '" title="' + esc(fq === x[0] ? 'برداشتن فیلتر «' + x[1] + '»' : 'فقط «' + x[1] + '»') + '">' + esc(x[1]) + '<b>' + toFa(x[2]) + '</b></button>').join('') + '</span>' : '',
      acts: addOk ? phdGo('data-dvadd="1"', addT || 'ثبت تازه') : k === 'trn' ? phdGo('data-arctrnnew="1"', 'ترنسمیتال تازه') : ''});
    h.__k = key; h.__kind = k; av.classList.add('dvh-on');
  }
  document.addEventListener('click', e => { if(!e.target.closest) return;
    if(e.target.closest('[data-dvback]')){ e.preventDefault(); const ta = document.getElementById('tabAdmin'); if(ta) ta.click(); try{ window.scrollTo({top: 0}); }catch(er){} return; }
    if(e.target.closest('[data-dvadd]')){ e.preventDefault(); const nb = document.getElementById('admNewBtn'); if(nb) nb.click(); return; }
    const f = e.target.closest('[data-dvf]'); if(f){ e.preventDefault(); const cur = window.dsQuickOn ? window.dsQuickOn() : ''; window.dsQuick(cur === f.dataset.dvf ? '' : f.dataset.dvf); setTimeout(dvhSync, 0); }
  });
  document.addEventListener('starchange', e => { if(e.detail && e.detail.sec === 'a') setTimeout(dvhSync, 0); });
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('#admCats .acat, [data-aqf], [data-aqx]')) setTimeout(dvhSync, 30); });
  uiSync(dvhSync, 800);

