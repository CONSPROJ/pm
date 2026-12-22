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
      if(e.target.closest('[data-wkrp]')){ const area = document.getElementById('printArea'); if(!area) return; area.innerHTML = html; const old = document.title; document.title = 'گزارش هفتگی - ' + (pj.name || '') + ' - ' + toFa(t0).replace(/\//g, '-');
        window.addEventListener('afterprint', () => { document.title = old; area.innerHTML = ''; }, {once: true}); window.print(); } });
  }
  window.wkReport = wkReport;
  /* ====== جلسهٔ هماهنگی هفتگی: دستور جلسهٔ خودکار ======
     از داده‌های همین صفحه: موانع باز، فعالیت‌های دیر یا با موعد این هفته، مدارک نزد مشاور/کارفرما،
     صورت وضعیت‌های منتظر پرداخت و قراردادهای رو به اتمام. هر بند مسئول دارد؛ چاپ یا ثبت مستقیم صورتجلسه. */
  function mtgAgendaItems(){
    const t0 = todayShamsi(), now = new Date(); now.setHours(0,0,0,0); const S = [];
    const add = (sec, text, owner, meta, w) => S.push({sec, text, owner: owner || '', meta: meta || '', w: w || 0, on: true});
    try{ if(typeof tbCache !== 'undefined' && tbCache && tbCache.items) tbCache.items.forEach(list => list.forEach(it => { if(!it.open) return; const n = daysSince(faDateOf(it.date) || '') || 0; const tr = it.task ? taskById(it.task) : null;
      add('موانع باز', 'رفع مانع: ' + (it.text || '') + (tr ? ' (فعالیت: ' + (pick(tr,T.title) || '') + ')' : ''), it.ctr || (tr ? pick(tr,T.m1) : '') || '', toFa(n) + ' روز باز' + (it.kind ? ' · ' + it.kind : ''), 100 + n); })); }catch(e){}
    try{ (tasksAll || []).filter(r => r && !r.__adm && !r.__admKind).forEach(r => { if(taskStatus(r).cls === 'done') return; const d = taskDue(r); if(!d) return; const dd = Math.round((d - now) / 86400000);
      if(dd < 0) add('فعالیت‌های عقب از موعد', pick(r,T.title) || '', pick(r,T.m1) || '', toFa(-dd) + ' روز گذشته', 80 - dd);
      else if(dd <= 7) add('موعد این هفته', pick(r,T.title) || '', pick(r,T.m1) || '', dd ? toFa(dd) + ' روز مانده' : 'امروز', 60 - dd); }); }catch(e){}
    try{ (adminAll || []).filter(a => a && a.kind === 'design' && a.row).forEach(a => { const h = dsHolderNow(a.row); if(!h || (h.side !== 'cons' && h.side !== 'emp') || !(h.days > 7)) return;
      add('مدارک منتظر مشاور/کارفرما', 'پیگیری مدرک ' + (pick(a.row,AD.dNo) ? toFa(pick(a.row,AD.dNo)) + ' ' : '') + '«' + (pick(a.row,AD.dTitle) || '') + '»', h.txt || '', toFa(h.days) + ' روز نزد ' + (h.side === 'emp' ? 'کارفرما' : 'مشاور'), 50 + h.days); }); }catch(e){}
    try{ stLive((adminAll || []).filter(a => a && a.kind === 'statement' && a.row).map(a => a.row)).forEach(r => { const amt = moneyNum(pick(r,AD.sAmount)); if(!amt || paidOf(r) >= amt) return; const d = admSentDate('statement', r); const n = d ? daysSince(d) : null; if(n == null || n < 30) return;
      add('مالی', 'تعیین تکلیف صورت وضعیت ' + (pick(r,AD.sNo) ? toFa(pick(r,AD.sNo)) + ' ' : '') + '«' + (pick(r,AD.sName) || '') + '»', pick(r,AD.sParty) || '', toFa(n) + ' روز · مانده ' + arToman(amt - paidOf(r)) + ' تومان', 40 + Math.min(40, n / 4)); }); }catch(e){}
    try{ (adminAll || []).filter(a => a && a.kind === 'contract' && a.row).forEach(a => { const r = a.row; if(admCancelled(r) || admFinishedCt(r)) return; const E = window.ctrEndState ? window.ctrEndState(r) : null; if(!E || !E.end || E.done) return;
      const left = faDiff(t0, E.end); if(left == null || left > 30) return; add('قراردادها', (left < 0 ? 'تعیین تکلیف قرارداد منقضی ' : 'تمدید یا اتمام قرارداد ') + '«' + (pick(r,AD.cTitle) || '') + '»', pick(r,AD.cParty) || '', left < 0 ? toFa(-left) + ' روز از اتمام گذشته' : toFa(left) + ' روز مانده', 45 + (30 - left)); }); }catch(e){}
    const ORD = ['موانع باز', 'فعالیت‌های عقب از موعد', 'موعد این هفته', 'مدارک منتظر مشاور/کارفرما', 'قراردادها', 'مالی'];
    const G = ORD.map(sec => ({sec, L: S.filter(x => x.sec === sec).sort((a, b) => b.w - a.w).slice(0, 12)})).filter(g => g.L.length);
    return G;
  }
  function mtgOpen(){
    const G = mtgAgendaItems(), t0 = todayShamsi();
    const pj = (function(){ try{ return pjCur(); }catch(e){ return {}; } })();
    const people = Array.from(new Set(G.flatMap(g => g.L.map(x => x.owner)).filter(Boolean))).slice(0, 20);
    let m = document.getElementById('mtgM'); if(m) m.remove();
    m = document.createElement('div'); m.id = 'mtgM'; m.className = 'modal-bg';
    const body = () => '<section class="wkr mtg"><header class="wkr-h"><div><small>دستور جلسهٔ هماهنگی هفتگی</small><h1>' + esc(pj.name || 'پروژه') + '</h1><p>تاریخ جلسه: ' + esc(toFa(t0)) + '</p></div><div class="wkr-by"><span>تهیه: ' + esc(activeUserName() || '') + '</span><span>' + toFa(G.reduce((t, g) => t + g.L.filter(x => x.on).length, 0)) + ' بند</span></div></header>'
      + (people.length ? '<p class="mtg-pp"><b>مدعوین پیشنهادی:</b> ' + people.map(esc).join('، ') + '</p>' : '')
      + (G.length ? G.map((g, gi) => '<h2>' + esc(g.sec) + ' <small>' + toFa(g.L.length) + '</small></h2><table class="wkr-t mtg-t"><thead><tr><th class="c"></th><th>بند</th><th>مسئول</th><th>وضعیت</th></tr></thead><tbody>'
          + g.L.map((x, i) => '<tr class="' + (x.on ? '' : 'off') + '"><td class="c"><input type="checkbox" data-mtgon="' + gi + ':' + i + '"' + (x.on ? ' checked' : '') + '></td><td>' + esc(x.text) + '</td><td>' + esc(x.owner || '—') + '</td><td>' + esc(x.meta) + '</td></tr>').join('') + '</tbody></table>').join('')
        : '<p class="wkr-e">موردی برای دستور جلسه پیدا نشد — مانع باز، کار دیر یا سند منتظری نیست.</p>')
      + '<footer class="wkr-f">دستور جلسه خودکار از سامانهٔ پروژه · بندهای تیک‌خورده در صورتجلسه ثبت می‌شوند <label class="mtg-due">موعد اقدام <small>(اختیاری)</small> <input type="text" class="date-in" data-mtgdue placeholder="بدون موعد" autocomplete="off"></label></footer></section>';
    m.innerHTML = '<div class="modal wkr-m"><div class="wkr-bar"><b>جلسهٔ هماهنگی هفتگی</b><span>بندها را تیک بزنید/بردارید؛ چاپ کنید یا مستقیم صورتجلسه ثبت شود</span><button type="button" class="xlh-b" data-mtgp="1">چاپ</button><button type="button" class="xlh-b pri" data-mtgsave="1">ثبت صورتجلسه</button><button type="button" class="ico-btn" data-mtgx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div><div class="wkr-body">' + body() + '</div></div>';
    document.body.appendChild(m);
    m.addEventListener('change', e => { const c = e.target.closest('[data-mtgon]'); if(!c) return; const [gi, i] = c.dataset.mtgon.split(':').map(Number); G[gi].L[i].on = c.checked; c.closest('tr').classList.toggle('off', !c.checked); });
    m.addEventListener('click', async e => { if(e.target === m || e.target.closest('[data-mtgx]')){ m.remove(); return; }
      if(e.target.closest('[data-mtgp]')){ const area = document.getElementById('printArea'); area.innerHTML = body().replace(/<td class="c">[\s\S]*?<\/td>|<th class="c"><\/th>/g, '').replace(/<tr class="off">[\s\S]*?<\/tr>/g, ''); const old = document.title; document.title = 'دستور جلسه - ' + (pj.name || '') + ' - ' + toFa(t0).replace(/\//g, '-');
        window.addEventListener('afterprint', () => { document.title = old; area.innerHTML = ''; }, {once: true}); window.print(); return; }
      const sv = e.target.closest('[data-mtgsave]'); if(!sv) return;
      /* موعد اقدام پیش‌فرض نیست؛ فقط اگر در پایین دستور جلسه وارد شود */
      const due = (function(){ const i = m.querySelector('[data-mtgdue]'); const v = i ? String(i.value || '').trim() : ''; return v ? (normDate(v) || toEn(v)) : ''; })();
      const items = G.flatMap(g => g.L.filter(x => x.on).map(x => ({text: x.text + (x.meta ? ' (' + x.meta + ')' : ''), owner: x.owner || activeUserName(), follower: activeUserName(), actionDate: due})));
      if(!items.length){ showDialog('warn', 'بندی انتخاب نشده', 'دست‌کم یک بند را تیک بزنید.'); return; }
      if(!(await askConfirm('ثبت صورتجلسه', toFa(items.length) + ' بند' + (due ? ' با موعد اقدام ' + toFa(due) : ' بدون موعد') + ' در صورتجلسهٔ «جلسهٔ هماهنگی هفتگی» ثبت شود؟ مسئول هر بند پیگیری را می‌بیند.', 'ثبت'))) return;
      sv.disabled = true; sv.textContent = 'در حال ثبت…';
      const me = activeUserName() || '';
      const payload = {type: 'admin', date: t0, project: (document.getElementById('projectName') || {}).value || '', engineer: me,
        minutes: [{subject: 'جلسهٔ هماهنگی هفتگی ' + toFa(t0), meetDate: t0, category: 'اجرایی', owner: me, actionDate: due, items}]};
      const r = await post(payload);
      if(r && r.state !== 'failed'){ m.remove(); try{ clearNetCache(); }catch(er){} try{ shrToast('صورتجلسه با ' + toFa(items.length) + ' بند ثبت شد'); }catch(er){} setTimeout(() => { try{ loadAdmin(); }catch(er){} }, 400); }
      else { sv.disabled = false; sv.textContent = 'ثبت صورتجلسه'; showDialog('warn', 'ثبت نشد', lastServerError || 'اتصال برقرار نشد؛ دوباره تلاش کنید.'); } });
  }
  window.mtgOpen = mtgOpen;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-mtg]'); if(!b) return; e.preventDefault(); e.stopPropagation(); mtgOpen(); }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-wkrep]'); if(!b) return; e.preventDefault(); e.stopPropagation(); b.disabled = true; wkReport().catch(er => showDialog('err', 'گزارش ساخته نشد', friendlyErr(er))).finally(() => { b.disabled = false; }); }, true);
