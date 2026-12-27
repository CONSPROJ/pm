  /* ====== نمودارهای بازهٔ زمانی ====== */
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
  });
