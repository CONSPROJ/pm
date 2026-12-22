  /* ====== فرم‌های ثبت دفتر فنی — راهنمای بخش‌ها، فیلدهای ضروری، وضعیت آمادگی و میان‌بر ثبت ====== */
  const afScroller = el => { let n = el && el.parentElement; while(n && n !== document.body){ const o = getComputedStyle(n).overflowY; if((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 2) return n; n = n.parentElement; } return null; };
  const afLbl = f => { const l = f && f.querySelector(':scope > label'); if(!l) return ''; const c = l.cloneNode(true); c.querySelectorAll('small, i, button, span').forEach(x => x.remove()); return c.textContent.trim(); };
  const afVal = el => String(el && el.value || '').trim();
  function afGo(af, sec){ if(!sec) return; const sc = afScroller(sec), nav = af.querySelector('.af-nav'), off = (nav ? nav.offsetHeight : 0) + 14;
    if(sc){ const y = sec.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - off; sc.scrollTo({top: Math.max(0, y), behavior: 'smooth'}); }
    else window.scrollTo({top: Math.max(0, sec.getBoundingClientRect().top + scrollY - off - 70), behavior: 'smooth'}); }

  /* ====== پیش‌نویس خودکار، «ثبت و بعدی» و رفتار هوشمند هر فرم ====== */
  const AF_KEEP = {statement: ['a-sName', 'a-sParty', 'a-sCno', 'a-sType', 'a-owner'], contract: ['a-cParty', 'a-cType', 'a-owner'],
    letter: ['a-lDir', 'a-lParty', 'a-owner'], minute: ['a-mMeet', 'a-mCat'], design: ['a-dOrigin', 'a-dParty', 'a-owner', 'a-dDate']};
  const afCls = el => Array.from(el.classList).find(c => /^a-[A-Za-z]/.test(c) && c !== 'a-addband' && c !== 'a-bandrm') || '';
  /* مقداردهی یک فیلد با همهٔ نمای وابسته‌اش (کپسول‌ها، کلید نوع نامه) */
  function afSet(af, el, v){
    if(!el) return;
    if(el.matches('.a-lDir')){ const b = af.querySelector('[data-ltrdir="' + v + '"]'); if(b && !b.classList.contains('on')) b.click(); return; }
    el.value = v;
    const box = el.closest('.af-chips'); if(box && el.tagName === 'SELECT') box.querySelectorAll('.af-c').forEach(c => c.classList.toggle('on', c.dataset.afv === v));
    const dsp = el.closest('.dsp-t'); if(dsp) dsp.querySelectorAll('[data-dspt]').forEach(c => { const on = c.dataset.dspt === v; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    /* فیلد متنی بی‌صدا پر می‌شود تا پرکردن خودکار قرارداد (و پنجرهٔ انتخابش) دوباره راه نیفتد؛ فقط مبلغ/تاریخ نمای خود را تازه می‌کنند */
    if(el.tagName === 'SELECT' || el.matches('.money-in, .date-in')){ el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); }
  }
  window.afKeepRead = (host, kind) => { const o = {}; (AF_KEEP[kind] || []).forEach(c => { const el = host.querySelector('.af .' + c); if(el && String(el.value || '').trim()) o[c] = el.value; }); return o; };
  window.afKeepApply = (host, o) => { const af = host.querySelector('.af'); if(!af || !o) return; af.__keep = o; af.__drChecked = true;
    Object.keys(o).forEach(c => afSet(af, af.querySelector('.' + c), o[c]));
    setTimeout(() => { try{ afSugNo(af); afCNo(af); afSync(af); const f = af.querySelector('[data-afrq] input'); const sc = afScroller(af); if(sc) sc.scrollTop = 0; if(f){ f.__noPop = true; f.focus({preventScroll: true}); } }catch(e){} }, 60); };

  /* پیش‌نویس: هر فرم ثبت تازه (برای هر پروژه و هر دسته) روی همین دستگاه نگه داشته می‌شود تا بستن نیمه‌کاره چیزی را گم نکند */
  const afDK = kind => { let pj = ''; try{ pj = (document.getElementById('projectName') || {}).value || ''; }catch(e){} return 'siteLogM.afDraft.v1:' + pj + ':' + kind; };
  const afDraftEls = af => Array.from(af.querySelectorAll('input[class*="a-"], textarea[class*="a-"], select[class*="a-"]')).filter(el => {
    if(el.type === 'hidden' || el.type === 'file' || el.closest('.dt, .um-box, .up-field, .afr, .af-autonf, .ds-sl')) return false;
    if(el.tagName === 'SELECT') return !!el.closest('.af-chips') || el.matches('.a-lDir');
    return !!afCls(el); });
  const afDirty = el => el.tagName === 'SELECT' ? !Array.from(el.options).some(o => o.selected && o.defaultSelected) : el.value !== el.defaultValue;
  function afDraftSave(host){
    const af = host.querySelector('.af'), kind = host.dataset.newKind; if(!af || !kind || af.__drApplying) return;
    const d = {}; let n = 0;
    afDraftEls(af).forEach(el => { const c = afCls(el); (d[c] = d[c] || []).push(el.value); if(afDirty(el) && String(el.value).trim() && !(af.__keep && af.__keep[c] === el.value)) n++; });
    try{ if(n) localStorage.setItem(afDK(kind), JSON.stringify({at: Date.now(), d})); else localStorage.removeItem(afDK(kind)); }catch(e){}
  }
  window.afDraftClear = kind => { try{ localStorage.removeItem(afDK(kind)); }catch(e){} };
  function afDraftRestore(host){
    const af = host.querySelector('.af'), kind = host.dataset.newKind; if(!af || af.__drChecked) return; af.__drChecked = true;
    let o = null; try{ o = JSON.parse(localStorage.getItem(afDK(kind)) || 'null'); }catch(e){}
    if(!o || !o.d || Date.now() - (o.at || 0) > 30 * 864e5){ window.afDraftClear(kind); return; }
    if(Array.from(af.querySelectorAll('[data-afrq]')).some(f => { const i = f.querySelector('.' + f.dataset.afrq); return i && i.value.trim(); })) return;   // کاربر همین حالا چیزی نوشته
    af.__drApplying = true;
    Object.keys(o.d).forEach(c => { const vals = o.d[c] || [];
      if(/^a-mBand/.test(c)){ const add = af.querySelector('.a-addband'); let k = 0; while(af.querySelectorAll('.' + c).length < vals.length && add && k++ < 40) add.click(); }
      const els = af.querySelectorAll('.' + c); vals.forEach((v, i) => { const el = els[i]; if(el && (el.tagName === 'SELECT' ? el.value !== v : el.value !== v)) afSet(af, el, v); }); });
    af.__drApplying = false;
    let tm = ''; try{ const d0 = new Date(o.at); tm = toFa(String(d0.getHours()).padStart(2, '0') + ':' + String(d0.getMinutes()).padStart(2, '0')); }catch(e){}
    af.insertAdjacentHTML('afterbegin', '<div class="af-draft" role="status"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v4l2.5 2.5"/><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3 4v4h4"/></svg>'
      + '<span><b>پیش‌نویس قبلی برگردانده شد</b><small>' + (Date.now() - o.at < 864e5 ? 'ذخیره‌شده ساعت ' + tm : 'از ' + toFa(Math.round((Date.now() - o.at) / 864e5)) + ' روز پیش') + ' — هر تغییری خودکار نگه داشته می‌شود</small></span>'
      + '<button type="button" data-afdrx="1">شروع از نو</button></div>');
    afSync(af);
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-afdrx]'); if(!b) return; e.preventDefault();
    const host = b.closest('[data-new-kind]'), kind = host && host.dataset.newKind; if(!kind) return;
    window.afDraftClear(kind); const body = host.querySelector('.nf-body'); const more = typeof addMoreBtn === 'function' ? addMoreBtn(kind) : '';
    if(body){ body.innerHTML = admEditHtml(kind, {}, 'new') + more; const af = body.querySelector('.af'); if(af){ af.__drChecked = true; afSync(af); } }
    try{ shrToast('فرم خالی شد'); }catch(er){} });
  { let t = 0; const q = e => { const h = e.target.closest && e.target.closest('[data-new-kind]'); if(!h || !h.querySelector(':scope .af') || !h.dataset.persist) return; clearTimeout(t); t = setTimeout(() => afDraftSave(h), 450); };
    document.addEventListener('input', q); document.addEventListener('change', q);
    document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-new-kind] .af :is(.af-c, [data-ltrdir], [data-dspt], .a-addband, .a-bandrm)')) q(e); }); }
  document.addEventListener('click', e => { if(!e.target.closest || !e.target.closest('.nf-toggle, #admNewBtn, [data-quick-new]')) return;
    setTimeout(() => document.querySelectorAll('.nf.open[data-new-kind][data-persist="1"]').forEach(h => { try{ afDraftRestore(h); }catch(er){} }), 160); });
  /* «ثبت و بعدی»: فرم پس از ثبت باز می‌ماند */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-afnext]'); if(!b) return; const h = b.closest('[data-new-kind]'); if(h) h.dataset.afnext = '1'; }, true);

  /* رفتار هوشمند هر فرم: برچسب‌ها و فیلدهای مرتبط با انتخاب‌ها عوض می‌شوند */
  const afLblSet = (af, cls, txt) => { const el = af.querySelector('.' + cls); const l = el && el.closest('.field') && el.closest('.field').querySelector(':scope > label'); if(!l) return;
    const tn = Array.from(l.childNodes).find(n => n.nodeType === 3 && n.data.trim()); if(tn && tn.data.trim() !== txt) tn.data = txt; };
  function afSmart(af){
    /* قرارداد / فاکتور */
    const ct = af.querySelector('.a-cType');
    if(ct && !af.querySelector('.ca3.on')){ const inv = ct.value === 'فاکتور'; af.classList.toggle('af-inv', inv);
      afLblSet(af, 'a-cTitle', inv ? 'عنوان فاکتور' : 'عنوان قرارداد'); afLblSet(af, 'a-cNo', inv ? 'شماره فاکتور' : 'شماره قرارداد');
      afLblSet(af, 'a-cParty', inv ? 'فروشنده / طرف فاکتور' : 'طرف قرارداد'); afLblSet(af, 'a-cAmount', inv ? 'مبلغ فاکتور (ریال)' : 'مبلغ قرارداد (ریال)');
      afLblSet(af, 'a-cStart', inv ? 'تاریخ فاکتور' : 'تاریخ شروع قرارداد'); }
    /* مدت قرارداد */
    const cs = af.querySelector('.a-cStart'), ce = af.querySelector('.a-cEnd');
    if(cs && ce){ let t = ''; try{ const a = faToDate(normDate(toEn(cs.value))), b = faToDate(normDate(toEn(ce.value)));
        if(a && b){ const d = Math.round((b - a) / 864e5); if(d < 0) t = '<em class="bad">تاریخ اتمام پیش از شروع است</em>'; else { const m = Math.floor(d / 30), r = d % 30; t = 'مدت: ' + (m ? toFa(m) + ' ماه' + (r ? ' و ' : '') : '') + (r || !m ? toFa(r) + ' روز' : ''); } } }catch(e){}
      let h = ce.closest('.field').querySelector('.af-dur'); if(!h){ h = document.createElement('small'); h.className = 'af-dur'; ce.closest('.field').appendChild(h); } if(h.innerHTML !== t) h.innerHTML = t; }
    /* مبلغ پرداختی: در ثبت تازه فقط وقتی مرحله «پرداخت شده» است (پرداخت‌ها بعداً از کارت سند ثبت می‌شوند) */
    const fold = af.querySelector('.afr-fold select'); af.classList.toggle('af-nopaid', !!fold && fold.value !== 'پرداخت شده');
    /* نامه: برچسب‌ها با نوع نامه */
    const ld = af.querySelector('.a-lDir'); if(ld){ const inn = ld.value === 'دریافتی';
      afLblSet(af, 'a-lDate', inn ? 'تاریخ دریافت' : 'تاریخ ارسال'); afLblSet(af, 'a-lParty', inn ? 'فرستنده' : 'گیرنده'); afLblSet(af, 'a-due', 'مهلت پاسخ'); }
    /* برچسب و پیوست اسناد: شمار انتخاب‌ها روی سربرگ جمع‌شده */
    af.querySelectorAll('.af-sec.dt').forEach(dt => { const n = dt.querySelectorAll('[data-dtt].on').length + dt.querySelectorAll('.um-chips > *').length;
      const hd = dt.querySelector(':scope > .af-h'); let c = hd && hd.querySelector('.dt-cnt'); if(hd && !c){ c = document.createElement('em'); c.className = 'dt-cnt'; hd.appendChild(c); }
      if(c){ c.textContent = n ? toFa(n) : 'اختیاری'; c.classList.toggle('on', !!n); } });
    /* بخش پنهان‌شده در نوار بخش‌ها هم دیده نمی‌شود */
    let k = 0; af.querySelectorAll('.af-nav [data-afgo]').forEach(b => { const sec = af.querySelector('[data-afs="' + b.dataset.afgo + '"]'); b.hidden = !!sec && !sec.getClientRects().length;
      const sp = b.querySelector('i > span'); if(!b.hidden && sp){ const t = toFa(++k); if(sp.textContent !== t) sp.textContent = t; } });
  }
  function afSync(af){
    if(!af || !af.isConnected) return;
    try{ afSmart(af); }catch(e){}
    if(!af.__cno && af.querySelector('.a-cNo')){ af.__cno = 1; try{ afCNo(af); }catch(e){} }
    const miss = [];
    af.querySelectorAll('[data-afrq]').forEach(f => { const i = f.querySelector('.' + f.dataset.afrq); if(i && !afVal(i)) miss.push(f); else f.classList.remove('af-bad'); });
    af.querySelectorAll('.af-nav [data-afgo]').forEach(b => { const sec = af.querySelector('[data-afs="' + b.dataset.afgo + '"]'); if(!sec) return;
      const ins = Array.from(sec.querySelectorAll('.field input[type="text"]:not([hidden]):not(.ctg-in):not(.ca3-q), .field textarea')).filter(i => i.offsetParent || i.getClientRects().length);
      const rq = Array.from(sec.querySelectorAll('[data-afrq]'));
      const ok = rq.every(f => afVal(f.querySelector('.' + f.dataset.afrq))) && (rq.length ? true : ins.some(i => afVal(i)));
      b.classList.toggle('ok', !!(ins.length || rq.length) && ok); });
    const st = af.querySelector('[data-afst]'); if(!st) return;
    /* پیش از اولین تایپ یا تلاش ثبت، فقط راهنمای خنثی؛ هشدار نارنجی برای فرمی که کاربر هنوز شروعش نکرده عجیب است */
    if(miss.length && !af.__tried && !af.__touched){ st.className = 'af-st hint'; st.innerHTML = '<span>فیلدهای ستاره‌دار (*) لازم‌اند</span>'; }
    else if(miss.length){ st.className = 'af-st need'; st.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/></svg><span>' + esc('«' + afLbl(miss[0]) + '» را وارد کنید') + '</span>'; }
    else { let desk = false; try{ desk = matchMedia('(hover:hover) and (min-width:760px)').matches; }catch(e){}
      st.className = 'af-st ok'; st.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>آمادهٔ ثبت</span>' + (desk ? '<kbd dir="ltr">Ctrl + Enter</kbd>' : ''); }
  }
  let afT = 0; const afSyncAll = () => { clearTimeout(afT); afT = setTimeout(() => document.querySelectorAll('.af').forEach(af => { if(af.getClientRects().length) afSync(af); }), 90); };
  document.addEventListener('input', e => { const af = e.target.closest && e.target.closest('.af'); if(!af) return; af.__touched = true; const f = e.target.closest('.af-bad'); if(f && afVal(e.target)){ f.classList.remove('af-bad'); const m = f.querySelector('.af-errm'); if(m) m.remove(); } afSyncAll(); });
  document.addEventListener('change', e => { if(e.target.closest && e.target.closest('.af')) afSyncAll(); });
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('.af, .nf-toggle, #admNewBtn, [data-quick-new], [data-addkind]')) afSyncAll(); });
  /* پیش از ثبت: فیلد ضروری خالی همان‌جا قرمز و با پیام کوتاه نشان داده می‌شود و فرم به آن می‌رود */
  window.afReqCheck = host => {
    const bad = Array.from(host.querySelectorAll('[data-afrq]')).filter(f => { const i = f.querySelector('.' + f.dataset.afrq); return i && !afVal(i); });
    if(!bad.length) return true;
    bad.forEach(f => { f.classList.add('af-bad'); if(!f.querySelector('.af-errm')) f.insertAdjacentHTML('beforeend', '<small class="af-errm">' + esc(afLbl(f) + ' لازم است') + '</small>'); });
    const f0 = bad[0], af = f0.closest('.af'), sec = f0.closest('.af-sec'); if(af) af.__tried = true;
    if(af && sec) afGo(af, sec); const i = f0.querySelector('.' + f0.dataset.afrq);
    if(i) setTimeout(() => { try{ i.__noPop = true; i.focus({preventScroll: true}); }catch(er){} }, 320);
    if(af) afSync(af);
    return false;
  };
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('.af-nav [data-afgo]'); if(!g) return; e.preventDefault();
    const af = g.closest('.af'); af.querySelectorAll('.af-nav [data-afgo]').forEach(b => b.classList.toggle('on', b === g));
    af.__afLock = Date.now(); afGo(af, af.querySelector('[data-afs="' + g.dataset.afgo + '"]'));
  });
  { let raf = 0; document.addEventListener('scroll', () => { if(raf) return; raf = requestAnimationFrame(() => { raf = 0;
      document.querySelectorAll('.af-nav').forEach(nav => { if(!nav.getClientRects().length) return; const af = nav.closest('.af'); if(af.__afLock && Date.now() - af.__afLock < 700) return;
        const lim = nav.getBoundingClientRect().bottom + 40; let cur = null;
        nav.querySelectorAll('[data-afgo]').forEach(b => { const s2 = af.querySelector('[data-afs="' + b.dataset.afgo + '"]'); if(s2 && s2.getBoundingClientRect().top <= lim) cur = b; });
        cur = cur || nav.querySelector('[data-afgo]');
        nav.querySelectorAll('[data-afgo]').forEach(b => b.classList.toggle('on', b === cur));
        if(cur && nav.scrollWidth > nav.clientWidth){ const nr = nav.getBoundingClientRect(), br = cur.getBoundingClientRect(); if(br.left < nr.left || br.right > nr.right) nav.scrollLeft += (br.left + br.width / 2) - (nr.left + nr.width / 2); }
      }); }); }, true); }
  /* صورت وضعیت تازه: شمارهٔ بعدی همان قرارداد پیشنهاد می‌شود */
  function afSugNo(af){
    const b = af && af.querySelector('[data-afsug]'); if(!b) return; const no = af.querySelector('.a-sNo');
    const cn = toEn(afVal(af.querySelector('.a-sCno'))).toLowerCase(), nm = normName(afVal(af.querySelector('.a-sName')));
    let mx = 0, n = 0;
    if(cn || nm) (typeof adminAll !== 'undefined' ? adminAll : []).forEach(x => { if(x.kind !== 'statement') return;
      const c2 = toEn(String(pick(x.row, AD.sCno) || '')).toLowerCase(), n2 = normName(String(pick(x.row, AD.sName) || ''));
      if(!((cn && c2 === cn) || (!cn && nm && n2 === nm))) return; n++; const v = parseInt(toEn(String(pick(x.row, AD.sNo) || '')).replace(/[^0-9]/g, ''), 10); if(v > mx) mx = v; });
    const nx = n ? mx + 1 : 0;
    b.hidden = !nx || !!afVal(no); b.dataset.v = nx ? toFa(nx) : '';
    b.innerHTML = nx ? 'شمارهٔ بعدی این قرارداد: <b>' + toFa(nx) + '</b> <span>— استفاده</span>' : '';
  }
  /* قرارداد: شمارهٔ بعدی پیشنهاد می‌شود (همان پیشوند پرتکرار، بزرگ‌ترین عدد + ۱) و شمارهٔ تکراری همان لحظه هشدار می‌گیرد */
  function afCNo(af){
    const no = af && af.querySelector('.a-cNo'); if(!no) return; const fld = no.closest('.field'); if(!fld) return;
    const b = fld.querySelector('[data-afcsug]'), w = fld.querySelector('.af-dup'), v = String(no.value || '').trim();
    const host = af.closest('[data-id]'), id = host ? host.dataset.id : '';
    if(w){ let hit = null; try{ hit = v && window.ctNoTaken ? window.ctNoTaken(id, '', v) : null; }catch(e){}
      w.hidden = !hit; w.innerHTML = hit ? 'این شماره قبلاً برای <b>' + esc(String(pick(hit, AD.cTitle) || '—')) + '</b>' + (pick(hit, AD.cParty) ? ' · ' + esc(String(pick(hit, AD.cParty))) : '') + ' ثبت شده است.' : ''; }
    if(!b) return;
    const G = new Map(); let fa = 0, n = 0;
    (typeof adminAll !== 'undefined' ? adminAll : []).forEach(x => { if(x.kind !== 'contract') return; const raw = String(pick(x.row, AD.cNo) || '').trim(); if(!raw) return;
      const m = toEn(raw).match(/^(.*?)(\d+)\s*$/); if(!m) return; n++; if(/[۰-۹]/.test(raw)) fa++;
      const g = G.get(m[1]) || {c: 0, mx: 0, len: 0}; g.c++; if(+m[2] > g.mx){ g.mx = +m[2]; g.len = m[2].length; } G.set(m[1], g); });
    let best = null, pre = ''; G.forEach((g, k) => { if(!best || g.c > best.c){ best = g; pre = k; } });
    let nx = ''; if(best){ nx = String(best.mx + 1); while(nx.length < best.len) nx = '0' + nx; nx = pre + (fa * 2 > n ? toFa(nx) : nx); }
    b.hidden = !nx || !!v; b.dataset.v = nx;
    b.innerHTML = nx ? 'شمارهٔ بعدی: <b>' + esc(nx) + '</b> <span>— استفاده</span>' : '';
  }
  document.addEventListener('input', e => { const t = e.target; if(t.matches && t.matches('.af .a-cNo')) setTimeout(() => afCNo(t.closest('.af')), 120); });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-afcsug]'); if(!b) return; e.preventDefault();
    const no = b.closest('.field').querySelector('.a-cNo'); no.value = b.dataset.v || ''; no.dispatchEvent(new Event('input', {bubbles: true})); no.dispatchEvent(new Event('change', {bubbles: true})); b.hidden = true; });
  document.addEventListener('input', e => { const t = e.target; if(t.matches && t.matches('.af .a-sCno, .af .a-sName, .af .a-sNo')) setTimeout(() => afSugNo(t.closest('.af')), 120); });
  document.addEventListener('change', e => { const t = e.target; if(t.matches && t.matches('.af .a-sCno, .af .a-sName')) setTimeout(() => afSugNo(t.closest('.af')), 120); });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-afsug]'); if(!b) return; e.preventDefault();
    const no = b.closest('.field').querySelector('.a-sNo'); no.value = b.dataset.v || ''; no.dispatchEvent(new Event('input', {bubbles: true})); b.hidden = true; });
  /* صورت وضعیت تازه: اول قرارداد انتخاب می‌شود (جست‌وجو با شماره، نام یا طرف)؛
     نام، طرف، شماره و شمارهٔ صورت وضعیت بعدی پر می‌شوند و شرایط مالی قرارداد می‌آید.
     کادرها همچنان دستی هم پر می‌شوند (قراردادی که هنوز ثبت نشده). */
  const ctpKey = v => normName(String(v || '')).replace(/\s+/g, '');
  function ctpList(q){
    const st = new Map();
    (typeof adminAll !== 'undefined' ? adminAll : []).forEach(x => { if(x.kind !== 'statement') return;
      const k = window.sfCKey(pick(x.row, AD.sCno), pick(x.row, AD.sName)); if(!k) return;
      const m = toEn(String(pick(x.row, AD.sNo) || '')).match(/\d+/), n = m ? +m[0] : 0;
      const o = st.get(k) || {c: 0, mx: 0}; o.c++; if(n > o.mx) o.mx = n; st.set(k, o); });
    const toks = normName(q).split(' ').filter(Boolean);
    return ctIndex().map(c => Object.assign({}, c, {st: st.get(window.sfCKey(c.n, c.s)) || {c: 0, mx: 0}}))
      .filter(c => { if(!toks.length) return true; const h = [c.n, c.s, c.p].map(ctpKey).join('|'); return toks.every(t => h.indexOf(t) !== -1); })
      .sort((a, b) => (b.src === 'قرارداد') - (a.src === 'قرارداد') || b.st.c - a.st.c || String(a.n).localeCompare(String(b.n), 'fa', {numeric: true}));
  }
  const ctpSub = c => [c.n ? 'شماره ' + toFa(c.n) : 'بی‌شماره', c.p, c.st.c ? toFa(c.st.c) + ' صورت وضعیت' : 'بدون صورت وضعیت'].filter(Boolean).map(esc).join(' · ');
  function ctpDraw(box, q){
    const L = box.querySelector('.ctp-l'), all = ctpList(q || ''), list = all.slice(0, 40);
    box.__ctp = list; box.__ctpAt = 0;
    L.innerHTML = (list.length ? list.map((c, i) => '<button type="button" class="ctp-i' + (i ? '' : ' on') + '" role="option" data-ctpi="' + i + '"><b>' + esc(c.s || '—') + '</b><small>' + ctpSub(c) + '</small></button>').join('')
        : '<div class="ctp-none">قراردادی با «' + esc(q) + '» پیدا نشد.</div>')
      + (all.length > list.length ? '<div class="ctp-none">' + toFa(all.length - list.length) + ' مورد دیگر — دقیق‌تر جست‌وجو کنید</div>' : '')
      + '<button type="button" class="ctp-i ctp-man" data-ctpman="1"><b>قرارداد در فهرست نیست</b><small>مشخصات را خودم وارد می‌کنم</small></button>';
    L.hidden = false; box.querySelector('.ctp-q').setAttribute('aria-expanded', 'true');
  }
  const ctpClose = box => { const L = box.querySelector('.ctp-l'); L.hidden = true; box.querySelector('.ctp-q').setAttribute('aria-expanded', 'false'); };
  function ctpApply(box, c){
    const af = box.closest('.af'); if(!af) return;
    const set = (cls, v) => { const t = af.querySelector('.' + cls); if(!t) return null; t.__ctFilling = true; t.value = v || ''; t.__ctLast = String(v || '').trim(); t.dataset.ctAuto = '1';
      t.classList.remove('ct-flash'); void t.offsetWidth; if(v) t.classList.add('ct-flash'); return t; };
    const ts = [set('a-sName', c.s), set('a-sParty', c.p), set('a-sCno', c.n)];
    const no = af.querySelector('.a-sNo');
    if(no && (!no.value.trim() || no.dataset.ctAuto === '1')){ ts.push(set('a-sNo', toFa((c.st.mx || 0) + 1))); }
    ts.filter(Boolean).forEach(t => { t.dispatchEvent(new Event('input', {bubbles: true})); t.__ctFilling = false; });
    const sel = box.querySelector('.ctp-sel');
    sel.innerHTML = '<span class="ctp-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="ctp-t"><b>' + esc(c.s || '—') + '</b><small>' + ctpSub(c)
      + (c.st.c ? ' · صورت وضعیت بعدی: ' + toFa(c.st.mx + 1) : '') + '</small></span><button type="button" class="ctp-x" data-ctpx="1">تغییر</button>';
    box.classList.add('picked'); ctpClose(box);
  }
  document.addEventListener('focusin', e => { const q = e.target.closest && e.target.closest('.ctp-q'); if(q) ctpDraw(q.closest('.ctp'), q.value); });
  document.addEventListener('input', e => { const q = e.target.closest && e.target.closest('.ctp-q'); if(q) ctpDraw(q.closest('.ctp'), q.value); });
  document.addEventListener('keydown', e => {
    const q = e.target.closest && e.target.closest('.ctp-q'); if(!q) return; const box = q.closest('.ctp'), L = box.querySelector('.ctp-l');
    if(e.key === 'Escape' && !L.hidden){ e.preventDefault(); e.stopPropagation(); ctpClose(box); return; }
    if(L.hidden || !(box.__ctp || []).length) return;
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); const n = box.__ctp.length; box.__ctpAt = (box.__ctpAt + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
      L.querySelectorAll('[data-ctpi]').forEach((b, i) => { b.classList.toggle('on', i === box.__ctpAt); if(i === box.__ctpAt) b.scrollIntoView({block: 'nearest'}); }); }
    else if(e.key === 'Enter'){ e.preventDefault(); ctpApply(box, box.__ctp[box.__ctpAt]); }
  }, true);
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-ctpi], [data-ctpman], [data-ctpx]');
    if(t){ e.preventDefault(); const box = t.closest('.ctp');
      if(t.dataset.ctpi != null){ const c = (box.__ctp || [])[+t.dataset.ctpi]; if(c) ctpApply(box, c); return; }
      if(t.dataset.ctpman){ ctpClose(box); box.classList.add('manual'); const n = box.closest('.af').querySelector('.a-sName'); if(n){ n.__noPop = true; n.focus(); } return; }
      box.classList.remove('picked', 'manual'); const q = box.querySelector('.ctp-q'); q.value = ''; q.focus(); return; }
    document.querySelectorAll('.ctp-l:not([hidden])').forEach(L => { const box = L.closest('.ctp'); if(!box.contains(e.target)) ctpClose(box); });
  });
  /* Ctrl/⌘ + Enter = ثبت یا ذخیره */
  document.addEventListener('keydown', e => {
    if(e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return; const af = e.target.closest && e.target.closest('.af'); if(!af) return;
    const b = af.querySelector(e.shiftKey ? '.af-foot [data-afnext]' : '.af-foot [data-save]:not([data-afnext])') || af.querySelector('.af-foot [data-save]:not([data-afnext])'); if(b && !b.disabled){ e.preventDefault(); b.click(); }
  });
  /* مرحلهٔ رسیدگی در سند تازه: پیش‌فرض «در حال تنظیم»؛ فهرست کامل مراحل فقط با «تغییر مرحله» */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-afrmore]'); if(!b) return; e.preventDefault();
    const box = b.closest('.afr-fold'); const on = !box.classList.contains('open'); box.classList.toggle('open', on); b.setAttribute('aria-expanded', on ? 'true' : 'false');
  });
  /* جست‌وجو در نوع سند طراحی */
  document.addEventListener('input', e => {
    const q0 = e.target.closest && e.target.closest('[data-dsptq]'); if(!q0) return;
    const box = q0.closest('.dsp-t'), q = String(q0.value || '').trim().toLowerCase();
    box.querySelectorAll('.dsp-g').forEach(g => { let n = 0; g.querySelectorAll('.dsp-c').forEach(c => { const hit = !q || c.textContent.toLowerCase().indexOf(q) !== -1 || c.classList.contains('on'); c.hidden = !hit; if(hit) n++; }); g.hidden = !n; });
  });
  document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.matches && e.target.matches('[data-dsptq]')){ e.preventDefault(); const c = e.target.closest('.dsp-t').querySelector('.dsp-c:not([hidden]):not(.on)'); if(c) c.click(); } });
  /* مسئولین بررسی داخلی فقط از مرحلهٔ «بررسی داخلی» به بعد انتخاب‌شدنی‌اند */
  window.rvwOffFor = st => { st = String(st || ''); return !st || st === RV_DRAFT; };
  function rvwLockSync(sel){
    const root = sel && sel.closest('.sec, .af, .adm-edit'); if(!root) return;
    const box = root.querySelector('.rvw-field.rvw2'); if(!box) return;
    const off = window.rvwOffFor(sel.value);
    if(off === box.classList.contains('rvw-off')) return;
    box.classList.toggle('rvw-off', off);
    const tg = box.querySelector('.rvw2-tg'), pk = box.querySelector('.rvw2-pk');
    if(tg){ tg.disabled = off; tg.setAttribute('aria-expanded', 'false'); }
    if(pk) pk.hidden = true;
    if(!off){ const n = box.querySelector('.a-rvWho'); if(tg && pk && !(n && n.value)){ pk.hidden = false; tg.setAttribute('aria-expanded', 'true'); } }
  }
  document.addEventListener('change', e => { const t = e.target; if(t && t.matches && t.matches('.afr > select')) rvwLockSync(t); }, true);
  function rvwSelHtml(list){
    if(!list.length) return '<span class="rvw2-empty">از فهرست زیر یک یا چند نفر را برای بررسی داخلی انتخاب کنید.</span>';
    return list.map((n, i) => '<span class="rvw2-chip"><i>' + toFa(i + 1) + '</i>' + avatarHtml(n, '', true)
      + '<b>' + esc(n) + '</b><button type="button" data-rvrm="' + esc(n) + '" aria-label="حذف ' + esc(n) + '">×</button></span>').join('');
  }
  function rvwSync(box){
    const hid = box && box.querySelector('.a-rvWho');
    if(!hid) return;
    /* ترتیب انتخاب حفظ می‌شود: قبلی‌ها سر جایشان، تازه‌ها ته فهرست */
    const onNow = Array.from(box.querySelectorAll('[data-rvfield].on')).map(x => x.dataset.rvfield);
    const prev = String(hid.value || '').split('|').filter(Boolean);
    const list = prev.filter(n => onNow.some(m => nameKey(m) === nameKey(n)))
      .concat(onNow.filter(n => !prev.some(m => nameKey(m) === nameKey(n))));
    hid.value = list.join('|');
    const sel = box.querySelector('.rvw2-sel'); if(sel) sel.innerHTML = rvwSelHtml(list);
    const cnt = box.querySelector('.rvw2-n'); if(cnt) cnt.textContent = list.length ? toFa(list.length) + ' نفر انتخاب شده' : 'کسی انتخاب نشده';
  }
  /* انتخاب مسئولین داخل فرم؛ مقدار در همان input مخفی نگه داشته می‌شود */
  document.addEventListener('click', e => {
    const rm = e.target.closest('[data-rvrm]');
    if(rm){
      e.preventDefault(); e.stopPropagation();
      const box = rm.closest('.rvw-field');
      box.querySelectorAll('[data-rvfield]').forEach(x => { if(nameKey(x.dataset.rvfield) === nameKey(rm.dataset.rvrm)) x.classList.remove('on'); });
      rvwSync(box);
      return;
    }
    const b = e.target.closest('[data-rvfield]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    b.classList.toggle('on');
    const box = b.closest('.rvw-field');
    if(box && box.querySelector('.rvw2-sel')) rvwSync(box);
    else{
      const hid = box && box.querySelector('.a-rvWho');
      if(hid) hid.value = Array.from(box.querySelectorAll('[data-rvfield].on')).map(x => x.dataset.rvfield).join('|');
    }
    /* با انتخاب مسئول، وضعیت رسیدگی خودکار «بررسی داخلی» می‌شود */
    try{
      const form = box && box.closest('.af');
      const rs = form && form.querySelector('.a-sReview, .a-cReview, .a-review');
      const n = (box.querySelector('.a-rvWho') || {}).value || '';
      if(rs && n && (!rs.value || rs.value === RV_DRAFT) && rs.value !== 'بررسی داخلی'){
        rs.value = 'بررسی داخلی';
        const ch = rs.closest('.af-chips');
        if(ch) ch.querySelectorAll('.af-c').forEach(x => x.classList.toggle('on', x.dataset.afv === 'بررسی داخلی'));
        rs.dispatchEvent(new Event('change', {bubbles:true}));
        const h = box.querySelector('.rvw2-n');
        if(h){ h.classList.remove('rvw2-flash'); void h.offsetWidth; h.classList.add('rvw2-flash'); h.textContent += ' · وضعیت: بررسی داخلی'; }
      }
    }catch(e2){}
  }, true);
  document.addEventListener('input', e => {
    if(!e.target.classList || !e.target.classList.contains('rvw2-find')) return;
    const q = e.target.value.trim().toLowerCase();
    e.target.closest('.rvw-field').querySelectorAll('.rvw2-p').forEach(p => { p.hidden = !!q && (p.dataset.q || '').indexOf(q) === -1; });
  });

  /* فرم دفتر فنی: کپسول وضعیت‌ها همان select مخفی را پر می‌کنند، و زیر
     مبلغ ریالی معادل تومانش همان لحظه نوشته می‌شود */
  document.addEventListener('click', e => {
    const c = e.target.closest('.af-c');
    if(!c) return;
    const box = c.closest('.af-chips');
    const sel = box && box.querySelector('select');
    if(!sel) return;
    if(box.classList.contains('af-multi')){
      c.classList.toggle('on');
      const v = Array.from(box.querySelectorAll('.af-c.on')).map(x => x.dataset.afv).join('، ');
      let o = Array.from(sel.options).find(x => x.value === v);
      if(!o){ o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o); }
      sel.value = v; sel.dispatchEvent(new Event('change', {bubbles:true}));
      return;
    }
    const again = c.classList.contains('on');
    /* در مسیر رسیدگی، کلیک دوباره روی مرحلهٔ جاری آن را خالی نمی‌کند */
    if(again && box.classList.contains('afr')) return;
    /* فرم ویرایش: پرش از مرحله‌های اجباری همین‌جا یادآوری می‌شود (ذخیره هم جلویش را می‌گیرد) */
    if(box.classList.contains('afr') && box.dataset.afr0 != null && window.rvJumpOk && !window.rvJumpOk(box.dataset.afr0, c.dataset.afv)){
      const sk = window.rvSkipped(box.dataset.afr0, c.dataset.afv);
      showDialog('warn', 'پرش از مرحله مجاز نیست', 'از «' + (box.dataset.afr0 || 'در حال تنظیم') + '» به «' + c.dataset.afv + '» مرحلهٔ ' + sk.map(x => '«' + x + '»').join(' و ')
        + ' جا می‌افتد. مرحله‌ها را به‌ترتیب جلو ببرید؛ پرش فقط با اجازهٔ «ویرایش مسیر گردش اسناد» (مسئول دفتر فنی) ممکن است.');
      return;
    }
    sel.value = again ? '' : c.dataset.afv;
    box.querySelectorAll('.af-c').forEach(x => x.classList.toggle('on', !again && x === c));
    /* گزینهٔ با مقدار خالی (مثل «قرارداد») یعنی حالت پیش‌فرض؛ با برداشتن انتخاب همان روشن می‌شود */
    if(sel.value === ''){ const z = box.querySelector('.af-c[data-afv=""]'); if(z) z.classList.add('on'); }
    sel.dispatchEvent(new Event('change', {bubbles:true}));
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if(!t || !t.classList || !t.classList.contains('money-in')) return;
    const tm = t.parentElement && t.parentElement.querySelector('.af-tm');
    if(!tm) return;
    const n = moneyNum2(t.value);
    tm.textContent = n ? 'معادل ' + arToman(n) + ' تومان' : '';
  });

  document.addEventListener('change', e => {
    const t = e.target; if(!t || !t.matches || !t.matches('.a-sReview, .a-cReview')) return;
    const f = t.closest('.af, form, .adm-form, .rv') || document; const v = NOTIFY_BY_REVIEW[t.value];
    if(!v) return;
    f.querySelectorAll('.a-sNotify, .a-cNotify').forEach(s2 => { s2.value = v; });
    f.querySelectorAll('[data-afnf]').forEach(x => { x.textContent = notifyText(v); });
  });
  /* ====== مبالغ صورت وضعیت: ناخالص تجمعی، حسن انجام کار، کسورات، خالص ======
     مبلغ هر صورت وضعیت تجمعی وارد می‌شود؛ ناخالص این دوره = تجمعی این صورت وضعیت − تجمعی صورت وضعیت
     قبلیِ همان قرارداد (به ترتیب شماره). حسن انجام کار (٪) در قرارداد تعیین می‌شود و کسورات خاص در خود
     صورت وضعیت. خالص = ناخالص دوره − حسن انجام کار − کسورات؛ همین در «مبلغ صورت وضعیت» می‌نشیند تا
     همهٔ جمع‌ها و پرداخت‌ها با مبلغ قابل پرداخت حساب شوند.
       «شرایط قرارداد»        کلید قرارداد¦{"ret":10}
       «مبالغ صورت وضعیت»    کلید قرارداد¦شماره¦{"cum","prev","ret","ded":[{"t","a"}]} */
  const SF_C_KIND = 'شرایط قرارداد', SF_S_KIND = 'مبالغ صورت وضعیت';
  /* پیش‌پرداخت بر کل قرارداد ('') یا فقط بخش تأمین ('s') یا فقط بخش اجرا ('i') از جدول بها:
     پایهٔ درصد پیش‌پرداخت جمع همان بخش است و استهلاک در هر صورت وضعیت فقط از پیشرفت همان بخش کم می‌شود */
  const CBH_TY_FA = {s: 'تأمین', i: 'اجرا'};
  const CADV_ON = {'': 'کل قرارداد', s: 'فقط تأمین', i: 'فقط اجرا'};
  const CADV_BL = {'': 'از مبلغ قرارداد', s: 'از جمع جدول تأمین', i: 'از جمع جدول اجرا'};
  const CADV_PL = {'': 'از ناخالص هر صورت وضعیت', s: 'از ناخالص بخش تأمین هر صورت وضعیت', i: 'از ناخالص بخش اجرای هر صورت وضعیت'};
  const SF_C = new Map(), SF_S = new Map();
  const sfCKey = (no, name) => normName(toEn(String(no || '').trim() || String(name || '').trim()));
  const sfNo = v => { const m = toEn(String(v || '')).match(/\d+/); return m ? +m[0] : NaN; };
  function sfLoad(lists){
    SF_C.clear(); SF_S.clear();
    ((lists && lists[SF_C_KIND]) || []).forEach(v => { const s0 = String(v), i = s0.indexOf('¦'); if(i < 1) return; try{ SF_C.set(s0.slice(0, i), JSON.parse(s0.slice(i + 1)) || {}); }catch(e){} });
    ((lists && lists[SF_S_KIND]) || []).forEach(v => { const p = String(v).split('¦'); if(p.length < 3) return; try{ SF_S.set(p[0] + '¦' + p[1], JSON.parse(p.slice(2).join('¦')) || {}); }catch(e){} });
  }
  window.sfLoad = sfLoad; window.sfCKey = sfCKey;
  async function sfSaveRow(kind, key, obj){ await recSave(kind, key, obj); try{ clearNetCache(); }catch(e){} }
  /* شمارهٔ قرارداد عوض شد: شرایط قرارداد و مبالغ صورت وضعیت‌هایش به کلید تازه (اول نوشتن، بعد پاک کردن) */
  window.sfKeyMove = async (oldCk, newCk) => {
    if(!oldCk || !newCk || oldCk === newCk) return;
    if(SF_C.has(oldCk)){ const o = SF_C.get(oldCk); SF_C.set(newCk, o); await sfSaveRow(SF_C_KIND, newCk, o); SF_C.delete(oldCk); await sfSaveRow(SF_C_KIND, oldCk, null); }
    for(const k of Array.from(SF_S.keys()).filter(k => k.slice(0, k.lastIndexOf('¦')) === oldCk)){ const nk = newCk + k.slice(oldCk.length), o = SF_S.get(k);
      SF_S.set(nk, o); await sfSaveRow(SF_S_KIND, nk, o); SF_S.delete(k); await sfSaveRow(SF_S_KIND, k, null); }
  };
  const sfRetOf = ck => { const o = SF_C.get(ck); return o && o.ret != null ? +o.ret : null; };
  /* پیش‌پرداخت قرارداد: مبلغ و درصد استهلاک از ناخالص هر صورت وضعیت تا تسویهٔ کامل */
  /* الحاقیه می‌تواند مبلغ یا درصد استهلاک پیش‌پرداخت را عوض کند */
  const sfAdvOf = ck => { const o = SF_C.get(ck) || {}; let A = null; try{ A = window.amdAdvOfCk ? window.amdAdvOfCk(ck) : null; }catch(e){}
    return {adv: (A && A.adv) || +o.adv || 0, p: A && A.advP != null ? +A.advP : (o.advP != null ? +o.advP : null), on: CADV_ON[o.advOn] && o.advOn ? o.advOn : ''}; };
  /* مبلغ مؤثر قرارداد (با الحاقیه‌ها) از روی کلید صورت وضعیت */
  function sfCtAmt(ck){ if(!ck) return 0; let r0 = null;
    (adminAll || []).some(a => { if(a.kind !== 'contract' || !a.row || cctAddV(a.row)) return false; if(sfCKey(pick(a.row, AD.cNo), pick(a.row, AD.cTitle)) !== ck) return false; r0 = a.row; return true; });
    return r0 ? (ctTotalAmt(r0) || 0) : 0; }
  function sfAdvUsed(ck, no){ let t = 0; SF_S.forEach((o, k) => { const i = k.lastIndexOf('¦'); if(k.slice(0, i) !== ck) return; const n = +k.slice(i + 1); if(isFinite(no) && n >= no) return; t += +o.advD || 0; }); return t; }
  /* صورت وضعیت قبلیِ همان قرارداد: بزرگ‌ترین شمارهٔ کمتر از این شماره */
  function sfPrev(ck, no, selfId){
    if(!ck || !isFinite(no)) return null;
    let best = null;
    (adminAll || []).forEach(a => { if(a.kind !== 'statement' || !a.row) return; const r = a.row; if(selfId && String(pick(r,AD.id)) === String(selfId)) return;
      if(sfCKey(pick(r,AD.sCno), pick(r,AD.sName)) !== ck) return; const n = sfNo(pick(r,AD.sNo)); if(!isFinite(n) || n >= no) return; if(!best || n > best.n) best = {n, r}; });
    if(!best) return null;
    const f = SF_S.get(ck + '¦' + best.n) || {};
    return {n: best.n, cum: f.cum != null ? +f.cum : null, cumP: f.cumP != null && f.cumP !== '' ? +f.cumP : null, r: best.r};
  }
  function sfCalc(o){
    const period = Math.max(0, (+o.cum || 0) - (+o.prev || 0));
    const ret = Math.round(period * (+o.ret || 0) / 100);
    const ded = (o.ded || []).reduce((t, d) => t + (+d.a || 0), 0);
    /* استهلاک پیش‌پرداخت (۸۸۷): بر پایهٔ تجمعی — تا این صورت وضعیت روی هم «درصد × ناخالص تجمعی» و هرگز بیش از کل پیش‌پرداخت.
       استهلاک‌های قبلی از صورت وضعیت‌های ثبت‌شده خوانده می‌شود؛ اگر ثبت نشده، از ناخالص تجمعی قبلی برآورد می‌شود (تا با جاافتادن سابقه، بیش از کل کم نشود) */
    const A = Math.max(0, +o.adv || 0), P = +o.advP || 0;
    /* پیش‌پرداخت فقط بر یک بخش (تأمین/اجرا): پایهٔ استهلاک پیشرفت همان بخش است */
    const cumB = o.on ? (+o.cumP || 0) : (+o.cum || 0), prevB = o.on ? (+o.prevP || 0) : (+o.prev || 0);
    const advBase = Math.max(0, cumB - prevB);
    const used = Math.min(A, +o.advUsed > 0 ? +o.advUsed : Math.round(Math.max(0, prevB) * P / 100));
    const advRem = Math.max(0, A - used);
    const adv = (A > 0 && P > 0) ? Math.max(0, Math.min(Math.min(A, Math.round(cumB * P / 100)) - used, advRem, advBase)) : 0;
    return {period, ret, ded, adv, advBase, used, partMissing: !!(o.on && !+o.cumP), advRem: advRem - adv, net: Math.max(0, period - ret - ded - adv)};
  }
  window.sfCalc = sfCalc;
  function sfRetFieldHtml(r){
    const ck = sfCKey(pick(r,AD.cNo), pick(r,AD.cTitle)), v = sfRetOf(ck);
    return '<div class="field" style="margin-bottom:8px;"><label>حسن انجام کار (٪) <small style="color:var(--muted);font-weight:500">از ناخالص هر صورت وضعیت کم می‌شود</small></label>'
      + '<input type="text" inputmode="decimal" class="a-cRet" value="' + esc(v != null ? toFa(v) : '') + '" placeholder="مثلاً ۱۰"></div>'
      + (function(){ const o0 = SF_C.get(ck) || {}, A = {adv: +o0.adv || 0, p: o0.advP != null ? +o0.advP : null, pd: +o0.advPd || 0, on: CADV_ON[o0.advOn] ? o0.advOn : ''};
        const kk = (window.cendKeyOfNo && window.cendKeyOfNo(pick(r, AD.cNo))) || ('#' + String(pick(r, AD.id) || ''));
        const amt = A.on ? (window.cbhTypeSumKey ? window.cbhTypeSumKey(kk, A.on) : 0) : (moneyNum2(pick(r, AD.cAmount)) || 0), nm = 'cadvOn' + Math.random().toString(36).slice(2, 8);
        const rr = A.adv && amt ? Math.round(A.adv / amt * 10000) / 100 : null, mv = v => v ? moneyView(String(Math.round(v))) : '';
        /* پیش‌پرداخت — درصد ← مبلغ خودکار (قابل ویرایش)، استهلاک، و مبلغ واقعاً پرداخت‌شده که می‌تواند فرق کند */
        return '<div class="field cadv"><div class="cadv-h"><b>پیش‌پرداخت</b><small>اختیاری — درصد را بزنید، مبلغ خودکار حساب می‌شود</small></div>'
          + '<div class="cadv-on" role="radiogroup" aria-label="پیش‌پرداخت بر"><span>پیش‌پرداخت بر</span>' + Object.keys(CADV_ON).map(k => '<label><input type="radio" class="a-cAdvOn" name="' + nm + '" value="' + k + '"' + (A.on === k ? ' checked' : '') + '><span>' + CADV_ON[k] + '</span></label>').join('') + '</div>'
          + '<div class="cadv-g">'
          + '<div class="field"><label>درصد پیش‌پرداخت (٪)<small class="cadv-bl">' + CADV_BL[A.on] + '</small></label><input type="text" inputmode="decimal" class="a-cAdvR" value="' + esc(rr != null ? toFa(rr) : '') + '" placeholder="مثلاً ۲۰"></div>'
          + '<div class="field"><label>مبلغ پیش‌پرداخت (ریال)<small>طبق قرارداد</small></label><input type="text" inputmode="numeric" class="a-cAdv money-in" value="' + esc(mv(A.adv)) + '" placeholder="ریال"><small class="af-tm"></small></div>'
          + '<div class="field"><label>استهلاک پیش‌پرداخت (٪)<small class="cadv-pl">' + CADV_PL[A.on] + '</small></label><input type="text" inputmode="decimal" class="a-cAdvP" value="' + esc(A.p != null ? toFa(A.p) : '') + '" placeholder="مثلاً ۲۵"></div>'
          + '<div class="field"><label>پیش‌پرداخت پرداخت‌شده (ریال)<small>اگر با مبلغ قرارداد فرق دارد</small></label><input type="text" inputmode="numeric" class="a-cAdvPd money-in" value="' + esc(mv(A.pd)) + '" placeholder="همان مبلغ پیش‌پرداخت"><small class="af-tm"></small></div>'
          + '</div><div class="cadv-s" data-cadvs="1"></div></div>'; })();
  }
  function sfFormHtml(r){
    const ck = sfCKey(pick(r,AD.sCno), pick(r,AD.sName)), no = sfNo(pick(r,AD.sNo)), f = (ck && isFinite(no) && SF_S.get(ck + '¦' + no)) || {};
    const pv = sfPrev(ck, no, pick(r,AD.id)), ret = f.ret != null ? f.ret : (sfRetOf(ck) != null ? sfRetOf(ck) : '');
    const mv = v => v != null && v !== '' ? moneyView(String(v)) : '';
    const ded = (f.ded && f.ded.length ? f.ded : []);
    return '<div class="sf" data-sf="1">'
      + '<div class="sf-h"><b>محاسبهٔ مبلغ</b><small>مبلغ تجمعی را وارد کنید؛ ناخالص این دوره، حسن انجام کار و خالص خودکار حساب می‌شود</small></div>'
      + '<div class="sf-g">'
      +   '<label><u>ناخالص تجمعی تا این صورت وضعیت</u><input type="text" inputmode="numeric" class="a-sfCum money-in" value="' + esc(mv(f.cum)) + '" placeholder="ریال"></label>'
      +   '<label><u>ناخالص تجمعی صورت وضعیت قبلی <em class="sf-pv">' + (pv ? 'شمارهٔ ' + toFa(pv.n) + (pv.cum == null ? ' (تجمعی ثبت نشده)' : '') : 'اولین صورت وضعیت') + '</em></u><input type="text" inputmode="numeric" class="a-sfPrev money-in" value="' + esc(mv(f.prev != null ? f.prev : (pv && pv.cum != null ? pv.cum : (pv ? '' : 0)))) + '" placeholder="ریال"></label>'
      +   '<label><u>حسن انجام کار (٪) <em>' + (sfRetOf(ck) != null ? 'طبق قرارداد' : 'در قرارداد ثبت نشده') + '</em></u><input type="text" inputmode="decimal" class="a-sfRet" value="' + esc(ret !== '' ? toFa(ret) : '') + '" placeholder="۰"></label>'
      + '</div>'
      + (function(){ const A = sfAdvOf(ck), adv = f.adv != null ? f.adv : A.adv, ap = f.advP != null ? f.advP : A.p;
          return '<div class="sf-g sf-adv">'
            + '<label><u>مبلغ پیش‌پرداخت <em class="sf-adv-src">' + (A.adv ? 'طبق قرارداد' : 'در قرارداد ثبت نشده') + '</em></u><input type="text" inputmode="numeric" class="a-sfAdv money-in" value="' + esc(adv ? moneyView(String(adv)) : '') + '" placeholder="ریال"></label>'
            + '<label><u>استهلاک پیش‌پرداخت (٪) <em class="sf-adv-rem"></em></u><input type="text" inputmode="decimal" class="a-sfAdvP" value="' + esc(ap != null && ap !== '' ? toFa(ap) : '') + '" placeholder="مثلاً ۷۰"></label>'
            + sfPartHtml(A.on, f, pv) + '</div>'; })()
      + '<div class="sf-ds"><u>کسورات خاص</u><div class="sf-dl">' + ded.map(d => '<div class="sf-d"><input type="text" class="sf-dt" value="' + esc(d.t || '') + '" placeholder="عنوان، مثلاً بیمه"><input type="text" inputmode="numeric" class="sf-da money-in" value="' + esc(mv(d.a)) + '" placeholder="ریال"><button type="button" class="sp-x" data-sfdrm="1" aria-label="حذف">×</button></div>').join('') + '</div>'
      +   '<button type="button" class="pg-lk" data-sfdadd="1">+ کسر تازه</button></div>'
      + '<div class="sf-out"></div></div>';
  }
  /* پیش‌پرداخت فقط بر تأمین یا اجرا: ناخالص تجمعی همان بخش (و تجمعی همان بخش در صورت وضعیت قبلی) */
  function sfPartPrev(pv){ return pv ? (pv.cumP != null ? pv.cumP : '') : 0; }
  function sfPartNote(pv){ return pv ? (pv.cumP != null ? 'قبلی ' + moneyView(String(pv.cumP)) : 'در صورت وضعیت قبلی ثبت نشده') : 'اولین صورت وضعیت'; }
  function sfPartHtml(on, f, pv){
    const pp = f && f.prevP != null && f.prevP !== '' ? f.prevP : sfPartPrev(pv);
    return '<label class="sf-part" data-on="' + (on || '') + '"' + (on ? '' : ' hidden') + '><u>ناخالص تجمعی بخش <b class="sf-pn">' + (CBH_TY_FA[on] || '') + '</b> تا این صورت وضعیت <em class="sf-pp">' + sfPartNote(pv) + '</em></u>'
      + '<input type="text" inputmode="numeric" class="a-sfCumP money-in" value="' + esc(f && f.cumP ? moneyView(String(f.cumP)) : '') + '" placeholder="ریال">'
      + '<input type="hidden" class="a-sfPrevP" value="' + esc(pp === '' ? '' : String(pp)) + '"></label>';
  }
  function sfRead(box){
    const n = c => moneyNum((box.querySelector(c) || {}).value || '');
    const pct = c => parseFloat(toEn((box.querySelector(c) || {}).value || '').replace(/[^\d.]/g, '')) || 0;
    const af = box.closest('.af') || box.parentElement || document; let advUsed = 0;
    try{ const ck = sfCKey((af.querySelector('.a-sCno') || {}).value, (af.querySelector('.a-sName') || {}).value), no = sfNo((af.querySelector('.a-sNo') || {}).value); if(ck) advUsed = sfAdvUsed(ck, no); }catch(e){}
    const pt = box.querySelector('.sf-part:not([hidden])'), on = pt ? pt.dataset.on || '' : '';
    /* درصد استهلاک خالی: همان نسبت پیش‌پرداخت به مبلغ قرارداد (روال معمول)، تا پیش‌پرداخت با پایان کار کامل مستهلک شود */
    let advP = pct('.a-sfAdvP'); const adv0 = n('.a-sfAdv'); box.__advAuto = 0;
    if(!advP && adv0 > 0 && !on){ try{ const ck = sfCKey((af.querySelector('.a-sCno') || {}).value, (af.querySelector('.a-sName') || {}).value), ct = sfCtAmt(ck); if(ct > adv0){ advP = Math.round(adv0 / ct * 10000) / 100; box.__advAuto = advP; } }catch(e){} }
    return Object.assign(on ? {on, cumP: n('.a-sfCumP'), prevP: n('.a-sfPrevP')} : {}, {adv: adv0, advP, advUsed,
      cum: n('.a-sfCum'), prev: n('.a-sfPrev'), ret: parseFloat(toEn((box.querySelector('.a-sfRet') || {}).value || '').replace(/[^\d.]/g, '')) || 0,
      ded: Array.from(box.querySelectorAll('.sf-d')).map(d => ({t: d.querySelector('.sf-dt').value.trim(), a: moneyNum(d.querySelector('.sf-da').value)})).filter(d => d.t || d.a)});
  }
  function sfPaint(box){
    const o = sfRead(box), c = sfCalc(o), af = box.closest('.af') || box.parentElement, out = box.querySelector('.sf-out');
    const row = (t, v, cls) => '<div class="' + (cls || '') + '"><span>' + t + '</span><b>' + (v ? moneyView(String(v)) : '۰') + '</b><small>' + (v ? arToman(v) + ' تومان' : '') + '</small></div>';
    if(out) out.innerHTML = o.cum ? row('ناخالص این دوره', c.period) + row('حسن انجام کار (' + toFa(o.ret || 0) + '٪)', c.ret, 'neg') + (c.adv ? row('استهلاک پیش‌پرداخت (' + toFa(o.advP || 0) + '٪' + (box.__advAuto ? ' نسبت پیش‌پرداخت به قرارداد' : '') + (o.on ? ' از بخش ' + CBH_TY_FA[o.on] : '') + ')', c.adv, 'neg') : (o.adv && o.advP && c.partMissing ? '<p class="sf-hint">برای استهلاک پیش‌پرداخت، ناخالص تجمعی بخش ' + CBH_TY_FA[o.on] + ' را وارد کنید.</p>' : '')) + (c.ded ? row('کسورات', c.ded, 'neg') : '') + row('خالص قابل پرداخت', c.net, 'net') : '<p class="sf-hint">با وارد کردن ناخالص تجمعی، خالص قابل پرداخت حساب و در «مبلغ قابل پرداخت» گذاشته می‌شود.</p>';
    { const em = box.querySelector('.sf-adv-rem'); if(em) em.textContent = o.adv ? 'ماندهٔ پیش‌پرداخت ' + arToman(Math.max(0, o.adv - (c.used || 0))) + ' تومان' + (o.cum ? ' · بعد از این ' + arToman(c.advRem) : '') : ''; }
    if(o.cum && af){ const a = af.querySelector('.a-sAmount'); if(a && !a.__userEdit){ a.value = moneyView(String(c.net)); a.__sf = true; a.dispatchEvent(new Event('input', {bubbles: true})); a.__sf = false; } }
  }
  document.addEventListener('input', e => {
    const t = e.target; if(!t || !t.closest) return;
    const box = t.closest('.sf'); if(box){ sfPaint(box); return; }
    if(t.matches && t.matches('.a-sAmount') && !t.__sf) t.__userEdit = !!t.value;
    if(t.matches && t.matches('.a-sCno, .a-sName, .a-sNo')){ const af = t.closest('.af'), bx = af && af.querySelector('.sf'); if(bx){ const ck = sfCKey((af.querySelector('.a-sCno') || {}).value, (af.querySelector('.a-sName') || {}).value), no = sfNo((af.querySelector('.a-sNo') || {}).value);
      const pv = sfPrev(ck, no, ''); const pi = bx.querySelector('.a-sfPrev'), em = bx.querySelector('.sf-pv'); if(em) em.textContent = pv ? 'شمارهٔ ' + toFa(pv.n) + (pv.cum == null ? ' (تجمعی ثبت نشده)' : '') : 'اولین صورت وضعیت';
      if(pi && !pi.__user) pi.value = pv && pv.cum != null ? moneyView(String(pv.cum)) : (pv ? '' : '۰'); const ri = bx.querySelector('.a-sfRet'); if(ri && !ri.value && sfRetOf(ck) != null) ri.value = toFa(sfRetOf(ck)); { const A = sfAdvOf(ck), ai = bx.querySelector('.a-sfAdv'), pi2 = bx.querySelector('.a-sfAdvP'), se = bx.querySelector('.sf-adv-src'); if(ai && !ai.value && A.adv) ai.value = moneyView(String(A.adv)); if(pi2 && !pi2.value && A.p != null) pi2.value = toFa(A.p); if(se) se.textContent = A.adv ? 'طبق قرارداد' : 'در قرارداد ثبت نشده';
        const pt = bx.querySelector('.sf-part'); if(pt){ pt.dataset.on = A.on; pt.hidden = !A.on; const pn = pt.querySelector('.sf-pn'), pe = pt.querySelector('.sf-pp'), pp = pt.querySelector('.a-sfPrevP');
          if(pn) pn.textContent = CBH_TY_FA[A.on] || ''; if(pe) pe.textContent = sfPartNote(pv); if(pp){ const v = sfPartPrev(pv); pp.value = v === '' ? '' : String(v); } }
        sfPaint(bx); } const rl = ri && ri.parentElement.querySelector('u em'); if(rl) rl.textContent = sfRetOf(ck) != null ? 'طبق قرارداد' : 'در قرارداد ثبت نشده'; sfPaint(bx); } }
    if(t.matches && t.matches('.a-sfPrev')) t.__user = true;
  });
  document.addEventListener('click', e => {
    const ad = e.target.closest && e.target.closest('[data-sfdadd]'); if(ad){ const L = ad.parentElement.querySelector('.sf-dl'); L.insertAdjacentHTML('beforeend', '<div class="sf-d"><input type="text" class="sf-dt" placeholder="عنوان، مثلاً بیمه"><input type="text" inputmode="numeric" class="sf-da money-in" placeholder="ریال"><button type="button" class="sp-x" data-sfdrm="1" aria-label="حذف">×</button></div>'); L.lastChild.querySelector('input').focus(); return; }
    const rm = e.target.closest && e.target.closest('[data-sfdrm]'); if(rm){ const bx = rm.closest('.sf'); rm.closest('.sf-d').remove(); sfPaint(bx); return; }
    /* ذخیرهٔ فرم: مبالغ صورت وضعیت و حسن انجام کار قرارداد هم ثبت می‌شوند */
    const sv = e.target.closest && e.target.closest('[data-save]'); if(!sv) return;
    const af = sv.closest('.af'); if(!af) return;
    const bx = af.querySelector('.sf');
    if(bx){ const ck = sfCKey((af.querySelector('.a-sCno') || {}).value, (af.querySelector('.a-sName') || {}).value), no = sfNo((af.querySelector('.a-sNo') || {}).value);
      if(ck && isFinite(no)){ const o = sfRead(bx); try{ o.advD = sfCalc(o).adv; delete o.advUsed; }catch(e2){} const has = o.cum || o.ded.length || o.adv; const k = ck + '¦' + no; if(has) SF_S.set(k, o); else SF_S.delete(k); sfSaveRow(SF_S_KIND, k, has ? o : null).catch(() => {}); } }
    const ri = af.querySelector('.a-cRet');
    if(ri){ const hid = ((sv.closest('[data-id]') || {}).dataset || {}).id, r0 = hid ? rowMap.get(hid, 'contract') : null;
      /* ویرایش: کلید همان شمارهٔ ذخیره‌شده؛ اگر شماره عوض شده، بعد از ذخیرهٔ ردیف همه‌چیز جابه‌جا می‌شود (ctRenameApply) */
      if(r0 && window.ctNoTaken && window.ctNoTaken(hid, pick(r0, AD.cNo), (af.querySelector('.a-cNo') || {}).value)) return;
      const ck = r0 ? sfCKey(pick(r0, AD.cNo), pick(r0, AD.cTitle)) : sfCKey((af.querySelector('.a-cNo') || {}).value, (af.querySelector('.a-cTitle') || {}).value); const v = parseFloat(toEn(ri.value).replace(/[^\d.]/g, ''));
      const av = moneyNum((af.querySelector('.a-cAdv') || {}).value || ''), apv = parseFloat(toEn((af.querySelector('.a-cAdvP') || {}).value || '').replace(/[^\d.]/g, ''));
      if(ck){ const base = Object.assign({}, SF_C.get(ck) || {}); if(isFinite(v)) base.ret = v; else delete base.ret; if(av) base.adv = av; else delete base.adv; if(isFinite(apv)) base.advP = apv; else delete base.advP;
        { const pd = moneyNum((af.querySelector('.a-cAdvPd') || {}).value || ''); if(pd) base.advPd = pd; else delete base.advPd; }
        { const on = (af.querySelector('.a-cAdvOn:checked') || {}).value || ''; if(on) base.advOn = on; else delete base.advOn; }
        const o = Object.keys(base).length ? base : null; if(o) SF_C.set(ck, o); else SF_C.delete(ck); sfSaveRow(SF_C_KIND, ck, o).catch(() => {}); } }
  }, true);
  /* پیش‌پرداخت قرارداد — درصد ⇄ مبلغ، خلاصهٔ مانده و تفاوت پرداخت */
  function cadvSync(box, src0){
    if(!box) return; const root = box.closest('.af, .ab-admf, form, .amd-m') || document;
    const q = c => box.querySelector(c), amtEl = root.querySelector('.a-cAmount');
    const num = v => moneyNum(String(v || '')) || 0, pct = v => { const n = parseFloat(toEn(String(v || '')).replace(/[^\d.]/g, '')); return isFinite(n) ? n : null; };
    const on = (box.querySelector('.a-cAdvOn:checked') || {}).value || '', cb = on ? root.querySelector('.cbh') : null;
    const amt = on ? (cb && window.cbhTypeSum ? window.cbhTypeSum(cb, on) : 0) : num(amtEl && amtEl.value), R = q('.a-cAdvR'), A = q('.a-cAdv'), P = q('.a-cAdvP'), D = q('.a-cAdvPd');
    { const bl = q('.cadv-bl'), pl = q('.cadv-pl'); if(bl) bl.textContent = CADV_BL[on] + (on && !amt ? ' (جدول ' + CBH_TY_FA[on] + ' خالی است)' : ''); if(pl) pl.textContent = CADV_PL[on]; }
    if(src0 === 'r' || (src0 === 'amt' && pct(R.value) != null)){ const r = pct(R.value); if(r != null && amt){ A.value = moneyView(String(Math.round(amt * r / 100))); } else if(src0 === 'r' && !String(R.value).trim()) A.value = ''; }
    if(src0 === 'a'){ const a = num(A.value); R.value = a && amt ? toFa(Math.round(a / amt * 10000) / 100) : ''; }
    const tm = (el) => { const s = el && el.parentNode.querySelector('.af-tm'); if(s){ const v = num(el.value); s.textContent = v ? 'معادل ' + arToman(v) + ' تومان' : ''; } };
    tm(A); tm(D);
    const a = num(A.value), pd = num(D.value), p = pct(P.value), r = pct(R.value), s = q('[data-cadvs]'); if(!s) return;
    const bits = [];
    if(a) bits.push('<span><u>پیش‌پرداخت' + (on ? ' (' + CADV_ON[on] + ')' : '') + '</u><b>' + esc(arToman(a)) + ' تومان</b>' + (r != null ? '<small>' + toFa(r) + '٪ ' + (on ? 'جمع جدول ' + CBH_TY_FA[on] : 'مبلغ قرارداد') + '</small>' : '') + '</span>');
    if(a && pd && pd !== a) bits.push('<span class="' + (pd < a ? 'w' : 'x') + '"><u>پرداخت‌شده</u><b>' + esc(arToman(pd)) + ' تومان</b><small>' + (pd < a ? esc(arToman(a - pd)) + ' تومان کمتر از قرارداد' : esc(arToman(pd - a)) + ' تومان بیشتر از قرارداد') + '</small></span>');
    if(a && p) bits.push('<span><u>استهلاک</u><b>' + toFa(p) + '٪</b><small>حدود ' + toFa(Math.ceil(100 / p)) + ' صورت وضعیت هم‌اندازه تا تسویه</small></span>');
    if(a && a < 1000) bits.push('<span class="x"><u>بررسی کنید</u><b>مبلغ خیلی کم است</b><small>اگر درصد است، در «درصد پیش‌پرداخت» بنویسید</small></span>');
    if(r != null && r > 100) bits.push('<span class="x"><u>بررسی کنید</u><b>درصد بیش از ۱۰۰</b><small>درصد پیش‌پرداخت باید بین ۰ و ۱۰۰ باشد</small></span>');
    s.innerHTML = bits.join(''); s.hidden = !bits.length;
  }
  window.cadvSync = cadvSync;
  document.addEventListener('input', e => { const t = e.target; if(!t || !t.classList) return;
    if(t.matches('.cadv input')){ cadvSync(t.closest('.cadv'), t.classList.contains('a-cAdvR') ? 'r' : t.classList.contains('a-cAdv') ? 'a' : t.classList.contains('a-cAdvOn') ? 'amt' : ''); return; }
    if(t.classList.contains('a-cAmount')){ const root = t.closest('.af, .ab-admf, form') || document; root.querySelectorAll('.cadv').forEach(b => cadvSync(b, 'amt')); } }, true);
  onAdded('.cadv:not([data-cadv])', b => { b.setAttribute('data-cadv', '1'); try{ cadvSync(b, ''); }catch(e){} }, {now: true});
  /* فرم که باز شد، خلاصهٔ محاسبه نقاشی شود */
  onAdded('.sf:not([data-sfp])', b => { b.setAttribute('data-sfp', '1'); try{ sfPaint(b); }catch(e){} });
