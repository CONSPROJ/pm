  /* ====== فهرست پیمانکاران ====== */
  const LISTS = {
    projectList: 'siteLogM.projects.v1',
    engineerList: 'siteLogM.engineers.v1',
    contractorList: 'siteLogM.contractors.v1',
    skillList: 'siteLogM.skills.v1',
    zoneList: 'siteLogM.zones.v1',
    subList: 'siteLogM.subs.v1',
    machineList: 'siteLogM.machines.v1',
    contractNoList: 'siteLogM.contractNos.v1',
    contractPartyList: 'siteLogM.contractParties.v1',
    contractSubjectList: 'siteLogM.contractSubjects.v1'
  };
  /* مقدارهای واردشدهٔ هر فهرست مال همان پروژه است */
  const lsKeyOf = k => { let pj = 'p1'; try{ pj = localStorage.getItem('siteLogM.project.v1') || 'p1'; }catch(e){} return pj === 'p1' ? k : k + '@' + pj; };
  function extraOf(key){
    try{ return JSON.parse(localStorage.getItem(lsKeyOf(key)) || '[]') || []; }catch(e){ return []; }
  }
  function applyExtras(listId){
    const dl = document.getElementById(listId);
    if(!dl) return;
    const have = new Set(Array.from(dl.options).map(o => o.value));
    extraOf(LISTS[listId]).forEach(v => {
      if(v && !have.has(v)){
        const o = document.createElement('option');
        o.value = v;
        dl.appendChild(o);
        have.add(v);
      }
    });
  }
  function remember(listId, values){
    const dl = document.getElementById(listId);
    if(!dl) return;
    const have = new Set(Array.from(dl.options).map(o => o.value));
    const extra = extraOf(LISTS[listId]);
    let changed = false;
    values.forEach(v => {
      v = String(v || '').trim();
      if(v && !have.has(v) && extra.indexOf(v) === -1){ extra.push(v); changed = true; }
    });
    if(changed){
      try{ localStorage.setItem(lsKeyOf(LISTS[listId]), JSON.stringify(extra.slice(-300))); }catch(e){}
      applyExtras(listId);
    }
  }
  /* مقدارهای ثابت قدیمی فهرست محل (پروژهٔ اول سایت) که در حافظهٔ مرورگر مانده‌اند، یک بار پاک می‌شوند */
  try{ const OLDZ = new Set(["B6", "B5", "B4", "B3", "B2", "B1", "GF", "South Stairway", "North Stairway", "West Stairway", "L1", "L2", "L3", "L4", "L5", "L6", "Building", "North Façade", "South Façade", "East Façade", "West Façade", "Mid Floor", "Elevator Shaft", "Electrical Shaft", "Mechanical Shaft", "East Neighbour", "1800", "101", "102", "103", "104", "201", "202", "203", "204", "301", "302", "303", "304", "401", "402", "403", "404", "501", "502", "503", "504", "601", "602", "603", "604", "701", "702", "703", "704", "801", "802", "901", "902", "1001", "1002", "1101", "1102", "1201", "1202", "1301", "1302", "1401", "1402", "1501", "1502", "1601", "1602", "1701"]); const k = LISTS.zoneList; if(k){ const ex = JSON.parse(localStorage.getItem(k) || '[]'); if(Array.isArray(ex)){ const ex2 = ex.filter(v => !OLDZ.has(String(v).trim())); if(ex2.length !== ex.length) localStorage.setItem(k, JSON.stringify(ex2)); } } }catch(e){}
  Object.keys(LISTS).forEach(applyExtras);

  // فهرست‌های مشترک از گوگل‌شیت: هرچه نفر قبلی اضافه کرده، برای بقیه هم می‌آید
  // فهرست مسئول اقدام = افراد + پیمانکاران (فقط نمایشی، در پایگاه‌داده ذخیره نمی‌شود)
  function buildOwnerList(){
    const dl = document.getElementById('ownerList');
    if(!dl) return;
    const pull = id => {
      const el = document.getElementById(id);
      return el ? Array.from(el.options).map(o => o.value).filter(Boolean) : [];
    };
    const all = Array.from(new Set(pull('engineerList').concat(pull('contractorList'))))
      .sort((a,b) => a.localeCompare(b,'fa'));
    dl.innerHTML = all.map(v => '<option value="'+esc(v)+'"></option>').join('');
  }
  window.buildOwnerList = buildOwnerList;

  /* ====== انتخابگر یکپارچه (pk) ======
     هر جا نفر، پیمانکار، مشاور یا هر گزینهٔ فهرستی انتخاب می‌شود همین
     ردیف‌ها، همین جست‌وجو و همین رفتار صفحه‌کلید به کار می‌رود:
     عکس برای پرسنل، نشان حرفی برای پیمانکار و مشاور، نقش زیر نام،
     پررنگ شدن بخشِ جست‌وجوشده و «اخیر» بالای فهرست. */
  const PK_ENT = /^(contractorList|contractPartyList|letterPartyList|mtNameList|ownerList|dsAtList|engineerList|mnWhoList|designerList)$/;
  const PK_RECENT = /^(contractorList|contractPartyList|letterPartyList|mtNameList|ownerList|dsAtList|engineerList|comboTaskWho|pcombo)$/;
  /* نویسه‌به‌نویسه یکسان‌سازی می‌شود تا جای بخش پیداشده در متن اصلی بماند */
  function pkNormCh(ch){
    if(ch === 'ي' || ch === 'ى') return 'ی';
    if(ch === 'ك') return 'ک';
    if(ch === 'ة') return 'ه';
    if(ch === 'أ' || ch === 'إ' || ch === 'آ') return 'ا';
    if(ch === '‌' || ch === ' ') return ' ';
    const c = ch.charCodeAt(0);
    if(c >= 0x06F0 && c <= 0x06F9) return String.fromCharCode(c - 0x06F0 + 48);
    if(c >= 0x0660 && c <= 0x0669) return String.fromCharCode(c - 0x0660 + 48);
    return ch.toLowerCase();
  }
  function pkNorm(t){ t = String(t == null ? '' : t); let o = ''; for(let i = 0; i < t.length; i++) o += pkNormCh(t[i]); return o; }
  function pkWords(q){ return pkNorm(q).trim().split(/\s+/).filter(Boolean); }
  /* امتیاز: شروع نام > شروع یک کلمه > هر جای نام > فقط در توضیح */
  function pkScore(name, sub, words){
    if(!words.length) return 1;
    const n = pkNorm(name), all = n + ' ' + pkNorm(sub || '');
    if(!words.every(w => all.indexOf(w) !== -1)) return 0;
    const w0 = words[0];
    if(n.indexOf(w0) === 0) return 4;
    if((' ' + n).indexOf(' ' + w0) !== -1) return 3;
    if(n.indexOf(w0) !== -1) return 2;
    return 1;
  }
  function pkHi(text, words){
    text = String(text || '');
    if(!words || !words.length) return esc(text);
    const n = pkNorm(text);
    let best = -1, len = 0;
    words.forEach(w => { const i = n.indexOf(w); if(i !== -1 && (best === -1 || i < best)){ best = i; len = w.length; } });
    if(best === -1) return esc(text);
    return esc(text.slice(0, best)) + '<mark>' + esc(text.slice(best, best + len)) + '</mark>' + esc(text.slice(best + len));
  }
  /* نشان حرفی پیمانکار/مشاور: دو حرف اول، با رنگ ثابتِ همان نام */
  function pkMono(v, t){
    const w = String(v || '').replace(/^(شرکت|گروه|آقای|خانم|مهندس|دکتر)\s+/, '').split(/[\s‌—\-–]+/).filter(Boolean);
    const ini = w.length > 1 ? (w[0][0] + w[1][0]) : (w[0] || '؟').slice(0, 2);
    let h = 0; const k = normName(v); for(let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 360;
    return '<span class="pk-mono' + (t ? ' t-' + t : '') + '" style="--h:' + h + '" aria-hidden="true">' + esc(ini) + '</span>';
  }
  /* عکس بدون پیوند پروفایل: در فهرست انتخاب، لمس عکس هم یعنی انتخاب */
  function pkAva(n){
    let img = '', rk = '';
    try{ img = avatarOf(n); }catch(e){}
    try{ rk = roleTagOf(n); }catch(e){}
    return '<span class="ava pk-ava' + (rk ? ' r-' + rk : '') + '" aria-hidden="true">'
      + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy">' : ctrAvaIn(n)) + '</span>';
  }
  let pkCtrCache = null, pkCtrAt = 0;
  function pkCtrKnown(v){
    if(!pkCtrCache || Date.now() - pkCtrAt > 4000){
      pkCtrCache = new Set(); pkCtrAt = Date.now();
      ['contractorList', 'contractPartyList'].forEach(id => { const d = document.getElementById(id); if(d) Array.from(d.options).forEach(o => { pkCtrCache.add(normName(o.value)); try{ pkCtrCache.add(normName(ctrCanon(o.value))); }catch(e){} }); });
      try{ ctrContacts.forEach((c, k) => { pkCtrCache.add(k); if(c && c.name) pkCtrCache.add(normName(c.name)); }); }catch(e){}
    }
    if(pkCtrCache.has(normName(v))) return true;
    try{ return pkCtrCache.has(normName(ctrCanon(v))); }catch(e){ return false; }
  }
  let pkStaffCache = null, pkStaffAt = 0;
  function pkStaffSet(){
    if(pkStaffCache && Date.now() - pkStaffAt < 4000) return pkStaffCache;
    const st = new Set();
    try{ listNames().forEach(n => st.add(nameKey(n))); }catch(e){}
    pkStaffCache = st; pkStaffAt = Date.now();
    return st;
  }
  /* تخصص‌هایی که برای هر پیمانکار در گزارش‌ها دیده شده؛ یک بار ساخته و چند ثانیه نگه داشته می‌شود */
  let pkSkCache = null, pkSkAt = 0;
  function pkSkillsOf(v){
    if(!pkSkCache || Date.now() - pkSkAt > 15000){
      pkSkCache = new Map(); pkSkAt = Date.now();
      try{ kxEntities(kxStats()).forEach(e => { if(e && e.k && e.skills) pkSkCache.set(e.k, Array.from(e.skills.keys())); }); }catch(e){}
    }
    let k = ''; try{ k = normName(ctrCanon(v)); }catch(e){ k = normName(v); }
    return pkSkCache.get(k) || pkSkCache.get(normName(v)) || [];
  }
  /* چهره و توضیح یک گزینه؛ ent یعنی فهرست نام آدم‌ها و شرکت‌هاست */
  function pkMeta(v, ent, sub0){
    if(!ent || !v) return {face:'', sub: sub0 || ''};
    if(pkStaffSet().has(nameKey(v))){
      let r = sub0; if(!r){ try{ r = roleOf(v) || 'پرسنل پروژه'; }catch(e){ r = ''; } }
      return {face: pkAva(v), sub: r, kind:'p'};
    }
    let t = '', sub = sub0 || '';
    try{ t = ctrTypeOf(v); }catch(e){}
    /* فقط نام‌های شناخته‌شده نشان حرفی می‌گیرند؛ «اجرایی» یا «سند طراحی» ساده می‌مانند */
    if(!t && !pkCtrKnown(v)) return {face:'', sub: sub0 || ''};
    if(!sub){
      try{
        const c = ctrContactOf(v);
        if(t === 'cons' || t === 'emp' || t === 'own') sub = ctrRoleLabel(v, t);
        else{
          let sk = (c && typeof ctrTagsOf === 'function') ? ctrTagsOf(c.s) : [];
          if(!sk.length) sk = pkSkillsOf(v).filter(x => x && !/^[-—]$/.test(x));
          sub = sk.length ? sk.slice(0, 2).join(' · ') + (sk.length > 2 ? ' +' + toFa(sk.length - 2) : '') : (c && c.d ? 'پیمانکار ' + c.d : '');
        }
      }catch(e){}
    }
    /* پیمانکار/طرفی که عکس دارد، با عکسش (عکس‌ها کوچک‌اند و روی دستگاه می‌مانند) */
    let img = ''; try{ img = avatarOf(v); }catch(e){}
    return {face: img ? pkPic(img) : pkMono(v, t), sub, kind: t || 'c'};
  }
  const pkPic = img => '<span class="pk-mono pk-pic" aria-hidden="true"><img src="' + esc(img) + '" alt="" loading="lazy" decoding="async"></span>';
  window.pkPic = pkPic;
  function pkRow(o){
    return '<button type="button" class="pk-it combo-item' + (o.cls ? ' ' + o.cls : '') + (o.on ? ' on' : '') + (o.face ? ' has-f' : '')
      + '" data-v="' + esc(o.v) + '"' + (o.attr || '') + '>'
      + (o.face ? '<span class="pk-f">' + o.face + '</span>' : '')
      + '<span class="pk-t"><b>' + (o.html || pkHi(o.label != null ? o.label : o.v, o.words)) + '</b>'
      + (o.sub ? '<small>' + pkHi(o.sub, o.words) + '</small>' : '') + '</span>'
      + '<span class="pk-ck" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>'
      + '</button>';
  }
  function pkRecent(id){ try{ return JSON.parse(localStorage.getItem('siteLogM.pkRecent.' + id) || '[]') || []; }catch(e){ return []; } }
  function pkRemember(id, v){
    v = String(v || '').trim(); if(!v || !PK_RECENT.test(id)) return;
    try{ localStorage.setItem('siteLogM.pkRecent.' + id, JSON.stringify([v].concat(pkRecent(id).filter(x => nameKey(x) !== nameKey(v))).slice(0, 4))); }catch(e){}
  }
  /* فهرست را با عنوان گروه‌ها، «اخیر» و حداکثر ۱۵۰ ردیف می‌سازد */
  function pkListHtml(opts, q, cfg){
    cfg = cfg || {};
    const words = pkWords(q);
    let hit = opts.map((o, i) => Object.assign({}, o, {i, sc: pkScore(o.v, o.sub, words)})).filter(o => o.sc > 0);
    if(words.length) hit.sort((a, b) => b.sc - a.sc || a.i - b.i);
    let html = '';
    const rowOf = (o, extra) => pkRow({v: o.v, face: o.face, sub: o.sub, on: cfg.cur != null && nameKey(o.v) === nameKey(cfg.cur), words, cls: extra});
    if(!words.length && cfg.recentId && opts.length > 8){
      const rc = pkRecent(cfg.recentId).map(v => opts.find(o => nameKey(o.v) === nameKey(v))).filter(Boolean);
      if(rc.length) html += '<div class="combo-g pk-g">اخیر</div>' + rc.map(o => rowOf(o, 'pk-rc')).join('');
      if(rc.length && !hit.some(o => o.g)) html += '<div class="combo-g pk-g">همه</div>';
    }
    let lastG = null, rest = '';
    /* با cfg.split فقط ۸۰ ردیف اول فوراً ساخته می‌شود؛ بقیه کمی بعد اضافه می‌شود تا باز شدن فهرست روی گوشی معطل نکند */
    const cut = cfg.split ? 80 : 600;
    hit.slice(0, 600).forEach((o, k) => {
      let h = '';
      if(!words.length && o.g && o.g !== lastG){ h += '<div class="combo-g pk-g">' + esc(o.g) + '</div>'; lastG = o.g; }
      h += rowOf(o);
      if(k < cut) html += h; else rest += h;
    });
    if(hit.length > 600) rest += '<div class="combo-empty">' + toFa(hit.length - 600) + ' مورد دیگر؛ دقیق‌تر بنویسید.</div>';
    if(!hit.length) html += '<div class="combo-empty pk-empty">' + esc(cfg.empty || 'موردی پیدا نشد.') + '</div>';
    if(cfg.split){ cfg.rest = rest; return html; }
    return html + rest;
  }
  /* جابه‌جایی با کلیدهای بالا/پایین و انتخاب با Enter */
  function pkKey(e, popEl){
    if(!popEl || popEl.hidden) return false;
    const its = Array.from(popEl.querySelectorAll('.pk-it'));
    if(!its.length) return false;
    let i = its.findIndex(x => x.classList.contains('act'));
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){
      e.preventDefault();
      if(i !== -1) its[i].classList.remove('act');
      i = e.key === 'ArrowDown' ? (i + 1) % its.length : (i <= 0 ? its.length - 1 : i - 1);
      its[i].classList.add('act'); its[i].scrollIntoView({block:'nearest'});
      return true;
    }
    if(e.key === 'Enter' && i !== -1){ e.preventDefault(); its[i].click(); return true; }
    return false;
  }
  /* جای فهرست شناور زیر (یا اگر جا نبود، بالای) یک کادر */
  function pkPlace(popEl, anchor, minW){
    const r = anchor.getBoundingClientRect();
    if(!r.width && !r.height) return false;
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const dock = document.querySelector('.tabs, .dock');
    /* نوار پایین گوشی جای فهرست را می‌گیرد؛ نوار بالای دسکتاپ نه */
    const dt = (dock && dock.offsetParent !== null) ? dock.getBoundingClientRect().top : vh;
    const dockTop = dt > vh / 2 ? Math.min(vh, dt) : vh;
    const w = Math.min(Math.max(r.width, minW || 240), vw - 16);
    const right = Math.min(Math.max(8, vw - r.right), vw - w - 8);
    const below = dockTop - r.bottom - 10, above = r.top - 10;
    const maxH = 320;
    popEl.style.right = right + 'px'; popEl.style.left = 'auto'; popEl.style.width = w + 'px';
    if(below >= Math.min(maxH, 200) || below >= above){
      popEl.style.top = (r.bottom + 6) + 'px'; popEl.style.bottom = 'auto';
      popEl.style.maxHeight = Math.max(150, Math.min(maxH, below)) + 'px';
      popEl.classList.remove('pk-up');
    }else{
      popEl.style.top = 'auto'; popEl.style.bottom = (vh - r.top + 6) + 'px';
      popEl.style.maxHeight = Math.max(150, Math.min(maxH, above)) + 'px';
      popEl.classList.add('pk-up');
    }
    return true;
  }

  /* ====== انتخاب فرد با عکس ====== */
  let APN_C = null;
  function allPeopleNames(){
    try{ window.engListSync && window.engListSync(); }catch(e){}
    const dl = document.getElementById('engineerList');
    const n0 = dl ? dl.options.length : 0, f0 = n0 && dl.options[0].value, l0 = n0 && dl.options[n0 - 1].value;
    /* پروژهٔ غیر اصلی: فقط اعضای همان پروژه (فهرست نام‌ها از گزارش‌ها و کش دستگاه هم می‌آید و نباید افراد پروژهٔ دیگر را نشان دهد) */
    const okF = n => { try{ return !window.__pjPeopleOk || window.__pjPeopleOk(n); }catch(e){ return true; } };
    const sig = (function(){ try{ return (window.__pjScoped && window.__pjScoped()) ? (localStorage.getItem('siteLogM.project.v1') || '') + ':' + (window.__pjMemN ? window.__pjMemN() : 0) : ''; }catch(e){ return ''; } })();
    if(APN_C && APN_C.n === n0 && APN_C.f === f0 && APN_C.l === l0 && APN_C.s === sig) return APN_C.v.slice();
    const names = dl ? Array.from(dl.options).map(o => o.value).filter(Boolean) : [];
    const v = Array.from(new Set(names)).filter(okF).sort((a,b) => a.localeCompare(b,'fa')); APN_C = {n: n0, f: f0, l: l0, s: sig, v}; return v.slice();
  }

  /* لیست کشویی افراد: عکس و نام کنار هم، با جست‌وجو */
  let pcomboSeq = 0;
  const pcombos = new Set();
  function mountPersonCombo(host, opts){
    if(!host) return null;
    const o = opts || {};
    const allLabel = o.allLabel || 'همهٔ افراد';
    let value = String(o.value || '').trim();
    const id = 'pc' + (++pcomboSeq);
    const rid = host.id || 'pcombo';
    const ALL_FACE = o.ent ? '<span class="pc-dot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg></span>' : '<span class="pc-dot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3 3-4.6 5.5-4.6S13.7 16 14.5 19"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.6c2.3.2 4 1.6 4.7 4.4"/></svg></span>';

    /* o.ent: فهرست پیمانکار/طرف قرارداد — نشان حرفی و تخصص به جای عکس و سمت */
    const meta = v => { if(o.ent) return pkMeta(v, true); let r = ''; try{ r = roleOf(v); }catch(e){} return {face: pkAva(v), sub: r}; };
    const face = v => v
      ? (meta(v).face + '<span class="pc-tx"><span class="pc-name">' + esc(v) + '</span>'
          + (meta(v).sub ? '<small class="pc-sub">' + esc(meta(v).sub) + '</small>' : '') + '</span>')
      : (ALL_FACE + '<span class="pc-tx"><span class="pc-name">' + esc(allLabel) + '</span></span>');

    host.classList.add('pcombo');
    const fld = host.closest('.field');
    if(fld) fld.classList.add('field-person');

    host.innerHTML = '<button type="button" class="pcombo-btn" aria-haspopup="listbox" aria-expanded="false">'
      + '<span class="pc-cur">' + face(value) + '</span>'
      + '<span class="pc-ar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg></span></button>';
    const btn = host.querySelector('.pcombo-btn');

    /* فهرست روی بالاترین لایه شناور است (مثل بقیهٔ کشویی‌ها) تا در پنل‌های
       باریک بریده یا زیر بخش بعدی پنهان نشود */
    const pop = document.createElement('div');
    pop.className = 'combo-pop pk-pop pcombo-pop';
    pop.id = id;
    pop.hidden = true;
    pop.setAttribute('role', 'listbox');
    pop.innerHTML = '<label class="pk-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'
      + '<input type="text" class="pc-search" placeholder="' + (o.ent ? 'جست‌وجوی نام یا تخصص…' : 'جست‌وجوی نام یا سمت…') + '" autocomplete="off" enterkeyhint="search"></label>'
      + '<div class="pc-list pk-list"></div>';
    const srch = pop.querySelector('.pc-search');
    const list = pop.querySelector('.pc-list');

    function paint(q){
      const names = (typeof o.names === 'function' ? o.names() : (o.names || []));
      const opts = names.map(n => Object.assign({v: n}, meta(n)));
      const words = pkWords(q);
      list.innerHTML = (!words.length || pkScore(allLabel, '', words)
          ? pkRow({v: '', label: allLabel, face: ALL_FACE, on: !value, words, cls: 'pk-all'}) : '')
        + pkListHtml(opts, q, {cur: value, recentId: rid, empty: 'نامی پیدا نشد.'});
    }
    const place = () => pkPlace(pop, btn, 260) || close();
    const close = () => {
      if(pop.hidden) return;
      pop.hidden = true;
      host.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    };
    const openPop = () => {
      pcombos.forEach(c => { if(c !== api) c.close(); });
      if(pop.parentElement !== document.body) document.body.appendChild(pop);
      paint('');
      srch.value = '';
      pop.hidden = false;
      host.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      place();
      list.scrollTop = 0;
      /* روی گوشی فوکوس خودکار صفحه‌کلید را باز می‌کند و نیمی از فهرست را می‌پوشاند */
      if(window.matchMedia('(hover:hover)').matches) setTimeout(() => srch.focus({preventScroll:true}), 20);
    };

    btn.addEventListener('click', e => {
      e.stopPropagation();
      if(pop.hidden) openPop(); else close();
    });
    srch.addEventListener('input', () => { paint(srch.value); list.scrollTop = 0; });
    srch.addEventListener('keydown', e => { if(e.key === 'Escape'){ close(); btn.focus(); } else pkKey(e, pop); });
    pop.addEventListener('click', e => e.stopPropagation());
    list.addEventListener('click', e => {
      const b = e.target.closest('.pk-it');
      if(!b) return;
      value = b.dataset.v || '';
      btn.querySelector('.pc-cur').innerHTML = face(value);
      if(value) pkRemember(rid, value);
      close();
      if(typeof o.onPick === 'function') o.onPick(value);
    });
    document.addEventListener('click', e => {
      if(!pop.hidden && !host.contains(e.target) && !pop.contains(e.target)) close();
    });
    window.addEventListener('scroll', e => { if(!pop.hidden && !pop.contains(e.target)) place(); }, true);
    window.addEventListener('resize', () => { if(!pop.hidden) place(); });

    const api = {
      value: () => value,
      close,
      set(v){ value = String(v || '').trim(); btn.querySelector('.pc-cur').innerHTML = face(value); }
    };
    pcombos.add(api);
    return api;
  }

  // لیست کشویی متصل به یک input متنی
  const personCombos = {};
  function syncCombo(hostId, val){
    if(personCombos[hostId]) personCombos[hostId].set(val || '');
  }
  function buildPersonCombo(hostId, inputId, onPick, names){
    const host = document.getElementById(hostId), inp = document.getElementById(inputId);
    if(!host || !inp) return;
    personCombos[hostId] = mountPersonCombo(host, {
      names: names || allPeopleNames,
      value: inp.value,
      onPick(v){ inp.value = v; if(typeof onPick === 'function') onPick(v); }
    });
  }

  // لیست کشویی متصل به یک select (فیلترها)
  function buildPersonComboForSelect(hostId, selectId, onPick){
    const host = document.getElementById(hostId), sel = document.getElementById(selectId);
    if(!host || !sel) return;
    // یک بار سوار می‌شود؛ فهرست نام‌ها هنگام باز شدن از select خوانده می‌شود
    if(host.dataset.mounted === '1'){
      if(personCombos[hostId]) personCombos[hostId].set(sel.value);
      return;
    }
    host.dataset.mounted = '1';
    personCombos[hostId] = mountPersonCombo(host, {
      names: () => Array.from(sel.options).map(x => x.value).filter(Boolean),
      value: sel.value,
      onPick(v){
        sel.value = v;
        sel.dispatchEvent(new Event('change', {bubbles:true}));
        if(typeof onPick === 'function') onPick(v);
      }
    });
  }

  /* فیلترهای کشوییِ نام پیمانکار و طرف قرارداد هم همان انتخابگر را می‌گیرند.
     خود select سر جایش (پنهان) می‌ماند تا فیلترها و برچسب‌ها همان‌طور کار کنند. */
  const pkSelects = new Map();
  function pkSelectPicker(selId){
    const sel = document.getElementById(selId);
    if(!sel || pkSelects.has(selId)) return;
    const host = document.createElement('div');
    host.id = 'pks-' + selId;
    sel.insertAdjacentElement('afterend', host);
    sel.style.display = 'none';
    const allOpt = Array.from(sel.options).find(x => x.value === '');
    const api = mountPersonCombo(host, {
      ent: true,
      allLabel: allOpt ? (allOpt.textContent.trim() === 'همه' ? 'همه' : allOpt.textContent.trim()) : 'همه',
      names: () => Array.from(sel.options).map(x => x.value).filter(Boolean),
      value: sel.value,
      onPick(v){ sel.value = v; sel.dispatchEvent(new Event('change', {bubbles:true})); }
    });
    if(!api) return;
    pkSelects.set(selId, api);
    sel.addEventListener('change', () => api.set(sel.value));
  }
  /* مقدار select گاهی بی‌رویداد عوض می‌شود (پاک کردن فیلترها) */
  function pkSelectsSync(){ pkSelects.forEach((api, id) => { const el = document.getElementById(id); if(el && api.value() !== el.value) api.set(el.value); }); }
  setTimeout(() => ['fContractor', 'fVParty', 'fTaskSide', 'fAdmParty'].forEach(pkSelectPicker), 0);

  function mergeIntoList(listId, values){
    setTimeout(buildOwnerList, 0);
    const dl = document.getElementById(listId);
    if(!dl || !values) return;
    const have = new Set(Array.from(dl.options).map(o => o.value));
    values.forEach(v => {
      v = String(v || '').trim();
      if(v && !have.has(v)){
        const o = document.createElement('option');
        o.value = v;
        dl.appendChild(o);
        have.add(v);
      }
    });
  }
  async function syncLists(){
    try{
      if(BACKEND === 'supabase'){
        const b = await fetchBundle(normDate(dateInput.value) || todayShamsi());
        const jj = b.lists || {};
        mergeIntoList('contractorList', jj['پیمانکار']);
        mergeIntoList('skillList',      jj['تخصص']);
        mergeIntoList('zoneList',       jj['محل کارکرد']);
        mergeIntoList('subList',        jj['موقعیت جزء']);
        mergeIntoList('machineList',    jj['ماشین‌آلات']);
        mergeIntoList('contractNoList', jj['شماره قرارداد']);
        mergeIntoList('contractPartyList', jj['طرف قرارداد']);
        mergeIntoList('contractSubjectList', jj['موضوع قرارداد']);
        mergeIntoList('contractSubjectList', jj['موضوع نامه']);
        mergeIntoList('contractSubjectList', jj['موضوع صورتجلسه']);
        // فهرست کاربران فقط از جدول افراد می‌آید، نه از داده‌های ثبت‌شده
        mergeIntoList('projectList',    (jj['پروژه'] || []).map(v => { const t = String(v || ''), i = t.indexOf('\u00a6'); if(i < 0) return t; try{ return (JSON.parse(t.slice(i + 1)) || {}).name || ''; }catch(e){ return ''; } }));
        return;
      }
      const j = await getJSON(SCRIPT_URL + '?lists=1');
      if(!j) return;
      mergeIntoList('projectList', j['پروژه']);
      mergeIntoList('engineerList', j['تهیه‌کننده']);
      mergeIntoList('contractorList', j['پیمانکار']);
      mergeIntoList('skillList', j['تخصص']);
      mergeIntoList('zoneList', j['محل کارکرد']);
      mergeIntoList('subList', j['موقعیت جزء']);
      mergeIntoList('machineList', j['ماشین‌آلات']);
      mergeIntoList('contractNoList', j['شماره قرارداد']);
      mergeIntoList('contractPartyList', j['طرف قرارداد']);
      mergeIntoList('contractSubjectList', j['موضوع قرارداد']);
      mergeIntoList('contractSubjectList', j['موضوع نامه']);
      mergeIntoList('contractSubjectList', j['موضوع صورتجلسه']);
    }catch(e){}
  }
  setTimeout(syncLists, 600);

  // ارقام فارسی/عربی در فیلدهای عددی به لاتین تبدیل می‌شوند
  document.addEventListener('input', e => {
    const t = e.target;
    if(t && t.classList && t.classList.contains('num-in')){
      const v = toEn(t.value).replace(/[^0-9]/g, '');
      if(v !== t.value) t.value = v;
    }
  }, true);

  /* ====== کشویی قابل تایپ (روی همهٔ فیلدهای data-list) ====== */
  const pop = document.createElement('div');
  pop.className = 'combo-pop';
  pop.hidden = true;
  document.body.appendChild(pop);
  let popInput = null;

  let POPC = {k: '', t: 0, o: []};
  window.popCacheClear = () => { POPC = {k: '', t: 0, o: []}; };
  function drawPop(filter){
    /* رقم فارسی و لاتین یکی حساب می‌شوند: صفحه‌کلید عددی گوشی «7»
       می‌نویسد و فهرست ساعت‌ها «۰۷:۰۰» است. */
    /* فهرست‌هایی که گزینه‌هایشان گروه دارند (data-g)، با سرتیتر هر گروه */
    if(/^(engineerList|ownerList)$/.test(popInput.getAttribute('data-list') || '')){ try{ window.engListSync && window.engListSync(); if(popInput.getAttribute('data-list') === 'ownerList') buildOwnerList(); }catch(e){} }
    const dl = document.getElementById(popInput.getAttribute('data-list'));
    /* فهرست پیمانکاران و طرف‌ها از همهٔ گزارش‌ها ساخته می‌شود و سنگین است؛ با هر حرف
       و هر فوکوس از نو ساخته می‌شد و روی گوشی زدن روی خانه‌ها دیر جواب می‌داد */
    const popHeavy = !!dl && /^(contractorList|contractPartyList|letterPartyList|mtNameList)$/.test(dl.id);
    /* هر فهرست یک بار ساخته و تا چند ثانیه نگه داشته می‌شود؛ با هر حرف فقط فیلتر می‌شود (نه ساختن دوباره) */
    const popKey = dl ? dl.id + '|' + (popInput.closest && popInput.closest('#panelWrite') ? 'w' : '') + '|' + dl.options.length : '';
    let opts;
    if(dl && POPC.k === popKey && Date.now() - POPC.t < (popHeavy ? 20000 : 6000)) opts = POPC.o.map(o => Object.assign({}, o));
    else{
    opts = dl ? Array.from(dl.options).map(o => ({v: o.value, g: o.getAttribute('data-g') || '', s: o.getAttribute('data-s') || ''})) : [];
    /* فهرست نام پیمانکار و طرف قرارداد: فقط نام اصلی هر پرونده، بی تکرار */
    /* فرم گزارش روزانه: همان نام‌های کوتاهِ همیشگی (مثلاً فامیلی)، نه نام روی کارت؛
       فقط نام‌های قراردادی، مشاور، کارفرما و پیمانکاران حذف‌شده نمی‌آیند */
    if(dl && dl.id === 'contractorList' && popInput.closest && popInput.closest('#panelWrite')){
      let cnK = new Set(); try{ ctrContacts.forEach(c => { if(c && c.cn && normName(c.cn) !== normName(c.name)) cnK.add(normName(c.cn)); }); }catch(e){}
      /* نامی که در گزارش‌ها به کار رفته، حتی اگر با نام قراردادی کسی یکی باشد، حذف نمی‌شود */
      try{
        const used = new Set(opts.map(o => normName(o.v)));
        ((typeof mtAllRows !== 'undefined' && mtAllRows) || []).forEach(r => { const k = normName(r && r.contractor); if(k) used.add(k); });
        used.forEach(k => cnK.delete(k));
      }catch(e){}
      try{ ((typeof mtAllRows !== 'undefined' && mtAllRows) || []).forEach(r => { let v = String((r && r.contractor) || '').trim(); if(!v) return; try{ v = canonicalName(v) || v; }catch(e){} opts.push({v, g: '', s: ''}); }); }catch(e){}
      /* فهرست اصلی: هر پرونده‌ای که در فهرست قدیمی با هیچ املایی نیامده، با نام روی کارتش اضافه می‌شود */
      try{
        const canonHave = new Set(opts.map(o => { try{ return normName(ctrCanon(canonicalName(o.v))); }catch(e){ return normName(o.v); } }));
        allPartyNames().forEach(e => { if(e.t !== 'ctr') return; const k = normName(e.n); if(!canonHave.has(k)){ canonHave.add(k); opts.push({v: e.n, g: '', s: ''}); } });
      }catch(e){}
      const seen = new Set();
      opts = opts.filter(o => {
        const k = normName(o.v); if(!k || seen.has(k) || cnK.has(k)) return false;
        let k2 = k; try{ k2 = normName(canonicalName(o.v)) || k; }catch(e){}
        if(k2 !== k && seen.has(k2)) return false;
        seen.add(k2);
        try{ if(ctrIsHidden(o.v)) return false; const t = ctrTypeOf(o.v); if(t === 'cons' || t === 'emp' || t === 'own') return false; }catch(e){}
        seen.add(k); return true;
      });
    }
    else if(dl && /^(contractorList|contractPartyList|letterPartyList|mtNameList)$/.test(dl.id) && typeof ctrCanon === 'function'){
      const seen = new Set();
      /* نام روی کارت همهٔ پرونده‌ها (حتی پیمانکاری که فقط نام شرکت دارد) هم بیاید،
         نه فقط نام‌هایی که در فهرست‌های قدیمی بوده‌اند */
      if(dl.id !== 'mtNameList') try{ ctdEntities().forEach(e => {
        if(!e || !e.canon) return; let t = ''; try{ if(ctrIsHidden(e.canon)) return; t = ctrTypeOf(e.canon); }catch(err){}
        if(dl.id === 'contractorList' && (t === 'cons' || t === 'emp' || t === 'own')) return;
        opts.push({v: e.canon, g: dl.id === 'letterPartyList' ? (t === 'emp' ? 'کارفرما' : t === 'cons' ? 'مشاوران و طراحان' : 'پیمانکاران') : '', s: ''});
      }); }catch(err){}
      opts = opts.filter(o => { try{ return !ctrIsHidden(o.v); }catch(e){ return true; } })
        .map(o => { let c = o.v; try{ c = ctrCanon(canonicalName(o.v)); const sp = splitParts(c); if(sp && dl.id === 'contractorList') c = sp.n; }catch(e){} return {v: c, g: o.g, s: o.s}; })
        .filter(o => { const k = normName(o.v) || o.v; if(seen.has(k)) return false; seen.add(k); return true; });
      /* فرم گزارش روزانه: فقط نام روی کارت پیمانکاران؛ نام قراردادی، مشاور و کارفرما نمی‌آیند */
      if(dl.id === 'contractorList' && popInput.closest && popInput.closest('#panelWrite')){
        let cnK = new Set(); try{ ctrContacts.forEach(c => { if(c && c.cn && normName(c.cn) !== normName(c.name)) cnK.add(normName(c.cn)); }); }catch(e){}
        opts = opts.filter(o => { try{ const t = ctrTypeOf(o.v); if(t === 'cons' || t === 'emp' || t === 'own') return false; }catch(e){} return !cnK.has(normName(o.v)); });
      }
    }
    if(dl) POPC = {k: popKey, t: Date.now(), o: opts.map(o => Object.assign({}, o))};
    }
    if(dl && dl.id === 'skillList'){
      /* تخصص‌های اطلاعات پیمانکاران هم در فهرست؛ برای ردیف گزارشی که نام پیمانکار دارد، تخصص‌های خودش بالای فهرست */
      try{
        const have = new Set(opts.map(o => normName(o.v)));
        ctrContacts.forEach(c => ctrTagsOf(c && c.s).forEach(x => { const k = normName(x); if(k && !have.has(k)){ have.add(k); opts.push({v: x, g: '', s: ''}); } }));
        const row = popInput.closest && popInput.closest('.crew'), nm = row && row.querySelector('.c-name');
        const c0 = nm && nm.value.trim() ? ctrContactOf(nm.value.trim()) : null, own = c0 ? ctrTagsOf(c0.s) : [];
        if(own.length){
          const ok = new Set(own.map(normName));
          opts = own.map(x => ({v: x, g: 'تخصص‌های ' + (ctrCanon(nm.value.trim()) || 'این پیمانکار'), s: ''}))
            .concat(opts.filter(o => !ok.has(normName(o.v))).map(o => Object.assign(o, {g: o.g || 'همهٔ تخصص‌ها'})));
        }
      }catch(e){}
    }
    if(dl && /^(skillList|ctdSkillList)$/.test(dl.id) && skHidden.size){ const seen = new Set(); opts = opts.filter(o => { const k = normName(o.v); if(skHidden.has(String(o.v).trim()) || seen.has(k)) return false; seen.add(k); return true; }); }
    const lid = dl ? dl.id : '';
    const ent = PK_ENT.test(lid);
    pop.classList.toggle('pk-ent', ent);
    opts = opts.map(o => Object.assign(o, pkMeta(o.v, ent, o.s)));
    /* کادر از قبل مقدار دارد و همان را نشان می‌دهد: کل فهرست بیاید، گزینهٔ فعلی علامت بخورد */
    const cur = popInput.value.trim();
    const q2 = (filter && cur && opts.some(o => nameKey(o.v) === nameKey(cur)) && !popInput.__pkTyped) ? '' : filter;
    const pkc = {cur, recentId: lid, split: true, empty: 'موردی پیدا نشد — همین نوشته ثبت می‌شود.'};
    pop.innerHTML = pkListHtml(opts, q2, pkc);
    pop.scrollTop = 0;
    const tok = pop.__tok = (pop.__tok || 0) + 1;
    if(pkc.rest) setTimeout(() => { if(pop.__tok === tok && !pop.hidden) pop.insertAdjacentHTML('beforeend', pkc.rest); }, 120);
  }
  /* طرف مقابل نامه: هر بار که باز می‌شود از داده‌های روز ساخته می‌شود —
     پیمانکاران، کارفرما، مشاور و طراح، و طرف‌های نامه‌های قبلی */
  function buildLetterParties(){
    let dl = document.getElementById('letterPartyList');
    if(!dl){ dl = document.createElement('datalist'); dl.id = 'letterPartyList'; document.body.appendChild(dl); }
    const seen = new Set(), groups = {'کارفرما':[], 'پیمانکاران':[], 'مشاوران و طراحان':[], 'طرف‌های نامه‌های قبلی':[]};
    const add = (g, v) => { v = String(v || '').trim(); if(!v) return; const k = nameKey(v); if(seen.has(k)) return; seen.add(k); groups[g].push(v); };
    const vals = id => { const d = document.getElementById(id); return d ? Array.from(d.options).map(o => o.value) : []; };
    const all = (typeof adminAll !== 'undefined' && Array.isArray(adminAll)) ? adminAll : [];
    let people = [];
    try{ people = listNames().concat((typeof peopleRows !== 'undefined' ? peopleRows : []).map(p => p.name)); }catch(e){}
    const isEmp = n => /کارفرما/.test(n) || /کارفرما/.test(String((typeof roleOf === 'function' && roleOf(n)) || ''));
    people.filter(isEmp).forEach(n => add('کارفرما', n));
    add('کارفرما', 'کارفرما');
    vals('contractorList').concat(vals('contractPartyList'))
      .filter(n => !/امانی/.test(n) && !/مشاور|طراح/.test(n)).sort((a, b) => a.localeCompare(b, 'fa'))
      .forEach(n => add('پیمانکاران', n));
    all.filter(x => x.kind === 'design').map(x => pick(x.row, AD.dParty)).concat(vals('contractPartyList').filter(n => /مشاور|طراح/.test(n)))
      .forEach(n => add('مشاوران و طراحان', n));
    all.filter(x => x.kind === 'letter').map(x => pick(x.row, AD.lParty)).forEach(n => add('طرف‌های نامه‌های قبلی', n));
    dl.innerHTML = Object.keys(groups).map(g => groups[g].map(v => '<option value="' + esc(v) + '" data-g="' + g + '"></option>').join('')).join('');
  }
  document.addEventListener('focusin', e => {
    if(e.target && e.target.matches && e.target.matches('input[data-list="letterPartyList"]')){ try{ buildLetterParties(); }catch(er){} }
  }, true);
  /* فهرست روی بالاترین لایهٔ صفحه شناور است، نه داخل خودِ فرم. جایش از مختصات کادر روی صفحه حساب می‌شود و اگر پایین جا
     نباشد، بالای کادر باز می‌شود. */
  function placePop(){
    if(!popInput) return;
    if(pop.parentElement !== document.body) document.body.appendChild(pop);
    const r = popInput.getBoundingClientRect();
    if(!r.width && !r.height){ closePop(); return; }
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const dock = document.querySelector('.tabs, .dock');
    const dt = (dock && dock.offsetParent !== null) ? dock.getBoundingClientRect().top : vh;
    const dockTop = dt > vh / 2 ? Math.min(vh, dt) : vh;
    const w = Math.min(Math.max(r.width, 150), vw - 16);
    const right = Math.min(Math.max(8, vw - r.right), vw - w - 8);
    const below = dockTop - r.bottom - 10, above = r.top - 10;
    const maxH = 250;
    pop.style.right = right + 'px';
    pop.style.left = 'auto';
    pop.style.width = w + 'px';
    pop.style.minWidth = '';
    pop.style.maxWidth = '';
    if(below >= Math.min(maxH, 160) || below >= above){
      pop.style.top = (r.bottom + 4) + 'px'; pop.style.bottom = 'auto';
      pop.style.maxHeight = Math.max(120, Math.min(maxH, below)) + 'px';
    }else{
      pop.style.top = 'auto'; pop.style.bottom = (vh - r.top + 4) + 'px';
      pop.style.maxHeight = Math.max(120, Math.min(maxH, above)) + 'px';
    }
  }
  function openPop(input, filter){
    popInput = input;
    input.__pkTyped = false;
    drawPop(filter);
    placePop();
    pop.hidden = false;
  }
  function closePop(){ pop.hidden = true; popInput = null; }
  // بعد از انتخاب، کادر دوباره فوکوس می‌گیرد؛ فهرست نباید دوباره باز شود
  let popPickedEl = null, popPickedAt = 0;
  window.addEventListener('scroll', () => { if(!pop.hidden) placePop(); }, true);

  /* فهرست کامل پیمانکاران فرم گزارش: پرونده‌ها، قراردادها و صورت وضعیت‌ها، لیست فعالیت
     و همهٔ نام‌های گزارش‌های قبلی. اگر هنوز بار نشده‌اند، همین حالا (پس‌زمینه) خوانده
     می‌شوند و فهرستِ باز بی‌پرش کامل می‌شود. */
  const isCtrIn = el => !!(el && el.matches && el.matches('#panelWrite input[data-list="contractorList"]'));
  async function ctrFormPrime(){
    if(ctrFormPrime.busy || (ctrFormPrime.at && Date.now() - ctrFormPrime.at < 120000)) return;
    ctrFormPrime.busy = true;
    try{ await Promise.all([deckPrime().catch(() => {}), mtLoadAllNames().catch(() => {})]); }catch(e){}
    ctrFormPrime.busy = false; ctrFormPrime.at = Date.now();
    if(!pop.hidden && isCtrIn(popInput)){ const st = pop.scrollTop; drawPop(popInput.__pkTyped ? popInput.value : ''); pop.scrollTop = st; }
  }
  window.ctrFormPrime = ctrFormPrime;
  /* ورودی‌هایی که datalist بومی دارند (list=…) هم همین فهرست سفارشی را می‌گیرند؛
     datalist بومی در آیفون تقریباً هیچ‌چیز نشان نمی‌دهد (مثلاً «طرف» اسناد عمومی) */
  const toDataList = el => { if(el && el.matches && el.matches('input[list]') && !el.hasAttribute('data-list')){ el.setAttribute('data-list', el.getAttribute('list')); el.removeAttribute('list'); el.setAttribute('autocomplete', 'off'); } };
  document.addEventListener('focusin', e => toDataList(e.target), true);
  document.addEventListener('pointerdown', e => toDataList(e.target), true);
  document.addEventListener('focusin', e => {
    const el = e.target.closest ? e.target.closest('input[data-list]') : null;
    if(el && el === popPickedEl && Date.now() - popPickedAt < 700) return;
    /* فوکوس خودکار هنگام باز شدن فرم فهرست پیشنهاد را روی فرم باز نمی‌کند (با لمس یا تایپ باز می‌شود) */
    if(el && el.__noPop){ el.__noPop = false; return; }
    if(isCtrIn(el)) ctrFormPrime();
    /* فهرست یک فریم بعد ساخته می‌شود تا صفحه‌کلید گوشی بی‌معطلی باز شود */
    if(el) requestAnimationFrame(() => { if(document.activeElement === el && popInput !== el) openPop(el, ''); });
    else if(!pop.contains(e.target)) closePop();
  });
  document.addEventListener('input', e => {
    /* تایپ پشت‌سرهم: فهرست یک بار در هر فریم کشیده می‌شود، نه با هر حرف */
    if(popInput && e.target === popInput && e.isTrusted !== false){ popInput.__pkTyped = true; const el = popInput;
      if(drawPop.__raf) cancelAnimationFrame(drawPop.__raf);
      drawPop.__raf = requestAnimationFrame(() => { drawPop.__raf = 0; if(popInput !== el) return; drawPop(el.value); placePop(); }); }
  });
  // انتخاب با click انجام می‌شود تا کشیدن انگشت برای اسکرول، گزینه را انتخاب نکند
  pop.addEventListener('click', e => {
    const b = e.target.closest('.combo-item');
    if(!b || !popInput) return;
    const inp = popInput;
    closePop();
    popPickedEl = inp; popPickedAt = Date.now();
    inp.value = b.dataset.v != null ? b.dataset.v : b.textContent;
    try{ pkRemember(inp.getAttribute('data-list'), inp.value); }catch(er){}
    inp.__pkTyped = false;
    inp.dispatchEvent(new Event('input', {bubbles:true}));
    inp.dispatchEvent(new Event('change', {bubbles:true}));
  });
  document.addEventListener('click', e => {
    // لمس دوباره روی همان کادر بعد از انتخاب، فهرست را باز می‌کند
    const el = e.target.closest ? e.target.closest('input[data-list]') : null;
    if(el && pop.hidden && !(el === popPickedEl && Date.now() - popPickedAt < 700)){ openPop(el, ''); return; }
    if(pop.hidden) return;
    if(e.target === popInput || pop.contains(e.target)) return;
    closePop();
  });
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape') closePop();
    else if(popInput && e.target === popInput) pkKey(e, pop);
  });
  window.addEventListener('resize', () => { if(!pop.hidden) placePop(); });

