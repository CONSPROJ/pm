  /* ====== میز کار: بالای صفحه با عکس کارگاه، «پرکاربردهای من» و جلد رنگی هر دسته ====== */
  /* عکس با کیفیت کامل (نه نسخهٔ کوچک) برای پس‌زمینهٔ بالای صفحه */
  function wsImgFull(a){
    try{ if(!a || ATT_KIND(a.ext) !== 'img') return '';
      if(a.src === 's3'){ const loc = s3Local.get(a.key); if(loc) return '<img src="' + esc(loc) + '" alt="">'; const tk0 = (a.slot === 2 ? 2 : 1) + ':' + a.key, now = window.s3SrcNow ? window.s3SrcNow(tk0) : ''; if(now) return '<img src="' + esc(now) + '" alt="">'; return '<img class="att-th s3t" data-hc="1" referrerpolicy="no-referrer" data-tk="' + (a.slot === 2 ? 2 : 1) + ':' + esc(a.key) + '" alt="">'; }
      if(a.url && a.src !== 'drive') return '<img src="' + esc(a.url) + '" alt="" decoding="async" onerror="this.remove()">';
      return attThumb(a) || ''; }catch(e){ return ''; }
  }
  /* آخرین عکس‌های کارگاه (گالری و گزارش روزانه، اگر خوانده شده‌اند) و تصاویر پروژه؛ نقشه نه */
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
      hubPaint('desk', list, deskHub(L, H, AP, !P.length, T));
    }else{
      const html = ws.cur === 'ctr' ? flhHead() : pgHeadWs(ws.cur); if(!html) bar.hidden = true;
      if(bar.__h !== html){
        bar.innerHTML = html; bar.__h = html; bar.__k = ws.cur; bar.classList.toggle('wmh-on', !!html);
      }
      /* نوار «نیروی انسانی» هست ولی دفترچه پنهان یا خالی ماند: همین‌جا درست می‌شود */
      { const ctd = document.getElementById('wsCtd'); if(ctd){ ctd.hidden = ws.cur !== 'ctr'; if(ws.cur === 'ctr'){ const h = document.getElementById('wsHost'); if(h) h.hidden = false; if(!ctd.firstElementChild || ctd.__stale) setTimeout(() => { try{ ctcRepaint(); }catch(e){} }, 0); } } }
    }
  }
  /* ستاره زده شد: چند ذره دور همان ستاره */
  let wfxStar = null;
  document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('#wsList [data-star^="w:"]'); if(b) wfxStar = {k: b.dataset.star.slice(2), b: b.getBoundingClientRect(), t: Date.now()}; }, true);
  function wfxBurst(x, y){ const C = ['#f4c430', '#f08a24', '#2f6fb0', '#2f8f5b'];
    for(let k = 0; k < 12; k++){ const d = document.createElement('span'); d.className = 'wfx-p'; d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;background:' + C[k % 4]; document.body.appendChild(d);
      const a = k / 12 * Math.PI * 2, r = 26 + Math.random() * 16;
      try{ d.animate([{transform: 'translate(-50%,-50%) scale(1)', opacity: 1}, {transform: 'translate(calc(-50% + ' + (Math.cos(a) * r).toFixed(1) + 'px), calc(-50% + ' + (Math.sin(a) * r).toFixed(1) + 'px)) scale(.2)', opacity: 0}], {duration: 650, easing: MO.ez}).onfinish = () => d.remove(); }catch(er){ d.remove(); } } }
  document.addEventListener('starchange', e => { const s = wfxStar; wfxStar = null;
    if(!s || !e.detail || e.detail.sec !== 'w' || e.detail.k !== s.k || Date.now() - s.t > 4000 || uiReduced()) return;
    if(window.starHas('w', s.k)) wfxBurst(s.b.left + s.b.width / 2, s.b.top + s.b.height / 2); });
  /* دسته‌های گزارش‌ها (منوی کناری و صفحهٔ آغاز گزارش‌ها هر دو از همین): [کلید، عنوان، گزارش‌ها]؛ گزارش‌های هر دسته، رنگ و نشانش در CATS */
  window.VIEW_GROUPS = [['rtm', 'زمان و پیشرفت'], ['rst', 'کارگاه'], ['rhr', 'نیروی کار'], ['rfn', 'مالی'], ['rdc', 'اسناد و پیمانکاران'], ['rqs', 'کیفیت و ایمنی'], ['rsp', 'تدارکات و انبار'], ['rpj', 'پروژه']].map(([k, t]) => [k, t, catKeys(k).map(v => v.slice(2))]);
  const PG_HELP = new Set();
  const pgDay = () => { const t = todayShamsi(), p = faParts(t); return FA_DAYS[(faToDate(t) || new Date()).getDay()] + (p ? ' ' + toFa(p[2]) + ' ' + FA_MONTHS[p[1] - 1] : ''); };
  /* میانبرها: پرکاربردترین کلیدهای یک پیشوند (w: میز کار، a: اسناد، v: گزارش‌ها)، بعد پیش‌فرض‌ها؛ فقط آنچه در دسترس است */
  function pageHeroTop(prefix, avail, defs, n){
    let use = {}; try{ use = JSON.parse(localStorage.getItem('siteLogM.sbUse') || '{}') || {}; }catch(e){}
    const out = [], add = k => { if(k && avail.has(k) && out.indexOf(k) === -1 && out.length < (n || 6)) out.push(k); };
    Object.keys(use).filter(k => k.indexOf(prefix) === 0).sort((a, b) => use[b] - use[a]).forEach(k => add(k.slice(prefix.length)));
    (defs || []).forEach(add); return out;
  }
  window.pageHeroTop = pageHeroTop;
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

