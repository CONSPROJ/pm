  /* ====== گفت‌وگو — گروه‌ها، وضعیت آنلاین، خوانده‌شدنِ اتاق‌ها ======
     گروه: lists «گروه گفت‌وگو» = «شناسه¦{n,m,by,at}»؛ پیامِ گروه به «گروه:شناسه» فرستاده می‌شود.
     امنیت روی سرور است (chat_secure.sql): فقط اعضا پیام گروه را می‌بینند و می‌فرستند، گیرنده متن را عوض نمی‌کند،
     گروه را فقط سازنده یا مدیر سامانه تغییر می‌دهد. تا آن فایل اجرا نشده، ساخت گروه بسته است. */
  const GRP_K = 'گروه گفت‌وگو', GRP_P = 'گروه:';
  let chatGroups = new Map();
  const isGrp = t => String(t || '').indexOf(GRP_P) === 0;
  const isRoom = t => t === PUBLIC_ROOM || isGrp(t);
  const grpOf = t => chatGroups.get(String(t || '').slice(GRP_P.length)) || null;
  const grpMine = g => !!g && (g.m || []).some(n => nameKey(n) === nameKey(activeUserName()));
  const chatTitle = t => isGrp(t) ? ((grpOf(t) || {}).n || 'گروه') : t;
  function grpParse(v){ const s = String(v || ''), i = s.indexOf('¦'); if(i < 1) return null; try{ const o = JSON.parse(s.slice(i + 1)) || {}; return {id: s.slice(0, i), n: String(o.n || 'گروه'), m: Array.isArray(o.m) ? o.m.map(String) : [], by: String(o.by || ''), at: o.at || '', raw: s}; }catch(e){ return null; } }
  window.chatGroupsLoad = lists => { const M = new Map(); ((lists && lists[GRP_K]) || []).forEach(v => { const g = grpParse(v); if(g) M.set(g.id, g); }); chatGroups = M; };
  async function chatGroupsFetch(){
    try{ const R = await supaFetch('lists?select=value&kind=eq.' + encodeURIComponent(GRP_K) + '&limit=500') || []; const L = {}; L[GRP_K] = R.map(x => x.value); window.chatGroupsLoad(L); }catch(e){}
  }
  /* سرور گفت‌وگوی امن (chat_secure.sql) آماده است؟ */
  let CHAT_SRV = null;
  async function chatSrvCheck(){ if(CHAT_SRV !== null) return CHAT_SRV; try{ await supaFetch('rpc/pm_chat_ver', {method: 'POST', body: {}}); CHAT_SRV = true; }catch(e){ CHAT_SRV = false; } return CHAT_SRV; }

  /* خوانده‌شدنِ اتاق (عمومی و گروه) برای هر کاربر جداست: زمانِ آخرین بازدید روی همین حساب */
  const CR_K = () => pjLs('siteLogM.chatRead.' + nameKey(activeUserName()));
  let CR = null;
  const crMap = () => { if(CR && CR.__k === CR_K()) return CR; let o = {}; try{ o = JSON.parse(localStorage.getItem(CR_K()) || '{}') || {}; }catch(e){} Object.defineProperty(o, '__k', {value: CR_K(), enumerable: false}); CR = o; return CR; };
  function roomSeen(room){ const m = crMap(); m[room] = Date.now(); try{ localStorage.setItem(CR_K(), JSON.stringify(m)); }catch(e){} }
  const msgT = r => { const t = Date.parse(String(pick(r,N.time) || '')); return isNaN(t) ? 0 : t; };
  function roomUnread(room){
    const me = activeUserName(), m = crMap(), since = +m[room] || 0;
    if(isGrp(room) && !grpMine(grpOf(room))) return 0;
    let n = 0; (allMessages || []).forEach(r => { if(pick(r,N.kind) !== MSG_KIND || pick(r,N.to) !== room) return; if(nameKey(pick(r,N.from)) === nameKey(me)) return; if(String(pick(r,N.msg) || '') === MSG_DELETED) return; if(msgT(r) > since) n++; });
    return n;
  }
  /* اولین بار: پیام‌های قدیمیِ اتاق‌ها خوانده‌شده حساب می‌شوند (وگرنه همهٔ تاریخچه «تازه» بود) */
  try{ const m = crMap(); if(!m.__init){ m.__init = Date.now(); try{ localStorage.setItem(CR_K(), JSON.stringify(m)); }catch(e){} } }catch(e){}
  const roomsUnreadAll = () => { let n = roomUnread(PUBLIC_ROOM); chatGroups.forEach(g => { if(grpMine(g)) n += roomUnread(GRP_P + g.id); }); return n; };
  window.roomsUnreadAll = roomsUnreadAll;

  /* ---- آنلاین ---- */
  const PRS = {map: new Map(), ok: null};
  async function presTick(ping){
    if(PRS.ok === false || !activeUserName()) return;
    try{
      const r = await supaFetch('rpc/pm_presence', {method: 'POST', body: {p_ping: ping !== false}});
      PRS.ok = true; PRS.map = new Map((Array.isArray(r) ? r : []).map(x => [nameKey(x.n), Date.parse(x.t) || 0]));
      const bg = document.getElementById('chatModal');
      if(bg && !bg.hidden){ try{ renderPeoplePicker(''); }catch(e){} try{ chatHeadPaint(); }catch(e){} }
    }catch(e){ if(e && (e.status === 404 || /PGRST202|pm_presence|Could not find/.test(String(e.message || e)))) PRS.ok = false; }
  }
  const PRS_ON_MS = 75 * 1000;
  function presOf(n){ const t = PRS.map.get(nameKey(n)); if(!t) return null; return {on: Date.now() - t < PRS_ON_MS, t}; }
  function presLabel(n){
    const p = presOf(n); if(!p) return ''; if(p.on) return 'آنلاین';
    const m = Math.round((Date.now() - p.t) / 60000);
    if(m < 60) return 'آخرین بازدید ' + toFa(Math.max(1, m)) + ' دقیقه پیش';
    const h = Math.round(m / 60); if(h < 24) return 'آخرین بازدید ' + toFa(h) + ' ساعت پیش';
    return 'آخرین بازدید ' + toFa(Math.round(h / 24)) + ' روز پیش';
  }
  window.presOf = presOf;
  setTimeout(() => presTick(true), 3000);
  setInterval(() => { if(!document.hidden) presTick(true); }, 30000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) presTick(true); });

  /* سربرگ گفت‌وگوی باز: نقش یا وضعیت آنلاین، و برای گروه تعداد اعضا */
  function chatHeadPaint(){
    const to = (document.getElementById('msgTo') || {}).value || '', box = document.getElementById('msgWith'); if(!to || !box) return;
    const sm = box.querySelector('.cmw-t small'); if(!sm) return;
    let t = '';
    if(to === PUBLIC_ROOM) t = 'همهٔ اعضای پروژه';
    else if(isGrp(to)){ const g = grpOf(to); const m = g ? g.m : []; const on = m.filter(n => nameKey(n) !== nameKey(activeUserName()) && (presOf(n) || {}).on).length; t = toFa(m.length) + ' عضو' + (on ? '، ' + toFa(on) + ' نفر آنلاین' : ''); }
    else t = presLabel(to) || roleOf(to) || 'گفت‌وگوی خصوصی';
    sm.textContent = t; sm.classList.toggle('on', !isRoom(to) && !!(presOf(to) || {}).on);
  }
  window.chatHeadPaint = chatHeadPaint;

  /* ---- ساخت و ویرایش گروه ---- */
  const GRP_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0112 0"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2a5 5 0 016 4.8"/></svg>';
  function grpAva(g, cls){ const h = [...String(g && g.n || 'گ')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 360; return '<span class="ava ' + (cls || '') + ' cm-grp" style="--gh:' + h + '">' + esc(String(g && g.n || 'گ').trim().slice(0, 1)) + '</span>'; }
  window.grpAva = grpAva;
  const grpCanEdit = g => !!g && (nameKey(g.by) === nameKey(activeUserName()) || isAdminUser());
  async function grpOpen(gid){
    if(!(await chatSrvCheck())){ showDialog('warn', 'گروه هنوز فعال نیست', 'برای امنیت پیام‌های گروه، فایل chat_secure.sql یک بار در پایگاه‌داده اجرا شود. تا آن موقع ساخت گروه بسته است.'); return; }
    const g = gid ? chatGroups.get(gid) : null, me = activeUserName();
    if(!g && !can('chat.group')){ showDialog('warn', 'اجازهٔ ساخت گروه ندارید', 'این اجازه در بخش دسترسی‌ها قابل تنظیم است.'); return; }
    const edit = !g || grpCanEdit(g);
    const sel = new Set((g ? g.m : [me]).map(String));
    const P = []; { const seen = new Set(); listNames().forEach(n => { const k = nameKey(n); if(!k || seen.has(k)) return; seen.add(k); P.push(n); }); }
    (g ? g.m : []).forEach(n => { if(!P.some(x => nameKey(x) === nameKey(n))) P.push(n); });
    P.sort((a, b) => (nameKey(a) === nameKey(me) ? -1 : nameKey(b) === nameKey(me) ? 1 : a.localeCompare(b, 'fa')));
    const m = fxModal('grpM', g ? (edit ? 'ویرایش گروه' : 'اعضای گروه') : 'گروه تازه', g ? (toFa(g.m.length) + ' عضو، سازنده: ' + esc(g.by)) : 'نام گروه و اعضا را انتخاب کنید؛ فقط اعضا پیام‌ها را می‌بینند.', '<div class="fx-bd grp-bd"></div>');
    const B = m.querySelector('.fx-bd'); let q = '';
    const paint = () => {
      const L = P.filter(n => !q || nameKey(n).indexOf(nameKey(q)) !== -1);
      B.innerHTML = (edit ? '<label class="grp-n"><span>نام گروه</span><input type="text" data-grpn="1" maxlength="60" placeholder="مثلاً تیم تأسیسات" value="' + esc(B.__n != null ? B.__n : (g ? g.n : '')) + '"></label>' : '')
        + '<div class="grp-sh"><b>اعضا</b><em>' + toFa(sel.size) + ' نفر</em>' + (edit ? '<input type="search" data-grpq="1" placeholder="جست‌وجوی نام…" value="' + esc(q) + '">' : '') + '</div>'
        + '<div class="grp-ls">' + (edit ? L : P.filter(n => sel.has(n) || Array.from(sel).some(x => nameKey(x) === nameKey(n)))).map(n => {
            const on = Array.from(sel).some(x => nameKey(x) === nameKey(n)), self = nameKey(n) === nameKey(me), pr = presOf(n);
            return '<label class="grp-p' + (on ? ' on' : '') + '">' + (edit ? '<input type="checkbox" data-grpp="' + esc(n) + '"' + (on ? ' checked' : '') + (self ? ' disabled' : '') + '>' : '')
              + '<span class="grp-av">' + avatarHtml(n, '', true) + (pr && pr.on ? '<i class="pres-dot"></i>' : '') + '</span>'
              + '<span class="grp-t"><b>' + esc(n) + (self ? ' <small>(شما)</small>' : '') + (g && nameKey(n) === nameKey(g.by) ? ' <small>سازنده</small>' : '') + '</b><small>' + esc(roleOf(n) || '') + '</small></span></label>'; }).join('') + '</div>'
        + '<div class="mod-f grp-f">'
        + (g && edit ? '<button type="button" class="mini danger" data-grpdel="1">حذف گروه</button>' : '')
        + (g && !edit ? '<button type="button" class="mini danger" data-grpleave="1">خروج از گروه</button>' : '')
        + (edit ? '<button type="button" class="mini go" data-grpsave="1"' + (sel.size < 2 ? ' disabled' : '') + '>' + (g ? 'ذخیره' : 'ساخت گروه') + '</button>' : '')
        + '</div>';
    };
    paint();
    B.addEventListener('input', e => { const i = e.target.closest('[data-grpq]'); if(i){ q = i.value.trim(); const pos = i.selectionStart; paint(); const j = B.querySelector('[data-grpq]'); if(j){ j.focus(); try{ j.setSelectionRange(pos, pos); }catch(er){} } return; } const nn = e.target.closest('[data-grpn]'); if(nn) B.__n = nn.value; });
    B.addEventListener('change', e => { const c = e.target.closest('[data-grpp]'); if(!c) return; const n = c.dataset.grpp; const k = Array.from(sel).find(x => nameKey(x) === nameKey(n)); if(c.checked && !k) sel.add(n); if(!c.checked && k) sel.delete(k); paint(); });
    B.addEventListener('click', async e => {
      const sv = e.target.closest('[data-grpsave]'), dl = e.target.closest('[data-grpdel]'), lv = e.target.closest('[data-grpleave]');
      if(!sv && !dl && !lv) return;
      const btn = sv || dl || lv;
      try{
        if(sv){
          const name = String(B.__n != null ? B.__n : (g ? g.n : '')).trim();
          if(!name){ showDialog('warn', 'نام گروه', 'یک نام برای گروه بنویسید.'); return; }
          if(sel.size < 2){ showDialog('warn', 'اعضا', 'دست‌کم یک نفر دیگر را انتخاب کنید.'); return; }
          btn.disabled = true;
          const id = g ? g.id : ('g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
          const mm = Array.from(sel); if(!mm.some(x => nameKey(x) === nameKey(g ? g.by : me))) mm.unshift(g ? g.by : me);
          const val = id + '¦' + JSON.stringify({n: name, m: mm, by: g ? g.by : me, at: g ? g.at : new Date().toISOString()});
          if(g) await supaFetch('lists?kind=eq.' + encodeURIComponent(GRP_K) + '&value=eq.' + encodeURIComponent(g.raw), {method: 'PATCH', body: {value: val}});
          else await supaFetch('lists', {method: 'POST', body: [{kind: GRP_K, value: val}]});
          chatGroups.set(id, grpParse(val)); m.remove(); shrToast(g ? 'گروه به‌روز شد' : 'گروه ساخته شد');
          try{ clearNetCache(); }catch(er){}
          renderPeoplePicker(''); showChatWith(GRP_P + id);
        }else if(dl){
          if(!(await askConfirm('حذف گروه', '«' + g.n + '» برای همهٔ اعضا حذف می‌شود و دیگر پیامی در آن فرستاده نمی‌شود.', 'حذف گروه'))) return;
          btn.disabled = true;
          await listsDel(GRP_K, {eq: g.raw});
          chatGroups.delete(g.id); m.remove(); shrToast('گروه حذف شد'); showChatWith(''); renderPeoplePicker('');
        }else if(lv){
          if(!(await askConfirm('خروج از گروه', 'از «' + g.n + '» خارج می‌شوید و پیام‌هایش را دیگر نمی‌بینید.', 'خروج'))) return;
          btn.disabled = true;
          await supaFetch('rpc/pm_chat_group_leave', {method: 'POST', body: {p_gid: g.id}});
          chatGroups.delete(g.id); m.remove(); shrToast('از گروه خارج شدید'); showChatWith(''); renderPeoplePicker('');
        }
      }catch(err){ btn.disabled = false; showDialog('err', 'انجام نشد', friendlyErr(err)); }
    });
  }
  window.grpOpen = grpOpen;
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('[data-grpnew], [data-grpinfo]'); if(!a) return;
    e.preventDefault(); grpOpen(a.dataset.grpinfo || '');
  });

  (function(){
    const bg = document.getElementById('chatModal');
    document.getElementById('msgBtn').addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      openMessages('');
    });
    document.getElementById('msgX').addEventListener('click', () => { bg.hidden = true; });
    bg.addEventListener('click', e => { if(e.target.closest('[data-cmclose]')) bg.hidden = true; });
    const sIn = document.getElementById('msgSearch');
    if(sIn) sIn.addEventListener('input', () => cmFilter(sIn.value));
    const ta0 = document.getElementById('msgText');
    const grow = () => {
      if(!ta0) return;
      ta0.style.height = 'auto';
      ta0.style.height = Math.min(ta0.scrollHeight, 132) + 'px';
      const sb = document.getElementById('msgSend');
      if(sb) sb.classList.toggle('ready', !!ta0.value.trim());
    };
    if(ta0){ ta0.addEventListener('input', grow); }
    /* آیفون: با آمدن صفحه‌کلید، پنجرهٔ گفت‌وگو درست به اندازهٔ بخش دیدنی
       می‌شود تا کادر نوشتن بی‌پرش بالای صفحه‌کلید بنشیند */
    const cmVV = () => {
      const vv = window.visualViewport; if(!vv) return;
      if(bg.hidden || window.innerWidth >= 820){ bg.style.top = ''; bg.style.height = ''; bg.classList.remove('kb'); return; }
      const kb = (window.innerHeight - vv.height) > 120;
      const list = document.querySelector('#msgList .chat-wrap') || document.getElementById('msgList');
      const atEnd = list && (list.scrollHeight - list.scrollTop - list.clientHeight < 60);
      bg.classList.toggle('kb', kb);
      if(kb){ bg.style.top = vv.offsetTop + 'px'; bg.style.height = vv.height + 'px'; bg.style.bottom = 'auto'; }
      else{ bg.style.top = ''; bg.style.height = ''; bg.style.bottom = ''; }
      if(atEnd && list) list.scrollTop = list.scrollHeight;
    };
    try{ if(window.visualViewport){ visualViewport.addEventListener('resize', cmVV); visualViewport.addEventListener('scroll', cmVV); } }catch(e){}
    if(ta0) ta0.addEventListener('blur', () => setTimeout(cmVV, 60));
    document.getElementById('msgSend').addEventListener('click', () => setTimeout(grow, 0));
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && !bg.hidden){
      if(bg.classList.contains('in-chat') && window.innerWidth < 820){ document.getElementById('msgBack').click(); }
      else bg.hidden = true; } });
    document.getElementById('msgBack').addEventListener('click', async () => {
      await loadMessages();
      renderPeoplePicker('');
      showChatWith('');
    });
    bg.addEventListener('click', e => { if(e.target === bg) bg.hidden = true; });

    // Enter می‌فرستد، Shift+Enter خط تازه می‌سازد
    const msgBox = document.getElementById('msgText');
    if(msgBox) msgBox.addEventListener('keydown', ev => {
      if(ev.key !== 'Enter' || ev.shiftKey || ev.isComposing) return;
      ev.preventDefault();
      document.getElementById('msgSend').click();
    });

    document.getElementById('msgSend').addEventListener('click', async e => {
      const btn = e.currentTarget;
      const to = document.getElementById('msgTo').value.trim();
      const text = document.getElementById('msgText').value.trim();
      if(!to){ showDialog('warn','گیرنده انتخاب نشده','نام گیرنده را انتخاب کنید.'); return; }
      if(!text){ showDialog('warn','پیام خالی است','متن پیام را بنویسید.'); return; }
      btn.disabled = true;
      // پیام بی‌درنگ روی صفحه می‌نشیند؛ بعد با پاسخ سرور جایگزین می‌شود
      document.getElementById('msgText').value = '';
      const ghost = appendPendingBubble(text);
      const ok = await nudgeTo(to, MSG_KIND, '', text, '', {date: normDate(dateInput.value) || todayShamsi()});
      btn.disabled = false;
      if(ok){
        lastChatSig = '';                 // بازکشیدن اجباری
        renderMessages(to);               // ردیف ثبت‌شده همین حالا در فهرست است
        try{ renderPeoplePicker(''); }catch(e){}
        syncInbox().then(() => renderMessages(to)).catch(() => {});
      }else{
        document.getElementById('msgText').value = text;
        if(ghost) ghost.remove();
        showDialog('err','ارسال نشد', lastServerError || 'دوباره تلاش کنید.');
        lastServerError = '';
      }
    });

    /* اموجی و پیوست */
    const CM_EMO = ['👍','🙏','👌','✅','❌','⚠️','🔥','👏','😊','😂','😍','🤝','💪','🎉','❤️','😅','🤔','😐','😢','😡','⏰','','📎','📷','🏗️','🧱','🔧','🚧','📝','💰','📅','🚀'];
    const emoBox = document.getElementById('cmEmo'), emoBtn = document.getElementById('cmEmoBtn');
    if(emoBox){ emoBox.innerHTML = CM_EMO.map(x => '<button type="button" data-emo="' + x + '">' + x + '</button>').join(''); }
    if(emoBtn) emoBtn.addEventListener('click', () => { emoBox.hidden = !emoBox.hidden; emoBtn.classList.toggle('on', !emoBox.hidden); });
    if(emoBox) emoBox.addEventListener('click', e => {
      const b = e.target.closest('[data-emo]'); if(!b) return;
      const ta = document.getElementById('msgText'); const p0 = ta.selectionStart != null ? ta.selectionStart : ta.value.length, p1 = ta.selectionEnd != null ? ta.selectionEnd : p0;
      ta.value = ta.value.slice(0, p0) + b.dataset.emo + ta.value.slice(p1); const np = p0 + b.dataset.emo.length;
      try{ ta.setSelectionRange(np, np); }catch(err){} ta.dispatchEvent(new Event('input'));
      if(!/iphone|ipad|android/i.test(navigator.userAgent)) ta.focus();
    });
    const cmFile = document.getElementById('cmFile');
    const cmAtt = document.getElementById('cmAttach');
    if(cmAtt) cmAtt.addEventListener('click', () => { if(!document.getElementById('msgTo').value.trim()){ showDialog('warn', 'گیرنده انتخاب نشده', 'اول گفت‌وگو را انتخاب کنید.'); return; } cmFile.value = ''; cmFile.click(); });
    /* ====== پیام صوتی ======
       یک بار زدن: ضبط شروع می‌شود (حداکثر ۳ دقیقه)؛ دوباره زدن: ارسال؛
       نگه داشتن روی ✕ کنار زمان: لغو. فایل مثل عکس‌ها در فضای پیام‌ها بالا می‌رود. */
    const cmMic = document.getElementById('cmMic');
    const rec = {mr:null, chunks:[], t0:0, tick:null, stream:null, cancel:false};
    const recUI = on => {
      if(!cmMic) return; cmMic.classList.toggle('rec', on);
      const t = cmMic.querySelector('.cm-rec-t'); if(t) t.hidden = !on;
      const ta = document.getElementById('msgText'); if(ta){ ta.disabled = on; ta.placeholder = on ? 'در حال ضبط…' : 'پیام بنویسید…'; }
      document.querySelector('.chat-compose') && document.querySelector('.chat-compose').classList.toggle('recording', on);
    };
    const recStop = () => { try{ if(rec.mr && rec.mr.state !== 'inactive') rec.mr.stop(); }catch(e){} clearInterval(rec.tick); };
    async function recStart(){
      if(!document.getElementById('msgTo').value.trim()){ showDialog('warn', 'گیرنده انتخاب نشده', 'اول گفت‌وگو را انتخاب کنید.'); return; }
      if(!navigator.mediaDevices || !window.MediaRecorder){ showDialog('warn', 'ضبط صدا پشتیبانی نمی‌شود', 'این مرورگر ضبط صدا را پشتیبانی نمی‌کند. روی آیفون از iOS 14.3 به بعد کار می‌کند.'); return; }
      try{ rec.stream = await navigator.mediaDevices.getUserMedia({audio:true}); }
      catch(e){ showDialog('warn', 'اجازهٔ میکروفون داده نشد', 'از تنظیمات مرورگر یا گوشی، اجازهٔ میکروفون این سایت را روشن کنید.'); return; }
      const mt = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find(t => { try{ return MediaRecorder.isTypeSupported(t); }catch(e){ return false; } }) || '';
      rec.chunks = []; rec.cancel = false;
      rec.mr = new MediaRecorder(rec.stream, mt ? {mimeType: mt, audioBitsPerSecond: 48000} : undefined);
      rec.mr.ondataavailable = e => { if(e.data && e.data.size) rec.chunks.push(e.data); };
      rec.mr.onstop = async () => {
        try{ rec.stream.getTracks().forEach(t => t.stop()); }catch(e){}
        recUI(false);
        const dur = Math.round((Date.now() - rec.t0) / 1000);
        if(rec.cancel || dur < 1 || !rec.chunks.length) return;
        const type = rec.mr.mimeType || mt || 'audio/webm';
        const ext = /mp4|aac/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : 'webm';
        const f = new File([new Blob(rec.chunks, {type})], 'voice-' + Date.now() + '-' + dur + 's.' + ext, {type});
        const to = document.getElementById('msgTo').value.trim(); if(!to) return;
        const ghost = appendPendingBubble('پیام صوتی · ' + toFa(Math.floor(dur / 60)) + ':' + toFa(String(dur % 60).padStart(2, '0')));
        try{
          const url = await upEnqueue(() => upTry(f, null, 'chat'));
          const ok = await nudgeTo(to, MSG_KIND, '', url);
          if(!ok) throw new Error(lastServerError || 'ارسال نشد');
          lastChatSig = ''; await syncInbox(); renderMessages(to);
        }catch(err){ if(ghost) ghost.remove(); showDialog('err', 'پیام صوتی فرستاده نشد', friendlyErr(err)); }
      };
      rec.mr.start(250); rec.t0 = Date.now(); recUI(true);
      const t = cmMic.querySelector('.cm-rec-t');
      rec.tick = setInterval(() => { const sec = Math.round((Date.now() - rec.t0) / 1000); if(t) t.textContent = toFa(Math.floor(sec / 60)) + ':' + toFa(String(sec % 60).padStart(2, '0')); if(sec >= 180) recStop(); }, 250);
    }
    if(cmMic) cmMic.addEventListener('click', () => { if(rec.mr && rec.mr.state === 'recording') recStop(); else recStart(); });
    /* بستن پنجره یا رفتن به گفت‌وگوی دیگر ضبط را لغو می‌کند */
    document.addEventListener('click', e => { if(rec.mr && rec.mr.state === 'recording' && e.target.closest && e.target.closest('[data-cmclose], #msgX, #msgBack, [data-person-pick]')){ rec.cancel = true; recStop(); } }, true);
    /* پخش پیام صوتی داخل حباب */
    const vAud = new Audio(); let vCur = null;
    const vPaint = () => { document.querySelectorAll('.b-voice').forEach(v => { const on = v === vCur && !vAud.paused; if(v.classList.contains('on') === on) return; v.classList.toggle('on', on);
      const pp = v.querySelector('.bv-play path'); if(pp) pp.setAttribute('d', on ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5.5v13l11-6.5z'); }); };
    vAud.addEventListener('timeupdate', () => { if(!vCur) return; const i = vCur.querySelector('.bv-bar i'); if(i && vAud.duration) i.style.width = (vAud.currentTime / vAud.duration * 100) + '%';
      const t = vCur.querySelector('.bv-t'); if(t && isFinite(vAud.duration)){ const r = Math.max(0, Math.round(vAud.duration - vAud.currentTime)); t.textContent = toFa(Math.floor(r / 60)) + ':' + toFa(String(r % 60).padStart(2, '0')); } });
    vAud.addEventListener('ended', () => { if(vCur){ const i = vCur.querySelector('.bv-bar i'); if(i) i.style.width = '0'; } vPaint(); });
    ['play', 'pause'].forEach(ev => vAud.addEventListener(ev, vPaint));
    document.addEventListener('click', async e => {
      const v = e.target.closest && e.target.closest('.b-voice'); if(!v) return;
      e.stopPropagation();
      if(vCur === v && !vAud.paused){ vAud.pause(); return; }
      if(vCur !== v){
        vCur = v; v.classList.add('ld');
        try{ vAud.src = v.dataset.vkey ? await s3Url(v.dataset.vkey, v.dataset.vname, false, +v.dataset.vslot || 1) : v.dataset.vfull; }
        catch(err){ v.classList.remove('ld'); showDialog('err', 'پخش نشد', friendlyErr(err)); return; }
        v.classList.remove('ld');
      }
      try{ await vAud.play(); }catch(err){ showDialog('warn', 'پخش نشد', 'این مرورگر این قالب صدا را پخش نمی‌کند.'); }
    });
    if(cmFile) cmFile.addEventListener('change', async () => {
      const files = Array.from(cmFile.files || []).slice(0, 6); if(!files.length) return;
      const to = document.getElementById('msgTo').value.trim(); if(!to) return;
      const ta = document.getElementById('msgText'), cap = ta.value.trim();
      ta.value = ''; ta.dispatchEvent(new Event('input'));
      const ghost = appendPendingBubble((cap ? cap + ' · ' : '') + (files.length > 1 ? toFa(files.length) + ' فایل' : files[0].name));
      cmAtt.disabled = true;
      try{
        const urls = [];
        for(const f0 of files){ const f = await upPrep(f0); urls.push(await upEnqueue(() => upTry(f, null, 'chat'))); }
        const ok = await nudgeTo(to, MSG_KIND, '', (cap ? cap + '\n' : '') + urls.join('\n'));
        if(!ok) throw new Error(lastServerError || 'ارسال نشد');
        lastChatSig = ''; await syncInbox(); renderMessages(to);
      }catch(err){ if(ghost) ghost.remove(); ta.value = cap; showDialog('err', 'فرستاده نشد', friendlyErr(err)); }
      cmAtt.disabled = false;
    });
    document.getElementById('msgPeople').addEventListener('click', e => {
      const b = e.target.closest('[data-person-pick]');
      if(!b) return;
      showChatWith(b.dataset.personPick);
    });

    document.getElementById('msgList').addEventListener('click', async e => {
      /* پاسخ خصوصی به پیامی در گفت‌وگوی عمومی یا گروه: گفت‌وگوی شخصی باز می‌شود و پیام نقل می‌شود */
      const rep2 = e.target.closest('[data-reply-to]');
      if(rep2){
        const r2 = (allMessages || []).find(x => String(pick(x,N.id)) === String(rep2.dataset.replyMid || ''));
        await showChatWith(rep2.dataset.replyTo);
        if(r2) cmReplySet(r2);
        return;
      }
      const go = e.target.closest('[data-goto-id]');
      if(go){
        document.getElementById('chatModal').hidden = true;
        gotoAdminItem(go.dataset.gotoKind, go.dataset.gotoId, go.dataset.gotoWho);
        return;
      }
      /* ---- نمایش تاریخچهٔ ویرایش ---- */
      const hs = e.target.closest('button[data-msg-hist]');
      if(hs){
        e.stopPropagation();
        const row2 = (allMessages || []).find(x =>
          String(pick(x,N.id)) === String(hs.dataset.msgHist)) || {};
        const log = msgLogOf(row2);
        showDialog('ok','تاریخچهٔ این پیام',
          log.map((x, i) =>
            (i + 1) + '. ' + (x.by || '—') + ' · ' + (x.at || '—') + '\n'
            + (x.prev || '(خالی)')).join('\n\n')
          || 'تاریخچه‌ای ثبت نشده است.');
        return;
      }

      /* ---- حذف پیام ---- */
      const dl = e.target.closest('button[data-msg-del]');
      if(dl){
        e.stopPropagation();
        if(!await askConfirm('حذف پیام',
             'متن این پیام برداشته می‌شود و به‌جایش می‌نویسد که حذف شده. '
             + 'این کار برگشت‌پذیر نیست.', 'حذف کن')) return;
        dl.disabled = true; dl.textContent = '...';
        const row0 = (allMessages || []).find(x =>
          String(pick(x,N.id)) === String(dl.dataset.msgDel)) || {};
        /* متنِ حذف‌شده در تاریخچه هم نمی‌ماند (فقط زمان و کسی که حذف کرد) */
        const log0 = msgLogOf(row0).map(x => ({at: x.at, by: x.by})).concat([{at: todayShamsi() + ' ' + (new Date()).toTimeString().slice(0,5), by: activeUserName(), del: 1}]).slice(-20);
        const ok = await msgUpdate(dl.dataset.msgDel, MSG_DELETED, log0);
        if(!ok){
          dl.disabled = false; dl.textContent = 'حذف';
          showDialog('err','حذف نشد', lastServerError || 'دوباره تلاش کنید.');
          lastServerError = '';
          return;
        }
        /* همین‌جا روی صفحه عوض می‌شود؛ بقیه با همگام‌سازی بعدی (چند ثانیه) */
        try{ row0[N.msg[0]] = MSG_DELETED; row0[N.elog[0]] = log0; }catch(e2){}
        clearNetCache(); lastChatSig = '';
        renderMessages(document.getElementById('msgTo').value.trim());
        try{ renderPeoplePicker(''); }catch(e2){}
        loadMessages(true).catch(() => {});
        return;
      }

      /* ---- ویرایش پیام: کادر همان‌جا باز می‌شود ---- */
      const ed = e.target.closest('button[data-msg-edit]');
      if(ed){
        e.stopPropagation();
        const bub = ed.closest('.bubble');
        const txtEl = bub ? bub.querySelector('.b-text') : null;
        if(!txtEl || bub.querySelector('.b-edit')) return;
        const cur = txtEl.textContent;
        txtEl.hidden = true;
        txtEl.insertAdjacentHTML('afterend',
          '<div class="b-edit">'
          + '<textarea class="b-edit-in">' + esc(cur) + '</textarea>'
          + '<span class="b-edit-acts">'
          +   '<button type="button" class="mini go" data-msg-save="'
          +     esc(ed.dataset.msgEdit) + '">ثبت</button>'
          +   '<button type="button" class="mini" data-msg-cancel="1">انصراف</button>'
          + '</span></div>');
        const ta = bub.querySelector('.b-edit-in');
        if(ta){ ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
        return;
      }

      const cn = e.target.closest('button[data-msg-cancel]');
      if(cn){
        e.stopPropagation();
        const bub = cn.closest('.bubble');
        const box2 = bub ? bub.querySelector('.b-edit') : null;
        const t0 = bub ? bub.querySelector('.b-text') : null;
        if(box2) box2.remove();
        if(t0) t0.hidden = false;
        return;
      }

      const sv = e.target.closest('button[data-msg-save]');
      if(sv){
        e.stopPropagation();
        const bub = sv.closest('.bubble');
        const ta = bub ? bub.querySelector('.b-edit-in') : null;
        const val = ta ? ta.value.trim() : '';
        if(!val){ showDialog('warn','متن خالی','برای حذف پیام از دکمهٔ حذف استفاده کنید.'); return; }
        sv.disabled = true; sv.textContent = '...';
        const row1 = (allMessages || []).find(x =>
          String(pick(x,N.id)) === String(sv.dataset.msgSave)) || {};
        if(String(pick(row1,N.msg) || '') === val){
          sv.disabled = false; sv.textContent = 'ثبت';
          const bx = bub.querySelector('.b-edit'); if(bx) bx.remove();
          const tx = bub.querySelector('.b-text'); if(tx) tx.hidden = false;
          return;
        }
        /* فقط متن عوض می‌شود؛ نقل‌قول، پیوست‌ها و اسناد پیام سر جایشان می‌مانند */
        const keepL = String(pick(row1,N.msg) || '').split('\n'), isAtt = l => { const u = l.trim(); if(!/^(https?:\/\/|s3b?:)/.test(u)) return false; try{ return !!attachList(u)[0]; }catch(e2){ return false; } };
        const reL = keepL.filter(l => /^⟦re:[^⟧]*⟧$/.test(l)), refL = keepL.filter(l => /^⟦ref:[^⟧]*⟧$/.test(l)), attL = keepL.filter(isAtt);
        const val2 = reL.concat([val], attL, refL).join('\n');
        if(String(pick(row1,N.msg) || '') === val2){
          sv.disabled = false; sv.textContent = 'ثبت';
          const bx = bub.querySelector('.b-edit'); if(bx) bx.remove();
          const tx = bub.querySelector('.b-text'); if(tx) tx.hidden = false;
          return;
        }
        const ok = await msgUpdate(sv.dataset.msgSave, val2, msgLogPush(row1, pick(row1,N.msg)));
        if(!ok){
          sv.disabled = false; sv.textContent = 'ثبت';
          showDialog('err','ثبت نشد', lastServerError || 'دوباره تلاش کنید.');
          lastServerError = '';
          return;
        }
        clearNetCache();
        await loadMessages();
        renderMessages(document.getElementById('msgTo').value.trim());
        return;
      }

      const b = e.target.closest('button[data-nread]');
      if(!b) return;
      b.disabled = true;
      await sendAction({action:'nudgeRead', id: b.dataset.nread});
      clearNetCache();
      await loadMessages();
      renderPeoplePicker('');
      renderMessages(document.getElementById('msgTo').value.trim());
    });
  })();

  // رفتن به آیتمی که تلنگر روی آن زده شده
  /* بعد از رفتن به یک مورد، همهٔ پنجره‌های بستهٔ بالای آن باز می‌شوند */
  function openAncestors(el){
    if(!el) return;
    let n = el;
    while(n && n !== document.body){
      if(n.classList){
        if(n.classList.contains('adm-sec') && n.id && n.id.indexOf('secAdm') === 0){
          try{ admSetCat(n.id.slice(6), true); admHomeSet(false); }catch(e){}
        }
        if(n.classList.contains('adm-sec') && !n.classList.contains('open')){
          n.classList.add('open');
          const a1 = n.querySelector('.sec-ar'); if(a1) a1.textContent = '▴';
        }
        if(n.classList.contains('own-sec') && !n.classList.contains('open')){
          n.classList.add('open');
          const a2 = n.querySelector('.own-ar'); if(a2) a2.textContent = '▴';
        }
        if(n.classList.contains('subsec') && !n.classList.contains('open')){
          n.classList.add('open');
          const a3 = n.querySelector('.ss-ar'); if(a3) a3.textContent = '▴';
        }
        if(n.classList.contains('foldable') && !n.classList.contains('open')){
          n.classList.add('open');
          const a4 = n.querySelector('.eng-ar'); if(a4) a4.textContent = '▴';
        }
        if(n.classList.contains('tcal') && !n.classList.contains('open')){
          n.classList.add('open');
          const a5 = n.querySelector('.tt-arrow'); if(a5) a5.textContent = '▴';
        }
        if(n.classList.contains('rv') && n.classList.contains('adm-k')
           && !n.classList.contains('open')){
          n.classList.add('open');
        }
        if(n.classList.contains('band-line') && n.classList.contains('mb')
           && !n.classList.contains('mb-open')){
          try{ mbToggle(n, true); }catch(e){}
        }
        if(n.classList.contains('tfr-item') && !n.classList.contains('open')){
          /* کارت داخلش تازه ساخته می‌شود */
          try{ tfrToggle(n, true); }catch(e){}
        }
        /* نمای فهرستی: سطرِ فشرده را باز می‌کند تا کارت کاملش دیده شود */
        if(n.classList.contains('afr')){
          try{ if(typeof arFill === 'function') arFill(n); }catch(e){}
          try{ wrkOpenFastRow(n); }catch(e){}
        }
        if(n.classList.contains('adm-fast')){
          const holder = n.parentElement;
          if(holder && holder.classList.contains('adm-grp')) holder.classList.add('open');
        }
        if(n.classList.contains('adm-grp') && !n.classList.contains('open')){
          n.classList.add('open');
          const hg = n.querySelector('.adm-grp-head');
          if(hg) hg.setAttribute('aria-expanded', 'true');
          const ag = n.querySelector('.grp-ar'); if(ag) ag.textContent = '▴';
          try{ admGrpOpen.set(n.dataset.grp, true); }catch(e){}
        }
      }
      n = n.parentElement;
    }
  }

  const sleepMs = ms => new Promise(r => setTimeout(r, ms));
  function findItemEl(id, rootSel){
    try{ if(/taskView|panelTasks/.test(rootSel)) tkLazyFill(document.querySelector(rootSel)); }catch(e){}
    const q = String(id).replace(/["\\]/g, '\\$&');
    const els = Array.from(document.querySelectorAll(
      rootSel + ' [data-id="' + q + '"], ' + rootSel + ' [data-task-id="' + q + '"]'));
    const it = els.find(e => e.classList.contains('tfr-item') && !e.classList.contains('open'));
    if(it){ try{ tfrToggle(it, true); }catch(e){} }
    const els2 = it ? Array.from(document.querySelectorAll(
      rootSel + ' [data-id="' + q + '"], ' + rootSel + ' [data-task-id="' + q + '"]')) : els;
    /* بند صورتجلسه: خودِ بند، نه کل کارت جلسه — تا گردش و نظراتش باز شود */
    const band = els2.find(e => e.classList.contains('band-line') && e.classList.contains('mb'));
    if(band) return band;
    return els2.find(e => e.classList.contains('rv') || e.classList.contains('line')
                      || e.classList.contains('band-line')) || els2[0] || null;
  }
  /* تا ۴ ثانیه صبر می‌کند تا مورد رندر شود، همهٔ پنجره‌های بالایش را
     باز می‌کند و فقط وقتی واقعاً روی صفحه دیده می‌شود برمی‌گردد. */
  async function revealItem(id, rootSel, beforeTry){
    try{ kpCancelAt = Date.now(); }catch(e){}
    const t0 = Date.now();
    let last = null;
    while(Date.now() - t0 < 4000){
      if(beforeTry) beforeTry();
      const el = findItemEl(id, rootSel);
      if(el){
        openAncestors(el);
        if(el.getClientRects().length){
          last = el;
          // اگر در همین لحظه رندر دوباره‌ای در راه است، کمی بعد دوباره بسنج
          await sleepMs(120);
          const again = findItemEl(id, rootSel);
          if(again === el && el.getClientRects().length) return el;
          continue;
        }
      }
      await sleepMs(150);
    }
    return last && document.body.contains(last) ? last : null;
  }
  /* مورد را وسطِ صفحه می‌آورد. چون باز شدن پنجره‌های بالادست و
     بارگذاری فونت ارتفاع صفحه را جابه‌جا می‌کند، چند بار دیگر هم
     (پس از آرام شدن چیدمان) دوباره وسط‌چین می‌شود. */
  function centerOn(el){
    if(!el || !document.body.contains(el)) return;
    const box = el.closest('.modal, .dk-card, .mg-changes');
    if(box && box.scrollHeight > box.clientHeight){
      try{ el.scrollIntoView({block:'center', behavior:'smooth'}); }catch(e){ el.scrollIntoView(); }
      return;
    }
    const r = el.getBoundingClientRect();
    const tall = r.height > window.innerHeight * 0.7;
    const y = r.top + window.scrollY
      - (tall ? stickyOffset() + 12 : (window.innerHeight / 2 - r.height / 2));
    window.scrollTo({top: Math.max(0, y),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }
  function flashItem(el){
    centerOn(el);
    [320, 800, 1400].forEach(ms => setTimeout(() => centerOn(el), ms));
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 2400);
  }

  async function gotoAdminItem(kind, id, gotoWho, noDeck){
    try{ window.admLzAll && window.admLzAll(document.getElementById('adminView')); }catch(e){}
    // اعلان جریمه: پنل خودِ شخص، بخش «جریمه‌ها»
    // اعلان مرخصی: کارتابل خودِ شخص، بخش «مرخصی»
    /* اعلان ایمنی (HSE) ← میز کار، زبانهٔ HSE و همان گزارش */
    if(kind === 'ایمنی' || kind === 'hse' || kind === 'HSE'){ try{ window.hseOpenCode && window.hseOpenCode(String(id || '')); }catch(e){} return null; }
    if(kind === 'صندوق ورودی'){ try{ window.ibOpenAny ? window.ibOpenAny(String(id || '')) : window.umOpenIb('in', ''); }catch(e){} return null; }
    /* گزارش روزانه (اعلان نقص گزارش و تلنگرش): پیش‌تر هیچ‌جا باز نمی‌شد */
    if(kind === 'daily' || kind === 'missing' || kind === 'گزارش روزانه'){
      const d = normDate(id || '') || todayShamsi(), who = gotoWho || '';
      const mine = !who || nameKey(who) === nameKey(activeUserName());
      try{ if(mine && tabOk('write')){ if(typeof dateInput !== 'undefined' && dateInput){ dateInput.value = toFa(d); try{ dateInput.dispatchEvent(new Event('change', {bubbles: true})); }catch(e){} } window.homeWrite('crew'); }
        else window.homeOpenDay(d); }catch(e){ try{ window.homeOpenDay(d); }catch(e2){} }
      return null; }
    if(kind === LEAVE_KIND){
      h3Open('kart', 'leave', 'مرخصی');
      return null;
    }
    if(kind === REG_NOTE){ const [k, x] = String(id || '').split('|'); if(REGS[k]) window.regGo(k, x); return null; }
    if(kind === 'تغییرات' || kind === 'co'){ try{ switchTab('tasks'); window.coGo && window.coGo(String(id || '')); }catch(e){} return null; }
    if(kind === 'ماشین‌آلات' || kind === 'mc'){ try{ switchTab('tasks'); window.wpickSetMode && window.wpickSetMode('mc'); }catch(e){} return null; }
    if(kind === 'کنترل کیفیت' || kind === 'qc'){
      try{ switchTab('tasks'); window.qcGo && window.qcGo(String(id || '')); }catch(e){}
      return null;
    }
    if(kind === 'انبار' || kind === 'wh'){
      try{ switchTab('tasks'); const no = String(id || ''); window.whGo && window.whGo(no); }catch(e){}
      return null;
    }
    if(kind === PRC_NOTE_KIND || kind === 'prc'){
      try{ switchTab('tasks'); window.wpickSetMode && window.wpickSetMode('prc'); prcState.tab = 'list'; prcState.q = String(id || ''); prcState.f = 'all'; await prcRender(); }catch(e){}
      return null;
    }
    if(kind === 'جریمه'){
      h3Open('kart', 'fine', 'جریمه‌ها');
      return null;
    }
    /* ابلاغ فعالیت عمومیِ مشخص: همان کارت فعلیِ فعالیت باز می‌شود، نه جدول قدیمی افراد */
    if(kind === 'general' && id && String(id) !== 'general'){
      try{ if(window.deckOpenAt && window.deckOpenAt('task', id)) return null; }catch(e){}
      kind = 'task';
    }
    // ابلاغ فعالیت عمومی بی‌شناسه → لیست فعالیت همان شخص
    if(kind === 'general'){
      const who = gotoWho || activeUserName();
      // فیلتر پیش از تعویض تب ست می‌شود، وگرنه switchTab خودش لیست همه را می‌آورد
      const inp = document.getElementById('taskWho');
      if(inp) inp.value = who || '';
      if(personCombos['comboTaskWho']) personCombos['comboTaskWho'].set(who || '');
      taskFocusWho = who || '';
      tasksPanelOpen = true;
      tasksLoaded = true;    // جلوی بارگذاری دوبارهٔ switchTab را می‌گیرد
      switchTab('tasks');
      tasksLoaded = false;
      await loadTasks();
      setTimeout(() => {
        const view = document.getElementById('taskView');
        if(view){
          view.querySelectorAll('.eng.foldable:not(.open)').forEach(c => {
            c.classList.add('open');
            const a6 = c.querySelector('.eng-ar'); if(a6) a6.textContent = '▴';
          });
          view.querySelectorAll('.subsec:not(.open)').forEach(c => {
            c.classList.add('open');
            const a7 = c.querySelector('.ss-ar'); if(a7) a7.textContent = '▴';
          });
          scrollToSection(view);
        }
      }, 350);
      return;
    }
    if(!id) return;

    // فعالیت‌ها در تب «فعالیت» هستند، نه در بخش اداری
    const TASK_KINDS = ['task','tasks','activity','فعالیت'];
    /* سندِ دفتر فنی که از لیست فعالیت، کارت‌ها یا اعلان با نوع «فعالیت»
       آمده، در خودِ دفتر فنی و با کارت فعلی‌اش باز می‌شود، نه در لیست
       فعالیت با نمای قدیمی */
    const KIND_FA = {'صورت وضعیت':'statement','قرارداد':'contract','نامه':'letter','صورتجلسه':'minute','اسناد طراحی':'design'};
    if(KIND_FA[kind]) kind = KIND_FA[kind];
    if(TASK_KINDS.indexOf(String(kind)) !== -1){
      try{
        const sid = String(id);
        const tr = (tasksAll || []).find(t => t && t.__adm && (String(t.__admId || '') === sid || String(pick(t,T.id) || '') === sid));
        if(tr && tr.__admKind && tr.__admId){ kind = tr.__admKind; id = tr.__admId; }
        else{
          const h = (adminAll || []).find(x => String(pick(x.row,AD.id)) === sid);
          if(h) kind = h.kind;
          else{
            const dk = (typeof deckIndex !== 'undefined') ? deckIndex.get(sid) : null;
            if(dk && dk.kind && dk.kind !== 'task') kind = dk.kind;
            else{
              const A = (await fetchBundle(normDate(dateInput.value) || todayShamsi())).admin || {};
              const K = {statements:'statement', contracts:'contract', minutes:'minute', letters:'letter', designs:'design'};
              for(const k of Object.keys(K)){
                if((A[k] || []).some(r => String(pick(r,AD.id)) === sid)){ kind = K[k]; break; }
              }
            }
          }
        }
      }catch(e){}
    }
    /* هر جا که باشیم: خودِ کارت همان‌جا باز می‌شود؛ رفتن به صفحهٔ فهرست فقط اگر در کارت‌ها نبود */
    /* noDeck = 'doc' (از اعلان‌ها): سند دفتر فنی در خود دفتر فنی باز می‌شود، فعالیت در کارت‌ها */
    const skipDeck = noDeck === 'doc' ? ['statement', 'contract', 'letter', 'minute', 'design', 'transmittal'].indexOf(String(kind)) !== -1 : !!noDeck;
    try{ if(!skipDeck && window.deckOpenAt && window.deckOpenAt(TASK_KINDS.indexOf(String(kind)) !== -1 ? 'task' : kind, id)) return null; }catch(e){}
    if(TASK_KINDS.indexOf(String(kind)) !== -1){
      /* فیلتر شخص یا جست‌وجو ممکن است مورد را پنهان کرده باشد */
      try{
        const tw = document.getElementById('taskWho'); if(tw) tw.value = '';
        if(personCombos && personCombos['comboTaskWho']) personCombos['comboTaskWho'].set('');
        qTask = '';
        const si = document.querySelector('#taskSearch .sd-in'); if(si){ si.value = ''; const sx = si.closest('.sd2'); if(sx && sx.sdSync) sx.sdSync(); }
      }catch(e){}
      tasksPanelOpen = true;
      switchTab('tasks');
      await loadTasks();
      const el2 = await revealItem(id, '#panelTasks', () => {
        // فعالیت تکمیل‌شده داخل پنجرهٔ «تکمیل‌شده» است
        document.querySelectorAll('#taskView .tcal.tpanel:not(.open)').forEach(c => {
          c.classList.add('open');
          const a = c.querySelector('.tt-arrow'); if(a) a.textContent = '▴';
          if(c.classList.contains('donep')) donePanelOpen = true; else tasksPanelOpen = true;
        });
      });
      if(el2) flashItem(el2);
      else showDialog('warn','پیدا نشد','این فعالیت در فهرست نیست؛ شاید حذف شده یا فیلتر فهرست آن را پنهان کرده است.');
      return el2;
    }

    /* سند از قبل بار شده: بی‌بارگذاری و رندر دوبارهٔ کل دفتر فنی، مستقیم به همان دسته و مورد */
    const had = adminLoaded && document.getElementById('admList-statement')
      && (adminAll || []).find(x => String(pick(x.row,AD.id)) === String(id));
    switchTab('admin');
    if(had){ try{ admSetCat(had.kind, true); admHomeSet(false); }catch(e){} }
    else{ await loadAdmin(); try{ admSetCat(KIND_LABEL[kind] ? kind : 'statement', true); admHomeSet(false); }catch(e){} }
    /* نامه: فهرست فقط یک جهت (ارسالی یا دریافتی) را نشان می‌دهد؛ جهت همان نامه انتخاب می‌شود */
    try{ const h0 = (adminAll || []).find(x => x.kind === 'letter' && String(pick(x.row,AD.id)) === String(id)); if(h0){ const d0 = ltrDirOf(h0.row); if(d0 && d0 !== admLtrDir){ admLtrDir = d0; try{ localStorage.setItem('siteLogM.ltrDir', d0); }catch(e){} applyAdminFilters(); try{ window.__admBarPaint && window.__admBarPaint(); }catch(e){} } } }catch(e){}
    // اگر فیلتر یا جست‌وجویی مورد را پنهان کرده، اول پاکش کن
    let el = await revealItem(id, '#adminView');
    if(!el && (qAdmin || elVal('fAdmOwner') || elVal('fAdmParty') || elVal('fAdmNotify'))){
      try{
        qAdmin = '';
        const si = document.querySelector('#admSearch .sd-in'); if(si){ si.value = ''; const sx = si.closest('.sd2'); if(sx && sx.sdSync) sx.sdSync(); }
        ['fAdmOwner','fAdmParty','fAdmNotify'].forEach(k => { const f = document.getElementById(k); if(f) f.value = ''; });
        if(personCombos && personCombos['comboAdmResp']) personCombos['comboAdmResp'].set('');
        applyAdminFilters();
      }catch(e){}
      el = await revealItem(id, '#adminView');
    }
    if(el){
      /* از جست‌وجوی اصلی یا اعلان: خود کارت باز می‌شود، نه فقط سطر فهرست */
      try{
        let card = el.classList.contains('rv') ? el : el.closest('.rv.adm-k');
        if(!card && el.classList.contains('afr')){ wrkOpenFastRow(el, true); const b = el.parentNode.querySelector('[data-afrbody="' + CSS.escape(String(id)) + '"]'); card = b && b.querySelector('.rv.adm-k'); }
        if(card) admExpandCard(card, true);
      }catch(e){}
      flashItem(el);
      /* زیر سربرگ چسبان پنهان نماند (گوشی) */
      setTimeout(() => { try{ const r = el.getBoundingClientRect(); if(r.top < 80 || r.top > innerHeight - 80) window.scrollBy({top: r.top - 96, behavior: 'smooth'}); }catch(e){} }, 120);
    }
    else showDialog('warn','یافت نشد','این مورد دیگر در فهرست نیست.');
    return el;
  }

  // پنجرهٔ ارسال تلنگر
  let nudgeCtx = null;
  let nudgeExtra = new Set();
  function nudgePicksHtml(main){
    const me = activeUserName();
    return listNames()
      .filter(n => nameKey(n) !== nameKey(me) && nameKey(n) !== nameKey(main))
      .map(n => '<button type="button" class="nd-p' + (nudgeExtra.has(n) ? ' on' : '') + '" '
        + 'data-nd-pick="' + esc(n) + '">' + avatarHtml(n, '', true)
        + '<span>' + esc(n) + '</span></button>').join('');
  }
  /* متن‌های آمادهٔ تلنگر — فقط برای سطح ۱ و ۲. لحن‌ها از یادآوری
     ساده تا پیگیری جدی مرتب شده‌اند تا انتخاب درست راحت باشد. */
  const NUDGE_PRESETS = [
    'یادآوری: این مورد در انتظار اقدام شماست.',
    'موعد این مورد گذشته است؛ لطفاً وضعیتش را به‌روز کنید.',
    'چند روز است بی‌حرکت مانده؛ اگر مانعی هست اطلاع بدهید.',
    'پیگیری نشده است. لطفاً امروز رسیدگی کنید.',
    'بابت تأخیر در این مورد، علت را در نظرات بنویسید.',
    'وضعیت این مورد در سامانه ثبت نشده؛ لطفاً تکمیل کنید.',
    'در انتظار پاسخ شما هستیم تا کار به مرحلهٔ بعد برود.',
    'این مورد بحرانی شده است؛ نیاز به اقدام فوری دارد.',
    'لطفاً مدارک یا پیوست این مورد را تکمیل کنید.',
    'اگر این مورد تمام شده، وضعیتش را انجام‌شده کنید.'
  ];


  /* موضوع‌های آماده، برای همه: برچسب کوتاه ← متن کامل */
  const ND_QUICK = [
    ['پیگیری وضعیت', 'لطفاً وضعیت این مورد را به‌روز کنید.'],
    ['موعد گذشته', 'موعد این مورد گذشته است؛ لطفاً رسیدگی کنید.'],
    ['پاسخ لازم', 'در انتظار پاسخ شما هستیم تا کار به مرحلهٔ بعد برود.'],
    ['مدارک ناقص', 'مدارک یا پیوست این مورد را تکمیل کنید.'],
    ['مانع دارد؟', 'اگر مانعی هست، در نظرات همین مورد بنویسید.'],
    ['تمام شده؟', 'اگر این مورد تمام شده، وضعیتش را انجام‌شده کنید.']
  ];
  /* کتابخانهٔ متن‌های آماده، دسته‌بندی‌شده برای فهرست کشویی */
  const ND_LIB = [
    ['پیگیری و وضعیت', [
      'لطفاً وضعیت این مورد را به‌روز کنید.',
      'یادآوری: این مورد در انتظار اقدام شماست.',
      'آخرین وضعیت این مورد را در نظرات بنویسید.',
      'چند روز است بی‌حرکت مانده؛ لطفاً پیگیری کنید.',
      'لطفاً امروز رسیدگی و نتیجه را اعلام کنید.',
      'وضعیت این مورد در سامانه ثبت نشده؛ لطفاً تکمیل کنید.',
      'اگر این مورد تمام شده، وضعیتش را انجام‌شده کنید.'
    ]],
    ['موعد و زمان‌بندی', [
      'موعد این مورد گذشته است؛ لطفاً رسیدگی کنید.',
      'موعد این مورد نزدیک است؛ لطفاً برنامه‌ریزی کنید.',
      'لطفاً زمان دقیق اتمام این مورد را اعلام کنید.',
      'تأخیر این مورد روی کارهای بعدی اثر گذاشته است.',
      'بابت تأخیر، علت را در نظرات بنویسید.'
    ]],
    ['بررسی و تأیید', [
      'بررسی داخلی این مورد منتظر شماست.',
      'لطفاً نظر کارشناسی خود را ثبت کنید.',
      'در انتظار تأیید شما هستیم تا کار به مرحلهٔ بعد برود.',
      'مبالغ و مقادیر این صورت‌وضعیت را کنترل کنید.',
      'اصلاحات خواسته‌شده را اعمال و دوباره ارسال کنید.',
      'لطفاً امضا و ابلاغ این مورد را نهایی کنید.'
    ]],
    ['مدارک و پیوست', [
      'مدارک یا پیوست این مورد را تکمیل کنید.',
      'نسخهٔ امضاشده را بارگذاری کنید.',
      'نقشه یا مدرک مرجع این مورد پیوست نشده است.',
      'صورتجلسه یا مستندات تحویل را ضمیمه کنید.'
    ]],
    ['پیمانکار و کارفرما', [
      'لطفاً با پیمانکار هماهنگ و نتیجه را اعلام کنید.',
      'پاسخ کارفرما را پیگیری کنید.',
      'نامهٔ لازم را برای طرف قرارداد ارسال کنید.',
      'پیمانکار منتظر پاسخ ماست؛ لطفاً اقدام کنید.'
    ]],
    ['موانع و هشدار', [
      'اگر مانعی هست، در نظرات همین مورد بنویسید.',
      'این مورد بحرانی شده است؛ نیاز به اقدام فوری دارد.',
      'لطفاً برای رفع مانع این مورد جلسه هماهنگ کنید.',
      'مدیریت پروژه پیگیر این مورد است.'
    ]]
  ];
  /* فوریت و مهلت در خود متن ذخیره می‌شود: «⟦فوری⟧ متن — مهلت پاسخ: فردا» */
  function ndParse(msg){
    let t = String(msg || ''), urg = '', dl = '';
    const m = t.match(/^⟦(مهم|فوری)⟧\s*/); if(m){ urg = m[1]; t = t.slice(m[0].length); }
    const d = t.match(/\s*—\s*مهلت پاسخ:\s*(.+)$/); if(d){ dl = d[1]; t = t.slice(0, d.index); }
    return {urg, dl, text: t};
  }
  /* پیامِ خودکارِ ابلاغ (فعالیت عمومی یا اجرایی) تلنگر نیست */
  function isAnnounceRow(r){ return /^فعالیت (عمومی|اجرایی) از سوی .* به شما ابلاغ شد/.test(String(pick(r,N.msg) || '')); }
  window.isAnnounceRow = isAnnounceRow;
  function openNudge(to, kind, itemId, title){
    /* مورد بی‌مسئول: تلنگر همچنان هست؛ گیرنده از فهرست انتخاب می‌شود */
    const pickTo = !to; to = to || '';
    nudgeCtx = {to, kind, itemId, title, urg:'', dl:''};
    nudgeExtra = new Set();
    document.getElementById('nudgeTitle').textContent = to || 'گیرنده را انتخاب کنید';
    document.getElementById('nudgeTo').textContent = title || '';
    document.getElementById('nudgeMsg').value = '';
    const av = document.getElementById('nudgeAva'); if(av) av.innerHTML = avatarHtml(to, '', true);
    const qk = document.getElementById('nudgeQuick');
    if(qk) qk.innerHTML = '<option value="">یک متن آماده انتخاب کنید…</option>'
      + ND_LIB.map(([g, list], gi) => '<optgroup label="' + esc(g) + '">'
          + list.map((t, ti) => '<option value="' + gi + '.' + ti + '">' + esc(t) + '</option>').join('') + '</optgroup>').join('');
    document.querySelectorAll('#nudgeUrg button, #nudgeDl button').forEach(b => b.classList.toggle('on', !b.dataset.urg && !b.dataset.dl));
    /* تلنگرهای قبلیِ همین مورد، تا تکراری فرستاده نشود */
    const hs = document.getElementById('nudgeHist');
    if(hs){
      const rows = itemId ? ((nudgeCache && nudgeCache.rows) || []).filter(r => String(pick(r,N.itemId) || '') === String(itemId)
        && pick(r,N.kind) !== COMMENT_KIND && pick(r,N.kind) !== MSG_KIND && !isMentionRow(r) && !isReactRow(r) && !isTbRow(r) && !isRemindRow(r) && !isAnnounceRow(r))
        .sort((x, y) => String(pick(y,N.time)).localeCompare(String(pick(x,N.time)))).slice(0, 3) : [];
      hs.innerHTML = rows.length ? '<span class="nd2-lb">تلنگرهای قبلی این مورد</span>' + rows.map(r => {
          const p = ndParse(pick(r,N.msg));
          return '<div class="nd2-h' + (p.urg === 'فوری' ? ' f' : '') + '">' + avatarHtml(pick(r,N.from), 'xs', true)
            + '<span><b>' + esc(String(pick(r,N.from) || '').replace(/^(آقای|خانم|مهندس)\s+/, '')) + ' ← ' + esc(String(pick(r,N.to) || '').replace(/^(آقای|خانم|مهندس)\s+/, '')) + '</b>' + esc(p.text) + '</span>'
            + '<i>' + esc(stampFa(pick(r,N.time)) || '') + '</i></div>';
        }).join('') : '';
    }
    const pk = document.getElementById('nudgePicks');
    if(pk){ pk.hidden = !pickTo; pk.innerHTML = nudgePicksHtml(to); }
    const mb = document.getElementById('nudgeMoreBtn');
    if(mb) mb.classList.remove('on');
    const pm = document.getElementById('profileModal');
    if(pm && !pm.hidden) pm.hidden = true;
    const nm = document.getElementById('nudgeModal');
    nm.style.zIndex = '95';
    nm.hidden = false;
  }
  (function(){
    const bg = document.getElementById('nudgeModal');
    document.getElementById('nudgeX').addEventListener('click', () => { bg.hidden = true; });

    /* انتخاب متن آماده آن را به پیام اضافه می‌کند، جایش را نمی‌گیرد —
       تا بشود چند مورد را پشت هم گذاشت یا چیزی به آن افزود. */
    bg.addEventListener('change', e => {
      const q2 = e.target.closest('#nudgeQuick');
      if(q2){
        if(!q2.value) return;
        const [gi, ti] = q2.value.split('.').map(Number);
        const t = (ND_LIB[gi] || [,[]])[1][ti];
        const box = document.getElementById('nudgeMsg');
        if(t && box && box.value.indexOf(t) === -1){
          const cur = box.value.trim();
          box.value = cur ? cur + ' ' + t : t;
          box.dispatchEvent(new Event('input', {bubbles:true}));
        }
        q2.value = '';
        return;
      }
      const sel = e.target.closest('#nudgePreset');
      if(!sel || sel.value === '') return;
      const t = NUDGE_PRESETS[+sel.value];
      const box = document.getElementById('nudgeMsg');
      if(t && box){
        const cur = box.value.trim();
        box.value = cur ? (cur + ' ' + t) : t;
        box.focus();
      }
      sel.value = '';
    });
    bg.addEventListener('click', e => { if(e.target === bg) bg.hidden = true; });
    bg.addEventListener('click', e => {
      const u = e.target.closest('#nudgeUrg [data-urg]');
      if(u && nudgeCtx){ nudgeCtx.urg = u.dataset.urg; bg.querySelectorAll('#nudgeUrg button').forEach(b => b.classList.toggle('on', b === u));
        const sb = document.getElementById('nudgeSend'); if(sb) sb.classList.toggle('f', u.dataset.urg === 'فوری'); return; }
      const d = e.target.closest('#nudgeDl [data-dl]');
      if(d && nudgeCtx){ nudgeCtx.dl = d.dataset.dl; bg.querySelectorAll('#nudgeDl button').forEach(b => b.classList.toggle('on', b === d)); return; }
      const q = e.target.closest('[data-ndq]');
      if(q){ const t = ND_QUICK[+q.dataset.ndq][1]; const box = document.getElementById('nudgeMsg');
        if(box){ box.value = box.value.indexOf(t) !== -1 ? box.value : (box.value.trim() ? box.value.trim() + ' ' + t : t); }
        q.classList.add('on'); }
    });
    document.getElementById('nudgeSend').addEventListener('click', async e => {
      const btn = e.currentTarget;          // بعد از await مقدارش خالی می‌شود
      if(!nudgeCtx) return;
      let msg = document.getElementById('nudgeMsg').value.trim();
      if(!msg){ showDialog('warn','پیام خالی است','یک موضوع انتخاب کنید یا پیام کوتاهی بنویسید.'); return; }
      msg = (nudgeCtx.urg ? '⟦' + nudgeCtx.urg + '⟧ ' : '') + msg + (nudgeCtx.dl ? ' — مهلت پاسخ: ' + nudgeCtx.dl : '');
      btn.disabled = true;
      if(!nudgeCtx.to){ const f = Array.from(nudgeExtra)[0]; if(!f){ btn.disabled = false; showDialog('warn','گیرنده انتخاب نشده','از فهرست، دست‌کم یک نفر را انتخاب کنید.'); return; } nudgeCtx.to = f; nudgeExtra.delete(f); }
      const targets = [nudgeCtx.to].concat(Array.from(nudgeExtra).filter(n => nameKey(n) !== nameKey(nudgeCtx.to)));
      let done = 0;
      for(const who of targets){
        const ok = await nudgeTo(who, nudgeCtx.kind, nudgeCtx.title, msg, nudgeCtx.itemId, {date: normDate(dateInput.value) || todayShamsi()});
        if(ok) done++;
      }
      btn.disabled = false;
      bg.hidden = true;
      if(done) showDialog('ok','تلنگر فرستاده شد',
        done === 1 ? ('پیام شما برای ' + nudgeCtx.to + ' ثبت شد.')
                   : ('پیام شما برای ' + toFa(done) + ' نفر ثبت شد.'));
      else showDialog('err','ارسال نشد', lastServerError || 'دوباره تلاش کنید.');
      lastServerError = '';
      if(typeof refreshBadges === 'function') refreshBadges(true);
    });
    // انتخاب گیرندگان بیشتر
    document.getElementById('nudgeMoreBtn').addEventListener('click', e => {
      const pk = document.getElementById('nudgePicks');
      pk.hidden = !pk.hidden;
      e.currentTarget.classList.toggle('on', !pk.hidden);
    });
    bg.addEventListener('click', e => {
      const b2 = e.target.closest('[data-nd-pick]');
      if(!b2) return;
      const n = b2.dataset.ndPick;
      if(nudgeExtra.has(n)) nudgeExtra.delete(n); else nudgeExtra.add(n);
      b2.classList.toggle('on', nudgeExtra.has(n));
      const sb = document.getElementById('nudgeSend');
      if(sb) sb.textContent = nudgeExtra.size ? 'ارسال تلنگر به ' + toFa(nudgeExtra.size + 1) + ' نفر' : 'ارسال تلنگر';
    });
  })();


