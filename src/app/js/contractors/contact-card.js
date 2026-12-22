  /* ====== اطلاعات تماس پیمانکاران ======
     هر پیمانکار (با نام اصلی پرونده) یک ردیف در lists:
     «نام¦{"p":[تلفن‌ها],"e":ایمیل,"c":نماینده,"w":واتساپ,"a":نشانی,"n":یادداشت}» */
  const CTR_CONTACT_KIND = 'پیمانکار — تماس';
  const ctrContacts = new Map();
  function ctrSetContacts(arr){
    ctrContacts.clear();
    (arr || []).forEach(v => {
      const i = String(v).indexOf('\u00a6'); if(i < 1) return;
      const n = String(v).slice(0, i).trim();
      let o = {}; try{ o = JSON.parse(String(v).slice(i + 1)) || {}; }catch(e){ return; }
      o.name = n; ctrContacts.set(normName(n), o);
    });
    try{ localStorage.setItem(('siteLogM.ctrContacts.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })()), JSON.stringify(Array.from(ctrContacts.values()))); }catch(e){}
  }
  try{ (JSON.parse(localStorage.getItem(('siteLogM.ctrContacts.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })())) || '[]') || []).forEach(o => { if(o && o.name) ctrContacts.set(normName(o.name), o); }); }catch(e){}
  function ctrContactOf(name){
    if(!name) return null;
    const keys = [];
    try{ const c = ctrCanon(canonicalName(name)); keys.push(normName(c)); const sp = splitParts(c); if(sp) keys.push(normName(sp.n)); }catch(e){}
    keys.push(normName(name));
    for(const k of keys){ if(k && ctrContacts.has(k)) return ctrContacts.get(k); }
    /* اگر نام روی کارت عوض شده و اطلاعات هنوز زیر املای قبلی است */
    try{ const mem = ctrBuild().members.get(normName(ctrCanon(name))) || []; for(const n of mem){ const k = normName(n); if(ctrContacts.has(k)) return ctrContacts.get(k); } }catch(e){}
    return null;
  }
  /* آوردن طرف‌ها از پروژهٔ دیگر — فقط با انتخاب صریح؛ هیچ نامی خودکار به پروژه نمی‌آید */
  window.ctdImport = async function(){
    let cur = 'p1'; try{ cur = localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){}
    const P = (window.pjAllList ? window.pjAllList() : []).filter(p => p && p.id && p.id !== cur);
    if(!P.length){ showDialog('ok', 'پروژهٔ دیگری نیست'); return; }
    const m = fxModal('ctdImpM', 'آوردن از پروژهٔ دیگر', 'پروژهٔ مبدأ را انتخاب کنید و فقط افراد و شرکت‌هایی را که در این پروژه هم کار می‌کنند تیک بزنید. اطلاعات تماسشان هم کپی می‌شود.', '<div class="fx-wait">…</div>', true);
    const B = m.querySelector('.fx-bd'); let src = P[0].id, rows = [], pick = new Set(), q = '';
    const load = async () => { B.innerHTML = '<div class="fx-wait">در حال دریافت…</div>'; rows = []; pick = new Set();
      let R = []; try{ R = await supaFetch('lists?select=value&kind=eq.' + encodeURIComponent(CTR_CONTACT_KIND) + '&limit=3000', {headers: {'x-pm-project': src}}) || []; }catch(e){}
      const have = new Set(Array.from(ctrContacts.keys())), seen = new Set();
      R.forEach(r => { const v = String(r.value || ''), i = v.indexOf('\u00a6'); if(i < 1) return; const n = v.slice(0, i).trim(), k = normName(n); if(!k || seen.has(k)) return; seen.add(k); let o = {}; try{ o = JSON.parse(v.slice(i + 1)) || {}; }catch(e){} rows.push({n, k, v, t: o.t || 'ctr', has: have.has(k)}); });
      rows.sort((a, b) => a.n.localeCompare(b.n, 'fa')); paint(); };
    const TY = {}; try{ CTR_TYPES.forEach(([k, lb]) => { TY[k] = lb; }); }catch(e){}
    const paint = () => { const L = rows.filter(r => !q || r.n.indexOf(q) !== -1);
      B.innerHTML = '<div class="ctdi-top"><label>از پروژه <select data-ctdisrc="1">' + P.map(p => '<option value="' + esc(p.id) + '"' + (p.id === src ? ' selected' : '') + '>' + esc(p.name || p.id) + '</option>').join('') + '</select></label>'
        + '<input type="search" data-ctdiq="1" placeholder="جست‌وجوی نام…" value="' + esc(q) + '">'
        + (function(){ const av = L.filter(r => !r.has), all = av.length && av.every(r => pick.has(r.k)); return av.length ? '<button type="button" class="mini" data-ctdiall="' + (all ? '0' : '1') + '">' + (all ? 'برداشتن همه' : 'انتخاب همه' + (q ? ' نتیجه‌ها' : '') + ' (' + toFa(av.length) + ')') + '</button>' : ''; })()
        + (pick.size ? '<button type="button" class="mini" data-ctdiall="0" data-ctdiclr="1">هیچ</button>' : '') + '</div>'
        + (L.length ? '<div class="pjw-impl">' + L.map(r => '<label' + (r.has ? ' class="has"' : '') + '><input type="checkbox" data-ctdik="' + esc(r.k) + '"' + (pick.has(r.k) ? ' checked' : '') + (r.has ? ' disabled' : '') + '>' + esc(r.n) + '<small>' + (r.has ? 'در این پروژه هست' : esc(TY[r.t] || 'پیمانکار')) + '</small></label>').join('') + '</div>' : '<div class="fx-wait">موردی نیست</div>')
        + '<div class="mod-f"><small>' + toFa(pick.size) + ' مورد انتخاب شده</small><button type="button" class="mini go" data-ctdigo="1"' + (pick.size ? '' : ' disabled') + '>آوردن به این پروژه</button></div>'; };
    B.onchange = e => { const s0 = e.target.closest('[data-ctdisrc]'); if(s0){ src = s0.value; load(); return; } const c = e.target.closest('[data-ctdik]'); if(c){ c.checked ? pick.add(c.dataset.ctdik) : pick.delete(c.dataset.ctdik); paint(); } };
    B.oninput = e => { const i = e.target.closest('[data-ctdiq]'); if(!i) return; q = i.value.trim(); const pos = i.selectionStart; paint(); const j = B.querySelector('[data-ctdiq]'); if(j){ j.focus(); try{ j.setSelectionRange(pos, pos); }catch(er){} } };
    B.onclick = async e => { const sa = e.target.closest('[data-ctdiall]'); if(sa){ const L = rows.filter(r => !r.has && (!q || r.n.indexOf(q) !== -1)); if(sa.dataset.ctdiclr) pick.clear(); else L.forEach(r => sa.dataset.ctdiall === '1' ? pick.add(r.k) : pick.delete(r.k)); paint(); return; }
      const g = e.target.closest('[data-ctdigo]'); if(!g) return; g.disabled = true;
      const body = rows.filter(r => pick.has(r.k)).map(r => ({kind: CTR_CONTACT_KIND, value: r.v}));
      try{ await listsPut(body, 'merge'); }catch(er){ g.disabled = false; showDialog('warn', 'ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); return; }
      body.forEach(x => { const i = x.value.indexOf('\u00a6'); const n = x.value.slice(0, i).trim(); let o = {}; try{ o = JSON.parse(x.value.slice(i + 1)) || {}; }catch(er){} o.name = n; ctrContacts.set(normName(n), o);
        try{ const dl = document.getElementById('contractorList'); if(dl && !Array.from(dl.options).some(op => op.value === n)){ const op = document.createElement('option'); op.value = n; dl.appendChild(op); } }catch(er){} });
      try{ localStorage.setItem(('siteLogM.ctrContacts.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })()), JSON.stringify(Array.from(ctrContacts.values()))); }catch(er){}
      try{ clearNetCache(); }catch(er){}
      m.remove(); try{ shrToast(toFa(body.length) + ' مورد به این پروژه آمد'); }catch(er){} try{ ctcRepaint(); }catch(er){} };
    load();
  };
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-ctdimp]')) window.ctdImport(); });
  async function ctrContactSave(name, o){
    try{ hrCardMemo.clear(); }catch(e){}
    let canon = name; try{ canon = ctrCanon(canonicalName(name)); }catch(e){}
    const clean = {};
    if(o.p && o.p.length) clean.p = o.p; if(o.e) clean.e = o.e; if(o.c) clean.c = o.c;
    if(o.w) clean.w = o.w; if(o.a) clean.a = o.a; if(o.n) clean.n = o.n;
    if(o.fn) clean.fn = o.fn; if(o.ln) clean.ln = o.ln; if(o.co) clean.co = o.co;
    if(o.r && o.r.length) clean.r = o.r;
    if(o.ro && o.t && o.t !== 'ctr') clean.ro = o.ro;
    if(o.t && o.t !== 'ctr') clean.t = o.t;
    if(o.ow && o.t !== 'own') clean.ow = 1;
    /* سهام: درصد، مقدار (تومان) و نوع سهم — برای مالک، سرمایه‌گذار و هر طرفی که «مالک هم هست» */
    { const sh = parseFloat(toEn(String(o.sh || '')).replace(/[^\d.]/g, '')); if(sh > 0) clean.sh = Math.min(100, Math.round(sh * 100) / 100); }
    { const sa = +toEn(String(o.sa || '')).replace(/[^\d]/g, ''); if(sa > 0) clean.sa = sa; }
    if(o.sn) clean.sn = o.sn;
    /* نمایندهٔ پیمانکار، جایگاه کارفرما (صاحب‌کار یا نیروی تیم) و «زیر نظرِ» مشاور */
    /* «سرپرست کارگاه» دیگر جدا نیست؛ از ردیف‌های نمایندگان خوانده می‌شود (o.r) */
    if(o.em && o.t === 'emp') clean.em = 1;
    if(o.un && o.t === 'cons') clean.un = o.un;
    { const o0 = ctrContactOf(canon); const ad = o.ad || (o0 && o0.ad); if(ad && Object.keys(o).length) clean.ad = ad; }
    /* نام قراردادی، دیسیپلین و تخصص‌ها */
    if(o.cn) clean.cn = o.cn; if(o.d) clean.d = o.d; if(o.s) clean.s = o.s; if(o.ct) clean.ct = o.ct;
    /* اطلاعات رسمی و بانکی (برای قرارداد و پرداخت صورت وضعیت) */
    if(o.nid) clean.nid = toEn(String(o.nid)).replace(/[^\d]/g, '').slice(0, 11); if(o.eco) clean.eco = toEn(String(o.eco)).replace(/[^\d]/g, '').slice(0, 14);
    if(o.iban){ const ib = toEn(String(o.iban)).toUpperCase().replace(/[^\dA-Z]/g, ''); clean.iban = /^IR/.test(ib) ? ib : 'IR' + ib; } if(o.bank) clean.bank = String(o.bank).trim().slice(0, 40); if(o.hol) clean.hol = String(o.hol).trim().slice(0, 80);
    if(Array.isArray(o.pf) && o.pf.length) clean.pf = o.pf.slice(0, 60);
    const old = ctrContactOf(canon);
    if(old && old.name){
      await recDel(CTR_CONTACT_KIND, old.name).catch(() => {});
      ctrContacts.delete(normName(old.name));
    }
    if(Object.keys(clean).length){
      await recPut(CTR_CONTACT_KIND, canon, clean, 'ignore');
      clean.name = canon; ctrContacts.set(normName(canon), clean);
    }
    try{ localStorage.setItem(('siteLogM.ctrContacts.v1.' + (function(){ try{ return localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){ return 'p1'; } })()), JSON.stringify(Array.from(ctrContacts.values()))); }catch(e){}
    clearNetCache();
    ctcRefreshDom(canon);
    try{ window.dispatchEvent(new CustomEvent('pm:parties', {detail: {name: canon}})); }catch(e){}
  }
  /* پس از ثبت فرد یا طرف: فهرست‌های پیشنهادی، شمارهٔ پرونده‌ها و صفحهٔ باز همان لحظه تازه می‌شوند */
  function pmLiveNames(names){ ['engineerList', 'contractorList', 'contractPartyList', 'ownerList'].forEach(id => { const dl = document.getElementById(id); if(!dl) return; const have = new Set(Array.from(dl.options).map(o => o.value));
      (names || []).forEach(n => { n = String(n || '').trim(); if(!n || have.has(n)) return; if(id === 'engineerList' && !(peopleRows || []).some(p => nameKey(p.name) === nameKey(n))) return; if(id !== 'engineerList' && (peopleRows || []).some(p => nameKey(p.name) === nameKey(n)) && !ctrContactOf(n)) return; const o = document.createElement('option'); o.value = n; dl.appendChild(o); have.add(n); }); }); }
  window.addEventListener('pm:people', e => { try{ pmLiveNames((peopleRows || []).map(p => p.name)); window.buildOwnerList && window.buildOwnerList(); window.refreshWhoChip && window.refreshWhoChip(); }catch(er){} try{ window.wsRefresh && window.wsRefresh(); }catch(er){} });
  window.addEventListener('pm:parties', e => { try{ pmLiveNames([e.detail && e.detail.name]); window.buildOwnerList && window.buildOwnerList(); }catch(er){} try{ typeof ctrInvalidate === 'function' && ctrInvalidate(); }catch(er){} try{ typeof ctcRepaint === 'function' && ctcRepaint(); }catch(er){} });
  function ctcRefreshDom(canon){
    document.querySelectorAll('[data-ctcmini]').forEach(b => { if(!canon || normName(ctrCanon(b.dataset.ctc)) === normName(canon)) b.outerHTML = ctcMiniHtml(b.dataset.ctc); });
    document.querySelectorAll('.ctc-bar[data-ctc]').forEach(b => { if(b.closest('.ctc-mini')) return; if(!canon || normName(ctrCanon(b.dataset.ctc)) === normName(canon)) b.outerHTML = ctcBarHtml(b.dataset.ctc); });
  }
  const telOf = v => toEn(String(v || '')).replace(/[^\d+]/g, '');
  const waOf = v => { let t = telOf(v).replace(/^\+/, ''); if(/^0\d{10}$/.test(t)) t = '98' + t.slice(1); else if(/^9\d{9}$/.test(t)) t = '98' + t; return t; };
  const CTC_I = {
    tel:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/></svg>',
    sms:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>',
    wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2A9.8 9.8 0 003.6 17l-1.4 4.8 4.9-1.3A9.8 9.8 0 1012 2.2zm0 17.8a8 8 0 01-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1112 20zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 01-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 00-.7.3 2.8 2.8 0 00-.9 2.1 4.9 4.9 0 001 2.6 11.2 11.2 0 004.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.2.2-.6.2-1 .1-1.2l-.5-.4z"/></svg>',
    mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>',
    edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10-4-4L4 16v4z"/></svg>',
    user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c1-3.6 3.8-5.4 7-5.4s6 1.8 7 5.4"/></svg>',
    tg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/><path d="M9 13l8-6"/></svg>',
    copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0014.5 4h-9A1.5 1.5 0 004 5.5v9A1.5 1.5 0 005.5 16H8"/></svg>',
    share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>',
    link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/></svg>',
    chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>'
  };
  /* افراد قابل تماس هر پیمانکار: مدیریت (شمارهٔ اصلی) و نمایندگان با سمتشان.
     کارشناس‌ها فقط نمایندگان را می‌بینند؛ کسی که «تماس با مدیریت» دارد بین
     همه انتخاب می‌کند. اگر نماینده‌ای ثبت نشده، همان شمارهٔ اصلی می‌آید. */
  const CTC_ROLES = ['سرپرست کارگاه', 'نمایندهٔ پیمانکار', 'مدیرعامل', 'مدیر مالی', 'نمایندهٔ کارفرما', 'شریک / سهام‌دار', 'عضو هیئت‌مدیره', 'امور قراردادی', 'اجرایی', 'فنی', 'مالی', 'ایمنی', 'تدارکات'];
  /* نمایندگان پرونده: «سرپرست کارگاه» قدیمی (sv) هم یکی از همین ردیف‌هاست */
  function ctrRepsOf(c){
    const L = (c && Array.isArray(c.r) ? c.r : []).filter(x => x && (x.n || x.p));
    const sv = c && c.sv;
    if(sv && (sv.n || sv.p) && !L.some(x => (sv.p && telOf(x.p || '') === telOf(sv.p)) || (sv.n && nameKey(x.n || '') === nameKey(sv.n))))
      return [{r: 'سرپرست کارگاه', n: sv.n || sv.u || '', p: sv.p || ''}].concat(L);
    return L;
  }
  window.ctrRepsOf = ctrRepsOf;
  function ctcPeople(c){
    if(!c) return [];
    /* هر شماره با نام صاحبش. نمایندگان با نام و سمت؛ تلفن‌های پرونده: اولی به نام «مدیر»
       فقط وقتی نام مدیر ثبت شده، وگرنه «تلفن پرونده». شماره‌های دیگر هم جدا می‌آیند. */
    const reps = ctrRepsOf(c).filter(x => x.p).map(x => ({n: x.n || '', role: x.r || 'نماینده', p: x.p, rep: true}));
    const P = (c.p || []).filter(Boolean);
    const mg = P.map((ph, i) => ({n: i === 0 ? (c.c || '') : '', role: i === 0 ? (c.c ? 'مدیر' : 'تلفن پرونده') : 'تلفن دیگر', p: ph, w: i === 0 ? (c.w || '') : '', mg: true}));
    const seen = new Set(), out = [];
    (reps.length && !can('ctr.callmgmt') ? reps : mg.concat(reps)).forEach(x => { const k = telOf(x.p); if(seen.has(k)) return; seen.add(k); out.push(x); });
    return out;
  }
  /* دکمهٔ تماس: یک نفر ← مستقیم؛ چند نفر ← برگهٔ انتخاب «به چه کسی زنگ بزنم» */
  function ctcCallBtn(name, cls, inner, c0){
    const L = ctcPeople(c0 || ctrContactOf(name));
    if(!L.length) return '';
    return '<button type="button" class="' + cls + '" data-ctcall="' + esc(name) + '" title="تماس">' + inner + '</button>';
  }
  /* ====== کارت تماس (یک برگهٔ یکسان برای پیمانکار، مشاور و کارفرما) ======
     بالا: نام، نوع و نام قراردادی؛ چهار دکمهٔ گرد برای تماس سریع با شخص اول؛
     زیرش همهٔ افراد با سمت و شماره (هر کدام تماس، پیامک، واتساپ)؛ بعد ایمیل،
     نشانی و یادداشت؛ پایین «ویرایش» برای کسی که اجازه دارد. */
  function ctcCallOpen(name){
    const c = ctrContactOf(name) || {}, L = ctcPeople(c), ed = can('ctr.contact');
    const cn = ctrCanon(name);
    let m = document.getElementById('ctcCallSheet');
    if(!m){
      m = document.createElement('div'); m.id = 'ctcCallSheet'; m.className = 'modal-bg ccl-bg ccs-bg';
      m.innerHTML = '<div class="modal ccs" role="dialog" aria-modal="true" aria-label="تماس"></div>';
      document.body.appendChild(m);
      m.addEventListener('click', e => {
        if(e.target === m || e.target.closest('[data-cclx]')){ m.hidden = true; return; }
        const cp = e.target.closest('[data-ccscopy]');
        if(cp){ e.preventDefault(); try{ navigator.clipboard.writeText(cp.dataset.ccscopy); cp.classList.add('done'); setTimeout(() => cp.classList.remove('done'), 1200); }catch(err){} return; }
        if(e.target.closest('[data-ctcedit]')){ m.hidden = true; return; }
        if(e.target.closest('a')) setTimeout(() => { m.hidden = true; }, 400);
      });
    }
    const role = (function(){ try{ return ctrRoleLabel(name) || ''; }catch(e){ return ''; } })();
    const P0 = L[0];
    const big = (cls, href, ic, t, attr) => href ? '<a class="ccs-q ' + cls + '" href="' + esc(href) + '"' + (attr || '') + '><i>' + ic + '</i><span>' + t + '</span></a>'
      : '<span class="ccs-q ' + cls + ' off"><i>' + ic + '</i><span>' + t + '</span></span>';
    const quick = '<div class="ccs-qs">'
      + big('tel', P0 ? 'tel:' + telOf(P0.p) : '', CTC_I.tel, 'تماس')
      + big('sms', P0 ? 'sms:' + telOf(P0.p) : '', CTC_I.sms, 'پیامک')
      + big('wa', P0 ? 'https://wa.me/' + waOf(P0.w || P0.p) : '', CTC_I.wa, 'واتساپ', ' target="_blank" rel="noopener"')
      + big('mail', c.e ? 'mailto:' + c.e : '', CTC_I.mail, 'ایمیل')
      + '</div>';
    const ppl = L.length ? '<div class="ccs-sec"><u>افراد و شماره‌ها</u>' + L.map((x, i) => '<div class="ccs-p' + (i === 0 ? ' first' : '') + '">'
        + '<span class="ccs-pa">' + (x.n ? esc(initialsOf(x.n)) : CTC_I.user) + '</span>'
        + '<span class="ccs-pm"><b>' + esc(x.n || cn) + '</b><small><em>' + esc(x.role) + '</em><bdi dir="ltr">' + esc(toFa(x.p)) + '</bdi></small></span>'
        + '<span class="ccs-pb">'
        +   '<a class="ccs-b wa" href="https://wa.me/' + esc(waOf(x.w || x.p)) + '" target="_blank" rel="noopener" title="واتساپ" aria-label="واتساپ">' + CTC_I.wa + '</a>'
        +   '<a class="ccs-b" href="sms:' + esc(telOf(x.p)) + '" title="پیامک" aria-label="پیامک">' + CTC_I.sms + '</a>'
        +   '<a class="ccs-b tel" href="tel:' + esc(telOf(x.p)) + '" title="تماس" aria-label="تماس با ' + esc(x.n || x.role) + '">' + CTC_I.tel + '</a>'
        + '</span></div>').join('') + '</div>'
      : '<div class="ccs-empty">' + CTC_I.user + '<b>شماره‌ای ثبت نشده</b>' + (ed ? '<small>با «ویرایش» تلفن و ایمیل را اضافه کنید.</small>' : '') + '</div>';
    const info = [];
    if(c.e) info.push(['ایمیل', '<bdi dir="ltr">' + esc(c.e) + '</bdi>', c.e, CTC_I.mail]);
    if(c.a) info.push(['نشانی', esc(c.a), c.a, CTC_I.link]);
    if(c.d || c.s) info.push(['دیسیپلین و تخصص', esc([c.d, c.s].filter(Boolean).join(' · ')), '', CTC_I.user]);
    if(c.n) info.push(['یادداشت', esc(c.n), '', CTC_I.chat]);
    const infoH = info.length ? '<div class="ccs-sec"><u>اطلاعات</u>' + info.map(([l, v, cp, ic]) => '<div class="ccs-i"><span class="ccs-ii">' + ic + '</span><span class="ccs-it"><small>' + l + '</small><b>' + v + '</b></span>'
        + (cp ? '<button type="button" class="ccs-cp" data-ccscopy="' + esc(cp) + '" title="کپی" aria-label="کپی">' + CTC_I.copy + '</button>' : '') + '</div>').join('') + '</div>' : '';
    m.querySelector('.ccs').innerHTML = '<div class="ccs-grab" aria-hidden="true"></div>'
      + '<div class="ccs-h"><span class="ccs-av">' + esc(initialsOf(cn)) + '</span>'
      +   '<span class="ccs-ht"><b>' + esc(cn) + '</b><small>' + esc([role, c.cn && normName(c.cn) !== normName(cn) ? 'قرارداد: ' + c.cn : ''].filter(Boolean).join(' · ')) + '</small></span>'
      +   '<button type="button" class="ccl-x" data-cclx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>'
      + quick + '<div class="ccs-body">' + ppl + infoH + '</div>'
      + (ed ? '<div class="ccs-f"><button type="button" class="ccs-ed" data-ctcedit="' + esc(name) + '">' + CTC_I.edit + '<span>ویرایش اطلاعات تماس</span></button></div>' : '');
    m.hidden = false;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ctcall]');
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    ctcCallOpen(b.dataset.ctcall);
  }, true);
  /* روی کارت پیمانکار فقط یک دکمهٔ کوچک با نام کوتاه؛ با زدنش اطلاعات
     کامل تماس باز می‌شود تا کارت شلوغ نشود. */
  function ctcMiniHtml(name){
    const c = ctrContactOf(name);
    const ed = can('ctr.contact');
    if(!c && !ed) return '';
    return '<span class="ctc-mini' + (c ? '' : ' none') + '" data-ctc="' + esc(name) + '" data-ctcmini="1">'
      + (c ? '<button type="button" class="ctc-mb" data-ctcall="' + esc(name) + '" title="اطلاعات تماس">' + CTC_I.tel + '<span>تماس</span></button>'
           : '<button type="button" class="ctc-mb add" data-ctcedit="' + esc(name) + '" title="افزودن اطلاعات تماس">' + CTC_I.tel + '<span>+ تماس</span></button>')
      + '</span>';
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-ctctog]');
    document.querySelectorAll('.ctc-mini.open').forEach(m => { if(!t || m !== t.parentElement){ m.classList.remove('open'); const b = m.querySelector('[data-ctctog]'); if(b) b.setAttribute('aria-expanded', 'false'); } });
    if(!t) return;
    e.preventDefault(); e.stopPropagation();
    const m = t.parentElement, on = m.classList.toggle('open');
    t.setAttribute('aria-expanded', on ? 'true' : 'false');
  }, true);
  /* نوار تماس کامل (داخل دفترچه و پنجرهٔ کوچک کارت) */
  function ctcBarHtml(name){
    const c = ctrContactOf(name);
    const ed = can('ctr.contact');
    const PL = ctcPeople(c), seeMg = PL.some(x => x.mg);
    const ph = PL[0] && PL[0].p;
    const wa = PL[0] && (PL[0].w || ph);
    if(!c) return '<div class="ctc-bar none" data-ctc="' + esc(name) + '"><span class="ctc-who">' + CTC_I.user + '<span>اطلاعات تماس ثبت نشده</span></span>'
      + (ed ? '<button type="button" class="ctc-b add" data-ctcedit="' + esc(name) + '">+ افزودن تلفن و ایمیل</button>' : '') + '</div>';
    return '<div class="ctc-bar" data-ctc="' + esc(name) + '">'
      + '<span class="ctc-who">' + CTC_I.user + '<span><b>' + esc((seeMg && c.c) || c.name || name) + '</b>'
      +   (ph ? '<small dir="ltr">' + esc(toFa(ph)) + '</small>' : '')
      +   (PL.length > 1 ? '<small class="ctc-meta">' + esc(PL.map(x => (x.n || x.role)).join('، ')) + '</small>' : '')
      +   (c.e ? '<small class="ctc-em" dir="ltr">' + esc(c.e) + '</small>' : '')
      +   ((c.cn || c.d || c.s || c.a) ? '<small class="ctc-meta">' + esc([c.cn ? 'قرارداد: ' + c.cn : '', c.d || '', c.s || '', c.a || ''].filter(Boolean).join(' · ')) + '</small>' : '')
      + '</span></span>'
      + '<span class="ctc-acts">'
      +   (ph ? ctcCallBtn(name, 'ctc-b tel', CTC_I.tel + '<span>' + (PL.length > 1 ? 'تماس با…' : 'تماس') + '</span>', c)
             + (PL.length === 1 ? '<a class="ctc-b sms" href="sms:' + esc(telOf(ph)) + '" title="پیامک">' + CTC_I.sms + '<span>پیامک</span></a>' : '') : '')
      +   (wa ? '<a class="ctc-b wa" href="https://wa.me/' + esc(waOf(wa)) + '" target="_blank" rel="noopener" title="واتساپ">' + CTC_I.wa + '<span>واتساپ</span></a>' : '')
      +   (c.e ? '<a class="ctc-b mail" href="mailto:' + esc(c.e) + '" title="ایمیل">' + CTC_I.mail + '<span>ایمیل</span></a>' : '')
      +   (ed ? '<button type="button" class="ctc-b ic" data-ctcedit="' + esc(name) + '" title="ویرایش اطلاعات تماس">' + CTC_I.edit + '</button>' : '')
      + '</span></div>';
  }
  /* ویرایشگر اطلاعات تماس (پنجرهٔ کوچک) */
  /* ====== نام و تطبیق در فرم پیمانکار ======
     یک‌جا: نامی که روی کارت می‌آید، املاهای یکی‌شده با منبع هر کدام،
     پیشنهادهای تطبیق (نام‌های شبیه) با دکمهٔ «همین است / نه»، و جست‌وجوی
     هر نامی برای افزودن. هر تصمیم بی‌درنگ ثبت و همین بخش تازه می‌شود. */
  /* سرعت: فهرست همهٔ نام‌ها (گزارش‌ها، اسناد، فهرست‌ها) برای ۳۰ ثانیه نگه داشته می‌شود */
  let ctmAllC = null;
  function ctmAllNames(){
    if(ctmAllC && Date.now() - ctmAllC.t < 30000) return ctmAllC.m;
    const m = ctmAllNames0(); ctmAllC = {t: Date.now(), m}; return m;
  }
  function ctmAllNames0(){
    const m = new Map();
    const add = (n, src) => { n = String(n || '').trim(); const k = normName(n); if(!k) return; const o = m.get(k) || {name: n, k, rep: 0, doc: 0}; if(src === 'rep') o.rep++; if(src === 'doc') o.doc++; m.set(k, o); };
    try{ kxStats().forEach(x => { add(x.name); const o = m.get(normName(x.name)); if(o){ o.rep += x.n || 0; o.doc += x.docs || 0; } }); }catch(e){}
    ['contractorList', 'contractPartyList'].forEach(id => { const dl = document.getElementById(id); if(dl) Array.from(dl.options).forEach(o => add(o.value)); });
    try{ const byK = new Map(); ctrDocRows().forEach(x => { const v = pick(x.row, x.kind === 'contract' ? AD.cParty : AD.sParty); const k0 = normName(v); if(k0 && !byK.has(k0)) byK.set(k0, v); });
      ctrDocNames().forEach((n, k) => { const v = byK.get(k); if(v) add(v, 'doc'); }); }catch(e){}
    return m;
  }
  const ctmSrcHtml = o => (o && o.doc ? '<i class="ctm-s d">قرارداد/صورت وضعیت</i>' : '') + (o && o.rep ? '<i class="ctm-s r">گزارش' + (o.rep > 1 ? ' ' + toFa(o.rep) : '') + '</i>' : '');
  function ctmHtml(name){
    const canon = ctrCanon(name), names = ctrNamesOf(name), all = ctmAllNames();
    const ed = can('ctr.contact');
    const memK = new Set(names.map(normName));
    /* پیشنهاد تطبیق: نام‌های شبیه که هنوز تصمیمی برایشان گرفته نشده */
    const sug = [];
    const staff = new Set(); try{ listNames().forEach(n => staff.add(normName(n))); }catch(e){}
    all.forEach(o => {
      if(memK.has(o.k) || staff.has(o.k)) return;
      if(o.doc && !o.rep) return;     // نام‌هایی که فقط در اسناد آمده، در بخش «قراردادها» پیشنهاد می‌شوند
      try{ if(normName(ctrCanon(o.name)) === normName(canon)) return; }catch(e){}
      try{ if(typeof linkState === 'function' && names.some(n => linkState(n, o.name) === false)) return; }catch(e){}
      let sim = 0; names.forEach(n => { try{ sim = Math.max(sim, nameSim(n, o.name)); }catch(e){} });
      if(sim >= 0.72) sug.push({o, sim});
    });
    sug.sort((x, y) => y.sim - x.sim);
    /* همان الگوی «تطبیق و اصلاح داده‌ها»، فقط برای همین طرف */
    return '<div class="ctm" data-ctm="' + esc(canon) + '">'
      + '<div class="ctm-h"><b>املاها و تطبیق نام</b><small>همان الگوی «تطبیق و اصلاح داده‌ها»، فقط برای همین طرف</small></div>'
      + (ed ? '<section class="gm-s ctm-s"><div class="gm-sh"><b>منتظر تصمیم</b><em class="' + (sug.length ? 'due' : 'ok') + '">' + (sug.length ? toFa(Math.min(6, sug.length)) : '✓') + '</em><small>' + (sug.length ? 'این نام‌ها شبیه همین طرف‌اند؛ اگر همان است یکی کنید، وگرنه «جدا هستند».' : 'نام شبیهِ تصمیم‌نگرفته‌ای نیست.') + '</small></div>'
          + (sug.length ? '<div class="gm-ps">' + sug.slice(0, 6).map(x => '<div class="gm-p gm-q ctm-sr"><span class="gm-qn"><b>' + esc(x.o.name) + '</b><small>' + toFa(Math.round(x.sim * 100)) + '٪ شبیه' + ctmSrcHtml(x.o) + '</small></span>'
              + '<button type="button" class="gm-k ok ctm-y" data-ctmlink="' + esc(x.o.name) + '"><b>همین است</b><small>یکی با «' + esc(canon) + '»</small><u>یکی کن</u></button>'
              + '<span class="gm-pa"><button type="button" class="gm-no ctm-n" data-ctmno="' + esc(x.o.name) + '">جدا هستند</button></span></div>').join('') + '</div>' : '') + '</section>' : '')
      + '<section class="gm-s ctm-s"><div class="gm-sh"><b>املاهای این پرونده</b><em>' + toFa(names.length) + '</em><small>یکی «روی کارت» است؛ بقیه به همین طرف وصل‌اند. املای اشتباه را حذف کنید (رکوردهایش به نام روی کارت می‌رود).</small></div>'
      + '<div class="gm-list">' + names.map(n => { const on = normName(n) === normName(canon), o = all.get(normName(n));
          return '<div class="gm-r ctm-r' + (on ? ' on' : '') + '"><div class="gm-rh"><span class="gm-rn"><b>' + esc(n) + '</b><small>' + ctmSrcHtml(o) + '</small></span>'
            + (on ? '<i class="gm-st">روی کارت</i>' : (ed ? '<button type="button" class="gm-go" data-ctgprim="' + esc(n) + '">روی کارت</button><button type="button" class="gm-go" data-ctmunlink="' + esc(n) + '">جدا کن</button><button type="button" class="gm-go dng" data-ctmdel="' + esc(n) + '">حذف املا</button>' : ''))
            + '</div></div>'; }).join('') + '</div>'
      + (ed ? '<div class="ctm-add"><label class="gm-qx ctm-q">' + CTC_I.user + '<input type="search" class="ctm-in" placeholder="افزودن املای دیگر: بنویسید یا از نام‌های موجود انتخاب کنید…" autocomplete="off"></label><div class="ctm-res"></div></div>' : '')
      + '</section></div>';
  }
  /* نام قراردادی: از نام‌هایی که در قرارداد و صورت وضعیت همین پیمانکار آمده؛
     با یک دکمه همان نام روی کارت و گزارش پیمانکار هم می‌نشیند */
  function ctcnHtml(name, c, D, cur){
    c = c || {}; D = D || ctrDocsCalc(name, ctrTagsOf(c.ct));
    const canon = ctrCanon(name), ed = can('ctr.contact');
    const ps = Array.from(D.parties.values()).sort((a, b) => (b.nc * 3 + b.ns) - (a.nc * 3 + a.ns));
    /* نام قراردادی فقط با انتخاب خود کاربر */
    if(cur == null) cur = c.cn || '';
    if(cur && !ps.some(o => ctrExK(o.p) === ctrExK(cur))) ps.unshift({p: cur, nc: 0, ns: 0});
    const cnt = o => [o.nc ? toFa(o.nc) + ' قرارداد' : '', o.ns ? toFa(o.ns) + ' صورت وضعیت' : ''].filter(Boolean).join(' · ') || 'در اسناد این پیمانکار نیامده';
    return '<div class="ctcn" data-ctcnbox="1"><div class="ctx-sh"><b>نام قراردادی</b><small>نامی که در قرارداد و صورت وضعیت آمده؛ می‌تواند همان نامِ روی کارت هم باشد</small></div>'
      + '<input type="hidden" data-ctk="cn" value="' + esc(cur) + '">'
      + '<div class="ctcn-l">' + (ps.length ? ps.map(o => { const on = ctrExK(o.p) === ctrExK(cur), oc = ctrExK(o.p) === ctrExK(canon);
          return '<div class="ctcn-r' + (on ? ' on' : '') + '"><button type="button" class="ctm-pick" data-ctcn="' + esc(o.p) + '"><i class="ctm-rd"></i><span><b>' + esc(o.p) + '</b><small>' + cnt(o) + (oc ? '<i class="ctm-s on">روی کارت</i>' : '') + '</small></span></button>'
            + (on && !oc && ed ? '<button type="button" class="ctcn-card" data-ctcncard="' + esc(o.p) + '" title="همین نام روی کارت و گزارش پیمانکار نوشته شود">نمایش روی کارت</button>' : '') + '</div>'; }).join('')
          : '<div class="ctm-none">هنوز قرارداد یا صورت وضعیتی به این نام پیدا نشده</div>') + '</div>'
      + (cur && ed ? '<button type="button" class="ctcn-more" data-ctcn="">برداشتن نام قراردادی</button>' : '')
      + '<button type="button" class="ctcn-more" data-ctcnmore="1">نام دیگری از قراردادها و صورت وضعیت‌ها…</button>'
      + '<div class="ctcn-pick" hidden><label class="ctm-q">' + CTC_I.user + '<input type="search" class="ctcn-q" placeholder="جست‌وجو در نام‌های قرارداد و صورت وضعیت…" autocomplete="off"></label><div class="ctcn-res"></div></div></div>';
  }
  /* همهٔ نام‌های طرف قرارداد در اسناد دفتر فنی، با شمار هر کدام */
  function ctrDocParties(){
    const m = new Map();
    ctrAllContracts().concat(ctrAllStatements()).forEach(d => ctrPartySplit(d.p).forEach(p1 => { const k = ctrExK(p1); let o = m.get(k); if(!o){ o = {p: p1, nc: 0, ns: 0}; m.set(k, o); } if(d.k === 'c') o.nc++; else o.ns++; }));
    return m;
  }
  function ctmRepaint(canon){
    document.querySelectorAll('.ctm').forEach(b => { if(normName(ctrCanon(b.dataset.ctm)) === normName(ctrCanon(canon))) b.outerHTML = ctmHtml(canon); });
    try{ ctrInvalidate(); }catch(e){}
  }
  document.addEventListener('input', e => {
    const i = e.target;
    if(i && i.classList && i.classList.contains('ctm-in')){
      const box = i.closest('.ctm'), res = box.querySelector('.ctm-res'), q = toEn(String(i.value || '').trim().toLowerCase());
      if(!q){ res.innerHTML = ''; return; }
      const mem = new Set(ctrNamesOf(box.dataset.ctm).map(normName));
      const hits = Array.from(ctmAllNames().values()).filter(o => !mem.has(o.k) && toEn(o.name.toLowerCase()).indexOf(q) !== -1).slice(0, 8);
      /* نامی که هنوز جایی نیامده هم به‌عنوان نام دیگرِ همین پیمانکار اضافه می‌شود */
      const raw = String(i.value || '').trim(), exact = hits.some(o => normName(o.name) === normName(raw)) || mem.has(normName(raw));
      res.innerHTML = (raw.length >= 2 && !exact ? '<button type="button" class="ctm-hit add" data-ctmlink="' + esc(raw) + '"><b>«' + esc(raw) + '»</b><small>نام تازه</small><em>+ افزودن به نام‌های این پیمانکار</em></button>' : '')
        + hits.map(o => '<button type="button" class="ctm-hit" data-ctmlink="' + esc(o.name) + '"><b>' + esc(o.name) + '</b><small>' + ctmSrcHtml(o) + (normName(ctrCanon(o.name)) !== o.k ? '<i class="ctm-s">زیر «' + esc(ctrCanon(o.name)) + '»</i>' : '') + '</small><em>+ یکی کن</em></button>').join('');
      return;
    }
    if(i && i.classList && i.classList.contains('ctcn-q')){
      const box = i.closest('.ctcn'), res = box.querySelector('.ctcn-res'), q = toEn(String(i.value || '').trim().toLowerCase());
      const ed = box.closest('.ctc-ed'), names = ed ? ctrNamesOf(ed.dataset.ctced) : [];
      const docs = Array.from(ctrDocParties().values()).filter(o => !q || toEn(o.p.toLowerCase()).indexOf(q) !== -1);
      docs.forEach(o => { o.sim = 0; names.forEach(n => { try{ o.sim = Math.max(o.sim, nameSim(n, o.p)); }catch(e){} }); });
      docs.sort((a, b) => b.sim - a.sim || (b.nc + b.ns) - (a.nc + a.ns));
      res.innerHTML = docs.slice(0, 10).map(o => '<button type="button" class="ctm-hit" data-ctcn="' + esc(o.p) + '"><b>' + esc(o.p) + '</b><small>' + [o.nc ? toFa(o.nc) + ' قرارداد' : '', o.ns ? toFa(o.ns) + ' صورت وضعیت' : ''].filter(Boolean).join(' · ') + '</small><em>انتخاب</em></button>').join('') || '<div class="ctm-none">نامی پیدا نشد</div>';
    }
  });
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    const cn = t.closest('[data-ctcn]');
    if(cn){
      e.stopPropagation();
      const box = cn.closest('.ctcn'), ed = cn.closest('.ctc-ed');
      box.querySelector('[data-ctk="cn"]').value = cn.dataset.ctcn;
      if(ed) ctxRefresh(ed, null, ['cn']);
      return;
    }
    const cc = t.closest('[data-ctcncard]');
    if(cc){ e.stopPropagation(); cc.disabled = true; await ctxMakeCardName(cc.closest('.ctc-ed'), cc.dataset.ctcncard); return; }
    if(t.closest('[data-ctcnmore]')){ const box = t.closest('.ctcn'), pk = box.querySelector('.ctcn-pick'); pk.hidden = !pk.hidden; if(!pk.hidden){ const q = pk.querySelector('.ctcn-q'); q.dispatchEvent(new Event('input', {bubbles:true})); q.focus(); } return; }
    const cdl = t.closest('[data-ctmdel]');
    if(cdl){ e.stopPropagation(); if(!can('ctr.contact')) return; const box = cdl.closest('.ctm'), canon = ctrCanon(box.dataset.ctm), n = cdl.dataset.ctmdel; cdl.disabled = true;
      try{ let used = 0; try{ used = await renameCount(n, ''); }catch(er){}
        if(used){ if(!(await kxMerge(n, canon))){ cdl.disabled = false; return; } }
        else{ if(!(await askConfirm('حذف املای اشتباه', '«' + n + '» در هیچ گزارشی نیامده؛ از پرونده، پیوندها و فهرست‌ها برداشته شود؟', 'حذف'))){ cdl.disabled = false; return; } try{ await kxUnlink(n); }catch(er){} }
        await ctrDropName(n); clearNetCache(); try{ ctrInvalidate(); }catch(er){} try{ shrToast('«' + n + '» حذف شد'); }catch(er){}
        const ed = box.closest('.ctc-ed'); if(ed) ctxRefresh(ed); else ctmRepaint(canon); }
      catch(err){ cdl.disabled = false; showDialog('err', 'انجام نشد', friendlyErr(err)); } return; }
    const lk = t.closest('[data-ctmlink], [data-ctmno], [data-ctmunlink]');
    if(!lk) return;
    e.stopPropagation();
    if(!can('ctr.contact')) return;
    const box = lk.closest('.ctm'), canon = box.dataset.ctm;
    lk.disabled = true;
    try{
      if(lk.dataset.ctmlink) await kxLink(canon, lk.dataset.ctmlink, true);
      else if(lk.dataset.ctmno) await kxLink(canon, lk.dataset.ctmno, false);
      else if(lk.dataset.ctmunlink){
        if(!(await askConfirm('جدا کردن نام', '«' + lk.dataset.ctmunlink + '» از این پیمانکار جدا شود و پروندهٔ خودش را داشته باشد؟', 'جدا کن'))){ lk.disabled = false; return; }
        await kxUnlink(lk.dataset.ctmunlink);
      }
      clearNetCache(); try{ ctrInvalidate(); }catch(e2){}
      const ed = box.closest('.ctc-ed'); if(ed) ctxRefresh(ed); else ctmRepaint(canon);
    }catch(err){ lk.disabled = false; showDialog('err','ثبت نشد', friendlyErr(err)); }
  }, true);
  const CTX_I = {
    doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    tool:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>',
    open:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h4"/></svg>',
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg>'
  };
  const ctxSubTxt = D => (D && (D.tot.nc || D.tot.ns)) ? [D.tot.nc ? toFa(D.tot.nc) + ' قرارداد' : '', D.tot.ns ? toFa(D.tot.ns) + ' صورت وضعیت' : ''].filter(Boolean).join(' · ') : 'مشخصات، قراردادها و اطلاعات تماس';
  /* ====== سهام و مالکیت ======
     برای مالک و سرمایه‌گذار (و هر طرفی که «مالک هم هست»): درصد سهم، مقدار آورده به تومان و نوع سهم.
     همین عددها در کارت طرف، کارت واحد، «اطلاعات پروژه» و کارت پروژهٔ خانه دیده می‌شوند. */
  const SH_TYPES = ['سهم‌الشرکه', 'آوردهٔ نقدی', 'آوردهٔ زمین', 'مشارکت در ساخت', 'پیش‌خرید واحد', 'سهام ممتاز'];
  function shHolders(){
    const out = [], seen = new Set();
    try{ ctrContacts.forEach(o => { if(!o || !o.name) return; const own = o.t === 'own' || o.ow; if(!own && !o.sh && !o.sa) return; const k = normName(o.name); if(seen.has(k)) return; seen.add(k);
      let u = []; try{ u = window.unitsOfOwner ? window.unitsOfOwner(o.name) : []; }catch(e){}
      out.push({n: o.name, t: o.t || 'ctr', ro: o.ro || '', sh: +o.sh || 0, sa: +o.sa || 0, sn: o.sn || '', u}); }); }catch(e){}
    /* نام‌هایی که در «اطلاعات پروژه» مالک / سرمایه‌گذار آمده‌اند، حتی بدون پرونده */
    try{ const p = window.pjCur ? window.pjCur() : null; String((p && p.investor) || '').split(/[،,\n]+/).map(x => x.trim()).filter(Boolean).forEach(n => {
      const k = normName(n); if(!k || seen.has(k)) return; seen.add(k); out.push({n, t: 'own', ro: 'سرمایه‌گذار', sh: 0, sa: 0, sn: '', u: []}); }); }catch(e){}
    return out.sort((a, b) => b.sh - a.sh || b.sa - a.sa || a.n.localeCompare(b.n, 'fa'));
  }
  window.shHolders = shHolders;
  const SH_C = ['#2f6f9f', '#7a5bc4', '#c07a24', '#2f8a5f', '#c2416b', '#1f9a8e', '#8a6a4a', '#5b6be0'];
  /* تابلوی سهام: نوار سهم هر نفر و فهرست با درصد، مقدار و واحدها */
  function shBoardHtml(ed){
    const H = shHolders(); if(!H.length) return '<p class="pj-hint">هنوز مالک یا سرمایه‌گذاری ثبت نشده. در «پرونده‌ها» نوع طرف را «مالک / سرمایه‌گذار» بگذارید و درصد یا مقدار سهمش را بنویسید.</p>';
    const tot = H.reduce((t, x) => t + x.sh, 0), tsa = H.reduce((t, x) => t + x.sa, 0);
    return '<div class="sh-b">' + (tot ? '<div class="sh-bar">' + H.filter(x => x.sh).map((x, i) => '<i style="width:' + Math.min(100, x.sh) + '%;background:' + SH_C[i % SH_C.length] + '" title="' + esc(x.n + ' — ' + toFa(x.sh) + '٪') + '"></i>').join('') + '</div>' : '')
      + '<div class="sh-bh"><span>' + toFa(H.length) + ' نفر</span>' + (tot ? '<span>جمع سهام ثبت‌شده <b' + (Math.abs(tot - 100) > .01 ? ' class="w"' : '') + '>' + toFa(Math.round(tot * 100) / 100) + '٪</b></span>' : '') + (tsa ? '<span>جمع آورده <b>' + esc(shTmn(tsa)) + '</b></span>' : '') + '</div>'
      + '<div class="sh-l">' + H.map((x, i) => '<button type="button" class="sh-r" ' + (ed && can('ctr.contact') ? 'data-ctcedit="' + esc(x.n) + '"' : 'data-ctpname="' + esc(x.n) + '"') + '><i style="background:' + (x.sh ? SH_C[H.filter(y => y.sh).indexOf(x) % SH_C.length] : 'var(--line)') + '"></i>' + avatarHtml(x.n, 'sm', true).replace(' data-person=', ' data-np=')
        + '<span class="sh-rt"><b>' + esc(x.n) + '</b><small>' + esc([x.ro || (x.t === 'own' ? 'مالک' : ctrTypeLabel(x.t)), x.sn, x.u.length ? toFa(x.u.length) + ' واحد' : ''].filter(Boolean).join(' · ')) + '</small></span>'
        + '<span class="sh-rv">' + (x.sh ? '<b>' + toFa(x.sh) + '٪</b>' : '') + (x.sa ? '<small>' + esc(shTmn(x.sa)) + '</small>' : '') + '</span></button>').join('') + '</div></div>';
  }
  window.shBoardHtml = shBoardHtml;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ctpname]'); if(!b) return; e.preventDefault(); openContractorProfile(b.dataset.ctpname); });
  const shTmn = v => { v = +v || 0; if(v >= 1e9) return toFa(+(v / 1e9).toFixed(2)) + ' میلیارد تومان'; if(v >= 1e6) return toFa(+(v / 1e6).toFixed(1)) + ' میلیون تومان'; return toFa(v.toLocaleString('en-US')) + ' تومان'; };
  function ctShareEdHtml(name, c){
    const H = shHolders().filter(x => normName(x.n) !== normName(name)), other = H.reduce((t, x) => t + x.sh, 0);
    if(!document.getElementById('shTypeList')){ const dl = document.createElement('datalist'); dl.id = 'shTypeList'; dl.innerHTML = SH_TYPES.map(v => '<option value="' + esc(v) + '">').join(''); document.body.appendChild(dl); }
    let U = []; try{ U = window.unitsOfOwner ? window.unitsOfOwner(name) : []; }catch(e){}
    return '<section class="ctx-s" data-ctxsec="share"><div class="ctx-h"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v9l7.8 4.5"/><circle cx="12" cy="12" r="9"/></svg><b>سهام و مالکیت</b></div>'
      + '<div class="cnm-g"><label class="ctc-f"><span>درصد سهم از پروژه</span><input type="text" inputmode="decimal" data-ctk="sh" value="' + esc(c.sh ? toFa(c.sh) : '') + '" placeholder="مثلاً ۲۵"></label>'
      + '<label class="ctc-f"><span>مقدار سهم / آورده (تومان)</span><input type="text" inputmode="numeric" data-ctk="sa" data-money="1" value="' + esc(c.sa ? toFa(Number(c.sa).toLocaleString('en-US')) : '') + '" placeholder="مثلاً ۵٬۰۰۰٬۰۰۰٬۰۰۰"></label></div>'
      + '<label class="ctc-f"><span>نوع سهم</span><input type="text" data-ctk="sn" list="shTypeList" autocomplete="off" value="' + esc(c.sn || '') + '" placeholder="سهم‌الشرکه، آوردهٔ نقدی، زمین…"></label>'
      + '<div class="sh-sum"><span><u>سهم سایر سهام‌داران</u><b>' + toFa(Math.round(other * 100) / 100) + '٪</b></span><span><u>باقی‌ماندهٔ تعریف‌نشده</u><b' + (other >= 100 ? ' class="bad"' : '') + '>' + toFa(Math.max(0, Math.round((100 - other) * 100) / 100)) + '٪</b></span>'
      +   (U.length ? '<span><u>واحدهای ثبت‌شده</u><b>' + toFa(U.length) + ' واحد</b></span>' : '') + '</div>'
      + (U.length ? '<div class="sh-us">' + U.map(u => '<i>واحد ' + esc(toFa(u)) + '</i>').join('') + '</div>' : '<small class="sh-hint">واحدهای هر مالک در «فضاها و واحدها ← کارت واحد» به نام او ثبت می‌شود.</small>')
      + '</section>';
  }
  /* برچسب‌ها و بخش‌های پرونده بر اساس نوع طرف */
  function ctcTypeLabels(ed){
    const t = ed.dataset.pty || 'ctr', L = {ctr:'کارت پیمانکار', cons:'کارت مشاور', emp:'کارت کارفرما', own:'کارت مالک'};
    const pf = ed.querySelector('[data-ctcprof] span'); if(pf) pf.textContent = L[t] || 'کارت';
  }
  document.addEventListener('change', e => { const i = e.target; if(!i || !i.matches || !i.matches('.ctc-ed [data-ctk="ow"]')) return; i.closest('.ctc-ed').dataset.pow = i.checked ? '1' : ''; });
  function ctcEditorHtml(name, loading){
    { let dl = document.getElementById('ctcRoleList'); if(!dl){ dl = document.createElement('datalist'); dl.id = 'ctcRoleList'; document.body.appendChild(dl); }
      /* سمت‌های «دسترسی‌ها» (کارفرما، مشاور، مالک) هم پیشنهاد می‌شوند تا سمت هر نیرو همان سمت دسترسی‌اش باشد */
      let pos = []; try{ pos = ogPositions().filter(x => ['emp', 'cons', 'own'].indexOf(x.side) !== -1).map(x => x.n); }catch(e){}
      dl.innerHTML = Array.from(new Set(pos.concat(CTC_ROLES))).map(v => '<option value="' + esc(v) + '">').join(''); }
    const c = ctrContactOf(name) || {};
    const ph = (c.p || []).concat(['']).slice(0, Math.max(2, (c.p || []).length + 1));
    const man = ctrTagsOf(c.ct), D = ctrDocsCalc(name, man);
    const pty = c.t || 'ctr';
    return '<div class="ctc-ed ctx-tabbed" data-tab="names" data-ctced="' + esc(name) + '" data-pty="' + esc(pty) + '" data-pow="' + (c.ow ? '1' : '') + '" data-pem="' + (c.em ? '1' : '') + '">'
      + '<div class="ctc-edh"><span class="ctc-av">' + (window.ctrAvaIn ? ctrAvaIn(ctrCanon(name)) : esc(initialsOf(ctrCanon(name)))) + '</span><span><b>' + esc(ctrCanon(name)) + '</b><small class="ctx-sub">' + esc(ctxSubTxt(D)) + '</small></span><button type="button" class="ctc-pf" data-ctcprof="1" title="کارت پیمانکار، گزارش‌ها و یادداشت‌ها">' + CDX_I.prof + '<span>' + ({ctr:'کارت پیمانکار', cons:'کارت مشاور', emp:'کارت کارفرما', own:'کارت مالک'}[pty] || 'کارت') + '</span></button><button type="button" class="ctc-x" data-ctcx="1" aria-label="بستن"><svg class="xi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>'
      /* کامل بودن پرونده و کمبودها (کلیک = زبانهٔ همان مورد) */
      + (function(){ try{ const cn = ctrCanon(name), I = ctdInfoOf({canon: cn, k: normName(cn), skills: null}, ctdDocIndex()); const TAB = {'تلفن': 'contact', 'دیسیپلین': 'skill', 'تخصص': 'skill', 'قرارداد': 'docs', 'نام قراردادی': 'names', 'سمت': 'names', 'واحد': 'share'};
          return '<div class="ctx-need' + (I.miss.length ? '' : ' ok') + '"><span class="ctx-ring" style="--p:' + (I.score * 20) + '"><b>' + toFa(I.score * 20) + '٪</b></span><span class="ctx-nt"><b>' + (I.miss.length ? 'پرونده کامل نیست' : 'پرونده کامل است') + '</b>'
            + (I.miss.length ? '<span class="ctx-nc">' + I.miss.map(m => '<button type="button" data-ctxjump="' + (TAB[m] || 'names') + '">+ ' + esc(m) + '</button>').join('') + '</span>' : '<small>همهٔ اقلام لازم برای این نوع طرف ثبت شده است</small>') + '</span></div>'; }catch(e){ return ''; } })()
      +   '<nav class="ctx-nav"><button type="button" data-ctxjump="names" class="on">مشخصات</button><button type="button" class="nx-sh" data-ctxjump="share">سهام</button><button type="button" data-ctxjump="contact">تماس و نمایندگان</button><button type="button" class="nx-ctr" data-ctxjump="skill">تخصص</button><button type="button" data-ctxjump="docs">قراردادها</button><button type="button" data-ctxjump="fin">مالی و رسمی</button><button type="button" data-ctxjump="gdocs">اسناد عمومی</button><button type="button" class="nx-ctr" data-ctxjump="pf">راندمان</button></nav></div>'
      + '<section class="ctx-s" data-ctxsec="names">' + cnmHtml(name, c) + ctmHtml(name) + ctcnHtml(name, c, D) + '</section>'
      + ctShareEdHtml(name, c)
      + ctdkHtml(name, man, D, loading)
      + '<section class="ctx-s" data-ctxsec="skill"><div class="ctx-h">' + CTX_I.tool + '<b>دیسیپلین و تخصص</b></div>'
      + '<label class="ctc-f"><span>دیسیپلین</span><input type="text" data-ctk="d" data-list="ctdDiscList" autocomplete="off" value="' + esc(c.d || '') + '" placeholder="ابنیه، مکانیکال، الکتریکال…"></label>'
      + (function(){
          /* تخصص‌ها به شکل تگ؛ تخصص‌هایی که در گزارش‌ها آمده ولی ثبت نشده، پیشنهاد می‌شوند */
          const cur = ctrTagsOf(c.s), seen = ctrSkillsSeen(name).filter(x => cur.indexOf(x) === -1);
          return '<div class="ctc-f ctg-box"><span>تخصص‌ها</span><input type="hidden" data-ctk="s" value="' + esc(cur.join('، ')) + '">'
            + '<div class="ctg" data-ctgfor="s">' + cur.map(x => '<span class="ctg-t on">' + esc(x) + '<i data-ctgdel="1">✕</i></span>').join('')
            + seen.map(x => '<button type="button" class="ctg-t sug" data-ctgadd="' + esc(x) + '" title="در گزارش‌ها آمده؛ برای افزودن بزنید">+ ' + esc(x) + '</button>').join('')
            + '<input type="text" class="ctg-in" data-ctgnew="s" data-list="ctdSkillList" autocomplete="off" placeholder="+ انتخاب یا نوشتن تخصص"></div></div>';
        })()
      + '</section>'
      + ctPfEdHtml(name, c)
      /* اسناد عمومی همین طرف داخل پرونده (بیمه، ضمانت‌نامه، مجوز، …) */
      + '<section class="ctx-s" data-ctxsec="gdocs"><div class="ctx-h"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/></svg><b>اسناد عمومی</b></div>'
      +   ((window.arcGenFor && window.arcGenFor(name)) || '<p class="ctx-e">هنوز سند عمومی (بیمه، ضمانت‌نامه، مجوز، گواهی…) برای این طرف ثبت نشده.</p>')
      +   (canAny('write.adm') ? '<button type="button" class="ctc-add" data-ctgnew="' + esc(ctrCanon(name)) + '">+ ثبت سند عمومی برای همین طرف</button>' : '') + '</section>'
      /* مالی و رسمی جدا از تماس */
      + '<section class="ctx-s" data-ctxsec="fin"><div class="ctx-h"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/></svg><b>مالی و رسمی</b></div>'
      + '<div class="ctc-grp"><b>شناسه‌های رسمی</b><small>برای تنظیم قرارداد و صورت‌حساب</small></div>'
      + '<label class="ctc-f ctc-h2"><span>کد ملی / شناسهٔ ملی شرکت</span><input type="text" dir="ltr" inputmode="numeric" data-ctk="nid" value="' + esc(c.nid || '') + '" placeholder="۱۰ یا ۱۱ رقم"></label>'
      + '<label class="ctc-f ctc-h2"><span>کد اقتصادی</span><input type="text" dir="ltr" inputmode="numeric" data-ctk="eco" value="' + esc(c.eco || '') + '" placeholder="اختیاری"></label>'
      + '<div class="ctc-grp"><b>حساب بانکی</b><small>برای پرداخت صورت وضعیت</small></div>'
      + '<label class="ctc-f ctc-h2"><span>شمارهٔ شبا</span><input type="text" dir="ltr" data-ctk="iban" value="' + esc(c.iban || '') + '" placeholder="IR000000000000000000000000"></label>'
      + '<label class="ctc-f ctc-h2"><span>بانک و صاحب حساب</span><span class="ctc-bh"><input type="text" data-ctk="bank" value="' + esc(c.bank || '') + '" placeholder="بانک"><input type="text" data-ctk="hol" value="' + esc(c.hol || '') + '" placeholder="به نام"></span></label>'
      + '<p class="ctx-e2">مبلغ قراردادها، صورت وضعیت‌ها، پرداخت‌ها، جریمه و جدول بها در زبانهٔ «قراردادها» است.</p></section>'
      + '<section class="ctx-s" data-ctxsec="contact"><div class="ctx-h">' + CTC_I.tel + '<b>تماس و نشانی</b></div>'
      + '<div class="ctc-grp"><b>مدیرعامل / شخص اصلی</b><small>فقط کسانی که اجازهٔ «تماس با مدیریت» دارند این شماره را می‌بینند</small></div>'
      + '<label class="ctc-f"><span>نام مدیرعامل یا شخص اصلی</span><input type="text" data-ctk="c" value="' + esc(c.c || '') + '" placeholder="مثلاً مهندس احمدی"></label>'
      + '<div class="ctc-phs">' + ph.map((v, i) => '<label class="ctc-f"><span>' + (i ? 'تلفن دیگر' : 'تلفن مدیریت') + '</span><input type="tel" dir="ltr" inputmode="tel" data-ctk="p" value="' + esc(v) + '" placeholder="09xxxxxxxxx"></label>').join('')
      +   '<button type="button" class="ctc-add" data-ctcph="1">+ تلفن دیگر</button></div>'
      + '<div class="ctc-grp"><b>' + (pty === 'emp' ? 'نیروهای کارفرما و سمت هر نفر' : (!pty || pty === 'ctr' || pty === 'sup') ? 'نمایندگان و سرپرست کارگاه' : 'افراد و نمایندگان') + '</b><small>' + (pty === 'own' ? 'سمت هر نفر و در صورت نیاز درصد سهم او' : 'سمت و شمارهٔ هر نفر؛ کارشناسان فقط با این افراد تماس می‌گیرند') + '</small></div>'
      + ((function(){ try{ return isAdminUser(); }catch(e){ return false; } })() ? '<p class="ctx-e2">هر نماینده می‌تواند حساب کاربری بگیرد؛ حساب به تیم همین طرف وصل می‌شود و فقط سهم همین طرف را می‌بیند. <button type="button" class="ctx-lk" data-ctcrules="' + esc(({emp: 'emp', cons: 'cons', own: 'own'})[pty] || 'ctr') + '">دسترسی این نوع طرف ›</button></p>' : '')
      + '<div class="ctc-reps">' + ctrRepsOf(c).map(ctcRepRowHtml).join('') + '</div>'
      + '<button type="button" class="ctc-add" data-ctcrep="1">+ شخص دیگر</button>'
      + '<label class="ctc-f"><span>واتساپ (اگر با تلفن فرق دارد)</span><input type="tel" dir="ltr" inputmode="tel" data-ctk="w" value="' + esc(c.w || '') + '" placeholder="همان تلفن همراه"></label>'
      + '<label class="ctc-f"><span>ایمیل</span><input type="email" dir="ltr" inputmode="email" data-ctk="e" value="' + esc(c.e || '') + '" placeholder="name@company.com"></label>'
      + '<label class="ctc-f"><span>نشانی</span><input type="text" data-ctk="a" value="' + esc(c.a || '') + '"></label>'
      + '<label class="ctc-f"><span>یادداشت</span><textarea data-ctk="n" rows="2">' + esc(c.n || '') + '</textarea></label>'
      + '</section>'
      + '<div class="ctc-eact"><button type="button" class="mx-btn pri" data-ctcsave="1">ذخیره</button><button type="button" class="mx-btn" data-ctcclose="1">انصراف</button>'
      + (can('ctr.contact') ? '<button type="button" class="mx-btn dng" data-ctrdel="1" title="حذف این پرونده از پرونده‌ها و فهرست‌ها">حذف پرونده</button>' : '') + '</div></div>';
  }
