/* ۶۵۸ سرعت: قانون‌های «body:has(…)»، «html:has(…)» و «#panel…:has(…)» با هر تغییر کوچک صفحه کل صفحه را دوباره سبک‌دهی می‌کردند
   (ده‌ها بار در هر کلیک؛ بیش از ۹۰٪ زمان سبک‌دهی). به‌جایشان همان شرط‌ها یک بار در هر تغییر (یک‌جا، پیش از رسم) خوانده می‌شوند
   و یک کلاس روی html می‌نشیند؛ قانون‌ها با :where(html.hx-…) نوشته شده‌اند و ویژگی (specificity) هرکدام دقیقاً همان قبلی است. */
(function(){
  var F = [['hx-cur-home','#tabBar[data-cur="home"]'], ['hx-cur-admin','#tabBar[data-cur="admin"]'], ['hx-cur-tasks','#tabBar[data-cur="tasks"]'],
    ['hx-cat-all','#adminView[data-cat="all"]'], ['hx-cat-archive','#adminView[data-cat="archive"]'], ['hx-cat-trn','#adminView[data-cat="trn"]'],
    ['hx-tcal','#panelTasks #taskView .tcal.tpanel:not(.open)'], ['hx-wrkw','#panelWrite #wrkArea:not([hidden])'], ['hx-wrkh','#wsHost #wrkArea:not([hidden])'],
    ['hx-modal','body > .modal-bg:not([hidden])'], ['hx-fv','body > .fv-bg:not([hidden])'], ['hx-rs','.rs'], ['hx-wsgrp','.page #wsList:not([hidden]) .ws-grp'],
    ['hx-crsum','#panelWrite #crSum'], ['hx-vkio','#panelView #viewKindCaps :is([data-kind="intro"], [data-kind="org"]).on'],
    ['hx-wsnew','#panelTasks :is(#wsHost [data-prtab="new"].on, #wsHost [data-hstab="new"].on, #wsHost [data-cotab="new"].on, #wsHost [data-qctab="new"].on, #wsHost [data-whtab="in"].on, #wsHost [data-whtab="ask"].on)'],
    ['hx-wsadd','#panelTasks #wsBar .ws-badd'], ['hx-ctd','#panelTasks #wsCtd:not([hidden])']];
  var de = document.documentElement;
  function sync(){ for(var i = 0; i < F.length; i++){ var on = false; try{ on = !!document.querySelector(F[i][1]); }catch(e){} if(de.classList.contains(F[i][0]) !== on) de.classList.toggle(F[i][0], on); } }
  /* ۸۸۳: هر تغییر کلاس در هر جای صفحه این ۲۵ جست‌وجو را دوباره می‌زد (در فهرست‌های بلند وسط اسکرول سنگین)؛ حالا حداکثر یک بار در هر فریم، پیش از نقاشی */
  var sq = 0; function q(){ if(!sq) sq = requestAnimationFrame(function(){ sq = 0; sync(); }); }
  try{ new MutationObserver(q).observe(de, {subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'data-cur', 'data-cat']}); }catch(e){}
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); sync();
})();
