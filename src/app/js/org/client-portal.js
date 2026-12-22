  /* ====== پورتال کارفرما و پیمانکار ======
     یک صفحهٔ خلاصه برای هر طرف بیرونی (پیمانکار، مشاور، کارفرما، مالک) از همان داده‌های دفتر فنی و برنامه:
       • پیمانکار/مشاور: قراردادها و الحاقیه‌ها، صورت وضعیت‌ها (مبلغ، پرداخت، رسیدگی)، پیشرفت فیزیکی خودش، کارهای باز و دیرکرد، مکاتبات
       • کارفرما/مالک: پیشرفت کل پروژه، وضعیت فعالیت‌ها، مالی کل قراردادها، پیشرفت پیمانکاران، مکاتبات با خودش
     کاربر بیرونی فقط پورتال تیم خودش را می‌بیند (ptl.self)؛ مدیر با ptl.view پیش‌نمایش پورتال هر طرف را از پروندهٔ همان طرف باز می‌کند.
     داده همان است که سرور برای این کاربر فرستاده (company_scope)؛ پورتال چیزی بیش از آن نشان نمی‌دهد. */
  const PTL_I = {
    doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
    st: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    pay: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
    pg: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    tk: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    ml: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    pr: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    rest: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  const ptlSvg = svgIcA19;
  const ptlMoney = n => n ? toFa(Math.round(n / 10).toLocaleString('en-US')) : '—';
  /* مبلغ کوتاه برای کاشی‌ها: ۱۳٫۹ میلیارد تومان (ریال ← تومان) */
  const ptlShort = n => { const t = Math.round((n || 0) / 10); if(!t) return '—'; const f = (v, u) => toFa(String(+v.toFixed(v >= 100 ? 0 : 1))).replace('.', '٫') + '<small class="u">' + u + '</small>';
    return t >= 1e9 ? f(t / 1e9, 'میلیارد تومان') : t >= 1e6 ? f(t / 1e6, 'میلیون تومان') : toFa(t.toLocaleString('en-US')) + '<small class="u">تومان</small>'; };
  const ptlPct = (a, b) => b ? Math.max(0, Math.min(100, a / b * 100)) : 0;
  /* طرف خودِ کاربر بیرونی (تیم یا پیمانکاری که نمایندهٔ آن است) */
  function ptlMine(){ let co = ''; try{ co = coScopeMe(); }catch(e){} if(co) return co; try{ return ctrOfRep(activeUserName()) || ''; }catch(e){ return ''; } }
  window.ptlMine = ptlMine;
  const ptlCanSelf = () => { try{ return !!ptlMine() && can('ptl.self'); }catch(e){ return false; } };
  const ptlCanView = () => { try{ return can('ptl.view') && !coScopeMe(); }catch(e){ return false; } };
  window.ptlCanSelf = ptlCanSelf; window.ptlCanView = ptlCanView;
  const PTL_TL = {ctr: 'پیمانکار', cons: 'طراح و مشاور', emp: 'کارفرما', own: 'مالک و سرمایه‌گذار'};
  function ptlType(p){ let t = ''; try{ t = coTeamT.get(p) || ''; }catch(e){} if(!t){ try{ t = ctrTypeOf(p) || ''; }catch(e){} }
    if(PTL_TL[t]) return t; let c = true; try{ c = coIsCtr(p); }catch(e){} return c ? 'ctr' : 'cons'; }
  const ptlAdm = kind => { try{ return (adminAll || []).filter(x => x.kind === kind).map(x => x.row); }catch(e){ return []; } };
  const ptlRowById = (kind, id) => { if(!id) return null; try{ const x = (adminAll || []).find(a => a.kind === kind && String(pick(a.row, AD.id) || '') === String(id)); return x ? x.row : null; }catch(e){ return null; } };
  function ptlTasks(p){
    let L = []; try{ L = tasksAll || []; }catch(e){}
    const out = [];
    L.forEach(r => { if(!r || r.__adm || !pick(r, T.id)) return;
      if(p && !(coMatch(pick(r, T.m1), p) || coMatch(pick(r, T.m2), p))) return;
      let st = 'none'; try{ st = taskStatus(r).cls; }catch(e){}
      let d = null; try{ d = daysSince(pick(r, T.due)); }catch(e){}
      out.push({r, st, late: st !== 'done' && d != null && d > 0, d}); });
    return out;
  }
  function ptlProj(){
    let A = []; try{ A = pgSkills().map(s => Math.round(pgSkillPct(s))); }catch(e){}
    return A.length ? Math.round(A.reduce((t, x) => t + x, 0) / A.length) : null;
  }
  /* ---- اجزای مشترک ---- */
  const ptlKpi = (ic, l, v, sub, cls) => '<div class="ptl-k ' + (cls || '') + '"><i>' + ptlSvg(PTL_I[ic]) + '</i><span><u>' + l + '</u><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></div>';
  const ptlSec = (ic, t, n, body, sub) => '<section class="ptl-s"><div class="ptl-sh"><i>' + ptlSvg(PTL_I[ic]) + '</i><b>' + t + '</b>' + (n != null ? '<em>' + toFa(n) + '</em>' : '') + (sub ? '<small>' + sub + '</small>' : '') + '</div>' + body + '</section>';
  const ptlEmpty = t => '<div class="ptl-e">' + t + '</div>';
  const ptlRing = pc => { const v = Math.max(0, Math.min(100, pc || 0)), C = 2 * Math.PI * 26;
    return '<span class="ptl-ring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26"/><circle class="v" cx="32" cy="32" r="26" style="stroke-dasharray:' + (C * v / 100).toFixed(1) + ' ' + C.toFixed(1) + '"/></svg><b>' + toFa(Math.round(v)) + '٪</b></span>'; };
  function ptlStRow(s){
    const r = ptlRowById('statement', s.id), rv = r ? String(pick(r, AD.review) || '').trim() : '';
    const st = s.done ? ['ok', 'تسویه شده'] : s.paid ? ['part', 'پرداخت ' + toFa(Math.round(ptlPct(s.paid, s.amt))) + '٪'] : ['wait', rv || 'در انتظار پرداخت'];
    return '<button type="button" class="ptl-st ' + st[0] + '" data-ptlgo="statement" data-id="' + esc(s.id) + '"' + (s.id ? '' : ' disabled') + '>'
      + '<span class="n">' + (s.no ? esc(toFa(s.no)) : '—') + '</span>'
      + '<span class="t"><b>' + esc(s.cname || 'صورت وضعیت') + '</b><small>' + esc([s.type, s.d].filter(Boolean).join(' · ')) + '</small></span>'
      + '<span class="a"><b>' + ptlMoney(s.amt) + '</b><small>' + (s.paid ? 'پرداخت ' + ptlMoney(s.paid) : '') + '</small></span><i>' + esc(st[1]) + '</i></button>';
  }
  function ptlCtRow(o){
    const ct = o.ct, billed = o.stm.reduce((t, s) => t + s.amt, 0), paid = o.stm.reduce((t, s) => t + s.paid, 0), base = ct.amt || billed;
    return '<div class="ptl-ct"><div class="ptl-cth"><span class="no">' + esc(ct.no ? toFa(ct.no) : '—') + '</span><span class="t"><b>' + esc(ct.t || 'بی‌عنوان') + '</b><small>'
      + esc([ct.d, ct.add ? 'الحاقیه ' + toFa(ct.add) : '', o.stm.length ? toFa(o.stm.length) + ' صورت وضعیت' : ''].filter(Boolean).join(' · ')) + '</small></span>'
      + (ct.id ? '<button type="button" class="ptl-go" data-ptlgo="contract" data-id="' + esc(ct.id) + '" aria-label="باز کردن قرارداد">' + ptlSvg('<path d="M15 6l-6 6 6 6"/>') + '</button>' : '') + '</div>'
      + '<div class="ptl-cm"><span><u>مبلغ</u><b>' + ptlMoney(ct.amt) + '</b></span><span><u>صورت‌شده</u><b>' + ptlMoney(billed) + '</b></span><span><u>پرداخت‌شده</u><b>' + ptlMoney(paid) + '</b></span></div>'
      + (base ? '<div class="ptl-bar" title="صورت‌شده ' + toFa(Math.round(ptlPct(billed, base))) + '٪ · پرداخت‌شده ' + toFa(Math.round(ptlPct(paid, base))) + '٪"><i class="b" style="width:' + ptlPct(billed, base).toFixed(1) + '%"></i><i class="p" style="width:' + ptlPct(paid, base).toFixed(1) + '%"></i></div>' : '')
      + '</div>';
  }
  /* فهرست بلند: چند مورد اول باز، بقیه با «نمایش همه» */
  const ptlMoreWrap = (A, n, w) => A.length <= n + 1 ? A.join('') : A.slice(0, n).join('') + '<details class="ptl-dt"><summary>نمایش ' + toFa(A.length - n) + ' ' + w + ' دیگر</summary><div class="ptl-dv">' + A.slice(n).join('') + '</div></details>';
  function ptlTaskRows(L){
    if(!L.length) return ptlEmpty('کار بازی نیست.');
    return '<div class="ptl-tl">' + L.slice(0, 12).map(x => { const r = x.r;
      return '<button type="button" class="ptl-tk' + (x.late ? ' late' : '') + '" data-ptlgo="task" data-id="' + esc(pick(r, T.id) || '') + '"><b>' + esc(pick(r, T.title) || 'فعالیت') + '</b>'
        + '<small>' + esc(toFa(Array.from(new Set([pick(r, T.floor) || '', pick(r, T.pos) || ''].map(v => String(v).trim()).filter(v => v && !/^\d+$/.test(v)))).join(' · '))) + '</small>'
        + (x.d != null ? '<em>' + (x.d > 0 ? toFa(x.d) + ' روز دیر' : x.d === 0 ? 'امروز' : toFa(-x.d) + ' روز مانده') + '</em>' : '') + '</button>'; }).join('')
      + (L.length > 12 ? '<div class="ptl-more">و ' + toFa(L.length - 12) + ' کار دیگر</div>' : '') + '</div>';
  }
  function ptlLetters(p){
    const L = ptlAdm('letter').filter(r => !p || coMatch(pick(r, AD.lParty), p));
    const dk = r => { try{ return faToDate(pick(r, AD.lDate)) || 0; }catch(e){ return 0; } };
    L.sort((a, b) => dk(b) - dk(a));
    return {n: L.length, html: L.length ? '<div class="ptl-tl">' + L.slice(0, 8).map(r =>
      '<button type="button" class="ptl-tk" data-ptlgo="letter" data-id="' + esc(pick(r, AD.id) || '') + '"><b>' + esc(pick(r, AD.lSubject) || 'نامه') + '</b>'
      + '<small>' + esc([pick(r, AD.lNo) ? 'شمارهٔ ' + toFa(pick(r, AD.lNo)) : '', pick(r, AD.lParty) || ''].filter(Boolean).join(' · ')) + '</small>'
      + '<em>' + esc(toFa(pick(r, AD.lDate) || '')) + '</em></button>').join('') + '</div>' : ptlEmpty('نامه‌ای ثبت نشده.')};
  }
  /* ---- پورتال پیمانکار / مشاور ---- */
  function ptlCtrHtml(p){
    let D = null; try{ D = ctrDocsCalc(ctrCanon(p), (ctrContractsOf(p) || {}).man || []); }catch(e){}
    D = D || {list: [], orph: [], tot: {nc: 0, amt: 0, ns: 0, billed: 0, paid: 0, rest: 0}};
    const T0 = D.tot, allS = D.list.reduce((a, o) => a.concat(o.stm), []).concat(D.orph.reduce((a, g) => a.concat(g.stm), []));
    let pg = null; try{ pg = window.pgCtrPct ? pgCtrPct(p) : null; }catch(e){}
    const tk = ptlTasks(p), open = tk.filter(x => x.st !== 'done'), late = open.filter(x => x.late);
    open.sort((a, b) => (b.late - a.late) || ((b.d || -999) - (a.d || -999)));
    const ltr = ptlLetters(p);
    const sOrd = allS.slice().sort((a, b) => (parseFloat(toEn(b.no).replace(/[^\d.]/g, '')) || 0) - (parseFloat(toEn(a.no).replace(/[^\d.]/g, '')) || 0));
    return '<div class="ptl-ks">'
      + ptlKpi('doc', 'جمع قراردادها', ptlShort(T0.amt), toFa(T0.nc) + ' قرارداد')
      + ptlKpi('st', 'صورت‌شده', ptlShort(T0.billed), toFa(T0.ns) + ' صورت وضعیت')
      + ptlKpi('pay', 'پرداخت‌شده', ptlShort(T0.paid), T0.billed ? toFa(Math.round(ptlPct(T0.paid, T0.billed))) + '٪ صورت‌شده‌ها' : '', 'ok')
      + ptlKpi('rest', 'مانده پرداخت', ptlShort(T0.rest), T0.rest ? 'از صورت‌شده‌ها' : 'تسویه', T0.rest ? 'warn' : 'ok')
      + (pg != null ? ptlKpi('pg', 'پیشرفت فیزیکی', toFa(Math.round(pg)) + '٪', 'میانگین طبقات و تخصص‌ها') : ptlKpi('tk', 'کارهای باز', toFa(open.length), late.length ? toFa(late.length) + ' دیرکرد' : 'بی دیرکرد', late.length ? 'bad' : ''))
      + '</div>'
      + '<div class="ptl-cols"><div class="ptl-col">'
      + ptlSec('doc', 'قراردادها', D.list.length, D.list.length ? ptlMoreWrap(D.list.map(ptlCtRow), 4, 'قرارداد') : ptlEmpty('قراردادی به نام این طرف ثبت نشده.'), 'مبالغ به تومان')
      + ptlSec('st', 'صورت وضعیت‌ها', sOrd.length, sOrd.length ? '<div class="ptl-sl">' + ptlMoreWrap(sOrd.map(ptlStRow), 8, 'صورت وضعیت') + '</div>' : ptlEmpty('صورت وضعیتی ثبت نشده.'))
      + '</div><div class="ptl-col">'
      + ptlSec('tk', 'کارهای باز', open.length, ptlTaskRows(open), late.length ? toFa(late.length) + ' از موعد گذشته' : '')
      + ptlSec('ml', 'مکاتبات', ltr.n, ltr.html)
      + '</div></div>';
  }
  /* ---- پورتال کارفرما / مالک ---- */
  function ptlEmpHtml(p){
    const pc = ptlProj(), tk = ptlTasks(''), S = {done: 0, doing: 0, todo: 0, late: 0};
    tk.forEach(x => { const sd = String(pick(x.r, T.side) || '').trim(); if(sd === 'فعالیت عمومی' || sd === 'کار اداری') return;
      if(x.st === 'done') S.done++; else if(x.late) S.late++; else if(x.st === 'doing') S.doing++; else S.todo++; });
    const tt = S.done + S.doing + S.todo + S.late;
    let C = [], Sm = []; try{ C = ctrAllContracts(); Sm = ctrAllStatements(); }catch(e){}
    const amt = C.reduce((t, c) => t + (c.amt || 0), 0), billed = Sm.reduce((t, s) => t + (s.amt || 0), 0), paid = Sm.reduce((t, s) => t + (s.paid || 0), 0);
    /* پیشرفت پیمانکاران (فقط کسانی که پیشرفت ثبت‌شده دارند) */
    const cp = []; try{ const seen = new Set(); (pg && pg.a || []).forEach(x => { const k = normName(x.c); if(!k || seen.has(k)) return; seen.add(k); const v = pgCtrPct(x.c); if(v != null) cp.push([x.c, Math.round(v)]); }); }catch(e){}
    cp.sort((a, b) => b[1] - a[1]);
    const lateL = tk.filter(x => x.late).sort((a, b) => (b.d || 0) - (a.d || 0));
    const ltr = ptlLetters(p);
    const seg = [['done', 'انجام‌شده', S.done], ['doing', 'در حال انجام', S.doing], ['todo', 'شروع‌نشده', S.todo], ['late', 'عقب از موعد', S.late]];
    const tp = tt ? Math.round(S.done / tt * 100) : null, hv = pc != null ? pc : tp;
    return '<div class="ptl-hero2">' + (hv != null ? ptlRing(hv) : '')
      + '<div class="ptl-h2t"><u>' + (pc != null ? 'پیشرفت فیزیکی پروژه' : 'فعالیت‌های انجام‌شده') + '</u>' + (hv != null ? '' : '<b>ثبت نشده</b>') + '<small>' + (pc != null ? 'میانگین پیشرفت تخصص‌ها در همهٔ طبقات' : tt ? toFa(S.done) + ' از ' + toFa(tt) + ' فعالیت اجرایی تمام شده؛ پیشرفت فیزیکی هنوز ثبت نشده' : 'پیشرفت هنوز ثبت نشده') + '</small>'
      + (tt ? '<div class="ptl-seg">' + seg.filter(x => x[2]).map(x => '<i class="' + x[0] + '" style="flex:' + x[2] + '" title="' + x[1] + ': ' + toFa(x[2]) + '"></i>').join('') + '</div>'
        + '<div class="ptl-lg">' + seg.map(x => '<span class="' + x[0] + '"><i></i>' + x[1] + ' <b>' + toFa(x[2]) + '</b></span>').join('') + '</div>' : '') + '</div></div>'
      + '<div class="ptl-ks">'
      + ptlKpi('doc', 'جمع قراردادهای پروژه', ptlShort(amt), toFa(C.length) + ' قرارداد')
      + ptlKpi('st', 'صورت‌شده', ptlShort(billed), amt ? toFa(Math.round(ptlPct(billed, amt))) + '٪ قراردادها' : '')
      + ptlKpi('pay', 'پرداخت‌شده', ptlShort(paid), billed ? toFa(Math.round(ptlPct(paid, billed))) + '٪ صورت‌شده‌ها' : '', 'ok')
      + ptlKpi('tk', 'فعالیت‌های دیرکرد', toFa(S.late), tt ? 'از ' + toFa(tt) + ' فعالیت' : '', S.late ? 'bad' : 'ok')
      + '</div>'
      + '<div class="ptl-cols"><div class="ptl-col">'
      + ptlSec('pg', 'پیشرفت پیمانکاران', cp.length, cp.length ? '<div class="ptl-cp">' + cp.slice(0, 14).map(x => '<span><u>' + esc(x[0]) + '</u><i><b style="width:' + Math.min(100, x[1]) + '%"></b></i><em>' + toFa(x[1]) + '٪</em></span>').join('') + '</div>' : ptlEmpty('پیشرفت پیمانکاران هنوز ثبت نشده.'))
      + ptlSec('tk', 'از موعد گذشته', lateL.length, ptlTaskRows(lateL))
      + '</div><div class="ptl-col">'
      + ptlSec('ml', 'مکاتبات با ' + esc(p), ltr.n, ltr.html)
      + '</div></div>';
  }
  /* ---- پنجره ---- */
  let ptlCur = '';
  window.ptlOpen = function(p){
    p = String(p || '').trim() || ptlMine();
    if(!p){ try{ showDialog('warn', 'پورتال', 'این حساب به هیچ تیم یا پیمانکاری وصل نیست.'); }catch(e){} return; }
    const mine = ptlMine();
    if(mine ? (!ptlCanSelf() || coNk(mine) !== coNk(p)) : !ptlCanView()){ try{ showDialog('warn', 'دسترسی ندارید', 'دیدن پورتال این طرف برای شما باز نیست.'); }catch(e){} return; }
    ptlCur = p; const t = ptlType(p), emp = t === 'emp' || t === 'own';
    let body = '';
    try{ body = emp ? ptlEmpHtml(p) : ptlCtrHtml(p); }catch(e){ body = ptlEmpty('خواندن داده‌ها ناقص ماند؛ دوباره باز کنید.'); }
    const ext = !!mine, acts = ext && !emp
      ? '<button type="button" class="ptl-ab" data-rpgo="statement">' + ptlSvg(PTL_I.st) + '<span>ارسال صورت وضعیت</span></button><button type="button" class="ptl-ab" data-rpgo="letter">' + ptlSvg(PTL_I.ml) + '<span>ارسال نامه</span></button>'
      : ext ? '<button type="button" class="ptl-ab" data-rpgo="letter">' + ptlSvg(PTL_I.ml) + '<span>ارسال نامه</span></button>' : '';
    const html = '<div class="ptl" data-ptl="' + esc(p) + '"><div class="ptl-hd"><span class="ptl-av">' + avatarHtml(p, 'lg', true) + '</span>'
      + '<span class="ptl-ht"><small>پورتال ' + esc(PTL_TL[t] || 'طرف') + (ext ? '' : ' · پیش‌نمایش مدیر') + '</small><b>' + esc(p) + '</b><em>به‌روز تا ' + esc(toFa(todayShamsi())) + '</em></span>'
      + '<span class="ptl-ha">' + acts + '<button type="button" class="ptl-ab" data-ptlprint="1">' + ptlSvg(PTL_I.pr) + '<span>چاپ</span></button></span></div>'
      + body + '</div>';
    const m = fxModal('ptlM', 'پورتال ' + esc(p), '', html, true); m.classList.add('ptl-bg');
    m.addEventListener('click', e => {
      const g = e.target.closest('[data-ptlgo]');
      if(g && g.dataset.id){ e.preventDefault(); m.remove(); const k = g.dataset.ptlgo, id = g.dataset.id;
        if(k === 'task'){ try{ if(window.deckOpenAt && window.deckOpenAt('task', id)) return; }catch(er){} }
        try{ gotoAdminItem(k, id); }catch(er){} return; }
      if(e.target.closest('[data-rpgo]')) m.remove();
      if(e.target.closest('[data-ptlprint]')) ptlPrint(m);
    });
    return m;
  };
  function ptlPrint(m){
    const pa = document.getElementById('printArea'), box = m.querySelector('.ptl'); if(!pa || !box) return;
    const c = box.cloneNode(true); c.querySelectorAll('.ptl-ha, .ptl-go').forEach(x => x.remove()); c.querySelectorAll('button').forEach(b => { const s = document.createElement('div'); s.className = b.className; s.innerHTML = b.innerHTML; b.replaceWith(s); });
    pa.innerHTML = ''; pa.appendChild(c); pa.classList.add('ptl-pr');
    const old = document.title; document.title = 'پورتال ' + ptlCur + ' - ' + toFa(todayShamsi()).replace(/\//g, '-');
    window.addEventListener('afterprint', () => { document.title = old; pa.classList.remove('ptl-pr'); pa.innerHTML = ''; }, {once: true});
    window.print();
  }
  /* دکمهٔ ورود: در پنل تیم/نمایندهٔ پیمانکار (خانه) و در پروندهٔ طرف برای مدیر */
  window.ptlBtnHtml = function(p, cls){
    const mine = ptlMine();
    if(mine){ if(!ptlCanSelf() || (p && coNk(p) !== coNk(mine))) return ''; }
    else if(!p || !ptlCanView()) return '';
    return '<button type="button" class="ptl-btn ' + (cls || '') + '" data-ptlopen="' + esc(p || mine) + '">' + ptlSvg('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>') + '<span>' + (mine ? 'پورتال ما' : 'پورتال') + '</span></button>';
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ptlopen]'); if(!b) return; e.preventDefault(); e.stopPropagation(); window.ptlOpen(b.dataset.ptlopen); }, true);
  /* نشانی مستقیم ?portal=1 برای کاربر بیرونی */
  try{ if(/[?&]portal=1/.test(location.search)) setTimeout(function tryP(n){ if(ptlMine() && (adminAll || []).length){ window.ptlOpen(); return; } if(n < 40) setTimeout(() => tryP(n + 1), 500); }, 1500, 0); }catch(e){}
