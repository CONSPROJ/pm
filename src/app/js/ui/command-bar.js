  /* ۸۵۶: نوار فرمان یکپارچه — کارهای هر بخش در «⋯»؛ هر گزینه همان دکمهٔ اصلی را می‌زند، پس رفتار و دسترسی‌ها دست نمی‌خورد */
  (function(){
    const BARS = [['.wk-top', '.wk-tools'], ['.wh-bar', '.wh-tba'], ['#tkViewBar', '.tk-tba']];
    /* ۸۶۳ — کپسول فیلتر یونیورسال: هر ردیف فیلتر فهرست در هر جای سایت برچسب data-ui="chips" می‌گیرد و فقط یک شکل دارد
       (docs/FILTERS_UNIFY.md). ردیف تازه = یک کلاس در این فهرست، یا مستقیم data-ui="chips" در HTML. */
    const CHIP_ROWS = '.wm2-roles, .hr-qk, .mdr-f, .fxq-seg, .wk-filters, .arc-chips, .aq-ch, .tkc-chips, .hsl-f, .prl-f, .rg-chips, .ibx-tf, .gx-chips, .lv-tabs, .ltr-scs, .hr-chips, .mr-ff, .ulx-chips, .org-fl, .lf-flt, .spf-locs, .gt-vw, .sp-scopes, .cr-sort';
    const CHIP_KIDS = '.dc-f, .hrd-c, .ds-st, .adm-xchip';
    const CHIPS = '[data-ui="chips"]';
    /* نوار شاخص بالای فهرست‌ها (کاشی‌های شمارش) — data-ui="stats" */
    const STATS_ROWS = '.wh-kpis, .mdr-kpi, #taskInner > .tkc, .arh-ks, .wm3-kpi, .hrs-kpi';
    const NUM = /^[\s۰-۹0-9٬,+]+$/, ZERO = /^[\s۰0]+$/;
    /* سوییچ نما (فهرستی/کارتی، روزانه/ساعتی، شبکه/طبقه/زمان، …) — کنترل تکه‌ای یکتا: data-ui="seg" */
    const SEG_ROWS = '.admview-seg, .lv-seg, .gx-seg, .ogc-seg, .bld-modes, .ibm-seg, .cwk-sw, .hdb2-vs, .dk-seg, .dk-seg2, .mr-seg, .hs-seg, .ltr-seg:not(.ltr-seg3), .um-fold, .gt-seg, .rc-per, .ax-sw, .pc-seg';
    function tagChips(){
      qsLive(SEG_ROWS).forEach(r => { if(r.dataset.ui !== 'seg' && r.dataset.ui !== 'chips') r.dataset.ui = 'seg'; });
      document.querySelectorAll('[data-ui="seg"] > button').forEach(b => { const ns = Array.from(b.children).filter(c => c.matches('em, i, u, b, small, .n') && NUM.test(c.textContent || '') && (c.textContent || '').trim()); const n = ns[ns.length - 1]; if(n && !n.hasAttribute('data-cn')) n.setAttribute('data-cn', ''); });
      qsLive(CHIP_ROWS).forEach(r => { if(r.dataset.ui !== 'chips') r.dataset.ui = 'chips'; });
      qsLive(STATS_ROWS).forEach(r => { if(r.dataset.ui !== 'stats') r.dataset.ui = 'stats'; });
      qsLive(CHIP_KIDS).forEach(b => { const r = b.parentElement; if(r && r.dataset.ui !== 'chips') r.dataset.ui = 'chips'; });
      /* شمار هر کپسول (آخرین em/i/u/b عددی) نشانهٔ data-cn می‌گیرد تا همه‌جا بعد از نام بنشیند؛ صفرِ غیرفعال کم‌رنگ می‌شود */
      document.querySelectorAll('[data-ui="chips"] > button').forEach(b => {
        const ns = Array.from(b.children).filter(c => c.matches('em, i, u, b, small, .n') && NUM.test(c.textContent || '') && (c.textContent || '').trim());
        const n = ns[ns.length - 1]; if(n && !n.hasAttribute('data-cn')) n.setAttribute('data-cn', '');
        const z = !!n && ZERO.test(n.textContent) && !b.classList.contains('on');
        if(z !== b.classList.contains('is-zero') && (z || b.dataset.cz)){ b.classList.toggle('is-zero', z); if(z) b.dataset.cz = '1'; } });
    }
    const DOTS = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>';
    const SV = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
    const FB = [[/چاپ|PDF|پی‌دی‌اف/i, '<path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>'], [/دوره|بازه/, '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>']];
    const vis = b => !b.hidden && getComputedStyle(b).display !== 'none';
    function items(g){ return Array.from(g.querySelectorAll('button, a')).filter(vis); }
    function label(b){ const sp = b.querySelector('span'); const t = ((sp ? sp.firstChild && sp.firstChild.nodeType === 3 ? sp.firstChild.textContent : sp.textContent : b.textContent) || '').trim(); return t || b.title || b.getAttribute('aria-label') || ''; }
    let cur = null;
    /* fast: پنجره بی‌حرکت برداشته می‌شود و پس‌زمینهٔ گوشی برمی‌گردد تا پنجرهٔ بعدی همان گروه جای آن را بگیرد */
    function close(fast){ if(!cur) return; const c = cur; cur = null; c.btn.setAttribute('aria-expanded', 'false'); const g = c.btn.closest('.ut'); if(g) utInd(g, null); if(c.pop.__done) try{ c.pop.__done(); }catch(e){}
      document.removeEventListener('keydown', c.key, true); window.removeEventListener('resize', close); window.removeEventListener('scroll', c.scr, true);
      if(fast === true){ c.pop.remove(); return c.bd; }
      c.pop.classList.remove('in'); if(c.bd) c.bd.classList.remove('in');
      setTimeout(() => { c.pop.remove(); if(c.bd) c.bd.remove(); }, 330); }
    /* ۸۶۶ — هر کار «⋯» بر اساس کارش یک نوع دارد (خروجی PDF، اکسل، بارگذاری، چاپ، دانلود، ارائه): نماد، رنگ و برچسب یکتا در کل سایت */
    const IO_IC = {pdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
      xls: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M4 9h16M4 15h16M10 3v18"/>', up: '<path d="M12 20V9m-4.5 4.5L12 9l4.5 4.5M5 4h14"/>',
      dl: '<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14"/>', print: '<path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>',
      show: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'};
    function ioKind(t){ t = String(t || ''); const xl = /اکسل|Excel|xlsx|CSV/i.test(t), csv = /CSV/i.test(t);
      if(/PDF|پی‌دی‌اف/i.test(t)) return {k: 'pdf', tag: 'PDF'};
      if(/بارگذاری|آپلود|ورود از|انتخاب فایل|وارد کردن/.test(t) && !/دانلود/.test(t)) return {k: 'up', tag: xl ? 'XLSX' : ''};
      if(xl) return {k: 'xls', tag: csv ? 'CSV' : 'XLSX'};
      if(/چاپ|پرینت/.test(t)) return {k: 'print', tag: ''};
      if(/دانلود|خروجی|دریافت فایل/.test(t)) return {k: 'dl', tag: ''};
      if(/ارائه/.test(t)) return {k: 'show', tag: ''};
      return null; }
    const IO_G = {pdf: 0, xls: 0, print: 0, dl: 0, up: 1}, IO_GT = ['خروجی', 'ورود', 'بیشتر'];
    function open(btn, g){
      const list = (g ? items(g) : []).concat(mxEntries(btn)); if(!list.length) return;
      const rows = list.map(b => { const fake = !!b.__mxFake, tx = fake ? b.t : label(b), sub = fake ? b.sub : (b.title && b.title !== tx ? b.title : ''), K = ioKind(tx + ' ' + (fake ? '' : b.title || ''));
        return {b, fake, tx, sub, K, grp: K && K.k in IO_G ? IO_G[K.k] : 2}; });
      /* ترتیب گروه‌ها ثابت؛ ترتیب درون هر گروه همان ترتیب خود بخش */
      const G = [0, 1, 2].map(n => rows.filter(r => r.grp === n)).filter(x => x.length);
      openPop(btn, 'کارها', pop => { let k = 0; G.forEach((rs, gi) => {
        if(G.length > 1){ const h = document.createElement('div'); h.className = 'cb-h' + (gi ? ' sep' : ''); h.textContent = IO_GT[rs[0].grp]; pop.appendChild(h); }
        rs.forEach(r => { const b = r.b, it = document.createElement('button'); it.type = 'button'; it.className = 'cb-it'; it.setAttribute('role', 'menuitem'); it.style.setProperty('--i', k++); if(!r.fake && b.disabled) it.disabled = true;
          const own = r.fake ? r.b.ic : (b.querySelector('svg') || {}).outerHTML; const fb = FB.find(x => x[0].test(r.tx));
          const ic = r.K ? SV(IO_IC[r.K.k]) : (own || SV(fb ? fb[1] : '<circle cx="12" cy="12" r="3"/>'));
          const badge = r.fake ? '' : (b.querySelector('span b') || {}).textContent;
          if(r.K) it.dataset.k = r.K.k;
          it.innerHTML = '<i>' + ic + '</i><span><b></b>' + (r.sub ? '<small></small>' : '') + '</span>' + (r.K && r.K.tag ? '<em class="cb-tag"></em>' : badge ? '<em></em>' : '');
          it.querySelector('b').textContent = r.tx; if(r.sub) it.querySelector('small').textContent = r.sub; const em = it.querySelector('em'); if(em) em.textContent = r.K && r.K.tag ? r.K.tag : badge;
          it.addEventListener('click', () => { close(); if(r.fake) b.run(); else b.click(); }); pop.appendChild(it); }); }); });
    }
    /* پنجرهٔ مشترک «⋯» و «فیلتر»: دسکتاپ منوی کوچک کنار دکمه، گوشی برگهٔ پایینی؛ fill محتوا را می‌سازد */
    function openPop(btn, title, fill, cls){
      /* بخش دیگری از همان گروه ابزار: همان قاب به شکل تازه می‌لغزد (بسته و باز نمی‌شود) */
      let from = null, bd0 = null;
      if(cur){ const same = cur.btn === btn, ug = btn.closest('.ut'); if(!same && ug && cur.btn.closest('.ut') === ug){ from = cur.pop.getBoundingClientRect(); bd0 = close(true); } else { close(); if(same) return; } }
      const phone = innerWidth < 760;
      const pop = document.createElement('div'); pop.className = 'cb-pop ' + (phone ? 'sh' : 'dd') + (cls ? ' ' + cls : ''); pop.setAttribute('role', 'menu');
      pop.innerHTML = '<h4></h4>'; pop.firstChild.textContent = title;
      fill(pop);
      /* عنوان برگه و سرگروه اول یکی است: یک بار */
      const h1 = pop.children[1]; if(h1 && h1.matches('.uf-h, .cb-h') && h1.textContent.trim() === title) h1.textContent = '';
      /* پنجرهٔ «نما»ی اسناد (جدا از این موتور) هم‌زمان باز نمی‌ماند */
      const avb = document.getElementById('admViewBar'); if(avb && avb.classList.contains('pop')){ avb.classList.remove('pop'); const ab = document.getElementById('admViewBtn'); if(ab){ ab.classList.remove('on'); ab.setAttribute('aria-expanded', 'false'); } }
      let bd = bd0 || null;
      if(phone && !bd){ bd = document.createElement('div'); bd.className = 'cb-bd'; bd.addEventListener('click', () => close()); document.body.appendChild(bd); }
      if(from) pop.classList.add('in', 'mo');
      document.body.appendChild(pop);
      /* دکمه داخل پنجرهٔ بالاتر (مودال): منو بالای همان لایه */
      let zb = 0; for(let x = btn; x && x !== document.body; x = x.parentElement){ const v = parseInt(getComputedStyle(x).zIndex, 10); if(v > zb) zb = v; }
      if(zb >= 2400){ pop.style.zIndex = zb + 2; if(bd) bd.style.zIndex = zb + 1; }
      /* راست‌چین: لبهٔ راست پنجره روی لبهٔ راست دکمه؛ اگر جا نبود، چپ‌چین */
      if(!phone){ const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight; let x = r.right - w, y = r.bottom + 6; if(x < 8) x = r.left;
        if(x + w > innerWidth - 8) x = innerWidth - 8 - w; if(x < 8) x = 8; if(y + h > innerHeight - 8) y = Math.max(8, r.top - 6 - h);
        pop.style.left = x + 'px'; pop.style.top = y + 'px'; pop.style.transformOrigin = Math.round(r.left + r.width / 2 - x) + 'px ' + (y >= r.bottom ? '0' : '100%'); }
      if(from){ const to = pop.getBoundingClientRect(), L = pop.style.left, T = pop.style.top;
        if(phone){ pop.style.height = from.height + 'px'; } else Object.assign(pop.style, {left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px'});
        pop.style.overflow = 'hidden'; void pop.offsetWidth; pop.classList.add('mo-go');
        if(phone) pop.style.height = to.height + 'px'; else Object.assign(pop.style, {left: L, top: T, width: to.width + 'px', height: to.height + 'px'});
        setTimeout(() => { pop.classList.remove('mo', 'mo-go'); pop.style.width = ''; pop.style.height = ''; pop.style.overflow = ''; }, 300); }
      const key = e => { if(e.key === 'Escape'){ e.stopPropagation(); close(); btn.focus(); } };
      const scr = e => { if(!phone && !pop.contains(e.target)) close(); };
      document.addEventListener('keydown', key, true); window.addEventListener('resize', close); window.addEventListener('scroll', scr, true);
      setTimeout(() => document.addEventListener('pointerdown', function out(e){ if(!cur || cur.pop !== pop){ document.removeEventListener('pointerdown', out, true); return; } if(!pop.contains(e.target) && !btn.contains(e.target)){ document.removeEventListener('pointerdown', out, true); close(); } }, true), 0);
      cur = {btn, pop, bd, key, scr}; btn.setAttribute('aria-expanded', 'true'); { const ug = btn.closest('.ut'); if(ug) utInd(ug, null); }
      requestAnimationFrame(() => { pop.classList.add('in'); if(bd) bd.classList.add('in'); const f = pop.querySelector('.cb-it:not([disabled])'); if(f && !phone) f.focus({preventScroll: true}); });
    }
    function edges(el){ const br = el.getBoundingClientRect(); let lo = Infinity, hi = -Infinity;
      Array.from(el.children).forEach(c => { const r = c.getBoundingClientRect(); if(r.width){ lo = Math.min(lo, r.left); hi = Math.max(hi, r.right); } });
      if(lo < br.left - 3) el.dataset.ftl = '1'; else delete el.dataset.ftl; if(hi > br.right + 3) el.dataset.ftr = '1'; else delete el.dataset.ftr; }
    /* ۸۶۵ — کارهای جانبی (اکسل، PDF، چاپ، ورود/خروجی، ارائه) در کل سایت داخل «⋯» (docs/SITE_UNIFY.md).
       دکمهٔ اصلی سر جایش می‌ماند ولی پنهان (data-mx)؛ گزینهٔ منو همان دکمه را می‌زند، پس رفتار و دسترسی همان است.
       دکمه‌های سربرگ صفحه به «⋯»ی نوار جست‌وجوی همان صفحه می‌روند؛ بقیه «⋯»ی خود همان نوار را می‌گیرند. */
    const MX_ATTR = '[data-mxsel], [data-xlhub], [data-wup], [data-wdl], [data-admxtg], [data-hslpdf], [data-hsrep], .rvh-b:not(.rvh-pr), [data-rvprint], .ws-bxl, [data-mdrseed]';
    const MX_TX = /^(?:[+↓↑]\s*)?(?:اکسل|Excel|PDF|چاپ|دانلود|بارگذاری از|ورود از|خروجی|ارائه|پرینت)/i;
    const MX_NO = 'form, .cb-pop, .nf, tr, li, [data-id], .modal-foot, .fx-foot, .adm-xbar, .wh-tba, .tk-tba, .wk-tools, .uf-pop, [contenteditable], .sb, .app-head, #tabBar, .rvh-st, .wmh-st';
    const MX_HERO = '.wmh-a, .rvh-a';
    const isMx = b => { if(b.closest(MX_NO) || b.matches('.cb-more, .uf-btn, .uv-btn, .ur-btn, .rvh-pr:not([data-rvprint]), .ws-badd, #admNewBtn, #vbPrint')) return false; if(b.matches(MX_ATTR)) return true;
      const t = (b.textContent || b.title || '').replace(/\s+/g, ' ').trim(); return t.length > 0 && t.length <= 28 && MX_TX.test(t); };
    /* «⋯»ی اصلی هر صفحه: نوار جست‌وجو/فیلتر همان صفحه */
    const pageMore = from => { const pg = from.closest('#adminView, #panelTasks, #panelView, #panelWrite, .page, .modal') || document.body;
      return Array.from(pg.querySelectorAll('.cb-more')).find(m => shown(m) && !m.closest(MX_HERO)) || null; };
    function mxEntries(m){ const L = (m.__mx || []).filter(b => b.isConnected); const out = [];
      L.forEach((b, i) => {
        if(b.matches('[data-admxtg]')){ const x = b.parentElement && b.parentElement.querySelector('.adm-xbar'); if(!x) return;
          const pick = () => { let k = ''; try{ k = admCat || ''; }catch(e){} const ch = x.querySelector('.adm-xchip[data-admxk="' + (k && k !== 'all' ? k : 'all') + '"]') || x.querySelector('.adm-xchip[data-admxk="all"]'); if(ch) ch.click(); };
          [['xls', 'خروجی Excel', 'همین بخش، برای ویرایش و تحلیل'], ['pdf', 'خروجی PDF', 'نسخهٔ چاپی با سربرگ']].forEach(([k, tt, sub], j) => { const h = x.querySelector('[data-admx="' + k + '"]'); if(!h) return;
            out.push({__mxFake: 1, __mxSep: !out.length, t: tt, sub, ic: (h.querySelector('svg') || {}).outerHTML || '', run: () => { pick(); h.click(); }}); });
          const im = x.querySelector('[data-xlhub]'); if(im) out.push({__mxFake: 1, t: 'ورود از اکسل', sub: 'افزودن گروهی از فایل', ic: (im.querySelector('svg') || {}).outerHTML || '', run: () => im.click()});
          return; }
        if(!out.length) b.__mxSep = 1; else b.__mxSep = 0; out.push(b); });
      return out; }
    function moreFor(bar){ let m = bar.__cbm && bar.__cbm.isConnected ? bar.__cbm : bar.querySelector(':scope > .cb-more'); if(m){ bar.__cbm = m; return m; }
      m = document.createElement('button'); m.type = 'button'; m.className = 'cb-more mx-more'; m.setAttribute('aria-haspopup', 'menu'); m.setAttribute('aria-expanded', 'false'); m.setAttribute('aria-label', 'کارهای بیشتر'); m.title = 'کارهای بیشتر'; m.innerHTML = DOTS; bar.__cbm = m; m.__bar = bar;
      m.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const p = m.__bar, bs = p && BARS.find(([s]) => p.matches(s)); open(m, bs ? p.querySelector(':scope > ' + bs[1]) : null); }); return m; }
    function mxScan(){
      const G = new Map();
      document.querySelectorAll('button, a[role="button"]').forEach(b => { const w = b.closest('.adm-xwrap'), el = w || b, host = el.parentElement; if(!host || !shown(host)) return;
        if(el.dataset.mx !== '1' && !shown(b)) return; if(!isMx(b)) return; if(!G.has(host)) G.set(host, []); G.get(host).push(b); });
      const T = new Map(), add = (m, list) => { if(!T.has(m)) T.set(m, []); T.get(m).push(...list); };
      /* اول نوارهای خود صفحه، بعد سربرگ (که به «⋯»ی نوار صفحه می‌رود) */
      const hero = [], rest = []; G.forEach((list, host) => (host.matches(MX_HERO) ? hero : rest).push([host, list]));
      rest.forEach(([host, list]) => { const m = moreFor(host); if(!m.isConnected){ const first = list[0].closest('.adm-xwrap') || list[0]; const v = host.querySelector(':scope > .uv-btn, :scope > #admViewBtn') || host.querySelector(':scope > .uf-btn'); if(v) v.after(m); else first.before(m); } add(m, list); });
      hero.forEach(([host, list]) => { let m = pageMore(host);
        if(!m){ const pg = host.closest('#adminView, #panelTasks, #panelView, #panelWrite, .page') || document.body; const bar = Array.from(pg.querySelectorAll('.wh-bar, #tkViewBar, .wk-top, .adm-srch .ftb, .rg-tools, .arc-bar')).find(shown);
          if(bar){ m = moreFor(bar); if(!m.isConnected) bar.appendChild(m); } else { m = moreFor(host); if(!m.isConnected) host.prepend(m); } }
        add(m, list); });
      T.forEach((list, m) => { m.__mx = list; list.forEach(b => { const el = b.closest('.adm-xwrap') || b; if(el.dataset.mx !== '1') el.dataset.mx = '1'; }); });
      document.querySelectorAll('.cb-more').forEach(m => { if(m.__mx && !T.has(m)){ m.__mx = null; if(m.classList.contains('mx-more')) m.remove(); } });
    }
    /* ۸۶۴ — دکمهٔ یکتای «فیلتر» (docs/FILTERS_UNIFY.md): هر ردیف کپسول فیلتر فهرست و هر سوییچ نما در کل سایت
       داخل یک دکمه کنار جست‌وجوی همان بخش جمع می‌شود. ردیف اصلی دست نمی‌خورد (فقط پنهان، data-uf)؛ هر گزینهٔ پنجره
       همان دکمهٔ اصلی را می‌زند، پس منطق فیلتر، شمارش و دسترسی هر بخش همان است که بود. فیلتر فعال = نشانهٔ «×» کنار دکمه. */
    const UF_CHIPS = '.wm2-roles, .fxq-seg, .mdr-f, .wk-filters, .arc-chips, .aq-ch, .tkc-chips, .hsl-f, .prl-f, .rg-chips, .ibx-tf, .gx-chips, .ltr-scs, .hr-chips, .mr-ff, .ulx-chips, .org-fl, .lf-flt, .spf-locs, .gt-vw';
    const UF_VIEW = '.admview-seg, .gx-seg, .ogc-seg, .cr-sort, .arc-vw, #wrkHrsCaps';
    /* ترتیب همیشه داخل «نما»: هر <select data-ui="sort"> کنار جست‌وجو گزینه‌هایش را در همان پنجره می‌آورد و خودش پنهان می‌شود */
    const UF_SORT = 'select[data-ui="sort"]';
    const sortEl = x => (x.parentElement && x.parentElement.tagName === 'LABEL' && !x.parentElement.querySelector(UF_Q)) ? x.parentElement : x;
    const UF_NO = 'form, .cb-pop, #admViewBar, .fd-body, .lv-grid, .ib-form, .nf';
    const UF_Q = 'input[type="search"], input.sd-in, #wrkSearch';
    const UF_BOX = '.fdrawer, label, .arc-q, .wk-search, .la-q, .fxq-q, .prl-q, .ax-q';
    const UF_TT = {'cr-sort': 'ترتیب', 'arc-vw': 'نوع نما', 'wrk-caps': 'بازه'};
    const FI = SV('<path d="M4 6h16M7 12h10M10 18h4"/>');
    const VI = SV('<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>');
    /* ۸۶۵ — خلاصهٔ آمار (کاشی‌های شمارش بالای فهرست): هر کس از «نما» روشن/خاموش می‌کند؛ پیش‌فرض با can('ui.stats') */
    const UV_K = 'siteLogM.uvStats.v1';
    const stKey = s => { const a = s.closest('[id$="Area"], [id]'); let u = ''; try{ u = activeUserName(); }catch(e){} return u + '|' + (a ? a.id : 'x'); };
    const stGet = s => { let m = {}; try{ m = JSON.parse(localStorage.getItem(UV_K) || '{}') || {}; }catch(e){} const k = stKey(s); if(k in m) return !!m[k]; try{ return typeof can !== 'function' || !!can('ui.stats'); }catch(e){ return true; } };
    const stSet = (s, v) => { let m = {}; try{ m = JSON.parse(localStorage.getItem(UV_K) || '{}') || {}; }catch(e){} m[stKey(s)] = v ? 1 : 0; try{ localStorage.setItem(UV_K, JSON.stringify(m)); }catch(e){} };
    const shown = e => !!(e && e.getClientRects().length);
    const isOn = b => b.classList.contains('on') || b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-pressed') === 'true';
    function optLabel(b){ const c = b.querySelector('[data-cn]'); let t = ''; b.childNodes.forEach(n => { if(n !== c && !(n.matches && n.matches('svg, .aq-d, [aria-hidden="true"]'))) t += n.textContent; }); return t.replace(/\s+/g, ' ').trim(); }
    /* گروه‌های یک ردیف: هر چیزِ غیر دکمه (جداکننده) گروه تازه می‌سازد */
    function groups(r){ const G = []; let g = [];
      Array.from(r.children).forEach(c => { if(c.matches('button, [role="tab"]')){ if(!c.hidden) g.push(c); } else if(g.length){ G.push(g); g = []; } });
      if(g.length) G.push(g); return G.filter(x => x.length > 1); }
    /* پیش‌فرض گروه = «همه…»؛ گروهی که «همه» ندارد کلید روشن/خاموش است و پیش‌فرضش «هیچ‌کدام» */
    const allOf = g => g.find(b => /^همه/.test(optLabel(b)));
    function hostOf(r){ let a = r.parentElement;
      for(let i = 0; i < 5 && a && a !== document.body; i++, a = a.parentElement){
        const q = Array.from(a.querySelectorAll(UF_Q)).find(x => shown(x) && !x.closest(UF_NO.replace(', .fd-body', '')) && !r.contains(x)); if(!q) continue;
        const box = q.closest(UF_BOX) || q; if(!box.parentElement) return null;
        /* بخش‌هایی که پنل «فیلترهای بیشتر» خودشان را دارند (فعالیت‌ها، اسناد): دکمهٔ آن پنل جای خود را به دکمهٔ یکتا می‌دهد */
        const adv = box.classList.contains('fdrawer') ? Array.from(box.parentElement.children).find(x => x !== box && x.classList.contains('fdrawer') && !x.classList.contains('sd2')) : null;
        /* دکمه جای دکمهٔ پنل قدیمی می‌نشیند (همان خانهٔ چیدمان)، نه کنار آن */
        return adv ? {bar: adv, box: null, adv} : {bar: box.parentElement, box, adv: null}; }
      return null; }
    function ufFill(btn){ return pop => {
      const S = btn.__uf, add = (cls, html) => { const d = document.createElement('div'); d.className = cls; if(html) d.textContent = html; pop.appendChild(d); return d; };
      let k = 0; const it = (b, on, extra) => { const o = document.createElement('button'); o.type = 'button'; o.className = 'cb-it uf-o' + (on ? ' on' : '') + (extra || ''); o.setAttribute('role', 'menuitemradio'); o.setAttribute('aria-checked', on ? 'true' : 'false'); o.style.setProperty('--i', k++);
        const c0 = b.querySelector('[data-cn]'), c = c0 && !ZERO.test(c0.textContent) ? c0 : null; o.innerHTML = '<i></i><span><b></b></span>' + (c ? '<em></em>' : ''); o.querySelector('b').textContent = optLabel(b); if(c) o.querySelector('em').textContent = c.textContent.trim();
        if(b.classList.contains('is-zero') || b.classList.contains('z')) o.classList.add('z'); if(b.matches('.hot, .bad, .alert, .late')) o.classList.add('hot');
        o.addEventListener('click', () => { close(); if(!isOn(b) || !allOf(g0(b))) b.click(); }); return o; };
      const g0 = b => (S.rows.map(groups).flat().find(g => g.includes(b)) || [b]);
      S.rows.forEach((r, ri) => groups(r).forEach((g, gi) => { add('uf-h', UF_TT[Array.from(r.classList).find(c => UF_TT[c])] || (ri || gi ? '' : 'فیلتر')).classList.toggle('sep', !!(ri || gi));
        const on = g.find(isOn) || allOf(g); g.forEach(b => pop.appendChild(it(b, b === on))); }));
      const act = S.act.length;
      if(S.adv || act){ add('cb-sep');
        if(S.adv){ const t = S.adv.querySelector('.fd-toggle'); const n = ((t && t.querySelector('.fd-n')) || {}).textContent || ''; const o = document.createElement('button'); o.type = 'button'; o.className = 'cb-it uf-more'; o.innerHTML = '<i>' + SV('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>') + '</i><span><b>فیلترهای بیشتر</b></span>' + (n.trim() ? '<em></em>' : '');
          if(n.trim()) o.querySelector('em').textContent = n.trim(); o.addEventListener('click', () => { close(); if(t){ t.__ufok = 1; t.click(); t.__ufok = 0; } }); pop.appendChild(o); }
        if(act){ const o = document.createElement('button'); o.type = 'button'; o.className = 'cb-it uf-clr'; o.innerHTML = '<i>' + SV('<path d="M6 6l12 12M18 6L6 18"/>') + '</i><span><b>برداشتن فیلترها</b></span>'; o.addEventListener('click', () => { close(); btn.__uf.act.forEach(([, d]) => d.click()); }); pop.appendChild(o); } }
    }; }
    function uvFill(btn){ return pop => {
      const S = btn.__uf, add = (cls, html) => { const d = document.createElement('div'); d.className = cls; if(html) d.textContent = html; pop.appendChild(d); return d; };
      S.views.forEach((r, i) => { add('uf-h' + (i ? ' sep' : ''), UF_TT[Array.from(r.classList).find(c => UF_TT[c])] || 'نما'); const sg = add('uf-seg');
        groups(r).flat().forEach(b => { const o = document.createElement('button'); o.type = 'button'; o.className = isOn(b) ? 'on' : ''; o.innerHTML = b.innerHTML; o.querySelectorAll('[data-cn]').forEach(x => x.remove());
          /* دکمهٔ فقط‌نماد (فهرست/کاشی) در پنجره نامش را هم دارد */
          if(!o.textContent.trim() && b.title){ const t = document.createElement('span'); t.textContent = b.title; o.appendChild(t); }
          o.addEventListener('click', () => { close(); if(!isOn(b)) b.click(); }); sg.appendChild(o); }); });
      (S.sorts || []).forEach((sel, i) => { add('uf-h' + (i || S.views.length ? ' sep' : ''), 'ترتیب'); let k = 0;
        Array.from(sel.options).filter(op => !op.disabled && !op.hidden).forEach(op => { const on = op.selected; const o = document.createElement('button'); o.type = 'button'; o.className = 'cb-it uf-o' + (on ? ' on' : ''); o.setAttribute('role', 'menuitemradio'); o.setAttribute('aria-checked', on ? 'true' : 'false'); o.style.setProperty('--i', k++);
          o.innerHTML = '<i></i><span><b></b></span>'; o.querySelector('b').textContent = op.textContent.trim();
          o.addEventListener('click', () => { close(); if(sel.value === op.value) return; sel.value = op.value; sel.dispatchEvent(new Event('change', {bubbles: true})); }); pop.appendChild(o); }); });
      if(S.stats){ const s = S.stats; add('uf-h' + (S.views.length || (S.sorts || []).length ? ' sep' : ''), 'نمایش');
        const o = document.createElement('button'); o.type = 'button'; o.className = 'cb-it uv-sw' + (stGet(s) ? ' on' : ''); o.setAttribute('role', 'menuitemcheckbox'); o.setAttribute('aria-checked', stGet(s) ? 'true' : 'false');
        o.innerHTML = '<span><b>خلاصهٔ آمار</b><small>شمارش‌های بالای فهرست · برای شما ذخیره می‌شود</small></span><i aria-hidden="true"></i>';
        o.addEventListener('click', () => { const v = !stGet(s); stSet(s, v); o.classList.toggle('on', v); o.setAttribute('aria-checked', v ? 'true' : 'false'); ufScan(); if(v){ s.classList.remove('uv-in'); void s.offsetWidth; s.classList.add('uv-in'); setTimeout(() => s.classList.remove('uv-in'), 500); } });
        pop.appendChild(o); }
    }; }
    function ufBtn(){ const b = document.createElement('button'); b.type = 'button'; b.className = 'uf-btn'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); b.title = 'فیلتر'; b.setAttribute('aria-label', 'فیلتر'); b.innerHTML = FI + '<b hidden></b>';
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openPop(b, 'فیلتر', ufFill(b), 'uf-pop'); }); return b; }
    function uvBtn(){ const b = document.createElement('button'); b.type = 'button'; b.className = 'uv-btn'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); b.title = 'نما'; b.setAttribute('aria-label', 'نما'); b.innerHTML = VI;
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openPop(b, 'نما', uvFill(b), 'uf-pop uv-pop'); }); return b; }
    /* ۸۶۵ — بازهٔ زمانی یونیورسال (data-ui="range"): ردیف دوره‌ها و ردیف‌های زیرش (هفته‌ها، ماه‌ها) یک دکمه می‌شوند که
       دوره و جزئیاتش را می‌گوید و در همان پنجرهٔ مشترک باز می‌شود؛ هر گزینه همان دکمهٔ اصلی را می‌زند (رفتار و دسترسی دست نمی‌خورد).
       بازهٔ تازه = یک ردیف در RANGES: [ردیف دوره‌ها، ردیف‌های زیر، عنوان] */
    const RANGES = [['#rangeCaps', '#weekCaps, #monthCaps', 'بازهٔ گزارش']];
    const RI = SV('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>');
    const RCH = SV('<path d="M6 9l6 6 6-6"/>');
    const rgName = b => (b.title || optLabel(b) || '').trim();
    function rgInfo(R){ const [ms, ss] = R.__rg, on = R.querySelector(':scope > [data-range].on') || R.querySelector(':scope > [data-range]');
      const sub = Array.from(document.querySelectorAll(ss)).find(x => x.isConnected); const so = sub && sub.querySelector('.on');
      let det = so ? so.textContent.trim() : '';
      if(on && on.dataset.range === 'custom'){ const f = document.getElementById('rngFrom'), t = document.getElementById('rngTo'); if(f && t && f.value && t.value) det = f.value + ' تا ' + t.value; }
      return {on, sub, det}; }
    function rgFill(btn){ return pop => {
      const R = btn.__R, add = (cls, tx) => { const d = document.createElement('div'); d.className = cls; if(tx) d.textContent = tx; pop.appendChild(d); return d; };
      const draw = () => { Array.from(pop.children).slice(1).forEach(x => x.remove()); const I = rgInfo(R);
        add('uf-h', 'دوره'); const sg = add('uf-seg rg-seg');
        Array.from(R.querySelectorAll(':scope > [data-range]')).filter(b => !b.hidden).forEach(b => { const o = document.createElement('button'); o.type = 'button'; o.className = b === I.on ? 'on' : '';
          o.textContent = b.dataset.range === 'custom' ? 'دلخواه' : optLabel(b); o.title = rgName(b);
          o.addEventListener('click', () => { if(b !== I.on) b.click(); if(b.dataset.range === 'custom'){ close(); setTimeout(() => { const f = document.getElementById('rngFrom'); if(f) f.focus(); }, 60); return; }
            /* دوره‌ای که انتخاب‌های ریزتر دارد (هفته‌ها، ماه‌ها) همین‌جا می‌ماند تا آن را هم بگیرد */
            setTimeout(() => { if(cur && cur.pop === pop){ const J = rgInfo(R); if(J.sub) draw(); else close(); } btnSync(btn); }, 60); });
          sg.appendChild(o); });
        if(I.sub){ add('uf-h sep', I.on ? rgName(I.on) : ''); let k = 0;
          Array.from(I.sub.querySelectorAll('button')).forEach(b => { const on = b.classList.contains('on'); const o = document.createElement('button'); o.type = 'button'; o.className = 'cb-it uf-o' + (on ? ' on' : ''); o.setAttribute('role', 'menuitemradio'); o.setAttribute('aria-checked', on ? 'true' : 'false'); o.style.setProperty('--i', k++);
            o.innerHTML = '<i></i><span><b></b></span>'; o.querySelector('b').textContent = b.textContent.trim(); o.addEventListener('click', () => { close(); if(!on) b.click(); }); pop.appendChild(o); }); } };
      draw(); }; }
    function btnSync(b){ const I = rgInfo(b.__R); const n = I.on ? rgName(I.on) : 'بازه', d = I.det && I.det !== n ? I.det : '';
      const sig = n + '|' + d; if(b.__sig === sig) return; b.__sig = sig;
      b.querySelector('b').textContent = n; const sm = b.querySelector('small'); sm.textContent = d; sm.hidden = !d; b.setAttribute('aria-label', 'بازه: ' + n + (d ? '، ' + d : '')); }
    function rgScan(){
      RANGES.forEach(([ms, ss, tt]) => document.querySelectorAll(ms).forEach(R => {
        R.__rg = [ms, ss]; let b = R.previousElementSibling; if(b && !b.classList.contains('ur-btn')) b = null;
        /* ردیف دوره را کد خود بخش نشان/پنهان می‌کند؛ دکمه همان را دنبال می‌کند */
        const live = R.style.display !== 'none' && !R.hidden && !!R.parentElement && shown(R.parentElement);
        document.querySelectorAll(ss).forEach(x => { if(x.dataset.urg !== '1') x.dataset.urg = '1'; });
        if(!live){ if(b) b.hidden = true; return; }
        if(R.dataset.urg !== '1') R.dataset.urg = '1';
        if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'ur-btn'; b.dataset.ui = 'range'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); b.title = tt;
          b.innerHTML = RI + '<span><b></b><small hidden></small></span>' + RCH; b.__R = R; b.__tt = tt;
          b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openPop(b, b.__tt, rgFill(b), 'uf-pop rg-pop'); }); R.before(b); }
        b.__R = R; if(b.hidden) b.hidden = false; btnSync(b); }));
      document.querySelectorAll('.ur-btn').forEach(b => { if(!b.__R || !b.__R.isConnected || b.nextElementSibling !== b.__R) b.remove(); });
    }
    function ufScan(){
      const H = new Map();
      qsLive(UF_CHIPS + ',' + UF_VIEW + ',' + UF_SORT).forEach(r => {
        const view = r.matches(UF_VIEW), sort = r.matches(UF_SORT), pe = (sort ? sortEl(r) : r).parentElement;
        if(!pe || !shown(pe) || r.closest(UF_NO)) return;
        const h = hostOf(sort ? sortEl(r) : r);
        if(!h){ if(sort){ const w = sortEl(r); if(w.dataset.uf) delete w.dataset.uf; return; } if(view){ if(r.dataset.uf) delete r.dataset.uf; return; }
          /* بخشی که جست‌وجو ندارد: دکمه جای خود ردیف می‌نشیند */
          let bar = r.previousElementSibling; while(bar && bar.matches('[data-uf]')) bar = bar.previousElementSibling; if(!bar || !bar.classList.contains('uf-bar')){ bar = document.createElement('div'); bar.className = 'uf-bar'; r.before(bar); }
          H.set(bar, H.get(bar) || {bar, box: null, adv: null, rows: [], views: [], sorts: []}); H.get(bar).rows.push(r); return; }
        const k = h.bar; if(!H.has(k)) H.set(k, Object.assign(h, {rows: [], views: [], sorts: []})); (sort ? H.get(k).sorts : view ? H.get(k).views : H.get(k).rows).push(r); });
      H.forEach(S => {
        /* خلاصهٔ آمار همان بخش: نزدیک‌ترین [data-ui="stats"] هم‌سطح نوار جست‌وجو */
        S.stats = null; for(let a = S.bar, i = 0; a && i < 4 && !S.stats; a = a.parentElement, i++) S.stats = a.querySelector(':scope > [data-ui="stats"], :scope > :not([data-ui]) > [data-ui="stats"]');
        if(!S.rows.length && !S.views.length && !S.sorts.length && !S.stats) return;
        S.rows.concat(S.views, S.sorts.map(sortEl)).forEach(r => { if(r.dataset.uf !== '1') r.dataset.uf = '1'; });
        /* ترتیب یکتا: جست‌وجو ← فیلتر ← نما ← نشانه‌های فیلتر فعال */
        let at = S.box;
        /* دکمه‌ها با ارجاع پیدا می‌شوند، نه با جایشان: گروه ابزار (.ut) آن‌ها را جابه‌جا می‌کند */
        const inUt = x => !!(x.parentElement && x.parentElement.classList.contains('ut'));
        let b = S.bar.__ufb && S.bar.__ufb.isConnected ? S.bar.__ufb : S.bar.querySelector(':scope > .uf-btn');
        if(S.rows.length){ if(!b) b = ufBtn(); b.__bar = S.bar; S.bar.__ufb = b; if(!inUt(b) && (at ? at.nextElementSibling !== b : S.bar.firstElementChild !== b)){ if(at) at.after(b); else S.bar.prepend(b); } at = b; }
        else if(b){ if(b.__tk) b.__tk.remove(); b.remove(); b = null; S.bar.__ufb = null; }
        let v = S.bar.__uvb && S.bar.__uvb.isConnected ? S.bar.__uvb : S.bar.querySelector(':scope > .uv-btn');
        if(S.views.length || S.sorts.length || S.stats){ if(!v) v = uvBtn(); v.__bar = S.bar; S.bar.__uvb = v; if(!inUt(v) && (at ? at.nextElementSibling !== v : S.bar.firstElementChild !== v)){ if(at) at.after(v); else S.bar.prepend(v); } v.__uf = S; at = v; }
        else if(v){ v.remove(); v = null; S.bar.__uvb = null; }
        /* نشانه‌های فیلتر فعال بعد از خود گروه می‌نشینند */
        if(at && inUt(at)) at = at.parentElement;
        if(S.stats){ const s = S.stats, on = stGet(s); if(s.hidden === on) s.hidden = !on;
          /* خاموش: فقط وقتی چیزی دیرکرد/هشدار دارد یک خط کوتاه همان هشدار (لمس = همان کاشی) */
          const bad = on ? [] : Array.from(s.children).filter(k => k.matches('.bad, .warn'));
          let al = s.previousElementSibling; if(al && !al.classList.contains('uv-al')) al = null;
          const sig = bad.map(k => k.textContent).join('|');
          if(!bad.length){ if(al) al.remove(); }
          else if(!al || al.__sig !== sig){ if(!al){ al = document.createElement('div'); al.className = 'uv-al'; s.before(al); } al.__sig = sig; al.innerHTML = '';
            bad.forEach(k => { const x = document.createElement('button'); x.type = 'button'; x.className = 'uv-ali' + (k.classList.contains('bad') ? ' bad' : '');
              const n = (k.querySelector('b') || {}).textContent || '', u = (k.querySelector('u') || {}).textContent || '', sm = (k.querySelector('small') || {}).textContent || '';
              x.innerHTML = '<i aria-hidden="true">!</i><span><b></b> <u></u>' + (sm && sm !== '—' ? '<small></small>' : '') + '</span>'; x.querySelector('b').textContent = n.trim(); x.querySelector('u').textContent = u.trim(); if(x.querySelector('small')) x.querySelector('small').textContent = sm.trim();
              x.addEventListener('click', () => k.click()); al.appendChild(x); }); } }
        if(!b) return;
        if(S.adv){ const t = S.adv.querySelector(':scope > .fd-toggle'); if(t && !t.__ufh){ t.__ufh = 1; t.classList.add('uf-hid'); } }
        S.act = []; S.rows.forEach(r => groups(r).forEach(g => { const d = allOf(g); g.filter(isOn).forEach(on => { if(on !== d) S.act.push([on, d || on]); }); }));
        b.__uf = S;
        /* پنل پیشرفته‌ای که خودش فیلتر فعال را نشان می‌دهد (برچسب‌های fd-chips): همان فیلتر دوباره شمرده و نشان داده نمی‌شود */
        const fdc = ((S.adv && S.adv.querySelector(':scope > .fd-chips')) || {}).textContent || ''; S.tok = S.act.filter(([o]) => !fdc.includes(optLabel(o)));
        const an = ((S.adv && S.adv.querySelector('.fd-n')) || {}).textContent || ''; const n = S.tok.length + (parseInt(String(an).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)), 10) || 0);
        const bb = b.querySelector('b'); const nt = n ? (typeof toFa === 'function' ? toFa(n) : String(n)) : ''; if(bb.textContent !== nt){ bb.textContent = nt; bb.hidden = !n; if(n){ bb.classList.remove('pop'); void bb.offsetWidth; bb.classList.add('pop'); } }
        b.classList.toggle('on', !!n);
        /* نشانهٔ فیلتر فعال: «باز ۱۴۸ ×» — یک لمس برای برداشتن */
        let tk = b.__tk; if(!tk || !tk.isConnected){ tk = document.createElement('div'); tk.className = 'uf-tk'; tk.__btn = b; b.__tk = tk; } if(at.nextElementSibling !== tk) at.after(tk);
        const sig = S.tok.map(([o]) => optLabel(o) + '|' + ((o.querySelector('[data-cn]') || {}).textContent || '')).join('/');
        if(tk.__sig !== sig){ tk.__sig = sig; tk.innerHTML = ''; tk.hidden = !S.tok.length;
          S.tok.forEach(([o, d]) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'uf-chip'; x.title = 'برداشتن این فیلتر'; const c = o.querySelector('[data-cn]');
            const cz = c && !ZERO.test(c.textContent) ? c : null; /* شمار صفر در نشانه نمی‌آید */
            x.innerHTML = '<span></span>' + (cz ? '<em></em>' : '') + SV('<path d="M7 7l10 10M17 7L7 17"/>'); x.firstChild.textContent = optLabel(o); if(cz) x.querySelector('em').textContent = cz.textContent.trim();
            x.addEventListener('click', e => { e.preventDefault(); d.click(); }); tk.appendChild(x); }); } });
      /* دکمه، نشانه و نوار یتیم (بخش عوض شد یا ردیفش رفت) */
      const live = new Set(Array.from(H.keys()));
      document.querySelectorAll('.uf-btn, .uv-btn').forEach(x => { if(!live.has(x.__bar || x.parentElement)){ if(x.__tk) x.__tk.remove(); x.remove(); } });
      document.querySelectorAll('.uf-tk').forEach(x => { if(!x.__btn || !x.__btn.isConnected) x.remove(); });
      document.querySelectorAll('.uv-al').forEach(x => { const s = x.nextElementSibling; if(!s || s.dataset.ui !== 'stats' || !s.hidden) x.remove(); });
      document.querySelectorAll('.uf-bar').forEach(x => { if(!live.has(x)) x.remove(); });
      /* کشوی فیلتر قدیمی که ردیف کپسولی ندارد: همان دکمهٔ فقط‌نماد فیلتر (نماد یکسان، نام فقط برای صفحه‌خوان) */
      document.querySelectorAll('.fdrawer:not(.sdrawer) > .fd-toggle:not(.uf-hid) > .fd-ic').forEach(ic => { if(!ic.__fi){ ic.__fi = 1; ic.innerHTML = FI; } });
      document.querySelectorAll('.fd-toggle.uf-hid').forEach(t => { const d = t.parentElement; if(!d || !(d.__ufb && d.__ufb.isConnected)){ t.classList.remove('uf-hid'); t.__ufh = 0; } });
    }
    /* ۸۶۶ — گروه ابزار یکتا (docs/TOOLBAR_UNIFY.md): فیلتر، نما و ⋯ هر نوار یک گروه پیوسته‌اند؛ قرص پس‌زمینه زیر موس و روی بخشِ باز می‌لغزد.
       هر دکمه در گروهِ همان ردیف می‌رود (یا گروه تازه‌ای در جای خودش)؛ رفتار دکمه‌ها دست نمی‌خورد. «⋯»ی سربرگ رنگی بیرون می‌ماند. */
    const UT_SEL = '.uf-btn, .uv-btn, #admViewBtn, .cb-more';
    const utRank = b => b.matches('.uf-btn') ? 0 : b.matches('.uv-btn, #admViewBtn') ? 1 : 2;
    function utInd(g, b){ const k = g.querySelector(':scope > .ut-ind'); if(!k) return; const t = b || g.querySelector(':scope > button[aria-expanded="true"]');
      g.classList.toggle('ut-op', !!g.querySelector(':scope > button[aria-expanded="true"]'));
      if(!t || !shown(t)){ g.classList.remove('ut-hv'); return; }
      const fresh = !g.classList.contains('ut-hv'); if(fresh) k.style.transition = 'none';
      k.style.width = t.offsetWidth + 'px'; k.style.transform = 'translateX(' + t.offsetLeft + 'px)';
      if(fresh){ void k.offsetWidth; k.style.transition = ''; } g.classList.add('ut-hv'); }
    function utMk(){ const g = document.createElement('div'); g.className = 'ut'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'ابزار فهرست'); g.innerHTML = '<i class="ut-ind" aria-hidden="true"></i>';
      g.addEventListener('pointerover', e => { if(e.pointerType === 'touch') return; const b = e.target.closest && e.target.closest('.ut > button'); if(b && b.parentElement === g) utInd(g, b); });
      g.addEventListener('pointerleave', () => utInd(g, null)); return g; }
    function utScan(){
      /* همهٔ جاها پیش از هر جابه‌جایی اندازه گرفته می‌شوند (جابه‌جایی چیدمان را عوض می‌کند) */
      const GR = new Map(); document.querySelectorAll('.ut').forEach(g => GR.set(g, shown(g) ? g.getBoundingClientRect() : null));
      const L = Array.from(document.querySelectorAll(UT_SEL)).filter(b => { const p = b.parentElement; return p && !p.classList.contains('ut') && !b.closest(MX_HERO) && !b.closest('.cb-pop') && shown(b); }).map(b => [b, b.getBoundingClientRect()]);
      L.forEach(([b, r]) => { const p = b.parentElement; if(!p || p.classList.contains('ut')) return;
        const rk = utRank(b); let g = null;
        /* گروهِ همان ردیف (نزدیک، بی‌دکمهٔ هم‌نوع)؛ «⋯» گروهِ بالاتر نزدیک خود را هم می‌پذیرد (ردیف دوم همان نوار) */
        for(let a = p, i = 0; a && a !== document.body && i < 3 && !g; a = a.parentElement, i++)
          g = Array.from(a.querySelectorAll('.ut')).find(x => { const q = GR.get(x); if(!q || x.closest(MX_HERO) || Array.from(x.children).some(c => c.tagName === 'BUTTON' && utRank(c) === rk)) return false;
            if(x === b.previousElementSibling || x === b.nextElementSibling) return true;
            const dy = Math.abs(q.top - r.top), dx = Math.max(q.left - r.right, r.left - q.right, 0);
            return (dy < 14 && dx < 200) || (rk === 2 && q.top < r.top && r.top - q.top < 72 && (dx < 260 || i === 1)); }) || null;
        if(!g){ g = utMk(); b.before(g); GR.set(g, r); }
        const nx = Array.from(g.children).find(c => c.tagName === 'BUTTON' && utRank(c) > rk); if(nx) nx.before(b); else g.appendChild(b); });
      document.querySelectorAll('.ut').forEach(g => { if(!g.querySelector(':scope > button')) g.remove(); });
    }
    /* ۸۶۶ — دکمه‌های دانلود/بارگذاری/چاپ بیرون از ⋯ (فرم‌ها، ردیف‌ها، پنجره‌ها): برچسب data-io تا همه‌جا یک شکل باشند؛ متن و رویداد دست نمی‌خورد */
    const IO_RX = /^(?:[+↓↑]\s*)?(دانلود|بارگذاری|آپلود|انتخاب فایل|از فایل‌های قبلی|خروجی\s*(?:PDF|Excel|اکسل|CSV)|چاپ|ورود از)/i;
    const IO_NO = '.cb-pop, [data-ui], [role="tab"], [role="tablist"], .ltr-seg, #tabBar, .sb, .bnav, [data-sb], .ut, .ur-btn, .rvh-a, .wmh-a, .fd-toggle, .up-box > .up-drop';
    /* پیش‌فیلتر ارزان: innerText چیدمان را اندازه می‌گیرد؛ دکمه‌ای که هیچ‌کدام از واژه‌های IO_RX را ندارد و برچسب هم ندارد، به آن نمی‌رسد */
    const IO_PRE = /دانلود|بارگذاری|آپلود|فایل|خروجی|چاپ|ورود/;
    function ioScan(){
      document.querySelectorAll('button, a.btn, a[download], label.mini').forEach(b => { if(b.dataset.io === '0') return;
        if(!b.dataset.io && !b.hasAttribute('download') && !IO_PRE.test(b.textContent) && !IO_PRE.test(b.title) && !IO_PRE.test(b.getAttribute('aria-label') || '')) return;
        /* کاری که به ⋯ رفته (data-mx) پنهان می‌ماند و برچسب نمی‌گیرد */
        if(b.closest(IO_NO) || b.type === 'submit' || b.closest('[data-mx="1"]')){ if(b.dataset.io){ delete b.dataset.io; delete b.dataset.iol; } return; }
        const t = (b.innerText || b.textContent || '').replace(/\s+/g, ' ').trim(), tt = (b.title || b.getAttribute('aria-label') || '').trim();
        const hit = (t && t.length <= 30 && IO_RX.test(t)) || (!t && (IO_RX.test(tt) || b.hasAttribute('download')));
        if(!hit){ if(b.dataset.io) delete b.dataset.io; return; }
        const K = ioKind(t + ' ' + tt) || {k: 'dl'}; if(b.dataset.io !== K.k) b.dataset.io = K.k; const l = t ? '1' : ''; if((b.dataset.iol || '') !== l){ if(l) b.dataset.iol = l; else delete b.dataset.iol; } });
    }
    /* ۸۶۷ — جست‌وجوی یکتا (docs/TOOLBAR_UNIFY.md): قاب هر کادر جست‌وجوی فهرست data-ui="search" می‌گیرد و همه‌جا یک شکل است
       (۴۴px، قاب نازک، نماد ثابت)؛ کادر تازه = یک کلاس در SQ. ورودی و رویدادش دست نمی‌خورد. */
    const SQ = ':is(.arc-q, .wk-search, .wm2-q, .la-q, .fxq-q, .prl-q, .ax-q, .sd-row, .ac-q, .ws-q, .rv-q) > input', SQ_HERO = '.ws-q, .rv-q';
    /* ۸۶۸ — رفتار یکتای جست‌وجو: data-us-v وقتی متن دارد (نماد و قاب رنگی، دکمهٔ پاک کردن)، «/» روی دسکتاپ جست‌وجوی صفحه را باز می‌کند،
       Esc متن را پاک می‌کند. دکمهٔ پاک کردن خود بخش (sd-clear) اگر هست همان می‌ماند و فقط شکل یکتا می‌گیرد. */
    const usV = f => { const i = f.querySelector(':scope > input'); const v = !!(i && i.value); if(v !== f.hasAttribute('data-us-v')){ if(v) f.setAttribute('data-us-v', ''); else f.removeAttribute('data-us-v'); } };
    function sScan(){ document.querySelectorAll(SQ).forEach(i => { const f = i.parentElement; if(f.closest('form, .nf, .cb-pop') || (i.type && !/^(search|text)$/.test(i.type))) return; if(f.dataset.ui !== 'search') f.dataset.ui = 'search'; if(f.matches(SQ_HERO) && f.dataset.us !== 'hero') f.dataset.us = 'hero';
      const own = f.querySelector(':scope > .sd-clear'); if(own){ own.classList.add('us-x'); }
      else if(!f.querySelector(':scope > .us-x')){ const x = document.createElement('button'); x.type = 'button'; x.className = 'us-x us-own'; x.setAttribute('aria-label', 'پاک کردن جست‌وجو'); x.tabIndex = -1;
        x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>'; f.appendChild(x); }
      usV(f); }); }
    const usClear = i => { i.value = ''; i.dispatchEvent(new Event('input', {bubbles: true})); i.dispatchEvent(new Event('change', {bubbles: true})); usV(i.parentElement); };
    document.addEventListener('input', e => { const f = e.target && e.target.parentElement; if(f && f.dataset && f.dataset.ui === 'search') usV(f); }, true);
    document.addEventListener('click', e => { const x = e.target.closest && e.target.closest('[data-ui="search"] > .us-own'); if(!x) return; e.preventDefault(); const i = x.parentElement.querySelector(':scope > input'); if(i){ usClear(i); i.focus(); } });
    document.addEventListener('keydown', e => { const t = e.target;
      if(t && t.matches && t.matches('[data-ui="search"] > input') && e.key === 'Escape' && t.value){ e.preventDefault(); e.stopPropagation(); usClear(t); return; }
      if((e.key !== '/' && e.code !== 'Slash') || e.ctrlKey || e.metaKey || e.altKey || innerWidth < 701) return;
      if(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if([...document.querySelectorAll('.modal-bg:not([hidden])')].some(m => m.getClientRects().length)) return;
      const i = [...document.querySelectorAll('[data-ui="search"] > input')].find(x => x.getClientRects().length && !x.closest('[hidden], .modal-bg'));
      if(i){ e.preventDefault(); i.focus(); try{ i.select(); }catch(_){} } }, true);
    /* دکمهٔ پنل قدیمی فقط از راه «فیلترهای بیشتر» باز می‌شود */
    document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.fd-toggle.uf-hid'); if(t && !t.__ufok && e.isTrusted){ e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    function scan(){
      BARS.forEach(([bs, gs]) => document.querySelectorAll(bs).forEach(bar => { const g = bar.querySelector(':scope > ' + gs);
        let m = bar.__cbm && bar.__cbm.isConnected ? bar.__cbm : bar.querySelector(':scope > .cb-more');
        const n = g ? Array.from(g.querySelectorAll('button, a')).filter(b => !b.hidden && !(document.documentElement.classList.contains('no-xl') && b.matches('[data-wup], [data-wdl]'))).length : 0;
        if(!n){ if(m && !(m.__mx && m.__mx.length)) m.remove(); return; }
        if(!m){ m = document.createElement('button'); m.type = 'button'; m.className = 'cb-more'; m.setAttribute('aria-haspopup', 'menu'); m.setAttribute('aria-expanded', 'false'); m.setAttribute('aria-label', 'کارهای بیشتر'); m.title = 'کارهای بیشتر'; m.innerHTML = DOTS;
          m.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const gg = bar.querySelector(':scope > ' + gs); open(m, gg || null); }); bar.appendChild(m); }
        else if(m.parentElement === bar && m.nextElementSibling) bar.appendChild(m);
        bar.__cbm = m; m.__bar = bar; }));
      tagChips(); sScan(); ufScan(); rgScan(); mxScan(); utScan(); ioScan();
      document.querySelectorAll(CHIPS).forEach(el => { if(el.offsetParent){ edges(el); if(!el.__cbs){ el.__cbs = 1; el.addEventListener('scroll', () => edges(el), {passive: true}); } } });
    }
    const kick = window.moThrottle(scan, 250);
    const go = () => { scan(); new MutationObserver(recs => { if(window.moSkip(recs)) return; if(window.moQuiet(recs)) window.moLater(kick); else kick(); }).observe(document.body, {childList: true, subtree: true}); window.addEventListener('resize', kick); };
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
 
  })();
