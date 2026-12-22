(function(){ try{
  var d = document.documentElement, el = document.getElementById('pmBoot'); if(!el) return;
  d.classList.add('pmb', 'pmb-on');
  /* تم پیش از ساخته شدن صفحه */
  try{ var th = localStorage.getItem('siteLogM.theme.v1') || 'auto'; if(th === 'dark' || th === 'light') d.dataset.theme = th; }catch(e){}
  /* نام پروژهٔ فعلی از حافظهٔ دستگاه */
  try{ var cur = localStorage.getItem('siteLogM.project.v1') || 'p1', c = JSON.parse(localStorage.getItem('siteLogM.pjReg.v1') || 'null'), nm = '';
    ((c && c.p) || []).forEach(function(v){ v = String(v || ''); var i = v.indexOf('\u00a6'); if(i > 0 && v.slice(0, i) === cur){ try{ nm = JSON.parse(v.slice(i + 1)).name || nm; }catch(e){} } });
    document.getElementById('pmbN').textContent = nm || ''; }catch(e){}
  var t0 = Date.now(), seen = 0, done = false;
  function off(){ if(done) return; done = true; el.classList.add('out'); d.classList.remove('pmb-on'); setTimeout(function(){ try{ el.remove(); d.classList.remove('pmb'); }catch(e){} }, 220); clearInterval(iv); }
  window.__pmBootOff = off;
  function ready(){
    var u = document.getElementById('userModal'); if(u && !u.hidden) return true;
    if(document.querySelector('#pjGate')) return true;
    var h = document.querySelector('.h3-a, .pg-hero, .hz-hd');
    return !!(h && h.getBoundingClientRect().height > 40);
  }
  /* پرده وقتی برمی‌خیزد که دادهٔ پروژه رسیده و خانه با همان داده ساخته شده (چند لحظه بی‌تغییر مانده)؛
     تا آن موقع صفحهٔ نیمه‌خالی دیده نمی‌شود. اگر شبکه خیلی کند باشد، حداکثر ۸ ثانیه. */
  var lastMut = 0, mo = null;
  function watchHome(){ if(mo) return; var h = document.getElementById('homeView'); if(!h || !window.MutationObserver) return;
    mo = new MutationObserver(function(){ lastMut = Date.now(); }); mo.observe(h, {childList: true, subtree: true, characterData: true}); lastMut = Date.now(); }
  var off0 = off; off = function(){ try{ mo && mo.disconnect(); }catch(e){} off0(); }; window.__pmBootOff = off;
  var iv = setInterval(function(){ var t = Date.now() - t0; watchHome();
    if(t > 8000) return off();
    var u = document.getElementById('userModal'); if((u && !u.hidden) || document.querySelector('#pjGate')) return off();
    if(window.__pmData && ready() && lastMut > window.__pmData){ if(!seen) seen = Date.now(); if(Date.now() - seen >= 120 && Date.now() - lastMut >= 260) off(); } else seen = 0; }, 40);
}catch(e){ try{ document.getElementById('pmBoot').remove(); }catch(e2){} } })();
