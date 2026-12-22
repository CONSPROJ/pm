/* به‌روزرسانی خودکار: وب‌اپلیکیشنِ نصب‌شده روی آیفون نسخهٔ قدیم را نگه می‌داشت و
   تغییرات تازه دیده نمی‌شد. هر بار که برنامه دوباره باز می‌شود (و هر ۱۰ دقیقه) شمارهٔ
   ساختِ روی سرور خوانده می‌شود؛ اگر تازه‌تر بود و کاربر وسط نوشتن نیست، صفحه تازه می‌شود. */
(function(){
  const cur = (document.querySelector('meta[name="pm-build"]') || {}).content || '';
  if(!cur || cur === 'dev' || window.__pmArch) return;
  let busy = false, pending = false;
  /* انتخاب عکس/فایل صفحه را پنهان می‌کند؛ برگشتن از آن نباید صفحه را تازه کند و کار نیمه‌کاره بپرد */
  document.addEventListener('click', e => { const t = e.target; if(t && t.matches && t.matches('input[type=file]')) window.__pmPickAt = Date.now(); }, true);
  document.addEventListener('change', e => { const t = e.target; if(t && t.matches && t.matches('input[type=file]')) window.__pmPickAt = Date.now(); }, true);
  const editing = () => { if(Date.now() - (window.__pmPickAt || 0) < 180000) return true;
    const a = document.activeElement; if(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;
    return !!document.querySelector('.modal-bg:not([hidden]), .fv-bg:not([hidden]), #shareSheet:not([hidden])'); };
  let want = '';
  function go(){
    /* اگر حافظهٔ سرور هنوز نسخهٔ قبل را داد، تا سه بار (با فاصلهٔ دست‌کم ۹۰ ثانیه) دوباره تلاش می‌شود */
    let T = {}; try{ T = JSON.parse(sessionStorage.getItem('pm-build-try2') || '{}') || {}; }catch(e){}
    if(T.w === want && (T.n >= 3 || Date.now() - (T.at || 0) < 90000)){ hint(); return; }
    try{ sessionStorage.setItem('pm-build-try2', JSON.stringify({w: want, n: (T.w === want ? T.n || 0 : 0) + 1, at: Date.now()})); }catch(e){}
    location.replace(location.pathname + '?v=' + want + '.' + Date.now().toString(36) + location.hash);
  }
  /* نوار کوچک «نسخهٔ تازه» وقتی خودکار نشد (کاربر وسط کار است یا سرور هنوز نسخهٔ قبل را می‌دهد) */
  function hint(){
    if(document.getElementById('pmUpd')) return;
    const b = document.createElement('button'); b.id = 'pmUpd'; b.type = 'button'; b.textContent = 'نسخهٔ تازه آماده است — تازه‌سازی';
    b.style.cssText = 'position:fixed;z-index:2147483000;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);left:50%;transform:translateX(-50%);border:0;border-radius:999px;padding:10px 18px;font:700 13px/1.2 var(--f,inherit);background:#1d4a61;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:pointer;';
    /* کلیک روی این دکمه پیش از هر شنوندهٔ دیگری (پنجره‌های باز کلیک بیرون را می‌خوردند) گرفته می‌شود */
    const run = e => { if(e){ e.preventDefault(); e.stopImmediatePropagation(); } if(b.dataset.go) return; b.dataset.go = '1'; b.textContent = 'در حال تازه‌سازی…';
      try{ sessionStorage.removeItem('pm-build-try2'); }catch(er){}
      const u = (readyUrl || (location.pathname + '?v=' + (want || 'x') + '.' + Date.now().toString(36))) + location.hash;
      Promise.resolve().then(() => { try{ return navigator.serviceWorker && navigator.serviceWorker.getRegistration ? navigator.serviceWorker.getRegistration().then(r => r && r.update && r.update().catch(() => {})) : 0; }catch(er){} })
        .catch(() => {}).then(() => { try{ location.assign(u); }catch(er){ location.href = u; } }); setTimeout(() => { try{ location.assign(u); }catch(er){} }, 900); setTimeout(() => { try{ location.reload(); }catch(er){} }, 2600); };
    b.onclick = run; b.addEventListener('pointerup', run);
    window.addEventListener('click', e => { if(e.target && e.target.closest && e.target.closest('#pmUpd')) run(e); }, true);
    window.addEventListener('pointerdown', e => { if(e.target && e.target.closest && e.target.closest('#pmUpd')) e.stopImmediatePropagation(); }, true);
    (document.body || document.documentElement).appendChild(b);
  }
  /* نسخهٔ تازه هیچ‌وقت خودبه‌خود صفحه را تازه نمی‌کند؛
     فقط دکمهٔ «نسخهٔ تازه آماده است» می‌آید و کاربر خودش هر وقت خواست می‌زند. باز کردن دوبارهٔ سایت هم خودش نسخهٔ تازه را می‌آورد. */
  /* دکمه فقط وقتی می‌آید که خودِ صفحهٔ تازه از سرور می‌رسد (نه فقط build.txt).txt زودتر از صفحه عوض می‌شد،
     زدن دکمه همان نسخهٔ قبل را می‌آورد و دکمه دوباره می‌آمد («چند بار باید تازه کرد»). همان نشانیِ آزموده‌شده باز می‌شود.
     فقط سر صفحه (تا جای meta شمارهٔ ساخت) خوانده می‌شود، نه کل چند مگابایت. */
  let readyUrl = '', probing = '';
  async function probe(w){
    const u = location.pathname + '?v=' + w + '.' + Date.now().toString(36);
    const r = await fetch(u, {cache: 'no-store'}); if(!r.ok || !r.body) return '';
    const rd = r.body.getReader(), dec = new TextDecoder(); let txt = '';
    try{ while(txt.length < 200000){ const {done, value} = await rd.read(); if(done) break; txt += dec.decode(value, {stream: true}); const m = /name="pm-build" content="(\d+)"/.exec(txt); if(m){ try{ rd.cancel(); }catch(e){} return m[1] === w ? u : ''; } } }catch(e){}
    try{ rd.cancel(); }catch(e){} return ''; }
  async function apply(){
    if(readyUrl && probing === want){ hint(); return; }
    if(probing === want) return; probing = want; const w = want;
    /* حافظهٔ سرور GitHub Pages تا ~۱۰ دقیقه نسخهٔ قبل را می‌دهد. حالا تا ~۳۰ دقیقه */
    for(let i = 0; i < 32 && w === want; i++){
      let u = ''; try{ u = await probe(w); }catch(e){}
      if(u){ readyUrl = u; hint(); return; }
      await new Promise(r => setTimeout(r, i < 4 ? 15000 : 60000));
    }
    if(w === want){ readyUrl = ''; hint(); } }
  async function check(){
    if(busy || document.visibilityState === 'hidden') return; busy = true;
    try{
      /* فقط یک فایل چندبایتی (build.txt) خوانده می‌شود */
      const r = await fetch(new URL('build.txt', location.href).href + '?b=' + Date.now(), {cache:'no-store'});
      if(r.ok){
        const t = (await r.text()).trim();
        if(/^\d{8,}$/.test(t) && t !== cur && t > cur){ if(want !== t){ want = t; readyUrl = ''; } apply(); }
      }
    }catch(e){}
    busy = false;
  }
  document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') check(); });
  window.addEventListener('focus', () => check());
  window.addEventListener('online', () => check());
  setInterval(check, 2 * 60000);
  setTimeout(check, 1500);
})();
