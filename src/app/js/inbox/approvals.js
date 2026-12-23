  /* ====== کارتابل تأیید: هر چیزی که منتظر بررسی یا تأیید من است، یک‌جا ======
     تنها منبع «منتظر من»: خانه (ستون «اقدام من»)، بالای میز کار، عدد کارتابل و پنجرهٔ کارتابل همه از همین فهرست می‌خوانند.
     بررسی داخلی اسناد (صورت وضعیت، قرارداد، نامه)، جریمه‌ها، مرخصی‌ها، مجوز کار (HSE)، ورود مصالح (QC)،
     درخواست‌های جایگاه چارت. هر ردیف همان جایی را باز می‌کند که تأیید/رد آن‌جا انجام می‌شود. */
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
    try{ if(regCanHse()) add('ptw', 'مجوز کار', REG_I.ptw, regList('ptw').filter(x => x.o.st === 'req').map(x => ({w: String(x.o.ctr || ''), t: [x.o.type, x.o.ctr].filter(Boolean).join(' · ') || 'مجوز کار', s: x.o.fl ? floorLabel(x.o.fl) : '', go: () => { regOpen('ptw').then(() => { RG.st = 'req'; regPaint(); }); }}))); }catch(e){}
    Object.keys(REGS).forEach(k => { const R = REGS[k], A = R.apv; if(!A) return; try{ if(!A.ok()) return;
      add(k, R.t, REG_I[k] || '', regList(k).filter(x => A.st.indexOf(x.o.st) !== -1 && !(A.skip && A.skip(x))).map(x => ({t: [x.o.no ? toFa(x.o.no) : '', x.o.item].filter(Boolean).join(' · ') || R.t, s: A.s ? A.s(x.o) : '', hot: A.hot ? !!A.hot(x.o) : false, go: () => { regOpen(k).then(() => { RG.st = x.o.st; RG.open = x.id; regPaint(); }); }}))); }catch(e){} });
    try{ if(qcCanInsp() && !window.modIsOff('qc')) add('qc', 'درخواست بازرسی', REG_I.itp, qc.irs.filter(r => r.st === QC_ST.wait).map(r => ({t: [r.no, r.act].filter(Boolean).join(' · '), s: [r.fl, r.ctr].filter(Boolean).join(' · '), go: () => window.qcGo(r.no)}))); }catch(e){}
    try{ if(regCanQc()) add('mrc', 'کنترل ورود مصالح', REG_I.mrc, regList('mrc').filter(x => x.o.st === 'in' || x.o.st === 'cond').map(x => ({t: [x.o.item, x.o.q ? toFa(x.o.q) + ' ' + (x.o.u || '') : ''].filter(Boolean).join(' · ') || 'محموله', s: x.o.sup || '', go: () => { regOpen('mrc').then(() => { RG.st = x.o.st; regPaint(); }); }}))); }catch(e){}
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
    try{ const L = []; if(regCanHse()) L.push(fxList(REGS.ptw.kind, true)); if(regCanQc()) L.push(fxList(REGS.mrc.kind, true)); if(qcCanInsp()) L.push(qcLoad(true)); Object.keys(REGS).forEach(k => { try{ if(REGS[k].apv && REGS[k].apv.ok()) L.push(fxList(REGS[k].kind, true)); }catch(e){} }); await Promise.all(L); }catch(e){}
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
  async function regOpen(k){
    const R = REGS[k]; if(!R) return; RG.k = k; RG.q = ''; RG.st = ''; RG.fl = ''; RG.open = ''; RG.draft = null; RG.wxEl = null;
    const m = fxModal('regM', R.t, esc(R.sub), '<div class="fx-wait">در حال دریافت…</div>', true); m.classList.add('rg-' + k);
    if(!document.getElementById('rgPrList')){ const dl = document.createElement('datalist'); dl.id = 'rgPrList'; document.body.appendChild(dl); }
    try{ await prcLoad(); document.getElementById('rgPrList').innerHTML = (prcState.list || []).filter(r => r.items.some(prIsOpen)).map(r => '<option value="' + esc(r.code) + '">' + esc((r.items || []).map(i => i.d || '').filter(Boolean).slice(0, 3).join('، ')) + '</option>').join(''); }catch(e){}
    await regLoad(k, true); if(R.open) try{ await R.open(); }catch(e){}
    m.addEventListener('click', regClick);
    m.addEventListener('change', e => { const s = e.target; if(s.matches('[data-rgfl]')){ RG.fl = s.value; regPaint(); return; } if(s.matches('[data-rgck]')){ s.closest('label').classList.toggle('on', s.checked); return; }
      /* پر کردن خانه‌های خالی از روی انتخاب (کالا ← خرید، دستگاه ← کد)؛ آنچه کاربر نوشته عوض نمی‌شود */
      if(RG.draft && R.fill && s.dataset.rgf){ const o = regRead(m, Object.assign({}, RG.draft)), v = R.fill(s.dataset.rgf, o); if(v) Object.keys(v).forEach(f => { const i = m.querySelector('[data-rgf="' + f + '"]'); if(i && v[f] && (!i.value.trim() || i === s || f === 'code')) i.value = f === 'q' ? toFa(v[f]) : v[f]; }); }
      if(RG.draft && s.matches('[data-rgf="type"]')){ regRead(m, RG.draft); regPaint(); } });
    let qt = 0; m.addEventListener('input', e => { if(!e.target.matches('[data-rgq]')) return; clearTimeout(qt); qt = setTimeout(() => { RG.q = e.target.value.trim(); const p = e.target.selectionStart; regPaint(); const i = m.querySelector('[data-rgq]'); if(i){ i.focus(); try{ i.setSelectionRange(p, p); }catch(er){} } }, 220); });
    regPaint();
  }
  window.regOpen = regOpen;
