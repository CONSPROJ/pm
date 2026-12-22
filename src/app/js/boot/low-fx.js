/* حالت سبک برای اندروید و دستگاه‌های ضعیف — بلور پشت نوارها (backdrop-filter) روی پردازندهٔ گرافیکی گوشی
   هنگام پیمایش و هر تغییر صفحه سنگین است و کندی/یخ‌زدگی می‌سازد؛ این‌جا خاموش می‌شود. */
(function(){ try{ var n = navigator, ua = n.userAgent || '';
  if(/Android/i.test(ua) || (n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4)) document.documentElement.classList.add('lowfx');
}catch(e){} })();
