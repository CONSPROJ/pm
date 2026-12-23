  /* ====== کارتابل تأیید: هر چیزی که منتظر بررسی یا تأیید من است، یک‌جا ======
     تنها منبع «منتظر من»: خانه (ستون «اقدام من»)، بالای میز کار، عدد کارتابل و پنجرهٔ کارتابل همه از همین فهرست می‌خوانند.
     بررسی داخلی اسناد (صورت وضعیت، قرارداد، نامه)، جریمه‌ها، مرخصی‌ها، مجوز کار (HSE)، ورود مصالح (QC)،
     درخواست‌های جایگاه چارت. هر ردیف همان جایی را باز می‌کند که تأیید/رد آن‌جا انجام می‌شود. */
  /* موردهای باز دفترها پیش از آن‌که خود دفتر باز شود، تا «منتظر شما» از همان ورود درست باشد: یک درخواست، فقط وضعیت‌هایی که کار کسی مانده.
     «_» در الگو جای هر نویسه است؛ وضعیت خود مورد پیش از "by" می‌آید و با وضعیت‌های سابقه اشتباه نمی‌شود. */
  const RGP = new Map(); let rgpAt = 0;
  async function apvWarm(){
    if(Date.now() - rgpAt < 180000) return; const Q = [], K = Object.keys(REGS).filter(k => { const F = REG_FLOW[k], S = F.pend || F.act; try{ if(!S.length || window.modIsOff(k) || !((REGS[k].apv && REGS[k].apv.ok()) || (REGS[k].warm || REGS[k].canNew)())) return false; }catch(e){ return false; }
      Q.push('and(kind.eq."' + REGS[k].kind + '",or(' + S.map(s => 'value.like.*_st___' + s + '___by_*').concat(F.pendX || []).join(',') + '))'); return true; }); if(!K.length) return; rgpAt = Date.now();
    const r = await supaFetch('lists?select=kind,value&or=' + encodeURIComponent('(' + Q.join(',') + ')') + '&limit=1000', {prefer: 'return=representation'}) || [], M = new Map(K.map(k => [REGS[k].kind, k])); RGP.clear();
    r.forEach(x => { const k = M.get(x.kind), v = String(x.value || ''), i = v.indexOf('¦'); if(!k || i < 1) return; try{ const y = {id: v.slice(0, i), o: JSON.parse(v.slice(i + 1)) || {}}; RGP.set(k, (RGP.get(k) || []).concat(REGS[k].norm ? REGS[k].norm(y) : y)); }catch(e){} }); }
  function apvItems(){
    const me = activeUserName(), mk = nameKey(me), G = [];
    const add = (k, t, ic, rows) => { if(rows.length) G.push({k, t, ic, rows}); };
    try{ const R = [];
      (adminAll || []).forEach(a => { if(['statement', 'contract', 'letter'].indexOf(a.kind) === -1) return; const r = a.row;
        if(String(pick(r,AD.review) || '') !== 'بررسی داخلی') return;
        const rev = String(pick(r,AD.rvWho) || '').split('|').map(x => x.trim()).filter(Boolean); if(!rev.some(n => nameKey(n) === mk)) return;
        const dn = reviewersDoneOf(r); if(dn instanceof Set && dn.has(mk)) return;
        const no = pick(r, AD[ADM_NO_KEYS[a.kind]] || []) || '', party = admParty(a.kind, r) || '';
        let dl = null; try{ dl = daysSince(rvStartOf(r, 'rvIS')); }catch(e){}
        R.push({t: (KIND_LABEL[a.kind] || '') + (no ? ' ' + noFa(no) : '') + (party ? ' — ' + party : ''), s: dl != null && dl > 0 ? faDur(dl) + ' منتظر' : 'تازه', hot: dl != null && dl > 7, go: () => gotoAdminItem(a.kind, pick(r,AD.id)), d: dl || 0, w: party}); });
      R.sort((x, y) => y.d - x.d); add('doc', 'بررسی داخلی اسناد', (typeof KIND_ICON !== 'undefined' && KIND_ICON.statement) || '', R); }catch(e){}
    try{ add('ib', 'مکاتبات', HM_I.ib, window.ibTqRows().inn.map(o => ({t: o.t, sub: [o.k, o.party].filter(Boolean).join(' · '), s: o.d ? faDur(o.d).split(' و ')[0] + ' منتظر' : 'تازه', hot: o.d > 7, d: o.d, w: o.by, fresh: !o.d, go: () => window.ibTrOpen(o.id)}))); }catch(e){}
    try{ if(wrkFineApprover()){ const F = (wrkPending || []).filter(isFineAny);
      add('fine', 'جریمه‌ها', TD_I.warn, F.map(c => ({t: String((c.payload && (c.payload.name || c.payload.who || c.payload.title)) || c.title || c.who || 'جریمه'), s: String(c.date || c.date_fa || ''), go: () => h3Open('kart', 'fine', 'جریمه‌ها')}))); } }catch(e){}
    try{ add('leave', 'مرخصی', LV_I.plane, leaveWaiting().map(o => ({w: String(o.who || ''), t: String(o.who || ''), s: [o.from, o.to].filter(Boolean).map(toFa).join(' تا '), go: () => { try{ lvState.view = 'wait'; }catch(e){} h3Open('kart', 'leave', 'مرخصی'); }}))); }catch(e){}
    /* دفترها: آنچه تصمیمش با این کاربر است (REGS.apv)، و آنچه خودش ثبت کرده و قدم بعدی‌اش با اوست (پاسخ آمده، رد شده، مهلتش گذشته) */
    Object.keys(REGS).forEach(k => { const R = REGS[k], A = R.apv, F = REG_FLOW[k]; try{ const dec = !!A && A.ok(), me = nameKey(fxMe());
      const X = (fxC.has(R.kind) ? regList(k) : RGP.get(k) || []).filter(x => (dec && A.st.indexOf(x.o.st) !== -1 && !(A.skip && A.skip(x))) || ((nameKey(x.o.by) === me || nameKey(x.o.own) === me) && (F.pend || F.act).indexOf(x.o.st) !== -1 && regEval(k, x).g === 'act'));
      add(k, R.t, REG_I[k] || '', X.map(x => { const n = F.due(x.o) ? rgLate(F.due(x.o)) : null; return {w: String(x.o.ctr || ''), t: [x.o.no ? toFa(x.o.no) : '', rgTitle(k, x.o)].filter(Boolean).join(' · '), s: n > 0 ? toFa(n) + ' روز از مهلت گذشته' : (dec && A.s && A.s(x.o)) || rgSt1(k, x.o.st)[1], hot: n > 0 || !!(dec && A.hot && A.hot(x.o)), go: () => window.regGo(k, x.id)}; })); }catch(e){} });
    try{ if(qcCanInsp() && !window.modIsOff('qc')) add('qc', 'درخواست بازرسی', REG_I.itp, qc.irs.filter(r => r.st === QC_ST.wait).map(r => ({t: [r.no, r.act].filter(Boolean).join(' · '), s: [r.fl, r.ctr].filter(Boolean).join(' · '), go: () => window.qcGo(r.no)}))); }catch(e){}
    try{ if(unCanDo()) add('unit', 'درخواست مالک', REG_I.hov, sugList.filter(x => x.k === 'unit' && x.st === 'open').map(x => ({w: x.by, t: [spUnitLb(x.id), x.txt].filter(Boolean).join(' · '), s: x.hot ? 'فوری' : toFa(x.d || ''), hot: !!x.hot, go: () => fxSnagOpen(x.id)}))); }catch(e){}
    try{ if(typeof ogCanEdit === 'function' && ogCanEdit() && og.req && og.req.size) add('org', 'جایگاه در چارت', OG_PL_IC, Array.from(og.req.values()).map(q => ({t: String(q.n || q.name || ''), s: 'درخواست جایگاه', go: () => ogDeskOpen()}))); }catch(e){}
    try{ const h = wsHint('wh'); if(h && h.hot) add('wh', 'تحویل کالا از انبار', HM_I.wh, [{t: h.t, s: '', go: () => { switchTab('tasks'); wsSet('wh'); }}]); }catch(e){}
    return G;
  }
  /* skip: گروهی که جای دیگری کنار همین عدد جدا شمرده می‌شود */
  window.apvCount = skip => { try{ return apvItems().filter(g => g.k !== skip).reduce((n, g) => n + g.rows.length, 0); }catch(e){ return 0; } };
  /* بخش‌هایی که موردشان همین حالا در کارتابل شمرده شده؛ نشان قرمز ستون کناری و «منتظر شما» آن‌ها را دوباره نمی‌شمارد */
  window.apvCovers = () => { const S = new Set(); try{ apvItems().forEach(g => { S.add(g.k); if(g.k === 'fine') S.add('wrk'); }); }catch(e){} return S; };
  let apvCache = [];
  async function apvOpen(){
    const m = fxModal('apvM', 'کارتابل تأیید', 'هر چیزی که منتظر بررسی یا تأیید شماست، یک‌جا', '<div class="fx-wait">در حال دریافت…</div>', true);
    try{ const L = []; if(qcCanInsp()) L.push(qcLoad(true)); Object.keys(REGS).forEach(k => { try{ if(REGS[k].apv && REGS[k].apv.ok()) L.push(fxList(REGS[k].kind, true)); }catch(e){} }); await Promise.all(L); }catch(e){}
    const G = apvItems(); apvCache = [];
    const B = m.querySelector('.fx-bd'); const n = G.reduce((a, g) => a + g.rows.length, 0);
    uiView(B, '<div class="apv">'
      + '<div class="apv-sum ' + (n ? 'due' : 'ok') + '"><b>' + (n ? toFa(n) + ' مورد منتظر شما' : 'چیزی منتظر شما نیست ✓') + '</b>' + (n ? '<small>' + G.map(g => g.t + ' ' + toFa(g.rows.length)).join(' · ') + '</small>' : '') + '</div>'
      + G.map(g => '<section class="apv-g"><div class="apv-gh"><span class="apv-gi">' + (g.ic || '') + '</span><b>' + esc(g.t) + '</b><em>' + toFa(g.rows.length) + '</em></div><div class="apv-l">'
        + g.rows.map(r => { const i = apvCache.push(r.go) - 1; return '<button type="button" class="apv-r' + (r.hot ? ' hot' : '') + '" data-apvgo="' + i + '"><span><b>' + esc(r.t) + '</b>' + (r.s ? '<small>' + esc(r.s) + '</small>' : '') + '</span><i>بررسی ›</i></button>'; }).join('')
        + '</div></section>').join('') + '</div>');
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-apvgo]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const f = apvCache[+b.dataset.apvgo]; const m = document.getElementById('apvM'); if(m) m.hidden = true; try{ f && f(); }catch(err){} }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-apvopen]'); if(!b) return; e.preventDefault(); e.stopPropagation(); apvOpen(); }, true);
  window.apvOpen = apvOpen;
  /* خانه: خلاصهٔ کارتابل تأیید (چند مورد اول هر نوع) */
  window.apvHome = (max, G0) => { let G = G0 || []; if(!G0){ try{ G = apvItems(); }catch(e){} } const n = G.reduce((a, g) => a + g.rows.length, 0); if(!n) return {n: 0, sub: '', html: ''};
    apvCache = []; const R = []; G.forEach(g => g.rows.forEach(r => R.push({g, r}))); R.sort((a, b) => (b.r.hot ? 1 : 0) - (a.r.hot ? 1 : 0));
    /* کارت شیشه‌ای روی کادر تیره (هیروی خانهٔ گوشی و کارت «کارهای من» دسکتاپ): هر مورد یک ردیف کامل قابل لمس */
    const CHK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9"/></svg>';
    const CHV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
    const mx = max || 4, more = Math.max(0, R.length - mx);
    const html = '<section class="apx"><div class="apx-h"><span class="apx-i">' + CHK + '<u>' + toFa(n) + '</u></span>'
      + '<span class="apx-t"><b>کارتابل تأیید</b><small>' + toFa(n) + ' مورد منتظر تصمیم شما</small></span>'
      + '<button type="button" class="apx-all" data-apvopen="1">همه' + CHV + '</button></div>'
      + (G.length > 1 ? '<div class="apx-gs">' + G.map(g => '<span>' + (g.ic || '') + esc(g.t) + '<b>' + toFa(g.rows.length) + '</b></span>').join('') + '</div>' : '')
      + '<div class="apx-l">' + R.slice(0, mx).map(({g, r}) => { const i = apvCache.push(r.go) - 1;
          return '<button type="button" class="apx-r' + (r.hot ? ' hot' : '') + '" data-apvgo="' + i + '"><span class="apx-k">' + (g.ic || '') + '</span>'
            + '<span class="apx-x"><b>' + esc(r.t) + '</b><small>' + esc(g.t) + '</small></span>'
            + (r.s ? '<em class="apx-w">' + esc(r.s) + '</em>' : '') + '<span class="apx-go">' + CHV + '</span></button>'; }).join('')
      + (more ? '<button type="button" class="apx-more" data-apvopen="1">' + toFa(more) + ' مورد دیگر</button>' : '')
      + '</div></section>';
    return {n, sub: G.map(g => toFa(g.rows.length) + ' ' + g.t).slice(0, 2).join('، '), html}; };
