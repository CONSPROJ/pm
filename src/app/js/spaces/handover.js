  /* ====== تحویل واحد و درخواست‌های پس از تحویل ======
     هر واحد از ایراد تا خدمات پس از تحویل با چهار رکورد پیش می‌رود:
       برگهٔ تحویل (REGS.hov) · ایراد (FX_SNAG) · سنجاق «ایراد» روی نقشهٔ همان واحد (FX_PIN) · درخواست مالک (SUG_KIND با k='unit')
     درخواست مالک با پذیرش تیم خودش یک FX_SNAG می‌شود (شناسهٔ q+کلید، af=1 اگر واحد تحویل شده)؛ پس مسئول، مهلت، «ایرادها و موانع»
     و شمارش همه همان یک مسیر است. مالک فقط درخواست می‌فرستد و وضعیتش را می‌بیند؛ دسترسی تازه‌ای نمی‌گیرد. */
  const FX_SNAG_CAT = ['کاشی و سرامیک', 'رنگ و نازک‌کاری', 'درب و پنجره', 'تأسیسات مکانیکی', 'تأسیسات الکتریکال', 'کابینت و کمد', 'نما', 'سایر'];
  const FX_SNAG_ST = [['open', 'باز', 'bad'], ['fixed', 'رفع شد', 'warn'], ['ok', 'تأیید شد', 'ok']];
  /* حال واحد: متن، و رنگ خانه‌اش در نمای ساختمان (همان رنگ‌های نمای فروش) */
  const UN_ST = {done: ['تحویل شد', 'sold'], ready: ['در حال تحویل', 'pre'], snag: ['ایراد باز', 'res'], none: ['شروع نشده', 'free']};

  /* ---- داده ---- */
  const fxSnagOf = u => (fxC.get(FX_SNAG) || []).filter(x => x.o.u === u);
  const fxSnagPins = u => (fxC.get(FX_PIN) || []).filter(p => fxqT(p) === 'snag' && p.o.u === u);
  const fxSnagLoad = force => Promise.all([fxList(FX_SNAG, force), fxList(FX_PIN, force)]);
  const fxSnagOpenN = u => fxSnagOf(u).filter(x => x.o.st !== 'ok').length + fxSnagPins(u).filter(p => fxqSt(p) !== 'ok').length;
  /* ایراد باز یک واحد؛ null یعنی هنوز خوانده نشده (پس از خواندن، صفحهٔ فضاها خودش نو می‌شود) */
  function fxSnagCount(u){ if(!fxC.has(FX_SNAG) || !fxC.has(FX_PIN)){ fxSnagLoad().then(() => { try{ if(fxC.has(FX_SNAG) && fxC.has(FX_PIN)) spRender(); }catch(e){} }); return null; } return fxSnagOpenN(u); }
  window.fxSnagCount = fxSnagCount;
  /* برگهٔ تحویل واحد: تحویل‌شده، وگرنه آخرین پیش‌نویس */
  const unHov = u => { const L = (fxC.get(REGS.hov.kind) || []).filter(x => String(x.o.u) === String(u)); return L.find(x => x.o.st === 'done') || L[L.length - 1] || null; };
  const unReqs = u => sugList.filter(x => x.k === 'unit' && x.id === String(u));
  const unReqLoad = () => fxList(SUG_KIND, true).then(L => { sugList = L.map(x => Object.assign({key: x.id}, x.o)).sort((a, b) => String(b.at || '').localeCompare(String(a.at || ''))); });
  const unLoad = force => Promise.all([fxSnagLoad(force), fxList(REGS.hov.kind, force), force ? unReqLoad() : null]);
  const unInfo = u => { const x = unHov(u), h = x && x.o, open = fxSnagOpenN(u), st = unitStage(h, open, fxSnagOf(u).length + fxSnagPins(u).length); return {x, h, open, st, war: h && h.st === 'done' ? warrantyOf(h, todayShamsi()) : null, req: unReqs(u).filter(q => q.st === 'open')}; };
  const unWarT = w => !w ? '' : w.left >= 0 ? 'ضمانت تا ' + toFa(w.to) + (w.left < 60 ? '، ' + (w.left ? toFa(w.left) + ' روز مانده' : 'امروز روز آخر') : '') : 'ضمانت ' + toFa(w.to) + ' تمام شد';
  const unOwnTel = n => { try{ return (ctcPeople(ctrContactOf(n))[0] || {}).p || ''; }catch(e){ return ''; } };
  const unTel = v => v ? '<a class="un-tel" dir="ltr" href="tel:' + esc(telOf(v)) + '">' + esc(toFa(v)) + '</a>' : '';
  const unCanDo = () => regCan('reg.hov') || sugCanDecide();
  /* پر کردن برگه از کارت واحد: مالک، تلفن و مدت معمول ضمانت؛ همه در خود فرم قابل تغییر است */
  const unHovFill = u => { const own = spSplit((sp.units.get(String(u)) || {}).own); return {own: own.join('، '), tel: unOwnTel(own[0]), war: '۱۲'}; };

  /* ---- پنجرهٔ یک واحد برای تیم: برگهٔ تحویل، درخواست‌های مالک و ایرادها ---- */
  const UW = {key: '', ph: ''};     /* درخواستی که فرم پذیرشش باز است؛ عکس ایراد تازه */
  async function fxSnagOpen(u){
    const f = spFloorOf(u), m = fxModal('fxSnagM', 'تحویل ' + esc(spUnitLb(u)), esc(f ? f.label : '') + ' · ایراد را به پیمانکار بسپارید؛ پس از رفع، ناظر تأیید می‌کند', '<div class="fx-wait">در حال خواندن…</div>');
    UW.key = UW.ph = ''; m.dataset.u = u; m.addEventListener('click', unClick); await unLoad(true); fxSnagPaint();
  }
  window.fxSnagOpen = fxSnagOpen;
  function fxSnagPaint(){
    const m = document.getElementById('fxSnagM'); if(!m) return; const u = m.dataset.u, B = m.querySelector('.fx-bd'), I = unInfo(u), ro = window.extIsExt();
    const L = fxSnagOf(u).slice().sort((a, b) => (a.o.st === 'ok') - (b.o.st === 'ok') || (b.o.hot ? 1 : 0) - (a.o.hot ? 1 : 0) || String(b.o.d).localeCompare(String(a.o.d))), P = fxSnagPins(u).filter(p => fxqSt(p) !== 'ok');
    const n = k => L.filter(x => x.o.st === k).length, pc = L.length ? Math.round(n('ok') / L.length * 100) : 0, done = I.st === 'done', own = done ? I.h.own : (sp.units.get(u) || {}).own;
    const row = x => { const st = FX_SNAG_ST.find(s => s[0] === x.o.st) || FX_SNAG_ST[0], late = x.o.st === 'open' && x.o.due && daysSince(x.o.due) > 0;
      return '<div class="fxs-r ' + st[2] + (x.o.ph ? '' : ' np') + '">' + (x.o.ph ? '<img data-fximg="' + esc(x.o.ph) + '" alt="">' : '') + '<div class="fxs-t"><b>' + (x.o.hot ? '<i class="un-hot">فوری</i> ' : '') + esc(x.o.t) + '</b><small>' + esc([x.o.af ? 'پس از تحویل' : '', x.o.cat, x.o.ctr, toFa(x.o.d || ''), x.o.by].filter(Boolean).join(' · ')) + (x.o.due ? ' · <span class="' + (late ? 'un-late' : '') + '">مهلت ' + esc(toFa(x.o.due)) + '</span>' : '') + '</small>' + (x.o.n ? '<small>پیگیری مالک: ' + esc(x.o.n) + '</small>' : '') + '</div>'
        + (ro ? '<span class="rg-st ' + st[2] + '">' + st[1] + '</span>' : '<div class="fxs-st">' + FX_SNAG_ST.map(s => '<button type="button" class="' + (s[0] === x.o.st ? 'on ' + s[2] : '') + '" data-fxsst="' + esc(x.id) + '|' + s[0] + '">' + s[1] + '</button>').join('') + '</div>') + '</div>'; };
    const req = q => '<div class="un-q"><b>' + (q.hot ? '<i class="un-hot">فوری</i> ' : '') + esc(q.txt) + '</b><small>' + esc([q.re ? 'پیگیری درخواست قبلی' : '', q.cat, q.by, toFa(q.d || '')].filter(Boolean).join(' · ')) + (q.tel ? ' · ' + unTel(q.tel) : '') + '</small>'
      + (!unCanDo() ? '' : UW.key === q.key ? '<div class="un-qf"><label class="rg-f"><u>پیمانکار مسئول</u><input type="text" data-unf="ctr" list="contractorList" placeholder="می‌توانید بعداً تعیین کنید"></label><label class="rg-f"><u>مهلت رفع</u><input type="text" data-unf="due" value="' + esc(faAddDays(todayShamsi(), q.hot ? 2 : 7)) + '" placeholder="۱۴۰۵/۰۸/۱۵"></label><div class="un-qa"><button type="button" class="mini go" data-unok="' + esc(q.key) + '">ثبت</button><button type="button" class="mini" data-unacc="">انصراف</button></div></div>'
        : '<div class="un-qa"><button type="button" class="mini go" data-unacc="' + esc(q.key) + '">پذیرش و سپردن</button><button type="button" class="mini" data-unno="' + esc(q.key) + '">نپذیرفتن</button></div>') + '</div>';
    uiView(B, '<div class="fxs-sum">' + (done ? '<span class="ict l un-ok" aria-hidden="true">' + secI('hov') + '</span>' : '<span class="pv-ring" style="--p:' + pc + '"><b>' + toFa(pc) + '<small>٪</small></b></span>')
        + '<div><b>' + (done ? 'تحویل شد · ' + esc(toFa(I.h.date || '')) : L.length || P.length ? (I.open ? toFa(I.open) + ' ایراد باز' : 'همهٔ ایرادها بسته شد') : 'هنوز ایرادی ثبت نشده') + '</b><small>' + esc([own, done ? unWarT(I.war) : L.length ? toFa(n('fixed')) + ' منتظر تأیید · ' + toFa(n('ok')) + ' از ' + toFa(L.length) + ' تأیید شده' : ''].filter(Boolean).join(' · ')) + '</small></div>'
        + (regCan('reg.hov') && !window.modIsOff('hov') ? '<button type="button" class="mini' + (I.st === 'ready' ? ' go' : '') + '" data-unhov="1">' + (done ? 'برگهٔ تحویل' : I.h ? 'ادامهٔ برگهٔ تحویل' : 'برگهٔ تحویل') + '</button>' : '') + '</div>'
      + (I.req.length ? '<section class="un-s"><h5>درخواست مالک <em>' + toFa(I.req.length) + '</em></h5>' + I.req.map(req).join('') + '</section>' : '')
      + (ro ? '' : '<div class="fxs-new"><input type="text" data-fxsn="t" placeholder="' + (done ? 'ایراد پس از تحویل (مثلاً نشت شیر آشپزخانه)' : 'شرح ایراد (مثلاً ترک کاشی کف آشپزخانه)') + '"><select data-fxsn="cat" data-nons="1" aria-label="دسته">' + FX_SNAG_CAT.map(c => '<option>' + c + '</option>').join('') + '</select><input type="text" data-fxsn="ctr" list="contractorList" placeholder="پیمانکار مسئول"><button type="button" class="xlh-b' + (UW.ph ? ' pri' : '') + '" data-fxsph="1">' + icon(UW.ph ? 'check' : 'camera') + ' عکس' + '</button><button type="button" class="xlh-b pri" data-fxsadd="1">ثبت ایراد</button></div>')
      + (L.length ? '<div class="fxs-l">' + L.map(row).join('') + '</div>' : '')
      + (P.length ? '<div class="fxs-pin"><b>روی نقشهٔ طبقه</b>' + P.map(p => '<button type="button" data-fxsgo="' + esc(p.id) + '"><span>' + esc(p.o.n || p.o.ds || 'ایراد') + '</span><small>' + (fxqSt(p) === 'fixed' ? 'منتظر تأیید' : 'باز') + ' ›</small></button>').join('') + '</div>' : ''));
    fxImgFill(B);
  }
  /* پس از هر تغییر، هر جا که همین واحد دیده می‌شود نو می‌شود */
  const unRe = () => { fxSnagPaint(); try{ regPaint(); }catch(e){} try{ spRender(); }catch(e){} try{ window.wsRefresh(); }catch(e){} };
  /* خبر به کسی که درخواست داده؛ نرسیدنش جلوی کار را نمی‌گیرد */
  const unTell = (who, t, msg) => { if(who && nameKey(who) !== nameKey(activeUserName())) nudgeTo(who, 'تلنگر', t, msg).catch(() => null); };
  /* برگهٔ تحویل همان واحد: باز شدن برگهٔ موجود، یا برگهٔ تازه با اطلاعات کارت واحد */
  async function unHovGo(u){ const x = unHov(u); await regOpen('hov'); if(x) RG.open = x.id; if(!x || x.o.st !== 'done') RG.draft = x ? Object.assign({__id: x.id}, x.o) : Object.assign({u, date: todayShamsi()}, unHovFill(u)); regPaint();
    const el = document.querySelector('#regM ' + (RG.draft ? '.rg-form' : '.rv-pg')); if(el) el.scrollIntoView({block: 'start'}); }
  /* پذیرش درخواست: ایراد تازه، یا باز شدن دوبارهٔ همان ایراد وقتی مالک گفته هنوز درست نشده. شناسهٔ ثابت نمی‌گذارد تلاش دوباره دو ایراد بسازد */
  async function unAccept(q, ctr, due){
    const old = q.re && (fxC.get(FX_SNAG) || []).find(x => x.id === q.re), u = q.id, h = unHov(u);
    await fxPut(FX_SNAG, old ? old.id : 'q' + q.key, old ? Object.assign({}, old.o, {st: 'open', rd: todayShamsi(), rdBy: fxMe(), n: q.txt, due, hot: q.hot ? 1 : 0}, ctr ? {ctr} : {})
      : Object.assign({u, t: q.txt.slice(0, 160), cat: q.cat || '', ctr, due, st: 'open', d: todayShamsi(), by: q.by, src: q.key}, q.hot ? {hot: 1} : {}, h && h.o.st === 'done' ? {af: 1} : {}));
    await sugDecide(q.key, 'done'); unTell(q.by, spUnitLb(u) + ': درخواست شما پذیرفته شد', 'مهلت رسیدگی: ' + toFa(due || 'اعلام می‌شود'));
  }
  async function unClick(e){
    const t = e.target, m = document.getElementById('fxSnagM'); if(!m) return; const u = m.dataset.u, on = a => t.closest('[data-' + a + ']'), v = k => String((m.querySelector(k) || {}).value || '').trim();
    const g = on('fxsgo'); if(g){ const p = fxSnagPins(u).find(x => x.id === g.dataset.fxsgo); if(p){ m.remove(); await fxPinGo(p); } return; }
    if(on('unhov')){ m.remove(); await unHovGo(u); return; }
    const ac = on('unacc'); if(ac){ UW.key = ac.dataset.unacc; fxSnagPaint(); const i = m.querySelector('[data-unok]'); if(i) i.focus({preventScroll: true}); return; }   /* نه روی «پیمانکار»: فهرست پیشنهادش روی مهلت و دکمه‌ها باز می‌شد */
    const ok = on('unok'), no = on('unno'), q = (ok || no) && sugList.find(x => x.key === (ok ? ok.dataset.unok : no.dataset.unno));
    if(q){ let why = ''; const due = ok ? normDate(v('[data-unf="due"]')) : '';
      if(ok && v('[data-unf="due"]') && !due){ showDialog('warn', 'مهلت رفع', 'تاریخ را مثل ۱۴۰۵/۰۸/۱۵ بنویسید.'); return; }
      if(no){ why = await sugAsk('نپذیرفتن درخواست', q.txt, 'دلیل را برای مالک بنویسید؛ همین متن را می‌بیند.', 'ثبت'); if(!why) return; }
      try{ if(ok){ const b = on('unok'); b.disabled = true; try{ await unAccept(q, v('[data-unf="ctr"]').slice(0, 60), due || ''); }finally{ b.disabled = false; } } else { await sugDecide(q.key, 'rejected', why.slice(0, 200)); unTell(q.by, spUnitLb(u) + ': درخواست شما پذیرفته نشد', why.slice(0, 200)); }
        UW.key = ''; shrToast(ok ? 'درخواست پذیرفته و در فهرست ایرادها ثبت شد' : 'پاسخ برای مالک ثبت شد'); unRe(); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } return; }
    const ph = on('fxsph'); if(ph){ const f = await fxPick('image/*'); if(!f) return; ph.textContent = 'در حال بارگذاری…'; try{ UW.ph = await uploadS3Any(f, null, 'snag'); }catch(er){ showDialog('err', 'بارگذاری نشد', friendlyErr(er)); } fxSnagPaint(); return; }
    const ad = on('fxsadd'); if(ad){ const tx = v('[data-fxsn="t"]'); if(!tx){ m.querySelector('[data-fxsn="t"]').focus(); shrToast('شرح ایراد را بنویسید'); return; } const h = unHov(u);
      const o = {u, t: tx.slice(0, 160), cat: v('[data-fxsn="cat"]'), ctr: v('[data-fxsn="ctr"]').slice(0, 60), st: 'open', d: todayShamsi(), by: fxMe()}; if(UW.ph) o.ph = UW.ph; if(h && h.o.st === 'done') o.af = 1;
      ad.disabled = true; try{ await fxPut(FX_SNAG, fxId(), o); UW.ph = ''; m.querySelector('[data-fxsn="t"]').value = ''; shrToast('ایراد ثبت شد'); unRe(); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } ad.disabled = false; return; }
    const sb = on('fxsst'); if(sb){ const [id, st] = sb.dataset.fxsst.split('|'), x = (fxC.get(FX_SNAG) || []).find(y => y.id === id); if(!x || x.o.st === st) return;
      try{ await fxPut(FX_SNAG, id, Object.assign({}, x.o, {st, [st === 'fixed' ? 'fx' : st === 'ok' ? 'okd' : 'rd']: todayShamsi(), [st + 'By']: fxMe()})); if(x.o.src && st === 'fixed') unTell(x.o.by, spUnitLb(u) + ': کار انجام شد', x.o.t); unRe(); }catch(er){ showDialog('err', 'ثبت نشد', friendlyErr(er)); } }
  }

  /* ---- همهٔ واحدها در یک نگاه (بالای «تحویل واحد») و یک خط در کارت واحد ---- */
  function unMapHtml(){
    const F = spFloors().filter(f => (f.units || []).length), n = {done: 0, ready: 0, snag: 0, none: 0}; let rq = 0, all = 0; if(!F.length) return '';
    const R = F.map(f => '<div class="ub-f has-u"><span class="ub-lb">' + esc(f.label) + '</span><span class="ub-us">' + f.units.map(u => { const I = unInfo(u), S = UN_ST[I.st], q = I.req.length; n[I.st]++; all++; rq += q;
      return '<button type="button" class="ub-u st-' + S[1] + '" data-fxgo="snag:' + esc(u) + '" title="' + esc([spUnitLb(u), S[0], I.st === 'done' && I.open ? toFa(I.open) + ' مورد باز' : '', q ? toFa(q) + ' درخواست تازهٔ مالک' : ''].filter(Boolean).join(' · ')) + '"><b>' + esc(toFa(u)) + '</b>' + (I.open ? '<small>' + toFa(I.open) + ' باز</small>' : '') + (q ? '<em aria-hidden="true"></em>' : '') + '</button>'; }).join('') + '</span></div>').join('');
    return '<section class="un-map"><h5>' + toFa(n.done) + ' از ' + toFa(all) + ' واحد تحویل شد' + (rq ? ' <em>' + toFa(rq) + ' درخواست تازهٔ مالک</em>' : '') + '</h5><div class="ub-leg">' + Object.keys(UN_ST).map(k => '<span class="st-' + UN_ST[k][1] + '"><i></i>' + UN_ST[k][0] + ' <b>' + toFa(n[k]) + '</b></span>').join('') + '</div><div class="ub">' + R + '</div></section>';
  }
  /* در کارت واحد: جای خالی همان لحظه، متن پس از خواندن داده */
  window.unCardHtml = u => { if(!(window.spVisible && window.spVisible())) return ''; const id = 'unc' + fxId();
    unLoad().then(() => { const el = document.getElementById(id); if(!el) return; const I = unInfo(u);
      el.innerHTML = '<div class="uc-sh">تحویل</div><button type="button" class="un-c" data-fxgo="snag:' + esc(u) + '"><b>' + UN_ST[I.st][0] + '</b><small>' + esc([I.st === 'done' ? toFa(I.h.date || '') : '', unWarT(I.war), I.open ? toFa(I.open) + ' مورد باز' : '', I.req.length ? toFa(I.req.length) + ' درخواست تازهٔ مالک' : ''].filter(Boolean).join(' · ') || 'ایراد و برگهٔ تحویل این واحد') + '</small><i>›</i></button>'; }).catch(() => null);
    return '<div class="uc-sec" id="' + id + '"></div>'; };

  /* ====== واحد من ======
     برای کسی که نام خودش یا طرفش در کارت واحد «مالک» است: تاریخ تحویل، ضمانت، و درخواست‌هایش با وضعیت هر کدام. فقط واحد خودش. */
  const MU = {u: '', add: 0, re: '', v: {}};
  let unMineC = {k: '', t: 0, L: []};
  function unMine(){ const me = activeUserName(), co = window.extPartyOf(me) || '', k = [me, co, PJ.cur, sp.units.size].join('¦'); if(unMineC.k !== k || Date.now() - unMineC.t > 3000) unMineC = {k, t: Date.now(), L: Array.from(new Set(unitsOfOwner(me).concat(co ? unitsOfOwner(co) : [])))}; return unMineC.L; }
  /* از مرحلهٔ تحویل، یا از وقتی برگهٔ تحویل یکی از واحدهایش هست؛ برگه‌ها فقط برای مالک‌ها و یک بار خوانده می‌شود */
  let unMineAsk = '';
  const unMineOk = () => { const L = unMine(); if(!L.length) return false; if(phNow() === 'handover' || L.some(unHov)) return true;
    if(!fxC.has(REGS.hov.kind) && unMineAsk !== PJ.cur){ unMineAsk = PJ.cur; fxList(REGS.hov.kind).then(() => { if(L.some(unHov)) window.wsRefresh(); }); } return false; };
  async function unMineOpen(u, add){
    const L = unMine(); if(!L.length) return; Object.assign(MU, {u: L.indexOf(u) !== -1 ? u : L[0], add: add ? 1 : 0, re: '', v: {}});
    const m = fxModal('unM', L.length > 1 ? 'واحدهای من' : 'واحد من', 'تحویل، ضمانت و درخواست‌های شما', '<div class="fx-wait">در حال خواندن…</div>'); m.addEventListener('click', unMineClick);
    await unLoad(true); unMinePaint();
  }
  window.unMineOpen = unMineOpen;
  /* وضعیت یک درخواست به زبان مالک */
  function unReqSt(q){ if(q.st === 'open') return ['در انتظار بررسی', 'warn', '']; if(q.st === 'rejected') return ['پذیرفته نشد', 'off', q.note || ''];
    const s = (fxC.get(FX_SNAG) || []).find(x => x.id === (q.re || 'q' + q.key)), o = s && s.o; if(!o || o.st === 'ok') return ['بسته شد', 'ok', o && o.okd ? toFa(o.okd) : ''];
    return o.st === 'fixed' ? ['انجام شد', 'ok', o.fx ? toFa(o.fx) : ''] : ['در دست رسیدگی', 'run', o.due ? 'تا ' + toFa(o.due) : '']; }
  function unMinePaint(){
    const m = document.getElementById('unM'); if(!m) return; const u = MU.u, o = sp.units.get(u) || {}, f = spFloorOf(u), I = unInfo(u), done = I.st === 'done', L = unMine(), Q = unReqs(u), what = done ? 'درخواست رسیدگی' : 'ثبت ایراد';
    const k = (t, v) => '<div><u>' + t + '</u><b>' + v + '</b></div>';
    uiView(m.querySelector('.fx-bd'), (L.length > 1 ? '<div class="un-us" data-ui="seg" role="group" aria-label="واحدهای من">' + L.map(x => '<button type="button" class="' + (x === u ? 'on' : '') + '" aria-pressed="' + (x === u) + '" data-muu="' + esc(x) + '">' + esc(spUnitLb(x)) + '</button>').join('') + '</div>' : '')
      + '<div class="uc-hero st-' + (done ? 'sold' : 'pre') + '"><div class="uc-num"><small>واحد</small><b>' + esc(toFa(u)) + '</b></div><div class="uc-hm"><span class="uc-st"><i></i>' + (done ? 'تحویل شد' : I.h ? 'در حال تحویل' : 'هنوز تحویل نشده') + '</span><b>' + esc([o.tp, o.ty].filter(Boolean).join(' · ') || (f ? f.label : '')) + '</b><small>' + esc(done ? unWarT(I.war) || 'مدت ضمانت ثبت نشده' : 'پس از تحویل، تاریخ و ضمانت این‌جا می‌آید') + '</small></div></div>'
      + '<div class="uc-ks un-ks">' + k('متراژ', o.area ? esc(toFa(o.area)) + '<small> m²</small>' : '—') + k('طبقه', esc(f ? f.label : '—')) + k('تاریخ تحویل', done && I.h.date ? esc(toFa(I.h.date)) : '—') + '</div>'
      + (MU.add ? '<div class="rg-form un-form"><div class="rg-fh"><b>' + (MU.re ? 'هنوز درست نشده' : what) + '</b><button type="button" class="mini" data-muadd="0">انصراف</button></div><div class="rg-grid"><label class="rg-f w2"><u>چه شده؟ <i>*</i></u><textarea rows="3" data-muf="txt" maxlength="400" placeholder="مثلاً شیر آشپزخانه چکه می‌کند">' + esc(MU.v.txt || '') + '</textarea></label>'
          + (MU.re ? '' : '<label class="rg-f"><u>مربوط به</u><select data-muf="cat" data-nons="1">' + FX_SNAG_CAT.map(c => '<option' + (c === (MU.v.cat || 'سایر') ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></label>')
          + '<label class="rg-f"><u>تلفن هماهنگی</u><input type="text" inputmode="tel" dir="ltr" data-muf="tel" value="' + esc(MU.v.tel != null ? MU.v.tel : unOwnTel(activeUserName())) + '"></label><label class="rg-f rg-bool"><input type="checkbox" data-muf="hot"' + (MU.v.hot ? ' checked' : '') + '><span>فوری است (نشت آب، برق یا گاز)</span></label></div><div class="rg-fa"><button type="button" class="mini go" data-musend="1">فرستادن</button></div></div>'
        : '<button type="button" class="mini go un-add" data-muadd="1">' + what + '</button>')
      + (Q.length ? '<section class="un-s"><h5>درخواست‌های من <em>' + toFa(Q.length) + '</em></h5>' + Q.map(q => { const s = unReqSt(q), sn = q.re || 'q' + q.key, last = !Q.some(y => y.st === 'open' && y.re === sn);
          return '<div class="un-q"><b>' + esc(q.txt) + '</b><small>' + esc([q.cat, toFa(q.d || '')].filter(Boolean).join(' · ')) + '</small><div class="un-qs"><span class="rg-st ' + s[1] + '">' + s[0] + '</span>' + (s[2] ? '<small>' + esc(s[2]) + '</small>' : '') + (q.st === 'done' && s[1] === 'ok' && last ? '<button type="button" class="mini" data-mure="' + esc(sn) + '">هنوز درست نشده</button>' : '') + '</div></div>'; }).join('') + '</section>'
        : MU.add ? '' : '<div class="fx-e">' + (done ? 'هنوز درخواستی نفرستاده‌اید. اگر چیزی خراب شد، از همین‌جا خبر بدهید.' : 'اگر هنگام بازدید ایرادی دیدید، همین‌جا ثبت کنید.') + '</div>'));
  }
  const unMineRead = m => m.querySelectorAll('[data-muf]').forEach(i => { MU.v[i.dataset.muf] = i.type === 'checkbox' ? i.checked : i.value.trim(); });
  async function unMineClick(e){
    const t = e.target, m = document.getElementById('unM'), on = a => t.closest('[data-' + a + ']'); if(!m) return;
    const uu = on('muu'); if(uu){ Object.assign(MU, {u: uu.dataset.muu, add: 0, re: '', v: {}}); unMinePaint(); return; }
    const ad = on('muadd'), re = on('mure'); if(ad || re){ Object.assign(MU, {add: re || ad.dataset.muadd === '1' ? 1 : 0, re: re ? re.dataset.mure : '', v: {}}); unMinePaint(); const i = m.querySelector('[data-muf="txt"]'); if(i){ i.focus(); i.scrollIntoView({block: 'center'}); } return; }
    const sn = on('musend'); if(!sn) return; unMineRead(m); if(!MU.v.txt){ m.querySelector('[data-muf="txt"]').focus(); shrToast('بنویسید چه شده'); return; }
    const me = activeUserName(), o = {k: 'unit', id: String(MU.u), t: spUnitLb(MU.u), txt: MU.v.txt.slice(0, 400), cat: MU.re ? '' : MU.v.cat || '', tel: (MU.v.tel || '').slice(0, 20), by: me, at: new Date().toISOString(), d: todayShamsi(), st: 'open', p: window.extPartyOf(me) || ''}, key = 's' + fxId();
    if(MU.v.hot) o.hot = 1; if(MU.re) o.re = MU.re; sn.disabled = true;
    try{ await kxListAdd(SUG_KIND, key + '¦' + JSON.stringify(o)); sugList.unshift(Object.assign({key}, o)); Object.assign(MU, {add: 0, re: '', v: {}}); unMinePaint(); shrToast('فرستاده شد؛ نتیجه همین‌جا دیده می‌شود');
      try{ (window.pjAdminsCur ? window.pjAdminsCur() : []).forEach(a => unTell(a, 'درخواست تازهٔ مالک · ' + o.t, o.txt)); }catch(er){} }
    catch(er){ sn.disabled = false; showDialog('err', 'فرستاده نشد', friendlyErr(er)); }
  }
