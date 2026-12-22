/* برنامه و استایل در نسخهٔ منتشرشده فایل جدا هستند (assets/). اگر یکی دانلود نشد (قطعی اینترنت)، صفحهٔ نیمه‌کاره
   نشان داده نمی‌شود: یک بار خودکار از نو باز می‌شود، بعد پیام روشن با دکمهٔ «تلاش دوباره» می‌آید. */
(function(){
  var K = 'pm-asset-retry', shown = false;
  window.__pmAF = function(){
    if(shown) return; shown = true;
    var last = 0; try{ last = +sessionStorage.getItem(K) || 0; }catch(e){ last = Date.now(); }
    if(navigator.onLine !== false && Date.now() - last > 60000){ try{ sessionStorage.setItem(K, String(Date.now())); }catch(e){} location.reload(); return; }
    var show = function(){ var d = document.createElement('div'); d.id = 'pmAF'; d.setAttribute('role', 'alert');
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483600;display:grid;place-items:center;background:#f4f5f7;color:#222;text-align:center;font-family:Vazirmatn,Tahoma,sans-serif;direction:rtl';
      d.innerHTML = '<div><h3>سامانه کامل باز نشد</h3><p>بخشی از برنامه دانلود نشد. اتصال اینترنت را بررسی کنید.</p><p><button type="button" style="font:inherit;padding:10px 22px;border-radius:10px;border:0;background:#1d4a61;color:#fff">تلاش دوباره</button></p></div>';
      d.querySelector('button').onclick = function(){ location.reload(); };
      document.documentElement.appendChild(d); };
    if(document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  };
})();
