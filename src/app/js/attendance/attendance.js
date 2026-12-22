  /* ====== انتخاب‌گر ساعت سراسری ======
     همهٔ کادرهای ساعت (input[type=time]) کادر متنی با ارقام فارسی و پنجرهٔ انتخاب ۲۴ ساعته می‌شوند (نه ساعت مرورگر با AM/PM):
     ساعت‌ها ۰ تا ۲۳، دقیقه‌ها با گام ۵، تایپ مستقیم («۸۳۰»، «8:30»)، «الان» و «پاک». مقدار همچنان «HH:MM» است. */
  (function(){
    const fa = v => toFa(String(v));
    const norm = v => { const t = toEn(String(v || '')).replace(/[^\d:]/g, ''); if(!t) return '';
      let h, m; if(t.indexOf(':') !== -1){ const p = t.split(':'); h = +p[0]; m = +p[1] || 0; } else if(t.length <= 2){ h = +t; m = 0; } else { h = +t.slice(0, t.length - 2); m = +t.slice(-2); }
      if(!(h >= 0 && h <= 23 && m >= 0 && m <= 59)) return null; return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); };
    const show = el => { const v = el.dataset.tpv || ''; el.value = v ? fa(v) : ''; };
    function up(el){ if(el.dataset.tpOk) return; el.dataset.tpOk = '1';
      /* کادرهای ساعتِ متنی (فهرست timeList: کارگری، اضافه‌کاری، HSE، …) هم همین انتخاب‌گر — نه فهرست کشویی ساعت‌ها */
      if(el.getAttribute('data-list') === 'timeList') el.removeAttribute('data-list');
      const v = el.value || el.getAttribute('value') || ''; el.type = 'text'; el.classList.add('tp-in'); el.setAttribute('inputmode', (window.matchMedia && matchMedia('(pointer:coarse)').matches) ? 'none' : 'numeric'); el.setAttribute('autocomplete', 'off'); el.setAttribute('dir', 'ltr');
      if(!el.placeholder) el.placeholder = '--:--';
      el.dataset.tpv = norm(v) || ''; show(el);
      /* مقدار خواندنی برنامه همیشه «HH:MM» لاتین */
      try{ Object.defineProperty(el, 'value', {configurable: true, get(){ return el.dataset.tpv || ''; }, set(x){ el.dataset.tpv = norm(x) || ''; HTMLInputElement.prototype.__lookupSetter__ ? HTMLInputElement.prototype.__lookupSetter__('value').call(el, el.dataset.tpv ? fa(el.dataset.tpv) : '') : 0; }}); }catch(e){}
      el.value = el.dataset.tpv; }
    const scan = root => { (root || document).querySelectorAll('input[type="time"], input[data-list="timeList"], input.tp-want').forEach(up); };
    onAdded('input[type="time"], input[data-list="timeList"], input.tp-want', up);
    setTimeout(() => scan(document), 500);
    let P = null, cur = null;
    /* اگر فرم زیر پنجره از نو ساخته شده باشد (مثلاً ردیف کارگر بعد از اولین ساعت)، کادر قدیمی از صفحه رفته است:
       همان کادر تازه (با همان شناسه و ویژگی‌های data) پیدا می‌شود و ساعتِ در حال انتخاب به آن منتقل می‌شود — وگرنه ساعت گم می‌شد */
    const live = el => { if(!el || el.isConnected) return el;
      let x = el.id ? document.getElementById(el.id) : null;
      if(!x){ const A = Array.from(el.attributes).filter(a => /^data-/.test(a.name) && !/^data-(tp|list)/.test(a.name) && a.value);
        if(A.length) x = document.querySelector('input' + A.map(a => '[' + a.name + '="' + CSS.escape(a.value) + '"]').join('')); }
      if(!x || x === el) return el;
      if(el.dataset.tpPend){ x.value = el.dataset.tpv || ''; x.dataset.tpPend = '1'; x.dataset.tpOrig = el.dataset.tpOrig || ''; }
      if(cur === el) cur = x; return x; };
    const close = noFire => { const el = live(cur); if(P){ P.remove(); P = null; } if(bd){ bd.remove(); bd = null; } cur = null; if(!noFire && el && el.dataset.tpPend){ delete el.dataset.tpPend; fire(el); } };
    const fire = el => { el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); };
    /* انتخاب‌گر ساعت تازه — یکسان در همهٔ سایت: نمایش بزرگ «ساعت : دقیقه»، دو ستون پیمایشی (ساعت ۰–۲۳، دقیقه با گام ۵ + دقیقهٔ فعلی)،
       میان‌برهای رایج، «الان / پاک / تأیید». دسکتاپ: پنجرهٔ کوچک کنار کادر (روی کادر بعدی نمی‌افتد)؛ گوشی: برگهٔ پایین صفحه. */
    const isPh = () => window.matchMedia && matchMedia('(max-width:640px), (pointer:coarse) and (max-width:900px)').matches;
    const labelOf = el => { try{ const f = el.closest('.field, label'); const l = f && (f.tagName === 'LABEL' ? f : f.querySelector('label')); const t = (l ? l.textContent : '') || el.getAttribute('aria-label') || ''; return t.replace(/\s+/g, ' ').trim().slice(0, 40); }catch(e){ return ''; } };
    const QUICK = ['07:00', '08:00', '12:00', '17:00'];
    let bd = null;
    function paint(){
      if(!P || !cur) return; const v = cur.dataset.tpv || '', h = v ? +v.slice(0, 2) : null, m = v ? +v.slice(3) : null;
      P.querySelector('.tp-dh').textContent = h == null ? '--' : fa(String(h).padStart(2, '0'));
      P.querySelector('.tp-dm').textContent = m == null ? '--' : fa(String(m).padStart(2, '0'));
      P.querySelectorAll('[data-tph]').forEach(b => b.classList.toggle('on', +b.dataset.tph === h));
      P.querySelectorAll('[data-tpm]').forEach(b => b.classList.toggle('on', +b.dataset.tpm === m));
      P.querySelectorAll('[data-tpq]').forEach(b => b.classList.toggle('on', b.dataset.tpq === v));
    }
    const center = (col, smooth) => { const on = col && col.querySelector('.on'); if(on) col.scrollTo({top: on.offsetTop - col.clientHeight / 2 + on.offsetHeight / 2, behavior: smooth ? 'smooth' : 'auto'}); };
    function open(el){ if(el.readOnly || el.disabled) return;
      close(cur === el); cur = el; open.at = Date.now(); const v = el.dataset.tpv || '', m0 = v ? +v.slice(3) : null; if(!el.dataset.tpPend) el.dataset.tpOrig = v;
      const mins = Array.from({length: 12}, (_, i) => i * 5); if(m0 != null && mins.indexOf(m0) === -1){ mins.push(m0); mins.sort((a, b) => a - b); }
      const ph = isPh(), lb = labelOf(el);
      if(ph){ bd = document.createElement('div'); bd.className = 'tp-bd'; document.body.appendChild(bd); bd.addEventListener('click', () => { if(Date.now() - (open.at || 0) > 450) close(); }); }
      P = document.createElement('div'); P.className = 'tp-pop tp2' + (ph ? ' tp-sheet' : ''); P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', lb || 'انتخاب ساعت');
      P.innerHTML = (ph ? '<i class="tp-grab"></i>' : '')
        + '<div class="tp-top">' + (lb ? '<small>' + esc(lb) + '</small>' : '<small>انتخاب ساعت</small>') + '<div class="tp-big" dir="ltr"><b class="tp-dh"></b><i>:</i><b class="tp-dm"></b></div></div>'
        + '<div class="tp-cols" dir="ltr"><div class="tp-col"><u>ساعت</u><div class="tp-sc tp-hc">' + Array.from({length: 24}, (_, i) => '<button type="button" data-tph="' + i + '">' + fa(String(i).padStart(2, '0')) + '</button>').join('') + '</div></div>'
        + '<div class="tp-col"><u>دقیقه</u><div class="tp-sc tp-mc">' + mins.map(x => '<button type="button" data-tpm="' + x + '">' + fa(String(x).padStart(2, '0')) + '</button>').join('') + '</div></div></div>'
        + '<div class="tp-qk">' + QUICK.map(q => '<button type="button" data-tpq="' + q + '">' + fa(q) + '</button>').join('') + '</div>'
        + '<div class="tp-ft"><button type="button" class="tp-clr" data-tpclr>پاک کردن</button><span><button type="button" class="tp-now" data-tpnow>الان</button><button type="button" class="tp-ok" data-tpok>تأیید</button></span></div>';
      document.body.appendChild(P);
      paint();
      if(!ph){ const r = el.getBoundingClientRect(), w = P.offsetWidth, hh = P.offsetHeight, vw = innerWidth, vh = innerHeight;
        /* پایینِ کادر؛ اگر جا نبود بالای آن؛ اگر هیچ‌کدام، کنار کادر — هرگز روی خود کادر */
        let top = r.bottom + 8, left = Math.max(8, Math.min(r.right - w, vw - w - 8));
        if(top + hh > vh - 8){ if(r.top - hh - 8 >= 8) top = r.top - hh - 8; else { top = Math.max(8, Math.min(vh - hh - 8, r.top - 20)); left = r.left - w - 10 >= 8 ? r.left - w - 10 : Math.min(vw - w - 8, r.right + 10); } }
        P.style.top = Math.round(top) + 'px'; P.style.left = Math.round(left) + 'px'; }
      requestAnimationFrame(() => { center(P && P.querySelector('.tp-hc')); center(P && P.querySelector('.tp-mc')); if(P) P.classList.add('in'); });
      P.addEventListener('mousedown', e => { if(!e.target.closest('.tp-sc')) e.preventDefault(); });
      P.addEventListener('click', e => { e.stopPropagation(); const el2 = live(cur); if(!el2) return;
        const b = e.target.closest('button'); if(!b) return;
        const cv = el2.dataset.tpv || '', ch = cv ? cv.slice(0, 2) : '08', cm = cv ? cv.slice(3) : '00';
        if(b.dataset.tpnow != null){ const d = new Date(); el2.value = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); delete el2.dataset.tpPend; fire(el2); close(true); return; }
        if(b.dataset.tpclr != null){ el2.value = ''; delete el2.dataset.tpPend; fire(el2); close(true); return; }
        if(b.dataset.tpok != null){ close(); return; }
        if(b.dataset.tpq != null){ el2.value = b.dataset.tpq; delete el2.dataset.tpPend; fire(el2); close(true); return; }
        /* ستون‌ها: فقط نمایش و آماده؛ با «تأیید»، Enter یا بیرون زدن ثبت می‌شود (صفحه وسط انتخاب از نو ساخته نمی‌شود) */
        if(b.dataset.tph != null){ el2.value = String(+b.dataset.tph).padStart(2, '0') + ':' + cm; el2.dataset.tpPend = '1'; paint(); center(P.querySelector('.tp-hc'), true); P.querySelector('.tp-mc').classList.remove('pulse'); void P.offsetWidth; P.querySelector('.tp-mc').classList.add('pulse'); return; }
        if(b.dataset.tpm != null){ el2.value = ch + ':' + String(+b.dataset.tpm).padStart(2, '0'); el2.dataset.tpPend = '1'; paint(); center(P.querySelector('.tp-mc'), true); return; } });
      P.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); close(); } });
    }
    document.addEventListener('focusin', e => { const el = e.target; if(el && el.classList && el.classList.contains('tp-in')) open(el); });
    document.addEventListener('click', e => { if(!P) return; if(e.target === cur || (P && P.contains(e.target)) || Date.now() - (open.at || 0) < 450) return; close(); }, true);
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && P){ if(cur && cur.dataset.tpPend){ cur.value = cur.dataset.tpOrig || ''; delete cur.dataset.tpPend; } close(true); } else if(e.key === 'Enter' && P && e.target === cur){ e.preventDefault(); cur.blur(); close(); } });
    /* تایپ دستی: «۸۳۰»، «8:30»، «830» */
    document.addEventListener('change', e => { const el = e.target; if(!el || !el.classList || !el.classList.contains('tp-in') || e.__tp) return; }, true);
    document.addEventListener('focusout', e => { const el = e.target; if(!el || !el.classList || !el.classList.contains('tp-in')) return;
      const raw = HTMLInputElement.prototype.__lookupGetter__('value').call(el), n = norm(raw);
      if(n === null){ show(el); return; } if((n || '') !== (el.dataset.tpv || '')){ el.value = n; fire(el); } else show(el); /* فوکوس داخل خود پنجره (زدن ساعت یا دقیقه در ستون‌ها) بستن نیست؛ وگرنه وسط انتخاب، پنجره با نیمی از ساعت بسته می‌شد */
      setTimeout(() => { if(cur === el && document.activeElement !== el && !(P && P.contains(document.activeElement))) close(); }, 150); });
  })();
  /* ====== سامانهٔ حضور و غیاب پرسنل (ورود و خروج) ======
     جایگزین نسخهٔ ۷۰۶–۷۱۱. سه زبانه در میز کار: «ثبت روزانه»، «پرسنل»، «شیفت و تنظیمات»؛ گزارش روزانه/ماهانه در بخش گزارش‌ها.
     دسترسی‌ها (همه از سامانهٔ دسترسی، بی نام نقش):
       att.rec  ثبت ورود و خروج همهٔ پرسنل فهرست برای هر تاریخ (نگهبانی، کارگزینی)
       att.self ثبت ورود و خروج خودم (فقط امروز، ساعت همان لحظه)
       att.ppl  مدیریت فهرست پرسنل (افزودن، ویرایش، برداشتن)
       att.view گزارش روزانه و ماهانه
       att.edit اصلاح و حذف ساعت‌ها در گزارش، تعریف شیفت‌ها و روزهای تعطیل
     ذخیره در lists (kind = ATN_KIND)، سازگار با داده‌های قبلی:
       «YYYY/MM/DD|نام¦{i,o,s,n,b,t,h}»  s: ''=خودکار، l=مرخصی روزانه، lh=مرخصی ساعتی، m=مأموریت، a=غیبت؛ h: تاریخچهٔ تغییر
       «ppl¦[{n,r,u,c,sh,ph,off}]»  «cfg¦{s,e,g,wk:[روزهای تعطیل هفته، ۰=شنبه],sh:[{id,n,s,e,g}]}» */
  const ATN_KIND = 'ورود و خروج';
  const AX_MN = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
  const AX_WD = ['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
  const AX_SO = [['', 'خودکار'], ['l', 'مرخصی روزانه'], ['lh', 'مرخصی ساعتی'], ['m', 'مأموریت'], ['a', 'غیبت']];
  const atn = {m: new Map(), ld: new Set(), cfg: {s: '08:00', e: '17:00', g: 15, wk: [6], sh: []}, ppl: [], rd: '', tab: '', q: '', unit: '', flt: '', sel: new Set(), note: '', view: 'day', day: '', busy: false, showOff: false};
  const attKey = (d, n) => toEn(normDate(d) || String(d || '')) + '|' + String(n || '').trim();
  const axP = k => { try{ return canAny(k); }catch(e){ return false; } };
  const attCanR = () => axP('att.rec'), attCanV = () => axP('att.view'), attCanE = () => axP('att.edit'), attCanS = () => axP('att.self'), attCanP = () => axP('att.ppl') || axP('att.edit');
  window.attCanAny = () => attCanR() || attCanS() || attCanP() || attCanE();
  const attNow = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const attMin = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(toEn(String(t || '')).trim()); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  const attHm = m => m == null ? '—' : toFa(Math.floor(m / 60)) + ':' + toFa(String(m % 60).padStart(2, '0'));
  const axN = d => toEn(normDate(d) || String(d || ''));
  const axToday = () => axN(todayShamsi());
  const axWd = d => { const x = faToDate(axN(d)); return x ? (x.getDay() + 1) % 7 : 0; };
  const axOff = d => (atn.cfg.wk || [6]).indexOf(axWd(d)) !== -1;
  const axAdd = (d, n) => axN(faAddDays(toFa(axN(d)), n));
  const axLong = d => { const p = faParts(axN(d)); return p ? AX_WD[axWd(d)] + ' ' + toFa(p[2]) + ' ' + AX_MN[p[1] - 1] + ' ' + toFa(p[0]) : ''; };
  const attYm = d => { const p = faParts(axN(d)) || [0, 0, 0]; return p[0] + '/' + String(p[1]).padStart(2, '0'); };
  const axMonthDays = (y, m) => m <= 6 ? 31 : m <= 11 ? 30 : (function(){ try{ const g = j2g(y, 12, 30), j = g2j(g[0], g[1], g[2]); return j[1] === 12 && j[2] === 30 ? 30 : 29; }catch(e){ return 29; } })();
  async function attLoadMonth(ym){
    if(atn.ld.has(ym)) return;
    if(BACKEND !== 'supabase'){ atn.ld.add(ym); return; }
    const r = await supaFetch('lists?kind=eq.' + encodeURIComponent(ATN_KIND) + '&value=like.' + encodeURIComponent(ym + '/*') + '&select=value&limit=20000');
    (r || []).forEach(x => { const v = String(x.value || ''), i = v.indexOf('¦'); if(i < 1) return; try{ atn.m.set(v.slice(0, i), JSON.parse(v.slice(i + 1))); }catch(e){} });
    atn.ld.add(ym); atn.fc = null;
  }
  async function attLoadCfg(){
    if(atn.cfgLd || BACKEND !== 'supabase') return; atn.cfgLd = true;
    try{ const r = await supaFetch('lists?kind=eq.' + encodeURIComponent(ATN_KIND) + '&value=like.' + encodeURIComponent('cfg¦*') + '&select=value&limit=5');
      const v = String(((r || []).find(x => String(x && x.value || '').indexOf('cfg¦') === 0) || {}).value || ''); if(v) atn.cfg = Object.assign(atn.cfg, JSON.parse(v.slice(v.indexOf('¦') + 1))); }catch(e){}
    try{ const r2 = await supaFetch('lists?kind=eq.' + encodeURIComponent(ATN_KIND) + '&value=like.' + encodeURIComponent('ppl¦*') + '&select=value&limit=5');
      const v2 = String(((r2 || []).find(x => String(x && x.value || '').indexOf('ppl¦') === 0) || {}).value || ''); if(v2) atn.ppl = JSON.parse(v2.slice(v2.indexOf('¦') + 1)) || []; }catch(e){}
  }
  async function attSave(k, o){
    /* تنظیمات همیشه کامل نوشته می‌شود */
    if(k === 'cfg' && o) o = Object.assign({}, atn.cfg, o);
    if(BACKEND === 'supabase'){
      await recDel(ATN_KIND, k);
      if(o) await kxListAdd(ATN_KIND, k + '¦' + JSON.stringify(o));
    }
    if(k === 'cfg'){ if(o) atn.cfg = Object.assign(atn.cfg, o); return; }
    if(k === 'ppl'){ atn.ppl = o || []; return; }
    if(o) atn.m.set(k, o); else atn.m.delete(k);
    atn.fc = null;
  }
  /* ثبت یک تغییر روی ردیف یک روز، با تاریخچه (چه کسی، کی، چه چیزی) */
  async function axPut(k, patch, what){
    const r = Object.assign({}, atn.m.get(k) || {}, patch);
    Object.keys(patch).forEach(f => { if(patch[f] === '' || patch[f] == null) delete r[f]; });
    const me = activeUserName() || '';
    r.b = me; r.t = Date.now(); r.h = (r.h || []).concat([{b: me, t: r.t, w: what || ''}]).slice(-12);
    const empty = !r.i && !r.o && !r.s && !r.n;
    await attSave(k, empty ? null : r);
  }
  /* شیفت‌ها: اگر تعریف نشده باشد، یک شیفت روزکار از ساعت شروع و پایان پیش‌فرض */
  const axShifts = () => (atn.cfg.sh && atn.cfg.sh.length ? atn.cfg.sh : [{id: 'd', n: 'روزکار', s: atn.cfg.s || '08:00', e: atn.cfg.e || '17:00', g: +atn.cfg.g || 0}]);
  const axPer = n => (atn.ppl || []).find(y => nameKey(y.n) === nameKey(n)) || {n};
  const axShiftOf = n => { const S = axShifts(), id = axPer(n).sh; return S.find(s => s.id === id) || S[0]; };
  const axStaff = () => { const seen = new Set(); return (atn.ppl || []).filter(x => { if(!x || !x.n || x.off) return false; const k = nameKey(x.n); if(seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => a.n.localeCompare(b.n, 'fa')); };
  const axUnits = () => Array.from(new Set(axStaff().map(x => String(x.u || '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fa'));
  /* محاسبهٔ وضعیت یک نفر در یک روز */
  function axCalc(n, d, r0){
    const r = r0 || atn.m.get(attKey(d, n)) || {};
    const sh = axShiftOf(n), ss = attMin(sh.s), se = attMin(sh.e), g = +sh.g || 0, ovn = ss != null && se != null && se <= ss;
    const i = attMin(r.i), o = attMin(r.o), dn = axN(d), T = axToday(), td = dn === T, past = dn < T;
    let dur = null; if(i != null && o != null) dur = o > i ? o - i : (ovn && o < i ? o + 1440 - i : null);
    const lt = i != null && ss != null ? i - ss : 0, late = lt > g ? lt : 0;
    let early = 0, ot = 0;
    if(dur != null && ss != null && se != null){ const plan = ovn ? se + 1440 - ss : se - ss; const endRel = (i - ss) + dur; if(endRel < plan) early = plan - endRel; else ot = endRel - plan; }
    const s = r.s || '', off = axOff(d);
    let st;
    if(s === 'l') st = {c: 'lv', t: 'مرخصی روزانه'};
    else if(s === 'm') st = {c: 'ms', t: 'مأموریت'};
    else if(s === 'a') st = {c: 'ab', t: 'غیبت'};
    else if(i == null) st = s === 'lh' ? {c: 'lv', t: 'مرخصی ساعتی'} : off ? {c: 'off', t: 'تعطیل'} : past ? (function(){ const st0 = axStart(n); return !st0 || dn < st0 ? {c: 'none', t: '—'} : {c: 'ab', t: 'غایب'}; })() : td ? {c: 'none', t: 'هنوز نیامده'} : {c: 'none', t: '—'};
    else if(o == null) st = td ? {c: 'in', t: 'در محل کار'} : {c: 'warn', t: 'خروج ثبت نشده'};
    else st = late ? {c: 'late', t: 'تأخیر'} : {c: 'ok', t: 'حاضر'};
    /* ورود اضافه‌کاری (بعد از شیفت یا تعطیل، تأییدشده هنگام اسکن): تأخیر ندارد، همهٔ کارکرد اضافه‌کاری است */
    if(r.ox && i != null){ return {r, sh, i, o, dur, late: 0, early: 0, ot: dur || 0, st: o == null ? st : {c: 'ok', t: 'اضافه‌کاری'}, off, lh: s === 'lh', ox: 1}; }
    return {r, sh, i, o, dur, late, early: early > g ? early : 0, ot: ot >= 15 ? ot : 0, st, off, lh: s === 'lh'};
  }
  /* شروع حضور هر نفر: تاریخ افزوده‌شدن به فهرست (d0) یا نخستین ثبت؛ روزهای پیش از آن «غایب» شمرده نمی‌شوند */
  function axStart(n){ const p = axPer(n); if(p.d0) return p.d0;
    if(!atn.fc){ atn.fc = new Map(); atn.m.forEach((r, k) => { const i = k.indexOf('|'), d = k.slice(0, i), nk = nameKey(k.slice(i + 1)); if(!r || !(r.i || r.s)) return; const c = atn.fc.get(nk); if(!c || d < c) atn.fc.set(nk, d); }); }
    return atn.fc.get(nameKey(n)) || ''; }
  const axLateTxt = (m, w) => (w || 'تأخیر') + ' ' + (m >= 60 ? attHm(m) : toFa(m) + ' دقیقه');
  const axShTxt = sh => '<span dir="ltr">' + esc(toFa(sh.s) + '–' + toFa(sh.e)) + '</span>';
  const axFltOk = (f, c) => !f || (f === 'pr' ? ['ok', 'late', 'in', 'warn'].indexOf(c) !== -1 : f === 'lv' ? ['lv', 'ms'].indexOf(c) !== -1 : f === 'ab' ? ['ab', 'none'].indexOf(c) !== -1 : f === c);
  const AXI = {
    in: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l4-4-4-4M14 12H4"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M15 16l4-4-4-4M19 12H9"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.9.7 3.1 2.4 3.5 5.2"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/></svg>',
    pr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3.5h10V9M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="6.5" rx="1"/></svg>'
  };
  /* ---- کارت «حضور من» (att.self) ---- */
  function axSelfHtml(){
    const me = activeUserName(); if(!me || !attCanS()) return '';
    if(!(atn.ppl || []).some(x => x && !x.off && nameKey(x.n) === nameKey(me))) return '';
    const d = axToday(), c = axCalc(me, d), sh = c.sh;
    let btn = '';
    if(['lv', 'ms'].indexOf(c.st.c) !== -1 && c.i == null) btn = '<div class="ax-mdone">امروز ' + esc(c.st.t) + ' ثبت شده است.</div>';
    /* «فقط با QR» — دکمهٔ ثبت مستقیم نیست؛ اسکن کد ایستگاه */
    else if(atn.cfg.qrOnly && (c.i == null || c.o == null)) btn = '<button type="button" class="ax-big ' + (c.i == null ? 'in' : 'out') + '" data-axqrscan="1">' + AXQ_I.scan + 'اسکن QR برای ثبت ' + (c.i == null ? 'ورود' : 'خروج') + '</button>'
      + '<small class="axq-me-h">' + (axqScanOk() ? 'دکمه را بزنید و کد QR ورودی کارگاه را جلوی دوربین بگیرید؛ ثبت همین‌جا داخل برنامه انجام می‌شود.' : 'با دوربین گوشی کد QR ورودی کارگاه را اسکن کنید.') + '</small>';
    else if(c.i == null) btn = '<button type="button" class="ax-big in" data-axself="i">' + AXI.in + 'ثبت ورود من</button>' + (axqScanOk() ? '<button type="button" class="ax-sec axq-me-s" data-axqrscan="1">' + AXQ_I.scan + 'یا اسکن QR</button>' : '');
    else if(c.o == null) btn = '<button type="button" class="ax-big out" data-axself="o">' + AXI.out + 'ثبت خروج من</button>' + (axqScanOk() ? '<button type="button" class="ax-sec axq-me-s" data-axqrscan="1">' + AXQ_I.scan + 'یا اسکن QR</button>' : '');
    else btn = '<div class="ax-mdone">ورود و خروج امروز شما ثبت شد · کارکرد ' + attHm(c.dur) + '</div>';
    return '<section class="ax-me ' + (c.i != null && c.o == null ? 'on' : '') + '"><div class="ax-meh">' + avatarHtml(me, 'sm') + '<div><small>حضور من · ' + esc(axLong(d)) + '</small><b>' + esc(me) + '</b></div><i class="ax-st ' + c.st.c + '">' + esc(c.st.t) + '</i></div>'
      + '<div class="ax-mt"><div><small>ورود</small><b>' + (c.i != null ? esc(toFa(c.r.i)) : '—') + '</b>' + (c.late ? '<em class="late">' + axLateTxt(c.late, 'تأخیر') + '</em>' : '') + '</div>'
      + '<div><small>خروج</small><b>' + (c.o != null ? esc(toFa(c.r.o)) : '—') + '</b></div>'
      + '<div><small>' + (c.i != null && c.o == null ? 'در محل کار از' : 'کارکرد') + '</small><b' + (c.i != null && c.o == null ? ' class="ax-el" data-from="' + c.i + '"' : '') + '>' + (c.i != null && c.o == null ? attHm(Math.max(0, attMin(attNow()) - c.i)) : attHm(c.dur)) + '</b></div>'
      + '<div><small>شیفت</small><b>' + axShTxt(sh) + '</b></div></div>' + btn + '</section>';
  }
  /* ---- جدول یک روز ---- mode: rec (میز کار) | rep (گزارش) */
  function axDayHtml(d, mode, tools){
    const canIn = mode === 'rec' ? (attCanR() || attCanE()) : attCanE(), td = axN(d) === axToday();
    const all = axStaff().filter(x => (!atn.unit || String(x.u || '') === atn.unit) && (!atn.q || (x.n + ' ' + (x.r || '') + ' ' + (x.c || '') + ' ' + (x.u || '')).indexOf(atn.q) !== -1))
      .map(x => Object.assign({p: x}, axCalc(x.n, d)));
    const cnt = {all: all.length, pr: 0, in: 0, late: 0, lv: 0, ab: 0}; let tot = 0;
    all.forEach(x => { const c = x.st.c; if(['ok', 'late', 'in', 'warn'].indexOf(c) !== -1) cnt.pr++; if(c === 'in') cnt.in++; if(x.late) cnt.late++; if(c === 'lv' || c === 'ms') cnt.lv++; if(c === 'ab' || (c === 'none' && td)) cnt.ab++; if(x.dur) tot += x.dur; });
    const rows = all.filter(x => axFltOk(atn.flt, atn.flt === 'late' ? (x.late ? 'late' : '-') : x.st.c));
    if(mode === 'rep') rows.sort((a, b) => ((a.i == null) - (b.i == null)) || ((a.i || 0) - (b.i || 0)) || a.p.n.localeCompare(b.p.n, 'fa'));
    const tile = (f, c, t, v, sub) => '<button type="button" class="ax-k ' + c + (atn.flt === f ? ' on' : '') + '" data-axflt="' + f + '"><small>' + t + '</small><b>' + toFa(v) + '</b>' + (sub ? '<em>' + sub + '</em>' : '') + '</button>';
    const pct = cnt.all ? Math.round(cnt.pr / cnt.all * 100) : 0;
    /* ۸۶۱: در میز کار همان نوار شاخص مشترک (شاخص = فیلتر)؛ در گزارش، کاشی‌های گزارش می‌مانند */
    const kt = (f, c, t, v, sub) => wsKpi(toFa(v), t, sub, (c === 'late' && v ? 'warn' : c === 'ab' && v ? 'bad' : '') + (atn.flt === f ? ' on' : ''), 'data-axflt="' + f + '"');
    const kpi = mode === 'rec' ? '<div class="wh-kpis ax-wk6">' + kt('', 'all', 'کل پرسنل', cnt.all, axOff(d) ? 'روز تعطیل' : '') + kt('pr', 'ok', 'حاضر', cnt.pr, toFa(pct) + '٪ حضور') + kt('in', 'in', 'در محل کار', cnt.in, '')
      + kt('late', 'late', 'تأخیر', cnt.late, '') + kt('lv', 'lv', 'مرخصی و مأموریت', cnt.lv, '') + kt('ab', 'ab', td ? 'نیامده / غایب' : 'غایب', cnt.ab, '') + '</div>'
      : '<div class="ax-ks">' + tile('', 'all', 'کل پرسنل', cnt.all, axOff(d) ? 'روز تعطیل' : '')
      + tile('pr', 'ok', 'حاضر', cnt.pr, toFa(pct) + '٪ حضور') + tile('in', 'in', 'در محل کار', cnt.in, '') + tile('late', 'late', 'تأخیر', cnt.late, '')
      + tile('lv', 'lv', 'مرخصی و مأموریت', cnt.lv, '') + tile('ab', 'ab', td ? 'نیامده / غایب' : 'غایب', cnt.ab, '') + '</div>';
    const sel = atn.sel, anySel = rows.some(x => sel.has(x.p.n));
    /* نوار کار گروهی فقط وقتی کسی تیک خورده؛ راهنمای همیشگی «تیک بزنید» حذف شد (title چک‌باکس‌ها همان را می‌گوید) */
    const bulk = canIn && anySel ? '<div class="ax-bulk on"><b>' + toFa(rows.filter(x => sel.has(x.p.n)).length) + ' نفر انتخاب شده</b>'
      + (anySel ? '<button type="button" data-axbulk="i">' + AXI.in + 'ورود' + (td ? ' (الان)' : '') + '</button><button type="button" data-axbulk="o">' + AXI.out + 'خروج' + (td ? ' (الان)' : '') + '</button>'
        + '<button type="button" data-axbulk="l">مرخصی</button><button type="button" data-axbulk="m">مأموریت</button><button type="button" data-axbulk="a">غیبت</button><button type="button" class="dg" data-axbulk="clr">پاک‌کردن</button><button type="button" class="x" data-axbulk="none">لغو انتخاب</button>' : '') + '</div>' : '';
    const head = '<div class="ax-r ax-hd">' + (canIn ? '<label class="ax-ck"><input type="checkbox" data-axselall' + (rows.length && rows.every(x => sel.has(x.p.n)) ? ' checked' : '') + ' aria-label="انتخاب همه"></label>' : '')
      + '<span>پرسنل</span><span>شیفت</span><span>ورود</span><span>خروج</span><span>کارکرد</span><span>وضعیت</span><span></span></div>';
    const body = rows.map(x => {
      const p = x.p, k = attKey(d, p.n), r = x.r;
      const tcell = f => {
        const v = r[f] || '', lbl = f === 'i' ? 'ورود' : 'خروج';
        if(!canIn) return '<div class="ax-t ax-t' + f + '"><b>' + (v ? esc(toFa(v)) : '—') + '</b></div>';
        const nowB = td && !v && (f === 'i' || r.i) ? '<button type="button" class="ax-now ' + (f === 'i' ? 'in' : 'out') + '" data-attq="' + esc(k) + '" data-attf="' + f + '" title="ثبت ' + lbl + ' با ساعت همین الان">' + (f === 'i' ? AXI.in : AXI.out) + '<span>' + lbl + '</span></button>' : '';
        return '<div class="ax-t ax-t' + f + '"><input type="time" data-attk="' + esc(k) + '" data-attf="' + f + '" value="' + esc(v) + '" aria-label="' + lbl + ' ' + esc(p.n) + '">' + nowB + '</div>'; };
      const sub = [];
      if(x.late) sub.push('<em class="late">' + axLateTxt(x.late) + '</em>');
      if(x.early) sub.push('<em class="late">' + axLateTxt(x.early).replace('تأخیر', 'تعجیل') + '</em>');
      if(x.ot) sub.push('<em class="ot">' + attHm(x.ot) + ' اضافه‌کار</em>');
      const stSel = canIn ? '<select data-nons class="ax-ss ' + x.st.c + '" data-axst="' + esc(k) + '" aria-label="وضعیت">' + AX_SO.map(o => '<option value="' + o[0] + '"' + ((r.s || '') === o[0] ? ' selected' : '') + '>' + esc(o[0] ? o[1] : x.st.t + (x.lh ? '' : '')) + '</option>').join('') + '</select>'
        : '<i class="ax-st ' + x.st.c + '">' + esc(x.st.t) + '</i>';
      const hist = (r.h || []).length ? (r.h || []).slice(-4).reverse().map(h => (h.b || '') + ' · ' + (h.w || '') + ' · ' + new Date(h.t).toLocaleString('fa-IR', {hour: '2-digit', minute: '2-digit', month: 'numeric', day: 'numeric'})).join('\n') : (r.b ? 'ثبت: ' + r.b : '');
      const act = canIn ? '<div class="ax-a"><button type="button" class="ax-ib' + (r.n ? ' has' : '') + '" data-axnote="' + esc(k) + '" title="' + esc(r.n ? 'یادداشت: ' + r.n : 'یادداشت') + '">' + AXI.note + '</button>'
        + ((r.i || r.o || r.s || r.n) ? '<button type="button" class="ax-ib dg" data-attdel="' + esc(k) + '" title="حذف ثبت این روز">' + AXI.del + '</button>' : '') + '</div>' : '<div class="ax-a">' + (r.n ? '<span class="ax-ib has" title="' + esc(r.n) + '">' + AXI.note + '</span>' : '') + '</div>';
      const meta = [p.r, p.u, p.c ? 'کد ' + toFa(p.c) : ''].filter(Boolean).join(' · ');
      return '<div class="ax-r ax-' + x.st.c + (sel.has(p.n) ? ' sel' : '') + '" data-axn="' + esc(p.n) + '"' + (hist ? ' title="' + esc(hist) + '"' : '') + '>'
        + (canIn ? '<label class="ax-ck"><input type="checkbox" data-axsel="' + esc(p.n) + '"' + (sel.has(p.n) ? ' checked' : '') + ' aria-label="انتخاب"></label>' : '')
        + '<div class="ax-p">' + avatarHtml(p.n, 'sm') + '<div><b>' + esc(p.n) + '</b>' + (meta ? '<small>' + esc(meta) + '</small>' : '') + '</div></div>'
        + '<div class="ax-sh"><b>' + esc(x.sh.n || 'شیفت') + '</b><small>' + axShTxt(x.sh) + '</small></div>'
        + tcell('i') + tcell('o')
        + '<div class="ax-d"><b>' + (x.dur != null ? attHm(x.dur) : x.i != null && x.o == null && td ? '<span class="ax-el" data-from="' + x.i + '">' + attHm(Math.max(0, attMin(attNow()) - x.i)) + '</span>' : '—') + '</b>' + (sub.length ? '<span>' + sub.join('') + '</span>' : '') + '</div>'
        + '<div class="ax-s">' + stSel + '</div>' + act + '</div>'
        + (atn.note === k ? '<div class="ax-nt"><input type="text" data-axnotein="' + esc(k) + '" value="' + esc(r.n || '') + '" placeholder="یادداشت برای ' + esc(p.n) + ' — مثلاً علت تأخیر، مأموریت به دفتر مرکزی…"><button type="button" data-axnotesv="' + esc(k) + '">ذخیره</button></div>' : '');
    }).join('');
    const empty = !axStaff().length ? '<div class="ax-emp">' + AXI.users + '<b>فهرست پرسنل خالی است</b><small>از زبانهٔ «پرسنل» افراد را اضافه کنید.</small></div>'
      : !rows.length ? '<div class="ax-emp"><b>کسی با این فیلتر نیست</b></div>' : '';
    const foot = rows.length ? '<div class="ax-ft"><span>' + toFa(rows.length) + ' نفر</span><span>جمع کارکرد <b>' + attHm(tot) + '</b></span></div>' : '';
    return kpi + (tools || '') + bulk + '<div class="ax-tb' + (canIn ? ' ed' : '') + '">' + head + body + empty + '</div>' + foot;
  }
  /* ---- زبانهٔ پرسنل ---- */
  function axPplHtml(){
    const ed = attCanP(), S = axShifts();
    const L = axStaff().filter(x => !atn.q || (x.n + ' ' + (x.r || '') + ' ' + (x.c || '') + ' ' + (x.u || '')).indexOf(atn.q) !== -1);
    const off = (atn.ppl || []).filter(x => x && x.off);
    const ul = '<datalist id="axUnitDl">' + axUnits().map(u => '<option value="' + esc(u) + '">').join('') + '</datalist>';
    const shSel = (v, attr) => '<select ' + attr + '>' + S.map(s => '<option value="' + esc(s.id) + '"' + (s.id === v ? ' selected' : '') + '>' + esc(s.n + ' · ' + toFa(s.s) + ' تا ' + toFa(s.e)) + '</option>').join('') + '</select>';
    /* ۸۶۲ — فرم افزودن همیشه باز نیست (روی گوشی یک صفحه جا می‌گرفت)؛ با دکمهٔ «افزودن نفر» کنار جست‌وجو باز می‌شود، و وقتی فهرست خالی است خودش باز است */
    const form = !ed || !(atn.addOpen || !axStaff().length) ? '' : '<section class="ax-form"><div class="ax-fh"><b>افزودن نفر</b><small>هر نفر در «ثبت روزانه» ورود و خروجش ثبت می‌شود. حساب کاربری لازم نیست.</small></div>'
      + '<div class="ax-fg">'
      + '<label class="w2"><span>نام و نام خانوادگی <i>*</i></span><input type="text" class="ax-fn" list="engineerList" placeholder="مثلاً رضا محمدی" autocomplete="off"></label>'
      + '<label><span>سمت</span><input type="text" class="ax-fr" placeholder="مثلاً نگهبان، انباردار"></label>'
      + '<label><span>واحد / تیم</span><input type="text" class="ax-fu" list="axUnitDl" placeholder="مثلاً اجرا، دفتر فنی"></label>'
      + '<label><span>کد پرسنلی</span><input type="text" class="ax-fc" inputmode="numeric" placeholder="اختیاری"></label>'
      + '<label><span>شیفت</span>' + shSel(S[0].id, 'class="ax-fs"') + '</label>'
      + '<label><span>تلفن</span><input type="tel" class="ax-fp" dir="ltr" placeholder="اختیاری"></label>'
      + '</div><div class="ax-fa"><button type="button" class="ax-pri" data-axadd>+ افزودن به فهرست</button><button type="button" class="ax-sec" data-axatnimp>افزودن همهٔ کاربران سامانه</button></div></section>';
    const tb = '<div class="ax-tb ax-pl"><div class="ax-r ax-hd"><span>نام</span><span>سمت</span><span>واحد / تیم</span><span>کد</span><span>شیفت</span><span>تلفن</span><span></span></div>'
      + L.map(x => {
        const f = (k, ph, ex) => ed ? '<input type="text" class="ax-ed" data-axpf="' + k + '" value="' + esc(x[k] || '') + '" placeholder="' + ph + '"' + (ex || '') + '>' : '<span>' + esc(x[k] ? (k === 'c' || k === 'ph' ? toFa(x[k]) : x[k]) : '—') + '</span>';
        return '<div class="ax-r" data-axpn="' + esc(x.n) + '"><div class="ax-p">' + avatarHtml(x.n, 'sm') + '<div><b>' + esc(x.n) + '</b></div></div>'
          + f('r', '—') + f('u', '—', ' list="axUnitDl"') + f('c', '—', ' inputmode="numeric"')
          + (ed ? shSel(x.sh || S[0].id, 'class="ax-ed" data-axpf="sh"') : '<span>' + esc(axShiftOf(x.n).n) + '</span>')
          + f('ph', '—', ' dir="ltr"')
          + (ed ? '<div class="ax-a"><button type="button" class="ax-ib dg" data-axrm="' + esc(x.n) + '" title="برداشتن از فهرست (سوابق می‌ماند)">' + AXI.del + '</button></div>' : '<span></span>') + '</div>'; }).join('')
      + (L.length ? '' : '<div class="ax-emp">' + AXI.users + '<b>' + (axStaff().length ? 'نامی با این جست‌وجو نیست' : 'هنوز کسی در فهرست نیست') + '</b>'
        + '<small>' + (axStaff().length ? 'جست‌وجو را کوتاه‌تر یا با بخشی از نام امتحان کنید.' : (ed ? 'از فرم بالا نفر اضافه کنید، یا با «افزودن همهٔ کاربران سامانه» همه را یک‌جا بیاورید.' : 'مدیر سامانه افراد را به این فهرست اضافه می‌کند.')) + '</small>' + '</div>') + '</div>';
    const offH = off.length && ed ? '<details class="ax-offl"' + (atn.showOff ? ' open' : '') + '><summary>برداشته‌شده‌ها (' + toFa(off.length) + ')</summary><div>' + off.map(x => '<span>' + esc(x.n) + '<button type="button" data-axback="' + esc(x.n) + '">بازگرداندن</button></span>').join('') + '</div></details>' : '';
    return ul + form + tb + offH;
  }
  /* ---- زبانهٔ شیفت و تنظیمات ---- */
  function axCfgHtml(){
    const S = axShifts(), wk = atn.cfg.wk || [6];
    return '<section class="ax-form"><div class="ax-fh"><b>شیفت‌های کاری</b><small>ساعت شروع و پایان و مهلت تأخیر هر شیفت؛ هر نفر در زبانهٔ «پرسنل» به یک شیفت وصل می‌شود. شیفت شبانه (پایان پیش از شروع) هم پذیرفته است.</small></div>'
      + '<div class="ax-tb ax-shl"><div class="ax-r ax-hd"><span>نام شیفت</span><span>شروع</span><span>پایان</span><span>مهلت تأخیر (دقیقه)</span><span>نفرات</span><span></span></div>'
      + S.map((s, ix) => '<div class="ax-r" data-axshi="' + ix + '"><input type="text" class="ax-ed" data-axshf="n" value="' + esc(s.n || '') + '">'
        + '<input type="time" class="ax-ed" data-axshf="s" value="' + esc(s.s || '') + '"><input type="time" class="ax-ed" data-axshf="e" value="' + esc(s.e || '') + '">'
        + '<input type="number" min="0" max="120" class="ax-ed" data-axshf="g" value="' + esc(String(s.g || 0)) + '">'
        + '<span>' + toFa(axStaff().filter(x => axShiftOf(x.n).id === s.id).length) + '</span>'
        + '<div class="ax-a">' + (S.length > 1 ? '<button type="button" class="ax-ib dg" data-axshrm="' + ix + '" title="حذف شیفت">' + AXI.del + '</button>' : '') + '</div></div>').join('')
      + '</div><div class="ax-fa"><button type="button" class="ax-sec" data-axshadd>+ شیفت تازه</button></div></section>'
      + '<section class="ax-form"><div class="ax-fh"><b>روزهای تعطیل هفته</b><small>در این روزها نبودنِ ثبت، «غایب» شمرده نمی‌شود.</small></div>'
      + '<div class="ax-wk">' + AX_WD.map((w, i) => '<button type="button" class="' + (wk.indexOf(i) !== -1 ? 'on' : '') + '" data-axwk="' + i + '">' + w + '</button>').join('') + '</div></section>';
  }
  /* ۸۶۱: زبانه‌های ورود و خروج همان زبانه‌های پوشه‌ای بقیهٔ بخش‌های میز کار */
  function axTabsHtml(tabs){
    return tabs.map(t => '<button type="button" role="tab" class="kcap sm' + (atn.tab === t[0] ? ' on' : '') + '" data-atntab="' + t[0] + '" aria-selected="' + (atn.tab === t[0]) + '">' + t[1] + (t[3] ? '<i class="wh-n">' + toFa(t[3]) + '</i>' : '') + '</button>').join('');
  }
  function axDateNav(d, attr){
    const isT = axN(d) === axToday();
    return '<div class="ax-nav"><button type="button" ' + attr + '="-1" aria-label="روز قبل">' + AXI.prev + '</button>'
      + '<label class="ax-dw">' + AXI.cal + '<input type="text" class="date-in" data-axdt="' + attr + '" inputmode="text" dir="ltr" value="' + esc(toFa(axN(d))) + '"></label>'
      + '<button type="button" ' + attr + '="1" aria-label="روز بعد">' + AXI.next + '</button>'
      + (isT ? '' : '<button type="button" class="ax-tdy" ' + attr + '="0">امروز</button>') + '</div>';
  }
  const axTools = (md, ph, ex) => '<div class="ax-tools"><label class="ax-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg><input type="search" class="atn-q" data-atnq="' + md + '" placeholder="' + ph + '" value="' + esc(atn.q) + '"></label>'
    + (axUnits().length ? '<select data-nons class="ax-us" data-axunit aria-label="واحد"><option value="">همهٔ واحدها</option>' + axUnits().map(u => '<option' + (u === atn.unit ? ' selected' : '') + '>' + esc(u) + '</option>').join('') + '</select>' : '') + (ex || '') + '</div>';
  window.attRender = async function(){
    const A0 = document.getElementById('attArea'); if(!A0) return;
    const A = document.getElementById('attBody') || A0, TB = document.getElementById('attTabs'), HD = document.getElementById('attHead');
    if(!window.attCanAny()){ if(HD) HD.hidden = true; A.innerHTML = '<div class="ax-w"><div class="ax-emp">' + AXI.clock + '<b>دسترسی ندارید</b><small>ثبت ورود و خروج برای دارندگان اجازهٔ «ثبت ورود و خروج» است (مثلاً نگهبانی).</small></div></div>'; return; }
    if(!atn.rd) atn.rd = axToday();
    if(!A.firstChild) A.innerHTML = '<div class="ax-ld">در حال دریافت…</div>';
    try{ await Promise.all([attLoadCfg(), attLoadMonth(attYm(atn.rd)), attLoadMonth(attYm(axToday()))]); }catch(e){}
    const tabs = [];
    if(attCanR() || attCanE()) tabs.push(['day', 'ثبت روزانه', AXI.clock, null]);
    if(attCanR() || attCanP()) tabs.push(['ppl', 'پرسنل', AXI.users, axStaff().length]);
    if(attCanE()) tabs.push(['cfg', 'شیفت و تنظیمات', AXI.gear, null]);
    if(!tabs.some(t => t[0] === atn.tab)) atn.tab = tabs.length ? (axStaff().length || !tabs.some(t => t[0] === 'ppl') ? tabs[0][0] : 'ppl') : '';
    const d = atn.rd, isT = axN(d) === axToday();
    let main = '';
    /* سرِ کارت دیگر نام زبانه را تکرار نمی‌کند؛ در «ثبت روزانه» فقط روز و ساعت و پیمایش روز می‌ماند */
    if(atn.tab === 'day') main = '<section class="ax-card"><div class="ax-h"><div class="ax-tt"><b>' + esc(axLong(d)) + '</b>' + (isT ? '<small>امروز · <span class="ax-clk">' + esc(toFa(attNow())) + '</span></small>' : '') + '</div>' + axDateNav(d, 'data-atnrd') + '</div>'
      /* ۸۶۲ — ایستگاه QR دیگر یک جعبهٔ تبلیغی بزرگ نیست؛ یک دکمهٔ کنار جست‌وجو (مثل دکمهٔ ساختن در بقیهٔ بخش‌ها) */
      + axDayHtml(d, 'rec', axTools('rec', 'جست‌وجوی نام، سمت، کد…', isT && axqCanSt() ? '<button type="button" class="wh-pb ax-qrb" data-axqrst="1" title="این دستگاه را در ورودی کارگاه بگذارید؛ پرسنل با دوربین گوشی اسکن می‌کنند">' + AXQ_I.qr + '<span>ایستگاه QR</span></button>' : '')) + '</section>';
    else if(atn.tab === 'ppl') main = '<section class="ax-card">' + axTools('rec', 'جست‌وجوی نام، سمت، واحد…', attCanP() && axStaff().length ? '<button type="button" class="wh-pb ax-qrb' + (atn.addOpen ? ' on' : '') + '" data-axaddtg="1" aria-expanded="' + (atn.addOpen ? 'true' : 'false') + '">' + (atn.addOpen ? '<span>بستن فرم</span>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg><span>افزودن نفر</span>') + '</button>' : '') + axPplHtml() + '</section>';
    else if(atn.tab === 'cfg') main = '<section class="ax-card">' + axCfgHtml() + axqCfgHtml() + '</section>';
    if(HD) HD.hidden = !tabs.length;
    if(TB){ const th = axTabsHtml(tabs); if(TB.__h !== th){ TB.innerHTML = th; TB.__h = th; } }
    A.innerHTML = '<div class="ax-w">' + axSelfHtml() + main + '</div>';
  };
  /* ---- گزارش (بخش گزارش‌ها) ---- */
  function axMonthHtml(d){
    const p = faParts(axN(d)) || [1400, 1, 1], y = p[0], m = p[1], nd = axMonthDays(y, m), ym = y + '/' + String(m).padStart(2, '0'), T = axToday();
    const L = axStaff().filter(x => (!atn.unit || String(x.u || '') === atn.unit) && (!atn.q || (x.n + ' ' + (x.r || '') + ' ' + (x.u || '')).indexOf(atn.q) !== -1));
    const days = Array.from({length: nd}, (_, i) => ym + '/' + String(i + 1).padStart(2, '0'));
    const S = L.map(x => { const s = {pr: 0, late: 0, lateM: 0, lv: 0, ms: 0, ab: 0, mins: 0, ot: 0, cells: []};
      days.forEach(dd => { if(dd > T){ s.cells.push({c: 'fut'}); return; } const c = axCalc(x.n, dd); const k = c.st.c;
        if(['ok', 'late', 'in', 'warn'].indexOf(k) !== -1) s.pr++; if(c.late){ s.late++; s.lateM += c.late; } if(k === 'lv') s.lv++; if(k === 'ms') s.ms++; if(k === 'ab') s.ab++; if(c.dur) s.mins += c.dur; s.ot += c.ot;
        s.cells.push({c: k, t: (c.r.i ? toFa(c.r.i) : '') + (c.r.o ? '–' + toFa(c.r.o) : '') + ' ' + c.st.t + (c.r.n ? ' · ' + c.r.n : '')}); });
      return {x, s}; });
    const LT = {ok: '✓', late: 'ت', in: '•', warn: '!', lv: 'م', ms: 'ء', ab: 'غ', off: '', none: '', fut: ''};
    const legend = '<div class="ax-lg"><span><i class="ok">✓</i>حاضر</span><span><i class="late">ت</i>تأخیر</span><span><i class="warn">!</i>بی‌خروج</span><span><i class="lv">م</i>مرخصی</span><span><i class="ms">ء</i>مأموریت</span><span><i class="ab">غ</i>غایب</span><span><i class="off"></i>تعطیل</span></div>';
    return legend + '<div class="ax-mx"><table><thead><tr><th class="nm">نام</th>' + '<th class="sm">حضور</th><th class="sm">تأخیر</th><th class="sm">مرخصی</th><th class="sm">مأموریت</th><th class="sm">غیبت</th><th class="sm w">کارکرد</th><th class="sm w">اضافه‌کار</th>' + days.map(dd => { const w = axWd(dd); return '<th class="' + (axOff(dd) ? 'off' : '') + (dd === T ? ' td' : '') + '"><b>' + toFa(+dd.slice(8)) + '</b><small>' + AX_WD[w].slice(0, 1) + '</small></th>'; }).join('')
      + '</tr></thead><tbody>'
      + S.map(({x, s}) => '<tr><th class="nm"><div class="ax-p">' + avatarHtml(x.n, 'sm') + '<div><b>' + esc(x.n) + '</b>' + (x.r ? '<small>' + esc(x.r) + '</small>' : '') + '</div></div></th>'
        + '<td class="sm"><b>' + toFa(s.pr) + '</b></td><td class="sm">' + (s.late ? '<b class="late">' + toFa(s.late) + '</b><small>' + toFa(s.lateM) + ' دقیقه</small>' : '—') + '</td><td class="sm">' + (s.lv ? toFa(s.lv) : '—') + '</td><td class="sm">' + (s.ms ? toFa(s.ms) : '—') + '</td>'
        + '<td class="sm">' + (s.ab ? '<b class="ab">' + toFa(s.ab) + '</b>' : '—') + '</td><td class="sm w"><b>' + attHm(s.mins) + '</b></td><td class="sm w">' + (s.ot ? attHm(s.ot) : '—') + '</td>'
        + s.cells.map((c, i) => '<td class="' + (i === 0 ? 'd1 ' : '') + (axOff(days[i]) ? 'off ' : '') + (c.c || '') + '"' + (c.t && c.c !== 'off' ? ' title="' + esc(toFa(i + 1) + ' ' + AX_MN[m - 1] + ': ' + c.t) + '"' : '') + '><i>' + (LT[c.c] || '') + '</i></td>').join('') + '</tr>').join('')
      + (S.length ? '' : '<tr><td colspan="' + (nd + 8) + '" class="ax-emp">کسی در فهرست نیست</td></tr>') + '</tbody></table></div>';
  }
  window.attRepRender = async function(){
    let R = document.getElementById('atnRep');
    if(!R){ const pv = document.getElementById('reportView'); if(!pv) return; R = document.createElement('div'); R.id = 'atnRep'; pv.parentNode.insertBefore(R, pv); }
    if(!attCanV()){ R.innerHTML = '<div class="ax-w"><div class="ax-emp">' + AXI.clock + '<b>دسترسی ندارید</b><small>برای دیدن این گزارش اجازهٔ «دیدن گزارش ورود و خروج» لازم است.</small></div></div>'; return; }
    if(!atn.day) atn.day = axToday();
    if(!R.firstChild) R.innerHTML = '<div class="ax-ld">در حال دریافت…</div>';
    try{ await Promise.all([attLoadCfg(), attLoadMonth(attYm(atn.day))]); }catch(e){}
    const mon = atn.view === 'mon', p = faParts(axN(atn.day)) || [0, 1, 1];
    const nav = mon ? '<div class="ax-nav"><button type="button" data-attnv="-1" aria-label="ماه قبل">' + AXI.prev + '</button><b class="ax-mn">' + esc(AX_MN[p[1] - 1] + ' ' + toFa(p[0])) + '</b><button type="button" data-attnv="1" aria-label="ماه بعد">' + AXI.next + '</button></div>' : axDateNav(atn.day, 'data-attnv');
    R.innerHTML = '<div class="ax-w"><section class="ax-card"><div class="ax-h"><div class="ax-tt"><b>گزارش حضور و غیاب پرسنل</b><small>' + esc(mon ? 'ماه ' + AX_MN[p[1] - 1] + ' ' + toFa(p[0]) : axLong(atn.day)) + '</small></div>'
      + '<div class="ax-sw"><button type="button" data-atnv="day"' + (!mon ? ' class="on"' : '') + '>روزانه</button><button type="button" data-atnv="mon"' + (mon ? ' class="on"' : '') + '>ماهانه</button></div>' + nav
      + '<div class="ax-hb"><button type="button" class="ax-sec" data-axcsv>' + AXI.dl + 'اکسل</button><button type="button" class="ax-sec" data-axprint>' + AXI.pr + 'چاپ</button></div></div>'
      + axTools('rep', 'جست‌وجوی نام…') + (mon ? axMonthHtml(atn.day) : axDayHtml(atn.day, 'rep')) + '</section></div>';
  };
  function axCsv(){
    const mon = atn.view === 'mon', rows = [];
    const L = axStaff().filter(x => (!atn.unit || String(x.u || '') === atn.unit) && (!atn.q || (x.n + ' ' + (x.r || '')).indexOf(atn.q) !== -1));
    if(!mon){ rows.push(['نام', 'سمت', 'واحد', 'کد', 'شیفت', 'ورود', 'خروج', 'کارکرد (دقیقه)', 'تأخیر (دقیقه)', 'اضافه‌کار (دقیقه)', 'وضعیت', 'یادداشت', 'ثبت‌کننده']);
      L.forEach(x => { const c = axCalc(x.n, atn.day); rows.push([x.n, x.r || '', x.u || '', x.c || '', c.sh.n, c.r.i || '', c.r.o || '', c.dur || '', c.late || '', c.ot || '', c.st.t, c.r.n || '', c.r.b || '']); }); }
    else{ const p = faParts(axN(atn.day)), nd = axMonthDays(p[0], p[1]), ym = p[0] + '/' + String(p[1]).padStart(2, '0'), T = axToday();
      rows.push(['نام', 'سمت', 'واحد'].concat(Array.from({length: nd}, (_, i) => String(i + 1))).concat(['حضور', 'تأخیر', 'مرخصی', 'مأموریت', 'غیبت', 'کارکرد (ساعت)', 'اضافه‌کار (ساعت)']));
      L.forEach(x => { let pr = 0, lt = 0, lv = 0, ms = 0, ab = 0, mn = 0, ot = 0; const cs = [];
        for(let i = 1; i <= nd; i++){ const dd = ym + '/' + String(i).padStart(2, '0'); if(dd > T){ cs.push(''); continue; } const c = axCalc(x.n, dd), k = c.st.c;
          if(['ok', 'late', 'in', 'warn'].indexOf(k) !== -1) pr++; if(c.late) lt++; if(k === 'lv') lv++; if(k === 'ms') ms++; if(k === 'ab') ab++; if(c.dur) mn += c.dur; ot += c.ot;
          cs.push(c.r.i ? (c.r.i + (c.r.o ? '-' + c.r.o : '')) : k === 'off' ? 'تعطیل' : c.st.t); }
        rows.push([x.n, x.r || '', x.u || ''].concat(cs).concat([pr, lt, lv, ms, ab, (mn / 60).toFixed(1), (ot / 60).toFixed(1)])); }); }
    const csv = '﻿' + rows.map(r => r.map(v => { const s = String(v == null ? '' : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
    a.download = 'حضور-و-غیاب-' + (mon ? attYm(atn.day) : axN(atn.day)).replace(/\//g, '-') + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const attRe = () => { if(document.getElementById('attArea') && !document.getElementById('attArea').hidden) window.attRender(); const R = document.getElementById('atnRep'); if(R && !R.hidden) window.attRepRender(); };
  /* کارت «ورود و خروج» در گزارش‌ها: گزارش جدا؛ کارت دیگر = برگشت به گزارش‌های معمول */
  (function(){
    const sync = () => { const b = document.querySelector('#viewKindCaps [data-kind="atn"]'); if(b) b.hidden = !attCanV(); };
    setTimeout(sync, 3000); uiSync(sync, 15000);
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('#viewKindCaps .kcap'); if(!b) return;
      const pv = document.getElementById('panelView');
      if(b.dataset.kind !== 'atn'){ if(pv) pv.classList.remove('atn-on'); const R = document.getElementById('atnRep'); if(R) R.hidden = true; return; }
      e.preventDefault(); e.stopPropagation();
      document.querySelectorAll('#viewKindCaps .kcap').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      const rc = document.getElementById('rangeCaps'); if(rc) rc.style.display = 'none';
      if(pv) pv.classList.add('atn-on');
      window.attRepRender().then(() => { const R = document.getElementById('atnRep'); if(R) R.hidden = false; });
    }, true);
  })();
