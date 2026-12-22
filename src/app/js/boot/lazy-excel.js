/* کتابخانهٔ اکسل (۹۰۰ کیلوبایت) دیگر جلوی باز شدن صفحه را نمی‌گیرد: بعد از آماده شدن صفحه، در زمان بیکاری بارگذاری می‌شود */
(function(){ function ld(){ if(window.XLSX || window.__xlsxLd) return; window.__xlsxLd = 1; var s = document.createElement('script'); s.src = 'lib/xlsx-0.18.5.full.min.js'; s.async = true; document.head.appendChild(s); }
  /* پیش‌بارگذاری کتابخانهٔ اکسل (~۹۰۰KB) فقط روی دسکتاپ با اینترنت خوب؛ گوشی و اینترنت کند فقط وقتی دکمهٔ اکسل زده شود */
  var slow = false; try{ var c = navigator.connection || {}; slow = !!c.saveData || /2g|3g/.test(c.effectiveType || '') || (navigator.deviceMemory && navigator.deviceMemory <= 4) || window.matchMedia('(max-width: 900px), (pointer: coarse)').matches; }catch(e){}
  if(!slow) window.addEventListener('load', function(){ setTimeout(function(){ if(window.requestIdleCallback) requestIdleCallback(ld, {timeout: 4000}); else setTimeout(ld, 1000); }, 2500); });
  document.addEventListener('pointerdown', function(e){ var t = e.target; if(t && t.closest && t.closest('[class*="xls"], [data-xls], [id*="Xls"], [id*="xls"], [class*="export"], [data-exp]')) ld(); }, true);
})();
