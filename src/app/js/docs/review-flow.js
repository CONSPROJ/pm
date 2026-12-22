  /* ====== برگهٔ گردش رسیدگی (صورت وضعیت و قرارداد) ======
     مرحله، تاریخ ورود و مسئولین بررسی داخلی یک‌جا انتخاب و با یک «ثبت»
     ذخیره می‌شوند. نوع ابلاغ خودکار از
     مرحله می‌آید (درون‌سازمانی / برون‌سازمانی). */
  /* ====== مرحلهٔ پیمانکار اختیاری ======
     هر صورت وضعیت/قرارداد می‌تواند «بررسی و تأیید پیمانکار» را در مسیرش نداشته باشد (مستقیم از داخلی به کارفرما).
     در lists با kind «مسیر رسیدگی» به شکل «نوع:شناسه¦{"nc":1}»؛ پیش‌فرض: مرحلهٔ پیمانکار هست. */
  const RVP_KIND = 'مسیر رسیدگی', RV_CTR = ['بررسی پیمانکار', 'تأیید پیمانکار', 'رد پیمانکار'];
  const rvcMap = (() => { const m = new Map(); try{ Object.entries(JSON.parse(localStorage.getItem('siteLogM.rvc') || '{}')).forEach(([k, v]) => m.set(k, v)); }catch(e){} return m; })();
  const rvcKey = (kind, id) => kind + ':' + String(id || '');
  async function rvcLoad(){
    if(BACKEND !== 'supabase') return;
    try{ const rows = await supaFetch('lists?kind=eq.' + encodeURIComponent(RVP_KIND) + '&select=value&limit=5000') || [];
      rvcMap.clear(); rows.forEach(x => { const v = String(x.value || ''), i = v.indexOf('¦'); if(i < 1) return; try{ rvcMap.set(v.slice(0, i), JSON.parse(v.slice(i + 1))); }catch(e){} });
      try{ localStorage.setItem('siteLogM.rvc', JSON.stringify(Object.fromEntries(rvcMap))); }catch(e){} }catch(e){}
  }
  setTimeout(() => { rvcLoad().then(() => { try{ if(window.adminLoaded) applyAdminFilters(); }catch(e){} }); }, 2700);
  /* پیمانکار در مسیر هست؟ مرحلهٔ فعلیِ پیمانکاری همیشه آن را نگه می‌دارد */
  function rvCtrOn(kind, r){
    try{ if(RV_CTR.indexOf(String(pick(r, AD.review) || '')) !== -1) return true; const o = rvcMap.get(rvcKey(kind, pick(r, AD.id))); return !(o && o.nc); }catch(e){ return true; }
  }
  async function rvCtrSet(kind, id, on){
    const k = rvcKey(kind, id);
    if(BACKEND === 'supabase'){
      await listsDel(RVP_KIND, {like: k + '¦*'});
      if(!on) await kxListAdd(RVP_KIND, k + '¦' + JSON.stringify({nc: 1}));
    }
    if(on) rvcMap.delete(k); else rvcMap.set(k, {nc: 1});
    try{ localStorage.setItem('siteLogM.rvc', JSON.stringify(Object.fromEntries(rvcMap))); }catch(e){}
  }
  window.rvCtrOn = rvCtrOn; window.rvCtrSet = rvCtrSet; window.RV_CTR = RV_CTR;
  const RF_LANES = [
    {t:'داخلی',     s:['در حال تنظیم','بررسی داخلی','تأیید داخلی','رد داخلی']},
    {t:'پیمانکار',  s:['بررسی پیمانکار','تأیید پیمانکار','رد پیمانکار']},
    {t:'کارفرما',   s:['بررسی کارفرما','تایید شده','رد کارفرما']},
    {t:'تسویه',     s:['پرداخت شده']},
    {t:'بستن پرونده', s:['کنسل شده']}
  ];
  const RF_INT = v => v === 'بررسی داخلی' || v === 'رد داخلی';
  const RF_I = {
    flow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a4 4 0 014 4v5.5"/></svg>',
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
    ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  let rfS = null;   // {kind, id, row, cur, st, when, picked:[], before:[], q, focus, busy}
  function rfModal(){
    let m = document.getElementById('rfModal');
    if(m) return m;
    m = document.createElement('div'); m.id = 'rfModal'; m.className = 'modal-bg rf-bg'; m.hidden = true;
    m.innerHTML = '<div class="modal rf" role="dialog" aria-modal="true" aria-label="گردش رسیدگی"></div>';
    document.body.appendChild(m);
    m.addEventListener('click', e => {
      if(!rfS) return;
      if(e.target === m || e.target.closest('[data-rfclose]')){ if(!rfS.busy) m.hidden = true; return; }
      const ct = e.target.closest('[data-rfctr]');
      if(ct && !ct.disabled){ const on = !!rfS.nc; ct.disabled = true;
        rvCtrSet(rfS.kind, rfS.id, on).then(() => { rfS.nc = !on; rfPaint(); try{ applyAdminFilters(); }catch(er){} try{ shrToast(on ? 'مرحلهٔ پیمانکار به مسیر این سند برگشت' : 'مرحلهٔ پیمانکار از مسیر این سند برداشته شد'); }catch(er){} })
          .catch(er => { ct.disabled = false; showDialog('err', 'ذخیره نشد', friendlyErr(er)); }); return; }
      const st = e.target.closest('[data-rfst]');
      if(st){ rfS.st = st.dataset.rfst; rfPaint(); return; }
      const p = e.target.closest('[data-rfp]');
      if(p){
        const n = p.dataset.rfp, k = nameKey(n);
        rfS.picked = rfS.picked.some(x => nameKey(x) === k) ? rfS.picked.filter(x => nameKey(x) !== k) : rfS.picked.concat([n]);
        if(rfS.picked.length && !RF_INT(rfS.st) && (rfS.st === RV_DRAFT || !rfS.st)) rfS.st = 'بررسی داخلی';
        rfPaint('ppl'); return;
      }
      if(e.target.closest('[data-rfprev]')){ rfS.prev.forEach(n => { if(!rfS.picked.some(x => nameKey(x) === nameKey(n))) rfS.picked.push(n); }); rfPaint('ppl'); return; }
      if(e.target.closest('[data-rfclear]')){ rfS.picked = []; rfPaint('ppl'); return; }
      if(e.target.closest('[data-rfgo]')) rfSave();
    });
    m.addEventListener('input', e => {
      if(e.target.id === 'rfQ'){ rfS.q = e.target.value; rfPaint('list'); }
      if(e.target.id === 'rfWhen'){ rfS.when = e.target.value; rfPaintFoot(); }
    });
    m.addEventListener('keydown', e => { if(e.key === 'Escape' && !rfS.busy) m.hidden = true; });
    return m;
  }
  function rfOpen(kind, id, focus){
    const row = rowMap.get(id, kind);
    if(!row) return;
    if(!canEditAdm(kind, row)){
      showDialog('warn','اجازهٔ ویرایش ندارید','فقط ادمین، تهیه‌کنندهٔ گزارش و مسئول این مورد می‌توانند گردش رسیدگی را عوض کنند.');
      return;
    }
    const cur = String(pick(row,AD.review) || '');
    const before = reviewersOf(row);
    let prev = [];
    try{ (reviewRoundsOf(row) || []).forEach(rd => (rd.who || []).forEach(n => { if(!prev.some(x => nameKey(x) === nameKey(n))) prev.push(n); })); }catch(e){}
    prev = prev.filter(n => !before.some(b => nameKey(b) === nameKey(n)));
    rfS = {kind, id, row, cur, st: cur || 'بررسی داخلی', when: todayShamsi(), picked: before.slice(), before, prev, q:'', focus: focus || '', busy:false, nc: !rvCtrOn(kind, row)};
    if(focus === 'ppl' && !RF_INT(rfS.st) && (!cur || cur === RV_DRAFT)) rfS.st = 'بررسی داخلی';
    rfModal().hidden = false;
    rfPaint();
    if(focus === 'ppl') setTimeout(() => { const q = document.getElementById('rfQ'); if(q && window.matchMedia('(min-width:700px)').matches) q.focus(); const sec = document.querySelector('.rf-ppl'); if(sec) sec.scrollIntoView({block:'nearest'}); }, 80);
  }
  function rfTitle(kind, r){
    const no = kind === 'statement' ? pick(r,AD.sNo) : pick(r,AD.cNo);
    const who = kind === 'statement' ? pick(r,AD.sParty) : (pick(r,AD.cTitle) || pick(r,AD.cParty));
    return (KIND_LABEL[kind] || '') + (no ? ' ' + window.noFa(no) : '') + (who ? ' — ' + who : '');
  }
  function rfToneOf(v){ if(v === RV_CANCEL) return 'mu'; return REVIEW_BAD.indexOf(v) !== -1 ? 'bad' : REVIEW_OK.indexOf(v) !== -1 ? 'ok' : v ? 'go' : ''; }
  function rfListHtml(){
    const S = rfS, q = txNorm(S.q || '').toLowerCase();
    const on = new Set(S.picked.map(nameKey)), pv = new Set(S.prev.map(nameKey));
    const dn = reviewersDoneOf(S.row);
    let names = listNames();
    S.picked.forEach(n => { if(!names.some(x => nameKey(x) === nameKey(n))) names.push(n); });
    if(q) names = names.filter(n => (txNorm(n) + ' ' + txNorm(roleOf(n))).toLowerCase().indexOf(q) !== -1);
    names.sort((a, b) => (on.has(nameKey(b)) - on.has(nameKey(a))) || (pv.has(nameKey(b)) - pv.has(nameKey(a))) || a.localeCompare(b, 'fa'));
    if(!names.length) return '<p class="rf-empty">کسی با این نام پیدا نشد.</p>';
    return names.map(n => {
      const k = nameKey(n), sel = on.has(k), rl = roleOf(n);
      return '<button type="button" class="rf-pp' + (sel ? ' on' : '') + '" data-rfp="' + esc(n) + '" aria-pressed="' + sel + '">'
        + '<span class="rf-av">' + rvAva(n) + '</span>'
        + '<span class="rf-pt"><b>' + esc(n) + '</b><small>' + esc(rl || '—')
        +   (dn.has(k) && sel ? ' · <em class="ok">انجام داده</em>' : '') + (pv.has(k) ? ' · <em>دور قبل</em>' : '') + '</small></span>'
        + '<span class="rf-ck">' + (sel ? RF_I.ok : '') + '</span></button>';
    }).join('');
  }
  function rfChipsHtml(){
    const dn = reviewersDoneOf(rfS.row);
    if(!rfS.picked.length) return '<span class="rf-none">هنوز کسی انتخاب نشده</span>';
    return rfS.picked.map(n => '<button type="button" class="rf-chip' + (dn.has(nameKey(n)) ? ' done' : '') + '" data-rfp="' + esc(n) + '" title="برداشتن">'
      + rvAva(n, dn.has(nameKey(n))) + '<b>' + esc(n) + '</b><i>✕</i></button>').join('');
  }
  /* خلاصهٔ تغییرات برای دکمهٔ ثبت */
  function rfDiff(){
    const S = rfS;
    const stCh = S.st !== S.cur;
    const bk = new Set(S.before.map(nameKey)), pk = new Set(S.picked.map(nameKey));
    const add = S.picked.filter(n => !bk.has(nameKey(n))), rem = S.before.filter(n => !pk.has(nameKey(n)));
    const dateCh = !stCh && normDate(S.when) && normDate(S.when) !== todayShamsi();
    return {stCh, add, rem, pplCh: !!(add.length || rem.length), dateCh};
  }
  function rfPaintFoot(){
    const box = document.querySelector('#rfModal .rf-foot');
    if(!box) return;
    const S = rfS, d = rfDiff();
    const bits = [];
    if(d.stCh) bits.push('مرحله: <s>' + esc(S.cur || 'بدون وضعیت') + '</s> ← <b>' + esc(S.st || 'بدون وضعیت') + '</b>');
    if(d.add.length) bits.push('<b>' + toFa(d.add.length) + '</b> مسئول تازه');
    if(d.rem.length) bits.push('<b>' + toFa(d.rem.length) + '</b> مسئول کنار رفت');
    if(d.dateCh) bits.push('تاریخ ورود: <b>' + esc(toFa(normDate(S.when))) + '</b>');
    const warn = S.st === 'بررسی داخلی' && !S.picked.length;   /* رد داخلی مسئول بررسی لازم ندارد؛ اصلاح‌کننده را پنجرهٔ رد می‌پرسد */
    const n = d.stCh || d.pplCh || d.dateCh;
    box.innerHTML = '<div class="rf-sum">' + (bits.length ? bits.join('<i></i>') : '<span>تغییری انتخاب نشده</span>')
      + (warn ? '<span class="rf-warn">برای بررسی داخلی دست‌کم یک مسئول انتخاب کنید</span>' : '') + '</div>'
      + '<div class="rf-btns"><button type="button" class="mini" data-rfclose="1">انصراف</button>'
      + '<button type="button" class="send rf-go" data-rfgo="1"' + (!n || S.busy || warn ? ' disabled' : '') + '>' + (S.busy ? 'در حال ثبت…' : 'ثبت') + '</button></div>';
  }
  function rfPaint(part){
    const m = rfModal(), box = m.querySelector('.rf'), S = rfS;
    const showPpl = RF_INT(S.st) || S.picked.length || S.before.length;
    if(part === 'ppl' || part === 'list'){
      const l = box.querySelector('.rf-list'); if(l) l.innerHTML = rfListHtml();
      if(part === 'ppl'){
        const c = box.querySelector('.rf-chips'); if(c) c.innerHTML = rfChipsHtml();
        const h = box.querySelector('.rf-pcnt'); if(h) h.textContent = S.picked.length ? toFa(S.picked.length) + ' نفر' : '';
        box.querySelectorAll('[data-rfst]').forEach(b => b.classList.toggle('on', b.dataset.rfst === S.st));
        const pp = box.querySelector('.rf-ppl'); if(pp) pp.classList.toggle('dim', !RF_INT(S.st));
      }
      rfPaintFoot();
      return;
    }
    const days = (() => { try{ return reviewStageDays(S.row); }catch(e){ return null; } })();
    const lane = l => '<div class="rf-lane"><u>' + l.t + '</u><div class="rf-sts">' + l.s.map(v =>
      '<button type="button" class="rf-st t-' + rfToneOf(v) + (v === S.st ? ' on' : '') + (v === S.cur ? ' cur' : '') + '" data-rfst="' + esc(v) + '">'
      + '<i class="rf-dot"></i><b>' + esc(v) + '</b>' + (v === S.cur ? '<em>فعلی</em>' : '') + '</button>').join('') + '</div></div>';
    const notifyNow = String(pick(S.row, S.kind === 'statement' ? AD.sNotify : AD.cNotify) || '');
    box.innerHTML = '<div class="rf-head"><span class="rf-hic">' + RF_I.flow + '</span><div><b>گردش رسیدگی</b><small>' + esc(rfTitle(S.kind, S.row)) + '</small></div>'
      + '<button type="button" class="tx-x" data-rfclose="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + '<div class="rf-body">'
      + '<div class="rf-now"><span class="rf-pill t-' + rfToneOf(S.cur) + '"><i class="rf-dot"></i>' + esc(S.cur || 'بدون وضعیت') + '</span>'
      +   (days != null && S.cur ? '<span class="rf-meta">' + toFa(days) + ' روز در این مرحله</span>' : '')
      +   (notifyNow ? '<span class="rf-meta">ابلاغ: ' + esc(notifyLabel(notifyNow)) + '</span>' : '') + '</div>'
      + '<section class="rf-sec"><h4>مرحلهٔ رسیدگی'
      +   '<button type="button" class="rf-ctr' + (S.nc ? '' : ' on') + '" data-rfctr="1" role="switch" aria-checked="' + !S.nc + '"' + (RV_CTR.indexOf(S.st) !== -1 || RV_CTR.indexOf(S.cur) !== -1 ? ' disabled title="مرحلهٔ فعلی پیمانکاری است"' : '') + '><i></i>بررسی و تأیید پیمانکار</button></h4>'
      +   (S.nc ? '<p class="rf-hint">این سند مرحلهٔ پیمانکار ندارد؛ بعد از تأیید داخلی مستقیم به کارفرما می‌رود.</p>' : '')
      + RF_LANES.filter(l => !(S.nc && l.t === 'پیمانکار')).map(lane).join('')
      +   '<button type="button" class="rf-clr' + (S.st === '' ? ' on' : '') + '" data-rfst="">بدون وضعیت</button></section>'
      + '<section class="rf-sec rf-dt"><label for="rfWhen">تاریخ ورود به مرحله و واگذاری</label>'
      +   '<input type="text" id="rfWhen" class="date-in" inputmode="numeric" value="' + esc(S.when) + '">'
      +   '<small>نوع ابلاغ خودکار از مرحله تعیین می‌شود.</small></section>'
      + (showPpl || true ? '<section class="rf-sec rf-ppl' + (RF_INT(S.st) ? '' : ' dim') + '"><h4>مسئولین بررسی داخلی <small class="rf-pcnt">' + (S.picked.length ? toFa(S.picked.length) + ' نفر' : '') + '</small>'
          + '<span class="rf-qa">' + (S.prev.length ? '<button type="button" data-rfprev="1">افزودن دور قبل</button>' : '') + '<button type="button" data-rfclear="1">هیچ‌کس</button></span></h4>'
          + '<p class="rf-hint">فقط در «بررسی داخلی» و «رد داخلی» به کار می‌رود. انتخاب مسئول، مرحله را «بررسی داخلی» می‌کند.</p>'
          + (rvChain.steps.length ? '<div class="rf-chain"><u>بعد از تأیید همه:</u>' + rvChain.steps.map(st => '<span>' + esc(rvStepLabel(st)) + '<small>' + esc(st.name) + '</small></span>').join('<i>‹</i>') + '<i>‹</i><span class="end">تأیید داخلی</span></div>'
              + (rvLevelOf(S.row) ? '<p class="rf-hint">الان در پلهٔ «' + esc(rvLevelLabel(S.row)) + '» است. انتخاب دستیِ مسئولین، گردش را از پلهٔ مهندسان از نو شروع می‌کند.</p>' : '') : '')
          + '<div class="rf-chips">' + rfChipsHtml() + '</div>'
          + '<label class="rf-q">' + RF_I.search + '<input type="search" id="rfQ" placeholder="جست‌وجوی نام یا سمت…" autocomplete="off" value="' + esc(S.q) + '"></label>'
          + '<div class="rf-list">' + rfListHtml() + '</div></section>' : '')
      + '</div><div class="rf-foot"></div>';
    rfPaintFoot();
  }
  async function rfSave(){
    const S = rfS; if(!S || S.busy) return;
    const d = rfDiff();
    if(!(d.stCh || d.pplCh || d.dateCh)) return;
    const row = S.row, kind = S.kind, id = S.id;
    const when = normDate(S.when) || todayShamsi();
    const forced = normDate(S.when) && normDate(S.when) !== todayShamsi() ? when : '';
    const values = {};
    if(d.stCh || d.dateCh){
      values['وضعیت رسیدگی'] = S.st;
      if(S.st){
        Object.assign(values, reviewStamp(kind, row, S.st, forced));
        Object.assign(values, stageSideValues(kind, row, S.st));
      }
    }
    const names = S.picked.slice(), before = S.before;
    if(d.pplCh){
      values['rvWho'] = names.join('|');
      if(names.length && !before.length) values['rvISent'] = values['rvISent'] || when;
      const kept = before.filter(b0 => names.some(n0 => nameKey(n0) === nameKey(b0)));
      if(before.length && names.length && kept.length < before.length){
        const log = Array.isArray(values['rvStageLog']) ? values['rvStageLog'] : stageLogOf(row);
        const doneNow = reviewersDoneOf(row);
        const nPrev = log.filter(e => e && e.type === 'rv-round').length;
        let curStart = pick(row,['rvISent']) || '';
        for(let q = log.length - 1; q >= 0; q--){ if(log[q] && log[q].type === 'rv-start' && log[q].date){ curStart = log[q].date; break; } }
        values['rvStageLog'] = log.concat([
          {type:'rv-round', n: nPrev + 1, who: before, done: before.filter(b0 => doneNow.has(nameKey(b0))),
           from: curStart, to: when, days: faDiff(curStart, when), by: activeUserName()},
          {type:'rv-start', n: nPrev + 2, date: when, who: names, by: activeUserName()}
        ]).slice(-60);
        values['rvIOk'] = ''; values['rvDone'] = '';
      }else if(d.add.length && values['rvDone'] === undefined){
        /* نفر تازه: تأییدهای قبلی می‌مانند، ولی اگر همه تأیید کرده بودند، دیگر همه نیستند */
      }
    }
    S.busy = true; rfPaintFoot();
    const ok = await sendAction({action:'update', target:kind, id:id, values});
    S.busy = false;
    if(!ok){
      rfPaintFoot();
      showDialog('err','ثبت نشد', lastServerError || 'دوباره تلاش کنید.');
      lastServerError = '';
      return;
    }
    rfModal().hidden = true;
    try{ window.__admMarkEdited && window.__admMarkEdited(kind, id); }catch(e){}
    if(d.pplCh){
      try{ await notifyNewReviewers(kind, id, d.add, names); }catch(e){}
    }
    clearNetCache();
    setTimeout(loadAdmin, 300);
  }

  /* ====== تغییر سریع وضعیت روی خود کارت، بدون ورود به ویرایش ====== */
  function fastMenuHtml(what, kind, id, cur){
    const opts = (what === 'notify')
      ? NOTIFY_STATES
          .filter(v => !((kind === 'statement' || kind === 'contract') && v === RV_DRAFT))
          .map(v => ({v, cls:notifyCls(v)}))
      : (what === 'pay')
        ? PAY_STATES.map(v => ({v, cls:payCls(v)}))
        : REVIEW_STATES.map(x => ({v:x.v, cls:reviewCls(x.v)}));
    /* تاریخ ورود به وضعیت تازه. پیش‌فرض امروز است تا کار روزمره یک
       کلیک بماند، ولی قابل تغییر است تا تاریخ‌های گذشته را هم بشود
       ثبت کرد. کلیک روی کادر تقویم شمسی را باز می‌کند. */
    /* کادر تاریخ با دکمهٔ ثبتِ خودش: وضعیت فعلی را با تاریخ انتخابی
       ثبت می‌کند، بدون اینکه لازم باشد دوباره وضعیت را بزنید. */
    const dateBox = (what === 'review' && (kind === 'statement' || kind === 'contract'))
      ? '<span class="fm-date"><u>تاریخ</u>'
        + '<input type="text" class="date-in fm-when" inputmode="numeric" '
        + 'value="' + esc(todayShamsi()) + '" title="تاریخ ورود به این وضعیت">'
        + (cur
            ? '<button type="button" class="fm-ok" data-fastset="' + esc(cur) + '" '
              + 'data-fast="' + what + '" data-fid="' + esc(id) + '" '
              + 'data-fkind="' + kind + '" title="ثبت با همین تاریخ">ثبت</button>'
            : '')
        + '</span>'
      : '';
    return '<span class="fast-menu">' + dateBox
      + opts.map(o =>
          '<button type="button" class="stat-chip pick '+o.cls+(o.v === cur ? ' on' : '')+'" '
          + 'data-fastset="'+esc(o.v)+'" data-fast="'+what+'" '
          + 'data-fid="'+esc(id)+'" data-fkind="'+kind+'">'
          + '<i class="dt"></i><b>'
          + esc(what === 'notify' ? notifyLabel(o.v) : o.v) + '</b></button>').join('')
      + '<button type="button" class="stat-chip pick off" data-fastset="" data-fast="'+what+'" '
      +   'data-fid="'+esc(id)+'" data-fkind="'+kind+'"><i class="dt"></i><b>پاک کردن</b></button>'
      + '<button type="button" class="ico-btn" data-fastcancel="1" title="انصراف"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>'
      + '</span>';
  }

  // بستن هشدار برای امروز
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-alert]');
    if(!f) return;
    e.stopPropagation();
    muteAlert(f.dataset.alert);
    const card = f.closest('.rv, .line, .band-line');
    f.classList.add('gone');
    setTimeout(() => {
      f.remove();
      if(card) card.classList.remove('alerted');
      refreshSecAlerts();
    }, 220);
  });

  async function wireFastEdit(e){
    // منوی سه‌نقطهٔ کارهای کارت
    const am = e.target.closest('.acts-more');
    if(am){
      e.stopPropagation();
      const box = am.closest('.adm-acts');
      const was = box.classList.contains('open');
      document.querySelectorAll('#adminView .adm-acts.open')
        .forEach(x => x.classList.remove('open'));
      if(!was) box.classList.add('open');
      return true;
    }

    // ---- مسئولین بررسی داخلی ----
    const rfo = e.target.closest('[data-rfopen]');
    if(rfo){ e.stopPropagation(); rfOpen(rfo.dataset.rfkind, rfo.dataset.rfopen, 'stage'); return true; }
    const rvOpen = e.target.closest('[data-rvpick]');
    if(rvOpen){
      e.stopPropagation();
      rfOpen(rvOpen.dataset.rvkind, rvOpen.dataset.rvpick, 'ppl');
      return true;
    }
    /* تیک یک نفر، روی خودِ عکسش */
    const rvTick = e.target.closest('[data-rvtick]');
    if(rvTick){
      e.stopPropagation();
      const id = rvTick.dataset.rvtid, kind = rvTick.dataset.rvtkind;
      const nm = rvTick.dataset.rvtick;
      const row = rowMap.get(id, kind);
      if(!row) return true;
      let boss = false;
      try{ boss = canAny('review.tickAny'); }catch(e2){}
      if(!boss && nameKey(nm) !== nameKey(activeUserName())){
        showDialog('warn','فقط تیک خودتان','هرکس تیک خودش را می‌زند؛ ادمین و مدیریت برای همه.');
        return true;
      }
      rvTick.classList.toggle('rv-done');
      const on = rvTick.classList.contains('rv-done');
      const cur = String(pick(row,AD.rvDone) || '').split('|').map(x => x.trim()).filter(Boolean);
      const next = on
        ? (cur.some(n => nameKey(n) === nameKey(nm)) ? cur : cur.concat([nm]))
        : cur.filter(n => nameKey(n) !== nameKey(nm));
      if(!(await rvSaveDone(kind, id, row, next))) rvTick.classList.toggle('rv-done');
      return true;
    }

    const rvDid = e.target.closest('[data-rvdid]');
    if(rvDid){
      e.stopPropagation();
      const id = rvDid.dataset.rvdid, kind = rvDid.dataset.rvkind;
      const row = rowMap.get(id, kind);
      if(!row) return true;
      const me = activeUserName();
      const cur = String(pick(row,AD.rvDone) || '').split('|')
        .map(x => x.trim()).filter(Boolean);
      if(!cur.some(n => nameKey(n) === nameKey(me))) cur.push(me);
      rvDid.disabled = true; rvDid.textContent = '...';
      const ok = await rvSaveDone(kind, id, row, cur);
      if(!ok){ rvDid.disabled = false; rvDid.textContent = 'انجام دادم'; }
      return true;
    }

    const rvT = e.target.closest('[data-rvtoggle]');
    if(rvT){ e.stopPropagation(); rvT.classList.toggle('on'); return true; }

    const rvS = e.target.closest('[data-rvsave]');
    if(rvS){
      e.stopPropagation();
      const id = rvS.dataset.rvsave, kind = rvS.dataset.rvkind;
      const rowNow = rowMap.get(id, kind);
      if(rowNow && !canEditAdm(kind, rowNow)){
        showDialog('warn','اجازهٔ ویرایش ندارید',
          'فقط ادمین، تهیه‌کنندهٔ گزارش و مسئول این مورد می‌توانند مسئولین بررسی را عوض کنند.');
        return true;
      }
      const menu = rvS.closest('.rvw-menu');
      const names = Array.from(menu.querySelectorAll('[data-rvtoggle].on'))
        .map(b => b.dataset.rvtoggle);
      const before = rowNow ? reviewersOf(rowNow) : [];
      const holder = rvS.closest('.chip-set');
      holder.innerHTML = '<span class="stat-chip off">در حال ثبت…</span>';

      /* ساعتِ بررسی داخلی از روزی شروع می‌شود که کار به این افراد
         سپرده می‌شود، نه از تاریخ اصلی خودِ مورد. اگر قبلاً مسئولی
         نبوده و حالا هست، تاریخ از نو ثبت می‌شود. */
      const whenIn = menu.querySelector('.rv-when');
      const whenDay = (whenIn && normDate(whenIn.value)) || todayShamsi();
      const vals = {'rvWho': names.join('|')};
      if(names.length && !before.length) vals['rvISent'] = whenDay;
      /* دور تازهٔ بررسی: اگر گروه قبلی کنار گذاشته شد (دست‌کم یکی از
         قبلی‌ها در فهرست تازه نیست)، دور قبلی جدا ثبت و بسته می‌شود. */
      const kept = before.filter(b0 => names.some(n0 => nameKey(n0) === nameKey(b0)));
      const replaced = before.length && names.length && kept.length < before.length;
      if(rowNow && replaced){
        const today0 = whenDay;          // تاریخ واگذاری (انتخابی یا امروز)
        const from0 = pick(rowNow,['rvISent']) || '';
        const doneNow = reviewersDoneOf(rowNow);
        const nPrev = stageLogOf(rowNow).filter(e => e && e.type === 'rv-round').length;
        /* شروع دورِ جاری: آخرین «شروع دور» در تاریخچه، وگرنه تاریخ اصلی */
        const logNow = stageLogOf(rowNow);
        let curStart = from0;
        for(let q = logNow.length - 1; q >= 0; q--){
          if(logNow[q] && logNow[q].type === 'rv-start' && logNow[q].date){ curStart = logNow[q].date; break; }
        }
        vals['rvStageLog'] = (logNow.concat([{
          type:'rv-round', n: nPrev + 1, who: before,
          done: before.filter(b0 => doneNow.has(nameKey(b0))),
          from: curStart, to: today0, days: faDiff(curStart, today0), by: activeUserName()
        }, {
          type:'rv-start', n: nPrev + 2, date: today0, who: names, by: activeUserName()
        }]).slice(-60));
        /* تاریخ ورود به بررسی داخلی (rvISent) عوض نمی‌شود تا مدت کل
           بررسی داخلی و نمودارها از نو صفر نشوند؛ فقط تأییدها از نو. */
        vals['rvIOk']   = '';
        vals['rvDone']  = '';
        /* اگر پس از رد، دور تازه شروع شد، مرحله هم «بررسی داخلی» شود */
        const stNow = String(pick(rowNow,AD.review) || '');
        if(/^رد/.test(stNow)){
          vals['وضعیت رسیدگی'] = 'بررسی داخلی';
          vals['rvStageLog'].push({from: stNow, to:'بررسی داخلی', date: today0, by: activeUserName()});
        }
      }
      const ok = await sendAction({action:'update', target:kind, id:id, values: vals});
      if(!ok){
        showDialog('err','ثبت نشد', lastServerError || 'دوباره تلاش کنید.');
        lastServerError = '';
      }else{
        // فقط نفرات تازه‌اضافه‌شده یک تلنگر می‌گیرند، نه همهٔ فهرست
        const had = new Set(before.map(nameKey));
        await notifyNewReviewers(kind, id, names.filter(n => !had.has(nameKey(n))), names);
      }
      clearNetCache();
      setTimeout(loadAdmin, 400);
      return true;
    }

    // باز کردن منوی گزینه‌ها
    const chip = e.target.closest('.stat-chip.live[data-fast], .rfb-main[data-fast]');
    if(chip && (chip.dataset.fast === 'review' || chip.dataset.fast === 'notify')
       && (chip.dataset.fkind === 'statement' || chip.dataset.fkind === 'contract')){
      e.stopPropagation();
      rfOpen(chip.dataset.fkind, chip.dataset.fid, chip.dataset.fast === 'review' ? 'stage' : '');
      return true;
    }
    if(chip){
      e.stopPropagation();
      const holder = chip.parentElement;
      holder.dataset.prev = holder.innerHTML;
      holder.classList.add('sc-menu');
      const curB = chip.querySelector('b');
      holder.innerHTML = fastMenuHtml(chip.dataset.fast, chip.dataset.fkind,
                                      chip.dataset.fid, curB ? curB.textContent.trim() : '');
      return true;
    }
    // انصراف
    const cancel = e.target.closest('[data-fastcancel]');
    if(cancel){
      e.stopPropagation();
      const holder = cancel.closest('.chip-set');
      if(holder && holder.dataset.prev){ holder.innerHTML = holder.dataset.prev; holder.classList.remove('sc-menu'); }
      return true;
    }
    // ثبت مقدار تازه
    const set = e.target.closest('[data-fastset]');
    if(set){
      e.stopPropagation();
      const what = set.dataset.fast, kind = set.dataset.fkind, id = set.dataset.fid;
      const rowNow = rowMap.get(id, kind);
      if(rowNow && !canEditAdm(kind, rowNow)){
        showDialog('warn','اجازهٔ ویرایش ندارید',
          'فقط ادمین، تهیه‌کنندهٔ گزارش و مسئول این مورد می‌توانند وضعیتش را عوض کنند.');
        return true;
      }
      const val = set.dataset.fastset;
      const holder = set.closest('.chip-set');
      const whenBox = holder ? holder.querySelector('.fm-when') : null;
      const fastWhen = whenBox ? (normDate(whenBox.value) || '') : '';
      holder.innerHTML = '<span class="stat-chip off">در حال ثبت…</span>';

      const field = (what === 'review') ? 'وضعیت رسیدگی'
        : (what === 'pay') ? 'وضعیت پرداخت'
        : (kind === 'statement' ? 'نوع ابلاغ' : 'وضعیت ابلاغ');
      const values = {}; values[field] = val;
      /* «پرداخت شده» تاریخ پرداخت را هم ثبت می‌کند، با همان تاریخی که
         در کادر منو انتخاب شده. */
      if(what === 'pay'){
        values['تاریخ پرداخت'] = (val === 'پرداخت شده')
          ? (normDate(fastWhen) || todayShamsi()) : '';
        /* پیش‌تر فقط وضعیت و تاریخ ثبت می‌شد و «مبلغ پرداختی» خالی
           می‌ماند؛ گزارش نیروی انسانی و مطالبات آن را پرداخت‌نشده
           می‌دید. حالا «پرداخت شده» یعنی کل مبلغ (مگر بیشتر ثبت شده
           باشد) و «پرداخت نشده» یعنی صفر. «در حال پرداخت» دست نمی‌خورد. */
        if(kind === 'statement' && rowNow){
          const amtAll = amtNum(pick(rowNow,AD.sAmount));
          const paidNow = amtNum(pick(rowNow,AD.sPaid));
          if(val === 'پرداخت شده' && amtAll > 0 && paidNow < amtAll) values['مبلغ پرداختی'] = String(amtAll);
          if(val === 'پرداخت نشده') values['مبلغ پرداختی'] = '';
        }
      }
      // تاریخ و مدت مرحله خودکار کنار وضعیت ثبت می‌شوند
      // تاریخ را پیش از پاک شدن منو می‌خوانیم
      const whenVal = fastWhen;
      if(what === 'review' && rowNow && val){
        Object.assign(values, reviewStamp(kind, rowNow, val, whenVal));
        Object.assign(values, stageSideValues(kind, rowNow, val));
      }
      /* وضعیت ابلاغ هم در همان تاریخچه ثبت می‌شود، تا نمودار بتواند
         مدت ماندن در هر وضعیت را نشان بدهد، نه فقط مرحله‌های بررسی. */
      if(what === 'notify' && rowNow && val
         && (kind === 'statement' || kind === 'contract')){
        const prevN = String(pick(rowNow, kind === 'statement' ? AD.sNotify : AD.cNotify) || '');
        if(prevN !== val){
          values['rvStageLog'] = stageLogOf(rowNow).concat([{
            from: prevN, to: val, date: todayShamsi(), by: activeUserName(), t:'notify'
          }]).slice(-40);
        }
      }

      /* رد در گردش: ردکننده انتخاب می‌کند چه کسی اصلاح یا ریوایز کند؛ مسئول مورد عوض می‌شود و تلنگر می‌رود */
      const fixer = ''; /* اصلاح‌کننده، علت و مهلت را پنجرهٔ «ثبت رد» در sendAction می‌پرسد */
      const ok = await sendAction({action:'update', target:kind, id:id, values:values});
      if(ok && fixer && nameKey(fixer) !== nameKey(activeUserName())){ try{ await nudgeTo(fixer, kind, typeof rfTitle === 'function' ? rfTitle(kind, rowNow) : '', activeUserName() + ' این مورد را برای اصلاح به شما سپرد.', id); if(typeof invalidateNudges === 'function') invalidateNudges(); }catch(e){} }
      if(!ok){
        showDialog('err','ثبت نشد', lastServerError || 'دوباره تلاش کنید.');
        lastServerError = '';
      }else{ try{ window.__admMarkEdited && window.__admMarkEdited(kind, id); }catch(e){} }
      clearNetCache();
      setTimeout(loadAdmin, 400);
      return true;
    }
    return false;
  }


  /* نقاط زمانیِ شناخته‌شدهٔ یک مورد، از دو منبع:
       ۱) ستون‌های تاریخِ هر مرحله — برای موارد قدیمی که تاریخچه ندارند
       ۲) تاریخچهٔ جابه‌جایی‌ها — برای هر تغییری که در برنامه انجام شده
     هر دو با هم جمع و بر اساس تاریخ مرتب می‌شوند. تکراری‌ها (یک تاریخ
     و یک وضعیت) یک بار می‌آیند. اینطوری نمودار برای هر موردی که
     تاریخی دارد پر است، و با هر تغییر تازه دقیق‌تر می‌شود. */
  /* pick در نبودِ نام دقیق، تطابق تقریبی می‌کند. «تاریخ» زیرمجموعهٔ
     «تاریخ پرداخت» است، پس برای موردی که پرداخت نشده، تاریخ خودِ مورد
     برمی‌گشت و نمودار یک قطعهٔ «پرداخت شده» جعلی می‌ساخت. اینجا فقط
     تطابق دقیق قبول است. */
  function exact(row, faKey){
    if(!row || typeof row !== 'object') return '';
    const nk = normKey(faKey);
    const k = Object.prototype.hasOwnProperty.call(row, faKey) ? faKey : Object.keys(row).find(x => normKey(x) === nk);
    const v = (k === undefined) ? '' : row[k];
    return (v == null) ? '' : String(v).trim();
  }

  function rvPoints(kind, r){
    const pts = [];
    const add = (date, label, by) => {
      if(!date || !label) return;
      pts.push({date: date, label: String(label), by: by || ''});
    };

    add(exact(r,'تاریخ ارسال') || exact(r,'تاریخ'), 'ثبت اولیه', exact(r,'مهندس'));
    add(exact(r,'rvISent'), 'بررسی داخلی');
    add(exact(r,'rvIOk'),   'تأیید داخلی');
    add(exact(r,'rvPSent'), 'بررسی پیمانکار');
    add(exact(r,'rvPOk'),   'تأیید پیمانکار');
    add(exact(r,'rvCSent'), 'بررسی کارفرما');
    add(exact(r,'rvCOk'),   'تایید شده');
    // پرداخت فقط وقتی قطعه می‌گیرد که واقعاً تاریخ پرداخت داشته باشد
    add(exact(r,'تاریخ پرداخت'), 'پرداخت شده');

    stageLogOf(r).forEach(x => { if(x && x.to && x.date) add(x.date, x.to, x.by); });

    const seen = new Set();
    return pts.filter(x => {
      const k = dayKey(x.date) + '|' + x.label;
      if(!dayKey(x.date) || seen.has(k)) return false;
      seen.add(k); return true;
    }).sort((x, y) => String(dayKey(x.date)).localeCompare(String(dayKey(y.date))));
  }


