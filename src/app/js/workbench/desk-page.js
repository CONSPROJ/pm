  /* ====== میز کار: بالای صفحه با عکس کارگاه، «پرکاربردهای من» و جلد رنگی هر دسته ====== */
  /* عکس با کیفیت کامل (نه نسخهٔ کوچک) برای پس‌زمینهٔ بالای صفحه */
  function wsImgFull(a){
    try{ if(!a || ATT_KIND(a.ext) !== 'img') return '';
      if(a.src === 's3'){ const loc = s3Local.get(a.key); if(loc) return '<img src="' + esc(loc) + '" alt="">'; const tk0 = (a.slot === 2 ? 2 : 1) + ':' + a.key, now = window.s3SrcNow ? window.s3SrcNow(tk0) : ''; if(now) return '<img src="' + esc(now) + '" alt="">'; return '<img class="att-th s3t" data-hc="1" referrerpolicy="no-referrer" data-tk="' + (a.slot === 2 ? 2 : 1) + ':' + esc(a.key) + '" alt="">'; }
      if(a.url && a.src !== 'drive') return '<img src="' + esc(a.url) + '" alt="" decoding="async" onerror="this.remove()">';
      return attThumb(a) || ''; }catch(e){ return ''; }
  }
  /* آخرین عکس‌های کارگاه (گالری و گزارش روزانه، اگر خوانده شده‌اند) و تصاویر پروژه؛ نقشه نه */
  /* بی‌عکس: طرح خطی ساختمان و جرثقیل روی رنگ پروژه */
  const WS_HERO_ART = '<svg viewBox="0 0 420 260" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M40 250h340"/><path d="M90 250V96h150v154"/><path d="M90 96h150M90 127h150M90 158h150M90 189h150M90 220h150"/><path d="M115 96v154M140 96v154M165 96v154M190 96v154M215 96v154" opacity=".55"/><path d="M90 96V74M115 96V80M140 96V74M165 96V80M190 96V74M215 96V80M240 96V74" opacity=".7"/><path d="M290 250V40"/><path d="M290 40H120M290 40h70"/><path d="M290 22l-170 18M290 22l70 18M290 22v18"/><path d="M290 70l12-30M290 100l12-30M290 130l12-30M290 160l12-30M290 190l12-30M290 220l12-30" opacity=".5"/><rect x="338" y="40" width="20" height="13"/><path d="M168 40v62"/><rect x="160" y="102" width="16" height="9"/></svg>';
  /* ====== میز کار در رایانه و تبلت: قالب مشترک js/ui/hub.js؛ هر دسته یک ردیف، بخش‌هایش پیوندهای کنار پیش‌نمایش ====== */
  const hubSub = L => { const h = L.find(x => x.c === 'h'); return h ? h.s : L.slice(0, 3).map(x => x.t).join('، '); };
  const DESK_PV = {fol: [hupMine], fld: [hupPhoto, hupDaily], pln: [hupCurve], qhs: [hupQc, hupHse, () => hupRegs(['itp', 'con', 'ptw'])], eng: [() => hupDocRows('design', 'آخرین نقشه‌ها'), () => hupRegs(['rfi', 'smt', 'mdr'])],
    res: [hupStock, hupBuy, () => hupRegs(['mrc', 'mnt'])], fin: [hupDebt, hupFlow], ana: [hupMen], hr: [hupTeam, hupMen], prj: [hupProj]};
  function deskHub(L, H, AP, auto, T){
    const cov = window.apvCovers(), F = ws.tools && ws.tools.fol || [], ALL = [];
    const link = x => { const h = H.get(x.k) || wsHint(x.k), ad = wsAddOf(x.k); return {at: 'data-ws="' + x.k + '"', ic: x.ic(), t: x.t, s: h ? h.t : x.s, d: x.s, q: x.s, c: h && h.hot ? 'h' : h && h.ok ? 'ok' : '', n: h && h.hot && h.n || 0, cv: cov.has(x.k), h: SEC_H[x.k] || 'slate', star: ['w', x.k], add: ad ? ['data-ws-add="' + x.k + '"', ad.t] : null}; };
    const G = [], put = (k, t, h, ic, X, pv, e) => { if(!X.length) return; const ad = X.find(x => x.add);
      G.push(Object.assign({k, t, h, ic, L: X, s: hubSub(X), hot: X.reduce((n, x) => n + (x.cv ? 0 : x.n || 0), 0), go: ad ? {at: ad.add[0], t: ad.add[1]} : {at: X[0].at, t: X[0].t, ic: 'caret-left'}, pv: () => hupAny(...pv, () => hupIntro(t, X))}, e || {})); };
    wsGrpList().forEach(g => { const h = SEC_H['g:' + g.k] || 'slate';
      if(g.k === 'fol'){ const X = F.map((x, i) => ({at: 'data-wst="fol:' + i + '"', ic: x.ic, t: x.t, s: x.sub, c: x.alert && x.n ? 'h' : '', n: x.alert && x.n || 0, cv: cov.has(x.k), h, k: x.k})).filter(x => !wsItemOff('fol.' + x.k)); ALL.push(...X); put('fol', g.t, h, g.ic, X, DESK_PV.fol); return; }
      const X = L.filter(x => (WS_GOF[x.k] || 'etc') === g.k && !wsItemOff(x.k)).sort(wsGofOrd).map(link); ALL.push(...X); put(g.k, g.t, h, g.ic, X, DESK_PV[g.k] || []); });
    const A = T.adm && T.adm.length ? window.acInfo() : null; if(A) put('adm', A.t, 'slate', icon('shield-check', '', 'slate'), [{at: 'data-acopen="1"', ic: icon('shield-check', '', 'slate'), t: A.t, s: A.d, h: 'slate'}], [], {at: 'data-acopen="1"'});
    /* ردیف اول: ستاره‌دارها (بی‌ستاره، پرکاربردترین‌ها) و کنارش هر چه منتظر شماست */
    if(AP.length){ const X = AP.map(link); put('pin', auto ? 'پرکاربردها' : 'پرکاربردهای من', 'gold', icon('star', '', 'gold'), X, [() => hupHot(ALL.filter(x => !x.cv), 'منتظر شما') || {t: 'منتظر شما', h: '<p class="hub-ok">' + icon('check-circle', '', 'green') + 'چیزی منتظر شما نیست</p>'}], {first: !auto, hot: 0, s: X.slice(0, 3).map(x => x.t).join('، ')}); G.unshift(G.pop()); if(auto) G[1] && (G[1].first = true); }
    if(ws.fg){ if(G.some(g => g.k === ws.fg)) HUB.sel.desk = ws.fg; else ws.fg = ''; }
    return {t: 'میز کار', ph: 'پیدا کردن بخش یا جست‌وجو', fi: 'کل سامانه', G, tips: PG_TIPS.desk, tools: [['data-wslay="1"', 'چیدمان میز کار', 'sliders-horizontal']], x: window.rxToggleHtml(), news: hupNews(hupNewsSite(), hupNewsDocs(3)), find: q => window.spOpenQ(q), pick: k => { if(ws.fg && ws.fg !== k){ ws.fg = ''; window.frameBuild && window.frameBuild(); } }}; }
  /* «پرکاربردهای من»: بخش‌های ستاره‌دار؛ تا وقتی ستاره‌ای نیست، پرکاربردترین‌ها */
  function wsPins2Html(P, auto, H){
    if(!P.length) return '';
    let pic = ''; try{ const g = (window.glPhotosNow ? window.glPhotosNow() : []).find(x => x.src === 'pg' || x.src === 'rep'); pic = g ? wsImgFull(g.a) : ''; }catch(e){}
    return '<div class="wp2"><div class="wp2-h">' + WS_STAR + '<b>' + (auto ? 'پرکاربردها' : 'پرکاربردهای من') + '</b><small>' + (auto ? 'با ستارهٔ کنار هر بخش، آن را این‌جا ثابت کنید' : 'با ستارهٔ کنار هر بخش اضافه یا برداشته می‌شود') + '</small></div><div class="wp2-g">'
      + P.map((x, i) => { const h = H.get(x.k) || wsHint(x.k), ic = x.ic() || '';
          return '<div class="wp2-t ' + hcOf(x.k) + '" role="button" tabindex="0" data-ws="' + x.k + '" style="--gc:' + x.c + ';--i:' + i + '"><span class="wp2-cv">' + (x.k === 'gl' && pic ? pic : '<span class="wp2-w" aria-hidden="true">' + ic + '</span>') + '</span>'
            + (h && h.n ? '<em class="' + (h.hot ? 'hot' : '') + '">' + toFa(h.n) + '</em>' : '') + '<span class="ict wp2-i">' + ic + '</span><b title="' + esc(String(x.t).replace(/<[^>]+>/g, '')) + '">' + x.t + '</b><small class="' + (h ? (h.hot ? 'h' : h.ok ? 'ok' : '') : '') + '" title="' + esc(h ? h.t : x.s) + '">' + esc(h ? h.t : x.s) + '</small>'
            + window.starBtn('w', x.k, 'wp2-st') + '</div>'; }).join('') + '</div></div>';
  }
  function wsPaint(){
    const list = document.getElementById('wsList'), bar = document.getElementById('wsBar'), panel = document.getElementById('panelTasks');
    if(!list || !bar || !panel) return;
    const L = wsAll();
    /* فقط فعالیت‌ها: فهرست و نوار برگشت لازم نیست */
    if(L.length < 2){ ws.cur = 'tasks'; list.hidden = true; bar.hidden = true; panel.classList.remove('ws-home'); return; }
    if(ws.cur && !L.some(x => x.k === ws.cur)) ws.cur = '';
    const home = !ws.cur;
    panel.classList.toggle('ws-home', home);
    /* گوشی: داخل یک بخش، عنوان «میز کار» تکراری است (نوار بخش خودش برگشت و نام دارد) */
    try{ document.documentElement.classList.toggle('ws-in', !home); }catch(e){}
    list.hidden = !home; bar.hidden = home;
    if(home) bar.__k = '';
    if(home){
      wsPrime();
      const pins = wsPins();
      const H = new Map(L.map(x => [x.k, wsHint(x.k)]));
      const P = L.filter(x => pins.indexOf(x.k) !== -1).sort((a, b) => pins.indexOf(a.k) - pins.indexOf(b.k)).concat(pins.map(wsMod).filter(x => x && x.inside && wsOk(x) && L.indexOf(x) === -1));
      const T = wsTools(), AP = P.length ? P : pageHeroTop('w:', new Set(L.map(x => x.k)), phTop(window.rxRole()), 6).map(wsMod).filter(Boolean);
      if(!hmbMob()){ hubPaint('desk', list, deskHub(L, H, AP, !P.length, T)); return; }
      /* گوشی — میز کار ساده و یکدست: بی‌تفکیک «پروژه / مدیریت سامانه» و بی‌کارت خلاصه؛ هر دسته یک سرتیتر کوچک
         و زیرش کاشی‌های هم‌اندازهٔ بخش‌ها (آیکن، نام، یک خط وضعیت، عدد)؛ مدیریت سامانه آخرین دسته با یک کاشی کنسول */
      list.dataset.cat = 'mod';
      const mt = (attr, c, ic, t, st, n, hot, pinK, i, addK, cat) => { const ad = addK ? wsAddOf(addK) : null;
        return '<div class="ws-mt' + (hot ? ' hot' : '') + '" role="button" tabindex="0" ' + attr + ' style="--c:' + c + ';--i:' + (i || 0) + '">'
        + '<span class="ict m ws-mti' + (cat ? ' h-' + cat : '') + '">' + (ic || '') + '</span>' + (n ? '<em>' + toFa(n) + '</em>' : '')
        + '<b>' + t + '</b><small' + (hot ? ' class="h"' : '') + (st ? ' title="' + String(st).replace(/<[^>]+>/g, '') + '"' : '') + '>' + (st || '&nbsp;') + '</small>'
        + (pinK || ad ? '<span class="ws-acts">' + (ad ? '<button type="button" class="ws-add2" data-ws-add="' + addK + '" title="' + esc(ad.t) + '" aria-label="' + esc(ad.t) + '">' + WS_PLUS + '</button>' : '') + (pinK ? window.starBtn('w', pinK, 'ws-pin') : '') + '</span>' : '') + '</div>'; };
      const modT = (x, i) => { const h = H.get(x.k); return mt('data-ws="' + x.k + '"', x.c, x.ic(), x.t, esc(h ? h.t : x.s), h && h.n, h && h.hot, x.k, i, x.k); };
      /* کارت «بنتو» هر دسته: سربرگ رنگی با آیکن و شمار، بخش‌ها ردیف‌های زنده زیرش */
      const sec = (g, n, body, cnt) => '<section class="ws-bc ws-bc2 ' + hcOf('g:' + g.k) + '" data-g="' + esc(g.k || g.t) + '" style="--gc:' + g.c + '"><div class="ws-cv"><span class="ws-cvw" aria-hidden="true">' + (g.ic || '') + '</span><span class="ws-cvn">' + toFa(cnt) + ' بخش' + (n ? ' · ' + toFa(n) + ' منتظر' : '') + '</span><span class="ws-cvt"><span class="ict g m">' + (g.ic || '') + '</span><b>' + esc(g.t) + '</b></span></div><div class="ws-bl">' + body + '</div></section>';
      const GR2 = [];
      {
        const F = ws.tools && ws.tools.fol || [];
        wsGrpList().forEach(g => {
          if(g.k === 'fol'){ const Q = F.map((x, i) => ({x, i})).filter(o => !wsItemOff('fol.' + o.x.k)); if(Q.length) GR2.push(sec(g, Q.filter(o => o.x.alert && o.x.n).length, Q.map(({x, i}) => mt('data-wst="fol:' + i + '"', g.c, x.ic, esc(x.t), x.sub, x.n, x.alert && x.n, '', i, '', SEC_H['g:fol'])).join(''), Q.length)); return; }
          const G = L.filter(x => (WS_GOF[x.k] || 'etc') === g.k && !wsItemOff(x.k)).sort(wsGofOrd); if(!G.length) return;
          GR2.push(sec(g, G.filter(x => H.get(x.k) && H.get(x.k).hot).length, G.map(modT).join(''), G.length)); });
        const AT = T.adm && T.adm.length ? window.acInfo() : null; if(AT){ const AI = icon('shield-check', '', 'slate');
          GR2.push(sec({t: AT.t, c: icS('slate'), ic: AI}, 0, mt('data-acopen="1"', icS('slate'), AI, AT.t, esc(AT.d), 0, false, ''), 1)); }
      }
      const wsHtml = pgStrip({t: 'میز کار', s: pgDay(), key: 'desk', b: ['data-wslay="1"', 'چیدمان میز کار', 'sliders-horizontal']}) + (window.rxToggleHtml() ? '<div class="pgs-x">' + window.rxToggleHtml() + '</div>' : '') + wsPins2Html(AP, !P.length, H)
        + '<div class="ws-cg ws-cg2" data-cat="mod"><div class="ws-bento">' + GR2.join('') + '</div></div>';
      /* وقتی داده‌های بخش‌ها یکی‌یکی می‌رسند، فهرست فقط اگر واقعاً عوض شده
         دوباره کشیده می‌شود و آن هم بی‌انیمیشن ورود (همان لرزش میز کار) */
      if(list.__h !== wsHtml){
        const still = !!list.__h && !!list.offsetParent, snap = wsFxSnap(list);
        if(still) uiPaint(list, wsHtml); else list.innerHTML = wsHtml; list.__h = wsHtml;
        if(still) wsFxAfter(list, snap);
      }
    }else{
      const x = wsMod(ws.cur) || {};
      const ad = wsAddOf(ws.cur);
      /* سربرگ هر بخش: کارت رنگی هم‌خانوادهٔ میز کار با آیکن، دسته، عنوان، توضیح و وضعیت زندهٔ همان بخش */
      const c = x.c || 'var(--sky)', g = WS_GRP.find(y => y.k === (WS_GOF[ws.cur] || 'etc')), ic = x.ic ? x.ic() : '';
      let h = null; try{ h = wsHint(ws.cur); }catch(e){}
      const html = !hmbMob() ? pgHeadWs(ws.cur) : '<div class="wmh" style="--gc:' + c + '">'
        + pgBg() + '<span class="wmh-w" aria-hidden="true">' + ic + '</span>'
        + '<button type="button" class="ws-back" data-ws-back="1" aria-label="بازگشت به میز کار" title="میز کار">' + WS_BACK + '<span>میز کار</span></button>'
        + '<span class="ict g xl wmh-i">' + ic + '</span>'
        + '<span class="wmh-tx">' + (g ? '<small class="wmh-g">' + esc(g.t) + '</small>' : '') + '<b class="wmh-t" title="' + esc(x.t || '') + '">' + esc(x.t || '') + '</b>'
        + (x.s ? '<span class="wmh-s' + (h && h.t ? ' sub' : '') + '" title="' + esc(x.s) + '">' + esc(x.s) + '</span>' : '')
        + (h && h.t ? '<em class="wmh-h' + (h.hot ? ' hot' : h.ok ? ' ok' : '') + '"><i></i><span title="' + esc(h.t) + '">' + esc(h.t) + '</span></em>' : '') + '</span>'
        + '<span class="wmh-a">' + window.starBtn('w', ws.cur, 'wmh-st')
        + '<button type="button" class="ws-bxl" data-xlhub="' + esc(ws.cur) + '" title="دانلود و ورود با اکسل (با راهنما)">' + icon('file-xls') + '<span>اکسل</span></button>'
        + (ad && ws.cur !== 'tasks' ? '<button type="button" class="ws-badd" data-ws-add="' + ws.cur + '" style="--c:' + c + '">' + WS_PLUS + '<span>' + esc(ad.t) + '</span></button>' : '') + '</span>'
        + wsFamHtml(ws.cur) + '</div>';
      if(bar.__h !== html){
        bar.innerHTML = html; bar.__h = html; bar.__k = ws.cur; bar.classList.add('wmh-on');
      }
      /* نوار «نیروی انسانی» هست ولی دفترچه پنهان یا خالی ماند: همین‌جا درست می‌شود */
      { const ctd = document.getElementById('wsCtd'); if(ctd){ ctd.hidden = ws.cur !== 'ctr'; if(ws.cur === 'ctr'){ const h = document.getElementById('wsHost'); if(h) h.hidden = false; if(!ctd.firstElementChild || ctd.__stale) setTimeout(() => { try{ ctcRepaint(); }catch(e){} }, 0); } } }
    }
  }
  /* ====== حرکت‌های میز کار ======
     تکان عدد و تازه شدن متن وقتی داده‌ای می‌رسد، و پرواز بخش ستاره‌دار به «پرکاربردهای من». ورود صفحه با moIn است (ui/motion.js). */
  function wsFxSnap(list){
    const m = new Map(); try{ list.querySelectorAll('.wp2-t[data-ws]').forEach(el => { const em = el.querySelector(':scope > em'), sm = el.querySelector(':scope > small');
      m.set(el.dataset.ws, {n: em ? +toEn(em.textContent) || 0 : 0, s: sm ? sm.textContent : ''}); }); }catch(e){}
    return m;
  }
  function wsFxAfter(list, snap){
    if(uiReduced()) return;
    /* داده‌ای رسید: عدد می‌پرد و حلقه می‌زند، متن تازه از پایین بالا می‌آید */
    if(snap && snap.size){
      list.querySelectorAll('.wp2-t[data-ws]').forEach(el => { const o = snap.get(el.dataset.ws); if(!o) return;
        const em = el.querySelector(':scope > em'), sm = el.querySelector(':scope > small'), n = em ? +toEn(em.textContent) || 0 : 0;
        try{ if(em && n > o.n){ em.animate([{transform: 'scale(1)'}, {transform: 'scale(1.45)'}, {transform: 'scale(1)'}], {duration: 520, easing: MO.pop});
            em.animate([{boxShadow: '0 0 0 0 rgba(208,71,58,.5)'}, {boxShadow: '0 0 0 10px rgba(208,71,58,0)'}], {duration: 900, iterations: 2}); }
          if(sm && o.s && sm.textContent !== o.s){ sm.animate([{transform: 'translateY(70%)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 460, easing: MO.pop});
            el.animate([{backgroundColor: 'rgba(47,111,176,0)'}, {backgroundColor: 'rgba(47,111,176,.12)'}, {backgroundColor: 'rgba(47,111,176,0)'}], {duration: 1500}); } }catch(e){}
      });
    }
  }
  /* ستاره: چند ذره دور ستاره، پرواز آیکن به «پرکاربردهای من» و جابه‌جایی نرم بقیهٔ کارت‌ها */
  let wfxStar = null;
  document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('#wsList [data-star^="w:"]'); if(!b) return;
    const R = new Map(); document.querySelectorAll('#wsList .wp2-t[data-ws]').forEach(t => R.set(t.dataset.ws, t.getBoundingClientRect()));
    const host = b.closest('.ws-mt, .wp2-t'), ic = host && host.querySelector('.ws-mti, .wp2-i');
    wfxStar = {k: b.dataset.star.slice(2), r: (ic || b).getBoundingClientRect(), b: b.getBoundingClientRect(), R, t: Date.now(), gc: host ? getComputedStyle(host).getPropertyValue('--gc') || getComputedStyle(host.closest('.ws-bc2') || host).getPropertyValue('--gc') : '', ic: ic ? ic.innerHTML : ''}; }, true);
  function wfxBurst(x, y){ const C = ['#f4c430', '#f08a24', '#2f6fb0', '#2f8f5b'];
    for(let k = 0; k < 12; k++){ const d = document.createElement('span'); d.className = 'wfx-p'; d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;background:' + C[k % 4]; document.body.appendChild(d);
      const a = k / 12 * Math.PI * 2, r = 26 + Math.random() * 16;
      try{ d.animate([{transform: 'translate(-50%,-50%) scale(1)', opacity: 1}, {transform: 'translate(calc(-50% + ' + (Math.cos(a) * r).toFixed(1) + 'px), calc(-50% + ' + (Math.sin(a) * r).toFixed(1) + 'px)) scale(.2)', opacity: 0}], {duration: 650, easing: MO.ez}).onfinish = () => d.remove(); }catch(er){ d.remove(); } } }
  document.addEventListener('starchange', e => { const s = wfxStar; wfxStar = null;
    if(!s || !e.detail || e.detail.sec !== 'w' || e.detail.k !== s.k || Date.now() - s.t > 4000 || uiReduced()) return;
    const on = window.starHas('w', s.k);
    if(on) wfxBurst(s.b.left + s.b.width / 2, s.b.top + s.b.height / 2);
    /* کارت‌های پرکاربرد از جای قبلی‌شان به جای تازه می‌لغزند */
    document.querySelectorAll('#wsList .wp2-t[data-ws]').forEach(t => { const o = s.R.get(t.dataset.ws); if(!o) return; const n = t.getBoundingClientRect(); const dx = o.left - n.left, dy = o.top - n.top;
      if(Math.abs(dx) > 1 || Math.abs(dy) > 1){ try{ t.animate([{transform: 'translate(' + dx + 'px,' + dy + 'px)'}, {transform: 'none'}], {duration: 480, easing: MO.ez}); }catch(er){} } });
    if(!on) return;
    const tg = document.querySelector('#wsList .wp2-t[data-ws="' + s.k + '"]'); if(!tg) return;
    const ti = tg.querySelector('.wp2-i') || tg, q = ti.getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'wfx-fly'; f.style.cssText = 'left:' + s.r.left + 'px;top:' + s.r.top + 'px;width:' + s.r.width + 'px;height:' + s.r.height + 'px;background:' + (s.gc || 'var(--sky)'); f.innerHTML = s.ic; document.body.appendChild(f);
    const dx = q.left - s.r.left + (q.width - s.r.width) / 2, dy = q.top - s.r.top + (q.height - s.r.height) / 2;
    tg.style.opacity = '0';
    let a = null; try{ a = f.animate([{transform: 'translate(0,0) scale(1) rotate(0)'}, {transform: 'translate(' + (dx * .5) + 'px,' + (dy * .5 - 120) + 'px) scale(1.5) rotate(-12deg)', offset: .5}, {transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.1) rotate(0)'}], {duration: 780, easing: MO.ez, fill: 'forwards'}); }catch(er){}
    const land = () => { f.remove(); tg.style.opacity = ''; try{ tg.animate([{transform: 'scale(.86)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 520, easing: MO.pop}); }catch(er){} const r2 = ti.getBoundingClientRect(); wfxBurst(r2.left + r2.width / 2, r2.top + r2.height / 2); };
    if(a) a.onfinish = land; else land(); });
  /* دسته‌های گزارش‌ها (منوی کناری و صفحهٔ آغاز گزارش‌ها هر دو از همین): [کلید، عنوان، گزارش‌ها]؛ گزارش‌های هر دسته، رنگ و نشانش در CATS */
  window.VIEW_GROUPS = [['rtm', 'زمان و پیشرفت'], ['rst', 'کارگاه'], ['rhr', 'نیروی کار'], ['rfn', 'مالی'], ['rdc', 'اسناد و پیمانکاران'], ['rqs', 'کیفیت و ایمنی'], ['rsp', 'تدارکات و انبار'], ['rpj', 'پروژه']].map(([k, t]) => [k, t, catKeys(k).map(v => v.slice(2))]);
  const PG_HELP = new Set();
  /* نوار بالای صفحه‌های اصلی در گوشی (خانه، میز کار، اسناد): باریک، آخرین عکس کارگاه کمی محو، هوا و یک دکمه؛ بی‌آمار.
     o: {t: عنوان، s: خط دوم، key: کلید نکته‌های «?»، b: دکمهٔ آخر [صفت، برچسب، نشان]} */
  /* عکس محو کارگاه پشت نوار بالا؛ سربرگ بخش‌های میز کار، اسناد و گزارش‌ها هم در گوشی همین را دارند */
  function pgBg(){ const P = hmbMob() ? h3HeroPick(pjCur() || {}) : null; return P ? '<span class="pgs-bg" aria-hidden="true">' + P.h + '</span>' : ''; }
  function pgStrip(o){
    const c = wxCache(), k = c && c.cur ? WX_CODE(c.cur.weather_code) : null, on = PG_HELP.has(o.key), T = o.key && PG_TIPS[o.key] || [], ib = (at, t, h) => '<button type="button" ' + at + ' title="' + t + '" aria-label="' + t + '">' + h + '</button>';
    return '<header class="pgs' + (on ? ' help' : '') + '" data-pgkey="' + (o.key || '') + '">' + pgBg() + '<div class="pgs-r"><div class="pgs-t"><b>' + esc(o.t) + '</b>' + (o.s ? '<small>' + esc(o.s) + '</small>' : '') + '</div>'
      + (k ? '<button type="button" class="pgs-wx" data-wxopen="1" title="هوای کارگاه: ' + k[0] + '">' + (WX_I[k[1]] || '') + '<span dir="ltr">' + toFa(Math.round(c.cur.temperature_2m)) + '°</span></button>' : '')
      + (T.length ? ib('data-pghelp="1" aria-expanded="' + on + '"', 'راهنمای این بخش', '؟') : '') + (o.b ? ib(o.b[0], o.b[1], icon(o.b[2])) : '') + '</div>' + (T.length ? '<ul class="pgs-tp">' + T.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '') + '</header>'; }
  const pgDay = () => { const t = todayShamsi(), p = faParts(t); return FA_DAYS[(faToDate(t) || new Date()).getDay()] + (p ? ' ' + toFa(p[2]) + ' ' + FA_MONTHS[p[1] - 1] : ''); };
  /* میانبرها: پرکاربردترین کلیدهای یک پیشوند (w: میز کار، a: اسناد، v: گزارش‌ها)، بعد پیش‌فرض‌ها؛ فقط آنچه در دسترس است */
  function pageHeroTop(prefix, avail, defs, n){
    let use = {}; try{ use = JSON.parse(localStorage.getItem('siteLogM.sbUse') || '{}') || {}; }catch(e){}
    const out = [], add = k => { if(k && avail.has(k) && out.indexOf(k) === -1 && out.length < (n || 6)) out.push(k); };
    Object.keys(use).filter(k => k.indexOf(prefix) === 0).sort((a, b) => use[b] - use[a]).forEach(k => add(k.slice(prefix.length)));
    (defs || []).forEach(add); return out;
  }
  window.pageHeroTop = pageHeroTop;
  /* عکس محو پروژه در گوشهٔ سربرگ (مثل خانه و میز کار)؛ بی‌عکس، طرح خطی ساختمان */
  function pgHeroPhHtml(){
    let p = null, ph = ''; try{ p = pjCur(); }catch(e){}
    try{ ph = window.h3HeroPic ? window.h3HeroPic(p || {}) : ''; }catch(e){}
    return '<div class="pg-ph' + (ph ? '' : ' art') + '" aria-hidden="true">' + (ph || (typeof WS_HERO_ART === 'string' ? WS_HERO_ART : '')) + '</div>';
  }
  window.pgHeroPhHtml = pgHeroPhHtml;
  window.pgHeroCapHtml = () => { try{ return window.h3HeroCap(window.h3HeroPick(pjCur() || {}), 'pg-cap'); }catch(e){ return ''; } };
  /* گوشی — وقتی صفحهٔ باز نوار بالای بخش (pgs) دارد، عنوان صفحه (#pageTitle) تکراری است (نام بخش در خود نوار هست)؛
     پنهان می‌شود تا نوار بالا در خانه، میز کار، اسناد و گزارش‌ها هم‌ارتفاع بنشیند */
  (function(){ let last = null; const chk = () => { try{ /* getElementsByClassName — مجموعهٔ زنده و کش‌شده؛ به‌جای پیمایش کل DOM هر ۳۵۰ms */ const on = !![...document.getElementsByClassName('pgs'), ...document.getElementsByClassName('rvh'), ...document.getElementsByClassName('hub')].find(h => h.offsetParent && h.matches('.page .panel:not([hidden]) :is(.pgs, .rvh, .hub)'));
      if(on !== last){ last = on; document.documentElement.classList.toggle('pg-hero-on', on); } }catch(e){} };
    uiSync(chk, 700); })();
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pghelp]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const h = b.closest('.pg-hero, .pgs'), k = h && h.dataset.pgkey, on = !h.classList.contains('help'); h.classList.toggle('help', on); b.setAttribute('aria-expanded', on); if(on) PG_HELP.add(k); else PG_HELP.delete(k); }, true);
  const PG_TIPS = {
    desk: ['هر بخشِ کار روزانه از همین صفحه باز می‌شود؛ عدد کنار هر بخش یعنی موردی منتظر شماست.', 'با ستارهٔ کنار هر بخش (با بردن ماوس) آن را در «پرکاربردهای من» نگه دارید؛ تا ستاره‌ای نزده‌اید، بخش‌هایی که بیشتر باز می‌کنید آن‌جا می‌آیند.', 'دکمه‌های پایین عکس، فرم‌های ثبت تازهٔ شماست و «منتظر شما» کارهایی که اقدام شما را می‌خواهد.', 'جست‌وجو هم بخش‌ها را پیدا می‌کند و هم با Enter در کل سامانه می‌گردد.'],
    docs: ['هر نوع سند (صورت وضعیت، قرارداد، نامه، صورتجلسه، سند طراحی) فهرست و گردش تأیید خودش را دارد.', 'عدد کنار هر نوع، تعداد سندهای باز آن است؛ رنگ قرمز یعنی سند بحرانی یا عقب از موعد.', 'سند تازه را از «ثبت تازه» یا داخل همان نوع سند ثبت کنید.', 'آرشیو همهٔ فایل‌ها و فرم‌های پروژه را یک‌جا دارد.'],
    rep: ['گزارش‌ها فقط‌خواندنی‌اند و از داده‌هایی که ثبت شده ساخته می‌شوند.', 'بازهٔ زمانی هر گزارش را بالای همان گزارش انتخاب کنید.', 'خروجی PDF و اکسل داخل هر گزارش است.']
  };
  window.PG_TIPS = PG_TIPS;
  /* کنسول مدیریت: وضعیت سامانه در یک نگاه — کاربران، پشتیبان، ورود ناموفق، خطاهای برنامه و نسخهٔ سایت */
  /* ابزارهای پیگیری و مدیریت سامانه (همان موارد خانه) */
  function wsTools(){
    const hasCtr = wsOk(wsMod('ctr'));
    const fol = h3FolTools().filter(x => x.k !== 'ctr'), adm = h3AdmTools().filter(x => !(hasCtr && x.k === 'ct'));
    ws.tools = {fol, adm};
    return ws.tools;
  }

