  /* ====== مدارک و مکاتبات: مسیر و ثبت ======
     گیرندهٔ خودکار هر نوع، ارسال، دیده شدن، تأیید، برگشت و نتیجهٔ بررسی مدرک‌ها، با اعلان و رونوشت. نما در panel.js، view.js، new.js و review.js */
  /* مسیر خودکار هر نوع: سمت‌های مسئول به ترتیب اولویت (قانون ibRoute.نوع = سمت‌ها با ویرگول؛ پیش‌فرض زیر) */
  const IB_ROUTE0 = {letter: ['مسئول دبیرخانه', 'مسئول کنترل اسناد (DCC)', 'مسئول دفتر فنی', 'دفتر فنی پروژه'], statement: [] /* صورت وضعیت بی‌گیرنده حدسی به سمت مالی نمی‌رود؛ صف بررسی دفتر فنی (مگر قانون ibRoute.statement تعیین شده باشد) */,
    contract: ['امور قراردادی', 'کارشناس قراردادها', 'امور مالی'], design: ['مدیر طراحی / هماهنگ‌کنندهٔ طراحی', 'هماهنگ‌کنندهٔ طراحی', 'مسئول کنترل اسناد (DCC)', 'مسئول طراحی', 'مسئول دفتر فنی', 'دفتر فنی پروژه']};
  function ibRoute(kind){ let L = null; try{ const v = window.pmRule && window.pmRule('ibRoute.' + kind, ''); if(v) L = String(v).split(/[،,]/).map(x => x.trim()).filter(Boolean); }catch(e){}
    L = L || IB_ROUTE0[kind] || []; const me = nameKey(activeUserName() || ''); const P = (peopleRows || []).filter(p => p && p.name && !p.pending && p.active !== false && nameKey(p.name) !== me);
    for(const pos of L){ const hit = P.filter(p => { try{ return String(roleOf(p.name) || '') === pos; }catch(e){ return false; } }); if(hit.length) return {to: hit[0].name, pos, all: hit.map(p => p.name)}; } return null; }
  window.ibRoute = ibRoute;
  /* از طرف: تیم/شرکت بیرونی، پیمانکار، سازمان، وگرنه «تیم مدیریت پروژه» */
  /* کاربر بیرونی (پیمانکار، مشاور، کارفرما، تیم طراح شرکتی)؛ سندش را مستقیم ثبت نمی‌کند، از مکاتبات می‌فرستد */
  window.ibIsExt = () => { const me = activeUserName(); try{ if(window.coScopeMe && coScopeMe()) return true; }catch(e){} try{ if(window.extPartyOf && window.extPartyOf(me)) return true; }catch(e){} try{ if(window.ctrOfRep && window.ctrOfRep(me)) return true; }catch(e){} try{ const c = ctrContactOf(me); if(c && c.co) return true; }catch(e){} return false; };
  window.ibNewOf = k => { try{ mdkOpenNew(k, ib.preRefs && ib.preRefs.length ? {refs: ib.preRefs} : null); }catch(e){} };
  function ibMyParty(){ const me = activeUserName(); let v = ''; try{ v = (window.extPartyOf && window.extPartyOf(me)) || (window.ctrOfRep && window.ctrOfRep(me)) || ''; if(!v){ const c = ctrContactOf(me); v = (c && c.co) || ''; }
      if(!v && window.orgAll){ const o = window.orgAll().find(o => o.m.some(x => nameKey(x.u) === nameKey(me))); if(o) v = o.n; } }catch(e){}
    if(!v){ let pn = ''; try{ pn = (window.pjCur && window.pjCur().name) || ''; }catch(e){} v = 'تیم مدیریت پروژه' + (pn ? ' — ' + pn : ''); } return v; }
  const ibCodeOf = (t, o) => { try{ if(!window.dcBuild || !o.no) return ''; return window.dcBuild(t, {NO: String(o.no || ''), CNO: String(o.cn || ''), REV: '0', __noW: 2}); }catch(e){ return ''; } };
  document.addEventListener('input', e => { const t = e.target; if(!t.closest) return; const b = t.closest('.ib-new, .ibe'); if(!b || !t.matches('[data-ibk="no"], [data-ibk="cn"]')) return;
    const c = ibCodeOf(ib.kind, {no: (b.querySelector('[data-ibk="no"]') || {}).value, cn: (b.querySelector('[data-ibk="cn"]') || {}).value}), box = b.querySelector('.ibm-code'); if(box){ box.hidden = !c; box.querySelector('code').textContent = c; } });
  /* نتیجه‌های بررسی هر مدرک با وضعیتی که در اسناد طراحی می‌گیرد */
  const trRvOf = c => { const r = ltRv(c); return r ? [r[0], r[3], r[1]] : undefined; };
  /* رونوشت برای همهٔ کسانی که اعلان cap را دارند (از دسترسی‌ها ← اعلان‌ها)، بجز فرستنده و گیرندگان اصلی */
  function ntCc(cap, title, msg, skip){ try{ const me = activeUserName(), S = new Set([me].concat(skip || []).filter(Boolean).map(nameKey));
      (peopleRows || []).filter(p => p && p.name && !p.pending && p.active !== false && !S.has(nameKey(p.name))).forEach(p => { let ok = false; try{ ok = canUser(p.name, cap); }catch(e){} if(ok) ibNotify(p.name, title, msg); }); }catch(e){} }
  window.ntCc = ntCc;
  /* اعلان مکاتبه با شناسهٔ خودِ مورد، تا زدنش همان مورد را باز کند */
  function ibNotify(to, title, msg, id){
    try{ return nudgeTo(to, IB_KIND, title, msg, id || ''); }catch(e){}
  }
  window.ibOpenAny = id => { if(!id || ib.list.some(x => x.id === id)) umOpenIb('', id || ''); else window.ibFresh().then(() => umOpenIb('', id)); };
  function ibReviewers(){ let L = []; try{ L = (peopleRows || []).filter(p => p.name && !p.pending && p.active !== false && canUser(p.name, 'ib.review')).map(p => p.name); }catch(e){} return L.filter(n => nameKey(n) !== nameKey(activeUserName())); }
  function ibDiff(a, b){ const ch = {}; IB_F.map(f => f[0]).concat(['files', 'cc']).forEach(k => { const x = String(a[k] || ''), y = String(b[k] || ''); if(x !== y) ch[k] = [x, y]; });
    const ra = (a.refs || []).map(r => r.t).join('، '), rb = (b.refs || []).map(r => r.t).join('، '); if(b.refs && ra !== rb) ch.refs = [ra, rb]; return ch; }
  async function ibApprove(o){
    let k = '', L = null;
    const note = [o.desc, 'از «مدارک و مکاتبات»، فرستنده: ' + (o.by || '')].filter(Boolean).join('\n');
    if(o.t === 'statement') { k = 'statement'; L = [{contractName: o.cn || '', party: o.party || o.by, number: o.no || '', amount: o.amt || '', sentDate: o.d || todayShamsi(), notify: '', review: 'بررسی داخلی', owner: activeUserName(), link: o.files || '', note}]; }
    else if(o.t === 'contract') { k = 'contract'; L = [{title: o.ti || '', number: o.no || '', party: o.party || o.by, subject: o.desc || '', amount: o.amt || '', sentDate: o.d || todayShamsi(), notify: '', review: 'بررسی داخلی', owner: activeUserName(), link: o.files || ''}]; }
    else if(o.t === 'design' && o.docs && o.docs.length) { k = 'design'; L = o.docs.map(d => ({title: d.ti || '', number: d.code || '', discipline: d.disc || '', revision: d.rev || '0', party: o.party || o.by, sentDate: o.d || todayShamsi(), status: ((d.rv === 'A' || d.rv === 'B') && window.dcFinEmp && window.dcFinEmp()) ? 'نزد مشاور/کارفرما' : ((trRvOf(d.rv) || [])[1] || TR_POI[o.poi] || 'در حال بررسی'), notify: '', dueDate: o.due || '', owner: activeUserName(), floor: d.floor || '', zone: d.zone || '',
      link: [d.files, d.src].filter(Boolean).join('\n'), note: [o.no ? 'ترنسمیتال ' + o.no : '', o.poi ? 'هدف ارسال (Purpose of Issue): ' + window.poiFull(o.poi) : '', d.rv ? 'نتیجهٔ بررسی' + ((d.rv === 'A' || d.rv === 'B') && window.dcFinEmp && window.dcFinEmp() ? ' داخلی (تأیید نهایی با کارفرما)' : '') + ': ' + d.rv + ' — ' + ((trRvOf(d.rv) || [])[1] || '') : '', d.cm ? 'نظر بررسی (CRS):\n' + d.cm : '', d.src ? 'فایل منبع پیوست است' : '', note].filter(Boolean).join('\n'), docType: d.dtype || ''})); }
    else if(o.t === 'design') { k = 'design'; L = [{title: o.ti || '', number: o.no || '', discipline: o.disc || '', revision: o.rev || '0', party: o.party || o.by, sentDate: o.d || todayShamsi(), status: 'دریافت', notify: '', dueDate: o.due || '', owner: activeUserName(), link: o.files || '', note: [o.poi ? 'هدف ارسال (Purpose of Issue): ' + window.poiFull(o.poi) : '', note].filter(Boolean).join('\n'), docType: o.dtype || ''}]; }
    else if(o.t === 'letter') { k = 'letter'; L = [{subject: o.ti || '', number: o.no || '', party: o.party || o.by, sentDate: o.d || todayShamsi(), notify: '', owner: activeUserName(), link: o.files || '', direction: 'دریافتی', note}]; }
    else return {};
    /* هشدار قرارداد یا نامهٔ تکراری پیش از ثبت در اسناد */
    if(window.admDupAsk && (k === 'contract' || k === 'letter') && !(await window.admDupAsk(k, L[0]))) throw new Error('ثبت لغو شد: ' + (k === 'contract' ? 'قرارداد' : 'نامه') + ' تکراری');
    const r = await docCreate(k, L); if(!r.ok) throw new Error(r.detail || 'ثبت نشد');
    const c = r.created[0];
    return Object.assign(c ? {kind: c.kind, id: c.id} : {kind: o.t, id: ''}, {ids: r.created.map(x => x.id)});
  }
  /* ---- کارها: ارسال، دیده شد، ذخیره، تأیید، برگشت، نتیجهٔ بررسی ---- */
  const ibBtnBusy = (b, t) => { const s = b && (b.querySelector('span') || b); if(!b) return () => {}; const t0 = s.textContent; b.disabled = true; s.textContent = t; return () => { b.disabled = false; s.textContent = t0; }; };
  const ibCcTell = (n, t, msg) => mdkPeople(n).filter(x => nameKey(x) !== nameKey(n.to || '') && nameKey(x) !== nameKey(activeUserName())).forEach(x => ibNotify(x, 'رونوشت: ' + t, msg, n.id));
  /* ثبت تأیید؛ docs = نتیجهٔ هر مدرک (بررسی ترنسمیتال). نظرهای هر مدرک در برگ اظهارنظر (CRS) همان سند هم می‌نشیند */
  async function ibDecide(o, docs, btn){
    if(ib.busy) return false; const T = MDK_T[o.t] || MDK_T.file, ret = docs ? docs.filter(d => d.rv === 'C' || d.rv === 'D').length : 0, N = docs ? docs.length : 0;
    if(!(await askConfirm(docs ? 'صدور نتیجهٔ بررسی' : 'تأیید و ثبت', docs ? (ret ? toFa(ret) + ' مدرک برای اصلاح به فرستنده برمی‌گردد' + (N > ret ? ' و ' + toFa(N - ret) + ' مدرک تأیید می‌شود' : '') + '. ' : '') + 'هر مدرک با کد و نتیجهٔ خودش در «اسناد طراحی» ثبت می‌شود.'
      : o.t === 'file' ? 'این مورد تأیید و بایگانی می‌شود.' : o.t === 'design' ? 'این مدرک در «اسناد طراحی» ثبت می‌شود و گردش بررسی‌اش از همان‌جا ادامه می‌یابد.' : 'این مورد به‌عنوان ' + IB_T[o.t] + ' تازه در دفتر فنی ثبت می‌شود و گردش بررسی‌اش شروع می‌شود.', docs ? 'صدور نتیجه' : 'تأیید و ثبت'))) return false;
    const done = ibBtnBusy(btn, 'در حال ثبت…'); ib.busy = true; const me = activeUserName(), now = mdkDate();
    try{
      const n = Object.assign({}, o, docs ? {docs} : {}), made = await ibApprove(n), ids = made.ids || []; delete made.ids;
      if(docs) n.docs = docs.map((d, i) => ids[i] ? Object.assign({}, d, {aid: ids[i]}) : d);
      await ibSave(Object.assign(n, {st: 'ok', made, rv: me, log: (o.log || []).concat([{by: me, at: now, note: docs ? 'تأیید و ثبت شد؛ نتیجهٔ بررسی: ' + LT_RV.map(r => [docs.filter(d => d.rv === r[0]).length, r[1]]).filter(x => x[0]).map(x => x[0] + ' ' + x[1]).join('، ') : 'تأیید و ثبت شد'}]).slice(-80)}));
      if(docs) for(const d of n.docs.filter(x => x.aid && x.cm)){ const side = crsMySide(); await fxPut(CRS_K, d.aid, {items: ltCmOf(d).map(c => Object.assign({rev: String(d.rev || '0'), side: side === 'des' || !side ? 'pm' : side, pos: crsMyPos(), by: me, d: todayShamsi(), t: c.t, st: 'open'}, c.p ? {pn: [c.p, c.x, c.y]} : {}))}).catch(() => {}); }
      if(o.by && nameKey(o.by) !== nameKey(me)) ibNotify(o.by, T[0] + (ret ? ': نیاز به اصلاح' : ': تأیید شد'), docs ? 'نتیجهٔ بررسی «' + mdkTi(o) + '» صادر شد.' : '«' + mdkTi(o) + '» تأیید و ثبت شد.', o.id);
      ntCc('notif.ibres', (docs ? 'نتیجهٔ بررسی: ' : 'تأیید شد: ') + (o.no || IB_T[o.t] || ''), (o.party || o.by || '') + '، ' + mdkTi(o), [o.by]);
      clearNetCache(); MDK.rv = null; MDK.key = ''; ibRender(); shrToast(docs ? 'نتیجهٔ بررسی صادر شد' : 'تأیید و ثبت شد'); return true;
    }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); done(); return false; } finally{ ib.busy = false; } }
  chtBox.addEventListener('click', async e => {
    if(!mdkOn()) return; const q = s => e.target.closest(s), at = id => ib.list.find(x => x.id === id), me = activeUserName(); let b;
    if((b = q('[data-ibgo]'))){ const [k, id] = b.dataset.ibgo.split('|'); try{ if(!(window.deckOpenAt && window.deckOpenAt(k, id))){ chtAway(); gotoAdminItem(k, id); } }catch(err){} return; }
    if((b = q('[data-umreply]'))){ const o = at(b.dataset.umreply); if(o) window.chtSendRef([{k: 'ib', id: o.id, t: mdkTi(o)}], ibMine(o) ? (o.to || '') : (o.by || '')); return; }
    if(ib.busy) return;
    if((b = q('[data-ibseen]'))){ const o = at(b.dataset.ibseen); if(!o) return; b.disabled = true; const n = await mdkPatch(o, {st: 'seen', rv: me}, {note: 'دیده شد'}); if(!n){ b.disabled = false; return; } if(o.by && nameKey(o.by) !== nameKey(me)) ibNotify(o.by, (MDK_T[o.t] || ['مکاتبه'])[0] + ': دیده شد', '«' + mdkTi(o) + '» دیده شد.', o.id); return; }
    if((b = q('[data-ibsend]'))){
      const box = mdkForm(); if(!box) return; const o = ibRead(box), tiF = box.querySelector('[data-ibk="ti"]'), T = MDK_T[ib.kind] || MDK_T.file;
      if(!o.ti && !o.files && !(o.refs || []).length){ needField(tiF, 'موضوع را بنویسید یا فایلی پیوست کنید'); return; }
      if(o.to && nameKey(o.to) === nameKey(me)){ showDialog('warn', 'گیرنده خودتان هستید', 'شخص دیگری را انتخاب کنید یا گیرنده را خالی بگذارید.'); return; }
      if(box.querySelector('.up-it.busy')){ showDialog('warn', 'بارگذاری تمام نشده', 'تا پایان بارگذاری فایل‌ها صبر کنید.'); return; }
      const now = mdkDate(), n = Object.assign({id: 'ib' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: ib.kind, st: 'q', by: me, at: now, log: [{by: me, at: now, note: 'ارسال شد'}]}, o, MDK.sig ? {sig: Object.assign({d: todayShamsi()}, MDK.sig)} : {}); if(!n.to) delete n.to; if(!mdkPeople(n).length) delete n.cc;
      const done = ibBtnBusy(b, 'در حال ارسال…'), S = mdkSend(); ib.busy = true;
      try{ await ibSave(n); const msg = '«' + mdkTi(n) + '» از ' + (n.party || me) + ' رسید.';
        if(n.to) ibNotify(n.to, T[0] + ' تازه', msg, n.id); else ibReviewers().forEach(r => ibNotify(r, T[0] + ' تازه در صف بررسی', msg, n.id)); ibCcTell(n, T[0], msg);
        ntCc('notif.ib', 'رونوشت: ' + T[0], msg, (n.to ? [n.to] : ibReviewers()).concat(mdkPeople(n))); mdkDone(n, S); shrToast(n.to ? 'برای ' + cmShortName(n.to) + ' ارسال شد' : 'به صف بررسی دفتر فنی رفت'); }
      catch(err){ showDialog('err', 'ارسال نشد', friendlyErr(err)); done(); } finally{ ib.busy = false; } return; }
    if((b = q('[data-ibsave]'))){ const o = at(b.dataset.ibsave); if(!o) return; const nv = ibRead(mdkBox.querySelector('[data-ibbox]')); if(!('files' in o)) delete nv.files; const ch = ibDiff(o, Object.assign({}, o, nv));
      if(mdkBox.querySelector('.up-it.busy')){ showDialog('warn', 'بارگذاری تمام نشده', 'تا پایان بارگذاری فایل‌ها صبر کنید.'); return; }
      if(!Object.keys(ch).length){ MDK.ed = 0; MDK.key = ''; ibRender(); return; } b.disabled = true; if(!await mdkPatch(o, nv, {ch}, () => { MDK.ed = 0; MDK.key = ''; })) b.disabled = false; else shrToast('ذخیره شد'); return; }
    if((b = q('[data-ibok]'))){ const o = at(b.dataset.ibok); if(o) await ibDecide(o, null, b); return; }
    if((b = q('[data-ibno]'))){ const o = at(b.dataset.ibno); if(!o) return; const why = await askText('برگشت به فرستنده', {label: 'دلیل برگشت (فرستنده آن را می‌بیند)', kind: 'area', need: 1, ok: 'برگشت', bad: 1}); if(!why) return;
      const n = await mdkPatch(o, {st: 'no', why, rv: me}, {note: 'برگشت خورد: ' + why}); if(!n) return; if(o.by && nameKey(o.by) !== nameKey(me)) ibNotify(o.by, (MDK_T[o.t] || ['مکاتبه'])[0] + ': برگشت خورد', '«' + mdkTi(o) + '» برگشت خورد: ' + why, o.id);
      ntCc('notif.ibres', 'برگشت خورد: ' + (o.no || IB_T[o.t] || ''), (o.party || o.by || '') + '، ' + mdkTi(o), [o.by]); shrToast('به فرستنده برگشت'); }
  });
