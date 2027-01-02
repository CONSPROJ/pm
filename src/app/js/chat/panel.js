  /* ====== پنجرهٔ ارتباطات ======
     دو بخش در یک پنجره: گفت‌وگوها (همین فایل) و مدارک و مکاتبات (CHT.box = 'doc'، js/letters/panel.js)؛ هیچ‌وقت دو پنجره روی هم نیست.
     یک جا (#cht) با سه چهره، و گفت‌وگوی باز و متن نیمه‌کاره در همه‌شان یکی است:
       کنار صفحه (dock)  رایانه و تبلت؛ صفحهٔ زیرش زنده است و با رفتن به بخش‌های دیگر باز می‌ماند
       صفحهٔ کامل (page)  فهرست، گفت‌وگو و مشخصات کنار هم؛ با دکمهٔ بزرگ کردن از همان پنجره باز می‌شود
       گوشی (ph)          فهرست، بعد گفت‌وگو؛ «برگشت» گوشی یکی‌یکی برمی‌گردد
     داده: messages.js، حباب: bubbles.js، نوار نوشتن و صف ارسال: composer.js، گروه: groups.js و group-form.js، استایل: css/710-messages.css */
  const CHT = {on: false, m: 'dock', to: '', f: '', q: '', nf: null, inf: false, tab: '', lim: 80, act: 0, fd: null, anim: null, sel: null, box: '', dir: 0};   /* dir: صفحهٔ کامل مستقیم باز شده، نه با بزرگ کردن پنجرهٔ کناری */
  const chtEl = id => document.getElementById(id);
  const chtBox = chtEl('cht'), chtMl = chtEl('msgList'), chtSe = chtEl('msgSearch');
  const chtDesk = () => frMQ.matches;
  const chtNow = () => CHT.on && !CHT.box && !document.hidden;
  /* کسی که همین چند دقیقه با پنجره کار کرده پیام تازه را زود می‌خواهد؛ پنجرهٔ بازِ رهاشده کمتر از سرور می‌پرسد */
  const chtWarm = () => Date.now() - CHT.act < 120000;

  /* ---- باز، بسته، بزرگ، کوچک ---- */
  function chtCls(){
    const ph = hmbMob(), inn = CHT.box ? mdkIn() : !!CHT.to; chtBox.className = 'cht ' + (ph ? 'c-ph' : 'c-' + (CHT.m === 'page' ? 'pg' : 'dk')) + (CHT.box ? ' doc' : '') + (inn ? ' in' : '') + (CHT.inf ? ' inf' : '') + (chtWide() ? ' wide' : '') + (CHT.sel ? ' sel' : '');
    document.documentElement.classList.toggle('cht-full', CHT.on && ph && inn); document.documentElement.classList.toggle('cht-ph', CHT.on && ph && !inn);   /* گوشی: روی فهرست نوار پایین می‌ماند، داخل گفت‌وگو جایش را به نوار نوشتن می‌دهد */
    if(!ph){ const h = CHT.on && CHT.m === 'page' && !frMQ.matches && document.querySelector('.app-head'); chtBox.style.top = h && h.offsetHeight ? Math.max(0, h.getBoundingClientRect().bottom) + 'px' : ''; }   /* تبلت: زیر نوار بالا */
    const push = CHT.on && !ph && CHT.m === 'dock' && innerWidth >= 1536 && !document.documentElement.classList.contains('ac-open');
    if(document.documentElement.classList.contains('cht-push') !== push){ document.documentElement.classList.toggle('cht-push', push); try{ window.dispatchEvent(new Event('resize')); }catch(e){} }
  }
  /* ستون مشخصات در صفحهٔ کامل فقط وقتی جا هست همیشه باز است */
  const chtWide = () => CHT.m === 'page' && !hmbMob() && innerWidth >= 1280;
  function chtSteps(){
    window.navStep('cht', () => CHT.on && (hmbMob() || CHT.m === 'page'), () => { if(!hmbMob() && CHT.m === 'page' && !CHT.dir) chtSize('dock'); else chtShut(); });
    if(CHT.box){ if(mdkIn() && hmbMob()) window.navStep('mdk-in', () => mdkOn() && hmbMob() && mdkIn(), mdkBack); return; }
    if(CHT.to && hmbMob()) window.navStep('cht-in', () => CHT.on && !CHT.box && hmbMob() && !!CHT.to, () => chtTo(''));
  }
  window.chtDocStep = chtSteps;
  function chtRun1(el, kf, o){ if(!el || uiReduced() || document.hidden || !el.animate || !el.getClientRects().length) return null; return el.animate(kf, Object.assign({duration: 420, easing: MO.ez, fill: 'backwards'}, o || {})); }
  async function openMessages(to){
    const was = CHT.on, sw = CHT.box; if(sw) mdkKeep(); CHT.on = true; CHT.box = ''; CHT.act = Date.now();
    chtBox.hidden = false; if(!was){ CHT.m = 'dock'; CHT.dir = 0; CHT.q = chtSe.value = ''; }
    if(!was || sw || (to && to !== CHT.to)) chtTo(to || '', 1); else chtPaint();
    if(!was){ const W = chtBox.offsetWidth; chtRun1(chtBox, hmbMob() ? [{transform: 'translateY(26px)', opacity: 0}, {transform: 'none', opacity: 1}] : [{transform: 'translateX(-' + W + 'px)'}, {transform: 'none'}], {duration: 320}); }
    chtSteps(); frSoon(60);
    await chtFresh(1);
  }
  window.openMessages = openMessages;
  /* همان پنجره با بخش مدارک و مکاتبات؛ m: dock کنار صفحه، page صفحهٔ کامل */
  window.mdkShow = m => {
    const was = CHT.on, sw = was && !CHT.box; if(sw) chtKeep(); chtPopX(); chtPickX(); CHT.on = true; CHT.box = 'doc'; CHT.act = Date.now(); chtBox.hidden = false;
    if(!was){ CHT.m = hmbMob() ? 'dock' : m; CHT.dir = CHT.m === 'page' ? 1 : 0; CHT.to = ''; }
    chtPaint(); if(was && m === 'page' && CHT.m !== 'page') chtSize('page');
    if(!was){ const W = chtBox.offsetWidth; chtRun1(chtBox, hmbMob() ? [{transform: 'translateY(26px)', opacity: 0}, {transform: 'none', opacity: 1}] : CHT.m === 'page' ? [{transform: 'translateY(12px)', opacity: 0}, {transform: 'none', opacity: 1}] : [{transform: 'translateX(-' + W + 'px)'}, {transform: 'none'}], {duration: 320}); }
    else if(sw) chtRun1(mdkBox, [{transform: 'translateX(24px)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 240});
    chtSteps(); frSoon(60);
  };
  /* دادهٔ تازه: پیام‌ها، نظرها، گروه‌ها؛ اگر سندها هنوز خوانده نشده‌اند همان‌جا (نام و وضعیت سندها از آن‌هاست) */
  async function chtFresh(all){
    const J = [loadMessages(true).then(() => commentsFrom(allMessages))]; if(all) J.push(loadPeople(false), chatGroupsFetch(), chtMarksPull(), chtHidPull());
    await Promise.all(J.map(p => Promise.resolve(p).catch(() => {})));
    cmConvs(1); chtPaint();
    if(all && !(adminAll || []).length && !CHT.pr){ CHT.pr = 1; Promise.resolve(deckPrime()).catch(() => {}).then(() => { CHT.pr = 0; cmConvs(1); chtPaint(); }); }
  }
  function chtShut(){
    if(!CHT.on) return; if(CHT.box) mdkKeep(); else chtKeep(); chtPopX(); chtPickX(); chtRecX();
    const end = () => { if(!CHT.on) chtBox.hidden = true; }; CHT.on = false; CHT.fd = null; chtBox.classList.remove('kb'); chtBox.style.cssText = '';
    document.documentElement.classList.remove('cht-push', 'cht-full', 'cht-ph'); try{ window.dispatchEvent(new Event('resize')); }catch(e){}
    const a = CHT.m === 'page' || hmbMob() ? chtRun1(chtBox, [{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateY(14px)'}], {duration: 200, fill: 'both'}) : chtRun1(chtBox, [{transform: 'none'}, {transform: 'translateX(-102%)'}], {duration: 260, fill: 'both'});
    if(a){ a.onfinish = () => { end(); a.cancel(); }; setTimeout(end, 400); } else end();
    CHT.to = ''; CHT.box = ''; CHT.dir = 0; frSoon(60); try{ history.state && window.navStep('cht', () => false, () => {}); }catch(e){}
  }
  /* رفتن از پیام‌ها به جای دیگر سامانه: گوشی بسته می‌شود، رایانه به کنار صفحه جمع می‌شود */
  function chtAway(){ if(!CHT.on) return; if(hmbMob() || CHT.m === 'page' && CHT.dir) chtShut(); else if(CHT.m === 'page') chtSize('dock'); }
  window.chtAway = chtAway;
  /* بزرگ و کوچک شدن: پنجره از همان‌جا که هست باز می‌شود، گفت‌وگو سر جایش می‌لغزد و ستون‌ها و سربرگ یکی‌یکی می‌رسند */
  function chtSize(m){
    if(hmbMob() || CHT.m === m || !CHT.on) return; if(m === 'dock'){ CHT.dir = 0; if(CHT.box) mdkFold(); } chtPopX(); const C = chtEl('chtC'), r0 = C.getBoundingClientRect(), w0 = chtBox.offsetWidth, top = chtMl.scrollHeight - chtMl.scrollTop - chtMl.clientHeight;
    if(CHT.anim){ CHT.anim.forEach(a => a && a.cancel()); CHT.anim = null; }
    const big = m === 'page', set = () => { CHT.m = m; CHT.inf = false; chtCls(); chtPaint(); chtMl.scrollTop = chtMl.scrollHeight - chtMl.clientHeight - top; };
    if(big) set();
    const B = chtBox.getBoundingClientRect(), r1 = C.getBoundingClientRect(), dw = big ? w0 : 420, rad = '0px 22px 0px 0px', clip = ['inset(0 ' + Math.max(0, B.width - dw) + 'px 0 0 round ' + rad + ')', 'inset(0 0 0 0 round 0px)'];
    const side = x => [{transform: 'translateX(' + x + 'px)', opacity: 0}].concat(big ? [] : [{opacity: 0, offset: .55}], {transform: 'none', opacity: 1});   /* هنگام جمع شدن، ستون‌ها زودتر محو می‌شوند تا روی گفت‌وگو نیفتند */
    const o = {duration: big ? 440 : 320, direction: big ? 'normal' : 'reverse', fill: 'both'}, dx = (big ? r0.left : 0) - r1.left;
    const A = [chtRun1(chtBox, [{clipPath: clip[0]}, {clipPath: clip[1]}], o), CHT.to && !CHT.box ? chtRun1(C, [{transform: 'translateX(' + dx + 'px)'}, {transform: 'none'}], o) : null,
      chtRun1(chtEl('chtL'), side(46), Object.assign({delay: big ? 70 : 0}, o)), chtRun1(chtEl('chtI'), side(-46), Object.assign({delay: big ? 110 : 0}, o)),
      CHT.box ? chtRun1(mdkBox, [{transform: 'translateX(-24px)', opacity: .2}, {transform: 'none', opacity: 1}], o) : null, chtRun1(chtEl('chtBand'), [{transform: 'translateY(-16px)', opacity: 0}, {transform: 'none', opacity: 1}], Object.assign({delay: big ? 40 : 0}, o))];
    CHT.anim = A; const done = () => { if(CHT.anim !== A) return; CHT.anim = null; if(!big) set(); A.forEach(a => a && a.cancel()); chtSteps(); frSoon(60); };
    if(A[0]){ A[0].onfinish = done; setTimeout(done, o.duration + 260); } else done();
    if(big) chtSteps();
  }

  /* ---- رفتن به یک گفت‌وگو ---- */
  function chtTo(p, quiet){
    chtKeep(); chtPopX(); chtRecX(); CHT.fd = null; CHT.sel = null; CHT.lim = 80; const was = CHT.to; CHT.to = p || ''; CHT.act = Date.now();
    CHT.nf = null; if(p){ const L = cmConvMsgs(p).filter(r => cmIsNew(r, p)); if(L.length) CHT.nf = {id: String(pick(L[0],N.id)), n: L.length, at: L.filter(cmAtMe).length}; CHT.lim = Math.max(80, L.length + 20); }
    if(!CHT.on) return; if(p !== was) CHT.inf = false;
    chtCls(); chtLoadCp(); chtSeen(); chtPaint(); chtMl.scrollTop = chtMl.scrollHeight;
    const d = CHT.nf && chtMl.querySelector('.cht-nw'); if(d && d.offsetTop < chtMl.scrollTop) chtMl.scrollTop = Math.max(0, d.offsetTop - 46);
    if(!quiet && p !== was){ if(hmbMob()) chtRun1(chtEl(p ? 'chtC' : 'chtL'), [{transform: 'translateX(' + (p ? -34 : 34) + 'px)', opacity: .2}, {transform: 'none', opacity: 1}], {duration: 280}); else chtRun1(p ? chtMl : chtEl('chtL'), [{transform: 'translateY(8px)', opacity: .2}, {transform: 'none', opacity: 1}], {duration: 240}); }
    chtSteps(); if(p && matchMedia('(hover:hover)').matches) setTimeout(() => { if(CHT.to === p) chtTa.focus({preventScroll: true}); }, 60);
  }
  const showChatWith = p => { if(!CHT.on) return openMessages(p); chtTo(p); return Promise.resolve(); };
  /* دیده شدن: اتاق و سند با زمان، پیام شخصی با وضعیت خودش روی سرور (تیک دوم فرستنده) */
  async function chtSeen(){
    const p = CHT.to; if(!p || !chtNow()) return;
    if(isRoom(p) || isItm(p)){ if(cmConvMsgs(p).some(r => cmIsNew(r, p))){ roomSeen(p); loadMessages(false).catch(() => {}); } chtMarkPush(p); return; }
    const ids = cmConvMsgs(p).filter(r => cmIsNew(r)).map(r => pick(r,N.id)).filter(Boolean); if(!ids.length || CHT.rd) return;
    CHT.rd = 1; try{ for(const id of ids) await sendAction({action: 'nudgeRead', id}); await loadMessages(true); cmConvs(1); chtPaint(); await loadNotif(false); refreshBell(); }catch(e){} CHT.rd = 0;
  }

  /* ---- فهرست ---- */
  const chtFace = (c, cls) => c.kind === 'pub' ? chtTile('buildings', 'blue', cls) : c.kind === 'grp' ? grpAva(grpOf(c.p), cls) : c.kind === 'itm' ? chtTile(...chtDk(itmOf(c.p).k), 'q ' + (cls || '')) : chtAva(c.p, cls);
  const chtKind = p => p === PUBLIC_ROOM ? 'pub' : isGrp(p) ? 'grp' : isItm(p) ? 'itm' : 'dm';
  /* سمت هر نفر کنار نامش، به رنگ طرفی که در پروژه دارد؛ گروه با عکس دو عضو و سند با عکس آخرین کسی که نوشته شناخته می‌شود */
  const chtRole = n => { const sd = avaSide(n), t = roleOf(n) || (AVA_SIDE[sd] || [])[1] || ''; return t ? '<i class="rl" style="--rc:var(--ty-' + (PTY_DEF[sd] ? sd : 'pm') + ')" title="' + esc(t) + '">' + esc(t) + '</i>' : ''; };
  function chtFaceL(c){
    if(c.kind === 'grp'){ const g = grpOf(c.p) || {}, me = chatKey(activeUserName()), M = (g.m || []).filter(n => chatKey(n) !== me); if(grpPic(g) || M.length < 2) return chtFace(c);
      const by = c.last && !chtMine(c.last) ? chatKey(pick(c.last,N.from)) : ''; M.sort((a, b) => (chatKey(b) === by) - (chatKey(a) === by)); return '<span class="cht-av two">' + chtAva(M[1], 's') + chtAva(M[0], 's') + '</span>'; }
    const by = c.kind === 'itm' && c.last ? String(pick(c.last,N.from) || '') : ''; return by && !chtMine(c.last) ? '<span class="cht-av wb">' + chtFace(c) + chtAva(by, 'xs') + '</span>' : chtFace(c);
  }
  const chtNm = c => c.kind === 'dm' ? cmShortName(chtName(c.p)) : chtName(c.p);
  /* ردیف افراد بالای فهرست: اول آنلاین‌ها، بعد کسانی که تازه با آن‌ها حرف زده‌اید */
  function chtStrip(C){
    const t = new Map(C.filter(c => c.kind === 'dm').map(c => [chatKey(c.p), c.t || 0])), on = n => (presOf(n) || {}).on ? 1 : 0;
    const P = chtPeople().map(n => [n, on(n), t.get(chatKey(n)) || 0]).sort((a, b) => b[1] - a[1] || b[2] - a[2]).slice(0, 12); if(P.length < 4) return '';
    return '<div class="cht-pp" data-pp="1">' + P.map(([n]) => '<button type="button" data-chtgo="' + esc(n) + '" title="' + esc(n + (roleOf(n) ? '، ' + roleOf(n) : '')) + '">' + chtAva(n) + '<span>' + esc(cmShortName(n).replace(/^\S+\s+(?=\S)/, '')) + '</span></button>').join('')
      + '<button type="button" data-chtnew="1" title="همهٔ افراد"><span class="cht-av g">' + icon('users') + '</span><span>همه</span></button></div>';
  }
  function chtSub(c){
    const dr = c.p !== CHT.to && chtDraft(c.p); if(dr) return '<em class="dr">پیش‌نویس:</em> ' + esc(dr.slice(0, 60));
    const r = c.last; if(!r) return esc(c.kind === 'pub' ? 'همهٔ اعضای پروژه' : c.kind === 'grp' ? toFa(((grpOf(c.p) || {}).m || []).length) + ' عضو' : roleOf(c.p) || '');
    if(chtGone(r)) return 'پیام حذف شد'; const t = chtText(r), who = /^⟦ev:/.test(chtMsg(r)) ? '' : chtMine(r) ? 'شما' : c.kind === 'dm' ? '' : chtLast(pick(r,N.from));
    return (who ? esc(who) + ': ' : '') + esc(toFa(t.length > 70 ? t.slice(0, 70) + '…' : t));
  }
  function chtLi(c){
    const mu = chtHas('Mute', c.p), x = c.kind === 'itm' ? '<i class="ty">' + esc(UM_KL(itmOf(c.p).k)) + '</i>' : '';
    return '<button type="button" class="cht-li' + (c.p === CHT.to ? ' on' : '') + (c.n ? ' nw' : '') + '" data-chtgo="' + esc(c.p) + '">' + chtFaceL(c)
      + '<span class="cht-tx"><span><b title="' + esc(chtName(c.p)) + '">' + esc(toFa(chtNm(c))) + '</b>' + (c.kind === 'dm' ? chtRole(c.p) : '') + (chtHas('Star', c.p) ? icon('star', 'cht-st') : '') + (mu ? icon('bell-slash', 'st mu') : '') + '<time>' + chtWhen(c.t) + '</time></span>'
      + '<span><small>' + x + chtSub(c) + '</small>' + (c.at ? '<em class="at" title="نام شما آمده">@</em>' : '') + (c.n ? '<em' + (mu ? ' class="mu"' : '') + '>' + toFa(c.n) + '</em>' : '') + '</span></span></button>';
  }
  const chtOne = (n, s) => '<button type="button" class="cht-li" data-chtgo="' + esc(n) + '">' + chtAva(n) + '<span class="cht-tx"><span><b title="' + esc(n) + '">' + esc(cmShortName(n)) + '</b>' + (s != null ? '' : chtRole(n)) + '</span><span><small>' + esc(s != null ? s : presLabel(n) || 'هنوز آنلاین نشده') + '</small></span></span></button>';
  const CHT_F = [['', 'همه', () => true], ['new', 'خوانده‌نشده', c => c.n > 0], ['itm', 'سند و کار', c => c.kind === 'itm'], ['grp', 'گروه‌ها', c => c.kind === 'grp' || c.kind === 'pub'], ['dm', 'افراد', c => c.kind === 'dm'], ['at', 'اشاره به من', c => c.at > 0 || c.L.some(x => x.at)]];
  function chtListHtml(){
    const C = cmConvs().slice().sort((a, b) => b.t - a.t), q = normName(CHT.q), sec = t => '<h6>' + t + '</h6>';
    if(q){
      const hit = C.filter(c => normName(chtName(c.p) + ' ' + (c.kind === 'dm' ? roleOf(c.p) || '' : '')).includes(q)), have = new Set(C.map(c => chtId(c.p))), P = chtPeople().filter(n => !have.has(chtId(n)) && normName(n + ' ' + (roleOf(n) || '')).includes(q));
      const M = []; C.forEach(c => cmConvMsgs(c.p).forEach(r => { if(!chtGone(r) && normName(chtText(r)).includes(q)) M.push({c, r}); })); M.sort((a, b) => msgT(b.r) - msgT(a.r));
      return (hit.length || P.length ? sec('گفت‌وگوها و افراد') + hit.map(chtLi).join('') + P.map(n => chtOne(n)).join('') : '')
        + (M.length ? sec('در پیام‌ها') + M.slice(0, 30).map(({c, r}) => { const t = chtText(r), i = Math.max(0, normName(t).indexOf(q) - 18); return '<button type="button" class="cht-li" data-chtgo="' + esc(c.p) + '" data-chtmid="' + esc(pick(r,N.id)) + '">' + chtFace(c) + '<span class="cht-tx"><span><b>' + esc(toFa(chtName(c.p))) + '</b><time>' + chtWhen(msgT(r)) + '</time></span><span><small>' + esc(chtMine(r) ? 'شما' : chtLast(pick(r,N.from))) + ': ' + esc((i ? '…' : '') + toFa(t.slice(i, i + 80))) + '</small></span></span></button>'; }).join('') : '')
        || '<p class="cht-no">با این نوشته چیزی پیدا نشد.</p>';
    }
    const f = (CHT_F.find(x => x[0] === CHT.f) || CHT_F[0])[2], L = C.filter(c => f(c) && (c.last || c.kind !== 'dm'));
    const due = CHT.f ? [] : cmRems().filter(x => x.at <= Date.now()), W = CHT.f ? [] : L.filter(c => c.w), rest = L.filter(c => !W.includes(c)), pin = CHT.f ? [] : rest.filter(c => chtHas('Star', c.p)), oth = rest.filter(c => !pin.includes(c));
    return (CHT.f ? '' : chtStrip(C)) + (due.length ? sec('یادآوری') + due.map(x => '<div class="cht-rm" data-rm="' + esc(x.id) + '"><button type="button" data-chtrem="' + esc(x.id) + '">' + icon('alarm') + '<span><b>' + esc(toFa(x.t || 'پیام')) + '</b><small>' + esc([x.w ? 'هنوز پاسخی نیامده' : '', x.from ? cmShortName(x.from) : ''].filter(Boolean).join('، ')) + '</small></span></button><button type="button" data-chtremx="' + esc(x.id) + '" title="انجام شد" aria-label="انجام شد">' + icon('check') + '</button></div>').join('') : '')
      + (W.length ? sec('منتظر پاسخ شما') + W.map(chtLi).join('') : '') + (pin.length ? (W.length || due.length ? sec('ستاره‌دار') : '') + pin.map(chtLi).join('') : '') + (oth.length ? (W.length || due.length || pin.length ? sec('گفت‌وگوها') : '') + oth.map(chtLi).join('') : '')
      + (L.length ? '' : '<p class="cht-no">' + ({new: 'همهٔ پیام‌ها خوانده شده.', itm: 'نظرهایی که زیر سندها و کارها می‌نویسید یا برایتان می‌نویسند این‌جا می‌آید.', grp: 'هنوز عضو گروهی نیستید.', dm: 'هنوز با کسی گفت‌وگویی ندارید.', at: 'کسی از شما نام نبرده.'}[CHT.f] || 'هنوز گفت‌وگویی نیست.') + '</p>');
  }
  /* ردیف باریک کنار گفت‌وگو: جابه‌جایی بین گفت‌وگوها بی‌برگشتن به فهرست */
  function chtRailHtml(){
    const C = cmConvs().filter(c => c.last || c.kind !== 'dm').sort((a, b) => b.t - a.t), st = C.filter(c => chtHas('Star', c.p)), L = st.concat(C.filter(c => !st.includes(c))).slice(0, Math.max(4, Math.floor((innerHeight - 290) / 54))), cur = C.find(c => c.p === CHT.to);
    if(CHT.to && !L.some(c => c.p === CHT.to)) L.splice(L.length - (L.length > 6 ? 1 : 0), L.length > 6 ? 1 : 0, cur || {p: CHT.to, kind: chtKind(CHT.to), n: 0});
    return '<button type="button" class="ib" data-chtback="1" title="همهٔ گفت‌وگوها" aria-label="همهٔ گفت‌وگوها">' + icon('list') + '</button><hr>'
      + L.map(c => '<button type="button" class="rl' + (c.p === CHT.to ? ' on' : '') + '" data-chtgo="' + esc(c.p) + '" title="' + esc(toFa(chtName(c.p))) + '">' + chtFace(c) + (c.n ? '<em' + (chtHas('Mute', c.p) ? ' class="mu"' : '') + '>' + toFa(c.n) + '</em>' : '') + '</button>').join('')
      + '<hr><button type="button" class="ib" data-chtnew="1" title="گفت‌وگوی تازه" aria-label="گفت‌وگوی تازه">' + icon('plus') + '</button>';
  }

  /* ---- سربرگ‌ها ---- */
  const chtIb = (a, t, ic, on) => '<button type="button" class="ib' + (on ? ' on' : '') + '" ' + a + ' title="' + t + '" aria-label="' + t + '">' + icon(ic) + '</button>';
  const chtUn = () => cmConvs().reduce((n, c) => n + (c.kind === 'itm' || chtHas('Mute', c.p) ? 0 : c.n), 0);
  const chtIbN = () => hmtSf(mdkWait, 0);
  const chtSeg = cls => '<div class="' + cls + '" role="tablist">' + [['', 'گفت‌وگوها', chtUn()], ['doc', 'مدارک', chtIbN()]].map(([k, t, n]) => '<button type="button" role="tab" class="' + (CHT.box === k ? 'on' : '') + '" aria-selected="' + (CHT.box === k) + '" data-chtbox="' + (k || 'chat') + '">' + t + (n && CHT.box !== k ? '<i>' + toFa(n) + '</i>' : '') + '</button>').join('') + '</div>';
  function chtTopHtml(){
    if(CHT.box && (hmbMob() || CHT.m === 'page')) return mdkTopHtml();
    const n = chtUn(), ph = hmbMob(), add = phdGo('data-chtnew="1"', 'گفت‌وگوی تازه', 'plus');
    if(ph || CHT.m === 'page') return pgHead({h: 'violet', ic: icon('chats-circle'), g: 'ارتباطات', t: 'پیام‌ها', s: 'گفت‌وگوی افراد، گروه‌ها و سندهای پروژه', live: {t: n ? toFa(n) + ' پیام خوانده‌نشده' : 'همه خوانده شده', c: n ? 'h' : 'ok'},
      back: ph || CHT.dir ? ['data-chtx="1"', 'صفحهٔ قبل'] : ['data-chtsize="dock"', 'کنار صفحه'], mid: chtSeg('hub-sg'), acts: ph ? add : pgIb('data-chtsize="dock"', 'کوچک کردن، کنار صفحه', 'corners-in') + add});
    return chtSeg('cht-sg') + '<span></span>' + (CHT.box ? chtIb('data-ibtab="new"', 'ارسال تازه', 'plus') : chtIb('data-chtnew="1"', 'گفت‌وگوی تازه', 'plus')) + chtIb('data-chtsize="page"', 'بزرگ کردن', 'corners-out') + chtIb('data-chtx="1"', 'بستن', 'x');
  }
  const chtD = p => { const x = itmOf(p); return x.k === 'task' || x.k === 'ib' ? null : ckT(() => ckdRow(x.k, x.id) && ckdData(x.k + '¦' + x.id), null); };
  function chtItSub(p){ const x = itmOf(p), D = chtD(p), r = x.k === 'task' ? taskById(x.id) : null; if(r) return [cmDocSt('task', x.id), pick(r,T.due) ? 'موعد ' + toFa(pick(r,T.due)) : ''];
    if(!D) return [cmDocSt(x.k, x.id)]; const I = ckT(() => dqlInfo(x.k, D.r), null), w = I && I.who && I.who[0]; return [D.amt ? dqlMoney(D.amt) : '', cmDocSt(x.k, x.id), w ? 'نزد ' + (nameKey(w) === nameKey(D.me) ? 'شما' : cmShortName(w)) : '']; }
  function chtStat(p){
    if(p === PUBLIC_ROOM) return ['همهٔ اعضای پروژه']; if(isItm(p)) return [chtItSub(p).filter(Boolean).join('، ')];
    if(isGrp(p)){ const m = (grpOf(p) || {m: []}).m, on = m.filter(n => nameKey(n) !== nameKey(activeUserName()) && (presOf(n) || {}).on).length; return [toFa(m.length) + ' عضو' + (on ? '، ' + toFa(on) + ' نفر آنلاین' : ''), on]; }
    return [presLabel(p) || roleOf(p) || 'گفت‌وگوی خصوصی', (presOf(p) || {}).on];
  }
  function chtHeadHtml(){
    const p = CHT.to; if(!p) return ''; const k = chtKind(p), s = chtStat(p), x = k === 'itm' && itmOf(p), D = x && chtD(p), nx = D && CKD_NX[D.rv], ok = nx && ckT(() => ckdHold(D), false), t = toFa(chtName(p));
    return (chtWide() ? '' : '<button type="button" class="ib cht-bk" data-chtback="1" aria-label="بازگشت به فهرست" title="همهٔ گفت‌وگوها">' + icon('caret-right') + '</button>') + chtFace({p, kind: k}) + '<div><b title="' + esc(t) + '">' + esc(t) + '</b><small class="' + (s[1] ? 'on' : '') + '">' + esc(toFa(s[0] || '')) + '</small></div>'
      + (x ? '<button type="button" class="bt" data-umgo="' + esc(x.k + '|' + x.id) + '" title="باز کردن ' + esc(UM_KL(x.k)) + '">' + icon('arrow-square-out') + '<span>' + (x.k === 'task' ? 'باز کردن کار' : 'باز کردن سند') + '</span></button>' : '') + (ok ? '<button type="button" class="bt p" data-chtok="' + esc(D.key) + '">' + icon('check') + '<span>تأیید</span></button>' : '')
      + chtIb('data-chtfind="1"', 'جست‌وجو در این گفت‌وگو', 'magnifying-glass', !!CHT.fd) + (chtWide() ? chtIb('data-chtstar="1"', chtHas('Star', p) ? 'برداشتن ستاره' : 'ستاره‌دار، بالای فهرست', 'star', chtHas('Star', p)) : chtIb('data-chtinf="1"', 'مشخصات، عکس‌ها و فایل‌ها', 'sliders-horizontal', CHT.inf));
  }

  /* ---- متن گفت‌وگو ---- */
  const chtEvDay = d => { const m = /(\d{4})\D(\d{1,2})\D(\d{1,2})/.exec(toEn(String(d || ''))); if(!m) return 0; const g = j2g(+m[1], +m[2], +m[3]), h = /(\d{1,2}):(\d{2})/.exec(toEn(String(d))); return new Date(g[0], g[1] - 1, g[2], h ? +h[1] : 0, h ? +h[2] : 0).getTime(); };
  /* گردش سند میان نظرها: چه کسی، کی، به کدام مرحله برد */
  function chtFlow(p){ const x = itmOf(p), r = x.k !== 'task' && x.k !== 'ib' && ckdRow(x.k, x.id); return r ? stageLogOf(r).filter(e => e && e.to && !e.type && e.t !== 'notify').map(e => ({ev: 1, t: chtEvDay(e.date), k: 'f' + e.to + e.date, e})).filter(e => e.t) : []; }
  /* یک قدم گردش سند: چهرهٔ کسی که آن را برد با نشان کارش، جملهٔ روشن «تأیید کرد / رد کرد / فرستاد»، مرحلهٔ تازه با رنگ خودش، روزهای ماندن در مرحلهٔ قبل و علت رد */
  const CHT_EV = [[/^رد/, 'رد کرد', 'برگشت خورد', 'x'], [/^ت[اأ]یید|نهایی/, 'تأیید کرد', 'تأیید شد', 'check'], [/پرداخت/, 'پرداخت را ثبت کرد', 'پرداخت ثبت شد', 'wallet'], [/اصلاح/, 'برای اصلاح برگرداند', 'برای اصلاح برگشت', 'arrow-u-up-right'], [/بررسی|ارسال/, 'برای بررسی فرستاد', 'به بررسی رفت', 'paper-plane-tilt'], [/./, 'به مرحلهٔ بعد برد', 'به مرحلهٔ بعد رفت', 'arrow-left']];
  function chtEvHtml(x, pv, last, R){
    const e = x.e, V = CHT_EV.find(v => v[0].test(e.to)), d = pv ? Math.round((x.t - pv.t) / 864e5) : 0, me = e.by && nameKey(e.by) === nameKey(activeUserName()), why = /^رد/.test(e.to) ? (R.find(r => Math.abs(chtEvDay(r.d) - x.t) < 1728e5) || {}).why : '';
    return '<div class="cht-e cht-gd dqt-' + (V[3] === 'check' ? 'g' : dqgTone(e.to) || 'i') + (last ? ' gd-l' : '') + '" data-mid="' + esc(x.k) + '"><span class="gd-a">' + (e.by ? chtAva(e.by, 's') : '') + '<i>' + icon(V[3]) + '</i></span><span class="gd-t"><span>' + (e.by ? '<b>' + esc(me ? 'شما' : cmShortName(e.by)) + '</b> ' + (me ? V[1].replace(/د$/, 'دید') : V[1]) : V[2]) + '</span>'
      + '<small>' + [new Date(x.t).getHours() || new Date(x.t).getMinutes() ? esc(clockOf(new Date(x.t).toISOString()) || '') : '', d > 0 ? 'پس از ' + toFa(d) + ' روز' : ''].filter(Boolean).join('، ') + '</small>' + (why ? '<em>' + esc(toFa(why)) + '</em>' : '') + '</span><span class="gd-s">' + esc(toFa(e.to)) + '</span></div>'; }
  function chtMsgsHtml(){
    const p = CHT.to, itm = isItm(p), room = isRoom(p), A = cmConvMsgs(p), cut = Math.max(0, A.length - CHT.lim), L = A.slice(cut), Q = CHQ.L.filter(q => q.to === p), t0 = L.length ? msgT(L[0]) : 0;
    const E = itm ? chtFlow(p).sort((a, b) => a.t - b.t) : [], RJ = itm ? ckT(() => rjListOf(ckdRow(itmOf(p).k, itmOf(p).id)), []) || [] : [];
    const X = L.map(r => ({r, t: msgT(r)})).concat(E.filter(e => !cut || e.t >= t0)).sort((a, b) => a.t - b.t);
    if(!X.length && !Q.length) return '<div class="cht-0">' + (itm ? chtTile(...chtDk(itmOf(p).k), 'q xl') : chtFace({p, kind: chtKind(p)}, 'xl')) + '<b>' + esc(toFa(chtName(p))) + '</b><p>' + (itm ? 'هر چه این‌جا بنویسید زیر خود ' + esc(UM_KL(itmOf(p).k)) + ' هم می‌ماند و مسئولش خبردار می‌شود.' : 'هنوز پیامی نیست. اولین پیام را بنویسید.') + '</p></div>';
    let day = '', pv = null, out = cut ? '<button type="button" class="cht-old" data-chtold="1">' + toFa(Math.min(80, cut)) + ' پیام قدیمی‌تر</button>' : '';
    const seen = itm || room, last = L.slice().reverse().find(r => !/^⟦ev:/.test(chtMsg(r))), gn = x => x && x.r && !itm && chtGone(x.r);
    X.forEach((x, i) => {
      const d = chatDayOf(new Date(x.t).toISOString()); if(d !== day){ out += (day ? '</div>' : '') + '<div class="cht-dg" data-dg="' + esc(d) + '">'; day = d; pv = null; out += '<div class="cht-dy" data-dy="' + esc(d) + '"><span>' + esc(chatDayLabel(new Date(x.t).toISOString())) + '</span></div>'; }
      if(x.ev){ const j = E.indexOf(x); out += chtEvHtml(x, E[j - 1], j === E.length - 1, RJ); pv = null; return; }
      const id = String(pick(x.r,N.id)), ev = /^⟦ev:/.test(chtMsg(x.r)), same = (a, b) => a && b && !a.ev && !b.ev && !/^⟦ev:/.test(chtMsg(b.r)) && nameKey(pick(a.r,N.from)) === nameKey(pick(b.r,N.from)) && Math.abs(a.t - b.t) < 6e5 && chatDayOf(new Date(b.t).toISOString()) === day;
      if(CHT.nf && CHT.nf.id === id){ out += '<div class="cht-nw" data-nw="1x"><span>' + toFa(CHT.nf.n) + ' پیام تازه</span></div>'; pv = null; }
      if(gn(x)){ const k = same(X[i - 1], x) && gn(X[i - 1]); if(!k){ const G = [x.r]; for(let j = i + 1; gn(X[j]) && same(X[j - 1], X[j]); j++) G.push(X[j].r); out += chtGoneHtml(G); } pv = null; return; }
      const c = same(pv, x) && !gn(X[i - 1]), nx = X[i + 1] && !gn(X[i + 1]) ? X[i + 1] : null; out += itm ? chtTh(x.r, {c}) : chtRow(x.r, {c, l: !same(x, nx) || (CHT.nf && nx && nx.r && CHT.nf.id === String(pick(nx.r,N.id))), room}); pv = ev ? null : x; });
    if(day) out += '</div>'; return out + (seen && last && last === L[L.length - 1] && !Q.length ? chtSeenLine(p, last) : '') + Q.map(chtGhost).join('');
  }
  function chtPinHtml(){ const id = cmMPins()[chtId(CHT.to)], r = id && (chtById(id) || cmRowById(id)); if(!r || chtGone(r)) return ''; return '<button type="button" data-chtjump="' + esc(id) + '">' + icon('push-pin') + '<span><small>سنجاق‌شده، ' + esc(cmShortName(pick(r,N.from))) + '</small><b>' + esc(toFa(chtText(r))) + '</b></span></button>' + chtIb('data-chtpin="' + esc(id) + '"', 'برداشتن سنجاق', 'x'); }

  /* ---- مشخصات گفت‌وگو ---- */
  function chtWho(p){ if(isGrp(p)) return (grpOf(p) || {m: []}).m; if(!isItm(p)) return []; const s = new Map(); cmConvMsgs(p).forEach(r => [pick(r,N.from), pick(r,N.to)].forEach(n => { if(n) s.set(nameKey(n), n); })); return Array.from(s.values()); }
  function chtInfoHtml(){
    const p = CHT.to; if(!p || (!chtWide() && !CHT.inf)) return ''; const k = chtKind(p), g = k === 'grp' && grpOf(p), F = chtFiles(cmConvMsgs(p)), who = chtWho(p), me = nameKey(activeUserName()), ed = g && grpCanEdit(g), mu = chtHas('Mute', p), all = CHT.tab;
    const sec = (key, t, n, h, x) => n || x ? '<section><h4>' + t + (n ? '<small>' + toFa(n) + '</small>' : '') + (x || '') + (n > (key === 'img' ? 6 : 4) && key !== 'who' ? '<button type="button" class="lk" data-chttab="' + (all === key ? '' : key) + '">' + (all === key ? 'کمتر' : 'همه') + '</button>' : '') + '</h4>' + h + '</section>' : '', cut = (L, key, n) => all === key ? L : L.slice(0, n);
    const act = k === 'grp' ? (ed ? chtIb('data-grpinfo="' + esc(g.id) + '"', 'ویرایش گروه', 'pencil-simple') + chtIb('data-grpadd="' + esc(g.id) + '"', 'افزودن عضو', 'user-plus') : '') : k === 'dm' ? '<button type="button" class="ib" data-person="' + esc(p) + '" title="کارت ' + esc(p) + '" aria-label="کارت ' + esc(p) + '">' + icon('user') + '</button>' : k === 'itm' ? chtIb('data-umgo="' + esc(itmOf(p).k + '|' + itmOf(p).id) + '"', 'باز کردن', 'arrow-square-out') + (can('chat.group') && who.length > 2 ? chtIb('data-chtgrpof="1"', 'ساختن گروه از این افراد', 'user-plus') : '') : '';
    return (chtWide() ? '' : '<header>' + chtIb('data-chtinf="1"', 'بازگشت به گفت‌وگو', 'caret-right') + '<b>مشخصات</b></header>') + '<div class="in"><div class="tp">' + (grpPic(g) ? '<div data-fvl="' + esc(g.p) + '" data-fvtitle="عکس گروه"><button type="button" data-fv="0" title="دیدن عکس گروه">' + grpAva(g, 'xl') + '</button></div>' : chtFace({p, kind: k}, 'xl')) + '<b>' + esc(toFa(chtName(p))) + '</b><small>' + esc(toFa(g ? [g.d, 'ساختهٔ ' + cmShortName(g.by)].filter(Boolean)[0] : k === 'dm' ? roleOf(p) || '' : chtStat(p)[0])) + '</small>'
      + '<div class="cht-qa">' + act + chtIb('data-chtmute="1"', mu ? 'با صدا' : 'بی‌صدا', mu ? 'bell-slash' : 'bell', mu) + chtIb('data-chtwpo="1"', 'پس‌زمینه', 'image') + chtIb('data-chtstar="1"', chtHas('Star', p) ? 'برداشتن ستاره' : 'ستاره‌دار', 'star', chtHas('Star', p)) + '</div></div>'
      + (who.length ? sec('who', g ? 'اعضا' : 'افراد', who.length, '<div class="who">' + who.slice().sort((a, b) => (g ? (nameKey(b) === nameKey(g.by)) - (nameKey(a) === nameKey(g.by)) : 0) || !!(presOf(b) || {}).on - !!(presOf(a) || {}).on).map(n => '<div class="w1" data-w="' + esc(n) + '"><button type="button" data-chtgo="' + esc(nameKey(n) === me ? '' : n) + '"' + (nameKey(n) === me ? ' disabled' : '') + '>' + chtAva(n, 's') + '<span><b>' + esc(nameKey(n) === me ? 'شما' : n) + '</b><small>' + esc([g && nameKey(n) === nameKey(g.by) ? 'مدیر گروه' : '', roleOf(n)].filter(Boolean).join('، ')) + '</small></span></button>' + (ed && nameKey(n) !== nameKey(g.by) ? chtIb('data-grpmem="' + esc(g.id + '|' + n) + '"', 'کارهای این عضو', 'dots-three') : '') + '</div>').join('') + '</div>') : '')
      + sec('doc', 'سند و کار', F.doc.length, cut(F.doc, 'doc', 4).map(o => chtDoc(o.x)).join('')) + sec('img', 'عکس‌ها', F.img.length, '<div class="g3" data-fvl="' + esc(F.img.map(o => o.a.full).join('\n')) + '" data-fvtitle="عکس‌های گفت‌وگو">' + cut(F.img, 'img', 6).map((o, i) => '<button type="button" data-fv="' + i + '" title="' + esc(cmShortName(o.from) + '، ' + chtWhen(o.t)) + '">' + chtTh1(o.a) + '</button>').join('') + '</div>')
      + sec('file', 'فایل‌ها', F.file.length, chtFileRows(cut(F.file, 'file', 4).map(o => o.a))) + sec('voice', 'پیام‌های صوتی', F.voice.length, cut(F.voice, 'voice', 3).map(o => '<div class="vc"><small>' + esc(cmShortName(o.from)) + '، ' + chtWhen(o.t) + '</small>' + chtVoice(o.a) + '</div>').join(''))
      + (g ? '<button type="button" class="lv" data-grpleave="' + esc(g.id) + '">خروج از گروه</button>' + (ed ? '<button type="button" class="lv" data-grpdel="' + esc(g.id) + '">حذف گروه</button>' : '') : '') + '</div>';
  }

  /* ---- کشیدن ---- */
  function chtPaint(){
    if(!CHT.on) return; if(isGrp(CHT.to) && !grpMine(grpOf(CHT.to)) && !CHQ.L.some(q => q.to === CHT.to)) CHT.to = '';
    chtCls(); const ph = hmbMob(), pg = CHT.m === 'page', band = chtEl('chtBand'), th = ph && (CHT.box ? mdkIn() : CHT.to) ? '' : chtTopHtml();
    if(band.__h !== th){ uiPaint(band, th); band.__h = th; }
    chtBox.setAttribute('aria-label', CHT.box ? 'مدارک و مکاتبات' : 'پیام‌ها'); mdkBox.hidden = !CHT.box; chtBox.querySelector('.cht-bx').hidden = !!CHT.box; if(CHT.box){ mdkPaint(); return; }
    const put = (id, h) => { const e = chtEl(id); if(e.__h !== h){ uiPaint(e, h); e.__h = h; } e.hidden = !h; };
    const list = ph ? !CHT.to : pg || !CHT.to;
    if(list){ put('chtCh', CHT.q ? '' : CHT_F.map(([k, t, f]) => { const n = k === 'new' || k === 'at' ? cmConvs().filter(k === 'new' ? f : c => c.at > 0).length : 0; return '<button type="button" class="' + (CHT.f === k ? 'on' : '') + '" data-chtf="' + k + '" aria-pressed="' + (CHT.f === k) + '">' + t + (n ? '<i>' + toFa(n) + '</i>' : '') + '</button>'; }).join('')); const P = chtEl('msgPeople'), y = P.scrollTop; put('msgPeople', chtListHtml()); P.scrollTop = y; }
    chtEl('chtL').hidden = !list; chtEl('chtRl').hidden = ph || pg || !CHT.to; if(!chtEl('chtRl').hidden) put('chtRl', chtRailHtml());
    chtEl('chtC').hidden = !CHT.to && !pg; chtEl('chtE').hidden = !!CHT.to; chtEl('chtCp').hidden = !CHT.to;
    put('chtH', chtHeadHtml()); put('chtPn', CHT.to ? chtPinHtml() : ''); put('chtQk', CHT.to && !CHT.sel ? chtQuickHtml() : ''); chtSelBar(); chtWpPaint();
    const end = chtMl.scrollHeight - chtMl.scrollTop - chtMl.clientHeight < 90, had = chtMl.dataset.p === CHT.to ? new Set(Array.from(chtMl.querySelectorAll('[data-mid]'), x => x.dataset.mid)) : null, mh = CHT.to ? chtMsgsHtml() : '';
    if(chtMl.__h !== mh || chtMl.dataset.p !== CHT.to){ uiPaint(chtMl, mh); chtMl.__h = mh; chtMl.dataset.p = CHT.to; chtMl.hidden = !CHT.to;
      if(had && had.size){ const fresh = Array.from(chtMl.querySelectorAll('.cht-r, .cht-n, .cht-e')).filter(x => !had.has(x.dataset.mid)).slice(-3); if(!(CHT.skip && fresh.length === 1 && fresh[0].classList.contains('me'))) fresh.forEach(x => chtRun1(x, [{transform: 'translateY(14px) scale(.98)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 260})); CHT.skip = 0; }
      if(end) chtMl.scrollTop = chtMl.scrollHeight; chtVPaint(); if(CHT.fd) chtFindGo(0); }
    chtJump(); put('chtI', CHT.to ? chtInfoHtml() : ''); chtSeen();
  }
  window.chtPaint = chtPaint;
  const chtJump = () => { const far = CHT.to && chtMl.scrollHeight - chtMl.scrollTop - chtMl.clientHeight > 260; chtEl('chtJp').hidden = !far; };
  /* رفتن به یک پیام و درخشیدن کوتاه؛ اگر قدیمی‌تر از بخش باز است، تا همان‌جا باز می‌شود */
  function chtFlash(id){
    const sel = '[data-mid="' + CSS.escape(String(id)) + '"]'; let x = chtMl.querySelector(sel);
    if(!x){ const A = cmConvMsgs(CHT.to), i = A.findIndex(r => String(pick(r,N.id)) === String(id)); if(i < 0){ shrToast('پیام اصلی در این گفت‌وگو پیدا نشد', {kind: 'info'}); return; } CHT.lim = A.length - i + 20; chtPaint(); x = chtMl.querySelector(sel); }
    if(!x) return; x.scrollIntoView({block: 'center', behavior: uiReduced() ? 'auto' : 'smooth'}); x.classList.remove('hit'); void x.offsetWidth; x.classList.add('hit'); setTimeout(() => x.classList.remove('hit'), 1900);
  }

  /* ---- جست‌وجو در گفت‌وگو ---- */
  function chtFind(on){ CHT.fd = on ? {q: '', i: 0, L: []} : null; const b = chtEl('chtSb'); b.hidden = !on; if(on){ b.querySelector('input').value = ''; b.querySelector('small').textContent = ''; b.querySelector('input').focus(); } chtMl.querySelectorAll('.fd').forEach(x => x.classList.remove('fd')); chtPaint(); }
  function chtFindGo(d, jump){
    const F = CHT.fd; if(!F) return; const q = normName(F.q); F.L = q ? cmConvMsgs(CHT.to).filter(r => !chtGone(r) && normName(chtText(r)).includes(q)).map(r => String(pick(r,N.id))) : [];
    if(jump && d === 0) F.i = F.L.length - 1; else if(F.L.length) F.i = (F.i + d + F.L.length) % F.L.length;
    chtMl.querySelectorAll('.fd').forEach(x => x.classList.remove('fd')); chtEl('chtSb').querySelector('small').textContent = q ? (F.L.length ? toFa(F.L.length - F.i) + ' از ' + toFa(F.L.length) : 'پیدا نشد') : '';
    F.L.forEach(id => { const x = chtMl.querySelector('[data-mid="' + CSS.escape(id) + '"]'); if(x) x.classList.add('fd'); }); if(jump && F.L[F.i]) chtFlash(F.L[F.i]);
  }

  /* ---- پنجرهٔ کوچک کنار دکمه‌ها ---- */
  function chtPopX(){ const p = chtEl('chtPop'); if(p) p.remove(); chtBox.querySelectorAll('.mu-on').forEach(x => x.classList.remove('mu-on')); }
  function chtPop(at, html, cls){
    chtPopX(); const p = document.createElement('div'); p.id = 'chtPop'; p.className = 'cht-p ' + (cls || ''); p.setAttribute('role', 'menu'); p.innerHTML = html; chtBox.append(p);
    if(hmbMob() && !/em|up/.test(cls || '')){ p.classList.add('sh'); chtRun1(p, [{transform: 'translateY(100%)'}, {transform: 'none'}], {duration: 260}); return p; }
    const a = at.getBoundingClientRect(), b = chtBox.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight, x = Math.max(8, Math.min(a.left - b.left + a.width / 2 - w / 2, b.width - w - 8)); let y = a.bottom - b.top + 6, up = false; if(/up/.test(cls || '') || y + h > b.height - 10){ y = a.top - b.top - h - 6; up = true; }
    p.style.left = x + 'px'; p.style.top = Math.max(8, y) + 'px'; chtRun1(p, [{transform: 'translateY(' + (up ? 8 : -8) + 'px) scale(.97)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 170});
    return p;
  }
  const chtMi = (a, ic, t, cls) => '<button type="button" role="menuitem" class="' + (cls || '') + '" ' + a + '>' + icon(ic) + '<span>' + t + '</span></button>';
  const chtRowOf = id => chtById(id) || cmRowById(id);
  function chtMenu(at, id){
    const r = chtRowOf(id); if(!r) return; const e = esc(id), cm = pick(r,N.kind) === COMMENT_KIND, mine = chtMine(r), mk = nameKey(activeUserName()), rc = reactCache.get(String(id)), on = k => { const m = rc && (k === 'like' ? rc.like : rc.emo.get(k.slice(2))); return m && Array.from(m.keys()).some(n => nameKey(n) === mk); }, pin = String(cmMPins()[chtId(CHT.to)]) === String(id);
    at.classList.add('mu-on'); const row = at.closest('[data-mid]');
    const p = chtPop(at, '<div class="em">' + [['like', '👍'], ['e:✅', '✅'], ['e:👀', '👀'], ['e:🙏', '🙏'], ['e:❤️', '❤️']].map(([k, x]) => '<button type="button" class="' + (on(k) ? 'on' : '') + '" data-cm-react="' + k + '" data-cid="' + e + '" aria-label="واکنش ' + x + '">' + x + '</button>').join('') + '</div>'
      + chtMi('data-chtre="' + e + '"', 'arrow-bend-up-left', 'پاسخ') + (can('task.general') ? chtMi('data-chttask="' + e + '"', 'list-checks', 'ساختن کار از این') : '') + chtMi('data-chtremo="' + e + '"', 'alarm', cmRemOf(id) ? 'یادآوری: ' + cmRemWhen(cmRemOf(id).at) : mine ? 'یادآوری اگر جواب نیامد' : 'بعداً یادم بیاور')
      + chtMi('data-chtpin="' + e + '"', 'push-pin', pin ? 'برداشتن سنجاق' : 'سنجاق بالای گفت‌وگو') + chtMi('data-chtfw="' + e + '"', 'paper-plane-tilt', 'ارسال به دیگری') + (chtText(r) ? chtMi('data-chtcopy="' + e + '"', 'copy', 'کپی متن') : '')
      + (!mine && !cm && isRoom(CHT.to) ? chtMi('data-chtpv="' + e + '"', 'lock-key', 'پاسخ خصوصی') : '') + ((cm ? canEditComment(r) : canEditMsg(r)) ? chtMi('data-chted="' + e + '"', 'pencil-simple', 'ویرایش') : '') + (isRoom(CHT.to) || isItm(CHT.to) ? chtMi('data-chtwho="' + e + '"', 'eye', 'چه کسانی دیدند') : '') + chtMi('data-chtselon="' + e + '"', 'checks', 'انتخاب چند پیام') + (cm && !canDeleteComment(r) ? '' : chtMi('data-chtdel="' + e + '"', 'trash', 'حذف', 'dl')), 'mu');
    if(row) row.classList.add('mu-on'); return p;
  }

  /* ---- انتخاب مخاطب: گفت‌وگوی تازه و فرستادن پیام به دیگری. sel: [نام‌ها] = انتخاب چندنفره، go با فهرست نهایی صدا زده می‌شود ---- */
  let chtPk = null;
  function chtPickX(){ chtPk = null; const b = chtEl('chtPk'); if(!b.hidden) b.hidden = true; }
  function chtPick(o){ chtPk = Object.assign({q: ''}, o); const b = chtEl('chtPk'); b.hidden = false; uiPaint(b, '<div class="bx"><header><b>' + o.t + '</b>' + chtIb('data-chtpkx="1"', 'بستن', 'x') + '</header>' + (o.s ? '<p>' + esc(o.s) + '</p>' : '') + '<label class="cht-q">' + icon('magnifying-glass') + '<input type="search" id="chtPkQ" placeholder="نام یا سمت" autocomplete="off"></label><div class="ls" id="chtPkL"></div>' + (o.sel ? '<div class="ok"><button type="button" class="bt p" data-chtpkok="1"></button></div>' : '') + '</div>'); chtPickPaint(); chtRun1(b.firstElementChild, [{transform: 'translateY(18px)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 260}); if(matchMedia('(hover:hover)').matches) chtEl('chtPkQ').focus(); }
  /* برگهٔ کوچک روی پنجره: «چه کسانی دیدند» و «حذف» */
  function chtSheet(t, s, html, cls){ chtPk = null; chtPopX(); const b = chtEl('chtPk'); b.hidden = false; b.innerHTML = '<div class="bx ' + (cls || '') + '"><header><b>' + t + '</b>' + chtIb('data-chtpkx="1"', 'بستن', 'x') + '</header>' + (s ? '<p>' + esc(toFa(s)) + '</p>' : '') + '<div class="ls">' + html + '</div></div>'; chtRun1(b.firstElementChild, [{transform: 'translateY(18px)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 260}); }
  function chtPickPaint(){
    const q = normName(chtPk.q), ok = (t, s) => !q || normName(t + ' ' + (s || '')).includes(q), C = chtPk.conv ? cmConvs().filter(c => c.kind !== 'dm' && ok(chtName(c.p))).sort((a, b) => b.t - a.t) : [], P = chtPeople().filter(n => ok(n, roleOf(n))), on = P.filter(n => (presOf(n) || {}).on), off = P.filter(n => !on.includes(n)), row = n => { const h = chtOne(n, roleOf(n) || ''), s = chtPk.sel && chtPk.sel.some(x => nameKey(x) === nameKey(n)); return chtPk.sel ? h.replace('class="cht-li"', 'class="cht-li pk' + (s ? ' sl' : '') + '" aria-pressed="' + s + '"').replace(/<\/button>$/, CHT_CK + '</button>') : h; };
    uiPaint(chtEl('chtPkL'), (chtPk.grp && !q && can('chat.group') ? '<button type="button" class="cht-li gr" data-grpnew="1">' + chtTile('users-three', 'teal') + '<span class="cht-tx"><span><b>گروه تازه</b></span><span><small>چند نفر، یک تیم یا یک شرکت</small></span></span></button>' : '') + (C.length ? '<h6>گروه‌ها و سندها</h6>' + C.slice(0, 12).map(chtLi).join('') : '') + (on.length ? '<h6>آنلاین</h6>' + on.map(row).join('') : '') + (off.length ? '<h6>' + (on.length ? 'بقیهٔ افراد' : 'افراد') + '</h6>' + off.map(row).join('') : '') || '<p class="cht-no">کسی با این نام نیست.</p>');
    const ok1 = chtEl('chtPk').querySelector('[data-chtpkok]'); if(ok1) ok1.textContent = chtPk.sel.length ? 'تأیید، ' + toFa(chtPk.sel.length) + ' نفر' : 'بدون رونوشت';
  }

  /* ---- کلیک‌ها ---- */
  chtBox.addEventListener('pointerdown', () => { CHT.act = Date.now(); }, true); chtBox.addEventListener('keydown', () => { CHT.act = Date.now(); }, true);
  chtBox.addEventListener('click', async e => {
    const q = s => e.target.closest(s), pop = q('#chtPop'); let b;
    if((b = q('[data-chtmu]'))){ const on = b.classList.contains('mu-on'); chtPopX(); if(!on) chtMenu(b, b.dataset.chtmu); return; }
    if(pop && (b = q('button')) && !q('[data-keep]')) setTimeout(chtPopX, 0); else if(!pop && !q('[data-chtpop]')) chtPopX();
    if(q('[data-chtpkok]') && chtPk){ const {go, sel} = chtPk; chtPickX(); go(sel); return; }
    if((b = q('[data-chtpkx]')) || e.target.id === 'chtPk'){ chtPickX(); return; }
    if((b = q('[data-chtgo]'))){ const p = b.dataset.chtgo, mid = b.dataset.chtmid; if(q('#chtPk') && chtPk && chtPk.sel){ const k = nameKey(p), S = chtPk.sel; chtPk.sel = S.some(x => nameKey(x) === k) ? S.filter(x => nameKey(x) !== k) : S.concat(p); chtPickPaint(); return; } if(q('#chtPk') && chtPk && chtPk.go){ const go = chtPk.go; chtPickX(); go(p); return; } if(!p) return; chtPickX(); if(p !== CHT.to) chtTo(p); if(mid) setTimeout(() => chtFlash(mid), 60); return; }
    if(q('[data-chtback]')){ if(hmbMob() && window.navDepth() > 1) history.back(); else chtTo(''); return; }
    if(q('[data-chtx]')){ chtShut(); return; }
    if((b = q('[data-chtsize]'))){ chtSize(b.dataset.chtsize); return; }
    if(q('[data-chtnew]')){ chtPick({t: 'گفت‌وگوی تازه', grp: 1}); return; }
    if((b = q('[data-chtbox]'))){ const d = b.dataset.chtbox === 'doc'; if(d !== !!CHT.box){ if(d) umOpenIb('in', '', {dock: CHT.m !== 'page'}); else openMessages(''); } return; }
    if((b = q('[data-chtf]'))){ CHT.f = CHT.f === b.dataset.chtf ? '' : b.dataset.chtf; chtPaint(); chtEl('msgPeople').scrollTop = 0; return; }
    if(q('[data-chtinf]')){ CHT.inf = !CHT.inf; chtPaint(); if(CHT.inf) chtRun1(chtEl('chtI'), [{transform: 'translateX(-30px)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 240}); return; }
    if((b = q('[data-chttab]'))){ CHT.tab = b.dataset.chttab; chtPaint(); return; }
    if(q('[data-chtstar]')){ const on = chtFlip('Star', CHT.to); chtPaint(); shrToast(on ? 'بالای فهرست می‌ماند' : 'ستاره برداشته شد', {kind: 'info'}); return; }
    if(q('[data-chtmute]')){ const on = chtFlip('Mute', CHT.to); chtPaint(); loadMessages(false); shrToast(on ? 'پیام‌های تازهٔ این گفت‌وگو دیگر شمرده نمی‌شوند' : 'دوباره شمرده می‌شود', {kind: 'info'}); return; }
    if(q('[data-chtfind]')){ chtFind(!CHT.fd); return; }
    if((b = q('[data-chtfd]'))){ chtFindGo(+b.dataset.chtfd); const F = CHT.fd; if(F && F.L[F.i]) chtFlash(F.L[F.i]); return; }
    if(q('[data-chtold]')){ const h = chtMl.scrollHeight, y = chtMl.scrollTop; CHT.lim += 80; chtPaint(); chtMl.scrollTop = y + chtMl.scrollHeight - h; return; }
    if(q('#chtJp')){ chtMl.scrollTo({top: chtMl.scrollHeight, behavior: uiReduced() ? 'auto' : 'smooth'}); return; }
    if((b = q('[data-chtjump]'))){ chtFlash(b.dataset.chtjump); return; }
    if((b = q('[data-chtrem]'))){ const x = cmRemOf(b.dataset.chtrem); if(!x) return; cmRemDone(x.id); chtTo(x.p); setTimeout(() => chtFlash(x.id), 60); return; }
    if((b = q('[data-chtremx]'))){ cmRemDone(b.dataset.chtremx); chtPaint(); return; }
    if((b = q('[data-chtok]'))){ const D = ckT(() => ckdData(b.dataset.chtok), null), nx = D && CKD_NX[D.rv]; if(nx && await ckdStep(D, nx[0], b)) chtPaint(); return; }
    /* منوی هر پیام */
    if((b = q('[data-chtre]'))){ chtReply(chtRowOf(b.dataset.chtre)); return; }
    if((b = q('[data-chttask]'))){ cmToTask(chtRowOf(b.dataset.chttask)); return; }
    if((b = q('[data-chtremo]'))){ const id = b.dataset.chtremo, r = chtRowOf(id), row = chtMl.querySelector('[data-mid="' + CSS.escape(id) + '"] .cht-mb'); setTimeout(() => chtPop(row, '<small>' + (chtMine(r) ? 'اگر تا آن موقع جواب نیامد یادم بیاور' : 'کی یادتان بیاورم؟') + '</small>' + cmRemOpts().map(o => chtMi('data-chtremat="' + esc(id) + '|' + o[1] + '"', 'alarm', o[0])).join('') + (cmRemOf(id) ? chtMi('data-chtremx="' + esc(id) + '"', 'x', 'برداشتن یادآوری', 'dl') : ''), 'mu'), 10); return; }
    if((b = q('[data-chtremat]'))){ const [id, at] = b.dataset.chtremat.split('|'), r = chtRowOf(id); cmRemSet(r, +at, chtMine(r)); chtPaint(); shrToast('یادآوری: ' + cmRemWhen(+at), {kind: 'info'}); return; }
    if((b = q('[data-chtpin]'))){ const M = cmMPins(), k = chtId(CHT.to), id = b.dataset.chtpin; if(String(M[k]) === id) delete M[k]; else M[k] = id; cm4Set('MPin', M); chtPaint(); return; }
    if((b = q('[data-chtfw]'))){ const r = chtRowOf(b.dataset.chtfw); setTimeout(() => chtPick({t: 'ارسال به دیگری', s: chtText(r).slice(0, 90), conv: 1, go: p => { chtFw1(r, p); chtTo(p); }}), 10); return; }
    if((b = q('[data-chtcopy]'))){ try{ await navigator.clipboard.writeText(umSplit(chtParse(chtMsg(chtRowOf(b.dataset.chtcopy))).s).text); shrToast('متن کپی شد', {kind: 'info'}); }catch(er){ shrToast('کپی نشد', {kind: 'off'}); } return; }
    if((b = q('[data-chtpv]'))){ const r = chtRowOf(b.dataset.chtpv); chtTo(pick(r,N.from)); chtReply(r); return; }
    if((b = q('[data-chted]'))){ chtEdit(chtRowOf(b.dataset.chted)); return; }
    if((b = q('[data-chtdel]'))){ chtDelAsk([chtRowOf(b.dataset.chtdel)]); return; }
    if((b = q('[data-chthist]'))){ showDialog('ok', 'متن‌های قبلی این پیام', msgLogOf(chtRowOf(b.dataset.chthist) || {}).map(x => (x.by || '') + '، ' + toFa(x.at || '') + '\n' + (cmPreview(x.prev || '') || '(خالی)')).join('\n\n') || 'تاریخچه‌ای نیست.'); return; }
  });
  chtSe.addEventListener('input', () => { CHT.q = chtSe.value.trim(); chtPaint(); chtEl('msgPeople').scrollTop = 0; });
  chtBox.addEventListener('input', e => { if(e.target.id === 'chtPkQ'){ chtPk.q = e.target.value.trim(); chtPickPaint(); } else if(e.target.id === 'chtFq' && CHT.fd){ CHT.fd.q = e.target.value.trim(); chtFindGo(0, 1); } });
  chtBox.addEventListener('keydown', e => { if(e.target.id === 'chtFq' && e.key === 'Enter'){ e.preventDefault(); chtFindGo(e.shiftKey ? 1 : -1); const F = CHT.fd; if(F && F.L[F.i]) chtFlash(F.L[F.i]); } });
  chtMl.addEventListener('scroll', chtJump, {passive: true});
  /* راست‌کلیک روی پیام همان منوست؛ گوشی: نگه داشتن انگشت */
  const chtHold = (t, e) => { if(CHT.sel) return false; const x = t.closest && t.closest('.cht-r, .cht-n'), m = x && x.querySelector('.cht-mb'); if(!m || t.closest('a')) return false; if(e) e.preventDefault(); chtPopX(); chtMenu(m, m.dataset.chtmu); return true; };
  chtMl.addEventListener('contextmenu', e => { if(String(window.getSelection() || '')) return; chtHold(e.target, e); });
  { let t = 0, at = null; const off = () => { clearTimeout(t); t = 0; }; chtMl.addEventListener('touchstart', e => { at = e.target; off(); t = setTimeout(() => { if(chtHold(at)) try{ navigator.vibrate && navigator.vibrate(8); }catch(er){} }, 480); }, {passive: true}); ['touchend', 'touchmove', 'touchcancel'].forEach(x => chtMl.addEventListener(x, off, {passive: true})); }
  /* Escape یکی‌یکی: منو، انتخاب مخاطب، جست‌وجو، صفحهٔ کامل، و آخر خود پنجره (اگر نشانگر داخلش است) */
  document.addEventListener('keydown', e => {
    if(e.key !== 'Escape' || e.defaultPrevented || !CHT.on || document.querySelector('body > .modal-bg:not([hidden]), .jcal:not([hidden]), .ns-pop, .cb-pop.in')) return; const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if(chtEl('chtPop')){ stop(); chtPopX(); } else if(!chtEl('chtPk').hidden){ stop(); chtPickX(); } else if(CHT.box){ if(mdkWork() || mdkIn() && mdkOne()){ stop(); mdkBack(); } else if(CHT.m === 'page'){ stop(); chtAway(); } else if(chtBox.contains(document.activeElement)){ stop(); chtShut(); } } else if(CHT.sel){ stop(); chtSelSet(null); } else if(CHT.fd){ stop(); chtFind(false); } else if(chtBarX()) stop(); else if(CHT.inf && !chtWide()){ stop(); CHT.inf = false; chtPaint(); } else if(CHT.m === 'page'){ stop(); chtSize('dock'); } else if(chtBox.contains(document.activeElement)){ stop(); chtShut(); }
  }, true);
  /* رفتن به بخش دیگر از نوارها: صفحهٔ کامل به کنار صفحه جمع می‌شود */
  document.addEventListener('click', e => { if(CHT.on && CHT.m === 'page' && !hmbMob() && e.target.closest && e.target.closest('#frSide button, #frSide a, #frTop [data-fr], .fr-pop [data-fr]') && !e.target.closest('[data-fr="w:ib"], [data-fr="w:trn"]')) chtAway(); }, true);
  /* نوار پایین گوشی و تبلت: هر زبانه‌ای، پیام‌ها کنار می‌رود */
  document.addEventListener('click', e => { if(CHT.on && e.target.closest && e.target.closest('#tabBar')) chtAway(); }, true);
  chtEl('msgBtn').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if(CHT.on && !CHT.box && !hmbMob()) chtShut(); else openMessages(''); });
  window.addEventListener('resize', () => { if(CHT.on && !CHT.rz){ CHT.rz = 1; requestAnimationFrame(() => { CHT.rz = 0; chtPaint(); }); } });
  /* آیفون: با آمدن صفحه‌کلید پنجره به اندازهٔ بخش دیدنی می‌شود تا نوار نوشتن بی‌پرش بالای آن بنشیند */
  { const vv = window.visualViewport, fit = () => { if(!CHT.on || !hmbMob()) return; const kb = innerHeight - vv.height > 120 && !CHT.box, end = chtMl.scrollHeight - chtMl.scrollTop - chtMl.clientHeight < 90; chtBox.classList.toggle('kb', kb); chtBox.style.cssText = kb ? 'top:' + vv.offsetTop + 'px;height:' + vv.height + 'px;bottom:auto' : ''; if(end) chtMl.scrollTop = chtMl.scrollHeight; };
    if(vv){ vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); } }
  /* ضربان: nudges.js هر چند ثانیه پیام‌ها را تازه می‌کند و این را صدا می‌زند */
  window.chtTick = async n => { if(n % 12 === 0) await chatGroupsFetch(); commentsFrom(allMessages); cmConvs(1); chtPaint(); chtMarksTick(); };
  window.chtState = () => ({on: CHT.on, warm: chtWarm(), to: CHT.box ? '' : CHT.to});
