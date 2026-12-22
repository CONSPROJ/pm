  /* ====== میز کار: بالای صفحه با عکس کارگاه، «پرکاربردهای من» و جلد رنگی هر دسته ====== */
  const WS_GC = k => { const g = WS_GRP.find(y => y.k === (WS_GOF[k] || 'etc')); return g ? g.c : '#5b6b7d'; };
  /* عکس با کیفیت کامل (نه نسخهٔ کوچک) برای پس‌زمینهٔ بالای صفحه */
  function wsImgFull(a){
    try{ if(!a || ATT_KIND(a.ext) !== 'img') return '';
      if(a.src === 's3'){ const loc = s3Local.get(a.key); if(loc) return '<img src="' + esc(loc) + '" alt="">'; const tk0 = (a.slot === 2 ? 2 : 1) + ':' + a.key, now = window.s3SrcNow ? window.s3SrcNow(tk0) : ''; if(now) return '<img src="' + esc(now) + '" alt="">'; return '<img class="att-th s3t" data-hc="1" referrerpolicy="no-referrer" data-tk="' + (a.slot === 2 ? 2 : 1) + ':' + esc(a.key) + '" alt="">'; }
      if(a.url && a.src !== 'drive') return '<img src="' + esc(a.url) + '" alt="" decoding="async" onerror="this.remove()">';
      return attThumb(a) || ''; }catch(e){ return ''; }
  }
  /* آخرین عکس‌های کارگاه (گالری و گزارش روزانه، اگر خوانده شده‌اند) و تصاویر پروژه؛ نقشه نه */
  function wsHeroPics(){
    const out = [], seen = new Set();
    const push = (a, cap) => { if(!a || out.length >= 4) return; const u = a.key || a.url || ''; if(!u || seen.has(u)) return; const h = wsImgFull(a); if(!h) return; seen.add(u); out.push({h, cap: cap || ''}); };
    try{ (window.glPhotosNow ? window.glPhotosNow() : []).filter(x => x.src === 'pg' || x.src === 'rep').slice(0, 8).forEach(x => push(x.a, [x.t, x.fl, x.d ? (faDateLong(x.d) || toFa(x.d)) : ''].filter(Boolean).join(' · '))); }catch(e){}
    try{ const pj = pjCur() || {}; (pj.images || []).forEach((u, i) => { const tg = (pj.imgTags || [])[i] || {}; if(tg.ty === 'نقشه') return; let a = null; try{ a = attachList(u)[0]; }catch(e){} push(a, ''); }); }catch(e){}
    return out;
  }
  /* بی‌عکس: طرح خطی ساختمان و جرثقیل روی رنگ پروژه */
  const WS_HERO_ART = '<svg viewBox="0 0 420 260" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M40 250h340"/><path d="M90 250V96h150v154"/><path d="M90 96h150M90 127h150M90 158h150M90 189h150M90 220h150"/><path d="M115 96v154M140 96v154M165 96v154M190 96v154M215 96v154" opacity=".55"/><path d="M90 96V74M115 96V80M140 96V74M165 96V80M190 96V74M215 96V80M240 96V74" opacity=".7"/><path d="M290 250V40"/><path d="M290 40H120M290 40h70"/><path d="M290 22l-170 18M290 22l70 18M290 22v18"/><path d="M290 70l12-30M290 100l12-30M290 130l12-30M290 160l12-30M290 190l12-30M290 220l12-30" opacity=".5"/><rect x="338" y="40" width="20" height="13"/><path d="M168 40v62"/><rect x="160" y="102" width="16" height="9"/></svg>';
  /* عنوان بالای میز کار: نام پروژه (بی سلام و نام شخص) */
  function wsHello(){ let p = null; try{ p = pjCur(); }catch(e){} return (p && p.name) || 'میز کار'; }
  const WS_OK_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function wsHero2Html(qrow, L, H){
    let p = null, dl = ''; try{ p = pjCur(); }catch(e){} try{ dl = faDateLong(todayShamsi()) || ''; }catch(e){}
    let hue = 205; try{ hue = pjHue(PJ.cur); }catch(e){}
    let ph = ''; try{ ph = window.pjPhaseLabel ? window.pjPhaseLabel() : ''; }catch(e){}
    /* ۸۸۷: همان یک عکس خانه، اسناد و گزارش‌ها (نه چرخش چند عکس که هر کدام جدا بارگیری می‌شد) */
    let pics = []; try{ const P1 = window.h3HeroPick ? window.h3HeroPick(p || {}) : null; pics = P1 ? [{h: P1.h, cap: P1.cap || ''}] : []; }catch(e){}
    const on = PG_HELP.has('desk');
    /* ثبت سریع: همان فرم‌های «ثبت تازه» که این نفر اجازه دارد (بی‌فهرست‌ها) */
    let AL = []; try{ AL = homeAddList().filter(a => a && a.run && !/List$|^qcIr$/.test(a.k)); }catch(e){}
    ws.hAdd = AL.slice(0, 4);
    const RV = {}; Object.keys(WS_ADD).forEach(m => [].concat(WS_ADD[m]).forEach(a => { RV[a] = m; }));
    const aIc = a => { try{ const m = wsMod(RV[a.k] || a.k); return (m && m.ic()) || WS_PLUS; }catch(e){ return WS_PLUS; } };
    /* منتظر شما: بخش‌هایی که کار منتظر دارند، با عدد */
    const need = L.filter(x => { const h = H.get(x.k); return h && h.hot && h.n; }).map(x => ({a: 'data-ws="' + x.k + '"', n: H.get(x.k).n, t: x.t}));
    try{ (ws.tools && ws.tools.fol || []).forEach((x, i) => { if(x.alert && x.n) need.push({a: 'data-wst="fol:' + i + '"', n: x.n, t: x.t}); }); }catch(e){}
    const words = wsHello().split(' ').map((w, i) => '<span class="wh2-w"><span style="--i:' + i + '">' + esc(w) + '</span></span>').join(' ');
    return '<section class="wh2 pg-hero' + (on ? ' help' : '') + '" data-pgkey="desk" style="--h:' + hue + '">'
      + '<div class="wh2-ph" aria-hidden="true"><div class="wh2-art">' + WS_HERO_ART + '</div>' + pics.map((x, i) => '<div class="wh2-f' + (i ? '' : ' on') + '" data-cap="' + esc(x.cap) + '">' + x.h + '</div>').join('') + '</div>'
      + (PG_TIPS.desk && PG_TIPS.desk.length ? '<button type="button" class="pg-hg" data-pghelp="1" aria-expanded="' + on + '" title="راهنمای این بخش" aria-label="راهنمای این بخش">?</button>' : '')
      + '<div class="wh2-in">'
      +   '<div class="wh2-d">' + (ph ? '<b>' + esc(ph) + '</b>' : '') + '<span>' + esc(['میز کار', dl].filter(Boolean).join(' · ')) + '</span></div>'
      +   '<h2 class="wh2-t">' + words + '</h2>' + (window.pjChipHtml ? window.pjChipHtml() : '')
      +   (pics.length && pics[0].cap ? '<div class="wh2-cap" title="' + esc(pics[0].cap) + '"><i></i><span data-whcap>' + esc(pics[0].cap) + '</span></div>' : '')
      +   qrow
      +   (PG_TIPS.desk && PG_TIPS.desk.length ? '<ul class="pg-tips">' + PG_TIPS.desk.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '')
      +   '<div class="wh2-b">' + ws.hAdd.map((a, i) => '<button type="button" class="wh2-a" data-wshadd="' + i + '" title="' + esc(a.s || a.t) + '" style="--i:' + i + '"><i>' + aIc(a) + '</i><span>' + esc(a.t) + '</span></button>').join('')
      +     '<div class="wh2-nd"><small>منتظر شما</small><div>' + (need.length ? need.slice(0, 4).map(x => '<button type="button" class="wh2-n" ' + x.a + ' title="' + esc(x.t) + '"><b>' + toFa(x.n) + '</b><span>' + esc(x.t) + '</span></button>').join('') : '<span class="wh2-ok">' + WS_OK_I + 'چیزی منتظر شما نیست</span>') + '</div></div>'
      +   '</div>'
      + '</div>'
      + (pics.length > 1 ? '<div class="wh2-dots" aria-hidden="true">' + pics.map((x, i) => '<i' + (i ? '' : ' class="on"') + '></i>').join('') + '</div>' : '')
      + '</section>';
  }
  /* «پرکاربردهای من»: بخش‌های ستاره‌دار؛ تا وقتی ستاره‌ای نیست، پرکاربردترین‌ها */
  function wsPins2Html(P, auto, H){
    if(!P.length) return '';
    let pic = ''; try{ const g = (window.glPhotosNow ? window.glPhotosNow() : []).find(x => x.src === 'pg' || x.src === 'rep'); pic = g ? wsImgFull(g.a) : ''; }catch(e){}
    return '<div class="wp2"><div class="wp2-h">' + WS_STAR + '<b>' + (auto ? 'پرکاربردها' : 'پرکاربردهای من') + '</b><small>' + (auto ? 'با ستارهٔ کنار هر بخش، آن را این‌جا ثابت کنید' : 'با ستارهٔ کنار هر بخش اضافه یا برداشته می‌شود') + '</small></div><div class="wp2-g">'
      + P.map((x, i) => { const h = H.get(x.k) || wsHint(x.k), ic = x.ic() || '';
          return '<div class="wp2-t" role="button" tabindex="0" data-ws="' + x.k + '" style="--gc:' + WS_GC(x.k) + ';--i:' + i + '"><span class="wp2-cv">' + (x.k === 'gl' && pic ? pic : '<span class="wp2-w" aria-hidden="true">' + ic + '</span>') + '</span>'
            + (h && h.n ? '<em class="' + (h.hot ? 'hot' : '') + '">' + toFa(h.n) + '</em>' : '') + '<span class="wp2-i">' + ic + '</span><b title="' + esc(String(x.t).replace(/<[^>]+>/g, '')) + '">' + x.t + '</b><small class="' + (h ? (h.hot ? 'h' : h.ok ? 'ok' : '') : '') + '" title="' + esc(h ? h.t : x.s) + '">' + esc(h ? h.t : x.s) + '</small>'
            + window.starBtn('w', x.k, 'wp2-st') + '</div>'; }).join('') + '</div></div>';
  }
  function wsPaint(){
    const list = document.getElementById('wsList'), bar = document.getElementById('wsBar'), panel = document.getElementById('panelTasks');
    if(!list || !bar || !panel) return;
    /* جست‌وجو زیربخش‌ها (inside) را هم پیدا می‌کند */
    const L0 = wsAll(), L = ws.q && String(ws.q).trim() ? L0.concat(WS_MODS.filter(x => x.inside && wsOk(x) && L0.indexOf(x) === -1)) : L0;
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
      /* ترتیب: سنجاق‌شده‌ها، بعد هر بخشی که کار منتظر دارد، بعد بقیه به ترتیب همیشگی */
      const H = new Map(L.map(x => [x.k, wsHint(x.k)]));
      const rank = x => pins.indexOf(x.k) !== -1 ? 0 : (H.get(x.k) && H.get(x.k).hot) ? 1 : (H.get(x.k) && H.get(x.k).n) ? 2 : 3;
      const S = L.map((x, i) => ({x, i})).sort((a, b) => rank(a.x) - rank(b.x) || (rank(a.x) === 0 ? pins.indexOf(a.x.k) - pins.indexOf(b.x.k) : a.i - b.i)).map(o => o.x);
      const P = S.filter(x => pins.indexOf(x.k) !== -1).concat(pins.map(wsMod).filter(x => x && x.inside && wsOk(x) && L.indexOf(x) === -1));
      const hot = L.filter(x => H.get(x.k) && H.get(x.k).hot).length;
      const q = ws.q || '';
      let n = 0;
      const T = wsToolsHtml(n);
      /* دسته‌ها: بخش‌های کاری، پیگیری و ارتباط، مدیریت سامانه — با نوار انتخاب بالای فهرست */
      const C = [{k:'mod', t:'پروژه', d:'اجرا، برنامه‌ریزی، کیفیت، تدارکات و مالی', ic: WS_GI('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'), n: hot}]
        .concat(T.adm ? [{k:'adm', t:'مدیریت سامانه', d:'کاربران، دسترسی، داده و امنیت', ic: WS_GI('<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>'), n: 0}] : []);
      if(!C.some(c => c.k === ws.cat)) ws.cat = 'mod';
      list.dataset.cat = ws.cat;
      list.classList.toggle('ws-segd', C.length > 1);
      /* میز کار ساده و یکدست: بی‌تفکیک «پروژه / مدیریت سامانه» و بی‌کارت خلاصه؛ هر دسته یک سرتیتر کوچک
         و زیرش کاشی‌های هم‌اندازهٔ بخش‌ها (آیکن، نام، یک خط وضعیت، عدد)؛ مدیریت سامانه آخرین دسته با یک کاشی کنسول */
      ws.cat = 'mod'; list.dataset.cat = 'mod'; list.classList.remove('ws-segd');
      const mt = (attr, c, ic, t, st, n, hot, pinK, i, addK) => { const ad = addK ? wsAddOf(addK) : null;
        return '<div class="ws-mt' + (hot ? ' hot' : '') + '" role="button" tabindex="0" ' + attr + ' style="--c:' + c + ';--i:' + (i || 0) + '">'
        + '<span class="ws-mti">' + (ic || '') + '</span>' + (n ? '<em>' + toFa(n) + '</em>' : '')
        + '<b>' + t + '</b><small' + (hot ? ' class="h"' : '') + (st ? ' title="' + String(st).replace(/<[^>]+>/g, '') + '"' : '') + '>' + (st || '&nbsp;') + '</small>'
        + (pinK || ad ? '<span class="ws-acts">' + (ad ? '<button type="button" class="ws-add2" data-ws-add="' + addK + '" title="' + esc(ad.t) + '" aria-label="' + esc(ad.t) + '">' + WS_PLUS + '</button>' : '') + (pinK ? window.starBtn('w', pinK, 'ws-pin') : '') + '</span>' : '') + '</div>'; };
      const modT = (x, i) => { const h = H.get(x.k); return mt('data-ws="' + x.k + '"', x.c, x.ic(), x.t, esc(h ? h.t : x.s), h && h.n, h && h.hot, x.k, i, x.k); };
      /* کارت «بنتو» هر دسته: سربرگ رنگی با آیکن و شمار، بخش‌ها ردیف‌های زنده زیرش */
      const sec = (g, n, body, cnt) => '<section class="ws-bc ws-bc2" data-g="' + esc(g.k || g.t) + '" style="--gc:' + g.c + '"><div class="ws-cv"><span class="ws-cvw" aria-hidden="true">' + (g.ic || '') + '</span><span class="ws-cvn">' + toFa(cnt) + ' بخش' + (n ? ' · ' + toFa(n) + ' منتظر' : '') + '</span><span class="ws-cvt"><span class="ws-cvi">' + (g.ic || '') + '</span><b>' + esc(g.t) + '</b></span></div><div class="ws-bl">' + body + '</div></section>';
      const GR2 = [];
      if(!q){
        if(ws.tools && ws.tools.fol && ws.tools.fol.length){ const F = ws.tools.fol;
          GR2.push(sec({t: 'پیگیری و هماهنگی', c: '#2f8a5f', ic: WS_GI('<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 004 0"/>')}, F.filter(x => x.alert && x.n).length, F.map((x, i) => mt('data-wst="fol:' + i + '"', wsToolC(x.c), x.ic, esc(x.t), x.sub, x.n, x.alert && x.n, '', i)).join(''), F.length)); }
        wsGrpList().forEach(g => { const G = L.filter(x => (WS_GOF[x.k] || 'etc') === g.k && !wsItemOff(x.k)).sort(wsGofOrd); if(!G.length) return;
          GR2.push(sec(g, G.filter(x => H.get(x.k) && H.get(x.k).hot).length, G.map(modT).join(''), G.length)); });
        if(T.adm){ const AI = WS_GI('<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>');
          GR2.push(sec({t: 'مدیریت سامانه', c: '#c4553f', ic: AI}, 0, mt('data-acopen="1"', '#c4553f', AI, 'کنسول مدیریت', 'افراد، دسترسی، داده و امنیت', 0, false, ''), 1)); }
      }
      const qrow = '<div class="ws-qrow"><label class="ws-q">' + WS_Q + '<input type="search" data-ws-q placeholder="جست‌وجو در میز کار یا کل سامانه…" autocomplete="off" value="' + esc(q) + '"></label><button type="button" class="ws-lay" data-wslay="1" title="چیدمان میز کار"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg><span>چیدمان</span></button>' + (window.rxToggleHtml ? window.rxToggleHtml() : '') + '</div>';
      /* پرکاربردها: ستاره‌دارها؛ بی‌ستاره، شش بخشی که بیشتر باز می‌شوند */
      const AP = P.length ? P : pageHeroTop('w:', new Set(L.map(x => x.k)), ['tasks', 'crew', 'wrk', 'apv', 'prc', 'ctr'], 6).map(wsMod).filter(Boolean);
      const wsHtml = wsHero2Html(qrow, L, H)
        + (q ? '' : wsPins2Html(AP, !P.length, H))
        + '<div class="ws-cg ws-cg2" data-cat="mod">'
        +   (q ? (S.length ? '<div class="ws-lb">' + S.map(x => wsRowHtml(x, n++, pins)).join('') + '</div>' : '') : '<div class="ws-bento">' + GR2.join('') + '</div>')
        + '</div>'
        + '<button type="button" class="ws-all" data-ws-gs="1" hidden></button>';
      /* وقتی داده‌های بخش‌ها یکی‌یکی می‌رسند، فهرست فقط اگر واقعاً عوض شده
         دوباره کشیده می‌شود و آن هم بی‌انیمیشن ورود (همان لرزش میز کار) */
      if(list.__h !== wsHtml){
        const qi = document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-ws-q]');
        const still = !!list.__h && !!list.offsetParent, snap = wsFxSnap(list);
        list.classList.toggle('ws-still', still);
        list.innerHTML = wsHtml; list.__h = wsHtml;
        wsFxAfter(list, !still, snap);
        if(qi){ const i = list.querySelector('[data-ws-q]'); if(i){ i.focus(); try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){} } }
      }
      requestAnimationFrame(wsSegInk);
      if(q) wsFilter(q, true);
    }else{
      const x = wsMod(ws.cur) || {};
      const ad = wsAddOf(ws.cur);
      /* سربرگ هر بخش: کارت رنگی هم‌خانوادهٔ میز کار با آیکن، دسته، عنوان، توضیح و وضعیت زندهٔ همان بخش */
      const c = x.c || 'var(--sky)', g = WS_GRP.find(y => y.k === (WS_GOF[ws.cur] || 'etc')), ic = x.ic ? x.ic() : '';
      let h = null; try{ h = wsHint(ws.cur); }catch(e){}
      const html = '<div class="wmh" style="--gc:' + c + '">'
        + '<span class="wmh-w" aria-hidden="true">' + ic + '</span>'
        + '<button type="button" class="ws-back" data-ws-back="1" aria-label="بازگشت به میز کار" title="میز کار">' + WS_BACK + '<span>میز کار</span></button>'
        + '<span class="wmh-i">' + ic + '</span>'
        + '<span class="wmh-tx">' + (g ? '<small class="wmh-g">' + esc(g.t) + '</small>' : '') + '<b class="wmh-t" title="' + esc(x.t || '') + '">' + esc(x.t || '') + '</b>'
        + (x.s ? '<span class="wmh-s' + (h && h.t ? ' sub' : '') + '" title="' + esc(x.s) + '">' + esc(x.s) + '</span>' : '')
        + (h && h.t ? '<em class="wmh-h' + (h.hot ? ' hot' : h.ok ? ' ok' : '') + '"><i></i><span title="' + esc(h.t) + '">' + esc(h.t) + '</span></em>' : '') + '</span>'
        + '<span class="wmh-a">' + window.starBtn('w', ws.cur, 'wmh-st')
        + '<button type="button" class="ws-bxl" data-xlhub="' + esc(ws.cur) + '" title="دانلود و ورود با اکسل (با راهنما)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8l8 8M16 8l-8 8"/></svg><span>اکسل</span></button>'
        + (ad && ws.cur !== 'tasks' ? '<button type="button" class="ws-badd" data-ws-add="' + ws.cur + '" style="--c:' + c + '">' + WS_PLUS + '<span>' + esc(ad.t) + '</span></button>' : '') + '</span>'
        + wsFamHtml(ws.cur) + '</div>';
      if(bar.__h !== html){
        const fresh = bar.__k !== ws.cur, sw0 = !!(bar.__k && bar.offsetParent && bar.classList.contains('wmh-on'));
        bar.innerHTML = html; bar.__h = html; bar.__k = ws.cur; bar.classList.add('wmh-on');
        let rm = false; try{ rm = matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
        if(fresh && !rm){ const an = sw0 ? 'wmh-sw' : 'wmh-in'; bar.classList.remove('wmh-in', 'wmh-sw'); void bar.offsetWidth; bar.classList.add(an); clearTimeout(bar.__t); bar.__t = setTimeout(() => bar.classList.remove(an), 1400); }
      }
      /* نوار «نیروی انسانی» هست ولی دفترچه پنهان یا خالی ماند: همین‌جا درست می‌شود */
      { const ctd = document.getElementById('wsCtd'); if(ctd){ ctd.hidden = ws.cur !== 'ctr'; if(ws.cur === 'ctr'){ const h = document.getElementById('wsHost'); if(h) h.hidden = false; if(!ctd.firstElementChild || ctd.__stale) setTimeout(() => { try{ ctcRepaint(); }catch(e){} }, 0); } } }
    }
  }
  /* ====== حرکت‌های میز کار ======
     ورود نرم بالای صفحه، نمایان شدن دسته‌ها با اسکرول، نور دنبال ماوس روی کارت‌ها، کج شدن کارت‌های پرکاربرد،
     تکان عدد و تازه شدن متن وقتی داده‌ای می‌رسد، و پرواز بخش ستاره‌دار به «پرکاربردهای من». با «کاهش حرکت» سیستم همه خاموش. */
  const wfxOff = () => { try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
  const wfxKey = el => (el.classList.contains('wh2-n') ? 'n:' : 'p:') + (el.dataset.ws || el.dataset.wst || '');
  function wsFxSnap(list){
    const m = new Map(); try{ list.querySelectorAll('.wp2-t[data-ws], .wh2-n').forEach(el => { const em = el.querySelector(':scope > em, :scope > b'), sm = el.querySelector(':scope > small');
      m.set(wfxKey(el), {n: em ? +toEn(em.textContent) || 0 : 0, s: sm ? sm.textContent : ''}); }); }catch(e){}
    return m;
  }
  function wsFxAfter(list, first, snap){
    const S = Array.from(list.querySelectorAll('.ws-bc2'));
    if(wfxOff()){ list.classList.remove('wfx-in', 'wfx-rv'); return; }
    if(first){ list.classList.remove('wfx-in'); void list.offsetWidth; list.classList.add('wfx-in'); clearTimeout(wsFxAfter.t); wsFxAfter.t = setTimeout(() => list.classList.remove('wfx-in'), 2600); wsFxAfter.seen = new Set(); }
    /* دسته‌ها با اسکرول ظاهر می‌شوند؛ آنچه قبلاً دیده شده، در نقاشی دوباره بی‌حرکت سر جایش است */
    const seen = wsFxAfter.seen || (wsFxAfter.seen = new Set());
    if(wsFxAfter.io){ wsFxAfter.io.disconnect(); wsFxAfter.io = null; }
    if('IntersectionObserver' in window && (first || list.classList.contains('wfx-rv'))){
      list.classList.add('wfx-rv');
      S.forEach(x => { if(seen.has(x.dataset.g)) x.classList.add('wfx-on'); });
      const io = wsFxAfter.io = new IntersectionObserver(es => es.forEach(en => { if(en.isIntersecting){ en.target.classList.add('wfx-on'); seen.add(en.target.dataset.g); io.unobserve(en.target); } }), {threshold: .06});
      S.forEach(x => { if(!x.classList.contains('wfx-on')) io.observe(x); });
    }else S.forEach(x => x.classList.add('wfx-on'));
    /* داده‌ای رسید: عدد می‌پرد و حلقه می‌زند، متن تازه از پایین بالا می‌آید */
    if(!first && snap && snap.size){
      list.querySelectorAll('.wp2-t[data-ws], .wh2-n').forEach(el => { const o = snap.get(wfxKey(el)); if(!o) return;
        const em = el.querySelector(':scope > em, :scope > b'), sm = el.querySelector(':scope > small'), n = em ? +toEn(em.textContent) || 0 : 0;
        try{ if(em && n > o.n){ em.animate([{transform: 'scale(1)'}, {transform: 'scale(1.45)'}, {transform: 'scale(1)'}], {duration: 520, easing: 'cubic-bezier(.3,1.6,.5,1)'});
            em.animate([{boxShadow: '0 0 0 0 rgba(208,71,58,.5)'}, {boxShadow: '0 0 0 10px rgba(208,71,58,0)'}], {duration: 900, iterations: 2}); }
          if(sm && o.s && sm.textContent !== o.s){ sm.animate([{transform: 'translateY(70%)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 460, easing: 'cubic-bezier(.3,1.4,.5,1)'});
            el.animate([{backgroundColor: 'rgba(47,111,176,0)'}, {backgroundColor: 'rgba(47,111,176,.12)'}, {backgroundColor: 'rgba(47,111,176,0)'}], {duration: 1500}); } }catch(e){}
      });
    }
  }
  /* عکس‌های بالای صفحه هر چند ثانیه عوض می‌شوند (فقط وقتی دیده می‌شود) */
  setInterval(() => { try{ if(document.hidden || wfxOff()) return; const h = document.querySelector('#wsList > .wh2'); if(!h || !h.offsetParent) return;
    const F = h.querySelectorAll('.wh2-f'); if(F.length < 2) return; let i = Array.from(F).findIndex(f => f.classList.contains('on')); if(i < 0) i = 0;
    F[i].classList.remove('on'); i = (i + 1) % F.length; F[i].classList.add('on');
    h.querySelectorAll('.wh2-dots i').forEach((d, j) => d.classList.toggle('on', j === i));
    const c = h.querySelector('[data-whcap]'); if(c && F[i].dataset.cap){ c.textContent = F[i].dataset.cap; if(c.parentNode) c.parentNode.title = F[i].dataset.cap; } }catch(e){} }, 6500);
  /* نور دنبال ماوس (دسته‌ها) و کج شدن ملایم کارت‌های پرکاربرد */
  document.addEventListener('pointermove', e => { if(e.pointerType !== 'mouse') return; const t = e.target.closest && e.target.closest('#wsList .ws-bc2, #wsList .wp2-t'); if(!t) return;
    const r = t.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; t.style.setProperty('--mx', x + 'px'); t.style.setProperty('--my', y + 'px');
    if(t.classList.contains('wp2-t')){ t.style.setProperty('--ry', ((x / r.width - .5) * -10).toFixed(2) + 'deg'); t.style.setProperty('--rx', ((y / r.height - .5) * 8).toFixed(2) + 'deg'); } }, {passive: true});
  /* ستاره: چند ذره دور ستاره، پرواز آیکن به «پرکاربردهای من» و جابه‌جایی نرم بقیهٔ کارت‌ها */
  let wfxStar = null;
  document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('#wsList [data-star^="w:"]'); if(!b) return;
    const R = new Map(); document.querySelectorAll('#wsList .wp2-t[data-ws]').forEach(t => R.set(t.dataset.ws, t.getBoundingClientRect()));
    const host = b.closest('.ws-mt, .wp2-t'), ic = host && host.querySelector('.ws-mti, .wp2-i');
    wfxStar = {k: b.dataset.star.slice(2), r: (ic || b).getBoundingClientRect(), b: b.getBoundingClientRect(), R, t: Date.now(), gc: host ? getComputedStyle(host).getPropertyValue('--gc') || getComputedStyle(host.closest('.ws-bc2') || host).getPropertyValue('--gc') : '', ic: ic ? ic.innerHTML : ''}; }, true);
  function wfxBurst(x, y){ const C = ['#f4c430', '#f08a24', '#2f6fb0', '#2f8f5b'];
    for(let k = 0; k < 12; k++){ const d = document.createElement('span'); d.className = 'wfx-p'; d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;background:' + C[k % 4]; document.body.appendChild(d);
      const a = k / 12 * Math.PI * 2, r = 26 + Math.random() * 16;
      try{ d.animate([{transform: 'translate(-50%,-50%) scale(1)', opacity: 1}, {transform: 'translate(calc(-50% + ' + (Math.cos(a) * r).toFixed(1) + 'px), calc(-50% + ' + (Math.sin(a) * r).toFixed(1) + 'px)) scale(.2)', opacity: 0}], {duration: 650, easing: 'cubic-bezier(.2,.8,.3,1)'}).onfinish = () => d.remove(); }catch(er){ d.remove(); } } }
  document.addEventListener('starchange', e => { const s = wfxStar; wfxStar = null;
    if(!s || !e.detail || e.detail.sec !== 'w' || e.detail.k !== s.k || Date.now() - s.t > 4000 || wfxOff()) return;
    const on = window.starHas('w', s.k);
    if(on) wfxBurst(s.b.left + s.b.width / 2, s.b.top + s.b.height / 2);
    /* کارت‌های پرکاربرد از جای قبلی‌شان به جای تازه می‌لغزند */
    document.querySelectorAll('#wsList .wp2-t[data-ws]').forEach(t => { const o = s.R.get(t.dataset.ws); if(!o) return; const n = t.getBoundingClientRect(); const dx = o.left - n.left, dy = o.top - n.top;
      if(Math.abs(dx) > 1 || Math.abs(dy) > 1){ try{ t.animate([{transform: 'translate(' + dx + 'px,' + dy + 'px)'}, {transform: 'none'}], {duration: 480, easing: 'cubic-bezier(.2,.9,.2,1)'}); }catch(er){} } });
    if(!on) return;
    const tg = document.querySelector('#wsList .wp2-t[data-ws="' + s.k + '"]'); if(!tg) return;
    const ti = tg.querySelector('.wp2-i') || tg, q = ti.getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'wfx-fly'; f.style.cssText = 'left:' + s.r.left + 'px;top:' + s.r.top + 'px;width:' + s.r.width + 'px;height:' + s.r.height + 'px;background:' + (s.gc || 'var(--sky)'); f.innerHTML = s.ic; document.body.appendChild(f);
    const dx = q.left - s.r.left + (q.width - s.r.width) / 2, dy = q.top - s.r.top + (q.height - s.r.height) / 2;
    tg.style.opacity = '0';
    let a = null; try{ a = f.animate([{transform: 'translate(0,0) scale(1) rotate(0)'}, {transform: 'translate(' + (dx * .5) + 'px,' + (dy * .5 - 120) + 'px) scale(1.5) rotate(-12deg)', offset: .5}, {transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.1) rotate(0)'}], {duration: 780, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards'}); }catch(er){}
    const land = () => { f.remove(); tg.style.opacity = ''; try{ tg.animate([{transform: 'scale(.86)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 520, easing: 'cubic-bezier(.3,1.5,.5,1)'}); }catch(er){} const r2 = ti.getBoundingClientRect(); wfxBurst(r2.left + r2.width / 2, r2.top + r2.height / 2); };
    if(a) a.onfinish = land; else land(); });
  /* دسته‌های گزارش‌ها (منوی کناری و صفحهٔ آغاز گزارش‌ها هر دو از همین): [کلید، عنوان، گزارش‌ها، رنگ، آیکن] */
  window.VIEW_GROUPS = [
    ['vg1', 'پروژه و کارگاه', ['intro', 'org', 'daily', 'hr', 'crew', 'dly'], '#3d7fb0', '<path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/>'],
    ['vg2', 'مالی و اسناد', ['admin', 'dcc', 'cf', 'cst', 'pf'], '#6d5bb5', '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/>'],
    ['vg3', 'کنترل و کیفیت', ['pc', 'sch', 'rsk', 'eng', 'qc', 'site', 'prc', 'wh', 'rcn', 'mc', 'mnt', 'vnd'], '#2a8f86', '<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>']];
  /* نوار بالای بخش‌ها — یک قالب برای همه (میز کار، اسناد، گزارش‌ها): عکس پروژه، «بخش · تاریخ» و نام پروژه،
     دکمهٔ «?» با چند نکتهٔ همان بخش، میانبرهای پرکاربرد همان بخش (شمارش `siteLogM.sbUse` منوی کناری) و دنبالهٔ اختیاری */
  const PG_HELP = new Set();
  function pageHeroHtml(o){
    let p = null, dl = ''; try{ p = pjCur(); }catch(e){} try{ dl = faDateLong(todayShamsi()) || ''; }catch(e){}
    let cv = ''; try{ cv = p && window.pjCoverOf ? window.pjCoverOf(p, 'ws-hcv') : ''; }catch(e){}
    const on = PG_HELP.has(o.key);
    return '<section class="ws-hero pg-hero' + (on ? ' help' : '') + '" data-pgkey="' + esc(o.key) + '" style="--h:' + (function(){ try{ return pjHue(PJ.cur); }catch(e){ return 205; } })() + '">'
      + (o.tips && o.tips.length ? '<button type="button" class="pg-hg" data-pghelp="1" aria-expanded="' + on + '" title="راهنمای این بخش" aria-label="راهنمای این بخش">?</button>' : '')
      + '<div class="ws-hx">' + (cv || '') + '<div class="ws-ht"><small>' + esc([o.section, dl].filter(Boolean).join(' · ')) + '</small><h2>' + esc((p && p.name) || o.section || '') + '</h2></div></div>'
      + (o.tips && o.tips.length ? '<ul class="pg-tips">' + o.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '')
      + (o.chips && o.chips.length ? '<div class="ws-hq"><u>میانبرها</u>' + o.chips.map(c => '<button type="button" class="ws-hs" ' + c.attr + ' title="' + esc(c.t) + '"><i>' + (c.ic || '') + '</i><span>' + esc(c.t) + '</span></button>').join('') + '</div>' : '')
      + (o.tail || '') + '</section>';
  }
  /* میانبرها: پرکاربردترین کلیدهای یک پیشوند (w: میز کار، a: اسناد، v: گزارش‌ها)، بعد پیش‌فرض‌ها؛ فقط آنچه در دسترس است */
  function pageHeroTop(prefix, avail, defs, n){
    let use = {}; try{ use = JSON.parse(localStorage.getItem('siteLogM.sbUse') || '{}') || {}; }catch(e){}
    const out = [], add = k => { if(k && avail.has(k) && out.indexOf(k) === -1 && out.length < (n || 6)) out.push(k); };
    Object.keys(use).filter(k => k.indexOf(prefix) === 0).sort((a, b) => use[b] - use[a]).forEach(k => add(k.slice(prefix.length)));
    (defs || []).forEach(add); return out;
  }
  window.pageHeroHtml = pageHeroHtml; window.pageHeroTop = pageHeroTop;
  /* عکس محو پروژه در گوشهٔ سربرگ (مثل خانه و میز کار)؛ بی‌عکس، طرح خطی ساختمان */
  function pgHeroPhHtml(){
    let p = null, ph = ''; try{ p = pjCur(); }catch(e){}
    try{ ph = window.h3HeroPic ? window.h3HeroPic(p || {}) : ''; }catch(e){}
    return '<div class="pg-ph' + (ph ? '' : ' art') + '" aria-hidden="true">' + (ph || (typeof WS_HERO_ART === 'string' ? WS_HERO_ART : '')) + '</div>';
  }
  window.pgHeroPhHtml = pgHeroPhHtml;
  window.pgHeroCapHtml = () => { try{ return window.h3HeroCap(window.h3HeroPick(pjCur() || {}), 'pg-cap'); }catch(e){ return ''; } };
  /* گوشی — وقتی صفحهٔ باز نوار بالای بخش (ws-hero) دارد، عنوان صفحه (#pageTitle) تکراری است (نام بخش در خود نوار هست)؛
     پنهان می‌شود تا نوار بالا در خانه، میز کار، اسناد و گزارش‌ها هم‌ارتفاع بنشیند */
  (function(){ let last = null; const chk = () => { try{ /* getElementsByClassName — مجموعهٔ زنده و کش‌شده؛ به‌جای پیمایش کل DOM هر ۳۵۰ms */ const on = !![...document.getElementsByClassName('ws-hero'), ...document.getElementsByClassName('rvh'), ...document.getElementsByClassName('wh2')].find(h => h.offsetParent && h.matches('.page .panel:not([hidden]) :is(.ws-hero, .rvh, .wh2)'));
      if(on !== last){ last = on; document.documentElement.classList.toggle('pg-hero-on', on); } }catch(e){} };
    uiSync(chk, 700); })();
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pghelp]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const h = b.closest('.pg-hero'), k = h && h.dataset.pgkey, on = !h.classList.contains('help'); h.classList.toggle('help', on); b.setAttribute('aria-expanded', on); if(on) PG_HELP.add(k); else PG_HELP.delete(k); }, true);
  const PG_TIPS = {
    desk: ['هر بخشِ کار روزانه از همین صفحه باز می‌شود؛ عدد کنار هر بخش یعنی موردی منتظر شماست.', 'با ستارهٔ کنار هر بخش (با بردن ماوس) آن را در «پرکاربردهای من» نگه دارید؛ تا ستاره‌ای نزده‌اید، بخش‌هایی که بیشتر باز می‌کنید آن‌جا می‌آیند.', 'دکمه‌های پایین عکس، فرم‌های ثبت تازهٔ شماست و «منتظر شما» کارهایی که اقدام شما را می‌خواهد.', 'جست‌وجو هم بخش‌ها را پیدا می‌کند و هم با Enter در کل سامانه می‌گردد.'],
    docs: ['هر نوع سند (صورت وضعیت، قرارداد، نامه، صورتجلسه، سند طراحی) فهرست و گردش تأیید خودش را دارد.', 'عدد کنار هر نوع، تعداد سندهای باز آن است؛ رنگ قرمز یعنی سند بحرانی یا عقب از موعد.', 'سند تازه را از «ثبت تازه» یا داخل همان نوع سند ثبت کنید.', 'آرشیو همهٔ فایل‌ها و فرم‌های پروژه را یک‌جا دارد.'],
    rep: ['گزارش‌ها فقط‌خواندنی‌اند و از داده‌هایی که ثبت شده ساخته می‌شوند.', 'بازهٔ زمانی هر گزارش را بالای همان گزارش انتخاب کنید.', 'خروجی PDF و اکسل داخل هر گزارش است.']
  };
  window.PG_TIPS = PG_TIPS;
  function wsHeroHtml(qrow, L, pins){
    const M = new Map((L || []).map(x => [x.k, x]));
    const top = pageHeroTop('w:', new Set(M.keys()), (pins || []).concat(['tasks', 'crew', 'wrk', 'apv', 'prc', 'ctr']));
    return pageHeroHtml({key: 'desk', section: 'میز کار', tips: PG_TIPS.desk, chips: top.map(k => ({attr: 'data-ws="' + k + '"', ic: M.get(k).ic() || '', t: M.get(k).t})), tail: qrow});
  }
  /* کنسول مدیریت: وضعیت سامانه در یک نگاه — کاربران، پشتیبان، ورود ناموفق، خطاهای برنامه و نسخهٔ سایت */
  function wsAdmHead(){
    let isA = false; try{ isA = isAdminUser(); }catch(e){} if(!isA) return '';
    const S = (window.pmSecState && window.pmSecState()) || {}, E = window.pmErrCount ? window.pmErrCount() : null;
    let users = 0; try{ users = listNames().length; }catch(e){}
    let bkAgo = null; try{ bkAgo = S.bk && S.bk.d ? daysSince(S.bk.d) : null; }catch(e){}
    const bld = String((document.querySelector('meta[name="pm-build"]') || {}).content || ''); let pinAll = ''; try{ pinAll = localStorage.getItem('siteLogM.pinAll') || ''; }catch(e){}
    const bTxt = b => b && b.length >= 12 ? toFa(b.slice(4, 6) + '/' + b.slice(6, 8)) + ' · ' + toFa(b.slice(8, 10) + ':' + b.slice(10, 12)) : '—';
    const tile = (k, tone, ic, v, l, sub) => '<button type="button" class="wsa-t ' + tone + '" data-wsadm="' + k + '"><span class="wsa-i">' + ic + '</span><span class="wsa-x"><b>' + v + '</b><u>' + l + '</u><small>' + sub + '</small></span></button>';
    const ok = S.bk === undefined ? '' : bkAgo == null ? 'bad' : bkAgo > 6 ? 'bad' : bkAgo >= 1 ? 'warn' : 'ok';
    const T = [
      tile('users', '', HM_I.people, toFa(users), 'کاربر', 'افراد، نقش‌ها و دسترسی'),
      tile('sec', ok, BK_I.shield, S.bk === undefined ? '…' : bkAgo == null ? 'هرگز' : bkAgo === 0 ? 'امروز' : toFa(bkAgo) + ' روز پیش', 'آخرین پشتیبان', ok === 'bad' ? 'پشتیبان بگیرید' : 'پشتیبان روزانه از همهٔ داده‌ها'),
      tile('sec', S.fail ? 'bad' : 'ok', HM_I.warn || BK_I.shield, toFa(S.fail || 0), 'ورود ناموفق', S.fail ? (S.lock ? toFa(S.lock) + ' حساب قفل شد' : '۲۴ ساعت اخیر') : '۲۴ ساعت اخیر؛ موردی نبود'),
      tile('sec', E && E.n ? (E.g > 5 ? 'bad' : 'warn') : E ? 'ok' : '', HM_I.doc, E ? toFa(E.n) : '…', 'خطای برنامه', E ? (E.n ? toFa(E.g) + ' خطای جدا · ' + toFa(E.u) + ' نفر · ۷ روز' : '۷ روز اخیر؛ بدون خطا') : 'در حال خواندن'),
      tile('ver', pinAll ? 'warn' : 'ok', ST2_I.ref, '<span style="font-size:14px">' + esc(window.pmvTxt ? window.pmvTxt(bld) : bTxt(bld)) + '</span>', 'نسخهٔ سایت', pinAll ? 'برای همه روی نسخهٔ قبلی گذاشته شده' : 'همه آخرین نسخه را می‌بینند')];
    return '<section class="wsa"><div class="wsa-h"><b>وضعیت سامانه</b><small>' + esc(faDateLong(todayShamsi()) || '') + '</small></div><div class="wsa-g">' + T.join('') + '</div></section>';
  }
  /* ابزارهای پیگیری و مدیریت سامانه (همان موارد خانه)، زیر بخش‌ها */
  function wsToolsHtml(n){
    const G = window.__h3G; if(!G) return '';
    const hasCtr = wsOk(wsMod('ctr'));
    const fol = (G.fol || []).filter(x => x.k !== 'ctr' && x.k !== 'wsTools'), adm = (G.adm || []).filter(x => !(hasCtr && x.k === 'ct') && x.k !== 'wsTools');
    const row = (x, g, i) => '<div class="ws-row ws-tool" role="button" tabindex="0" data-wst="' + g + ':' + i + '" data-qs="' + esc(x.t + ' ' + String(x.sub || '').replace(/<[^>]+>/g, '')) + '" style="--c:' + wsToolC(x.c) + ';--i:' + (n++) + '">'
      + '<span class="ws-ri">' + (x.ic || '') + '</span><span class="ws-rt"><b>' + esc(x.t) + '</b><small' + (x.alert ? ' class="h"' : '') + '>' + x.sub + '</small></span>'
      + (x.n ? '<em' + (x.alert ? ' class="hot"' : '') + '>' + toFa(x.n) + '</em>' : '') + '<span class="ws-rc">' + WS_CHEV + '</span></div>';
    ws.tools = {fol, adm};
    return {
      fol: fol.length ? '<div class="ws-gh ws-gt">پیگیری و ارتباط</div><div class="ws-lb">' + fol.map((x, i) => row(x, 'fol', i)).join('') + '</div>' : '',
      /* مدیریت سامانه: همه در «کنسول مدیریت»؛ این‌جا فقط یک ورودی با خلاصهٔ وضعیت */
      adm: adm.length ? '<div class="ws-gh ws-gt">مدیریت سامانه</div><div class="ws-lb"><div class="ws-row ws-tool ws-acc" role="button" tabindex="0" data-acopen="1" style="--c:#c4553f">'
        + '<span class="ws-ri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg></span>'
        + '<span class="ws-rt"><b>کنسول مدیریت سامانه</b><small>افراد و دسترسی، پروژه و قوانین، داده، امنیت و نگهداری — ' + toFa(adm.length + 2) + ' ابزار</small></span><span class="ws-rc">' + WS_CHEV + '</span></div></div>' : '',
      folN: fol.reduce((a, x) => a + (x.alert && x.n ? x.n : 0), 0)
    };
  }

