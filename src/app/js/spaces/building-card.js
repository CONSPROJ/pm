  /* نمای ساختمان در «اطلاعات پروژه»: هر واحد یک خانه به رنگ وضعیت فروش، قابل زدن */
  function spBuildingHtml(){
    const F = spFloors(); if(!F.length) return '';
    const c = {free: 0, res: 0, pre: 0, sold: 0}; let aS = 0, aT = 0;
    const T = new Map();
    F.forEach(f => (f.units || []).forEach(u => { const o = sp.units.get(u) || {}; const s = o.st || 'free'; c[s]++; const a = +o.area || 0; aT += a; if(s === 'sold' || s === 'pre') aS += a;
      const ty = o.tp || o.ty || 'بدون تیپ'; const t = T.get(ty) || {n:0, s:0, a:0}; t.n++; if(s === 'sold' || s === 'pre') t.s++; t.a += a; T.set(ty, t); }));
    const n = c.free + c.res + c.pre + c.sold, soldP = n ? Math.round((c.sold + c.pre) / n * 100) : 0;
    /* دونات فروش */
    let off = 0; const R = 15.9155;
    const ring = n ? SP_ST.slice().reverse().filter(([k]) => c[k]).map(([k]) => { const v = c[k] / n * 100; const h = '<circle class="ubd-' + k + '" r="' + R + '" cx="18" cy="18" stroke-dasharray="' + v.toFixed(2) + ' ' + (100 - v).toFixed(2) + '" stroke-dashoffset="' + (25 - off).toFixed(2) + '"></circle>'; off += v; return h; }).join('') : '';
    const zoneChips = k => { const Z = spZonesOf(k); if(!Z.length) return '<span class="ub-z0">—</span>'; const sh = Z.slice(0, 4); return sh.map(z => '<i>' + esc(z) + '</i>').join('') + (Z.length > sh.length ? '<i class="more" title="' + esc(Z.slice(4).join('، ')) + '">+' + toFa(Z.length - sh.length) + '</i>' : ''); };
    const floorRow = f => {
      const us = f.units || [];
      const sd = us.filter(u => { const s = (sp.units.get(u) || {}).st; return s === 'sold' || s === 'pre'; }).length;
      return '<div class="ub-f k-' + (f.kind || 'fl') + (us.length ? ' has-u' : '') + '"><span class="ub-lb" title="' + esc(f.label) + '">' + esc(f.label) + '</span><span class="ub-us">'
        + (us.length ? us.map(u => { const o = sp.units.get(u) || {}; const ty = o.tp || o.ty || '';
            return '<button type="button" class="ub-u st-' + (o.st || 'free') + '" data-ucdu="' + esc(u) + '" title="' + esc(spUnitLb(u) + ' · ' + spStOf(o.st)[1] + (ty ? ' · ' + ty : '') + (o.own ? ' · ' + o.own : '')) + '"><b>' + toFa(u) + '</b>' + (ty ? '<small>' + esc(ty) + '</small>' : '') + (o.own ? '<em aria-hidden="true"></em>' : '') + '</button>'; }).join('')
          : '<span class="ub-w" title="' + esc(spZonesOf(f.key).join('، ')) + '">' + zoneChips(f.key) + '</span>')
        + '</span><span class="ub-fs">' + (us.length ? '<b>' + toFa(sd) + '</b>/' + toFa(us.length) : '') + '</span></div>';
    };
    const aside = n ? '<aside class="ub-side">'
        + '<div class="ubd"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="ubd-bg" r="' + R + '" cx="18" cy="18"></circle>' + ring + '</svg><span><b>' + toFa(soldP) + '٪</b><small>فروش و پیش‌فروش</small></span></div>'
        + '<div class="ub-leg">' + SP_ST.slice().reverse().map(([k, t]) => '<span class="st-' + k + '"><i></i>' + t + '<b>' + toFa(c[k]) + '</b></span>').join('') + '</div>'
        + (aT ? '<div class="ub-ar"><span>متراژ فروخته</span><b>' + toFa(Math.round(aS).toLocaleString('en-US')) + '<small> از ' + toFa(Math.round(aT).toLocaleString('en-US')) + ' m²</small></b></div>' : '')
        + (T.size > 1 || !T.has('بدون تیپ') ? '<div class="ub-ty"><u>تیپ‌ها</u>' + Array.from(T.entries()).sort((a, b) => b[1].n - a[1].n).map(([t, o]) => '<span><b>' + esc(t) + '</b><em><i style="width:' + Math.round(o.s / o.n * 100) + '%"></i></em><small>' + toFa(o.s) + '/' + toFa(o.n) + '</small></span>').join('') + '</div>' : '')
      + '</aside>' : '';
    return '<section class="pi-sec pi-bld"><h3>نمای ساختمان<em>' + toFa(F.length) + ' طبقه · ' + toFa(n) + ' واحد</em></h3>'
      + '<div class="ub-wrap">' + aside + '<div class="ub"><div class="ub-roof"></div>' + F.map(floorRow).join('') + '<div class="ub-gnd"></div></div></div>'
      + '<p class="sp-hint">روی هر واحد بزنید تا کارتش با وضعیت فروش، مالک، پیشرفت کارها و متره باز شود.</p></section>';
  }
  window.spBuildingHtml = spBuildingHtml;
