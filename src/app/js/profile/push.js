  /* ====== اعلان (Web Push) ======
     گوشی یا رایانه حتی وقتی سامانه بسته است اعلان می‌گیرد. اشتراک هر دستگاه
     از راه تابع امن پایگاه‌داده به نام همان کاربرِ واردشده ثبت می‌شود و جدولش
     برای کلید عمومی کاملاً بسته است. ارسال با تابع push روی Supabase است؛
     کلیدهای VAPID فقط همان‌جا (Secrets) هستند. متن پیام‌های خصوصی هرگز در
     اعلان نمی‌آید؛ فقط «پیام تازه از …». با خروج یا تغییر کاربر، اشتراک این
     دستگاه پاک می‌شود. */
  const PUSH_FN = () => SUPA_URL + '/functions/v1/push';
  const pushIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const pushStandalone = () => { try{ return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }catch(e){ return false; } };
  const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && window.isSecureContext === true;
  function pushHint(){
    if(pushIOS() && !pushStandalone()) return 'روی آیفون: اول «افزودن به صفحهٔ اصلی» و بعد از همان آیکون باز کنید';
    if(!pushOk()) return 'این مرورگر پشتیبانی نمی‌کند';
    if(Notification.permission === 'denied') return 'مرورگر اجازه نداده؛ از تنظیمات مرورگر باز کنید';
    return 'پیام‌ها، تلنگرها و موعدها روی صفحهٔ قفل این دستگاه';
  }
  async function pushReg(){
    const r = await navigator.serviceWorker.getRegistration('./');
    return r || navigator.serviceWorker.register('sw.js', {scope: './'});
  }
  /* سرویس‌ورکر برای همه (نه فقط اعلان): صفحه بار بعد بی‌انتظارِ شبکه باز می‌شود */
  try{ if('serviceWorker' in navigator && /^https:/.test(location.protocol)) window.addEventListener('load', () => setTimeout(() => { navigator.serviceWorker.register('sw.js', {scope: './'}).then(r => { try{ r.update(); }catch(e){} }).catch(() => {}); }, 3000)); }catch(e){}
  async function pushSubNow(){
    if(!pushOk()) return null;
    try{ const r = await navigator.serviceWorker.getRegistration('./'); return r ? await r.pushManager.getSubscription() : null; }catch(e){ return null; }
  }
  const pushB64 = b => { const p = '='.repeat((4 - b.length % 4) % 4); const r = atob((b + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
  async function pushSave(sub){
    try{ await supaFetchRaw('rpc/pm_push_sub', {method:'POST', prefer:'return=representation', body:{p_sub: sub.toJSON(), p_ua: navigator.userAgent.slice(0, 200)}}); }
    catch(e){ if(/pm_push_sub|404|PGRST202/.test(String(e.message || e.body || ''))) throw new Error('جدول اعلان‌ها هنوز در پایگاه‌داده ساخته نشده (فایل push.sql).'); throw e; }
  }
  async function pushEnable(){
    if(pushIOS() && !pushStandalone()) throw new Error('روی آیفون اعلان فقط وقتی کار می‌کند که سامانه را با «افزودن به صفحهٔ اصلی» نصب کنید و از همان آیکون باز کنید (iOS 16.4 به بعد).');
    if(!pushOk()) throw new Error('این مرورگر از اعلان پشتیبانی نمی‌کند.');
    const perm = await Notification.requestPermission();
    if(perm !== 'granted') throw new Error('اجازهٔ اعلان داده نشد. از تنظیمات مرورگر یا گوشی، اعلان این سایت را روشن کنید.');
    let key = '';
    try{
      const r = await fetch(PUSH_FN(), {headers:{'apikey': SUPA_KEY, 'Authorization': 'Bearer ' + SUPA_KEY}});
      const j = r.ok ? await r.json() : null; key = j && j.key || '';
    }catch(e){}
    if(!key) throw new Error('سرویس اعلان هنوز روی سرور راه‌اندازی نشده (تابع push و کلیدهای VAPID در Supabase).');
    const reg = await pushReg();
    await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if(sub && sub.options && sub.options.applicationServerKey){
      const a = new Uint8Array(sub.options.applicationServerKey), b = pushB64(key);
      if(a.length !== b.length || a.some((x, i) => x !== b[i])){ try{ await sub.unsubscribe(); }catch(e){} sub = null; }
    }
    if(!sub){
      try{ sub = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: pushB64(key)}); }
      catch(e){ throw new Error('مرورگر اشتراک اعلان را نپذیرفت. اعلان این سایت را در تنظیمات مرورگر یا گوشی روشن کنید و دوباره بزنید.'); }
    }
    await pushSave(sub);
    try{ localStorage.setItem('siteLogM.pushFor.v1', nameKey(activeUserName())); }catch(e){}
    try{ shrToast('اعلان روی این دستگاه فعال شد'); }catch(e){}
    pushTest().catch(() => {});
  }
  async function pushDisable(silent){
    const sub = await pushSubNow();
    if(sub){
      const ep = sub.endpoint;
      try{ await sub.unsubscribe(); }catch(e){}
      try{ if(window.pmTok && window.pmTok()) await supaFetchRaw('rpc/pm_push_unsub', {method:'POST', prefer:'return=representation', body:{p_endpoint: ep}}); }catch(e){}
    }
    try{ localStorage.removeItem('siteLogM.pushFor.v1'); }catch(e){}
    if(!silent){ try{ shrToast('اعلان این دستگاه خاموش شد'); }catch(e){} }
  }
  async function pushTest(){
    await fetch(PUSH_FN(), {method:'POST', headers:{'apikey': SUPA_KEY, 'Authorization': 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json', 'x-pm-token': window.pmTok ? window.pmTok() : ''}, body: JSON.stringify({action: 'test'})});
  }
  async function pushPaint(){
    const on = !!(await pushSubNow());
    document.querySelectorAll('[data-stt="push"]').forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  }
  window.pushPaint = pushPaint;
  /* هر بار باز شدن سامانه: اشتراک موجود با نام کاربر فعلی هماهنگ می‌شود؛
     اگر کاربر دیگری وارد شده، اشتراک قبلی پاک می‌شود */
  async function pushSync(){
    const sub = await pushSubNow(); if(!sub) return;
    const me = activeUserName();
    let was = ''; try{ was = localStorage.getItem('siteLogM.pushFor.v1') || ''; }catch(e){}
    if(!me || (was && was !== nameKey(me))){ await pushDisable(true); return; }
    try{ await pushSave(sub); localStorage.setItem('siteLogM.pushFor.v1', nameKey(me)); }catch(e){}
  }
  window.pushSync = pushSync;
  window.pushDrop = () => pushDisable(true);
  function pushOpen(o){
    try{
      o = String(o || '');
      if(o.indexOf('msg:') === 0){ openMessages(o.slice(4)); return; }
      const b = document.getElementById('bellBtn'); if(b) b.click();
    }catch(e){}
  }
  try{
    if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', ev => {
      const d = ev.data || {};
      if(d.pmPush){ try{ refreshBadges(true); }catch(e){} }
      if(d.pmPushOpen) pushOpen(d.open);
    });
    const hm = location.hash.match(/pm-open=([^&]+)/);
    if(hm){ const v = decodeURIComponent(hm[1]); history.replaceState(null, '', location.pathname + location.search); setTimeout(() => pushOpen(v), 2500); }
  }catch(e){}

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#profileBody .st2-nav [data-st2go]'); if(!b) return;
    const bd = document.getElementById('profileBody'), i = b.dataset.st2go;
    { const q = bd.querySelector('#st2Q'); if(q && q.value){ q.value = ''; try{ stSearch(''); }catch(e){} } }
    bd.querySelectorAll('.st2-nav [data-st2go]').forEach(x => x.classList.toggle('on', x === b));
    bd.querySelectorAll('.st2 > [data-st2s]').forEach(d => { const on = d.dataset.st2s === i; d.classList.toggle('st2-cur', on); if(on) d.open = true; });
    const st = bd.querySelector('.st2'); if(st) st.scrollTop = 0;
  });
  /* تنظیمات: جست‌وجو در همهٔ گروه‌ها (نوشتن یک کلمه، فقط ردیف‌های مرتبط می‌مانند) */
  const stNorm = s => String(s || '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[‌\s]+/g, ' ').trim().toLowerCase();
  function stSearch(q){
    const st = document.querySelector('#profileBody .st2'); if(!st) return;
    const k = stNorm(q); st.classList.toggle('st2-srch', !!k); let any = 0;
    st.querySelectorAll(':scope > details[data-st2s]').forEach(d => {
      const tHit = !!k && stNorm((d.querySelector('summary') || {}).textContent).indexOf(k) !== -1; let n = 0;
      d.querySelectorAll(':scope > .st2-box > *').forEach(r => { const hit = !k || tHit || stNorm(r.textContent).indexOf(k) !== -1; r.classList.toggle('st2-nohit', !hit); if(hit) n++; });
      d.classList.toggle('st2-nohit', !!k && !n); if(k && n){ d.open = true; any++; } });
    const e = st.querySelector('.st2-qe'); if(e) e.hidden = !k || !!any;
  }
  document.addEventListener('input', e => { if(e.target && e.target.id === 'st2Q') stSearch(e.target.value); });
  /* وضعیت سامانه: اتصال، پاسخ سرور، صف ارسال، تازگی داده و فضای دستگاه */
  async function stHealthFill(){
    const el = document.querySelector('#profileBody [data-st2hl]'); if(!el) return;
    const I = []; const it = (c, t, v) => I.push('<div class="st2-hi ' + c + '"><i></i><span>' + t + '</span><b>' + v + '</b></div>');
    const on = navigator.onLine; it(on ? 'ok' : 'bad', 'اینترنت', on ? 'وصل' : 'قطع');
    let ms = null; if(on){ const t0 = performance.now(); try{ await supaFetch('lists?select=kind&limit=1'); ms = Math.max(1, Math.round(performance.now() - t0)); }catch(e){ ms = -1; } }
    it(ms == null ? 'mut' : ms < 0 ? 'bad' : ms > 1500 ? 'wr' : 'ok', 'پاسخ سرور', ms == null ? '—' : ms < 0 ? 'پاسخ نداد' : toFa(ms) + ' میلی‌ثانیه');
    let q = 0; try{ q = oqGet().length; }catch(e){} it(q ? 'wr' : 'ok', 'صف ارسال', q ? toFa(q) + ' ثبت منتظر' : 'خالی');
    let bt = 0; try{ bt = bundleCache.t; }catch(e){} if(bt){ const m = Math.round((Date.now() - bt) / 60000); it(m > 30 ? 'wr' : 'ok', 'آخرین دریافت داده', m < 1 ? 'همین حالا' : toFa(m) + ' دقیقه پیش'); }
    try{ if(navigator.storage && navigator.storage.estimate){ const s = await navigator.storage.estimate(); if(s && s.usage != null) it('mut', 'فضای این دستگاه', toFa(Math.round(s.usage / 1048576 * 10) / 10) + ' مگابایت'); } }catch(e){}
    let sw = false; try{ sw = !!(navigator.serviceWorker && navigator.serviceWorker.controller); }catch(e){} it(sw ? 'ok' : 'mut', 'کار بدون اینترنت', sw ? 'آماده' : 'فعال نیست');
    if(el.isConnected) el.innerHTML = '<h5>وضعیت سامانه روی این دستگاه</h5>' + I.join('');
  }
  function stPersonalHtml(name, me, row){
    /* هر گروه یک ردیف تاشو؛ با لمس باز می‌شود و تنظیمات همان گروه را نشان می‌دهد */
    const ST_G = {'پروفایل':['M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0','نام، عکس و شمارهٔ تماس'], 'ظاهر':['M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4M12 8a4 4 0 100 8 4 4 0 000-8z','زبان، پوسته، اندازهٔ نوشته، حرکت و نما'],
      'اعلان‌ها':['M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20a2 2 0 004 0','صدا، اعلان گوشی و عدد روی آیکون'], 'شروع کار':['M5 12h14M13 6l6 6-6 6','صفحهٔ آغاز و کارت‌های روز'],
      'حساب':['M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z','راهنما، تغییر کاربر و خروج'], 'دربارهٔ سامانه':['M12 8h.01M11 12h1v5h1M12 3a9 9 0 100 18 9 9 0 000-18z','نسخه و بارگذاری دوباره']};
    const stNav = [];
    const sec = (t, body) => { const g = ST_G[t] || ['', ''], op = t === 'پروفایل'; stNav.push([t, g]);
      return '<details class="st2-sec st2-g' + (op ? ' st2-cur' : '') + '" data-st2s="' + (stNav.length - 1) + '"' + (op ? ' open' : '') + '><summary class="st2-gs"><span class="st2-gi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + g[0] + '"/></svg></span>'
        + '<span class="st2-gt"><b>' + t + '</b>' + (g[1] ? '<small>' + g[1] + '</small>' : '') + '</span><i class="st2-gc">' + PF_I.next + '</i></summary><div class="pf2-list st2-box">' + body + '</div></details>'; };
    let theme = 'auto'; try{ theme = localStorage.getItem('siteLogM.theme.v1') || 'auto'; }catch(e){}
    const nOk = 'Notification' in window;
    const nPerm = nOk ? Notification.permission : 'denied';
    let h = '<div class="st2">';
    h += sec('پروفایل',
        row('pfAva', PF_I.cam, avatarOf(name) ? 'تغییر عکس پروفایل' : 'افزودن عکس پروفایل', 'عکس برای همه دیده می‌شود')
      + (me ? row('pfName', PF_I.edit, 'نام نمایشی', esc(name) + (roleOf(name) ? ' · ' + esc(roleOf(name)) : '')) : '')
      + (function(){ let f = null; try{ f = window.onbPrfOf ? window.onbPrfOf(name) : null; }catch(e){} const sum = f ? [f.disc, f.deg, f.nez && f.nez !== 'ندارد' ? 'نظام مهندسی ' + f.nez : '', f.org, f.exp ? toFa(f.exp) + ' سال سابقه' : ''].filter(Boolean).join(' · ') : '';
          if(me) return row('pfPrf', PF_I.user, 'اطلاعات من در این پروژه', sum ? esc(sum) : '<em>تکمیل نشده — رشته، مدرک، پروانه، جایگاه و تیم</em>');
          return ''; })()
      + (me ? (function(){ const o = sphOf(name); return row('pfPhone', CTC_I.tel, 'شمارهٔ تماس من', o && o.ok ? toFa(o.p) + ' · ' + (o.sh ? 'همکاران می‌بینند' : 'فقط مدیر سامانه می‌بیند') : o && o.pend ? '<em class="sph-pd">شمارهٔ پیشنهادی منتظر تأیید شما</em>' : 'ثبت نشده؛ با اجازهٔ شما در پروندهٔ نیروی انسانی می‌آید'); })() : ''));
    if(!me) return h + '</div>';
    h = h.replace('<div class="st2">', '<div class="st2"><label class="st2-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg><input type="search" id="st2Q" placeholder="جست‌وجو در تنظیمات… مثلاً پوسته، صدا، خروج" autocomplete="off" aria-label="جست‌وجو در تنظیمات"></label><div class="st2-qe" hidden>تنظیمی با این عبارت پیدا نشد.</div>');
    h += sec('ظاهر',
        /* پیش‌نمایش زنده: با هر تغییر پوسته، ظاهر یا اندازهٔ نوشته همین‌جا دیده می‌شود */
        '<div class="st2-pv" aria-hidden="true"><div class="st2-pvw"><div class="st2-pvh"><i></i><b>سامانهٔ پروژه</b><u></u></div><div class="st2-pvb"><div class="st2-pvc"><b>گزارش امروز</b><small>۱۲ ردیف · ۳ عکس</small><span><em style="width:68%"></em></span></div><div class="st2-pvc"><b>کارهای باز</b><small>۵ مورد · ۱ بحرانی</small><span><em style="width:40%"></em></span></div><button type="button" tabindex="-1">ثبت تازه</button></div></div><small>پیش‌نمایش زنده</small></div>'
      +         stLine(ST2_I.sun, 'پوسته', '', stSeg('theme', theme, [['auto','خودکار'],['light','روز'],['dark','شب']]), true)
      /* پالت رنگ بخش اصلی ظاهر: نمونهٔ همهٔ پالت‌ها همین‌جا؛ با یک لمس روی همین دستگاه عوض می‌شود. «همهٔ پالت‌ها» پیش‌نمایش کامل (و برای مدیر، پیش‌فرض پروژه) */
      + stLine(ST2_I.sun, 'پالت رنگ', 'فقط برای خودت، روی همین دستگاه · <b dir="ltr" data-palnm="1">' + esc(String((window.PAL_NAMES || {})[window.palEff ? window.palEff() : ''] || 'Classic')) + '</b>', (window.palSwHtml ? window.palSwHtml() : '')
          + '<button type="button" class="mini" data-palopen="1">همهٔ پالت‌ها</button>', true)
      + stLine(ST2_I.txt, 'اندازهٔ نوشته‌ها', 'روی همین دستگاه', stSeg('zoom', upref('zoom'), [['s','ریز'],['m','معمولی'],['l','درشت'],['xl','خیلی درشت']]), true)
      + stLine(ST2_I.txt, 'زبان / Language', 'فارسی یا انگلیسی؛ روی همین دستگاه، با انتخاب صفحه تازه می‌شود', '<span class="st2-seg" role="radiogroup">' + [['fa','فارسی'],['en','English']].map(([v, t]) => '<button type="button" role="radio" aria-checked="' + ((window.pmLang || 'fa') === v) + '" class="' + ((window.pmLang || 'fa') === v ? 'on' : '') + '" data-pmlang="' + v + '">' + t + '</button>').join('') + '</span>', true)
      + vmSettingsLine()
      + stLine(ST2_I.mo, 'حرکت و انیمیشن', 'خاموش: صفحه‌ها بی‌حرکت و سریع‌تر عوض می‌شوند', stTog('motion', upref('motion') !== false))
      + stLine(ST2_I.home, 'نمای میز کار و اسناد', 'فهرستی یا کاشی؛ «پیش‌فرض» همان است که ادمین برای همه گذاشته', stSeg('layout', upref('layout') || '', [['','پیش‌فرض'],['auto','خودکار'],['list','فهرستی'],['tiles','کاشی']]), true)
      + ((() => { try{ return isAdminUser(); }catch(e){ return false; } })() ? stLine(ST2_I.home, 'پیش‌فرض نما برای همه', 'فقط ادمین؛ برای کسانی که خودشان انتخاب نکرده‌اند', stSeg('layoutAll', layDef(), [['auto','خودکار'],['list','فهرستی'],['tiles','کاشی']]), true) : ''));
    h += sec('اعلان‌ها',
        stLine(ST2_I.snd, 'صدای پیام و اعلان تازه', 'یک صدای کوتاه و آرام', stTog('sound', upref('sound')))
      + stLine(ST2_I.bell, 'اعلان روی گوشی یا رایانه', nOk ? (nPerm === 'denied' ? 'مرورگر اجازه نداده؛ از تنظیمات مرورگر باز کنید' : 'وقتی سامانه باز است ولی در صفحهٔ دیگری هستید') : 'این مرورگر پشتیبانی نمی‌کند', stTog('sysn', upref('sysn') && nPerm === 'granted', !nOk || nPerm === 'denied'))
      + stLine(ST2_I.bell, 'اعلان حتی وقتی سامانه بسته است', pushHint(), '<span class="st2-push" data-push-slot>' + stTog('push', false, !pushOk()) + '</span>')
      + ('setAppBadge' in navigator ? stLine(ST2_I.badge, 'عدد روی آیکون برنامه', 'تعداد خوانده‌نشده‌ها روی آیکون صفحهٔ اصلی', stTog('badge', upref('badge'))) : ''));
    h += sec('شروع کار',
        stLine(ST2_I.home, 'صفحهٔ آغاز', 'بعد از باز کردن سامانه', stSeg('start', upref('start'), [['home','خانه'],['tasks','میز کار'],['admin','اسناد'],['view','گزارش‌ها']]), true)
      + stLine(ST2_I.deck, 'کارت‌های فعالیت در اولین ورود روز', 'هر روز یک بار، اگر کاری باز باشد', stTog('deck', upref('deck'))));
    h += sec('حساب',
        row('pfTour', PF_I.help, 'راهنمای برنامه', 'معرفی بخش‌ها و راهنمای گام‌به‌گام')
      + ((() => { let M = []; try{ M = window.accSecMgrOf ? window.accSecMgrOf(activeUserName()) : []; }catch(e){} return M.length ? row('pfSecTeam', PF_I.shield, 'تیم بخش‌های من', 'مدیر ' + toFa(M.length) + ' بخش هستید؛ افراد هر سمت را تعیین کنید') : ''; })())
      + (!appInstalled() ? row('pfInstall', A2HS_ICON, 'افزودن به صفحهٔ اصلی', 'سامانه مثل یک برنامه روی گوشی باز می‌شود') : '')
      + row('pfAcc', PF_I.user, 'دسترسی من', 'در هر بخش چه کاری می‌توانید بکنید؛ درخواست دسترسی')
      + row('pfSwitch', PF_I.swap, 'تغییر کاربر', 'ورود با نام دیگری روی همین دستگاه')
      + row('pfLogoutAll', PF_I.out, 'خروج از همهٔ دستگاه‌ها', 'همهٔ نشست‌های دیگر شما بسته می‌شود')
      + row('pfLogout', PF_I.out, 'خروج از حساب', 'نام شما از این دستگاه پاک می‌شود', 'danger'));
    const bld = String((document.querySelector('meta[name="pm-build"]') || {}).content || '');
    const bTxt = bld.length >= 12 ? toFa(bld.slice(0,4) + '/' + bld.slice(4,6) + '/' + bld.slice(6,8) + ' — ' + bld.slice(8,10) + ':' + bld.slice(10,12)) : '';
    h += sec('دربارهٔ سامانه',
        '<div class="st2-hl" data-st2hl><div class="st2-hi mut"><i></i><span>وضعیت سامانه</span><b>در حال بررسی…</b></div></div>'
      +         stLine(ST2_I.info, 'نسخهٔ فعلی', bTxt ? 'ساخت ' + bTxt + ' (UTC)' : '', '')
      + row('stReload', ST2_I.ref, 'بارگذاری نسخهٔ تازه', 'اگر چیزی درست نمایش داده نمی‌شود')
      + ((() => { try{ return isAdminUser(); }catch(e){ return false; } })() ? row('stVer', ST2_I.ref, 'نسخه‌های قبلی سایت', window.__pmArch ? 'اکنون نسخهٔ قبلی باز است' : 'برگشت به نسخهٔ قبل، برای خودتان یا همه') : ''));
    /* رومیزی پهن — منوی بخش‌ها در ستون شناسنامه، محتوای همان بخش در ستون اصلی */
    h += '</div><nav class="st2-nav" aria-label="بخش‌های تنظیمات">' + stNav.map(([t, g], i) => '<button type="button" class="st2-nb' + (i ? '' : ' on') + '" data-st2go="' + i + '"><span class="st2-gi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + g[0] + '"/></svg></span><span class="st2-gt"><b>' + t + '</b>' + (g[1] ? '<small>' + g[1] + '</small>' : '') + '</span></button>').join('') + '</nav>';
    return h;
  }


