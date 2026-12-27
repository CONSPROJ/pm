  /* ====== پراکندگی نیرو در طبقه‌های ساختمان (گزارش بازه) ====== */
  function buildingHtml(rows){
    const perFloor = new Map();     // کلید طبقه → {men, units:Set, rows:n}
    const outside = new Map();      // محل‌هایی که به طبقه‌ای نگاشته نشدند
    const outsideCs = new Map();    // پیمانکاران همان محل‌ها
    let unmatched = 0, totalMen = 0;
    B2_ACTS.clear();
    const b2Days = new Set();

    const src = (rows || []).filter(r => {
      if(bldMode === 'amani')   return isAmani(pick(r,F.contractor));
      if(bldMode === 'peymani') return !isAmani(pick(r,F.contractor));
      return true;
    });

    src.forEach(r => {
      const men = (+toEn(String(pick(r,F.ostad) || 0)) || 0)
                + (+toEn(String(pick(r,F.shagerd) || 0)) || 0);
      totalMen += men;
      const keys = floorKeysOf(pick(r,F.zone));
      if(!keys.length){
        unmatched += men;
        const lb = String(pick(r,F.zone) || '').trim() || 'بدون محل';
        outside.set(lb, (outside.get(lb) || 0) + men);
        const c0 = String(pick(r,F.contractor) || '').trim();
        if(c0){
          if(!outsideCs.has(lb)) outsideCs.set(lb, new Map());
          const m0 = outsideCs.get(lb); m0.set(c0, (m0.get(c0) || 0) + men);
          const ok = 'o:' + lb; if(!B2_ACTS.has(ok)) B2_ACTS.set(ok, new Map()); const a0 = B2_ACTS.get(ok); if(!a0.has(c0)) a0.set(c0, []);
          a0.get(c0).push({a: String(pick(r,F.activity) || '').trim(), z: lb, u: String(pick(r,F.sub) || '').trim(), d: String(pick(r,F.date) || ''), m: men, sk: String(pick(r,F.skill) || '').trim()});
        }
        return;
      }
      const share = men / keys.length;   // نفرات بین طبقات مربوط پخش می‌شود
      const sub = String(pick(r,F.sub) || '').trim();
      const cName = String(pick(r,F.contractor) || '').trim();
      keys.forEach(k => {
        if(!perFloor.has(k)) perFloor.set(k, {men:0, rows:0, units:new Set(), cs:new Map(), ac:new Map(), byDay:new Map()});
        const o = perFloor.get(k);
        o.men += share; o.rows++;
        { const dk0 = dayKey(pick(r,F.date) || ''); if(dk0){ o.byDay.set(dk0, (o.byDay.get(dk0) || 0) + share); b2Days.add(dk0); } }
        if(sub && keys.length === 1) o.units.add(sub);
        if(cName){ o.cs.set(cName, (o.cs.get(cName) || 0) + share);
          if(!o.ac.has(cName)) o.ac.set(cName, []);
          o.ac.get(cName).push({a: String(pick(r,F.activity) || '').trim(), z: String(pick(r,F.zone) || '').trim(), u: sub, d: String(pick(r,F.date) || ''), m: men, sk: String(pick(r,F.skill) || '').trim()}); }
      });
    });

    perFloor.forEach((o, k) => B2_ACTS.set(k, o.ac));
    const max = maxOf(Array.from(perFloor.values()).map(x => x.men), 1);
    // فقط طبقاتی که دست‌کم یک نفر کامل دارند، فعال شمرده می‌شوند
    const activeN = Array.from(perFloor.values()).filter(x => Math.round(x.men) > 0).length;

    /* چیپ پیمانکار: کلیک ← پروندهٔ پیمانکار.
       هر طبقه فقط یک ردیف چیپ دارد (موبایل ۲، وب ۴) تا با پر شدن داده
       قدِ طبقه‌ها بلند و نامرتب نشود. بقیه پنهان‌اند و با «+n» همان
       طبقه باز می‌شود. */
    const csLim = (window.matchMedia && window.matchMedia('(max-width: 640px)').matches) ? 2 : 4;
    const csHtml = (m, lim, fk, fl) => {
      const arr = Array.from(m.entries()).map(([c, n]) => [c, Math.round(n)]).filter(x => x[1] > 0)
        .sort((x, y) => y[1] - x[1]);
      const L = Math.min(lim, csLim), more = arr.length - L;
      return arr.map(([c, n], j) =>
          '<button type="button" class="b2c ' + (isAmani(c) ? 'am' : 'pe') + (j >= L ? ' ex' : '') + '" '
          + (fk ? 'data-b2f="' + esc(fk) + '" data-b2fl="' + esc(fl || '') + '" data-b2c="' + esc(c) + '"' : 'data-hrprof="' + esc(c) + '"') + ' title="فعالیت‌های ' + esc(c) + ' — ' + toFa(n) + ' نفر">'
          + '<i class="b2a">' + ctrAvaIn(c) + '</i><span>' + esc(c) + '</span><u>' + toFa(n) + '</u></button>').join('')
        + (more > 0 ? '<button type="button" class="b2c more" data-b2more="1" '
            + 'title="نمایش همهٔ پیمانکاران این طبقه">+' + toFa(more) + '</button>' : '');
    };
    let groundDone = false;
    const peakMen = Math.max(0, ...Array.from(perFloor.values()).map(x => Math.round(x.men)));
    const DL = Array.from(b2Days).sort();
    const NB = BUILDING.length;
    const floors = BUILDING.map((f, fi) => {
      const d = perFloor.get(f.key);
      const exact = d ? d.men : 0;                 // ممکن است کسری باشد
      const men = Math.round(exact);               // عددی که نشان داده می‌شود
      const active = men > 0;                      // کمتر از نیم نفر، خالی حساب می‌شود
      const heat = active ? Math.max(.18, exact / max) : 0;
      const pct = (active && totalMen) ? Math.round(exact * 100 / totalMen) : 0;
      /* طبقه‌ها از پایین به بالا ساخته می‌شوند */
      let pre = '';
      void groundDone;
      const spk = (DL.length >= 2 && d) ? (function(){ const vals = DL.map(x => d.byDay.get(x) || 0), mx = Math.max(1, ...vals), w = 60, h = 16;
          return '<svg class="b2-sp" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + vals.map((v, i) => (i / (vals.length - 1) * w).toFixed(1) + ',' + (h - 1 - v / mx * (h - 2)).toFixed(1)).join(' ') + '"/></svg>'; })() : '';
      return pre + '<div class="b2f' + (active ? ' on' : (d && d.men > 0 ? '' : ' z')) + (active && men === peakMen ? ' peak' : '') + (f.kind ? ' k-' + f.kind : '') + '" data-b2k="' + esc(f.key) + '" style="--h:' + heat.toFixed(2) + ';--d:' + (NB - fi) + '">'
        + '<span class="b2-lb" data-flr="' + esc(f.key) + '" title="کارت ' + esc(f.label) + '">' + esc(f.label) + '</span>'
        + '<span class="b2-body">'
        +   '<span class="b2-win">'
        +     (f.units.length
                ? f.units.map(u => '<em' + (d && d.units.has(u) ? ' class="hit"' : '') + '>' + toFa(u) + '</em>').join('')
                : '<em class="wide"></em>')
        +   '</span>'
        +   (active && d.cs.size ? '<span class="b2-cs">' + csHtml(d.cs, 6, f.key, f.label) + '</span>' : '')
        + '</span>'
        + '<span class="b2-n">' + (active ? '<b>' + toFa(men) + '</b><u>' + toFa(pct) + '٪</u>' : '<i>—</i>') + spk + '</span>'
        + '</div>';
    }).join('');
    /* لغزندهٔ زمان: نیروی هر طبقه در هر روزِ بازه (برای دیدن جابه‌جایی نیرو بین طبقه‌ها) */
    window.__B2T = {days: DL, per: Object.fromEntries(Array.from(perFloor.entries()).map(([k, o]) => [k, Object.fromEntries(o.byDay)]))};
    const tlHtml = DL.length >= 2 ? '<div class="b2-tl"><button type="button" class="b2-play" data-b2play aria-label="پخش روز به روز">' + icon('play') + '</button><span class="b2-tlw"><span class="b2-tlp" style="width:100%"></span><input type="range" min="0" max="' + DL.length + '" value="' + DL.length + '" step="any" data-b2tl dir="ltr" aria-label="روز"></span><span class="b2-tlv" data-b2tlv>کل بازه</span><button type="button" class="b2-fsb" data-b2fs title="تمام‌صفحه" aria-label="تمام‌صفحه">' + icon('corners-out') + '</button></div>' : '';

    return '<div class="tcal bview open b2wrap" id="visualChart">'
      + '<button type="button" class="tcal-toggle">'
      +   '<span class="tt-ico">' + BLD_ICON + '</span>'
      +   '<b>پراکندگی نیرو در طبقات</b>'
      +   '<span class="tt-n">' + toFa(activeN) + ' طبقهٔ فعال · '
      +     toFa(Math.round(totalMen)) + ' نفر</span>'
      +   '<span class="tt-arrow">▴</span>'
      + '</button>'
      + '<div class="tcal-body">'
      +   '<div class="b2-top">'
      +     '<div class="bld-modes b2-modes" id="bldModes">'
      +       ['all','amani','peymani'].map(k =>
              '<button type="button" class="bmode' + (bldMode === k ? ' on' : '') + '" '
              + 'data-bmode="' + k + '">'
              + (k === 'all' ? 'همه' : (k === 'amani' ? 'امانی' : 'پیمانی'))
              + '</button>').join('')
      +     '</div>'
      +     '<span class="b2-leg"><i class="lo"></i>کم<i class="sc"></i>زیاد<span class="b2-legc"><i class="am"></i>امانی<i class="pe"></i>پیمانی</span></span>'
      +   '</div>'
      +   '<div class="b2-hint">روی نام طبقه بزنید تا کارت طبقه، و روی پیمانکار تا فعالیت‌هایش باز شود.</div>' + tlHtml
      +   (function(){
            /* سه طبقهٔ پرکار، بالای ساختمان */
            const top3 = BUILDING.map(f => ({f, m: Math.round((perFloor.get(f.key) || {}).men || 0)})).filter(x => x.m > 0)
              .sort((a2, b2) => b2.m - a2.m).slice(0, 3);
            return top3.length ? '<div class="b2-top3">' + top3.map((x, j) => '<span class="b2t r' + (j + 1) + '"><i>' + toFa(j + 1) + '</i>' + esc(x.f.label) + '<b>' + toFa(x.m) + ' نفر</b></span>').join('') + '</div>' : '';
          })()
      +   (activeN
            ? '<div class="bld2" style="--rows:' + Math.ceil(BUILDING.length / 2) + '"><div class="b2-roof"><span class="b2-crane" aria-hidden="true"></span></div>' + floors
              + (function(){ const zn = BUILDING.filter(f => !((perFloor.get(f.key) || {}).men > 0)).length; return zn ? '<div class="b2-zn">' + toFa(zn) + ' طبقهٔ دیگر در این بازه نیرویی نداشته‌اند</div>' : ''; })() + '</div>'
            : '<div class="b2-empty"><b>در این بازه نیرویی به طبقه‌ای نسبت داده نشده</b><small>محل کار در گزارش‌ها (مثل «طبقه ۵» یا «واحد ۵۰۲») که ثبت شود، پراکندگی اینجا دیده می‌شود.</small></div>')
      +   (outside.size
            ? '<div class="b2-out">'
              + '<div class="b2-oh">خارج از تفکیک طبقات<u>' + toFa(Math.round(unmatched)) + ' نفر</u></div>'
              + Array.from(outside.entries())
                  .sort((a2,b2) => b2[1] - a2[1])
                  .map(([lb, n]) =>
                    '<div class="b2-or"><span class="b2-ol">' + esc(lb) + '</span>'
                    + '<span class="b2-cs">' + (outsideCs.has(lb) ? csHtml(outsideCs.get(lb), 4, 'o:' + lb, lb) : '') + '</span>'
                    + '<span class="b2-n"><b>' + toFa(Math.round(n)) + '</b><u>نفر</u></span></div>').join('')
              + '</div>'
            : '')
      + '</div></div>';
  }

  const PDF_ICON = icon('file-pdf');
  const XLS_ICON = icon('file-xls');
  const COPY_ICON = icon('copy');

  // خروجی PDF و Excel فقط برای ادمین؛ کپی متن برای همه
  function exportBarHtml(idPdf, idXls, idCopy){
    const adm = isAdminUser();
    return (adm && idPdf
        ? '<button type="button" class="ico-btn exp pdf" id="'+idPdf+'" '
          + 'title="خروجی PDF" aria-label="خروجی PDF">' + PDF_ICON + '</button>' : '')
      + (adm && idXls
        ? '<button type="button" class="ico-btn exp xls" id="'+idXls+'" '
          + 'title="خروجی Excel" aria-label="خروجی Excel">' + XLS_ICON + '</button>' : '')
      + (idCopy
        ? '<button type="button" class="ico-btn exp" id="'+idCopy+'" '
          + 'title="کپی متن گزارش" aria-label="کپی متن گزارش">' + COPY_ICON + '</button>' : '');
  }

  const BLD_ICON = icon('buildings');

  const TD_I = {
    warn:icon('warning'),
    chart:icon('chart-bar'),
    people:icon('users'),
    mach:icon('excavator'),
    ok:icon('check-circle')
  };
