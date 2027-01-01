  /* ====== اعلان‌ها: ردیف‌ها ======
     هر ردیف یک جمله است: چه کسی، چه چیزی، کی. کاری که خواسته شده همان‌جا دکمه دارد. دکمه‌ها از خود کارت سند و کارت فعالیت می‌آیند
     (ckdLead و cktLead) تا هر کار و هر اجازه یک جا نوشته شده باشد. پنجره، زبانه‌ها و کار دکمه‌ها: feed-list.js
     کدام مورد در کدام زبانه: lib/feed-tabs.mjs · ظاهر: css/708-notifications.css (پیشوند nfx) */
  const NF = {tab: '', set: false, lim: {}, ed: null, menu: '', fold: new Set(), sec: new Map(), wait: new Map(), gone: new Set(), rows: new Map()};
  const NF_KL = {statement: 'صورت وضعیت', contract: 'قرارداد', design: 'سند طراحی', letter: 'نامه', minute: 'صورتجلسه', task: 'کار', daily: 'گزارش روزانه'}, NF_KP = {statement: 'صورت وضعیت‌ها', contract: 'قراردادها', design: 'اسناد طراحی', letter: 'نامه‌ها', minute: 'بندهای صورتجلسه', exec: 'کارهای اجرایی'};
  const nfSh = n => String(n || '').replace(/^(آقای|خانم|مهندس|دکتر)\s+/, ''), nfMe = n => nameKey(n || '') === nameKey(activeUserName()), nfDays = d => d >= 60 ? toFa(Math.round(d / 30.4)) + ' ماه' : toFa(d) + ' روز';
  const nfTx = t => toFa(String(t || '').replace(/⟦ref:[a-z]+:[^:⟧]+:([^⟧]*)⟧/g, (m, a) => a || 'پیوست').replace(/\s+[—–]\s+|\s*·\s*/g, '، ').replace(/\s+/g, ' ').trim());
  const nfIsTask = x => { return ['task', 'tasks', 'activity', 'فعالیت'].includes(nfKind(x)); }, nfExec = x => !NF_KL[nfKind(x)] || nfIsTask(x);
  const nfTask = x => x.goto && x.goto.id && nfIsTask(x) ? ckT(() => taskById(String(x.goto.id)), null) : null;
  /* روزهای گذشته از موعد */
  const nfOd = x => { if(typeof x.od === 'number') return x.od; if(x.__od == null){ const t = nfTask(x), d = t ? ckT(() => daysSince(pick(t, T.due)), null) : null; x.__od = d != null ? d : /گذشته/.test(String(x.text || '')) ? 1 : -1; } return x.__od; };
  const nfAt = x => { const t = x.time ? Date.parse(String(x.time)) : NaN; return isFinite(t) ? t : 0; }, nfWhen = x => x.evDate ? feedDayFa(x.evDate) : ckT(() => feedWhen(x.time), '') || '';
  const nfDay = x => nfWhen(x).replace(/ · .*/, '') || 'پیش‌تر', nfClock = x => { const w = nfWhen(x); return /^(امروز|دیروز)/.test(w) ? (x.time && clockOf(x.time)) || '' : ''; };
  const nfCtr = n => ckT(() => window.isContractorName(n), false) || !!ckT(() => window.avaOrg(n), ''), nfFace = n => nfCtr(n) && window.ctrAva ? window.ctrAva(n) : avatarHtml(n, '', true);

  /* ---- سند یا فعالیتِ همین ردیف ---- */
  function nfData(x){
    const g = x.goto || {}, id = String(g.id || ''), k = nfKind(x); if(!id || id === 'general') return null;
    if(ckdIs(k)){ const r = ckdRow(k, id); return r && docRowOk({kind: k, row: r}) ? ckT(() => ckdData(k + '¦' + id), null) : null; }
    const r = nfIsTask(x) ? cktRow(id) : null; if(!r) return null; if(!r.__adm) return ckT(() => cktData(id), null);
    return ckdIs(r.__admKind) ? ckT(() => ckdData(r.__admKind + '¦' + r.__admId), null) : null; }
  const nfParty = D => D ? String((D.k ? D.party : D.ctr) || '').split(/[|،,]/)[0].trim() : '';
  /* ---- کارهای یک ردیف ----
     {t: نوشته، k: later با مهلت برگرداندن | now همان لحظه (پنجرهٔ خودش را دارد) | go رفتن به مورد | re پاسخ | pg پیشرفت | due موعد، run, ok: جملهٔ پس از ثبت} */
  function nfDocActs(x, D){
    const t = document.createElement('template'); t.innerHTML = ckT(() => ckdLead(D), ''); const out = [];
    t.content.querySelectorAll('.ckd-bs button').forEach(b => { const d = b.dataset, tx = b.textContent.trim(); if('nudgeTo' in d) return;
      if(d.ckdst) out.push(/^رد/.test(d.ckdst) ? {t: tx, k: 'now', run: () => ckdStep(nfData(x), d.ckdst)} : {t: tx, k: 'later', ok: /^بررسی/.test(d.ckdst) ? 'فرستاده شد' : 'تأیید شد', run: () => ckdStep(nfData(x), d.ckdst, null, 1)});
      else if('rvdid' in d){ const go = () => { const r = ckdRow(D.k, D.id), L = String(pick(r, AD.rvDone) || '').split('|').map(s => s.trim()).filter(Boolean); if(!L.some(nfMe)) L.push(activeUserName()); return rvSaveDone(D.k, D.id, r, L); }, dn = ckT(() => reviewersDoneOf(D.r), new Set());
        /* آخرین بررسی‌کننده خودش می‌گوید سند دست چه کسی برود؛ پس منتظر نمی‌ماند */
        out.push({t: 'تأیید', k: reviewersOf(D.r).every(n => nfMe(n) || dn.has(nameKey(n))) ? 'now' : 'later', ok: 'بررسی شما ثبت شد', run: go}); }
      else if('ckdmn' in d) out.push({t: tx, k: 'later', ok: 'انجام شد', run: () => ckdPatch(D, {'انجام شده': true, 'تاریخ تکمیل': todayShamsi()}, null, '')});
      else if('ckdlt' in d) out.push({t: tx, k: 'later', ok: 'ثبت شد', run: () => ckdPatch(D, {'وضعیت ابلاغ': 'برون‌سازمانی'}, null, '')});
      else out.push({t: tx, k: 'go'}); });
    return out.slice(0, 2).concat(out.some(a => a.k === 'go') ? [] : {t: NF_SEE[D.k] || 'دیدن سند', k: 'go'}); }
  const NF_SEE = {minute: 'دیدن بند', letter: 'دیدن نامه', design: 'دیدن نقشه'};
  function nfTaskActs(x, D){
    const set = (c, V) => async () => { await cktSet(nfData(x), c, V); return taskStatus(cktRow(D.id) || D.r).cls === c; };
    if(D.wait) return canApprove() ? [{t: 'تأیید پایان', k: 'later', ok: 'پایان کار تأیید شد', run: set('done', {'تأیید شده': true})}, {t: 'برگشت', k: 'now', run: () => cktBack(nfData(x))}, {t: 'دیدن کار', k: 'go'}] : [];
    if(D.dn || !(D.mine || D.ed)) return [];
    const due = ckT(() => dueCanFor('task', D.r), false) ? [{t: 'موعد تازه', k: 'due'}] : [];
    if(D.note) return [{t: 'انجام شد', k: 'later', ok: 'انجام شد', run: set('done')}].concat(due);
    if(D.st === 'start') return [{t: 'شروع کار', k: 'later', ok: 'کار شروع شد', run: set('doing')}].concat(due);
    return (D.p >= 100 ? [{t: 'پایان کار', k: 'later', ok: 'پایان کار ثبت شد', run: set('done')}] : [{t: 'ثبت پیشرفت', k: 'pg', p: D.p || 0}]).concat(due); }
  /* یادآوری: هر نفر یک پیام */
  const nfRemindRun = (L, title, msg, id) => async () => { let n = 0; for(const to of L){ try{ if(await nudgeTo(to, 'تلنگر', title, msg, id || '')) n++; }catch(e){} } ckT(() => invalidateNudges()); return n === L.length; };
  function nfActs(x, D){
    if(x.__rep){ const W = x.__rep.map(y => y.remindWho || y.who).filter(n => n && !nfMe(n)), can = x.__rep.every(y => y.canRemind); return can && W.length ? [{t: W.length > 1 ? 'یادآوری به ' + nfAll(W.length) : 'یادآوری', k: 'later', ok: 'یادآوری رفت', day: 1, run: nfRemindRun(W, 'گزارش روزانه', 'گزارش روزانهٔ ' + ckDay(x.goto.id) + ' ثبت نشده است؛ لطفاً ثبتش کنید.')}, {t: 'گزارش آن روز', k: 'go'}] : []; }
    if(x.cat === 'missing') return [{t: 'نوشتن گزارش', k: 'go'}]; if(x.hse) return [{t: 'دیدن گزارش', k: 'go'}]; if(nfKind(x) === 'org') return [{t: 'باز کردن', k: 'go'}];
    const talk = (x.cat === 'nudge' || x.cat === 'mention' || x.cat === 'comment') && x.reply, re = {t: 'نوشتن پاسخ', k: 're'}, yn = talk && nfAsks(x.text) ? ['بله', 'نه'].map(v => ({t: v, k: 'later', ok: '«' + v + '» فرستاده شد', run: () => nfReply(x, v)})) : [];
    if(yn.length) return yn.concat(re);
    const A = !D || x.cat === 'comment' ? [] : D.k ? nfDocActs(x, D) : nfTaskActs(x, D); if(!talk || x.asg) return A;
    return (x.cat === 'nudge' ? A.filter(a => a.k !== 'go').slice(0, 1) : []).concat(re, x.goto && x.goto.id ? {t: x.openCm ? 'دیدن نظرها' : 'دیدن', k: 'go'} : []); }
  /* پاسخ: اگر صحبت در نظرهای یک سند یا کار بوده همان‌جا، وگرنه پیام به فرستنده با کارت همان مورد */
  async function nfReply(x, v){
    const g = x.goto || {}, k = nfIsTask(x) ? 'task' : nfKind(x), t = x.itT || x.title || ''; let ok;
    if(x.openCm && g.id) ok = await nudgeTo(x.reply, COMMENT_KIND, k + CM_SEP + (x.cmId || '') + CM_SEP + t, v, g.id, {from: activeUserName()});
    else ok = await nudgeTo(x.reply, MSG_KIND, '', (g.id && NF_KL[k] ? '⟦ref:' + k + ':' + g.id + ':' + String(t).replace(/[⟦⟧:]/g, ' ') + '⟧\n' : '') + v);
    ckT(() => invalidateNudges()); if(!ok) showDialog('err', 'پاسخ نرفت', lastServerError || 'اتصال را بررسی کنید و دوباره بزنید.'); else if(x.openCm) ckT(() => loadComments(true)); return !!ok; }

  /* ---- جملهٔ ردیف ---- */
  function nfSay(x, D){
    const b = s => '<b>' + esc(nfSh(s)) + '</b>', i = s => esc(nfTx(s)), T = i(x.itT || (x.cat === 'done' || x.asg ? (D && D.name) || x.title : x.title)), who = x.who && !nfMe(x.who) ? x.who : '';
    if(x.__rep) return ['گزارش ' + ckDay(x.goto.id) + (x.__rep.length > 1 ? ' از ' + toFa(x.__rep.length) + ' نفر نرسیده' : ' از ' + b(x.__rep[0].who) + ' نرسیده'), x.__rep.length > 1 ? esc(x.__rep.map(y => nfSh(y.who)).join('، ')) : 'گزارش روزانه'];
    if(x.photo) return [(who && !x.ctr ? b(who) + ' ' : '') + toFa(x.photo.length) + (x.ctr || !who ? ' عکس تازه از ' : ' عکس از ') + i(x.title) + (who && !x.ctr ? ' گذاشت' : ''), [x.ctr, x.place].filter(Boolean).map(t => esc(nfTx(t))).join('، ')];
    if(x.hse) return ['<b>' + esc(x.hse.typ) + (x.hse.zone ? ' در ' + esc(nfTx(x.hse.zone)) : '') + '</b>' + (x.hse.svT ? (x.hse.sev === 'high' ? '، <b class="bad">' : '، <b>') + esc(x.hse.svT) + '</b>' : ''), [x.hse.ctr, who && 'ثبت ' + nfSh(who)].filter(Boolean).map(esc).join('، ')];
    if(x.cat === 'missing') return ['گزارش روزانهٔ ' + ckDay(x.goto.id) + ' شما ثبت نشده', 'هنوز می‌توانید ثبتش کنید'];
    const own = D ? [nfParty(D), D.k ? (D.amt ? ckdTm(D.amt) : '') : D.pl].filter(Boolean).map(s => esc(nfTx(s))).join('، ') : '';
    if(x.asg && who) return [b(who) + ({rv: ' ' + T + ' را برای تأیید شما فرستاد', fix: ' ' + T + ' را برای اصلاح به شما برگرداند', own: ' مسئولیت ' + T + ' را به شما سپرد', ntf: ' ' + T + ' را برای بررسی ابلاغ کرد'})[x.asg], own];
    if(nfKind(x) === 'org') return [i(x.title), i(x.text)];
    const q = nfTx(x.text); if(who && /^(nudge|mention|comment)$/.test(x.cat)) return nfAsks(x.text) ? [b(who) + ' پرسید: ' + esc(q), T] : [b(who) + (x.cat === 'nudge' ? ' یادآوری کرد' : x.cat === 'mention' || x.tag ? ' از شما نام برد' : ' نظر داد') + (q ? ': ' + esc(q) : ''), T];
    if(x.cat === 'done') return [who ? b(who) + ' ' + T + ' را تمام کرد' : T, q && !/^این/.test(q) ? esc(q) : own];
    const st = nfTab(x) === 'pj', h = st && x.stage ? (/^نزد /.test(x.stage) ? x.stage : 'در مرحلهٔ ' + x.stage) : '', L = (x.avatars && x.avatars.length > 1 ? x.avatars : [x.who]).filter(n => n && !nfMe(n)).map(nfSh);
    return [T, [esc(nfTx(h)) || (L.length && st ? esc(L.slice(0, 2).filter(n => nameKey(n) !== nameKey(nfParty(D))).join('، ')) : ''), own || (D ? '' : esc(nfTx(x.text)))].filter(Boolean).join('، ')]; }
  /* چهرهٔ ردیف: فرستنده، یا طرف همان سند؛ نشان گوشه می‌گوید دربارهٔ چیست */
  const NF_IC = {nudge: ['bell', 'clay'], mention: ['at', 'violet'], comment: ['chat-circle', 'violet'], done: ['check', 'green'], missing: ['calendar-check', 'teal']};
  function nfPic(x, D){
    const k = nfKind(x), c = (x.cat === 'comment' || x.cat === 'mention') ? NF_IC[x.cat] : x.photo ? ['image', 'blue'] : x.hse ? [SEC_I.hse, SEC_H.hse] : x.cat === 'done' || x.cat === 'missing' ? NF_IC[x.cat] : D && D.k || SEC_I[k] ? [SEC_I[(D && D.k) || k], SEC_H[(D && D.k) || k]] : nfIsTask(x) ? [SEC_I.tasks, SEC_H.tasks] : NF_IC[x.cat] || ['bell', 'clay'];
    const who = x.__rep ? '' : x.photo || (nfTab(x) !== 'pj' && x.who && !nfMe(x.who)) ? x.who : nfParty(D) || (nfTab(x) === 'pj' ? x.who : ''), s = '--h:var(--hs-' + c[1] + ');--m:var(--hm-' + c[1] + ')';
    if(x.__rep && x.__rep.length > 1) return '<span class="nfx-a two" style="' + s + '">' + x.__rep.slice(0, 2).map(y => nfFace(y.who)).join('') + '</span>';
    const w = x.__rep ? x.__rep[0].who : who; return '<span class="nfx-a' + (w ? '' : ' g') + '" style="' + s + '">' + (w ? nfFace(w) + '<i>' + icon(c[0]) + '</i>' : icon(c[0])) + '</span>'; }

  const nfA = (k, x, v) => ' data-nfx="' + k + (v == null ? '' : ':' + esc(v)) + '" data-nfid="' + esc(x.fid) + '"';
  function nfEditor(x){
    const e = NF.ed; if(!e || e.id !== String(x.fid)) return '';
    if(e.k === 're') return '<div class="nfx-e"><textarea rows="1" data-nfxv placeholder="پاسخ به ' + esc(nfSh(x.reply)) + '" aria-label="متن پاسخ">' + esc(e.v || '') + '</textarea><button type="button" class="p"' + nfA('send', x) + ' aria-label="فرستادن">' + icon('paper-plane-tilt') + '</button></div>';
    return '<div class="nfx-e pg"><div class="nfx-pg"><input type="range" min="0" max="100" step="5" value="' + e.v + '" style="--v:' + e.v + '%" data-nfxv aria-label="درصد انجام‌شده"><b>' + ckPc(+e.v) + '</b></div><div class="nfx-bs"><button type="button" class="p"' + nfA('save', x) + '>ثبت</button><button type="button"' + nfA('shut', x) + '>انصراف</button></div></div>'; }
  const nfMenu = (x, tab) => { const k = feedDocKey(x), L = []; if(!x.seen && !x.photo) L.push(['read', 'check', 'خوانده شد']); if(tab === 'me' && (x.cat === 'due' || x.__rep)) L.push(['hide', 'clock', 'تا فردا نشان نده']);
    if(x.canRemind && !x.__rep) L.push(['remind', 'bell', 'یادآوری']); if(x.reply && tab !== 'me') L.push(['re', 'arrow-bend-up-left', 'پاسخ']); if(k && !x.__rep) L.push(['mute', 'bell-slash', feedIsMuted(x) ? 'صدادار کردن' : 'بی‌صدا کردن این مورد']); return L; };
  /* g: {x, more} · tab: کدام زبانه */
  function nfRow(g, tab){
    const x = g.x, id = String(x.fid), W = NF.wait.get(id); NF.rows.set(id, g);
    if(W) return '<div class="nfx-r ok" data-nfr="' + esc(id) + '"><span class="nfx-a g" style="--m:var(--hm-green);--h:var(--hs-green)">' + icon('check') + '</span><div class="nfx-t"><p>' + esc(W.ok) + '</p><small>' + esc(nfTx(x.itT || x.title)) + '</small></div><button type="button" class="nfx-u"' + nfA('undo', x) + '>برگرداندن</button><i class="nfx-l"></i></div>';
    const D = nfData(x), [say, sub] = nfSay(x, D), A = tab === 'me' ? nfActs(x, D) : [], od = x.cat === 'due' ? nfOd(x) : -1, M = nfMenu(x, tab), ed = nfEditor(x), go = x.goto && x.goto.id, mn = NF.menu === id, fo = NF.fold.has(id), C = g.more.filter(y => y.cat !== 'due'); g.A = A;
    const ph = (x.photo || []).slice(0, 4), n = (x.photo || []).length;
    return '<div class="nfx-r' + (x.seen ? '' : ' new') + (mn ? ' mn' : '') + '" data-nfr="' + esc(id) + '"' + (go ? ' role="button" tabindex="0" data-goto-kind="' + esc(nfKind(x)) + '" data-goto-id="' + esc(x.goto.id) + '"' + nfA('go', x) : '') + '>' + nfPic(x, D) + '<div class="nfx-t"><p>' + say + '</p>' + (sub ? '<small>' + sub + '</small>' : '')
      + (n ? '<div class="nfx-p" data-fvtitle="عکس‌های تازه" data-fvl="' + esc(x.photo.map(a => a.full || a.url || '').join('\n')) + '">' + ph.map((a, i) => '<button type="button" data-fv="' + i + '">' + wsImgFull(a) + (i === 3 && n > 4 ? '<em>+' + toFa(n - 4) + '</em>' : '') + '</button>').join('') + '</div>' : '')
      + (C.length ? '<button type="button" class="nfx-mr"' + nfA('fold', x) + ' aria-expanded="' + fo + '">' + toFa(C.length) + ' پیام دیگر' + icon('caret-down') + '</button>' + (fo ? '<div class="nfx-c">' + C.map(y => '<div><b>' + esc(nfSh(y.who)) + '</b> ' + esc(nfTx(y.text || y.title)) + '<small>' + esc(nfWhen(y).replace(' · ', '، ')) + '</small></div>').join('') + '</div>' : '') : '')
      + (ed || (A.length ? '<div class="nfx-bs">' + A.map((a, i) => '<button type="button"' + (i ? '' : ' class="p"') + nfA('a', x, i) + '>' + esc(a.t) + '</button>').join('') + '</div>' : '')) + '</div>'
      + '<span class="nfx-w' + (tab === 'pj' ? ' b' : '') + '">' + (od > 0 ? '<time class="hot" title="گذشته از موعد">' + nfDays(od) + '</time>' : '<time>' + esc(tab === 'news' ? nfClock(x) : /^امروز/.test(nfWhen(x)) ? nfClock(x) || 'امروز' : nfDay(x).replace('پیش‌تر', od === 0 ? 'امروز' : '')) + '</time>')
      + (tab === 'pj' && x.canRemind ? '<button type="button" class="nfx-i"' + nfA('remind', x) + ' title="یادآوری" aria-label="یادآوری">' + icon('bell') + '</button>' : M.length ? '<button type="button" class="nfx-i"' + nfA('menu', x) + ' aria-haspopup="menu" aria-expanded="' + mn + '" aria-label="کارهای دیگر">' + icon('dots-three') + '</button>' : '') + '</span>'
      + (mn ? '<div class="nfx-mu" role="menu">' + M.map(m => '<button type="button" role="menuitem"' + nfA(m[0], x) + '>' + icon(m[1]) + m[2] + '</button>').join('') + '</div>' : '') + '</div>'; }

  /* ---- عکس‌های تازهٔ کارگاه، برای «خبرها» ---- */
  function nfPhotos(seen){
    const M = new Map(), me = nameKey(activeUserName()), put = (k, o, a) => { const d = daysSince(o.d); if(!a || d == null || d < 0 || d > 2) return; const g = M.get(k) || Object.assign({photo: [], cat: 'photo', dcat: 'photo', level: 'info'}, o); g.photo.push(a); M.set(k, g); };
    (fxC.get(CKA_PH) || []).forEach(x => { const o = x.o || {}, id = x.id.split('~')[0], t = ckT(() => taskById(id), null); if(!t || nameKey(o.by) === me) return; put(id + o.d + o.by, {d: o.d, who: o.by, title: pick(t, T.title) || 'کار', place: [ckT(() => taskFloorText(t), ''), ckT(() => taskPlaceText(t), '')].filter(Boolean).join('، '), goto: {kind: 'task', id}}, ckT(() => attachList(o.f)[0], null)); });
    (ckT(() => window.glHeroPics(), null) || []).forEach(p => { if(p.src !== 'pj') { const [c, ...t] = p.src === 'rep' ? p.t.split(' — ') : ['', p.t], ctr = t.length && nfCtr(c) ? c : ''; put(p.t + p.d + p.fl, {d: p.d, who: ctr, ctr, title: (ctr ? t.join('، ') : p.t) || 'کارگاه', place: p.fl}, p.a); } });
    return Array.from(M, ([k, g]) => Object.assign(g, {fid: 'ph:' + k + ':' + g.photo.length, evDate: toEn(normDate(g.d) || ''), seen: seen.has('ph:' + k + ':' + g.photo.length)})); }
