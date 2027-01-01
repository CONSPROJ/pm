  /* ====== حذف پیام و کار روی چند پیام ======
     «حذف برای همه»: متن همان لحظه از روی سرور برداشته می‌شود و جایش یک خط کم‌رنگ می‌ماند. «حذف فقط برای من»: پیام برای دیگران هست (marks.js).
     بعد از هر دو، چند ثانیه «برگردان» هست؛ متن برای برگرداندن فقط در همین صفحه نگه داشته می‌شود، نه در سرور.
     نظر سند با پاسخ‌هایش پاک می‌شود و برنمی‌گردد، پس اول می‌پرسد. */
  const CHD = {u: null, t: 0};
  const chtIsCm = r => pick(r,N.kind) === COMMENT_KIND;
  const chtCanAll = r => chtIsCm(r) ? canDeleteComment(r) : pick(r,N.kind) === MSG_KIND && canDelMsg(r);
  const chtNMsg = n => n > 1 ? toFa(n) + ' پیام' : 'پیام';
  function chtDelAsk(L){
    L = L.filter(r => r && !chtGone(r)); if(!L.length) return; const all = L.every(chtCanAll), cm = L.some(chtIsCm), r = L[0], n = L.length;
    if(cm && !all){ showDialog('warn', 'حذف ممکن نیست', 'نظر دیگران را فقط خودشان یا مدیر سامانه برمی‌دارد.'); return; }
    const op = (k, ic, t, s, c) => '<button type="button" class="op ' + (c || '') + '" data-chtdgo="' + k + '">' + icon(ic) + '<span><b>' + t + '</b><small>' + s + '</small></span></button>';
    const to = isGrp(CHT.to) ? 'همهٔ اعضای گروه' : isRoom(CHT.to) ? 'همهٔ اعضای پروژه' : 'شما و ' + esc(cmShortName(CHT.to));
    chtSheet('حذف ' + (cm ? n > 1 ? toFa(n) + ' نظر' : 'نظر' : chtNMsg(n)), '', '<div class="qt">' + chtAva(pick(r,N.from) || '', 's') + '<span><b>' + esc(chtMine(r) ? 'شما' : cmShortName(pick(r,N.from))) + '</b><small>' + esc(toFa(chtText(r).slice(0, 120)) || 'پیوست') + '</small></span>' + (n > 1 ? '<em><bdi dir="ltr">+' + toFa(n - 1) + '</bdi></em>' : '') + '</div>'
      + (all ? op('all', 'trash', cm ? 'حذف کن' : 'حذف برای همه', cm ? 'با پاسخ‌هایش برداشته می‌شود و برنمی‌گردد' : 'از گفت‌وگوی ' + to + ' برداشته می‌شود', 'dl') : '') + (cm ? '' : op('me', 'user', 'حذف فقط برای من', 'دیگران همچنان آن را می‌بینند')), 'sm');
    CHD.L = L;
  }
  /* ردیف‌ها آرام جمع می‌شوند، بعد گفت‌وگو از نو کشیده می‌شود */
  function chtFold(L){
    const X = L.map(r => chtMl.querySelector('[data-mid="' + CSS.escape(String(pick(r,N.id))) + '"]')).filter(Boolean); if(!X.length || uiReduced()) return Promise.resolve();
    X.forEach(x => chtRun1(x, [{height: x.offsetHeight + 'px', opacity: 1, transform: 'none'}, {opacity: 0, transform: 'scale(.94)', offset: .5}, {height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0, opacity: 0, transform: 'scale(.94)'}], {duration: 280, fill: 'forwards'}));
    return new Promise(ok => setTimeout(() => { X.forEach(x => x.getAnimations().forEach(a => a.cancel())); ok(); }, 285));
  }
  async function chtDelGo(how){
    const L = CHD.L || []; CHD.L = null; chtPickX(); chtSelSet(null); if(!L.length) return; const ids = L.map(r => String(pick(r,N.id)));
    await chtFold(L);
    if(how === 'me'){ chtHide(ids); chtPaint(); chtUndo(chtNMsg(L.length) + ' برای شما حذف شد', () => chtHide(ids, 1)); return; }
    const old = L.map(r => ({r, m: chtMsg(r), log: msgLogOf(r)})), bad = []; ids.forEach(cmRemDone);
    const at = todayShamsi() + ' ' + new Date().toTimeString().slice(0, 5), by = activeUserName(), cut = x => x.log.map(y => ({at: y.at, by: y.by})).concat([{at, by, del: 1}]).slice(-20), put = (x, m, log) => { x.r[N.msg[0]] = m; x.r[N.elog[0]] = log; };
    if(L.some(chtIsCm)){ for(const x of old) if(!await cmDelete(pick(x.r,N.id))) bad.push(x); await loadComments(true); }
    else{ old.forEach(x => put(x, MSG_DELETED, cut(x))); cmConvs(1); chtPaint(); await Promise.all(old.map(async x => { if(!await msgUpdate(pick(x.r,N.id), MSG_DELETED, cut(x))) bad.push(x); })); bad.forEach(x => put(x, x.m, x.log)); }
    clearNetCache(); cmConvs(1); chtPaint(); chtFresh();
    if(bad.length){ showDialog('err', bad.length < L.length ? toFa(bad.length) + ' پیام حذف نشد' : 'حذف نشد', lastServerError || 'دوباره تلاش کنید.'); lastServerError = ''; }
    const done = old.filter(x => !bad.includes(x)); if(!done.length) return; if(chtIsCm(done[0].r)){ shrToast('نظر حذف شد'); return; }
    chtUndo(chtNMsg(done.length) + ' برای همه حذف شد', async () => { done.forEach(x => { const r = chtById(pick(x.r,N.id)) || x.r; x.r = r; put(x, x.m, x.log); }); cmConvs(1); chtPaint(); const f = (await Promise.all(done.map(x => msgUpdate(pick(x.r,N.id), x.m, x.log)))).filter(x => !x); clearNetCache(); chtFresh(); if(f.length){ showDialog('err', 'برگردانده نشد', lastServerError || 'دوباره تلاش کنید.'); lastServerError = ''; } });
  }
  /* نوار «برگردان» بالای نوار نوشتن */
  function chtUndo(t, fn){ const b = chtEl('chtUd'); clearTimeout(CHD.t); CHD.u = fn; b.innerHTML = '<i></i>' + icon('trash') + '<span>' + t + '</span><button type="button" data-chtundo="1">' + icon('arrow-u-up-left') + 'برگردان</button>'; b.hidden = false; chtRun1(b, [{transform: 'translateY(14px)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 240}); CHD.t = setTimeout(chtUndoX, 8000); }
  function chtUndoX(){ clearTimeout(CHD.t); CHD.u = null; chtEl('chtUd').hidden = true; }
  /* جای پیام حذف‌شده؛ چند حذف پشت سر هم یک خط است */
  function chtGoneHtml(L){
    const r = L[0], d = msgLogOf(r).filter(x => x.del).pop(), by = d && d.by && nameKey(d.by) !== nameKey(pick(r,N.from)) ? d.by : '', n = L.length, who = chtMine(r) ? 'شما' : cmShortName(pick(r,N.from));
    return '<div class="cht-x' + (chtMine(r) ? ' me' : '') + '" data-mid="' + esc(pick(r,N.id)) + '">' + icon('trash') + '<span>' + (by ? esc(nameKey(by) === nameKey(activeUserName()) ? 'شما' : cmShortName(by)) + '، ' + chtNMsg(n) + ' ' + esc(who) + ' را حذف کرد' + (nameKey(by) === nameKey(activeUserName()) ? 'ید' : '') : esc(who) + '، ' + (n > 1 ? toFa(n) + ' پیام' : 'یک پیام') + ' را حذف کرد' + (chtMine(r) ? 'ید' : '')) + '</span><time>' + esc(clockOf(pick(r,N.time)) || '') + '</time><button type="button" data-chthide="' + esc(L.map(x => pick(x,N.id)).join(',')) + '" title="برداشتن از گفت‌وگوی من" aria-label="برداشتن از گفت‌وگوی من">' + icon('x') + '</button></div>';
  }

  /* ---- انتخاب چند پیام ---- */
  function chtSelSet(S){ CHT.sel = S; chtPaint(); }
  function chtSelBar(){
    const b = chtEl('chtSl'), S = CHT.sel; b.hidden = !S; chtEl('chtCp').classList.toggle('off', !!S); if(!S) return; const L = chtSelRows(), n = L.length, dis = n ? '' : ' disabled', del = L.every(r => !chtIsCm(r) || chtCanAll(r));
    uiPaint(b, chtIb('data-chtselx="1"', 'پایان انتخاب', 'x') + '<b>' + (n ? toFa(n) + ' پیام' : 'پیام‌ها را انتخاب کنید') + '</b><button type="button" class="bt" data-chtsel="copy"' + dis + '>' + icon('copy') + '<span>کپی</span></button><button type="button" class="bt" data-chtsel="fw"' + dis + '>' + icon('paper-plane-tilt') + '<span>ارسال</span></button><button type="button" class="bt dl" data-chtsel="del"' + (n && del ? '' : ' disabled') + '>' + icon('trash') + '<span>حذف</span></button>');
  }
  const chtSelRows = () => CHT.sel ? cmConvMsgs(CHT.to).filter(r => CHT.sel.has(String(pick(r,N.id))) && !chtGone(r)) : [];
  const chtFw1 = (r, p) => { const P = chtParse(chtMsg(r)), sp = umSplit(P.s); chtPush({to: p, text: [chtFwTok(P.fw || pick(r,N.from)), sp.text].filter(Boolean).join('\n'), refs: sp.refs, files: []}); };
  chtMl.addEventListener('click', e => {
    if(!CHT.sel) return; e.preventDefault(); e.stopPropagation(); const x = e.target.closest('.cht-r, .cht-n'), id = x && x.dataset.mid; if(!id || !chtRowOf(id)) return;
    if(!CHT.sel.delete(id)) CHT.sel.add(id); chtPaint();
  }, true);
  chtBox.addEventListener('click', async e => {
    const q = s => e.target.closest(s); let b;
    if((b = q('[data-chtwho]'))){ chtWhoSaw(b.dataset.chtwho); return; }
    if((b = q('[data-chtdgo]'))){ chtDelGo(b.dataset.chtdgo); return; }
    if(q('[data-chtundo]')){ const f = CHD.u; chtUndoX(); if(f){ await f(); cmConvs(1); chtPaint(); } return; }
    if((b = q('[data-chthide]'))){ const ids = b.dataset.chthide.split(','); await chtFold(ids.map(chtById).filter(Boolean).slice(0, 1)); chtHide(ids); chtPaint(); return; }
    if((b = q('[data-chtselon]'))){ chtSelSet(new Set([b.dataset.chtselon])); return; }
    if(q('[data-chtselx]')){ chtSelSet(null); return; }
    if(!(b = q('[data-chtsel]'))) return; const L = chtSelRows(); if(!L.length) return;
    if(b.dataset.chtsel === 'del'){ chtDelAsk(L); return; }
    if(b.dataset.chtsel === 'copy'){ try{ await navigator.clipboard.writeText(L.map(r => cmShortName(pick(r,N.from)) + '، ' + chtWhen(msgT(r)) + (msgT(r) >= new Date().setHours(0, 0, 0, 0) ? '' : ' ' + chtHm(new Date(msgT(r)))) + '\n' + (chtText(r) || '')).join('\n\n')); chtSelSet(null); shrToast(toFa(L.length) + ' پیام کپی شد', {kind: 'info'}); }catch(er){ shrToast('کپی نشد', {kind: 'off'}); } return; }
    chtPick({t: 'ارسال ' + chtNMsg(L.length) + ' به دیگری', s: chtText(L[0]).slice(0, 90), conv: 1, go: p => { chtSelSet(null); L.forEach(r => chtFw1(r, p)); chtTo(p); }});
  });
