  /* ====== ارسال به افراد دیگر ======
     سندی که تأیید داخلی یا تأیید پیمانکار گرفته، پیش از رفتن به مرحلهٔ بعد برای تأیید بالادستی‌ها یا هر عضو دیگری فرستاده می‌شود.
     سند به «بررسی داخلی» نزد همان افراد برمی‌گردد (up روی رویداد: 'i' بعد از تأیید داخلی، 'p' بعد از تأیید پیمانکار)، پس کارتابل، اعلان،
     تأیید و برگشت همان راه همیشگی است. «به ترتیب» یعنی نفر بعد وقتی خبر می‌شود که نفر قبل تأیید کند (rv-q؛ ادامه‌اش در rvSaveDone).
     ظاهر: css/699-send-to.css */
  const STO_UP = {'تأیید داخلی': 'i', 'تأیید پیمانکار': 'p'}, STO_DUE = [1, 2, 7];
  let sto = null;   // {kind, id, row, boss [نام], pick [نام], q, seq, due, dueOk, note}
  const stoOk = D => (D.k === 'statement' || D.k === 'contract') && D.ed && !!STO_UP[D.rv];
  const stoBtn = D => stoOk(D) ? ckBtn('ارسال به افراد دیگر', ' data-sto="' + esc(D.key) + '"') : '';
  /* بالادستی‌های من و مسئول سند در چارت، از نزدیک به دور */
  function stoBoss(row, kind){
    const out = [], me = nameKey(activeUserName()), own = String(pick(row, AD_OWNER[kind]) || '').trim(), P = new Map(listNames().map(n => [nameKey(n), n]));
    [activeUserName(), own].filter(Boolean).forEach(n => { for(let i = 0, c = n; i < 8; i++){ const b = ckT(() => ogBoss(c), null); if(!b || b.t !== 'p') break; c = b.n; const k = nameKey(c); if(k !== me && P.has(k) && !out.some(x => nameKey(x) === k)) out.push(P.get(k)); } });
    return out;
  }
  function stoOpen(key){
    const [kind, id] = String(key).split('¦'), row = rowMap.get(id, kind); if(!row || !STO_UP[String(effectiveReview(row) || '')]){ showDialog('warn', 'مرحلهٔ سند عوض شده', 'این سند همین حالا در مرحلهٔ دیگری است؛ صفحه را تازه کنید.'); return; }
    sto = {kind, id, row, boss: stoBoss(row, kind), pick: [], q: '', seq: false, due: 0, dueOk: ckT(() => dueCanFor(kind, row), false), note: ''};
    const m = fxModal('stoModal', 'ارسال به افراد دیگر', esc(rfTitle(kind, row)), '<div class="sto"><p class="sto-i">سند برای تأیید نزد این افراد می‌رود. هر کدام می‌توانند تأیید کنند یا با نوشتن علت برگردانند.</p><label class="rf-q">' + RF_I.search + '<input type="search" id="stoQ" placeholder="جست‌وجوی نام یا سمت" autocomplete="off"></label><div class="sto-l"></div><div class="sto-o"></div><label class="sto-n">یادداشت برای گیرنده<textarea id="stoNote" rows="2" placeholder="اختیاری"></textarea></label><div class="sto-f"><button type="button" class="sto-b" data-fxx>انصراف</button><button type="button" class="sto-b go" data-stogo></button></div></div>');
    m.addEventListener('click', e => { const g = a => e.target.closest('[' + a + ']'); let b; if(!sto) return;
      if((b = g('data-stop'))){ const n = b.dataset.stop, k = nameKey(n), on = sto.pick.some(x => nameKey(x) === k); sto.pick = on ? sto.pick.filter(x => nameKey(x) !== k) : sto.pick.concat([n]); stoPaint(); }
      else if((b = g('data-stoseq'))){ sto.seq = b.dataset.stoseq === '1'; stoPaint(); }
      else if((b = g('data-stodue'))){ sto.due = +b.dataset.stodue; stoPaint(); }
      else if((b = g('data-stogo'))) stoSend(b); });
    m.addEventListener('input', e => { if(!sto) return; if(e.target.id === 'stoQ'){ sto.q = e.target.value; stoList(); } else if(e.target.id === 'stoNote') sto.note = e.target.value; });
    stoPaint();
  }
  function stoList(){
    const box = document.querySelector('#stoModal .sto-l'); if(!box) return; const q = txNorm(sto.q).toLowerCase(), me = nameKey(activeUserName()), bk = new Set(sto.boss.map(nameKey)), was = reviewersDoneOf(sto.row), hit = n => !q || (txNorm(n) + ' ' + txNorm(roleOf(n))).toLowerCase().includes(q);
    const one = n => { const at = sto.pick.findIndex(x => nameKey(x) === nameKey(n)), on = at >= 0; return '<button type="button" class="rf-pp' + (on ? ' on' : '') + '" data-stop="' + esc(n) + '" aria-pressed="' + on + '"><span class="rf-av">' + rvAva(n) + '</span><span class="rf-pt"><b>' + esc(n) + '</b><small>' + [esc(roleOf(n) || ''), was.has(nameKey(n)) ? 'قبلاً تأیید کرده' : ''].filter(Boolean).join('، ') + '</small></span><span class="rf-ck">' + (!on ? '' : sto.seq && sto.pick.length > 1 ? toFa(at + 1) : RF_I.ok) + '</span></button>'; };
    const B = sto.boss.filter(hit), O = listNames().filter(n => nameKey(n) !== me && !bk.has(nameKey(n)) && hit(n)).sort((a, b) => a.localeCompare(b, 'fa')), t = box.scrollTop;
    box.innerHTML = (B.length ? '<h4>بالادستی‌ها</h4><div class="rf-list">' + B.map(one).join('') + '</div>' : '') + (O.length ? (B.length ? '<h4>افراد دیگر</h4>' : '') + '<div class="rf-list">' + O.map(one).join('') + '</div>' : '') || '<p class="rf-empty">کسی با این نام پیدا نشد.</p>'; box.scrollTop = t;
  }
  function stoPaint(){
    const m = document.getElementById('stoModal'); if(!m) return; const n = sto.pick.length; stoList();
    m.querySelector('.sto-o').innerHTML = (n > 1 ? '<div><b>ترتیب تأیید</b>' + frmSeg([['0', 'هم‌زمان'], ['1', 'به ترتیب انتخاب']], sto.seq ? '1' : '0', 'data-stoseq') + '</div>' : '') + (sto.dueOk ? '<div><b>مهلت</b>' + frmSeg([['0', 'عادی، ' + toFa(DUE_LIM.rv) + ' روز']].concat(STO_DUE.map(d => [String(d), toFa(d) + ' روز'])), String(sto.due), 'data-stodue') + '</div>' : '');
    const b = m.querySelector('[data-stogo]'); b.disabled = !n; b.textContent = !n ? 'یک نفر را انتخاب کنید' : n === 1 ? 'ارسال به ' + sto.pick[0] : 'ارسال به ' + toFa(n) + ' نفر';
  }
  /* مقدارهای ذخیره: دور قبلی بسته می‌شود، رویداد «بررسی داخلی» با up و دور تازه نزد افراد انتخاب‌شده */
  function stoValues(s){
    const {kind, row} = s, rv = String(effectiveReview(row) || ''), up = STO_UP[rv], today = normDate(todayShamsi()), me = activeUserName(), first = s.seq ? s.pick.slice(0, 1) : s.pick.slice(), next = s.seq ? s.pick.slice(1) : [];
    const V = Object.assign({'وضعیت رسیدگی': 'بررسی داخلی'}, reviewStamp(kind, row, 'بررسی داخلی', ''), ckT(() => stageSideValues(kind, row, 'بررسی داخلی'), {})), L = stageLogOf(row), who = reviewersOf(row), dn = reviewersDoneOf(row), add = [];
    /* تأیید پیمانکار باطل نمی‌شود؛ فقط پیش از کارفرما یک تأیید دیگر لازم شده */
    if(up === 'p') ['rvPSent', 'rvPOk', 'rvPDays'].forEach(k => delete V[k]);
    let n = L.filter(e => e && e.type === 'rv-round').length; const st = L.filter(e => e && e.type === 'rv-start').pop();
    if(who.length){ const from = normDate((st && st.date) || pick(row, ['rvISent']) || '') || today, to = normDate(pick(row, ['rvIOk']) || '') || today; add.push(Object.assign({type: 'rv-round', n: ++n, who, done: who.filter(x => dn.has(nameKey(x))), from, to, days: Math.max(0, faDiff(from, to) || 0), by: me}, st && st.lvl ? {lvl: st.lvl, step: st.step || ''} : {})); }
    add.push({from: rv, to: 'بررسی داخلی', date: today, by: me, up}, Object.assign({type: 'rv-start', n: n + 1, date: today, who: first, by: me, lvl: 90, step: first.length === 1 && roleOf(first[0]) || 'تکمیلی'}, s.note.trim() ? {note: s.note.trim()} : {}));
    if(next.length) add.push({type: 'rv-q', next, date: today, by: me});
    if(s.due) add.push({type: 'due', st: 'بررسی داخلی', due: normDate(faAddDays(today, s.due)), by: me, date: today});
    return Object.assign(V, {rvStageLog: L.concat(add).slice(-60), rvWho: first.join('|'), rvDone: ''});
  }
  async function stoSend(b){
    const s = sto; if(!s || !s.pick.length) return; const V = stoValues(s), first = V.rvWho.split('|'); b.disabled = true;
    const ok = await sendAction({action: 'update', target: s.kind, id: s.id, values: V, __path: 'old'});
    if(!ok){ b.disabled = false; showDialog('err', 'فرستاده نشد', lastServerError || 'اتصال را بررسی کنید و دوباره بزنید.'); lastServerError = ''; return; }
    const m = document.getElementById('stoModal'); if(m) m.remove(); sto = null;
    shrToast(s.seq && s.pick.length > 1 ? 'اول ' + first[0] + '، بعد ' + s.pick.slice(1).join('، ') : 'نزد ' + first.join('، '), {title: 'فرستاده شد', kind: 'ok'});
    clearNetCache(); ckT(() => ckdSync()); notifyNewReviewers(s.kind, s.id, first, first, {note: s.note.trim(), again: true}); setTimeout(loadAdmin, 350);
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sto]'); if(b){ e.preventDefault(); stoOpen(b.dataset.sto); } });
