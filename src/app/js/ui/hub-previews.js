  /* ====== پیش‌نمایش‌های صفحه‌های اصلی (js/ui/hub.js): برگه‌ای کوچک از دادهٔ واقعی هر بخش ======
     هر تابع {t عنوان، m گوشهٔ چپ، h بدنه، at کار کلیک، c کلاس} می‌دهد یا null. هر کدام اول اجازه را می‌سنجد؛
     hupAny اولین پیش‌نمایشی را می‌گیرد که داده دارد و اگر هیچ‌کدام نداشت، خود بخش‌ها و کارشان معرفی می‌شوند. */
  const hupAny = (...F) => { for(const f of F){ const v = hmtSf(f, null); if(v) return v; } return null; };
  const hupRows = L => '<div class="hub-rw">' + L.map(x => '<div' + (x.at ? ' role="button" tabindex="0" class="hub-l0" ' + x.at : '') + '>' + (x.who ? dqlPic(x.who) : '<i style="' + hubHue(x.h || 'slate') + '">' + (x.ic || '') + '</i>') + '<span><b title="' + hubTx(x.t) + '">' + hubTx(x.t) + '</b>' + (x.s ? '<small title="' + hubTx(x.s) + '">' + hubTx(x.s) + '</small>' : '') + '</span>' + (x.r ? '<em class="' + (x.c || '') + '">' + hubTx(x.r) + '</em>' : '') + '</div>').join('') + '</div>';
  /* میله: p درصد پر بودن، c: r کم یا عقب، l کم‌رنگ */
  const hupBars = L => '<div class="hub-br">' + L.map(x => '<div>' + (x.who ? dqlPic(x.who) : '') + '<b title="' + hubTx(x.t) + '">' + hubTx(x.t) + '</b><u><i class="' + (x.c || '') + '" style="width:' + Math.max(x.p > 0 ? 2 : 0, Math.min(100, x.p)).toFixed(1) + '%"></i></u><small>' + hubTx(x.v) + '</small></div>').join('') + '</div>';
  const hupDay = d => { const n = daysSince(d); return n === 0 ? 'امروز' : n === 1 ? 'دیروز' : n > 1 && n < 7 ? toFa(n) + ' روز پیش' : (p => p ? toFa(p[2]) + ' ' + FA_MONTHS[p[1] - 1] : '')(faParts(normDate(d))); };
  /* ---- عکس‌های تازهٔ کارگاه ---- */
  function hupPhoto(){ const L = hmtPics(8); if(!L.length) return null; const x = L[0];
    return {c: 'ph', t: '', h: '<div class="hub-ph" data-fvtitle="عکس‌های کارگاه" data-fvl="' + esc(L.map(y => y.a.full || y.a.url || '').join('\n')) + '">' + L.slice(0, 4).map((y, i) => '<button type="button" data-fv="' + i + '" aria-label="عکس ' + toFa(i + 1) + '">' + wsImgFull(y.a) + (i ? '' : '<span><b>' + hubTx(x.t || 'عکس کارگاه') + '</b><small>' + hubTx([x.fl, x.d ? hupDay(x.d) : ''].filter(Boolean).join('، ')) + '</small></span>') + '</button>').join('') + '</div>'}; }
  /* ---- نفرات کارگاه در روزهای گزارش‌شده ---- */
  const hupDays = () => Object.keys(homeDays || {}).sort().map(d => ({d, st: homeDayStats(homeDays[d])})).filter(x => x.st && x.st.has && x.st.tot);
  function hupMen(){ if(!hmG.site()) return null; const D = hupDays().slice(-12); if(D.length < 4) return null; const mx = Math.max(...D.map(x => x.st.tot)), z = D[D.length - 1];
    return {t: 'نفرات کارگاه', m: toFa(z.st.tot) + ' نفر، ' + hupDay(z.d), h: '<div class="hub-co">' + D.map((x, i) => '<span title="' + hubTx(faDateLong(x.d) + '، ' + x.st.tot + ' نفر') + '"' + (i === D.length - 1 ? ' class="on"' : '') + '><b>' + toFa(x.st.tot) + '</b><i style="height:' + (x.st.tot / mx * 100).toFixed(1) + '%"></i><small>' + toFa((faParts(x.d) || [])[2] || '') + '</small></span>').join('') + '</div>'}; }
  /* آخرین گزارش روزانه: هر پیمانکار چند نفر */
  function hupDaily(){ if(!hmG.site()) return null; const D = hupDays(), z = D[D.length - 1]; if(!z) return null; const C = new Map(); (homeDays[z.d].rows || []).forEach(r => { const c = String(pick(r, F.contractor) || '').trim(), n = num(pick(r, F.ostad)) + num(pick(r, F.shagerd)); if(c && n) C.set(c, (C.get(c) || 0) + n); });
    const L = Array.from(C).sort((a, b) => b[1] - a[1]); return L.length ? {t: 'گزارش ' + (faDateLong(z.d) || z.d), m: toFa(z.st.tot) + ' نفر', h: hupBars(L.slice(0, 6).map(([c, n]) => ({who: c, t: hmbSn(c), p: n / L[0][1] * 100, v: n + ' نفر'})))} : null; }
  function hupTeam(){ const L = hmtTeam(); if(!L.length) return null; const S = {ok: ['گزارش داد', 'ok'], no: ['گزارش نداده', 'h'], lv: ['مرخصی', ''], ex: ['معاف', '']};
    return {t: 'تیم', m: toFa(L.length) + ' نفر', h: hupRows(L.slice(0, 4).map(x => { const r = S[x.rep] || [x.late ? x.late + ' کار عقب' : x.open ? x.open + ' کار باز' : '', x.late ? 'h' : '']; return {who: x.n, t: hmbSn(x.n), s: x.rl || x.side, r: r[0], c: r[1]}; }))}; }
  /* ---- پول ---- */
  function hupDebt(){ if(!hmG.fin() || !hmDashOk()) return null; const M = new Map(); (adminAll || []).forEach(a => { if(a.kind !== 'statement' || !a.row || admCancelled(a.row)) return; const p = String(pick(a.row, AD.sParty) || '').trim(); if(!p || isAmani(p)) return; const amt = moneyNum(pick(a.row, AD.sAmount)) || 0, o = M.get(p) || {p, a: 0, d: 0}; o.a += amt; o.d += Math.min(amt, paidOf(a.row) || 0); M.set(p, o); });
    const L = Array.from(M.values()).filter(o => o.a > o.d).sort((a, b) => (b.a - b.d) - (a.a - a.d)); if(!L.length) return null;
    return {t: 'طلب پیمانکاران', m: arToman(L.reduce((t, o) => t + o.a - o.d, 0)) + ' تومان', h: hupBars(L.slice(0, 6).map(o => ({who: o.p, t: hmbSn(o.p), p: (o.a - o.d) / (L[0].a - L[0].d) * 100, v: arToman(o.a - o.d)})))}; }
  function hupFlow(){ if(!hmG.docs()) return null; const A = (adminAll || []).filter(a => a.kind === 'statement' && a.row && !admCancelled(a.row)); if(!A.length) return null;
    const N = {td: 'در حال تنظیم', i: 'بررسی داخلی', p: 'نزد پیمانکار', c: 'نزد کارفرما', pay: 'منتظر پرداخت'}, C = {}; A.forEach(a => { const s = dqlInfo('statement', a.row).stage; if(N[s]) C[s] = (C[s] || 0) + 1; }); const K = Object.keys(N), mx = Math.max(1, ...K.map(k => C[k] || 0));
    return K.some(k => C[k]) ? {t: 'گردش صورت وضعیت‌ها', m: toFa(K.reduce((t, k) => t + (C[k] || 0), 0)) + ' باز', h: hupBars(K.map(k => ({t: N[k], p: (C[k] || 0) / mx * 100, v: (C[k] || 0) + ' مورد'})))} : null; }
  /* ---- پیشرفت ---- */
  function hupCurve(){ const C = hmtCurve(); return C ? {c: 'cv', t: 'پیشرفت پروژه', m: 'انجام‌شده ' + toFa(Math.round(C.acT)) + '٪، برنامه ' + toFa(Math.round(C.plT)) + '٪', h: pcSvg(C, gtD0(new Date()), innerWidth > 1320 ? 930 : 650, 150)} : null; }
  /* ---- انبار و خرید ---- */
  function hupStock(){ if(!wh.t || !window.wsSee('wh')) return null; const L = wh.items.filter(i => !i.off && i.min > 0).map(i => ({i, n: whStock(i.c)})).filter(x => x.n <= x.i.min * 1.5).sort((a, b) => a.n / a.i.min - b.n / b.i.min); if(!L.length) return null;
    return {t: 'کالای رو به اتمام', m: 'نسبت به حداقل موجودی', h: hupBars(L.slice(0, 6).map(x => ({t: x.i.n, p: x.n / (x.i.min * 1.5) * 100, c: x.n <= x.i.min ? 'r' : '', v: x.n + ' از ' + x.i.min + ' ' + (x.i.u || '')})))}; }
  function hupBuy(){ if(!prcState.t || !window.wsSee('prc')) return null; const L = (prcState.list || []).map(q => ({q, op: (q.items || []).filter(prIsOpen)})).filter(x => x.op.length); if(!L.length) return null;
    return {t: 'خریدهای باز', m: toFa(L.length) + ' درخواست', h: hupRows(L.slice(0, 4).map(({q, op}) => { const d = Math.max(...op.map(i => prAge(q, i))); return {who: q.requester || q.by, t: String(op[0].d || 'درخواست خرید') + (op.length > 1 ? ' و ' + (op.length - 1) + ' قلم دیگر' : ''), s: hmbSn(q.requester || q.by || ''), r: d > 0 ? d + ' روز' : 'امروز', c: op.some(i => prHot(q, i)) ? 'h' : '', at: 'data-hubdoc="prc|' + esc(q.code) + '"'}; }))}; }
  /* ---- کیفیت و ایمنی ---- */
  function hupQc(){ if(!qc.t || !window.wsSee('qc') || !qc.irs.length) return null; const C = {[QC_ST.wait]: 'w', [QC_ST.ok]: 'ok', [QC_ST.rej]: 'h'}, L = qc.irs.slice().sort((a, b) => (b.st === QC_ST.wait) - (a.st === QC_ST.wait) || String(b.at).localeCompare(String(a.at)));
    return {t: 'بازرسی‌ها', m: toFa(qc.irs.length) + ' مورد', h: hupRows(L.slice(0, 4).map(r => ({who: r.ctr || r.by, t: r.act || r.t || r.title || 'بازرسی ' + r.no, s: [r.ctr ? hmbSn(r.ctr) : '', r.fl ? hmtSf(() => floorLabel(r.fl), r.fl) : ''].filter(Boolean).join('، '), r: r.st, c: C[r.st] || ''})))}; }
  function hupHse(){ if(!hseState.t || !window.wsSee('hse') || !hseState.list.length) return null; const L = hseState.list.slice().sort((a, b) => dayKey(b.date) > dayKey(a.date) ? 1 : -1);
    return {t: 'ایمنی', m: toFa(L.length) + ' مورد', h: hupRows(L.slice(0, 4).map(r => ({who: r.ctr || r.aOwn, t: r.desc || r.action || hseTypeT(r.type), s: hseTypeT(r.type), r: hupDay(r.date), c: r.sev === 'high' ? 'h' : '', at: 'data-hubdoc="hse|' + esc(r.code) + '"'})))}; }
  /* ---- دفترهای کارگاه که در همین دسته‌اند و خوانده شده‌اند ---- */
  function hupRegs(ks){ const R = []; ks.forEach(k => { if(REGS[k] && fxC.has(REGS[k].kind) && window.wsSee(k)) regList(k).slice(0, 4).forEach(x => R.push({k, x, o: x.o})); }); if(!R.length) return null;
    return {t: 'تازه‌ترین ثبت‌ها', h: hupRows(R.sort((a, b) => String(b.o.at || '').localeCompare(String(a.o.at || ''))).slice(0, 4).map(({k, o}) => ({ic: secI(k), h: SEC_H[k], t: o.item || o.type || o.u || o.desc || REGS[k].t, s: [REGS[k].t, o.fl ? hmtSf(() => floorLabel(o.fl), o.fl) : ''].filter(Boolean).join('، '), r: hmtSf(() => rgSt1(k, o.st)[1], '')})))}; }
  /* ---- پروژه ---- */
  function hupProj(){ const p = pjCur(); if(!p || !p.name) return null; const d = x => x ? faDateLong(normDate(x)) || x : '', L = [['کارفرما', [].concat(p.employer || []).slice(0, 2).join('، ')], ['مرحله', hmtSf(() => window.pjPhaseLabel(), '') || p.status], ['شروع', d(p.start)], ['پایان', d(p.end)], ['پیشرفت', hmtSf(() => window.pgAllPct() == null ? '' : window.pgAllPct() + '٪', '')]].filter(x => x[1]);
    return {t: p.name, m: '', h: hupFacts(L), at: 'data-pjopen="1"'}; }
  const hupFacts = L => '<dl class="hub-dl">' + L.map(x => '<div><dt>' + x[0] + '</dt><dd title="' + hubTx(x[1]) + '">' + (x[2] || hubTx(x[1])) + '</dd></div>').join('') + '</dl>';
  /* ---- کارهای پیش روی من (همان صف خانه) ---- */
  /* نوشتهٔ ردیف‌های صف خانه از پیش برای html آماده شده است */
  const hupTx = t => String(t || '').replace(/&(amp|lt|gt|quot|#39);/g, (m, k) => ({amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'"})[k]);
  const hupTask = L => L.map(x => ({who: x.who || activeUserName(), t: hupTx(x.t), s: x.kl, r: x.due && x.due.t, c: x.due && x.due.c === 'r' ? 'h' : '', at: 'data-hubtq="' + esc(x.rk) + '"'}));
  function hupMine(){ if(!tqCtx.tk) return null; const L = hmbLanes(true).my; return L.length ? {t: 'کارهای پیش رو', m: toFa(L.length) + ' مورد', h: hupRows(hupTask(L.slice(0, 5)))} : null; }
  /* ---- آنچه منتظر رسیدگی است: L پیوندهای همهٔ بخش‌ها ---- */
  function hupHot(L, t){ const S = new Set(), H = L.filter(x => x.c === 'h' && !S.has(x.at) && S.add(x.at)).sort((a, b) => (b.n || 0) - (a.n || 0));
    const M = t === 'منتظر شما' && tqCtx.tk ? hmbLanes(true).my.filter(x => x.sk !== 'apv').slice(0, Math.max(0, 5 - Math.min(4, H.length))) : [];
    return H.length || M.length ? {t, h: (H.length ? hupRows(H.slice(0, 4).map(x => ({ic: x.ic, h: x.h, t: x.t, s: x.s, r: x.n ? toFa(x.n) : '', c: 'h', at: x.at}))) : '') + (M.length ? hupRows(hupTask(M)) : '')} : null; }
  /* هیچ کاری منتظر نیست، یا داده‌ای نیست: خود بخش‌ها و کارشان */
  const hupIntro = (t, L) => ({t, m: '', h: hupRows(L.slice(0, 4).map(x => ({ic: x.ic, h: x.h, t: x.t, s: x.d || x.s, at: x.at})))});

  /* ====== اسناد: آخرین سند هر نوع، مثل برگهٔ خودش. مبلغ سند محرمانه نمی‌آید ====== */
  const hupDocsOf = k => admColl((adminAll || []).filter(a => a && a.row && (!k || a.kind === k))).map(a => { const lg = stageLogOf(a.row).filter(e => e && e.date), e = lg[lg.length - 1]; return {a, k: a.kind, r: a.row, e, d: dayKey(normDate(e && e.date || '') || admRowDateRaw(a.kind, a.row) || '') || ''}; }).sort((x, y) => x.d < y.d ? 1 : x.d > y.d ? -1 : 0);
  function hupDoc(k){ const x = hupDocsOf(k)[0]; if(!x) return null; const r = x.r, I = dqlInfo(k, r), T = dqlTitle(k, r), S = dqlState(k, r, I), v = a => String(pick(r, a) || '').trim(), sec = hmtSf(() => scdOf(k, r), false), who = T.party, L = [];
    if(who) L.push([k === 'letter' ? (hmtSf(() => ltrDirOf(r), '') === 'دریافتی' ? 'فرستنده' : 'گیرنده') : 'طرف', who, '<span class="hub-w">' + dqlPic(who) + hubTx(hmbSn(who)) + '</span>']);
    if(sec) L.push(['محرمانگی', 'محرمانه']); else if(I.amt) L.push(['مبلغ', dqlMoney(I.amt) + ' تومان']);
    if(k === 'design' && v(AD.dDisc)) L.push(['رشته', v(AD.dDisc)]); if(k === 'minute' && v(AD.mSubject)) L.push(['جلسه', v(AD.mSubject)]);
    const d = admRowDateRaw(k, r); if(d) L.push(['تاریخ', faDateLong(normDate(d)) || d]);
    L.push(['وضعیت', S[0], '<span class="hub-s" style="--t:var(--q-' + S[1] + ')">' + hubTx(S[0]) + '</span>']); if(!I.done && I.who[0]) L.push(['اکنون نزد', I.who.map(hmbSn).slice(0, 2).join('، ')]);
    const no = {statement: AD.sNo, contract: AD.cNo, letter: AD.lNo, design: AD.dNo}[k]; if(k === 'statement' && v(AD.sName)) L.unshift(['قرارداد', v(AD.sName)]);
    return {c: 'dc', t: k === 'statement' ? 'صورت وضعیت ' + (v(AD.sNo) || '') : T.t, m: k === 'statement' ? '' : no ? v(no) : '', h: hupFacts(L), at: 'data-hubdoc="' + k + '|' + esc(pick(r, AD.id) || '') + '"'}; }
  function hupDocRows(k, t){ const L = tabOk('admin') ? hupDocsOf(k).slice(0, 4) : []; return L.length ? {t, h: hupRows(L.map(x => { const T = dqlTitle(x.k, x.r), I = dqlInfo(x.k, x.r), S = dqlState(x.k, x.r, I); return {who: T.party || String(pick(x.r, AD.eng) || ''), t: T.t, s: [KIND_LABEL[x.k], x.d ? hupDay(x.d) : ''].filter(Boolean).join('، '), r: S[0], c: S[1] === 'r' ? 'h' : S[1] === 'g' ? 'ok' : '', at: 'data-hubdoc="' + x.k + '|' + esc(pick(x.r, AD.id) || '') + '"'}; }))} : null; }
  function hupTrn(){ const L = (window.ibTrAll() || []).slice().sort((a, b) => String(b.at || '').localeCompare(String(a.at || ''))); return L.length ? {t: 'تازه‌ترین ترنسمیتال‌ها', m: toFa(L.length) + ' مورد', h: hupRows(L.slice(0, 4).map(o => ({who: o.by, t: o.ti || 'ترنسمیتال ' + (o.no || ''), s: [hmbSn(o.by || ''), (o.docs || []).length + ' مدرک'].filter(Boolean).join('، '), r: o.st === 'q' ? 'در صف بررسی' : '', c: o.st === 'q' ? 'w' : ''})))} : null; }
  /* ---- تازه‌ترین رویدادها، از خود داده‌ها ---- */
  function hupNewsDocs(n){ if(!tabOk('admin')) return []; return hupDocsOf('').slice(0, n).filter(x => x.d && daysSince(x.d) <= 30).map(x => { const T = dqlTitle(x.k, x.r), to = x.e && String(x.e.to || x.e.final || ''); return {d: x.d, w: hupDay(x.d), t: T.t + (to ? '، ' + to.replace(/^تایید/, 'تأیید') : '، ثبت شد'), at: 'data-hubdoc="' + x.k + '|' + esc(pick(x.r, AD.id) || '') + '"'}; }); }
  function hupNewsSite(){ const L = []; if(hmG.site()){ const D = hupDays(), z = D[D.length - 1]; if(z) L.push({d: dayKey(z.d), w: hupDay(z.d), t: 'گزارش کارگاه ثبت شد، ' + z.st.tot + ' نفر', at: 'data-hubgo="v:daily"'}); }
    const x = hmtPics(1)[0]; if(x && x.d) L.push({d: dayKey(x.d), w: hupDay(x.d), t: 'عکس تازه: ' + [x.t, x.fl].filter(Boolean).join('، '), at: window.wsSee('gl') ? 'data-hubgo="w:gl"' : ''}); return L; }
  const hupNews = (...A) => [].concat(...A).filter(x => x.w).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0).slice(0, 4);
