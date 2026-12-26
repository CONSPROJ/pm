  /* ====== بودجه و جریان نقدی ======
     بودجه (خطوط بودجه و پیش‌بینی ماهانه) در یک رکورد «بودجه پروژه»؛ تعهد از
     قراردادها و تغییرات تأییدشده، پرداخت از صورت وضعیت‌ها و قسط‌هایشان. */
  const BUD_KIND = 'بودجه پروژه';
  const bud = {t: 0, doc: null, id: '', edit: false};
  const budCan = () => { try{ return canAny('bud.manage'); }catch(e){ return false; } };
  async function budLoad(force){
    if(!force && bud.t && Date.now() - bud.t < 30000) return bud;
    try{ const A = await ndLoadKinds([BUD_KIND]); const last = A[A.length - 1]; bud.doc = last ? {lines: last.lines || [], fc: last.fc || {}, total: last.total || 0, moved: last.moved || ''} : {lines: [], fc: {}, total: 0}; bud.id = last ? last.id : ''; bud.t = Date.now(); }catch(e){ bud.doc = bud.doc || {lines: [], fc: {}}; }
    return bud;
  }
  /* ---- یک منبع بودجه: «کد هزینه» (cc، تومان). گزارش جریان نقدی، دفتر کدها و گزارش هزینه همه از ccEff می‌خوانند.
     تعهد و واقعیِ دستی مقدم است؛ خالی باشد از قرارداد، تغییرات و پرداخت‌های طرف همان کد می‌آید (lib/cost). */
  const ccLoad = async () => { try{ if(!(adminAll || []).length) await deckPrime(); }catch(e){} try{ await coLoad(); }catch(e){} };
  let ccC = {t: 0, L: null, A: null, V: []};
  function ccEff(){
    const L = fxC.get(REGS.cc.kind) || [], now = Date.now(); if(ccC.L === L && ccC.A === adminAll && now - ccC.t < 1500) return ccC.V;
    let by = {}; try{ if(can('rep.cf') || can('bud.manage')){ const D = cfData(), tm = M => new Map(Array.from(M, ([k, v]) => [k, Math.round(v / 10)])); by = {com: tm(D.comBy), act: tm(D.paidBy)}; } }catch(e){}
    const v = costRows(L.map(x => x.o), by, qcSame); ccC = {t: now, L, A: adminAll, V: L.map((x, i) => ({id: x.id, o: x.o, v: v[i]}))}; return ccC.V;
  }
  const ccVal = o => (ccEff().find(x => x.o === o) || {v: {bud: moneyNum(o.bud), com: moneyNum(o.com), act: moneyNum(o.act)}}).v;
  const ccPh = (o, k) => { const x = ccEff().find(y => y.o === o || y.id === o.__id); return x && x.v[k + 'A'] ? 'خودکار: ' + fmtMoney(x.v[k]) : o.ctr ? '' : 'با انتخاب پیمانکار خودکار می‌آید'; };
  /* خطوط بودجهٔ قدیمی (سند «بودجه پروژه»، ریال) یک بار به کد هزینه می‌روند؛ خود خط‌ها در سند می‌مانند */
  async function budMove(){
    await budLoad(true); await fxList(REGS.cc.kind, true); const B = bud.doc, L = B.moved ? [] : B.lines.filter(l => l.n || l.amt); let n = (fxC.get(REGS.cc.kind) || []).length, done = 0;
    for(const l of L){ const had = (fxC.get(REGS.cc.kind) || []).some(x => matKey(x.o.item) === matKey(l.n) && x.o.src === 'bud'); if(had) continue;
      const code = 'B-' + String(++n).padStart(2, '0'); await fxPut(REGS.cc.kind, fxId(), {code, no: code, item: l.n || l.ctr || code, grp: 'سایر', bud: String(Math.round((+l.amt || 0) / 10)), ctr: l.ctr || '', src: 'bud', st: 'act', by: fxMe(), at: new Date().toISOString(), log: [{st: 'act', d: todayShamsi(), by: fxMe(), n: 'از خطوط بودجه'}]}); done++; }
    B.moved = todayShamsi(); await budSave(); return done;
  }
  async function budSave(){ const B = bud.doc, o = {lines: B.lines, fc: B.fc, total: B.lines.reduce((a, l) => a + (l.amt || 0), 0), moved: B.moved || '', by: activeUserName(), d: todayShamsi()};
    if(bud.id) await whPatch(bud.id, o); else bud.id = await ndPost(ndRow(BUD_KIND, 'BUDGET', o)); bud.t = 0; }
  const faMonAdd = (ym, n) => { let [y, m] = ym.split('/').map(Number); m += n; while(m > 12){ m -= 12; y++; } while(m < 1){ m += 12; y--; } return y + '/' + String(m).padStart(2, '0'); };
  const FA_MON = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
  const faMonName = ym => { const [y, m] = ym.split('/').map(Number); return (FA_MON[m - 1] || '') + ' ' + toFa(String(y).slice(2)); };
  function cfData(){
    const st = stLive((adminAll || []).filter(x => x.kind === 'statement').map(x => x.row));
    const ct = (adminAll || []).filter(x => x.kind === 'contract').map(x => x.row);
    const pays = new Map(); let paid = 0, unpaid = 0;
    st.forEach(r => {
      const L = payLogOf(r), p = paidOf(r); paid += p;
      if(L.length) L.forEach(e => { const k = toEn(normDate(e.date) || '').slice(0, 7); if(k) pays.set(k, (pays.get(k) || 0) + moneyNum(e.amount)); });
      else if(p > 0){ const d = toEn(normDate(payLastDate(r)) || normDate(faDateOf(pick(r,AD.date))) || '').slice(0, 7); if(d) pays.set(d, (pays.get(d) || 0) + p); }
      if(!isPaid(r)) unpaid += Math.max(0, moneyNum(pick(r,AD.sAmount)) - p);
    });
    const contracts = ct.reduce((a, r) => a + moneyNum(pick(r,AD.cAmount)), 0);
    let coSum = 0; try{ coSum = co.list.filter(x => x.t !== 'ec' && coOk(x)).reduce((a, x) => a + coAmt(x), 0); }catch(e){}
    const paidBy = new Map(); st.forEach(r => { const p0 = String(pick(r,AD.sParty) || '').trim(); if(p0) paidBy.set(p0, (paidBy.get(p0) || 0) + paidOf(r)); });
    const comBy = new Map(), addC = (k, v) => { k = String(k || '').trim(); if(k && v) comBy.set(k, (comBy.get(k) || 0) + v); }; ct.forEach(r => addC(pick(r,AD.cParty), moneyNum(pick(r,AD.cAmount)))); try{ co.list.forEach(x => { if(x.t !== 'ec' && coOk(x)) addC(x.ctr, coAmt(x)); }); }catch(e){}
    return {pays, paid, unpaid, contracts, coSum, committed: contracts + coSum, paidBy, comBy};
  }
  function cfSvg(M){
    const W = 640, H = 220, pl = 46, pr = 10, pt = 14, pb = 34, n = M.length;
    const mx = Math.max(1, ...M.map(m => Math.max(m.a, m.f))), cum = []; let c = 0; M.forEach(m => { c += m.a + m.f; cum.push(c); });
    const mxC = Math.max(1, c), bw = (W - pl - pr) / n;
    const y = v => pt + (H - pt - pb) * (1 - v / mx), yc = v => pt + (H - pt - pb) * (1 - v / mxC);
    let g = '';
    for(let i = 0; i <= 4; i++){ const v = mx * i / 4, yy = y(v); g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" class="cf-g"/><text x="' + (pl - 6) + '" y="' + (yy + 3) + '" class="cf-yl">' + esc(arToman(v)) + '</text>'; }
    M.forEach((m, i) => { const x = pl + i * bw + bw * .18, w = bw * .64;
      if(m.a) g += '<rect x="' + x + '" y="' + y(m.a) + '" width="' + w + '" height="' + (H - pb - y(m.a)) + '" rx="3" class="cf-a"><title>' + esc(faMonName(m.k) + ' — پرداخت ' + tmn(m.a)) + '</title></rect>';
      if(m.f) g += '<rect x="' + x + '" y="' + y(m.f) + '" width="' + w + '" height="' + (H - pb - y(m.f)) + '" rx="3" class="cf-f"><title>' + esc(faMonName(m.k) + ' — پیش‌بینی ' + tmn(m.f)) + '</title></rect>';
      if(n < 11 || m.now || (i - M.findIndex(z => z.now)) % 3 === 0) g += '<text x="' + (x + w / 2) + '" y="' + (H - pb + 15) + '" class="cf-xl' + (m.now ? ' now' : '') + '">' + esc(faMonName(m.k)) + '</text>'; });
    g += '<polyline class="cf-c" points="' + cum.map((v, i) => (pl + i * bw + bw / 2) + ',' + yc(v)).join(' ') + '"/>';
    return '<div class="cf-ch"><svg viewBox="0 0 ' + W + ' ' + H + '" dir="ltr" preserveAspectRatio="xMidYMid meet">' + g + '</svg><div class="cf-lg"><span><i class="a"></i>پرداخت واقعی</span><span><i class="f"></i>پیش‌بینی</span><span><i class="c"></i>تجمعی</span></div></div>';
  }
  async function cfReportHtml(){
    try{ if(!(adminAll || []).length) await deckPrime(); }catch(e){}
    await Promise.all([budLoad(true), coLoad().catch(() => null), fxList(REGS.cc.kind, true).catch(() => [])]);
    const D = cfData(), B = bud.doc || {lines: [], fc: {}}, CC = ccEff().filter(x => x.o.st !== 'closed' || x.v.act), old = B.moved ? [] : B.lines, ccOk = regCan('reg.cc') && !window.modIsOff('cc');
    const lineT = old.reduce((a, l) => a + (+l.amt || 0), 0) || (B.moved ? 0 : B.total || 0), bTot = CC.length ? CC.reduce((a, x) => a + x.v.bud * 10, 0) : lineT;
    const now = toEn(todayShamsi()).slice(0, 7);
    /* ۱۲ ماه گذشته + ۶ ماه آینده؛ پیش‌بینی: عدد دستی، وگرنه بدهی صورت وضعیت‌ها در ماه آینده و باقی تعهد پخش در ۶ ماه */
    const restCommit = Math.max(0, D.committed - D.paid - D.unpaid);
    const M = [];
    for(let i = -11; i <= 6; i++){ const k = faMonAdd(now, i); const auto = i < 1 ? 0 : (i === 1 ? D.unpaid : 0) + restCommit / 6;
      M.push({k, a: i <= 0 ? (D.pays.get(k) || 0) : 0, f: i >= 1 ? (B.fc[k] != null && B.fc[k] !== '' ? +B.fc[k] : Math.round(auto)) : 0, now: i === 0, fut: i >= 1}); }
    const first = M.findIndex(m => m.a || m.f); const MM = first > 0 ? M.slice(Math.min(first, 6)) : M;
    const use = bTot ? Math.round(100 * D.committed / bTot) : null;
    const next3 = M.filter(m => m.fut).slice(0, 3).reduce((a, m) => a + m.f, 0);
    return '<div class="pc"><div class="pc-head"><div><b>بودجه و جریان نقدی</b><small>مبالغ به تومان · از قراردادها، صورت وضعیت‌ها، پرداخت‌ها و تغییرات</small></div>' + (budCan() ? '<button type="button" class="mini" data-budedit="1">ویرایش بودجه و پیش‌بینی</button>' : '') + '</div>'
      + sumBar([[bTot ? arToman(bTot) : '—', 'بودجهٔ کل', bTot ? '' : 'هنوز تعیین نشده'], [arToman(D.committed), 'تعهد (قرارداد + تغییرات)', use == null ? '' : toFa(use) + '٪ بودجه', use != null && use > 100 ? 'bad' : use > 90 ? 'warn' : ''], [arToman(D.paid), 'پرداخت‌شده', bTot ? toFa(Math.round(100 * D.paid / bTot)) + '٪ بودجه' : ''], [arToman(D.unpaid), 'بدهی صورت وضعیت‌ها', 'پرداخت‌نشده', D.unpaid ? 'warn' : 'ok'], [arToman(next3), 'نیاز نقدی ۳ ماه آینده', 'پیش‌بینی'], [bTot ? arToman(bTot - D.committed) : '—', 'باقی‌ماندهٔ بودجه', bTot && bTot < D.committed ? 'کسری' : '', bTot && bTot < D.committed ? 'bad' : 'ok']], {fig: 1})
      + (bud.edit ? cfEditHtml(M, !CC.length && !ccOk) : '')
      + (old.length && ccOk ? '<div class="wh-low info"><span><b>' + toFa(old.length) + ' خط بودجه هنوز کد هزینه نشده</b><small>با انتقال، بودجه فقط یک جا نگه داشته می‌شود</small></span><button type="button" class="dz-b pri" data-budmove="1">انتقال به کد هزینه</button></div>' : '')
      + '<section class="pc-sec"><h4>جریان نقدی ماهانه</h4>' + cfSvg(MM) + '</section>'
      + (CC.length ? '<section class="pc-sec"><h4>کدهای هزینه' + (ccOk ? ' <button type="button" class="mini" data-rropen="cc" style="float:left">باز کردن</button>' : '') + '</h4>'
          + rrTbl(['کد', 'بودجه', 'تعهد', 'پرداخت‌شده', 'مصرف'], CC.map(({o, v}) => { const u = v.bud ? Math.round(100 * v.act / v.bud) : null;
              return ['<b>' + esc(o.item || '') + '</b><small>' + esc([toFa(o.code || ''), o.ctr].filter(Boolean).join(' · ')) + '</small>', esc(arToman(v.bud * 10)), v.com ? esc(arToman(v.com * 10)) : '—', v.act ? esc(arToman(v.act * 10)) : '—', u == null ? '—' : '<span class="cf-u"><i style="width:' + Math.min(100, u) + '%"></i></span><b class="' + (u > 100 ? 'bad' : u > 85 ? 'warn' : '') + '">' + toFa(u) + '٪</b>']; })) + '</section>'
        : old.length ? '<section class="pc-sec"><h4>خطوط بودجه</h4><div class="pc-tw"><table class="pc-t"><thead><tr><th>خط</th><th>بودجه</th><th>پرداخت‌شده</th><th>مصرف</th></tr></thead><tbody>'
          + old.map(l => { let p = 0; if(l.ctr) D.paidBy.forEach((v, k) => { if(qcSame(k, l.ctr)) p += v; }); const u = +l.amt ? Math.round(100 * p / +l.amt) : null;
              return '<tr><td><b>' + esc(l.n || '') + '</b>' + (l.ctr ? '<small>' + esc(l.ctr) + '</small>' : '') + '</td><td>' + esc(arToman(+l.amt || 0)) + '</td><td>' + (l.ctr ? esc(arToman(p)) : '—') + '</td><td class="' + (u > 100 ? 'bad' : u > 85 ? 'warn' : '') + '">' + (u == null || !l.ctr ? '—' : '<span class="cf-u"><i style="width:' + Math.min(100, u) + '%"></i></span>' + toFa(u) + '٪') + '</td></tr>'; }).join('')
          + '</tbody></table></div></section>' : (ccOk ? '<div class="pc-none">بودجهٔ هر بخش را در «کدهای هزینه» بنویسید تا مصرف آن این‌جا دیده شود.<br><button type="button" class="mini go" data-rropen="cc" style="margin-top:10px">کدهای هزینه</button></div>' : budCan() ? '<div class="pc-none">با «ویرایش بودجه و پیش‌بینی» خطوط بودجه را بنویسید تا مصرف هر خط دیده شود.</div>' : ''))
      + '</div>';
  }
  function cfEditHtml(M, lines){
    const B = bud.doc;
    return '<section class="pc-sec cf-ed">' + (!lines ? '' : '<h4>ویرایش بودجه</h4><div class="cf-lines">' + (B.lines.length ? B.lines : [{}]).map((l, i) => '<div class="cf-l" data-cfl="' + i + '"><input type="text" class="cf-n" value="' + esc(l.n || '') + '" placeholder="خط بودجه (مثلاً سازه)"><input type="text" class="cf-c2" data-list="contractorList" autocomplete="off" value="' + esc(l.ctr || '') + '" placeholder="پیمانکار مربوط (اختیاری)"><input type="text" class="cf-a2 money-in" inputmode="numeric" value="' + esc(l.amt ? toFa(Number(l.amt).toLocaleString('en-US')) : '') + '" placeholder="مبلغ (ریال)"><button type="button" class="wh-x" data-cflrm="' + i + '">' + WH_I.x + '</button></div>').join('')
      + '<button type="button" class="prf-add" data-cfladd="1">' + WH_I.plus + 'خط دیگر</button></div>')
      + '<h4>پیش‌بینی پرداخت ماه‌های آینده <small>خالی = برآورد خودکار</small></h4><div class="cf-fc">' + M.filter(m => m.fut).map(m => '<label><u>' + esc(faMonName(m.k)) + '</u><input type="text" class="money-in" inputmode="numeric" data-cffc="' + esc(m.k) + '" value="' + esc(B.fc[m.k] != null && B.fc[m.k] !== '' ? toFa(Number(B.fc[m.k]).toLocaleString('en-US')) : '') + '" placeholder="' + esc(toFa(Math.round(m.f).toLocaleString('en-US'))) + '"></label>').join('') + '</div>'
      + '<div class="wh-foot"><button type="button" class="mini" data-budedit="0">انصراف</button><button type="button" class="send rf-go" data-budsave="1">ذخیرهٔ بودجه</button></div></section>';
  }
  function cfReadEdit(box){
    const B = bud.doc;
    if(box.querySelector('.cf-lines')) B.lines = Array.from(box.querySelectorAll('.cf-l')).map(r => ({n: r.querySelector('.cf-n').value.trim(), ctr: r.querySelector('.cf-c2').value.trim(), amt: rialIn(r.querySelector('.cf-a2').value)})).filter(l => l.n || l.amt);
    box.querySelectorAll('[data-cffc]').forEach(i => { const v = i.value.trim(); if(v) B.fc[i.dataset.cffc] = rialIn(v); else delete B.fc[i.dataset.cffc]; });
  }
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    const be = t.closest('[data-budedit]'), host = t.closest('.pc');
    const repaint = async () => {  if(host && host.parentElement){ const p = host.parentElement; p.innerHTML = await cfReportHtml(); } };
    if(be){ bud.edit = be.dataset.budedit === '1'; await repaint(); return; }
    if(t.closest('[data-budmove]')){ t.closest('[data-budmove]').disabled = true; try{ const n = await budMove(); await repaint(); try{ shrToast(toFa(n) + ' کد هزینه ساخته شد'); }catch(err){} }catch(err){ showDialog('err', 'منتقل نشد', friendlyErr(err)); await repaint(); } return; }
    const box = t.closest('.cf-ed'); if(!box) return;
    if(t.closest('[data-cfladd]')){ cfReadEdit(box); bud.doc.lines.push({}); await repaint(); return; }
    const rm = t.closest('[data-cflrm]'); if(rm){ cfReadEdit(box); bud.doc.lines.splice(+rm.dataset.cflrm, 1); await repaint(); return; }
    if(t.closest('[data-budsave]')){
      cfReadEdit(box);
      try{ await budSave();
        bud.edit = false; await repaint(); try{ shrToast('بودجه ذخیره شد'); }catch(err){} }
      catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
    }
  });

