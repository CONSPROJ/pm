  /* ====== ماشین‌آلات ======
     «ماشین‌آلات»: فهرست دستگاه‌ها (کد، نام، نوع، مالک، پلاک، نرخ ساعتی، دورهٔ سرویس)
     «کارکرد ماشین»: سوابق کارکرد (work)، خرابی (down) و سرویس/تعمیر (svc)
     از این‌ها: ساعت کارکرد، آمادگی به کار، هزینه و موعد سرویس هر دستگاه. */
  const MC_KIND = 'ماشین‌آلات', MCL_KIND = 'کارکرد ماشین';
  const MC_TYPES = ['تاورکرین','بالابر','لودر','بیل مکانیکی','بابکت','پمپ بتن','میکسر','جرثقیل','کمپرسی','دیزل ژنراتور','کمپرسور باد','ویبراتور','پیکور','سایر'];
  const MC_LT = {work:{t:'کارکرد', c:'ok'}, down:{t:'خرابی', c:'out'}, svc:{t:'سرویس و تعمیر', c:'adj'}};
  const MCL_KEYS = ['no','t','m','date','h','op','fl','act','cost','note','proj','fixed','tp','nx','hrs','ph'], MC_SVC = () => REGS.mnt.f.find(F => F.k === 'tp').opts();
  const mc = {t: 0, busy: null, items: [], logs: [], old: [], tab: 'list', q: '', draft: null, saving: false, open: ''};
  const mcCanM = () => { try{ return canAny('mc.manage'); }catch(e){ return false; } };
  const mcCanL = () => { try{ return mcCanM() || can('mc.log'); }catch(e){ return false; } };
  async function mcLoad(force){
    if(!force && mc.t && Date.now() - mc.t < 30000) return mc;
    if(mc.busy) return mc.busy;
    mc.busy = (async () => { try{ const [A] = await Promise.all([ndLoadKinds([MC_KIND, MCL_KIND]), fxList(REGS.mnt.kind, true).catch(() => [])]);
      mc.items = A.filter(o => o.__k === MC_KIND).map(o => Object.assign(o, {c: String(o.c || o.__t)}));
      mc.logs = A.filter(o => o.__k === MCL_KIND).map(o => Object.assign(o, {no: String(o.no || o.__t)})); mc.t = Date.now(); }catch(e){} mc.busy = null; return mc; })();
    return mc.busy;
  }
  /* یک سابقه برای هر دستگاه. ثبت تازه (از کارت دستگاه یا دفتر «تعمیرات») همیشه «کارکرد ماشین» است؛ ردیف‌های قدیمی دفتر
     «نگهداری ماشین‌آلات» سر جایشان می‌مانند و این‌جا کنار بقیه خوانده می‌شوند. هزینه در آن دفتر تومان است و در کارکرد ریال. */
  const mcFind = (n, code) => { const k = matKey(n), c = matKey(code), A = mc.items; return A.find(i => c && (matKey(i.c) === c || (i.plate && matKey(i.plate) === c))) || A.find(i => k === matKey(i.n + ' — ' + i.c)) || A.find(i => k && matKey(i.n) === k) || null; };
  const mcOld = () => (fxC.get(REGS.mnt.kind) || []).map(x => { const o = x.o, i = mcFind(o.item, o.code), dn = o.st === 'down' || o.st === 'wait';
    return {id: 'L:' + x.id, no: o.no || '', t: dn ? 'down' : 'svc', m: i ? i.c : '', mn: o.item, date: o.date, cost: moneyNum(o.cost) * 10, note: o.note || '', tp: o.tp || '', nx: o.nx || '', by: o.by || ''}; });
  const mcAll = () => mcOld().concat(mc.logs).sort((a, b) => dayKey(a.date) < dayKey(b.date) ? -1 : dayKey(a.date) > dayKey(b.date) ? 1 : 0);
  const mcMntRows = norm => (fxC.get(REGS.mnt.kind) || []).map(x => { const i = norm && mcFind(x.o.item, x.o.code); return i ? {id: x.id, o: Object.assign({}, x.o, {item: i.n, code: i.c})} : x; })
    .concat(mc.logs.filter(l => l.t !== 'work').map(l => { const i = mcItem(l.m) || {}, st = l.t === 'down' && !l.fixed ? 'down' : 'done';
      return {id: 'M:' + l.id, o: {item: i.n || l.m, code: l.m, tp: l.tp || (l.t === 'down' ? 'تعمیر' : MC_SVC()[0]), ctr: i.owner || '', date: l.date, nx: l.nx || '', hrs: l.hrs || '', cost: l.cost ? String(l.cost / 10) : '', note: l.note || '', ph: l.ph || '', no: l.no, by: l.by, at: l.at, st,
        log: [{st: l.t === 'down' ? 'down' : 'done', d: l.date, by: l.by}].concat(l.fixed ? [{st: 'done', d: l.fixed, by: ''}] : [])}}; }));
  /* وضعیت هر دستگاه از سوابق دفتر: آخرین سابقه، با نزدیک‌ترین سررسیدی که هنوز انجام نشده */
  const mntKey = o => { const i = mcFind(o.item, o.code); return i ? i.c : matKey(o.item) + '|' + matKey(o.code); };
  const mntLast = L => { const G = new Map(); L.forEach(o => { const k = mntKey(o); G.set(k, (G.get(k) || []).concat(o)); });
    return Array.from(G.values()).map(A => { const o = A.reduce((a, b) => dayKey(b.date) >= dayKey(a.date) ? b : a); return Object.assign({}, o, {nx: svcNext(A.map(x => ({t: 'svc', tp: x.tp, date: x.date, nx: x.nx}))).d}); }); };
  /* همین کار برای همین دستگاه بعداً دوباره انجام شده، پس سررسیدش گذشته نیست */
  const mntDone = o => { const k = mntKey(o); return mcMntRows().some(x => x.o !== o && x.o.tp === o.tp && dayKey(x.o.date) > dayKey(o.date) && mntKey(x.o) === k); };
  /* ذخیرهٔ فرم دفتر «تعمیرات»؛ دستگاهی که در فهرست نیست مثل قبل در خود دفتر می‌ماند (false) */
  async function mcMntPut(id, o, isNew){
    const old = /^M:/.test(id) ? mc.logs.find(l => 'M:' + l.id === id) : null, i = mcFind(o.item, o.code); if(!old && (!isNew || !i)) return false;
    const v = {tp: o.tp, date: o.date, nx: o.nx || '', hrs: o.hrs || '', cost: rialIn(o.cost) * 10, note: o.note || '', ph: o.ph || ''}; if(i) v.m = i.c;
    if(old){ const n = Object.assign({}, old, v); await whPatch(old.id, whPack(n, MCL_KEYS)); Object.assign(old, n); return id; }
    await mcLoad(true); const no = whNextNo('ML', mc.logs), nid = await ndPost(ndRow(MCL_KIND, no, whPack(Object.assign({no, t: 'svc', proj: whProj()}, v), MCL_KEYS))); await mcLoad(true); return 'M:' + nid;
  }
  /* خرابی رفع شد؛ ردیف قدیمی در دفتر خودش بسته می‌شود */
  async function mcFix(id){
    if(/^L:/.test(id)){ const x = (fxC.get(REGS.mnt.kind) || []).find(y => 'L:' + y.id === id); if(x) await fxPut(REGS.mnt.kind, x.id, Object.assign({}, x.o, {st: 'done', log: (x.o.log || []).concat([{st: 'done', d: todayShamsi(), by: fxMe()}])})); return; }
    const l = mc.logs.find(x => x.id === id); if(!l) return; const n = Object.assign({}, l, {fixed: todayShamsi()}); await whPatch(l.id, whPack(n, MCL_KEYS)); l.fixed = n.fixed;
  }
  const mcItem = c => mc.items.find(i => i.c === c) || null;
  function mcStat(i, mon){
    const L = mcAll().filter(l => l.m === i.c), inM = l => !mon || toEn(l.date || '').slice(0, 7) === mon;
    const work = L.filter(l => l.t === 'work' && inM(l)).reduce((a, l) => a + moneyNum(l.h), 0), down = L.filter(l => l.t === 'down' && inM(l)).reduce((a, l) => a + moneyNum(l.h), 0);
    const svcCost = L.filter(l => l.t === 'svc' && inM(l)).reduce((a, l) => a + moneyNum(l.cost), 0) + L.filter(l => l.t === 'down' && inM(l)).reduce((a, l) => a + moneyNum(l.cost), 0);
    const lastSvc = L.filter(l => l.t === 'svc' && (!l.tp || l.tp === MC_SVC()[0])).slice(-1)[0], nx = svcNext(L);   /* تعمیر و بازرسی شمارش سرویس ساعتی را صفر نمی‌کند */
    const sinceSvc = L.filter(l => l.t === 'work' && (!lastSvc || dayKey(l.date) >= dayKey(lastSvc.date))).reduce((a, l) => a + moneyNum(l.h), 0);
    const avail = work + down ? Math.round(100 * work / (work + down)) : null;
    const hd = i.svc > 0 ? sinceSvc >= i.svc ? 'late' : sinceSvc >= i.svc * .85 ? 'soon' : '' : '', due = hd === 'late' || nx.due === 'late' ? 'late' : hd || nx.due;
    const openDown = L.filter(l => l.t === 'down' && !l.fixed).length;
    return {work, down, avail, cost: work * moneyNum(i.rate) + svcCost, svcCost, sinceSvc, due, nx: nx.d, lastSvc, openDown, last: L.slice(-1)[0]};
  }
  const mcMon = () => toEn(todayShamsi()).slice(0, 7);
  function mcListHtml(){
    const q = arcNorm(mc.q), mon = mcMon();
    const L = mc.items.filter(i => !i.off && (!q || arcNorm([i.c, i.n, i.type, i.owner, i.plate].join(' ')).indexOf(q) !== -1));
    const S = mc.items.filter(i => !i.off).map(i => mcStat(i, mon));
    const tw = S.reduce((a, s) => a + s.work, 0), td = S.reduce((a, s) => a + s.down, 0);
    const k = whKpi;
    return '<div class="wh-kpis">' + k(toFa(mc.items.filter(i => !i.off).length), 'دستگاه فعال') + k(toFa(Math.round(tw)), 'ساعت کارکرد این ماه', '') + k(tw + td ? toFa(Math.round(100 * tw / (tw + td))) + '٪' : '—', 'آمادگی به کار', td ? toFa(Math.round(td)) + ' ساعت خرابی' : '', td ? 'warn' : '')
      + k(toFa(S.filter(s => s.due).length + S.filter(s => s.openDown).length), 'نیاز به توجه', 'سرویس یا خرابی باز', S.some(s => s.due === 'late' || s.openDown) ? 'bad' : '') + '</div>'
      + '<div class="wh-bar"><label class="arc-q">' + CTX_I.search + '<input type="search" data-mcq placeholder="نام، کد، نوع، پلاک…" value="' + esc(mc.q) + '"></label>' + (mcCanM() ? '<button type="button" class="wh-pb" data-mcnew="1">' + WH_I.plus + 'دستگاه تازه</button>' : '') + '</div>'
      + (mc.draft && mc.draft.kind === 'item' ? mcItemFormHtml() : '')
      + (L.length ? '<div class="mc-grid">' + L.map(i => { const s = mcStat(i, mon);
          return '<div class="mc-card' + (s.openDown ? ' down' : s.due === 'late' ? ' late' : '') + '"><div class="mc-h"><span class="mc-ic">' + HM_I.mc + '</span><span class="mc-t"><b>' + esc(i.n) + '</b><small><span dir="ltr">' + esc(i.c) + '</span> · ' + esc(i.type || '') + (i.owner ? ' · ' + esc(i.owner) : '') + '</small></span>'
            + (s.openDown ? '<span class="wh-chip out">خراب</span>' : s.due === 'late' ? '<span class="wh-chip out">سرویس عقب</span>' : s.due === 'soon' ? '<span class="wh-chip warn">سرویس نزدیک</span>' : '<span class="wh-chip ok">آماده</span>') + '</div>'
            + '<div class="mc-s"><span><b>' + toFa(Math.round(s.work)) + '</b><u>ساعت کار ماه</u></span><span><b>' + (s.avail == null ? '—' : toFa(s.avail) + '٪') + '</b><u>آمادگی</u></span><span><b>' + esc(arToman(s.cost)) + '</b><u>هزینهٔ ماه (تومان)</u></span></div>'
            + (i.svc ? '<div class="mc-bar" title="از آخرین سرویس"><i style="width:' + Math.min(100, Math.round(100 * s.sinceSvc / i.svc)) + '%"></i></div><div class="mc-bt">' + toFa(Math.round(s.sinceSvc)) + ' از ' + toFa(i.svc) + ' ساعت تا سرویس' + (s.lastSvc ? ' · آخرین سرویس ' + esc(toFa(s.lastSvc.date)) : '') + '</div>' : '')
            + '<div class="wh-mvf">' + (mcCanL() ? '<button type="button" class="dz-b pri" data-mclog="work|' + esc(i.c) + '">کارکرد</button><button type="button" class="dz-b" data-mclog="down|' + esc(i.c) + '">خرابی</button><button type="button" class="dz-b" data-mclog="svc|' + esc(i.c) + '">سرویس</button>' : '')
            + '<button type="button" class="wh-mini" data-mchist="' + esc(i.c) + '">سوابق</button>' + (mcCanM() ? '<button type="button" class="wh-mini" data-mcedit="' + esc(i.c) + '">ویرایش</button>' : '') + '</div>'
            + (mc.open === i.c ? mcHistHtml(i.c) : '') + '</div>'; }).join('') + '</div>'
        : '<div class="arc-none"><b>' + (mc.items.length ? 'دستگاهی با این عبارت نیست' : 'هنوز دستگاهی تعریف نشده') + '</b><small>' + (mcCanM() ? 'با «دستگاه تازه» ماشین‌آلات کارگاه را تعریف کنید.' : '') + '</small></div>');
  }
  function mcHistHtml(c){
    const L = mcAll().filter(l => !c || l.m === c).reverse().slice(0, 60);
    if(!L.length) return '<div class="pc-none">هنوز سابقه‌ای ثبت نشده.</div>';
    return '<div class="mc-hist">' + L.map(l => { const i = mcItem(l.m) || {};
      return '<div class="mc-hr"><span class="wh-chip ' + (MC_LT[l.t] || {}).c + '">' + (MC_LT[l.t] || {}).t + '</span><span class="atb-d">' + esc(toFa(l.date || '')) + '</span>' + (c ? '' : '<b>' + esc(i.n || l.mn || l.m) + '</b>') + (l.tp ? '<span>' + esc(l.tp) + '</span>' : '')
        + (l.h ? '<span>' + toFa(l.h) + ' ساعت</span>' : '') + (l.cost ? '<span>' + esc(tmn(l.cost)) + '</span>' : '') + (l.op ? '<span>' + esc(l.op) + '</span>' : '') + (l.fl || l.act ? '<span>' + esc([l.fl, l.act].filter(Boolean).join(' · ')) + '</span>' : '')
        + (l.nx ? '<span>سررسید بعدی ' + esc(toFa(l.nx)) + '</span>' : '') + (l.note ? '<small>' + esc(l.note) + '</small>' : '') + (l.t === 'down' ? (l.fixed ? '<em class="ok">رفع شد ' + esc(toFa(l.fixed)) + '</em>' : (mcCanL() ? '<button type="button" class="wh-mini" data-mcfix="' + esc(l.id) + '">رفع شد</button>' : '<em class="bad">باز</em>')) : '') + '</div>'; }).join('') + '</div>';
  }
  function mcItemFormHtml(){
    const D = mc.draft;
    return '<div class="wh-form wh-if"><div class="wh-fh"><b>' + (D.edit ? 'ویرایش دستگاه' : 'دستگاه تازه') + '</b><button type="button" class="wh-x" data-mccancel="1">' + WH_I.x + '</button></div><div class="wh-g">'
      + '<label class="te-f"><u>نام</u><input type="text" data-mci="n" value="' + esc(D.n || '') + '" placeholder="مثلاً تاورکرین شمالی"></label>'
      + '<label class="te-f"><u>نوع</u><input type="text" data-mci="type" data-list="mcTypeList" autocomplete="off" value="' + esc(D.type || '') + '"></label>'
      + '<label class="te-f"><u>مالک</u><input type="text" data-mci="owner" data-list="contractorList" autocomplete="off" value="' + esc(D.owner || '') + '" placeholder="خودی یا نام پیمانکار"></label>'
      + '<label class="te-f"><u>پلاک / شمارهٔ سریال</u><input type="text" data-mci="plate" value="' + esc(D.plate || '') + '"></label>'
      + '<label class="te-f"><u>نرخ ساعتی (ریال)</u><input type="text" data-mci="rate" inputmode="numeric" class="money-in" value="' + esc(D.rate ? toFa(Number(D.rate).toLocaleString('en-US')) : '') + '"></label>'
      + '<label class="te-f"><u>سرویس هر چند ساعت</u><input type="text" data-mci="svc" inputmode="numeric" value="' + esc(D.svc ? toFa(D.svc) : '') + '" placeholder="مثلاً ۲۵۰"></label>'
      + '</div><div class="wh-foot">' + (D.edit ? '<button type="button" class="mini" data-mcoff="1">' + (D.off ? 'فعال کردن' : 'کنار گذاشتن دستگاه') + '</button>' : '') + '<button type="button" class="send rf-go" data-mcsaveitem="1">ذخیره</button></div>'
      + '<datalist id="mcTypeList">' + MC_TYPES.map(x => '<option value="' + esc(x) + '">').join('') + '</datalist></div>';
  }
  function mcLogFormHtml(){
    const D = mc.draft, i = mcItem(D.m) || {};
    return '<div class="wh-form"><div class="wh-fh"><b>' + (MC_LT[D.t] || MC_LT.work).t + ' · ' + esc(i.n || '') + '</b><span class="wh-fno" dir="ltr">' + esc(D.m || '') + '</span></div>'
      + '<div class="wh-seg">' + Object.keys(MC_LT).map(k => '<button type="button" data-mclt="' + k + '" class="' + (D.t === k ? 'on' : '') + '">' + MC_LT[k].t + '</button>').join('') + '</div>'
      + '<div class="wh-g"><label class="te-f"><u>دستگاه</u><select data-mcf="m">' + mc.items.filter(x => !x.off).map(x => '<option value="' + esc(x.c) + '"' + (x.c === D.m ? ' selected' : '') + '>' + esc(x.n) + '</option>').join('') + '</select></label>'
      + '<label class="te-f"><u>تاریخ</u><input type="text" class="date-in" data-mcf="date" inputmode="numeric" value="' + esc(toFa(D.date || '')) + '"></label>'
      + (D.t !== 'svc' ? '<label class="te-f"><u>' + (D.t === 'down' ? 'ساعت توقف' : 'ساعت کارکرد') + '</u><input type="text" data-mcf="h" inputmode="decimal" value="' + esc(D.h ? toFa(D.h) : '') + '"></label>' : '')
      + (D.t === 'work' ? '<label class="te-f"><u>اپراتور</u><input type="text" data-mcf="op" value="' + esc(D.op || '') + '"></label><label class="te-f"><u>طبقه / محل</u><input type="text" data-mcf="fl" data-list="qcFloorList" autocomplete="off" value="' + esc(D.fl || '') + '"></label><label class="te-f"><u>فعالیت</u><input type="text" data-mcf="act" value="' + esc(D.act || '') + '"></label>' : '')
      + (D.t === 'svc' ? '<label class="te-f"><u>نوع کار</u><select data-mcf="tp">' + MC_SVC().map((x, j) => '<option' + (x === D.tp || (!D.tp && !j) ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label><label class="te-f"><u>سررسید بعدی</u><input type="text" class="date-in" data-mcf="nx" inputmode="numeric" value="' + esc(D.nx ? toFa(D.nx) : '') + '" placeholder="اختیاری"></label>' : '')
      + (D.t !== 'work' ? '<label class="te-f"><u>هزینه (ریال)</u><input type="text" data-mcf="cost" inputmode="numeric" class="money-in" value="' + esc(D.cost ? toFa(Number(D.cost).toLocaleString('en-US')) : '') + '"></label>' : '')
      + '</div><label class="te-f"><u>' + (D.t === 'down' ? 'شرح خرابی' : D.t === 'svc' ? 'کارهای انجام‌شده' : 'توضیح') + '</u><textarea data-mcf="note" rows="2">' + esc(D.note || '') + '</textarea></label>'
      + '<div class="wh-foot"><button type="button" class="mini" data-mccancel="1">انصراف</button><button type="button" class="send rf-go" data-mcsavelog="1"' + (mc.saving ? ' disabled' : '') + '>' + (mc.saving ? 'در حال ثبت…' : 'ثبت') + '</button></div></div>';
  }
  async function mcRender(){
    const body = document.getElementById('mcBody'); if(!body) return;
    if(!mc.t) body.innerHTML = '<div class="empty">در حال دریافت…</div>';
    await mcLoad();
    try{ qcLists(); }catch(e){}
    const side = document.getElementById('mcSide'); if(side){ const n = mc.items.filter(i => !i.off).length, bad = mc.items.filter(i => !i.off).map(i => mcStat(i)).filter(s => s.openDown || s.due === 'late').length; side.innerHTML = toFa(n) + ' دستگاه' + (bad ? ' · <b class="prc-hotlbl">' + toFa(bad) + ' نیاز به توجه</b>' : ''); }
    const tabs = document.getElementById('mcTabs');
    if(tabs) uiPaint(tabs, '<button type="button" class="kcap sm' + (mc.tab === 'list' ? ' on' : '') + '" data-mctab="list">دستگاه‌ها</button><button type="button" class="kcap sm' + (mc.tab === 'hist' ? ' on' : '') + '" data-mctab="hist">همهٔ سوابق</button>' + ((function(){ try{ return regCan('reg.mnt') && !(window.wsCan && window.wsCan('mnt')); }catch(e){ return false; } })() ? '<button type="button" class="kcap sm" data-mcmnt="1">سرویس و تعمیرات</button>' : ''));
    uiView(body, '<div class="wh-in">' + (mc.draft && mc.draft.kind === 'log' ? mcLogFormHtml() : mc.tab === 'hist' ? mcHistHtml('') : mcListHtml()) + '</div>');
  }
  window.mcRender = mcRender;
  window.mcVisible = () => mcCanL() || (function(){ try{ return can('rep.mc'); }catch(e){ return false; } })();
  window.mcSetTab = t => { mc.draft = null; mc.tab = t === 'hist' ? 'hist' : 'list'; if(t === 'log'){ setTimeout(() => { mcLoad().then(() => { const i = mc.items.find(x => !x.off); if(i){ mc.draft = {kind: 'log', t: 'work', m: i.c, date: todayShamsi()}; mcRender(); } }); }, 0); } };
  function mcRead(){
    const host = document.getElementById('mcArea'); if(!host || !mc.draft) return; const D = mc.draft;
    host.querySelectorAll('[data-mci]').forEach(i => { const k = i.dataset.mci; D[k] = (k === 'rate' || k === 'svc') ? rialIn(i.value) : i.value.trim(); });
    host.querySelectorAll('[data-mcf]').forEach(i => { const k = i.dataset.mcf; D[k] = k === 'date' || k === 'nx' ? (normDate(i.value) || '') : k === 'h' ? moneyNum(i.value) : k === 'cost' ? rialIn(i.value) : i.value.trim(); });
  }
  document.addEventListener('click', async e => {
    const host = document.getElementById('mcArea'); if(!host || !host.contains(e.target)) return;
    const t = e.target;
    const tb = t.closest('[data-mctab]'); if(tb){ mc.tab = tb.dataset.mctab; mc.draft = null; mcRender(); return; }
    if(t.closest('[data-mcnew]')){ mc.draft = {kind: 'item'}; mcRender(); return; }
    const ed = t.closest('[data-mcedit]'); if(ed){ const i = mcItem(ed.dataset.mcedit); if(i){ mc.draft = Object.assign({kind: 'item', edit: i.id}, i); mcRender(); } return; }
    if(t.closest('[data-mccancel]')){ mc.draft = null; mcRender(); return; }
    const hi = t.closest('[data-mchist]'); if(hi){ mc.open = mc.open === hi.dataset.mchist ? '' : hi.dataset.mchist; mcRender(); return; }
    const lg = t.closest('[data-mclog]'); if(lg){ const [ty, c] = lg.dataset.mclog.split('|'); mc.draft = {kind: 'log', t: ty, m: c, date: todayShamsi()}; mcRender(); try{ host.scrollIntoView({block: 'start', behavior: 'smooth'}); }catch(err){} return; }
    const lt = t.closest('[data-mclt]'); if(lt){ mcRead(); mc.draft.t = lt.dataset.mclt; mcRender(); return; }
    if(t.closest('[data-mcoff]')){ mcRead(); mc.draft.off = !mc.draft.off; }
    if(t.closest('[data-mcsaveitem]') || t.closest('[data-mcoff]')){
      mcRead(); const D = mc.draft; if(!D.n){ showDialog('warn', 'دستگاه', 'نام دستگاه را بنویسید.'); return; }
      try{ await mcLoad(true);
        const o = {n: D.n, type: D.type || '', owner: D.owner || '', plate: D.plate || '', rate: D.rate || 0, svc: D.svc || 0, off: !!D.off};
        if(D.edit){ const i = mc.items.find(x => x.id === D.edit); o.c = i.c; await whPatch(i.id, o); Object.assign(i, o); }
        else { o.c = whNextNo('MC', mc.items.map(i => ({no: i.c}))); const id = await ndPost(ndRow(MC_KIND, o.c, o)); mc.items.push(Object.assign({id}, o)); }
        mc.draft = null; mcRender(); try{ shrToast('ذخیره شد'); }catch(err){} }catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
      return; }
    if(t.closest('[data-mcsavelog]')){
      mcRead(); const D = mc.draft;
      if(D.t !== 'svc' && !(D.h > 0)){ showDialog('warn', 'ساعت', 'ساعت را بنویسید.'); return; }
      if(D.h > 24){ showDialog('warn', 'ساعت', 'ساعت یک روز بیش از ۲۴ نمی‌شود.'); return; }
      mc.saving = true; mcRender();
      try{ await mcLoad(true);
        const no = whNextNo('ML', mc.logs);
        const o = whPack({no, t: D.t, m: D.m, date: D.date || todayShamsi(), h: D.h || 0, op: D.op, fl: D.fl, act: D.act, cost: D.cost || 0, note: D.note, tp: D.t === 'svc' ? D.tp : '', nx: D.t === 'svc' ? D.nx : '', proj: whProj()}, MCL_KEYS);
        await ndPost(ndRow(MCL_KIND, no, o));
        if(D.t === 'down'){ const i = mcItem(D.m) || {}; await ndNotify('ماشین‌آلات', ndWho('mc.manage'), 'خرابی ' + (i.n || D.m), (D.note || '') + (D.h ? '\n' + D.h + ' ساعت توقف' : ''), no); }
        mc.draft = null; mc.saving = false; await mcLoad(true); mcRender(); try{ shrToast('ثبت شد'); }catch(err){} }
      catch(err){ mc.saving = false; mcRender(); showDialog('err', 'ثبت نشد', friendlyErr(err)); }
      return; }
    const fx = t.closest('[data-mcfix]'); if(fx){ 
      try{ await mcFix(fx.dataset.mcfix); mcRender(); }catch(err){ showDialog('err', 'ثبت نشد', friendlyErr(err)); } return; }
  });
  let mcQT = 0;
  document.addEventListener('input', e => {
    if(!e.target.matches || !e.target.matches('#mcArea [data-mcq]')) return;
    clearTimeout(mcQT); const v = e.target.value;
    mcQT = setTimeout(() => { mc.q = v; mcRender().then(() => { const i = document.querySelector('#mcArea [data-mcq]'); if(i){ i.focus(); try{ i.setSelectionRange(v.length, v.length); }catch(err){} } }); }, 220);
  });
  async function mcReportHtml(){
    await mcLoad(true);
    if(!mc.items.length) return '<div class="pc"><div class="empty">هنوز دستگاهی تعریف نشده.</div></div>';
    const mon = mcMon(), I = mc.items.filter(i => !i.off), S = I.map(i => ({i, m: mcStat(i, mon), a: mcStat(i)}));
    const kpi = pcKpi;
    const tw = S.reduce((a, s) => a + s.m.work, 0), td = S.reduce((a, s) => a + s.m.down, 0), cost = S.reduce((a, s) => a + s.m.cost, 0);
    return '<div class="pc"><div class="pc-head"><div><b>گزارش ماشین‌آلات</b><small>' + toFa(I.length) + ' دستگاه · ماه ' + esc(toFa(mon)) + '</small></div><button type="button" class="mini" data-mccsv="1">' + GT_I.dn + 'خروجی اکسل</button></div>'
      + '<div class="pc-kpis">' + kpi('ساعت کارکرد ماه', toFa(Math.round(tw)), '') + kpi('ساعت خرابی ماه', toFa(Math.round(td)), '', td ? 'warn' : 'ok') + kpi('آمادگی به کار', tw + td ? toFa(Math.round(100 * tw / (tw + td))) + '٪' : '—', '')
      + kpi('هزینهٔ ماه', arToman(cost), 'تومان') + kpi('سرویس عقب‌افتاده', toFa(S.filter(s => s.a.due === 'late').length), '', S.some(s => s.a.due === 'late') ? 'bad' : 'ok') + kpi('خرابی باز', toFa(S.filter(s => s.a.openDown).length), '', S.some(s => s.a.openDown) ? 'bad' : 'ok') + '</div>'
      + '<section class="pc-sec"><h4>به تفکیک دستگاه (این ماه)</h4><div class="pc-tw"><table class="pc-t"><thead><tr><th>دستگاه</th><th>کار</th><th>خرابی</th><th>آمادگی</th><th>هزینه (تومان)</th><th>سرویس</th></tr></thead><tbody>'
      + S.map(({i, m, a}) => '<tr><td><b>' + esc(i.n) + '</b><small>' + esc(i.type || '') + '</small></td><td>' + toFa(Math.round(m.work)) + '</td><td class="' + (m.down ? 'warn' : '') + '">' + toFa(Math.round(m.down)) + '</td><td>' + (m.avail == null ? '—' : toFa(m.avail) + '٪') + '</td><td>' + esc(arToman(m.cost)) + '</td><td class="' + (a.due === 'late' ? 'bad' : a.due === 'soon' ? 'warn' : '') + '">' + (i.svc ? toFa(Math.round(a.sinceSvc)) + '/' + toFa(i.svc) : '—') + '</td></tr>').join('')
      + '</tbody></table></div></section>'
      + '<section class="pc-sec"><h4>ساعت کارکرد ماه</h4>' + pcBars(S.map(s => ({k: s.i.n, v: Math.round(s.m.work), n: 0})).sort((a, b) => b.v - a.v), 'ساعت', 'کارکردی ثبت نشده.') + '</section></div>';
  }
  document.addEventListener('click', e => {
    if(!(e.target.closest && e.target.closest('[data-mccsv]'))) return;
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const A = [['شماره','نوع','تاریخ','کد دستگاه','دستگاه','ساعت','هزینه (ریال)','اپراتور','محل','فعالیت','توضیح','رفع خرابی'].map(q).join(',')]
      .concat(mcAll().map(l => [l.no, (MC_LT[l.t] || {}).t, toEn(l.date || ''), l.m, (mcItem(l.m) || {}).n || l.mn || '', l.h || '', l.cost || '', l.op, l.fl, l.act, l.note, toEn(l.fixed || '')].map(q).join(',')));
    gtDownload('ماشین‌آلات-' + toEn(todayShamsi()).replace(/\//g, '-') + '.csv', '﻿' + A.join('\r\n'), 'text/csv;charset=utf-8');
  });

  /* ====== بودجه و جریان نقدی ======
     بودجه (خطوط بودجه و پیش‌بینی ماهانه) در یک رکورد «بودجه پروژه»؛ تعهد از
     قراردادها و تغییرات تأییدشده، پرداخت از صورت وضعیت‌ها و قسط‌هایشان. */
  const BUD_KIND = 'بودجه پروژه';
  const bud = {t: 0, doc: null, id: '', edit: false};
  const budCan = () => { try{ return canAny('bud.manage'); }catch(e){ return false; } };
  async function budLoad(force){
    if(!force && bud.t && Date.now() - bud.t < 30000) return bud;
    try{ const A = await ndLoadKinds([BUD_KIND]); const last = A[A.length - 1]; bud.doc = last ? {lines: last.lines || [], fc: last.fc || {}, total: last.total || 0, moved: last.moved || ''} : {lines: [], fc: {}, total: 0}; bud.id = last ? last.id : ''; bud.t = Date.now(); }catch(e){ bud.doc = bud.doc || {lines: [], fc: {}}; }
    return bud;
  }
  /* ---- یک منبع بودجه: «کد هزینه» (cc، تومان). گزارش جریان نقدی، دفتر کدها و گزارش هزینه همه از ccEff می‌خوانند.
     تعهد و واقعیِ دستی مقدم است؛ خالی باشد از قرارداد، تغییرات و پرداخت‌های طرف همان کد می‌آید (lib/cost). */
  const ccLoad = async () => { try{ if(!(adminAll || []).length) await deckPrime(); }catch(e){} try{ await coLoad(); }catch(e){} };
  let ccC = {t: 0, L: null, A: null, V: []};
  function ccEff(){
    const L = fxC.get(REGS.cc.kind) || [], now = Date.now(); if(ccC.L === L && ccC.A === adminAll && now - ccC.t < 1500) return ccC.V;
    let by = {}; try{ if(can('rep.cf') || can('bud.manage')){ const D = cfData(), tm = M => new Map(Array.from(M, ([k, v]) => [k, Math.round(v / 10)])); by = {com: tm(D.comBy), act: tm(D.paidBy)}; } }catch(e){}
    const v = costRows(L.map(x => x.o), by, qcSame); ccC = {t: now, L, A: adminAll, V: L.map((x, i) => ({id: x.id, o: x.o, v: v[i]}))}; return ccC.V;
  }
  const ccVal = o => (ccEff().find(x => x.o === o) || {v: {bud: moneyNum(o.bud), com: moneyNum(o.com), act: moneyNum(o.act)}}).v;
  const ccPh = (o, k) => { const x = ccEff().find(y => y.o === o || y.id === o.__id); return x && x.v[k + 'A'] ? 'خودکار: ' + fmtMoney(x.v[k]) : o.ctr ? '' : 'با انتخاب پیمانکار خودکار می‌آید'; };
  /* خطوط بودجهٔ قدیمی (سند «بودجه پروژه»، ریال) یک بار به کد هزینه می‌روند؛ خود خط‌ها در سند می‌مانند */
  async function budMove(){
    await budLoad(true); await fxList(REGS.cc.kind, true); const B = bud.doc, L = B.moved ? [] : B.lines.filter(l => l.n || l.amt); let n = (fxC.get(REGS.cc.kind) || []).length, done = 0;
    for(const l of L){ const had = (fxC.get(REGS.cc.kind) || []).some(x => matKey(x.o.item) === matKey(l.n) && x.o.src === 'bud'); if(had) continue;
      const code = 'B-' + String(++n).padStart(2, '0'); await fxPut(REGS.cc.kind, fxId(), {code, no: code, item: l.n || l.ctr || code, grp: 'سایر', bud: String(Math.round((+l.amt || 0) / 10)), ctr: l.ctr || '', src: 'bud', st: 'act', by: fxMe(), at: new Date().toISOString(), log: [{st: 'act', d: todayShamsi(), by: fxMe(), n: 'از خطوط بودجه'}]}); done++; }
    B.moved = todayShamsi(); await budSave(); return done;
  }
  async function budSave(){ const B = bud.doc, o = {lines: B.lines, fc: B.fc, total: B.lines.reduce((a, l) => a + (l.amt || 0), 0), moved: B.moved || '', by: activeUserName(), d: todayShamsi()};
    if(bud.id) await whPatch(bud.id, o); else bud.id = await ndPost(ndRow(BUD_KIND, 'BUDGET', o)); bud.t = 0; }
  const faMonAdd = (ym, n) => { let [y, m] = ym.split('/').map(Number); m += n; while(m > 12){ m -= 12; y++; } while(m < 1){ m += 12; y--; } return y + '/' + String(m).padStart(2, '0'); };
  const FA_MON = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
  const faMonName = ym => { const [y, m] = ym.split('/').map(Number); return (FA_MON[m - 1] || '') + ' ' + toFa(String(y).slice(2)); };
  function cfData(){
    const st = stLive((adminAll || []).filter(x => x.kind === 'statement').map(x => x.row));
    const ct = (adminAll || []).filter(x => x.kind === 'contract').map(x => x.row);
    const pays = new Map(); let paid = 0, unpaid = 0;
    st.forEach(r => {
      const L = payLogOf(r), p = paidOf(r); paid += p;
      if(L.length) L.forEach(e => { const k = toEn(normDate(e.date) || '').slice(0, 7); if(k) pays.set(k, (pays.get(k) || 0) + moneyNum(e.amount)); });
      else if(p > 0){ const d = toEn(normDate(payLastDate(r)) || normDate(faDateOf(pick(r,AD.date))) || '').slice(0, 7); if(d) pays.set(d, (pays.get(d) || 0) + p); }
      if(!isPaid(r)) unpaid += Math.max(0, moneyNum(pick(r,AD.sAmount)) - p);
    });
    const contracts = ct.reduce((a, r) => a + moneyNum(pick(r,AD.cAmount)), 0);
    let coSum = 0; try{ coSum = co.list.filter(x => x.t !== 'ec' && coOk(x)).reduce((a, x) => a + coAmt(x), 0); }catch(e){}
    const paidBy = new Map(); st.forEach(r => { const p0 = String(pick(r,AD.sParty) || '').trim(); if(p0) paidBy.set(p0, (paidBy.get(p0) || 0) + paidOf(r)); });
    const comBy = new Map(), addC = (k, v) => { k = String(k || '').trim(); if(k && v) comBy.set(k, (comBy.get(k) || 0) + v); }; ct.forEach(r => addC(pick(r,AD.cParty), moneyNum(pick(r,AD.cAmount)))); try{ co.list.forEach(x => { if(x.t !== 'ec' && coOk(x)) addC(x.ctr, coAmt(x)); }); }catch(e){}
    return {pays, paid, unpaid, contracts, coSum, committed: contracts + coSum, paidBy, comBy};
  }
  function cfSvg(M){
    const W = 640, H = 220, pl = 46, pr = 10, pt = 14, pb = 34, n = M.length;
    const mx = Math.max(1, ...M.map(m => Math.max(m.a, m.f))), cum = []; let c = 0; M.forEach(m => { c += m.a + m.f; cum.push(c); });
    const mxC = Math.max(1, c), bw = (W - pl - pr) / n;
    const y = v => pt + (H - pt - pb) * (1 - v / mx), yc = v => pt + (H - pt - pb) * (1 - v / mxC);
    let g = '';
    for(let i = 0; i <= 4; i++){ const v = mx * i / 4, yy = y(v); g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" class="cf-g"/><text x="' + (pl - 6) + '" y="' + (yy + 3) + '" class="cf-yl">' + esc(arToman(v)) + '</text>'; }
    M.forEach((m, i) => { const x = pl + i * bw + bw * .18, w = bw * .64;
      if(m.a) g += '<rect x="' + x + '" y="' + y(m.a) + '" width="' + w + '" height="' + (H - pb - y(m.a)) + '" rx="3" class="cf-a"><title>' + esc(faMonName(m.k) + ' — پرداخت ' + tmn(m.a)) + '</title></rect>';
      if(m.f) g += '<rect x="' + x + '" y="' + y(m.f) + '" width="' + w + '" height="' + (H - pb - y(m.f)) + '" rx="3" class="cf-f"><title>' + esc(faMonName(m.k) + ' — پیش‌بینی ' + tmn(m.f)) + '</title></rect>';
      if(n < 11 || m.now || (i - M.findIndex(z => z.now)) % 3 === 0) g += '<text x="' + (x + w / 2) + '" y="' + (H - pb + 15) + '" class="cf-xl' + (m.now ? ' now' : '') + '">' + esc(faMonName(m.k)) + '</text>'; });
    g += '<polyline class="cf-c" points="' + cum.map((v, i) => (pl + i * bw + bw / 2) + ',' + yc(v)).join(' ') + '"/>';
    return '<div class="cf-ch"><svg viewBox="0 0 ' + W + ' ' + H + '" dir="ltr" preserveAspectRatio="xMidYMid meet">' + g + '</svg><div class="cf-lg"><span><i class="a"></i>پرداخت واقعی</span><span><i class="f"></i>پیش‌بینی</span><span><i class="c"></i>تجمعی</span></div></div>';
  }
  async function cfReportHtml(){
    try{ if(!(adminAll || []).length) await deckPrime(); }catch(e){}
    await Promise.all([budLoad(true), coLoad().catch(() => null), fxList(REGS.cc.kind, true).catch(() => [])]);
    const D = cfData(), B = bud.doc || {lines: [], fc: {}}, CC = ccEff().filter(x => x.o.st !== 'closed' || x.v.act), old = B.moved ? [] : B.lines, ccOk = regCan('reg.cc') && !window.modIsOff('cc');
    const lineT = old.reduce((a, l) => a + (+l.amt || 0), 0) || (B.moved ? 0 : B.total || 0), bTot = CC.length ? CC.reduce((a, x) => a + x.v.bud * 10, 0) : lineT;
    const now = toEn(todayShamsi()).slice(0, 7);
    /* ۱۲ ماه گذشته + ۶ ماه آینده؛ پیش‌بینی: عدد دستی، وگرنه بدهی صورت وضعیت‌ها در ماه آینده و باقی تعهد پخش در ۶ ماه */
    const restCommit = Math.max(0, D.committed - D.paid - D.unpaid);
    const M = [];
    for(let i = -11; i <= 6; i++){ const k = faMonAdd(now, i); const auto = i < 1 ? 0 : (i === 1 ? D.unpaid : 0) + restCommit / 6;
      M.push({k, a: i <= 0 ? (D.pays.get(k) || 0) : 0, f: i >= 1 ? (B.fc[k] != null && B.fc[k] !== '' ? +B.fc[k] : Math.round(auto)) : 0, now: i === 0, fut: i >= 1}); }
    const first = M.findIndex(m => m.a || m.f); const MM = first > 0 ? M.slice(Math.min(first, 6)) : M;
    const kpi = pcKpi;
    const use = bTot ? Math.round(100 * D.committed / bTot) : null;
    const next3 = M.filter(m => m.fut).slice(0, 3).reduce((a, m) => a + m.f, 0);
    return '<div class="pc"><div class="pc-head"><div><b>بودجه و جریان نقدی</b><small>مبالغ به تومان · از قراردادها، صورت وضعیت‌ها، پرداخت‌ها و تغییرات</small></div>' + (budCan() ? '<button type="button" class="mini" data-budedit="1">ویرایش بودجه و پیش‌بینی</button>' : '') + '</div>'
      + '<div class="pc-kpis">' + kpi('بودجهٔ کل', bTot ? arToman(bTot) : '—', bTot ? '' : 'هنوز تعیین نشده') + kpi('تعهد (قرارداد + تغییرات)', arToman(D.committed), use == null ? '' : toFa(use) + '٪ بودجه', use != null && use > 100 ? 'bad' : use > 90 ? 'warn' : '')
      + kpi('پرداخت‌شده', arToman(D.paid), bTot ? toFa(Math.round(100 * D.paid / bTot)) + '٪ بودجه' : '') + kpi('بدهی صورت وضعیت‌ها', arToman(D.unpaid), 'پرداخت‌نشده', D.unpaid ? 'warn' : 'ok')
      + kpi('نیاز نقدی ۳ ماه آینده', arToman(next3), 'پیش‌بینی', '') + kpi('باقی‌ماندهٔ بودجه', bTot ? arToman(bTot - D.committed) : '—', bTot && bTot < D.committed ? 'کسری' : '', bTot && bTot < D.committed ? 'bad' : 'ok') + '</div>'
      + (bud.edit ? cfEditHtml(M, !CC.length && !ccOk) : '')
      + (old.length && ccOk ? '<div class="wh-low info"><span><b>' + toFa(old.length) + ' خط بودجه هنوز کد هزینه نشده</b><small>با انتقال، بودجه فقط یک جا نگه داشته می‌شود</small></span><button type="button" class="dz-b pri" data-budmove="1">انتقال به کد هزینه</button></div>' : '')
      + '<section class="pc-sec"><h4>جریان نقدی ماهانه</h4>' + cfSvg(MM) + '</section>'
      + (CC.length ? '<section class="pc-sec"><h4>کدهای هزینه' + (ccOk ? ' <button type="button" class="mini" data-rropen="cc" style="float:left">باز کردن</button>' : '') + '</h4>'
          + rrTbl(['کد', 'بودجه', 'تعهد', 'پرداخت‌شده', 'مصرف'], CC.map(({o, v}) => { const u = v.bud ? Math.round(100 * v.act / v.bud) : null;
              return ['<b>' + esc(o.item || '') + '</b><small>' + esc([toFa(o.code || ''), o.ctr].filter(Boolean).join(' · ')) + '</small>', esc(arToman(v.bud * 10)), v.com ? esc(arToman(v.com * 10)) : '—', v.act ? esc(arToman(v.act * 10)) : '—', u == null ? '—' : '<span class="cf-u"><i style="width:' + Math.min(100, u) + '%"></i></span><b class="' + (u > 100 ? 'bad' : u > 85 ? 'warn' : '') + '">' + toFa(u) + '٪</b>']; })) + '</section>'
        : old.length ? '<section class="pc-sec"><h4>خطوط بودجه</h4><div class="pc-tw"><table class="pc-t"><thead><tr><th>خط</th><th>بودجه</th><th>پرداخت‌شده</th><th>مصرف</th></tr></thead><tbody>'
          + old.map(l => { let p = 0; if(l.ctr) D.paidBy.forEach((v, k) => { if(qcSame(k, l.ctr)) p += v; }); const u = +l.amt ? Math.round(100 * p / +l.amt) : null;
              return '<tr><td><b>' + esc(l.n || '') + '</b>' + (l.ctr ? '<small>' + esc(l.ctr) + '</small>' : '') + '</td><td>' + esc(arToman(+l.amt || 0)) + '</td><td>' + (l.ctr ? esc(arToman(p)) : '—') + '</td><td class="' + (u > 100 ? 'bad' : u > 85 ? 'warn' : '') + '">' + (u == null || !l.ctr ? '—' : '<span class="cf-u"><i style="width:' + Math.min(100, u) + '%"></i></span>' + toFa(u) + '٪') + '</td></tr>'; }).join('')
          + '</tbody></table></div></section>' : (ccOk ? '<div class="pc-none">بودجهٔ هر بخش را در «کدهای هزینه» بنویسید تا مصرف آن این‌جا دیده شود.<br><button type="button" class="mini go" data-rropen="cc" style="margin-top:10px">کدهای هزینه</button></div>' : budCan() ? '<div class="pc-none">با «ویرایش بودجه و پیش‌بینی» خطوط بودجه را بنویسید تا مصرف هر خط دیده شود.</div>' : ''))
      + '</div>';
  }
  function cfEditHtml(M, lines){
    const B = bud.doc;
    return '<section class="pc-sec cf-ed">' + (!lines ? '' : '<h4>ویرایش بودجه</h4><div class="cf-lines">' + (B.lines.length ? B.lines : [{}]).map((l, i) => '<div class="cf-l" data-cfl="' + i + '"><input type="text" class="cf-n" value="' + esc(l.n || '') + '" placeholder="خط بودجه (مثلاً سازه)"><input type="text" class="cf-c2" data-list="contractorList" autocomplete="off" value="' + esc(l.ctr || '') + '" placeholder="پیمانکار مربوط (اختیاری)"><input type="text" class="cf-a2 money-in" inputmode="numeric" value="' + esc(l.amt ? toFa(Number(l.amt).toLocaleString('en-US')) : '') + '" placeholder="مبلغ (ریال)"><button type="button" class="wh-x" data-cflrm="' + i + '">' + WH_I.x + '</button></div>').join('')
      + '<button type="button" class="prf-add" data-cfladd="1">' + WH_I.plus + 'خط دیگر</button></div>')
      + '<h4>پیش‌بینی پرداخت ماه‌های آینده <small>خالی = برآورد خودکار</small></h4><div class="cf-fc">' + M.filter(m => m.fut).map(m => '<label><u>' + esc(faMonName(m.k)) + '</u><input type="text" class="money-in" inputmode="numeric" data-cffc="' + esc(m.k) + '" value="' + esc(B.fc[m.k] != null && B.fc[m.k] !== '' ? toFa(Number(B.fc[m.k]).toLocaleString('en-US')) : '') + '" placeholder="' + esc(toFa(Math.round(m.f).toLocaleString('en-US'))) + '"></label>').join('') + '</div>'
      + '<div class="wh-foot"><button type="button" class="mini" data-budedit="0">انصراف</button><button type="button" class="send rf-go" data-budsave="1">ذخیرهٔ بودجه</button></div></section>';
  }
  function cfReadEdit(box){
    const B = bud.doc;
    if(box.querySelector('.cf-lines')) B.lines = Array.from(box.querySelectorAll('.cf-l')).map(r => ({n: r.querySelector('.cf-n').value.trim(), ctr: r.querySelector('.cf-c2').value.trim(), amt: rialIn(r.querySelector('.cf-a2').value)})).filter(l => l.n || l.amt);
    box.querySelectorAll('[data-cffc]').forEach(i => { const v = i.value.trim(); if(v) B.fc[i.dataset.cffc] = rialIn(v); else delete B.fc[i.dataset.cffc]; });
  }
  document.addEventListener('click', async e => {
    const t = e.target; if(!t.closest) return;
    const be = t.closest('[data-budedit]'), host = t.closest('.pc');
    const repaint = async () => {  if(host && host.parentElement){ const p = host.parentElement; p.innerHTML = await cfReportHtml(); } };
    if(be){ bud.edit = be.dataset.budedit === '1'; await repaint(); return; }
    if(t.closest('[data-budmove]')){ t.closest('[data-budmove]').disabled = true; try{ const n = await budMove(); await repaint(); try{ shrToast(toFa(n) + ' کد هزینه ساخته شد'); }catch(err){} }catch(err){ showDialog('err', 'منتقل نشد', friendlyErr(err)); await repaint(); } return; }
    const box = t.closest('.cf-ed'); if(!box) return;
    if(t.closest('[data-cfladd]')){ cfReadEdit(box); bud.doc.lines.push({}); await repaint(); return; }
    const rm = t.closest('[data-cflrm]'); if(rm){ cfReadEdit(box); bud.doc.lines.splice(+rm.dataset.cflrm, 1); await repaint(); return; }
    if(t.closest('[data-budsave]')){
      cfReadEdit(box);
      try{ await budSave();
        bud.edit = false; await repaint(); try{ shrToast('بودجه ذخیره شد'); }catch(err){} }
      catch(err){ showDialog('err', 'ذخیره نشد', friendlyErr(err)); }
    }
  });

