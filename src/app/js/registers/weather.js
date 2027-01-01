  /* ====== وضع هوای محل پروژه (Open-Meteo، بی‌کلید) ======
     موقعیت: عرض و طول جغرافیایی پروژه، وگرنه شهر (و استان) پروژه با جست‌وجوی جغرافیایی؛ نتیجه ۳۰ دقیقه نگه داشته می‌شود. */
  const WX_K = 'siteLogM.wx.v3';
  const WX_CODE = c => c === 0 ? ['صاف', 'sun'] : c <= 2 ? ['کمی ابری', 'pc'] : c === 3 ? ['ابری', 'cl'] : (c === 45 || c === 48) ? ['مه', 'fog']
    : (c >= 51 && c <= 57) ? ['نم‌نم باران', 'rain'] : (c >= 61 && c <= 67) || (c >= 80 && c <= 82) ? ['باران', 'rain'] : (c >= 71 && c <= 77) || c === 85 || c === 86 ? ['برف', 'snow'] : c >= 95 ? ['رعد و برق', 'storm'] : ['—', 'cl'];
  const WX_I = {
    sun: icon('sun'),
    pc: icon('cloud-sun'),
    cl: icon('cloud'),
    fog: icon('cloud-fog'),
    rain: icon('cloud-rain'),
    snow: icon('cloud-snow'),
    storm: icon('cloud-lightning')};
  function wxLoc(){ let p = {}; try{ p = (window.pjCur && window.pjCur()) || {}; }catch(e){}
    const lat = parseFloat(toEn(p.lat || '')), lng = parseFloat(toEn(p.lng || ''));
    return {lat: isFinite(lat) ? lat : null, lng: isFinite(lng) ? lng : null, city: String(p.city || '').trim(), prov: String(p.province || '').trim(), pid: p.id || 'p1'}; }
  function wxCache(){ try{ const c = JSON.parse(localStorage.getItem(WX_K) || 'null'); const L = wxLoc(); if(c && c.key === JSON.stringify([L.pid, L.lat, L.lng, L.city])) return c; }catch(e){} return null; }
  let wxBusy = null;
  async function wxGet(force){
    const c = wxCache(); if(c && !force && Date.now() - c.at < 30 * 60000) return c;
    if(wxBusy) return wxBusy;
    wxBusy = (async () => { const L = wxLoc(); let lat = L.lat, lng = L.lng, place = L.city;
      try{
        if(lat == null || lng == null){ const q = L.city || L.prov || 'تهران';
          /* اول فقط شهرهای ایران */
          let g = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=fa&countryCode=IR&name=' + encodeURIComponent(q))).json();
          if(!(g && g.results && g.results[0])) g = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=fa&name=' + encodeURIComponent(q))).json();
          const r = g && g.results && g.results[0]; if(!r) throw new Error('شهر پیدا نشد'); lat = r.latitude; lng = r.longitude; place = place || r.name; }
        const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lng + '&timezone=auto&forecast_days=16'
          + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,precipitation'
          + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max';
        /* میانگین سه مدل معتبر جهانی (ECMWF اروپا، ICON آلمان، GFS آمریکا) برای دما، رطوبت و باد؛ یک مدل تنها روی ایران گاهی چند درجه خطا دارد.
           اگر پاسخ چندمدلی نیامد همان «بهترین مدل» Open-Meteo می‌ماند. */
        const MD = ['ecmwf_ifs025', 'icon_seamless', 'gfs_seamless'];
        const um = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lng + '&timezone=auto&forecast_days=16&models=' + MD.join(',')
          + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max,precipitation_sum';
        const [j, jm] = await Promise.all([fetch(u).then(r => r.json()), fetch(um).then(r => r.ok ? r.json() : null).catch(() => null)]);
        if(!j || !j.current) throw new Error('پاسخ نامعتبر');
        let nM = 0;
        try{ if(jm && jm.current){ const avg = arr => { const v = arr.filter(x => x != null && isFinite(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
            ['temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'wind_speed_10m'].forEach(f => { const a = avg(MD.map(m => jm.current[f + '_' + m])); if(a != null) j.current[f] = a; });
            nM = MD.filter(m => jm.current['temperature_2m_' + m] != null).length;
            if(jm.daily && j.daily) ['temperature_2m_max', 'temperature_2m_min', 'wind_speed_10m_max', 'precipitation_sum'].forEach(f => { if(!j.daily[f]) return;
              j.daily[f] = j.daily[f].map((v0, i) => { const a = avg(MD.map(m => (jm.daily[f + '_' + m] || [])[i])); return a != null ? a : v0; }); }); } }catch(e){ nM = 0; }
        const o = {key: JSON.stringify([L.pid, L.lat, L.lng, L.city]), at: Date.now(), place: place || '', lat, lng, cur: j.current, daily: j.daily, nM, exact: L.lat != null && L.lng != null, elev: j.elevation};
        try{ localStorage.setItem(WX_K, JSON.stringify(o)); }catch(e){}
        return o;
      }catch(e){ return c || null; } finally { setTimeout(() => { wxBusy = null; }, 0); } })();
    return wxBusy; }
  /* هشدار کارگاهی از روی پیش‌بینی: «پدیده؛ کار لازم» */
  function wxWarn(d, i){ const w = [], mx = d.temperature_2m_max[i], mn = d.temperature_2m_min[i], pr = d.precipitation_sum[i] || 0, pp = (d.precipitation_probability_max || [])[i] || 0, wd = d.wind_speed_10m_max[i] || 0;
    if(mn <= 0) w.push('یخبندان؛ بتن‌ریزی فقط با تمهیدات هوای سرد');
    else if(mn <= 5) w.push('هوای سرد؛ بتن تازه را بپوشانید');
    if(mx >= 38) w.push('گرمای شدید؛ بتن‌ریزی در ساعات خنک صبح');
    if(pr >= 2 || pp >= 60) w.push('احتمال بارندگی؛ بتن‌ریزی را جابه‌جا کنید');
    if(wd >= 40) w.push('باد شدید؛ کار با جرثقیل و در ارتفاع متوقف شود');
    return w; }
  const wxT = n => '<span class="wxn" dir="ltr">' + toFa(n) + '°</span>';
  window.wxGet = wxGet;
  /* ====== تاریخچهٔ وضع هوا در پایگاه داده ======
     هر روز یک ردیف در lists نوع «وضع هوای روزانه» (شناسه = تاریخ شمسی): کد هوا، بیشینه و کمینهٔ دما، بارش، باد.
     با اولین باز شدن سامانه در هر روز: امروز (موقت) و روزهای گذشتهٔ ثبت‌نشده تا ۹۲ روز پیش (از داده‌های واقعی Open-Meteo) نوشته می‌شوند؛
     روز گذشته که «موقت» ثبت شده بود با مقدار کامل جایگزین می‌شود. پس تاریخچه همیشه از پایگاه داده خوانده می‌شود. */
  const WXD_K = 'وضع هوای روزانه';
  const isoFa = iso => { const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if(!m) return ''; const j = g2j(+m[1], +m[2], +m[3]); return j[0] + '/' + String(j[1]).padStart(2, '0') + '/' + String(j[2]).padStart(2, '0'); };
  const wxDayKey = fa => toEn(String(fa || '')).replace(/[^\d/]/g, '');
  let wxRecBusy = null;
  async function wxRecord(){
    if(wxRecBusy) return wxRecBusy;
    wxRecBusy = (async () => {
      const L = wxLoc(), today = wxDayKey(todayShamsi()), flag = 'siteLogM.wxRec.' + L.pid;
      try{ if(localStorage.getItem(flag) === today + '|' + new Date().getHours()) return; }catch(e){}
      let lat = L.lat, lng = L.lng;
      if(lat == null || lng == null){ const c = await wxGet(); if(!c || c.lat == null) return; lat = c.lat; lng = c.lng; }
      const ex = await fxList(WXD_K, true).catch(() => null); if(!ex) return;
      const have = new Map(ex.map(x => [x.id, x.o]));
      const firstRun = !ex.length;
      const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lng + '&timezone=auto&forecast_days=1&past_days=' + (firstRun ? 92 : 14)
        + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,relative_humidity_2m_mean';
      let j = null; try{ j = await (await fetch(u)).json(); }catch(e){ return; } if(!j || !j.daily || !j.daily.time) return;
      const d = j.daily, rows = [], upd = [];
      d.time.forEach((t, i) => { const k = isoFa(t); if(!k || d.temperature_2m_max[i] == null) return;
        const o = {c: d.weather_code[i], tx: Math.round(d.temperature_2m_max[i] * 10) / 10, tn: Math.round(d.temperature_2m_min[i] * 10) / 10, pr: Math.round((d.precipitation_sum[i] || 0) * 10) / 10, w: Math.round(d.wind_speed_10m_max[i] || 0)};
        const h = (d.relative_humidity_2m_mean || [])[i]; if(h != null) o.h = Math.round(h);
        if(k === today) o.tmp = 1;
        const old = have.get(k);
        if(!old) rows.push({kind: WXD_K, value: k + '¦' + JSON.stringify(o)});
        else if(old.tmp && (k !== today || JSON.stringify(old) !== JSON.stringify(o))) upd.push([k, o]); });
      try{
        for(let i = 0; i < rows.length; i += 100) await listsPut(rows.slice(i, i + 100), 'merge');
        for(const [k, o] of upd) await fxPutNet(WXD_K, k, o);
        rows.forEach(r => { const i = r.value.indexOf('¦'); have.set(r.value.slice(0, i), JSON.parse(r.value.slice(i + 1))); });
        upd.forEach(([k, o]) => have.set(k, o));
        fxC.set(WXD_K, Array.from(have, ([id, o]) => ({id, o})));
        try{ localStorage.setItem(flag, today + '|' + new Date().getHours()); }catch(e){}
      }catch(e){ /* بدون اجازهٔ ثبت: فقط می‌خواند */ }
    })().finally(() => { setTimeout(() => { wxRecBusy = null; }, 0); });
    return wxRecBusy; }
  window.wxRecord = wxRecord;
  setTimeout(() => { try{ if(typeof activeUserName === 'function' && activeUserName()) wxRecord(); }catch(e){} }, 9000);
  async function wxHist(){ const L = fxC.get(WXD_K) || await fxList(WXD_K, true).catch(() => []) || []; return L.slice().sort((a, b) => String(b.id).localeCompare(String(a.id))); }
  /* هوای یک روز برای گزارش روزانه (از پایگاه داده) */
  function wxDayHtml(fa){ const k = wxDayKey(fa); if(!k) return '';
    setTimeout(async () => { const L = await wxHist(); const x = L.find(r => r.id === k); document.querySelectorAll('[data-wxday="' + k + '"]').forEach(el => { if(!x){ el.hidden = true; return; } el.hidden = false; el.innerHTML = wxDayInner(x.o); }); }, 0);
    return '<button type="button" class="drp-wx" data-wxday="' + esc(k) + '" data-wxopen="1" hidden></button>'; }
  function wxDayInner(o){ const kk = WX_CODE(o.c);
    return (WX_I[kk[1]] || '') + '<b><bdi dir="ltr">' + toFa(Math.round(o.tn)) + '° - ' + toFa(Math.round(o.tx)) + '°</bdi></b><span>' + esc(kk[0]) + (o.pr ? '، بارش ' + toFa(o.pr) + ' میلی‌متر' : '') + (o.w ? '، باد ' + toFa(o.w) + ' کیلومتر' : '') + '</span>'; }
  window.wxDayHtml = wxDayHtml;
  /* چشم‌انداز ماه آینده (پیش‌بینی فصلی، میانگین اعضای گروه) */
  async function wxSeason(lat, lng){ try{
    const j = await (await fetch('https://seasonal-api.open-meteo.com/v1/seasonal?latitude=' + lat + '&longitude=' + lng + '&timezone=auto&forecast_days=46&daily=temperature_2m_max,temperature_2m_min,precipitation_sum')).json();
    const d = j && j.daily; if(!d || !d.time) return null;
    const avg = (base, i) => { const ks = Object.keys(d).filter(k => k === base || k.indexOf(base + '_member') === 0); const v = ks.map(k => d[k][i]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    return d.time.map((t, i) => ({t, tx: avg('temperature_2m_max', i), tn: avg('temperature_2m_min', i), pr: avg('precipitation_sum', i)})).filter(x => x.tx != null); }catch(e){ return null; } }
  /* پیش‌پرکردن فرم تأخیرات از هوای امروز */
  function wxDraft(c){ if(!c || !c.daily) return {}; const d = c.daily, code = d.weather_code[0], mx = d.temperature_2m_max[0], mn = d.temperature_2m_min[0], wd = d.wind_speed_10m_max[0];
    const wx = mn <= 0 ? 'یخبندان' : mx >= 38 ? 'گرمای شدید' : wd >= 40 ? 'باد شدید' : (code >= 71 && code <= 86 && !(code >= 80 && code <= 82)) ? 'برف' : (code >= 51 && code <= 82) || code >= 95 ? 'باران' : code <= 1 ? 'صاف' : 'ابری';
    return {wx, tmin: String(Math.round(mn)), tmax: String(Math.round(mx))}; }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-wxopen]'); if(!b) return; e.preventDefault(); e.stopPropagation(); wxOpen(); }, true);
