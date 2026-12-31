  /* در گزارش نیروی انسانی، فیلتر و جست‌وجو فقط کارت‌ها را غربال می‌کند */
  function hrFocus(){
    const q = String(hrQuery || '').trim();
    let shown = 0, only = null;
    document.querySelectorAll('#reportView .hr-card').forEach(card => {
      const nm = card.dataset.hr || '', d = card.dataset;
      let ok = true;
      if(hrState === 'active')  ok = +d.present > 0;
      if(hrState === 'absent')  ok = +d.present === 0;
      if(hrState === 'due')     ok = d.due === '1';
      if(hrState === 'clear')   ok = d.amt === '1' && d.due === '0';
      if(hrState === 'crit')    ok = d.crit === '1';
      if(ok && hrDoc === 'contract')   ok = d.ct === '1';
      if(ok && hrDoc === 'nocontract') ok = d.ct === '0';
      if(ok && hrDoc === 'statement')  ok = d.st === '1';
      const show = ok && (!q || rowMatches([nm, card.textContent], q));
      card.style.display = show ? '' : 'none';
      if(show){ shown++; only = card; }
      else{
        card.classList.remove('open');
        const a0 = card.querySelector('.hr-ar');
        if(a0) a0.textContent = '▾';
      }
    });
    if((q || hrState || hrDoc) && shown === 1 && only){
      only.classList.add('open');
      const ar = only.querySelector('.hr-ar');
      if(ar) ar.textContent = '▴';
    }
  }

  /* پروفایل پیمانکار: همان کارت، در یک پنجرهٔ مستقل و کاملاً باز */

  /* کارت یک پیمانکار برای یک بازهٔ دلخواه (امروز، ۷ یا ۳۰ روز) */
  document.addEventListener('click', e => {
    const t = e.target;
    const box = t.closest && t.closest('.hr-iss[data-hri]');
    if(!box) return;
    const all = t.closest('[data-hriall]');
    if(all){ e.stopPropagation(); const on = box.classList.toggle('all'); all.textContent = on ? 'بستن' : 'نمایش همهٔ ' + toFa(box.querySelectorAll('.hri-r').length) + ' مانع'; return; }
    const z = t.closest('[data-hriz]');
    if(!z) return;
    e.stopPropagation();
    const v = z.dataset.hriz;
    box.querySelectorAll('[data-hriz]').forEach(b2 => b2.classList.toggle('on', b2 === z));
    box.querySelectorAll('.hri-r').forEach(r => r.classList.toggle('zx', !!v && r.dataset.z !== v));
    if(v) box.classList.add('all');
    const ab = box.querySelector('[data-hriall]'); if(ab) ab.hidden = !!v;
  }, true);
  let hrIssuesCtx = null;       // موانع بازهٔ جاری برای کارت‌های پیمانکار
  /* یک درخواست در جریان برای هر کارت: پیش‌بارگیری با لمس و خودِ باز شدن کار را دوبار نمی‌کنند */
  const hrCardPending = new Map();
  function hrCardFor(name, mode, ref){
    const d0 = ref || lastDate || normDate(dateInput.value) || todayShamsi();
    const mk = name + '|' + mode + '|' + d0;
    const hm = hrCardMemo.get(mk);
    const fresh = () => { const h = hrCardMemo.get(mk); if(!h) return null; const t2 = document.createElement('div'); t2.innerHTML = h.html; return t2.firstElementChild; };
    if(hm && Date.now() - hm.t < NET_TTL) return Promise.resolve(fresh());
    if(hrCardPending.has(mk)) return hrCardPending.get(mk).then(c => fresh() || c);
    const pr = hrCardBuild(name, mode, d0).finally(() => hrCardPending.delete(mk));
    hrCardPending.set(mk, pr);
    return pr;
  }
  /* گزارش‌های یک پیمانکار در یک بازه: فقط ردیف‌های همان پیمانکار (با همهٔ املاهایش) خوانده می‌شود،
     نه کل گزارش‌های پروژه؛ اگر گزارش همان بازه قبلاً خوانده شده باشد، از همان استفاده می‌شود */
  const rangeForMemo = new Map();
  async function fetchRangeFor(name, d, mode){
    const dates = rangeDates(d, mode), key = mode + '|' + dates[0] + '|' + d;
    if(rangeCache && rangeCache.key === key) return rangeCache;
    const mem = rangeMemo.get(key); if(mem && Date.now() - mem.t < NET_TTL) return mem.data;
    const mk = normName(name) + '|' + key, m2 = rangeForMemo.get(mk); if(m2 && Date.now() - m2.t < NET_TTL) return m2.data;
    const names = new Set([name]);
    try{ aliasesOf(name).forEach(a => names.add(a)); }catch(e){}
    try{ const c = ctrCanon(name); names.add(c); (ctrBuild().members.get(normName(c)) || []).forEach(n => names.add(n)); }catch(e){}
    if(names.size > 40) return fetchRange(d, mode);
    const inl = '(' + Array.from(names).filter(Boolean).map(n => '"' + String(n).replace(/["\\]/g, '') + '"').join(',') + ')';
    const q = 'date_fa=gte.' + encodeURIComponent(dates[0]) + '&date_fa=lte.' + encodeURIComponent(dates[dates.length - 1]) + '&select=*&order=id.asc&limit=5000';
    let rw, is;
    try{ [rw, is] = await Promise.all([supaFetch('activities?' + q + '&contractor=in.' + encodeURIComponent(inl)), supaFetch('issues?' + q + '&party=in.' + encodeURIComponent(inl)).catch(() => [])]); }
    catch(e){ return fetchRange(d, mode); }
    const data = {key, dates, rows: (rw || []).map(x => fromSupa('activities', x)), issues: (is || []).map(x => fromSupa('issues', x)), machines: []};
    try{ const memo = new Map(); ctrCanonRows(data.rows, memo); ctrCanonRows(data.issues, memo); }catch(e){}
    rangeForMemo.set(mk, {t: Date.now(), data}); if(rangeForMemo.size > 20) rangeForMemo.delete(rangeForMemo.keys().next().value);
    return data;
  }
  async function hrCardBuild(name, mode, ref){
    /* ref: تاریخ پایان بازه. کارت پیمانکار (پنجره) مستقل از روزِ انتخاب‌شده
       در گزارش، همیشه تا امروز حساب می‌شود. */
    const d = ref || lastDate || normDate(dateInput.value) || todayShamsi();
    let adm = lastAdminDay;
    if(!adm){ try{ adm = (await fetchBundle(d)).admin; }catch(e){} }
    let rows = [], dates = rangeDates(d, mode), iss = [];
    try{
      if(mode === 'day'){ const b = await fetchBundle(d); rows = (b.day && b.day.rows) || []; iss = (b.day && b.day.issues) || []; dates = [d]; }
      else { const rc = await fetchRangeFor(name, d, mode); rows = rc.rows || []; iss = rc.issues || []; dates = rc.dates || dates; }
    }catch(e){}
    const mk = name + '|' + mode + '|' + d;
    const tmp = document.createElement('div');
    const keepIss = hrIssuesCtx, keepOnly = hrOnly;
    hrIssuesCtx = iss; hrOnly = name;
    try{ tmp.innerHTML = hrReportHtml(rows, adm, dates, d); }catch(e){ return null; }
    finally{ hrIssuesCtx = keepIss; hrOnly = keepOnly; }
    const hit = Array.from(tmp.querySelectorAll('.hr-card')).find(c => sameEntity(c.dataset.hr || '', name)) || null;
    if(hit){ hrCardMemo.set(mk, {t: Date.now(), html: hit.outerHTML}); if(hrCardMemo.size > 12) hrCardMemo.delete(hrCardMemo.keys().next().value); }
    return hit;
  }
  const hrCardMemo = new Map();
  /* پیش‌بارگیری: با لمس یا نگه داشتن موس روی نام پیمانکار، کارتش از همان لحظه آماده می‌شود */
  (function(){
    const SEL = '[data-hrprof], [data-ktctr], [data-cdxprof], [data-flrctr]';
    const nameOf = el => el.dataset.hrprof || el.dataset.ktctr || el.dataset.cdxprof || el.dataset.flrctr || '';
    let last = '', lastAt = 0;
    const warm = e => {
      const el = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if(!el) return;
      const n = String(nameOf(el) || '').trim();
      if(!n || (n === last && Date.now() - lastAt < 5000)) return;
      last = n; lastAt = Date.now();
      try{ const t = ctrTypeOf(n); if(t === 'cons' || t === 'emp' || t === 'own') return; }catch(err){}
      ckCrewLoad(n, 'month').catch(() => {});
    };
    document.addEventListener('pointerdown', warm, {passive:true, capture:true});
    document.addEventListener('pointerover', e => { if(e.pointerType !== 'mouse') return; clearTimeout(warm.t); warm.t = setTimeout(() => warm(e), 160); }, {passive:true});
  })();
  /* انتخاب بازه به شکل یک دکمهٔ جمع‌وجور («۳۰ روز اخیر · ۲۹/۷–۲۸/۸ ▾») با فهرست کوچک، به‌جای پنج دکمهٔ کنار هم
     که روی گوشی بریده می‌شد. همان data-ctrange و .ctr می‌ماند تا رسیدگی‌ها دست نخورند. */
  const CT_RANGES = [['day', 'امروز', 'گزارش امروز'], ['week', '۷ روز اخیر', 'یک هفته'], ['month', '۳۰ روز اخیر', 'یک ماه'], ['quarter', '۳ ماه اخیر', 'یک فصل'], ['year', 'یک سال اخیر', 'دوازده ماه']];
  /* بازهٔ زمانی = اسلایدر کشیدنی: ریل با پنج ایستگاه، دستگیره که با انگشت/موس کشیده می‌شود و روی نزدیک‌ترین ایستگاه می‌نشیند، برچسب هر ایستگاه زیرش (کلیک‌خور)،
     بالای ریل نام بازهٔ جاری و تاریخش. ایستگاه‌ها همان `.ctr[data-ctrange]` اند و رهاکردن دستگیره همان دکمه را می‌زند تا منطق قبلی دست نخورد. */
  const CT_RSHORT = {day:'امروز', week:'۷ روز', month:'۳۰ روز', quarter:'۳ ماه', year:'۱ سال'};
  window.ctRangeHtml = function(mode, span){
    const cur = CT_RANGES.find(x => x[0] === mode) || CT_RANGES[2], ix = CT_RANGES.indexOf(cur), n = CT_RANGES.length;
    const dt = span && span[1] && mode !== 'year' ? (span[0] === span[1] || mode === 'day' ? span[1] : span[0] + ' تا ' + span[1]) : '';
    return '<div class="ct-sld" style="--n:' + n + ';--i:' + ix + '" data-i="' + ix + '">'
      + '<div class="ct-sld-hd"><b>' + cur[1] + '</b>' + (dt ? '<small>' + esc(dt) + '</small>' : '') + '</div>'
      + '<div class="ct-sld-tr"><i class="ct-sld-fl"></i>' + CT_RANGES.map((x, k) => '<i class="ct-sld-tk' + (k <= ix ? ' in' : '') + '" style="--k:' + k + '"></i>').join('')
      + '<b class="ct-sld-th" role="slider" tabindex="0" aria-label="بازهٔ زمانی" aria-valuemin="0" aria-valuemax="' + (n - 1) + '" aria-valuenow="' + ix + '" aria-valuetext="' + esc(cur[1]) + '"></b></div>'
      + '<div class="ct-sld-lb">' + CT_RANGES.map(([m, lb, h], k) => '<button type="button" class="ctr' + (m === cur[0] ? ' on' : '') + '" data-ctrange="' + m + '" style="--k:' + k + '" title="' + esc(lb) + ' — ' + esc(h) + '">' + (CT_RSHORT[m] || lb) + '</button>').join('')
      /* بازهٔ دلخواه (از … تا …) کنار بازه‌های آماده */
      +   '<button type="button" class="ctr ctr-cus" data-ctcus title="بازهٔ دلخواه — از تاریخ … تا تاریخ …">' + icon('calendar-blank') + '<span>دلخواه</span></button></div></div>';
  };
  (function(){
    const N = () => CT_RANGES.length;
    const setI = (g, v, live) => { g.style.setProperty('--i', v); g.classList.toggle('drag', !!live); const r = Math.round(v);
      g.querySelectorAll('.ct-sld-tk').forEach((t, k) => t.classList.toggle('in', k <= r)); g.querySelectorAll('.ct-sld-lb > .ctr').forEach((b, k) => b.classList.toggle('near', k === r));
      const hb = g.querySelector('.ct-sld-hd > b'); if(hb && CT_RANGES[r]) hb.textContent = CT_RANGES[r][1]; };
    const commit = g => { const r = Math.round(parseFloat(g.style.getPropertyValue('--i')) || 0); setI(g, r, false);
      const b = g.querySelectorAll('.ct-sld-lb > .ctr')[r]; if(b && !b.classList.contains('on')){ const d = g.querySelector('.ct-sld-hd > small'); if(d) d.style.opacity = '.3'; b.click(); } };
    const at = (g, x) => { const r = g.querySelector('.ct-sld-tr').getBoundingClientRect(); const rtl = getComputedStyle(g).direction === 'rtl';
      let f = (rtl ? r.right - x : x - r.left) / r.width; f = Math.max(0, Math.min(1, f)); return f * (N() - 1); };
    let D = null;
    document.addEventListener('pointerdown', e => { const tr = e.target.closest && e.target.closest('.ct-sld-tr'); if(!tr) return; const g = tr.parentNode;
      e.preventDefault(); D = {g, id: e.pointerId}; try{ tr.setPointerCapture(e.pointerId); }catch(er){} setI(g, at(g, e.clientX), true); const th = g.querySelector('.ct-sld-th'); if(th) th.focus({preventScroll:true}); });
    document.addEventListener('pointermove', e => { if(!D || e.pointerId !== D.id) return; e.preventDefault(); setI(D.g, at(D.g, e.clientX), true); }, {passive:false});
    const up = e => { if(!D || e.pointerId !== D.id) return; const g = D.g; D = null; commit(g); };
    document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    document.addEventListener('keydown', e => { const th = e.target.closest && e.target.closest('.ct-sld-th'); if(!th) return; const g = th.closest('.ct-sld'); const i0 = Math.round(parseFloat(g.style.getPropertyValue('--i')) || 0);
      const rtl = getComputedStyle(g).direction === 'rtl'; let i = i0;
      if(e.key === 'ArrowLeft') i += rtl ? 1 : -1; else if(e.key === 'ArrowRight') i += rtl ? -1 : 1; else if(e.key === 'Home') i = 0; else if(e.key === 'End') i = N() - 1; else return;
      e.preventDefault(); i = Math.max(0, Math.min(N() - 1, i)); if(i !== i0){ setI(g, i, false); commit(g); } });
    /* زدن برچسب: دستگیره همان لحظه می‌لغزد */
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.ct-sld-lb > [data-ctrange]'); if(!b) return; const g = b.closest('.ct-sld');
      const k = Array.from(g.querySelectorAll('.ct-sld-lb > .ctr')).indexOf(b); if(!b.classList.contains('on')){ setI(g, k, false); const d = g.querySelector('.ct-sld-hd > small'); if(d) d.style.opacity = '.3'; } }, true);
  })();
  /* بازهٔ دلخواه کارت پیمانکار — پنجرهٔ کوچک «از … تا …» زیر نوار بازه */
  document.addEventListener('click', e => {
    const cb = e.target.closest && e.target.closest('#ctProfModal [data-ctcus]');
    const pop0 = document.querySelector('#ctProfModal .ct-cusp');
    if(!cb){ if(pop0 && !e.target.closest('.ct-cusp') && !e.target.closest('.jcal')) pop0.remove(); return; }
    if(cb.dataset.ctrange && !e.isTrusted) return;          /* اعمال: همان کلیک برنامه‌ای به رسیدگی کارت می‌رسد */
    e.preventDefault(); e.stopPropagation();
    if(pop0){ pop0.remove(); return; }
    /* به خود پنجره وصل می‌شود با جای ثابت زیر دکمه (نوار بازه overflow:hidden دارد و پنجرهٔ کوچک بریده و نامرئی می‌شد) */
    const host = document.getElementById('ctProfModal') || document.body;
    const cur = /^c:/.test(cb.dataset.ctrange || '') ? cb.dataset.ctrange.slice(2).split('|') : null;
    const t0 = todayShamsi(), f0 = (function(){ try{ return rangeDates(t0, 'month')[0]; }catch(er){ return t0; } })();
    const pop = document.createElement('div'); pop.className = 'ct-cusp';
    pop.innerHTML = '<div class="ct-cusp-r"><label><span>از</span><input type="text" class="date-in" data-ccf inputmode="numeric" value="' + esc(toFa(cur ? cur[0] : f0)) + '"></label>'
      + '<label><span>تا</span><input type="text" class="date-in" data-cct inputmode="numeric" value="' + esc(toFa(cur ? (cur[1] || t0) : t0)) + '"></label>'
      + '<button type="button" class="ct-cusp-go" data-ccgo>نمایش</button></div><small class="ct-cusp-m">بیشترین بازه دو سال</small>';
    host.appendChild(pop);
    const place = () => { const r = cb.getBoundingClientRect(), w = pop.offsetWidth || 300, vw = window.innerWidth;
      pop.style.position = 'fixed'; pop.style.top = Math.round(r.bottom + 8) + 'px'; pop.style.left = Math.round(Math.max(8, Math.min(r.left, vw - w - 8))) + 'px'; pop.style.right = 'auto'; };
    place();
    pop.addEventListener('click', ev => {
      ev.stopPropagation();
      if(!ev.target.closest('[data-ccgo]')) return;
      const f = normDate(toEn(pop.querySelector('[data-ccf]').value || '')), t = normDate(toEn(pop.querySelector('[data-cct]').value || ''));
      const m = pop.querySelector('.ct-cusp-m');
      const a = f && faToDate(f), b = t && faToDate(t);
      if(!a || !b){ m.textContent = 'تاریخ‌ها را به شکل ۱۴۰۵/۰۸/۰۱ بنویسید.'; m.classList.add('bad'); return; }
      if(a > b){ m.textContent = 'تاریخ «از» باید پیش از «تا» باشد.'; m.classList.add('bad'); return; }
      if((b - a) / 86400000 > 731){ m.textContent = 'بازه بیش از دو سال است.'; m.classList.add('bad'); return; }
      pop.remove();
      cb.classList.remove('on'); cb.dataset.ctrange = 'c:' + f + '|' + t;
      cb.click();
    });
  }, true);
  /* بستن فهرست بازه: با انتخاب، کلیک بیرون یا Escape */
  document.addEventListener('click', e => { const pk = e.target.closest && e.target.closest('.ct-rmenu [data-ctrange]');
    document.querySelectorAll('details.ct-rdd[open]').forEach(d => { if(pk ? d.contains(pk) : !d.contains(e.target)) d.removeAttribute('open'); });
    if(pk){ const d = pk.closest('details.ct-rdd'), b = d && d.querySelector('summary > b'); const it = CT_RANGES.find(x => x[0] === pk.dataset.ctrange); if(b && it){ b.textContent = it[1]; const sm = d.querySelector('summary > small'); if(sm) sm.remove(); } } });
  document.addEventListener('keydown', e => { if(e.key !== 'Escape') return; document.querySelectorAll('details.ct-rdd[open]').forEach(d => d.removeAttribute('open'));
    const p = document.querySelector('.ct-cusp'); if(p && !document.querySelector('.jcal:not([hidden])')){ e.stopPropagation(); p.remove(); } }, true);
  document.addEventListener('click', e => { const g = e.target.closest && e.target.closest('[data-hrtabgo]'); if(!g) return; e.stopPropagation();
    const sp = g.closest('.hr-split'), t = sp && sp.querySelector('[data-hrtab="' + g.dataset.hrtabgo + '"]'); if(t) t.click(); }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hrzall]'); if(!b) return; e.stopPropagation(); const z = b.closest('.hr-zones'); const on = !z.classList.contains('all'); z.classList.toggle('all', on); b.textContent = on ? 'نمایش کمتر' : 'همهٔ محل‌ها'; }, true);
  /* بازهٔ هر کارت در گزارش نیروی انسانی: فقط همان کارت عوض می‌شود و
     زبانهٔ باز سر جایش می‌ماند */
  document.addEventListener('click', async e => {
    const rb = e.target.closest('.hr-card [data-ctrange]');
    if(!rb || rb.closest('#ctProfModal') || rb.classList.contains('on')) return;
    e.stopPropagation();
    const card = rb.closest('.hr-card');
    const sp = card.querySelector(':scope > .hr-split');
    if(!sp) return;
    const onTab = sp.querySelector('[data-hrtab].on');
    const keep = onTab ? onTab.dataset.hrtab : 'work';
    sp.querySelectorAll('.ctr').forEach(b => b.classList.toggle('on', b === rb));
    sp.classList.add('ct-loading');
    const cd = await hrCardFor(card.dataset.hr || '', rb.dataset.ctrange);
    sp.classList.remove('ct-loading');
    if(!cd){ showDialog && showDialog('err', 'دریافت نشد', 'گزارش این بازه در دسترس نیست.'); return; }
    const nsp = cd.querySelector(':scope > .hr-split'), nhv = cd.querySelector('.hv-stats'), hv = card.querySelector('.hv-stats');
    if(nsp) sp.innerHTML = nsp.innerHTML;
    if(nhv && hv) hv.innerHTML = nhv.innerHTML;
    const tb = sp.querySelector('[data-hrtab="' + keep + '"]');
    if(tb) tb.click();
  }, true);

  /* پروندهٔ طرفی که گزارش کارگاهی ندارد (مشاور، کارفرما یا پیمانکار تازه):
     نقش و دیسیپلین، و اسناد دفتر فنیِ مربوط به او */
  function ctPartyDocs(name){
    const hit = n => { try{ return !!n && sameEntity(n, name); }catch(e){ return false; } };
    const out = [];
    (adminAll || []).forEach(x => {
      const r = x.row; let rel = '';
      if(x.kind === 'design'){
        if(hit(pick(r,AD.dParty))) rel = 'طراح';
        else{ try{ const L = dsRevsOf(r).flatMap(rv => rv.log || []); if(L.some(y => y && y.at && hit(y.at))) rel = (dsHolderNow(r) && hit(dsHolderNow(r).at)) ? 'الان نزد اوست' : 'در گردش'; }catch(e){} }
      }else if(x.kind === 'statement' || x.kind === 'contract'){ if(hit(pick(r, x.kind === 'statement' ? AD.sParty : AD.cParty))) rel = 'طرف قرارداد'; }
      else if(x.kind === 'letter'){ if(hit(pick(r,AD.lParty))) rel = 'طرف نامه'; }
      else if(x.kind === 'minute'){ if(hit(pick(r,AD.mOwner))) rel = 'مسئول انجام'; else if(hit(pick(r,AD.mFollow))) rel = 'مسئول پیگیری'; else if(window.mnPartyList && window.mnPartyList(r).some(hit)) rel = 'حاضر جلسه'; }
      if(!rel) return;
      const t = x.kind === 'design' ? dsTitle(r) : x.kind === 'minute' ? (pick(r,AD.mText) || pick(r,AD.mSubject) || '')
              : x.kind === 'letter' ? (pick(r,AD.lSubject) || 'نامه') : x.kind === 'contract' ? (pick(r,AD.cTitle) || pick(r,AD.cSubject) || 'قرارداد') : (pick(r,AD.sName) || 'صورت وضعیت');
      const st = x.kind === 'design' ? (pick(r,AD.dStatus) || '') : '';
      out.push({kind: x.kind, id: pick(r,AD.id), t, rel, st, now: rel === 'الان نزد اوست', row: r, d: (function(){ try{ return admSentDate(x.kind, r) || ''; }catch(e){ return ''; } })()});
    });
    return out.sort((a, b) => (b.now - a.now));
  }
  /* کارنامهٔ بررسی یک طرف در اسناد طراحی: هر بار که سند نزدش بوده، چند روز ماند و نتیجه چه شد */
  function ctPartyStints(name){
    const hit = n => { try{ return !!n && sameEntity(n, name); }catch(e){ return false; } };
    const out = [];
    (adminAll || []).filter(x => x.kind === 'design').forEach(x => {
      let revs = []; try{ revs = dsRevsOf(x.row); }catch(e){}
      revs.forEach((rv, ri) => {
        const L = (rv.log || []).filter(y => y && y.st), isCur = ri === revs.length - 1 && !rv.sup;
        L.forEach((y, i) => {
          if(!y.at || !hit(y.at)) return;
          const nx = L[i + 1], open = !nx && isCur && !dsDone(y.st);
          const end = nx ? nx.d : (open ? todayShamsi() : '');
          const dd = (y.d && end) ? faDiff(y.d, end) : null;
          out.push({row: x.row, id: pick(x.row,AD.id), t: pick(x.row,AD.dTitle) || 'سند طراحی', no: pick(x.row,AD.dNo) || '', rev: rv.rev, st: y.st,
            days: dd != null && dd >= 0 ? dd : null, open, res: nx && DS_CODE[nx.st] ? DS_CODE[nx.st] : '', lim: DUE_LIM.d[y.st]});
        });
      });
    });
    return out;
  }
