  /* ====== نمای مدیریتی خانه: چند نمودار کوچک ======
     رنگ‌ها از پالت سنجیده (نسخهٔ روشن و تیره جدا)؛ هر نوع سند همان رنگ کاشی‌اش در «اسناد» را دارد.
     هر نشانه با برچسب و عدد کنارش است تا معنا فقط به رنگ نباشد؛ با نگه داشتن موس عدد دقیق دیده می‌شود. */
  /* نیروی هفت روز اخیر برای داشبورد: یک بار در هر ۱۰ دقیقه، فقط ستون‌های لازم */
  const HM_WK = {at: 0, busy: false, d: null};
  function hmWeek(){
    if(HM_WK.busy || (HM_WK.d && Date.now() - HM_WK.at < 600000)) return HM_WK.d;
    HM_WK.busy = true;
    const days = []; let d0 = todayShamsi(); for(let i = 0; i < 7; i++){ days.unshift(d0); d0 = faMinusDay(d0) || d0; }
    const rg = '&date_fa=gte.' + encodeURIComponent(days[0]) + '&date_fa=lte.' + encodeURIComponent(days[6]);
    /* کارگران حاضر (حضور روزانهٔ نیروی کارگری) هم در شمار نفرات هر روز می‌آیند */
    Promise.all([window.supaAllPages('activities?select=id,date_fa,contractor,ostad,shagerd' + rg),
                 window.supaAllPages('worker_daily?select=id,date_fa,worker_code,state' + rg).catch(() => [])])
      .then(([rows, wr]) => { const M = new Map(days.map(d => [d, {d, t: 0, w: 0, c: new Map()}]));
        (rows || []).forEach(r => { const o = M.get(normDate(r.date_fa) || r.date_fa); if(!o) return; const n = (num(r.ostad) || 0) + (num(r.shagerd) || 0); o.t += n;
          const c = String(r.contractor || '').trim(); if(c && !isAmani(c)) o.c.set(c, (o.c.get(c) || 0) + n); });
        const seenW = new Set();
        (wr || []).forEach(r => { if(r.state === 'off') return; const d = normDate(r.date_fa) || r.date_fa, o = M.get(d); if(!o) return;
          const k = d + '|' + String(r.worker_code || ''); if(r.worker_code && seenW.has(k)) return; seenW.add(k); o.w++; o.t++; });
        HM_WK.d = days.map(d => M.get(d)); HM_WK.at = Date.now(); HM_WK.busy = false; try{ homeSoon(); }catch(e){} })
      .catch(() => { HM_WK.busy = false; HM_WK.at = Date.now(); HM_WK.d = HM_WK.d || []; });
    return HM_WK.d;
  }
  /* نمودارهای مدیریتی فقط برای سطوح بالا (دسترسی «نمودارهای مدیریتی خانه») */
  const hmDashOk = () => { try{ return canAny('home.dash'); }catch(e){ return false; } };
  /* هر نوع آمار خانه دسترسی جدا دارد (ماتریس دسترسی‌ها ← گزارش‌ها). تیم بیرونی (فضای شرکت) آمار کل پروژه را هرگز نمی‌بیند؛ فقط کارهای خودش */
  const hmWide = () => { try{ return isAdminUser() || !coScopeMe(); }catch(e){ return true; } };
  const hmCapX = k => { try{ return canAny(k); }catch(e){ return false; } };
  const hmG = {
    tasks: () => hmWide() && tabOk('tasks') && hmCapX('home.tasks'),
    docs: () => hmWide() && tabOk('admin') && hmCapX('home.docs'),
    fin: () => hmWide() && tabOk('admin') && hmCapX('home.fin'),
    site: () => hmWide() && tabOk('view') && hmSite() && hmCapX('home.site')};
  window.hmG = hmG;
  /* ====== انتخاب نمودارهای داشبورد ======
     هر مدیر خودش انتخاب می‌کند چه ببیند (روی همین دستگاه/کاربر)؛ ادمین پیش‌فرض پروژه را برای همه تعیین می‌کند
     (lists «ماژول‌های پروژه» شناسهٔ dash). انتخاب شخصی بر پیش‌فرض ادمین مقدم است و «بازگشت به پیش‌فرض» دارد. */
  const DASH_W = [['tk', 'کارهای در جریان', 'کارگاه امروز'], ['hr', 'نیروی کارگاه، روند ۳۰ روز', 'کارگاه امروز'], ['pr', 'خریدهای باز', 'کارگاه امروز'],
                  ['pg', 'منحنی پیشرفت، رشته‌ها و نقطه‌های مهم', 'پروژه'], ['fn', 'طلب پیمانکاران', 'پروژه'], ['fl', 'گردش صورت وضعیت‌ها', 'پروژه'], ['dc', 'سندهای بحرانی', 'پروژه']];
  const dashPk = () => { let id = ''; try{ id = pjHdrId(); }catch(e){} return id || 'x'; };
  const dashUk = () => 'siteLogM.dashOff.' + dashPk() + '.' + (activeUserName() || '');
  const DASH = {def: null, at: 0, busy: false};
  try{ DASH.def = JSON.parse(localStorage.getItem('siteLogM.dashDef.' + dashPk()) || 'null'); }catch(e){}
  function dashDefLoad(force){
    if(DASH.busy || (!force && DASH.at && Date.now() - DASH.at < 600000)) return;
    DASH.busy = true;
    fxList('ماژول‌های پروژه', !!force).then(L => { const x = (L || []).find(r => r.id === 'dash'); const a = x && x.o && Array.isArray(x.o.off) ? x.o.off : [];
      const ch = JSON.stringify(a) !== JSON.stringify(DASH.def || []); DASH.def = a; try{ localStorage.setItem('siteLogM.dashDef.' + dashPk(), JSON.stringify(a)); }catch(e){} if(ch){ try{ homeSoon(); }catch(e){} } })
      .catch(() => {}).finally(() => { DASH.busy = false; DASH.at = Date.now(); });
  }
  function dashOffSet(){
    dashDefLoad();
    let u = null; try{ u = JSON.parse(localStorage.getItem(dashUk()) || 'null'); }catch(e){}
    return new Set(Array.isArray(u) ? u : (DASH.def || []));
  }
  window.dashPick = function(){
    let isA = false; try{ isA = isAdminUser(); }catch(e){}
    const off = dashOffSet(); let mine = null; try{ mine = JSON.parse(localStorage.getItem(dashUk()) || 'null'); }catch(e){}
    const m = fxModal('dashM', 'نمودارهای خانه', 'انتخاب کنید در زبانه‌های «کارگاه امروز» و «پروژه» چه ببینید.' + (isA ? ' به‌عنوان ادمین می‌توانید همین را پیش‌فرض همهٔ کاربران پروژه کنید.' : ''), '', false);
    const B = m.querySelector('.fx-bd');
    const paint = () => { uiView(B, ['کارگاه امروز', 'پروژه'].map(g => '<section class="dsh-g"><h4>' + g + '</h4>'
        + DASH_W.filter(w => w[2] === g).map(([k, t]) => '<label class="dsh-r' + (off.has(k) ? '' : ' on') + '"><span>' + t + '</span><input type="checkbox" data-dshk="' + k + '"' + (off.has(k) ? '' : ' checked') + '><i class="dsh-sw" aria-hidden="true"></i></label>').join('') + '</section>').join('')
      + '<div class="dsh-f">' + (mine ? '<button type="button" class="mini" data-dshreset="1">بازگشت به پیش‌فرض پروژه</button>' : '<small>' + (DASH.def && DASH.def.length ? 'اکنون پیش‌فرض ادمین را می‌بینید' : '') + '</small>') + '<span>'
      + (isA ? '<button type="button" class="mini" data-dshall="1">ذخیره برای همهٔ کاربران</button>' : '') + '<button type="button" class="mini go" data-dshsave="1">ذخیره</button></span></div>'); };
    paint();
    B.onchange = e => { const c = e.target.closest('[data-dshk]'); if(!c) return; c.checked ? off.delete(c.dataset.dshk) : off.add(c.dataset.dshk); paint(); };
    B.onclick = async e => {
      if(e.target.closest('[data-dshreset]')){ try{ localStorage.removeItem(dashUk()); }catch(er){} m.remove(); try{ homeSoon(); }catch(er){} return; }
      if(e.target.closest('[data-dshsave]')){ try{ localStorage.setItem(dashUk(), JSON.stringify(Array.from(off))); }catch(er){} m.remove(); try{ homeSoon(); }catch(er){} try{ shrToast('نمودارهای خانه ذخیره شد'); }catch(er){} return; }
      const al = e.target.closest('[data-dshall]'); if(al){ al.disabled = true;
        try{ await fxPut('ماژول‌های پروژه', 'dash', {off: Array.from(off), by: activeUserName(), at: Date.now()}); }catch(er){ al.disabled = false; showDialog('warn', 'ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); return; }
        DASH.def = Array.from(off); try{ localStorage.setItem('siteLogM.dashDef.' + dashPk(), JSON.stringify(DASH.def)); localStorage.removeItem(dashUk()); }catch(er){}
        m.remove(); try{ homeSoon(); }catch(er){} try{ shrToast('پیش‌فرض نمودارها برای همه ذخیره شد'); }catch(er){} }
    };
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dshpick]'); if(!b) return; e.preventDefault(); e.stopPropagation(); window.dashPick(); }, true);
  const PJ_HUES = [205, 168, 248, 282, 24, 336, 142, 190];
  const PJ_HUE_SET = [[212, 'آبی'], [196, 'فیروزه‌ای'], [168, 'سبزآبی'], [142, 'سبز'], [96, 'زیتونی'], [42, 'کهربایی'], [24, 'نارنجی'], [4, 'شرابی'], [336, 'گلبهی'], [282, 'بنفش'], [248, 'نیلی'], [220, 'سرمه‌ای']];
  /* رنگ غالب عکس: پیکسل‌های پررنگ و نه خیلی تیره/روشن وزن بیشتری دارند */
  function pjHueFromImg(src){ return new Promise(res => { if(!src) return res(null); const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => { try{ const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 40, 40); const d = x.getImageData(0, 0, 40, 40).data, B = new Array(36).fill(0);
      for(let i = 0; i < d.length; i += 4){ const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dl = mx - mn; if(dl < .08) continue;
        const sat = dl / (1 - Math.abs(2 * l - 1)); let hh = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4; hh = (hh * 60 + 360) % 360; B[Math.floor(hh / 10)] += sat * (1 - Math.abs(l - .5) * 1.6); }
      let bi = -1, bv = 0; B.forEach((v, i) => { if(v > bv){ bv = v; bi = i; } }); res(bi < 0 ? null : bi * 10 + 5); }catch(e){ res(null); } };
    im.onerror = () => res(null); im.src = src; }); }
  function pjHue(id){ try{ const p = PJ.all && PJ.all.get(id); if(p && p.hue !== undefined && p.hue !== null && p.hue !== '' && isFinite(+p.hue)) return +p.hue; }catch(e){} let h = 0; String(id || '').split('').forEach(c => { h = (h * 7 + c.charCodeAt(0)) % 997; }); return PJ_HUES[h % PJ_HUES.length]; }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pjhs]'); if(!b) return;
    e.preventDefault(); if(b.dataset.pjhs !== PJ.cur) pjSwitch(b.dataset.pjhs); else b.closest('.pj4')?.querySelector('[data-pjopen]')?.click(); });
  /* خواندن همهٔ ردیف‌ها صفحه‌به‌صفحه (سرور حداکثر ۱۰۰۰ ردیف در هر درخواست می‌دهد)، تازه‌ترین اول */
  async function supaAllPages(q){ const out = []; for(let off = 0, pg = 0; pg < 60; pg++, off += 1000){ const L = await supaFetch(q + '&order=date_fa.desc,id.desc&limit=1000&offset=' + off, {prefer: 'return=representation'}) || []; out.push(...L); if(L.length < 1000) break; } return out; }
  window.supaAllPages = supaAllPages;
  const HDB = {at: 0, busy: false, d: null}, HDBL = {at: 0, busy: false, d: null};
  /* بار روزها (امانی/پیمانی و کارکرد هر پیمانکار در هر روز) — برای ۳۰ روز و برای بازهٔ بلند (۶ ماه شمسی) */
  function hdbLoad(days, S){
    S.busy = true;
    const rg = '&date_fa=gte.' + encodeURIComponent(days[0]) + '&date_fa=lte.' + encodeURIComponent(days[days.length - 1]);
    /* امانی = کارگران حاضر (حضور روزانهٔ نیروی کارگری) + ردیف‌های امانی گزارش؛ پیمانی = بقیهٔ پیمانکاران */
    /* سرور در هر درخواست حداکثر ۱۰۰۰ ردیف می‌دهد؛ صفحه‌به‌صفحه، تازه‌ترین اول */
    const all = supaAllPages;
    Promise.all([all('activities?select=id,date_fa,contractor,ostad,shagerd' + rg),
                 all('worker_daily?select=id,date_fa,worker_code,state' + rg).catch(() => [])]).then(([rows, wr]) => {
      const M = new Map(days.map(d => [d, {d, am: 0, pe: 0, c: {}}]));
      { const seen = new Set(); (wr || []).forEach(r => { if(r.state === 'off') return; const d = normDate(r.date_fa) || r.date_fa, o = M.get(d); if(!o) return; const k = d + '|' + (r.worker_code || ''); if(seen.has(k)) return; seen.add(k); o.am++; }); }
      (rows || []).forEach(r => { const o = M.get(normDate(r.date_fa) || r.date_fa); if(!o) return; const n = (num(r.ostad) || 0) + (num(r.shagerd) || 0); const c = String(r.contractor || '').trim();
        if(c && isAmani(c)) o.am += n; else o.pe += n; if(c) o.c[c] = (o.c[c] || 0) + n; });
      const dd = Array.from(M.values());
      S.d = {days: dd, ctr: hdbCtrOf(dd)}; S.at = Date.now();
    }).catch(() => { S.d = S.d || {days: [], ctr: []}; S.at = Date.now(); }).finally(() => { S.busy = false; try{ homeSoon(); }catch(e){} });
  }
  function hdbCtrOf(days){ const C = new Map(); days.forEach(x => { Object.keys(x.c || {}).forEach(k => C.set(k, (C.get(k) || 0) + x.c[k])); }); return Array.from(C.entries()).sort((a, b) => b[1] - a[1]); }
  function hdbMonth(){
    if(HDB.busy || (HDB.d && Date.now() - HDB.at < 600000)) return HDB.d;
    const days = []; let d0 = todayShamsi(); for(let i = 0; i < 30; i++){ days.unshift(d0); d0 = faMinusDay(d0) || d0; }
    hdbLoad(days, HDB);
    return HDB.d;
  }
  /* بازهٔ بلند: از اول ماه شمسیِ پنج ماه پیش تا امروز (شش ماه کامل برای مقایسهٔ ماه‌به‌ماه، و ۹۰ روز برای «۳ ماه») */
  function hdbLong(){
    if(HDBL.busy || (HDBL.d && Date.now() - HDBL.at < 600000)) return HDBL.d;
    const t = faParts(todayShamsi()); if(!t) return HDBL.d;
    let y = t[0], m = t[1] - 5; while(m < 1){ m += 12; y--; }
    const stop = toFa(y + '/' + String(m).padStart(2, '0') + '/01');
    const days = []; let d0 = todayShamsi(); for(let i = 0; i < 200; i++){ days.unshift(d0); if(faCmp(d0, stop) <= 0) break; d0 = faMinusDay(d0) || d0; }
    hdbLoad(days, HDBL);
    return HDBL.d;
  }
  const HDB_SK = 'siteLogM.hdbSpan';
  function hdbSpan(){ let v = ''; try{ v = localStorage.getItem(HDB_SK) || ''; }catch(e){} return v === '90' ? '90' : '30'; }
  /* داده‌ای که کارت با نما و بازهٔ فعلی می‌خواهد؛ تا بازهٔ بلند برسد همان ۳۰ روز با نشان «در حال خواندن» */
  function hdbData(){
    const base = hdbMonth(), view = hdbView(), sp = hdbSpan();
    if(view !== 'month' && sp !== '90') return base ? Object.assign({}, base, {span: '30'}) : base;
    const Lg = hdbLong();
    if(!Lg || !Lg.days || !Lg.days.length) return base ? Object.assign({}, base, {span: '30', ld: 1}) : base;
    if(view === 'month') return Object.assign({}, Lg, {span: 'm'});
    const dd = Lg.days.slice(-90); return {days: dd, ctr: hdbCtrOf(dd), span: '90'};
  }
  const hdbTip = (t, rows) => esc(JSON.stringify({t, r: rows}));
  function hdbBuckets(days, kind){
    const MON = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
    const out = [], today = todayShamsi(); let cur = null;
    days.forEach(x => { const pp = faParts(x.d); if(!pp) return; let key, lb = '';
      if(kind === 'month'){ key = pp[0] * 100 + pp[1]; lb = MON[pp[1] - 1] + (pp[1] === 1 ? ' ' + toFa(String(pp[0]).slice(2)) : ''); }
      else { const g = faToDate(x.d); const dow = g ? (g.getDay() + 1) % 7 : 0; key = g ? Math.round((g.getTime() - dow * 864e5) / 864e5) : 0; }
      if(!cur || cur.key !== key){ cur = {key, lb, a: x.d, b: x.d, L: []}; out.push(cur); }
      cur.b = x.d; cur.L.push(x); });
    /* هفتهٔ اول بازه اگر ناقص باشد (از وسط هفته شروع شده) کنار می‌رود تا مقایسه منصفانه باشد */
    if(kind !== 'month' && out.length > 1 && out[0].L.length < 7){ const g = faToDate(out[0].a); if(g && g.getDay() !== 6) out.shift(); }
    return out.map(w => { const wd = w.L.filter(x => x.am + x.pe > 0), n = wd.length, sa = wd.reduce((t, x) => t + x.am, 0), sp = wd.reduce((t, x) => t + x.pe, 0);
      return {a: w.a, b: w.b, lb: w.lb, n, am: n ? Math.round(sa / n) : 0, pe: n ? Math.round(sp / n) : 0, tot: sa + sp, cur: w.L.some(x => x.d === today)}; });
  }
  function hdbArea(D){
    /* روز ناقص آخر (امروزی که گزارش امانی‌اش هنوز نیامده، یا روزهای آخر بی‌هیچ گزارش) از نمودار و مقایسه بیرون می‌ماند؛
       گزارش امانی معمولاً عصر ثبت می‌شود و پیش‌تر امروز «۰» و نسبت به هفتهٔ قبل «−۱۰۰٪» نشان داده می‌شد */
    const L = (D.days || []).slice(), today = todayShamsi(), hadAm = L.some(x => x.am > 0); let cut = 0;
    while(L.length > 2){ const z = L[L.length - 1]; if(z.am + z.pe === 0 || (z.d === today && hadAm && z.am === 0)){ L.pop(); cut++; } else break; }
    /* روز بی‌گزارش (جمعه، تعطیل) نقطهٔ صفر نیست؛ از نمودار کنار گذاشته می‌شود و دو روز کناری به هم وصل می‌شوند */
    for(let i = L.length - 1; i >= 0; i--) if(L[i].am + L[i].pe === 0) L.splice(i, 1);
    const W = 600, H = 110, P = 4, n = L.length; if(n < 2) return '';
    const lastD = L[n - 1].d, partial = lastD !== today;
    const tot = L.map(x => x.am + x.pe), max = Math.max(1, ...tot) * 1.1;
    const X = i => P + i * (W - 2 * P) / (n - 1);
    /* منحنی نرم (Catmull-Rom → Bézier با کشش کم) به‌جای خط شکسته */
    /* منحنی یکنوا (Fritsch–Carlson): از نقطه‌ها بیرون نمی‌زند؛ دو روز برابر یعنی خط صاف، نه فرورفتگی */
    const curve = (pts, mv) => { const m = pts.length; let d = (mv ? 'M' : 'L') + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1); if(m < 2) return d;
      const dx = [], sl = [], t = []; for(let i = 0; i < m - 1; i++){ dx[i] = pts[i + 1][0] - pts[i][0]; sl[i] = (pts[i + 1][1] - pts[i][1]) / (dx[i] || 1); }
      t[0] = sl[0]; t[m - 1] = sl[m - 2]; for(let i = 1; i < m - 1; i++) t[i] = sl[i - 1] * sl[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / sl[i - 1] + (dx[i] + 2 * dx[i - 1]) / sl[i]);
      for(let i = 0; i < m - 1; i++){ const h = dx[i] / 3, p1 = pts[i], p2 = pts[i + 1];
        d += ' C' + (p1[0] + h).toFixed(1) + ' ' + (p1[1] + t[i] * h).toFixed(1) + ' ' + (p2[0] - h).toFixed(1) + ' ' + (p2[1] - t[i + 1] * h).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1); } return d; };
    
    
    const am = L.map(x => x.am), all = tot, zero = L.map(() => 0);
    /* میانگین‌ها فقط روی روزهایی که گزارش دارند (جمعه و تعطیل صفر حساب نمی‌شوند) */
    const nz = tot.filter(v => v > 0), avg = nz.length ? Math.round(nz.reduce((a, b) => a + b, 0) / nz.length) : 0, last = tot[n - 1];
    const pw = tot.slice(-8, -1).filter(v => v > 0), prev = pw.length ? pw.reduce((a, b) => a + b, 0) / pw.length : 0;
    const dv = prev ? Math.round((last - prev) / prev * 100) : 0;
    /* کارت نیروی کارگاه از نو — چهار نما (روند، روزانه، پیمانکاران، هفتگی)، محور عمودی، خط میانگین، نقطهٔ آخرین روز و عکس‌های تمیز */
    const view = hdbView();
    const nice = v => { v = Math.max(1, v); const r = v / 4, p = Math.pow(10, Math.floor(Math.log10(r))), f = r / p, st = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; return Math.ceil(v * 1.04 / st) * st; };
    const pk = tot.reduce((b, v, i) => v > tot[b] ? i : b, 0);
    const kv = (t, v, cls, sub) => '<span class="' + (cls || '') + '"><u>' + t + '</u><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>';
    const spK = D.span || '30', spT = spK === 'm' ? 'شش ماه اخیر' : spK === '90' ? '۳ ماه اخیر' : '۳۰ روز اخیر', spN = spK === 'm' ? 'شش ماه' : spK === '90' ? '۹۰ روز' : '۳۰ روز';
    /* بازه و نما در یک نوار پیوسته، با جداکنندهٔ باریک */
    const spSeg = view === 'month' ? '' : [['30', '۳۰ روز'], ['90', '۳ ماه']].map(([k, t]) => '<button type="button" aria-pressed="' + (hdbSpan() === k) + '" class="sp' + (hdbSpan() === k ? ' on' : '') + '" data-hdbsp="' + k + '">' + t + '</button>').join('') + '<i class="hdb2-sep" aria-hidden="true"></i>';
    const seg = '<div class="hdb2-ctl"><div class="hdb2-vs" role="tablist" aria-label="بازه و نمای نمودار">' + spSeg + [['trend', 'روند'], ['day', 'روزانه'], ['ctr', 'پیمانکاران'], ['week', 'هفتگی'], ['month', 'ماهانه']].map(([k, t]) => '<button type="button" role="tab" aria-selected="' + (view === k) + '" class="' + (view === k ? 'on' : '') + '" data-hdbv="' + k + '">' + t + '</button>').join('') + '</div></div>';
    const yAx = (mx) => '<div class="hdb2-y">' + [mx, mx / 2, 0].map(v => '<span>' + toFa(Math.round(v)) + '</span>').join('') + '</div>';
    const grid = '<line class="gl" x1="0" x2="' + W + '" y1="' + (H / 2).toFixed(0) + '" y2="' + (H / 2).toFixed(0) + '"/><line class="gl b" x1="0" x2="' + W + '" y1="' + H + '" y2="' + H + '"/>';
    const ava = nm => '<i class="hdb2-av">' + avatarHtml(nm, 'xs', true) + '</i>';
    let body = '';
    if(view === 'ctr'){
      const C = (D.ctr || []).slice(0, 8), sum = (D.ctr || []).reduce((t, c) => t + c[1], 0) || 1, mx = Math.max(1, ...C.map(c => c[1]));
      body = C.length ? '<div class="hdb2-cl">' + C.map((c, k) => '<div class="hdb2-cr" data-tip="' + hdbTip(c[0], [['نفر-روز در ' + spN, toFa(c[1]), isAmani(c[0]) ? 'a' : 'p'], ['سهم از کل', toFa(Math.round(c[1] / sum * 100)) + '٪', '']]) + '">'
          + '<i class="hdb2-rk">' + toFa(k + 1) + '</i>' + ava(c[0]) + '<b>' + esc(c[0]) + (isAmani(c[0]) ? '<small>امانی</small>' : '') + '</b>'
          + '<span class="hdb2-bt"><i class="' + (isAmani(c[0]) ? 'a' : 'p') + '" style="width:' + Math.max(3, c[1] / mx * 100).toFixed(1) + '%"></i></span><em>' + toFa(c[1]) + '<small>' + toFa(Math.round(c[1] / sum * 100)) + '٪</small></em></div>').join('') + '</div>'
        : '<div class="hdb2-none">در این ' + spN + ' کارکرد پیمانکاری ثبت نشده</div>';
    }else if(view === 'week' || view === 'month'){
      /* هفتهٔ تقویمی (شنبه تا جمعه) و ماه شمسی؛ هر ستون میانگین نفر در روزهای کاری و درصد تغییر نسبت به ستون قبلی */
      const Bk = hdbBuckets(D.days || [], view); while(Bk.length > 1 && !Bk[0].n) Bk.shift(); const lim = view === 'month' ? 6 : (spK === '90' ? 13 : 5), Wk = Bk.slice(-lim);
      const mx = nice(Math.max(1, ...Wk.map(w => w.am + w.pe)));
      body = '<div class="hdb2-pw">' + yAx(mx) + '<div class="hdb2-wb' + (Wk.length > 7 ? ' many' : '') + '">' + Wk.map((w, k) => { const t = w.am + w.pe, pw = k ? Wk[k - 1] : (Bk[Bk.length - Wk.length - 1] || null), pv = pw ? pw.am + pw.pe : 0, dd = pv && w.n ? Math.round((t - pv) / pv * 100) : null;
          const ttl = view === 'month' ? w.lb : toFa(String(w.a).slice(5)) + ' تا ' + toFa(String(w.b).slice(5));
          return '<div class="hdb2-wc' + (w.cur ? ' cur' : '') + '" data-tip="' + hdbTip(ttl + (w.cur ? ' (جاری)' : ''), [['امانی (میانگین روزانه)', toFa(w.am), 'a'], ['پیمانی (میانگین روزانه)', toFa(w.pe), 'p'], ['نفر-روز', toFa(w.tot), ''], ['روزهای کاری', toFa(w.n), '']].concat(dd != null ? [['نسبت به ' + (view === 'month' ? 'ماه' : 'هفتهٔ') + ' قبل', (dd >= 0 ? '+' : '−') + toFa(Math.abs(dd)) + '٪', dd >= 0 ? 'g' : 'r']] : [])) + '">'
            + '<b>' + toFa(t) + (dd != null ? '<small class="' + (dd >= 0 ? 'up' : 'dn') + '">' + (dd >= 0 ? '▲' : '▼') + toFa(Math.abs(dd)) + '٪</small>' : '') + '</b>'
            + '<span class="hdb2-st" style="height:' + (t / mx * 100).toFixed(1) + '%"><i class="p" style="flex:' + w.pe + '"></i><i class="a" style="flex:' + w.am + '"></i></span>'
            + '<u>' + (view === 'month' ? esc(w.lb) : toFa(String(w.a).slice(5))) + (w.cur ? '<small>جاری</small>' : '') + '</u></div>'; }).join('') + '</div></div>';
    }else{
      const mx = nice(max / 1.1), Yv = v => H - (v / mx) * (H - 2);
      let svg = '';
      if(view === 'day'){ const bw = (W - 2 * P) / n * .62;
        svg = L.map((x, k) => { const cx = X(k), ya = Yv(x.am), yt = Yv(x.am + x.pe); return '<rect class="ba" x="' + (cx - bw / 2).toFixed(1) + '" y="' + ya.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (H - ya).toFixed(1) + '"/>'
          + '<rect class="bp" x="' + (cx - bw / 2).toFixed(1) + '" y="' + yt.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, ya - yt).toFixed(1) + '"/>'; }).join('');
      }else{
        const ln = arr => curve(arr.map((v, k) => [X(k), Yv(v)]), true), ar = (top, bot) => ln(top) + ' ' + curve(bot.map((v, k) => [X(n - 1 - k), Yv(v)]), false) + ' Z';
        svg = '<defs><linearGradient id="hdbGp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--vz2)" stop-opacity=".34"/><stop offset="1" stop-color="var(--vz2)" stop-opacity=".06"/></linearGradient>'
          + '<linearGradient id="hdbGa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--vz1)" stop-opacity=".42"/><stop offset="1" stop-color="var(--vz1)" stop-opacity=".1"/></linearGradient></defs>'
          + '<path class="ap" fill="url(#hdbGp)" d="' + ar(all, am.slice().reverse()) + '"/><path class="aa" fill="url(#hdbGa)" d="' + ar(am, zero) + '"/>'
          + '<path class="lp" d="' + ln(all) + '"/><path class="la" d="' + ln(am) + '"/>';
      }
      const ya = Yv(avg);
      const zn = L.map((x, k) => '<i class="hdb-hz" style="left:' + ((X(k) - (W - 2 * P) / (n - 1) / 2) / W * 100).toFixed(2) + '%;width:' + (100 / (n - 1)).toFixed(2) + '%" data-x="' + (X(k) / W * 100).toFixed(2) + '" data-tip="'
        + hdbTip(toFa(x.d), [['امانی', toFa(x.am), 'a'], ['پیمانی', toFa(x.pe), 'p'], ['جمع', toFa(x.am + x.pe) + ' نفر', '']]) + '"></i>').join('');
      body = '<div class="hdb2-pw">' + yAx(mx) + '<div class="hdb-plot hdb2-pl"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' + grid + svg
        + '<line class="avg" x1="0" x2="' + W + '" y1="' + ya.toFixed(1) + '" y2="' + ya.toFixed(1) + '"/></svg>'
        + '<em class="hdb2-avl" style="top:' + (ya / H * 100).toFixed(1) + '%">میانگین ' + toFa(avg) + '</em>'
        + (view === 'trend' ? '<i class="hdb2-dot" style="left:' + (X(n - 1) / W * 100).toFixed(2) + '%;top:' + (Yv(last) / H * 100).toFixed(1) + '%"></i>' : '')
        + '<i class="hdb-cross"></i>' + zn + '</div></div>'
        + '<div class="hdb-x hdb2-x">' + [0, Math.floor((n - 1) / 2), n - 1].map(k => '<span style="left:' + (X(k) / W * 100).toFixed(2) + '%">' + esc(toFa(String(L[k].d).slice(5))) + '</span>').join('') + '</div>';
    }
    const top = view === 'ctr' ? '' : (function(){ const C = (D.ctr || []).filter(c => !isAmani(c[0])).slice(0, 4); return C.length ? '<div class="hdb-top hdb2-top"><u>پرکارترین‌ها</u>' + C.map(c => '<span data-tip="' + hdbTip(c[0], [['نفر-روز در ' + spN, toFa(c[1]), 'p']]) + '">' + ava(c[0]) + '<b>' + esc(c[0]) + '</b><em>' + toFa(c[1]) + '</em></span>').join('') + '</div>' : ''; })();
    return '<div class="hdb-p hdb-wide hdb2" data-hmv="daily|week" role="button">'
      + '<div class="hdb2-h"><div class="hdb2-t"><u>نیروی کارگاه<span class="hdb2-spn">' + spT + '</span>' + (D.ld ? ' <i class="hdb2-ld">در حال خواندن…</i>' : '') + '</u><b>' + toFa(last) + '<small>' + (partial ? 'نفر · ' + esc(toFa(String(lastD).slice(5))) + (cut && D.days[D.days.length - 1].d === today ? ' (امروز هنوز کامل نشده)' : '') : 'نفر امروز') + '</small></b></div>' + seg + '</div>'
      + '<div class="hdb2-k">' + kv('امانی', toFa(L[n - 1].am), 'a') + kv('پیمانی', toFa(L[n - 1].pe), 'p') + kv('میانگین روزانه', toFa(avg)) + kv('اوج', toFa(tot[pk]), '', esc(toFa(String(L[pk].d).slice(5))))
      +   (function(){ if(view !== 'month' && view !== 'week') return kv('در برابر هفتهٔ قبل', (dv >= 0 ? '▲ ' : '▼ ') + toFa(Math.abs(dv)) + '٪', dv >= 0 ? 'up' : 'dn');
            const B = hdbBuckets(D.days || [], view).filter(w => w.n); if(B.length < 2) return kv('در برابر ' + (view === 'month' ? 'ماه' : 'هفتهٔ') + ' قبل', '—');
            const a = B[B.length - 1], b = B[B.length - 2], x = a.am + a.pe, y = b.am + b.pe, v = y ? Math.round((x - y) / y * 100) : 0;
            return kv('در برابر ' + (view === 'month' ? 'ماه' : 'هفتهٔ') + ' قبل', (v >= 0 ? '▲ ' : '▼ ') + toFa(Math.abs(v)) + '٪', v >= 0 ? 'up' : 'dn', toFa(y) + ' ← ' + toFa(x) + ' نفر'); })() + '</div>'
      + body + top + '</div>';
  }
  const HDB_VK = 'siteLogM.hdbView';
  function hdbView(){ let v = ''; try{ v = localStorage.getItem(HDB_VK) || ''; }catch(e){} return ['trend', 'day', 'ctr', 'week', 'month'].indexOf(v) !== -1 ? v : 'trend'; }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.hdb2 [data-hdbv], .hdb2 [data-hdbsp]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    try{ if(b.dataset.hdbv) localStorage.setItem(HDB_VK, b.dataset.hdbv); else localStorage.setItem(HDB_SK, b.dataset.hdbsp); }catch(er){}
    const card = b.closest('.hdb2'); try{ const h = hdbArea(hdbData() || {days: [], ctr: []}); if(h){ const t = document.createElement('div'); t.innerHTML = h; card.innerHTML = t.firstElementChild.innerHTML; } }catch(er){} }, true);
  function hdbDebt(){
    let A = []; try{ A = (adminAll || []).filter(a => a.kind === 'statement' && a.row && !admCancelled(a.row)); }catch(e){ return null; }
    if(!A.length) return null;
    const M = new Map(); A.forEach(a => { const r = a.row, p = String(pick(r,AD.sParty) || '').trim() || 'بی‌طرف'; const amt = moneyNum(pick(r,AD.sAmount)) || 0, pd = Math.min(amt, paidOf(r) || 0); const o = M.get(p) || {p, a: 0, d: 0}; o.a += amt; o.d += pd; M.set(p, o); });
    const L = Array.from(M.values()).filter(o => o.a > 0 && !isAmani(o.p)).sort((x, y) => (y.a - y.d) - (x.a - x.d)).slice(0, 5); if(!L.length) return null;
    const max = Math.max(...L.map(o => o.a)), totA = L.reduce((t, o) => t + o.a, 0), totD = L.reduce((t, o) => t + o.d, 0);
    return {left: totA - totD, pc: Math.round(totD / Math.max(1, totA) * 100), h: '<div class="hdb-bl">'
      + L.map(o => '<div class="hdb-br" data-tip="' + hdbTip(o.p, [['صورت وضعیت‌شده', arToman(o.a) + ' تومان', ''], ['پرداخت‌شده', arToman(o.d) + ' تومان', 'g'], ['مانده', arToman(o.a - o.d) + ' تومان', 'r']]) + '"><span class="hdb-bn">' + avatarHtml(o.p, 'xs', true) + '<b title="' + esc(o.p) + '">' + esc(o.p) + '</b></span>'
        + '<span class="hdb-bt st" style="--w:' + (o.a / max * 100).toFixed(1) + '%"><i class="g" style="width:' + (o.d / o.a * 100).toFixed(1) + '%"></i><i class="r" style="width:' + ((o.a - o.d) / o.a * 100).toFixed(1) + '%"></i></span><em>' + esc(arToman(o.a - o.d)) + '</em></div>').join('') + '</div>'};
  }
  function hdbFunnel(){
    let A = []; try{ A = (adminAll || []).filter(a => a.kind === 'statement' && a.row && !admCancelled(a.row)); }catch(e){ return null; }
    if(!A.length) return null;
    const G = [['در حال تنظیم', [RV_DRAFT]], ['بررسی داخلی', ['بررسی داخلی', 'رد داخلی']], ['تأیید داخلی', ['تأیید داخلی']], ['نزد پیمانکار/کارفرما', ['بررسی پیمانکار', 'تأیید پیمانکار', 'رد پیمانکار', 'بررسی کارفرما', 'رد کارفرما']], ['تأیید کارفرما', ['تایید شده']], ['پرداخت شده', [RV_PAID]]];
    const cnt = G.map(([t, ks]) => [t, A.filter(a => ks.indexOf(String(pick(a.row,AD.review) || RV_DRAFT)) !== -1).length]);
    const max = Math.max(1, ...cnt.map(c => c[1]));
    return {n: A.length, h: '<div class="hdb-fn">'
      + cnt.map(([t, n], i) => '<div class="hdb-fr" style="--i:' + i + '" data-tip="' + hdbTip(t, [['تعداد', toFa(n), 'a'], ['سهم', toFa(Math.round(n / A.length * 100)) + '٪', '']]) + '"><span>' + t + '</span><span class="hdb-ft2"><i style="width:' + Math.max(n ? 3 : 0, n / max * 100).toFixed(1) + '%"></i></span><b>' + toFa(n) + '</b></div>').join('') + '</div>'};
  }
  /* راهنمای شناور نمودارها */
  document.addEventListener('mousemove', e => {
    const box = e.target.closest && e.target.closest('.hmt-g'); if(!box) return;
    const tt = box.querySelector('.hdb-tt'); const z = e.target.closest('[data-tip]');
    box.querySelectorAll('.hdb-cross.on').forEach(c => { if(!z || !z.parentElement.contains(c)) c.classList.remove('on'); });
    if(!z){ tt.hidden = true; return; }
    let o = null; try{ o = JSON.parse(z.dataset.tip); }catch(er){ return; }
    tt.innerHTML = '<b>' + esc(o.t) + '</b>' + o.r.map(r => '<span><i class="' + (r[2] || '') + '"></i>' + esc(r[0]) + '<em>' + esc(r[1]) + '</em></span>').join('');
    tt.hidden = false; const br = box.getBoundingClientRect(); let x = e.clientX - br.left + 14, y = e.clientY - br.top + 14;
    if(x + tt.offsetWidth > br.width) x = e.clientX - br.left - tt.offsetWidth - 14; tt.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    if(z.dataset.x){ const c = z.parentElement.querySelector('.hdb-cross'); if(c){ c.style.left = z.dataset.x + '%'; c.classList.add('on'); } }
  });
  document.addEventListener('mouseleave', e => { const t = e.target; if(t && t.classList && t.classList.contains('hmt-g')){ const tt = t.querySelector('.hdb-tt'); if(tt) tt.hidden = true; } }, true);
  /* سربرگ ساده و نفتی تیرهٔ خانه: وضعیت و تاریخ، نام پروژه، روز چندم از مدت قرارداد؛ «ثبت تازه» و کارتابل */
  /* یک عکس برای سربرگ همهٔ صفحه‌ها (خانه، میز کار، اسناد، گزارش‌ها). ۸۸۸: تازه‌ترین عکس کارگاه (گزارش روزانه یا گالری پیشرفت)
     با شرح خودش (پیمانکار و فعالیت، محل، تاریخ)؛ اگر عکسی ثبت نشده، عکس جلد پروژه. انتخاب روی دستگاه می‌ماند تا بار بعد بی‌درنگ همان بیاید. */
  const HERO_K = () => pjLs('siteLogM.heroPick.v1');
  const heroCap = x => x ? [x.t && x.t !== 'تصویر پروژه' ? x.t : '', x.fl, x.d ? (faDateLong(x.d) || toFa(x.d)) : ''].filter(Boolean).join(' · ') : '';
  function h3HeroPick(pj){
    pj = pj || {}; let G = null; try{ G = window.glHeroPics ? window.glHeroPics() : null; }catch(e){}
    if(!G) heroLoad();
    const x = (G || []).find(y => y && y.a && y.src !== 'pj' && wsImgFull(y.a));
    if(x){ const cap = heroCap(x); try{ const v = JSON.stringify({a: x.a, cap}); if(localStorage.getItem(HERO_K()) !== v) localStorage.setItem(HERO_K(), v); }catch(e){} return {a: x.a, h: wsImgFull(x.a), cap}; }
    /* خواندن فهرست ناتمام (اینترنت قطع) عکس قبلی را پاک نمی‌کند */
    if(G && !glHero.err){ try{ localStorage.removeItem(HERO_K()); }catch(e){} }
    else{ try{ const o = JSON.parse(localStorage.getItem(HERO_K()) || 'null'), h = o && o.a ? wsImgFull(o.a) : ''; if(h) return {a: o.a, h, cap: o.cap || ''}; }catch(e){} }
    let a = null; try{ const ims = pj.images || [], cv = +pj.cover || 0, ord = ims.map((u, i) => i).sort((x, y) => (x === cv ? -1 : y === cv ? 1 : x - y));
      ord.some(i => { const tg = (pj.imgTags || [])[i] || {}; if(tg.ty === 'نقشه') return false; let b = null; try{ b = attachList(ims[i])[0]; }catch(e){} if(b && wsImgFull(b)){ a = b; return true; } return false; }); }catch(e){}
    return a ? {a, h: wsImgFull(a), cap: ''} : null;
  }
  /* فهرست عکس‌ها از هر صفحه‌ای یک بار و بی‌صدا خوانده می‌شود؛ بعد فقط اگر عکس عوض شده، سربرگ همان صفحهٔ باز تازه می‌شود */
  let heroT = 0;
  function heroLoad(){
    if(heroT || !window.glHeroLoad) return; heroT = 1; let pre = ''; try{ pre = localStorage.getItem(HERO_K()) || ''; }catch(e){}
    setTimeout(() => { Promise.resolve().then(() => window.glHeroLoad()).then(() => { const P = h3HeroPick((function(){ try{ return pjCur() || {}; }catch(e){ return {}; } })()); if(!P) return;
        let now = ''; try{ now = localStorage.getItem(HERO_K()) || ''; }catch(e){} if(now === pre) return;
        const w = document.querySelector('#wsList .wh2'); if(w && w.getClientRects().length) wsPaint();
        document.querySelectorAll('.pg-ph').forEach(el => { el.classList.remove('art'); el.innerHTML = P.h; const H = el.parentElement, old = H && H.querySelector('.pg-cap'); if(old) old.remove();
          const t = H && H.querySelector('.lr-tt'); if(t) t.insertAdjacentHTML('beforeend', h3HeroCap(P, 'pg-cap')); }); }).catch(() => {}); }, 1200);
  }
  function h3HeroPic(pj){ const P = h3HeroPick(pj); return P ? P.h : ''; }
  window.h3HeroPic = h3HeroPic; window.h3HeroPick = h3HeroPick;
  /* شرح عکس سربرگ: نقطهٔ سبز و یک خط */
  const h3HeroCap = (P, cls) => P && P.cap ? '<div class="' + cls + '" title="' + esc(P.cap) + '"><i></i><span>' + esc(P.cap) + '</span></div>' : '';
  window.h3HeroCap = h3HeroCap;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hzgo]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const [t, k] = b.dataset.hzgo.split(':');
    try{
      if(t === 'ws'){ switchTab('tasks'); window.wsSet && window.wsSet(k); }
      else if(t === 'adm'){ switchTab('admin'); setTimeout(() => { try{ admSetCat(k); }catch(er){} }, 60); }
      else if(t === 'view'){ switchTab('view'); setTimeout(() => { const v = document.querySelector('#viewKindCaps [data-kind="' + k + '"]'); if(v) v.click(); }, 60); }
    }catch(er){}
    try{ window.scrollTo({top: 0}); }catch(er){} }, true);
