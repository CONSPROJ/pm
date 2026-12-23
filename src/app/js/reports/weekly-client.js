  /* ====== گزارش هفتگی برای کارفرما ======
     یک کلیک: هفت روز اخیر در یک صفحهٔ آمادهٔ چاپ/PDF — نفرات هر روز، پیمانکاران فعال، موانع هفته،
     اسناد هفته (ثبت/دریافت هر نوع)، مالی (صورت وضعیت‌های ارسالی و مانده)، و فعالیت‌ها. */
  async function wkReport(){
    const t0 = todayShamsi();
    let R = {dates: [], rows: [], issues: []}; try{ R = await fetchRange(t0, 'week'); }catch(e){}
    const dk = d => toEn(normDate(d || '') || String(d || '')); const D = (R.dates && R.dates.length ? R.dates : [t0]).map(dk);
    const dayN = new Map(D.map(d => [d, {n: 0, c: new Set()}]));
    (R.rows || []).forEach(r => { const o = dayN.get(dk(pick(r,F.date))); if(!o) return; const n = (num(pick(r,F.ostad)) || 0) + (num(pick(r,F.shagerd)) || 0); o.n += n; const c = String(pick(r,F.contractor) || '').trim(); if(c && !isAmani(c)) o.c.add(c); });
    try{ const W = hmWeek() || []; W.forEach(x => { const o = dayN.get(dk(x.d)); if(o && x.w) o.n += x.w; }); }catch(e){}
    const ctr = new Map(); (R.rows || []).forEach(r => { const c = String(pick(r,F.contractor) || '').trim(); if(!c || isAmani(c)) return; const n = (num(pick(r,F.ostad)) || 0) + (num(pick(r,F.shagerd)) || 0); ctr.set(c, (ctr.get(c) || 0) + n); });
    const inW = d => { const x = d ? dk(d) : ''; return x && x >= D[0] && x <= D[D.length - 1]; };
    const kinds = ['statement', 'contract', 'letter', 'minute', 'design'];
    const docs = kinds.map(k => { const L = (adminAll || []).filter(a => a && a.kind === k && a.row && inW(admSentDate(k, a.row) || pick(a.row, AD.date))); return {k, t: KIND_LABEL[k] || k, n: L.length, L}; });
    let stAmt = 0, stDue = 0; try{ stLive((adminAll || []).filter(a => a && a.kind === 'statement' && a.row).map(a => a.row)).forEach(r => { const a = moneyNum(pick(r,AD.sAmount)); stDue += Math.max(0, a - paidOf(r)); if(inW(admSentDate('statement', r))) stAmt += a; }); }catch(e){}
    let tk = null; try{ tk = homeTaskStats(); }catch(e){}
    const iss = (R.issues || []).map(x => ({t: String(pick(x, ['شرح مانع','متن','text']) || x.text || ''), d: normDate(pick(x, ['تاریخ','date_fa']) || x.date_fa || '') || '', z: x.zone || pick(x, ['محل','zone']) || ''})).filter(x => x.t);
    const pj = (function(){ try{ return pjCur(); }catch(e){ return {}; } })();
    const mx = Math.max(1, ...Array.from(dayN.values()).map(o => o.n)), tot = Array.from(dayN.values()).reduce((t, o) => t + o.n, 0), act = Array.from(dayN.values()).filter(o => o.n).length;
    const DN = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
    const dn = d => { try{ const p0 = faParts(d), g = j2g(p0[0], p0[1], p0[2]); return DN[new Date(g[0], g[1] - 1, g[2]).getDay()]; }catch(e){ return ''; } };
    const K = (v, l) => '<div class="wkr-k"><b>' + v + '</b><span>' + l + '</span></div>';
    /* بخش‌های تازه: پیشرفت، مالی، ایمنی و مجوزها، و عکس‌های پیشرفت همین هفته */
    let wkExtra = '';
    try{
      const P = fxProgress(); let C = null; try{ C = cfData(); }catch(e){}
      const mon = toEn(t0).slice(0, 7);
      try{ if(!hseState.t) await hseLoad(); }catch(e){}
      try{ await fxList(REGS.ptw.kind); await fxList(FX_PIN); }catch(e){}
      const hw = (hseState.list || []).filter(x => inW(x.date)), hh = hw.filter(x => x.sev === 'high').length;
      const pt = (fxC.get(REGS.ptw.kind) || []).filter(x => x.o.st === 'ok').length;
      const ncr = (qc && qc.t) ? qc.ncrs.filter(n => n.st !== 'بسته').length : null;
      wkExtra += '<h2>پیشرفت و مالی</h2><div class="wkr-ks">' + K(toFa(Math.round(P.p || 0)) + '٪', 'پیشرفت کل (' + esc(P.src || '') + ')')
        + (C ? K(esc(arToman(C.pays.get(mon) || 0)), 'پرداخت این ماه (تومان)') + K(esc(arToman(C.unpaid)), 'بدهی صورت وضعیت‌ها (تومان)') + K(esc(arToman(C.paid)), 'پرداخت تا کنون (تومان)') : '') + '</div>';
      wkExtra += '<h2>ایمنی و کیفیت</h2><div class="wkr-ks">' + K(toFa(hw.length) + (hh ? ' <em>(' + toFa(hh) + ' شدید)</em>' : ''), 'رخداد ایمنی این هفته') + K(toFa(pt), 'مجوز کار فعال') + (ncr != null ? K(toFa(ncr), 'عدم انطباق باز') : '') + '</div>';
      const shots = []; (fxC.get(FX_PIN) || []).forEach(p => (p.o.sh || []).forEach(s => { if(s.ph && inW(s.d)) shots.push({ph: s.ph, d: s.d, f: p.o.f, n: p.o.n}); }));
      shots.sort((a, b) => String(b.d).localeCompare(String(a.d)));
      const S = shots.slice(0, 6); fxImg.full = true; const U = await Promise.all(S.map(x => fxImg(x.ph).catch(() => ''))); fxImg.full = false;
      const ok = S.map((x, i) => Object.assign(x, {u: U[i]})).filter(x => x.u);
      if(ok.length) wkExtra += '<h2>عکس‌های پیشرفت این هفته</h2><div class="wkr-ph">' + ok.map(x => '<figure><img src="' + esc(x.u) + '" alt=""><figcaption>' + esc([x.f ? floorLabel(x.f) : '', x.n, toFa(x.d)].filter(Boolean).join(' · ')) + '</figcaption></figure>').join('') + '</div>';
    }catch(e){}
    const html = '<section class="wkr"><header class="wkr-h"><div><small>گزارش هفتگی پروژه</small><h1>' + esc(pj.name || 'پروژه') + '</h1><p>از ' + esc(toFa(D[0])) + ' تا ' + esc(toFa(D[D.length - 1])) + '</p></div>'
      + '<div class="wkr-by"><span>تهیه: ' + esc(activeUserName() || '') + '</span><span>تاریخ: ' + esc(toFa(t0)) + '</span></div></header>'
      + '<div class="wkr-ks">' + K(toFa(act ? Math.round(tot / act) : 0), 'میانگین نفرات روزانه') + K(toFa(ctr.size), 'پیمانکار فعال') + K(toFa(iss.length), 'مانع ثبت‌شده') + K(toFa(docs.reduce((t, x) => t + x.n, 0)), 'سند در این هفته')
      + (tk ? K(toFa(tk.open) + (tk.late ? ' <em>(' + toFa(tk.late) + ' دیر)</em>' : ''), 'فعالیت باز') : '') + '</div>'
      + '<h2>نیروی کارگاه</h2><div class="wkr-bars">' + D.map(d => { const o = dayN.get(d); return '<div class="wkr-b"><i style="height:' + Math.max(o.n ? 6 : 2, Math.round(o.n / mx * 100)) + '%"></i><b>' + toFa(o.n) + '</b><span>' + esc(dn(d)) + '</span><small>' + esc(toFa(d).slice(5)) + '</small></div>'; }).join('') + '</div>'
      + (ctr.size ? '<h2>پیمانکاران این هفته</h2><table class="wkr-t"><thead><tr><th>پیمانکار</th><th>نفر-روز</th></tr></thead><tbody>' + Array.from(ctr.entries()).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([c, n]) => '<tr><td>' + esc(c) + '</td><td>' + toFa(n) + '</td></tr>').join('') + '</tbody></table>' : '')
      + '<h2>اسناد و مالی</h2><table class="wkr-t"><thead><tr><th>نوع</th><th>این هفته</th></tr></thead><tbody>' + docs.map(x => '<tr><td>' + esc(x.t) + '</td><td>' + toFa(x.n) + '</td></tr>').join('')
      + '<tr class="sum"><td>صورت وضعیت ارسالی این هفته</td><td>' + esc(arToman(stAmt)) + ' تومان</td></tr><tr class="sum"><td>مانده مطالبات پیمانکاران</td><td>' + esc(arToman(stDue)) + ' تومان</td></tr></tbody></table>'
      + wkExtra
      + '<h2>موانع هفته</h2>' + (iss.length ? '<table class="wkr-t"><thead><tr><th>تاریخ</th><th>شرح</th><th>محل</th></tr></thead><tbody>' + iss.slice(0, 25).map(x => '<tr><td>' + esc(toFa(x.d)) + '</td><td>' + esc(x.t) + '</td><td>' + esc(x.z) + '</td></tr>').join('') + '</tbody></table>' : '<p class="wkr-e">در این هفته مانعی ثبت نشده است.</p>')
      + '<footer class="wkr-f">این گزارش خودکار از سامانهٔ پروژه تهیه شده است.</footer></section>';
    let m = document.getElementById('wkrM'); if(m) m.remove();
    m = document.createElement('div'); m.id = 'wkrM'; m.className = 'modal-bg';
    m.innerHTML = '<div class="modal wkr-m"><div class="wkr-bar"><b>گزارش هفتگی</b><span>پیش‌نمایش؛ برای فرستادن به کارفرما چاپ یا PDF بگیرید</span><button type="button" class="xlh-b pri" data-wkrp="1">چاپ / PDF</button><button type="button" class="ico-btn" data-wkrx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div><div class="wkr-body">' + html + '</div></div>';
    document.body.appendChild(m);
    m.addEventListener('click', e => { if(e.target === m || e.target.closest('[data-wkrx]')){ m.remove(); return; }
      if(e.target.closest('[data-wkrp]')) prPrint(html, 'گزارش هفتگی - ' + (pj.name || '') + ' - ' + toFa(t0)); });
  }
  window.wkReport = wkReport;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-wkrep]'); if(!b) return; e.preventDefault(); e.stopPropagation(); b.disabled = true; wkReport().catch(er => showDialog('err', 'گزارش ساخته نشد', friendlyErr(er))).finally(() => { b.disabled = false; }); }, true);
