  /* ====== کارت مالک: فرم‌ها ======
     هر دکمهٔ کارت data-ckogo="کار:شناسه" است و کارش در CKO_GO. پیش از نوشتن، آخرین نسخه از سرور خوانده می‌شود تا تغییر نفر دیگر پاک نشود. */
  const ckoErr = e => showDialog('err', 'ثبت نشد', friendlyErr(e)), ckoBy = () => ({by: activeUserName(), at: normDate(todayShamsi())});
  const ckoUp = async f => { try{ f = await upPrep(f); }catch(e){} return upEnqueue(() => upTry(f, null, 'owner')); };
  const ckoDone = t => { ckoSync(); if(t) shrToast(t); };
  const ckoNew = async (kind, o, t) => { const id = fxId(); await fxPut(kind, id, Object.assign(o, ckoBy())); ckoDone(t); return id; };
  async function ckoSet(kind, id, f, t){ if(navigator.onLine) await fxList(kind, true); const x = (fxC.get(kind) || []).find(y => y.id === id); if(!x) throw new Error('این مورد دیگر نیست؛ شاید کس دیگری حذفش کرده.'); const o = Object.assign({}, x.o); f(o); await fxPut(kind, id, o); ckoDone(t); }
  async function ckoDel(kind, id, title, text){ if(!await askConfirm(title, text, 'حذف')) return false; await fxPut(kind, id, null); ckoDone('حذف شد'); return true; }
  /* مشخصات واحد که مال خودِ واحد است (پارکینگ، انباری، تاریخ تحویل) در «کارت واحد» می‌ماند */
  async function ckoUnit(u, x){ const o = Object.assign({}, sp.units.get(u) || {}, x); Object.keys(o).forEach(k => { if(o[k] === '' || o[k] == null) delete o[k]; }); await spSaveRow(SP_UNIT_KIND, u, JSON.stringify(o)); sp.units.set(u, o); ckT(() => spRender()); }
  /* چند حساب یا چند واحد: از کدام؟ تک باشد پرسیده نمی‌شود */
  const ckoF = () => ckc.f.k === '-' ? '' : ckc.f.k || null;   /* حسابی که در زبانهٔ پرداخت‌ها انتخاب شده */
  const ckoPk = (D, k) => { const f = ckoF(), L = k === 'b' ? D.B.map(b => [b.u, b.t]) : D.U.map(d => [d.u, d.name]); return {f: L.length > 1 ? [{k: 'u', t: k === 'b' ? 'حساب' : 'واحد', opts: L.map(x => x[1]), v: (L.find(x => x[0] === f) || L[0])[1]}] : [], of: r => (L.find(x => x[1] === r.x.u) || L[0] || [''])[0]}; };
  const ckoBk = (D, u) => D.B.find(b => b.u === u) || D.B[0];

  /* ---- پیام به مالک ---- با حساب کاربری در خود سامانه می‌رسد؛ بی‌حساب، متن آمادهٔ پیامک کپی می‌شود */
  async function ckoSend(D, title, text, log){
    const acc = D.acc, r = await askForm(title, {kind: 'area', v: text, label: 'متن', need: 1, needT: 'متن را بنویسید.', sub: acc ? 'برای ' + acc : D.name + ' حساب کاربری ندارد؛ متن کپی می‌شود تا با پیامک یا پیام‌رسان بفرستید.', ok: acc ? 'فرستادن' : 'کپی متن'}); if(!r) return false;
    if(acc){ if(!await nudgeMany([acc], 'تلنگر', title, r.v, '')) throw new Error(friendlyErr(lastServerError || 'پیام فرستاده نشد.')); }
    else try{ await navigator.clipboard.writeText(r.v); }catch(e){ showDialog('ok', title, r.v); }
    if(log) await ckoNew(CKO_LOG, Object.assign({n: D.name, d: normDate(todayShamsi())}, log)); shrToast(acc ? 'برای ' + acc + ' فرستاده شد' : 'متن کپی شد'); return true;
  }
  /* گزارش پیشرفت به زبان مالک */
  function ckoReport(D){
    return 'سلام، گزارش پیشرفت ' + ckDay(todayShamsi()) + ':\n' + D.U.map(d => { const run = d.T.filter(x => x.p > 0 && x.p < 100), nx = d.T.filter(x => !x.p).slice(0, 2), L = [d.name + (d.st === 'done' ? ' تحویل شده است.' : d.p != null ? ': ' + ckPc(d.p) + ' انجام شده.' : ': هنوز پیشرفتی ثبت نشده.')];
      if(d.st !== 'done'){ if(run.length) L.push('در جریان: ' + run.map(x => x.s + ' ' + ckPc(x.p)).join('، ')); if(nx.length) L.push('بعدی: ' + nx.map(x => x.s).join('، ')); if(d.end) L.push('تحویل: ' + ckDay(d.end)); } return L.join('\n'); }).join('\n\n');
  }

  const CKO_HOW = ['حواله', 'چک', 'کارت‌خوان', 'نقد', 'تهاتر'], CKO_LK = {'تماس': 'tel', 'بازدید': 'see', 'جلسه': 'mt', 'پیام': 'msg'};
  const CKO_STG = ['پیش‌پرداخت', 'پایان اسکلت', 'پایان سفت‌کاری', 'پایان نما', 'پایان نازک‌کاری', 'هنگام تحویل', 'انتقال سند'];
  const CKO_GO = {
    /* ---- واحد ---- */
    unit: async D => { const L = spFloors().flatMap(f => f.units || []).filter(u => !spSplit((sp.units.get(String(u)) || {}).own).length).map(String); if(!L.length){ showDialog('warn', 'واحد بی‌مالک نیست', 'همهٔ واحدها مالک دارند. برای تغییر مالک، کارت همان واحد را باز کنید.'); return; }
      const r = await askForm('ثبت واحد برای مالک', {kind: 'none', sub: D.name, ok: 'ثبت', more: [{k: 'u', t: 'واحد', opts: L.map(spUnitLb)}, {k: 'st', t: 'وضعیت فروش', opts: ['فروخته‌شده', 'پیش‌فروش', 'رزرو'], v: 'فروخته‌شده'}]}); if(!r) return;
      await ckoUnit(L.find(u => spUnitLb(u) === r.x.u), {own: D.name, st: SP_ST.find(s => s[1] === r.x.st)[0]}); ckcOpen(D.name, 'all', 'own'); shrToast(r.x.u + ' به نام ' + D.name + ' ثبت شد'); },
    info: async (D, u) => { const o = sp.units.get(u) || {}, r = await askForm('مشخصات واحد', {kind: 'none', sub: spUnitLb(u), ok: 'ذخیره', more: [{k: 'hd', t: 'تاریخ تحویل در قرارداد', kind: 'date', v: o.hd || ''}, {k: 'pk', t: 'پارکینگ', v: o.pk || ''}, {k: 'sg', t: 'انباری', v: o.sg || ''}]}); if(!r) return; await ckoUnit(u, r.x); ckoDone('ذخیره شد'); },
    /* ---- پول ---- */
    deal: async (D, u) => { const b = ckoBk(D, u), o = b.deal, r = await askForm(b.u ? 'قرارداد خرید' : 'آوردهٔ سهم', {kind: 'none', sub: b.t, ok: 'ذخیره', more: [{k: 'pr', t: b.u ? 'قیمت (ریال)' : 'مبلغ آورده (ریال)', kind: 'money', need: 1, v: b.price ? String(b.price) : ''}, {k: 'b', t: 'تاریخ قرارداد', kind: 'date', v: o.b || ''}].concat(b.u ? [{k: 'dt', t: 'انتقال سند', v: o.dt || '', list: 'ckoDeed'}] : [])}); if(!r) return;
      const v = Object.assign({u: b.u, k: 'deal', pr: +r.x.pr, b: r.x.b, dt: r.x.dt || ''}, b.u ? {} : {n: D.name}); if(o.id) await ckoSet(CKO_PAY, o.id, y => Object.assign(y, v), 'ذخیره شد'); else await ckoNew(CKO_PAY, v, 'ذخیره شد'); },
    plan: async (D, u) => { const b = ckoBk(D, u), hd = b.u ? (D.U.find(d => d.u === b.u) || {}).end : '', r = await askForm('برنامهٔ قسط‌ها', {kind: 'none', sub: b.t, ok: 'ساختن قسط‌ها', test: (v, x) => +x.adv + +x.end > +x.pr ? 'پیش‌پرداخت و پرداخت هنگام تحویل با هم از قیمت بیشتر است.' : '', more: [{k: 'pr', t: 'قیمت کل (ریال)', kind: 'money', need: 1, v: b.price ? String(b.price) : ''}, {k: 'b', t: 'تاریخ قرارداد', kind: 'date', need: 1, v: b.deal.b || normDate(todayShamsi())}, {k: 'adv', t: 'پیش‌پرداخت (ریال)', kind: 'money'}, {k: 'n', t: 'تعداد قسط ماهانه', kind: 'num', v: '6'}, {k: 'end', t: 'پرداخت هنگام تحویل (ریال)', kind: 'money'}, {k: 'hd', t: 'تاریخ تحویل', kind: 'date', v: hd || ''}]}); if(!r) return;
      const x = r.x, L = splitPlan({price: +x.pr, date: x.b, adv: +x.adv, n: Math.min(60, +x.n || 0), end: +x.end, last: x.hd}), base = Object.assign({u: b.u}, b.u ? {} : {n: D.name});
      if(b.deal.id) await ckoSet(CKO_PAY, b.deal.id, y => Object.assign(y, {pr: +x.pr, b: x.b})); else await fxPut(CKO_PAY, fxId(), Object.assign({k: 'deal', pr: +x.pr, b: x.b}, base, ckoBy()));
      for(const y of L) await fxPut(CKO_PAY, fxId(), Object.assign({k: 'inst', t: y.t, d: y.d, a: y.a}, y.no ? {no: y.no} : {}, base, ckoBy())); ckoDone(toFa(L.length) + ' قسط ساخته شد؛ هر کدام با کلیک تغییر می‌کند'); },
    inst: async (D, id) => { const x = ckoRows(CKO_PAY, o => o.k === 'inst').find(y => y.id === id) || {}, k = ckoPk(D, 'b'), r = await askForm(x.id ? 'قسط' : 'قسط تازه', {kind: 'line', top: 1, label: 'عنوان یا مرحلهٔ ساخت', list: 'ckoStage', v: (x.t || '') + (x.no ? ' ' + x.no : ''), need: 1, needT: 'عنوان قسط را بنویسید.', ok: x.id ? 'ذخیره' : 'ثبت قسط', more: (x.id ? [] : k.f).concat([{k: 'a', t: 'مبلغ (ریال)', kind: 'money', need: 1, v: x.a ? String(x.a) : ''}, {k: 'd', t: 'موعد', kind: 'date', v: x.d || ''}], x.id ? [{k: 'x', t: 'این قسط', opts: ['بماند', 'حذف شود']}] : [])}); if(!r) return;
      if(r.x.x === 'حذف شود'){ await fxPut(CKO_PAY, x.id, null); return ckoDone('قسط حذف شد؛ رسیدها سر جایشان ماند'); } const v = {t: r.v.slice(0, 60), a: +r.x.a, d: r.x.d}; if(x.id) return ckoSet(CKO_PAY, x.id, y => { Object.assign(y, v); delete y.no; }, 'ذخیره شد'); const u = k.of(r); return ckoNew(CKO_PAY, Object.assign({k: 'inst', u}, u ? {} : {n: D.name}, v), 'قسط ثبت شد'); },
    rec: async (D, arg) => { const k = ckoPk(D, 'b'), b0 = arg && D.B.find(b => b.P.L.some(x => x.id === arg)) || ckoBk(D, ckoF()), open = b0.P.L.filter(x => x.rest > 0), cur = open.find(x => x.id === arg) || open[0], AU = 'به ترتیب موعد'; if(k.f.length) k.f[0].v = b0.t;
      const r = await askForm('ثبت پرداخت', {kind: 'none', sub: D.name, ok: 'ثبت پرداخت', file: 'عکس رسید یا چک', more: k.f.concat([{k: 'a', t: 'مبلغ (ریال)', kind: 'money', need: 1, v: cur ? String(cur.rest) : ''}, {k: 'd', t: 'تاریخ', kind: 'date', need: 1, v: normDate(todayShamsi())}], k.f.length < 1 && open.length ? [{k: 'i', t: 'بابت', opts: [AU].concat(open.map(x => x.t)), v: arg && cur ? cur.t : AU}] : [], [{k: 'how', t: 'روش', opts: CKO_HOW, v: CKO_HOW[0]}, {k: 'w', t: 'شمارهٔ پیگیری یا چک (اختیاری)'}])}); if(!r) return;
      const u = k.of(r), q = u === b0.u && open.find(x => x.t === r.x.i), f = r.file ? await ckoUp(r.file) : ''; return ckoNew(CKO_PAY, Object.assign({k: 'rec', u, a: +r.x.a, d: r.x.d, how: r.x.how, w: r.x.w}, u ? {} : {n: D.name}, q ? {i: q.id} : arg && u === b0.u && cur ? {i: cur.id} : {}, f ? {f} : {}), 'پرداخت ثبت شد'); },
    rdel: (D, id) => { const r = ckoRows(CKO_PAY, o => o.k === 'rec').find(x => x.id === id); return r && ckoDel(CKO_PAY, id, 'حذف پرداخت', 'پرداخت ' + toFa(ckoT(shTmn(r.a / 10))) + '، ' + ckDay(r.d) + ' از حساب برداشته شود؟'); },
    due: (D, id) => { const b = D.B.find(y => y.P.L.some(x => x.id === id)), x = b && b.P.L.find(y => y.id === id); return x && ckoSend(D, 'یادآوری قسط', 'سلام، ' + (x.st === 'late' ? 'موعد «' + x.t + '» ' + b.t + ' ' + toFa(-x.n) + ' روز پیش بود' : 'موعد «' + x.t + '» ' + b.t + (x.d ? ' ' + ckDay(x.d) + ' است' : ' نزدیک است')) + '. مبلغ: ' + ckoT(shTmn(x.rest / 10)) + '.', {k: 'msg', u: b.u, t: 'یادآوری ' + x.t}); },
    /* ---- انتخاب‌ها ---- */
    pick: async D => { const k = ckoPk(D, 'u'), r = await askForm('انتخاب تازه', {kind: 'line', top: 1, label: 'چه چیزی را مالک انتخاب می‌کند؟', list: 'ckoPick', ph: 'مثلاً کف پذیرایی', need: 1, needT: 'نام انتخاب را بنویسید.', ok: 'ثبت', more: k.f.concat([{k: 'o', t: 'گزینه‌ها، با «،» از هم جدا'}, {k: 'due', t: 'آخرین مهلت (خالی: ' + toFa(CKO_LEAD) + ' روز پیش از شروع کار)', kind: 'date'}])}); if(!r) return;
      const u = k.of(r), d = D.U.find(x => x.u === u); const id = await ckoNew(CKO_SEL, {u, k: 'c', t: r.v.slice(0, 60), due: r.x.due || ckoDue(d, r.v), op: spSplit(r.x.o).slice(0, 6).map(n => ({n: n.slice(0, 40)}))}); ckoSelOpen(id); },
    picks: async (D, u) => { const d = D.U.find(x => x.u === u) || D.U[0], has = ckoPicks(d.u).map(x => normName(x.t)), L = CKO_USE.map(x => x[0]).slice(0, 5).filter(t => !has.includes(normName(t))); for(const t of L) await fxPut(CKO_SEL, fxId(), Object.assign({u: d.u, k: 'c', t, due: ckoDue(d, t), op: []}, ckoBy())); ckoDone('فهرست آماده شد؛ برای هر کدام گزینه و عکس بگذارید'); },
    ask: async D => { const L = D.wait.filter(x => x.op.length); if(!L.length){ showDialog('warn', 'گزینه‌ای برای فرستادن نیست', 'اول برای یکی از انتخاب‌ها دست‌کم یک گزینه بگذارید.'); return; }
      if(!await ckoSend(D, 'انتخاب مصالح واحد', 'سلام، لطفاً این‌ها را انتخاب کنید:\n' + L.map(x => x.t + ' (' + x.op.map(o => o.n).join('، ') + ')' + (x.due ? '، تا ' + ckDay(x.due) : '')).join('\n') + (D.acc ? '\nدر «میز کار ← واحد من» می‌توانید عکس‌ها را ببینید و انتخاب کنید.' : ''), {k: 'msg', t: 'فرستادن ' + toFa(L.length) + ' انتخاب', u: ''})) return; for(const x of L) await ckoSet(CKO_SEL, x.id, o => { o.sent = normDate(todayShamsi()); }); },
    sel: (D, id) => ckoSelOpen(id),
    ok: (D, id) => { const x = D.C.find(y => y.id === id); return x && x.ask && ckoSelPick(x, x.ask.y); },
    wish: async (D, id) => { const x = D.CX.find(y => y.id === id) || {}, k = ckoPk(D, 'u'), S = Object.keys(CKO_XS), r = await askForm(x.id ? 'خواستهٔ مالک' : 'خواستهٔ خارج از نقشه', {kind: 'line', top: 1, label: 'مالک چه می‌خواهد؟', v: x.t || '', ph: 'مثلاً دیوار شیشه‌ای خواب ۱', need: 1, needT: 'خواسته را بنویسید.', ok: x.id ? 'ذخیره' : 'ثبت', more: (x.id ? [] : k.f).concat([{k: 'c', t: 'برآورد هزینه (ریال)', kind: 'money', v: x.c ? String(x.c) : ''}, {k: 'dy', t: 'چند روز به کار اضافه می‌کند', kind: 'num', v: x.dy || ''}, {k: 'st', t: 'وضعیت', opts: S.map(s => CKO_XS[s][0]), v: CKO_XS[x.st || 'ask'][0]}])}); if(!r) return;
      let st = S.find(s => CKO_XS[s][0] === r.x.st); if(st === 'ask' && +r.x.c) st = 'price'; const v = {t: r.v.slice(0, 120), c: +r.x.c || 0, dy: +r.x.dy || 0, st}; if(x.id) await ckoSet(CKO_SEL, x.id, o => Object.assign(o, v), 'ذخیره شد'); else await ckoNew(CKO_SEL, Object.assign({u: k.of(r), k: 'x', d: normDate(todayShamsi())}, v), 'خواسته ثبت شد'); },
    /* ---- رابطه ---- */
    rep: D => ckoSend(D, 'گزارش پیشرفت', ckoReport(D), {k: 'rep', t: D.U.length === 1 ? D.U[0].name : ''}),
    log: async D => { const r = await askForm('ثبت گفت‌وگو', {kind: 'area', label: 'چه گفته شد؟', need: 1, needT: 'یک جمله بنویسید.', sub: D.name, more: [{k: 'k', t: 'نوع', opts: Object.keys(CKO_LK)}, {k: 'd', t: 'تاریخ', kind: 'date', need: 1, v: normDate(todayShamsi())}, {k: 'nx', t: 'پیگیری بعدی (اختیاری)', kind: 'date'}]}); if(!r) return;
      const t = r.v.slice(0, 300); if(r.x.nx) await fxPut(CKO_LOG, fxId(), Object.assign({n: D.name, k: 'tel', t: 'پیگیری: ' + t.slice(0, 80), d: r.x.nx, st: 'plan'}, ckoBy())); return ckoNew(CKO_LOG, {n: D.name, k: CKO_LK[r.x.k], t, d: r.x.d}, 'ثبت شد'); },
    see: async D => { const k = ckoPk(D, 'u'), r = await askForm('قرار بازدید', {kind: 'line', top: 1, label: 'موضوع', v: D.st === 'near' ? 'بازدید پیش از تحویل' : 'بازدید از واحد', need: 1, sub: D.name, ok: 'ثبت قرار', more: k.f.concat([{k: 'd', t: 'روز', kind: 'date', need: 1, v: normDate(faAddDays(todayShamsi(), 3))}, {k: 'h', t: 'ساعت', v: '۱۰:۰۰'}])}); if(!r) return;
      await ckoNew(CKO_LOG, {n: D.name, u: k.of(r), k: 'see', t: r.v.slice(0, 120), d: r.x.d, h: toEn(r.x.h).slice(0, 5), st: 'plan'}, 'قرار ثبت شد'); if(D.acc) unTell(D.acc, r.v, 'قرار ' + ckDay(r.x.d) + (r.x.h ? '، ساعت ' + toFa(r.x.h) : '')); },
    met: async (D, id) => { const r = await askForm('نتیجهٔ قرار', {kind: 'area', label: 'چه شد؟', sub: (D.plan.find(x => x.id === id) || {}).t || '', more: [{k: 'x', t: 'قرار', opts: ['انجام شد', 'لغو شد']}]}); if(!r) return; if(r.x.x === 'لغو شد'){ await fxPut(CKO_LOG, id, null); return ckoDone('قرار لغو شد'); } return ckoSet(CKO_LOG, id, o => { o.st = 'done'; o.d = normDate(todayShamsi()); if(r.v) o.r = r.v.slice(0, 300); }, 'ثبت شد'); }
  };
  /* پیشنهادهای نوشتن در فرم‌ها */
  const ckoLists = () => [['ckoStage', CKO_STG], ['ckoPick', CKO_USE.map(x => x[0])], ['ckoDeed', ['پس از تحویل', 'هنگام تحویل', 'پس از تسویهٔ کامل', 'انجام شد']]].forEach(x => { if(!document.getElementById(x[0])){ const d = document.createElement('datalist'); d.id = x[0]; d.innerHTML = x[1].map(v => '<option value="' + esc(v) + '">').join(''); document.body.appendChild(d); } });

  /* ====== پنجرهٔ یک انتخاب ====== تیم گزینه و عکس می‌گذارد و انتخاب نهایی را ثبت می‌کند؛ مالک (از «واحد من») گزینهٔ دلخواهش را می‌فرستد */
  const ckoSelBy = id => { const x = ckoRows(CKO_SEL, o => o.k === 'c').find(y => y.id === id); return x && ckoPicks(x.u).find(y => y.id === id); };
  /* گزینه: عکس اگر دارد، وگرنه نامش */
  const ckoSw = (o, cls, at) => { const t = o.ph ? '<img data-fximg="' + esc(o.ph) + '" alt="">' : '<span>' + esc(toFa(o.n)) + '</span>'; return '<' + (at ? 'button type="button"' + at : 'i') + ' class="s ' + cls + '" title="' + esc(toFa(o.n)) + '"' + (at ? ' aria-label="' + esc(toFa(o.n)) + '"' : '') + '>' + t + '</' + (at ? 'button' : 'i') + '>'; };
  function ckoSelOpen(id){ const x = ckoSelBy(id); if(!x) return; const m = fxModal('ckoS', esc(x.t), esc(spUnitLb(x.u)), '', 1); m.dataset.id = id; m.addEventListener('click', ckoSelClick); ckoSelPaint(); }
  function ckoSelPaint(){
    const m = document.getElementById('ckoS'); if(!m) return; const x = ckoSelBy(m.dataset.id), ed = ckoEdS(); if(!x){ m.remove(); return; }
    const card = (o, i) => { const on = x.y === i, want = x.ask && x.ask.y === i;
      return '<div class="cko-o' + (on ? ' on' : '') + '">' + (ed && !o.ph ? '<button type="button" class="p" data-ckos="ph:' + i + '">' + icon('camera') + '<small>عکس بگذارید</small></button>' : '<div class="p">' + (o.ph ? '<img data-fximg="' + esc(o.ph) + '" data-full="1" alt="' + esc(o.n) + '">' : icon('image')) + '</div>')
        + '<b>' + esc(toFa(o.n)) + '</b><small>' + (+o.c ? ckoM(o.c) + ' اضافه' : 'بدون هزینهٔ اضافه') + '</small>'
        + (on ? '<em class="g">' + icon('check') + 'انتخاب شد</em>' : want ? '<em class="a">' + (ed ? 'مالک این را خواست' : 'فرستاده شد، منتظر تأیید') + '</em>' : '') + '<div class="b">' + (on ? '' : ed ? ckBtn(want ? 'تأیید' : 'انتخاب', ' data-ckos="y:' + i + '"', want) : x.y == null && !want ? ckBtn('همین را می‌خواهم', ' data-ckos="want:' + i + '"', 1) : '')
        + (ed ? '<button type="button" class="ckc-bt i" data-ckos="ed:' + i + '" aria-label="ویرایش گزینه" title="ویرایش">' + icon('pencil-simple') + '</button>' : '') + '</div></div>'; };
    const late = x.y == null && x.n != null && x.n < 0;
    uiView(m.querySelector('.fx-bd'), '<div class="cko-w"><p class="' + (late ? 'r' : '') + '">' + (x.y != null ? 'انتخاب مالک، ' + ckDay(x.yd) : x.due ? (late ? toFa(-x.n) + ' روز از مهلت گذشته' : 'تا ' + ckDay(x.due) + '، ' + (x.n ? toFa(x.n) + ' روز مانده' : 'امروز آخرین روز')) : 'مهلتی تعیین نشده') + '</p>'
      + (x.op.length ? '<div class="cko-os">' + x.op.map(card).join('') + '</div>' : ckNone('هنوز گزینه‌ای نیست', ed ? 'دو یا سه گزینه با عکس بگذارید تا مالک از میانشان انتخاب کند.' : ''))
      + (ed ? '<div class="cko-f">' + (x.op.length < 6 ? ckBtn(icon('plus') + 'گزینهٔ تازه', ' data-ckos="add:"', !x.op.length) : '') + ckBtn('مهلت', ' data-ckos="due:"') + (x.y != null ? ckBtn('برداشتن انتخاب', ' data-ckos="undo:"') : '') + ckBtn('حذف', ' data-ckos="del:"') + '</div>' : '') + '</div>'); fxImgFill(m);
  }
  /* ثبت انتخاب نهایی؛ خواستهٔ باز مالک برای همین مورد بسته می‌شود */
  async function ckoSelPick(x, i){ const o = x.op[i]; if(!o) return; await ckoSet(CKO_SEL, x.id, y => { y.y = i; y.yd = normDate(todayShamsi()); }); const Q = sugList.filter(q => q.k === 'unitsel' && q.sel === x.id && q.st === 'open'); for(const q of Q) await sugDecide(q.key, 'done'); ckoDone('«' + o.n + '» ثبت شد');
    spSplit((sp.units.get(x.u) || {}).own).map(ckoAcc).filter(Boolean).forEach(a => unTell(a, x.t + ' ثبت شد', spUnitLb(x.u) + ': ' + o.n)); }
  async function ckoSelClick(e){
    const b = e.target.closest('[data-ckos]'), m = document.getElementById('ckoS'); if(!b || !m) return; const x = ckoSelBy(m.dataset.id), [k, a] = b.dataset.ckos.split(':'), i = +a, put = (f, t) => ckoSet(CKO_SEL, x.id, f, t); if(!x) return; b.disabled = true;
    try{
      if(k === 'want'){ const me = activeUserName(), o = {k: 'unitsel', id: x.u, sel: x.id, on: x.op[i].n, t: spUnitLb(x.u), txt: x.t + ': ' + x.op[i].n, by: me, at: new Date().toISOString(), d: todayShamsi(), st: 'open', p: window.extPartyOf(me) || ''}, key = 's' + fxId(); await kxListAdd(SUG_KIND, key + '¦' + JSON.stringify(o)); sugList.unshift(Object.assign({key}, o)); ckoDone('فرستاده شد؛ پس از تأیید تیم پروژه قطعی می‌شود'); ckT(() => window.pjAdminsCur().forEach(n => unTell(n, 'انتخاب مالک، ' + o.t, o.txt))); }
      if(k === 'y') await ckoSelPick(x, i);
      if(k === 'ph'){ const f = await fxPick('image/*'); if(f){ shrToast('عکس فرستاده می‌شود…'); const u = await ckoUp(f); await put(o => { o.op = o.op.map((y, j) => j === i ? Object.assign({}, y, {ph: u}) : y); }, 'عکس ثبت شد'); } }
      if(k === 'add' || k === 'ed'){ const o = k === 'ed' ? x.op[i] : {}, r = await askForm(k === 'ed' ? 'گزینه' : 'گزینهٔ تازه', {kind: 'line', top: 1, label: 'نام', v: o.n || '', ph: 'مثلاً سنگ کرم', need: 1, needT: 'نام گزینه را بنویسید.', sub: x.t, ok: 'ذخیره', file: o.ph ? 'عوض کردن عکس' : 'عکس', more: [{k: 'c', t: 'هزینهٔ اضافه (ریال، اگر دارد)', kind: 'money', v: o.c ? String(o.c) : ''}].concat(k === 'ed' && x.y !== i ? [{k: 'x', t: 'این گزینه', opts: ['بماند', 'حذف شود']}] : [])});
        if(r){ const ph = r.file ? await ckoUp(r.file) : o.ph, v = Object.assign({n: r.v.slice(0, 40)}, +r.x.c ? {c: +r.x.c} : {}, ph ? {ph} : {}); await put(y => { const L = (y.op || []).slice(); if(k === 'add') L.push(v); else if(r.x.x === 'حذف شود'){ L.splice(i, 1); if(y.y > i) y.y--; } else L[i] = v; y.op = L; }, 'ذخیره شد'); } }
      if(k === 'due'){ const r = await askForm('آخرین مهلت انتخاب', {kind: 'date', v: x.due || '', sub: x.t, ok: 'ذخیره'}); if(r) await put(o => { o.due = r.v; }, 'ذخیره شد'); }
      if(k === 'undo') await put(o => { delete o.y; delete o.yd; }, 'انتخاب برداشته شد');
      if(k === 'del' && await askConfirm('حذف «' + x.t + '»', 'این انتخاب با همهٔ گزینه‌ها و عکس‌هایش حذف شود؟', 'حذف')){ await fxPut(CKO_SEL, x.id, null); ckoDone('حذف شد'); }
    }catch(er){ ckoErr(er); } b.disabled = false;
  }
