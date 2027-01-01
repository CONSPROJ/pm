  /* ====== ویرایش و حذف پیام ======
     قاعده: هر کس پیام خودش را تا یک روز می‌تواند عوض کند یا بردارد.
     ادمین بی‌محدودیت زمانی و برای همه.
     حذف، ردیف را پاک نمی‌کند؛ متنش به نشانهٔ زیر عوض می‌شود تا در
     گفت‌وگو معلوم باشد پیامی بوده و برداشته شده. */
  const MSG_DELETED = '«این پیام حذف شد»';

  /* تاریخچهٔ ویرایش یک پیام. هر ردیف: {at, by, prev} */
  function msgLogOf(r){
    let v = pick(r,N.elog);
    if(typeof v === 'string'){ try{ v = JSON.parse(v || '[]'); }catch(e){ v = []; } }
    return Array.isArray(v) ? v : [];
  }

  /* نسخهٔ فعلی را پیش از عوض کردن، در تاریخچه نگه می‌دارد */
  function msgLogPush(r, prevText){
    return msgLogOf(r).concat([{
      at: todayShamsi() + ' ' + (new Date()).toTimeString().slice(0,5),
      by: activeUserName(),
      prev: String(prevText || '')
    }]).slice(-20);
  }
  const MSG_EDIT_WINDOW_H = () => pmRule('msgEditH', 24);

  function msgAgeHours(r){
    const p = (typeof stampParts === 'function') ? stampParts(pick(r,N.time)) : null;
    if(!p) return Infinity;
    const d = new Date(p.y, (p.m || 1) - 1, p.d || 1,
      parseInt(p.hh || '0', 10), parseInt(p.mm || '0', 10));
    if(isNaN(d)) return Infinity;
    return (Date.now() - d.getTime()) / 3600000;
  }

  /* حذف پیام خودِ آدم همیشه (برای همه)؛ مدیر سامانه همهٔ پیام‌ها. ویرایش همان مهلت قبلی را دارد */
  function canDelMsg(r){
    if(String(pick(r,N.msg) || '') === MSG_DELETED) return false;
    return isAdminUser() || nameKey(pick(r,N.from)) === nameKey(activeUserName());
  }
  function canEditMsg(r){
    if(String(pick(r,N.msg) || '') === MSG_DELETED) return false;
    if(isAdminUser()) return true;
    if(nameKey(pick(r,N.from)) !== nameKey(activeUserName())) return false;
    return msgAgeHours(r) <= MSG_EDIT_WINDOW_H();
  }

  /* روز هر پیام به تاریخ شمسی (زمان ثبت ISO است، نه «تاریخ ساعت») */
  function chatDayOf(t){
    const ms = Date.parse(String(t || ''));
    if(!isNaN(ms)){ const d = new Date(ms); const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()); return j[0] + '/' + String(j[1]).padStart(2, '0') + '/' + String(j[2]).padStart(2, '0'); }
    return String(t || '').split(' ')[0];
  }
  function chatDayLabel(t){
    const d = chatDayOf(t);
    const today = todayShamsi();
    if(normDate(d) === today) return 'امروز';
    try{ if(normDate(d) === faMinusDay(today)) return 'دیروز'; }catch(e){}
    return stampFa(d) || toFa(d);
  }
  /* کلید گفت‌وگو: نامِ کوتاه (فقط نام خانوادگی) به تنها نام کاملی که با آن تمام می‌شود وصل است */
  const CK = {sig:'', map:new Map(), ks:[]};
  function chatKey(n){
    const k = nameKey(n); if(!k) return k;
    let L = []; try{ L = listNames(); }catch(e){}
    const sig = L.length + '|' + (L[0] || '') + '|' + (L[L.length - 1] || '');
    if(CK.sig !== sig){
      CK.sig = sig; CK.map = new Map();
      CK.ks = Array.from(new Set(L.map(nameKey))).filter(Boolean);
      CK.ks.forEach(a => { if(a.length < 3) return; const sup = CK.ks.filter(b => b !== a && b.endsWith(a)); if(sup.length === 1) CK.map.set(a, sup[0]); });
    }
    if(CK.map.has(k)) return CK.map.get(k);
    if(k.length >= 3 && CK.ks.indexOf(k) === -1){ const sup = CK.ks.filter(b => b.endsWith(k)); if(sup.length === 1){ CK.map.set(k, sup[0]); return sup[0]; } }
    return k;
  }
  window.chatKey = chatKey;
  /* ====== دادهٔ گفت‌وگوها ======
     چهار جور گفت‌وگو هست و نشانی هر کدام یک متن است: «گفت‌وگوی عمومی»، «گروه:شناسه»، نام یک نفر، و «مورد:نوع:شناسه» برای گفت‌وگوی خود یک سند یا کار.
     گفت‌وگوی سند و کار همان نظرهای زیر آن است (js/comments/comments.js)؛ این‌جا و در کارت سند یک چیز دیده می‌شود.
     ستاره، سنجاق، یادآوری، بی‌صدا و پیش‌نویس برای هر کاربر روی همین دستگاه می‌ماند. */
  const CHT_I = 'مورد:';
  const isItm = t => String(t || '').indexOf(CHT_I) === 0;
  const itmKey = (k, id) => CHT_I + k + ':' + id;
  const itmOf = t => { const s = String(t).slice(CHT_I.length), i = s.indexOf(':'); return {k: s.slice(0, i), id: s.slice(i + 1)}; };
  const cm4K = k => pjLs('siteLogM.chat' + k + '.' + nameKey(activeUserName()));
  const cm4Get = (k, d) => { try{ const v = JSON.parse(localStorage.getItem(cm4K(k)) || 'null'); return v == null ? d : v; }catch(e){ return d; } };
  const cm4Set = (k, v) => { try{ localStorage.setItem(cm4K(k), JSON.stringify(v)); }catch(e){} };
  const chtId = p => isRoom(p) || isItm(p) ? p : chatKey(p);
  /* ستاره‌دارها بالای فهرست‌اند؛ گفت‌وگوی عمومی از اول ستاره دارد. بی‌صدا یعنی شمارش روی دکمهٔ پیام‌ها نمی‌آید */
  const chtList = k => { const v = cm4Get(k, k === 'Star' ? [PUBLIC_ROOM] : []); return Array.isArray(v) ? v : []; };
  const chtHas = (k, p) => chtList(k).some(x => chtId(x) === chtId(p));
  function chtFlip(k, p){ const on = chtHas(k, p); cm4Set(k, on ? chtList(k).filter(x => chtId(x) !== chtId(p)) : chtList(k).concat([p])); return !on; }
  const cmMPins = () => { const v = cm4Get('MPin', {}); return v && typeof v === 'object' ? v : {}; };
  const cmRems = () => chtList('Rem');
  const cmRemOf = id => cmRems().find(x => String(x.id) === String(id));
  /* نام‌های من (نام کامل و نام کوتاهِ همان شخص) برای پیدا کردن «@» */
  let cmMeN = {k: '', t: 0, L: []};
  function cmMeNames(){
    const me = activeUserName();
    if(cmMeN.k !== me || Date.now() - cmMeN.t > 8000){ let L = []; try{ L = listNames(); }catch(e){} const mk = chatKey(me); cmMeN = {k: me, t: Date.now(), L: Array.from(new Set([me].concat(L.filter(n => chatKey(n) === mk)))).filter(Boolean)}; }
    return cmMeN.L;
  }
  const chtMsg = r => String(pick(r,N.msg) || '');
  const chtGone = r => chtMsg(r) === MSG_DELETED;
  const chtMine = r => nameKey(pick(r,N.from)) === nameKey(activeUserName());
  const chtById = id => (allMessages || []).find(x => String(pick(x,N.id)) === String(id));
  function cmAtMe(r){ const s = chtMsg(r); return s.indexOf('@') !== -1 && !chtMine(r) && cmMeNames().some(n => s.indexOf('@' + n) !== -1); }
  /* پیام تازه برای من؟ اتاق‌ها و گفت‌وگوی سندها با زمان آخرین بازدید، پیام شخصی با وضعیت خودش */
  const chtSince = p => +crMap()[p] || (isItm(p) ? +crMap().__init || 0 : 0);
  function cmIsNew(r, p){
    if(chtMine(r) || chtGone(r) || /^⟦ev:/.test(chtMsg(r))) return false;
    const to = pick(r,N.to); p = p || (isRoom(to) ? to : '');
    if(p && (isRoom(p) || isItm(p))) return msgT(r) > chtSince(p);
    return chatKey(to) === chatKey(activeUserName()) && pick(r,N.state) !== 'خوانده‌شده';
  }
  /* گفت‌وگویی که یک ردیف به آن تعلق دارد */
  const chtOfRow = r => pick(r,N.kind) === COMMENT_KIND ? itmKey(cmParts(r).target, pick(r,N.itemId)) : isRoom(pick(r,N.to)) ? pick(r,N.to) : chtMine(r) ? pick(r,N.to) : pick(r,N.from);
  const chtSort = L => L.sort((a, b) => (msgT(a) - msgT(b)) || ((+pick(a,N.id) || 0) - (+pick(b,N.id) || 0)));
  /* پیام‌های یک گفت‌وگو، از قدیم به تازه */
  function cmConvMsgs(p){ const H = chtHid(); return H.size ? chtConvAll(p).filter(r => !H.has(String(pick(r,N.id)))) : chtConvAll(p); }
  function chtConvAll(p){
    if(isItm(p)){ const x = itmOf(p); return chtSort(commentsOf(x.k, x.id).filter(r => !window.cmIsSys(r)).concat(nudgesOf(x.k, x.id))); }
    const mk = chatKey(activeUserName()), M = (allMessages || []).filter(r => pick(r,N.kind) === MSG_KIND);
    if(isRoom(p)) return chtSort(M.filter(r => pick(r,N.to) === p));
    const k = chatKey(p); return chtSort(M.filter(r => { if(isRoom(pick(r,N.to))) return false; const a = chatKey(pick(r,N.from)), b = chatKey(pick(r,N.to)); return (a === k && b === mk) || (a === mk && b === k); }));
  }
  /* افراد پروژه بی‌من و بی‌تکرار؛ یک نفر با دو نام («آقای فلانی» و «مهندس علی فلانی») یک نفر است، نام کامل‌تر می‌ماند */
  function chtPeople(){
    const mk = chatKey(activeUserName()), seen = new Set([mk]), out = [];
    listNames().slice().sort((a, b) => (nameKey(b) === chatKey(b)) - (nameKey(a) === chatKey(a)) || b.length - a.length).forEach(n => { const k = chatKey(n); if(!k || seen.has(k)) return; seen.add(k); out.push(n); });
    return out.sort((a, b) => a.localeCompare(b, 'fa'));
  }
  /* همهٔ گفت‌وگوهای من: آخرین پیام، شمار تازه‌ها و اشاره‌ها، و این که منتظر پاسخ من است یا نه */
  let chtCv = {t: 0, L: []};
  function cmConvs(force){
    if(!force && Date.now() - chtCv.t < 900) return chtCv.L;
    const H = chtHid(), mk = chatKey(activeUserName()), M = new Map(), canon = new Map(chtPeople().map(n => [chatKey(n), n]));
    const add = (p, kind) => { const k = chtId(p); if(!M.has(k)) M.set(k, {p, kind, last: null, t: 0, n: 0, at: 0, w: false, L: []}); return M.get(k); };
    add(PUBLIC_ROOM, 'pub'); chatGroups.forEach(g => { if(grpMine(g)) add(GRP_P + g.id, 'grp'); });
    const put = (c, r, mine, at, q) => { const t = msgT(r); if(t >= c.t && !(c.last && /^⟦ev:/.test(chtMsg(r)))){ c.t = t; c.last = r; } if(cmIsNew(r, c.p)){ c.n++; if(at) c.at++; } if(!/^⟦ev:/.test(chtMsg(r))) c.L.push({me: mine, at, q, t}); };
    (allMessages || []).forEach(r => {
      if(pick(r,N.kind) !== MSG_KIND || H.has(String(pick(r,N.id)))) return;
      const to = pick(r,N.to), from = pick(r,N.from), mine = chatKey(from) === mk; let c;
      if(isRoom(to)){ c = M.get(to); if(!c) return; }
      else{ if(mine === (chatKey(to) === mk)) return; const who = mine ? to : from; if(!who) return; c = add(canon.get(chatKey(who)) || who, 'dm'); }
      put(c, r, mine, cmAtMe(r), !chtGone(r) && chtAsks(chtText(r)));
    });
    /* سند و کار: آن‌هایی که من در گفت‌وگویشان هستم (نوشته‌ام، به من نوشته‌اند یا نامم را برده‌اند) و هنوز در سامانه‌اند */
    const I = new Map(); (commentCache.rows || []).forEach(r => { const p = cmParts(r), id = String(pick(r,N.itemId) || ''); if(!id || window.cmIsSys(r)) return; const k = itmKey(p.target, id); (I.get(k) || I.set(k, []).get(k)).push(r); });
    const named = new Set(); (nudgeCache.rows || []).forEach(r => { if(pick(r,N.kind) === MENTION_KIND && chatKey(pick(r,N.to)) === mk) named.add(itmKey(String(pick(r,N.title) || '').split(CM_SEP)[0], pick(r,N.itemId))); });
    I.forEach((L, p) => { if(!named.has(p) && !L.some(r => chatKey(pick(r,N.from)) === mk || chatKey(pick(r,N.to)) === mk)) return; const x = itmOf(p); if(!umLive(x.k, x.id)) return;
      const c = add(p, 'itm'); L.forEach(r => put(c, r, chatKey(pick(r,N.from)) === mk, cmAtMe(r), chatKey(pick(r,N.to)) === mk && chtAsks(chtText(r)))); });
    const now = Date.now(); M.forEach(c => { c.L.sort((a, b) => a.t - b.t); c.w = chtWaits(c.L, c.kind === 'dm' || c.kind === 'itm', now, 14); });
    chtCv = {t: now, L: Array.from(M.values())}; return chtCv.L;
  }
  /* نام گفت‌وگو برای نمایش */
  function chtName(p){ if(isItm(p)){ const x = itmOf(p); return umLive(x.k, x.id) || UM_KL(x.k); } return chatTitle(p); }
  /* زمان کوتاه: امروز ساعت، دیروز، این هفته نام روز، بعد تاریخ */
  const chtHm = d => toFa(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'));
  function chtWhen(t){
    if(!t) return '';
    const d = new Date(t), n = new Date(), d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
    if(t >= d0) return chtHm(d);
    if(t >= d0 - 864e5) return 'دیروز';
    if(t >= d0 - 6 * 864e5){ try{ return d.toLocaleDateString('fa-IR', {weekday: 'long'}); }catch(e){} }
    const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()); return toFa(j[1] + '/' + j[2]);
  }
  const cmShortName = n => String(n || '').replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '');
  const chtLast = n => cmShortName(n).split(' ').slice(-1)[0];
  /* یادآوری پیام */
  function cmRemWhen(at){ const n = new Date(), d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
    return (at < d0 + 864e5 ? 'امروز ' : at < d0 + 2 * 864e5 ? 'فردا ' : chtWhen(at) + ' ') + 'ساعت ' + chtHm(new Date(at)); }
  function cmRemOpts(){
    const n = new Date(), at = (d, h) => new Date(n.getFullYear(), n.getMonth(), n.getDate() + d, h, 0).getTime();
    return [['یک ساعت دیگر', Date.now() + 3600e3], n.getHours() < 16 ? ['امروز عصر، ساعت ۱۷', at(0, 17)] : ['سه ساعت دیگر', Date.now() + 3 * 3600e3], ['فردا صبح، ساعت ۸', at(1, 8)], ['دو روز دیگر، ساعت ۸', at(2, 8)], ['هفتهٔ بعد، ساعت ۸', at(7, 8)]];
  }
  function cmRemSet(r, at, wait){ const id = String(pick(r,N.id)); cm4Set('Rem', cmRems().filter(x => String(x.id) !== id).concat([{id, p: chtOfRow(r), at, t: chtText(r).slice(0, 80), from: pick(r,N.from) || '', w: wait ? 1 : 0}])); }
  function cmRemDone(id){ cm4Set('Rem', cmRems().filter(x => String(x.id) !== String(id))); }
  /* رسیدن یادآوری: یک بار خبر کوچک و بالای فهرست گفت‌وگوها. «اگر جواب نیامد»: با آمدن هر پاسخ خودش برداشته می‌شود */
  function cmRemTick(){
    if(!activeUserName()) return;
    let L = cmRems(), ch = false;
    L = L.filter(x => { if(!x.w) return true; const r = chtById(x.id) || cmRowById(x.id); if(!r || !cmConvMsgs(x.p).some(y => !chtMine(y) && msgT(y) > msgT(r))) return true; ch = true; return false; });
    L.forEach(x => { if(x.at <= Date.now() && !x.told){ x.told = 1; ch = true; shrToast((x.w ? 'هنوز پاسخی نیامده: ' : 'یادآوری پیام: ') + (x.t || '').slice(0, 60)); } });
    if(ch){ cm4Set('Rem', L); chtPaint(); }
  }
  setInterval(cmRemTick, 30000); setTimeout(cmRemTick, 6000);
  /* وضعیت زندهٔ سند */
  function cmDocSt(k, id){
    try{
      if(k === 'task'){ const r = (tasksAll || []).find(x => String(pick(x,T.id)) === String(id)); return r ? (taskStatus(r).t || taskStatus(r).label || '') : ''; }
      if(k === 'ib'){ const o = ib.list.find(x => x.id === id); return o ? (ibStOf(o) || [])[0] || '' : ''; }
      const a = (adminAll || []).find(x => x.kind === k && String(pick(x.row,AD.id)) === String(id)); if(!a) return '';
      const rv = String(effectiveReview(a.row) || ''), nt = String(admNotify(k, a.row) || '');
      return rv && rv !== 'در حال تنظیم' ? rv : (nt || rv);
    }catch(e){ return ''; }
  }

  /* همهٔ عکس، فایل، صدا و سندهای یک گفت‌وگو، تازه‌ترین اول */
  const chtAud = a => /^(m4a|mp3|ogg|oga|wav|aac|opus)$/i.test(String(a.ext || '')) || /^voice-/.test(String(a.name || ''));
  const chtUrl = l => { const u = l.trim(); if(!/^(https?:\/\/|s3b?:)/.test(u)) return null; try{ return attachList(u)[0] || null; }catch(e){ return null; } };
  function chtFiles(L){
    const out = {img: [], file: [], voice: [], doc: []}, seen = new Set();
    L.forEach(r => { if(chtGone(r)) return; const sp = umSplit(chtParse(chtMsg(r)).s), from = pick(r,N.from), t = msgT(r);
      sp.refs.forEach(x => { const k = x.k + '|' + x.id; if(!seen.has(k)){ seen.add(k); out.doc.push({x, from, t}); } });
      sp.text.split('\n').forEach(l => { const a = chtUrl(l); if(a) out[chtAud(a) ? 'voice' : ATT_KIND(a.ext) === 'img' ? 'img' : 'file'].push({a, from, t}); }); });
    Object.keys(out).forEach(k => out[k].reverse());
    return out;
  }
  /* پیام ← کار: فرم ابلاغ با عنوان و شرح از همین پیام */
  function cmToTask(r){
    const sp = umSplit(chtParse(chtMsg(r)).s), ref = sp.refs.map(x => umLive(x.k, x.id) || x.t).filter(Boolean).join('، '), note = cmPreview(sp.text).replace(/\s+/g, ' ').trim(), txt = note || ref;
    chtAway();
    try{ window.h3Dispatch({dataset: {h3ab: 'general'}}); }catch(e){ return; }
    let n = 0; const fill = () => { const t = document.getElementById('abTitle'), d = document.getElementById('abNote');
      if(!t){ if(++n < 20) setTimeout(fill, 120); return; }
      if(!t.value.trim()){ t.value = txt.length > 80 ? txt.slice(0, 80) + '…' : txt; t.dispatchEvent(new Event('input', {bubbles: true})); }
      if(d && !d.value.trim()){ d.value = 'از پیام ' + (pick(r,N.from) || '') + ' (' + (clockOf(pick(r,N.time)) || '') + '): ' + note + (ref ? (note ? '، ' : '') + 'سند: ' + ref : ''); d.dispatchEvent(new Event('input', {bubbles: true})); }
      try{ t.focus(); }catch(e){} };
    setTimeout(fill, 150);
  }
