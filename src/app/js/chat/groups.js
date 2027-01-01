  /* ====== گفت‌وگو — گروه‌ها، وضعیت آنلاین، خوانده‌شدنِ اتاق‌ها ======
     گروه: lists «گروه گفت‌وگو» = «شناسه¦{n نام, m اعضا, by مدیر گروه, at ساخت, ic نشان, h رنگ, d توضیح, p عکس}»؛ پیامِ گروه به «گروه:شناسه» فرستاده می‌شود.
     امنیت روی سرور است (chat_secure.sql): فقط اعضا پیام گروه را می‌بینند و می‌فرستند، گیرنده متن را عوض نمی‌کند،
     گروه را فقط سازنده یا مدیر سامانه تغییر می‌دهد. تا آن فایل اجرا نشده، ساخت گروه بسته است. */
  const GRP_K = 'گروه گفت‌وگو', GRP_P = 'گروه:';
  let chatGroups = new Map();
  const isGrp = t => String(t || '').indexOf(GRP_P) === 0;
  const isRoom = t => t === PUBLIC_ROOM || isGrp(t);
  const grpOf = t => chatGroups.get(String(t || '').slice(GRP_P.length)) || null;
  const grpMine = g => !!g && (g.m || []).some(n => nameKey(n) === nameKey(activeUserName()));
  const chatTitle = t => isGrp(t) ? ((grpOf(t) || {}).n || 'گروه') : t;
  function grpParse(v){ const s = String(v || ''), i = s.indexOf('¦'); if(i < 1) return null; try{ const o = JSON.parse(s.slice(i + 1)) || {}; return {id: s.slice(0, i), n: String(o.n || 'گروه'), m: Array.isArray(o.m) ? o.m.map(String) : [], by: String(o.by || ''), at: o.at || '', ic: o.ic || '', h: o.h || '', d: String(o.d || ''), p: String(o.p || ''), raw: s}; }catch(e){ return null; } }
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
    if(isGrp(room) && !grpMine(grpOf(room))) return 0;
    let n = 0; const H = chtHid(); (allMessages || []).forEach(r => { if(pick(r,N.kind) !== MSG_KIND || pick(r,N.to) !== room || H.has(String(pick(r,N.id)))) return; if(cmIsNew(r, room)) n++; });
    return n;
  }
  /* اولین بار: پیام‌های قدیمیِ اتاق‌ها خوانده‌شده حساب می‌شوند (وگرنه همهٔ تاریخچه «تازه» بود) */
  try{ const m = crMap(); if(!m.__init){ m.__init = Date.now(); try{ localStorage.setItem(CR_K(), JSON.stringify(m)); }catch(e){} } }catch(e){}
  const roomsUnreadAll = () => { const f = p => chtHas('Mute', p) ? 0 : roomUnread(p); let n = f(PUBLIC_ROOM); chatGroups.forEach(g => { if(grpMine(g)) n += f(GRP_P + g.id); }); return n; };
  window.roomsUnreadAll = roomsUnreadAll;

  /* ---- آنلاین ---- */
  const PRS = {map: new Map(), ok: null};
  async function presTick(ping){
    if(PRS.ok === false || !activeUserName()) return;
    try{
      const r = await supaFetch('rpc/pm_presence', {method: 'POST', body: {p_ping: ping !== false}});
      PRS.ok = true; PRS.map = new Map((Array.isArray(r) ? r : []).map(x => [nameKey(x.n), Date.parse(x.t) || 0]));
      chtPaint();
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

  /* نشان گروه: خودش انتخاب کرده یا از روی نامش */
  const grpFace = g => [g.ic || grpIcon(g.n), g.h || grpHue(g.n)];
  const grpPic = g => { const a = g && g.p && attachList(g.p)[0]; return a && a.full ? a : null; };
  /* عکس گروه؛ اگر نگذاشته‌اند نشان و رنگ */
  function grpAva(g, cls){ const a = grpPic(g); if(a) return '<span class="cht-av pc ' + (cls || '') + '">' + chtTh1(a) + '</span>'; const f = grpFace(g || {n: 'گروه'}); return chtTile(f[0], f[1], cls); }
  const grpCanEdit = g => !!g && (nameKey(g.by) === nameKey(activeUserName()) || isAdminUser());
  /* ثبت گروه: o فقط چیزهایی که عوض شده؛ رویداد ورود، خروج و نام در خود گفت‌وگو هم می‌نشیند */
  async function grpPut(g, o){
    const n = Object.assign({n: g.n, m: g.m, by: g.by, at: g.at, ic: g.ic, h: g.h, d: g.d, p: g.p}, o), v = {}; Object.keys(n).forEach(k => { if(n[k]) v[k] = n[k]; });
    if(!v.m.some(x => nameKey(x) === nameKey(v.by))) v.m = [v.by].concat(v.m); const val = g.id + '¦' + JSON.stringify(v);
    if(g.raw) await supaFetch('lists?kind=eq.' + encodeURIComponent(GRP_K) + '&value=eq.' + encodeURIComponent(g.raw), {method: 'PATCH', body: {value: val}});
    else await supaFetch('lists', {method: 'POST', body: [{kind: GRP_K, value: val}]});
    chatGroups.set(g.id, grpParse(val)); try{ clearNetCache(); }catch(e){}
    const ev = (k, L) => nudgeTo(GRP_P + g.id, MSG_KIND, '', chtEvTok(k, L), ''); if(!g.raw) await ev('new', []); else{ const d = grpDiff(g.m, v.m, nameKey); if(d.add.length) await ev('add', d.add); if(d.del.length) await ev('del', d.del); if(v.n !== g.n) await ev('name', [v.n]); if((v.p || '') !== (g.p || '')) await ev('pic', v.p ? [] : ['x']); if(nameKey(v.by) !== nameKey(g.by)) await ev('own', [v.by]); }
    lastServerError = ''; cmConvs(1); chtPaint(); return chatGroups.get(g.id);
  }
