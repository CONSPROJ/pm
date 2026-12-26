  /* ====== کارت دستگاه: داده ======
     دستگاه و سابقه‌هایش از registers/machinery.js، حساب‌ها از lib/machine-plan.mjs. این‌جا چیزی نمایش داده نمی‌شود. نما: machine-card.js */
  const CKV_DOC = ['گواهی سلامت', 'بیمهٔ مسئولیت', 'بیمهٔ بدنه', 'معاینهٔ فنی', 'قرارداد اجاره', 'کارت یا سند دستگاه', 'دفترچهٔ راهنما', 'سایر'], CKV_LIFT = /تاور|بالابر|جرثقیل|آسانسور|لیفت/;
  const ckvOwn = i => !!i.owner && !/^(خودی|خودمان|پروژه|شرکت)$/.test(String(i.owner).trim());
  function ckvData(code){
    const i = mcItem(code) || {c: code, n: code, gone: 1}, t = mcToday(), L = mcAll().filter(l => l.m === i.c), S = mcStat(i), M = mcStat(i, mcMon()), st = machineStage(i, L, t), doc = i.doc || [];
    const D = {i, key: i.c, name: i.n || code, L, S, M, st, t, mn: mcCanM(), lg: mcCanL(), dues: i.off ? [] : machineDues(i, L, S.sinceSvc, t), work: L.filter(l => l.t === 'work').reverse(), down: L.filter(l => l.t === 'down').reverse(), svc: L.filter(l => l.t === 'svc').reverse(), exp: L.filter(l => l.t === 'exp').reverse(),
      docs: doc.filter(d => d.t !== 'عکس').sort((a, b) => dayKey(b.d) < dayKey(a.d) ? -1 : 1), ops: i.ops || [], cost: machineCost(i, L, t), av: HM_I.mc, seeM: true};
    D.ph = doc.filter(d => d.t === 'عکس' && d.u).map(d => ({i: d.i, d: d.d, z: d.w || '', by: d.by || '', a: attachList(d.u)[0]})).filter(x => x.a).sort((a, b) => dayKey(a.d) < dayKey(b.d) ? 1 : -1); D.brk = D.down.filter(l => !l.fixed).pop() || null; D.now = D.work.filter(l => dayKey(l.date) === dayKey(t));
    D.sum = D.cost.reduce((a, x) => a + x.sum, 0); D.from = i.from || (L[0] && L[0].date) || ''; return D;
  }
  /* پیش از اولین کار: مدارک، اپراتور و آزمایش‌ها. k یعنی با یک دکمه تیک می‌خورد */
  function ckvReady(D){
    const i = D.i, c = i.chk || {}, has = t => D.docs.find(d => d.t === t && !(d.e && faDiff(D.t, d.e) < 0)), old = t => D.docs.find(d => d.t === t), doc = t => { const d = has(t), o = old(t); return [!!d, t, d ? d.e ? 'تا ' + ckDay(d.e) : 'ثبت شده' : o ? 'اعتبارش ' + ckDay(o.e) + ' تمام شده' : 'ثبت نشده', ['ثبت', ' data-ckvgo="doc:' + t + '"']]; };
    const chk = (k, t, s) => [!!c[k], t, c[k] ? [ckDay(c[k].d), c[k].by].filter(Boolean).join('، ') : s, ['انجام شد', ' data-ckvgo="chk:' + k + '"']], L = [doc('گواهی سلامت'), doc('بیمهٔ مسئولیت')]; if(ckvOwn(i)) L.push(doc('قرارداد اجاره'));
    L.push([D.ops.length > 0, 'اپراتور', D.ops.map(o => o.n).join('، ') || 'معرفی نشده', ['معرفی', ' data-ckvgo="op:"']]); if(CKV_LIFT.test(i.type + ' ' + i.n)) L.push(chk('fix', 'نصب و مهار', 'تأیید سازه و محل نصب'), chk('load', 'آزمایش بار', 'پیش از اولین کار'));
    L.push(chk('safe', 'بازدید ایمنی', 'تأیید مسئول ایمنی کارگاه')); return L.map(x => (D.lg ? x : x.slice(0, 3)));
  }
  function ckvLeave(D){
    const i = D.i, c = i.chk || {}, near = l => l && faDiff(l.date || l.d, D.t) <= 30, s = D.svc[0], p = D.ph[0], w = D.work[0], chk = (k, t, s1, ok, s2) => { const y = !!(ok || c[k]); return [y, t, c[k] ? [ckDay(c[k].d), c[k].by].filter(Boolean).join('، ') : y ? s2 : s1, ['انجام شد', ' data-ckvgo="chk:' + k + '"']]; };
    return [chk('last', 'کار دیگری نمانده', w ? 'آخرین کار ' + ckDay(w.date) : 'کاری ثبت نشده'), chk('svc2', 'سرویس پایانی', 'پیش از تحویل به مالک', near(s), s && ckDay(s.date)), [!!near(p), 'عکس وضعیت دستگاه', p ? 'آخرین عکس ' + ckDay(p.d) : 'عکسی ثبت نشده', ['افزودن عکس', ' data-ckvgo="photo:"']], chk('mv', 'باز کردن و حمل', 'هماهنگی با مالک و راننده')].concat(ckvOwn(i) ? [chk('pay', 'تسویه با مالک', i.owner)] : []).map(x => (D.lg ? x : x.slice(0, 3)));
  }
  /* کارهایی که در دو هفتهٔ پیش از خرابی با این دستگاه انجام می‌شده */
  const ckvHeld = (D, l) => { const G = new Map(); D.work.forEach(w => { if(faDiff(w.date, l.date) > 14 || !(w.act || w.ctr)) return; const k = nameKey(w.ctr || '') + '|' + normName(w.act || ''); if(!G.has(k)) G.set(k, w); }); return Array.from(G.values()); };
  const ckvLike = D => mc.items.filter(x => !x.off && x.c !== D.i.c && D.i.type && normName(x.type) === normName(D.i.type)).map(x => ({x, s: mcStat(x)})).filter(y => !y.s.openDown);
  function ckvEvents(D){
    const E = [], put = (d, k, ic, t, s) => { d = normDate(d || ''); if(d) E.push({d, k, ic, t, s: s || ''}); }, h = l => (l.h ? toFa(l.h) + ' ساعت' : ''), tm = l => (l.cost ? tmn(l.cost) : ''), j = (...a) => a.filter(Boolean).join('، ');
    put(D.i.from, 'st', 'truck', 'به کارگاه آمد', D.i.owner); if(D.i.ok) put(D.i.ok.d, 'st', 'check', 'اجازهٔ شروع کار', D.i.ok.by); put(D.i.ret, 'st', 'sign-out', 'از کارگاه رفت', '');
    D.L.forEach(l => { if(l.t === 'work') put(l.date, 'wk', 'clock', 'کارکرد، ' + h(l), j(l.act, l.ctr, l.fl, l.op)); else if(l.t === 'down'){ put(l.date, 'dn', 'warning', 'خراب شد', j(l.note, l.by)); put(l.fixed, 'dn', 'check', 'تعمیر شد', j(h(l) && h(l) + ' توقف', tm(l))); } else put(l.date, l.t === 'svc' ? 'sv' : 'mn', l.t === 'svc' ? 'wrench' : 'money', esc(l.tp || MC_LT[l.t].t), j(l.note, tm(l))); });
    D.docs.forEach(d => put(d.d, 'st', 'file-text', esc(d.w || d.t) + ' ثبت شد', d.by)); return E.sort((a, b) => dayKey(a.d) < dayKey(b.d) ? 1 : -1);
  }
  /* پس از هر ثبت، کارت باز درجا تازه می‌شود؛ زبانه و جای صفحه می‌ماند */
  function ckvSync(){ const me = ckc; if(!me || !me.bg.isConnected || me.kind !== CKC_KIND.mch) return; me.D = ckvData(me.D.key); me.C0 = {ph: me.D.ph}; ckpTop(me); ckPaint(); ckPhoto(); }
