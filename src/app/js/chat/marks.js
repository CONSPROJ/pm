  /* ====== دیده شدن و پیام‌های پنهان ======
     پیام شخصی وضعیت خودش را دارد (nudges.state). برای گروه، گفت‌وگوی عمومی و گفت‌وگوی سند، هر نفر یک ردیف کوچک در lists دارد:
     «خواندهٔ گفت‌وگو» = «کلید نام¦{گفت‌وگو: زمان}». فقط وقتی پیام تازه‌تری دیده شود نوشته می‌شود؛ همان ردیف، خوانده‌های گوشی و رایانه را هم یکی می‌کند.
     «حذف فقط برای من»: شناسهٔ پیام‌ها در «پیام پنهان» = «کلید نام~تکه¦{L}»؛ خود پیام برای دیگران می‌ماند. */
  const CHT_RD = 'خواندهٔ گفت‌وگو', CHT_HD = 'پیام پنهان', CHM = {M: new Map(), sig: '', me: '', out: {}, t: 0, no: 0, n: 0, hk: '', H: new Set()};
  const chtMe = () => chatKey(activeUserName());

  /* ---- نشان خواندن ---- */
  function chtMarksSet(L){
    const me = chtMe(), s = JSON.stringify(L.map(x => [x.id, x.o])); if(CHM.sig === s && CHM.me === me) return false; CHM.sig = s; CHM.me = me;
    CHM.M = new Map(L.map(x => [chatKey(x.id), chtMarkOpen(x.o)])); const my = CHM.M.get(me), m = crMap(); let ch = 0;
    if(my) Object.keys(my).forEach(p => { if(my[p] > (+m[p] || 0)){ m[p] = my[p]; ch = 1; } });
    if(ch) try{ localStorage.setItem(CR_K(), JSON.stringify(m)); }catch(e){} return true;
  }
  async function chtMarksPull(){ if(!activeUserName()) return; try{ if(chtMarksSet(await fxList(CHT_RD, true))){ cmConvs(1); chtPaint(); } }catch(e){} }
  /* تا وقتی پیام خودم هنوز همه‌جا دیده نشده، هر چند ضربان یک بار می‌پرسد */
  function chtMarksTick(){ if(++CHM.n % 4 || !CHT.to || !(isRoom(CHT.to) || isItm(CHT.to))) return; const A = cmConvMsgs(CHT.to).filter(chtMine), r = A[A.length - 1]; if(r && Date.now() - msgT(r) < 7 * 864e5 && chtSeenOf(CHT.to, r).off.length) chtMarksPull(); }
  function chtMarkPush(p){
    const L = cmConvMsgs(p).filter(r => !chtMine(r)), t = L.length ? msgT(L[L.length - 1]) : 0; if(!t || Date.now() < CHM.no) return;
    const my = CHM.M.get(chtMe()) || {}; if((my[p] || 0) >= t || (CHM.out[p] || 0) >= t) return;
    CHM.out[p] = Math.max(Date.now(), t); clearTimeout(CHM.t); CHM.t = setTimeout(chtMarkSave, 1200);
  }
  async function chtMarkSave(){
    const out = CHM.out, me = chtMe(); if(!me || !Object.keys(out).length) return;
    try{ chtMarksSet(await fxList(CHT_RD, true)); const M = Object.assign({}, CHM.M.get(me), out); await fxPut(CHT_RD, me, chtMarkPack(M)); CHM.M.set(me, M); CHM.out = {}; }
    catch(e){ CHM.out = {}; CHM.no = Date.now() + 60000; lastServerError = ''; }
  }

  /* ---- چه کسانی دیدند ---- */
  const chtSeers = p => { const me = chtMe(), S = new Set(); return (p === PUBLIC_ROOM ? chtPeople() : chtWho(p)).filter(n => { const k = chatKey(n); return n && k !== me && !S.has(k) && S.add(k); }); };
  let chtSaid = {k: '', t: 0, M: null, L: null, W: null};
  function chtSeenOf(p, r){
    const A = allMessages || []; if(chtSaid.k !== p || chtSaid.A !== A || Date.now() - chtSaid.t > 1500){ const M = new Map(), L = chtConvAll(p); L.forEach(x => M.set(chatKey(pick(x,N.from)), msgT(x))); chtSaid = {k: p, A, t: Date.now(), M, L, W: chtSeers(p)}; }
    const t = msgT(r), i = chtSaid.L.indexOf(r), nx = chtSaid.L[i + 1], f = chatKey(pick(r,N.from));
    return chtSeenBy(t, nx && msgT(nx), chtSaid.W.filter(n => chatKey(n) !== f), n => (CHM.M.get(chatKey(n)) || {})[p], n => chtSaid.M.get(chatKey(n)));
  }
  /* تیک کنار ساعت: یکی رسید، دوتا دیده شد، دوتای پررنگ یعنی همه دیده‌اند */
  function chtTick1(r, p){
    const dm = !isRoom(p) && !isItm(p), s = dm ? null : chtSeenOf(p, r), n = dm ? +(pick(r,N.state) === 'خوانده‌شده') : s.on.length, all = dm ? n : n && !s.off.length, t = !n ? 'فرستاده شد' : dm ? 'دیده شد' : all ? 'همه دیدند' : toFa(n) + ' نفر از ' + toFa(n + s.off.length) + ' نفر دیدند';
    return dm ? '<i class="tk' + (all ? ' ok' : '') + '" title="' + t + '">' + icon(n ? 'checks' : 'check') + '</i>' : '<button type="button" class="tk' + (all ? ' ok' : '') + '" data-chtwho="' + esc(pick(r,N.id)) + '" title="' + t + '" aria-label="' + t + '">' + icon(n ? 'checks' : 'check') + '</button>';
  }
  /* زیر آخرین پیام: عکس کسانی که تا همین‌جا خوانده‌اند */
  function chtSeenLine(p, r){
    if(!r || chtGone(r) || /^⟦ev:/.test(chtMsg(r))) return ''; const s = chtSeenOf(p, r); if(!s.on.length) return ''; const L = s.on.slice(0, 5);
    return '<button type="button" class="cht-sn' + (chtMine(r) ? ' me' : '') + '" data-chtwho="' + esc(pick(r,N.id)) + '" data-mid="sn"><span>' + L.map(x => chtAva(x.n, 'xs')).join('') + '</span>' + (s.off.length ? (s.on.length === 1 ? esc(cmShortName(L[0].n)) + ' دید' : toFa(s.on.length) + ' نفر دیدند') : 'همه دیدند') + '</button>';
  }
  function chtWhoSaw(id){
    const r = chtRowOf(id); if(!r) return; const s = chtSeenOf(CHT.to, r), row = (n, t, c) => '<button type="button" class="cht-li" data-chtgo="' + esc(n) + '">' + chtAva(n) + '<span class="cht-tx"><span><b>' + esc(n) + '</b>' + (t ? '<time>' + chtWhen(t) + (t >= new Date().setHours(0, 0, 0, 0) ? '' : '، ' + chtHm(new Date(t))) + '</time>' : '') + '</span><span><small>' + esc([roleOf(n), c && presLabel(n)].filter(Boolean).join('، ')) + '</small></span></span></button>';
    chtSheet('چه کسانی دیدند', chtText(r).slice(0, 90), (s.on.length ? '<h6>دیده‌اند<small>' + toFa(s.on.length) + '</small></h6>' + s.on.map(x => row(x.n, x.t)).join('') : '') + (s.off.length ? '<h6>هنوز ندیده‌اند<small>' + toFa(s.off.length) + '</small></h6>' + s.off.map(n => row(n, 0, 1)).join('') : ''), 'wh');
  }

  /* ---- پیام‌های پنهان ---- */
  function chtHid(){ const k = activeUserName() ? cm4K('Hid') : ''; if(CHM.hk !== k){ CHM.hk = k; CHM.H = new Set(k ? chtList('Hid').map(String) : []); } return CHM.H; }
  const chtHidPut = L => { chtHid(); CHM.H = new Set(L); cm4Set('Hid', L); cmConvs(1); };
  async function chtHidPull(){ try{ const me = chtMe(), L = (await fxList(CHT_HD, true)).filter(x => chatKey(x.id.split('~')[0]) === me).sort((a, b) => +a.id.split('~')[1] - +b.id.split('~')[1]).flatMap(x => x.o.L || []).map(String), have = chtHid(); if(L.some(x => !have.has(x))){ chtHidPut(Array.from(new Set(L.concat(Array.from(have))))); chtPaint(); } }catch(e){} }
  async function chtHide(ids, off){
    const was = Array.from(chtHid()), L = off ? was.filter(x => !ids.includes(x)) : was.concat(ids.filter(x => !was.includes(x))), me = chtMe(); chtHidPut(L);
    const A = chtChunks(L, 200), B = chtChunks(was, 200); try{ for(let i = 0; i < Math.max(A.length, B.length); i++) if(JSON.stringify(A[i]) !== JSON.stringify(B[i])) await fxPut(CHT_HD, me + '~' + i, A[i] ? {L: A[i]} : null); }catch(e){ lastServerError = ''; }
  }
  setTimeout(() => { if(activeUserName()){ chtMarksPull(); chtHidPull(); } }, 6000);
