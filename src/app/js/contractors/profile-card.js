  /* ====== موانع مرتبط با کارفرما، مشاور یا مالک ======
     از دو جا: موانع گزارش روزانه که طرفشان این شخص است یا در متنشان به نام او
     (یا نقشش: «کارفرما»، «مشاور»…) اشاره شده، و موانع لیست فعالیت که گیر او ثبت شده‌اند.
     جایش در کارت ساخته می‌شود و داده بعد از باز شدن کارت می‌رسد. */
  /* موانع تکراری (همان متن، همان محل، روزهای پشت سر هم) یک ردیف می‌شوند: تعداد تکرار و اولین تاریخ */
  function issGroup(list, txt, dt, zn){
    const M = new Map(), out = [];
    (list || []).forEach(r => {
      const k = normName(String(txt(r) || '')).replace(/[\s.،,]+/g, '') + '|' + (zn ? normName(String(zn(r) || '')) : '');
      const d = String(dt(r) || '');
      let g = M.get(k);
      if(!g){ g = {r, n: 0, first: d, last: d}; M.set(k, g); out.push(g); }
      g.n++;
      if(d && (!g.first || dayKey(d) < dayKey(g.first))) g.first = d;
      if(d && (!g.last || dayKey(d) > dayKey(g.last))){ g.last = d; g.r = r; }
    });
    return out;
  }
  window.issGroup = issGroup;
  /* مانع تکراری: چند بار و «از کی تا کی» */
  const issSpan = g => { const a = toFa(admDate(g.first) || g.first || ''), b = toFa(admDate(g.last) || g.last || '');
    return (!a || a === b) ? (a ? 'در ' + a : '') : 'از ' + a + ' تا ' + b; };
  const issRepHtml = g => g.n > 1 ? ' · <b class="hri-rep">' + toFa(g.n) + ' بار · ' + esc(issSpan(g)) + '</b>' : '';
  window.issSpan = issSpan;
  const PTB_KW = {emp:['کارفرما'], cons:['مشاور', 'نظارت', 'ناظر'], own:['مالک', 'سرمایه‌گذار']};
  function ptbSlot(name){
    setTimeout(() => { try{ ptbFill(name); }catch(e){} }, 0);
    return '<div class="ptb" data-ptb="' + esc(name) + '"><div class="rc-title">موانع مرتبط</div><div class="hr-note">در حال خواندن موانع…</div></div>';
  }
  async function ptbFill(name){
    const t = ctrTypeOf(name) || 'ctr';
    const names = new Set([name]); try{ aliasesOf(name).forEach(a => names.add(a)); }catch(e){}
    try{ const c = ctrContactOf(name); if(c && c.cn) names.add(c.cn); }catch(e){}
    /* کلیدواژهٔ نقش («مشاور»، «نظارت»…) فقط وقتی همین یک طرفِ آن نوع هست؛ با چند مشاور در رشته‌های
       مختلف، موانع هر کدام فقط با رشتهٔ خودش («مشاور … الکتریکال») جدا می‌شود — پیش‌تر هر مشاوری موانع بقیه را هم می‌دید. */
    let roleKw = PTB_KW[t] || [];
    try{
      let same = 0; ctrContacts.forEach(c => { if(c && c.t === t) same++; });
      if(same > 1){ const dsc = String(ctrDiscOf(name) || '').trim();
        roleKw = dsc ? roleKw.map(k => k + '*' + dsc) : []; }
    }catch(e){}
    const kws = roleKw.concat(Array.from(names).map(n => String(n).replace(/^(آقای|خانم|مهندس|دکتر|شرکت)\s+/, '')).filter(n => n.length > 2));
    const from = normDate(faAddDays(toFa(todayShamsi()), -180)) || '';
    let iss = [];
    if(BACKEND === 'supabase'){
      const inl = '(' + Array.from(names).map(n => '"' + String(n).replace(/["\\]/g, '') + '"').join(',') + ')';
      const ors = kws.slice(0, 6).map(k => 'text.ilike.*' + String(k).replace(/[(),]/g, '') + '*');
      const q = 'select=id,date_fa,text,zone,party,engineer&date_fa=gte.' + encodeURIComponent(from) + '&order=date_fa.desc&limit=200&or=' + encodeURIComponent('(party.in.' + inl + (ors.length ? ',' + ors.join(',') : '') + ')');
      try{ iss = await supaFetch('issues?' + q) || []; }catch(e){ iss = []; }
    }
    const act = [];
    try{ await loadTaskBlockers(); }catch(e){}
    const kwN = kws.map(k => String(k).split('*').map(x => normName(x)).filter(Boolean)).filter(x => x.length);
    try{ tbCache.items.forEach(list => list.forEach(it => {
      const byCtr = it.ctr && Array.from(names).some(n => sameEntity(it.ctr, n));
      const tx = normName(it.text || ''), byTxt = kwN.some(ps => ps.every(k => tx.indexOf(k) !== -1));
      const byDs = it.kind === 'طراحی' && (t === 'emp' || t === 'cons') && window.pjDesignSide && window.pjDesignSide() === t;
      if(byCtr || byTxt || byDs) act.push(it); })); }catch(e){}
    act.sort((x, y) => (y.open - x.open) || String(dayKey(faDateOf(y.date) || '')).localeCompare(String(dayKey(faDateOf(x.date) || ''))));
    const box = document.querySelector('[data-ptb="' + CSS.escape(name) + '"]'); if(!box) return;
    const nOpen = act.filter(x => x.open).length;
    const row = (cls, tx, sub, attr) => '<div class="hri-r ' + cls + '"' + (attr || '') + '><i></i><span>' + esc(tx || '—') + '</span><small>' + sub + '</small></div>';
    const actH = act.slice(0, 20).map(it => { const tr = taskById(it.task);
      return row('act' + (it.open ? ' open' : ' done') + (tr ? ' go' : ''), it.text, esc(toFa(admDate(faDateOf(it.date)) || '')) + (it.kind ? ' · ' + esc(it.kind) : '') + (tr ? ' · ' + esc(pick(tr,T.title) || '') : '') + ' · ' + (it.open ? 'باز' : 'رفع شده'),
        tr ? ' role="button" tabindex="0" data-ptbtask="' + esc(it.task) + '"' : ''); }).join('');
    const issG = issGroup(iss, x => x.text, x => x.date_fa, x => x.zone);
    const issH = issG.slice(0, 30).map((g, i) => { const x = g.r; return row((i >= 6 ? 'more' : '') + (g.n > 1 ? ' rep' : ''), x.text, esc(toFa(admDate(x.date_fa) || x.date_fa || '')) + (x.zone ? ' · ' + esc(x.zone) : '') + (x.engineer ? ' · ' + esc(x.engineer) : '') + issRepHtml(g)); }).join('');
    box.innerHTML = '<div class="rc-title">موانع مرتبط<span class="n' + (nOpen ? ' bad' : '') + '">' + toFa(act.length + issG.length) + '</span></div>'
      + (!act.length && !iss.length ? '<div class="hr-note">در شش ماه اخیر مانعی مربوط به «' + esc(name) + '» ثبت نشده است. ✓</div>'
        : '<div class="hr-iss">'
          + (act.length ? '<div class="rc-sub">از لیست فعالیت' + (nOpen ? ' · <b class="bad">' + toFa(nOpen) + ' باز</b>' : '') + '</div>' + actH : '')
          + (iss.length ? '<div class="rc-sub">از گزارش‌های روزانه · شش ماه اخیر</div>' + issH
            + (iss.length > 6 ? '<button type="button" class="hri-more" data-ptbmore="1">نمایش همه (' + toFa(Math.min(30, iss.length)) + ')</button>' : '') : '')
          + '</div>');
  }
  document.addEventListener('click', e => {
    const t = e.target; if(!t.closest) return;
    const mr = t.closest('[data-ptbmore]'); if(mr){ const b = mr.closest('.ptb'); if(b) b.classList.add('all'); mr.remove(); return; }
    const tk = t.closest('[data-ptbtask]'); if(!tk) return;
    const m = document.getElementById('ctProfModal');
    if(m){ const nm = m.dataset.ctname || ''; try{ if(nm) pushNavBack('پروندهٔ ' + nm, () => openContractorProfile(nm)); }catch(err){} m.remove(); document.body.style.overflow = ''; document.body.classList.remove('ctp-open'); }
    try{ if(window.deckOpenAt && window.deckOpenAt('task', tk.dataset.ptbtask)) return; }catch(err){}
    try{ gotoAdminItem('task', tk.dataset.ptbtask); }catch(err){}
  });
  /* افراد طرف (مدیر مالی، نماینده، شرکا با درصد سهم) در کارت پرونده؛ شماره فقط برای مجاز به تماس */
  function ctPeopleHtml(c){
    const L = (Array.isArray(c && c.r) ? c.r : []).filter(x => x && (x.n || x.p)); if(!L.length) return '';
    const tel = (function(){ try{ return can('ctr.contact'); }catch(e){ return false; } })();
    const totSh = L.reduce((t, x) => t + (+x.sh || 0), 0);
    return '<div class="cpp"><div class="rc-title">افراد' + '<span class="n">' + toFa(L.length) + '</span>' + (totSh ? '<small style="margin-inline-start:auto;font-weight:600;color:var(--muted)">جمع سهم ' + toFa(Math.round(totSh * 100) / 100) + '٪</small>' : '') + '</div><div class="cpp-l">'
      + L.slice().sort((a, b) => (+b.sh || 0) - (+a.sh || 0)).map(x => '<div class="cpp-r"><i>' + esc(String(x.n || x.r || '؟').replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '').charAt(0)) + '</i><span><b>' + esc(x.n || '—') + '</b><small>' + esc(x.r || 'نماینده') + '</small></span>'
        + (x.sh ? '<em>' + toFa(x.sh) + '٪</em>' : '')
        + (tel && x.p ? '<a href="tel:' + esc(telOf(x.p)) + '" title="' + esc(toFa(x.p)) + '" aria-label="تماس"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg></a>' : '')
        + '</div>').join('') + '</div></div>';
  }
  function ctPartyHtml(name){
    const t = ctrTypeOf(name) || 'ctr', D = ctPartyDocs(name), S = ctPartyStints(name);
    const c = (function(){ try{ return ctrContactOf(name) || {}; }catch(e){ return {}; } })();
    const now = S.filter(x => x.open).sort((p, q) => (q.days || 0) - (p.days || 0));
    /* کارفرما: صورت وضعیت‌ها و قراردادهایی که در مرحلهٔ «بررسی کارفرما» هستند هم «الان نزد او»ند */
    if(t === 'emp'){ try{ (adminAll || []).forEach(a => { if((a.kind !== 'statement' && a.kind !== 'contract') || !a.row) return;
      if(String(pick(a.row,AD.review) || '') !== 'بررسی کارفرما') return;
      let dd = null; try{ dd = rvEmployerDays(a.row); }catch(e){}
      now.push({kind: a.kind, row: a.row, id: pick(a.row,AD.id), open: true, days: dd, lim: [7, 14],
        t: a.kind === 'statement' ? 'صورت وضعیت ' + (pick(a.row,AD.sNo) ? toFa(pick(a.row,AD.sNo)) + ' — ' : '') + (pick(a.row,AD.sParty) || pick(a.row,AD.sName) || '') : (pick(a.row,AD.cTitle) || 'قرارداد') + (pick(a.row,AD.cParty) ? ' — ' + pick(a.row,AD.cParty) : ''),
        no: a.kind === 'contract' ? (pick(a.row,AD.cNo) || '') : '', st: 'بررسی کارفرما'}); }); }catch(e){}
      now.sort((p, q) => (q.days || 0) - (p.days || 0)); }
    const done = S.filter(x => !x.open && x.days != null);
    const avg = done.length ? Math.round(done.reduce((p, x) => p + x.days, 0) / done.length) : null;
    const R = {A:0, B:0, C:0, D:0}; S.forEach(x => { if(x.res === 'IFC') R.A++; else if(R[x.res] != null) R[x.res]++; });
    const rTot = R.A + R.B + R.C + R.D;
    const okPct = rTot ? Math.round((R.A + R.B) / rTot * 100) : null;
    const tone = x => (x.lim && x.days != null) ? (x.days > x.lim[1] ? 'bad' : x.days > x.lim[0] ? 'warn' : 'ok') : '';
    const them = t === 'emp' ? 'آن‌ها' : 'او';
    /* پروندهٔ اسناد: همان سازندهٔ کارت پیمانکار، به‌اضافهٔ اسنادی که به هر شکل به این طرف مربوط‌اند */
    const KEY = {contracts:'contract', statements:'statement', letters:'letter', minutes:'minute', designs:'design'};
    const list = key => (adminAll || []).filter(x => x.kind === KEY[key]).map(x => x.row);
    const byK = {}; D.forEach(x => { (byK[x.kind] = byK[x.kind] || []).push(x.row); });
    const P = ctDocsParts(name, list, kd => byK[kd] || []);
    const hs = (lb, v, cls) => '<span class="hv-s' + (cls ? ' ' + cls : '') + '"><u>' + esc(lb) + '</u><b>' + esc(v) + '</b></span>';
    const nDocs = P.docs.reduce((p, x) => p + x.cnt, 0);
    const stats = '<div class="ct-stats">'
      + hs('الان نزد ' + them, toFa(now.length) + ' سند', now.some(x => tone(x) === 'bad') ? 'bad' : '')
      + (avg != null ? hs('میانگین هر بررسی', toFa(avg) + ' روز') : '')
      + (okPct != null ? hs('تأیید یا مشروط', toFa(okPct) + '٪', okPct >= 70 ? 'ok' : '') : '')
      + hs('اسناد و مکاتبات', toFa(nDocs))
      /* تیم طراحی / مشاور: کارنامهٔ طراحی — میانگین زمان اصلاح و ارسال مجدد، ویرایش در هر مدرک، تأیید بار اول */
      + (function(){ if(t !== 'cons') return ''; try{
          const nk = nameKey(ctrCanon(name)); const R = (adminAll || []).filter(a => a.kind === 'design' && a.row && nameKey(ctrCanon(pick(a.row, AD.dParty) || '')) === nk);
          if(!R.length) return ''; let gs = 0, gn = 0, rv = 0, ftr = 0, fin = 0;
          R.forEach(a => { let V = []; try{ V = dsRevsOf(a.row) || []; }catch(e){} rv += V.length; for(let i = 1; i < V.length; i++){ const g = dsGapDays(V, i); if(g != null){ gs += g; gn++; } }
            const f0 = V[0] && (V[0].log || []).find(x => x && dsIsFinal(x.st)); if(f0){ fin++; if(['A','B','IFC'].indexOf(DS_CODE[f0.st]) !== -1) ftr++; } });
          return hs('مدارک طراحی', toFa(R.length)) + hs('ویرایش در هر مدرک', toFa(Math.round(rv / R.length * 10) / 10))
            + (gn ? hs('میانگین اصلاح و ارسال مجدد', toFa(Math.round(gs / gn)) + ' روز', gs / gn > 21 ? 'bad' : '') : '')
            + (fin ? hs('تأیید در ارسال اول', toFa(Math.round(ftr / fin * 100)) + '٪', ftr / fin >= .6 ? 'ok' : '') : ''); }catch(e){ return ''; } })()
      + '</div>';
    /* خلاصه: آنچه الان نزد اوست + نتیجهٔ بررسی‌ها */
    const nowH = now.length
      ? '<div class="rc-title">الان نزد ' + them + '<span class="n">' + toFa(now.length) + '</span></div>'
        + '<div class="cfd-pane">' + now.slice(0, 30).map(x => '<div class="cfdl-r" role="button" tabindex="0" data-goto-kind="' + (x.kind || 'design') + '" data-goto-id="' + esc(x.id) + '" title="باز کردن در دفتر فنی">'
            + '<span class="cfdl-ic k-' + (x.kind || 'design') + '">' + (CF_I[x.kind || 'design'] || CF_I.design || '') + '</span>'
            + '<span class="cfdl-t"><b>' + esc(x.t) + '</b><small dir="auto">' + esc([x.no, x.rev != null ? 'Rev ' + x.rev : '', x.st].filter(Boolean).join(' · ')) + '</small></span>'
            + (x.days != null ? '<span class="ptx-d ' + tone(x) + '" title="روزهای نزد آن‌ها">' + toFa(x.days) + ' روز</span>' : '')
            + '<span class="cfdl-dls">' + (x.row ? admDlBtnHtml(x.kind || 'design', x.row, 'cfdl-dl') : '') + '</span>'
            + '<span class="cfdl-go" aria-hidden="true">‹</span></div>').join('') + '</div>'
      : '<div class="hr-note">الان سندی نزد ' + them + ' نیست. ✓</div>';
    const res = rTot ? '<div class="rc-title">نتیجهٔ بررسی‌ها<span class="n">' + toFa(rTot) + '</span></div><div class="ptx-res">'
      + '<div class="ptx-rbar">' + ['A','B','C','D'].filter(k => R[k]).map(k => '<span class="r-' + k + '" style="flex:' + R[k] + '" title="' + k + ': ' + toFa(R[k]) + '"></span>').join('') + '</div>'
      + '<div class="ptx-rl">' + [['A','تأیید'],['B','مشروط'],['C','اصلاح'],['D','رد']].map(([k, l]) => '<span class="r-' + k + '"><i></i>' + l + ' <b>' + toFa(R[k]) + '</b></span>').join('') + '</div></div>' : '';
    const ownH = (t === 'emp' ? ctEmpTeamHtml(name) : ctPeopleHtml(c)) + (window.spOwnerHtml ? window.spOwnerHtml(name) : '');
    const shPane = t === 'emp' ? ctEmpSharesHtml(name) : '';
    const sumPane = '<div class="cf">' + ownH + ptbSlot(name) + nowH + res
      + (P.feed ? '<div class="rc-title">آخرین اسناد<span class="n">' + toFa(P.feedRows.length) + '</span></div>' + P.feed : '')
      + '</div>';
    const docPane = '<div class="cf"><div class="rc-title">پروندهٔ اسناد</div>' + P.docTiles + '</div>';
    if(!nDocs && !S.length && !now.length)
      return ownH + stats + ptbSlot(name) + '<div class="hr-split hr2 ct2"><div class="hr-note">هنوز سند، نامه یا قراردادی به نام «' + esc(name) + '» ثبت نشده است.</div></div>';
    return (c.cn && normName(c.cn) !== normName(name) ? '<div class="ct-alias"><u>نام قراردادی</u><span>' + esc(c.cn) + '</span></div>' : '')
      + stats
      + '<div class="hr-split hr2 ct2">'
      +   '<div class="hr-tabs" role="tablist">'
      +     '<button type="button" class="on" data-hrtab="sum">خلاصه' + (now.length ? '<i' + (now.some(x => tone(x) === 'bad') ? ' class="bad"' : '') + '>' + toFa(now.length) + '</i>' : '') + '</button>'
      +     '<button type="button" data-hrtab="docs">اسناد<i>' + toFa(nDocs) + '</i></button>'
      +     (shPane ? '<button type="button" data-hrtab="sh">کارفرمایان و سهام</button>' : '')
      +   '</div>'
      +   '<div class="hr-pane on" data-pane="sum">' + sumPane + '</div>'
      +   '<div class="hr-pane" data-pane="docs">' + docPane + '</div>'
      +   (shPane ? '<div class="hr-pane" data-pane="sh">' + shPane + '</div>' : '')
      + '</div>';
  }
  /* کارفرما یک طرف است با چند نفر: همهٔ «صاحب‌کار»ها کنار هم، بعد تیم کارفرما (پرونده‌ها و کاربرانِ سمت‌های کارفرما) */
  function ctEmpParts(){
    const own = [], team = [], seen = new Set();
    try{ ctrContacts.forEach(c => { if(!c || !c.name || c.t !== 'emp') return; const k = normName(c.name); if(seen.has(k)) return; seen.add(k);
      (c.em ? own : team).push({n: c.name, ro: c.ro || (c.em ? 'کارفرما' : 'تیم کارفرما'), sh: +c.sh || 0, sa: +c.sa || 0, sn: c.sn || '', file: true});
      (Array.isArray(c.r) ? c.r : []).forEach(x => { if(!x || !x.n) return; const k2 = normName(x.n); if(seen.has(k2)) return; seen.add(k2); team.push({n: x.n, ro: x.r || 'تیم کارفرما', p: x.p || ''}); }); }); }catch(e){}
    try{ (peopleRows || []).forEach(p => { if(!p || !p.name || p.active === false) return; const k = normName(p.name); if(seen.has(k)) return;
      let I = null; try{ I = ogPersonInfo(p.name); }catch(e){} if(!I || I.side !== 'emp') return; seen.add(k); team.push({n: p.name, ro: I.rl || 'تیم کارفرما', user: true}); }); }catch(e){}
    return {own, team};
  }
  function ctEmpTeamHtml(name){
    const {own, team} = ctEmpParts(); if(!own.length && !team.length) return '';
    const row = x => '<div class="cpp-r"' + (x.file ? ' data-hrprof="' + esc(x.n) + '" role="button" tabindex="0"' : '') + '><i class="cpp-av">' + avatarHtml(x.n, 'sm', true) + '</i><span><b>' + esc(x.n) + '</b><small>' + esc(x.ro) + '</small></span>'
      + (x.sh ? '<em>' + toFa(x.sh) + '٪</em>' : '') + '</div>';
    /* نیروی هر کارفرما (طبق چارت) زیر نام خودش؛ بقیه «تیم کارفرما» */
    const by = new Map(), rest = [];
    team.forEach(x => { let B = null; try{ B = window.ogBoss && ogBoss(x.n); }catch(e){} const o = B && own.find(z => normName(z.n) === normName(B.n)); if(o){ if(!by.has(o.n)) by.set(o.n, []); by.get(o.n).push(x); } else rest.push(x); });
    if(by.size){
      return '<div class="cpp emp-t">'
        + '<div class="rc-title">کارفرمایان و نیروی هر کدام<span class="n">' + toFa(own.length) + '</span></div>'
        + own.map(o => { const L = by.get(o.n) || []; return '<div class="emp-og' + (normName(o.n) === normName(name) ? ' me' : '') + '"><div class="emp-ogh" data-hrprof="' + esc(o.n) + '" role="button" tabindex="0">' + avatarHtml(o.n, 'sm', true) + '<span><b>' + esc(o.n) + '</b><small>' + esc(o.ro || 'کارفرما') + (o.sh ? ' · ' + toFa(o.sh) + '٪' : '') + '</small></span>' + (L.length ? '<em>' + toFa(L.length) + ' نفر</em>' : '') + '</div>'
          + (L.length ? '<div class="cpp-l">' + L.map(row).join('') + '</div>' : '') + '</div>'; }).join('')
        + (rest.length ? '<div class="rc-title">تیم مشترک کارفرما<span class="n">' + toFa(rest.length) + '</span></div><div class="cpp-l">' + rest.map(row).join('') + '</div>' : '')
        + '</div>';
    }
    return '<div class="cpp emp-t">'
      + (own.length ? '<div class="rc-title">کارفرمایان<span class="n">' + toFa(own.length) + '</span></div><div class="emp-own">' + own.map(x => '<span class="emp-o' + (normName(x.n) === normName(name) ? ' me' : '') + '"' + ' data-hrprof="' + esc(x.n) + '">' + avatarHtml(x.n, '', true) + '<b>' + esc(x.n) + '</b><small>' + esc(x.ro) + (x.sh ? ' · ' + toFa(x.sh) + '٪' : '') + '</small></span>').join('') + '</div>' : '')
      + (team.length ? '<div class="rc-title">تیم کارفرما<span class="n">' + toFa(team.length) + '</span></div><div class="cpp-l">' + team.map(row).join('') + '</div>' : '')
      + '</div>';
  }
  function ctEmpSharesHtml(name){
    const {own} = ctEmpParts();
    if(!own.length) return '<div class="esh-empty"><span class="esh-eic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/></svg></span><b>هنوز سهم کارفرمایی ثبت نشده</b><small>در پروندهٔ هر کارفرما «جایگاه» را «صاحب‌کار» بگذارید و درصد سهمش را در بخش «سهام» بنویسید؛ نمودار سهم‌ها همین‌جا ساخته می‌شود.</small></div>';
    const tot = own.reduce((t, x) => t + x.sh, 0), amt = own.reduce((t, x) => t + x.sa, 0);
    let ed = false; try{ ed = canAny('ctr.contact'); }catch(e){}
    return '<div class="cf emp-sh"><div class="rc-title">سهم کارفرمایان<span class="n">' + toFa(own.length) + '</span><small style="margin-inline-start:auto;font-weight:600;color:var(--muted)">جمع ' + toFa(Math.round(tot * 100) / 100) + '٪' + (amt ? ' · ' + esc(shTmn(amt)) : '') + '</small></div>'
      + '<div class="esh-bar">' + own.filter(x => x.sh).map((x, i) => '<i style="flex:' + x.sh + ';--h:' + ((i * 67) % 360) + '" title="' + esc(x.n) + ' ' + toFa(x.sh) + '٪"></i>').join('') + (tot < 100 ? '<i class="rest" style="flex:' + (100 - tot) + '" title="تعریف‌نشده"></i>' : '') + '</div>'
      + own.slice().sort((a, b) => b.sh - a.sh).map((x, i) => '<div class="esh-r"><i class="esh-av">' + avatarHtml(x.n, 'sm', true) + '</i><span><b>' + esc(x.n) + '</b><small>' + esc([x.sn, x.sa ? shTmn(x.sa) : ''].filter(Boolean).join(' · ') || x.ro) + '</small></span>'
        + '<em>' + (x.sh ? toFa(x.sh) + '٪' : '—') + '</em>' + (ed ? '<button type="button" class="mini" data-ctcedit="' + esc(x.n) + '">ویرایش</button>' : '') + '</div>').join('')
      + (tot > 100 ? '<div class="hr-note bad">جمع سهم‌ها از ۱۰۰٪ بیشتر است.</div>' : '')
      + '</div>';
  }
  document.addEventListener('click', e => {
    const k = e.target.closest && e.target.closest('[data-ptxk]'); if(!k) return;
    const sec = k.closest('.ptx').querySelector('[data-ptxsec="' + k.dataset.ptxk + '"]'); if(!sec) return;
    sec.open = true; sec.scrollIntoView({behavior:'smooth', block:'start'});
  });
  document.addEventListener('click', e => {
    if(e.target.closest && e.target.closest('[data-admdl]')) return;
    const b = e.target.closest && e.target.closest('[data-ctpgo]'); if(!b) return;
    const [k, id] = b.dataset.ctpgo.split('¦');
    const m = document.getElementById('ctProfModal');
    if(m){ const nm = m.dataset.ctname || ''; try{ if(nm) pushNavBack('پروندهٔ ' + nm, () => openContractorProfile(nm)); }catch(err){} m.remove(); document.body.style.overflow = ''; document.body.classList.remove('ctp-open'); }
    const fm = document.getElementById('flrModal'); if(fm && !fm.hidden){ fm.hidden = true; document.body.style.overflow = ''; }
    /* سند در همان کارت شناور باز می‌شود؛ صفحهٔ زیر جابه‌جا نمی‌شود */
    const y0 = window.scrollY;
    try{ if(window.deckOpenAt && window.deckOpenAt(k, id)){ requestAnimationFrame(() => window.scrollTo(0, y0)); return; } }catch(err){}
    try{ gotoAdminItem(k, id); }catch(err){}
  });
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-rctile]'); if(!t) return;
    e.preventDefault();
    const w = t.closest('.rc-tw'); if(!w) return;
    /* دسکتاپ: فهرستِ باز در ستون باریک کارت می‌نشست و کل چیدمان خلاصه کشیده و به‌هم می‌ریخت؛
       حالا زیر همهٔ خلاصه در یک ردیف تمام‌عرض باز می‌شود */
    const scope = (window.matchMedia && matchMedia('(min-width:1180px)').matches && w.closest('.hr-pane')) || w;
    let host = w;
    if(scope !== w){ host = scope.querySelector(':scope > .rc-wide'); if(!host){ host = document.createElement('div'); host.className = 'rc-wide'; scope.appendChild(host); }
      w.querySelectorAll(':scope > [data-rcp]').forEach(p => host.appendChild(p)); }
    const k = t.dataset.rctile, pane = host.querySelector('[data-rcp="' + k + '"]'), show = pane && pane.hidden;
    host.querySelectorAll('[data-rcp]').forEach(p => { p.hidden = true; });
    w.querySelectorAll('[data-rctile]').forEach(b => b.classList.remove('on'));
    if(pane && show){ pane.hidden = false; t.classList.add('on'); if(host !== w) requestAnimationFrame(() => { try{ pane.scrollIntoView({block:'nearest'}); }catch(err){} }); }
  });
  /* زبانهٔ اسناد کارت پرونده — کاشی هر نوع سند فهرست «آخرین اسناد» را به همان نوع می‌برد؛ زدن دوباره همه */
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.cf-dpane [data-rctile^="d-"]'); if(!t) return;
    e.preventDefault(); e.stopPropagation();
    const pn = t.closest('.cf-dpane'), f = pn && pn.querySelector('.cf-feed'); if(!f) return;
    const k = t.dataset.rctile.slice(2), on = f.dataset.k !== k || !t.classList.contains('on');
    pn.querySelectorAll('[data-rctile]').forEach(b => b.classList.toggle('on', on && b.dataset.rctile === t.dataset.rctile));
    if(on) f.dataset.k = k; else delete f.dataset.k;
    const n = on ? f.querySelectorAll('.cff.k-' + k).length : f.querySelectorAll('.cff').length;
    let h = pn.querySelector('.cff-fl'); if(!h){ h = document.createElement('div'); h.className = 'cff-fl'; f.parentNode.insertBefore(h, f); }
    h.innerHTML = on ? '<span>فقط <b>' + esc((t.querySelector('u') || {}).textContent || '') + '</b> · ' + toFa(n) + ' سند</span><button type="button" data-cffclr="1">نمایش همه ✕</button>' : ''; h.hidden = !on;
  }, true);
  /* کاشی سند در خلاصه ← زبانهٔ اسناد با همان فیلتر */
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.rc-docs [data-rctile^="d-"]'); if(!t) return; e.preventDefault(); e.stopPropagation();
    const sp = t.closest('.hr-split'), tab = sp && sp.querySelector('[data-hrtab="docs"]'); if(!tab) return; tab.click();
    setTimeout(() => { const m = sp.querySelector('.cf-dpane [data-rctile="' + t.dataset.rctile + '"]'); if(m && !m.classList.contains('on')) m.click(); const pn = sp.querySelector('.cf-dpane'); if(pn) try{ pn.scrollIntoView({block: 'start', behavior: 'smooth'}); }catch(er){} }, 60); }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cffclr]'); if(!b) return; e.stopPropagation(); const pn = b.closest('.cf-dpane'), on = pn && pn.querySelector('[data-rctile].on'); if(on) on.click(); }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-cffall]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const f = b.closest('.cf-feed'); if(f) f.classList.add('all');
  }, true);
  document.addEventListener('click', e => {
    const sw = e.target.closest && e.target.closest('[data-cwksw]');
    if(sw){ e.preventDefault(); const box = sw.closest('.cwk'), k = sw.dataset.cwksw;
      box.querySelectorAll('[data-cwksw]').forEach(b => b.classList.toggle('on', b === sw));
      box.querySelectorAll('[data-cwkp]').forEach(p => { p.hidden = p.dataset.cwkp !== k; }); return; }
    const ab = e.target.closest && e.target.closest('[data-cwiall]');
    if(ab){ e.preventDefault(); const L = ab.closest('.cwk-iss'); if(L) L.classList.add('all'); ab.remove(); }
  });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cdlall]'); if(!b) return; e.preventDefault(); const L = b.closest('.ctd-log'); if(L) L.classList.add('all'); b.remove(); });
  /* مبلغ کوتاه (میلیون/میلیارد) برای نمای کلی کارفرما و مشاور */
  const ppM = v => { v = +v || 0; if(!v) return '۰'; const b = v / 1e9; return b >= 1 ? toFa(b >= 10 ? Math.round(b) : Math.round(b * 10) / 10) + ' میلیارد' : toFa(Math.round(v / 1e6)) + ' میلیون'; };
  /* نمای کلی چهرهٔ کامل کارت است: نوار زبانه‌ها پنهان می‌شود و زبانه‌های قبلی (کارکرد، مالی، اسناد، …) به‌صورت «جزئیات کامل»
     از درون همان بخش نمای کلی و از پایین فهرست کناری باز می‌شوند؛ چیزی از کارت قبلی حذف نمی‌شود */
  const PP_DET = {brief: 'sum', crew: 'work', front: 'work', fin: 'fin', docs: 'docs', qhse: 'hse', q: 'sum', obl: 'docs', loop: 'docs', dlv: 'docs', hist: 'sum', res: 'sum', cash: 'docs', ppl: 'sum'};
  /* فعلاً فقط نمای کلی دیده می‌شود (زبانه‌های قبلی در صفحه می‌مانند ولی پنهان‌اند)؛ با true شدن این، «جزئیات کامل» برمی‌گردد */
  const PP_DETAILS = false;
  function ppDetailize(sp, pn){
    if(!sp || !pn) return; sp.classList.add('pp-host'); if(!PP_DETAILS) return;
    const T = Array.from(sp.querySelectorAll(':scope > .hr-tabs > [data-hrtab]')).filter(b => b.dataset.hrtab !== 'pass' && sp.querySelector(':scope > .hr-pane[data-pane="' + b.dataset.hrtab + '"]'));
    if(!T.length) return;
    const lb = b => { const c = b.cloneNode(true); c.querySelectorAll('i,svg').forEach(x => x.remove()); return c.textContent.trim(); };
    const has = k => T.some(b => b.dataset.hrtab === k);
    const nav = pn.querySelector('.pp-nav');
    if(nav && !nav.querySelector('.pp-nvx')) nav.insertAdjacentHTML('beforeend', '<div class="pp-nvx"><small>جزئیات کامل</small>' + T.map(b => '<button type="button" data-ppdetail="' + esc(b.dataset.hrtab) + '">' + esc(lb(b)) + '<span aria-hidden="true">‹</span></button>').join('') + '</div>');
    pn.querySelectorAll('.pp-sec[data-ppsec]').forEach(x => { const k = PP_DET[x.dataset.ppsec]; const h = x.querySelector(':scope > h4');
      if(k && has(k) && h && !h.querySelector('[data-ppdetail]')) h.insertAdjacentHTML('beforeend', '<button type="button" class="pp-more" data-ppdetail="' + k + '">' + esc(lb(T.find(b => b.dataset.hrtab === k))) + ' ‹</button>'); });
    /* در هر صفحهٔ جزئیات، دکمهٔ بازگشت به نمای کلی بالای همان صفحه */
    T.forEach(b => { const pane = sp.querySelector(':scope > .hr-pane[data-pane="' + b.dataset.hrtab + '"]'); if(pane && !pane.querySelector(':scope > .pp-back'))
      pane.insertAdjacentHTML('afterbegin', '<button type="button" class="pp-back" data-ppback="1"><span aria-hidden="true">›</span>بازگشت به نمای کلی<b>' + esc(lb(b)) + '</b></button>'); });
  }
  /* کنار «نمای کلی»، نام «خلاصه» دوپهلو است؛ آن زبانه شاخص‌ها و نمودارهای بازه را دارد */
  function ppTabNames(tabs){
    const b = tabs && tabs.querySelector('[data-hrtab="sum"]'); if(!b || b.dataset.ppnm) return; b.dataset.ppnm = '1';
    const t = Array.from(b.childNodes).find(n => n.nodeType === 3 && n.nodeValue.trim() === 'خلاصه'); if(t) t.nodeValue = 'شاخص‌ها';
  }
  /* ۸۷۳ — تصاویر کار پیمانکار ته زبانهٔ «خلاصه»: عکس و فیلم‌های گزارش‌های همان بازهٔ کارت، تازه‌ترین اول؛
     با زدن هر کدام همان نمایشگر سراسری باز می‌شود. (زبانهٔ «نمای کلی» با شاخص سلامت برای پیمانکار برداشته شد.) */
  async function ctPhMount(body, name, mode, ref){
    const pane = body && body.querySelector('.hr-split.ct2 > .hr-pane[data-pane="sum"]'); if(!pane || pane.querySelector(':scope > .ct-phs')) return;
    let rows = [];
    try{
      if(mode === 'day'){ const b = await fetchBundle(ref); rows = (b.day && b.day.rows) || []; }
      else if(/^c:/.test(mode)){ const pr = mode.slice(2).split('|'); rows = (await fetchRangeFor(name, pr[1] || ref, 'c:' + pr[0])).rows || []; }
      else rows = (await fetchRangeFor(name, ref, mode)).rows || [];
    }catch(e){ rows = []; }
    if(!pane.isConnected || pane.querySelector(':scope > .ct-phs')) return;
    const P = [];
    rows.forEach(r => { if(!sameEntity(String(pick(r, F.contractor) || ''), name)) return;
      const d = dayKey(pick(r, F.date)) || '', z = String(pick(r, F.zone) || '').trim();
      try{ attachList(pick(r, F.photos)).forEach(a => { const k = ATT_KIND(a.ext); if(k === 'img' || k === 'vid') P.push({a, d, z, v: k === 'vid'}); }); }catch(e){} });
    if(!P.length) return;
    P.sort((x, y) => x.d < y.d ? 1 : x.d > y.d ? -1 : 0);
    const N = 7, S = P.slice(0, N), cap = x => [x.d ? toFa(x.d) : '', x.z].filter(Boolean).join(' · ');
    const play = '<span class="ph-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></span>';
    pane.insertAdjacentHTML('beforeend', '<section class="ct-phs"><div class="rc-title">تصاویر کار<small>' + toFa(P.length) + ' تصویر در این بازه</small></div>'
      + '<div class="ct-phg" data-fvl="' + esc(P.map(x => x.a.full).join('\n')) + '" data-fvtitle="' + esc(name) + '">'
      + S.map((x, i) => '<button type="button" class="ct-ph' + (i ? '' : ' cv') + (x.v ? ' vid' : '') + '" data-fv="' + i + '" title="' + esc(cap(x)) + '">'
        + (x.v ? play : wsImgFull(x.a))
        + (i ? '' : '<small>' + esc(cap(x)) + '</small>')
        + (i === S.length - 1 && P.length > N ? '<em>+' + toFa(P.length - N) + '</em>' : '') + '</button>').join('')
      + '</div></section>');
  }
  /* نمای کلی کارفرما و مشاور/طراح: همان قالب نمای کلی پیمانکار با شاخص‌ها و بخش‌های مخصوص هر طرف.
     کارفرما: صف تصمیم‌ها، تعهد در برابر واریز، تعهدات صورتجلسه‌ها. مشاور/طراح: زمان بررسی، نتیجه‌ها، صف، چرخهٔ اصلاح، تحویل رشته‌ها */
  const PX_DIM = {
    emp: [['resp', 'پاسخ‌گویی', '#7a5bb0'], ['pay', 'پرداخت', '#d89a2b'], ['obl', 'تعهدات', '#2f7fa8']],
    cons: [['speed', 'سرعت بررسی', '#7a5bb0'], ['qual', 'نتیجهٔ بررسی', '#2f9a6a'], ['queue', 'صف فعلی', '#e5484d'], ['dlv', 'تحویل نقشه‌ها', '#2f7fa8']]
  };
  const pxClamp = v => Math.max(0, Math.min(100, Math.round(v)));
  const pxMonth = d => { const s = String(toEn ? toEn(d || '') : d || '').replace(/-/g, '/'); const m = s.match(/(\d{4})\/(\d{1,2})/); return m ? m[1] + '/' + ('0' + m[2]).slice(-2) : ''; };
  function pxData(name){
    const t = (ctrTypeOf(name) || 'cons') === 'cons' ? 'cons' : 'emp', S = ctPartyStints(name), Dc = ctPartyDocs(name);
    const tone = x => (x.lim && x.days != null) ? (x.days > x.lim[1] ? 'al' : x.days > x.lim[0] ? 'wr' : '') : '';
    const now = S.filter(x => x.open).map(x => Object.assign({kind: 'design'}, x));
    if(t === 'emp'){ try{ (adminAll || []).forEach(a => { if((a.kind !== 'statement' && a.kind !== 'contract') || !a.row) return;
      if(String(pick(a.row,AD.review) || '') !== 'بررسی کارفرما') return;
      let dd = null; try{ dd = rvEmployerDays(a.row); }catch(e){}
      now.push({kind: a.kind, row: a.row, id: pick(a.row,AD.id), open: true, days: dd, lim: [7, 14],
        t: a.kind === 'statement' ? 'صورت وضعیت ' + (pick(a.row,AD.sNo) ? toFa(pick(a.row,AD.sNo)) + ' — ' : '') + (pick(a.row,AD.sParty) || pick(a.row,AD.sName) || '') : (pick(a.row,AD.cTitle) || 'قرارداد') + (pick(a.row,AD.cParty) ? ' — ' + pick(a.row,AD.cParty) : ''),
        amt: a.kind === 'statement' ? (function(){ try{ return moneyNum2(pick(a.row, AD.sAmount)); }catch(e){ return 0; } })() : 0}); }); }catch(e){} }
    now.forEach(x => { x.tone = tone(x); });
    now.sort((p, q) => (q.days || 0) - (p.days || 0));
    const done = S.filter(x => !x.open && x.days != null);
    const avg = done.length ? Math.round(done.reduce((p, x) => p + x.days, 0) / done.length) : null;
    const R = {A: 0, B: 0, C: 0, D: 0}; S.forEach(x => { if(x.res === 'IFC') R.A++; else if(R[x.res] != null) R[x.res]++; });
    const D = {t, name, now, avg, done, R, S};
    if(t === 'emp'){
      /* تعهد در برابر واریز: همهٔ صورت وضعیت‌های پروژه، ماه‌به‌ماه */
      let St = []; try{ St = ctrAllStatements(); }catch(e){}
      const M = new Map(); St.forEach(s => { const k = pxMonth(s.d); if(!k) return; const o = M.get(k) || {amt: 0, paid: 0}; o.amt += +s.amt || 0; o.paid += +s.paid || 0; M.set(k, o); });
      D.months = Array.from(M.entries()).sort((a, b) => a[0].localeCompare(b[0])).slice(-6);
      D.billed = St.reduce((p, s) => p + (+s.amt || 0), 0); D.paid = St.reduce((p, s) => p + (+s.paid || 0), 0);
      D.unpaid = St.filter(s => !s.done && (+s.amt || 0) > (+s.paid || 0)).length;
      /* تعهدات صورتجلسه‌ها: بندهایی که مسئول انجام یا پیگیری‌اش همین طرف است */
      D.obl = Dc.filter(x => x.kind === 'minute' && (x.rel === 'مسئول انجام' || x.rel === 'مسئول پیگیری')).map(x => {
        let ok = false, late = null; try{ ok = mnDone(x.row); }catch(e){} try{ late = daysSince(pick(x.row, AD.mDate)); }catch(e){}
        return {id: x.id, t: x.t || 'بند صورتجلسه', ok, due: pick(x.row, AD.mDate) || '', late: !ok && late != null && late > 0 ? late : 0, rel: x.rel}; });
    }else{
      /* مدارک طراحی‌ای که این طرف ارسال‌کننده‌شان است (طراح) */
      const nk = (function(){ try{ return nameKey(ctrCanon(name)); }catch(e){ return ''; } })();
      const mineD = (adminAll || []).filter(a => a.kind === 'design' && a.row && nk && nameKey(ctrCanon(pick(a.row, AD.dParty) || '')) === nk).map(a => a.row);
      const seen = new Map(); mineD.forEach(r => seen.set(String(pick(r, AD.id) || Math.random()), r)); S.forEach(x => { const k = String(x.id || ''); if(k && !seen.has(k)) seen.set(k, x.row); });
      D.loops = Array.from(seen.values()).map(r => { let V = []; try{ V = dsRevsOf(r) || []; }catch(e){}
        const codes = V.map(rv => { const L = (rv.log || []).filter(y => y && y.st && DS_CODE[y.st]); return L.length ? DS_CODE[L[L.length - 1].st] : ''; });
        return {id: pick(r, AD.id), t: pick(r, AD.dTitle) || 'سند طراحی', no: pick(r, AD.dNo) || '', n: V.length, codes}; })
        .filter(x => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 6);
      const G = new Map(); mineD.forEach(r => { let st = ''; try{ st = dqCls(dqSt(r)); }catch(e){}
        String(pick(r, AD.dDisc) || 'بدون رشته').split(/[،,|]/).map(v => v.trim()).filter(Boolean).forEach(d => { const o = G.get(d) || {t: 0, ok: 0, q: 0}; o.t++; if(st === 'ok') o.ok++; else if(st === 'q') o.q++; G.set(d, o); }); });
      D.disc = Array.from(G.entries()).sort((a, b) => b[1].t - a[1].t).slice(0, 8);
      D.nDes = mineD.length; D.nOk = Array.from(G.values()).reduce((p, o) => p + o.ok, 0);
      D.hist = [[0, 3, '۰–۳'], [4, 7, '۴–۷'], [8, 14, '۸–۱۴'], [15, 21, '۱۵–۲۱'], [22, 1e9, '۲۲+']].map(b => [b[2], done.filter(x => x.days >= b[0] && x.days <= b[1]).length, b[0]]);
    }
    return D;
  }
  function pxScore(D){
    const S = {}, Y = {};
    const late = D.now.filter(x => x.tone === 'al').length, warn = D.now.filter(x => x.tone === 'wr').length;
    if(D.t === 'emp'){
      if(!D.now.length || D.now.some(x => x.days != null)) S.resp = pxClamp(100 - late * 18 - warn * 7); Y.resp = [['سند منتظر تصمیم', toFa(D.now.length)], ['گذشته از مهلت', late ? '−' + toFa(late * 18) : ''], ['نزدیک مهلت', warn ? '−' + toFa(warn * 7) : '']];
      if(D.billed){ const p = D.paid / D.billed * 100; S.pay = pxClamp(p); Y.pay = [['پرداخت‌شده از کل صورت وضعیت‌ها', toFa(Math.round(p)) + '٪'], ['صورت وضعیت پرداخت‌نشده', toFa(D.unpaid)]]; }
      if(D.obl.length){ const ok = D.obl.filter(x => x.ok).length, lt = D.obl.filter(x => x.late).length; S.obl = pxClamp(ok / D.obl.length * 100 - lt * 5);
        Y.obl = [['بند انجام‌شده', toFa(ok) + ' از ' + toFa(D.obl.length)], ['بند گذشته از موعد', lt ? '−' + toFa(lt * 5) : '']]; }
    }else{
      if(D.avg != null){ S.speed = pxClamp(D.avg <= 7 ? 100 : 100 - (D.avg - 7) * 100 / 21); Y.speed = [['میانگین هر بررسی', toFa(D.avg) + ' روز'], ['هدف', '۷ روز یا کمتر']]; }
      const rT = D.R.A + D.R.B + D.R.C + D.R.D; if(rT){ S.qual = pxClamp((D.R.A + D.R.B) / rT * 100); Y.qual = [['تأیید یا مشروط', toFa(D.R.A + D.R.B) + ' از ' + toFa(rT)], ['اصلاح یا رد', toFa(D.R.C + D.R.D)]]; }
      if(D.done.length || D.now.some(x => x.days != null)){ S.queue = pxClamp(100 - late * 18 - warn * 7); Y.queue = [['الان در صف', toFa(D.now.length)], ['گذشته از مهلت', late ? '−' + toFa(late * 18) : ''], ['نزدیک مهلت', warn ? '−' + toFa(warn * 7) : '']]; }
      if(D.nDes){ S.dlv = pxClamp(D.nOk / D.nDes * 100); Y.dlv = [['نقشهٔ تأییدشده', toFa(D.nOk) + ' از ' + toFa(D.nDes)]]; }
    }
    const v = Object.values(S); return {S, Y, all: v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null};
  }
  function pxHtml(D){
    const DIM = PX_DIM[D.t === 'emp' ? 'emp' : 'cons'], sc = pxScore(D);
    const C = 2 * Math.PI * 34, dims = DIM.filter(x => sc.S[x[0]] != null), seg = dims.length ? C / dims.length : 0;
    const ring = '<svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" class="pp-rb"/>' + dims.map((x, i) => '<circle cx="42" cy="42" r="34" data-dm="' + x[0] + '" stroke="' + x[2] + '" stroke-dasharray="' + (sc.S[x[0]] / 100 * (seg - 3)).toFixed(1) + ' ' + C.toFixed(1) + '" stroke-dashoffset="' + (-i * seg).toFixed(1) + '"/>').join('') + '</svg>';
    const them = D.t === 'emp' ? 'کارفرما' : 'مشاور';
    const late = D.now.filter(x => x.tone === 'al').length;
    const chip = D.now.length ? '<span class="pp-live' + (late ? ' al' : '') + '"><i></i>' + toFa(D.now.length) + ' سند الان نزد ' + them + (late ? ' · ' + toFa(late) + ' گذشته از مهلت' : '') + '</span>' : '<span class="pp-live off">سندی منتظر ' + them + ' نیست</span>';
    const sec = (k, t, sub, body) => '<section class="pp-sec" data-ppsec="' + k + '"><h4>' + t + (sub ? '<small>' + sub + '</small>' : '') + '</h4>' + body + '</section>';
    const SEC = D.t === 'emp'
      ? [['q', 'صف تصمیم‌ها', D.now.length], ['cash', 'تعهد و واریز'], ['obl', 'تعهدات جلسه‌ها', D.obl.filter(x => !x.ok).length]]
      : [['hist', 'زمان بررسی'], ['res', 'نتیجهٔ بررسی‌ها'], ['q', 'صف فعلی', D.now.length], ['loop', 'چرخهٔ اصلاح', D.loops.length], ['dlv', 'تحویل رشته‌ها']]
        .filter(x => (x[0] !== 'hist' || D.done.length) && (x[0] !== 'res' || D.R.A + D.R.B + D.R.C + D.R.D) && (x[0] !== 'dlv' || D.disc.length));
    const docRow = x => '<div class="pp-dc" data-ppdoc="' + esc(x.kind || 'design') + '|' + esc(x.id || '') + '"><span>' + esc(String(x.t || '').slice(0, 70)) + (x.amt ? ' · ' + esc(ppM(x.amt)) + ' تومان' : '') + '</span>' + (x.days != null ? '<em class="' + x.tone + '">' + toFa(x.days) + ' روز</em>' : '') + '</div>';
    let h = '<div class="pp px">';
    h += '<div class="pp-cv art"><div class="pp-cvt">' + chip + '</div></div>';
    h += '<div class="pp-hs"><div class="pp-ring">' + ring + '<b>' + (sc.all == null ? '—' : toFa(sc.all)) + '</b></div><div class="pp-hsb"><div class="pp-hsh"><b>' + (D.t === 'emp' ? 'شاخص همکاری کارفرما' : 'شاخص عملکرد مشاور') + '</b><small>برای دیدن دلیل، هر بُعد را بزنید</small></div><div class="pp-dims">'
      + dims.map(x => '<button type="button" data-ppdim="' + x[0] + '"><i style="background:' + x[2] + '"></i>' + x[1] + '<b>' + toFa(sc.S[x[0]]) + '</b></button>').join('') + '</div>'
      + dims.map(x => '<div class="pp-why" data-ppwhy="' + x[0] + '" hidden><h5>چرا «' + x[1] + '» ' + toFa(sc.S[x[0]]) + ' شد؟</h5>' + (sc.Y[x[0]] || []).filter(y => y[1]).map(y => '<div><span>' + esc(y[0]) + '</span><em class="' + (/^−/.test(y[1]) ? 'm' : '') + '">' + esc(y[1]) + '</em></div>').join('') + '</div>').join('')
      + (dims.length ? '' : '<div class="pp-emp">هنوز دادهٔ کافی برای شاخص ثبت نشده است.</div>') + '</div></div>';
    h += '<div class="pp-bd"><nav class="pp-nav">' + SEC.map((x, i) => '<button type="button" data-ppgo="' + x[0] + '"' + (i ? '' : ' class="on"') + '>' + x[1] + (x[2] ? '<u>' + toFa(x[2]) + '</u>' : '') + '</button>').join('') + '</nav><div class="pp-mn">';
    const qBody = D.now.length ? '<div class="pp-ls px-q">' + D.now.slice(0, 12).map(docRow).join('') + '</div>' + (D.now.length > 12 ? '<div class="pp-emp">و ' + toFa(D.now.length - 12) + ' سند دیگر در زبانهٔ «خلاصه»</div>' : '') : '<div class="pp-emp">الان سندی منتظر ' + them + ' نیست. ✓</div>';
    if(D.t === 'emp'){
      h += sec('q', 'صف تصمیم‌های کارفرما', 'قدیمی‌ترین اول · رنگ = گذشتن از مهلت بررسی', qBody);
      { const mx = Math.max(1, ...D.months.map(m => Math.max(m[1].amt, m[1].paid)));
        h += sec('cash', 'تعهد در برابر واریز', 'صورت وضعیت‌های کل پروژه به تفکیک ماه', D.months.length ? '<div class="px-cash">' + D.months.map(m => '<div><span class="px-bars"><i class="a" style="height:' + (m[1].amt / mx * 100).toFixed(0) + '%" title="مبلغ صورت وضعیت‌ها ' + esc(ppM(m[1].amt)) + '"></i><i class="p" style="height:' + (m[1].paid / mx * 100).toFixed(0) + '%" title="پرداخت‌شده ' + esc(ppM(m[1].paid)) + '"></i></span><small>' + esc(toFa(m[0])) + '</small></div>').join('') + '</div><div class="px-lg"><span><i class="a"></i>مبلغ صورت وضعیت‌ها</span><span><i class="p"></i>پرداخت‌شده</span></div>'
          + '<div class="pp-kp"><div><small>جمع صورت وضعیت‌ها</small><b>' + ppM(D.billed) + '</b></div><div><small>پرداخت‌شده</small><b>' + ppM(D.paid) + '</b></div><div><small>مانده</small><b class="' + (D.billed - D.paid > 0 ? 'wr' : '') + '">' + ppM(Math.max(0, D.billed - D.paid)) + '</b></div><div><small>صورت وضعیت پرداخت‌نشده</small><b>' + toFa(D.unpaid) + '</b></div></div>'
          : '<div class="pp-emp">صورت وضعیتی در پروژه ثبت نشده.</div>'); }
      { const O = D.obl.slice().sort((a, b) => (a.ok - b.ok) || (b.late - a.late));
        h += sec('obl', 'تعهدات کارفرما از صورتجلسه‌ها', D.obl.length ? toFa(D.obl.filter(x => x.ok).length) + ' از ' + toFa(D.obl.length) + ' بند انجام شده' : '', O.length ? '<div class="pp-ls">' + O.slice(0, 10).map(x => '<div class="pp-dc" data-ppdoc="minute|' + esc(x.id || '') + '"><span>' + (x.ok ? '✓ ' : '') + esc(String(x.t).slice(0, 80)) + '</span><em class="' + (x.ok ? '' : x.late ? 'al' : 'wr') + '">' + (x.ok ? 'انجام شد' : x.late ? toFa(x.late) + ' روز تأخیر' : (x.due ? 'موعد ' + esc(toFa(x.due)) : 'باز')) + '</em></div>').join('') + '</div>' : '<div class="pp-emp">بندی از صورتجلسه‌ها به نام کارفرما ثبت نشده.</div>'); }
    }else{
      { const mx = Math.max(1, ...D.hist.map(b => b[1]));
        if(D.done.length) h += sec('hist', 'زمان بررسی هر سند', D.avg != null ? 'میانگین ' + toFa(D.avg) + ' روز در ' + toFa(D.done.length) + ' بررسی' : '', D.done.length ? '<div class="px-hist">' + D.hist.map(b => '<div><b>' + toFa(b[1]) + '</b><span><i class="' + (b[2] >= 15 ? 'al' : b[2] >= 8 ? 'wr' : '') + '" style="height:' + (b[1] / mx * 100).toFixed(0) + '%"></i></span><small>' + b[0] + ' روز</small></div>').join('') + '</div>' : '<div class="pp-emp">هنوز بررسی تمام‌شده‌ای ثبت نشده.</div>'); }
      { const R = D.R, rT = R.A + R.B + R.C + R.D;
        if(rT) h += sec('res', 'نتیجهٔ بررسی‌ها', rT ? toFa(rT) + ' نتیجه' : '', rT ? '<div class="ptx-res"><div class="ptx-rbar">' + ['A','B','C','D'].filter(k => R[k]).map(k => '<span class="r-' + k + '" style="flex:' + R[k] + '"></span>').join('') + '</div><div class="ptx-rl">' + [['A','تأیید'],['B','مشروط'],['C','اصلاح'],['D','رد']].map(([k, l]) => '<span class="r-' + k + '"><i></i>' + l + ' <b>' + toFa(R[k]) + '</b></span>').join('') + '</div></div>' : '<div class="pp-emp">نتیجه‌ای ثبت نشده.</div>'); }
      h += sec('q', 'صف فعلی به ترتیب قدمت', 'رنگ = گذشتن از مهلت بررسی', qBody);
      h += sec('loop', 'چرخهٔ اصلاح نقشه‌ها', 'نقشه‌هایی که بیش از یک ویرایش داشته‌اند', D.loops.length ? '<div class="pp-ls">' + D.loops.map(x => '<div class="pp-dc" data-ppdoc="design|' + esc(x.id || '') + '"><span><b dir="ltr">' + esc(x.no) + '</b> ' + esc(String(x.t).slice(0, 50)) + '</span><span class="px-rv">' + x.codes.map((c, i) => '<i class="r-' + (c === 'IFC' ? 'A' : c || 'n') + '" title="Rev ' + i + (c ? ': ' + c : '') + '">' + (c || '·') + '</i>').join('') + '</span></div>').join('') + '</div>' : '<div class="pp-emp">نقشه‌ای بیش از یک بار به اصلاح نرفته. ✓</div>');
      if(D.disc.length) h += sec('dlv', 'پیشرفت تحویل نقشه‌ها', D.nDes ? toFa(D.nOk) + ' از ' + toFa(D.nDes) + ' نقشه تأیید شده' : '', D.disc.length ? '<div class="pp-fl">' + D.disc.map(([d, o]) => '<div><span>' + esc(d) + '</span><em><i style="width:' + (o.t ? o.ok / o.t * 100 : 0).toFixed(0) + '%"></i></em><b>' + toFa(o.ok) + ' / ' + toFa(o.t) + '</b></div>').join('') + '</div>' : '<div class="pp-emp">نقشه‌ای با نام این طرف ثبت نشده.</div>');
    }
    h += '</div></div></div>';
    return h;
  }
  /* زبانهٔ «نمای کلی» برای کارفرما و مشاور، مثل پیمانکار */
  function pxMount(body, name, open){
    const sp = body && body.querySelector('.hr-split.ct2'); if(!sp || sp.querySelector(':scope > .hr-pane[data-pane="pass"]')) return;
    const tabs = sp.querySelector(':scope > .hr-tabs'); if(!tabs) return;
    let H = ''; try{ H = pxHtml(pxData(name)); }catch(e){ return; }
    tabs.insertAdjacentHTML('afterbegin', '<button type="button" data-hrtab="pass"><svg class="tbi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10" r="3"/><path d="M8.5 17h7"/></svg>نمای کلی</button>');
    const pn = document.createElement('div'); pn.className = 'hr-pane'; pn.dataset.pane = 'pass'; pn.innerHTML = H;
    const first = sp.querySelector(':scope > .hr-pane'); if(first) first.parentNode.insertBefore(pn, first); else sp.appendChild(pn);
    try{ ppDetailize(sp, pn); ppTabNames(tabs); }catch(e){}
    if(open || !PP_DETAILS) tabs.querySelector('[data-hrtab="pass"]').click();
  }
  window.pxMount = pxMount;
  document.addEventListener('click', e => {
    const dt = e.target.closest && e.target.closest('[data-ppdetail],[data-ppback]'); if(!dt) return;
    const sp = dt.closest('.hr-split'); if(!sp) return;
    const k = dt.dataset.ppback ? 'pass' : dt.dataset.ppdetail, tb = sp.querySelector(':scope > .hr-tabs > [data-hrtab="' + k + '"]'); if(!tb) return;
    e.preventDefault(); tb.click();
    const sc = sp.closest('.ct-body') || sp; try{ (sp.closest('.mc-body,.ct-card') || sc).scrollTo({top: 0}); sp.scrollIntoView({block: 'start'}); }catch(e2){}
  });
  document.addEventListener('click', e => {
    const pp = e.target.closest && e.target.closest('.pp'); if(!pp) return;
    const dm = e.target.closest('[data-ppdim]');
    if(dm){ const k = dm.dataset.ppdim, on = !dm.classList.contains('on');
      pp.querySelectorAll('[data-ppdim]').forEach(b => b.classList.toggle('on', on && b === dm));
      pp.querySelectorAll('[data-ppwhy]').forEach(w => { w.hidden = !(on && w.dataset.ppwhy === k); });
      pp.querySelectorAll('.pp-ring circle[data-dm]').forEach(c => c.style.opacity = on && c.dataset.dm !== k ? '.22' : '');
      return; }
    const go = e.target.closest('[data-ppgo]');
    if(go){ const s = pp.querySelector('[data-ppsec="' + go.dataset.ppgo + '"]'); if(s){ s.scrollIntoView({behavior: 'smooth', block: 'start'}); s.classList.remove('pp-fl2'); void s.offsetWidth; s.classList.add('pp-fl2'); }
      pp.querySelectorAll('.pp-nav [data-ppgo]').forEach(b => b.classList.toggle('on', b.dataset.ppgo === go.dataset.ppgo)); return; }
    const dc = e.target.closest('[data-ppdoc]');
    if(dc){ const [k, id] = dc.dataset.ppdoc.split('|'); try{ if(window.admOpenById) window.admOpenById(k, id); else if(typeof openAdminCard === 'function') openAdminCard(k, id); }catch(e2){} }
  });

  async function openContractorProfile(name){
    /* بدون نام، پنجره‌ای باز نمی‌شود: پیش از این کارتِ بی‌عنوان
       باز می‌شد و کاربر فکر می‌کرد پروندهٔ پیمانکار خالی است. */
    const nm0 = String(name == null ? '' : name).trim();
    if(!nm0) return;
    name = nm0;
    try{ window.sbRecent && window.sbRecent({t: 'c', n: name}); }catch(e){}
    const old = document.getElementById('ctProfModal');
    if(old) old.remove();

    const bg = document.createElement('div');
    bg.id = 'ctProfModal';
    bg.className = 'modal-bg';
    bg.dataset.ctname = name;
    const als = (() => { try{ const sq = v => String(v || '').replace(/[\s\u200c\u200f\u200e]+/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک'); const k0 = sq(name);
       return aliasesOf(name).filter(a => a !== name && sq(a) !== k0); }catch(e){ return []; } })();
    const pty0 = (function(){ try{ return ctrTypeOf(name) || 'ctr'; }catch(e){ return 'ctr'; } })();
    bg.innerHTML = '<div class="modal-card ct-card ct4 ct-t-' + pty0 + '" style="--h:' + (function(){ try{ return pjHue(PJ.cur); }catch(e){ return 205; } })() + '">'
      + '<div class="mc-head"><b class="mc-title"><span class="ct-nm' + (String(name).length > 38 ? ' xl' : String(name).length > 24 ? ' l' : '') + '" title="' + esc(name) + '">' + esc(name) + '</span></b>'
      /* پروندهٔ پیمانکار و (برای مشاور و کارفرما) دکمهٔ تماس، کنار دکمهٔ بستن؛ بخش یادداشت پایین کارت حذف شد */
      /* دکمهٔ تماس برای همه (پیمانکار، مشاور، کارفرما) در یک جا: سربرگ پنجره */
      +   (function(){ try{ return ctcMiniHtml(name); }catch(e){ return ''; } })()
      +   (function(){ try{ return can('ctr.contact') ? '<button type="button" class="ico-btn ct-hfile" data-ctcedit="' + esc(name) + '" title="پروندهٔ پیمانکار: نام، قراردادها و تماس" aria-label="پروندهٔ پیمانکار"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9.5" cy="11" r="2.3"/><path d="M6 16.5c.7-1.7 2-2.6 3.5-2.6s2.8.9 3.5 2.6M15 10h3M15 13.5h3"/></svg></button>' : ''; }catch(e){ return ''; } })()
      +   '<button type="button" class="ico-btn" data-ctx aria-label="بستن" title="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + (als.length
          ? '<div class="ct-alias2" data-ctalx="1" role="button" tabindex="0" title="نام‌هایی که در گزارش‌ها برای همین پیمانکار نوشته شده">با نام‌های' + (als.length > 1 ? ' (' + toFa(als.length) + ')' : '') + ': ' + als.map(a => esc(a)).join('، ') + '</div>'
          : '')
      + '<div class="ct-body"><div class="empty">در حال دریافت گزارش‌ها…</div></div>'
      + '</div>';
    document.body.appendChild(bg);
    document.body.style.overflow = 'hidden';
    document.body.classList.add('ctp-open');
    /* دسکتاپ — عددهای کلیدی در ستون شناسنامه (مثل کارت پرسنل)، هر بار که بدنه دوباره ساخته شد */
    try{ const mq = window.matchMedia('(min-width:1100px)'); const mv = () => { if(!mq.matches) return; const st = bg.querySelector('.ct-body > .ct-stats'), hd = bg.querySelector('.mc-head'); if(st && hd) hd.appendChild(st); };
      mv(); new MutationObserver(mv).observe(bg, {childList: true, subtree: true}); }catch(e){}

    // ---- راه خروج همین اول ساخته می‌شود، پیش از هر انتظاری ----
    // شنونده هنگام بستن از هر مسیری پاک می‌شود، نه فقط با کلید Escape
    const close = () => {
      document.removeEventListener('keydown', onEsc);
      bg.remove();
      document.body.style.overflow = '';
      document.body.classList.remove('ctp-open');
    };
    bg.addEventListener('click', ev => {
      if(ev.target === bg || ev.target.closest('[data-ctx]')){ close(); return; }
      const alx = ev.target.closest('[data-ctalx]'); if(alx){ alx.classList.toggle('open'); return; }
      const ss = ev.target.closest('.subsec > .subsec-head');
      if(ss){
        const op = ss.parentElement.classList.toggle('open');
        const a3 = ss.querySelector('.ss-ar');
        if(a3) a3.textContent = op ? '▴' : '▾';
      }
    });
    function onEsc(ev){ if(ev.key === 'Escape') close(); }
    document.addEventListener('keydown', onEsc);

    /* سربرگ v4 — زیر نام یک خط: برچسب نقش، «مالک هم هست» و نماینده‌ها */
    const ct4Head = () => {
      const t = bg.querySelector('.mc-title'); if(!t) return;
      let m = t.querySelector('.ct4-meta');
      if(!m){ m = document.createElement('span'); m.className = 'ct4-meta'; t.appendChild(m); }
      t.querySelectorAll(':scope > small, :scope > .ct-ownb').forEach(x => m.appendChild(x));
      /* رشته به‌صورت چیپ کنار نقش (نه نشان روی عکس) — کلیک = صفحهٔ «رشته‌ها و نشان‌ها» */
      /* رشته فقط برای پیمانکار؛ کارفرما، مالک، مشاور و تأمین‌کننده چیپ رشته ندارند */
      let tyD = ''; try{ tyD = ctrTypeOf(name) || ''; }catch(e){}
      try{ if(!m.querySelector('.ct-dsc') && (!tyD || tyD === 'ctr')){ const ic = ctrDiscInfo(name) || window.discIcon((m.querySelector(':scope > small') || {}).textContent || '');
        m.insertAdjacentHTML('afterbegin', ic ? '<button type="button" class="ct-dsc" style="--dh:' + ic.h + '" data-discfor="' + esc(name) + '" title="رشته — برای تغییر بزنید">' + ic.svg + '<span>' + esc(ic.t) + '</span></button>'
          : '<button type="button" class="ct-dsc none" data-discfor="' + esc(name) + '" title="تعیین رشته">+ رشته</button>'); } }catch(e){}
      const rp = bg.querySelector('.ct-card > .ct-rep'); if(rp) m.appendChild(rp);
      /* برچسب نوع طرف بالای نام — پیمانکار، کارفرما، مشاور، مالک یا تأمین‌کننده یک‌نگاه معلوم است */
      try{ if(!t.querySelector(':scope > .ct-ty')){ const ty = tyD || 'ctr';
        t.insertAdjacentHTML('afterbegin', '<span class="ct-ty" data-ty="' + esc(ty) + '"><i></i>' + esc(ctrTypeLabel(ty)) + '</span>'); } }catch(e){}
      /* نقش زیر نام اگر همان نوع را تکرار کند («تیم کارفرما» زیر برچسب «کارفرما»، «پیمانکار» زیر «پیمانکار») حذف می‌شود */
      try{ const ty = tyD || 'ctr', w0 = String(ctrTypeLabel(ty)).split(/[\s\/]+/)[0], sm = m.querySelector(':scope > small');
        if(sm && w0 && sm.textContent.indexOf(w0) !== -1) sm.remove(); }catch(e){}
    };
    /* نمای کلی (وضعیت، بازه، چهار شاخص) از زبانهٔ خلاصه بالای زبانه‌ها می‌رود و روی همهٔ زبانه‌ها می‌ماند؛ داخل همان .hr-split تا دکمه‌ها کار کنند */
    const ct4Ov = () => {
      const sp = body && body.querySelector('.hr-split.ct2'); if(!sp) return;
      const sm = sp.querySelector(':scope > .hr-pane[data-pane="sum"]');
      const v = sm && sm.querySelector(':scope > .ctv-row'), k = sm && sm.querySelector(':scope > .hrk-row'), rg = sp.querySelector(':scope > .hr-rng2');
      if(!v && !k) return;
      /* بالای زبانه‌ها فقط بازهٔ زمانی؛ کاشی‌های وضعیت و شاخص‌ها زیرمجموعهٔ «خلاصه» (اول همان زبانه) */
      const ov = document.createElement('div'); ov.className = 'ct4-ov';
      const hd = document.createElement('div'); hd.className = 'ct4-ovh';
      if(rg) hd.appendChild(rg);
      ov.appendChild(hd);
      sp.insertBefore(ov, sp.firstChild);
      const ov2 = document.createElement('div'); ov2.className = 'ct4-ov ct4-sum';
      const hd2 = document.createElement('div'); hd2.className = 'ct4-ovh';
      if(v){ hd2.appendChild(v); ov2.appendChild(hd2); } if(k) ov2.appendChild(k);
      sm.insertBefore(ov2, sm.firstChild);
      /* آیکون زبانه‌ها */
      const TI = {sum:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>', work:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', fin:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>', docs:'<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'};
      sp.querySelectorAll(':scope > .hr-tabs > [data-hrtab]').forEach(b => { const d = TI[b.dataset.hrtab]; if(d && !b.querySelector('svg.tbi')) b.insertAdjacentHTML('afterbegin', '<svg class="tbi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'); });
    };
    /* مشاور و کارفرما گزارش کارگاهی ندارند: کارتشان بی‌درنگ ساخته می‌شود، بی انتظار برای دریافت گزارش‌ها */
    {
      const pt0 = (function(){ try{ return ctrTypeOf(name); }catch(e){ return ''; } })();
      if(pt0 === 'cons' || pt0 === 'emp' || pt0 === 'own'){
        const ttl0 = bg.querySelector('.mc-head'), body0 = bg.querySelector('.ct-body');
        try{ if(ttl0){ ttl0.insertAdjacentHTML('afterbegin', ctAvaHtml(name)); bg.querySelector('.mc-title').insertAdjacentHTML('beforeend', '<small>' + esc(ctrRoleLabel(name)) + '</small>'); } try{ const ob = ctOwnBadge(name); if(ob) bg.querySelector('.mc-title').insertAdjacentHTML('beforeend', ob); }catch(e2){} }catch(e){}
        if(body0){ body0.classList.add('ct-ready'); } if(body0) body0.innerHTML = ctPartyHtml(name) + (window.arcGenFor ? window.arcGenFor(name) : '') + (window.pjOfPartyHtml ? window.pjOfPartyHtml(name) : ''); try{ if(body0) pxMount(body0, name, true); }catch(e){}
        ct4Head();
        return;
      }
    }
    /* مستقل از بازه و روزِ باز در گزارش: پیش‌فرض ۳۰ روزِ منتهی به امروز */
    const ctRef = todayShamsi();
    let card = null;
    try{ card = await hrCardFor(name, 'month', ctRef); }catch(e){ card = null; }
    if(!card){ try{ card = await findHrCard(name); }catch(e){ card = null; } }
    if(!document.body.contains(bg)) return;      // کاربر زودتر بسته است

    const body = bg.querySelector('.ct-body');
    /* محتوای رسیده جای «در حال دریافت» را نرم می‌گیرد (یک بار؛ بازسازی‌های بعدی چشمک نمی‌زنند) */
    if(body) body.classList.add('ct-ready');
    const ttl = bg.querySelector('.mc-head');
    if(ttl && card) ttl.insertAdjacentHTML('afterbegin', ctAvaHtml(name));
    if(ttl){ try{ const rr = ctRepRow(name); if(rr) ttl.insertAdjacentHTML('afterend', rr); }catch(e){} }
    const tag0 = card && card.querySelector('.hv-tag');
    if(ttl && tag0) bg.querySelector('.mc-title').insertAdjacentHTML('beforeend', '<small>' + esc(tag0.textContent) + '</small>');
    else if(ttl){ try{ bg.querySelector('.mc-title').insertAdjacentHTML('beforeend', '<small>' + esc(ctrRoleLabel(name)) + '</small>'); }catch(e){} }
    if(ttl){ try{ const ob = ctOwnBadge(name); if(ob) bg.querySelector('.mc-title').insertAdjacentHTML('beforeend', ob); }catch(e){} }
    if(ttl && !card) ttl.insertAdjacentHTML('afterbegin', ctAvaHtml(name));

    /* بازهٔ کارکرد: امروز، ۷ روز یا ۳۰ روز. کارت با دادهٔ همان بازه از
       نو ساخته می‌شود و زبانهٔ باز (خلاصه، کارکرد، مالی) سر جایش می‌ماند. */
    let ctMode = 'month';
    const rangeBar = () => '<div class="hr-rng2 ct-rng0">' + window.ctRangeHtml(ctMode) + '</div>';
    const paint = (cd, keepTab) => {
      if(!body) return;
      const hv = cd && cd.querySelector('.hv-stats');
      const sp = cd && cd.querySelector('.hr-split');
      const pt = (function(){ try{ return ctrTypeOf(name); }catch(e){ return ''; } })();
      if(pt === 'cons' || pt === 'emp' || pt === 'own'){ body.innerHTML = ctPartyHtml(name) + (window.arcGenFor ? window.arcGenFor(name) : '') + (window.pjOfPartyHtml ? window.pjOfPartyHtml(name) : ''); try{ pxMount(body, name, !keepTab); }catch(e){} return; }
      body.innerHTML = ((cd && sp)
        ? (hv ? '<div class="ct-stats">' + hv.innerHTML + '</div>' : '')
          + '<div class="hr-split hr2 ct2">' + sp.innerHTML + '</div>'
        : (function(){
            const t = ctrTypeOf(name);
            return (t === 'cons' || t === 'emp' || t === 'own') ? ctPartyHtml(name)
              : rangeBar() + '<div class="empty">برای «' + esc(name) + '» در این بازه گزارش کارگاهی ثبت نشده است. بازهٔ بلندتری را انتخاب کنید.</div>' + ctPartyHtml(name);
          })()) + (window.pgCtrHtml ? window.pgCtrHtml(name) : '') + (window.spwCtrHtml ? window.spwCtrHtml(name) : '') + (window.spOwnerHtml ? window.spOwnerHtml(name) : '') + ctPfViewHtml(name) + (window.arcGenFor ? window.arcGenFor(name) : '') + (window.pjOfPartyHtml ? window.pjOfPartyHtml(name) : '') + coCtrSlot(name) + qcCtrSlot(name) + (window.hseCtrSlot ? window.hseCtrSlot(name) : '') + whCtrSlot(name);
      try{ whCtrFill(); qcCtrFill(); coCtrFill(); }catch(e){}
      try{ window.hseCtrFill && window.hseCtrFill(); }catch(e){}
      ct4Ov();
      /* بازهٔ دلخواه روشن بماند (نوار از روی طول بازه نزدیک‌ترین بازهٔ آماده را روشن می‌کرد) */
      if(/^c:/.test(ctMode)){ const pr = ctMode.slice(2).split('|');
        body.querySelectorAll('.ct-sld-lb > .ctr').forEach(b => b.classList.remove('on'));
        const cb = body.querySelector('.ct-sld-lb > .ctr-cus'); if(cb){ cb.classList.add('on'); cb.dataset.ctrange = ctMode; }
        const hb = body.querySelector('.ct-sld-hd > b'); if(hb) hb.textContent = 'بازهٔ دلخواه';
        const hs = body.querySelector('.ct-sld-hd > small'); if(hs) hs.textContent = toFa(pr[0]) + ' تا ' + toFa(pr[1] || todayShamsi()); }
      try{ window.ctPrgMount && window.ctPrgMount(body, name); }catch(e){}
      ctPhMount(body, name, ctMode, ctRef).catch(() => {});
      if(keepTab){
        const tb = body.querySelector('[data-hrtab="' + keepTab + '"]');
        if(tb) tb.click();
      }
    };
    ct4Head();
    paint(card);

    const cardFor = mode => { if(/^c:/.test(mode)){ const pr = mode.slice(2).split('|'); return hrCardFor(name, 'c:' + pr[0], pr[1] || ctRef); } return hrCardFor(name, mode, ctRef); };
    if(body) body.addEventListener('click', async ev => {
      const rb = ev.target.closest('[data-ctrange]');
      if(!rb || rb.classList.contains('on')) return;
      ctMode = rb.dataset.ctrange;
      const onTab = body.querySelector('[data-hrtab].on');
      const keep = onTab ? onTab.dataset.hrtab : 'work';
      body.querySelectorAll('.ctr').forEach(b => b.classList.toggle('on', b === rb));
      body.classList.add('ct-loading');
      const cd = await cardFor(ctMode);
      if(!document.body.contains(bg)) return;
      body.classList.remove('ct-loading');
      paint(cd, keep);
    });
  }


  /* پشتیبان: اگر پرده‌ای به هر دلیل جا ماند، با Escape بسته می‌شود */
  document.addEventListener('keydown', e => {
    if(e.key !== 'Escape') return;
    const stuck = Array.from(document.querySelectorAll('.modal-bg'))
      .filter(el => !el.hidden && el.offsetParent !== null);
    if(!stuck.length) return;
    const top = stuck[stuck.length - 1];
    if(top.id && document.getElementById(top.id) && top.hasAttribute('hidden') === false
       && ['ctProfModal','digestModal'].indexOf(top.id) !== -1){
      top.remove();
      document.body.style.overflow = '';
      document.body.classList.remove('ctp-open');
    }
  });

