  /* ====== ایرادها و موانع ======
     یک فهرست از هر چه باز مانده؛ خود رکوردها جای خودشان‌اند و با زدن هر ردیف همان‌جا باز می‌شوند (این صفحه چیزی ذخیره نمی‌کند).
     ISS_SRC: هر نوع با اجازهٔ دیدن، بارگذاری، ردیف‌های باز، باز کردن و راه ثبت تازه. نوع تازه = یک سطر این‌جا. */
  const issOk = f => { try{ return !!f(); }catch(e){ return false; } };
  const issPin = t => (fxC.get(FX_PIN) || []).filter(p => fxqT(p) === t && fxqSt(p) !== 'ok').map(p => ({id: p.id, t: p.o.n || p.o.ds || FXQ_T[t].tt, ctr: p.o.who || '', fl: p.o.f ? floorLabel(p.o.f) : '', s: p.o.u ? spUnitLb(p.o.u) : p.o.cat || '', date: p.o.d, due: p.o.due, st: fxqSt(p), hot: p.o.pr === 'h', p}));
  const ISS_SRC = [
    {k: 'tb', t: 'مانع', c: 'warn', how: 'چیزی که جلوی یک فعالیت را گرفته', ok: () => can('tab.tasks'), load: f => loadTaskBlockers(f),
      rows: () => Array.from(tbCache.items.values()).flat().filter(b => b.open && taskById(b.task) && !taskOfMgr(pick(taskById(b.task), T.m1) || 'بدون مسئول')).map(b => { const r = taskById(b.task), d = taskDue(r); return {id: b.id, no: b.kind || 'مانع', t: b.text, ctr: b.ctr, fl: /^-?\d+$/.test(taskFloorRaw(r)) ? floorLabel(taskFloorRaw(r)) : taskFloorRaw(r), s: pick(r, T.title), date: faDateOf(b.date), due: '', st: 'open', hot: !!d && d < new Date(), b}; }),
      go: x => { if(!(window.deckOpenAt && window.deckOpenAt('task', x.b.task))) gotoAdminItem('task', x.b.task); }, add: () => { switchTab('tasks'); wsSet('tasks'); shrToast('فعالیت را باز کنید و «مانع» را بزنید'); }},
    {k: 'snag', t: 'ایراد تحویل', c: 'bad', how: 'ایراد یک واحد، پیش یا پس از تحویل به مالک', ok: () => window.spVisible && window.spVisible(), load: f => fxList(FX_SNAG, f),
      rows: () => (fxC.get(FX_SNAG) || []).filter(x => x.o.st !== 'ok').map(x => ({id: x.id, no: x.o.cat, t: x.o.t, ctr: x.o.ctr, fl: spUnitLb(x.o.u), s: x.o.af ? 'پس از تحویل' : '', date: x.o.d, due: x.o.due || '', st: x.o.st === 'fixed' ? 'fixed' : 'open', hot: !!x.o.hot, u: x.o.u})),
      go: x => fxSnagOpen(x.u), add: () => { switchTab('tasks'); wsSet('sp'); shrToast('واحد را انتخاب کنید و «ایرادها» را بزنید'); }},
    {k: 'pin', t: 'ایراد روی نقشه', c: 'bad', how: 'ایراد کار با جای دقیق روی پلان طبقه', ok: () => wsCan('pln'), load: f => fxList(FX_PIN, f), rows: () => issPin('snag'), go: x => fxPinGo(x.p), add: () => fxPinsOpen('')},
    {k: 'ncr', t: 'NCR', c: 'bad', how: 'کاری که با نقشه یا مشخصات نمی‌خواند', ok: () => wsCan('qc'), load: f => qcLoad(f),
      rows: () => qc.ncrs.filter(n => n.st !== 'بسته').map(n => ({id: n.id, no: n.no, t: String(n.desc || '').split('\n')[0], ctr: n.ctr, fl: n.fl, s: n.sev, date: n.date, due: n.due, st: n.st === 'اقدام اصلاحی' ? 'fixed' : 'open', hot: n.sev === 'بحرانی'})),
      go: x => window.qcGo(x.no), add: () => { switchTab('tasks'); wsSet('qc'); window.qcSetTab('ncr'); if(qcCanInsp()) qc.draft = {kind: 'ncr', sev: 'عمده'}; qcRender(); }},
    {k: 'hse', t: 'ایمنی', c: 'warn', how: 'شرایط یا رفتار ناایمن و اقدام اصلاحی آن', ok: () => wsCan('hse') || wsCan('pln'), load: f => Promise.all([wsCan('hse') ? hseLoad(f) : null, fxList(FX_PIN, f)]),
      rows: () => (wsCan('hse') ? hseState.list.filter(hseActOpen).map(r => ({id: r.id, no: r.code, t: r.action, ctr: r.ctr, fl: r.zone, s: hseTypeT(r.type), date: r.date, due: r.aDue, st: 'open', hot: r.sev === 'high', code: r.code})) : []).concat(wsCan('pln') ? issPin('hse') : []),
      go: x => { if(x.p) return fxPinGo(x.p); switchTab('tasks'); wsSet('hse'); window.hseSetTab('list'); hseState.f = 'open'; hseState.q = x.code; return hseRender(); }, add: () => { switchTab('tasks'); wsSet('hse'); window.hseSetTab('new'); return hseRender(); }}
  ];
  const iss = {k: '', ctr: '', late: 0, q: '', add: 0, L: []};
  const issSrc = () => ISS_SRC.filter(s => issOk(s.ok));
  const issRows = () => issSort(issSrc().flatMap(s => { try{ return s.rows().map(x => Object.assign(x, {k: s.k})); }catch(e){ return []; } }), daysSince);
  window.issVisible = () => issSrc().length > 0;
  const issLoad = async force => { await Promise.all(issSrc().concat(regCan('reg.dly') ? [{load: f => fxList(REGS.dly.kind, f)}] : []).map(s => Promise.resolve(s.load(force)).catch(() => null))); iss.t = Date.now(); };
  const issHint = () => { if(!iss.t) return null; const S = issStats(issRows(), daysSince); return S.n ? {t: toFa(S.n) + ' مورد باز' + (S.late ? '، ' + toFa(S.late) + ' دیرکرد' : ''), n: S.late || S.n} : {t: 'مورد بازی نیست', ok: true}; };
  async function issOpen(k){
    Object.assign(iss, {k: k || '', ctr: '', late: 0, q: '', add: 0});
    const m = fxModal('issM', 'ایرادها و موانع', 'مانع، ایراد تحویل، ایراد روی نقشه، NCR و ایمنی؛ هر چه باز است در یک فهرست', '<div class="fx-wait">در حال دریافت…</div>', true);
    m.addEventListener('click', issClick); m.addEventListener('change', e => { if(e.target.matches('[data-issctr]')){ iss.ctr = e.target.value; issPaint(); } });
    m.addEventListener('input', e => { if(e.target.matches('[data-issq]')){ iss.q = e.target.value.trim(); issPaint(); } });
    await issLoad(true); issPaint();
  }
  window.issOpen = issOpen;
  function issPaint(){
    const m = document.getElementById('issM'); if(!m) return; const SR = issSrc(), all = issRows(), S = issStats(all, daysSince), q = arcNorm(iss.q);
    const L = iss.L = all.filter(x => (!iss.k || x.k === iss.k) && (!iss.ctr || ctrSame(x.ctr, iss.ctr)) && (!iss.late || issLate(x, daysSince)) && (!q || arcNorm([x.no, x.t, x.ctr, x.fl, x.s].join(' ')).indexOf(q) !== -1));
    const C = Array.from(new Set(all.map(x => x.ctr).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'fa')), chip = (at, on, t, n, c) => '<button type="button" class="' + (on ? 'on ' : '') + (c || '') + '" ' + at + '>' + t + ' <em>' + toFa(n) + '</em></button>';
    const dly = new Map((fxC.get(REGS.dly.kind) || []).filter(x => x.o.src).map(x => [x.o.src, x.o.no || ''])), dOk = regCan('reg.dly') && !window.modIsOff('dly');
    uiView(m.querySelector('.fx-bd'), '<div class="rg-tools"><label class="la-q">' + CTX_I.search + '<input type="search" data-issq placeholder="جست‌وجو در شرح، پیمانکار، محل…" value="' + esc(iss.q) + '"></label>'
      + (C.length > 1 ? '<select data-issctr aria-label="پیمانکار"><option value="">همهٔ پیمانکاران</option>' + C.map(c => '<option' + (c === iss.ctr ? ' selected' : '') + '>' + esc(c) + '</option>').join('') + '</select>' : '')
      + '<button type="button" class="mini go" data-issadd aria-expanded="' + !!iss.add + '">+ ثبت مورد</button></div>'
      + (iss.add ? '<div class="iss-new">' + SR.map(s => '<button type="button" data-issnew="' + s.k + '"><b>' + s.t + '</b><small>' + s.how + '</small></button>').join('') + '</div>' : '')
      + '<div class="rg-chips">' + chip('data-issk=""', !iss.k && !iss.late, 'همه', S.n) + SR.map(s => chip('data-issk="' + s.k + '"', iss.k === s.k, s.t, S.by[s.k] || 0, s.c)).join('') + (S.late ? chip('data-isslate="1"', iss.late, 'دیرکرد', S.late, 'bad') : '') + '</div>'
      + (L.length ? '<div class="rg-list">' + L.slice(0, 200).map((x, i) => { const s = ISS_SRC.find(y => y.k === x.k), lt = issLate(x, daysSince), ag = x.date ? daysSince(x.date) : null, d = x.b && dly.get('tb:' + x.id);
          return '<div class="rg-it iss-r"><button type="button" class="rg-row" data-issgo="' + i + '"><span class="iss-k ' + s.c + '">' + s.t + '</span><span class="rg-tx"><b>' + esc(x.t || '—') + '</b><small>' + [x.no, x.s, x.fl, x.ctr, x.due ? 'مهلت ' + x.due : ag > 0 ? faDur(ag) + ' باز' : ''].filter(Boolean).map(v => '<bdi>' + esc(toFa(v)) + '</bdi>').join(' · ') + '</small>' + (lt ? '<em class="rg-w">' + faDur(lt) + ' از مهلت گذشته</em>' : '') + '</span>'
            + '<span class="rg-st ' + (x.st === 'fixed' ? 'warn' : lt || x.hot ? 'bad' : 'off') + '">' + (x.st === 'fixed' ? 'منتظر تأیید' : x.hot ? 'فوری' : 'باز') + '</span></button>'
            + (x.b && (d || dOk) ? (d ? '<span class="iss-d">تأخیر ' + esc(d) + '</span>' : '<button type="button" class="mini iss-d" data-issdly="' + i + '">ثبت تأخیر</button>') : '') + '</div>'; }).join('') + '</div>' + (L.length > 200 ? '<div class="fx-e">' + toFa(L.length - 200) + ' مورد دیگر؛ فیلتر را تنگ‌تر کنید.</div>' : '')
        : '<div class="fx-e">' + (all.length ? 'با این فیلتر موردی نیست.' : 'مورد بازی نیست.') + '</div>'));
  }
  async function issClick(e){
    const t = e.target, f = a => t.closest('[data-' + a + ']');
    if(f('issadd')){ iss.add = iss.add ? 0 : 1; issPaint(); return; }
    const k = f('issk'); if(k){ iss.k = k.dataset.issk; iss.late = 0; issPaint(); return; }
    if(f('isslate')){ iss.late = iss.late ? 0 : 1; issPaint(); return; }
    const nw = f('issnew'), dl = f('issdly'), go = f('issgo'); if(!nw && !dl && !go) return;
    const x = iss.L[+(dl ? dl.dataset.issdly : go ? go.dataset.issgo : -1)]; if(!nw && !x) return;
    document.getElementById('issM').remove();
    try{
      if(nw) await ISS_SRC.find(s => s.k === nw.dataset.issnew).add();
      /* تأخیر از روی مانع: علت، پیمانکار و روزها آماده؛ src نمی‌گذارد یک مانع دو بار تأخیر شود */
      else if(dl){ switchTab('tasks'); wsSet('dly'); await regOpen('dly'); const fl = regFloors().find(([a, l]) => a === x.fl || l === x.fl); RG.draft = {date: x.date || todayShamsi(), item: x.t, cause: issDelayCause(x.no), ctr: x.ctr || '', fl: fl ? fl[0] : '', days: String(Math.max(1, daysSince(x.date) || 1)), note: 'از مانع فعالیت: ' + (x.s || ''), src: 'tb:' + x.id}; regPaint(); }
      else await ISS_SRC.find(s => s.k === x.k).go(x);
    }catch(er){ showDialog('err', 'باز نشد', friendlyErr(er)); }
  }
