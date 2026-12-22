  /* ====== ورود و خروج با QR ======
     ایستگاه (گوشی/تبلت دم در کارگاه، با اجازهٔ att.rec یا att.edit): کد QR که هر ۴۵ ثانیه عوض می‌شود؛ کد جاری و قبلی در lists
     («qr¦{t:[جاری، قبلی], at, by}» در ATN_KIND) نوشته می‌شود. پس عکسِ کد بعد از یکی دو دقیقه بی‌اثر است.
     اسکن: دوربین معمولی گوشی نشانی «?axqr=…&pj=…» را باز می‌کند (یا دکمهٔ «اسکن QR» داخل برنامه، اگر مرورگر BarcodeDetector دارد)؛
     ورود یا خروج همان شخص با ساعت همان لحظه ثبت می‌شود (qi/qo = 'qr'؛ اگر محدودهٔ مکانی تعریف شده: فاصله از کارگاه هم بررسی و gi/go ذخیره می‌شود).
     تنظیمات در cfg: qrOnly (ثبت خودم فقط با QR)، geo: {la, lo, r} */
  const AXQ_ROT = 45000, AXQ_TTL = 150000;
  const AXQ_I = {
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5M20.5 14v.01M14 20.5h.01M17.5 17.5h3v3h-3z"/></svg>',
    scan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M4 12h16"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    bad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v5M12 16.5v.01"/><circle cx="12" cy="12" r="9"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  const axqCanSt = () => attCanR() || attCanE();
  const axqCanUse = () => attCanS() || axP('att.qr');
  const axqPj = () => { try{ return (pjCur() || {}).id || PJ.cur || ''; }catch(e){ return ''; } };
  const axqTok = () => { const a = new Uint8Array(9); crypto.getRandomValues(a); return Array.from(a, b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); };
  const axqLink = t => location.origin + location.pathname + '?axqr=' + t + '&pj=' + encodeURIComponent(axqPj());
  /* شناسهٔ ثابت این دستگاه (برای «هر گوشی یک نفر در روز») */
  const axqDev = () => { let v = ''; try{ v = localStorage.getItem('siteLogM.dev') || ''; if(!v){ v = axqTok() + axqTok(); localStorage.setItem('siteLogM.dev', v); } }catch(e){ v = v || 'x'; } return v; };
  const axqDevDay = o => { try{ if(o){ localStorage.setItem('siteLogM.devDay', JSON.stringify(o)); return o; } return JSON.parse(localStorage.getItem('siteLogM.devDay') || 'null'); }catch(e){ return null; } };
  /* چاپ کد ثابت دم در */
  function axqPrint(){
    const QS = atn.cfg.qrs; if(!QS || !QS.t) return; const pa = document.getElementById('printArea'); if(!pa) return;
    let pjn = ''; try{ pjn = (pjCur() || {}).name || ''; }catch(e){}
    const G = atn.cfg.geo;
    pa.innerHTML = '<div class="axq-pr"><b class="axq-prt">ورود و خروج</b><span class="axq-prp">' + esc(pjn) + '</span><div class="axq-prq">' + qrSvg(axqLink(QS.t)) + '</div>'
      + '<ol><li>دوربین گوشی خودتان را روی کد بگیرید و پیوند را باز کنید.</li><li>با حساب خودتان وارد باشید؛ بار اول ورود، بار دوم خروج ثبت می‌شود.</li><li>هر گوشی در هر روز فقط برای یک نفر ثبت می‌کند.' + (G && G.la ? ' اسکن فقط داخل کارگاه پذیرفته می‌شود.' : '') + '</li></ol>'
      + '<small>کد ' + esc(QS.t.slice(0, 4).toUpperCase()) + ' · ساخته‌شده ' + esc(toFa(QS.d || '')) + '</small></div>';
    pa.classList.add('axq-prm');
    window.addEventListener('afterprint', () => { pa.classList.remove('axq-prm'); pa.innerHTML = ''; }, {once: true});
    setTimeout(() => window.print(), 60);
  }
  async function axqPutNet(o){
    await listsDel(ATN_KIND, {like: 'qr¦*'});
    await kxListAdd(ATN_KIND, 'qr¦' + JSON.stringify(o));
  }
  async function axqGetNet(){
    const r = await supaFetch('lists?kind=eq.' + encodeURIComponent(ATN_KIND) + '&value=like.' + encodeURIComponent('qr¦*') + '&select=value');
    const v = String(((r || []).find(x => String(x && x.value || '').indexOf('qr¦') === 0) || {}).value || ''); if(!v) return null; try{ return JSON.parse(v.slice(v.indexOf('¦') + 1)); }catch(e){ return null; }
  }
  const axqDist = (a, b) => { const R = 6371000, r = x => x * Math.PI / 180, dLa = r(b.la - a.la), dLo = r(b.lo - a.lo);
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.la)) * Math.cos(r(b.la)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.min(1, Math.sqrt(h))); };
  /* اول GPS دقیق (۱۰ ثانیه)، اگر نشد موقعیت شبکه/وای‌فای؛ پیام دقیق برای اجازه نداده/خاموش */
  const axqGeo1 = (hi, to, age) => new Promise((ok, no) => navigator.geolocation.getCurrentPosition(p => ok({la: p.coords.latitude, lo: p.coords.longitude, ac: Math.round(p.coords.accuracy || 0)}), no, {enableHighAccuracy: hi, timeout: to, maximumAge: age}));
  const axqGeo = async () => {
    if(!window.isSecureContext) throw new Error('موقعیت مکانی فقط روی نشانی امن (https) کار می‌کند');
    if(!navigator.geolocation) throw new Error('این مرورگر موقعیت‌یاب ندارد؛ با Chrome یا Safari باز کنید');
    try{ const P = navigator.permissions && await navigator.permissions.query({name: 'geolocation'}); if(P && P.state === 'denied') throw {code: 1}; }catch(e){ if(e && e.code === 1) throw new Error(AXQ_GEO_DENY); }
    try{ return await axqGeo1(true, 10000, 0); }catch(e){ if(e && e.code === 1) throw new Error(AXQ_GEO_DENY); }
    try{ return await axqGeo1(false, 15000, 20000); }catch(e){ if(e && e.code === 1) throw new Error(AXQ_GEO_DENY); }
    throw new Error('موقعیت مکانی پیدا نشد؛ «Location / موقعیت مکانی» گوشی را روشن کنید (در اندروید حالت «دقت بالا»)، چند ثانیه نزدیک پنجره یا فضای باز بمانید و دوباره امتحان کنید');
  };
  const AXQ_GEO_DENY = 'اجازهٔ موقعیت مکانی به سایت داده نشده است. روی قفل کنار نشانی سایت بزنید ← «مجوزها / Permissions» ← «موقعیت / Location» را «اجازه» کنید (آیفون: تنظیمات ← Privacy ← Location Services ← Safari ← While Using). اگر از داخل تلگرام/اینستاگرام باز شده، صفحه را در Chrome یا Safari باز کنید.';

  /* ---------- ایستگاه ---------- */
  let AXQ = null;
  async function axqStation(){
    if(!axqCanSt()) return;
    try{ await qrLoad(); }catch(e){ axErr(e); return; }
    try{ await attLoadCfg(); }catch(e){}
    if(AXQ) axqStop();
    const m = document.createElement('div'); m.id = 'axqM'; m.className = 'axq-bg';
    let pjn = ''; try{ pjn = (pjCur() || {}).name || ''; }catch(e){}
    m.innerHTML = '<div class="axq">'
      + '<div class="axq-hd"><span class="axq-ic">' + AXQ_I.qr + '</span><span class="axq-tt"><b>ورود و خروج با QR</b><small>' + esc(pjn) + '</small></span><button type="button" class="axq-x" data-axqx="1" aria-label="بستن">' + AXQ_I.x + '<span>بستن ایستگاه</span></button></div>'
      + '<div class="axq-main"><div class="axq-qrw"><div class="axq-qr"><div class="axq-ld"></div></div><div class="axq-bar"><i></i></div><small class="axq-hint">با دوربین گوشی کد را اسکن کنید؛ ورود یا خروج شما با ساعت همین لحظه ثبت می‌شود.</small></div>'
      + '<div class="axq-side"><div class="axq-clk"><b></b><small>' + esc(axLong(axToday())) + '</small></div><div class="axq-sum"></div><div class="axq-feed"></div></div></div>'
      + '<div class="axq-st"></div></div>';
    document.body.appendChild(m); document.body.classList.add('axq-open');
    const S = AXQ = {m, prev: '', cur: '', t0: 0, net: true};
    m.addEventListener('click', e => { if(e.target.closest('[data-axqx]')) axqStop(); });
    S.onKey = e => { if(e.key === 'Escape') axqStop(); }; document.addEventListener('keydown', S.onKey);
    try{ if(navigator.wakeLock) S.wl = await navigator.wakeLock.request('screen'); }catch(e){}
    S.onVis = async () => { if(document.visibilityState === 'visible' && AXQ === S){ try{ if(navigator.wakeLock && (!S.wl || S.wl.released)) S.wl = await navigator.wakeLock.request('screen'); }catch(e){} axqRotate(); } };
    document.addEventListener('visibilitychange', S.onVis);
    await axqRotate();
    S.tk = setInterval(() => { if(AXQ !== S) return; const el = Date.now() - S.t0; if(el >= AXQ_ROT) axqRotate(); axqTick(); }, 1000);
    S.fd = setInterval(() => { if(AXQ === S) axqFeed(true); }, 12000);
    axqTick(); axqFeed(true);
  }
  window.axqStation = axqStation;
  async function axqRotate(){
    const S = AXQ; if(!S || S.rot) return; S.rot = true;
    const t = axqTok();
    try{ await axqPutNet({t: [t, S.cur].filter(Boolean), at: Date.now(), by: activeUserName() || ''}); S.prev = S.cur; S.cur = t; S.t0 = Date.now(); S.net = true;
      if(AXQ === S){ S.m.querySelector('.axq-qr').innerHTML = qrSvg(axqLink(t)); } }
    catch(e){ S.net = false; S.t0 = Date.now() - AXQ_ROT + 8000; }
    finally{ S.rot = false; if(AXQ === S) axqTick(); }
  }
  function axqTick(){ const S = AXQ; if(!S) return; const left = Math.max(0, AXQ_ROT - (Date.now() - S.t0));
    const b = S.m.querySelector('.axq-bar i'); if(b) b.style.width = (left / AXQ_ROT * 100).toFixed(1) + '%';
    const c = S.m.querySelector('.axq-clk b'); if(c) c.textContent = toFa(attNow());
    const st = S.m.querySelector('.axq-st'); if(st){ st.className = 'axq-st' + (S.net ? '' : ' bad'); st.textContent = S.net ? 'کد هر ' + toFa(AXQ_ROT / 1000) + ' ثانیه عوض می‌شود · ' + toFa(Math.ceil(left / 1000)) + ' ثانیه تا کد بعدی' : 'اتصال به سرور برقرار نیست؛ کد تازه ساخته نشد. اینترنت این دستگاه را بررسی کنید.'; }
    S.m.classList.toggle('off', !S.net); }
  async function axqFeed(reload){
    const S = AXQ; if(!S) return;
    if(reload){ try{ atn.ld.delete(attYm(axToday())); await attLoadMonth(attYm(axToday())); }catch(e){} if(AXQ !== S) return; }
    const d = axToday(), L = [];
    axStaff().forEach(x => { const r = atn.m.get(attKey(d, x.n)); if(!r) return; if(r.i) L.push({n: x.n, f: 'i', t: r.i, q: r.qi}); if(r.o) L.push({n: x.n, f: 'o', t: r.o, q: r.qo}); });
    L.sort((a, b) => (attMin(b.t) || 0) - (attMin(a.t) || 0));
    const inN = axStaff().filter(x => { const r = atn.m.get(attKey(d, x.n)); return r && r.i && !r.o; }).length;
    S.m.querySelector('.axq-sum').innerHTML = '<div><b>' + toFa(inN) + '</b><small>اکنون در کارگاه</small></div><div><b>' + toFa(L.filter(x => x.f === 'i').length) + '</b><small>ورود امروز</small></div><div><b>' + toFa(L.filter(x => x.f === 'o').length) + '</b><small>خروج امروز</small></div>';
    S.m.querySelector('.axq-feed').innerHTML = L.length ? L.slice(0, 7).map(x => '<div class="axq-f ' + x.f + '">' + avatarHtml(x.n, 'sm', true) + '<span><b>' + esc(x.n) + '</b><small>' + (x.f === 'i' ? 'ورود' : 'خروج') + (x.q ? ' · با QR' : '') + '</small></span><time>' + esc(toFa(x.t)) + '</time></div>').join('')
      : '<div class="axq-emp">هنوز کسی امروز ثبت نکرده است</div>';
  }
  function axqStop(){ const S = AXQ; if(!S) return; AXQ = null; clearInterval(S.tk); clearInterval(S.fd);
    document.removeEventListener('keydown', S.onKey); document.removeEventListener('visibilitychange', S.onVis);
    try{ if(S.wl) S.wl.release(); }catch(e){}
    /* کد آخر باطل شود تا عکس آن بعد از بستن ایستگاه کار نکند */
    axqPutNet({t: [], at: Date.now(), by: activeUserName() || ''}).catch(() => {});
    S.m.remove(); document.body.classList.remove('axq-open'); try{ attRe(); }catch(e){} }

  /* ---------- ثبت با کد ---------- */
  function axqResult(kind, title, sub, extra){
    let m = document.getElementById('axqR'); if(m) m.remove();
    m = document.createElement('div'); m.id = 'axqR'; m.className = 'axq-rbg';
    m.innerHTML = '<div class="axq-r ' + kind + '" role="alertdialog" aria-live="assertive"><span class="axq-ri">' + (kind === 'run' ? '<i class="axq-sp"></i>' : kind === 'ok' || kind === 'out' ? AXQ_I.ok : AXQ_I.bad) + '</span><b>' + esc(title) + '</b>' + (sub ? '<small>' + sub + '</small>' : '')
      + (kind === 'run' ? '' : '<span class="axq-ra">' + (extra || '') + '<button type="button" class="axq-rb" data-axqrx="1">باشه</button></span>') + '</div>';
    document.body.appendChild(m);
    m.addEventListener('click', e => { if(e.target === m || e.target.closest('[data-axqrx]')){ m.remove(); return; } const g = e.target.closest('[data-axqgo]'); if(g){ m.remove(); try{ window.wsOpen ? window.wsOpen('att') : null; }catch(er){} } });
    return m;
  }
  const AXQ_GAP = 15;   /* دقیقه: اسکن دوباره در این فاصله «تکراری» است */
  function axqAsk(title, sub, yesT, noT){ return new Promise(res => {
    const m = axqResult('warn', title, sub, '<button type="button" class="axq-rb pri" data-axqyes="1">' + esc(yesT) + '</button>');
    const b = m.querySelector('[data-axqrx]'); if(b){ b.textContent = noT; b.classList.add('sec'); }
    let done = false; m.addEventListener('click', e => { if(done) return; if(e.target.closest('[data-axqyes]')){ done = true; m.remove(); res(true); } else if(e.target === m || e.target.closest('[data-axqrx]')){ done = true; res(false); } }, true);
  }); }
  async function axqUse(tok, opt){
    const me = activeUserName(), self = !!(opt && opt.self);
    axqResult('run', self ? 'در حال ثبت حضور…' : 'در حال ثبت با QR…', self ? 'بررسی موقعیت و حضور شما' : 'بررسی کد و حضور شما');
    try{
      if(!me) throw new Error('اول وارد سامانه شوید');
      if(self ? !attCanS() : !axqCanUse()) throw new Error('اجازهٔ ثبت ورود و خروج با QR برای شما فعال نیست؛ با مدیر سامانه هماهنگ کنید.');
      atn.cfgLd = false; await attLoadCfg(); await attLoadMonth(attYm(axToday()));
      if(!(atn.ppl || []).some(x => x && !x.off && nameKey(x.n) === nameKey(me))) throw new Error('نام شما در فهرست پرسنل حضور و غیاب این پروژه نیست.');
      /* کد چاپی ثابت دم در (cfg.qrs) — بی‌انقضا تا وقتی مدیر باطلش کند؛ وگرنه کد چرخان ایستگاه */
      const QS = atn.cfg.qrs, printed = !self && !!(QS && QS.t && QS.t === tok);
      if(self && atn.cfg.qrOnly) throw new Error('در این پروژه ورود و خروج فقط با اسکن QR ثبت می‌شود.');
      if(!printed && !self){ const q = await axqGetNet();
        if(!q || !Array.isArray(q.t) || q.t.indexOf(tok) === -1 || Date.now() - (+q.at || 0) > AXQ_TTL) throw new Error(QS && QS.old && QS.old.indexOf(tok) !== -1 ? 'این کد چاپی باطل شده است؛ کد تازهٔ نصب‌شده در ورودی کارگاه را اسکن کنید.' : 'این کد QR منقضی شده است. کد روی صفحهٔ ایستگاه را دوباره اسکن کنید.'); }
      /* هر گوشی در هر روز فقط برای یک نفر: کسی نمی‌تواند با گوشی خودش برای دیگری ثبت کند */
      const dv = axqDev(), d0 = axToday();
      const other = axStaff().find(x => nameKey(x.n) !== nameKey(me) && (atn.m.get(attKey(d0, x.n)) || {}).dv === dv);
      const lo = axqDevDay(); if(other || (lo && lo.d === d0 && lo.u && nameKey(lo.u) !== nameKey(me)))
        throw new Error('این گوشی امروز برای «' + (other ? other.n : lo.u) + '» ثبت کرده است. هر کس باید با گوشی و حساب خودش اسکن کند.');
      /* بدون موقعیت مکانی روشن و داخل محدودهٔ پروژه، هیچ ثبتی پذیرفته نمی‌شود */
      const G = axqGeoEff();
      if(!G) throw new Error('محدودهٔ مکانی کارگاه هنوز تعیین نشده است؛ تا مدیر آن را تعیین نکند، ورود و خروج با QR ثبت نمی‌شود.');
      axqResult('run', 'در حال بررسی موقعیت مکانی…', 'موقعیت مکانی (GPS) گوشی باید روشن باشد');
      let g;
      try{ g = await axqGeo(); }catch(e){ throw new Error((e && e.message ? e.message + '. ' : '') + 'بدون موقعیت مکانی، ورود و خروج ثبت نمی‌شود: GPS گوشی را روشن کنید و به مرورگر اجازهٔ «موقعیت» بدهید، بعد دوباره اسکن کنید.'); }
      { const dd = axqDist(G, g), ac = g.ac || 0;
        if(dd - Math.min(ac, 100) > G.r) throw new Error('شما ' + toFa(Math.round(dd)) + ' متر از کارگاه فاصله دارید (حداکثر ' + toFa(G.r) + ' متر). ورود و خروج فقط داخل محدودهٔ پروژه ثبت می‌شود.');
        if(ac > Math.max(300, G.r * 2)) throw new Error('موقعیت گوشی دقیق نیست (خطای حدود ' + toFa(ac) + ' متر). GPS / «دقت بالا» را روشن کنید، چند ثانیه نزدیک پنجره بمانید و دوباره اسکن کنید.'); }
      const d = axToday(), k = attKey(d, me), r = atn.m.get(k) || {}, now = attNow();
      if(r.s === 'l' || r.s === 'm') throw new Error('امروز برای شما ' + (r.s === 'l' ? 'مرخصی' : 'مأموریت') + ' ثبت شده است.');
      /* اسکن‌های پشت‌سرهم (کمتر از AXQ_GAP دقیقه) ناهنجاری‌اند: همان ثبت قبلی معتبر می‌ماند، بی‌پیام خطا */
      const nm = attMin(now) || 0, gap = (t0) => { const x = attMin(t0); return x == null ? 999 : nm - x; };
      const dupOf = r.o ? 'o' : r.i ? 'i' : '';
      if(dupOf && gap(r[dupOf]) >= 0 && gap(r[dupOf]) < AXQ_GAP){
        try{ await axPut(k, {an: (+r.an || 0) + 1, ant: now}, 'اسکن تکراری (نادیده)'); }catch(e){}
        axqResult('ok', (dupOf === 'i' ? 'ورود' : 'خروج') + ' شما ثبت است · ' + toFa(r[dupOf]), esc(me) + ' · اسکن دوباره در ' + toFa(now) + ' تکراری بود و همان ثبت قبلی معتبر ماند.' + (dupOf === 'i' ? '<br>برای خروج، هنگام رفتن اسکن کنید.' : ''));
        try{ attRe(); }catch(e){} return; }
      if(r.i && r.o){ axqResult('warn', 'ورود و خروج امروز شما قبلاً ثبت شده است', 'ورود ' + esc(toFa(r.i)) + ' · خروج ' + esc(toFa(r.o)) + '<br>برای اصلاح با مسئول حضور و غیاب هماهنگ کنید.'); return; }
      const f = r.i ? 'o' : 'i', patch = {[f]: now, ['q' + f]: self ? 'gps' : printed ? 'qrp' : 'qr', dv};
      /* ورود بعد از پایان شیفت (یا روز تعطیل) فقط با تأیید «اضافه‌کاری» */
      if(f === 'i'){ const sh = axShiftOf(me), ss = attMin(sh && sh.s), se = attMin(sh && sh.e), off = axOff(d);
        const after = ss != null && se != null && se > ss && nm >= se;
        if(after || off){
          const yes = await axqAsk('ورود ' + (off ? 'در روز تعطیل' : 'بعد از پایان شیفت'), esc(me) + ' · ساعت ' + toFa(now) + (off ? '' : ' (شیفت «' + esc(sh.n || '') + '» ' + toFa(sh.s) + ' تا ' + toFa(sh.e) + ')') + '<br><b>برای اضافه‌کاری آمده‌اید؟</b>', 'بله، اضافه‌کاری', 'خیر');
          if(!yes){ axqResult('warn', 'ورود ثبت نشد', 'ورود خارج از ساعت شیفت فقط به‌عنوان اضافه‌کاری ثبت می‌شود. اگر اشتباه است با مسئول حضور و غیاب هماهنگ کنید.'); return; }
          patch.ox = 1; axqResult('run', 'در حال ثبت اضافه‌کاری…', ''); } }
      if(g) patch['g' + f] = [Math.round(g.la * 1e5) / 1e5, Math.round(g.lo * 1e5) / 1e5, g.ac];
      await axPut(k, patch, (f === 'i' ? 'ورود' : 'خروج') + ' با QR'); axqDevDay({d: d, u: me});
      try{ if(navigator.vibrate) navigator.vibrate(f === 'i' ? 60 : [40, 60, 40]); }catch(e){}
      const c = axCalc(me, d);
      axqResult(f === 'i' ? 'ok' : 'out', (f === 'i' ? (patch.ox ? 'ورود اضافه‌کاری' : 'ورود') : 'خروج') + ' شما ثبت شد · ' + toFa(now), esc(me) + ' · ' + esc(axLong(d))
        + (f === 'i' && c.late && !patch.ox ? '<br><em class="late">' + axLateTxt(c.late, 'تأخیر') + '</em>' : '') + (f === 'o' && c.dur ? '<br>کارکرد امروز ' + attHm(c.dur) : ''));
      try{ attRe(); }catch(e){}
    }catch(err){ axqResult('bad', 'ثبت نشد', esc(String(err && err.message || err))); }
  }
  /* باز شدن از اسکن دوربین: ?axqr=…&pj=… */
  (function(){
    let qs; try{ qs = new URLSearchParams(location.search); }catch(e){ return; }
    let tok = qs.get('axqr'), pj = qs.get('pj') || '';
    if(tok){ try{ sessionStorage.setItem('siteLogM.axqr', JSON.stringify({t: tok, pj, at: Date.now()})); history.replaceState(null, '', location.pathname); }catch(e){} }
    let P = null; try{ P = JSON.parse(sessionStorage.getItem('siteLogM.axqr') || 'null'); }catch(e){}
    if(!P || !P.t || Date.now() - (+P.at || 0) > 600000) { try{ sessionStorage.removeItem('siteLogM.axqr'); }catch(e){} return; }
    let n = 0; const go = () => { n++;
      let me = ''; try{ me = activeUserName(); }catch(e){}
      if(!me || typeof pjCur !== 'function'){ if(n < 120) setTimeout(go, 500); return; }
      const cur = axqPj();
      if(P.pj && cur && P.pj !== cur && window.pjSwitchTo){ if(n > 1 && sessionStorage.getItem('siteLogM.axqrSw') === P.pj){ try{ sessionStorage.removeItem('siteLogM.axqr'); }catch(e){} axqResult('bad', 'ثبت نشد', 'این کد مربوط به پروژهٔ دیگری است که به آن دسترسی ندارید.'); return; }
        try{ sessionStorage.setItem('siteLogM.axqrSw', P.pj); }catch(e){} window.pjSwitchTo(P.pj); return; }
      try{ sessionStorage.removeItem('siteLogM.axqr'); sessionStorage.removeItem('siteLogM.axqrSw'); }catch(e){}
      axqUse(P.t); };
    setTimeout(go, 1200);
  })();

  /* ---------- اسکن داخل برنامه (BarcodeDetector) ---------- */
  /* اسکن داخل برنامه روی همهٔ گوشی‌ها (آیفون BarcodeDetector ندارد → jsQR از lib) */
  const axqScanOk = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  let axqJsqrP = null;
  const axqJsqr = () => window.jsQR ? Promise.resolve() : (axqJsqrP = axqJsqrP || new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'lib/jsQR-1.4.0.js'; sc.onload = ok; sc.onerror = () => { axqJsqrP = null; no(new Error('خوانندهٔ QR بارگذاری نشد')); }; document.head.appendChild(sc); }));
  window.axqScanGo = () => axqScan();
  window.axqSelfOk = () => { try{ return attCanS() || axqCanUse(); }catch(e){ return false; } };
  async function axqScan(){
    if(!axqScanOk()){ axqResult('warn', 'دوربین گوشی را باز کنید', 'این مرورگر اسکن داخل برنامه ندارد؛ با برنامهٔ دوربین گوشی کد QR ایستگاه را اسکن کنید تا همین‌جا ثبت شود.'); return; }
    let m = document.getElementById('axqS'); if(m) m.remove();
    m = document.createElement('div'); m.id = 'axqS'; m.className = 'axq-sbg';
    m.innerHTML = '<div class="axq-s"><video playsinline muted></video><i class="axq-frame"></i><div class="axq-sh"><b>کد QR ایستگاه را در کادر بگیرید</b><button type="button" class="axq-x" data-axqsx="1" aria-label="بستن">' + AXQ_I.x + '</button></div></div>';
    document.body.appendChild(m);
    let stream = null, done = false, raf = 0;
    const stop = () => { done = true; cancelAnimationFrame(raf); try{ stream && stream.getTracks().forEach(t => t.stop()); }catch(e){} m.remove(); };
    m.addEventListener('click', e => { if(e.target.closest('[data-axqsx]') || e.target === m) stop(); });
    try{
      stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment'}, audio: false});
      const v = m.querySelector('video'); v.srcObject = stream; await v.play();
      let det = null; try{ if('BarcodeDetector' in window){ const F = await window.BarcodeDetector.getSupportedFormats(); if(F.indexOf('qr_code') !== -1) det = new window.BarcodeDetector({formats: ['qr_code']}); } }catch(e){ det = null; }
      if(!det) await axqJsqr();
      const cv = document.createElement('canvas'), cx = cv.getContext('2d', {willReadFrequently: true});
      const read = async () => { if(det){ const R = await det.detect(v); return (R || []).map(x => String(x.rawValue || '')); }
        const w = v.videoWidth, h = v.videoHeight; if(!w || !h) return []; const sc = Math.min(1, 720 / Math.max(w, h));
        cv.width = Math.round(w * sc); cv.height = Math.round(h * sc); cx.drawImage(v, 0, 0, cv.width, cv.height);
        const q = window.jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, {inversionAttempts: 'dontInvert'}); return q && q.data ? [q.data] : []; };
      let last = 0, busy = false; const loop = async ts => { if(done) return; raf = requestAnimationFrame(loop); if(busy || ts - last < 250) return; last = ts; busy = true;
        try{ const R = await read(); busy = false; const hit = (R || []).find(x => /[?&]axqr=/.test(x));
          if(hit && !done){ const u = new URL(hit); const t = u.searchParams.get('axqr'), pj = u.searchParams.get('pj') || ''; stop();
            if(pj && pj !== axqPj()){ try{ sessionStorage.setItem('siteLogM.axqr', JSON.stringify({t, pj, at: Date.now()})); }catch(e){} window.pjSwitchTo && window.pjSwitchTo(pj); return; }
            axqUse(t); } }catch(e){ busy = false; } };
      raf = requestAnimationFrame(loop);
    }catch(err){ stop(); axqResult('bad', 'دوربین باز نشد', esc(err && err.name === 'NotAllowedError' ? 'اجازهٔ دوربین داده نشد.' : String(err && err.message || err)) + '<br>می‌توانید با برنامهٔ دوربین گوشی کد را اسکن کنید.'); }
  }

  /* ---------- تنظیمات QR (زبانهٔ «شیفت و تنظیمات») ---------- */
  function axqPrintedHtml(){
    const QS = atn.cfg.qrs;
    return '<div class="axq-cr axq-pc"><div class="axq-geo">' + AXQ_I.qr + '<span><b>کد QR چاپی حضور</b><small>' + (QS && QS.t
        ? 'فعال · ساخته‌شده ' + esc(toFa(QS.d || '')) + ' · کد ' + esc(QS.t.slice(0, 4).toUpperCase()) + '. هر کس با گوشی و حساب خودش اسکن می‌کند؛ هر گوشی روزی برای یک نفر.' + (axqGeoEff() ? '' : ' <em class="axq-wn">محدودهٔ مکانی تعیین نشده: تا تعیین نشود اسکن‌ها ثبت نمی‌شوند.</em>')
        : 'یک کد ثابت بسازید، چاپ کنید و در ورودی کارگاه نصب کنید؛ دیگر به گوشی یا تبلت ایستگاه نیاز نیست.') + '</small></span></div>'
      + '<div class="axq-ga">' + (QS && QS.t ? '<button type="button" class="ax-sec" data-axqp="print">چاپ کد</button><button type="button" class="ax-sec dg" data-axqp="new">باطل کردن و کد تازه</button><button type="button" class="ax-sec dg" data-axqp="off">خاموش</button>'
        : '<button type="button" class="ax-sec" data-axqp="new">ساختن کد چاپی</button>') + '</div></div>';
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-axqp]'); if(!b) return; e.preventDefault(); if(!attCanE()) return;
    const k = b.dataset.axqp, QS = atn.cfg.qrs;
    if(k === 'print'){ try{ await qrLoad(); }catch(err){ axErr(err); return; } axqPrint(); return; }
    if((k === 'new' && QS && QS.t) || k === 'off'){ if(!(await askConfirm(k === 'off' ? 'کد چاپی خاموش شود؟' : 'کد چاپی فعلی باطل شود؟', 'برگه‌های چاپ‌شدهٔ فعلی دیگر کار نمی‌کنند' + (k === 'new' ? ' و باید کد تازه را چاپ کنید.' : '.'), k === 'off' ? 'خاموش' : 'باطل و کد تازه'))) return; }
    const old = ((QS && QS.old) || []).concat(QS && QS.t ? [QS.t] : []).slice(-10);
    b.disabled = true;
    try{ await attSave('cfg', {qrs: k === 'off' ? (old.length ? {old} : null) : {t: axqTok() + axqTok().slice(0, 3), d: todayShamsi(), by: activeUserName() || '', old}});
      axToast(k === 'off' ? 'کد چاپی خاموش شد' : 'کد چاپی تازه ساخته شد؛ چاپش کنید');
      if(k === 'new'){ try{ await qrLoad(); axqPrint(); }catch(err){} } }
    catch(err){ axErr(err); }
    b.disabled = false; attRe(); window.axqDoorPaint();
  });
  /* مختصات ثبت‌شده در «اطلاعات پروژه» */
  const axqPjLL = () => { try{ const p = (window.pjCur && window.pjCur()) || {}; const la = parseFloat(toEn(p.lat || '')), lo = parseFloat(toEn(p.lng || '')); return isFinite(la) && isFinite(lo) && (la || lo) ? {la, lo} : null; }catch(e){ return null; } };
  /* محدودهٔ مؤثر: آن‌چه مدیر تعیین کرده، وگرنه مختصات پروژه با شعاع ۲۰۰ متر */
  /* محدوده همیشه روی مختصات «اطلاعات پروژه»؛ از تنظیمات فقط شعاع خوانده می‌شود */
  const axqGeoEff = () => { const P = axqPjLL(); if(!P) return null; const r = Math.max(30, Math.min(3000, +(atn.cfg.geo && atn.cfg.geo.r) || 200)); return {la: P.la, lo: P.lo, r, src: 'pj'}; };
  /* نقشهٔ سبک از کاشی‌ها (ماهواره، با جایگزین OSM/CARTO) — بی‌iframe، سریع، با دایرهٔ شعاع */
  const AXQ_TILES = ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', 'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png'];
  function axqMapHtml(G){
    const cos = Math.cos(G.la * Math.PI / 180), want = Math.max(G.r / 62, 0.3);
    const z = Math.max(12, Math.min(18, Math.floor(Math.log2(156543.034 * cos / want))));
    const n = Math.pow(2, z), mpp = 156543.034 * cos / n;
    const px = (G.lo + 180) / 360 * n * 256, py = (1 - Math.log(Math.tan(G.la * Math.PI / 180) + 1 / cos) / Math.PI) / 2 * n * 256;
    const tx = Math.floor(px / 256), ty = Math.floor(py / 256);
    let t = '';
    for(let dx = -2; dx <= 2; dx++) for(let dy = -1; dy <= 1; dy++){
      const x = ((tx + dx) % n + n) % n, y = ty + dy; if(y < 0 || y >= n) continue;
      const u = AXQ_TILES.map(T => T.replace('{z}', z).replace('{x}', x).replace('{y}', y));
      t += '<img alt="" draggable="false" loading="lazy" referrerpolicy="no-referrer" src="' + u[0] + '" data-alt="' + esc(u.slice(1).join(' ')) + '" style="left:calc(50% + ' + Math.round((tx + dx) * 256 - px) + 'px);top:calc(50% + ' + Math.round(y * 256 - py) + 'px)">';
    }
    const dpx = Math.round(2 * G.r / mpp);
    return '<div class="axq-map" dir="ltr">' + t + '<i class="axq-mc" style="width:' + dpx + 'px;height:' + dpx + 'px"></i><i class="axq-mp">' + AXQ_I.pin + '</i>'
      + '<span class="axq-ml"><a href="https://www.google.com/maps?q=' + G.la + ',' + G.lo + '" target="_blank" rel="noopener">Google</a><a href="https://neshan.org/maps/@' + G.la + ',' + G.lo + ',17z" target="_blank" rel="noopener">نشان</a></span></div>';
  }
  /* کاشی‌ای که بار نشد → سرور بعدی */
  document.addEventListener('error', e => { const im = e.target; if(!im || im.tagName !== 'IMG' || !im.closest || !im.closest('.axq-map')) return;
    const L = (im.dataset.alt || '').split(' ').filter(Boolean); if(!L.length){ im.style.visibility = 'hidden'; return; } im.dataset.alt = L.slice(1).join(' '); im.src = L[0]; }, true);
  /* مختصات از متن: «35.7, 51.4» یا لینک گوگل‌مپ / OSM / نشان */
  function axqParseLL(t){
    t = toEn(String(t || '')).replace(/%2C/gi, ',').trim(); if(!t) return null;
    const m = t.match(/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/) || t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || t.match(/#map=\d+\/(-?\d+\.\d+)\/(-?\d+\.\d+)/)
      || t.match(/[?&](?:q|query|ll|center|destination)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/i) || t.match(/mlat=(-?\d+\.\d+)&mlon=(-?\d+\.\d+)/i)
      || t.match(/(-?\d{1,2}\.\d{3,})\s*[,،\s]\s*(-?\d{1,3}\.\d{3,})/);
    if(!m) return null; const la = +m[1], lo = +m[2];
    return Math.abs(la) <= 90 && Math.abs(lo) <= 180 && (la || lo) ? {la, lo} : null;
  }
  function axqGeoHtml(){ const G = axqGeoEff(); let ce = false; try{ ce = !!(window.pjCanEditLoc && window.pjCanEditLoc()); }catch(e){}
    return ''
      + '<div class="axq-cr"><div class="axq-geo">' + AXQ_I.pin + '<span><b>محدودهٔ کارگاه (مختصات پروژه)</b>'
      + (G ? '<small>شعاع ' + toFa(G.r) + ' متر دور <bdi dir="ltr">' + toFa(G.la.toFixed(5)) + ', ' + toFa(G.lo.toFixed(5)) + '</bdi> — همان مختصات «اطلاعات پروژه»</small><small>ورود و خروج فقط با موقعیت مکانی روشن و داخل همین دایره ثبت می‌شود؛ عکس کد بیرون از کارگاه کار نمی‌کند.</small>'
           : '<small><em class="axq-wn">مختصات پروژه ثبت نشده — تا ثبت نشود هیچ ورود و خروجی با QR پذیرفته نمی‌شود.</em></small>')
      + '</span></div>' + (G ? axqMapHtml(G) : '')
      + '<div class="axq-ga">'
      + (G ? '<label class="axq-r2">شعاع <input type="number" min="30" max="3000" step="10" class="ax-ed" data-axqgr value="' + esc(String(G.r)) + '"> متر</label>' : '')
      + (ce ? '<button type="button" class="ax-sec" data-axqgeo="set">' + AXQ_I.pin + (G ? 'اصلاح با جای فعلی همین دستگاه' : 'ثبت با جای فعلی همین دستگاه') + '</button>' : '') + '</div>'
      + (ce ? '<div class="axq-ll"><input type="text" class="ax-ed" dir="ltr" data-axqll placeholder="35.7123, 51.4012 یا لینک گوگل‌مپ / نشان"><button type="button" class="ax-sec" data-axqgeo="txt">' + (G ? 'اصلاح مختصات پروژه' : 'ثبت مختصات پروژه') + '</button></div>'
            : (G ? '' : '<small class="axq-hint">مدیر پروژه باید مختصات را در «اطلاعات پروژه» ثبت کند.</small>'))
      + '</div>';
  }
  /* صفحهٔ «QR دم در» از ستون کناری: پیش‌نمایش کد، چاپ، باطل کردن، محدودهٔ مکانی و اسکن‌های امروز */
  window.axqDoorOk = () => { try{ return attCanE(); }catch(e){ return false; } };
  let axqDoorBusy = false;
  window.axqDoorOpen = async () => {
    if(!window.axqDoorOk()) return;
    /* پنجره فوراً با دادهٔ موجود باز می‌شود؛ کتابخانهٔ QR، تنظیمات و ثبت‌های امروز هم‌زمان در پس‌زمینه می‌آیند */
    const m = fxModal('axqDoorM', 'حضور با QR', 'ورود و خروج پرسنل با اسکن کد چاپی', '<div class="axd"></div>', true);
    m.classList.add('axd-bg'); axqDoorBusy = true; window.axqDoorPaint();
    atn.cfgLd = false;
    await Promise.all([qrLoad().catch(() => null), attLoadCfg().catch(() => null), attLoadMonth(attYm(axToday())).catch(() => null)]);
    axqDoorBusy = false; window.axqDoorPaint();
  };
  window.axqDoorPaint = () => {
    const box = document.querySelector('#axqDoorM .axd'); if(!box) return;
    const QS = atn.cfg.qrs, d = axToday(), L = [];
    axStaff().forEach(x => { const r = atn.m.get(attKey(d, x.n)); if(!r) return; if(r.i && /^qr/.test(r.qi || '')) L.push({n: x.n, f: 'i', t: r.i, ox: r.ox, an: r.an}); if(r.o && /^qr/.test(r.qo || '')) L.push({n: x.n, f: 'o', t: r.o}); });
    L.sort((a, b) => (attMin(b.t) || 0) - (attMin(a.t) || 0));
    let svg = ''; try{ svg = QS && QS.t && window.qrcode ? qrSvg(axqLink(QS.t)) : ''; }catch(e){}
    box.innerHTML = '<div class="axd-l"><div class="axd-q' + (svg ? '' : ' none') + '">' + (svg || (axqDoorBusy ? '<i class="axq-sp"></i><small>در حال آماده‌سازی…</small>' : AXQ_I.qr + '<small>هنوز کد چاپی ساخته نشده</small>')) + '</div>'
      + (QS && QS.t ? '<small class="axd-c">کد ' + esc(QS.t.slice(0, 4).toUpperCase()) + ' · ساخته‌شده ' + esc(toFa(QS.d || '')) + (QS.by ? ' · ' + esc(QS.by) : '') + '</small>' : '') + '</div>'
      + '<div class="axd-r">' + axqPrintedHtml() + axqGeoHtml()
      + '<div class="axd-f"><b>اسکن‌های امروز</b>' + (L.length ? L.slice(0, 12).map(x => '<div class="axq-f ' + x.f + '">' + avatarHtml(x.n, 'sm', true) + '<span><b>' + esc(x.n) + '</b><small>' + (x.f === 'i' ? (x.ox ? 'ورود اضافه‌کاری' : 'ورود') : 'خروج') + (x.an ? ' · <em class="axq-an">' + toFa(x.an) + ' اسکن تکراری</em>' : '') + '</small></span><time>' + esc(toFa(x.t)) + '</time></div>').join('') : '<div class="axq-emp">امروز هنوز کسی با QR ثبت نکرده است</div>') + '</div></div>';
  };
  /* ورودی ستون کناری (دسکتاپ)، بعد از «گزارش‌ها» و پیش از «مدیریت سامانه» */
  const axqTabSync = () => { try{ const v = document.getElementById('tabView'); if(!v) return; const ok = window.axqDoorOk(); let b = document.getElementById('tabQr');
    if(!ok){ if(b) b.remove(); return; }
    if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'tab tab-desk tab-qr'; b.id = 'tabQr'; b.title = 'حضور با QR — ورود و خروج پرسنل';
      b.innerHTML = '<span class="ic">' + AXQ_I.qr + '</span><span class="lb">حضور با QR</span>'; b.addEventListener('click', () => window.axqDoorOpen()); v.after(b); }
    sbTabPlace();
  }catch(e){} };
  setTimeout(axqTabSync, 800); uiSync(axqTabSync, 3000);
  function axqCfgHtml(){
    const only = !!atn.cfg.qrOnly;
    return '<section class="ax-form axq-cfg"><div class="ax-fh"><b>ورود و خروج با QR</b><small>ایستگاه QR را روی گوشی یا تبلت در ورودی کارگاه باز کنید؛ پرسنل با دوربین گوشی خودشان اسکن می‌کنند. کد هر ' + toFa(AXQ_ROT / 1000) + ' ثانیه عوض می‌شود.</small></div>'
      + '<div class="axq-cr"><label class="axq-sw"><input type="checkbox" data-axqonly' + (only ? ' checked' : '') + '><span><b>ثبت «حضور من» فقط با QR</b><small>دکمهٔ ثبت مستقیم برداشته می‌شود و هر کس باید کد ایستگاه را اسکن کند.</small></span></label></div>'
      + axqGeoHtml()
      + axqPrintedHtml()
      + '<div class="ax-fa"><button type="button" class="ax-pri" data-axqrst="1">' + AXQ_I.qr + 'باز کردن ایستگاه QR</button></div></section>';
  }
  document.addEventListener('click', async e => {
    const tg = e.target.closest && e.target.closest('[data-axaddtg]'); if(tg){ e.preventDefault(); atn.addOpen = !atn.addOpen; window.attRender(); if(atn.addOpen) setTimeout(() => { const f = document.querySelector('#attArea .ax-fn'); if(f) f.focus(); }, 60); return; }
    const t = e.target.closest && e.target.closest('[data-axqrst], [data-axqrscan], [data-axqgeo]'); if(!t) return;
    if(t.dataset.axqrst != null){ e.preventDefault(); axqStation(); return; }
    if(t.dataset.axqrscan != null){ e.preventDefault(); axqScan(); return; }
    if(t.dataset.axqgeo){ e.preventDefault(); if(!attCanE()) return;
      if(t.dataset.axqgeo === 'txt'){
        const inp = (t.closest('.axq-cr') || document).querySelector('[data-axqll]'), L = axqParseLL(inp ? inp.value : '');
        if(!L){ axErr(new Error('مختصات خوانده نشد؛ مثل 35.7123, 51.4012 یا لینک نقشه وارد کنید')); return; }
        try{ await window.pjSetLoc(L.la, L.lo); axToast('مختصات پروژه ذخیره شد'); }catch(err){ axErr(err); }
        attRe(); window.axqDoorPaint(); return; }
      if(t.dataset.axqgeo === 'del'){ try{ await attSave('cfg', {geo: null}); axToast('محدودهٔ مکانی برداشته شد'); }catch(err){ axErr(err); } attRe(); window.axqDoorPaint(); return; }
      t.disabled = true; try{ const g = await axqGeo(); if((g.ac || 0) > 100) throw new Error('دقت موقعیت این دستگاه ' + toFa(g.ac) + ' متر است؛ برای ثبت مختصات پروژه با گوشی و GPS روشن داخل کارگاه بزنید یا مختصات را دستی وارد کنید.');
        await window.pjSetLoc(g.la, g.lo); axToast('مختصات پروژه با جای فعلی ذخیره شد (دقت ' + toFa(g.ac || 0) + ' متر)'); }catch(err){ axErr(err); } t.disabled = false; attRe(); window.axqDoorPaint(); }
  });
  document.addEventListener('change', async e => {
    const o = e.target.closest && e.target.closest('[data-axqonly]'); if(o){ if(!attCanE()){ o.checked = !o.checked; return; } try{ await attSave('cfg', {qrOnly: o.checked}); axToast(o.checked ? 'ثبت حضور فقط با QR شد' : 'ثبت مستقیم حضور دوباره فعال شد'); }catch(err){ axErr(err); } attRe(); return; }
    const r = e.target.closest && e.target.closest('[data-axqgr]'); if(r && attCanE()){ const v = Math.max(30, Math.min(3000, +toEn(r.value) || 200)); try{ await attSave('cfg', {geo: {r: v}}); axToast('شعاع ' + toFa(v) + ' متر ذخیره شد'); }catch(err){ axErr(err); } attRe(); window.axqDoorPaint(); }
  });
  /* ساعت زنده و «در محل کار از…» */
  uiSync(() => { const now = attMin(attNow());
    document.querySelectorAll('#attArea .ax-clk').forEach(x => { x.textContent = toFa(attNow()); });
    document.querySelectorAll('#attArea .ax-el[data-from], #atnRep .ax-el[data-from]').forEach(x => { x.textContent = attHm(Math.max(0, now - (+x.dataset.from))); }); }, 20000, {lazy: true});
  const axErr = err => { try{ showDialog('err', 'ثبت نشد', friendlyErr(err)); }catch(e){} };
  const axToast = t => { try{ shrToast(t); }catch(e){} };
  const axDayOf = A => A && A.id === 'atnRep' ? atn.day : atn.rd;
  const axCanEditIn = A => A && A.id === 'atnRep' ? attCanE() : (attCanR() || attCanE());
  document.addEventListener('click', async e => {
    const A = e.target.closest && e.target.closest('#attArea, #atnRep'); if(!A) return;
    const t = e.target;
    /* حضور من */
    const sf = t.closest('[data-axself]');
    /* «ثبت ورود/خروج من» هم فقط با موقعیت روشن و داخل محدودهٔ پروژه (همان مسیر QR) */
    if(sf){ if(atn.busy || !attCanS() || atn.cfg.qrOnly) return; atn.busy = true; sf.disabled = true;
      try{ await axqUse(null, {self: true}); }catch(err){ axErr(err); }
      atn.busy = false; sf.disabled = false; return; }
    const go = t.closest('[data-attq]');
    if(go){ if(atn.busy || !axCanEditIn(A)) return; atn.busy = true; go.disabled = true; const k = go.dataset.attq, f = go.dataset.attf;
      try{ await axPut(k, {[f]: attNow()}, (f === 'i' ? 'ورود' : 'خروج') + ' (الان)'); axToast((f === 'i' ? 'ورود ' : 'خروج ') + k.slice(k.indexOf('|') + 1) + ' ثبت شد'); }catch(err){ axErr(err); }
      atn.busy = false; attRe(); return; }
    const fl = t.closest('[data-axflt]'); if(fl){ atn.flt = atn.flt === fl.dataset.axflt ? '' : fl.dataset.axflt; attRe(); return; }
    const vw = t.closest('[data-atnv]'); if(vw){ atn.view = vw.dataset.atnv; window.attRepRender(); return; }
    const tb = t.closest('[data-atntab]'); if(tb){ atn.tab = tb.dataset.atntab; atn.q = ''; atn.flt = ''; atn.sel.clear(); window.attRender(); return; }
    const nt = t.closest('[data-axnote]'); if(nt){ atn.note = atn.note === nt.dataset.axnote ? '' : nt.dataset.axnote; attRe(); setTimeout(() => { const i = document.querySelector('[data-axnotein]'); if(i) i.focus(); }, 60); return; }
    const ns = t.closest('[data-axnotesv]'); if(ns){ const k = ns.dataset.axnotesv, i = A.querySelector('[data-axnotein="' + CSS.escape(k) + '"]');
      try{ await axPut(k, {n: (i && i.value || '').trim()}, 'یادداشت'); atn.note = ''; axToast('یادداشت ذخیره شد'); }catch(err){ axErr(err); } attRe(); return; }
    const bk = t.closest('[data-axbulk]');
    if(bk){ const a = bk.dataset.axbulk; if(a === 'none'){ atn.sel.clear(); attRe(); return; }
      if(atn.busy || !axCanEditIn(A)) return; const d = axDayOf(A), td = axN(d) === axToday(), names = Array.from(atn.sel);
      if(!names.length) return;
      if(a === 'clr'){ let ok = false; try{ ok = await askConfirm('پاک‌کردن ثبت‌ها', 'ورود، خروج و وضعیت ' + toFa(names.length) + ' نفر در ' + toFa(axN(d)) + ' پاک شود؟', 'پاک شود'); }catch(er){} if(!ok) return; }
      let tm = attNow();
      if((a === 'i' || a === 'o') && !td){ const v = window.prompt('ساعت ' + (a === 'i' ? 'ورود' : 'خروج') + ' برای ' + toFa(names.length) + ' نفر (مثلاً 08:00)', a === 'i' ? (axShifts()[0].s || '08:00') : (axShifts()[0].e || '17:00')); if(v == null) return; if(attMin(v) == null){ axErr(new Error('ساعت درست نیست')); return; } tm = toEn(v).trim().padStart(5, '0'); }
      atn.busy = true; bk.disabled = true; let n = 0;
      for(const nm of names){ const k = attKey(d, nm), r = atn.m.get(k) || {};
        try{
          if(a === 'i'){ if(r.i) continue; await axPut(k, {i: tm, s: ''}, 'ورود گروهی'); }
          else if(a === 'o'){ if(!r.i || r.o) continue; await axPut(k, {o: tm}, 'خروج گروهی'); }
          else if(a === 'clr'){ await attSave(k, null); }
          else await axPut(k, {s: a}, AX_SO.find(o => o[0] === a)[1] + ' (گروهی)');
          n++; }catch(err){ axErr(err); break; } }
      atn.busy = false; atn.sel.clear(); axToast(toFa(n) + ' نفر به‌روز شد'); attRe(); return; }
    if(t.closest('[data-axatnimp]')){ if(!attCanP()) return; let L0 = []; try{ L0 = allPeopleNames(); }catch(er){} const have = new Set((atn.ppl || []).filter(x => !x.off).map(x => nameKey(x.n)));
      const add = L0.filter(n => n && !have.has(nameKey(n))).map(n => ({n, r: (function(){ try{ return roleOf(n) || ''; }catch(er){ return ''; } })(), sh: axShifts()[0].id, d0: axToday()}));
      if(!add.length){ axToast('همهٔ کاربران سامانه در فهرست هستند'); return; }
      const L = (atn.ppl || []).filter(x => !add.some(y => nameKey(y.n) === nameKey(x.n))).concat(add);
      try{ await attSave('ppl', L); axToast(toFa(add.length) + ' نفر افزوده شد'); }catch(err){ axErr(err); } attRe(); return; }
    if(t.closest('[data-axadd]')){ if(!attCanP()) return; const F = t.closest('.ax-form'), g = c => ((F.querySelector(c) || {}).value || '').trim();
      const n = g('.ax-fn'); if(!n){ F.querySelector('.ax-fn').focus(); F.querySelector('.ax-fn').classList.add('bad'); return; }
      if(axStaff().some(x => nameKey(x.n) === nameKey(n))){ axErr(new Error(n + ' از قبل در فهرست است')); return; }
      const o = {n, r: g('.ax-fr'), u: g('.ax-fu'), c: toEn(g('.ax-fc')), sh: g('.ax-fs'), ph: toEn(g('.ax-fp')), d0: axToday()}; Object.keys(o).forEach(k => { if(!o[k]) delete o[k]; });
      const L = (atn.ppl || []).filter(x => nameKey(x.n) !== nameKey(n)).concat([o]);
      try{ await attSave('ppl', L); axToast(n + ' به فهرست افزوده شد'); }catch(err){ axErr(err); } attRe(); return; }
    const rm = t.closest('[data-axrm]');
    if(rm){ if(!attCanP()) return; const n = rm.dataset.axrm; let ok = false; try{ ok = await askConfirm('برداشتن از فهرست', n + ' از فهرست حضور و غیاب برداشته شود؟ سوابق قبلی می‌ماند و بعداً می‌شود بازگرداند.', 'برداشتن'); }catch(er){} if(!ok) return;
      const L = (atn.ppl || []).map(x => nameKey(x.n) === nameKey(n) ? Object.assign({}, x, {off: 1}) : x);
      try{ await attSave('ppl', L); }catch(err){ axErr(err); } attRe(); return; }
    const bb = t.closest('[data-axback]');
    if(bb){ if(!attCanP()) return; const n = bb.dataset.axback; atn.showOff = true; const L = (atn.ppl || []).map(x => nameKey(x.n) === nameKey(n) ? Object.assign({}, x, {off: 0, d0: x.d0 || axToday()}) : x);
      try{ await attSave('ppl', L); axToast(n + ' بازگردانده شد'); }catch(err){ axErr(err); } attRe(); return; }
    if(t.closest('[data-axshadd]')){ if(!attCanE()) return; const S = axShifts().slice(); S.push({id: 's' + Date.now().toString(36), n: 'شیفت ' + toFa(S.length + 1), s: '20:00', e: '08:00', g: 15});
      try{ await attSave('cfg', {sh: S}); }catch(err){ axErr(err); } attRe(); return; }
    const shr = t.closest('[data-axshrm]');
    if(shr){ if(!attCanE()) return; const S = axShifts().slice(), ix = +shr.dataset.axshrm; let ok = false; try{ ok = await askConfirm('حذف شیفت', 'شیفت «' + S[ix].n + '» حذف شود؟ افراد این شیفت به شیفت اول منتقل می‌شوند.', 'حذف'); }catch(er){} if(!ok) return;
      S.splice(ix, 1); try{ await attSave('cfg', {sh: S}); }catch(err){ axErr(err); } attRe(); return; }
    const wk = t.closest('[data-axwk]');
    if(wk){ if(!attCanE()) return; const i = +wk.dataset.axwk, W = (atn.cfg.wk || [6]).slice(), j = W.indexOf(i); if(j === -1) W.push(i); else W.splice(j, 1);
      try{ await attSave('cfg', {wk: W.sort()}); }catch(err){ axErr(err); } attRe(); return; }
    const rd = t.closest('[data-atnrd]');
    if(rd){ const st = +rd.dataset.atnrd; atn.rd = !st ? axToday() : axAdd(atn.rd || axToday(), st); atn.sel.clear(); window.attRender(); return; }
    const dl = t.closest('[data-attdel]');
    if(dl){ if(!axCanEditIn(A)) return; const k = dl.dataset.attdel, nm = k.slice(k.indexOf('|') + 1);
      let ok = false; try{ ok = await askConfirm('حذف ثبت', 'ورود، خروج و وضعیت ' + nm + ' در ' + toFa(k.slice(0, k.indexOf('|'))) + ' حذف شود؟', 'حذف'); }catch(er){}
      if(!ok) return;
      try{ await attSave(k, null); axToast('حذف شد'); }catch(err){ axErr(err); } attRe(); return; }
    const nv = t.closest('[data-attnv]');
    if(nv){ const st = +nv.dataset.attnv;
      if(atn.view === 'mon'){ const p = faParts(axN(atn.day)); let y = p[0], m = p[1] + st; if(m > 12){ m = 1; y++; } if(m < 1){ m = 12; y--; } atn.day = y + '/' + String(m).padStart(2, '0') + '/01'; }
      else atn.day = !st ? axToday() : axAdd(atn.day, st);
      window.attRepRender(); return; }
    if(t.closest('[data-axcsv]')){ axCsv(); return; }
    if(t.closest('[data-axprint]')){ document.documentElement.classList.add('ax-printing'); setTimeout(() => { try{ window.print(); }catch(er){} setTimeout(() => document.documentElement.classList.remove('ax-printing'), 800); }, 50); return; }
  });
  document.addEventListener('change', async e => {
    const t = e.target; if(!t || !t.closest) return; const A = t.closest('#attArea, #atnRep'); if(!A) return;
    if(t.matches('[data-axselall]')){ const names = Array.from(A.querySelectorAll('[data-axsel]')).map(x => x.dataset.axsel); names.forEach(n => t.checked ? atn.sel.add(n) : atn.sel.delete(n)); attRe(); return; }
    if(t.matches('[data-axsel]')){ if(t.checked) atn.sel.add(t.dataset.axsel); else atn.sel.delete(t.dataset.axsel); attRe(); return; }
    if(t.matches('[data-axunit]')){ atn.unit = t.value; attRe(); return; }
    if(t.matches('[data-axdt]')){ const d = normDate(toEn(t.value || '')); if(!d) return; if(t.dataset.axdt === 'data-attnv'){ atn.day = toEn(d); window.attRepRender(); } else { atn.rd = toEn(d); atn.sel.clear(); window.attRender(); } return; }
    if(t.matches('[data-axst]')){ if(!axCanEditIn(A)) return; const k = t.dataset.axst;
      try{ await axPut(k, {s: t.value}, 'وضعیت: ' + (AX_SO.find(o => o[0] === t.value) || ['', 'خودکار'])[1]); }catch(err){ axErr(err); } attRe(); return; }
    if(t.dataset.attk){ if(!axCanEditIn(A)) return; const k = t.dataset.attk, f = t.dataset.attf, v = t.value;
      const r = atn.m.get(k) || {};
      if(f === 'o' && v && !r.i){ axErr(new Error('اول ساعت ورود را ثبت کنید')); attRe(); return; }
      try{ await axPut(k, {[f]: v}, (f === 'i' ? 'ورود ' : 'خروج ') + (v ? toFa(v) : 'پاک شد')); }catch(err){ axErr(err); } attRe(); return; }
    if(t.dataset.axpf){ if(!attCanP()) return; const row = t.closest('[data-axpn]'); if(!row) return; const nm = row.dataset.axpn, f = t.dataset.axpf, v = (f === 'c' || f === 'ph') ? toEn(t.value.trim()) : t.value.trim();
      const L = (atn.ppl || []).map(x => nameKey(x.n) === nameKey(nm) ? Object.assign({}, x, {[f]: v}) : x);
      try{ await attSave('ppl', L); axToast('ذخیره شد'); }catch(err){ axErr(err); } if(f === 'u' || f === 'sh') attRe(); return; }
    if(t.dataset.axshf){ if(!attCanE()) return; const ix = +t.closest('[data-axshi]').dataset.axshi, f = t.dataset.axshf, S = axShifts().map(s => Object.assign({}, s));
      S[ix][f] = f === 'g' ? Math.max(0, Math.min(120, +t.value || 0)) : t.value.trim(); if(!S[ix].id) S[ix].id = 'd';
      try{ await attSave('cfg', {sh: S}); axToast('شیفت ذخیره شد'); }catch(err){ axErr(err); } attRe(); return; }
  });
  document.addEventListener('keydown', e => { const t = e.target; if(!t || !t.closest) return;
    if(e.key === 'Enter' && t.matches('[data-axnotein]')){ e.preventDefault(); const b = t.parentNode.querySelector('[data-axnotesv]'); if(b) b.click(); }
    if(e.key === 'Enter' && t.closest('#attArea .ax-form') && t.matches('.ax-fn, .ax-fr, .ax-fu, .ax-fc, .ax-fp')){ e.preventDefault(); const b = t.closest('.ax-form').querySelector('[data-axadd]'); if(b) b.click(); } });
  document.addEventListener('input', e => { const t = e.target; if(!t || !t.classList) return;
    if(t.classList.contains('ax-fn')) t.classList.remove('bad');
    if(!t.classList.contains('atn-q')) return; atn.q = t.value.trim(); const md = t.dataset.atnq; clearTimeout(atn.qt);
    atn.qt = setTimeout(() => { (md === 'rep' ? window.attRepRender() : window.attRender()).then(() => { const q = document.querySelector(md === 'rep' ? '#atnRep .atn-q' : '#attArea .atn-q'); if(q){ q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }); }, 250); });
