  /* ====== صفحهٔ آب‌وهوا ======
     بالا آسمان زندهٔ همان هوا (js/ui/sky.js)، زیر آن ستون روزها؛ با زدن هر روز، آسمان و عددها همان روز می‌شود. جمله فقط وقتی هست که برای کارگاه مهم باشد.
     همهٔ بازه‌ها یک شکل دارند: هفته، ۱۶ روز، ماه آینده (هفته‌به‌هفته) و گذشتهٔ ثبت‌شده در پایگاه داده. داده: weather.js
     wxOpen() پنجره؛ wxOpen('wk'|'pw', جا) همان صفحه داخل دفتر و گزارش تأخیرات */
  const WXP_T = [['wk', 'هفته'], ['d16', '۱۶ روز'], ['mo', 'ماه آینده'], ['hist', 'گذشته']];
  const WXP_M = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
  /* رنگ دما: یک طیف ثابت از سرد تا گرم، تا یک عدد همیشه یک رنگ داشته باشد */
  const WXP_C = [[-10, 92, 122, 190], [2, 88, 152, 204], [14, 92, 172, 168], [24, 222, 184, 92], [34, 222, 130, 72], [44, 200, 78, 66]];
  function wxpC(v){ let i = 1; while(i < WXP_C.length - 1 && v > WXP_C[i][0]) i++; const a = WXP_C[i - 1], b = WXP_C[i], q = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0]))); return 'rgb(' + [1, 2, 3].map(j => Math.round(a[j] + (b[j] - a[j]) * q)).join(',') + ')'; }
  /* ستون‌های هر بازه: {id، t، s، c کد هوا، tx، tn، pr میلی‌متر، pp درصد، w باد، warn} */
  function wxpDays(c, n){ const d = c.daily; return d.time.slice(0, n).map((t, i) => { const D = new Date(t + 'T12:00:00'); return {id: t, t: i ? FA_DAYS[D.getDay()] : 'امروز', s: toFa(+isoFa(t).slice(8)), c: d.weather_code[i], tx: d.temperature_2m_max[i], tn: d.temperature_2m_min[i],
    pr: (d.precipitation_sum || [])[i] || 0, pp: (d.precipitation_probability_max || [])[i] || 0, w: (d.wind_speed_10m_max || [])[i] || 0, warn: wxWarn(d, i), d: faDateLong(isoFa(t)), now: !i}; }); }
  async function wxpMonth(c){ const S0 = await wxSeason(c.lat, c.lng); if(!S0 || !S0.length) return []; const R = [], md = t => toFa(+isoFa(t).slice(8)), mn = t => WXP_M[+isoFa(t).slice(5, 7) - 1];
    for(let i = 0; i + 3 < S0.length; i += 7){ const A = S0.slice(i, i + 7), z = A[A.length - 1].t, pr = A.reduce((s, x) => s + (x.pr || 0), 0), fr = A.filter(x => x.tn <= 0).length, tx = Math.max(...A.map(x => x.tx)), tn = Math.min(...A.map(x => x.tn));
      R.push({id: A[0].t, t: md(A[0].t) + ' تا ' + md(z), s: mn(z), c: fr && pr >= 5 ? 73 : pr >= 15 ? 63 : pr >= 4 ? 2 : 0, tx, tn, pr, pp: 0, w: 0, d: md(A[0].t) + ' ' + mn(A[0].t) + ' تا ' + md(z) + ' ' + mn(z),
        warn: [fr ? 'حدود ' + toFa(fr) + ' روز یخبندان؛ بتن‌ریزی با تمهیدات هوای سرد' : '', pr >= 15 ? 'بارش زیاد؛ احتمال توقف کار در فضای باز' : '', tx >= 38 ? 'گرمای شدید؛ بتن‌ریزی در ساعات خنک صبح' : ''].filter(Boolean)}); }
    return R; }
  const wxpPast = L => L.map(x => ({id: x.id, t: toFa(+x.id.slice(8)), s: '', c: x.o.c, tx: x.o.tx, tn: x.o.tn, pr: x.o.pr || 0, pp: 0, w: x.o.w || 0, h: x.o.h, warn: [], d: faDateLong(x.id), past: 1}));
  const wxpIc = c => WX_I[WX_CODE(c)[1]] || '';
  function wxpCols(D, sel, cls){ const hi = Math.max(...D.map(x => x.tx)), lo = Math.min(...D.map(x => x.tn)), sp = Math.max(6, hi - lo), pct = v => Math.round(v * 10) / 10;
    return '<div class="wxp-cs ' + cls + '" role="group" aria-label="روزها">' + D.map((x, i) => { const k = WX_CODE(x.c), r = Math.round(x.tx), n = Math.round(x.tn);
      return '<button type="button" aria-pressed="' + (i === sel) + '" class="wxp-c' + (i === sel ? ' on' : '') + (x.warn.length ? ' w' : '') + '" data-wxd="' + i + '" style="--i:' + Math.min(i, 14) + '" aria-label="' + esc(x.d + '، ' + k[0] + '، ' + toFa(n) + ' تا ' + toFa(r) + ' درجه') + '"><b>' + x.t + '</b><small>' + (x.s || '') + '</small><i>' + wxpIc(x.c) + '</i>'
        + '<span class="wxp-r' + (x.pr >= .5 || x.pp >= 30 ? '' : ' no') + '">' + (x.pp ? toFa(x.pp) + '٪' : x.pr >= .5 ? toFa(Math.round(x.pr)) + '<s>mm</s>' : '') + '</span>'
        + '<span class="wxp-b"><u style="top:' + pct((hi - x.tx) / sp * 100) + '%;bottom:' + pct(100 - (hi - x.tn) / sp * 100) + '%;background:linear-gradient(' + wxpC(x.tx) + ',' + wxpC(x.tn) + ')"><em>' + wxT(r) + '</em><em>' + wxT(n) + '</em></u></span>' + '</button>'; }).join('') + '</div>'; }
  async function wxOpen(tab, host){
    const m = host || fxModal('wxM', 'آب‌وهوای کارگاه', '', '', true), B = host || m.querySelector('.fx-bd'); let c = wxCache(), cur = tab === 'pw' ? 'hist' : tab || 'wk', D = [], sel = -1, mon = '', sky = null, H = null;
    if(!host) m.classList.add('wxp-m'); B.classList.add('wxp-h');
    const again = () => wxGet(true).then(n => { if(n && n.cur){ const same = c && c.at === n.at; c = n; if(!B.isConnected || (same && sky)) return; if(sky) paint(); else first(); } else if(!c || !c.cur) none(); });
    const none = () => { B.innerHTML = '<div class="fx-e">وضع هوا دریافت نشد. شهر یا مختصات پروژه را در «معرفی پروژه، موقعیت» وارد کنید.</div>'; };
    /* عددهای بالا: اکنون، یا روز انتخاب‌شده */
    const top = () => { const x = sel >= 0 ? D[sel] : null, d = c.daily, k = WX_CODE(x ? x.c : c.cur.weather_code), f = (ic, v, t) => '<span title="' + t + '">' + icon(ic) + '<b>' + v + '</b></span>', W = x ? x.warn : wxWarn(d, 0), deg = v => wxT(Math.round(v)), rest = Math.round((d.precipitation_probability_max || [])[0] || 0);
      const P = x ? (x.pp ? f('cloud-rain', toFa(x.pp) + '٪', 'احتمال بارش') : x.pr ? f('cloud-rain', toFa(Math.round(x.pr)) + ' mm', 'بارش') : '') + (x.w ? f('wind', toFa(Math.round(x.w)) + ' km/h', 'بیشینهٔ باد') : '') + (x.h ? f('drop', toFa(x.h) + '٪', 'رطوبت') : '')
        : (rest ? f('cloud-rain', toFa(rest) + '٪', 'احتمال بارش امروز') : '') + (c.cur.wind_speed_10m ? f('wind', toFa(Math.round(c.cur.wind_speed_10m || 0)) + ' km/h', 'باد') : '') + (c.cur.relative_humidity_2m != null ? f('drop', toFa(Math.round(c.cur.relative_humidity_2m)) + '٪', 'رطوبت') : '');
      return '<div class="wxp-l"><small>' + esc(x ? x.d : (wxLoc().city || c.place || 'اکنون')) + '</small><strong>' + (x ? deg(x.tx) : deg(c.cur.temperature_2m)) + '</strong><p><b>' + k[0] + '</b><span>' + (x ? deg(x.tn) + ' تا ' + deg(x.tx) : deg(d.temperature_2m_min[0]) + ' تا ' + deg(d.temperature_2m_max[0])) + '</span></p></div><div class="wxp-f">' + P + '</div>'
        + (W.length ? '<div class="wxp-w">' + icon('warning') + '<span>' + W.slice(0, 2).map(t => { const q = t.split('؛'); return '<b>' + esc(q[0]) + '</b>' + (q[1] ? '<small>' + esc(q[1].trim()) + '</small>' : ''); }).join('') + '</span></div>' : ''); };
    const air = () => { const x = sel >= 0 ? D[sel] : null, a = c.lat != null ? skySun(+c.lat, +c.lng) : 30; return {k: WX_CODE(x ? x.c : c.cur.weather_code)[1], alt: x && !x.now ? 40 : a, wind: x ? x.w : c.cur.wind_speed_10m || 0}; };
    const show = () => { const T = B.querySelector('.wxp-t'); T.innerHTML = top(); moIn(T, 'up'); sky.set(air()); B.querySelectorAll('.wxp-c').forEach((b, i) => { b.classList.toggle('on', i === sel); b.setAttribute('aria-pressed', i === sel); }); };
    /* بازهٔ باز؛ ماه‌های گذشته یک انتخاب ماه هم دارد */
    const paint = async () => { const me = cur, L = B.querySelector('.wxp-g'); B.querySelectorAll('[data-wxt]').forEach(b => { const on = b.dataset.wxt === cur; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      const keep = sel >= 0 && D[sel] ? D[sel].id : ''; let sub = '', none = '';
      if(cur === 'wk' || cur === 'd16') D = wxpDays(c, cur === 'wk' ? 7 : 16);
      else{ if(!L.firstChild || L.dataset.k !== cur) L.innerHTML = '<div class="fx-wait">در حال دریافت…</div>';
        if(cur === 'mo'){ const R = await wxpMonth(c); if(cur !== me) return; D = R; none = 'چشم‌انداز ماه آینده الان در دسترس نیست.'; }
        else{ H = H || (await wxHist()).filter(x => !x.o.tmp); if(cur !== me) return; const M = Array.from(new Set(H.map(x => x.id.slice(0, 7)))); if(!M.includes(mon)) mon = M[0] || ''; const R = H.filter(x => x.id.slice(0, 7) === mon).reverse(); D = wxpPast(R); none = 'هنوز روزی ثبت نشده؛ از امروز هر روز خودکار ثبت می‌شود.';
          const rn = R.filter(x => x.o.pr >= 1).length, fr = R.filter(x => x.o.tn <= 0).length;
          sub = M.length ? '<div class="wxp-mm"><select data-wxm aria-label="ماه">' + M.map(x => '<option value="' + x + '"' + (x === mon ? ' selected' : '') + '>' + WXP_M[+x.slice(5, 7) - 1] + ' ' + toFa(x.slice(0, 4)) + '</option>').join('') + '</select>' + (rn ? '<span>' + icon('cloud-rain') + toFa(rn) + ' روز بارانی</span>' : '') + (fr ? '<span>' + icon('cloud-snow') + toFa(fr) + ' روز یخبندان</span>' : '') + '</div>' : ''; } }
      sel = keep ? D.findIndex(x => x.id === keep) : -1; const was = L.dataset.k === cur && L.querySelector('.wxp-cs'); L.dataset.k = cur;
      L.innerHTML = sub + (D.length ? wxpCols(D, sel, 'k-' + cur + (was ? ' wxp-q' : '')) : '<div class="fx-e">' + none + '</div>'); show(); };
    const first = () => { const L = wxLoc(), at = (+c.lat).toFixed(4) + ',' + (+c.lng).toFixed(4), edit = hmtSf(() => window.pjCanEditLoc(), false) && navigator.geolocation, dly = REGS.dly && window.regCan('dly');
      B.innerHTML = '<div class="wxp"><div class="wxp-s"><canvas aria-hidden="true"></canvas><div class="wxp-t"></div></div><div class="wxp-d"><nav class="wxp-n" aria-label="بازه">' + WXP_T.map(([k, t]) => '<button type="button" data-wxt="' + k + '">' + t + '</button>').join('') + '</nav><div class="wxp-g"></div>'
        + '<div class="wxp-e"><span title="' + esc((c.nM > 1 ? 'میانگین ' + toFa(c.nM) + ' مدل' : 'Open-Meteo') + '، به‌روز ' + toFa(new Date(c.at).toLocaleTimeString('fa-IR-u-nu-latn', {hour: '2-digit', minute: '2-digit'}))) + '">' + icon('map-pin') + (L.lat != null ? 'محل دقیق کارگاه' : 'مرکز شهر ' + esc(L.city || 'تهران')) + '</span>'
        + (edit ? '<button type="button" data-wxgeo="1">' + (L.lat != null ? 'به‌روزرسانی محل' : 'من در کارگاه هستم') + '</button>' : '') + (c.lat != null ? '<a href="https://www.windy.com/' + at.replace(',', '/') + '?' + at + ',13" target="_blank" rel="noopener">Windy</a><a href="https://www.accuweather.com/en/search-locations?query=' + at + '" target="_blank" rel="noopener">AccuWeather</a>' : '')
        + (dly ? '<button type="button" class="go" data-wxlog="1">ثبت تأخیر امروز</button>' : '') + '</div></div></div>';
      if(sky) sky.stop(); sky = skyRun(B.querySelector('canvas'), air()); paint(); };
    B.onclick = e => { const t = e.target, q = s => t.closest(s), b = q('[data-wxt]'), d = q('[data-wxd]');
      if(b){ cur = b.dataset.wxt; sel = -1; paint(); } else if(d){ sel = sel === +d.dataset.wxd ? -1 : +d.dataset.wxd; show(); }
      else if(q('.wxp-s') && sel >= 0){ sel = -1; show(); }
      else if(q('[data-wxgeo]')) wxpGeo(q('[data-wxgeo]'), () => { first(); again(); setTimeout(homeSoon, 1500); });
      else if(q('[data-wxlog]')){ const f = Object.assign({date: todayShamsi()}, wxDraft(c)); if(host && host.classList.contains('rg-wx')){ RG.draft = Object.assign(f, {from: todayShamsi()}); regPaint(); const g = document.querySelector('#regM .rg-form'); if(g) g.scrollIntoView({block: 'start', behavior: 'smooth'}); return; }
        if(!host) m.hidden = true; regOpen('dly').then(() => { RG.draft = f; regPaint(); }); } };
    B.onchange = e => { if(e.target.matches('[data-wxm]')){ mon = e.target.value; sel = -1; paint(); } };
    if(c && c.cur) first(); else B.innerHTML = '<div class="fx-wait">در حال دریافت…</div>';
    wxRecord(); await again(); }
  window.wxOpen = wxOpen;
  /* محل کارگاه از موقعیت گوشی */
  function wxpGeo(b, done){ const t = b.textContent, back = () => { b.disabled = false; b.textContent = t; }; b.disabled = true; b.textContent = 'در حال یافتن…';
    navigator.geolocation.getCurrentPosition(async p => { const a = p.coords;
      if(a.accuracy > 2000 && !(await askConfirm('دقت موقعیت کم است', 'دقت موقعیت گوشی حدود ' + toFa(Math.round(a.accuracy)) + ' متر است (احتمالاً GPS خاموش است). همین را ثبت کنم؟', 'ثبت'))) return back();
      try{ await window.pjSetLoc(a.latitude, a.longitude); try{ localStorage.removeItem(WX_K); }catch(e){} shrToast('مختصات کارگاه ثبت شد'); done(); }catch(er){ back(); showDialog('err', 'ثبت نشد', friendlyErr(er)); } },
      er => { back(); showDialog('warn', 'موقعیت در دسترس نیست', er && er.code === 1 ? 'اجازهٔ دسترسی به موقعیت داده نشد؛ از تنظیمات مرورگر اجازه دهید.' : 'موقعیت گوشی پیدا نشد؛ GPS را روشن کنید و دوباره امتحان کنید.'); }, {enableHighAccuracy: true, timeout: 15000, maximumAge: 0}); }
