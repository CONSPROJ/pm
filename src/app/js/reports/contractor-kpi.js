  /* ====== عملکرد پیمانکاران (۳۰ روز اخیر) ======
     از داده‌های ثبت‌شده: حضور ۳۰، سر موعد بودن کارها ۳۰، کیفیت ۲۰ (قبولی بازرسی و NCR)، ایمنی ۱۰، موانع ۱۰. حساب: lib/forecast (kpiScore).
     صفحه‌اش یکی از دفترهاست (REGS.kpi)؛ همین حساب نمرهٔ پیشنهادی «ارزیابی پیمانکاران» را هم می‌سازد. */
  const KPI_T = {att: 'حضور در کارگاه', ont: 'کارها سر موعد', q: 'کیفیت', s: 'ایمنی', blk: 'بی‌مانع بودن'};
  let kpiC = {n: 1, L: []};
  const kpiRec = d => { const n = d ? daysSince(d) : null; return n != null && n <= 30; };
  /* بازرسی، NCR و ایمنی یک پیمانکار در ۳۰ روز اخیر */
  function kpiQs(name){ const I = window.modIsOff('qc') ? [] : qc.irs.filter(r => r.insp && r.st !== QC_ST.cancel && qcSame(r.ctr, name) && kpiRec(r.insp.d)), H = hseState.list.filter(r => qcSame(r.ctr, name) && kpiRec(r.date));
    return {insp: I.length, pass: I.filter(r => r.st === QC_ST.ok).length + I.filter(r => r.st === QC_ST.cond).length * .5, ncr: qc.ncrs.filter(n => n.st !== 'بسته' && qcSame(n.ctr, name)).length, hse: hseState.t && !window.modIsOff('hse') ? H.length : null, sev: H.filter(r => r.sev === 'high').length}; }
  async function kpiLoad(){
    let R = {dates: [], rows: []}; try{ R = await fetchRange(todayShamsi(), 'month'); }catch(e){}
    const days = new Set(), M = new Map(), g = c => { if(!M.has(c)) M.set(c, {c, d: new Set(), md: 0, late: 0, open: 0, blk: 0}); return M.get(c); };
    (R.rows || []).forEach(r => { const c = String(pick(r,F.contractor) || '').trim(); if(!c || isAmani(c)) return; const d = normDate(pick(r,F.date) || ''); if(!d) return; days.add(d); const o = g(c); o.d.add(d); o.md += (num(pick(r,F.ostad)) || 0) + (num(pick(r,F.shagerd)) || 0); });
    const now = new Date(); now.setHours(0,0,0,0);
    try{ (tasksAll || []).filter(r => r && !r.__adm && !r.__admKind).forEach(r => { const c = String(pick(r,T.side) || '').trim(); if(!c || !M.has(c)) return; if(taskStatus(r).cls === 'done') return; const o = M.get(c); o.open++; const d = taskDue(r); if(d && d < now) o.late++; }); }catch(e){}
    try{ if(typeof tbCache !== 'undefined' && tbCache && tbCache.items) tbCache.items.forEach(list => list.forEach(it => { if(!it.open || !it.ctr) return; const c = Array.from(M.keys()).find(k => sameEntity(k, it.ctr)); if(c) M.get(c).blk++; })); }catch(e){}
    const N = Math.max(1, days.size); await Promise.all([qcLoad(), hseLoad(), fxList(REGS.vnd.kind)].map(p => Promise.resolve(p).catch(() => null)));
    kpiC = {n: N, L: Array.from(M.values()).map(o => { Object.assign(o, kpiQs(o.c)); return Object.assign(o, {att: o.d.size / N, ont: o.open ? 1 - o.late / o.open : 1}, kpiScore(Object.assign({}, o, {days: o.d.size, n: N}))); }).sort((a, b) => b.sc - a.sc)}; return kpiC;
  }
  /* نمرهٔ پیشنهادی فرم «ارزیابی پیمانکاران» از همان داده‌ها */
  function kpiHint(name){ const k = kpiC.L.find(o => qcSame(o.c, name)), q = kpiQs(name);
    return scoreHint(Object.assign(q, {att: k ? k.att : null, ont: k && k.open ? k.ont : null, hse: q.hse == null || !(k || q.hse) ? null : q.hse})); }
  /* هر بخش با عدد خودش؛ همین متن دلیل پایین آمدن امتیاز هم هست */
  const kpiTx = {att: o => toFa(o.dn) + ' از ' + toFa(kpiC.n) + ' روز کاری', ont: o => o.open ? (o.late ? toFa(o.late) + ' کار عقب از ' + toFa(o.open) + ' کار باز' : 'هر ' + toFa(o.open) + ' کار باز سر موعد') : 'کار بازی ندارد',
    q: o => [o.insp ? toFa(rgPct(o.pass, o.insp)) + '٪ قبولی در ' + toFa(o.insp) + ' بازرسی' : '', o.ncr ? toFa(o.ncr) + ' NCR باز' : ''].filter(Boolean).join('، ') || 'بازرسی ثبت نشده', s: o => o.hse ? toFa(o.hse) + ' مورد ایمنی' + (o.sev ? '، ' + toFa(o.sev) + ' شدید' : '') : o.hse == null ? 'ثبت نمی‌شود' : 'بدون مورد', blk: o => o.blk ? toFa(o.blk) + ' مانع باز' : 'بدون مانع باز'};
  const kpiTone = v => v >= 75 ? 'ok' : v >= 55 ? 'warn' : 'bad';
  const kpiRows = () => kpiC.L.map(o => { const A = rgL('vnd').filter(v => qcSame(v.item, o.c)); return {id: 'K:' + o.c, o: Object.assign({}, o, {item: o.c, dn: o.d.size, st: 'ok', ev: A.length ? (A.reduce((t, v) => t + regAvg(v), 0) / A.length).toFixed(1) : ''})}; });
  /* دو چیزی که بیشترین امتیاز را گرفته‌اند */
  const kpiWhy = o => o.P.filter(p => p.v != null && p.v < .8).sort((a, b) => b.w * (1 - b.v) - a.w * (1 - a.v)).slice(0, 2).map(p => kpiTx[p.k](o));
  /* هر بخش میان همهٔ پیمانکارها چقدر خوب است؛ ضعیف‌ترین بخش کارگاه از همین‌جا پیداست */
  const kpiAvg = L => Object.keys(KPI_T).map(k => { const V = L.map(o => o.P.find(p => p.k === k).v).filter(v => v != null), n = V.length ? Math.round(V.reduce((a, b) => a + b, 0) / V.length * 100) : null; return {t: KPI_T[k], n: n || 0, v: n == null ? 'بی‌داده' : toFa(n) + '٪', c: n != null && n < 55 ? 'bad' : ''}; });
  const kpiBody = o => '<div class="rv-bs kp">' + o.P.map(p => '<div class="rv-b"><span>' + KPI_T[p.k] + '</span><i>' + (p.v == null ? '' : '<u class="' + (p.v < .55 ? 'bad' : '') + '" style="width:' + Math.max(1, p.v * 100).toFixed(0) + '%"></u>') + '</i><b>' + esc(kpiTx[p.k](o)) + '</b></div>').join('') + '</div><p class="rv-hd">امتیاز از ۱۰۰: حضور ۳۰، موعد ۳۰، کیفیت ۲۰، ایمنی ۱۰، موانع ۱۰. بخشی که داده ندارد حساب نمی‌شود.</p>';
  const kpiLinks = x => '<button type="button" class="mini go" data-kpictr="' + esc(x.o.item) + '">پروندهٔ پیمانکار</button>' + (regCan('reg.vnd') && !window.modIsOff('vnd') ? '<button type="button" class="mini" data-kpiev="' + esc(x.o.item) + '">ثبت ارزیابی</button>' : '');
  document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('[data-kpictr], [data-kpiev]'); if(!t) return; e.preventDefault(); const m = document.getElementById('regM'); if(m) m.remove();
    if(t.dataset.kpictr){ openContractorProfile(t.dataset.kpictr); return; } await regOpen('vnd'); const o = Object.assign(rgBlank('vnd'), {item: t.dataset.kpiev, tp: 'پیمانکار'}), v = REGS.vnd.fill('item', o); RG.draft = Object.assign(o, v); regPaint(); });
