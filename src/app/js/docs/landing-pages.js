  /* ====== صفحهٔ آغاز «اسناد» و «گزارش‌ها» (دسکتاپ) ======
     زدن خود «اسناد» یا «گزارش‌ها» در ستون کناری اول فهرستی از دسته‌ها/گزارش‌ها نشان می‌دهد (مثل میز کار)؛
     با انتخاب هر کدام همان صفحهٔ فعلی باز می‌شود. */
  (function landing(){
    const mq = window.matchMedia ? window.matchMedia('(min-width:1180px)') : {matches: false};
    const KC = {statement:'#2f6f8f', contract:'#b0631c', minute:'#b8456b', letter:'#2a8a6a', design:'#6d5bb5', chore:'#3d7fb0', archive:'#6b7a8c', trn:'#3d6f9f'};
    const off = () => { document.querySelectorAll('.panel.lnd-on').forEach(p => p.classList.remove('lnd-on')); document.documentElement.classList.remove('lnd-v'); };
    window.lndOff = off;
    const DS_G = [['fin', 'قرارداد و مالی', '#b0631c', '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>', ['contract', 'statement']],
      ['let', 'مکاتبات و جلسات', '#2a8a6a', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', ['letter', 'minute']],
      ['tec', 'فنی و طراحی', '#6d5bb5', '<path d="M4 20h16M6 20V9l6-5 6 5v11"/><path d="M10 20v-5h4v5"/>', ['design', 'trn']],
      ['arc', 'آرشیو و سایر', '#5b6b7d', '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9.5A1.5 1.5 0 006.5 20h11a1.5 1.5 0 001.5-1.5V9M10 13h4"/>', ['archive', 'chore']]];
    window.DS_G = DS_G; window.DS_KC = KC;
    function dsLanding(AT, SA){
      const GI = d => svgIc(d, 2), num = t => { const m = String(t || '').match(/[0-9۰-۹]+/); return m ? m[0] : ''; };
      let p = null, dl = ''; try{ p = pjCur(); }catch(e){} try{ dl = faDateLong(todayShamsi()) || ''; }catch(e){}
      let ph = ''; try{ ph = window.pjPhaseLabel ? window.pjPhaseLabel() : ''; }catch(e){}
      const on = PG_HELP.has('docs'), tips = (window.PG_TIPS || {}).docs || [];
      /* چهار عدد با همان معیار فیلترهای سریع داخل هر بخش */
      let ld = true; try{ ld = !!adminLoaded; }catch(e){}
      const cnt = f => { try{ return window.dsCount ? window.dsCount(f) : 0; }catch(e){ return 0; } };
      const all = (() => { try{ return admColl((adminAll || []).filter(x => x && x.row)).length; }catch(e){ return 0; } })();
      const ST = [['mine', 'منتظر من', 'بررسی یا پاسخ شما', '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0114 0"/>'], ['alert', 'نیاز به توجه', 'هشدار و دیرکرد', '<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17h.01"/>'],
        ['open', 'در گردش', 'هنوز بسته نشده', '<path d="M20 12a8 8 0 11-2.3-5.7"/><path d="M20 4v4h-4"/>'], ['done', 'تمام‌شده', all ? 'از ' + toFa(all) + ' سند' : 'بسته و بایگانی', '<path d="M5 12.5l4.5 4.5L19 7.5"/>']];
      const tile = x => { const n = ld ? cnt(x[0]) : null, hot = (x[0] === 'mine' || x[0] === 'alert') && n, ok = x[0] === 'done' && n;
        return '<div class="rv-k ds-k' + (hot ? ' hot' : ok ? ' ok' : '') + (n === 0 ? ' z' : '') + '" role="button" tabindex="0" data-dsf="' + x[0] + '" title="' + esc(x[1] + ' — باز کردن فهرست') + '"><small><i>' + GI(x[3]) + '</i>' + esc(x[1]) + '</small><span class="rv-kv"><b>' + (n == null ? '…' : toFa(n)) + '</b><em><span>' + esc(x[2]) + '</span></em></span></div>'; };
      const row = k => { const x = AT[k], c = KC[k] || '#5b6b7d', sub = [x.op, x.last].filter(Boolean).join(' · '), hn = num(x.hot);
        return '<div class="rv-r ds-r' + (x.hot ? ' hot' : '') + '" role="button" tabindex="0" data-lndadm="' + esc(k) + '" data-q="' + esc((x.t + ' ' + sub).toLowerCase()) + '" style="--c:' + c + '"><i>' + x.ic + '</i>'
          + '<span class="rv-rt"><b>' + esc(x.t) + '</b><small' + (sub ? ' title="' + esc(sub) + '"' : '') + '>' + esc(sub || '\u00a0') + '</small></span>'
          + (hn ? '<s class="ds-hb" title="' + esc(x.hot) + '">' + esc(hn) + '</s>' : '') + (x.n ? '<em class="ds-n">' + esc(x.n) + '</em>' : '')
          + (k === 'trn' ? '' : window.starBtn('a', k, 'rv-pin'))
          + (k === 'trn' ? '<button type="button" class="ds-add" data-arctrnnew="1" title="ترنسمیتال تازه" aria-label="ترنسمیتال تازه">+</button>' : (ADM_ORDER.indexOf(k) !== -1 && k !== 'all' && k !== 'archive' && (!window.docNewOk || window.docNewOk(k)) ? '<button type="button" class="ds-add" data-admquick="' + esc(k) + '" title="ثبت ' + esc(x.t) + ' تازه" aria-label="ثبت ' + esc(x.t) + ' تازه">+</button>' : ''))
          + '</div>'; };
      const used = new Set();
      const grp = (t, c, ic, ks, icRaw) => { const L = Array.from(new Set(ks)).filter(k => AT[k] && k !== 'all' && !used.has(k)); L.forEach(k => used.add(k)); if(!L.length) return '';
        const I = icRaw || GI(ic), tot = L.reduce((a, k) => a + (+toEn(String(AT[k].n || '0')) || 0), 0);
        return '<section class="rv-g ds-g" style="--gc:' + c + '"><div class="rv-gcv"><span class="rv-cvw" aria-hidden="true">' + I + '</span><span class="rv-cvn">' + toFa(L.length) + ' بخش' + (tot ? ' · ' + toFa(tot) + ' سند' : '') + '</span><span class="rv-cvt"><i>' + I + '</i><b>' + esc(t) + '</b></span></div>'
          + '<div class="rv-gl">' + L.map(row).join('') + '</div></section>'; };
      const star = SA.length ? (() => { const L = SA.filter(k => AT[k]); return L.length ? '<section class="rv-g ds-g" style="--gc:#c98a12"><div class="rv-gcv"><span class="rv-cvw" aria-hidden="true">' + window.STAR_SVG + '</span><span class="rv-cvn">' + toFa(L.length) + ' بخش</span><span class="rv-cvt"><i>' + window.STAR_SVG + '</i><b>ستاره‌دار</b></span></div><div class="rv-gl">' + L.map(row).join('') + '</div></section>' : ''; })() : '';
      const G = DS_G.map(g => grp(g[1], g[2], g[3], g[4])).join('') + grp('سایر', '#5b6b7d', '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', Object.keys(AT));
      const meta = [window.pjChipHtml ? '' : p && p.name, dl].filter(Boolean).join(' · ');
      return '<div class="rv2 ds2">'
        + '<section class="rv-h ds-h pg-hero' + (on ? ' help' : '') + '" data-pgkey="docs">' + (window.pgHeroPhHtml ? window.pgHeroPhHtml() : '')
        + (tips.length ? '<button type="button" class="pg-hg" data-pghelp="1" aria-expanded="' + on + '" title="راهنمای این بخش" aria-label="راهنمای این بخش">?</button>' : '')
        + '<div class="rv-top"><div class="rv-tt"><div class="rv-hd">' + (ph ? '<b>' + esc(ph) + '</b>' : '') + '<span title="' + esc(meta) + '">' + esc(meta) + '</span></div><h2 class="rv-ht">اسناد پروژه</h2>' + (window.pgHeroCapHtml ? window.pgHeroCapHtml() : '') + '</div>'
        + '<label class="rv-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.6"/><path d="M20 20l-4.1-4.1"/></svg><input type="search" data-rvq="1" data-dsq="1" placeholder="پیدا کردن بخش یا جست‌وجو در اسناد…" aria-label="جست‌وجوی بخش یا سند" autocomplete="off"></label></div>' + (window.pjChipHtml ? window.pjChipHtml() : '')
        + (tips.length ? '<ul class="pg-tips">' + tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '')
        + '<div class="rv-kp">' + ST.map(tile).join('') + '</div></section>'
        + '<div class="rv-gg ds-gg">' + star + G + '</div>'
        + '<div class="rv-none" hidden>بخشی با این نام نیست؛ Enter بزنید تا در متن اسناد جست‌وجو شود</div></div>';
    }
    /* عددهای بالای اسناد: فهرست همان بخشی باز می‌شود که بیشترین مورد را دارد، با همان فیلتر سریع */
    const dsOpen = (k, f, q) => { try{ window.sbUse && window.sbUse('a:' + k); }catch(er){} off(); try{ admSetCat(k); }catch(er){}
      if(f != null) try{ window.dsQuick(f); }catch(er){}
      if(q != null){ const si = document.getElementById('admSearch'); if(si){ si.value = q; si.dispatchEvent(new Event('input', {bubbles: true})); } }
      try{ window.scrollTo({top: 0}); }catch(er){} };
    const dsBest = f => { let best = '', bn = -1; ADM_ORDER.forEach(k => { if(k === 'all' || k === 'archive' || k === 'chore' || !document.getElementById('secAdm' + k)) return; const n = window.dsCount(f, k); if(n > bn){ bn = n; best = k; } }); return best || 'statement'; };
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
      /* مثل لانچر میز کار: گروه‌ها در ستون‌ها، هر مورد یک ردیف (آیکن، نام، توضیح، شمار) */
      const row = (attr, c, ic, t, sub, n, hot) => '<button type="button" class="lnd-r' + (hot ? ' hot' : '') + '" ' + attr + ' style="--c:' + c + '"><i>' + ic + '</i><span class="lnd-t"><b>' + esc(t) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' + (n ? '<em>' + esc(n) + '</em>' : '') + '</button>';
      void 0; 
      let cols = ''; const CHadm = {}, CHview = {}, VC = {intro:'#2f6f9f', org:'#5b6b7d', daily:'#3d7fb0', hr:'#b07512', crew:'#3f7a52', pc:'#6d5bb5', admin:'#2a8a6a', dcc:'#2b6cb0', cf:'#b5527e', prc:'#6d5bb5', wh:'#b07f12', qc:'#2a8f86', mc:'#5b6b7d'};
      let AT = {}, SA = [];
      if(kind === 'adm'){
        const R = {};
        const DH = String(document.documentElement.dataset.dshide || '').split(' ');
        document.querySelectorAll('#admCats > .acat[data-admcat]').forEach(c => { const k = c.dataset.admcat; if(k === 'all' || DH.indexOf(k) !== -1) return;
          const b = c.querySelector('.acat-tx b'), sm = c.querySelector('.acat-tx small'), n = c.querySelector('.acat-n'), ic = c.querySelector('.acat-ic'), ls = c.querySelector('.acat-last');
          const sub = [sm ? sm.textContent.trim() : '', ls && ls.querySelector('b') ? 'آخرین ' + ls.querySelector('b').textContent.trim() : ''].filter(Boolean).join(' · ');
          R[k] = row('data-lndadm="' + esc(k) + '"', KC[k] || '#5b6b7d', ic ? ic.innerHTML : '', b ? b.textContent : k, sub, n ? n.textContent.trim() : '', c.classList.contains('hot'));
          CHadm[k] = {ic: ic ? ic.innerHTML : '', t: b ? b.textContent.trim() : k}; });
        /* مثل میز کار و گزارش‌ها — کارت «بنتو» برای هر دسته؛ هر نوع سند یک کاشی: شمار کل، باز، هشدار، آخرین شماره، ستاره */
        AT = {};
        document.querySelectorAll('#admCats > .acat[data-admcat]').forEach(c => { const k = c.dataset.admcat; if(DH.indexOf(k) !== -1) return;
          const b = c.querySelector('.acat-tx b'), ic = c.querySelector('.acat-ic'), n = c.querySelector('.acat-n'), sb = c.querySelector('[data-acsub]'), la = c.querySelector('.acat-last');
          const op = sb && sb.querySelector('span') ? sb.querySelector('span').textContent.trim() : (sb ? sb.textContent.trim() : '');
          const hotT = sb && sb.querySelector('.acat-hot') ? sb.querySelector('.acat-hot').textContent.trim() : '';
          const lastT = la && la.querySelector('b') ? ((la.querySelector('u') || {}).textContent || 'آخرین') + ' ' + la.querySelector('b').textContent.trim() : '';
          const nT = n ? n.textContent.trim() : '';
          AT[k] = {ic: ic ? ic.innerHTML : '', t: b ? b.textContent.trim() : (KIND_LABEL[k] || k), op: op === '…' ? '' : op, hot: hotT, last: lastT, n: nT === '…' ? '' : nT}; });
        /* ترنسمیتال کنار اسناد طراحی (و فرم‌ها) */
        try{ const TA = window.ibTrAll ? window.ibTrAll() : [], wq = TA.filter(o => o.st === 'q').length, wm = TA.filter(o => window.ibTrWaitMe(o)).length;
          if(DH.indexOf('design') === -1 && (TA.length || (window.trOpen && can('tab.admin')))) AT.trn = {ic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></svg>', t: 'ترنسمیتال', op: wq ? toFa(wq) + ' در صف بررسی' : 'ارسال رسمی مدارک', hot: wm ? toFa(wm) + ' منتظر شما' : '', last: '', n: TA.length ? toFa(TA.length) : ''}; }catch(e){}
        const amt = k => { const x = AT[k], c = KC[k] || '#5b6b7d'; const sub = [x.op, x.last].filter(Boolean).join(' · ');
          return '<div class="ws-mt adm-mt' + (x.hot ? ' hot' : '') + '" role="button" tabindex="0" data-lndadm="' + esc(k) + '" style="--c:' + c + '"><span class="ws-mti">' + x.ic + '</span>'
            + (x.n ? '<em>' + esc(x.n) + '</em>' : '') + '<b>' + esc(x.t) + '</b><small' + (x.hot ? ' class="h"' : '') + (sub ? ' title="' + esc(sub) + '"' : '') + '>' + esc(sub || '\u00a0') + (x.hot ? ' · <i>' + esc(x.hot) + '</i>' : '') + '</small>'
            + (k === 'trn' ? '' : window.starBtn('a', k, 'ws-pin')) + (k === 'trn' ? '<button type="button" class="adm-qk" data-arctrnnew="1" title="ترنسمیتال تازه" aria-label="ترنسمیتال تازه">+</button>' : '') + (ADM_ORDER.indexOf(k) !== -1 && k !== 'all' && k !== 'archive' ? '<button type="button" class="adm-qk" data-admquick="' + esc(k) + '" title="ثبت ' + esc(x.t) + ' تازه" aria-label="ثبت تازه">+</button>' : '') + '</div>'; };
        const usedA = new Set(), GIa = d => svgIc(d, 2);
        const cardA = (t, c, ic, ks, unit) => { const L = Array.from(new Set(ks)).filter(k => AT[k] && !usedA.has(k)); L.forEach(k => usedA.add(k)); if(!L.length) return '';
          return '<section class="ws-bc" style="--gc:' + c + '"><div class="ws-bh"><span class="ws-bi">' + (ic.charAt(0) === '<' && ic.indexOf('<svg') === 0 ? ic : GIa(ic)) + '</span><span class="ws-bt"><b>' + esc(t) + '</b><small>' + toFa(L.length) + ' ' + (unit || 'بخش') + '</small></span></div><div class="ws-bl">' + L.map(amt).join('') + '</div></section>'; };
        SA = window.starList('a').filter(k => AT[k]);
        const starA = SA.length ? '<section class="ws-bc" style="--gc:#d49b18"><div class="ws-bh"><span class="ws-bi">' + window.STAR_SVG + '</span><span class="ws-bt"><b>ستاره‌دار</b><small>' + toFa(SA.length) + ' بخش</small></span></div><div class="ws-bl">' + SA.map(amt).join('') + '</div></section>' : '';
        cols = '<div class="ws-bento">' + starA
          + cardA('قرارداد و مالی', '#b0631c', '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>', ['contract', 'statement'])
          + cardA('مکاتبات و جلسات', '#2a8a6a', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', ['letter', 'minute'])
          + cardA('فنی و طراحی', '#6d5bb5', '<path d="M4 20h16M6 20V9l6-5 6 5v11"/><path d="M10 20v-5h4v5"/>', ['design', 'trn'])
          + cardA('همه، آرشیو و سایر', '#5b6b7d', '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9.5A1.5 1.5 0 006.5 20h11a1.5 1.5 0 001.5-1.5V9M10 13h4"/>', ['all', 'archive', 'chore'].concat(Object.keys(AT)))
          + '</div>';
        void R;
      }else{
        const R = {};
        document.querySelectorAll('#viewKindCaps .kcap[data-kind]').forEach(c => { if(c.hidden || c.style.display === 'none') return;
          const b = c.querySelector('.rk-tx b'), sm = c.querySelector('.rk-tx small'), ic = c.querySelector('.rk-ic');
          CHview[c.dataset.kind] = {ic: ic ? ic.innerHTML : '', t: b ? b.textContent.trim() : '', s: sm ? sm.textContent.trim() : ''};
          R[c.dataset.kind] = row('data-lndview="' + esc(c.dataset.kind) + '"', (VC)[c.dataset.kind] || '#2f6f9f',
            ic ? ic.innerHTML : '', b ? b.textContent : '', sm ? sm.textContent : '', ''); });
        /* مثل میز کار — کارت «بنتو» برای هر دسته، گزارش‌ها ردیف‌های زیرش */
        const mt = k => { const x = CHview[k], c = VC[k] || '#2f6f9f'; return '<div class="ws-mt" role="button" tabindex="0" data-lndview="' + esc(k) + '" style="--c:' + c + '"><span class="ws-mti">' + x.ic + '</span><b>' + esc(x.t) + '</b><small' + (x.s ? ' title="' + esc(x.s) + '"' : '') + '>' + esc(x.s || '\u00a0') + '</small>' + window.starBtn('v', k, 'ws-pin') + '</div>'; };
        const used = new Set(), GI = d => svgIc(d, 2);
        const card = (t, c, ic, ks) => { const L = ks.filter(k => CHview[k] && !used.has(k)); L.forEach(k => used.add(k)); if(!L.length) return '';
          return '<section class="ws-bc" style="--gc:' + c + '"><div class="ws-bh"><span class="ws-bi">' + GI(ic) + '</span><span class="ws-bt"><b>' + esc(t) + '</b><small>' + toFa(L.length) + ' گزارش</small></span></div><div class="ws-bl">' + L.map(mt).join('') + '</div></section>'; };
        const SV = window.starList('v').filter(k => CHview[k]);
        const starCard = SV.length ? '<section class="ws-bc" style="--gc:#d49b18"><div class="ws-bh"><span class="ws-bi">' + window.STAR_SVG + '</span><span class="ws-bt"><b>ستاره‌دار</b><small>' + toFa(SV.length) + ' گزارش</small></span></div><div class="ws-bl">' + SV.map(mt).join('') + '</div></section>' : '';
        cols = '<div class="ws-bento">' + starCard + (window.VIEW_GROUPS || []).map(g => card(g[1], g[3], g[4], g[2])).join('')
          + card('سایر گزارش‌ها', '#5b6b7d', '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', Object.keys(CHview)) + '</div>';
      }
      /* همان نوار بالای میز کار (قالب مشترک) با راهنما و میانبرهای پرکاربرد همین بخش */
      const CH = kind === 'adm' ? CHadm : CHview;
      const top = window.pageHeroTop ? window.pageHeroTop(kind === 'adm' ? 'a:' : 'v:', new Set(Object.keys(CH)), kind === 'adm' ? ['statement', 'contract', 'letter', 'minute', 'design'] : ['daily', 'hr', 'admin', 'pc', 'cf'], 5) : [];
      const heroH = window.pageHeroHtml ? window.pageHeroHtml({key: kind === 'adm' ? 'docs' : 'rep', section: kind === 'adm' ? 'اسناد و دفتر فنی' : 'گزارش‌ها', tips: (window.PG_TIPS || {})[kind === 'adm' ? 'docs' : 'rep'],
        chips: top.map(k => ({attr: (kind === 'adm' ? 'data-lndadm="' : 'data-lndview="') + esc(k) + '"', ic: CH[k].ic, t: CH[k].t}))}) : '';
      if(kind === 'adm'){
        /* اسناد: «قفسهٔ رنگی» — سربرگ کوتاه با جست‌وجو و چهار عدد، و برای هر دسته یک کارت رنگی */
        const qi = box.querySelector('[data-rvq]'); if(quiet && qi && qi.value.trim()) return;
        void heroH; void cols;
        const html = '<div class="ds-hub-slot"></div>' + dsLanding(AT, SA);
        if(box.__h !== html){ const was = box.__h; box.innerHTML = html; box.__h = html; try{ window.dsHubPaint && window.dsHubPaint(); }catch(er){} if(!quiet && !was) window.rvFx(box); }
      }
      else{
        /* گزارش‌ها: «نبض پروژه»؛ فقط اگر چیزی عوض شده دوباره کشیده می‌شود، و وقتی جست‌وجو نوشته شده دست نمی‌خورد */
        const qi = box.querySelector('[data-rvq]'); if(quiet && qi && qi.value.trim()) return;
        const html = window.rvLanding(CHview);
        if(box.__h !== html){ box.innerHTML = html; box.__h = html; if(!quiet) window.rvFx(box); }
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
      if(!mq.matches && !e.target.closest('#tabView, [data-lndview], [data-lndadm], .lnd [data-admquick], #admCats .acat, [data-sbview], [data-sbadm], [data-sbws], #tabHome, #tabTasks, #tabAdmin, #viewKindCaps .kcap')) return;
      /* گوشی هم صفحهٔ آغاز اسناد را می‌گیرد (مثل میز کار و گزارش‌ها) */
      const t = e.target.closest('#tabAdmin, #tabView');
      if(t && !e.target.closest('.sb-it, .sb-sub')){ const k = t.id === 'tabAdmin' ? 'adm' : 'view';
        /* صفحهٔ آغاز همان لحظه (با محتوای قبلی‌اش) — پیش‌تر ۱۲۰ms محتوای قبلی بخش دیده می‌شد و بعد این صفحه می‌پرید */
        try{ const pn = document.getElementById(k === 'adm' ? 'panelAdmin' : 'panelView'); if(pn && pn.querySelector(':scope > .lnd')){ pn.classList.add('lnd-on'); document.documentElement.classList.toggle('lnd-v', k !== 'adm'); } else build(k); }catch(er){}
        setTimeout(() => { try{ build(k); }catch(er){} }, 120); return; }
      if(e.target.closest('.lnd [data-admquick]')){ off(); return; }
            const a = e.target.closest('[data-lndadm]'); if(a){ e.preventDefault(); try{ window.sbUse && window.sbUse('a:' + a.dataset.lndadm); }catch(er){} off(); try{ admSetCat(a.dataset.lndadm); }catch(er){} try{ window.scrollTo({top: 0}); }catch(er){} return; }
      const v = e.target.closest('[data-lndview]'); if(v){ e.preventDefault(); try{ window.sbUse && window.sbUse('v:' + v.dataset.lndview); }catch(er){} off(); const c = document.querySelector('#viewKindCaps [data-kind="' + CSS.escape(v.dataset.lndview) + '"]'); if(c) c.click(); try{ window.scrollTo({top: 0}); }catch(er){} return; }
      if(e.target.closest('[data-sbadm], [data-sbview], [data-sbws], [data-hzgo], #tabHome, #tabTasks, #viewKindCaps .kcap, #admCats .acat')) off();
    }, true);
  })();

  /* ====== گزارش‌ها: «نبض پروژه» (صفحهٔ آغاز) و سربرگ رنگی هر گزارش ======
     بالای صفحه چند عدد زندهٔ پروژه با نمودار کوچک (هر کدام گزارش خودش را باز می‌کند)، «گزارش‌های من» با پیش‌نمایش،
     و همهٔ گزارش‌ها در دسته‌های جلدرنگی مثل میز کار. عددها فقط از داده‌ای می‌آیند که همین حالا خوانده شده؛ نبودش یعنی کارتش نمی‌آید. */
  const RVP_COL = {intro:'#2f6f9f', org:'#5b6b7d', daily:'#3d7fb0', hr:'#b07512', crew:'#3f7a52', dly:'#3d7fb0', atn:'#3d6f9f', admin:'#2a8a6a', dcc:'#2b6cb0', cf:'#b5527e', cst:'#8a5a9e', pf:'#4f6fa8',
    pc:'#6d5bb5', sch:'#2f6f9f', rsk:'#c0392b', eng:'#4f6fa8', qc:'#2a8f86', site:'#2a8f86', prc:'#7a5bb5', wh:'#b07f12', rcn:'#8a6d3b', mc:'#5b6b7d', mnt:'#6b7a8c', vnd:'#b8860b', hse:'#c0392b'};
  window.RVP_COL = RVP_COL;
  const rvC = k => RVP_COL[k] || '#2f6f9f';
  /* نمودار خطی کوچک (با سطح زیرش) و میله‌ای کوچک؛ pathLength=1 برای حرکت «کشیده شدن» خط */
  function rvSpark(pts, c){ if(!pts || pts.length < 3) return ''; const mx = Math.max(...pts), mn = Math.min(...pts), r = mx - mn || 1;
    const P = pts.map((v, i) => (i / (pts.length - 1) * 100).toFixed(1) + ',' + (29 - (v - mn) / r * 25).toFixed(1)).join(' ');
    return '<svg class="rv-sp" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,32 ' + P + ' 100,32" fill="' + c + '" opacity=".14"/><polyline pathLength="1" points="' + P + '" fill="none" stroke="' + c + '" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  function rvBars(pts, c){ if(!pts || pts.length < 4) return ''; const mx = Math.max(...pts, 1), w = 100 / pts.length;
    return '<svg class="rv-sp rv-bars" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">' + pts.map((v, i) => { const h = Math.max(1.5, v / mx * 30);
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
  const RV_STAR_I = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>';
  /* صفحهٔ آغاز گزارش‌ها؛ CH: {کلید: {ic, t, s}} از کاشی‌های نوع گزارش (فقط آنچه این نفر می‌بیند) */
  function rvLanding(CH){
    const K = Object.keys(CH), LV = {}; K.forEach(k => { LV[k] = rvLive(k); });
    let p = null, dl = ''; try{ p = pjCur(); }catch(e){} try{ dl = faDateLong(todayShamsi()) || ''; }catch(e){}
    let ph = ''; try{ ph = window.pjPhaseLabel ? window.pjPhaseLabel() : ''; }catch(e){}
    const on = PG_HELP.has('rep'), tips = PG_TIPS.rep || [];
    const kp = ['pc', 'hr', 'admin', 'qc', 'prc', 'hse'].filter(k => CH[k] && LV[k] && LV[k].v).slice(0, 4);
    const tile = (k, i) => { const x = LV[k], c = rvC(k);
      return '<div class="rv-k' + (x.hot ? ' hot' : x.ok ? ' ok' : '') + '" role="button" tabindex="0" data-lndview="' + esc(k) + '" style="--i:' + i + '" title="' + esc(CH[k].t + ' — ' + x.s) + '">'
        + '<small><i>' + CH[k].ic + '</i>' + esc(x.l || CH[k].t) + '</small><span class="rv-kv"><b>' + esc(x.v) + '</b><em><span>' + esc(x.s) + '</span></em></span></div>'; };
    const hero = '<section class="rv-h pg-hero' + (on ? ' help' : '') + '" data-pgkey="rep">' + (window.pgHeroPhHtml ? window.pgHeroPhHtml() : '')
      + (tips.length ? '<button type="button" class="pg-hg" data-pghelp="1" aria-expanded="' + on + '" title="راهنمای این بخش" aria-label="راهنمای این بخش">?</button>' : '')
      + '<div class="rv-top"><div class="rv-tt"><div class="rv-hd">' + (ph ? '<b>' + esc(ph) + '</b>' : '') + '<span title="' + esc(dl) + '">' + esc(dl) + '</span></div>'
      + '<h2 class="rv-ht">نبض پروژه</h2>' + (window.pgHeroCapHtml ? window.pgHeroCapHtml() : '') + '</div>'
      + '<label class="rv-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.6"/><path d="M20 20l-4.1-4.1"/></svg><input type="search" data-rvq="1" placeholder="جست‌وجوی گزارش… (مثلاً نفرات، صورت وضعیت، بتن)" aria-label="جست‌وجوی گزارش" autocomplete="off"></label></div>' + (window.pjChipHtml ? window.pjChipHtml() : '')
      + (tips.length ? '<ul class="pg-tips">' + tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '')
      + (kp.length ? '<div class="rv-kp">' + kp.map(tile).join('') + '</div>' : '')
      + '</section>';
    /* گزارش‌های من: ستاره‌دارها، وگرنه پرکاربردها */
    const SV = window.starList('v').filter(k => CH[k]), auto = !SV.length;
    const PK = (auto ? pageHeroTop('v:', new Set(K), ['pc', 'hr', 'daily', 'admin', 'qc'], 4) : SV).slice(0, 8);
    const card = (k, i) => { const x = LV[k], c = rvC(k), ch = rvChart(x, c);
      return '<div class="rv-c' + (ch ? '' : ' nc') + '" role="button" tabindex="0" data-lndview="' + esc(k) + '" style="--c:' + c + ';--i:' + i + '">'
        + '<div class="rv-ch"><i>' + CH[k].ic + '</i><span><b title="' + esc(CH[k].t) + '">' + esc(CH[k].t) + '</b><small title="' + esc(CH[k].s || '') + '">' + esc(CH[k].s || '') + '</small></span>' + window.starBtn('v', k, 'rv-st') + '</div>'
        + (x && x.v ? '<div class="rv-cv"><span><b>' + esc(x.v) + '</b><small>' + esc(x.l || '') + '</small></span>' + ch + '</div>' : '<div class="rv-cv0">' + (x && x.s ? '' : 'باز کردن گزارش') + '</div>')
        + '<div class="rv-cf' + (x && x.hot ? ' hot' : x && x.ok ? ' ok' : '') + '"><span title="' + esc((x && x.s) || '') + '">' + esc((x && x.s) || 'به‌روز با آخرین داده‌ها') + '</span><i aria-hidden="true">‹</i></div></div>'; };
    const mine = PK.length ? '<section class="rv-m"><h3 class="rv-sh">' + RV_STAR_I + '<b>' + (auto ? 'پرکاربردها' : 'گزارش‌های من') + '</b><small>' + (auto ? 'با ستارهٔ هر گزارش، آن را اینجا نگه دارید' : 'با ستاره عوض می‌شود') + '</small></h3>'
      + '<div class="rv-mg">' + PK.map(card).join('') + '</div></section>' : '';
    /* همهٔ گزارش‌ها در دسته‌های جلدرنگی */
    const used = new Set(), GI = d => svgIc(d, 2);
    const row = (k, i) => { const x = LV[k], c = rvC(k), sub = x ? [x.v && x.l ? x.v + ' ' + x.l : '', x.s].filter(Boolean).join(' · ') : (CH[k].s || '');
      return '<div class="rv-r" role="button" tabindex="0" data-lndview="' + esc(k) + '" data-q="' + esc((CH[k].t + ' ' + (CH[k].s || '')).toLowerCase()) + '" style="--c:' + c + ';--i:' + i + '"><i>' + CH[k].ic + '</i>'
        + '<span class="rv-rt"><b>' + esc(CH[k].t) + '</b><small class="' + (x && x.hot ? 'h' : x && x.ok ? 'ok' : '') + '" title="' + esc(sub) + '">' + esc(sub || ' ') + '</small></span>' + (x ? '<span class="rv-rs">' + rvChart(x, c) + '</span>' : '') + window.starBtn('v', k, 'ws-pin rv-pin') + '</div>'; };
    const grp = (t, c, ic, ks) => { const L = ks.filter(k => CH[k] && !used.has(k)); L.forEach(k => used.add(k)); if(!L.length) return '';
      return '<section class="rv-g" style="--gc:' + c + '"><div class="rv-gcv"><span class="rv-cvw" aria-hidden="true">' + GI(ic) + '</span><span class="rv-cvn">' + toFa(L.length) + ' گزارش</span><span class="rv-cvt"><i>' + GI(ic) + '</i><b>' + esc(t) + '</b></span></div>'
        + '<div class="rv-gl">' + L.map(row).join('') + '</div></section>'; };
    const groups = (window.VIEW_GROUPS || []).map(g => grp(g[1], g[3], g[4], g[2])).join('') + grp('سایر گزارش‌ها', '#5b6b7d', '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', K);
    return '<div class="rv2">' + hero + mine + '<h3 class="rv-sh rv-all">همهٔ گزارش‌ها<small>' + toFa(K.length) + ' گزارش</small></h3><div class="rv-gg">' + groups + '</div>'
      + '<div class="rv-none" hidden>گزارشی با این نام نیست؛ واژهٔ دیگری بنویسید.</div></div>';
  }
  /* جست‌وجو در گزارش‌ها: ردیف‌ها و دسته‌های بی‌نتیجه پنهان؛ «گزارش‌های من» در حین جست‌وجو کنار می‌رود */
  document.addEventListener('input', e => { const q0 = e.target.closest && e.target.closest('[data-rvq]'); if(!q0) return;
    const box = q0.closest('.rv2'), q = q0.value.trim().toLowerCase(); if(!box) return; let any = false;
    box.querySelectorAll('.rv-g').forEach(g => { let n = 0; g.querySelectorAll('.rv-r').forEach(r => { const m = !q || r.dataset.q.indexOf(q) !== -1; r.hidden = !m; if(m) n++; }); g.hidden = !n; if(n) any = true; });
    box.classList.toggle('rv-qon', !!q); const no = box.querySelector('.rv-none'); if(no) no.hidden = any; });
  document.addEventListener('keydown', e => { if(e.key !== 'Enter' && e.key !== ' ') return; const t = e.target.closest && e.target.closest('.rv2 [data-lndview][role="button"]'); if(!t || t !== e.target) return; e.preventDefault(); t.click(); });
  /* حرکت‌ها: ورود نرم، شمارش عددها و کشیده شدن نمودارها؛ فقط بار اول هر بار باز شدن صفحه، و با «کاهش حرکت» خاموش */
  function rvFx(box){
    const R = box && box.querySelector('.rv2'); if(!R) return;
    let rm = false; try{ rm = matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){} if(rm) return;
    R.classList.add('rv-in'); setTimeout(() => R.classList.remove('rv-in'), 2400);
    R.querySelectorAll('.rv-kv > b, .rv-cv b').forEach((b, i) => { const t = b.textContent, m = toEn(t).match(/^(\d+)(.*)$/); if(!m) return; const n = +m[1], tail = m[2]; if(!n) return;
      const t0 = performance.now() + 250 + i * 70, d = 900; b.textContent = toFa('0' + tail);
      const st = now => { const k = Math.min(1, Math.max(0, (now - t0) / d)), e2 = 1 - Math.pow(1 - k, 3); b.textContent = toFa(Math.round(n * e2) + tail); if(k < 1) requestAnimationFrame(st); else b.textContent = t; };
      requestAnimationFrame(st); });
  }
  window.rvLanding = rvLanding; window.rvFx = rvFx;
  /* سربرگ رنگی هر گزارش (هم‌خانوادهٔ میز کار): بازگشت، آیکن، دسته، عنوان، توضیح و وضعیت زنده؛ ستاره، ارائه و چاپ/PDF روی همین کارت.
     کاشی «تغییر نوع» و دکمهٔ چاپ قبلی زیرش پنهان می‌شوند؛ تاریخ هم دکمهٔ روز/هفته/ماه قبل و بعد می‌گیرد. */
  function rvHeadSync(){
    const pn = document.getElementById('panelView'); if(!pn || pn.hidden) return;
    const cap = pn.querySelector('#viewKindCaps .kcap.on[data-kind]'), k = cap ? cap.dataset.kind : '';
    let h = pn.querySelector(':scope > .rvh');
    if(!k){ if(h){ h.remove(); pn.classList.remove('rvh-on'); } return; }
    const show = pn.querySelector('#viewKindCaps .rk-show'), shOk = !!(show && !show.hidden);
    const x = rvLive(k), key = k + '|' + (x ? x.v + x.s : '') + '|' + shOk + '|' + (window.starHas('v', k) ? 1 : 0);
    rvStepPut();
    /* بازهٔ هفته و ماه همیشه تا امروز است؛ قبل و بعد فقط در گزارش روزانه معنا دارد */
    { const rg = document.querySelector('#rangeCaps .kcap.on'), sw = document.querySelector('#panelView .rv-steps'); if(sw) sw.hidden = !!(rg && rg.offsetParent && rg.dataset.range !== 'day'); }
    if(h && h.__k === key) return;
    const b = cap.querySelector('.rk-tx b'), sm = cap.querySelector('.rk-tx small'), ic = cap.querySelector('.rk-ic'), t = b ? b.textContent.trim() : '', c = rvC(k);
    const g = (window.VIEW_GROUPS || []).find(y => y[2].indexOf(k) !== -1);
    const fresh = !h || h.__kind !== k;
    /* ۸۶۵: عوض کردن دسته وقتی سربرگ دیده می‌شود فقط محتوا را نرم جابه‌جا می‌کند؛ ورود کامل فقط بار اول */
    const sw0 = !!(h && h.__kind && h.offsetParent);
    if(!h){ h = document.createElement('section'); h.className = 'rvh'; pn.prepend(h); }
    h.style.setProperty('--gc', c);
    h.innerHTML = '<span class="rvh-w" aria-hidden="true">' + (ic ? ic.innerHTML : '') + '</span>'
      + '<button type="button" class="rvh-bk" data-rvback="1" aria-label="بازگشت به گزارش‌ها" title="همهٔ گزارش‌ها"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg><span>همهٔ گزارش‌ها</span></button>'
      + '<span class="rvh-i">' + (ic ? ic.innerHTML : '') + '</span>'
      + '<span class="rvh-tx"><small class="rvh-g">' + esc(g ? g[1] : 'گزارش‌ها') + '</small><b class="rvh-t" title="' + esc(t) + '">' + esc(t) + '</b>'
      + (sm ? '<span class="rvh-s' + (x && x.s ? ' sub' : '') + '" title="' + esc(sm.textContent.trim()) + '">' + esc(sm.textContent.trim()) + '</span>' : '')
      + (x && x.s ? '<em class="rvh-h' + (x.hot ? ' hot' : x.ok ? ' ok' : '') + '"><i></i><span title="' + esc((x.v && x.l ? x.v + ' ' + x.l + ' · ' : '') + x.s) + '">' + esc((x.v && x.l ? x.v + ' ' + x.l + ' · ' : '') + x.s) + '</span></em>' : '') + '</span>'
      + '<span class="rvh-a">' + window.starBtn('v', k, 'rvh-st')
      + (shOk ? '<button type="button" class="rvh-b" data-rvshow="1" title="خلاصهٔ گزارش در چند اسلاید"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg><span>ارائه</span></button>' : '')
      + '<button type="button" class="rvh-b rvh-pr" data-rvprint="1" title="چاپ یا PDF همین گزارش">' + (window.PR_IC || '') + '<span>چاپ / PDF</span></button></span>';
    h.__k = key; h.__kind = k; pn.classList.add('rvh-on');
    if(fresh){ let rm = false; try{ rm = matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){} if(!rm){ const an = sw0 ? 'rvh-sw' : 'rvh-in'; h.classList.remove('rvh-in', 'rvh-sw'); void h.offsetWidth; h.classList.add(an); clearTimeout(h.__t); h.__t = setTimeout(() => h.classList.remove(an), 1400); } }
  }
  /* دکمه‌های قبل/بعد کنار تاریخ گزارش: روز، هفته یا ماه، بسته به بازهٔ انتخاب‌شده */
  function rvStepPut(){
    const vd = document.getElementById('viewDate'), w = vd && vd.closest('.vb-in'); if(!w || w.querySelector('.rv-step')) return;
    const B = (d, t, p) => '<button type="button" class="rv-step" data-rvstep="' + d + '" title="' + t + '" aria-label="' + t + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '"/></svg></button>';
    w.insertAdjacentHTML('beforeend', '<span class="rv-steps">' + B(-1, 'دورهٔ قبل', 'M9 6l6 6-6 6') + B(1, 'دورهٔ بعد', 'M15 6l-6 6 6 6') + '</span>'); w.classList.add('rv-dw');
  }
  function rvShift(fa, dir){
    const t = normDate(fa) || normDate(todayShamsi()); if(!t) return null; const [y, m, d] = toEn(t).split('/').map(Number);
    const rg = document.querySelector('#rangeCaps .kcap.on'), md = rg ? rg.dataset.range : 'day';
    const p2 = n => String(n).padStart(2, '0');
    if(md === 'month'){ let ny = y, nm = m + dir; if(nm < 1){ nm = 12; ny--; } if(nm > 12){ nm = 1; ny++; } const nd = Math.min(d, nm <= 6 ? 31 : nm < 12 ? 30 : 29); return toFa(ny + '/' + p2(nm) + '/' + p2(nd)); }
    const g = j2g(y, m, d), dt = new Date(g[0], g[1] - 1, g[2] + dir * (md === 'week' ? 7 : 1)), j = g2j(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
    return toFa(j[0] + '/' + p2(j[1]) + '/' + p2(j[2]));
  }
  document.addEventListener('click', e => {
    if(!e.target.closest) return;
    const st = e.target.closest('[data-rvstep]');
    if(st){ e.preventDefault(); const vd = document.getElementById('viewDate'); const nv = vd && rvShift(vd.value, +st.dataset.rvstep); if(!nv) return;
      vd.value = nv; vd.dispatchEvent(new Event('input', {bubbles: true})); vd.dispatchEvent(new Event('change', {bubbles: true}));
      const lb = document.getElementById('loadBtn'); if(lb && !lb.disabled) lb.click(); return; }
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
    let h = av.querySelector(':scope > .rvh');
    let k = ''; try{ k = admCat || ''; }catch(e){}
    const cat = av.querySelector('#admCats > .acat.on[data-admcat]');
    if(!k || !cat || cat.dataset.admcat !== k || av.classList.contains('adm-home') || !document.getElementById('secAdm' + k)){ if(h){ h.remove(); av.classList.remove('dvh-on'); } return; }
    const nb = document.getElementById('admNewBtn'), addOk = !!(nb && !nb.hidden), addT = nb ? nb.textContent.replace(/^\+/, '').trim() : '';
    /* شمارش همهٔ اسناد سنگین است؛ تا وقتی داده‌ها همان است، هر ۱۵ ثانیه یک بار (بعد از ثبت یا بارگذاری تازه، فوری) */
    const src = (function(){ try{ return adminAll; }catch(e){ return null; } })(), now = Date.now();
    const CC = dvhSync.__c && dvhSync.__c.src === src && dvhSync.__c.n === (src || []).length && dvhSync.__c.k === k && now - dvhSync.__c.at < 15000 ? dvhSync.__c : (dvhSync.__c = {src, n: (src || []).length, k, at: now, v: {}});
    const cnt = f => { if(f in CC.v) return CC.v[f]; let n = 0; try{ n = window.dsCount(f, k); }catch(e){} CC.v[f] = n; return n; };
    let ld = true; try{ ld = !!adminLoaded; }catch(e){}
    const fq = window.dsQuickOn ? window.dsQuickOn() : '';
    /* صفرها دیده نمی‌شوند، مگر همان فیلتری که الان روشن است */
    const S = (ld ? [['open', 'باز', cnt('open'), ''], ['alert', 'نیاز به توجه', cnt('alert'), 'hot'], ['mine', 'منتظر من', cnt('mine'), 'hot']] : []).filter(x => x[2] || fq === x[0]);
    const key = k + '|' + S.map(x => x[2]).join(',') + '|' + fq + '|' + addOk + addT + '|' + (window.starHas('a', k) ? 1 : 0);
    if(h && h.__k === key) return;
    const b = cat.querySelector('.acat-tx b'), ic = cat.querySelector('.acat-ic'), n = cat.querySelector('.acat-n'), la = cat.querySelector('.acat-last');
    const t = b ? b.textContent.trim() : k, c = (window.DS_KC || {})[k] || '#2f6f8f';
    const g = (window.DS_G || []).find(y => y[4].indexOf(k) !== -1);
    const tot = n ? n.textContent.trim() : '', last = la && la.querySelector('b') ? ((la.querySelector('u') || {}).textContent || 'آخرین') + ' ' + la.querySelector('b').textContent.trim() : '';
    const sub = [tot && tot !== '…' ? tot + ' سند' : '', last].filter(Boolean).join(' · ');
    const fresh = !h || h.__kind !== k;
    /* ۸۶۵: عوض کردن دسته وقتی سربرگ دیده می‌شود فقط محتوا را نرم جابه‌جا می‌کند؛ ورود کامل فقط بار اول */
    const sw0 = !!(h && h.__kind && h.offsetParent);
    if(!h){ h = document.createElement('section'); h.className = 'rvh dvh'; }
    /* ۸۶۲ — مثل میز کار: اول سربرگ رنگی، بعد نوار دسته‌ها به شکل زبانه‌های پوشه‌ای چسبیده به کارت فهرست */
    const C = av.querySelector('#admCats'); if(C && h.nextElementSibling !== C) C.before(h); else if(!C && h.parentNode !== av) av.prepend(h);
    h.style.setProperty('--gc', c);
    h.innerHTML = '<span class="rvh-w" aria-hidden="true">' + (ic ? ic.innerHTML : '') + '</span>'
      + '<button type="button" class="rvh-bk" data-dvback="1" aria-label="بازگشت به اسناد" title="همهٔ بخش‌های اسناد"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg><span>اسناد</span></button>'
      + '<span class="rvh-i">' + (ic ? ic.innerHTML : '') + '</span>'
      + '<span class="rvh-tx"><small class="rvh-g">' + esc(g ? g[1] : 'اسناد و دفتر فنی') + '</small><b class="rvh-t" title="' + esc(t) + '">' + esc(t) + '</b>'
      + (sub ? '<span class="rvh-s" title="' + esc(sub) + '">' + esc(sub) + '</span>' : '')
      + (S.length ? '<span class="dvh-st">' + S.map(x => '<button type="button" class="' + (x[2] && x[3] ? x[3] : '') + (fq === x[0] ? ' on' : '') + (x[2] ? '' : ' z') + '" data-dvf="' + x[0] + '" aria-pressed="' + (fq === x[0]) + '" title="' + esc(fq === x[0] ? 'برداشتن فیلتر «' + x[1] + '»' : 'فقط «' + x[1] + '»') + '"><b>' + toFa(x[2]) + '</b>' + esc(x[1]) + '</button>').join('') + '</span>' : '') + '</span>'
      + '<span class="rvh-a">' + window.starBtn('a', k, 'rvh-st')
      + (addOk ? '<button type="button" class="rvh-b rvh-pr" data-dvadd="1" title="' + esc(addT || 'ثبت تازه') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg><span>' + esc(addT || 'ثبت تازه') + '</span></button>' : '') + '</span>';
    h.__k = key; h.__kind = k; av.classList.add('dvh-on');
    if(fresh){ let rm = false; try{ rm = matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){} if(!rm){ const an = sw0 ? 'rvh-sw' : 'rvh-in'; h.classList.remove('rvh-in', 'rvh-sw'); void h.offsetWidth; h.classList.add(an); clearTimeout(h.__t); h.__t = setTimeout(() => h.classList.remove(an), 1400); } }
  }
  document.addEventListener('click', e => { if(!e.target.closest) return;
    if(e.target.closest('[data-dvback]')){ e.preventDefault(); const ta = document.getElementById('tabAdmin'); if(ta) ta.click(); try{ window.scrollTo({top: 0}); }catch(er){} return; }
    if(e.target.closest('[data-dvadd]')){ e.preventDefault(); const nb = document.getElementById('admNewBtn'); if(nb) nb.click(); return; }
    const f = e.target.closest('[data-dvf]'); if(f){ e.preventDefault(); const cur = window.dsQuickOn ? window.dsQuickOn() : ''; window.dsQuick(cur === f.dataset.dvf ? '' : f.dataset.dvf); setTimeout(dvhSync, 0); }
  });
  document.addEventListener('starchange', e => { if(e.detail && e.detail.sec === 'a') setTimeout(dvhSync, 0); });
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('#admCats .acat, [data-aqf], [data-aqx]')) setTimeout(dvhSync, 30); });
  uiSync(dvhSync, 800);

