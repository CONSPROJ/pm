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

  let lastChatSig = '';
  function renderMessages(withName){
    const box = document.getElementById('msgList');
    const me = activeUserName();
    let list;
    // اعلان‌های خودکار سامانه فقط در زنگوله دیده می‌شوند، نه در پیام‌ها
    /* فقط پیام واقعی؛ تلنگر، نظر، یادآور و اعلان‌های سیستمی در زنگوله‌اند */
    const notSystem = r => pick(r,N.kind) === MSG_KIND;
    if(isRoom(withName)){
      list = allMessages.filter(r => pick(r,N.to) === withName && notSystem(r));
      const cmb = document.getElementById('chatModal'); if(cmb && !cmb.hidden && !document.hidden) roomSeen(withName);
    }else{
      list = allMessages.filter(r =>
        notSystem(r) && !isRoom(pick(r,N.to)) &&
        (nameKey(pick(r,N.to)) === nameKey(me) || nameKey(pick(r,N.from)) === nameKey(me)));
      if(withName){
        const wk = chatKey(withName);
        list = list.filter(r =>
          chatKey(pick(r,N.to)) === wk || chatKey(pick(r,N.from)) === wk);
      }
    }
    // از قدیمی به تازه مرتب می‌شود تا تازه‌ترین پیام پایین بنشیند
    const tOf = r => { const t = Date.parse(String(pick(r,N.time) || '')); return isNaN(t) ? 0 : t; };
    list = list.slice().sort((a,b) => (tOf(a) - tOf(b)) || ((+pick(a,N.id) || 0) - (+pick(b,N.id) || 0)));

    // اگر چیزی عوض نشده، صفحه دست‌نخورده می‌ماند (بدون پرش و لرزش)
    const sig = String(withName || '*') + '#' + list.length + '#'
      + list.map(r => String(pick(r,N.id)) + (pick(r,N.state) === 'خوانده‌شده' ? '1' : '0') + (function(t){ let h = 0; for(let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return '.' + h; })(String(pick(r,N.msg) || ''))).join(',')
      + '#' + list.map(r => { const x = reactCache.get(String(pick(r,N.id)));
          return x ? [x.like.size, x.dislike.size, ...Array.from(x.emo, ([k, m]) => k + m.size)].join('.') : ''; }).join(',');
    const had = box.querySelector('.chat-wrap');
    if(had && sig === lastChatSig) return;

    // اگر کاربر بالا رفته و در حال خواندن است، به زور پایین نمی‌بریمش
    const prev = document.getElementById('chatWrap');
    const stick = !prev || (prev.scrollHeight - prev.scrollTop - prev.clientHeight) < 80;

    lastChatSig = sig;
    box.innerHTML = cmPinBarHtml(withName) + (list.length
      ? '<div class="chat-wrap" id="chatWrap">' + chatListHtml(list) + '</div>'
      : '<div class="chat-wrap cm-none" id="chatWrap"><div class="cm-hello">'
        + '<span>👋</span><b>هنوز پیامی رد و بدل نشده</b>'
        + '<small>اولین پیام را بنویسید؛ با Enter فرستاده می‌شود. با @ از کسی نام ببرید و با # سند پیوست کنید.</small></div></div>');
    const cw = document.getElementById('chatWrap');
    if(cw && stick) cw.scrollTop = cw.scrollHeight;
    try{ cmAfterRender(withName, cw); cmFilesPaint(); }catch(e){}
  }

  /* جداکنندهٔ روز و پشت‌سرهم بودن پیام‌های یک نفر */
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
  function chatListHtml(list){
    let out = '', lastDay = '', lastFrom = '', lastMin = -1;
    list.forEach(r => {
      const t = String(pick(r,N.time) || '');
      const day = chatDayOf(t);
      if(day !== lastDay){
        out += '<div class="chat-day"><span>' + esc(chatDayLabel(t)) + '</span></div>';
        lastDay = day; lastFrom = '';
      }
      const from = nameKey(pick(r,N.from));
      const cm = (typeof clockOf === 'function') ? String(clockOf(t) || '') : '';
      const mm = /(\d+):(\d+)/.exec(toEn(cm));
      const mins = mm ? (+mm[1]) * 60 + (+mm[2]) : -1;
      const cont = from === lastFrom && mins >= 0 && lastMin >= 0 && (mins - lastMin) <= 10;
      let row = msgRowHtml(r);
      const nf = cm4.nf;
      if(nf && String(pick(r,N.id)) === nf.id){ out += '<div class="chat-new"><span>' + toFa(nf.n) + ' پیام تازه' + (nf.at ? ' · ' + toFa(nf.at) + ' اشاره به شما' : '') + '</span></div>'; lastFrom = ''; }
      else if(cont) row = row.replace('<div class="chat-row', '<div class="chat-row cont');
      out += row;
      lastFrom = from; lastMin = mins;
    });
    return out;
  }

  /* حباب موقتِ پیام تازه: بی‌درنگ دیده می‌شود، بعد جای خود را به ردیف واقعی می‌دهد */
  function appendPendingBubble(text){
    const cw = document.getElementById('chatWrap');
    if(!cw) return null;
    const el = document.createElement('div');
    el.className = 'chat-row out pending';
    el.innerHTML = avatarHtml(activeUserName(), 'chat', true)
      + '<div class="bubble mine">' + cmBodyHtml(text)
      + '<div class="b-meta"><span class="b-sending">در حال ارسال…</span></div></div>';
    cw.appendChild(el);
    cw.scrollTop = cw.scrollHeight;
    return el;
  }

  /* لمس حباب: واکنش و ویرایش/حذف نمایان می‌شود (روی رایانه با رفتن موس) */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#msgList .bubble');
    if(!b || e.target.closest('button, a')) return;
    document.querySelectorAll('#msgList .bubble.sel').forEach(x => { if(x !== b) x.classList.remove('sel'); });
    b.classList.toggle('sel');
  });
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
  /* ====== پیام‌ها: فیلتر، ستاره، اشاره، یادآوری، سنجاق، نقل‌قول و خلاصهٔ پیام‌ها ======
     ستاره‌دار کردن گفت‌وگو، سنجاق پیام و یادآوری برای هر کاربر روی همین دستگاه می‌ماند
     (مثل خوانده‌شدن اتاق‌ها)؛ پاسخ با نقل‌قول یک خط «⟦re:شناسه:فرستنده:متن⟧» در خود پیام است. */
  const CMI = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const CM_IC = {
    reply: CMI('<path d="M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z"/>'),
    rem: CMI('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M5 3L2 6M19 3l3 3"/>'),
    pin: CMI('<path d="M12 17v5"/><path d="M9 3h6l-1 6 4 4H6l4-4z"/>'),
    task: CMI('<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
    star: CMI('<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>'),
    clip: CMI('<path d="M21 11.5l-8.6 8.6a5.5 5.5 0 01-7.8-7.8l8.6-8.6a3.7 3.7 0 015.2 5.2l-8.6 8.6a1.8 1.8 0 01-2.6-2.6l7.9-7.9"/>'),
    at: CMI('<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 006 0v-1a10 10 0 10-4 8"/>'),
    doc: CMI('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'),
    ppl: CMI('<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0112 0"/><path d="M16 4.6a3.2 3.2 0 010 6.2M18 20a6 6 0 00-2.5-4.9"/>'),
    msg: CMI('<path d="M20 14.5a2 2 0 01-2 2H8.5L4 20V6a2 2 0 012-2h12a2 2 0 012 2z"/>'),
    dot: CMI('<circle cx="12" cy="12" r="4"/>'),
    x: CMI('<path d="M6 6l12 12M18 6L6 18"/>'),
    ok: CMI('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    down: CMI('<path d="M12 5v14M6 13l6 6 6-6"/>'),
    plus: CMI('<path d="M12 5v14M5 12h14"/>'),
    grp: CMI('<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0112 0"/><path d="M19 8v6M16 11h6"/>')
  };
  const cm4 = {f: '', nf: null, ft: 'all', fq: ''};
  const CM4_K = k => pjLs('siteLogM.chat' + k + '.' + nameKey(activeUserName()));
  const cm4Get = (k, d) => { try{ const v = JSON.parse(localStorage.getItem(CM4_K(k)) || 'null'); return v == null ? d : v; }catch(e){ return d; } };
  const cm4Set = (k, v) => { try{ localStorage.setItem(CM4_K(k), JSON.stringify(v)); }catch(e){} };
  /* گفت‌وگوهای ستاره‌دار (بالای فهرست)؛ گفت‌وگوی عمومی از اول ستاره دارد */
  const cmStarKey = p => isRoom(p) ? p : chatKey(p);
  const cmStars = () => { const v = cm4Get('Star', null); return Array.isArray(v) ? v : [PUBLIC_ROOM]; };
  const cmIsStar = p => cmStars().some(x => cmStarKey(x) === cmStarKey(p));
  function cmStarToggle(p){ const L = cmStars(), on = cmIsStar(p); cm4Set('Star', on ? L.filter(x => cmStarKey(x) !== cmStarKey(p)) : L.concat([p])); return !on; }
  /* پیام سنجاق‌شدهٔ هر گفت‌وگو و یادآوری‌ها */
  const cmMPins = () => { const v = cm4Get('MPin', {}); return v && typeof v === 'object' ? v : {}; };
  const cmRems = () => { const v = cm4Get('Rem', []); return Array.isArray(v) ? v : []; };
  const cmRemOf = id => cmRems().find(x => String(x.id) === String(id));
  /* نام‌های من (نام کامل و نام کوتاهِ همان شخص) برای پیدا کردن «@» */
  let cmMeN = {k: '', t: 0, L: []};
  function cmMeNames(){
    const me = activeUserName();
    if(cmMeN.k !== me || Date.now() - cmMeN.t > 8000){ let L = []; try{ L = listNames(); }catch(e){} const mk = chatKey(me); cmMeN = {k: me, t: Date.now(), L: Array.from(new Set([me].concat(L.filter(n => chatKey(n) === mk)))).filter(Boolean)}; }
    return cmMeN.L;
  }
  function cmAtMe(r){
    const s = String(pick(r,N.msg) || ''); if(s.indexOf('@') === -1) return false;
    if(nameKey(pick(r,N.from)) === nameKey(activeUserName())) return false;
    return cmMeNames().some(n => s.indexOf('@' + n) !== -1);
  }
  /* پیام تازه (خوانده‌نشده) برای من؟ اتاق‌ها با زمان آخرین بازدید، پیام شخصی با وضعیت خودش */
  function cmIsNew(r){
    const me = activeUserName(), to = pick(r,N.to);
    if(nameKey(pick(r,N.from)) === nameKey(me) || String(pick(r,N.msg) || '') === MSG_DELETED) return false;
    if(isRoom(to)) return msgT(r) > (+crMap()[to] || 0);
    return chatKey(to) === chatKey(me) && pick(r,N.state) !== 'خوانده‌شده';
  }
  /* پیام‌های یک گفت‌وگو، از قدیم به تازه */
  function cmConvMsgs(p){
    const mk = chatKey(activeUserName()); let L;
    if(isRoom(p)) L = (allMessages || []).filter(r => pick(r,N.kind) === MSG_KIND && pick(r,N.to) === p);
    else{ const k = chatKey(p); L = (allMessages || []).filter(r => { if(pick(r,N.kind) !== MSG_KIND || isRoom(pick(r,N.to))) return false; const a = chatKey(pick(r,N.from)), b = chatKey(pick(r,N.to)); return (a === k && b === mk) || (a === mk && b === k); }); }
    return L.slice().sort((a, b) => (msgT(a) - msgT(b)) || ((+pick(a,N.id) || 0) - (+pick(b,N.id) || 0)));
  }
  /* همهٔ گفت‌وگوهای من با آخرین پیام، شمار تازه‌ها و اشاره‌ها */
  function cmConvs(names){
    const me = activeUserName(), mk = chatKey(me), M = new Map(), canon = new Map();
    (names || []).forEach(n => canon.set(chatKey(n), n));
    const add = (p, kind) => { const k = cmStarKey(p); if(!M.has(k)) M.set(k, {p, kind, last: null, t: 0, n: 0, at: 0}); return M.get(k); };
    add(PUBLIC_ROOM, 'pub');
    chatGroups.forEach(g => { if(grpMine(g)) add(GRP_P + g.id, 'grp'); });
    (allMessages || []).forEach(r => {
      if(pick(r,N.kind) !== MSG_KIND) return;
      const to = pick(r,N.to), from = pick(r,N.from); let c;
      if(isRoom(to)){ c = M.get(to); if(!c) return; }
      else{ const mine = chatKey(from) === mk, theirs = chatKey(to) === mk; if(mine === theirs) return; const who = mine ? to : from; if(!who) return; c = add(canon.get(chatKey(who)) || who, 'dm'); }
      const t = msgT(r); if(t >= c.t){ c.t = t; c.last = r; }
      if(cmIsNew(r)){ c.n++; if(cmAtMe(r)) c.at++; }
    });
    return Array.from(M.values());
  }
  /* زمان کوتاه کنار گفت‌وگو: امروز ساعت، دیروز، این هفته نام روز، بعد تاریخ */
  function cmWhen(t){
    if(!t) return '';
    const d = new Date(t), n = new Date(), d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
    if(t >= d0) return toFa(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'));
    if(t >= d0 - 864e5) return 'دیروز';
    if(t >= d0 - 6 * 864e5){ try{ return d.toLocaleDateString('fa-IR', {weekday: 'long'}); }catch(e){} }
    const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()); return toFa(j[1] + '/' + j[2]);
  }
  function cmAgo(t){
    const m = Math.max(0, Math.round((Date.now() - t) / 60000));
    return m < 1 ? 'همین حالا' : m < 60 ? toFa(m) + ' دقیقه پیش' : m < 1440 ? toFa(Math.round(m / 60)) + ' ساعت پیش' : toFa(Math.round(m / 1440)) + ' روز پیش';
  }
  const cmShortName = n => String(n || '').replace(/^(آقای|خانم|مهندس|دکتر)\s+/, '');
  /* نقل‌قول */
  function cmReSplit(msg){
    let re = null;
    const s = String(msg || '').replace(/^⟦re:([^:⟧]*):([^:⟧]*):([^⟧]*)⟧\n?/m, (m0, id, f, t) => { re = {id, f, t}; return ''; });
    return {re, s};
  }
  const cmReTok = (id, from, t) => '⟦re:' + String(id).replace(/[:⟧\n]/g, '') + ':' + String(from || '').replace(/[:⟦⟧\n]/g, ' ') + ':' + String(t || '').replace(/[⟦⟧\n]/g, ' ').slice(0, 90) + '⟧';
  /* @نام در متن پیام پررنگ می‌شود (نام خودم رنگی‌تر) */
  function cmAtHl(h){
    if(h.indexOf('@') === -1) return h;
    let L = []; try{ L = listNames().slice().sort((a, b) => b.length - a.length); }catch(e){}
    const keep = [], mk = chatKey(activeUserName());
    L.forEach(n => { const k = '@' + esc(n); if(h.indexOf(k) === -1) return; h = h.split(k).join('\u0001' + keep.length + '\u0002'); keep.push('<b class="b-at' + (chatKey(n) === mk ? ' me' : '') + '">' + k + '</b>'); });
    return keep.length ? h.replace(/\u0001(\d+)\u0002/g, (m0, i) => keep[+i]) : h;
  }
  /* ابزارهای هر پیام: پاسخ، یادآوری، سنجاق، فعالیت */
  function cmToolsHtml(r){
    const id = esc(pick(r,N.id)), rm = cmRemOf(pick(r,N.id)), pinned = Object.values(cmMPins()).some(v => String(v) === String(pick(r,N.id)));
    let canTask = false; try{ canTask = can('task.general'); }catch(e){}
    return '<span class="b-tools" role="toolbar" aria-label="کارهای پیام">'
      + '<button type="button" data-cmre="' + id + '" title="پاسخ" aria-label="پاسخ">' + CM_IC.reply + '</button>'
      + '<button type="button" data-cmrem="' + id + '" class="' + (rm ? 'on' : '') + '" title="' + (rm ? 'یادآوری گذاشته شده' : 'یادآوری بعداً') + '" aria-label="یادآوری بعداً">' + CM_IC.rem + '</button>'
      + '<button type="button" data-cmpin="' + id + '" class="' + (pinned ? 'on' : '') + '" title="' + (pinned ? 'برداشتن سنجاق' : 'سنجاق در بالای گفت‌وگو') + '" aria-label="سنجاق">' + CM_IC.pin + '</button>'
      + (canTask ? '<button type="button" data-cmtask="' + id + '" title="ساختن فعالیت از این پیام" aria-label="ساختن فعالیت">' + CM_IC.task + '</button>' : '')
      + '</span>';
  }
  /* نوار پیام سنجاق‌شده بالای گفت‌وگو */
  function cmPinBarHtml(p){
    const id = cmMPins()[cmStarKey(p)]; if(!id) return '';
    const r = (allMessages || []).find(x => String(pick(x,N.id)) === String(id)); if(!r || String(pick(r,N.msg) || '') === MSG_DELETED) return '';
    const txt = cmPreview(String(pick(r,N.msg) || ''));
    return '<div class="cm-pinbar"><button type="button" class="cmp-go" data-cmjump="' + esc(id) + '">' + CM_IC.pin + '<span><small>سنجاق‌شده · ' + esc(cmShortName(pick(r,N.from))) + '</small><b>' + esc(txt.length > 90 ? txt.slice(0, 90) + '…' : txt) + '</b></span></button>'
      + '<button type="button" class="cmp-x" data-cmpin="' + esc(id) + '" title="برداشتن سنجاق" aria-label="برداشتن سنجاق">' + CM_IC.x + '</button></div>';
  }
  /* پیام‌های تازه از کجا شروع شده‌اند (پیش از خوانده‌شدن) */
  function cmMarkNew(p){
    cm4.nf = null; if(!p) return;
    try{ const L = cmConvMsgs(p).filter(cmIsNew); if(L.length) cm4.nf = {p, id: String(pick(L[0],N.id)), n: L.length, at: L.filter(cmAtMe).length}; }catch(e){}
  }
  function cmAfterRender(p, cw){
    if(!cw) return;
    const nf = cm4.nf;
    if(nf && nf.p === p && !nf.done){ const dv = cw.querySelector('.chat-new'); if(dv){ nf.done = 1; if(dv.offsetTop - 8 < cw.scrollHeight - cw.clientHeight) cw.scrollTop = Math.max(0, dv.offsetTop - 8); } }
    cmJumpPaint(cw);
  }
  function cmJumpPaint(cw){
    cw = cw || document.getElementById('chatWrap'); const box = document.getElementById('msgList'); if(!cw || !box) return;
    let j = box.querySelector('.cm-jump');
    const far = cw.scrollHeight - cw.scrollTop - cw.clientHeight > 240;
    if(!far){ if(j) j.hidden = true; return; }
    if(!j){ box.insertAdjacentHTML('beforeend', '<button type="button" class="cm-jump" data-cmbottom="1" aria-label="رفتن به آخرین پیام">' + CM_IC.down + '<span></span></button>'); j = box.querySelector('.cm-jump'); }
    j.hidden = false;
  }
  /* خلاصهٔ پیام‌ها (به‌جای صفحهٔ خالی روی صفحهٔ پهن) */
  function cmDashHtml(names){
    const me = activeUserName(), C = cmConvs(names), now = Date.now();
    const unread = C.reduce((s, c) => s + c.n, 0), convN = C.filter(c => c.n).length;
    const atL = [];
    (allMessages || []).forEach(r => { if(pick(r,N.kind) === MSG_KIND && msgT(r) > now - 14 * 864e5 && String(pick(r,N.msg) || '') !== MSG_DELETED && cmAtMe(r)) atL.push(r); });
    atL.sort((a, b) => msgT(b) - msgT(a));
    const convOf = r => isRoom(pick(r,N.to)) ? pick(r,N.to) : (chatKey(pick(r,N.from)) === chatKey(me) ? pick(r,N.to) : pick(r,N.from));
    const roomName = p => p === PUBLIC_ROOM ? PUBLIC_ROOM : isGrp(p) ? ((grpOf(p) || {}).n || 'گروه') : p;
    const lastT = C.reduce((m, c) => Math.max(m, c.t || 0), 0);
    const hb = (k, ic, t, n, cls) => '<button type="button" class="cmd-hb' + (cls ? ' ' + cls : '') + '" data-cmf="' + k + '">' + ic + '<span>' + t + '</span>' + (n ? '<i>' + toFa(n) + '</i>' : '') + '</button>';
    const pill = unread ? '<em class="cmd-pl hot"><i></i><span>' + toFa(unread) + ' پیام خوانده‌نشده' + (convN ? ' در ' + toFa(convN) + ' گفت‌وگو' : '') + '</span></em>' : '<em class="cmd-pl ok"><i></i><span>همهٔ پیام‌ها خوانده شده</span></em>';
    const head = '<div class="cmd-h"><span class="cmd-hw" aria-hidden="true">' + CM_IC.msg + '</span><span class="cmd-hi">' + CM_IC.msg + '</span><div class="cmd-ht"><small>ارتباطات</small><h2>پیام‌ها</h2>'
      + '<p>' + ['گفت‌وگوها، اشاره‌ها و یادآوری‌های شما', lastT ? 'آخرین پیام ' + cmAgo(lastT) : ''].filter(Boolean).join(' · ') + '</p>' + pill + '</div>'
      + '<div class="cmd-ss">' + hb('new', CM_IC.msg, 'خوانده‌نشده', unread) + hb('at', CM_IC.at, 'اشاره‌ها', atL.length, atL.length ? 'hot' : '') + '</div></div>';
    const item = (attr, ava, t, s, side) => '<button type="button" class="cmd-i" ' + attr + '>' + ava + '<span class="cmd-it"><b>' + t + '</b><small>' + s + '</small></span>' + (side || '') + '</button>';
    const card = (cls, ic, t, n, body, empty) => '<section class="cmd-c ' + cls + '"><header><span class="cmd-ci">' + ic + '</span><b>' + t + '</b>' + (n ? '<i>' + toFa(n) + '</i>' : '') + '</header>' + (body || '<p class="cmd-0">' + empty + '</p>') + '</section>';
    /* اشاره به شما */
    const atH = atL.slice(0, 3).map(r => { const p = convOf(r), txt = cmPreview(cmReSplit(String(pick(r,N.msg) || '')).s);
      return item('data-person-pick="' + esc(p) + '"', avatarHtml(pick(r,N.from), '', true), esc(roomName(p)), esc(cmShortName(pick(r,N.from)).split(' ').slice(-1)[0] + ': ' + (txt.length > 52 ? txt.slice(0, 52) + '…' : txt)), '<em class="cmd-t">' + cmWhen(msgT(r)) + '</em>'); }).join('');
    /* یادآوری‌ها */
    const R = cmRems().slice().sort((a, b) => a.at - b.at);
    const remH = R.slice(0, 3).map(x => { const due = x.at <= now;
      return item('data-cmremgo="' + esc(x.id) + '"', '<span class="cmd-ri' + (due ? ' due' : '') + '">' + CM_IC.rem + '</span>', esc(x.t || 'پیام'), esc((x.from ? cmShortName(x.from) + ' · ' : '') + (due ? 'الان' : cmRemWhen(x.at))), '<em class="cmd-t' + (due ? ' due' : '') + '">' + (due ? 'رسیده' : '') + '</em>'); }).join('');
    /* اسنادی که درباره‌شان حرف زده شد (۳۰ روز اخیر) */
    const D = new Map();
    (allMessages || []).forEach(r => { if(pick(r,N.kind) !== MSG_KIND || msgT(r) < now - 30 * 864e5) return; const to = pick(r,N.to); if(isGrp(to) && !grpMine(grpOf(to))) return;
      if(!isRoom(to) && chatKey(to) !== chatKey(me) && chatKey(pick(r,N.from)) !== chatKey(me)) return;
      umSplit(cmReSplit(String(pick(r,N.msg) || '')).s).refs.forEach(x => { const k = x.k + '|' + x.id, o = D.get(k) || {x, n: 0, c: new Set(), t: 0}; o.n++; o.c.add(convOf(r)); o.t = Math.max(o.t, msgT(r)); D.set(k, o); }); });
    const DL = Array.from(D.values()).sort((a, b) => b.n - a.n || b.t - a.t);
    const docH = DL.slice(0, 3).map(o => { const st = cmDocSt(o.x.k, o.x.id);
      return item('data-umgo="' + esc(o.x.k + '|' + o.x.id) + '"', '<span class="cmd-di k-' + esc(o.x.k) + '">' + CM_IC.doc + '</span>', esc(umLive(o.x.k, o.x.id) || o.x.t || UM_KL(o.x.k)), esc(UM_KL(o.x.k) + ' · ' + toFa(o.n) + ' پیام' + (o.c.size > 1 ? ' در ' + toFa(o.c.size) + ' گفت‌وگو' : '')), st ? '<em class="cmd-st">' + esc(st) + '</em>' : ''); }).join('');
    /* آنلاین */
    const onl = (names || []).filter(n => (presOf(n) || {}).on);
    const onH = onl.length ? '<div class="cmd-on">' + onl.slice(0, 12).map(n => '<button type="button" class="cmd-o" data-person-pick="' + esc(n) + '" title="' + esc(n) + '"><span class="cmd-oa">' + avatarHtml(n, 'lg', true) + '<i class="pres-dot"></i></span><b>' + esc(cmShortName(n).split(' ').slice(-1)[0]) + '</b><small>' + esc(roleOf(n) || '') + '</small></button>').join('') + '</div>' : '';
    return '<div class="cmd">' + head
      + '<div class="cmd-g">'
      + card('c-at', CM_IC.at, 'اشاره به شما', atL.length, atH, 'در دو هفتهٔ اخیر کسی با @ از شما نام نبرده.')
      + card('c-rem', CM_IC.rem, 'یادآوری‌های پیام', R.length, remH, 'روی هر پیام «یادآوری بعداً» را بزنید تا این‌جا بیاید.')
      + card('c-doc', CM_IC.doc, 'اسناد در گفت‌وگوها', DL.length, docH, 'با دکمهٔ پیوست یا تایپ # سند را در پیام بفرستید.')
      + '</div>'
      + card('c-on', CM_IC.ppl, 'آنلاین الان', onl.length, onH, 'الان کسی آنلاین نیست؛ پیام‌ها می‌رسد و با باز کردن سامانه دیده می‌شود.')
      + '</div>';
  }
  function cmRemWhen(at){
    const d = new Date(at), n = new Date(), d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
    const hm = toFa(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'));
    return (at < d0 + 864e5 ? 'امروز ' : at < d0 + 2 * 864e5 ? 'فردا ' : cmWhen(at) + ' ') + 'ساعت ' + hm;
  }
  /* وضعیت زندهٔ سند برای کارت پیوست */
  function cmDocSt(k, id){
    try{
      if(k === 'task'){ const r = (tasksAll || []).find(x => String(pick(x,T.id)) === String(id)); return r ? (taskStatus(r).t || taskStatus(r).label || '') : ''; }
      if(k === 'ib'){ const o = ib.list.find(x => x.id === id); return o ? (ibStOf(o) || [])[0] || '' : ''; }
      const a = (adminAll || []).find(x => x.kind === k && String(pick(x.row,AD.id)) === String(id)); if(!a) return '';
      const rv = String(effectiveReview(a.row) || ''), nt = String(admNotify(k, a.row) || '');
      return rv && rv !== 'در حال تنظیم' ? rv : (nt || rv);
    }catch(e){ return ''; }
  }
  /* پنجرهٔ پیوست‌های همین گفت‌وگو */
  function cmFilesData(p){
    const out = {img: [], file: [], voice: [], doc: []};
    cmConvMsgs(p).forEach(r => {
      const m = String(pick(r,N.msg) || ''); if(m === MSG_DELETED) return;
      const from = pick(r,N.from), sp = umSplit(cmReSplit(m).s);
      sp.refs.forEach(x => out.doc.push({x, from}));
      sp.text.split('\n').forEach(l => { const u = l.trim(); if(!/^(https?:\/\/|s3b?:)/.test(u)) return; let a = null; try{ a = attachList(u)[0]; }catch(e){} if(!a) return;
        const k = /^(m4a|mp3|webm|ogg|oga|wav|aac|opus)$/i.test(String(a.ext || '')) ? 'voice' : ATT_KIND(a.ext) === 'img' ? 'img' : 'file'; out[k].push({a, from}); });
    });
    Object.keys(out).forEach(k => out[k].reverse());
    return out;
  }
  function cmFilesPaint(){
    const box = document.getElementById('cmFiles'); if(!box || box.hidden) return;
    const p = (document.getElementById('msgTo') || {value: ''}).value.trim(), D = cmFilesData(p), q = normName(cm4.fq || ''), tab = cm4.ft || 'all';
    const okQ = s => !q || normName(s).indexOf(q) !== -1;
    const img = D.img.filter(o => okQ(o.a.name + ' ' + o.from)), file = D.file.filter(o => okQ(o.a.name + ' ' + o.from)), voice = D.voice.filter(o => okQ('صوتی ' + o.from)), doc = D.doc.filter(o => okQ((umLive(o.x.k, o.x.id) || o.x.t || '') + ' ' + UM_KL(o.x.k) + ' ' + o.from));
    const T = [['all', 'همه', img.length + file.length + voice.length + doc.length], ['img', 'عکس', img.length], ['file', 'فایل و صدا', file.length + voice.length], ['doc', 'سند', doc.length]];
    const sec = (k, t, h) => (tab === 'all' || tab === k) && h ? '<div class="cmf-sec"><small>' + t + '</small>' + h + '</div>' : '';
    const imgH = img.length ? '<div class="cmf-grid" data-fvl="' + esc(img.map(o => o.a.full).join('\n')) + '" data-fvtitle="عکس‌های گفت‌وگو">' + img.map((o, i) => '<button type="button" class="b-img" data-fv="' + i + '" title="' + esc(o.a.name) + '">' + (attThumb(o.a) || '<span class="b-imgx">' + esc(o.a.name) + '</span>') + '</button>').join('') + '</div>' : '';
    const fileH = (file.length ? '<div class="b-files up-list">' + file.map(o => attachItemHtml(o.a, false)).join('') + '</div>' : '')
      + voice.map(o => { const a = o.a, sec0 = (String(a.name || '').match(/-(\d+)s\./) || [])[1];
        return '<div class="cmf-v"><small>' + esc(cmShortName(o.from)) + '</small><div class="b-voice" data-vfull="' + esc(a.full || '') + '" data-vkey="' + esc(a.key || '') + '" data-vslot="' + (a.slot || 1) + '" data-vname="' + esc(a.name || '') + '">'
          + '<button type="button" class="bv-play" aria-label="پخش"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></button>'
          + '<span class="bv-bar"><i></i></span><span class="bv-t">' + (sec0 ? toFa(Math.floor(sec0 / 60)) + ':' + toFa(String(sec0 % 60).padStart(2, '0')) : 'صدا') + '</span></div></div>'; }).join('');
    const seen = new Set(), docH = doc.filter(o => { const k = o.x.k + '|' + o.x.id; if(seen.has(k)) return false; seen.add(k); return true; }).map(o => umCardHtml(o.x)).join('');
    const body = sec('img', 'عکس‌ها', imgH) + sec('file', 'فایل‌ها و پیام‌های صوتی', fileH) + sec('doc', 'اسناد پیوست‌شده', docH ? '<div class="um-cards">' + docH + '</div>' : '');
    box.innerHTML = '<div class="cmf-h"><b>' + CM_IC.clip + 'پیوست‌های این گفت‌وگو</b><button type="button" class="cmf-x" data-cmfiles="0" aria-label="بستن">' + CM_IC.x + '</button></div>'
      + '<div class="cmf-tb"><div class="cmf-seg" role="tablist">' + T.map(o => '<button type="button" role="tab" aria-selected="' + (tab === o[0]) + '" class="' + (tab === o[0] ? 'on' : '') + '" data-cmft="' + o[0] + '">' + o[1] + (o[2] ? '<i>' + toFa(o[2]) + '</i>' : '') + '</button>').join('') + '</div>'
      + '<label class="cmf-q">' + CMI('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>') + '<input type="search" id="cmFilesQ" placeholder="جست‌وجوی نام فایل، سند یا فرستنده…" value="' + esc(cm4.fq || '') + '" autocomplete="off"></label></div>'
      + '<div class="cmf-b">' + (body || '<div class="cmf-0">' + CM_IC.clip + '<b>' + (q ? 'چیزی با این جست‌وجو پیدا نشد' : 'هنوز پیوستی در این گفت‌وگو نیست') + '</b><small>عکس، فایل، پیام صوتی و اسنادی که این‌جا فرستاده شود، همه در این صفحه جمع می‌شود.</small></div>') + '</div>';
  }
  function cmFilesShow(on){
    const main = document.getElementById('msgChatWrap'); if(!main) return;
    let box = document.getElementById('cmFiles');
    if(!box){ box = document.createElement('div'); box.id = 'cmFiles'; box.className = 'cm-files'; box.hidden = true; main.appendChild(box); }
    box.hidden = !on; main.classList.toggle('files-on', on); const b = document.querySelector('[data-cmfiles="1"]'); if(b) b.classList.toggle('on', on);
    if(on){ cmFilesPaint(); }
  }
  /* یادآوری: انتخاب زمان */
  function cmRemOpts(){
    const n = new Date(), H = n.getHours();
    const at = (d, h, m) => { const x = new Date(n.getFullYear(), n.getMonth(), n.getDate() + d, h, m || 0); return x.getTime(); };
    const L = [['یک ساعت دیگر', Date.now() + 3600e3]];
    if(H < 16) L.push(['امروز عصر · ساعت ۱۷', at(0, 17)]); else L.push(['سه ساعت دیگر', Date.now() + 3 * 3600e3]);
    L.push(['فردا صبح · ساعت ۸', at(1, 8)]);
    L.push(['دو روز دیگر · ساعت ۸', at(2, 8)]);
    return L;
  }
  function cmPop(anchor, html){
    cmPopClose();
    const pop = document.createElement('div'); pop.className = 'cm-pop'; pop.id = 'cmPop'; pop.setAttribute('role', 'menu'); pop.innerHTML = html;
    const host = document.getElementById('msgChatWrap') || document.body; host.appendChild(pop);
    const r = anchor.getBoundingClientRect(), hr = host.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    let x = r.left - hr.left + r.width / 2 - pw / 2; x = Math.max(8, Math.min(x, hr.width - pw - 8));
    let y = r.bottom - hr.top + 6; if(y + ph > hr.height - 8) y = r.top - hr.top - ph - 6;
    pop.style.left = x + 'px'; pop.style.top = Math.max(8, y) + 'px';
    return pop;
  }
  function cmPopClose(){ const p = document.getElementById('cmPop'); if(p) p.remove(); }
  function cmRemSet(id, at){
    const r = (allMessages || []).find(x => String(pick(x,N.id)) === String(id)); if(!r) return;
    const me = activeUserName(), to = pick(r,N.to), p = isRoom(to) ? to : (chatKey(pick(r,N.from)) === chatKey(me) ? to : pick(r,N.from));
    const txt = cmPreview(cmReSplit(String(pick(r,N.msg) || '')).s);
    cm4Set('Rem', cmRems().filter(x => String(x.id) !== String(id)).concat([{id: String(id), p, at, t: txt.slice(0, 80), from: pick(r,N.from) || ''}]));
  }
  function cmRemDone(id){ cm4Set('Rem', cmRems().filter(x => String(x.id) !== String(id))); }
  /* رسیدن یادآوری: یک بار خبر کوچک و بالای فهرست گفت‌وگوها */
  function cmRemTick(){
    if(!activeUserName()) return;
    const L = cmRems(); let ch = false;
    L.forEach(x => { if(x.at <= Date.now() && !x.told){ x.told = 1; ch = true; try{ shrToast('یادآوری پیام: ' + (x.t || '').slice(0, 60)); }catch(e){} } });
    if(ch){ cm4Set('Rem', L); try{ const bg = document.getElementById('chatModal'); if(bg && !bg.hidden) renderPeoplePicker(''); }catch(e){} }
  }
  setInterval(cmRemTick, 30000); setTimeout(cmRemTick, 6000);
  /* رفتن به یک پیام در گفت‌وگو و درخشیدن کوتاه */
  function cmFlash(id){
    const row = document.querySelector('#msgList .chat-row[data-mid="' + (window.CSS && CSS.escape ? CSS.escape(String(id)) : String(id)) + '"]'); if(!row) return false;
    try{ row.scrollIntoView({block: 'center', behavior: 'smooth'}); }catch(e){ row.scrollIntoView(); }
    row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash'); setTimeout(() => row.classList.remove('flash'), 1800);
    return true;
  }
  /* پاسخ با نقل‌قول: نوار بالای کادر نوشتن */
  function cmReplySet(r){
    const bar = document.getElementById('cmReBar'); if(!bar) return;
    if(!r){ bar.hidden = true; bar.innerHTML = ''; delete bar.dataset.re; return; }
    const txt = cmPreview(cmReSplit(String(pick(r,N.msg) || '')).s);
    bar.dataset.re = cmReTok(pick(r,N.id), cmShortName(pick(r,N.from)), txt);
    bar.innerHTML = '<span class="crb-i">' + CM_IC.reply + '</span><span class="crb-t"><small>پاسخ به ' + esc(cmShortName(pick(r,N.from))) + '</small><b>' + esc(txt.length > 80 ? txt.slice(0, 80) + '…' : txt) + '</b></span><button type="button" class="crb-x" data-cmrex="1" aria-label="لغو پاسخ">' + CM_IC.x + '</button>';
    bar.hidden = false;
    const ta = document.getElementById('msgText'); if(ta) try{ ta.focus({preventScroll: true}); }catch(e){}
  }
  /* @: پیشنهاد نام هنگام نوشتن */
  function cmAtCands(q){
    const p = (document.getElementById('msgTo') || {value: ''}).value.trim(), me = activeUserName();
    let L = [];
    if(isGrp(p)) L = ((grpOf(p) || {}).m || []).slice();
    else if(p === PUBLIC_ROOM){ try{ L = listNames(); }catch(e){} }
    else if(p) L = [p];
    const seen = new Set(), v = normName(q || '');
    return L.filter(n => { const k = chatKey(n); if(!n || k === chatKey(me) || seen.has(k)) return false; seen.add(k); return !v || normName(n + ' ' + (roleOf(n) || '')).indexOf(v) !== -1; }).slice(0, 6);
  }
  function cmAtPaint(){
    const ta = document.getElementById('msgText'), pop = document.getElementById('cmAtPop'); if(!ta || !pop) return;
    const pos = ta.selectionStart != null ? ta.selectionStart : ta.value.length, before = ta.value.slice(0, pos);
    const m = /(^|\s)@([^\s@]{0,24})$/.exec(before);
    if(!m){ pop.hidden = true; return; }
    const L = cmAtCands(m[2]);
    if(!L.length){ pop.hidden = true; return; }
    pop.innerHTML = '<small>نام بردن از…</small>' + L.map((n, i) => '<button type="button" class="' + (i ? '' : 'on') + '" data-cmat="' + esc(n) + '">' + avatarHtml(n, '', true) + '<b>' + esc(n) + '</b><i>' + esc(roleOf(n) || '') + '</i></button>').join('');
    pop.hidden = false;
  }
  function cmAtPick(n){
    const ta = document.getElementById('msgText'), pop = document.getElementById('cmAtPop'); if(!ta) return;
    const pos = ta.selectionStart != null ? ta.selectionStart : ta.value.length, before = ta.value.slice(0, pos), after = ta.value.slice(pos);
    const b2 = before.replace(/@([^\s@]{0,24})$/, '@' + n + ' ');
    ta.value = b2 + after; const np = b2.length; try{ ta.setSelectionRange(np, np); ta.focus(); }catch(e){}
    if(pop) pop.hidden = true; ta.dispatchEvent(new Event('input'));
  }
  /* پیام ← فعالیت: فرم ابلاغ با عنوان و شرح از همین پیام */
  function cmToTask(id){
    const r = (allMessages || []).find(x => String(pick(x,N.id)) === String(id)); if(!r) return;
    const sp = umSplit(cmReSplit(String(pick(r,N.msg) || '')).s), refT = sp.refs.map(x => umLive(x.k, x.id) || x.t).filter(Boolean).join('، ');
    const txt = (cmPreview(sp.text) || refT).replace(/\s+/g, ' ').trim(), note = cmPreview(sp.text).replace(/\s+/g, ' ').trim() + (refT ? (sp.text.trim() ? ' — ' : '') + 'سند: ' + refT : '');
    const bg = document.getElementById('chatModal'); if(bg) bg.hidden = true;
    try{ window.h3Dispatch({dataset: {h3ab: 'general'}}); }catch(e){ return; }
    let n = 0; const fill = () => { const t = document.getElementById('abTitle'), d = document.getElementById('abNote');
      if(!t){ if(++n < 20) setTimeout(fill, 120); return; }
      if(!t.value.trim()){ t.value = txt.length > 80 ? txt.slice(0, 80) + '…' : txt; t.dispatchEvent(new Event('input', {bubbles: true})); }
      if(d && !d.value.trim()){ d.value = 'از پیام ' + (pick(r,N.from) || '') + ' (' + (clockOf(pick(r,N.time)) || '') + '): ' + note; d.dispatchEvent(new Event('input', {bubbles: true})); }
      try{ t.focus(); }catch(e){} };
    setTimeout(fill, 150);
  }
  /* رویدادهای پیام‌ها (۸۴۰) */
  document.addEventListener('click', e => {
    const t = e.target; if(!t || !t.closest) return;
    if(!t.closest('#chatModal')){ return; }
    const msgRow = id => (allMessages || []).find(x => String(pick(x,N.id)) === String(id));
    const cur = () => (document.getElementById('msgTo') || {value: ''}).value.trim();
    const redraw = () => { lastChatSig = ''; renderMessages(cur()); };
    if(!t.closest('#cmPop') && !t.closest('[data-cmrem]')) cmPopClose();
    const f = t.closest('[data-cmf]'); if(f){ const k = f.dataset.cmf; cm4.f = cm4.f === k ? '' : k; renderPeoplePicker(''); const pl = document.getElementById('msgPeople'); if(pl) pl.scrollTop = 0; return; }
    if(t.closest('[data-cmstar]')){ const on = cmStarToggle(cur()); const b = t.closest('[data-cmstar]'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.title = on ? 'برداشتن ستاره' : 'ستاره‌دار کردن؛ بالای فهرست می‌ماند'; renderPeoplePicker(''); try{ shrToast(on ? 'گفت‌وگو ستاره‌دار شد و بالای فهرست می‌ماند' : 'ستاره برداشته شد'); }catch(er){} return; }
    const fl = t.closest('[data-cmfiles]'); if(fl){ const box = document.getElementById('cmFiles'); cmFilesShow(fl.dataset.cmfiles === '1' && (!box || box.hidden)); return; }
    const ft = t.closest('[data-cmft]'); if(ft){ cm4.ft = ft.dataset.cmft; cmFilesPaint(); return; }
    const re = t.closest('[data-cmre]'); if(re){ e.stopPropagation(); const r = msgRow(re.dataset.cmre); if(r) cmReplySet(r); return; }
    if(t.closest('[data-cmrex]')){ cmReplySet(null); return; }
    const rm = t.closest('[data-cmrem]'); if(rm){ e.stopPropagation(); const id = rm.dataset.cmrem, has = cmRemOf(id);
      if(document.getElementById('cmPop') && document.getElementById('cmPop').dataset.for === id){ cmPopClose(); return; }
      const pop = cmPop(rm, '<small>یادآوری این پیام</small>' + cmRemOpts().map(o => '<button type="button" role="menuitem" data-cmremat="' + esc(id + '|' + o[1]) + '">' + CM_IC.rem + '<span>' + o[0] + '</span></button>').join('')
        + (has ? '<button type="button" role="menuitem" class="del" data-cmremdone="' + esc(id) + '">' + CM_IC.x + '<span>برداشتن یادآوری (' + esc(cmRemWhen(has.at)) + ')</span></button>' : ''));
      pop.dataset.for = id; return; }
    const ra = t.closest('[data-cmremat]'); if(ra){ const [id, at] = ra.dataset.cmremat.split('|'); cmRemSet(id, +at); cmPopClose(); redraw(); renderPeoplePicker(''); try{ shrToast('یادآوری گذاشته شد: ' + cmRemWhen(+at)); }catch(er){} return; }
    const rd = t.closest('[data-cmremdone]'); if(rd){ e.stopPropagation(); cmRemDone(rd.dataset.cmremdone); cmPopClose(); redraw(); renderPeoplePicker(''); cmPaintSide(); return; }
    const rg = t.closest('[data-cmremgo]'); if(rg){ const x = cmRemOf(rg.dataset.cmremgo); if(!x) return; if(x.at <= Date.now()) cmRemDone(x.id);
      showChatWith(x.p).then(() => setTimeout(() => cmFlash(x.id), 250)); renderPeoplePicker(''); return; }
    const pn = t.closest('[data-cmpin]'); if(pn){ e.stopPropagation(); const id = pn.dataset.cmpin, k = cmStarKey(cur()), M = cmMPins();
      if(String(M[k]) === String(id)) delete M[k]; else M[k] = String(id); cm4Set('MPin', M); redraw(); try{ shrToast(M[k] ? 'پیام بالای گفت‌وگو سنجاق شد' : 'سنجاق برداشته شد'); }catch(er){} return; }
    const tk = t.closest('[data-cmtask]'); if(tk){ e.stopPropagation(); cmToTask(tk.dataset.cmtask); return; }
    const jp = t.closest('[data-cmjump]'); if(jp){ e.preventDefault(); if(!cmFlash(jp.dataset.cmjump)) try{ shrToast('پیام اصلی در این گفت‌وگو پیدا نشد'); }catch(er){} return; }
    if(t.closest('[data-cmbottom]')){ const cw = document.getElementById('chatWrap'); if(cw) try{ cw.scrollTo({top: cw.scrollHeight, behavior: 'smooth'}); }catch(er){ cw.scrollTop = cw.scrollHeight; } return; }
    const at = t.closest('[data-cmat]'); if(at){ e.preventDefault(); cmAtPick(at.dataset.cmat); return; }
    const dp = t.closest('#cmDash [data-person-pick]'); if(dp){ showChatWith(dp.dataset.personPick); return; }
  });
  /* نشان «پرش به آخرین پیام» هنگام بالا رفتن در گفت‌وگو */
  document.addEventListener('scroll', e => { if(e.target && e.target.id === 'chatWrap') cmJumpPaint(e.target); }, true);
  /* نوشتن: @ برای نام بردن، # برای پیوست سند */
  document.addEventListener('input', e => {
    const ta = e.target; if(!ta) return;
    if(ta.id === 'cmFilesQ'){ cm4.fq = ta.value; const pos = ta.selectionStart; cmFilesPaint(); const n = document.getElementById('cmFilesQ'); if(n){ n.focus(); try{ n.setSelectionRange(pos, pos); }catch(er){} } return; }
    if(ta.id !== 'msgText') return;
    const pos = ta.selectionStart != null ? ta.selectionStart : ta.value.length;
    if(e.data === '#' && /(^|\s)#$/.test(ta.value.slice(0, pos))){
      ta.value = ta.value.slice(0, pos - 1) + ta.value.slice(pos); try{ ta.setSelectionRange(pos - 1, pos - 1); }catch(er){}
      const b = document.getElementById('cmRef'), p = document.getElementById('umPick'); if(b && p && p.hidden) b.click();
      setTimeout(() => { const q = document.querySelector('#umPick .um-q'); if(q) try{ q.focus(); }catch(er){} }, 60);
      return;
    }
    cmAtPaint();
  });
  document.addEventListener('keydown', e => {
    if(!e.target || e.target.id !== 'msgText') return;
    const pop = document.getElementById('cmAtPop'); if(!pop || pop.hidden) return;
    const L = Array.from(pop.querySelectorAll('[data-cmat]')); if(!L.length) return;
    let i = L.findIndex(b => b.classList.contains('on'));
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); e.stopPropagation(); i = (i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length; L.forEach((b, j) => b.classList.toggle('on', j === i)); return; }
    if(e.key === 'Enter' || e.key === 'Tab'){ e.preventDefault(); e.stopPropagation(); cmAtPick((L[i] || L[0]).dataset.cmat); return; }
    if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); pop.hidden = true; }
  }, true);
  /* ارسال: نقل‌قول بالای پیام می‌نشیند */
  document.addEventListener('click', e => {
    if(!e.target.closest || !e.target.closest('#msgSend')) return;
    const bar = document.getElementById('cmReBar'), ta = document.getElementById('msgText');
    if(bar && !bar.hidden && bar.dataset.re && ta && (ta.value.trim() || document.querySelector('#umPick:not([hidden]) .um-chip'))){ ta.value = bar.dataset.re + '\n' + ta.value.trim(); cmReplySet(null); }
    const ap = document.getElementById('cmAtPop'); if(ap) ap.hidden = true;
  }, true);
  function renderPeoplePicker(sel){
    const box = document.getElementById('msgPeople');
    if(!box) return;
    const me = activeUserName();
    /* یک نفر با دو نام («آقای فلانی» و «مهندس علی فلانی») یک گفت‌وگوست؛ نام کامل‌تر می‌ماند */
    const names = [];
    { const seenK = new Set(); listNames().filter(n => chatKey(n) !== chatKey(me))
        .sort((a, b) => (nameKey(b) === chatKey(b)) - (nameKey(a) === chatKey(a)) || b.length - a.length)
        .forEach(n => { const k = chatKey(n); if(seenK.has(k)) return; seenK.add(k); names.push(n); }); }
    // آخرین پیام هر گفت‌وگو، تا افرادِ دارای چت بالا بیایند
    const lastBy = new Map();   // nameKey -> {row, time}
    (allMessages || []).forEach(r => {
      if(pick(r,N.kind) !== MSG_KIND) return;
      const to = pick(r,N.to), from = pick(r,N.from);
      if(isRoom(to)) return;
      const mine = chatKey(from) === chatKey(me);
      const theirs = chatKey(to) === chatKey(me);
      if(!mine && !theirs) return;
      const who = mine ? to : from;
      const k = chatKey(who);
      if(!k) return;
      const t = String(pick(r,N.time) || '');
      const prev = lastBy.get(k);
      if(!prev || (Date.parse(t) || 0) > (Date.parse(prev.time) || 0)) lastBy.set(k, {row:r, time:t});
    });

    /* طرف گفت‌وگویی که در فهرست افراد نیست (مثلاً نامش عوض شده) هم دیده شود */
    { const have = new Set(names.map(chatKey)); lastBy.forEach((v, k) => { if(have.has(k)) return; const r0 = v.row; const n0 = chatKey(pick(r0,N.from)) === chatKey(me) ? pick(r0,N.to) : pick(r0,N.from); if(n0){ names.push(n0); have.add(k); } }); }

    cm4.names = names;
    /* فهرست یکپارچه: ستاره‌دارها، بعد همهٔ گفت‌وگوها به ترتیب آخرین پیام، بعد افرادی که هنوز گفت‌وگویی ندارند */
    const C = cmConvs(names), F = cm4.f;
    const act = C.filter(c => c.last || c.kind !== 'dm');
    const cnt = {'': act.length, 'new': act.filter(c => c.n).length, at: act.filter(c => c.at).length, grp: act.filter(c => c.kind !== 'dm').length};
    const pass = c => !F || (F === 'new' ? c.n > 0 : F === 'at' ? c.at > 0 : c.kind !== 'dm');
    const sorted = act.filter(pass).sort((a, b) => (b.t || 0) - (a.t || 0) || (a.kind === 'pub' ? -1 : 0));
    const pinned = sorted.filter(c => cmIsStar(c.p)), rest = sorted.filter(c => !cmIsStar(c.p));
    const noChat = F ? [] : names.filter(n => !act.some(c => c.kind === 'dm' && chatKey(c.p) === chatKey(n))).sort((a, b) => a.localeCompare(b, 'fa'));
    const rowHtml = c => {
      const p = c.p, g = c.kind === 'grp' ? grpOf(p) : null, lr = c.last;
      const ava = c.kind === 'pub' ? '<span class="ava lg cm-pub">' + CM_IC.ppl + '</span>' : g ? grpAva(g, 'lg') : avatarHtml(p, 'lg') + ((presOf(p) || {}).on ? '<i class="pres-dot" title="آنلاین"></i>' : '');
      const ttl = c.kind === 'pub' ? PUBLIC_ROOM : g ? g.n : p, tag = c.kind === 'pub' ? 'همه' : g ? 'گروه' : (roleOf(p) || '');
      let sub;
      if(lr){ const mineMsg = chatKey(pick(lr,N.from)) === chatKey(me), txt = cmPreview(String(pick(lr,N.msg) || ''));
        const who = mineMsg ? 'شما' : (c.kind === 'dm' ? '' : cmShortName(pick(lr,N.from)).split(' ').slice(-1)[0]);
        sub = (who ? '<em>' + esc(who) + ':</em> ' : '') + esc(txt.length > 48 ? txt.slice(0, 48) + '…' : txt); }
      else sub = esc(c.kind === 'pub' ? 'همهٔ اعضای پروژه' : g ? toFa(g.m.length) + ' عضو' : 'شروع گفت‌وگو');
      return '<button type="button" class="p-card cmr' + (c.n ? ' has-new' : '') + (c.kind !== 'dm' ? ' room' : '') + '" data-person-pick="' + esc(p) + '">'
        + '<span class="pc-ava">' + ava + '</span>'
        + '<span class="pi"><span class="pc-nm"><b>' + esc(ttl) + '</b>' + (cmIsStar(p) ? '<i class="pc-star" title="ستاره‌دار">' + CM_IC.star + '</i>' : '') + '</span><span class="rl">' + sub + '</span></span>'
        + '<span class="pc-end"><span class="pc-top">' + (tag ? '<i class="pc-rl">' + esc(tag) + '</i>' : '') + '<span class="pc-time">' + (lr ? cmWhen(msgT(lr)) : '') + '</span></span>'
        + '<span class="pc-bd">' + (c.at ? '<span class="cnt at" title="از شما نام برده شده">@</span>' : '') + (c.n ? '<span class="cnt">' + toFa(c.n) + '</span>' : '') + '</span></span></button>';
    };
    const slimHtml = n => '<button type="button" class="p-card slim" data-person-pick="' + esc(n) + '"><span class="pc-ava">' + avatarHtml(n, 'lg') + ((presOf(n) || {}).on ? '<i class="pres-dot" title="آنلاین"></i>' : '') + '</span>'
      + '<span class="pi"><span class="pc-nm"><b>' + esc(n) + '</b></span><span class="rl">' + esc(roleOf(n) || '') + '</span></span></button>';
    const sec = (t, ic, n, extra) => '<div class="rule cm-sec"><h3>' + (ic || '') + t + '</h3>' + (n ? '<span class="n">' + toFa(n) + '</span>' : '') + (extra || '') + '</div>';
    /* یادآوری‌های رسیده */
    const due = cmRems().filter(x => x.at <= Date.now()).sort((a, b) => a.at - b.at);
    const remHtml = x => '<div class="cm-remr"><button type="button" class="cmrr-go" data-cmremgo="' + esc(x.id) + '"><span class="cmrr-i">' + CM_IC.rem + '</span><span class="pi"><b>' + esc(x.t || 'پیام') + '</b><span class="rl">' + esc((x.from ? cmShortName(x.from) + ' · ' : '') + 'یادآوری ' + cmRemWhen(x.at)) + '</span></span></button>'
      + '<button type="button" class="cmrr-ok" data-cmremdone="' + esc(x.id) + '" title="انجام شد" aria-label="انجام شد">' + CM_IC.ok + '</button></div>';
    const fl = document.getElementById('cmFlt');
    if(fl){ const chip = (k, t, ic) => '<button type="button" class="cmf-c' + (F === k ? ' on' : '') + (k === 'at' && cnt.at ? ' hot' : '') + '" data-cmf="' + k + '" aria-pressed="' + (F === k) + '">' + (ic || '') + '<span>' + t + '</span>' + (cnt[k] && k ? '<i>' + toFa(cnt[k]) + '</i>' : '') + '</button>';
      const fh = chip('', 'همه') + chip('new', 'خوانده‌نشده') + chip('at', 'اشاره به من', CM_IC.at) + chip('grp', 'گروه‌ها');
      if(fl.__h !== fh){ fl.innerHTML = fh; fl.__h = fh; } }
    const gn = document.getElementById('cmGrpNew'); if(gn){ let ok = false; try{ ok = can('chat.group'); }catch(e){} gn.hidden = !ok; }
    const onl = names.filter(n => (presOf(n) || {}).on);
    const empty = F === 'new' ? 'پیام خوانده‌نشده‌ای ندارید.' : F === 'at' ? 'پیام تازه‌ای که از شما نام برده باشد نیست.' : F === 'grp' ? 'هنوز عضو گروهی نیستید.' : '';
    const html =
      (due.length && !F ? sec('یادآوری‌ها', CM_IC.rem, due.length) + '<div class="cm-card rem">' + due.map(remHtml).join('') + '</div>' : '')
      + (onl.length && !F ? '<div class="cm-online"><small><i class="pres-dot"></i>' + toFa(onl.length) + ' نفر آنلاین</small><div class="cmo-l">' + onl.slice(0, 14).map(n => '<button type="button" class="cmo-p" data-person-pick="' + esc(n) + '" title="' + esc(n) + '">' + avatarHtml(n, '', true) + '<i class="pres-dot"></i><span>' + esc(cmShortName(n).split(' ').slice(-1)[0]) + '</span></button>').join('') + '</div></div>' : '')
      + (pinned.length ? sec('ستاره‌دار', CM_IC.star, 0) + '<div class="cm-card">' + pinned.map(rowHtml).join('') + '</div>' : '')
      + (rest.length ? sec(pinned.length ? 'اخیر' : 'گفت‌وگوها', '', 0) + '<div class="cm-card">' + rest.map(rowHtml).join('') + '</div>' : '')
      + (!sorted.length && empty ? '<div class="cm-g0">' + empty + '</div>' : '')
      + (noChat.length ? sec('شروع گفت‌وگوی تازه', '', noChat.length) + '<div class="cm-card">' + noChat.map(slimHtml).join('') + '</div>' : '');
    /* فقط اگر چیزی عوض شده دوباره کشیده می‌شود؛ وگرنه فهرست بی‌پرش
       سر جایش می‌ماند و انتخاب و جست‌وجو هم از دست نمی‌رود */
    if(box.__pp !== html){
      const st = box.scrollTop;
      uiPaint(box, html);
      box.__pp = html;
      box.scrollTop = st;
    }
    try{ cmPaintSide(); }catch(e){}
  }

  function cmPaintSide(){
    const cur = (document.getElementById('msgTo') || {}).value || '';
    document.querySelectorAll('#msgPeople [data-person-pick]').forEach(b =>
      b.classList.toggle('on', !!cur && b.dataset.personPick === cur));
    const me = activeUserName();
    let unread = 0;
    (allMessages || []).forEach(r => {
      if(pick(r,N.kind) !== MSG_KIND || pick(r,N.state) === 'خوانده‌شده') return;
      if(nameKey(pick(r,N.from)) === nameKey(me)) return;
      if(nameKey(pick(r,N.to)) === nameKey(me)) unread++;
    });
    try{ unread += roomsUnreadAll(); }catch(e){}
    const sub = document.getElementById('cmSub');
    if(sub) sub.textContent = unread ? toFa(unread) + ' پیام خوانده‌نشده' : 'همه خوانده شده';
    const dash = document.getElementById('cmDash'), bgD = document.getElementById('chatModal');
    if(dash && !cur && bgD && !bgD.hidden && window.innerWidth >= 820){ try{ const h = cmDashHtml(cm4.names || []); if(dash.__h !== h){ dash.innerHTML = h; dash.__h = h; } }catch(e){} }
    const q = String((document.getElementById('msgSearch') || {}).value || '').trim();
    if(q) cmFilter(q);
  }
  function cmFilter(q){
    const k = nameKey(q);
    document.querySelectorAll('#msgPeople .p-card').forEach(b => {
      b.hidden = !!k && nameKey(b.textContent).indexOf(k) === -1;
    });
    document.querySelectorAll('#msgPeople .rule').forEach(r => { r.hidden = !!k; });
  }
  async function showChatWith(name){
    if((name || '') !== document.getElementById('msgTo').value || !document.querySelector('#msgList .chat-wrap')){ cmMarkNew(name || ''); try{ cmReplySet(null); cmFilesShow(false); cmPopClose(); }catch(e){} }
    document.getElementById('msgTo').value = name || '';
    if(name) setTimeout(() => { try{ window.umPreFlush && window.umPreFlush(); }catch(e){} }, 0);
    document.getElementById('msgPeopleWrap').hidden = !!name;
    document.getElementById('msgChatWrap').hidden = !name;
    const cmBg = document.getElementById('chatModal');
    if(cmBg) cmBg.classList.toggle('in-chat', !!name);
    cmPaintSide();
    if(!name) return;
    const pub = name === PUBLIC_ROOM, grp = isGrp(name) ? grpOf(name) : null;
    document.getElementById('msgWith').innerHTML =
      (pub ? '<span class="ava cm-pub">' + CM_IC.ppl + '</span>' : grp ? grpAva(grp) : '<span class="cmw-av">' + avatarHtml(name, '', true) + ((presOf(name) || {}).on ? '<i class="pres-dot"></i>' : '') + '</span>')
      + '<span class="cmw-t"><b>' + esc(chatTitle(name)) + '</b><small></small></span>'
      + '<span class="cmw-tools">'
      + (grp ? '<button type="button" class="cmw-gi" data-grpinfo="' + esc(grp.id) + '" title="اعضای گروه">' + GRP_IC + '<span>اعضا</span></button>' : '')
      + '<button type="button" class="cmw-b' + (cmIsStar(name) ? ' on' : '') + '" data-cmstar="1" title="' + (cmIsStar(name) ? 'برداشتن ستاره' : 'ستاره‌دار کردن؛ بالای فهرست می‌ماند') + '" aria-label="ستاره‌دار" aria-pressed="' + cmIsStar(name) + '">' + CM_IC.star + '</button>'
      + '<button type="button" class="cmw-b" data-cmfiles="1" title="پیوست‌های این گفت‌وگو" aria-label="پیوست‌های گفت‌وگو">' + CM_IC.clip + '</button>'
      + '</span>';
    try{ chatHeadPaint(); }catch(e){}
    if(isRoom(name)){ roomSeen(name); setTimeout(() => { try{ loadMessages(false).then(() => { renderPeoplePicker(''); cmPaintSide(); }); }catch(e){} }, 0); }
    setTimeout(() => { const ta = document.getElementById('msgText');
      if(ta && window.matchMedia('(hover:hover)').matches) try{ ta.focus({preventScroll:true}); }catch(e){} }, 120);
    renderMessages(name);

    // با باز شدن گفت‌وگو، پیام‌های همان شخص خوانده‌شده می‌شوند
    const me = activeUserName();
    const ids = (allMessages || []).filter(r =>
      chatKey(pick(r,N.from)) === chatKey(name) &&
      nameKey(pick(r,N.to)) === nameKey(me) &&
      pick(r,N.state) !== 'خوانده‌شده').map(r => pick(r,N.id)).filter(Boolean);
    if(!ids.length) return;
    for(const id of ids) await sendAction({action:'nudgeRead', id});
    await loadMessages(true);
    renderMessages(name);
    renderPeoplePicker('');
    cmPaintSide();
    if(typeof loadNotif === 'function') await loadNotif(false);
    if(typeof refreshBell === 'function') refreshBell();
  }

  async function openMessages(withName){
    const bg = document.getElementById('chatModal');
    bg.hidden = false;
    document.getElementById('msgTo').value = withName || '';
    // اول با همان چیزی که داریم، بی‌درنگ؛ بعد تازه‌سازی بی‌صدا
    renderPeoplePicker('');
    await Promise.all([loadMessages(), loadPeople(false)]);
    renderPeoplePicker('');
    showChatWith(withName || '');
  }
  window.openMessages = openMessages;

