  /* ====== کارت فعالیت: داده ======
     زمان‌ها از خود فعالیت، پیشرفت از «پیشرفت تخصص» یا آخرین درصد ثبت‌شده، مانع از بخش موانع، نیرو و عکس از گزارش روزانهٔ همان پیمانکار و محل و رشته.
     این‌جا چیزی نمایش داده نمی‌شود. حساب پایان و محور زمان: js/lib/task-plan.mjs · نما: js/tasks/task-card.js */
  const CKA_PH = 'عکس فعالیت';
  const cktRow = id => { const r = taskById(id); if(r) return r; return ckT(() => { deckReindex(); return (deckGet(String(id), 'task') || {}).row; }, null) || null; };
  /* فعالیت عمومی برای چند نفر ابلاغ می‌شود و هر نفر ردیف خودش را دارد */
  function cktMates(r){
    if(String(pick(r, T.side) || '').trim() !== GENERAL_SIDE) return []; const k = x => String(pick(x, T.title) || '') + '¦' + String(pick(x, T.start) || ''), k0 = k(r);
    const L = (tasksAll || []).filter(x => !x.__adm && String(pick(x, T.side) || '').trim() === GENERAL_SIDE && k(x) === k0).map(x => ({r: x, id: String(pick(x, T.id) || ''), who: String(pick(x, T.m1) || ''), ok: taskStatus(x).cls === 'done', wait: needsApproval(x)}));
    return L.length > 1 ? L.sort((a, b) => a.ok - b.ok) : [];
  }
  /* ردیف گزارش روزانه مال این فعالیت است اگر دست‌کم دو تا از پیمانکار، طبقه و رشته بخواند و هیچ‌کدام نخواند نباشد */
  function cktCrewOf(D){
    const nt = normName(D.name), sk = D.sk ? normName(D.sk) : ''; if([D.ctr, D.fk.length, sk].filter(Boolean).length < 2) return row => normName(String(pick(row, F.activity) || '')) === nt;
    return row => { if(D.ctr && !sameEntity(String(pick(row, F.contractor) || ''), D.ctr)) return false;
      if(D.fk.length && !D.fk.includes('ALL')){ const ks = flrRowKeys(String(pick(row, F.zone) || '')); if(!ks.includes('ALL') && !ks.some(x => D.fk.includes(x))) return false; }
      if(!sk) return true; const s = normName(String(pick(row, F.skill) || '')), a = normName(String(pick(row, F.activity) || '')); return !!s && (s.includes(sk) || sk.includes(s)) || a.includes(sk); };
  }
  const cktBlk = id => tbOf(id).map(b => { const sp = tbSpanOf(b); return Object.assign({b, id: b.id, start: sp.start, end: sp.end}, {days: sp.start ? Math.max(0, faDiff(sp.start, sp.end || todayShamsi())) : null, res: (b.events || []).filter(e => e.type === 'رفع').pop()}); });

  function cktData(id){
    id = String(id); const me = ckc && ckc.bg.dataset.ctname === id ? ckc : null, X = (me && me.X) || {}, C = (me && me.C0) || null, r = cktRow(id) || {}, today = todayShamsi(), S = taskStatus(r), note = isNoteSide(r), dn = S.cls === 'done';
    const D = {id, r, note, S, dn, wait: needsApproval(r), name: String(pick(r, T.title) || 'فعالیت'), tint: 'tsk', av: icon(note ? 'list-checks' : 'wrench'), me: activeUserName(), C, X};
    D.own = [pick(r, T.m1), pick(r, T.m2)].map(x => String(x || '').trim()).filter(Boolean); D.by = String(pick(r, T.by) || ''); D.mine = D.own.some(n => nameKey(n) === nameKey(D.me)); D.ed = canEditTask();
    D.chore = String(pick(r, T.side) || '').trim() === CHORE_SIDE; /* پیمانکار: طرف عملیات؛ اگر نبود، مسئولی که خودش پیمانکار است */
    D.ctr = note ? '' : ckT(() => taskCtrKeys(r).find(c => c !== TK_NO_CTR), '') || ckT(() => D.own.find(isContractorPerson), '') || ''; D.pp = D.own.filter(n => !D.ctr || nameKey(n) !== nameKey(D.ctr)); D.fk = ckT(() => taskFloorKeysOf(r), []); D.pl = [ckT(() => taskFloorText(r), ''), ckT(() => taskPlaceText(r), '')].filter(Boolean).join('، '); D.cat = String(pick(r, T.cat) || '');
    const L = note ? null : ckT(() => tkSkillPg(r), null); D.sk = note ? '' : ckT(() => tkSkillOf(r), '') || ''; D.link = L;
    D.b = normDate(pick(r, T.start) || '') || ''; D.e = normDate(pick(r, T.due) || '') || ''; D.d = dn ? normDate(taskDoneDate(r) || '') || '' : '';
    D.H = tpOf(id); D.p = dn ? 100 : ckT(() => tkPctNow(r, id), null); if(D.p != null) D.p = Math.round(D.p);
    D.st = note ? 'note' : dn ? 'end' : S.cls !== 'doing' && !(D.p > 0) ? 'start' : 'run';
    /* اولین روز کار: اولین حضور در گزارش یا اولین درصد؛ اگر هیچ‌کدام نبود، همان شروع برنامه */
    const f1 = C && C.days ? C.dates.filter(d => C.by[d] > 0).sort()[0] : '', f2 = normDate(faDateOf((D.H.find(x => x.p > 0) || {}).date) || '') || ''; D.s = [f1, f2].filter(Boolean).sort((a, b) => faDiff(b, a))[0] || D.b; if(D.d && D.s && faDiff(D.s, D.d) < 0) D.s = D.b;
    D.T = taskPace({b: D.b, e: D.e, s: D.s, p: D.p || 0, d: D.d}, today);
    D.B = note ? [] : cktBlk(id); D.old = !D.B.length && !note ? taskBlockText(r) : ''; D.bo = D.B.filter(x => x.b.open); D.bs = blockSpans(D.B, today);
    D.pre = note ? [] : tkDepsOf(r).map(d => Object.assign(tkDepState(r, d, taskById), {d})).filter(x => x.p);
    D.nxt = note ? [] : tkSuccessorsOf(id).map(t => { const d = tkDepsOf(t).find(z => z.id === id), o = {start: normDate(pick(t, T.start) || '') || '', due: normDate(pick(t, T.due) || '') || ''}; return {t, id: String(pick(t, T.id) || ''), d, o, dn: taskStatus(t).cls === 'done', go: taskStatus(t).cls === 'doing', mv: dn || taskStatus(t).cls === 'done' ? 0 : nextShift(D.T.late, D.e, d, o)}; }).sort((a, b) => a.dn - b.dn || dayKey(a.o.start).localeCompare(dayKey(b.o.start)));
    D.mates = note ? cktMates(r) : []; D.tx = taskNoteText(r); D.plan = TKP.m && TKP.m[id] || null; D.cm = ckT(() => commentsOf('task', id).filter(c => !cmIsSys(c)), []);
    D.ds = X.ds && D.fk.length ? cktDocs(D, X.ds) : null; D.ph = (X.ph || []).concat(C ? C.ph.filter(x => !x.v) : []).sort((a, b) => dayKey(b.d).localeCompare(dayKey(a.d)));
    D.tabs = note ? ['all', 'cm', 'log'] : ['all', 'plan', 'days', 'blk', 'docs', 'cm', 'log'];
    return D;
  }
  /* نقشه‌های طبقهٔ این کار؛ نقشهٔ هم‌رشته اول */
  function cktDocs(D, rows){
    const seen = new Set(), c = normName(D.cat || ''), s = normName(D.sk || ''), hit = x => { const g = normName(x.g), t = normName(x.t); return (c && g && (g.includes(c) || c.includes(g))) || (s && t.includes(s)) ? 1 : 0; };
    return D.fk.slice(0, 4).flatMap(k => ckfDocs(rows, k)).filter(x => !seen.has(x.id) && seen.add(x.id)).map(x => Object.assign(x, {hit: hit(x)})).sort((a, b) => b.hit - a.hit || a.all - b.all);
  }
  /* عکس‌هایی که از خود کارت فرستاده شده؛ فقط مال همین فعالیت خوانده می‌شود */
  async function cktPhotos(id){
    const R = await supaFetch('lists?kind=eq.' + encodeURIComponent(CKA_PH) + '&value=like.' + encodeURIComponent(id + '~*') + '&select=value&limit=200', {prefer: 'return=representation'}) || [];
    return R.map(x => { const v = String(x.value || ''), i = v.indexOf('¦'), o = ckT(() => JSON.parse(v.slice(i + 1)), null), a = o && o.f && ckT(() => attachList(o.f)[0], null); return a && v.startsWith(id + '~') ? {a, d: o.d, z: o.by || '', key: v.slice(0, i), by: o.by || ''} : null; }).filter(Boolean);
  }
  /* هر منبع که رسید همان لحظه نشان داده می‌شود؛ منبعی که نیاید بقیه را نگه نمی‌دارد */
  async function cktFetch(me, live){
    const D = me.D, X = me.X = {}, step = async f => { try{ await f(); }catch(e){ X.bad = 1; } if(live()) cktSync(); };
    const J = [step(() => loadTaskBlockers()), step(() => loadComments(false))]; if(D.note) return Promise.all(J);
    await Promise.all(J.concat([step(() => tkPlanLoad()), step(async () => { X.ph = await cktPhotos(D.id); }), step(async () => { if(D.fk.length && docKindOk('design')) X.ds = await dsRowsAll(); }),
      step(async () => { const t = todayShamsi(), to = D.d && faDiff(D.d, t) > 0 ? D.d : t, n = D.b ? faDiff(D.b, to) : 0, ok = cktCrewOf(D); if(D.b && n < 0){ me.C0 = ckCrew({}, ok); return; }
        const R = D.ctr ? await fetchRangeFor(D.ctr, to, 'c:' + (D.b && n < 400 ? faAddDays(D.b, -3) : faAddDays(to, -90))) : await flrLoad(to, Math.max(7, Math.min(90, Math.ceil((n || 30) / 2) + 2))); me.C0 = ckCrew(R, ok); if(live()) ckPhoto(); })]));
  }
  /* پس از هر ثبت، کارتی که باز است از نو حساب می‌شود؛ جای صفحه و زبانه می‌ماند */
  function cktSync(id){ const me = ckc; if(!me || !me.bg.isConnected || me.kind !== CKC_KIND.tsk || (id != null && String(id) !== me.D.id && !me.D.pre.concat(me.D.nxt).some(x => (x.id || x.d.id) === String(id)))) return;
    if(me.bg.querySelector('.cm-editbox')){ clearTimeout(me.sy); me.sy = setTimeout(cktSync, 900); return; } me.D = cktData(me.D.id); ckpTop(me); ckPaint(); }

  /* همهٔ رخدادهای کار در یک خط زمان */
  function cktEvents(D){
    const E = [], put = (d, ic, t, s, at) => { d = normDate(faDateOf(d) || d || ''); if(d) E.push({d, ic, t, s: s || '', at}); };
    put(D.b, 'paper-plane-tilt', 'ابلاغ شد' + (D.own.length ? ' به ' + esc(D.own.join(' و ')) : ''), D.by); D.H.forEach(x => put(x.date, 'chart-line-up', ckPc(x.p) + ' انجام شد', x.by)); if(D.d) put(D.d, 'check', 'کار تمام شد', '');
    D.B.forEach(x => { put(x.b.date, 'warning', 'مانع: ' + esc(x.b.text || x.b.kind || ''), [x.b.by, x.b.ctr].filter(Boolean).join('، ')); (x.b.events || []).forEach(e => put(e.date, e.type === 'رفع' ? 'check' : 'arrow-counter-clockwise', (e.type === 'رفع' ? 'مانع رفع شد: ' : 'مانع دوباره باز شد: ') + esc(x.b.text || x.b.kind || ''), [e.by, e.note].filter(Boolean).join('، '))); });
    D.cm.forEach(c => put(pick(c, N.date) || stampFa(pick(c, N.time)), 'chat-circle', 'نظر ' + esc(pick(c, N.from) || ''), String(pick(c, N.msg) || '').slice(0, 120), ' data-ckcgo="cm"')); (D.X.ph || []).forEach(x => put(x.d, 'camera', 'عکس کار', x.by, ' data-ckcgo="docs"'));
    return E.sort((a, b) => dayKey(b.d).localeCompare(dayKey(a.d)));
  }
