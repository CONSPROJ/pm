  /* ====== ایرادها و موانع ======
     یک فهرست از هر چه باز مانده؛ خود رکوردها جای خودشان‌اند و با زدن هر ردیف همان‌جا باز می‌شوند (این صفحه چیزی ذخیره نمی‌کند).
     ISS_SRC: هر نوع با اجازهٔ دیدن، بارگذاری، ردیف‌های باز، باز کردن و راه ثبت تازه. نوع تازه = یک سطر این‌جا. */
  const issOk = f => { try{ return !!f(); }catch(e){ return false; } };
  const issPin = t => (fxC.get(FX_PIN) || []).filter(p => fxqT(p) === t && fxqSt(p) !== 'ok').map(p => ({id: p.id, t: p.o.n || p.o.ds || FXQ_T[t].tt, ctr: p.o.who || '', fl: p.o.f ? floorLabel(p.o.f) : '', s: p.o.u ? spUnitLb(p.o.u) : p.o.cat || '', date: p.o.d, due: p.o.due, st: fxqSt(p), hot: p.o.pr === 'h', p}));
  const ISS_SRC = [
    {k: 'tb', t: 'مانع', how: 'چیزی که جلوی یک فعالیت را گرفته', ok: () => can('tab.tasks'), load: f => loadTaskBlockers(f),
      rows: () => Array.from(tbCache.items.values()).flat().filter(b => b.open && taskById(b.task) && !taskOfMgr(pick(taskById(b.task), T.m1) || 'بدون مسئول')).map(b => { const r = taskById(b.task), d = taskDue(r); return {id: b.id, no: b.kind || 'مانع', t: b.text, ctr: b.ctr, fl: /^-?\d+$/.test(taskFloorRaw(r)) ? floorLabel(taskFloorRaw(r)) : taskFloorRaw(r), s: pick(r, T.title), date: faDateOf(b.date), due: '', st: 'open', hot: !!d && d < new Date(), b}; }),
      go: x => { if(!(window.deckOpenAt && window.deckOpenAt('task', x.b.task))) gotoAdminItem('task', x.b.task); }, add: () => { switchTab('tasks'); wsSet('tasks'); shrToast('فعالیت را باز کنید و «مانع» را بزنید'); }},
    {k: 'snag', t: 'ایراد تحویل', how: 'ایراد یک واحد، پیش یا پس از تحویل به مالک', ok: () => window.spVisible && window.spVisible(), load: f => fxList(FX_SNAG, f),
      rows: () => (fxC.get(FX_SNAG) || []).filter(x => x.o.st !== 'ok').map(x => ({id: x.id, no: x.o.cat, t: x.o.t, ctr: x.o.ctr, fl: spUnitLb(x.o.u), s: x.o.af ? 'پس از تحویل' : '', date: x.o.d, due: x.o.due || '', st: x.o.st === 'fixed' ? 'fixed' : 'open', hot: !!x.o.hot, u: x.o.u})),
      go: x => fxSnagOpen(x.u), add: () => { switchTab('tasks'); wsSet('sp'); shrToast('واحد را انتخاب کنید و «ایرادها» را بزنید'); }},
    {k: 'pin', t: 'ایراد روی نقشه', how: 'ایراد کار با جای دقیق روی پلان طبقه', ok: () => wsCan('pln'), load: f => fxList(FX_PIN, f), rows: () => issPin('snag'), go: x => fxPinGo(x.p), add: () => fxPinsOpen('')},
    {k: 'ncr', t: 'NCR', how: 'کاری که با نقشه یا مشخصات نمی‌خواند', ok: () => wsCan('qc'), load: f => qcLoad(f),
      rows: () => qc.ncrs.filter(n => n.st !== 'بسته').map(n => ({id: n.id, no: n.no, t: String(n.desc || '').split('\n')[0], ctr: n.ctr, fl: n.fl, s: n.sev, date: n.date, due: n.due, st: n.st === 'اقدام اصلاحی' ? 'fixed' : 'open', hot: n.sev === 'بحرانی'})),
      go: x => window.qcGo(x.no), add: () => { switchTab('tasks'); wsSet('qc'); window.qcSetTab('ncr'); if(qcCanInsp()) qc.draft = {kind: 'ncr', sev: 'عمده'}; qcRender(); }},
    {k: 'hse', t: 'ایمنی', how: 'شرایط یا رفتار ناایمن و اقدام اصلاحی آن', ok: () => wsCan('hse') || wsCan('pln'), load: f => Promise.all([wsCan('hse') ? hseLoad(f) : null, fxList(FX_PIN, f)]),
      rows: () => (wsCan('hse') ? hseState.list.filter(hseActOpen).map(r => ({id: r.id, no: r.code, t: r.action, ctr: r.ctr, fl: r.zone, s: hseTypeT(r.type), date: r.date, due: r.aDue, st: 'open', hot: r.sev === 'high', code: r.code})) : []).concat(wsCan('pln') ? issPin('hse') : []),
      go: x => { if(x.p) return fxPinGo(x.p); switchTab('tasks'); wsSet('hse'); window.hseSetTab('list'); hseState.f = 'open'; hseState.q = x.code; return hseRender(); }, add: () => { switchTab('tasks'); wsSet('hse'); window.hseSetTab('new'); return hseRender(); }}
  ];
  const ISS_I = {tb: '<circle cx="12" cy="12" r="9"/><path d="M5.7 5.7l12.6 12.6"/>', snag: '<path d="M3 11l9-7 9 7v9H3z"/><path d="M12 11v4M12 17.5h.01"/>', pin: '<path d="M12 21c4-4.5 7-8 7-11.5a7 7 0 10-14 0C5 13 8 16.5 12 21z"/><circle cx="12" cy="9.5" r="2.3"/>', ncr: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9.5 12l5 5M14.5 12l-5 5"/>', hse: '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M12 8.5v4M12 15.5h.01"/>'};
  /* صفحه: دفتر REGS.iss. فقط می‌خواند؛ شناسهٔ ردیف «نوع:شناسه» و خود مورد در iss.M است */
  const iss = {t: 0, bad: 0, M: new Map()};
  const issSrc = () => ISS_SRC.filter(s => issOk(s.ok));
  const issRows = () => issSort(issSrc().flatMap(s => { try{ return s.rows().map(x => Object.assign(x, {k: s.k})); }catch(e){ return []; } }), daysSince);
  window.issVisible = () => issSrc().length > 0;
  const issLoad = async force => { let bad = 0; await Promise.all(issSrc().concat(regCan('reg.dly') ? [{load: f => fxList(REGS.dly.kind, f)}] : []).map(s => Promise.resolve().then(() => s.load(force)).catch(() => { bad = 1; }))); iss.bad = bad; iss.t = Date.now(); };
  const issHint = () => { if(!iss.t) return null; const S = issStats(issRows(), daysSince); return S.n ? {t: toFa(S.n) + ' مورد باز' + (S.late ? '، ' + toFa(S.late) + ' دیرکرد' : ''), n: S.late || S.n} : {t: 'مورد بازی نیست', ok: true}; };
  /* نام یک پیمانکار با چند املا یکی می‌شود تا در نمودار و فیلتر دو نفر نشود */
  function issRegRows(){ const C = [], ctr = n => { if(!n) return ''; let c = C.find(y => y[0] === n); if(!c){ const h = C.find(y => ctrSame(y[1], n)); c = [n, h ? h[1] : n]; C.push(c); } return c[1]; }; iss.M.clear();
    const D = new Map((fxC.get(REGS.dly.kind) || []).filter(x => x.o.src).map(x => [x.o.src, x.o.no || '']));
    return issRows().map(x => { const id = x.k + ':' + x.id, ag = x.date ? daysSince(x.date) : null; iss.M.set(id, x); return {id, o: {item: x.t || '—', no: x.no || '', st: x.k, ctr: ctr(x.ctr), pl: x.fl || '', s: x.s || '', date: normDate(x.date || '') || '', due: x.due || '', ag: ag > 0 ? ag : 0, hot: x.hot ? 1 : 0, fx: x.st === 'fixed' ? 1 : 0, dly: x.b ? D.get('tb:' + x.id) || '' : ''}}; }); }
  const issSt = o => o.fx ? ['off', 'منتظر تأیید'] : o.hot || rgLate(o.due) > 0 ? ['bad', 'فوری'] : ['warn', 'باز'];
  /* مانعی که کار را عقب انداخته، یک بار «تأخیر» می‌شود */
  const issQa = E => E.o.st === 'tb' && !E.o.dly && regCan('reg.dly') && !window.modIsOff('dly') ? ['<button type="button" class="mini" data-issdly="' + esc(E.x.id) + '">ثبت تأخیر</button>'] : [];
  function issViz(L){ const A = L.filter(o => !o.fx), G = rgBy(A, o => o.ctr).map(([k, v]) => ({t: k, n: v.length, v: toFa(v.length), f: 'ctr:' + k})).sort((a, b) => b.n - a.n).slice(0, 5), O = A.reduce((m, o) => Math.max(m, o.ag), 0);
    const K = ISS_SRC.map(y => ({t: y.t, n: L.filter(o => o.st === y.k).length, f: 'st:' + y.k})).filter(y => y.n).map(y => Object.assign(y, {v: toFa(y.n)}));
    return {t: 'از چه نوع و دست کیست؟', s: toFa(A.length) + ' مورد باز' + (O > 30 ? '؛ قدیمی‌ترین ' + faDur(O) : ''), h: '<div class="iss-2"><div><h6 class="rv-h6">نوع</h6>' + rgBars(K) + '</div>' + (G.length ? '<div><h6 class="rv-h6">پیمانکار</h6>' + rgBars(G) + '</div>' : '') + '</div>'}; }
  async function issOpen(k){ await regOpen('iss'); if(k){ RG.st = k; regPaint(); } }
  window.issOpen = issOpen;
  const issTools = () => '<button type="button" class="mini go" data-issadd="1">+ ثبت مورد</button>';
  /* هر نوع در جای خودش ثبت می‌شود؛ اول پرسیده می‌شود چه چیزی */
  function issAdd(){ const m = fxModal('issN', 'چه چیزی را ثبت می‌کنید؟', '', '<div class="iss-new">' + issSrc().map(s => '<button type="button" data-issnew="' + s.k + '"><span class="rv-tl ic">' + AC_SVG(ISS_I[s.k]) + '</span><span><b>' + s.t + '</b><small>' + s.how + '</small></span></button>').join('') + '</div>'); m.classList.add('ask-bg');
    m.addEventListener('click', e => { const b = e.target.closest('[data-issnew]'); if(!b) return; m.remove(); const r = document.getElementById('regM'); if(r) r.remove(); issTry(() => ISS_SRC.find(s => s.k === b.dataset.issnew).add()); }); }
  const issTry = async f => { try{ await f(); }catch(er){ showDialog('err', 'باز نشد', friendlyErr(er)); } };
  function issClick(t){ if(t.closest('[data-issadd]')){ issAdd(); return true; } const b = t.closest('[data-issdly], [data-rgop]'); if(!b) return false; const x = iss.M.get(b.dataset.issdly || b.dataset.rgop); if(!x) return true; document.getElementById('regM').remove();
    issTry(async () => { if(!b.dataset.issdly){ await ISS_SRC.find(s => s.k === x.k).go(x); return; }
      /* علت، پیمانکار و روزها آماده؛ src نمی‌گذارد یک مانع دو بار تأخیر شود */
      switchTab('tasks'); wsSet('dly'); await regOpen('dly'); const fl = regFloors().find(([a, l]) => a === x.fl || l === x.fl); RG.draft = {date: x.date || todayShamsi(), item: x.t, cause: issDelayCause(x.no), ctr: x.ctr || '', fl: fl ? fl[0] : '', days: String(Math.max(1, daysSince(x.date) || 1)), note: 'از مانع فعالیت: ' + (x.s || ''), src: 'tb:' + x.id}; regPaint(); }); return true; }
