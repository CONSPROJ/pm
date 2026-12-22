  (function(){
    try{
      var pref = localStorage.getItem('siteLogM.theme.v1') || 'auto';
      /* ظاهر تازه (پیش‌نمایش): کلاس ui2 پیش از نقاشی صفحه؛ با ?ui=2 / ?ui=1 هم روشن/خاموش می‌شود */
      try{ var qm = /[?&]ui=([0abcd12])/.exec(location.search); if(qm) localStorage.setItem('siteLogM.themeUi2', qm[1] === '2' || qm[1] === '1' ? 'b' : qm[1]);
        var u2 = localStorage.getItem('siteLogM.themeUi2'); if(u2 === '1') u2 = 'b';
        /* کاربری که خودش ظاهری انتخاب نکرده، پیش‌فرض پروژه (تعیین ادمین) را می‌گیرد */
        if(u2 == null){ try{ var pj0 = localStorage.getItem('siteLogM.project.v1') || 'p1', R0 = JSON.parse(localStorage.getItem('siteLogM.rules.' + pj0) || '{}'); if(R0 && R0.ui2Def) u2 = String(R0.ui2Def); }catch(e){} }
        u2 = u2 || '0';
        /* «ظاهر» جدا برداشته شد؛ رنگ‌بندی فقط با پالت */
        u2 = '0'; }catch(e){}
      var dark = pref === 'dark' || (pref === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      var up = JSON.parse(localStorage.getItem('siteLogM.prefs.v1') || '{}');
      var z = {s:.92, l:1.08, xl:1.16}[up.zoom];
      if(z) document.documentElement.style.zoom = z;
      if(up.motion === false) document.documentElement.classList.add('rm');
    }catch(e){}
  })();
