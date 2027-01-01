  /* ====== پیش‌نویس خودکار فرم‌ها ======
     فرم‌های ثبت (سند تازهٔ اسناد، HSE، کنترل کیفیت، دفترهای ثبت) با هر تغییر روی دستگاه ذخیره می‌شوند؛
     اگر صفحه بسته شد یا اینترنت رفت، با باز شدن دوبارهٔ همان فرم (هنوز دست‌نخورده) نوشته‌ها برمی‌گردند و
     یک نوار «پیش‌نویس بازگردانی شد · پاک کردن» می‌آید. بعد از ثبت موفق (فرم خالی شد یا بسته شد) پاک می‌شود.
     فقط فیلدهایی که با مقدار پیش‌فرضشان فرق دارند نگه داشته می‌شوند (تاریخ امروز و … دست نمی‌خورد). */
  (function(){
    const PFX = 'siteLogM.fdraft:';
    const T = [
      {sel: '#adminView .nf[data-persist="1"] > .nf-body', key: el => 'doc:' + ((el.closest('.nf') || {dataset:{}}).dataset.newKind || '')},
      {sel: '#hseBody', key: () => 'hse:' + ((document.querySelector('#hseTabs .on') || {dataset:{}}).dataset.hstab || '')},
      {sel: '#qcBody', key: () => 'qc:' + (((document.querySelector('#qcTabs .on') || {}).textContent) || '').trim()},
      {sel: '#regM .rg-form', key: el => /^ثبت /.test(el.dataset.frmt || '') && !RG_CP.has(RG.draft) ? 'reg:' + el.dataset.frmt : ''}];
    const F = el => Array.from(el.querySelectorAll('input:not([type=hidden]):not([type=file]):not([type=password]):not([type=search]), textarea, select')).filter(x => !x.disabled && !x.closest('.combo-pop'));
    const sigOf = L => { const c = {}; return L.map(x => { const b = x.tagName + ':' + (x.name || x.id || (String(x.className || '').split(/\s+/)[0]) || x.type || ''); c[b] = (c[b] || 0) + 1; return b + '#' + c[b]; }); };
    const selDef = x => { const O = Array.from(x.options), d = O.find(o => o.defaultSelected) || O[0]; return d ? d.value : ''; };   // بدون گزینهٔ از پیش انتخاب‌شده، مرورگر اولی را نشان می‌دهد
    const dirty = x => x.type === 'checkbox' || x.type === 'radio' ? x.checked !== x.defaultChecked : x.tagName === 'SELECT' ? x.value !== selDef(x) : x.value !== x.defaultValue;
    const get = k => { try{ return JSON.parse(localStorage.getItem(PFX + k) || 'null'); }catch(e){ return null; } };
    const put = (k, v) => { try{ if(v) localStorage.setItem(PFX + k, JSON.stringify(v)); else localStorage.removeItem(PFX + k); }catch(e){} };
    const host = el => { for(const t of T){ const h = el.closest ? el.closest(t.sel) : null; if(h){ const k = t.key(h); if(k) return {h, k}; } } return null; };
    const save = (h, k) => { if(!h.isConnected) return; const L = F(h); if(L.length < 2) return; const S = sigOf(L), v = {};
      L.forEach((x, i) => { if(!dirty(x)) return; v[S[i]] = (x.type === 'checkbox' || x.type === 'radio') ? (x.checked ? 1 : 0) : x.value; });
      own.set(k, h); put(k, Object.keys(v).length ? {v, t: Date.now()} : null); };
    const tm = new WeakMap(), sent = new Map(), done = new WeakSet(), own = new Map();   // own: پیش‌نویس فعلی مال کدام فرم است · sent: فرمی که همین حالا ثبت شد؛ پیش‌نویسش به فرم بعدی برنمی‌گردد
    window.fdDrop = h => { const r = h && host(h); if(r){ clearTimeout(tm.get(r.h)); put(r.k, null); } };
    document.addEventListener('input', e => { const r = host(e.target); if(!r || r.h.__fdRestoring) return; done.add(r.h); clearTimeout(tm.get(r.h)); tm.set(r.h, setTimeout(() => save(r.h, r.k), 400)); }, true);
    document.addEventListener('change', e => { const r = host(e.target); if(!r || r.h.__fdRestoring) return; clearTimeout(tm.get(r.h)); tm.set(r.h, setTimeout(() => save(r.h, r.k), 200)); }, true);
    const restore = () => { T.forEach(t => document.querySelectorAll(t.sel).forEach(h => {
      if(done.has(h) || !h.getClientRects().length) return; const k = t.key(h); if(!k || Date.now() - (sent.get(k) || 0) < 6000) return; const L = F(h); if(L.length < 2) return; done.add(h);
      const d = get(k); if(!d || !d.v || Date.now() - (d.t || 0) > 14 * 864e5) return;
      if(L.some(dirty)) return;                       /* فرم دست‌خورده: کاری نمی‌کنیم */
      const S = sigOf(L); let n = 0; h.__fdRestoring = 1;
      L.forEach((x, i) => { if(!(S[i] in d.v)) return; const v = d.v[S[i]]; if(x.type === 'checkbox' || x.type === 'radio') x.checked = !!v; else x.value = v; n++;
        try{ x.dispatchEvent(new Event('input', {bubbles: true})); x.dispatchEvent(new Event('change', {bubbles: true})); }catch(e){} });
      h.__fdRestoring = 0;
      if(!n) return;
      const bar = document.createElement('div'); bar.className = 'fd-bar'; bar.innerHTML = '<span>پیش‌نویس بازگردانی شد · ' + toFa(n) + ' فیلد</span><button type="button" data-fdclr>پاک کردن</button>';
      bar.querySelector('[data-fdclr]').addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); put(k, null); L.forEach(x => { if(x.type === 'checkbox' || x.type === 'radio') x.checked = x.defaultChecked; else if(x.tagName === 'SELECT') x.value = selDef(x); else x.value = x.defaultValue; try{ x.dispatchEvent(new Event('input', {bubbles: true})); }catch(er){} }); bar.remove(); });
      const hb = h.querySelector(':scope > .frm-b') || h; hb.insertBefore(bar, hb.firstChild); })); };
    /* دو بار سر زده می‌شود: فرمی که پس از خواندن داده باز می‌شود بار اول هنوز روی صفحه نیست */
    let rq = [0, 0]; const soon = () => { rq = [250, 1200].map((ms, i) => { clearTimeout(rq[i]); return setTimeout(() => { try{ restore(); }catch(e){} }, ms); }); };
    document.addEventListener('click', e => {
      soon();
      /* ثبت: اگر بعدش فرم خالی شد یا رفت، پیش‌نویس پاک شود */
      const b = e.target.closest && e.target.closest('[data-save], [data-rgsave], button.go, button[type=submit], .btn.pri'); if(!b) return; const r = host(b); if(!r) return; sent.set(r.k, Date.now());
      /* فرم بعدی که در همین چند ثانیه شروع شده پیش‌نویس خودش را دارد؛ فقط پیش‌نویس همین فرم پاک می‌شود */
      const chk = () => { if(own.has(r.k) && own.get(r.k) !== r.h) return; if(!r.h.isConnected || !r.h.getClientRects().length || !F(r.h).some(dirty)) put(r.k, null); };
      setTimeout(chk, 1800); setTimeout(chk, 5000); }, true);
    window.addEventListener('load', () => setTimeout(soon, 1500));
  })();
  /* ====== ارسال امن در نبود اینترنت ======
     ثبت‌های بخش‌های تازه (انبار، کیفیت، تغییرات، ماشین‌آلات، گالری) اگر
     اینترنت قطع باشد در صف دستگاه می‌مانند و با وصل شدن خودشان فرستاده می‌شوند. */
  const OQ_LS = 'siteLogM.outbox.v1';
  const oqGet = () => { try{ return JSON.parse(localStorage.getItem(OQ_LS) || '[]') || []; }catch(e){ return []; } };
  const oqSet = L => { try{ localStorage.setItem(OQ_LS, JSON.stringify(L.slice(-200))); }catch(e){} };
  const oqNet = e => !navigator.onLine || (e && (e.name === 'TypeError' || /Failed to fetch|NetworkError|Load failed|network/i.test(String(e.message || e))));
  async function ndPost(row){
    if(!navigator.onLine){ oqSet(oqGet().concat([row])); oqBadge(); try{ shrToast('آفلاین ثبت شد؛ با وصل شدن اینترنت فرستاده می‌شود'); }catch(e){} return 'q' + Date.now(); }
    try{
      const rows = await supaFetch('nudges', {method:'POST', prefer:'return=representation', body:[row]});
      return rows && rows[0] ? String(rows[0].id) : '';
    }catch(e){
      if(!oqNet(e)) throw e;
      oqSet(oqGet().concat([row])); oqBadge(); try{ shrToast('اینترنت قطع است؛ ثبت در صف ارسال ماند'); }catch(err){} return 'q' + Date.now();
    }
  }
  let oqBusy = false;
  async function oqFlush(){
    if(oqBusy || !navigator.onLine) return; const L = oqGet(); if(!L.length){ oqBadge(); return; }
    oqBusy = true; const rest = [];
    for(let i = 0; i < L.length; i++){
      try{ const x = L[i]; if(x && x.__op === 'fx'){ await window.fxPutNet(x.kind, x.id, x.o); } else await supaFetch('nudges', {method:'POST', body:[x]}); }
      catch(e){ if(oqNet(e)){ rest.push.apply(rest, L.slice(i)); break; } rest.push(L[i]); }
    }
    oqSet(rest); oqBusy = false; oqBadge();
    if(!rest.length){ try{ shrToast(toFa(L.length) + ' ثبتِ در صف فرستاده شد'); }catch(e){} try{ wh.t = 0; qc.t = 0; co.t = 0; mc.t = 0; }catch(e){} }
  }
  function oqBadge(){
    let el = document.getElementById('netPill');
    const n = oqGet().length, of = window.ofcInfo ? window.ofcInfo() : {}, off = !navigator.onLine || !!of.used;
    if(!off && !n){ if(el) el.remove(); return; }
    if(!el){ el = document.createElement('div'); el.id = 'netPill'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.className = off ? 'off' : 'q';
    const ago = of.used && of.at ? ' · نسخهٔ ' + ofcAgo(of.at) : '';
    /* اینترنت وصل ولی سرور پاسخ نمی‌دهد ≠ آفلاین */
    const srv = navigator.onLine && !!of.used;
    el.innerHTML = '<i></i>' + (off ? (srv ? 'سرور پاسخ نمی‌دهد' : ago ? 'آفلاین' : 'آفلاین هستید') + ago + (n ? ' · ' + toFa(n) + ' ثبت در صف' : '') : toFa(n) + ' ثبت در صف ارسال');
    el.title = off ? (srv ? 'اینترنت شما وصل است ولی پایگاه‌دادهٔ سامانه جواب نمی‌دهد؛ آخرین نسخهٔ ذخیره‌شده روی همین دستگاه نشان داده می‌شود و با برگشتن سرور خودکار به‌روز می‌شود.' : 'بی‌اینترنت، آخرین نسخهٔ ذخیره‌شده روی همین دستگاه نشان داده می‌شود؛ ثبت‌ها در صف می‌مانند و با وصل شدن فرستاده می‌شوند.') : '';
  }
  /* زمان نسخهٔ ذخیره: «ساعت ۱۰:۳۰» برای امروز، وگرنه «N روز پیش» */
  function ofcAgo(t){ const d = new Date(t), now = new Date(), dd = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
    const hm = toFa(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'));
    return dd <= 0 ? 'ساعت ' + hm : dd === 1 ? 'دیروز ' + hm : toFa(dd) + ' روز پیش'; }
  /* اتصال برگشت و نسخهٔ ذخیره در کار بود: داده‌ها از نو خوانده می‌شوند */
  let ofcBackAt = 0;
  function ofcBack(){ try{ oqBadge(); }catch(e){} if(Date.now() - ofcBackAt < 60000) return; ofcBackAt = Date.now(); try{ clearNetCache(); }catch(e){} try{ fxC.clear(); }catch(e){} try{ window.liveRefresh && window.liveRefresh(); }catch(e){} try{ shrToast('اتصال برگشت؛ داده‌ها تازه شد'); }catch(e){} }
  window.addEventListener('online', () => { oqBadge(); setTimeout(oqFlush, 800); setTimeout(() => { if(window.ofcInfo && window.ofcInfo().used){ OFC.used = false; OFC.at = 0; ofcBack(); } }, 1500); });
  window.addEventListener('offline', oqBadge);
  setTimeout(() => { oqBadge(); oqFlush(); }, 4000);
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('#netPill')) oqFlush(); });

  /* بارگذاری مشترک چند نوع nudges (فقط هنگام نیاز) */
  async function ndLoadKinds(kinds){
    const q = encodeURIComponent(kinds.map(k => '"' + k + '"').join(','));
    const all = [];
    for(let off = 0; off < 40000; off += 1000){
      const rw = await supaFetch('nudges?select=' + NUDGE_COLS + '&kind=in.(' + q + ')&order=created_at.asc&limit=1000&offset=' + off) || [];
      all.push.apply(all, rw); if(rw.length < 1000) break;
    }
    return all.map(x => { const r = fromSupa('nudges', x); let o = {}; try{ o = JSON.parse(pick(r,N.msg) || '{}') || {}; }catch(e){ return null; }
      return Object.assign({id: String(pick(r,N.id)), by: pick(r,N.from) || '', at: pick(r,N.time) || '', __k: pick(r,N.kind), __t: pick(r,N.title) || ''}, o); }).filter(Boolean);
  }
  const ndRow = (kind, no, o, to) => ({date_fa: o.date || todayShamsi(), from_name: activeUserName(), to_name: to || 'پروژه', kind, item_id: no, title: no, message: JSON.stringify(o), seen: true});
  const rialIn = v => Math.round(moneyNum(v));
  const tmn = n => arToman(Math.abs(n || 0)) + ' تومان';
  const ndWho = usersWithPerm;
  const ndNotify = (kind, names, title, msg, ref) => nudgeMany(names, kind, title, msg, ref, {raw: 1});
  function ndContractList(){
    const L = []; try{ (adminAll || []).forEach(x => { if(x.kind !== 'contract') return; const r = x.row; const t = [pick(r,AD.cNo) ? 'قرارداد ' + pick(r,AD.cNo) : '', pick(r,AD.cTitle) || ''].filter(Boolean).join(' — '); if(t) L.push({t, p: String(pick(r,AD.cParty) || ''), amt: moneyNum(pick(r,AD.cAmount))}); }); }catch(e){}
    return L;
  }

