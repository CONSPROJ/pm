  /* ====== نمودارهای بازهٔ زمانی ====== */
  let rangeContractor = '';   // فیلتر پیمانکار روی نمودارها

  /* کلید یکدست تاریخ: ارقام فارسی و لاتین را یکی می‌کند */
  function dayKey(v){
    const p = faParts(v);
    if(!p) return '';
    return p[0] + '/' + String(p[1]).padStart(2,'0') + '/' + String(p[2]).padStart(2,'0');
  }

  function menOf(r){
    return (+toEn(String(pick(r,F.ostad) || 0)) || 0)
         + (+toEn(String(pick(r,F.shagerd) || 0)) || 0);
  }

  /* دو پنجرهٔ «گزارش اجرایی» و «گزارش مالی و اداری» همیشه هم‌قدم باز و بسته می‌شوند */
  function setHrCols(card, open){
    if(!card) return;
    card.querySelectorAll('.hr-col').forEach(c => {
      c.classList.toggle('open', !!open);
      const ar = c.querySelector('.hc-ar');
      if(ar) ar.textContent = open ? '▴' : '▾';
    });
  }

  /* برچسب‌های محور افقی: با مکان دقیق درصدی، بدون بریدگی */
  function axisTicksHtml(n, xPct, label, cls){
    // حداکثر حدود ۱۰ برچسب روی نسخهٔ وب و ۵ تا روی موبایل (کلاس t2 با CSS پنهان می‌شود)
    const want = 10;
    const step = Math.max(1, Math.ceil(n / want));
    let out = '', k = 0;
    for(let i2 = 0; i2 < n; i2++){
      if(i2 % step !== 0 && i2 !== n - 1) continue;
      // اگر برچسب آخر خیلی به قبلی نزدیک شد، حذفش می‌کنیم تا روی هم نیفتند
      if(i2 === n - 1 && step > 1 && ((n - 1) % step) !== 0 && ((n - 1) % step) < step / 2) continue;
      const x = xPct(i2);
      const pos = x > 88 ? 'translateX(-100%)' : (x < 12 ? 'translateX(0)' : 'translateX(-50%)');
      out += '<span class="' + (k % 2 ? 't2' : '') + '" '
        + 'style="left:' + x.toFixed(2) + '%;transform:' + pos + '">'
        + label(i2) + '</span>';
      k++;
    }
    return '<div class="' + (cls || 'lc-x') + '">' + out + '</div>';
  }


  /* نمودار خطی v2: مجموع، امانی و پیمانی با منحنی نرم، خط میانگین
     و راهنمای شناور. محور زمان راست‌به‌چپ است، مثل نمودار ستونی. */
  let lc2Seq = 0;
  function lc2Smooth(pts){
    if(!pts.length) return '';
    if(pts.length === 1) return 'M' + pts[0][0].toFixed(2) + ' ' + pts[0][1].toFixed(2);
    let d = 'M' + pts[0][0].toFixed(2) + ' ' + pts[0][1].toFixed(2);
    for(let i = 0; i < pts.length - 1; i++){
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const t = 0.18;
      const c1x = p1[0] + (p2[0] - p0[0]) * t, c1y = p1[1] + (p2[1] - p0[1]) * t;
      const c2x = p2[0] - (p3[0] - p1[0]) * t, c2y = p2[1] - (p3[1] - p1[1]) * t;
      const lo = Math.min(p1[1], p2[1]), hi = Math.max(p1[1], p2[1]);
      d += ' C' + c1x.toFixed(2) + ' ' + Math.min(hi, Math.max(lo, c1y)).toFixed(2)
         + ' ' + c2x.toFixed(2) + ' ' + Math.min(hi, Math.max(lo, c2y)).toFixed(2)
         + ' ' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2);
    }
    return d;
  }
  function lineChart2Html(split, dayLabel, opt){
    opt = opt || {};
    const n = (split || []).length;
    if(n < 2) return '<div class="empty">داده‌ای برای رسم روند نیست.</div>';
    const W = 100, H = 60, PT = 4, PB = 2;
    const tot = split.map(x => x.am + x.pe);
    const raw = Math.max(1, ...tot);
    const step = raw > 200 ? 50 : (raw > 80 ? 20 : (raw > 30 ? 10 : 5));
    const max = Math.ceil(raw / step) * step;
    /* پیش‌فرض راست‌به‌چپ است؛ opt.ltr زمان را از چپ به راست می‌برد (کارت پیمانکار) */
    const xAt = i => n === 1 ? W / 2
      : (opt.ltr ? 2 + i * ((W - 4) / (n - 1)) : (W - 2) - i * ((W - 4) / (n - 1)));
    const yAt = v => H - PB - (v / max) * (H - PT - PB);
    /* روزهای بدون گزارش خط را قطع می‌کنند تا افت ساختگی تا صفر رسم نشود */
    const segs = arr => {
      const out = []; let cur = [];
      arr.forEach((v, i) => {
        if(!tot[i] && !opt.zeros){ if(cur.length) out.push(cur); cur = []; return; }
        cur.push([xAt(i), yAt(v)]);
      });
      if(cur.length) out.push(cur);
      return out;
    };
    const pathOf = arr => segs(arr).map(lc2Smooth).join(' ') || 'M0 0';
    const areaOf = arr => segs(arr).filter(sg => sg.length > 1).map(sg =>
        lc2Smooth(sg) + ' L' + sg[sg.length - 1][0].toFixed(2) + ' ' + (H - PB)
        + ' L' + sg[0][0].toFixed(2) + ' ' + (H - PB) + ' Z').join(' ') || 'M0 0';
    const nz = tot.filter(Boolean);
    const avg = nz.length ? Math.round(nz.reduce((a, b) => a + b, 0) / nz.length) : 0;
    const gid = 'lc2g' + (++lc2Seq);
    const every = n > 16 ? 5 : (n > 10 ? 2 : 1);
    const ticks = [0, 0.5, 1].map(f => Math.round(max * f));
    const hiI = tot.indexOf(Math.max(...tot));
    return '<div class="lc2' + (opt.single ? ' single' : '') + (opt.ltr ? ' ltr' : '') + (opt.cls ? ' ' + opt.cls : '') + '" data-lc2="1"' + (opt.single ? ' data-single="1"' : '') + '>'
      /* میانگین بیرون از نمودار: عددش روی محور کنار خط‌چین، و راهنمایش بالای نمودار — روی نقطه‌ها نمی‌افتد */
      + (avg ? '<div class="lc2-avgk"><i></i>میانگین <b>' + toFa(avg) + '</b></div>' : '')
      + '<div class="lc2-plot">'
      +   ticks.filter(v => !avg || Math.abs(yAt(v) - yAt(avg)) > H * 0.07)
            .map(v => '<span class="lc2-gl" style="top:' + (yAt(v) / H * 100).toFixed(2) + '%"><u>' + toFa(v) + '</u></span>').join('')
      +   (avg ? '<span class="lc2-gl lc2-gavg" style="top:' + (yAt(avg) / H * 100).toFixed(2) + '%"><u>' + toFa(avg) + '</u></span>' : '')
      +   '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">'
      +     '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">'
      +       '<stop offset="0" stop-color="var(--sky)" stop-opacity=".28"/><stop offset="1" stop-color="var(--sky)" stop-opacity="0"/>'
      +     '</linearGradient></defs>'
      +     '<path class="lc2-a" fill="url(#' + gid + ')" d="' + areaOf(tot) + '"/>'
      +     (avg ? '<path class="lc2-avg" d="M1 ' + yAt(avg).toFixed(2) + ' H99"/>' : '')
      +     (opt.single ? '' : '<path class="lc2-l pe" d="' + pathOf(split.map(x => x.pe)) + '"/>'
      +       '<path class="lc2-l am" d="' + pathOf(split.map(x => x.am)) + '"/>')
      +     '<path class="lc2-l tot" d="' + pathOf(tot) + '"/>'
      +   '</svg>'
      +   split.map((x, i) => (tot[i] || opt.zeros)
            ? '<i class="lc2-dot' + (i === hiI ? ' hi' : '') + (tot[i] ? '' : ' z') + '" data-i="' + i + '" style="left:' + xAt(i).toFixed(2) + '%;top:' + (yAt(tot[i]) / H * 100).toFixed(2) + '%"></i>'
            : '').join('')
      +   '<i class="lc2-x" hidden></i>'
      +   '<div class="lc2-tip" hidden></div>'
      +   '<div class="lc2-hits">' + split.map((x, i) =>
            '<span class="lc2-hit" data-i="' + i + '" data-x="' + xAt(i).toFixed(2) + '" data-y="' + (yAt(tot[i]) / H * 100).toFixed(2) + '"'
            + ' data-d="' + esc(dayLabel(x.d)) + '" data-t="' + tot[i] + '" data-a="' + x.am + '" data-p="' + x.pe + '"></span>').join('')
      +   '</div>'
      + '</div>'
      + '<div class="lc2-xs">' + split.map((x, i) =>
          ((i % every === 0 || i === n - 1)
            ? '<span style="left:' + xAt(i).toFixed(2) + '%">' + esc(dayLabel(x.d)) + '</span>' : '')).join('') + '</div>'
      + '</div>';
  }
  function lc2Show(hit){
    const wrap = hit.closest('.lc2');
    if(!wrap) return;
    const i = hit.dataset.i, t = +hit.dataset.t, x = +hit.dataset.x;
    const tip = wrap.querySelector('.lc2-tip'), ln = wrap.querySelector('.lc2-x');
    wrap.querySelectorAll('.lc2-dot.on').forEach(d => d.classList.remove('on'));
    const dot = wrap.querySelector('.lc2-dot[data-i="' + i + '"]');
    if(dot) dot.classList.add('on');
    ln.hidden = false; ln.style.left = x + '%';
    tip.hidden = false;
    const single = wrap.dataset.single === '1';
    tip.innerHTML = '<b>' + hit.dataset.d + '</b>'
      + (single ? (t ? '<span class="t"><i></i>نفرات<em>' + toFa(t) + '</em></span>' : '<span class="z">غیبت</span>') :
        t ? '<span class="t"><i></i>مجموع<em>' + toFa(t) + '</em></span>'
           + '<span class="am"><i></i>امانی<em>' + toFa(hit.dataset.a) + '</em></span>'
           + '<span class="pe"><i></i>پیمانی<em>' + toFa(hit.dataset.p) + '</em></span>'
           : '<span class="z">گزارشی ثبت نشده</span>');
    tip.style.left = Math.min(84, Math.max(16, x)) + '%';
    tip.classList.toggle('low', t && +hit.dataset.y < 38);
  }
  function lc2Hide(wrap){
    if(!wrap) return;
    const tip = wrap.querySelector('.lc2-tip'), ln = wrap.querySelector('.lc2-x');
    if(tip) tip.hidden = true; if(ln) ln.hidden = true;
    wrap.querySelectorAll('.lc2-dot.on').forEach(d => d.classList.remove('on'));
  }
  document.addEventListener('pointerover', e => {
    const h = e.target.closest && e.target.closest('.lc2-hit');
    if(h) lc2Show(h);
  });
  document.addEventListener('pointerout', e => {
    const w = e.target.closest && e.target.closest('.lc2-plot');
    if(w && !(e.relatedTarget && w.contains(e.relatedTarget))) lc2Hide(w.closest('.lc2'));
  });
  document.addEventListener('click', e => {
    const h = e.target.closest('.lc2-hit');
    if(h){ lc2Show(h); return; }
    const sw = e.target.closest('[data-trv]');
    if(sw){
      const box = sw.closest('.tr-box');
      if(!box) return;
      const v = sw.dataset.trv;
      box.classList.toggle('as-bar', v === 'bar');
      box.querySelectorAll('[data-trv]').forEach(b => b.classList.toggle('on', b === sw));
      try{ localStorage.setItem(pjLs('trView'), v); }catch(e2){}
    }
  });

  function rangeChartsHtml(rows, dates){
    if(rangeMode === 'day' || !dates || dates.length < 2) return '';

    /* مرتب‌سازی بر اساس مجموع نفرات، نه الفبا — تا پرکارترین
       پیمانکاران اول بیایند. قبلاً الفبایی بود و با سقف دوازده‌تایی،
       نام‌هایی که حرف اولشان دیرتر بود کپسول نمی‌گرفتند. */
    const cWork = new Map();
    (rows || []).forEach(r => {
      const c = rowContractor(r);
      if(!c) return;
      cWork.set(c, (cWork.get(c) || 0) + num(pick(r,F.ostad)) + num(pick(r,F.shagerd)));
    });
    const pool = Array.from(cWork.keys())
      .sort((a,b) => (cWork.get(b) - cWork.get(a))
                  || a.localeCompare(b,'fa'));

    const sel = rangeContractor;
    let src = sel
      ? (rows || []).filter(r => sameEntity(rowContractor(r), sel))
      : (rows || []);
    /* اگر تطبیق نام سخت‌گیرانه چیزی پیدا نکرد، با تطبیق سادهٔ نام
       دوباره تلاش می‌کنیم تا نمودار خالی نماند. */
    if(sel && !src.length)
      src = (rows || []).filter(r => nameKey(rowContractor(r)) === nameKey(sel));
    /* اگر بعد از تطبیق نام‌ها، نام انتخاب‌شده دیگر در بازه نبود، فیلتر
       را نادیده می‌گیریم تا نمودارها ناپدید نشوند. */
    if(sel && !src.length) src = (rows || []);

    // روند نفرات در طول بازه
    const perDay = dates.map(d => {
      const men = src.filter(r => dayKey(pick(r,F.date)) === dayKey(d))
                     .reduce((n,r) => n + menOf(r), 0);
      return {d, men};
    });
    
    const nz = perDay.filter(x => x.men > 0);
    const avg = nz.length ? Math.round(perDay.reduce((n,x) => n + x.men, 0) / nz.length) : 0;
    const hi = perDay.reduce((a,b) => b.men > a.men ? b : a, perDay[0] || {men:0,d:''});
    const lo = nz.length ? nz.reduce((a,b) => b.men < a.men ? b : a, nz[0]) : {men:0,d:''};

    const dayLabel = d => {
      const p = faParts(d);
      return p ? (toFa(p[2]) + '/' + toFa(p[1])) : toFa(d);
    };

    // امانی و پیمانی هر روز، جدا
    const split = dates.map(d => {
      const dayRows = src.filter(r => dayKey(pick(r,F.date)) === dayKey(d));
      const am = dayRows.filter(r => isAmani(pick(r,F.contractor)))
                        .reduce((n,r) => n + menOf(r), 0);
      const pe = dayRows.reduce((n,r) => n + menOf(r), 0) - am;
      return {d, am, pe};
    });
    const sMax = maxOf(split.map(x => x.am + x.pe), 1);

    const nB = split.length;
    const every = nB > 16 ? 5 : (nB > 10 ? 2 : 1);
    const avgAll = nB ? Math.round(split.reduce((x, y) => x + y.am + y.pe, 0) / Math.max(1, split.filter(x => x.am + x.pe).length)) : 0;
    const trend2 = '<div class="rc-legend"><span class="lg am">امانی</span><span class="lg pe">پیمانی</span>'
      + '<span class="lg avg">میانگین ' + toFa(avgAll) + ' نفر</span></div>'
      /* زمان از چپ به راست، مثل نمودار خطی همین بخش */
      + '<div class="tdt ltr' + (nB > 16 ? ' dense' : '') + '">'
      + '<i class="tdt-avg" style="bottom:calc(26px + ' + (avgAll / sMax * 100 * 0.78).toFixed(1) + '%)"></i>'
      + split.map((x, i) => {
          const tot = x.am + x.pe;
          return '<div class="tdt-c' + (tot ? '' : ' zero') + '" style="--k:' + i + '" title="' + esc(dayLabel(x.d))
            + (tot ? ' — ' + toFa(tot) + ' نفر (امانی ' + toFa(x.am) + '، پیمانی ' + toFa(x.pe) + ')' : ' — بدون نیرو') + '">'
            + '<span class="tdt-v">' + (tot && nB <= 16 ? toFa(tot) : '') + '</span>'
            + '<span class="tdt-b" style="height:' + (tot / sMax * 78).toFixed(1) + '%">'
            +   '<i class="pe" style="flex:' + x.pe + '"></i><i class="am" style="flex:' + x.am + '"></i></span>'
            + '<span class="tdt-x">' + ((i % every === 0 || i === nB - 1) ? esc(dayLabel(x.d)) : '') + '</span></div>';
        }).join('') + '</div>';

    /* نمودار خطی همان دادهٔ ستون‌ها را تکرار می‌کرد؛ جایش ترکیب تخصص‌ها
       در بازه می‌آید که پیش‌تر هیچ‌جا نبود. */
    const skM = new Map();
    src.forEach(r => { const k = rowSkillLbl(r); skM.set(k, (skM.get(k) || 0) + menOf(r)); });
    const skA = Array.from(skM.entries()).sort((x, y) => y[1] - x[1]).slice(0, 8);
    const skMx = maxOf(skA.map(x => x[1]), 1);
    const rateHtml = skA.length ? '<div class="rc-rows">' + skA.map(([z, n]) =>
        '<div class="rc-row"><span class="rc-lb">' + esc(z) + '</span>'
        + '<span class="rc-tr sk"><i style="width:' + Math.round(n / skMx * 100) + '%"></i></span>'
        + '<b>' + toFa(n) + '</b></div>').join('') + '</div>' : '<div class="empty">داده‌ای نیست.</div>';

    /* تخصیص نیرو بر اساس طبقه: محل هر ردیف به طبقه(ها) نگاشته می‌شود؛ محلی که چند طبقه را می‌گیرد
       (نما، «۳ تا ۶») نفراتش بین همان طبقه‌ها پخش می‌شود. محل‌هایی که طبقه‌شان شناخته نشد جدا می‌آیند. */
    const byFl = new Map(), flZ = new Map(), unk = new Map();
    let unkMen = 0;
    src.forEach(r => {
      const z = String(pick(r,F.zone) || '').trim(), m = menOf(r); if(!z || !m) return;
      let ks = []; try{ ks = floorKeysOf(z) || []; }catch(e){}
      if(!ks.length){ unkMen += m; unk.set(z, (unk.get(z) || 0) + m); return; }
      ks.forEach(k => { byFl.set(k, (byFl.get(k) || 0) + m / ks.length); if(ks.length === 1){ const zm = flZ.get(k) || new Map(); zm.set(z, (zm.get(z) || 0) + m); flZ.set(k, zm); } });
    });
    const flOrd = k => { const i = BUILDING.findIndex(f => f.key === k); return i === -1 ? 999 : i; };
    const flArr = Array.from(byFl.entries()).sort((a, b) => flOrd(a[0]) - flOrd(b[0]));
    const zMax = maxOf(flArr.map(x => x[1]).concat([unkMen]), 1);
    const flName = k => { try{ return floorLabel(k) || k; }catch(e){ return k; } };
    const zones = flArr.length || unkMen
      ? '<div class="rc-rows rc-fl" style="--fr:' + Math.ceil(flArr.length / 2) + '">' + flArr.map(([k, n]) => {
          const zm = flZ.get(k), top = zm ? Array.from(zm.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]) : [];
          return '<div class="rc-row" title="' + esc(top.join('، ')) + '"><span class="rc-lb">' + esc(flName(k)) + '</span>'
            + '<span class="rc-tr"><i style="width:' + Math.round(n / zMax * 100) + '%"></i></span>'
            + '<b>' + toFa(Math.round(n)) + '</b></div>'; }).join('')
        + (unkMen ? '<div class="rc-row rc-unk" title="' + esc(Array.from(unk.keys()).slice(0, 12).join('، ')) + '"><span class="rc-lb">طبقهٔ نامشخص</span>'
            + '<span class="rc-tr"><i style="width:' + Math.round(unkMen / zMax * 100) + '%"></i></span><b>' + toFa(unkMen) + '</b></div>'
            + '<div class="hr-note rc-unkn">' + toFa(unk.size) + ' محل بدون طبقه: ' + esc(Array.from(unk.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]).join('، ')) + (unk.size > 5 ? ' …' : '')
            + ' — <button type="button" class="hr-lnk" data-dcgo="loc">تعیین طبقه در مرکز داده و تطبیق ›</button></div>' : '')
        + '</div>'
      : '<div class="empty">داده‌ای نیست.</div>';

    // بیشترین و کمترین
    const stats = '<div class="rc-stats">'
      + '<span class="rc-st"><u>میانگین روزانه</u><b>' + toFa(avg) + ' نفر</b></span>'
      + '<span class="rc-st hi"><u>بیشترین</u><b>' + toFa(hi.men) + ' نفر</b>'
      +   '<em>' + esc(dayLabel(hi.d)) + '</em></span>'
      + '<span class="rc-st lo"><u>کمترین</u><b>' + toFa(lo.men) + ' نفر</b>'
      +   '<em>' + esc(dayLabel(lo.d)) + '</em></span>'
      + '</div>';

    return '<div class="tcal rchart open" id="secRange">'
      + '<button type="button" class="tcal-toggle">'
      +   '<span class="tt-ico">'
      +     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
      +     'stroke-linecap="round" stroke-linejoin="round">'
      +     '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span>'
      +   '<b>' + ('روند ' + rangeName()) + '</b>'
      +   '<span class="tt-n">' + toFa(dates.length) + ' روز</span>'
      +   '<span class="tt-arrow">▴</span>'
      + '</button>'
      + '<div class="tcal-body">'
      +   '<button type="button" class="rc-toggle" id="rcToggle">'
      +     '<span class="rci-ic">👷</span>'
      +     '<span>' + (sel ? esc(sel) : 'همهٔ پیمانکاران') + '</span>'
      +     '<i>▾</i></button>'
      +   '<div class="rc-box" id="rcBox" hidden>'
      +   '<div class="rc-search">'
      +     '<input type="text" id="rcFind" placeholder="جست‌وجوی پیمانکار…" '
      +       'value="' + esc(rcQuery || '') + '" autocomplete="off">'
      +   '</div>'
      +   '<div class="rc-pick">'
      +     '<button type="button" class="rc-item all' + (sel ? '' : ' on') + '" data-rc="">'
      +       '<span class="rci-n">همهٔ پیمانکاران</span>'
      +       '<span class="rci-v">' + toFa(pool.length) + '</span></button>'
      /* فهرست به‌جای کپسول: با ده‌ها پیمانکار، ردیف کپسول خوانا نبود.
         هر سطر یک پیمانکار با تعداد نفر-روزش، مرتب از پرکارترین. */
      +     pool.filter(c => !rcQuery || String(c).indexOf(rcQuery) !== -1).map(c =>
          '<button type="button" class="rc-item' + (sameEntity(c, sel) ? ' on' : '') + '" '
          + 'data-rc="' + esc(c) + '">'
          + '<span class="rci-n">' + esc(c) + '</span>'
          + '<span class="rci-v">' + toFa(cWork.get(c) || 0) + '</span>'
          + '</button>').join('')
      +   '</div></div>'
      +   stats
      +   (() => {
            let tv = 'line';
            try{ tv = localStorage.getItem(pjLs('trView')) || 'line'; }catch(e){}
            return '<div class="tr-box' + (tv === 'bar' ? ' as-bar' : '') + '">'
              + '<div class="tr-head"><div class="rc-title">نفرات هر روز — امانی و پیمانی</div>'
              +   '<span class="tr-sw">'
              +     '<button type="button" data-trv="line"' + (tv !== 'bar' ? ' class="on"' : '') + ' title="نمودار خطی">'
              +       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l5-6 4 3 6-8 3 3"/></svg>خطی</button>'
              +     '<button type="button" data-trv="bar"' + (tv === 'bar' ? ' class="on"' : '') + ' title="نمودار ستونی">'
              +       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 20v-7M10 20V6M15 20v-9M20 20V9"/></svg>ستونی</button>'
              +   '</span></div>'
              + '<div class="rc-legend"><span class="lg tot">مجموع</span><span class="lg am">امانی</span><span class="lg pe">پیمانی</span>'
              +   '<span class="lg avg">میانگین ' + toFa(avgAll) + ' نفر</span></div>'
              + '<div class="tr-line">' + lineChart2Html(split, dayLabel, {ltr: true}) + '</div>'
              + '<div class="tr-bar">' + trend2.replace(/^<div class="rc-legend">[\s\S]*?<\/div>/, '') + '</div>'
              + '</div>';
          })()
      +   '<div class="rc-title">نفر-روز به تفکیک تخصص</div>' + rateHtml
      +   (kickAttendancePrev(dates), '')
      +   '<div class="rc-title">تخصیص نیرو بر اساس طبقه <small>نفر-روز</small></div>' + zones
      +   '<div class="rc-title">حضور و غیبت پیمانکاران</div>'
      +   '<div id="attBox">' + attendanceHtml(rows, dates, true, sel) + '</div>'
      + '</div></div>';
  }

