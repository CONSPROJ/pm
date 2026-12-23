  /* ====== وضع هوای محل پروژه (Open-Meteo، بی‌کلید) ======
     موقعیت: عرض و طول جغرافیایی پروژه، وگرنه شهر (و استان) پروژه با جست‌وجوی جغرافیایی؛ نتیجه ۳۰ دقیقه نگه داشته می‌شود. */
  const WX_K = 'siteLogM.wx.v3';
  const WX_CODE = c => c === 0 ? ['صاف', 'sun'] : c <= 2 ? ['کمی ابری', 'pc'] : c === 3 ? ['ابری', 'cl'] : (c === 45 || c === 48) ? ['مه', 'fog']
    : (c >= 51 && c <= 57) ? ['نم‌نم باران', 'rain'] : (c >= 61 && c <= 67) || (c >= 80 && c <= 82) ? ['باران', 'rain'] : (c >= 71 && c <= 77) || c === 85 || c === 86 ? ['برف', 'snow'] : c >= 95 ? ['رعد و برق', 'storm'] : ['—', 'cl'];
  const WX_I = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>',
    pc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6.5A3.5 3.5 0 0114.5 6"/><path d="M7 19a4 4 0 01-.5-8 5 5 0 019.6 1.2A3.5 3.5 0 0117 19z"/></svg>',
    cl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4 4 0 01-.5-8 5.5 5.5 0 0110.6 1.3A3.5 3.5 0 0117 18z"/></svg>',
    fog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 9h16M3 13h18M5 17h14"/></svg>',
    rain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14a4 4 0 01-.5-8 5.5 5.5 0 0110.6 1.3A3.5 3.5 0 0117 14z"/><path d="M9 17l-1 3M13 17l-1 3M17 17l-1 3"/></svg>',
    snow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M7 13a4 4 0 01-.5-8 5.5 5.5 0 0110.6 1.3A3.5 3.5 0 0117 13z"/><path d="M9 17h.01M12 19h.01M15 17h.01M12 15.5h.01"/></svg>',
    storm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14a4 4 0 01-.5-8 5.5 5.5 0 0110.6 1.3A3.5 3.5 0 0117 14z"/><path d="M12.5 14l-2 3.5h3l-2 3.5"/></svg>'};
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
  /* هشدار کارگاهی از روی پیش‌بینی */
  function wxWarn(d, i){ const w = [], mx = d.temperature_2m_max[i], mn = d.temperature_2m_min[i], pr = d.precipitation_sum[i] || 0, pp = (d.precipitation_probability_max || [])[i] || 0, wd = d.wind_speed_10m_max[i] || 0;
    if(mn <= 0) w.push('یخبندان؛ بتن‌ریزی فقط با تمهیدات هوای سرد');
    else if(mn <= 5) w.push('هوای سرد؛ بتن تازه را بپوشانید');
    if(mx >= 38) w.push('گرمای شدید؛ بتن‌ریزی در ساعات خنک صبح');
    if(pr >= 2 || pp >= 60) w.push('احتمال بارندگی؛ بتن‌ریزی را جابه‌جا کنید');
    if(wd >= 40) w.push('باد شدید؛ کار با جرثقیل و در ارتفاع متوقف شود');
    return w; }
  function wxChipHtml(){ const c = wxCache(); setTimeout(wxFill, 0);
    if(!c || !c.cur) return '<button type="button" class="wx-chip" data-wxopen="1" hidden></button>';
    return '<button type="button" class="wx-chip" data-wxopen="1">' + wxChipIn(c) + '</button>'; }
  const wxT = n => '<span class="wxn" dir="ltr">' + toFa(n) + '°</span>';
  function wxChipIn(c){ const k = WX_CODE(c.cur.weather_code), d = c.daily, w = d ? wxWarn(d, 0) : [];
    const mm = d && d.temperature_2m_max ? '<s class="wx-mm">بیشینه ' + wxT(Math.round(d.temperature_2m_max[0])) + ' · کمینه ' + wxT(Math.round(d.temperature_2m_min[0])) + ' · باد ' + toFa(Math.round(c.cur.wind_speed_10m)) + '</s>'
      + '<s class="wx-hl"><span dir="ltr">' + toFa(Math.round(d.temperature_2m_max[0])) + '°</span><i>/</i><span dir="ltr">' + toFa(Math.round(d.temperature_2m_min[0])) + '°</span></s>' : '';
    return '<i>' + (WX_I[k[1]] || '') + '</i><b>' + toFa(Math.round(c.cur.temperature_2m)) + '°</b><span>' + esc(k[0]) + (c.place ? ' · ' + esc(c.place) : '') + '</span>' + mm + (w.length ? '<em title="' + esc(w.join('، ')) + '">!</em><u class="wx-w">' + esc(String(w[0]).split('؛')[0]) + '</u>' : ''); }
  /* ۸۸۲: کارت هوای هیروی خانه — نماد هوا، دمای درشت، وضعیت و شهر، بیشینه/کمینه و هشدار روز (با متن، نه علامت تنها) */
  const wxNum = n => toFa(Math.round(n)).replace(/^-/, '\u2212') + '°';
  function wxHeroIn(c){ const k = WX_CODE(c.cur.weather_code), d = c.daily, w = d ? wxWarn(d, 0) : [];
    const hl = d && d.temperature_2m_max ? '<span class="wxh-hl"><span>بیشینه <b dir="ltr">' + wxNum(d.temperature_2m_max[0]) + '</b></span><span>کمینه <b dir="ltr">' + wxNum(d.temperature_2m_min[0]) + '</b></span></span>' : '';
    return '<i class="wxh-i wxk-' + k[1] + '">' + (WX_I[k[1]] || '') + '</i>'
      + '<b class="wxh-t" dir="ltr">' + wxNum(c.cur.temperature_2m) + '</b>'
      + '<span class="wxh-x"><span class="wxh-c">' + esc(k[0]) + (c.place ? '<small>' + esc(c.place) + '</small>' : '') + '</span>' + hl + '</span>'
      + (w.length ? '<span class="wxh-w" title="' + esc(w.join('، ')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 3 20h18z"/><path d="M12 10v4M12 17h.01"/></svg>' + esc(String(w[0]).split('؛')[0]) + '</span>' : ''); }
  function wxHeroHtml(){ const c = wxCache(); setTimeout(wxFill, 0);
    return '<button type="button" class="wx-hero" data-wxopen="1" title="وضع هوای کارگاه"' + (c && c.cur ? '>' + wxHeroIn(c) : ' hidden>') + '</button>'; }
  /* نشان کوتاه هشدار فقط در سربرگ خانه دیده می‌شود */
  async function wxFill(){ const els = document.querySelectorAll('.wx-chip, .wx-hero'); if(!els.length) return; const c = await wxGet(); if(!c || !c.cur) return;
    const h = wxChipIn(c), hh = wxHeroIn(c); document.querySelectorAll('.wx-chip, .wx-hero').forEach(el => { const v = el.classList.contains('wx-hero') ? hh : h; if(el.__h !== v){ el.innerHTML = v; el.__h = v; } el.hidden = false; }); }
  window.wxGet = wxGet; window.wxChipHtml = wxChipHtml; window.wxHeroHtml = wxHeroHtml;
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
    return '<div class="wxd" data-wxday="' + esc(k) + '" data-wxopen="1" hidden></div>'; }
  function wxDayInner(o){ const kk = WX_CODE(o.c);
    return '<i>' + (WX_I[kk[1]] || '') + '</i><b>وضع هوا: ' + esc(kk[0]) + '</b><span>بیشینه ' + toFa(Math.round(o.tx)) + '° · کمینه ' + toFa(Math.round(o.tn)) + '°' + (o.pr ? ' · بارش ' + toFa(o.pr) + ' mm' : '') + (o.w ? ' · باد ' + toFa(o.w) + ' km/h' : '') + (o.h != null ? ' · رطوبت ' + toFa(o.h) + '٪' : '') + (o.tmp ? ' · موقت' : '') + '</span>'; }
  window.wxDayHtml = wxDayHtml;
  /* چشم‌انداز ماه آینده (پیش‌بینی فصلی، میانگین اعضای گروه) */
  async function wxSeason(lat, lng){ try{
    const j = await (await fetch('https://seasonal-api.open-meteo.com/v1/seasonal?latitude=' + lat + '&longitude=' + lng + '&timezone=auto&forecast_days=46&daily=temperature_2m_max,temperature_2m_min,precipitation_sum')).json();
    const d = j && j.daily; if(!d || !d.time) return null;
    const avg = (base, i) => { const ks = Object.keys(d).filter(k => k === base || k.indexOf(base + '_member') === 0); const v = ks.map(k => d[k][i]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    return d.time.map((t, i) => ({t, tx: avg('temperature_2m_max', i), tn: avg('temperature_2m_min', i), pr: avg('precipitation_sum', i)})).filter(x => x.tx != null); }catch(e){ return null; } }
  async function wxOpen(tab, host){
    const m = host || fxModal('wxM', 'وضع هوای کارگاه', 'امروز، پیش‌بینی هفته و ماه، و تاریخچهٔ ثبت‌شدهٔ هوای پروژه', '<div class="fx-wait">در حال دریافت…</div>', true);
    const c = await wxGet(true), B = host || m.querySelector('.fx-bd'), L = wxLoc(); wxRecord();
    if(!c || !c.cur){ B.innerHTML = '<div class="fx-e">وضع هوا دریافت نشد. شهر یا مختصات پروژه را در «معرفی پروژه ← موقعیت» وارد کنید و دوباره امتحان کنید.</div>'; return; }
    const d = c.daily, k = WX_CODE(c.cur.weather_code), WD = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
    const dn = i => { if(i === 0) return 'امروز'; if(i === 1) return 'فردا'; return WD[new Date(d.time[i] + 'T12:00:00').getDay()]; };
    const dayCard = i => { const kk = WX_CODE(d.weather_code[i]), w = wxWarn(d, i);
      return '<div class="wx-d' + (w.length ? ' warn' : '') + '"><u>' + dn(i) + '<s>' + toFa(isoFa(d.time[i]).slice(5)) + '</s></u><i>' + (WX_I[kk[1]] || '') + '</i><b>' + wxT(Math.round(d.temperature_2m_max[i])) + ' <s>' + wxT(Math.round(d.temperature_2m_min[i])) + '</s></b><small>' + esc(kk[0])
        + ((d.precipitation_probability_max || [])[i] ? ' · بارش ' + toFa(d.precipitation_probability_max[i]) + '٪' : '') + '</small>' + (w.length ? '<em>' + esc(w.join('، ')) + '</em>' : '') + '</div>'; };
    let cur = tab || 'wk';
    const paint = async () => {
      let body = '';
      if(cur === 'wk') body = '<div class="wx-days">' + d.time.slice(0, 7).map((t, i) => dayCard(i)).join('') + '</div>';
      else if(cur === 'pw'){ const H = (await wxHist()).filter(x => !x.o.tmp).slice(0, 7);
        body = H.length ? '<div class="wx-days">' + H.map(x => { const kk = WX_CODE(x.o.c);
            return '<div class="wx-d' + (x.o.tn <= 0 || x.o.pr >= 1 ? ' warn' : '') + '"><u>' + toFa(x.id.slice(5)) + '</u><i>' + (WX_I[kk[1]] || '') + '</i><b>' + wxT(Math.round(x.o.tx)) + ' <s>' + wxT(Math.round(x.o.tn)) + '</s></b><small>' + esc(kk[0]) + (x.o.pr ? ' · ' + toFa(x.o.pr) + ' mm' : '') + (x.o.w ? ' · باد ' + toFa(x.o.w) : '') + '</small></div>'; }).join('') + '</div><small class="wx-nt">هوای ثبت‌شدهٔ ۷ روز گذشته، از پایگاه دادهٔ پروژه.</small>'
          : '<div class="fx-e">هنوز روز گذشته‌ای ثبت نشده.</div>'; }
      else if(cur === 'd16') body = '<div class="wx-days sm">' + d.time.map((t, i) => dayCard(i)).join('') + '</div><small class="wx-nt">پیش‌بینی روزانه تا ۱۶ روز (بیشترین بازهٔ معتبر پیش‌بینی روزبه‌روز)؛ روزهای دورتر دقت کمتری دارند.</small>';
      else if(cur === 'mo'){ body = '<div class="fx-wait">در حال دریافت چشم‌انداز ماهانه…</div>'; }
      else if(cur === 'hist'){ body = '<div class="fx-wait">در حال خواندن تاریخچه…</div>'; }
      B.querySelector('.wx-tb').innerHTML = body;
      B.querySelectorAll('[data-wxt]').forEach(b => b.classList.toggle('on', b.dataset.wxt === cur));
      if(cur === 'mo'){ const S0 = await wxSeason(c.lat, c.lng); if(cur !== 'mo') return;
        if(!S0 || !S0.length){ B.querySelector('.wx-tb').innerHTML = '<div class="fx-e">چشم‌انداز ماهانه در دسترس نیست؛ پیش‌بینی ۱۶ روزه را ببینید.</div>'; return; }
        const W = []; for(let i = 0; i < S0.length; i += 7){ const A = S0.slice(i, i + 7); W.push({a: A[0].t, b: A[A.length - 1].t, tx: Math.max(...A.map(x => x.tx)), tn: Math.min(...A.map(x => x.tn)), pr: A.reduce((s, x) => s + (x.pr || 0), 0), fr: A.filter(x => x.tn <= 0).length}); }
        B.querySelector('.wx-tb').innerHTML = '<table class="wx-tbl"><thead><tr><th>هفته</th><th>بیشینه</th><th>کمینه</th><th>بارش تجمعی</th><th>روزهای یخبندان</th><th>اثر بر کار</th></tr></thead><tbody>'
          + W.map(w => '<tr><td>' + toFa(isoFa(w.a).slice(5)) + ' تا ' + toFa(isoFa(w.b).slice(5)) + '</td><td>' + wxT(Math.round(w.tx)) + '</td><td>' + wxT(Math.round(w.tn)) + '</td><td>' + toFa(Math.round(w.pr)) + ' mm</td><td>' + (w.fr ? '<b class="bad">' + toFa(w.fr) + '</b>' : '—') + '</td><td>'
            + esc([w.fr ? 'بتن‌ریزی با تمهیدات هوای سرد' : '', w.pr >= 15 ? 'احتمال توقف کار در فضای باز' : '', w.tx >= 38 ? 'گرمای شدید' : ''].filter(Boolean).join('، ') || 'مناسب برای کار') + '</td></tr>').join('') + '</tbody></table>'
          + '<small class="wx-nt">چشم‌انداز فصلی (میانگین مدل‌های گروهی Open-Meteo)، هفته‌به‌هفته برای برنامه‌ریزی؛ برای تصمیم روزانه از پیش‌بینی ۷ یا ۱۶ روزه استفاده کنید.</small>'; }
      if(cur === 'hist'){ const H = await wxHist(); if(cur !== 'hist') return;
        if(!H.length){ B.querySelector('.wx-tb').innerHTML = '<div class="fx-e">هنوز تاریخچه‌ای ثبت نشده؛ از امروز هر روز خودکار ثبت می‌شود.</div>'; return; }
        const months = Array.from(new Set(H.map(x => x.id.slice(0, 7))));
        const mSel = B.__wxm && months.indexOf(B.__wxm) !== -1 ? B.__wxm : months[0];
        const R = H.filter(x => x.id.slice(0, 7) === mSel), st = (f, fn) => R.length ? fn(...R.map(x => x.o[f])) : 0;
        const MN = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'], ml = k0 => MN[+k0.slice(5, 7) - 1] + ' ' + toFa(k0.slice(0, 4));
        B.querySelector('.wx-tb').innerHTML = '<div class="wx-hh"><select data-wxm>' + months.map(x => '<option value="' + x + '"' + (x === mSel ? ' selected' : '') + '>' + ml(x) + '</option>').join('') + '</select>'
            + '<span>' + toFa(R.length) + ' روز ثبت‌شده · بیشینه ' + wxT(Math.round(st('tx', Math.max))) + ' · کمینه ' + wxT(Math.round(st('tn', Math.min))) + ' · ' + toFa(R.filter(x => x.o.pr >= 1).length) + ' روز بارانی · ' + toFa(R.filter(x => x.o.tn <= 0).length) + ' روز یخبندان</span></div>'
          + '<table class="wx-tbl"><thead><tr><th>تاریخ</th><th>وضع هوا</th><th>بیشینه</th><th>کمینه</th><th>بارش</th><th>باد</th></tr></thead><tbody>'
          + R.map(x => { const kk = WX_CODE(x.o.c); return '<tr><td>' + toFa(x.id) + (x.o.tmp ? ' <small>(امروز، موقت)</small>' : '') + '</td><td><i class="wx-ic">' + (WX_I[kk[1]] || '') + '</i>' + esc(kk[0]) + '</td><td>' + wxT(Math.round(x.o.tx)) + '</td><td' + (x.o.tn <= 0 ? ' class="bad"' : '') + '>' + wxT(Math.round(x.o.tn)) + '</td><td>' + (x.o.pr ? toFa(x.o.pr) + ' mm' : '—') + '</td><td>' + (x.o.w ? toFa(x.o.w) : '—') + '</td></tr>'; }).join('') + '</tbody></table>'
          + '<small class="wx-nt">تاریخچه از پایگاه دادهٔ پروژه خوانده می‌شود و هر روز خودکار کامل می‌شود.</small>';
        const sel = B.querySelector('[data-wxm]'); if(sel) sel.onchange = () => { B.__wxm = sel.value; paint(); }; } };
    B.innerHTML = '<div class="wx-now"><i>' + (WX_I[k[1]] || '') + '</i><div><b>' + wxT(Math.round(c.cur.temperature_2m)) + '</b><span>' + esc(k[0]) + ' · ' + esc(c.place || '') + '</span>'
        + '<small>بیشینه ' + wxT(Math.round(d.temperature_2m_max[0])) + ' · کمینه ' + wxT(Math.round(d.temperature_2m_min[0])) + ' · احساس ' + wxT(Math.round(c.cur.apparent_temperature)) + ' · رطوبت ' + toFa(Math.round(c.cur.relative_humidity_2m)) + '٪ · باد ' + toFa(Math.round(c.cur.wind_speed_10m)) + ' km/h</small></div></div>'
      + '<div class="wx-tabs"><button type="button" data-wxt="pw">۷ روز گذشته</button><button type="button" data-wxt="hist">ماه‌های گذشته</button><button type="button" data-wxt="wk">۷ روز آینده</button><button type="button" data-wxt="d16">۱۶ روز آینده</button><button type="button" data-wxt="mo">ماه آینده</button></div>'
      + '<div class="wx-tb"></div>'
      + '<div class="wx-src' + (L.lat != null ? '' : ' warn') + '">'
      +   '<span><b>' + (L.lat != null ? 'موقعیت دقیق کارگاه' : 'مرکز شهر «' + esc(L.city || 'تهران') + '»، نه خود کارگاه') + '</b>'
      +   '<small dir="ltr">' + esc(toFa((+c.lat).toFixed(4) + ', ' + (+c.lng).toFixed(4))) + (c.elev != null ? ' · ' + toFa(Math.round(c.elev)) + ' m' : '') + '</small>'
      +   '<small>' + (c.nM > 1 ? 'میانگین ' + toFa(c.nM) + ' مدل (ECMWF، ICON، GFS)' : 'مدل Open-Meteo') + ' · به‌روز ' + esc(toFa(new Date(c.at).toLocaleTimeString('fa-IR-u-nu-latn', {hour: '2-digit', minute: '2-digit'}))) + '</small></span>'
      +   '<span class="wx-sa">' + ((function(){ try{ return window.pjCanEditLoc && window.pjCanEditLoc(); }catch(e){ return false; } })() && navigator.geolocation ? '<button type="button" class="mini' + (L.lat != null ? '' : ' go') + '" data-wxgeo="1">' + (L.lat != null ? 'به‌روزرسانی با موقعیت من' : 'موقعیت فعلی من = محل کارگاه') + '</button>' : '')
      +   '<a class="mini" href="https://www.windy.com/' + (+c.lat).toFixed(4) + '/' + (+c.lng).toFixed(4) + '?' + (+c.lat).toFixed(4) + ',' + (+c.lng).toFixed(4) + ',13" target="_blank" rel="noopener">Windy</a>'
      +   '<a class="mini" href="https://www.accuweather.com/en/search-locations?query=' + (+c.lat).toFixed(4) + ',' + (+c.lng).toFixed(4) + '" target="_blank" rel="noopener">AccuWeather</a></span></div>'
      + '<div class="wx-f"><small>' + (L.lat != null ? '' : 'برای دقت بیشتر، در کارگاه دکمهٔ «موقعیت فعلی من» را بزنید یا مختصات را در «معرفی پروژه ← موقعیت» وارد کنید.') + '</small>'
      + '<button type="button" class="mini go" data-wxlog="1">ثبت تأخیر امروز</button></div>';
    B.querySelectorAll('[data-wxt]').forEach(b => b.onclick = () => { cur = b.dataset.wxt; paint(); });
    { const gb = B.querySelector('[data-wxgeo]'); if(gb) gb.onclick = () => { gb.disabled = true; gb.textContent = 'در حال یافتن موقعیت…';
        navigator.geolocation.getCurrentPosition(async pos => { const a = pos.coords;
            if(a.accuracy > 2000 && !(await askConfirm('دقت موقعیت کم است', 'دقت موقعیت گوشی حدود ' + toFa(Math.round(a.accuracy)) + ' متر است (احتمالاً GPS خاموش است). همین را ثبت کنم؟', 'ثبت'))){ gb.disabled = false; gb.textContent = 'موقعیت فعلی من = محل کارگاه'; return; }
            try{ await window.pjSetLoc(a.latitude, a.longitude); try{ localStorage.removeItem(WX_K); }catch(e){} try{ shrToast('مختصات کارگاه ثبت شد'); }catch(e){} wxOpen(tab, host); setTimeout(wxFill, 300); }
            catch(er){ gb.disabled = false; gb.textContent = 'موقعیت فعلی من = محل کارگاه'; showDialog('err', 'ثبت نشد', String(er && er.message || er)); } },
          er => { gb.disabled = false; gb.textContent = 'موقعیت فعلی من = محل کارگاه'; showDialog('warn', 'موقعیت در دسترس نیست', er && er.code === 1 ? 'اجازهٔ دسترسی به موقعیت داده نشد؛ از تنظیمات مرورگر اجازه دهید.' : 'موقعیت گوشی پیدا نشد؛ GPS را روشن کنید و دوباره امتحان کنید.'); },
          {enableHighAccuracy: true, timeout: 15000, maximumAge: 0}); }; }
    m.querySelector('[data-wxlog]').onclick = () => { if(host && host.classList.contains('rg-wx')){ RG.draft = Object.assign({date: todayShamsi(), from: todayShamsi()}, wxDraft(c)); regPaint(); const f = document.querySelector('#regM .rg-form'); if(f) f.scrollIntoView({block: 'start', behavior: 'smooth'}); return; } if(!host) m.hidden = true; regOpen('dly').then(() => { RG.draft = Object.assign({date: todayShamsi()}, wxDraft(c)); regPaint(); }); };
    paint();
  }
  window.wxOpen = wxOpen;
  /* پیش‌پرکردن فرم تأخیرات از هوای امروز */
  function wxDraft(c){ if(!c || !c.daily) return {}; const d = c.daily, code = d.weather_code[0], mx = d.temperature_2m_max[0], mn = d.temperature_2m_min[0], wd = d.wind_speed_10m_max[0];
    const wx = mn <= 0 ? 'یخبندان' : mx >= 38 ? 'گرمای شدید' : wd >= 40 ? 'باد شدید' : (code >= 71 && code <= 86 && !(code >= 80 && code <= 82)) ? 'برف' : (code >= 51 && code <= 82) || code >= 95 ? 'باران' : code <= 1 ? 'صاف' : 'ابری';
    return {wx, tmin: String(Math.round(mn)), tmax: String(Math.round(mx))}; }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-wxopen]'); if(!b) return; e.preventDefault(); e.stopPropagation(); if(window.regOpen && REGS.dly) regOpen('dly'); else wxOpen(); }, true);
