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
