  /* ====== فیچرهای مدیریتی (fx): عکس پیشرفت روی پلان، ایرادهای تحویل واحد، پیش‌بینی پروژه، امتیاز پیمانکاران ======
     همه در جدول lists با «کلید¦JSON»؛ عکس‌ها در فضای ابری (uploadS3Any). */
  const FX_PLAN = 'پلان طبقه', FX_PIN = 'عکس پیشرفت', FX_SNAG = 'ایراد تحویل', FX_FC = 'پیش‌بینی پروژه';
  const fxC = new Map();
  async function fxList(kind, force){
    if(!force && fxC.has(kind)) return fxC.get(kind);
    const r = await supaFetch('lists?kind=eq.' + encodeURIComponent(kind) + '&select=value&limit=5000', {prefer: 'return=representation'}).catch(() => []) || [];
    const L = r.map(x => { const v = String(x.value || ''), i = v.indexOf('¦'); if(i < 1) return null; try{ return {id: v.slice(0, i), o: JSON.parse(v.slice(i + 1)) || {}}; }catch(e){ return null; } }).filter(Boolean);
    fxC.set(kind, L); return L;
  }
  async function fxPut(kind, id, o){
    /* بی‌اینترنت (یا قطع وسط کار): تغییر روی دستگاه می‌ماند، همان لحظه در برنامه دیده می‌شود و با وصل شدن فرستاده می‌شود */
    const local = () => { const L = fxC.get(kind); if(L){ const i = L.findIndex(x => x.id === id); if(o){ if(i >= 0) L[i].o = o; else L.push({id, o}); } else if(i >= 0) L.splice(i, 1); } };
    const queue = () => { oqSet(oqGet().filter(x => !(x && x.__op === 'fx' && x.kind === kind && x.id === id)).concat([{__op: 'fx', kind, id, o: o || null}])); local(); oqBadge();
      try{ shrToast('اینترنت قطع است؛ تغییر روی دستگاه ماند و با وصل شدن فرستاده می‌شود'); }catch(e){} };
    if(!navigator.onLine){ queue(); return; }
    try{ await fxPutNet(kind, id, o); }catch(e){ if(oqNet(e)){ queue(); return; } throw e; }
    local();
  }
  const fxPutNet = recSave;
  window.fxPutNet = fxPutNet;
  const fxId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const fxUrlC = new Map();
  function fxImg(link){ if(!link) return Promise.resolve(''); if(fxUrlC.has(link)) return fxUrlC.get(link);
    const pr = (async () => { let a = null; try{ a = attachList(link)[0]; }catch(e){} if(!a) return ''; if(a.src === 's3'){ const k = a.thumb && !fxImg.full ? a.thumb : a.key; return await s3Url(k, a.name, false, a.slot); } return a.url; })().catch(() => '');
    fxUrlC.set(link, pr); return pr; }
  function fxImgFill(root){ (root || document).querySelectorAll('img[data-fximg]:not([src])').forEach(im0 => lazyImg(im0, im => { im.decoding = 'async'; const full = im.dataset.full === '1'; fxImg.full = full; const p = fxImg(im.dataset.fximg); fxImg.full = false; p.then(u => { if(u) im.src = u; }); })); }
  function fxPick(accept){ return new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept || 'image/*'; i.onchange = () => res(i.files && i.files[0] || null); i.click(); }); }
  function fxModal(id, title, sub, body, wide){
    let m = document.getElementById(id); if(m) m.remove();
    m = document.createElement('div'); m.id = id; m.className = 'modal-bg fx-bg';
    m.innerHTML = '<div class="modal fx-m' + (wide ? ' wide' : '') + '"><div class="fx-hd"><div><b>' + title + '</b>' + (sub ? '<small class="fx-sub">' + sub + '</small>' : '') + '</div><button type="button" class="ico-btn" data-fxx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div><div class="fx-bd">' + body + '</div></div>';
    document.body.appendChild(m);
    m.addEventListener('click', e => { if(e.target === m || e.target.closest('[data-fxx]')){ m.remove(); } });
    return m;
  }

  /* صفحهٔ کامل = یک الگوی برگشت: دکمهٔ بستنِ سربرگ به «‹ بازگشت» در ابتدای سربرگ تبدیل می‌شود (همان کار را می‌کند) و در حالت پنجره‌ای برمی‌گردد */
  const PG_X = '[data-fxx], [data-ogdx], #profileX, [data-lax], [data-rcx], [data-mtgx], [data-wkrx], .modal-head > .x, .modal-head > button.x, .fx-hd > .ico-btn, button[aria-label="بستن"]';
  const PG_BACK_I = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  window.pgBackOn = m => { try{ const hd = m.querySelector('.fx-hd, .modal-head, .rc-h, .la-h, .og-desk-h'); const x = hd && hd.querySelector(PG_X); if(!x || x.classList.contains('as-back')) return;
      x.__pgHtml = x.innerHTML; x.__pgNext = x.nextSibling; x.__pgPar = x.parentNode; x.classList.add('as-back'); x.innerHTML = PG_BACK_I + '<span>بازگشت</span>';
      const par = x.parentNode, rev = /reverse/.test(getComputedStyle(par).flexDirection); if(rev) par.appendChild(x); else par.insertBefore(x, par.firstChild); }catch(e){} };
  window.pgBackOff = m => { try{ m.querySelectorAll('.as-back').forEach(x => { x.classList.remove('as-back'); if(x.__pgHtml != null) x.innerHTML = x.__pgHtml; try{ if(x.__pgPar) x.__pgPar.insertBefore(x, x.__pgNext && x.__pgNext.parentNode === x.__pgPar ? x.__pgNext : null); }catch(e){} }); }catch(e){} };
  function fxPagePos(m){ try{ const W = window.innerWidth, H = window.innerHeight, h = document.querySelector('.app-head'), t = document.getElementById('tabBar');
    let top = h && h.offsetHeight ? Math.max(0, h.getBoundingClientRect().bottom) : 0, r = 0, l = 0, b = 0;
    const tr = t && t.offsetWidth ? t.getBoundingClientRect() : null;
    if(tr && tr.height > H * .6){ if(tr.left > W / 2) r = W - tr.left; else l = tr.right; }     /* ستون کناری دسکتاپ */
    else if(tr && tr.top > H / 2) b = Math.max(0, H - tr.top);                                 /* نوار پایین گوشی */
    m.style.inset = top + 'px ' + r + 'px ' + b + 'px ' + l + 'px'; }catch(e){} }
  /* در گوشی زیر نوار پایین، صفحهٔ قبلی دیده نشود */
  function fxPageSync(){ try{ document.documentElement.classList.toggle('fxp', !!document.querySelector('.modal-bg.fx-page:not([hidden])')); window.dispatchEvent(new Event('pm:navsync')); }catch(e){} }
  /* بخشی که از میز کار باز می‌شود و خودش پنجره است: روی دسکتاپ به‌جای پنجرهٔ کوچک روی «فعالیت‌ها»، صفحهٔ کامل در جای محتوا */
  const fxVis = el => !el.hidden && el.isConnected && getComputedStyle(el).display !== 'none';
  function fxPageUnset(m){ try{ window.pgBackOff(m); }catch(e){} m.classList.remove('fx-page'); m.style.inset = ''; delete m.dataset.wsk; if(m.__pgObs){ m.__pgObs.disconnect(); m.__pgObs = null; } fxPageSync(); }
  /* پنجره همان لحظهٔ ساخته شدن (پیش از اولین نقاشی، با MutationObserver) صفحه می‌شود */
  window.fxPageWatch = k => { const before = new Set(Array.from(document.querySelectorAll('.modal-bg')).filter(fxVis)); let done = false, mo = null;
    const tick = () => { if(done) return true; const m = Array.from(document.querySelectorAll('.modal-bg')).reverse().find(x => fxVis(x) && !before.has(x) && x.id !== 'profileModal' && x.id !== 'confirmModal');
      if(!m) return false; done = true; if(mo) mo.disconnect();
      m.classList.add('fx-pg-in');
      document.querySelectorAll('.modal-bg.fx-page').forEach(x => { if(x !== m) window.fxPageClose(x); });
      m.classList.add('fx-page'); m.dataset.wsk = k; try{ window.wsFamPut && window.wsFamPut(m, k); }catch(e){} fxPagePos(m); fxPageSync(); try{ window.pgBackOn(m); }catch(e){}
      if(m.__pgObs) m.__pgObs.disconnect(); /* دو ناظر روی یک پنجره همدیگر را بی‌پایان صدا می‌زدند */
      const o = new MutationObserver(() => { if(!fxVis(m)) fxPageUnset(m); }); o.observe(m, {attributes: true, attributeFilter: ['hidden', 'style', 'class']}); m.__pgObs = o;
      const o2 = new MutationObserver(() => { if(!m.isConnected){ o2.disconnect(); fxPageSync(); } }); o2.observe(document.body, {childList: true}); return true; };
    if(tick()) return; mo = new MutationObserver(() => { tick(); }); mo.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style']});
    setTimeout(() => { if(!done && mo) mo.disconnect(); }, 1500); };
  window.fxPageClose = one => { const L = one ? [one] : Array.from(document.querySelectorAll('.modal-bg.fx-page'));
    L.forEach(x => { if(x.classList.contains('fx-bg')) x.remove(); else { x.hidden = true; fxPageUnset(x); } }); if(L.length) fxPageSync(); };
  window.addEventListener('resize', () => document.querySelectorAll('.modal-bg.fx-page').forEach(fxPagePos));
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#tabBar'); if(!t || !document.querySelector('.modal-bg.fx-page')) return;
    if(e.target.closest('.sb-ght, [data-sbtg], input')) return; window.fxPageClose(); }, true);
  const fxMe = () => activeUserName() || '';

  /* ---------- ۱) نقشهٔ تعاملی طبقه ----------
     پلان طبقه یک تصویر؛ روی آن سه لایه سنجاق: «ایراد» (Snag)، «ایمنی» (HSE) و «پیشرفت» (عکس‌های تاریخ‌دار یک نقطه).
     ایراد و ایمنی گردش دارند: باز ← رفع شد (مسئول) ← تأیید شد (ناظر)، با مسئول، اولویت، مهلت، عکس و سابقه.
     بزرگ‌نمایی با چرخ/دو انگشت/دکمه، جابه‌جایی با کشیدن، فیلتر لایه و وضعیت و جست‌وجو، و چاپ پلان با فهرست.
     سنجاق‌های قدیمی (بدون نوع) همان «پیشرفت» هستند. */
  const FXQ_I = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const FXQ_T = {
    snag: {t: 'ایراد', tt: 'ایراد (Snag)', c: '#d1493f', ic: FXQ_I('<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17h.01"/>')},
    hse:  {t: 'ایمنی', tt: 'مشاهدهٔ ایمنی (HSE)', c: '#e08a12', ic: FXQ_I('<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M12 9v4M12 16h.01"/>')},
    prog: {t: 'پیشرفت', tt: 'عکس پیشرفت', c: '#2f7fa8', ic: FXQ_I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>')}
  };
  const FXQ_TK = ['snag', 'hse', 'prog'];
  const FXQ_ST = [['open', 'باز'], ['fixed', 'رفع شد'], ['ok', 'تأیید شد']];
  const FXQ_PR = [['h', 'فوری'], ['m', 'معمولی'], ['l', 'کم']];
  const fxPin = {f: '', add: '', open: '', lay: {snag: 1, hse: 1, prog: 1}, st: 'all', q: '', z: 1, tx: 0, ty: 0};
  const fxqT = p => FXQ_T[p.o.t] ? p.o.t : 'prog';
  const fxqSt = p => fxqT(p) === 'prog' ? '' : (p.o.st || 'open');
  const fxqNum = (pins, p) => { const t = fxqT(p); return pins.filter(x => fxqT(x) === t).indexOf(p) + 1; };
  const fxqCanAdd = t => { try{ return t === 'hse' ? (can('write.hse') || can('hse.notify') || spCanE()) : (spCanE() || can('sp.prog')); }catch(e){ return false; } };
  const fxqCanOk = t => { try{ return t === 'hse' ? (can('write.hse') || spCanE()) : (spCanE() || can('sp.prog')); }catch(e){ return false; } };
  const fxqMine = p => { try{ return !!p.o.who && nameKey(p.o.who) === nameKey(fxMe()); }catch(e){ return false; } };
  const fxqCanFix = p => fxqCanOk(fxqT(p)) || fxqMine(p);
  const fxqCanEd = p => fxqCanOk(fxqT(p)) || (!!p.o.by && (function(){ try{ return nameKey(p.o.by) === nameKey(fxMe()); }catch(e){ return false; } })());
  const fxqLate = p => { const st = fxqSt(p); if(!st || st === 'ok' || !p.o.due) return false; try{ return faToDate(p.o.due) < faToDate(todayShamsi()); }catch(e){ return false; } };
  const fxqPins = () => (fxC.get(FX_PIN) || []).filter(x => x.o.f === fxPin.f);
  const fxqVis = p => { const t = fxqT(p); if(!fxPin.lay[t]) return false; const st = fxqSt(p);
    if(fxPin.st === 'late'){ if(!fxqLate(p)) return false; } else if(fxPin.st !== 'all' && st && st !== fxPin.st) return false; else if(fxPin.st !== 'all' && !st) return false;
    if(fxPin.q){ const q = fxPin.q; if(![p.o.n, p.o.ds, p.o.who, p.o.by].some(v => String(v || '').indexOf(q) >= 0)) return false; }
    return true; };
  const fxqFl = () => { try{ return spFloors(); }catch(e){ return []; } };
  async function fxPinsOpen(fk){
    const F = fxqFl();
    await Promise.all([fxList(FX_PLAN), fxList(FX_PIN)]).catch(() => {});
    if(!fk){ const P = fxC.get(FX_PLAN) || []; const w = F.find(f => P.some(x => x.id === f.key && x.o && x.o.im)); fk = (w || F[0] || {}).key || ''; }
    Object.assign(fxPin, {f: fk, add: '', open: '', z: 1, tx: 0, ty: 0});
    const m = fxModal('fxPinM', 'نقشهٔ تعاملی', 'ایراد، ایمنی و پیشرفت را روی پلان هر طبقه سنجاق کنید؛ هر سنجاق مسئول، مهلت، عکس و گردش تأیید دارد', '<div class="fx-wait">در حال خواندن…</div>', true);
    m.classList.add('fxq-bg');
    fxqShell(); m.addEventListener('click', fxPinClick); m.addEventListener('input', fxqInput); m.addEventListener('change', fxqChange);
  }
  window.fxPinsOpen = fxPinsOpen;
  const fxPinGo = async p => { await fxPinsOpen(p.o.f); fxPin.open = p.id; fxqPinsPaint(); fxqSide(); };
  /* قاب ثابت هر طبقه؛ سنجاق‌ها، نوار و ستون کناری جدا تازه می‌شوند تا تصویر پلان دوباره بارگذاری نشود */
  function fxqShell(){
    const m = document.getElementById('fxPinM'); if(!m) return; const B = m.querySelector('.fx-bd');
    const plan = ((fxC.get(FX_PLAN) || []).find(x => x.id === fxPin.f) || {}).o || {};
    const F = fxqFl(), all = fxC.get(FX_PIN) || [];
    const opn = k => all.filter(x => x.o.f === k && fxqSt(x) && fxqSt(x) !== 'ok').length;
    const planEd = spCanE() || (function(){ try{ return can('sp.prog'); }catch(e){ return false; } })();
    B.innerHTML = '<div class="fxq">'
      + '<div class="fxq-top"><label class="fxq-fl"><span>طبقه</span><select data-fxqf="1" data-nons="1">' + (F.length ? F.map(f => '<option value="' + esc(f.key) + '"' + (f.key === fxPin.f ? ' selected' : '') + '>' + esc(f.label || f.key) + (opn(f.key) ? ' — ' + toFa(opn(f.key)) + ' باز' : '') + '</option>').join('') : '<option value="">طبقه‌ای تعریف نشده</option>') + '</select></label>'
      +   '<div class="fxq-add" data-fxqaddw="1"></div>'
      +   '<span class="fxq-sp"></span>'
      +   (plan.im ? '<button type="button" class="fxq-tb" data-fxqprint="1" title="چاپ پلان با سنجاق‌ها و فهرست">' + FXQ_I('<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>') + '<span>چاپ</span></button>' : '')
      +   (planEd ? '<button type="button" class="fxq-tb" data-fxqds="1" title="پلان از فایل‌های اسناد طراحی">' + FXQ_I('<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>') + '<span>از اسناد طراحی</span></button>' : '')
      +   (planEd ? '<button type="button" class="fxq-tb" data-fxplan="1">' + FXQ_I('<path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"/><path d="M12 4v12M7 9l5-5 5 5"/>') + '<span>' + (plan.im ? 'عوض کردن پلان' : 'بارگذاری پلان') + '</span></button>' : '')
      + '</div>'
      + '<div class="fxq-flt" data-fxqflt="1"></div>'
      + (plan.src && (plan.src.no || plan.src.t) ? '<small class="fxq-src">پلان از سند طراحی <b dir="ltr">' + esc(plan.src.no || '') + '</b> ' + esc(plan.src.t || '') + (plan.src.rev !== '' && plan.src.rev != null ? ' · ویرایش ' + esc(toFa(plan.src.rev)) : '') + (plan.src.pg ? ' · صفحهٔ ' + toFa(plan.src.pg) : '') + '</small>' : '')
      + '<div class="fxq-w">'
      +   (plan.im ? '<div class="fxq-stage" data-fxqstage="1"><div class="fxq-cv" data-fxqcv="1"><img data-fximg="' + esc(plan.im) + '" data-full="1" alt="پلان طبقه" draggable="false"><div class="fxq-pl" data-fxqpl="1"></div></div>'
      +     '<div class="fxq-zm"><button type="button" data-fxqz="in" aria-label="بزرگ‌نمایی">' + FXQ_I('<path d="M12 5v14M5 12h14"/>') + '</button><button type="button" data-fxqz="out" aria-label="کوچک‌نمایی">' + FXQ_I('<path d="M5 12h14"/>') + '</button><button type="button" data-fxqz="fit" aria-label="اندازهٔ کامل">' + FXQ_I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>') + '</button></div>'
      +     '<div class="fxq-hint" data-fxqhint="1" hidden></div></div>'
          : '<div class="fxq-stage empty"><div class="fx-empty"><b>هنوز پلانی برای این طبقه نیست</b><small>یک تصویر از پلان طبقه (عکس، اسکرین‌شات نقشه یا PNG خروجی نقشه‌خوان) بارگذاری کنید تا بتوانید ایراد، ایمنی و پیشرفت را روی آن سنجاق کنید.</small>' + (planEd ? '<div class="fxq-eb"><button type="button" class="xlh-b pri" data-fxqds="1">انتخاب از اسناد طراحی</button><button type="button" class="xlh-b" data-fxplan="1">بارگذاری فایل تصویر</button></div>' : '') + '</div></div>')
      +   '<aside class="fxq-side" data-fxqside="1"></aside>'
      + '</div></div>';
    fxImgFill(B); fxqStageBind(B.querySelector('[data-fxqstage]')); fxqView(); fxqRefresh();
  }
  function fxqRefresh(){ fxqAddBar(); fxqFilters(); fxqPinsPaint(); fxqSide(); }
  function fxqAddBar(){
    const w = document.querySelector('#fxPinM [data-fxqaddw]'); if(!w) return;
    const plan = ((fxC.get(FX_PLAN) || []).find(x => x.id === fxPin.f) || {}).o || {};
    if(!plan.im){ w.innerHTML = ''; return; }
    w.innerHTML = FXQ_TK.filter(fxqCanAdd).map(t => '<button type="button" class="fxq-ab t-' + t + (fxPin.add === t ? ' on' : '') + '" data-fxqadd="' + t + '" style="--c:' + FXQ_T[t].c + '">' + (fxPin.add === t ? FXQ_I('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>') + '<span>لغو</span>' : FXQ_T[t].ic + '<span>' + FXQ_T[t].t + '</span>') + '</button>').join('');
    const h = document.querySelector('#fxPinM [data-fxqhint]'); if(h){ h.hidden = !fxPin.add; if(fxPin.add) h.innerHTML = '<i style="--c:' + FXQ_T[fxPin.add].c + '"></i>جای «' + FXQ_T[fxPin.add].tt + '» را روی پلان بزنید'; }
    const st = document.querySelector('#fxPinM [data-fxqstage]'); if(st) st.classList.toggle('adding', !!fxPin.add);
  }
  function fxqFilters(){
    const w = document.querySelector('#fxPinM [data-fxqflt]'); if(!w) return; const P = fxqPins();
    const n = t => P.filter(x => fxqT(x) === t).length, ns = s => P.filter(x => fxqSt(x) === s).length, nl = P.filter(fxqLate).length;
    w.innerHTML = '<div class="fxq-lay">' + FXQ_TK.map(t => '<button type="button" class="fxq-lc' + (fxPin.lay[t] ? ' on' : '') + '" data-fxqlay="' + t + '" style="--c:' + FXQ_T[t].c + '" aria-pressed="' + (fxPin.lay[t] ? 'true' : 'false') + '"><i></i>' + FXQ_T[t].t + (n(t) ? '<b>' + toFa(n(t)) + '</b>' : '') + '</button>').join('') + '</div>'
      + '<div class="fxq-seg">' + [['all', 'همه', P.length]].concat(FXQ_ST.map(s => [s[0], s[1], ns(s[0])])).concat([['late', 'دیرکرد', nl]]).map(s => '<button type="button" class="' + (fxPin.st === s[0] ? 'on' : '') + (s[0] === 'late' && s[2] ? ' hot' : '') + '" data-fxqst="' + s[0] + '">' + s[1] + (s[2] ? ' <b>' + toFa(s[2]) + '</b>' : '') + '</button>').join('') + '</div>'
      + '<label class="fxq-q">' + FXQ_I('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>') + '<input type="search" data-fxqq="1" placeholder="جست‌وجو در عنوان، شرح، مسئول…" value="' + esc(fxPin.q) + '"></label>';
  }
  function fxqPinsPaint(){
    const L = document.querySelector('#fxPinM [data-fxqpl]'); if(!L) return; const P = fxqPins();
    L.innerHTML = P.filter(fxqVis).sort((a, b) => (a.id === fxPin.open) - (b.id === fxPin.open)).map(p => { const t = fxqT(p), st = fxqSt(p), n = fxqNum(P, p);
      return '<button type="button" class="fxq-pin t-' + t + (st ? ' s-' + st : '') + (fxqLate(p) ? ' late' : '') + (p.o.pr === 'h' && st !== 'ok' ? ' hi' : '') + (p.id === fxPin.open ? ' on' : '') + '" style="left:' + (p.o.x * 100) + '%;top:' + (p.o.y * 100) + '%;--c:' + FXQ_T[t].c + '" data-fxpin="' + esc(p.id) + '" title="' + esc(FXQ_T[t].t + ' ' + toFa(n) + (p.o.n ? ' — ' + p.o.n : '')) + '">'
        + (st === 'ok' ? FXQ_I('<path d="M5 12.5l4.5 4.5L19 7.5"/>') : t === 'prog' ? FXQ_T.prog.ic : '<b>' + toFa(n) + '</b>') + '</button>'; }).join('');
  }
  function fxqSide(){
    const S = document.querySelector('#fxPinM [data-fxqside]'); if(!S) return; const P = fxqPins(), cur = P.find(p => p.id === fxPin.open);
    S.innerHTML = cur ? fxqDetail(cur, fxqNum(P, cur)) : fxqListHtml(P); fxImgFill(S);
  }
  function fxqListHtml(P){
    const op = P.filter(x => fxqSt(x) === 'open').length, fx = P.filter(x => fxqSt(x) === 'fixed').length, lt = P.filter(fxqLate).length, pg = P.filter(x => fxqT(x) === 'prog').length;
    const V = P.filter(fxqVis).sort((a, b) => fxqLate(b) - fxqLate(a) || (fxqSt(a) === 'ok') - (fxqSt(b) === 'ok') || (a.o.pr === 'h' ? 0 : 1) - (b.o.pr === 'h' ? 0 : 1) || String(b.o.d || '').localeCompare(String(a.o.d || '')));
    return '<div class="fxq-kpi"><div class="k-o"><b>' + toFa(op) + '</b><small>باز</small></div><div class="k-f"><b>' + toFa(fx) + '</b><small>منتظر تأیید</small></div><div class="k-l' + (lt ? ' hot' : '') + '"><b>' + toFa(lt) + '</b><small>دیرکرد</small></div><div class="k-p"><b>' + toFa(pg) + '</b><small>نقطهٔ پیشرفت</small></div></div>'
      + (V.length ? '<div class="fxq-ls">' + V.map(p => { const t = fxqT(p), st = fxqSt(p), n = fxqNum(P, p), sh = (p.o.sh || []).length;
          return '<button type="button" class="fxq-li" data-fxpin="' + esc(p.id) + '" data-fxqfocus="1"><span class="fxq-dot t-' + t + (st ? ' s-' + st : '') + '" style="--c:' + FXQ_T[t].c + '">' + (st === 'ok' ? FXQ_I('<path d="M5 12.5l4.5 4.5L19 7.5"/>') : toFa(n)) + '</span>'
            + '<span class="fxq-lt"><b>' + esc(p.o.n || (FXQ_T[t].tt + ' ' + toFa(n))) + '</b><small>' + esc([t === 'prog' ? (sh ? toFa(sh) + ' عکس' : 'بدون عکس') : p.o.who, p.o.due ? 'مهلت ' + toFa(p.o.due) : '', !p.o.due && p.o.d ? toFa(p.o.d) : ''].filter(Boolean).join(' · ')) + '</small></span>'
            + (st ? '<em class="fxq-sc s-' + st + (fxqLate(p) ? ' late' : '') + '">' + (fxqLate(p) ? 'دیرکرد' : FXQ_ST.find(s => s[0] === st)[1]) + '</em>' : '') + '</button>'; }).join('') + '</div>'
        : '<div class="fx-empty sm"><small>' + (P.length ? 'با این فیلترها موردی نیست.' : 'هنوز سنجاقی روی این طبقه نیست. از دکمه‌های بالا نوع را انتخاب کنید و روی پلان بزنید.') + '</small></div>');
  }
  function fxqDetail(p, n){
    const t = fxqT(p), T = FXQ_T[t], st = fxqSt(p), ed = fxqCanEd(p) || (t === 'prog' && fxqCanAdd('prog'));
    const hd = '<div class="fxq-dh"><button type="button" class="fxq-bk" data-fxqback="1" aria-label="بازگشت به فهرست">' + FXQ_I('<path d="M9 6l6 6-6 6"/>') + '</button><span class="fxq-tg" style="--c:' + T.c + '">' + T.ic + T.tt + ' ' + toFa(n) + '</span>' + (fxqLate(p) ? '<em class="fxq-sc late">دیرکرد</em>' : '') + '<span class="fxq-sp"></span>'
      + (fxqCanEd(p) ? '<button type="button" class="fxq-del" data-fxpdel="' + esc(p.id) + '" title="حذف سنجاق">' + FXQ_I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>') + '</button>' : '') + '</div>';
    const ttl = ed ? '<input type="text" class="fxq-ti" data-fxqk="n" data-id="' + esc(p.id) + '" value="' + esc(p.o.n || '') + '" placeholder="' + (t === 'prog' ? 'نام نقطه (مثلاً راهرو شمالی)' : t === 'hse' ? 'عنوان (مثلاً نبود نردهٔ لبهٔ بازشو)' : 'عنوان ایراد (مثلاً ترک کاشی کف)') + '" maxlength="90">' : '<b class="fxq-tiro">' + esc(p.o.n || T.tt) + '</b>';
    const meta = '<small class="fxq-by">' + esc(['ثبت ' + toFa(p.o.d || ''), p.o.by].filter(Boolean).join(' · ')) + '</small>';
    const S = (p.o.sh || []).slice().sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')));
    const camBtn = (lb) => '<button type="button" class="fxq-cam" data-fxpshot="' + esc(p.id) + '">' + FXQ_T.prog.ic + '<span>' + lb + '</span></button>';
    if(t === 'prog'){
      return hd + ttl + meta + (ed ? camBtn('عکس امروز') : '')
        + (S.length ? '<div class="fxq-tl">' + S.map((x, i) => '<figure><img data-fximg="' + esc(x.ph) + '" data-full="' + (i < 2 ? '1' : '') + '" alt="" loading="lazy"><figcaption><b>' + esc(toFa(x.d || '')) + '</b><small>' + esc([x.by, x.nt].filter(Boolean).join(' · ')) + '</small></figcaption></figure>').join('') + '</div>'
            + (S.length > 1 ? '<small class="fxq-cmp">مقایسهٔ قبل و بعد: بالا تازه‌ترین عکس است.</small>' : '') : '<div class="fx-empty sm"><small>هنوز عکسی برای این نقطه ثبت نشده.</small></div>');
    }
    const idx = FXQ_ST.findIndex(s => s[0] === st);
    const step = '<div class="fxq-step">' + FXQ_ST.map((s, i) => { const can2 = s[0] === 'ok' ? fxqCanOk(t) : s[0] === 'fixed' ? fxqCanFix(p) : fxqCanOk(t) || fxqCanEd(p);
        return '<button type="button" class="' + (i < idx ? 'done' : i === idx ? 'on s-' + s[0] : '') + '" data-fxqset="' + s[0] + '"' + (can2 && i !== idx ? '' : ' disabled') + '><i>' + (i < idx ? FXQ_I('<path d="M5 12.5l4.5 4.5L19 7.5"/>') : toFa(i + 1)) + '</i><span>' + s[1] + '</span></button>'; }).join('') + '</div>';
    const fld = (lb, h) => '<label class="fxq-f"><span>' + lb + '</span>' + h + '</label>';
    const ro = !fxqCanEd(p);
    const fields = '<div class="fxq-g">'
      + fld('مسئول رفع', ro ? '<b>' + esc(p.o.who || '—') + '</b>' : '<input type="text" data-fxqk="who" data-id="' + esc(p.id) + '" list="contractorList" value="' + esc(p.o.who || '') + '" placeholder="پیمانکار یا شخص">')
      + fld('اولویت', ro ? '<b>' + esc((FXQ_PR.find(x => x[0] === (p.o.pr || 'm')) || FXQ_PR[1])[1]) + '</b>' : '<select data-fxqk="pr" data-id="' + esc(p.id) + '" data-nons="1">' + FXQ_PR.map(x => '<option value="' + x[0] + '"' + ((p.o.pr || 'm') === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select>')
      + fld('مهلت رفع', ro ? '<b>' + esc(toFa(p.o.due || '—')) + '</b>' : '<input type="text" class="date-in" data-fxqk="due" data-id="' + esc(p.id) + '" value="' + esc(toFa(p.o.due || '')) + '" placeholder="۱۴۰۵/۰۹/۲۰" inputmode="numeric">')
      + (t === 'snag' ? fld('واحد', ro ? '<b>' + esc(p.o.u ? spUnitLb(p.o.u) : '—') + '</b>' : '<select data-fxqk="u" data-id="' + esc(p.id) + '" data-nons="1"><option value="">مشاع یا بیرون واحد</option>' + ((fxqFl().find(f => f.key === p.o.f) || {}).units || []).map(u => '<option value="' + esc(u) + '"' + (p.o.u === u ? ' selected' : '') + '>' + esc(spUnitLb(u)) + '</option>').join('') + '</select>') : '')
      + (t === 'snag' ? fld('دسته', ro ? '<b>' + esc(p.o.cat || '—') + '</b>' : '<select data-fxqk="cat" data-id="' + esc(p.id) + '" data-nons="1"><option value="">—</option>' + FX_SNAG_CAT.map(c => '<option' + (p.o.cat === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select>')
        : fld('شدت خطر', ro ? '<b>' + esc(p.o.cat || '—') + '</b>' : '<select data-fxqk="cat" data-id="' + esc(p.id) + '" data-nons="1"><option value="">—</option>' + ['شرایط ناایمن', 'رفتار ناایمن', 'شبه‌حادثه', 'خطر جدی — توقف کار'].map(c => '<option' + (p.o.cat === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select>'))
      + '</div>'
      + (ro ? (p.o.ds ? '<p class="fxq-ds">' + esc(p.o.ds) + '</p>' : '') : '<label class="fxq-f w"><span>شرح</span><textarea data-fxqk="ds" data-id="' + esc(p.id) + '" rows="2" maxlength="600" placeholder="جزئیات، محل دقیق، اقدام لازم…">' + esc(p.o.ds || '') + '</textarea></label>');
    const ph = '<div class="fxq-phh"><b>عکس‌ها</b>' + (fxqCanEd(p) || fxqCanFix(p) ? camBtn(st === 'open' ? 'عکس ایراد' : 'عکس بعد از رفع') : '') + '</div>'
      + (S.length ? '<div class="fxq-ph">' + S.map(x => '<figure class="' + (x.k === 'after' ? 'af' : '') + '"><img data-fximg="' + esc(x.ph) + '" data-full="1" alt="" loading="lazy"><figcaption>' + (x.k === 'after' ? '<i>بعد</i>' : '<i class="b">قبل</i>') + esc(toFa(x.d || '')) + '</figcaption></figure>').join('') + '</div>' : '<small class="fxq-none">بدون عکس</small>');
    const lg = (p.o.log || []).slice().reverse();
    const log = lg.length ? '<div class="fxq-log"><b>سابقه</b>' + lg.map(x => '<div><i class="s-' + esc(x.s || '') + '"></i><span>' + esc(x.a || '') + '</span><small>' + esc([x.by, toFa(x.d || '')].filter(Boolean).join(' · ')) + '</small></div>').join('') + '</div>' : '';
    return hd + ttl + meta + step + fields + ph + log;
  }
  /* بزرگ‌نمایی و جابه‌جایی */
  function fxqView(){ const cv = document.querySelector('#fxPinM [data-fxqcv]'); if(!cv) return; cv.style.transform = 'translate(' + fxPin.tx + 'px,' + fxPin.ty + 'px) scale(' + fxPin.z + ')'; cv.style.setProperty('--z', fxPin.z); }
  /* اندازهٔ پایه: کل پلان (عمودی یا افقی) در قاب جا شود */
  function fxqFit(st){ const cv = st && st.querySelector('[data-fxqcv]'), im = cv && cv.querySelector('img'); if(!im || !im.naturalWidth) return; const r = st.getBoundingClientRect(); if(!r.width || !r.height) return;
    cv.style.width = Math.round(Math.min(r.width, r.height * im.naturalWidth / im.naturalHeight)) + 'px'; }
  function fxqClamp(st){ const r = st.getBoundingClientRect(), cv = st.querySelector('[data-fxqcv]'); if(!cv) return; const w = cv.offsetWidth * fxPin.z, h = cv.offsetHeight * fxPin.z;
    const mx = Math.max(0, w - r.width), my = Math.max(0, h - r.height);
    fxPin.tx = Math.min(w < r.width ? (r.width - w) / 2 : 0, Math.max(-mx, fxPin.tx)); if(w < r.width) fxPin.tx = (r.width - w) / 2;
    fxPin.ty = Math.min(h < r.height ? (r.height - h) / 2 : 0, Math.max(-my, fxPin.ty)); if(h < r.height) fxPin.ty = (r.height - h) / 2; }
  function fxqZoomAt(st, nz, cx, cy){ const r = st.getBoundingClientRect(); nz = Math.min(6, Math.max(1, nz)); const px = cx - r.left, py = cy - r.top;
    fxPin.tx = px - (px - fxPin.tx) * nz / fxPin.z; fxPin.ty = py - (py - fxPin.ty) * nz / fxPin.z; fxPin.z = nz; fxqClamp(st); fxqView(); }
  function fxqFocus(p){ const st = document.querySelector('#fxPinM [data-fxqstage]'), cv = st && st.querySelector('[data-fxqcv]'); if(!cv) return; const r = st.getBoundingClientRect();
    if(fxPin.z < 2) fxPin.z = 2; fxPin.tx = r.width / 2 - p.o.x * cv.offsetWidth * fxPin.z; fxPin.ty = r.height / 2 - p.o.y * cv.offsetHeight * fxPin.z; fxqClamp(st); cv.classList.add('anim'); fxqView(); setTimeout(() => cv.classList.remove('anim'), 260); }
  function fxqStageBind(st){
    if(!st) return; const im = st.querySelector('img'); if(im) im.addEventListener('load', () => { fxqFit(st); fxqClamp(st); fxqView(); }); if(!st.__ro && window.ResizeObserver){ st.__ro = new ResizeObserver(() => { if(!st.isConnected){ st.__ro.disconnect(); return; } fxqFit(st); fxqClamp(st); fxqView(); }); st.__ro.observe(st); }
    const pts = new Map(); let st0 = null, moved = false;
    st.addEventListener('wheel', e => { e.preventDefault(); fxqZoomAt(st, fxPin.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); }, {passive: false});
    st.addEventListener('pointerdown', e => { if(e.target.closest('.fxq-zm')) return; pts.set(e.pointerId, {x: e.clientX, y: e.clientY}); moved = false;
      st0 = {tx: fxPin.tx, ty: fxPin.ty, z: fxPin.z, x: e.clientX, y: e.clientY, d: 0};
      if(pts.size === 2){ const [a, b] = Array.from(pts.values()); st0.d = Math.hypot(a.x - b.x, a.y - b.y); st0.cx = (a.x + b.x) / 2; st0.cy = (a.y + b.y) / 2; } });
    st.addEventListener('pointermove', e => { if(!pts.has(e.pointerId) || !st0) return; pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
      if(pts.size === 2 && st0.d){ const [a, b] = Array.from(pts.values()), d = Math.hypot(a.x - b.x, a.y - b.y); moved = true; fxPin.z = st0.z; fxPin.tx = st0.tx; fxPin.ty = st0.ty; fxqZoomAt(st, st0.z * d / st0.d, st0.cx, st0.cy); return; }
      const dx = e.clientX - st0.x, dy = e.clientY - st0.y; if(!moved && Math.hypot(dx, dy) < 5) return; moved = true;
      if(fxPin.z <= 1) return; fxPin.tx = st0.tx + dx; fxPin.ty = st0.ty + dy; fxqClamp(st); fxqView(); st.classList.add('pan'); });
    const up = e => { pts.delete(e.pointerId); if(!pts.size){ st.classList.remove('pan'); if(moved){ st.__mv = Date.now(); } st0 = null; } };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up); st.addEventListener('pointerleave', up);
  }
  const fxqLog = (o, a, s) => (o.log || []).concat([{a, s: s || '', by: fxMe(), d: todayShamsi()}]).slice(-30);
  async function fxqSave(p, o){ try{ await fxPut(FX_PIN, p.id, o); return true; }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); return false; } }
  async function fxPinClick(e){
    const t = e.target; const m = document.getElementById('fxPinM'); if(!m) return;
    const ad = t.closest('[data-fxqadd]'); if(ad){ fxPin.add = fxPin.add === ad.dataset.fxqadd ? '' : ad.dataset.fxqadd; fxqAddBar(); return; }
    const ly = t.closest('[data-fxqlay]'); if(ly){ const k = ly.dataset.fxqlay; fxPin.lay[k] = fxPin.lay[k] ? 0 : 1; if(!FXQ_TK.some(x => fxPin.lay[x])) fxPin.lay[k] = 1; fxqFilters(); fxqPinsPaint(); fxqSide(); return; }
    const sg = t.closest('[data-fxqst]'); if(sg){ fxPin.st = sg.dataset.fxqst; fxqFilters(); fxqPinsPaint(); fxqSide(); return; }
    const zb = t.closest('[data-fxqz]'); if(zb){ const st = m.querySelector('[data-fxqstage]'); if(!st) return; const r = st.getBoundingClientRect(), k = zb.dataset.fxqz;
      if(k === 'fit'){ fxPin.z = 1; fxPin.tx = 0; fxPin.ty = 0; fxqClamp(st); fxqView(); } else fxqZoomAt(st, fxPin.z * (k === 'in' ? 1.4 : 1 / 1.4), r.left + r.width / 2, r.top + r.height / 2); return; }
    if(t.closest('[data-fxqback]')){ fxPin.open = ''; fxqPinsPaint(); fxqSide(); return; }
    if(t.closest('[data-fxqprint]')){ fxqPrint(); return; }
    if(t.closest('[data-fxqds]')){ fxqDsOpen(); return; }
    if(t.closest('[data-fxplan]')){ const f = await fxPick('image/*'); if(!f) return; try{ shrToast('در حال بارگذاری پلان…'); }catch(er){}
      try{ const ln = await uploadS3Any(f, null, 'space'); await fxPut(FX_PLAN, fxPin.f, {im: ln, by: fxMe(), d: todayShamsi()}); fxPin.z = 1; fxPin.tx = 0; fxPin.ty = 0; fxqShell(); }catch(er){ showDialog('err', 'بارگذاری نشد', friendlyErr(er)); } return; }
    const stg = t.closest('[data-fxqstage]');
    if(stg && fxPin.add && !t.closest('[data-fxpin], .fxq-zm')){ if(stg.__mv && Date.now() - stg.__mv < 250) return;
      const im = stg.querySelector('img'); const r = im.getBoundingClientRect(); if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)), ty = fxPin.add;
      const o = {f: fxPin.f, t: ty, x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, n: '', sh: [], by: fxMe(), d: todayShamsi()};
      if(ty !== 'prog'){ o.st = 'open'; o.pr = 'm'; o.log = fxqLog({}, 'ثبت ' + FXQ_T[ty].t, 'open'); }
      const id = fxId(); try{ await fxPut(FX_PIN, id, o); fxPin.add = ''; fxPin.open = id; fxqRefresh(); setTimeout(() => { const i = m.querySelector('.fxq-ti'); if(i) i.focus(); }, 40); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const pn = t.closest('[data-fxpin]'); if(pn){ if(pn.classList.contains('fxq-pin')){ const st = pn.closest('[data-fxqstage]'); if(st && st.__mv && Date.now() - st.__mv < 250) return; }
      fxPin.open = pn.dataset.fxpin; fxqPinsPaint(); fxqSide(); if(pn.dataset.fxqfocus){ const p = fxqPins().find(x => x.id === fxPin.open); if(p) fxqFocus(p); } return; }
    const ss = t.closest('[data-fxqset]'); if(ss){ const p = fxqPins().find(x => x.id === fxPin.open); if(!p) return; const s = ss.dataset.fxqset, lb = (FXQ_ST.find(x => x[0] === s) || [])[1];
      let a = s === 'fixed' ? 'رفع شد' : s === 'ok' ? 'تأیید شد' : 'دوباره باز شد';
      if(s === 'open' && fxqSt(p) !== 'open'){ const why = await cdAskSafe('برگشت به «باز»', 'چرا رفع ایراد پذیرفته نشد؟ (اختیاری)'); if(why === null) return; if(why) a += ' — ' + why; }
      const o = Object.assign({}, p.o, {st: s, log: fxqLog(p.o, a || lb, s)}); if(s === 'ok'){ o.okBy = fxMe(); o.okD = todayShamsi(); } if(s === 'fixed'){ o.fxBy = fxMe(); o.fxD = todayShamsi(); }
      if(await fxqSave(p, o)){ fxqRefresh(); } return; }
    const sh = t.closest('[data-fxpshot]'); if(sh){ const p = (fxC.get(FX_PIN) || []).find(x => x.id === sh.dataset.fxpshot); if(!p) return; const f = await fxPick('image/*'); if(!f) return;
      sh.disabled = true; const sp = sh.querySelector('span'); if(sp) sp.textContent = 'در حال بارگذاری…';
      try{ const ln = await uploadS3Any(f, null, fxqT(p) === 'prog' ? 'space' : 'snag'); const k = fxqT(p) !== 'prog' && fxqSt(p) !== 'open' ? 'after' : '';
        const o = Object.assign({}, p.o, {sh: (p.o.sh || []).concat([Object.assign({ph: ln, d: todayShamsi(), by: fxMe()}, k ? {k} : {})]).slice(-15)}); if(fxqT(p) !== 'prog') o.log = fxqLog(p.o, k ? 'عکس بعد از رفع' : 'عکس افزوده شد', fxqSt(p));
        await fxPut(FX_PIN, p.id, o); fxqSide(); }catch(er){ sh.disabled = false; showDialog('err', 'بارگذاری نشد', friendlyErr(er)); } return; }
    const dl = t.closest('[data-fxpdel]'); if(dl){ if(!(await askConfirm('حذف سنجاق', 'این سنجاق با عکس‌ها و سابقه‌اش حذف شود؟', 'حذف'))) return; try{ await fxPut(FX_PIN, dl.dataset.fxpdel, null); fxPin.open = ''; fxqRefresh(); }catch(er){ showDialog('err', 'حذف نشد', friendlyErr(er)); } return; }
  }
  async function cdAskSafe(title, q){ try{ if(typeof cdAsk === 'function'){ const r = await cdAsk(title, q); return r == null || r === false ? null : typeof r === 'object' ? String(r.note || '') : String(r); } }catch(e){} const r = window.prompt(q, ''); return r == null ? null : r; }
  let fxqQT = 0;
  function fxqInput(e){ const i = e.target; if(i.matches && i.matches('[data-fxqq]')){ fxPin.q = i.value.trim(); clearTimeout(fxqQT); fxqQT = setTimeout(() => { fxqPinsPaint(); fxqSide(); }, 160); } }
  async function fxqChange(e){
    const i = e.target; if(!i.matches) return;
    if(i.matches('[data-fxqf]')){ fxPin.f = i.value; fxPin.open = ''; fxPin.add = ''; fxPin.z = 1; fxPin.tx = 0; fxPin.ty = 0; fxqShell(); return; }
    if(!i.matches('[data-fxqk]')) return; const p = (fxC.get(FX_PIN) || []).find(x => x.id === i.dataset.id); if(!p) return; const k = i.dataset.fxqk;
    let v = String(i.value || '').trim(); if(k === 'due'){ try{ v = normDate(toEn(v)) || ''; }catch(er){} } v = v.slice(0, k === 'ds' ? 600 : 90);
    if(String(p.o[k] || '') === v) return; const o = Object.assign({}, p.o, {[k]: v});
    if(k === 'who' && v && fxqT(p) !== 'prog') o.log = fxqLog(p.o, 'مسئول: ' + v, fxqSt(p));
    if(await fxqSave(p, o)){ if(k !== 'ds' && k !== 'n'){ fxqPinsPaint(); fxqFilters(); } else fxqPinsPaint(); }
  }
  /* پلان از «اسناد طراحی» — تصویر همان فایل، PDF صفحهٔ انتخابی به تصویر (pdf.js) و ذخیره در فضای ابری */
  const FXQ_IMG = /^(png|jpe?g|webp|gif)$/i;
  async function fxqDsOpen(){
    let A = []; try{ A = (typeof adminAll !== 'undefined' && adminAll) || []; if(!A.some(a => a.kind === 'design') && typeof loadAdmin === 'function'){ await loadAdmin(); A = adminAll || []; } }catch(e){}
    const fl = ((fxqFl().find(f => f.key === fxPin.f) || {}).label || '').replace(/\s+/g, '');
    const D = A.filter(a => a.kind === 'design').map(a => { let L = []; try{ L = attachList(pick(a.row, AD.link) || '').filter(f => FXQ_IMG.test(f.ext || '') || /^pdf$/i.test(f.ext || '')); }catch(e){}
      const r = a.row; return {r, L, no: String(pick(r, AD.dNo) || ''), t: String(pick(r, AD.dTitle) || ''), disc: String(pick(r, AD.dDisc) || ''), rev: String(pick(r, AD.dRev) || ''), fl: String(pick(r, AD.dFloor) || ''),
        hot: fl && String(pick(r, AD.dFloor) || '').replace(/\s+/g, '').indexOf(fl) >= 0 ? 1 : 0, pl: /پلان|plan/i.test(String(pick(r, AD.dTitle) || '')) ? 1 : 0}; }).filter(x => x.L.length)
      .sort((a, b) => (b.hot - a.hot) || (b.pl - a.pl) || a.no.localeCompare(b.no));
    const m = fxModal('fxqDsM', 'پلان از اسناد طراحی', 'نقشهٔ PDF یا تصویر را انتخاب کنید؛ PDF به تصویر با کیفیت بالا تبدیل می‌شود. اسناد مربوط به همین طبقه بالاتر آمده‌اند.', '<div class="fxqd"><label class="fxq-q">' + FXQ_I('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>') + '<input type="search" data-fxqdq="1" placeholder="کد، عنوان، رشته یا طبقه…"></label><div class="fxqd-l" data-fxqdl="1"></div><small class="fxqd-n">فایل‌های DWG را از نقشه‌خوان به PDF خروجی بگیرید و بارگذاری کنید.</small></div>');
    const paint = q => { const L = m.querySelector('[data-fxqdl]'); const Q = String(q || '').trim(); const V = D.filter(x => !Q || [x.no, x.t, x.disc, x.fl].join(' ').indexOf(Q) >= 0).slice(0, 120);
      L.innerHTML = V.length ? V.map((x, i) => '<div class="fxqd-r' + (x.hot ? ' hot' : '') + '"><div class="fxqd-h">' + (x.no ? '<u dir="ltr">' + esc(x.no) + '</u>' : '') + '<b>' + esc(x.t || 'بدون عنوان') + '</b>' + (x.hot ? '<em>همین طبقه</em>' : '') + '</div><small>' + esc([x.disc, x.fl, x.rev !== '' ? 'ویرایش ' + toFa(x.rev) : ''].filter(Boolean).join(' · ')) + '</small>'
        + '<div class="fxqd-fs">' + x.L.map((f, j) => '<button type="button" data-fxqdf="' + D.indexOf(x) + ':' + j + '"><i class="' + (/pdf/i.test(f.ext) ? 'pdf' : 'img') + '">' + esc(String(f.ext || '').toUpperCase()) + '</i><span>' + esc(f.name || 'فایل') + '</span></button>').join('') + '</div></div>').join('')
        : '<div class="fx-empty sm"><small>' + (D.length ? 'موردی پیدا نشد.' : 'سند طراحی با فایل PDF یا تصویر پیدا نشد.') + '</small></div>'; };
    paint(''); m.addEventListener('input', e => { if(e.target.matches('[data-fxqdq]')) paint(e.target.value); });
    m.addEventListener('click', async e => { const b = e.target.closest('[data-fxqdf], [data-fxqpg]'); if(!b) return;
      if(b.dataset.fxqpg){ const [i, j, pg] = b.dataset.fxqpg.split(':').map(Number); await fxqDsUse(m, D[i], D[i].L[j], pg); return; }
      const [i, j] = b.dataset.fxqdf.split(':').map(Number), x = D[i], f = x && x.L[j]; if(!f) return;
      if(FXQ_IMG.test(f.ext || '')){ await fxqDsUse(m, x, f, 0); return; }
      /* PDF چندصفحه‌ای: انتخاب صفحه */
      b.disabled = true; const sp = b.querySelector('span'), t0 = sp.textContent; sp.textContent = 'در حال خواندن…';
      try{ const pdf = await fxqPdf(f); const n = pdf.numPages; if(n <= 1){ await fxqDsUse(m, x, f, 1, pdf); return; }
        const row = b.closest('.fxqd-r'); let pw = row.querySelector('.fxqd-pg'); if(!pw){ pw = document.createElement('div'); pw.className = 'fxqd-pg'; row.appendChild(pw); }
        pw.innerHTML = '<small>کدام صفحه؟</small>' + Array.from({length: Math.min(n, 40)}, (_, k) => '<button type="button" data-fxqpg="' + i + ':' + j + ':' + (k + 1) + '">' + toFa(k + 1) + '</button>').join('');
      }catch(er){ showDialog('err', 'PDF خوانده نشد', friendlyErr(er)); } finally{ b.disabled = false; sp.textContent = t0; } });
  }
  const fxqPdfC = new Map();
  async function fxqPdf(f){ if(fxqPdfC.has(f.full)) return fxqPdfC.get(f.full);
    const lib = await pdfjsLoad(); fxImg.full = true; const pu = fxImg(f.full); fxImg.full = false; const url = await pu; if(!url) throw new Error('نشانی فایل پیدا نشد');
    const buf = await (await fetch(url)).arrayBuffer(); const pdf = await lib.getDocument({data: buf}).promise; fxqPdfC.set(f.full, pdf); return pdf; }
  async function fxqDsUse(m, x, f, pg, pdf){
    const busy = m.querySelector('.fxqd'); if(busy) busy.classList.add('busy');
    try{ shrToast(pg ? 'در حال تبدیل صفحهٔ ' + toFa(pg) + ' به تصویر…' : 'در حال ثبت پلان…'); }catch(e){}
    try{
      let link = f.full;
      if(pg){ pdf = pdf || await fxqPdf(f); const page = await pdf.getPage(pg); const v0 = page.getViewport({scale: 1});
        const mob = window.innerWidth < 800 || (navigator.deviceMemory && navigator.deviceMemory <= 4); const W = mob ? 2000 : 3000, sc = Math.min(4, W / v0.width), vp = page.getViewport({scale: sc});
        const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height); const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
        await page.render({canvasContext: ctx, viewport: vp}).promise;
        const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .9)); cv.width = cv.height = 0;
        link = await uploadS3Any(new File([blob], 'plan-' + (x.no || 'doc').replace(/[^\w-]+/g, '') + '-p' + pg + '.jpg', {type: 'image/jpeg'}), null, 'space'); }
      await fxPut(FX_PLAN, fxPin.f, {im: link, by: fxMe(), d: todayShamsi(), src: {no: x.no, t: x.t, rev: x.rev, pg: pg || 0}});
      m.remove(); fxPin.z = 1; fxPin.tx = 0; fxPin.ty = 0; fxqShell(); try{ shrToast('پلان از «' + (x.no || x.t) + '» ثبت شد'); }catch(e){}
    }catch(er){ if(busy) busy.classList.remove('busy'); showDialog('err', 'پلان ثبت نشد', friendlyErr(er)); }
  }
  /* چاپ: پلان با سنجاق‌های فیلترشده و جدول مشخصات */
  function fxqPrint(){
    const im = document.querySelector('#fxPinM [data-fxqcv] img'); if(!im || !im.src){ showDialog('warn', 'چاپ', 'پلان هنوز بارگذاری نشده است.'); return; }
    const P = fxqPins(), V = P.filter(fxqVis), fl = (fxqFl().find(f => f.key === fxPin.f) || {}).label || fxPin.f; let pj = ''; try{ pj = (window.pjCur && window.pjCur().name) || ''; }catch(e){}
    const html = '<section class="fxq-pr"><header><b>نقشهٔ تعاملی — ' + esc(fl) + '</b><small>' + esc([pj, toFa(todayShamsi()), toFa(V.length) + ' سنجاق'].filter(Boolean).join(' · ')) + '</small></header>'
      + '<div class="fxq-prp"><img src="' + esc(im.src) + '" alt="">' + V.map(p => { const t = fxqT(p); return '<i style="left:' + (p.o.x * 100) + '%;top:' + (p.o.y * 100) + '%;background:' + FXQ_T[t].c + '">' + (t === 'prog' ? 'P' : '') + toFa(fxqNum(P, p)) + '</i>'; }).join('') + '</div>'
      + '<table><thead><tr><th>#</th><th>نوع</th><th>عنوان</th><th>مسئول</th><th>مهلت</th><th>وضعیت</th></tr></thead><tbody>'
      + V.map(p => { const t = fxqT(p), st = fxqSt(p); return '<tr><td>' + (t === 'prog' ? 'P' : '') + toFa(fxqNum(P, p)) + '</td><td>' + FXQ_T[t].t + '</td><td>' + esc(p.o.n || '') + (p.o.ds ? '<small>' + esc(p.o.ds) + '</small>' : '') + '</td><td>' + esc(p.o.who || '') + '</td><td>' + esc(toFa(p.o.due || '')) + '</td><td>' + (st ? (fxqLate(p) ? 'دیرکرد' : FXQ_ST.find(s => s[0] === st)[1]) : (p.o.sh || []).length ? toFa((p.o.sh || []).length) + ' عکس' : '') + '</td></tr>'; }).join('')
      + '</tbody></table></section>';
    prPrint(html, 'نقشهٔ تعاملی — ' + fl);
  }
  /* شمار ایراد/ایمنی باز هر طبقه برای کارت طبقه */

  /* ---------- ۲) چک‌لیست تحویل واحد (ایرادها) ---------- */
  const FX_SNAG_CAT = ['کاشی و سرامیک', 'رنگ و نازک‌کاری', 'درب و پنجره', 'تأسیسات مکانیکی', 'تأسیسات الکتریکال', 'کابینت و کمد', 'نما', 'سایر'];
  const FX_SNAG_ST = [['open', 'باز', 'bad'], ['fixed', 'رفع شد', 'warn'], ['ok', 'تأیید شد', 'ok']];
  async function fxSnagOpen(u){
    const f = spFloorOf(u); const m = fxModal('fxSnagM', 'تحویل و ایرادهای ' + esc(spUnitLb(u)), esc(f ? f.label : '') + ' · ایراد را با عکس ثبت کنید و به پیمانکار بسپارید؛ پیمانکار «رفع شد» می‌زند و ناظر تأیید می‌کند', '<div class="fx-wait">در حال خواندن…</div>');
    m.dataset.u = u; await fxSnagLoad(); fxSnagPaint(); m.addEventListener('click', fxSnagClick);
  }
  window.fxSnagOpen = fxSnagOpen;
  function fxSnagPaint(){
    const m = document.getElementById('fxSnagM'); if(!m) return; const u = m.dataset.u, B = m.querySelector('.fx-bd');
    const L = (fxC.get(FX_SNAG) || []).filter(x => x.o.u === u).sort((a, b) => (a.o.st === 'ok') - (b.o.st === 'ok') || String(b.o.d).localeCompare(String(a.o.d)));
    const P = fxSnagPins(u).filter(p => fxqSt(p) !== 'ok');
    const n = k => L.filter(x => x.o.st === k).length, pc = L.length ? Math.round(n('ok') / L.length * 100) : 0;
    B.innerHTML = '<div class="fxs-sum"><span class="pv-ring" style="--p:' + pc + '"><b>' + toFa(pc) + '<small>٪</small></b></span><div><b>' + (L.length ? (n('open') ? toFa(n('open')) + ' ایراد باز' : 'همهٔ ایرادها رفع شده') : 'هنوز ایرادی ثبت نشده') + '</b><small>' + toFa(L.length) + ' مورد · ' + toFa(n('fixed')) + ' منتظر تأیید · ' + toFa(n('ok')) + ' تأیید شده</small></div></div>'
      + '<div class="fxs-new"><input type="text" data-fxsn="t" placeholder="شرح ایراد (مثلاً ترک کاشی کف آشپزخانه)"><select data-fxsn="cat" data-nons="1">' + FX_SNAG_CAT.map(c => '<option>' + c + '</option>').join('') + '</select><input type="text" data-fxsn="ctr" list="contractorList" placeholder="پیمانکار مسئول"><button type="button" class="xlh-b" data-fxsph="1">📷 عکس</button><button type="button" class="xlh-b pri" data-fxsadd="1">ثبت ایراد</button></div>'
      + (L.length ? '<div class="fxs-l">' + L.map(x => { const st = FX_SNAG_ST.find(s => s[0] === x.o.st) || FX_SNAG_ST[0];
          return '<div class="fxs-r ' + st[2] + '">' + (x.o.ph ? '<img data-fximg="' + esc(x.o.ph) + '" alt="">' : '<span class="fxs-noim"></span>') + '<div class="fxs-t"><b>' + esc(x.o.t) + '</b><small>' + esc([x.o.cat, x.o.ctr, toFa(x.o.d || ''), x.o.by].filter(Boolean).join(' · ')) + '</small></div>'
            + '<div class="fxs-st">' + FX_SNAG_ST.map(s => '<button type="button" class="' + (s[0] === x.o.st ? 'on ' + s[2] : '') + '" data-fxsst="' + esc(x.id) + '|' + s[0] + '">' + s[1] + '</button>').join('') + '</div></div>'; }).join('') + '</div>' : '')
      + (P.length ? '<div class="fxs-pin"><b>روی نقشهٔ طبقه</b>' + P.map(p => '<button type="button" data-fxsgo="' + esc(p.id) + '"><span>' + esc(p.o.n || p.o.ds || 'ایراد') + '</span><small>' + (fxqSt(p) === 'fixed' ? 'منتظر تأیید' : 'باز') + ' ›</small></button>').join('') + '</div>' : '');
    fxImgFill(B);
  }
  async function fxSnagClick(e){
    const t = e.target, m = document.getElementById('fxSnagM'); if(!m) return; const u = m.dataset.u;
    const g = t.closest('[data-fxsgo]'); if(g){ const p = fxSnagPins(u).find(x => x.id === g.dataset.fxsgo); if(p){ m.remove(); await fxPinGo(p); } return; }
    if(t.closest('[data-fxsph]')){ const f = await fxPick('image/*'); if(!f) return; const b = t.closest('[data-fxsph]'); b.textContent = 'در حال بارگذاری…'; try{ m.__ph = await uploadS3Any(f, null, 'snag'); b.textContent = '✓ عکس'; b.classList.add('pri'); }catch(er){ b.textContent = '📷 عکس'; showDialog('err', 'بارگذاری نشد', friendlyErr(er)); } return; }
    if(t.closest('[data-fxsadd]')){ const v = k => String((m.querySelector('[data-fxsn="' + k + '"]') || {}).value || '').trim(); if(!v('t')){ showDialog('warn', 'شرح ایراد', 'شرح ایراد را بنویسید.'); return; }
      const o = {u, t: v('t').slice(0, 160), cat: v('cat'), ctr: v('ctr').slice(0, 60), st: 'open', d: todayShamsi(), by: fxMe()}; if(m.__ph) o.ph = m.__ph;
      try{ await fxPut(FX_SNAG, fxId(), o); m.__ph = ''; fxSnagPaint(); try{ spRender(); }catch(er){} }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const sb = t.closest('[data-fxsst]'); if(sb){ const [id, st] = sb.dataset.fxsst.split('|'); const x = (fxC.get(FX_SNAG) || []).find(y => y.id === id); if(!x) return;
      try{ await fxPut(FX_SNAG, id, Object.assign({}, x.o, {st, [st === 'fixed' ? 'fx' : st === 'ok' ? 'okd' : 'rd']: todayShamsi(), [st + 'By']: fxMe()})); fxSnagPaint(); try{ spRender(); }catch(er){} }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } }
  }
  /* ایرادهای یک واحد دو جا ثبت می‌شوند: چک‌لیست خود واحد و سنجاق «ایراد» روی نقشه با همان واحد؛ شمارش و شرط تحویل هر دو را می‌بیند */
  const fxSnagPins = u => (fxC.get(FX_PIN) || []).filter(p => fxqT(p) === 'snag' && p.o.u === u);
  const fxSnagLoad = force => Promise.all([fxList(FX_SNAG, force), fxList(FX_PIN, force)]);
  function fxSnagCount(u){ const L = fxC.get(FX_SNAG); if(!L || !fxC.has(FX_PIN)){ fxSnagLoad().then(() => { try{ spRender(); }catch(e){} }); return null; }
    return L.filter(x => x.o.u === u && x.o.st !== 'ok').length + fxSnagPins(u).filter(p => fxqSt(p) !== 'ok').length; }
  window.fxSnagCount = fxSnagCount;
