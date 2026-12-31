  /* ====== اصلاح مسیر گردش، روی خود نمودار ======
     بالای پنجره همان نمودار گردش است: زدن هر ایستگاه، آن مرحله را پایین باز می‌کند؛ «+» روی خط مرحله می‌افزاید و ضربدر ایستگاه حذفش می‌کند.
     مرحله‌ها و دورهای بررسی داخلی یک فهرست‌اند (lib/doc-path.mjs). با ذخیره، تاریخچه، وضعیت فعلی، ستون‌های تاریخ و مدت
     و بررسی‌کننده‌ها همه از روی همین فهرست از نو ساخته می‌شوند تا هیچ‌جا ناسازگار نماند. ظاهر: css/698-path-edit.css */
  const PTE_K = [['i', 'بررسی داخلی'], ['p', 'بررسی پیمانکار'], ['c', 'بررسی کارفرما'], ['d', 'تنظیم و اصلاح'], ['y', 'پرداخت']], PTE_T = Object.fromEntries(PTE_K), PTE_DK = {d: 'td', y: 'pay', z: 'n'};
  let pte = null;   // {kind, id, row, S مرحله‌ها, m {sent, due, own}, sel, undo, base, L تاریخچهٔ ورودی, had}
  const pteSnap = () => JSON.stringify({S: pte.S, m: pte.m}), pteStep = () => { pte.undo.push(pteSnap()); if(pte.undo.length > 60) pte.undo.shift(); };
  function pathEditBtn(kind, r){
    if(kind !== 'statement' && kind !== 'contract') return '';
    if(!ckT(() => can('adm.path'), false)) return ''; const id = pick(r, AD.id);
    return id ? '<button type="button" class="ms-pedit" data-pathedit="' + esc(id) + '" data-pkind="' + kind + '" title="اصلاح مراحل و تاریخ‌های گردش">' + icon('pencil-simple') + '<span>اصلاح مسیر</span></button>' : '';
  }
  /* تاریخچهٔ سند؛ سند قدیمیِ بی‌تاریخچه از ستون‌های تاریخش ساخته می‌شود و وضعیت جاری همیشه آخرین ثبت است */
  function pteLog(kind, row){
    const L = stageLogOf(row).slice(), ev = L.filter(e => e && !e.type && e.t !== 'notify' && e.to), D = c => normDate(toEn(String(exact(row, c) || ''))) || '';
    if(!ev.length) Object.keys(PATH_DATE).map(s => ({to: s, date: D(PATH_DATE[s]), by: ''})).filter(e => e.date).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0).forEach(e => { ev.push(e); L.push(e); });
    const cur = String(effectiveReview(row) || ''), z = ev[ev.length - 1];
    if(cur && !(z && z.to === cur) && (z || cur !== RV_DRAFT)){ const rd = cur === 'بررسی داخلی' ? ckT(() => reviewRoundsOf(row).pop(), null) : null;
      L.push({to: cur, by: '', date: (cur === RV_PAID ? normDate(payLastDate(row) || '') : rd ? normDate(rd.from) : '') || D(PATH_DATE[cur] || '-') || (z && normDate(z.date)) || D('تاریخ ارسال')}); }
    return L;
  }
  function openPathEditor(kind, id){
    const row = rowMap.get(id, kind); if(!row){ showDialog('warn', 'پیدا نشد', 'این سند پیدا نشد؛ صفحه را تازه کنید.'); return; }
    const L = pteLog(kind, row), S = pathOf(L, ckT(() => reviewRoundsOf(row), [])), D = c => normDate(toEn(String(exact(row, c) || ''))) || '';
    pte = {kind, id, row, L, S, m: {sent: D('تاریخ ارسال'), due: D('موعد اتمام'), own: String(pick(row, AD_OWNER[kind] || ['مسئول']) || '').trim()}, undo: [], had: S.some(x => x.k === 'i'), raw: JSON.stringify(stageLogOf(row)), paid: !!S.length && S[S.length - 1].k === 'y'};
    pte.base = pteSnap(); pte.sel = S.length - 1;
    const m = fxModal('pathEditModal', 'اصلاح مسیر گردش', esc(rfTitle(kind, row)), '<div class="pte"><div class="pte-t"></div><div class="pte-c"></div><div class="pte-p"></div><div class="pte-f"><p class="pte-e" role="alert"></p><button type="button" class="pte-b" data-pte="x">انصراف</button><button type="button" class="pte-b go" data-pte="save">ذخیرهٔ مسیر</button></div></div>', true);
    /* بستن با بیرون زدن یا ضربدر، وقتی چیزی عوض شده می‌پرسد */
    m.addEventListener('click', e => { if((e.target === m || e.target.closest('[data-fxx]')) && pteDirty()){ e.stopImmediatePropagation(); e.preventDefault(); pteClose(); } }, true);
    pteWire(m.querySelector('.pte')); ptePaint();
  }
  const pteDirty = () => !!pte && pteSnap() !== pte.base;
  async function pteClose(){ if(pteDirty() && !(await askConfirm('تغییرها ذخیره نشده', 'مسیر را بدون ذخیره می‌بندید؟', 'بستن بدون ذخیره'))) return; const m = document.getElementById('pathEditModal'); if(m) m.remove(); pte = null; }

  /* ---- نمودار ---- */
  function pteItem(x, j){
    const n = pte.S[j + 1], open = PTE_K.findIndex(t => t[0] === x.k) < 3 && x.k !== 'z', end = x.res ? x.to : n ? n.from || n.to : open || x.k === 'd' ? todayShamsi() : '', d = x.from && end ? faDiff(x.from, end) : null;
    return {j, k: PTE_DK[x.k] || x.k, names: x.who || [], done: x.done || [], who: x.k === 'p' ? String(admParty(pte.kind, pte.row) || '') : x.k === 'c' ? ckdEmp() : x.k === 'd' ? pte.m.own : '', work: x.k === 'i' && x.step ? 'بررسی ' + x.step : PTE_T[x.k] || x.name, from: x.from, to: x.to, days: d != null && d >= 0 ? d : null, st: x.res === 'rej' ? 'rej' : !n && !x.res && (open || x.k === 'd') ? 'now' : 'ok', note: x.res === 'rej' ? (x.rj || {}).why || '' : x.note, res: x.res, last: !n};
  }
  function pteFlow(){
    const S = pte.S, R = [{j: -1, k: 'n', who: pte.m.own, work: 'ثبت و ارسال', from: pte.m.sent, days: null, st: 'start'}], bad = new Set(pathErrors(S, normDate(todayShamsi())).map(e => e.j));
    S.forEach((x, j) => { const n = S[j + 1], f = n && (n.from || n.to), g = x.res === 'rej' && x.to && f ? faDiff(x.to, f) : 0; R.push(pteItem(x, j)); if(g > 0 && n.k !== 'd') R.push({j, gap: 1, k: 'td', who: (x.rj || {}).fix || pte.m.own, work: 'اصلاح', from: x.to, days: g, st: 'ok'}); });
    const add = (j, t) => '<button type="button" class="pl" data-pteadd="' + j + '" title="' + t + '" aria-label="' + t + '">' + icon('plus') + '</button>';
    return '<div class="dhf-c pte-w"><ol class="dhf">' + R.map((x, q) => { const nx = R[q + 1], o = dhNode(x, ''), t = x.res === 'rej' ? ['برگشت خورد', 'r'] : x.st === 'now' ? ['در جریان', 'n'] : x.res === 'ok' ? ['تأیید شد', 'g'] : ['', ''];
      return '<li class="dqt-' + dhTone(x) + ' ' + x.st + (x.gap ? ' gap' : '') + (!x.gap && x.j === pte.sel ? ' sel' : '') + (bad.has(x.j) && !x.gap ? ' bad' : '') + '" style="--w:' + dhW(x.days) + ';--m:var(--q-' + (nx ? dhTone(nx) : 'n') + ')"><span class="ln">'
        + (x.gap ? o.av : '<button type="button" class="pte-n" data-ptesel="' + x.j + '" aria-pressed="' + (x.j === pte.sel) + '" aria-label="' + esc(x.work) + '">' + o.av + '</button>' + (x.j >= 0 ? '<button type="button" class="rm" data-ptedel="' + x.j + '" title="حذف این مرحله" aria-label="حذف مرحلهٔ ' + esc(x.work) + '">' + icon('x') + '</button>' : ''))
        + '<span class="br">' + (nx && nx.gap ? '' : add(x.j + 1, nx ? 'افزودن مرحله این‌جا' : 'افزودن مرحلهٔ بعد')) + '</span><span class="up">' + (x.days == null ? '' : '<b>' + (x.days ? toFa(x.days) + ' روز' : 'همان روز') + '</b>') + '</span></span>'
        + '<span class="lb"' + (x.gap ? ' title="خودکار: فاصلهٔ برگشت تا شروع مرحلهٔ بعد"' : ' data-ptesel="' + x.j + '"') + '><b>' + esc(x.work) + '</b>' + (o.nm ? '<span title="' + esc(o.ttl) + '">' + esc(o.nm) + '</span>' : '') + (x.from ? '<small>' + ckDay(x.from) + '</small>' : x.gap ? '' : '<small class="no">بی‌تاریخ</small>') + (t[0] ? '<em class="' + t[1] + '">' + t[0] + '</em>' : '') + '</span></li>'; }).join('')
      + '</ol></div>';
  }

  /* ---- یک مرحله ---- */
  const pteDate = (f, t, v, ph) => '<div class="field" data-ptefl="' + f + '"><label>' + t + '</label><input type="text" class="date-in" data-pted="' + f + '" autocomplete="off" placeholder="' + (ph || 'مثل ۱۴۰۵/۰۷/۰۱') + '" value="' + esc(v ? toFa(v) : '') + '"></div>';
  const pteText = (f, t, v, a) => '<div class="field"><label>' + t + '</label><input type="text" data-ptet="' + f + '" autocomplete="off" ' + (a || '') + ' value="' + esc(v || '') + '"></div>', ptePl = 'data-list="engineerList"';
  function ptePanel(){
    const j = pte.sel, x = pte.S[j], last = j === pte.S.length - 1;
    if(j < 0 || !x) return '<h3>ثبت و ارسال</h3><div class="pte-g">' + pteDate('sent', 'تاریخ ابلاغ', pte.m.sent) + pteDate('due', 'موعد مرحلهٔ تنظیم', pte.m.due, 'بی‌موعد') + pteText('own', 'مسئول پیگیری', pte.m.own, ptePl) + '</div>';
    const rv = 'ipc'.includes(x.k), K = PTE_K.filter(t => t[0] !== 'y' || pte.kind === 'statement'), P = x.who || [], dn = new Set((x.done || []).map(nameKey));
    return '<header><h3>مرحلهٔ ' + toFa(j + 1) + ' از ' + toFa(pte.S.length) + '</h3><button type="button" class="pte-b rd" data-ptedel="' + j + '">' + icon('trash') + 'حذف این مرحله</button></header>'
      + (x.k === 'z' ? '<p class="pte-z">' + esc(x.name) + '</p>' : frmSeg(K, x.k, 'data-ptek'))
      + (x.k !== 'i' ? '' : '<div class="field pte-pp"><label>چه کسانی بررسی می‌کنند</label><div class="pte-ps">' + P.map((n, i) => { const on = dn.has(nameKey(n)); return '<span class="pte-pn"><i class="av">' + ckpAv(n) + '</i><b>' + esc(n) + '</b><button type="button" class="ck' + (on ? ' on' : '') + '" data-ptedn="' + i + '" aria-pressed="' + on + '">' + icon('check') + 'تأیید کرد</button><button type="button" class="xx" data-pterm="' + i + '" aria-label="برداشتن ' + esc(n) + '">' + icon('x') + '</button></span>'; }).join('')
        + '<input type="text" data-ptewho ' + ptePl + ' autocomplete="off" placeholder="' + (P.length ? 'افزودن یک نفر دیگر' : 'نام بررسی‌کننده') + '"></div></div>')
      + '<div class="pte-g">' + pteDate('from', x.k === 'y' ? 'تاریخ پرداخت' : 'از تاریخ', x.from)
      + (rv ? '<div class="field"><label>نتیجه</label>' + frmSeg([['ok', 'تأیید شد', 'ok'], ['rej', 'برگشت خورد', 'bad'], ['', last ? 'در جریان' : 'بی‌نتیجه']], x.res, 'data-pteres') + '</div>' + (x.res ? pteDate('to', x.res === 'ok' ? 'تاریخ تأیید' : 'تاریخ برگشت', x.to) : '') : '')
      + (x.res === 'rej' ? pteText('fix', 'چه کسی اصلاح می‌کند', (x.rj || {}).fix, ptePl) + pteText('why', 'علت برگشت', (x.rj || {}).why) : '')
      + (x.k === 'i' ? pteText('step', 'نام این دور', x.step, 'placeholder="مثل مدیر پروژه (اختیاری)"') : '') + pteText('by', 'ثبت‌کننده', x.res ? x.okBy || x.by : x.by, ptePl) + (x.k === 'i' ? pteText('note', 'یادداشت', x.note, 'placeholder="اختیاری"') : '') + '</div>';
  }
  /* what: 'c' فقط نمودار و وضعیت (وقتی کاربر در یک خانه می‌نویسد)؛ بی‌مقدار یعنی همه */
  function ptePaint(what){
    const w = document.querySelector('#pathEditModal .pte'); if(!w || !pte) return; const q = c => w.querySelector(c), E = pathErrors(pte.S, normDate(todayShamsi())), sc = q('.pte-w'), at = sc ? sc.scrollLeft : null, ord = E.some(e => e.f === 'ord');
    q('.pte-t').innerHTML = '<span>وضعیت سند پس از ذخیره: <b>' + esc(pathStatus(pte.S)) + '</b></span>' + (ord ? '<button type="button" class="pte-b" data-pte="sort">مرتب کردن به ترتیب تاریخ</button>' : '') + '<button type="button" class="pte-b" data-pte="undo"' + (pte.undo.length ? '' : ' disabled') + '>' + icon('arrow-counter-clockwise') + 'برگرداندن آخرین تغییر</button>';
    q('.pte-c').innerHTML = pteFlow(); const c = q('.pte-w'), s = c.querySelector('li.sel');
    if(at != null) c.scrollLeft = at; if(s){ const a = s.getBoundingClientRect(), b = c.getBoundingClientRect(); if(a.left < b.left || a.right > b.right || at == null) c.scrollLeft += (a.left + a.right - b.left - b.right) / 2; }
    if(what !== 'c') q('.pte-p').innerHTML = ptePanel();
    const e = E.find(e => e.j === pte.sel) || (pte.tried && E[0]); q('.pte-e').textContent = e ? (e.j === pte.sel ? '' : 'مرحلهٔ ' + toFa(e.j + 1) + ': ') + e.t : '';
    q('[data-pte="save"]').disabled = !pteDirty();
  }
  function pteAdd(at){
    pteStep(); const S = pte.S, p = S[at - 1], n = S[at], t = todayShamsi(), me = activeUserName();
    if(p && !n && 'ipc'.includes(p.k) && !p.res){ p.res = 'ok'; p.to = p.to || normDate(t); p.okBy = me; }
    const k = !p ? 'i' : p.res === 'rej' ? p.k : n ? 'i' : p.k === 'i' ? 'c' : p.k === 'p' ? 'c' : p.k === 'c' && pte.kind === 'statement' ? 'y' : 'i', from = (p && (p.to || p.from)) || (n && n.from) || pte.m.sent || normDate(t);
    S.splice(at, 0, {k, from, to: n && n.from || '', res: n ? 'ok' : '', who: [], done: [], step: '', lvl: 0, note: '', by: me, okBy: n ? me : ''}); pte.sel = at; ptePaint();
  }
  function pteDel(j){ pteStep(); pte.S.splice(j, 1); pte.sel = Math.min(j, pte.S.length - 1); ptePaint(); }
  /* نام نوشته‌شده ← نام کامل همان عضو */
  const pteName = v => { v = String(v || '').trim(); if(!v) return ''; const L = ckT(() => allPeopleNames(), []), k = nameKey(v); return L.find(n => nameKey(n) === k) || (k.length > 2 && L.filter(n => nameKey(n).includes(k)).length === 1 ? L.find(n => nameKey(n).includes(k)) : v); };
  function pteWire(w){
    w.addEventListener('click', e => {
      const g = a => e.target.closest('[' + a + ']'), x = pte && pte.S[pte.sel]; let b; if(!pte) return;
      if((b = g('data-ptedel'))) pteDel(+b.dataset.ptedel);
      else if((b = g('data-pteadd'))) pteAdd(+b.dataset.pteadd);
      else if((b = g('data-ptesel'))){ pte.sel = +b.dataset.ptesel; ptePaint(); }
      else if((b = g('data-ptek'))){ if(b.dataset.ptek === x.k) return; pteStep(); x.k = b.dataset.ptek; ['_a', '_z', '_f', '_ev', 'rj', 'rs', 'up'].forEach(k => delete x[k]); if(x.k !== 'i'){ x.who = []; x.done = []; x.step = ''; x.note = ''; } if(!'ipc'.includes(x.k)){ x.res = ''; x.to = ''; } ptePaint(); }
      else if((b = g('data-pteres'))){ pteStep(); const n = pte.S[pte.sel + 1]; x.res = b.dataset.pteres; if(!x.res) x.to = ''; else{ x.to = x.to || (n && n.from) || normDate(todayShamsi()); x.okBy = x.okBy || activeUserName(); if(x.res === 'ok' && x.k === 'i' && !x.done.length) x.done = x.who.slice(); if(x.res === 'rej') x.rj = x.rj || {}; } ptePaint(); }
      else if((b = g('data-ptedn'))){ pteStep(); const n = x.who[+b.dataset.ptedn], on = x.done.some(d => nameKey(d) === nameKey(n)); x.done = on ? x.done.filter(d => nameKey(d) !== nameKey(n)) : x.done.concat([n]); ptePaint(); }
      else if((b = g('data-pterm'))){ pteStep(); const n = x.who.splice(+b.dataset.pterm, 1)[0]; x.done = x.done.filter(d => nameKey(d) !== nameKey(n)); ptePaint(); }
      else if((b = g('data-pte'))){ const a = b.dataset.pte;
        if(a === 'undo' && pte.undo.length){ Object.assign(pte, JSON.parse(pte.undo.pop())); pte.sel = Math.min(pte.sel, pte.S.length - 1); ptePaint(); }
        else if(a === 'sort'){ pteStep(); const c = pte.S[pte.sel]; pte.S = pathSort(pte.S); pte.sel = pte.S.indexOf(c); ptePaint(); }
        else if(a === 'x') pteClose(); else if(a === 'save') pteSave(b); } });
    /* کلیک روی یک خانهٔ دیگر اول change خانهٔ قبلی را می‌فرستد؛ پس فقط نمودار از نو کشیده می‌شود و خانه‌ها سر جایشان‌اند */
    w.addEventListener('change', e => { const t = e.target, x = pte && pte.S[pte.sel]; if(!pte) return;
      if(t.matches('[data-pted]')){ const f = t.dataset.pted, v = t.value.trim(), d = v ? normDate(toEn(v)) : ''; if(v && !d){ needField(t, 'تاریخ را مثل ۱۴۰۵/۰۷/۰۱ بنویسید'); return; } const o = f === 'sent' || f === 'due' ? pte.m : x; if((o[f] || '') === d) return; pteStep(); o[f] = d; ptePaint('c'); }
      else if(t.matches('[data-ptewho]')){ const n = pteName(t.value); if(!n) return; if(x.who.some(y => nameKey(y) === nameKey(n))){ t.value = ''; return; } pteStep(); x.who.push(n); if(x.res === 'ok') x.done.push(n); ptePaint(); const i = document.querySelector('#pathEditModal [data-ptewho]'); if(i){ i.__noPop = true; i.focus({preventScroll: true}); } }
      else if(t.matches('[data-ptet]')){ const f = t.dataset.ptet, v = /^(own|fix|by)$/.test(f) ? pteName(t.value) : t.value.trim(); pteStep(); if(f === 'own') pte.m.own = v; else if(f === 'why' || f === 'fix') x.rj = Object.assign({}, x.rj, {[f]: v}); else if(f === 'by' && x.res) x.okBy = v; else x[f] = v; ptePaint('c'); } });
    w.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.matches('input')){ e.preventDefault(); e.target.dispatchEvent(new Event('change', {bubbles: true})); } });
  }

  /* ---- ذخیره ---- */
  function pteValues(){
    const {kind, row, S, L, m} = pte, o = pathLog(S, L, activeUserName()), b = JSON.parse(pte.base), V = Object.assign({}, o.dates, {rvStageLog: o.log, 'وضعیت رسیدگی': o.status});
    const paidNow = S.length && S[S.length - 1].k === 'y', pd = paidNow ? S[S.length - 1].from : '', side = ckT(() => stageSideValues(kind, row, o.status), {}); Object.assign(V, side);
    /* سندی که از پیش پرداخت شده: مبلغ و وضعیت پرداختش دست نمی‌خورد، فقط اگر تاریخش عوض شده */
    if(kind === 'statement' && pte.paid && paidNow){ ['وضعیت پرداخت', 'مبلغ پرداختی', 'تاریخ پرداخت'].forEach(k => delete V[k]); if(pd !== (b.S[b.S.length - 1] || {}).from) V['تاریخ پرداخت'] = pd; }
    else if(kind === 'statement' && paidNow){ V['وضعیت پرداخت'] = RV_PAID; V['تاریخ پرداخت'] = pd; }
    delete V.rvDone; if(pte.had || S.some(x => x.k === 'i')){ V.rvWho = o.who.join('|'); V.rvDone = (o.cur ? o.done : o.status === 'رد داخلی' ? [] : o.who).filter(d => o.who.some(n => nameKey(n) === nameKey(d))).join('|'); }
    if(m.sent !== b.m.sent) V['تاریخ ارسال'] = m.sent; if(m.due !== b.m.due) V['موعد اتمام'] = m.due; if(nameKey(m.own) !== nameKey(b.m.own)) V['مسئول'] = m.own;
    return {V, cur: o.cur};
  }
  async function pteSave(btn){
    const E = pathErrors(pte.S, normDate(todayShamsi())); pte.tried = true;
    if(E.length){ pte.sel = E[0].j; ptePaint(); const f = document.querySelector('#pathEditModal [data-ptefl="' + (E[0].f === 'ord' ? 'from' : E[0].f) + '"] input'); if(f) needField(f, E[0].t); return; }
    const {kind, id} = pte, now = rowMap.get(id, kind) || pte.row;
    if(JSON.stringify(stageLogOf(now)) !== pte.raw && !(await askConfirm('سند همین حالا عوض شد', 'تا این پنجره باز بود، کس دیگری مسیر این سند را تغییر داده است. مسیر شما جای آن بنشیند؟', 'ذخیرهٔ مسیر من'))) return;
    const {V, cur} = pteValues(); btn.disabled = true; const t = btn.textContent; btn.textContent = 'در حال ذخیره…';
    /* __rj: پنجرهٔ علت برگشت پرسیده نمی‌شود (علت همین‌جا نوشته شده)؛ __path: دور بررسی دوباره بسته نمی‌شود و برای اصلاح گذشته اعلان نمی‌رود */
    const ok = await sendAction({action: 'update', target: kind, id, values: V, __rj: {path: 1}, __path: cur ? 'now' : 'old'});
    if(!ok){ btn.disabled = false; btn.textContent = t; const er = document.querySelector('#pathEditModal .pte-e'); if(er) er.textContent = lastServerError || 'ذخیره نشد؛ دوباره تلاش کنید.'; lastServerError = ''; return; }
    const m = document.getElementById('pathEditModal'); if(m) m.remove(); pte = null; clearNetCache(); ckT(() => window.__admMarkEdited(kind, id));
    shrToast('مسیر گردش اصلاح شد', {sub: 'وضعیت: ' + V['وضعیت رسیدگی']}); setTimeout(() => { ckT(() => loadAdmin()); ckT(() => loadTasks()); }, 400);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-pathedit]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    if(!can('adm.path')){ showDialog('warn', 'اجازه ندارید', 'اصلاح مسیر گردش اجازهٔ «ویرایش مسیر گردش اسناد» می‌خواهد.'); return; }
    openPathEditor(b.dataset.pkind, b.dataset.pathedit);
  }, true);
