/* صفحه تا رسیدن قلم سایت (حداکثر ۰٫۹ ثانیه) پنهان می‌ماند و بعد نرم
   ظاهر می‌شود؛ وگرنه اول با قلم جایگزین کشیده می‌شد و با رسیدن قلم اصلی
   همه‌چیز یک‌باره جابه‌جا می‌شد (پرش صفحهٔ اول). بار دوم قلم در حافظه است. */
(function(){
  try{
    var d = document.documentElement;
    if(!document.fonts || !document.fonts.load) return;
    d.classList.add('fw');
    var done = function(){ if(!d.classList.contains('fw')) return; d.classList.add('fw-in'); d.classList.remove('fw'); setTimeout(function(){ d.classList.remove('fw-in'); }, 400); };
    (window.pmFontReady || Promise.resolve()).then(function(on){ var f = on ? 'PmText' : 'Vazirmatn'; return Promise.all([document.fonts.load('400 1em ' + f, 'ا'), document.fonts.load('800 1em ' + f, 'ا')]); }).then(done, done);
    setTimeout(done, 900);
  }catch(e){ try{ document.documentElement.classList.remove('fw'); }catch(e2){} }
})();
