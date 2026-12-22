/* ====== نسخه‌های قبلی سایت ======
   هر انتشار یک رونوشت دست‌نخورده در v/<شمارهٔ ساخت>.html دارد. ادمین می‌تواند یک نسخهٔ قبلی را
   برای خودش (siteLogM.pin) یا برای همه (lists «نسخهٔ سایت» ← رونوشت محلی siteLogM.pinAll) بگذارد.
   رونوشت‌ها با <base href="./"> همان فایل‌ها و سرویس‌ورکر ریشه را به کار می‌برند. */
(function(){ try{
  var m = /\/v\/(\d{8,})\.html$/.exec(location.pathname), own = m ? m[1] : '';
  window.__pmArch = own;
  if(own) document.write('<base href="../">');
  var me = '', all = ''; try{ me = localStorage.getItem('siteLogM.pin') || ''; all = localStorage.getItem('siteLogM.pinAll') || ''; }catch(e){}
  var want = me === 'latest' ? '' : (me || all);
  window.__pmPinGo = function(w){ var h = location.hash || '';
    if(w && w !== own){ location.replace((own ? '' : 'v/') + w + '.html' + h); return true; }
    if(!w && own){ location.replace('../' + h); return true; } return false; };
  if(/^\d{8,}$/.test(want) || own) window.__pmPinGo(/^\d{8,}$/.test(want) ? want : '');
}catch(e){} })();
