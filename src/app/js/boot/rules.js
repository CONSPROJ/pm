/* ====== قوانین سامانه (مرکز قوانین ادمین) ======
   هر عدد یا قاعدهٔ ثابتی که قبلاً در کد بود (مهلت‌ها، روزهای هشدار و بحرانی، ساعت گزارش…) از این‌جا خوانده می‌شود.
   مقدارها برای هر پروژه در lists «قوانین سامانه» شناسهٔ cfg ذخیره می‌شوند و رونوشتشان روی دستگاه، تا پیش از بارگذاری کد در دسترس باشند. */
(function(){ var R = {}, S = {}; try{ var pj = localStorage.getItem('siteLogM.project.v1') || 'p1'; R = JSON.parse(localStorage.getItem('siteLogM.rules.' + pj) || '{}') || {}; }catch(e){}
  /* لایهٔ پیش‌فرض همهٔ پروژه‌ها (مدیر اصلی تعیین می‌کند): قاعدهٔ پروژه ← پیش‌فرض سامانه ← مقدار کارخانه */
  try{ S = JSON.parse(localStorage.getItem('siteLogM.rules.sys') || '{}') || {}; }catch(e){}
  window.__pmRules = R; window.__pmSysRules = S;
  /* تیپ سامانه پیش از نخستین نقاشی، بی‌پرش رنگ */
  /* پالت شخصی (روی همین دستگاه) بر پالت پروژه مقدم است؛ «0» یعنی کلاسیک */
  try{ var pme = localStorage.getItem('siteLogM.pal.me'), pal = pme ? (pme === '0' ? '' : pme) : (R.pal || S.pal); if(pal && /^[A-Z]{1,2}$/.test(pal)) document.documentElement.setAttribute('data-pal', pal); }catch(e){}
  window.pmRule = function(k, d){ var v = R[k]; if(v === undefined || v === null || v === '') v = S[k]; if(v === undefined || v === null || v === '') return d; if(typeof d === 'number'){ var n = +v; return isFinite(n) ? n : d; } if(typeof d === 'boolean') return v === true || v === 'true' || v === 1; return v; };
})();
