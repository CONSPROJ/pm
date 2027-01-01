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
      const G = K.map(k => { const x = AT[k], n = f => adminLoaded ? window.dsCount(f, k) : 0, h = SEC_H[k] || 'slate', f = (v, t, ic, s, c) => { const m = n(v); return {at: 'data-hubdsf="' + k + '|' + v + '"', ic: icon(ic, '', h), t, s: m ? toFa(m) + ' ' + s : 'موردی نیست', c: m && c ? 'h' : '', h, q: x.t}; }, real = !['trn', 'archive', 'chore'].includes(k);
        const add = k === 'trn' ? ['data-arctrnnew="1"', 'ترنسمیتال تازه'] : ADM_ORDER.indexOf(k) !== -1 && k !== 'archive' && (!window.docNewOk || window.docNewOk(k)) ? ['data-admquick="' + k + '"', x.t + ' تازه'] : null;
        return {k, t: x.t, s: x.op || x.last || (x.n ? x.n + ' مورد' : ''), hot: +((toEn(String(x.hot)).match(/\d+/) || [])[0] || 0), h, ic: x.ic, at: 'data-lndadm="' + k + '"', star: k === 'trn' ? null : ['a', k], go: add ? {at: add[0], t: add[1]} : {at: 'data-lndadm="' + k + '"', t: 'باز کردن ' + x.t, ic: 'caret-left'},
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
    function dsLanding(AT, SA){
      const num = t => { const m = String(t || '').match(/[0-9۰-۹]+/); return m ? m[0] : ''; };
      let p = null, dl = ''; try{ p = pjCur(); }catch(e){} try{ dl = faDateLong(todayShamsi()) || ''; }catch(e){}
      let ph = ''; try{ ph = window.pjPhaseLabel ? window.pjPhaseLabel() : ''; }catch(e){}
      const on = PG_HELP.has('docs'), tips = (window.PG_TIPS || {}).docs || [];
      /* چهار عدد با همان معیار فیلترهای سریع داخل هر بخش */
      let ld = true; try{ ld = !!adminLoaded; }catch(e){}
      const cnt = f => { try{ return window.dsCount ? window.dsCount(f) : 0; }catch(e){ return 0; } };
      const all = (() => { try{ return admColl((adminAll || []).filter(x => x && x.row)).length; }catch(e){ return 0; } })();
      const ST = [['mine', 'منتظر من', 'بررسی یا پاسخ شما'], ['alert', 'نیاز به توجه', 'هشدار و دیرکرد'],
        ['open', 'در گردش', 'هنوز بسته نشده'], ['done', 'تمام‌شده', all ? 'از ' + toFa(all) + ' سند' : 'بسته و بایگانی']];
      const tile = x => { const n = ld ? cnt(x[0]) : null, hot = (x[0] === 'mine' || x[0] === 'alert') && n;
        return [n == null ? '…' : toFa(n), x[1], '', hot ? 'warn' : '', 'data-dsf="' + x[0] + '" title="' + esc(x[2]) + '"']; };
      const row = k => { const x = AT[k], c = secC(k), sub = [x.op, x.last].filter(Boolean).join(' · '), hn = num(x.hot);
        return '<div class="lr-r ds-r' + (x.hot ? ' hot' : '') + '" role="button" tabindex="0" data-lndadm="' + esc(k) + '" data-q="' + esc((x.t + ' ' + sub).toLowerCase()) + '" style="--c:' + c + '"><i class="ict m">' + x.ic + '</i>'
          + '<span class="lr-rt"><b>' + esc(x.t) + '</b><small' + (sub ? ' title="' + esc(sub) + '"' : '') + '>' + esc(sub || '\u00a0') + '</small></span>'
          + (hn ? '<s class="ds-hb" title="' + esc(x.hot) + '">' + esc(hn) + '</s>' : '') + (x.n ? '<em class="ds-n">' + esc(x.n) + '</em>' : '')
          + (k === 'trn' ? '' : window.starBtn('a', k, 'lr-pin'))
          + (k === 'trn' ? '<button type="button" class="ds-add" data-arctrnnew="1" title="ترنسمیتال تازه" aria-label="ترنسمیتال تازه">+</button>' : (ADM_ORDER.indexOf(k) !== -1 && k !== 'all' && k !== 'archive' && (!window.docNewOk || window.docNewOk(k)) ? '<button type="button" class="ds-add" data-admquick="' + esc(k) + '" title="ثبت ' + esc(x.t) + ' تازه" aria-label="ثبت ' + esc(x.t) + ' تازه">+</button>' : ''))
          + '</div>'; };
      const used = new Set();
      const grp = (t, g, ks) => { const L = Array.from(new Set(ks)).filter(k => AT[k] && k !== 'all' && !used.has(k)); L.forEach(k => used.add(k)); if(!L.length) return '';
        const I = secI('g:' + g), tot = L.reduce((a, k) => a + (+toEn(String(AT[k].n || '0')) || 0), 0);
        return '<section class="lr-g ds-g ' + hcOf('g:' + g) + '" style="--gc:' + secC('g:' + g) + '"><div class="lr-gcv"><span class="lr-cvw" aria-hidden="true">' + I + '</span><span class="lr-cvn">' + toFa(L.length) + ' بخش' + (tot ? ' · ' + toFa(tot) + ' سند' : '') + '</span><span class="lr-cvt"><i class="ict g m">' + I + '</i><b>' + esc(t) + '</b></span></div>'
          + '<div class="lr-gl">' + L.map(row).join('') + '</div></section>'; };
      const star = SA.length ? (() => { const L = SA.filter(k => AT[k]); return L.length ? '<section class="lr-g ds-g hc h-gold" style="--gc:' + icC('star') + '"><div class="lr-gcv"><span class="lr-cvw" aria-hidden="true">' + window.STAR_SVG + '</span><span class="lr-cvn">' + toFa(L.length) + ' بخش</span><span class="lr-cvt"><i class="ict g m">' + window.STAR_SVG + '</i><b>ستاره‌دار</b></span></div><div class="lr-gl">' + L.map(row).join('') + '</div></section>' : ''; })() : '';
      const G = DS_G.map(g => grp(g[1], g[0], g[2])).join('') + grp('سایر', 'etc', Object.keys(AT));
      const meta = [window.pjChipHtml ? '' : p && p.name, dl].filter(Boolean).join(' · ');
      return '<div class="rv2 ds2">'
        + '<section class="lr-h ds-h pg-hero' + (on ? ' help' : '') + '" data-pgkey="docs">' + (window.pgHeroPhHtml ? window.pgHeroPhHtml() : '')
        + (tips.length ? '<button type="button" class="pg-hg" data-pghelp="1" aria-expanded="' + on + '" title="راهنمای این بخش" aria-label="راهنمای این بخش">?</button>' : '')
        + '<div class="lr-top"><div class="lr-tt"><div class="lr-hd">' + (ph ? '<b>' + esc(ph) + '</b>' : '') + '<span title="' + esc(meta) + '">' + esc(meta) + '</span></div><h2 class="lr-ht">اسناد پروژه</h2>' + (window.pgHeroCapHtml ? window.pgHeroCapHtml() : '') + '</div><label class="lr-q">' + icon('magnifying-glass') + '<input type="search" data-rvq="1" data-dsq="1" placeholder="پیدا کردن بخش یا جست‌وجو در اسناد…" aria-label="جست‌وجوی بخش یا سند" autocomplete="off"></label></div>' + (window.pjChipHtml ? window.pjChipHtml() : '')
        + (tips.length ? '<ul class="pg-tips">' + tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '')
        + sumBar(ST.map(tile), {cls: 'inv'}) + '</section>'
        + '<div class="lr-gg ds-gg">' + star + G + '</div>'
        + '<div class="lr-none" hidden>بخشی با این نام نیست؛ Enter بزنید تا در متن اسناد جست‌وجو شود</div></div>';
    }
    /* عددهای بالای اسناد: فهرست همان بخشی باز می‌شود که بیشترین مورد را دارد، با همان فیلتر سریع */
    const dsOpen = (k, f, q) => { try{ window.sbUse && window.sbUse('a:' + k); }catch(er){} off(); try{ admSetCat(k); }catch(er){}
      if(f != null) try{ window.dsQuick(f); }catch(er){}
      if(q != null){ const si = document.getElementById('admSearch'); if(si){ si.value = q; si.dispatchEvent(new Event('input', {bubbles: true})); } }
      try{ window.scrollTo({top: 0}); }catch(er){} };
    const dsBest = f => { let best = '', bn = -1; ADM_ORDER.forEach(k => { if(k === 'all' || k === 'archive' || k === 'chore' || !document.getElementById('secAdm' + k)) return; const n = window.dsCount(f, k); if(n > bn){ bn = n; best = k; } }); return best || 'statement'; };
    document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-hubdsf]'); if(!t) return; const [k, f] = t.dataset.hubdsf.split('|'); dsOpen(k, f); });
    document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.ds2 [data-dsf]'); if(!t) return; e.preventDefault(); const f = t.dataset.dsf; dsOpen(dsBest(f), f); });
    document.addEventListener('keydown', e => {
      const q = e.target.closest && e.target.closest('.ds2 [data-dsq]');
      if(q && e.key === 'Enter'){ e.preventDefault(); const v = q.value.trim(); const vis = Array.from(q.closest('.ds2').querySelectorAll('.ds-r:not([hidden])'));
        if(vis.length === 1){ vis[0].click(); return; }
        let c = ''; try{ c = admCat || ''; }catch(er){} dsOpen(c && document.getElementById('secAdm' + c) ? c : 'statement', null, v); return; }
      if(e.key !== 'Enter' && e.key !== ' ') return; const t = e.target.closest && e.target.closest('.ds2 :is([data-lndadm], [data-dsf])[role="button"]'); if(!t || t !== e.target) return; e.preventDefault(); t.click(); });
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
        SA = window.starList('a').filter(k => AT[k]);
      }else{
        document.querySelectorAll('#viewKindCaps .kcap[data-kind]').forEach(c => { if(c.hidden || c.style.display === 'none') return;
          const b = c.querySelector('.rk-tx b'), sm = c.querySelector('.rk-tx small'), k = c.dataset.kind;
          CH[k] = {ic: secI('v:' + k), t: b ? b.textContent.trim() : '', s: sm ? sm.textContent.trim() : ''}; });
      }
      if(kind === 'adm'){
        if(!hmbMob()){ if(Object.keys(AT).some(k => k !== 'all')) hubPaint('docs', box, docsHub(AT, SA)); window.dsHubPaint(); }
        else {
        /* گوشی — «قفسهٔ رنگی» — سربرگ کوتاه با جست‌وجو و چهار عدد، و برای هر دسته یک کارت رنگی */
        const qi = box.querySelector('[data-rvq]'); if(quiet && qi && qi.value.trim()) return;
        const html = '<div class="ds-hub-slot"></div>' + dsLanding(AT, SA);
        if(box.__h !== html){ const was = box.__h; box.innerHTML = html; box.__h = html; try{ window.dsHubPaint && window.dsHubPaint(); }catch(er){} if(!quiet && !was) window.rvFx(box); } }
      }
      else{
        if(!hmbMob()) hubPaint('rep', box, repHub(CH));
        else {
        /* گوشی — «نبض پروژه»؛ فقط اگر چیزی عوض شده دوباره کشیده می‌شود، و وقتی جست‌وجو نوشته شده دست نمی‌خورد */
        const qi = box.querySelector('[data-rvq]'); if(quiet && qi && qi.value.trim()) return;
        const html = window.rvLanding(CH);
        if(box.__h !== html){ box.innerHTML = html; box.__h = html; if(!quiet) window.rvFx(box); } }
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
      const a = e.target.closest('[data-lndadm]'); if(a){ e.preventDefault(); try{ window.sbUse && window.sbUse('a:' + a.dataset.lndadm); }catch(er){} off(); try{ admSetCat(a.dataset.lndadm); }catch(er){} try{ window.scrollTo({top: 0}); }catch(er){} moIn(document.getElementById('panelAdmin'), 'to'); return; }
      const v = e.target.closest('[data-lndview]'); if(v){ e.preventDefault(); try{ window.sbUse && window.sbUse('v:' + v.dataset.lndview); }catch(er){} off(); const c = document.querySelector('#viewKindCaps [data-kind="' + CSS.escape(v.dataset.lndview) + '"]'); if(c) c.click(); try{ window.scrollTo({top: 0}); }catch(er){} moIn(document.getElementById('panelView'), 'to'); return; }
      if(e.target.closest('[data-hzgo], #tabHome, #tabTasks, #viewKindCaps .kcap, #admCats .acat')) off();
    }, true);
  })();

  /* ====== گزارش‌ها: «نبض پروژه» (صفحهٔ آغاز) و سربرگ رنگی هر گزارش ======
     بالای صفحه چند عدد زندهٔ پروژه با نمودار کوچک (هر کدام گزارش خودش را باز می‌کند)، «گزارش‌های من» با پیش‌نمایش،
     و همهٔ گزارش‌ها در دسته‌های جلدرنگی مثل میز کار. عددها فقط از داده‌ای می‌آیند که همین حالا خوانده شده؛ نبودش یعنی کارتش نمی‌آید. */
  const rvC = k => secC('v:' + k);
  /* نمودار خطی کوچک (با سطح زیرش) و میله‌ای کوچک؛ pathLength=1 برای حرکت «کشیده شدن» خط */
  function rvSpark(pts, c){ if(!pts || pts.length < 3) return ''; const mx = Math.max(...pts), mn = Math.min(...pts), r = mx - mn || 1;
    const P = pts.map((v, i) => (i / (pts.length - 1) * 100).toFixed(1) + ',' + (29 - (v - mn) / r * 25).toFixed(1)).join(' ');
    return '<svg class="lr-sp" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,32 ' + P + ' 100,32" fill="' + c + '" opacity=".14"/><polyline pathLength="1" points="' + P + '" fill="none" stroke="' + c + '" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  function rvBars(pts, c){ if(!pts || pts.length < 4) return ''; const mx = Math.max(...pts, 1), w = 100 / pts.length;
    return '<svg class="lr-sp lr-bars" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">' + pts.map((v, i) => { const h = Math.max(1.5, v / mx * 30);
      return '<rect style="--i:' + i + '" x="' + (i * w + w * .18).toFixed(2) + '" y="' + (32 - h).toFixed(2) + '" width="' + (w * .64).toFixed(2) + '" height="' + h.toFixed(2) + '" rx="1.2" fill="' + c + '" opacity="' + (i === pts.length - 1 ? 1 : .42) + '"/>'; }).join('') + '</svg>'; }
  /* وضعیت زندهٔ هر گزارش: {v عدد، l برچسب عدد، s یک خط وضعیت، hot/ok، pts نمودار خطی یا bars میله‌ای} */
  const RV_LC = new Map();
  function rvLive(k){ const c0 = RV_LC.get(k); if(c0 && Date.now() - c0.t < 4000) return c0.x; const x = rvLive0(k); RV_LC.set(k, {t: Date.now(), x}); return x; }
  function rvLive0(k){
    try{
      if(k === 'pc'){ if(!(tasksAll || []).length) return null; const L = gtExecList(); if(!L.length) return null;
        const today = gtD0(new Date()), C = pcCurve(L, today), dv = Math.round(C.acT - C.plT);
        const pts = C.pts.filter(p => +p.t <= +today).map(p => p.ac).slice(-12);
        return {v: toFa(Math.round(C.acT)) + '٪', l: 'پیشرفت واقعی', s: dv < 0 ? toFa(-dv) + ' واحد عقب از برنامه' : 'هم‌پای برنامه', hot: dv < -5, ok: dv >= 0, pts: pts.length > 1 ? pts : null}; }
      if(k === 'hr' || k === 'daily' || k === 'crew'){
        const D = Object.keys(homeDays).sort().map(d => ({d, st: homeDayStats(homeDays[d])})).filter(x => x.st && x.st.has); if(!D.length) return null;
        const last = D[D.length - 1], st = last.st, bars = D.slice(-7).map(x => x.st.tot);
        if(k === 'daily'){ const n = D.slice(-7).length; return {v: toFa(n), l: 'روز گزارش‌شدهٔ اخیر', s: 'آخرین: ' + (faDateLong(last.d) || toFa(last.d)), bars}; }
        const df = st.prevTot != null ? st.tot - st.prevTot : null;
        return {v: toFa(st.tot), l: 'نفر در آخرین گزارش', s: df == null ? (faDateLong(last.d) || toFa(last.d)) : (df === 0 ? 'هم‌اندازهٔ روز قبل' : (df > 0 ? '+' : '−') + toFa(Math.abs(df)) + ' نسبت به روز قبل'), ok: df != null && df > 0, bars}; }
      if(k === 'admin'){ if(!(adminAll || []).length) return null; const S = homeAdmStats().statement; if(!S) return null;
        return {v: toFa(S.n), l: 'صورت‌وضعیت باز', s: S.hot ? toFa(S.hot) + ' مورد بحرانی' : (S.n ? 'در گردش تأیید' : 'همه بسته شده‌اند'), hot: !!S.hot, ok: !S.n}; }
      if(k === 'prc'){ const P = homePrcStats(); if(!P) return null; return {v: toFa(P.open), l: 'قلم خرید باز', s: P.hot ? toFa(P.hot) + ' قلم بحرانی' : (P.open ? 'بدون مورد بحرانی' : 'خرید بازی نیست'), hot: !!P.hot, ok: !P.open}; }
      if(k === 'qc'){ if(!qc.t) return null; const wait = qc.irs.filter(r => r.st === 'در انتظار بازرسی').length, ncr = qc.ncrs.filter(n => n.st !== 'بسته').length;
        return {v: toFa(ncr), l: 'NCR باز', s: wait ? toFa(wait) + ' بازرسی منتظر' : 'بازرسی منتظری نیست', hot: !!wait, ok: !wait && !ncr}; }
      if(k === 'hse' || k === 'wh' || k === 'mc'){ const h = wsHint(k); if(!h || !h.t) return null; return {v: h.n != null ? toFa(h.n) : '', l: '', s: h.t, hot: !!h.hot, ok: !!h.ok}; }
    }catch(e){}
    return null;
  }
  const rvChart = (x, c) => x ? (x.pts ? rvSpark(x.pts, c) : x.bars ? rvBars(x.bars, c) : '') : '';
  const RV_STAR_I = icon('star');
  /* صفحهٔ آغاز گزارش‌ها؛ CH: {کلید: {ic, t, s}} از کاشی‌های نوع گزارش (فقط آنچه این نفر می‌بیند) */
  function rvLanding(CH){
    const K = Object.keys(CH), LV = {}; K.forEach(k => { LV[k] = rvLive(k); });
    let p = null, dl = ''; try{ p = pjCur(); }catch(e){} try{ dl = faDateLong(todayShamsi()) || ''; }catch(e){}
    let ph = ''; try{ ph = window.pjPhaseLabel ? window.pjPhaseLabel() : ''; }catch(e){}
    const on = PG_HELP.has('rep'), tips = PG_TIPS.rep || [];
    const kp = ['pc', 'hr', 'admin', 'qc', 'prc', 'hse'].filter(k => CH[k] && LV[k] && LV[k].v).slice(0, 4);
    const tile = k => { const x = LV[k];
      return [esc(x.v), esc(x.l || CH[k].t), '', x.hot ? 'warn' : '', 'data-lndview="' + esc(k) + '" title="' + esc(CH[k].t + ' — ' + x.s) + '"']; };
    const hero = '<section class="lr-h pg-hero' + (on ? ' help' : '') + '" data-pgkey="rep">' + (window.pgHeroPhHtml ? window.pgHeroPhHtml() : '')
      + (tips.length ? '<button type="button" class="pg-hg" data-pghelp="1" aria-expanded="' + on + '" title="راهنمای این بخش" aria-label="راهنمای این بخش">?</button>' : '')
      + '<div class="lr-top"><div class="lr-tt"><div class="lr-hd">' + (ph ? '<b>' + esc(ph) + '</b>' : '') + '<span title="' + esc(dl) + '">' + esc(dl) + '</span></div>'
      + '<h2 class="lr-ht">نبض پروژه</h2>' + (window.pgHeroCapHtml ? window.pgHeroCapHtml() : '') + '</div><label class="lr-q">' + icon('magnifying-glass') + '<input type="search" data-rvq="1" placeholder="جست‌وجوی گزارش… (مثلاً نفرات، صورت وضعیت، بتن)" aria-label="جست‌وجوی گزارش" autocomplete="off"></label></div>' + (window.pjChipHtml ? window.pjChipHtml() : '')
      + (tips.length ? '<ul class="pg-tips">' + tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '')
      + sumBar(kp.map(tile), {cls: 'inv'})
      + '</section>';
    /* گزارش‌های من: ستاره‌دارها، وگرنه پرکاربردها */
    const SV = window.starList('v').filter(k => CH[k]), auto = !SV.length;
    const PK = (auto ? pageHeroTop('v:', new Set(K), ['pc', 'hr', 'daily', 'admin', 'qc'], 4) : SV).slice(0, 8);
    const card = (k, i) => { const x = LV[k], c = rvC(k), ch = rvChart(x, c);
      return '<div class="lr-c' + (ch ? '' : ' nc') + '" role="button" tabindex="0" data-lndview="' + esc(k) + '" style="--c:' + c + ';--i:' + i + '">'
        + '<div class="lr-ch"><i class="ict">' + CH[k].ic + '</i><span><b title="' + esc(CH[k].t) + '">' + esc(CH[k].t) + '</b><small title="' + esc(CH[k].s || '') + '">' + esc(CH[k].s || '') + '</small></span>' + window.starBtn('v', k, 'lr-st') + '</div>'
        + (x && x.v ? '<div class="lr-cv"><span><b>' + esc(x.v) + '</b><small>' + esc(x.l || '') + '</small></span>' + ch + '</div>' : '<div class="lr-cv0">' + (x && x.s ? '' : 'باز کردن گزارش') + '</div>')
        + '<div class="lr-cf' + (x && x.hot ? ' hot' : x && x.ok ? ' ok' : '') + '"><span title="' + esc((x && x.s) || '') + '">' + esc((x && x.s) || 'به‌روز با آخرین داده‌ها') + '</span><i aria-hidden="true">‹</i></div></div>'; };
    const mine = PK.length ? '<section class="lr-m"><h3 class="lr-sh">' + RV_STAR_I + '<b>' + (auto ? 'پرکاربردها' : 'گزارش‌های من') + '</b><small>' + (auto ? 'با ستارهٔ هر گزارش، آن را اینجا نگه دارید' : 'با ستاره عوض می‌شود') + '</small></h3>'
      + '<div class="lr-mg">' + PK.map(card).join('') + '</div></section>' : '';
    /* همهٔ گزارش‌ها در دسته‌های جلدرنگی */
    const used = new Set();
    const row = (k, i) => { const x = LV[k], c = rvC(k), sub = x ? [x.v && x.l ? x.v + ' ' + x.l : '', x.s].filter(Boolean).join(' · ') : (CH[k].s || '');
      return '<div class="lr-r" role="button" tabindex="0" data-lndview="' + esc(k) + '" data-q="' + esc((CH[k].t + ' ' + (CH[k].s || '')).toLowerCase()) + '" style="--c:' + c + ';--i:' + i + '"><i class="ict m">' + CH[k].ic + '</i>'
        + '<span class="lr-rt"><b>' + esc(CH[k].t) + '</b><small class="' + (x && x.hot ? 'h' : x && x.ok ? 'ok' : '') + '" title="' + esc(sub) + '">' + esc(sub || ' ') + '</small></span>' + (x ? '<span class="lr-rs">' + rvChart(x, c) + '</span>' : '') + window.starBtn('v', k, 'ws-pin lr-pin') + '</div>'; };
    const grp = (t, g, ks) => { const L = ks.filter(k => CH[k] && !used.has(k)); L.forEach(k => used.add(k)); if(!L.length) return '';
      return '<section class="lr-g ' + hcOf('g:' + g) + '" data-g="' + g + '" style="--gc:' + secC('g:' + g) + '"><div class="lr-gcv"><span class="lr-cvw" aria-hidden="true">' + secI('g:' + g) + '</span><span class="lr-cvn">' + toFa(L.length) + ' گزارش</span><span class="lr-cvt"><i class="ict g m">' + secI('g:' + g) + '</i><b>' + esc(t) + '</b></span></div>'
        + '<div class="lr-gl">' + L.map(row).join('') + '</div></section>'; };
    const groups = (window.VIEW_GROUPS || []).map(g => grp(g[1], g[0], g[2])).join('') + grp('سایر گزارش‌ها', 'vetc', K);
    return '<div class="rv2">' + hero + mine + '<h3 class="lr-sh lr-all">همهٔ گزارش‌ها<small>' + toFa(K.length) + ' گزارش</small></h3><div class="lr-gg">' + groups + '</div>'
      + '<div class="lr-none" hidden>گزارشی با این نام نیست؛ واژهٔ دیگری بنویسید.</div></div>';
  }
  /* جست‌وجو در گزارش‌ها: ردیف‌ها و دسته‌های بی‌نتیجه پنهان؛ «گزارش‌های من» در حین جست‌وجو کنار می‌رود */
  document.addEventListener('input', e => { const q0 = e.target.closest && e.target.closest('[data-rvq]'); if(!q0) return;
    const box = q0.closest('.rv2'), q = q0.value.trim().toLowerCase(); if(!box) return; let any = false;
    box.querySelectorAll('.lr-g').forEach(g => { let n = 0; g.querySelectorAll('.lr-r').forEach(r => { const m = !q || r.dataset.q.indexOf(q) !== -1; r.hidden = !m; if(m) n++; }); g.hidden = !n; if(n) any = true; });
    box.classList.toggle('lr-qon', !!q); const no = box.querySelector('.lr-none'); if(no) no.hidden = any; });
  document.addEventListener('keydown', e => { if(e.key !== 'Enter' && e.key !== ' ') return; const t = e.target.closest && e.target.closest('.rv2 [data-lndview][role="button"]'); if(!t || t !== e.target) return; e.preventDefault(); t.click(); });
  /* نمودارهای سرصفحه فقط بار اول هر باز شدن کشیده می‌شوند. عددها از صفر نمی‌شمارند: تا پایان شمارش، عدد نادرست خوانده می‌شد */
  function rvFx(box){ const R = box && box.querySelector('.rv2'); if(!R || uiReduced()) return; R.classList.add('lr-in'); setTimeout(() => R.classList.remove('lr-in'), 900); }
  window.rvLanding = rvLanding; window.rvFx = rvFx;
  /* سربرگ رنگی هر گزارش (هم‌خانوادهٔ میز کار): بازگشت، آیکن، دسته، عنوان، توضیح و وضعیت زنده؛ ستاره، ارائه و چاپ/PDF روی همین کارت.
     کاشی «تغییر نوع» و دکمهٔ چاپ قبلی زیرش پنهان می‌شوند؛ تاریخ هم دکمهٔ روز/هفته/ماه قبل و بعد می‌گیرد. */
  function rvHeadSync(){
    const pn = document.getElementById('panelView'); if(!pn || pn.hidden) return;
    const cap = pn.querySelector('#viewKindCaps .kcap.on[data-kind]'), k = cap ? cap.dataset.kind : '';
    let h = pn.querySelector(':scope > :is(.rvh, .hub-bar)');
    if(!k){ if(h){ h.remove(); pn.classList.remove('rvh-on'); } return; }
    const show = pn.querySelector('#viewKindCaps .rk-show'), shOk = !!(show && !show.hidden);
    const x = rvLive(k), key = k + '|' + (x ? x.v + x.s : '') + '|' + shOk + '|' + (window.starHas('v', k) ? 1 : 0) + hmbMob();
    rvStepPut(); rvDated(k);
    if(h && h.__k === key) return;
    const b = cap.querySelector('.rk-tx b'), sm = cap.querySelector('.rk-tx small'), ic = secI('v:' + k), t = b ? b.textContent.trim() : '', c = rvC(k);
    const g = (window.VIEW_GROUPS || []).find(y => y[2].indexOf(k) !== -1);
    /* ۸۶۵: عوض کردن دسته وقتی سربرگ دیده می‌شود فقط محتوا را نرم جابه‌جا می‌کند؛ ورود کامل فقط بار اول */
    if(!h){ h = document.createElement('section'); h.className = 'rvh'; pn.prepend(h); }
    h.style.setProperty('--gc', c);
    const ib = (at, t, i) => '<button type="button" class="hub-ib" ' + at + ' title="' + t + '" aria-label="' + t + '">' + i + '</button>', mb = hmbMob(); h.className = mb ? 'rvh' : 'hub-bar';
    if(!mb) h.innerHTML = pgHead({h: pgHue('v:' + k), ic, g: g ? g[1] : 'گزارش‌ها', t, s: sm ? sm.textContent.trim() : '', live: x && x.s ? {t: (x.v && x.l ? x.v + ' ' + x.l + '، ' : '') + x.s, c: x.hot ? 'h' : x.ok ? 'ok' : ''} : null, back: ['data-rvback="1"', 'همهٔ گزارش‌ها'], star: ['v', k],
      acts: (shOk ? ib('data-rvshow="1"', 'ارائه: خلاصهٔ گزارش در چند اسلاید', icon('play')) : '') + ib('data-rvprint="1"', 'چاپ یا PDF همین گزارش', window.PR_IC || icon('printer'))});
    else h.innerHTML = pgBg() + '<span class="rvh-w" aria-hidden="true">' + ic + '</span><button type="button" class="rvh-bk" data-rvback="1" aria-label="بازگشت به گزارش‌ها" title="همهٔ گزارش‌ها">' + icon('caret-right') + '<span>همهٔ گزارش‌ها</span></button><span class="ict g xl rvh-i">' + ic + '</span>'
      + '<span class="rvh-tx"><small class="rvh-g">' + esc(g ? g[1] : 'گزارش‌ها') + '</small><b class="rvh-t" title="' + esc(t) + '">' + esc(t) + '</b>'
      + (sm ? '<span class="rvh-s' + (x && x.s ? ' sub' : '') + '" title="' + esc(sm.textContent.trim()) + '">' + esc(sm.textContent.trim()) + '</span>' : '')
      + (x && x.s ? '<em class="rvh-h' + (x.hot ? ' hot' : x.ok ? ' ok' : '') + '"><i></i><span title="' + esc((x.v && x.l ? x.v + ' ' + x.l + ' · ' : '') + x.s) + '">' + esc((x.v && x.l ? x.v + ' ' + x.l + ' · ' : '') + x.s) + '</span></em>' : '') + '</span>'
      + '<span class="rvh-a">' + window.starBtn('v', k, 'rvh-st')
      + (shOk ? '<button type="button" class="rvh-b" data-rvshow="1" title="خلاصهٔ گزارش در چند اسلاید">' + icon('play') + '<span>ارائه</span></button>' : '')
      + '<button type="button" class="rvh-b rvh-pr" data-rvprint="1" title="چاپ یا PDF همین گزارش">' + (window.PR_IC || '') + '<span>چاپ / PDF</span></button></span>';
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
    let h = av.querySelector(':scope > :is(.rvh, .hub-bar)');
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
    const key = k + '|' + S.map(x => x[2]).join(',') + '|' + fq + '|' + addOk + addT + '|' + (window.starHas('a', k) ? 1 : 0) + hmbMob();
    if(h && h.__k === key) return;
    const b = cat.querySelector('.acat-tx b'), ic = secI(k), n = cat.querySelector('.acat-n'), la = cat.querySelector('.acat-last');
    const t = b ? b.textContent.trim() : k, c = secC(k);
    const g = DS_G.find(y => y[2].indexOf(k) !== -1);
    const tot = n ? n.textContent.trim() : '', last = la && la.querySelector('b') ? ((la.querySelector('u') || {}).textContent || 'آخرین') + ' ' + la.querySelector('b').textContent.trim() : '';
    const sub = [tot && tot !== '…' ? tot + ' سند' : '', last].filter(Boolean).join(' · ');
    /* ۸۶۵: عوض کردن دسته وقتی سربرگ دیده می‌شود فقط محتوا را نرم جابه‌جا می‌کند؛ ورود کامل فقط بار اول */
    if(!h){ h = document.createElement('section'); h.className = 'rvh dvh'; }
    /* ۸۶۲ — مثل میز کار: اول سربرگ رنگی، بعد نوار دسته‌ها به شکل زبانه‌های پوشه‌ای چسبیده به کارت فهرست */
    const C = av.querySelector('#admCats'); if(C && h.nextElementSibling !== C) C.before(h); else if(!C && h.parentNode !== av) av.prepend(h);
    h.style.setProperty('--gc', c);
    const mb = hmbMob(); h.className = mb ? 'rvh dvh' : 'hub-bar';
    if(!mb) h.innerHTML = pgHead({h: pgHue(k), ic, g: 'اسناد', t, s: sub.replace(' · ', '، '), back: ['data-dvback="1"', 'همهٔ اسناد'], star: ['a', k],
      mid: S.length ? '<span class="hub-sg">' + S.map(x => '<button type="button" class="' + (x[2] && x[3] ? x[3] : '') + (fq === x[0] ? ' on' : '') + '" data-dvf="' + x[0] + '" aria-pressed="' + (fq === x[0]) + '" title="' + esc(fq === x[0] ? 'برداشتن فیلتر «' + x[1] + '»' : 'فقط «' + x[1] + '»') + '">' + esc(x[1]) + '<b>' + toFa(x[2]) + '</b></button>').join('') + '</span>' : '',
      acts: addOk ? phdGo('data-dvadd="1"', addT || 'ثبت تازه') : k === 'trn' ? phdGo('data-arctrnnew="1"', 'ترنسمیتال تازه') : ''});
    else h.innerHTML = pgBg() + '<span class="rvh-w" aria-hidden="true">' + ic + '</span><button type="button" class="rvh-bk" data-dvback="1" aria-label="بازگشت به اسناد" title="همهٔ بخش‌های اسناد">' + icon('caret-right') + '<span>اسناد</span></button><span class="ict g xl rvh-i">' + ic + '</span>'
      + '<span class="rvh-tx"><small class="rvh-g">' + esc(g ? g[1] : 'اسناد و دفتر فنی') + '</small><b class="rvh-t" title="' + esc(t) + '">' + esc(t) + '</b>'
      + (sub ? '<span class="rvh-s" title="' + esc(sub) + '">' + esc(sub) + '</span>' : '')
      + (S.length ? '<span class="dvh-st">' + S.map(x => '<button type="button" class="' + (x[2] && x[3] ? x[3] : '') + (fq === x[0] ? ' on' : '') + (x[2] ? '' : ' z') + '" data-dvf="' + x[0] + '" aria-pressed="' + (fq === x[0]) + '" title="' + esc(fq === x[0] ? 'برداشتن فیلتر «' + x[1] + '»' : 'فقط «' + x[1] + '»') + '"><b>' + toFa(x[2]) + '</b>' + esc(x[1]) + '</button>').join('') + '</span>' : '') + '</span>'
      + '<span class="rvh-a">' + window.starBtn('a', k, 'rvh-st')
      + (addOk ? '<button type="button" class="rvh-b rvh-pr" data-dvadd="1" title="' + esc(addT || 'ثبت تازه') + '">' + icon('plus') + '<span>' + esc(addT || 'ثبت تازه') + '</span></button>' : '') + '</span>';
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

