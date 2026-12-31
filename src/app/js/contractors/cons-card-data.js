  /* ====== کارت مشاور: داده ======
     اصل کارت «صف پاسخ‌ها»ست: هر چه الان نزد مشاور است (نقشهٔ در بررسی یا برگشتی، سؤال فنی، مدرک پیمانکار) با تاریخ ارسال، مهلت و کسی که باید جواب بدهد.
     نما: js/contractors/cons-card.js · پایهٔ پرونده، تعهدها و یادآوری: js/contractors/emp-card-data.js */
  const CKM_REG = ['rfi', 'smt'], CKM_BACK = /^(نیاز به اصلاح|رد شده)$/;
  /* همان اجازه‌ای که خود دفتر در میز کار می‌خواهد */
  const ckmSee = {rfi: () => regCan('reg.rfi') || regCan('reg.rfi.ok'), smt: () => regCan('reg.smt') || regCan('reg.qc.ok'), MDR: () => docKindOk('design')};
  const ckmNeed = () => [['rfi', REGS.rfi.kind], ['smt', REGS.smt.kind], ['MDR', MDR_K]].filter(x => ckmSee[x[0]]()).map(x => x[1]);
  const ckmRows = k => ckmSee[k]() ? (fxC.get(k === 'MDR' ? MDR_K : REGS[k].kind) || []) : [];
  /* تنها مشاور پروژه؟ آن‌وقت موردی که فقط «مشاور» نوشته و نام ندارد هم مال اوست */
  const ckmSole = () => { let n = 0; ctrContacts.forEach(c => { if(c && c.t === 'cons') n++; }); return n < 2; };
  /* مهلت پرونده «روز کاری» است: جمعه‌ها و تعطیلی‌های میان راه به روز تقویمی اضافه می‌شود */
  const ckmLim = (from, n) => { let d = from, k = 0; for(let i = 0; i < n && k < 400; k++){ d = normDate(faAddDays(d, 1)); if(!isOffFa(d)) i++; } return k; };
  /* کاربرانی که پاسخ مشاور با آن‌هاست: حساب‌های همین شرکت، نماینده‌های پرونده، و اگر تنها مشاور است سمت‌های نظارت چارت */
  function ckmHolders(D){
    const acc = ckT(() => window.listNamesAll(), []) || [], out = [], put = n => { const a = n && acc.find(x => nameKey(x) === nameKey(n)); if(a && out.indexOf(a) === -1) out.push(a); };
    put(ckUser(D.name)); ckT(() => coMembers(ctrCanon(D.name)).forEach(put)); D.R.forEach(r => put(r.n));
    if(D.sole) ckT(() => ogPeople().filter(n => ogPersonInfo(n).side === 'cons' && !window.extPartyOf(n)).forEach(put));
    return out;
  }
  /* کارشناس همان رشته، وگرنه نمایندهٔ اول */
  const ckmWho = (D, disc) => { const k = normName(String(disc || '').split(/[،,]/)[0]); return ((k && D.R.find(r => r.n && normName(r.r || '').indexOf(k) !== -1)) || D.R.find(r => r.n) || {}).n || D.H[0] || ''; };
  /* هر نقشه‌ای که این مشاور طراح آن است یا روزی نزدش بوده.
     k: rev نزد او برای بررسی · fix نزد او برای اصلاح · in دست تیم پروژه · A و B تأیید · oth نزد طرف دیگر */
  function ckmDwgs(D){
    if(!docKindOk('design')) return [];
    const same = n => ckT(() => !!n && sameEntity(n, D.name), false), own = +toEn(String(tfVal(D.spec, 'cn', 'rd') || '')) || 0;
    return (adminAll || []).filter(a => a.kind === 'design' && a.row).map(a => { const r = a.row, V = ckT(() => dsRevsOf(r), []), L = ((V[V.length - 1] || {}).log || []).filter(x => x && x.st), e = L[L.length - 1]; if(!e || e.st === 'کنسل شده' || ckT(() => admCancelled(r), false)) return null;
      const pt = String(pick(r, AD.dParty) || '').trim(), des = same(pt), back = CKM_BACK.test(e.st), code = DS_CODE[e.st] || '', side = dsSideAt(e, r);
      const here = !dsDone(e.st) && (e.at ? same(e.at) : back ? (e.side || side === 'cons' ? side === 'cons' : true) && (des || (side === 'cons' && D.sole && !pt)) : side === 'cons' && (des || (D.sole && !/مشاور|طراح/.test(pt))));
      if(!here && !des && !V.some(v => (v.log || []).some(x => x && same(x.at)))) return null;
      const n = e.d ? daysSince(e.d) : null, days = n != null && n >= 0 ? n : null, S = ckT(() => stageDueOf('design', r)), k = here ? (back ? 'fix' : 'rev') : code === 'B' ? 'B' : code === 'A' || code === 'IFC' ? 'A' : side === 'in' ? 'in' : 'oth';
      const left = days == null || k === 'A' || k === 'B' ? null : S && S.src === 'set' ? S.left : own && k === 'rev' ? ckmLim(normDate(e.d), own) - days : S ? S.left : null;
      return {r, id: ckId(r), t: dsTitle(r), no: String(pick(r, AD.dNo) || '').trim(), disc: String(pick(r, AD.dDisc) || '').trim(), rev: String((V[V.length - 1] || {}).rev == null ? '' : V[V.length - 1].rev), st: e.st, k, des, V, d: normDate(e.d || '') || '', days, left, late: left < 0 ? -left : 0, at: e.at || ''}; }).filter(Boolean);
  }
  /* یک دفتر: مهلت خودش، بعد مهلت پرونده، بعد قاعدهٔ نقشه */
  function ckmReg(D, k){
    const same = n => ckT(() => !!n && sameEntity(n, D.name), false), own = +toEn(String(tfVal(D.spec, 'cn', 'rd') || '')) || 0, any = /^(مشاور|نظارت|دستگاه نظارت|ناظر)( پروژه)?$/;
    return ckmRows(k).filter(x => x.o && (k === 'smt' ? D.sole : same(x.o.to) || (D.sole && (!x.o.to || any.test(String(x.o.to).trim()))))).map(x => { const o = x.o, L = (o.log || []).filter(e => e && e.st), op = k === 'rfi' ? 'open' : 'sub', q = L.filter(e => e.st === op), a = L.find(e => e.st !== op);
      const s = normDate((q[q.length - 1] || {}).d || faDateOf(o.at || '') || '') || '', n = s ? daysSince(s) : null, days = n != null && n >= 0 ? n : null, due = normDate(o.due || '') || '', open = o.st === op;
      const left = !open ? null : due ? -daysSince(due) : days == null ? null : own ? ckmLim(s, own) - days : DUE_LIM.d['نزد مشاور/کارفرما'][1] - days, f = normDate((q[0] || {}).d || '') || '', ad = a ? normDate(a.d || '') || '' : '';
      return {k, id: x.id, o, t: String(o.item || '').trim() || REG_FLOW[k].one, no: String(o.no || ''), disc: String(o.disc || ''), open, sent: s, days, due, left, late: left < 0 ? -left : 0, ad, took: f && ad ? Math.max(0, faDiff(f, ad)) : null}; })
      .sort((a, b) => (b.open - a.open) || b.late - a.late || dayKey(b.ad || b.sent || '0/0/0').localeCompare(dayKey(a.ad || a.sent || '0/0/0')));
  }
  function ckmData(name){
    const D = Object.assign(ckeBase(name, 'cons'), {sole: ckmSole()}), me = nameKey(activeUserName()), ph = pjPhaseSt();
    D.H = ckmHolders(D); D.S = ckStatements(D.of('statement')); D.M = ckMoney(D.K, D.S); D.V = ckT(() => ckValid(D.c, D.spec, name), D.V);
    D.seeK = docKindOk('contract') || !!D.K.length; D.seeM = D.seeK || docKindOk('statement') || !!D.S.length; D.seeD = docKindOk('design'); D.seeR = CKM_REG.some(k => ckmSee[k]()); D.seeQ = D.seeD || D.seeR;
    D.mine = D.H.some(h => nameKey(h) === me) || ckT(() => sameEntity(window.extPartyOf(activeUserName()), name), false); D.nud = !D.mine && !ckT(() => window.extPartyOf(activeUserName()), '');
    D.wt = ckmNeed().some(k => !fxC.has(k) && !fxBad.has(k)); D.L = ckmDwgs(D); D.F = ckmReg(D, 'rfi'); D.T = ckmReg(D, 'smt'); D.obl = ckeObl(D);
    /* فهرست برنامه‌ریزی‌شده (MDR): آنچه هنوز نرسیده */
    const mp = ckT(() => ckmSee.MDR() ? mdrRegRows().filter(x => x.o.party ? sameEntity(x.o.party, name) : D.sole) : [], []); D.mdr = mp.length;
    D.P = mp.filter(x => x.o.st === 'no').map(x => { const due = normDate(x.o.pIssue || '') || '', left = due ? -daysSince(due) : null; return {id: x.id, k: 'plan', t: x.o.item || x.o.code, no: x.o.code, disc: x.o.disc, rev: '', due, left, late: left < 0 ? -left : 0}; }).sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9')));
    /* صف */
    const put = (x, k, ask, s, y) => { const who = ckmWho(D, x.disc), to = D.H.filter(h => nameKey(h) === nameKey(who)); return Object.assign({k, id: x.id, t: x.t, days: x.days, left: x.left, late: x.late, lim: x.left == null || x.days == null ? null : Math.max(0, x.days + x.left), sent: x.d || x.sent || '', who, to: to.length ? to : D.H, ask, s: s.filter(Boolean).join('، ')}, y); };
    const G = (k, ask) => x => put(x, k, ask, [x.no, k === 'smt' ? 'مدرک ' + (x.o.ctr || 'پیمانکار') : x.disc], {nk: REG_NOTE, ni: k + '|' + x.id});
    D.Q = D.L.filter(x => x.k === 'rev' || x.k === 'fix').map(x => put(x, 'design', x.k === 'fix' ? 'اصلاح' : 'پاسخ', [x.no, x.disc, x.k === 'fix' ? 'برگشت برای اصلاح' : ''])).concat(D.F.filter(x => x.open).map(G('rfi', 'پاسخ')), D.T.filter(x => x.open).map(G('smt', 'پاسخ'))).sort((a, b) => b.late - a.late || (b.days || 0) - (a.days || 0));
    D.Q.forEach(x => { if(x.lim == null) x.days = null; }); D.late = D.Q.filter(x => x.late);
    /* نتیجهٔ نقشه‌ها: نقشه‌های خودش؛ اگر طراح نیست، نتیجه‌هایی که خودش داده */
    const own = D.L.filter(x => x.des), S = ckT(() => ctPartyStints(name), []); D.des = own.length > 0;
    D.res = D.des ? [own.filter(x => x.k === 'A').length, own.filter(x => x.k === 'B').length, own.filter(x => x.k === 'fix' || /^[CD]$/.test(DS_CODE[x.st] || '')).length] : [S.filter(x => x.res === 'A' || x.res === 'IFC').length, S.filter(x => x.res === 'B').length, S.filter(x => /^[CD]$/.test(x.res)).length];
    /* سرعت: بررسی نقشه، اصلاح نقشهٔ خودش (از برگشت تا ویرایش بعد)، سؤال فنی، مدرک پیمانکار */
    const fix = []; own.forEach(x => x.V.forEach((v, i) => { const n = x.V[i + 1], c = (v.log || []).find(e => e && CKM_BACK.test(e.st)), f = n && (n.log || []).find(e => e && e.d); if(c && c.d && f) fix.push(faDiff(c.d, f.d)); }));
    D.sp = {rev: ckeAvg(S.filter(x => !x.open && !CKM_BACK.test(x.st)).map(x => x.days)), fix: ckeAvg(fix), rfi: ckeAvg(D.F.map(x => x.took)), smt: ckeAvg(D.T.map(x => x.took))};
    /* آنچه مشاور از ما می‌خواهد */
    D.owe = D.L.filter(x => x.k === 'in' && x.des).map(x => ({at: ckeGo('design', x.id), t: x.t, s: 'رسید ' + ckDay(x.d), e: x.late ? toFa(x.late) + ' روز گذشته' : x.left != null ? toFa(x.left) + ' روز مهلت' : '', late: x.late}))
      .concat(D.F.filter(x => x.o.st === 'ans').map(x => ({at: ckeGo('rfi', x.id), t: 'بستن سؤال: ' + x.t, s: 'پاسخ ' + ckDay(x.ad), e: '', late: 0})), D.S.filter(s => !s.done && s.amt > s.paid && s.st !== RV_DRAFT).map(s => { const n = s.H && s.H.days || 0; return {at: ckeGo('statement', s.id), t: 'حق‌الزحمه، صورت وضعیت ' + toFa(s.no), s: ckTm(s.amt - (s.ok ? s.paid : 0)) + ' تومان', e: (s.ok ? 'منتظر پرداخت' : 'در بررسی') + (n ? '، ' + toFa(n) + ' روز' : ''), late: s.ok && n > 30 ? n : 0}; })).sort((a, b) => b.late - a.late);
    D.st = ph === 'handover' ? 'end' : !D.L.length && !D.F.length ? 'start' : 'run'; D.ph = ph;
    /* رویدادهایی که در اسناد خودش نیست */
    D.F.concat(D.T).forEach(x => { const w = x.k === 'rfi' ? 'سؤال فنی ' : 'مدرک ', at = ckeGo(x.k, x.id); if(x.sent) D.ev.push({d: normDate((x.o.log || [{}])[0].d || '') || x.sent, k: 'doc', ic: x.k === 'rfi' ? 'chat-circle' : 'file-text', t: w + 'فرستاده شد: ' + esc(toFa(x.t)), s: x.disc, at});
      if(x.ad) D.ev.push({d: x.ad, k: 'ok', ic: x.o.st === 'C' ? 'x' : 'check', t: w + (x.k === 'rfi' ? 'پاسخ گرفت: ' : x.o.st === 'C' ? 'رد شد: ' : 'تأیید شد: ') + esc(toFa(x.t)), s: x.took != null ? 'پس از ' + toFa(x.took) + ' روز' : '', at}); });
    D.L.forEach(x => x.V.forEach(v => (v.log || []).forEach(e => { const c = e && DS_CODE[e.st]; if(c && e.d) D.ev.push({d: normDate(e.d) || '', k: 'ok', ic: /[CD]/.test(c) ? 'x' : 'check', t: (/[CD]/.test(c) ? 'نقشه برگشت: ' : c === 'IFC' ? 'نقشه برای اجرا صادر شد: ' : 'نقشه تأیید شد: ') + esc(toFa(x.t)), s: v.rev != null ? 'ویرایش ' + toFa(v.rev) : '', at: ckeGo('design', x.id)}); })));
    return D;
  }
  /* آنچه پروندهٔ مشاور باید داشته باشد تا پیگیری معطل نماند */
  function ckmFile(D){
    const ed = ckCan.ed() ? ['ثبت', ' data-ctcedit="' + esc(D.name) + '"'] : null, v = k => tfVal(D.spec, 'cn', k), k = D.K[0], n = ctcPeople(D.c).length, sv = [].concat(v('sv') || []).filter(Boolean), L = [];
    if(D.seeK) L.push([!!k, 'قرارداد', k ? [k.t, k.b && ckDay(k.b)].filter(Boolean).join('، ') : 'مبلغ، شروع و پایان', ckCan.doc('contract') ? ['ثبت', ' data-ckcnew="contract"'] : null]);
    L.push([!!(n || D.R.length), 'کارشناسان مشاور', D.R.length > 1 ? toFa(D.R.length) + ' نفر' : D.R.length ? D.R[0].n || 'شماره ثبت شده' : n ? 'شماره ثبت شده' : 'نام، رشته و شمارهٔ تماس', ed], [!!(sv.length && v('ln')), 'خدمات و پروانه', sv.length && v('ln') ? sv.join('، ') : sv.length ? 'شمارهٔ پروانه ثبت نشده' : 'خدمات قرارداد و شمارهٔ پروانه', ed], [!!v('rd'), 'مهلت پاسخ', v('rd') ? toFa(v('rd')) + ' روز کاری' : 'یادآوری‌ها با این مهلت حساب می‌شود', ed]);
    if(D.seeD) L.push([D.mdr > 0, 'فهرست نقشه‌ها و تاریخ تحویل', D.mdr ? toFa(D.mdr) + ' مدرک' : 'بدون آن دیرکرد تحویل معلوم نمی‌شود', ckT(() => mdrCan(), false) ? ['ثبت', ' data-ckcreg="mdr"'] : null]);
    return L;
  }
  /* دفترها یک بار از سرور تازه می‌شوند */
  const ckmLoad = () => Promise.all(ckmNeed().map(k => fxList(k, true).catch(() => null)));
