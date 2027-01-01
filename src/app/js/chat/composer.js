  /* ====== نوار نوشتن و صف ارسال ======
     متن، پاسخ، سند و فایل‌های نیمه‌کارهٔ هر گفت‌وگو جدا می‌ماند؛ با رفتن به گفت‌وگوی دیگر یا بزرگ و کوچک کردن پنجره چیزی گم نمی‌شود
     (متن و سند روی دستگاه، فایل تا بسته شدن صفحه). فرستادن معطل نمی‌کند: پیام همان لحظه می‌نشیند و پشت صحنه می‌رود.
     متن منتظر آپلودِ پیام قبلی نمی‌ماند؛ ترتیب ثبت در هر گفت‌وگو حفظ می‌شود. پیام نرفته می‌ماند و با وصل شدن اینترنت خودش می‌رود. */
  const CHC = {files: {}, refs: [], re: null, ed: null, atL: [], atI: 0};
  const chtTa = chtEl('msgText');
  const chtFilesOf = p => CHC.files[chtId(p)] || (CHC.files[chtId(p)] = []);
  const chtDrafts = () => { const v = cm4Get('Draft', {}); return v && typeof v === 'object' ? v : {}; };
  function chtDraft(p){ const d = chtDrafts()[chtId(p)]; return d ? String(d.t || '').replace(/\s+/g, ' ').trim() || (d.refs && d.refs.length ? 'سند: ' + (d.refs[0].t || '') : '') : ''; }
  function chtKeep(){
    const p = CHT.to; if(!p) return; if(CHC.ed){ CHC.ed = null; return; }
    const D = chtDrafts(), k = chtId(p), t = chtTa.value; if(t.trim() || CHC.refs.length) D[k] = {t, refs: CHC.refs, re: CHC.re}; else delete D[k]; cm4Set('Draft', D);
  }
  function chtLoadCp(){ const d = (CHT.to && chtDrafts()[chtId(CHT.to)]) || {}; CHC.refs = d.refs || []; CHC.re = d.re || null; CHC.ed = null; chtTa.value = d.t || ''; chtCpPaint(); requestAnimationFrame(chtGrow); }
  function chtGrow(){ chtTa.style.height = 'auto'; chtTa.style.height = Math.min(chtTa.scrollHeight, hmbMob() ? 120 : 190) + 'px'; }

  /* ---- کشیدن: پاسخ یا ویرایش، فایل‌ها و سندهای آماده، دکمهٔ ارسال ---- */
  const chtSize1 = n => n > 1048576 ? toFa((n / 1048576).toFixed(1)) + ' مگابایت' : toFa(Math.max(1, Math.round(n / 1024))) + ' کیلوبایت';
  function chtCpPaint(){
    const b = chtEl('chtBar'), x = CHC.ed || CHC.re, F = CHT.to ? chtFilesOf(CHT.to) : [], st = chtEl('chtSt');
    b.hidden = !x; if(x) uiPaint(b, icon(CHC.ed ? 'pencil-simple' : 'arrow-bend-up-left') + '<span><b>' + (CHC.ed ? 'ویرایش ' + (CHC.ed.cm ? 'نظر' : 'پیام') : 'پاسخ به ' + esc(cmShortName(x.f))) + '</b><small>' + esc(toFa(x.t || '')) + '</small></span>' + chtIb('data-chtbarx="1"', 'انصراف', 'x'));
    st.hidden = !(F.length || CHC.refs.length) || !!CHC.ed;
    uiPaint(st, F.map((f, i) => '<span class="cht-f1' + (f.th ? ' im' : '') + '" data-sf="' + esc(f.k) + '">' + (f.th ? '<img src="' + esc(f.th) + '" alt="' + esc(f.name) + '">' : icon(chtFileIc(f)) + '<span><b dir="auto">' + esc(f.name) + '</b><small>' + chtSize1(f.size) + '</small></span>') + '<button type="button" data-chtfx="' + i + '" title="برداشتن" aria-label="برداشتن ' + esc(f.name) + '">' + icon('x') + '</button></span>').join('')
      + CHC.refs.map((r, i) => { const d = chtDk(r.k); return '<span class="cht-f1" data-sf="r' + esc(r.k + r.id) + '" style="--c:var(--hm-' + d[1] + ')">' + icon(d[0]) + '<span><b>' + esc(toFa(umLive(r.k, r.id) || r.t || '')) + '</b><small>' + esc(UM_KL(r.k)) + '</small></span><button type="button" data-chtrx="' + i + '" title="برداشتن" aria-label="برداشتن سند">' + icon('x') + '</button></span>'; }).join(''));
    chtReady(); chtGrow();
  }
  const chtHasNew = () => !!(chtTa.value.trim() || CHC.refs.length || (CHT.to && chtFilesOf(CHT.to).length));
  function chtReady(){ const on = chtHasNew(), c = chtEl('chtCp'), s = chtEl('msgSend'), t = CHC.ed ? 'ثبت ویرایش' : 'ارسال (Enter)'; c.classList.toggle('has', on); c.classList.toggle('ed', !!CHC.ed); s.disabled = !on; if(s.title !== t){ s.title = t; s.setAttribute('aria-label', CHC.ed ? 'ثبت ویرایش' : 'ارسال'); s.innerHTML = icon(CHC.ed ? 'check' : 'paper-plane-tilt'); } chtTa.placeholder = isItm(CHT.to) ? 'نظر یا پاسخ بنویسید' : 'پیام بنویسید'; }
  /* پرسشی که جوابش یک کلمه است، با یک لمس جواب می‌گیرد */
  const CHT_QK = ['بله', 'نه', 'بررسی می‌کنم', 'تا عصر خبر می‌دهم'];
  function chtQuickHtml(){
    if(chtHasNew() || CHC.re || CHC.ed || CHQ.L.some(q => q.to === CHT.to)) return ''; const L = cmConvMsgs(CHT.to).filter(r => !/^⟦ev:/.test(chtMsg(r))), r = L[L.length - 1];
    if(!r || chtMine(r) || chtGone(r) || Date.now() - msgT(r) > 7 * 864e5 || !chtAsks(chtText(r)) || (isRoom(CHT.to) && !cmAtMe(r)) || (isItm(CHT.to) && chatKey(pick(r,N.to)) !== chatKey(activeUserName()) && !cmAtMe(r))) return '';
    return CHT_QK.map(t => '<button type="button" data-chtqk="' + t + '">' + t + '</button>').join('');
  }

  /* ---- پاسخ و ویرایش ---- */
  function chtReply(r){ if(!r) return; if(CHC.ed) chtBarX(); CHC.re = {id: String(pick(r,N.id)), f: pick(r,N.from) || '', t: chtText(r).slice(0, 90)}; chtCpPaint(); chtPaint(); chtTa.focus(); }
  function chtEdit(r){ if(!r) return; chtKeep(); const sp = umSplit(chtParse(chtMsg(r)).s), t = sp.text.split('\n').filter(l => !chtUrl(l)).join('\n').trim(); CHC.ed = {r, cm: pick(r,N.kind) === COMMENT_KIND, t}; chtTa.value = t; chtCpPaint(); chtTa.focus(); chtTa.setSelectionRange(t.length, t.length); }
  /* انصراف از کار روی نوار نوشتن؛ true یعنی چیزی بود که بسته شد */
  function chtBarX(){ if(!chtEl('chtAt').hidden){ chtAtX(); return true; } if(CHC.ed){ CHC.ed = null; chtLoadCp(); return true; } if(CHC.re){ CHC.re = null; chtCpPaint(); return true; } return false; }
  async function chtEditSave(){
    const {r, cm} = CHC.ed, id = pick(r,N.id), val = chtTa.value.trim(), old = chtMsg(r), L = old.split('\n'); if(!val && !L.some(chtUrl)) return;
    /* فقط متن عوض می‌شود؛ نقل‌قول، پیوست‌ها و سندهای پیام می‌مانند */
    const msg = L.filter(l => /^⟦(re|fw):/.test(l)).concat(val ? [val] : [], L.filter(l => chtUrl(l)), L.filter(l => /^⟦ref:/.test(l))).join('\n'), log = cm ? null : msgLogPush(r, old);
    CHC.ed = null; chtLoadCp(); if(msg === old) return; r[N.msg[0]] = msg; if(log) r[N.elog[0]] = log; cmConvs(1); chtPaint();
    const ok = cm ? await cmEditSave(r, msg) : await msgUpdate(id, msg, log); clearNetCache();
    if(!ok){ r[N.msg[0]] = old; chtPaint(); showDialog('err', 'ویرایش ثبت نشد', lastServerError || 'دوباره تلاش کنید.'); lastServerError = ''; return; }
    chtFresh();
  }

  /* ---- صف ارسال ---- */
  const CHQ = {L: [], C: {}, n: 0};
  const chtOut = () => { const v = cm4Get('Out', []); return Array.isArray(v) ? v : []; };
  const chtOutSave = () => cm4Set('Out', CHQ.L.filter(q => q.st === 'err' && !q.files.length).map(q => ({to: q.to, text: q.text, refs: q.refs, re: q.re})));
  function chtPush(o){ const q = Object.assign({k: 'q' + Date.now().toString(36) + (++CHQ.n), st: 'go', files: [], refs: [], text: '', re: null}, o); CHQ.L.push(q); chtRunQ(q); return q; }
  async function chtRunQ(q){
    q.st = 'go'; chtPaint(); if(CHT.to === q.to) chtMl.scrollTop = chtMl.scrollHeight;
    try{
      await Promise.all(q.files.filter(f => !f.url).map(async f => { const g = await upPrep(f.f); f.url = await upEnqueue(() => upTry(g, p => { f.p = p; const u = chtMl.querySelector('[data-mid="' + q.k + '"]'), i = q.files.indexOf(f), b = u && u.querySelectorAll('.cht-uf')[i], e = b && b.querySelector('u'); if(e) e.style.setProperty('--p', Math.round(p * 100)); }, 'chat')); chtPaint(); }));
      const pv = CHQ.C[q.to] || Promise.resolve(), me = (async () => { await pv.catch(() => {}); await chtInsert(q); })(); CHQ.C[q.to] = me; await me;
      CHQ.L = CHQ.L.filter(x => x !== q); q.files.forEach(f => f.th && setTimeout(() => URL.revokeObjectURL(f.th), 4000)); CHT.skip = 1; cmConvs(1); chtPaint(); chtFresh();
    }catch(err){ q.st = 'err'; q.why = friendlyErr(err); lastServerError = ''; chtPaint(); }
    chtOutSave();
  }
  async function chtInsert(q){
    const body = L => L.filter(Boolean).join('\n'), urls = q.files.map(f => f.url).join('\n'), refs = q.refs.map(umTok).join('\n'); let ok;
    if(isItm(q.to)){ const x = itmOf(q.to), pr = q.re && cmRowById(q.re.id); ok = await cmSendCore({target: x.k, id: x.id, parent: pr ? cmParts(pr).parent || q.re.id : '', title: umLive(x.k, x.id), to: pr ? pick(pr,N.from) : chtItTo(x.k, x.id), text: body([q.text, urls, refs]), tags: chtTags(q.text)}); if(ok) await loadComments(true); }
    else ok = await nudgeTo(q.to, MSG_KIND, '', body([q.re ? chtReTok(q.re.id, q.re.f, q.re.t) : '', q.text, urls, refs]), '', {date: normDate(dateInput.value) || todayShamsi()});
    if(!ok) throw new Error(lastServerError || 'ارسال نشد');
  }
  /* نظر تازهٔ سند به چه کسی خبر می‌رود: مسئولش؛ اگر خودم مسئولم، آخرین کسی که در گفت‌وگو نوشته، بررسی‌کننده یا ثبت‌کننده */
  function chtItTo(k, id){
    const me = chatKey(activeUserName()), r = k === 'task' ? taskById(id) : k === 'ib' ? null : ckdRow(k, id); if(!r) return '';
    const C = [k === 'task' ? pick(r,T.side) : pick(r, AD_OWNER[k] || ['مسئول'])].concat(commentsOf(k, id).slice().sort((a, b) => msgT(b) - msgT(a)).map(x => pick(x,N.from)), k === 'task' ? [pick(r,T.by)] : hmtSf(() => reviewersOf(r), []).concat([pick(r,AD.eng)])), P = new Set(listNames().map(chatKey));
    return C.map(x => String(x || '').trim()).find(x => x && chatKey(x) !== me && P.has(chatKey(x))) || '';
  }
  const chtTags = t => t.indexOf('@') === -1 ? [] : listNames().filter(n => t.indexOf('@' + n) !== -1 && chatKey(n) !== chatKey(activeUserName()));
  function chtSend(){
    if(CHC.ed){ chtEditSave(); return; } const p = CHT.to, F = p ? chtFilesOf(p) : []; if(!p || !chtHasNew()) return;
    const o = {to: p, text: chtTa.value.trim(), refs: CHC.refs, files: F.slice(), re: CHC.re}; F.length = 0; CHC.refs = []; CHC.re = null; chtTa.value = ''; chtAtX(); chtKeep(); chtCpPaint(); chtPush(o);
    if(hmbMob() || document.activeElement === chtTa) chtTa.focus({preventScroll: true});
  }
  const chtRetry = () => { if(navigator.onLine !== false) CHQ.L.filter(q => q.st === 'err').forEach(chtRunQ); };
  window.addEventListener('online', chtRetry);
  /* پیام‌های نرفتهٔ بار قبل دوباره در صف می‌نشینند */
  setTimeout(() => { if(activeUserName()) chtOut().forEach(o => CHQ.L.push(Object.assign({k: 'q0' + (++CHQ.n), st: 'err', files: []}, o, {refs: o.refs || []}))); chtPaint(); chtRetry(); }, 5000);
  /* باز کردن گفت‌وگو با سندی که از قبل پیوست شده (از مکاتبات)؛ بی‌مخاطب، اول مخاطب پرسیده می‌شود */
  window.chtSendRef = async (refs, who) => {
    const put = p => { chtTo(p); CHC.refs = CHC.refs.concat(refs.filter(r => !CHC.refs.some(x => x.k === r.k && x.id === r.id))); chtCpPaint(); chtKeep(); };
    const o = openMessages(who || ''); if(who) put(CHT.to); else chtPick({t: 'ارسال به', s: refs[0] && refs[0].t || '', conv: 1, go: put}); await o;
  };

  /* ---- فایل: انتخاب، کشیدن و رها کردن، چسباندن ---- */
  const CHT_MAX = 10;
  function chtAddFiles(L){
    const F = chtFilesOf(CHT.to); if(!CHT.to || CHC.ed) return;
    Array.from(L || []).forEach((f, i) => { if(!f.size) return; if(F.length >= CHT_MAX){ if(!CHC.sm) shrToast('در هر پیام تا ' + toFa(CHT_MAX) + ' فایل جا می‌شود', {kind: 'info'}); CHC.sm = 1; return; } const nm = f.name && f.name !== 'image.png' ? f.name : 'عکس ' + todayShamsi().replace(/\//g, '-') + ' ' + (F.length + 1) + '.png', g = nm === f.name ? f : new File([f], nm, {type: f.type});
      F.push({k: 'f' + (++CHQ.n), f: g, name: nm, size: g.size, ext: (nm.match(/\.([a-z0-9]{1,5})$/i) || [])[1] || '', th: /^image\/(?!heic|heif|tiff)/.test(g.type) ? URL.createObjectURL(g) : '', p: 0, url: ''}); });
    CHC.sm = 0; chtCpPaint(); chtPaint(); if(matchMedia('(hover:hover)').matches) chtTa.focus({preventScroll: true});
  }
  ['chtFile', 'chtCam', 'chtImg'].forEach(id => chtEl(id).addEventListener('change', e => { chtAddFiles(e.target.files); e.target.value = ''; }));
  chtTa.addEventListener('paste', e => { const L = Array.from((e.clipboardData && e.clipboardData.files) || []); if(L.length && !e.clipboardData.getData('text/plain')){ e.preventDefault(); chtAddFiles(L); } });
  { const C = chtEl('chtC'), has = e => CHT.to && e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files'); let t = 0;
    ['dragenter', 'dragover'].forEach(x => C.addEventListener(x, e => { if(!has(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; C.classList.add('drop'); clearTimeout(t); t = setTimeout(() => C.classList.remove('drop'), 240); }));
    C.addEventListener('drop', e => { if(!has(e)) return; e.preventDefault(); C.classList.remove('drop'); chtAddFiles(e.dataTransfer.files); }); }

  /* ---- نام بردن: با نوشتن @ ---- */
  function chtAtQ(){ const p = chtTa.selectionStart, m = /(?:^|\s)@([^\s@]*(?: [^\s@]{1,20})?)$/.exec(chtTa.value.slice(0, p)); return m ? {q: m[1], a: p - m[1].length - 1, b: p} : null; }
  function chtAtCands(q){
    const p = CHT.to, me = chatKey(activeUserName()), k = normName(q), pool = isGrp(p) ? (grpOf(p) || {m: []}).m : p === PUBLIC_ROOM || isItm(p) ? chtPeople() : [p], in1 = isItm(p) ? new Set(chtWho(p).map(chatKey)) : new Set();
    return pool.filter(n => chatKey(n) !== me && (!k || normName(n + ' ' + (roleOf(n) || '')).includes(k))).sort((a, b) => in1.has(chatKey(b)) - in1.has(chatKey(a)) || (normName(cmShortName(b)).startsWith(k) - normName(cmShortName(a)).startsWith(k))).slice(0, 6);
  }
  function chtAtX(){ chtEl('chtAt').hidden = true; CHC.atL = []; }
  function chtAtPaint(){
    const m = chtAtQ(), b = chtEl('chtAt'); CHC.atL = m ? chtAtCands(m.q) : []; if(!CHC.atL.length || (m.q && CHC.atL.some(n => n === m.q))){ chtAtX(); return; } CHC.atI = Math.min(CHC.atI, CHC.atL.length - 1); b.hidden = false;
    uiPaint(b, CHC.atL.map((n, i) => '<button type="button" class="cht-li' + (i === CHC.atI ? ' on' : '') + '" data-chtat="' + esc(n) + '">' + chtAva(n, 's') + '<span class="cht-tx"><span><b>' + esc(n) + '</b><small>' + esc(roleOf(n) || '') + '</small></span></span></button>').join(''));
  }
  function chtAtPut(n){ const m = chtAtQ(); if(!m) return; const v = chtTa.value, s = '@' + n + ' '; chtTa.value = v.slice(0, m.a) + s + v.slice(m.b); chtTa.setSelectionRange(m.a + s.length, m.a + s.length); chtAtX(); chtCpPaint(); chtTa.focus(); }
  function chtType(s){ const a = chtTa.selectionStart, b = chtTa.selectionEnd; chtTa.value = chtTa.value.slice(0, a) + s + chtTa.value.slice(b); chtTa.setSelectionRange(a + s.length, a + s.length); chtTa.dispatchEvent(new Event('input', {bubbles: true})); }
  chtTa.addEventListener('input', () => { chtGrow(); chtReady(); CHC.atI = 0; chtAtPaint(); const q = chtEl('chtQk'); if(!q.hidden) q.hidden = true; clearTimeout(CHC.kt); CHC.kt = setTimeout(() => { if(!CHC.ed) chtKeep(); }, 400); });
  chtTa.addEventListener('keydown', e => {
    if(e.isComposing) return; const at = CHC.atL.length && !chtEl('chtAt').hidden;
    if(at && /^Arrow(Up|Down)$/.test(e.key)){ e.preventDefault(); CHC.atI = (CHC.atI + (e.key === 'ArrowUp' ? -1 : 1) + CHC.atL.length) % CHC.atL.length; chtAtPaint(); return; }
    if(at && (e.key === 'Enter' || e.key === 'Tab')){ e.preventDefault(); chtAtPut(CHC.atL[CHC.atI]); return; }
    if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); chtSend(); return; }
    /* نوار خالی و «بالا»: ویرایش آخرین پیام خودم */
    if(e.key === 'ArrowUp' && !chtHasNew() && !CHC.ed){ const r = cmConvMsgs(CHT.to).filter(x => chtMine(x) && !chtGone(x) && !/^⟦ev:/.test(chtMsg(x)) && pick(x,N.kind) !== 'تلنگر').pop(); if(r && (pick(r,N.kind) === COMMENT_KIND ? canEditComment(r) : canEditMsg(r))){ e.preventDefault(); chtEdit(r); } }
  });

  /* ---- انتخاب سند و کار ---- */
  let chtDq = '';
  function chtDocs(){ const b = chtEl('chtPk'); chtPk = {doc: 1, q: ''}; chtDq = ''; b.hidden = false; uiPaint(b, '<div class="bx"><header><b>سند یا کار سامانه</b>' + chtIb('data-chtpkx="1"', 'بستن', 'x') + '</header><label class="cht-q">' + icon('magnifying-glass') + '<input type="search" id="chtDq" placeholder="نام، شماره یا طرف حساب" autocomplete="off"></label><div class="ls" id="chtPkL"></div><div class="cht-pf"><button type="button" class="bt p" data-chtpkx="1">تمام</button></div></div>'); chtDocsPaint(); chtRun1(b.firstElementChild, [{transform: 'translateY(18px)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 260}); if(matchMedia('(hover:hover)').matches) chtEl('chtDq').focus();
    if(!(adminAll || []).length) Promise.resolve(deckPrime()).catch(() => {}).then(() => { if(chtPk && chtPk.doc) chtDocsPaint(); }); }
  function chtDocsPaint(){
    const none = new Set(), R = chtDq ? umSearch(chtDq, none) : umRecent(none), on = r => CHC.refs.some(x => x.k === r.k && x.id === r.id);
    uiPaint(chtEl('chtPkL'), (chtDq ? '' : '<h6>تازه‌ترین‌ها</h6>') + R.map(r => { const d = chtDk(r.k); return '<button type="button" class="cht-li' + (on(r) ? ' on' : '') + '" data-chtdoc="' + esc(JSON.stringify(r)) + '" aria-pressed="' + on(r) + '">' + chtTile(d[0], d[1], 'q') + '<span class="cht-tx"><span><b>' + esc(toFa(r.t)) + '</b></span><span><small>' + esc([UM_KL(r.k), cmDocSt(r.k, r.id)].filter(Boolean).join('، ')) + '</small></span></span>' + (on(r) ? icon('check', 'ck') : '') + '</button>'; }).join('') || '<p class="cht-no">' + (chtDq ? 'سند یا کاری با این نام پیدا نشد.' : 'در حال خواندن سندها…') + '</p>');
  }
  chtBox.addEventListener('input', e => { if(e.target.id === 'chtDq'){ chtDq = e.target.value.trim(); chtDocsPaint(); } });

  /* ---- شکلک ---- */
  const CHT_EMO = ['👍', '🙏', '✅', '👌', '❌', '⚠️', '👏', '🤝', '😊', '😂', '😍', '🤔', '😅', '😢', '😡', '💪', '🎉', '❤️', '🔥', '⏰', '📌', '📎', '📷', '🏗️', '🧱', '🔧', '🚧', '📐', '📝', '💰', '📅', '🚚'];
  function chtEmo(at){ const R = chtList('Emo').slice(0, 8), b = x => '<button type="button" data-chtemo="' + x + '">' + x + '</button>'; chtPop(at, '<div data-keep="1">' + (R.length ? '<small>آخرین‌ها</small><div>' + R.map(b).join('') + '</div><small>همه</small>' : '') + '<div>' + CHT_EMO.map(b).join('') + '</div></div>', 'eg up'); }

  /* ---- پیام صوتی: ضبط، شنیدن، ارسال ---- */
  const REC = {mr: null, ch: [], t0: 0, tk: 0, st: null, cx: null, no: false, f: null};
  const chtRc = chtEl('chtRc');
  function chtRecX(){ REC.no = true; if(REC.mr && REC.mr.state !== 'inactive') try{ REC.mr.stop(); }catch(e){} REC.f = null; chtRecEnd(); chtRc.hidden = true; chtEl('chtCp').classList.remove('rec'); if(vAud.src && vAud.dataset.pv){ vAud.pause(); vAud.dataset.pv = ''; } }
  function chtRecEnd(){ clearInterval(REC.tk); try{ REC.st && REC.st.getTracks().forEach(t => t.stop()); }catch(e){} try{ REC.cx && REC.cx.close(); }catch(e){} REC.st = REC.cx = null; }
  async function chtRec(){
    if(!navigator.mediaDevices || !window.MediaRecorder){ showDialog('warn', 'ضبط صدا پشتیبانی نمی‌شود', 'این مرورگر ضبط صدا را پشتیبانی نمی‌کند. روی آیفون از iOS 14.3 به بعد کار می‌کند.'); return; }
    const to = CHT.to; try{ REC.st = await navigator.mediaDevices.getUserMedia({audio: true}); }catch(e){ showDialog('warn', 'اجازهٔ میکروفون داده نشد', 'از تنظیمات مرورگر یا گوشی، اجازهٔ میکروفون این سایت را روشن کنید.'); return; }
    if(CHT.to !== to || !CHT.on){ chtRecEnd(); return; }
    const mt = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find(t => { try{ return MediaRecorder.isTypeSupported(t); }catch(e){ return false; } }) || '';
    REC.ch = []; REC.no = false; REC.f = null; const mr = REC.mr = new MediaRecorder(REC.st, mt ? {mimeType: mt, audioBitsPerSecond: 48000} : undefined); mr.ondataavailable = e => { if(e.data && e.data.size) REC.ch.push(e.data); };
    mr.onstop = () => { chtRecEnd(); const s = Math.round((Date.now() - REC.t0) / 1000); if(REC.no || s < 1 || !REC.ch.length){ chtRecX(); return; } const ty = mr.mimeType || mt || 'audio/webm', x = /mp4|aac/.test(ty) ? 'm4a' : /ogg/.test(ty) ? 'ogg' : 'webm', nm = 'voice-' + Date.now() + '-' + s + 's.' + x, f = new File([new Blob(REC.ch, {type: ty})], nm, {type: ty});
      REC.f = {k: 'f' + (++CHQ.n), f, name: nm, size: f.size, ext: x, th: '', p: 0, url: ''}; chtRc.className = 'cht-rc pv'; uiPaint(chtRc, chtIb('data-chtrecx="1"', 'دور انداختن', 'trash') + chtVoice({name: nm, full: URL.createObjectURL(f), key: ''}) + '<button type="button" class="sd" data-chtrecs="1" title="ارسال پیام صوتی" aria-label="ارسال پیام صوتی">' + icon('paper-plane-tilt') + '</button>'); };
    let an = null; try{ REC.cx = new (window.AudioContext || window.webkitAudioContext)(); an = REC.cx.createAnalyser(); an.fftSize = 256; REC.cx.createMediaStreamSource(REC.st).connect(an); }catch(e){ an = null; }
    const buf = an && new Uint8Array(an.fftSize), W = Array(36).fill(6);
    chtRc.className = 'cht-rc on'; uiPaint(chtRc, chtIb('data-chtrecx="1"', 'انصراف از ضبط', 'trash') + '<span class="rd"></span><span class="rt" role="timer">' + chtClock(0) + '</span><span class="rw" aria-hidden="true">' + W.map(() => '<i></i>').join('') + '</span><button type="button" class="bt p" data-chtrecp="1">' + icon('check') + '<span>پایان ضبط</span></button>'); chtRc.hidden = false; chtEl('chtCp').classList.add('rec');
    mr.start(250); REC.t0 = Date.now(); const bars = chtRc.querySelectorAll('.rw i'), tx = chtRc.querySelector('.rt');
    REC.tk = setInterval(() => { const s = (Date.now() - REC.t0) / 1000; tx.textContent = chtClock(s); if(an){ an.getByteTimeDomainData(buf); let m = 0; buf.forEach(v => { m = Math.max(m, Math.abs(v - 128)); }); W.push(Math.min(100, 6 + m * 1.5)); W.shift(); bars.forEach((b, i) => { b.style.height = W[i] + '%'; }); } if(s >= 180) mr.stop(); }, 90);
  }
  /* پخش: یکی‌یکی، با جابه‌جا شدن و سرعت؛ در گفت‌وگو، نظرها و مشخصات */
  const vAud = new Audio(), vAt = {k: ''}; vAud.dataset.pv = ''; let vRate = 1;
  const vKey = v => v.dataset.vkey || v.dataset.vfull;
  function chtVPaint(){ document.querySelectorAll('.cht-v').forEach(v => { const on = vKey(v) === vAt.k, pl = on && !vAud.paused, du = isFinite(vAud.duration) && vAud.duration || +v.dataset.vsec || 0, W = v.querySelectorAll('.cht-vw i'), n = on && du ? vAud.currentTime / du * W.length : 0; v.classList.toggle('on', on); if(v.classList.contains('pl') !== pl){ v.classList.toggle('pl', pl); const b = v.querySelector('.cht-vp'); b.innerHTML = icon(pl ? 'pause' : 'play'); b.setAttribute('aria-label', pl ? 'مکث' : 'پخش پیام صوتی'); } W.forEach((x, i) => x.classList.toggle('d', i < n)); if(on && du) v.querySelector('.cht-vt').textContent = chtClock(vAud.currentTime ? Math.max(0, du - vAud.currentTime) : du); const x = v.querySelector('.cht-vx bdi'), rt = (vRate === 1.5 ? '1.5' : vRate) + '×'; if(x.textContent !== rt) x.textContent = rt; }); }
  ['timeupdate', 'play', 'pause', 'loadedmetadata'].forEach(x => vAud.addEventListener(x, chtVPaint));
  /* پیام صوتی بعدیِ پشت سر هم خودش پخش می‌شود */
  vAud.addEventListener('ended', () => { const L = Array.from(chtMl.querySelectorAll('.cht-v')), i = L.findIndex(v => vKey(v) === vAt.k), n = i >= 0 && L[i + 1]; vAt.k = ''; chtVPaint(); if(n) chtPlay(n); });
  async function chtPlay(v, at){
    if(vAt.k !== vKey(v)){ vAud.pause(); v.classList.add('ld'); try{ vAud.src = v.dataset.vkey ? await s3Url(v.dataset.vkey, v.dataset.vname, false, +v.dataset.vslot || 1) : v.dataset.vfull; vAt.k = vKey(v); vAud.dataset.pv = v.closest('#chtRc') ? '1' : ''; }catch(err){ showDialog('err', 'پخش نشد', friendlyErr(err)); return; }finally{ v.classList.remove('ld'); } }
    vAud.playbackRate = vRate; if(at != null){ const du = isFinite(vAud.duration) && vAud.duration || +v.dataset.vsec || 0; if(du) vAud.currentTime = du * at; }
    try{ await vAud.play(); }catch(err){ if(err && err.name !== 'AbortError') showDialog('warn', 'پخش نشد', 'این مرورگر این قالب صدا را پخش نمی‌کند.'); }
  }
  document.addEventListener('click', e => {
    const v = e.target.closest && e.target.closest('.cht-v'); if(!v) return; e.stopPropagation();
    if(e.target.closest('.cht-vx')){ vRate = vRate === 1 ? 1.5 : vRate === 1.5 ? 2 : 1; vAud.playbackRate = vRate; chtVPaint(); return; }
    const w = e.target.closest('.cht-vw'); if(w){ const r = w.getBoundingClientRect(); chtPlay(v, Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); return; }
    if(vAt.k === vKey(v) && !vAud.paused) vAud.pause(); else chtPlay(v);
  });

  /* ---- دکمه‌های نوار ---- */
  chtEl('chtCp').addEventListener('click', e => {
    const q = s => e.target.closest(s), tog = (b, f) => { const on = b.classList.contains('mu-on'); chtPopX(); if(!on){ f(b); b.classList.add('mu-on'); } }; let b;
    if(q('#msgSend')){ chtSend(); return; }
    if((b = q('#chtAdd'))){ tog(b, () => chtPop(b, (matchMedia('(pointer:coarse)').matches ? chtMi('data-chtatt="chtCam"', 'camera', 'گرفتن عکس') : '') + chtMi('data-chtatt="chtImg"', 'image', 'عکس و فیلم') + chtMi('data-chtatt="chtFile"', 'file', 'فایل: PDF، نقشه، اکسل…') + chtMi('data-chtatt="doc"', 'file-text', 'سند یا کار سامانه') + (hmbMob() && CHT.to !== '' && (isRoom(CHT.to) || isItm(CHT.to)) ? chtMi('data-chtatt="at"', 'at', 'نام بردن از کسی') : ''), 'mu' + (hmbMob() ? '' : ' up'))); return; }
    if(q('#chtTag')){ chtDocs(); return; } if(q('#chtAtB')){ const t = chtTa.value.slice(0, chtTa.selectionStart); chtTa.focus(); chtType((t && !/\s$/.test(t) ? ' ' : '') + '@'); return; }
    if((b = q('#chtEmB'))){ tog(b, chtEmo); return; } if(q('#chtMic')){ chtRec(); return; }
    if(q('[data-chtbarx]')){ chtBarX(); chtPaint(); return; }
    if((b = q('[data-chtfx]'))){ const F = chtFilesOf(CHT.to), f = F.splice(+b.dataset.chtfx, 1)[0]; if(f && f.th) URL.revokeObjectURL(f.th); chtCpPaint(); return; }
    if((b = q('[data-chtrx]'))){ CHC.refs.splice(+b.dataset.chtrx, 1); chtCpPaint(); chtKeep(); return; }
    if((b = q('[data-chtat]'))){ chtAtPut(b.dataset.chtat); return; }
    if(q('[data-chtrecx]')){ chtRecX(); return; } if(q('[data-chtrecp]')){ REC.mr.stop(); return; }
    if(q('[data-chtrecs]')){ const f = REC.f, re = CHC.re; REC.f = null; chtRecX(); if(f){ CHC.re = null; chtCpPaint(); chtPush({to: CHT.to, files: [f], re}); } return; }
    if(q('.cht-fl') && !q('button')) chtTa.focus();
  });
  chtBox.addEventListener('click', e => {
    const q = s => e.target.closest(s); let b;
    if((b = q('[data-chtatt]'))){ const k = b.dataset.chtatt; if(k === 'doc') setTimeout(chtDocs, 10); else if(k === 'at') setTimeout(() => { chtTa.focus(); chtType((chtTa.value && !/\s$/.test(chtTa.value) ? ' ' : '') + '@'); }, 10); else chtEl(k).click(); return; }
    if((b = q('[data-chtemo]'))){ const x = b.dataset.chtemo; cm4Set('Emo', [x].concat(chtList('Emo').filter(y => y !== x)).slice(0, 8)); chtType(x); if(matchMedia('(hover:hover)').matches) chtTa.focus(); return; }
    if((b = q('[data-chtdoc]'))){ const r = JSON.parse(b.dataset.chtdoc), i = CHC.refs.findIndex(x => x.k === r.k && x.id === r.id); if(i >= 0) CHC.refs.splice(i, 1); else CHC.refs.push(r); chtDocsPaint(); chtCpPaint(); chtKeep(); return; }
    if((b = q('[data-chtqk]'))){ chtPush({to: CHT.to, text: b.dataset.chtqk}); return; }
    if((b = q('[data-chtagain]'))){ const x = CHQ.L.find(y => y.k === b.dataset.chtagain); if(x) chtRunQ(x); return; }
    if((b = q('[data-chtdrop]'))){ CHQ.L = CHQ.L.filter(y => y.k !== b.dataset.chtdrop); chtOutSave(); chtPaint(); return; }
  });
