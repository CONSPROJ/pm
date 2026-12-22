  /* ====== الحاقیهٔ قرارداد ======
     الحاقیه یک ردیف قرارداد با همان شماره و «شمارهٔ الحاقیه» است. هر الحاقیه می‌تواند یک یا چند چیز را عوض کند:
       زمان  ← تاریخ اتمام همان ردیف (اتمام مؤثر = دیرترین)، مبلغ ← مبلغ همان ردیف (افزایش یا کاهش؛ علامت در مشخصات)،
       جدول بها ← جدول خودش با کلید «کلید قرارداد#A<شماره>» (ردیف هم‌کد جایگزین بها، ردیف تازه افزوده).
     مشخصات (نوع تغییرها، افزایش/کاهش، شرح) در lists با kind = AMD_KIND به شکل «کلید#A<n>¦JSON». */
  const AMD_KIND = 'الحاقیهٔ قرارداد';
  try{ Object.entries(JSON.parse(localStorage.getItem('siteLogM.amd') || '{}')).forEach(([k, v]) => amdMeta.set(k, v)); }catch(e){}
  window.amdSignOf = r => amdSign(r);
  let amdLd = null;
  function amdLoad(){
    if(amdLd) return amdLd;
    if(BACKEND !== 'supabase') return (amdLd = Promise.resolve());
    return (amdLd = supaFetch('lists?kind=eq.' + encodeURIComponent(AMD_KIND) + '&select=value&limit=3000').then(rows => {
      amdMeta.clear();
      (rows || []).forEach(x => { const v = String(x.value || ''), i = v.indexOf('¦'); if(i < 1) return; try{ amdMeta.set(v.slice(0, i), JSON.parse(v.slice(i + 1))); }catch(e){} });
      try{ localStorage.setItem('siteLogM.amd', JSON.stringify(Object.fromEntries(amdMeta))); }catch(e){}
    }).catch(() => {}));
  }
  async function amdSave(k, o){
    if(BACKEND === 'supabase'){
      await recDel(AMD_KIND, k);
      if(o) await kxListAdd(AMD_KIND, k + '¦' + JSON.stringify(o));
    }
    if(o) amdMeta.set(k, o); else amdMeta.delete(k);
    try{ localStorage.setItem('siteLogM.amd', JSON.stringify(Object.fromEntries(amdMeta))); }catch(e){}
  }
  setTimeout(() => { amdLoad(); try{ cbhLoad(); }catch(e){} }, 2600);
  window.amdAdvOfCk = ck => { try{ const m = cctRows().find(x => !cctAddV(x) && normName(toEn(String(pick(x, AD.cNo) || '').trim() || String(pick(x, AD.cTitle) || '').trim())) === ck); return m ? amdEffOf(cendKey(m)) : null; }catch(e){ return null; } };
  const amdDays = (a, b) => { try{ const A = faToDate(a), B = faToDate(b); return A && B ? Math.round((B - A) / 864e5) : null; }catch(e){ return null; } };
  const amdTm = v => { try{ return arToman(v); }catch(e){ return toFa(Math.round((+v || 0) / 10).toLocaleString('en-US')); } };
  /* جدول بها پیش از الحاقیهٔ n (برای «بهای قبلی» هر ردیف تغییرکرده) */
  /* جزئیات هر الحاقیه — هر تغییر با «از ← به» */
  function amdDetail(x, grp, main){
    const n = cctAddV(x), key = cendKey(main), o = amdMeta.get(key + '#A' + n) || {};
    const endOf = y => normDate(String(cEndRaw(y) || '')) || '';
    let prevEnd = endOf(main); grp.filter(y => cctAddV(y) && cctAddV(y) < n).forEach(y => { const e2 = endOf(y); if(e2 && (!prevEnd || faToDate(e2) > faToDate(prevEnd))) prevEnd = e2; });
    const end = endOf(x);
    const amtOf = y => (moneyNum(pick(y, AD.cAmount)) || 0) * (cctAddV(y) ? amdSign(y) : 1);
    const before = amtOf(main) + grp.filter(y => cctAddV(y) && cctAddV(y) < n).reduce((t, y) => t + amtOf(y), 0);
    const amt = moneyNum(pick(x, AD.cAmount)) || 0, sg = amdSign(x);
    const prevT = cbhBefore(key, n), rows = (cbh.get(key + '#A' + n) || []).map(r => { const p = prevT.find(y => amdRowSame(y, r)); return Object.assign({}, r, {was: p ? p.p : null, neu: !p}); });
    return {n, date: (function(){ const rs = normDate(String(pick(x, AD.cStart) || '')) || '', ms = normDate(String(pick(main, AD.cStart) || '')) || '';
        return rs && rs !== ms ? rs : (normDate(String(o.d || '')) || rs || normDate(String(pick(x, AD.cDate) || '')) || ''); })(), note: o.note || '', id: String(pick(x, AD.id) || ''),
      time: end ? {from: prevEnd, to: end, d: prevEnd ? amdDays(prevEnd, end) : null} : null,
      money: amt ? {sign: sg, amt, from: before, to: before + sg * amt} : null, rows,
      adj: +o.adj || 0, adjN: +o.adj ? prevT.filter(y => y.p !== '' && y.p != null).length : 0, files: String(pick(x, AD.link) || ''),
      adv: (o.advP != null && o.advP !== '') || +o.adv ? (function(){ const B = amdEffOf(key, n), S = (function(){ try{ return SF_C.get(normName(toEn(String(pick(main, AD.cNo) || '').trim() || String(pick(main, AD.cTitle) || '').trim()))) || {}; }catch(e){ return {}; } })();
        let tot = 0; try{ tot = (ctTotalAmt(main).total) || 0; }catch(e){}
        return {fromP: B.advP != null ? B.advP : (S.advP != null ? +S.advP : null), toP: o.advP != null && o.advP !== '' ? +o.advP : null, from: B.adv || +S.adv || 0, to: +o.adv || 0, tot}; })() : null,
      pen: +o.rate ? (function(){ const B = amdEffOf(key, n), c = cendCfg.get(key) || {}; return {from: B.rate || +c.rate || 0, to: +o.rate}; })() : null};
  }
  const AMD_IC = {
    t: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
    m: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.8"/></svg>',
    b: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v14H4zM4 10h16M10 10v9"/></svg>',
    o: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>'};
  const amdMn = v => toFa(Math.round(cbhMoney(v)).toLocaleString('en-US'));
  function amdCardHtml(D, latest){
    const ch = [];
    if(D.time) ch.push('<div class="amd-c t"><span class="amd-ci">' + AMD_IC.t + '</span><div><small>زمان</small><b>' + (D.time.from ? '<s>' + toFa(D.time.from) + '</s><i>←</i>' : '') + toFa(D.time.to) + '</b></div>'
      + (D.time.d ? '<em>' + (D.time.d > 0 ? '+' + toFa(D.time.d) + ' روز' : '−' + toFa(-D.time.d) + ' روز') + '</em>' : '') + '</div>');
    if(D.money) ch.push('<div class="amd-c ' + (D.money.sign < 0 ? 'mn' : 'm') + '"><span class="amd-ci">' + AMD_IC.m + '</span><div><small>مبلغ · ' + (D.money.sign < 0 ? 'کاهش' : 'افزایش') + '</small><b><s>' + amdTm(D.money.from) + '</s><i>←</i>' + amdTm(D.money.to) + ' <u>تومان</u></b></div>'
      + '<em>' + (D.money.sign < 0 ? '−' : '+') + amdTm(D.money.amt) + '</em></div>');
    if(D.adj) ch.push('<div class="amd-c ad"><span class="amd-ci"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/></svg></span>'
      + '<div><small>تعدیل کلی بها</small><b>همهٔ ' + toFa(D.adjN) + ' ردیف ' + (D.adj > 0 ? 'افزایش' : 'کاهش') + ' یافت</b></div><em>' + (D.adj > 0 ? '+' : '−') + toFa(Math.abs(D.adj)) + '٪</em></div>');
    /* پیش‌پرداخت با برچسب روشن (مبلغ و درصدش، استهلاک)؛ مبلغ نامعتبر (احتمالاً درصد) هشدار */
    if(D.adv){ const A = D.adv, tot = +A.tot || 0, pr = v => tot && v ? ' <small class="amd-pc">' + toFa(Math.round(v / tot * 1000) / 10) + '٪ مبلغ قرارداد</small>' : '';
      const ln = [];
      if(A.to) ln.push('<span class="amd-al' + (A.to < 1000 ? ' bad' : '') + '"><u>مبلغ</u><b>' + (A.from && A.from !== A.to ? '<s>' + (A.from < 1000 ? 'نامعتبر' : amdTm(A.from)) + '</s><i>←</i>' : '') + amdTm(A.to) + ' <u>تومان</u></b>' + (A.to < 1000 ? '<small class="amd-pc">مبلغ نامعتبر — احتمالاً درصد وارد شده؛ الحاقیه را ویرایش کنید</small>' : pr(A.to)) + '</span>');
      if(A.toP != null) ln.push('<span class="amd-al"><u>استهلاک</u><b>' + (A.fromP != null && A.fromP !== A.toP ? '<s>' + toFa(A.fromP) + '٪</s><i>←</i>' : '') + toFa(A.toP) + '٪</b>' + (A.fromP != null && A.fromP === A.toP ? '<small class="amd-pc">بدون تغییر</small>' : '<small class="amd-pc">از هر صورت وضعیت</small>') + '</span>');
      ch.push('<div class="amd-c av"><span class="amd-ci">' + AMD_IC.m + '</span><div><small>پیش‌پرداخت</small><div class="amd-als">' + ln.join('') + '</div></div></div>'); }
    if(D.pen) ch.push('<div class="amd-c pn"><span class="amd-ci">' + AMD_IC.t + '</span><div><small>جریمهٔ تأخیر روزانه</small><b>' + (D.pen.from ? '<s>' + amdTm(D.pen.from) + '</s><i>←</i>' : '') + amdTm(D.pen.to) + ' <u>تومان</u></b></div></div>');
    if(D.rows.length){
      const nNew = D.rows.filter(r => r.neu).length, nCh = D.rows.length - nNew;
      ch.push('<details class="amd-c b"><summary><span class="amd-ci">' + AMD_IC.b + '</span><div><small>جدول بها</small><b>' + [nCh ? toFa(nCh) + ' ردیف تغییر بها' : '', nNew ? toFa(nNew) + ' ردیف تازه' : ''].filter(Boolean).join(' · ') + '</b></div><em>جزئیات</em></summary>'
        + '<div class="amd-rl"><div class="amd-rr amd-rh"><span>کد</span><span>شرح ردیف</span><span>بهای واحد (ریال)</span></div>' + D.rows.map(r => { const w = r.was !== '' && r.was != null ? cbhMoney(r.was) : 0, p = r.p !== '' && r.p != null ? cbhMoney(r.p) : 0, df = w && p ? Math.round((p - w) / w * 1000) / 10 : null;
            return '<div class="amd-rr' + (r.neu ? ' n' : '') + '"><span class="amd-rc">' + esc(r.c ? toFa(r.c) : '—') + '</span><span class="amd-rd"><b>' + esc(r.n || '') + '</b><small>' + (r.neu ? '<i class="amd-rn">ردیف تازه</i>' : '') + (r.u ? '<em>' + esc(r.u) + '</em>' : '') + '</small></span>'
              + '<span class="amd-rp"><b>' + (p ? amdMn(p) : '—') + '</b>' + (!r.neu && w ? '<small><s>' + amdMn(w) + '</s>' + (df ? '<i class="' + (df > 0 ? 'up' : 'dn') + '">' + (df > 0 ? '+' : '−') + toFa(Math.abs(df)) + '٪</i>' : '') + '</small>' : '') + '</span></div>'; }).join('') + '</div></details>');
    }
    amdCardHtml.__ch = ch.length ? '<div class="amd-cl">' + ch.join('') + '</div>' : '';
    return '<li class="amd-a' + (latest ? ' last' : '') + '"><span class="amd-dot">' + toFa(D.n) + '</span>'
      + '<div class="amd-card"><div class="amd-ch"><b>الحاقیهٔ ' + toFa(D.n) + '</b>' + (latest ? '<em class="amd-lt">آخرین</em>' : '') + (D.date ? '<small>' + toFa(D.date) + '</small>' : '')
      /* ویرایش و حذف هر الحاقیه */
      + (D.id && (function(){ try{ return can('write.adm'); }catch(e){ return false; } })() ? '<span class="amd-act"><button type="button" data-amded="' + esc(D.id) + '" title="ویرایش این الحاقیه">ویرایش</button><button type="button" class="del" data-amddel="' + esc(D.id) + '" title="حذف این الحاقیه">حذف</button></span>' : '') + '</div>'
      + (ch.length ? '<div class="amd-cl">' + ch.join('') + '</div>' : '<div class="amd-none">تغییری برای این الحاقیه ثبت نشده است</div>')
      + (D.note ? '<p class="amd-nt">' + esc(D.note) + '</p>' : '')
      + (D.files ? (function(){ try{ return fileRowsHtml(D.files, {cls: 'amd-fs', title: 'الحاقیهٔ ' + toFa(D.n)}); }catch(e){ return ''; } })() : '') + '</div></li>';
  }
  /* سابقهٔ قرارداد مثل ویرایش‌های سند طراحی — همیشه دیده می‌شود؛ هر الحاقیه وضعیت ابلاغ/رسیدگی خودش
     (همان نوار قرارداد)، نمودار گردش، فایل‌های قابل دانلود و تغییراتش را دارد. */
  function amdHistHtml(grp, main, ed){
    const I = p => svgIc(p, 2);
    const EXT_K = extKind;
    const filesH = (val, ttl, addId) => { let fl = []; try{ fl = attachList(val); }catch(e){}
      if(!fl.length) return '<div class="dz2-files none">' + (addId ? '<button type="button" class="dz2-addf" data-amded="' + esc(addId) + '">' + I('<path d="M12 5v14M5 12h14"/>') + 'افزودن فایل</button>' : '<span>بدون فایل</span>') + '</div>';
      return '<div class="dz2-files">' + fl.slice(0, 6).map(f => '<span class="dz2-f k-' + EXT_K(f.ext) + '" role="button" tabindex="0" data-admdl="' + esc(f.full) + '" data-admttl="' + esc(ttl + ' — ' + (f.name || '')) + '" title="' + esc('نمایش و دانلود ' + (f.name || '')) + '"><i>' + esc(String(f.ext || 'file').toUpperCase().slice(0, 4)) + '</i><span>' + esc(f.name || 'فایل') + '</span></span>').join('')
        + (fl.length > 6 ? '<span class="dz2-f more" role="button" tabindex="0" data-admdl="' + esc(fl.map(a => a.full).join('\n')) + '" data-admttl="' + esc(ttl) + '">+' + toFa(fl.length - 6) + '</span>' : '')
        + (fl.length > 1 ? '<span class="dz2-all" role="button" tabindex="0" data-admdl="' + esc(fl.map(a => a.full).join('\n')) + '" data-admttl="' + esc(ttl) + '">' + I('<path d="M12 5v10M8 11.5l4 4 4-4M6.5 19.5h11"/>') + 'دانلود همهٔ ' + toFa(fl.length) + ' فایل</span>' : '') + '</div>'; };
    const adds = grp.filter(x => cctAddV(x)).sort((a, b) => cctAddV(b) - cctAddV(a));
    const canW = (function(){ try{ return can('write.adm'); }catch(e){ return false; } })();
    const rows = adds.map((x, i) => {
      const D = amdDetail(x, grp, main), id = D.id, last = i === 0;
      const sm = [D.time ? (D.time.d ? (D.time.d > 0 ? 'تمدید ' + toFa(D.time.d) + ' روز' : toFa(-D.time.d) + ' روز کوتاه‌تر') : 'اتمام ' + toFa(D.time.to)) : '',
        D.money ? (D.money.sign < 0 ? '−' : '+') + amdTm(D.money.amt) + ' تومان' : '', D.adj ? 'تعدیل ' + toFa(D.adj) + '٪' : '',
        D.rows.length ? toFa(D.rows.length) + ' ردیف بها' : '', D.adv ? 'پیش‌پرداخت' : '', D.pen ? 'جریمه' : ''].filter(Boolean);
      let ch = ''; try{ amdCardHtml(D, last); ch = amdCardHtml.__ch || ''; }catch(e){}
      let fl = ''; try{ fl = admMilestonesHtml('contract', x).replace('گردش قرارداد', 'گردش الحاقیهٔ ' + toFa(D.n)); }catch(e){}
      let bar = ''; try{ bar = rfBarHtml('contract', x, canW); }catch(e){}
      const rst = String(pick(x, AD.review) || ''), tone = /رد|اصلاح/.test(rst) ? 'bad' : /تای?ید|تأیید/.test(rst) ? 'ok' : rst ? 'open' : 'old';
      return '<div class="amh-r t-' + tone + (last ? ' cur' : '') + '" data-amh="' + esc(id) + '">'
        + '<span class="amh-n">' + toFa(D.n) + '</span>'
        + '<div class="amh-c"><div class="amh-top"><b class="amh-t">الحاقیهٔ ' + toFa(D.n) + '</b>' + (last ? '<em class="amd-lt">آخرین</em>' : '') + (D.date ? '<span class="amh-dt">' + toFa(D.date) + '</span>' : '') + '<span class="amh-sp"></span>'
        +   (fl ? '<button type="button" class="amh-b" data-amhx="fl" aria-pressed="false">' + I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>') + '<span>گردش</span></button>' : '')
        +   (ch ? '<button type="button" class="amh-b" data-amhx="ch" aria-pressed="false">' + I('<path d="M4 6h16M4 12h10M4 18h7"/>') + '<span>جزئیات</span></button>' : '')
        +   '<button type="button" class="amh-b" data-amhgo="' + esc(id) + '" title="کارت کامل این الحاقیه: گردش، رسیدگی، نظرات و ویرایش سند">' + I('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>') + '<span>سند الحاقیه</span></button>'
        +   (canW ? '<button type="button" class="amh-b pri" data-amded="' + esc(id) + '">' + I('<path d="M4 20h4L18.5 9.5a2.1 2.1 0 00-3-3L5 17v3z"/><path d="M13.5 6.5l3 3"/>') + '<span>تغییرات</span></button><button type="button" class="amh-b amh-del" data-amddel="' + esc(id) + '" title="حذف الحاقیه">' + I('<path d="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>') + '</button>' : '') + '</div>'
        +   (sm.length ? '<div class="amh-sm">' + sm.map(t => '<span>' + esc(t) + '</span>').join('') + '</div>' : '')
        +   (D.note ? '<div class="amh-dsc">' + esc(D.note) + '</div>' : '')
        +   (bar ? '<div class="amh-st">' + bar + '</div>' : '')
        +   filesH(D.files, 'الحاقیهٔ ' + toFa(D.n), canW ? id : '')
        +   (ch ? '<div class="amh-p" data-amhp="ch">' + ch + '</div>' : '') + (fl ? '<div class="amh-p" data-amhp="fl">' + fl + '</div>' : '')
        + '</div></div>';
    });
    const st = normDate(String(pick(main, AD.cStart) || pick(main, AD.cDate) || '')) || '', E = cctEndOf(main), T = ctTotalAmt(main);
    rows.push('<div class="amh-r amh-o"><span class="amh-n o">' + AMD_IC.o + '</span><div class="amh-c"><div class="amh-top"><b class="amh-t">اصل قرارداد</b>' + (st ? '<span class="amh-dt">' + toFa(st) + '</span>' : '') + '</div>'
      + '<div class="amh-sm">' + [E.base ? 'اتمام ' + toFa(E.base) : '', T.base ? amdTm(T.base) + ' تومان' : '', (cbh.get(cendKey(main)) || []).length ? toFa((cbh.get(cendKey(main)) || []).length) + ' ردیف بها' : ''].filter(Boolean).map(t => '<span>' + esc(t) + '</span>').join('') + '</div>'
      + filesH(pick(main, AD.link), 'قرارداد ' + toFa(pick(main, AD.cNo) || ''), '') + '</div></div>');
    return '<div class="amh"><div class="amh-h"><b>سابقهٔ قرارداد</b><small>' + (adds.length ? toFa(adds.length) + ' الحاقیه · تازه‌ترین بالا' : 'بدون الحاقیه') + '</small></div><div class="amh-tl">' + rows.join('') + '</div></div>';
  }
  document.addEventListener('click', e => { const g = e.target.closest && e.target.closest('[data-amhgo]'); if(!g) return; e.preventDefault(); e.stopPropagation();
    try{ gotoAdminItem('contract', g.dataset.amhgo); }catch(er){} }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-amhx]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const r = b.closest('.amh-r'), k = b.dataset.amhx, on = !r.classList.contains('x-' + k); r.classList.toggle('x-' + k, on); b.setAttribute('aria-pressed', on); }, true);
  /* بخش «قرارداد و الحاقیه‌ها» روی کارت قرارداد — جدیدترین الحاقیه بالا، اصل قرارداد پایین */
  function ctAmdBlockHtml(r){
    try{
      const k = cctNoK(r); if(!k) return '';
      const grp = cctRows().filter(x => cctNoK(x) === k);
      const main = grp.find(x => !cctAddV(x)) || r;
      const adds = grp.filter(x => cctAddV(x)).sort((a, b) => cctAddV(b) - cctAddV(a));
      const T = ctTotalAmt(main), E = cctEndOf(main), eff = cbhEff(cendKey(main));
      let ed = false; try{ ed = canEditAdm('contract', main); }catch(e){}
      const mid = String(pick(main, AD.id) || '');
      const kpi = (t, v, sub, cls) => '<div class="amd-k' + (cls ? ' ' + cls : '') + '"><small>' + t + '</small><b>' + v + '</b>' + (sub ? '<em>' + sub + '</em>' : '') + '</div>';
      let h = '<div class="amd-blk" data-amdmain="' + esc(mid) + '">'
        + '<div class="amd-hd"><b>قرارداد و الحاقیه‌ها</b><small>' + (adds.length ? toFa(adds.length) + ' الحاقیه' : 'بدون الحاقیه') + '</small>'
        + (ed ? '<button type="button" class="amd-add" data-amdnew="' + esc(mid) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>الحاقیهٔ تازه</button>' : '') + '</div>'
        + '<div class="amd-ks">'
        +   kpi('مبلغ مؤثر', T.total ? amdTm(T.total) + ' <i>تومان</i>' : '—', T.add ? 'اصل ' + amdTm(T.base) + (T.add > 0 ? ' + ' : ' − ') + amdTm(Math.abs(T.add)) : '')
        +   kpi('اتمام مؤثر', E.end ? toFa(E.end) : '—', E.by && E.end !== E.base ? 'با الحاقیهٔ ' + toFa(E.by) : (E.base ? 'طبق اصل قرارداد' : ''))
        +   '<button type="button" class="amd-k amd-kb" data-amdtbl="' + esc(mid) + '"><small>جدول بهای مؤثر</small><b>' + (eff.length ? toFa(eff.length) + ' ردیف' : 'خالی') + '</b><em>' + (eff.some(x => x.src) ? 'با تغییرات الحاقیه‌ها' : (eff.length ? 'دیدن جدول' : (ed ? 'افزودن ردیف' : ''))) + '</em></button>'
        + '</div>';
      /* ردیف‌های جدول بهای مؤثر روی خود کارت (نه فقط «۲ ردیف») */
      let tbl = '';
      if(eff.length){ const tot = eff.reduce((t, x) => t + (cbhMoney(x.p) || 0) * (cbhMoney(x.q) || 0), 0), hasQ = eff.some(x => cbhMoney(x.q));
        tbl = '<details class="amd-ptd"><summary><b>جدول بهای مؤثر</b><small>' + toFa(eff.length) + ' ردیف' + (tot ? ' · جمع برآورد ' + toFa(Math.round(tot).toLocaleString('en-US')) + ' ریال' : '') + (eff.some(x => x.src) ? ' · با تغییرات الحاقیه‌ها' : '') + '</small></summary><div class="amd-pt"><div class="amd-ptr amd-pth"><span>کد</span><span>شرح</span><span>واحد</span><span>بهای واحد</span>' + (hasQ ? '<span>مقدار</span><span>جمع</span>' : '') + '</div>'
          + eff.slice(0, 8).map(x => '<div class="amd-ptr' + (x.src ? ' ch' : '') + '"><span>' + esc(x.c ? toFa(x.c) : '—') + '</span><span title="' + esc(x.n || '') + '">' + esc(x.n || '') + (x.src ? ' <i>الحاقیهٔ ' + toFa(x.src) + '</i>' : '') + '</span><span>' + esc(x.u || '') + '</span><span>' + (x.p !== '' && x.p != null ? toFa(Math.round(cbhMoney(x.p)).toLocaleString('en-US')) : '—') + '</span>'
            + (hasQ ? '<span>' + (cbhMoney(x.q) ? toFa(x.q) : '—') + '</span><span>' + (cbhMoney(x.q) && cbhMoney(x.p) ? toFa(Math.round(cbhMoney(x.p) * cbhMoney(x.q)).toLocaleString('en-US')) : '—') + '</span>' : '') + '</div>').join('')
          + (eff.length > 8 ? '<button type="button" class="amd-ptm" data-amdtbl="' + esc(mid) + '">همهٔ ' + toFa(eff.length) + ' ردیف ›</button>' : '')
          + (tot ? '<div class="amd-ptr amd-ptt"><span></span><span>جمع برآورد</span><span></span><span></span><span></span><span>' + toFa(Math.round(tot).toLocaleString('en-US')) + ' ریال</span></div>' : '') + '</div></details>'; }
      
      
      h += amdHistHtml(grp, main, ed) + tbl + '</div>';
      return h;
    }catch(e){ return ''; }
  }
  window.ctAmdBlockHtml = ctAmdBlockHtml;
  /* جدول بهای مؤثر (فقط‌خواندنی، با منبع هر ردیف) + ویرایش جدول اصل */
  function amdTblOpen(id){
    const main0 = cctRows().find(x => String(pick(x, AD.id)) === String(id)); if(!main0) return;
    const grp = cctRows().filter(x => cctNoK(x) === cctNoK(main0)), main = grp.find(x => !cctAddV(x)) || main0;
    const eff = cbhEff(cendKey(main));
    const m = amdShell('جدول بهای مؤثر', toFa(pick(main, AD.cNo) || '') + ' — ' + (pick(main, AD.cTitle) || 'قرارداد'));
    m.body.innerHTML = (eff.length ? '<div class="amd-et"><div class="amd-er amd-eh"><span>کد</span><span>شرح</span><span>واحد</span><span>بهای واحد (ریال)</span><span>منبع</span></div>'
        + eff.map(x => '<div class="amd-er' + (x.src ? ' ch' : '') + '"><span>' + esc(x.c ? toFa(x.c) : '—') + '</span><span>' + esc(x.n || '') + '</span><span>' + esc(x.u || '') + '</span>'
          + '<span><b>' + esc(x.p !== '' && x.p != null ? toFa(Math.round(cbhMoney(x.p)).toLocaleString('en-US')) : '—') + '</b>' + (x.was != null && x.was !== x.p && x.was !== '' ? '<s>' + esc(toFa(Math.round(cbhMoney(x.was)).toLocaleString('en-US'))) + '</s>' : '') + '</span>'
          + '<span><em class="' + (x.src ? (x.neu ? 'n' : 'c') : '') + '">' + (x.src ? (x.neu ? 'افزوده در الحاقیهٔ ' : 'تغییر در الحاقیهٔ ') + toFa(x.src) : 'اصل') + '</em></span></div>').join('') + '</div>'
        : '<div class="amd-empty">جدول بهای این قرارداد هنوز خالی است.</div>')
      + '<details class="amd-edm"' + (eff.length ? '' : ' open') + '><summary>ویرایش جدول اصل قرارداد</summary>' + cbhHtml(main) + '</details>';
  }
  /* پنجرهٔ سادهٔ مشترک */
  function amdShell(title, sub, mid){
    mid = mid || 'amdM';
    document.getElementById(mid) && document.getElementById(mid).remove();
    const bg = document.createElement('div'); bg.id = mid; bg.className = 'amd-bg';
    bg.innerHTML = '<div class="amd-m" role="dialog" aria-modal="true"><div class="amd-mh"><span class="amd-mi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg></span>'
      + '<div><b>' + esc(title) + '</b><small>' + esc(sub || '') + '</small></div><button type="button" class="amd-x" data-amdx="1" aria-label="بستن">×</button></div><div class="amd-mb"></div><div class="amd-mf" hidden></div></div>';
    document.body.appendChild(bg);
    const close = () => { bg.remove(); document.removeEventListener('keydown', esc1, true); };
    /* Esc و × فقط همین پنجره را می‌بندند؛ پنجرهٔ زیرین (فرم ثبت تازه، کارت قرارداد) سر جایش می‌ماند */
    const esc1 = e => { if(e.key !== 'Escape') return; const all = document.querySelectorAll('.amd-bg'); if(all[all.length - 1] !== bg) return;
      const ae = document.activeElement; if(ae && ae !== document.body && !bg.contains(ae)) return;   // پنجرهٔ تأیید/پیام روی آن باز است
      e.stopPropagation(); e.stopImmediatePropagation(); e.preventDefault(); close(); };
    document.addEventListener('keydown', esc1, true);
    bg.addEventListener('click', e => { if(e.target === bg || e.target.closest('[data-amdx]')){ e.stopPropagation(); e.preventDefault(); close(); } });
    return {bg, body: bg.querySelector('.amd-mb'), foot: bg.querySelector('.amd-mf'), close};
  }
  /* فرم الحاقیهٔ تازه */
  function ctAmdOpen(id, editId, opts){
    opts = opts || {};
    const r0 = (typeof admRowById === 'function' ? admRowById(id, 'contract') : null) || cctRows().find(x => String(pick(x, AD.id)) === String(id)); if(!r0) return;
    const grp = cctRows().filter(x => cctNoK(x) === cctNoK(r0)); if(grp.indexOf(r0) === -1 && !grp.some(x => String(pick(x, AD.id)) === String(pick(r0, AD.id)))) grp.push(r0);
    const main = grp.find(x => !cctAddV(x)) || r0;
    const nx = ctNextAdd(main), mkey = cendKey(main);
    let T = ctTotalAmt(main), E = cctEndOf(main);
    /* ویرایش الحاقیهٔ ثبت‌شده در همین فرم */
    let AE = {};
    if(editId){ const xr = grp.find(x => String(pick(x, AD.id)) === String(editId) && cctAddV(x)) || (cctAddV(r0) && String(pick(r0, AD.id)) === String(editId) ? r0 : null);
      /* ویرایش هرگز بی‌صدا به «الحاقیهٔ تازه» تبدیل نمی‌شود */
      if(!xr){ showDialog('err', 'الحاقیه پیدا نشد', 'این الحاقیه در فهرست قراردادها پیدا نشد؛ صفحه را تازه کنید.'); return; }
      if(xr){ const D = amdDetail(xr, grp, main), o = amdMeta.get(mkey + '#A' + cctAddV(xr)) || {};
        AE = {row: xr, ntf: String(pick(xr, AD.cNotify) || ''), own: String(pick(xr, AD_OWNER.contract) || ''), sent: normDate(String(pick(xr, AD.cDate) || '')) || '', due: normDate(String(pick(xr, AD.due) || '')) || '', rv: String(pick(xr, AD.review) || ''), id: String(editId), n: D.n, date: D.date, end: D.time ? D.time.to : '', amt: D.money ? D.money.amt : 0, sign: D.money ? D.money.sign : 1, adj: +o.adj || 0,
          advP: o.advP != null && o.advP !== '' ? o.advP : '', adv: +o.adv || 0, rate: +o.rate || 0, note: o.note || String(pick(xr, AD.cSubject) || ''), rows: cbh.get(mkey + '#A' + D.n) || [], files: D.files,
          t: Array.isArray(o.t) && o.t.length ? o.t.slice() : [D.time ? 't' : '', D.money ? 'm' : '', (cbh.get(mkey + '#A' + D.n) || []).length || +o.adj ? 'b' : ''].filter(Boolean)};
        if(AE.advP !== '' || AE.adv) AE.t.indexOf('a') === -1 && AE.t.push('a');
        if(AE.rate) AE.t.indexOf('j') === -1 && AE.t.push('j');
        /* مبنای ویرایش = وضع قرارداد پیش از همین الحاقیه (نه با خودش) */
        const gB = grp.filter(x => !cctAddV(x) || cctAddV(x) < D.n);
        T = ctTotalAmt(main, gB); E = cctEndOf(main, gB); AE.D = D; } }
    /* جدول پایهٔ این الحاقیه: جدول مؤثر پیش از آن */
    const eff = AE.n ? cbhBefore(mkey, AE.n) : cbhEff(mkey);
    const EF = amdEffOf(mkey, AE.n || 0), SF0 = (function(){ try{ return SF_C.get(normName(toEn(String(pick(main, AD.cNo) || '').trim() || String(pick(main, AD.cTitle) || '').trim()))) || {}; }catch(e){ return {}; } })();
    const advP0 = EF.advP != null ? EF.advP : (SF0.advP != null ? +SF0.advP : null), adv0 = EF.adv || +SF0.adv || 0;
    const rate0 = (function(){ try{ return EF.rate || +((cendCfg.get(mkey) || {}).rate) || Math.round((T.total || 0) * CEND_DEF_RATE) || 0; }catch(e){ return 0; } })();
    const m = amdShell(AE.n ? 'ویرایش الحاقیهٔ ' + toFa(AE.n) : 'الحاقیهٔ تازه', toFa(pick(main, AD.cNo) || '') + ' — ' + (pick(main, AD.cTitle) || 'قرارداد') + (pick(main, AD.cParty) ? ' · ' + pick(main, AD.cParty) : ''));
    const tg = (k, t, d, ic) => '<button type="button" class="amd-tg" data-amdt="' + k + '" aria-pressed="false"><span class="amd-tgi">' + ic + '</span><span><b>' + t + '</b><small>' + d + '</small></span><i class="amd-ck"></i></button>';
    const pre = AE.n ? 'پیش از این الحاقیه' : 'فعلی';
    /* الحاقیه همان قالب فرم ثبت سند — بخش‌های شماره‌دار، نوار بخش‌ها، ستون کناری «ابلاغ و رسیدگی» و «پیوست» با همان اجزا */
    let amdDesk = false; try{ amdDesk = matchMedia('(min-width:1180px)').matches; }catch(e){}
    const AI = {doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>',
      list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>',
      cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
      note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
      flow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="12" r="2.5"/><circle cx="12" cy="12" r="2.5"/><path d="M7.5 12h2M14.5 12h2"/></svg>',
      clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5l-7.8 7.8a5 5 0 01-7.1-7.1l8.1-8.1a3.3 3.3 0 014.7 4.7l-8.1 8.1a1.7 1.7 0 01-2.4-2.4l7.4-7.4"/></svg>'};
    const AMD_SEC = ['مشخصات الحاقیه', 'تغییرات الحاقیه', 'زمان‌بندی و مسئول', 'شرح الحاقیه'];
    const aso = (i, ic, cls) => '<section data-afs="' + i + '" class="af-sec ' + (cls || 'one') + '"><div class="af-h"><span class="af-hi">' + AI[ic] + '</span><b>' + (AMD_SEC[i] || (i === 4 ? 'ابلاغ و رسیدگی' : 'پیوست')) + '</b></div><div class="af-grid">';
    const asc = '</div></section>';
    const amdOwn = AE.n ? AE.own : (String(pick(main, AD_OWNER.contract) || '') || (function(){ try{ return activeUserName(); }catch(e){ return ''; } })());
    const amdRv0 = AE.n ? (AE.rv || '') : 'در حال تنظیم';
    const amdNtf = rv => { try{ return (typeof NOTIFY_BY_REVIEW !== 'undefined' && NOTIFY_BY_REVIEW[rv]) || ''; }catch(e){ return ''; } };
    const amdNtfTx = v => { try{ return v ? notifyText(v) : '—'; }catch(e){ return v || '—'; } };
    const amdFlow = (function(){ const nv = AE.n ? (AE.ntf || amdNtf(amdRv0)) : (amdNtf(amdRv0) || 'درون‌سازمانی');
        let fr = ''; try{ fr = window.afrHtml('amd-rv', amdRv0).replace('<div class="field af-chips afr', '<div class="field af-chips afr afr-fold'); }catch(e){}
        if(!AE.n) fr = fr.replace('<div class="afr-path"', '<button type="button" class="afr-more" data-afrmore="1" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg><span><b>تغییر مرحله</b><small>برای ثبت الحاقیهٔ قدیمی، تأییدشده یا بسته‌شده</small></span></button><div class="afr-path"');
        return '<div class="field af-autonf"><label>وضعیت ابلاغ <i>خودکار</i></label><span class="af-nf" data-afnf="1">' + esc(amdNtfTx(nv)) + '</span><small>از مرحلهٔ رسیدگی تعیین می‌شود</small></div>'
          + fr + '<small class="af-hint">' + (AE.n ? 'مرحله از نوار گردش روی کارت الحاقیه عوض می‌شود؛ مسئولین بررسی از «ویرایش سند».' : 'مسئولین بررسی بعد از ثبت، با «ویرایش سند» تعیین می‌شوند.') + '</small>'; })();
    m.body.innerHTML = '<div class="af ' + (amdDesk ? 'af-2c' : 'af-1c') + ' amd-af">' + (amdDesk ? '<div class="af-main">' : '')
      + '<nav class="af-nav" aria-label="بخش‌های فرم">' + AMD_SEC.map((t, k) => '<button type="button" data-afgo="' + k + '"' + (k ? '' : ' class="on"') + '><i><span>' + toFa(k + 1) + '</span></i><b>' + t + '</b></button>').join('') + '</nav>'
      + (AE.n ? '<div class="amd-edh"><span class="amd-edn">' + toFa(AE.n) + '</span><div><b>ویرایش الحاقیهٔ ثبت‌شده</b><small>' + (AE.date ? 'تاریخ الحاقیه ' + toFa(AE.date) : 'تاریخ الحاقیه ثبت نشده') + ' · مقادیر زیر از همین الحاقیه خوانده شده‌اند؛ هر کدام را اصلاح کنید و «ذخیره» بزنید.</small></div></div>' : '')
      + aso(0, 'doc', 'one amd-c')
      + '<div class="amd-now' + (AE.n ? ' pre' : '') + '"><div><small>مبلغ مؤثر ' + pre + '</small><b>' + (T.total ? amdTm(T.total) + ' تومان' : '—') + '</b></div><div><small>اتمام مؤثر ' + pre + '</small><b>' + (E.end ? toFa(E.end) : '—') + '</b></div><div><small>جدول بها</small><b>' + toFa(eff.length) + ' ردیف</b></div></div>'
      + '<div class="amd-g2"><div class="field"><label>شمارهٔ الحاقیه</label><input type="text" data-amd="no" inputmode="numeric" value="' + toFa(AE.n || nx) + '"></div>'
      + '<div class="field"><label>تاریخ الحاقیه</label><input type="text" class="date-in" data-amd="date" value="' + esc(toFa(AE.date || '')) + '" placeholder="تاریخ امضای الحاقیه"></div></div>'
      + asc + aso(1, 'list', 'one amd-c')
      + '<div class="amd-q">این الحاقیه چه چیزی را تغییر می‌دهد؟ <small>یک یا چند مورد</small></div>'
      + '<div class="amd-tgs">'
      +   tg('t', 'زمان', 'تمدید یا تغییر تاریخ اتمام', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>')
      +   tg('m', 'مبلغ', 'افزایش یا کاهش مبلغ قرارداد', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.8"/></svg>')
      +   tg('b', 'جدول بها', 'ردیف تازه یا تغییر بهای واحد', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v14H4zM4 10h16M10 10v9"/></svg>')
      +   tg('a', 'پیش‌پرداخت', 'مبلغ یا درصد استهلاک', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M17 7.5c0-1.9-2.2-3-5-3s-5 1.1-5 3 2.2 2.6 5 3.2 5 1.4 5 3.3-2.2 3-5 3-5-1.1-5-3"/></svg>')
      +   tg('j', 'جریمهٔ تأخیر', 'نرخ روزانهٔ جریمه', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>')
      + '</div>'
      + '<section class="amd-p" data-amdp="t" hidden><label class="amd-f"><span>تاریخ اتمام جدید</span><input type="text" class="date-in" data-amd="end" value="' + esc(AE.end ? toFa(AE.end) : '') + '" placeholder="' + esc(E.end ? toFa(E.end) : '۱۴۰۵/۱۲/۲۹') + '"></label><small class="amd-hint" data-amdh="t">' + (E.end ? 'اتمام ' + pre + ' ' + toFa(E.end) : '') + '</small></section>'
      + '<section class="amd-p" data-amdp="m" hidden><div class="amd-seg" role="group"><button type="button" class="' + (AE.sign === -1 ? '' : 'on') + '" data-amdsg="1">افزایش</button><button type="button" class="' + (AE.sign === -1 ? 'on' : '') + '" data-amdsg="-1">کاهش</button></div>'
      +   '<label class="amd-f"><span>مبلغ تغییر (ریال)</span><input type="text" class="money-in" inputmode="numeric" data-amd="amt" value="' + (AE.amt ? toFa(Math.round(AE.amt).toLocaleString('en-US')) : '') + '" placeholder="مثلاً ۵۰۰٬۰۰۰٬۰۰۰"></label><small class="amd-hint" data-amdh="m"></small></section>'
      + '<section class="amd-p" data-amdp="a" hidden><div class="amd-g3"><label class="amd-f"><span>درصد پیش‌پرداخت (٪) <small>از مبلغ مؤثر</small></span><input type="text" inputmode="decimal" data-amd="advR" value="' + (AE.adv && T.total ? toFa(Math.round(AE.adv / T.total * 10000) / 100) : '') + '" placeholder="' + (adv0 && T.total ? 'فعلی ' + toFa(Math.round(adv0 / T.total * 10000) / 100) + '٪' : 'مثلاً ۲۰') + '"></label>'
      +   '<label class="amd-f"><span>درصد استهلاک پیش‌پرداخت (٪) <small>از هر صورت وضعیت</small></span><input type="text" inputmode="decimal" data-amd="advP" value="' + esc(AE.advP !== '' && AE.advP != null ? toFa(AE.advP) : '') + '" placeholder="' + (advP0 != null ? 'فعلی ' + toFa(advP0) + '٪' : 'مثلاً ۲۵') + '"></label>'
      +   '<label class="amd-f"><span>مبلغ پیش‌پرداخت (ریال) <small>خودکار از درصد</small></span><input type="text" class="money-in" inputmode="numeric" data-amd="adv" value="' + (AE.adv ? toFa(Math.round(AE.adv).toLocaleString('en-US')) : '') + '" placeholder="' + (adv0 ? 'فعلی ' + toFa(Math.round(adv0).toLocaleString('en-US')) : 'بدون تغییر') + '"></label></div>'
      +   '<small class="amd-hint">' + (advP0 != null || adv0 ? 'فعلی: ' + [advP0 != null ? toFa(advP0) + '٪ استهلاک' : '', adv0 ? amdTm(adv0) + ' تومان' : ''].filter(Boolean).join(' · ') + (EF.advPBy || EF.advBy ? ' (طبق الحاقیهٔ ' + toFa(EF.advPBy || EF.advBy) + ')' : '') : 'پیش‌پرداختی برای این قرارداد ثبت نشده') + '</small></section>'
      + '<section class="amd-p" data-amdp="j" hidden><label class="amd-f"><span>جریمهٔ تأخیر روزانهٔ تازه (ریال)</span><input type="text" class="money-in" inputmode="numeric" data-amd="rate" value="' + (AE.rate ? toFa(Math.round(AE.rate).toLocaleString('en-US')) : '') + '" placeholder="' + (rate0 ? 'فعلی ' + toFa(Math.round(rate0).toLocaleString('en-US')) : 'مثلاً ۵٬۰۰۰٬۰۰۰') + '"></label>'
      +   '<small class="amd-hint">' + (rate0 ? 'نرخ فعلی ' + amdTm(rate0) + ' تومان در روز' + (EF.rateBy ? ' (طبق الحاقیهٔ ' + toFa(EF.rateBy) + ')' : '') : '') + '</small></section>'
      + '<section class="amd-p" data-amdp="b" hidden>'
      +   '<div class="amd-adj"><span class="amd-adji"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/></svg></span>'
      +   '<div><b>تعدیل کلی همهٔ بهاها</b><small>' + (eff.length ? 'روی هر ' + toFa(eff.filter(x => x.p !== '' && x.p != null).length) + ' ردیف؛ منفی = کاهش' : 'جدول بها هنوز خالی است') + '</small></div>'
      +   '<label class="amd-adjf"><input type="text" inputmode="decimal" data-amd="adj" value="' + (AE.adj ? toFa(AE.adj) : '') + '" placeholder="۰"' + (eff.length ? '' : ' disabled') + '><i>٪</i></label></div>'
      +   '<small class="amd-hint" data-amdh="b"></small>'
      +   '<div class="amd-bsep"><span>جدول بها — اثر این الحاقیه روی هر ردیف</span></div><div class="amd-bl"></div><div class="amd-btot" data-amdbt="1" hidden></div><div class="amd-ba">'
      +   (eff.length ? '<button type="button" class="pg-lk" data-amdbpick="1">افزودن دوباره ردیف قرارداد</button>' : '') + '</div>'
      +   '<div class="amd-pk" hidden><input type="search" class="amd-pq" placeholder="جست‌وجوی کد یا شرح…"><div class="amd-pl"></div></div></section>'
      + asc + aso(2, 'cal', 'three')
      + '<div class="field"><label>تاریخ ابلاغ <small>خالی = تاریخ الحاقیه</small></label><input type="text" class="date-in" data-amd="sent" value="' + esc(AE.sent ? toFa(AE.sent) : '') + '" placeholder="همان تاریخ الحاقیه"></div>'
      + '<div class="field"><label>موعد پیگیری</label><input type="text" class="date-in" data-amd="due" value="' + esc(AE.due ? toFa(AE.due) : '') + '" placeholder="اختیاری"></div>'
      + '<div class="field"><label>مسئول</label><input type="text" data-amd="own" data-list="engineerList" value="' + esc(amdOwn) + '" placeholder="نام مسئول" autocomplete="off"></div>'
      + asc + aso(3, 'note', 'one')
      + '<div class="field"><label>شرح الحاقیه <small>اختیاری — دلیل و خلاصهٔ تغییرات</small></label><textarea data-amd="note" rows="2" placeholder="مثلاً افزایش احجام به‌دلیل تغییر نقشه‌ها">' + esc(AE.note || '') + '</textarea></div>' + asc
      + (amdDesk ? '</div><div class="af-side">' : '')
      + aso(4, 'flow', 'one') + amdFlow + asc
      + aso(5, 'clip', 'one') + (typeof attachFieldHtml === 'function' ? attachFieldHtml(AE.files || '', 'contract') : '') + asc
      + (amdDesk ? '</div>' : '') + '</div>';
    m.foot.hidden = false;
    m.foot.innerHTML = '<span class="amd-er" role="alert"></span><button type="button" class="mini" data-amdx="1">انصراف</button><button type="button" class="mini go" data-amdsave="1">' + (AE.n ? 'ذخیرهٔ الحاقیه' : 'ثبت الحاقیه') + '</button>';
    const B = m.bg, sel = new Set(); let sign = AE.sign === -1 ? -1 : 1;
    const g = k => String((B.querySelector('[data-amd="' + k + '"]') || {}).value || '').trim();
    /* مرحله از همان نوار رسیدگی فرم سند؛ ابلاغ خودکار از مرحله (مثل قرارداد) */
    const segV = k => { if(AE.n) return ''; const rs = B.querySelector('.amd-af .afr select'), rv = rs ? rs.value : 'در حال تنظیم';
      return k === 'rv' ? rv : k === 'ntf' ? (amdNtf(rv) || 'درون‌سازمانی') : ''; };
    B.addEventListener('change', e => { if(!e.target.closest || !e.target.closest('.amd-af .afr')) return; const nf = B.querySelector('.amd-af [data-afnf]'); if(nf && !AE.n) nf.textContent = amdNtfTx(segV('ntf')); });
    /* خطای فرم کنار دکمهٔ ثبت و روی همان فیلد */
    const bad = (msg, el) => { B.querySelectorAll('.amd-bad').forEach(x => x.classList.remove('amd-bad')); const er = B.querySelector('.amd-er'); if(er) er.textContent = msg || '';
      if(el){ el.classList.add('amd-bad'); try{ el.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }catch(e){} if(el.focus && el.tagName === 'INPUT') setTimeout(() => el.focus(), 60); } };
    B.addEventListener('input', () => { if(B.querySelector('.amd-bad')) bad(''); });
    /* فایل الحاقیه همان لحظه بارگذاری می‌شود؛ پیوندش در ستون «لینک» همان ردیف الحاقیه */
    const ups = [];   // {name, url, st:'up'|'ok'|'bad', el}
    const upIc = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
    const upAdd = files => Array.from(files || []).forEach(f => {
      const ext = (String(f.name).split('.').pop() || '').toUpperCase().slice(0, 4), o = {name: f.name, url: '', st: 'up'};
      const el = document.createElement('div'); el.className = 'amd-fi'; el.innerHTML = '<i>' + esc(ext) + '</i><b title="' + esc(f.name) + '">' + esc(f.name) + '</b><em>در حال بارگذاری…</em><button type="button" data-amdfrm="1" aria-label="برداشتن">' + upIc + '</button>';
      o.el = el; ups.push(o); B.querySelector('.amd-fl').appendChild(el);
      const em = el.querySelector('em');
      (typeof uploadAny === 'function' ? uploadAny : window.uploadAny)(f, p => { if(p != null && isFinite(p)) em.textContent = toFa(Math.round(p <= 1 ? p * 100 : p)) + '٪'; }, 'contract')
        .then(u => { o.url = u; o.st = 'ok'; el.classList.add('ok'); em.textContent = 'بارگذاری شد'; try{ upLog([u], 'contract'); }catch(e){} })
        .catch(er => { o.st = 'bad'; el.classList.add('bad'); em.textContent = String(er && er.message || 'بارگذاری نشد').slice(0, 60); });
    });
    { const z = B.querySelector('.amd-up'); if(z){
      z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('drag'); });
      z.addEventListener('dragleave', () => z.classList.remove('drag'));
      z.addEventListener('drop', e => { e.preventDefault(); z.classList.remove('drag'); upAdd(e.dataTransfer && e.dataTransfer.files); }); } }
    /* جدول بهای الحاقیه، هم‌شکل جدول بهای قرارداد: سرستون، دو جدول تأمین و اجرا با جمع هر کدام و جمع کل.
       همهٔ ردیف‌های قرارداد با مقدار فعلی پر می‌شوند تا همان‌جا ویرایش شوند؛ ردیف دست‌نخورده ذخیره نمی‌شود.
       زیر هر ردیف اثر این الحاقیه دیده می‌شود: بهای قرارداد ← بهای تازه (با تعدیل کلی یا بهای نوشته‌شده) و تفاوت جمع. */
    const fmR = n => toFa(Math.round(n).toLocaleString('en-US'));
    const brow = (x, was, cur) => { const v = cur || x, mn = q => q !== '' && q != null && cbhMoney(q) ? fmR(cbhMoney(q)) : '';
      return '<div class="amd-br" data-t="' + esc(x.t || '') + '" data-was="' + esc(was != null ? String(was) : '') + '"' + (was != null ? ' data-o="' + esc(JSON.stringify({c: x.c || '', n: x.n || '', u: x.u || '', p: x.p === '' || x.p == null ? '' : cbhMoney(x.p), q: x.q === '' || x.q == null ? '' : +x.q})) + '"' : '') + '>'
      + '<input type="text" data-b="c" placeholder="کد" value="' + esc(v.c ? toFa(v.c) : '') + '"><input type="text" data-b="n" placeholder="' + (x.t === 's' ? 'مثلاً رنگ اپوکسی' : 'شرح ردیف') + '" value="' + esc(v.n || '') + '" list="qtItList" title="' + esc(v.n || '') + '">'
      + '<input type="text" data-b="u" placeholder="واحد" value="' + esc(v.u || '') + '" list="cbhUList"><input type="text" class="money-in" inputmode="numeric" data-b="p" placeholder="بهای واحد" value="' + esc(mn(v.p)) + '">'
      + '<input type="text" inputmode="decimal" data-b="q" placeholder="مقدار" value="' + esc(v.q !== '' && v.q != null ? toFa(v.q) : '') + '">'
      + '<output class="amd-bs" data-amdbs="1">—</output>'
      + '<button type="button" class="sp-x" data-amdbrm="1" aria-label="حذف">×</button>'
      + '<small class="amd-be" data-amdbe="1">' + (was != null && was !== '' ? 'بهای قرارداد ' + esc(fmR(cbhMoney(was))) + ' ریال' : 'ردیف تازه') + '</small></div>'; };
    const bSec = (t, inner, n) => '<div class="amd-bsec" data-bt="' + t + '"><div class="amd-bgh' + (t ? '' : ' lg') + '" data-bgh="' + t + '"><span><b>' + CBH_TY_T[t] + '</b><small data-bgn="' + t + '">' + toFa(n) + ' ردیف · ' + CBH_TY_S[t] + '</small></span><output data-amdgs="' + t + '">—</output></div>'
      + '<div class="amd-brs">' + inner + '</div>' + (t ? '<button type="button" class="amd-badd" data-amdbnew="' + t + '">+ ردیف ' + CBH_TY[t] + '</button>' : '') + '</div>';
    const bRows = t => B.querySelector('.amd-bsec[data-bt="' + t + '"] .amd-brs') || B.querySelector('.amd-bsec[data-bt="i"] .amd-brs');
    const bFill = () => { const bl = B.querySelector('.amd-bl'); if(!bl || bl.querySelector('.amd-br')) return;
      const mine = (AE.rows || []).slice();
      const all = eff.map(x => { const i = mine.findIndex(y => amdRowSame(y, x)); const cur = i !== -1 ? Object.assign({}, x, mine.splice(i, 1)[0]) : null; return {t: x.t || '', h: brow(x, x.p == null ? '' : x.p, cur)}; })
        .concat(mine.map(y => ({t: y.t || '', h: brow(y, null)})));
      const by = t => all.filter(o => o.t === t);
      bl.innerHTML = '<div class="amd-bth"><span>کد</span><span>شرح ردیف</span><span>واحد</span><span>بهای واحد (ریال)</span><span>مقدار</span><span>جمع (ریال)</span><span></span></div>'
        + (by('').length ? bSec('', by('').map(o => o.h).join(''), by('').length) : '')
        + bSec('s', by('s').map(o => o.h).join(''), by('s').length) + bSec('i', by('i').map(o => o.h).join(''), by('i').length); };
    /* مبلغ هر ردیف = بهای واحد × مقدار. ردیف دست‌نخورده با تعدیل کلی؛ ردیف ویرایش‌شده با بهای خودش (همان قاعدهٔ ثبت). */
    const bCalc = () => { const bl = B.querySelector('.amd-bl'), bt = B.querySelector('[data-amdbt]'); if(!bl || !bt) return;
      const pj = cbhPct(g('adj')), adjOn = isFinite(pj) && !!pj;
      let tot = 0, tot0 = 0, n = 0, nd = 0; const G = {}, G0 = {};
      bl.querySelectorAll('.amd-br').forEach(r => { const v = k => (r.querySelector('[data-b="' + k + '"]') || {}).value || '';
        let O = null; try{ O = r.dataset.o ? JSON.parse(r.dataset.o) : null; }catch(e){}
        const p1 = cbhMoney(v('p')), q = cbhMoney(v('q'));
        const edited = !O || cbhMoney(O.p) !== p1 || cbhMoney(O.q) !== q || String(O.n || '') !== String(v('n')).trim();
        const p = !edited && adjOn && O && O.p !== '' ? cbhMoney(cbhAdjP(O.p, pj)) : p1;
        const s = p * q, s0 = O ? cbhMoney(O.p) * cbhMoney(O.q) : 0, ch = !O || p !== cbhMoney(O.p) || q !== cbhMoney(O.q);
        const o = r.querySelector('[data-amdbs]'), be = r.querySelector('[data-amdbe]'), t = r.dataset.t || '';
        if(o){ o.textContent = s ? fmR(s) : '—'; o.title = s ? fmR(s) + ' ریال' : 'بهای واحد × مقدار'; o.classList.toggle('up', ch && s > s0); o.classList.toggle('dn', ch && s < s0); }
        r.classList.toggle('ch', ch);
        if(be){ const d = s - s0, pc = O && cbhMoney(O.p) ? Math.round((p - cbhMoney(O.p)) / cbhMoney(O.p) * 1000) / 10 : null;
          be.className = 'amd-be' + (ch && d > 0 ? ' up' : ch && d < 0 ? ' dn' : '');
          be.innerHTML = !O ? 'ردیف تازه' + (s ? ' · <span class="bv">+' + fmR(s) + ' ریال</span>' : '')
            : !ch ? 'بهای قرارداد ' + fmR(cbhMoney(O.p)) + ' ریال · بدون تغییر'
            : 'بهای قرارداد ' + fmR(cbhMoney(O.p)) + ' ← <span class="bv">' + fmR(p) + '</span> ریال' + (pc ? ' <span class="bp" dir="ltr">' + (pc > 0 ? '+' : '−') + toFa(Math.abs(pc)) + '٪</span>' : '')
              + (!edited && adjOn ? ' <span class="bt">تعدیل کلی</span>' : '') + (d ? ' · جمع <span class="bv" dir="ltr">' + (d > 0 ? '+' : '−') + fmR(Math.abs(d)) + '</span>' : ''); }
        G[t] = (G[t] || 0) + s; G0[t] = (G0[t] || 0) + s0;
        if(s){ tot += s; n++; } tot0 += s0; if(ch && (s || s0)) nd++; });
      bl.querySelectorAll('[data-amdgs]').forEach(o => { const t = o.dataset.amdgs, a = G[t] || 0, a0 = G0[t] || 0;
        o.innerHTML = (a0 && a !== a0 ? '<s>' + fmR(a0) + '</s>' : '') + (a ? fmR(a) : '—'); o.className = a > a0 ? 'up' : a < a0 ? 'dn' : ''; });
      bl.querySelectorAll('[data-bgn]').forEach(sm => { const t = sm.dataset.bgn; sm.textContent = toFa(bl.querySelectorAll('.amd-bsec[data-bt="' + t + '"] .amd-br').length) + ' ردیف · ' + CBH_TY_S[t]; });
      const dif = tot - tot0;
      bt.hidden = !n && !tot0;
      bt.innerHTML = '<span><u>جمع برآورد قرارداد</u><b>' + fmR(tot0) + ' ریال</b><small>' + amdTm(tot0) + ' تومان</small></span>'
        + '<span><u>جمع پس از این الحاقیه</u><b>' + fmR(tot) + ' ریال</b><small>' + toFa(n) + ' ردیف · ' + amdTm(tot) + ' تومان</small></span>'
        + '<span class="' + (dif > 0 ? 'up' : dif < 0 ? 'dn' : '') + '"><u>اثر این الحاقیه</u><b dir="ltr">' + (dif > 0 ? '+' : dif < 0 ? '−' : '') + fmR(Math.abs(dif)) + ' ریال</b><small>' + (nd ? toFa(nd) + ' ردیف تغییرکرده یا تازه' : 'بدون تغییر') + (tot0 && dif ? ' · ' + (dif > 0 ? '+' : '−') + toFa(Math.abs(Math.round(dif / tot0 * 1000) / 10)) + '٪' : '') + '</small></span>'; };
    /* درصد پیش‌پرداخت ⇄ مبلغ (بر پایهٔ مبلغ مؤثر پس از این الحاقیه) */
    B.addEventListener('input', e => { const t = e.target; if(!t || !t.dataset) return; const k = t.dataset.amd; if(k !== 'advR' && k !== 'adv' && k !== 'amt') return;
      const base = (T.total || 0) + (sel.has('m') ? sign * (moneyNum(g('amt')) || 0) : 0), fR = B.querySelector('[data-amd="advR"]'), fA = B.querySelector('[data-amd="adv"]'); if(!fR || !fA || !base) return;
      if(k === 'advR' || (k === 'amt' && fR.value.trim())){ const r = parseFloat(toEn(fR.value).replace(/[^\d.]/g, '')); fA.value = isFinite(r) ? toFa(Math.round(base * r / 100).toLocaleString('en-US')) : ''; }
      else if(k === 'adv'){ const a = moneyNum(fA.value) || 0; fR.value = a ? toFa(Math.round(a / base * 10000) / 100) : ''; } });
    const hint = () => { bCalc();
      const ht = B.querySelector('[data-amdh="t"]'), e2 = normDate(toEn(g('end')));
      if(ht) ht.textContent = e2 && E.end ? (() => { const d = amdDays(E.end, e2); return 'از ' + toFa(E.end) + ' به ' + toFa(e2) + (d ? ' · ' + (d > 0 ? toFa(d) + ' روز تمدید' : toFa(-d) + ' روز کوتاه‌تر') : ''); })() : (E.end ? 'اتمام ' + pre + ' ' + toFa(E.end) : '');
      const hm = B.querySelector('[data-amdh="m"]'), a = moneyNum(g('amt')) || 0;
      const T0 = T.total;
      if(hm) hm.textContent = a ? 'مبلغ مؤثر: ' + amdTm(T0) + ' ← ' + amdTm(T0 + sign * a) + ' تومان' : '';
      const hb = B.querySelector('[data-amdh="b"]'), pj = cbhPct(g('adj'));
      if(hb){ const ex = eff.find(x => x.p !== '' && x.p != null); hb.textContent = isFinite(pj) && pj && ex ? 'نمونه: «' + (ex.n || ex.c) + '» از ' + amdMn(ex.p) + ' به ' + amdMn(cbhAdjP(ex.p, pj)) + ' ریال' : ''; }
    };
    B.addEventListener('input', hint);
    B.addEventListener('click', async e => {
      const t = e.target;
      const tb = t.closest('[data-amdt]');
      if(tb){ const k = tb.dataset.amdt, on = !sel.has(k); on ? sel.add(k) : sel.delete(k); tb.classList.toggle('on', on); tb.setAttribute('aria-pressed', on);
        const p = B.querySelector('[data-amdp="' + k + '"]'); if(p){ p.hidden = !on; if(on){ if(k === 'b'){ bFill(); bCalc(); } const f = p.querySelector('input:not(.date-in)'); if(f) setTimeout(() => f.focus(), 30); } } return; }
      const sg = t.closest('[data-amdsg]'); if(sg){ sign = +sg.dataset.amdsg; B.querySelectorAll('[data-amdsg]').forEach(x => x.classList.toggle('on', x === sg)); hint(); return; }
      const bn = t.closest('[data-amdbnew]'); if(bn){ const ty = bn.dataset.amdbnew === 's' ? 's' : 'i', box = bRows(ty); if(!box) return; box.insertAdjacentHTML('beforeend', brow({t: ty}, null)); bCalc(); const L = box.querySelectorAll('.amd-br [data-b="n"]'); if(L.length) L[L.length - 1].focus(); return; }
      if(t.closest('[data-amdbrm]')){ t.closest('.amd-br').remove(); bCalc(); return; }
      const fr = t.closest('[data-amdfrm]'); if(fr){ const el = fr.closest('.amd-fi'), i = ups.findIndex(o => o.el === el); if(i !== -1) ups.splice(i, 1); el.remove(); return; }
      if(t.closest('[data-amdbpick]')){ const pk = B.querySelector('.amd-pk'); pk.hidden = !pk.hidden; if(!pk.hidden){ const q = pk.querySelector('.amd-pq'); q.value = ''; q.dispatchEvent(new Event('input', {bubbles: true})); q.focus(); } return; }
      const hit = t.closest('[data-amdpi]'); if(hit){ const x = eff[+hit.dataset.amdpi], box = bRows(x.t || '') || B.querySelector('.amd-bl'); box.insertAdjacentHTML('beforeend', brow(x, x.p)); bCalc(); B.querySelector('.amd-pk').hidden = true; const L = box.querySelectorAll('.amd-br [data-b="p"]'); if(L.length) L[L.length - 1].focus(); return; }
      const sv = t.closest('[data-amdsave]'); if(!sv) return;
      /* بررسی و ثبت */
      const no = +toEn(g('no')).replace(/[^\d]/g, '') || 0;
      const fld = k => B.querySelector('[data-amd="' + k + '"]');
      if(!no){ bad('شمارهٔ الحاقیه را بنویسید.', fld('no')); return; }
      if(grp.some(x => cctAddV(x) === no && String(pick(x, AD.id)) !== String(AE.id || ''))){ bad('الحاقیهٔ ' + toFa(no) + ' برای این قرارداد قبلاً ثبت شده است.', fld('no')); return; }
      if(!sel.size){ bad('دست‌کم یکی از تغییرها (زمان، مبلغ، جدول بها، پیش‌پرداخت یا جریمه) را انتخاب کنید.', B.querySelector('.amd-tgs')); return; }
      const advP = sel.has('a') && g('advP') !== '' ? parseFloat(toEn(g('advP')).replace(/[^\d.]/g, '')) : NaN, advA = sel.has('a') ? (moneyNum(g('adv')) || 0) : 0;
      if(sel.has('a') && advA && advA < 1000){ bad('مبلغ پیش‌پرداخت خیلی کم است؛ اگر درصد است، در «درصد پیش‌پرداخت» بنویسید.', fld('adv')); return; }
      if(sel.has('a') && !isFinite(advP) && !advA){ bad('درصد استهلاک یا مبلغ تازهٔ پیش‌پرداخت را بنویسید.', fld('advP')); return; }
      if(sel.has('a') && isFinite(advP) && (advP < 0 || advP > 100)){ bad('درصد پیش‌پرداخت باید بین ۰ و ۱۰۰ باشد.', fld('advP')); return; }
      const rate = sel.has('j') ? (moneyNum(g('rate')) || 0) : 0;
      if(sel.has('j') && !rate){ bad('نرخ روزانهٔ تازهٔ جریمه را بنویسید.', fld('rate')); return; }
      const end = sel.has('t') ? normDate(toEn(g('end'))) : '';
      if(sel.has('t') && !end){ bad('تاریخ اتمام جدید را بنویسید (مثل ۱۴۰۵/۱۲/۲۹).', fld('end')); return; }
      const amt = sel.has('m') ? (moneyNum(g('amt')) || 0) : 0;
      if(sel.has('m') && !amt){ bad('مبلغ ' + (sign < 0 ? 'کاهش' : 'افزایش') + ' را بنویسید.', fld('amt')); return; }
      if(ups.some(o => o.st === 'up') || B.querySelector('.amd-af .up-it.busy')){ bad('صبر کنید تا بارگذاری فایل تمام شود.', B.querySelector('.amd-af .up-field') || B.querySelector('.amd-up')); return; }
      if(B.querySelector('.amd-af .up-it.fail')){ bad('یکی از فایل‌ها بارگذاری نشد؛ آن را بردارید یا دوباره انتخاب کنید.', B.querySelector('.amd-af .up-it.fail')); return; }
      if(ups.some(o => o.st === 'bad')){ bad('یکی از فایل‌ها بارگذاری نشد؛ آن را بردارید یا دوباره انتخاب کنید.', B.querySelector('.amd-fi.bad')); return; }
      const rows = sel.has('b') ? Array.from(B.querySelectorAll('.amd-br')).map(el => { const v = k => String((el.querySelector('[data-b="' + k + '"]') || {}).value || '').trim();
          const q = toEn(v('q')).replace(/[,٬\s]/g, '').replace('٫', '.'), x = Object.assign({c: toEn(v('c')), n: v('n'), u: v('u'), p: v('p') ? cbhMoney(v('p')) : ''}, q !== '' && isFinite(+q) ? {q: +q} : {}, el.dataset.t ? {t: el.dataset.t} : {});
          let o = null; try{ o = el.dataset.o ? JSON.parse(el.dataset.o) : null; }catch(er){}
          if(o && String(o.c) === String(x.c) && o.n === x.n && o.u === x.u && cbhMoney(o.p) === cbhMoney(x.p) && (o.q === '' ? x.q == null : +o.q === +x.q)) return null;
          return x; }).filter(x => x && (x.c || x.n) && (x.p !== '' || x.q != null)) : [];
      const adj = sel.has('b') ? cbhPct(g('adj')) : NaN;
      if(sel.has('b') && !rows.length && !(isFinite(adj) && adj)){ bad('درصد تعدیل کلی را بنویسید یا دست‌کم یک ردیف با بهای واحد تازه.', fld('adj')); return; }
      bad('');
      const dt = normDate(toEn(g('date')));
      if(!dt){ bad('تاریخ الحاقیه را بنویسید (تاریخ امضای الحاقیه، مثل ۱۴۰۴/۰۸/۱۳).', fld('date')); return; }
      sv.disabled = true; sv.textContent = 'در حال ثبت…';
      let ok = false;
      const lf = B.querySelector('.amd-af .a-link'), links = lf ? String(lf.value || '').split(/\n+/).map(x => x.trim()).filter(Boolean).join('\n') : ups.filter(o => o.url).map(o => o.url).join('\n');
      if(AE.id){
        const vals = {'شماره الحاقیه': String(no), 'وضعیت ابلاغ': segV('ntf') || AE.ntf || '', 'مسئول': g('own'), 'تاریخ ارسال': normDate(toEn(g('sent'))) || dt, 'موعد اتمام': normDate(toEn(g('due'))) || '', 'تاریخ شروع قرارداد': dt, 'تاریخ اتمام قرارداد': end || '', 'مبلغ قرارداد': amt ? String(amt) : '', 'موضوع قرارداد': g('note') || '', 'لینک': links};
        try{ ok = await sendAction({action: 'update', target: 'contract', id: AE.id, values: vals}); }catch(err){ ok = false; }
        if(ok) try{ Object.keys(vals).forEach(k2 => setCell(AE.row, k2, vals[k2])); }catch(e2){}
        if(!ok){ sv.disabled = false; sv.textContent = 'ذخیرهٔ الحاقیه'; bad(lastServerError || 'ذخیره نشد؛ اتصال را بررسی کنید.'); lastServerError = ''; return; }
      }else try{
        const r1 = await post({type: 'admin', date: dt, project: (document.getElementById('projectName') || {}).value || '', engineer: activeUserName(),
          contracts: [{title: pick(main, AD.cTitle) || '', number: pick(main, AD.cNo) || '', party: pick(main, AD.cParty) || '', amount: amt ? String(amt) : '', startDate: dt, sentDate: normDate(toEn(g('sent'))) || dt, dueDate: normDate(toEn(g('due'))) || '', notify: segV('ntf') || 'درون‌سازمانی', review: segV('rv') || 'بررسی داخلی', endDate: end || '', addendum: String(no), owner: g('own') || pick(main, AD_OWNER.contract) || activeUserName(), subject: g('note') || '', link: links}]});
        ok = r1 && r1.state !== 'failed';
        if(!ok && r1 && r1.error) window.__lastSrvRaw = String(r1.error);
      }catch(err){ ok = false; window.__lastSrvRaw = String(err && err.message || err || ''); }
      /* پیام واقعی سرور؛ ستون «شمارهٔ الحاقیه» در پایگاه‌داده نیست = فایل contracts_addendum.sql */
      if(!ok){ sv.disabled = false; sv.textContent = 'ثبت الحاقیه'; const raw = String(window.__lastSrvRaw || '');
        const colMiss = /addendum_no|end_date|42703|PGRST204|schema cache/i.test(raw);
        showDialog('err', 'ثبت نشد', colMiss ? 'ستون «شمارهٔ الحاقیه» هنوز در پایگاه‌داده ساخته نشده؛ فایل contracts_addendum.sql را یک بار در Supabase اجرا کنید.' : (lastServerError || 'اتصال را بررسی کنید.') + (raw ? '\n\nپیام سرور: ' + raw.slice(0, 300) : ''));
        lastServerError = ''; window.__lastSrvRaw = ''; return; }
      const key = cendKey(main) + '#A' + no;
      if(AE.n && AE.n !== no){ const k0 = cendKey(main) + '#A' + AE.n; try{ await amdSave(k0, null); }catch(e2){} try{ if(cbh.has(k0)) await cbhSave(k0, []); }catch(e2){} }
      try{ await amdSave(key, Object.assign({t: Array.from(sel), sign: sel.has('m') ? sign : 1, d: dt, note: g('note')}, isFinite(adj) && adj ? {adj} : {},
        sel.has('a') && isFinite(advP) ? {advP} : {}, advA ? {adv: advA} : {}, rate ? {rate} : {})); }catch(e2){}
      if(rows.length || (AE.n && cbh.has(key))){ try{ await cbhSave(key, rows); }catch(e2){ showDialog('warn', 'جدول بها ذخیره نشد', friendlyErr(e2)); } }
      m.close();
      try{ if(typeof opts.onSaved === 'function') opts.onSaved(); }catch(e2){}
      try{ clearNetCache(); ctrInvalidate(); }catch(e2){}
      try{ await loadAdmin(); }catch(e2){}
      try{ applyAdminFilters(); }catch(e2){} try{ window.ctcRepaint && ctcRepaint(); }catch(e2){}
      try{ shrToast('الحاقیهٔ ' + toFa(no) + (AE.id ? ' ذخیره شد' : ' ثبت شد')); }catch(e2){}
      try{ window.deckRefill && window.deckRefill(); }catch(e2){}
    });
    /* ویرایش: فایل‌های قبلی و تغییرهای انتخاب‌شده */
    if(AE.files && B.querySelector('.amd-fl')){ String(AE.files).split(/\n+/).map(x => x.trim()).filter(Boolean).forEach(u => { const nm = decodeURIComponent(String(u).split('/').pop().split('?')[0] || 'فایل');
      const el = document.createElement('div'); el.className = 'amd-fi ok'; el.innerHTML = '<i>' + esc((nm.split('.').pop() || '').toUpperCase().slice(0, 4)) + '</i><b title="' + esc(nm) + '">' + esc(nm) + '</b><em>فایل ثبت‌شده</em><button type="button" data-amdfrm="1" aria-label="برداشتن">' + upIc + '</button>';
      ups.push({name: nm, url: u, st: 'ok', el}); B.querySelector('.amd-fl').appendChild(el); }); }
    (AE.t || []).forEach(k => { const b2 = B.querySelector('[data-amdt="' + k + '"]'); if(b2) b2.click(); });
    hint();
    B.addEventListener('input', e => {
      const q = e.target.closest && e.target.closest('.amd-pq'); if(!q) return;
      const v = toEn(q.value.trim()).toLowerCase();
      B.querySelector('.amd-pl').innerHTML = eff.map((x, i) => [x, i]).filter(([x]) => !v || toEn([x.c, x.n, x.u].join(' ')).toLowerCase().indexOf(v) !== -1).slice(0, 30)
        .map(([x, i]) => '<button type="button" class="amd-pi" data-amdpi="' + i + '"><span>' + esc(x.c ? toFa(x.c) : '—') + '</span><b>' + esc(x.n || '') + '</b><small>' + esc(x.u || '') + ' · ' + esc(x.p !== '' && x.p != null ? toFa(Math.round(cbhMoney(x.p)).toLocaleString('en-US')) : '—') + '</small></button>').join('') || '<div class="amd-empty">ردیفی پیدا نشد</div>';
    });
    setTimeout(() => { if(AE.n){ m.body.scrollTop = 0; return; } const f = B.querySelector('.amd-tg'); if(f) f.focus({preventScroll: true}); }, 40);
  }
  window.ctAmdOpen = ctAmdOpen;
  document.addEventListener('click', async e => {
    const ed = e.target.closest && e.target.closest('[data-amded]');
    if(ed){ e.preventDefault(); e.stopPropagation(); try{ ctAmdOpen(ed.dataset.amded, ed.dataset.amded); }catch(er){ showDialog('err', 'فرم الحاقیه باز نشد', String(er && er.message || er)); } return; }
    const dl = e.target.closest && e.target.closest('[data-amddel]'); if(!dl) return;
    e.preventDefault(); e.stopPropagation();
    await amdDelete(dl.dataset.amddel, dl);
  }, true);
  /* حذف الحاقیه (از کارت، سابقهٔ قرارداد یا دکمهٔ حذف عمومی) — ردیف از خود دفتر فنی هم پیدا می‌شود */
  async function amdDelete(id, dl){
    dl = dl || {};
    const r = cctRows().find(x => String(pick(x, AD.id)) === String(id)) || (typeof admRowById === 'function' ? admRowById(id, 'contract') : null);
    if(!r){ showDialog('err', 'الحاقیه پیدا نشد', 'صفحه را تازه کنید و دوباره امتحان کنید.'); return false; }
    const grp = cctRows().filter(x => cctNoK(x) === cctNoK(r)), main = grp.find(x => !cctAddV(x)) || r, n = cctAddV(r), key = cendKey(main) + '#A' + n;
    if(!(await askConfirm('حذف الحاقیهٔ ' + toFa(n), 'الحاقیهٔ ' + toFa(n) + ' قرارداد ' + toFa(pick(main, AD.cNo) || '') + ' با تغییرات زمان، مبلغ و جدول بهایش حذف شود؟', 'حذف الحاقیه'))) return;
    dl.disabled = true;
    const ok = await sendAction({action: 'delete', id: id, target: 'contract'});
    if(!ok){ dl.disabled = false; showDialog('err', 'حذف نشد', lastServerError || 'اتصال را بررسی کنید.'); lastServerError = ''; return false; }
    try{ await amdSave(key, null); }catch(er){} try{ if(cbh.has(key)) await cbhSave(key, []); }catch(er){}
    try{ clearNetCache(); ctrInvalidate(); await loadAdmin(); applyAdminFilters(); window.deckRefill && window.deckRefill(); }catch(er){}
    try{ shrToast('الحاقیهٔ ' + toFa(n) + ' حذف شد'); }catch(er){}
    return true;
  }
  window.amdDelete = amdDelete;
  document.addEventListener('click', e => {
    const tg = e.target.closest && e.target.closest('[data-afradt]');
    if(tg){ e.preventDefault(); e.stopPropagation(); const S = window.__afrAddOpen || (window.__afrAddOpen = new Set()), g = tg.closest('.afr-cg'), on = !S.has(tg.dataset.afradt);
      on ? S.add(tg.dataset.afradt) : S.delete(tg.dataset.afradt); if(g) g.classList.toggle('op', on); tg.setAttribute('aria-expanded', on); return; }
    const n = e.target.closest && e.target.closest('[data-amdnew]'); if(n){ e.preventDefault(); e.stopPropagation(); ctAmdOpen(n.dataset.amdnew); return; }
    const t = e.target.closest && e.target.closest('[data-amdtbl]'); if(t){ e.preventDefault(); e.stopPropagation(); amdTblOpen(t.dataset.amdtbl); }
  }, true);

  /* جریمهٔ تأخیر و تکمیل کار — یک مؤلفه برای «مرکز پرونده‌ها» (attr=data-cck) و فرم دفتر فنی (attr=data-cend) */
  function cendBlockHtml(r, attr){
    const id = String(pick(r, AD.id) || ''), cfg = id ? (cendCfg.get(cendKey(r)) || {}) : {}, S = id ? ctrEndState(r) : null;
    const amt = S ? S.amt : moneyNum(pick(r, AD.cAmount));
    return '<div class="cct-pen">'
      + (id ? '<label class="cct-dn"><input type="checkbox" ' + attr + '="done"' + (cfg.done ? ' checked' : '') + '><span>کار این قرارداد تکمیل شده است <small>(جریمهٔ تأخیر حساب نمی‌شود)</small></span></label>' : '')
      + '<label class="ctc-f"><span>جریمهٔ تأخیر روزانه (ریال)</span><input type="text" ' + attr + '="rate" value="' + esc(cfg.rate ? String(cfg.rate) : '') + '" inputmode="numeric" class="money-in" autocomplete="off" placeholder="' + (amt ? 'پیش‌فرض: ' + toFa(Math.round(amt * CEND_DEF_RATE).toLocaleString('en')) + ' — یک‌هزارم مبلغ قرارداد' : 'خالی = یک‌هزارم مبلغ قرارداد') + '"></label>'
      + (S && S.over && !S.done ? '<div class="cct-pnow">' + toFa(S.over) + ' روز تأخیر × ' + esc(arToman(S.rate)) + ' تومان = <b>' + esc(arToman(S.pen)) + ' تومان</b></div>' : '')
      + '</div>';
  }
  window.cendBlockHtml = cendBlockHtml;
  /* ذخیرهٔ جریمه از هر فرم (کلید = شمارهٔ قرارداد) */
  window.cendSaveFrom = async (key, o0) => { if(!key) return; const old = cendCfg.get(key) || {}, rate = +toEn(String(o0.rate || '')).replace(/[^\d]/g, '') || 0, done = !!o0.done;
    if(!!old.done === done && (+old.rate || 0) === rate) return; await cendSave(key, {done, doneAt: done ? (old.doneAt || todayShamsi()) : '', rate}); };
  window.cendKeyOfNo = no => toEn(String(no || '')).replace(/\s+/g, '').toUpperCase();
